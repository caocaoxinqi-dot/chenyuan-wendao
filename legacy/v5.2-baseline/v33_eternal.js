<style id="v33EternalStyles">
.v33-eternal-banner{background:linear-gradient(125deg,#221a36,#4d3558 60%,#7c5233);color:#f7eed7;border:1px solid rgba(198,160,91,.4);border-radius:8px 20px 8px 16px;padding:14px;margin-bottom:10px}
.v33-eternal-banner h3{font-family:var(--font-display);font-size:20px;letter-spacing:.08em;margin:4px 0;color:#f7eed7}
.v33-life-card{border:1px solid rgba(54,83,71,.25);background:linear-gradient(100deg,rgba(54,83,71,.08),var(--color-surface));border-radius:8px;padding:12px;margin-bottom:8px}
.v33-pill{display:inline-block;padding:2px 8px;border-radius:12px;font-size:11px;background:rgba(170,59,43,.12);color:var(--color-accent);margin-left:4px}
.v33-pill.gold{background:rgba(168,126,52,.16);color:#7c581f}
.v33-quick-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
.v33-quick-card{border:1px solid rgba(198,160,91,.42);background:linear-gradient(135deg,#fbf6ea,#f4ebda);border-radius:10px;padding:10px 11px;text-align:left;color:#3b2d20;cursor:pointer;min-height:58px}
.v33-quick-card b{display:block;font-size:13.5px;font-family:var(--font-display)}
.v33-quick-card span{display:block;font-size:11px;color:#7a6d5c;margin-top:3px;line-height:1.35}
</style>
<script data-v3-module="v33_eternal.js">
(function(){
'use strict';
const V3=window.V3;
window.ui=V3.uiState||(V3.uiState={});
const escH=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAX_SAFE=Number.MAX_SAFE_INTEGER;

const IMMORTAL_REALMS=[
  {name:'散仙',title:'霞举飞升，初脱凡胎'},{name:'真仙',title:'真元化仙，滴血重生'},
  {name:'天仙',title:'天仙逍遥，不沾因果'},{name:'玄仙',title:'玄之又玄，众妙之门'},
  {name:'金仙',title:'金性不朽，万劫不磨'},{name:'仙君',title:'一方仙君，号令群仙'},
  {name:'仙王',title:'仙王之尊，横压星域'},{name:'仙帝',title:'仙帝临世，万界共尊'},
  {name:'仙尊',title:'至尊无上，言出法随'},{name:'准圣',title:'半步圣位，斩却三尸'},
  {name:'圣人',title:'混元圣人，不死不灭'},{name:'大圣',title:'齐天大圣，再破苍穹'},
  {name:'道尊',title:'三千道尊，执掌大道'},{name:'道祖',title:'大道之祖，万法源头'},
  {name:'半步永恒',title:'半步永恒，超脱时光'},{name:'永恒真仙',title:'永恒自在，岁月难侵'}
];
if(!REALMS.some(r=>r.immortalTier===1)){
  IMMORTAL_REALMS.forEach((r,i)=>REALMS.push({name:r.name,base:Math.min(MAX_SAFE,Math.round(520000*Math.pow(1.23,8)*1.12*Math.pow(4.8,i))),immortalTier:1,title:r.title}));
}
const MAX_REALM_IDX=REALMS.length-1;

function isImmortalRealm(s=state){return (s&&s.realm||0)>=9;}
function fullRealmLabel(s=state){
  const idx=clamp(Number(s&&s.realm)||0,0,MAX_REALM_IDX);
  const base=REALMS[idx].name,era=Math.max(1,Number(s&&s.eternalEra)||1);
  return (era>1?`第${era}纪元 · `:'')+`${base} 第 ${s.layer||1} 层`;
}
function nextRealmName(r,l){
  if(l<9)return `${REALMS[r].name} ${l+1} 层`;
  if(r===8&&!(state.immortal&&state.immortal.unlocked))return '散仙 1 层（白日飞升）';
  if(r<MAX_REALM_IDX)return `${REALMS[r+1].name} 1 层`;
  return `第 ${(state.eternalEra||1)+1} 纪元 · 散仙 1 层`;
}

function mergeV33EternalFields(s){
  if(!s||typeof s!=='object')return s;
  if(typeof s.immortalLife!=='boolean')s.immortalLife=false;
  if(typeof s.eternalEra!=='number'||!Number.isFinite(s.eternalEra))s.eternalEra=1;
  if(typeof s.eternalMarks!=='number'||!Number.isFinite(s.eternalMarks))s.eternalMarks=0;
  s.realm=clamp(Number(s.realm)||0,0,MAX_REALM_IDX);
  s.layer=clamp(Number(s.layer)||1,1,9);
  s.qi=clamp(Number(s.qi)||0,0,qiMax(s));
  if(s.immortal){
    if(!s.immortal.laws)s.immortal.laws={sword:0,body:0,void:0};
    if(typeof s.immortal.office!=='number'||!Number.isFinite(s.immortal.office))s.immortal.office=0;
    s.immortal.office=Math.max(0,Math.floor(s.immortal.office));
  }
  (s.npcs||[]).forEach(n=>{
    if(n.immortalBlessed){n.lifespan=99999999;if(n.realmIdx>MAX_REALM_IDX)n.realmIdx=MAX_REALM_IDX;}
  });
  return s;
}
(function wrapMerges(){
  const _sm33=safeMerge;
  safeMerge=function(base,saved){
    const out=_sm33(base,saved||{});
    if(saved&&Number.isFinite(Number(saved.realm)))out.realm=clamp(Number(saved.realm),0,MAX_REALM_IDX);
    return mergeV33EternalFields(out);
  };
  window.safeMerge=safeMerge;
  if(V3.mergeV3Fields){
    const _m3=V3.mergeV3Fields;
    V3.mergeV3Fields=function(out,savedRaw){return mergeV33EternalFields(_m3(out,savedRaw));};
  }
  const _cd33=createDefaultState;
  createDefaultState=function(){return mergeV33EternalFields(_cd33());};
  window.createDefaultState=createDefaultState;
  mergeV33EternalFields(state);
})();

const _statsBase33=stats;
stats=function(s=state){
  const st=_statsBase33(s);
  // 仙界十六大境属性跃迁：突破每一大境战力成倍数跃升，告别“满级仙帝三千战力”
  if(s&&s.realm>=9){
    const tier=s.realm-8,layerBoost=Math.pow(1.16,(s.layer||1)-1);
    const rMult=Math.pow(2.8,tier-1)*layerBoost;
    st.atk=Math.max(1,Math.round((st.atk+1200)*rMult*3.2));
    st.def=Math.max(1,Math.round((st.def+800)*rMult*2.6));
    st.maxHp=Math.max(1,Math.round((st.maxHp+18000)*rMult*2.4));
    st.maxMp=Math.max(1,Math.round((st.maxMp+3000)*rMult*2.2));
  }
  const marks=Math.max(0,Number(s&&s.eternalMarks)||0);
  if(marks>0){
    const m=1+marks*.12;
    st.atk=Math.max(1,Math.round(st.atk*m));st.def=Math.max(0,Math.round(st.def*m));
    st.maxHp=Math.max(1,Math.round(st.maxHp*m));st.maxMp=Math.max(1,Math.round(st.maxMp*m));
    st.qiMult=st.qiMult*(1+marks*.15);
  }
  st.power=Math.round(st.atk*2.6+st.def*2.2+st.maxHp*.35+st.maxMp*.12);
  return st;
};
window.stats=stats;

const _getLifeCore=V3.getLifespanYears;
V3.getLifespanYears=function(s=state){
  if(s&&(s.immortalLife===true||s.realm>=9||(s.immortal&&s.immortal.unlocked)))return 99999999;
  return _getLifeCore(s);
};
window.getLifespanYears=V3.getLifespanYears;
V3.checkLifespan=function(){
  if(!state||!state.created||state.mortalDead)return false;
  if(state.immortalLife===true||state.realm>=9||(state.immortal&&state.immortal.unlocked)){
    state.mortalDead=false;return false;
  }
  const age=state.ageMonths/12,life=V3.getLifespanYears(state);
  if(age>=life){if(typeof V3.triggerLifespanEnd==='function')V3.triggerLifespanEnd();return true;}
  return false;
};
window.checkLifespan=V3.checkLifespan;

const _eco33=V3.ecologyTick;
if(typeof _eco33==='function'){
  V3.ecologyTick=function(s,chunk,rng,opts){
    (s.npcs||[]).forEach(n=>{
      if(!n.immortalBlessed)return;
      n.lifespan=99999999;n.grudgesPlayer=false;n.favor=Math.max(20,n.favor||0);
      if(rng()<.035){
        n.layer=(n.layer||1)+1;
        if(n.layer>9){n.layer=1;n.realmIdx=Math.min(MAX_REALM_IDX,(n.realmIdx||0)+1);}
      }
    });
    _eco33(s,chunk,rng,opts);
    (s.npcs||[]).forEach(n=>{
      if(n.immortalBlessed&&!n.alive){
        n.alive=true;n.status='活跃';n.hpState='安好';
        s.deceasedNpcIds=(s.deceasedNpcIds||[]).filter(id=>id!==n.id);
        s.partners=s.partners||[];s.disciples=s.disciples||[];
        if(n.blessWasPartner&&!s.partners.includes(n.id))s.partners.push(n.id);
        if(n.blessWasDisciple&&!s.disciples.includes(n.id))s.disciples.push(n.id);
      }
    });
    return 0;
  };
}

function npcRealmNameSafe(n){return `${REALMS[clamp(Number(n.realmIdx)||0,0,MAX_REALM_IDX)].name}${n.layer||1}层`;}
function blessCost(n){const t=clamp(Number(n.realmIdx)||0,0,20);return Math.min(1e9,Math.round(260*(t+1)*(t+1)+120*(n.layer||1)));}
function blessNpc(id){
  mergeV33EternalFields(state);
  const n=V3.getNpc(id);
  if(!n||!n.alive){toast('未能找到这位故人');return false;}
  if(n.immortalBlessed){toast(`${n.name}早已得你赐下长生仙缘`);return false;}
  const cost=blessCost(n);
  if(state.stones<cost){toast(`灵石不足（需 ${fmt(cost)} 枚）`);return false;}
  state.stones-=cost;
  n.immortalBlessed=true;n.lifespan=99999999;
  n.blessWasPartner=(state.partners||[]).includes(n.id);
  n.blessWasDisciple=(state.disciples||[]).includes(n.id);
  if((n.realmIdx||0)<1){n.realmIdx=1;n.layer=Math.max(1,n.layer||1);}
  const relLabel=n.blessWasPartner?'道侣':n.blessWasDisciple?'弟子':'挚友';
  n.favor=Math.min(100,(n.favor||0)+20);
  const text=`你在蒲团前为${relLabel}「${n.name}」护法七日，以自身仙灵本源为其洗髓伐骨、点化长生道种。${n.name}睁眼看向你，轻声道：“往后千年万年，我都陪你一起走。”\n\n（${n.name}获得长生仙缘：寿元与天地同久，且会随岁月自行修炼突破。）`;
  if(V3.recordDeed)V3.recordDeed('bless',`为${relLabel}「${n.name}」赐下长生仙缘，许下长久相伴之约`);
  if(V3.addChronicle)V3.addChronicle(`${state.name}为${relLabel}「${n.name}」点化长生道种，仙缘永结，羡煞旁人。`,'仙缘佳话',{player:true});
  saveState();sound('break');
  if(typeof openResultNote==='function')openResultNote(`长生赐福 · ${n.name}`,text);
  else toast(`${n.name}已获长生仙缘`);
  return true;
}
function blessAll(){
  const ids=[...new Set([...(state.partners||[]),...(state.disciples||[])])];
  let count=0;
  for(const id of ids){
    const npc=V3.getNpc(id);if(!npc||!npc.alive||npc.immortalBlessed)continue;
    const c=blessCost(npc);
    if(state.stones>=c){state.stones-=c;npc.immortalBlessed=true;npc.lifespan=99999999;npc.blessWasPartner=(state.partners||[]).includes(npc.id);npc.blessWasDisciple=(state.disciples||[]).includes(npc.id);if((npc.realmIdx||0)<1)npc.realmIdx=1;count++;}
  }
  saveState();renderHeader();renderGame();
  openLongevityModal();
  toast(count?`已为 ${count} 位亲友赐下长生仙缘`:'灵石不足或亲友皆已长生');
}

function openLongevityModal(){
  mergeV33EternalFields(state);
  const lifeFree=state.immortalLife===true||state.realm>=9||(state.immortal&&state.immortal.unlocked);
  const partners=(state.partners||[]).map(id=>V3.getNpc(id)).filter(n=>n&&n.alive);
  const disciples=(state.disciples||[]).map(id=>V3.getNpc(id)).filter(n=>n&&n.alive);
  const friends=(state.npcs||[]).filter(n=>n.alive&&(n.favor||0)>=50&&!partners.includes(n)&&!disciples.includes(n)).slice(0,10);
  const all=[...partners.map(n=>({n,rel:'道侣'})),...disciples.map(n=>({n,rel:'弟子'})),...friends.map(n=>({n,rel:'挚友'}))];
  const rows=all.map(({n,rel})=>{
    const c=blessCost(n);
    return `<div class="v33-life-card"><div class="inline-row"><div><b class="serif">${escH(n.name)}</b><span class="v33-pill">${rel}</span>${n.immortalBlessed?'<span class="v33-pill gold">已得长生</span>':''}</div><span class="tiny muted">${npcRealmNameSafe(n)}</span></div>
      <div class="tiny muted" style="margin-top:5px">性格 ${escH(n.personality||'随性')} · 好感 ${Math.round(n.favor||0)}${n.immortalBlessed?' · 寿元与天地同久，伴你共看岁月':' · 尚未获长生护佑'}</div>
      ${n.immortalBlessed?'':`<button class="btn sm ${state.stones>=c?'ink':'soft'} block" style="margin-top:8px" data-v33="blessNpc" data-id="${escH(n.id)}" ${state.stones>=c?'':'disabled'}>赐下长生仙缘（灵石 ${fmt(c)}）</button>`}</div>`;
  }).join('');
  openModal(`<div class="modal-head"><h2>长生相伴 · 寿元由我不由天</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>
    <div class="modal-body">
      <section class="v33-eternal-banner"><div class="eyebrow" style="color:rgba(247,238,215,.7)">自身寿元状态</div><h3>${lifeFree?'寿元自在 · 与天地同寿':'凡胎寿限 · 岁月流转'}</h3>
        <p class="tiny" style="color:rgba(247,238,215,.85);margin:5px 0 10px;line-height:1.7">${lifeFree?'你已彻底摆脱寿尽坐化的宿命，可以同一个角色一直修炼、游历、经营下去，永不强制结局。':'当前按自然寿元流逝。开启下方「寿元自在」即可永远不寿尽坐化，一直玩下去。'}</p>
        <button class="btn ${lifeFree?'soft':'primary'} block" data-v33="toggleImmortalLife">${lifeFree?'切换为自然寿元（体验传承玩法）':'开启寿元自在（永不寿尽坐化）'}</button>
      </section>
      <div class="section-head"><h2 class="section-title">道侣、弟子与挚友长生赐福</h2></div>
      <p class="small muted" style="margin-bottom:10px">长生相伴，便是莫让故人成黄土。为在意的人点化「长生道种」，从此寿元无尽、自行修炼。拥有灵石 <b class="accent-text">${fmt(state.stones)}</b>。</p>
      ${all.length?rows:'<div class="empty-state small">你还未与谁缔结深厚的道侣、师徒或挚友之缘。<br>去「机缘 → 人物名册」结交一位投缘的修士吧，从此江湖路上有人等你回来。</div>'}
      ${all.some(x=>!x.n.immortalBlessed)?'<button class="btn soft block" style="margin-top:6px" data-v33="blessAll">一键为灵石足够的亲友赐福</button>':''}
    </div>`,false);
}

LAW_DEFS_V2.sword.desc='每级提升攻击 3.5%（可无限参悟）';
LAW_DEFS_V2.body.desc='每级提升防御 3.5%（可无限参悟）';
LAW_DEFS_V2.void.desc='每级提升修炼效率 3.5%（可无限参悟）';
lawUpgradeCost=function(key){
  const lv=(state.immortal&&state.immortal.laws[key])||0,extra=Math.max(0,lv-20),realmScale=Math.pow(2.2,Math.max(0,(state.realm||0)-9));
  return {stones:Math.min(MAX_SAFE,Math.round(800*realmScale*(lv+1)*Math.pow(1.045,extra))),qiPct:Math.min(.55,.2+extra*.006)};
};
window.lawUpgradeCost=lawUpgradeCost;
upgradeLaw=function(key){
  if(!state.immortal||!state.immortal.unlocked){toast('白日飞升开启仙界后可参悟法则');return false;}
  if(!LAW_DEFS_V2[key])return false;
  const lv=state.immortal.laws[key]||0,c=lawUpgradeCost(key),qCost=Math.round(qiMax()*c.qiPct);
  if(state.stones<c.stones||state.qi<qCost){toast(`参悟需灵石 ${fmt(c.stones)} 与当前层修为 ${Math.round(c.qiPct*100)}%`);return false;}
  state.stones-=c.stones;state.qi=Math.max(0,state.qi-qCost);state.immortal.laws[key]=lv+1;
  addLog(`参悟${LAW_DEFS_V2[key].name}，法则等级升至 ${lv+1}。`);
  sound('success');saveAndHeader();renderGame();toast(`${LAW_DEFS_V2[key].name}提升至 ${lv+1} 级`);
  return true;
};
window.upgradeLaw=upgradeLaw;
['神王','天尊','道祖至尊','混沌主宰','永恒天帝'].forEach(n=>{if(!OFFICE_DEFS_V2.includes(n))OFFICE_DEFS_V2.push(n);});
while(OFFICE_REQ_V2.length<OFFICE_DEFS_V2.length){OFFICE_REQ_V2.push((OFFICE_REQ_V2[OFFICE_REQ_V2.length-1]||28)+18);}
function ensureNextOffice(){
  const next=(state.immortal.office||0)+1;
  while(OFFICE_DEFS_V2.length<=next){
    const tier=OFFICE_DEFS_V2.length-OFFICE_DEFS_V2.indexOf('永恒天帝');
    OFFICE_DEFS_V2.push(tier<=1?'永恒天帝':`永恒天帝·${tier-1}劫`);
    OFFICE_REQ_V2.push((OFFICE_REQ_V2[OFFICE_REQ_V2.length-1]||150)+45);
  }
}
promoteImmortalOffice=function(){
  if(!state.immortal||!state.immortal.unlocked){toast('先白日飞升开启仙界');return false;}
  ensureNextOffice();
  const next=state.immortal.office+1,req=OFFICE_REQ_V2[next],sum=lawTotal();
  if(sum<req){toast(`晋升${OFFICE_DEFS_V2[next]}需法则总等级 ${req}（当前 ${sum}）`);return false;}
  state.immortal.office=next;const title='仙界·'+OFFICE_DEFS_V2[next];
  if(!state.titles.includes(title))state.titles.push(title);
  state.activeTitle=title;addLog(`仙界敕封下达，晋升仙职「${OFFICE_DEFS_V2[next]}」。`);
  sound('break');saveAndHeader();renderGame();toast(`仙职晋升：${OFFICE_DEFS_V2[next]}`);return true;
};
window.promoteImmortalOffice=promoteImmortalOffice;

function openImmortalModal(){
  if(!state.immortal||!state.immortal.unlocked){toast('渡劫飞升后方可踏入仙界');return;}
  mergeV33EternalFields(state);ensureNextOffice();
  const sum=lawTotal(),nextOffice=OFFICE_DEFS_V2[state.immortal.office+1],nextReq=OFFICE_REQ_V2[state.immortal.office+1];
  openModal(`<div class="modal-head"><h2>仙界 · 法则与仙职（无尽版）</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body">
    <section class="v33-eternal-banner"><div class="eyebrow" style="color:rgba(247,238,215,.7)">仙界仙职 · 无上限敕封</div><h3>${escH(OFFICE_DEFS_V2[state.immortal.office])}</h3><div class="tiny" style="color:rgba(247,238,215,.82);margin-top:5px">法则总等级 ${sum} · 仙职加成 +${state.immortal.office*6}% · 境界 ${escH(fullRealmLabel(state))}</div>
      <button class="btn primary block" style="margin-top:11px" data-v2="promoteOffice" ${sum<nextReq?'disabled':''}>晋升「${escH(nextOffice)}」（需法则总等级 ${nextReq}）</button>
    </section>
    <div class="section-head"><h2 class="section-title">大道法则 · 参悟无上限</h2></div>
    ${Object.entries(LAW_DEFS_V2).map(([k,v])=>{const lv=state.immortal.laws[k]||0,c=lawUpgradeCost(k);return `<div class="card brackets" style="margin-bottom:8px"><div class="inline-row"><b class="serif">${v.name} Lv.${lv}</b><span class="chip gold">+${(lv*3.5).toFixed(1)}%</span></div><p class="tiny muted" style="margin:5px 0 8px">${v.desc}<br>下级消耗：灵石 ${fmt(c.stones)} · 当前层修为 ${Math.round(c.qiPct*100)}%（灵石 ${fmt(state.stones)}）</p><button class="btn sm ink block" data-v33="upgradeLawNow" data-key="${k}" ${state.stones<c.stones||state.qi<qiMax()*c.qiPct?'disabled':''}>参悟法则</button></div>`;}).join('')}
    <div class="section-head"><h2 class="section-title">诸天星海历练 · 强敌随你成长</h2></div>
    <div class="row-list"><button class="btn ink block" data-v33="chaosTrial" data-tier="normal">游历诸天星海（遭遇同境仙敌）</button><button class="btn primary block" data-v33="chaosTrial" data-tier="boss">挑战大道魔神（首领级 · 4倍嘉奖）</button></div>
    <p class="tiny muted" style="margin-top:10px">想为道侣弟子求长生？去修行页点「长生相伴」，或按 <b>/</b> 搜索「长生」。</p>
  </div>`,false);
}

function breakInfoViewImpl(){
  const major=state.layer===9;
  if(!major)return {title:'冲击瓶颈',next:`${REALMS[state.realm].name} ${state.layer+1} 层`};
  if(state.realm===8&&!(state.immortal&&state.immortal.unlocked))return {title:'九九天劫 · 白日飞升',next:'散仙 1 层（踏入仙界）'};
  if(state.realm<MAX_REALM_IDX)return {title:isImmortalRealm()?'仙界大劫':'大境天劫',next:nextRealmName(state.realm,9)};
  return {title:`永恒破界 · 第 ${(state.eternalEra||1)+1} 纪元`,next:`第 ${(state.eternalEra||1)+1} 纪元 · 散仙 1 层（道印 +1）`};
}
breakInfoView=breakInfoViewImpl;window.breakInfoView=breakInfoViewImpl;

function breakChanceImpl(usePill){
  let c=state.layer===9?.64:Math.max(.72,.91-state.layer*.012);
  const root=getRoot();if(root.id==='heaven')c+=.06;else if(root.id==='chaos')c+=.04;else if(root.id==='mortal'&&state.layer<9)c-=.03;
  if(usePill)c+=.2;
  const dh=V3.data&&V3.data.DAO_HEARTS_V3&&V3.data.DAO_HEARTS_V3[state.daoHeart&&state.daoHeart.type];
  if(dh)c+=dh.trib*.5;
  c+=(state._tribBonus||0)-(state.heartDemon||0)*.0006;
  return Math.max(.12,Math.min(.98,c));
}
breakChance=breakChanceImpl;window.breakChance=breakChanceImpl;

function unlockImmortalLocal(){
  state.immortal=state.immortal||{unlocked:true,laws:{sword:0,body:0,void:0},office:0};
  state.immortal.unlocked=true;state.stats.ascended=true;
  if(!state.titles.includes('白日飞仙')){state.titles.push('白日飞仙');state.activeTitle='白日飞仙';}
}
function tribVisualSafe(final){try{if(typeof triggerTribVisual==='function')triggerTribVisual(final);}catch(_){}}

function runBreakSequence(usePill){
  if(usePill&&countBag('foundationPill')<1){toast('没有破境丹');usePill=false;}
  if(usePill)removeBag('foundationPill',1);
  const major=state.layer===9,chance=breakChanceImpl(usePill),success=Math.random()<chance;
  const info=breakInfoViewImpl();
  state._tribBonus=0;
  openModal(`<div class="modal-head"><h2>${escH(info.title)}</h2></div><div class="modal-body"><div style="text-align:center;padding:10px 0">
    <div class="eyebrow" style="color:var(--color-accent)">${major?(isImmortalRealm()?'九霄仙雷汇聚 · 大道叩关':'九霄雷云汇聚 · 逆命登仙'):'灵气冲脉开海'}</div>
    <h3 class="serif" style="font-size:24px;margin-top:6px" id="tribTitle">静心凝神，摒除杂念</h3>
    <div class="trib-steps" id="tribSteps">${(major?[1,2,3]:[1]).map(i=>`<div class="trib-step ${i===1?'active':''}">${major?'第'+i+'重':'冲关'}</div>`).join('')}</div>
    <p class="small muted" id="tribLog">灵力沿周天经脉奔涌，万千法则在周身流转……</p></div></div>
    <div class="modal-foot"><button class="btn block" disabled>天道运行中，请稍候</button></div>`,true);
  const steps=major?3:1;let stage=0;
  function advance(){
    stage++;
    document.querySelectorAll('#modalRoot .trib-step').forEach((el,i)=>{el.className='trib-step '+(i<stage-1?'done':i===stage-1?'active':'');});
    tribVisualSafe(major&&stage===steps);
    const msgs=major?['第一道天雷落下，护体灵光大震！','第二道紫霄神雷淬炼道基，仙骨铮鸣！','最后一道本元劫至，守住本心！']:['真元冲击玄关，经脉微微发烫……'];
    if(stage<=steps){
      const t=document.getElementById('tribTitle'),lg=document.getElementById('tribLog');
      if(t)t.textContent=major?`第 ${stage} 重雷劫降临`:'破境关键时刻';
      if(lg)lg.textContent=msgs[Math.min(stage-1,msgs.length-1)];
      sound('hit');tribTimer=setTimeout(advance,major?520:600);
      return;
    }
    tribTimer=null;
    state._heartTrialDone=false;
    if(success){
      state.qi=0;
      if(state.layer<9)state.layer++;
      else if(state.realm<8){state.realm++;state.layer=1;}
      else if(state.realm===8&&!(state.immortal&&state.immortal.unlocked)){unlockImmortalLocal();state.realm=9;state.layer=1;}
      else if(state.realm<MAX_REALM_IDX){state.realm++;state.layer=1;}
      else{state.eternalEra=(state.eternalEra||1)+1;state.eternalMarks=(state.eternalMarks||0)+1;state.realm=9;state.layer=1;}
      state.immortalLife=(state.realm>=9||(state.immortal&&state.immortal.unlocked));
      const st=stats();state.hp=st.maxHp;state.mp=st.maxMp;state.energy=100;
      const afterName=state.realm===9&&state.layer===1&&state.eternalEra===1?'散仙 1 层 · 白日飞升':fullRealmLabel(state);
      const extra=state.eternalMarks?`永恒道印共 ${state.eternalMarks} 枚：修炼与全属性永久加成 +${Math.round(state.eternalMarks*12)}%！`:(state.realm>=9?'你已登临仙界，寿元与天地同久！今后还有更高仙界与无尽纪元等你攀登。':'气血、灵力、精力已完全恢复。');
      addLog(`渡劫功成！境界突破至【${afterName}】。`);
      if(state.realm>=9){
        if(V3.recordDeed)V3.recordDeed('ascend',`渡过${info.title}，登临【${afterName}】`);
        if(V3.addChronicle)V3.addChronicle(`「${state.name}」渡过雷劫登临【${afterName}】，仙音传遍诸天。`,'仙界纪元',{player:true});
      }
      saveAndHeader();renderGame();sound('break');
      const sagaBar=state.realm>=8?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 10px"><button class="btn soft" data-v33="openPoster">生成人生海报</button><button class="btn soft" data-v33="openReward">请作者喝杯茶</button></div>`:'';
      openModal(`<div class="modal-body" style="text-align:center;padding-top:28px"><div class="intro-seal" style="background:#4d3558">破</div><div class="eyebrow" style="color:var(--color-accent);margin-top:8px">${escH(info.title)} · 功成</div><h2 style="font-size:27px;margin:8px 0 10px">${escH(afterName)}</h2><p class="small muted">${escH(extra)}</p>${sagaBar}<button class="btn primary block" data-close="1" style="margin-top:12px">稳固境界 · 继续前行</button></div>`,true);
    }else{
      state.qi=Math.round(state.qi*(major?.75:.65));
      const loss=Math.max(1,Math.round(stats().maxHp*(major?.16:.1)));hurt(loss);if(state.hp<1)state.hp=1;
      addLog(`冲击【${info.next}】未果，损失少量修为，气血 -${loss}。`);
      saveState();renderGame();sound('hit');
      openModal(`<div class="modal-body" style="text-align:center;padding-top:28px"><div class="intro-seal" style="background:#695f52">劫</div><h2 style="font-size:25px;margin-top:10px">${major?'雷劫未渡 · 道基犹存':'冲关未果 · 再蓄锋芒'}</h2><p class="small muted" style="margin-top:8px">你稳住了根基，保留了大部分修为。<br>气血损失 ${fmt(loss)}，调息后可再次冲击。</p><button class="btn primary block" data-close="1" style="margin-top:16px">回洞府调息</button></div>`,true);
    }
  }
  tribTimer=setTimeout(advance,420);
}

function startBreakthroughV33(usePill){
  if(!state||!state.created)return;
  if(state.mortalV4&&window.V3&&V3.v4ui&&typeof V3.v4ui.openBreakModal==='function'){V3.v4ui.openBreakModal();return;}
  if(state.qi<qiMax()){toast('修为尚未圆满，继续吐纳吧');return;}
  if(state.layer===9&&!state._heartTrialDone){
    state._pendingBreakPill=!!usePill;
    if(typeof V3.openHeartTrialModal==='function'){V3.openHeartTrialModal();return;}
    state._heartTrialDone=true;
  }
  runBreakSequence(!!usePill);
}
startBreakthrough=startBreakthroughV33;window.startBreakthrough=startBreakthroughV33;

function openBreakModalV33(){
  if(state.qi<qiMax()){toast('修为尚未圆满');return;}
  const info=breakInfoViewImpl();
  const cost=Math.min(MAX_SAFE,Math.round(5000*Math.pow(2,Math.max(0,state.realm-9))));
  const canBoost=state.realm>=9&&state.layer===9;
  openModal(`<div class="modal-head"><h2>${escH(info.title)}</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body">
    <div class="card brackets" style="margin-bottom:10px"><div class="eyebrow" style="color:var(--color-muted)">天机推演</div><h3 style="font-size:22px;margin-top:4px">${escH(REALMS[state.realm].name)} ${state.layer} 层 → ${escH(info.next)}</h3><p class="small muted" style="margin-top:5px">${state.layer===9?(state.realm===8&&!state.immortal.unlocked?'渡过心魔劫与三重雷劫后，你将真正白日飞升，踏入【散仙 1 层】并解锁仙界法则！':'大境破境需先渡心魔劫、再连续渡三重雷劫，失败保留 75% 修为。'):'小境冲关失败仅损耗少量修为，可整备后再来。'}</p></div>
    ${canBoost?`<div class="card brackets" style="padding:11px;margin-bottom:10px"><div class="item-name" style="font-size:14px">仙界灵石淬雷（可选 · 本次 +15%）</div><div class="tiny muted">花费 ${fmt(cost)} 灵石护住仙台（当前持有 ${fmt(state.stones)}），基础成功率 ${Math.round(breakChanceImpl(false)*100)}% → ${Math.round(Math.min(.98,breakChanceImpl(false)+.15)*100)}%</div><button class="btn sm ${state.stones>=cost?'ink':'soft'} block" style="margin-top:8px" data-v33="boostBreak" data-cost="${cost}" ${state.stones>=cost?'':'disabled'}>注入灵石淬雷</button></div>`:''}
    <div class="toggle-row"><div><b>服用破境丹</b><div class="tiny muted">成功率 +20% · 现有 ${countBag('foundationPill')} 枚</div></div><button class="switch" id="pillSwitch" aria-pressed="false" aria-label="使用破境丹" ${countBag('foundationPill')?'':'disabled'}></button></div>
    <div class="inline-row" style="padding:14px 2px 4px"><span>当前成功率</span><strong class="serif accent-text" id="breakChanceText" style="font-size:32px">${Math.round(breakChanceImpl(false)*100)}%</strong></div>
  </div><div class="modal-foot"><button class="btn primary block" id="confirmBreakV33">引动灵力 · 开始破境</button></div>`,false);
  let usePill=false;
  const sw=document.getElementById('pillSwitch'),chEl=document.getElementById('breakChanceText');
  if(sw)sw.onclick=()=>{usePill=!usePill;sw.setAttribute('aria-pressed',String(usePill));if(chEl)chEl.textContent=Math.round(breakChanceImpl(usePill)*100)+'%';};
  const cf=document.getElementById('confirmBreakV33');
  if(cf)cf.onclick=()=>{startBreakthroughV33(usePill);};
}
openBreakModal=openBreakModalV33;window.openBreakModal=openBreakModalV33;

document.addEventListener('click',e=>{
  if(!state||!state.created)return;
  const techBtn=e.target.closest('[data-v2="upgradeTech"]');
  if(techBtn){
    e.preventDefault();e.stopImmediatePropagation();
    const id=techBtn.dataset.id;if(!state.techniques.includes(id))return;
    const lv=state.techLevels[id]||1;
    const cStones=Math.min(MAX_SAFE,Math.round(55*lv*lv*(id==='qingmu'?1:1.2)*Math.pow(1.6,Math.max(0,lv-9)))),qCost=Math.round(qiMax()*.22);
    if(state.stones<cStones||state.qi<qCost){toast(`升重需灵石 ${fmt(cStones)}、当前修为 22%`);return;}
    state.stones-=cStones;state.qi=Math.max(0,state.qi-qCost);state.techLevels[id]=lv+1;state.stats.techUps=(state.stats.techUps||0)+1;
    try{if(typeof unlockTechSkills==='function')unlockTechSkills(id);}catch(_){}
    addLog(`《${TECHNIQUES[id].name}》晋升第 ${lv+1} 重（仙界可无限升重）。`);sound('success');saveAndHeader();renderGame();toast(`功法升至 ${lv+1} 重`);
    return;
  }
  const caveBtn=e.target.closest('[data-v2="upgradeCave"]');
  if(caveBtn){
    e.preventDefault();e.stopImmediatePropagation();
    const key=caveBtn.dataset.key;if(!state.caveLevels[key])return;
    const lv=state.caveLevels[key],cStones=Math.round(45*lv*lv+(key==='furnace'?15:0)*Math.pow(1.3,Math.max(0,lv-10))),cJade=lv>=3?Math.min(80,lv-2):0;
    if(state.stones<cStones||countBag('jade')<cJade){toast(`升级需灵石 ${fmt(cStones)}${cJade?'、紫晶髓 ×'+cJade:''}`);return;}
    state.stones-=cStones;if(cJade)removeBag('jade',cJade);state.caveLevels[key]=lv+1;
    addLog(`${{formation:'聚灵阵',furnace:'炼丹炉',field:'灵田'}[key]||'洞府'}升级至 Lv.${state.caveLevels[key]}（无上限）。`);sound('success');saveAndHeader();renderGame();toast(`洞府建筑升级至 Lv.${state.caveLevels[key]}`);
    return;
  }
  const enhBtn=e.target.closest('[data-v2="enhanceEquip"]');
  if(enhBtn){
    e.preventDefault();e.stopImmediatePropagation();
    const it=state.bagEquips.find(x=>x.uid===enhBtn.dataset.uid);if(!it)return;
    const lv=it.level||0,base=EQUIP_TEMPLATES[it.itemId]?.price||50,cStones=Math.min(MAX_SAFE,Math.round(base*(lv+1)*.28*Math.pow(1.25,Math.max(0,lv-10)))),cOre=2+lv;
    if(state.stones<cStones||countBag('ore')<cOre){toast(`强化需灵石 ${fmt(cStones)}、玄铁 ×${cOre}`);return;}
    state.stones-=cStones;removeBag('ore',cOre);it.level=lv+1;state.stats.enhances=(state.stats.enhances||0)+1;
    saveAndHeader();sound('success');toast(`强化成功 +${it.level}（无上限）`);renderGame();
    if(typeof openEquipDetail==='function')openEquipDetail(it.uid);
    return;
  }
  const openBreakBtn=e.target.closest('[data-act="openBreak"]');
  if(openBreakBtn){e.preventDefault();e.stopImmediatePropagation();openBreakModalV33();return;}
  const immBtn=e.target.closest('[data-v2="immortal"]');
  if(immBtn){e.preventDefault();e.stopImmediatePropagation();openImmortalModal();return;}
  const lawBtn=e.target.closest('[data-v2="upgradeLaw"]');
  if(lawBtn){e.preventDefault();e.stopImmediatePropagation();if(upgradeLaw(lawBtn.dataset.key))openImmortalModal();return;}
  const proBtn=e.target.closest('[data-v2="promoteOffice"]');
  if(proBtn){e.preventDefault();e.stopImmediatePropagation();if(promoteImmortalOffice())openImmortalModal();return;}
},true);

// 放开旧渲染模板中写死的 lv>=9 / lv>=10 disabled 属性，统一由本模块校验消耗
function uncapDisabledBtns(){
  try{
    if(battle&&!battle.over)return;
    document.querySelectorAll('[data-v2="upgradeTech"][disabled],[data-v2="upgradeCave"][disabled],[data-v2="enhanceEquip"][disabled]').forEach(b=>b.disabled=false);
  }catch(_){}
}
const _renderGameUncap33=renderGame;
renderGame=function(){const r=_renderGameUncap33();uncapDisabledBtns();return r;};
window.renderGame=renderGame;
const _openModalUncap33=openModal;
openModal=function(html,center){const r=_openModalUncap33(html,center);setTimeout(uncapDisabledBtns,0);return r;};
window.openModal=openModal;

function startChaosTrial(tier='normal'){
  if(!state.created)return;
  if(state.mortalDead){toast('请先开启寿元自在');return;}
  const loc=(V3.getLoc&&V3.getLoc(state.currentLoc))||{id:state.currentLoc,mapId:7,enemies:['混沌古兽'],drop:'core',name:'混沌星海'};
  state._chaosBattleBonus={tier};
  closeModal();
  V3.startV3BattleAt(loc.id,{boss:tier==='boss',enemyName:tier==='boss'?'大道魔神·'+['吞星','无相','蚀月','归墟'][Math.floor(Math.random()*4)]:['星海巡游仙','太古龙猿','域外天魔','堕仙残魂'][Math.floor(Math.random()*4)],energyFree:true});
  if(battle){
    const st=stats(),scale=tier==='boss'?1.55:.95;
    battle.maxHp=Math.max(100,Math.round(st.maxHp*1.35*scale));battle.hp=battle.maxHp;
    battle.atk=Math.max(10,Math.round(st.atk*.62*scale));battle.def=Math.max(2,Math.round(st.def*.65));
    battle.chaosScale=true;
    battle.logs.push({type:'sys',text:`【诸天星海 · ${tier==='boss'?'大道魔神降临':'同境仙敌遭遇'}】对手实力与你的当前境界相当，战后获星海嘉奖！`});
    syncBattleDOM();renderBattleModal();
  }
}
const _winBattleChaos=winBattle;
winBattle=function(){
  const bonus=state._chaosBattleBonus,wasOver=battle?battle.over:null;
  _winBattleChaos();
  if(bonus&&battle){
    state._chaosBattleBonus=null;
    if(battle.over==='win'&&wasOver!=='win'&&battle.chaosScale){
      const mult=bonus.tier==='boss'?4:1.6;
      const extraStones=Math.round(Math.min(MAX_SAFE,500*(state.realm+1)*(state.realm+1)*mult));
      earnStones(extraStones);addQi(Math.round(qiMax()*(bonus.tier==='boss'?.55:.32)));
      const itemId=(MAPS[battle.mapId]&&MAPS[battle.mapId].drop)||'jade';bagAdd(itemId,bonus.tier==='boss'?5:2);
      if(battle.reward){battle.reward.stones=(battle.reward.stones||0)+extraStones;battle.reward.extra=(battle.reward.extra||'')+`；星海重赏：额外灵石 +${fmt(extraStones)}`;}
      pushBattle('sys',`星海嘉奖入账：额外灵石 +${fmt(extraStones)}、海量修为与灵材！`);
      saveAndHeader();syncBattleDOM();
    }
  }
};
window.winBattle=winBattle;

function scaleBattleToPlayer(b,isBoss){
  if(!b||b.over||state.realm<9)return;
  const st=stats(),k=Math.min(30,Math.pow(1.9,state.realm-8));
  b.maxHp=Math.max(b.maxHp,Math.round(st.maxHp*(isBoss?1.5:.85)*k*.65));
  b.hp=Math.min(b.maxHp,Math.max(b.hp,b.maxHp));
  b.atk=Math.max(b.atk,Math.round(st.atk*(isBoss?.52:.3)*k*.5));
  b.def=Math.max(b.def,Math.round(st.def*(isBoss?.7:.4)));
}
const _startBattleV2=startBattle;
startBattle=function(m,opts={}){const r=_startBattleV2(m,opts);if(battle)scaleBattleToPlayer(battle,!!(opts&&opts.boss));return r;};
window.startBattle=startBattle;

const _closedDoor33=V3.closedDoorCultivate;
if(typeof _closedDoor33==='function'){
  V3.closedDoorCultivate=function(months,opts){
    if(state&&state.immortalLife===true&&state.mortalDead)state.mortalDead=false;
    const r=_closedDoor33(months,opts);
    if(state&&state.immortalLife===true){state.mortalDead=false;}
    return r;
  };
  window.closedDoorCultivate=V3.closedDoorCultivate;
}

function injectCultQuickBar(){
  if(currentTab!=='cult'||!state||!state.created)return;
  const uiS=V3.uiState||{};
  if(uiS.cultView&&uiS.cultView!=='main')return;
  const main=document.getElementById('appMain');if(!main||main.querySelector('.v33-quick-grid'))return;
  const bar=document.createElement('div');bar.className='v33-quick-grid';
  bar.innerHTML=`<button class="v33-quick-card" data-v33="openLongevity"><b>🌿 长生相伴</b><span>寿元自在 · 道侣弟子长生</span></button>
    <button class="v33-quick-card" data-v33="openNovel"><b>📖 我这一生</b><span>小说正传 · 国风人生海报</span></button>
    ${state.immortal&&state.immortal.unlocked?`<button class="v33-quick-card" data-v33="openImmortal" style="grid-column:1/-1;border-color:#8a6aa8;background:linear-gradient(135deg,#f5f0fb,#ede4f7)"><b>☯ 仙界法则 · 诸天星海 · 无尽仙职</b><span>${escH(fullRealmLabel(state))} · 法则无限参悟</span></button>`:''}`;
  const freeCard=main.querySelector('#freePathCard,.v3-free-card');
  if(freeCard&&freeCard.parentNode)freeCard.parentNode.insertBefore(bar,freeCard.nextSibling);
  else main.appendChild(bar);
}
const _renderGameEternal33=renderGame;
renderGame=function(){
  mergeV33EternalFields(state);
  const r=_renderGameEternal33();
  try{injectCultQuickBar();}catch(_){}
  return r;
};
window.renderGame=renderGame;

const _renderHeaderEternal33=renderHeader;
renderHeader=function(){
  const r=_renderHeaderEternal33();
  if(state&&state.created){
    const bs=document.getElementById('brandSub');
    if(bs&&(state.realm>=9||(state.eternalEra||1)>1))bs.textContent=`${state.name} · ${fullRealmLabel(state)}`;
    const main=document.getElementById('appMain');
    if(main&&main.innerHTML.indexOf('99999999')!==-1){
      main.querySelectorAll('.v3-meta-item b,.v3-kv').forEach(el=>{if((el.innerHTML||'').indexOf('99999999')!==-1)el.innerHTML=el.innerHTML.replace(/99999999/g,'无尽');});
    }
  }
  return r;
};
window.renderHeader=renderHeader;

if(V3.v32&&Array.isArray(V3.v32.FEATURE_INDEX_32)){
  const addF=f=>{if(!V3.v32.FEATURE_INDEX_32.some(x=>x.id===f.id))V3.v32.FEATURE_INDEX_32.push(f);};
  addF({id:'longevity',name:'长生相伴与寿元',sub:'寿元自在 · 道侣弟子长生赐福',keys:'changsheng shouyuan 长生 寿元 道侣 寿命 不死 续命',group:'修行',glyph:'寿',go:()=>{closeModal();openLongevityModal();}});
  addF({id:'chaosTrial',name:'诸天星海历练',sub:'随境界成长的仙界强敌与首领',keys:'zhutian xinghai xianjie 仙界 星海 历练 打怪 魔神',group:'游历',glyph:'星',go:()=>{closeModal();startChaosTrial('normal');}});
  addF({id:'immortalPanel33',name:'仙界法则与仙职',sub:'无尽法则参悟 · 仙职敕封',keys:'xianjie faze 仙界 法则 仙职 飞升',group:'修行',glyph:'仙',go:()=>{closeModal();openImmortalModal();}});
}

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-v33]');if(!b||b.disabled)return;
  e.preventDefault();e.stopPropagation();
  const a=b.dataset.v33;
  if(a==='toggleImmortalLife'){
    state.immortalLife=!(state.immortalLife!==false);
    if(state.immortalLife||state.realm<9)state.mortalDead=false;
    mergeV33EternalFields(state);saveState();renderHeader();renderGame();
    openLongevityModal();
    toast(state.immortalLife?'已开启「寿元自在」：寿元无尽，永远不会寿尽坐化':'已切换为自然寿元：寿尽时可选择传承或转世');
  }
  else if(a==='openLongevity')openLongevityModal();
  else if(a==='blessNpc')blessNpc(b.dataset.id);
  else if(a==='blessAll')blessAll();
  else if(a==='openNovel'){closeModal();if(window.V33Saga)window.V33Saga.openSagaNovelModal('novel');}
  else if(a==='openPoster'){if(window.V33Saga)window.V33Saga.openSagaNovelModal('poster');}
  else if(a==='openReward'){if(window.V33Saga)window.V33Saga.openRewardPage();}
  else if(a==='openImmortal')openImmortalModal();
  else if(a==='chaosTrial')startChaosTrial(b.dataset.tier||'normal');
  else if(a==='upgradeLawNow'){if(upgradeLaw(b.dataset.key))openImmortalModal();}
  else if(a==='boostBreak'){
    const cost=Number(b.dataset.cost)||0;
    if(state.stones<cost){toast('灵石不足');return;}
    state.stones-=cost;state._tribBonus=(state._tribBonus||0)+.15;
    saveState();openBreakModalV33();toast('仙晶淬雷完成：本次大劫成功率 +15%');
  }
});

const eternalApi={
  IMMORTAL_REALMS,MAX_REALM_IDX,fullRealmLabel,
  mergeFields:mergeV33EternalFields,
  openLongevityModal,
  blessNpc,
  startChaosTrial,
  openImmortalModal
};
V3.eternal=eternalApi;
window.V33Eternal=eternalApi;

try{renderHeader();if(state&&state.created)renderGame();}catch(_){}
})();
</script>
