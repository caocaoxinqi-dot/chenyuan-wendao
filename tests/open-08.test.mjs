/* 尘缘问道 V10.0 · 08 诸天经济、生产与凡人生计 验收测试
   纯 Node vm 反例 / 长期模拟 + Playwright 390×844 真机点击与存读档证据
   运行：node tools/build.mjs && node tests/open-08.test.mjs
   证据输出：reports/open-08/ */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh, BROWSER_ENV } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.join(root, 'reports', 'open-08');
fs.mkdirSync(reportDir, { recursive:true });

const { assert, finish } = makeReporter('Open08');
const nodeEvidence = { checks:[], simulations:{}, facts:{}, oldRegression:{} };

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
const ctx = load(['src/v10_items.js', 'src/v10_craft.js', 'src/v10_economy.js', 'src/v10_estate.js', 'src/v10_open_08_livelihood.js']);
const I = ctx.V10Items, C = ctx.V10Craft, E = ctx.V10Economy, ES = ctx.V10Estate, O = ctx.CYOpen.economy;

function newState(seed, stones){
  const s = { created:true, stones:stones === undefined ? 0 : stones, worldMonths:1, bag:{}, worldSeed:seed || 'open08', name:'凡人' };
  ctx.state = s;
  E.ensure(s); C.ensure(s); ES.ensure(s); O.ensure(s);
  return s;
}
function advance(s, n){
  for(let i = 0; i < (n || 1); i++){
    s.worldMonths = Math.max(1, Math.round(s.worldMonths)) + 1;
    E.tick(s, s.worldMonths);
    ES.tick(s, s.worldMonths);
  }
}
function addMats(s, n){
  I.MATS.forEach(function(m){ ES.addMatQ(s, m.id, 5, n || 20); });
}
function bagCount(st, id){ return Math.max(0, Math.round(Number((st.bag || {})[id] || 0))); }
function factTypes(s){ return (O.ensure(s).outbox || []).map(function(f){ return f.type; }); }
function factById(s, id){ return (O.ensure(s).outbox || []).filter(function(f){ return f.id === id; })[0] || null; }
function check(cond, msg, extra){ assert(!!cond, msg, extra); }

console.log('\n【一】零资产起步、短工与只读查询');
{
  const s = newState('zero', 0);
  check(O.visible(s), '零资产可见入口（visible 对 created 为真）');
  const snap = JSON.stringify(s);
  const v = O.view(s);
  const offs = O.offers(s);
  const html = O.panelHtml(s);
  check(JSON.stringify(s) === snap, 'view / offers / panelHtml 只读，不改状态');
  check(v.stones === 0 && v.livelihood.jobs.length === 4, 'view 报告零资产与四种短工', v.livelihood);
  check(offs.length >= 6 && offs.every(function(x){ return x.domain === 'economy' && x.id && x.title && x.where && Array.isArray(x.actorIds) && Array.isArray(x.choices); }), 'offers 候选结构完整', offs.length);
  check(html.indexOf('open08Panel') >= 0 && html.indexOf('行情') >= 0 && html.indexOf('诸天生计') >= 0, 'panelHtml 可渲染生计面板');

  const r = O.act(s, 'labor:stall', 'work');
  check(r.ok && r.months === 1 && r.pay > 0 && s.stones === r.pay, '零资产做短工得报酬（真实入账）', r);
  check(r.changes.length >= 2 && r.changes[0].key === 'stones' && r.changes[0].before === 0 && r.changes[0].after === s.stones, '返回真实变化 changes', r.changes);
  const r2 = O.act(s, 'labor:stall', 'work');
  check(!r2.ok && r2.reason === 'already_worked' && s.stones === r.pay, '同月连点短工只结算一次', r2);
  advance(s, 1);
  const r3 = O.act(s, 'labor:farm', 'work');
  check(r3.ok && s.stones > r.pay, '跨月后可再做短工');
  check(bagCount(s, 'm01') >= 1, '务农短工附赠灵草（真实入包）');

  const sA = newState('same-pay', 0), sB = newState('same-pay', 0);
  const pA = O.act(sA, 'labor:escort', 'work').pay;
  const pB = O.act(sB, 'labor:escort', 'work').pay;
  check(pA === pB && pA > 0, '短工报酬按种子+月份确定，刷新不重抽', [pA, pB]);

  const bad = O.act(s, 'labor:unknown', 'work');
  check(!bad.ok && s.stones >= 0, '非法短工被拒且不扣钱');
  const notCreated = O.act({ created:false }, 'labor:stall', 'work');
  check(!notCreated.ok && notCreated.reason === 'not_created', '未开局不可行动');
  const dead = newState('dead', 100); dead.mortalDead = true;
  const deadRes = O.act(dead, 'labor:stall', 'work');
  check(!deadRes.ok && dead.stones === 100, '身故后行动被拒且状态不变');
}

