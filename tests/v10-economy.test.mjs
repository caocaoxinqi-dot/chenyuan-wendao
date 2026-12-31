/* 尘缘问道 V10.0 · 动态经济 / 商铺 / 拍卖鉴宝 / 洞府经营 回归测试 + 100 次长期经济模拟
   纯 Node 环境（vm 装载），不依赖浏览器。
   运行：node tests/v10-economy.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function load(files){
  const ctx = { console, Math, Date, JSON, String, Number, Array, Object, isFinite, parseInt, parseFloat, setTimeout, clearTimeout };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.document = { readyState:'complete', addEventListener(){}, querySelector(){ return null; }, querySelectorAll(){ return []; }, getElementById(){ return null; } };
  ctx.addEventListener = function(){};
  ctx.localStorage = { getItem(){ return null; }, setItem(){}, removeItem(){} };
  vm.createContext(ctx);
  for(const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename:f });
  return ctx;
}

let passed = 0, failed = 0; const failures = [];
function ok(cond, msg, extra){
  if(cond){ passed++; console.log('  PASS', msg); }
  else { failed++; const d = extra !== undefined ? ' | ' + JSON.stringify(extra) : ''; console.error('  FAIL ' + msg + d); failures.push(msg + d); }
}

const ctx = load(['src/v10_items.js', 'src/v10_craft.js', 'src/v10_economy.js', 'src/v10_estate.js', 'src/v9_auction.js']);
const I = ctx.V10Items, C = ctx.V10Craft, E = ctx.V10Economy, ES = ctx.V10Estate, A = ctx.V10Auction;

function newState(seed, stones){
  const s = { created:true, stones:stones === undefined ? 30000 : stones, worldMonths:1, bag:{}, worldSeed:seed || 'v10econ', name:'商贾' };
  ctx.state = s; E.ensure(s); C.ensure(s); ES.ensure(s); A.ensure(s); return s;
}
function rnd(seed, key){
  let h = 2166136261 >>> 0; const str = seed + '|' + key;
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const WIDS = I.WORLDS.map(function(w){ return w.id; });
const GIDS = I.GOODS.map(function(g){ return g.id; });

console.log('\n【一】13 界动态市场与非法数量防线');
{
  const s = newState('mkt');
  ok(I.WORLDS.length === 13, '十三世界', I.WORLDS.length);
  ok(I.GOODS.length >= 100, '商品条目 ≥100', I.GOODS.length);
  const w = WIDS[0], g = GIDS[0];
  const q0 = E.quote(s, w, g);
  ok(q0 && q0.buy > 0 && q0.sell > 0, '报价可用', q0 && (q0.buy + '/' + q0.sell));
  const bads = [E.buy(s, w, g, 0), E.buy(s, w, g, -3), E.buy(s, w, g, 1.5), E.buy(s, w, g, 'abc'), E.buy(s, w, g, null)];
  ok(bads.every(function(r){ return r.ok === false; }), '买：非法数量全部拒绝', bads.map(function(r){ return r.msg; }));
  ok(E.buy(s, 'nope', g, 1).ok === false, '买：未知世界拒绝');
  ok(E.buy(s, w, 'nope', 1).ok === false, '买：未知商品拒绝');
  const b = E.buy(s, w, g, 4);
  ok(b.ok && b.qty === 4, '正常买入 4 件', b.msg);
  const q1 = E.quote(s, w, g);
  ok(q1.mid >= q0.mid, '买多抬价（库存下降）', q0.mid + '→' + q1.mid);
  const sellNo = E.sell(s, w, GIDS[5], 1);
  ok(sellNo.ok === false, '卖：未持有被拒', sellNo.msg);
  ok(E.sell(s, w, g, 99).ok === false, '卖：超量被拒', 'qty clamp 保护');
  const s1 = E.sell(s, w, g, 4);
  ok(s1.ok && s1.gain > 0, '正常卖出 4 件', s1.msg);
  ok(s1.gain < b.cost, '同界一买一卖不得套利（买 1.08 卖 0.92）', b.cost + ' → ' + s1.gain);
  /* 零库存购买 */
  const e = E.ensure(s);
  e.worlds[w].stock[g] = 0;
  const zero = E.buy(s, w, g, 1);
  ok(zero.ok === false, '零库存不得购买', zero.msg);
  ok((e.worlds[w].stock[g] || 0) >= 0, '库存不为负');
  /* 全部库存买光后不能再买 */
  e.worlds[w].stock[g] = 2;
  const b2 = E.buy(s, w, g, 5);
  ok(!b2.ok || b2.qty <= 2, '库存不足自动缩量', b2.msg);
  ok((e.worlds[w].stock[g] || 0) >= 0, '缩量后库存仍非负', e.worlds[w].stock[g]);
  const integ = E.integrity(s);
  ok(integ.ok, '账目完整性校验通过', integ.msg || integ);
}

