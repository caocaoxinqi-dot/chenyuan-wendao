/* 尘缘问道 V10.0 · 08 诸天经济、生产与凡人生计
   凡人生计 / 产业链 / 本地订单 / 合伙雇人 / 救灾赠礼 / 争端贸易化解
   通过 window.CYOpen.economy 暴露统一接口：view / offers / act / consume / panelHtml / openPanel */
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

function E(){ return window.V10Economy || null; }
function C(){ return window.V10Craft || null; }
function ES(){ return window.V10Estate || null; }
function CORE(){ return window.V10Core || null; }

const VERSION = '10.0.0';
const TABS = [['market','行情'], ['stock','进销存'], ['orders','订单'], ['venture','产业'], ['books','账目']];
const UI = { tab:'market' };
const PARTNER_SHARE = 0.15;
const STAKE = { workshop:400, transport:600, tradehouse:1200, selfsufficient:100 };
const COMMISSION_FEE = 60;

/* ══════════ 状态 ══════════ */
function ensure(s){
  if(!s || typeof s !== 'object') return null;
  let o = s.v10Open08;
  if(!o || typeof o !== 'object' || Array.isArray(o)) o = s.v10Open08 = {};
  if(!o.livelihood || typeof o.livelihood !== 'object' || Array.isArray(o.livelihood)) o.livelihood = { job:null, monthsWorked:0, earnings:0, lastJobAt:0, history:[] };
  if(!Array.isArray(o.livelihood.history)) o.livelihood.history = [];
  o.livelihood.monthsWorked = Math.max(0, Math.round(num(o.livelihood.monthsWorked, 0)));
  o.livelihood.earnings = Math.max(0, Math.round(num(o.livelihood.earnings, 0)));
  if(!o.ventures || typeof o.ventures !== 'object' || Array.isArray(o.ventures)) o.ventures = {};
  if(!o.jobs || typeof o.jobs !== 'object' || Array.isArray(o.jobs)) o.jobs = { history:[] };
  if(!Array.isArray(o.jobs.history)) o.jobs.history = [];
  if(o.lastLaborMonth === undefined) o.lastLaborMonth = 0;
  if(!Array.isArray(o.partners)) o.partners = [];
  if(!Array.isArray(o.disputes)) o.disputes = [];
  if(!Array.isArray(o.orders)) o.orders = [];
  if(!Array.isArray(o.outbox)) o.outbox = [];
  if(!o.outboxIds || typeof o.outboxIds !== 'object' || Array.isArray(o.outboxIds)) o.outboxIds = {};
  if(!Array.isArray(o.inbox)) o.inbox = [];
  if(!o.inboxIds || typeof o.inboxIds !== 'object' || Array.isArray(o.inboxIds)) o.inboxIds = {};
  if(!o.shortages || typeof o.shortages !== 'object' || Array.isArray(o.shortages)) o.shortages = {};
  if(!o.recovered || typeof o.recovered !== 'object' || Array.isArray(o.recovered)) o.recovered = {};
  if(!Array.isArray(o.log)) o.log = [];
  if(!Array.isArray(o.relief)) o.relief = [];
  if(o.lastTick === undefined) o.lastTick = 0;
  if(o.seq === undefined) o.seq = 0;
  if(!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) o.stats = {};
  ['laborEarned','venturesOpened','ordersDone','relief','disputesResolved','gifted'].forEach(function(k){ o.stats[k] = Math.max(0, Math.round(num(o.stats[k], 0))); });
  if(!o.homeWorld || !I.WORLD_BY_ID[o.homeWorld]) o.homeWorld = (I.WORLDS[0] || {}).id || 'qingming';
  if(o.livelihood.lastJobAt === undefined) o.livelihood.lastJobAt = 0;
  return o;
}
function raw(s){ return (s && s.v10Open08 && typeof s.v10Open08 === 'object' && !Array.isArray(s.v10Open08)) ? s.v10Open08 : {}; }
function rawEstate(s){ return (s && s.v10Estate && typeof s.v10Estate === 'object' && !Array.isArray(s.v10Estate)) ? s.v10Estate : {}; }
function rawCraft(s){ return (s && s.v10Craft && typeof s.v10Craft === 'object' && !Array.isArray(s.v10Craft)) ? s.v10Craft : {}; }
function rawEcon(s){ return (s && s.v10Economy && typeof s.v10Economy === 'object' && !Array.isArray(s.v10Economy)) ? s.v10Economy : {}; }
function rawFac(s, id){ const e = rawEstate(s); return Math.max(0, Math.round(num(e.fac && e.fac[id], 0))); }
function bagCount(s, id){ return Math.max(0, Math.round(num(s && s.bag && s.bag[id], 0))); }
function stonesOf(s){ return Math.max(0, Math.round(num(s && s.stones, 0))); }
function homeWorld(s){ const r = raw(s); return (r.homeWorld && I.WORLD_BY_ID[r.homeWorld]) ? r.homeWorld : ((I.WORLDS[0] || {}).id || 'qingming'); }
function worldName(wid){ return (I.WORLD_BY_ID[wid] || {}).name || wid; }
function goodName(gid){ return (I.GOOD_BY_ID[gid] || {}).name || gid; }
function matName(mid){ return (I.MAT_BY_ID[mid] || {}).name || mid; }
function pillName(pid){ return (I.PILL_BY_ID[pid] || {}).name || pid; }
function profName(pid){ return (I.PROF_BY_ID[pid] || {}).name || pid; }
function ventureDef(id){ return I.VENTURES.filter(function(v){ return v.id === id; })[0] || null; }
function logEvent(s, text, kind){
  const o = ensure(s); if(!o) return;
  o.log.unshift({ at:nowMonth(s), kind:kind || 'note', text:String(text || '').slice(0, 96) });
  if(o.log.length > 40) o.log.length = 40;
}
function ch(key, before, after, reason){ return { key:key, before:before, after:after, reason:reason || '' }; }
function moneyChange(s, before, reason){ return ch('stones', before, stonesOf(s), reason); }
function book(s, cat, amount, text, ref){
  try { const e = E(); if(e && typeof e.recordBook === 'function') return e.recordBook(s, cat, amount, text, ref); } catch(_){ void 0; }
  return null;
}
function addMoney(s, n){ const cur = stonesOf(s); s.stones = Math.max(0, Math.round(cur + num(n, 0))); return s.stones; }
function addBag(s, id, n){ const q = Math.round(num(n, 0)); if(!q) return 0; s.bag = s.bag || {}; s.bag[id] = Math.max(0, Math.round(num(s.bag[id], 0) + q)); return s.bag[id]; }
function takeBag(s, id, n){ n = Math.max(0, Math.round(num(n, 0))); if(!n) return true; if(bagCount(s, id) < n) return false; s.bag[id] = bagCount(s, id) - n; if(s.bag[id] <= 0) delete s.bag[id]; return true; }
function matTierCount(s, tier){
  let n = 0;
  I.MATS.forEach(function(m){ if(m.tier === tier) n += bagCount(s, m.id); });
  return n;
}
function equipBasePower(d){
  if(!d || !d.stats) return 1;
  let p = 0;
  Object.keys(d.stats).forEach(function(k){
    const v = num(d.stats[k], 0);
    p += v * (k === 'atk' ? 4 : k === 'def' ? 3.2 : k === 'hp' ? 0.35 : k === 'mp' ? 0.15 : k === 'speed' ? 2 : 120);
  });
  return Math.max(1, Math.round(p));
}
function isCreated(s){ return !!(s && s.created); }
function isDead(s){ return !!(s && (s.mortalDead || s.dead)); }

/* ══════════ 事实投递 ══════════ */
function trimIds(o){
  const keys = Object.keys(o.outboxIds || {});
  if(keys.length > 160) keys.slice(0, keys.length - 160).forEach(function(k){ delete o.outboxIds[k]; });
}
function emitCore(s, type, fact){
  try {
    const core = CORE();
    if(core && typeof core.emit === 'function') return core.emit(s, type, fact, { dedupeKey:fact.id, source:'v10open08', log:false });
  } catch(_){ void 0; }
  return null;
}
function makeFact(s, type, worldId, actorIds, data, explicitId){
  const o = ensure(s); if(!o) return null;
  const id = explicitId || ('o08_' + String(type).replace(/[^a-z]/g, '').slice(0, 12) + '_' + nowMonth(s) + '_' + (++o.seq));
  if(o.outboxIds[id]) return null;
  const fact = {
    id:id, type:String(type), month:nowMonth(s), worldId:worldId || homeWorld(s),
    actorIds:Array.isArray(actorIds) ? actorIds.slice(0, 6) : ['player'],
    data:data || {}, source:'economy'
  };
  o.outbox.unshift(fact);
  if(o.outbox.length > 60) o.outbox.length = 60;
  o.outboxIds[id] = nowMonth(s);
  trimIds(o);
  emitCore(s, fact.type, fact);
  return fact;
}
function facts(s){ return (raw(s).outbox || []).slice(0, 30); }

function onCrafted(s, payloadOrKind, info){
  let payload;
  if(typeof payloadOrKind === 'string') payload = Object.assign({ kind:payloadOrKind }, (info && typeof info === 'object') ? info : {});
  else payload = (payloadOrKind && typeof payloadOrKind === 'object') ? payloadOrKind : {};
  if(!isCreated(s)) return null;
  const kind = String(payload.kind || 'craft');
  const tag = String(payload.seq !== undefined ? payload.seq : (payload.at || nowMonth(s))) + '_' + String(payload.id || payload.uid || '');
  const id = 'o08_craft_' + kind + '_' + tag;
  const f = makeFact(s, 'economy.crafted', homeWorld(s), ['player'], {
    kind:kind, id:payload.id || '', uid:payload.uid || '', name:payload.name || '',
    count:Math.max(1, Math.round(num(payload.count, 1))), quality:payload.quality || '',
    qualityName:payload.qualityName || '', seq:num(payload.seq, 0), at:num(payload.at, nowMonth(s)), xp:num(payload.xp, 0)
  }, id);
  if(f) logEvent(s, '成品出炉：' + (payload.name || payload.id || '') + ' ×' + Math.max(1, Math.round(num(payload.count, 1))) + (payload.qualityName ? '（' + payload.qualityName + '）' : ''), 'craft');
  return f;
}
function onShipSettled(s, payload){
  if(!isCreated(s)) return null;
  const c = payload && payload.contract; if(!c) return null;
  const outcome = String((payload && payload.outcome) || 'arrived');
  const f = makeFact(s, 'economy.delivered', c.to || homeWorld(s), ['player'], {
    kind:'ship', contractId:c.id, gid:c.gid || '', gname:goodName(c.gid), qty:num(c.qty, 0),
    from:c.from || '', to:c.to || '', outcome:outcome, gain:Math.max(0, Math.round(num(payload.gain, 0))),
    back:Math.max(0, Math.round(num(payload.back, 0))), requestId:c.requestId || ''
  }, 'o08_ship_' + c.id);
  if(f) logEvent(s, '商队抵达' + worldName(c.to) + '：' + goodName(c.gid) + ' ×' + num(c.qty, 0) + (outcome === 'lost' ? '（遇劫）' : ''), 'ship');
  return f;
}
function onOrderSettled(s, payload){
  if(!isCreated(s)) return null;
  const c = payload && payload.contract; if(!c) return null;
  const outcome = String((payload && payload.outcome) || 'delivered');
  if(outcome === 'delivered'){
    const f = makeFact(s, 'economy.delivered', c.to || homeWorld(s), ['player'], {
      kind:'market_order', contractId:c.id, orderId:c.orderId || '', gid:c.gid || '', qty:num(c.qty, 0),
      pay:Math.max(0, Math.round(num(payload.pay, 0)))
    }, 'o08_order_' + c.id);
    if(f) logEvent(s, '长单交付完成，入账 ' + Math.max(0, Math.round(num(payload.pay, 0))) + ' 灵石', 'order');
    return f;
  }
  const f = makeFact(s, 'economy.order_failed', c.to || homeWorld(s), ['player'], {
    kind:'market_order', contractId:c.id, orderId:c.orderId || '', gid:c.gid || '', qty:num(c.qty, 0),
    penalty:Math.max(0, Math.round(num(payload.penalty, 0)))
  }, 'o08_orderfail_' + c.id);
  if(f) logEvent(s, '长单逾期未交，违约金 ' + Math.max(0, Math.round(num(payload.penalty, 0))) + ' 灵石', 'order');
  return f;
}

/* ══════════ 跨模块加成钩子 ══════════ */
function ventureOf(s, id){ const r = raw(s); return (r.ventures && r.ventures[id]) || null; }
function activeVenture(s, id){ const v = ventureOf(s, id); return v && !v.paused && !v.liquidated ? v : null; }
function shipMods(s, from, to, gid, qty, opts){
  const r = raw(s);
  const tr = activeVenture(s, 'transport');
  const th = activeVenture(s, 'tradehouse');
  const est = rawEstate(s);
  const beasts = Array.isArray(est.beasts) ? est.beasts : [];
  let cut = 0, riskCut = 0, monthsDelta = 0;
  if(tr){ cut += 6 * Math.max(1, num(tr.lv, 1)) + 3 * (tr.hired || []).length; riskCut += 0.01 * Math.max(1, num(tr.lv, 1)) + 0.005 * (tr.hired || []).length; monthsDelta -= Math.max(0, Math.max(1, num(tr.lv, 1)) - 1); }
  if(th){ cut += 8 * Math.max(1, num(th.lv, 1)) + 2 * (th.hired || []).length; }
  beasts.forEach(function(b){ const d = I.BEAST_BY_ID[b && b.id]; if(d){ cut += 2; riskCut += 0.004; } });
  const diff = (r && s && s.v10Economy && s.v10Economy.diff) || 'standard';
  if(diff === 'casual') monthsDelta -= 1;
  else if(diff === 'challenge') monthsDelta += 1;
  return {
    feeMul:Math.max(0.65, 1 - Math.min(35, cut) / 100),
    riskCut:Math.min(0.07, riskCut),
    monthsDelta:monthsDelta,
    feeCut:0,
    source:'v10open08'
  };
}
function cargoBonus(s){
  const r = raw(s);
  let bonus = 0;
  const tr = activeVenture(s, 'transport');
  const th = activeVenture(s, 'tradehouse');
  if(tr) bonus += 6 * Math.max(1, num(tr.lv, 1)) + 3 * (tr.hired || []).length;
  if(th) bonus += 4 * Math.max(1, num(th.lv, 1));
  const est = rawEstate(s);
  (Array.isArray(est.beasts) ? est.beasts : []).forEach(function(b){ const d = I.BEAST_BY_ID[b && b.id]; if(d) bonus += 2 + Math.floor(num(d.tier, 1) / 2); });
  return Math.min(80, Math.round(bonus));
}
function extraWealth(s){
  const r = raw(s);
  let w = 0;
  Object.keys(r.ventures || {}).forEach(function(id){
    const v = r.ventures[id]; const def = ventureDef(id);
    if(!v || !def || v.liquidated) return;
    if(!v.paused) w += Math.round(def.cost * Math.max(1, num(v.lv, 1)) * 0.45);
  });
  I.PILLS.forEach(function(p){ const n = bagCount(s, p.id); if(n > 0) w += Math.round(num(p.price, 40) * n * 0.55); });
  I.MATS.forEach(function(m){ const n = bagCount(s, m.id); if(n > 0) w += Math.round(num(m.price, 8) * n * 0.7); });
  return Math.max(0, Math.round(w));
}

/* ══════════ 纯读取辅助 ══════════ */
function transportCapacity(s){
  try { const es = ES(); if(es && typeof es.transportCapacity === 'function') return num(es.transportCapacity(s), 0); } catch(_){ void 0; }
  const est = rawEstate(s);
  let cap = 0;
  (Array.isArray(est.beasts) ? est.beasts : []).forEach(function(b){ const d = I.BEAST_BY_ID[b && b.id]; if(d) cap += 2 + Math.max(1, num(b.lv, 1)) + num(b.awake, 0) * 2 + Math.floor(num(d.tier, 1) / 2); });
  return cap;
}
function routeOpen(s, from, to){
  try {
    const e = E();
    if(e && typeof e.routeStatus === 'function') return e.routeStatus(s, from, to, { e:rawEcon(s) });
  } catch(_){ void 0; }
  return { open:true };
}
function orderBlockedFor(s, ord){
  const from = ord.from || ord.worldId || homeWorld(s);
  const to = ord.to || ord.worldId || homeWorld(s);
  if(from !== to){
    const rs = routeOpen(s, from, to);
    if(!rs.open) return { blocked:true, reason:rs.reason || '商路不通' };
  }
  const w = (rawEcon(s).worlds || {})[to] || {};
  if(num(w.blockade, 0) > 0) return { blocked:true, reason:worldName(to) + '封关' };
  if(num(w.war, 0) > 0) return { blocked:true, reason:worldName(to) + '战乱' };
  if(num(w.crisis, 0) > 0) return { blocked:true, reason:worldName(to) + '灾荒' };
  return { blocked:false };
}
function difficultyWage(s){
  try { const e = E(); if(e && typeof e.params === 'function') return Math.max(0.5, num(e.params(s).wage, 1)); } catch(_){ void 0; }
  return 1;
}
function worldPopOf(s, wid){
  try { const e = E(); if(e && typeof e.worldPop === 'function') return e.worldPop(rawEcon(s), wid); } catch(_){ void 0; }
  return Math.max(6, Math.round(num((I.WORLD_BY_ID[wid] || {}).pop, 16)));
}
function jobPay(s, def, month){
  const seed = seedOf(s) + '|job|' + def.id + '|' + month;
  const lo = num(def.pay[0], 8), hi = num(def.pay[1], 16);
  const base = lo + rnd(seed, 'p') * (hi - lo);
  const pop = worldPopOf(s, homeWorld(s));
  const popMul = 1 + clamp((pop - 16) / 120, -0.12, 0.35);
  let pay = Math.max(1, Math.round(base * difficultyWage(s) * popMul));
  let riskHit = false;
  if(num(def.risk, 0) > 0 && rnd(seed, 'r') < num(def.risk, 0)){
    pay = Math.max(1, Math.round(pay * 0.6));
    riskHit = true;
  }
  return { pay:pay, riskHit:riskHit };
}
function jobOfferCost(def){ return [{ kind:'time', label:def.months + ' 个月' }]; }

