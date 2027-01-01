/* 05 号线 · 只读视图 view 与候选项 offers */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const { num, round, clamp, arr, obj, stateNow, seedOf, nowMonth, worldIds, worldDef, locDef, findLoc, worldMeta, readSt, regionRead, regionState, lawLevel, anyLawLevel, edgeMap, edgeBaseInfo, nearbyInfos, planRoutes, nodeKey, sameNode, knownNode, knownWorld, adjacentToKnown, regionLabel, worldName, locationTruth, birthInfo, currentWorldNode, buildEdges, checkLaws, isOrdinary, hpRatio, maxHpOf, accessOptionsFor, v10PosOf } = I;

function maskNode(node, known){
  return { worldId:node.worldId, locId:node.locId, name:known ? regionLabel(node.locId) : '未知之地' };
}
function infoSummary(info){
  return {
    id:info.id, name:info.name, kind:info.kind, intra:info.intra, from:info.from, to:info.to, toName:info.toName, toKnown:info.toKnown,
    toType:info.toType, toDanger:info.toDanger, months:info.months, stones:info.stones, risk:info.risk,
    mode:info.mode, access:info.access, accessLabel:info.accessLabel, closed:info.closed, available:info.available,
    reason:info.reason, conditions:info.conditions.slice(), workable:info.workable, requiresEscort:info.requiresEscort, desc:info.desc
  };
}
function reqText(req){
  req = obj(req) || {};
  const parts = [];
  arr(req.lawsAll).forEach(r => { if(r){ const m = worldMeta(r.worldId).lawMechanic || {}; parts.push('需' + worldName(r.worldId) + '「' + (m.name || r.key) + '」' + (r.min || 1) + '级'); } });
  const any = arr(req.lawsAny);
  if(any.length) parts.push('需' + any.map(r => { const m = worldMeta(r.worldId).lawMechanic || {}; return worldName(r.worldId) + '「' + (m.name || r.key) + '」' + (r.min || 1) + '级'; }).join('或'));
  return parts.join('；');
}
function destinations(s, st, node, cap){
  const out = [];
  const seen = {};
  const curW = node ? node.worldId : '';
  worldIds().forEach(wid => {
    const w = worldDef(wid);
    if(!w) return;
    arr(w.locations).forEach(l => {
      const n = { worldId:wid, locId:l.id };
      if(node && sameNode(node, n)) return;
      if(!knownNode(s, n, st)) return;
      const key = nodeKey(n);
      if(seen[key]) return;
      seen[key] = 1;
      out.push({ worldId:wid, locId:l.id, worldName:worldName(wid), locName:l.name, known:true, label:worldName(wid) + '·' + l.name, type:l.type, danger:num(l.danger, 1) });
    });
  });
  if(node){
    nearbyInfos(s, node, { st }).forEach(info => {
      if(!info.to || info.toKnown) return;
      const key = nodeKey(info.to);
      if(seen[key]) return;
      seen[key] = 1;
      out.push({ worldId:info.to.worldId, locId:info.to.locId, worldName:worldName(info.to.worldId), locName:'未知之地', known:false, label:worldName(info.to.worldId) + '·未知之地', type:'迷雾', danger:0 });
    });
  }
  out.sort((a, b) => (a.known === b.known ? (a.worldId === curW ? -1 : b.worldId === curW ? 1 : 0) : (a.known ? -1 : 1)) || String(a.worldId).localeCompare(String(b.worldId)) || String(a.locId).localeCompare(String(b.locId)));
  return out.slice(0, cap || 12);
}
function view(s){
  s = stateNow(s);
  const month = nowMonth(s);
  if(!s){
    return { ok:false, version:I.VERSION, month, layer:'birth', label:'山野', location:{ label:'山野' }, position:null, world:null, region:null, conflict:null, law:null, home:null, anchor:null, journey:null, nearby:[], knownRoutes:[], closures:[], destinations:[], worldsOverview:[], news:[], pendingCount:0, trace:[], stats:{}, birth:{}, legacy:{ mismatch:false }, gates:[], mortalDead:false };
  }
  const st = readSt(s);
  const truth = locationTruth(s);
  const node = currentWorldNode(s, st);
  const wid = node ? node.worldId : '';
  const locId = node ? node.locId : '';
  const meta = wid ? worldMeta(wid) : null;
  const wdef = wid ? worldDef(wid) : null;
  const ws = st && st.worlds && obj(st.worlds[wid]) ? st.worlds[wid] : null;
  const reg = locId ? regionRead(st, locId) : null;
  const lawDef = meta ? (meta.lawMechanic || {}) : null;
  const law = lawDef ? {
    id:lawDef.id || '', name:lawDef.name || '', action:lawDef.action || '', desc:lawDef.desc || '', effectDesc:lawDef.effectDesc || '',
    months:num(lawDef.months, 1), maxLevel:Math.max(1, round(lawDef.maxLevel, 1)), resKey:lawDef.resKey || '', resName:lawDef.resName || '感悟',
    costBag:lawDef.costBag || '', level:wid ? lawLevel(st, wid, lawDef.id, month) : 0, res:ws ? num(ws.lawRes, 0) : 0
  } : null;
  const confDef = meta ? (meta.conflict || {}) : null;
  const conflict = confDef ? {
    id:confDef.id || '', name:confDef.name || '', desc:confDef.desc || '', sides:arr(confDef.sides), actions:arr(confDef.actions).map(a => ({ id:a.id, name:a.name, desc:a.desc, months:a.months, tension:a.tension })),
    tension: ws && ws.conflict ? num(ws.conflict.tension, num(confDef.startTension, 40)) : num(confDef.startTension, 40),
    stage: ws && ws.conflict ? String(ws.conflict.stage || '潜伏') : '潜伏',
    side: ws && ws.conflict ? String(ws.conflict.side || '') : '',
    resolvedAt: ws && ws.conflict ? num(ws.conflict.resolvedAt, 0) : 0,
    history: ws && ws.conflict ? arr(ws.conflict.history).slice(-5) : []
  } : null;
  const nearby = node ? nearbyInfos(s, node, { st }).map(infoSummary) : [];
  const knownRoutes = [];
  buildEdges().filter(e => !e.intra).forEach(e => {
    const aKnown = knownWorld(s, e.from.worldId, st) || knownNode(s, e.from, st);
    const bKnown = knownWorld(s, e.to.worldId, st) || knownNode(s, e.to, st);
    if(!aKnown && !bKnown) return;
    const row = st && st.routes && st.routes[e.id] ? st.routes[e.id] : null;
    const info = edgeBaseInfo(s, st, e, e.from, { includeUnknown:true, ignoreAccess:true, ignoreClosure:true });
    const lawsOk = checkLaws(st, e.req, month);
    knownRoutes.push({
      id:e.id, name:e.name, kind:e.kind, from:e.from, to:e.to, fromName:worldName(e.from.worldId) + '·' + regionLabel(e.from.locId), toName:worldName(e.to.worldId) + '·' + regionLabel(e.to.locId),
      months:info ? info.months : e.months, stones:info ? info.stones : e.stones, risk:info ? info.risk : e.risk,
      closed:!!(row && row.closed), closure:row && row.closed ? { since:row.since, until:row.until, reason:row.reason, progress:num(row.progress, 0), target:num(row.target, 100) } : null,
      lawsOk, reqText:reqText(e.req), available:!!(info && info.available) && lawsOk && !(row && row.closed), reason:!(info && info.available) ? (info && info.reason || '') : (!lawsOk ? lawsOk.reason : ((row && row.closed) ? ('封路至第 ' + row.until + ' 月') : ''))
    });
  });
  const closures = [];
  if(st && obj(st.routes)){
    Object.keys(st.routes).forEach(rid => {
      const row = st.routes[rid];
      if(!row || !row.closed) return;
      const e = edgeMap()[rid];
      if(!e) return;
      if(node && e.from.locId !== node.locId && e.to.locId !== node.locId && row.locId !== node.locId && e.from.worldId !== node.worldId && e.to.worldId !== node.worldId) return;
      closures.push({ routeId:rid, name:e.name, since:row.since, until:row.until, reason:row.reason, progress:num(row.progress, 0), target:num(row.target, 100), locId:row.locId, reopenAt:row.until });
    });
  }
  const journey = st && obj(st.journey) ? {
    id:st.journey.id, status:st.journey.status, from:st.journey.from, to:st.journey.to, target:st.journey.target || st.journey.to,
    idx:st.journey.idx, total:arr(st.journey.legs).length, startedAt:st.journey.startedAt, monthsSpent:st.journey.monthsSpent, stonesSpent:st.journey.stonesSpent,
    turningBack:!!st.journey.turningBack, pref:st.journey.pref,
    legs:arr(st.journey.legs).map(l => ({ edgeId:l.edgeId, name:l.name, kind:l.kind, from:l.from, to:l.to, toName:l.toKnown === false ? '未知之地' : regionLabel(l.to.locId), months:l.months, stones:l.stones, risk:l.risk, mode:l.mode, access:l.access, accessLabel:l.accessLabel })),
    next: st.journey.idx < arr(st.journey.legs).length ? (function(l){ return { edgeId:l.edgeId, name:l.name, from:l.from, to:l.to, toName:l.toKnown === false ? '未知之地' : regionLabel(l.to.locId), months:l.months, stones:l.stones, risk:l.risk, mode:l.mode, access:l.access, accessLabel:l.accessLabel }; })(st.journey.legs[st.journey.idx]) : null
  } : null;
  const worldsOverview = worldIds().map(id => {
    const w = worldDef(id) || {};
    const m = worldMeta(id);
    const e = s.v10Explore && s.v10Explore.worlds && obj(s.v10Explore.worlds[id]) ? s.v10Explore.worlds[id] : null;
    const disc = e && obj(e.discovered) ? Object.keys(e.discovered).length : 0;
    const wst = st && st.worlds && obj(st.worlds[id]) ? st.worlds[id] : null;
    const mech = m.lawMechanic || {};
    const closed = st && obj(st.routes) ? Object.keys(st.routes).filter(rid => { const row = st.routes[rid]; if(!row || !row.closed) return false; const ed = edgeMap()[rid]; return ed && (ed.from.worldId === id || ed.to.worldId === id); }).length : 0;
    return {
      id, name:w.name || id, glyph:w.glyph || '', law:w.law || '', danger:num(w.danger, 1), known:knownWorld(s, id, st),
      discovered:disc, total:arr(w.locations).length, visited:!!(e && num(e.visits, 0) > 0),
      lawName:mech.name || '', lawLevel:lawLevel(st, id, mech.id, month),
      conflictName:(m.conflict || {}).name || '', conflictStage:wst && wst.conflict ? wst.conflict.stage : '潜伏',
      conflictTension:wst && wst.conflict ? num(wst.conflict.tension, 0) : num((m.conflict || {}).startTension, 40), closedRoutes:closed
    };
  });
  const news = arr(st && st.news).slice(-12).reverse().map(n => ({
    id:n.id, at:n.at, arriveAt:n.arriveAt, arrivedAt:n.arrivedAt || n.arriveAt, worldId:n.worldId, locId:n.locId, worldName:worldName(n.worldId), locName:regionLabel(n.locId),
    source:n.source, reliability:num(n.reliability, 0.6), kind:n.kind, title:n.title, text:n.truthRevealed && n.detail ? n.detail : n.text,
    detail:n.detail, truthRevealed:!!n.truthRevealed, partial:!!n.partial
  }));
  const pendingNews = arr(st && st.pendingNews);
  const trace = arr(st && st.trace).slice(-12).reverse().map(t => ({ at:t.at, kind:t.kind, text:t.text, worldId:t.worldId, locId:t.locId }));
  const gates = [];
  [['qingming','qm_city'], ['yaogu','yg_city'], ['wudao','wd_city']].forEach(pair => {
    if(locDef(pair[0], pair[1])) gates.push({ worldId:pair[0], locId:pair[1], worldName:worldName(pair[0]), locName:regionLabel(pair[1]), months:1 });
  });
  const birth = birthInfo(s);
  return {
    ok:true, version:I.VERSION, month, mortalDead:!!s.mortalDead,
    player:{ stones:num(s.stones, 0), hp:num(s.hp, 100), maxHp:maxHpOf(s), heartDemon:num(s.heartDemon, 0), realm:num(s.realm, 0), ageMonths:num(s.ageMonths, 0) },
    layer:truth.layer, label:truth.label, location:truth, position:node ? { worldId:node.worldId, locId:node.locId } : { layer:truth.layer, v3LocId:truth.v3LocId },
    world: node && wdef ? { id:wid, name:wdef.name || wid, glyph:wdef.glyph || '', law:wdef.law || '', rule:wdef.rule || '', ruleDesc:wdef.ruleDesc || '', danger:num(wdef.danger, 1), importance:num(meta.importance, 3), regionName:meta.regionName || '', timeCost:num(wdef.timeCost, 1), moveHp:num(wdef.moveHp, 0), heartPerMove:num(wdef.heartPerMove, 0), livelihoods:arr(meta.livelihoods).map(l => ({ id:l.id, name:l.name, desc:l.desc, months:l.months, stones:l.stones, res:l.res, resQty:l.resQty, whereTypes:arr(l.whereTypes) })), newsSources:arr(meta.newsSources) } : null,
    region: reg ? { locId, name:regionLabel(locId), state:regionState(reg), prosperity:num(reg.prosperity, 50), dangerDelta:num(reg.dangerDelta, 0), pop:num(reg.pop, 0), visits:num(reg.visits, 0), lastVisitAt:num(reg.lastVisitAt, 0), seenAt:num(reg.seenAt, 0), rebuiltAt:num(reg.rebuiltAt, 0), rebuiltBy:String(reg.rebuiltBy || ''), rebuiltCount:num(reg.rebuiltCount, 0), lastChange:reg.lastChange || null, rebuild:reg.rebuild ? Object.assign({}, reg.rebuild) : null, closure:reg.closure ? Object.assign({}, reg.closure) : null, crisis:reg.crisis ? Object.assign({}, reg.crisis) : null, migration:reg.migration ? Object.assign({}, reg.migration) : null, history:arr(reg.history).slice(-8) } : null,
    conflict, law,
    home: st && obj(st.home) ? { worldId:st.home.worldId, locId:st.home.locId, name:st.home.name || regionLabel(st.home.locId), at:num(st.home.at, 0), here:!!(node && sameNode(node, st.home)) } : null,
    anchor: (function(){ const e = s.v10Explore && obj(s.v10Explore.flags) ? s.v10Explore.flags.returnAnchor : null; return obj(e) ? { worldId:e.worldId, locId:e.locId } : null; })(),
    journey,
    nearby, knownRoutes, closures, destinations:destinations(s, st, node, 12),
    worldsOverview, news, pendingCount:pendingNews.length,
    pendingSoon: pendingNews.slice().sort((a, b) => num(a.arriveAt, 0) - num(b.arriveAt, 0)).slice(0, 3).map(n => ({ id:n.id, arriveAt:n.arriveAt, source:n.source, worldName:worldName(n.worldId) })),
    trace, stats: st && obj(st.stats) ? Object.assign({}, st.stats) : {},
    birth, legacy:{ v3LocId:truth.v3LocId, v3Name:truth.v3Name, label:truth.label, mismatch:!!truth.mismatch, birthRegionName:truth.birthRegionName },
    gates, lastRevisit: st && obj(st.lastRevisit) && st.lastRevisit.locId === locId ? Object.assign({}, st.lastRevisit, { entries:arr(st.lastRevisit.entries) }) : null,
    lastJourney: st && obj(st.lastJourney) ? Object.assign({}, st.lastJourney) : null
  };
}