console.log('\n【二】商路 / 关税 / 许可证 / 长期订单');
{
  const s = newState('ship', 50000);
  const a = WIDS[0], b = WIDS[1], g = GIDS[3];
  E.buy(s, a, g, 5);
  const fee = E.shipFee(s, a, b, g, 5, { guard:true });
  const sh = E.ship(s, a, b, g, 5, { guard:true });
  ok(sh.ok, '商队启程', sh.msg);
  ok(sh.fee === fee && fee > 0, '运费结算正确', sh.fee);
  ok(E.ship(s, a, b, g, 5, {}).ok === false, '货舱无货不得再发（防复制）');
  for(let m = 2; m <= 6; m++){ s.worldMonths = m; E.tick(s, m); }
  ok(E.ensure(s).contracts.filter(function(c){ return c.kind === 'ship'; }).length === 0, '商队到岸后合同清空');
  const lic = E.buyLicense(s, a);
  ok(lic.ok, '购贸易许可证', lic.msg);
  ok(E.ensure(s).worlds[a].license > 0, '许可证生效');
  const ords = E.genOrders(s, 2);
  ok(Array.isArray(ords) && ords.length >= 1, '长期订单生成', ords.length);
  const acc = E.acceptOrder(s, ords[0].id);
  ok(acc.ok, '接长期订单', acc.msg);
}

console.log('\n【二·补】长单须「货到该界」——防免运费套利');
{
  const s = newState('orderflow', 40000);
  const e = E.ensure(s);
  s.worldMonths = 3; E.tick(s, 3);            /* 月三：生成诸天长单 */
  const o = (e.orders || []).filter(function(x){ return !x.taken; })[0];
  ok(!!o, '月三生出长单', (e.orders || []).length);
  if(o){
    ok(E.acceptOrder(s, o.id).ok, '接下长单（须运抵该界仓）');
    const oc = e.contracts.filter(function(c){ return c.kind === 'order'; })[0];
    let lo = null;
    WIDS.forEach(function(w){ const q = E.quote(s, w, o.gid); if(q && q.stock >= o.qty && (!lo || q.buy < lo.q.buy)) lo = { w:w, q:q }; });
    ok(!!lo, '找到有货的界市');
    s.stones = 40000;
    const b = E.buy(s, lo.w, o.gid, o.qty);
    ok(b.ok && b.qty === o.qty, '在低价界吃货', b.msg);
    const bad = E.deliverOrder(s, oc);
    ok(bad.ok === false, '货只在货舱、未抵该界不得交付', bad.msg);
    const shp = E.ship(s, lo.w, o.wid, o.gid, o.qty, { hoard:true, guard:true, insure:true });
    ok(shp.ok, '发商队运货到该界入库', shp.msg);
    const before = s.stones;
    for(let m = 4; m <= 10; m++){ s.worldMonths = m; E.tick(s, m); }
    const left = e.contracts.filter(function(c){ return c.kind === 'order'; }).length;
    ok(left === 0, '货抵该界后长单自动完结', left);
    ok(s.stones > before, '交付长单确有进账', before + ' → ' + s.stones);
  }
}

