/* V3.2 模块：归真减负（十个减法优化方向）。全部玩法保留，默认简洁收纳，一键可切回完整模式。 */
(function(){
'use strict';
const V3 = window.V3, D = V3.v31d, S = V3.v31, escH = D.escH, fmtWan = D.fmtWan;
const ui = V3.uiState || (V3.uiState = {});
const DEFAULT_PINS32 = ['map','custom','bounty','treasure'];
let foldSeq32 = 0;

/* ==================== 一、功能总目录索引（搜索 + 常用置顶 + 高频自学习共用） ==================== */
function goTab32(tab, fn){ currentTab = tab; if(fn)fn(); closeModal(); renderGame(); }
const FEATURE_INDEX_32 = [
  {id:'cult',name:'打坐吐纳',sub:'修炼主界面 · 吐纳与冲关',keys:'dazuo tuna xiulian 修炼 打坐 吐纳 灵气',group:'修行',glyph:'修',go:()=>goTab32('cult',()=>{ui.cultView='main';})},
  {id:'break',name:'冲击瓶颈 / 渡劫',sub:'灵气圆满后破境渡劫',keys:'chongguan dujie 破境 渡劫 突破',group:'修行',glyph:'破',go:()=>{goTab32('cult',()=>{ui.cultView='main';});setTimeout(()=>document.querySelector('#appMain [data-act="openBreak"]')?.click(),60);}},
  {id:'retreat',name:'随心闭关',sub:'自定岁月沉潜，不催任务',keys:'biguan 闭关 沉潜 静修',group:'修行',glyph:'关',go:()=>{closeModal(); if(V3.openRetreatModal)V3.openRetreatModal();}},
  {id:'ming',name:'命格星象改命',sub:'十大命格 · 星象轮换 · 求签',keys:'mingge xingxiang 命盘 改命 求签 运势',group:'修行',glyph:'命',go:()=>goTab32('cult',()=>{ui.cultView='ming';})},
  {id:'dream',name:'枕石入梦 / 故人入梦',sub:'前世回响 · 已故故人梦中相逢',keys:'rumeng 梦境 入梦 太虚 前世 故人',group:'修行',glyph:'梦',go:()=>{goTab32('cult',()=>{ui.cultView='ming';});setTimeout(()=>document.querySelector('#appMain [data-v31="openDreamPicker"]')?.click(),80);}},
  {id:'heart',name:'道心与人生印记',sub:'立愿观心 · 人生归宿',keys:'daoxin 心魔 道心 印记 人生',group:'修行',glyph:'心',go:()=>goTab32('cult',()=>{ui.cultView='heart';})},
  {id:'saga',name:'说书话本与自传',sub:'江湖话本 · 此生行状下载',keys:'shuoben huaben 自传 说书 行状 下载',group:'修行',glyph:'书',go:()=>{closeModal(); if(window.openSagaModal)window.openSagaModal('ballad');}},
  {id:'map',name:'山河舆图',sub:'自由远行 · 无主线锁',keys:'yutu ditu 地图 远行 游历 赶路',group:'游历',glyph:'图',go:()=>goTab32('travel',()=>{ui.travelView='map';})},
  {id:'rumor',name:'天下传闻簿',sub:'酒楼风闻 · 追踪线索',keys:'chuanwen 传闻 线索 风闻',group:'游历',glyph:'闻',go:()=>goTab32('travel',()=>{ui.travelView='rumor';})},
  {id:'chronicle',name:'江湖纪事邸报',sub:'天下大势 · 本月大事聚合',keys:'jishi jishi 纪事 邸报 天下大势',group:'游历',glyph:'邸',go:()=>goTab32('travel',()=>{ui.travelView='chronicle';})},
  {id:'board',name:'江湖风云五榜',sub:'武道/豪富/丹道/凶名/名士',keys:'fengyun 排行 榜单 名次 第一',group:'游历',glyph:'榜',go:()=>goTab32('travel',()=>{ui.travelView='wonder';})},
  {id:'fateEnc',name:'红尘际遇',sub:'随机机缘 · 三段连锁',keys:'jiyuan 奇遇 机缘 事件',group:'机缘',glyph:'缘',go:()=>goTab32('fate',()=>{ui.fateView='enc';})},
  {id:'people',name:'人物名册',sub:'结交赠宝 · 道侣师徒',keys:'renwu 名册 道侣 师徒 好友 npc',group:'机缘',glyph:'友',go:()=>goTab32('fate',()=>{ui.fateView='people';})},
  {id:'identity',name:'自由身份',sub:'十二种身份履历养成',keys:'shenfen 身份 履历 商人 剑修',group:'机缘',glyph:'份',go:()=>goTab32('fate',()=>{ui.fateView='identity';})},
  {id:'rep',name:'名望势力关系',sub:'正魔声望 · 六维名望',keys:'mingwang 名望 声望 势力 正魔',group:'机缘',glyph:'名',go:()=>goTab32('fate',()=>{ui.fateView='rep';})},
  {id:'bounty',name:'天机悬赏榜',sub:'揭榜领赏 · 讨伐护送',keys:'xuan shang 悬赏 赏格 腰牌 任务',group:'百业',glyph:'赏',go:()=>goTab32('fate',()=>{ui.fateView='bounty';})},
  {id:'market',name:'市井跑商',sub:'十二商货地域价差低买高卖',keys:'paoshang 跑商 买卖 商货 经商 倒卖',group:'百业',glyph:'商',go:()=>goTab32('fate',()=>{ui.fateView='market';})},
  {id:'debate',name:'坐而论道辩经',sub:'论据牌克制三局论道',keys:'lundao 论道 辩经 辩论',group:'百业',glyph:'辩',go:()=>{closeModal(); if(window.openDebateModal)window.openDebateModal('');}},
  {id:'wager',name:'斗法赌约',sub:'押注切磋 · 支持托管',keys:'duyue 赌约 斗法 切磋 押注',group:'百业',glyph:'赌',go:()=>{closeModal(); if(window.openWagerModal)window.openWagerModal('');}},
  {id:'alchemy',name:'丹房炼丹',sub:'传统丹方 · 炉火炼制',keys:'liandan 炼丹 丹药 丹方',group:'洞府',glyph:'丹',go:()=>goTab32('cave',()=>{caveTab='alchemy';})},
  {id:'custom',name:'自创百艺',sub:'自由炼丹 · 炼器 · 画符',keys:'baiyi 自创 炼器 画符 炼丹 投料',group:'洞府',glyph:'艺',go:()=>goTab32('cave',()=>{caveTab='custom';})},
  {id:'garden',name:'新灵植园',sub:'六垄耕耘 · 灵植嫁接',keys:'lingzhi 灵植 种植 嫁接 田园',group:'洞府',glyph:'植',go:()=>goTab32('cave',()=>{caveTab='garden';})},
  {id:'pet',name:'灵宠养成助战',sub:'收服喂养 · 命名出战',keys:'lingchong 灵宠 宠物 灵兽 收服',group:'洞府',glyph:'兽',go:()=>{goTab32('cave',()=>{caveTab='garden';});setTimeout(()=>document.querySelector('#appMain .v31-pet-card, #appMain .v31-pet-shop-grid')?.scrollIntoView({block:'center'}),90);}},
  {id:'farm',name:'旧式灵田',sub:'原 V2 灵田作物种植',keys:'lingtian 旧灵田 种田 灵田',group:'洞府',glyph:'田',go:()=>goTab32('cave',()=>{caveTab='farm';})},
  {id:'shop',name:'坊市商铺',sub:'丹药法器功法采买',keys:'fangshi 坊市 商店 买装备 功法',group:'洞府',glyph:'市',go:()=>goTab32('cave',()=>{caveTab='shop';})},
  {id:'abode',name:'山水雅居风水',sub:'陈设摆放 · 煮茶闲情',keys:'yaju 雅居 风水 陈设 煮茶',group:'洞府',glyph:'宅',go:()=>goTab32('cave',()=>{caveTab='abode';})},
  {id:'sect',name:'宗门与洞府升级',sub:'宗门事务 · 聚灵阵丹炉升级',keys:'zongmen 宗门 聚灵阵 洞府升级',group:'洞府',glyph:'宗',go:()=>goTab32('cave',()=>{caveTab='sect';})},
  {id:'treasure',name:'藏宝图匣',sub:'残片拼合 · 堪舆破机关',keys:'cangbao 藏宝 宝图 残片 寻宝 机关',group:'行囊',glyph:'宝',go:()=>gotoTreasureBag32()},
  {id:'bag',name:'行囊背包',sub:'丹药法器材料整理',keys:'xingnang 背包 行囊 丹药 装备',group:'行囊',glyph:'囊',go:()=>goTab32('bag',()=>{bagFilter='all';})},
  {id:'endings',name:'人生证果六结局',sub:'非强制证果 · 仍可继续游玩',keys:'zhengju 结局 证果 圆满',group:'归宿',glyph:'证',go:()=>{closeModal(); if(V3.openEndingsModal)V3.openEndingsModal();}},
  {id:'reinc',name:'转世轮回',sub:'保留灵宠与记忆再入凡尘',keys:'lunhui 轮回 转世 重修',group:'归宿',glyph:'轮',go:()=>{goTab32('cult',()=>{ui.cultView='heart';});setTimeout(()=>document.querySelector('#appMain [data-v3="openReinc"]')?.click(),80);}},
  {id:'succ',name:'传承续玩',sub:'道侣弟子子嗣继承家业',keys:'chuancheng 传承 继承 子嗣',group:'归宿',glyph:'承',go:()=>{goTab32('cult',()=>{ui.cultView='heart';});setTimeout(()=>document.querySelector('#appMain [data-v3="openSuccession"]')?.click(),80);}},
  {id:'immortal',name:'仙界与法则',sub:'白日飞升后的仙界天地',keys:'xianjie 仙界 飞升 法则',group:'归宿',glyph:'仙',go:()=>{closeModal(); if(state?.immortal?.unlocked){goTab32('cult',()=>{ui.cultView='heart';});setTimeout(()=>document.querySelector('#appMain [data-v3="openImmortalView"]')?.click(),80);}else toast('尚未白日飞升，仙界法门未开启。');}},
  {id:'settings',name:'设置与存档',sub:'音效 · 字体 · 存档导入导出',keys:'shezhi 设置 存档 导出 导入 音效',group:'系统',glyph:'设',go:()=>{closeModal(); if(typeof openSettings==='function')openSettings();}},
  {id:'help',name:'玩法说明书',sub:'世界规则与快捷键一览',keys:'shuoming 帮助 说明 指南 玩法',group:'系统',glyph:'引',go:()=>{closeModal(); if(typeof openHelp==='function')openHelp();}}
];
function findFeature32(id){ return FEATURE_INDEX_32.find(f=>f.id===id) || null; }
const SEARCH_SYNONYMS32={ld:'炼丹',lq:'炼器',fh:'画符',ps:'跑商',dt:'地图',sl:'灵宠'};
function scoreFeature32(f,rawQuery){
  const q=String(rawQuery||'').trim().toLowerCase();
  if(!q)return 0;
  const name=f.name.toLowerCase(),sub=f.sub.toLowerCase(),keys=f.keys.toLowerCase(),group=f.group.toLowerCase();
  const terms=q.split(/[\s,，、]+/).filter(Boolean).map(t=>SEARCH_SYNONYMS32[t]||t);
  let total=0;
  for(const t of terms){
    let s=0;
    if(name===t)s=120;else if(name.startsWith(t))s=95;else if(name.includes(t))s=80;
    else if(keys.split(/\s+/).some(k=>k===t))s=62;
    else if(sub.includes(t))s=48;else if(keys.includes(t))s=40;else if(group.includes(t))s=30;
    if(!s)return -1;
    total+=s;
  }
  return total;
}
function searchFeatures32(q){
  if(!q||!String(q).trim())return FEATURE_INDEX_32.slice();
  return FEATURE_INDEX_32.map(f=>({f,s:scoreFeature32(f,q)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s).map(x=>x.f);
}

/* ==================== 二、3.2 存档字段与清洗 ==================== */
function mergeV32Fields(s){
  if(!s||typeof s!=='object')return s;
  if(typeof s.simpleMode32!=='boolean')s.simpleMode32=true;
  if(typeof s.lightToast32!=='boolean')s.lightToast32=true;
  if(typeof s.mapCompact32!=='boolean')s.mapCompact32=true;
  if(typeof s.freeCardCollapsed!=='boolean')s.freeCardCollapsed=true;
  const valid = new Set(FEATURE_INDEX_32.map(f=>f.id));
  if(!Array.isArray(s.pinnedFeatures32))s.pinnedFeatures32 = DEFAULT_PINS32.slice();
  else s.pinnedFeatures32 = [...new Set(s.pinnedFeatures32.filter(id=>typeof id==='string'&&valid.has(id)))].slice(0,4);
  if(!s.featureUse32 || typeof s.featureUse32!=='object' || Array.isArray(s.featureUse32))s.featureUse32={};
  else{
    const clean={};
    for(const k of Object.keys(s.featureUse32)){
      if(valid.has(k)){ const n=Number(s.featureUse32[k]); if(Number.isFinite(n)&&n>0)clean[k]=Math.min(9999,Math.round(n)); }
    }
    s.featureUse32 = clean;
  }
  if(!Array.isArray(s.lastUsed32))s.lastUsed32=[];
  else s.lastUsed32 = [...new Set(s.lastUsed32.filter(id=>typeof id==='string'&&valid.has(id)))].slice(0,8);
  return s;
}
if(V3.mergeV3Fields){
  const _m3 = V3.mergeV3Fields;
  V3.mergeV3Fields = function(out,savedRaw){ return mergeV32Fields(_m3(out,savedRaw)); };
}
try{
  const _cd32 = createDefaultState;
  createDefaultState = function(){ const s=_cd32(); mergeV32Fields(s); s.freeCardCollapsed=true; return s; };
  window.createDefaultState = createDefaultState;
  const _snl32 = V3.startNewLife;
  if(_snl32){
    const snlWrap32 = function(...args){
      const r=_snl32(...args);
      if(state){ mergeV32Fields(state); state.freeCardCollapsed=true; if(state.simpleMode32)bagFilter='all'; saveState(); renderHeader(); renderGame(); }
      return r;
    };
    V3.startNewLife = snlWrap32; window.startNewLife = snlWrap32;
  }
}catch(_){}

function recordFeatureUse32(id){
  if(!state||!findFeature32(id))return;
  mergeV32Fields(state);
  state.featureUse32[id]=(state.featureUse32[id]||0)+1;
  state.lastUsed32=[id,...state.lastUsed32.filter(x=>x!==id)].slice(0,8);
}
function runFeature32(id){
  if(state&&state.mortalV4){toast('红尘命途模式下，玩法需随剧情岔路亲自解锁');return false;}
  const f=findFeature32(id);if(!f){toast('未找到该功能入口');return false;}
  recordFeatureUse32(id);
  if(state)saveState();
  try{f.go();}catch(e){closeModal();toast('入口跳转失败，请从底栏进入');}
  return true;
}
function togglePin32(id){
  const f=findFeature32(id);if(!f)return false;
  mergeV32Fields(state);
  const arr=state.pinnedFeatures32.slice(), ix=arr.indexOf(id);
  if(ix>=0){ arr.splice(ix,1); toast('已取消常用「'+f.name+'」'); }
  else{
    if(arr.length>=4){ const dropped=arr.shift(); const df=findFeature32(dropped); toast('常用已满 4 个，已替换「'+(df?df.name:'')+'」'); }
    else toast('已置顶到常用「'+f.name+'」');
    if(!arr.includes(id))arr.push(id);
  }
  state.pinnedFeatures32=arr;
  saveState();
  if(document.getElementById('v32HubSearch')){ refreshHubResults32(); }
  renderGame();
  return true;
}
function frequentFeatures32(limit){
  mergeV32Fields(state);
  return FEATURE_INDEX_32.slice().sort((a,b)=>((state.featureUse32[b.id]||0)-(state.featureUse32[a.id]||0))||((state.lastUsed32.indexOf(a.id)<0?99:state.lastUsed32.indexOf(a.id))-(state.lastUsed32.indexOf(b.id)<0?99:state.lastUsed32.indexOf(b.id)))).filter(f=>(state.featureUse32[f.id]||0)>0).slice(0,limit||4);
}

/* ==================== 三、子页签收敛（每栏 ≤4 个主签，一行放下） ==================== */
function swapSub32(html, newSub){
  const s=String(html), re=/<div class="subtabs[^"]*"[^>]*>[\s\S]*?<\/div>/;
  if(re.test(s))return s.replace(re,()=>newSub);
  return s.includes('<div class="tab-page">')?s.replace('<div class="tab-page">','<div class="tab-page">'+newSub):'<div class="tab-page">'+newSub+s+'</div>';
}
const SHORT_PIN_NAMES32 = {map:'舆图',custom:'自创百艺',bounty:'悬赏榜',treasure:'藏宝图',wager:'赌约',saga:'话本自传',shop:'坊市',garden:'灵植园',pet:'灵宠'};
function navAssist32(){
  if(!state?.created)return '';
  mergeV32Fields(state);
  const pins=state.pinnedFeatures32.slice(0,3).map(findFeature32).filter(Boolean);
  return `<div class="v32-nav-assist no-tx"><button type="button" class="v32-search-btn" data-v32="openHub32" aria-label="搜索全部功能">⌕ 找功能 / 全部玩法</button>${pins.map(f=>`<button type="button" class="v32-pin-chip" data-v32="runFeature" data-id="${f.id}" title="常用：${escH(f.name)}">${escH(SHORT_PIN_NAMES32[f.id]||f.name.slice(0,4))}</button>`).join('')}</div>`;
}
function cultSubtabs32(){
  const v=ui.cultView||'main';
  return `<div class="subtabs v32-sub3"><button class="${v==='main'?'active':''}" data-v3="cultSub" data-v="main">修行吐纳</button><button class="${v==='heart'?'active':''}" data-v3="cultSub" data-v="heart">道心与人生</button><button class="${v==='ming'?'active':''}" data-v31="cultMing">命盘入梦</button></div>`+navAssist32();
}
function travelHead32(){
  const v=ui.travelView||'map';
  const isNews=v==='rumor'||v==='chronicle'||v==='news';
  const outer=`<div class="subtabs v32-sub3"><button class="${v==='map'?'active':''}" data-v3="travelSub" data-v="map">山河舆图</button><button class="${isNews?'active':''}" data-v3="travelSub" data-v="rumor">传闻纪事</button><button class="${v==='wonder'?'active':''}" data-v3="travelSub" data-v="wonder">风云榜</button></div>`;
  const inner=isNews?`<div class="v32-inner-tabs"><button class="${v!=='chronicle'?'active':''}" data-v3="travelSub" data-v="rumor">传闻簿</button><button class="${v==='chronicle'?'active':''}" data-v3="travelSub" data-v="chronicle">江湖纪事</button></div>`:'';
  return outer+navAssist32()+inner;
}
function fateHead32(){
  const v=ui.fateView||'enc';
  const outer=`<div class="subtabs v32-sub4"><button class="${v==='enc'?'active':''}" data-v3="fateSub" data-v="enc">江湖际遇</button><button class="${v==='people'?'active':''}" data-v3="fateSub" data-v="people">人物名册</button><button class="${v==='identity'||v==='rep'?'active':''}" data-v3="fateSub" data-v="identity">自由身份</button><button class="${v==='bounty'||v==='market'?'active':''}" data-v31="fateNew" data-v="bounty">悬赏跑商</button></div>`;
  let inner='';
  if(v==='identity'||v==='rep')inner=`<div class="v32-inner-tabs"><button class="${v==='identity'?'active':''}" data-v3="fateSub" data-v="identity">身份履历</button><button class="${v==='rep'?'active':''}" data-v3="fateSub" data-v="rep">名望势力</button></div>`;
  else if(v==='bounty'||v==='market')inner=`<div class="v32-inner-tabs"><button class="${v==='bounty'?'active':''}" data-v31="fateNew" data-v="bounty">天机悬赏</button><button class="${v==='market'?'active':''}" data-v31="fateNew" data-v="market">市井跑商</button></div>`;
  return outer+navAssist32()+inner;
}
function caveGroup32(tab){
  if(tab==='custom')return 'craft';
  if(tab==='farm')return 'field';
  if(tab==='abode'||tab==='sect')return 'home';
  if(tab==='shop')return 'shop';
  if(tab==='garden')return 'field';
  return 'craft';
}
function caveHead32(){
  const tab=caveTab||'alchemy', g=caveGroup32(tab);
  const outer=`<div class="subtabs v32-sub4"><button class="${g==='craft'?'active':''}" data-v31="caveTab31" data-sub="alchemy">丹房百艺</button><button class="${g==='field'?'active':''}" data-v31="caveTab31" data-sub="garden">田庄灵宠</button><button class="${g==='shop'?'active':''}" data-v31="caveTab31" data-sub="shop">坊市</button><button class="${g==='home'?'active':''}" data-v31="caveTab31" data-sub="abode">居舍宗门</button></div>`;
  let inner='';
  if(g==='craft')inner=`<div class="v32-inner-tabs"><button class="${tab==='alchemy'?'active':''}" data-v31="caveTab31" data-sub="alchemy">丹方炼丹</button><button class="${tab==='custom'?'active':''}" data-v31="caveTab31" data-sub="custom">自创百艺</button></div>`;
  else if(g==='field')inner=`<div class="v32-inner-tabs"><button class="${tab==='garden'?'active':''}" data-v31="caveTab31" data-sub="garden">灵植园与灵宠</button><button class="${tab==='farm'?'active':''}" data-v31="caveTab31" data-sub="farm">旧式灵田</button></div>`;
  else if(g==='home')inner=`<div class="v32-inner-tabs"><button class="${tab==='abode'?'active':''}" data-v31="caveTab31" data-sub="abode">山水雅居</button><button class="${tab==='sect'?'active':''}" data-v31="caveTab31" data-sub="sect">宗门事务</button></div>`;
  return outer+navAssist32()+inner;
}

/* ==================== 四、方向 3：修行首屏一屏化 ==================== */
function freePathCompact32(){
  const loc=V3.getLoc(state.currentLoc), wish=state.lifeWish||state.wish||'';
  const collapsed = state.freeCardCollapsed !== false;
  const tracked = V3.getTrackedRumors ? V3.getTrackedRumors() : [];
  const age=Math.floor(state.ageMonths/12), life=V3.getLifespanYears(state);
  const detail = collapsed ? '' : `<div class="v32-free-detail">
    <div class="v3-meta-grid">
      <div class="v3-meta-item"><span>寿元</span><b>${age} 岁 / 寿 ${life} 岁</b></div>
      <div class="v3-meta-item"><span>心魔 · 道心</span><b>${state.heartDemon} · ${escH(state.daoHeart?.type||'未立')}</b></div>
    </div>
    ${tracked.length?`<div class="tiny muted" style="margin-top:8px">留意线索：${tracked.slice(0,3).map(r=>escH(r.title)).join('、')}</div>`:''}
    <button class="btn soft block" style="margin-top:8px;min-height:44px" data-v3="openRetreat">随心闭关 · 自定岁月</button>
  </div>`;
  return `<section class="v3-free-card v32-free-slim" id="freePathCard" aria-label="行止由心">
    <div class="v32-free-head">
      <div class="v32-free-title"><span class="v3-mini-seal">心</span>行止由心<span class="v32-free-loc">${escH(loc.name)} · ${escH(V3.worldDateLabel(state.worldMonths))}</span></div>
      <button class="v32-toggle-mini" data-v3="toggleFreeCard" aria-expanded="${!collapsed}">${collapsed?'详情':'收起'}</button>
    </div>
    <div class="v32-wish-slim"><input class="text-input" id="lifeWishInput" maxlength="60" value="${escH(wish)}" placeholder="此生心愿/备忘（纯私记，无奖励催促）" aria-label="此生心愿备忘"><button class="btn soft" data-v3="saveWish">记下</button></div>
    ${detail}
  </section>`;
}
function renderCultMainSimple32(){
  const st=stats(), max=qiMax(), pct=Math.min(100,state.qi/max*100), root=getRoot(), tech=TECHNIQUES[state.technique];
  const canBreak=state.qi>=max, ringR=91, circ=2*Math.PI*ringR, dash=circ*pct/100;
  const logs=state.logs||[], recent=logs.slice(0,2), older=logs.slice(2,14);
  const mg=S.getMing?S.getMing(state):null, om=S.getOmen?S.getOmen(state):null;
  return `<div class="tab-page">${cultSubtabs32()}
    <section class="hero-card v32-hero" aria-label="修行状态">
      <div class="v32-hero-grid">
        <div style="min-width:0">
          <div class="eyebrow">${escH(state.name)} · ${escH(root.name)} · 第 ${totalLevel()} 周天</div>
          <div class="realm-name">${REALMS[state.realm].name}<small>第 ${state.layer} 层</small></div>
          <div class="qi-label" id="qiLabel">修为 / ${fmt(max)}</div>
          <div class="progress-track"><div class="progress-fill" id="qiProgress" style="width:${pct}%"></div></div>
          <div class="progress-meta"><span id="qiPctText">圆满 ${pct.toFixed(1)}%</span><span>加成 ×${st.qiMult.toFixed(2)}</span></div>
          ${mg&&om?`<div class="v32-omen-line">命格「${escH(mg.name)}」 · 星象「${escH(om.name)}」</div>`:''}
        </div>
        <div class="v32-mini-ring">
          <svg viewBox="0 0 220 220" aria-hidden="true">
            <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d28c"/><stop offset="1" stop-color="#a83d2d"/></linearGradient></defs>
            <circle cx="110" cy="110" r="99" fill="none" stroke="rgba(198,160,91,.25)" stroke-width="1.5"/>
            <circle cx="110" cy="110" r="${ringR}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="10"/>
            <circle id="qiRingCircle" cx="110" cy="110" r="${ringR}" fill="none" stroke="url(#ringGrad)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 110 110)" style="transition:stroke-dasharray .45s"/>
          </svg>
          <div class="ring-center"><div class="qi-num" id="qiNum">${fmt(state.qi)}</div><div class="qi-sub">灵气</div></div>
        </div>
      </div>
      <div class="hero-actions">
        <button class="btn primary ${canBreak?'pulse':''}" data-act="cultivate" id="cultBtn">打坐吐纳</button>
        <button class="btn ghost-dark" data-act="openBreak" ${canBreak?'':'disabled'}>${state.layer===9?'渡劫破境':'冲击瓶颈'}</button>
      </div>
      <div class="cult-subrow">
        <button class="btn ghost-dark sm auto-toggle" data-act="toggleAuto" aria-pressed="${state.cultModeAuto}" id="autoBtn">${state.cultModeAuto?'自动吐纳 · 开启':'自动吐纳 · 关闭'}</button>
        <button class="btn ghost-dark sm" data-act="rest">静心调息</button>
      </div>
    </section>
    ${freePathCompact32()}
    <div class="v32-stat-line"><div><b>${st.atk}</b><span>攻击</span></div><div><b>${st.def}</b><span>防御</span></div><div><b>${st.maxHp}</b><span>气血上限</span></div><div><b>${Math.round(st.crit*100)}%</b><span>暴击</span></div></div>
    <section class="card v32-tech-slim"><div class="item-main"><div class="item-name" style="font-size:14px">主修 · ${escH(tech.name)}</div><div class="tiny muted">修炼 ×${tech.qi} · 攻击 ×${tech.atk} · 防御 +${tech.def}</div></div><button class="btn sm soft" data-act="goShopTech">换功法</button></section>
    <div class="section-head" style="margin-top:10px"><h2 class="section-title">修行手札</h2><span class="section-note">最近 2 事</span></div>
    ${recent.length?recent.map(l=>`<div class="log-paper"><time>${escH(l.time)}</time>${escH(l.text)}</div>`).join(''):'<div class="v32-inline-empty">手札尚是空白。</div>'}
    ${older.length?`<details class="v32-details"><summary>展开更早手札（另有 ${Math.max(0,logs.length-2)} 条）</summary><div class="v32-det-body">${older.map(l=>`<div class="log-paper"><time>${escH(l.time)}</time>${escH(l.text)}</div>`).join('')}</div></details>`:''}
  </div>`;
}

/* ==================== 五、方向 9：纪事同月同类聚合 + 传闻精简 ==================== */
function aggregateChronicle32(list){
  const out=[];
  for(const c of (list||[])){
    const last=out[out.length-1];
    const key=(c.month||0)+'|'+(c.category||'')+'|'+String(c.text||'').slice(0,10);
    if(last && last._k===key){ last._n=(last._n||1)+1; }
    else out.push({...c,_k:key,_n:1});
  }
  return out;
}
function renderChronicleClean32(){
  const fs=V3.data.FACTIONS_V3.map(f=>({...f,...state.worldFactions[f.id]}));
  const list=state.chronicle.filter(c=>ui.chronFilter==='all'||(ui.chronFilter==='player'?c.player:!c.player));
  const rows=aggregateChronicle32(list);
  const rowHtml=r=>`<div class="v3-timeline-item"><time>${escH(r.date)} · ${escH(r.category)}</time>${escH(r.text)}${r._n>1?`<span class="v32-news-agg">同月同类 ×${r._n}</span>`:''}</div>`;
  return `<div class="tab-page">${travelHead32()}
    <div class="section-head"><h2 class="section-title">江湖纪事 · 邸报</h2><span class="section-note">${escH(V3.worldDateLabel(state.worldMonths))} · ${rows.length} 条</span></div>
    <section class="card" style="padding:11px 12px">
      <div class="item-name" style="font-size:14.5px">${escH(state.worldTrend?.summary||'天下风平浪静，各安其道')}</div>
      <div class="tiny muted" style="margin-top:4px">灵气：${state.lingchaoUntil>state.worldMonths?'灵潮中':'平稳'} · 魔灾：${state.mozaiUntil>state.worldMonths?'阴云未散':'暂歇'} · 王朝：${state.dynastyWar?'边境战事':'休战互市'}</div>
    </section>
    <div class="v3-filter-tabs" style="margin:6px 0 10px"><button class="v3-chip-btn ${!ui.chronFilter||ui.chronFilter==='all'?'active':''}" data-v3="chronFilter" data-f="all">全部</button><button class="v3-chip-btn ${ui.chronFilter==='world'?'active':''}" data-v3="chronFilter" data-f="world">天下事</button><button class="v3-chip-btn ${ui.chronFilter==='player'?'active':''}" data-v3="chronFilter" data-f="player">我的行迹</button></div>
    ${rows.length?`<div class="v3-timeline">${rows.slice(0,18).map(rowHtml).join('')}</div>${rows.length>18?`<details class="v32-details"><summary>展开更早邸报（还有 ${rows.length-18} 条）</summary><div class="v32-det-body"><div class="v3-timeline">${rows.slice(18).map(rowHtml).join('')}</div></div></details>`:''}`:'<div class="v32-inline-empty">尚无邸报记录。</div>'}
    <details class="v32-details"><summary>八大势力实时气运</summary><div class="v32-det-body"><div class="v3-meta-grid">${fs.map(f=>`<div class="v3-meta-item"><span>${escH(f.name)}</span><b>气运 ${f.power}</b></div>`).join('')}</div></div></details>
  </div>`;
}
function renderCleanBoard32(){
  const boards=S.computeJianghuRanks(), cur=boards.find(b=>b.key===ui.wonderBoard)||boards[0], s=state;
  const rowHtml=r=>`<div class="v31-rank-row ${r.isPlayer?'me':''}"><span class="v31-rank-no ${r.rank<=3?'top':''}">${r.rank}</span><div class="v31-rank-main"><b>${escH(r.name)}</b><small>${escH(r.sub)}</small></div><span class="v31-rank-score">${escH(r.displayScore)}</span></div>`;
  return `<div class="tab-page">${travelHead32()}
    <div class="section-head"><h2 class="section-title">百晓生 · 风云榜</h2><span class="section-note">${s.bounties.rankHidden?'已隐去真名':'真实第 '+cur.playerRank+' 位'}</span></div>
    <div class="v32-chip-wrap v31-chip-wrap v31-board-tabs" style="margin-bottom:10px">${boards.map(b=>`<button class="v3-chip-btn ${cur.key===b.key?'active':''}" data-v31="boardPick" data-k="${b.key}">${escH(b.title.slice(0,4))}</button>`).join('')}</div>
    <section class="card"><div class="tiny muted" style="margin-bottom:8px">${escH(cur.title)} · 计量：${escH(cur.unit)}</div><div class="v31-rank-list">${cur.rows.slice(0,10).map(rowHtml).join('')}</div>
      <details class="v32-details"><summary>展开第 11～20 名</summary><div class="v32-det-body"><div class="v31-rank-list">${cur.rows.slice(10,20).map(rowHtml).join('')}</div></div></details>
      <button class="btn soft block" style="margin-top:8px;min-height:44px" data-v31="toggleRankHide">${s.bounties.rankHidden?'撤销压榜，亮出真名':'托百晓生压榜（隐藏名次）'}</button>
    </section>
    <button class="btn ink block" style="min-height:44px" data-v32="openHub32">打开功能总目录（十境新玩法皆在此检索）</button>
  </div>`;
}

/* ==================== 六、方向 8：行囊轻装 + 跑商紧凑行情 ==================== */
function bagStrip32(){
  const filters=[['all','全部'],['pill','丹药'],['equip','法器'],['mat','材料'],['log','手札']];
  return `<div class="scroll-strip">${filters.map(([id,n])=>`<button class="pill-tab ${bagFilter===id?'active':''}" data-act="bagFilter" data-filter="${id}">${n}</button>`).join('')}<button class="pill-tab ${bagFilter==='treasure32'?'active':''}" data-v32="bagTreasureTab">宝图</button></div>`;
}
function renderBagClean32(){
  const simple=state.simpleMode32!==false;
  if(bagFilter==='treasure32')return `<div class="tab-page">${navAssist32()}${bagStrip32()}${V3.renderTreasureBagHtml()}</div>`;
  let html='';
  if(bagFilter==='all'||bagFilter==='pill'){
    const pills=Object.keys(PILLS).filter(id=>countBag(id)>0);
    html+=`<div class="section-head"><h2 class="section-title">丹药</h2><span class="section-note">${pills.length} 种</span></div>`;
    html+=pills.length?`<div class="row-list" style="margin-bottom:8px">${pills.map(id=>{const p=PILLS[id];return `<div class="list-item"><div class="item-glyph">${p.glyph}</div><div class="item-main"><div class="item-name">${escH(p.name)} ×${countBag(id)}</div>${simple?'':`<div class="item-desc">${escH(p.desc)}</div>`}</div><button class="btn sm ink" data-act="usePill" data-id="${id}" ${p.use==='break'?'disabled':''}>${p.use==='break'?'冲关用':'服用'}</button></div>`;}).join('')}</div>`:`<div class="v32-inline-empty"><span>丹药囊空，可去丹房开炉</span><button class="v32-mini-btn" data-v32="goCaveSub" data-sub="alchemy">去炼丹</button></div>`;
  }
  if(bagFilter==='all'||bagFilter==='equip'){
    const ac=activeSets(), aks=Object.keys(ac).filter(k=>ac[k]>=2);
    html+=`<div class="section-head"><h2 class="section-title">身上法器</h2><span class="section-note">${aks.length?'套装 '+aks.length+' 件生效':'点击卸下'}</span></div><div class="equip-grid">${['weapon','robe','accessory'].map((slot,i)=>{const u=state.equips[slot],it=state.bagEquips.find(x=>x.uid===u),t=it&&EQUIP_TEMPLATES[it.itemId];return `<button class="equip-slot" data-act="unequip" data-slot="${slot}" ${it?'':'disabled'}><b>${t?escH(t.name):['兵刃','法衣','配饰'][i]}</b><span>${t?'已穿戴':'空槽位'}</span></button>`;}).join('')}</div>`;
    const eqs=state.bagEquips.filter(x=>!Object.values(state.equips).includes(x.uid));
    if(eqs.length){
      const itemH=it=>{const t=EQUIP_TEMPLATES[it.itemId];return `<div class="list-item"><div class="item-glyph">${t.glyph}</div><div class="item-main"><div class="item-name">${escH(t.name)}</div>${simple?'':`<div class="item-desc">${escH(t.desc)}</div>`}</div><button class="btn sm ink" data-act="equipItem" data-uid="${it.uid}">穿戴</button></div>`;};
      html+=simple&&eqs.length>3?`<div style="margin-top:8px">${eqs.slice(0,3).map(itemH).join('')}</div><details class="v32-details"><summary>其余备用法器（还有 ${eqs.length-3} 件）</summary><div class="v32-det-body">${eqs.slice(3).map(itemH).join('')}</div></details>`:`<div class="row-list" style="margin-top:8px">${eqs.map(itemH).join('')}</div>`;
    } else if(!simple) html+='<div class="tiny muted" style="margin:8px 0">包裹内暂无备用法器。</div>';
  }
  if(bagFilter==='all'||bagFilter==='mat'){
    const entries=Object.entries(MATS).filter(([id])=>!simple||countBag(id)>0);
    const ownedCount=Object.keys(MATS).filter(id=>countBag(id)>0).length;
    html+=`<div class="section-head"><h2 class="section-title">天材地宝</h2><button class="btn sm soft" data-act="sellMats" ${ownedCount?'':'disabled'}>出售全部材料</button></div>`;
    html+=entries.length?`<div class="row-list" style="margin-bottom:8px">${entries.map(([id,m])=>`<div class="list-item"><div class="item-glyph">${m.glyph}</div><div class="item-main"><div class="item-name">${escH(m.name)} ×${countBag(id)}</div><div class="item-desc">收购价 ${m.price} 灵石/份</div></div><button class="btn sm soft" data-act="sellOne" data-id="${id}" ${countBag(id)<1?'disabled':''}>卖 1 份</button></div>`).join('')}</div>`:`<div class="v32-inline-empty"><span>暂无普通材料存货</span></div>`;
  }
  const logHtml = `<div class="section-head" style="margin-top:6px"><h2 class="section-title">道途成就</h2><span class="section-note">${state.achievements.length}/${ACHIEVEMENTS.length}</span></div><div class="badge-wall">${ACHIEVEMENTS.map(a=>`<div class="badge-card ${state.achievements.includes(a.id)?'':'locked'}"><strong>${state.achievements.includes(a.id)?'「'+escH(a.name)+'」':escH(a.name)}</strong><span class="tiny muted">${escH(a.desc)} · 奖 ${a.reward}</span></div>`).join('')}</div>
    <div class="section-head"><h2 class="section-title">生平手札</h2><span class="section-note">最近记录</span></div>${state.logs.slice(0,30).map(l=>`<div class="log-paper"><time>${escH(l.time)}</time>${escH(l.text)}</div>`).join('')||'<div class="tiny muted">尚无记录。</div>'}`;
  if(bagFilter==='log')html+=logHtml;
  else if(bagFilter==='all'&&simple)html+=`<details class="v32-details"><summary>道途成就（${state.achievements.length}/${ACHIEVEMENTS.length}）与 30 条生平手札</summary><div class="v32-det-body">${logHtml}</div></details>`;
  if(bagFilter==='all'){
    const custHtml = typeof renderCustomProductsHtml==='function'?renderCustomProductsHtml():'';
    const matsOwned=V3.data.MATS_V3.filter(m=>((state.craftMats||{})[m.id]||0)>0);
    if((state.customItems&&state.customItems.length)||(state.customRecipes&&state.customRecipes.length)||matsOwned.length){
      html+=`<details class="v32-details"><summary>自创百艺成品与药性素材匣（库存素材 ${matsOwned.length} 种）</summary><div class="v32-det-body">${custHtml}<div style="margin-top:6px">${matsOwned.map(m=>`<span class="v3-tag">${escH(m.name)} ×${state.craftMats[m.id]}</span>`).join('')||'<span class="tiny muted">药性素材匣暂无存货</span>'}</div></div></details>`;
    }
  }
  return `<div class="tab-page">${navAssist32()}${bagStrip32()}${html}</div>`;
}
window.gotoTreasureBag32 = function(){
  currentTab='bag'; bagFilter='treasure32'; closeModal(); renderGame();
  window.scrollTo(0,0); const m=document.getElementById('appMain'); if(m)m.scrollTop=0;
  return true;
};

function renderMarketClean32(){
  const s=state, curLoc=V3.getLoc(s.currentLoc), goods=D.TRADE_GOODS;
  const stockCount=Object.values(s.market.goods).reduce((a,b)=>a+b.qty,0);
  const mf=ui.marketFilter32||'all';
  const filtered=goods.filter(g=>{
    if(mf==='own')return (s.market.goods[g.id]?.qty||0)>0;
    if(mf==='deal'){
      const buyP=S.tradeQuote(g.id,s.currentLoc,'buy'), sellP=S.tradeQuote(g.id,s.currentLoc,'sell');
      return sellP>buyP || g.base>0;
    }
    return true;
  });
  return `<div class="tab-page">${fateHead32()}
    <div class="section-head"><h2 class="section-title">市井跑商 · 行情</h2><span class="section-note">${escH(curLoc.name)} · 存货 ${stockCount}</span></div>
    <div class="v32-inline-empty" style="margin-bottom:8px"><span>累计盈亏 <b class="${s.market.profit>=0?'tx-plus':'tx-minus'}">${s.market.profit>=0?'+':''}${fmtWan(s.market.profit)}</b> 灵石 · 交易 ${s.market.trades} 笔</span></div>
    <div class="v3-filter-tabs" style="margin:0 0 9px"><button class="v3-chip-btn ${mf==='all'?'active':''}" data-v32="marketFilter32" data-f="all">全部 ${goods.length}</button><button class="v3-chip-btn ${mf==='own'?'active':''}" data-v32="marketFilter32" data-f="own">仅看持有</button></div>
    ${filtered.map(g=>{
      const buyP=S.tradeQuote(g.id,s.currentLoc,'buy'), sellP=S.tradeQuote(g.id,s.currentLoc,'sell');
      const st=s.market.goods[g.id];
      let bestR=null,bestV=0; V3.data.REGIONS_V3.forEach(r=>{const v=g.reg[r.id]||1;if(v>bestV){bestV=v;bestR=r;}});
      return `<div class="card v32-goods-card">
        <div class="v32-goods-top"><div><b>${escH(g.name)}</b><span class="v32-goods-prices">买 <strong>${buyP}</strong> · 卖 <strong>${sellP}</strong></span></div>${st?`<span class="v31-pill green">持 ${st.qty}</span>`:`<span class="tiny muted">未持有</span>`}</div>
        <div class="v32-goods-sub">高价地：${escH(bestR?bestR.name:'中原')}（约 ${(bestV*g.base).toFixed(0)} 石）${st?` · 均价 ${Math.round(st.cost/st.qty)}`:''}</div>
        <div class="v32-goods-btns">
          <button class="btn primary" data-v31="buyGoods" data-id="${g.id}" data-q="1">买 1</button>
          <button class="btn soft" data-v31="buyGoods" data-id="${g.id}" data-q="10">买 10</button>
          <button class="btn ink" data-v31="sellGoods" data-id="${g.id}" data-q="1" ${!st?'disabled':''}>卖 1</button>
          <button class="btn soft" data-v31="sellGoods" data-id="${g.id}" data-q="99999" ${!st?'disabled':''}>全卖</button>
        </div>
      </div>`;
    }).join('')||'<div class="v32-inline-empty"><span>当前筛选下暂无商货，点「全部」查看十二种行情。</span></div>'}
  </div>`;
}

/* ==================== 七、渲染函数桥接（简单/完整双模式） ==================== */
const _rc31=renderCult, _rtr31=renderTravel, _rf31=renderFate, _rcave31=renderCave, _rbag31=renderBag;
renderCult=function(){
  if(!state?.created)return _rc31();
  if((ui.cultView||'main')==='main'&&state.simpleMode32!==false)return renderCultMainSimple32();
  return swapSub32(_rc31(), cultSubtabs32());
};
window.renderCult=renderCult;
renderTravel=function(){
  if(!state?.created)return _rtr31();
  const v=ui.travelView||'map';
  if(v==='wonder')return renderCleanBoard32();
  if(v==='chronicle')return renderChronicleClean32();
  if(v==='rumor')return swapSub32(_rtr31(), travelHead32());
  let html=swapSub32(_rtr31(), travelHead32());
  if(v==='map'&&state.simpleMode32!==false){
    // 完整模式保留快捷带，简洁模式交给搜索/常用，不重复铺按钮
    html=html.replace(/<div class="v31-quick-strip">[\s\S]*?<\/div>/,'');
  }
  return html;
};
window.renderTravel=renderTravel;
renderFate=function(){
  if(!state?.created)return _rf31();
  if(ui.fateView==='market'&&state.simpleMode32!==false)return renderMarketClean32();
  return swapSub32(_rf31(), fateHead32());
};
window.renderFate=renderFate;
renderCave=function(){
  if(!state?.created)return _rcave31();
  return swapSub32(_rcave31(), caveHead32());
};
window.renderCave=renderCave;
renderBag=function(){
  if(!state?.created)return _rbag31();
  return renderBagClean32();
};
window.renderBag=renderBag;

/* ==================== 八、DOM 精修（折叠、合并、压缩；不删玩法、不改 #battleLog 节点） ==================== */
function foldNode32(node, label){
  if(!node||!node.parentNode||node.dataset.v32Folded)return;
  node.dataset.v32Folded='1';
  node.classList.add('v32-fold-target-hidden');
  if(!node.id)node.id='v32fd_'+(++foldSeq32);
  const b=document.createElement('button');
  b.type='button';b.className='btn soft block v32-fold-btn';
  b.style.cssText='min-height:44px;margin:6px 0 10px;font-size:12px;';
  b.setAttribute('data-v32','toggleFoldNode');b.setAttribute('data-target',node.id);
  b.textContent=label+' ▸';
  node.parentNode.insertBefore(b,node);
}
function clampPara32(el, cls){
  if(!el||el.dataset.v32Clamped)return;
  el.dataset.v32Clamped='1';
  el.classList.add(cls||'v32-clamp2');
  if(el.scrollHeight > el.clientHeight + 3){
    if(!el.id)el.id='v32p_'+(++foldSeq32);
    const b=document.createElement('button');
    b.type='button';b.className='v32-expand-btn no-tx';
    b.setAttribute('data-v32','expandPara');b.setAttribute('data-target',el.id);
    b.textContent='展开全文';
    el.parentNode.insertBefore(b,el.nextSibling);
  }
}
function enhanceMainDom32(){
  const main=document.getElementById('appMain');if(!main)return;
  document.body.classList.toggle('v32-simple',state?.simpleMode32!==false);
  // 3.2 起舆图不再铺「此地亦可」四连快捷带（搜索与常用栏已覆盖）
  main.querySelectorAll('.v31-quick-strip').forEach(el=>el.remove());
  if(!state?.created||state.simpleMode32===false)return;
  const tab=currentTab;
  if(tab==='cave'){
    const g=caveGroup32(caveTab||'alchemy');
    if(g!=='home')main.querySelectorAll('.cave-upgrades').forEach(el=>el.remove());
    const mp=main.querySelector('.v3-mat-pool');if(mp)mp.classList.add('v32-compact-matpool');
    main.querySelectorAll('.v31-pet-rename').forEach(rn=>{
      if(rn.closest('details'))return;
      const det=document.createElement('details');det.className='v32-details';det.style.margin='8px 0 4px';
      const sum=document.createElement('summary');sum.textContent='重命名这只灵宠';
      const body=document.createElement('div');body.className='v32-det-body';
      rn.parentNode.insertBefore(det,rn);body.appendChild(rn);det.appendChild(sum);det.appendChild(body);
    });
    const st=main.querySelector('#shopTechs');
    if(st&&st.parentNode){
      const nodes=[];let nx=st.nextSibling;while(nx){nodes.push(nx);nx=nx.nextSibling;}
      const det=document.createElement('details');det.className='v32-details';
      const sum=document.createElement('summary');sum.textContent='功法传承与坊市清单（点开选购）';
      const body=document.createElement('div');body.className='v32-det-body';
      st.parentNode.insertBefore(det,st.nextSibling);
      nodes.forEach(n=>body.appendChild(n));
      det.appendChild(sum);det.appendChild(body);st.remove();
      det.querySelector('summary').textContent='功法传承典籍（点开选购）';
    }
  }
  if(tab==='travel'&&(ui.travelView==='map'||!ui.travelView)){
    const locBox=main.querySelector('#currentLocDetail .v3-loc-actions');
    if(locBox&&locBox.children.length>2){
      const det=document.createElement('details');det.className='v32-more';
      const sum=document.createElement('summary');sum.textContent='更多此地行动（传闻搜寻 · 势力 · 酒馆 · 回府）';
      const inner=document.createElement('div');inner.className='v3-loc-actions';
      while(locBox.children.length>2)inner.appendChild(locBox.children[2]);
      locBox.parentNode.insertBefore(det,locBox.nextSibling);
      det.appendChild(sum);det.appendChild(inner);
    }
    const compact=state.mapCompact32!==false;
    main.querySelectorAll('.v3-loc-card').forEach(c=>c.classList.toggle('v32-compact-loc',compact));
    const heads=[...main.querySelectorAll('.section-head')];
    const mh=heads.find(h=>(h.textContent||'').includes('想去哪，点哪'));
    if(mh&&!mh.parentNode.querySelector('.v32-map-tool-line')){
      const bar=document.createElement('div');bar.className='v32-map-tool-line';
      bar.style.cssText='display:flex;justify-content:space-between;align-items:center;margin:-4px 0 8px;gap:6px;';
      const cnt=main.querySelectorAll('.v3-loc-card').length;
      bar.innerHTML=`<span class="tiny muted">${cnt} 处地点 · ${compact?'精简模式':'详细模式'}</span><button class="v32-mini-btn" data-v32="toggleMapCompact">${compact?'切为详细卡片':'切为精简卡片'}</button>`;
      mh.insertAdjacentElement('afterend',bar);
    }
  }
  if(tab==='travel'&&ui.travelView==='rumor'){
    main.querySelectorAll('.callout').forEach(c=>c.classList.add('v32-flavor-hide'));
    main.querySelectorAll('.v3-rumor-card').forEach(card=>{
      const act=card.querySelector('.v3-loc-actions');
      if(act&&act.children.length>2){
        const det=document.createElement('details');det.className='v32-more';
        const sum=document.createElement('summary');sum.textContent='更多：详情 / 舆图标记';
        const inner=document.createElement('div');inner.className='v3-loc-actions';
        while(act.children.length>2)inner.appendChild(act.children[2]);
        act.parentNode.insertBefore(det,act.nextSibling);det.appendChild(sum);det.appendChild(inner);
      }
    });
  }
  if(tab==='fate'&&(ui.fateView==='enc'||!ui.fateView)){
    main.querySelectorAll('.callout').forEach(c=>{if((c.textContent||'').includes('红尘际遇'))c.classList.add('v32-flavor-hide');});
    main.querySelectorAll('.event-body > p').forEach(p=>clampPara32(p,'v32-clamp2'));
  }
  main.querySelectorAll('.v31-desc').forEach(el=>clampPara32(el,'v32-clamp2'));
  main.querySelectorAll('.v3-rumor-card > p.small.muted').forEach(el=>clampPara32(el,'v32-clamp2'));
  main.querySelectorAll('.section-note').forEach(n=>{if(n.textContent.trim().length>12)n.style.display='none';});
}

/* 弹窗去套娃 + 战斗日志筛选（绝不重建 #battleLog 节点） */
let blogFilter32 = 'all';
function applyBlogFilter32(){
  const log=document.getElementById('battleLog');if(!log)return;
  for(const p of log.children){
    if(blogFilter32==='all')p.style.display='';
    else if(blogFilter32==='sys')p.style.display=(p.className==='sys'||p.className==='good')?'':'none';
    else p.style.display=(p.className==='sys')?'none':'';
  }
}
function enhanceModalDom32(){
  const sheet=document.querySelector('#modalRoot .modal-sheet');if(!sheet)return;
  if(!sheet.classList.contains('v32-clean-modal'))sheet.classList.add('v32-clean-modal');
  const log=sheet.querySelector('#battleLog');
  if(log&&!sheet.querySelector('.v32-blog-bar')){
    const bar=document.createElement('div');bar.className='v32-blog-bar no-tx';
    bar.innerHTML=`<button type="button" class="${blogFilter32==='all'?'active':''}" data-v32="blogFilter" data-f="all">全部记录</button><button type="button" class="${blogFilter32==='sys'?'active':''}" data-v32="blogFilter" data-f="sys">系统与收获</button><button type="button" class="${blogFilter32==='dmg'?'active':''}" data-v32="blogFilter" data-f="dmg">只看交锋</button>`;
    log.parentNode.insertBefore(bar,log);
    applyBlogFilter32();
  } else if(log) applyBlogFilter32();
}

/* ==================== 九、功能总目录弹窗（搜索 + 星标常用 + 高频推荐） ==================== */
function hubResultsHtml32(q){
  mergeV32Fields(state);
  const list=searchFeatures32(q);
  const pins=state.pinnedFeatures32.map(findFeature32).filter(Boolean);
  const freq=frequentFeatures32(4).filter(f=>!pins.some(p=>p.id===f.id));
  const row=f=>{const inPins=state.pinnedFeatures32.includes(f.id);return `<div class="v32-hub-row"><span class="v32-hub-glyph">${escH(f.glyph)}</span><button class="v32-hub-go" data-v32="runFeature" data-id="${f.id}"><b>${escH(f.name)}</b><small>${escH(f.group)} · ${escH(f.sub)}</small></button><button class="v32-star-btn ${inPins?'on':''}" data-v32="pinFeature" data-id="${f.id}" aria-label="${inPins?'取消常用':'设为常用'}">${inPins?'★':'☆'}</button></div>`;};
  if(q&&String(q).trim()){
    const suggestions=['灵宠','炼丹','画符','跑商','地图','轮回'].map(k=>`<button type="button" class="v32-hub-chip" data-v32="hubSearchKw" data-k="${k}">${k}</button>`).join('');
    return `<div class="v32-hub-sec-lbl">搜索结果（${list.length}）</div>`+(list.length?list.map(row).join(''):`<div class="v32-inline-empty" style="display:flex;flex-direction:column;gap:10px;align-items:flex-start"><span>没找到「${escH(q)}」，试试这些关键词：</span><div class="v32-hub-chip-row">${suggestions}</div></div>`);
  }
  return `<div class="v32-hub-sec-lbl">★ 我的常用（${pins.length}/4 · 点 ☆ 自由增减）</div><div style="margin-bottom:4px">${pins.map(row).join('')}</div>`+
    (freq.length?`<div class="v32-hub-sec-lbl">最近高频使用</div><div class="v32-hub-chip-row" style="margin-bottom:4px">${freq.map(f=>`<button class="v32-hub-chip" data-v32="runFeature" data-id="${f.id}">${escH(f.glyph)} ${escH(f.name)}</button>`).join('')}</div>`:'')+
    `<div class="v32-hub-sec-lbl">全部功能（${list.length}）</div>`+list.map(row).join('');
}
function openFeatureHub32(initialQ){
  if(!state||!state.created){toast('请先择定出身踏入仙途，再使用功能总目录');return;}
  const html=`<div class="modal-head v31-mhead"><div><h2>找功能 · 一搜直达</h2><div class="v31-msub">支持空格多词 · 拼音简写 · 星标置顶常用</div></div><button class="icon-btn v31-modal-x" data-close="1" aria-label="关闭">✕</button></div>
  <div class="modal-body v31-mbody">
    <input id="v32HubSearch" class="v32-hub-search" type="search" placeholder="输入功能名：跑商 / 画符 / 灵宠 / 轮回…" value="${escH(initialQ||'')}" aria-label="搜索全部功能" autocomplete="off">
    <div id="v32HubResults">${hubResultsHtml32(initialQ||'')}</div>
    <button class="btn soft block" style="margin-top:10px;min-height:44px" data-v32="resetLayout32">一键恢复默认清爽布局</button>
  </div>
  <div class="v31-mfoot"><button class="btn primary" data-close="1">收起目录</button></div>`;
  openModal(html,true);
  setTimeout(()=>{const i=document.getElementById('v32HubSearch');if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length);}catch(_){}}},40);
}
function refreshHubResults32(){
  const i=document.getElementById('v32HubSearch'), box=document.getElementById('v32HubResults');
  if(box)box.innerHTML=hubResultsHtml32(i?i.value:'');
}
function resetLayout32(){
  if(!state)return false;
  state.simpleMode32=true;state.lightToast32=true;state.freeCardCollapsed=true;state.mapCompact32=true;
  state.pinnedFeatures32=DEFAULT_PINS32.slice();state.featureUse32={};state.lastUsed32=[];
  bagFilter='all';ui.cultView='main';ui.travelView='map';ui.fateView='enc';caveTab='alchemy';
  saveState();
  if(document.getElementById('v32HubSearch'))openFeatureHub32('');
  else if(document.getElementById('modalRoot')?.querySelector('.modal-sheet'))openSettings();
  renderGame();toast('已恢复默认清爽布局');
  return true;
}

