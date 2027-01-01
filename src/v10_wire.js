(function(){
'use strict';

const VERSION = '10.0.0';
const MODULE_ORDER = [
  'V10Story','V10People','V10Explore','V10Combat','V10Sect','V10War',
  'V10Craft','V10Economy','V10Estate','V10Items'
];
const SLOT_KEY = 'chenyuan_v10_slots_v1';
const PRE_BACKUP_KEY = 'chenyuan_v10_prebackups_v1';
const MAX_SLOTS = 6;
const MAX_PRE = 3;

function stateNow(s){
  if(s && typeof s === 'object') return s;
  try { return typeof state !== 'undefined' && state ? state : null; } catch(_){ return null; }
}
function core(){ return window.V10Core || null; }
function ensureCore(s){
  const C = core();
  if(!C) return s;
  C.ensure(s);
  return s;
}
function num(value, fallback){
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
function round(value, fallback){ return Math.round(num(value, fallback)); }
function clamp(value, min, max){ return Math.max(min, Math.min(max, value)); }
function arr(value){ return Array.isArray(value) ? value : []; }
function obj(value){ return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
function clone(value){
  try { return JSON.parse(JSON.stringify(value)); } catch(_){ return null; }
}
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function toastSafe(text){
  try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 80)); } catch(_){}
}
function pushCap(list, row, max){
  if(!Array.isArray(list)) return;
  list.push(row);
  if(list.length > max) list.splice(0, list.length - max);
}
function api(name){ return window[name] || null; }
function ensureApi(s, name){
  const m = api(name);
  if(m && typeof m.ensure === 'function'){
    try { return m.ensure(s); } catch(err){ try { core().pushError(s, err, 'ensure:' + name); } catch(_){} }
  }
  return null;
}
function moduleMissing(names){
  return names.some(name => !api(name));
}

function registerModules(){
  const C = core();
  if(!C) return [];
  C.discover(MODULE_ORDER);
  return C.modules(true).map(row => row.apiName);
}
function ensureLegacy(s){
  ensureApi(s, 'V8World');
  if(window.V9Wire && typeof V9Wire.ensureAll === 'function'){
    try { V9Wire.ensureAll(s); } catch(err){ core().pushError(s, err, 'v9-ensure'); }
  }
}
function ensureAll(s){
  s = stateNow(s);
  if(!s) return s;
  ensureCore(s);
  const C = core();
  C.discover(MODULE_ORDER);
  ensureLegacy(s);
  C.discover(MODULE_ORDER);
  C.ensureModules(s);
  const sect = s.v10Sect;
  if(window.V10Sect && sect && sect.created && typeof V10Sect.syncCompat === 'function'){
    try { V10Sect.syncCompat(s, sect); } catch(err){ C.pushError(s, err, 'v10sect-sync'); }
  }
  return s;
}
function syncOpenHonorFacts(s){
  const cy = window.CYOpen;
  const honors = cy && cy.honors;
  if(!s || !honors || typeof honors.consume !== 'function') return 0;
  const o8 = s.v10Open08;
  const outbox = o8 && Array.isArray(o8.outbox) ? o8.outbox : [];
  let handled = 0;
  for(let i = 0; i < outbox.length; i++){
    const f = outbox[i];
    if(!f || f.type !== 'economy.crafted' || !f.id) continue;
    try {
      const r = honors.consume(s, f);
      if(r && r.handled && !r.duplicate) handled++;
    } catch(_){ void 0; }
  }
  return handled;
}
function tickAll(s, month){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  if(s.mortalDead) return 0;
  ensureAll(s);
  const C = core();
  const c = C.ensure(s);
  const target = Math.max(1, round(month, nowMonth(s)));
  if(c.ticks.lastMonth >= target) return 0;
  let changed = 0;
  try { if(window.V8World && typeof V8World.tickAll === 'function') changed += Number(V8World.tickAll(s, target)) || 0; }
  catch(err){ C.pushError(s, err, 'v8-tick'); }
  try { if(window.V9Wire && typeof V9Wire.tickAll === 'function') changed += Number(V9Wire.tickAll(s, target)) || 0; }
  catch(err){ C.pushError(s, err, 'v9-tick'); }
  C.discover(MODULE_ORDER);
  changed += C.tickModules(s, target);
  try {
    const p6 = window.CYOpen && window.CYOpen.people;
    if(p6 && typeof p6.tick === 'function') changed += Number(p6.tick(s, target)) || 0;
  } catch(err){ C.pushError(s, err, 'open06-tick'); }
  try { syncOpenHonorFacts(s); } catch(err){ C.pushError(s, err, 'open02-facts'); }
  if(changed >= 0){
    c.ticks.lastMonth = target;
    c.ticks.count++;
    c.ticks.lastResult = changed;
    c.counters.ticks++;
    c.counters.months = Math.max(c.counters.months, target);
    C.emit(s, 'time:month', { month:target, changed }, { source:'wire', log:false });
  }
  return changed;
}
function onPlotResolved(s, tplId, idx, gains, costs){
  s = stateNow(s);
  if(!s || !s.created) return;
  ensureAll(s);
  ensureApi(s, 'V9Fate');
  const C = core();
  if(C) C.emit(s, 'plot:resolved', { tplId, idx, gains:arr(gains), costs:arr(costs) }, { source:'plot', log:false });
}

const V9_ENTRY_LABELS = { fate:'天命', sect:'宗门大比', auction:'诸天拍卖', arena:'天骄榜', crew:'人物班底', secret:'诸天秘境', hype:'爽点连击' };
const V9_ENTRY_DESCS = {
  fate:'天命 · 查看本月任务',
  sect:'宗门大比 · 查看本月比试',
  auction:'诸天拍卖 · 查看在拍藏品',
  arena:'天骄榜 · 查看榜上名次',
  crew:'人物班底 · 查看班底近况',
  secret:'诸天秘境 · 查看秘境行踪',
  hype:'爽点连击 · 查看连击与震惊值'
};
const V8_ENTRY_DESCS = {
  objectives:'目标板 · 查看当前目标',
  build:'构筑 · 查看当前构筑',
  bonds:'人物网 · 查看人物往来',
  codex:'图鉴 · 查看已见图鉴',
  legacy:'轮回账 · 查看前世账本'
};
function entryList(s){
  s = stateNow(s);
  if(!s || !s.created) return [];
  if(s.mortalDead) return [];
  ensureAll(s);
  const C = core();
  const out = [];
  const seen = new Set();
  C.modules(false, s).forEach(row => {
    const id = 'v10:' + row.id;
    if(seen.has(id)) return;
    seen.add(id);
    out.push({ id, api:row.apiName, label:row.label, group:row.group, desc:row.desc, source:'v10' });
  });
  if(window.V9UI && typeof V9UI.entryRows === 'function'){
    try {
      arr(V9UI.entryRows(s)).forEach(row => {
        const id = 'v9:' + row[0];
        if(seen.has(id)) return;
        seen.add(id);
        out.push({ id, api:row[2], key:row[0], label:V9_ENTRY_LABELS[row[0]] || row[1], group:row[0] === 'fate' || row[0] === 'hype' ? '命途' : '天下', desc:V9_ENTRY_DESCS[row[0]] || (String(row[1] || '玩法') + ' · 查看'), source:'v9' });
      });
    } catch(err){ C.pushError(s, err, 'entries:v9'); }
  }
  let v8FromPage = false;
  if(window.V8UI && typeof V8UI.pageEntries === 'function'){
    try {
      const rows = V8UI.pageEntries(s);
      if(Array.isArray(rows)){
        v8FromPage = true;
        rows.forEach(row => {
          const key = row && row[0] ? String(row[0]) : '';
          if(!key) return;
          const id = 'v8:' + key;
          if(seen.has(id)) return;
          seen.add(id);
          const label = String((row && row[1]) || key);
          out.push({ id, api:'V8UI', key, label, group:'诸天', desc:V8_ENTRY_DESCS[key] || (label + ' · 查看'), source:'v8' });
        });
      }
    } catch(err){ C.pushError(s, err, 'entries:v8'); }
  }
  if(!v8FromPage){
    try {
      document.querySelectorAll('#v8EntryStrip [data-v8open]').forEach(el => {
        const key = el.getAttribute('data-v8open') || '';
        const id = 'v8:' + key;
        if(!key || seen.has(id)) return;
        seen.add(id);
        const label = String(el.textContent || key).trim();
        out.push({ id, api:'V8UI', key, label, group:'诸天', desc:V8_ENTRY_DESCS[key] || (label + ' · 查看'), source:'v8' });
      });
    } catch(_){ /* DOM fallback unavailable in non-browser contexts */ }
  }
  try {
    const cy = window.CYOpen;
    if(cy && typeof cy === 'object'){
      const defs = [
        ['worlds', 'open:worlds', '山河行旅', '诸天', '山河行旅 · 看所在、路线与途中见闻'],
        ['people', 'open:people', '人物往来', '人间', '人物往来 · 看故人、关系与生死'],
        ['factions', 'open:factions', '诸天势力', '天下', '诸天势力 · 看争端、疆域与和谈'],
        ['economy', 'open:economy', '凡人生计', '百艺', '凡人生计 · 看行情、产业与订单'],
        ['paths', 'open:paths', '道途', '修行', '道途 · 看流派见闻、实战与突破']
      ];
      defs.forEach(d => {
        const m = cy[d[0]];
        if(!m || typeof m.openPanel !== 'function') return;
        if(typeof m.visible === 'function'){
          let vis = false;
          try { vis = !!m.visible(s); } catch(_){ vis = false; }
          if(!vis) return;
        }
        const id = d[1];
        if(seen.has(id)) return;
        seen.add(id);
        out.push({ id, api:'CYOpen.' + d[0], key:d[0], label:d[2], group:d[3], desc:d[4], source:'open' });
      });
    }
  } catch(err){ C.pushError(s, err, 'entries:open'); }
  return out;
}
function openEntry(s, id){
  s = stateNow(s) || s;
  if(s && s.mortalDead) return false;
  const key = String(id || '');
  const rows = entryList(s);
  const row = rows.find(x => x.id === key || x.key === key || x.api === key);
  if(!row) return false;
  const C = core();
  if(row.source === 'v10') return C.open(row.api, s);
  if(row.source === 'v9') return !!(window.V9UI && V9UI.openEntry(row.key));
  if(row.source === 'v8') return !!(window.V8UI && V8UI.openEntry(row.key));
  if(row.source === 'open'){
    try {
      const m = window.CYOpen && window.CYOpen[row.key];
      return !!(m && typeof m.openPanel === 'function' && m.openPanel(s));
    } catch(_){ return false; }
  }
  return false;
}

function firstWorldFaction(s){
  if(!window.V8Politics) return null;
  const p = V8Politics.ensure(s);
  const worlds = obj(p.worlds);
  const worldsDef = window.V7Cosmos && Array.isArray(V7Cosmos.WORLDS) ? V7Cosmos.WORLDS : [];
  const current = s.v7Cosmos && s.v7Cosmos.currentWorldId;
  const wid = current || (worldsDef[0] && worldsDef[0].id) || Object.keys(worlds)[0] || 'qingming';
  const w = worlds[wid] || worlds.qingming || Object.values(worlds)[0];
  const f = w && Array.isArray(w.factions) ? w.factions[0] : null;
  if(!w || !f) return null;
  return { p, w, f, wid };
}
function firstTradeSetup(s){
  if(!window.V8Trade) return null;
  const t = V8Trade.ensure(s);
  if(!t) return null;
  const known = Object.keys(obj(t.known));
  const wid = known[0] || 'qingming';
  const worldsDef = window.V7Cosmos && Array.isArray(V7Cosmos.WORLDS) ? V7Cosmos.WORLDS : [];
  const def = worldsDef.find(x => x.id === wid);
  const res = def && Array.isArray(def.resources) && def.resources[0] ? def.resources[0] : Object.keys(obj(t.worlds[wid] && t.worlds[wid].stock))[0] || '';
  return { t, wid, res, known };
}
function firstDisciple(x){
  if(!x || !Array.isArray(x.disciples)) return null;
  return x.disciples.find(d => d && d.alive !== false) || x.disciples[0] || null;
}
function firstCrew(c, key, pred){
  return arr(c && c[key]).find(pred) || null;
}
function txOk(s, changes, reason, source){
  const res = core().tx(s, changes, { reason, source:source || 'link' });
  return res && res.ok ? res : null;
}

function L(id, name, from, to, desc, gate, apply, period){
  return { id, name, from, to, desc, gate, apply, period:period || 'month' };
}

const LINKS = [
  L('hype_to_fate', '万众惊愕化作天命', '爽点', '天命',
    '消耗 5 点震惊值，凝成一枚天命点。',
    s => !!(window.V9Hype && window.V9Fate && V9Hype.ensure(s).value >= 5),
    s => {
      const h = V9Hype.ensure(s), f = V9Fate.ensure(s);
      V9Hype.spend(s, 5);
      f.points = Math.max(0, num(f.points, 0) + 1);
      return { ok:true, text:'震惊值 -5，天命点 +1。', gains:['天命点 +1'], costs:['震惊值 -5'] };
    }),
  L('fate_to_insight', '天命照心', '天命', '悟性',
    '献出 4 枚天命点，换得一点悟性。',
    s => !!(window.V9Fate && V9Fate.ensure(s).points >= 4),
    s => {
      const f = V9Fate.ensure(s);
      f.points = Math.max(0, num(f.points, 0) - 4);
      const r = txOk(s, { insight:1 }, '天命照心：悟性 +1', 'link:fate');
      return r ? { ok:true, text:'天命点 -4，悟性 +1。', gains:['悟性 +1'], costs:['天命点 -4'] } : { ok:false, msg:'悟性结算失败' };
    }),
  L('fate_streak_to_arena', '连签气运入擂台', '天命签到', '天骄榜',
    '连续签到至少两月，擂台积分随之上涨。',
    s => !!(window.V9Fate && window.V9Arena && V9Fate.ensure(s).streak >= 2),
    s => {
      const a = V9Arena.ensure(s);
      a.points = Math.max(0, num(a.points, 0) + 2);
      return { ok:true, text:'签到气运化为擂台积分 +2。', gains:['擂台积分 +2'] };
    }),
  L('fate_title_to_sect', '天命称号镇山门', '天命称号', '宗门',
    '已有天命称号时，山门声望随名号远播。',
    s => !!(window.V9Fate && window.V9Sect && V9Fate.titles(s).length > 0),
    s => {
      const x = V9Sect.ensure(s);
      x.prestige = Math.max(0, num(x.prestige, 0) + 2);
      return { ok:true, text:'宗门声望 +2。', gains:['宗门声望 +2'] };
    }),
  L('hype_combo_to_trade', '爽文热度逼近坊市', '爽点连击', '诸天商路',
    '连击达到两层，商路需求被传闻推高。',
    s => !!(window.V9Hype && window.V8Trade && V9Hype.ensure(s).combo >= 2),
    s => {
      const z = firstTradeSetup(s);
      if(!z || !z.res) return { ok:false, msg:'尚无可交易的商路资源' };
      V8Trade.adjust(s, z.wid, z.res, -1, 2, '爽点传闻');
      return { ok:true, text:'传闻推高行情：库存 -1，需求 +2。', gains:['当地需求 +2'], costs:['当地库存 -1'] };
    }),
  L('sect_to_arena', '弟子成名入天骄榜', '宗门弟子', '天骄榜',
    '宗门弟子扬名，核心弟子的忠诚与擂台积分一同增长。',
    s => !!(window.V9Sect && window.V9Arena && firstDisciple(V9Sect.ensure(s))),
    s => {
      const x = V9Sect.ensure(s), a = V9Arena.ensure(s), d = firstDisciple(x);
      d.loyalty = clamp(num(d.loyalty, 50) + 2, 0, 100);
      a.points = Math.max(0, num(a.points, 0) + 1);
      return { ok:true, text:d.name + '忠诚 +2，擂台积分 +1。', gains:['弟子忠诚 +2', '擂台积分 +1'] };
    }),
  L('sect_to_auction', '宗门声望换来请柬', '宗门声望', '拍卖会',
    '宗门名望越高，拍卖场越愿意透露压轴消息。',
    s => !!(window.V9Sect && window.V9Auction && V9Sect.ensure(s).prestige >= 10),
    s => {
      const x = V9Sect.ensure(s), a = V9Auction.ensure(s);
      a.luck = clamp(num(a.luck, 0) + 2, 0, 99);
      return { ok:true, text:'拍卖鉴宝气运 +2。', gains:['鉴宝气运 +2'] };
    }),
  L('sect_to_politics', '宗门贡献换盟约', '宗门贡献', '界域政治',
    '消耗 15 点贡献疏通关系，让当地主事势力记住你。',
    s => !!(window.V9Sect && window.V8Politics && V9Sect.ensure(s).contribution >= 15 && firstWorldFaction(s)),
    s => {
      const x = V9Sect.ensure(s), wf = firstWorldFaction(s);
      x.contribution = Math.max(0, num(x.contribution, 0) - 15);
      wf.f.relation = clamp(num(wf.f.relation, 0) + 2, -100, 100);
      return { ok:true, text:'贡献 -15，' + (wf.f.name || '当地势力') + '关系 +2。', gains:[(wf.f.name || '势力') + '关系 +2'], costs:['贡献 -15'] };
    }),
  L('sect_facility_to_armory', '宗门匠坊温养神兵材料', '宗门设施', '神兵',
    '任一设施达到二阶，便能为神兵库温养一枚星材。',
    s => {
      if(!window.V9Sect || !window.V7Armory) return false;
      const x = V9Sect.ensure(s);
      return Object.values(obj(x.facilities)).some(f => f && num(f.lv, 1) >= 2);
    },
    s => {
      const arm = V7Armory.ensure(s);
      arm.materials = obj(arm.materials);
      arm.materials.star = Math.max(0, num(arm.materials.star, 0) + 1);
      return { ok:true, text:'神兵星材 +1。', gains:['神兵星材 +1'] };
    }),
  L('sect_disciple_to_dao', '弟子参悟帝经残页', '宗门弟子', '帝经',
    '门下有人参悟，山门库藏多出一页帝经残篇。',
    s => !!(window.V9Sect && firstDisciple(V9Sect.ensure(s))),
    s => {
      const r = txOk(s, { bag:{ dijingFragment:1 } }, '帝经残页 +1', 'link:sect');
      return r ? { ok:true, text:'帝经残页 +1。', gains:['帝经残页 +1'] } : { ok:false, msg:'背包结算失败' };
    }),
  L('auction_to_politics', '拍卖声望传到官署', '拍卖会', '界域政治',
    '拍卖场上的名声让当政势力另眼相看。',
    s => !!(window.V9Auction && window.V8Politics && V9Auction.ensure(s).reputation >= 5 && firstWorldFaction(s)),
    s => {
      const wf = firstWorldFaction(s);
      wf.f.reputation = clamp(num(wf.f.reputation, 0) + 2, -100, 100);
      return { ok:true, text:(wf.f.name || '当地势力') + '声望 +2。', gains:['界域声望 +2'] };
    }),
  L('auction_to_trade', '压轴拍品牵动供需', '拍卖会', '诸天商路',
    '拍卖余波让太初残诏金简的需求发生变化。',
    s => !!(window.V9Auction && window.V8Trade && V9Auction.ensure(s).history.length > 0),
    s => {
      V8Trade.adjust(s, 'taichu', '残诏金简', -1, 2, '拍卖余波');
      return { ok:true, text:'太初残诏库存 -1，需求 +2。', gains:['残诏需求 +2'], costs:['残诏库存 -1'] };
    }),
  L('auction_luck_to_secret', '鉴宝眼力带入秘境', '拍卖会', '诸天秘境',
    '鉴宝气运越盛，进入秘境时越容易寻到宝物。',
    s => !!(window.V9Auction && window.V9Secret && V9Auction.ensure(s).luck >= 5),
    s => {
      const sec = V9Secret.ensure(s);
      sec.luck = clamp(num(sec.luck, 0) + 2, 0, 100);
      return { ok:true, text:'秘境气运 +2。', gains:['秘境气运 +2'] };
    }),
  L('auction_history_to_arena', '拍场威名化作战意', '拍卖会', '天骄榜',
    '曾在拍卖会出手的人，擂台战意更盛。',
    s => !!(window.V9Auction && window.V9Arena && V9Auction.ensure(s).history.length > 0),
    s => {
      const a = V9Arena.ensure(s);
      a.points = Math.max(0, num(a.points, 0) + 2);
      return { ok:true, text:'擂台积分 +2。', gains:['擂台积分 +2'] };
    }),
  L('auction_exposure_to_heart', '黑市旧事化作心魔', '拍卖会', '心性',
    '黑市暴露度未清，旧事在心头留下暗影。',
    s => !!(window.V9Auction && num(V9Auction.ensure(s).exposure, 0) > 0),
    s => {
      const a = V9Auction.ensure(s);
      a.exposure = Math.max(0, num(a.exposure, 0) - 1);
      const r = txOk(s, { heartDemon:1 }, '黑市旧事：心魔 +1', 'link:auction');
      return r ? { ok:true, text:'暴露度 -1，心魔 +1。', costs:['心魔 +1'] } : { ok:false, msg:'心魔结算失败' };
    }),
  L('arena_to_politics', '榜上名次传入朝堂', '天骄榜', '界域政治',
    '跻身榜单前列，主事势力会主动递来善意。',
    s => {
      if(!window.V9Arena || !window.V8Politics) return false;
      const rank = num(V9Arena.ensure(s).rank, 0);
      return rank > 0 && rank <= 20 && !!firstWorldFaction(s);
    },
    s => {
      const wf = firstWorldFaction(s);
      wf.f.relation = clamp(num(wf.f.relation, 0) + 2, -100, 100);
      return { ok:true, text:(wf.f.name || '当地势力') + '关系 +2。', gains:['界域关系 +2'] };
    }),
  L('arena_win_to_hype', '擂台连胜引爆舆论', '天骄榜', '爽点',
    '只要擂台胜过一场，这段战绩就会被传成爽文。',
    s => !!(window.V9Arena && window.V9Hype && V9Arena.ensure(s).wins >= 1),
    s => {
      V9Hype.onHype(s, '打脸', 'minor', '擂台战报传遍坊市');
      return { ok:true, text:'震惊值随战报上涨。', gains:['震惊值与连击'] };
    }),
  L('arena_points_to_fate', '擂台积分换天命', '天骄榜', '天命',
    '消耗 10 点擂台积分，把胜势凝成 2 枚天命点。',
    s => !!(window.V9Arena && window.V9Fate && V9Arena.ensure(s).points >= 10),
    s => {
      const a = V9Arena.ensure(s), f = V9Fate.ensure(s);
      a.points = Math.max(0, num(a.points, 0) - 10);
      f.points = Math.max(0, num(f.points, 0) + 2);
      return { ok:true, text:'擂台积分 -10，天命点 +2。', gains:['天命点 +2'], costs:['擂台积分 -10'] };
    }),
  L('arena_title_to_auction', '榜上称号得鉴宝眼', '天骄榜', '拍卖会',
    '拥有擂台称号的人，在拍卖场更容易看出真伪。',
    s => !!(window.V9Arena && window.V9Auction && V9Arena.ensure(s).titles.length > 0),
    s => {
      const au = V9Auction.ensure(s);
      au.luck = clamp(num(au.luck, 0) + 1, 0, 99);
      au.reputation = clamp(num(au.reputation, 0) + 1, 0, 100);
      return { ok:true, text:'鉴宝气运 +1，拍卖声望 +1。', gains:['鉴宝气运 +1', '拍卖声望 +1'] };
    }),
  L('arena_season_to_sect', '赛季名望反哺宗门', '天骄榜', '宗门',
    '新赛季开启后，榜上名望会带回宗门，化为贡献。',
    s => !!(window.V9Arena && window.V9Sect && V9Arena.ensure(s).season >= 2),
    s => {
      const x = V9Sect.ensure(s);
      x.contribution = Math.max(0, num(x.contribution, 0) + 5);
      return { ok:true, text:'宗门贡献 +5。', gains:['宗门贡献 +5'] };
    }),
  L('crew_trade_to_market', '经商追随者打通货路', '人物班底', '诸天商路',
    '在侧的经商追随者会为商路带回一批紧俏货。',
    s => {
      if(!window.V9Crew || !window.V8Trade) return false;
      const c = V9Crew.ensure(s);
      return !!firstCrew(c, 'followers', f => f && f.alive !== false && f.status === '在侧' && f.specialty === '经商');
    },
    s => {
      const z = firstTradeSetup(s);
      if(!z || !z.res) return { ok:false, msg:'尚无可交易的商路资源' };
      V8Trade.adjust(s, z.wid, z.res, -1, 1, '班底商路');
      z.t.inventory = obj(z.t.inventory);
      z.t.inventory[z.res] = Math.max(0, num(z.t.inventory[z.res], 0) + 1);
      return { ok:true, text:z.res + ' 入库 +1，当地需求 +1。', gains:[z.res + ' +1'], costs:['当地库存 -1'] };
    }),
  L('crew_red_to_heal', '道侣护持调息', '道侣', '气血',
    '道侣在侧照看，气血伤势得到温养。',
    s => {
      if(!window.V9Crew) return false;
      const c = V9Crew.ensure(s);
      return !!firstCrew(c, 'reds', r => r && r.alive !== false && num(r.favor, 0) >= 50);
    },
    s => {
      const r = txOk(s, { hp:5 }, '道侣护持：气血 +5', 'link:crew');
      return r ? { ok:true, text:'气血 +5。', gains:['气血 +5'] } : { ok:false, msg:'气血结算失败' };
    }),
  L('crew_fighter_to_power', '战斗追随者切磋悟招', '追随者', '战力',
    '与战斗追随者切磋，对方真正获得战力成长。',
    s => {
      if(!window.V9Crew) return false;
      const c = V9Crew.ensure(s);
      return !!firstCrew(c, 'followers', f => f && f.alive !== false && f.specialty === '战斗');
    },
    s => {
      const c = V9Crew.ensure(s);
      const f = firstCrew(c, 'followers', x => x && x.alive !== false && x.specialty === '战斗');
      f.power = Math.max(1, Math.round((num(f.power, 1) + 0.5) * 10) / 10);
      return { ok:true, text:f.name + '战力 +0.5。', gains:[f.name + ' 战力 +0.5'] };
    }),
  L('crew_lover_to_sect', '道侣安定门中人心', '道侣', '宗门',
    '道侣与门中弟子相处融洽，弟子忠诚得到稳固。',
    s => {
      if(!window.V9Crew || !window.V9Sect) return false;
      const c = V9Crew.ensure(s), x = V9Sect.ensure(s);
      return !!(firstDisciple(x) && firstCrew(c, 'reds', r => r && r.alive !== false && (r.stage === '道侣' || num(r.favor, 0) >= 75)));
    },
    s => {
      const x = V9Sect.ensure(s);
      const d = firstDisciple(x);
      d.loyalty = clamp(num(d.loyalty, 50) + 2, 0, 100);
      return { ok:true, text:d.name + '忠诚 +2。', gains:['弟子忠诚 +2'] };
    }),
  L('crew_soothe_to_heart', '安抚班底化去妒意', '人物班底', '心性',
    '主动安抚班底，妒意下降，心魔也随之消退。',
    s => !!(window.V9Crew && V9Crew.ensure(s).jealousy > 0),
    s => {
      const c = V9Crew.ensure(s);
      c.jealousy = Math.max(0, num(c.jealousy, 0) - 5);
      const r = txOk(s, { heartDemon:-1 }, '安抚班底：心魔 -1', 'link:crew');
      return r ? { ok:true, text:'妒意 -5，心魔 -1。', gains:['心魔 -1'], costs:['妒意 -5'] } : { ok:false, msg:'心魔结算失败' };
    }),
  L('secret_ore_to_armory', '秘境神兵胚回流匠炉', '秘境', '神兵',
    '把秘境所得神兵胚交给匠炉，真实转化为神兵星材。',
    s => {
      if(!window.V9Secret || !window.V7Armory) return false;
      const c = V9Secret.ensure(s);
      return c.relics.some(r => r && !r.used && /神兵|胚|矿/.test(String(r.type || r.name || '')));
    },
    s => {
      const c = V9Secret.ensure(s);
      const relic = c.relics.find(r => r && !r.used && /神兵|胚|矿/.test(String(r.type || r.name || '')));
      const res = V9Secret.useRelic(s, relic.id);
      return res && res.ok !== false ? res : { ok:false, msg:(res && res.msg) || '神兵胚无法转化' };
    }),
  L('secret_frag_to_dao', '秘境残页补全帝经', '秘境', '帝经',
    '秘境所得帝经残页直接写入帝经残篇。',
    s => {
      if(!window.V9Secret || !window.V7Dao) return false;
      const c = V9Secret.ensure(s);
      return c.relics.some(r => r && !r.used && /帝经|残页/.test(String(r.type || r.name || '')));
    },
    s => {
      const c = V9Secret.ensure(s);
      const relic = c.relics.find(r => r && !r.used && /帝经|残页/.test(String(r.type || r.name || '')));
      const res = V9Secret.useRelic(s, relic.id);
      return res && res.ok !== false ? res : { ok:false, msg:(res && res.msg) || '帝经残页无法参悟' };
    }),
  L('secret_herb_to_alchemy', '秘境仙草入药囊', '秘境', '丹道',
    '把秘境仙草炼成灵草材料，供后续开炉。',
    s => {
      if(!window.V9Secret) return false;
      const c = V9Secret.ensure(s);
      return c.relics.some(r => r && !r.used && /仙草|灵草|草/.test(String(r.type || r.name || '')));
    },
    s => {
      const c = V9Secret.ensure(s);
      const relic = c.relics.find(r => r && !r.used && /仙草|灵草|草/.test(String(r.type || r.name || '')));
      const res = V9Secret.useRelic(s, relic.id);
      return res && res.ok !== false ? res : { ok:false, msg:(res && res.msg) || '仙草无法转化' };
    }),
  L('secret_token_to_auction', '秘境令换拍卖情报', '秘境', '拍卖会',
    '消耗一枚秘境令，从特殊渠道换来鉴宝气运。',
    s => !!(window.V9Secret && window.V9Auction && V9Secret.ensure(s).tokens >= 1),
    s => {
      const sec = V9Secret.ensure(s), a = V9Auction.ensure(s);
      sec.tokens = Math.max(0, num(sec.tokens, 0) - 1);
      a.luck = clamp(num(a.luck, 0) + 3, 0, 99);
      return { ok:true, text:'秘境令 -1，鉴宝气运 +3。', gains:['鉴宝气运 +3'], costs:['秘境令 -1'] };
    }),
  L('secret_rival_to_arena', '秘境宿敌约战擂台', '秘境', '天骄榜',
    '秘境中结下的宿敌公开约战，胜势化为擂台积分。',
    s => !!(window.V9Secret && window.V9Arena && V9Secret.ensure(s).rivals.length > 0),
    s => {
      const a = V9Arena.ensure(s);
      a.points = Math.max(0, num(a.points, 0) + 2);
      return { ok:true, text:'擂台积分 +2。', gains:['擂台积分 +2'] };
    }),
  L('trade_route_to_politics', '通商行迹惠及地方', '诸天商路', '界域政治',
    '已探明的商路让地方势力愿意给出更多信任。',
    s => !!(window.V8Trade && window.V8Politics && Object.keys(obj(V8Trade.ensure(s).known)).length > 0 && firstWorldFaction(s)),
    s => {
      const wf = firstWorldFaction(s);
      wf.f.relation = clamp(num(wf.f.relation, 0) + 1, -100, 100);
      return { ok:true, text:(wf.f.name || '当地势力') + '关系 +1。', gains:['界域关系 +1'] };
    }),
  L('trade_goods_to_sect', '商货入库换宗门贡献', '诸天商路', '宗门',
    '把一件库存交给宗门任务堂，换得贡献。',
    s => {
      if(!window.V8Trade || !window.V9Sect) return false;
      const t = V8Trade.ensure(s), inv = obj(t.inventory);
      return Object.keys(inv).some(k => num(inv[k], 0) >= 1);
    },
    s => {
      const t = V8Trade.ensure(s), inv = obj(t.inventory);
      const k = Object.keys(inv).find(x => num(inv[x], 0) >= 1);
      inv[k] = Math.max(0, num(inv[k], 0) - 1);
      if(!inv[k]) delete inv[k];
      const x = V9Sect.ensure(s);
      x.contribution = Math.max(0, num(x.contribution, 0) + 3);
      return { ok:true, text:k + ' -1，宗门贡献 +3。', gains:['宗门贡献 +3'], costs:[k + ' -1'] };
    }),
  L('trade_route_to_auction', '商路请柬送进拍卖行', '诸天商路', '拍卖会',
    '拥有多条商路的人，会收到拍卖行额外送来的请柬。',
    s => !!(window.V8Trade && window.V9Auction && Object.keys(obj(V8Trade.ensure(s).known)).length >= 2),
    s => {
      const a = V9Auction.ensure(s);
      a.invites = clamp(num(a.invites, 0) + 1, 0, 9);
      return { ok:true, text:'拍卖请柬 +1。', gains:['拍卖请柬 +1'] };
    }),
  L('trade_contract_to_hype', '商队抵境传为奇谈', '诸天商路', '爽点',
    '在途商队即将抵达的消息引来众人围观。',
    s => !!(window.V8Trade && window.V9Hype && V8Trade.ensure(s).contracts.length > 0),
    s => {
      V9Hype.onHype(s, '暴富', 'minor', '商队满载而归的消息传遍城中');
      return { ok:true, text:'震惊值随商队消息上涨。', gains:['震惊值与连击'] };
    }),
  L('trade_inventory_to_sale', '库存变现回流灵石', '诸天商路', '灵石',
    '把一件库存按真实行情卖出，完成一次商路闭环。',
    s => {
      if(!window.V8Trade) return false;
      const t = V8Trade.ensure(s), inv = obj(t.inventory);
      return Object.keys(inv).some(k => num(inv[k], 0) >= 1) && Object.keys(obj(t.known)).length > 0;
    },
    s => {
      const t = V8Trade.ensure(s), inv = obj(t.inventory);
      const k = Object.keys(inv).find(x => num(inv[x], 0) >= 1);
      const wid = Object.keys(obj(t.known))[0];
      const res = V8Trade.sell(s, wid, k, 1);
      return res && res.ok !== false ? res : { ok:false, msg:(res && res.msg) || '出货失败' };
    }),
  L('politics_rep_to_arena', '界域声望化作榜上底气', '界域政治', '天骄榜',
    '主事势力对你的好评，转化为擂台积分。',
    s => {
      if(!window.V8Politics || !window.V9Arena) return false;
      const wf = firstWorldFaction(s);
      return !!(wf && num(wf.f.reputation, 0) >= 3);
    },
    s => {
      const a = V9Arena.ensure(s);
      a.points = Math.max(0, num(a.points, 0) + 2);
      return { ok:true, text:'擂台积分 +2。', gains:['擂台积分 +2'] };
    }),
  L('politics_relation_to_auction', '人情关系换来拍场体面', '界域政治', '拍卖会',
    '与主事势力关系良好，拍卖行给出更高声望。',
    s => {
      if(!window.V8Politics || !window.V9Auction) return false;
      const wf = firstWorldFaction(s);
      return !!(wf && num(wf.f.relation, 0) >= 3);
    },
    s => {
      const a = V9Auction.ensure(s);
      a.reputation = clamp(num(a.reputation, 0) + 2, 0, 100);
      return { ok:true, text:'拍卖声望 +2。', gains:['拍卖声望 +2'] };
    }),
  L('politics_wanted_to_secret', '通缉令逼出秘境潜行', '界域政治', '秘境',
    '背负通缉时潜入秘境，反而更懂得避人耳目。',
    s => {
      if(!window.V8Politics || !window.V9Secret) return false;
      const wf = firstWorldFaction(s);
      return !!(wf && num(wf.f.wanted, 0) > 0);
    },
    s => {
      const wf = firstWorldFaction(s), sec = V9Secret.ensure(s);
      wf.f.wanted = Math.max(0, num(wf.f.wanted, 0) - 1);
      sec.luck = clamp(num(sec.luck, 0) + 3, 0, 100);
      return { ok:true, text:'通缉 -1，秘境气运 +3。', gains:['秘境气运 +3'], costs:['通缉 -1'] };
    }),
  L('politics_grudge_to_heart', '旧怨压心成障', '界域政治', '心性',
    '势力间的陈年积怨若不放下，会在心上留下魔障。',
    s => {
      if(!window.V8Politics) return false;
      const wf = firstWorldFaction(s);
      return !!(wf && num(wf.f.grudge, 0) > 0);
    },
    s => {
      const wf = firstWorldFaction(s);
      wf.f.grudge = Math.max(0, num(wf.f.grudge, 0) - 1);
      const r = txOk(s, { heartDemon:1 }, '旧怨压心：心魔 +1', 'link:politics');
      return r ? { ok:true, text:'积怨 -1，心魔 +1。', costs:['心魔 +1'] } : { ok:false, msg:'心魔结算失败' };
    }),
  L('politics_embargo_to_trade', '解除禁运恢复库存', '界域政治', '诸天商路',
    '疏通禁运后，当地商路库存得到一批补充。',
    s => {
      if(!window.V8Politics || !window.V8Trade) return false;
      const wf = firstWorldFaction(s);
      return !!(wf && num(wf.w.embargo, 0) > 0 && firstTradeSetup(s));
    },
    s => {
      const wf = firstWorldFaction(s), z = firstTradeSetup(s);
      wf.w.embargo = Math.max(0, num(wf.w.embargo, 0) - 1);
      if(z && z.res) V8Trade.adjust(s, z.wid, z.res, 2, 0, '解除禁运');
      return { ok:true, text:'禁运 -1，商路库存 +2。', gains:['当地库存 +2'], costs:['禁运 -1'] };
    }),
  L('bonds_favor_to_crew', '旧人欠情反哺班底', '人物关系网', '人物班底',
    '旧人欠下的人情让追随者更愿意留在身边。',
    s => {
      if(!window.V8Bonds || !window.V9Crew) return false;
      const b = V8Bonds.ensure(s), c = V9Crew.ensure(s);
      return Object.values(obj(b.people)).some(p => p && p.alive !== false && num(p.favors, 0) >= 1) &&
        !!firstCrew(c, 'followers', f => f && f.alive !== false);
    },
    s => {
      const c = V9Crew.ensure(s);
      const f = firstCrew(c, 'followers', x => x && x.alive !== false);
      f.loyalty = clamp(num(f.loyalty, 40) + 2, 0, 100);
      return { ok:true, text:f.name + '忠诚 +2。', gains:[f.name + ' 忠诚 +2'] };
    }),
  L('bonds_memory_to_insight', '故人旧事照见道心', '人物关系网', '悟性',
    '一段被记住的旧事，能让人看清一点修行本心。',
    s => {
      if(!window.V8Bonds) return false;
      const b = V8Bonds.ensure(s);
      return Object.values(obj(b.people)).some(p => p && p.alive !== false && arr(p.memory).length > 0);
    },
    s => {
      const r = txOk(s, { insight:1 }, '故人旧事：悟性 +1', 'link:bonds');
      return r ? { ok:true, text:'悟性 +1。', gains:['悟性 +1'] } : { ok:false, msg:'悟性结算失败' };
    }),
  L('bonds_grudge_to_arena', '宿怨逼人登台', '人物关系网', '天骄榜',
    '记着旧怨的人会把你逼上擂台，战意凝成积分。',
    s => {
      if(!window.V8Bonds) return false;
      const b = V8Bonds.ensure(s);
      return Object.values(obj(b.people)).some(p => p && p.alive !== false && num(p.grudges, 0) > 0);
    },
    s => {
      const a = V9Arena.ensure(s);
      a.points = Math.max(0, num(a.points, 0) + 2);
      return { ok:true, text:'擂台积分 +2。', gains:['擂台积分 +2'] };
    }),
  L('bonds_relation_to_hype', '故人当众为你扬名', '人物关系网', '爽点',
    '关系深厚的故人当众说出你的战绩，震惊值随之上涨。',
    s => {
      if(!window.V8Bonds || !window.V9Hype) return false;
      const b = V8Bonds.ensure(s);
      return Object.values(obj(b.people)).some(p => p && p.alive !== false && num(p.relationScore, 0) >= 5);
    },
    s => {
      V9Hype.onHype(s, '震惊', 'minor', '故人当众道出你的战绩');
      return { ok:true, text:'震惊值与连击上涨。', gains:['震惊值与连击'] };
    }),
  L('alchemy_bag_to_heal', '随身灵丹温养气血', '丹道', '气血',
    '服下一枚回春丹，真实消耗背包物品并恢复气血。',
    s => !!(window.V9Hype && s && obj(s.bag).healPill >= 1),
    s => {
      const r = txOk(s, { hp:10, bag:{ healPill:-1 } }, '回春丹：气血 +10', 'link:alchemy');
      return r ? { ok:true, text:'回春丹 -1，气血 +10。', gains:['气血 +10'], costs:['回春丹 -1'] } : { ok:false, msg:'丹药或气血结算失败' };
    }),
  L('sword_art_to_armory', '剑修悟意温养星材', '功法流派', '神兵',
    '把一点悟性投入本命法器，神兵星材随剑意增长。',
    s => !!(window.V7Armory && window.V9Fate && arr(s.techniques).length > 0),
    s => {
      const arm = V7Armory.ensure(s);
      arm.materials = obj(arm.materials);
      arm.materials.star = Math.max(0, num(arm.materials.star, 0) + 1);
      const r = txOk(s, { insight:-1 }, '剑意温养：悟性 -1', 'link:armory');
      return r ? { ok:true, text:'星材 +1，悟性 -1。', gains:['神兵星材 +1'], costs:['悟性 -1'] } : { ok:false, msg:'悟性不足' };
    }),
  L('craft_to_market', '百艺订单改变坊市', '百艺', '诸天商路',
    '丹炉开出一批订单，坊市原料库存与需求随之变化。',
    s => {
      if(!window.V8Trade || !s || !s.v34 || !s.v34.craftSkill) return false;
      return !!firstTradeSetup(s);
    },
    s => {
      const z = firstTradeSetup(s);
      if(!z || !z.res) return { ok:false, msg:'尚无坊市资源' };
      V8Trade.adjust(s, z.wid, z.res, -1, 1, '百艺订单');
      return { ok:true, text:z.res + ' 库存 -1，需求 +1。', gains:['当地需求 +1'], costs:['当地库存 -1'] };
    }),
  L('v10sect_to_trade', '宗门库房调拨商货', '宗门经营', '诸天商路',
    '从宗门库房调拨物资，换成一件可流通商货。',
    s => !!(window.V10Sect && window.V8Trade && s.v10Sect && s.v10Sect.created && num(s.v10Sect.resources && s.v10Sect.resources.supplies, 0) >= 4 && firstTradeSetup(s)),
    s => {
      const x = V10Sect.ensure(s), z = firstTradeSetup(s);
      if(!z || !z.res) return { ok:false, msg:'尚无商路货物' };
      x.resources.supplies = Math.max(0, num(x.resources.supplies, 0) - 4);
      z.t.inventory = obj(z.t.inventory);
      z.t.inventory[z.res] = Math.max(0, num(z.t.inventory[z.res], 0) + 1);
      return { ok:true, text:'宗门物资 -4，' + z.res + ' 入库 +1。', gains:[z.res + ' +1'], costs:['宗门物资 -4'] };
    }),
  L('v10sect_to_politics', '宗门影响力换外交善意', '宗门经营', '界域政治',
    '消耗两点宗门影响力，换取主事势力的正式善意。',
    s => !!(window.V10Sect && window.V8Politics && s.v10Sect && s.v10Sect.created && num(s.v10Sect.resources && s.v10Sect.resources.influence, 0) >= 2 && firstWorldFaction(s)),
    s => {
      const x = V10Sect.ensure(s), wf = firstWorldFaction(s);
      x.resources.influence = Math.max(0, num(x.resources.influence, 0) - 2);
      wf.f.relation = clamp(num(wf.f.relation, 0) + 2, -100, 100);
      return { ok:true, text:'宗门影响力 -2，' + (wf.f.name || '当地势力') + '关系 +2。', gains:['界域关系 +2'], costs:['宗门影响力 -2'] };
    }),
  L('v10sect_to_arena', '核心弟子出山试剑', '宗门经营', '天骄榜',
    '核心弟子代表山门登台试剑，弟子忠诚与擂台积分同时增长。',
    s => !!(window.V10Sect && window.V9Arena && s.v10Sect && s.v10Sect.created && arr(s.v10Sect.coreDisciples).length > 0),
    s => {
      const x = V10Sect.ensure(s), a = V9Arena.ensure(s), d = arr(x.coreDisciples).find(v => v && v.alive !== false);
      if(!d) return { ok:false, msg:'山门暂无核心弟子' };
      d.loyalty = clamp(num(d.loyalty, 50) + 2, 0, 100);
      a.points = Math.max(0, num(a.points, 0) + 2);
      return { ok:true, text:d.name + '忠诚 +2，擂台积分 +2。', gains:[d.name + ' 忠诚 +2', '擂台积分 +2'] };
    })
];

function linkKey(spec, s){
  return spec.period === 'once' ? spec.id : spec.id + ':' + nowMonth(s);
}
function availableLinks(s){
  s = stateNow(s);
  if(!s) return [];
  if(s.mortalDead) return [];
  ensureAll(s);
  const c = core().ensure(s);
  return LINKS.filter(spec => {
    const key = linkKey(spec, s);
    if(Object.prototype.hasOwnProperty.call(c.linkRuns, key)) return false;
    try { return !!spec.gate(s); }
    catch(err){ core().pushError(s, err, 'link-gate:' + spec.id); return false; }
  }).slice(0, 12);
}
function runLink(s, id, opts){
  s = stateNow(s);
  opts = obj(opts);
  if(!s || !s.created) return { ok:false, msg:'命途尚未开始' };
  if(s.mortalDead) return { ok:false, dead:true, msg:'此生已落幕，请先转世或传承。' };
  ensureAll(s);
  const C = core();
  const c = C.ensure(s);
  const spec = LINKS.find(row => row.id === id);
  if(!spec) return { ok:false, msg:'没有这条联动' };
  const key = linkKey(spec, s);
  if(!opts.force && Object.prototype.hasOwnProperty.call(c.linkRuns, key)) return { ok:false, duplicate:true, msg:'这段机缘本月已经触发', text:'这段机缘本月已经触发' };
  try {
    if(!spec.gate(s)) return { ok:false, msg:'触发条件尚未满足' };
  } catch(err){
    C.pushError(s, err, 'link-gate:' + spec.id);
    return { ok:false, msg:'触发条件校验失败' };
  }
  let res;
  try { res = spec.apply(s, opts) || { ok:false, msg:'联动没有产生结果' }; }
  catch(err){
    C.pushError(s, err, 'link-run:' + spec.id);
    return { ok:false, msg:String(err && err.message || '联动执行失败') };
  }
  if(res.ok === false) return res;
  const count = Math.max(0, round(c.linkRuns[key] && c.linkRuns[key].count, 0)) + 1;
  c.linkRuns[key] = { id:spec.id, at:nowMonth(s), count };
  pushCap(c.linkLogs, { at:nowMonth(s), id:spec.id, name:spec.name, from:spec.from, to:spec.to, text:String(res.text || '').slice(0, 120) }, 100);
  c.counters.links++;
  C.log(s, 'link', spec.name + '：' + String(res.text || '').slice(0, 100), spec.id);
  try {
    if(window.V10UI && typeof V10UI.linkFeedback === 'function') V10UI.linkFeedback(spec, res);
  } catch(_){}
  toastSafe(spec.name + '：' + String(res.text || '已生效').slice(0, 46));
  return Object.assign({ id:spec.id, name:spec.name, text:res.text || spec.desc }, res, { ok:true, text:res.text || spec.desc });
}
function linkByKey(key){ return LINKS.find(x => x.id === key || x.name === key) || null; }

function readJson(key, fallback){
  try {
    const raw = localStorage.getItem(key);
    if(!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch(_){ return fallback; }
}
function writeJson(key, value){
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch(_){ return false; }
}
function sanitizeSlots(list){
  return arr(list).filter(row => row && typeof row === 'object' && row.id && row.state && typeof row.state === 'object')
    .map(row => ({
      id:String(row.id).slice(0, 48),
      label:String(row.label || '未命名存档').slice(0, 24),
      month:Math.max(1, round(row.month, 1)),
      savedAt:Math.max(0, num(row.savedAt, 0)),
      version:String(row.version || VERSION).slice(0, 24),
      bytes:Math.max(0, round(row.bytes, 0)),
      state:row.state
    }))
    .sort((a, b) => (b.savedAt || b.month) - (a.savedAt || a.month) || (b.month - a.month))
    .slice(0, MAX_SLOTS);
}
function listSlots(){
  return sanitizeSlots(readJson(SLOT_KEY, [])).map(row => ({
    id:row.id, label:row.label, month:row.month, savedAt:row.savedAt, version:row.version, bytes:row.bytes
  }));
}
function saveSlot(s, label, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未开始' };
  ensureAll(s);
  const audit = core().audit(s);
  if(!audit.ok) core().repair(s);
  const stateCopy = clone(s);
  if(!stateCopy) return { ok:false, msg:'状态无法序列化，未写入存档槽' };
  stateCopy.v10Core = core().ensure(stateCopy);
  const text = JSON.stringify(stateCopy);
  const slots = sanitizeSlots(readJson(SLOT_KEY, []));
  const slotId = String(id || ('slot_' + (slots.length ? Math.max.apply(null, slots.map(x => num(String(x.id).replace(/\D+/g, ''), 0))) + 1 : 1))).slice(0, 48);
  const row = {
    id:slotId,
    label:String(label || (s.name || '无名修士') + ' · 第' + nowMonth(s) + '月').slice(0, 24),
    month:nowMonth(s),
    savedAt:Math.max(num(s.lastSaved, 0), nowMonth(s) * 1000 + slots.length),
    version:VERSION,
    bytes:text.length,
    state:stateCopy
  };
  const next = slots.filter(x => x.id !== slotId);
  next.unshift(row);
  if(!writeJson(SLOT_KEY, next.slice(0, MAX_SLOTS))) return { ok:false, msg:'存档槽空间不足，未覆盖原数据' };
  core().ensure(s).counters.saves++;
  core().log(s, 'save', '已写入存档槽：' + row.label, slotId);
  return { ok:true, slot:listSlots().find(x => x.id === slotId), text:'已保存到存档槽：' + row.label };
}
function beforeMajor(s, label){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'没有可备份的命途' };
  ensureAll(s);
  let snapshot = null;
  try { if(window.V5Save && typeof V5Save.snapshot === 'function') snapshot = V5Save.snapshot('v10-pre-' + String(label || 'op').slice(0, 16)); }
  catch(_){}
  const backup = {
    id:'pre_' + nowMonth(s) + '_' + String(label || 'op').slice(0, 16),
    label:String(label || '重大操作前').slice(0, 24),
    month:nowMonth(s),
    savedAt:Math.max(num(s.lastSaved, 0), nowMonth(s) * 1000),
    state:clone(s)
  };
  const list = arr(readJson(PRE_BACKUP_KEY, [])).filter(x => x && x.state);
  list.unshift(backup);
  writeJson(PRE_BACKUP_KEY, list.slice(0, MAX_PRE));
  return { ok:true, snapshot, backup:backup.id };
}
function latestPreBackup(){
  const list = arr(readJson(PRE_BACKUP_KEY, [])).filter(x => x && x.state);
  return list[0] || null;
}
function loadSlot(id){
  const slots = sanitizeSlots(readJson(SLOT_KEY, []));
  const row = slots.find(x => x.id === id);
  if(!row) return { ok:false, msg:'找不到这个存档槽' };
  const s = stateNow();
  if(s && s.created) beforeMajor(s, 'loadslot');
  let migrated;
  try {
    migrated = window.V5Save && typeof V5Save.migrate === 'function'
      ? V5Save.migrate({ state:clone(row.state), saveSchema:5 })
      : core().migrate({ state:clone(row.state) });
  } catch(err){ return { ok:false, msg:'存档槽数据损坏：' + String(err && err.message || err) }; }
  const next = migrated && migrated.state ? migrated.state : migrated;
  const text = JSON.stringify({ format:'chenyuan-save-v5', schema:5, exportedAt:row.savedAt, state:next });
  let res;
  try {
    res = window.V5Save && typeof V5Save.importText === 'function'
      ? V5Save.importText(text)
      : { ok:false, text:'V5 存档管理尚未加载' };
  } catch(err){ return { ok:false, msg:'读档失败，原存档保留：' + String(err && err.message || err) }; }
  if(res && res.ok === false) return { ok:false, msg:(res.text || '读档失败') + '；原存档未被替换' };
  try { ensureAll(stateNow()); if(window.V5Save && V5Save.saveNow) V5Save.saveNow(); } catch(_){}
  return { ok:true, slot:id, text:'已读取存档槽：' + row.label };
}
function deleteSlot(id){
  const slots = sanitizeSlots(readJson(SLOT_KEY, []));
  const next = slots.filter(x => x.id !== id);
  if(next.length === slots.length) return { ok:false, msg:'找不到这个存档槽' };
  if(!writeJson(SLOT_KEY, next)) return { ok:false, msg:'删除失败，存档槽保持原样' };
  return { ok:true, text:'已删除存档槽' };
}
function integrity(s){
  s = stateNow(s);
  if(!s) return { ok:false, issues:['没有当前存档'] };
  ensureAll(s);
  const audit = core().audit(s);
  const issues = audit.issues.map(x => x.path + ': ' + x.kind);
  if(!s.created) issues.push('state.created 缺失');
  if(!s.bag || typeof s.bag !== 'object' || Array.isArray(s.bag)) issues.push('state.bag 结构异常');
  const t = s.v8Trade;
  if(t && t.worlds){
    Object.keys(t.worlds).forEach(wid => {
      const w = t.worlds[wid];
      Object.keys(obj(w.stock)).forEach(res => {
        if(num(w.stock[res], 0) < 0) issues.push('v8Trade.' + wid + '.' + res + ' 库存为负');
      });
    });
  }
  return { ok:issues.length === 0, issues:issues.slice(0, 40), checkedAt:nowMonth(s), modules:registerModules() };
}
function recoverFrom(raw){
  let migrated;
  try { migrated = core().migrate(raw); }
  catch(err){ return { ok:false, msg:String(err && err.message || err), originalPreserved:true }; }
  const stateText = JSON.stringify(migrated.state);
  return { ok:true, state:migrated.state, from:migrated.from, to:migrated.to, bytes:stateText.length, originalPreserved:true };
}
function installSaveHooks(){
  const S = window.V5Save;
  if(!S || S.__v10Wrapped) return;
  const origMigrate = S.migrate;
  if(typeof origMigrate === 'function'){
    S.migrate = function(raw){
      const res = origMigrate.apply(this, arguments);
      try {
        const m = core().migrate(res && res.state ? res.state : raw);
        if(res && m && m.state){
          core().ensure(m.state);
          res.state = m.state;
          res.v10To = m.to;
          res.v10Preserved = true;
        }
      } catch(_){}
      return res;
    };
  }
  const origImport = S.importText;
  if(typeof origImport === 'function'){
    S.importText = function(){
      const cur = stateNow();
      if(cur && cur.created) beforeMajor(cur, 'import');
      const res = origImport.apply(this, arguments);
      if(res && res.ok){
        try { ensureAll(stateNow()); if(S.saveNow) S.saveNow(); } catch(_){}
      }
      return res;
    };
  }
  const origRestore = S.restoreBackup;
  if(typeof origRestore === 'function'){
    S.restoreBackup = function(){
      const cur = stateNow();
      if(cur && cur.created) beforeMajor(cur, 'restore');
      return origRestore.apply(this, arguments).then(function(res){
        if(res && res.ok){
          try { ensureAll(stateNow()); if(S.saveNow) S.saveNow(); } catch(_){}
        }
        return res;
      });
    };
  }
  try { Object.defineProperty(S, '__v10Wrapped', { value:true }); } catch(_){ S.__v10Wrapped = true; }
}

function wrapPlotHook(){
  const W = window.V8World;
  if(!W || typeof W.onPlotResolved !== 'function' || W.onPlotResolved.__v10Wrapped) return;
  const orig = W.onPlotResolved;
  const wrapped = function(){
    const out = orig.apply(this, arguments);
    if(arguments[0] && arguments[0].created) onPlotResolved.apply(null, arguments);
    return out;
  };
  wrapped.__v10Wrapped = true;
  wrapped.__wrappedOriginal = orig;
  W.onPlotResolved = wrapped;
}
function installClock(){
  if(!window.V55Clock || typeof V55Clock.registerStage !== 'function' || window.V55Clock.__v10Registered) return;
  try {
    V55Clock.registerStage('age', function(ctx){
      const s = ctx && ctx.s;
      if(s && s.created) tickAll(s, s.worldMonths);
    }, 'v10-world-tick');
    window.V55Clock.__v10Registered = true;
  } catch(err){ core().pushError(stateNow(), err, 'clock-register'); }
}

function carrySnapshot(c){
  c = obj(c);
  return {
    settings: clone(c.settings) || {},
    achievements: clone(c.achievements) || {},
    claims: clone(c.claims) || {},
    processed: clone(c.processed) || {},
    counters: clone(c.counters) || {},
    appearance: clone(c.ui && c.ui.appearance) || {},
    favorites: clone(c.ui && c.ui.favorites) || [],
    linkRuns: clone(c.linkRuns) || {},
    linkLogs: clone(c.linkLogs) || [],
    logs: clone(c.logs) || [],
    at: nowMonth(stateNow())
  };
}
function applyCarry(s, snap){
  s = stateNow(s);
  const C = core();
  if(!s || !snap || !C) return;
  const next = C.ensure(s);
  next.settings = Object.assign({}, next.settings, obj(snap.settings));
  next.achievements = Object.assign({}, next.achievements, obj(snap.achievements));
  next.claims = Object.assign({}, obj(snap.claims), next.claims);
  next.processed = Object.assign({}, obj(snap.processed), next.processed);
  next.counters = Object.assign({}, next.counters, obj(snap.counters));
  next.ui = obj(next.ui);
  next.ui.appearance = Object.assign({}, next.ui.appearance, obj(snap.appearance));
  next.ui.favorites = Array.from(new Set(arr(snap.favorites).concat(arr(next.ui.favorites)))).slice(0, 8);
  next.linkRuns = Object.assign({}, obj(snap.linkRuns), next.linkRuns);
  next.linkLogs = arr(snap.linkLogs).concat(next.linkLogs).slice(-100);
  next.logs = arr(snap.logs).concat(next.logs).slice(-MAX_LOGS_FALLBACK);
  next.migration = Object.assign({}, next.migration, {
    from:'reincarnation', to:VERSION, at:num(snap.at, 0), preserved:true
  });
  C.ensure(s);
}
const MAX_LOGS_FALLBACK = 160;
const DEAD_GUARDS = {
  V10Combat: [
    'visible','panelHtml','openPanel','handleClick','tick',
    'start','createBattle','startBattle','action','act','resolve','autoBattle','autoStep',
    'quickResolve','quickBattle','saveBattle','loadBattle','snapshotBattle','restoreBattle','abandonBattle',
    'learn','learnAll','practice','setLoadout','upgradeSkill','comprehend','deduce','createCustom',
    'repair','recoverLost','renameCustom','prepareTribulation','startTribulation','tribulationAction',
    'resolveTribulation','breakthrough','recoverTribulation'
  ],
  V10Sect: [
    'visible','panelHtml','openPanel','handleClick','tick',
    'createSect','promote','buildBuilding','upgradeBuilding','repairBuilding','dismantleBuilding',
    'damageBuilding','triggerBuildingEvent','upgradeVein','routeAction','holdRecruitment','recruit',
    'recruitCandidate','dismissCore','trainCore','sendExpedition','holdAssessment','electChief',
    'appointSaint','grantFief','ascendCore','callForAid','triggerEvent','resolveEvent','applyEffects',
    'ensureFactions','setGovernance','patronizeFaction','formFaction','purgeFaction','mediateFactions',
    'appointElder','removeElder','setSuccessionLaw','designateHeir','abdicate','takeBackPower',
    'handleRebellion','diplomacy','diplomacyAction','diplomacyTick','setGoal','launchGoalProject',
    'completeGoal','ascendSect','establishUpperBranch','collectOffering','heavenlyCouncil',
    'evolvePastSect','rebuildPastSect','advanceMonth','tickWorld'
  ],
  V10War: [
    'visible','panelHtml','openPanel','handleClick','tick',
    'startWar','deployTroops','assignTroops','supply','setFormation','setTactic','planWar',
    'intervene','playerIntervene','resolveDuel','resolveWar','makePeace','choosePeace',
    'rebuildAfterDefeat','startCrossWorldWar'
  ],
  V10Story: [
    'visible','panelHtml','cardHtml','openPanel','tick',
    'resolveChoice','resolveStage','resolveEvent','resolveButterfly','startSaga',
    'addTruth','addButterfly','recordEnding','breakDao',
    'selectLife','setPendingLife','clearPendingLife','reincarnateWithLife','onPlotResolved'
  ],
  V10People: [
    'visible','panelHtml','openPanel','tick',
    'meetNpc','encounter','meetRandom','forceAction','resolveEvent','meetBond',
    'bondProbe','bondJourney','bondTrust','bondReconcile','bondConfess','bondForm',
    'bondLifeDeath','bondGift','bondSeclude','bondRescue','bondSoothe','bondBreakup',
    'bondReunion','readLetter','respondLetter','foundFamily','upgradeLand','setFamilyRule',
    'tryChild','raiseChild','allocateResource','setHeir','arrangeMarriage','resolveStruggle',
    'nextGeneration','masterTrial','resolveTrial','trainDisciple','graduateDisciple',
    'inheritMantle','discipleFallout','reconcileDisciple','swearBrother','brotherFeast',
    'brotherTrial','addRival','recordDefeat','rivalDuel','rivalScheme','confrontRival',
    'triggerCross','advanceCross','advanceLife','onCrewInteract'
  ],
  V10Explore: [
    'visible','panelHtml','openPanel','tick','discover','setProgress','enterWorld',
    'scoutLocation','travelTo','exploreLocation','activatePortal','teleportTo','restAt',
    'blackMarketBuy','claimWorldReward','discoverLocation','buildSecretRun','moveSecret',
    'secretExplore','secretRivalAction','betraySecret','retreatSecret','onSecretFinish',
    'enterDungeon','dungeonChoose','dungeonBoss','dungeonRetreat','acquireTreasure',
    'acquireFragment','assembleMap','solveMap','excavateMap','identifyTreasure',
    'learnInheritance','sellTreasure','claimSetReward','useKey','spawnEvent','eventAction',
    'claimLegacySite','towerStart','towerStep','towerRetreat','escapeStart','escapeStep',
    'escapeRetreat','survivalStart','survivalStep','survivalRetreat','challengeHiddenBoss',
    'claimAchievement'
  ],
  V10Craft: [
    'visible','panelHtml','openPanel','tick','learnProf','train','chooseTalent',
    'acceptOrder','finishOrder','brew','brewBatch','toggleAuto','learnRecipe','addFrag',
    'repairFrag','setFurnace','setFlame','addFurnace','addFlame','createRecipe','fuse',
    'take','forgeItem','enhance','refineItem','socketGem','addGem','enchantItem',
    'rerollItem','recastItem','smeltItem','ascendItem','awakenSpirit','equipItem',
    'unequip','autoEquip','toggleLock','toggleFav','decompose','savePlan','loadPlan',
    'delPlan','onBattleWin','onLethal','storeThunder','releaseThunder','mimicRecord',
    'resolveEncounter','refreshEncounters','grantEquip'
  ],
  V10Economy: [
    'visible','panelHtml','openPanel','tick','buy','sell','ship','genOrders',
    'acceptOrder','deliverOrder','buyLicense','openShop','restock','hireStaff',
    'trainStaff','setStrategy','setShopPrice','upgradeShop','sellToShop','espionage',
    'setDifficulty','hardenV8Trade','grantGood'
  ],
  V10Estate: [
    'visible','panelHtml','openPanel','tick','build','decorate','plant','harvest',
    'harvestAll','cross','setClimate','nourish','addSeed','buyBeast','collectBeast',
    'breedBeast','awakenBeast','feedBeast','hire','fireWorker','trainWorker',
    'resolveVisitor','rollVisitor','seclusion','secludeAscend','grantSeed'
  ]
};
function wrapDeadGuard(apiName, method){
  const target = window[apiName];
  const original = target && target[method];
  if(typeof original !== 'function' || original.__v10DeadGuard) return;
  const wrapped = function(){
    const current = method === 'handleClick' ? stateNow() : stateNow(arguments[0]);
    if(current && current.mortalDead){
      if(method === 'visible') return false;
      if(method === 'panelHtml') return '';
      if(method === 'openPanel' || method === 'handleClick') return false;
      if(method === 'tick') return { ok:true, skipped:true, dead:true };
      return { ok:false, dead:true, msg:'此生已落幕，请先转世或传承。' };
    }
    return original.apply(this, arguments);
  };
  wrapped.__v10DeadGuard = true;
  wrapped.__v10Original = original;
  target[method] = wrapped;
}
function installDeadGuards(){
  Object.keys(DEAD_GUARDS).forEach(apiName => {
    DEAD_GUARDS[apiName].forEach(method => wrapDeadGuard(apiName, method));
  });
}
function installLifecycleHooks(){
  const K = window.V5Kernel;
  if(!K || typeof K.on !== 'function' || K.__v10Lifecycle) return;
  K.__v10Lifecycle = true;
  K.on('beforeLifecycle', function(ctx){
    if(!ctx || (ctx.kind !== 'reincarnateV4' && ctx.kind !== 'continueLegacy')) return;
    const old = ctx.oldState;
    if(old && old.v10Core){
      try { ctx.__v10Carry = carrySnapshot(old.v10Core); } catch(_){}
    }
  });
  K.on('afterLifecycle', function(ctx){
    if(!ctx || !ctx.__v10Carry) return;
    try { applyCarry(stateNow(), ctx.__v10Carry); }
    catch(err){ core().pushError(stateNow(), err, 'lifecycle-carry'); }
  });
}
function installHooks(){
  installDeadGuards();
  registerModules();
  ensureCore(stateNow());
  installSaveHooks();
  wrapPlotHook();
  installClock();
  installLifecycleHooks();
}

if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(installHooks, 0); });
  else setTimeout(installHooks, 0);
}
if(typeof window !== 'undefined') setTimeout(installHooks, 0);

window.V10Wire = {
  version:VERSION,
  moduleOrder:MODULE_ORDER.slice(),
  registerModules,
  ensureAll,
  tickAll,
  onPlotResolved,
  entries:entryList,
  openEntry,
  links:LINKS,
  linkByKey,
  availableLinks,
  runLink,
  save:{
    key:SLOT_KEY,
    list:listSlots,
    save:saveSlot,
    load:loadSlot,
    remove:deleteSlot,
    beforeMajor,
    latestBefore:latestPreBackup,
    integrity,
    recover:recoverFrom
  }
};
window.V10Links = { version:VERSION, rules:LINKS, list:availableLinks, run:runLink, get:linkByKey };
})();
