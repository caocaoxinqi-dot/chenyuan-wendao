/* 05 号线 · 行动：法则、矛盾、路线行程、求生与统一结算 */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const { num, round, clamp, arr, obj, stateNow, seedOf, nowMonth, hash, worldIds, worldDef, locDef, findLoc, worldMeta, ensure, ensureWorldSt, ensureRegion, regionRead, regionState, readSt, lawLevel, anyLawLevel, edgeMap, edgeBaseInfo, planRoutes, normNode, nodeObj, nodeKey, sameNode, regionLabel, worldName, pushFact, pushTrace, snapshotBrief, diffBrief, collectNewFacts, fail, CAPS, currentWorldNode, ensureExploreWorld, advanceClock, setStones, addBag, applyHp, applyHeart, ensureClockDone, alreadyDone, hpRatio, maxHpOf, startJourney, stepJourney, completeJourney, turnbackJourney, rerouteJourney, executeLeg, resolveConflict, triggerConflictOutbreak } = I;

function dispatchAct2(s, st, offerId, choiceId, ctx){
  if(offerId === 'worlds.law') return actLaw(s, st, choiceId);
  if(offerId === 'worlds.conflict') return actConflict(s, st, choiceId);
  if(offerId === 'worlds.route' || offerId === 'worlds.journey') return actRoute(s, st, choiceId, ctx);
  if(offerId === 'worlds.survive') return actSurvive(s, st, choiceId);
  return fail('没有这种行动');
}
function actLaw(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const meta = worldMeta(cur.worldId);
  const mech = meta.lawMechanic || {};
  const ws = ensureWorldSt(s, st, cur.worldId);
  const month = nowMonth(s);
  const key = mech.id || 'law';
  const curLv = lawLevel(st, cur.worldId, key, month);
  const rawLv = round(ws.law[key], 0);
  const maxLv = Math.max(1, round(mech.maxLevel, 1));
  if(curLv >= maxLv) return fail('「' + (mech.name || '此界法则') + '」已至圆满');
  if(key === 'contract' && curLv > 0) return fail('言灵契约仍在有效期内（第 ' + num(ws.contractUntil, 0) + ' 月到期），无需重订');
  const bagKey = mech.costBag || '';
  const bagBefore = bagKey ? num(s.bag && s.bag[bagKey], 0) : 0;
  const useBag = ws.lawRes < 1;
  if(useBag && !(bagKey && bagBefore >= 1)) return fail('需先在本地做工攒 1 点「' + (mech.resName || '感悟') + '」' + (bagKey ? '，或备 1 份「' + bagKey + '」' : ''));
  const lawResBefore = ws.lawRes;
  if(useBag) addBag(s, bagKey, -1); else ws.lawRes = Math.max(0, round(ws.lawRes, 0) - 1);
  advanceClock(s, Math.max(1, round(mech.months, 1)), '法则·' + (mech.name || ''));
  if(s.mortalDead) return fail('此身已尽，没能完成法则修行');
  const baseLv = (key === 'contract' && curLv === 0) ? 0 : curLv;
  ws.law[key] = Math.min(maxLv, baseLv + 1);
  if(key === 'contract') ws.contractUntil = nowMonth(s) + 24;
  const newLv = ws.law[key];
  let extra = '';
  if(key === 'migrationCorridor'){
    const reg = ensureRegion(st, 'yg_wild');
    if(reg){
      reg.state = '迁居';
      reg.lastChange = { at:nowMonth(s), kind:'migration', what:'兽迁通道谈成', why:'你与妖庭、白鹿君一脉议定迁徙通道，兽群可沿古道过冬', who:'你与妖庭、白鹿君一脉', actorIds:['player'] };
      pushCapLocal(reg.history, reg.lastChange, CAPS.regionHistory);
    }
    extra = ' 古林兽群开始沿通道迁徙。';
  }
  if(key === 'sutraClear'){ const cut = applyHeart(s, -6); extra = ' 心尘被洗去，心魔 ' + cut + '。'; }
  if(key === 'mirrorAnchor') extra = ' 镜中倒影安静下来，本我渐明。';
  if(key === 'beastPath'){
    const reg = ensureRegion(st, 'hh_wild');
    if(reg){
      reg.lastChange = { at:nowMonth(s), kind:'law', what:'补天兽道筑成', why:'你用补天石屑在荒原筑起矮墙兽道', who:'你', actorIds:['player'] };
      pushCapLocal(reg.history, reg.lastChange, CAPS.regionHistory);
    }
    extra = ' 荒原上多了一道矮墙兽道。';
  }
  if(key === 'credential') extra = ' 巡逻机甲的扫描灯绕开了你。';
  if(key === 'ferryPact') extra = ' 渡口旧约记下了你的名字。';
  if(key === 'swordTemper') extra = ' 剑炉里的器物发出一声清鸣。';
  if(key === 'starCalibrated') extra = ' 星盘指针稳了下来。';
  if(key === 'decreeRead') extra = ' 残诏上的金字安静了一瞬。';
  if(key === 'tideRoute') extra = ' 潮水在你脚边让开一线。';
  if(key === 'wuRank') extra = ' 演武场的碑上多了一道你的拓痕。';
  if(key === 'timeAnchor') extra = ' 时序锚点钉住了一段错乱的光阴。';
  if(key === 'contract') extra = ' 言灵契约生效 24 个月。';
  const unlocked = [];
  I.buildEdges().forEach(edge => {
    if(edge.intra) return;
    const req = obj(edge.req) || {};
    const refs = arr(req.lawsAll).concat(arr(req.lawsAny)).filter(r => r && r.worldId === cur.worldId && r.key === key);
    if(!refs.length) return;
    const need = Math.max.apply(null, refs.map(r => Math.max(1, round(r.min, 1))));
    if(newLv >= need && curLv < need){
      const fact = pushFact(s, st, 'world.routeChanged', edge.from.worldId, ['player'], { routeId:edge.id, name:edge.name, closed:false, unlocked:true, reason:'法则·' + (mech.name || key), by:'player', at:nowMonth(s) }, edge.id + ':' + nowMonth(s) + ':unlock');
      if(fact) unlocked.push(edge.name);
    }
  });
  const reg = ensureRegion(st, cur.locId);
  if(reg) reg.prosperity = clamp(round(reg.prosperity, 50) + 2, 0, 100);
  pushTrace(s, st, 'law', '在' + worldName(cur.worldId) + '修成「' + (mech.name || key) + '」' + newLv + ' 级。', cur.worldId, cur.locId);
  const extraChanges = [];
  if(useBag && bagKey) I.recordChange(extraChanges, 'bag.' + bagKey, bagBefore, bagBefore - 1, '法则修行耗材');
  if(!useBag) I.recordChange(extraChanges, 'lawRes', lawResBefore, lawResBefore - 1, '法则修行');
  return {
    ok:true,
    text:'你在' + worldName(cur.worldId) + '修成「' + (mech.name || key) + '」第 ' + newLv + ' 级：' + (mech.effectDesc || '') + extra + (unlocked.length ? ' 新路线可走：' + unlocked.join('、') + '。' : ''),
    changes:extraChanges, timeApplied:true, lawKey:key, lawLevel:newLv
  };
}
function pushCapLocal(list, row, max){ if(!Array.isArray(list)) return; list.push(row); if(list.length > max) list.splice(0, list.length - max); }
function actConflict(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const meta = worldMeta(cur.worldId);
  const confDef = meta.conflict || {};
  const ws = ensureWorldSt(s, st, cur.worldId);
  const c = ws.conflict;
  if(c.resolvedAt) return fail('此地矛盾已和解，不必再动干戈');
  const action = arr(confDef.actions).find(a => a.id === choiceId);
  if(!action) return fail('没有这种介入方式');
  if(action.id === 'mediate' && c.tension <= 20) return fail('两方已经消气，不必再调停');
  if(c.stage === '爆发' && action.id !== 'mediate') return fail('矛盾已经爆发，再偏袒一方只会火上浇油；可尝试调停，或等风头过去');
  advanceClock(s, Math.max(1, round(action.months, 1)), '地方矛盾·' + action.name);
  if(s.mortalDead) return fail('此身已尽，没能等到结果');
  c.tension = clamp(round(c.tension, 40) + round(action.tension, 0), 0, 100);
  c.lastAt = nowMonth(s);
  if(action.side) c.side = String(action.side);
  if(action.respect) ws.respect = Math.max(0, round(ws.respect, 0) + round(action.respect, 0));
  const reg = ensureRegion(st, cur.locId);
  if(reg) reg.prosperity = clamp(round(reg.prosperity, 50) + round(action.prosperity, 0), 0, 100);
  const sideRow = arr(confDef.sides).find(x => x.id === action.side);
  const who = action.id === 'mediate' ? '你' : (sideRow ? ('你替' + sideRow.name) : '你');
  const row = { at:nowMonth(s), kind:'conflict', what:action.name, why:action.desc || '', who, actorIds:['player'] };
  pushCapLocal(c.history, row, CAPS.conflictHistory);
  let text = '你在「' + regionLabel(cur.locId) + '」' + action.name + '，此地矛盾张力变为 ' + c.tension + '。';
  if(c.tension <= 20){
    const fact = resolveConflict(s, st, cur.worldId, nowMonth(s), 'player');
    if(fact){ c.tension = Math.min(c.tension, 18); text += ' 两方终于和解！'; }
  } else if(c.tension >= 82 && c.stage !== '爆发'){
    const out = triggerConflictOutbreak(s, st, cur.worldId, nowMonth(s));
    c.stage = '爆发';
    text += ' 矛盾彻底激化，当地爆发冲突' + (out && out.closed ? '，道路也断了' : '') + '！';
  } else {
    c.stage = c.tension >= 82 ? '爆发' : (c.tension >= 55 ? '激化' : '平息');
    text += c.stage === '爆发' ? ' 冲突仍在持续，可尝试调停。' : ' 矛盾暂未平息。';
  }
  if(reg){
    reg.lastChange = { at:nowMonth(s), kind:'conflict', what:action.name, why:action.desc || '', who, actorIds:['player'] };
    pushCapLocal(reg.history, reg.lastChange, CAPS.regionHistory);
  }
  pushTrace(s, st, 'conflict', '在' + worldName(cur.worldId) + '「' + regionLabel(cur.locId) + '」' + action.name + '，张力 ' + c.tension + '（' + c.stage + '）。', cur.worldId, cur.locId);
  return { ok:true, text, timeApplied:true };
}
function actRoute(s, st, choiceId, ctx){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const id = String(choiceId || '');
  if(id === 'wait'){
    advanceClock(s, 1, '就地等待');
    pushTrace(s, st, 'wait', '在「' + regionLabel(cur.locId) + '」等了 1 个月，留意道路与消息。', cur.worldId, cur.locId);
    return { ok:true, text:'你在「' + regionLabel(cur.locId) + '」等了 1 个月，路况与消息或有变化。', timeApplied:true };
  }
  if(id === 'stop'){
    if(!st.journey) return fail('当前没有进行中的行程');
    st.journey.status = 'stopped';
    pushTrace(s, st, 'journey', '在「' + regionLabel(cur.locId) + '」停下行程，就地停留。', cur.worldId, cur.locId);
    return { ok:true, text:'你在「' + regionLabel(cur.locId) + '」停下行程。可以就地做工、休整、打听消息，之后再继续。', timeApplied:false };
  }
  if(id === 'abort'){
    if(!st.journey) return fail('当前没有进行中的行程');
    const j = st.journey;
    st.journey = null;
    pushTrace(s, st, 'journey', '在「' + regionLabel(cur.locId) + '」中止了行程。', cur.worldId, cur.locId);
    return { ok:true, text:'你中止了原定往「' + regionLabel(j.to.locId) + '」的行程，留在「' + regionLabel(cur.locId) + '」。', timeApplied:false };
  }
  if(id === 'continue' || id === 'resume'){
    if(!st.journey) return fail('当前没有进行中的行程');
    if(st.journey.status === 'stopped') st.journey.status = 'traveling';
    return stepJourney(s, st);
  }
  if(id === 'turnback') return turnbackJourney(s, st);
  let m = /^travel:([^:]+):([a-z]+)$/.exec(id);
  if(m){
    const edgeId = m[1], mode = m[2];
    const edge = edgeMap()[edgeId];
    if(!edge) return fail('路线不存在');
    const opts = { includeUnknown:true, mode:'', accessMode:'' };
    if(mode === 'work') opts.mode = 'work';
    else if(mode === 'pay') opts.mode = 'pay';
    if(['guide','escort','craft','relation','force'].indexOf(mode) >= 0) opts.accessMode = mode;
    const info = edgeBaseInfo(s, st, edge, cur, opts);
    if(!info) return fail('这条路走不通');
    if(info.closed) return fail(info.reason || '道路封闭');
    if(!info.available) return fail(info.reason || '条件不足');
    const leg = {
      edgeId:info.id, name:info.name, kind:info.kind, intra:info.intra, from:cur, to:info.to,
      months:info.months, stones:info.stones, risk:info.risk, mode:info.mode, access:info.access, accessLabel:info.accessLabel, conditions:info.conditions.slice()
    };
    return executeLeg(s, st, leg, { via:'direct' });
  }
  m = /^journey:([^:]+):([^:]+):(fastest|cheapest|safest)$/.exec(id);
  if(m){
    const target = { worldId:m[1], locId:m[2] }, pref = m[3];
    if(!locDef(target.worldId, target.locId)) return fail('目的地不存在');
    if(st.journey) return fail('已有一趟行程在进行，先继续、折返、改道或中止');
    if(sameNode(cur, target)) return fail('你已在此地');
    const plans = planRoutes(s, cur, target, { st, pref, maxPlans:1 });
    if(!plans.length) return fail('暂时找不到通往该地的可行路线（可能封路、法则未通或路资不足）');
    return startJourney(s, st, plans[0]);
  }
  m = /^reroute:([^:]+):([^:]+):(fastest|cheapest|safest)$/.exec(id);
  if(m){
    if(!st.journey) return fail('当前没有进行中的行程');
    const target = { worldId:m[1], locId:m[2] };
    if(!locDef(target.worldId, target.locId)) return fail('改道目标不存在');
    return rerouteJourney(s, st, target, m[3]);
  }
  if(id === 'reroute:turnback') return turnbackJourney(s, st);
  return fail('没有这种行程操作');
}
function actSurvive(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const month = nowMonth(s);
  if(choiceId === 'healSlow'){
    if(hpRatio(s) >= 0.5) return fail('伤势不重，不必久养；可做工或休整');
    if(!ensureClockDone(st, 'healSlow:' + cur.locId + ':' + month, month)) return fail('正在养伤，稍后再看');
    advanceClock(s, 2, '帮工养伤');
    const h = applyHp(s, Math.round(maxHpOf(s) * 0.35));
    applyHeart(s, -3);
    pushTrace(s, st, 'heal', '在「' + regionLabel(cur.locId) + '」帮工养伤两月。', cur.worldId, cur.locId);
    return { ok:true, text:'你在「' + regionLabel(cur.locId) + '」边帮工边养伤 2 个月：气血 +' + Math.max(0, h) + '，心魔 -3，不花灵石。', timeApplied:true };
  }
  if(choiceId === 'emergencyReturn'){
    const reg = regionRead(st, cur.locId);
    const badRegion = reg && ['受灾','重建','废墟'].indexOf(regionState(reg)) >= 0;
    const closedHere = Object.keys(st.routes || {}).some(rid => {
      const row = st.routes[rid];
      if(!row || !row.closed) return false;
      const e = edgeMap()[rid];
      return e && (e.from.locId === cur.locId || e.to.locId === cur.locId || row.locId === cur.locId);
    });
    const ratio = hpRatio(s);
    const allowed = ratio < 0.35 || (ratio < 0.5 && (badRegion || num(s.stones, 0) < 2)) || (st.journey && st.journey.interrupted) || (closedHere && num(s.stones, 0) < 2 && ratio < 0.7);
    if(!allowed) return fail('眼下还能自己走动；重伤、被困或路断缺资时才会有人护送你回去');
    let target = st.home && locDef(st.home.worldId, st.home.locId) && st.home.worldId === cur.worldId ? nodeObj(st.home) : null;
    if(!target){
      const wdef = worldDef(cur.worldId);
      const locs = wdef ? arr(wdef.locations) : [];
      const city = locs.find(l => l.type === '仙城') || locs[0];
      if(city) target = { worldId:cur.worldId, locId:city.id };
    }
    if(!target) return fail('此地找不到可托身的落脚处');
    advanceClock(s, 2, '请人护送脱困');
    const ex = ensureExploreWorld(s, target.worldId, target.locId, '护送脱困');
    if(ex){
      ex.e.currentWorldId = target.worldId;
      ex.ws.current = target.locId;
      ex.ws.visits = Math.max(1, round(ex.ws.visits, 0) + 1);
      ex.ws.lastAt = nowMonth(s);
      const row = ex.ws.discovered[target.locId];
      if(row && !row.visited){ row.visited = true; row.visits = Math.max(1, round(row.visits, 0) + 1); ex.e.stats.locationsVisited = Math.max(0, round(ex.e.stats.locationsVisited, 0) + 1); }
    }
    if(st.journey){ st.journey = null; }
    applyHp(s, Math.max(1, Math.round(maxHpOf(s) * 0.15)));
    applyHeart(s, -2);
    I.recordArrival(s, st, { worldId:target.worldId, locId:target.locId, via:'emergency-return', from:cur, months:2 });
    pushTrace(s, st, 'return', '重伤受困，花 2 个月请人护送回到「' + regionLabel(target.locId) + '」。', target.worldId, target.locId);
    return { ok:true, text:'你花 2 个月请人护送，从「' + regionLabel(cur.locId) + '」脱身回到「' + regionLabel(target.locId) + '」，气血略稳。', timeApplied:true };
  }
  return fail('没有这种求生方式');
}

