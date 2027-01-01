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
    if(x.blockade === undefined) x.blockade = 0;
    if(x.blockadeUntil === undefined) x.blockadeUntil = 0;
    if(x.pop === undefined) x.pop = Math.max(6, Math.round(num(worldDef(w.id).pop, 16)));
    if(!Array.isArray(x.history)) x.history = [];
  });
  if(!e.cargo || typeof e.cargo !== 'object' || Array.isArray(e.cargo)) e.cargo = {};
  if(!e.routes || typeof e.routes !== 'object' || Array.isArray(e.routes)) e.routes = {};
  if(!e.settled || typeof e.settled !== 'object' || Array.isArray(e.settled)) e.settled = {};
  if(!e.requestIds || typeof e.requestIds !== 'object' || Array.isArray(e.requestIds)) e.requestIds = {};
  if(!e.books || typeof e.books !== 'object' || Array.isArray(e.books)) e.books = { totals:{}, entries:[] };
  if(!e.books.totals || typeof e.books.totals !== 'object' || Array.isArray(e.books.totals)) e.books.totals = {};
  if(!Array.isArray(e.books.entries)) e.books.entries = [];
  if(!Array.isArray(e.contracts)) e.contracts = [];
  if(!Array.isArray(e.shops)) e.shops = [];
  if(!Array.isArray(e.ledger)) e.ledger = [];
  if(!Array.isArray(e.wealthLog)) e.wealthLog = [];
  if(!Array.isArray(e.news)) e.news = [];
  if(!Array.isArray(e.orders)) e.orders = [];
  if(!Array.isArray(e.orderHistory)) e.orderHistory = [];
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
function worldPop(e, wid){
  const w = e && e.worlds ? e.worlds[wid] : null;
  const def = worldDef(wid);
  return Math.max(6, Math.round(num(w && w.pop, num(def.pop, 16))));
}
function eventMul(w, g){
  if(!w || !w.event) return 1;
  const ev = w.event;
  if(ev.until && ev.until <= num(w._now, 0)) return 1;
  if(ev.cat && ev.cat !== g.cat) return 1;
  if(ev.type === 'war') return 1.18;
  if(ev.type === 'disaster') return 1.35;
  if(ev.type === 'sect') return 1.2;
  if(ev.type === 'festival') return 1.12;
  if(ev.type === 'ban') return 1.25;
  if(ev.type === 'boom') return 0.85;
  return 1;
}
function scarcityFactor(stock, demand){ return clamp(0.55 + 0.45 * (demand / Math.max(1, stock)), 0.3, 3.4); }
function monopolyShareAt(e, wid, gid, stock){
  const w = e.worlds[wid];
  const own = num(e.cargo[gid], 0) + num((w && w.warehouse ? w.warehouse[gid] : 0), 0);
  if(own <= 0) return 0;
  return clamp(own / (own + Math.max(0, stock) + 1), 0, 1);
}
function monopolyShare(e, wid, gid){ return monopolyShareAt(e, wid, gid, stockOf(e, wid, gid)); }
function marketMid(e, wid, gid, stock, demand){
  const g = goodOf(gid); if(!g) return 0;
  const w = e.worlds[wid]; if(!w) return g.base;
  const p = params({ v10Economy:e });
  const pop = worldPop(e, wid);
  const popFactor = clamp(0.82 + pop / 100, 0.86, 1.24);
  let mid = g.base * scarcityFactor(stock, demand) * eventMul(w, g) * num(w.prosper, 1) * popFactor;
  if(w.war > 0) mid *= 1 + 0.1 * Math.min(3, w.war);
  if(w.crisis > 0) mid *= 1 + 0.08 * Math.min(3, w.crisis);
  if(w.license > 0) mid *= 1 + 0.04 * Math.min(3, w.license);
  if(w.blockade > 0) mid *= 1 + 0.12 * Math.min(2, w.blockade);
  const share = monopolyShareAt(e, wid, gid, stock);
  if(share > 0.5) mid *= 1 + 0.25 * clamp((share - 0.5) / 0.5, 0, 1);
  mid *= p.price;
  return clamp(mid, Math.max(1, g.base * 0.42), g.base * 4.6);
}
function midPrice(e, wid, gid){ return marketMid(e, wid, gid, stockOf(e, wid, gid), demandOf(e, wid, gid)); }
function taxRate(w, p, lic){ return clamp(num(w.tariff, 0.07) * p.tax * (lic ? 0.5 : 1), 0, 0.35); }
function unitBuyPrice(e, wid, gid, stock, demand){
  const g = goodOf(gid), w = e.worlds[wid];
  if(!g || !w) return { price:0, gross:0, tax:0, taxRate:0, mid:0 };
  const p = params({ v10Economy:e });
  const mid = marketMid(e, wid, gid, stock, demand);
  const rate = taxRate(w, p, num(w.license, 0) > 0);
  const gross = Math.max(2, Math.ceil(mid * 1.08));
  const price = Math.max(2, Math.ceil(mid * 1.08 * (1 + rate)));
  return { price:price, gross:gross, tax:Math.max(0, price - gross), taxRate:rate, mid:mid };
}
function unitSellPrice(e, wid, gid, stock, demand){
  const g = goodOf(gid), w = e.worlds[wid];
  if(!g || !w) return { price:0, gross:0, tax:0, taxRate:0, mid:0 };
  const p = params({ v10Economy:e });
  const mid = marketMid(e, wid, gid, stock, demand);
  const rate = taxRate(w, p, num(w.license, 0) > 0);
  const gross = Math.max(1, Math.floor(mid * 0.92 * p.profit));
  let price = Math.max(1, Math.floor(mid * 0.92 * (1 - rate) * p.profit));
  const buyCap = unitBuyPrice(e, wid, gid, stock, demand).price;
  price = Math.min(price, Math.max(1, buyCap - 1));
  return { price:price, gross:Math.max(price, gross), tax:Math.max(0, Math.max(price, gross) - price), taxRate:rate, mid:mid };
}
function noteChange(e, wid, gid, cause, before, after, text, at){
  const w = e && e.worlds ? e.worlds[wid] : null; if(!w) return;
  if(!Array.isArray(w.history)) w.history = [];
  const g = goodOf(gid);
  const row = { at:Math.max(1, Math.round(num(at, 1))), gid:gid || '', cat:g ? g.cat : '', name:g ? g.name : '',
    cause:String(cause || '').slice(0, 16), text:String(text || '').slice(0, 74),
    before:Math.round(num(before, 0)), after:Math.round(num(after, 0)) };
  w.history.unshift(row);
  if(w.history.length > 16) w.history.length = 16;
}
function recentChanges(e, wid, gid){
  const w = e && e.worlds ? e.worlds[wid] : null; if(!w || !Array.isArray(w.history)) return [];
  const g = goodOf(gid);
  return w.history.filter(function(r){ return r && (r.gid === gid || (r.cat && g && r.cat === g.cat)); })
    .slice(0, 3).map(function(r){ return { at:r.at, cause:r.cause, text:r.text, before:r.before, after:r.after }; });
}
function causeOf(e, wid, g){
  const w = e && e.worlds ? e.worlds[wid] : null; if(!w || !g) return '供需平稳';
  if(num(w.blockade, 0) > 0) return '封关断供';
  if(w.event && (!w.event.cat || w.event.cat === g.cat)){
    const label = { war:'战乱', disaster:'天灾', sect:'宗门采购', festival:'盛会', boom:'丰收', ban:'禁令' }[w.event.type];
    if(label) return label + '影响';
  }
  if(num(w.war, 0) > 0) return '战乱扰动';
  if(num(w.crisis, 0) > 0) return '灾后未复';
  const stock = stockOf(e, wid, g.id), def = defStock(wid, g.id);
  const dem = demandOf(e, wid, g.id), dd = defDemand(wid, g.id);
  if(stock <= 1 && dem > 1) return '本地缺货';
  if(dem > dd + 3) return '需求旺盛';
  if(stock < Math.max(2, def * 0.5)) return '库存偏低';
  if(stock > def * 1.35) return '供过于求';
  return '供需平稳';
}
function trendOf(e, wid, gid){
  const stock = stockOf(e, wid, gid), dem = demandOf(e, wid, gid);
  if(dem > stock * 1.2) return 'up';
  if(stock > Math.max(2, dem * 2)) return 'down';
  return 'flat';
}
function quoteCore(e, wid, gid, opts){
  const g = goodOf(gid); if(!g || !e.worlds[wid]) return null;
  const stock = stockOf(e, wid, gid), demand = demandOf(e, wid, gid);
  const b = unitBuyPrice(e, wid, gid, stock, demand), sl = unitSellPrice(e, wid, gid, stock, demand);
  const p = params({ v10Economy:e });
  const w = e.worlds[wid];
  const lic = num(w.license, 0) > 0;
  const tax = taxRate(w, p, lic);
  const share = monopolyShareAt(e, wid, gid, stock);
  let freight = null;
  if(opts && opts.to && I.WORLD_BY_ID[opts.to] && opts.to !== wid){
    const dist = Math.max(1, distance(wid, opts.to));
    freight = Math.max(4, Math.round(g.base * (0.03 + 0.02 * dist)));
  }
  return { wid:wid, gid:gid, name:g.name, cat:g.cat, catName:g.catName, tier:g.tier, base:g.base,
    pop:worldPop(e, wid), mid:Math.round(marketMid(e, wid, gid, stock, demand)),
    buy:b.price, sell:sl.price, stock:stock, demand:demand,
    tax:Math.round(tax * 100), share:Math.round(share * 100), spread:Math.max(0, b.price - sl.price),
    freight:freight, cause:causeOf(e, wid, g), trend:trendOf(e, wid, gid), recent:recentChanges(e, wid, gid) };
}
function quote(s, wid, gid, opts){
  const e = ensure(s);
  return quoteCore(e, wid, gid, opts);
}
function peekQuote(s, wid, gid, opts){
  if(!s || !I.WORLD_BY_ID[wid] || !goodOf(gid)) return null;
  const raw = s.v10Economy || {};
  const worlds = raw.worlds || {};
  let w = worlds[wid];
  if(!w){
    w = { stock:{}, demand:{}, warehouse:{}, event:null, war:0, crisis:0, license:0, tariff:0.07, prosper:1,
      blockade:0, blockadeUntil:0, history:[], pop:Math.max(6, Math.round(num(worldDef(wid).pop, 16))) };
  }
  const e = { diff:raw.diff || 'standard', worlds:Object.assign({}, worlds, { [wid]:w }), cargo:raw.cargo || {}, shops:raw.shops || [],
    routes:raw.routes || {}, books:raw.books || { totals:{}, entries:[] } };
  return quoteCore(e, wid, gid, opts);
}
function shipHook(s, from, to, gid, qty, opts){
  try {
    const O = window.CYOpen && window.CYOpen.economy;
    if(O && typeof O.shipMods === 'function'){
      const r = O.shipMods(s, from, to, gid, qty, opts);
      if(r && typeof r === 'object') return r;
    }
  } catch(_){ void 0; }
  return {};
}
function cargoCapOf(s){
  const e = ensure(s);
  let cap = Math.max(1, Math.round(num(e.cargoCap, 60)));
  try {
    const O = window.CYOpen && window.CYOpen.economy;
    if(O && typeof O.cargoBonus === 'function') cap += Math.max(0, Math.round(num(O.cargoBonus(s), 0)));
  } catch(_){ void 0; }
  return cap;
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
  if(w.event && w.event.type === 'ban' && w.event.cat === g.cat) return { ok:false, code:'banned', msg:'此界正在禁售该类货物' };
  const stock = stockOf(e, wid, gid);
  if(stock <= 0) return { ok:false, code:'sold_out', msg:'此界此货已断市，买不到' };
  let cost = 0, goodsCost = 0, taxCost = 0, simStock = stock, simDemand = demandOf(e, wid, gid), n = 0;
  for(let i = 0; i < q; i++){
    if(simStock <= 0) break;
    const u = unitBuyPrice(e, wid, gid, simStock, simDemand);
    if(api().money(s) - cost < u.price) break;
    cost += u.price; goodsCost += u.gross; taxCost += u.tax;
    simStock -= 1; simDemand += 0.5; n++;
  }
  if(n <= 0) return { ok:false, code:'no_money', msg:'灵石不足' };
  const cap = cargoCapOf(s);
  if(num(e.cargo[gid], 0) + n > cap) return { ok:false, code:'cargo_full', msg:'货舱不足（容量 ' + cap + '）' };
  api().addMoney(s, -cost);
  e.cargo[gid] = num(e.cargo[gid], 0) + n;
  setStock(e, wid, gid, stock - n);
  setDemand(e, wid, gid, simDemand);
  e.trades++; e.spend += cost;
  recordBook(s, 'goods', -goodsCost, '在' + worldDef(wid).name + '买入「' + g.name + '」×' + n, 'buy:' + wid + ':' + gid);
  if(taxCost) recordBook(s, 'tax', -taxCost, '买入关税「' + g.name + '」×' + n, 'buy:' + wid + ':' + gid);
  ledger(s, 'buy', '在' + worldDef(wid).name + '吃进「' + g.name + '」×' + n + '，花 ' + cost + ' 石');
  noteChange(e, wid, gid, '行商买入', stock, stock - n, '在' + worldDef(wid).name + '买入「' + g.name + '」×' + n + '，库存 ' + stock + '→' + (stock - n), nowMonth(s));
  return { ok:true, qty:n, cost:cost, avg:Math.round(cost / n), goods:goodsCost, tax:taxCost, msg:'吃进「' + g.name + '」×' + n + '，花去 ' + cost + ' 灵石' };
}
function sell(s, wid, gid, qty){
  const e = ensure(s), g = goodOf(gid);
  if(!g) return { ok:false, msg:'没有这件商品' };
  if(!I.WORLD_BY_ID[wid]) return { ok:false, msg:'没有这一界' };
  const held = Math.round(num(e.cargo[gid], 0));
  if(held <= 0) return { ok:false, code:'no_goods', msg:'货舱里没有这件货' };
  const raw = Number(qty);
  if(!isFinite(raw) || raw <= 0) return { ok:false, msg:'数量不合法' };
  if(Math.floor(raw) !== raw) return { ok:false, msg:'数量必须是整数' };
  let q = Math.min(99, Math.round(raw));
  if(q > held) return { ok:false, msg:'货舱里只有 ' + held + ' 件' };
  let gain = 0, grossGain = 0, taxCost = 0, simStock = stockOf(e, wid, gid), simDemand = demandOf(e, wid, gid);
  for(let i = 0; i < q; i++){
    const u = unitSellPrice(e, wid, gid, simStock, simDemand);
    gain += u.price; grossGain += u.gross; taxCost += u.tax;
    simStock = Math.min(99, simStock + 1); simDemand = Math.max(0, simDemand - 0.5);
  }
  e.cargo[gid] = held - q;
  if(e.cargo[gid] <= 0) delete e.cargo[gid];
  api().addMoney(s, gain);
  setStock(e, wid, gid, simStock);
  setDemand(e, wid, gid, simDemand);
  e.trades++; e.earn += gain;
  recordBook(s, 'goods', grossGain, '在' + worldDef(wid).name + '卖出「' + g.name + '」×' + q, 'sell:' + wid + ':' + gid);
  if(taxCost) recordBook(s, 'tax', -taxCost, '卖出税费「' + g.name + '」×' + q, 'sell:' + wid + ':' + gid);
  ledger(s, 'sell', '在' + worldDef(wid).name + '抛售「' + g.name + '」×' + q + '，得 ' + gain + ' 石');
  noteChange(e, wid, gid, '行商抛售', held === q ? 0 : held - q, simStock, '在' + worldDef(wid).name + '卖出「' + g.name + '」×' + q + '，库存 ' + stockOf(e, wid, gid) + '→' + simStock, nowMonth(s));
  return { ok:true, qty:q, gain:gain, avg:Math.round(gain / q), goods:grossGain, tax:taxCost, msg:'抛售「' + g.name + '」×' + q + '，得 ' + gain + ' 灵石' };
}

