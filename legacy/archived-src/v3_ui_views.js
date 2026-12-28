/* V3 模块六：米纸水墨界面渲染与所有非强制弹窗 */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = V3.data, U = V3.util;
const _v2RenderCult = renderCult, _v2RenderFate = renderFate, _v2RenderBag = renderBag;
const _v2RenderAlchemy = renderAlchemy, _v2RenderFarm = renderFarm, _v2RenderShop = renderShop, _v2RenderSect = renderSect;

const ui=V3.uiState={cultView:'main',travelView:'map',fateView:'enc',mapRegion:'all',mapMode:'cards',rumorFilter:'all',rumorLocFilter:null,peopleFilter:'bond',chronFilter:'all',craftMode:'pill',craftSlots:[],craftName:'',equipSlot:'weapon',highlightLoc:null};

function stripPage(html){const s=html.indexOf('>'),e=html.lastIndexOf('</div>');return s>=0&&e>s?html.slice(s+1,e):html;}
function facName(fid){if(!fid||fid==='none')return '无门派羁绊';return D.FACTIONS_V3.find(f=>f.id===fid)?.name||fid;}
function dangerChip(d){return `<span class="v3-tag ${d>=7?'red':d>=4?'gold':'green'}">凶险 ${d}/10</span>`;}
function relChipClass(rel){return /仇敌|已故|怀怨/.test(rel)?'red':/道侣|知己|好友|弟子/.test(rel)?'green':'';}
function fmtK(n){return Math.abs(n)>=10000?(n/10000).toFixed(1)+'万':String(Math.round(n));}

function cultSubtabs(){return `<div class="subtabs" style="grid-template-columns:1fr 1fr"><button class="${ui.cultView==='main'?'active':''}" data-v3="cultSub" data-v="main">修行吐纳</button><button class="${ui.cultView==='heart'?'active':''}" data-v3="cultSub" data-v="heart">道心与人生</button></div>`;}
function travelSubtabs(){return `<div class="subtabs" style="grid-template-columns:repeat(3,1fr)"><button class="${ui.travelView==='map'?'active':''}" data-v3="travelSub" data-v="map">山河舆图</button><button class="${ui.travelView==='rumor'?'active':''}" data-v3="travelSub" data-v="rumor">传闻簿</button><button class="${ui.travelView==='chronicle'?'active':''}" data-v3="travelSub" data-v="chronicle">江湖纪事</button></div>`;}
function fateSubtabs(){return `<div class="subtabs four"><button class="${ui.fateView==='enc'?'active':''}" data-v3="fateSub" data-v="enc">江湖际遇</button><button class="${ui.fateView==='people'?'active':''}" data-v3="fateSub" data-v="people">人物名册</button><button class="${ui.fateView==='identity'?'active':''}" data-v3="fateSub" data-v="identity">自由身份</button><button class="${ui.fateView==='rep'?'active':''}" data-v3="fateSub" data-v="rep">名望势力</button></div>`;}

function renderFreePathCard(){
  const loc=V3.getLoc(state.currentLoc),reg=V3.getRegion(loc.region),st=stats();
  const tracked=V3.getTrackedRumors(),wish=state.lifeWish||'';
  const age=Math.floor(state.ageMonths/12),life=V3.getLifespanYears(state);
  return `<section class="v3-free-card" id="freePathCard" aria-label="行止由心">
    <div class="v3-free-head"><div class="v3-free-title"><span class="v3-mini-seal">心</span>行止由心</div><button class="v3-link-btn" data-v3="toggleFreeCard" aria-expanded="${!state.freeCardCollapsed}">${state.freeCardCollapsed?'展开 ▸':'收起 ▾'}</button></div>
    ${state.freeCardCollapsed?`<div class="tiny muted" style="margin-top:4px">身在${esc(loc.name)} · ${esc(V3.worldDateLabel(state.worldMonths))} · 天地不催，去留随意</div>`:`
    <div class="v3-meta-grid">
      <div class="v3-meta-item"><span>当前所在地</span><b>${esc(loc.name)} · ${esc(reg.name)}</b></div>
      <div class="v3-meta-item"><span>世界时序 / 寿元</span><b>${esc(V3.worldDateLabel(state.worldMonths))}<br><span style="display:inline;font-size:11px;color:var(--color-text)">${age} 岁 / 寿 ${life} 岁</span></b></div>
      <div class="v3-meta-item"><span>身体状态</span><b>气血 ${Math.round(state.hp/st.maxHp*100)}% · 精力 ${Math.round(state.energy)}<br><span style="display:inline;font-size:11px;color:var(--color-muted)">魔息暴露 ${state.standing.demonExposure}${state.talismanBuffs?.turns>0?' · 符箓护体':''}</span></b></div>
      <div class="v3-meta-item"><span>心魔与因果</span><b>心魔 ${state.heartDemon} · 道心「${esc(state.daoHeart.type)}」<br><span style="display:inline;font-size:11px;color:var(--color-muted)">善缘 ${state.karma.good} · 业障 ${state.karma.demon}</span></b></div>
    </div>
    ${tracked.length?`<div style="margin-top:8px"><div class="tiny muted" style="margin-bottom:3px">正在留意的传闻（仅作线索，不催你去）</div>${tracked.slice(0,2).map(r=>`<div class="v3-kv" style="padding:4px 0"><b style="font-weight:500;font-size:12px">「${esc(r.title)}」<span class="tiny muted"> · ${esc(V3.getLoc(r.locId).name)}</span></b><button class="v3-link-btn" style="min-height:44px;padding:0 8px" data-v3="untrackRumor" data-id="${esc(r.id)}" aria-label="取消追踪">✕</button></div>`).join('')}${tracked.length>2?`<div class="tiny muted">另有 ${tracked.length-2} 条在传闻簿中</div>`:''}</div>`:`<div class="tiny muted" style="margin-top:7px">未追踪传闻 · 天下风闻起落自随你耳朵与脚步。</div>`}
    <div class="v3-wish-row"><input class="text-input" id="lifeWishInput" maxlength="60" value="${esc(wish)}" placeholder="此生心愿/备忘，如：炼成九转金丹" aria-label="此生心愿备忘"><button class="btn sm soft" data-v3="saveWish">记下</button></div>
    <div class="tiny muted" style="font-size:10.5px">心愿只是纸上一句备忘，没有完成条件，也没有奖励催促。</div>
    <button class="btn soft block" style="margin-top:8px" data-v3="openRetreat">随心闭关 · 自定一段岁月沉潜</button>
    <div class="v3-quick-links"><button class="btn soft" data-v3="goView" data-tab="travel" data-sub="map">山河舆图</button><button class="btn soft" data-v3="goView" data-tab="travel" data-sub="rumor">传闻玉简</button><button class="btn soft" data-v3="goView" data-tab="fate" data-sub="identity">身份履历</button></div>`}
  </section>`;
}

function renderHeartLifeView(){
  const deeds=(state.lifeDeeds||[]).slice(0,12),trial=V3.buildInnerDemonTrial(state),age=Math.floor(state.ageMonths/12),life=V3.getLifespanYears(state);
  return `<div class="tab-page">${cultSubtabs()}${renderFreePathCard()}
    <div class="section-head"><h2 class="section-title">道心与心魔</h2><span class="section-note">心魔值 ${state.heartDemon}/100</span></div>
    <section class="card brackets">
      <div class="item-name">当前道心：${esc(state.daoHeart.type)}</div><p class="small muted" style="margin-top:4px">${esc(D.DAO_HEARTS_V3[state.daoHeart.type]?.desc||'尚未立定专属道心，渡劫时的心魔抉择会把你推向不同的道途。')}</p>
      <div class="tiny muted" style="margin-top:8px">大境心魔预演（会引用你真实的人生印记）：</div>
      <div class="v3-risk-banner" style="font-size:11.5px">${esc(trial.deedsUsed.length?trial.deedsUsed.map(d=>d.text).join('；'):'平生无血债旧怨，雷镜自照本心')}</div>
      <div class="tiny muted">立愿观心（可随时静坐澄心，非任务）：</div>
      <div class="v3-grid-2" style="margin-top:6px">${Object.entries(D.DAO_HEARTS_V3).map(([k,v])=>`<button class="btn sm ${state.daoHeart.type===k?'primary':'soft'}" data-v3="setHeart" data-type="${k}" title="${esc(v.desc)}">${k}</button>`).join('')}</div>
    </section>
    <div class="section-head"><h2 class="section-title">此生人生印记</h2><span class="section-note">道侣 ${state.partners.length} · 弟子 ${state.disciples.length}</span></div>
    ${deeds.length?`<div class="v3-timeline">${deeds.map(d=>`<div class="v3-timeline-item"><time>天元 ${d.year} 年 · 印记</time>${esc(d.text)}</div>`).join('')}</div>`:'<div class="empty-state small">你才刚刚提笔，这一世还没有刻骨铭心的印记。</div>'}
    <div class="section-head"><h2 class="section-title">人生归宿（皆可自选）</h2><span class="section-note">寿元 ${age}/${life} 岁</span></div>
    <div class="card brackets" style="margin-bottom:10px"><p class="small muted">六结局并非必须抵达的终点。当你的人生状态自然圆满时，可以「以此人生证果」，也可以微微一笑继续留在世间。</p>
      <div class="v3-grid-2"><button class="btn soft" data-v3="openEndings">人生证果（${state.endings.length}/6）</button><button class="btn soft" data-v3="openImmortalView">仙界与法则</button></div>
      <div class="v3-grid-2" style="margin-top:8px"><button class="btn ink" data-v3="openReinc">转世轮回</button><button class="btn soft" data-v3="openSuccession">传承续玩</button></div>
    </div>
  </div>`;
}

