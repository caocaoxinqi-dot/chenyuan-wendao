/* 尘缘问道 V10.0 · V10Craft —— 十二生活职业 · 炼丹重做 · 炼器装备革命 */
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

/* ══════════ 统一业务适配层（可被总控覆盖） ══════════ */
const API = {
  version:'10.0.0',
  money:function(s){ return Math.max(0, Math.round(num(s.stones, 0))); },
  addMoney:function(s, n){ s.stones = Math.max(0, Math.round(num(s.stones, 0) + num(n, 0))); return s.stones; },
  bag:function(s, k){ return Math.max(0, Math.round(num((s.bag || {})[k], 0))); },
  addBag:function(s, k, n){
    const q = Math.round(num(n, 0)); if(!q) return 0;
    s.bag = s.bag || {}; s.bag[k] = Math.max(0, Math.round(num(s.bag[k], 0) + q)); return s.bag[k];
  },
  takeBag:function(s, k, n){
    n = Math.max(0, Math.round(num(n, 0))); if(!n) return true;
    if(API.bag(s, k) < n) return false;
    s.bag[k] = API.bag(s, k) - n; return true;
  },
  qiCap:function(s){
    try { if(typeof window.qiMax === 'function') return Math.max(1, Math.round(window.qiMax(s))); } catch(_){}
    const realm = clamp(Math.round(num(s.realm, 0)), 0, 8), layer = clamp(Math.round(num(s.layer, 1)), 1, 9);
    const base = [55, 240, 820, 2500, 7600, 23000, 68000, 190000, 520000][realm];
    return Math.round(base * Math.pow(1.23, layer - 1));
  },
  addQi:function(s, n){
    const cap = API.qiCap(s) * 4;
    s.qi = clamp(Math.round(num(s.qi, 0) + num(n, 0)), 0, cap);
    return s.qi;
  },
  addInsight:function(s, n){
    const cur = Math.max(num(s.insight, 0), num(s.karma && s.karma.insight, 0)) + num(n, 0);
    const v = Math.max(0, Math.round(cur));
    s.insight = v; if(s.karma && typeof s.karma === 'object') s.karma.insight = v;
    return v;
  },
  attach:function(patch){ if(patch && typeof patch === 'object') Object.keys(patch).forEach(function(k){ if(typeof patch[k] === 'function') API[k] = patch[k]; }); return API; },
  realAdapter:function(){ return API; }
};
window.V10 = window.V10 || {};
window.V10.api = API;
function api(){ return (window.V10 && window.V10.api) || API; }

/* ══════════ 状态 ══════════ */
function ensure(s){
  if(!s || typeof s !== 'object') return null;
  let c = s.v10Craft;
  if(!c || typeof c !== 'object' || Array.isArray(c)) c = s.v10Craft = {};
  if(!c.prof || typeof c.prof !== 'object' || Array.isArray(c.prof)) c.prof = {};
  if(!c.alch || typeof c.alch !== 'object' || Array.isArray(c.alch)) c.alch = {};
  const a = c.alch;
  if(!a.known || typeof a.known !== 'object' || Array.isArray(a.known)) a.known = {};
  if(!a.frag || typeof a.frag !== 'object' || Array.isArray(a.frag)) a.frag = {};
  if(!Array.isArray(a.furnaces)) a.furnaces = ['f1'];
  if(!a.furnaces.length) a.furnaces = ['f1'];
  if(!a.furnace || !I.FURNACE_BY_ID[a.furnace]) a.furnace = a.furnaces[0];
  if(!Array.isArray(a.flames)) a.flames = ['fl1'];
  if(!a.flames.length) a.flames = ['fl1'];
  if(!a.flame || !I.FLAME_BY_ID[a.flame]) a.flame = a.flames[0];
  a.poison = clamp(num(a.poison, 0), 0, 9999);
  if(!a.tol || typeof a.tol !== 'object' || Array.isArray(a.tol)) a.tol = {};
  if(!Array.isArray(a.custom)) a.custom = [];
  if(!Array.isArray(a.log)) a.log = [];
  if(!Array.isArray(a.buffs)) a.buffs = [];
  if(!a.qstock || typeof a.qstock !== 'object' || Array.isArray(a.qstock)) a.qstock = {};
  a.breakBonus = num(a.breakBonus, 0);
  a.seq = Math.round(num(a.seq, 0));
  if(a.auto === undefined) a.auto = null;
  if(!a.seeded){
    I.PILLS.forEach(function(p){ if(p.grade <= 2) a.known[p.id] = 1; });
    a.seeded = 1;
  }
  if(!a.cseq) a.cseq = 0;

  if(!c.forge || typeof c.forge !== 'object' || Array.isArray(c.forge)) c.forge = {};
  const f = c.forge;
  if(!Array.isArray(f.items)) f.items = [];
  if(!f.equipped || typeof f.equipped !== 'object' || Array.isArray(f.equipped)) f.equipped = {};
  if(!f.plans || typeof f.plans !== 'object' || Array.isArray(f.plans)) f.plans = {};
  if(!Array.isArray(f.failures)) f.failures = [];
  f.seq = Math.max(1, Math.round(num(f.seq, 1)));
  if(!c.stats || typeof c.stats !== 'object') c.stats = {};
  if(!c.order || typeof c.order !== 'object') c.order = null;
  if(!c.encounters || typeof c.encounters !== 'object') c.encounters = { list:[], at:0 };
  return c;
}

/* ══════════ 十二职业 ══════════ */
const LEARN_COST = [0, 800, 2400, 6000, 15000, 40000, 100000, 300000];

function learnProf(s, id){
  const c = ensure(s); const def = I.PROF_BY_ID[id];
  if(!def) return { ok:false, msg:'没有这门手艺' };
  if(c.prof[id]) return { ok:false, msg:'已经拜入「' + def.name + '」' };
  const n = Object.keys(c.prof).length;
  const cost = LEARN_COST[Math.min(n, LEARN_COST.length - 1)];
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  c.prof[id] = { xp:0, at:nowMonth(s), talent:0 };
  return { ok:true, cost:cost, id:id, msg:'拜入「' + def.name + '」门下，成为学徒' };
}

function levelOf(s, id){ const c = ensure(s); const p = c.prof[id]; return p ? I.rankOf(p.xp) : -1; }

function train(s, id, xp){
  const c = ensure(s); const p = c.prof[id];
  if(!p) return { ok:false, msg:'尚未学会这门手艺' };
  const before = I.rankOf(p.xp);
  p.xp = Math.max(0, Math.round(num(p.xp, 0) + Math.max(0, num(xp, 0))));
  const after = I.rankOf(p.xp);
  return { ok:true, xp:p.xp, lv:after, up:after > before, rank:I.RANKS[after] };
}

function chooseTalent(s, id, idx){
  const c = ensure(s); const def = I.PROF_BY_ID[id]; const p = c.prof[id];
  if(!def || !p) return { ok:false, msg:'尚未学会' };
  idx = clamp(Math.round(num(idx, 0)), 0, def.talents.length - 1);
  p.talent = idx;
  return { ok:true, name:def.talents[idx][0], msg:'天赋已定为「' + def.talents[idx][0] + '」' };
}

function skillsOf(s, id){
  const c = ensure(s); const def = I.PROF_BY_ID[id]; const p = c.prof[id];
  if(!def || !p) return [];
  const lv = I.rankOf(p.xp);
  return def.skills.map(function(sk){ return { name:sk[0], lv:sk[1], key:sk[2], v:sk[3], desc:sk[4], on:lv >= sk[1] }; });
}

function bonusMap(s){
  const c = ensure(s); const out = {};
  function add(k, v){ if(!k) return; out[k] = num(out[k], 0) + num(v, 0); }
  I.PROFS.forEach(function(def){
    const p = c.prof[def.id]; if(!p) return;
    const lv = I.rankOf(p.xp);
    const tl = def.talents[clamp(Math.round(num(p.talent, 0)), 0, def.talents.length - 1)];
    if(tl && tl[2]) Object.keys(tl[2]).forEach(function(k){ add(k, tl[2][k]); });
    def.skills.forEach(function(sk){ if(lv >= sk[1]) add(sk[2], sk[3]); });
  });
  I.COMBOS.forEach(function(cb){
    const a = c.prof[cb.a], b = c.prof[cb.b];
    if(!a || !b) return;
    if(I.rankOf(a.xp) >= cb.minLv && I.rankOf(b.xp) >= cb.minLv) Object.keys(cb.e).forEach(function(k){ add(k, cb.e[k]); });
  });
  return out;
}
function bonusOf(s, key){ return num(bonusMap(s)[key], 0); }
function activeCombos(s){
  const c = ensure(s);
  return I.COMBOS.filter(function(cb){
    const a = c.prof[cb.a], b = c.prof[cb.b];
    return a && b && I.rankOf(a.xp) >= cb.minLv && I.rankOf(b.xp) >= cb.minLv;
  });
}

/* 职业专属订单 */
function unitFor(def, lv, seed){
  const pool = [];
  if(def.id === 'alch'){
    I.PILLS.forEach(function(p){ if(p.grade <= Math.min(9, lv + 2)) pool.push({ id:p.id, name:p.name }); });
  } else if(def.id === 'herb' || def.id === 'mine' || def.id === 'cook'){
    I.MATS.forEach(function(m){ if(m.tier <= Math.min(9, lv + 2)) pool.push({ id:m.id, name:m.name }); });
  } else if(def.id === 'forge' || def.id === 'puppet' || def.id === 'array'){
    I.MATS.forEach(function(m){ if(m.tier >= 2 && m.tier <= Math.min(9, lv + 3)) pool.push({ id:m.id, name:m.name }); });
  } else {
    I.MATS.forEach(function(m){ if(m.tier <= Math.min(9, lv + 3)) pool.push({ id:m.id, name:m.name }); });
    I.PILLS.forEach(function(p){ if(p.grade <= Math.min(9, lv + 2)) pool.push({ id:p.id, name:p.name }); });
  }
  if(!pool.length) pool.push({ id:'m01', name:'青灵草' });
  return pool[Math.floor(rnd(seed, 'unit') * pool.length) % pool.length];
}
function orders(s){
  const c = ensure(s); const out = [];
  const month = nowMonth(s);
  const cycle = Math.floor(month / 3);
  I.PROFS.forEach(function(def){
    const p = c.prof[def.id]; if(!p) return;
    const lv = I.rankOf(p.xp);
    const arr = I.ORDERS[def.id] || [];
    if(!arr.length) return;
    const tpl = arr[Math.min(arr.length - 1, Math.floor(lv / 2))];
    const seed = seedOf(s) + '|' + def.id + '|' + cycle;
    const unit = unitFor(def, lv, seed);
    out.push({
      profId:def.id, profName:def.name, name:tpl.n, need:tpl.need,
      pay:Math.round(tpl.pay[0] + (tpl.pay[1] - tpl.pay[0]) * rnd(seed, 'pay')),
      xp:tpl.xp, unit:unit.id, unitName:unit.name, at:month
    });
  });
  return out;
}
function acceptOrder(s, profId){
  const c = ensure(s);
  if(c.order) return { ok:false, msg:'手上还有一单未交' };
  const list = orders(s);
  const o = list.filter(function(x){ return x.profId === profId; })[0];
  if(!o) return { ok:false, msg:'没有这门手艺的订单' };
  c.order = { profId:o.profId, name:o.name, need:o.need, pay:o.pay, xp:o.xp, unit:o.unit, unitName:o.unitName, at:o.at };
  return { ok:true, order:c.order, msg:'接下订单：' + o.name };
}
function finishOrder(s){
  const c = ensure(s); const o = c.order;
  if(!o) return { ok:false, msg:'没有进行中的订单' };
  if(api().bag(s, o.unit) < o.need) return { ok:false, msg:'还差 ' + (o.need - api().bag(s, o.unit)) + ' 份 ' + o.unitName };
  api().takeBag(s, o.unit, o.need);
  api().addMoney(s, o.pay);
  const r = train(s, o.profId, o.xp);
  c.order = null;
  return { ok:true, pay:o.pay, xp:o.xp, lv:r.lv, msg:'交付「' + o.name + '」，得灵石 ' + o.pay + '，熟练 +' + o.xp };
}