/* 轻量结果免弹窗（方向 7） */
const LIGHT_TITLES32 = new Set(['山居闲情 · 岁月清欢','播种入土','尚未成熟','灵植丰收','灵植嫁接']);
function tryLightResult32(title,txt){
  if(!state||state.simpleMode32===false||state.lightToast32===false)return false;
  if(!LIGHT_TITLES32.has(title))return false;
  const clean=String(txt||'').replace(/\s+/g,' ').trim();
  toast(String(title).split(' ')[0].slice(0,6)+'：'+(clean.length>32?clean.slice(0,32)+'…':clean));
  try{saveState();renderHeader();renderGame();}catch(_){}
  return true;
}

/* ==================== 十、包装全局框架函数与开关整合 ==================== */
const _renderGame32 = renderGame;
renderGame = function(){
  mergeV32Fields(state);
  const r=_renderGame32();
  try{enhanceMainDom32();}catch(_){}
  return r;
};
window.renderGame=renderGame;

const _renderHeader32 = renderHeader;
renderHeader = function(){
  const r=_renderHeader32();
  try{
    const sb=document.getElementById('soundBtn');
    if(sb){
      let b=document.getElementById('simpleModeBtn');
      if(!b){
        b=document.createElement('button');b.type='button';b.id='simpleModeBtn';b.className='icon-btn v32-simple-toggle';
        b.setAttribute('data-v32','toggleSimpleMode');b.title='切换简洁/完整界面';b.setAttribute('aria-label','切换简洁或完整界面');
        sb.parentNode.insertBefore(b,sb);
      }
      const simple=!state||state.simpleMode32!==false;
      b.textContent=simple?'简':'繁';b.classList.toggle('off',!simple);
    }
  }catch(_){}
  return r;
};
window.renderHeader=renderHeader;

