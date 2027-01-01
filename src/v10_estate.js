/* 尘缘问道 V10.0 · V10Estate —— 洞府经营 · 田园修仙 */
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

const API = {
  money:function(s){ return Math.max(0, Math.round(num(s.stones, 0))); },
  addMoney:function(s, n){ s.stones = Math.max(0, Math.round(num(s.stones, 0) + num(n, 0))); return s.stones; },
  bag:function(s, k){ return Math.max(0, Math.round(num((s.bag || {})[k], 0))); },
  addBag:function(s, k, n){ const q = Math.round(num(n, 0)); if(!q) return 0; s.bag = s.bag || {}; s.bag[k] = Math.max(0, Math.round(num(s.bag[k], 0) + q)); return s.bag[k]; },
  takeBag:function(s, k, n){ n = Math.max(0, Math.round(num(n, 0))); if(!n) return true; if(API.bag(s, k) < n) return false; s.bag[k] = API.bag(s, k) - n; return true; },
  attach:function(patch){ if(patch && typeof patch === 'object') Object.keys(patch).forEach(function(k){ if(typeof patch[k] === 'function') API[k] = patch[k]; }); return API; }
};
window.V10 = window.V10 || {};
window.V10.estateApi = API;
function api(){ return (window.V10 && window.V10.estateApi) || API; }
function craftBonus(s, key){
  try { if(window.V10Craft && V10Craft.bonusOf) return num(V10Craft.bonusOf(s, key), 0); } catch(_){}
  return 0;
}
function craftTrain(s, id, xp){
  try { if(window.V10Craft && V10Craft.train) V10Craft.train(s, id, xp); } catch(_){}
}