/* ══════════ 炼丹 ══════════ */
const QNAME = ['下品','中品','上品','极品','仙品'];
function alchOf(s){ return ensure(s).alch; }
function furnOf(s){ const a = ensure(s).alch; return I.FURNACE_BY_ID[a.furnace] || I.FURNACES[0]; }
function flameOf(s){ const a = ensure(s).alch; return I.FLAME_BY_ID[a.flame] || I.FLAMES[0]; }
function pillOf(s, id){
  if(I.PILL_BY_ID[id]) return I.PILL_BY_ID[id];
  const a = ensure(s).alch;
  for(let i = 0; i < a.custom.length; i++) if(a.custom[i].id === id) return a.custom[i];
  return null;
}
function isKnown(s, id){ return !!ensure(s).alch.known[id]; }
function estateFacLv(s, id){
  try { if(window.V10Estate && typeof V10Estate.facLv === 'function') return Math.max(0, Math.round(num(V10Estate.facLv(s, id), 0))); } catch(_){ void 0; }
  return 0;
}
function notifyCrafted(s, kind, info){
  try {
    const O = window.CYOpen && window.CYOpen.economy;
    if(O && typeof O.onCrafted === 'function') O.onCrafted(s, kind, info);
  } catch(_){ void 0; }
}
/* 丹药品质库存：与 s.bag 数量对账，外部寄售/服丹后自动补齐或裁剪，避免双账 */
function normQArr(arr){
  const out = [0, 0, 0, 0, 0];
  for(let i = 0; i < 5; i++) out[i] = Math.max(0, Math.round(num(arr && arr[i], 0)));
  return out;
}
function reconcileQ(a, bagCount, id){
  let arr = normQArr(a.qstock ? a.qstock[id] : null);
  let sum = arr.reduce(function(x, y){ return x + y; }, 0);
  if(sum < bagCount){ arr[1] += bagCount - sum; sum = bagCount; }
  else if(sum > bagCount){
    let cut = sum - bagCount;
    for(let i = 0; i < 5 && cut > 0; i++){ const take = Math.min(arr[i], cut); arr[i] -= take; cut -= take; }
  }
  if(bagCount <= 0){ delete a.qstock[id]; return [0, 0, 0, 0, 0]; }
  a.qstock[id] = arr;
  return arr.slice();
}
function qualityStock(s, id){
  const a = ensure(s).alch;
  const bagCount = api().bag(s, id);
  const raw = normQArr(a.qstock[id]);
  let sum = raw.reduce(function(x, y){ return x + y; }, 0);
  if(sum < bagCount) raw[1] += bagCount - sum;
  else if(sum > bagCount){ let cut = sum - bagCount; for(let i = 0; i < 5 && cut > 0; i++){ const t = Math.min(raw[i], cut); raw[i] -= t; cut -= t; } }
  return raw;
}
function consumePill(s, id, qty, minQuality){
  qty = Math.max(0, Math.round(num(qty, 0)));
  if(!qty) return { ok:true, qty:0, quality:0 };
  const a = ensure(s).alch;
  if(api().bag(s, id) < qty) return { ok:false, code:'missing', msg:'丹药不足' };
  const arr = reconcileQ(a, api().bag(s, id), id);
  const minQ = Math.max(1, Math.min(5, Math.round(num(minQuality, 1))));
  let left = qty, picked = 0, weighted = 0;
  const plan = arr.slice();
  for(let q = minQ - 1; q < 5 && left > 0; q++){
    const take = Math.min(plan[q], left);
    if(take > 0){ plan[q] -= take; left -= take; picked += take; weighted += take * (q + 1); }
  }
  if(left > 0) return { ok:false, code:'quality', msg:'达标丹药不足（需 ' + minQ + ' 品以上，缺 ' + left + ' 枚）' };
  api().takeBag(s, id, qty);
  const rest = plan.reduce(function(x, y){ return x + y; }, 0);
  if(rest <= 0) delete a.qstock[id]; else a.qstock[id] = plan;
  return { ok:true, qty:qty, quality:Math.round(weighted / qty * 10) / 10, minQuality:minQ };
}

function costOf(s, pillId, batch){
  const p = pillOf(s, pillId); if(!p) return null;
  batch = Math.max(1, Math.min(9, Math.round(num(batch, 1))));
  const cut = clamp(bonusOf(s, 'cost'), 0, 0.6);
  const mats = p.recipe.mat.map(function(m){
    return { id:m[0], name:(I.MAT_BY_ID[m[0]] || {}).name || m[0], qty:Math.max(1, Math.ceil(m[1] * batch * (1 - cut))) };
  });
  return { mats:mats, stones:Math.round(p.recipe.stones * batch * (1 - cut)), batch:batch };
}

function subOptions(s, matId){
  const m = I.MAT_BY_ID[matId]; if(!m) return [];
  const out = [];
  I.MATS.forEach(function(x){
    if(x.tier > m.tier && x.tier <= m.tier + 2 && api().bag(s, x.id) > 0) out.push(x);
  });
  return out;
}

function brew(s, pillId, opts){
  opts = opts || {};
  const c = ensure(s), a = c.alch;
  const p = pillOf(s, pillId);
  if(!p) return { ok:false, success:false, code:'unknown_pill', attempted:0, succeeded:0, failed:0, produced:0, output:null, msg:'没有这张丹方' };
  if(!a.known[pillId]) return { ok:false, success:false, code:'missing_recipe', attempted:0, succeeded:0, failed:0, produced:0, output:null, msg:'尚未掌握这张丹方' };
  const batch = Math.max(1, Math.min(9, Math.round(num(opts.batch, 1))));
  const cost = costOf(s, pillId, batch);
  /* 药材替代：用高一两阶的药材按双倍数量替代 */
  const use = [];
  for(let i = 0; i < cost.mats.length; i++){
    const m = cost.mats[i];
    let key = m.id, qty = m.qty;
    const sub = opts.sub && opts.sub[m.id];
    if(sub && I.MAT_BY_ID[sub] && I.MAT_BY_ID[sub].tier > I.MAT_BY_ID[m.id].tier){
      key = sub; qty = m.qty * 2;
    }
    use.push({ id:key, qty:qty, name:(I.MAT_BY_ID[key] || {}).name || key });
  }
  for(let i = 0; i < use.length; i++){
    const have = api().bag(s, use[i].id);
    if(have < use[i].qty) return { ok:false, success:false, code:'missing_material', attempted:0, succeeded:0, failed:0, produced:0, output:null, msg:'缺 ' + use[i].name + ' ×' + (use[i].qty - have) };
  }
  if(api().money(s) < cost.stones) return { ok:false, success:false, code:'missing_money', attempted:0, succeeded:0, failed:0, produced:0, output:null, msg:'灵石不足（需 ' + cost.stones + '）' };

  /* 扣料（先校验后扣除，原子） */
  for(let i = 0; i < use.length; i++) api().takeBag(s, use[i].id, use[i].qty);
  api().addMoney(s, -cost.stones);
  a.seq += 1;
  const seed = seedOf(s) + '|brew|' + a.seq;

  const b = bonusMap(s);
  const f = furnOf(s), fl = flameOf(s);
  const quick = !!opts.quick;
  let heat = p.recipe.fire, spread = 0;
  if(!quick && Array.isArray(opts.heat) && opts.heat.length){
    const hs = opts.heat.map(function(x){ return clamp(Math.round(num(x, 1)), 1, 5); });
    heat = hs.reduce(function(x, y){ return x + y; }, 0) / hs.length;
    spread = Math.max.apply(null, hs) - Math.min.apply(null, hs);
  }
  const dev = Math.abs(heat - p.recipe.fire);
  const roomLv = estateFacLv(s, 'alchRoom');
  let succ = 0.88 - 0.12 * dev - 0.03 * spread + num(b.success, 0) + num(f.success, 0) + num(fl.success, 0) + 0.01 * levelOf(s, 'alch') + 0.02 * roomLv;
  if(f.grade < p.recipe.furnace) succ -= 0.22;
  const capBatch = Math.max(1, Math.round(num(f.qty, 1)));
  if(batch > capBatch) succ -= 0.05 * (batch - capBatch);
  if(quick) succ -= 0.02;
  succ = clamp(succ, 0.05, 0.99);
  const ok = rnd(seed, 's') < succ;
  if(!ok){
    a.log.unshift({ at:nowMonth(s), t:'炸炉', text:'炼制「' + p.name + '」火候失准，一炉皆毁。' });
    if(a.log.length > 30) a.log.length = 30;
    return { ok:false, success:false, code:'failed', failure:'burst', attempted:1, succeeded:0, failed:1, produced:0, output:null,
      consumed:{ mats:use, stones:cost.stones }, remedy:'retry', msg:'炸炉！「' + p.name + '」一炉皆毁', chance:succ };
  }
  const qRoll = rnd(seed, 'q');
  let qs = 0.12 + num(b.quality, 0) + num(fl.quality, 0) + qRoll * 0.55 +
    (quick ? -0.06 : (dev === 0 ? 0.16 : 0) + (spread === 0 ? 0.05 : 0)) + 0.025 * roomLv;
  const quality = qs >= 0.95 ? 5 : qs >= 0.75 ? 4 : qs >= 0.5 ? 3 : qs >= 0.28 ? 2 : 1;
  let count = batch;
  if(rnd(seed, 'd') < num(b.double, 0)) count *= 2;
  let tribulation = false, tribNote = '';
  if(quality >= 5 && p.grade >= 7){
    tribulation = true;
    const survive = rnd(seed, 't') < 0.45 + 0.04 * levelOf(s, 'alch');
    if(!survive){ count = Math.max(1, Math.round(count / 2)); tribNote = '丹劫降临，半数丹丸被天雷击碎！'; }
    else tribNote = '丹劫降临，丹丸历雷而不毁，气息更胜往昔！';
  }
  reconcileQ(a, api().bag(s, pillId), pillId);
  api().addBag(s, pillId, count);
  const qAfter = normQArr(a.qstock[pillId]);
  qAfter[quality - 1] += count;
  a.qstock[pillId] = qAfter;
  const xp = Math.round((p.xp || 6) * count * (1 + (quality - 1) * 0.15));
  train(s, 'alch', xp);
  a.log.unshift({ at:nowMonth(s), t:'成丹', text:'炼制「' + p.name + '」×' + count + '（' + QNAME[quality - 1] + '）' + (tribNote ? ' · ' + tribNote : '') });
  if(a.log.length > 30) a.log.length = 30;
  c.stats.brewed = num(c.stats.brewed, 0) + count;
  const out = { id:pillId, name:p.name, count:count, quality:quality, qualityName:QNAME[quality - 1] };
  notifyCrafted(s, 'brew', { id:pillId, name:p.name, count:count, quality:quality, qualityName:QNAME[quality - 1], seq:a.seq, at:nowMonth(s), xp:xp });
  return { ok:true, success:true, code:'ok', attempted:1, succeeded:1, failed:0, produced:count, output:out,
    pillId:pillId, name:p.name, count:count, quality:quality,
    qualityName:QNAME[quality - 1], chance:succ, tribulation:tribulation, tribNote:tribNote, xp:xp,
    msg:'成丹「' + p.name + '」×' + count + '（' + QNAME[quality - 1] + '）' };
}

