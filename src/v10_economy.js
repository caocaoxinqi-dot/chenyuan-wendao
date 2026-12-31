/* 尘缘问道 V10.0 · V10Economy —— 十三世界动态市场 · 商铺帝国 · 财富榜 */
(function(){
'use strict';
const I = window.V10Items;
if(!I) return;

function num(v, d){ v = Number(v); return isFinite(v) ? v : (d === undefined ? 0 : d); }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]; }); }
function hash(str){
  let h = 2166136261 >>> 0; str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function rnd(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function seedOf(s){ return String((s && s.worldSeed) || (s && s.v6Life && s.v6Life.seed) || (s && s.name) || 'v10'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }

/* ══════════ 对外适配层（总控可覆盖） ══════════ */
const API = {
  money:function(s){ return Math.max(0, Math.round(num(s.stones, 0))); },
  addMoney:function(s, n){ s.stones = Math.max(0, Math.round(num(s.stones, 0) + num(n, 0))); return s.stones; },
  bag:function(s, k){ return Math.max(0, Math.round(num((s.bag || {})[k], 0))); },
  addBag:function(s, k, n){ const q = Math.round(num(n, 0)); if(!q) return 0; s.bag = s.bag || {}; s.bag[k] = Math.max(0, Math.round(num(s.bag[k], 0) + q)); return s.bag[k]; },
  takeBag:function(s, k, n){ n = Math.max(0, Math.round(num(n, 0))); if(!n) return true; if(API.bag(s, k) < n) return false; s.bag[k] = API.bag(s, k) - n; return true; },
  attach:function(patch){ if(patch && typeof patch === 'object') Object.keys(patch).forEach(function(k){ if(typeof patch[k] === 'function') API[k] = patch[k]; }); return API; }
};
window.V10 = window.V10 || {};
window.V10.econApi = API;
function api(){ return (window.V10 && window.V10.econApi) || API; }

/* ══════════ 难度经济参数 ══════════ */
const DIFF = {
  casual:    { label:'休闲', price:0.88, tax:0.5,  wage:0.8,  upkeep:0.8, profit:1.15, rival:0.85, drift:0.7 },
  standard:  { label:'标准', price:1.0,  tax:1.0,  wage:1.0,  upkeep:1.0, profit:1.0,  rival:1.0,  drift:1.0 },
  challenge: { label:'挑战', price:1.12, tax:1.35, wage:1.2,  upkeep:1.3, profit:0.9,  rival:1.2,  drift:1.35 }
};
function params(s){ return DIFF[(s && s.v10Economy && s.v10Economy.diff) || 'standard'] || DIFF.standard; }
function setDifficulty(s, d){ if(!DIFF[d]) return { ok:false, msg:'没有这个难度' }; const e = ensure(s); e.diff = d; return { ok:true, msg:'经济难度设为「' + DIFF[d].label + '」' }; }

/* ══════════ 状态 ══════════ */
function ensure(s){
  if(!s || typeof s !== 'object') return null;
  let e = s.v10Economy;
  if(!e || typeof e !== 'object' || Array.isArray(e)) e = s.v10Economy = {};
  if(!DIFF[e.diff]) e.diff = 'standard';
  if(!e.worlds || typeof e.worlds !== 'object' || Array.isArray(e.worlds)) e.worlds = {};
  I.WORLDS.forEach(function(w){
    let x = e.worlds[w.id];
    if(!x || typeof x !== 'object') x = e.worlds[w.id] = {};
    if(!x.stock || typeof x.stock !== 'object') x.stock = {};
    if(!x.demand || typeof x.demand !== 'object') x.demand = {};
    if(!x.warehouse || typeof x.warehouse !== 'object') x.warehouse = {};
    if(!x.event || typeof x.event !== 'object') x.event = null;
    if(x.war === undefined) x.war = 0;
    if(x.crisis === undefined) x.crisis = 0;
    if(x.license === undefined) x.license = 0;
    if(x.tariff === undefined) x.tariff = 0.07;
    if(x.prosper === undefined) x.prosper = 1;
  });
  if(!e.cargo || typeof e.cargo !== 'object' || Array.isArray(e.cargo)) e.cargo = {};
  if(!Array.isArray(e.contracts)) e.contracts = [];
  if(!Array.isArray(e.shops)) e.shops = [];
  if(!Array.isArray(e.ledger)) e.ledger = [];
  if(!Array.isArray(e.wealthLog)) e.wealthLog = [];
  if(!Array.isArray(e.news)) e.news = [];
  if(!Array.isArray(e.orders)) e.orders = [];
  if(!e.ach || typeof e.ach !== 'object' || Array.isArray(e.ach)) e.ach = {};
  if(!e.rivals || !Array.isArray(e.rivals) || e.rivals.length !== I.RIVALS.length){
    e.rivals = I.RIVALS.map(function(r){ return { id:r.id, name:r.name, personality:r.personality, wealth:r.wealth, aggr:r.aggr, wealth0:r.wealth }; });
  }
  if(!e.seq) e.seq = 0;
  if(!e.seq2) e.seq2 = 0;
  if(!e.lastTick) e.lastTick = 0;
  if(e.earn === undefined) e.earn = 0;
  if(e.spend === undefined) e.spend = 0;
  if(e.trades === undefined) e.trades = 0;
  if(e.contractSeq === undefined) e.contractSeq = 0;
  if(e.cargoCap === undefined) e.cargoCap = 60;
  return e;
}
function worldOf(s, wid){ const e = ensure(s); return e.worlds[wid] || e.worlds[I.WORLDS[0].id]; }
function worldDef(wid){ return I.WORLD_BY_ID[wid] || I.WORLDS[0]; }
function goodOf(gid){ return I.GOOD_BY_ID[gid] || null; }

/* ══════════ 市场供需 ══════════ */
function defStock(wid, gid){
  const w = worldDef(wid), g = goodOf(gid); if(!g) return 0;
  let s0 = 14 + g.tier * 3;
  if(w.produce.indexOf(g.cat) >= 0) s0 += 14 + g.tier;
  if(w.consume.indexOf(g.cat) >= 0) s0 = Math.max(2, s0 - 6 - g.tier);
  return clamp(Math.round(s0), 0, 60);
}
function defDemand(wid, gid){
  const w = worldDef(wid), g = goodOf(gid); if(!g) return 0;
  let d = 4 + g.tier;
  if(w.consume.indexOf(g.cat) >= 0) d += 6;
  if(w.produce.indexOf(g.cat) >= 0) d = Math.max(1, d - 3);
  return clamp(Math.round(d), 0, 40);
}
function stockOf(e, wid, gid){
  const w = e.worlds[wid]; if(!w) return 0;
  const v = w.stock[gid];
  return clamp(Math.round(v === undefined ? defStock(wid, gid) : num(v, 0)), 0, 99);
}
function demandOf(e, wid, gid){
  const w = e.worlds[wid]; if(!w) return 0;
  const v = w.demand[gid];
  return clamp(Math.round(v === undefined ? defDemand(wid, gid) : num(v, 0)), 0, 99);
}
function setStock(e, wid, gid, n){
  const w = e.worlds[wid]; if(!w) return;
  w.stock[gid] = clamp(Math.round(num(n, 0)), 0, 99);
  if(w.stock[gid] === defStock(wid, gid)) delete w.stock[gid];
}
function setDemand(e, wid, gid, n){
  const w = e.worlds[wid]; if(!w) return;
  w.demand[gid] = clamp(Math.round(num(n, 0)), 0, 99);
  if(w.demand[gid] === defDemand(wid, gid)) delete w.demand[gid];
}
function eventMul(w, g){
  if(!w.event) return 1;
  const ev = w.event;
  if(ev.cat && ev.cat !== g.cat) return 1;
  if(ev.type === 'war') return 1.18;
  if(ev.type === 'disaster') return 1.35;
  if(ev.type === 'sect') return 1.2;
  if(ev.type === 'festival') return 1.12;
  if(ev.type === 'ban') return 1.25;
  if(ev.type === 'boom') return 0.85;
  return 1;
}
function midPrice(e, wid, gid){
  const g = goodOf(gid); if(!g) return 0;
  const w = e.worlds[wid];
  const stock = stockOf(e, wid, gid), demand = demandOf(e, wid, gid);
  const ratio = demand / Math.max(1, stock);
  const scarcity = clamp(0.55 + 0.45 * ratio, 0.3, 3.4);
  const p = params({ v10Economy:e });
  let mid = g.base * scarcity * eventMul(w, g) * num(w.prosper, 1);
  if(w.war > 0) mid *= 1 + 0.1 * Math.min(3, w.war);
  if(w.crisis > 0) mid *= 1 + 0.08 * Math.min(3, w.crisis);
  if(w.license > 0) mid *= 1 + 0.04 * Math.min(3, w.license);
  /* 玩家垄断：此界该货大半在玩家手中时抬价 */
  const share = monopolyShare(e, wid, gid);
  if(share > 0.5) mid *= 1 + 0.25 * clamp((share - 0.5) / 0.5, 0, 1);
  return Math.max(2, mid * p.price);
}
function monopolyShare(e, wid, gid){
  const stock = stockOf(e, wid, gid);
  const own = num(e.cargo[gid], 0) + num((e.worlds[wid].warehouse || {})[gid], 0);
  if(own <= 0) return 0;
  return clamp(own / (own + stock + 1), 0, 1);
}
function quote(s, wid, gid){
  const e = ensure(s);
  const g = goodOf(gid); if(!g) return null;
  const p = params(s);
  const mid = midPrice(e, wid, gid);
  const w = e.worlds[wid];
  const lic = num(w.license, 0) > 0;
  const tax = clamp(num(w.tariff, 0.07) * p.tax * (lic ? 0.5 : 1), 0, 0.35);
  const buy = Math.max(2, Math.ceil(mid * 1.08 * (1 + tax)));
  const sell = Math.max(1, Math.floor(mid * 0.92 * (1 - tax) * p.profit));
  return { wid:wid, gid:gid, name:g.name, cat:g.cat, catName:g.catName, tier:g.tier,
    mid:Math.round(mid), buy:buy, sell:sell, stock:stockOf(e, wid, gid), demand:demandOf(e, wid, gid),
    tax:Math.round(tax * 100), share:Math.round(monopolyShare(e, wid, gid) * 100) };
}

/* 买：逐件计价（买多抬价），并做严格校验 */
function buy(s, wid, gid, qty){
  const e = ensure(s), g = goodOf(gid);
  if(!g) return { ok:false, msg:'没有这件商品' };
  if(!I.WORLD_BY_ID[wid]) return { ok:false, msg:'没有这一界' };
  const raw = Number(qty);
  if(!isFinite(raw) || raw <= 0) return { ok:false, msg:'数量不合法' };
  if(Math.floor(raw) !== raw) return { ok:false, msg:'数量必须是整数' };
  let q = Math.round(raw);
  if(q > 99) q = 99;
  const w = e.worlds[wid];
  if(w.event && w.event.type === 'ban' && w.event.cat === g.cat) return { ok:false, msg:'此界正在禁售该类货物' };
  const stock = stockOf(e, wid, gid);
  if(stock <= 0) return { ok:false, msg:'此界此货已断市，买不到' };
  const p = params(s);
  const tax = clamp(num(w.tariff, 0.07) * p.tax * (num(w.license, 0) > 0 ? 0.5 : 1), 0, 0.35);
  let cost = 0, simStock = stock, simDemand = demandOf(e, wid, gid), n = 0;
  const g2 = g;
  for(let i = 0; i < q; i++){
    if(simStock <= 0) break;
    const ratio = simDemand / Math.max(1, simStock);
    let mid = g2.base * clamp(0.55 + 0.45 * ratio, 0.3, 3.4) * eventMul(w, g2) * num(w.prosper, 1);
    if(w.war > 0) mid *= 1 + 0.1 * Math.min(3, w.war);
    if(w.crisis > 0) mid *= 1 + 0.08 * Math.min(3, w.crisis);
    const price = Math.max(2, Math.ceil(mid * 1.08 * (1 + tax) * p.price));
    if(api().money(s) - cost < price) break;
    cost += price; simStock -= 1; simDemand += 0.5; n++;
  }
  if(n <= 0) return { ok:false, msg:'灵石不足' };
  if(num(e.cargo[gid], 0) + n > e.cargoCap) return { ok:false, msg:'货舱不足（容量 ' + e.cargoCap + '）' };
  api().addMoney(s, -cost);
  e.cargo[gid] = num(e.cargo[gid], 0) + n;
  setStock(e, wid, gid, stock - n);
  setDemand(e, wid, gid, simDemand);
  e.trades++; e.spend += cost;
  ledger(s, 'buy', '在' + worldDef(wid).name + '吃进「' + g.name + '」×' + n + '，花 ' + cost + ' 石');
  return { ok:true, qty:n, cost:cost, avg:Math.round(cost / n), msg:'吃进「' + g.name + '」×' + n + '，花去 ' + cost + ' 灵石' };
}
function sell(s, wid, gid, qty){
  const e = ensure(s), g = goodOf(gid);
  if(!g) return { ok:false, msg:'没有这件商品' };
  if(!I.WORLD_BY_ID[wid]) return { ok:false, msg:'没有这一界' };
  const held = Math.round(num(e.cargo[gid], 0));
  if(held <= 0) return { ok:false, msg:'货舱里没有这件货' };
  const raw = Number(qty);
  if(!isFinite(raw) || raw <= 0) return { ok:false, msg:'数量不合法' };
  if(Math.floor(raw) !== raw) return { ok:false, msg:'数量必须是整数' };
  let q = Math.min(99, Math.round(raw));
  if(q > held) return { ok:false, msg:'货舱里只有 ' + held + ' 件' };
  const w = e.worlds[wid], p = params(s);
  const tax = clamp(num(w.tariff, 0.07) * p.tax * (num(w.license, 0) > 0 ? 0.5 : 1), 0, 0.35);
  let gain = 0, simStock = stockOf(e, wid, gid), simDemand = demandOf(e, wid, gid);
  for(let i = 0; i < q; i++){
    const ratio = simDemand / Math.max(1, simStock);
    let mid = g.base * clamp(0.55 + 0.45 * ratio, 0.3, 3.4) * eventMul(w, g) * num(w.prosper, 1);
    if(w.war > 0) mid *= 1 + 0.1 * Math.min(3, w.war);
    if(w.crisis > 0) mid *= 1 + 0.08 * Math.min(3, w.crisis);
    const price = Math.max(1, Math.floor(mid * 0.92 * (1 - tax) * p.profit * p.price));
    gain += price; simStock = Math.min(99, simStock + 1); simDemand = Math.max(0, simDemand - 0.5);
  }
  e.cargo[gid] = held - q;
  if(e.cargo[gid] <= 0) delete e.cargo[gid];
  api().addMoney(s, gain);
  setStock(e, wid, gid, simStock);
  setDemand(e, wid, gid, simDemand);
  e.trades++; e.earn += gain;
  ledger(s, 'sell', '在' + worldDef(wid).name + '抛售「' + g.name + '」×' + q + '，得 ' + gain + ' 石');
  return { ok:true, qty:q, gain:gain, avg:Math.round(gain / q), msg:'抛售「' + g.name + '」×' + q + '，得 ' + gain + ' 灵石' };
}

/* ══════════ 商路运输 ══════════ */
function distance(a, b){
  if(a === b) return 0;
  const h = hash([a, b].sort().join('-'));
  return 1 + (h % 3);
}
function shipFee(s, from, to, gid, qty, opts){
  opts = opts || {};
  const g = goodOf(gid); if(!g) return 0;
  const dist = Math.max(1, distance(from, to));
  let fee = Math.round(g.base * qty * (0.03 + 0.02 * dist));
  if(opts.guard) fee += Math.round(g.base * qty * 0.05 + 20);
  if(opts.express) fee = Math.round(fee * 1.5);
  if(opts.insure) fee += Math.round(g.base * qty * 0.04 + 10);
  return Math.max(4, fee);
}
function ship(s, from, to, gid, qty, opts){
  opts = opts || {};
  const e = ensure(s), g = goodOf(gid);
  if(!g) return { ok:false, msg:'没有这件货' };
  if(!I.WORLD_BY_ID[from] || !I.WORLD_BY_ID[to]) return { ok:false, msg:'商路不明' };
  if(from === to) return { ok:false, msg:'同界无需运输' };
  const raw = Number(qty);
  if(!isFinite(raw) || raw <= 0 || Math.floor(raw) !== raw) return { ok:false, msg:'数量不合法' };
  const q = Math.min(99, Math.round(raw));
  if(Math.round(num(e.cargo[gid], 0)) < q) return { ok:false, msg:'货舱里没有这么多货' };
  if(e.contracts.length >= 6) return { ok:false, msg:'商队已满（6 支），先等回信' };
  const fee = shipFee(s, from, to, gid, q, opts);
  if(api().money(s) < fee) return { ok:false, msg:'运费不足（需 ' + fee + '）' };
  api().addMoney(s, -fee);
  e.cargo[gid] = Math.round(num(e.cargo[gid], 0)) - q;
  if(e.cargo[gid] <= 0) delete e.cargo[gid];
  e.contractSeq += 1;
  const dist = Math.max(1, distance(from, to));
  const months = opts.express ? Math.max(1, dist - 1) : dist + 1;
  const risk = clamp(0.06 + dist * 0.03 + (opts.smuggle ? 0.2 : 0) - (opts.guard ? 0.05 : 0), 0.02, 0.5);
  const c = { id:'c' + e.contractSeq, kind:'ship', from:from, to:to, gid:gid, qty:q, fee:fee,
    departAt:nowMonth(s), arriveAt:nowMonth(s) + months, guard:!!opts.guard, insure:!!opts.insure,
    smuggle:!!opts.smuggle, hoard:!!opts.hoard, risk:risk };
  e.contracts.push(c);
  e.spend += fee;
  ledger(s, 'ship', '商队押「' + g.name + '」×' + q + '自' + worldDef(from).name + '赴' + worldDef(to).name + '，运费 ' + fee);
  return { ok:true, contract:c, months:months, risk:risk, fee:fee,
    msg:'商队已启程，' + months + ' 月后抵达' + worldDef(to).name };
}

/* ══════════ 长期订单 ══════════ */
function genOrders(s, now){
  const e = ensure(s);
  if(e.orders.length) return e.orders;
  const cycle = Math.floor(now / 6);
  const seed = seedOf(s) + '|ord|' + cycle;
  const out = [];
  for(let i = 0; i < 3; i++){
    const wi = Math.floor(rnd(seed, 'w' + i) * I.WORLDS.length) % I.WORLDS.length;
    const w = I.WORLDS[wi];
    const gis = I.GOODS.filter(function(g){ return w.consume.indexOf(g.cat) >= 0; });
    const g = gis[Math.floor(rnd(seed, 'g' + i) * gis.length) % gis.length] || I.GOODS[0];
    const qty = 3 + Math.floor(rnd(seed, 'q' + i) * 6);
    const prem = 1.15 + rnd(seed, 'p' + i) * 0.35;
    out.push({ id:'o' + cycle + '_' + i, wid:w.id, gid:g.id, name:g.name, qty:qty,
      price:Math.max(4, Math.round(quote(s, w.id, g.id).mid * prem)), dueAt:now + 6, taken:false });
  }
  e.orders = out;
  return out;
}
function acceptOrder(s, id){
  const e = ensure(s);
  const o = e.orders.filter(function(x){ return x.id === id; })[0];
  if(!o) return { ok:false, msg:'订单已失效' };
  if(o.taken) return { ok:false, msg:'此单已被别家接了' };
  if(e.contracts.filter(function(c){ return c.kind === 'order'; }).length >= 3) return { ok:false, msg:'手上的长单太多' };
  o.taken = true;
  e.contracts.push({ id:'co' + (++e.contractSeq), kind:'order', from:o.wid, to:o.wid, gid:o.gid, qty:o.qty,
    price:o.price, departAt:nowMonth(s), arriveAt:o.dueAt, orderId:o.id });
  return { ok:true, msg:'接下长单：' + worldDef(o.wid).name + ' 求购「' + o.name + '」×' + o.qty + '，总价 ' + (o.price * o.qty) };
}
function deliverOrder(s, c){
  const e = ensure(s), id = c.id;
  const idx = e.contracts.indexOf(c); if(idx < 0) return { ok:false, msg:'无此单' };
  /* 长单必须「货到该界」：只认该界仓库里的货，货舱里的不算（防免运费套利） */
  const w = e.worlds[c.to];
  const have = Math.round(num(w.warehouse[c.gid], 0));
  if(have < c.qty) return { ok:false, msg:worldDef(c.to).name + '仓中只有 ' + have + '/' + c.qty + ' 件，需先发商队「运抵入库」' };
  w.warehouse[c.gid] = have - c.qty;
  if(w.warehouse[c.gid] <= 0) delete w.warehouse[c.gid];
  const pay = c.price * c.qty;
  api().addMoney(s, pay);
  e.contracts.splice(idx, 1);
  e.earn += pay;
  ledger(s, 'order', '交付长单「' + c.gid + '」×' + c.qty + '，得 ' + pay);
  return { ok:true, pay:pay, msg:'交付长单，得 ' + pay + ' 灵石' };
}

/* ══════════ 许可证 / 走私 ══════════ */
function licenseCost(wid){ const w = I.WORLD_BY_ID[wid]; return w ? 600 + w.cat.length * 100 : 600; }
function buyLicense(s, wid){
  const e = ensure(s), w = e.worlds[wid];
  if(!w) return { ok:false, msg:'没有这一界' };
  if(w.license > 0) return { ok:false, msg:'已有此界通商许可' };
  const cost = licenseCost(wid) * 3;
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  w.license = 1;
  return { ok:true, msg:'购得' + worldDef(wid).name + '贸易许可证，关税减半' };
}

/* ══════════ 商铺 ══════════ */
const STRATEGY = {
  balanced:{ name:'稳健', price:1.0, traffic:1.0, cost:1.0 },
  cheap:   { name:'薄利', price:0.88, traffic:1.35, cost:1.0 },
  premium: { name:'高端', price:1.25, traffic:0.7, cost:1.15 },
  hoard:   { name:'囤积', price:1.05, traffic:0.85, cost:0.9 }
};
function shopDef(type){ return I.SHOP_BY_ID[type] || I.SHOPS[0]; }
function shopGoods(shop){
  const d = shopDef(shop.type);
  const cats = { pills:'pills', weapon:'weapon', beast:'beast', talis:'talisman', grocery:'food', tavern:'wine', auction:'rare', chamber:'herb' };
  const cat = cats[d.id] || 'food';
  return I.GOODS.filter(function(g){ return g.cat === cat; });
}
function openShop(s, type, wid, name){
  const e = ensure(s), d = I.SHOP_BY_ID[type];
  if(!d) return { ok:false, msg:'没有这种铺子' };
  if(!I.WORLD_BY_ID[wid]) return { ok:false, msg:'铺子要开在某一界' };
  if(e.shops.length >= 12) return { ok:false, msg:'产业已多，难以兼顾' };
  const p = params(s);
  const cost = Math.round(d.cost * p.price);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  e.seq2 += 1;
  const shop = { id:'sh' + e.seq2, type:type, wid:wid, name:String(name || d.name).slice(0, 16), level:1,
    price:1.0, strategy:'balanced', staff:[], stock:{}, rep:0, brand:0, months:0, income:0, expense:0,
    bankrupt:0, branch:0, rivalHit:0 };
  e.shops.push(shop);
  ledger(s, 'shop', '在' + worldDef(wid).name + '开设「' + shop.name + '」，投入 ' + cost);
  return { ok:true, shop:shop, msg:'在' + worldDef(wid).name + '开设「' + shop.name + '」' };
}
function shopOf(s, id){ return ensure(s).shops.filter(function(x){ return x.id === id; })[0] || null; }
function shopPrice(s, shop, gid){
  const q = quote(s, shop.wid, gid); if(!q) return 0;
  const st = STRATEGY[shop.strategy] || STRATEGY.balanced;
  const p = params(s);
  return Math.max(1, Math.round(q.mid * shop.price * st.price * (1 + shop.rep / 400) * p.price));
}
function restock(s, id, budget){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  const goods = shopGoods(shop).filter(function(g){ return g.tier <= 2 + shop.level; });
  const cap = 6 + shop.level * 6;
  let held = 0; Object.keys(shop.stock).forEach(function(k){ held += num(shop.stock[k], 0); });
  const p = params(s);
  let spent = 0, n = 0;
  for(let i = 0; i < goods.length && held < cap; i++){
    const g = goods[i];
    const q = quote(s, shop.wid, g.id);
    if(!q) continue;
    /* 批发价：按本界买价的 74% 进货（零售另有加价），保证开店有合理毛利又不至于暴利 */
    const unit = Math.max(1, Math.round(q.buy * 0.74));
    const order = Math.min(cap - held, 1 + shop.level);
    if(budget && spent + unit * order > budget) break;
    if(api().money(s) < unit * order) break;
    api().addMoney(s, -unit * order);
    shop.stock[g.id] = num(shop.stock[g.id], 0) + order;
    spent += unit * order; held += order; n += order;
    e.spend += unit * order;
    /* 进货也会吃掉本界库存 */
    setStock(e, shop.wid, g.id, stockOf(e, shop.wid, g.id) - order);
    setDemand(e, shop.wid, g.id, demandOf(e, shop.wid, g.id) + order * 0.2);
  }
  return { ok:n > 0, n:n, spent:spent, msg:n ? '进货 ' + n + ' 件，花 ' + spent + ' 灵石' : '货源不足或灵石不够' };
}
function hireStaff(s, id, role){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  if(shop.staff.length >= 2 + shop.level) return { ok:false, msg:'人手已满' };
  const p = params(s);
  const base = { manager:60, clerk:24, craftsman:40, alchemist:60, buyer:36 }[role] || 24;
  const sign = Math.round(base * p.wage * 2);
  if(api().money(s) < sign) return { ok:false, msg:'灵石不足（需 ' + sign + '）' };
  api().addMoney(s, -sign);
  const skill = clamp(Math.round(rnd(seedOf(s) + '|staff|' + (++e.seq) , 'sk') * 40 + 20), 10, 90);
  shop.staff.push({ role:role, lv:1, skill:skill, wage:Math.round(base * p.wage * (0.6 + skill / 150)) });
  return { ok:true, msg:'雇得' + role + '，资质 ' + skill };
}
function trainStaff(s, id, i){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  const st = shop.staff[i]; if(!st) return { ok:false, msg:'没有这个伙计' };
  if(st.lv >= 5) return { ok:false, msg:'此员工已至熟练上限' };
  const cost = Math.round(120 * st.lv * params(s).wage);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  st.lv += 1;
  st.skill = Math.min(100, st.skill + 2 + st.lv);
  st.wage = Math.round(st.wage * 1.15);
  return { ok:true, msg:'员工晋升至 ' + st.lv + ' 级，资质 ' + st.skill };
}
function setStrategy(s, id, st){
  const shop = shopOf(s, id); if(!shop) return { ok:false };
  if(!STRATEGY[st]) return { ok:false, msg:'没有这种策略' };
  shop.strategy = st;
  return { ok:true, msg:'经营策略改为「' + STRATEGY[st].name + '」' };
}
function setShopPrice(s, id, mark){
  const shop = shopOf(s, id); if(!shop) return { ok:false };
  shop.price = clamp(Math.round(num(mark, 1) * 100) / 100, 0.6, 1.8);
  return { ok:true, msg:'售价系数设为 ' + shop.price };
}
function upgradeShop(s, id){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  if(shop.level >= 5) return { ok:false, msg:'铺面已至五级' };
  const cost = Math.round(shopDef(shop.type).cost * 1.2 * shop.level * params(s).price);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  shop.level += 1;
  return { ok:true, msg:'「' + shop.name + '」扩建至 ' + shop.level + ' 级' };
}
function sellToShop(s, id, gid, qty){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  const q = Math.round(num(qty, 0));
  if(!isFinite(Number(qty)) || q <= 0 || Math.floor(Number(qty)) !== Number(qty)) return { ok:false, msg:'数量不合法' };
  if(Math.round(num(e.cargo[gid], 0)) < q) return { ok:false, msg:'货舱里没有这么多货' };
  const cat = (goodOf(gid) || {}).cat;
  if(shopGoods(shop).every(function(g){ return g.cat !== cat; })) return { ok:false, msg:'本店不收这类货' };
  e.cargo[gid] = Math.round(num(e.cargo[gid], 0)) - q;
  if(e.cargo[gid] <= 0) delete e.cargo[gid];
  shop.stock[gid] = num(shop.stock[gid], 0) + q;
  return { ok:true, msg:'「' + shop.name + '」上架 ' + q + ' 件' };
}
function shopRun(s, shop, now){
  const e = ensure(s), p = params(s);
  const st = STRATEGY[shop.strategy] || STRATEGY.balanced;
  const def = shopDef(shop.type);
  const staffPower = shop.staff.reduce(function(a, x){ return a + x.skill * x.lv * 0.01; }, 0);
  const traffic = (8 + shop.level * 5) * st.traffic * (1 + shop.rep / 200 + shop.brand / 150) * (1 + staffPower * 0.25) * (1 - shop.rivalHit * 0.08);
  let units = 0, gross = 0, cost = 0;
  const cap = Math.round(traffic);
  const keys = Object.keys(shop.stock);
  for(let i = 0; i < keys.length && units < cap; i++){
    const gid = keys[i];
    const have = Math.round(num(shop.stock[gid], 0));
    if(have <= 0){ delete shop.stock[gid]; continue; }
    const price = shopPrice(s, shop, gid);
    const q = Math.min(have, cap - units);
    const wholesale = Math.round(midPrice(e, shop.wid, gid) * 0.62);
    gross += price * q; units += q; cost += wholesale * q;
    shop.stock[gid] = have - q;
    if(shop.stock[gid] <= 0) delete shop.stock[gid];
    /* 卖出会压低本界行情 */
    setStock(e, shop.wid, gid, stockOf(e, shop.wid, gid) + Math.ceil(q / 2));
  }
  const wages = shop.staff.reduce(function(a, x){ return a + num(x.wage, 0); }, 0) + def.upkeep * shop.level * st.cost * p.upkeep;
  /* 货款在进货（restock）时已付，此处只计工资与铺面开销，避免重复扣本 */
  const net = gross - wages;
  shop.income = (shop.income || 0) + gross;
  shop.expense = (shop.expense || 0) + wages;
  shop.cogs = (shop.cogs || 0) + cost;
  shop.months += 1;
  if(gross > 0){ shop.rep = clamp(Math.round(shop.rep + 1), 0, 100); shop.brand = clamp(Math.round(shop.brand + 1), 0, 100); }
  api().addMoney(s, net);
  if(net > 0) e.earn += net; else e.spend += -net;
  if(api().money(s) <= 0 && net < 0) shop.bankrupt += 1; else shop.bankrupt = 0;
  return { units:units, gross:gross, net:net };
}
function espionage(s, id){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  const cost = 300 + shop.level * 120;
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  const ok = rnd(seedOf(s) + '|spy|' + (++e.seq), 'k') < 0.55;
  if(ok){ shop.brand = clamp(shop.brand + 6, 0, 100); shop.rep = clamp(shop.rep + 4, 0, 100); return { ok:true, msg:'探得对手底细，品牌与声望大涨' }; }
  shop.rep = clamp(shop.rep - 3, 0, 100);
  return { ok:true, msg:'探子被识破，声望略损' };
}
function rivalMove(s, shop){
  /* 竞争对手针对玩家铺子的恶意竞争 */
  const e = ensure(s);
  if(rnd(seedOf(s) + '|rv|' + shop.id + '|' + e.lastTick, 'r') > 0.3) return 0;
  shop.rivalHit = clamp(shop.rivalHit + 1, 0, 3);
  return 1;
}
function wealthOf(s){
  const e = ensure(s);
  let w = api().money(s);
  Object.keys(e.cargo).forEach(function(gid){ const g = goodOf(gid); if(g) w += g.base * num(e.cargo[gid], 0) * 0.9; });
  I.WORLDS.forEach(function(wd){
    const x = e.worlds[wd.id];
    Object.keys(x.warehouse || {}).forEach(function(gid){ const g = goodOf(gid); if(g) w += g.base * num(x.warehouse[gid], 0) * 0.85; });
  });
  e.shops.forEach(function(sh){
    w += shopDef(sh.type).cost * sh.level * 0.7 * (1 + sh.brand / 200);
    /* 铺货是存货资产：进了货却不算身家，会把经营路线误判成亏损 */
    Object.keys(sh.stock || {}).forEach(function(gid){ const g = goodOf(gid); if(g) w += (g.base || 0) * num(sh.stock[gid], 0) * 0.85; });
  });
  /* 在途货物同样是身家（按离岸价折算），否则一发商队财富骤降、排行乱跳 */
  e.contracts.forEach(function(c){ if(c.kind === 'ship'){ const g = goodOf(c.gid); if(g) w += g.base * num(c.qty, 0) * 0.9; } });
  return Math.round(w);
}
function ranking(s){
  const e = ensure(s), me = wealthOf(s);
  const list = e.rivals.map(function(r){ return { id:r.id, name:r.name, wealth:Math.round(r.wealth), you:false }; });
  list.push({ id:'me', name:'你', wealth:me, you:true });
  list.sort(function(a, b){ return b.wealth - a.wealth; });
  return list;
}
function rankOf(s){ const l = ranking(s); for(let i = 0; i < l.length; i++) if(l[i].you) return i + 1; return l.length; }

/* ══════════ 账本 ══════════ */
function ledger(s, kind, text){
  const e = ensure(s);
  e.ledger.unshift({ at:nowMonth(s), kind:kind, text:String(text).slice(0, 80) });
  if(e.ledger.length > 40) e.ledger.length = 40;
}
function news(s, text){ const e = ensure(s); e.news.unshift({ at:nowMonth(s), text:String(text).slice(0, 60) }); if(e.news.length > 12) e.news.length = 12; }

/* ══════════ 月度推进 ══════════ */
function driftWorld(s, wid, now){
  const e = ensure(s), w = e.worlds[wid], p = params(s);
  const seed = seedOf(s) + '|drift|' + wid + '|' + now;
  I.GOODS.forEach(function(g){
    if(rnd(seed, g.id) > 0.35) return;
    const cur = stockOf(e, wid, g.id), d = defStock(wid, g.id);
    const step = Math.round((d - cur) * 0.25 * p.drift) + (rnd(seed, 'x' + g.id) > 0.5 ? 1 : -1);
    if(step) setStock(e, wid, g.id, cur + step);
    const de = demandOf(e, wid, g.id), dd = defDemand(wid, g.id);
    const dstep = Math.round((dd - de) * 0.2);
    if(dstep) setDemand(e, wid, g.id, de + dstep);
  });
}
function rollEvent(s, wid, now){
  const e = ensure(s), w = e.worlds[wid];
  const seed = seedOf(s) + '|ev|' + wid + '|' + now;
  if(w.event && w.event.until > now) return 0;
  w.event = null;
  if(rnd(seed, 'on') > 0.45) return 0;
  const kinds = ['war', 'disaster', 'sect', 'festival', 'boom', 'ban'];
  const type = kinds[Math.floor(rnd(seed, 't') * kinds.length) % kinds.length];
  const cats = ['pills', 'weapon', 'herb', 'food', 'wine', 'talisman', 'beast', 'ore', 'rare', 'cloth', 'puppet', 'book'];
  const wd = worldDef(wid);
  let cat = null;
  if(type === 'disaster') cat = wd.produce[Math.floor(rnd(seed, 'c') * wd.produce.length) % wd.produce.length];
  else if(type === 'ban') cat = wd.consume[Math.floor(rnd(seed, 'c') * wd.consume.length) % wd.consume.length];
  else cat = cats[Math.floor(rnd(seed, 'c') * cats.length) % cats.length];
  const days = 2 + Math.floor(rnd(seed, 'd') * 4);
  w.event = { type:type, cat:cat, at:now, until:now + days };
  if(type === 'war') w.war = clamp(w.war + 1, 0, 3);
  if(type === 'disaster') w.crisis = clamp(w.crisis + 1, 0, 3);
  const label = { war:'战乱', disaster:'天灾', sect:'宗门大采购', festival:'万界盛会', boom:'丰收', ban:'禁令' }[type] || '异动';
  const sample = cat ? I.GOODS.filter(function(g){ return g.cat === cat; })[0] : null;
  news(s, worldDef(wid).name + '：' + label + (sample ? '（' + sample.catName + '）' : ''));
  return 1;
}
function settleContract(s, c, now){
  const e = ensure(s);
  if(c.kind === 'ship'){
    const seed = seedOf(s) + '|arr|' + c.id;
    const lost = rnd(seed, 'l') < c.risk;
    if(lost){
      if(c.insure){
        const gg = goodOf(c.gid);
        const back = Math.round((gg ? gg.base : 0) * c.qty * 0.6);
        if(back > 0) api().addMoney(s, back);
        ledger(s, 'lost', '商队遇劫，货物尽失，保险赔付 ' + back);
      } else ledger(s, 'lost', '商队遇劫，货物尽失');
      return 1;
    }
    if(c.hoard){
      const w = e.worlds[c.to];
      w.warehouse[c.gid] = num(w.warehouse[c.gid], 0) + c.qty;
      ledger(s, 'arrive', '货物入' + worldDef(c.to).name + '仓 ' + c.qty + ' 件');
      return 1;
    }
    /* 到岸抛售 */
    e.cargo[c.gid] = num(e.cargo[c.gid], 0) + c.qty;
    const r = sell(s, c.to, c.gid, c.qty);
    if(!r.ok) ledger(s, 'arrive', '抵岸但未能卖出：' + (r.msg || ''));
    return 1;
  }
  if(c.kind === 'order'){
    const have = Math.round(num(e.worlds[c.to].warehouse[c.gid], 0));
    if(have >= c.qty){ deliverOrder(s, c); return 1; }
    if(now > c.arriveAt){
      const idx = e.contracts.indexOf(c);
      if(idx >= 0) e.contracts.splice(idx, 1);
      ledger(s, 'fail', '长单逾期未交，信誉受损');
      e.rep = Math.max(-50, num(e.rep, 0) - 5);
      return 1;
    }
  }
  return 0;
}
function tick(s, now){
  const e = ensure(s);
  now = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(e.lastTick >= now) return 0;
  let changed = 0;
  const from = e.lastTick ? e.lastTick + 1 : now;
  for(let m = Math.max(from, now - 24); m <= now; m++){
    e.lastTick = m;
    /* 商队 */
    e.contracts.slice().forEach(function(c){
      if(c.kind === 'ship' && c.arriveAt <= m){ settleContract(s, c, m); e.contracts.splice(e.contracts.indexOf(c), 1); changed++; }
      else if(c.kind === 'order' && m >= c.arriveAt){ if(settleContract(s, c, m)) changed++; }
    });
    /* 市场漂移与事件 */
    if(m % 2 === 0) I.WORLDS.forEach(function(w){ driftWorld(s, w.id, m); changed++; });
    if(m % 3 === 0){
      I.WORLDS.forEach(function(w){ if(rollEvent(s, w.id, m)) changed++; });
      I.WORLDS.forEach(function(w){ const x = e.worlds[w.id]; if(x.war && m % 6 === 0) x.war = Math.max(0, x.war - 1); if(x.crisis && m % 6 === 0) x.crisis = Math.max(0, x.crisis - 1); });
      e.orders = [];
      genOrders(s, m);
      changed++;
    }
    /* 店铺 */
    e.shops.forEach(function(shop){
      if(shop.bankrupt >= 3){ return; }
      shopRun(s, shop, m);
      rivalMove(s, shop);
      if(shop.rivalHit > 0 && m % 4 === 0) shop.rivalHit = Math.max(0, shop.rivalHit - 1);
      if(api().money(s) <= 0 && shop.bankrupt >= 3){
        news(s, '「' + shop.name + '」资金链断裂，宣告破产');
        shop.bankrupt = 99;
      }
      changed++;
    });
    /* 对手财富增长 */
    if(m % 6 === 0){
      e.rivals.forEach(function(r){ r.wealth = Math.round(num(r.wealth, 0) * (1.02 + rnd(seedOf(s) + '|rw|' + r.id + '|' + m, 'g') * 0.03)); });
      changed++;
    }
    if(m % 3 === 0){
      e.wealthLog.push({ at:m, wealth:wealthOf(s), rank:rankOf(s) });
      if(e.wealthLog.length > 60) e.wealthLog.shift();
      changed++;
    }
  }
  checkAchievements(s);
  return changed;
}
function checkAchievements(s){
  const e = ensure(s);
  const w = wealthOf(s), r = rankOf(s);
  const give = function (key, name, text){
    if(e.ach[key]) return 0;
    e.ach[key] = nowMonth(s);
    news(s, '成就「' + name + '」：' + text);
    return 1;
  };
  let n = 0;
  if(w >= 10000) n += give('rich1', '小富', '身家万石');
  if(w >= 100000) n += give('rich2', '巨贾', '身家十万石');
  if(w >= 1000000) n += give('rich3', '富甲一方', '身家百万石');
  if(w >= 10000000) n += give('rich4', '富可敌界', '身家千万石');
  if(w >= 100000000) n += give('rich5', '诸天首富', '身家亿石，万界侧目');
  if(r === 1) n += give('top1', '诸天财富榜第一', '压过所有商界巨擘');
  if(e.shops.length >= 3) n += give('chain', '连锁初成', '三店齐开');
  if(e.shops.length >= 8) n += give('empire', '商业帝国', '八店横跨诸界');
  if(e.trades >= 100) n += give('trader', '行商老手', '百次买卖');
  return n;
}

/* ══════════ 兼容与加固：修补 V8Trade 的漏洞（运行时包装，不改其源码） ══════════ */
function hardenV8Trade(){
  const T = window.V8Trade;
  if(!T || T.__v10Hardened || typeof T.buy !== 'function') return false;
  const ob = T.buy, os = T.sell;
  T.buy = function(s, worldId, resource, qty){
    const raw = Number(qty);
    if(!isFinite(raw) || raw < 1 || Math.floor(raw) !== raw) return { ok:false, msg:'数量不合法' };
    let stock = 0;
    try { const t = T.ensure(s); const w = t && t.worlds && t.worlds[worldId]; stock = w && w.stock ? num(w.stock[resource], 0) : 0; } catch(_){}
    if(stock <= 0) return { ok:false, msg:'此界此货已断市' };
    if(raw > stock) return { ok:false, msg:'市面只有 ' + stock + ' 件，买不到这么多' };
    return ob.call(T, s, worldId, resource, raw);
  };
  T.sell = function(s, worldId, resource, qty){
    const raw = Number(qty);
    if(!isFinite(raw) || raw < 1 || Math.floor(raw) !== raw) return { ok:false, msg:'数量不合法' };
    try { const t = T.ensure(s); if(num(t && t.inventory && t.inventory[resource], 0) < raw) return { ok:false, msg:'仓中没有这么多货' }; } catch(_){}
    return os.call(T, s, worldId, resource, raw);
  };
  T.__v10Hardened = true;
  return true;
}
function integrity(s){
  const e = ensure(s);
  const issues = [];
  let fixed = 0;
  Object.keys(e.cargo).forEach(function(k){
    const v = num(e.cargo[k], 0);
    if(v < 0){ e.cargo[k] = 0; fixed++; issues.push('货舱负值已归零：' + k); }
    if(Math.floor(v) !== v){ e.cargo[k] = Math.round(v); fixed++; }
  });
  I.WORLDS.forEach(function(w){
    const x = e.worlds[w.id];
    Object.keys(x.stock).forEach(function(k){ const v = num(x.stock[k], 0); if(v < 0){ x.stock[k] = 0; fixed++; issues.push(w.name + ' 库存为负已归零：' + k); } if(v > 99){ x.stock[k] = 99; fixed++; } });
    Object.keys(x.demand).forEach(function(k){ const v = num(x.demand[k], 0); if(v < 0){ x.demand[k] = 0; fixed++; } });
    Object.keys(x.warehouse).forEach(function(k){ if(num(x.warehouse[k], 0) < 0){ x.warehouse[k] = 0; fixed++; } });
  });
  e.shops.forEach(function(sh){ Object.keys(sh.stock).forEach(function(k){ if(num(sh.stock[k], 0) < 0){ sh.stock[k] = 0; fixed++; issues.push('店铺库存为负已归零'); } }); });
  return { ok:fixed === 0, fixed:fixed, issues:issues };
}

function visible(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  if(s.v10Economy && (num(s.v10Economy.trades, 0) > 0 || (s.v10Economy.shops || []).length)) return true;
  return num(s.stones, 0) >= 100;
}

/* ══════════ 界面 ══════════ */
const UI = { tab:'market', wid:I.WORLDS[0].id, gid:I.GOODS[0].id, dest:(I.WORLDS[1] || I.WORLDS[0]).id };
function tabName(t){ return t === 'market' ? '诸天行情' : t === 'cargo' ? '货舱与商队' : t === 'shop' ? '商铺产业' : '财富榜'; }
function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return '';
  const e = ensure(s);
  const tabs = ['market', 'cargo', 'shop', 'wealth'];
  const chips = tabs.map(function(t){ return '<button type="button" class="v8-chip' + (UI.tab === t ? ' on' : '') + '" data-v10e="tab" data-tab="' + t + '">' + tabName(t) + '</button>'; }).join('');
  const w = I.WORLD_BY_ID[UI.wid] || I.WORLDS[0];
  let body = '';
  if(UI.tab === 'market'){
    const wchips = I.WORLDS.map(function(x){ return '<button type="button" class="v8-chip' + (x.id === UI.wid ? ' on' : '') + '" data-v10e="world" data-wid="' + x.id + '">' + esc(x.name) + '</button>'; }).join('');
    const list = I.GOODS.filter(function(g){ return w.produce.indexOf(g.cat) >= 0 || w.consume.indexOf(g.cat) >= 0 || g.tier <= 2; }).slice(0, 20).map(function(g){
      const q = quote(s, w.id, g.id);
      return '<div class="v8-row"><b>' + esc(g.name) + '</b><span>' + esc(g.catName) + ' · 收 ' + q.buy + ' / 卖 ' + q.sell + ' · 库存 ' + q.stock + ' 需 ' + q.demand +
        ' <button type="button" class="v8-inline-btn" data-v10e="buy" data-gid="' + g.id + '">买1</button>' +
        '<button type="button" class="v8-inline-btn" data-v10e="buy10" data-gid="' + g.id + '">买10</button>' +
        '<button type="button" class="v8-inline-btn" data-v10e="sell" data-gid="' + g.id + '">卖1</button>' +
        '<button type="button" class="v8-inline-btn" data-v10e="sellall" data-gid="' + g.id + '">清仓</button></span></div>';
    }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>诸天行情 · ' + esc(w.name) + '</b><span>关税 ' + e.worlds[w.id].tariff * 100 + '% · 许可 ' + (e.worlds[w.id].license ? '有' : '无') + '</span></div>' +
      '<div class="v8-chips">' + wchips + '</div>' +
      '<div class="v8-note">' + esc(w.name) + '产：' + esc(w.produce.join('、')) + '；需：' + esc(w.consume.join('、')) + '。大量收购会抬价，倾销会砸价。</div>' +
      '<div class="v8-actions"><button type="button" class="v8-btn" data-v10e="license">办贸易许可</button></div>' + list + '</div>';
  } else if(UI.tab === 'cargo'){
    const dest = (UI.dest && UI.dest !== w.id) ? UI.dest : ((I.WORLDS.filter(function(x){ return x.id !== w.id; })[0] || w).id);
    const dchips = I.WORLDS.map(function(x){ return '<button type="button" class="v8-chip' + (x.id === dest ? ' on' : '') + '" data-v10e="dest" data-wid="' + x.id + '">' + esc(x.name) + '</button>'; }).join('');
    const car = Object.keys(e.cargo).map(function(gid){
      const g = goodOf(gid); if(!g) return '';
      return '<div class="v8-row"><b>' + esc(g.name) + ' ×' + e.cargo[gid] + '</b><span>估值 ' + Math.round(g.base * e.cargo[gid]) +
        ' <button type="button" class="v8-inline-btn" data-v10e="ship" data-gid="' + gid + '">发5</button>' +
        ' <button type="button" class="v8-inline-btn" data-v10e="shiphoard" data-gid="' + gid + '">入5</button>' +
        ' <button type="button" class="v8-inline-btn" data-v10e="drop" data-gid="' + gid + '">丢弃</button></span></div>';
    }).join('');
    const ctr = e.contracts.slice(0, 8).map(function(c){
      if(c.kind === 'order') return '<div class="v8-row"><b>长单：' + esc((goodOf(c.gid) || {}).name || c.gid) + ' ×' + c.qty + '</b><span>' + esc(worldDef(c.to).name) + ' · 期限 ' + c.arriveAt + ' · ' + (c.price * c.qty) + ' 石 · 仓 ' + Math.round(num(e.worlds[c.to].warehouse[c.gid], 0)) + '/' + c.qty + ' <button type="button" class="v8-inline-btn" data-v10e="deliver" data-id="' + c.id + '">交货</button></span></div>';
      return '<div class="v8-row"><b>商队：' + esc((goodOf(c.gid) || {}).name || c.gid) + ' ×' + c.qty + '</b><span>' + esc(worldDef(c.from).name) + '→' + esc(worldDef(c.to).name) + ' · ' + c.arriveAt + ' 抵达' + (c.hoard ? ' · 入库' : ' · 到岸抛售') + '</span></div>';
    }).join('');
    const ords = (e.orders || []).filter(function(o){ return !o.taken; }).slice(0, 6).map(function(o){
      return '<div class="v8-row"><b>' + esc(o.name) + ' ×' + o.qty + '</b><span>' + esc(worldDef(o.wid).name) + ' 求购 · 限期 ' + o.dueAt + ' · 总价 ' + (o.price * o.qty) + ' 石 <button type="button" class="v8-inline-btn" data-v10e="order" data-id="' + o.id + '">接单</button></span></div>';
    }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>货舱</b><span>' + e.cargoCap + ' 容量</span></div>' +
      '<div class="v8-note">发货起点：' + esc(w.name) + '（在「诸天行情」切换）。目的界：</div><div class="v8-chips">' + dchips + '</div>' +
      (car || '<div class="v8-empty">货舱空空。</div>') + '</div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>商队与长单</b><span>' + e.contracts.length + ' 单</span></div>' + (ctr || '<div class="v8-empty">尚无商队在路上。</div>') + '</div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>诸天长单</b><span>货须运抵该界入库方可交付</span></div>' + (ords || '<div class="v8-empty">此际无新单，三月后重议。</div>') + '</div>';
  } else if(UI.tab === 'shop'){
    const sh = e.shops.map(function(shop){
      return '<div class="v8-card"><div class="v8-card-head"><b>' + esc(shop.name) + ' · ' + shop.level + ' 级</b><span>' + esc(worldDef(shop.wid).name) + ' · ' + esc((STRATEGY[shop.strategy] || {}).name || '') + '</span></div>' +
        '<div class="v8-tags"><span class="v8-tag">声望 ' + shop.rep + '</span><span class="v8-tag">品牌 ' + shop.brand + '</span><span class="v8-tag">存货 ' + Object.keys(shop.stock).reduce(function(a, k){ return a + shop.stock[k]; }, 0) + '</span><span class="v8-tag">月净 ' + (shop.income - shop.expense) + '</span></div>' +
        '<div class="v8-actions">' +
        '<button type="button" class="v8-btn" data-v10e="restock" data-id="' + shop.id + '">自动进货</button>' +
        '<button type="button" class="v8-btn" data-v10e="hire" data-id="' + shop.id + '">雇掌柜</button>' +
        '<button type="button" class="v8-btn" data-v10e="train" data-id="' + shop.id + '">培养</button>' +
        '<button type="button" class="v8-btn" data-v10e="strategy" data-id="' + shop.id + '">换策略</button>' +
        '<button type="button" class="v8-btn" data-v10e="upgrade" data-id="' + shop.id + '">扩建</button>' +
        '<button type="button" class="v8-btn" data-v10e="spy" data-id="' + shop.id + '">商业间谍</button>' +
        '</div></div>';
    }).join('');
    const opens = I.SHOPS.map(function(d){ return '<button type="button" class="v8-choice-btn" data-v10e="openshop" data-type="' + d.id + '"><b>' + esc(d.name) + '（' + d.cost + '）</b><small>' + esc(d.desc) + '</small></button>'; }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>我的产业</b><span>' + e.shops.length + '/12</span></div>' + (sh || '<div class="v8-empty">还没有一间铺子。</div>') + '</div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>开设新铺</b><span>在' + esc(worldDef(UI.wid).name) + '</span></div><div class="v8-choice-grid">' + opens + '</div></div>';
  } else {
    const r = ranking(s);
    const rows = r.slice(0, 14).map(function(x, i){ return '<div class="v8-row"><b>' + (i + 1) + ' · ' + esc(x.name) + '</b><span>' + x.wealth + ' 石' + (x.you ? ' ←你' : '') + '</span></div>'; }).join('');
    const ach = Object.keys(e.ach).map(function(k){ return '<span class="v8-tag">' + esc(k) + '</span>'; }).join('');
    const led = e.ledger.slice(0, 10).map(function(x){ return '<div class="v8-row"><b>' + x.at + ' 月</b><span>' + esc(x.text) + '</span></div>'; }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>诸天财富榜</b><span>你排第 ' + rankOf(s) + ' · 身家 ' + wealthOf(s) + '</span></div>' + rows + '<div class="v8-tags">' + ach + '</div></div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>流水账</b><span>最近 10 条</span></div>' + (led || '<div class="v8-empty">尚无流水。</div>') + '</div>';
  }
  return '<section id="v10EconomyPanel" class="v8-panel" data-v10panel="econ">' +
    '<div class="v8-card"><div class="v8-card-head"><b>诸天商道</b><span>灵石 ' + api().money(s) + ' · 难度 ' + params(s).label + '</span></div><div class="v8-chips">' + chips + '</div></div>' + body + '</section>';
}
function refreshEcon(s){
  const body = document.querySelector('#modalRoot .modal-body[data-v10panel="econ"]');
  if(!body) return;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
}
function openPanel(){
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>诸天商道 · 财富帝国</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="econ">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起商道</button></div>', false);
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v10e]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s) return;
  const act = el.getAttribute('data-v10e');
  let res = null;
  if(act === 'tab'){ UI.tab = el.getAttribute('data-tab') || 'market'; res = { ok:true }; }
  else if(act === 'world'){ UI.wid = el.getAttribute('data-wid') || UI.wid; res = { ok:true }; }
  else if(act === 'buy') res = buy(s, UI.wid, el.getAttribute('data-gid'), 1);
  else if(act === 'buy10') res = buy(s, UI.wid, el.getAttribute('data-gid'), 10);
  else if(act === 'sell') res = sell(s, UI.wid, el.getAttribute('data-gid'), 1);
  else if(act === 'sellall') res = sell(s, UI.wid, el.getAttribute('data-gid'), Math.round(num(ensure(s).cargo[el.getAttribute('data-gid')], 0)));
  else if(act === 'drop'){ const e = ensure(s); delete e.cargo[el.getAttribute('data-gid')]; res = { ok:true, msg:'已丢弃' }; }
  else if(act === 'license') res = buyLicense(s, UI.wid);
  else if(act === 'openshop') res = openShop(s, el.getAttribute('data-type'), UI.wid);
  else if(act === 'restock') res = restock(s, el.getAttribute('data-id'));
  else if(act === 'hire') res = hireStaff(s, el.getAttribute('data-id'), 'clerk');
  else if(act === 'train') res = trainStaff(s, el.getAttribute('data-id'), 0);
  else if(act === 'strategy'){ const sp = shopOf(s, el.getAttribute('data-id')); const keys = Object.keys(STRATEGY); const i = keys.indexOf(sp ? sp.strategy : 'balanced'); res = setStrategy(s, el.getAttribute('data-id'), keys[(i + 1) % keys.length]); }
  else if(act === 'upgrade') res = upgradeShop(s, el.getAttribute('data-id'));
  else if(act === 'spy') res = espionage(s, el.getAttribute('data-id'));
  else if(act === 'deliver'){ const c = ensure(s).contracts.filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; res = c ? deliverOrder(s, c) : { ok:false, msg:'订单不存在' }; }
  else if(act === 'dest'){ UI.dest = el.getAttribute('data-wid') || UI.dest; res = { ok:true }; }
  else if(act === 'order'){ res = acceptOrder(s, el.getAttribute('data-id')); }
  else if(act === 'ship' || act === 'shiphoard'){
    const gid = el.getAttribute('data-gid');
    const held = Math.round(num(ensure(s).cargo[gid], 0));
    const q = Math.min(held, 5);
    const destW = UI.dest === UI.wid ? ((I.WORLDS.filter(function(x){ return x.id !== UI.wid; })[0] || {}).id || UI.dest) : UI.dest;
    res = q <= 0 ? { ok:false, msg:'货舱无货' } : ship(s, UI.wid, destW, gid, q, { guard:true, hoard:act === 'shiphoard' });
  }
  if(res && res.msg && typeof window.toast === 'function'){ try { window.toast(res.msg); } catch(_){} }
  try { if(window.saveState) window.saveState(); } catch(_){}
  refreshEcon(s);
  try { if(window.__v6AfterAction) window.__v6AfterAction(); } catch(_){}
}

function wireUpV10(name, after){
  try {
    var W = window.V9Wire;
    if(W && W.modules && W.modules.indexOf && W.modules.indexOf(name) < 0) W.modules.push(name);
  } catch(_){}
  if(after){ try { after(); } catch(_){} }
}
function wireRetryV10(name, after){
  wireUpV10(name, after);
  var later = function(){ wireUpV10(name, after); };
  try { if(window.addEventListener) window.addEventListener('load', later); } catch(_){}
  try { if(typeof setTimeout === 'function'){ setTimeout(later, 0); setTimeout(later, 1200); } } catch(_){}
}
function bootEcon(){
  document.addEventListener('click', handleClick, true);
  hardenV8Trade();
  wireRetryV10('V10Economy', hardenV8Trade);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootEcon);
else bootEcon();

window.V10Economy = {
  version:'10.0.0', DIFF, STRATEGY,
  ensure, tick, visible, panelHtml, openPanel,
  quote, buy, sell, midPrice, stockOf, demandOf, monopolyShare,
  ship, shipFee, distance, genOrders, acceptOrder, deliverOrder,
  buyLicense, licenseCost,
  openShop, restock, hireStaff, trainStaff, setStrategy, setShopPrice, upgradeShop, sellToShop, espionage,
  wealthOf, ranking, rankOf, checkAchievements,
  setTab:function(t){ if(['market','cargo','shop','wealth'].indexOf(t) >= 0) UI.tab = t; return UI.tab; },
  setDifficulty, params, ledger, news, integrity, hardenV8Trade,
  grantGood:function(s, gid, n){ const e = ensure(s); e.cargo[gid] = num(e.cargo[gid], 0) + Math.max(1, Math.round(num(n, 1))); return { ok:true, msg:'得「' + (goodOf(gid) || {}).name + '」×' + n }; },
  sellPriceAt:function(s, wid, gid){ const q = quote(s, wid, gid); return q ? q.sell : 0; }
};
})();
