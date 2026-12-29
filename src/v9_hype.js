(function(){
'use strict';
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : null; }
function arr(v){ return Array.isArray(v) ? v : []; }
function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max){ list.push(row); trimEnd(list, max); }
const TIER_BASE = {
  minor:5, normal:15, important:40, payoff:100,
  small:5, medium:15, mid:15, big:40, large:40, nuke:100, nuclear:100,
  '小':5, '中':15, '大':40, '核弹':100,
  '小爽':5, '中爽':15, '大爽':40, '核弹爽':100
};
const TIER_NAME = {
  minor:'minor', normal:'normal', important:'important', payoff:'payoff',
  small:'minor', medium:'normal', mid:'normal', big:'important', large:'important', nuke:'payoff', nuclear:'payoff',
  '小':'minor', '中':'normal', '大':'important', '核弹':'payoff',
  '小爽':'minor', '中爽':'normal', '大爽':'important', '核弹爽':'payoff'
};
const TITLE_DEFS = [
  { id:'qingming', name:'青冥第一狠人', desc:'打脸或越级累计 3 次', bonus:'战斗与修炼 +5%' },
  { id:'auction', name:'拍卖会鬼见愁', desc:'捡漏或暴富累计 2 次', bonus:'商路收益 +10%' },
  { id:'tianming', name:'天命之子', desc:'震惊值达到 500', bonus:'天命点收益 +15%' }
];
const TITLE_NAMES = TITLE_DEFS.map(x => x.name);
const KINDS = ['打脸','装逼','暴富','越级','收服','震惊','奇遇','捡漏','红颜','小弟'];
function tierBase(tier){
  if(typeof tier === 'number' && Number.isFinite(tier)) return Math.max(1, Math.round(tier));
  const key = String(tier == null ? 'minor' : tier);
  return TIER_BASE[key] || 5;
}
function tierName(tier){
  if(typeof tier === 'number' && Number.isFinite(tier)){
    if(tier >= 100) return 'payoff';
    if(tier >= 40) return 'important';
    if(tier >= 15) return 'normal';
    return 'minor';
  }
  return TIER_NAME[String(tier == null ? 'minor' : tier)] || 'minor';
}
function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!obj(s.v9Hype)){
    s.v9Hype = { value:0, combo:0, comboTtl:0, lastHypeAt:0, recent:[], bursts:[], titles:[], history:[], seq:0, stats:{} };
  }
  const h = s.v9Hype;
  h.value = Math.max(0, Math.round(num(h.value, 0)));
  h.combo = clamp(Math.round(num(h.combo, 0)), 0, 3);
  h.comboTtl = Math.max(0, Math.round(num(h.comboTtl, 0)));
  h.lastHypeAt = Math.max(0, Math.round(num(h.lastHypeAt, 0)));
  h.seq = Math.max(0, Math.round(num(h.seq, 0)));
  h.recent = arr(h.recent).filter(x => x && typeof x === 'object').slice(-24);
  h.bursts = arr(h.bursts).filter(x => x && typeof x === 'object').slice(-16);
  h.history = arr(h.history).filter(x => x && typeof x === 'object').slice(-80);
  h.titles = Array.from(new Set(arr(h.titles).map(String).filter(Boolean))).slice(-12);
  if(!obj(h.stats)) h.stats = {};
  KINDS.forEach(k => { h.stats[k] = Math.max(0, Math.round(num(h.stats[k], 0))); });
  h.stats.total = Math.max(0, Math.round(num(h.stats.total, 0)));
  if(!h.stats.total && h.history.length){
    let total = 0;
    h.history.forEach(row => {
      if(!row || row.type !== 'hype' || !row.kind) return;
      h.stats[row.kind] = Math.max(0, Math.round(num(h.stats[row.kind], 0))) + 1;
      total++;
    });
    h.stats.total = total;
  }
  if(h.combo > 0 && h.comboTtl <= 0) h.comboTtl = nowMonth(s) + 2;
  return h;
}
function statsOf(h){
  if(!obj(h.stats)) h.stats = {};
  KINDS.forEach(k => { h.stats[k] = Math.max(0, Math.round(num(h.stats[k], 0))); });
  h.stats.total = Math.max(0, Math.round(num(h.stats.total, 0)));
  return h.stats;
}
function countKinds(h, kinds){
  const st = statsOf(h);
  return kinds.reduce((n, k) => n + (Number(st[k]) || 0), 0);
}
function grantTitle(s, h, name){
  if(TITLE_NAMES.indexOf(name) < 0) return false;
  let added = false;
  if(h.titles.indexOf(name) < 0){ h.titles.push(name); h.titles = h.titles.slice(-12); added = true; }
  try {
    if(window.V9Fate && typeof V9Fate.ensure === 'function'){
      const f = V9Fate.ensure(s);
      if(f && f.titles.indexOf(name) < 0){ f.titles.push(name); f.titles = f.titles.slice(-12); added = true; }
    }
  } catch(_){}
  if(added){
    pushCap(h.history, { type:'title', at:nowMonth(s), title:name, text:'称号解锁：' + name }, 80);
    h.seq++;
  }
  return added;
}
function checkTitles(s, h){
  const out = [];
  if(countKinds(h, ['打脸','越级']) >= 3 && grantTitle(s, h, '青冥第一狠人')) out.push('青冥第一狠人');
  if(countKinds(h, ['捡漏','暴富']) >= 2 && grantTitle(s, h, '拍卖会鬼见愁')) out.push('拍卖会鬼见愁');
  if(h.value >= 500 && grantTitle(s, h, '天命之子')) out.push('天命之子');
  return out;
}
function ownedTitleNames(s, h){
  const names = new Set(arr(h && h.titles).map(String));
  try {
    if(window.V9Fate && typeof V9Fate.ensure === 'function'){
      const f = V9Fate.ensure(s);
      arr(f && f.titles).forEach(name => names.add(String(name)));
    } else if(s && s.v9Fate){
      arr(s.v9Fate.titles).forEach(name => names.add(String(name)));
    }
  } catch(_){}
  return Array.from(names);
}
function bonuses(s){
  const h = ensure(s);
  const names = ownedTitleNames(s, h);
  const fierce = names.indexOf('青冥第一狠人') >= 0;
  const auction = names.indexOf('拍卖会鬼见愁') >= 0;
  return {
    battle:fierce ? 1.05 : 1,
    cultivation:fierce ? 1.05 : 1,
    tradeProfit:auction ? 1.1 : 1
  };
}
function awardFate(s, gain, kind){
  try {
    if(window.V9Fate && typeof V9Fate.ensure === 'function'){
      const f = V9Fate.ensure(s);
      const points = Math.max(1, Math.round(Math.max(0, Number(gain) || 0) / 10));
      f.points = Math.max(0, Math.round(num(f.points, 0) + points));
      if(obj(f.stats)) f.stats.pointsEarned = Math.max(0, Math.round(num(f.stats.pointsEarned, 0) + points));
      f.seq = Math.max(0, Math.round(num(f.seq, 0))) + 1;
      pushCap(f.history, { type:'hype', at:nowMonth(s), kind:String(kind || '爽点'), points:points, text:'爽点回响：天命点 +' + points }, 80);
      return points;
    }
  } catch(_){}
  return 0;
}
function onHype(s, kind, tier, text){
  const h = ensure(s);
  if(!h) return null;
  const now = nowMonth(s);
  if(h.combo > 0 && h.comboTtl > 0 && now > h.comboTtl){
    h.combo = 0;
    h.comboTtl = 0;
  }
  h.combo = h.combo > 0 ? Math.min(3, h.combo + 1) : 1;
  const base = tierBase(tier);
  const gain = base * h.combo;
  const kindName = String(kind || '震惊');
  const tierKey = tierName(tier);
  h.value = Math.max(0, Math.round(h.value + gain));
  h.lastHypeAt = now;
  h.comboTtl = now + 2;
  h.seq++;
  const row = { type:'hype', at:now, kind:kindName, tier:tierKey, base:base, mult:h.combo, gain:gain, text:String(text || '') };
  pushCap(h.recent, row, 24);
  pushCap(h.bursts, row, 16);
  pushCap(h.history, row, 80);
  const st = statsOf(h);
  st[kindName] = Math.max(0, Math.round(num(st[kindName], 0))) + 1;
  st.total = Math.max(0, Math.round(num(st.total, 0))) + 1;
  const titles = checkTitles(s, h);
  const fatePoints = awardFate(s, gain, kindName);
  return { ok:true, gain:gain, base:base, multiplier:h.combo, value:h.value, combo:h.combo, kind:kindName, tier:tierKey, text:row.text, titles:titles, fatePoints:fatePoints };
}
function tick(s, now){
  const h = ensure(s);
  if(!h) return 0;
  const month = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(h.combo > 0 && h.comboTtl > 0 && month > h.comboTtl){
    h.combo = 0;
    h.comboTtl = 0;
    h.seq++;
    pushCap(h.history, { type:'break', at:month, text:'连击断了，下一波重新起势。' }, 80);
    return 1;
  }
  return 0;
}
function value(s){
  const h = ensure(s);
  return h ? h.value : 0;
}
function combo(s){
  const h = ensure(s);
  return h ? h.combo : 0;
}
function spend(s, n){
  const h = ensure(s);
  const cost = Math.max(0, Math.round(num(n, 0)));
  if(!h || cost <= 0 || h.value < cost) return false;
  h.value -= cost;
  h.seq++;
  pushCap(h.history, { type:'spend', at:nowMonth(s), amount:cost, text:'震惊值 -' + cost }, 80);
  return true;
}
function titleRows(s){
  const h = ensure(s);
  const names = ownedTitleNames(s, h);
  return TITLE_DEFS.map(def => ({ id:def.id, name:def.name, desc:def.desc, bonus:def.bonus, unlocked:names.indexOf(def.name) >= 0 }));
}
function panelHtml(s){
  s = stateNow(s);
  const h = ensure(s);
  if(!h) return '';
  const E = esc;
  const st = statsOf(h);
  const mult = h.combo > 0 ? h.combo + 'x' : '未连击';
  const titleHtml = titleRows(s).map(x => '<div class="v8-card" style="padding:8px 10px;margin:6px 0"><b>' + E(x.name) + '</b> <span class="v8-meta">' + (x.unlocked ? '已解锁' : '未解锁') + '</span><div class="v8-note">' + E(x.desc) + ' · ' + E(x.bonus) + '</div></div>').join('');
  const recent = h.bursts.slice(-6).reverse().map(x => '<div class="v8-note" data-v9hype-row="1">第 ' + E(x.at) + ' 月 · ' + E(x.kind || '爽点') + ' · 震惊值 +' + E(x.gain || 0) + '</div>').join('') || '<div class="v8-note">还没有爽点播报，去做一件打脸的事。</div>';
  const next = h.value >= 500 ? '已够天命之子门槛' : '距天命之子还差 ' + Math.max(0, 500 - h.value);
  return '<div id="v9HypePanel" class="v8-modal-body" data-v9panel="hype">' +
    '<div class="v8-card" style="padding:10px 12px"><div class="v8-card-head"><b>爽点条</b><span class="v8-meta">' + E(mult) + '</span></div>' +
      '<div style="font-size:20px;font-weight:800;color:#8a3b2e">震惊值 ' + E(h.value) + '</div>' +
      '<div class="v8-note">连击 ' + E(h.combo) + ' / 3 · 倍率 ' + E(mult) + ' · ' + E(next) + '</div>' +
      '<div class="v8-note">打脸 ' + E(st['打脸'] || 0) + ' · 越级 ' + E(st['越级'] || 0) + ' · 捡漏 ' + E(st['捡漏'] || 0) + ' · 暴富 ' + E(st['暴富'] || 0) + '</div>' +
      '<button type="button" class="v8-btn" data-v9hype-action="fate" style="min-height:44px;margin-top:8px">去天命商城花震惊值</button>' +
    '</div>' +
    '<div class="v8-card" style="padding:8px 10px;margin-top:8px"><b>称号与加成</b>' + titleHtml + '</div>' +
    '<div class="v8-card" style="padding:8px 10px;margin-top:8px"><b>最近播报</b>' + recent + '</div>' +
  '</div>';
}
function openPanel(s){
  s = stateNow(s);
  if(!s) return false;
  ensure(s);
  const html = panelHtml(s);
  if(window.openModal){
    window.openModal('<div class="modal-head"><h2>爽点引擎 · 震惊诸天</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
      '<div class="modal-body" data-v9panel="hype">' + html + '</div>' +
      '<div class="modal-foot"><button class="btn primary block" data-close="1">收起爽点条</button></div>', false);
    return true;
  }
  return false;
}
function visible(s){
  s = stateNow(s);
  return !!(s && s.created);
}
if(typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v9hype-action]') : null;
  if(!el) return;
  ev.preventDefault();
  ev.stopPropagation();
  if(el.getAttribute('data-v9hype-action') === 'fate' && window.V9Fate && typeof V9Fate.openPanel === 'function'){
    V9Fate.openPanel();
  } else {
    openPanel();
  }
}, true);
window.V9Hype = { version:'9.0.0', TIER_BASE, TITLE_DEFS, ensure, onHype, tick, value, combo, spend, bonuses, titles:function(s){ const h = ensure(s); if(!h) return []; checkTitles(s, h); return h.titles.slice(); }, panelHtml, openPanel, visible };
})();