/* ══════════ 本地委托订单（确定性生成，接单后才落盘） ══════════ */
function genLocalOrders(s){
  const now = nowMonth(s);
  const cycle = Math.floor((now - 1) / 4);
  const seed = seedOf(s) + '|lo|' + cycle;
  const out = [];
  const wids = I.WORLDS.map(function(w){ return w.id; });
  const pillIds = ['p01','p02','p03'].filter(function(id){ const p = I.PILL_BY_ID[id]; return p && num(p.grade, 1) <= 2; });
  if(!pillIds.length) pillIds.push('p01');
  const pid = pillIds[Math.floor(rnd(seed, 'p') * pillIds.length) % pillIds.length] || 'p01';
  const pdef = I.PILL_BY_ID[pid] || { name:'丹药', price:60 };
  const pwid = wids[Math.floor(rnd(seed, 'pw') * wids.length) % wids.length] || homeWorld(s);
  const pqty = 2 + Math.floor(rnd(seed, 'pq') * 3);
  const pmin = 1 + Math.floor(rnd(seed, 'pmq') * 2);
  const preward = Math.max(20, Math.round(pqty * num(pdef.price, 60) * (1.25 + rnd(seed, 'pr') * 0.35)));
  out.push({ id:'lo_' + cycle + '_pill', kind:'pill_supply', title:'委托 · 药铺供药', name:pdef.name, pillId:pid,
    qty:pqty, minQuality:pmin, worldId:pwid, where:worldName(pwid) + '药铺', months:4, reward:preward,
    penalty:Math.round(preward * 0.15), actorIds:[pwid],
    desc:'交付「' + pdef.name + '」×' + pqty + '（' + ((I.QUALITY_NAMES && I.QUALITY_NAMES[pmin - 1]) || (pmin + '品')) + '以上），可得 ' + preward + ' 灵石。' });
  const eqs = ['e011','e022','e033','e044'].filter(function(id){ return !!I.EQUIP_BY_ID[id]; });
  const eq = eqs[Math.floor(rnd(seed, 'e') * eqs.length) % eqs.length] || eqs[0];
  const edef = I.EQUIP_BY_ID[eq] || { name:'法器', price:300 };
  const fwid = wids[Math.floor(rnd(seed, 'fw') * wids.length) % wids.length] || homeWorld(s);
  const minPower = Math.max(1, Math.floor(equipBasePower(edef) * 0.78));
  const freward = Math.max(30, Math.round(num(edef.price, 300) * (1.45 + rnd(seed, 'fr') * 0.3)));
  out.push({ id:'lo_' + cycle + '_forge', kind:'forge_commission', title:'委托 · 定制法器', name:edef.name, equipId:eq,
    qty:1, minPower:minPower, worldId:fwid, where:worldName(fwid) + '器坊', months:6, reward:freward,
    penalty:Math.round(freward * 0.15), actorIds:[fwid],
    desc:'打造「' + edef.name + '」一件，威力不低于 ' + minPower + '，可得 ' + freward + ' 灵石。' });
  let from = wids[Math.floor(rnd(seed, 'ef') * wids.length) % wids.length] || homeWorld(s);
  let to = wids[Math.floor(rnd(seed, 'et') * wids.length) % wids.length] || homeWorld(s);
  if(to === from) to = wids[(wids.indexOf(from) + 1) % wids.length] || from;
  const goods = I.GOODS.filter(function(g){ return g.tier <= 3; });
  const g = goods[Math.floor(rnd(seed, 'eg') * goods.length) % goods.length] || I.GOODS[0];
  const eqty = 2 + Math.floor(rnd(seed, 'eq') * 3);
  let dist = 1;
  try { const e = E(); if(e && typeof e.distance === 'function') dist = Math.max(1, e.distance(from, to)); } catch(_){ void 0; }
  const ereward = Math.max(30, Math.round((40 + dist * 30 + eqty * 12) * (1 + rnd(seed, 'er') * 0.3)));
  out.push({ id:'lo_' + cycle + '_escort', kind:'escort', title:'委托 · 跨界押运', name:g.name + ' ×' + eqty, gid:g.id,
    qty:eqty, from:from, to:to, worldId:to, where:worldName(from) + ' → ' + worldName(to), months:dist + 1,
    reward:ereward, penalty:Math.round(ereward * 0.15), risk:clamp(0.06 + dist * 0.03, 0.03, 0.35), actorIds:[from, to],
    desc:'凭运力承运「' + g.name + '」×' + eqty + '自' + worldName(from) + '至' + worldName(to) + '，按期抵达得 ' + ereward + ' 灵石（约 ' + (dist + 1) + ' 月）。' });
  return out;
}
function findLocalOrder(s, id){
  const o = raw(s);
  const stored = (o.orders || []).filter(function(x){ return x.id === id; })[0];
  if(stored) return stored;
  return genLocalOrders(s).filter(function(x){ return x.id === id; })[0] || null;
}
function storeLocalOrder(s, def, now){
  const o = ensure(s);
  const ord = {
    id:def.id, kind:def.kind, title:def.title, name:def.name, desc:def.desc || '', where:def.where || '',
    worldId:def.worldId || homeWorld(s), actorIds:def.actorIds || [],
    pillId:def.pillId || '', minQuality:def.minQuality || 1, equipId:def.equipId || '', minPower:def.minPower || 1,
    gid:def.gid || '', qty:def.qty || 1, from:def.from || '', to:def.to || '', risk:num(def.risk, 0),
    reward:num(def.reward, 0), penalty:num(def.penalty, 0), months:num(def.months, 1),
    status:'accepted', acceptedAt:now, dueAt:now + Math.max(1, Math.round(num(def.months, 1))), arriveAt:now + Math.max(1, Math.round(num(def.months, 1))),
    extended:0, deliveredAt:0, failedAt:0, penaltyPaid:0
  };
  o.orders.unshift(ord);
  if(o.orders.length > 30) o.orders.length = 30;
  return ord;
}

/* ══════════ 月度推进 ══════════ */
function ventureUpkeep(v){
  const def = ventureDef(v && v.id); if(!def) return 0;
  let up = num(def.upkeep, 0) * Math.max(1, num(v.lv, 1));
  (v.hired || []).forEach(function(w){ up += num(w.wage, 0); });
  return Math.round(up);
}
function completeCommission(s, v, m){
  const o = ensure(s);
  if(!v.commissions || !v.commissions.length) return 0;
  let changed = 0;
  for(let i = v.commissions.length - 1; i >= 0; i--){
    const c = v.commissions[i];
    if(m < num(c.dueAt, m)) continue;
    if(c.kind === 'pill' && I.PILL_BY_ID[c.pillId]){
      addBag(s, c.pillId, 1);
      const craft = rawCraft(s);
      if(craft && craft.alch && typeof craft.alch === 'object'){
        if(!craft.alch.qstock || typeof craft.alch.qstock !== 'object' || Array.isArray(craft.alch.qstock)) craft.alch.qstock = {};
        const arr = craft.alch.qstock[c.pillId] || [0, 0, 0, 0, 0];
        arr[1] = Math.max(0, Math.round(num(arr[1], 0))) + 1;
        craft.alch.qstock[c.pillId] = arr;
      }
      makeFact(s, 'economy.crafted', v.worldId || homeWorld(s), ['player'], {
        kind:'commission', id:c.pillId, name:pillName(c.pillId), count:1, quality:2, qualityName:(I.QUALITY_NAMES && I.QUALITY_NAMES[1]) || '中品',
        seq:num(c.seq, 0), at:m, xp:0
      }, 'o08_commission_' + c.id);
      logEvent(s, '委托代工完成：' + pillName(c.pillId) + ' ×1 已入库', 'craft');
      changed++;
    }
    v.commissions.splice(i, 1);
  }
  return changed;
}
function monthVentures(s, m){
  const o = ensure(s);
  let changed = 0;
  Object.keys(o.ventures).forEach(function(vid){
    const v = o.ventures[vid];
    const def = ventureDef(vid);
    if(!v || !def || v.liquidated) return;
    if(v.paused) return;
    if(v.arrears === undefined) v.arrears = 0;
    if(v.monthIncome === undefined) v.monthIncome = 0;
    if(v.monthExpense === undefined) v.monthExpense = 0;
    if(!Array.isArray(v.hired)) v.hired = [];
    if(!Array.isArray(v.commissions)) v.commissions = [];
    const up = ventureUpkeep(v);
    if(up > 0){
      if(stonesOf(s) >= up){
        addMoney(s, -up);
        book(s, 'upkeep', -up, '产业月维护「' + def.name + '」', 'venture:' + vid);
        v.monthExpense += up;
        v.arrears = 0;
        changed++;
      } else {
        v.arrears += 1;
        if(v.arrears === 1) logEvent(s, '「' + def.name + '」月维护 ' + up + ' 灵石不足，未扣款也未举债，设施暂歇', 'warn');
        if(v.arrears >= 3){
          v.paused = true;
          logEvent(s, '「' + def.name + '」连月无以为继，已自动暂停（可补足灵石后恢复，不欠债）', 'warn');
        }
        changed++;
      }
    }
    if(vid === 'workshop' && !v.paused && v.autoRecipe){
      const c = C();
      if(c && typeof c.brew === 'function' && I.PILL_BY_ID[v.autoRecipe]){
        const before = bagCount(s, v.autoRecipe);
        const beforeStones = stonesOf(s);
        const r = c.brew(s, v.autoRecipe, { batch:1, quick:true });
        if(r && r.attempted){
          if(beforeStones - stonesOf(s) > 0) book(s, 'upkeep', -(beforeStones - stonesOf(s)), '工坊自动炼丹耗材', 'venture:workshop');
          v.monthExpense += Math.max(0, beforeStones - stonesOf(s));
          if(r.ok) logEvent(s, '工坊自动开炉：' + pillName(v.autoRecipe) + ' ×' + num(r.count, 1) + (r.qualityName ? '（' + r.qualityName + '）' : ''), 'craft');
          else logEvent(s, '工坊自动炼丹未成（' + (r.msg || '失败') + '），材料已耗，未举债', 'warn');
          changed++;
        }
      }
    }
    if(vid === 'selfsufficient' && !v.paused && m % 2 === 0){
      const es = ES();
      const mat = I.MAT_BY_ID['m01'] ? 'm01' : (I.MATS[0] || {}).id;
      if(mat){
        try { if(es && typeof es.addMatQ === 'function') es.addMatQ(s, mat, 2, 1); else addBag(s, mat, 1); } catch(_){ addBag(s, mat, 1); }
        changed++;
      }
    }
    changed += completeCommission(s, v, m);
    if(v.monthIncome > 0){
      const profit = Math.max(0, num(v.monthIncome, 0) - num(v.monthExpense, 0));
      const shares = (v.partners || []).reduce(function(acc, p){ return acc + num(p && p.share, 0); }, 0);
      if(profit > 0 && shares > 0){
        const payout = Math.min(stonesOf(s), Math.round(profit * shares));
        if(payout > 0){
          addMoney(s, -payout);
          book(s, 'profit', -payout, '「' + def.name + '」合伙分成', 'venture:' + vid);
          logEvent(s, '「' + def.name + '」本月盈利 ' + Math.round(profit) + '，分给合伙人 ' + payout + ' 灵石', 'partner');
          changed++;
        }
      }
    }
    v.monthIncome = 0;
    v.monthExpense = 0;
  });
  return changed;
}
function deliverEscortReward(s, ord, m){
  const o = ensure(s);
  const reward = Math.max(0, Math.round(num(ord.reward, 0)));
  addMoney(s, reward);
  book(s, 'freight', reward, '跨界押运委托「' + ord.name + '」', 'escort:' + ord.id);
  const tr = o.ventures.transport;
  if(tr && !tr.paused && !tr.liquidated) tr.monthIncome = num(tr.monthIncome, 0) + reward;
  ord.status = 'delivered';
  ord.deliveredAt = m;
  o.stats.ordersDone += 1;
  const f = makeFact(s, 'economy.delivered', ord.to || ord.worldId || homeWorld(s), ['player', ord.from || ''], {
    kind:'escort', orderId:ord.id, reward:reward, gid:ord.gid || '', gname:goodName(ord.gid),
    qty:num(ord.qty, 0), from:ord.from || '', to:ord.to || '', route:(ord.from || '') + '>' + (ord.to || '')
  }, 'o08_escort_' + ord.id);
  logEvent(s, '押运委托完成：' + ord.name + ' 抵达' + worldName(ord.to) + '，得 ' + reward + ' 灵石', 'order');
  return f;
}
function monthOrders(s, m){
  const o = ensure(s);
  let changed = 0;
  const now = m;
  o.orders.forEach(function(ord){
    if(!ord || ord.status !== 'accepted') return;
    if(ord.kind === 'escort'){
      const due = Math.max(num(ord.arriveAt, 0), num(ord.dueAt, 0));
      if(m < due) return;
      const blk = orderBlockedFor(s, ord);
      if(blk.blocked){
        ord.blockedSince = m;
        ord.dueAt = m + 2; ord.arriveAt = m + 2; ord.extended = num(ord.extended, 0) + 1;
        logEvent(s, '押运委托「' + ord.name + '」受阻（' + blk.reason + '），责任在外，顺延至第 ' + ord.dueAt + ' 月，不罚', 'route');
        changed++;
        return;
      }
      const riskBase = clamp(num(ord.risk, 0.06) - Math.min(0.05, (o.ventures.transport && !o.ventures.transport.paused ? 0.012 * Math.max(1, num(o.ventures.transport.lv, 1)) : 0) + 0.002 * transportCapacity(s)), 0.01, 0.45);
      const lost = rnd(seedOf(s) + '|escort|' + ord.id + '|' + m, 'r') < riskBase;
      if(lost){
        ord.status = 'failed'; ord.failedAt = m; ord.failReason = '途中遇劫';
        logEvent(s, '押运委托「' + ord.name + '」途中遇劫，未得酬金（未举债、不预扣）', 'warn');
        changed++;
      } else {
        deliverEscortReward(s, ord, m);
        changed++;
      }
      return;
    }
    if(m > num(ord.dueAt, 0)){
      const blk = orderBlockedFor(s, ord);
      if(blk.blocked){
        ord.blockedSince = m;
        ord.dueAt = m + 2; ord.extended = num(ord.extended, 0) + 1;
        logEvent(s, '委托「' + ord.title + '」逾期因' + blk.reason + '受阻，责任在外，顺延至第 ' + ord.dueAt + ' 月，不罚', 'route');
        changed++;
        return;
      }
      const penalty = Math.min(stonesOf(s), Math.max(0, Math.round(num(ord.penalty, 0))));
      if(penalty > 0){ addMoney(s, -penalty); book(s, 'damage', -penalty, '委托逾期违约金「' + ord.title + '」', 'order:' + ord.id); }
      ord.status = 'failed'; ord.failedAt = m; ord.penaltyPaid = penalty; ord.failReason = '逾期未交';
      makeFact(s, 'economy.order_failed', ord.worldId || homeWorld(s), ['player'], {
        kind:ord.kind, orderId:ord.id, title:ord.title, penalty:penalty, reason:'逾期未交'
      }, 'o08_localfail_' + ord.id);
      logEvent(s, '委托「' + ord.title + '」逾期未交，违约金 ' + penalty + ' 灵石（不超过现有灵石，不举债）', 'warn');
      changed++;
    }
  });
  return changed;
}
function shortageThreshold(s, wid, gid, wd, g){
  const w = (rawEcon(s).worlds || {})[wid] || {};
  const crisis = num(w.crisis, 0), blockade = num(w.blockade, 0);
  let q = null;
  try { const e = E(); if(e && typeof e.peekQuote === 'function') q = e.peekQuote(s, wid, gid); } catch(_){ void 0; }
  if(!q) return { threshold:0, q:null, crisis:crisis, blockade:blockade };
  const isProd = wd.produce.indexOf(g.cat) >= 0;
  const isCons = wd.consume.indexOf(g.cat) >= 0;
  let threshold = 1;
  if(isProd) threshold = Math.max(threshold, 2 + Math.round(num(q.demand, 0) * 0.2));
  if(isCons) threshold = Math.max(threshold, 2 + Math.round(num(q.demand, 0) * 0.35));
  if(crisis > 0 && isProd) threshold = Math.max(threshold, 12 + crisis * 4);
  if(blockade > 0 && isCons) threshold = Math.max(threshold, 8 + blockade * 3);
  return { threshold:threshold, q:q, crisis:crisis, blockade:blockade };
}
function watchKey(wid, gid){ return String(wid) + ':' + String(gid); }
function scanShortages(s, m){
  const o = ensure(s);
  let changed = 0;
  const e = E();
  if(!e || typeof e.peekQuote !== 'function') return 0;
  I.WORLDS.forEach(function(wd){
    const cats = wd.produce.concat(wd.consume);
    const seen = {};
    cats.forEach(function(cat){
      I.GOODS.forEach(function(g){
        if(g.cat !== cat || seen[g.id]) return;
        seen[g.id] = 1;
        const info = shortageThreshold(s, wd.id, g.id, wd, g);
        const q = info.q; if(!q) return;
        const key = watchKey(wd.id, g.id);
        const cur = o.shortages[key];
        const low = q.stock <= info.threshold || (info.crisis > 0 && wd.produce.indexOf(g.cat) >= 0 && q.stock <= info.threshold) || (info.blockade > 0 && wd.consume.indexOf(g.cat) >= 0 && q.stock <= info.threshold);
        if(low && !cur){
          const cause = info.blockade > 0 ? '封关断供' : (info.crisis > 0 ? '灾荒减产' : (q.cause || '库存见底'));
          o.shortages[key] = { at:m, worldId:wd.id, gid:g.id, name:g.name, stock:q.stock, demand:q.demand, threshold:info.threshold, cause:cause, factId:'' };
          const f = makeFact(s, 'economy.shortage', wd.id, [wd.id], {
            gid:g.id, name:g.name, stock:q.stock, demand:q.demand, threshold:info.threshold, cause:cause, price:q.buy
          }, 'o08_short_' + key + '_' + m);
          if(f) o.shortages[key].factId = f.id;
          logEvent(s, worldName(wd.id) + '「' + g.name + '」短缺（' + cause + '）：库存 ' + q.stock + ' / 需求 ' + q.demand, 'shortage');
          changed++;
        } else if(cur){
          if(q.stock > Math.max(2, cur.threshold - 4) && info.crisis <= 0 && info.blockade <= 0){
            delete o.shortages[key];
            o.recovered[key] = { at:m, worldId:wd.id, gid:g.id, name:g.name, stock:q.stock, reason:'供应恢复' };
            makeFact(s, 'economy.recovered', wd.id, [wd.id], {
              gid:g.id, name:g.name, stock:q.stock, demand:q.demand, reason:'供应恢复', price:q.buy
            }, 'o08_rec_' + key + '_' + m);
            logEvent(s, worldName(wd.id) + '「' + g.name + '」供应恢复：库存 ' + q.stock, 'recover');
            changed++;
          } else if(q.stock > cur.stock){
            cur.stock = q.stock;
          }
        }
      });
    });
  });
  const keys = Object.keys(o.shortages);
  if(keys.length > 60) keys.slice(0, keys.length - 60).forEach(function(k){ delete o.shortages[k]; });
  const rkeys = Object.keys(o.recovered);
  if(rkeys.length > 40) rkeys.slice(0, rkeys.length - 40).forEach(function(k){ delete o.recovered[k]; });
  return changed;
}
function maybeDispute(s, m){
  const o = ensure(s);
  if((o.disputes || []).filter(function(d){ return d.status === 'open'; }).length >= 3) return 0;
  const seed = seedOf(s) + '|disp|' + m;
  if(rnd(seed, 'on') > 0.2) return 0;
  const wids = I.WORLDS.map(function(w){ return w.id; });
  const wid = wids[Math.floor(rnd(seed, 'w') * wids.length) % wids.length] || homeWorld(s);
  const wd = I.WORLD_BY_ID[wid] || { name:wid };
  const goods = I.GOODS.filter(function(g){ return g.tier <= 3; });
  const g = goods[Math.floor(rnd(seed, 'g') * goods.length) % goods.length] || I.GOODS[0];
  const id = 'dsp_' + m + '_' + (o.disputes.length + 1);
  const giftCost = 35 + Math.floor(rnd(seed, 'c') * 40);
  const d = {
    id:id, worldId:wid, party:wd.name + '商会', title:'贸易摩擦 · ' + wd.name, cause:'货价与商路份额起争执',
    desc:wd.name + '商会就「' + g.name + '」的商路份额提出交涉；可用贸易交付、赠礼或搁置处理，搁置不扣钱。',
    status:'open', openedAt:m, giftCost:giftCost, tradeGood:g.id, tradeQty:2, resolvedAt:0, resolvedBy:''
  };
  o.disputes.unshift(d);
  if(o.disputes.length > 12) o.disputes.length = 12;
  logEvent(s, wd.name + '商会发来贸易争端（可贸易化解/赠礼/搁置）', 'dispute');
  return 1;
}
function tick(s, now){
  const o = ensure(s); if(!o) return 0;
  now = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(o.lastTick >= now) return 0;
  let changed = 0;
  const from = o.lastTick ? o.lastTick + 1 : now;
  for(let m = Math.max(from, now - 24); m <= now; m++){
    o.lastTick = m;
    changed += monthVentures(s, m);
    changed += monthOrders(s, m);
    changed += scanShortages(s, m);
    if(m % 3 === 0) changed += maybeDispute(s, m);
  }
  return changed;
}

