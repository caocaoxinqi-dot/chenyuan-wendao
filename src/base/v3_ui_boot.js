/* V3 模块七：自由开局、世界规则滑杆、事件交互、设置桥接与 PWA 启动 */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
V3.uiState = V3.uiState || {cultView:'main',travelView:'map',fateView:'enc',mapRegion:'all',mapMode:'cards',rumorFilter:'all',peopleFilter:'bond',craftMode:'pill',equipSlot:'weapon',craftSlots:[],craftName:'',craftFilter:'all',equipFilter:'all',endingsFilter:'all'};
const D = V3.data, U = V3.util, ui = V3.uiState;

function clampRule(k,v){
  const n=Number(v);if(!Number.isFinite(n))return D.DEFAULT_RULES_V3[k]||1;
  return k==='qiDensity'?Math.max(.6,Math.min(2,Math.round(n*10)/10)):Math.max(.5,Math.min(2,Math.round(n*10)/10));
}
function makeDraft(returnToGame){
  return {name:randomName(),originId:'farm',roots:randomRootDraft(),rootId:'triple',rolls:2,worldSeed:'CY-'+Math.floor(Math.random()*1e6).toString(36).toUpperCase(),rules:{...D.DEFAULT_RULES_V3},showAdvanced:false,_returnToGame:!!returnToGame};
}
function syncDraftInputs(){
  if(!draft)return;
  const n=$('#playerName');if(n)draft.name=String(n.value||'').slice(0,10);
  const ws=$('#worldSeedInput');if(ws)draft.worldSeed=String(ws.value||'').trim().slice(0,36);
  const map={qiDensity:'#ruleQiDensity',talentDensity:'#ruleTalentDensity',conflictRate:'#ruleConflictRate',lifespanFlow:'#ruleLifespanFlow',resourceRichness:'#ruleRichness'};
  draft.rules=draft.rules||{...D.DEFAULT_RULES_V3};
  for(const [k,sel] of Object.entries(map)){const el=$(sel);if(el)draft.rules[k]=clampRule(k,el.value);}
}