function brewBatch(s, pillId, n){
  n = Math.max(1, Math.min(30, Math.round(num(n, 1))));
  const results = [];
  let total = 0, attempted = 0, succeeded = 0, failed = 0, stopped = '';
  const qualities = {};
  for(let i = 0; i < n; i++){
    const r = brew(s, pillId, { quick:true, batch:1 });
    results.push(r);
    if(r.attempted) attempted++;
    if(r.ok){
      succeeded++; total += r.count;
      qualities[r.quality] = (qualities[r.quality] || 0) + r.count;
    } else if(r.code === 'failed'){
      failed++;
    } else {
      stopped = r.code || 'missing';
      break;
    }
  }
  return { ok:total > 0, code:total > 0 ? 'ok' : (stopped || (failed ? 'failed' : 'missing')),
    attempted:attempted, succeeded:succeeded, failed:failed, produced:total, count:total, qualities:qualities,
    output:total > 0 ? { id:pillId, total:total, qualities:qualities } : null, results:results,
    msg:total > 0 ? '快捷炼制共得 ' + total + ' 枚（成功 ' + succeeded + '/' + attempted + ' 炉）' : '材料不足或火候不合' };
}

function toggleAuto(s, pillId){
  const a = ensure(s).alch;
  if(!pillId){ a.auto = null; return { ok:true, auto:null, msg:'已停自动炼丹' }; }
  if(!a.known[pillId]) return { ok:false, msg:'尚未掌握该丹方' };
  a.auto = a.auto === pillId ? null : pillId;
  return { ok:true, auto:a.auto, msg:a.auto ? '开启自动炼制：' + (pillOf(s, pillId) || {}).name : '已停自动炼丹' };
}

function learnRecipe(s, pillId){
  const a = ensure(s).alch; const p = pillOf(s, pillId);
  if(!p) return { ok:false, msg:'没有这张丹方' };
  if(a.known[pillId]) return { ok:false, msg:'已经掌握' };
  const cost = 400 * p.grade * p.grade;
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  a.known[pillId] = 1;
  return { ok:true, cost:cost, msg:'花费 ' + cost + ' 灵石购得丹方「' + p.name + '」' };
}

function addFrag(s, pillId, n){
  const a = ensure(s).alch; const p = I.PILL_BY_ID[pillId];
  if(!p) return { ok:false, msg:'没有这张残方' };
  if(!p.frag) return { ok:false, msg:'此方无需残片' };
  a.frag[pillId] = Math.max(0, Math.round(num(a.frag[pillId], 0) + Math.max(1, Math.round(num(n, 1)))));
  return { ok:true, count:a.frag[pillId], need:p.frag, msg:'得残方碎片「' + p.name + '」' + a.frag[pillId] + '/' + p.frag };
}

function repairFrag(s, pillId){
  const a = ensure(s).alch; const p = I.PILL_BY_ID[pillId];
  if(!p) return { ok:false, msg:'没有这张残方' };
  if(a.known[pillId]) return { ok:false, msg:'已经掌握' };
  if(!p.frag) return { ok:false, msg:'此方无残片' };
  const have = Math.round(num(a.frag[pillId], 0));
  if(have < p.frag) return { ok:false, msg:'残片不足（' + have + '/' + p.frag + '）' };
  const luck = bonusOf(s, 'fragLuck');
  if(luck < 1 && rnd(seedOf(s) + '|frag|' + pillId + '|' + have, 'r') > clamp(0.55 + luck, 0, 1)){
    a.frag[pillId] = Math.max(0, have - 2);
    return { ok:false, msg:'推演失败，损毁 2 枚残片' };
  }
  a.frag[pillId] = have - p.frag;
  a.known[pillId] = 1;
  train(s, 'alch', 20 + p.grade * 10);
  return { ok:true, msg:'残方「' + p.name + '」修复完成，已可开炉' };
}

function setFurnace(s, id){ const a = ensure(s).alch; if(!I.FURNACE_BY_ID[id] || a.furnaces.indexOf(id) < 0) return { ok:false, msg:'没有这尊丹炉' }; a.furnace = id; return { ok:true, msg:'换用「' + I.FURNACE_BY_ID[id].name + '」' }; }
function setFlame(s, id){ const a = ensure(s).alch; if(!I.FLAME_BY_ID[id] || a.flames.indexOf(id) < 0) return { ok:false, msg:'没有这种异火' }; a.flame = id; return { ok:true, msg:'换用「' + I.FLAME_BY_ID[id].name + '」' }; }
function addFurnace(s, id){ const a = ensure(s).alch; if(!I.FURNACE_BY_ID[id]) return { ok:false, msg:'没有这尊丹炉' }; if(a.furnaces.indexOf(id) >= 0) return { ok:false, msg:'已有' }; a.furnaces.push(id); a.furnace = id; return { ok:true, msg:'获得丹炉「' + I.FURNACE_BY_ID[id].name + '」' }; }
function addFlame(s, id){ const a = ensure(s).alch; if(!I.FLAME_BY_ID[id]) return { ok:false, msg:'没有这种异火' }; if(a.flames.indexOf(id) >= 0) return { ok:false, msg:'已有' }; a.flames.push(id); a.flame = id; return { ok:true, msg:'收服异火「' + I.FLAME_BY_ID[id].name + '」' }; }

/* 自创丹方：任意两张已掌握丹方推演新方 */
function createRecipe(s, idA, idB){
  const c = ensure(s), a = c.alch;
  const p1 = pillOf(s, idA), p2 = pillOf(s, idB);
  if(!p1 || !p2) return { ok:false, msg:'丹方不存在' };
  if(!a.known[idA] || !a.known[idB]) return { ok:false, msg:'两张丹方都要先掌握' };
  if(idA === idB) return { ok:false, msg:'需两张不同的丹方' };
  const key = [idA, idB].sort().join('+');
  for(let i = 0; i < a.custom.length; i++) if(a.custom[i].from === key) return { ok:true, pill:a.custom[i], exists:true, msg:'这门自创丹方已存在：' + a.custom[i].name };
  const grade = clamp(Math.ceil((p1.grade + p2.grade) / 2) + 1, 1, 9);
  const cost = grade * grade * 800;
  if(api().money(s) < cost) return { ok:false, msg:'推演需灵石 ' + cost };
  api().addMoney(s, -cost);
  const eff = {};
  ['qi','hp','insight','lifeMonths','breakBonus','atk','def','cleanse','toxCut','beastPower','soul','fortune','dodge','luck','mutation'].forEach(function(k){
    const v = num(p1.effect[k], 0) + num(p2.effect[k], 0);
    if(!v) return;
    const frac = (k === 'breakBonus' || k === 'dodge' || k === 'toxCut' || k === 'beastPower' || k === 'luck');
    eff[k] = frac ? Math.round(v * 0.6 * 100) / 100 : Math.round(v * 0.6);
  });
  if(eff.atk || eff.def) eff.dur = Math.max(num(p1.effect.dur, 0), num(p2.effect.dur, 0), 6);
  if(!Object.keys(eff).length) eff.qi = 10 * grade;
  a.cseq += 1;
  const cp = { id:'cp' + a.cseq, name:p1.name.slice(0, 2) + '·' + p2.name.slice(-2), custom:true, from:key,
    type:p1.type, typeName:'自创', grade:grade, effect:eff, tox:grade, tol:Math.max(1, Math.round(grade * 0.8)),
    price:Math.round((p1.price + p2.price) * 1.4),
    recipe:{ mat:(p1.grade >= p2.grade ? p1.recipe.mat : p2.recipe.mat).map(function(x){ return [x[0], x[1]]; }),
      stones:Math.round((p1.recipe.stones + p2.recipe.stones) * 0.8),
      fire:p1.grade >= p2.grade ? p1.recipe.fire : p2.recipe.fire,
      furnace:Math.min(8, Math.max(p1.recipe.furnace, p2.recipe.furnace)) },
    xp:10 + grade * 6, desc:I.effText(eff) };
  a.custom.push(cp);
  a.known[cp.id] = 1;
  return { ok:true, pill:cp, msg:'推演出自创丹方「' + cp.name + '」' };
}

/* 丹药融合：消耗两枚丹药，合成一枚更高阶的融合丹 */
function fuse(s, idA, idB){
  const a = ensure(s).alch;
  const p1 = pillOf(s, idA), p2 = pillOf(s, idB);
  if(!p1 || !p2) return { ok:false, msg:'丹药不存在' };
  if(api().bag(s, idA) < 1 || api().bag(s, idB) < 1) return { ok:false, msg:'丹药不足' };
  const key = [idA, idB].sort().join('+');
  let cp = null;
  for(let i = 0; i < a.custom.length; i++) if(a.custom[i].from === key && a.custom[i].fused) cp = a.custom[i];
  api().takeBag(s, idA, 1); api().takeBag(s, idB, 1);
  if(!cp){
    const grade = clamp(Math.max(p1.grade, p2.grade) + 1, 1, 9);
    const eff = {};
    ['qi','hp','insight','lifeMonths','breakBonus','cleanse','soul','fortune'].forEach(function(k){
      const v = num(p1.effect[k], 0) + num(p2.effect[k], 0);
      if(v) eff[k] = (k === 'breakBonus') ? Math.round(v * 0.5 * 100) / 100 : Math.round(v * 0.5);
    });
    if(!Object.keys(eff).length) eff.qi = 12 * grade;
    a.cseq += 1;
    cp = { id:'cf' + a.cseq, name:'融·' + p1.name.slice(0, 2) + p2.name.slice(-2), custom:true, fused:true, from:key,
      type:'mutant', typeName:'融合', grade:grade, effect:eff, tox:grade + 2, tol:grade, price:Math.round((p1.price + p2.price) * 1.5),
      recipe:{ mat:(p1.grade >= p2.grade ? p1.recipe.mat : p2.recipe.mat).map(function(x){ return [x[0], x[1]]; }),
        stones:Math.round((p1.recipe.stones + p2.recipe.stones) * 0.9),
        fire:p1.grade >= p2.grade ? p1.recipe.fire : p2.recipe.fire, furnace:Math.min(8, Math.max(p1.recipe.furnace, p2.recipe.furnace)) },
      xp:12 + grade * 6, desc:I.effText(eff) };
    a.custom.push(cp); a.known[cp.id] = 1;
  }
  api().addBag(s, cp.id, 1);
  train(s, 'alch', 15);
  return { ok:true, pill:cp, msg:'融合得「' + cp.name + '」×1' };
}