/* ══════════ 只读 view ══════════ */
function readQ(s, wid, gid){
  try { const e = E(); if(e && typeof e.peekQuote === 'function') return e.peekQuote(s, wid, gid); } catch(_){ void 0; }
  return null;
}
function view(s){
  const o = raw(s);
  const live = o.livelihood || {};
  const m = nowMonth(s);
  const rawC = rawCraft(s);
  const rawE = rawEcon(s);
  const books = (function(){
    try { const e = E(); if(e && typeof e.peekBooks === 'function') return e.peekBooks(s); } catch(_){ void 0; }
    return { income:{}, expense:{}, totalIn:0, totalOut:0, net:0, profit:0, entries:[], categories:[], profitNote:'' };
  })();
  const mats = [];
  I.MATS.forEach(function(mat){ const n = bagCount(s, mat.id); if(n > 0){ mats.push({ id:mat.id, name:mat.name, tier:mat.tier, count:n, price:num(mat.price, 0) }); } });
  const pills = [];
  I.PILLS.forEach(function(p){ const n = bagCount(s, p.id); if(n > 0){ pills.push({ id:p.id, name:p.name, grade:p.grade, count:n, price:num(p.price, 0) }); } });
  const goods = [];
  Object.keys(rawE.cargo || {}).forEach(function(gid){ const n = Math.max(0, Math.round(num(rawE.cargo[gid], 0))); if(n > 0) goods.push({ id:gid, name:goodName(gid), count:n, base:num((I.GOOD_BY_ID[gid] || {}).base, 0) }); });
  const market = I.WORLDS.map(function(wd){
    const w = (rawE.worlds || {})[wd.id] || {};
    const picks = [];
    const cats = wd.produce.concat(wd.consume);
    const seen = {};
    cats.forEach(function(cat){
      I.goodsOfCat(cat).slice(0, 2).forEach(function(g){
        if(seen[g.id] || picks.length >= 4) return;
        seen[g.id] = 1;
        const q = readQ(s, wd.id, g.id);
        if(q) picks.push({ gid:g.id, name:g.name, cat:g.cat, buy:q.buy, sell:q.sell, mid:q.mid, stock:q.stock, demand:q.demand, cause:q.cause, trend:q.trend, recent:(q.recent || []).slice(0, 1) });
      });
    });
    return {
      id:wd.id, name:wd.name, pop:worldPopOf(s, wd.id), produce:wd.produce.slice(), consume:wd.consume.slice(),
      event:w.event ? { type:w.event.type, cat:w.event.cat || '', cause:w.event.cause || w.event.type, until:num(w.event.until, 0) } : null,
      blockade:num(w.blockade, 0), war:num(w.war, 0), crisis:num(w.crisis, 0), license:num(w.license, 0),
      quotes:picks
    };
  });
  const routes = I.WORLDS.filter(function(w){ return w.id !== homeWorld(s); }).map(function(w){
    const rs = routeOpen(s, homeWorld(s), w.id);
    return { from:homeWorld(s), to:w.id, open:!!rs.open, reason:rs.reason || '', until:num(rs.until, 0) };
  });
  const localOpen = genLocalOrders(s);
  const orderMap = {};
  const orders = [];
  (o.orders || []).forEach(function(x){ orderMap[x.id] = 1; orders.push(Object.assign({ source:'local' }, x)); });
  localOpen.forEach(function(x){ if(!orderMap[x.id]) orders.push(Object.assign({ source:'local', status:'open' }, x)); });
  (rawE.orders || []).forEach(function(x){ orders.push({ id:x.id, source:'market', kind:'market_order', title:'诸天长单', name:x.name, gid:x.gid, qty:x.qty, reward:Math.round(num(x.price, 0) * num(x.qty, 0)), status:x.taken ? 'taken' : 'open', worldId:x.wid, where:worldName(x.wid), dueAt:x.dueAt, months:Math.max(0, num(x.dueAt, m) - m) }); });
  (rawE.contracts || []).forEach(function(c){
    if(c.kind !== 'order') return;
    orders.push({ id:c.id, source:'market', kind:'market_contract', title:'诸天长单（已接）', name:goodName(c.gid), gid:c.gid, qty:c.qty, reward:num(c.price, 0) * num(c.qty, 0), status:'accepted', worldId:c.to, where:worldName(c.to), dueAt:c.dueAt, months:Math.max(0, num(c.dueAt, m) - m) });
  });
  const chains = I.CHAINS.map(function(c){
    const src = c.source || {};
    return { id:c.id, name:c.name, desc:c.desc, facility:src.facility || '', facilityLv:src.facility ? rawFac(s, src.facility) : 0,
      mats:(src.mats || []).map(function(id){ return { id:id, name:matName(id), count:bagCount(s, id) }; }),
      craft:c.craft, quality:c.quality, failure:c.failure, uses:c.uses, demand:c.demand };
  });
  const ventures = I.VENTURES.map(function(def){
    const v = (o.ventures || {})[def.id] || null;
    return { id:def.id, name:def.name, desc:def.desc, cost:def.cost, upkeep:def.upkeep, maxLv:def.maxLv,
      owned:!!v, lv:v ? Math.max(1, num(v.lv, 1)) : 0, paused:!!(v && v.paused), liquidated:false,
      partners:(v && Array.isArray(v.partners)) ? v.partners.slice() : [], hired:(v && Array.isArray(v.hired)) ? v.hired.slice() : [],
      autoRecipe:(v && v.autoRecipe) || null, commissions:(v && Array.isArray(v.commissions)) ? v.commissions.length : 0,
      upkeepNow:v && !v.paused ? ventureUpkeep(Object.assign({ id:def.id }, v)) : 0,
      income:v ? num(v.monthIncome, 0) : 0, arrears:v ? num(v.arrears, 0) : 0 };
  });
  const shops = ((rawE.shops) || []).map(function(sh){ return { id:sh.id, name:sh.name, type:sh.type, wid:sh.wid, where:worldName(sh.wid), level:num(sh.level, 1), paused:!!sh.paused, stockCount:Object.keys(sh.stock || {}).reduce(function(acc, k){ return acc + num(sh.stock[k], 0); }, 0), income:num(sh.income, 0) }; });
  const disputes = (o.disputes || []).filter(function(d){ return d.status === 'open'; }).map(function(d){ return { id:d.id, worldId:d.worldId, party:d.party, title:d.title, desc:d.desc, giftCost:d.giftCost, tradeGood:d.tradeGood, tradeQty:d.tradeQty, openedAt:d.openedAt }; });
  return {
    version:VERSION, month:m, stones:stonesOf(s), homeWorld:homeWorld(s), homeWorldName:worldName(homeWorld(s)),
    livelihood:{ job:live.job || null, monthsWorked:num(live.monthsWorked, 0), earnings:num(live.earnings, 0), lastJobAt:num(live.lastJobAt, 0), canWork:num(o.lastLaborMonth, 0) !== m,
      jobs:I.JOBS.map(function(j){ return { id:j.id, name:j.name, pay:j.pay.slice(), months:j.months, risk:j.risk, desc:j.desc, prof:j.prof, xp:j.xp }; }) },
    professions:Object.keys(rawC.prof || {}).map(function(id){ return { id:id, name:profName(id), lv:0 }; }),
    ventures:ventures, shops:shops, chains:chains,
    orders:orders.slice(0, 24), disputes:disputes,
    relief:(o.relief || []).slice(0, 8),
    routes:routes,
    market:market,
    inventory:{ mats:mats.slice(0, 24), pills:pills.slice(0, 24), goods:goods.slice(0, 24), transportCapacity:transportCapacity(s), cargoBonus:cargoBonus(s) },
    books:books,
    shortages:Object.keys(o.shortages || {}).map(function(k){ return Object.assign({ key:k }, o.shortages[k]); }),
    recovered:Object.keys(o.recovered || {}).map(function(k){ return Object.assign({ key:k }, o.recovered[k]); }).slice(0, 12),
    facts:(o.outbox || []).slice(0, 12),
    log:(o.log || []).slice(0, 16),
    stats:Object.assign({}, o.stats || {})
  };
}

