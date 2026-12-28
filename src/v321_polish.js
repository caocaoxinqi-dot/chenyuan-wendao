(function(){
'use strict';

const BACKUP_KEY = "chenyuan_wendao_v321_backup";
let pendingImportObj = null;

window.addEventListener('keydown', function(e){
  if(state && state.mortalV4) return;
  if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target && e.target.tagName || '').toUpperCase();
  if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
  if(!state || !state.created) return;
  if(document.querySelector('#modalRoot .modal-sheet')) return;
  if(['1','2','3','4','5'].includes(e.key)){
    e.stopImmediatePropagation();
    const navItems = (typeof NAVS !== 'undefined' && NAVS.length) ? NAVS : [{id:'cult'},{id:'travel'},{id:'fate'},{id:'cave'},{id:'bag'}];
    currentTab = navItems[Number(e.key)-1].id;
    try { sound('tap'); } catch(_){}
    renderGame();
  }
}, true);

function summarizeSave(s){
  const realmName = (typeof REALMS !== 'undefined' && REALMS[s.realm] && REALMS[s.realm].name) || '炼气';
  return {
    name: String(s.name || '无名').slice(0,10),
    realm: realmName + ' 第 ' + (s.layer || 1) + ' 层',
    stones: Number(s.stones || 0),
    months: Number(s.worldMonths || 1),
    locName: (V3.getLoc(s.currentLoc) || {}).name || s.currentLoc || '未知',
    savedAt: s.lastSaved ? new Date(s.lastSaved).toLocaleString() : '未知时间'
  };
}
function writeCurrentBackup(){
  try {
    if(state && state.created){
      localStorage.setItem(BACKUP_KEY, JSON.stringify({savedAt:Date.now(), state:JSON.parse(JSON.stringify(state))}));
      return true;
    }
  } catch(e){ console.warn('写入备份失败', e); }
  return false;
}
function hasBackup(){
  try { const raw = localStorage.getItem(BACKUP_KEY); if(!raw) return null; const o = JSON.parse(raw); return o && o.state ? o : null; } catch(_){ return null; }
}
function performImport(obj){
  if(obj && obj.state && obj.created === undefined) obj = obj.state;
  if(!obj || obj.created !== true) throw new Error('存档缺少有效人生数据');
  writeCurrentBackup();
  try { closeBattleLoop(); } catch(_){}
  battle = null; clearInterval(autoTimer); autoTimer = null; tribTimer = null;
  state = safeMerge(createDefaultState(), JSON.parse(JSON.stringify(obj)));
  if(!state.created) throw new Error('存档缺少 created 标记');
  state._v34Importing = true;
  window.__v54Importing = true;
  try {
    if(typeof V3.v31?.mergeV31Fields === 'function') V3.v31.mergeV31Fields(state);
    if(typeof mergeV32Fields === 'function') mergeV32Fields(state);
    if(V3.mergeV3Fields && !Array.isArray(state.npcs)) state = V3.mergeV3Fields(state, obj);
  } finally { state._v34Importing = false; }
  setTimeout(()=>{ window.__v54Importing = false; }, 150);
  state.cultModeAuto = false;
  applyPreferences();
  saveState();
  draft = null;
  currentTab = state.mortalV4 ? 'mingtu' : 'cult';
  if(window.ui) ui.cultView = 'main';
  try { closeModal(); } catch(_){}
  document.getElementById('modalRoot').innerHTML = '';
  if(typeof window.__v4RestoreRender === 'function') window.__v4RestoreRender();
  renderHeader(); renderNav(); renderGame();
  toast('存档导入成功，旧档已自动备份');
}
window.performImport = performImport;

document.getElementById('importFile')?.addEventListener('change', async function(e){
  const file = e.target.files && e.target.files[0];
  if(!file) return;
  try {
    if(file.size > 20 * 1024 * 1024) throw new Error('too large');
    const rawObj = JSON.parse(await file.text());
    const obj = (rawObj && rawObj.format === 'chenyuan-save-v5' && rawObj.state) ? rawObj.state : rawObj;
    if(!obj || obj.created !== true || typeof obj.name !== 'string' || !obj.bag || typeof obj.bag !== 'object') throw new Error('bad');
    pendingImportObj = obj;
    const s = summarizeSave(obj);
    const cur = state && state.created ? summarizeSave(state) : null;
    const html = '<div class="modal-head"><h2>确认导入存档</h2><button class="icon-btn" data-close="1">✕</button></div>' +
      '<div class="modal-body">' +
      (cur ? '<div class="v321-danger-box"><b>当前浏览器存档将被覆盖</b><br>「' + esc(cur.name) + '」 · ' + cur.realm + ' · 灵石 ' + fmt(cur.stones) + '<br><span class="tiny muted">覆盖前会自动备份旧档，可在设置里一键恢复。</span></div>' : '<div class="callout">当前还没有已开启的人生，可直接导入。</div>') +
      '<div class="v321-preview-card"><div class="tiny muted">待导入存档</div><b>「' + esc(s.name) + '」 · ' + s.realm + '</b><br>所在：' + esc(s.locName) + ' · 世界已行 ' + s.months + ' 月 · 灵石 ' + fmt(s.stones) + '<br><span class="tiny muted">存档时间：' + esc(s.savedAt) + '</span></div>' +
      '</div><div class="modal-foot" style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px"><button class="btn" data-close="1">取消</button><button class="btn primary" id="v321ConfirmImport">确认覆盖并导入</button></div>';
    openModal(html, true);
    document.getElementById('v321ConfirmImport').onclick = function(){
      try { performImport(pendingImportObj); pendingImportObj = null; }
      catch(err){ console.warn(err); closeModal(); toast('导入失败：存档校验未通过'); }
    };
  } catch(err){
    console.warn('导入解析失败', err);
    toast('存档文件格式不正确或已损坏，导入已取消');
  } finally { e.target.value = ''; }
});

const _startNewLife321 = V3.startNewLife;
if(typeof _startNewLife321 === 'function'){
  V3.startNewLife = function(opts){
    opts = opts || {};
    if(state && state.created && !opts._forceNewLife){
      const cur = summarizeSave(state);
      const name = String(opts.name || (typeof draft !== 'undefined' && draft && draft.name) || '无名').trim().slice(0,10) || '无名';
      openModal('<div class="modal-head"><h2>开启新的人生？</h2><button class="icon-btn" data-close="1">✕</button></div>' +
        '<div class="modal-body"><div class="v321-danger-box"><b>你将离开「' + esc(cur.name) + '」的一生</b><br>当前进度：' + cur.realm + ' · 灵石 ' + fmt(cur.stones) + '<br>旧档会自动备份，可在设置中恢复。</div></div>' +
        '<div class="modal-foot" style="display:grid;grid-template-columns:1fr 1.3fr;gap:8px"><button class="btn" data-close="1">再想想</button><button class="btn primary" id="v321ConfirmNewLife">确认开启新人生</button></div>', true);
      document.getElementById('v321ConfirmNewLife').onclick = function(){
        writeCurrentBackup(); pendingImportObj = null; draft = null;
        document.getElementById('modalRoot').innerHTML = '';
        try { closeModal(); } catch(_){}
        _startNewLife321(Object.assign({}, opts, {name:name, _forceNewLife:true}));
        toast('已开启新人生（旧档已自动备份）');
      };
      return null;
    }
    return _startNewLife321(opts);
  };
  window.startNewLife = V3.startNewLife;
}

function injectRestoreBtn(){
  const mb = document.querySelector('#modalRoot .modal-body');
  if(!mb) return;
  const title = document.querySelector('#modalRoot .modal-head h2');
  if(!title || String(title.textContent || '').indexOf('设置') < 0) return;
  const bkp = hasBackup();
  if(!bkp || mb.querySelector('#v321RestoreBtn')) return;
  const btn = document.createElement('button');
  btn.id = 'v321RestoreBtn'; btn.className = 'btn soft block'; btn.type = 'button';
  const bs = summarizeSave(bkp.state);
  btn.style.marginTop = '8px';
  btn.textContent = '恢复自动备份（「' + bs.name + '」' + bs.realm + '）';
  btn.onclick = function(){
    try { const keep = bkp; performImport(bkp.state); localStorage.setItem(BACKUP_KEY, JSON.stringify(keep)); toast('已从自动备份恢复'); }
    catch(_){ toast('备份数据损坏，无法恢复'); }
  };
  mb.appendChild(btn);
}
document.addEventListener('click', function(e){
  const b = e.target && e.target.closest && e.target.closest('#v321RestoreBtn');
  if(!b || !b.onclick) return;
}, true);

window.V321 = {
  version: '5.3.0',
  writeCurrentBackup,
  hasBackup,
  summarizeSave,
  searchFeatures32: function(q){ return V3.v32.searchFeatures32(q); },
  injectRestoreBtn
};
if(window.V5Kernel && window.V5Kernel.on){
  window.V5Kernel.on('modal', injectRestoreBtn);
  window.V5Kernel.on('modalReady', injectRestoreBtn);
}
document.addEventListener('click', function(){
  setTimeout(() => {
    if(document.getElementById('modalRoot')?.querySelector('.modal-head h2')) injectRestoreBtn();
  }, 20);
}, true);

setTimeout(function(){
  try {
    if(window.V5Kernel && window.V5Kernel.on && !window.__v321KBound){
      window.__v321KBound = true;
      window.V5Kernel.on('modal', injectRestoreBtn);
      window.V5Kernel.on('modalReady', injectRestoreBtn);
    }
    if(window.__v4WrapCloseModalHook) window.__v4WrapCloseModalHook();
    if(typeof initPWA === 'function') initPWA();
  } catch(_){}
}, 50);
})();