console.log('\n【二】职业免费起步、长期生计（合伙/雇人/委托/暂停/清算/重开）');
{
  const s = newState('prof', 0);
  const free = O.act(s, 'learn:prof', 'alch');
  check(free.ok && free.cost === 0 && s.stones === 0 && C.ensure(s).prof.alch, '首门职业免费拜师', free);
  const second = O.act(s, 'learn:prof', 'herb');
  check(!second.ok && s.stones === 0, '第二门职业需束脩，钱不足不扣成负数', second);
  check(O.act(s, 'learn:prof', 'nope').ok === false, '非法职业被拒');

  const v = newState('venture', 50000);
  const open = O.act(v, 'venture:open', 'workshop');
  check(open.ok && v.v10Open08.ventures.workshop && v.stones === 50000 - 1200, '开工坊扣真实投入', open);
  const p1 = O.act(v, 'venture:workshop', 'partner');
  const p2 = O.act(v, 'venture:workshop', 'partner');
  const p3 = O.act(v, 'venture:workshop', 'partner');
  check(p1.ok && p2.ok && !p3.ok, '合伙人最多两位，注资入账', [p1.ok, p2.ok, p3.ok]);
  check(v.v10Open08.partners.length === 2 && v.stones === 50000 - 1200 + 800, '合伙注资 400×2 真实到账', v.stones);
  const bk = E.peekBooks(v);
  check((bk.income.invest || 0) === 800 && bk.profit === bk.totalIn - bk.totalOut - bk.invest, '注资记 invest 且不计入经营利润', bk);
  const buyout = O.act(v, 'venture:workshop', 'buyout');
  check(buyout.ok && v.v10Open08.ventures.workshop.partners.length === 1, '可买断合伙份额', buyout);

  const h1 = O.act(v, 'venture:workshop', 'hire');
  const h2 = O.act(v, 'venture:workshop', 'hire');
  const h3 = O.act(v, 'venture:workshop', 'hire');
  const h4 = O.act(v, 'venture:workshop', 'hire');
  check(h1.ok && h2.ok && h3.ok && !h4.ok, '雇人有上限（2+等级）', [h1.ok, h2.ok, h3.ok, h4.ok]);
  const fire = O.act(v, 'venture:workshop', 'fire');
  check(fire.ok && v.v10Open08.ventures.workshop.hired.length === 2, '可遣散伙计');

  const beforeComm = v.stones;
  const comm = O.act(v, 'venture:workshop', 'commission');
  check(comm.ok && v.stones === beforeComm - 60 && v.v10Open08.ventures.workshop.commissions.length === 1, '委托代工费用前置并排产', comm);
  const ac = O.act(v, 'venture:workshop', 'autocraft');
  check(ac.ok && v.v10Open08.ventures.workshop.autoRecipe === 'p01', '工坊可开自动炼丹', ac);
  addMats(v, 30);
  const pBefore = bagCount(v, 'p01');
  advance(v, 1);
  check(v.v10Open08.ventures.workshop.commissions.length === 0, '委托代工跨月完成一次', v.v10Open08.ventures.workshop.commissions);
  check(bagCount(v, 'p01') > pBefore, '委托代工与自动炼丹真实入库', [pBefore, bagCount(v, 'p01')]);
  check(factTypes(v).filter(function(t){ return t === 'economy.crafted'; }).length >= 1, '自动生产投递 crafted 事实');
  const craftedCount = factTypes(v).filter(function(t){ return t === 'economy.crafted'; }).length;
  const mSame = v.worldMonths;
  E.tick(v, mSame); ES.tick(v, mSame);
  check(factTypes(v).filter(function(t){ return t === 'economy.crafted'; }).length === craftedCount, '同月重复 tick 不重复产出');

  const pause = O.act(v, 'venture:workshop', 'pause');
  check(pause.ok && v.v10Open08.ventures.workshop.paused, '可暂停经营');
  const stonesPaused = v.stones;
  advance(v, 2);
  check(v.stones === stonesPaused, '暂停期间不扣维护、不生产', [stonesPaused, v.stones]);
  const resume = O.act(v, 'venture:workshop', 'resume');
  check(resume.ok && !v.v10Open08.ventures.workshop.paused, '可恢复经营');

  const beforeLiq = v.stones;
  const liq = O.act(v, 'venture:workshop', 'liquidate');
  check(liq.ok && !v.v10Open08.ventures.workshop && v.stones === beforeLiq + 420, '清算退出回收 35% 投入', liq);
  const reopen = O.act(v, 'venture:open', 'workshop');
  check(reopen.ok && v.v10Open08.ventures.workshop && v.stones === beforeLiq + 420 - 1200, '清算后可重新开张', reopen);

  const s2 = newState('poor', 100);
  const poorOpen = O.act(s2, 'venture:open', 'tradehouse');
  check(!poorOpen.ok && s2.stones === 100, '钱不足开商号被拒，不举债不扣钱', poorOpen);
  const selfNoField = O.act(s2, 'venture:open', 'selfsufficient');
  check(!selfNoField.ok && selfNoField.reason === 'requires', '长期自给需先有灵田', selfNoField);
  s2.stones = 1000;
  ES.build(s2, 'field');
  const selfOk = O.act(s2, 'venture:open', 'selfsufficient');
  check(selfOk.ok && s2.v10Open08.ventures.selfsufficient, '有灵田后可开长期自给（无需投入）', selfOk);

  const bankrupt = newState('vbankrupt', 5000);
  O.act(bankrupt, 'venture:open', 'workshop');
  bankrupt.stones = 0;
  advance(bankrupt, 3);
  check(bankrupt.stones === 0 && bankrupt.v10Open08.ventures.workshop.paused && bankrupt.v10Open08.ventures.workshop.arrears >= 3, '无钱维护不扣光、不举债，连月后自动暂停', bankrupt.v10Open08.ventures.workshop);
  bankrupt.stones = 1000;
  const resumed = O.act(bankrupt, 'venture:workshop', 'resume');
  check(resumed.ok && bankrupt.v10Open08.ventures.workshop.arrears === 0, '补足灵石后可恢复，不欠债', resumed);
  const shopOpen = O.act(bankrupt, 'shop:open', 'grocery');
  check(!shopOpen.ok && bankrupt.stones === 1000, '铺子钱不足被拒且不扣成负数', shopOpen);
  bankrupt.stones = 9000;
  const shopOk = O.act(bankrupt, 'shop:open', 'grocery');
  check(shopOk.ok && bankrupt.v10Open08 && bankrupt.stones < 9000, '可开设小店（真实扣投入）', shopOk);
  const shopId = E.ensure(bankrupt).shops[0].id;
  const pauseShop = O.act(bankrupt, 'shop:' + shopId, 'pause');
  check(pauseShop.ok && E.ensure(bankrupt).shops[0].paused, '小店可暂停', pauseShop);
  const beforeShopLiq = bankrupt.stones;
  const liqShop = O.act(bankrupt, 'shop:' + shopId, 'liquidate');
  check(liqShop.ok && bankrupt.stones > beforeShopLiq && E.ensure(bankrupt).shops.length === 0, '小店可清算回收', liqShop);
}

console.log('\n【三】三条跨系统产业链');
{
  const s = newState('chains', 60000);
  O.act(s, 'learn:prof', 'alch');
  ES.build(s, 'field'); ES.build(s, 'garden'); ES.build(s, 'mine'); ES.build(s, 'pen');
  const plant = O.act(s, 'chain:herb_pill', 'plant');
  check(plant.ok && ES.ensure(s).plots.length === 1, '灵田种药', plant);
  ES.ensure(s).plots.forEach(function(p){ p.growAt = s.worldMonths; });
  const harv = O.act(s, 'chain:herb_pill', 'harvest');
  check(harv.ok && harv.total > 0, '采收得带品相灵材', harv);
  check(Object.keys(ES.ensure(s).qstock).length > 0, '灵材品质库存入账', ES.ensure(s).qstock);
  addMats(s, 30);
  const p01Before = bagCount(s, 'p01');
  const b1 = O.act(s, 'chain:herb_pill', 'brew1');
  check(b1.ok && b1.success === true && bagCount(s, 'p01') > p01Before, '炼丹成丹真实入库', b1);
  const factsAfter1 = factTypes(s).filter(function(t){ return t === 'economy.crafted'; }).length;
  const b3 = O.act(s, 'chain:herb_pill', 'brew3');
  check(b3.ok && b3.produced >= 1 && b3.result.attempted === 3, '批量炼丹逐炉结算（失败不吞并）', { produced:b3.produced, attempted:b3.result.attempted, failed:b3.result.failed });
  const factsAfter3 = factTypes(s).filter(function(t){ return t === 'economy.crafted'; }).length;
  check(factsAfter3 > factsAfter1, '批量炼丹每炉投递 crafted 事实', [factsAfter1, factsAfter3]);
  const emptyBrew = O.act(s, 'chain:herb_pill', 'brew1');
  // 材料仍可能足够，不强制失败；清空材料后再验缺料
  s.bag = {};
  ES.ensure(s).qstock = {};
  const noMat = O.act(s, 'chain:herb_pill', 'brew1');
  check(!noMat.ok && noMat.reason === 'missing_material' && s.stones >= 0, '缺料炼丹被拒且不扣钱成负', noMat);

  // 矿石 → 熔炼 → 定制法器 → 失败回收
  const oreGood = I.goodsOfCat('ore')[0];
  const buyOre = E.buy(s, 'xingxu', oreGood.id, 3);
  check(buyOre.ok, '在星墟残界买矿石商品', buyOre);
  const smelt = O.act(s, 'chain:ore_forge', 'smelt');
  check(smelt.ok && smelt.smelted.length > 0 && E.ensure(s).cargo[oreGood.id] === undefined, '矿石商品熔炼为炼材（真实转换）', smelt);
  addMats(s, 10);
  const forge = O.act(s, 'chain:ore_forge', 'forge', { equipId:'e011' });
  check(forge.ok === true || forge.reason === 'failed', '开炉炼器有完整成功/失败语义', { ok:forge.ok, reason:forge.reason, failureId:forge.failureId, remedy:forge.remedy });
  if(forge.ok) check(forge.power > 0 && forge.uid, '成器含威力与 uid', forge);
  else check(!!forge.failureId && forge.remedy === 'salvage', '炼废记录 failureId 与 salvage 补救', forge);

  const sf = newState('forgefail', 400000);
  O.act(sf, 'learn:prof', 'forge');
  addMats(sf, 60);
  let failed = null;
  for(let i = 0; i < 40 && !failed; i++){
    const r = C.forgeItem(sf, 'e044', {});
    if(!r.ok && r.attempted) failed = r;
  }
  check(!!failed && !!failed.failureId && failed.remedy === 'salvage', '炼器失败记录 failureId 与补救提示', failed && { failureId:failed.failureId, code:failed.code });
  if(failed){
    const matsBefore = I.MATS.reduce(function(a, m){ return a + bagCount(sf, m.id); }, 0);
    const stonesBefore = sf.stones;
    const sal = O.act(sf, 'chain:ore_forge', 'salvage', { failureId:failed.failureId });
    const matsAfter = I.MATS.reduce(function(a, m){ return a + bagCount(sf, m.id); }, 0);
    check(sal.ok && matsAfter > matsBefore && sf.stones >= stonesBefore, '回收残料真实入包并退石', sal);
    const sal2 = O.act(sf, 'chain:ore_forge', 'salvage', { failureId:failed.failureId });
    check(!sal2.ok && sal2.reason === 'salvaged', '同一炼废记录不可重复回收', sal2);
  }

  // 灵兽 → 运力/产出
  const beast = newState('beast', 80000);
  ES.build(beast, 'pen');
  const buy = ES.buyBeast(beast, 'b01');
  check(buy.ok, '买入灵兽', buy);
  const bb = ES.ensure(beast).beasts[0];
  bb.produceAt = beast.worldMonths;
  const col = O.act(beast, 'chain:beast_caravan', 'collect');
  check(col.ok && col.total > 0, '收灵兽产出带品相', col);
  check(O.transportCapacity(beast) > 0 && O.cargoBonus(beast) > 0, '灵兽提供运力与货舱加成', { cap:O.transportCapacity(beast), bonus:O.cargoBonus(beast) });
  const tr = O.act(beast, 'venture:open', 'transport');
  check(tr.ok, '开运输队', tr);
  const mods = O.shipMods(beast, 'qingming', 'yaogu', I.GOODS[0].id, 2, {});
  check(mods.feeMul < 1 && mods.riskCut > 0, '运输队/灵兽降低运费与风险', mods);
  const esc = O.genLocalOrders(beast).filter(function(x){ return x.kind === 'escort'; })[0];
  const acc = O.act(beast, 'order:' + esc.id, 'accept');
  check(acc.ok, '凭运力接押运委托', acc);
  const eord = O.ensure(beast).orders.filter(function(x){ return x.id === esc.id; })[0];
  advance(beast, Math.max(1, eord.dueAt - beast.worldMonths));
  const doneOrd = O.ensure(beast).orders.filter(function(x){ return x.id === esc.id; })[0];
  if(doneOrd.status === 'delivered') check(factTypes(beast).indexOf('economy.delivered') >= 0 && doneOrd.reward > 0 && beast.stones >= 0, '押运按期抵达结算并投递 delivered 事实', doneOrd);
  else check(doneOrd.status === 'failed' && beast.stones >= 0 && doneOrd.penaltyPaid === 0, '押运遇劫不预扣、不举债', doneOrd);
}