/* ══════════ 候选（只读） ══════════ */
function offers(s){
  if(!isCreated(s) || isDead(s)) return [];
  const o = raw(s);
  const now = nowMonth(s);
  const out = [];
  const home = homeWorld(s);
  const stones = stonesOf(s);
  const add = function(row){ out.push(row); };

  I.JOBS.forEach(function(j){
    add({ id:'labor:' + j.id, domain:'economy', title:'短工 · ' + j.name, where:worldName(home) + '坊市', actorIds:['player'],
      desc:j.desc + '（每月一次，约 ' + j.pay[0] + '–' + j.pay[1] + ' 灵石）',
      choices:[{ id:'work', label:'干一个月（' + j.months + ' 月）', months:j.months, costs:jobOfferCost(j), requires:num(o.lastLaborMonth, 0) === now ? ['本月已做过短工'] : [] }] });
  });

  const profCount = Object.keys(rawCraft(s).prof || {}).length;
  if(profCount === 0){
    add({ id:'learn:prof', domain:'economy', title:'拜师学艺（首门职业免费）', where:worldName(home) + '百艺坊', actorIds:['player'],
      desc:'零资产也能先学一门手艺：炼丹师、灵植师、炼器师、御兽师、商道修士。首门免费。',
      choices:[
        { id:'alch', label:'拜入炼丹师（免费）', months:0, costs:[], requires:[] },
        { id:'herb', label:'拜入灵植师（免费）', months:0, costs:[], requires:[] },
        { id:'forge', label:'拜入炼器师（免费）', months:0, costs:[], requires:[] },
        { id:'beast', label:'拜入御兽师（免费）', months:0, costs:[], requires:[] },
        { id:'trade', label:'拜入商道修士（免费）', months:0, costs:[], requires:[] }
      ] });
  }

  const facChoices = [];
  I.FACILITIES.forEach(function(f){
    const lv = rawFac(s, f.id);
    if(lv >= f.maxLv) return;
    const cost = Math.round(num(f.cost, 0) * (lv + 1) * 0.8);
    facChoices.push({ id:f.id, label:'扩建' + f.name + '（' + cost + ' 石，月维护 ' + (num(f.upkeep, 0) * (lv + 1)) + '）', months:0, costs:[{ kind:'stones', amount:cost }], requires:[] });
  });
  if(facChoices.length){
    add({ id:'estate:build', domain:'economy', title:'洞府设施（产业根基）', where:worldName(home) + '洞府', actorIds:['player'],
      desc:'灵田产药材、矿洞出炼材、兽栏育灵兽、药园提品质、炼丹房/炼器房增成功率。',
      choices:facChoices.slice(0, 12) });
  }

  const openChoices = [];
  I.VENTURES.forEach(function(v){
    const owned = (o.ventures || {})[v.id];
    if(owned && !owned.liquidated) return;
    const req = [];
    if(v.id === 'selfsufficient' && rawFac(s, 'field') < 1 && !(rawEstate(s).plots || []).length) req.push('需先有灵田或灵兽栏');
    openChoices.push({ id:v.id, label:'开' + v.name + '（' + v.cost + ' 石，月维护 ' + v.upkeep + '）', months:0, costs:v.cost ? [{ kind:'stones', amount:v.cost }] : [], requires:req });
  });
  if(openChoices.length){
    add({ id:'venture:open', domain:'economy', title:'开一门长期生计', where:worldName(home) + '坊市', actorIds:['player'],
      desc:'工坊可自动制作，运输队可接押运，商号降运费，长期自给不花维护。可暂停、清算、重开。', choices:openChoices });
  }
  Object.keys(o.ventures || {}).forEach(function(vid){
    const v = o.ventures[vid]; const def = ventureDef(vid);
    if(!v || !def || v.liquidated) return;
    const choices = [];
    choices.push({ id:v.paused ? 'resume' : 'pause', label:v.paused ? '恢复经营' : '暂停经营（停维护）', months:0, costs:[], requires:[] });
    if((v.hired || []).length < 2 + Math.max(1, num(v.lv, 1))){
      const wage = 30 + Math.max(1, num(v.lv, 1)) * 10 + (v.hired || []).length * 5;
      choices.push({ id:'hire', label:'雇一名伙计（月钱 ' + wage + ' 石，先付首月）', months:0, costs:[{ kind:'stones', amount:wage }], requires:stones < wage ? ['灵石不足'] : [] });
    }
    if((v.hired || []).length > 0) choices.push({ id:'fire', label:'遣散一名伙计', months:0, costs:[], requires:[] });
    if((v.partners || []).length < 2){
      const stake = STAKE[vid] || 300;
      choices.push({ id:'partner', label:'招募合伙人（注资 ' + stake + ' 石，分成 ' + Math.round(PARTNER_SHARE * 100) + '%）', months:0, costs:[], requires:[] });
    }
    if((v.partners || []).length > 0) choices.push({ id:'buyout', label:'买断合伙人份额', months:0, costs:[{ kind:'stones', amount:Math.round((STAKE[vid] || 300) * 1.2) }], requires:stones < Math.round((STAKE[vid] || 300) * 1.2) ? ['灵石不足'] : [] });
    if(vid === 'workshop'){
      choices.push({ id:'autocraft', label:v.autoRecipe ? '停自动炼丹' : '开启自动炼丹（每月一炉聚气散）', months:0, costs:[], requires:[] });
      choices.push({ id:'commission', label:'委托代工聚气散（' + COMMISSION_FEE + ' 石，一月后入库）', months:0, costs:[{ kind:'stones', amount:COMMISSION_FEE }], requires:stones < COMMISSION_FEE ? ['灵石不足'] : [] });
    }
    choices.push({ id:'liquidate', label:'清算退出（回收部分投入）', months:0, costs:[], requires:[] });
    add({ id:'venture:' + vid, domain:'economy', title:'我的' + def.name + (v.paused ? '（已暂停）' : ''), where:worldName(home), actorIds:['player'],
      desc:def.desc + ' · 等级 ' + Math.max(1, num(v.lv, 1)) + ' · 月维护 ' + ventureUpkeep(Object.assign({ id:vid }, v)) + (v.arrears ? ' · 欠维护 ' + v.arrears + ' 月（未举债）' : ''),
      choices:choices });
  });

  const shopChoices = [];
  I.SHOPS.forEach(function(d){
    const e = E();
    let q = { cost:d.cost, upkeep:d.upkeep };
    try { if(e && typeof e.shopQuote === 'function'){ const x = e.shopQuote(s, d.id, home); if(x) q = x; } } catch(_){ void 0; }
    shopChoices.push({ id:d.id, label:'开' + d.name + '（' + q.cost + ' 石，月维护 ' + q.upkeep + '）', months:0, costs:[{ kind:'stones', amount:q.cost }], requires:stones < q.cost ? ['灵石不足'] : [] });
  });
  add({ id:'shop:open', domain:'economy', title:'开一间小店', where:worldName(home), actorIds:['player'],
    desc:'铺子按本界真实库存进货、按行情定价，可暂停/清算；月结不举债。', choices:shopChoices });

  ((rawEcon(s).shops) || []).forEach(function(sh){
    add({ id:'shop:' + sh.id, domain:'economy', title:'我的' + sh.name + '（' + worldName(sh.wid) + '）' + (sh.paused ? ' · 已暂停' : ''), where:worldName(sh.wid), actorIds:['player'],
      desc:'等级 ' + num(sh.level, 1) + ' · 铺货 ' + Object.keys(sh.stock || {}).reduce(function(a, k){ return a + num(sh.stock[k], 0); }, 0) + ' 件',
      choices:[
        { id:sh.paused ? 'resume' : 'pause', label:sh.paused ? '恢复经营' : '暂停经营', months:0, costs:[], requires:[] },
        { id:'restock', label:'进一批货（按本界库存）', months:0, costs:[{ kind:'stones', amount:500 }], requires:[] },
        { id:'liquidate', label:'清算退出', months:0, costs:[], requires:[] }
      ] });
  });

  const p01 = I.PILL_BY_ID['p01'];
  const brewCost = p01 ? p01.recipe.mat.map(function(m){ return { kind:'mat', id:m[0], name:matName(m[0]), amount:m[1] }; }).concat([{ kind:'stones', amount:p01.recipe.stones }]) : [];
  add({ id:'chain:herb_pill', domain:'economy', title:'产业链 · 灵田—药铺供药', where:worldName(home) + '灵田/丹房', actorIds:['player'],
    desc:'种药 → 采收得灵材（带品相）→ 开炉炼丹（成功/炸炉）→ 供药铺订单、救灾或自服。',
    choices:[
      { id:'plant', label:'种一株灵植（需灵田，种子约 5–9 石）', months:0, costs:[{ kind:'stones', amount:5 }], requires:rawFac(s, 'field') < 1 ? ['需先建灵田'] : [] },
      { id:'harvest', label:'采收成熟灵植', months:0, costs:[], requires:[] },
      { id:'brew1', label:'开炉炼聚气散 ×1', months:0, costs:brewCost, requires:[] },
      { id:'brew3', label:'批量炼聚气散 ×3（快捷三炉）', months:0, costs:brewCost, requires:[] },
      { id:'brew9', label:'批量炼聚气散 ×9（快捷九炉）', months:0, costs:brewCost, requires:[] }
    ] });
  add({ id:'chain:ore_forge', domain:'economy', title:'产业链 · 矿洞—定制法器', where:worldName(home) + '矿洞/器坊', actorIds:['player'],
    desc:'矿洞月产炼材或界市买矿石商品，熔炼成炼材 → 开炉打造法器 → 交付定制委托；炼废可回收四成残料。',
    choices:[
      { id:'smelt', label:'熔炼货舱矿石商品（1 矿石 → 1 炼材）', months:0, costs:[], requires:[] },
      { id:'forge', label:'开炉打造法器（按现有炼材择一）', months:0, costs:[], requires:[] },
      { id:'salvage', label:'回收最近一次炼废残料', months:0, costs:[], requires:[] }
    ] });
  add({ id:'chain:beast_caravan', domain:'economy', title:'产业链 · 灵兽—跨界运力', where:worldName(home) + '兽栏/商路', actorIds:['player'],
    desc:'灵兽产灵材并扩充运力与货舱，降低跨界运费与风险；可接押运委托或发商队。',
    choices:[
      { id:'collect', label:'收取灵兽产出', months:0, costs:[], requires:[] },
      { id:'breed', label:'繁育同种灵兽', months:0, costs:[], requires:[] },
      { id:'escort', label:'承接一份押运委托（需运力）', months:0, costs:[], requires:transportCapacity(s) < 1 && !activeVenture(s, 'transport') ? ['需灵兽或运输队'] : [] },
      { id:'ship', label:'发商队运货去最优价界域（需货舱有货）', months:0, costs:[], requires:Object.keys(rawEcon(s).cargo || {}).length ? [] : ['货舱无货'] }
    ] });

  const storedIds = {};
  (o.orders || []).forEach(function(x){ storedIds[x.id] = 1; });
  genLocalOrders(s).forEach(function(x){
    if(storedIds[x.id]) return;
    add({ id:'order:' + x.id, domain:'economy', title:x.title + ' · ' + x.name, where:x.where, actorIds:x.actorIds || [],
      desc:x.desc + ' 接单前不处罚；接单后封路可延期/改道/退订并按责任结算。',
      choices:[{ id:'accept', label:'接单（约期 ' + x.months + ' 月，酬金 ' + x.reward + ' 石，违约金 ' + x.penalty + ' 石）', months:0, costs:[], requires:[] }] });
  });
  (o.orders || []).forEach(function(x){
    if(x.status !== 'accepted') return;
    const blk = orderBlockedFor(s, x);
    const choices = [];
    if(x.kind !== 'escort') choices.push({ id:'deliver', label:'交付委托（' + x.name + '）', months:0, costs:[], requires:[] });
    choices.push({ id:'extend', label:blk.blocked ? '延期（封路责任在外，免费）' : '延期 2 月（手续费 15 石）', months:0, costs:blk.blocked ? [] : [{ kind:'stones', amount:15 }], requires:[] });
    if(x.kind === 'escort') choices.push({ id:'reroute', label:'改道（需指定目的界）', months:0, costs:blk.blocked ? [] : [{ kind:'stones', amount:20 }], requires:[] });
    choices.push({ id:'cancel', label:blk.blocked ? '退订（受阻责任在外，免罚）' : '退订（违约金 ' + Math.min(stones, x.penalty) + ' 石）', months:0, costs:[], requires:[] });
    add({ id:'order:' + x.id, domain:'economy', title:'进行中 · ' + x.title + '（' + x.name + '）', where:x.where, actorIds:x.actorIds || [],
      desc:'期限第 ' + x.dueAt + ' 月 · 酬金 ' + x.reward + ' 石' + (blk.blocked ? ' · 受阻：' + blk.reason : ''),
      choices:choices });
  });

  (rawEcon(s).orders || []).forEach(function(x){
    if(x.taken) return;
    add({ id:'market:' + x.id, domain:'economy', title:'诸天长单 · ' + worldName(x.wid) + '求购' + x.name, where:worldName(x.wid), actorIds:[x.wid],
      desc:'求购「' + x.name + '」×' + x.qty + '，总价 ' + Math.round(num(x.price, 0) * num(x.qty, 0)) + ' 石，约期第 ' + x.dueAt + ' 月；接单前不受罚。',
      choices:[{ id:'accept', label:'接单（货到该界仓后交付）', months:0, costs:[], requires:[] }] });
  });
  (rawEcon(s).contracts || []).forEach(function(c){
    if(c.kind !== 'order') return;
    const blk = orderBlockedFor(s, { from:c.from || c.to, to:c.to, worldId:c.to });
    add({ id:'market:' + c.id, domain:'economy', title:'诸天长单进行中 · ' + goodName(c.gid) + ' ×' + c.qty, where:worldName(c.to), actorIds:[c.to],
      desc:'交付至' + worldName(c.to) + '仓；约期第 ' + c.dueAt + ' 月' + (blk.blocked ? ' · 受阻：' + blk.reason : ''),
      choices:[
        { id:'deliver', label:'交付（须货已抵该界仓）', months:0, costs:[], requires:[] },
        { id:'extend', label:'延期 2 月（封路在外免费）', months:0, costs:blk.blocked ? [] : [{ kind:'stones', amount:10 }], requires:[] },
        { id:'cancel', label:'退订（受阻在外免罚）', months:0, costs:[], requires:[] }
      ] });
  });

  (o.disputes || []).forEach(function(d){
    if(d.status !== 'open') return;
    const haveGoods = Math.max(0, Math.round(num((rawEcon(s).cargo || {})[d.tradeGood], 0)));
    const haveAlt = bagCount(s, 'p01') >= 2 || matTierCount(s, 1) >= 2;
    add({ id:'dispute:' + d.id, domain:'economy', title:d.title, where:worldName(d.worldId), actorIds:['player', d.worldId],
      desc:d.desc + ' 贸易交付需「' + goodName(d.tradeGood) + '」×' + d.tradeQty + '（或 2 份丹药/一阶灵材）；赠礼 ' + d.giftCost + ' 石；搁置不扣钱。',
      choices:[
        { id:'trade', label:'以贸易化解（交付 ' + goodName(d.tradeGood) + ' ×' + d.tradeQty + '）', months:0, costs:[{ kind:'goods', id:d.tradeGood, amount:d.tradeQty }], requires:(haveGoods >= d.tradeQty || haveAlt) ? [] : ['货舱无此货且无替代药材'] },
        { id:'gift', label:'赠礼化解（' + d.giftCost + ' 石）', months:0, costs:[{ kind:'stones', amount:d.giftCost }], requires:stones < d.giftCost ? ['灵石不足'] : [] },
        { id:'ignore', label:'搁置不理（不扣钱、不处罚）', months:0, costs:[], requires:[] }
      ] });
  });

  const reliefWorlds = {};
  Object.keys(o.shortages || {}).forEach(function(k){ reliefWorlds[o.shortages[k].worldId] = true; });
  I.WORLDS.forEach(function(w){
    const x = (rawEcon(s).worlds || {})[w.id] || {};
    if(num(x.crisis, 0) > 0 || num(x.blockade, 0) > 0) reliefWorlds[w.id] = true;
  });
  Object.keys(reliefWorlds).forEach(function(wid){
    add({ id:'relief:' + wid, domain:'economy', title:'救灾 · ' + worldName(wid), where:worldName(wid), actorIds:['player', wid],
      desc:'捐药/捐药草/捐灵石，赈济灾荒并恢复供应；会消耗真实库存或灵石，不举债。',
      choices:[
        { id:'pills', label:'捐丹药 ×3（任意丹药）', months:0, costs:[{ kind:'pills', amount:3 }], requires:(function(){ let n = 0; I.PILLS.forEach(function(p){ n += bagCount(s, p.id); }); return n >= 3 ? [] : ['丹药不足 3 枚']; })() },
        { id:'herbs', label:'捐药草 ×3（一阶灵材）', months:0, costs:[{ kind:'mats', amount:3 }], requires:matTierCount(s, 1) >= 3 ? [] : ['一阶灵材不足 3 份'] },
        { id:'stones', label:'捐灵石 120', months:0, costs:[{ kind:'stones', amount:120 }], requires:stones < 120 ? ['灵石不足'] : [] }
      ] });
  });
  add({ id:'gift:' + home, domain:'economy', title:'赠礼 · ' + worldName(home) + '商会', where:worldName(home), actorIds:['player', home],
    desc:'以 30 灵石向本地商会赠礼，发出 gifted 事实，不伪造人物。',
    choices:[{ id:'gift', label:'赠礼 30 石', months:0, costs:[{ kind:'stones', amount:30 }], requires:stones < 30 ? ['灵石不足'] : [] }] });

  return out.slice(0, 64);
}

/* ══════════ 行动（唯一结算处） ══════════ */
function okRes(res){
  const out = Object.assign({ ok:true, reason:'', msg:'', changes:[], facts:[], months:0 }, res || {});
  out.ok = !!out.ok;
  if(!out.ok && !out.reason) out.reason = out.code || 'failed';
  out.months = Math.max(0, Math.round(num(out.months, 0)));
  if(!Array.isArray(out.changes)) out.changes = [];
  if(!Array.isArray(out.facts)) out.facts = [];
  return out;
}
function fail(reason, msg, extra){ return okRes(Object.assign({ ok:false, reason:reason, msg:msg || reason }, extra || {})); }