/* ══════════ 状态 ══════════ */
function ensure(s){
  if(!s || typeof s !== 'object') return null;
  let e = s.v10Estate;
  if(!e || typeof e !== 'object' || Array.isArray(e)) e = s.v10Estate = {};
  if(!e.fac || typeof e.fac !== 'object' || Array.isArray(e.fac)) e.fac = {};
  I.FACILITIES.forEach(function(f){ if(e.fac[f.id] === undefined) e.fac[f.id] = 0; });
  if(!Array.isArray(e.plots)) e.plots = [];
  if(!e.seeds || typeof e.seeds !== 'object' || Array.isArray(e.seeds)) e.seeds = {};
  if(!Array.isArray(e.beasts)) e.beasts = [];
  if(!Array.isArray(e.workers)) e.workers = [];
  if(!e.deco || typeof e.deco !== 'object' || Array.isArray(e.deco)) e.deco = {};
  if(!Array.isArray(e.visitors)) e.visitors = [];
  if(!Array.isArray(e.log)) e.log = [];
  if(!e.qstock || typeof e.qstock !== 'object' || Array.isArray(e.qstock)) e.qstock = {};
  if(!e.paused || typeof e.paused !== 'object' || Array.isArray(e.paused)) e.paused = {};
  if(e.autoPay === undefined) e.autoPay = true;
  if(!Array.isArray(e.bills)) e.bills = [];
  if(e.aura === undefined) e.aura = 0;
  if(e.climate === undefined) e.climate = '温';
  if(e.lastTick === undefined) e.lastTick = 0;
  if(e.harvests === undefined) e.harvests = 0;
  if(e.theft === undefined) e.theft = 0;
  if(e.seq === undefined) e.seq = 0;
  if(e.seclude === undefined) e.seclude = 0;
  if(e.visitorAt === undefined) e.visitorAt = 0;
  if(e.days === undefined) e.days = 0;
  return e;
}
function facLv(s, id){ const e = ensure(s); return Math.max(0, Math.round(num(e.fac[id], 0))); }
function plotCap(s){ return 3 + facLv(s, 'field') * 2 + Math.floor(facLv(s, 'garden') / 2); }
function beastCap(s){ return 1 + facLv(s, 'pen') * 2; }
function auraPerMonth(s){
  const e = ensure(s);
  return 2 + facLv(s, 'spring') * 3 + facLv(s, 'array') * 4 + Math.round(facLv(s, 'garden') * 1.2) + num(e.auraBonus, 0);
}
function defenseOf(s){
  const e = ensure(s);
  let d = facLv(s, 'array') * 3 + facLv(s, 'pen') * 1;
  e.workers.forEach(function(w){ if(w.role === 'guard') d += 4 + w.lv * 2; });
  Object.keys(e.deco).forEach(function(k){ const d0 = DECO[k]; if(d0 && d0.def) d += d0.def * e.deco[k]; });
  return d;
}
function growthBonus(s){
  const e = ensure(s);
  const aura = num(e.aura, 0);
  return 1 + Math.min(0.8, aura / 400) + facLv(s, 'spring') * 0.06 + facLv(s, 'array') * 0.05 + craftBonus(s, 'herbGrowth');
}
function yieldBonus(s){
  return 1 + facLv(s, 'field') * 0.05 + facLv(s, 'garden') * 0.04 + facLv(s, 'array') * 0.03 + craftBonus(s, 'herbYield');
}
function isPaused(e, id){ return !!(e && e.paused && e.paused[id]); }
function recordBook(s, cat, amount, text){
  try { if(window.V10Economy && typeof V10Economy.recordBook === 'function') return V10Economy.recordBook(s, cat, amount, text, 'estate'); } catch(_){ void 0; }
  return null;
}
function upkeepOf(s){
  const e = ensure(s);
  let cost = 0;
  I.FACILITIES.forEach(function(f){ if(!isPaused(e, f.id)) cost += num(f.upkeep, 0) * facLv(s, f.id); });
  e.workers.forEach(function(w){ cost += num(w.wage, 0); });
  return Math.round(cost);
}
function monthlyBill(s){
  const e = ensure(s);
  let facilities = 0, workers = 0;
  const rows = [];
  I.FACILITIES.forEach(function(f){
    const lv = facLv(s, f.id);
    if(!lv) return;
    const cost = num(f.upkeep, 0) * lv;
    const paused = isPaused(e, f.id);
    if(!paused) facilities += cost;
    rows.push({ id:f.id, name:f.name, lv:lv, upkeep:cost, paused:paused });
  });
  e.workers.forEach(function(w){ workers += num(w.wage, 0); });
  return { facilities:Math.round(facilities), workers:Math.round(workers), total:Math.round(facilities + workers),
    autoPay:e.autoPay !== false, rows:rows, note:'每月维护在月初结算，灵石不足时不自动举债，设施停转或荒废一级' };
}
function setAutoPay(s, on){
  const e = ensure(s);
  e.autoPay = !!on;
  e.log.unshift({ at:nowMonth(s), text:e.autoPay ? '恢复月度维护自动结算' : '暂停月度自动扣款，设施暂歇' });
  if(e.log.length > 20) e.log.length = 20;
  return { ok:true, autoPay:e.autoPay, msg:e.autoPay ? '已恢复月度维护自动结算' : '已暂停月度自动扣款，洞府设施暂歇' };
}
function setPaused(s, id, on){
  const e = ensure(s);
  const f = I.FACILITY_BY_ID[id];
  if(!f) return { ok:false, msg:'没有这座设施' };
  if(facLv(s, id) < 1) return { ok:false, msg:'尚未建成「' + f.name + '」' };
  e.paused[id] = !!on;
  if(!on) delete e.paused[id];
  return { ok:true, paused:!!on, upkeep:on ? 0 : num(f.upkeep, 0) * facLv(s, id), msg:(on ? '暂停' : '恢复') + '「' + f.name + '」，月维护 ' + (on ? 0 : num(f.upkeep, 0) * facLv(s, id)) };
}
function pauseAll(s, on){
  const e = ensure(s);
  I.FACILITIES.forEach(function(f){ if(facLv(s, f.id) > 0){ if(on) e.paused[f.id] = true; else delete e.paused[f.id]; } });
  return { ok:true, paused:!!on, msg:on ? '已暂停全部设施，维护暂停' : '已恢复全部设施' };
}
function transportCapacity(s){
  const e = ensure(s);
  let cap = 0;
  e.beasts.forEach(function(b){
    const def = I.BEAST_BY_ID[b.id];
    if(!def) return;
    cap += 2 + Math.max(1, num(b.lv, 1)) + num(b.awake, 0) * 2 + Math.floor(def.tier / 2);
  });
  return Math.round(cap);
}
function normQArr(arr){
  const out = [0, 0, 0, 0, 0];
  for(let i = 0; i < 5; i++) out[i] = Math.max(0, Math.round(num(arr && arr[i], 0)));
  return out;
}
function reconcileMatQ(e, s, matId){
  const bagCount = api().bag(s, matId);
  let arr = normQArr(e.qstock ? e.qstock[matId] : null);
  let sum = arr.reduce(function(x, y){ return x + y; }, 0);
  if(sum < bagCount){ arr[1] += bagCount - sum; sum = bagCount; }
  else if(sum > bagCount){ let cut = sum - bagCount; for(let i = 0; i < 5 && cut > 0; i++){ const t = Math.min(arr[i], cut); arr[i] -= t; cut -= t; } }
  if(bagCount <= 0){ delete e.qstock[matId]; return [0, 0, 0, 0, 0]; }
  e.qstock[matId] = arr;
  return arr.slice();
}
function matQuality(s, matId){
  const e = ensure(s);
  const bagCount = api().bag(s, matId);
  const arr = normQArr(e.qstock ? e.qstock[matId] : null);
  let sum = arr.reduce(function(x, y){ return x + y; }, 0);
  if(sum < bagCount) arr[1] += bagCount - sum;
  else if(sum > bagCount){ let cut = sum - bagCount; for(let i = 0; i < 5 && cut > 0; i++){ const t = Math.min(arr[i], cut); arr[i] -= t; cut -= t; } }
  return arr;
}
function addMatQ(s, matId, quality, n){
  const e = ensure(s);
  const q = clamp(Math.round(num(quality, 2)), 1, 5);
  const arr = reconcileMatQ(e, s, matId);
  api().addBag(s, matId, n);
  arr[q - 1] += Math.max(0, Math.round(num(n, 0)));
  e.qstock[matId] = arr;
  return arr.slice();
}
function consumeMat(s, matId, qty, minQuality){
  qty = Math.max(0, Math.round(num(qty, 0)));
  if(!qty) return { ok:true, qty:0, quality:0 };
  const e = ensure(s);
  if(api().bag(s, matId) < qty) return { ok:false, code:'missing', msg:'灵材不足' };
  const arr = reconcileMatQ(e, s, matId);
  const minQ = Math.max(1, Math.min(5, Math.round(num(minQuality, 1))));
  const plan = arr.slice();
  let left = qty, weighted = 0;
  for(let q = minQ - 1; q < 5 && left > 0; q++){
    const take = Math.min(plan[q], left);
    if(take > 0){ plan[q] -= take; left -= take; weighted += take * (q + 1); }
  }
  if(left > 0) return { ok:false, code:'quality', msg:'达标灵材不足（需 ' + minQ + ' 品以上，缺 ' + left + ' 份）' };
  api().takeBag(s, matId, qty);
  if(plan.reduce(function(x, y){ return x + y; }, 0) <= 0) delete e.qstock[matId]; else e.qstock[matId] = plan;
  return { ok:true, qty:qty, quality:Math.round(weighted / qty * 10) / 10, minQuality:minQ };
}

/* ══════════ 设施 ══════════ */
function buildCost(s, id){ const f = I.FACILITY_BY_ID[id]; const lv = facLv(s, id); return f ? Math.round(f.cost * (lv + 1) * 0.8) : 0; }
function build(s, id){
  const e = ensure(s), f = I.FACILITY_BY_ID[id];
  if(!f) return { ok:false, msg:'没有这座设施' };
  const lv = facLv(s, id);
  if(lv >= f.maxLv) return { ok:false, msg:'「' + f.name + '」已至 ' + f.maxLv + ' 级' };
  const cost = buildCost(s, id);
  if(api().money(s) < cost) return { ok:false, code:'money', cost:cost, upkeep:num(f.upkeep, 0) * (lv + 1), msg:'灵石不足（需 ' + cost + '，月维护 ' + num(f.upkeep, 0) * (lv + 1) + '）' };
  api().addMoney(s, -cost);
  e.fac[id] = lv + 1;
  if(e.paused && e.paused[id]) delete e.paused[id];
  recordBook(s, 'upkeep', -cost, '扩建「' + f.name + '」至 ' + e.fac[id] + ' 级');
  craftTrain(s, 'array', 6);
  return { ok:true, lv:e.fac[id], cost:cost, upkeep:num(f.upkeep, 0) * e.fac[id], msg:'「' + f.name + '」扩建至 ' + e.fac[id] + ' 级（耗 ' + cost + '，月维护 ' + num(f.upkeep, 0) * e.fac[id] + '）' };
}

