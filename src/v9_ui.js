(function(){
'use strict';
function stateNow(){ try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function toastSafe(text){ try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 72)); } catch(_){} }
const STYLE = [
  '.v9-panel{display:grid;gap:8px}',
  '.v9-summary{display:flex;flex-wrap:wrap;gap:6px;font-size:11.5px;color:#6a5a42}',
  '.v9-summary span{padding:3px 8px;border:1px solid #e0d4bf;border-radius:999px;background:#fffaf1}',
  '.v9-h{margin:6px 0 2px;font-size:13px;color:#3b3328}',
  '.v9-card{padding:8px 10px}',
  '.v9-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
  '.v9-actions .v8-btn{min-height:44px;padding:6px 10px;font-size:12px}',
  '.v9bar{display:inline-block;width:64px;height:6px;border-radius:999px;background:#eee4d3;vertical-align:middle;overflow:hidden}',
  '.v9bar i{display:block;height:100%;background:#c0392b}',
  '.v9-rank-row{display:flex;justify-content:space-between;gap:8px;padding:4px 8px;border-bottom:1px dashed #e6dcc9;font-size:12px}',
  '.v9-rank-row.me{font-weight:700;color:#c0392b}'
].join('');
function ensureStyles(){
  if(document.getElementById('v9Styles')) return;
  const st = document.createElement('style');
  st.id = 'v9Styles';
  st.textContent = STYLE;
  document.head.appendChild(st);
}
const ENTRIES = [
  ['fate', '天命', 'V9Fate'],
  ['sect', '宗门', 'V9Sect'],
  ['auction', '拍卖', 'V9Auction'],
  ['arena', '天骄榜', 'V9Arena'],
  ['crew', '班底', 'V9Crew'],
  ['secret', '秘境', 'V9Secret'],
  ['hype', '爽点', 'V9Hype']
];
function entryRows(s){
  const rows = [];
  for(let i = 0; i < ENTRIES.length; i++){
    const row = ENTRIES[i];
    const m = window[row[2]];
    if(!m || typeof m.openPanel !== 'function') continue;
    let vis = true;
    try { if(typeof m.visible === 'function') vis = !!m.visible(s); } catch(_){ vis = false; }
    if(vis) rows.push(row);
  }
  return rows;
}
function pageKey(main){
  const page = main && main.querySelector ? main.querySelector('[data-page]') : null;
  return page ? String(page.getAttribute('data-page') || '') : '';
}
function installRenderPreserver(){
  const current = window.renderGame;
  if(!current || current.__v9ScrollPreserve) return current;
  const wrapped = function(){
    const before = document.getElementById('appMain');
    const top = before ? before.scrollTop : 0;
    const key = pageKey(before);
    const result = current.apply(this, arguments);
    const after = document.getElementById('appMain');
    if(after && top > 0 && key && pageKey(after) === key){
      after.scrollTop = top;
      setTimeout(function(){
        const latest = document.getElementById('appMain');
        if(latest && pageKey(latest) === key) latest.scrollTop = top;
      }, 0);
    }
    return result;
  };
  wrapped.__v9ScrollPreserve = true;
  window.renderGame = wrapped;
  try { renderGame = wrapped; } catch(_){}
  return wrapped;
}
function entriesHtml(s){
  const rows = entryRows(s);
  if(!rows.length) return '';
  return '<nav id="v9EntryStrip" aria-label="v9 入口">' + rows.map(function(r){
    return '<button type="button" class="v8-entry-btn" data-v9open="' + r[0] + '">' + esc(r[1]) + '</button>';
  }).join('') + '</nav>';
}
function injectPage(){
  const s = stateNow();
  if(!s || !s.created) return;
  ensureStyles();
  const main = document.getElementById('appMain');
  if(!main) return;
  const top = main.scrollTop;
  const old = document.getElementById('v9EntryStrip');
  if(old) old.remove();
  const holder = main.querySelector('[data-page="mingtu"]') || main.querySelector('[data-page="mingtu-result"]');
  if(!holder){
    if(top > 0) main.scrollTop = top;
    return;
  }
  const html = entriesHtml(s);
  if(!html){
    if(top > 0) main.scrollTop = top;
    return;
  }
  const anchor = holder.querySelector('#v8EntryStrip');
  if(anchor) anchor.insertAdjacentHTML('afterend', html);
  else holder.insertAdjacentHTML('beforeend', html);
  if(top > 0) main.scrollTop = top;
}
function openEntry(key){
  for(let i = 0; i < ENTRIES.length; i++){
    if(ENTRIES[i][0] !== key) continue;
    const m = window[ENTRIES[i][2]];
    if(!m || typeof m.openPanel !== 'function') return false;
    try { return !!m.openPanel(); } catch(_){ return false; }
  }
  return false;
}
function refreshPanel(kind){
  const s = stateNow();
  const body = document.querySelector('#modalRoot .modal-body[data-v9panel="' + kind + '"]');
  if(!body || !s) return;
  const top = body.scrollTop;
  let html = '';
  try {
    if(kind === 'crew' && window.V9Crew) html = V9Crew.panelHtml(s);
    else if(kind === 'secret' && window.V9Secret) html = V9Secret.panelHtml(s);
  } catch(_){}
  if(html){ body.innerHTML = html; body.scrollTop = top; }
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  setTimeout(injectPage, 0);
}
function handleCrew(el, s){
  const act = el.getAttribute('data-v9crew');
  const id = el.getAttribute('data-id') || '';
  let res = null;
  try {
    if(act === 'talk') res = V9Crew.talk(s, id);
    else if(act === 'gift') res = V9Crew.gift(s, id);
    else if(act === 'confess') res = V9Crew.confess(s, id);
    else if(act === 'rescue') res = V9Crew.rescue(s, id);
    else if(act === 'winback') res = V9Crew.winBack(s, id);
    else if(act === 'soothe') res = V9Crew.soothe(s, id);
    else if(act === 'recruit') res = V9Crew.recruit(s, id);
  } catch(_){}
  toastSafe(res && res.ok ? (res.text || '成了') : (res && res.msg ? res.msg : '这件事没成'));
  if(res && res.ok) refreshPanel('crew');
}
function handleSecret(el, s){
  const act = el.getAttribute('data-v9secret');
  const id = el.getAttribute('data-id') || '';
  let res = null;
  try {
    if(act === 'enter') res = V9Secret.enter(s, id);
    else if(act === 'explore') res = V9Secret.explore(s);
    else if(act === 'seize') res = V9Secret.seize(s);
    else if(act === 'inherit') res = V9Secret.inherit(s);
    else if(act === 'leave') res = V9Secret.leave(s);
    else if(act === 'use') res = V9Secret.useRelic(s, id);
  } catch(_){}
  toastSafe(res && res.ok ? (res.text || '成了') : (res && res.msg ? res.msg : '这件事没成'));
  if(res && res.ok) refreshPanel('secret');
}
document.addEventListener('click', function(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v9open],[data-v9crew],[data-v9secret]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault();
  ev.stopPropagation();
  ev.stopImmediatePropagation();
  if(el.hasAttribute('data-v9open')){ openEntry(el.getAttribute('data-v9open')); return; }
  const s = stateNow();
  if(!s) return;
  if(el.hasAttribute('data-v9crew')){ handleCrew(el, s); return; }
  if(el.hasAttribute('data-v9secret')){ handleSecret(el, s); return; }
}, true);
function boot(){
  installRenderPreserver();
  try {
    if(window.V5Kernel && typeof V5Kernel.on === 'function'){
      V5Kernel.on('render', function(){ installRenderPreserver(); setTimeout(injectPage, 0); });
      V5Kernel.on('renderRestore', function(){ installRenderPreserver(); setTimeout(injectPage, 0); });
      V5Kernel.on('modalReady', function(){ setTimeout(injectPage, 0); });
    }
  } catch(_){}
  setTimeout(injectPage, 0);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
window.V9UI = { version:'9.0.0', injectPage, openEntry, entryRows };
})();
