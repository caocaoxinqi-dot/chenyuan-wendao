(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const STORE_KEY = 'open01Settlement';
const activeMap = typeof WeakMap === 'function' ? new WeakMap() : null;
let fallbackActive = null;

function stateOf(s){
  if(s) return s;
  try { if(typeof state !== 'undefined' && state) return state; } catch(_){ void 0; }
  return window.state || null;
}
function n(v, d){
  const x = Number(v);
  return isFinite(x) ? x : (d || 0);
}
function arr(v){ return Array.isArray(v) ? v : []; }
function clone(v){ try { return JSON.parse(JSON.stringify(v)); } catch(_){ return null; } }
function fmt(v){
  const x = Math.round(Number(v) * 100) / 100;
  return String(x);
}
function ensureStore(s){
  if(!s[STORE_KEY] || typeof s[STORE_KEY] !== 'object' || Array.isArray(s[STORE_KEY])){
    s[STORE_KEY] = { version:1, seq:0, last:null, history:[], consumedFacts:[] };
  }
  const st = s[STORE_KEY];
  st.version = 1;
  st.seq = Math.max(0, Math.round(n(st.seq, 0)));
  if(!Array.isArray(st.history)) st.history = [];
  if(!Array.isArray(st.consumedFacts)) st.consumedFacts = [];
  if(st.last && typeof st.last !== 'object') st.last = null;
  return st;
}
function activeRec(s){
  s = stateOf(s);
  if(!s) return null;
  if(activeMap) return activeMap.get(s) || null;
  return fallbackActive && fallbackActive.s === s ? fallbackActive.rec : null;
}
function setActive(s, rec){
  s = stateOf(s);
  if(!s) return;
  if(activeMap){ if(rec) activeMap.set(s, rec); else activeMap.delete(s); }
  else fallbackActive = rec ? { s, rec } : null;
}
function inAction(s){
  const rec = activeRec(s);
  return !!(rec && rec.open);
}
function histKey(row){
  if(!row) return '';
  return [row.id || '', row.at || '', row.action || '', row.accepted === true ? 'a' : 'o', row.penalty === true ? 'p' : ''].join('|');
}
function fracOf(s){
  return n(s.clock && s.clock.frac, n(s.mingTu && s.mingTu.fracMonths, 0));
}
function snap(s){
  const bag = {};
  Object.keys(s.bag || {}).forEach(k => {
    const v = Number(s.bag[k]);
    if(isFinite(v)) bag[k] = v;
  });
  const standing = {};
  Object.keys(s.standing || {}).forEach(k => {
    const v = Number(s.standing[k]);
    if(isFinite(v)) standing[k] = v;
  });
  const npcFavor = {};
  arr(s.npcs).forEach(np => {
    if(!np || !np.id) return;
    npcFavor[np.id] = { favor:n(np.favor, 0), name:String(np.name || np.id) };
  });
  const politicsRep = {}, politicsRel = {};
  try {
    const p = window.V8Politics && V8Politics.ensure ? V8Politics.ensure(s) : null;
    if(p && p.worlds){
      Object.keys(p.worlds).forEach(wid => {
        const f = p.worlds[wid] && p.worlds[wid].factions && p.worlds[wid].factions[0];
        if(!f) return;
        politicsRep[wid] = n(f.reputation, 0);
        politicsRel[wid] = n(f.relation, 0);
      });
    }
  } catch(_){ void 0; }
  const unlockKeys = Object.keys(s.unlock40 || {}).map(id => {
    const row = s.unlock40[id] || {};
    return { id, via:String(row.via || ''), at:n(row.at, 0) };
  });
  const chainHistKeys = [];
  try {
    const h = s.v8Chains && Array.isArray(s.v8Chains.history) ? s.v8Chains.history : [];
    h.forEach(row => { if(row) chainHistKeys.push(histKey(row)); });
  } catch(_){ void 0; }
  return {
    stones:n(s.stones, 0), heartDemon:n(s.heartDemon, 0), hp:n(s.hp, 0), qi:n(s.qi, 0),
    mp:n(s.mp, 0), energy:n(s.energy, 0),
    insight:n(s.insight, n(s.karma && s.karma.insight, 0)),
    cultInsight:n(s.v34 && s.v34.insight, 0),
    karmaGood:n(s.karma && s.karma.good, 0),
    daoHeart:n(s.daoHeart && s.daoHeart.score, 0),
    lifespanBonusYears:n(s.lifespanBonusYears, 0), lifePills:n(s.lifePills, 0),
    bag, standing, npcFavor, politicsRep, politicsRel,
    unlockKeys, talentsV5:arr(s.talentsV5).slice(),
    worldMonths:n(s.worldMonths, 1), ageMonths:n(s.ageMonths, 0),
    realm:n(s.realm, 0), layer:n(s.layer, 0), mortalDead:!!s.mortalDead, frac:fracOf(s),
    chainHistKeys
  };
}
const NUM_FIELDS = [
  ['stones', '灵石', ''],
  ['heartDemon', '心魔', ''],
  ['hp', '气血', ''],
  ['qi', '修为', ''],
  ['mp', '法力', ''],
  ['energy', '精力', ''],
  ['insight', '悟性', ''],
  ['cultInsight', '修行悟性', ''],
  ['karmaGood', '善缘', ''],
  ['daoHeart', '道心', ''],
  ['lifespanBonusYears', '寿元上限', '年'],
  ['lifePills', '延寿丹胚', ''],
  ['ageMonths', '寿元', '月']
];
const STANDING_LABELS = {
  righteous:'正道声望', wanderer:'江湖声望', demonExposure:'魔气显露',
  evil:'魔道声望', fame:'名望', infamy:'恶名'
};
function itemLabel(k){
  try {
    if(typeof PILLS !== 'undefined' && PILLS[k] && PILLS[k].name) return PILLS[k].name;
    if(typeof MATS !== 'undefined' && MATS[k] && MATS[k].name) return MATS[k].name;
  } catch(_){ void 0; }
  const map = { herb:'灵草', lingcao:'灵草', jade:'灵玉', iron:'玄铁', healPill:'回春丹', qiPill:'聚气丹', blood:'血芝', lifePill:'延寿丹' };
  return map[k] || String(k);
}
function featureName(id){
  let defs = [];
  try { defs = (window.V34Destiny && V34Destiny.FEATURE_DEFS) || (V3.destiny && V3.destiny.FEATURE_DEFS) || []; } catch(_){ void 0; }
  const d = defs.find(x => x && x.id === id);
  return d ? String(d.name || id) : String(id);
}
function pushDiff(out, key, label, before, after, unit, extra){
  if(before === after) return;
  const row = Object.assign({ key, label, before, after, delta:after - before, unit:unit || '' }, extra || {});
  out.push(row);
}
function diffSnapshots(a, b, opts){
  opts = opts || {};
  const forPeriod = !!opts.forPeriod;
  const out = [];
  NUM_FIELDS.forEach(def => {
    const key = def[0], label = def[1], unit = def[2];
    if(key === 'ageMonths' && forPeriod) return;
    pushDiff(out, key, label, n(a[key], 0), n(b[key], 0), unit, key === 'ageMonths' ? { type:'age' } : null);
  });
  const bagKeys = {};
  Object.keys(a.bag || {}).forEach(k => { bagKeys[k] = 1; });
  Object.keys(b.bag || {}).forEach(k => { bagKeys[k] = 1; });
  Object.keys(bagKeys).sort().forEach(k => {
    pushDiff(out, 'bag:' + k, itemLabel(k), n(a.bag && a.bag[k], 0), n(b.bag && b.bag[k], 0), '', { type:'bag', item:k });
  });
  const stKeys = {};
  Object.keys(a.standing || {}).forEach(k => { stKeys[k] = 1; });
  Object.keys(b.standing || {}).forEach(k => { stKeys[k] = 1; });
  Object.keys(stKeys).sort().forEach(k => {
    pushDiff(out, 'standing:' + k, STANDING_LABELS[k] || ('声望 · ' + k), n(a.standing && a.standing[k], 0), n(b.standing && b.standing[k], 0), '', { type:'standing', standingKey:k });
  });
  const npcIds = {};
  Object.keys(a.npcFavor || {}).forEach(k => { npcIds[k] = 1; });
  Object.keys(b.npcFavor || {}).forEach(k => { npcIds[k] = 1; });
  Object.keys(npcIds).sort().forEach(id => {
    const na = a.npcFavor && a.npcFavor[id], nb = b.npcFavor && b.npcFavor[id];
    const label = ((nb && nb.name) || (na && na.name) || id) + '好感';
    pushDiff(out, 'npc:' + id, label, n(na && na.favor, 0), n(nb && nb.favor, 0), '', { type:'npc', npcId:id });
  });
  const repIds = {};
  Object.keys(a.politicsRep || {}).forEach(k => { repIds[k] = 1; });
  Object.keys(b.politicsRep || {}).forEach(k => { repIds[k] = 1; });
  Object.keys(repIds).sort().forEach(wid => {
    let wname = wid;
    try { if(window.V7Cosmos && V7Cosmos.world) { const d = V7Cosmos.world(wid); if(d && d.name) wname = d.name; } } catch(_){ void 0; }
    pushDiff(out, 'politicsRep:' + wid, wname + '声望', n(a.politicsRep && a.politicsRep[wid], 0), n(b.politicsRep && b.politicsRep[wid], 0), '', { type:'politicsRep', worldId:wid });
    pushDiff(out, 'politicsRel:' + wid, wname + '势力关系', n(a.politicsRel && a.politicsRel[wid], 0), n(b.politicsRel && b.politicsRel[wid], 0), '', { type:'politicsRel', worldId:wid });
  });
  const beforeUnlocks = {};
  arr(a.unlockKeys).forEach(x => { beforeUnlocks[x.id] = x; });
  const afterUnlocks = {};
  arr(b.unlockKeys).forEach(x => { afterUnlocks[x.id] = x; });
  Object.keys(afterUnlocks).sort().forEach(id => {
    if(beforeUnlocks[id]) return;
    out.push({ key:'unlock:' + id, label:'解锁「' + featureName(id) + '」', before:0, after:1, delta:1, unit:'', type:'unlock', unlockId:id, via:afterUnlocks[id].via || '' });
  });
  Object.keys(beforeUnlocks).sort().forEach(id => {
    if(afterUnlocks[id]) return;
    out.push({ key:'unlock:' + id, label:'关闭「' + featureName(id) + '」', before:1, after:0, delta:-1, unit:'', type:'unlock', unlockId:id });
  });
  const beforeTalents = {};
  arr(a.talentsV5).forEach(id => { beforeTalents[id] = 1; });
  arr(b.talentsV5).forEach(id => {
    if(beforeTalents[id]) return;
    let tname = id;
    try { if(window.V5Talents && V5Talents.TALENTS) { const t = V5Talents.TALENTS.find(x => x && x.id === id); if(t && t.name) tname = t.name; } } catch(_){ void 0; }
    out.push({ key:'talent:' + id, label:'觉醒天赋「' + tname + '」', before:0, after:1, delta:1, unit:'', type:'talent', talentId:id });
  });
  return out;
}
function mergeDiffs(lists){
  const map = new Map();
  lists.forEach(list => {
    arr(list).forEach(e => {
      if(!e || !e.key) return;
      if(map.has(e.key)){
        const cur = map.get(e.key);
        cur.delta = Math.round((cur.delta + e.delta) * 1000) / 1000;
        cur.after = e.after;
        cur.before = cur.before;
        if(e.via && !cur.via) cur.via = e.via;
      } else {
        map.set(e.key, Object.assign({}, e));
      }
    });
  });
  return Array.from(map.values()).filter(e => Math.abs(e.delta) > 1e-9);
}
function entryKind(e){
  if(e.type === 'unlock' || e.type === 'talent') return e.delta >= 0 ? 'gain' : 'cost';
  if(e.key === 'heartDemon') return e.delta < 0 ? 'gain' : 'cost';
  if(e.key === 'ageMonths') return e.delta > 0 ? 'cost' : 'gain';
  if(e.key === 'standing:demonExposure') return e.delta > 0 ? 'cost' : 'gain';
  return e.delta > 0 ? 'gain' : 'cost';
}
function entryText(e){
  if(e.type === 'unlock' || e.type === 'talent') return e.label;
  if(e.key === 'ageMonths'){
    const m = Math.abs(e.delta);
    return e.delta > 0 ? '寿元 -' + fmt(m) + ' 月' : '寿元 +' + fmt(m) + ' 月';
  }
  const sign = e.delta > 0 ? '+' : '';
  return e.label + ' ' + sign + fmt(e.delta) + (e.unit ? ' ' + e.unit : '');
}
function withKind(entries){
  const gains = [], costs = [];
  arr(entries).forEach(e => {
    const kind = entryKind(e);
    const row = Object.assign({}, e, { kind, text:entryText(e) });
    if(kind === 'gain') gains.push(row); else costs.push(row);
  });
  return { entries:arr(entries), gains, costs };
}
function penaltyText(p){
  const act = p.action === 'abandoned' || p.action === 'abandon' ? '放弃已接委托' : '已接委托超时';
  const parts = [];
  const req = p.requested || {}, actual = p.actual || {};
  const stones = n(actual.stones, 0), reqStones = n(req.stones, 0);
  if(stones > 0 || reqStones > 0){
    parts.push('灵石 -' + stones + (reqStones > stones ? '（应扣 ' + reqStones + '，余额不足）' : ''));
  }
  const heart = n(actual.heart, 0), reqHeart = n(req.heart, 0);
  if(heart > 0 || reqHeart > 0) parts.push('心魔 +' + heart + (reqHeart > heart ? '（应加 ' + reqHeart + '）' : ''));
  const rep = n(actual.rep, 0), reqRep = n(req.rep, 0);
  if(rep !== 0 || reqRep !== 0) parts.push('声望 ' + (rep > 0 ? '+' : '') + rep + (reqRep !== rep ? '（应 ' + (reqRep > 0 ? '+' : '') + reqRep + '）' : ''));
  return act + '「' + (p.title || '未名之约') + '」：' + (parts.length ? parts.join(' · ') : '无资源可扣');
}
function newPenalties(s, beforeKeys){
  const known = new Set(arr(beforeKeys));
  const out = [];
  const hist = s.v8Chains && Array.isArray(s.v8Chains.history) ? s.v8Chains.history : [];
  hist.forEach(row => {
    if(!row) return;
    const key = histKey(row);
    if(known.has(key)) return;
    const isPenalty = row.penalty === true || (row.accepted === true && (row.action === 'expired' || row.action === 'abandoned'));
    if(!isPenalty) return;
    const req = row.requested || {};
    const act = row.actual || {};
    const p = {
      id:String(row.id || ''),
      title:String(row.title || '未名之约'),
      action:String(row.action || 'expired'),
      at:n(row.at, n(s.worldMonths, 1)),
      worldId:String(row.worldId || ''),
      requested:{ stones:n(req.stones, 0), heart:n(req.heart, 0), rep:n(req.rep, 0) },
      actual:{ stones:n(act.stones, n(req.stones, 0)), heart:n(act.heart, n(req.heart, 0)), rep:n(act.rep, n(req.rep, 0)) }
    };
    p.text = penaltyText(p);
    out.push(p);
  });
  return out;
}
function subtractPenaltyDeltas(entries, penalties, onlyKeys){
  const map = new Map();
  arr(entries).forEach(e => { if(e && e.key) map.set(e.key, Object.assign({}, e)); });
  arr(penalties).forEach(p => {
    const apply = (key, delta) => {
      if(!delta) return;
      if(onlyKeys && !onlyKeys[key]) return;
      const e = map.get(key);
      if(!e) return;
      const next = Math.round((e.delta - delta) * 1000) / 1000;
      if(Math.abs(next) < 1e-9){ map.delete(key); return; }
      e.delta = next;
      e.after = Math.round((e.before + next) * 1000) / 1000;
      map.set(key, e);
    };
    apply('stones', -n(p.actual.stones, 0));
    apply('heartDemon', n(p.actual.heart, 0));
    if(p.worldId) apply('politicsRep:' + p.worldId, n(p.actual.rep, 0));
  });
  return Array.from(map.values()).filter(e => Math.abs(e.delta) > 1e-9);
}
function penaltyKeysFor(periodEntries, penalties){
  const keys = {};
  arr(periodEntries).forEach(e => { if(e && e.key) keys[e.key] = 1; });
  arr(penalties).forEach(p => {
    if(p.worldId && keys['politicsRep:' + p.worldId]) keys['politicsRep:' + p.worldId] = 1;
  });
  return keys;
}
function buildUnlocked(before, after){
  const known = {};
  arr(before.unlockKeys).forEach(x => { known[x.id] = 1; });
  return arr(after.unlockKeys).filter(x => !known[x.id]).map(x => ({ id:x.id, name:featureName(x.id), via:x.via || '' }));
}
function acceptedCommitments(s){
  const out = [];
  const ch = s.v8Chains;
  if(!ch || !Array.isArray(ch.active)) return out;
  const now = n(s.worldMonths, 1);
  ch.active.forEach(row => {
    if(!row || row.status !== 'active') return;
    let accepted = false;
    try { accepted = window.V8Chains && V8Chains.isAccepted ? !!V8Chains.isAccepted(row) : !!(row.commitment && row.commitment.accepted); } catch(_){ void 0; }
    if(!accepted) return;
    let riskText = '';
    try { riskText = window.V8Chains && V8Chains.riskText ? V8Chains.riskText(row, 'expired') : ''; } catch(_){ void 0; }
    out.push({ id:row.id, title:row.title || '', dueAt:n(row.dueAt, now), monthsLeft:Math.max(0, n(row.dueAt, now) - now), riskText });
  });
  return out;
}
function offersNow(s){
  let list = [];
  try { if(window.V8Chains && V8Chains.offers) list = V8Chains.offers(s) || []; } catch(_){ void 0; }
  return arr(list).map(o => Object.assign({}, o, { objectiveId:'chain:' + (o.id || '') }));
}
function flushOffers(s){
  try { if(window.V8Chains && V8Chains.flush) V8Chains.flush(s); } catch(_){ void 0; }
}
function buildDangers(s, passAway, elapsedMonths){
  const out = [];
  if(passAway) out.push({ type:'death', text:'此生落幕，薪火相续。' });
  else if(s.mortalDead) out.push({ type:'death', text:'寿元已尽，此生在这一月落幕。' });
  else if(elapsedMonths > 0){
    try {
      const D = window.V34Destiny || V3.destiny;
      if(D && typeof D.effectiveRemainYears === 'function' && !(D.isEternalLife && D.isEternalLife(s))){
        const rem = D.effectiveRemainYears(s);
        if(isFinite(rem) && rem <= 3) out.push({ type:'lifespan', text:'余寿仅余 ' + Math.max(0, Math.round(rem * 10) / 10) + ' 年，大限将近。' });
      }
    } catch(_){ void 0; }
  }
  return out;
}
function shortList(rows, max){
  const texts = arr(rows).map(entryText);
  if(texts.length <= max) return texts.join('、');
  return texts.slice(0, max).join('、') + ' 等 ' + texts.length + ' 项';
}
function buildSummary(meta){
  const timeText = meta.passAway ? '此生落幕' : (meta.elapsedMonths > 0 ? '历时 ' + fmt(meta.elapsedMonths) + ' 月' : '未跨月');
  const parts = [timeText];
  if(meta.direct.gains.length) parts.push('直接所得 ' + shortList(meta.direct.gains, 4));
  if(meta.direct.costs.length) parts.push('明确代价 ' + shortList(meta.direct.costs, 4));
  if(meta.penalties.length) parts.push('承诺扣款 ' + meta.penalties.map(p => '「' + p.title + '」' + (p.action === 'abandoned' || p.action === 'abandon' ? '放弃' : '超时') + '（' + penaltyBrief(p) + '）').join('；'));
  const allPeriod = meta.period.gains.concat(meta.period.costs);
  const corePeriod = allPeriod.filter(e => !/^(politicsRep|politicsRel|npc|standing):/.test(String(e.key || '')));
  const periodRows = corePeriod.length ? corePeriod : allPeriod;
  if(periodRows.length) parts.push('同期变化 ' + shortList(periodRows, 4));
  if(parts.length === 1) parts.push(meta.passAway ? '此生功过已入传承' : '此折无资源变动');
  return parts.join(' · ');
}
function penaltyBrief(p){
  const parts = [];
  const a = p.actual || {};
  if(n(a.stones, 0) > 0 || n(p.requested && p.requested.stones, 0) > 0) parts.push('灵石 -' + n(a.stones, 0));
  if(n(a.heart, 0) > 0 || n(p.requested && p.requested.heart, 0) > 0) parts.push('心魔 +' + n(a.heart, 0));
  if(n(a.rep, 0) !== 0 || n(p.requested && p.requested.rep, 0) !== 0) parts.push('声望 ' + (n(a.rep, 0) > 0 ? '+' : '') + n(a.rep, 0));
  return parts.join(' · ') || '无资源可扣';
}
function compactView(result){
  if(!result) return null;
  return {
    version:1, legacy:false,
    settlementId:result.settlementId || null,
    kind:result.kind || 'story',
    title:result.title || '', choice:result.choice || '',
    summary:result.summary || '',
    gains:arr(result.gains).slice(), costs:arr(result.costs).slice(),
    direct:clone(result.direct) || { gains:[], costs:[], entries:[] },
    period:clone(result.period) || { gains:[], costs:[], entries:[] },
    penalties:clone(result.penalties) || [],
    months:n(result.months, 0), elapsedMonths:n(result.elapsedMonths, 0), requestedMonths:n(result.requestedMonths, 0),
    ageMonthsDelta:n(result.ageMonthsDelta, 0),
    unlockedNow:clone(result.unlockedNow) || [],
    offers:clone(result.offers) || [],
    commitments:clone(result.commitments) || [],
    dangers:clone(result.dangers) || [],
    nextId:result.nextId || null,
    passAway:!!result.passAway, death:!!result.death, toBreakBtn:!!result.toBreakBtn
  };
}
function viewOfResult(res){
  if(!res) return null;
  if(res.direct || res.settlementId || res.version === 1){
    return compactView(res);
  }
  const raw = arr(res.gains);
  const gains = [], costs = [];
  raw.forEach(g => {
    const text = String(g || '');
    if(!text) return;
    if(/^(代价|失去|失：|心魔\s*\+|气血\s*-|灵石\s*-|寿元\s*-)/.test(text)) costs.push(text);
    else gains.push(text);
  });
  const parts = [];
  if(n(res.months, 0) > 0) parts.push('历时 ' + fmt(res.months) + ' 月'); else parts.push('旧版结果');
  if(gains.length) parts.push('当时所得 ' + gains.slice(0, 4).join('、'));
  if(costs.length) parts.push('当时代价 ' + costs.slice(0, 4).join('、'));
  if(!gains.length && !costs.length) parts.push('无资源摘要');
  const directEntries = gains.map(text => ({ key:'legacy:gain:' + text, label:text, before:0, after:1, delta:1, unit:'', kind:'gain', text }))
    .concat(costs.map(text => ({ key:'legacy:cost:' + text, label:text, before:1, after:0, delta:-1, unit:'', kind:'cost', text })));
  return {
    version:0, legacy:true, settlementId:null, kind:'story',
    title:res.title || '', choice:res.choice || '',
    summary:parts.join(' · '),
    gains, costs,
    direct:{ entries:directEntries, gains:directEntries.filter(x => x.kind === 'gain'), costs:directEntries.filter(x => x.kind === 'cost') },
    period:{ entries:[], gains:[], costs:[] },
    penalties:[], months:n(res.months, 0), elapsedMonths:n(res.months, 0), requestedMonths:n(res.months, 0),
    ageMonthsDelta:0, unlockedNow:clone(res.unlockedNow) || [], offers:[], commitments:[], dangers:[],
    nextId:res.nextId || null, passAway:!!res.passAway, death:!!res.passAway, toBreakBtn:!!res.toBreakBtn
  };
}
function begin(s, meta){
  s = stateOf(s);
  if(!s || !s.created) return null;
  if(inAction(s)) return null;
  const st = ensureStore(s);
  const m = Object.assign({}, meta || {});
  const rec = {
    id:'cy01_' + (st.seq + 1),
    open:true,
    kind:m.kind || 'story',
    meta:m,
    before:snap(s),
    spans:[],
    mid:null,
    marks:[],
    startedAt:n(s.worldMonths, 1),
    startedFrac:fracOf(s)
  };
  st.seq += 1;
  setActive(s, rec);
  return rec;
}
function markDirect(s, meta){
  s = stateOf(s);
  const rec = activeRec(s);
  if(!rec || !rec.open) return null;
  rec.mid = snap(s);
  if(meta && typeof meta === 'object') rec.marks.push({ at:n(s.worldMonths, 1), meta:clone(meta) || {}, snap:rec.mid });
  return rec.mid;
}
function noteAdvance(s, months, reason, beforeSnap, afterSnap, out){
  s = stateOf(s);
  const rec = activeRec(s);
  if(!rec || !rec.open) return;
  rec.spans.push({
    months:n(months, 0),
    requested:n(months, 0),
    elapsed:n(out && out.elapsedMonths !== undefined ? n(out.elapsedMonths, 0) : Math.max(0, n(afterSnap && afterSnap.worldMonths, 0) - n(beforeSnap && beforeSnap.worldMonths, 0))),
    reason:String(reason || ''),
    fromMonth:n(beforeSnap && beforeSnap.worldMonths, n(s.worldMonths, 1)),
    toMonth:n(afterSnap && afterSnap.worldMonths, n(s.worldMonths, 1)),
    before:beforeSnap,
    after:afterSnap,
    death:!!(out && out.death)
  });
}
function finish(s, meta){
  s = stateOf(s);
  const rec = activeRec(s);
  if(!rec || !rec.open) return null;
  const st = ensureStore(s);
  const m = Object.assign({}, rec.meta || {}, meta || {});
  const after = snap(s);
  const before = rec.before;
  let directEntries = [];
  let periodEntriesRaw = [];
  if(rec.spans.length){
    let cursor = before;
    const directLists = [];
    const periodLists = [];
    rec.spans.forEach(span => {
      directLists.push(diffSnapshots(cursor, span.before, { forPeriod:false }));
      periodLists.push(diffSnapshots(span.before, span.after, { forPeriod:true }));
      cursor = span.after;
    });
    directLists.push(diffSnapshots(cursor, after, { forPeriod:false }));
    directEntries = mergeDiffs(directLists);
    periodEntriesRaw = mergeDiffs(periodLists);
  } else if(rec.mid){
    directEntries = mergeDiffs([diffSnapshots(before, rec.mid, { forPeriod:false })]);
    periodEntriesRaw = mergeDiffs([diffSnapshots(rec.mid, after, { forPeriod:true })]);
  } else {
    directEntries = mergeDiffs([diffSnapshots(before, after, { forPeriod:false })]);
    periodEntriesRaw = [];
  }
  const passAway = !!(m.passAway || rec.meta.passAway);
  if(passAway) directEntries = directEntries.filter(e => e.key !== 'ageMonths' && e.type !== 'age');
  const penalties = newPenalties(s, before.chainHistKeys);
  const periodPenalties = [], directPenalties = [];
  penalties.forEach(p => {
    let inPeriod = false;
    if(rec.spans.length){
      inPeriod = rec.spans.some(sp => p.at > n(sp.fromMonth, 0) && p.at <= n(sp.toMonth, 0));
      if(!inPeriod && p.at >= n(rec.spans[0].fromMonth, 0) && p.at <= n(rec.spans[rec.spans.length - 1].toMonth, 0)) inPeriod = true;
    }
    p.classified = inPeriod ? 'period' : 'direct';
    if(inPeriod) periodPenalties.push(p); else directPenalties.push(p);
  });
  const directResidual = subtractPenaltyDeltas(directEntries, directPenalties, null);
  const periodResidual = subtractPenaltyDeltas(periodEntriesRaw, periodPenalties, penaltyKeysFor(periodEntriesRaw, periodPenalties));
  const direct = withKind(directResidual);
  const period = withKind(periodResidual);
  const worldDiff = n(after.worldMonths, 0) - n(before.worldMonths, 0);
  const fracDelta = n(after.frac, 0) - n(before.frac, 0);
  const elapsedRaw = passAway ? 0 : Math.max(0, worldDiff + fracDelta);
  const elapsedMonths = Math.round(elapsedRaw * 100) / 100;
  const requested = m.requestedMonths !== undefined ? n(m.requestedMonths, 0) : (rec.meta.requestedMonths !== undefined ? n(rec.meta.requestedMonths, 0) : elapsedMonths);
  const ageMonthsDelta = n(after.ageMonths, 0) - n(before.ageMonths, 0);
  flushOffers(s);
  const offers = offersNow(s);
  const commitments = acceptedCommitments(s);
  const unlockedNow = Array.isArray(m.unlockedNow) ? m.unlockedNow : buildUnlocked(before, after);
  const dangers = buildDangers(s, passAway, elapsedMonths);
  const summary = buildSummary({ passAway, elapsedMonths, direct, period, penalties });
  const narrativeGains = arr(m.narrativeGains);
  const text = String(m.text || '');
  const toBreakBtn = m.toBreakBtn !== undefined ? !!m.toBreakBtn : (narrativeGains.some(g => /速去|立刻|破境/.test(String(g))) && text.indexOf('破境') >= 0);
  const result = {
    version:1, legacy:false, settlementId:rec.id,
    kind:m.kind || rec.kind || 'story',
    title:String(m.title || rec.meta.title || ''),
    choice:String(m.choice || rec.meta.choice || ''),
    text,
    summary, gains:direct.gains.map(entryText), costs:direct.costs.map(entryText),
    direct:{ entries:direct.entries, gains:direct.gains, costs:direct.costs },
    period:{ entries:period.entries, gains:period.gains, costs:period.costs },
    penalties:penalties.map(p => Object.assign({}, p, { text:penaltyText(p) })),
    months:elapsedMonths, elapsedMonths, requestedMonths:requested,
    ageMonthsDelta,
    unlockedNow, offers, commitments, dangers,
    nextId:m.nextId || null,
    passAway, death:passAway || !!s.mortalDead, toBreakBtn,
    narrativeGains:narrativeGains.slice()
  };
  rec.open = false;
  setActive(s, null);
  const view = compactView(result);
  if(m.record !== false){
    st.last = view;
    st.history.push({ id:view.settlementId, at:n(s.worldMonths, 1), kind:view.kind, title:view.title, summary:view.summary, elapsedMonths:view.elapsedMonths });
    if(st.history.length > 12) st.history = st.history.slice(-12);
  }
  return result;
}
function cancel(s){
  s = stateOf(s);
  const rec = activeRec(s);
  if(rec) rec.open = false;
  setActive(s, null);
  return !!rec;
}
function view(s){
  s = stateOf(s);
  if(!s) return null;
  const st = ensureStore(s);
  if(st.last) return clone(st.last);
  const lr = s.mingTu && s.mingTu.lastResult;
  return lr ? clone(viewOfResult(lr)) : null;
}
function preview(s, plan){
  s = stateOf(s);
  if(!s || !s.created) return { months:0, endMonth:n(s && s.worldMonths, 1), crosses:[], riskText:'', accepted:[] };
  const months = typeof plan === 'number' ? plan : n(plan && plan.months, 0);
  let risk = { months, endMonth:n(s.worldMonths, 1) + Math.floor(months), crosses:[], riskText:'' };
  try { if(window.V8Chains && V8Chains.previewRisk) risk = V8Chains.previewRisk(s, months) || risk; } catch(_){ void 0; }
  const accepted = acceptedCommitments(s).map(c => Object.assign({}, c, {
    crossing:months > 0 && c.dueAt <= risk.endMonth
  }));
  const crossText = accepted.filter(c => c.crossing).map(c => '将跨过已接「' + c.title + '」期限（第 ' + c.dueAt + ' 月；' + (c.riskText || '') + '）');
  const riskText = [risk.riskText || '', crossText.join('；')].filter(Boolean).join('；');
  return Object.assign({}, risk, { accepted, riskText });
}
function syncResultExtras(s){
  s = stateOf(s);
  if(!s) return;
  const offers = offersNow(s);
  const commitments = acceptedCommitments(s);
  const st = ensureStore(s);
  if(st.last){
    st.last.offers = clone(offers) || [];
    st.last.commitments = clone(commitments) || [];
  }
  const lr = s.mingTu && s.mingTu.lastResult;
  if(lr){
    lr.offers = clone(offers) || [];
    lr.commitments = clone(commitments) || [];
  }
}
function consume(s, fact){
  s = stateOf(s);
  if(!s) return false;
  const st = ensureStore(s);
  const id = typeof fact === 'string' ? fact : (fact && (fact.id || fact.factId));
  if(!id) return false;
  if(st.consumedFacts.indexOf(id) >= 0) return false;
  st.consumedFacts.push(String(id));
  if(st.consumedFacts.length > 100) st.consumedFacts = st.consumedFacts.slice(-100);
  return true;
}
function act(s, id, choiceId, ctx){
  s = stateOf(s);
  if(!s || !s.created) return { ok:false, reason:'命途尚未落笔', changes:[], facts:[] };
  if(inAction(s)) return { ok:false, reason:'上一次结算尚未完成，请稍候。', changes:[], facts:[] };
  let target = String(id || '');
  const rawChoice = String(choiceId || '');
  if(!target) return { ok:false, reason:'缺少目标', changes:[], facts:[] };
  const chainPart = target.indexOf('chain:') === 0 ? target.slice(6) : target;
  const isChainOnly = target.indexOf('chain:') === 0;
  if(!isChainOnly && rawChoice !== 'accept' && rawChoice !== 'decline'){
    // allow raw chain id for accept/decline
  }
  if(rawChoice === 'accept' || rawChoice === 'decline'){
    if(!window.V8Chains) return { ok:false, reason:'事件链系统尚未就绪', changes:[], facts:[] };
    const chainId = chainPart;
    let r = null;
    if(rawChoice === 'accept') r = V8Chains.accept(s, chainId, ctx);
    else r = V8Chains.decline(s, chainId);
    const month = n(s.worldMonths, 1);
    let worldId = '';
    try { worldId = (s.v7Cosmos && s.v7Cosmos.currentWorldId) || ''; } catch(_){ void 0; }
    const fact = { id:'cy01:offer:' + chainId + ':' + rawChoice + ':' + month, type:'commitment', month, worldId, actorIds:[], data:{ chainId, action:rawChoice, ok:!!(r && r.ok), title:(r && r.chain && r.chain.title) || '' } };
    if(r && r.ok) syncResultExtras(s);
    return { ok:!!(r && r.ok), reason:(r && (r.text || r.msg)) || '', changes:[], facts:[fact], chain:(r && r.chain) || null };
  }
  if(!window.V8Objectives || typeof V8Objectives.act !== 'function') return { ok:false, reason:'目标板尚未就绪', changes:[], facts:[] };
  if(!target.includes(':')) target = 'chain:' + target;
  const title = (() => {
    try { const row = V8Objectives.list(s, { limit: 12 }).find(x => x.id === target); return row ? row.title : target; } catch(_){ return target; }
  })();
  const rec = begin(s, { kind:'objective', title, choice:rawChoice });
  let r = null;
  try {
    r = V8Objectives.act(s, target, rawChoice);
  } catch(err){
    cancel(s);
    throw err;
  }
  const fin = finish(s, { kind:'objective', title, choice:rawChoice, text:(r && (r.text || r.msg)) || '', requestedMonths:0, record:false });
  const changes = [];
  if(fin){
    arr(fin.direct.entries).concat(arr(fin.period.entries)).forEach(e => {
      changes.push({ key:e.key, before:e.before, after:e.after, reason:e.reason || e.label || e.key, delta:e.delta, unit:e.unit || '' });
    });
    arr(fin.penalties).forEach(p => {
      if(n(p.actual && p.actual.stones, 0)) changes.push({ key:'penalty:stones:' + p.id, before:n(p.actual.stones, 0), after:0, reason:'已接委托扣款 · ' + p.title, delta:-n(p.actual.stones, 0), unit:'' });
      if(n(p.actual && p.actual.heart, 0)) changes.push({ key:'penalty:heart:' + p.id, before:0, after:n(p.actual.heart, 0), reason:'已接委托心魔 · ' + p.title, delta:n(p.actual.heart, 0), unit:'' });
    });
  }
  const month = n(s.worldMonths, 1);
  let worldId = '';
  try { worldId = (s.v7Cosmos && s.v7Cosmos.currentWorldId) || ''; } catch(_){ void 0; }
  const fact = { id:'cy01:objective:' + target + ':' + rawChoice + ':' + month, type:'objective', month, worldId, actorIds:[], data:{ objectiveId:target, action:rawChoice, ok:!!(r && r.ok), title } };
  if(r && r.ok) syncResultExtras(s);
  return { ok:!!(r && r.ok), reason:(r && (r.msg || r.text)) || '', changes, facts:[fact], result:r || null };
}
function offers(s){
  s = stateOf(s);
  return s && s.created ? offersNow(s) : [];
}
const CY01_CSS = [
'.cy01-result-page .cy01-result-card{display:flex;flex-direction:column;}',
'.cy01-result-page .cy01-result-card>.cy01-summary{order:1;}',
'.cy01-result-page .cy01-result-card>.cy01-aftermath{order:2;}',
'.cy01-result-page .cy01-result-card>.cy01-result-actions{order:3;}',
'.cy01-result-page .cy01-result-card>.v4-prose{order:4;}',
'.cy01-result-page .cy01-result-card>.cy01-ledger{order:5;}',
'.cy01-result-page .cy01-summary{margin:12px 0 10px;padding:10px 12px;border-radius:12px;border:1px solid var(--v10-line,rgba(30,44,37,.15));border-left:3px solid var(--v10-gold,#a98648);background:var(--v10-surface,#fbf9f2);color:var(--v10-ink,#1e2621);font-size:12.5px;line-height:1.65;}',
'.cy01-result-page .cy01-summary-label{display:block;font-size:10.5px;letter-spacing:.12em;color:var(--v10-muted,#66716a);font-weight:700;margin-bottom:3px;}',
'.cy01-result-page .cy01-summary-text{font-weight:600;color:var(--v10-ink,#1e2621);word-break:break-word;}',
'.cy01-result-page .cy01-aftermath{display:grid;gap:8px;margin:10px 0;}',
'.cy01-result-page .cy01-block{padding:9px 11px;border-radius:12px;border:1px solid var(--v10-line,rgba(30,44,37,.15));background:var(--v10-surface,#fbf9f2);color:var(--v10-ink,#1e2621);}',
'.cy01-result-page .cy01-block.warn{border-color:var(--v10-bad,#b03a2a);}',
'.cy01-result-page .cy01-block-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--v10-muted,#66716a);margin-bottom:5px;}',
'.cy01-result-page .cy01-offer{padding:8px 0;border-top:1px dashed var(--v10-line,rgba(30,44,37,.15));}',
'.cy01-result-page .cy01-offer:first-of-type{border-top:0;padding-top:0;}',
'.cy01-result-page .cy01-offer:last-of-type{padding-bottom:0;}',
'.cy01-result-page .cy01-offer-title{font-size:13.5px;font-weight:700;color:var(--v10-ink,#1e2621);line-height:1.45;}',
'.cy01-result-page .cy01-offer-meta{font-size:11.5px;color:var(--v10-muted,#66716a);line-height:1.55;margin:2px 0 4px;}',
'.cy01-result-page .cy01-offer-risk{font-size:11.5px;color:var(--v10-bad,#b03a2a);line-height:1.55;margin-bottom:6px;}',
'.cy01-result-page .cy01-offer-actions{display:flex;gap:6px;flex-wrap:wrap;}',
'.cy01-result-page .cy01-btn{flex:1 1 auto;min-height:38px;padding:6px 10px;border-radius:10px;border:1px solid var(--v10-line-2,rgba(30,44,37,.3));background:var(--v10-surface-2,#ece5d5);color:var(--v10-ink,#1e2621);font-size:12px;font-weight:600;cursor:pointer;line-height:1.35;}',
'.cy01-result-page .cy01-btn.primary{background:var(--v10-jade-deep,#153b34);color:#f6efe0;border-color:transparent;}',
'.cy01-result-page .cy01-btn:disabled{opacity:.5;}',
'.cy01-result-page .cy01-danger{font-size:12px;color:var(--v10-bad,#b03a2a);line-height:1.6;font-weight:600;}',
'.cy01-result-page .cy01-ledger{margin:10px 0 4px;border:1px solid var(--v10-line,rgba(30,44,37,.15));border-radius:12px;background:var(--v10-surface,#fbf9f2);color:var(--v10-ink,#1e2621);}',
'.cy01-result-page .cy01-ledger>summary{cursor:pointer;padding:9px 12px;font-size:12px;font-weight:700;color:var(--v10-ink-2,#3a463f);}',
'.cy01-result-page .cy01-ledger-body{padding:0 12px 10px;font-size:11.5px;line-height:1.65;color:var(--v10-ink-2,#3a463f);}',
'.cy01-result-page .cy01-ledger-group{margin-top:8px;}',
'.cy01-result-page .cy01-ledger-group b{display:block;font-size:11px;letter-spacing:.06em;color:var(--v10-muted,#66716a);margin-bottom:3px;}',
'.cy01-result-page .cy01-ledger-row{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-top:1px dashed var(--v10-line,rgba(30,44,37,.15));}',
'.cy01-result-page .cy01-ledger-row:first-of-type{border-top:0;}',
'.cy01-result-page .cy01-ledger-row .gain{color:var(--v10-ok,#2e6b4f);font-weight:600;}',
'.cy01-result-page .cy01-ledger-row .cost{color:var(--v10-bad,#b03a2a);font-weight:600;}',
'.cy01-result-page .cy01-ledger-note{color:var(--v10-muted,#66716a);font-size:11px;line-height:1.6;margin-top:8px;}',
'.cy01-result-page .cy01-result-actions{display:grid;gap:8px;margin-top:12px;}',
'.cy01-result-page .cy01-result-actions .btn{min-height:44px;}',
'.v8-card.cy01-offer-card{border-color:var(--v10-gold,#a98648);}',
'@media (max-width:420px){.cy01-result-page .cy01-offer-actions{flex-direction:column;}.cy01-result-page .cy01-btn{width:100%;}}'
].join('\n');
function injectStyles(){
  try {
    if(document.getElementById('cy01Styles')) return;
    const el = document.createElement('style');
    el.id = 'cy01Styles';
    el.textContent = CY01_CSS;
    (document.head || document.documentElement).appendChild(el);
  } catch(_){ void 0; }
}
injectStyles();

function installAdvanceObserver(){
  if(!V3 || typeof V3.advanceWorldTime !== 'function') return false;
  const orig = V3.advanceWorldTime;
  if(orig.__cy01SettlementWrapped) return true;
  const wrapped = function(months, reason, opts){
    const s = stateOf();
    const rec = activeRec(s);
    const before = rec && rec.open ? snap(s) : null;
    const out = orig.apply(this, arguments);
    if(rec && rec.open && before){
      try { noteAdvance(s, months, reason, before, snap(s), out); } catch(err){ try { console.warn('[CYOpen.settlement] advance observer', err); } catch(_){ void 0; } }
    }
    return out;
  };
  wrapped.__cy01SettlementWrapped = true;
  V3.advanceWorldTime = wrapped;
  try { window.advanceWorldTime = wrapped; } catch(_){ void 0; }
  try { advanceWorldTime = wrapped; } catch(_){ void 0; }
  return true;
}

const settlement = {
  version:1,
  ensure:ensureStore,
  begin, markDirect, noteAdvance, finish, cancel,
  view, viewOfResult, offers, preview, act, consume, syncResultExtras,
  inAction,
  snapshot:snap,
  _active:activeRec,
  _flush:flushOffers
};
window.CYOpen = window.CYOpen || {};
window.CYOpen.settlement = settlement;
installAdvanceObserver();
})();
