<script data-v3-module="v5_kernel.js">
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = window.V34Destiny || V3.destiny;
const S = window.V34Systems || V3.v4;

const hooks = Object.create(null);
function listOf(name){
  if(!hooks[name]) hooks[name] = [];
  return hooks[name];
}
function on(name, fn){
  if(typeof fn !== 'function') return function(){};
  const list = listOf(name);
  list.push(fn);
  return function(){
    const i = list.indexOf(fn);
    if(i >= 0) list.splice(i, 1);
  };
}
function emit(name){
  const args = Array.prototype.slice.call(arguments, 1);
  for(const fn of listOf(name).slice()){
    try { fn.apply(null, args); } catch(err){ try { console.warn('[V5Kernel]', name, err); } catch(_){} }
  }
}
function pipe(name, initial){
  const args = Array.prototype.slice.call(arguments, 2);
  let value = initial;
  for(const fn of listOf(name).slice()){
    try {
      const next = fn.apply(null, [value].concat(args));
      if(next !== undefined) value = next;
    } catch(err){ try { console.warn('[V5Kernel]', name, err); } catch(_){} }
  }
  return value;
}
function first(name){
  const args = Array.prototype.slice.call(arguments, 1);
  for(const fn of listOf(name).slice()){
    try {
      const result = fn.apply(null, args);
      if(result !== undefined) return result;
    } catch(err){ try { console.warn('[V5Kernel]', name, err); } catch(_){} }
  }
  return undefined;
}

function mark(fn, key){
  try { Object.defineProperty(fn, key, {value:true}); } catch(_){ fn[key] = true; }
  return fn;
}

if(D){
  on('sceneResolve', function(){
    if(typeof state === 'undefined' || !state || !state.created) return;
    const m = D.ensureMingTu(state);
    if(Array.isArray(m.queue)){
      m.queue = m.queue.filter(function(qid){
        return D.SCENES[qid] && (!m.seen[qid] || D.SCENES[qid].urgent || (m.lastResult && m.lastResult.nextId === qid));
      });
    }
    const act = m.active;
    if(act && act !== '__general_event__' && D.SCENES[act]){
      const sc = D.SCENES[act];
      const fromQueueOrNext = m._justNavigatedTo === act;
      if(m.seen[act] && !sc.urgent && !sc.repeatable && !fromQueueOrNext && (!m.lastResult || m.lastResult.nextId !== act)){
        if(window.V5Story && typeof window.V5Story.pickSmartContinuation === 'function'){
          m.active = window.V5Story.pickSmartContinuation(state);
        }
      }
    } else if(!act || (act === '__general_event__' && m._forcePickV5)){
      m._forcePickV5 = false;
      if(window.V5Story && typeof window.V5Story.pickSmartContinuation === 'function'){
        m.active = window.V5Story.pickSmartContinuation(state);
      }
    }
    m._justNavigatedTo = null;
  });
  on('choice', function(){
    if(typeof state === 'undefined' || !state || !state.mingTu) return;
    const m = D.ensureMingTu(state);
    if(m.active) m._justNavigatedTo = m.active;
    else if(window.V5Story && typeof window.V5Story.pickSmartContinuation === 'function'){
      m.active = window.V5Story.pickSmartContinuation(state);
    }
  });
}

function wrapAfter(obj, key, hookName, mapper){
  if(!obj || typeof obj[key] !== 'function') return null;
  const orig = obj[key];
  if(orig.__v5KernelWrapped) return orig;
  const wrapped = mark(function(){
    const args = arguments;
    const result = orig.apply(this, args);
    emit(hookName, mapper ? mapper(result, args, this) : {result, args});
    return result;
  }, '__v5KernelWrapped');
  obj[key] = wrapped;
  return wrapped;
}

if(D){
  if(typeof D.currentScene === 'function' && !D.currentScene.__v5KernelWrapped){
    const origScene = D.currentScene;
    D.currentScene = mark(function(){
      emit('sceneResolve');
      return origScene.apply(this, arguments);
    }, '__v5KernelWrapped');
  }
  if(typeof D.chooseCurrentBranch === 'function' && !D.chooseCurrentBranch.__v5KernelWrapped){
    const origChoose = D.chooseCurrentBranch;
    D.chooseCurrentBranch = mark(function(index){
      let scene = null, choice = null;
      try {
        scene = D.currentScene();
        const opts = scene ? (scene.choices || []).filter(c => !c.when || c.when(state)) : [];
        choice = opts[index] || null;
      } catch(_){}
      const result = origChoose.apply(this, arguments);
      if(result && result.ok) emit('choice', {scene, choice, result:result.result || result, index});
      return result;
    }, '__v5KernelWrapped');
  }
  wrapAfter(D, 'passMonths', 'timeAdvance');
  wrapAfter(D, 'checkV4Lifespan', 'lifespanCheck');
}

if(V3 && typeof V3.advanceWorldTime === 'function' && !V3.advanceWorldTime.__v5KernelWrapped){
  const origAdvance = V3.advanceWorldTime;
  const wrappedAdvance = mark(function(){
    const result = origAdvance.apply(this, arguments);
    emit('worldAdvance');
    return result;
  }, '__v5KernelWrapped');
  V3.advanceWorldTime = wrappedAdvance;
  try { window.advanceWorldTime = wrappedAdvance; advanceWorldTime = wrappedAdvance; } catch(_){}
}