const _openModal32 = openModal;
openModal = function(html,center){
  const r=_openModal32(html,center);
  try{enhanceModalDom32();}catch(_){}
  return r;
};
window.openModal=openModal;

const _syncBattle32 = syncBattleDOM;
syncBattleDOM = function(){
  const r=_syncBattle32();
  try{applyBlogFilter32();}catch(_){}
  return r;
};
window.syncBattleDOM=syncBattleDOM;

const _openSettings32 = openSettings;
openSettings = function(){
  const r=_openSettings32();
  try{
    const mb=document.querySelector('#modalRoot .modal-body');
    if(mb&&!mb.querySelector('.v32-set-box')){
      const box=document.createElement('div');box.className='v32-set-box';
      box.innerHTML=`<div style="font-weight:700;font-size:13px;color:var(--v31-cinnabar);margin-bottom:4px">界面减负 · 3.2 归真</div>
        <div class="toggle-row"><div><b>简洁模式（默认收纳次要面板）</b><div class="tiny muted">关掉即恢复完整卡片与全部说明</div></div><button class="switch" id="simpleModeSwitch32" aria-pressed="${state.simpleMode32!==false}" data-v32="toggleSimpleMode"></button></div>
        <div class="toggle-row"><div><b>轻量操作免弹窗</b><div class="tiny muted">煮茶、播种、收获等只弹顶部短提示</div></div><button class="switch" id="lightToastSwitch32" aria-pressed="${state.lightToast32!==false}" data-v32="toggleLightToast32"></button></div>
        <button class="btn soft block" style="min-height:44px;margin-top:6px" data-v32="resetLayout32">恢复默认清爽布局</button>`;
      const anchor=mb.querySelector('#v31HighlightSwitch')?.closest('.toggle-row')||mb.firstElementChild;
      if(anchor&&anchor.nextSibling)anchor.parentNode.insertBefore(box,anchor.nextSibling);else mb.appendChild(box);
    }
    const h2=document.querySelector('#modalRoot .modal-head h2');
    if(h2&&(h2.textContent||'').includes('设置与存档'))h2.textContent='设置与存档 · 3.2 归真减负';
  }catch(_){}
  return r;
};
window.openSettings=openSettings;if(typeof V3!=='undefined')V3.openSettings=openSettings;

