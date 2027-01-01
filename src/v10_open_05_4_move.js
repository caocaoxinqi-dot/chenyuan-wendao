/* 05 号线 · 位置真值到达、返回、锚点与逐段行旅 */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const { num, round, clamp, arr, obj, stateNow, seedOf, nowMonth, hash, unit, worldDef, locDef, worldMeta, ensure, ensureWorldSt, ensureRegion, regionRead, regionState, readSt, lawLevel, anyLawLevel, edgeMap, edgeBaseInfo, planRoutes, normNode, nodeObj, nodeKey, sameNode, knownNode, adjacentToKnown, pushFact, pushTrace, regionLabel, worldName, CAPS, trimKeys, v10PosOf, locationTruth, fail } = I;

function ensureExploreState(s){
  const E = I.exploreApi();
  if(!E || typeof E.ensure !== 'function') return null;
  return E.ensure(s);
}
function ensureExploreWorld(s, wid, locId, source){
  const E = I.exploreApi();
  if(!E || typeof E.ensure !== 'function') return null;
  const e = E.ensure(s);
  if(!e) return null;
  if(!obj(e.worlds)) e.worlds = {};
  if(!obj(e.worlds[wid])) e.worlds[wid] = { discovered:{}, portals:[], current:'', mods:{}, locMods:{}, changes:[], log:[], visits:0, lastAt:0 };
  const ws = e.worlds[wid];
  if(!obj(ws.discovered)) ws.discovered = {};
  if(!ws.discovered[locId] && typeof E.discoverLocation === 'function'){
    try { E.discoverLocation(s, wid, locId, source || '行旅'); } catch(_){ void 0; }
  }
  if(!ws.discovered[locId]) ws.discovered[locId] = { at:nowMonth(s), visited:false, explored:false, cleared:false, scouted:true, visits:0, lastExploreAt:0, source:source || '行旅' };
  if(!obj(e.flags)) e.flags = {};
  if(!obj(e.stats)) e.stats = {};
  return { e, ws };
}
function currentWorldNode(s, st){
  st = st || readSt(s);
  if(st && obj(st.pos) && st.pos.layer === 'worlds' && locDef(st.pos.worldId, st.pos.locId)) return { worldId:st.pos.worldId, locId:st.pos.locId };
  return v10PosOf(s);
}
function recordArrival(s, st, info){
  const month = nowMonth(s);
  const wid = info.worldId, locId = info.locId;
  if(!locDef(wid, locId)) return null;
  const prevPos = st.pos && st.pos.layer === 'worlds' ? { worldId:st.pos.worldId, locId:st.pos.locId } : (info.from || null);
  st.pos = { layer:'worlds', worldId:wid, locId, at:month, source:String(info.via || 'travel') };
  const reg = ensureRegion(st, locId);
  let entries = [];
  if(reg){
    const beforeSeen = num(reg.seenAt, 0);
    entries = arr(reg.history).filter(h => num(h.at, 0) > beforeSeen).slice(-5);
    reg.visits = Math.max(0, round(reg.visits, 0) + 1);
    reg.lastVisitAt = month;
    reg.seenAt = month;
  }
  st.lastRevisit = { locId, worldId:wid, at:month, entries };
  if(Array.isArray(st.news)){
    st.news.forEach(n => { if(n && !n.truthRevealed && n.worldId === wid && n.locId === locId) n.truthRevealed = true; });
  }
  const from = info.from || prevPos || null;
  const via = String(info.via || 'travel');
  const idKey = wid + ':' + locId + ':' + month + ':' + via + ':' + (info.journeyId || (from ? from.worldId + '.' + from.locId : 'start'));
  const fact = pushFact(s, st, 'world.arrived', wid, ['player'], {
    worldId:wid, locId, locName:regionLabel(locId), via, from:from ? nodeObj(from) : null,
    journeyId:String(info.journeyId || ''), months:Math.max(0, round(info.months, 0)), layer:'worlds'
  }, idKey);
  return { fact, revisit:entries };
}
function onExploreMove(s, payload){
  s = stateNow(s); if(!s) return null;
  const p = obj(payload) || {};
  if(!p.worldId || !p.locId || !locDef(p.worldId, p.locId)) return null;
  const st = ensure(s);
  const from = p.from || null;
  const res = recordArrival(s, st, { worldId:p.worldId, locId:p.locId, via:p.via || 'move', from, journeyId:p.journeyId || '', months:0 });
  if(p.via === 'enterWorld' || p.via === 'travelTo' || p.via === 'teleportTo') st.stats.travels = Math.max(0, round(st.stats.travels, 0) + 1);
  return res;
}
function onReturn(s, payload){
  s = stateNow(s); if(!s) return null;
  const p = obj(payload) || {};
  const vp = v10PosOf(s);
  if(!vp) return null;
  const st = ensure(s);
  const res = recordArrival(s, st, { worldId:vp.worldId, locId:vp.locId, via:p.via || 'return', from:null, journeyId:p.journeyId || '', months:0 });
  if(res && p.via){
    const label = p.via === 'dungeon-return' ? '从副本归来' : (p.via === 'escape-return' ? '从险地脱身' : (p.via === 'secret-return' ? '从秘境归来' : '返回落脚处'));
    pushTrace(s, st, 'return', label + '，回到「' + regionLabel(vp.locId) + '」。', vp.worldId, vp.locId);
  }
  return res;
}
function validatePosition(s){
  s = stateNow(s);
  const e = s && obj(s.v10Explore) ? s.v10Explore : null;
  if(!e) return { valid:false, reason:'尚未踏入诸天', canRestore:false };
  const wid = e.currentWorldId;
  const ws = e.worlds && obj(e.worlds[wid]) ? e.worlds[wid] : null;
  const locId = ws ? ws.current : '';
  if(locDef(wid, locId) && ws.discovered && obj(ws.discovered[locId])) return { valid:true, worldId:wid, locId };
  const anchor = obj(e.flags && e.flags.returnAnchor);
  if(anchor && locDef(anchor.worldId, anchor.locId) && e.worlds && obj(e.worlds[anchor.worldId]) && obj(e.worlds[anchor.worldId].discovered && e.worlds[anchor.worldId].discovered[anchor.locId])){
    return { valid:false, reason:'当前位置失效', canRestore:true, anchor:{ worldId:anchor.worldId, locId:anchor.locId } };
  }
  return { valid:false, reason:'当前位置失效', canRestore:false };
}
function repairPosition(s){
  s = stateNow(s);
  if(!s) return { ok:false, reason:'没有存档' };
  const vp = validatePosition(s);
  if(vp.valid) return { ok:true, moved:false, worldId:vp.worldId, locId:vp.locId };
  if(vp.canRestore && vp.anchor){
    const e = ensureExploreState(s);
    const ws = e && e.worlds && e.worlds[vp.anchor.worldId] ? e.worlds[vp.anchor.worldId] : null;
    if(ws && ws.discovered && ws.discovered[vp.anchor.locId]){
      e.currentWorldId = vp.anchor.worldId;
      ws.current = vp.anchor.locId;
      e.flags.returnAnchor = null;
      const st = ensure(s);
      const res = recordArrival(s, st, { worldId:vp.anchor.worldId, locId:vp.anchor.locId, via:'position-repair', from:null, months:0 });
      return { ok:true, moved:true, worldId:vp.anchor.worldId, locId:vp.anchor.locId, fact:res ? res.fact : null };
    }
  }
  return { ok:false, reason:vp.reason || '位置无法恢复' };
}