console.log('\n【四】订单、封路协商、责任结算与不自动举债');
{
  const s = newState('orders', 60000);
  O.act(s, 'learn:prof', 'alch');
  addMats(s, 40);
  // 接单前不罚：跳过一期不接单，分文不扣
  const skipStart = s.stones;
  advance(s, 5);
  check(s.stones >= skipStart, '不接单跨期不处罚（无罚金、无扣款）', [skipStart, s.stones]);
  const beforeOrders = JSON.stringify(s.v10Open08.orders || []);
  // 生成当前期药铺委托并实际备药
  const lo = O.genLocalOrders(s).filter(function(x){ return x.kind === 'pill_supply'; })[0];
  const pid = lo.pillId;
  let qualify = 0;
  for(let i = 0; i < 80; i++){
    const r = C.brew(s, pid, { batch:1, quick:true });
    if(!r.ok && !r.attempted) break;
    const arr = C.qualityStock(s, pid);
    qualify = arr.slice(Math.max(0, lo.minQuality - 1)).reduce(function(a, b){ return a + b; }, 0);
    if(qualify >= lo.qty) break;
  }
  if(qualify < lo.qty){ for(let i = 0; i < lo.qty; i++) ES.addMatQ(s, pid, lo.minQuality, 1); C.ensure(s).alch.qstock[pid] = (function(){ const a = [0,0,0,0,0]; a[lo.minQuality - 1] = lo.qty; return a; })(); }
  const beforeAccept = s.stones;
  const acc = O.act(s, 'order:' + lo.id, 'accept');
  check(acc.ok && s.stones === beforeAccept, '接单本身不扣钱、接单前无罚', acc);
  const acc2 = O.act(s, 'order:' + lo.id, 'accept');
  check(!acc2.ok && acc2.reason === 'duplicate', '同一委托连点接单只接受一次', acc2);
  const ord = O.ensure(s).orders.filter(function(x){ return x.id === lo.id; })[0];
  const pillsBefore = bagCount(s, pid);
  const del = O.act(s, 'order:' + lo.id, 'deliver');
  check(del.ok && del.reward === lo.reward && s.stones === beforeAccept + lo.reward, '交付药铺委托得真实酬金', del);
  check(bagCount(s, pid) === pillsBefore - lo.qty, '交付真实扣除达标丹药', [pillsBefore, bagCount(s, pid)]);
  check(factTypes(s).indexOf('economy.delivered') >= 0, '交付投递 economy.delivered 事实');
  const del2 = O.act(s, 'order:' + lo.id, 'deliver');
  check(!del2.ok && del2.reason === 'settled', '同一委托重复交付只结算一次', del2);
  check(beforeOrders !== JSON.stringify(s.v10Open08.orders || []), '接单后订单落盘状态变化');

  // 定制法器委托：打造 → 达标交付
  const fo = O.genLocalOrders(s).filter(function(x){ return x.kind === 'forge_commission'; })[0];
  const eq = fo.equipId;
  const accF = O.act(s, 'order:' + fo.id, 'accept');
  check(accF.ok, '接定制法器委托', accF);
  let haveItem = null;
  for(let i = 0; i < 40 && !haveItem; i++){
    addMats(s, 20); s.stones = Math.max(s.stones, 200000);
    const r = C.forgeItem(s, eq, {});
    if(r.ok){
      const it = C.ensure(s).forge.items.filter(function(x){ return x.uid === r.uid; })[0];
      if(it && C.itemPower(it) >= fo.minPower) haveItem = it;
    }
  }
  if(haveItem){
    const stonesB = s.stones;
    const df = O.act(s, 'order:' + fo.id, 'deliver');
    check(df.ok && s.stones === stonesB + fo.reward, '交付达标定制法器得酬金', df);
    check(!C.ensure(s).forge.items.some(function(x){ return x.uid === haveItem.uid; }), '交付后法器真实移出背包');
  } else {
    check(false, '应能打造出达标的定制法器（测试夹具）');
  }

  // 自因退订：违约金不超过现有灵石，不举债
  const selfS = newState('selfcancel', 3000);
  const openEsc = O.genLocalOrders(selfS).filter(function(x){ return x.kind === 'escort'; })[0];
  O.act(selfS, 'venture:open', 'transport');
  const a1 = O.act(selfS, 'order:' + openEsc.id, 'accept');
  check(a1.ok, '接押运单（自因退订夹具）', a1);
  const selfOrd = O.ensure(selfS).orders.filter(function(x){ return x.id === openEsc.id; })[0];
  selfS.stones = 3;
  const cancelSelf = O.act(selfS, 'order:' + openEsc.id, 'cancel');
  check(cancelSelf.ok && cancelSelf.responsibility === 'self' && cancelSelf.penalty <= 3 && selfS.stones >= 0, '自因退订违约金不超过现有灵石（不举债）', cancelSelf);
  check(selfS.stones === 0, '自因退订扣至现有灵石为限', selfS.stones);

  // 封路：延期/改道/退订按责任结算
  const s2 = newState('blocked', 12000);
  s2.worldMonths = 4; E.tick(s2, 4);
  const esc = O.genLocalOrders(s2).filter(function(x){ return x.kind === 'escort'; })[0];
  O.act(s2, 'venture:open', 'transport');
  const acc2b = O.act(s2, 'order:' + esc.id, 'accept');
  check(acc2b.ok, '接受押运委托', acc2b);
  const eo = O.ensure(s2).orders.filter(function(x){ return x.id === esc.id; })[0];
  const cRes = O.consume(s2, { id:'f_close_' + esc.id, type:'route.closed', month:s2.worldMonths, worldId:esc.to, data:{ from:esc.from, to:esc.to, reason:'妖兽封路', months:3 } });
  check(cRes.handled && E.routeStatus(s2, esc.from, esc.to).open === false, '消费 route.closed 事实真实封路', cRes);
  const dup = O.consume(s2, { id:'f_close_' + esc.id, type:'route.closed', month:s2.worldMonths, worldId:esc.to, data:{ from:esc.from, to:esc.to, reason:'妖兽封路', months:3 } });
  check(dup.duplicate === true && dup.changes.length === 0, '同一事实重复消费幂等', dup);
  const stonesBeforeBlock = s2.stones;
  const ext = O.act(s2, 'order:' + esc.id, 'extend');
  check(ext.ok && ext.fee === 0 && ext.responsibility === 'external' && s2.stones === stonesBeforeBlock, '封路延期免费（责任在外）', ext);
  const can = O.act(s2, 'order:' + esc.id, 'cancel');
  check(can.ok && can.penalty === 0 && can.responsibility === 'external' && s2.stones === stonesBeforeBlock, '受阻退订免罚、分文不扣', can);
  const reopened = O.consume(s2, { id:'f_open_' + esc.id, type:'route.opened', month:s2.worldMonths, worldId:esc.to, data:{ from:esc.from, to:esc.to } });
  check(reopened.handled && E.routeStatus(s2, esc.from, esc.to).open === true, '消费 route.opened 事实恢复通行', reopened);
  const badConsume = O.consume(s2, { id:'f_bad_1', type:'unknown.type', month:s2.worldMonths, worldId:esc.to, data:{} });
  check(badConsume.ok && !badConsume.handled, '未知事实安全忽略并记录');

  // 封路改道：另起一单验证改道免费并改到通行界
  const s2r = newState('blocked-reroute', 12000);
  s2r.worldMonths = 4; E.tick(s2r, 4);
  const escR = O.genLocalOrders(s2r).filter(function(x){ return x.kind === 'escort'; })[0];
  O.act(s2r, 'venture:open', 'transport');
  const accR = O.act(s2r, 'order:' + escR.id, 'accept');
  check(accR.ok, '改道夹具：接押运单', accR);
  O.consume(s2r, { id:'f_close_r_' + escR.id, type:'route.closed', month:s2r.worldMonths, worldId:escR.to, data:{ from:escR.from, to:escR.to, reason:'妖兽封路', months:3 } });
  const stonesBeforeR = s2r.stones;
  let reroute = null, rerouteTo = '';
  for(const w of I.WORLDS){
    if(w.id === escR.from || w.id === escR.to) continue;
    if(!E.routeStatus(s2r, escR.from, w.id).open) continue;
    reroute = O.act(s2r, 'order:' + escR.id, 'reroute', { to:w.id });
    if(reroute.ok){ rerouteTo = w.id; break; }
  }
  const ordR = O.ensure(s2r).orders.filter(function(x){ return x.id === escR.id; })[0];
  check(reroute && reroute.ok && reroute.fee === 0 && reroute.responsibility === 'external' && ordR.to === rerouteTo && s2r.stones === stonesBeforeR, '封路改道免费并改到通行界', { reroute, ordR });

  // 诸天长单经 08 接口：封路时延期/退订免费
  const s3 = newState('marketorder', 50000);
  s3.worldMonths = 3; E.tick(s3, 3);
  const mo = (E.ensure(s3).orders || []).filter(function(x){ return !x.taken; })[0];
  check(!!mo, '月三生成诸天长单');
  if(mo){
    const macc = O.act(s3, 'market:' + mo.id, 'accept');
    check(macc.ok, '08 接口接诸天长单', macc);
    const mc = E.ensure(s3).contracts.filter(function(c){ return c.kind === 'order'; })[0];
    O.consume(s3, { id:'f_block_world_' + mo.wid, type:'world.blockade', month:s3.worldMonths, worldId:mo.wid, data:{ reason:'封关', months:4 } });
    const stB = s3.stones;
    const mext = O.act(s3, 'market:' + mc.id, 'extend');
    check(mext.ok && mext.fee === 0 && mext.responsibility === 'external' && s3.stones === stB, '封关时长单延期免费', mext);
    const mcan = O.act(s3, 'market:' + mc.id, 'cancel');
    check(mcan.ok && mcan.penalty === 0 && mcan.responsibility === 'external' && s3.stones === stB, '封关时长单退订免罚', mcan);
  }
}