// 功能目录替换旧十宫格总览（openV31Hub 与 data-v31="openHub" 都走清爽搜索目录）
window.openV31Hub = openFeatureHub32;
V3.openV31Hub = openFeatureHub32;
document.addEventListener('click',e=>{
  const oldBtn=e.target&&e.target.closest?e.target.closest('[data-v31="openHub"]'):null;
  if(oldBtn){e.preventDefault();e.stopImmediatePropagation();openFeatureHub32('');}
},true);
document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-v32="hubSearchKw"]'):null;
  if(b){const i=document.getElementById('v32HubSearch');if(i){i.value=b.dataset.k;refreshHubResults32();i.focus();}}
});

/* ==================== 十一、点击与输入统一代理（data-v32 命名空间） ==================== */
document.addEventListener('click',e=>{
  if(!e.target||!e.target.closest)return;
  const b=e.target.closest('[data-v32]');if(!b||b.disabled)return;
  const a=b.dataset.v32, d=b.dataset;
  switch(a){
    case 'openHub32': openFeatureHub32(''); return;
    case 'runFeature': runFeature32(d.id); return;
    case 'pinFeature': togglePin32(d.id); return;
    case 'resetLayout32': resetLayout32(); return;
    case 'toggleSimpleMode':{
      mergeV32Fields(state); state.simpleMode32=!state.simpleMode32;
      saveState();
      if(document.getElementById('simpleModeSwitch32'))openSettings();
      renderGame();
      toast(state.simpleMode32?'已开启简洁模式：次要面板已收纳':'已切回完整模式：全部卡片与说明展开');
      return;
    }
    case 'toggleLightToast32':{
      mergeV32Fields(state); state.lightToast32=!state.lightToast32;saveState();
      if(document.getElementById('lightToastSwitch32'))openSettings();
      toast(state.lightToast32?'轻量操作改为顶部短提示':'轻量操作恢复弹窗确认');
      return;
    }
    case 'toggleFoldNode':{
      const t=document.getElementById(d.target);if(!t)return;
      const hid=t.classList.toggle('v32-fold-target-hidden');
      b.textContent=String(b.dataset.label||'展开').replace(/ ▸$/,'')+(hid?' ▸':' ▾');
      return;
    }
    case 'expandPara':{
      const t=document.getElementById(d.target);if(!t)return;
      const clamped=t.classList.toggle('v32-clamp2');
      b.textContent=clamped?'展开全文':'收起';
      return;
    }
    case 'toggleMapCompact': state.mapCompact32=!(state.mapCompact32!==false);saveState();renderGame();return;
    case 'bagTreasureTab': bagFilter='treasure32';renderGame();return;
    case 'goCaveSub': currentTab='cave';caveTab=d.sub||'alchemy';renderGame();return;
    case 'marketFilter32': ui.marketFilter32=d.f||'all';renderGame();return;
    case 'blogFilter':{
      blogFilter32=d.f||'all';
      document.querySelectorAll('.v32-blog-bar button').forEach(x=>x.classList.toggle('active',x.dataset.f===blogFilter32));
      applyBlogFilter32();return;
    }
  }
});
document.addEventListener('input',e=>{
  if(e.target&&e.target.id==='v32HubSearch')refreshHubResults32();
});
// 点星标按钮时不触发整行跳转（两者本就分离在不同 button，双保险）
document.addEventListener('keydown',e=>{
  if(e.target&&e.target.id==='v32HubSearch'&&e.key==='Enter'){
    e.preventDefault();const first=document.querySelector('#v32HubResults .v32-hub-go');if(first)first.click();
  }
});

/* 暴露 V3.v32 API */
V3.v32 = {
  FEATURE_INDEX_32, DEFAULT_PINS32, mergeV32Fields, searchFeatures32, runFeature32, togglePin32,
  frequentFeatures32, recordFeatureUse32, resetLayout32, tryLightResult32, tryLightResult: tryLightResult32,
  aggregateChronicle32, foldNode32, openFeatureHub32, gotoTreasureBag32,
  setBlogFilter:(f)=>{blogFilter32=f||'all';applyBlogFilter32();},
  getBlogFilter:()=>blogFilter32
};
window.openFeatureHub32=openFeatureHub32;

/* 启动桥接：合并默认字段并刷新界面 */
try{
  if(state){mergeV32Fields(state);renderHeader();renderGame();}
}catch(e){if(window.__V32_DEBUG)console.warn(e);}
})();

