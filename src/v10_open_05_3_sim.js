/* 05 号线 · 事实、时间推进与诸天世界演变模拟 */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const { num, round, clamp, arr, obj, stateNow, seedOf, nowMonth, hash, unit, pushCap, trimKeys, worldIds, worldDef, locDef, findLoc, worldMeta, readSt, ensure, ensureWorldSt, ensureRegion, regionRead, regionState, defaultRegion, lawLevel, CAPS, buildEdges, adjacency, nodeKey, sameNode, edgeMap, v10PosOf, locationTruth, anyLawLevel, checkLaws } = I;

/* ---------- 事实与变更 ---------- */
function pushFact(s, st, type, worldId, actorIds, dataObj, idKey){
  const month = nowMonth(s);
  const id = type + ':' + (idKey || (String(worldId || 'worlds') + ':' + month));
  if(st.emitted && st.emitted[id]) return null;
  const fact = {
    id, type, month, worldId:String(worldId || ''), actorIds:arr(actorIds).length ? arr(actorIds).map(String) : ['player'],
    data:obj(dataObj) || {}, source:'worlds'
  };
  if(!st.emitted) st.emitted = {};
  st.emitted[id] = month;
  trimKeys(st.emitted, CAPS.keys);
  if(!Array.isArray(st.outbox)) st.outbox = [];
  pushCap(st.outbox, fact, CAPS.outbox);
  return fact;
}
function pushTrace(s, st, kind, text, worldId, locId){
  if(!st) return;
  if(!Array.isArray(st.trace)) st.trace = [];
  pushCap(st.trace, { at:nowMonth(s), kind:String(kind || 'note'), text:String(text || '').slice(0, 140), worldId:String(worldId || ''), locId:String(locId || '') }, CAPS.trace);
}
function collectNewFacts(st, beforeIds){
  const out = [];
  const seen = {};
  arr(st && st.outbox).forEach(f => {
    if(!f || !f.id || beforeIds[f.id] || seen[f.id]) return;
    seen[f.id] = 1; out.push(f);
  });
  return out;
}
function recordChange(list, key, before, after, reason){
  if(before === after) return;
  const row = list.find(x => x.key === key);
  if(row){ row.after = after; if(reason) row.reason = reason; return; }
  list.push({ key, before, after, reason:String(reason || '') });
}
function snapshotBrief(s, st){
  const truth = locationTruth(s);
  const reg = truth.locId ? regionRead(st, truth.locId) : null;
  const ws = st && st.worlds && obj(st.worlds[truth.worldId]) ? st.worlds[truth.worldId] : null;
  return {
    stones:num(s.stones, 0), hp:num(s.hp, 100), heartDemon:num(s.heartDemon, 0), worldMonths:nowMonth(s),
    location:truth.worldId ? truth.worldId + ':' + truth.locId : truth.layer + ':' + truth.label,
    layer:truth.layer, home:st && st.home ? nodeKey(st.home) : '',
    journey:st && st.journey ? st.journey.status + ':' + st.journey.idx + '/' + arr(st.journey.legs).length : '',
    regionState:reg ? regionState(reg) : '', regionProsperity:reg ? num(reg.prosperity, 0) : 0,
    conflictTension:ws && ws.conflict ? num(ws.conflict.tension, 0) : 0,
    lawLevel:truth.worldId ? anyLawLevel(s, st, truth.worldId) : 0, lawRes:ws ? num(ws.lawRes, 0) : 0
  };
}
function diffBrief(before, after, reason, extra){
  const out = arr(extra).map(x => Object.assign({}, x));
  recordChange(out, 'stones', before.stones, after.stones, reason);
  recordChange(out, 'hp', before.hp, after.hp, reason);
  recordChange(out, 'heartDemon', before.heartDemon, after.heartDemon, reason);
  recordChange(out, 'worldMonths', before.worldMonths, after.worldMonths, reason);
  recordChange(out, 'location', before.location, after.location, reason);
  recordChange(out, 'home', before.home, after.home, reason);
  recordChange(out, 'journey', before.journey, after.journey, reason);
  recordChange(out, 'regionState', before.regionState, after.regionState, reason);
  recordChange(out, 'regionProsperity', before.regionProsperity, after.regionProsperity, reason);
  recordChange(out, 'conflictTension', before.conflictTension, after.conflictTension, reason);
  recordChange(out, 'lawLevel', before.lawLevel, after.lawLevel, reason);
  recordChange(out, 'lawRes', before.lawRes, after.lawRes, reason);
  return out;
}

