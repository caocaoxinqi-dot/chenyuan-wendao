(function(){
'use strict';

function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  s.v55Story = s.v55Story && typeof s.v55Story === 'object' ? s.v55Story : {};
  const st = s.v55Story;
  if(!st.sagas || typeof st.sagas !== 'object' || Array.isArray(st.sagas)) st.sagas = { active:[], done:[] };
  if(!Array.isArray(st.sagas.active)) st.sagas.active = [];
  if(!Array.isArray(st.sagas.done)) st.sagas.done = [];
  if(!st.sagaLog || typeof st.sagaLog !== 'object' || Array.isArray(st.sagaLog)) st.sagaLog = { acts:[], endings:[] };
  if(!Array.isArray(st.sagaLog.acts)) st.sagaLog.acts = [];
  if(!Array.isArray(st.sagaLog.endings)) st.sagaLog.endings = [];
  return { sagas:st.sagas, sagaLog:st.sagaLog };
}

function progress(s){
  const st = ensure(s);
  if(!st) return { active:[], done:[], acts:0, endings:0 };
  return {
    selected:st.sagas.active.map(x => x && x.id).concat(st.sagas.done.map(x => x && x.id)).filter(Boolean),
    active:st.sagas.active.map(x => ({ id:x.id, act:x.act, startedAt:x.startedAt, lastAt:x.lastAt })),
    done:st.sagas.done.map(x => ({ id:x.id, ending:x.ending, at:x.at })),
    acts:st.sagaLog.acts.length,
    endings:st.sagaLog.endings.length
  };
}

function arm(){ return 0; }
function resolve(){ return null; }
function activeRows(){ return []; }
function dossierHtml(){ return ''; }
function mingtuHtml(){ return ''; }
function panelHtml(){ return ''; }
function openPanel(){ return false; }
function registerEvents(){}
function handleClick(){}

window.V57Saga = {
  version:'7.0.0', SAGAS:[], byId(){ return null; }, START_AGE_MONTHS:192,
  ensure, arm, resolve, progress, textFor(){ return ''; },
  activeRows, dossierHtml, mingtuHtml, panelHtml, openPanel, registerEvents
};
})();
