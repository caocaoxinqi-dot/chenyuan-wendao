/* 05 号线 · 界面渲染、交互与 CYOpen.worlds 导出 */
(function(){
'use strict';
const I = window.CYO5I = window.CYO5I || {};
const { num, round, clamp, esc, arr, obj, stateNow, nowMonth, worldIds, worldDef, locDef, findLoc, worldMeta, readSt, regionLabel, worldName, sameNode, nodeKey, knownNode, adjacentToKnown, planRoutes, offers, view, act, fail } = I;

let uiTab = 'travel';
let uiToast = '';
let uiSel = null;
let uiDest = null;
let uiWorld = '';

const CSS = '.cyo5-panel{font-size:13px;line-height:1.55;color:inherit;max-width:100%;box-sizing:border-box;overflow-x:hidden}'
+ '.cyo5-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px}'
+ '.cyo5-title{font-weight:700;font-size:16px;letter-spacing:.02em}'
+ '.cyo5-sub{font-size:11px;opacity:.7;margin-top:2px}'
+ '.cyo5-stats{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 8px}'
+ '.cyo5-chip{font-size:11px;padding:2px 8px;border-radius:9px;background:rgba(127,127,127,.14);white-space:nowrap}'
+ '.cyo5-tabs{display:flex;gap:6px;margin:8px 0 10px;flex-wrap:wrap}'
+ '.cyo5-tab{flex:1 1 0;min-height:40px;padding:6px 4px;border:1px solid rgba(127,127,127,.3);border-radius:8px;background:transparent;color:inherit;font:inherit;cursor:pointer;box-sizing:border-box}'
+ '.cyo5-tab.is-on{background:rgba(127,127,127,.22);font-weight:700}'
+ '.cyo5-tab:focus-visible,.cyo5-btn:focus-visible,.cyo5-node:focus-visible{outline:2px solid currentColor;outline-offset:2px}'
+ '.cyo5-card{border:1px solid rgba(127,127,127,.24);border-radius:10px;padding:8px 10px;margin:8px 0;background:rgba(127,127,127,.05);box-sizing:border-box}'
+ '.cyo5-card h4{margin:0 0 4px;font-size:13px}'
+ '.cyo5-muted{opacity:.72;font-size:11px}'
+ '.cyo5-notice{font-size:11.5px;padding:6px 8px;border-left:3px solid currentColor;background:rgba(127,127,127,.1);margin:6px 0;border-radius:0 6px 6px 0}'
+ '.cyo5-list{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}'
+ '.cyo5-btn{display:block;width:100%;text-align:left;min-height:44px;padding:8px 10px;border:1px solid rgba(127,127,127,.3);border-radius:9px;background:transparent;color:inherit;font:inherit;cursor:pointer;box-sizing:border-box;word-break:break-word}'
+ '.cyo5-btn.is-locked{opacity:.62}'
+ '.cyo5-btn small{display:block;font-size:11px;opacity:.78;margin-top:2px;line-height:1.4}'
+ '.cyo5-close{width:auto;min-height:36px;padding:4px 12px;flex:0 0 auto}'
+ '.cyo5-map{position:relative;width:100%;height:280px;border:1px solid rgba(127,127,127,.22);border-radius:10px;overflow:hidden;margin-top:6px;box-sizing:border-box}'
+ '.cyo5-map svg{position:absolute;left:0;top:0;width:100%;height:100%}'
+ '.cyo5-node{position:absolute;transform:translate(-50%,-50%);min-width:48px;min-height:44px;max-width:86px;padding:2px 4px;border-radius:8px;border:1px solid rgba(127,127,127,.45);background:rgba(20,20,20,.32);color:inherit;font-size:10px;line-height:1.15;cursor:pointer;box-sizing:border-box;word-break:break-word}'
+ '.cyo5-node.is-on{outline:2px solid currentColor;outline-offset:1px;font-weight:700}'
+ '.cyo5-node.is-fog{opacity:.55;border-style:dashed}'
+ '.cyo5-node.is-adj{border-color:currentColor}'
+ '.cyo5-bar{height:6px;border-radius:3px;background:rgba(127,127,127,.22);overflow:hidden;margin:4px 0}'
+ '.cyo5-bar>i{display:block;height:100%;background:currentColor;opacity:.65}'
+ '.cyo5-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}'
+ '.cyo5-toast{position:sticky;bottom:0;margin:8px 0;padding:7px 9px;border-radius:8px;background:rgba(127,127,127,.24);font-size:12px;z-index:2}'
+ '.cyo5-legs{margin:4px 0 0;padding-left:18px;font-size:12px}'
+ '.cyo5-legs li{margin:2px 0}'
+ '.cyo5-worldgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:6px}'
+ '.cyo5-worldgrid .cyo5-btn{min-height:44px;font-size:12px}'
+ '.cyo5-worldgrid .cyo5-btn.is-on{background:rgba(127,127,127,.22);font-weight:700}'
+ '.cyo5-worldgrid .cyo5-btn.is-known{border-color:currentColor}'
+ '@media (max-width:430px){.cyo5-map{height:264px}.cyo5-panel{font-size:12.5px}}';

function ensureStyles(){
  try {
    if(document.getElementById('cyo5Styles')) return;
    const st = document.createElement('style');
    st.id = 'cyo5Styles';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  } catch(_){ void 0; }
}
function prefLabel(pref){
  if(pref === 'fastest') return '最快';
  if(pref === 'cheapest') return '最省';
  if(pref === 'safest') return '最稳';
  return '备选';
}
function choiceButton(offerId, ch){
  const meta = [];
  if(ch.months) meta.push(ch.months + ' 月');
  arr(ch.costs).forEach(c => meta.push(c));
  return '<li><button type="button" class="cyo5-btn' + (ch.locked ? ' is-locked' : '') + '" data-cyo5="choice" data-offer="' + esc(offerId) + '" data-choice="' + esc(ch.id) + '"' + (ch.locked ? ' aria-disabled="true"' : '') + '>'
    + '<span>' + esc(ch.label) + '</span>'
    + (meta.length ? '<small>' + esc(meta.join(' · ')) + '</small>' : '')
    + (ch.note ? '<small>' + esc(ch.note) + '</small>' : '')
    + (ch.requires ? '<small>条件：' + esc(ch.requires) + '</small>' : '')
    + '</button></li>';
}
function offerBlock(offer, listKey){
  if(!offer) return '';
  const rows = arr(offer.choices).map(ch => choiceButton(offer.id, ch)).join('');
  return '<div class="cyo5-card" data-cyo5card="' + esc(offer.id) + '"><h4>' + esc(offer.title) + '</h4>'
    + '<div class="cyo5-muted">' + esc(offer.where || '') + '</div>'
    + '<ul class="cyo5-list" data-cyo5list="' + esc(listKey || offer.id) + '">' + (rows || '<li class="cyo5-muted">暂无可选项</li>') + '</ul></div>';
}
function findOffer(list, id){ return arr(list).find(o => o.id === id) || null; }
function headerHtml(v){
  const chips = [];
  chips.push('所在：' + v.label);
  chips.push('第 ' + v.month + ' 月');
  chips.push('灵石 ' + round(v.player && v.player.stones, 0));
  chips.push('气血 ' + round(v.player && v.player.hp, 0) + '/' + round(v.player && v.player.maxHp, 100));
  chips.push('心魔 ' + round(v.player && v.player.heartDemon, 0));
  if(v.home) chips.push('落脚：' + (v.home.name || regionLabel(v.home.locId)) + (v.home.here ? '（此处）' : ''));
  if(v.journey) chips.push('行程：' + (v.journey.status === 'stopped' ? '暂停' : '进行中') + ' ' + v.journey.idx + '/' + v.journey.total);
  return '<div class="cyo5-head"><div><div class="cyo5-title">诸天行旅</div><div class="cyo5-sub">十三界自由旅行与世界演变 · 第 ' + v.month + ' 月</div></div>'
    + '<button type="button" class="cyo5-btn cyo5-close" data-cyo5="close">收起</button></div>'
    + '<div class="cyo5-stats">' + chips.map(c => '<span class="cyo5-chip">' + esc(c) + '</span>').join('') + '</div>'
    + (v.legacy && v.legacy.mismatch ? '<div class="cyo5-notice">乡里真值：' + esc(v.legacy.birthRegionName || v.legacy.label) + '（旧图作「' + esc(v.legacy.v3Name) + '」）。本面板按出生乡里显示，公共状态栏待 10 号同源接入。</div>' : '');
}
function tabsHtml(cur){
  const tabs = [['travel','行旅'], ['life','生计'], ['law','法则'], ['news','消息']];
  return '<div class="cyo5-tabs" role="tablist">' + tabs.map(t => '<button type="button" class="cyo5-tab' + (t[0] === cur ? ' is-on' : '') + '" role="tab" aria-selected="' + (t[0] === cur ? 'true' : 'false') + '" data-cyo5="tab" data-cyo5tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
}
function bar(pct){
  return '<div class="cyo5-bar"><i style="width:' + clamp(round(pct, 0), 0, 100) + '%"></i></div>';
}
function currentCard(v){
  if(!v.world || !v.location) return '';
  const r = v.region;
  return '<div class="cyo5-card" data-cyo5card="current"><h4>' + esc(v.world.name) + ' · ' + esc(v.location.locName) + '</h4>'
    + '<div class="cyo5-muted">' + esc(v.world.law) + ' · ' + esc(v.location.type || '') + ' · 危险 ' + round(v.location.danger, 0) + ' · ' + esc(v.world.rule || '') + '</div>'
    + '<div style="margin-top:4px">' + esc(v.world.ruleDesc || '') + '</div>'
    + (v.location.desc ? '<div class="cyo5-muted" style="margin-top:4px">' + esc(v.location.desc) + '</div>' : '')
    + (r ? '<div style="margin-top:6px"><div class="cyo5-row"><span class="cyo5-chip">' + esc(r.state) + '</span><span class="cyo5-muted">繁荣 ' + r.prosperity + '% · 危险偏移 ' + (r.dangerDelta > 0 ? '+' : '') + r.dangerDelta + ' · 人口约 ' + r.pop + '</span></div>' + bar(r.prosperity) + '</div>' : '')
    + (v.conflict ? '<div class="cyo5-muted">地方矛盾：' + esc(v.conflict.name) + ' · ' + esc(v.conflict.stage) + '（张力 ' + round(v.conflict.tension, 0) + '/100）</div>' : '')
    + '</div>';
}
function journeyCard(v, offers){
  const j = v.journey;
  if(!j) return '';
  const route = findOffer(offers, 'worlds.route');
  const controls = route ? arr(route.choices).filter(c => c.id === 'continue' || c.id === 'stop' || c.id === 'turnback' || c.id === 'abort' || /^reroute:/.test(c.id)) : [];
  const legs = arr(j.legs).map((l, i) => '<li' + (i < j.idx ? ' style="opacity:.55"' : '') + '>' + (i === j.idx ? '<b>下一段：</b>' : '') + esc(l.name) + '（' + esc(regionLabel(l.from.locId)) + ' → ' + esc(l.toName || regionLabel(l.to.locId)) + '，' + l.months + ' 月' + (l.stones ? '，' + l.stones + ' 灵石' : '') + '，风险 ' + l.risk + (l.accessLabel ? '，' + esc(l.accessLabel) : '') + '）</li>').join('');
  return '<div class="cyo5-card" data-cyo5card="journey"><h4>进行中的行程 · ' + (j.status === 'stopped' ? '已暂停' : '行旅中') + '</h4>'
    + '<div class="cyo5-muted">自「' + esc(regionLabel(j.from.locId)) + '」往「' + esc(regionLabel((j.target || j.to).locId)) + '」，已走 ' + j.idx + '/' + j.total + ' 段，历时 ' + j.monthsSpent + ' 月、花 ' + j.stonesSpent + ' 灵石' + (j.turningBack ? '（折返中）' : '') + '</div>'
    + '<ol class="cyo5-legs">' + legs + '</ol>'
    + '<ul class="cyo5-list" data-cyo5list="journey">' + controls.map(c => choiceButton('worlds.route', c)).join('') + '</ul></div>';
}
function mapCard(s, v){
  if(!v.world || !v.position || !v.position.worldId) return '';
  const w = worldDef(v.world.id);
  const locs = w ? arr(w.locations) : [];
  if(!locs.length) return '';
  const st = readSt(s);
  const pos = {};
  locs.forEach((l, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    pos[l.id] = { x: 16 + col * 34, y: 18 + row * 32 };
  });
  let lines = '';
  locs.forEach(l => {
    arr(l.links).forEach(bid => {
      if(!(l.id < bid)) return;
      const a = pos[l.id], b = pos[bid];
      if(!a || !b) return;
      lines += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(127,127,127,.42)" stroke-width="0.5" />';
    });
  });
  let nodes = '';
  locs.forEach(l => {
    const n = { worldId:v.world.id, locId:l.id };
    const isKnown = knownNode(s, n, st);
    const isCur = sameNode(n, v.position);
    const isAdj = !isKnown && adjacentToKnown(s, n, st);
    const isSel = !!(uiSel && uiSel.worldId === n.worldId && uiSel.locId === n.locId);
    const cls = 'cyo5-node' + (isCur || isSel ? ' is-on' : '') + (isKnown || isCur ? '' : ' is-fog') + (isAdj ? ' is-adj' : '');
    const txt = isKnown || isCur ? l.name : (isAdj ? '？相邻' : '？');
    nodes += '<button type="button" class="' + cls + '" style="left:' + pos[l.id].x + '%;top:' + pos[l.id].y + '%" data-cyo5="node" data-w="' + esc(v.world.id) + '" data-l="' + esc(l.id) + '" aria-pressed="' + (isCur || isSel ? 'true' : 'false') + '" aria-label="' + esc(l.name + (isCur ? '（当前）' : (isKnown ? '（已探明）' : (isAdj ? '（相邻未探明）' : '（迷雾）')))) + '">' + esc(txt) + '</button>';
  });
  return '<div class="cyo5-card" data-cyo5card="map"><h4>' + esc(v.world.name) + ' · 界内舆图</h4>'
    + '<div class="cyo5-muted">已探明 ' + locs.filter(l => knownNode(s, { worldId:v.world.id, locId:l.id }, st)).length + '/' + locs.length + ' 处。点地点可查看或设目的地；实线为常路，虚线为未探明方向。</div>'
    + '<div class="cyo5-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' + nodes + '</div></div>';
}
function selectedCard(s, v){
  if(!v.world || !v.position || !v.position.worldId) return '';
  const w = worldDef(v.world.id);
  const locs = w ? arr(w.locations) : [];
  const curNode = { worldId:v.world.id, locId:v.position.locId };
  const sel = uiSel && uiSel.worldId === v.world.id ? { worldId:uiSel.worldId, locId:uiSel.locId } : curNode;
  const loc = locs.find(l => l.id === sel.locId);
  if(!loc) return '';
  const st = readSt(s);
  const isKnown = knownNode(s, sel, st);
  const isCur = sameNode(sel, curNode);
  const isAdj = !isKnown && adjacentToKnown(s, sel, st);
  if(isCur){
    return '<div class="cyo5-card" data-cyo5card="selected"><h4>当前所在 · ' + esc(loc.name) + '</h4>'
      + '<div class="cyo5-muted">' + esc(loc.type) + ' · 危险 ' + round(loc.danger, 0) + '</div>'
      + (loc.desc ? '<div style="margin-top:4px">' + esc(loc.desc) + '</div>' : '') + '</div>';
  }
  if(!isKnown && !isAdj){
    return '<div class="cyo5-card" data-cyo5card="selected"><h4>未探明之地</h4><div class="cyo5-muted">此处尚在迷雾中，需先从相邻已探明地点过去，或在本界仙城打听消息探明相邻去处。</div></div>';
  }
  return '<div class="cyo5-card" data-cyo5card="selected"><h4>' + esc(isKnown ? loc.name : '未知之地（相邻）') + '</h4>'
    + (isKnown ? '<div class="cyo5-muted">' + esc(loc.type) + ' · 危险 ' + round(loc.danger, 0) + '</div>' + (loc.desc ? '<div style="margin-top:4px">' + esc(loc.desc) + '</div>' : '') : '<div class="cyo5-muted">相邻未探明：可直接设为目的地启程探索，抵达后自动记入舆图。</div>')
    + '<div class="cyo5-row" style="margin-top:6px"><button type="button" class="cyo5-btn" style="width:auto" data-cyo5="dest" data-w="' + esc(sel.worldId) + '" data-l="' + esc(sel.locId) + '">设为目的并规划路线</button></div></div>';
}
function regionCard(v){
  const r = v.region;
  if(!r) return '';
  const hist = arr(r.history).slice().reverse().map(h => '<li>第 ' + round(h.at, 0) + ' 月 · ' + esc(h.who || '') + ' · ' + esc(h.what || '') + (h.why ? '（' + esc(h.why) + '）' : '') + '</li>').join('');
  const revisits = v.lastRevisit && arr(v.lastRevisit.entries).length
    ? '<div class="cyo5-notice">上次到访后本地发生：' + arr(v.lastRevisit.entries).map(h => '第 ' + round(h.at, 0) + ' 月 ' + esc(h.who || '') + ' ' + esc(h.what || '') + '（' + esc(h.why || '') + '）').join('；') + '</div>' : '';
  return '<div class="cyo5-card" data-cyo5card="region"><h4>本地风物 · ' + esc(r.name) + '</h4>'
    + '<div class="cyo5-row"><span class="cyo5-chip">' + esc(r.state) + '</span><span class="cyo5-muted">繁荣 ' + r.prosperity + '% · 危险偏移 ' + (r.dangerDelta > 0 ? '+' : '') + r.dangerDelta + ' · 到访 ' + r.visits + ' 次</span></div>'
    + (r.rebuild ? '<div class="cyo5-muted">重建进度 ' + r.rebuild.progress + '/' + r.rebuild.target + '（预计第 ' + r.rebuild.startedAt + ' 月开工）</div>' + bar(r.rebuild.progress) : '')
    + (r.rebuiltAt ? '<div class="cyo5-muted">最近重建完成：第 ' + r.rebuiltAt + ' 月（' + (r.rebuiltBy === 'player' ? '你参与' : '当地人') + '）</div>' : '')
    + (r.closure ? '<div class="cyo5-muted">附近封路：' + esc(r.closure.reason) + '，至第 ' + r.closure.until + ' 月</div>' : '')
    + (r.lastChange ? '<div class="cyo5-notice">最近变故：第 ' + round(r.lastChange.at, 0) + ' 月，' + esc(r.lastChange.who) + '因' + esc(r.lastChange.why) + '，' + esc(r.lastChange.what) + '</div>' : '')
    + revisits
    + (hist ? '<div class="cyo5-muted" style="margin-top:4px">地方史（何时 · 为何 · 谁）：</div><ul class="cyo5-legs">' + hist + '</ul>' : '<div class="cyo5-muted">本地暂无大事记载。</div>')
    + '</div>';
}
function closuresCard(v){
  if(!arr(v.closures).length) return '';
  const rows = v.closures.map(c => '<li><b>' + esc(c.name) + '</b>：' + esc(c.reason) + '，第 ' + c.since + ' 月起封闭，预计第 ' + c.until + ' 月重开；修复进度 ' + c.progress + '%' + bar(c.progress) + '</li>').join('');
  return '<div class="cyo5-card" data-cyo5card="closures"><h4>封路与恢复</h4><ul class="cyo5-legs">' + rows + '</ul><div class="cyo5-muted">封路到期会自动重开；也可在封路地点参与重建或修路提前恢复。</div></div>';
}
function knownRoutesCard(v){
  const rows = arr(v.knownRoutes).map(r => {
    const status = r.closed ? ('封闭至第 ' + r.closure.until + ' 月（进度 ' + r.closure.progress + '%）') : (r.lawsOk ? (r.available ? '可通行' : '条件未足') : ('未通：' + r.reqText));
    return '<li><b>' + esc(r.name) + '</b>（' + esc(r.kind) + '）' + esc(r.fromName) + ' → ' + esc(r.toName) + ' · ' + r.months + ' 月 · ' + r.stones + ' 灵石 · 风险 ' + r.risk + ' · ' + esc(status) + (r.closed ? bar(r.closure.progress) : '') + '</li>';
  }).join('');
  return '<div class="cyo5-card" data-cyo5card="routes"><h4>已知道路图（跨界）</h4>' + (rows ? '<ul class="cyo5-legs">' + rows + '</ul>' : '<div class="cyo5-muted">尚未探明跨界通路；可先在本界探路或到仙城打听消息。</div>') + '</div>';
}
function worldsCard(v){
  const cur = v.position && v.position.worldId ? v.position.worldId : '';
  const focus = uiWorld || cur;
  const buttons = arr(v.worldsOverview).map(w => {
    const cls = 'cyo5-btn' + (w.known ? ' is-known' : '') + (w.id === focus ? ' is-on' : '');
    return '<li><button type="button" class="' + cls + '" data-cyo5="world" data-w="' + esc(w.id) + '">' + esc(w.name) + '<small>' + (w.known ? ('已探明 ' + w.discovered + '/' + w.total) : '未探明') + ' · 法则 ' + esc(w.lawName) + ' ' + w.lawLevel + ' 级 · 矛盾' + esc(w.conflictStage) + (w.closedRoutes ? ' · 封路 ' + w.closedRoutes : '') + '</small></button></li>';
  }).join('');
  let detail = '';
  if(focus){
    const ow = arr(v.worldsOverview).find(w => w.id === focus);
    const wr = arr(v.knownRoutes).filter(r => r.from.worldId === focus || r.to.worldId === focus);
    const meta = worldMeta(focus);
    detail = '<div class="cyo5-notice" data-cyo5worlddetail="' + esc(focus) + '"><b>' + esc(ow ? ow.name : worldName(focus)) + '</b>：' + (ow && ow.known ? ('已探明 ' + ow.discovered + '/' + ow.total + ' 处') : '尚未踏足') + '；重要度 ' + num(meta.importance, 3) + '；法则「' + esc((meta.lawMechanic || {}).name || '') + '」' + (ow ? ow.lawLevel : 0) + ' 级；矛盾「' + esc((meta.conflict || {}).name || '') + '」' + esc(ow ? ow.conflictStage : '') + '（张力 ' + (ow ? ow.conflictTension : '') + '）。'
      + (wr.length ? ' 相关通路：' + wr.map(r => esc(r.name) + '[' + (r.closed ? '封闭' : (r.lawsOk ? '通' : '法则未通')) + ']').join('、') + '。' : ' 暂无已知通路。')
      + ' 消息来源：' + esc(arr(meta.newsSources).join('、')) + '。</div>';
  }
  return '<div class="cyo5-card" data-cyo5card="worlds"><h4>十三界总览与通路</h4><ul class="cyo5-list cyo5-worldgrid" data-cyo5list="worlds">' + buttons + '</ul>' + detail + '</div>';
}
function plannerCard(s, v){
  const cur = v.position && v.position.worldId ? { worldId:v.position.worldId, locId:v.position.locId } : null;
  if(!cur) return '';
  const dests = arr(v.destinations).map(d => {
    const on = uiDest && uiDest.worldId === d.worldId && uiDest.locId === d.locId;
    return '<li><button type="button" class="cyo5-btn' + (on ? ' is-on' : '') + '" data-cyo5="dest" data-w="' + esc(d.worldId) + '" data-l="' + esc(d.locId) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(d.label) + '<small>' + esc(d.known ? (d.type + ' · 危险 ' + d.danger) : '相邻迷雾 · 可探索') + '</small></button></li>';
  }).join('');
  let planHtml = '';
  if(uiDest){
    const st = readSt(s);
    const plans = planRoutes(s, cur, uiDest, { st, maxPlans:3 });
    if(!plans.length){
      planHtml = '<div class="cyo5-notice" data-cyo5plans="none">暂时没有可通行的路线：可能封路、法则未通或路资不足。可先做工攒灵石、打听消息或等封路重开。</div>';
    } else {
      planHtml = '<div class="cyo5-muted" style="margin-top:6px">往「' + esc(regionLabel(uiDest.locId)) + '」的可行方案：</div><ul class="cyo5-list" data-cyo5list="plans">' + plans.map(p => {
        const legs = p.legs.map((l, i) => '<li>' + esc(l.name) + '（' + esc(regionLabel(l.from.locId)) + ' → ' + esc(l.toName || regionLabel(l.to.locId)) + '，' + l.months + ' 月' + (l.stones ? '，' + l.stones + ' 灵石' : '') + '，风险 ' + l.risk + (l.accessLabel ? '，' + esc(l.accessLabel) : '') + '）</li>').join('');
        return '<li><div class="cyo5-card"><h4>' + esc(prefLabel(p.pref)) + '方案 · ' + p.legsCount + ' 段 · ' + p.months + ' 月 · ' + p.stones + ' 灵石 · 风险 ' + p.risk + '</h4>'
          + '<ol class="cyo5-legs">' + legs + '</ol>'
          + (p.conditions.length ? '<div class="cyo5-muted">条件：' + esc(p.conditions.join('；')) + '</div>' : '')
          + '<div style="margin-top:6px"><button type="button" class="cyo5-btn" data-cyo5="choice" data-offer="worlds.route" data-choice="journey:' + esc(uiDest.worldId + ':' + uiDest.locId + ':' + p.pref) + '">启程往「' + esc(regionLabel(uiDest.locId)) + '」（' + esc(prefLabel(p.pref)) + '，多段可停留折返）</button></div></div></li>';
      }).join('') + '</ul>';
    }
  }
  return '<div class="cyo5-card" data-cyo5card="planner"><h4>多段行程规划</h4>'
    + '<div class="cyo5-muted">选一个已知或相邻目的地，查看最快、最省、最稳三种走法与总耗时、总路资、风险与条件。</div>'
    + '<ul class="cyo5-list" data-cyo5list="dest">' + (dests || '<li class="cyo5-muted">暂无可选目的地</li>') + '</ul>' + planHtml + '</div>';
}
function travelTab(s, v, list){
  if(v.layer !== 'worlds' || !v.position || !v.position.worldId){
    const dep = findOffer(list, 'worlds.depart');
    return '<div class="cyo5-card"><h4>尚未入界</h4><div class="cyo5-muted">你目前在「' + esc(v.label) + '」（' + (v.layer === 'birth' ? '出生乡里' : '凡尘旧图') + '）。启程踏入诸天界域后，可自由旅行十三界、做工、打听消息与参与地方变化。</div></div>'
      + (dep ? offerBlock(dep, 'depart') : '<div class="cyo5-notice">诸天界门尚未显化。</div>');
  }
  const route = findOffer(list, 'worlds.route');
  let routeChoices = route ? arr(route.choices) : [];
  if(v.journey) routeChoices = routeChoices.filter(c => !(c.id === 'continue' || c.id === 'stop' || c.id === 'turnback' || c.id === 'abort' || /^reroute:/.test(c.id)));
  const routeCard = routeChoices.length ? '<div class="cyo5-card" data-cyo5card="route"><h4>' + esc(v.journey ? '就地可做的事' : '可走路线与行程') + '</h4><ul class="cyo5-list" data-cyo5list="route">' + routeChoices.map(c => choiceButton('worlds.route', c)).join('') + '</ul></div>' : '';
  return currentCard(v) + journeyCard(v, list) + mapCard(s, v) + selectedCard(s, v) + regionCard(v) + closuresCard(v) + routeCard + plannerCard(s, v) + knownRoutesCard(v) + worldsCard(v);
}
function lifeTab(s, v, list){
  if(v.layer !== 'worlds' || !v.position || !v.position.worldId){
    return '<div class="cyo5-card"><h4>尚未入界</h4><div class="cyo5-muted">先在「行旅」页启程踏入诸天界域，才可做工谋生、落脚安家与参与重建。</div></div>';
  }
  let html = '';
  ['worlds.place','worlds.work','worlds.rebuild','worlds.ruin','worlds.survive'].forEach(id => {
    const o = findOffer(list, id);
    if(o) html += offerBlock(o);
  });
  return html + regionCard(v) + closuresCard(v);
}
function lawTab(s, v, list){
  if(v.layer !== 'worlds' || !v.position || !v.position.worldId){
    return '<div class="cyo5-card"><h4>尚未入界</h4><div class="cyo5-muted">踏入诸天界域后，可在各界修习当地法则、调停或介入地方矛盾。</div></div>';
  }
  let html = '';
  if(v.law){
    html += '<div class="cyo5-card" data-cyo5card="law"><h4>此界法则 · ' + esc(v.law.name) + '</h4>'
      + '<div class="cyo5-muted">' + esc(v.world ? v.world.law : '') + ' · 第 ' + v.law.level + '/' + v.law.maxLevel + ' 级 · 修行耗 1 ' + esc(v.law.resName) + '（现有 ' + v.law.res + '）' + (v.law.costBag ? ' 或 1 份' + esc(v.law.costBag) : '') + '</div>'
      + bar(v.law.level / Math.max(1, v.law.maxLevel) * 100)
      + '<div style="margin-top:4px">' + esc(v.law.desc) + '</div>'
      + '<div class="cyo5-muted" style="margin-top:4px">效果：' + esc(v.law.effectDesc) + '</div></div>';
  }
  const lawOffer = findOffer(list, 'worlds.law');
  if(lawOffer) html += offerBlock(lawOffer);
  else html += '<div class="cyo5-notice">此界法则已修至圆满。</div>';
  if(v.conflict){
    const sides = arr(v.conflict.sides).map(sd => '<span class="cyo5-chip">' + esc(sd.name) + '</span>').join('');
    const hist = arr(v.conflict.history).slice().reverse().map(h => '<li>第 ' + round(h.at, 0) + ' 月 · ' + esc(h.who || '') + ' · ' + esc(h.what || '') + (h.why ? '（' + esc(h.why) + '）' : '') + '</li>').join('');
    html += '<div class="cyo5-card" data-cyo5card="conflict"><h4>地方矛盾 · ' + esc(v.conflict.name) + '</h4>'
      + '<div class="cyo5-muted">' + esc(v.conflict.desc) + '</div>'
      + '<div class="cyo5-row" style="margin-top:4px">' + sides + '<span class="cyo5-chip">' + esc(v.conflict.stage) + '</span><span class="cyo5-muted">张力 ' + round(v.conflict.tension, 0) + '/100</span></div>'
      + bar(v.conflict.tension)
      + (v.conflict.side ? '<div class="cyo5-muted">你此前偏向：' + esc(((arr(v.conflict.sides).find(sd => sd.id === v.conflict.side)) || {}).name || v.conflict.side) + '</div>' : '')
      + (hist ? '<ul class="cyo5-legs">' + hist + '</ul>' : '')
      + (v.conflict.resolvedAt ? '<div class="cyo5-notice">两方已于第 ' + v.conflict.resolvedAt + ' 月和解。</div>' : '')
      + '</div>';
  }
  const confOffer = findOffer(list, 'worlds.conflict');
  if(confOffer) html += offerBlock(confOffer);
  if(v.world){
    html += '<div class="cyo5-card" data-cyo5card="worldinfo"><h4>界域风土 · ' + esc(v.world.name) + '</h4>'
      + '<div class="cyo5-muted">重要度 ' + v.world.importance + '/5 · ' + esc(v.world.regionName) + ' · 界内行路 ' + v.world.timeCost + ' 月/段 · 行路耗气血 ' + v.world.moveHp + ' · 心魔 +' + v.world.heartPerMove + '</div>'
      + '<div class="cyo5-muted">生计：' + esc(arr(v.world.livelihoods).map(l => l.name).join('、')) + ' · 消息来源：' + esc(arr(v.world.newsSources).join('、')) + '</div></div>';
  }
  return html;
}
function newsTab(s, v, list){
  let html = '';
  const no = findOffer(list, 'worlds.news');
  if(no) html += offerBlock(no);
  else html += '<div class="cyo5-card"><h4>消息与见闻</h4><div class="cyo5-muted">需先踏入诸天界域才能打听消息。</div></div>';
  if(v.pendingCount > 0){
    html += '<div class="cyo5-card" data-cyo5card="pending"><h4>途中的消息（' + v.pendingCount + ' 条）</h4><div class="cyo5-muted">消息按来源与路途远近陆续传来：' + arr(v.pendingSoon).map(p => esc(p.source) + '（' + esc(p.worldName) + '，预计第 ' + p.arriveAt + ' 月到）').join('；') + '</div></div>';
  }
  const newsRows = arr(v.news).map(n => '<li><div class="cyo5-card" data-cyo5news="' + esc(n.id) + '"><h4>' + esc(n.title) + ' · ' + esc(n.worldName) + '「' + esc(n.locName) + '」</h4>'
    + '<div class="cyo5-muted">' + esc(n.source) + ' · 可信度 ' + Math.round(n.reliability * 100) + '% · 第 ' + round(n.arrivedAt, 0) + ' 月收到' + (n.truthRevealed ? ' · 已核实' : ' · 传闻待核') + '</div>'
    + '<div style="margin-top:4px">' + esc(n.text) + '</div></div></li>').join('');
  html += '<div class="cyo5-card" data-cyo5card="news"><h4>诸天消息</h4>' + (newsRows ? '<ul class="cyo5-list" data-cyo5list="news">' + newsRows + '</ul>' : '<div class="cyo5-muted">还没有收到消息。</div>') + '</div>';
  const traceRows = arr(v.trace).map(t => '<li>第 ' + t.at + ' 月 · ' + esc(t.text) + '</li>').join('');
  html += '<div class="cyo5-card" data-cyo5card="trace"><h4>你的行旅足迹</h4>' + (traceRows ? '<ul class="cyo5-legs">' + traceRows + '</ul>' : '<div class="cyo5-muted">尚无足迹。</div>') + '</div>';
  return html;
}

function panelHtml(s, tab){
  s = stateNow(s);
  const v = view(s);
  const wanted = ['travel','life','law','news'];
  const cur = wanted.indexOf(tab) >= 0 ? tab : (wanted.indexOf(uiTab) >= 0 ? uiTab : 'travel');
  ensureStyles();
  const list = offers(s);
  const body = cur === 'life' ? lifeTab(s, v, list) : (cur === 'law' ? lawTab(s, v, list) : (cur === 'news' ? newsTab(s, v, list) : travelTab(s, v, list)));
  return '<section class="cyo5-panel" data-cyo5panel="main" data-cyo5tab="' + cur + '">'
    + headerHtml(v)
    + tabsHtml(cur)
    + (uiToast ? '<div class="cyo5-toast" data-cyo5toast="1" role="status">' + esc(uiToast) + '</div>' : '')
    + body
    + '</section>';
}
function cssEsc(v){ return String(v == null ? '' : v).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }
function activeKey(){
  const el = document.activeElement;
  if(!el || !el.getAttribute) return '';
  const kind = el.getAttribute('data-cyo5');
  if(!kind) return '';
  if(kind === 'choice') return '[data-cyo5="choice"][data-offer="' + cssEsc(el.getAttribute('data-offer')) + '"][data-choice="' + cssEsc(el.getAttribute('data-choice')) + '"]';
  if(kind === 'node' || kind === 'dest') return '[data-cyo5="' + kind + '"][data-w="' + cssEsc(el.getAttribute('data-w')) + '"][data-l="' + cssEsc(el.getAttribute('data-l')) + '"]';
  if(kind === 'world') return '[data-cyo5="world"][data-w="' + cssEsc(el.getAttribute('data-w')) + '"]';
  if(kind === 'tab') return '[data-cyo5tab="' + cssEsc(el.getAttribute('data-cyo5tab')) + '"]';
  if(kind === 'close') return '[data-cyo5="close"]';
  return '';
}
function refresh(preferSel){
  const root = document.querySelector('#modalRoot [data-cyo5panel="main"]');
  if(!root) return false;
  const s = stateNow();
  const oldKey = preferSel || activeKey();
  root.outerHTML = panelHtml(s, uiTab);
  if(oldKey){
    try { const el = document.querySelector('#modalRoot ' + oldKey); if(el && typeof el.focus === 'function') el.focus({ preventScroll:true }); } catch(_){ void 0; }
  }
  return true;
}
function closePanel(){
  try { if(typeof window.closeModal === 'function'){ window.closeModal(); return true; } } catch(_){ void 0; }
  try { const btn = document.querySelector('#modalRoot [data-close]'); if(btn && typeof btn.click === 'function'){ btn.click(); return true; } } catch(_){ void 0; }
  return false;
}
function openPanel(tab){
  const s = stateNow();
  if(!s || !s.created){ I.toastSafe('命途尚未落笔'); return false; }
  if(s.mortalDead){ I.toastSafe('此生已落幕，请先转世或传承'); return false; }
  if(tab && ['travel','life','law','news'].indexOf(tab) >= 0) uiTab = tab;
  uiToast = '';
  uiSel = null;
  uiDest = null;
  const v = view(s);
  uiWorld = v.position && v.position.worldId ? v.position.worldId : '';
  ensureStyles();
  bind();
  try {
    if(typeof window.openModal === 'function'){ window.openModal(panelHtml(s, uiTab), false); return true; }
  } catch(_){ void 0; }
  return false;
}
function saveSafe(){ try { if(typeof window.saveState === 'function') window.saveState(); } catch(_){ void 0; } }

function onClick(ev){
  const t = ev.target && ev.target.closest ? ev.target.closest('[data-cyo5]') : null;
  if(!t) return;
  const kind = t.getAttribute('data-cyo5');
  if(kind === 'close'){
    ev.preventDefault(); ev.stopPropagation();
    closePanel();
    return;
  }
  if(kind === 'tab'){
    ev.preventDefault(); ev.stopPropagation();
    const tab = t.getAttribute('data-cyo5tab') || 'travel';
    uiTab = ['travel','life','law','news'].indexOf(tab) >= 0 ? tab : 'travel';
    uiToast = '';
    refresh('[data-cyo5tab="' + uiTab + '"]');
    return;
  }
  if(kind === 'node'){
    ev.preventDefault(); ev.stopPropagation();
    const w = t.getAttribute('data-w'), l = t.getAttribute('data-l');
    if(!w || !l) return;
    uiSel = { worldId:w, locId:l };
    const s = stateNow();
    const v = view(s);
    const isCur = v.position && v.position.worldId === w && v.position.locId === l;
    if(!isCur && knownNode(s, { worldId:w, locId:l }, readSt(s))) uiDest = { worldId:w, locId:l };
    else if(!isCur && adjacentToKnown(s, { worldId:w, locId:l }, readSt(s))) uiDest = { worldId:w, locId:l };
    refresh('[data-cyo5="node"][data-w="' + cssEsc(w) + '"][data-l="' + cssEsc(l) + '"]');
    return;
  }
  if(kind === 'dest'){
    ev.preventDefault(); ev.stopPropagation();
    const w = t.getAttribute('data-w'), l = t.getAttribute('data-l');
    if(!w || !l) return;
    uiSel = { worldId:w, locId:l };
    uiDest = { worldId:w, locId:l };
    refresh('[data-cyo5="dest"][data-w="' + cssEsc(w) + '"][data-l="' + cssEsc(l) + '"]');
    try { const first = document.querySelector('#modalRoot [data-cyo5list="plans"] [data-cyo5="choice"]'); if(first && typeof first.focus === 'function') first.focus({ preventScroll:true }); } catch(_){ void 0; }
    return;
  }
  if(kind === 'world'){
    ev.preventDefault(); ev.stopPropagation();
    const w = t.getAttribute('data-w') || '';
    uiWorld = uiWorld === w ? '' : w;
    refresh('[data-cyo5="world"][data-w="' + cssEsc(w) + '"]');
    return;
  }
  if(kind === 'choice'){
    ev.preventDefault(); ev.stopPropagation();
    const offerId = t.getAttribute('data-offer') || '';
    const choiceId = t.getAttribute('data-choice') || '';
    const s = stateNow();
    const res = act(s, offerId, choiceId);
    if(res && res.ok){
      uiToast = res.text || '办妥了。';
      saveSafe();
      const v = view(s);
      if(v.position && v.position.worldId){
        if(!uiSel || uiSel.worldId !== v.position.worldId) uiSel = null;
        if(uiDest && v.position.worldId === uiDest.worldId && v.position.locId === uiDest.locId) uiDest = null;
        uiWorld = v.position.worldId;
      }
      const key = activeKey();
      if(!refresh(key)) refresh('');
    } else {
      uiToast = '未成：' + ((res && res.reason) || '条件不足');
      refresh(activeKey());
    }
    return;
  }
}
function onKeyDown(ev){
  const key = ev.key;
  if(key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return;
  const list = ev.target && ev.target.closest ? ev.target.closest('[data-cyo5list]') : null;
  if(!list) return;
  const items = Array.prototype.slice.call(list.querySelectorAll('button:not([disabled])'));
  if(!items.length) return;
  const idx = items.indexOf(ev.target);
  if(idx < 0) return;
  let next = idx;
  if(key === 'ArrowDown') next = Math.min(items.length - 1, idx + 1);
  if(key === 'ArrowUp') next = Math.max(0, idx - 1);
  if(key === 'Home') next = 0;
  if(key === 'End') next = items.length - 1;
  ev.preventDefault();
  if(items[next] && typeof items[next].focus === 'function') items[next].focus({ preventScroll:true });
}
let bound = false;
function bind(){
  if(bound || window.__cyo5Bound) return;
  bound = true;
  window.__cyo5Bound = true;
  document.addEventListener('click', onClick, false);
  document.addEventListener('keydown', onKeyDown, false);
}

/* ---------- 导出 CYOpen.worlds ---------- */
const api = {
  version:I.VERSION,
  ensure:function(s){ return I.ensure(s); },
  view:function(s){ return view(s); },
  offers:function(s){ return offers(s); },
  act:function(s, offerId, choiceId, ctx){ return act(s, offerId, choiceId, ctx); },
  consume:function(s, fact){ return I.consume(s, fact); },
  tick:function(s, month){ return I.tick(s, month); },
  openPanel:openPanel,
  panelHtml:panelHtml,
  locationTruth:function(s){ return I.locationTruth(s); },
  locationLabel:function(s){ return I.locationLabel(s); },
  reconcileBirth:function(s, opts){ return I.reconcileBirth(s, opts); },
  onLegacyTravel:function(s, fromId, toId){ return I.onLegacyTravel(s, fromId, toId); },
  onExploreMove:function(s, payload){ return I.onExploreMove(s, payload); },
  onReturn:function(s, payload){ return I.onReturn(s, payload); },
  validatePosition:function(s){ return I.validatePosition(s); },
  repairPosition:function(s){ return I.repairPosition(s); },
  planRoutes:function(s, from, to, opts){ return planRoutes(s, from, to, opts); },
  graph:function(){ return I.graph(); },
  validateGraph:function(){ return I.validateGraph(); },
  legacyMap:function(){
    const D = I.data() || {};
    return { legacyWorldLoc:D.LEGACY_WORLD_LOC || {}, legacyToWorld:D.LEGACY_TO_WORLD || {}, birthRegions:D.BIRTH_REGIONS || {} };
  },
  birthInfo:function(s){ return I.birthInfo(s); },
  edgeInfo:function(s, edgeId, fromNode, opts){
    const edge = I.edgeMap()[String(edgeId || '')];
    if(!edge) return null;
    return I.edgeBaseInfo(s, I.readSt(s), edge, fromNode || edge.from, opts || {});
  },
  nearby:function(s, node){
    const st = I.readSt(s);
    const n = node || I.currentWorldNode(s, st);
    if(!n) return [];
    return I.nearbyInfos(s, n, { st }).map(x => ({ id:x.id, name:x.name, kind:x.kind, to:x.to, toName:x.toName, toKnown:x.toKnown, months:x.months, stones:x.stones, risk:x.risk, mode:x.mode, access:x.access, accessLabel:x.accessLabel, closed:x.closed, available:x.available, reason:x.reason, conditions:x.conditions }));
  },
  internal:I
};
window.CYOpen = window.CYOpen || {};
window.CYOpen.worlds = api;
bind();

})();