function actLabor(s, jobId){
  const def = I.JOBS.filter(function(j){ return j.id === jobId; })[0];
  if(!def) return fail('unknown_job', '没有这种短工');
  const o = ensure(s);
  const m = nowMonth(s);
  if(num(o.lastLaborMonth, 0) === m) return fail('already_worked', '本月已做过短工，先过一个月再来');
  const beforeStones = stonesOf(s);
  const beforeMonths = o.livelihood.monthsWorked;
  const payInfo = jobPay(s, def, m);
  const pay = payInfo.pay;
  addMoney(s, pay);
  book(s, 'labor', pay, '短工·' + def.name, 'labor:' + m);
  const changes = [moneyChange(s, beforeStones, '短工报酬'), ch('livelihood.monthsWorked', beforeMonths, beforeMonths + 1, '做工一月')];
  if(def.item && I.MAT_BY_ID[def.item.id]){
    const before = bagCount(s, def.item.id);
    try { const es = ES(); if(es && typeof es.addMatQ === 'function') es.addMatQ(s, def.item.id, 1, def.item.qty); else addBag(s, def.item.id, def.item.qty); } catch(_){ addBag(s, def.item.id, def.item.qty); }
    changes.push(ch('bag.' + def.item.id, before, bagCount(s, def.item.id), '短工所得'));
  }
  o.lastLaborMonth = m;
  o.livelihood.job = def.id;
  o.livelihood.lastJobAt = m;
  o.livelihood.monthsWorked = beforeMonths + 1;
  o.livelihood.earnings = num(o.livelihood.earnings, 0) + pay;
  o.livelihood.history.unshift({ at:m, job:def.id, pay:pay, riskHit:payInfo.riskHit });
  if(o.livelihood.history.length > 24) o.livelihood.history.length = 24;
  o.jobs.history.unshift({ at:m, job:def.id, pay:pay });
  if(o.jobs.history.length > 24) o.jobs.history.length = 24;
  o.stats.laborEarned += pay;
  try { const c = C(); if(c && typeof c.train === 'function') c.train(s, def.prof, def.xp); } catch(_){ void 0; }
  logEvent(s, '做短工「' + def.name + '」一月，得 ' + pay + ' 灵石' + (payInfo.riskHit ? '（遇劫折损）' : ''), 'labor');
  return okRes({ ok:true, msg:'辛苦一月，得 ' + pay + ' 灵石' + (def.item ? '与' + matName(def.item.id) + '×' + def.item.qty : ''), changes:changes, months:def.months, pay:pay, riskHit:payInfo.riskHit });
}
function actLearn(s, profId){
  const c = C();
  if(!c || typeof c.learnProf !== 'function') return fail('no_craft', '百艺系统尚未就绪');
  if(!I.PROF_BY_ID[profId]) return fail('unknown_prof', '没有这门职业');
  const before = stonesOf(s);
  const r = c.learnProf(s, profId);
  if(!r.ok) return fail(r.code || 'learn_failed', r.msg || '拜师失败');
  if(stonesOf(s) !== before) book(s, 'upkeep', stonesOf(s) - before, '拜师学艺「' + profName(profId) + '」', 'prof:' + profId);
  logEvent(s, '拜入「' + profName(profId) + '」门下' + (r.cost ? '，束脩 ' + r.cost + ' 石' : '（首门免费）'), 'learn');
  return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '拜师束脩')], cost:num(r.cost, 0) });
}
function actEstateBuild(s, fid){
  const es = ES();
  if(!es || typeof es.build !== 'function') return fail('no_estate', '洞府系统尚未就绪');
  if(!I.FACILITY_BY_ID[fid]) return fail('unknown_facility', '没有这座设施');
  const before = stonesOf(s); const lvBefore = rawFac(s, fid);
  const r = es.build(s, fid);
  if(!r.ok) return fail(r.code || 'build_failed', r.msg || '扩建失败');
  logEvent(s, '扩建「' + I.FACILITY_BY_ID[fid].name + '」至 ' + r.lv + ' 级', 'estate');
  return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '扩建设施'), ch('fac.' + fid, lvBefore, r.lv, '设施等级')], cost:num(r.cost, 0), upkeep:num(r.upkeep, 0) });
}
function actVenture(s, vid, action, ctx){
  ctx = ctx || {};
  const def = ventureDef(vid);
  if(!def) return fail('unknown_venture', '没有这种生计');
  const o = ensure(s);
  const v = o.ventures[vid];
  if(action === 'open'){
    if(v && !v.liquidated) return fail('already_open', '这门生计已经开着');
    const req = [];
    if(vid === 'selfsufficient' && rawFac(s, 'field') < 1 && !(rawEstate(s).plots || []).length) req.push('需先有灵田');
    if(req.length) return fail('requires', '尚不满足：' + req.join('、'));
    const cost = Math.max(0, Math.round(num(def.cost, 0)));
    if(stonesOf(s) < cost) return fail('no_money', '灵石不足（需 ' + cost + '），不自动举债');
    const before = stonesOf(s);
    if(cost > 0){ addMoney(s, -cost); book(s, 'setup', -cost, '开设' + def.name, 'venture:' + vid); }
    o.ventures[vid] = { id:vid, lv:1, paused:false, liquidated:false, openedAt:nowMonth(s), reopenedAt:(v && v.liquidated) ? nowMonth(s) : 0,
      partners:[], hired:[], autoRecipe:null, commissions:[], monthIncome:0, monthExpense:0, arrears:0, capital:0 };
    o.stats.venturesOpened += 1;
    logEvent(s, (v && v.liquidated ? '重新开张' : '开张') + '「' + def.name + '」，投入 ' + cost + ' 石，月维护 ' + def.upkeep, 'venture');
    return okRes({ ok:true, msg:'「' + def.name + '」开张' + (cost ? '，投入 ' + cost + ' 石' : '（无需投入）') + '，月维护 ' + def.upkeep, changes:[moneyChange(s, before, '开设生计')], months:0 });
  }
  if(!v || v.liquidated) return fail('not_open', '尚未开张「' + def.name + '」');
  if(action === 'pause'){
    v.paused = true;
    logEvent(s, '暂停「' + def.name + '」经营，停维护停生产', 'venture');
    return okRes({ ok:true, msg:'已暂停「' + def.name + '」，维护与生产暂停', changes:[ch('venture.' + vid + '.paused', false, true, '暂停')] });
  }
  if(action === 'resume'){
    v.paused = false; v.arrears = 0;
    logEvent(s, '恢复「' + def.name + '」经营', 'venture');
    return okRes({ ok:true, msg:'已恢复「' + def.name + '」', changes:[ch('venture.' + vid + '.paused', true, false, '恢复')] });
  }
  if(action === 'hire'){
    if(!Array.isArray(v.hired)) v.hired = [];
    if(v.hired.length >= 2 + Math.max(1, num(v.lv, 1))) return fail('full', '人手已满');
    const wage = 30 + Math.max(1, num(v.lv, 1)) * 10 + v.hired.length * 5;
    if(stonesOf(s) < wage) return fail('no_money', '灵石不足（需 ' + wage + '），不自动举债');
    const before = stonesOf(s);
    addMoney(s, -wage);
    book(s, 'wage', -wage, '「' + def.name + '」雇工首月月钱', 'venture:' + vid);
    v.hired.push({ id:'w' + (v.hired.length + 1) + '_' + nowMonth(s), name:'伙计' + (v.hired.length + 1), wage:wage, hiredAt:nowMonth(s) });
    logEvent(s, '「' + def.name + '」雇了一名伙计，月钱 ' + wage + ' 石', 'venture');
    return okRes({ ok:true, msg:'雇得伙计一名，月钱 ' + wage + ' 石', changes:[moneyChange(s, before, '雇工首月月钱'), ch('venture.' + vid + '.hired', v.hired.length - 1, v.hired.length, '雇工')] });
  }
  if(action === 'fire'){
    if(!Array.isArray(v.hired) || !v.hired.length) return fail('no_worker', '没有可遣散的伙计');
    const before = v.hired.length;
    const w = v.hired.pop();
    logEvent(s, '「' + def.name + '」遣散了' + w.name, 'venture');
    return okRes({ ok:true, msg:'已遣散' + w.name, changes:[ch('venture.' + vid + '.hired', before, v.hired.length, '遣散')] });
  }
  if(action === 'partner'){
    if(!Array.isArray(v.partners)) v.partners = [];
    if(v.partners.length >= 2) return fail('full', '合伙人已满两位');
    const stake = Math.round(num(STAKE[vid] || 300, 300));
    const before = stonesOf(s);
    addMoney(s, stake);
    book(s, 'invest', stake, '「' + def.name + '」合伙注资', 'venture:' + vid);
    const p = { id:'pt_' + vid + '_' + (v.partners.length + 1) + '_' + nowMonth(s), name:'合伙人' + (v.partners.length + 1), ventureId:vid, share:PARTNER_SHARE, stake:stake, joinedAt:nowMonth(s) };
    v.partners.push({ id:p.id, share:PARTNER_SHARE, stake:stake });
    o.partners.push(p);
    if(o.partners.length > 12) o.partners.length = 12;
    logEvent(s, '「' + def.name + '」迎来合伙人，注资 ' + stake + ' 石，分成 ' + Math.round(PARTNER_SHARE * 100) + '%', 'partner');
    return okRes({ ok:true, msg:'合伙人注资 ' + stake + ' 石，按月分走 ' + Math.round(PARTNER_SHARE * 100) + '% 利润', changes:[moneyChange(s, before, '合伙注资（invest）'), ch('venture.' + vid + '.partners', v.partners.length - 1, v.partners.length, '合伙')] });
  }
  if(action === 'buyout'){
    if(!Array.isArray(v.partners) || !v.partners.length) return fail('no_partner', '没有合伙人可买断');
    const cost = Math.round(num(STAKE[vid] || 300, 300) * 1.2);
    if(stonesOf(s) < cost) return fail('no_money', '灵石不足（需 ' + cost + '），不自动举债');
    const before = stonesOf(s);
    addMoney(s, -cost);
    book(s, 'profit', -cost, '买断「' + def.name + '」合伙份额', 'venture:' + vid);
    const p = v.partners.pop();
    o.partners = o.partners.filter(function(x){ return x.id !== (p && p.id); });
    logEvent(s, '买断「' + def.name + '」一位合伙人的份额，花 ' + cost + ' 石', 'partner');
    return okRes({ ok:true, msg:'已买断合伙份额，花 ' + cost + ' 石', changes:[moneyChange(s, before, '买断份额'), ch('venture.' + vid + '.partners', v.partners.length + 1, v.partners.length, '买断')] });
  }
  if(action === 'autocraft'){
    if(vid !== 'workshop') return fail('not_supported', '只有工坊可开启自动制作');
    v.autoRecipe = v.autoRecipe ? null : 'p01';
    logEvent(s, v.autoRecipe ? '工坊开启自动炼丹（每月一炉聚气散）' : '工坊关闭自动炼丹', 'venture');
    return okRes({ ok:true, msg:v.autoRecipe ? '已开启自动炼丹：每月自动开炉一次' : '已停自动炼丹', changes:[ch('venture.' + vid + '.autoRecipe', v.autoRecipe ? null : 'p01', v.autoRecipe || null, '自动制作')] });
  }
  if(action === 'commission'){
    if(vid !== 'workshop') return fail('not_supported', '只有工坊可委托代工');
    if(stonesOf(s) < COMMISSION_FEE) return fail('no_money', '灵石不足（需 ' + COMMISSION_FEE + '），不自动举债');
    if(!Array.isArray(v.commissions)) v.commissions = [];
    if(v.commissions.length >= 3) return fail('busy', '委托代工已排满');
    const before = stonesOf(s);
    addMoney(s, -COMMISSION_FEE);
    book(s, 'upkeep', -COMMISSION_FEE, '工坊委托代工费', 'venture:' + vid);
    o.seq += 1;
    v.commissions.push({ id:'cm' + o.seq, kind:'pill', pillId:'p01', dueAt:nowMonth(s) + 1, paid:COMMISSION_FEE, seq:o.seq });
    logEvent(s, '委托工坊代工聚气散，付 ' + COMMISSION_FEE + ' 石，一月后入库', 'venture');
    return okRes({ ok:true, msg:'已委托代工聚气散，' + COMMISSION_FEE + ' 石，一月后入库', changes:[moneyChange(s, before, '委托代工费')] });
  }
  if(action === 'liquidate'){
    const lv = Math.max(1, num(v.lv, 1));
    const refund = Math.max(0, Math.round(num(def.cost, 0) * lv * 0.35));
    const before = stonesOf(s);
    if(refund > 0){ addMoney(s, refund); book(s, 'goods', refund, '清算「' + def.name + '」回收', 'venture:' + vid); }
    delete o.ventures[vid];
    o.partners = o.partners.filter(function(p){ return p.ventureId !== vid; });
    logEvent(s, '清算「' + def.name + '」，回收 ' + refund + ' 石；日后可重开', 'venture');
    return okRes({ ok:true, msg:'已清算「' + def.name + '」，回收 ' + refund + ' 石，可随时重开', changes:[moneyChange(s, before, '清算回收')], refund:refund });
  }
  return fail('unknown_action', '没有这种经营动作');
}
function actShop(s, parts, choiceId, ctx){
  ctx = ctx || {};
  const e = E();
  if(!e) return fail('no_economy', '经济系统尚未就绪');
  if(parts[0] === 'open'){
    const type = parts[1] || choiceId;
    const d = I.SHOP_BY_ID[type];
    if(!d) return fail('unknown_shop', '没有这种铺子');
    const wid = ctx.worldId || homeWorld(s);
    if(!I.WORLD_BY_ID[wid]) return fail('unknown_world', '没有这一界');
    const before = stonesOf(s);
    const r = e.openShop(s, type, wid, ctx.name || '');
    if(!r.ok) return fail(r.code || 'open_failed', r.msg || '开店失败');
    logEvent(s, '在' + worldName(wid) + '开设「' + (r.shop && r.shop.name || d.name) + '」', 'shop');
    return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '开店投入')], shopId:r.shop && r.shop.id, cost:num(r.cost, 0) });
  }
  const shopId = parts[0];
  const action = parts[1] || choiceId;
  const sp = ((rawEcon(s).shops) || []).filter(function(x){ return x.id === shopId; })[0];
  if(!sp) return fail('no_shop', '没有这家铺子');
  if(action === 'pause' || action === 'resume'){
    const on = action === 'pause';
    const r = e.pauseShop(s, shopId, on);
    if(!r.ok) return fail('pause_failed', r.msg || '无法切换');
    logEvent(s, (on ? '暂停' : '恢复') + '经营「' + sp.name + '」', 'shop');
    return okRes({ ok:true, msg:r.msg, changes:[ch('shop.' + shopId + '.paused', !on, on, '经营状态')] });
  }
  if(action === 'restock'){
    const before = stonesOf(s);
    const r = e.restock(s, shopId, Math.max(0, Math.round(num(ctx.budget, 500))));
    if(!r.ok) return fail(r.code || 'restock_failed', r.msg || '进货失败');
    logEvent(s, '「' + sp.name + '」进货 ' + r.n + ' 件，花 ' + r.spent + ' 石', 'shop');
    return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '铺子进货')], n:r.n, spent:r.spent });
  }
  if(action === 'liquidate'){
    const before = stonesOf(s);
    const r = e.liquidateShop(s, shopId);
    if(!r.ok) return fail('liquidate_failed', r.msg || '清算失败');
    logEvent(s, '清算「' + sp.name + '」，回收 ' + r.refund + ' 石', 'shop');
    return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '铺子清算')], refund:r.refund });
  }
  return fail('unknown_action', '没有这种店铺动作');
}
function actChain(s, chainId, action, ctx){
  ctx = ctx || {};
  const es = ES(), c = C(), e = E();
  if(chainId === 'herb_pill'){
    if(action === 'plant'){
      if(!es || typeof es.plant !== 'function') return fail('no_estate', '洞府系统尚未就绪');
      if(rawFac(s, 'field') < 1) return fail('requires', '需先建一块灵田（600 石起）');
      const chain = I.CHAINS.filter(function(x){ return x.id === 'herb_pill'; })[0] || { source:{ plants:['pl01'] } };
      let pid = ctx.plantId || '';
      if(!pid){
        const seedOwned = (chain.source.plants || []).filter(function(id){ return num((rawEstate(s).seeds || {})[id], 0) > 0; })[0];
        if(seedOwned) pid = seedOwned;
        else {
          const list = (chain.source.plants || []).filter(function(id){ return !!I.PLANT_BY_ID[id]; });
          const affordable = list.filter(function(id){ return num(es.seedPrice(I.PLANT_BY_ID[id]), 0) <= stonesOf(s); });
          pid = affordable[0] || list[0] || 'pl01';
        }
      }
      if(!I.PLANT_BY_ID[pid]) return fail('unknown_plant', '没有这种灵植');
      const before = stonesOf(s); const plotsBefore = (rawEstate(s).plots || []).length;
      const r = es.plant(s, pid);
      if(!r.ok) return fail(r.code || 'plant_failed', r.msg || '播种失败');
      logEvent(s, '在灵田种下「' + I.PLANT_BY_ID[pid].name + '」，约 ' + r.months + ' 月成熟', 'chain');
      return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '买种子/播种'), ch('estate.plots', plotsBefore, (rawEstate(s).plots || []).length, '播种')], plantId:pid, growMonths:r.months });
    }
    if(action === 'harvest'){
      if(!es || typeof es.harvestAll !== 'function') return fail('no_estate', '洞府系统尚未就绪');
      const beforeMats = I.MATS.reduce(function(a, m){ return a + bagCount(s, m.id); }, 0);
      const beforePlots = (rawEstate(s).plots || []).length;
      const r = es.harvestAll(s);
      if(!r.ok) return fail('nothing_ripe', r.msg || '没有成熟灵田');
      const afterMats = I.MATS.reduce(function(a, m){ return a + bagCount(s, m.id); }, 0);
      logEvent(s, '灵田采收 ' + r.n + ' 块，得灵材 ' + r.total + ' 件', 'chain');
      return okRes({ ok:true, msg:r.msg, changes:[ch('bag.mats', beforeMats, afterMats, '采收灵材'), ch('estate.plots', beforePlots, (rawEstate(s).plots || []).length, '收田')], n:r.n, total:r.total });
    }
    if(action === 'brew1' || action === 'brew3' || action === 'brew9' || action === 'brew'){
      if(!c || typeof c.brew !== 'function') return fail('no_craft', '百艺系统尚未就绪');
      const pid = ctx.pillId || 'p01';
      const batch = action === 'brew3' ? 3 : action === 'brew9' ? 9 : Math.max(1, Math.min(9, Math.round(num(ctx.batch, 1))));
      const beforePills = bagCount(s, pid);
      const beforeStones = stonesOf(s);
      let r;
      if(batch > 1 && typeof c.brewBatch === 'function') r = c.brewBatch(s, pid, batch);
      else r = c.brew(s, pid, { batch:batch, quick:true });
      const spent = Math.max(0, beforeStones - stonesOf(s));
      if(spent > 0) book(s, 'upkeep', -spent, '炼丹耗材「' + pillName(pid) + '」×' + batch, 'brew:' + pid);
      const changes = [ch('bag.' + pid, beforePills, bagCount(s, pid), '炼丹入库'), moneyChange(s, beforeStones, '炼丹耗材')];
      if(!r || (!r.ok && !r.attempted)) return fail((r && r.code) || 'brew_failed', (r && r.msg) || '材料不足，无法开炉', { changes:changes });
      if(r.ok){
        logEvent(s, '开炉炼丹「' + pillName(pid) + '」×' + batch + '，得 ' + num(r.produced !== undefined ? r.produced : r.count, 0) + ' 枚', 'craft');
        return okRes({ ok:true, msg:r.msg || '成丹', changes:changes, result:r, produced:num(r.produced !== undefined ? r.produced : r.count, 0), batch:batch, success:true });
      }
      const out = okRes({ ok:false, reason:'failed', msg:(r && r.msg) || '炸炉，材料已耗', changes:changes, result:r, attempted:num(r.attempted, 0), succeeded:num(r.succeeded, 0), failed:num(r.failed, 1), produced:num(r.produced, 0), remedy:(r && r.remedy) || 'retry' });
      logEvent(s, '炼丹未成：' + ((r && r.msg) || '炸炉'), 'warn');
      return out;
    }
    return fail('unknown_action', '没有这种灵田—药铺动作');
  }
  if(chainId === 'ore_forge'){
    if(action === 'smelt'){
      const eo = rawEcon(s);
      const cargo = eo.cargo || {};
      const eFull = ensure(s);
      const econ = eFull; // economy state ensured in act wrapper
      const taken = [];
      let moved = 0;
      const econState = s.v10Economy;
      if(!econState || !econState.cargo) return fail('no_ore', '货舱没有矿石类商品（可先在诸天行情买入矿石）');
      Object.keys(econState.cargo).forEach(function(gid){
        if(moved >= 3) return;
        const mat = I.matForOreGood(gid);
        if(!mat) return;
        const have = Math.max(0, Math.round(num(econState.cargo[gid], 0)));
        const q = Math.min(have, 3 - moved);
        if(q <= 0) return;
        econState.cargo[gid] = have - q;
        if(econState.cargo[gid] <= 0) delete econState.cargo[gid];
        try { if(es && typeof es.addMatQ === 'function') es.addMatQ(s, mat.id, 2, q); else addBag(s, mat.id, q); } catch(_){ addBag(s, mat.id, q); }
        taken.push({ gid:gid, mat:mat.id, qty:q });
        moved += q;
      });
      if(!moved) return fail('no_ore', '货舱没有矿石类商品（可先在诸天行情买入矿石）');
      const changes = taken.map(function(t){ return ch('cargo.' + t.gid, num(cargo[t.gid], 0) + t.qty, num(econState.cargo[t.gid], 0), '熔炼矿石'); });
      logEvent(s, '熔炼矿石商品 ' + moved + ' 件为炼材', 'chain');
      return okRes({ ok:true, msg:'熔炼 ' + moved + ' 件矿石为炼材：' + taken.map(function(t){ return matName(t.mat) + '×' + t.qty; }).join('、'), changes:changes, smelted:taken });
    }
    if(action === 'forge'){
      if(!c || typeof c.forgeItem !== 'function') return fail('no_craft', '百艺系统尚未就绪');
      const chain = I.CHAINS.filter(function(x){ return x.id === 'ore_forge'; })[0] || { craft:{ equips:['e011','e022','e033','e044'] } };
      const list = (chain.craft.equips || []).filter(function(id){ return !!I.EQUIP_BY_ID[id]; });
      let eq = ctx.equipId || '';
      if(!eq){
        eq = list.filter(function(id){
          const d = I.EQUIP_BY_ID[id]; const need = 2 + Math.floor(num(d.grade, 1) / 3);
          return matTierCount(s, Math.max(1, d.grade)) >= need;
        })[0] || '';
      }
      if(!eq) return fail('missing_material', '炼材不足：先建矿洞、采收或熔炼矿石商品');
      const d = I.EQUIP_BY_ID[eq];
      if(!d) return fail('unknown_equip', '没有这张图纸');
      const beforeStones = stonesOf(s);
      const itemsBefore = ((rawCraft(s).forge || {}).items || []).length;
      const r = c.forgeItem(s, eq, {});
      const spent = Math.max(0, beforeStones - stonesOf(s));
      if(spent > 0) book(s, 'upkeep', -spent, '炼器耗材「' + d.name + '」', 'forge:' + eq);
      const changes = [moneyChange(s, beforeStones, '炼器耗材'), ch('craft.items', itemsBefore, ((rawCraft(s).forge || {}).items || []).length, '炼器成品')];
      if(!r || (!r.ok && !r.attempted)) return fail((r && r.code) || 'forge_failed', (r && r.msg) || '材料不足，无法开炉', { changes:changes });
      if(r.ok){
        logEvent(s, '开炉成器「' + d.name + '」（' + (r.quality || '') + '），威力 ' + num(r.power, 0), 'craft');
        return okRes({ ok:true, msg:r.msg || '成器', changes:changes, result:r, uid:r.uid, name:r.name, quality:r.quality, power:r.power, success:true });
      }
      const out = okRes({ ok:false, reason:'failed', msg:(r && r.msg) || '炼废，可回收残料', changes:changes, result:r, failureId:r.failureId || '', remedy:(r && r.remedy) || 'salvage', attempted:num(r.attempted, 1), failed:num(r.failed, 1) });
      logEvent(s, '炼器未成：' + ((r && r.msg) || '炼废'), 'warn');
      return out;
    }
    if(action === 'salvage'){
      if(!c || typeof c.salvageForge !== 'function') return fail('no_craft', '百艺系统尚未就绪');
      const fails = ((rawCraft(s).forge || {}).failures || []);
      let fid = ctx.failureId || '';
      if(!fid){ const f = fails.filter(function(x){ return !x.salvaged; })[0]; fid = f ? f.id : ''; }
      if(!fid) return fail('no_failure', '没有可回收的炼废记录');
      const beforeMats = I.MATS.reduce(function(a, m){ return a + bagCount(s, m.id); }, 0);
      const beforeStones = stonesOf(s);
      const r = c.salvageForge(s, fid);
      if(!r.ok) return fail(r.code || 'salvage_failed', r.msg || '回收失败');
      const afterMats = I.MATS.reduce(function(a, m){ return a + bagCount(s, m.id); }, 0);
      logEvent(s, '回收炼废残料 ' + r.mats + ' 份，退回灵石 ' + num(r.stones, 0), 'chain');
      return okRes({ ok:true, msg:r.msg, changes:[ch('bag.mats', beforeMats, afterMats, '回收残料'), moneyChange(s, beforeStones, '回收退石')], mats:r.mats, stones:r.stones });
    }
    return fail('unknown_action', '没有这种矿石—法器动作');
  }
  if(chainId === 'beast_caravan'){
    if(action === 'collect'){
      if(!es || typeof es.collectBeast !== 'function') return fail('no_estate', '洞府系统尚未就绪');
      const beasts = rawEstate(s).beasts || [];
      const m = nowMonth(s);
      let n = 0, total = 0, qualities = [];
      beasts.forEach(function(b){
        if(m < num(b.produceAt, 0)) return;
        const r = es.collectBeast(s, b.uid);
        if(r && r.ok){ n++; total += num(r.qty, 0); if(r.qualityName) qualities.push(r.qualityName); }
      });
      if(!n) return fail('nothing_ready', '灵兽尚未到产出之期');
      logEvent(s, '收取 ' + n + ' 只灵兽产出，共 ' + total + ' 件', 'chain');
      return okRes({ ok:true, msg:'收取灵兽产出 ' + total + ' 件' + (qualities.length ? '（' + qualities.join('、') + '）' : ''), changes:[ch('estate.beastProduce', 0, total, '灵兽产出')], n:n, total:total });
    }
    if(action === 'breed'){
      if(!es || typeof es.breedBeast !== 'function') return fail('no_estate', '洞府系统尚未就绪');
      const beasts = rawEstate(s).beasts || [];
      const m = nowMonth(s);
      let pair = null;
      for(let i = 0; i < beasts.length && !pair; i++){
        for(let j = i + 1; j < beasts.length; j++){
          if(beasts[i].id === beasts[j].id && m >= num(beasts[i].breedAt, 0) && m >= num(beasts[j].breedAt, 0)){ pair = [beasts[i].uid, beasts[j].uid]; break; }
        }
      }
      if(!pair) return fail('not_ready', '需两只同种且到繁育期的灵兽');
      const before = beasts.length;
      const r = es.breedBeast(s, pair[0], pair[1]);
      if(!r.ok) return fail(r.code || 'breed_failed', r.msg || '繁育失败');
      logEvent(s, '灵兽繁育成功', 'chain');
      return okRes({ ok:true, msg:r.msg || '繁育成功', changes:[ch('estate.beasts', before, (rawEstate(s).beasts || []).length, '繁育')] });
    }
    if(action === 'escort'){
      const list = genLocalOrders(s).filter(function(x){ return x.kind === 'escort'; });
      const stored = raw(s).orders || [];
      const cand = list.filter(function(x){ return !stored.some(function(y){ return y.id === x.id; }); })[0];
      if(!cand) return fail('no_order', '本期没有新的押运委托');
      if(transportCapacity(s) < 1 && !activeVenture(s, 'transport')) return fail('requires', '需灵兽或运输队提供运力');
      return actOrder(s, cand.id, 'accept', ctx);
    }
    if(action === 'ship'){
      if(!e || typeof e.ship !== 'function') return fail('no_economy', '经济系统尚未就绪');
      const econ = s.v10Economy;
      if(!econ || !econ.cargo || !Object.keys(econ.cargo).length) return fail('no_goods', '货舱无货可运');
      const from = ctx.from || homeWorld(s);
      let best = null;
      Object.keys(econ.cargo).forEach(function(gid){
        const held = Math.max(0, Math.round(num(econ.cargo[gid], 0)));
        if(held <= 0) return;
        const qty = Math.min(held, Math.max(1, Math.round(num(ctx.qty, 5))));
        I.WORLDS.forEach(function(w){
          if(w.id === from) return;
          const q = readQ(s, w.id, gid);
          if(!q) return;
          const fee = typeof e.shipFee === 'function' ? e.shipFee(s, from, w.id, gid, qty, { guard:true, requestId:ctx.requestId || '' }) : 0;
          const net = q.sell * qty - fee;
          if(!best || net > best.net) best = { gid:gid, qty:qty, to:w.id, net:net, fee:fee };
        });
      });
      if(!best) return fail('no_route', '没有可卖的界域');
      const beforeStones = stonesOf(s);
      const beforeCargo = num(econ.cargo[best.gid], 0);
      const rid = ctx.requestId || ('o08:ship:' + nowMonth(s) + ':' + best.gid + ':' + best.qty + ':' + best.to);
      const r = e.ship(s, from, best.to, best.gid, best.qty, { guard:true, requestId:rid });
      if(!r.ok) return fail(r.code || 'ship_failed', r.msg || '商队无法启程', { changes:[ch('cargo.' + best.gid, beforeCargo, num((s.v10Economy.cargo || {})[best.gid], 0), '发货')] });
      logEvent(s, '商队押「' + goodName(best.gid) + '」×' + best.qty + '自' + worldName(from) + '赴' + worldName(best.to), 'ship');
      return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, beforeStones, '商队运费'), ch('cargo.' + best.gid, beforeCargo, num((s.v10Economy.cargo || {})[best.gid], 0), '发货')], contract:r.contract, months:0, risk:r.risk, fee:r.fee });
    }
    return fail('unknown_action', '没有这种灵兽—运力动作');
  }
  return fail('unknown_chain', '没有这条产业链');
}
function deliverLocalOrder(s, ord){
  const o = ensure(s);
  const m = nowMonth(s);
  if(ord.kind === 'pill_supply'){
    const c = C();
    if(!c || typeof c.consumePill !== 'function') return fail('no_craft', '百艺系统尚未就绪');
    const before = bagCount(s, ord.pillId);
    const r = c.consumePill(s, ord.pillId, ord.qty, ord.minQuality);
    if(!r.ok) return fail(r.code || 'missing', r.msg || '丹药不足或品相不达标');
    const reward = Math.max(0, Math.round(num(ord.reward, 0)));
    const beforeStones = stonesOf(s);
    addMoney(s, reward);
    book(s, 'goods', reward, '交付药铺委托「' + pillName(ord.pillId) + '」×' + ord.qty, 'order:' + ord.id);
    ord.status = 'delivered'; ord.deliveredAt = m;
    o.stats.ordersDone += 1;
    makeFact(s, 'economy.delivered', ord.worldId || homeWorld(s), ['player', ord.worldId || ''], {
      kind:'pill_supply', orderId:ord.id, pillId:ord.pillId, name:pillName(ord.pillId), qty:ord.qty,
      minQuality:ord.minQuality, quality:r.quality, reward:reward
    }, 'o08_order_' + ord.id);
    logEvent(s, '交付药铺委托「' + pillName(ord.pillId) + '」×' + ord.qty + '，得 ' + reward + ' 石', 'order');
    return okRes({ ok:true, msg:'交付药铺委托，得 ' + reward + ' 灵石', changes:[ch('bag.' + ord.pillId, before, bagCount(s, ord.pillId), '交付丹药'), moneyChange(s, beforeStones, '委托酬金')], reward:reward });
  }
  if(ord.kind === 'forge_commission'){
    const f = rawCraft(s).forge || {};
    const items = Array.isArray(f.items) ? f.items : [];
    const c = C();
    const equipped = Object.keys(f.equipped || {}).map(function(k){ return f.equipped[k]; });
    const it = items.filter(function(x){
      if(!x || x.base !== ord.equipId || x.lock) return false;
      if(equipped.indexOf(x.uid) >= 0) return false;
      const power = c && typeof c.itemPower === 'function' ? num(c.itemPower(x), 0) : 0;
      return power >= num(ord.minPower, 0);
    })[0];
    if(!it) return fail('no_item', '没有达标法器：需「' + ((I.EQUIP_BY_ID[ord.equipId] || {}).name || ord.equipId) + '」威力 ≥ ' + ord.minPower + '（且未穿戴、未锁定）');
    const idx = items.indexOf(it);
    if(idx >= 0) items.splice(idx, 1);
    const reward = Math.max(0, Math.round(num(ord.reward, 0)));
    const beforeStones = stonesOf(s);
    addMoney(s, reward);
    book(s, 'goods', reward, '交付定制法器「' + ((I.EQUIP_BY_ID[ord.equipId] || {}).name || ord.equipId) + '」', 'order:' + ord.id);
    ord.status = 'delivered'; ord.deliveredAt = m;
    o.stats.ordersDone += 1;
    const power = c && typeof c.itemPower === 'function' ? num(c.itemPower(it), 0) : num(ord.minPower, 0);
    makeFact(s, 'economy.delivered', ord.worldId || homeWorld(s), ['player', ord.worldId || ''], {
      kind:'forge_commission', orderId:ord.id, equipId:ord.equipId, uid:it.uid, qty:1, minPower:ord.minPower, power:power, reward:reward
    }, 'o08_order_' + ord.id);
    logEvent(s, '交付定制法器「' + ((I.EQUIP_BY_ID[ord.equipId] || {}).name || ord.equipId) + '」，得 ' + reward + ' 石', 'order');
    return okRes({ ok:true, msg:'交付定制法器，得 ' + reward + ' 灵石', changes:[ch('craft.items', items.length + 1, items.length, '交付法器'), moneyChange(s, beforeStones, '委托酬金')], reward:reward, power:power });
  }
  return fail('not_deliverable', '此类委托无需手动交付');
}
function actOrder(s, id, choiceId, ctx){
  ctx = ctx || {};
  const o = ensure(s);
  const now = nowMonth(s);
  if(choiceId === 'accept'){
    const existing = (o.orders || []).filter(function(x){ return x.id === id; })[0];
    if(existing) return fail('duplicate', existing.status === 'accepted' ? '此委托已接过，不重复接单' : '此委托已结算');
    const def = genLocalOrders(s).filter(function(x){ return x.id === id; })[0];
    if(!def) return fail('gone', '委托已过期或不存在');
    if(def.kind === 'escort' && transportCapacity(s) < 1 && !activeVenture(s, 'transport')) return fail('requires', '需灵兽或运输队提供运力');
    const ord = storeLocalOrder(s, def, now);
    logEvent(s, '接下' + def.title + '「' + def.name + '」，约期第 ' + ord.dueAt + ' 月，接单前无罚', 'order');
    return okRes({ ok:true, msg:'接下委托「' + def.title + '」，约期第 ' + ord.dueAt + ' 月', changes:[ch('orders.accepted', 0, 1, '接单')], order:ord, months:0 });
  }
  const ord = (o.orders || []).filter(function(x){ return x.id === id; })[0];
  if(!ord) return fail('gone', '没有这张进行中的委托');
  if(ord.status !== 'accepted') return fail('settled', '此委托已结算，不重复结算');
  if(choiceId === 'deliver'){
    if(ord.kind === 'escort') return fail('not_deliverable', '押运委托按期自动抵达结算');
    const r = deliverLocalOrder(s, ord);
    return r;
  }
  const blk = orderBlockedFor(s, ord);
  if(choiceId === 'extend'){
    const fee = blk.blocked ? 0 : 15;
    if(fee > stonesOf(s)) return fail('no_money', '延期手续费不足（需 ' + fee + '），不举债');
    const before = stonesOf(s);
    if(fee > 0){ addMoney(s, -fee); book(s, 'upkeep', -fee, '委托延期手续费', 'order:' + ord.id); }
    const months = Math.max(1, Math.round(num(ctx.months, 2)));
    ord.dueAt = Math.max(num(ord.dueAt, now), now) + months;
    if(ord.kind === 'escort') ord.arriveAt = ord.dueAt;
    ord.extended = num(ord.extended, 0) + 1;
    ord.blockedSince = 0;
    logEvent(s, '委托「' + ord.title + '」延期至第 ' + ord.dueAt + ' 月，手续费 ' + fee + (blk.blocked ? '（受阻在外，免收）' : ''), 'order');
    return okRes({ ok:true, msg:'委托已延期至第 ' + ord.dueAt + ' 月，手续费 ' + fee + (blk.blocked ? '（责任在外，免收）' : ''), changes:[moneyChange(s, before, '延期手续费'), ch('order.' + ord.id + '.dueAt', Math.max(num(ord.dueAt, now) - months, 0), ord.dueAt, '延期')], fee:fee, responsibility:blk.blocked ? 'external' : 'self', dueAt:ord.dueAt });
  }
  if(choiceId === 'reroute'){
    if(ord.kind !== 'escort') return fail('not_supported', '只有押运委托可改道');
    const to = ctx.to || '';
    if(!I.WORLD_BY_ID[to] || to === ord.to) return fail('bad_dest', '改道目的界不明确');
    const rs = routeOpen(s, ord.from || homeWorld(s), to);
    if(!rs.open) return fail(rs.code || 'route_closed', '改道后商路仍不通：' + (rs.reason || ''));
    const fee = blk.blocked ? 0 : 20;
    if(fee > stonesOf(s)) return fail('no_money', '改道费不足（需 ' + fee + '），不举债');
    const before = stonesOf(s);
    if(fee > 0){ addMoney(s, -fee); book(s, 'freight', -fee, '委托改道费', 'order:' + ord.id); }
    const oldTo = ord.to;
    ord.to = to; ord.worldId = to;
    ord.dueAt = Math.max(num(ord.dueAt, now), now) + 1;
    ord.arriveAt = ord.dueAt;
    logEvent(s, '押运委托改道至' + worldName(to) + '，新期限第 ' + ord.dueAt + ' 月', 'order');
    return okRes({ ok:true, msg:'押运委托改道至' + worldName(to) + '，新期限第 ' + ord.dueAt + ' 月', changes:[moneyChange(s, before, '改道费'), ch('order.' + ord.id + '.to', oldTo, to, '改道')], fee:fee, responsibility:blk.blocked ? 'external' : 'self', dueAt:ord.dueAt });
  }
  if(choiceId === 'cancel'){
    let penalty = 0;
    if(!blk.blocked){
      const rawPen = Math.max(0, Math.round(num(ord.penalty, 0)));
      penalty = Math.min(stonesOf(s), rawPen);
    }
    const before = stonesOf(s);
    if(penalty > 0){ addMoney(s, -penalty); book(s, 'damage', -penalty, '退订委托违约金「' + ord.title + '」', 'order:' + ord.id); }
    ord.status = 'cancelled'; ord.cancelledAt = now; ord.penaltyPaid = penalty; ord.cancelReason = blk.blocked ? (blk.reason || '商路受阻') : '主动退订';
    logEvent(s, '退订委托「' + ord.title + '」，违约金 ' + penalty + (blk.blocked ? '（受阻责任在外，免罚）' : ''), 'order');
    return okRes({ ok:true, msg:'已退订，违约金 ' + penalty + ' 石' + (blk.blocked ? '（责任在外，免罚）' : ''), changes:[moneyChange(s, before, '退订违约金')], penalty:penalty, responsibility:blk.blocked ? 'external' : 'self' });
  }
  return fail('unknown_action', '没有这种委托动作');
}
function actMarket(s, id, choiceId, ctx){
  ctx = ctx || {};
  const e = E();
  if(!e) return fail('no_economy', '经济系统尚未就绪');
  if(choiceId === 'accept'){
    const before = stonesOf(s);
    const r = e.acceptOrder(s, id);
    if(!r.ok) return fail(r.code || 'accept_failed', r.msg || '接单失败');
    logEvent(s, '接下诸天长单：' + (r.msg || id), 'order');
    return okRes({ ok:true, msg:r.msg, changes:[ch('orders.market', 0, 1, '接单')], contract:r.contract, terms:r.terms });
  }
  const econ = s.v10Economy;
  const c = ((econ && econ.contracts) || []).filter(function(x){ return x.kind === 'order' && (x.id === id || x.orderId === id); })[0];
  if(!c) return fail('gone', '没有这张进行中的诸天长单');
  const before = stonesOf(s);
  if(choiceId === 'deliver'){
    const r = e.deliverOrder(s, c);
    if(!r.ok) return fail(r.code || 'deliver_failed', r.msg || '交付失败');
    logEvent(s, '交付诸天长单，得 ' + r.pay + ' 石', 'order');
    return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '交付长单')], pay:r.pay });
  }
  if(choiceId === 'extend' || choiceId === 'cancel' || choiceId === 'reroute'){
    const r = e.renegotiateOrder(s, c.id, choiceId, ctx);
    if(!r.ok) return fail(r.code || 'renegotiate_failed', r.msg || '协商失败');
    logEvent(s, '长单协商：' + (r.msg || ''), 'order');
    return okRes({ ok:true, msg:r.msg, changes:[moneyChange(s, before, '长单协商')], fee:r.fee, penalty:r.penalty, responsibility:r.responsibility, dueAt:r.dueAt });
  }
  return fail('unknown_action', '没有这种长单动作');
}
function actDispute(s, id, choiceId, ctx){
  ctx = ctx || {};
  const o = ensure(s);
  const d = (o.disputes || []).filter(function(x){ return x.id === id; })[0];
  if(!d) return fail('gone', '争端不存在');
  if(d.status !== 'open') return fail('settled', '争端已处理');
  const now = nowMonth(s);
  if(choiceId === 'ignore'){
    d.status = 'ignored'; d.resolvedAt = now; d.resolvedBy = 'ignore';
    logEvent(s, '搁置了与' + d.party + '的争端，未扣钱、未处罚', 'dispute');
    return okRes({ ok:true, msg:'已搁置争端，不扣钱、不处罚', changes:[ch('dispute.' + id + '.status', 'open', 'ignored', '搁置')] });
  }
  if(choiceId === 'gift'){
    const cost = Math.max(1, Math.round(num(d.giftCost, 40)));
    if(stonesOf(s) < cost) return fail('no_money', '灵石不足（需 ' + cost + '），不举债');
    const before = stonesOf(s);
    addMoney(s, -cost);
    book(s, 'upkeep', -cost, '赠礼化解「' + d.title + '」', 'dispute:' + id);
    d.status = 'resolved'; d.resolvedAt = now; d.resolvedBy = 'gift';
    o.stats.disputesResolved += 1;
    o.stats.gifted += cost;
    makeFact(s, 'economy.gifted', d.worldId, ['player', d.worldId], { worldId:d.worldId, party:d.party, amount:cost, purpose:'dispute', disputeId:id }, 'o08_gift_' + id);
    logEvent(s, '向' + d.party + '赠礼 ' + cost + ' 石，化解争端', 'dispute');
    return okRes({ ok:true, msg:'赠礼 ' + cost + ' 石，争端化解', changes:[moneyChange(s, before, '赠礼')], cost:cost });
  }
  if(choiceId === 'trade'){
    const econ = s.v10Economy;
    const cargo = (econ && econ.cargo) || {};
    const gid = d.tradeGood;
    const need = Math.max(1, Math.round(num(d.tradeQty, 2)));
    const have = Math.max(0, Math.round(num(cargo[gid], 0)));
    const changes = [];
    if(have >= need){
      const beforeCargo = have;
      cargo[gid] = have - need;
      if(cargo[gid] <= 0) delete cargo[gid];
      changes.push(ch('cargo.' + gid, beforeCargo, num(cargo[gid], 0), '贸易化解交付'));
      d.tradeMode = 'goods';
    } else {
      let used = false;
      if(bagCount(s, 'p01') >= 2){ const b = bagCount(s, 'p01'); takeBag(s, 'p01', 2); changes.push(ch('bag.p01', b, bagCount(s, 'p01'), '以丹药代货')); used = true; }
      else {
        let left = 2; const matIds = I.MATS.filter(function(m){ return m.tier === 1; }).map(function(m){ return m.id; });
        const plan = [];
        for(let i = 0; i < matIds.length && left > 0; i++){
          const take = Math.min(bagCount(s, matIds[i]), left);
          if(take > 0){ plan.push({ id:matIds[i], n:take }); left -= take; }
        }
        if(left > 0) return fail('no_goods', '货舱无「' + goodName(gid) + '」且无足够丹药/一阶灵材可作贸易化解');
        plan.forEach(function(p){ const b = bagCount(s, p.id); takeBag(s, p.id, p.n); changes.push(ch('bag.' + p.id, b, bagCount(s, p.id), '以灵材代货')); });
        used = true;
      }
      if(!used) return fail('no_goods', '没有可交付的贸易物资');
      d.tradeMode = 'substitute';
    }
    d.status = 'resolved'; d.resolvedAt = now; d.resolvedBy = 'trade';
    o.stats.disputesResolved += 1;
    makeFact(s, 'economy.dispute_resolved', d.worldId, ['player', d.worldId], { worldId:d.worldId, party:d.party, disputeId:id, mode:d.tradeMode, gid:gid, qty:need }, 'o08_dispute_' + id);
    logEvent(s, '以贸易交付化解与' + d.party + '的争端（' + goodName(gid) + '×' + need + '）', 'dispute');
    return okRes({ ok:true, msg:'以贸易化解争端，未动刀兵也未罚钱', changes:changes, mode:d.tradeMode });
  }
  return fail('unknown_action', '没有这种争端处理方式');
}
function actRelief(s, wid, choiceId, ctx){
  ctx = ctx || {};
  const o = ensure(s);
  if(!I.WORLD_BY_ID[wid]) return fail('unknown_world', '没有这一界');
  const e = E();
  if(!e || typeof e.applyShock !== 'function') return fail('no_economy', '经济系统尚未就绪');
  const m = nowMonth(s);
  const changes = [];
  let kind = choiceId, detail = '';
  if(kind === 'pills'){
    const c = C();
    let pid = '';
    for(let i = 0; i < I.PILLS.length; i++){ if(bagCount(s, I.PILLS[i].id) >= 3){ pid = I.PILLS[i].id; break; } }
    if(!pid) return fail('missing', '丹药不足 3 枚');
    const before = bagCount(s, pid);
    if(c && typeof c.consumePill === 'function'){ const r = c.consumePill(s, pid, 3, 1); if(!r.ok) return fail(r.code || 'missing', r.msg || '丹药不足'); }
    else takeBag(s, pid, 3);
    changes.push(ch('bag.' + pid, before, bagCount(s, pid), '赈灾捐药'));
    detail = pillName(pid) + ' ×3';
    e.applyShock(s, wid, 'aid', { cat:'pills', qty:4, reason:'赈灾施药' });
    for(let extra = 0; extra < 2; extra++){ const wNow = (s.v10Economy.worlds || {})[wid] || {}; if(num(wNow.crisis, 0) > 0) e.applyShock(s, wid, 'aid', { cat:'pills', qty:2, reason:'续赈施药' }); }
  } else if(kind === 'herbs'){
    const matIds = I.MATS.filter(function(x){ return x.tier === 1; }).map(function(x){ return x.id; });
    let left = 3; const plan = [];
    for(let i = 0; i < matIds.length && left > 0; i++){ const take = Math.min(bagCount(s, matIds[i]), left); if(take > 0){ plan.push({ id:matIds[i], n:take }); left -= take; } }
    if(left > 0) return fail('missing', '一阶灵材不足 3 份');
    const es = ES();
    plan.forEach(function(p){
      const b = bagCount(s, p.id);
      try { if(es && typeof es.consumeMat === 'function'){ const r = es.consumeMat(s, p.id, p.n, 1); if(!r.ok) takeBag(s, p.id, p.n); } else takeBag(s, p.id, p.n); } catch(_){ takeBag(s, p.id, p.n); }
      changes.push(ch('bag.' + p.id, b, bagCount(s, p.id), '赈灾捐药草'));
    });
    detail = '药草 ×3';
    e.applyShock(s, wid, 'aid', { cat:'herb', qty:4, reason:'赈灾施药' });
    for(let extra = 0; extra < 2; extra++){ const wNow = (s.v10Economy.worlds || {})[wid] || {}; if(num(wNow.crisis, 0) > 0) e.applyShock(s, wid, 'aid', { cat:'herb', qty:2, reason:'续赈施药' }); }
  } else if(kind === 'stones'){
    const cost = 120;
    if(stonesOf(s) < cost) return fail('no_money', '灵石不足（需 ' + cost + '），不举债');
    const before = stonesOf(s);
    addMoney(s, -cost);
    book(s, 'upkeep', -cost, '救灾捐助' + worldName(wid), 'relief:' + wid);
    changes.push(moneyChange(s, before, '救灾捐助'));
    detail = '灵石 120';
    const wd = I.WORLD_BY_ID[wid];
    e.applyShock(s, wid, 'aid', { cat:(wd.consume[0] || 'food'), qty:5, reason:'灵石赈灾' });
    for(let extra = 0; extra < 2; extra++){ const wNow = (s.v10Economy.worlds || {})[wid] || {}; if(num(wNow.crisis, 0) > 0) e.applyShock(s, wid, 'aid', { cat:(wd.consume[0] || 'food'), qty:2, reason:'续赈' }); }
  } else return fail('unknown_action', '没有这种救灾方式');
  o.stats.relief += 1;
  o.relief.unshift({ at:m, worldId:wid, kind:kind, detail:detail });
  if(o.relief.length > 20) o.relief.length = 20;
  makeFact(s, 'economy.relief', wid, ['player', wid], { worldId:wid, kind:kind, detail:detail, month:m }, 'o08_relief_' + wid + '_' + m + '_' + kind);
  const wAfter = (s.v10Economy.worlds || {})[wid] || {};
  const crisisAfter = Math.max(0, Math.round(num(wAfter.crisis, 0)));
  if(crisisAfter <= 0){
    const recId = 'o08_recovered_' + wid + '_' + m;
    const f = makeFact(s, 'economy.recovered', wid, [wid], { worldId:wid, reason:'救灾后供应恢复', kind:kind, crisis:0, month:m }, recId);
    Object.keys(o.shortages || {}).forEach(function(k){
      const sk = o.shortages[k];
      if(sk && sk.worldId === wid){
        const gid = sk.gid || '';
        delete o.shortages[k];
        o.recovered[k] = { at:m, worldId:wid, gid:gid, reason:'救灾恢复' };
      }
    });
    if(f) logEvent(s, worldName(wid) + '救灾见效，危机解除，供应恢复', 'recover');
  }
  logEvent(s, '向' + worldName(wid) + '救灾捐助：' + detail, 'relief');
  return okRes({ ok:true, msg:'已向' + worldName(wid) + '捐助' + detail + '，赈济灾荒', changes:changes, crisisAfter:crisisAfter, months:0 });
}
function actGift(s, wid, choiceId, ctx){
  ctx = ctx || {};
  if(!I.WORLD_BY_ID[wid]) return fail('unknown_world', '没有这一界');
  const o = ensure(s);
  const amount = clamp(Math.round(num(ctx.amount, 30)), 1, 1000);
  if(stonesOf(s) < amount) return fail('no_money', '灵石不足（需 ' + amount + '），不举债');
  const before = stonesOf(s);
  addMoney(s, -amount);
  book(s, 'upkeep', -amount, '向' + worldName(wid) + '商会赠礼', 'gift:' + wid);
  o.stats.gifted += amount;
  const m = nowMonth(s);
  const f = makeFact(s, 'economy.gifted', wid, ['player', wid], { worldId:wid, amount:amount, item:'stones', month:m }, 'o08_gift_' + wid + '_' + m + '_' + amount);
  logEvent(s, '向' + worldName(wid) + '商会赠礼 ' + amount + ' 石', 'gift');
  return okRes({ ok:true, msg:'赠礼 ' + amount + ' 灵石，已发出 gifted 事实', changes:[moneyChange(s, before, '赠礼')], amount:amount, fact:f });
}