function renderOnboarding(){
  if(!draft)draft=makeDraft(false);
  const roots=draft.roots.map(r=>`<button class="root-option ${draft.rootId===r.id?'selected':''}" data-v3="pickRoot" data-id="${r.id}"><span class="root-grade" style="color:${r.color}">${r.name}</span><span><b class="small">${r.grade} · 修炼 ×${r.qi}</b><span style="display:block;font-size:11px;color:var(--color-muted)">${r.desc}</span></span></button>`).join('');
  const origCards=D.ORIGINS_V3.map(o=>`<button class="select-card ${draft.originId===o.id?'selected':''}" data-v3="pickOrigin" data-id="${o.id}" style="min-height:44px"><strong>${o.name}</strong><span>${o.perk}</span></button>`).join('');
  const r=draft.rules;
  const sliders=[['qiDensity','天地灵气浓度',0.6,2.0,0.1,'#ruleQiDensity'],['talentDensity','天骄与强者密度',0.5,2.0,0.1,'#ruleTalentDensity'],['conflictRate','魔灾与冲突频率',0.5,2.0,0.1,'#ruleConflictRate'],['lifespanFlow','寿元流速',0.5,2.0,0.1,'#ruleLifespanFlow'],['resourceRichness','资源丰度',0.5,2.0,0.1,'#ruleRichness']];
  openModal(`<div class="modal-body" style="padding-top:20px">
    <div class="intro-hero"><div class="intro-seal">尘</div><h1>尘缘问道 3.0</h1><p>山河不设主线 · 一生行止由心</p></div>
    <div class="callout" style="margin-bottom:12px">这一世没有非做不可的任务。你可以开局就做樵夫、拜山学艺、浪迹天涯，甚至一进游戏就闯进魔渊——世界会照常运转，后果由你承担。</div>
    <label class="field-label" for="playerName">你的道号</label><div class="name-row"><input class="text-input" id="playerName" maxlength="10" value="${esc(draft.name)}" placeholder="1–10 字道号"><button class="btn sm soft" data-v3="randNameV3">换名</button></div>
    <div class="field-label" style="margin-top:10px">出身来历（影响初始属性、行囊、身份、势力与专属开局际遇）</div>
    <div class="origin-grid">${origCards}<button class="select-card ${draft.originId==='destiny'?'selected':''}" data-v3="pickOrigin" data-id="destiny" style="min-height:44px"><strong>天命随机</strong><span>交由天意掷出七种出身之一，立即入局</span></button></div>
    <div class="inline-row" style="margin-top:14px;margin-bottom:7px"><span class="field-label" style="margin:0">天赐灵根（已默认择定，可直接开玩）</span><button class="btn sm soft" data-v3="rerollRootV3">换一批（余 ${draft.rolls}）</button></div>
    <div class="root-grid">${roots}</div>
    <div style="margin-top:10px"><button class="btn soft block" data-v3="toggleAdv" aria-expanded="${draft.showAdvanced}">${draft.showAdvanced?'收起高级世界规则 ▾':'高级选项：世界种子与天地规则 ▾'}</button></div>
    ${draft.showAdvanced?`<div class="v3-advanced" style="margin-top:8px"><div class="field-label" style="margin-top:2px">世界种子（相同种子生成相近 NPC 格局与初始传闻）</div><div class="name-row"><input class="text-input" id="worldSeedInput" maxlength="36" value="${esc(draft.worldSeed)}" placeholder="例如 CY-JIANGHU"><button class="btn sm soft" data-v3="randomSeed">随机</button></div>
      ${sliders.map(([k,label,min,max,step,sel])=>`<div class="v3-range-row"><label><span>${label}</span><b id="val_${k}">${Number(r[k]).toFixed(1)}</b></label><input type="range" id="${sel.slice(1)}" data-rule-key="${k}" min="${min}" max="${max}" step="${step}" value="${r[k]}"></div>`).join('')}
      <button class="btn sm soft block" style="margin-top:8px" data-v3="resetRules">恢复默认天地规则</button></div>`:''}
    <button class="btn ink block" style="margin-top:10px" data-v3="quickStart">一键天命随机出身 · 立即开玩</button>
    ${draft._returnToGame?`<button class="btn soft block" style="margin-top:8px" data-v3="backFromNewLife">返回当前这世（保留存档）</button>`:''}
  </div><div class="modal-foot"><button class="btn primary block" id="startGame">踏入尘缘 · 这一生由你写</button></div>`,false);
  $('#modalRoot .modal-sheet')?.classList.add('onboarding');
}
window.renderOnboarding=renderOnboarding;
// 兼容原全局函数绑定（原脚本内顶层函数名）
renderOnboarding=window.renderOnboarding;

function applyOriginToFresh(s,o,rng){
  s.originId=o.id;Object.entries(o.bag||{}).forEach(([k,n])=>{s.bag[k]=(s.bag[k]||0)+n;});
  s.stones=o.stones;s.ageMonths=(o.age||18)*12;s.currentLoc=o.startLoc||'qingshi';s.homeLoc=o.startLoc||'qingshi';
  Object.entries(o.standing||{}).forEach(([k,v])=>{s.standing[k]=Math.max(k==='demonExposure'?0:-100,Math.min(100,(s.standing[k]||0)+v));});
  Object.entries(o.factionRel||{}).forEach(([k,v])=>{s.factionRel[k]=Math.max(-100,Math.min(100,(s.factionRel[k]||0)+v));});
  if(o.techniques){o.techniques.forEach(t=>{if(!s.techniques.includes(t))s.techniques.push(t);});s.technique=o.techniques[0];s.techLevels[s.technique]=2;
    Object.values(SKILLS_V2).filter(sk=>sk.tech===s.technique&&sk.level<=2).forEach(sk=>{if(!s.unlockedSkills.includes(sk.id))s.unlockedSkills.push(sk.id);});
    const firstSk=s.unlockedSkills.find(id=>SKILLS_V2[id]?.tech===s.technique);if(firstSk)s.equippedSkills=[firstSk,'qingmu_heal'].slice(0,2);
  }
  if(o.id==='reborn')s.karma.insight=(s.karma.insight||0)+10;
  (o.startIdentities||[]).forEach(id=>{const def=V3.getIdentityDef(id);if(def){s.identities[id]={level:1,metric:def.metric,since:1};s.identityHistory.push({month:1,date:'天元 1 年 1 月',text:`出身「${o.name}」自带江湖身份「${def.name}」`,level:1});}});
}