/* ---------- 候选项（只读） ---------- */
function mkChoice(id, label, months, costs, requires, note){
  return { id:String(id), label:String(label), months:Math.max(0, round(months, 1)), costs:arr(costs).map(String), requires:String(requires || ''), locked:!!requires, note:String(note || '') };
}
function costText(months, stones, risk, extra){
  const parts = [];
  if(months) parts.push(months + ' 月');
  if(stones) parts.push(stones + ' 灵石');
  if(risk) parts.push('风险 ' + risk);
  if(extra) parts.push(extra);
  return parts.join(' · ');
}
function emergencyAllowed(s, st, node){
  if(!node) return false;
  const reg = regionRead(st, node.locId);
  const badRegion = reg && ['受灾','重建','废墟'].indexOf(regionState(reg)) >= 0;
  const closedHere = st && obj(st.routes) ? Object.keys(st.routes).some(rid => {
    const row = st.routes[rid];
    if(!row || !row.closed) return false;
    const e = edgeMap()[rid];
    return e && (e.from.locId === node.locId || e.to.locId === node.locId || row.locId === node.locId);
  }) : false;
  const ratio = hpRatio(s);
  return ratio < 0.35 || (ratio < 0.5 && (badRegion || num(s.stones, 0) < 2)) || !!(st && st.journey && st.journey.interrupted) || (closedHere && num(s.stones, 0) < 2 && ratio < 0.7);
}
function offers(s){
  s = stateNow(s);
  if(!s || !s.created || s.mortalDead) return [];
  const st = readSt(s);
  const month = nowMonth(s);
  const truth = locationTruth(s);
  const node = currentWorldNode(s, st);
  const out = [];
  if(!node){
    const choices = [];
    [['qingming','qm_city'], ['yaogu','yg_city'], ['wudao','wd_city']].forEach(pair => {
      if(!locDef(pair[0], pair[1])) return;
      choices.push(mkChoice('enter:' + pair[0] + ':' + pair[1], '启程往' + worldName(pair[0]) + '·' + regionLabel(pair[1]) + '（1 月，不花灵石）', 1, [], '', '自凡尘启程，踏入诸天界域'));
    });
    out.push({ id:'worlds.depart', domain:'worlds', title:'启程入界', where:truth.label, actorIds:['player'], choices });
    return out;
  }
  const wid = node.worldId, locId = node.locId;
  const meta = worldMeta(wid);
  const loc = locDef(wid, locId) || {};
  const ws = st && st.worlds && obj(st.worlds[wid]) ? st.worlds[wid] : null;
  const reg = regionRead(st, locId);
  const regState = regionState(reg);
  const mech = meta.lawMechanic || {};
  const monthKey = String(month);

  /* 安顿 */
  const placeChoices = [];
  const atHome = !!(st && obj(st.home) && sameNode(st.home, node));
  if(!atHome) placeChoices.push(mkChoice('settle', '在此落脚安家（1 月）', 1, [], st && st.home ? '' : '', '此后在此休整不花灵石，本地做工更稳'));
  if(st && obj(st.home) && !atHome) placeChoices.push(mkChoice('moveHome', '把家搬到这里（1 月）', 1, [], '', '旧家：' + regionLabel(st.home.locId)));
  const e = s.v10Explore;
  const ews = e && e.worlds && e.worlds[wid] ? e.worlds[wid] : null;
  const restDone = (st && I.alreadyDone(st, 'rest:' + locId + ':' + month)) || (ews && num(ews.restAt, 0) >= month);
  const restCost = atHome ? 0 : 2;
  placeChoices.push(mkChoice('rest', '在' + (atHome ? '自家' : '客栈') + '休整 1 月（气血 +' + (atHome ? '30%' : '22%') + '，心魔 -4' + (restCost ? '，灵石 -2' : '，不花灵石') + '）', 1, restCost ? [restCost + ' 灵石'] : [], restDone ? '本月已休整过' : (num(s.stones, 0) < restCost ? '灵石不足（需 ' + restCost + '）' : ''), ''));
  const freeDone = st && I.alreadyDone(st, 'restFree:' + locId + ':' + month);
  placeChoices.push(mkChoice('restFree', '帮工换宿歇 1 月（气血 +10%，心魔 -2，不花灵石）', 1, [], freeDone ? '本月已借宿过' : '', '零灵石也能歇脚'));
  if(hpRatio(s) < 0.6) placeChoices.push(mkChoice('recover', '重伤将养 2 月（气血 +40%，心魔 -5）', 2, [], '', '需气血低于六成'));
  out.push({ id:'worlds.place', domain:'worlds', title:'落脚与安顿', where:regionLabel(locId), actorIds:['player'], choices:placeChoices });

  /* 差事 */
  const workChoices = [];
  arr(meta.livelihoods).forEach(liv => {
    if(arr(liv.whereTypes).length && arr(liv.whereTypes).indexOf(loc.type) < 0) return;
    const done = st && I.alreadyDone(st, 'work:' + liv.id + ':' + month);
    workChoices.push(mkChoice('work:' + liv.id, '做工：' + liv.name + '（1 月，灵石 +' + liv.stones + ' 起，' + (liv.res || '材料') + ' +' + (liv.resQty || 0) + '，' + (mech.resName || '感悟') + ' +1）', 1, [], done ? '这门差事本月已做过' : '', liv.desc || ''));
  });
  if(workChoices.length) out.push({ id:'worlds.work', domain:'worlds', title:'做工谋生', where:regionLabel(locId), actorIds:['player'], choices:workChoices });

  /* 消息 */
  const newsChoices = [];
  const localDone = st && I.alreadyDone(st, 'news:local:' + locId + ':' + month);
  newsChoices.push(mkChoice('local', '向当地人打听消息（1 月，免费，核实本地传闻）', 1, [], localDone ? '本月已在当地打听过' : '', '可听本地近况并探明相邻一处迷雾'));
  const hubs = ['仙城','黑市','古渡','观星台','信号塔','佛塔','帝台','时空裂隙','潮眼','镜湖'];
  if(hubs.indexOf(loc.type) >= 0){
    const remoteDone = st && I.alreadyDone(st, 'news:remote:' + locId + ':' + month);
    newsChoices.push(mkChoice('remote', '在驿馆听远方消息（1 月，2 灵石，得 2 条异界传闻）', 1, [2 + ' 灵石'], remoteDone ? '本月已听过远方消息' : (num(s.stones, 0) < 2 ? '灵石不足（需 2）' : ''), '来源与可信度各异，详情需到当地核实'));
  }
  out.push({ id:'worlds.news', domain:'worlds', title:'消息与见闻', where:regionLabel(locId), actorIds:['player'], choices:newsChoices });

  /* 重建 */
  const closedHere = st && obj(st.routes) ? Object.keys(st.routes).filter(rid => {
    const row = st.routes[rid];
    if(!row || !row.closed) return false;
    const ed = edgeMap()[rid];
    return ed && (ed.from.locId === locId || ed.to.locId === locId || row.locId === locId);
  }) : [];
  const hasCrisis = regState === '受灾' || regState === '重建' || regState === '废墟' || !!(reg && reg.rebuild);
  if(hasCrisis || closedHere.length){
    const rbChoices = [];
    const rbDone = st && I.alreadyDone(st, 'rebuild:help:' + locId + ':' + month);
    const rbFundDone = st && I.alreadyDone(st, 'rebuild:fund:' + locId + ':' + month);
    rbChoices.push(mkChoice('help', '参与重建 1 月（免费，进度 +25% 以上）', 1, [], rbDone ? '本月已出过力' : '', '重建完成后当地恢复平稳、危险下降、封路重开'));
    rbChoices.push(mkChoice('fund', '出 10 灵石助建（1 月，进度 +35%）', 1, ['10 灵石'], rbFundDone ? '本月已助建过' : (num(s.stones, 0) < 10 ? '灵石不足（需 10）' : ''), ''));
    if(closedHere.length){
      const ed = edgeMap()[closedHere[0]] || {};
      const rDone = st && I.alreadyDone(st, 'reopen:' + closedHere[0] + ':' + month);
      rbChoices.push(mkChoice('reopen', '修通「' + (ed.name || closedHere[0]) + '」（1 月，修复进度 +32%）', 1, [], rDone ? '本月已修过这条路' : '', '修满 100% 立即恢复通行'));
    }
    out.push({ id:'worlds.rebuild', domain:'worlds', title:'灾后重建与修路', where:regionLabel(locId), actorIds:['player'], choices:rbChoices });
  }

  /* 遗迹 */
  const ruinTypes = ['远古战场','禁地','深渊','隐藏洞府','宗门遗址','灵脉'];
  if(ruinTypes.indexOf(loc.type) >= 0){
    const ruinChoices = [];
    const rDone = !!(ews && ews.discovered && ews.discovered[locId] && num(ews.discovered[locId].lastExploreAt, 0) >= month);
    ruinChoices.push(mkChoice('safe', '稳健探索遗迹（1 月，委托探索结算）', 1, [], rDone ? '此处本月已探索过' : '', '风险较低，收获较稳'));
    ruinChoices.push(mkChoice('bold', '冒险深入遗迹（1 月，委托探索结算，风险更高）', 1, [], rDone ? '此处本月已探索过' : (hpRatio(s) < 0.3 ? '气血不足三成，冒险深入太凶险' : ''), '需气血不低于三成'));
    out.push({ id:'worlds.ruin', domain:'worlds', title:'遗迹探索', where:regionLabel(locId), actorIds:['player'], choices:ruinChoices });
  }

  /* 法则 */
  if(mech.id){
    const lv = lawLevel(st, wid, mech.id, month);
    const maxLv = Math.max(1, round(mech.maxLevel, 1));
    const lawChoices = [];
    if(lv < maxLv){
      const bagKey = mech.costBag || '';
      const hasRes = ws && num(ws.lawRes, 0) >= 1;
      const hasBag = bagKey && num(s.bag && s.bag[bagKey], 0) >= 1;
      lawChoices.push(mkChoice('law:' + mech.id, '修行法则「' + mech.name + '」至 ' + (lv + 1) + ' 级（' + Math.max(1, round(mech.months, 1)) + ' 月，耗 1 ' + (mech.resName || '感悟') + '）', Math.max(1, round(mech.months, 1)), [], (!hasRes && !hasBag) ? ('需 1 点' + (mech.resName || '感悟') + '（本地做工可得）' + (bagKey ? '或 1 份' + bagKey : '')) : '', mech.effectDesc || mech.desc || ''));
    }
    out.push({ id:'worlds.law', domain:'worlds', title:'此界法则 · ' + (mech.name || ''), where:worldName(wid), actorIds:['player'], choices:lawChoices });
  }

  /* 地方矛盾 */
  const confDef = meta.conflict || {};
  const cst = ws && ws.conflict ? ws.conflict : null;
  if(confDef.id && !(cst && cst.resolvedAt)){
    const tension = cst ? num(cst.tension, confDef.startTension) : num(confDef.startTension, 40);
    const confChoices = [];
    const confStage = cst ? String(cst.stage || '潜伏') : '潜伏';
    arr(confDef.actions).forEach(action => {
      let req = '';
      if(action.id === 'mediate' && tension <= 20) req = '两方已经消气，不必再调停';
      if(confStage === '爆发' && action.id !== 'mediate') req = '矛盾已爆发，偏袒只会火上浇油；可先调停';
      confChoices.push(mkChoice(action.id, action.name + '（' + Math.max(1, round(action.months, 1)) + ' 月，张力 ' + (action.tension > 0 ? '+' : '') + action.tension + '）', action.months, [], req, action.desc || ''));
    });
    out.push({ id:'worlds.conflict', domain:'worlds', title:'地方矛盾 · ' + (confDef.name || ''), where:regionLabel(locId), actorIds:['player'], choices:confChoices });
  }

  /* 路线与行程 */
  const routeChoices = [];
  const journey = st && obj(st.journey) ? st.journey : null;
  if(journey){
    const next = journey.idx < arr(journey.legs).length ? journey.legs[journey.idx] : null;
    if(next){
      routeChoices.push(mkChoice('continue', '继续下一段：' + next.name + ' → ' + (next.toKnown === false ? '未知之地' : regionLabel(next.to.locId)) + '（' + next.months + ' 月' + (next.stones ? '，' + next.stones + ' 灵石' : '') + '，风险 ' + next.risk + '）', next.months, next.stones ? [next.stones + ' 灵石'] : [], '', next.accessLabel || ''));
      if(journey.status !== 'stopped') routeChoices.push(mkChoice('stop', '在「' + regionLabel(locId) + '」停下行程（不耗时，可先做工休整）', 0, [], '', '行程会保留，可随时继续'));
    }
    const target = normNode2(journey.target || journey.to);
    if(target && !sameNode(node, target)){
      const plans = planRoutes(s, node, target, { st, maxPlans:2 });
      plans.forEach(plan => {
        routeChoices.push(mkChoice('reroute:' + target.worldId + ':' + target.locId + ':' + plan.pref, '改道往「' + regionLabel(target.locId) + '」· ' + plan.pref + '（' + plan.legsCount + ' 段 · ' + costText(plan.months, plan.stones, plan.risk) + '）', plan.months, plan.stones ? [plan.stones + ' 灵石'] : [], plan.conditions.join('；'), plan.legs.map(l => l.name).join(' → ')));
      });
    }
    routeChoices.push(mkChoice('turnback', '折返行程起点「' + regionLabel(journey.from.locId) + '」', 1, [], '', '按最快可行路线往回走'));
    routeChoices.push(mkChoice('abort', '中止行程，留在「' + regionLabel(locId) + '」', 0, [], '', '行程取消，不退已花路资'));
  } else {
    const nearby = nearbyInfos(s, node, { st });
    nearby.forEach(info => {
      if(info.closed){
        return;
      }
      const routeLabel = info.intra ? ('前往「' + info.toName + '」') : ('经「' + info.name + '」前往「' + info.toName + '」');
      const highRisk = info.intra && info.toDanger >= 4 && isOrdinary(s);
      if(highRisk){
        const edge = edgeMap()[info.id];
        const acc = accessOptionsFor(s, st, wid, locDef(wid, locId), {});
        const opts = acc.options && acc.options.length ? acc.options : [];
        let added = 0;
        opts.forEach(opt => {
          const oi = edgeBaseInfo(s, st, edge, node, { accessMode:opt.mode, includeUnknown:true });
          if(!oi) return;
          routeChoices.push(mkChoice('travel:' + info.id + ':' + opt.mode, routeLabel + ' · ' + opt.label + '（' + costText(oi.months, oi.stones, oi.risk) + '）', oi.months, oi.stones ? [oi.stones + ' 灵石'] : [], oi.available ? '' : (oi.reason || '条件不足'), opt.desc || '高危之地需特殊通行方式'));
          added++;
        });
        if(!added) routeChoices.push(mkChoice('travel:' + info.id + ':pay', routeLabel + '（条件不足）', info.months, [], info.reason || '气血太低，无法通行', ''));
      } else if(info.requiresEscort){
        const wi = edgeBaseInfo(s, st, edgeMap()[info.id], node, { mode:'work', includeUnknown:true });
        const wiOk = !!(wi && wi.available);
        routeChoices.push(mkChoice('travel:' + info.id + ':work', routeLabel + ' · 随队帮工（' + costText(wi ? wi.months : info.months, 0, wi ? wi.risk : info.risk) + '）', wi ? wi.months : info.months, [], wiOk ? '' : ((wi && wi.reason) || info.reason || '条件不足'), info.desc || '随队帮工抵路资'));
      } else {
        const pi = edgeBaseInfo(s, st, edgeMap()[info.id], node, { mode:'pay', includeUnknown:true });
        const pm = pi || info;
        routeChoices.push(mkChoice('travel:' + info.id + ':pay', routeLabel + '（' + costText(pm.months, pm.stones, pm.risk, pm.kind) + '）', pm.months, pm.stones ? [pm.stones + ' 灵石'] : [], pm.available ? '' : (pm.reason || '条件不足'), info.desc || ''));
        if(info.workable){
          const wi = edgeBaseInfo(s, st, edgeMap()[info.id], node, { mode:'work', includeUnknown:true });
          const wm = wi ? wi.months : info.months + 2;
          routeChoices.push(mkChoice('travel:' + info.id + ':work', routeLabel + ' · 随队帮工（' + costText(wm, 0, wi ? wi.risk : info.risk) + '）', wm, [], (wi && !wi.available) ? (wi.reason || '条件不足') : '', '多走 2 月，不花灵石'));
        }
      }
    });
    const dests = destinations(s, st, node, 8);
    dests.forEach(d => {
      const target = { worldId:d.worldId, locId:d.locId };
      const plans = planRoutes(s, node, target, { st, maxPlans:2 });
      if(!plans.length) return;
      plans.forEach(plan => {
        routeChoices.push(mkChoice('journey:' + target.worldId + ':' + target.locId + ':' + plan.pref, '启程往「' + d.label + '」· ' + plan.pref + '（' + plan.legsCount + ' 段 · ' + costText(plan.months, plan.stones, plan.risk) + '）', plan.months, plan.stones ? [plan.stones + ' 灵石'] : [], plan.conditions.join('；'), plan.legs.map(l => l.name).join(' → ')));
      });
    });
  }
  const anyClosed = st && obj(st.routes) ? Object.keys(st.routes).some(rid => st.routes[rid] && st.routes[rid].closed) : false;
  if(anyClosed || journey) routeChoices.push(mkChoice('wait', '就地等待 1 月（留意封路重开与消息）', 1, [], '', '封路到期会自动恢复'));
  if(routeChoices.length) out.push({ id:'worlds.route', domain:'worlds', title:'行旅与路线', where:regionLabel(locId), actorIds:['player'], choices:routeChoices });

  /* 求生 */
  const surviveChoices = [];
  if(hpRatio(s) < 0.5){
    const hsDone = st && I.alreadyDone(st, 'healSlow:' + locId + ':' + month);
    surviveChoices.push(mkChoice('healSlow', '边帮工边养伤 2 月（气血 +35%，心魔 -3，不花灵石）', 2, [], hsDone ? '正在养伤，稍后再看' : '', '重伤时的稳妥求生法'));
  }
  const emAllowed = emergencyAllowed(s, st, node);
  if(emAllowed){
    const target = st && obj(st.home) && st.home.worldId === wid ? st.home : null;
    surviveChoices.push(mkChoice('emergencyReturn', '请人护送脱困回' + (target ? '家「' + regionLabel(target.locId) + '」' : '本界仙城') + '（2 月，免费）', 2, [], '', '重伤、受困或路断缺资时的脱身路径'));
  } else if(hpRatio(s) < 0.7) {
    surviveChoices.push(mkChoice('emergencyReturn', '请人护送脱困（条件不足）', 2, [], '需重伤（气血低于 35%）、受困或路断缺资时才可求助', ''));
  }
  if(surviveChoices.length) out.push({ id:'worlds.survive', domain:'worlds', title:'求生与脱困', where:regionLabel(locId), actorIds:['player'], choices:surviveChoices });

  return out;
}
function normNode2(n){
  if(!n) return null;
  return { worldId:String(n.worldId || ''), locId:String(n.locId || '') };
}

Object.assign(I, { view, offers, reqText, destinations, emergencyAllowed, costText });
})();