renderCult=function(){
  if(!state.created)return _v2RenderCult();
  if(ui.cultView==='heart')return renderHeartLifeView();
  const html=_v2RenderCult();
  const ids=(state.identities&&Object.keys(state.identities))||[];
  const chips=ids.length?`<div class="v3-chip-row" style="margin:-4px 0 10px"><span class="tiny muted">身份：</span>${ids.map(id=>{const d=V3.getIdentityDef(id);return d?`<button class="v3-chip-btn" style="min-height:36px;padding:4px 10px" data-v3="goView" data-tab="fate" data-sub="identity">${d.name}·${state.identities[id].level}</button>`:'';}).join('')}</div>`:'';
  return html.replace('<div class="tab-page">','<div class="tab-page">'+cultSubtabs()+renderFreePathCard()+chips);
};

renderQuestCard=function(){return '';};
currentQuest=function(){return null;};
claimQuest=function(){toast('此世不设按序主线；天下遗闻与机缘皆可自由探访');return false;};
goQuest=function(){currentTab='travel';ui.travelView='map';closeModal();renderGame();};
openStoryModal=function(){currentTab='travel';ui.travelView='rumor';closeModal();renderGame();};

function renderAtlasSvg(){
  const locs=D.LOCATIONS_V3,byReg={};D.REGIONS_V3.forEach(r=>byReg[r.id]=r.tone);
  return `<svg class="v3-map-atlas" viewBox="0 0 400 250" role="img" aria-label="山河方位简图（下方同步提供可点列表）">
    <path d="M15 130Q70 40 160 75T290 50Q360 90 388 170T240 230T40 210Z" fill="#dfe5d8" opacity=".5"/>
    <path d="M5 118Q140 95 230 125T398 118" fill="none" stroke="#8fb3bd" stroke-width="5" opacity=".45"/>
    <text x="18" y="20" font-size="10" fill="#6c655b">山川方位示意 · 点击圆点查看/前往，亦可直接用下方列表</text>
    ${locs.map(l=>`<g class="v3-dot" data-v3="atlasPick" data-id="${l.id}" data-loc="${l.id}"><circle cx="${l.x*4}" cy="${l.y*2.5}" r="10" fill="transparent"/><circle cx="${l.x*4}" cy="${l.y*2.5}" r="${state.currentLoc===l.id?6.5:4.5}" fill="${state.currentLoc===l.id?'#aa3b2b':(byReg[l.region]||'#365347')}" stroke="#fff8ec" stroke-width="1.5"/><text x="${l.x*4}" y="${l.y*2.5+14}" font-size="8.5" text-anchor="middle" fill="#2c2924">${esc(l.name.slice(0,4))}</text></g>`).join('')}
  </svg>`;
}

function renderMapView(){
  const cur=V3.getLoc(state.currentLoc),reg=V3.getRegion(cur.region),st=stats();
  const filtered=D.LOCATIONS_V3.filter(l=>ui.mapRegion==='all'||l.region===ui.mapRegion).sort((a,b)=>a.id===cur.id?-1:b.id===cur.id?1:a.danger-b.danger);
  const localLegends=V3.getWorldLegends().filter(l=>l.locId===cur.id),todoL=localLegends.filter(l=>!state.worldLegendsDone.includes(l.id));
  const nearNpcs=state.npcs.filter(n=>n.alive&&n.location===cur.id).slice(0,6);
  const tracked=ui.highlightLoc?V3.getTrackedRumors().filter(r=>r.locId===ui.highlightLoc):[];
  return `${travelSubtabs()}
    <div class="section-head"><h2 class="section-title">山河舆图 · 行去自由</h2><span class="section-note">无关卡锁 · 风险自负</span></div>
    <section class="card brackets" id="currentLocDetail" style="padding:12px">
      <div class="v3-loc-head"><div><div class="eyebrow">${esc(reg.name)} · 脚下之地</div><div class="v3-loc-name">${esc(cur.name)}</div></div><div>${dangerChip(cur.danger)}<span class="v3-tag">势力：${esc(facName(cur.faction))}</span></div></div>
      <p class="small muted" style="margin-top:5px">${esc(cur.desc)}</p>
      <div style="margin:6px 0">${cur.terrain==='miasma'?'<span class="v3-tag gold">瘴气地形</span>':''}${cur.terrain==='sea'?'<span class="v3-tag">海路可达</span>':''}${cur.features?.includes('tavern')?'<span class="v3-tag green">酒馆茶摊可听消息</span>':''}<span class="v3-tag">灵气浓度 ×${Number(state.rules.qiDensity).toFixed(1)}</span></div>
      <div class="v3-loc-actions">
        <button class="btn primary" data-v3="localExplore">就地历练 · 10精力</button>
        <button class="btn soft" data-v3="openRetreat">到此闭关</button>
        <button class="btn soft" data-v3="searchLocalRumor">搜寻传闻</button>
        <button class="btn soft" data-v3="visitFaction" data-fid="${esc(cur.faction)}">拜访势力</button>
        <button class="btn soft" data-v3="tavernRumor">酒楼听说 · 5石</button>
        <button class="btn soft" data-v3="jadeRumor">传讯玉简 · 8石</button>
        <button class="btn soft wide" data-v3="goHomeCave">回洞府（归隐处理灵田丹房）</button>
      </div>
      ${todoL.length?`<div class="v3-legend-card"><div class="tiny" style="font-weight:700;color:var(--color-accent)">此地流传的遗闻（非主线，可探可不探）</div>${todoL.map(l=>`<div class="v3-kv" style="margin-top:4px"><span style="color:var(--color-text);text-align:left;max-width:72%">${esc(l.title)}</span><button class="btn sm soft" data-v3="openLegend" data-id="${l.id}">探访线索</button></div>`).join('')}</div>`:`<div class="tiny muted" style="margin-top:8px">此地旧闻 ${localLegends.length?`已历 ${localLegends.length} 段`:'如过眼云烟'}，不欠谁一个交代。</div>`}
      <div style="margin-top:9px"><div class="tiny muted">此地现身的江湖人物（点名字可结交或结怨）：</div><div class="v3-chip-row" style="margin:4px 0 0">${nearNpcs.length?nearNpcs.map(n=>`<button class="v3-chip-btn" data-v3="openNpc" data-id="${n.id}">${esc(n.name)}·${V3.relationLabel(n)}</button>`).join(''):'<span class="tiny muted">行人匆匆，暂无知名人物驻留；也可点「就地历练」偶遇。</span>'}<button class="v3-chip-btn" data-v3="meetLocalNpc">寻一位当地人聊聊</button></div></div>
    </section>
    <div class="section-head" style="margin-top:12px"><h2 class="section-title">想去哪，点哪</h2><button class="v3-link-btn" data-v3="mapMode" data-m="${ui.mapMode==='atlas'?'cards':'atlas'}">${ui.mapMode==='atlas'?'收起示意简图':'看山河简图'}</button></div>
    <div class="v3-filter-tabs" role="tablist" aria-label="地域筛选"><button class="v3-chip-btn ${ui.mapRegion==='all'?'active':''}" data-v3="mapRegion" data-r="all">全部地域</button>${D.REGIONS_V3.map(r=>`<button class="v3-chip-btn ${ui.mapRegion===r.id?'active':''}" data-v3="mapRegion" data-r="${r.id}">${esc(r.name)}</button>`).join('')}</div>
    ${ui.mapMode==='atlas'?renderAtlasSvg():''}
    <div class="tiny muted" style="margin-bottom:8px">共 ${filtered.length} 处地点 · 凶险度只作风险警告，不设境界硬锁；路途时间与游戏内年月同步推进。</div>
    <div class="row-list" style="display:block">${filtered.map(l=>{
      const r=V3.routeInfo(state.currentLoc,l.id),isCur=l.id===cur.id;
      const hereR=V3.getTrackedRumors().filter(x=>x.locId===l.id).length;
      return `<article class="v3-loc-card ${isCur?'current':''} ${ui.highlightLoc===l.id?'selected':''}" id="v3loc_${l.id}" data-loc-card="${l.id}">
        <div class="v3-loc-head"><div class="v3-loc-name">${esc(l.name)}</div><div style="text-align:right">${dangerChip(l.danger)}<span class="v3-tag">${esc(V3.getRegion(l.region).name)}</span></div></div>
        <p class="tiny muted" style="margin-top:4px">${esc(l.desc)}</p>
        <div class="v3-chip-row" style="margin:6px 0 0"><span class="v3-tag gold">路途约 ${r.months} 个月</span>${r.warnings.length?`<span class="v3-tag red">${r.warnings.length} 项风险提醒</span>`:'<span class="v3-tag green">行程相对平顺</span>'}${hereR?`<span class="v3-tag red">追踪线索在此地</span>`:''}</div>
        <div class="v3-loc-actions"><button class="btn ${isCur?'soft':'primary'}" data-v3="travel" data-id="${l.id}">${isCur?'已在当地（点按提示）':'前往此地'}</button><button class="btn soft" data-v3="locRumors" data-id="${l.id}">看此地传闻</button></div>
      </article>`;
    }).join('')}</div>`;
}