/* 服用丹药：丹毒 / 抗药性 / 药性冲突 全部在此结算 */
const CONFLICT = { qi:'cleanse', cleanse:'qi', break:'buff', buff:'break', mutant:'cleanse', soul:'beast', beast:'soul' };
function take(s, pillId, n){
  const rawN = Number(n);
  if(!isFinite(rawN) || rawN <= 0 || Math.floor(rawN) !== rawN) return { ok:false, code:'bad_qty', msg:'服用数量须为正整数' };
  n = Math.min(99, Math.round(rawN));
  const c = ensure(s), a = c.alch;
  const p = pillOf(s, pillId);
  if(!p) return { ok:false, msg:'没有这种丹药' };
  if(api().bag(s, pillId) < n) return { ok:false, msg:'丹药不足' };
  const arrT = reconcileQ(a, api().bag(s, pillId), pillId);
  let leftT = n;
  for(let qi = 0; qi < 5 && leftT > 0; qi++){ const tk = Math.min(arrT[qi], leftT); arrT[qi] -= tk; leftT -= tk; }
  if(arrT.reduce(function(x, y){ return x + y; }, 0) <= 0) delete a.qstock[pillId]; else a.qstock[pillId] = arrT;
  api().takeBag(s, pillId, n);
  const b = bonusMap(s);
  const tol = num(a.tol[pillId], 0);
  const tolMul = 1 / (1 + tol * 0.12);
  const poisonMul = a.poison >= 100 ? 0.5 : 1;
  const conflict = a.lastType && CONFLICT[a.lastType] === p.type && num(a.lastAt, 0) === nowMonth(s);
  let mul = tolMul * poisonMul * n * (conflict ? 0.6 : 1);
  const e = p.effect, applied = {};
  if(e.qi){ const v = Math.round(e.qi * mul); api().addQi(s, v); applied.qi = v; }
  if(e.hp){ const v = Math.round(e.hp * mul); s.hp = Math.max(0, Math.round(num(s.hp, 0) + v)); applied.hp = v; }
  if(e.mp){ const v = Math.round(e.mp * mul); s.mp = Math.max(0, Math.round(num(s.mp, 0) + v)); applied.mp = v; }
  if(e.insight){ const v = Math.max(1, Math.round(e.insight * mul)); api().addInsight(s, v); applied.insight = v; }
  if(e.lifeMonths){ const v = Math.round(e.lifeMonths * mul); s.lifeBonusMonths = num(s.lifeBonusMonths, 0) + v; applied.lifeMonths = v; }
  if(e.breakBonus){ a.breakBonus = num(a.breakBonus, 0) + Math.round(e.breakBonus * mul * 1000) / 1000; applied.breakBonus = e.breakBonus; }
  if(e.atk || e.def || e.dodge){
    a.buffs.push({ atk:Math.round(num(e.atk, 0) * mul), def:Math.round(num(e.def, 0) * mul),
      dodge:Math.round(num(e.dodge, 0) * mul * 1000) / 1000, until:nowMonth(s) + Math.max(1, Math.round(num(e.dur, 6))), at:nowMonth(s) });
    applied.buff = true;
  }
  if(e.cleanse){ const v = Math.round(e.cleanse * mul); a.poison = Math.max(0, a.poison - v); applied.cleanse = v; }
  if(e.toxCut){ a.poison = Math.max(0, a.poison * (1 - clamp(e.toxCut, 0, 0.8))); applied.toxCut = e.toxCut; }
  if(e.soul){ c.mods = c.mods || {}; c.mods.soul = num(c.mods.soul, 0) + Math.round(e.soul * mul); applied.soul = e.soul; }
  if(e.beastPower){ c.mods = c.mods || {}; c.mods.beastPower = num(c.mods.beastPower, 0) + e.beastPower * mul; applied.beastPower = e.beastPower; }
  if(e.fortune){ c.mods = c.mods || {}; c.mods.fortune = num(c.mods.fortune, 0) + Math.round(e.fortune * mul); applied.fortune = e.fortune; }
  if(e.luck){ c.mods = c.mods || {}; c.mods.luck = num(c.mods.luck, 0) + e.luck * mul; applied.luck = e.luck; }
  if(e.mutation){ c.mods = c.mods || {}; c.mods.mutation = num(c.mods.mutation, 0) + Math.round(e.mutation * mul); applied.mutation = e.mutation; }
  a.tol[pillId] = tol + 1;
  a.poison = clamp(a.poison + p.tox * n * (1 - clamp(num(b.toxRes, 0), 0, 0.8)) + (conflict ? 10 * n : 0), 0, 9999);
  a.lastType = p.type; a.lastAt = nowMonth(s);
  c.stats.taken = num(c.stats.taken, 0) + n;
  return { ok:true, applied:applied, poison:a.poison, tol:a.tol[pillId], conflict:conflict,
    msg:'服下「' + p.name + '」×' + n + (conflict ? '（药性相冲，药力大减）' : '') + (a.poison >= 100 ? ' · 丹毒缠身！' : '') };
}

/* ══════════ 炼器与装备 ══════════ */
function forgeOf(s){ return ensure(s).forge; }
function eqDef(it){ return (it && I.EQUIP_BY_ID[it.base]) || null; }
function matTierStock(s, t){ let n = 0; I.matsOfTier(t).forEach(function(m){ n += api().bag(s, m.id); }); return n; }
function takeMatTier(s, t, n){
  const list = I.matsOfTier(t);
  for(let i = 0; i < list.length && n > 0; i++){
    const have = api().bag(s, list[i].id); if(!have) continue;
    const use = Math.min(have, n); api().takeBag(s, list[i].id, use); n -= use;
  }
  return n;
}
function forgePrice(grade){ return Math.round(420 * Math.pow(3, grade - 1)); }
function enhCost(it){ return Math.round(forgePrice(eqDef(it).grade) * 0.08 * (it.enh + 1)); }
function itemQualityName(q){ return q >= 1.18 ? '天工' : q >= 1.1 ? '上乘' : q >= 0.98 ? '精良' : '普通'; }
function itemStats(it){
  const d = eqDef(it); if(!d) return {};
  const mul = num(it.q, 1) * (1 + 0.11 * num(it.enh, 0)) * (1 + 0.06 * num(it.refine, 0)) * (1 + 0.03 * num(it.spirit && it.spirit.lv, 0));
  const out = {};
  Object.keys(d.stats).forEach(function(k){
    if(k === 'crit' || k === 'dodge' || k === 'resist' || k === 'pen') out[k] = Math.round(d.stats[k] * mul * 1000) / 1000;
    else out[k] = Math.round(d.stats[k] * mul);
  });
  return out;
}
function affixMul(it){
  const out = {};
  (it.affix || []).forEach(function(a){
    const def = I.AFFIX_BY_ID[a.id]; if(!def) return;
    out[def.key] = num(out[def.key], 0) + num(a.v, def.v);
  });
  return out;
}
function itemPower(it){
  const st = itemStats(it), am = affixMul(it);
  let p = 0;
  Object.keys(st).forEach(function(k){ p += num(st[k], 0) * (k === 'atk' ? 4 : k === 'def' ? 3.2 : k === 'hp' ? 0.35 : k === 'mp' ? 0.15 : k === 'speed' ? 2 : 120); });
  Object.keys(am).forEach(function(k){ p += num(am[k], 0) * 2.2; });
  p *= 1 + num(it.spirit && it.spirit.lv, 0) * 0.08;
  if(it.mech) p *= 1.25;
  if(it.enchant) p *= 1.12;
  return Math.round(p);
}
function newItem(f, d, q, month, extra){
  f.seq = Math.round(num(f.seq, 1)) + 1;
  const it = {
    uid:'i' + f.seq, base:d.id, slot:d.slot, grade:d.grade, q:Math.round(q * 1000) / 1000,
    enh:0, refine:0, affix:[], gems:0, enchant:null, lock:false, fav:false,
    spirit:{ lv:0, awake:0 }, at:month
  };
  if(extra && extra.mech && d.mech) it.mech = d.mech, it.mp = d.mp;
  f.items.push(it);
  if(f.items.length > 240){
    const idx = f.items.findIndex(function(x){ return !x.lock && !x.fav; });
    if(idx >= 0) f.items.splice(idx, 1);
  }
  return it;
}
function findItem(s, uid){ return forgeOf(s).items.filter(function(x){ return x.uid === uid; })[0] || null; }
function randAffix(seed, grade){
  const pool = I.AFFIXES.filter(function(a){ return a.tier <= clamp(1 + Math.floor(grade / 2), 1, 7) && a.tier >= Math.max(1, Math.floor(grade / 2) - 1); });
  if(!pool.length) return null;
  const a = pool[Math.floor(rnd(seed, 'af') * pool.length) % pool.length];
  return { id:a.id, v:Math.round(a.v * (0.8 + rnd(seed, 'afv') * 0.5) * 100) / 100 };
}

