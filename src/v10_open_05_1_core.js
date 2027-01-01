/* 05 号线 · 十三界自由旅行与世界演变 · 基础与状态 */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const VERSION = '10.0.0';
const ST_KEY = 'v10Open05';
const CAPS = { news:60, pendingNews:60, trace:80, outbox:40, regionHistory:12, conflictHistory:20, keys:240 };

function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|v10open05|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function round(n, d){ return Math.round(num(n, d)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function arr(v){ return Array.isArray(v) ? v : []; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : null; }
function stateNow(s){
  if(s) return s;
  try { if(typeof state !== 'undefined' && state) return state; } catch(_){ void 0; }
  return null;
}
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max){ if(!Array.isArray(list)) return; list.push(row); if(list.length > max) list.splice(0, list.length - max); }
function trimKeys(map, max){
  if(!map || typeof map !== 'object') return;
  const keys = Object.keys(map);
  if(keys.length > max) keys.slice(0, keys.length - max).forEach(k => { delete map[k]; });
}
function toastSafe(text){ try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 90)); } catch(_){ void 0; } }
function fail(reason){ return { ok:false, reason:String(reason || '这件事没成'), changes:[], facts:[] }; }
function data(){ return window.V10Open05Data || null; }
function mapData(){ return window.V10MapData || null; }
function exploreApi(){ return window.V10Explore || null; }
function worldIds(){ const d = mapData(); return d && Array.isArray(d.worldIds) ? d.worldIds.slice() : []; }
function worldDef(wid){ const d = mapData(); return d && typeof d.world === 'function' ? d.world(wid) : null; }
function locDef(wid, locId){ const d = mapData(); return d && typeof d.location === 'function' ? d.location(wid, locId) : null; }
function findLoc(locId){
  const d = mapData();
  if(!d || typeof d.findLocation !== 'function') return null;
  return d.findLocation(locId);
}
function worldMeta(wid){
  const D = data();
  const list = D && D.WORLD_META ? D.WORLD_META : {};
  return list[wid] || {
    importance:3, legacyLocId:'', regionName:'', lawMechanic:{ id:'none', name:'无主法则', action:'静观', months:1, maxLevel:1, resKey:'insight', resName:'感悟', desc:'此界法则尚未显化。', effectDesc:'暂无特殊效果。', costBag:'' },
    livelihoods:[], conflict:{ id:'none', name:'无主纷争', startTension:40, desc:'此地暂无大的纷争。', sides:[], actions:[] }, crises:[], newsSources:['商队']
  };
}
function birthRegions(){ const D = data(); return D && D.BIRTH_REGIONS ? D.BIRTH_REGIONS : {}; }
function legacyToWorld(){ const D = data(); return D && D.LEGACY_TO_WORLD ? D.LEGACY_TO_WORLD : {}; }
function accessMethods(){ const D = data(); return D && D.ACCESS_METHODS ? D.ACCESS_METHODS : {}; }
function newsMeta(){ const D = data(); return D && D.NEWS_SOURCE_META ? D.NEWS_SOURCE_META : {}; }
function kindMeta(){ const D = data(); return D && D.ROUTE_KIND_META ? D.ROUTE_KIND_META : {}; }

