import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V9Auction');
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
      s.worldSeed = seed || 'v9-auc-seed';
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
      s.v6Life = { seed: seed || 'v9-auc-seed', generation: 1, profileVersion: 1, profile: V6Origin.profileFor(seed || 'v9-auc-seed', 1) };
      s.v6Discovery = { found: { sect: { at: 100 }, auction: { at: 100 }, dao: { at: 100 }, armory: { at: 100 }, alchemy: { at: 100 }, worlds: { at: 100 } }, introduced: {} };
      delete s.v9Sect; delete s.v6Sect; delete s.v9Auction; delete s.v9Arena; delete s.v6Auction;
      delete s.v7Dao; delete s.v7Armory; delete s.v7Alchemy; delete s.v7Cosmos;
      delete s.v8Politics; delete s.v8Trade; delete s.v8Combat; delete s.v8Bonds;
      if (opts.v6Auction) s.v6Auction = opts.v6Auction;
      try { V8World.ensureAll(s); } catch (_) {}
      return s;
    };
  });

  console.log('\n[1] 版本、状态、纯 JSON、旧档补齐、v6Auction 互通与数组上限');
  {
    const res = await page.evaluate(() => {
      const keys = ['tier', 'invites', 'box', 'lots', 'bids', 'reputation', 'luck', 'appraisal', 'history', 'seq'];
      const s = window.__v9Prep('v9auc-state', { stones: 500 });
      const a = V9Auction.ensure(s);
      const shape = {
        version: V9Auction.version,
        keys: keys.every(k => k in a),
        tier: a.tier, invites: a.invites, box: a.box,
        lots: Array.isArray(a.lots) && a.lots.length === 0,
        bids: a.bids && typeof a.bids === 'object' && !Array.isArray(a.bids) && Object.keys(a.bids).length === 0,
        reputation: a.reputation, luck: a.luck,
        appraisal: a.appraisal && typeof a.appraisal === 'object' && Object.keys(a.appraisal).length === 0,
        history: Array.isArray(a.history) && a.history.length === 0, seq: a.seq,
        active: a.active, nextAt: a.nextAt
      };
      const pure = JSON.stringify(JSON.parse(JSON.stringify(a))) === JSON.stringify(a);
      const old = JSON.parse(JSON.stringify(s));
      delete old.v9Auction;
      old.stones = 777; old.ageMonths = 0;
      const before = JSON.stringify({ stones: old.stones, age: old.ageMonths, v6: old.v6Auction });
      const out = V9Auction.ensure(old);
      const after = JSON.stringify({ stones: old.stones, age: old.ageMonths, v6: old.v6Auction });
      const v6 = window.__v9Prep('v9auc-v6', {
        stones: 500,
        v6Auction: { nextAt: 138, lots: [], bidders: [], reputation: 25, history: [{ at: 110, text: '旧拍' }] }
      });
      const v6Before = JSON.stringify(v6.v6Auction);
      const av6 = V9Auction.ensure(v6);
      const v6After = JSON.stringify(v6.v6Auction);
      const na = V9Auction.nextAuction(v6);
      const caps = window.__v9Prep('v9auc-caps', { stones: 500 });
      const ac = V9Auction.ensure(caps);
      ac.history = Array.from({ length: 50 }, (_, i) => ({ at: i + 1, title: 'h' + i }));
      ac.lots = Array.from({ length: 20 }, (_, i) => ({ id: 'lot' + i, name: '拍品' + i }));
      ac.bidders = Array.from({ length: 12 }, (_, i) => ({ id: 'b' + i, name: '客' + i }));
      ac.blackMarketLots = Array.from({ length: 20 }, (_, i) => ({ id: 'bm' + i, name: '黑货' + i }));
      V9Auction.ensure(caps);
      const vis = window.__v9Prep('v9auc-vis', { stones: 0 });
      delete vis.v9Auction; delete vis.v6Auction; delete vis.v6Discovery;
      return {
        shape, pure, unchanged: before === after, recreated: !!out && !!old.v9Auction,
        v6Rep: av6.reputation, v6Kept: v6Before === v6After && v6.v6Auction.history.length === 1, v6NextAt: na.v6NextAt,
        caps: { history: ac.history.length, lots: ac.lots.length, bidders: ac.bidders.length, bm: ac.blackMarketLots.length },
        visHidden: V9Auction.visible(vis), visShown: V9Auction.visible(s)
      };
    });
    assert(res.shape.version === '9.0.0', 'V9Auction 暴露 version 9.0.0');
    assert(res.shape.keys && res.shape.tier === 0 && res.shape.invites === 0 && res.shape.box === 'normal' && res.shape.reputation === 0 && res.shape.luck === 0 && res.shape.seq === 0, '初始状态含契约全部字段：坊市、普通座、声望/气运 0');
    assert(res.shape.lots && res.shape.bids && res.shape.appraisal && res.shape.history && res.shape.active === false && res.shape.nextAt === 126, '拍品/竞价/鉴宝/历史为空，6 月后开市');
    assert(res.pure && res.unchanged && res.recreated, '状态纯 JSON，旧档惰性补齐且不改动灵石/年龄/旧字段');
    assert(res.v6Rep === 25 && res.v6Kept && res.v6NextAt === 138, '与 v6Auction 互通：读取声望与 nextAt，不破坏旧字段');
    assert(res.caps.history === 30 && res.caps.lots === 12 && res.caps.bidders === 8 && res.caps.bm === 8, '历史/拍品/竞拍者/黑市数组均有上限');
    assert(res.visHidden === false && res.visShown === true, '无身家无记录时不显示入口，有灵石或记录时显示');
  }

  console.log('\n[2] 等级与请柬、包厢、入场与确定性');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9auc-enter', { stones: 500 });
      const a = V9Auction.ensure(s);
      const e1 = V9Auction.enter(s, 'normal');
      const e1Active = a.active;
      const lots = V9Auction.lotList(s);
      const again = V9Auction.enter(s, 'normal');
      const lotShape = lots.length >= 6 && lots.length <= 7 && lots[lots.length - 1].finale === true &&
        lots.every(l => l.id && l.name && l.estimate > 0 && l.currentBid > 0 && l.step > 0 && l.buyout > 0 && l.round === 1 && l.maxRound === 3 && l.status === 'open' && l.quality === 'unknown');
      const st = V9Auction.settle(s);
      const s2 = window.__v9Prep('v9auc-tier', { stones: 100 });
      const a2 = V9Auction.ensure(s2);
      const tFail = V9Auction.setTier(s2, 2);
      s2.stones = 1000; a2.reputation = 40; a2.invites = 2;
      const tOk = V9Auction.setTier(s2, 2);
      const e2 = V9Auction.enter(s2, 'normal');
      const tierInfo = { tier: a2.tier, invites: a2.invites, lots: a2.lots.length, base: a2.lots[0].baseValue };
      V9Auction.settle(s2);
      const s3 = window.__v9Prep('v9auc-box', { stones: 1000 });
      const a3 = V9Auction.ensure(s3);
      const hFail = V9Auction.enter(s3, 'heaven');
      a3.tier = 1; a3.reputation = 15;
      const hOk = V9Auction.enter(s3, 'heaven');
      const heavenInfo = { ok: hOk.ok, box: a3.box, stones: s3.stones, rumors: a3.rumors.length, rumorQuality: a3.rumors[0] && a3.rumors[0].quality };
      V9Auction.settle(s3);
      a3.tier = 0; a3.reputation = 0; s3.stones = 500;
      const elOk = V9Auction.enter(s3, 'elegant');
      const elegantInfo = { ok: elOk.ok, box: a3.box, stones: s3.stones, rumors: a3.rumors.length };
      const d1 = window.__v9Prep('v9auc-det', { stones: 500 });
      const d2 = window.__v9Prep('v9auc-det', { stones: 500 });
      const d3 = window.__v9Prep('v9auc-det-2', { stones: 500 });
      V9Auction.enter(d1, 'normal'); V9Auction.enter(d2, 'normal'); V9Auction.enter(d3, 'normal');
      const same = JSON.stringify(d1.v9Auction.lots) === JSON.stringify(d2.v9Auction.lots) && JSON.stringify(d1.v9Auction.bidders) === JSON.stringify(d2.v9Auction.bidders);
      const diff = JSON.stringify(d1.v9Auction.lots.map(l => l.name)) !== JSON.stringify(d3.v9Auction.lots.map(l => l.name)) ||
        JSON.stringify(d1.v9Auction.bidders.map(b => b.name)) !== JSON.stringify(d3.v9Auction.bidders.map(b => b.name));
      return {
        e1: { ok: e1.ok, active: e1Active, lots: e1.lots, bidders: e1.bidders, box: e1.box, text: e1.text },
        lotShape, againOk: again.ok, stOk: st.ok,
        tFailOk: tFail.ok, tOkOk: tOk.ok, e2Ok: e2.ok, tierInfo,
        hFailOk: hFail.ok, heavenInfo, elegantInfo, same, diff
      };
    });
    assert(res.e1.ok && res.e1.active && res.e1.lots >= 6 && res.e1.lots <= 7 && res.e1.bidders >= 4 && res.e1.bidders <= 5 && res.e1.box === 'normal', '坊市入场生成 6—7 件拍品（含压轴）与 4—5 名竞拍者');
    assert(res.lotShape, '拍品带估价、起拍价、加价幅度、一口价、三轮上限，未鉴宝时真伪隐藏');
    assert(res.againOk === false && res.stOk, '拍卖进行中不能重复入场，落槌后可散场');
    assert(res.tFailOk === false && res.tOkOk && res.e2Ok && res.tierInfo.tier === 2 && res.tierInfo.invites === 1, '诸天级需身家/声望/请柬，入场消耗 1 张请柬');
    assert(res.hFailOk === false && res.heavenInfo.ok && res.heavenInfo.box === 'heaven' && res.heavenInfo.stones === 900 && res.heavenInfo.rumors === 2, '天字包厢需宗门级或声望 20，花 100 灵石并偷听 2 条内幕');
    assert(res.elegantInfo.ok && res.elegantInfo.box === 'elegant' && res.elegantInfo.stones === 480 && res.elegantInfo.rumors === 1, '雅间花 20 灵石并偷听 1 条内幕');
    assert(res.same && res.diff, '同 seed 同状态拍品与竞拍者可复现，不同 seed 有差异');
  }

  console.log('\n[3] 鉴宝：真/假/蒙尘、灵石或悟性支付、重复保护');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9auc-appraise', { stones: 500 });
      const a = V9Auction.ensure(s);
      V9Auction.enter(s, 'normal');
      const lot = a.lots[0];
      const st0 = s.stones;
      const ap1 = V9Auction.appraise(s, lot.id);
      const ap2 = V9Auction.appraise(s, lot.id);
      const list = V9Auction.lotList(s);
      const revealed = list.find(l => l.id === lot.id);
      const s2 = window.__v9Prep('v9auc-insight', { stones: 0 });
      const a2 = V9Auction.ensure(s2);
      V9Auction.enter(s2, 'normal');
      const lot2 = a2.lots[0];
      const ins0 = s2.karma.insight;
      const ap3 = V9Auction.appraise(s2, lot2.id);
      const s3 = window.__v9Prep('v9auc-noins', { stones: 0 });
      const a3 = V9Auction.ensure(s3);
      V9Auction.enter(s3, 'normal');
      s3.karma.insight = 0; s3.insight = 0;
      const ap4 = V9Auction.appraise(s3, a3.lots[0].id);
      let hiddenLuck = null;
      for (let i = 0; i < 40 && !hiddenLuck; i++) {
        const sh = window.__v9Prep('v9auc-hidden-' + i, { stones: 500 });
        const ah = V9Auction.ensure(sh);
        V9Auction.enter(sh, 'normal');
        const hl = ah.lots.find(l => l.trueQuality === 'hidden');
        if (hl) {
          const luck0 = ah.luck;
          const r = V9Auction.appraise(sh, hl.id);
          hiddenLuck = { ok: r.ok, quality: r.quality, luckDelta: ah.luck - luck0, text: r.text };
        }
      }
      return {
        ap1: { ok: ap1.ok, quality: ap1.quality, value: ap1.value, costs: ap1.costs },
        cost: st0 - s.stones, lotQuality: lot.trueQuality, appraised: lot.appraised, revealed: lot.revealed,
        ap2Ok: ap2.ok, appraisalDone: !!(a.appraisal[lot.id] && a.appraisal[lot.id].done),
        listRevealed: revealed && revealed.revealed === true && revealed.quality === lot.trueQuality && revealed.trueValue === lot.trueValue,
        ap3Ok: ap3.ok, insightDelta: s2.karma.insight - ins0, stones2: s2.stones, ap4Ok: ap4.ok, hiddenLuck
      };
    });
    assert(res.ap1.ok && res.cost === 12 && res.appraised && res.revealed && res.appraisalDone && res.listRevealed, '鉴宝花 12 灵石，揭示真伪与真值并写入 appraisal');
    assert(res.ap1.quality === res.lotQuality && res.ap2Ok === false, '鉴宝结果与真实品质一致，重复鉴宝被拒');
    assert(res.ap3Ok && res.insightDelta === -1 && res.stones2 === 0, '灵石不足时可花 1 点悟性鉴宝');
    assert(res.ap4Ok === false, '灵石与悟性都不足时无法鉴宝');
    assert(!!res.hiddenLuck && res.hiddenLuck.ok && res.hiddenLuck.quality === 'hidden' && res.hiddenLuck.luckDelta === 1 && /蒙尘重宝/.test(res.hiddenLuck.text), '鉴出蒙尘重宝增加气运并播报');
  }

  console.log('\n[4] 竞价、压价、托儿、吓退、一口价与打脸');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9auc-bid', { stones: 20000 });
      const a = V9Auction.ensure(s);
      a.tier = 1; a.reputation = 20;
      V9Auction.enter(s, 'normal');
      const lot = a.lots[0];
      const minNext = lot.currentBid + lot.step;
      const low = V9Auction.bid(s, lot.id, minNext - 1);
      const b1 = V9Auction.bid(s, lot.id);
      const afterBid = { amount: b1.amount, currentBid: lot.currentBid, playerLeader: lot.playerLeader, round: lot.round, counter: b1.counter, text: b1.text };
      const pr = V9Auction.pressure(s, lot.id);
      const pr2 = V9Auction.pressure(s, lot.id);
      const stBeforeShill = s.stones;
      const sh = V9Auction.shill(s, lot.id);
      const shillCost = stBeforeShill - s.stones;
      const sh2 = V9Auction.shill(s, lot.id);
      const lot2 = a.lots[1];
      const price2 = V9Auction.lotList(s).find(l => l.id === lot2.id).buyout;
      const stBeforeBuy = s.stones;
      const bo = V9Auction.buyout(s, lot2.id);
      const bo2 = V9Auction.buyout(s, lot2.id);
      const sB = window.__v9Prep('v9auc-scare', { stones: 20000 });
      const aB = V9Auction.ensure(sB);
      aB.tier = 1; aB.reputation = 20;
      V9Auction.enter(sB, 'normal');
      const rival = aB.bidders.find(b => b.isRival);
      const rep0 = aB.reputation;
      const big = V9Auction.bid(sB, aB.lots[0].id, 5000);
      const sC = window.__v9Prep('v9auc-close', { stones: 20000 });
      const aC = V9Auction.ensure(sC);
      V9Auction.enter(sC, 'normal');
      const lotC = aC.lots[0];
      const c1 = V9Auction.bid(sC, lotC.id, 5000);
      const c2 = V9Auction.bid(sC, lotC.id, 6000);
      const c3 = V9Auction.bid(sC, lotC.id, 7000);
      return {
        lowOk: low.ok, b1Ok: b1.ok, afterBid,
        pr: { ok: pr.ok, currentBid: pr.currentBid, costs: pr.costs }, pr2Ok: pr2.ok,
        sh: { ok: sh.ok, bait: sh.bait, currentBid: sh.currentBid }, shillCost, sh2Ok: sh2.ok,
        bo: { ok: bo.ok, price: bo.price, faceSlap: bo.faceSlap }, buyCost: stBeforeBuy - s.stones, price2, bo2Ok: bo2.ok,
        lot2Sold: lot2.soldTo, lot2Status: lot2.status,
        big: { ok: big.ok, faceSlap: big.faceSlap, scared: big.scared, counter: big.counter }, rivalScared: rival && rival.scared, repDelta: aB.reputation - rep0,
        c1: { ok: c1.ok, round: c1.round, closed: c1.closed }, c2: { ok: c2.ok, round: c2.round, closed: c2.closed }, c3: { ok: c3.ok, round: c3.round, closed: c3.closed },
        lotC: { status: lotC.status, soldTo: lotC.soldTo, soldPrice: lotC.soldPrice }, stonesC: sC.stones
      };
    });
    assert(res.lowOk === false && res.b1Ok && res.afterBid.amount === res.afterBid.currentBid - (res.afterBid.counter ? res.afterBid.counter.amount - res.afterBid.amount : 0) && res.afterBid.round === 2, '低于最低加价被拒，出价后进入下一轮并触发 NPC 跟价');
    assert(res.pr.ok && res.pr.currentBid < res.afterBid.currentBid && res.pr2Ok === false, '压价降低当前价并消耗气运/声望，重复压价被拒');
    assert(res.sh.ok && res.shillCost === 10 && res.sh2Ok === false, '托儿花 10 灵石抬价，重复安排被拒');
    assert(res.bo.ok && res.buyCost === res.price2 && res.lot2Sold === 'player' && res.lot2Status === 'sold' && res.bo2Ok === false, '一口价扣灵石直接拍下，重复一口价被拒');
    assert(res.big.ok && res.big.faceSlap === true && res.rivalScared === true && res.big.counter === null && res.repDelta >= 2, '高价吓退仇家触发竞价打脸与声望上涨');
    assert(res.c1.ok && !res.c1.closed && res.c2.ok && !res.c2.closed && res.c3.ok && res.c3.closed && res.lotC.status === 'sold' && res.lotC.soldTo === 'player' && res.lotC.soldPrice === 7000 && res.stonesC >= 13000 && res.stonesC < 14000, '三轮出价后自动落槌成交并扣款');
  }

  console.log('\n[5] 捡漏/打眼、压轴、截杀、身份曝光、商路联动与 v6Auction 历史');
  {
    const res = await page.evaluate(() => {
      let hiddenCase = null, fakeCase = null;
      for (let i = 0; i < 60 && (!hiddenCase || !fakeCase); i++) {
        const sh = window.__v9Prep('v9auc-q-' + i, { stones: 5000 });
        const ah = V9Auction.ensure(sh);
        V9Auction.enter(sh, 'normal');
        if (!hiddenCase) {
          const hl = ah.lots.find(l => l.trueQuality === 'hidden' && !l.finale);
          if (hl) {
            const luck0 = ah.luck;
            const bo = V9Auction.buyout(sh, hl.id);
            hiddenCase = { ok: bo.ok, gains: bo.gains, costs: bo.costs, luckDelta: ah.luck - luck0, text: bo.text };
          }
        }
        if (!fakeCase) {
          const fl = ah.lots.find(l => l.trueQuality === 'fake');
          if (fl) {
            const bo = V9Auction.buyout(sh, fl.id);
            fakeCase = { ok: bo.ok, gains: bo.gains, costs: bo.costs, text: bo.text };
          }
        }
      }
      const s = window.__v9Prep('v9auc-finale', { stones: 8000 });
      const a = V9Auction.ensure(s);
      a.tier = 1; a.reputation = 20;
      s.v6Auction = { nextAt: 138, lots: [], bidders: [], reputation: 12, history: [{ at: 110, text: '旧拍' }] };
      V9Auction.enter(s, 'normal');
      const finale = a.lots[a.lots.length - 1];
      const tradeBefore = V8Trade.ensure(s).history.length;
      const bo = V9Auction.buyout(s, finale.id);
      const marked = a.marked ? { lotName: a.marked.lotName, resolved: a.marked.resolved, power: a.marked.power } : null;
      const combatBefore = (s.v8Combat && s.v8Combat.history.length) || 0;
      const amb = V9Auction.ambush(s);
      const amb2 = V9Auction.ambush(s);
      const combatAfter = (s.v8Combat && s.v8Combat.history.length) || 0;
      a.exposure = 3;
      const st = V9Auction.settle(s);
      const tradeHist = V8Trade.ensure(s).history;
      const tradeHit = tradeHist.slice(tradeBefore).some(h => h && h.source === '拍卖成交');
      const v6Hist = s.v6Auction.history;
      const sWin = window.__v9Prep('v9auc-ambush-win', { stones: 8000, realm: 8 });
      const aWin = V9Auction.ensure(sWin);
      aWin.tier = 1; aWin.reputation = 20;
      sWin.layer = 9;
      const xWin = V9Sect.ensure(sWin);
      xWin.facilities.arena.lv = 5;
      xWin.disciples = Array.from({ length: 5 }, (_, i) => ({ id: 'd' + i, name: '强徒' + i, quality: 'tianjiao', loyalty: 100, skill: 100, realm: 8, alive: true }));
      V9Auction.enter(sWin, 'normal');
      const fin2 = aWin.lots[aWin.lots.length - 1];
      V9Auction.buyout(sWin, fin2.id);
      const ambWin = V9Auction.ambush(sWin);
      const sHeaven = window.__v9Prep('v9auc-heaven', { stones: 8000 });
      const aHeaven = V9Auction.ensure(sHeaven);
      aHeaven.tier = 1; aHeaven.reputation = 20;
      V9Auction.enter(sHeaven, 'heaven');
      const fin3 = aHeaven.lots[aHeaven.lots.length - 1];
      const boH = V9Auction.buyout(sHeaven, fin3.id);
      return {
        hiddenCase, fakeCase,
        bo: { ok: bo.ok, gains: bo.gains, costs: bo.costs, text: bo.text }, finaleName: finale.name, finaleSold: finale.soldTo, marked,
        amb: { ok: amb.ok, win: amb.win, gains: amb.gains, costs: amb.costs, text: amb.text }, amb2Ok: amb2.ok, combatUp: combatAfter > combatBefore,
        st: { ok: st.ok, done: st.done, exposed: st.exposed, faceSlap: st.faceSlap, gains: st.gains, costs: st.costs, won: st.won, spent: st.spent },
        active: a.active, lotsLeft: a.lots.length, nextAt: a.nextAt,
        v6Title: v6Hist[0] && v6Hist[0].title, v6Len: v6Hist.length, tradeHit,
        ambWin: { ok: ambWin.ok, win: ambWin.win, gains: ambWin.gains, costs: ambWin.costs },
        heavenMarked: aHeaven.marked, boHOk: boH.ok
      };
    });
    assert(!!res.hiddenCase && res.hiddenCase.ok && res.hiddenCase.gains.some(g => /捡漏成功/.test(g)) && res.hiddenCase.luckDelta >= 2 && /捡漏大赚/.test(res.hiddenCase.text), '蒙尘重宝捡漏大赚：气运与声望上涨并播报');
    assert(!!res.fakeCase && res.fakeCase.ok && res.fakeCase.costs.some(c => /打眼亏本/.test(c)) && res.fakeCase.gains.some(g => /赝品残值/.test(g)) && /打眼/.test(res.fakeCase.text), '赝品打眼亏本：只回一点残值并扣声望');
    assert(res.bo.ok && res.finaleSold === 'player' && res.bo.gains.some(g => /帝经残页|神兵器材|丹药|悟性/.test(g)), '压轴拍品拍下后发放帝经残页/神兵/丹药/悟性等重宝');
    assert(res.marked && res.marked.resolved === false && res.amb.ok && res.amb2Ok === false && res.combatUp, '拍下重宝被盯上，截杀接入 V8Combat 且只能结算一次');
    assert((res.amb.win && res.amb.gains.some(g => /反杀截杀者/.test(g))) || (!res.amb.win && res.amb.costs.some(c => /被截杀/.test(c))), '截杀胜负两支都有明确所得或代价');
    assert(res.ambWin.ok && res.ambWin.win && res.ambWin.gains.some(g => /反杀截杀者/.test(g)), '实力足够时可反杀截杀者并反赚一笔');
    assert(res.st.ok && res.st.done && res.st.exposed === true && res.st.gains.some(g => /身份曝光/.test(g)) && res.active === false && res.lotsLeft === 0 && res.nextAt === 126, '普通座多次高价出价触发身份曝光，落槌清场并排下一场');
    assert(res.st.won.length >= 1 && res.st.spent > 0 && res.st.costs.some(c => /灵石 -/.test(c)) && res.v6Title && /诸天拍卖/.test(res.v6Title) && res.v6Len === 2, '落槌记录所得/代价并写入 v6Auction.history');
    assert(res.tradeHit, '拍卖成交牵动 V8Trade 供需（拍卖 → 商路价格联动）');
    assert(res.heavenMarked === null && res.boHOk, '天字包厢隐藏身份，拍下压轴也不会被截杀');
  }

  console.log('\n[6] 黑市、tick 排期/请柬/刷新/自动落槌与幂等');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9auc-bm', { stones: 2000 });
      const a = V9Auction.ensure(s);
      const bm = V9Auction.blackMarket(s);
      const lot = bm.lots[0];
      const st0 = s.stones;
      const wanted0 = V8Politics.ensure(s).worlds.qingming.factions[0].wanted;
      const buy = V9Auction.buyBlack(s, lot.id);
      const wanted1 = V8Politics.ensure(s).worlds.qingming.factions[0].wanted;
      const buy2 = V9Auction.buyBlack(s, lot.id);
      const bm2 = V9Auction.blackMarket(s);
      const s2 = window.__v9Prep('v9auc-tick', { month: 120, stones: 500 });
      const a2 = V9Auction.ensure(s2);
      const t0 = V9Auction.tick(s2, 125);
      const mid = { active: a2.active, invites: a2.invites };
      const t1 = V9Auction.tick(s2, 126);
      const started = { active: a2.active, invites: a2.invites, startedAt: a2.startedAt, lots: a2.lots.length };
      const t1b = V9Auction.tick(s2, 126);
      const t2 = V9Auction.tick(s2, 129);
      const ended = { active: a2.active, nextAt: a2.nextAt, hist: a2.history.length, lastTitle: a2.history[0] && a2.history[0].title };
      const html = V9Auction.panelHtml(s2);
      const panelOk = ['data-v9auc="tier"', 'data-v9auc="enter"', 'v8-card', 'v8-choice-btn'].every(k => html.indexOf(k) >= 0);
      const opened = V9Auction.openPanel();
      const modal = document.querySelector('#modalRoot .modal-body[data-v9panel="auction"]');
      const modalOk = !!modal && modal.innerHTML.indexOf('data-v9auc="tier"') >= 0;
      try { closeModal(); } catch (_) {}
      return {
        bmLots: bm.lots.length, bmNext: bm.nextAt, buy: { ok: buy.ok, gains: buy.gains, costs: buy.costs }, cost: st0 - s.stones, price: lot.price,
        wantedDelta: wanted1 - wanted0, risk: lot.risk, buy2Ok: buy2.ok, sold: bm2.lots[0].sold,
        t0, mid, t1, started, t1b, t2, ended, panelOk, opened, modalOk
      };
    });
    assert(res.bmLots === 4 && res.bmNext === 123 && res.buy.ok && res.cost === res.price && res.buy.gains.length > 0, '黑市每 3 月刷新 4 件货，买下扣灵石并有所得');
    assert(res.risk === 0 || (res.wantedDelta === res.risk && res.buy.costs.some(c => /通缉/.test(c))), '黑市风险货增加界域通缉并记入代价');
    assert(res.buy2Ok === false && res.sold === true, '已售黑货不能重复购买');
    assert(res.t0 > 0 && res.mid.active === false && res.t1 > 0 && res.started.active === true && res.started.invites === 1 && res.started.startedAt === 126 && res.started.lots >= 6, '第 126 月自动开市并发放请柬');
    assert(res.t1b === 0, '同月重复 tick 幂等');
    assert(res.t2 > 0 && res.ended.active === false && res.ended.nextAt === 135 && res.ended.hist >= 1 && /拍卖会/.test(res.ended.lastTitle), '开市满 3 月自动落槌并排下一场');
    assert(res.panelOk && res.opened && res.modalOk, '面板使用 v8 样式与 openModal，含等级/入场入口');
  }

  console.log('\n[7] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v9_auction.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v9_auction.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `诸天拍卖会专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