function rumorStatusText(r){
  if(r.status==='expired')return `已过期（${r.expireReason||'时限已过'}）`;
  if(r.status==='claimed')return `被${r.claimedBy||'他人'}捷足先登`;
  if(r.status==='resolved')return '你已将这段因缘了结';
  return `剩余有效期 ${V3.formatMonths(Math.max(1,r.expireAt-state.worldMonths))}`;
}
function renderRumorView(){
  let list=state.rumors.slice();
  if(ui.rumorFilter==='tracked')list=list.filter(r=>r.status==='active'&&r.tracked);
  else if(ui.rumorFilter==='loc'&&ui.rumorLocFilter)list=list.filter(r=>r.locId===ui.rumorLocFilter);
  else if(ui.rumorFilter==='ended')list=list.filter(r=>r.status!=='active');
  else list=list.filter(r=>r.status==='active');
  list.sort((a,b)=>(b.status==='active')-(a.status==='active')||b.bornAt-a.bornAt);
  return `${travelSubtabs()}
    <div class="section-head"><h2 class="section-title">天下传闻簿</h2><span class="section-note">追踪 ${V3.getTrackedRumors().length}/3 · 会过期</span></div>
    <div class="callout">传闻来自酒楼茶摊、行路偶遇、修士闲谈与传讯玉简。追踪后只会在「行止由心」和地图节点上多一行线索，<b>绝不会强迫你前往</b>；不去的话，传闻可能过期，也可能被别人捷足先登。</div>
    <div class="v3-grid-2"><button class="btn soft" data-v3="tavernRumor">酒楼听说（灵石 5）</button><button class="btn soft" data-v3="jadeRumor">传讯玉简（灵石 8）</button></div>
    <div class="v3-filter-tabs" style="margin-top:10px"><button class="v3-chip-btn ${ui.rumorFilter==='all'?'active':''}" data-v3="rumorFilter" data-f="all">进行中</button><button class="v3-chip-btn ${ui.rumorFilter==='tracked'?'active':''}" data-v3="rumorFilter" data-f="tracked">追踪中</button>${ui.rumorFilter==='loc'?`<button class="v3-chip-btn active" data-v3="rumorFilter" data-f="all">${esc(V3.getLoc(ui.rumorLocFilter)?.name||'本地')} ✕</button>`:''}<button class="v3-chip-btn ${ui.rumorFilter==='ended'?'active':''}" data-v3="rumorFilter" data-f="ended">已落幕（含被抢先）</button></div>
    ${list.length?list.map(r=>{const loc=V3.getLoc(r.locId);return `<article class="v3-rumor-card ${r.tracked&&r.status==='active'?'tracked':''}" data-rumor-id="${esc(r.id)}">
      <div class="v3-loc-head"><b class="serif" style="font-size:16px">${esc(r.title)}</b><span class="v3-tag ${r.danger>=7?'red':'gold'}">险 ${r.danger}</span></div>
      <div style="margin:5px 0"><span class="v3-tag green">${esc(V3.getRegion(loc.region).name)}·${esc(loc.name)}</span><span class="v3-tag">${esc(r.credibility)}（${r.credScore}%）</span><span class="v3-tag">${esc(r.source)}</span></div>
      <p class="small muted">${esc(r.text)}</p>
      <div class="tiny ${r.status==='active'?'accent-text':'muted'}" style="margin:5px 0">${esc(rumorStatusText(r))}</div>
      ${r.status==='active'?`<div class="v3-loc-actions"><button class="btn ${r.tracked?'primary':'soft'}" data-v3="trackRumor" data-id="${esc(r.id)}">${r.tracked?'取消追踪':'追踪线索'}</button><button class="btn soft" data-v3="openRumor" data-id="${esc(r.id)}">查看详情</button><button class="btn soft" data-v3="markRumorMap" data-id="${esc(r.id)}">在舆图标记</button><button class="btn soft" data-v3="travel" data-id="${loc.id}">前往当地</button></div>`:''}
    </article>`;}).join(''):'<div class="empty-state small">这一页暂时空着。可去酒楼坐坐、点亮传讯玉简，或启程去远方撞一撞风闻。</div>'}`;
}

function renderChronicleView(){
  const fs=D.FACTIONS_V3.map(f=>({...f,...state.worldFactions[f.id]}));
  const list=state.chronicle.filter(c=>ui.chronFilter==='all'||(ui.chronFilter==='player'?c.player:!c.player));
  return `${travelSubtabs()}
    <div class="section-head"><h2 class="section-title">江湖纪事 · 天下邸报</h2><span class="section-note">${esc(V3.worldDateLabel(state.worldMonths))}</span></div>
    <section class="card brackets" style="padding:12px"><div class="eyebrow">天下大势总评</div><h3 style="font-size:18px;margin:3px 0">${esc(state.worldTrend.summary)}</h3>
      <p class="tiny muted">灵气大潮：${state.lingchaoUntil>state.worldMonths?'正逢灵潮（修炼加成中）':'平稳'} · 魔灾阴云：${state.mozaiUntil>state.worldMonths?'未散':'暂歇'} · 王朝边境：${state.dynastyWar?'<b style="color:var(--color-danger)">战事进行中</b>':'休战互市'}</p>
      <div class="v3-grid-2" style="margin-top:8px">${fs.map(f=>`<div class="v3-meta-item"><span>${esc(f.name)} · ${esc(f.type)}</span><b>气运 ${f.power}${f.trend?`（${f.trend>0?'↗':'↘'}${Math.abs(f.trend)}）`:''}</b><div class="progress-track" style="margin-top:4px;height:5px"><div class="progress-fill" style="width:${Math.min(100,f.power/1.2)}%"></div></div></div>`).join('')}</div>
    </section>
    <div class="v3-filter-tabs" style="margin-top:10px"><button class="v3-chip-btn ${ui.chronFilter==='all'?'active':''}" data-v3="chronFilter" data-f="all">全部纪事</button><button class="v3-chip-btn ${ui.chronFilter==='world'?'active':''}" data-v3="chronFilter" data-f="world">天下大事</button><button class="v3-chip-btn ${ui.chronFilter==='player'?'active':''}" data-v3="chronFilter" data-f="player">我的行迹</button></div>
    ${list.length?`<div class="v3-timeline">${list.slice(0,80).map(c=>`<div class="v3-timeline-item"><time>${esc(c.date)} · ${esc(c.category)}</time>${esc(c.text)}</div>`).join('')}</div>`:'<div class="empty-state small">尚无邸报记录。</div>'}`;
}

renderTravel=function(){
  if(ui.travelView==='rumor')return `<div class="tab-page">${renderRumorView()}</div>`;
  if(ui.travelView==='chronicle')return `<div class="tab-page">${renderChronicleView()}</div>`;
  return `<div class="tab-page">${renderMapView()}</div>`;
};

function renderPeopleView(){
  let list=[];
  if(ui.peopleFilter==='bond')list=state.npcs.filter(n=>n.alive&&(n.met||state.partners.includes(n.id)||state.disciples.includes(n.id)||n.isPlayerMaster));
  else if(ui.peopleFilter==='near')list=state.npcs.filter(n=>n.alive&&n.location===state.currentLoc);
  else if(ui.peopleFilter==='all')list=state.npcs.filter(n=>n.alive).sort((a,b)=>b.favor-a.favor||b.fame-a.fame);
  else list=state.npcs.filter(n=>!n.alive).sort((a,b)=>(b.deathMonth||0)-(a.deathMonth||0));
  const partnerNames=state.partners.map(id=>V3.getNpc(id)?.name).filter(Boolean).join('、');
  return `${fateSubtabs()}
    <div class="section-head"><h2 class="section-title">江湖人物名册</h2><span class="section-note">结识 ${state.npcs.filter(n=>n.met).length} · 已故 ${state.npcs.filter(n=>!n.alive).length}</span></div>
    <div class="callout">${partnerNames?`你的道侣：${esc(partnerNames)}。`:''}这里的人都有性格、私心、亲疏和记性。你救过的人可能千里报恩，你抢过杀过的人或他们的亲朋师门，也可能在未来某天找上门。死去的人只会留在生平录里，绝不原地复活。</div>
    <div class="v3-filter-tabs"><button class="v3-chip-btn ${ui.peopleFilter==='bond'?'active':''}" data-v3="peopleFilter" data-f="bond">与我结缘</button><button class="v3-chip-btn ${ui.peopleFilter==='near'?'active':''}" data-v3="peopleFilter" data-f="near">同城修士</button><button class="v3-chip-btn ${ui.peopleFilter==='all'?'active':''}" data-v3="peopleFilter" data-f="all">天下群侠</button><button class="v3-chip-btn ${ui.peopleFilter==='dead'?'active':''}" data-v3="peopleFilter" data-f="dead">生平录</button></div>
    ${ui.peopleFilter!=='dead'?`<button class="btn soft block" style="margin-bottom:10px" data-v3="meetLocalNpc">在${esc(V3.getLoc(state.currentLoc).name)}主动结识一位修士</button>`:''}
    ${list.length?list.slice(0,50).map(n=>{
      const rel=V3.relationLabel(n),t=D.PERSONALITY_TRAITS[n.personality];
      return `<article class="card" style="padding:11px;margin-bottom:8px" data-npc-card="${n.id}">
        <div class="v3-loc-head"><div><b class="serif" style="font-size:17px">${esc(n.name)}</b><span class="v3-tag ${relChipClass(rel)}">${esc(rel)}</span><span class="v3-tag">${esc(n.personality)}</span></div><span class="tiny muted">${esc(n.gender)} · ${esc(V3.getNpc?`${REALMS[n.realmIdx].name}${n.layer}层`:'')}</span></div>
        ${n.alive?`<div class="tiny muted" style="margin-top:3px">${esc(facName(n.faction))} · 现居 ${esc(V3.getLoc(n.location)?.name||'江湖')} · 好感 <b>${n.favor}</b> · 契合 <b>${n.compat}</b> · 恩情 ${n.gratitude||0}</div>
        <div class="tiny" style="margin-top:3px;color:var(--color-pine)">${esc(t?.desc||'')}${n.grudgesPlayer?' · <span style="color:var(--color-danger)">此人与你有未解嫌隙，可能寻仇</span>':''}</div>
        <div style="margin-top:8px"><button class="btn sm ${n.grudgesPlayer?'primary':'soft'}" data-v3="openNpc" data-id="${n.id}">${n.grudgesPlayer?'面对这段恩怨':'往来结交'}</button></div>`:`<div class="v3-timeline" style="margin-top:6px">${n.bio.slice(0,3).map(b=>`<div class="v3-timeline-item tiny">${esc(b)}</div>`).join('')}</div>`}
      </article>`;}).join(''):`<div class="empty-state small">${ui.peopleFilter==='dead'?'生平录尚空白，愿故人长安。':ui.peopleFilter==='bond'?'你还没有深交的修士。点上方「结识一位修士」或去各地走走吧。':'此地暂无驻留的具名修士。'}</div>`}`;
}

