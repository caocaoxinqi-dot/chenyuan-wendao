(function(){
'use strict';
function stateNow(){ try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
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
  const main = document.getElementById('appMain');
  if(!main) return;
  const old = document.getElementById('v9EntryStrip');
  if(old) old.remove();
  const holder = main.querySelector('[data-page="mingtu"]') || main.querySelector('[data-page="mingtu-result"]');
  if(!holder) return;
  const html = entriesHtml(s);
  if(!html) return;
  const anchor = holder.querySelector('#v8EntryStrip');
  if(anchor) anchor.insertAdjacentHTML('afterend', html);
  else holder.insertAdjacentHTML('beforeend', html);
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
document.addEventListener('click', function(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v9open]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault();
  ev.stopPropagation();
  ev.stopImmediatePropagation();
  openEntry(el.getAttribute('data-v9open'));
}, true);
function boot(){
  try {
    if(window.V5Kernel && typeof V5Kernel.on === 'function'){
      V5Kernel.on('render', function(){ setTimeout(injectPage, 0); });
      V5Kernel.on('renderRestore', function(){ setTimeout(injectPage, 0); });
      V5Kernel.on('modalReady', function(){ setTimeout(injectPage, 0); });
    }
  } catch(_){}
  setTimeout(injectPage, 0);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
window.V9UI = { version:'9.0.0', injectPage, openEntry, entryRows };
})();
