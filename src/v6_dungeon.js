(function(){
'use strict';
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function h01(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function pick(list, seed, key){ return list[Math.floor(h01(seed, key) * list.length) % list.length]; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }

const ENTRANCES = [
  { id:'outer', name:'外围旧宫', tone:'青石与旧机关', danger:2 },
  { id:'inner', name:'深层地脉', tone:'地火与守宫兽', danger:4 },
  { id:'ruin', name:'异常遗迹', tone:'断碑与残阵', danger:3 }
];
const HAZARDS = [
  { id:'stones', title:'落石廊', text:'头顶石缝不断落下碎石，脚下的旧砖一踩就陷。' },
  { id:'mist', title:'灰雾井', text:'井口浮着一层凉雾，靠近时连灯火都暗了一分。' },
  { id:'gear', title:'铜轮阵', text:'墙里的铜轮忽然转动，地面一格一格翻起尖刺。' },
  { id:'water', title:'倒流暗河', text:'暗河从低处往高处流，水面漂着不熄的冷火。' }
];
const RELICS = [
  { id:'bronze_lamp', name:'青铜照骨灯', text:'灯罩里没有油，灯芯却能把人的骨架照出一层淡金。' },
  { id:'jade_scale', name:'玉鳞残片', text:'残片贴在掌心会自己调整方向，像在寻找另一块同类。' },
  { id:'stone_key', name:'无齿石钥', text:'石钥没有齿，握久了却会记住持有者掌纹的温度。' },
  { id:'ink_map', name:'墨纹残图', text:'图上只有三座山，山之间画着一条会移动的细线。' },
  { id:'red_thread', name:'朱砂旧线', text:'旧线一端系着铜扣，另一端在风里始终指向地宫深处。' }
];
const CHOICE_POOL = [
  {
    title:'岔口的选择', text:'前方两条路都有人走过的痕迹，一条通向石门，一条通向水声。',
    options:[
      { label:'推开石门', sub:'得：遗物线索 · 失：惊动守宫兽' },
      { label:'沿水声绕行', sub:'得：地图认知 · 失：受寒气侵体' }
    ]
  },
  {
    title:'机关前的试探', text:'桥面只剩三块青砖还完整，桥下传来齿轮咬合的声响。',
    options:[
      { label:'踏着完整青砖过去', sub:'得：遗物 · 失：气血受损' },
      { label:'用长杆试出暗砖', sub:'得：机关图 · 失：耽误时辰' }
    ]
  },
  {
    title:'守宫兽的低吼', text:'黑影伏在残碑后，鼻息喷在石面上，留下两道潮湿的白痕。',
    options:[
      { label:'以火光引开它', sub:'得：遗物与材料 · 失：心魔 +1' },
      { label:'退回廊柱后等它离开', sub:'得：安全路线 · 失：错过一件遗物' }
    ]
  }
];

function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  if(!s.v6Dungeon || typeof s.v6Dungeon !== 'object') s.v6Dungeon = { activeRun:null, history:[], codex:{} };
  const d = s.v6Dungeon;
  if(!Array.isArray(d.history)) d.history = [];
  if(!d.codex || typeof d.codex !== 'object' || Array.isArray(d.codex)) d.codex = {};
  if(!('activeRun' in d)) d.activeRun = null;
  d.history = d.history.filter(x => x && typeof x === 'object').slice(0, 20);
  const keys = Object.keys(d.codex);
  if(keys.length > 24){
    keys.slice(0, keys.length - 24).forEach(k => { delete d.codex[k]; });
  }
  if(d.activeRun && (!Array.isArray(d.activeRun.nodes) || !d.activeRun.nodes.length)) d.activeRun = null;
  return d;
}

function makeRun(s, entrance){
  const d = ensure(s);
  const key = seedOf(s) + '|' + num(s.worldMonths,1) + '|' + (s.v6Life && s.v6Life.generation || 1) + '|' + entrance + '|' + (d.history[0] && d.history[0].lastChoice || 'none');
  const nodeCount = 6 + (hash(key + '|count') % 3);
  const keyCount = 2 + (hash(key + '|keys') % 2);
  const entranceDef = ENTRANCES.find(x => x.id === entrance) || ENTRANCES[0];
  const hazard = pick(HAZARDS, key, 'hazard');
  const relic = pick(RELICS, key, 'relic');
  const choiceDefs = [];
  for(let i = 0; i < keyCount; i++) choiceDefs.push(CHOICE_POOL[(hash(key + '|choice|' + i) + i) % CHOICE_POOL.length]);
  const nodes = [];
  const perFloor = Math.ceil(nodeCount / 3);
  let choiceCursor = 0;
  for(let i = 0; i < nodeCount; i++){
    const floor = Math.min(2, Math.floor(i / perFloor));
    let kind = 'passage';
    let title = floor === 0 ? '旧宫外廊' : floor === 1 ? '地脉回廊' : '守宫石室';
    let text = floor === 0 ? '石壁上还留着旧年刻痕，脚下的水迹一路通向更深处。' : floor === 1 ? '廊柱之间响着低沉的回声，空气里带着铁锈和潮土味。' : '石室中央立着一尊没有面孔的石像，石像脚下压着一只旧匣。';
    if(i === 1 || (i > 1 && i < nodeCount - 1 && (i % 3 === 1))){ kind = 'hazard'; title = hazard.title; text = hazard.text; }
    if(i >= 2 && i < nodeCount - 1 && choiceCursor < keyCount && (i === 2 || i === 4 || i === 5)){ kind = 'choice'; title = choiceDefs[choiceCursor].title; text = choiceDefs[choiceCursor].text; choiceCursor++; }
    if(i === nodeCount - 1){ kind = 'guardian'; title = '守宫兽'; text = '石室尽头的黑影缓缓站起，爪尖刮过石面，留下四道白痕。它守在遗物匣前，没有退路。'; }
    nodes.push({ id:'n' + i, floor, kind, title, text, resolved:false, options: kind === 'choice' ? choiceDefs[Math.max(0, choiceCursor - 1)].options : [
      { label:'稳住呼吸，继续向前', sub:'得：路线认知 · 失：气血消耗' },
      { label:'退回半步，先看清机关', sub:'得：机关线索 · 失：多耗时辰' }
    ] });
  }
  return {
    id:'dng_' + hash(key).toString(36), entrance:entranceDef.id, entranceName:entranceDef.name,
    startedAt:num(s.worldMonths,1), node:0, floor:0, nodes, keyChoices:keyCount, choices:[],
    rewards:[], costs:[], lastChoice:'none', relic:{ id:relic.id, name:relic.name, text:relic.text },
    hazard:{ id:hazard.id, title:hazard.title, text:hazard.text }, done:false
  };
}

function start(s, opts){
  opts = opts || {};
  const d = ensure(s);
  if(!d) return { ok:false, msg:'此行没有可探索的秘境。' };
  if(d.activeRun && !d.activeRun.done) return { ok:true, run:d.activeRun, resumed:true };
  const entrance = ENTRANCES.some(x => x.id === opts.entrance) ? opts.entrance : 'outer';
  d.activeRun = makeRun(s, entrance);
  return { ok:true, run:d.activeRun, resumed:false };
}

function finishRun(s, d, run){
  const relic = run.relic;
  const stoneGain = 18 + Math.floor(h01(seedOf(s), run.id + '|stones') * 22);
  const hpCost = 4 + Math.floor(h01(seedOf(s), run.id + '|hp') * 5);
  const heartCost = 1 + Math.floor(h01(seedOf(s), run.id + '|heart') * 2);
  const lifeCost = h01(seedOf(s), run.id + '|life') > 0.55 ? 1 : 0;
  s.stones = Math.max(0, Math.round(num(s.stones,0) + stoneGain));
  s.hp = Math.max(1, Math.round(num(s.hp,1) - hpCost));
  s.heartDemon = clamp(Math.round(num(s.heartDemon,0) + heartCost), 0, 100);
  if(lifeCost) s.lifespanBonusYears = Math.max(0, Math.round(num(s.lifespanBonusYears,0) - lifeCost));
  s.bag = s.bag || {};
  s.bag.jade = Math.max(0, Math.round(num(s.bag.jade,0) + 1));
  const months = 1 + (hash(run.id + '|months') % 2);
  if(window.V3 && typeof V3.advanceWorldTime === 'function') V3.advanceWorldTime(months, '万象秘境探索', { deferSave:true, checkLifespan:false });
  else { s.worldMonths = num(s.worldMonths,1) + months; s.ageMonths = num(s.ageMonths,0) + months; }
  const cx = d.codex[run.entrance] || { visits:0, cleared:0, best:0, relic:'' };
  cx.visits += 1; cx.cleared += 1; cx.best = Math.max(cx.best || 0, run.nodes.length); cx.relic = relic.name;
  d.codex[run.entrance] = cx;
  const gains = ['遗物：' + relic.name, '材料：玉髓碎片 ×1', '线索：' + run.hazard.title + '的机关纹', '灵石 +' + stoneGain, '地图认知：' + run.entranceName];
  const costs = ['气血 -' + hpCost, '心魔 +' + heartCost].concat(lifeCost ? ['寿元上限 -1 年'] : []).concat(['错过同期另一处旧事']);
  const row = {
    id:run.id, entrance:run.entrance, entranceName:run.entranceName, at:num(s.worldMonths,1), months,
    relic:relic.name, gains:gains.slice(), costs:costs.slice(), lastChoice:run.lastChoice || 'none',
    text:`你在${run.entranceName}里走完了${run.nodes.length}处节点，从守宫兽爪下带出${relic.name}。石室里的机关在身后重新合拢，${months}个月的工夫只换来这一件能带走的旧物，也换来一身难以立刻抹去的伤。`
  };
  d.history.unshift(row);
  d.history = d.history.slice(0, 20);
  d.activeRun = null;
  if(window.V6Discovery && V6Discovery.echo){
    V6Discovery.echo(s, 'v6_dungeon_' + run.entrance, '秘境带回的旧物', `你从${run.entranceName}带出${relic.name}，也把守宫兽的爪痕留在了身上。`, 5);
  }
  return { ok:true, done:true, result:row, gains:gains.slice(), costs:costs.slice() };
}

function resolve(s, idx){
  const d = ensure(s);
  if(!d || !d.activeRun) return { ok:false, msg:'当前没有正在进行的探索。' };
  const run = d.activeRun;
  if(run.done) return { ok:false, msg:'这次探索已经结束。' };
  const node = run.nodes[run.node];
  if(!node || node.resolved) return { ok:false, msg:'这处节点已经走过。' };
  const choice = Math.max(0, Math.min(1, Math.round(Number(idx) || 0)));
  const outcomeKey = seedOf(s) + '|' + run.id + '|' + node.id + '|' + choice;
  node.resolved = true;
  node.choice = choice;
  run.lastChoice = node.id + ':' + choice;
  if(node.kind === 'choice') run.choices.push(run.lastChoice);
  if(node.kind === 'hazard'){
    if(choice === 0){ run.rewards.push('机关纹路'); run.costs.push('气血 -1'); s.hp = Math.max(1, num(s.hp,1) - 1); }
    else { run.rewards.push('安全路线'); run.costs.push('多耗一炷香'); }
  } else if(node.kind === 'choice'){
    if(choice === 0){ run.rewards.push(node.title + '的遗物线索'); run.costs.push('守宫兽警觉'); }
    else { run.rewards.push(node.title + '的机关图'); run.costs.push('寒气侵体'); s.hp = Math.max(1, num(s.hp,1) - 1); }
  } else if(node.kind === 'guardian'){
    const fight = h01(outcomeKey, 'guardian') > 0.45;
    if(fight){ run.rewards.push('守宫兽退去'); run.costs.push('气血消耗'); }
    else { run.rewards.push('绕开守宫兽'); run.costs.push('错过部分材料'); }
  }
  run.node += 1;
  if(run.node >= run.nodes.length){
    run.done = true;
    return finishRun(s, d, run);
  }
  run.floor = run.nodes[run.node].floor;
  return { ok:true, done:false, node:run.nodes[run.node], run };
}

function tick(){ return 0; }

function historyHtml(d){
  if(!d.history.length) return '<div class="v6-empty">还没有走过秘境。第一次探索会留下遗物、代价与路线记忆。</div>';
  return '<div class="v6-history-list">' + d.history.slice(0, 5).map(row => '<div class="v6-history-row"><div><b>' + esc(row.entranceName) + ' · ' + esc(row.relic) + '</b><span>第 ' + esc(row.at) + ' 月 · ' + esc(row.months) + ' 月</span></div><small>' + esc(row.costs.join('，')) + '</small></div>').join('') + '</div>';
}

function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s,'dungeon')) return '';
  const d = ensure(s);
  const run = d.activeRun;
  let body = '';
  if(run){
    const node = run.nodes[run.node];
    const route = run.nodes.map((n, i) => '<span class="v6-route-node ' + (n.resolved ? 'done ' : '') + (i === run.node ? 'current ' : '') + 'floor-' + n.floor + '" title="' + esc(n.title) + '">' + esc(i + 1) + '</span>').join('<i>›</i>');
    body = '<div class="v6-dungeon-run"><div class="v6-kicker">第 ' + (run.floor + 1) + ' 层 · ' + esc(node.title) + '</div><div class="v6-route">' + route + '</div><p class="v6-prose-sm">' + esc(node.text) + '</p><div class="v6-choice-grid">' +
      (node.options || []).map((o, i) => '<button type="button" class="v6-choice-btn" data-v6d="go" data-i="' + i + '"><b>' + esc(o.label) + '</b><small>' + esc(o.sub) + '</small></button>').join('') +
      '</div><div class="v6-run-meta">已走 ' + esc(run.node) + ' / ' + esc(run.nodes.length) + ' 节点 · 关键选择 ' + esc(run.choices.length) + ' 次</div></div>';
  } else {
    body = '<div class="v6-kicker">万象秘境 · 活地宫</div><p class="v6-prose-sm">地宫会按这一世的命数、年月与入口重排。每次有三层、六到八处节点、两次以上关键选择、一道机关、一名守宫兽和一件可带走的遗物。退出后再进不会刷新同一趟路线。</p><div class="v6-choice-grid">' +
      ENTRANCES.map(e => '<button type="button" class="v6-choice-btn" data-v6d="start" data-entrance="' + e.id + '"><b>' + esc(e.name) + '</b><small>' + esc(e.tone) + ' · 危险 ' + e.danger + '</small></button>').join('') +
      '</div>';
  }
  const codexRows = ENTRANCES.map(e => { const cx = d.codex[e.id]; return cx ? '<span class="v6-chip">' + esc(e.name) + ' ' + esc(cx.visits) + ' 次</span>' : ''; }).filter(Boolean).join('');
  return '<section id="v6DungeonPanel" class="v6-panel">' + body + '<div class="v6-section-head"><b>地宫认知</b><span>' + (codexRows || '尚未留下道标') + '</span></div>' + historyHtml(d) + '</section>';
}

function refresh(s){
  const el = document.getElementById('v6DungeonPanel');
  if(!el) return;
  const modalBody = el.closest('.modal-body');
  const top = modalBody ? modalBody.scrollTop : 0;
  el.outerHTML = panelHtml(s);
  if(modalBody) modalBody.scrollTop = top;
}

function openPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s || !V6Discovery.isFound(s,'dungeon')) return false;
  ensure(s); V6Discovery.markIntroduced(s,'dungeon');
  if(window.openModal) openModal('<div class="modal-head"><h2>万象秘境 · 活地宫</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v6-modal-body">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起秘境</button></div>');
  return true;
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v6d]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = typeof state !== 'undefined' ? state : null;
  if(!s) return;
  if(el.dataset.v6d === 'start'){ start(s, { entrance:el.dataset.entrance }); }
  else if(el.dataset.v6d === 'go'){ resolve(s, Number(el.dataset.i) || 0); }
  if(window.saveState) saveState();
  refresh(s);
  if(window.__v6AfterAction) window.__v6AfterAction();
}

function boot(){
  document.addEventListener('click', handleClick, true);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V6Dungeon = {
  version:'7.0.0', ENTRANCES, ensure, start, resolve, tick, panelHtml, openPanel, historyHtml
};
})();