/* ---------- 状态：增量补齐与上限 ---------- */
function blankState(){
  return {
    version:1, seq:0, lastSimMonth:0,
    pos:null, home:null, anchor:null, journey:null, plan:null, lastJourney:null, birth:null,
    worlds:{}, regions:{}, routes:{}, news:[], pendingNews:[], trace:[], outbox:[],
    emitted:{}, consumed:{}, workLog:{}, done:{}, lastRevisit:null,
    stats:{ works:0, newsHeard:0, journeys:0, rebuilds:0, conflictsResolved:0, ruins:0, travels:0 }
  };
}
function nextInterval(s, wid, at){
  const meta = worldMeta(wid);
  const imp = clamp(round(meta.importance, 3), 1, 5);
  const base = Math.max(2, Math.round(13 - imp * 1.6));
  return base + (hash(seedOf(s) + '|intv|' + wid + ':' + at) % 4);
}
function initWorldSt(s, wid){
  const meta = worldMeta(wid);
  const conf = meta.conflict || {};
  const month = nowMonth(s);
  return {
    nextAt: month + (hash(seedOf(s) + '|first|' + wid) % Math.max(2, nextInterval(s, wid, month))),
    seq:0, lastAt:0, lawRes:0, respect:0, works:0, contractUntil:0, fastForwarded:0,
    law:{},
    conflict:{ tension: clamp(round(conf.startTension, 40), 0, 100), stage:'潜伏', side:'', lastAt:0, resolvedAt:0, history:[] }
  };
}
function ensureWorldSt(s, st, wid){
  if(!obj(st.worlds)) st.worlds = {};
  if(!obj(st.worlds[wid])) st.worlds[wid] = initWorldSt(s, wid);
  const w = st.worlds[wid];
  const base = initWorldSt(s, wid);
  if(!Number.isFinite(Number(w.nextAt)) || Number(w.nextAt) <= 0) w.nextAt = base.nextAt;
  ['seq','lastAt','lawRes','respect','works','contractUntil','fastForwarded'].forEach(k => { w[k] = Math.max(0, round(w[k], 0)); });
  if(!obj(w.law)) w.law = {};
  if(!obj(w.conflict)) w.conflict = base.conflict;
  const c = w.conflict;
  c.tension = clamp(round(c.tension, base.conflict.tension), 0, 100);
  c.stage = String(c.stage || '潜伏');
  c.side = String(c.side || '');
  c.lastAt = Math.max(0, round(c.lastAt, 0));
  c.resolvedAt = Math.max(0, round(c.resolvedAt, 0));
  if(!Array.isArray(c.history)) c.history = [];
  trimEnd(c.history, CAPS.conflictHistory);
  return w;
}
function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!obj(s[ST_KEY])) s[ST_KEY] = blankState();
  const st = s[ST_KEY];
  const base = blankState();
  st.version = 1;
  st.seq = Math.max(0, round(st.seq, 0));
  st.lastSimMonth = Math.max(0, round(st.lastSimMonth, 0));
  ['pos','home','anchor','journey','plan','lastJourney','birth','lastRevisit'].forEach(k => { if(st[k] !== null && !obj(st[k])) st[k] = null; });
  if(!obj(st.worlds)) st.worlds = {};
  worldIds().forEach(wid => { ensureWorldSt(s, st, wid); });
  if(!obj(st.regions)) st.regions = {};
  Object.keys(st.regions).forEach(locId => {
    const found = findLoc(locId);
    const r = st.regions[locId];
    if(!found || !obj(r)){ delete st.regions[locId]; return; }
    r.prosperity = clamp(round(r.prosperity, defaultProsperity(found.location)), 0, 100);
    r.dangerDelta = clamp(round(r.dangerDelta, 0), -3, 4);
    r.state = String(r.state || '平稳');
    r.visits = Math.max(0, round(r.visits, 0));
    r.lastVisitAt = Math.max(0, round(r.lastVisitAt, 0));
    r.seenAt = Math.max(0, round(r.seenAt, 0));
    r.pop = Math.max(0, round(r.pop, defaultPop(found.location)));
    if(!Array.isArray(r.history)) r.history = [];
    trimEnd(r.history, CAPS.regionHistory);
    if(r.lastChange && !obj(r.lastChange)) r.lastChange = null;
    if(r.rebuild && !obj(r.rebuild)) r.rebuild = null;
    if(r.rebuild){
      r.rebuild.progress = clamp(round(r.rebuild.progress, 0), 0, 100);
      r.rebuild.target = Math.max(1, round(r.rebuild.target, 100));
      r.rebuild.startedAt = Math.max(0, round(r.rebuild.startedAt, 0));
      r.rebuild.lastAt = Math.max(0, round(r.rebuild.lastAt, 0));
      r.rebuild.by = String(r.rebuild.by || '');
    }
    if(r.closure && !obj(r.closure)) r.closure = null;
    if(r.crisis && !obj(r.crisis)) r.crisis = null;
    if(r.migration && !obj(r.migration)) r.migration = null;
  });
  if(!obj(st.routes)) st.routes = {};
  const edges = I.edgeMap();
  Object.keys(st.routes).forEach(rid => {
    const r = st.routes[rid];
    if(!edges[rid] || !obj(r)){ delete st.routes[rid]; return; }
    r.closed = r.closed === true;
    r.since = Math.max(0, round(r.since, 0));
    r.until = Math.max(0, round(r.until, 0));
    r.progress = clamp(round(r.progress, 0), 0, 100);
    r.target = Math.max(1, round(r.target, 100));
    r.reason = String(r.reason || '');
    r.cause = String(r.cause || '');
    r.locId = String(r.locId || '');
  });
  ['news','pendingNews','trace','outbox'].forEach(k => { if(!Array.isArray(st[k])) st[k] = []; });
  trimEnd(st.news, CAPS.news);
  trimEnd(st.pendingNews, CAPS.pendingNews);
  trimEnd(st.trace, CAPS.trace);
  trimEnd(st.outbox, CAPS.outbox);
  if(!obj(st.emitted)) st.emitted = {};
  if(!obj(st.consumed)) st.consumed = {};
  if(!obj(st.workLog)) st.workLog = {};
  if(!obj(st.done)) st.done = {};
  trimKeys(st.emitted, CAPS.keys);
  trimKeys(st.consumed, CAPS.keys);
  trimKeys(st.workLog, CAPS.keys);
  trimKeys(st.done, CAPS.keys);
  if(!obj(st.stats)) st.stats = {};
  Object.keys(base.stats).forEach(k => { st.stats[k] = Math.max(0, round(st.stats[k], 0)); });
  if(st.journey){
    const j = st.journey;
    if(!obj(j.from) || !obj(j.to) || !Array.isArray(j.legs)) st.journey = null;
    else {
      j.idx = clamp(round(j.idx, 0), 0, j.legs.length);
      j.status = String(j.status || 'traveling');
      j.monthsSpent = Math.max(0, round(j.monthsSpent, 0));
      j.stonesSpent = Math.max(0, round(j.stonesSpent, 0));
    }
  }
  return st;
}
function readSt(s){ s = stateNow(s); return s && obj(s[ST_KEY]) ? s[ST_KEY] : null; }
function defaultProsperity(loc){
  if(!loc) return 50;
  const map = { '仙城':72, '黑市':54, '宗门遗址':46, '荒野':50, '禁地':34, '深渊':24, '远古战场':40, '隐藏洞府':42 };
  if(map[loc.type] != null) return map[loc.type];
  return 54;
}
function defaultPop(loc){
  if(!loc) return 200;
  const map = { '仙城':9000, '黑市':600, '宗门遗址':300, '荒野':120, '禁地':40, '深渊':10, '远古战场':20, '隐藏洞府':10 };
  if(map[loc.type] != null) return map[loc.type];
  return 260;
}
function defaultRegion(locId){
  const found = findLoc(locId);
  if(!found) return null;
  const p = defaultProsperity(found.location);
  return {
    prosperity:p, dangerDelta:0, state: p >= 70 ? '繁荣' : '平稳', visits:0, lastVisitAt:0, seenAt:0,
    pop:defaultPop(found.location), history:[], lastChange:null, rebuild:null, closure:null, crisis:null, migration:null
  };
}
function regionRead(st, locId){
  const found = findLoc(locId);
  if(!found) return null;
  const base = defaultRegion(locId);
  const row = st && obj(st.regions) && obj(st.regions[locId]) ? st.regions[locId] : null;
  if(!row) return base;
  return Object.assign(base, row, { history:arr(row.history) });
}
function ensureRegion(st, locId){
  const base = defaultRegion(locId);
  if(!base) return null;
  if(!obj(st.regions)) st.regions = {};
  if(!obj(st.regions[locId])) st.regions[locId] = base;
  return st.regions[locId];
}
function regionState(reg){
  if(!reg) return '平稳';
  if(reg.rebuild && num(reg.rebuild.progress, 0) > 0 && num(reg.rebuild.progress, 0) < num(reg.rebuild.target, 100)) return '重建';
  return String(reg.state || '平稳');
}

