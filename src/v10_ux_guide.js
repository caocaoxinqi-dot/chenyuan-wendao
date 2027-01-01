(function(){
'use strict';

window.CYUX = window.CYUX || {};
const guide = window.CYUX.guide = window.CYUX.guide || {};

function stateOf(s){
  if(s && typeof s === 'object') return s;
  try { return typeof state !== 'undefined' ? state : (window.state || null); } catch(_){ return window.state || null; }
}

function domFor(s){
  try {
    if(typeof document === 'undefined') return null;
    if(window.state && s && s !== window.state) return null;
    return document;
  } catch(_){ return null; }
}

function tutorialEnabled(s){
  try {
    if(s && s.v10Core && s.v10Core.settings && s.v10Core.settings.onboarding === false) return false;
    if(window.V10Core && typeof window.V10Core.ensure === 'function'){
      const core = window.V10Core.ensure(s);
      if(core && core.settings && core.settings.onboarding === false) return false;
    }
  } catch(_){ void 0; }
  return true;
}

function guideSkipped(s){
  const direct = s && s.v5guide && typeof s.v5guide === 'object' ? s.v5guide : null;
  const nested = s && s.v5plus && s.v5plus.guide && typeof s.v5plus.guide === 'object' ? s.v5plus.guide : null;
  const row = nested || direct;
  return !!(row && (row.skipped || row.legacy));
}

function activeScene(s){
  try {
    if(window.V34Destiny && typeof window.V34Destiny.peekCurrentScene === 'function') return window.V34Destiny.peekCurrentScene(s);
  } catch(_){ void 0; }
  return null;
}

function lastResult(s){
  const row = s && s.mingTu && s.mingTu.lastResult;
  return row && typeof row === 'object' ? row : null;
}

function hasActiveStory(s){
  const active = s && s.mingTu && s.mingTu.active;
  if(active) return true;
  const pending = s && s.v55Story && s.v55Story.pending;
  return !!(Array.isArray(pending) && pending.length);
}

function isUrgent(s, scene, result){
  if(scene && scene.urgent) return true;
  if(result && result.toBreakBtn) return true;
  try {
    if(window.V34Destiny && typeof window.V34Destiny.effectiveRemainYears === 'function'){
      const remain = Number(window.V34Destiny.effectiveRemainYears(s));
      if(Number.isFinite(remain) && remain <= 3) return true;
    }
  } catch(_){ void 0; }
  const dom = domFor(s);
  if(dom && dom.querySelector('[data-page="mingtu-result"] [data-v4="goBreakNow"]')) return true;
  return false;
}

function hasCultPage(s){
  const dom = domFor(s);
  if(dom){
    const nav = dom.getElementById('bottomNav');
    if(nav && nav.querySelector('[data-nav]')) return !!nav.querySelector('[data-nav="cult"]');
  }
  try {
    if(window.V55Story && typeof window.V55Story.tabUnlocked === 'function') return !!window.V55Story.tabUnlocked(s, 'cult');
  } catch(_){ void 0; }
  return !!(s && s.v55Tabs && s.v55Tabs.cult);
}

function canBreakThrough(s){
  try {
    if(typeof window.qiMax !== 'function') return false;
    const max = Number(window.qiMax(s));
    return max > 0 && Number(s && s.qi) >= max;
  } catch(_){ return false; }
}

function choiceState(s, scene){
  let total = 0;
  let enabled = 0;
  if(scene && Array.isArray(scene.choices)){
    for(const choice of scene.choices){
      if(!choice) continue;
      try {
        if(choice.when && !choice.when(s)) continue;
        total++;
        if(!choice.canRun || choice.canRun(s)) enabled++;
      } catch(_){ void 0; }
    }
  }
  const dom = domFor(s);
  if(dom){
    const buttons = dom.querySelectorAll('[data-page="mingtu"] [data-v4="chooseScene"]');
    if(buttons.length){
      total = buttons.length;
      enabled = 0;
      for(const button of buttons) if(!button.disabled) enabled++;
    }
  }
  return { total, enabled };
}

function text(s){
  s = stateOf(s);
  if(!s || !s.created) return '';
  if(s.mortalDead) return '此生已落幕，请在「薪火传承」与「转世重修」中选一条继续的路。';

  const scene = activeScene(s);
  const result = lastResult(s);
  const teaching = tutorialEnabled(s) && !guideSkipped(s);
  const urgent = isUrgent(s, scene, result);
  if(urgent){
    if(result && result.toBreakBtn && hasCultPage(s)) return '余寿告急，先点「前往修行冲击瓶颈」处理破境风险。';
    if(hasCultPage(s)) return '余寿告急，先看清延寿办法与「修行」破境风险，再选一条能承受代价的路。';
    return '余寿告急，先看清眼前可用的续命办法，再选一条能承受代价的路。';
  }

  if(!teaching) return '';
  if(result) return '看完这次得失，点「继续这段人生」。';

  const options = choiceState(s, scene);
  if(scene || hasActiveStory(s)){
    if(options.total > 0 && options.enabled < 1) return '眼前这些路暂时都走不通，先补足条件再回来。';
    if(options.total > 0) return '先选一条路。每个选项都写着得失和耗时。';
    const pending = s.v55Story && Array.isArray(s.v55Story.pending) ? s.v55Story.pending.length : 0;
    if(!scene && pending) return '先去「命途」展开排到的剧情，再按选项里的得失作决定。';
    return '先选一条路。每个选项都写着得失和耗时。';
  }

  if(hasCultPage(s) && canBreakThrough(s)) return '灵气已满，点「修行」即可冲击瓶颈。';
  return '按自己的节奏探索当前可用入口，不必追着新手任务走。';
}

guide.text = text;
})();