/* 打造：以炼材开炉，成功则成器 */
function forgeItem(s, equipId, opts){
  opts = opts || {};
  const c = ensure(s), f = c.forge;
  const d = I.EQUIP_BY_ID[equipId];
  if(!d) return { ok:false, success:false, code:'missing_blueprint', attempted:0, succeeded:0, failed:0, produced:0, output:null, msg:'没有这张图纸' };
  const tier = Math.max(1, d.grade);
  const need = 2 + Math.floor(d.grade / 3);
  if(matTierStock(s, tier) < need) return { ok:false, success:false, code:'missing_material', attempted:0, succeeded:0, failed:0, produced:0, output:null, msg:'缺 ' + tier + ' 阶炼材，需 ' + need + ' 份' };
  const stones = Math.round(forgePrice(d.grade) * 0.35);
  if(api().money(s) < stones) return { ok:false, success:false, code:'missing_money', attempted:0, succeeded:0, failed:0, produced:0, output:null, msg:'灵石不足（需 ' + stones + '）' };
  const b = bonusMap(s);
  const roomLv = estateFacLv(s, 'forgeRoom');
  const rate = clamp(0.74 + num(b.forgeRate, 0) + 0.012 * levelOf(s, 'forge') - 0.035 * Math.max(0, d.grade - 5) + 0.02 * roomLv, 0.05, 0.98);
  takeMatTier(s, tier, need);
  api().addMoney(s, -stones);
  f.seq += 1;
  const seed = seedOf(s) + '|forge|' + f.seq;
  if(rnd(seed, 'ok') > rate){
    c.stats.failForge = num(c.stats.failForge, 0) + 1;
    const failId = 'ff' + f.seq;
    f.failures.unshift({ id:failId, equipId:equipId, name:d.name, tier:tier, mats:need, stones:stones, at:nowMonth(s), salvaged:false, seq:f.seq });
    if(f.failures.length > 20) f.failures.length = 20;
    return { ok:false, success:false, code:'failed', failure:'forge_failed', attempted:1, succeeded:0, failed:1, produced:0, output:null,
      failureId:failId, consumed:{ tier:tier, mats:need, stones:stones }, remedy:'salvage',
      msg:'炉火不济，「' + d.name + '」炼废了，炼材尽毁（可回收残料）', chance:rate };
  }
  const q = clamp(0.9 + rnd(seed, 'q') * 0.26 + num(b.affixRoll, 0) * 0.2 + (d.kind === 'famous' ? 0.04 : 0) + 0.015 * roomLv, 0.8, 1.3);
  const it = newItem(f, d, q, nowMonth(s));
  if(d.mech) it.mech = d.mech, it.mp = d.mp;
  const slots = 1 + Math.floor((d.grade - 1) / 3) + (opts.socket ? 1 : 0);
  it.sockets = clamp(slots, 1, 3);
  const affixN = (d.grade >= 4 ? 1 : 0) + (rnd(seed, 'an') < 0.35 + num(b.affixRoll, 0) ? 1 : 0) + (d.kind === 'famous' ? 1 : 0);
  for(let i = 0; i < affixN; i++){
    const af = randAffix(seed + '|' + i, d.grade); if(af) it.affix.push(af);
  }
  train(s, 'forge', 8 + d.grade * 5);
  c.stats.forged = num(c.stats.forged, 0) + 1;
  const out = { uid:it.uid, base:d.id, name:d.name, quality:itemQualityName(q), q:it.q, power:itemPower(it) };
  notifyCrafted(s, 'forge', { id:d.id, uid:it.uid, name:d.name, quality:itemQualityName(q), q:it.q, power:itemPower(it), seq:f.seq, at:nowMonth(s) });
  return { ok:true, success:true, code:'ok', attempted:1, succeeded:1, failed:0, produced:1, output:out,
    item:it, uid:it.uid, name:d.name, quality:itemQualityName(q), power:itemPower(it),
    msg:'开炉成器「' + d.name + '」（' + itemQualityName(q) + '），威力 ' + itemPower(it) };
}
function salvageForge(s, failureId){
  const c = ensure(s), f = c.forge;
  const rec = f.failures.filter(function(x){ return x.id === failureId; })[0];
  if(!rec) return { ok:false, code:'missing', msg:'没有这条炼废记录' };
  if(rec.salvaged) return { ok:false, code:'salvaged', msg:'这批残料已经回收过了' };
  rec.salvaged = true;
  const list = I.matsOfTier(Math.max(1, Math.min(9, rec.tier)));
  const back = Math.max(1, Math.round(num(rec.mats, 0) * 0.4));
  const got = [];
  for(let i = 0; i < back && list.length; i++){
    const m = list[Math.floor(rnd(seedOf(s) + '|salv|' + rec.id + '|' + i, 'm') * list.length) % list.length];
    api().addBag(s, m.id, 1);
    got.push(m.name);
  }
  const refund = Math.max(0, Math.round(num(rec.stones, 0) * 0.2));
  if(refund > 0) api().addMoney(s, refund);
  train(s, 'forge', 4);
  return { ok:true, mats:back, names:got, stones:refund, msg:'回收残料 ×' + back + (refund ? '，退回灵石 ' + refund : '') };
}

/* 强化：+1 ~ +15，失败可能降级（可用护器符） */
function enhance(s, uid, useProtect){
  const c = ensure(s), f = c.forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  if(it.enh >= 15) return { ok:false, msg:'已至 +15，再无可强' };
  const cost = Math.max(20, enhCost(it)), tier = Math.max(1, Math.min(9, Math.ceil(it.grade / 2)));
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  if(matTierStock(s, tier) < 1) return { ok:false, msg:'缺 ' + tier + ' 阶炼材 1 份' };
  const b = bonusMap(s);
  const rate = clamp(0.95 - it.enh * 0.055 + num(b.forgeRate, 0) * 0.5, 0.15, 0.99);
  api().addMoney(s, -cost); takeMatTier(s, tier, 1);
  f.seq += 1;
  const seed = seedOf(s) + '|enh|' + f.seq;
  if(rnd(seed, 'ok') > rate){
    let broke = false;
    if(useProtect && api().bag(s, 'v10_protect') > 0){ api().takeBag(s, 'v10_protect', 1); }
    else if(it.enh >= 5){ it.enh -= 1; broke = true; }
    return { ok:false, success:false, downgraded:broke, enh:it.enh, chance:rate,
      msg:broke ? '强化失败，「' + eqDef(it).name + '」跌至 +' + it.enh : '强化失败，器物无损' };
  }
  it.enh += 1;
  train(s, 'forge', 10 + it.grade);
  return { ok:true, success:true, enh:it.enh, chance:rate, power:itemPower(it), msg:'「' + eqDef(it).name + '」强化至 +' + it.enh };
}

/* 精炼：提升基础威力倍率 */
function refineItem(s, uid){
  const c = ensure(s), f = c.forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  if(it.refine >= 9) return { ok:false, msg:'精炼已满' };
  const cost = Math.round(forgePrice(it.grade) * 0.2 * (it.refine + 1));
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  if(matTierStock(s, Math.min(9, it.grade)) < 2) return { ok:false, msg:'缺 ' + it.grade + ' 阶炼材 2 份' };
  api().addMoney(s, -cost); takeMatTier(s, it.grade, 2);
  it.refine += 1;
  train(s, 'forge', 12 + it.grade);
  return { ok:true, refine:it.refine, power:itemPower(it), msg:'「' + eqDef(it).name + '」精炼至第 ' + it.refine + ' 重' };
}

/* 镶嵌：把宝石（词条）镶入孔位 */
function addGem(s, affixId, n){
  const c = ensure(s); const a = I.AFFIX_BY_ID[affixId]; if(!a) return { ok:false, msg:'没有这种宝石' };
  c.forge.gems = c.forge.gems || {};
  c.forge.gems[affixId] = Math.max(0, Math.round(num(c.forge.gems[affixId], 0) + Math.max(1, Math.round(num(n, 1)))));
  return { ok:true, count:c.forge.gems[affixId], msg:'得「' + a.name + '」×' + n };
}
function socketGem(s, uid, affixId){
  const f = ensure(s).forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  const a = I.AFFIX_BY_ID[affixId]; if(!a) return { ok:false, msg:'没有这种宝石' };
  const have = num((f.gems || {})[affixId], 0);
  if(have < 1) return { ok:false, msg:'没有「' + a.name + '」' };
  const max = num(it.sockets, 1) + (bonusOf(s, 'socketMax') > 0 ? 1 : 0);
  if((it.affix || []).length >= max) return { ok:false, msg:'孔位已满（' + max + '）' };
  f.gems[affixId] = have - 1;
  it.affix.push({ id:affixId, v:a.v, gem:true });
  return { ok:true, affix:it.affix.slice(), power:itemPower(it), msg:'镶嵌「' + a.name + '」成功' };
}
function socketPrice(s, uid){ const it = findItem(s, uid); return it ? Math.round(forgePrice(it.grade) * 0.05) : 0; }

/* 附魔：为器物附加元素特效 */
function enchantItem(s, uid, key){
  const f = ensure(s).forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  if(!I.PROCS[key]) return { ok:false, msg:'没有这种附魔' };
  const cost = Math.round(forgePrice(it.grade) * 0.12);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  api().addMoney(s, -cost);
  it.enchant = key;
  train(s, 'forge', 6 + it.grade);
  return { ok:true, enchant:key, power:itemPower(it), msg:'「' + eqDef(it).name + '」附上「' + I.PROCS[key][0] + '」' };
}
function procOf(it){
  if(it.enchant) return { key:it.enchant, v:Math.round(I.PROCS[it.enchant][1] * (1 + it.grade * 0.12) * 1000) / 1000 };
  const d = eqDef(it); return d && d.proc ? d.proc : null;
}

/* 洗练：重掷词条 */
function rerollItem(s, uid){
  const c = ensure(s), f = c.forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  const cost = Math.round(forgePrice(it.grade) * 0.1);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  if(!(it.affix || []).length) return { ok:false, msg:'此器没有可洗练的词条' };
  api().addMoney(s, -cost);
  f.seq += 1;
  const seed = seedOf(s) + '|rr|' + f.seq;
  const n = it.affix.length;
  it.affix = [];
  for(let i = 0; i < n; i++){ const af = randAffix(seed + '|' + i, it.grade); if(af) it.affix.push(af); }
  return { ok:true, affix:it.affix.slice(), power:itemPower(it), msg:'洗练完成，词条焕然一新' };
}

/* 重铸：重掷品质 */
function recastItem(s, uid){
  const f = ensure(s).forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  const cost = Math.round(forgePrice(it.grade) * 0.15);
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  if(matTierStock(s, Math.min(9, it.grade)) < 1) return { ok:false, msg:'缺 ' + it.grade + ' 阶炼材 1 份' };
  api().addMoney(s, -cost); takeMatTier(s, it.grade, 1);
  f.seq += 1;
  const b = bonusMap(s);
  const q = clamp(0.9 + rnd(seedOf(s) + '|rc|' + f.seq, 'q') * 0.3 + num(b.affixRoll, 0) * 0.2, 0.8, 1.32);
  it.q = Math.round(q * 1000) / 1000;
  return { ok:true, q:it.q, quality:itemQualityName(q), power:itemPower(it), msg:'重铸完成，品相为「' + itemQualityName(q) + '」' };
}

/* 熔炼：化器还材 */
function smeltItem(s, uid){
  const c = ensure(s), f = c.forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  if(it.lock) return { ok:false, msg:'已上锁，先解锁' };
  if(f.equipped[it.slot] === uid) return { ok:false, msg:'正在穿戴，先卸下' };
  const b = bonusMap(s);
  const yieldN = Math.max(1, Math.round((1 + it.grade * 0.6 + it.enh * 0.2) * (1 + num(b.smeltYield, 0))));
  const tier = Math.max(1, Math.min(9, it.grade));
  const list = I.matsOfTier(tier);
  for(let i = 0; i < yieldN; i++){
    const m = list[Math.floor(rnd(seedOf(s) + '|sm|' + uid + '|' + i, 'm') * list.length) % list.length];
    api().addBag(s, m.id, 1);
  }
  const back = Math.round(it.price ? 0 : forgePrice(it.grade) * 0.1);
  api().addMoney(s, back);
  f.items = f.items.filter(function(x){ return x.uid !== uid; });
  return { ok:true, mats:yieldN, stones:back, msg:'熔炼「' + eqDef(it).name + '」，得炼材 ×' + yieldN + '、灵石 ' + back };
}