/* ---------- 玩家状态小工具（只写本域允许的字段） ---------- */
function setStones(s, delta){ s.stones = Math.max(0, round(num(s.stones, 0) + round(delta, 0))); return s.stones; }
function addBag(s, key, n){
  n = round(n, 0);
  if(!n || !key) return;
  if(!obj(s.bag)) s.bag = {};
  s.bag[key] = Math.max(0, round(num(s.bag[key], 0) + n));
  if(s.bag[key] <= 0) delete s.bag[key];
}
function applyHp(s, delta){
  const before = num(s.hp, 100);
  s.hp = Math.max(1, Math.min(I.maxHpOf(s), round(before + delta, 0)));
  return s.hp - before;
}
function applyHeart(s, delta){
  const before = num(s.heartDemon, 0);
  s.heartDemon = clamp(round(before + delta, 0), 0, 100);
  return s.heartDemon - before;
}
function ensureClockDone(st, key, month){
  if(!obj(st.done)) st.done = {};
  if(st.done[key]) return false;
  st.done[key] = month;
  trimKeys(st.done, CAPS.keys);
  return true;
}
function alreadyDone(st, key){ return !!(st && obj(st.done) && st.done[key]); }

function applyTravelHazards(s, st, leg){
  const wid = leg.to.worldId;
  const wdef = worldDef(wid) || {};
  const month = nowMonth(s);
  const toLoc = locDef(wid, leg.to.locId);
  let hpBase = num(wdef.moveHp, 0) + ((toLoc && toLoc.danger >= 4) ? 1 : 0);
  if(wid === 'qingming') hpBase -= lawLevel(st, 'qingming', 'swordTemper', month);
  if(wid === 'huangquan') hpBase -= lawLevel(st, 'huangquan', 'ferryPact', month);
  if(wid === 'taichu') hpBase -= lawLevel(st, 'taichu', 'decreeRead', month);
  if(wid === 'jiashi' && lawLevel(st, 'jiashi', 'credential', month) >= 1) hpBase = 0;
  if(wid === 'honghuang') hpBase -= lawLevel(st, 'honghuang', 'beastPath', month);
  if(wid === 'wudao') hpBase -= lawLevel(st, 'wudao', 'wuRank', month);
  if(wid === 'haiyang') hpBase -= lawLevel(st, 'haiyang', 'tideRoute', month);
  hpBase = Math.max(0, hpBase);
  const extra = (leg.mode === 'force' || leg.access === 'force') ? 2 : 0;
  let hpLoss = round((hpBase + extra) * (1 - I.dangerReduceOf(s)), 0);
  if(leg.risk >= 4 && (hpBase + extra) > 0 && hpLoss < 1) hpLoss = 1;
  if(leg.months >= 3 && hpLoss > 0) hpLoss += 1;
  let heartBase = num(wdef.heartPerMove, 0) + (leg.risk >= 5 ? 1 : 0);
  if(wid === 'yaogu') heartBase -= lawLevel(st, 'yaogu', 'migrationCorridor', month);
  if(wid === 'huangquan') heartBase -= lawLevel(st, 'huangquan', 'ferryPact', month);
  if(wid === 'xuwang' && lawLevel(st, 'xuwang', 'mirrorAnchor', month) >= 1) heartBase = 0;
  heartBase = Math.max(0, heartBase);
  const heartLoss = round(heartBase * (1 - I.dangerReduceOf(s)), 0);
  const out = { hp:0, heart:0, notes:[] };
  if(hpLoss > 0){ const d = applyHp(s, -hpLoss); out.hp = -d; if(d < 0) out.notes.push('气血 -' + (-d)); }
  if(heartLoss > 0){ const d = applyHeart(s, heartLoss); out.heart = d; if(d > 0) out.notes.push('心魔 +' + d); }
  if((leg.from.worldId === 'mofa' || leg.to.worldId === 'mofa') && lawLevel(st, 'mofa', 'contract', month) < 1){
    const roll = unit(seedOf(s), 'mfacost:' + leg.edgeId + ':' + month + ':' + leg.from.locId);
    if(roll < 0.45){
      if(num(s.stones, 0) >= 3){ setStones(s, -3); out.notes.push('言灵契约记名：灵石 -3'); }
      else { applyHeart(s, 1); out.notes.push('言灵契约记名：心魔 +1'); }
    }
  }
  return out;
}
function executeLeg(s, st, leg, meta){
  meta = meta || {};
  const cur = currentWorldNode(s, st);
  if(!cur) return { ok:false, reason:'当前不在诸天界域内' };
  const fromNode = normNode(leg.from);
  if(!sameNode(cur, fromNode)) return { ok:false, reason:'当前位置与行程起点不符，请改道或重新规划' };
  const edge = edgeMap()[leg.edgeId];
  if(!edge) return { ok:false, reason:'路线不存在' };
  const fresh = edgeBaseInfo(s, st, edge, cur, { mode:leg.mode || '', accessMode:leg.access || '', includeUnknown:true });
  if(!fresh) return { ok:false, reason:'路线不可用' };
  if(fresh.closed) return { ok:false, reason:fresh.reason || '道路封闭' };
  if(!fresh.available) return { ok:false, reason:fresh.reason || '条件不足' };
  if(!knownNode(s, fresh.to, st) && !adjacentToKnown(s, fresh.to, st)) return { ok:false, reason:'目标太远，需先探明相邻地点' };
  const months = fresh.months;
  const stones = fresh.stones;
  if(num(s.stones, 0) < stones) return { ok:false, reason:'灵石不足（需 ' + stones + '）' };
  if(stones > 0) setStones(s, -stones);
  I.advanceClock(s, months, '行旅·' + fresh.name);
  let hazard = { hp:0, heart:0, notes:[] };
  if(!s.mortalDead) hazard = applyTravelHazards(s, st, { from:cur, to:fresh.to, edgeId:fresh.id, mode:fresh.mode, access:fresh.access, risk:fresh.risk, months });
  const ex = ensureExploreWorld(s, fresh.to.worldId, fresh.to.locId, '行旅');
  if(ex){
    const e = ex.e, ws = ex.ws;
    e.currentWorldId = fresh.to.worldId;
    ws.current = fresh.to.locId;
    ws.visits = Math.max(1, round(ws.visits, 0) + 1);
    ws.lastAt = nowMonth(s);
    e.discovered = true;
    const row = ws.discovered[fresh.to.locId];
    if(row){
      if(!row.visited){ row.visited = true; row.visits = Math.max(1, round(row.visits, 0) + 1); e.stats.locationsVisited = Math.max(0, round(e.stats.locationsVisited, 0) + 1); }
      else row.visits = Math.max(1, round(row.visits, 0) + 1);
    }
    const visitedWorlds = Object.keys(e.worlds || {}).filter(id => e.worlds[id] && num(e.worlds[id].visits, 0) > 0).length;
    e.stats.worldsEntered = Math.max(round(e.stats.worldsEntered, 0), visitedWorlds);
  }
  const arrive = recordArrival(s, st, { worldId:fresh.to.worldId, locId:fresh.to.locId, via:meta.via || 'journey', from:cur, journeyId:meta.journeyId || '', months });
  st.stats.travels = Math.max(0, round(st.stats.travels, 0) + 1);
  const text = '你沿「' + fresh.name + '」行 ' + months + ' 月，抵达「' + regionLabel(fresh.to.locId) + '」'
    + (fresh.mode === 'work' ? '（随队帮工抵路资）' : (stones ? '（灵石 -' + stones + '）' : ''))
    + (fresh.accessLabel && fresh.mode !== 'work' ? '（' + fresh.accessLabel + '）' : '')
    + (hazard.notes.length ? '；' + hazard.notes.join('、') : '') + '。';
  return {
    ok:true, text, arrived:{ worldId:fresh.to.worldId, locId:fresh.to.locId }, months, stones, risk:fresh.risk,
    mode:fresh.mode, access:fresh.access, accessLabel:fresh.accessLabel, via:meta.via || 'journey',
    hazards:hazard, changes:[], facts:arrive && arrive.fact ? [arrive.fact] : []
  };
}
function completeJourney(s, st){
  if(!st || !obj(st.journey)) return;
  st.lastJourney = { id:st.journey.id, from:st.journey.from, to:st.journey.to, monthsSpent:st.journey.monthsSpent, stonesSpent:st.journey.stonesSpent, finishedAt:nowMonth(s) };
  st.journey = null;
}
function stepJourney(s, st){
  const j = st.journey;
  if(!j) return fail('当前没有进行中的行程');
  if(j.idx >= arr(j.legs).length){ completeJourney(s, st); return { ok:true, text:'行程已到终点。', changes:[], facts:[] }; }
  const leg = j.legs[j.idx];
  const res = executeLeg(s, st, leg, { via:'journey', journeyId:j.id });
  if(!res.ok) return res;
  j.idx = Math.max(0, round(j.idx, 0)) + 1;
  j.monthsSpent = Math.max(0, round(j.monthsSpent, 0) + round(res.months, 0));
  j.stonesSpent = Math.max(0, round(j.stonesSpent, 0) + round(res.stones, 0));
  if(j.idx >= arr(j.legs).length){
    completeJourney(s, st);
    res.text = (res.text || '') + ' 行程终点已到。';
    res.journeyDone = true;
  } else {
    const next = j.legs[j.idx];
    res.text = (res.text || '') + ' 已到中转站「' + regionLabel(leg.to.locId) + '」，下一段是「' + next.name + '」；可继续、停留、折返或改道。';
    res.journeyActive = true;
    j.status = 'traveling';
    pushTrace(s, st, 'journey', '行至中转站「' + regionLabel(leg.to.locId) + '」，行程未完。', leg.to.worldId, leg.to.locId);
  }
  return res;
}
function startJourney(s, st, plan){
  if(!plan || !arr(plan.legs).length) return fail('没有可走的路线');
  if(st.journey) return fail('已有一趟行程在进行，先结束或改道');
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('当前不在诸天界域内');
  st.journey = {
    id:'jr_' + hash(seedOf(s) + '|' + nowMonth(s) + '|' + nodeKey(cur) + '|' + nodeKey(plan.to) + '|' + plan.key).toString(36),
    from:nodeObj(cur), to:nodeObj(plan.to), target:nodeObj(plan.to), legs:plan.legs.map(l => Object.assign({}, l)),
    idx:0, status:'traveling', startedAt:nowMonth(s), monthsSpent:0, stonesSpent:0, pref:plan.pref, turningBack:false, interrupted:null
  };
  st.stats.journeys = Math.max(0, round(st.stats.journeys, 0) + 1);
  const res = stepJourney(s, st);
  if(!res.ok){
    st.journey = null;
    st.stats.journeys = Math.max(0, round(st.stats.journeys, 0) - 1);
  }
  return res;
}
function turnbackJourney(s, st){
  const j = st.journey;
  if(!j) return fail('当前没有进行中的行程');
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('当前位置不明');
  const target = normNode(j.from);
  if(sameNode(cur, target)){
    completeJourney(s, st);
    return { ok:true, text:'已回到行程起点，行程结束。', changes:[], facts:[] };
  }
  const plans = planRoutes(s, cur, target, { st, pref:'fastest', maxPlans:1 });
  if(!plans.length) return fail('归路受阻，可先在当地打听消息或等待道路重开');
  const old = Object.assign({}, j, { legs:arr(j.legs).map(l => Object.assign({}, l)) });
  j.legs = plans[0].legs.map(l => Object.assign({}, l));
  j.idx = 0; j.to = target; j.target = target; j.status = 'traveling'; j.turningBack = true; j.pref = plans[0].pref;
  const res = stepJourney(s, st);
  if(!res.ok) Object.assign(j, old);
  else pushTrace(s, st, 'journey', '在「' + regionLabel(cur.locId) + '」折返，改走归路。', cur.worldId, cur.locId);
  return res;
}
function rerouteJourney(s, st, target, pref){
  const j = st.journey;
  if(!j) return fail('当前没有进行中的行程');
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('当前位置不明');
  const dest = target ? normNode(target) : normNode(j.target);
  if(!dest || !locDef(dest.worldId, dest.locId)) return fail('改道目标不明');
  const plans = planRoutes(s, cur, dest, { st, pref:pref || 'fastest', maxPlans:1 });
  if(!plans.length) return fail('暂时找不到通往该地的路，可折返或先休整');
  const old = Object.assign({}, j, { legs:arr(j.legs).map(l => Object.assign({}, l)) });
  j.legs = plans[0].legs.map(l => Object.assign({}, l));
  j.idx = 0; j.to = dest; j.target = dest; j.status = 'traveling'; j.pref = plans[0].pref; j.turningBack = false;
  const res = stepJourney(s, st);
  if(!res.ok) Object.assign(j, old);
  else pushTrace(s, st, 'journey', '在「' + regionLabel(cur.locId) + '」改道，重新规划往「' + regionLabel(dest.locId) + '」。', cur.worldId, cur.locId);
  return res;
}

Object.assign(I, {
  ensureExploreState, ensureExploreWorld, currentWorldNode, recordArrival, onExploreMove, onReturn, validatePosition, repairPosition,
  setStones, addBag, applyHp, applyHeart, ensureClockDone, alreadyDone, applyTravelHazards, executeLeg,
  completeJourney, stepJourney, startJourney, turnbackJourney, rerouteJourney
});
})();