/* ══════════ 灵植 ══════════ */
function addSeed(s, plantId, n){
  const e = ensure(s); if(!I.PLANT_BY_ID[plantId]) return { ok:false, msg:'没有这种灵植' };
  e.seeds[plantId] = Math.max(0, Math.round(num(e.seeds[plantId], 0) + Math.max(1, Math.round(num(n, 1)))));
  return { ok:true, count:e.seeds[plantId], msg:'得「' + I.PLANT_BY_ID[plantId].name + '」种子 ×' + n };
}
function seedPrice(p){ return Math.max(4, Math.round(p.seed)); }
function plant(s, plantId){
  const e = ensure(s), p = I.PLANT_BY_ID[plantId];
  if(!p) return { ok:false, msg:'没有这种灵植' };
  if(facLv(s, 'field') < 1) return { ok:false, msg:'先建一块灵田' };
  if(e.plots.length >= plotCap(s)) return { ok:false, msg:'灵田已满（' + plotCap(s) + ' 块）' };
  const hasSeed = num(e.seeds[plantId], 0) > 0;
  if(hasSeed) e.seeds[plantId] -= 1;
  else {
    const cost = seedPrice(p);
    if(api().money(s) < cost) return { ok:false, msg:'没有种子，购买需 ' + cost + ' 灵石' };
    api().addMoney(s, -cost);
  }
  const months = Math.max(1, Math.round(p.months / growthBonus(s) * (p.climate === e.climate ? 0.8 : 1.15)));
  e.plots.push({ i:(++e.seq), plantId:plantId, at:nowMonth(s), growAt:nowMonth(s) + months, months:months, climate:e.climate, fed:0 });
  return { ok:true, months:months, msg:'种下「' + p.name + '」，' + months + ' 月后可收' };
}
function harvest(s, idx, silent){
  const e = ensure(s);
  const plot = e.plots[idx]; if(!plot) return { ok:false, msg:'这块田是空的' };
  const now = nowMonth(s);
  if(now < plot.growAt) return { ok:false, msg:'尚未成熟（还需 ' + (plot.growAt - now) + ' 月）' };
  const p = I.PLANT_BY_ID[plot.plantId]; if(!p) return { ok:false, msg:'种子已坏' };
  const seed = seedOf(s) + '|harv|' + plot.i;
  const mut = rnd(seed, 'm') < clamp(0.06 + craftBonus(s, 'herbMutation') + facLv(s, 'garden') * 0.025, 0, 0.6);
  let matId = p.mat, qty = Math.max(1, Math.round(p.qty * yieldBonus(s)));
  if(mut && rnd(seed, 'm2') < 0.4){
    const next = I.MAT_BY_ID[p.mat];
    const upTier = Math.min(9, (next ? next.tier : 1) + 1);
    const list = I.matsOfTier(upTier);
    matId = list[Math.floor(rnd(seed, 'm3') * list.length) % list.length].id;
    qty = Math.max(1, Math.round(qty * 0.7));
  }
  if(mut) qty = Math.round(qty * 1.2);
  const qBase = 1 + facLv(s, 'garden') + (e.climate === p.climate ? 1 : 0) + (mut ? 2 : 0) + (rnd(seed, 'q') < clamp(0.12 + craftBonus(s, 'herbQuality'), 0, 0.5) ? 1 : 0);
  const quality = clamp(Math.round(qBase), 1, 5);
  addMatQ(s, matId, quality, qty);
  if(!silent || rnd(seed, 's') < 0.5) e.seeds[plot.plantId] = num(e.seeds[plot.plantId], 0) + 1;
  e.plots.splice(idx, 1);
  e.harvests += 1;
  const xp = Math.round(p.xp * (mut ? 2 : 1));
  craftTrain(s, 'herb', xp);
  const mname = (I.MAT_BY_ID[matId] || {}).name || matId;
  const qname = (I.QUALITY_NAMES && I.QUALITY_NAMES[quality - 1]) || ('第' + quality + '品');
  if(!silent) e.log.unshift({ at:now, text:'收得「' + mname + '」×' + qty + '（' + qname + '）' + (mut ? ' 变异！' : '') });
  if(e.log.length > 20) e.log.length = 20;
  return { ok:true, mat:matId, name:mname, qty:qty, quality:quality, qualityName:qname, mutated:mut, xp:xp, msg:'收获「' + mname + '」×' + qty + '（' + qname + '）' + (mut ? '（变异）' : '') };
}
function harvestAll(s){
  const e = ensure(s);
  let n = 0, total = 0;
  for(let i = e.plots.length - 1; i >= 0; i--){
    if(nowMonth(s) < e.plots[i].growAt) continue;
    const r = harvest(s, i, true);
    if(r.ok){ n++; total += r.qty; }
  }
  return { ok:n > 0, n:n, total:total, msg:n ? '共收 ' + n + ' 块田，得灵材 ' + total + ' 件' : '没有成熟的灵田' };
}
/* 杂交：两株成熟的灵植，取其一阶之上的种子 */
function cross(s, plantA, plantB){
  const e = ensure(s);
  const a = I.PLANT_BY_ID[plantA], b = I.PLANT_BY_ID[plantB];
  if(!a || !b) return { ok:false, msg:'灵植不存在' };
  if(plantA === plantB) return { ok:false, msg:'需要两种不同的灵植' };
  if(num(e.seeds[plantA], 0) < 1 || num(e.seeds[plantB], 0) < 1) return { ok:false, msg:'两种种子都要备一份' };
  const cost = 80 * (a.tier + b.tier);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  e.seeds[plantA] -= 1; e.seeds[plantB] -= 1;
  e.seq += 1;
  const seed = seedOf(s) + '|cross|' + e.seq;
  const ok = rnd(seed, 'ok') < clamp(0.5 + craftBonus(s, 'herbCross') + facLv(s, 'garden') * 0.03, 0.1, 0.95);
  if(!ok) return { ok:false, msg:'杂交失败，两枚种子尽废' };
  const tier = Math.min(9, Math.max(a.tier, b.tier) + (rnd(seed, 't') < 0.25 ? 1 : 0));
  const pool = I.PLANTS.filter(function(p){ return p.tier === tier; });
  const child = pool[Math.floor(rnd(seed, 'c') * pool.length) % pool.length];
  e.seeds[child.id] = num(e.seeds[child.id], 0) + 1 + Math.floor(rnd(seed, 'n') * 2);
  craftTrain(s, 'herb', 30 + tier * 10);
  return { ok:true, plant:child, msg:'杂交得「' + child.name + '」种子' };
}
function setClimate(s, c){
  const e = ensure(s);
  if(['温', '寒', '炎', '灵', '阴', '阳', '风', '雷', '混沌'].indexOf(c) < 0) return { ok:false, msg:'没有这种天时' };
  if(e.climate === c) return { ok:true, msg:'已是「' + c + '」' };
  const cost = 300;
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  e.climate = c;
  return { ok:true, msg:'洞府天时改为「' + c + '」' };
}
function nourish(s, idx){
  const e = ensure(s);
  const plot = e.plots[idx]; if(!plot) return { ok:false, msg:'这块田是空的' };
  if(plot.fed >= 3) return { ok:false, msg:'已施足灵肥' };
  const cost = 60 + plot.months * 20;
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  plot.fed += 1;
  plot.growAt = Math.max(nowMonth(s) + 1, plot.growAt - 1);
  return { ok:true, msg:'施肥催熟，成熟提前一月' };
}