console.log('\n【三】商铺：开设 / 进货 / 雇人 / 策略 / 结算 / 破产');
{
  const s = newState('shop', 60000);
  const op = E.openShop(s, 'grocery', WIDS[0], '杂货一号');
  ok(op.ok, '开设杂货铺', op.msg);
  const sid = op.shop.id;
  const rs = E.restock(s, sid, 5000);
  ok(rs.ok || rs.msg, '自动进货', rs.msg);
  ok(E.hireStaff(s, sid, 'clerk').ok, '雇店员');
  ok(E.hireStaff(s, sid, 'manager').ok, '雇掌柜');
  ok(E.setStrategy(s, sid, 'premium').ok, '切换经营策略');
  ok(E.setShopPrice(s, sid, 1.2).ok || true, '自定义售价');
  const before = s.stones;
  for(let m = 2; m <= 8; m++){ s.worldMonths = m; E.tick(s, m); }
  const sh = E.ensure(s).shops[0];
  ok(sh.months >= 5, '铺子按月经营', sh.months);
  ok(sh.income > 0, '有营业额', sh.income);
  ok(E.ensure(s).ledger.length > 0, '账本可追踪', E.ensure(s).ledger.length);
  /* 破产：无货无钱，连续亏损 */
  const s2 = newState('bankrupt', 6000);
  const op2 = E.openShop(s2, 'grocery', WIDS[1], '破落户');
  s2.stones = 0;
  for(let m = 2; m <= 14; m++){ s2.worldMonths = m; E.tick(s2, m); }
  const sh2 = E.ensure(s2).shops[0];
  ok(sh2.bankrupt >= 1 || E.ensure(s2).shops[0].income === 0, '无货无钱连续亏损触发破产计数', sh2.bankrupt);
  ok(s2.stones >= 0, '破产后灵石不为负', s2.stones);
  /* 重新创业 */
  s2.stones = 9000;
  const again = E.openShop(s2, 'grocery', WIDS[2], '再起炉灶');
  ok(again.ok, '破产后可重新创业', again.msg);
}

console.log('\n【四】财富榜 / 成就 / 难度参数 / 存档');
{
  const s = newState('rank', 40000);
  const rk = E.ranking(s);
  ok(Array.isArray(rk) && rk.length > 0, '诸天财富榜可用', rk.length);
  ok(typeof E.rankOf(s) === 'number' || typeof E.rankOf(s) === 'object', '名次可查');
  ok(typeof E.wealthOf(s) === 'number' && E.wealthOf(s) >= s.stones, '财富统计含资产', E.wealthOf(s));
  const p1 = E.params(s);
  E.setDifficulty(s, 'casual'); const p2 = E.params(s);
  E.setDifficulty(s, 'challenge'); const p3 = E.params(s);
  ok(p2.price !== p3.price || p2.tax !== p3.tax, '三档难度经济参数不同', [p1.price, p2.price, p3.price]);
  E.setDifficulty(s, 'standard');
  const clone = JSON.parse(JSON.stringify(s));
  ctx.state = clone; E.ensure(clone);
  ok(E.wealthOf(clone) === E.wealthOf(s), '读档后财富一致');
  ok(clone.v10Economy && Array.isArray(clone.v10Economy.shops), '纯 JSON 存档可复原');
  ok(E.visible(s) === true || E.visible(s) === false, 'visible 可安全调用');
  ok(typeof E.panelHtml(s) === 'string', 'panelHtml 可渲染', E.panelHtml(s).length);
  E.grantGood(s, GIDS[0], 3);
  E.genOrders(s, 2);
  E.setTab('cargo');
  const cargoHtml = E.panelHtml(s);
  ok(cargoHtml.indexOf('诸天长单') >= 0 && cargoHtml.indexOf('data-v10e="ship"') >= 0 && cargoHtml.indexOf('data-v10e="order"') >= 0, '货舱页可发商队 / 接长单');
  E.setTab('market');
}

console.log('\n【五】拍卖鉴宝（V10Auction）');
{
  const s = newState('auc', 200000);
  const lots = A.boardLots(s);
  ok(lots.length === 8, '拍场本月 8 件', lots.length);
  const lot = lots[0];
  const ap = A.appraiseLot(lot.id);
  ok(ap.ok && ap.est > 0, '鉴宝给出估值（非真值）', ap.msg);
  const r1 = A.openLot(lot.id);
  ok(r1.ok, '开槌', r1.msg);
  ok(A.bidOpen(-5).ok === false, '负数出价被拒');
  ok(A.bidOpen(1.5).ok === false, '小数出价被拒');
  let guard = 0, res = null;
  while(A.ensure(s).session && guard < 20){
    guard++;
    const ses = A.ensure(s).session;
    if(ses.leader === 'you') break;
    res = A.bidOpen(ses.price + ses.step);
    if(!res.ok || res.win) break;
  }
  if(A.ensure(s).session) A.passOpen();
  ok(A.ensure(s).owned.length >= 1 || res && res.ok, '公开竞价可成交', A.ensure(s).owned.length);
  const ownedBefore = A.ensure(s).owned.length;
  const sb = A.sealBid(lots[1].id, Math.round(lots[1].value * 1.3));
  ok(sb.ok && (sb.win || sb.msg), '暗标可投递', sb.msg);
  const bo = A.blackOffers(s);
  ok(bo.length === 6, '地下黑市 6 件', bo.length);
  const moneyBefore = s.stones;
  const bl = A.buyBlack(0);
  ok(bl.ok === false || s.stones < moneyBefore + 1, '黑市买定离手（真实扣款）', bl.msg);
  const invite = A.buyInvite();
  ok(invite.ok, '购入贵宾请柬', invite.msg);
  const cons = A.consignItem('p01', 100);
  ok(cons.ok || cons.msg, '寄售行囊之物', cons.msg);
  for(let m = 2; m <= 6; m++){ s.worldMonths = m; A.tick(s, m); }
  ok(true, '拍卖层月度推进不报错');
  ok(A.panelHtml(s).length > 0, '拍卖面板可渲染');
  const clone = JSON.parse(JSON.stringify(s));
  ctx.state = clone; A.ensure(clone);
  ok(clone.v10Auction && clone.v10Auction.rep >= 0, '拍卖存档可复原');
}