function startNewLife(opts={}){
  let originId=opts.originId||draft?.originId||'farm';
  if(originId==='destiny'||!D.ORIGINS_V3.some(o=>o.id===originId)){originId=U.pick(D.ORIGINS_V3,opts.rng||Math.random).id;}
  const o=D.ORIGINS_V3.find(x=>x.id===originId)||D.ORIGINS_V3[0];
  const name=String(opts.name||draft?.name||randomName()).trim().slice(0,10)||randomName();
  const rootId=ROOTS.some(r=>r.id===opts.rootId)?opts.rootId:(ROOTS.some(r=>r.id===draft?.rootId)?draft.rootId:U.pick(ROOTS).id);
  const seed=String(opts.seed||draft?.worldSeed||('CY-'+Math.floor(Math.random()*1e8).toString(36))).slice(0,36);
  const rules={...D.DEFAULT_RULES_V3};Object.keys(rules).forEach(k=>rules[k]=clampRule(k,opts.rules?.[k]??draft?.rules?.[k]??1));
  closeBattleLoop();try{clearInterval(autoTimer);autoTimer=null;}catch(_){}battle=null;tribTimer=null;
  state=createDefaultState();
  state.created=true;state.name=name;state.rootId=rootId;state.worldSeed=seed;state.rules=rules;state.cultModeAuto=false;state.soundOn=opts.soundOn??true;
  applyOriginToFresh(state,o,U.makeRng(seed+'|origin'));
  V3.ensureWorldInitialized(state);
  const st=stats();state.hp=st.maxHp;state.mp=st.maxMp;state.energy=100;
  state.logs=[{time:V3.worldDateLabel(1),text:`以「${o.name}」之身生于世间，道号「${name}」，世界种子 ${seed}。此后去留皆随心。`,type:''}];
  V3.addChronicle(`新面孔：${o.name}出身的少年修士「${name}」在${V3.getLoc(o.startLoc).name}踏入江湖。`,'新人入世',{player:true});
  draft=null;currentTab='cult';ui.cultView='main';ui.travelView='map';
  $('#modalRoot').innerHTML='';applyPreferences();renderHeader();renderNav();saveAndHeader();renderGame();sound('break');
  toast('天地不设章程，这一生你想怎么活就怎么活');
  if(opts.showIntro){openModal(`<div class="modal-head"><h2>缘起 · ${esc(o.eventTitle)}</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="card brackets" style="padding:12px"><div class="eyebrow">${esc(o.name)}出身</div><p class="small" style="margin-top:5px;line-height:1.85">${esc(o.eventText)}</p></div><p class="tiny muted" style="margin:8px 0">这不是强制剧情，只是你的起点恰好撞见的一幕。三个回应只影响最初的一点馈赠，也可直接关掉窗口不看。</p><div class="row-list">${[0,1,2].map(i=>`<button class="choice-btn" data-v3="originIntro" data-o="${o.id}" data-i="${i}"><span>${[['收好此物，记入行囊','灵石/药材小幅增加'],['潜心参悟其中气机','修为与悟性增加'],['一笑置之，潇洒上路','散修口碑与善缘增加']][i][0]}<small>${[['务实收下','拿到初始小物资'],['静下心揣摩','修为立即增长'],['不为外物所累','口碑与心性提升']][i][1]}</small></span><span class="choice-arrow">›</span></button>`).join('')}</div></div>`);}
  return {name:state.name,originId:state.originId,originName:o.name,worldSeed:state.worldSeed,rules:{...state.rules},stones:state.stones,currentLoc:state.currentLoc,standing:{...state.standing},identities:Object.keys(state.identities),npcSample:state.npcs.slice(0,5).map(n=>n.name+'@'+n.location),rumorSample:state.rumors.map(r=>r.title),qiMult:stats().qiMult};
}
V3.startNewLife=startNewLife;