/* ══════════ 灵兽 ══════════ */
function buyBeast(s, beastId){
  const e = ensure(s), b = I.BEAST_BY_ID[beastId];
  if(!b) return { ok:false, msg:'没有这种灵兽' };
  if(facLv(s, 'pen') < 1) return { ok:false, msg:'先建一座兽栏' };
  if(e.beasts.length >= beastCap(s)) return { ok:false, msg:'兽栏已满（' + beastCap(s) + '）' };
  const cost = Math.round(b.eggCost);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  e.seq += 1;
  e.beasts.push({ uid:'b' + e.seq, id:beastId, lv:1, at:nowMonth(s), produceAt:nowMonth(s) + b.months, awake:0, breedAt:nowMonth(s) + b.breedAt });
  return { ok:true, msg:'收得灵兽「' + b.name + '」' };
}
function beastYield(s, b, def){
  const e = ensure(s);
  const pen = facLv(s, 'pen');
  const qty = Math.max(1, Math.round(def.produceQty * (1 + pen * 0.08 + craftBonus(s, 'beastProduce')) + Math.max(0, num(b.lv, 1) - 1) * 0.2));
  const qBase = 1 + Math.floor(pen / 2) + Math.floor((num(b.lv, 1) - 1) / 2) + num(b.awake, 0);
  const quality = clamp(Math.round(qBase), 1, 5);
  return { qty:qty, quality:quality, qualityName:(I.QUALITY_NAMES && I.QUALITY_NAMES[quality - 1]) || ('第' + quality + '品') };
}
function collectBeast(s, uid){
  const e = ensure(s);
  const b = e.beasts.filter(function(x){ return x.uid === uid; })[0];
  if(!b) return { ok:false, msg:'没有这只灵兽' };
  const def = I.BEAST_BY_ID[b.id];
  if(!def) return { ok:false, msg:'灵兽已失' };
  if(nowMonth(s) < b.produceAt) return { ok:false, msg:'尚未产出' };
  const y = beastYield(s, b, def);
  addMatQ(s, def.produce, y.quality, y.qty);
  b.produceAt = nowMonth(s) + def.months;
  craftTrain(s, 'beast', 4 + def.tier);
  return { ok:true, qty:y.qty, quality:y.quality, qualityName:y.qualityName, mat:def.produce, msg:'「' + def.name + '」产出 ×' + y.qty + '（' + y.qualityName + '）' };
}
function breedBeast(s, a, b){
  const e = ensure(s);
  const A = e.beasts.filter(function(x){ return x.uid === a; })[0], B = e.beasts.filter(function(x){ return x.uid === b; })[0];
  if(!A || !B || A.uid === B.uid) return { ok:false, msg:'需要两只不同的灵兽' };
  const now = nowMonth(s);
  if(now < A.breedAt || now < B.breedAt) return { ok:false, msg:'尚未到繁育之期' };
  if(e.beasts.length >= beastCap(s)) return { ok:false, msg:'兽栏已满' };
  if(A.id !== B.id) return { ok:false, msg:'异种难育，需同种灵兽' };
  const def = I.BEAST_BY_ID[A.id];
  const cost = Math.max(40, def.eggCost * 0.5);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  e.seq += 1;
  const seed = seedOf(s) + '|breed|' + e.seq;
  const ok = rnd(seed, 'ok') < clamp(0.55 + craftBonus(s, 'beastBreed') + facLv(s, 'pen') * 0.04, 0.1, 0.95);
  if(!ok) return { ok:false, msg:'繁育失败，未得子嗣' };
  A.breedAt = now + def.breedAt; B.breedAt = now + def.breedAt;
  e.beasts.push({ uid:'b' + e.seq, id:A.id, lv:1, at:now, produceAt:now + def.months, awake:0, breedAt:now + def.breedAt, child:true });
  craftTrain(s, 'beast', 20 + def.tier * 8);
  return { ok:true, msg:'繁育成功，得「' + def.name + '」幼崽' };
}
function awakenBeast(s, uid){
  const e = ensure(s);
  const b = e.beasts.filter(function(x){ return x.uid === uid; })[0];
  if(!b) return { ok:false, msg:'没有这只灵兽' };
  const def = I.BEAST_BY_ID[b.id];
  if(b.awake >= 5) return { ok:false, msg:'血脉已至圆满' };
  if(b.lv < 1 + b.awake) return { ok:false, msg:'先养到 ' + (1 + b.awake) + ' 级' };
  const cost = Math.round(def.eggCost * 0.8 * (b.awake + 1));
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  e.seq += 1;
  const ok = rnd(seedOf(s) + '|awake|' + e.seq, 'k') < clamp(0.5 + craftBonus(s, 'beastAwake') + facLv(s, 'pen') * 0.03, 0.1, 0.95);
  if(!ok) return { ok:false, msg:'血脉觉醒失败，灵兽萎靡' };
  b.awake += 1; b.lv += 1;
  craftTrain(s, 'beast', 25 + def.tier * 8);
  return { ok:true, awake:b.awake, msg:'「' + def.name + '」血脉觉醒至 ' + b.awake + ' 重' };
}
function feedBeast(s, uid){
  const e = ensure(s);
  const b = e.beasts.filter(function(x){ return x.uid === uid; })[0];
  if(!b) return { ok:false, msg:'没有这只灵兽' };
  const def = I.BEAST_BY_ID[b.id];
  const cost = 30 * def.tier;
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  b.lv = Math.min(9, b.lv + 1);
  return { ok:true, msg:'「' + def.name + '」成长至 ' + b.lv + ' 级' };
}