function act(s, id, choiceId, ctx){
  ctx = ctx || {};
  if(!isCreated(s)) return fail('not_created', '尚未开局');
  if(isDead(s)) return fail('dead', '身故之后无法经营');
  if(!id || typeof id !== 'string') return fail('bad_id', '缺少行动编号');
  const o = ensure(s);
  const prevOut = Object.keys(o.outboxIds || {});
  const parts = id.split(':');
  const prefix = parts[0];
  const cid = choiceId === undefined || choiceId === null || choiceId === '' ? '' : String(choiceId);
  let res;
  if(prefix === 'labor'){
    const jobId = parts[1] || cid;
    res = actLabor(s, jobId);
  } else if(prefix === 'learn'){
    let profId = parts[1] || cid;
    if(profId === 'prof') profId = parts[2] || cid;
    res = actLearn(s, profId);
  } else if(prefix === 'estate'){
    if(parts[1] === 'build') res = actEstateBuild(s, parts[2] || cid);
    else res = fail('unknown_action', '没有这种洞府动作');
  } else if(prefix === 'venture'){
    if(parts[1] === 'open') res = actVenture(s, parts[2] || cid, 'open', ctx);
    else {
      const action = parts[2] || cid;
      res = actVenture(s, parts[1], action, ctx);
    }
  } else if(prefix === 'shop'){
    res = actShop(s, parts.slice(1), cid, ctx);
  } else if(prefix === 'chain'){
    const action = parts[2] || cid;
    res = actChain(s, parts[1], action, ctx);
  } else if(prefix === 'order'){
    const oid = parts.slice(1).join(':');
    res = actOrder(s, oid, cid, ctx);
  } else if(prefix === 'market'){
    const mid = parts.slice(1).join(':');
    res = actMarket(s, mid, cid, ctx);
  } else if(prefix === 'dispute'){
    const did = parts.slice(1).join(':');
    res = actDispute(s, did, cid, ctx);
  } else if(prefix === 'relief'){
    const wid = parts[1] || homeWorld(s);
    res = actRelief(s, wid, parts[2] || cid || 'stones', ctx);
  } else if(prefix === 'gift'){
    const wid = parts[1] || homeWorld(s);
    res = actGift(s, wid, parts[2] || cid || 'gift', ctx);
  } else {
    res = fail('unknown_action', '未知的生计行动');
  }
  if(!res || typeof res !== 'object') res = fail('failed', '行动未完成');
  const newFacts = (o.outbox || []).filter(function(f){ return prevOut.indexOf(f.id) < 0; }).reverse();
  if(newFacts.length){
    const have = {};
    (res.facts || []).forEach(function(f){ have[f.id] = 1; });
    newFacts.forEach(function(f){ if(!have[f.id]){ res.facts = res.facts || []; res.facts.push(f); } });
  }
  res.id = id;
  res.choiceId = cid;
  return res;
}