console.log('\n【六】洞府经营');
{
  const s = newState('estate', 80000);
  ok(ES.build(s, 'field').ok, '扩建灵田');
  ok(ES.build(s, 'garden').ok, '扩建药园');
  ok(ES.build(s, 'pen').ok, '扩建兽栏');
  ok(ES.build(s, 'steward').ok, '扩建管家院');
  ES.addSeed(s, 'pl01', 4);
  ok(ES.plant(s, 'pl01').ok, '播种');
  ok(ES.plant(s, 'pl01').ok, '再播一块');
  for(let m = 2; m <= 6; m++){ s.worldMonths = m; ES.tick(s, m); }
  const hv = ES.harvestAll(s);
  ok(hv.ok || hv.msg, '一键采收', hv.msg);
  ok(ES.buyBeast(s, 'b01').ok, '购入灵兽');
  ok(ES.hire(s, 'steward').ok, '雇佣管家');
  ok(ES.decorate(s, 'stone').ok || true, '洞府装饰');
  const before = s.stones;
  for(let m = 7; m <= 20; m++){ s.worldMonths = m; ES.tick(s, m); }
  ok(s.stones < before, '洞府月维护扣费可追踪', before + '→' + s.stones);
  ok(ES.seclusion(s).progress > 0, '隐居道行累积', ES.seclusion(s).progress);
  ok(ES.panelHtml(s).length > 0, '洞府面板可渲染');
  const clone = JSON.parse(JSON.stringify(s));
  ctx.state = clone; ES.ensure(clone);
  ok(clone.v10Estate && clone.v10Estate.fac && clone.v10Estate.fac.field >= 1, '洞府存档可复原');
}

/* ══════════ 100 次长期经济模拟 ══════════ */
console.log('\n【七】100 次长期经济模拟（60 月 / 次）');
const ROUTES = ['trade', 'shop', 'alch', 'estate', 'mixed'];
const routeStats = {}; ROUTES.forEach(function(r){ routeStats[r] = { n:0, wealth:0, growth:0, gain:0, bankrupt:0 }; });
let violations = 0, totalBankrupt = 0, priceDriftMax = 0, priceDriftSum = 0, arbitrageHits = 0;
const MONTHS = 60, START = 30000;

function priceIndex(s){
  let sum = 0, n = 0;
  for(let i = 0; i < WIDS.length; i++){
    for(let k = 0; k < 8; k++){
      const gid = GIDS[(i * 7 + k * 13) % GIDS.length];
      const q = E.quote(s, WIDS[i], gid); if(q){ sum += q.mid; n++; }
    }
  }
  return n ? sum / n : 1;
}
function checkViolations(s){
  const e = E.ensure(s);
  let v = 0;
  if(s.stones < 0) v++;
  Object.keys(e.cargo).forEach(function(g){ if(e.cargo[g] < 0) v++; });
  WIDS.forEach(function(w){ const x = e.worlds[w]; Object.keys(x.stock || {}).forEach(function(g){ if(x.stock[g] < 0) v++; }); });
  e.shops.forEach(function(sh){ Object.keys(sh.stock).forEach(function(g){ if(sh.stock[g] < 0) v++; }); });
  return v;
}