/* ══════════ 工人 ══════════ */
const ROLES = { steward:'管家', guard:'护卫', gardener:'园丁', alchemist:'炼丹师', smith:'工匠' };
const ROLE_WAGE = { steward:36, guard:30, gardener:20, alchemist:48, smith:34 };
function hire(s, role){
  const e = ensure(s);
  if(!ROLES[role]) return { ok:false, msg:'没有这个职位' };
  if(facLv(s, 'steward') < 1) return { ok:false, msg:'先建洞府管家' };
  if(e.workers.length >= 2 + facLv(s, 'steward') * 2) return { ok:false, msg:'人手已满' };
  const sign = ROLE_WAGE[role] * 3;
  if(api().money(s) < sign) return { ok:false, msg:'灵石不足（需 ' + sign + '）' };
  api().addMoney(s, -sign);
  e.seq += 1;
  e.workers.push({ uid:'w' + e.seq, role:role, lv:1, wage:ROLE_WAGE[role], skill:Math.round(30 + rnd(seedOf(s) + '|w|' + e.seq, 's') * 50) });
  return { ok:true, msg:'雇佣' + ROLES[role] + '一名' };
}
function fireWorker(s, uid){
  const e = ensure(s);
  const i = e.workers.findIndex(function(w){ return w.uid === uid; });
  if(i < 0) return { ok:false, msg:'查无此人' };
  e.workers.splice(i, 1);
  return { ok:true, msg:'已遣散' };
}
function trainWorker(s, uid){
  const e = ensure(s);
  const w = e.workers.filter(function(x){ return x.uid === uid; })[0];
  if(!w) return { ok:false, msg:'查无此人' };
  if(w.lv >= 5) return { ok:false, msg:'已至熟练上限' };
  const cost = 100 * w.lv;
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  w.lv += 1; w.skill = Math.min(100, w.skill + 4); w.wage = Math.round(w.wage * 1.12);
  return { ok:true, msg:'「' + ROLES[w.role] + '」升至 ' + w.lv + ' 级' };
}

/* ══════════ 装饰 ══════════ */
const DECO = {
  stone:  { name:'青石棋台', cost:400,  aura:4,  def:0, desc:'灵气 +4' },
  lamp:   { name:'灵泉灯',   cost:900,  aura:8,  def:1, desc:'灵气 +8，防御 +1' },
  plaque: { name:'聚灵匾',   cost:1600, aura:14, def:0, desc:'灵气 +14' },
  ward:   { name:'镇宅符阵', cost:2200, aura:6,  def:4, desc:'防御 +4' },
  garden: { name:'观景廊',   cost:3000, aura:20, def:1, desc:'灵气 +20，访客更频' }
};
function decorate(s, id){
  const e = ensure(s), d = DECO[id];
  if(!d) return { ok:false, msg:'没有这件装饰' };
  const n = num(e.deco[id], 0);
  if(n >= 3) return { ok:false, msg:'此类装饰已足' };
  const cost = Math.round(d.cost * (n + 1));
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  e.deco[id] = n + 1;
  e.auraBonus = num(e.auraBonus, 0) + d.aura;
  return { ok:true, msg:'添置「' + d.name + '」' };
}

/* ══════════ 访客 ══════════ */
const VISITORS = ['行脚商人', '求药修士', '慕名仙客', '梁上君子', '游方道人'];
function rollVisitor(s, now){
  const e = ensure(s);
  if(e.visitorAt === now) return 0;
  e.visitorAt = now;
  e.visitors = e.visitors.filter(function(v){ return now - v.at <= 2; });
  if(e.visitors.length >= 3) return 0;
  const seed = seedOf(s) + '|vis|' + now;
  if(rnd(seed, 'on') > 0.3 + facLv(s, 'steward') * 0.02) return 0;
  const idx = Math.floor(rnd(seed, 'k') * VISITORS.length) % VISITORS.length;
  const kind = ['merchant', 'seeker', 'guest', 'thief', 'daoist'][idx];
  const v = { id:now, kind:kind, title:VISITORS[idx], at:now, text:'' };
  if(kind === 'merchant'){ v.text = '行脚商人愿以高价收你府中灵材，出价 ' + (200 + 60 * facLv(s, 'field')) + ' 灵石。'; v.money = 200 + 60 * facLv(s, 'field'); }
  else if(kind === 'seeker'){ v.text = '一位求药修士愿出重金求一味灵材。'; v.money = 260 + 80 * facLv(s, 'garden'); v.needMat = true; }
  else if(kind === 'guest'){ v.text = '慕名仙客来访，留下谢礼与一番点评。'; v.money = 120 + 40 * facLv(s, 'steward'); v.xp = 40; }
  else if(kind === 'thief'){ v.text = '梁上君子夜探洞府，府中防御 ' + defenseOf(s) + '。'; v.threat = 6 + Math.floor(rnd(seed, 't') * 8); }
  else { v.text = '游方道人谈玄论道，指点修行。'; v.insight = 2 + facLv(s, 'array'); }
  e.visitors.push(v);
  return 1;
}
function resolveVisitor(s, i){
  const e = ensure(s);
  const v = e.visitors[i]; if(!v) return { ok:false, msg:'访客已去' };
  e.visitors.splice(i, 1);
  if(v.kind === 'thief'){
    const ok = defenseOf(s) + rnd(seedOf(s) + '|th|' + v.id, 'r') * 8 >= v.threat;
    if(ok){ return { ok:true, msg:'护府有功，梁上君子被擒' }; }
    const lose = Math.round(api().money(s) * 0.08);
    api().addMoney(s, -lose);
    e.theft++;
    return { ok:true, msg:'失窃！损失 ' + lose + ' 灵石' };
  }
  if(v.money) api().addMoney(s, v.money);
  if(v.insight){ s.insight = num(s.insight, 0) + v.insight; if(s.karma) s.karma.insight = num(s.insight, 0); }
  if(v.xp) craftTrain(s, 'steward', v.xp);
  return { ok:true, msg:v.title + '：' + (v.money ? '得 ' + v.money + ' 灵石' : '得指点') };
}