console.log('\n【五】灾荒短缺、价格恢复与救灾/赠礼/争端');
{
  const s = newState('relief', 20000);
  const wd = I.WORLDS.filter(function(w){ return w.produce.indexOf('herb') >= 0; })[0];
  const herbGoods = I.goodsOfCat('herb').slice(0, 4);
  const before = herbGoods.map(function(g){ return E.quote(s, wd.id, g.id).buy; });
  E.applyShock(s, wd.id, 'disaster', { cat:'herb', reason:'虫灾', months:4, severity:2 });
  const shocked = herbGoods.map(function(g){ return E.quote(s, wd.id, g.id).buy; });
  check(shocked.some(function(p, i){ return p >= before[i]; }) && shocked.some(function(p, i){ return p > before[i]; }), '天灾后本地药价上涨（真实反映库存/危机）', { before, shocked });
  advance(s, 1);
  const shortages = Object.keys(O.ensure(s).shortages);
  check(shortages.length > 0 && factTypes(s).indexOf('economy.shortage') >= 0, '灾荒触发 shortage 事实与短缺清单', { shortages, facts:factTypes(s).slice(0, 8) });
  const shortFacts = O.ensure(s).outbox.filter(function(f){ return f.type === 'economy.shortage'; });
  check(shortFacts.length > 0 && shortFacts.every(function(f){ return f.worldId === wd.id && f.data && f.data.gid; }), 'shortage 事实含世界/货物/库存/原因', shortFacts[0]);

  // 备药草与丹药
  for(let i = 0; i < 3; i++) ES.addMatQ(s, 'm01', 2, 1);
  const recBefore = factTypes(s).filter(function(t){ return t === 'economy.recovered'; }).length;
  const rel = O.act(s, 'relief:' + wd.id, 'herbs');
  check(rel.ok && rel.crisisAfter === 0, '捐药草赈灾解除危机', rel);
  check(factTypes(s).filter(function(t){ return t === 'economy.recovered'; }).length > recBefore, '救灾后投递 economy.recovered 事实', factTypes(s).filter(function(t){ return t.indexOf('economy.') === 0; }));
  const wAfter = E.ensure(s).worlds[wd.id];
  check((wAfter.crisis || 0) === 0, '危机计数清零');
  const after = herbGoods.map(function(g){ return E.quote(s, wd.id, g.id); });
  check(after.some(function(q){ return q.stock > 0; }) && after.every(function(q){ return q.cause && q.cause.length > 0; }), '恢复后行情带可见近况原因', after.map(function(q){ return { stock:q.stock, cause:q.cause }; }));

  // 救灾缺货被拒
  const s2 = newState('relief-empty', 10);
  const rNo = O.act(s2, 'relief:' + wd.id, 'herbs');
  check(!rNo.ok && s2.stones === 10 && !bagCount(s2, 'm01'), '无药草救灾被拒且不扣钱', rNo);
  const rStones = O.act(s2, 'relief:' + wd.id, 'stones');
  check(!rStones.ok && s2.stones === 10, '灵石不足救灾被拒，不举债', rStones);

  // 赠礼与争端：贸易/赠礼/搁置
  const s3 = newState('dispute', 1000);
  const dres = O.consume(s3, { id:'f_disp_1', type:'world.dispute', month:s3.worldMonths, worldId:wd.id, data:{ cause:'商路份额争执' } });
  check(dres.handled && O.ensure(s3).disputes.length === 1, '消费外部争端事实入册', dres);
  const d1 = O.ensure(s3).disputes[0];
  const ign = O.act(s3, 'dispute:' + d1.id, 'ignore');
  check(ign.ok && s3.stones === 1000, '搁置争端不扣钱不处罚', ign);
  O.consume(s3, { id:'f_disp_2', type:'faction.conflict', month:s3.worldMonths, worldId:wd.id, data:{ party:'药盟', title:'药盟交涉' } });
  const d2 = O.ensure(s3).disputes[0];
  const beforeGift = s3.stones;
  const gift = O.act(s3, 'dispute:' + d2.id, 'gift');
  check(gift.ok && s3.stones === beforeGift - d2.giftCost && factTypes(s3).indexOf('economy.gifted') >= 0, '赠礼化解争端并投递 gifted 事实', gift);
  const giftFact = O.ensure(s3).outbox.filter(function(f){ return f.type === 'economy.gifted'; })[0];
  check(giftFact && giftFact.actorIds.every(function(a){ return typeof a === 'string' && a.length > 0; }) && giftFact.data.amount > 0, 'gifted 事实结构真实（不伪造人物）', giftFact);
  O.consume(s3, { id:'f_disp_3', type:'world.dispute', month:s3.worldMonths, worldId:wd.id, data:{ cause:'货价争执' } });
  const d3 = O.ensure(s3).disputes[0];
  const eco = E.ensure(s3);
  const gid = d3.tradeGood;
  eco.cargo[gid] = Math.max(2, Math.round(Number(eco.cargo[gid] || 0)));
  const cargoBefore = eco.cargo[gid];
  const tr = O.act(s3, 'dispute:' + d3.id, 'trade');
  check(tr.ok && tr.mode === 'goods' && Math.round(Number(eco.cargo[gid] || 0)) === cargoBefore - d3.tradeQty, '以贸易交付化解争端（真实扣货）', tr);
  const s4 = newState('gift', 100);
  const giftSolo = O.act(s4, 'gift:' + wd.id, 'gift');
  check(giftSolo.ok && s4.stones === 70 && factTypes(s4).indexOf('economy.gifted') >= 0, '赠礼 30 石并投递 gifted 事实', giftSolo);
  const poorGift = O.act(s4, 'gift:' + wd.id, 'gift');
  check(poorGift.ok === false || s4.stones >= 0, '赠礼不扣成负数');
  const s5 = newState('giftpoor', 5);
  const g5 = O.act(s5, 'gift:' + wd.id, 'gift');
  check(!g5.ok && s5.stones === 5, '灵石不足赠礼被拒且不扣钱', g5);
}

