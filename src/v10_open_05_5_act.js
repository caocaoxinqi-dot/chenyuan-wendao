/* 05 号线 · 行动：落脚、做工、消息、重建、遗迹 */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const { num, round, clamp, arr, obj, stateNow, seedOf, nowMonth, hash, worldIds, worldDef, locDef, findLoc, worldMeta, ensure, ensureWorldSt, ensureRegion, regionRead, regionState, readSt, lawLevel, anyLawLevel, edgeMap, nearbyInfos, regionLabel, worldName, pushFact, pushTrace, snapshotBrief, diffBrief, fail, CAPS, currentWorldNode, ensureExploreState, ensureExploreWorld, advanceClock, setStones, addBag, applyHp, applyHeart, ensureClockDone, alreadyDone, hpRatio, maxHpOf, pushCap, deliverNews, completeRebuild, reopenRoute } = I;

function dispatchAct(s, st, offerId, choiceId, ctx){
  if(offerId === 'worlds.depart') return actDepart(s, st, choiceId, ctx);
  if(offerId === 'worlds.place') return actPlace(s, st, choiceId);
  if(offerId === 'worlds.work') return actWork(s, st, choiceId);
  if(offerId === 'worlds.news') return actNews(s, st, choiceId);
  if(offerId === 'worlds.rebuild') return actRebuild(s, st, choiceId);
  if(offerId === 'worlds.ruin') return actRuin(s, st, choiceId);
  if(typeof I.dispatchAct2 === 'function') return I.dispatchAct2(s, st, offerId, choiceId, ctx);
  return fail('没有这种行动');
}
function actDepart(s, st, choiceId, ctx){
  const m = /^enter:([^:]+):(.+)$/.exec(choiceId || '');
  if(!m) return fail('没有这个入界去处');
  const wid = m[1], locId = m[2];
  if(!locDef(wid, locId)) return fail('此界门尚未显化');
  const cur = currentWorldNode(s, st);
  if(cur && st.pos && st.pos.layer === 'worlds' && !(ctx && ctx.forceDepart)) return fail('你已在诸天界域内，可直接规划行程');
  const ex = ensureExploreWorld(s, wid, locId, '启程入界');
  if(!ex) return fail('诸天舆图尚未载入');
  const e = ex.e, ws = ex.ws;
  e.currentWorldId = wid; ws.current = locId; ws.visits = Math.max(1, round(ws.visits, 0) + 1); ws.lastAt = nowMonth(s); e.discovered = true;
  const row = ws.discovered[locId];
  if(row && !row.visited){ row.visited = true; row.visits = Math.max(1, round(row.visits, 0) + 1); e.stats.locationsVisited = Math.max(0, round(e.stats.locationsVisited, 0) + 1); }
  advanceClock(s, 1, '启程入界');
  I.recordArrival(s, st, { worldId:wid, locId, via:'depart', from:null, months:1 });
  pushTrace(s, st, 'depart', '自凡尘启程，踏入' + worldName(wid) + '「' + regionLabel(locId) + '」。', wid, locId);
  return { ok:true, text:'你收拾行囊走了 1 个月，踏入' + worldName(wid) + '，落脚在「' + regionLabel(locId) + '」。', timeApplied:true };
}
function actPlace(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const month = nowMonth(s);
  const loc = locDef(cur.worldId, cur.locId) || {};
  if(choiceId === 'settle'){
    if(st.home && I.sameNode(st.home, cur)) return fail('你已经在此落脚安家');
    if(!ensureClockDone(st, 'settle:' + I.nodeKey(cur) + ':' + month, month)) return fail('本月刚搬过家，下月再动');
    advanceClock(s, 1, '落脚安家');
    st.home = { worldId:cur.worldId, locId:cur.locId, name:regionLabel(cur.locId), at:nowMonth(s), kind:'落脚' };
    const r = ensureRegion(st, cur.locId);
    if(r) r.prosperity = clamp(round(r.prosperity, 50) + 2, 0, 100);
    pushTrace(s, st, 'home', '在' + worldName(cur.worldId) + '「' + regionLabel(cur.locId) + '」落脚安家。', cur.worldId, cur.locId);
    return { ok:true, text:'你花了 1 个月在「' + regionLabel(cur.locId) + '」安下家来。此后在此休整不花灵石，本地做工也更容易。', timeApplied:true };
  }
  if(choiceId === 'moveHome'){
    if(!st.home) return fail('尚未落脚，先用「落脚」安家');
    if(I.sameNode(st.home, cur)) return fail('家已在此处');
    if(!ensureClockDone(st, 'moveHome:' + month, month)) return fail('本月刚搬过家，下月再动');
    advanceClock(s, 1, '搬家');
    const old = st.home;
    st.home = { worldId:cur.worldId, locId:cur.locId, name:regionLabel(cur.locId), at:nowMonth(s), kind:'搬家' };
    pushTrace(s, st, 'home', '把家从「' + regionLabel(old.locId) + '」搬到「' + regionLabel(cur.locId) + '」。', cur.worldId, cur.locId);
    return { ok:true, text:'你用了 1 个月把家当搬到「' + regionLabel(cur.locId) + '」，这里现在是你的新家。', timeApplied:true };
  }
  if(choiceId === 'rest'){
    if(alreadyDone(st, 'rest:' + cur.locId + ':' + month)) return fail('本月已在此休整过，下月再来');
    const e = s.v10Explore;
    const ws = e && e.worlds && e.worlds[cur.worldId] ? e.worlds[cur.worldId] : null;
    if(ws && num(ws.restAt, 0) >= month) return fail('本月已在仙城休整过，下月再来');
    const atHome = !!(st.home && I.sameNode(st.home, cur));
    const cost = atHome ? 0 : 2;
    if(num(s.stones, 0) < cost) return fail('灵石不足（需 ' + cost + '），可改选「帮工换宿」或先做工');
    if(!ensureClockDone(st, 'rest:' + cur.locId + ':' + month, month)) return fail('本月已在此休整过，下月再来');
    if(cost > 0) setStones(s, -cost);
    advanceClock(s, 1, '休整');
    const heal = Math.max(1, round(maxHpOf(s) * (atHome ? 0.3 : 0.22)));
    const h = applyHp(s, heal);
    const wg = lawLevel(st, cur.worldId, 'sutraClear', month) * 2;
    const heartCut = 4 + (cur.worldId === 'wugou' ? 3 : 0) + wg;
    applyHeart(s, -heartCut);
    if(ws) ws.restAt = nowMonth(s);
    return { ok:true, text:'你在「' + regionLabel(cur.locId) + '」' + (atHome ? '自家' : '客栈') + '休整 1 月：气血 +' + Math.max(0, h) + '，心魔 -' + heartCut + (cost ? '，灵石 -' + cost : '，不花灵石') + '。', timeApplied:true };
  }
  if(choiceId === 'restFree'){
    if(alreadyDone(st, 'restFree:' + cur.locId + ':' + month)) return fail('本月已借宿过，下月再来');
    if(!ensureClockDone(st, 'restFree:' + cur.locId + ':' + month, month)) return fail('本月已借宿过，下月再来');
    advanceClock(s, 1, '帮工换宿');
    const h = applyHp(s, Math.max(1, round(maxHpOf(s) * 0.1)));
    applyHeart(s, -2);
    return { ok:true, text:'你替店家劈柴挑水换了一宿，歇了 1 个月：气血 +' + Math.max(0, h) + '，心魔 -2，不花灵石。', timeApplied:true };
  }
  if(choiceId === 'recover'){
    if(hpRatio(s) >= 0.6) return fail('伤势尚轻，不必卧床将养');
    if(!ensureClockDone(st, 'recover:' + cur.locId + ':' + month, month)) return fail('已在将养中，稍后再看');
    advanceClock(s, 2, '重伤将养');
    const h = applyHp(s, Math.round(maxHpOf(s) * 0.4));
    applyHeart(s, -5);
    pushTrace(s, st, 'heal', '在「' + regionLabel(cur.locId) + '」将养两月，伤势渐稳。', cur.worldId, cur.locId);
    return { ok:true, text:'你放下行程，在「' + regionLabel(cur.locId) + '」将养 2 个月：气血 +' + Math.max(0, h) + '，心魔 -5。', timeApplied:true };
  }
  return fail('没有这种安顿方式');
}
function actWork(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const meta = worldMeta(cur.worldId);
  const loc = locDef(cur.worldId, cur.locId) || {};
  const livId = String(choiceId || '').replace(/^work:/, '');
  const liv = arr(meta.livelihoods).find(x => x.id === livId);
  if(!liv) return fail('这里没有这种差事');
  if(arr(liv.whereTypes).length && arr(liv.whereTypes).indexOf(loc.type) < 0) return fail('这类差事只在' + arr(liv.whereTypes).join('、') + '，此地没有');
  const month = nowMonth(s);
  const guardKey = 'work:' + liv.id + ':' + month;
  if(!ensureClockDone(st, guardKey, month)) return fail('这门差事本月已做过，下月再找');
  const reg = regionRead(st, cur.locId);
  const stStr = regionState(reg);
  const ws = ensureWorldSt(s, st, cur.worldId);
  const mech = meta.lawMechanic || {};
  let stones = Math.max(4, round(liv.stones, 8));
  if(cur.worldId === 'wudao') stones += lawLevel(st, cur.worldId, 'wuRank', month) * 2;
  if(stStr === '繁荣') stones += 2;
  if(stStr === '受灾' || stStr === '废墟') stones -= 2;
  if(ws.conflict && ws.conflict.resolvedAt) stones += 1;
  stones = Math.max(4, stones);
  advanceClock(s, Math.max(1, round(liv.months, 1)), '做工·' + liv.name);
  if(s.mortalDead) return fail('此身已尽，没能做完这桩差事');
  setStones(s, stones);
  if(liv.res && liv.resQty) addBag(s, liv.res, liv.resQty);
  ws.lawRes = Math.max(0, round(ws.lawRes, 0) + 1);
  ws.works = Math.max(0, round(ws.works, 0) + 1);
  st.stats.works = Math.max(0, round(st.stats.works, 0) + 1);
  const r = ensureRegion(st, cur.locId);
  if(r){
    r.prosperity = clamp(round(r.prosperity, 50) + 1, 0, 100);
    if(regionState(r) === '受灾' && r.rebuild){
      r.rebuild.progress = clamp(round(r.rebuild.progress, 0) + 4, 0, 100);
      if(r.rebuild.progress >= 100) completeRebuild(s, st, cur.worldId, cur.locId, nowMonth(s), 'world', ['world:' + cur.worldId]);
    }
  }
  pushTrace(s, st, 'work', '在' + worldName(cur.worldId) + '「' + regionLabel(cur.locId) + '」做「' + liv.name + '」：灵石 +' + stones + '、' + liv.res + ' +' + liv.resQty + '、' + (mech.resName || '感悟') + ' +1。', cur.worldId, cur.locId);
  return { ok:true, text:'你在「' + regionLabel(cur.locId) + '」做了 1 个月「' + liv.name + '」：灵石 +' + stones + '，' + (liv.res || '材料') + ' +' + (liv.resQty || 0) + '，' + (mech.resName || '感悟') + ' +1。', timeApplied:true };
}
function actNews(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  const month = nowMonth(s);
  if(choiceId === 'local'){
    if(!cur) return fail('需先踏入诸天界域');
    if(!ensureClockDone(st, 'news:local:' + cur.locId + ':' + month, month)) return fail('本月已在当地打听过，下月再问');
    advanceClock(s, 1, '打听消息');
    deliverNews(s, st, nowMonth(s));
    let revealed = 0;
    arr(st.news).forEach(n => {
      if(!n.truthRevealed && ((n.worldId === cur.worldId && n.locId === cur.locId) || (n.worldId === cur.worldId && n.kind === 'route'))){ n.truthRevealed = true; revealed++; }
    });
    const reg = ensureRegion(st, cur.locId);
    let text = '你在「' + regionLabel(cur.locId) + '」走街串巷问了 1 个月，听到些本地近况。';
    if(reg){
      reg.seenAt = Math.max(num(reg.seenAt, 0), nowMonth(s));
      const last = reg.lastChange;
      if(last) text += ' 当地人说起：第 ' + last.at + ' 月，' + last.who + '因' + last.why + '，' + last.what + '。';
      else text += ' 街面尚算平静，没有大事。';
    }
    const adjRows = nearbyInfos(s, cur, { st, includeUnknown:true }).filter(x => !x.toKnown && x.to && !I.sameNode(x.to, cur));
    if(adjRows.length){
      const pick = adjRows[hash(seedOf(s) + '|localreveal|' + cur.worldId + cur.locId + ':' + month) % adjRows.length];
      const ex = ensureExploreWorld(s, pick.to.worldId, pick.to.locId, '打听消息');
      if(ex){
        const row = ex.ws.discovered[pick.to.locId];
        if(row && !row.scouted) row.scouted = true;
        text += ' 还听说相邻的「' + regionLabel(pick.to.locId) + '」有路可探，已记在舆图上。';
      }
    }
    st.stats.newsHeard = Math.max(0, round(st.stats.newsHeard, 0) + 1);
    const localId = 'nw_local_' + hash(seedOf(s) + '|local|' + cur.locId + ':' + month).toString(36);
    if(!arr(st.news).some(n => n.id === localId)){
      pushCap(st.news, {
        id:localId, at:month, arriveAt:month, worldId:cur.worldId, locId:cur.locId, source:'本地打听', reliability:0.95, kind:'local', title:'本地近况',
        text:'本地见闻：' + (reg && reg.lastChange ? ('第 ' + reg.lastChange.at + ' 月，' + reg.lastChange.who + '因' + reg.lastChange.why + '，' + reg.lastChange.what + '。') : '街面平静。'),
        detail:'本地见闻', partial:false, truthRevealed:true, read:false, crisisId:'', routeId:''
      }, CAPS.news);
    }
    pushTrace(s, st, 'news', '在「' + regionLabel(cur.locId) + '」打听本地消息' + (revealed ? '，核实了 ' + revealed + ' 条传闻' : '') + '。', cur.worldId, cur.locId);
    return { ok:true, text, timeApplied:true };
  }
  if(choiceId === 'remote'){
    if(!cur) return fail('需先踏入诸天界域');
    const loc = locDef(cur.worldId, cur.locId) || {};
    const hubs = ['仙城','黑市','古渡','观星台','信号塔','佛塔','帝台','时空裂隙','潮眼','镜湖'];
    if(hubs.indexOf(loc.type) < 0) return fail('此地没有驿馆或商队，听不到远方消息；可先回仙城或改用「打听本地」');
    if(!ensureClockDone(st, 'news:remote:' + cur.locId + ':' + month, month)) return fail('本月已听过远方消息，下月再来');
    if(num(s.stones, 0) < 2) return fail('听驿馆消息要 2 灵石；灵石不够可先做工，或改用免费的「打听本地」');
    setStones(s, -2);
    advanceClock(s, 1, '听远方消息');
    deliverNews(s, st, nowMonth(s));
    const others = worldIds().filter(w => w !== cur.worldId);
    let added = 0;
    for(let i = 0; i < 2 && others.length; i++){
      const wid = others[hash(seedOf(s) + '|remote:' + cur.locId + ':' + month + ':' + i) % others.length];
      const meta = worldMeta(wid);
      const wdef = worldDef(wid);
      const locs = wdef ? arr(wdef.locations) : [];
      if(!locs.length) continue;
      const l = locs[hash(seedOf(s) + '|rl|' + wid + month + i) % locs.length];
      const reg = regionRead(st, l.id);
      const last = reg && reg.lastChange;
      const sources = arr(meta.newsSources);
      const source = sources.length ? sources[hash(seedOf(s) + '|rs|' + wid + month + i) % sources.length] : '商队';
      const rel = (I.newsMeta()[source] || {}).reliability || 0.6;
      const id = 'nw_remote_' + hash(seedOf(s) + '|' + wid + l.id + month + i).toString(36);
      if(arr(st.news).some(n => n.id === id)) continue;
      pushCap(st.news, {
        id, at:month, arriveAt:month, worldId:wid, locId:l.id, source, reliability:Math.round(rel * 100) / 100, kind:'remote', title:last ? last.what : '远方近况',
        text:source + '提起：' + worldName(wid) + '「' + l.name + '」' + (last ? ('前些时候' + last.who + '因' + last.why + '，' + last.what + '，详情待核。') : '近来平静。'),
        detail:last ? ('第 ' + last.at + ' 月，' + last.who + '因' + last.why + '，' + last.what + '。') : '', partial:true, truthRevealed:false, read:false, crisisId:'', routeId:''
      }, CAPS.news);
      added++;
    }
    st.stats.newsHeard = Math.max(0, round(st.stats.newsHeard, 0) + added);
    pushTrace(s, st, 'news', '在「' + regionLabel(cur.locId) + '」驿馆花 2 灵石听了远方消息。', cur.worldId, cur.locId);
    return { ok:true, text:'你在驿馆坐了一个月，花 2 灵石听了 ' + added + ' 条远方消息（来源各异，真假待核）。', timeApplied:true };
  }
  return fail('没有这种打听方式');
}
function actRebuild(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const reg = ensureRegion(st, cur.locId);
  if(!reg) return fail('此处不明');
  const month = nowMonth(s);
  const stStr = regionState(reg);
  const hasCrisis = stStr === '受灾' || stStr === '重建' || stStr === '废墟' || !!reg.rebuild;
  const closedHere = Object.keys(st.routes || {}).filter(rid => {
    const row = st.routes[rid];
    if(!row || !row.closed) return false;
    const e = edgeMap()[rid];
    return e && (e.from.locId === cur.locId || e.to.locId === cur.locId || row.locId === cur.locId);
  });
  if(choiceId === 'help' || choiceId === 'fund'){
    if(!hasCrisis && !closedHere.length) return fail('此地暂无灾损或封路，无需重建');
    if(choiceId === 'fund' && num(s.stones, 0) < 10) return fail('出资助建需要 10 灵石');
    if(!ensureClockDone(st, 'rebuild:' + choiceId + ':' + cur.locId + ':' + month, month)) return fail('本月已为重建出过力，下月再来');
    if(choiceId === 'fund') setStones(s, -10);
    advanceClock(s, 1, choiceId === 'fund' ? '出资助建' : '参与重建');
    const gain = choiceId === 'fund' ? 35 : 25 + anyLawLevel(s, st, cur.worldId) * 5;
    if(!reg.rebuild) reg.rebuild = { progress:0, target:100, startedAt:month, lastAt:month, by:'' };
    reg.rebuild.progress = clamp(round(reg.rebuild.progress, 0) + gain, 0, 100);
    reg.rebuild.lastAt = nowMonth(s); reg.rebuild.by = 'player';
    if(!reg.rebuild.startedAt) reg.rebuild.startedAt = month;
    if(regionState(reg) === '受灾' || regionState(reg) === '废墟'){
      reg.state = '重建';
      reg.lastChange = { at:nowMonth(s), kind:'rebuild-start', what:'重建开工', why:'你与当地人一起清理废墟、搭起棚架', who:'你与当地人', actorIds:['player'] };
      pushCap(reg.history, reg.lastChange, CAPS.regionHistory);
    }
    const reopened = [];
    if(reg.rebuild.progress >= 100){
      const done = completeRebuild(s, st, cur.worldId, cur.locId, nowMonth(s), 'player', ['player']);
      if(done) done.reopened.forEach(rid => reopened.push(rid));
    }
    closedHere.forEach(rid => {
      const row = st.routes[rid];
      if(row && row.closed){
        row.progress = clamp(round(row.progress, 0) + (choiceId === 'fund' ? 30 : 22), 0, 100);
        if(row.progress >= 100){ const rf = reopenRoute(s, st, rid, nowMonth(s), 'player', '你参与修通道路'); if(rf) reopened.push(rid); }
      }
    });
    pushTrace(s, st, 'rebuild', '在' + worldName(cur.worldId) + '「' + regionLabel(cur.locId) + '」' + (choiceId === 'fund' ? '出资助建' : '参与重建') + '，进度 ' + (reg.rebuild ? reg.rebuild.progress : 100) + '%。', cur.worldId, cur.locId);
    const doneNow = !reg.rebuild;
    return { ok:true, text:'你在「' + regionLabel(cur.locId) + '」' + (choiceId === 'fund' ? '出了 10 灵石助建' : '出力参与重建') + ' 1 个月' + (doneNow ? '，当地已重归' + regionState(reg) + '！' : '，重建进度 ' + (reg.rebuild ? reg.rebuild.progress : 100) + '%。') + (reopened.length ? ' 封路已修通。' : ''), timeApplied:true };
  }
  if(choiceId === 'reopen'){
    if(!closedHere.length) return fail('此地没有封闭道路可修');
    const rid = closedHere[0];
    if(!ensureClockDone(st, 'reopen:' + rid + ':' + month, month)) return fail('本月已修过这条路，下月再来');
    advanceClock(s, 1, '修通道路');
    const row = st.routes[rid];
    row.progress = clamp(round(row.progress, 0) + 32, 0, 100);
    let reopened = false;
    if(row.progress >= 100){ const rf = reopenRoute(s, st, rid, nowMonth(s), 'player', '你亲手修通'); reopened = !!rf; }
    pushTrace(s, st, 'route', '在「' + regionLabel(cur.locId) + '」修路，进度 ' + row.progress + '%。', cur.worldId, cur.locId);
    const edge = edgeMap()[rid] || {};
    return { ok:true, text:'你在「' + regionLabel(cur.locId) + '」修了 1 个月路：' + (edge.name || rid) + (reopened ? ' 已恢复通行！' : ' 修复进度 ' + row.progress + '%。'), timeApplied:true };
  }
  return fail('没有这种重建方式');
}
function actRuin(s, st, choiceId){
  const cur = currentWorldNode(s, st);
  if(!cur) return fail('需先踏入诸天界域');
  const E = I.exploreApi();
  if(!E || typeof E.exploreLocation !== 'function') return fail('探索系统尚未载入');
  const loc = locDef(cur.worldId, cur.locId) || {};
  const ruinTypes = ['远古战场','禁地','深渊','隐藏洞府','宗门遗址','灵脉'];
  if(ruinTypes.indexOf(loc.type) < 0) return fail('此地没有可探的遗迹（可在远古战场、禁地、深渊、隐藏洞府、宗门遗址或灵脉探索）');
  const e = ensureExploreState(s);
  const ws = e && e.worlds && e.worlds[cur.worldId] ? e.worlds[cur.worldId] : null;
  if(!ws || !ws.discovered || !ws.discovered[cur.locId]) return fail('需先探明此处');
  if(ws.current !== cur.locId) return fail('需身处遗迹所在处方可探索');
  const mode = choiceId === 'bold' ? 'bold' : 'safe';
  if(mode === 'bold' && hpRatio(s) < 0.3) return fail('气血太低（不足三成），冒险深入恐有去无回；先休整或选稳健探索');
  const month = nowMonth(s);
  if(num(ws.discovered[cur.locId].lastExploreAt, 0) >= month) return fail('此处本月已探索过，下月再来');
  const res = E.exploreLocation(s, cur.locId, mode);
  if(!res || !res.ok) return fail((res && (res.msg || res.text)) || '这处遗迹暂时探不进去');
  st.stats.ruins = Math.max(0, round(st.stats.ruins, 0) + 1);
  pushTrace(s, st, 'ruin', '在' + worldName(cur.worldId) + '「' + regionLabel(cur.locId) + '」' + (mode === 'bold' ? '深入' : '稳健') + '探索遗迹。', cur.worldId, cur.locId);
  return { ok:true, text:res.text || '你探索了这处遗迹。', gains:res.gains || [], costs:res.costs || [], timeApplied:true, timeAppliedBy:'V10Explore.exploreLocation', delegated:res };
}

Object.assign(I, { dispatchAct, actDepart, actPlace, actWork, actNews, actRebuild, actRuin });
})();