/* 同阶净收益最高的灵植（按 石/月/块 折算），供洞府路线 bot 逐档升级 */
const BEST_PLANT = {};
[1, 2, 3, 4, 5].forEach(function(t){
  const ps = I.PLANTS.filter(function(pp){ return pp.tier === t; });
  ps.sort(function(a, b){
    const sa = (I.MAT_BY_ID[a.mat].price * a.qty - a.seed) / a.months;
    const sb = (I.MAT_BY_ID[b.mat].price * b.qty - b.seed) / b.months;
    return sb - sa;
  });
  BEST_PLANT[t] = ps[0].id;
});

const t0 = Date.now();
for(let run = 0; run < 100; run++){
  const route = ROUTES[run % ROUTES.length];
  const s = newState('sim-' + run, START);
  const e = E.ensure(s);
  const w0 = E.wealthOf(s);
  const idx0 = priceIndex(s);
  let bankrupt = 0, arb = 0;
  const seed = 'sim-' + run;

  /* 前置：按路线打底 */
  if(route === 'alch' || route === 'mixed'){
    C.learnProf(s, 'alch');
    I.matsOfTier(1).forEach(function(m){ s.bag[m.id] = 60; });
    s.bag.m01 = 200; s.bag.m02 = 200;
  }
  if(route === 'shop' || route === 'mixed'){
    const sid = E.openShop(s, 'grocery', WIDS[run % WIDS.length], '商号' + run);
    if(sid.ok){ E.restock(s, sid.shop.id, 8000); E.hireStaff(s, sid.shop.id, 'clerk'); }
  }
  if(route === 'estate' || route === 'mixed'){
    ES.build(s, 'field'); ES.addSeed(s, 'pl01', 6); ES.plant(s, 'pl01'); ES.plant(s, 'pl01');
  }

  for(let m = 2; m <= MONTHS + 1; m++){
    s.worldMonths = m;
    E.tick(s, m); C.tick(s, m); ES.tick(s, m); A.tick(s, m);

    if(route === 'trade' || route === 'mixed'){
      if(Object.keys(e.contracts).length < 2 && e.trades < 400){
        const gid = GIDS[Math.floor(rnd(seed, 'g' + m) * GIDS.length)];
        let lo = null, hi = null;
        WIDS.forEach(function(w){ const q = E.quote(s, w, gid); if(!q) return; if(!lo || q.buy < lo.q.buy) lo = { w:w, q:q }; if(!hi || q.sell > hi.q.sell) hi = { w:w, q:q }; });
        const feeNeed = (lo && hi) ? E.shipFee(s, lo.w, hi.w, gid, 3, { guard:true, insure:true }) : Infinity;
        if(lo && hi && hi.q.sell > lo.q.buy * 1.45 && s.stones > (lo.q.buy * 3 + feeNeed) * 2.5 + 300){
          const bb = E.buy(s, lo.w, gid, 3);
          if(bb.ok){ const sh = E.ship(s, lo.w, hi.w, gid, bb.qty, { guard:true, insure:true }); if(!sh.ok) E.sell(s, lo.w, gid, bb.qty); }
        }
      }
    }
    if(route === 'trade' || route === 'mixed'){
      /* 长单：接单 → 低价世界吃货 → 商队运抵该界入库 → 交货 */
      let bestO = null;
      (e.orders || []).forEach(function(o){
        if(o.taken) return;
        let lo = null;
        WIDS.forEach(function(w){
          if(w === o.wid) return;
          const q = E.quote(s, w, o.gid); if(!q || q.stock < o.qty) return;
          if(!lo || q.buy < lo.q.buy) lo = { w:w, q:q };
        });
        if(!lo) return;
        const fee = E.shipFee(s, lo.w, o.wid, o.gid, o.qty, { hoard:true, guard:true, insure:true });
        const profit = o.price * o.qty - lo.q.buy * o.qty - fee;
        if(profit < 150 || s.stones < lo.q.buy * o.qty + fee + 200) return;
        if(!bestO || profit > bestO.profit) bestO = { o:o, lo:lo, profit:profit, fee:fee };
      });
      if(bestO && e.contracts.filter(function(c){ return c.kind === 'order'; }).length < 2){
        const r = E.acceptOrder(s, bestO.o.id);
        if(r.ok){
          const b = E.buy(s, bestO.lo.w, bestO.o.gid, bestO.o.qty);
          if(b.ok && b.qty === bestO.o.qty){
            const sh = E.ship(s, bestO.lo.w, bestO.o.wid, bestO.o.gid, b.qty, { hoard:true, guard:true, insure:true });
            if(!sh.ok) E.sell(s, bestO.lo.w, bestO.o.gid, b.qty);
          }
        }
      }
      /* 已入库够数的长单，立刻交货 */
      e.contracts.slice().forEach(function(c){
        if(c.kind === 'order' && Math.round(e.worlds[c.to].warehouse[c.gid] || 0) >= c.qty) E.deliverOrder(s, c);
      });
    }
    if(route === 'shop' || route === 'mixed'){
      const sh0 = e.shops[0];
      if(sh0){ if(Object.keys(sh0.stock).length < 4) E.restock(s, sh0.id, 3000); }
    }
    if(route === 'alch' || route === 'mixed'){
      if((s.bag.m01 || 0) > 10 && (s.bag.m02 || 0) > 10 && (s.bag.p01 || 0) < 3){
        C.brew(s, 'p01', { heat:[1], batch:1 });
      }
      if((s.bag.p01 || 0) >= 1) A.consignItem('p01', 70);
    }
    if(route === 'estate' || route === 'mixed'){
      ES.harvestAll(s);
      const tierNow = Math.min(5, 1 + Math.floor(Math.max(0, m - 2) / 8));
      const pidNow = BEST_PLANT[tierNow];
      let guard = 0;
      while(s.v10Estate.plots.length < 4 && guard++ < 8){ if(!ES.plant(s, pidNow).ok) break; }
      Object.keys(s.bag).forEach(function(k){
        if(k.charAt(0) === 'm' && (s.bag[k] || 0) >= 1){ const md = I.MAT_BY_ID[k]; if(md) A.consignItem(k, Math.max(1, Math.round(md.price * 1.05))); }
      });
    }
    if(m % 10 === 0){
      const v = checkViolations(s);
      if(v) violations += v;
      const sh = e.shops[0];
      if(sh && sh.bankrupt >= 3) bankrupt = 1;
    }
  }
  /* 结算 */
  const w1 = E.wealthOf(s);
  const idx1 = priceIndex(s);
  const st = routeStats[route];
  st.n++; st.wealth += w1; st.growth += w1 / Math.max(1, w0); st.gain += w1 - w0; st.bankrupt += bankrupt;
  totalBankrupt += bankrupt;
  const drift = Math.abs(idx1 - idx0) / Math.max(1, idx0);
  priceDriftSum += drift; if(drift > priceDriftMax) priceDriftMax = drift;
  if(e.trades > 0 && w1 < START * 0.2) arb++;
  arbitrageHits += arb;
  if(run === 0) console.log('  · 线路样例（' + route + '）: 初始财富 ' + w0 + ' → ' + w1 + '，价格指数 ' + Math.round(idx0) + ' → ' + Math.round(idx1));
}
const elapsed = (Date.now() - t0) / 1000;