/* ══════════ 月度推进 ══════════ */
function facProduce(s, m){
  const e = ensure(s);
  let changed = 0;
  const qn = function(q){ return (I.QUALITY_NAMES && I.QUALITY_NAMES[q - 1]) || ('第' + q + '品'); };
  const lvMine = facLv(s, 'mine');
  if(lvMine > 0 && !isPaused(e, 'mine')){
    const seed = seedOf(s) + '|mine|' + m;
    const tier = clamp(1 + Math.floor((lvMine - 1) / 3), 1, 4);
    const list = I.matsOfTier(tier);
    if(list.length){
      const mat = list[Math.floor(rnd(seed, 'k') * list.length) % list.length];
      const qty = 1 + Math.floor(lvMine / 2) + (rnd(seed, 'b') < 0.35 ? 1 : 0);
      const quality = clamp(1 + Math.floor(lvMine / 3) + (rnd(seed, 'q') < 0.25 ? 1 : 0), 1, 5);
      addMatQ(s, mat.id, quality, qty);
      e.log.unshift({ at:m, text:'矿洞采得「' + mat.name + '」×' + qty + '（' + qn(quality) + '）' });
      changed++;
    }
  }
  [['orchard', 2, '果园'], ['pond', 3, '鱼塘']].forEach(function(row){
    const id = row[0], lv = facLv(s, id);
    if(lv < 1 || isPaused(e, id) || m % 2 !== 0) return;
    const seed = seedOf(s) + '|' + id + '|' + m;
    const tier = Math.min(3, row[1]);
    const list = I.matsOfTier(tier);
    if(!list.length) return;
    const mat = list[Math.floor(rnd(seed, 'k') * list.length) % list.length];
    const qty = Math.max(1, Math.floor(lv / 2) + (rnd(seed, 'b') < 0.4 ? 1 : 0));
    const quality = clamp(1 + Math.floor(lv / 3) + (rnd(seed, 'q') < 0.2 ? 1 : 0), 1, 5);
    addMatQ(s, mat.id, quality, qty);
    e.log.unshift({ at:m, text:row[2] + '收得「' + mat.name + '」×' + qty + '（' + qn(quality) + '）' });
    changed++;
  });
  if(e.log.length > 20) e.log.length = 20;
  return changed;
}
function tick(s, now){
  const e = ensure(s);
  now = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(e.lastTick >= now) return 0;
  let changed = 0;
  const from = e.lastTick ? e.lastTick + 1 : now;
  for(let m = Math.max(from, now - 24); m <= now; m++){
    e.lastTick = m;
    const active = e.autoPay !== false;
    e.aura = Math.round(num(e.aura, 0) + auraPerMonth(s));
    if(active){
      /* 自动采收：管家 */
      const hasSteward = e.workers.some(function(w){ return w.role === 'steward'; });
      if(hasSteward){
        for(let i = e.plots.length - 1; i >= 0; i--){
          if(m >= e.plots[i].growAt && !isPaused(e, 'field')){ if(harvest(s, i, true).ok) changed++; }
        }
        e.beasts.forEach(function(b){
          const def = I.BEAST_BY_ID[b.id];
          if(def && m >= b.produceAt && !isPaused(e, 'pen')){
            const y = beastYield(s, b, def);
            addMatQ(s, def.produce, y.quality, y.qty);
            b.produceAt = m + def.months;
            changed++;
          }
        });
      }
      /* 园丁催熟 */
      if(!isPaused(e, 'field')) e.workers.forEach(function(w){ if(w.role === 'gardener' && m % 2 === 0){ e.plots.forEach(function(p){ if(p.growAt > m) p.growAt -= 1; }); } });
      /* 矿洞/果园/鱼塘按月产出 */
      changed += facProduce(s, m);
      /* 维护费：不自动举债；灵石不足时不扣光，设施停转或荒废一级 */
      const up = upkeepOf(s);
      if(up > 0){
        if(api().money(s) >= up){
          api().addMoney(s, -up);
          recordBook(s, 'upkeep', -up, '洞府月维护（第 ' + m + ' 月）');
          e.bills.unshift({ at:m, amount:up, paid:true, short:0 });
        } else {
          const have = api().money(s);
          const short = up - have;
          const bill = { at:m, amount:up, paid:false, short:short, have:have };
          const ids = I.FACILITIES.filter(function(f){ return facLv(s, f.id) > 0 && !isPaused(e, f.id); }).map(function(f){ return f.id; });
          if(ids.length){
            const id = ids[Math.floor(rnd(seedOf(s) + '|decay|' + m, 'k') * ids.length) % ids.length];
            e.fac[id] = Math.max(0, e.fac[id] - 1);
            bill.decayed = id;
            e.log.unshift({ at:m, text:'灵石不济（缺 ' + short + '），未扣款，「' + I.FACILITY_BY_ID[id].name + '」荒废一级，可补缴或暂停设施' });
            changed++;
          }
          e.bills.unshift(bill);
        }
        if(e.bills.length > 24) e.bills.length = 24;
      }
    }
    if(m % 3 === 0) changed += rollVisitor(s, m);
    /* 隐修：长年经营积攒道行 */
    e.seclude = Math.round(num(e.seclude, 0) + 1 + facLv(s, 'array') * 0.5 + e.aura / 800);
    if(e.seclude >= 100 && !e.ascendReady){ e.ascendReady = 1; changed++; }
  }
  return changed;
}
function seclusion(s){
  const e = ensure(s);
  return { progress:Math.round(num(e.seclude, 0)), ready:!!e.ascendReady,
    desc:'洞府经营日久，田园灵气反哺己身；满 100 可走「隐居飞升」一路。' };
}
function secludeAscend(s){
  const e = ensure(s);
  if(!e.ascendReady) return { ok:false, msg:'道行未足（' + Math.round(num(e.seclude, 0)) + '/100）' };
  e.ascendReady = 0; e.seclude = 0;
  s.insight = num(s.insight, 0) + 20;
  if(s.karma) s.karma.insight = num(s.insight, 0);
  return { ok:true, msg:'于田园之中悟得大道，隐居亦可飞升！' };
}
function visible(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  if(s.v10Estate && (Object.keys(s.v10Estate.fac || {}).some(function(k){ return s.v10Estate.fac[k] > 0; }) || s.v10Estate.plots.length)) return true;
  return num(s.stones, 0) >= 400;
}