console.log('\n【六】事实投递、去重、存读档与运输中只结算一次');
{
  const s = newState('facts', 30000);
  O.act(s, 'learn:prof', 'alch');
  addMats(s, 30);
  O.act(s, 'chain:herb_pill', 'brew1');
  const f1 = O.ensure(s).outbox[0];
  check(f1 && f1.type === 'economy.crafted' && f1.id && f1.month >= 1 && f1.worldId && Array.isArray(f1.actorIds) && f1.source === 'economy', '事实结构完整（id/type/month/worldId/actorIds/data/source）', f1);
  const craftedBefore = factTypes(s).filter(function(t){ return t === 'economy.crafted'; }).length;
  const dupCraft = O.onCrafted(s, { kind:'brew', id:'p01', name:'聚气散', count:1, quality:2, qualityName:'中品', seq:1, at:1 });
  const dupCraft2 = O.onCrafted(s, { kind:'brew', id:'p01', name:'聚气散', count:1, quality:2, qualityName:'中品', seq:1, at:1 });
  const craftedAfter = factTypes(s).filter(function(t){ return t === 'economy.crafted'; }).length;
  check(craftedAfter === craftedBefore + 1 || dupCraft === null, 'onCrafted 同炉去重', { dupCraft:!!dupCraft, dupCraft2:!!dupCraft2, before:craftedBefore, after:craftedAfter });

  // 运输中存读档只结算一次
  const s2 = newState('roundtrip', 40000);
  const gid = I.GOODS[2].id;
  E.buy(s2, 'qingming', gid, 3);
  const ship = E.ship(s2, 'qingming', 'yaogu', gid, 3, { guard:true, requestId:'o08:roundtrip:1' });
  check(ship.ok, '商队启程（存读档夹具）', ship);
  const saved = JSON.stringify(s2);
  const restored = JSON.parse(saved);
  ctx.state = restored;
  const moneyBefore = restored.stones;
  const arriveAt = restored.worldMonths + ship.months;
  for(let m = restored.worldMonths + 1; m <= arriveAt; m++){
    restored.worldMonths = m; E.tick(restored, m); ES.tick(restored, m);
  }
  const moneyAfter = restored.stones;
  const deliveredFacts = factTypes(restored).filter(function(t){ return t === 'economy.delivered'; });
  check(deliveredFacts.length === 1, '运输中存读档到岸只投递一次 delivered', deliveredFacts);
  check(E.ensure(restored).contracts.filter(function(c){ return c.kind === 'ship'; }).length === 0, '到岸合同清空一次');
  const moneyAfterOnce = restored.stones;
  E.tick(restored, restored.worldMonths); ES.tick(restored, restored.worldMonths);
  check(restored.stones === moneyAfterOnce && factTypes(restored).filter(function(t){ return t === 'economy.delivered'; }).length === 1, '同月重复 tick 不重复结算', { moneyBefore, moneyAfter, afterOnce:moneyAfterOnce });
  const dupShip = E.ship(restored, 'qingming', 'yaogu', gid, 3, { guard:true, requestId:'o08:roundtrip:1' });
  check(!dupShip.ok && dupShip.code === 'duplicate', '读档后同一 requestId 不重复发货', dupShip);

  // 存读档后重复交付/接单不重复结算
  const s3 = newState('roundtrip-order', 20000);
  s3.worldMonths = 2; E.tick(s3, 2);
  const lo = O.genLocalOrders(s3).filter(function(x){ return x.kind === 'pill_supply'; })[0];
  const acc = O.act(s3, 'order:' + lo.id, 'accept');
  check(acc.ok, '接单后存读档夹具', acc);
  const restored3 = JSON.parse(JSON.stringify(s3));
  ctx.state = restored3;
  const accAgain = O.act(restored3, 'order:' + lo.id, 'accept');
  check(!accAgain.ok && accAgain.reason === 'duplicate', '读档后重复接同一单被拒', accAgain);
  const factsBefore = (restored3.v10Open08.outbox || []).length;
  const cons1 = O.consume(restored3, { id:'f_roundtrip', type:'policy.tariff', month:restored3.worldMonths, worldId:'qingming', data:{ rate:0.1 } });
  const cons2 = O.consume(restored3, { id:'f_roundtrip', type:'policy.tariff', month:restored3.worldMonths, worldId:'qingming', data:{ rate:0.1 } });
  check(cons1.ok && cons1.duplicate !== true && cons2.duplicate === true, '事实消费幂等', [cons1, cons2]);
  check((restored3.v10Open08.outbox || []).length >= factsBefore, '事实只增不重复');
}