/* ---------- 时间推进（沿 V55Clock，不重复推进） ---------- */
function advanceClock(s, months, reason){
  months = Math.max(0, round(months, 0));
  if(!months) return { elapsedMonths:0, via:'none' };
  let out = null;
  let isGlobal = false;
  try { isGlobal = (typeof state !== 'undefined' && state === s); } catch(_){ void 0; }
  try {
    if(isGlobal && window.V3 && typeof V3.advanceWorldTime === 'function'){
      out = V3.advanceWorldTime(months, reason || '行旅', { deferSave:true });
    } else if(window.V55Clock && typeof V55Clock.advance === 'function'){
      out = V55Clock.advance(s, months, reason || '行旅', { deferSave:true });
    }
  } catch(_){ out = null; }
  if(!out){
    s.worldMonths = nowMonth(s) + months;
    s.ageMonths = Math.max(0, round(s.ageMonths, 0) + months);
    try { tick(s, s.worldMonths); } catch(_){ void 0; }
    out = { elapsedMonths:months, via:'fallback' };
  }
  return out;
}

/* ---------- 世界演变模拟 ---------- */
function regionLabel(locId){ const f = findLoc(locId); return f ? f.location.name : locId; }
function worldName(wid){ const w = worldDef(wid); return w ? w.name : (wid || '本界'); }
function playerWorldNow(s, st){
  const vp = v10PosOf(s);
  if(vp) return vp;
  if(st && obj(st.home)) return { worldId:st.home.worldId, locId:st.home.locId };
  return { worldId:'qingming', locId:'qm_city' };
}
function newsLag(s, st, worldId, locId, key){
  const pw = playerWorldNow(s, st);
  const hops = I.worldHops()[pw.worldId] || {};
  const dist = hops[worldId] == null ? 3 : hops[worldId];
  let lag;
  if(dist === 0) lag = pw.locId === locId ? 0 : 1;
  else lag = dist + 1;
  lag += hash(seedOf(s) + '|lag|' + key) % 2;
  return clamp(lag, 0, 9);
}
function pickNewsSource(s, wid, locId, key){
  const meta = worldMeta(wid);
  const sources = arr(meta.newsSources).length ? meta.newsSources : ['商队'];
  const found = findLoc(locId);
  const type = found ? found.location.type : '';
  const byType = {
    '仙城':['驿报','商队'], '黑市':['黑市耳语','商队'], '古渡':['渡口风闻','纸船口信'], '观星台':['星盘讯息','观星者传讯'],
    '信号塔':['塔台电波'], '佛塔':['梵音传讯'], '时空裂隙':['驿站钟声'], '潮眼':['码头号子','海商口信'], '镜湖':['镜中低语','守镜人传讯']
  }[type];
  const pool = byType && byType.length ? byType : sources;
  return pool[hash(seedOf(s) + '|src|' + key) % pool.length] || sources[0] || '商队';
}
function queueNews(s, st, info){
  const key = info.worldId + ':' + info.locId + ':' + info.at + ':' + (info.kind || 'news') + ':' + (info.crisisId || info.routeId || '');
  const source = info.source || pickNewsSource(s, info.worldId, info.locId, key);
  const meta = I.newsMeta()[source] || {};
  let rel = clamp(num(info.reliability, num(meta.reliability, 0.6)), 0.2, 0.95);
  if(info.worldId === 'xuwang' && lawLevel(st, 'xuwang', 'mirrorAnchor', nowMonth(s)) >= 2) rel = clamp(rel + 0.08, 0.2, 0.95);
  const lag = newsLag(s, st, info.worldId, info.locId, key);
  const locName = regionLabel(info.locId);
  const wName = worldName(info.worldId);
  const partial = info.partial !== false;
  const headline = info.title || '异动';
  const brief = info.brief || ('商旅说当地' + (info.kind === 'crisis' ? '受了灾，路可能不通' : '情形有变') + '，详情尚未证实');
  const text = partial
    ? (source + '传来消息：' + wName + '「' + locName + '」一带似有' + headline + '，' + brief + '。')
    : (source + '：' + wName + '「' + locName + '」' + headline + '，' + (info.desc || brief) + '。');
  const row = {
    id:'nw_' + hash(seedOf(s) + '|' + key).toString(36), at:Math.max(1, round(info.at, 1)), arriveAt:Math.max(1, round(info.at + lag, 1)),
    worldId:info.worldId, locId:info.locId, source, reliability:Math.round(rel * 100) / 100,
    kind:String(info.kind || 'rumor'), title:headline, text, detail:String(info.detail || info.desc || text),
    partial, truthRevealed:info.truthRevealed === true, read:false, crisisId:String(info.crisisId || ''), routeId:String(info.routeId || '')
  };
  if(!Array.isArray(st.pendingNews)) st.pendingNews = [];
  if(st.pendingNews.some(x => x.id === row.id)) return row;
  if(arr(st.news).some(x => x.id === row.id)) return row;
  pushCap(st.pendingNews, row, CAPS.pendingNews);
  return row;
}
function deliverNews(s, st, m){
  if(!Array.isArray(st.pendingNews) || !st.pendingNews.length) return 0;
  const keep = [];
  let n = 0;
  st.pendingNews.forEach(row => {
    if(row && num(row.arriveAt, 0) <= m){
      row.arrivedAt = m;
      pushCap(st.news, row, CAPS.news);
      n++;
    } else if(row) keep.push(row);
  });
  st.pendingNews = keep;
  return n;
}
function pickSimLocation(s, wid, key){
  const w = worldDef(wid);
  if(!w) return null;
  const weights = arr(w.locations).map(l => {
    let wgt = 1.5;
    if(l.type === '仙城') wgt = 3.2;
    else if(l.type === '荒野') wgt = 2.2;
    else if(l.type === '黑市') wgt = 2.0;
    else if(l.type === '宗门遗址') wgt = 2.0;
    else if(l.type === '远古战场') wgt = 1.7;
    else if(l.type === '禁地') wgt = 1.5;
    else if(l.type === '深渊') wgt = 1.1;
    else if(l.type === '隐藏洞府') wgt = 1.0;
    else wgt = 1.6;
    return { loc:l, w:wgt };
  });
  const total = weights.reduce((n, x) => n + x.w, 0);
  let roll = unit(seedOf(s), 'simloc:' + key) * total;
  for(let i = 0; i < weights.length; i++){ roll -= weights[i].w; if(roll <= 0) return weights[i].loc; }
  return weights.length ? weights[weights.length - 1].loc : null;
}
function pickRouteAt(s, wid, locId, key){
  const rows = adjacency()[nodeKey({ worldId:wid, locId })] || [];
  if(!rows.length) return null;
  const open = rows.slice().sort((a, b) => {
    const score = (row) => {
      const e = row.edge;
      let sc = hash(seedOf(s) + '|pr|' + key + '|' + e.id) % 1000;
      if(!e.intra) sc -= 90;
      if(e.intra) sc += 70;
      return sc;
    };
    return score(a) - score(b);
  });
  const st = null;
  for(let i = 0; i < open.length; i++){
    const e = open[i].edge;
    if(e) return e;
  }
  return null;
}
function closeRoute(s, st, routeId, info){
  info = info || {};
  const edge = edgeMap()[routeId];
  if(!edge) return null;
  if(!obj(st.routes)) st.routes = {};
  const cur = st.routes[routeId];
  if(cur && cur.closed) return null;
  const at = Math.max(1, round(info.at, nowMonth(s)));
  const until = Math.max(at + 2, round(info.until, at + 8));
  st.routes[routeId] = {
    closed:true, since:at, until, reason:String(info.reason || '道路受阻'), cause:String(info.cause || ''),
    progress:0, target:100, locId:String(info.locId || ''), actorIds:arr(info.actorIds)
  };
  [edge.from.locId, edge.to.locId].forEach(lid => {
    const reg = ensureRegion(st, lid);
    if(reg && (!reg.closure || !info.locId || info.locId === lid)) reg.closure = { routeId, since:at, until, reason:st.routes[routeId].reason };
  });
  const fact = pushFact(s, st, 'world.routeChanged', edge.from.worldId, info.actorIds || ['world:' + edge.from.worldId], {
    routeId, name:edge.name, closed:true, since:at, until, reason:st.routes[routeId].reason, cause:st.routes[routeId].cause, progress:0
  }, routeId + ':' + at + ':close');
  return { fact, routeId, until };
}
function reopenRoute(s, st, routeId, at, by, reason){
  const edge = edgeMap()[routeId];
  if(!edge) return null;
  const cur = st.routes && obj(st.routes[routeId]) ? st.routes[routeId] : null;
  if(!cur || !cur.closed) return null;
  const when = Math.max(1, round(at, nowMonth(s)));
  cur.closed = false;
  cur.reopenedAt = when;
  cur.reopenedBy = String(by || 'world');
  cur.reopenReason = String(reason || '道路修复');
  [edge.from.locId, edge.to.locId].forEach(lid => {
    const reg = st.regions && obj(st.regions[lid]) ? st.regions[lid] : null;
    if(reg && reg.closure && reg.closure.routeId === routeId) reg.closure = null;
  });
  const fact = pushFact(s, st, 'world.routeChanged', edge.from.worldId, by === 'player' ? ['player'] : ['world:' + edge.from.worldId], {
    routeId, name:edge.name, closed:false, since:cur.since, until:when, reason:cur.reopenReason, by:String(by || 'world'), reopenedAt:when
  }, routeId + ':' + when + ':open');
  if(by === 'player') pushTrace(s, st, 'route', '亲手修通「' + edge.name + '」，道路于第 ' + when + ' 月恢复通行。', edge.from.worldId, edge.from.locId);
  return fact;
}
function completeRebuild(s, st, wid, locId, at, by, actorIds){
  const reg = ensureRegion(st, locId);
  if(!reg) return null;
  const when = Math.max(1, round(at, nowMonth(s)));
  const crisisId = reg.crisis && reg.crisis.id ? reg.crisis.id : '';
  reg.state = reg.prosperity >= 65 ? '繁荣' : '平稳';
  reg.rebuild = null;
  reg.dangerDelta = Math.max(0, round(reg.dangerDelta, 0) - 1);
  reg.rebuiltAt = when;
  reg.rebuiltBy = by === 'player' ? 'player' : 'world';
  reg.rebuiltCount = Math.max(0, round(reg.rebuiltCount, 0) + 1);
  if(reg.crisis) reg.crisis.resolvedAt = when;
  const who = by === 'player' ? '你与当地人' : '当地人';
  reg.lastChange = { at:when, kind:'rebuilt', what:'重建完成', why:'灾后众人合力修复屋舍与道路', who, actorIds:arr(actorIds).length ? arr(actorIds) : [by === 'player' ? 'player' : 'world:' + wid] };
  pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
  const fact = pushFact(s, st, 'world.rebuilt', wid, by === 'player' ? ['player'] : ['world:' + wid], {
    worldId:wid, locId, locName:regionLabel(locId), by:by === 'player' ? 'player' : 'world', progress:100, rebuiltAt:when, crisisId
  }, locId + ':' + when + ':' + (by || 'world'));
  const reopened = [];
  Object.keys(st.routes || {}).forEach(rid => {
    const row = st.routes[rid];
    if(!row || !row.closed) return;
    const edge = edgeMap()[rid];
    if(!edge) return;
    if(row.locId === locId || (crisisId && row.cause === crisisId)){
      const rf = reopenRoute(s, st, rid, when, by === 'player' ? 'player' : 'world', '重建完成');
      if(rf) reopened.push(rid);
    }
  });
  if(by === 'player'){
    st.stats.rebuilds = Math.max(0, round(st.stats.rebuilds, 0) + 1);
    pushTrace(s, st, 'rebuild', '在' + worldName(wid) + '「' + regionLabel(locId) + '」参与重建，使当地重归' + reg.state + '。', wid, locId);
  }
  return { fact, reopened };
}
function applyCrisis(s, st, wid, locId, cdef, at, opts){
  opts = opts || {};
  cdef = cdef || { id:'calamity', name:'天灾', desc:'一场突如其来的灾祸。', prosperityLoss:18, dangerDelta:1, closeChance:0.3 };
  ensureWorldSt(s, st, wid);
  const reg = ensureRegion(st, locId);
  if(!reg) return null;
  const month = Math.max(1, round(at, nowMonth(s)));
  const key = wid + ':' + locId + ':' + month + ':' + (cdef.id || 'crisis') + ':' + (opts.seq || 0);
  let loss = Math.max(4, round(cdef.prosperityLoss, 18));
  if((cdef.id === 'beast_tide' || cdef.id === 'beast_trample') && (lawLevel(st, 'yaogu', 'migrationCorridor', month) >= 2 || lawLevel(st, 'honghuang', 'beastPath', month) >= 2)) loss = Math.max(4, Math.round(loss * 0.5));
  const prevState = regionState(reg);
  reg.prosperity = clamp(round(reg.prosperity, 50) - loss, 3, 100);
  reg.dangerDelta = clamp(round(reg.dangerDelta, 0) + Math.max(1, round(cdef.dangerDelta, 1)), 0, 4);
  reg.state = '受灾';
  reg.rebuild = { progress:0, target:100, startedAt:month + 2 + (hash(seedOf(s) + '|rb|' + key) % 4), lastAt:month, by:'' };
  const crisisId = 'cr_' + hash(seedOf(s) + '|' + key).toString(36);
  const actorIds = arr(opts.actorIds).length ? arr(opts.actorIds) : ['world:' + wid];
  const why = String(opts.why || cdef.desc || '');
  reg.lastChange = { at:month, kind:'crisis', what:String(cdef.name || '天灾'), why, who:String(opts.who || '天灾'), actorIds, crisisId };
  pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
  reg.crisis = { id:crisisId, type:String(cdef.id || 'crisis'), name:String(cdef.name || '天灾'), desc:why, at:month, resolvedAt:0, actorIds };
  const fact = pushFact(s, st, 'world.crisis', wid, actorIds, {
    crisisId, worldId:wid, locId, locName:regionLabel(locId), kind:String(cdef.id || 'crisis'), name:String(cdef.name || '天灾'),
    desc:why, severity:Math.max(1, round(cdef.dangerDelta, 1)), cause:String(opts.cause || cdef.id || 'crisis'), actorIds, beforeState:prevState
  }, crisisId);
  let closed = null;
  if(opts.forceClose || unit(seedOf(s), 'close:' + key) < num(cdef.closeChance, 0.3)){
    const edge = pickRouteAt(s, wid, locId, key);
    if(edge){
      const until = month + 6 + (hash(seedOf(s) + '|until|' + key) % 10);
      closed = closeRoute(s, st, edge.id, { at:month, until, reason:String(cdef.name || '天灾'), cause:crisisId, locId, actorIds });
    }
  }
  queueNews(s, st, {
    at:month, worldId:wid, locId, kind:'crisis', title:String(cdef.name || '天灾'),
    desc:why, detail:worldName(wid) + '「' + regionLabel(locId) + '」于第 ' + month + ' 月遭' + (cdef.name || '天灾') + '：' + why + '。' + (closed ? '相关道路封闭。' : ''),
    crisisId, brief:closed ? '商路似乎断了，起因尚未查明' : '当地人正在自救，详情尚未证实'
  });
  return { crisisId, fact, closed, reg };
}
function triggerConflictOutbreak(s, st, wid, at){
  ensureWorldSt(s, st, wid);
  const meta = worldMeta(wid);
  const conf = meta.conflict || {};
  const wdef = worldDef(wid);
  const c = st.worlds[wid].conflict;
  c.stage = '爆发';
  c.lastAt = at;
  let city = null;
  if(wdef){
    const locs = arr(wdef.locations);
    for(let i = 0; i < locs.length; i++){ if(locs[i].type === '仙城'){ city = locs[i]; break; } }
    if(!city) city = locs[0] || null;
  }
  const locId = city ? city.id : '';
  const sides = arr(conf.sides);
  const historyRow = { at, kind:'conflict', what:'矛盾激化', why:conf.desc || '积怨爆发', who:(sides[0] && sides[0].name) || '当地势力' };
  pushCap(c.history, historyRow, CAPS.conflictHistory);
  if(locId){
    const def = { id:'conflict_outbreak', name:'矛盾激化', desc:(conf.name || '地方矛盾') + '终于爆发：' + (conf.desc || ''), prosperityLoss:20, dangerDelta:1, closeChance:0.65 };
    return applyCrisis(s, st, wid, locId, def, at, { forceClose:true, cause:'conflict:' + (conf.id || wid), actorIds:['world:' + wid], who:historyRow.who, why:historyRow.why });
  }
  return null;
}
function resolveConflict(s, st, wid, at, by){
  const ws = ensureWorldSt(s, st, wid);
  const meta = worldMeta(wid);
  const c = ws.conflict;
  if(c.resolvedAt) return null;
  c.resolvedAt = at; c.stage = '和解'; c.lastAt = at; c.tension = Math.min(num(c.tension, 0), 20);
  const row = { at, kind:'conflict-resolved', what:'矛盾和解', why:(meta.conflict || {}).desc || '双方各退一步', who:by === 'player' ? '你与两方' : '当地两方' };
  pushCap(c.history, row, CAPS.conflictHistory);
  const wdef = worldDef(wid);
  let city = null;
  if(wdef){ const locs = arr(wdef.locations); for(let i = 0; i < locs.length; i++){ if(locs[i].type === '仙城'){ city = locs[i]; break; } } if(!city) city = locs[0] || null; }
  if(city){
    const reg = ensureRegion(st, city.id);
    if(reg){
      reg.prosperity = clamp(round(reg.prosperity, 50) + 8, 0, 100);
      reg.lastChange = { at, kind:'rebuilt', what:'地方矛盾和解', why:row.why, who:row.who, actorIds:[by === 'player' ? 'player' : 'world:' + wid] };
      pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
    }
  }
  const fact = pushFact(s, st, 'world.rebuilt', wid, by === 'player' ? ['player'] : ['world:' + wid], {
    worldId:wid, locId:city ? city.id : '', kind:'conflict', conflictId:(meta.conflict || {}).id || wid, outcome:'和解', by:by === 'player' ? 'player' : 'world', rebuiltAt:at
  }, 'conflict:' + wid + ':' + at);
  if(by === 'player'){
    st.stats.conflictsResolved = Math.max(0, round(st.stats.conflictsResolved, 0) + 1);
    pushTrace(s, st, 'conflict', '在' + worldName(wid) + '调停「' + ((meta.conflict || {}).name || '地方矛盾') + '」，两方于第 ' + at + ' 月和解。', wid, city ? city.id : '');
  }
  return fact;
}
function simulateWorldEvent(s, st, wid, at){
  const meta = worldMeta(wid);
  const wdef = worldDef(wid);
  if(!wdef) return false;
  const ws = ensureWorldSt(s, st, wid);
  const month = Math.max(1, round(at, 1));
  const key = wid + ':' + month + ':' + (ws.seq || 0);
  ws.seq = Math.max(0, round(ws.seq, 0) + 1);
  ws.lastAt = month;
  const seed = seedOf(s);
  const conf = ws.conflict;
  let changed = 0;
  if(!conf.resolvedAt){
    const drift = Math.round((unit(seed, 'conf-drift:' + key) - 0.46) * 10);
    conf.tension = clamp(round(conf.tension, 40) + drift, 0, 100);
    conf.lastAt = month;
    if(conf.tension >= 82 && conf.stage !== '爆发'){
      triggerConflictOutbreak(s, st, wid, month);
      changed++;
    } else if(conf.tension <= 18){
      resolveConflict(s, st, wid, month, 'world');
      changed++;
    } else if(conf.stage === '爆发' && conf.tension >= 82){
      conf.stage = '爆发';
    } else {
      conf.stage = conf.tension >= 55 ? '激化' : '平息';
    }
  }
  const loc = pickSimLocation(s, wid, key);
  if(!loc) return changed > 0;
  const rbRows = arr(wdef.locations).map(l => ({ l, r: regionRead(st, l.id) })).filter(x => x.r && x.r.rebuild && x.r.rebuild.progress < 100 && month >= num(x.r.rebuild.startedAt, 0));
  if(rbRows.length && unit(seed, 'rbpick:' + key) < 0.85){
    const pick = rbRows[hash(seed + '|rbpick2|' + key) % rbRows.length];
    const r = ensureRegion(st, pick.l.id);
    if(r && r.rebuild){
      if(r.rebuild.progress <= 0){
        r.rebuild.progress = 12 + (hash(seed + '|rbs|' + key) % 8);
        r.rebuild.lastAt = month;
        if(!r.rebuild.startedAt) r.rebuild.startedAt = month;
        r.state = '重建';
        r.lastChange = { at:month, kind:'rebuild-start', what:'灾后重建', why:'灾情稍缓，当地人搭起棚架修补屋舍', who:'当地人', actorIds:['world:' + wid] };
        pushCap(r.history, r.lastChange, CAPS.regionHistory);
      } else {
        r.rebuild.progress = clamp(round(r.rebuild.progress, 0) + 20 + (hash(seed + '|rbp|' + key) % 15), 0, 100);
        r.rebuild.lastAt = month;
        if(r.rebuild.progress >= 100) completeRebuild(s, st, wid, pick.l.id, month, 'world', ['world:' + wid]);
      }
      return true;
    }
  }
  const reg = ensureRegion(st, loc.id);
  if(!reg) return changed > 0;
  const roll = unit(seed, 'simkind:' + key);
  const stStr = regionState(reg);
  if(roll < 0.34){
    const pool = arr(meta.crises).filter(c => arr(c.locTypes).indexOf(loc.type) >= 0);
    const cdef = pool.length ? pool[hash(seed + '|crpick|' + key) % pool.length] : { id:'calamity', name:'天灾', desc:'一场突如其来的灾祸扫过' + loc.name + '。', prosperityLoss:18, dangerDelta:1, closeChance:0.3 };
    if(stStr === '受灾' || stStr === '废墟'){
      if(month >= num(reg.rebuild && reg.rebuild.startedAt, 0)){
        if(!reg.rebuild) reg.rebuild = { progress:0, target:100, startedAt:month, lastAt:month, by:'' };
        reg.rebuild.progress = Math.max(10, round(reg.rebuild.progress, 0));
        reg.state = '重建';
        reg.lastChange = { at:month, kind:'rebuild-start', what:'灾后重建', why:'灾情稍缓，当地人搭起棚架修补屋舍', who:'当地人', actorIds:['world:' + wid] };
        pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
        changed++;
      }
    } else {
      applyCrisis(s, st, wid, loc.id, cdef, month, { seq:ws.seq });
      changed++;
    }
  } else if(roll < 0.54){
    const delta = 4 + (hash(seed + '|pros|' + key) % 9);
    if(stStr === '受灾' || stStr === '废墟' || stStr === '重建'){
      if(month >= num(reg.rebuild && reg.rebuild.startedAt, 0)){
        if(!reg.rebuild) reg.rebuild = { progress:0, target:100, startedAt:month, lastAt:month, by:'' };
        reg.rebuild.progress = Math.max(10, round(reg.rebuild.progress, 0) + 10);
        reg.state = '重建';
        reg.lastChange = { at:month, kind:'rebuild-start', what:'灾后重建', why:'当地人开始清理废墟、重修屋舍', who:'当地人', actorIds:['world:' + wid] };
        pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
        changed++;
      }
    } else {
      reg.prosperity = clamp(round(reg.prosperity, 50) + delta, 0, 100);
      reg.state = reg.prosperity >= 70 ? '繁荣' : '平稳';
      reg.lastChange = { at:month, kind:'prosperity', what:reg.prosperity >= 70 ? '市面繁荣' : '人烟渐旺', why:hash(seed + '|why|' + key) % 2 ? '商路畅通，外来客商增多' : '风调雨顺，本地收成不错', who:'当地商户与居民', actorIds:['world:' + wid] };
      pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
      changed++;
    }
  } else if(roll < 0.74){
    const edge = pickRouteAt(s, wid, loc.id, key);
    if(edge && !(st.routes && st.routes[edge.id] && st.routes[edge.id].closed)){
      const until = month + 5 + (hash(seed + '|ru|' + key) % 12);
      const reason = hash(seed + '|rr|' + key) % 2 ? '山石塌方，道路受阻' : '商队争道，暂封整修';
      closeRoute(s, st, edge.id, { at:month, until, reason, cause:'roadwork', locId:loc.id, actorIds:['world:' + wid] });
      reg.lastChange = { at:month, kind:'road-closed', what:'封路', why:reason, who:'当地守路人', actorIds:['world:' + wid] };
      pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
      queueNews(s, st, { at:month, worldId:wid, locId:loc.id, kind:'route', title:'封路', routeId:edge.id, brief:'道路暂时不通，据说要修上一阵', detail:worldName(wid) + '「' + regionLabel(loc.id) + '」附近道路封闭：' + reason + '，预计第 ' + until + ' 月恢复。' });
      changed++;
    } else {
      reg.prosperity = clamp(round(reg.prosperity, 50) - 3, 0, 100);
      changed++;
    }
  } else if(roll < 0.88){
    const popDelta = (hash(seed + '|mig|' + key) % 2 ? 1 : -1) * (10 + (hash(seed + '|migc|' + key) % 40));
    reg.pop = Math.max(10, round(reg.pop, 100) + popDelta);
    reg.state = '迁居';
    const why = popDelta > 0 ? (worldName(wid) + '「' + loc.name + '」来了新住户，人气渐旺') : (worldName(wid) + '「' + loc.name + '」有人举家迁走，屋舍空了一片');
    reg.lastChange = { at:month, kind:'migration', what:popDelta > 0 ? '迁入' : '迁出', why, who:popDelta > 0 ? '外地迁来的住户' : '迁往外地的本地住户', actorIds:['world:' + wid] };
    pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
    queueNews(s, st, { at:month, worldId:wid, locId:loc.id, kind:'migration', title:'迁居', brief:popDelta > 0 ? '听说来了不少新住户' : '听说不少人家搬走了', detail:why + '（约 ' + Math.abs(popDelta) + ' 人）。' });
    changed++;
  } else {
    const regs = arr(wdef.locations).map(l => ({ l, r: regionRead(st, l.id) })).filter(x => x.r && x.r.rebuild && x.r.rebuild.progress > 0 && x.r.rebuild.progress < 100);
    if(regs.length){
      const pick = regs[hash(seed + '|rb2|' + key) % regs.length];
      const r = ensureRegion(st, pick.l.id);
      r.rebuild.progress = clamp(round(r.rebuild.progress, 0) + 16 + (hash(seed + '|rbp2|' + key) % 14), 0, 100);
      r.rebuild.lastAt = month;
      if(r.rebuild.progress >= 100) completeRebuild(s, st, wid, pick.l.id, month, 'world', ['world:' + wid]);
      changed++;
    } else {
      reg.prosperity = clamp(round(reg.prosperity, 50) + 2, 0, 100);
      reg.state = reg.prosperity >= 70 ? '繁荣' : '平稳';
      changed++;
    }
  }
  return changed > 0;
}
function tick(s, month){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  const st = ensure(s);
  if(!st) return 0;
  const m = Math.max(1, round(month, nowMonth(s)));
  if(st.lastSimMonth >= m) return 0;
  const prev = st.lastSimMonth;
  const longJump = prev > 0 && (m - prev) > 3;
  const from = prev > 0 ? prev + 1 : m;
  st.lastSimMonth = m;
  let changed = 0;
  worldIds().forEach(wid => {
    const ws = ensureWorldSt(s, st, wid);
    let guard = 0;
    const maxEvents = longJump ? 5 : 3;
    while(guard++ < maxEvents){
      const due = Math.max(ws.nextAt || from, from);
      if(due > m) break;
      if(simulateWorldEvent(s, st, wid, due)) changed++;
      ws.nextAt = due + I.nextInterval(s, wid, due);
    }
    if((ws.nextAt || 0) <= m){
      ws.nextAt = m + I.nextInterval(s, wid, m);
      ws.fastForwarded = Math.max(0, round(ws.fastForwarded, 0) + 1);
    }
  });
  Object.keys(st.routes || {}).forEach(rid => {
    const row = st.routes[rid];
    if(row && row.closed && num(row.until, 0) <= m){
      const fact = reopenRoute(s, st, rid, m, 'world', '封路期满，道路恢复');
      if(fact) changed++;
    }
  });
  changed += deliverNews(s, st, m);
  return changed;
}

Object.assign(I, {
  pushFact, pushTrace, collectNewFacts, recordChange, snapshotBrief, diffBrief, advanceClock,
  regionLabel, worldName, playerWorldNow, newsLag, pickNewsSource, queueNews, deliverNews, pickSimLocation, pickRouteAt,
  closeRoute, reopenRoute, completeRebuild, applyCrisis, triggerConflictOutbreak, resolveConflict, simulateWorldEvent, tick
});
})();