/* ══════════ 界面 ══════════ */
const UI = { tab:'fac' };
function tabName(t){ return t === 'fac' ? '洞府设施' : t === 'plot' ? '灵田药园' : t === 'beast' ? '灵兽兽栏' : '人手与访客'; }
function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return '';
  const e = ensure(s);
  const tabs = ['fac', 'plot', 'beast', 'people'];
  const chips = tabs.map(function(t){ return '<button type="button" class="v8-chip' + (UI.tab === t ? ' on' : '') + '" data-v10s="tab" data-tab="' + t + '">' + tabName(t) + '</button>'; }).join('');
  let body = '';
  if(UI.tab === 'fac'){
    const bill = monthlyBill(s);
    const lastBill = e.bills.length ? e.bills[0] : null;
    body = I.FACILITIES.map(function(f){
      const lv = facLv(s, f.id);
      const paused = isPaused(e, f.id);
      return '<div class="v8-row' + (paused ? ' o08-paused' : '') + '"><b>' + esc(f.name) + ' ' + lv + '/' + f.maxLv + (paused ? ' · 已暂停' : '') + '</b><span>' + esc(f.desc) + ' · 维护 ' + (paused ? 0 : f.upkeep * lv) +
        ' <button type="button" class="v8-inline-btn" data-v10s="build" data-id="' + f.id + '">扩建 ' + buildCost(s, f.id) + '</button>' +
        (lv > 0 ? '<button type="button" class="v8-inline-btn" data-v10s="pause" data-id="' + f.id + '">' + (paused ? '恢复' : '暂停') + '</button>' : '') + '</span></div>';
    }).join('') +
      '<div class="v8-note">灵气 ' + Math.round(e.aura) + '（每月 +' + auraPerMonth(s) + '） · 防御 ' + defenseOf(s) + ' · 月维护 ' + bill.total +
      (bill.facilities ? '（设施 ' + bill.facilities + ' / 人手 ' + bill.workers + '）' : '') + ' · 自动扣款 ' + (e.autoPay !== false ? '开' : '停') +
      ' <button type="button" class="v8-inline-btn" data-v10s="autopay" data-on="' + (e.autoPay !== false ? '0' : '1') + '">' + (e.autoPay !== false ? '暂停自动扣款' : '恢复自动扣款') + '</button>' +
      (lastBill && !lastBill.paid ? '<br><span class="o08-warn">上月维护欠缴 ' + lastBill.short + ' 灵石（未扣光、未举债）</span>' : '') + '</div>' +
      '<div class="v8-chips">' + Object.keys(DECO).map(function(k){ return '<button type="button" class="v8-chip" data-v10s="deco" data-id="' + k + '">' + esc(DECO[k].name) + '</button>'; }).join('') + '</div>';
  } else if(UI.tab === 'plot'){
    const plots = e.plots.map(function(p, i){
      const def = I.PLANT_BY_ID[p.plantId];
      const left = Math.max(0, p.growAt - nowMonth(s));
      return '<div class="v8-row"><b>' + esc(def ? def.name : '?') + '</b><span>' + (left ? '还需 ' + left + ' 月' : '已成熟') + ' · 天时 ' + esc(p.climate) +
        ' <button type="button" class="v8-inline-btn" data-v10s="harvest" data-i="' + i + '"' + (left ? ' disabled' : '') + '>采收</button>' +
        '<button type="button" class="v8-inline-btn" data-v10s="nourish" data-i="' + i + '">施肥</button></span></div>';
    }).join('');
    const seeds = Object.keys(e.seeds).filter(function(k){ return e.seeds[k] > 0; }).map(function(k){
      const p = I.PLANT_BY_ID[k]; if(!p) return '';
      return '<button type="button" class="v8-chip" data-v10s="plant" data-id="' + k + '">' + esc(p.name) + '×' + e.seeds[k] + '</button>';
    }).join('');
    const market = I.PLANTS.filter(function(p){ return p.tier <= 1 + facLv(s, 'garden'); }).slice(0, 18).map(function(p){
      return '<button type="button" class="v8-chip" data-v10s="plant" data-id="' + p.id + '">' + esc(p.name) + '（' + seedPrice(p) + '石）</button>';
    }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>灵田 ' + e.plots.length + '/' + plotCap(s) + '</b><span>天时 ' + esc(e.climate) + ' · 灵气 ' + Math.round(e.aura) + '</span></div>' +
      (plots || '<div class="v8-empty">田里空空。</div>') +
      '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v10s="harvestall">一键采收</button>' +
      ['温', '寒', '炎', '灵', '阴', '阳', '风', '雷', '混沌'].map(function(c){ return '<button type="button" class="v8-chip' + (e.climate === c ? ' on' : '') + '" data-v10s="climate" data-c="' + c + '">' + c + '</button>'; }).join('') + '</div></div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>播种</b><span>种子 / 现买</span></div><div class="v8-chips">' + (seeds || market) + '</div></div>';
  } else if(UI.tab === 'beast'){
    const list = e.beasts.map(function(b){
      const def = I.BEAST_BY_ID[b.id];
      return '<div class="v8-row"><b>' + esc(def.name) + ' ' + b.lv + ' 级' + (b.awake ? ' · 觉醒' + b.awake : '') + '</b><span>' + esc(def.traitDesc) +
        ' <button type="button" class="v8-inline-btn" data-v10s="collect" data-uid="' + b.uid + '">收产出</button>' +
        '<button type="button" class="v8-inline-btn" data-v10s="feed" data-uid="' + b.uid + '">喂养</button>' +
        '<button type="button" class="v8-inline-btn" data-v10s="awake" data-uid="' + b.uid + '">觉醒</button></span></div>';
    }).join('');
    const market = I.BEASTS.filter(function(b){ return b.tier <= 1 + facLv(s, 'pen'); }).slice(0, 12).map(function(b){
      return '<button type="button" class="v8-chip" data-v10s="buybeast" data-id="' + b.id + '">' + esc(b.name) + '（' + b.eggCost + '石）</button>';
    }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>兽栏 ' + e.beasts.length + '/' + beastCap(s) + '</b><span>灵兽战力 ×' + (1 + craftBonus(s, 'beastPower')).toFixed(2) + '</span></div>' +
      (list || '<div class="v8-empty">兽栏空着。</div>') + '<div class="v8-chips">' + market + '</div></div>';
  } else {
    const workers = e.workers.map(function(w){
      return '<div class="v8-row"><b>' + esc(ROLES[w.role]) + ' ' + w.lv + ' 级</b><span>资质 ' + w.skill + ' · 月钱 ' + w.wage +
        ' <button type="button" class="v8-inline-btn" data-v10s="trainw" data-uid="' + w.uid + '">培养</button>' +
        '<button type="button" class="v8-inline-btn" data-v10s="fire" data-uid="' + w.uid + '">遣散</button></span></div>';
    }).join('');
    const roles = Object.keys(ROLES).map(function(r){ return '<button type="button" class="v8-chip" data-v10s="hire" data-role="' + r + '">雇' + ROLES[r] + '（' + ROLE_WAGE[r] * 3 + '石）</button>'; }).join('');
    const vis = e.visitors.map(function(v, i){
      return '<div class="v8-card"><div class="v8-card-head"><b>' + esc(v.title) + '</b><button type="button" class="v8-btn primary" data-v10s="visit" data-i="' + i + '">接待</button></div><div class="v8-note">' + esc(v.text) + '</div></div>';
    }).join('');
    body = '<div class="v8-card"><div class="v8-card-head"><b>洞府人手 ' + e.workers.length + '</b><span>月维护 ' + upkeepOf(s) + '</span></div>' + (workers || '<div class="v8-empty">尚无仆役。</div>') + '<div class="v8-chips">' + roles + '</div></div>' + vis;
  }
  return '<section id="v10EstatePanel" class="v8-panel" data-v10panel="estate">' +
    '<div class="v8-card"><div class="v8-card-head"><b>洞天福地</b><span>灵石 ' + api().money(s) + ' · 道行 ' + seclusion(s).progress + '</span></div>' +
    '<div class="v8-chips">' + chips + '</div></div>' + body + '</section>';
}
function refreshEstate(s){
  const body = document.querySelector('#modalRoot .modal-body[data-v10panel="estate"]');
  if(!body) return;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
}
function openPanel(){
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>洞天福地 · 田园修仙</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="estate">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起洞府</button></div>', false);
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v10s]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s) return;
  const act = el.getAttribute('data-v10s');
  let res = null;
  if(act === 'tab'){ UI.tab = el.getAttribute('data-tab') || 'fac'; res = { ok:true }; }
  else if(act === 'build') res = build(s, el.getAttribute('data-id'));
  else if(act === 'pause'){ const id = el.getAttribute('data-id'); res = setPaused(s, id, !isPaused(ensure(s), id)); res.msg = res.msg || (res.ok ? '已切换设施状态' : '无法切换'); }
  else if(act === 'autopay') res = setAutoPay(s, el.getAttribute('data-on') === '1');
  else if(act === 'deco') res = decorate(s, el.getAttribute('data-id'));
  else if(act === 'plant') res = plant(s, el.getAttribute('data-id'));
  else if(act === 'harvest') res = harvest(s, num(el.getAttribute('data-i'), 0));
  else if(act === 'harvestall') res = harvestAll(s);
  else if(act === 'nourish') res = nourish(s, num(el.getAttribute('data-i'), 0));
  else if(act === 'climate') res = setClimate(s, el.getAttribute('data-c'));
  else if(act === 'buybeast') res = buyBeast(s, el.getAttribute('data-id'));
  else if(act === 'collect') res = collectBeast(s, el.getAttribute('data-uid'));
  else if(act === 'feed') res = feedBeast(s, el.getAttribute('data-uid'));
  else if(act === 'awake') res = awakenBeast(s, el.getAttribute('data-uid'));
  else if(act === 'hire') res = hire(s, el.getAttribute('data-role'));
  else if(act === 'trainw') res = trainWorker(s, el.getAttribute('data-uid'));
  else if(act === 'fire') res = fireWorker(s, el.getAttribute('data-uid'));
  else if(act === 'visit') res = resolveVisitor(s, num(el.getAttribute('data-i'), 0));
  if(res && res.msg && typeof window.toast === 'function'){ try { window.toast(res.msg); } catch(_){} }
  try { if(window.saveState) window.saveState(); } catch(_){}
  refreshEstate(s);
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
function bootEstate(){ document.addEventListener('click', handleClick, true); wireRetryV10('V10Estate'); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootEstate);
else bootEstate();

window.V10Estate = {
  version:'10.0.0',
  ensure, tick, visible, panelHtml, openPanel, DECO, ROLES,
  build, decorate, plant, harvest, harvestAll, cross, setClimate, nourish, addSeed, seedPrice,
  buyBeast, collectBeast, breedBeast, awakenBeast, feedBeast,
  hire, fireWorker, trainWorker, resolveVisitor, rollVisitor,
  seclusion, secludeAscend,
  auraPerMonth, defenseOf, upkeepOf, facLv, plotCap, beastCap, growthBonus, yieldBonus,
  monthlyBill, setAutoPay, setPaused, pauseAll, isPaused, transportCapacity, beastYield,
  matQuality, addMatQ, consumeMat, reconcileMatQ,
  grantSeed:function(s, plantId, n){ return addSeed(s, plantId, n); }
};
})();