/* 升阶：同部位升一阶 */
function ascendItem(s, uid){
  const f = ensure(s).forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  const d = eqDef(it);
  if(it.grade >= 9) return { ok:false, msg:'已至九阶，无法再升' };
  const next = I.EQUIPS.filter(function(e){ return e.slot === d.slot && e.grade === d.grade + 1 && e.kind === 'std'; })[0];
  if(!next) return { ok:false, msg:'找不到下一阶器胚' };
  const cost = Math.round(forgePrice(d.grade) * 0.6);
  const b = bonusMap(s);
  const save = clamp(num(b.ascendSave, 0), 0, 0.5);
  const need = Math.max(1, Math.round((3 + d.grade) * (1 - save)));
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  if(matTierStock(s, d.grade) < need) return { ok:false, msg:'缺 ' + d.grade + ' 阶炼材 ' + need + ' 份' };
  api().addMoney(s, -cost); takeMatTier(s, d.grade, need);
  it.base = next.id; it.grade = next.grade;
  train(s, 'forge', 20 + next.grade * 6);
  return { ok:true, base:next.id, name:next.name, power:itemPower(it), msg:'升阶成功，「' + next.name + '」脱胎换骨' };
}

/* 器灵觉醒 */
function awakenSpirit(s, uid){
  const f = ensure(s).forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  if(it.grade < 4) return { ok:false, msg:'四阶以上器物方可蕴灵' };
  if(it.spirit.lv >= 9) return { ok:false, msg:'器灵已至圆满' };
  const cost = Math.round(forgePrice(it.grade) * 0.25 * (it.spirit.lv + 1));
  if(api().money(s) < cost) return { ok:false, msg:'灵石不足（需 ' + cost + '）' };
  if(matTierStock(s, Math.min(9, Math.max(1, it.grade - 1))) < 2) return { ok:false, msg:'缺 ' + Math.max(1, it.grade - 1) + ' 阶炼材 2 份' };
  api().addMoney(s, -cost); takeMatTier(s, Math.max(1, it.grade - 1), 2);
  const b = bonusMap(s);
  f.seq += 1;
  const ok = rnd(seedOf(s) + '|aw|' + f.seq, 'r') < clamp(0.5 + num(b.awakenRate, 0) + levelOf(s, 'forge') * 0.03, 0.1, 0.95);
  if(!ok) return { ok:false, msg:'器灵沉睡不醒，灵石白费' };
  it.spirit.lv += 1;
  train(s, 'forge', 18 + it.grade * 3);
  return { ok:true, lv:it.spirit.lv, power:itemPower(it), msg:'器灵觉醒至 ' + it.spirit.lv + ' 重' };
}

/* 穿戴 / 卸下 / 对比 / 一键 / 锁定 / 收藏 / 批量分解 / 方案 */
function equipItem(s, uid){
  const f = ensure(s).forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  const slot = it.slot;
  if(f.equipped[slot] === uid) return { ok:false, msg:'已经穿在身上了' };
  f.equipped[slot] = uid;
  return { ok:true, slot:slot, msg:'装备「' + eqDef(it).name + '」' };
}
function unequip(s, slot){
  const f = ensure(s).forge;
  if(!f.equipped[slot]) return { ok:false, msg:'此位本就空着' };
  delete f.equipped[slot];
  return { ok:true, msg:'卸下' + I.SLOT_NAME[slot] };
}
function compareItem(s, uid){
  const f = ensure(s).forge;
  const it = findItem(s, uid); if(!it) return { ok:false, msg:'没有这件器物' };
  const cur = f.equipped[it.slot] ? findItem(s, f.equipped[it.slot]) : null;
  const a = itemStats(it), b = cur ? itemStats(cur) : {};
  const am = affixMul(it), bm = cur ? affixMul(cur) : {};
  const keys = {}; Object.keys(a).concat(Object.keys(b)).forEach(function(k){ keys[k] = 1; });
  const rows = Object.keys(keys).map(function(k){
    return { key:k, now:num(b[k], 0), next:num(a[k], 0), diff:Math.round((num(a[k], 0) - num(b[k], 0)) * 1000) / 1000 };
  });
  return { ok:true, item:it, cur:cur, rows:rows, powerNow:cur ? itemPower(cur) : 0, powerNext:itemPower(it),
    affixNow:bm, affixNext:am, msg:cur ? '对比「' + eqDef(cur).name + '」' : '该位空缺' };
}
function autoEquip(s){
  const f = ensure(s).forge;
  let n = 0;
  I.SLOTS.forEach(function(sl){
    let best = null, bestP = f.equipped[sl.id] && findItem(s, f.equipped[sl.id]) ? itemPower(findItem(s, f.equipped[sl.id])) : 0;
    f.items.forEach(function(it){
      if(it.slot !== sl.id) return;
      const p = itemPower(it);
      if(p > bestP){ best = it; bestP = p; }
    });
    if(best){ f.equipped[sl.id] = best.uid; n++; }
  });
  return { ok:true, changed:n, msg:n ? '已换上 ' + n + ' 件更强的装备' : '身上已是最强' };
}
function toggleLock(s, uid){ const it = findItem(s, uid); if(!it) return { ok:false }; it.lock = !it.lock; return { ok:true, lock:it.lock, msg:it.lock ? '已上锁' : '已解锁' }; }
function toggleFav(s, uid){ const it = findItem(s, uid); if(!it) return { ok:false }; it.fav = !it.fav; return { ok:true, fav:it.fav, msg:it.fav ? '已收藏' : '已取消收藏' }; }
function decompose(s, filter){
  const f = ensure(s).forge;
  const mode = filter || 'std';
  let n = 0, mats = 0, stones = 0;
  f.items.slice().forEach(function(it){
    if(it.lock || it.fav) return;
    if(f.equipped[it.slot] === it.uid) return;
    if(mode === 'std' && it.grade > 5) return;
    if(mode === 'upTo6' && it.grade > 6) return;
    const tier = Math.max(1, Math.min(9, it.grade));
    const list = I.matsOfTier(tier);
    const m = list[Math.floor(rnd(seedOf(s) + '|dc|' + it.uid, 'm') * list.length) % list.length];
    api().addBag(s, m.id, 1); mats++; stones += Math.round(forgePrice(it.grade) * 0.05);
    n++;
  });
  api().addMoney(s, stones);
  f.items = f.items.filter(function(it){ return !(it.lock || it.fav || f.equipped[it.slot] === it.uid || (mode === 'std' ? it.grade > 5 : mode === 'upTo6' ? it.grade > 6 : false)); });
  return { ok:true, n:n, mats:mats, stones:stones, msg:n ? '分解 ' + n + ' 件，得炼材 ×' + mats + '、灵石 ' + stones : '没有可分解的器物' };
}
function savePlan(s, name){
  const f = ensure(s).forge;
  name = String(name || '').trim().slice(0, 12) || ('方案' + (Object.keys(f.plans).length + 1));
  f.plans[name] = Object.assign({}, f.equipped);
  return { ok:true, name:name, msg:'已保存装备方案「' + name + '」' };
}
function loadPlan(s, name){
  const f = ensure(s).forge;
  const p = f.plans[name]; if(!p) return { ok:false, msg:'没有这个方案' };
  Object.keys(p).forEach(function(slot){ if(findItem(s, p[slot])) f.equipped[slot] = p[slot]; });
  return { ok:true, msg:'已换装为「' + name + '」' };
}
function delPlan(s, name){ const f = ensure(s).forge; if(!f.plans[name]) return { ok:false }; delete f.plans[name]; return { ok:true, msg:'已删除方案' }; }

/* 套装与战斗接入 */
function activeSets(s){
  const f = ensure(s).forge;
  const cnt = {};
  Object.keys(f.equipped).forEach(function(slot){
    const it = findItem(s, f.equipped[slot]); if(!it) return;
    const sid = I.EQUIP_SET[it.base]; if(!sid) return;
    cnt[sid] = (cnt[sid] || 0) + 1;
  });
  const out = [];
  Object.keys(cnt).forEach(function(sid){
    const st = I.SET_BY_ID[sid];
    if(st && cnt[sid] >= Math.max(2, num(st.piece, 2))) out.push({ id:sid, name:st.name, count:cnt[sid], def:st });
  });
  return out;
}
function combatStats(s){
  const f = ensure(s).forge;
  const st = { atk:0, def:0, hp:0, mp:0, crit:0, dodge:0, speed:0, pen:0, resist:0 };
  const affix = {}, setBonus = {};
  const mechs = [], procs = [], sets = [];
  Object.keys(f.equipped).forEach(function(slot){
    const it = findItem(s, f.equipped[slot]); if(!it) return;
    const a = itemStats(it);
    Object.keys(a).forEach(function(k){ st[k] = num(st[k], 0) + num(a[k], 0); });
    const am = affixMul(it);
    Object.keys(am).forEach(function(k){ affix[k] = num(affix[k], 0) + num(am[k], 0); });
    if(it.mech) mechs.push({ mech:it.mech, mp:num(it.mp, 1), name:eqDef(it).name, uid:it.uid });
    const pr = procOf(it); if(pr) procs.push({ key:pr.key, v:pr.v, name:eqDef(it).name, uid:it.uid });
    if(it.spirit && it.spirit.lv) st.spirit = num(st.spirit, 0) + it.spirit.lv;
  });
  activeSets(s).forEach(function(row){
    sets.push(row.id);
    Object.keys(row.def.bonus || {}).forEach(function(k){ setBonus[k] = num(setBonus[k], 0) + num(row.def.bonus[k], 0); });
    if(row.count >= 3) Object.keys(row.def.bonus3 || {}).forEach(function(k){ setBonus[k] = num(setBonus[k], 0) + num(row.def.bonus3[k], 0); });
  });
  /* 套装加成直接折算进面板属性 */
  ['atk', 'def', 'hp', 'mp'].forEach(function(k){ if(setBonus[k]) st[k] = Math.round(num(st[k], 0) * (1 + setBonus[k])); });
  ['crit', 'dodge', 'speed', 'pen', 'resist'].forEach(function(k){ if(setBonus[k]) st[k] = Math.round(num(st[k], 0) * (1 + setBonus[k]) * 1000) / 1000; });
  st.affix = affix;
  return { stats:st, affix:affix, setBonus:setBonus, mechs:mechs, procs:procs, sets:sets,
    power:Math.round(num(st.atk, 0) * 4 + num(st.def, 0) * 3 + num(st.hp, 0) * 0.4 + num(st.mp, 0) * 0.1) };
}
function onBattleWin(s, info){
  const f = ensure(s).forge;
  info = info || {};
  const gain = Math.max(1, Math.round(num(info.power, 10) / 20));
  let up = 0;
  f.items.forEach(function(it){
    if(it.mech !== 'soulGrowth') return;
    it.spirit.soul = Math.min(num(I.MECHS.soulGrowth.max, 100) * num(it.mp, 1), num(it.spirit.soul, 0) + gain);
    up++;
  });
  if(up) return { ok:true, grew:gain, items:up, msg:'魔剑饮魂，攻击永久提升 ' + gain };
  return { ok:false, msg:'无噬魂之器' };
}
function onLethal(s){
  const f = ensure(s).forge;
  const now = nowMonth(s);
  for(let i = 0; i < f.items.length; i++){
    const it = f.items[i];
    if(it.mech !== 'deathGuard') continue;
    if(num(it.spirit.cd, 0) > now) continue;
    it.spirit.cd = now + 12;
    return { ok:true, saved:true, name:eqDef(it).name, msg:'「' + eqDef(it).name + '」护主，替你挡下致命一击！' };
  }
  return { ok:false, saved:false };
}
function storeThunder(s, n){
  const f = ensure(s).forge;
  let cap = 0;
  f.items.forEach(function(it){ if(it.mech === 'thunderVault') cap += num(it.mp, 1) * 2; });
  if(!cap) return { ok:false, msg:'无储雷之器' };
  f.thunder = clamp(num(f.thunder, 0) + Math.max(0, Math.round(num(n, 1))), 0, cap);
  return { ok:true, thunder:f.thunder, cap:cap };
}
function releaseThunder(s){
  const f = ensure(s).forge;
  const n = num(f.thunder, 0); if(n <= 0) return { ok:false, msg:'雷力已尽' };
  f.thunder = 0;
  return { ok:true, damage:n * 30, msg:'引动蓄雷，造成 ' + n * 30 + ' 点雷霆伤害' };
}
function mimicRecord(s, text){
  const f = ensure(s).forge;
  let n = 0;
  f.items.forEach(function(it){ if(it.mech === 'mimic'){ it.spirit.mimic = String(text || '敌招').slice(0, 20); n++; } });
  return { ok:n > 0, msg:n ? '古镜录下招式「' + text + '」' : '' };
}

