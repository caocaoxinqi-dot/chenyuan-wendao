/* 05 号线 · 通路图、通行条件与多段行程规划 */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const { num, round, clamp, arr, obj, stateNow, nowMonth, worldIds, worldDef, locDef, findLoc, worldMeta, readSt, regionRead, regionState, accessMethods, hash, seedOf } = I;

let EDGE_CACHE = null;
let EDGE_MAP_CACHE = null;
let ADJ_CACHE = null;
let WORLD_HOPS_CACHE = null;

function buildEdges(){
  if(EDGE_CACHE) return EDGE_CACHE;
  const edges = [];
  const d = window.V10MapData;
  if(!d){ EDGE_CACHE = edges; return edges; }
  worldIds().forEach(wid => {
    const w = worldDef(wid);
    if(!w) return;
    const seen = {};
    arr(w.locations).forEach(a => {
      arr(a.links).forEach(bid => {
        const b = locDef(wid, bid);
        if(!b) return;
        const pair = a.id < b.id ? a.id + '|' + bid : bid + '|' + a.id;
        if(seen[pair]) return;
        seen[pair] = 1;
        const first = a.id < b.id ? a : b;
        const second = a.id < b.id ? b : a;
        edges.push({
          id:'ir:' + wid + ':' + pair, intra:true, kind:'乡路', worldId:wid, name:first.name + '—' + second.name,
          from:{ worldId:wid, locId:first.id }, to:{ worldId:wid, locId:second.id },
          months:Math.max(1, round(w.timeCost, 1)), stones:0, risk:clamp(Math.max(num(first.danger, 1), num(second.danger, 1)), 1, 5),
          desc:'界内相邻地点之间的常路。', req:{}, tags:['界内'], workable:false, requiresEscort:false, importance:2
        });
      });
    });
  });
  const D = window.V10Open05Data;
  arr(D && D.CROSS_ROUTES).forEach(r => {
    if(!r || !r.id) return;
    const from = { worldId:r.from && r.from[0], locId:r.from && r.from[1] };
    const to = { worldId:r.to && r.to[0], locId:r.to && r.to[1] };
    if(!locDef(from.worldId, from.locId) || !locDef(to.worldId, to.locId)) return;
    edges.push({
      id:String(r.id), intra:false, kind:String(r.kind || '商路'), worldId:from.worldId, name:String(r.name || r.id),
      from, to, months:Math.max(1, round(r.months, 1)), stones:Math.max(0, round(r.stones, 0)), risk:clamp(round(r.risk, 2), 1, 5),
      desc:String(r.desc || ''), req:obj(r.req) || {}, tags:['跨界', String(r.kind || '商路')],
      workable:r.workable === true, requiresEscort:r.requiresEscort === true, importance:round(r.importance, 3)
    });
  });
  EDGE_CACHE = edges;
  EDGE_MAP_CACHE = null; ADJ_CACHE = null; WORLD_HOPS_CACHE = null;
  return edges;
}
function edgeMap(){
  if(EDGE_MAP_CACHE) return EDGE_MAP_CACHE;
  const map = {};
  buildEdges().forEach(e => { map[e.id] = e; });
  EDGE_MAP_CACHE = map;
  return map;
}
function nodeKey(n){ return n ? String(n.worldId) + ':' + String(n.locId) : ''; }
function sameNode(a, b){ return !!(a && b && a.worldId === b.worldId && a.locId === b.locId); }
function nodeObj(n){ return n ? { worldId:n.worldId, locId:n.locId } : null; }
function otherNode(edge, at){
  if(!edge || !at) return null;
  if(sameNode(edge.from, at)) return nodeObj(edge.to);
  if(sameNode(edge.to, at)) return nodeObj(edge.from);
  return null;
}
function adjacency(){
  if(ADJ_CACHE) return ADJ_CACHE;
  const map = {};
  buildEdges().forEach(e => {
    const a = nodeKey(e.from), b = nodeKey(e.to);
    (map[a] || (map[a] = [])).push({ edge:e, other:nodeObj(e.to) });
    (map[b] || (map[b] = [])).push({ edge:e, other:nodeObj(e.from) });
  });
  ADJ_CACHE = map;
  return map;
}
function worldHops(){
  if(WORLD_HOPS_CACHE) return WORLD_HOPS_CACHE;
  const ids = worldIds();
  const adj = {};
  buildEdges().filter(e => !e.intra).forEach(e => {
    const a = e.from.worldId, b = e.to.worldId;
    if(!adj[a]) adj[a] = {};
    if(!adj[b]) adj[b] = {};
    adj[a][b] = 1; adj[b][a] = 1;
  });
  const out = {};
  ids.forEach(start => {
    const dist = {}; dist[start] = 0;
    const q = [start];
    while(q.length){
      const cur = q.shift();
      Object.keys(adj[cur] || {}).forEach(nx => { if(dist[nx] == null){ dist[nx] = dist[cur] + 1; q.push(nx); } });
    }
    out[start] = dist;
  });
  WORLD_HOPS_CACHE = out;
  return out;
}
function validateGraph(){
  const issues = [];
  const ids = worldIds();
  const edges = buildEdges();
  const nodeSeen = {};
  ids.forEach(wid => {
    const w = worldDef(wid);
    if(!w){ issues.push('missingWorld:' + wid); return; }
    arr(w.locations).forEach(l => { nodeSeen[nodeKey({ worldId:wid, locId:l.id })] = 1; });
  });
  const adj = {};
  edges.forEach(e => {
    const a = nodeKey(e.from), b = nodeKey(e.to);
    if(!nodeSeen[a]) issues.push('danglingFrom:' + e.id + ':' + a);
    if(!nodeSeen[b]) issues.push('danglingTo:' + e.id + ':' + b);
    if(a === b) issues.push('selfLoop:' + e.id);
    if(!adj[a]) adj[a] = [];
    if(!adj[b]) adj[b] = [];
    adj[a].push(b); adj[b].push(a);
    if(!(num(e.months, 0) >= 1)) issues.push('badMonths:' + e.id);
    if(!(num(e.risk, 0) >= 1)) issues.push('badRisk:' + e.id);
  });
  const allNodes = Object.keys(nodeSeen);
  if(!allNodes.length) issues.push('noNodes');
  else {
    const seen = {}; const q = [allNodes[0]]; seen[allNodes[0]] = 1;
    while(q.length){
      const cur = q.shift();
      arr(adj[cur]).forEach(nx => { if(!seen[nx]){ seen[nx] = 1; q.push(nx); } });
    }
    const missing = allNodes.filter(k => !seen[k]);
    if(missing.length) issues.push('disconnected:' + missing.length + ':' + missing.slice(0, 3).join(','));
  }
  return { ok:issues.length === 0, issues, nodes:allNodes.length, edges:edges.length, crossEdges:edges.filter(e => !e.intra).length, worlds:ids.length };
}
function graph(){
  return {
    nodes:worldIds().reduce((n, wid) => { const w = worldDef(wid); return n + (w ? arr(w.locations).length : 0); }, 0),
    edges:buildEdges().length,
    crossEdges:buildEdges().filter(e => !e.intra).length,
    worlds:worldIds().slice(),
    routeIds:buildEdges().map(e => e.id)
  };
}
function knownNode(s, node, st){
  if(!node || !node.worldId || !node.locId) return false;
  const e = s && obj(s.v10Explore) ? s.v10Explore : null;
  const ws = e && e.worlds && obj(e.worlds[node.worldId]) ? e.worlds[node.worldId] : null;
  if(ws && ws.discovered && obj(ws.discovered[node.locId])) return true;
  const vp = I.v10PosOf(s);
  if(vp && sameNode(vp, node)) return true;
  if(st && obj(st.home) && sameNode(st.home, node)) return true;
  return false;
}
function adjacentToKnown(s, node, st){
  const rows = adjacency()[nodeKey(node)] || [];
  return rows.some(row => knownNode(s, row.other, st));
}
function knownWorld(s, wid, st){
  const e = s && obj(s.v10Explore) ? s.v10Explore : null;
  const ws = e && e.worlds && obj(e.worlds[wid]) ? e.worlds[wid] : null;
  if(ws && ((ws.visits || 0) > 0 || Object.keys(ws.discovered || {}).length > 0)) return true;
  if(st && obj(st.home) && st.home.worldId === wid) return true;
  const vp = I.v10PosOf(s);
  return !!(vp && vp.worldId === wid);
}
function lawLevel(st, wid, key, month){
  if(!st) return 0;
  const w = st.worlds && obj(st.worlds[wid]) ? st.worlds[wid] : null;
  if(!w || !obj(w.law)) return 0;
  const lv = Math.max(0, round(w.law[key], 0));
  if(key === 'contract' && lv > 0 && num(w.contractUntil, 0) < num(month, 1)) return 0;
  return lv;
}
function anyLawLevel(s, st, wid){
  const meta = worldMeta(wid);
  const m = meta.lawMechanic || {};
  return lawLevel(st, wid, m.id, nowMonth(s));
}
function hasLawAt(st, wid, key, min, month){ return lawLevel(st, wid, key, month) >= Math.max(1, round(min, 1)); }
function checkLaws(st, req, month){
  req = obj(req) || {};
  const all = arr(req.lawsAll);
  const any = arr(req.lawsAny);
  for(let i = 0; i < all.length; i++){
    const r = all[i];
    if(!r) continue;
    if(lawLevel(st, r.worldId, r.key, month) < Math.max(1, round(r.min, 1))){
      const w = worldMeta(r.worldId);
      const m = w.lawMechanic || {};
      return { ok:false, reason:'需先在' + ((worldDef(r.worldId) || {}).name || r.worldId) + '掌握「' + (m.name || r.key) + '」至 ' + Math.max(1, round(r.min, 1)) + ' 级' };
    }
  }
  if(any.length){
    let ok = false;
    any.forEach(r => { if(r && lawLevel(st, r.worldId, r.key, month) >= Math.max(1, round(r.min, 1))) ok = true; });
    if(!ok){
      const names = any.map(r => { const w = worldMeta(r.worldId); return ((worldDef(r.worldId) || {}).name || r.worldId) + '「' + ((w.lawMechanic || {}).name || r.key) + '」'; });
      return { ok:false, reason:'需满足其一：' + names.join(' 或 ') };
    }
  }
  return { ok:true, reason:'' };
}
function isOrdinary(s){ return round(s && s.realm, 0) < 3; }
function maxHpOf(s){
  let hp = 100;
  try { if(typeof stats === 'function'){ const st = stats(s); if(st && Number.isFinite(Number(st.maxHp))) hp = Math.max(1, round(st.maxHp, 100)); } } catch(_){ void 0; }
  if(hp <= 1 && s && Number.isFinite(Number(s.hp))) hp = Math.max(100, round(s.hp, 100));
  return Math.max(1, hp);
}
function hpRatio(s){ return clamp(num(s && s.hp, 100) / maxHpOf(s), 0, 1); }
function dangerReduceOf(s){
  try { if(window.V10Explore && typeof V10Explore.bonuses === 'function'){ const b = V10Explore.bonuses(s); return clamp(num(b && b.dangerReduce, 0), 0, 0.75); } } catch(_){ void 0; }
  return 0;
}
function accessOptionsFor(s, st, wid, destLoc, opts){
  opts = opts || {};
  const D = accessMethods();
  const lv = anyLawLevel(s, st, wid);
  const respect = st && st.worlds && st.worlds[wid] ? num(st.worlds[wid].respect, 0) : 0;
  const hpR = hpRatio(s);
  const stones = num(s && s.stones, 0);
  const out = [];
  if(lv >= 1) out.push({ mode:'craft', label:(D.craft || {}).name || '凭技艺通行', months:0, stones:0, riskDelta:0, desc:(D.craft || {}).desc || '' });
  if(respect >= 2) out.push({ mode:'relation', label:(D.relation || {}).name || '凭人情通行', months:0, stones:0, riskDelta:0, desc:(D.relation || {}).desc || '' });
  if(stones >= 2) out.push({ mode:'escort', label:(D.escort || {}).name || '随队护送', months:2, stones:2, riskDelta:0, desc:(D.escort || {}).desc || '' });
  else if(hpR >= 0.2) out.push({ mode:'escort', label:'随队帮工', months:3, stones:0, riskDelta:0, desc:'跟着商队帮工抵护送费，多走 3 月，不花灵石。' });
  if(stones >= 6) out.push({ mode:'guide', label:(D.guide || {}).name || '请引路人', months:1, stones:6, riskDelta:0, desc:(D.guide || {}).desc || '' });
  if(hpR >= 0.25) out.push({ mode:'force', label:(D.force || {}).name || '硬闯', months:0, stones:0, riskDelta:2, desc:(D.force || {}).desc || '' });
  if(opts.mode && !out.some(x => x.mode === opts.mode)){
    const m = D[opts.mode];
    if(m) return { ok:false, reason:'当前条件不足：' + (m.desc || m.name || opts.mode), options:out };
  }
  return { ok:out.length > 0, options:out, reason:out.length ? '' : '气血太低，既请不起引路人，也扛不住硬闯，先休养再走。' };
}
function edgeBaseInfo(s, st, edge, fromNode, opts){
  opts = opts || {};
  const month = nowMonth(s);
  const from = nodeObj(fromNode);
  const to = otherNode(edge, from);
  if(!to) return null;
  const toLoc = locDef(to.worldId, to.locId);
  const reg = regionRead(st, to.locId);
  const ws = st && st.worlds && obj(st.worlds[to.worldId]) ? st.worlds[to.worldId] : null;
  const ignoreLaw = opts.ignoreLaw === true;
  const ignoreClosure = opts.ignoreClosure === true;
  const closureRow = st && obj(st.routes) && obj(st.routes[edge.id]) ? st.routes[edge.id] : null;
  const closed = !ignoreClosure && !!(closureRow && closureRow.closed);
  const conditions = [];
  const extraConditions = [];
  let available = true;
  let reason = '';
  const lawsCheck = ignoreLaw ? { ok:true, reason:'' } : checkLaws(st, edge.req, month);
  if(!lawsCheck.ok){ available = false; reason = lawsCheck.reason; conditions.push(lawsCheck.reason); }
  let months = Math.max(1, round(edge.months, 1));
  let stones = Math.max(0, round(edge.stones, 0));
  let risk = clamp(round(edge.risk, 2), 1, 5);
  let mode = 'pay';
  let access = '';
  let accessLabel = '';
  if(edge.intra){
    if(toLoc && toLoc.danger >= 4 && isOrdinary(s) && !opts.ignoreAccess){
      const acc = accessOptionsFor(s, st, to.worldId, toLoc, { mode:opts.accessMode || '' });
      if(!acc.ok){
        available = false;
        if(!reason) reason = acc.reason;
        conditions.push(acc.reason);
      } else {
        let pick = null;
        if(opts.accessMode){
          pick = acc.options.find(x => x.mode === opts.accessMode) || null;
          if(!pick){ available = false; if(!reason) reason = '所选通行方式条件不足'; }
        } else {
          const pref = opts.pref || 'fastest';
          const score = (o) => {
            if(pref === 'cheapest') return o.stones * 10 + o.months * 4 + o.riskDelta * 8;
            if(pref === 'safest') return o.riskDelta * 20 + o.months * 3 + o.stones * 0.5;
            return o.months * 10 + o.stones * 0.8 + o.riskDelta * 9;
          };
          const sorted = acc.options.slice().sort((a, b) => score(a) - score(b));
          pick = sorted[0] || null;
        }
        if(pick){
          mode = pick.mode; access = pick.mode; accessLabel = pick.label;
          months += num(pick.months, 0);
          stones += num(pick.stones, 0);
          risk = clamp(risk + num(pick.riskDelta, 0), 1, 7);
          extraConditions.push('高危之地需「' + pick.label + '」');
        }
      }
    }
    if(to.worldId === 'xingxu'){
      const lv = lawLevel(st, 'xingxu', 'starCalibrated', month);
      if(lv > 0) months = Math.max(1, months - lv);
    }
    if(to.worldId === 'shikong'){
      const lv = lawLevel(st, 'shikong', 'timeAnchor', month);
      if(lv > 0) months = Math.max(1, months - lv);
    }
    if(toLoc && toLoc.danger >= 4) risk = Math.max(risk, toLoc.danger);
    risk = clamp(risk + (reg ? num(reg.dangerDelta, 0) : 0), 1, 7);
    if(reg && ['受灾','废墟'].indexOf(regionState(reg)) >= 0) extraConditions.push('目的地' + regionState(reg) + '，路况不佳');
    if(to.worldId === 'qingming') { const lv = lawLevel(st, 'qingming', 'swordTemper', month); if(lv > 0) extraConditions.push('剑意淬器 ' + lv + ' 级：行路气血损耗 -' + lv); }
    if(to.worldId === 'jiashi') { const lv = lawLevel(st, 'jiashi', 'credential', month); if(lv > 0) extraConditions.push('通行凭证有效：机甲不再扫射'); }
  } else {
    if(edge.kind === '星路'){
      const lv = lawLevel(st, 'xingxu', 'starCalibrated', month);
      if(lv > 0) months = Math.max(1, months - 1);
    }
    if(edge.kind === '海路'){
      const lv = lawLevel(st, 'haiyang', 'tideRoute', month);
      if(lv > 0) months = Math.max(1, months - 1);
    }
    if(edge.kind === '密道' && (from.worldId === 'shikong' || to.worldId === 'shikong')){
      const lv = lawLevel(st, 'shikong', 'timeAnchor', month);
      if(lv > 0) months = Math.max(1, months - 1);
    }
    risk = clamp(risk + (reg ? num(reg.dangerDelta, 0) : 0), 1, 7);
    if(ws && ws.conflict && ws.conflict.stage === '爆发') risk = clamp(risk + 1, 1, 7);
    const workMode = opts.mode === 'work' || opts.accessMode === 'work';
    const payMode = opts.mode === 'pay';
    const payAffordable = num(s && s.stones, 0) >= stones;
    const canWork = (edge.workable || edge.requiresEscort) && hpRatio(s) >= 0.2;
    const preferWork = canWork && ((opts.pref === 'cheapest' && stones > 0) || !payAffordable);
    if(edge.requiresEscort){
      mode = 'work';
      if(!canWork){ available = false; if(!reason) reason = '气血不足，随队帮工也扛不住货'; }
      stones = 0;
      if(edge.id !== 'cr_qm_yg_work') months = Math.max(1, months + 2);
      accessLabel = '随队帮工';
      extraConditions.push('需随队帮工抵路资');
    } else if(workMode){
      if(!canWork){ available = false; if(!reason) reason = '气血不足，无法随队帮工'; }
      else { mode = 'work'; stones = 0; months = Math.max(1, months + 2); accessLabel = '随队帮工'; extraConditions.push('随队帮工：多走 2 月，不花灵石'); }
    } else if(!payMode && preferWork){
      mode = 'work'; stones = 0; months = Math.max(1, months + 2); accessLabel = '随队帮工';
      extraConditions.push('随队帮工：多走 2 月，不花灵石');
    } else {
      mode = 'pay';
      if(!payAffordable){
        available = false;
        if(!reason) reason = '灵石不足（需 ' + stones + '），可改走帮工路线或先做工攒路资';
        conditions.push(reason);
      }
    }
    if((from.worldId === 'mofa' || to.worldId === 'mofa') && lawLevel(st, 'mofa', 'contract', month) < 1){
      extraConditions.push('未立言灵契约：过路可能被记名（灵石 -3 或心魔 +1）');
    }
    if((from.worldId === 'xuwang' || to.worldId === 'xuwang') && lawLevel(st, 'xuwang', 'mirrorAnchor', month) >= 2){
      extraConditions.push('本我已定：镜域传闻更可信');
    }
  }
  if(closed){
    available = false;
    if(!reason) reason = '道路封闭：' + (closureRow.reason || '天灾') + '（预计第 ' + (closureRow.until || 0) + ' 月重开）';
    conditions.push(reason);
  }
  const name = toLoc ? toLoc.name : to.locId;
  const known = knownNode(s, to, st) || opts.includeUnknown === true;
  const info = {
    id:edge.id, name:edge.name, kind:edge.kind, intra:edge.intra,
    from, to, toName:known ? name : '未知之地', toKnown:known, toType:known && toLoc ? toLoc.type : '迷雾', toDanger:known && toLoc ? toLoc.danger : 0,
    months:Math.max(1, round(months, 1)), stones:Math.max(0, round(stones, 0)), risk:clamp(round(risk, 2), 1, 7),
    mode, access, accessLabel, closed, closure:closureRow ? Object.assign({}, closureRow) : null,
    available:available && !closed, reason, conditions:conditions.concat(extraConditions).filter(Boolean),
    workable:edge.workable === true, requiresEscort:edge.requiresEscort === true, tags:arr(edge.tags).slice(),
    desc:edge.desc || ''
  };
  if(info.mode === 'work' && !info.accessLabel) info.accessLabel = '随队帮工';
  return info;
}
function nearbyInfos(s, node, opts){
  const st = opts && opts.st ? opts.st : readSt(s);
  const rows = adjacency()[nodeKey(node)] || [];
  const out = [];
  rows.forEach(row => {
    const info = edgeBaseInfo(s, st, row.edge, node, opts);
    if(info) out.push(info);
  });
  return out.sort((a, b) => a.months - b.months || a.stones - b.stones || String(a.id).localeCompare(String(b.id)));
}
function normNode(n){
  if(!n) return null;
  if(Array.isArray(n)) return { worldId:String(n[0] || ''), locId:String(n[1] || '') };
  return { worldId:String(n.worldId || ''), locId:String(n.locId || '') };
}
function planRoutes(s, from, to, opts){
  opts = opts || {};
  s = stateNow(s);
  const st = opts.st !== undefined ? opts.st : readSt(s);
  from = normNode(from); to = normNode(to);
  if(!from || !to || !locDef(from.worldId, from.locId) || !locDef(to.worldId, to.locId)) return [];
  if(sameNode(from, to)) return [];
  const includeUnknown = opts.includeUnknown === true;
  const ignoreLaw = opts.ignoreLaw === true;
  const ignoreClosure = opts.ignoreClosure === true;
  const ignoreAccess = opts.ignoreAccess === true;
  const adj = adjacency();
  const passable = (n, isTarget) => {
    if(includeUnknown) return true;
    if(sameNode(n, from) || sameNode(n, to)) return true;
    if(knownNode(s, n, st)) return true;
    if(isTarget) return adjacentToKnown(s, n, st);
    return false;
  };
  const infoCache = {};
  const evalStep = (edge, node, pref) => {
    const key = edge.id + '|' + nodeKey(node) + '|' + pref;
    if(infoCache[key]) return infoCache[key];
    const info = edgeBaseInfo(s, st, edge, node, { pref, includeUnknown:true, ignoreLaw, ignoreClosure, ignoreAccess, mode:opts.mode || '', accessMode:opts.accessMode || '' });
    infoCache[key] = info;
    return info;
  };
  const weightOf = (info, pref) => {
    if(pref === 'cheapest') return info.stones * 10 + info.months * 2.5 + info.risk * 1.2;
    if(pref === 'safest') return info.risk * 12 + info.months * 3 + info.stones * 0.4;
    return info.months * 10 + info.stones * 0.5 + info.risk * 2.2;
  };
  const findPath = (pref, avoid) => {
    const startK = nodeKey(from), goalK = nodeKey(to);
    const dist = {}; const prev = {}; const done = {};
    dist[startK] = 0;
    for(let guard = 0; guard < 500; guard++){
      let cur = null, best = null;
      const candidates = Object.keys(dist);
      for(let i = 0; i < candidates.length; i++){
        const k = candidates[i];
        if(done[k]) continue;
        if(best == null || dist[k] < best){ best = dist[k]; cur = k; }
      }
      if(cur == null) break;
      if(cur === goalK) break;
      done[cur] = 1;
      const parts = cur.split(':');
      const cn = { worldId:parts[0], locId:parts.slice(1).join(':') };
      const rows = adj[cur] || [];
      for(let i = 0; i < rows.length; i++){
        const row = rows[i];
        if(avoid && avoid[row.edge.id]) continue;
        const nx = row.other;
        const nk = nodeKey(nx);
        if(done[nk]) continue;
        const isTarget = nk === goalK;
        if(!passable(nx, isTarget)) continue;
        const info = evalStep(row.edge, cn, pref);
        if(!info || !info.available) continue;
        const cost = weightOf(info, pref);
        const nd = dist[cur] + cost;
        if(dist[nk] == null || nd < dist[nk] - 0.0001){
          dist[nk] = nd; prev[nk] = { from:cur, edge:row.edge, info };
        }
      }
    }
    if(dist[goalK] == null) return null;
    const legs = [];
    let cur = goalK;
    let guard = 0;
    while(cur !== startK && guard++ < 300){
      const p = prev[cur];
      if(!p) return null;
      legs.unshift(p.info);
      cur = p.from;
    }
    return legs;
  };
  const plans = [];
  const sigSeen = {};
  const addPlan = (pref, legs) => {
    if(!legs || !legs.length) return false;
    const sig = legs.map(l => l.id + '@' + l.mode + (l.access ? '/' + l.access : '')).join('|');
    if(sigSeen[sig]) return false;
    sigSeen[sig] = 1;
    let months = 0, stones = 0, risk = 0;
    const conditions = []; const closures = [];
    legs.forEach(l => {
      months += l.months; stones += l.stones; risk = Math.max(risk, l.risk);
      arr(l.conditions).forEach(c => { if(conditions.indexOf(c) < 0) conditions.push(c); });
      if(l.closed) closures.push(l.id);
    });
    plans.push({
      key:pref + ':' + hash(sig).toString(36), pref, from:nodeObj(from), to:nodeObj(to),
      legs:legs.map(l => {
        const knownTo = knownNode(s, l.to, st) || includeUnknown;
        return {
          edgeId:l.id, name:l.name, kind:l.kind, intra:l.intra, from:l.from, to:l.to,
          toName:knownTo ? l.toName : '未知之地', toKnown:knownTo, months:l.months, stones:l.stones, risk:l.risk,
          mode:l.mode, access:l.access, accessLabel:l.accessLabel, conditions:l.conditions.slice(), desc:l.desc
        };
      }),
      months:Math.max(1, round(months, 1)), stones:Math.max(0, round(stones, 0)), risk:clamp(round(risk, 2), 1, 7),
      conditions, closures, reachable:true, legsCount:legs.length
    });
    return true;
  };
  const prefs = opts.pref ? [opts.pref] : ['fastest', 'cheapest', 'safest'];
  const maxPlans = Math.max(1, Math.min(3, round(opts.maxPlans, 3)));
  prefs.forEach(pref => {
    if(plans.length >= maxPlans) return;
    const legs = findPath(pref, null);
    if(legs) addPlan(pref, legs);
  });
  if(plans.length < maxPlans && plans[0]){
    const avoid = {};
    for(let i = 0; i < plans[0].legs.length && plans.length < maxPlans; i++){
      avoid[plans[0].legs[i].edgeId] = 1;
      const legs = findPath('fastest', avoid);
      if(legs) addPlan('alternative', legs);
      delete avoid[plans[0].legs[i].edgeId];
    }
  }
  return plans.slice(0, maxPlans);
}

Object.assign(I, {
  buildEdges, edgeMap, nodeKey, sameNode, nodeObj, otherNode, adjacency, worldHops, validateGraph, graph,
  knownNode, adjacentToKnown, knownWorld, lawLevel, anyLawLevel, hasLawAt, checkLaws, isOrdinary, maxHpOf, hpRatio, dangerReduceOf,
  accessOptionsFor, edgeBaseInfo, nearbyInfos, normNode, planRoutes
});
})();