/* ══════════ 外部事实消费（幂等） ══════════ */
function consume(s, fact){
  if(!isCreated(s)) return { ok:false, reason:'not_created', handled:false, changes:[], facts:[] };
  if(!fact || typeof fact !== 'object' || !fact.id) return { ok:false, reason:'bad_fact', handled:false, changes:[], facts:[] };
  const type = String(fact.type || '');
  const supported = [
    'route.closed', 'route.closed.external', 'route.opened', 'route.open',
    'world.blockade', 'policy.blockade', 'policy.embargo', 'world.embargo',
    'world.reopen', 'policy.reopen', 'policy.unblockade',
    'world.disaster', 'world.harvest', 'world.boom', 'world.war', 'world.repair', 'world.aid', 'world.tariff', 'policy.tariff',
    'faction.conflict', 'world.dispute', 'policy.dispute',
    'economy.recovered', 'economy.delivered', 'economy.crafted', 'economy.shortage'
  ];
  if(supported.indexOf(type) < 0) return { ok:true, handled:false, changes:[], facts:[], reason:'ignored', type:type };
  const o = ensure(s);
  const fid = String(fact.id);
  if(o.inboxIds[fid]) return { ok:true, duplicate:true, handled:false, changes:[], facts:[], reason:'duplicate' };
  o.inboxIds[fid] = nowMonth(s);
  if(o.inbox.length > 80){ o.inbox.length = 80; }
  o.inbox.unshift({ id:fid, type:String(fact.type || ''), month:num(fact.month, nowMonth(s)), worldId:fact.worldId || '', data:fact.data || {} });
  if(o.inbox.length > 80) o.inbox.length = 80;
  const keys = Object.keys(o.inboxIds);
  if(keys.length > 200) keys.slice(0, keys.length - 200).forEach(function(k){ delete o.inboxIds[k]; });
  const data = (fact.data && typeof fact.data === 'object') ? fact.data : {};
  const wid = fact.worldId || data.worldId || data.wid || homeWorld(s);
  const e = E();
  const changes = [];
  let handled = false;
  try {
    if(type === 'route.closed' || type === 'route.closed.external'){
      if(e && typeof e.setRoute === 'function' && data.from && data.to){
        const r = e.setRoute(s, data.from, data.to, 'closed', { reason:data.reason || '商路封闭', until:data.until || (nowMonth(s) + Math.max(1, num(data.months, 2))), source:'external' });
        if(r && r.ok){ handled = true; changes.push(ch('route.' + r.key, 'open', 'closed', data.reason || '商路封闭')); logEvent(s, '收到封路事实：' + worldName(data.from) + '↔' + worldName(data.to) + '（' + (data.reason || '') + '）', 'route'); }
      }
    } else if(type === 'route.opened' || type === 'route.open'){
      if(e && typeof e.setRoute === 'function' && data.from && data.to){
        const r = e.setRoute(s, data.from, data.to, 'open', { source:'external' });
        if(r && r.ok){ handled = true; changes.push(ch('route.' + r.key, 'closed', 'open', '通路恢复')); logEvent(s, '收到通路恢复事实：' + worldName(data.from) + '↔' + worldName(data.to), 'route'); }
      }
    } else if(type === 'world.blockade' || type === 'policy.blockade' || type === 'policy.embargo' || type === 'world.embargo'){
      if(e && typeof e.applyShock === 'function'){
        const r = e.applyShock(s, wid, 'blockade', { reason:data.reason || '封关', months:num(data.months, 3), until:data.until, cat:data.cat });
        if(r && r.ok){ handled = true; changes.push(ch('world.' + wid + '.blockade', 0, 1, data.reason || '封关')); logEvent(s, worldName(wid) + '封关事实已生效，可延期/改道/退订', 'route'); }
      }
    } else if(type === 'world.reopen' || type === 'policy.reopen' || type === 'policy.unblockade'){
      if(e && typeof e.applyShock === 'function'){
        const r = e.applyShock(s, wid, 'reopen', { reason:data.reason || '解封' });
        if(r && r.ok){ handled = true; changes.push(ch('world.' + wid + '.blockade', 1, 0, data.reason || '解封')); logEvent(s, worldName(wid) + '解封，商路重开', 'route'); }
      }
    } else if(type === 'world.disaster' || type === 'world.harvest' || type === 'world.boom' || type === 'world.war' || type === 'world.repair' || type === 'world.aid' || type === 'world.tariff' || type === 'policy.tariff'){
      if(e && typeof e.applyShock === 'function'){
        const map = { 'world.disaster':'disaster', 'world.harvest':'harvest', 'world.boom':'boom', 'world.war':'war', 'world.repair':'repair', 'world.aid':'aid', 'world.tariff':'tariff', 'policy.tariff':'tariff' };
        const shock = map[type];
        const r = e.applyShock(s, wid, shock, { cat:data.cat, months:num(data.months, 3), until:data.until, reason:data.reason || data.cause || '', severity:data.severity, rate:data.rate, qty:data.qty });
        if(r && r.ok){ handled = true; changes.push(ch('world.' + wid + '.' + shock, 0, 1, data.reason || shock)); logEvent(s, worldName(wid) + '收到' + shock + '冲击：' + (data.reason || ''), 'event'); }
      }
    } else if(type === 'faction.conflict' || type === 'world.dispute' || type === 'policy.dispute'){
      const wd = I.WORLD_BY_ID[wid] || { name:wid };
      const goods = I.GOODS.filter(function(g){ return g.tier <= 3; });
      const g = data.gid && I.GOOD_BY_ID[data.gid] ? I.GOOD_BY_ID[data.gid] : (goods[Math.floor(rnd(seedOf(s) + '|inbox|' + fid, 'g') * goods.length) % goods.length] || I.GOODS[0]);
      const did = 'dsp_in_' + fid.slice(-12);
      if(!o.disputes.some(function(x){ return x.id === did; })){
        o.disputes.unshift({ id:did, worldId:wid, party:data.party || (wd.name + '商会'), title:data.title || ('贸易争端 · ' + wd.name), cause:data.cause || '外部势力交涉', desc:data.desc || (wd.name + '商会就贸易份额提出交涉，可用贸易交付、赠礼或搁置化解。'), status:'open', openedAt:nowMonth(s), giftCost:35 + Math.floor(rnd(seedOf(s) + '|gc|' + fid, 'c') * 40), tradeGood:g.id, tradeQty:2, resolvedAt:0, resolvedBy:'', source:'inbox' });
        if(o.disputes.length > 12) o.disputes.length = 12;
      }
      handled = true; changes.push(ch('disputes.open', 0, 1, '外部争端')); logEvent(s, wd.name + '外部争端已入册（可贸易/赠礼/搁置）', 'dispute');
    } else if(type === 'economy.recovered' && data.gid){
      const key = watchKey(wid, data.gid);
      if(o.shortages[key]){ delete o.shortages[key]; o.recovered[key] = { at:nowMonth(s), worldId:wid, gid:data.gid, reason:data.reason || '外部通报恢复' }; changes.push(ch('shortage.' + key, 'short', 'recovered', data.reason || '')); }
      handled = true;
    } else if(type === 'economy.delivered' || type === 'economy.crafted' || type === 'economy.shortage'){
      handled = true;
      logEvent(s, '收到经济事实：' + type + (data.name ? '「' + data.name + '」' : ''), 'fact');
    }
  } catch(_){ void 0; }
  if(!handled) logEvent(s, '收到未识别事实：' + type, 'fact');
  return { ok:true, handled:handled, changes:changes, facts:[], type:type };
}

