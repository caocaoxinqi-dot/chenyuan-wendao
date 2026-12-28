(function(){
'use strict';
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function stateNow(){ return typeof state !== 'undefined' ? state : null; }

const SYSTEMS = [
  { key:'worlds', name:'诸天界门', desc:((window.V7Cosmos && V7Cosmos.WORLDS && V7Cosmos.WORLDS.length) || 13) + '界法则穿行', open(){ return (window.V7Cosmos && V7Cosmos.openPanel && V7Cosmos.openPanel()) || (window['V58' + 'Worlds'] && window['V58' + 'Worlds'].openPanel && window['V58' + 'Worlds'].openPanel()); } },
  { key:'rivals', name:'万族天骄谱', desc:'同代群像与战榜', open(){ return window.V58Rivals && V58Rivals.openPanel && V58Rivals.openPanel(); } },
  { key:'aspect', name:'神话法相', desc:'本命显化与终极技', open(){ return window.V58Aspect && V58Aspect.openPanel && V58Aspect.openPanel(); } },
  { key:'dungeon', name:'万象秘境', desc:'三层活地宫与遗物', open(){ return window.V6Dungeon && V6Dungeon.openPanel && V6Dungeon.openPanel(); } },
  { key:'sect', name:'宗门霸业', desc:'堂口、弟子与山门争端', open(){ return window.V6Sect && V6Sect.openPanel && V6Sect.openPanel(); } },
  { key:'dynasty', name:'血脉世家', desc:'家谱、祖产与继承人', open(){ return window.V6Dynasty && V6Dynasty.openPanel && V6Dynasty.openPanel(); } },
  { key:'auction', name:'万界拍卖', desc:'星槎夜拍与三轮竞价', open(){ return window.V6Auction && V6Auction.openPanel && V6Auction.openPanel(); } },
  { key:'debate', name:'道心论剑', desc:'三轮论道与真实经历', open(){ return window.V6Debate && V6Debate.openPanel && V6Debate.openPanel(); } },
  { key:'dao', name:'帝经神通', desc:'残页、道树与反噬', open(){ return window.V7Dao && V7Dao.openPanel && V7Dao.openPanel(); } },
  { key:'armory', name:'极道神兵', desc:'开炉、器灵与渡劫', open(){ return window.V7Armory && V7Armory.openPanel && V7Armory.openPanel(); } },
  { key:'cave', name:'洞天福地', desc:'灵脉、灵植与万灵', open(){ return window.V7Cave && V7Cave.openPanel && V7Cave.openPanel(); } },
  { key:'alchemy', name:'丹道万药', desc:'丹方、控火与药抗', open(){ return window.V7Alchemy && V7Alchemy.openPanel && V7Alchemy.openPanel(); } }
];

function foundSystems(s){
  if(!s || !window.V6Discovery) return [];
  return SYSTEMS.filter(row => V6Discovery.isFound(s, row.key));
}
function discoveredHtml(s){
  const found = foundSystems(s);
  if(!found.length) return '';
  return '<section id="v6DiscoveredSystems" class="v6-discovered"><div class="v6-section-head"><b>已经遇见的路</b><span>只列这一世真正接触过的系统</span></div><div class="v6-discovered-grid">' +
    found.map(row => '<button type="button" class="v6-discovered-btn" data-v6open="' + esc(row.key) + '"><b>' + esc(row.name) + '</b><small>' + esc(row.desc) + '</small><span>打开 ›</span></button>').join('') +
    '</div></section>';
}

function injectPageExtras(){
  const s = stateNow();
  if(!s || !s.created) return;
  const main = document.getElementById('appMain');
  if(!main) return;
  const top = main.scrollTop;
  ['v6DiscoveredSystems','v6BagDynastyWrap','v6CultDebateWrap'].forEach(id => { const el = document.getElementById(id); if(el) el.remove(); });
  const renjian = main.querySelector('[data-page="renjian"]');
  if(renjian) renjian.insertAdjacentHTML('beforeend', discoveredHtml(s));
  const bag = main.querySelector('[data-page="bag"]');
  if(bag && window.V6Discovery && V6Discovery.isFound(s, 'dynasty') && window.V6Dynasty){
    bag.insertAdjacentHTML('beforeend', '<div id="v6BagDynastyWrap" class="v6-page-system">' + V6Dynasty.panelHtml(s) + '</div>');
  }
  const cult = main.querySelector('[data-page="cult"]');
  if(cult && window.V6Discovery && V6Discovery.isFound(s, 'debate') && window.V6Debate){
    cult.insertAdjacentHTML('beforeend', '<div id="v6CultDebateWrap" class="v6-page-system">' + V6Debate.panelHtml(s) + '</div>');
  }
  if(top) main.scrollTop = top;
}

function injectModalEntry(){
  const s = stateNow();
  const sheet = document.querySelector('#modalRoot .modal-sheet');
  if(!s || !sheet) return;
  const body = sheet.querySelector('.modal-body');
  if(!body || !body.dataset || !body.dataset.panel) return;
  const fid = body.dataset.panel;
  if((fid === 'travel' || fid === 'explore') && window.V6Discovery && V6Discovery.isFound(s, 'dungeon') && window.V6Dungeon && !body.querySelector('[data-v6-entry="dungeon"]')){
    body.insertAdjacentHTML('beforeend', '<div class="v6-entry-card" data-v6-entry="dungeon"><div><b>万象秘境 · 活地宫</b><span>三层、六到八处节点、守宫兽与一件可带走的遗物。</span></div><button type="button" class="v6-btn primary" data-v6open="dungeon">进入地宫</button></div>');
  }
}

function afterAction(){
  setTimeout(function(){
    try { if(window.V5Plus && V5Plus.injectModalExtras) V5Plus.injectModalExtras(); } catch(_){}
    try { injectModalEntry(); injectPageExtras(); } catch(_){}
  }, 0);
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v6open]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const key = String(el.getAttribute('data-v6open') || '');
  const row = SYSTEMS.find(x => x.key === key);
  if(!row) return;
  try { row.open(); } catch(_){}
}

function boot(){
  document.addEventListener('click', handleClick, true);
  window.__v6AfterAction = afterAction;
  if(window.V5Kernel && typeof V5Kernel.on === 'function'){
    V5Kernel.on('render', function(){ setTimeout(injectPageExtras, 0); });
    V5Kernel.on('renderRestore', function(){ setTimeout(injectPageExtras, 0); });
    V5Kernel.on('modalReady', function(){ setTimeout(function(){ try { injectModalEntry(); } catch(_){} }, 0); });
  }
  setTimeout(function(){ try { injectModalEntry(); injectPageExtras(); } catch(_){} }, 0);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V6UI = {
  version:'7.1.0', SYSTEMS, foundSystems, discoveredHtml, injectPageExtras, injectModalEntry, afterAction
};
})();