/* ══════════ 职业奇遇 ══════════ */
const ENC_TITLES = ['坊市偶遇', '同行切磋', '前辈考较', '宗门征召', '秘境遗宝', '异客来访'];
function rollEncounter(s, now){
  const c = ensure(s);
  const owned = Object.keys(c.prof);
  if(!owned.length) return null;
  const seed = seedOf(s) + '|enc|' + now;
  if(rnd(seed, 'on') > 0.3) return null;
  const pid = owned[Math.floor(rnd(seed, 'p') * owned.length) % owned.length];
  const def = I.PROF_BY_ID[pid]; if(!def) return null;
  const kind = Math.floor(rnd(seed, 'k') * 4);
  const lv = levelOf(s, pid);
  const amt = Math.round(60 * Math.pow(2.2, Math.min(6, lv)) * (0.7 + rnd(seed, 'a') * 0.8));
  const e = { id:now, profId:pid, profName:def.name, at:now, kind:kind };
  if(kind === 0){ e.title = '贵人赏识'; e.text = '一位' + def.name + '前辈看了你的手艺，留下 ' + amt + ' 灵石与一句点拨。'; e.money = amt; e.xp = 30 + lv * 20; }
  else if(kind === 1){ e.title = '秘卷残篇'; e.text = def.name + '一脉的残页落入你手中，熟稔大进。'; e.xp = 60 + lv * 30; }
  else if(kind === 2){
    const tier = clamp(1 + Math.floor(lv / 2) + Math.floor(rnd(seed, 't') * 2), 1, 9);
    const m = I.matsOfTier(tier)[Math.floor(rnd(seed, 'm') * 5) % 5];
    e.title = '奇材相赠'; e.text = '客人以「' + m.name + '」相谢，附赠 ' + m.name + ' ×' + (1 + tier) + '。'; e.mat = m.id; e.qty = 1 + tier;
  }
  else { e.title = '擂台比试'; e.text = '有人不服你的' + def.name + '手段，当街叫阵。'; e.xp = 40 + lv * 25; e.money = Math.round(amt * 0.5); e.risk = 0.35; }
  return e;
}
function refreshEncounters(s, now){
  const c = ensure(s);
  if(c.encounters.at === now) return 0;
  c.encounters.at = now;
  c.encounters.list = (c.encounters.list || []).filter(function(e){ return now - e.at <= 2; });
  if(c.encounters.list.length < 2){
    const e = rollEncounter(s, now);
    if(e){ c.encounters.list.push(e); return 1; }
  }
  return 0;
}
function resolveEncounter(s, idx){
  const c = ensure(s);
  const e = c.encounters.list[idx]; if(!e) return { ok:false, msg:'奇遇已散' };
  c.encounters.list.splice(idx, 1);
  if(e.money) api().addMoney(s, e.money);
  if(e.xp) train(s, e.profId, e.xp);
  if(e.mat) api().addBag(s, e.mat, e.qty);
  if(e.risk){
    const win = rnd(seedOf(s) + '|encw|' + e.id, 'w') > e.risk;
    if(!win){ const lose = Math.round(api().money(s) * 0.05); api().addMoney(s, -lose); return { ok:true, win:false, msg:'比试落败，赔了 ' + lose + ' 灵石，却长了见识', xp:e.xp }; }
    return { ok:true, win:true, msg:'比试获胜，赢得 ' + e.money + ' 灵石', money:e.money, xp:e.xp };
  }
  return { ok:true, msg:e.title + '：' + e.text, money:e.money || 0, xp:e.xp || 0 };
}

/* ══════════ 月度推进 ══════════ */
function tick(s, now){
  const c = ensure(s);
  now = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(c.lastTick >= now) return 0;
  const a = c.alch;
  let changed = 0;
  const before = (a.buffs || []).length;
  a.buffs = (a.buffs || []).filter(function(b){ return num(b.until, 0) >= now; });
  if(a.buffs.length !== before) changed++;
  if(c.order && now - num(c.order.at, 0) > 4){ c.order = null; changed++; }
  if(a.poison > 0){ a.poison = Math.max(0, a.poison - 1); changed++; }
  if(a.auto && a.known[a.auto]){
    for(let i = 0; i < 3; i++){
      const cost = costOf(s, a.auto, 1);
      let can = true;
      cost.mats.forEach(function(m){ if(api().bag(s, m.id) < m.qty) can = false; });
      if(!can || api().money(s) < cost.stones) break;
      const r = brew(s, a.auto, { quick:true, batch:1 });
      if(!r.ok) break;
      changed++;
    }
  }
  if(refreshEncounters(s, now)) changed++;
  c.lastTick = now;
  return changed;
}
function visible(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  if(s.v10Craft && (Object.keys(s.v10Craft.prof || {}).length || num(s.v10Craft.stats && s.v10Craft.stats.brewed, 0))) return true;
  return num(s.stones, 0) >= 60;
}