if(S){
  if(typeof S.v4PerformBreak === 'function' && !S.v4PerformBreak.__v5KernelWrapped){
    const origBreak = S.v4PerformBreak;
    const wrappedBreak = mark(function(){
      const args = arguments;
      return Promise.resolve(origBreak.apply(this, args)).then(function(result){
        emit('breakDone', result, args);
        return result;
      });
    }, '__v5KernelWrapped');
    S.v4PerformBreak = wrappedBreak;
    if(V3.v4) V3.v4.v4PerformBreak = wrappedBreak;
  }
  ['startFreshCharacter','reincarnateV4','continueLegacy'].forEach(function(kind){
    if(typeof S[kind] !== 'function' || S[kind].__v5KernelWrapped) return;
    const orig = S[kind];
    const wrapped = mark(function(){
      const ctx = {kind, oldState: state, bag:{}};
      emit('beforeLifecycle', ctx);
      const result = orig.apply(this, arguments);
      emit('afterLifecycle', ctx, result);
      return result;
    }, '__v5KernelWrapped');
    S[kind] = wrapped;
    if(V3.v4) V3.v4[kind] = wrapped;
  });
  if(typeof S.huntMove === 'function' && !S.huntMove.__v5KernelWrapped){
    const origHuntMove = S.huntMove;
    const wrappedHuntMove = mark(function(move){
      const handled = first('huntMovePre', move, arguments);
      if(handled !== undefined) return handled;
      return origHuntMove.apply(this, arguments);
    }, '__v5KernelWrapped');
    S.huntMove = wrappedHuntMove;
    if(V3.v4) V3.v4.huntMove = wrappedHuntMove;
  }
  if(typeof S.startHuntFight === 'function' && !S.startHuntFight.__v5KernelWrapped){
    const origStartHunt = S.startHuntFight;
    const wrappedStartHunt = mark(function(){
      const args = arguments;
      const result = origStartHunt.apply(this, args);
      emit('huntStart', result, args);
      return result;
    }, '__v5KernelWrapped');
    S.startHuntFight = wrappedStartHunt;
    if(V3.v4) V3.v4.startHuntFight = wrappedStartHunt;
  }
}

function installRenderWrap(){
  const current = window.renderGame;
  if(!current) return null;
  if(current.__v5KernelRender){
    try { renderGame = current; } catch(_){}
    return current;
  }
  const wrapped = mark(function(){
    const result = current.apply(this, arguments);
    emit('render', result);
    return result;
  }, '__v5KernelRender');
  window.renderGame = wrapped;
  try { renderGame = wrapped; } catch(_){}
  return wrapped;
}
installRenderWrap();

if(typeof window.__v4RestoreRender === 'function' && !window.__v4RestoreRender.__v5KernelWrapped){
  const origRestore = window.__v4RestoreRender;
  window.__v4RestoreRender = mark(function(){
    const result = origRestore.apply(this, arguments);
    installRenderWrap();
    emit('renderRestore');
    return result;
  }, '__v5KernelWrapped');
}

if(typeof window.openModal === 'function' && !window.openModal.__v5KernelWrapped){
  const origOpenModal = window.openModal;
  const wrappedOpenModal = mark(function(html, center){
    const result = origOpenModal.apply(this, arguments);
    emit('modal', {html, center});
    setTimeout(function(){ emit('modalReady', {html, center}); }, 0);
    return result;
  }, '__v5KernelWrapped');
  window.openModal = wrappedOpenModal;
  try { openModal = wrappedOpenModal; } catch(_){}
}

const saga = window.V33Saga;
if(saga){
  if(typeof saga.generateNovel === 'function' && !saga.generateNovel.__v5KernelWrapped){
    const origNovel = saga.generateNovel;
    saga.generateNovel = mark(function(s){
      let result = origNovel.apply(this, arguments);
      result = pipe('sagaNovel', result, s);
      return result;
    }, '__v5KernelWrapped');
  }
  if(typeof saga.generateShareCopy === 'function' && !saga.generateShareCopy.__v5KernelWrapped){
    const origShare = saga.generateShareCopy;
    saga.generateShareCopy = mark(function(s){
      let out = origShare.apply(this, arguments);
      out = pipe('sagaShare', out, s);
      return out;
    }, '__v5KernelWrapped');
  }
  if(typeof saga.drawScrollPoster === 'function' && !saga.drawScrollPoster.__v5KernelWrapped){
    const origPoster = saga.drawScrollPoster;
    saga.drawScrollPoster = mark(function(s){
      const canvas = origPoster.apply(this, arguments);
      emit('sagaPoster', canvas, s);
      return canvas;
    }, '__v5KernelWrapped');
  }
}

const clickHooks = [];
function registerClick(fn){
  if(typeof fn === 'function' && clickHooks.indexOf(fn) < 0) clickHooks.push(fn);
  return fn;
}
document.addEventListener('click', function(ev){
  for(const fn of clickHooks.slice()){
    try { fn(ev); } catch(err){ try { console.warn('[V5Kernel] click', err); } catch(_){} }
  }
}, true);

window.V5Kernel = {
  version: '5.2.0',
  hooks,
  on,
  emit,
  pipe,
  first,
  registerClick,
  installRenderWrap
};
})();
</script>