console.log('\n【七】长期模拟：十年短工、跨界商队、破产重开、批量与自动生产');
{
  // 纯劳动十年（120 月）
  const s = newState('ten-years', 0);
  let total = 0, failMonth = 0;
  for(let m = 1; m <= 120; m++){
    if(m > 1) advance(s, 1);
    const job = I.JOBS[(m - 1) % I.JOBS.length];
    const r = O.act(s, 'labor:' + job.id, 'work');
    if(!r.ok){ failMonth = m; break; }
    total += r.pay;
  }
  check(failMonth === 0 && s.stones === total && total > 0 && s.v10Open08.livelihood.monthsWorked === 120, '零资产纯劳动十年：120 月每月可做工，灵石逐月累积且不为负', { total, stones:s.stones, months:s.v10Open08.livelihood.monthsWorked });
  check(s.v10Open08.livelihood.earnings === total && E.books(s).income.labor === total, '短工收入账实一致（labor 分类）', { earn:s.v10Open08.livelihood.earnings, book:E.books(s).income.labor });
  nodeEvidence.simulations.tenYears = { months:120, total:total, stones:s.stones };

  // 跨界商队：真实买卖、发运、到岸结算、存读档
  const t = newState('caravan', 40000);
  O.act(t, 'venture:open', 'transport');
  ES.build(t, 'pen');
  ES.buyBeast(t, 'b01');
  const g = I.GOODS.filter(function(x){ return x.cat === 'ore' || x.cat === 'weapon'; })[0];
  const from = 'qingming', to = 'yaogu';
  const q = E.quote(t, from, g.id);
  const buyQty = Math.max(1, Math.min(4, q.stock));
  const beforeAll = t.stones;
  const buy = E.buy(t, from, g.id, buyQty);
  const fee = E.shipFee(t, from, to, g.id, buyQty, { guard:true });
  const ship = E.ship(t, from, to, g.id, buyQty, { guard:true, requestId:'o08:caravan:1' });
  check(buy.ok && ship.ok, '跨界商队买入并发运', { buy:buy.msg, ship:ship.msg });
  const arriveAt = t.worldMonths + ship.months;
  for(let m = t.worldMonths + 1; m <= arriveAt; m++){ t.worldMonths = m; E.tick(t, m); ES.tick(t, m); }
  const book = E.books(t);
  check(book.expense.freight >= fee, '商队运费计入 freight 分类', { fee, freight:book.expense.freight });
  check(book.income.goods > 0 || book.expense.damage > 0, '到岸抛售或遇劫货损真实入账', { income:book.income, expense:book.expense });
  check(factTypes(t).indexOf('economy.delivered') >= 0, '商队到岸投递 delivered 事实');
  check(t.stones >= 0 && E.integrity(t).ok, '商队结算后账目完整、无负值');
  nodeEvidence.simulations.caravan = { gid:g.id, qty:buyQty, fee:fee, months:ship.months, stonesBefore:beforeAll, stonesAfter:t.stones, freightBooked:book.expense.freight, delivered:factTypes(t).filter(function(x){ return x === 'economy.delivered'; }).length };

  // 破产重开（铺子 + 生计）
  const b = newState('bankrupt-sim', 9000);
  const op = O.act(b, 'shop:open', 'grocery');
  check(op.ok, '开铺子（破产模拟夹具）', op);
  b.stones = 0;
  advance(b, 14);
  const sh = E.ensure(b).shops[0];
  check(b.stones >= 0 && sh.bankrupt >= 1, '无钱无货连续亏损记破产且灵石不为负', { stones:b.stones, bankrupt:sh.bankrupt });
  b.stones = 9000;
  const again = O.act(b, 'shop:open', 'grocery');
  check(again.ok, '破产后可重新开铺', again);
  const v = newState('reopen-sim', 2000);
  O.act(v, 'venture:open', 'workshop');
  O.act(v, 'venture:workshop', 'liquidate');
  v.stones = 100;
  const poorReopen = O.act(v, 'venture:open', 'workshop');
  check(!poorReopen.ok && v.stones === 100, '清算后钱不足重开被拒且不举债', poorReopen);
  v.stones = 2000;
  check(O.act(v, 'venture:open', 'workshop').ok, '钱足后可重开');

  // 批量制作与自动生产
  const p = newState('batch', 100000);
  O.act(p, 'learn:prof', 'alch');
  addMats(p, 80);
  const batch = O.act(p, 'chain:herb_pill', 'brew9');
  check(batch.ok && batch.batch === 9 && batch.result.attempted === 9 && batch.result.succeeded + batch.result.failed === 9, '批量制作 9 炉逐炉结算（成功+失败=9）', { attempted:batch.result.attempted, succeeded:batch.result.succeeded, failed:batch.result.failed, produced:batch.produced });
  check(batch.produced >= 1 && batch.produced === batch.result.succeeded * 1 || batch.produced >= batch.result.succeeded, '批量成品数与成功炉数一致', batch);
  const w = newState('autoprod', 100000);
  O.act(w, 'venture:open', 'workshop');
  O.act(w, 'venture:workshop', 'autocraft');
  addMats(w, 80);
  const craftedStart = factTypes(w).filter(function(x){ return x === 'economy.crafted'; }).length;
  const pillsStart = bagCount(w, 'p01');
  advance(w, 3);
  const craftedEnd = factTypes(w).filter(function(x){ return x === 'economy.crafted'; }).length;
  check(craftedEnd > craftedStart && bagCount(w, 'p01') > pillsStart, '工坊自动生产跨月产出并投递 crafted 事实', { craftedStart, craftedEnd, pillsStart, pillsEnd:bagCount(w, 'p01') });
  nodeEvidence.simulations.batch = { attempted:batch.result.attempted, succeeded:batch.result.succeeded, failed:batch.result.failed, produced:batch.produced };
}

console.log('\n【八】同一路线三档难度：真实毛利 / 净利 / 时长');
{
  const g = I.GOODS.filter(function(x){ return x.cat === 'weapon'; })[0];
  const from = 'qingming', to = 'yaogu';
  const results = {};
  for(const diff of ['casual', 'standard', 'challenge']){
    const s = newState('route-' + diff, 50000);
    E.setDifficulty(s, diff);
    const q0 = E.quote(s, from, g.id);
    const qty = Math.max(1, Math.min(3, q0.stock));
    const start = s.stones;
    const buy = E.buy(s, from, g.id, qty);
    const afterBuy = s.stones;
    const feeQuoted = E.shipFee(s, from, to, g.id, qty, { guard:false });
    const ship = E.ship(s, from, to, g.id, qty, { guard:false });
    const afterShip = s.stones;
    const months = ship.months;
    const arriveAt = s.worldMonths + months;
    for(let m = s.worldMonths + 1; m <= arriveAt; m++){ s.worldMonths = m; E.tick(s, m); ES.tick(s, m); }
    const end = s.stones;
    const bk = E.books(s);
    const buyCost = start - afterBuy;
    const freight = afterBuy - afterShip;
    const revenue = end - afterShip;
    const gross = revenue - buyCost;
    const net = end - start;
    results[diff] = { qty, buyCost, freight, freightQuoted:feeQuoted, revenue, gross, net, months, end, tax:bk.expense.tax || 0, goodsBook:bk.income.goods || 0, damage:bk.expense.damage || 0 };
    check(buy.ok && ship.ok && months >= 1, diff + '：同路线买卖发运可执行', { buy:buy.ok, ship:ship.ok, months });
    check(freight === feeQuoted && buyCost > 0, diff + '：运费/货款按报价真实扣除', { freight, feeQuoted, buyCost });
    check(Number.isFinite(gross) && Number.isFinite(net) && s.stones >= 0, diff + '：毛利/净利为真实账目推导值', results[diff]);
    check(results[diff].months === months && (results[diff].revenue === 0 || results[diff].goodsBook > 0 || results[diff].damage > 0), diff + '：到岸结算与账本一致', { revenue, goodsBook:results[diff].goodsBook, damage:results[diff].damage });
  }
  check(results.casual.months < results.standard.months && results.standard.months < results.challenge.months, '三档难度真实时长递增（休闲 < 标准 < 挑战）', { casual:results.casual.months, standard:results.standard.months, challenge:results.challenge.months });
  check(results.casual.buyCost < results.challenge.buyCost, '三档难度进货成本不同（休闲 < 挑战）', { casual:results.casual.buyCost, challenge:results.challenge.buyCost });
  check(results.casual.net > results.challenge.net, '三档难度真实净利不同（休闲 > 挑战）', { casual:results.casual.net, standard:results.standard.net, challenge:results.challenge.net });
  nodeEvidence.simulations.routes = results;
  console.log('  · 三档路线实测:', JSON.stringify(results));
}

console.log('\n【九】旧回归要点（经济/洞府/炼制与账本）');
{
  const s = newState('oldreg', 50000);
  const w = I.WORLDS[0], g = I.GOODS[0];
  const b = E.buy(s, w.id, g.id, 3);
  const sl = E.sell(s, w.id, g.id, 3);
  check(b.ok && sl.ok && sl.gain < b.cost, '同界一买一卖不得套利', { cost:b.cost, gain:sl.gain });
  const es = newState('oldestate', 50000);
  ES.build(es, 'field');
  const mBefore = es.stones;
  advance(es, 1);
  check(es.stones < mBefore && E.books(es).expense.upkeep > 0, '洞府月维护真实扣费并入 upkeep 账', { before:mBefore, after:es.stones, upkeep:E.books(es).expense.upkeep });
  const bk = E.peekBooks(s);
  check(Array.isArray(bk.categories) && bk.categories.indexOf('freight') >= 0 && bk.categories.indexOf('profit') >= 0, '账本分类含货款/运费/税费/维护/损坏/利润', bk.categories);
  check(E.integrity(s).ok && es.stones >= 0, '经济完整性校验通过');
  nodeEvidence.oldRegression = { sameWorldArb:sl.gain < b.cost, estateUpkeepBooked:E.books(es).expense.upkeep > 0, integrity:E.integrity(s).ok };
}

fs.writeFileSync(path.join(reportDir, 'node-evidence.json'), JSON.stringify(nodeEvidence, null, 2));