/* ---------- 位置真值、出生与旧世界适配 ---------- */
function v10PosOf(s){
  const e = s && obj(s.v10Explore) ? s.v10Explore : null;
  if(!e) return null;
  const wid = e.currentWorldId;
  const ws = e.worlds && obj(e.worlds[wid]) ? e.worlds[wid] : null;
  if(!ws || !ws.current) return null;
  if(!locDef(wid, ws.current)) return null;
  return { worldId:wid, locId:ws.current };
}
function legacyInfoById(id){
  id = String(id || '');
  if(!id) return null;
  let name = id;
  try { if(window.V3 && typeof V3.getLoc === 'function'){ const l = V3.getLoc(id); if(l && l.name) name = l.name; } } catch(_){ void 0; }
  return { id, name };
}
function legacyLocOf(s){
  const id = s && s.currentLoc ? String(s.currentLoc) : '';
  return id ? legacyInfoById(id) : null;
}
function birthInfo(s){
  const regions = birthRegions();
  let rid = '';
  try {
    if(window.V6Origin && typeof V6Origin.defsOf === 'function'){
      const d = V6Origin.defsOf(s);
      if(d && d.region) rid = String(d.region.id || '');
    }
  } catch(_){ void 0; }
  if(!rid && s && s.v6Life && obj(s.v6Life.profile) && s.v6Life.profile.region) rid = String(s.v6Life.profile.region);
  const row = rid && regions[rid] ? regions[rid] : null;
  if(!row) return { regionId:rid, regionName:'', legacyLocId:'', legacyName:'', note:'', mapped:false };
  let legacyName = '';
  try { if(window.V3 && typeof V3.getLoc === 'function'){ const l = V3.getLoc(row.legacyLocId); if(l && l.name) legacyName = l.name; } } catch(_){ void 0; }
  return { regionId:rid, regionName:row.name, legacyLocId:row.legacyLocId, legacyName, note:row.note || '', terrain:row.terrain || '', mapped:true };
}
function locationTruth(s){
  s = stateNow(s);
  const st = readSt(s);
  const pos = st && obj(st.pos) ? st.pos : null;
  const vp = v10PosOf(s);
  const posLg = pos && pos.layer === 'legacy' && pos.v3LocId ? legacyInfoById(pos.v3LocId) : null;
  const lg = posLg || legacyLocOf(s);
  const birth = birthInfo(s);
  let layer = 'birth';
  if(pos && pos.layer === 'worlds' && locDef(pos.worldId, pos.locId)) layer = 'worlds';
  else if(pos && pos.layer === 'legacy') layer = 'legacy';
  else if(pos && pos.layer === 'birth') layer = 'birth';
  else if(vp && s && obj(s.v10Explore) && (s.v10Explore.discovered || Object.keys(s.v10Explore.worlds || {}).some(k => s.v10Explore.worlds[k] && s.v10Explore.worlds[k].visits > 0))) layer = 'worlds';
  else if(birth.regionName) layer = 'birth';
  else layer = 'legacy';
  if(layer === 'worlds' && vp){
    const w = worldDef(vp.worldId) || {};
    const l = locDef(vp.worldId, vp.locId) || {};
    const meta = worldMeta(vp.worldId);
    return {
      layer:'worlds', worldId:vp.worldId, locId:vp.locId, worldName:w.name || vp.worldId, locName:l.name || vp.locId,
      type:l.type || '', danger:num(l.danger, 1), desc:l.desc || '', law:w.law || '', rule:w.rule || '', ruleDesc:w.ruleDesc || '',
      regionName:meta.regionName || '', label:l.name || vp.locId, source:pos && pos.source || 'worlds',
      v3LocId:lg ? lg.id : '', v3Name:lg ? lg.name : '', birthRegionId:birth.regionId, birthRegionName:birth.regionName, birthNote:birth.note,
      mismatch: !!(birth.regionName && lg && lg.name && birth.regionName !== lg.name && (!pos || pos.source === 'birth'))
    };
  }
  if(layer === 'legacy'){
    const label = lg ? lg.name : '山野';
    return {
      layer:'legacy', worldId:'', locId:'', worldName:'凡尘旧图', locName:label, type:'', danger:1, desc:'', law:'', rule:'', ruleDesc:'',
      regionName:'', label, source:pos && pos.source || 'legacy',
      v3LocId:lg ? lg.id : '', v3Name:lg ? lg.name : '', birthRegionId:birth.regionId, birthRegionName:birth.regionName, birthNote:birth.note,
      mismatch: !!(birth.regionName && lg && lg.name && birth.regionName !== lg.name && (!pos || pos.source === 'birth'))
    };
  }
  const label = birth.regionName || (lg ? lg.name : '山野');
  return {
    layer:'birth', worldId:'', locId:'', worldName:'凡尘乡里', locName:label, type:'', danger:1, desc:birth.note || '', law:'', rule:'', ruleDesc:'',
    regionName:birth.terrain || '', label, source:'birth',
    v3LocId:lg ? lg.id : '', v3Name:lg ? lg.name : '', birthRegionId:birth.regionId, birthRegionName:birth.regionName, birthNote:birth.note,
    mismatch: !!(birth.regionName && lg && lg.name && birth.regionName !== lg.name)
  };
}
function locationLabel(s){ return locationTruth(s).label; }
function reconcileBirth(s, opts){
  s = stateNow(s); if(!s) return null;
  opts = opts || {};
  const st = ensure(s);
  const birth = birthInfo(s);
  st.birth = { regionId:birth.regionId, regionName:birth.regionName, legacyLocId:birth.legacyLocId, at:nowMonth(s) };
  if(!st.pos || st.pos.source === 'birth'){
    st.pos = { layer:'birth', worldId:'', locId:'', v3LocId:birth.legacyLocId || '', at:nowMonth(s), source:'birth' };
  }
  if(opts.applyLegacy && birth.legacyLocId){
    let valid = false;
    try { valid = !!(window.V3 && typeof V3.getLoc === 'function' && V3.getLoc(birth.legacyLocId)); } catch(_){ void 0; }
    if(valid && (opts.force || num(s.ageMonths, 0) < 24 || !s.currentLoc)){
      s.currentLoc = birth.legacyLocId;
      s.homeLoc = birth.legacyLocId;
    }
  }
  return { birth, truth:locationTruth(s) };
}
function onLegacyTravel(s, fromLocId, toLocId){
  s = stateNow(s); if(!s) return null;
  const st = ensure(s);
  const toId = String(toLocId || s.currentLoc || '');
  const month = nowMonth(s);
  st.pos = { layer:'legacy', worldId:'', locId:'', v3LocId:toId, at:month, source:'legacy-travel' };
  const mapped = legacyToWorld()[toId] || null;
  let lgName = toId;
  try { if(window.V3 && typeof V3.getLoc === 'function'){ const l = V3.getLoc(toId); if(l && l.name) lgName = l.name; } } catch(_){ void 0; }
  const fact = I.pushFact(s, st, 'world.arrived', mapped ? mapped.worldId : 'mortal', ['player'], {
    worldId:mapped ? mapped.worldId : 'mortal', locId:mapped ? mapped.locId : toId, locName:lgName, v3LocId:toId,
    via:'legacy-travel', from:{ v3LocId:String(fromLocId || '') }, layer:'legacy'
  }, 'legacy:' + toId + ':' + month + ':' + String(fromLocId || ''));
  I.pushTrace(s, st, 'legacy', '自' + String(fromLocId || '旧地') + '行至' + lgName + '。', mapped ? mapped.worldId : '', mapped ? mapped.locId : '');
  return { ok:true, truth:locationTruth(s), fact };
}

Object.assign(I, {
  VERSION, ST_KEY, CAPS, hash, unit, num, clamp, round, esc, arr, obj, stateNow, seedOf, nowMonth, trimEnd, pushCap, trimKeys, toastSafe, fail,
  data, mapData, exploreApi, worldIds, worldDef, locDef, findLoc, worldMeta, birthRegions, legacyToWorld, accessMethods, newsMeta, kindMeta,
  blankState, nextInterval, initWorldSt, ensureWorldSt, ensure, readSt, defaultProsperity, defaultPop, defaultRegion, regionRead, ensureRegion, regionState,
  v10PosOf, legacyLocOf, birthInfo, locationTruth, locationLabel, reconcileBirth, onLegacyTravel
});
})();
