/* 03 · 自由人生与开放剧情：CYOpen.story 接口、独立可挂载内容区与自动挂载 */
(function(){
'use strict';
const VERSION = '10.0.0';
let mountTimer = null;
let listenersReady = false;

function api(){ return window.V10Story || null; }
function stateNow(){
  try { return typeof state !== 'undefined' ? state : (window.state || null); } catch(_){ return window.state || null; }
}
function toastNow(text){
  try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 76)); } catch(_){ /* 忽略 */ }
}
function hashText(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16;
  return (h >>> 0).toString(36);
}
function view(s){
  const A = api();
  return A && typeof A.view === 'function' ? A.view(s) : null;
}
function offers(s, opts){
  const A = api();
  return A && typeof A.offers === 'function' ? A.offers(s, opts) : [];
}
function act(s, offerId, choiceId, ctx){
  const A = api();
  if(!A || typeof A.act !== 'function') return { ok:false, reason:'故事引擎尚未就绪', text:'故事引擎尚未就绪', gains:[], changes:[], facts:[], months:0 };
  return A.act(s, offerId, choiceId, ctx);
}
function consume(s, fact){
  const A = api();
  if(!A || typeof A.consume !== 'function') return { ok:false, reason:'故事引擎尚未就绪', changes:[], facts:[] };
  return A.consume(s, fact);
}
function legacyControl(s, action){
  const A = api();
  if(!A || typeof A.legacyControl !== 'function') return { ok:false, reason:'故事引擎尚未就绪' };
  return A.legacyControl(s, action);
}
function render(s){
  const A = api();
  return A && typeof A.mountHtml === 'function' ? A.mountHtml(s || stateNow()) : '';
}
function panelHtml(s){
  const A = api();
  return A && typeof A.panelHtml === 'function' ? A.panelHtml(s || stateNow()) : '';
}
function isHubVisible(s){
  const A = api();
  return !!(A && typeof A.isHubVisible === 'function' && A.isHubVisible(s || stateNow()));
}
function removeMount(){
  try {
    const old = document.getElementById('open03StoryMount');
    if(old && old.parentNode) old.parentNode.removeChild(old);
  } catch(_){ /* 忽略 */ }
}
function autoMount(){
  try {
    if(window.CYOpen && window.CYOpen.story && window.CYOpen.story.autoMount === false) return false;
    const s = stateNow();
    if(!s || !s.created || s.mortalDead || !isHubVisible(s)){ removeMount(); return false; }
    const A = api();
    if(!A || typeof A.mountHtml !== 'function'){ removeMount(); return false; }
    const html = A.mountHtml(s);
    if(!html){ removeMount(); return false; }
    const sig = hashText(html);
    const existing = document.getElementById('open03StoryMount');
    if(existing){
      if(existing.getAttribute('data-open03-manual') === '1') return false;
      if(existing.getAttribute('data-open03-sig') === sig && document.body.contains(existing)) return true;
      if(existing.parentNode) existing.parentNode.removeChild(existing);
    }
    const host = document.querySelector('#v10HomeLayout .v10-home-main') || document.querySelector('.v10-home-main') || document.querySelector('[data-page="mingtu"]');
    if(!host) return false;
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const node = temp.firstElementChild;
    if(!node) return false;
    node.setAttribute('data-open03-sig', sig);
    const choice = host.querySelector('#v4ChoiceBox');
    if(choice && choice.parentNode === host && choice.nextSibling) host.insertBefore(node, choice.nextSibling);
    else host.appendChild(node);
    return true;
  } catch(_){ return false; }
}
function queueMount(delay){
  if(mountTimer) clearTimeout(mountTimer);
  mountTimer = setTimeout(function(){
    mountTimer = null;
    autoMount();
  }, Math.max(10, Number(delay) || 70));
}
function mount(host, s){
  try {
    const A = api();
    if(!A || typeof A.mountHtml !== 'function') return false;
    const target = typeof host === 'string' ? document.querySelector(host) : host;
    if(!target) return false;
    const html = A.mountHtml(s || stateNow());
    if(!html) return false;
    removeMount();
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const node = temp.firstElementChild;
    if(!node) return false;
    node.setAttribute('data-open03-manual', '1');
    node.setAttribute('data-open03-sig', hashText(html));
    target.appendChild(node);
    return true;
  } catch(_){ return false; }
}
function refresh(){
  queueMount(20);
  return true;
}
function unmount(){
  removeMount();
  return true;
}
function onOpen03Click(ev){
  const t = ev.target;
  if(!t || !t.closest) return;
  const el = t.closest('[data-open03]');
  if(!el || el.disabled) return;
  const kind = el.getAttribute('data-open03');
  const A = api();
  if(!A){ return; }
  ev.preventDefault();
  ev.stopPropagation();
  const s = stateNow();
  if(kind === 'panel'){
    try { if(typeof A.openPanel === 'function') A.openPanel(); } catch(_){ /* 忽略 */ }
    return;
  }
  if(kind === 'legacy'){
    if(!s || !s.created) return;
    const op = el.getAttribute('data-legacy') || 'resume';
    const r = legacyControl(s, op);
    if(r && r.ok) toastNow(r.text || '旧传奇已更新');
    else toastNow((r && r.reason) || '旧传奇暂不可动');
    if(op === 'resume' || op === 'exit'){
      try { if(typeof window.renderGame === 'function') window.renderGame(); } catch(_){ /* 忽略 */ }
    }
    queueMount(40);
    return;
  }
  if(kind === 'act'){
    if(!s || !s.created) return;
    if(el.getAttribute('data-busy') === '1') return;
    const offerId = el.getAttribute('data-offer') || '';
    const choiceId = el.getAttribute('data-choice') || '';
    el.setAttribute('data-busy', '1');
    let r = null;
    if(typeof A.performActFromUI === 'function') r = A.performActFromUI(s, offerId, choiceId);
    else r = act(s, offerId, choiceId, { via:'mount' });
    if(r && r.ok === false){
      toastNow((r && r.reason) || '此事暂时做不成');
      el.removeAttribute('data-busy');
      return;
    }
    queueMount(60);
    return;
  }
}
function bindKernel(){
  try {
    if(window.V5Kernel && typeof V5Kernel.on === 'function' && !window.__open03KernelBound){
      V5Kernel.on('render', function(){ queueMount(70); });
      V5Kernel.on('renderRestore', function(){ queueMount(90); });
      V5Kernel.on('timeAdvance', function(){ queueMount(120); });
      window.__open03KernelBound = true;
    }
  } catch(_){ /* 忽略 */ }
}
function init(){
  if(listenersReady) return;
  listenersReady = true;
  document.addEventListener('click', onOpen03Click, true);
  document.addEventListener('click', function(){ queueMount(120); }, false);
  bindKernel();
  queueMount(80);
  setTimeout(function(){ bindKernel(); queueMount(60); }, 300);
  setTimeout(function(){ bindKernel(); queueMount(60); }, 900);
}
window.CYOpen = window.CYOpen || {};
window.CYOpen.story = {
  version:VERSION,
  view:view,
  offers:offers,
  act:act,
  consume:consume,
  legacyControl:legacyControl,
  reincarnate:function(lifeId){ const A = api(); return A && typeof A.reincarnateWithLife === 'function' ? A.reincarnateWithLife(lifeId) : { ok:false, reason:'故事引擎尚未就绪' }; },
  render:render,
  panelHtml:panelHtml,
  mountHtml:render,
  mount:mount,
  refresh:refresh,
  unmount:unmount,
  autoMount:true,
  isHubVisible:isHubVisible,
  remount:function(){ return autoMount(); },
  state:stateNow
};
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
setTimeout(init, 0);
})();