function renderIdentityView(){
  const owned=Object.entries(state.identities),iv=state.identityStats||{};
  const topNames=owned.map(([id])=>V3.getIdentityDef(id)?.name).filter(Boolean).slice(0,4).join('、');
  return `${fateSubtabs()}
    <div class="section-head"><h2 class="section-title">自由身份履历</h2><span class="section-note">第 ${state.generation} 代 · 多重身份可兼得</span></div>
    <section class="card brackets" style="padding:12px"><div class="item-name">你这辈子活成了什么样？</div><p class="small muted" style="margin-top:4px">${topNames?`江湖提起你，会先说你是<b>${esc(topNames)}</b>；此身已走过 ${V3.formatMonths(state.identityStats.travels*2||1)} 的山河风雨，斩妖历练留下诸多痕迹。`:'此刻你还只是一个无名修士。身份不必去 NPC 处申请转职——多斩妖便成猎妖人，多卖丹便成商人，常盗墓自然被人叫作摸金客。'}</p></section>
    ${state.pendingDraft?`<div class="v3-risk-banner"><b>王朝战时征召令</b><p>${esc(state.pendingDraft.text)}</p><div class="v3-grid-2" style="margin-top:6px"><button class="btn primary" data-v3="draft" data-a="1">应召赴战</button><button class="btn" data-v3="draft" data-a="0">拒绝不受诏</button></div></div>`:''}
    <div class="v3-grid-2" style="margin-bottom:10px"><button class="btn soft" data-v3="identityJob" data-k="teach">开坛教书（2月）</button><button class="btn soft" data-v3="identityJob" data-k="dynasty">替王朝办差（1月）</button><button class="btn soft" data-v3="identityJob" data-k="assassin">接暗夜刺杀（1月）</button><button class="btn soft" data-v3="identityJob" data-k="bandit">绿林劫道立威（1月）</button></div>
    ${D.IDENTITIES_V3.map(d=>{const o=state.identities[d.id],val=numN(iv[d.metric],0);return `<div class="v3-identity-card ${o?'active':''}" data-identity="${d.id}"><div class="v3-loc-head"><b class="serif" style="font-size:15px">${d.name}${o?` · ${o.level} 阶`:''}</b><span class="v3-tag ${o?'green':''}">${o?'已活成此身':'未至门槛'}</span></div><div class="tiny muted" style="margin-top:2px">${esc(d.desc)}</div><div class="tiny" style="margin-top:4px;color:var(--color-pine)">利：${esc(d.passive)}</div><div class="tiny" style="color:var(--color-accent)">代价：${esc(d.cost)}</div><div class="tiny muted">行为计数 ${val} · 下一门槛：${d.levels.find(x=>x>val)||'已达最高境界'}（门槛 ${d.levels.join(' / ')}）</div></div>`;}).join('')}
    <div class="section-head"><h2 class="section-title">身份来路记录</h2><span class="section-note">行为自然催生</span></div>
    ${state.identityHistory.length?`<div class="v3-timeline">${state.identityHistory.map(h=>`<div class="v3-timeline-item"><time>${esc(h.date)}</time>${esc(h.text)}</div>`).join('')}</div>`:'<div class="tiny muted">去山里多猎几次妖，或者卖几瓶自己炼的丹，履历自然会写满。</div>'}`;
}
function numN(v,d){const n=Number(v);return Number.isFinite(n)?n:d;}

function renderRepView(){
  const s=state.standing,items=[['righteous','正道声望','正道仙门与正道盟的观感'],['demonic','魔道凶名','魔宫、邪修对你的敬畏与亲近'],['wanderer','散修口碑','江湖底层、凡人百姓与商队中的名声'],['demonRace','妖族态度','南疆妖庭与山林精怪的亲疏'],['dynasty','王朝关系','官府、皇朝与供奉府对你的态度'],['demonExposure','魔功暴露度','你的魔功隐秘被人识破的程度']];
  return `${fateSubtabs()}
    <div class="section-head"><h2 class="section-title">多维名声与隐秘</h2><span class="section-note">无固定正邪</span></div>
    <div class="v3-grid-2">${items.map(([k,n,d])=>`<div class="v3-meta-item"><span>${n}</span><b style="font-size:18px;color:${k==='demonExposure'?'var(--color-accent)':'var(--color-text)'}">${s[k]}</b><div style="font-size:10.5px;color:var(--color-muted);line-height:1.4">${d}</div></div>`).join('')}</div>
    <section class="card brackets" style="padding:12px;margin-top:12px"><div class="item-name">表正道，暗修魔功？</div><p class="small muted" style="margin-top:4px">魔功平时给你迅猛修为与战力，但若被目击者传开，会化作传闻、正道声望下跌，甚至引来通缉与宿敌。魔息遮掩开启时可降低被目击概率。</p>
      <div class="v3-loc-actions"><button class="btn primary" data-v3="practiceDemon">暗运魔功冲关</button><button class="btn soft" data-v3="toggleConceal">魔息遮掩：${state.demonConceal!==false?'开':'关'}</button></div></section>
    ${state.factionLetters?.length?`<div class="section-head"><h2 class="section-title">势力书信与邀约</h2><span class="section-note">纯属自由</span></div>${state.factionLetters.map(l=>`<div class="v3-rumor-card"><b>${esc(facName(l.faction))} · ${esc(l.kind)}</b><p class="small muted" style="margin:4px 0">${esc(l.text)}</p><div class="v3-grid-2"><button class="btn primary" data-v3="factionLetter" data-id="${esc(l.id)}" data-a="1">欣然应下</button><button class="btn soft" data-v3="factionLetter" data-id="${esc(l.id)}" data-a="0">婉拒不赴</button></div></div>`).join('')}`:''}
    <div class="section-head"><h2 class="section-title">七大势力关系</h2><span class="section-note">差则敌视 · 好则礼遇</span></div>
    ${D.FACTIONS_V3.map(f=>{const rel=state.factionRel[f.id]||0,tag=rel>=40?'礼遇有加':rel>=15?'关系友善':rel<=-40?'势同水火':rel<=-15?'心存敌意':'相安无事';return `<div class="v3-kv"><span>${esc(f.name)}<small style="display:block;font-size:10px">${tag}</small></span><b style="display:flex;align-items:center;gap:8px"><span style="color:${rel<0?'var(--color-accent)':'var(--color-pine)'}">${rel}</span><button class="btn sm soft" data-v3="visitFaction" data-fid="${f.id}">交涉</button></b></div>`;}).join('')}`;
}

renderFate=function(){
  if(ui.fateView==='people')return `<div class="tab-page">${renderPeopleView()}</div>`;
  if(ui.fateView==='identity')return `<div class="tab-page">${renderIdentityView()}</div>`;
  if(ui.fateView==='rep')return `<div class="tab-page">${renderRepView()}</div>`;
  return `<div class="tab-page">${fateSubtabs()}<div class="callout">这里的红尘际遇照旧随机流转，可选择、可错过、可换一批。它不再牵着任何人走。</div>${stripPage(_v2RenderFate())}</div>`;
};