/* ══════════ 面板 ══════════ */
function moneyText(n){ return String(Math.round(num(n, 0))); }
function renderMarket(v){
  return v.market.map(function(w){
    const ev = w.event ? ' · ' + esc(w.event.cause) + '（至第 ' + w.event.until + ' 月）' : '';
    const flags = (w.blockade ? ' · 封关中' : '') + (w.war ? ' · 战乱' + w.war : '') + (w.crisis ? ' · 灾荒' + w.crisis : '');
    const rows = w.quotes.map(function(q){
      return '<div class="o08-row"><b>' + esc(q.name) + '</b><span>买 ' + q.buy + ' / 卖 ' + q.sell + ' · 库存 ' + q.stock + ' / 需求 ' + q.demand +
        (q.cause ? ' · ' + esc(q.cause) : '') + (q.recent && q.recent[0] ? ' <em class="o08-note">' + esc(q.recent[0].text || q.recent[0].cause || '') + '</em>' : '') + '</span></div>';
    }).join('');
    return '<div class="o08-card"><div class="o08-card-head"><b>' + esc(w.name) + '</b><span>人口 ' + w.pop + esc(ev) + flags + '</span></div>' + rows + '</div>';
  }).join('');
}
function renderStock(v){
  const inv = v.inventory;
  const mats = inv.mats.map(function(m){ return '<div class="o08-row"><b>' + esc(m.name) + '</b><span>' + m.count + ' 份 · ' + m.tier + ' 阶 · 约 ' + m.price + ' 石</span></div>'; }).join('');
  const pills = inv.pills.map(function(p){ return '<div class="o08-row"><b>' + esc(p.name) + '</b><span>' + p.count + ' 枚 · ' + p.grade + ' 品丹方 · 约 ' + p.price + ' 石</span></div>'; }).join('');
  const goods = inv.goods.map(function(g){ return '<div class="o08-row"><b>' + esc(g.name) + '</b><span>' + g.count + ' 件 · 基价 ' + g.base + '</span></div>'; }).join('');
  return '<div class="o08-card"><div class="o08-card-head"><b>灵材与药草</b><span>' + inv.mats.length + ' 种</span></div>' + (mats || '<div class="v8-empty">尚无灵材，可种灵田、挖矿或买矿石熔炼。</div>') + '</div>' +
    '<div class="o08-card"><div class="o08-card-head"><b>丹药</b><span>' + inv.pills.length + ' 种</span></div>' + (pills || '<div class="v8-empty">尚无丹药，可开炉炼丹或委托代工。</div>') + '</div>' +
    '<div class="o08-card"><div class="o08-card-head"><b>货舱商品</b><span>运力 ' + inv.transportCapacity + ' · 货舱加成 +' + inv.cargoBonus + '</span></div>' + (goods || '<div class="v8-empty">货舱空空。</div>') + '</div>';
}
function renderOrders(v, s){
  const rows = v.orders.map(function(o){
    const st = o.status === 'open' ? '待接' : o.status === 'accepted' ? '进行中' : o.status === 'delivered' ? '已交付' : o.status === 'failed' ? '失败' : o.status === 'cancelled' ? '已退订' : o.status;
    const btns = [];
    if(o.status === 'open'){
      if(o.source === 'market') btns.push('<button type="button" class="v8-btn primary o08-btn" data-o08="market:' + esc(o.id) + '" data-o08-choice="accept">接单</button>');
      else btns.push('<button type="button" class="v8-btn primary o08-btn" data-o08="order:' + esc(o.id) + '" data-o08-choice="accept">接单</button>');
    } else if(o.status === 'accepted'){
      if(o.source === 'market'){
        btns.push('<button type="button" class="v8-btn primary o08-btn" data-o08="market:' + esc(o.id) + '" data-o08-choice="deliver">交付</button>');
        btns.push('<button type="button" class="v8-btn o08-btn" data-o08="market:' + esc(o.id) + '" data-o08-choice="extend">延期</button>');
        btns.push('<button type="button" class="v8-btn o08-btn" data-o08="market:' + esc(o.id) + '" data-o08-choice="cancel">退订</button>');
      } else {
        if(o.kind !== 'escort') btns.push('<button type="button" class="v8-btn primary o08-btn" data-o08="order:' + esc(o.id) + '" data-o08-choice="deliver">交付</button>');
        btns.push('<button type="button" class="v8-btn o08-btn" data-o08="order:' + esc(o.id) + '" data-o08-choice="extend">延期</button>');
        btns.push('<button type="button" class="v8-btn o08-btn" data-o08="order:' + esc(o.id) + '" data-o08-choice="cancel">退订</button>');
      }
    }
    return '<div class="o08-card"><div class="o08-card-head"><b>' + esc(o.title || '订单') + ' · ' + esc(o.name || '') + '</b><span class="o08-badge">' + esc(st) + '</span></div>' +
      '<div class="v8-note">' + esc(o.where || '') + ' · 数量 ' + esc(o.qty || 1) + ' · 酬金 ' + moneyText(o.reward) + ' 石' + (o.dueAt ? ' · 期限第 ' + o.dueAt + ' 月' : '') + (o.minPower ? ' · 威力≥' + o.minPower : '') + (o.minQuality ? ' · 品相≥' + o.minQuality : '') + '</div>' +
      (o.desc ? '<div class="v8-note">' + esc(o.desc) + '</div>' : '') +
      (btns.length ? '<div class="o08-actions">' + btns.join('') + '</div>' : '') + '</div>';
  }).join('');
  return (rows || '<div class="v8-empty">暂无委托。</div>');
}
function renderVenture(v, s){
  const jobs = v.livelihood.jobs.map(function(j){
    return '<button type="button" class="v8-chip o08-chip" data-o08="labor:' + esc(j.id) + '" data-o08-choice="work">短工·' + esc(j.name) + '（' + j.pay[0] + '–' + j.pay[1] + ' 石）</button>';
  }).join('');
  const profs = v.professions.length ? v.professions.map(function(p){ return esc(p.name); }).join('、') : '尚未拜师';
  const learn = v.professions.length ? '' : '<div class="o08-actions">' + ['alch','herb','forge','beast','trade'].map(function(id){
    return '<button type="button" class="v8-chip o08-chip" data-o08="learn:prof" data-o08-choice="' + id + '">免费拜师·' + esc(profName(id)) + '</button>';
  }).join('') + '</div>';
  const ventures = v.ventures.map(function(x){
    if(!x.owned) return '<div class="o08-row"><b>' + esc(x.name) + '</b><span>' + esc(x.desc) + ' · 投入 ' + x.cost + ' 石 · 月维护 ' + x.upkeep +
      ' <button type="button" class="v8-inline-btn" data-o08="venture:open" data-o08-choice="' + esc(x.id) + '">开张</button></span></div>';
    const btns = [];
    btns.push('<button type="button" class="v8-inline-btn" data-o08="venture:' + esc(x.id) + '" data-o08-choice="' + (x.paused ? 'resume' : 'pause') + '">' + (x.paused ? '恢复' : '暂停') + '</button>');
    btns.push('<button type="button" class="v8-inline-btn" data-o08="venture:' + esc(x.id) + '" data-o08-choice="hire">雇人</button>');
    if(x.hired.length) btns.push('<button type="button" class="v8-inline-btn" data-o08="venture:' + esc(x.id) + '" data-o08-choice="fire">遣散</button>');
    if(x.partners.length < 2) btns.push('<button type="button" class="v8-inline-btn" data-o08="venture:' + esc(x.id) + '" data-o08-choice="partner">合伙</button>');
    if(x.id === 'workshop'){
      btns.push('<button type="button" class="v8-inline-btn" data-o08="venture:' + esc(x.id) + '" data-o08-choice="autocraft">' + (x.autoRecipe ? '停自动' : '自动炼丹') + '</button>');
      btns.push('<button type="button" class="v8-inline-btn" data-o08="venture:' + esc(x.id) + '" data-o08-choice="commission">委托代工</button>');
    }
    btns.push('<button type="button" class="v8-inline-btn" data-o08="venture:' + esc(x.id) + '" data-o08-choice="liquidate">清算</button>');
    return '<div class="o08-row' + (x.paused ? ' o08-paused' : '') + '"><b>' + esc(x.name) + ' Lv.' + x.lv + (x.paused ? ' · 已暂停' : '') + '</b><span>月维护 ' + x.upkeepNow + ' · 合伙人 ' + x.partners.length + ' · 伙计 ' + x.hired.length + (x.autoRecipe ? ' · 自动炼丹中' : '') +
      (x.arrears ? ' · <em class="o08-warn">欠维护 ' + x.arrears + ' 月（未扣光、未举债）</em>' : '') +
      '<span class="o08-actions">' + btns.join('') + '</span></span></div>';
  }).join('');
  const shops = v.shops.map(function(sp){
    return '<div class="o08-row' + (sp.paused ? ' o08-paused' : '') + '"><b>' + esc(sp.name) + '（' + esc(sp.where) + '）</b><span>Lv.' + sp.level + ' · 铺货 ' + sp.stockCount + ' 件 · 月入 ' + sp.income +
      ' <button type="button" class="v8-inline-btn" data-o08="shop:' + esc(sp.id) + '" data-o08-choice="' + (sp.paused ? 'resume' : 'pause') + '">' + (sp.paused ? '恢复' : '暂停') + '</button>' +
      '<button type="button" class="v8-inline-btn" data-o08="shop:' + esc(sp.id) + '" data-o08-choice="restock">进货</button>' +
      '<button type="button" class="v8-inline-btn" data-o08="shop:' + esc(sp.id) + '" data-o08-choice="liquidate">清算</button></span></div>';
  }).join('');
  const chains = v.chains.map(function(c){
    let btns = '';
    if(c.id === 'herb_pill'){
      btns = '<button type="button" class="v8-chip o08-chip" data-o08="chain:herb_pill" data-o08-choice="plant">种灵植</button>' +
        '<button type="button" class="v8-chip o08-chip" data-o08="chain:herb_pill" data-o08-choice="harvest">收灵植</button>' +
        '<button type="button" class="v8-chip o08-chip" data-o08="chain:herb_pill" data-o08-choice="brew1">炼丹×1</button>' +
        '<button type="button" class="v8-chip o08-chip" data-o08="chain:herb_pill" data-o08-choice="brew3">批量×3</button>';
    } else if(c.id === 'ore_forge'){
      btns = '<button type="button" class="v8-chip o08-chip" data-o08="chain:ore_forge" data-o08-choice="smelt">熔炼矿石</button>' +
        '<button type="button" class="v8-chip o08-chip" data-o08="chain:ore_forge" data-o08-choice="forge">开炉炼器</button>' +
        '<button type="button" class="v8-chip o08-chip" data-o08="chain:ore_forge" data-o08-choice="salvage">回收残料</button>';
    } else if(c.id === 'beast_caravan'){
      btns = '<button type="button" class="v8-chip o08-chip" data-o08="chain:beast_caravan" data-o08-choice="collect">收灵兽产出</button>' +
        '<button type="button" class="v8-chip o08-chip" data-o08="chain:beast_caravan" data-o08-choice="escort">接押运</button>' +
        '<button type="button" class="v8-chip o08-chip" data-o08="chain:beast_caravan" data-o08-choice="ship">发商队</button>';
    }
    return '<div class="o08-card"><div class="o08-card-head"><b>' + esc(c.name) + '</b><span>' + (c.facility ? '设施 Lv.' + c.facilityLv : '') + '</span></div>' +
      '<div class="v8-note">' + esc(c.desc) + '</div><div class="o08-actions">' + btns + '</div></div>';
  }).join('');
  const disputes = v.disputes.map(function(d){
    return '<div class="o08-card"><div class="o08-card-head"><b>' + esc(d.title) + '</b><span>' + esc(d.party) + '</span></div><div class="v8-note">' + esc(d.desc) + '</div><div class="o08-actions">' +
      '<button type="button" class="v8-btn o08-btn" data-o08="dispute:' + esc(d.id) + '" data-o08-choice="trade">贸易化解</button>' +
      '<button type="button" class="v8-btn o08-btn" data-o08="dispute:' + esc(d.id) + '" data-o08-choice="gift">赠礼 ' + d.giftCost + ' 石</button>' +
      '<button type="button" class="v8-btn o08-btn" data-o08="dispute:' + esc(d.id) + '" data-o08-choice="ignore">搁置</button></div></div>';
  }).join('');
  const reliefW = {};
  v.shortages.forEach(function(x){ reliefW[x.worldId] = true; });
  v.market.forEach(function(w){ if(w.crisis > 0 || w.blockade > 0) reliefW[w.id] = true; });
  const reliefs = Object.keys(reliefW).map(function(wid){
    return '<div class="o08-row"><b>救灾 · ' + esc(worldName(wid)) + '</b><span>' +
      '<button type="button" class="v8-inline-btn" data-o08="relief:' + esc(wid) + '" data-o08-choice="pills">捐丹药</button>' +
      '<button type="button" class="v8-inline-btn" data-o08="relief:' + esc(wid) + '" data-o08-choice="herbs">捐药草</button>' +
      '<button type="button" class="v8-inline-btn" data-o08="relief:' + esc(wid) + '" data-o08-choice="stones">捐 120 石</button></span></div>';
  }).join('');
  const gift = '<div class="o08-row"><b>赠礼 · ' + esc(v.homeWorldName) + '商会</b><span><button type="button" class="v8-inline-btn" data-o08="gift:' + esc(v.homeWorld) + '" data-o08-choice="gift">赠礼 30 石</button></span></div>';
  return '<div class="o08-card"><div class="o08-card-head"><b>凡人生计 · 短工起步</b><span>本月' + (v.livelihood.canWork ? '可做工' : '已做工') + ' · 累计 ' + v.livelihood.monthsWorked + ' 月 / ' + v.livelihood.earnings + ' 石</span></div>' +
    '<div class="v8-note">零资产也能从短工起步：每月做一次，报酬按界域人口与难度结算，同月不重复发钱。已拜职业：' + esc(profs) + '</div>' +
    '<div class="o08-actions">' + jobs + '</div>' + learn + '</div>' +
    '<div class="o08-card"><div class="o08-card-head"><b>长期生计</b><span>可合伙 / 雇人 / 委托 / 暂停 / 清算 / 重开</span></div>' + ventures + '</div>' +
    '<div class="o08-card"><div class="o08-card-head"><b>小店</b><span>按本界真实库存进货</span></div>' +
    (shops || '<div class="v8-empty">尚未开店。</div>') +
    '<div class="o08-actions">' + I.SHOPS.slice(0, 6).map(function(d){ return '<button type="button" class="v8-chip o08-chip" data-o08="shop:open" data-o08-choice="' + esc(d.id) + '">开' + esc(d.name) + '（' + d.cost + ' 石）</button>'; }).join('') + '</div></div>' +
    '<div class="o08-card"><div class="o08-card-head"><b>产业链</b><span>灵田→药铺 / 矿石→法器 / 灵兽→运力</span></div>' + chains + '</div>' +
    (disputes ? '<div class="o08-card"><div class="o08-card-head"><b>贸易争端</b><span>可贸易化解 / 赠礼 / 搁置</span></div>' + disputes + '</div>' : '') +
    (reliefs ? '<div class="o08-card"><div class="o08-card-head"><b>救灾</b><span>捐药 / 药草 / 灵石</span></div>' + reliefs + '</div>' : '') +
    '<div class="o08-card"><div class="o08-card-head"><b>赠礼</b><span>发出 gifted 事实</span></div>' + gift + '</div>';
}
function renderBooks(v){
  const b = v.books || {};
  const inc = Object.keys(b.income || {}).map(function(k){ return '<div class="o08-row"><b>' + esc(k) + '</b><span>+' + moneyText(b.income[k]) + ' 石</span></div>'; }).join('');
  const exp = Object.keys(b.expense || {}).map(function(k){ return '<div class="o08-row"><b>' + esc(k) + '</b><span>-' + moneyText(b.expense[k]) + ' 石</span></div>'; }).join('');
  const ent = (b.entries || []).slice(0, 18).map(function(x){ return '<div class="o08-row"><b>' + esc(x.text || x.cat) + '</b><span>' + (x.amount > 0 ? '+' : '') + moneyText(x.amount) + ' 石 · 第 ' + x.at + ' 月</span></div>'; }).join('');
  return '<div class="o08-card"><div class="o08-card-head"><b>收支分类</b><span>利润 ' + moneyText(b.profit) + ' 石</span></div>' +
    '<div class="v8-note">' + esc(b.profitNote || '利润 = 经营收入 − 全部支出（不含合伙注资）') + '</div>' +
    '<div class="o08-row"><b>总收入</b><span>+' + moneyText(b.totalIn) + ' 石（其中注资 ' + moneyText(b.invest) + '）</span></div>' +
    '<div class="o08-row"><b>总支出</b><span>-' + moneyText(b.totalOut) + ' 石</span></div>' + (inc || '') + (exp || '') + '</div>' +
    '<div class="o08-card"><div class="o08-card-head"><b>最近流水</b><span>货款 / 运费 / 税费 / 维护 / 损坏 / 利润</span></div>' + (ent || '<div class="v8-empty">尚无流水。</div>') + '</div>';
}
function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return '';
  const v = view(s);
  const tabs = TABS.map(function(t){ return '<button type="button" class="v8-chip o08-tab' + (UI.tab === t[0] ? ' on' : '') + '" data-o08-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
  let body = '';
  if(UI.tab === 'market') body = renderMarket(v);
  else if(UI.tab === 'stock') body = renderStock(v);
  else if(UI.tab === 'orders') body = renderOrders(v, s);
  else if(UI.tab === 'venture') body = renderVenture(v, s);
  else body = renderBooks(v);
  const recent = v.log.slice(0, 5).map(function(l){ return '<div class="o08-row"><b>' + esc(l.text) + '</b><span>第 ' + l.at + ' 月</span></div>'; }).join('');
  return '<section id="open08Panel" class="v8-panel o08-panel" data-v10panel="open08">' +
    '<div class="o08-card"><div class="o08-card-head"><b>诸天生计 · 行情与产业</b><span>第 ' + v.month + ' 月 · 灵石 ' + v.stones + ' · 所在 ' + esc(v.homeWorldName) + '</span></div>' +
    '<div class="o08-tabs">' + tabs + '</div></div>' + body +
    (recent ? '<div class="o08-card"><div class="o08-card-head"><b>近况</b><span>最近 ' + v.log.length + ' 条</span></div>' + recent + '</div>' : '') +
    '</section>';
}
function refreshOpen(s){
  const body = document.querySelector('#modalRoot .modal-body[data-v10panel="open08"]');
  if(!body) return;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
}
function openPanel(){
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>诸天生计 · 行情与凡人生计</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="open08">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起生计</button></div>', false);
  return true;
}
function advanceMonths(months, reason){
  if(!months) return;
  try {
    if(window.V3 && typeof window.V3.advanceWorldTime === 'function') window.V3.advanceWorldTime(months, reason || '生计推进', { deferSave:true, checkLifespan:false });
    else if(typeof window.advanceWorldTime === 'function') window.advanceWorldTime(months, reason || '生计推进');
  } catch(_){ void 0; }
}
function handleClick(ev){
  const target = ev.target && ev.target.closest ? ev.target.closest('[data-o08-tab],[data-o08]') : null;
  if(!target || target.disabled) return;
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const tab = target.getAttribute('data-o08-tab');
  if(tab){
    if(['market','stock','orders','venture','books'].indexOf(tab) >= 0) UI.tab = tab;
    refreshOpen(s);
    return;
  }
  const id = target.getAttribute('data-o08');
  const choice = target.getAttribute('data-o08-choice') || '';
  let res = null;
  try { res = act(s, id, choice, {}); } catch(_){ res = { ok:false, msg:'行动失败' }; }
  if(res && res.ok && res.months > 0) advanceMonths(res.months, '生计·' + id);
  if(res && res.msg && typeof window.toast === 'function'){ try { window.toast(res.msg); } catch(_){ void 0; } }
  try { if(window.saveState) window.saveState(); } catch(_){ void 0; }
  refreshOpen(s);
  try { if(window.__v6AfterAction) window.__v6AfterAction(); } catch(_){ void 0; }
}
function boot(){
  document.addEventListener('click', handleClick, true);
  try { const W = window.V9Wire; if(W && W.modules && W.modules.indexOf && W.modules.indexOf('Open08Economy') < 0) W.modules.push('Open08Economy'); } catch(_){ void 0; }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.CYOpen = window.CYOpen || {};
window.CYOpen.economy = {
  version:VERSION, domain:'economy',
  ensure, tick, visible:function(s){ return isCreated(s) && !isDead(s); },
  view, offers, act, consume, facts, panelHtml, openPanel,
  onCrafted, onShipSettled, onOrderSettled, shipMods, cargoBonus, extraWealth,
  transportCapacity, jobPay, genLocalOrders,
  setTab:function(t){ if(['market','stock','orders','venture','books'].indexOf(t) >= 0) UI.tab = t; return UI.tab; },
  _debug:{ scanShortages, monthVentures, monthOrders }
};
})();
