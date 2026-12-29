(function(){
'use strict';
const MODULES = ['V9Hype','V9Fate','V9Sect','V9Auction','V9Arena','V9Crew','V9Secret'];
function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function each(s, fn){
  for(let i = 0; i < MODULES.length; i++){
    const m = window[MODULES[i]];
    if(!m) continue;
    try { fn(m, MODULES[i]); } catch(_){}
  }
}
function ensureAll(s){
  s = stateNow(s);
  if(!s || !s.created) return s;
  each(s, function(m){ if(typeof m.ensure === 'function') m.ensure(s); });
  return s;
}
function tickAll(s, month){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  const now = Math.max(1, Math.round(Number(month) || Number(s.worldMonths) || 1));
  let changed = 0;
  each(s, function(m){
    if(typeof m.tick !== 'function') return;
    const r = m.tick(s, now);
    if(r) changed += (typeof r === 'number' ? r : 1);
  });
  return changed;
}
function onPlotResolved(s, tplId, idx, gains, costs){
  s = stateNow(s);
  if(!s || !s.created) return;
  each(s, function(m){ if(typeof m.onPlotResolved === 'function') m.onPlotResolved(s, tplId, idx, gains, costs); });
}
function boot(){
  try {
    const W = window.V8World;
    if(W && typeof W.onPlotResolved === 'function' && !W.onPlotResolved.__v9Wrapped){
      const orig = W.onPlotResolved;
      const wrapped = function(s, tplId, idx, gains, costs){
        const out = orig.apply(this, arguments);
        try { onPlotResolved(s, tplId, idx, gains, costs); } catch(_){}
        return out;
      };
      wrapped.__v9Wrapped = true;
      W.onPlotResolved = wrapped;
    }
  } catch(_){}
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try {
      V55Clock.registerStage('age', function(ctx){
        const s = ctx && ctx.s;
        if(s && s.created) tickAll(s, s.worldMonths);
      }, 'v9-world-tick');
    } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
window.V9Wire = { version:'9.0.0', ensureAll, tickAll, onPlotResolved, modules:MODULES };
})();