function renderCustomCraftView(){
  const m=ui.craftMode,meta=V3.craftModes[m],info=ui.craftSlots.length?V3.analyzeIngredients(m,ui.craftSlots):null;
  const skKey=meta.skill,cs=state.craftSkill[skKey];
  const pool=D.MATS_V3;
  return `<div class="subtabs" style="grid-template-columns:repeat(3,1fr);margin-top:8px"><button class="${m==='pill'?'active':''}" data-v3="craftMode" data-m="pill">自由炼丹</button><button class="${m==='equip'?'active':''}" data-v3="craftMode" data-m="equip">自由炼器</button><button class="${m==='talisman'?'active':''}" data-v3="craftMode" data-m="talisman">自由画符</button></div>
    <div class="callout" style="margin-bottom:8px">不拘固定配方：按顺序点选下方素材，第 1 格为主${meta.matWord}，其后为辅${meta.matWord}或引子（共 2～4 份）。五行相生助成丹，寒热相克易爆炉，加对「引子」可镇火候。</div>
    <section class="card brackets" style="padding:12px">
      <div class="item-name">投料槽（${ui.craftSlots.length}/4）${m==='equip'?` · 器型选择`:''}</div>
      ${m==='equip'?`<div class="v3-chip-row" style="margin-top:6px">${[['weapon','兵刃'],['robe','法衣'],['accessory','配饰']].map(([k,n])=>`<button class="v3-chip-btn ${ui.equipSlot===k?'active':''}" data-v3="equipSlot" data-s="${k}">${n}</button>`).join('')}</div>`:''}
      <div style="min-height:40px;margin-top:6px">${ui.craftSlots.length?ui.craftSlots.map((id,i)=>{const x=pool.find(z=>z.id===id);return `<span class="v3-slot-pill"><b style="font-size:10px;color:var(--color-accent)">${i===0?'主':'辅'}</b>${esc(x?x.name:id)}<button data-v3="removeCraftSlot" data-i="${i}" aria-label="移除素材">×</button></span>`;}).join(''):'<span class="tiny muted">尚未放料，点下方素材格加入。</span>'}</div>
      ${info&&info.ok?`<div class="v3-safe-banner"><b>推演：成材率约 ${Math.round(info.success*100)}%</b> · 整体炸炉风险约 ${Math.round(info.explodeChance*100)}% · 预估品阶 ${RARITIES_V2[info.rarity].name}<br>灵蕴 ${info.spirit} · 毒性 ${info.toxic} · 熟练等级 Lv.${info.profLv}</div>`:info?`<div class="v3-risk-banner">${esc(info.text)}</div>`:''}
      ${info&&info.hints?`<ul style="margin:6px 0 6px 18px;font-size:11.5px;line-height:1.65;color:var(--color-text)">${info.hints.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>`:''}
      <div class="v3-wish-row" style="margin-top:8px"><input class="text-input" id="v3CraftName" maxlength="14" value="${esc(ui.craftName)}" placeholder="给新造物起个名（可留空自动命名）" aria-label="自创造物命名"><button class="btn primary" data-v3="doCraft" ${ui.craftSlots.length<2?'disabled':''}>${m==='pill'?'开炉成丹':m==='equip'?'开炉铸器':'落笔画符'}</button></div>
    </section>
    <div class="v3-kv" style="margin:6px 0"><span>${meta.name}熟练度 Lv.${cs.lv}${cs.lv>=10?'（圆满）':''}</span><b class="tiny muted">经验 ${Math.floor(cs.exp)}/${cs.lv*40} · 研发新方 +35 经验</b></div>
    <div class="section-head" style="margin-top:6px"><h2 class="section-title">药性素材匣（30 种）</h2><button class="btn sm soft" data-v3="buyMats">采买素材</button></div>
    <div class="v3-mat-pool">${pool.map(x=>`<button class="v3-mat-item ${ui.craftSlots.includes(x.id)?'selected':''}" data-v3="addCraftSlot" data-id="${x.id}"><b>${esc(x.name)} ×${state.craftMats[x.id]||0}</b><small>${x.elem}行·${x.yy}·${x.temp}｜${x.role}${x.toxic?`｜毒${x.toxic}`:''}｜灵${x.spirit}</small></button>`).join('')}</div>
    <div class="section-head"><h2 class="section-title">我的秘方（${state.customRecipes.length}）</h2><span class="section-note">可重复炼制</span></div>
    ${state.customRecipes.length?state.customRecipes.map(r=>`<div class="card" style="padding:10px;margin-bottom:8px"><div class="v3-loc-head"><b class="serif">${esc(r.name)}</b><span class="v3-tag green">${V3.craftModes[r.mode]?.name||'炼丹'} · 炼过 ${r.crafted} 次</span></div><div class="tiny muted" style="margin:4px 0">${r.ingredients.map(id=>esc(pool.find(x=>x.id===id)?.name||id)).join(' + ')}</div><button class="btn sm ink" data-v3="repeatRecipe" data-id="${esc(r.id)}">按方再炼</button></div>`).join(''):'<div class="tiny muted" style="margin-bottom:10px">首次成丹或成器后，会自动以你起的名字存成秘方。</div>'}
    ${renderCustomProductsHtml()}`;
}
function renderCustomProductsHtml(){
  const items=state.customItems.filter(x=>x.count>0&&['pill','talisman'].includes(x.type));
  if(!items.length)return '';
  return `<div class="section-head"><h2 class="section-title">自制丹符现货</h2><span class="section-note">可在行囊或战斗中使用</span></div>${items.map(x=>`<div class="list-item"><div class="item-glyph">${esc(x.glyph||'丹')}</div><div class="item-main"><div class="item-name">${esc(x.name)} ×${x.count}</div><div class="item-desc">${esc(x.desc)}</div></div><div style="display:flex;flex-direction:column;gap:4px"><button class="btn sm primary" data-v3="useCustom" data-id="${x.id}">${x.type==='pill'?'服用':'激发'}</button><button class="btn sm soft" data-v3="sellCustom" data-id="${x.id}">售出</button></div></div>`).join('')}`;
}

function renderCaveView(){
  const tab=caveTab||'alchemy';
  let content='';
  if(tab==='custom')content=renderCustomCraftView();
  else if(tab==='farm')content=_v2RenderFarm();
  else if(tab==='shop')content=_v2RenderShop();
  else if(tab==='sect')content=_v2RenderSect();
  else content=_v2RenderAlchemy();
  return `<div class="tab-page"><div class="cave-upgrades">${[['formation','聚灵阵','修炼 +'+(state.caveLevels.formation-1)*7+'%'],['furnace','炼丹炉','双丹率 '+Math.round(furnaceDoubleChance()*100)+'%'],['field','灵田','周期 -'+Math.round((1-fieldSpeedFactor())*100)+'%']].map(([k,n,s])=>`<div class="cave-up-card"><b>${n}</b><span>Lv.${state.caveLevels[k]}<br>${s}</span><button class="btn sm ${state.caveLevels[k]<10?'soft':''}" style="width:100%;min-height:44px;padding:5px 3px" data-v2="upgradeCave" data-key="${k}" ${state.caveLevels[k]>=10?'disabled':''}>${state.caveLevels[k]>=10?'满级':'升级'}</button></div>`).join('')}</div>
    <div class="subtabs v3-wrap"><button class="${tab==='alchemy'?'active':''}" data-v3="caveTabGo" data-sub="alchemy">丹房</button><button class="${tab==='custom'?'active':''}" data-v3="caveTabGo" data-sub="custom">自创百艺</button><button class="${tab==='farm'?'active':''}" data-v3="caveTabGo" data-sub="farm">灵田</button><button class="${tab==='shop'?'active':''}" data-v3="caveTabGo" data-sub="shop">坊市</button><button class="${tab==='sect'?'active':''}" data-v3="caveTabGo" data-sub="sect">宗门</button></div>
    ${content}</div>`;
}
renderCave=renderCaveView;

renderBag=function(){
  const base=_v2RenderBag(),extra=renderCustomProductsHtml()+(bagFilter==='all'||bagFilter==='mat'?`<details class="v3-advanced" style="margin-top:12px"><summary>查看药性素材匣库存（30 种）</summary><p class="tiny muted" style="margin-top:6px">这些是自由炼丹、炼器、画符所用的独立素材，可在「洞府 · 自创百艺」投料或采买。</p><div>${D.MATS_V3.filter(m=>(state.craftMats[m.id]||0)>0).map(m=>`<span class="v3-tag">${esc(m.name)} ×${state.craftMats[m.id]}</span>`).join('')}</div></details>`:'');
  return base.replace('</div>$',extra+'</div>');
};
// replace 末尾 </div> 以 append extra
renderBag=function(){
  const base=_v2RenderBag(),extra=renderCustomProductsHtml()+(bagFilter==='all'||bagFilter==='mat'?`<details class="v3-advanced" style="margin-top:12px"><summary>查看药性素材匣库存（30 种）</summary><div style="margin-top:6px">${D.MATS_V3.filter(m=>(state.craftMats[m.id]||0)>0).map(m=>`<span class="v3-tag">${esc(m.name)} ×${state.craftMats[m.id]}</span>`).join('')||'<span class="tiny muted">暂无库存</span>'}</div></details>`:'');
  const idx=base.lastIndexOf('</div>');return idx>=0?base.slice(0,idx)+extra+base.slice(idx):base+extra;
};

/* ---------- 非强制弹窗集合 ---------- */
function openRiskModal(to,route,opts){
  openModal(`<div class="modal-head"><h2>前方凶险 · 去或不去皆由你</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body">
    <div class="card brackets"><div class="eyebrow">${esc(V3.getRegion(to.region).name)}</div><h3 style="font-size:22px;margin:4px 0">${esc(to.name)}</h3><p class="small muted">${esc(to.desc)}</p></div>
    <div class="v3-risk-banner"><b>此去约需 ${route.months} 个月（游戏内时间）</b><br>${route.warnings.map(w=>'· '+esc(w)).join('<br>')}</div>
    <p class="small muted">这里只用风险提醒你量力而行，<b>绝不用境界硬锁门</b>。若执意前往，或许九死一生，或许正撞上属于你的大机缘。</p>
    <div class="v3-grid-2"><button class="btn soft" data-close="1">再作打算</button><button class="btn primary" data-v3="travelGo" data-id="${to.id}">明知凶险，仍去！</button></div>
  </div>`,true);
}
V3.openRiskModal=openRiskModal;

function openRoadModal(){
  const ev=state.roadEvent;if(!ev)return;
  openModal(`<div class="modal-head"><h2>路途奇遇 · ${esc(ev.title)}</h2><button class="icon-btn" data-close="1" aria-label="暂不处理">✕</button></div><div class="modal-body"><div class="callout">${esc(ev.text)}</div><div class="row-list">${ev.choices.map((c,i)=>`<button class="choice-btn" data-v3="roadChoice" data-idx="${i}"><span>${esc(c.label)}<small>${esc(c.detail)}</small></span><span class="choice-arrow">›</span></button>`).join('')}</div><button class="btn soft block" style="margin-top:8px" data-close="1">绕开是非，继续赶路</button></div>`);
}
V3.openRoadModal=openRoadModal;

function openLegendModal(lid){
  const l=V3.getWorldLegends().find(x=>x.id===lid);if(!l)return;
  const loc=V3.getLoc(l.locId);
  openModal(`<div class="modal-head"><h2>遗闻 · ${esc(l.title)}</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><p class="small" style="line-height:1.85">${esc(l.desc)}</p><div class="callout" style="margin-top:10px">线索地点：${esc(loc.name)}（${esc(V3.getRegion(loc.region).name)}）<br>潜在所得：灵石约 ${l.stones}、修为增进${l.titleReward?`、称号「${l.titleReward}」`:''}${l.equip?`、稀有法器（${EQUIP_TEMPLATES[l.equip[0]].name}）`:''}</div><div class="row-list" style="margin-top:10px">${state.currentLoc===loc.id?`<button class="btn primary" data-v3="legendGo" data-id="${l.id}" data-b="0">循迹参悟收取（直接了结）</button>${l.kind==='boss'||l.kind==='bounty'?`<button class="btn ink" data-v3="legendGo" data-id="${l.id}" data-b="1">挑战镇守者（独立战斗）</button>`:''}`:`<button class="btn primary" data-v3="travel" data-id="${loc.id}">启程前往${esc(loc.name)}</button>`}</div></div>`);
}
V3.openLegendModal=openLegendModal;

function openRumorModal(rid){
  const r=state.rumors.find(x=>x.id===rid);if(!r)return;const loc=V3.getLoc(r.locId);
  const mainLabel={swordBirth:'夺取/追寻古剑',secretOpen:'探入秘境寻宝',elderPass:'探查坐化洞府',auction:'举牌参与竞拍',beastTide:'驰援猎妖队伍',evilTrace:'追剿邪修拿赏',caveRift:'吸纳裂缝先天灵气',demonRelic:'开启上古魔匣'}[r.kind]||'探寻传闻';
  openModal(`<div class="modal-head"><h2>传闻线索 · 详细</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><h3 style="font-size:20px">${esc(r.title)}</h3><div style="margin:6px 0"><span class="v3-tag">${esc(loc.name)}</span>${dangerChip(r.danger)}<span class="v3-tag gold">${esc(r.credibility)}</span></div><p class="small muted" style="line-height:1.85">${esc(r.text)}</p><div class="callout" style="margin-top:10px">${esc(rumorStatusText(r))} · 来源：${esc(r.source)}</div>
  ${r.status==='active'?`<div class="row-list" style="margin-top:10px">${state.currentLoc===loc.id?`<button class="btn primary" data-v3="rumorResolve" data-id="${esc(r.id)}" data-i="0">${esc(mainLabel)}</button><button class="btn soft" data-v3="rumorResolve" data-id="${esc(r.id)}" data-i="1">换一种做法（避让/另一立场）</button>`:`<button class="btn primary" data-v3="travel" data-id="${loc.id}">启程前往${esc(loc.name)}（不强制）</button><p class="tiny muted">抵达后打开传闻簿详情即可探查，也可先追踪作为备忘。</p>`}<button class="btn soft" data-v3="trackRumor" data-id="${esc(r.id)}">${r.tracked?'取消追踪':'追踪此线索'}</button></div>`:''}</div>`);
}
V3.openRumorModal=openRumorModal;

function openRetreatModal(){
  openModal(`<div class="modal-head"><h2>随心闭关 · 山中无甲子</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">闭关期间灵力周天自行运转，修为圆满的小境界会顺势冲关（到达大境界第九层圆满后停下，把渡劫与否留给你出关决定）。岁月流逝中，天下大势与故人也会真实变化。</div><div class="v3-grid-2" style="margin-top:10px">${[[3,'闭关 3 个月'],[12,'闭关 1 年'],[60,'闭关 5 年'],[240,'闭关 20 年']].map(([m,n])=>`<button class="btn ${m>=60?'soft':'primary'}" data-v3="retreatGo" data-m="${m}">${n}</button>`).join('')}</div><p class="tiny muted" style="margin-top:10px">当前寿元约 ${Math.floor(state.ageMonths/12)} / ${V3.getLifespanYears()} 岁。若寿元不够，坐化也不会删档，可选择转世或让后人继承。</p></div>`);
}
V3.openRetreatModal=openRetreatModal;

function openNpcModal(id){
  const n=V3.getNpc(id);if(!n)return;
  if(!n.alive){openModal(`<div class="modal-head"><h2>故人已逝 · ${esc(n.name)}</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><p class="small muted">${esc(n.name)}已于${esc(n.deathDate||'往昔')}离世（${esc(n.status)}），生平已收入名册。斯人已去，不可原地复活。</p><div class="v3-timeline">${n.bio.slice(0,6).map(b=>`<div class="v3-timeline-item small">${esc(b)}</div>`).join('')}</div></div>`);return;}
  V3.meetNpc(n.id,'登门拜访');const rel=V3.relationLabel(n),trait=D.PERSONALITY_TRAITS[n.personality],conf=V3.checkPartnerConflict(id);
  const isP=state.partners.includes(n.id),isD=state.disciples.includes(n.id);
  openModal(`<div class="modal-head"><h2>${esc(n.name)} <small style="font-size:12px;color:var(--color-muted)">${esc(n.gender)}</small></h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">
    <section class="card brackets" style="padding:11px"><div class="v3-loc-head"><b class="serif" style="font-size:16px">${REALMS[n.realmIdx].name} ${n.layer} 层 · ${esc(rel)}</b><span class="v3-tag gold">${esc(n.personality)}</span></div>
      <div class="tiny muted" style="margin-top:4px">所属：${esc(facName(n.faction))} · 现居 ${esc(V3.getLoc(n.location)?.name)} · 寿 ${Math.floor(n.ageMonths/12)}/${n.lifespan} 岁 · 状态 ${esc(n.status)}</div>
      <div class="tiny" style="margin-top:5px">好感 <b>${n.favor}</b> · 契合度 <b>${n.compat}</b> · 共同经历 <b>${n.sharedExp||0}</b> · 欠你恩情 <b>${n.gratitude||0}</b></div>
      <div class="tiny muted" style="margin-top:5px">${esc(trait?.desc)} · 喜好：${n.likes.join('、')}${n.grudgesPlayer?' · <b style="color:var(--color-accent)">此人对你怀恨在心，日后可能寻仇！</b>':''}</div>
      ${n.memories.length?`<div style="margin-top:7px;padding:6px 8px;background:rgba(170,59,43,.04);border-radius:6px;font-size:11px;color:var(--color-muted)">TA 记得：${esc(n.memories[0].text)}</div>`:''}
    </section>
    <div class="v3-grid-2" style="margin-top:8px"><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="talk">攀谈论道</button><button class="btn soft" data-v3="npcRumor" data-id="${n.id}">闲谈打听消息</button><button class="btn soft" data-v3="npcGift" data-id="${n.id}" data-k="stones">赠灵石（20）</button><button class="btn soft" data-v3="npcGift" data-id="${n.id}" data-k="pill">赠丹药</button><button class="btn soft" data-v3="npcGift" data-id="${n.id}" data-k="equip">赠备用法宝</button><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="help">出手相助解难</button></div>
    ${isP?`<div class="v3-legend-card"><b class="small serif">道侣之契</b>${conf.conflict?`<div class="v3-risk-banner">理念冲突：${esc(conf.reason)}</div><div class="v3-grid-2"><button class="btn primary" data-v3="partnerResolve" data-id="${n.id}" data-s="1">求同存异</button><button class="btn soft" data-v3="partnerResolve" data-id="${n.id}" data-s="0">道途分歧分开</button></div>`:`<div class="v3-grid-2" style="margin-top:6px"><button class="btn primary" data-v3="npcAct" data-id="${n.id}" data-a="dual">双修增益</button><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="retreatTogether">共同闭关一年</button></div>`}</div>`:''}
    ${isD?`<div class="v3-legend-card"><b class="small serif">师徒名分</b><div class="v3-grid-2" style="margin-top:6px"><button class="btn primary" data-v3="npcAct" data-id="${n.id}" data-a="teachDisc">传功授诀</button><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="giftDisc">赐宝防身</button><button class="btn soft wide" style="grid-column:1/-1" data-v3="npcAct" data-id="${n.id}" data-a="trainDisc">安排下山历练</button></div></div>`:''}
    <div class="section-head"><h2 class="section-title" style="font-size:15px">情谊与名分</h2></div>
    <div class="v3-grid-2"><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="partner">${isP?'已是你的道侣':'结为道侣'}</button><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="disciple">${isD?'已是你弟子':'收为徒弟'}</button><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="becomeMaster">请为师长</button><button class="btn soft" data-v3="npcAct" data-id="${n.id}" data-a="learnMaster">请师长传艺</button></div>
    <div class="section-head"><h2 class="section-title" style="font-size:15px;color:var(--color-danger)">江湖险恶（留下记忆）</h2></div>
    <div class="v3-grid-2"><button class="btn" style="color:var(--color-accent)" data-v3="npcAct" data-id="${n.id}" data-a="rob">抢夺 / 羞辱</button><button class="btn" style="color:var(--color-danger)" data-v3="npcKillConfirm" data-id="${n.id}">痛下杀手</button></div>
    ${n.grudgesPlayer||n.favor<0?`<button class="btn ink block" style="margin-top:8px" data-v3="npcAct" data-id="${n.id}" data-a="reconcile">备礼化解恩怨（30 灵石）</button>`:''}
  </div>`);
}
V3.openNpcModal=openNpcModal;

function openNpcEncounter(id,ambush){
  const n=V3.getNpc(id);if(!n||!n.alive){renderGame();return;}const enc=V3.computeNpcEncounter(id);
  openModal(`<div class="modal-head"><h2>${ambush?'狭路相逢 · 恩怨上门':'江湖偶遇 · '+esc(n.name)}</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="${enc.disposition==='revenge'?'v3-risk-banner':'callout'}">${esc(enc.text)}</div>
  ${enc.disposition==='revenge'?`<div class="row-list" style="margin-top:10px"><button class="btn soft" data-v3="npcEnc" data-id="${n.id}" data-i="0">赔罪化解（备礼 30 石）</button><button class="btn ink" data-v3="npcEnc" data-id="${n.id}" data-i="1">约战一搏（点到为止）</button><button class="btn primary" data-v3="npcEnc" data-id="${n.id}" data-i="2">痛下杀手（生死不论）</button></div>`:`<div class="row-list" style="margin-top:10px"><button class="btn primary" data-v3="npcEnc" data-id="${n.id}" data-i="0">${enc.disposition==='grateful'?'互叙旧情 / 收下心意':'上前攀谈'}</button><button class="btn soft" data-v3="npcEnc" data-id="${n.id}" data-i="1">${enc.disposition==='grateful'?'收下谢礼并叙旧':'以礼相交'}</button><button class="btn soft" data-v3="openNpc" data-id="${n.id}">打开人物名册</button></div>`}
  </div>`);
}
V3.openNpcEncounter=openNpcEncounter;

function openBuyMatsModal(){
  openModal(`<div class="modal-head"><h2>百艺素材铺 · 按药性选购</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">灵石余额 <b>${state.stones}</b>。价格随市井时令轻微浮动，也可去野外「就地历练」免费采集。</div><div class="v3-grid-2">${D.MATS_V3.map(m=>`<div class="v3-meta-item"><span>${esc(m.elem)}·${esc(m.temp)}｜${esc(m.role)}${m.toxic?'·毒'+m.toxic:''}</span><b>${esc(m.name)}（有 ${state.craftMats[m.id]||0}）</b><button class="btn sm soft" style="width:100%;margin-top:5px" data-v3="buyMatNow" data-id="${m.id}">买 2 份 · ${V3.materialPrice(m.id)*2}石</button></div>`).join('')}</div></div>`);
}
V3.openBuyMatsModal=openBuyMatsModal;

function openFactionModal(fid){
  const fidClean=D.FACTIONS_V3.some(f=>f.id===fid)?fid:'wanderer',f=D.FACTIONS_V3.find(x=>x.id===fidClean),rel=state.factionRel[fidClean]||0,wf=state.worldFactions[fidClean];
  openModal(`<div class="modal-head"><h2>拜访势力 · ${esc(f.name)}</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><section class="card brackets" style="padding:12px"><div class="item-name">关系评价：${rel>=40?'礼遇有加':rel>=15?'关系友善':rel<=-40?'势同水火':rel<=-15?'心存敌意':'相安无事'}（${rel}）</div><p class="small muted" style="margin-top:4px">${esc(f.type)}，当前天下气运 ${wf?.power||f.power}。关系够好会收到礼遇请帖与隐秘委托，关系极差则进城可能被仇视。</p></section>
  <div class="row-list" style="margin-top:10px"><button class="choice-btn" data-v3="factionDo" data-fid="${f.id}" data-a="gift"><span>奉上灵石 30 交好<small>提升与该势力的关系（重义门派也看重礼节）</small></span><span class="choice-arrow">›</span></button><button class="choice-btn" data-v3="factionDo" data-fid="${f.id}" data-a="rumor"><span>拜会执事打听内情<small>获得该势力所在地域的高可信传闻</small></span><span class="choice-arrow">›</span></button><button class="choice-btn" data-v3="factionDo" data-fid="${f.id}" data-a="help"><span>替势力排忧解难<small>花一点时间，增长势力好感与正道/散修名望</small></span><span class="choice-arrow">›</span></button></div></div>`);
}
V3.openFactionModal=openFactionModal;

function openLifespanModal(){
  const heirs=state.partners.concat(state.disciples).map(id=>V3.getNpc(id)).filter(n=>n&&n.alive).length;
  openModal(`<div class="modal-head"><h2>寿尽坐化 · 道途留痕</h2><button class="icon-btn" data-close="1" aria-label="稍后选择">✕</button></div><div class="modal-body">
    <div class="v3-end-banner"><div class="intro-seal">寂</div><h2 style="font-size:24px;margin-top:10px">${esc(state.name)} · 尘缘至此</h2><p class="small muted" style="margin-top:6px">享年 ${Math.floor(state.ageMonths/12)} 岁，道途至 ${REALMS[state.realm].name} ${state.layer} 层。删档从不存在，你的选择还有很多。</p></div>
    <div class="row-list"><button class="btn primary" data-v3="openSuccession">传承续玩 · 由道侣/弟子/子嗣接着活（当前可用近亲 ${heirs} 人）</button><button class="btn ink" data-v3="openReinc">转世轮回 · 携道韵与先天天赋重开新局</button></div>
    <p class="tiny muted" style="margin-top:8px">无论你选哪一种，江湖纪事都会记住前人。</p></div>`,true);
}
V3.openLifespanModal=openLifespanModal;

function openSuccessionModal(){
  const partners=state.partners.map(id=>V3.getNpc(id)).filter(n=>n&&n.alive),discs=state.disciples.map(id=>V3.getNpc(id)).filter(n=>n&&n.alive);
  openModal(`<div class="modal-head"><h2>薪火传承续玩</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">选择一人继承当前角色的一部分家产（约七成灵材、六成半灵石、法器与秘方），<b>世界年月、天下大势、传闻、恩怨与世界记忆全部延续</b>。若是你已故，则由此后嗣接棒继续游历人间。</div>
  ${partners.length?`<div class="field-label" style="margin-top:10px">道侣接续</div>${partners.map(n=>`<button class="btn soft block" style="margin-bottom:6px" data-v3="doSuccession" data-h="${n.id}">${esc(n.name)} · ${REALMS[n.realmIdx].name}${n.layer}层 · 继承家业</button>`).join('')}`:''}
  ${discs.length?`<div class="field-label" style="margin-top:6px">徒弟接续</div>${discs.map(n=>`<button class="btn soft block" style="margin-bottom:6px" data-v3="doSuccession" data-h="${n.id}">${esc(n.name)} · ${REALMS[n.realmIdx].name}${n.layer}层 · 继承衣钵</button>`).join('')}`:''}
  <div class="field-label" style="margin-top:8px">血脉子嗣 / 养子接续（永远可用）</div><div class="v3-wish-row"><input class="text-input" id="heirChildName" maxlength="10" placeholder="留空自动取名：${esc(state.name.slice(0,1))}念尘"><button class="btn primary" data-v3="doSuccession" data-h="child">继承遗志</button></div></div>`);
}
V3.openSuccessionModal=openSuccessionModal;

function openReincarnationModal(){
  openModal(`<div class="modal-head"><h2>传承轮回 · 再活一世</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">自愿开启的多周目：今生境界、行囊与装备重归起点；<b>已解锁结局、道韵、称号、成就永久保留</b>，并获得基础轮回道韵加成。</div>
  <label class="field-label">择一门先天天赋</label><div class="root-grid">${Object.entries(LEGACY_TALENTS_V2).map(([id,t],i)=>`<label class="select-card" style="display:block;min-height:44px;padding:8px"><input type="radio" name="legacyTalent" value="${id}" ${i===0?'checked':''} style="accent-color:var(--color-accent);margin-right:6px"><b class="serif">${t.name}</b><span style="display:block;font-size:11px;color:var(--color-muted)">${t.desc}</span></label>`).join('')}</div>
  <label class="field-label" for="reincRoot">来世灵根</label><select id="reincRoot" class="text-input">${ROOTS.map(r=>`<option value="${r.id}" ${r.id===state.rootId?'selected':''}>${r.name} · 修炼×${r.qi}</option>`).join('')}</select>
  <label class="field-label" for="reincName">来世道号</label><input class="text-input" id="reincName" maxlength="10" value="${esc(state.name)}">
  <button class="btn primary block" style="margin-top:16px" data-v3="doReinc">携道韵自愿转世</button></div>`);
}
openReincarnationModal=openReincarnationModal;V3.openReincarnationModal=openReincarnationModal;

function openEndingsModal(){
  const avail=V3.refreshAvailableEndings(state);
  openModal(`<div class="modal-head"><h2>人生证果 · 六种人生境界</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">六结局不是必须打穿的最后一关，而是你活到了某种人生状态后，天地给你的一次「圆满定格」邀请。你可以随时点「继续留在世间游玩」，仙界与人间都照常往来。</div>
  ${ENDINGS_V2.map(e=>{const owned=state.endings.includes(e.id),can=e.check(state)||avail.includes(e.id);return `<div class="ending-card ${owned?'unlocked':''}" style="margin-bottom:9px"><div class="inline-row"><b class="serif" style="font-size:16px">${esc(e.name)}</b><span class="chip ${owned?'red':can?'green':''}">${owned?'已证果':can?'人生状态已圆满':'尚未圆满'}</span></div><div class="small muted" style="margin-top:4px">${esc(e.desc)}</div>${!owned&&can?`<div class="v3-grid-2" style="margin-top:8px"><button class="btn primary" data-v3="chooseEnding" data-id="${e.id}">以此人生证果</button><button class="btn soft" data-v3="keepPlaying">继续留在世间</button></div>`:''}</div>`;}).join('')}
  <div class="v3-grid-2"><button class="btn ink" data-v3="openReinc">自愿开启轮回</button><button class="btn soft" data-v3="openSuccession">传承续玩</button></div></div>`);
}
openEndingsModal=openEndingsModal;V3.openEndingsModal=openEndingsModal;

function openEndingChoiceModal(e){
  if(typeof e==='string')e=ENDINGS_V2.find(x=>x.id===e)||{name:e,desc:'一段人生已臻圆满'};
  if(!e||typeof e.name!=='string')e={name:'人生圆满',desc:''};
  openModal(`<div class="modal-head"><h2>人生一境已圆满</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="v3-end-banner"><div class="intro-seal">${esc(e.name.slice(0,1))}</div><h2 style="font-size:24px;margin-top:8px">「${esc(e.name)}」</h2><p class="small muted" style="margin:6px 0 0">${esc(e.desc)}</p></div><p class="small" style="line-height:1.85">你已于天地中长歌至此境。可以就此把这一生写成一个圆满的故事，也可以合上玉简，继续在人间吃茶看雪——<b>现在不会把你强行踢出世界</b>。</p><div class="row-list" style="margin-top:12px"><button class="btn primary" data-v3="keepPlaying">继续留在世间游玩</button><button class="btn ink" data-v3="openReinc">带着证果开启自愿轮回</button><button class="btn soft" data-v3="openSuccession">选择继承人传承续玩</button></div></div>`);
}
V3.openEndingChoiceModal=openEndingChoiceModal;

openSettings=function(){
  openModal(`<div class="modal-head"><h2>设置与存档 · 3.1 万象江湖</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">
  <div class="toggle-row"><div><b>古风音效</b><div class="tiny muted">本地合成，不加载外部音频</div></div><button class="switch" id="soundSwitch" aria-pressed="${state.soundOn!==false}"></button></div>
  <div class="toggle-row"><div><b>自动吐纳</b><div class="tiny muted">当前速度 ×${state.cultSpeed}，可在修行页调速</div></div><button class="switch" id="autoSwitch" aria-pressed="${!!state.cultModeAuto}"></button></div>
  <div class="toggle-row"><div><b>大字阅读模式</b><div class="tiny muted">放大正文与说明文字</div></div><button class="switch" id="fontSwitch" aria-pressed="${!!state.fontLarge}"></button></div>
  <div class="toggle-row"><div><b>战斗伤害飘字</b><div class="tiny muted">关闭可减少连续战斗干扰</div></div><button class="switch" id="dmgSwitch" aria-pressed="${!state.noDamageNumbers}"></button></div>
  <div class="callout" style="margin-top:12px">当前为 <b>version 3</b> 存档。旧版 1.0 / 2.0 存档会自动迁移，已得奖励、称号与属性全部保留；世界种子「${esc(state.worldSeed||'默认')}」，天地灵气浓度 ${Number(state.rules.qiDensity).toFixed(1)}。</div>
  <button class="btn ink block" data-v2="installApp" style="margin-bottom:9px">安装到手机主屏幕 / 离线部署说明</button>
  <div class="row-list"><button class="btn block" data-v3="manualSave">立即手动保存</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-sact="export">导出存档文件</button><button class="btn" data-sact="import">导入存档</button></div><button class="btn soft block" data-v3="openNewGameSetup">重开新人生（出身 / 世界种子 / 规则）</button><button class="btn soft block" data-sact="help">玩法说明</button><button class="btn block" style="color:var(--color-danger)" data-sact="reset">清空当前档并回到命格册</button></div></div>`);
  $('#soundSwitch').onclick=()=>{state.soundOn=!(state.soundOn!==false);$('#soundSwitch').setAttribute('aria-pressed',String(state.soundOn));saveAndHeader();if(state.soundOn)sound('success');};
  $('#autoSwitch').onclick=()=>{toggleAuto();$('#autoSwitch').setAttribute('aria-pressed',String(state.cultModeAuto));};
  $('#fontSwitch').onclick=toggleFontLarge;$('#dmgSwitch').onclick=toggleDamageNumbers;
};

openHelp=function(){
  openModal(`<div class="modal-head"><h2>尘缘问道 3.0 · 自由世界指南</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body small" style="line-height:1.85">
  <p><b>1. 没有主线，去留由心</b><br>世上没有必须按顺序做完的章节。顶部「行止由心」只记你的位置、世界年月、身体心魔和一句私人心愿。想闭关就闭关，想跑去哪儿就去哪儿。</p>
  <p style="margin-top:9px"><b>2. 舆图与传闻</b><br>历练页已化作 24 处节点、10 片地域的自由舆图。跨区移动会消耗游戏内月数，凶险度、海路、瘴气只作风险提醒不硬锁门。酒楼、行路、NPC 闲谈与传讯玉简都会给你带地域、有效期、危险度与可信度的传闻；追踪最多 3 条，传闻会过期也会被别人捷足先登。</p>
  <p style="margin-top:9px"><b>3. 会自己运转的江湖</b><br>每次赶路、炼丹、历练与闭关都在推进岁月。长期闭关二十年出关，宗门气运、势力吞并、灵潮魔灾、天骄陨落都可能已变了样，可在「江湖纪事」里翻看。具名修士有性格、喜好、恩怨记忆与生死生平：救命会报恩，抢杀会招徕寻仇，死者永不原地复活。</p>
  <p style="margin-top:9px"><b>4. 名望、身份与百艺</b><br>正道声望、魔道凶名、散修口碑、妖族态度、王朝关系与魔功暴露度彼此独立。你可以表正道而暗修魔功。十二种身份靠行为自然养成。洞府「自创百艺」支持 30 种药性素材自由投料炼丹、炼器、画符，讲究五行、寒热、阴阳、毒性与引子稳火，可起名存秘方。</p>
  <p style="margin-top:9px"><b>5. 道侣、师徒、寿元与心魔</b><br>人物名册可结交、赠宝、报恩或结仇，进一步结为道侣或收徒传功。寿元由境界决定，寿尽坐化后可选原有「转世轮回」或让在世道侣、弟子、子嗣「传承续玩」并继承部分家产与世界记忆。渡劫心魔直接引用你人生里真实做过的救助、杀戮、背叛与别离，四种应对会塑成不同道心。</p>
  <p style="margin-top:9px"><b>6. 保留的修行与战斗手感</b><br>吐纳、十连、修至圆满、×1/×2/×4 倍速、独立回合制战斗（蓄势/爆发/破招与双神通）、词条强化重铸分解、四宗门与自创山门、64+ 机缘与三段连锁全部保留。数字键 1–5 切换底栏，空格吐纳，Esc 关闭非战斗弹窗。</p>
  <button class="btn primary block" data-close="1" style="margin-top:14px">明白了，山河随我去</button></div>`);
};

})();