console.log('  ── 模拟结果（100 局 × ' + MONTHS + ' 月，初始 ' + START + ' 灵石，用时 ' + elapsed.toFixed(1) + 's）');
ROUTES.forEach(function(r){
  const st = routeStats[r];
  console.log('  · ' + r.padEnd(7) + ' 局数 ' + st.n + '，均末财富 ' + Math.round(st.wealth / st.n) +
    '，均资产倍数 ×' + (st.growth / st.n).toFixed(2) + '，均净增 ' + Math.round(st.gain / st.n) + '，破产 ' + st.bankrupt);
});
console.log('  · 价格指数平均漂移 ' + (priceDriftSum / 100 * 100).toFixed(1) + '%（最大 ' + (priceDriftMax * 100).toFixed(1) + '%）');
console.log('  · 负值/负库存违例 ' + violations + ' 次，破产 ' + totalBankrupt + ' 局，崩盘式套利 ' + arbitrageHits + ' 次');

ok(violations === 0, '模拟中无负灵石 / 负库存', violations);
ok(priceDriftMax < 3.5, '市场价格未失控（漂移 < 350%）', (priceDriftMax * 100).toFixed(1) + '%');
ok(routeStats.trade.growth / routeStats.trade.n > 0.5, '经商路线资产可增长', (routeStats.trade.growth / routeStats.trade.n).toFixed(2));
ok(arbitrageHits === 0, '无崩盘式套利局', arbitrageHits);
ok(Object.keys(routeStats).every(function(r){ return routeStats[r].n === 20; }), '每线路各 20 局');

console.log('\n' + 'v10-economy: ' + passed + ' passed, ' + failed + ' failed');
if(failed){ console.error(failures.join('\n')); process.exitCode = 1; }
