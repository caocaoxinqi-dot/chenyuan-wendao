(function(){
'use strict';
const DB_NAME = 'chenyuan_wendao_saves';
const DB_VERSION = 1;
const STORE = 'saves';
const SCHEMA_VERSION = 5;
const SAVE_MARKER = 'chenyuan-save-v5';
const K = window.V5Kernel;

let dbPromise = null;
let dbAvailable = true;
let readOnly = false;
let lastError = '';
let mirrorOk = true;
let mirrorWarned = false;
let saveSeq = 0;
let testFailure = '';
let baseSave = null;
let queue = Promise.resolve();
let backupQueue = Promise.resolve();
let snapQueue = Promise.resolve();
const snapPending = Object.create(null);
const SNAP_KEEP = 12;

function clone(value){
  try { return JSON.parse(JSON.stringify(value)); } catch(_){ return null; }
}
function byteSize(text){ return new Blob([String(text || '')]).size; }
function now(){ return Date.now(); }

function openDb(){
  if(dbPromise) return dbPromise;
  dbPromise = new Promise(function(resolve, reject){
    if(!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = function(){
      const db = request.result;
      if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, {keyPath:'id'});
    };
    request.onsuccess = function(){ resolve(request.result); };
    request.onerror = function(){ reject(request.error || new Error('IndexedDB open failed')); };
  }).catch(function(err){
    dbAvailable = false;
    throw err;
  });
  return dbPromise;
}
function idbGet(key){
  return openDb().then(function(db){
    return new Promise(function(resolve, reject){
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = function(){ resolve(req.result || null); };
      req.onerror = function(){ reject(req.error); };
    });
  });
}
function idbPut(key, value){
  return openDb().then(function(db){
    return new Promise(function(resolve, reject){
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value);
      tx.oncomplete = function(){ resolve(true); };
      tx.onerror = function(){ reject(tx.error || new Error('IndexedDB write failed')); };
      tx.onabort = function(){ reject(tx.error || new Error('IndexedDB transaction aborted')); };
    });
  });
}
function idbDelete(key){
  return openDb().then(function(db){
    return new Promise(function(resolve, reject){
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(key);
      tx.oncomplete = function(){ resolve(true); };
      tx.onerror = function(){ reject(tx.error || new Error('IndexedDB delete failed')); };
      tx.onabort = function(){ reject(tx.error || new Error('IndexedDB delete aborted')); };
    });
  });
}
function idbKeys(){
  return openDb().then(function(db){
    return new Promise(function(resolve, reject){
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAllKeys();
      req.onsuccess = function(){ resolve(req.result || []); };
      req.onerror = function(){ reject(req.error); };
    });
  });
}

function defaultV5Plus(s){
  const p = s.v5plus || (s.v5plus = {});
  p.version = Math.max(2, Number(p.version) || 1);
  p.echoes = Array.isArray(p.echoes) ? p.echoes : [];
  p.mastery = p.mastery || {};
  p.chain = p.chain || {step:0, completed:[], at:0};
  p.npc = p.npc || {lastAgeMonth:0, deaths:[], betrayals:[], farewells:{}, extended:{}, inherited:{}};
  p.life = p.life || {omens:{}, pendingOmen:null, extensionCount:0, methods:{}, lastOmenMonth:-99};
  p.combat = p.combat || {wounds:[], wins:0, bossKills:0, phasesSeen:0};
  p.meta = p.meta || {};
  p.meta.pastLives = Array.isArray(p.meta.pastLives) ? p.meta.pastLives : [];
  p.meta.endings = p.meta.endings || {};
  p.meta.scenes = p.meta.scenes || {};
  p.meta.talents = p.meta.talents || {};
  p.meta.achievements = p.meta.achievements || {};
  p.meta.seenEvents = p.meta.seenEvents || {};
  p.meta.build = p.meta.build || {fruit:'', era:''};
  p.guide = p.guide || {version:1, skipped:false, dismissed:false, steps:{}, goal:null, goalDone:false};
  p.ui = Object.assign({fontScale:'normal', eyeCare:false, reduceMotion:false, vibration:true}, p.ui || {});
  return p;
}

function migrate(raw){
  if(!raw || typeof raw !== 'object') throw new Error('存档内容为空或格式错误');
  const source = clone(raw) || {};
  const from = Number(source.saveSchema) || (source.v5plus ? 5 : source.v34 ? 4 : 3);
  const s = source.state && typeof source.state === 'object' ? clone(source.state) : source;
  s.endings = Array.isArray(s.endings) ? s.endings : [];
  s.achievements = Array.isArray(s.achievements) ? s.achievements : [];
  s.titles = Array.isArray(s.titles) ? s.titles : [];
  s.npcs = Array.isArray(s.npcs) ? s.npcs : [];
  s.reincarnations = Number(s.reincarnations) || 0;
  s.unlock40 = s.unlock40 && typeof s.unlock40 === 'object' ? s.unlock40 : {};
  s.worldMonths = Math.max(1, Number(s.worldMonths) || 1);
  const ageMonths = Number(s.ageMonths);
  s.ageMonths = Math.max(0, Number.isFinite(ageMonths) ? ageMonths : 18 * 12);
  s.bag = s.bag && typeof s.bag === 'object' ? s.bag : {};
  defaultV5Plus(s);
  s.saveSchema = SCHEMA_VERSION;
  return {state:s, from, to:SCHEMA_VERSION, migrated:from < SCHEMA_VERSION};
}

function persistIdb(key, record){
  if(testFailure === 'all' || testFailure === 'idb') return Promise.reject(new Error('Simulated quota failure'));
  return idbPut(key, record).catch(function(err){
    dbAvailable = false;
    throw err;
  });
}

function notifyReadOnly(err){
  readOnly = true;
  lastError = String((err && err.name) || err || 'quota');
  try {
    if(typeof toast === 'function') toast('存档写入失败：已进入只读保护，请立即导出备份');
  } catch(_){}
  try { renderReadOnlyBar(); } catch(_){}
  try {
    if(typeof openModal === 'function' && !document.getElementById('v5SaveReadOnlyModal')){
      openModal(`<div class="modal-head"><h2>存档只读保护</h2><button class="icon-btn" data-close="1">✕</button></div>
        <div class="modal-body" id="v5SaveReadOnlyModal">
          <div class="v5-save-danger"><b>浏览器拒绝写入存档（${String(lastError).replace(/[<>&]/g,'')}）</b>
          <p>旧存档仍保留在浏览器中，没有被覆盖。为避免继续操作造成进度丢失，本局已切换为只读保护。</p>
          <p>请先导出当前存档，再清理浏览器空间或换浏览器导入。</p></div>
          <div class="v5-save-actions"><button class="v5plus-btn primary" data-v5save="export">导出存档</button>
          <button class="v5plus-btn" data-v5save="retry">重试写入</button>
          <button class="v5plus-btn" data-close="1">我知道了</button></div>
        </div>`, true);
      const el = document.getElementById('v5SaveReadOnlyModal');
      if(el) el.dataset.readonly = '1';
    }
  } catch(_){}
}
function notifyMirrorDegraded(err){
  mirrorOk = false;
  lastError = 'mirror:' + String((err && err.name) || err || 'quota');
  if(mirrorWarned) return;
  mirrorWarned = true;
  try { if(typeof toast === 'function') toast('本地镜像空间不足，已继续使用 IndexedDB 主存档'); } catch(_){}
}
function clearReadOnly(){
  readOnly = false;
  lastError = '';
  const bar = document.getElementById('v5SaveReadOnlyBar');
  if(bar) bar.remove();
}
function renderReadOnlyBar(){
  if(!readOnly || document.getElementById('v5SaveReadOnlyBar')) return;
  const bar = document.createElement('div');
  bar.id = 'v5SaveReadOnlyBar';
  bar.innerHTML = '<b>存档只读保护</b><span>写入失败，旧档未损坏。请先导出备份。</span><button type="button" data-v5save="export">导出</button>';
  document.body.appendChild(bar);
}

function buildRecord(s){
  const data = clone(s) || {};
  data.saveSchema = SCHEMA_VERSION;
  return {id:'current', schema:SCHEMA_VERSION, savedAt:Number(data.lastSaved) || now(), data};
}
function writeMirror(s){
  if(testFailure === 'all' || testFailure === 'ls') throw new Error('Simulated localStorage quota failure');
  localStorage.setItem(typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : 'chenyuan_wendao_save_v1', JSON.stringify(s));
}

function rotateBackups(record){
  backupQueue = backupQueue.then(function(){
    return Promise.all([idbGet('backup-1'), idbGet('backup-2'), idbGet('backup-3')]).then(function(old){
      const next = [
        record,
        old[0] || null,
        old[1] || null
      ];
      return Promise.all(next.map(function(rec, i){
        return rec ? idbPut('backup-' + (i + 1), Object.assign({}, rec, {id:'backup-' + (i + 1)})) : null;
      }));
    });
  }).catch(function(){});
  return backupQueue;
}

function saveNow(){
  if(!state) return false;
  if(readOnly){
    try { if(typeof toast === 'function') toast('当前为存档只读保护，请先导出备份或重试写入'); } catch(_){}
    return false;
  }
  state.lastSaved = now();
  state.version = 3;
  state.saveSchema = SCHEMA_VERSION;
  defaultV5Plus(state);
  const record = buildRecord(state);
  let lsOk = true, idbOk = true;
  try { writeMirror(state); mirrorOk = true; mirrorWarned = false; }
  catch(_err){
    lsOk = false;
    lastError = String(_err && _err.name || _err || 'quota');
  }
  saveSeq++;
  const seq = saveSeq;
  if(!lsOk && baseSave && testFailure === ''){
    try { baseSave(); } catch(_){}
  }
  const writeIdb = persistIdb('current', record).then(function(){
    if(!lsOk && seq === saveSeq) notifyMirrorDegraded(new Error(lastError || 'quota'));
    if(saveSeq % 12 === 0) return rotateBackups(record);
    return true;
  }).catch(function(err){
    idbOk = false;
    lastError = String(err && err.name || err || 'idb_error');
    if(seq === saveSeq) notifyReadOnly(new Error(lastError || 'quota'));
    return false;
  });
  queue = queue.then(function(){ return writeIdb; });
  const idbSimulatedFail = (testFailure === 'all' || testFailure === 'idb');
  return !idbSimulatedFail;
}

function currentStorageStatus(){
  let bytes = 0;
  try { bytes = byteSize(localStorage.getItem(typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : 'chenyuan_wendao_save_v1') || ''); } catch(_){}
  return {
    mode: readOnly ? 'readonly' : (dbAvailable ? (mirrorOk ? 'indexeddb+mirror' : 'indexeddb') : 'localStorage'),
    readOnly, bytes, lastError, idbAvailable:dbAvailable, mirrorOk, queued:saveSeq
  };
}

function exportText(s){
  const data = clone(s || state) || {};
  data.saveSchema = SCHEMA_VERSION;
  return JSON.stringify({format:SAVE_MARKER, schema:SCHEMA_VERSION, exportedAt:now(), state:data}, null, 2);
}
function importText(text){
  let raw;
  try { raw = JSON.parse(String(text || '')); } catch(_){ return {ok:false, text:'存档文件不是合法 JSON'}; }
  let result;
  try { result = migrate(raw); } catch(err){ return {ok:false, text:String(err.message || err)}; }
  if(!result.state || !result.state.created) return {ok:false, text:'存档缺少有效人生数据'};
  if(typeof performImport === 'function'){
    try { performImport(result.state); } catch(err){ return {ok:false, text:'导入失败：' + String(err.message || err)}; }
  } else {
    state = typeof safeMerge === 'function' ? safeMerge(createDefaultState(), result.state) : result.state;
    try { window.__v4RestoreRender && window.__v4RestoreRender(); renderGame(); } catch(_){}
  }
  saveNow();
  return {ok:true, state:result.state, migrated:result.migrated, from:result.from, to:result.to};
}
function snapshot(label){
  if(!state || !state.created) return Promise.resolve(null);
  const safeLabel = String(label || 'node').replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'node';
  if(snapPending[safeLabel]) return snapPending[safeLabel];
  const record = buildRecord(state);
  record.id = 'snap-' + now() + '-' + safeLabel;
  record.label = String(label || '关键节点');
  const pending = snapQueue.then(function(){
    return persistIdb(record.id, record);
  }).then(function(){
    return pruneSnapshots(SNAP_KEEP);
  }).then(function(){
    return record;
  }).catch(function(){
    return null;
  }).then(function(result){
    delete snapPending[safeLabel];
    return result;
  });
  snapPending[safeLabel] = pending;
  snapQueue = pending.then(function(){}, function(){});
  return pending;
}
function pruneSnapshots(keep){
  return idbKeys().then(function(keys){
    const snaps = keys.filter(function(k){ return String(k).indexOf('snap-') === 0; }).sort(function(a, b){
      const ta = Number(String(a).split('-')[1]) || 0;
      const tb = Number(String(b).split('-')[1]) || 0;
      if(ta !== tb) return ta - tb;
      return String(a) < String(b) ? -1 : (String(a) > String(b) ? 1 : 0);
    });
    const overflow = snaps.length - keep;
    if(overflow <= 0) return true;
    return Promise.all(snaps.slice(0, overflow).map(function(k){ return idbDelete(k); }));
  }).catch(function(){ return false; });
}
function listBackups(){
  return idbKeys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return /^(backup-|snap-)/.test(k); }).map(function(k){ return idbGet(k); }));
  }).then(function(list){
    return list.filter(Boolean).sort(function(a,b){ return (b.savedAt || 0) - (a.savedAt || 0); });
  }).catch(function(){ return []; });
}
function restoreBackup(key){
  return idbGet(key || 'backup-1').then(function(rec){
    if(!rec || !rec.data) throw new Error('没有可恢复的备份');
    const result = migrate(rec.data);
    if(typeof performImport === 'function') performImport(result.state);
    else {
      state = typeof safeMerge === 'function' ? safeMerge(createDefaultState(), result.state) : result.state;
      try { window.__v4RestoreRender && window.__v4RestoreRender(); renderGame(); } catch(_){}
    }
    clearReadOnly();
    saveNow();
    return {ok:true, state:state, label:rec.label || key};
  }).catch(function(err){ return {ok:false, text:String(err.message || err)}; });
}