function act(s, offerId, choiceId, ctx){
  s = stateNow(s);
  if(!s || !s.created) return fail('命途尚未落笔');
  if(s.mortalDead) return { ok:false, reason:'此生已落幕，请先转世或传承。', dead:true, changes:[], facts:[] };
  const st = ensure(s);
  const before = snapshotBrief(s, st);
  const beforeIds = {};
  arr(st.outbox).forEach(f => { if(f && f.id) beforeIds[f.id] = 1; });
  const month0 = nowMonth(s);
  let res;
  try { res = I.dispatchAct(s, st, String(offerId || ''), String(choiceId || ''), obj(ctx) || {}); }
  catch(err){ res = fail('行动出错：' + String(err && err.message || err)); }
  if(!res || !res.ok) return { ok:false, reason:(res && res.reason) || '这件事没成', changes:[], facts:[], dead:!!s.mortalDead };
  const after = snapshotBrief(s, st);
  res.changes = diffBrief(before, after, res.reason || '行旅行动', res.changes || []);
  const directFacts = arr(res.facts);
  const newFacts = collectNewFacts(st, beforeIds);
  const seen = {};
  const facts = [];
  directFacts.concat(newFacts).forEach(f => { if(f && f.id && !seen[f.id]){ seen[f.id] = 1; facts.push(f); } });
  res.facts = facts;
  const monthNow = nowMonth(s);
  if(res.timeApplied === undefined) res.timeApplied = monthNow > month0;
  res.elapsedMonths = Math.max(0, monthNow - month0);
  return res;
}
function consume(s, fact){
  s = stateNow(s);
  if(!s) return fail('没有存档');
  fact = obj(fact);
  if(!fact || !fact.id || !fact.type) return fail('事实格式不完整');
  const st = ensure(s);
  if(st.consumed[fact.id] || st.emitted[fact.id]) return { ok:true, duplicate:true, applied:false, changes:[], facts:[] };
  st.consumed[fact.id] = nowMonth(s);
  I.trimKeys(st.consumed, CAPS.keys);
  const d = obj(fact.data) || {};
  const locId = d.locId || '';
  const wid = d.worldId || fact.worldId;
  let applied = false;
  const changes = [];
  if(['people.migrated','people.settled','people.refuge'].indexOf(fact.type) >= 0 && locId && locDef(wid, locId)){
    const reg = ensureRegion(st, locId);
    if(reg){
      const count = round(d.count, 0);
      const who = String(d.who || arr(fact.actorIds).join('、') || '外来人');
      const why = String(d.reason || d.why || '外界来讯');
      reg.migration = { at:fact.month, who, why, count, source:'people' };
      pushCapLocal(reg.history, { at:fact.month, kind:'迁居', what:'外来人口' + (count < 0 ? '迁出' : '迁入'), why, who, actorIds:arr(fact.actorIds), fromFact:fact.id }, CAPS.regionHistory);
      if(Math.abs(count) >= 5) reg.state = '迁居';
      applied = true;
    }
  } else if(['faction.territory','territory.claimed','faction.control'].indexOf(fact.type) >= 0 && locId && locDef(wid, locId)){
    const reg = ensureRegion(st, locId);
    if(reg){
      const owner = String(d.factionName || d.owner || d.faction || arr(fact.actorIds)[0] || '外来势力');
      reg.sovereign = owner;
      pushCapLocal(reg.history, { at:fact.month, kind:'领土', what:'归属变动', why:String(d.reason || '势力更迭'), who:owner, actorIds:arr(fact.actorIds), fromFact:fact.id }, CAPS.regionHistory);
      applied = true;
    }
  } else if(['economy.price','market.price'].indexOf(fact.type) >= 0){
    const locKey = locId || 'global';
    if(!obj(st.economyNotes)) st.economyNotes = {};
    st.economyNotes[locKey] = { at:fact.month, note:String(d.note || (d.item ? d.item + ' 价格变动' : '市价变动')), actorIds:arr(fact.actorIds) };
    I.trimKeys(st.economyNotes, 60);
    if(locId && locDef(wid, locId)){
      const reg = ensureRegion(st, locId);
      if(reg) pushCapLocal(reg.history, { at:fact.month, kind:'市价', what:'市价变动', why:String(d.note || d.reason || '外界行情传来'), who:'行商', actorIds:arr(fact.actorIds), fromFact:fact.id }, CAPS.regionHistory);
    }
    applied = true;
  } else if(['paths.cultivation','cultivation.feedback'].indexOf(fact.type) >= 0){
    if(!Array.isArray(st.echoes)) st.echoes = [];
    pushCapLocal(st.echoes, { at:fact.month, text:String(d.text || d.note || '修行反馈传来'), actorIds:arr(fact.actorIds) }, 20);
    applied = true;
  }
  return { ok:true, duplicate:false, applied, changes, facts:[] };
}

Object.assign(I, { dispatchAct2, actLaw, actConflict, actRoute, actSurvive, act, consume });
})();