/* ══════════ 界面 ══════════ */
const UI = { tab:'prof' };
function pTabName(t){ return t === 'prof' ? '十二生活职业' : t === 'alch' ? '丹道' : '炼器'; }
function profCard(s, def){
  const c = ensure(s); const p = c.prof[def.id];
  const lv = p ? I.rankOf(p.xp) : -1;
  const skills = def.skills.map(function(sk){
    const on = lv >= sk[1];
    return '<div class="v8-row"><b>' + esc(sk[0]) + '</b><span>' + (on ? '已悟' : '需 ' + I.RANKS[sk[1]]) + ' · ' + esc(sk[4]) + '</span></div>';
  }).join('');
  const tal = p ? '<div class="v8-actions">' + def.talents.map(function(t, i){
      return '<button type="button" class="v8-btn' + (p.talent === i ? ' primary' : '') + '" data-v10c="talent" data-id="' + def.id + '" data-i="' + i + '">' + esc(t[0]) + '</button>';
    }).join('') + '</div><div class="v8-meta">天赋：' + esc(def.talents[p.talent][0] + ' · ' + def.talents[p.talent][1]) + '</div>' : '';
  const head = p ? '<span>' + I.RANKS[lv] + ' · 熟练 ' + p.xp + (I.nextRankXp(p.xp) ? ' / ' + I.nextRankXp(p.xp) : ' · 已至极境') + '</span>'
    : '<button type="button" class="v8-btn primary" data-v10c="learn" data-id="' + def.id + '">拜师入门（' + LEARN_COST[Math.min(Object.keys(c.prof).length, LEARN_COST.length - 1)] + ' 石）</button>';
  return '<div class="v8-card"><div class="v8-card-head"><b>' + esc(def.glyph + ' ' + def.name) + '</b>' + head + '</div>' +
    tal + (p ? '<details><summary class="v8-note">已悟 / 未悟 技能（' + def.skills.filter(function(sk){ return lv >= sk[1]; }).length + '/' + def.skills.length + '）</summary>' + skills + '</details>' : '<div class="v8-note">' + esc(def.tag) + '一脉，十式传承，尚有未解之秘。</div>') + '</div>';
}
function alchTab(s){
  const c = ensure(s), a = c.alch;
  const f = furnOf(s), fl = flameOf(s);
  const known = I.PILLS.filter(function(p){ return a.known[p.id]; }).concat(a.custom || []);
  const head = '<div class="v8-card"><div class="v8-card-head"><b>丹炉 · ' + esc(f.name) + '</b><span>异火 · ' + esc(fl.name) + '</span></div>' +
    '<div class="v8-tags"><span class="v8-tag">丹毒 ' + Math.round(a.poison) + '</span><span class="v8-tag">丹方 ' + known.length + '</span><span class="v8-tag">自动 ' + (a.auto ? (pillOf(s, a.auto) || {}).name : '关') + '</span></div>' +
    '<div class="v8-note">丹毒累积过百则药力大减；同一丹方连服会产生抗药性，换着吃才见真效。</div>' +
    '<div class="v8-actions"><button type="button" class="v8-btn" data-v10c="setfurn">换炉</button><button type="button" class="v8-btn" data-v10c="setflame">换火</button></div></div>';
  const list = known.slice(0, 24).map(function(p){
    const rec = p.recipe;
    const can = (function(){ const cost = costOf(s, p.id, 1); return cost.mats.every(function(m){ return api().bag(s, m.id) >= m.qty; }) && api().money(s) >= cost.stones; })();
    const mats = rec.mat.map(function(m){ return ((I.MAT_BY_ID[m[0]] || {}).name || m[0]) + '×' + m[1]; }).join('、');
    const fire = rec.fire;
    return '<div class="v8-card"><div class="v8-card-head"><b>' + esc(p.name) + '</b><span>' + esc(p.typeName || '自创') + ' · ' + p.grade + ' 阶 · 市价 ' + p.price + '</span></div>' +
      '<div class="v8-note">' + esc(p.desc) + '</div><div class="v8-meta">需：' + esc(mats) + ' · 灵石 ' + rec.stones + ' · 火候 ' + fire + '/' + rec.furnace + ' 炉</div>' +
      '<div class="v8-actions">' +
      '<button type="button" class="v8-btn primary" data-v10c="brew" data-id="' + p.id + '" data-heat="' + fire + '"' + (can ? '' : ' disabled') + '>稳火（火候 ' + fire + '）</button>' +
      '<button type="button" class="v8-btn" data-v10c="brew" data-id="' + p.id + '" data-heat="' + Math.max(1, fire - 1) + '"' + (can ? '' : ' disabled') + '>文火</button>' +
      '<button type="button" class="v8-btn" data-v10c="brew" data-id="' + p.id + '" data-heat="' + Math.min(5, fire + 1) + '"' + (can ? '' : ' disabled') + '>武火</button>' +
      '<button type="button" class="v8-btn" data-v10c="brewq" data-id="' + p.id + '"' + (can ? '' : ' disabled') + '>快捷炼丹</button>' +
      '<button type="button" class="v8-btn" data-v10c="take" data-id="' + p.id + '"' + (api().bag(s, p.id) > 0 ? '' : ' disabled') + '>服用（存 ' + api().bag(s, p.id) + '）</button>' +
      '</div></div>';
  }).join('');
  return head + (list || '<div class="v8-empty">还没有掌握的丹方。可去坊市求购，或收集残片修复。</div>');
}
function forgeTab(s){
  const c = ensure(s), f = c.forge;
  const eq = Object.keys(f.equipped).map(function(slot){
    const it = findItem(s, f.equipped[slot]);
    return it ? '<div class="v8-row"><b>' + I.SLOT_NAME[slot] + '：' + esc(eqDef(it).name) + '</b><span>+' + it.enh + ' · 精炼 ' + it.refine + ' · 威 ' + itemPower(it) + ' <button type="button" class="v8-inline-btn" data-v10c="unequip" data-slot="' + slot + '">卸下</button></span></div>' : '';
  }).join('');
  const st = combatStats(s);
  const items = f.items.slice().sort(function(a, b){ return itemPower(b) - itemPower(a); }).slice(0, 30).map(function(it){
    const d = eqDef(it);
    const worn = f.equipped[it.slot] === it.uid;
    return '<div class="v8-card"><div class="v8-card-head"><b>' + esc(d.name) + (it.lock ? ' 🔒' : '') + (it.fav ? ' ★' : '') + '</b><span>' + I.SLOT_NAME[it.slot] + ' · ' + it.grade + ' 阶 · 威 ' + itemPower(it) + '</span></div>' +
      '<div class="v8-meta">+' + it.enh + ' 强化 · 精炼 ' + it.refine + ' · 品相 ' + itemQualityName(it.q) + ' · 词条 ' + (it.affix || []).length + ' · 器灵 ' + (it.spirit.lv || 0) + (it.enchant ? ' · 附魔 ' + esc(I.PROCS[it.enchant][0]) : '') + '</div>' +
      '<div class="v8-actions">' +
      '<button type="button" class="v8-btn' + (worn ? '' : ' primary') + '" data-v10c="equip" data-uid="' + it.uid + '"' + (worn ? ' disabled' : '') + '>' + (worn ? '已穿戴' : '装备') + '</button>' +
      '<button type="button" class="v8-btn" data-v10c="enh" data-uid="' + it.uid + '">强化 +' + (it.enh + 1) + '</button>' +
      '<button type="button" class="v8-btn" data-v10c="refine" data-uid="' + it.uid + '">精炼</button>' +
      '<button type="button" class="v8-btn" data-v10c="awaken" data-uid="' + it.uid + '">器灵</button>' +
      '<button type="button" class="v8-btn" data-v10c="cmp" data-uid="' + it.uid + '">对比</button>' +
      '<button type="button" class="v8-btn" data-v10c="lock" data-uid="' + it.uid + '">' + (it.lock ? '解锁' : '锁定') + '</button>' +
      '<button type="button" class="v8-btn" data-v10c="fav" data-uid="' + it.uid + '">' + (it.fav ? '取消收藏' : '收藏') + '</button>' +
      '<button type="button" class="v8-btn" data-v10c="smelt" data-uid="' + it.uid + '">熔炼</button>' +
      '</div></div>';
  }).join('');
  const plans = Object.keys(f.plans).map(function(n){ return '<button type="button" class="v8-chip" data-v10c="planload" data-name="' + esc(n) + '">' + esc(n) + '</button>'; }).join('');
  return '<div class="v8-card"><div class="v8-card-head"><b>当前穿戴</b><span>战力 ' + st.power + ' · 套装 ' + (st.sets.length ? st.sets.join('、') : '无') + '</span></div>' +
    (eq || '<div class="v8-empty">尚未穿戴任何装备。</div>') +
    '<div class="v8-note">炼器师可开炉打造、强化、精炼、附魔、洗练、重铸、升阶、器灵觉醒；特殊装备自带独立机制，直接接入战斗。</div>' +
    '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v10c="autoequip">一键装备</button>' +
    '<button type="button" class="v8-btn" data-v10c="plansave">保存方案</button>' +
    '<button type="button" class="v8-btn danger" data-v10c="decompose">批量分解低阶</button>' + plans + '</div></div>' +
    (items || '<div class="v8-empty">行囊中尚无器物，去炼器师处开炉打造。</div>');
}
function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return '';
  const c = ensure(s);
  const tabs = ['prof', 'alch', 'forge'];
  const chip = tabs.map(function(t){ return '<button type="button" class="v8-chip' + (UI.tab === t ? ' on' : '') + '" data-v10c="tab" data-tab="' + t + '">' + pTabName(t) + '</button>'; }).join('');
  const enc = (c.encounters.list || []).map(function(e, i){
    return '<div class="v8-card"><div class="v8-card-head"><b>' + esc(e.title) + ' · ' + esc(e.profName) + '</b><button type="button" class="v8-btn primary" data-v10c="enc" data-i="' + i + '">应下</button></div><div class="v8-note">' + esc(e.text) + '</div></div>';
  }).join('');
  const body = UI.tab === 'prof' ? I.PROFS.map(function(d){ return profCard(s, d); }).join('')
    : UI.tab === 'alch' ? alchTab(s) : forgeTab(s);
  return '<section id="v10CraftPanel" class="v8-panel" data-v10panel="craft">' +
    '<div class="v8-card"><div class="v8-card-head"><b>修仙百艺</b><span>灵石 ' + api().money(s) + '</span></div>' +
    '<div class="v8-tags">' + I.PROFS.filter(function(d){ return c.prof[d.id]; }).map(function(d){ return '<span class="v8-tag">' + esc(d.name + ' ' + I.RANKS[I.rankOf(c.prof[d.id].xp)]) + '</span>'; }).join('') + '</div>' +
    '<div class="v8-chips">' + chip + '</div></div>' + enc + body + '</section>';
}
function refreshCraft(s){
  const body = document.querySelector('#modalRoot .modal-body[data-v10panel="craft"]');
  if(!body) return;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
}
function openPanel(){
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>修仙百艺 · 职业与炼器</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="craft">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起百艺</button></div>', false);
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v10c]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = (typeof state !== 'undefined' ? state : null);
  if(!s) return;
  const act = el.getAttribute('data-v10c');
  let res = null;
  const uid = el.getAttribute('data-uid') || '';
  if(act === 'tab') res = { ok:true, msg:'' }, UI.tab = el.getAttribute('data-tab') || 'prof';
  else if(act === 'learn') res = learnProf(s, el.getAttribute('data-id'));
  else if(act === 'talent') res = chooseTalent(s, el.getAttribute('data-id'), el.getAttribute('data-i'));
  else if(act === 'brew') res = brew(s, el.getAttribute('data-id'), { heat:[num(el.getAttribute('data-heat'), 1)] });
  else if(act === 'brewq') res = brewBatch(s, el.getAttribute('data-id'), 5);
  else if(act === 'take') res = take(s, el.getAttribute('data-id'), 1);
  else if(act === 'setfurn'){ const a = ensure(s).alch; const i = a.furnaces.indexOf(a.furnace); res = setFurnace(s, a.furnaces[(i + 1) % a.furnaces.length]); }
  else if(act === 'setflame'){ const a = ensure(s).alch; const i = a.flames.indexOf(a.flame); res = setFlame(s, a.flames[(i + 1) % a.flames.length]); }
  else if(act === 'equip') res = equipItem(s, uid);
  else if(act === 'unequip') res = unequip(s, el.getAttribute('data-slot'));
  else if(act === 'enh') res = enhance(s, uid, false);
  else if(act === 'refine') res = refineItem(s, uid);
  else if(act === 'awaken') res = awakenSpirit(s, uid);
  else if(act === 'lock') res = toggleLock(s, uid);
  else if(act === 'fav') res = toggleFav(s, uid);
  else if(act === 'smelt') res = smeltItem(s, uid);
  else if(act === 'cmp') res = compareItem(s, uid);
  else if(act === 'autoequip') res = autoEquip(s);
  else if(act === 'decompose') res = decompose(s, 'std');
  else if(act === 'plansave') res = savePlan(s, '方案' + (Object.keys(ensure(s).forge.plans).length + 1));
  else if(act === 'planload') res = loadPlan(s, el.getAttribute('data-name'));
  else if(act === 'enc') res = resolveEncounter(s, num(el.getAttribute('data-i'), 0));
  if(res && res.msg && typeof window.toast === 'function'){ try { window.toast(res.msg); } catch(_){} }
  try { if(window.saveState) window.saveState(); } catch(_){}
  refreshCraft(s);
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
function bootCraft(){ document.addEventListener('click', handleClick, true); wireRetryV10('V10Craft'); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCraft);
else bootCraft();

window.V10Craft = {
  version:'10.0.0',
  ensure, tick, visible, panelHtml, openPanel,
  /* 职业 */
  learnProf, train, chooseTalent, skillsOf, bonusMap, bonusOf, activeCombos, levelOf, orders, acceptOrder, finishOrder,
  /* 炼丹 */
  brew, brewBatch, toggleAuto, learnRecipe, addFrag, repairFrag, setFurnace, setFlame, addFurnace, addFlame,
  createRecipe, fuse, take, costOf, subOptions, pillOf, qualityStock, consumePill,
  /* 炼器 */
  forgeItem, salvageForge, enhance, refineItem, socketGem, addGem, enchantItem, rerollItem, recastItem, smeltItem, ascendItem, awakenSpirit,
  equipItem, unequip, compareItem, autoEquip, toggleLock, toggleFav, decompose, savePlan, loadPlan, delPlan,
  itemStats, itemPower, itemQualityName, combatStats, activeSets, procOf,
  /* 战斗联动 */
  onBattleWin, onLethal, storeThunder, releaseThunder, mimicRecord,
  /* 奇遇 */
  resolveEncounter, refreshEncounters,
  stat:function(s){ return ensure(s).stats; },
  grantEquip:function(s, baseId, q){
    const f = ensure(s).forge, d = I.EQUIP_BY_ID[baseId];
    if(!d) return null;
    newItem(f, d, q || 1, nowMonth(s), null);
    return f.items[f.items.length - 1];
  }
};
})();