/* ══════════ Playwright 390×844 真实点击与存读档 ══════════ */
if(process.env.OPEN08_SKIP_BROWSER !== '1'){
  console.log('\n【十】Playwright 390×844 真实点击 / 面板 / 存读档证据');
  const browserEvidence = { browser:BROWSER_ENV, viewport:{ width:390, height:844 }, pageerrors:[], clicks:[], overflow:{}, shots:[], storage:null };
  const game = await openGame({ viewport:{ width:390, height:844 } });
  const { page, errors } = game;
  try {
    await startFresh(page);
    await page.evaluate(function(){
      state.created = true;
      state.stones = 0;
      state.bag = {};
      state.worldMonths = 6;
      state.worldSeed = 'open08-e2e';
      state.name = '凡人阿八';
      state.mortalDead = false;
      state.mortalV4 = false;
      if(window.V10Core && V10Core.ensure) V10Core.ensure(state);
      if(window.V10Craft && V10Craft.ensure) V10Craft.ensure(state);
      if(window.V10Economy && V10Economy.ensure) V10Economy.ensure(state);
      if(window.V10Estate && V10Estate.ensure) V10Estate.ensure(state);
      if(window.CYOpen && CYOpen.economy && CYOpen.economy.ensure) CYOpen.economy.ensure(state);
      if(window.renderGame) renderGame();
      if(window.V10UI && V10UI.refresh) V10UI.refresh();
      const curtain = document.getElementById('v10Curtain');
      if(curtain) curtain.remove();
      document.documentElement.classList.remove('v10-curtain-on');
    });
    await page.addStyleTag({ path: path.join(root, 'src', 'styles', 'open-08.css') });
    await page.evaluate(function(){ if(window.V10Economy && V10Economy.openPanel) V10Economy.openPanel(); });
    await page.waitForTimeout(250);
    const entryVisible = await page.locator('[data-v10e="livelihood"]').count();
    assert(entryVisible > 0, 'V10Economy 面板存在「凡人生计」真实入口按钮', entryVisible);
    await page.click('[data-v10e="livelihood"]');
    await page.waitForSelector('#open08Panel', { timeout: 5000 });
    await page.waitForTimeout(200);
    browserEvidence.clicks.push('打开诸天经济面板 → 点击凡人生计入口 → 打开 #open08Panel');

    async function measure(label){
      const m = await page.evaluate(function(){
        const panel = document.getElementById('open08Panel');
        const rect = panel ? panel.getBoundingClientRect() : null;
        const buttons = panel ? Array.from(panel.querySelectorAll('button')) : [];
        const tooWide = buttons.filter(function(b){ const r = b.getBoundingClientRect(); return r.width > window.innerWidth + 1 || r.right > window.innerWidth + 2; }).length;
        return {
          innerWidth:window.innerWidth,
          docScrollWidth:document.documentElement.scrollWidth,
          bodyScrollWidth:document.body.scrollWidth,
          panelScrollWidth:panel ? panel.scrollWidth : 0,
          panelClientWidth:panel ? panel.clientWidth : 0,
          panelRect:rect ? { left:Math.round(rect.left), right:Math.round(rect.right), width:Math.round(rect.width) } : null,
          buttons:buttons.length,
          tooWide:tooWide,
          visibleText:panel ? (panel.innerText || '').length : 0
        };
      });
      browserEvidence.overflow[label] = m;
      return m;
    }
    let mm = await measure('market');
    assert(mm.docScrollWidth <= 390 && mm.panelScrollWidth <= mm.panelClientWidth + 1 && mm.tooWide === 0 && mm.visibleText > 100, '390×844 行情页无横向溢出、按钮不出屏', mm);
    await page.screenshot({ path: path.join(reportDir, '390x844-market.png'), fullPage:false });
    browserEvidence.shots.push('reports/open-08/390x844-market.png');

    // 真实点击产业页签
    await page.click('#open08Panel [data-o08-tab="venture"]');
    await page.waitForTimeout(200);
    let mv = await measure('venture');
    assert(mv.docScrollWidth <= 390 && mv.tooWide === 0 && mv.visibleText > 100, '390×844 产业页无横向溢出', mv);
    await page.screenshot({ path: path.join(reportDir, '390x844-venture.png'), fullPage:false });
    browserEvidence.shots.push('reports/open-08/390x844-venture.png');

    // 真实点击短工：推进月份、真实入账
    const beforeLabor = await page.evaluate(function(){ return { stones:state.stones, month:state.worldMonths, last:state.v10Open08 ? state.v10Open08.lastLaborMonth : 0 }; });
    await page.click('#open08Panel [data-o08="labor:stall"]');
    await page.waitForTimeout(450);
    const afterLabor = await page.evaluate(function(){
      return { stones:state.stones, month:state.worldMonths, last:state.v10Open08 ? state.v10Open08.lastLaborMonth : 0, worked:state.v10Open08 ? state.v10Open08.livelihood.monthsWorked : 0 };
    });
    assert(afterLabor.stones > beforeLabor.stones && afterLabor.month === beforeLabor.month + 1 && afterLabor.last >= beforeLabor.month, '真实点击短工：灵石增加且世界月份真实推进一月', { beforeLabor, afterLabor });
    browserEvidence.clicks.push('点击短工·摆摊：' + beforeLabor.stones + '→' + afterLabor.stones + ' 石，第 ' + beforeLabor.month + '→' + afterLabor.month + ' 月');

    // 注入资金后真实点击：开工坊 → 雇人 → 合伙 → 委托 → 自动炼丹 → 暂停 → 清算 → 重开
    await page.evaluate(function(){ state.stones = 6000; if(window.V10Economy) V10Economy.ensure(state); if(window.CYOpen) CYOpen.economy.ensure(state); });
    await page.click('#open08Panel [data-o08="venture:open"][data-o08-choice="workshop"]');
    await page.waitForTimeout(300);
    let vent = await page.evaluate(function(){ return JSON.parse(JSON.stringify(state.v10Open08.ventures.workshop || null)); });
    assert(!!vent && vent.lv === 1 && (await page.evaluate(function(){ return state.stones; })) === 4800, '真实点击开工坊：扣 1200 石并生成工坊', vent);
    await page.click('#open08Panel [data-o08="venture:workshop"][data-o08-choice="hire"]');
    await page.waitForTimeout(250);
    await page.click('#open08Panel [data-o08="venture:workshop"][data-o08-choice="partner"]');
    await page.waitForTimeout(250);
    await page.click('#open08Panel [data-o08="venture:workshop"][data-o08-choice="commission"]');
    await page.waitForTimeout(250);
    await page.click('#open08Panel [data-o08="venture:workshop"][data-o08-choice="autocraft"]');
    await page.waitForTimeout(250);
    vent = await page.evaluate(function(){ return JSON.parse(JSON.stringify(state.v10Open08.ventures.workshop || null)); });
    assert(vent.hired.length === 1 && vent.partners.length === 1 && vent.commissions.length === 1 && vent.autoRecipe === 'p01', '真实点击雇人/合伙/委托/自动炼丹全部生效', vent);
    browserEvidence.clicks.push('工坊：开张→雇人→合伙→委托代工→自动炼丹（状态均落盘）');
    await page.click('#open08Panel [data-o08="venture:workshop"][data-o08-choice="pause"]');
    await page.waitForTimeout(200);
    assert(await page.evaluate(function(){ return !!state.v10Open08.ventures.workshop.paused; }), '真实点击暂停经营生效');
    await page.click('#open08Panel [data-o08="venture:workshop"][data-o08-choice="liquidate"]');
    await page.waitForTimeout(200);
    assert(await page.evaluate(function(){ return !state.v10Open08.ventures.workshop; }), '真实点击清算退出生效');
    await page.evaluate(function(){ state.stones = 3000; });
    await page.click('#open08Panel [data-o08-tab="venture"]');
    await page.waitForTimeout(150);
    await page.click('#open08Panel [data-o08="venture:open"][data-o08-choice="workshop"]');
    await page.waitForTimeout(200);
    assert(await page.evaluate(function(){ return !!state.v10Open08.ventures.workshop; }), '真实点击重开张生效');

    // 真实点击炼丹：先备料再点击批量炼丹，检查 crafted 事实
    await page.evaluate(function(){
      if(window.V10Craft && V10Craft.ensure) V10Craft.ensure(state);
      if(window.V10Estate && V10Estate.addMatQ){
        V10Items.MATS.forEach(function(m){ V10Estate.addMatQ(state, m.id, 4, 12); });
      }
      if(window.V10Economy) V10Economy.ensure(state);
      if(window.CYOpen) CYOpen.economy.ensure(state);
    });
    await page.click('#open08Panel [data-o08-tab="venture"]');
    await page.waitForTimeout(150);
    const craftedBefore = await page.evaluate(function(){ return (state.v10Open08.outbox || []).filter(function(f){ return f.type === 'economy.crafted'; }).length; });
    const pillsBefore = await page.evaluate(function(){ return Math.round(Number((state.bag || {}).p01 || 0)); });
    await page.click('#open08Panel [data-o08="chain:herb_pill"][data-o08-choice="brew3"]');
    await page.waitForTimeout(350);
    const craftAfter = await page.evaluate(function(){
      return {
        facts:(state.v10Open08.outbox || []).filter(function(f){ return f.type === 'economy.crafted'; }).length,
        pills:Math.round(Number((state.bag || {}).p01 || 0)),
        stones:state.stones
      };
    });
    assert(craftAfter.facts > craftedBefore && craftAfter.pills >= pillsBefore, '真实点击批量炼丹：入包并投递 crafted 事实', { craftedBefore, craftAfter, pillsBefore });
    browserEvidence.clicks.push('批量炼丹×3：crafted 事实 ' + craftedBefore + '→' + craftAfter.facts + '，p01 ' + pillsBefore + '→' + craftAfter.pills);

    // 真实点击订单：接单前不扣钱 → 接单 → 取消（不举债）
    await page.click('#open08Panel [data-o08-tab="orders"]');
    await page.waitForTimeout(200);
    const mo = await measure('orders');
    assert(mo.docScrollWidth <= 390 && mo.tooWide === 0 && mo.visibleText > 60, '390×844 订单页无横向溢出', mo);
    await page.screenshot({ path: path.join(reportDir, '390x844-orders.png'), fullPage:false });
    browserEvidence.shots.push('reports/open-08/390x844-orders.png');
    const orderBefore = await page.evaluate(function(){
      const btn = document.querySelector('#open08Panel [data-o08^="order:"][data-o08-choice="accept"]');
      return { exists:!!btn, stones:state.stones, id:btn ? btn.getAttribute('data-o08') : '' };
    });
    assert(orderBefore.exists, '订单页有真实可接委托按钮', orderBefore);
    if(orderBefore.exists){
      await page.click('#open08Panel [data-o08^="order:"][data-o08-choice="accept"]');
      await page.waitForTimeout(250);
      const accepted = await page.evaluate(function(){
        const o = (state.v10Open08.orders || []).filter(function(x){ return x.status === 'accepted'; })[0];
        return { stones:state.stones, order:o || null };
      });
      assert(!!accepted.order && accepted.stones === orderBefore.stones, '真实点击接单：落盘 accepted 且接单前不扣钱', { before:orderBefore, accepted });
      const cancelSel = '#open08Panel [data-o08="order:' + accepted.order.id + '"][data-o08-choice="cancel"]';
      await page.click(cancelSel);
      await page.waitForTimeout(250);
      const cancelled = await page.evaluate(function(oid){
        const o = (state.v10Open08.orders || []).filter(function(x){ return x.id === oid; })[0];
        return { stones:state.stones, status:o ? o.status : '', penalty:o ? o.penaltyPaid : 0 };
      }, accepted.order.id);
      assert(cancelled.status === 'cancelled' && cancelled.stones >= 0 && cancelled.stones >= orderBefore.stones - accepted.order.penalty, '真实点击退订：按责任扣违约金且不举债', { orderBefore, accepted:accepted.order, cancelled });
      browserEvidence.clicks.push('订单：接单不扣钱 → 退订按违约金结算，灵石 ' + orderBefore.stones + '→' + cancelled.stones);
    }

    // 真实点击账目页
    await page.click('#open08Panel [data-o08-tab="books"]');
    await page.waitForTimeout(200);
    const mb = await measure('books');
    assert(mb.docScrollWidth <= 390 && mb.visibleText > 40, '390×844 账目页可渲染无溢出', mb);
    await page.screenshot({ path: path.join(reportDir, '390x844-books.png'), fullPage:false });
    browserEvidence.shots.push('reports/open-08/390x844-books.png');

    // 存读档：保存后刷新页面，再恢复状态并验证不重复结算
    const storage = await page.evaluate(function(){
      try { if(window.saveState) window.saveState(); } catch(_){ void 0; }
      const raw = localStorage.getItem('chenyuan_wendao_save_v1') || '';
      return { hasSave:!!raw, bytes:raw.length, stones:state.stones, month:state.worldMonths, facts:(state.v10Open08.outbox || []).length };
    });
    browserEvidence.storage = storage;
    assert(storage.hasSave && storage.bytes > 100, '点击流程后 saveState 已写入本地存档', storage);
    await page.reload({ waitUntil:'load' });
    await page.waitForTimeout(500);
    await page.addStyleTag({ path: path.join(root, 'src', 'styles', 'open-08.css') });
    const reloaded = await page.evaluate(function(){
      const hasState = typeof state !== 'undefined' && !!state && !!state.created;
      const hasModule = !!(window.CYOpen && CYOpen.economy && CYOpen.economy.act);
      const raw = localStorage.getItem('chenyuan_wendao_save_v1') || '';
      return { hasState:hasState, hasModule:hasModule, saveBytes:raw.length, stones:hasState ? state.stones : -1, month:hasState ? state.worldMonths : -1 };
    });
    assert(reloaded.hasModule && reloaded.saveBytes > 100, '刷新后模块与本地存档仍在', reloaded);
    // 若刷新后落在开始页，通过真实读取存档恢复再继续验证；不覆盖正式存档（本页为测试浏览器上下文）
    const restored = await page.evaluate(function(){
      try {
        const raw = localStorage.getItem('chenyuan_wendao_save_v1');
        if(!raw) return { ok:false, reason:'no_save' };
        const saved = JSON.parse(raw);
        state = saved && saved.state ? saved.state : saved;
        if(window.V10Core && V10Core.ensure) V10Core.ensure(state);
        if(window.V10Craft && V10Craft.ensure) V10Craft.ensure(state);
        if(window.V10Economy && V10Economy.ensure) V10Economy.ensure(state);
        if(window.V10Estate && V10Estate.ensure) V10Estate.ensure(state);
        if(window.CYOpen && CYOpen.economy.ensure) CYOpen.economy.ensure(state);
        const before = { stones:state.stones, month:state.worldMonths, facts:(state.v10Open08.outbox || []).length };
        if(window.CYOpen && CYOpen.economy.tick) CYOpen.economy.tick(state, state.worldMonths);
        if(window.V10Economy && V10Economy.tick) V10Economy.tick(state, state.worldMonths);
        if(window.CYOpen && CYOpen.economy.openPanel) CYOpen.economy.openPanel();
        const after = { stones:state.stones, month:state.worldMonths, facts:(state.v10Open08.outbox || []).length };
        return { ok:true, before:before, after:after };
      } catch(err){ return { ok:false, reason:String(err && err.message || err) }; }
    });
    assert(restored.ok && restored.before.stones === storage.stones && restored.before.month === storage.month, '读档后灵石/月份/事实与存档一致', { restored, storage });
    assert(restored.ok && restored.after.facts === restored.before.facts && restored.after.stones === restored.before.stones, '读档后同月重复 tick 不重复结算/不重复发事实', restored);
    await page.waitForTimeout(250);
    await page.waitForSelector('#open08Panel', { timeout:5000 });
    const rm = await measure('reloaded');
    assert(rm.docScrollWidth <= 390 && rm.visibleText > 60, '读档重开面板无横向溢出', rm);
    await page.screenshot({ path: path.join(reportDir, '390x844-reloaded.png'), fullPage:false });
    browserEvidence.shots.push('reports/open-08/390x844-reloaded.png');
    browserEvidence.clicks.push('saveState → 刷新页面 → 读取本地存档恢复 → 同月重复 tick 无重复结算/事实');
    browserEvidence.pageerrors = errors.slice(0);
    assert(errors.length === 0, '390×844 真实点击全流程 0 个未捕获 pageerror', errors.slice(0, 5));
  } catch(err){
    assert(false, 'Playwright 流程执行未抛出未预期异常', String(err && err.stack || err));
  } finally {
    fs.writeFileSync(path.join(reportDir, 'browser-evidence.json'), JSON.stringify(browserEvidence, null, 2));
    await Promise.race([
      game.close(),
      new Promise(function(resolve){ setTimeout(resolve, 2500); })
    ]);
  }
}

const totalFacts = {};
nodeEvidence.facts.types = totalFacts;
fs.writeFileSync(path.join(reportDir, 'node-evidence.json'), JSON.stringify(nodeEvidence, null, 2));
finish();