function downloadText(filename, text){
  try {
    const blob = new Blob([text], {type:'application/json;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = filename;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    return true;
  } catch(_){ return false; }
}
function openImportPicker(){
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'application/json,.json'; input.style.display = 'none';
  input.onchange = function(){
    const file = input.files && input.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = function(){
      const res = importText(reader.result);
      try { if(typeof toast === 'function') toast(res.ok ? '存档已导入并迁移' : res.text); } catch(_){}
    };
    reader.readAsText(file);
  };
  document.body.appendChild(input);
  input.click();
  setTimeout(function(){ input.remove(); }, 2000);
}

function ensureStyles(){
  if(document.getElementById('v5SaveStyles')) return;
  const st = document.createElement('style');
  st.id = 'v5SaveStyles';
  st.textContent = [
    '#v5SaveReadOnlyBar{position:fixed;left:0;right:0;top:0;z-index:99998;background:#8f2b20;color:#fff7ec;padding:7px 12px;display:flex;gap:8px;align-items:center;justify-content:center;font-size:12px;box-shadow:0 4px 16px rgba(0,0,0,.25);}',
    '#v5SaveReadOnlyBar button{border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.12);color:#fff;border-radius:8px;padding:3px 9px;font-size:11px;}',
    '.v5-save-danger{border:1px solid #e4b7ae;background:#fbefec;border-radius:12px;padding:10px 12px;color:#76281f;font-size:12.5px;line-height:1.7;}.v5-save-danger p{margin:5px 0 0;}',
    '.v5-save-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;}.v5-save-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px;}.v5-save-stat{background:#f6f1e6;border:1px solid #e5dccb;border-radius:10px;padding:8px 9px;font-size:11px;color:#6e6253;}.v5-save-stat b{display:block;font-size:13px;color:#3b3228;margin-top:2px;}'
  ].join('\n');
  document.head.appendChild(st);
}
function settingsPanelHtml(){
  const st = currentStorageStatus();
  return `<div class="v5plus-card" id="v5SavePanel" data-v5save-panel="1">
    <div class="v5plus-card-head"><b>存档安全 · SaveManager 2.0</b><span class="v5plus-tag ${st.readOnly ? 'red' : 'green'}">${st.readOnly ? '只读保护' : '已保护'}</span></div>
    <div class="v5-save-grid">
      <div class="v5-save-stat">主存模式<b>${st.mode === 'indexeddb+mirror' ? 'IndexedDB + 本地镜像' : st.mode}</b></div>
      <div class="v5-save-stat">当前存档体积<b>${(st.bytes / 1024).toFixed(1)} KB</b></div>
      <div class="v5-save-stat">存档结构版本<b>v${SCHEMA_VERSION}</b></div>
      <div class="v5-save-stat">自动备份槽<b>3 槽 + 关键节点快照</b></div>
    </div>
    <div class="v5-save-actions">
      <button class="v5plus-btn primary" data-v5qr="send">扫码转移本世</button>
      <button class="v5plus-btn" data-v5qr="recv">扫码接收存档</button>
      <button class="v5plus-btn primary" data-v5save="export">导出存档文件</button>
      <button class="v5plus-btn" data-v5save="import">导入存档文件</button>
      <button class="v5plus-btn" data-v5save="restore">恢复最近备份</button>
      <button class="v5plus-btn" data-v5save="retry">立即保存</button>
    </div>
    <div class="v5plus-muted">IndexedDB 主存 + localStorage 镜像；每 12 次保存轮换三槽备份，新开人生与破境会留下关键节点快照。</div>
  </div>`;
}
function injectSettingsPanel(){
  ensureStyles();
  const body = document.querySelector('#modalRoot .modal-body');
  if(!body) return;
  const title = document.querySelector('#modalRoot .modal-head h2');
  if(!title || String(title.textContent || '').indexOf('设置') < 0) return;
  if(body.querySelector('#v5SavePanel')) return;
  body.insertAdjacentHTML('beforeend', settingsPanelHtml());
}
function handleSaveClick(ev){
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-v5save]') : null;
  if(!btn) return;
  const act = btn.dataset.v5save;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(act === 'export'){
    const text = exportText(state);
    if(downloadText(`尘缘问道-${(state && state.name) || '存档'}-v5.json`, text)) {
      try { if(typeof toast === 'function') toast('存档已导出'); } catch(_){}
    } else {
      try { if(typeof fallbackCopyV5 === 'function') fallbackCopyV5(text); } catch(_){}
    }
  } else if(act === 'import') openImportPicker();
  else if(act === 'restore'){
    restoreBackup('backup-1').then(function(res){
      try { if(typeof toast === 'function') toast(res.ok ? '已恢复最近备份' : res.text); } catch(_){}
    });
  } else if(act === 'retry'){
    clearReadOnly();
    const ok = saveNow();
    try { if(typeof toast === 'function') toast(ok ? '已重新保存' : '仍无法写入，请先导出存档'); } catch(_){}
    const panel = document.getElementById('v5SavePanel');
    if(panel) panel.outerHTML = settingsPanelHtml();
  }
}

function installSaveWrap(){
  if(!baseSave) baseSave = window.saveState;
  if(window.saveState && window.saveState.__v5SaveManager) return;
  const wrapped = function(){
    if(readOnly) return false;
    return saveNow();
  };
  Object.defineProperty(wrapped, '__v5SaveManager', {value:true});
  window.saveState = wrapped;
  try { saveState = wrapped; } catch(_){}
}
function restoreFromIdbIfNewer(){
  if(!state) return Promise.resolve(false);
  return idbGet('current').then(function(rec){
    if(!rec || !rec.data) return false;
    let mirrorSaved = 0;
    try {
      const raw = localStorage.getItem(typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : 'chenyuan_wendao_save_v1');
      if(raw){ const mirror = JSON.parse(raw); mirrorSaved = Number(mirror && mirror.lastSaved) || 0; }
    } catch(_){}
    const localSaved = mirrorSaved > 0 ? mirrorSaved : (Number(state.lastSaved) || 0);
    const remoteSaved = Number(rec.savedAt || rec.data.lastSaved) || 0;
    if(remoteSaved <= localSaved) return false;
    const migrated = migrate(rec.data);
    state = typeof safeMerge === 'function' ? safeMerge(createDefaultState(), migrated.state) : migrated.state;
    try { if(window.V10Wire && typeof V10Wire.ensureAll === 'function') V10Wire.ensureAll(state); } catch(_){}
    try { window.__v4RestoreRender && window.__v4RestoreRender(); renderGame(); } catch(_){}
    try { if(typeof toast === 'function') toast('已从 IndexedDB 主存恢复较新的存档'); } catch(_){}
    return true;
  }).catch(function(){ return false; });
}

ensureStyles();
installSaveWrap();
if(K){
  K.registerClick(handleSaveClick);
    K.on('modal', function(){ try { injectSettingsPanel(); } catch(_){} });
  K.on('modalReady', injectSettingsPanel);
  K.on('beforeLifecycle', function(){ if(state && state.created) snapshot('lifecycle'); });
  K.on('breakDone', function(res){ if(res && res.success) snapshot('breakthrough'); });
  K.on('timeAdvance', function(){ if(state && state.created && (state.worldMonths || 1) % 120 === 0) snapshot('decade'); });
} else {
  document.addEventListener('click', handleSaveClick, true);
}

window.V5Save = {
  version:'5.3.0',
  schemaVersion:SCHEMA_VERSION,
  migrate,
  saveNow,
  flush:function(){ return queue.then(function(){ return true; }, function(){ return false; }); },
  init:restoreFromIdbIfNewer,
  exportText,
  importText,
  snapshot,
  listBackups,
  restoreBackup,
  status:currentStorageStatus,
  clearReadOnly,
  _setFailureMode:function(mode){ testFailure = mode || ''; },
  _notifyReadOnly:function(err){ notifyReadOnly(err || new Error('quota')); }
};
setTimeout(function(){ restoreFromIdbIfNewer(); }, 60);
})();