startNewGame=function(){
  syncDraftInputs();if(draft&&draft.rolls<0)draft.rolls=2;
  return startNewLife({name:draft?.name,originId:draft?.originId||'farm',rootId:draft?.rootId,seed:draft?.worldSeed,rules:draft?.rules,showIntro:true});
};

/* PWA：动态 Manifest 与仅在 HTTP/HTTPS 且存在 ./sw.js 时注册 */
initPWA=function(){
  if(/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator){
    navigator.serviceWorker.getRegistration('./').then(reg=>{if(reg)return;return navigator.serviceWorker.register('./sw.js');}).catch(()=>{});
  }
};

/* 统一事件交互（只处理 data-v3，V2 原生按钮照旧走原监听器） */
document.addEventListener('click',e=>{
  if(!e.target||!e.target.closest)return;
  if(state&&state.mortalV4)return;
  const b=e.target.closest('[data-v3]');if(!b||b.disabled)return;
  const a=b.dataset.v3,d=b.dataset;
  if(a==='heartChoice'){e.preventDefault();e.stopImmediatePropagation();V3.resolveHeartTrial(d.stance,{continueBreak:true});}
  else if(a==='originIntro'){
    const o=D.ORIGINS_V3.find(x=>x.id===d.o)||D.ORIGINS_V3[0],i=Number(d.i)||0;closeModal();
    if(i===0){earnStones(25);bagAdd('herb',4);toast('收下了一份启程小礼：灵石与草药');}
    else if(i===1){addQi(qiMax()*.35);state.karma.insight=(state.karma.insight||0)+2;toast('静悟半日，修为与悟性小进');}
    else{V3.adjustStanding({wanderer:4},'潇洒上路');state.heartDemon=Math.max(0,state.heartDemon-3);toast('你拂袖上路，江湖已有人听说你的洒脱');}
    saveState();renderGame();
  }
});

document.addEventListener('input',e=>{
  const k=e.target?.dataset?.ruleKey;
  if(k&&draft){const v=clampRule(k,e.target.value);draft.rules[k]=v;const out=document.getElementById('val_'+k);if(out)out.textContent=v.toFixed(1);}
  if(e.target?.id==='v3CraftName')ui.craftName=e.target.value.slice(0,14);
});

// 原生暴露常用沙盒函数，便于控制台调试与自动化验收
Object.assign(window,{travelTo:V3.travelTo,advanceWorldTime:V3.advanceWorldTime,closedDoorCultivate:V3.closedDoorCultivate,generateRumor:V3.generateRumor,toggleTrackRumor:V3.toggleTrackRumor,npcInteract:V3.npcInteract,markNpcDead:V3.markNpcDead,craftCustom:V3.craftCustom,analyzeIngredients:V3.analyzeIngredients,repeatRecipe:V3.repeatRecipe,continueAsHeir:V3.continueAsHeir,buildInnerDemonTrial:V3.buildInnerDemonTrial,resolveHeartTrial:V3.resolveHeartTrial,practiceDemonicArt:V3.practiceDemonicArt,checkIdentities:V3.checkIdentities,becomePartner:V3.becomePartner,acceptDisciple:V3.acceptDisciple,teachDisciple:V3.teachDisciple,trainDisciple:V3.trainDisciple,locationExplore:V3.locationExplore,resolveRoadChoice:V3.resolveRoadChoice,exploreLegend:V3.exploreLegend});
window.getV3State=()=>state;
function curFactionLoc(fid){const loc=D.LOCATIONS_V3.find(l=>l.faction===fid);return loc?loc.id:state.currentLoc;}

/* 启动桥接：在 V2 启动完成后续接 3.0 状态并立即渲染无主线界面 */
(function bootV3(){
  if(window.__v3Booted)return;window.__v3Booted=true;
  NAVS[1].name='游历';
  if(state){state=V3.mergeV3Fields(state,state);}
  if(state?.created){V3.ensureWorldInitialized(state);V3.checkIdentities();}
  try{applyPreferences();}catch(_){}
  renderHeader();renderNav();
  if(!state?.created){state=state||createDefaultState();draft=null;renderOnboarding();}
  else{renderGame();}
  setTimeout(()=>{try{initPWA();}catch(_){}},30);
})();
})();
