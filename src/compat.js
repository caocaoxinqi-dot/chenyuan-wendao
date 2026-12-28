(function(){
'use strict';
const V3 = window.V3 = window.V3 || {};
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

window.ui = V3.uiState = V3.uiState || {cultView:'main',travelView:'map',fateView:'enc',mapRegion:'all',mapMode:'cards',rumorFilter:'all',peopleFilter:'bond',craftMode:'pill',equipSlot:'weapon',craftSlots:[],craftName:'',craftFilter:'all',equipFilter:'all',endingsFilter:'all'};

if(typeof V3.v31 === 'undefined') V3.v31 = { mergeV31Fields(s){ return s; } };
else V3.v31.mergeV31Fields = V3.v31.mergeV31Fields || function(s){ return s; };

if(!V3.v32 || !Array.isArray(V3.v32.FEATURE_INDEX_32)){
  const prev = V3.v32 || {};
  V3.v32 = Object.assign({}, prev, {
    FEATURE_INDEX_32: prev.FEATURE_INDEX_32 || [
      {id:'saga', name:'我这一生 · 小说正传', sub:'章回体小说', keys:'xiaoshuo 小说 novel 我这一生 传记', group:'修行', glyph:'书', go:()=>{ closeModal(); if(window.V33Saga) V33Saga.openSagaNovelModal('novel'); }},
      {id:'changsheng_entry', name:'长生相伴', sub:'故人寿元与陪伴', keys:'changsheng 长生 陪伴 道侣', group:'修行', glyph:'寿', go:()=>{ closeModal(); if(window.V33Eternal) V33Eternal.openLongevityModal(); }}
    ],
    mergeV32Fields(s){ return s; },
    searchFeatures32(q){
      const list = this.FEATURE_INDEX_32 || [];
      if(!q || !String(q).trim()) return list.slice();
      const kw = String(q).toLowerCase();
      return list.filter(f => (String(f.name||'') + ' ' + String(f.sub||'') + ' ' + String(f.keys||'')).toLowerCase().includes(kw));
    },
    runFeature32(id){
      const f = (this.FEATURE_INDEX_32 || []).find(x => x.id === id);
      if(f && typeof f.go === 'function'){ f.go(); return true; }
      toast('该入口暂未开放');
      return false;
    },
    recordFeatureUse32(){},
    tryLightResult32(){ return false; },
    tryLightResult(){ return false; }
  });
}
window.mergeV32Fields = V3.v32.mergeV32Fields;
if(typeof window.openFeatureHub32 !== 'function'){
  window.openFeatureHub32 = function(){
    if(!state || !state.created){ toast('请先踏入命途，再查看玩法目录'); return false; }
    if(state.mortalV4){ toast('人间百艺已在底栏「人间」全部开放，不设旧版功能目录'); return false; }
    openModal('<div class="modal-head"><h2>玩法与人生</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="v4-row"><button class="btn primary" data-act="openNovelHub">我这一生 · 小说正传</button><button class="btn" data-act="openLongevityHub">长生相伴</button></div></div>', true);
    return true;
  };
  openFeatureHub32 = window.openFeatureHub32;
}
V3.v32.openFeatureHub32 = window.openFeatureHub32;
V3.openV31Hub = window.openFeatureHub32;
window.openV31Hub = window.openFeatureHub32;
try { openV31Hub = window.openFeatureHub32; } catch(_){}

// Minimal modal bridges formerly in v3_ui_views.js (not built)
V3.openRiskModal = function(to, route, opts){
  openModal('<div class="modal-head"><h2>路途提醒 · ' + E(to.name) + '</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">' +
    '<div class="callout">' + E(to.desc || '') + '<br>此去约需 <b>' + E((route && route.months) || 3) + '</b> 个月。</div>' +
    '<div class="row-list"><button class="btn primary" id="v5RiskConfirmGo">确认启程</button><button class="btn soft" data-close="1">再作打算</button></div></div>', true);
  const go = document.getElementById('v5RiskConfirmGo');
  if(go) go.onclick = () => { closeModal(); V3.travelTo(to.id, Object.assign({}, opts || {}, {riskConfirmed:true, force:true})); };
};
V3.openRoadModal = function(){
  const ev = state && state.roadEvent; if(!ev) return;
  openModal('<div class="modal-head"><h2>路途奇遇 · ' + E(ev.title) + '</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">' + E(ev.text) + '</div><div class="row-list">' +
    (ev.choices||[]).map((c,i) => '<button class="choice-btn" data-v3="roadChoice" data-idx="' + i + '"><span>' + E(c.label) + '<small>' + E(c.detail || '') + '</small></span><span class="choice-arrow">›</span></button>').join('') +
    '</div></div>');
};
V3.openNpcEncounter = function(id, hostile){
  const n = V3.getNpc(id); if(!n) return;
  const enc = V3.computeNpcEncounter ? V3.computeNpcEncounter(id) : {text:n.name, disposition:'neutral'};
  openModal('<div class="modal-head"><h2>' + E(n.name) + '</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">' + E(enc.text || '') + '</div>' +
    '<div class="row-list" style="margin-top:10px"><button class="btn primary" data-v3="npcEnc" data-id="' + E(id) + '" data-i="0">上前叙话</button><button class="btn soft" data-close="1">拱手作别</button></div></div>');
};
V3.openLifespanModal = V3.openLifespanModal || function(){ if(V3.openV4DeathModal && state && state.mortalV4) V3.openV4DeathModal(); };
V3.openEndingChoiceModal = V3.openEndingChoiceModal || function(e){
  openModal('<div class="modal-head"><h2>人生圆满</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><p class="small">' + E((e && e.desc) || '') + '</p><div class="row-list" style="margin-top:12px"><button class="btn primary" data-close="1">继续留在世间游玩</button><button class="btn soft" data-v3="chooseEndingBtn" data-id="' + E((e && e.id) || '') + '">以此人生证果</button></div></div>');
};

// Non-mortal renderGame dispatch target (called by pruned core renderGame)
function renderLegacySandbox(){
  document.body.classList.remove('v4-on');
  if(typeof renderHeader === 'function') renderHeader();
  if(typeof renderNav === 'function') renderNav();
  const main = document.getElementById('appMain');
  if(!main) return;
  if(!state || !state.created){
    document.body.classList.add('v321-prestart');
    main.innerHTML = '<div class="empty-state" style="margin-top:36px"><span class="big-glyph">道</span><h2 class="serif">一卷凡尘，等你落笔</h2><p class="small muted" style="margin-top:8px">选择出身与灵根，踏入属于你的红尘</p></div>';
    if(typeof renderOnboarding === 'function') renderOnboarding();
    return;
  }
  document.body.classList.remove('v321-prestart');
  const navItems = (typeof NAVS !== 'undefined' ? NAVS : [{id:'cult',name:'修行'}]);
  if(currentTab === 'mingtu') currentTab = 'cult';
  let body = '';
  if(currentTab === 'cult' || !NAVS.some(n => n.id === currentTab)){
    body = '<div class="card" style="padding:14px;margin-bottom:12px"><div class="item-name">' + E(realmTitle(state)) + '</div><div class="small muted" style="margin-top:4px">灵气 ' + Math.round(state.qi||0) + ' / ' + qiMax() + '</div>' +
      '<div class="row-list" style="margin-top:10px"><button class="btn primary" data-act="cultOnceV53">静心吐纳一次</button><button class="btn ink" data-act="openBreak">渡劫破境</button></div></div>' +
      '<div class="card" style="padding:14px;margin-bottom:12px"><div class="item-name">我这一生 · 真人真事写成书</div><p class="small muted" style="margin:6px 0 10px">你走过的每一步、遇到的每个人，都已写入属于你的小说正传。</p><button class="btn soft" data-act="openNovelHub">阅读小说正传与海报</button></div>' +
      '<div class="card" style="padding:12px"><div class="item-name">命途书卷模式</div><p class="small muted" style="margin:6px 0 8px">切回以「当前剧情 + 岔路」为主角的命途人生。</p><button class="btn ink" data-act="switchToMingtu">回到命途模式</button></div>';
  } else if(currentTab === 'bag'){
    body = '<div class="card" style="padding:14px"><div class="item-name">行囊与灵石</div><p class="small muted">灵石 ' + fmt(state.stones||0) + ' · 聚气散 ' + countBag('qiPill') + ' · 回春丹 ' + countBag('healPill') + '</p></div>';
  } else {
    body = '<div class="card" style="padding:14px"><div class="item-name">自由天地 · ' + E(currentTab) + '</div><p class="small muted" style="margin-top:6px">此间山河广阔，你可以随时切回「命途」继续读故事做抉择，或到「人间」体验全部二十二门百艺。</p><div class="row-list" style="margin-top:10px"><button class="btn primary" data-act="switchToMingtu">进入命途书卷</button><button class="btn soft" data-act="openRenjianHub">打开人间百艺</button></div></div>';
  }
  const navHtml = '<div class="scroll-strip" style="margin-bottom:10px">' + navItems.map(n => '<button class="pill-tab ' + (currentTab===n.id?'active':'') + '" data-act="legacyNav" data-id="' + n.id + '">' + E(n.name) + '</button>').join('') + '</div>';
  main.innerHTML = navHtml + body;
}
window.__cyRenderDispatch = function(){
  if(state && state.created && state.mortalV4 && typeof window.__v4RenderCore === 'function') return window.__v4RenderCore();
  return renderLegacySandbox();
};
if(state && state.created && state.mortalV4 && typeof window.renderGame === 'function'){
  // Defer to v34_ui once it loads; dispatch already handles both modes.
}

// Close modal + death screen reopen + camera cleanup, replacing MutationObserver entirely
let closeHookInstalled = false;
function afterModalClosed(){
  if(window.V5Qr && typeof window.V5Qr.stopCamera === 'function'){ try { window.V5Qr.stopCamera(); } catch(_){} }
  setTimeout(() => {
    try {
      if(state && state.created && state.mortalDead && state.mortalV4 && !document.querySelector('#modalRoot .modal-sheet')){
        if(typeof V3.openV4DeathModal === 'function') V3.openV4DeathModal();
      } else if(state && !state.created && !document.getElementById('modalRoot')?.children.length){
        if(typeof window.renderOnboarding === 'function') window.renderOnboarding();
      }
    } catch(_){}
  }, 90);
}
function wrapCloseModal(){
  if(closeHookInstalled || typeof window.closeModal !== 'function') return;
  closeHookInstalled = true;
  const orig = window.closeModal;
  const wrapped = function(){
    const r = orig.apply(this, arguments);
    afterModalClosed();
    return r;
  };
  window.closeModal = wrapped;
  try { closeModal = wrapped; } catch(_){}
}

// Sound & settings topbar buttons
const soundBtn = document.getElementById('soundBtn');
if(soundBtn) soundBtn.addEventListener('click', () => {
  if(!state) return;
  state.soundOn = !(state.soundOn !== false);
  try { saveState(); renderHeader(); } catch(_){}
});
const settingsBtn = document.getElementById('settingsBtn');
if(settingsBtn) settingsBtn.addEventListener('click', () => {
  if(!state || !state.created){ toast('请先踏入命途'); return; }
  if(typeof window.openSettings === 'function') window.openSettings();
});
window.addEventListener('beforeunload', () => { try { if(state && state.created && typeof saveState === 'function') saveState(); } catch(_){} });
document.addEventListener('visibilitychange', () => { try { if(document.hidden && state && state.created) saveState(); } catch(_){} });
setInterval(() => {
  try {
    if(!state || !state.created || state.mortalDead) return;
    state.energy = Math.min(100, (state.energy || 0) + 0.25);
    const en = document.getElementById('energyVal'); if(en) en.textContent = Math.floor(state.energy) + '/100';
  } catch(_){}
}, 5000);

// Legacy click delegation for modal close, battle, v3 bridges, and legacy sandbox buttons
document.addEventListener('click', function(ev){
  const t = ev.target;
  if(!t || !t.closest) return;
  const closeEl = t.closest('[data-close]');
  if(closeEl){
    if(tribTimer) return;
    ev.preventDefault(); ev.stopPropagation();
    if(typeof battle !== 'undefined' && battle && !battle.over){ try { closeBattle(); } catch(_){} }
    else {
      closeModal();
      try { renderGame(); } catch(_){}
    }
    return;
  }
  if(t.classList && t.classList.contains('modal-backdrop') && !tribTimer){
    closeModal();
    try { renderGame(); } catch(_){}
    return;
  }
  const bact = t.closest('[data-bact]');
  if(bact && !bact.disabled){
    ev.preventDefault(); ev.stopPropagation();
    try { battleAction(bact.dataset.bact); } catch(e){ console.warn(e); }
    return;
  }
  const v3b = t.closest('[data-v3]');
  if(v3b && !v3b.disabled){
    const a = v3b.dataset.v3, d = v3b.dataset;
    if(a === 'roadChoice'){ ev.preventDefault(); ev.stopPropagation(); closeModal(); try { V3.resolveRoadChoice(Number(d.idx)||0); } catch(_){} renderGame(); return; }
    if(a === 'npcEnc'){ ev.preventDefault(); ev.stopPropagation(); closeModal(); try { V3.resolveNpcEncounter(d.id, Number(d.i)||0); } catch(_){} renderGame(); return; }
    if(a === 'heartChoice'){ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); try { V3.resolveHeartTrial(d.stance, {continueBreak:true}); } catch(_){} return; }
    if(a === 'useBattleItem'){ ev.preventDefault(); ev.stopPropagation(); try { V3.useCustomItem(d.id); } catch(_){} return; }
    if(a === 'chooseEndingBtn'){ ev.preventDefault(); ev.stopPropagation(); closeModal(); try { V3.chooseEnding(d.id); } catch(_){} return; }
  }
  const sact = t.closest('[data-sact]');
  if(sact){
    const sa = sact.dataset.sact;
    if(sa === 'manualSave'){ ev.preventDefault(); ev.stopPropagation(); saveState(); toast('已保存'); }
    else if(sa === 'export'){
      ev.preventDefault(); ev.stopPropagation();
      try {
        const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '尘缘问道-' + (state.name||'存档') + '.json'; a.click();
      } catch(_){}
    } else if(sa === 'import'){ ev.preventDefault(); ev.stopPropagation(); document.getElementById('importFile')?.click(); }
    else if(sa === 'reset'){ ev.preventDefault(); ev.stopPropagation(); if(window.V3 && V3.startNewLife) V3.startNewLife({name:state.name, originId:state.originId}); }
    return;
  }
  const actBtn = t.closest('[data-act]');
  if(actBtn && !actBtn.closest('[data-v4]') && !actBtn.closest('[data-v4act]')){
    const act = actBtn.dataset.act;
    if(act === 'closeBattle'){ ev.preventDefault(); ev.stopPropagation(); closeBattle(); return; }
    if(act === 'continueBattle'){ ev.preventDefault(); ev.stopPropagation(); const mid = battle && battle.mapId; closeBattle(); if(mid !== undefined && typeof explore === 'function') explore(mid); return; }
    if(act === 'openBreak'){ ev.preventDefault(); ev.stopPropagation(); try { openBreakModal(); } catch(e){ console.warn(e); } return; }
    if(act === 'cultOnceV53'){ ev.preventDefault(); ev.stopPropagation(); try { cultivateOnce(true); renderGame(); } catch(_){} return; }
    if(act === 'legacyNav'){ ev.preventDefault(); ev.stopPropagation(); currentTab = actBtn.dataset.id || 'cult'; renderGame(); return; }
    if(act === 'switchToMingtu'){ ev.preventDefault(); ev.stopPropagation(); try { if(window.V34Systems) V34Systems.toggleMortalMode(true); } catch(_){} return; }
    if(act === 'openRenjianHub'){ ev.preventDefault(); ev.stopPropagation(); state.mortalV4 = true; currentTab = 'renjian'; try { window.__v4RestoreRender(); renderGame(); } catch(_){} return; }
    if(act === 'openNovelHub'){ ev.preventDefault(); ev.stopPropagation(); closeModal(); setTimeout(() => window.V33Saga && V33Saga.openSagaNovelModal('novel'), 10); return; }
    if(act === 'openLongevityHub'){ ev.preventDefault(); ev.stopPropagation(); closeModal(); setTimeout(() => window.V33Eternal && V33Eternal.openLongevityModal(), 10); return; }
  }
});

window.addEventListener('keydown', function(e){
  if(e.key === 'Escape' && !tribTimer && (!battle || battle.over) && document.querySelector('#modalRoot .modal-sheet')){
    closeModal(); try { renderGame(); } catch(_){}
    return;
  }
  if(state && state.mortalV4 && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && ['1','2','3','4'].includes(e.key)){
    const tag = (e.target && e.target.tagName || '').toUpperCase();
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if(!state.created || document.querySelector('#modalRoot .modal-sheet')) return;
    e.preventDefault();
    const tabs = ['mingtu','cult','renjian','bag'];
    currentTab = tabs[Number(e.key)-1];
    renderGame();
  }
});

setTimeout(wrapCloseModal, 0);
window.__cyWrapCloseModal = wrapCloseModal;
})();