/* ══════════ 商路运输 ══════════ */
function distance(a, b){
  if(a === b) return 0;
  const h = hash([a, b].sort().join('-'));
  return 1 + (h % 3);
}
function routeKey(a, b){ return [a, b].sort().join('|'); }
function routeStatus(s, from, to, opts){
  const e = (opts && opts.e) ? opts.e : ensure(s);
  if(from === to) return { open:true };
  if(!I.WORLD_BY_ID[from] || !I.WORLD_BY_ID[to]) return { open:false, code:'unknown', reason:'商路不明' };
  const now = nowMonth(s);
  const r = e.routes && e.routes[routeKey(from, to)];
  if(r && r.status === 'closed' && (!r.until || r.until > now)){
    return { open:false, code:'route_closed', reason:r.reason || '商路封闭', until:num(r.until, 0), source:r.source || 'event', at:num(r.at, 0) };
  }
  const wf = e.worlds[from], wt = e.worlds[to];
  if(wf && num(wf.blockade, 0) > 0) return { open:false, code:'blockade', reason:worldDef(from).name + '封关', until:num(wf.blockadeUntil, 0), source:'blockade' };
  if(wt && num(wt.blockade, 0) > 0) return { open:false, code:'blockade', reason:worldDef(to).name + '封关', until:num(wt.blockadeUntil, 0), source:'blockade' };
  try {
    if(s && s.v8Politics && s.v8Politics.worlds){
      const pw = s.v8Politics.worlds;
      if((pw[from] && num(pw[from].embargo, 0) > 0) || (pw[to] && num(pw[to].embargo, 0) > 0)){
        return { open:false, code:'embargo', reason:'界域禁令未解', until:0, source:'politics' };
      }
    }
  } catch(_){ void 0; }
  return { open:true };
}
function setRoute(s, from, to, status, opts){
  opts = opts || {};
  const e = ensure(s);
  if(!I.WORLD_BY_ID[from] || !I.WORLD_BY_ID[to] || from === to) return { ok:false, msg:'商路不明' };
  const key = routeKey(from, to);
  const now = nowMonth(s);
  if(status === 'closed'){
    e.routes[key] = { status:'closed', reason:String(opts.reason || '商路封闭').slice(0, 40), until:Math.max(0, Math.round(num(opts.until, now + 2))), source:String(opts.source || 'event').slice(0, 24), at:now };
    news(s, worldDef(from).name + '↔' + worldDef(to).name + '商路封闭：' + e.routes[key].reason);
    ledger(s, 'route', '商路封闭：' + worldDef(from).name + '↔' + worldDef(to).name + '（' + e.routes[key].reason + '）');
    noteChange(e, to, '', '封路', 0, 0, worldDef(from).name + '至' + worldDef(to).name + '封路：' + e.routes[key].reason, now);
  } else {
    delete e.routes[key];
    news(s, worldDef(from).name + '↔' + worldDef(to).name + '商路恢复通行');
    ledger(s, 'route', '商路恢复：' + worldDef(from).name + '↔' + worldDef(to).name);
    noteChange(e, to, '', '通路恢复', 0, 0, worldDef(from).name + '至' + worldDef(to).name + '恢复通行', now);
  }
  return { ok:true, key:key, status:status, route:e.routes[key] || { status:'open' } };
}
function riskOf(s, from, to, opts){
  opts = opts || {};
  const e = ensure(s);
  const dist = Math.max(1, distance(from, to));
  let risk = clamp(0.06 + dist * 0.03 + (opts.smuggle ? 0.2 : 0) - (opts.guard ? 0.05 : 0), 0.02, 0.5);
  const w = e.worlds[to];
  if(w && num(w.war, 0) > 0) risk = clamp(risk + 0.04, 0.02, 0.6);
  if(w && num(w.crisis, 0) > 0) risk = clamp(risk + 0.02, 0.02, 0.6);
  const hook = shipHook(s, from, to, null, 1, opts);
  risk = clamp(risk - num(hook.riskCut, 0), 0.02, 0.6);
  return Math.round(risk * 1000) / 1000;
}
function shipFee(s, from, to, gid, qty, opts){
  opts = opts || {};
  const g = goodOf(gid); if(!g) return 0;
  const dist = Math.max(1, distance(from, to));
  let fee = Math.round(g.base * qty * (0.03 + 0.02 * dist));
  if(opts.guard) fee += Math.round(g.base * qty * 0.05 + 20);
  if(opts.express) fee = Math.round(fee * 1.5);
  if(opts.insure) fee += Math.round(g.base * qty * 0.04 + 10);
  const hook = shipHook(s, from, to, gid, qty, opts);
  fee = Math.round(fee * num(hook.feeMul, 1)) - Math.round(num(hook.feeCut, 0));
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
  if(opts.requestId && (e.requestIds[opts.requestId] || e.contracts.some(function(x){ return x.requestId === opts.requestId; }) || Object.prototype.hasOwnProperty.call(e.settled, opts.requestId))){
    return { ok:false, code:'duplicate', msg:'同一批货已发过商队，不重复发货' };
  }
  if(Math.round(num(e.cargo[gid], 0)) < q) return { ok:false, code:'no_goods', msg:'货舱里没有这么多货' };
  const route = routeStatus(s, from, to, { e:e });
  if(!route.open) return { ok:false, code:route.code, reason:route.reason, until:route.until, msg:'商路不通：' + route.reason + '（可等解封、改道或与对方协商）' };
  const dest = e.worlds[to];
  if(dest.event && dest.event.type === 'ban' && dest.event.cat === g.cat) return { ok:false, code:'banned', msg:worldDef(to).name + '正禁售此类货物，商队无法入境' };
  if(e.contracts.length >= 6) return { ok:false, code:'fleet_full', msg:'商队已满（6 支），先等回信' };
  const fee = shipFee(s, from, to, gid, q, opts);
  if(api().money(s) < fee) return { ok:false, code:'no_money', msg:'运费不足（需 ' + fee + '）' };
  api().addMoney(s, -fee);
  e.cargo[gid] = Math.round(num(e.cargo[gid], 0)) - q;
  if(e.cargo[gid] <= 0) delete e.cargo[gid];
  e.contractSeq += 1;
  const dist = Math.max(1, distance(from, to));
  const monthHook = shipHook(s, from, to, gid, q, opts);
  const months = clamp((opts.express ? Math.max(1, dist - 1) : dist + 1) + Math.round(num(monthHook.monthsDelta, 0)), 1, 9);
  const risk = riskOf(s, from, to, opts);
  const c = { id:'c' + e.contractSeq, kind:'ship', from:from, to:to, gid:gid, qty:q, fee:fee,
    departAt:nowMonth(s), arriveAt:nowMonth(s) + months, guard:!!opts.guard, insure:!!opts.insure,
    smuggle:!!opts.smuggle, hoard:!!opts.hoard, risk:risk, requestId:opts.requestId || null,
    route:from + '>' + to, settled:false };
  e.contracts.push(c);
  if(opts.requestId){ e.requestIds[opts.requestId] = c.id; trimMap(e.requestIds, 200); }
  e.spend += fee;
  recordBook(s, 'freight', -fee, '商队运费「' + g.name + '」×' + q + ' ' + worldDef(from).name + '→' + worldDef(to).name, 'ship:' + c.id);
  ledger(s, 'ship', '商队押「' + g.name + '」×' + q + '自' + worldDef(from).name + '赴' + worldDef(to).name + '，运费 ' + fee);
  return { ok:true, contract:c, months:months, risk:risk, fee:fee, route:c.route,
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
function orderQuote(s, id){
  const e = ensure(s);
  const o = e.orders.filter(function(x){ return x.id === id; })[0];
  if(!o) return null;
  const now = nowMonth(s);
  const dueAt = Math.max(now + 1, Math.round(num(o.dueAt, now + 6)));
  const q = quote(s, o.wid, o.gid);
  let best = null;
  I.WORLDS.forEach(function(w){
    if(w.id === o.wid) return;
    const qq = quote(s, w.id, o.gid);
    if(!qq || qq.stock < o.qty) return;
    const fee = shipFee(s, w.id, o.wid, o.gid, o.qty, { guard:true, insure:true });
    const total = qq.buy * o.qty + fee;
    if(!best || total < best.total) best = { from:w.id, buy:qq.buy, fee:fee, total:total };
  });
  const route = best ? (best.from + '>' + o.wid) : (o.wid + '>' + o.wid);
  const rs = best ? routeStatus(s, best.from, o.wid) : { open:true };
  return { id:o.id, wid:o.wid, gid:o.gid, name:o.name, qty:o.qty, unitPrice:o.price, total:o.price * o.qty,
    dueAt:dueAt, months:Math.max(0, dueAt - now), route:route, source:best ? best.from : null,
    cost:best ? { goods:best.buy * o.qty, freight:best.fee, total:best.total } : null,
    risk:best ? riskOf(s, best.from, o.wid, { guard:true, insure:true }) : 0.04,
    tax:q ? q.tax : 0, deposit:0, penalty:Math.round(o.price * o.qty * 0.15),
    routeOpen:!!rs.open, routeReason:rs.reason || '', note:'接单前不受任何处罚；接单后按约交付或协商变更' };
}
function acceptOrder(s, id){
  const e = ensure(s);
  const o = e.orders.filter(function(x){ return x.id === id; })[0];
  if(!o) return { ok:false, code:'gone', msg:'订单已失效' };
  if(o.taken) return { ok:false, code:'taken', msg:'此单已被别家接了' };
  if(e.contracts.filter(function(c){ return c.kind === 'order'; }).length >= 3) return { ok:false, code:'busy', msg:'手上的长单太多' };
  const terms = orderQuote(s, id) || {};
  o.taken = true;
  const c = { id:'co' + (++e.contractSeq), kind:'order', from:o.wid, to:o.wid, gid:o.gid, qty:o.qty,
    price:o.price, departAt:nowMonth(s), arriveAt:o.dueAt, orderId:o.id, acceptedAt:nowMonth(s),
    dueAt:o.dueAt, penalty:terms.penalty || 0, deposit:0, terms:terms, status:'active' };
  e.contracts.push(c);
  recordBook(s, 'order_accept', 0, '', 'order:' + c.id);
  ledger(s, 'order', '接下长单「' + o.name + '」×' + o.qty + '，约期 ' + o.dueAt + '，总价 ' + (o.price * o.qty));
  return { ok:true, contract:c, terms:terms, msg:'接下长单：' + worldDef(o.wid).name + ' 求购「' + o.name + '」×' + o.qty + '，总价 ' + (o.price * o.qty) };
}
function deliverOrder(s, c){
  const e = ensure(s);
  if(!c || !c.id) return { ok:false, msg:'无此单' };
  const idx = e.contracts.indexOf(c); if(idx < 0) return { ok:false, code:'gone', msg:'无此单' };
  if(e.settled[c.id]) return { ok:false, code:'settled', msg:'此单已结算' };
  /* 长单必须「货到该界」：只认该界仓库里的货，货舱里的不算（防免运费套利） */
  const w = e.worlds[c.to];
  const have = Math.round(num(w.warehouse[c.gid], 0));
  if(have < c.qty) return { ok:false, code:'no_goods', msg:worldDef(c.to).name + '仓中只有 ' + have + '/' + c.qty + ' 件，需先发商队「运抵入库」' };
  e.settled[c.id] = nowMonth(s);
  trimMap(e.settled, 160);
  w.warehouse[c.gid] = have - c.qty;
  if(w.warehouse[c.gid] <= 0) delete w.warehouse[c.gid];
  const pay = c.price * c.qty;
  api().addMoney(s, pay);
  e.contracts.splice(idx, 1);
  e.earn += pay;
  const g = goodOf(c.gid);
  recordBook(s, 'goods', pay, '交付长单「' + (g ? g.name : c.gid) + '」×' + c.qty, 'order:' + c.id);
  ledger(s, 'order', '交付长单「' + c.gid + '」×' + c.qty + '，得 ' + pay);
  e.orderHistory.unshift({ id:c.id, orderId:c.orderId || '', kind:'order', status:'done', at:nowMonth(s), pay:pay, qty:c.qty, gid:c.gid });
  if(e.orderHistory.length > 30) e.orderHistory.length = 30;
  notifyEconomyHook('onOrderSettled', s, { contract:c, outcome:'delivered', pay:pay });
  return { ok:true, pay:pay, msg:'交付长单，得 ' + pay + ' 灵石' };
}
function orderBlocked(s, c){
  const e = ensure(s);
  const w = e.worlds[c.to];
  const rs = routeStatus(s, c.from || c.to, c.to, { e:e });
  if(!rs.open) return { blocked:true, reason:rs.reason || '商路不通' };
  if(w && num(w.blockade, 0) > 0) return { blocked:true, reason:worldDef(c.to).name + '封关' };
  if(w && w.event && w.event.type === 'ban') return { blocked:true, reason:worldDef(c.to).name + '禁令' };
  if(w && (num(w.war, 0) > 0 || num(w.crisis, 0) > 0)) return { blocked:true, reason:worldDef(c.to).name + '战乱灾荒' };
  return { blocked:false };
}
function renegotiateOrder(s, id, mode, opts){
  opts = opts || {};
  const e = ensure(s);
  const c = e.contracts.filter(function(x){ return x.kind === 'order' && (x.id === id || x.orderId === id); })[0];
  if(!c) return { ok:false, code:'gone', msg:'订单已失效或不存在' };
  if(e.settled[c.id]) return { ok:false, code:'settled', msg:'此单已结算' };
  const blk = orderBlocked(s, c);
  const external = !!blk.blocked;
  if(mode === 'extend'){
    const months = clamp(Math.round(num(opts.months, 2)), 1, 6);
    const fee = external ? 0 : Math.min(60, Math.max(10, Math.round(c.price * c.qty * 0.03)));
    if(fee > api().money(s)) return { ok:false, code:'no_money', msg:'延期手续费不足（需 ' + fee + '）' };
    if(fee) { api().addMoney(s, -fee); recordBook(s, 'upkeep', -fee, '订单延期手续费', 'order:' + c.id); }
    c.arriveAt = Math.max(c.arriveAt, nowMonth(s)) + months;
    c.dueAt = c.arriveAt;
    c.extended = (c.extended || 0) + 1;
    if(c.terms) c.terms.dueAt = c.arriveAt;
    ledger(s, 'order', '长单「' + c.id + '」延期 ' + months + ' 月，手续费 ' + fee + (external ? '（封路责任在外，免收）' : ''));
    return { ok:true, dueAt:c.arriveAt, fee:fee, responsibility:external ? 'external' : 'self', reason:external ? (blk.reason || '商路受阻') : '主动延期', msg:'订单已延期至第 ' + c.arriveAt + ' 月，费用 ' + fee + ' 石' };
  }
  if(mode === 'reroute'){
    const to = opts.to || '';
    if(!I.WORLD_BY_ID[to] || to === c.to) return { ok:false, msg:'改道目的界不明确' };
    const rs = routeStatus(s, c.from || c.to, to, { e:e });
    if(!rs.open) return { ok:false, code:rs.code, msg:'改道后商路仍不通：' + (rs.reason || '') };
    const fee = external ? 0 : 40;
    if(fee > api().money(s)) return { ok:false, code:'no_money', msg:'改道费不足（需 ' + fee + '）' };
    if(fee) { api().addMoney(s, -fee); recordBook(s, 'freight', -fee, '订单改道费', 'order:' + c.id); }
    const oldTo = c.to;
    c.to = to; c.from = to;
    c.arriveAt = Math.max(c.arriveAt, nowMonth(s)) + 1;
    c.dueAt = c.arriveAt;
    if(c.terms) c.terms.route = to + '>' + to;
    ledger(s, 'order', '长单「' + c.id + '」改道至' + worldDef(to).name + '，改道费 ' + fee);
    return { ok:true, to:to, from:oldTo, dueAt:c.arriveAt, fee:fee, responsibility:external ? 'external' : 'self', msg:'订单改道至' + worldDef(to).name + '，新期限第 ' + c.arriveAt + ' 月' };
  }
  if(mode === 'cancel'){
    const idx = e.contracts.indexOf(c);
    if(idx >= 0) e.contracts.splice(idx, 1);
    e.settled[c.id] = nowMonth(s);
    trimMap(e.settled, 160);
    let penalty = 0;
    if(!external){
      const rawPen = Math.round(num(c.penalty, Math.round(c.price * c.qty * 0.1)));
      penalty = Math.min(api().money(s), Math.max(0, rawPen));
      if(penalty > 0){ api().addMoney(s, -penalty); recordBook(s, 'damage', -penalty, '退订违约金「' + (goodOf(c.gid) || {}).name + '」', 'order:' + c.id); }
      e.rep = Math.max(-50, num(e.rep, 0) - 2);
    }
    e.orderHistory.unshift({ id:c.id, orderId:c.orderId || '', kind:'order', status:'cancelled', at:nowMonth(s), penalty:penalty, responsibility:external ? 'external' : 'self' });
    if(e.orderHistory.length > 30) e.orderHistory.length = 30;
    ledger(s, 'order', '退订长单「' + c.id + '」，违约金 ' + penalty + (external ? '（商路受阻，责任在外，免罚）' : ''));
    return { ok:true, penalty:penalty, responsibility:external ? 'external' : 'self', reason:external ? (blk.reason || '商路受阻') : '主动退订', msg:'已退订，违约金 ' + penalty + ' 石' + (external ? '（封路责任在外，免罚）' : '') };
  }
  return { ok:false, msg:'没有这种协商方式' };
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
  recordBook(s, 'tax', -cost, '办理' + worldDef(wid).name + '贸易许可', 'license:' + wid);
  return { ok:true, cost:cost, msg:'购得' + worldDef(wid).name + '贸易许可证，关税减半' };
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
function shopQuote(s, type, wid){
  const d = I.SHOP_BY_ID[type];
  if(!d || !I.WORLD_BY_ID[wid]) return null;
  const p = params(s);
  const cost = Math.round(d.cost * p.price);
  return { type:type, wid:wid, name:d.name, cost:cost, upkeep:Math.round(d.upkeep * p.upkeep), stockBudget:Math.round(cost * 0.2),
    note:'开店即扣投入；每月工资与铺面维护从灵石扣除，可随时暂停经营或清算退出，不会自动欠债' };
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
    bankrupt:0, branch:0, rivalHit:0, paused:false };
  e.shops.push(shop);
  recordBook(s, 'upkeep', -cost, '开设「' + shop.name + '」投入', 'shop:' + shop.id);
  ledger(s, 'shop', '在' + worldDef(wid).name + '开设「' + shop.name + '」，投入 ' + cost);
  return { ok:true, shop:shop, cost:cost, upkeep:Math.round(d.upkeep * p.upkeep), msg:'在' + worldDef(wid).name + '开设「' + shop.name + '」' };
}
function shopOf(s, id){ return ensure(s).shops.filter(function(x){ return x.id === id; })[0] || null; }
function shopPrice(s, shop, gid){
  const q = quote(s, shop.wid, gid); if(!q) return 0;
  const st = STRATEGY[shop.strategy] || STRATEGY.balanced;
  return Math.max(1, Math.round(q.mid * shop.price * st.price * (1 + shop.rep / 400)));
}
function restock(s, id, budget){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  if(shop.paused) return { ok:false, code:'paused', msg:'铺子已暂停经营，先恢复再进货' };
  const goods = shopGoods(shop).filter(function(g){ return g.tier <= 2 + shop.level; });
  const cap = 6 + shop.level * 6;
  let held = 0; Object.keys(shop.stock).forEach(function(k){ held += num(shop.stock[k], 0); });
  let spent = 0, n = 0, short = 0;
  for(let i = 0; i < goods.length && held < cap; i++){
    const g = goods[i];
    const q = quote(s, shop.wid, g.id);
    if(!q) continue;
    /* 批发价按本界买价 74%，但只能从本界真实库存进货，库存不足不凭空生货 */
    const avail = stockOf(e, shop.wid, g.id);
    if(avail <= 0){ short++; continue; }
    const unit = Math.max(1, Math.round(q.buy * 0.74));
    let order = Math.min(cap - held, 1 + shop.level, avail);
    if(budget){ const can = Math.floor((budget - spent) / unit); order = Math.min(order, Math.max(0, can)); }
    const afford = Math.floor(api().money(s) / unit);
    order = Math.min(order, Math.max(0, afford));
    if(order <= 0) continue;
    api().addMoney(s, -unit * order);
    shop.stock[g.id] = num(shop.stock[g.id], 0) + order;
    spent += unit * order; held += order; n += order;
    e.spend += unit * order;
    setStock(e, shop.wid, g.id, avail - order);
    setDemand(e, shop.wid, g.id, demandOf(e, shop.wid, g.id) + order * 0.2);
    recordBook(s, 'goods', -(unit * order), '「' + shop.name + '」进货「' + g.name + '」×' + order, 'shop:' + shop.id);
  }
  return { ok:n > 0, n:n, spent:spent, short:short, msg:n ? '进货 ' + n + ' 件，花 ' + spent + ' 灵石' : (short ? '本界货源不足，进不到货' : '货源不足或灵石不够') };
}
function pauseShop(s, id, on){
  const shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  shop.paused = !!on;
  ledger(s, 'shop', (shop.paused ? '暂停' : '恢复') + '经营「' + shop.name + '」');
  return { ok:true, paused:shop.paused, msg:(shop.paused ? '已暂停' : '已恢复') + '「' + shop.name + '」经营' };
}
function liquidateShop(s, id){
  const e = ensure(s), shop = shopOf(s, id); if(!shop) return { ok:false, msg:'没有这家铺子' };
  let salvage = 0;
  Object.keys(shop.stock || {}).forEach(function(gid){
    const g = goodOf(gid); if(!g) return;
    salvage += Math.round(g.base * num(shop.stock[gid], 0) * 0.5);
  });
  const p = params(s);
  const setupBack = Math.round(shopDef(shop.type).cost * Math.max(1, shop.level) * 0.22 * p.price);
  const refund = salvage + setupBack;
  api().addMoney(s, refund);
  recordBook(s, 'goods', salvage, '清算「' + shop.name + '」存货折价', 'shop:' + shop.id);
  recordBook(s, 'upkeep', setupBack, '清算「' + shop.name + '」铺面回收', 'shop:' + shop.id);
  e.shops = e.shops.filter(function(x){ return x.id !== id; });
  ledger(s, 'shop', '清算退出「' + shop.name + '」，回收 ' + refund + ' 灵石');
  return { ok:true, refund:refund, salvage:salvage, setupBack:setupBack, msg:'已清算「' + shop.name + '」，回收 ' + refund + ' 灵石' };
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
  const wage = Math.round(base * p.wage * (0.6 + skill / 150));
  shop.staff.push({ role:role, lv:1, skill:skill, wage:wage });
  recordBook(s, 'upkeep', -sign, '「' + shop.name + '」雇' + role + '安家费', 'shop:' + shop.id);
  return { ok:true, sign:sign, wage:wage, msg:'雇得' + role + '，资质 ' + skill };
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
  recordBook(s, 'upkeep', -cost, '「' + shop.name + '」伙计培养', 'shop:' + shop.id);
  return { ok:true, cost:cost, msg:'员工晋升至 ' + st.lv + ' 级，资质 ' + st.skill };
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
  recordBook(s, 'upkeep', -cost, '「' + shop.name + '」扩建至 ' + shop.level + ' 级', 'shop:' + shop.id);
  return { ok:true, cost:cost, msg:'「' + shop.name + '」扩建至 ' + shop.level + ' 级' };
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
  if(shop.paused) return { units:0, gross:0, net:0, paused:true };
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
  const avail = api().money(s) + gross;
  const paid = Math.min(avail, Math.max(0, wages));
  api().addMoney(s, gross - paid);
  if(gross > 0) recordBook(s, 'goods', gross, '「' + shop.name + '」月营业额', 'shop:' + shop.id);
  if(paid > 0) recordBook(s, 'upkeep', -paid, '「' + shop.name + '」工资与铺面维护', 'shop:' + shop.id);
  if(net > 0) e.earn += net; else e.spend += Math.abs(net);
  if(api().money(s) <= 0 && net < 0) shop.bankrupt += 1; else shop.bankrupt = 0;
  return { units:units, gross:gross, net:net, wages:wages };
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
  try {
    const O = window.CYOpen && window.CYOpen.economy;
    if(O && typeof O.extraWealth === 'function') w += Math.max(0, num(O.extraWealth(s), 0));
  } catch(_){ void 0; }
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
function trimMap(map, max){
  const keys = Object.keys(map || {});
  if(keys.length > max) keys.slice(0, keys.length - max).forEach(function(k){ delete map[k]; });
}
function recordBook(s, cat, amount, text, ref){
  if(!s || typeof s !== 'object') return null;
  amount = Math.round(num(amount, 0));
  if(!amount) return null;
  const e = ensure(s);
  const b = e.books;
  if(!b.totals || typeof b.totals !== 'object') b.totals = {};
  if(!Array.isArray(b.entries)) b.entries = [];
  const t = b.totals[cat] || (b.totals[cat] = { in:0, out:0 });
  if(amount > 0) t.in += amount; else t.out += -amount;
  const row = { at:nowMonth(s), cat:String(cat || 'other').slice(0, 16), amount:amount, text:String(text || '').slice(0, 80), ref:String(ref || '').slice(0, 44) };
  b.entries.unshift(row);
  if(b.entries.length > 80) b.entries.length = 80;
  return row;
}
function booksCore(raw){
  const b = (raw && raw.books) || { totals:{}, entries:[] };
  const totals = b.totals || {};
  const income = {}, expense = {};
  let totalIn = 0, totalOut = 0;
  Object.keys(totals).forEach(function(k){
    const t = totals[k] || {};
    const i = Math.round(num(t.in, 0)), o = Math.round(num(t.out, 0));
    if(i) income[k] = i;
    if(o) expense[k] = o;
    totalIn += i; totalOut += o;
  });
  const investIn = Math.round(num((totals.invest || {}).in, 0));
  const profit = totalIn - totalOut - investIn;
  const entries = Array.isArray(b.entries) ? b.entries.slice(0, 30) : [];
  return { income:income, expense:expense, totalIn:totalIn, totalOut:totalOut, net:profit, profit:profit, invest:investIn,
    entries:entries, categories:['goods','freight','tax','upkeep','damage','wage','labor','insurance','setup','invest','profit'],
    profitNote:'利润 = 全部经营收入 − 货款/运费/税费/维护/损坏/分成等支出（不含合伙注资 invest）' };
}
function books(s){ const e = ensure(s); return booksCore(e); }
function peekBooks(s){ return booksCore(s && s.v10Economy); }
function ledger(s, kind, text){
  const e = ensure(s);
  e.ledger.unshift({ at:nowMonth(s), kind:kind, text:String(text).slice(0, 80) });
  if(e.ledger.length > 40) e.ledger.length = 40;
}
function news(s, text){ const e = ensure(s); e.news.unshift({ at:nowMonth(s), text:String(text).slice(0, 60) }); if(e.news.length > 12) e.news.length = 12; }
function notifyEconomyHook(name, s, payload){
  try {
    const O = window.CYOpen && window.CYOpen.economy;
    if(O && typeof O[name] === 'function') return O[name](s, payload);
  } catch(_){ void 0; }
  return null;
}

/* ══════════ 月度推进 ══════════ */
function driftWorld(s, wid, now){
  const e = ensure(s), w = e.worlds[wid], p = params(s);
  const wd = worldDef(wid);
  const seed = seedOf(s) + '|drift|' + wid + '|' + now;
  I.GOODS.forEach(function(g){
    if(wd.produce.indexOf(g.cat) >= 0 || wd.consume.indexOf(g.cat) >= 0) return;
    if(rnd(seed, g.id) > 0.35) return;
    const cur = stockOf(e, wid, g.id), d = defStock(wid, g.id);
    const step = Math.round((d - cur) * 0.25 * p.drift) + (rnd(seed, 'x' + g.id) > 0.5 ? 1 : -1);
    if(step) setStock(e, wid, g.id, cur + step);
    const de = demandOf(e, wid, g.id), dd = defDemand(wid, g.id);
    const dstep = Math.round((dd - de) * 0.2);
    if(dstep) setDemand(e, wid, g.id, de + dstep);
  });
}
const FLOW_CACHE = {};
function flowGoods(wid){
  if(FLOW_CACHE[wid]) return FLOW_CACHE[wid];
  const wd = worldDef(wid);
  const out = [];
  I.GOODS.forEach(function(g){
    const p = wd.produce.indexOf(g.cat) >= 0;
    const c = wd.consume.indexOf(g.cat) >= 0;
    if(p || c) out.push({ g:g, p:p, c:c, defS:defStock(wid, g.id), defD:defDemand(wid, g.id) });
  });
  FLOW_CACHE[wid] = out;
  return out;
}
function marketFlow(s, wid, m){
  const e = ensure(s), w = e.worlds[wid], wd = worldDef(wid);
  const seed = seedOf(s) + '|flow|' + wid + '|' + m;
  const pop = worldPop(e, wid);
  const ev = w.event;
  const blocked = num(w.blockade, 0) > 0;
  const war = num(w.war, 0) > 0;
  let changed = 0;
  const list = flowGoods(wid);
  for(let i = 0; i < list.length; i++){
    const row = list[i], g = row.g;
    let stock = stockOf(e, wid, g.id);
    let demand = demandOf(e, wid, g.id);
    const before = stock, demBefore = demand;
    let cause = '', text = '';
    const evHit = ev && (!ev.cat || ev.cat === g.cat);
    const rv = rnd(seed, g.id);
    if(row.p){
      let prod = 1 + (rv < 0.45 ? 1 : 0);
      if(evHit && ev.type === 'boom') prod += 2;
      if(evHit && ev.type === 'disaster') prod -= 1;
      if(war) prod -= 1;
      if(blocked) prod = Math.max(0, prod - 1);
      if(prod > 0 && stock < 99){
        stock = Math.min(99, stock + prod);
        cause = '本地出产'; text = wd.name + '本地出产「' + g.name + '」+' + prod;
      }
      /* 产地外运：库存高于常备时由商队运走，封关时运不出去 */
      if(!blocked && stock > row.defS){
        const out = Math.min(stock - row.defS, 1 + Math.floor(pop / 30));
        if(out > 0){ stock -= out; cause = '商队外运'; text = wd.name + '商队外运「' + g.name + '」-' + out; }
      }
    }
    if(row.c){
      let use = 1 + Math.floor(pop / 26) + (rv > 0.72 ? 1 : 0);
      if(evHit && (ev.type === 'festival' || ev.type === 'sect')) use += 1;
      if(evHit && ev.type === 'boom') use = Math.max(0, use - 1);
      if(evHit && ev.type === 'disaster') use += 1;
      if(war) use += 1;
      if(blocked) use += 1;
      if(use > 0 && stock > 0){
        const cut = Math.min(stock, use);
        stock -= cut;
        cause = blocked ? '封关断供' : '本地消耗';
        text = wd.name + (blocked ? '封关，库存只出不进' : '人口 ' + pop + ' 消耗') + '「' + g.name + '」-' + cut;
      }
      /* 进口补货：产地商队把货送来；封关/战乱/天灾时断供 */
      const canImport = !blocked && !war && !(evHit && ev.type === 'disaster');
      if(canImport && stock < row.defS + 8){
        let imp = 1 + Math.floor(pop / 20) + (rv < 0.28 ? 1 : 0);
        if(stock < Math.max(2, row.defS * 0.5)) imp += 2;
        if(imp > 0 && stock < 99){
          stock = Math.min(99, stock + imp);
          cause = '商队补货'; text = wd.name + '商队补货「' + g.name + '」+' + imp;
        }
      }
      if(stock <= Math.max(1, row.defS * 0.4)) demand = Math.min(99, Math.min(row.defD + 24, demand + 1));
      else if(demand > row.defD) demand = Math.max(row.defD, demand - (stock >= row.defS * 0.6 ? 2 : 1));
    }
    if(stock !== before) setStock(e, wid, g.id, stock);
    if(demand !== demBefore) setDemand(e, wid, g.id, demand);
    if(stock !== before || demand !== demBefore){
      changed++;
      const notable = stock <= 0 || (before > 0 && stock === 0) || (before <= 2 && stock > 2) || (m % 4 === 0 && g.tier <= 2) || (evHit && (ev.type === 'disaster' || ev.type === 'boom'));
      if(notable && cause) noteChange(e, wid, g.id, cause, before, stock, text, m);
    }
  }
  return changed;
}
function rollEvent(s, wid, now){
  const e = ensure(s), w = e.worlds[wid];
  const seed = seedOf(s) + '|ev|' + wid + '|' + now;
  if(w.event && w.event.until > now) return 0;
  if(w.event && w.event.until <= now) w.event = null;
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
  const label = { war:'战乱', disaster:'天灾', sect:'宗门大采购', festival:'万界盛会', boom:'丰收', ban:'禁令' }[type] || '异动';
  w.event = { type:type, cat:cat, at:now, until:now + days, cause:label };
  if(type === 'war') w.war = clamp(w.war + 1, 0, 3);
  if(type === 'disaster') w.crisis = clamp(w.crisis + 1, 0, 3);
  const sample = cat ? I.GOODS.filter(function(g){ return g.cat === cat; })[0] : null;
  news(s, wd.name + '：' + label + (sample ? '（' + sample.catName + '）' : ''));
  if(sample) noteChange(e, wid, sample.id, label, stockOf(e, wid, sample.id), stockOf(e, wid, sample.id), wd.name + '发生「' + label + '」，' + sample.catName + '供应受影响', now);
  return 1;
}
function applyShock(s, wid, type, opts){
  opts = opts || {};
  const e = ensure(s), w = e.worlds[wid];
  if(!w) return { ok:false, msg:'没有这一界' };
  const now = nowMonth(s);
  const wd = worldDef(wid);
  const cat = String(opts.cat || '');
  const until = Math.max(now + 1, Math.round(num(opts.until, now + Math.max(1, num(opts.months, 3)))));
  if(type === 'disaster'){
    const target = cat || wd.produce[0] || 'herb';
    w.event = { type:'disaster', cat:target, at:now, until:until, cause:opts.reason || '天灾' };
    w.crisis = clamp(num(w.crisis, 0) + Math.max(1, Math.round(num(opts.severity, 1))), 0, 3);
    const list = I.GOODS.filter(function(g){ return g.cat === target; });
    list.forEach(function(g){
      const cur = stockOf(e, wid, g.id);
      const keep = 0.55 - 0.1 * Math.min(2, Math.max(0, num(opts.severity, 1) - 1));
      const nxt = Math.max(0, Math.floor(cur * keep));
      if(nxt !== cur){ setStock(e, wid, g.id, nxt); noteChange(e, wid, g.id, '天灾减产', cur, nxt, wd.name + '遭' + (opts.reason || '天灾') + '，「' + g.name + '」库存 ' + cur + '→' + nxt, now); }
    });
    const sample = list[0] ? goodOf(list[0].id) : null;
    news(s, wd.name + '：' + (opts.reason || '天灾') + (sample ? '（' + sample.catName + '）' : ''));
    ledger(s, 'event', wd.name + '天灾，' + (sample ? sample.catName : target) + '类货物减产');
    return { ok:true, worldId:wid, type:'disaster', cat:target, until:until, crisis:w.crisis };
  }
  if(type === 'harvest' || type === 'boom'){
    const target = cat || wd.produce[0] || 'herb';
    w.event = { type:'boom', cat:target, at:now, until:until, cause:opts.reason || '丰收' };
    const list = I.GOODS.filter(function(g){ return g.cat === target; });
    list.forEach(function(g){
      const cur = stockOf(e, wid, g.id);
      const nxt = Math.min(99, cur + Math.max(2, Math.round(3 + num(opts.severity, 1) * 2)));
      if(nxt !== cur){ setStock(e, wid, g.id, nxt); noteChange(e, wid, g.id, '丰收', cur, nxt, wd.name + '丰收，「' + g.name + '」库存 ' + cur + '→' + nxt, now); }
    });
    news(s, wd.name + '：' + (opts.reason || '丰收') + '（' + target + '）');
    return { ok:true, worldId:wid, type:'boom', cat:target, until:until };
  }
  if(type === 'war'){
    w.event = { type:'war', cat:cat || null, at:now, until:until, cause:opts.reason || '战乱' };
    w.war = clamp(num(w.war, 0) + 1, 0, 3);
    news(s, wd.name + '：' + (opts.reason || '战乱') + '再起');
    noteChange(e, wid, '', '战乱', 0, 0, wd.name + '战乱再起，商路与产出受阻', now);
    return { ok:true, worldId:wid, type:'war', war:w.war };
  }
  if(type === 'blockade'){
    w.blockade = 1; w.blockadeUntil = until;
    w.event = { type:'ban', cat:cat || null, at:now, until:until, cause:opts.reason || '封关' };
    news(s, wd.name + '：' + (opts.reason || '封关') + '，对外商路暂闭');
    noteChange(e, wid, '', '封关', 0, 0, wd.name + '封关，外来货物断绝', now);
    return { ok:true, worldId:wid, type:'blockade', until:until };
  }
  if(type === 'reopen'){
    w.blockade = 0; w.blockadeUntil = 0;
    if(w.event && w.event.type === 'ban') w.event = null;
    news(s, wd.name + '：封关解除，商路重开');
    noteChange(e, wid, '', '通路恢复', 0, 0, wd.name + '解除封关，商路重开', now);
    return { ok:true, worldId:wid, type:'reopen' };
  }
  if(type === 'repair' || type === 'aid'){
    if(w.event && (w.event.type === 'disaster' || w.event.type === 'war' || w.event.type === 'ban') && (!cat || w.event.cat === cat || !w.event.cat)) w.event = null;
    w.crisis = Math.max(0, num(w.crisis, 0) - 1);
    if(num(w.war, 0) > 0) w.war = Math.max(0, num(w.war, 0) - 1);
    if(opts.blockade || opts.reopen){ w.blockade = 0; w.blockadeUntil = 0; }
    const cats = cat ? [cat] : wd.consume.slice();
    const boost = Math.max(1, Math.round(num(opts.qty, type === 'aid' ? 3 : 2)));
    cats.forEach(function(c){
      I.GOODS.filter(function(g){ return g.cat === c; }).forEach(function(g){
        const cur = stockOf(e, wid, g.id);
        const nxt = Math.min(99, cur + boost);
        if(nxt !== cur) setStock(e, wid, g.id, nxt);
      });
    });
    noteChange(e, wid, '', type === 'aid' ? '援助' : '抢修', 0, 0, wd.name + (type === 'aid' ? '收到援助' : '抢修通路') + '，' + cats.join('、') + '供应恢复', now);
    news(s, wd.name + '：' + (type === 'aid' ? '赈济物资抵达' : '抢修完成') + '，供应回暖');
    ledger(s, 'event', wd.name + (type === 'aid' ? '赈济' : '抢修') + '，' + cats.join('、') + '库存回升');
    return { ok:true, worldId:wid, type:type, cats:cats, crisis:w.crisis };
  }
  if(type === 'tariff'){
    w.tariff = clamp(num(opts.rate, w.tariff), 0, 0.5);
    return { ok:true, worldId:wid, type:'tariff', tariff:w.tariff };
  }
  return { ok:false, msg:'未知的市场冲击类型' };
}
function settleContract(s, c, now){
  const e = ensure(s);
  if(!c || !c.id) return 0;
  if(e.settled[c.id]) return 0;
  if(c.kind === 'ship'){
    e.settled[c.id] = now;
    trimMap(e.settled, 160);
    const seed = seedOf(s) + '|arr|' + c.id;
    const lost = rnd(seed, 'l') < c.risk;
    const gg = goodOf(c.gid);
    const gname = gg ? gg.name : c.gid;
    if(lost){
      const lossValue = Math.round((gg ? gg.base : 0) * c.qty * 0.9);
      let back = 0;
      if(c.insure){
        back = Math.round((gg ? gg.base : 0) * c.qty * 0.6);
        if(back > 0){ api().addMoney(s, back); recordBook(s, 'insurance', back, '商队遇劫保险赔付「' + gname + '」×' + c.qty, 'ship:' + c.id); }
      }
      if(lossValue) recordBook(s, 'damage', -lossValue, '商队遇劫货损「' + gname + '」×' + c.qty, 'ship:' + c.id);
      ledger(s, 'lost', '商队遇劫，货物尽失' + (back ? '，保险赔付 ' + back : ''));
      noteChange(e, c.to, c.gid, '商队遇劫', stockOf(e, c.to, c.gid), stockOf(e, c.to, c.gid), '商队遇劫，「' + gname + '」未能抵达' + worldDef(c.to).name, now);
      notifyEconomyHook('onShipSettled', s, { contract:c, outcome:'lost', back:back });
      return 1;
    }
    if(c.hoard){
      const w = e.worlds[c.to];
      w.warehouse[c.gid] = num(w.warehouse[c.gid], 0) + c.qty;
      ledger(s, 'arrive', '货物入' + worldDef(c.to).name + '仓 ' + c.qty + ' 件');
      noteChange(e, c.to, c.gid, '商队入库', stockOf(e, c.to, c.gid), stockOf(e, c.to, c.gid), '商队运抵' + worldDef(c.to).name + '入库「' + gname + '」×' + c.qty, now);
      notifyEconomyHook('onShipSettled', s, { contract:c, outcome:'hoard', qty:c.qty });
      return 1;
    }
    /* 到岸抛售 */
    e.cargo[c.gid] = num(e.cargo[c.gid], 0) + c.qty;
    const r = sell(s, c.to, c.gid, c.qty);
    if(!r.ok) ledger(s, 'arrive', '抵岸但未能卖出：' + (r.msg || ''));
    notifyEconomyHook('onShipSettled', s, { contract:c, outcome:r.ok ? 'sold' : 'arrived', gain:r.ok ? r.gain : 0 });
    return 1;
  }
  if(c.kind === 'order'){
    const have = Math.round(num(e.worlds[c.to].warehouse[c.gid], 0));
    if(have >= c.qty){ deliverOrder(s, c); return 1; }
    if(now > c.arriveAt){
      const blk = orderBlocked(s, c);
      if(blk.blocked){
        if(!c.blockedSince){ c.blockedSince = now; c.blockedReason = blk.reason; ledger(s, 'order', '长单「' + c.id + '」因' + blk.reason + '受阻，可协商延期、改道或退订'); }
        return 0;
      }
      const idx = e.contracts.indexOf(c);
      if(idx >= 0) e.contracts.splice(idx, 1);
      e.settled[c.id] = now;
      trimMap(e.settled, 160);
      const rawPen = Math.round(num(c.penalty, Math.round(c.price * c.qty * 0.1)));
      const penalty = Math.min(api().money(s), Math.max(0, rawPen));
      if(penalty > 0){ api().addMoney(s, -penalty); recordBook(s, 'damage', -penalty, '长单逾期违约金', 'order:' + c.id); }
      e.rep = Math.max(-50, num(e.rep, 0) - 5);
      ledger(s, 'fail', '长单逾期未交，违约金 ' + penalty + '，信誉受损');
      e.orderHistory.unshift({ id:c.id, orderId:c.orderId || '', kind:'order', status:'failed', at:now, penalty:penalty, responsibility:'self' });
      if(e.orderHistory.length > 30) e.orderHistory.length = 30;
      notifyEconomyHook('onOrderSettled', s, { contract:c, outcome:'failed', penalty:penalty });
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
    /* 商路解封 */
    Object.keys(e.routes).forEach(function(key){
      const r = e.routes[key];
      if(r && r.status === 'closed' && r.until && r.until <= m){
        delete e.routes[key];
        news(s, '封路解除，商路恢复通行');
        ledger(s, 'route', '商路解封：' + key);
        changed++;
      }
    });
    /* 异动到期平息 */
    I.WORLDS.forEach(function(wd){
      const x = e.worlds[wd.id];
      if(x.event && x.event.until && x.event.until <= m){
        const old = x.event;
        x.event = null;
        news(s, wd.name + '：' + (old.cause || '异动') + '平息，市面回暖');
        noteChange(e, wd.id, '', '异动平息', 0, 0, wd.name + (old.cause || '异动') + '平息，供应恢复', m);
        changed++;
      }
      if(x.blockade > 0 && x.blockadeUntil && x.blockadeUntil <= m){
        x.blockade = 0; x.blockadeUntil = 0;
        news(s, wd.name + '解除封关，商路重开');
        changed++;
      }
    });
    /* 商队与长单 */
    e.contracts.slice().forEach(function(c){
      if(c.kind === 'ship' && c.arriveAt <= m){
        if(settleContract(s, c, m)) changed++;
        const idx = e.contracts.indexOf(c);
        if(idx >= 0) e.contracts.splice(idx, 1);
      } else if(c.kind === 'order' && m >= c.arriveAt){
        if(settleContract(s, c, m)) changed++;
      }
    });
    /* 市场产销流与恢复 */
    I.WORLDS.forEach(function(wd){ if(marketFlow(s, wd.id, m)) changed++; });
    if(m % 2 === 0) I.WORLDS.forEach(function(wd){ driftWorld(s, wd.id, m); changed++; });
    if(m % 3 === 0){
      I.WORLDS.forEach(function(wd){ if(rollEvent(s, wd.id, m)) changed++; });
      I.WORLDS.forEach(function(wd){
        const x = e.worlds[wd.id];
        if(x.war && m % 6 === 0) x.war = Math.max(0, x.war - 1);
        if(x.crisis && m % 6 === 0) x.crisis = Math.max(0, x.crisis - 1);
      });
      e.orders = [];
      genOrders(s, m);
      changed++;
    }
    /* 店铺 */
    e.shops.forEach(function(shop){
      if(shop.bankrupt >= 3 || shop.paused) return;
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
  try {
    const O = window.CYOpen && window.CYOpen.economy;
    if(O && typeof O.tick === 'function') O.tick(s, now);
  } catch(_){ void 0; }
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
  e.shops.forEach(function(sh){ Object.keys(sh.stock || {}).forEach(function(k){ if(num(sh.stock[k], 0) < 0){ sh.stock[k] = 0; fixed++; issues.push('店铺库存为负已归零'); } }); });
  Object.keys(e.books && e.books.totals ? e.books.totals : {}).forEach(function(k){
    const t = e.books.totals[k] || {};
    if(!isFinite(Number(t.in)) || !isFinite(Number(t.out))){ e.books.totals[k] = { in:Math.max(0, Math.round(num(t.in, 0))), out:Math.max(0, Math.round(num(t.out, 0))) }; fixed++; issues.push('账本数值异常已修正：' + k); }
  });
  return { ok:fixed === 0, fixed:fixed, issues:issues };
}

function visible(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  if(s.mortalDead) return false;
  return true;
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
      const recent = q.recent && q.recent[0] ? ' · 近况：' + esc(q.recent[0].text) : '';
      return '<div class="v8-row"><b>' + esc(g.name) + '</b><span>' + esc(g.catName) + ' · 收 ' + q.buy + ' / 卖 ' + q.sell + ' · 库存 ' + q.stock + ' 需 ' + q.demand +
        ' · ' + esc(q.cause) + ' · 价差 ' + q.spread + recent +
        ' <button type="button" class="v8-inline-btn" data-v10e="buy" data-gid="' + g.id + '">买1</button>' +
        '<button type="button" class="v8-inline-btn" data-v10e="buy10" data-gid="' + g.id + '">买10</button>' +
        '<button type="button" class="v8-inline-btn" data-v10e="sell" data-gid="' + g.id + '">卖1</button>' +
        '<button type="button" class="v8-inline-btn" data-v10e="sellall" data-gid="' + g.id + '">清仓</button></span></div>';
    }).join('');
    const evText = e.worlds[w.id].event ? ('异动：' + (e.worlds[w.id].event.cause || e.worlds[w.id].event.type)) : '市面平稳';
    body = '<div class="v8-card"><div class="v8-card-head"><b>诸天行情 · ' + esc(w.name) + '</b><span>人口 ' + worldPop(e, w.id) + ' · 关税 ' + Math.round(e.worlds[w.id].tariff * 100) + '% · 许可 ' + (e.worlds[w.id].license ? '有' : '无') + '</span></div>' +
      '<div class="v8-chips">' + wchips + '</div>' +
      '<div class="v8-note">' + esc(w.name) + '产：' + esc(w.produce.join('、')) + '；需：' + esc(w.consume.join('、')) + ' · ' + esc(evText) + (e.worlds[w.id].blockade ? ' · 封关中' : '') + '。大量收购会抬价，倾销会砸价。</div>' +
      '<div class="v8-actions"><button type="button" class="v8-btn" data-v10e="license">办贸易许可</button><button type="button" class="v8-btn primary" data-v10e="livelihood">凡人生计 · 工坊与订单</button></div>' + list + '</div>';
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
      if(c.kind === 'order') return '<div class="v8-row"><b>长单：' + esc((goodOf(c.gid) || {}).name || c.gid) + ' ×' + c.qty + '</b><span>' + esc(worldDef(c.to).name) + ' · 期限 ' + c.arriveAt + ' · ' + (c.price * c.qty) + ' 石 · 仓 ' + Math.round(num(e.worlds[c.to].warehouse[c.gid], 0)) + '/' + c.qty + ' <button type="button" class="v8-inline-btn" data-v10e="deliver" data-id="' + c.id + '">交货</button><button type="button" class="v8-inline-btn" data-v10e="extend" data-id="' + c.id + '">延期</button><button type="button" class="v8-inline-btn" data-v10e="cancelorder" data-id="' + c.id + '">退订</button></span></div>';
      const rs = routeStatus(s, c.from, c.to);
      return '<div class="v8-row"><b>商队：' + esc((goodOf(c.gid) || {}).name || c.gid) + ' ×' + c.qty + '</b><span>' + esc(worldDef(c.from).name) + '→' + esc(worldDef(c.to).name) + ' · ' + c.arriveAt + ' 抵达' + (c.hoard ? ' · 入库' : ' · 到岸抛售') + (rs.open ? '' : ' · 商路受阻：' + esc(rs.reason)) + '</span></div>';
    }).join('');
    const ords = (e.orders || []).filter(function(o){ return !o.taken; }).slice(0, 6).map(function(o){
      return '<div class="v8-row"><b>' + esc(o.name) + ' ×' + o.qty + '</b><span>' + esc(worldDef(o.wid).name) + ' 求购 · 限期 ' + o.dueAt + ' · 总价 ' + (o.price * o.qty) + ' 石 <button type="button" class="v8-inline-btn" data-v10e="order" data-id="' + o.id + '">接单</button></span></div>';
    }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>货舱</b><span>' + cargoCapOf(s) + ' 容量</span></div>' +
      '<div class="v8-note">发货起点：' + esc(w.name) + '（在「诸天行情」切换）。目的界：</div><div class="v8-chips">' + dchips + '</div>' +
      (car || '<div class="v8-empty">货舱空空。</div>') + '</div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>商队与长单</b><span>' + e.contracts.length + ' 单</span></div>' + (ctr || '<div class="v8-empty">尚无商队在路上。</div>') + '</div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>诸天长单</b><span>货须运抵该界入库方可交付</span></div>' + (ords || '<div class="v8-empty">此际无新单，三月后重议。</div>') + '</div>';
  } else if(UI.tab === 'shop'){
    const sh = e.shops.map(function(shop){
      return '<div class="v8-card"><div class="v8-card-head"><b>' + esc(shop.name) + ' · ' + shop.level + ' 级' + (shop.paused ? ' · 已暂停' : '') + '</b><span>' + esc(worldDef(shop.wid).name) + ' · ' + esc((STRATEGY[shop.strategy] || {}).name || '') + '</span></div>' +
        '<div class="v8-tags"><span class="v8-tag">声望 ' + shop.rep + '</span><span class="v8-tag">品牌 ' + shop.brand + '</span><span class="v8-tag">存货 ' + Object.keys(shop.stock).reduce(function(a, k){ return a + shop.stock[k]; }, 0) + '</span><span class="v8-tag">月净 ' + (shop.income - shop.expense) + '</span><span class="v8-tag">月维护 ' + Math.round(shopDef(shop.type).upkeep * shop.level * params(s).upkeep) + '</span></div>' +
        '<div class="v8-actions">' +
        '<button type="button" class="v8-btn" data-v10e="restock" data-id="' + shop.id + '">自动进货</button>' +
        '<button type="button" class="v8-btn" data-v10e="hire" data-id="' + shop.id + '">雇掌柜</button>' +
        '<button type="button" class="v8-btn" data-v10e="train" data-id="' + shop.id + '">培养</button>' +
        '<button type="button" class="v8-btn" data-v10e="strategy" data-id="' + shop.id + '">换策略</button>' +
        '<button type="button" class="v8-btn" data-v10e="upgrade" data-id="' + shop.id + '">扩建</button>' +
        '<button type="button" class="v8-btn" data-v10e="spy" data-id="' + shop.id + '">商业间谍</button>' +
        '<button type="button" class="v8-btn" data-v10e="pauseshop" data-id="' + shop.id + '">' + (shop.paused ? '恢复经营' : '暂停经营') + '</button>' +
        '<button type="button" class="v8-btn danger" data-v10e="liquidate" data-id="' + shop.id + '">清算退出</button>' +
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
    const bk = booksCore(e);
    const catRow = Object.keys(bk.income).concat(Object.keys(bk.expense)).filter(function(k, i, a){ return a.indexOf(k) === i; }).map(function(k){
      const inc = bk.income[k] || 0, exp = bk.expense[k] || 0;
      return '<span class="v8-tag">' + esc(k) + '：收 ' + inc + ' / 支 ' + exp + '</span>';
    }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>诸天财富榜</b><span>你排第 ' + rankOf(s) + ' · 身家 ' + wealthOf(s) + '</span></div>' + rows + '<div class="v8-tags">' + ach + '</div></div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>收支明细</b><span>利润 ' + bk.profit + '</span></div><div class="v8-tags">' + (catRow || '<span class="v8-tag">尚无收支</span>') + '</div>' + (bk.entries.slice(0, 8).map(function(x){ return '<div class="v8-row"><b>' + x.at + ' 月 · ' + esc(x.cat) + '</b><span>' + (x.amount > 0 ? '+' : '') + x.amount + ' · ' + esc(x.text) + '</span></div>'; }).join('')) + '</div>' +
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
  else if(act === 'pauseshop'){ const sp = shopOf(s, el.getAttribute('data-id')); res = sp ? pauseShop(s, sp.id, !sp.paused) : { ok:false, msg:'没有这家铺子' }; }
  else if(act === 'liquidate') res = liquidateShop(s, el.getAttribute('data-id'));
  else if(act === 'extend') res = renegotiateOrder(s, el.getAttribute('data-id'), 'extend', {});
  else if(act === 'cancelorder') res = renegotiateOrder(s, el.getAttribute('data-id'), 'cancel', {});
  else if(act === 'livelihood'){ try { res = window.CYOpen && window.CYOpen.economy && CYOpen.economy.openPanel ? (CYOpen.economy.openPanel(), { ok:true }) : { ok:false, msg:'生计面板尚未就绪' }; } catch(_){ res = { ok:false, msg:'生计面板打开失败' }; } }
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
  quote, peekQuote, buy, sell, midPrice, stockOf, demandOf, monopolyShare,
  ship, shipFee, distance, genOrders, acceptOrder, deliverOrder, orderQuote, renegotiateOrder,
  routeStatus, setRoute, riskOf, applyShock, cargoCapOf,
  buyLicense, licenseCost,
  openShop, shopQuote, restock, hireStaff, trainStaff, setStrategy, setShopPrice, upgradeShop, sellToShop, espionage,
  pauseShop, liquidateShop,
  wealthOf, ranking, rankOf, checkAchievements,
  setTab:function(t){ if(['market','cargo','shop','wealth'].indexOf(t) >= 0) UI.tab = t; return UI.tab; },
  setDifficulty, params, ledger, news, integrity, hardenV8Trade,
  recordBook, books, peekBooks, worldPop,
  grantGood:function(s, gid, n){ const e = ensure(s); e.cargo[gid] = num(e.cargo[gid], 0) + Math.max(1, Math.round(num(n, 1))); return { ok:true, msg:'得「' + (goodOf(gid) || {}).name + '」×' + n }; },
  sellPriceAt:function(s, wid, gid){ const q = quote(s, wid, gid); return q ? q.sell : 0; }
};
})();
