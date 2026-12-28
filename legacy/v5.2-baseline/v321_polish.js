<style id="v321Styles">
body.v321-prestart #bottomNav,body.v321-prestart #statusRibbon{visibility:hidden}
@media(max-width:420px){
  .topbar{padding-left:12px;padding-right:8px;gap:6px}
  .seal{width:36px;height:36px;font-size:20px}
  .brand-title{font-size:17px}
  .brand-sub{font-size:10px}
  .topbar .icon-btn{width:40px;height:44px}
}
.v321-update-banner{position:sticky;top:-14px;z-index:9;margin:-14px -14px 10px;padding:9px 14px;background:#1d3029;color:#f4edde;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;box-shadow:0 4px 14px rgba(0,0,0,.14)}
.v321-update-banner button{background:#aa3b2b;color:#fff8eb;border:0;border-radius:6px;padding:6px 12px;font-weight:700;white-space:nowrap;min-height:34px}
.v321-preview-card{background:rgba(255,253,248,.7);border:1px solid var(--color-line);border-radius:8px;padding:11px 12px;margin:10px 0;line-height:1.75;font-size:13px}
.v321-preview-card b{font-family:var(--font-display);font-size:15px}
.v321-danger-box{border:1px solid rgba(166,45,37,.35);background:rgba(170,59,43,.06);border-radius:8px;padding:11px 12px;font-size:13px;line-height:1.7;margin-bottom:12px}
.v321-prestart-tip{text-align:center}
</style>
<script data-v3-module="v321_polish.js">
(function(){
'use strict';

/* ---------- 一、键盘快捷键边界修复：输入框/未开局/其他弹窗内不误触 ---------- */
window.addEventListener('keydown',e=>{
  if(state?.mortalV4)return;
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
  const tag=(e.target&&e.target.tagName||'').toUpperCase();
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(e.target&&e.target.isContentEditable))return;
  if(!state||!state.created)return;
  const hasModal=!!$('#modalRoot')?.children.length;
  if(hasModal){
    if(e.key==='Escape'){
      if(!tribTimer&&(!battle||battle.over)){
        e.stopImmediatePropagation();e.preventDefault();
        if(battle)closeBattle();else{closeModal();renderGame();}
      }
    }
    return;
  }
  if(['1','2','3','4','5'].includes(e.key)){
    e.stopImmediatePropagation();
    currentTab=NAVS[Number(e.key)-1].id;sound('tap');renderGame();
  }else if(e.code==='Space'&&currentTab==='cult'){
    e.stopImmediatePropagation();e.preventDefault();cultivateOnce(true);
  }else if(e.key==='/'){
    e.preventDefault();e.stopImmediatePropagation();openFeatureHub32('');
    setTimeout(()=>$('#v32HubSearch')?.focus(),60);
  }
},true);

/* ---------- 二、未创角隔离：底层只渲染引导占位，功能索引不可越权进入 ---------- */
const _renderGame321=renderGame;
renderGame=function(){
  if(!state||!state.created){
    document.body.classList.add('v321-prestart');
    renderHeader();
    const main=$('#appMain');
    if(main)main.innerHTML='<div class="empty-state" style="margin-top:40px"><span class="big-glyph">道</span><h2 class="serif">一卷凡尘，等你落笔</h2><p class="small muted" style="margin-top:6px">在命格册上择一道出身，再入红尘</p></div>';
    return;
  }
  document.body.classList.remove('v321-prestart');
  return _renderGame321();
};
window.renderGame=renderGame;

const _openFeatureHub32=openFeatureHub32;
openFeatureHub32=function(initialQ){
  if(!state||!state.created){toast('请先择定出身踏入仙途，再使用功能总目录');return;}
  return _openFeatureHub32(initialQ);
};
window.openFeatureHub32=openFeatureHub32;
V3.v32.openFeatureHub32=openFeatureHub32;

const _openSettingsPre=openSettings;
openSettings=function(){
  const r=_openSettingsPre();
  try{
    if(!state||!state.created){
      document.querySelectorAll('#modalRoot [data-v3="manualSave"]').forEach(b=>b.remove());
      const h2=document.querySelector('#modalRoot .modal-head h2');if(h2)h2.textContent='设置与存档';
    }
  }catch(_){}
  return r;
};
window.openSettings=openSettings;V3.openSettings=openSettings;
$('#settingsBtn').onclick=null;
$('#settingsBtn').addEventListener('click',()=>{openSettings();if(state?.soundOn)sound('tap');});

/* ---------- 三、存档安全：导入预览确认 + 自动备份旧档可恢复 + 新人生二次确认 ---------- */
const BACKUP_KEY='chenyuan_wendao_v321_backup';
let pendingImportObj=null;

function summarizeSave(s){
  const realmName=REALMS[s.realm]?.name||'炼气';
  return {
    name:String(s.name||'无名').slice(0,10),
    realm:`${realmName} 第 ${s.layer||1} 层`,
    stones:Number(s.stones||0),
    months:Number(s.worldMonths||1),
    locName:(V3.getLoc(s.currentLoc)||{}).name||s.currentLoc||'未知',
    savedAt:s.lastSaved?new Date(s.lastSaved).toLocaleString():'未知时间',
    hasPets:!!(s.pets&&Array.isArray(s.pets.list)&&s.pets.list.length)
  };
}
function writeCurrentBackup(){
  try{
    if(state&&state.created){
      localStorage.setItem(BACKUP_KEY,JSON.stringify({savedAt:Date.now(),state:JSON.parse(JSON.stringify(state))}));
      return true;
    }
  }catch(e){console.warn('写入备份失败',e);}
  return false;
}
function hasBackup(){
  try{const raw=localStorage.getItem(BACKUP_KEY);if(!raw)return null;const o=JSON.parse(raw);return o&&o.state?o:null;}catch(_){return null;}
}
function performImport(obj){
  writeCurrentBackup();
  closeBattleLoop();battle=null;clearInterval(autoTimer);autoTimer=null;tribTimer=null;
  state=safeMerge(createDefaultState(),obj);
  if(!state.created)throw new Error('存档缺少 created 标记');
  if(typeof V3.v31?.mergeV31Fields==='function')V3.v31.mergeV31Fields(state);
  mergeV32Fields(state);
  state.cultModeAuto=!!state.cultModeAuto;
  applyPreferences();restartAutoTimer();saveState();
  draft=null;currentTab='cult';ui.cultView='main';
  closeModal();renderHeader();renderNav();renderGame();
  toast('存档导入成功，旧档已自动备份');
}
const oldFileInput=$('#importFile');
const newFileInput=oldFileInput.cloneNode(true);
oldFileInput.replaceWith(newFileInput);
newFileInput.addEventListener('change',async e=>{
  const file=e.target.files&&e.target.files[0];
  if(!file)return;
  try{
    if(file.size>15*1024*1024)throw new Error('too large');
    const obj=JSON.parse(await file.text());
    if(!obj||obj.created!==true||typeof obj.name!=='string'||typeof obj.bag!=='object')throw new Error('bad');
    pendingImportObj=obj;
    const s=summarizeSave(obj);
    const cur=state&&state.created?summarizeSave(state):null;
    const html=`<div class="modal-head"><h2>确认导入存档</h2><button class="icon-btn" data-close="1" aria-label="取消">✕</button></div>
      <div class="modal-body">
        ${cur?`<div class="v321-danger-box"><b>当前浏览器存档将被覆盖</b><br>「${esc(cur.name)}」· ${cur.realm} · 灵石 ${fmt(cur.stones)}<br><span class="tiny muted">覆盖前会自动备份旧档，可在设置里一键恢复。</span></div>`:'<div class="callout">当前还没有已开启的人生，可直接导入。</div>'}
        <div class="v321-preview-card"><div class="tiny muted">待导入存档</div><b>「${esc(s.name)}」 · ${s.realm}</b><br>所在：${esc(s.locName)} · 世界已行 ${s.months} 月 · 灵石 ${fmt(s.stones)}${s.hasPets?' · 携有灵宠':''}<br><span class="tiny muted">存档时间：${esc(s.savedAt)}</span></div>
      </div>
      <div class="modal-foot" style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px"><button class="btn" data-close="1">取消</button><button class="btn primary" id="v321ConfirmImport">确认覆盖并导入</button></div>`;
    openModal(html,true);
    $('#v321ConfirmImport').onclick=()=>{
      try{performImport(pendingImportObj);pendingImportObj=null;}
      catch(err){console.warn(err);closeModal();toast('导入失败：存档校验未通过');}
    };
  }catch(err){
    console.warn('导入解析失败',err);
    toast('存档文件格式不正确或已损坏，导入已取消');
  }finally{e.target.value='';}
});

const _startNewLife321=V3.startNewLife;
V3.startNewLife=function(opts={}){
  if(state&&state.created&&!opts._forceNewLife){
    const cur=summarizeSave(state);
    const name=String(opts.name||draft?.name||'无名').trim().slice(0,10);
    const seed=opts.seed, originId=opts.originId, rootId=opts.rootId, rules=opts.rules, showIntro=opts.showIntro, soundOn=opts.soundOn;
    openModal(`<div class="modal-head"><h2>开启新的人生？</h2><button class="icon-btn" data-close="1" aria-label="取消">✕</button></div>
      <div class="modal-body"><div class="v321-danger-box"><b>你将离开「${esc(cur.name)}」的一生</b><br>当前进度：${cur.realm} · 灵石 ${fmt(cur.stones)}<br>新角色「${esc(name)}」将从第 1 层重新开始。旧档会自动备份，可在设置中恢复。</div></div>
      <div class="modal-foot" style="display:grid;grid-template-columns:1fr 1.3fr;gap:8px"><button class="btn" data-close="1">再想想</button><button class="btn primary" id="v321ConfirmNewLife">确认开启新人生</button></div>`,true);
    $('#v321ConfirmNewLife').onclick=()=>{
      writeCurrentBackup();pendingImportObj=null;draft=null;
      closeModal();
      _startNewLife321({name,originId,rootId,seed,rules,showIntro,soundOn,_forceNewLife:true});
      toast('已开启新人生（旧档已自动备份）');
    };
    return null;
  }
  return _startNewLife321(opts);
};
window.startNewLife=V3.startNewLife;

const _openSettingsBackup321=openSettings;
openSettings=function(){
  const r=_openSettingsBackup321();
  try{
    const mb=document.querySelector('#modalRoot .modal-body');
    const bkp=hasBackup();
    if(mb&&bkp&&!mb.querySelector('#v321RestoreBtn')){
      const btn=document.createElement('button');
      btn.id='v321RestoreBtn';btn.className='btn soft block';btn.type='button';
      const bs=summarizeSave(bkp.state);
      btn.style.marginTop='8px';btn.textContent=`恢复自动备份（「${bs.name}」${bs.realm}）`;
      btn.onclick=()=>{
        try{const keep=bkp;performImport(bkp.state);localStorage.setItem(BACKUP_KEY,JSON.stringify(keep));toast('已从自动备份恢复');}
        catch(_){toast('备份数据损坏，无法恢复');}
      };
      mb.insertBefore(btn,mb.querySelector('.row-list')||null);
    }
  }catch(_){}
  return r;
};
window.openSettings=openSettings;V3.openSettings=openSettings;

/* ---------- 四、PWA 更新提示：SW 接管或发现新版时，给用户一键刷新入口 ---------- */
let swUpdateReloading=false;
function showSwUpdateBanner(){
  if(document.getElementById('v321UpdateBanner'))return;
  const main=$('#appMain');if(!main)return;
  const bar=document.createElement('div');
  bar.id='v321UpdateBanner';bar.className='v321-update-banner';
  bar.innerHTML='<span>新版本已就绪</span><button type="button" id="v321ApplyUpdate">立即更新</button>';
  main.prepend(bar);
  $('#v321ApplyUpdate').onclick=()=>{
    if(swUpdateReloading)return;swUpdateReloading=true;
    saveState();location.reload();
  };
}
if('serviceWorker' in navigator){
  let hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!hadController){hadController=true;return;}
    if(!swUpdateReloading)showSwUpdateBanner();
  });
  navigator.serviceWorker.ready.then(reg=>{
    if(reg.waiting&&navigator.serviceWorker.controller)reg.waiting.postMessage({type:'SKIP_WAITING'});
    reg.addEventListener('updatefound',()=>{
      const sw=reg.installing;if(!sw)return;
      sw.addEventListener('statechange',()=>{
        if(sw.state==='installed'&&navigator.serviceWorker.controller)sw.postMessage({type:'SKIP_WAITING'});
      });
    });
  }).catch(()=>{});
}

restartAutoTimer();
window.V321={
  version:'3.2.1',
  writeCurrentBackup,
  hasBackup,
  summarizeSave,
  searchFeatures32:q=>V3.v32.searchFeatures32(q),
  showSwUpdateBanner
};

try{if(state&&!state.created)renderGame();}catch(_){}
})();
</script>
