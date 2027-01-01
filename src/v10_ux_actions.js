(function(){
'use strict';

window.CYUX = window.CYUX || {};

const ACTIONS = [
  { id:'cultivate', cls:'is-cost', title:'吐纳一次', sub:'消耗时间，增加灵气' },
  { id:'batch', cls:'is-open', title:'闭关过月', sub:'先选时长' },
  { id:'overview', cls:'is-open', title:'玩法总览', sub:'查看已解锁玩法' },
  { id:'achievements', cls:'is-open', title:'成就图鉴', sub:'达成后自动记录' }
];

function esc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
  });
}

function monthText(n){
  return String(Math.round(n * 1000) / 1000) + ' 个月';
}

function timeCost(s){
  try {
    const T = window.CYUX && window.CYUX.time;
    if(!T || typeof T.cost !== 'function') return '';
    let out = T.cost(s);
    if(out && typeof out === 'object'){
      if(typeof out.short === 'string') out = out.short;
      else if(typeof out.text === 'string') out = out.text;
      else if(typeof out.label === 'string') out = out.label;
      else if(Number.isFinite(Number(out.months))) out = monthText(Number(out.months));
      else if(Number.isFinite(Number(out.days))) out = String(Number(out.days)) + ' 天';
      else out = '';
    } else if(typeof out === 'number' && Number.isFinite(out)){
      out = monthText(out);
    }
    if(typeof out !== 'string') return '';
    out = out.replace(/[\r\n\t]+/g, ' ').trim();
    return out;
  } catch(_){ return ''; }
}

function actionHtml(row, s, safeEsc){
  let sub = row.sub;
  if(row.id === 'cultivate'){
    const actual = timeCost(s);
    if(actual) sub = actual;
  }
  return '<button type="button" class="v10-dock-btn cyux-action ' + row.cls + '" data-v10ui="' + row.id + '" data-cyux-action="' + row.id + '">' +
    '<span class="cyux-action-title">' + safeEsc(row.title) + '</span>' +
    '<span class="cyux-action-sub">' + safeEsc(sub) + '</span>' +
  '</button>';
}

function html(s, h){
  const state = s && typeof s === 'object' ? s : null;
  const hidden = !state || !state.created || !!state.mortalDead;
  const safeEsc = h && typeof h.esc === 'function' ? h.esc : esc;
  const rows = ACTIONS.map(function(row){ return actionHtml(row, state, safeEsc); }).join('');
  return '<section id="v10Dock" class="v10-dock cyux-actions" role="region" aria-label="常用操作" data-cyux-actions="inline"' + (hidden ? ' hidden' : '') + '>' +
    '<header class="cyux-actions-head"><h2>常用操作</h2><span>点吐纳会耗时 · 其余只开面板</span></header>' +
    '<div class="cyux-actions-grid">' + rows + '</div>' +
  '</section>';
}

function modeOf(nav, show){
  if(!show || !nav) return 'off';
  const tabs = nav.querySelectorAll('[data-nav]');
  if(!tabs.length) return 'off';
  if(tabs.length === 1 && tabs[0].getAttribute('data-nav') === 'mingtu') return 'single';
  return 'multi';
}

function measure(nav, mode){
  try {
    const root = document.documentElement;
    const vv = window.visualViewport;
    const viewportBottom = vv && Number.isFinite(vv.height)
      ? vv.offsetTop + vv.height
      : (window.innerHeight || root.clientHeight || 0);
    let navHeight = 0;
    if(mode === 'multi' && nav){
      const rect = nav.getBoundingClientRect();
      navHeight = Math.ceil(Math.max(0, Math.min(rect.height || 0, viewportBottom - rect.top)));
    }
    root.style.setProperty('--cyux-nav-height', navHeight + 'px');
    root.style.setProperty('--cyux-viewport-height', Math.round(vv && vv.height ? vv.height : (window.innerHeight || root.clientHeight || 0)) + 'px');
    root.style.setProperty('--cyux-keyboard-inset', vv ? Math.max(0, Math.round((window.innerHeight || root.clientHeight || 0) - viewportBottom)) + 'px' : '0px');
  } catch(_){ void 0; }
}

let lastState = null;
let viewportBound = false;

function onViewport(){
  sync(lastState || window.state || null);
}

function bindViewport(){
  if(viewportBound) return;
  viewportBound = true;
  try { window.addEventListener('resize', onViewport, { passive:true }); } catch(_){ void 0; }
  try { window.addEventListener('orientationchange', onViewport, { passive:true }); } catch(_){ void 0; }
  try { if(window.visualViewport) window.visualViewport.addEventListener('resize', onViewport, { passive:true }); } catch(_){ void 0; }
}

function sync(s){
  try {
    if(typeof document === 'undefined') return false;
    const state = s && typeof s === 'object' ? s : (window.state || null);
    lastState = state;
    const nav = document.getElementById('bottomNav');
    const show = !!(state && state.created);
    const mode = modeOf(nav, show);
    const body = document.body;
    const root = document.documentElement;
    if(body){
      body.classList.toggle('cyux-actions-single', mode === 'single');
      body.classList.toggle('cyux-actions-multi', mode === 'multi');
      body.classList.toggle('cyux-actions-off', mode === 'off');
    }
    root.setAttribute('data-cyux-actions-layout', mode);
    root.setAttribute('data-cyux-dead', state && state.mortalDead ? '1' : '0');
    measure(nav, mode);
    const alive = show && !state.mortalDead;
    const docks = document.querySelectorAll('#v10Dock.cyux-actions');
    for(let i = 0; i < docks.length; i++){
      const dock = docks[i];
      if(alive && dock.style.display) dock.style.removeProperty('display');
      dock.hidden = !alive;
      dock.setAttribute('aria-hidden', alive ? 'false' : 'true');
      dock.setAttribute('aria-label', '常用操作');
      const buttons = dock.querySelectorAll('[data-v10ui]');
      for(let j = 0; j < buttons.length; j++){
        buttons[j].disabled = !alive;
        if(alive) buttons[j].removeAttribute('hidden');
        else buttons[j].setAttribute('hidden', '');
      }
    }
    bindViewport();
    return true;
  } catch(_){ return false; }
}

bindViewport();

window.CYUX.actions = { html:html, sync:sync };
})();
