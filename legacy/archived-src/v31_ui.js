/* V3.1 模块三：万象江湖界面视图、统一古风文字排版引擎、弹窗/toast 规范与交互桥接 */
(function(){
'use strict';
const V3 = window.V3, D = V3.v31d, S = V3.v31, U = V3.util;
const escH = D.escH, fmtWan = D.fmtWan;
const ui = V3.uiState || (V3.uiState = {});
const num = (v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d;};
const ic = (v,a,b)=>Math.max(a,Math.min(b,Math.round(num(v,a))));
if(ui.wonderBoard===undefined)ui.wonderBoard='might';
if(ui.bagExtraTab===undefined)ui.bagExtraTab='map';

/* ============ 一、统一文字格式引擎（换行展开、古风高亮、纯净段落） ============ */
const seenNodes = new WeakSet();
const TOKEN_RE = /(【[^【】\n]{1,42}】|「[^「」\n]{1,30}」|《[^《》\n]{1,36}》|\+[0-9]+(?:\.[0-9]+)?%?|-[0-9]+(?:\.[0-9]+)?(?=\s*(?:点|枚|灵石|声望|心魔|好感|$)))/g;
function appendHighlightedText(frag, line){
  if(!line)return;
  let last=0, m;
  TOKEN_RE.lastIndex=0;
  while((m=TOKEN_RE.exec(line))!==null){
    if(m.index>last)frag.appendChild(document.createTextNode(line.slice(last,m.index)));
    const tok=m[0], sp=document.createElement('span');
    if(tok[0]==='【')sp.className='tx-brk';
    else if(tok[0]==='「')sp.className='tx-quote';
    else if(tok[0]==='《')sp.className='tx-book';
    else sp.className=tok[0]==='+'?'tx-plus':'tx-minus';
    sp.textContent=tok;frag.appendChild(sp);
    last=m.index+tok.length;
  }
  if(last<line.length)frag.appendChild(document.createTextNode(line.slice(last)));
}
function formatElementText(root, opt={}){
  if(!root||!root.querySelectorAll||!document.createTreeWalker)return;
  const hl = typeof state==='undefined' || state?.textHighlight !== false;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
    acceptNode(n){
      if(!n.nodeValue||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
      const p=n.parentElement;if(!p)return NodeFilter.FILTER_REJECT;
      if(p.closest('button,input,textarea,select,script,style,svg,.no-tx,.tx-brk,.tx-quote,.tx-book,.tx-plus,.tx-minus'))return NodeFilter.FILTER_REJECT;
      if(seenNodes.has(n))return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const list=[];while(walker.nextNode())list.push(walker.currentNode);
  list.forEach(node=>{
    seenNodes.add(node);
    const val=node.nodeValue;if(!/[\n【「《+\-0-9]/.test(val))return;
    if(!hl){if(!val.includes('\n'))return;const parts=val.split(/(\n+)/);const f=document.createDocumentFragment();parts.forEach(pt=>{if(/^\n+$/.test(pt)){const nb=pt.length>=2?2:1;for(let k=0;k<nb;k++)f.appendChild(document.createElement('br'));}else f.appendChild(document.createTextNode(pt));});node.parentNode.replaceChild(f,node);return;}
    if(!val.includes('\n')&&!TOKEN_RE.test(val)){TOKEN_RE.lastIndex=0;return;}
    TOKEN_RE.lastIndex=0;
    const frag=document.createDocumentFragment(), parts=val.split(/(\n+)/);
    parts.forEach(part=>{
      if(/^\n+$/.test(part)){const nbr=part.length>=2?2:1;for(let i=0;i<nbr;i++)frag.appendChild(document.createElement('br'));}
      else{const trimmed=part.replace(/^\s+|\s+$/g,'');if(trimmed)appendHighlightedText(frag,trimmed);}
    });
    node.parentNode.replaceChild(frag,node);
  });
}
function escapeModalCloseHtml(){return '<button class="icon-btn v31-modal-x" data-v31="closeModal" aria-label="关闭弹窗">✕</button>';}

const _openModalBase = openModal;
openModal = function(html, center){
  _openModalBase(html, center);
  try{
    const sheet=document.querySelector('#modalRoot .modal-sheet');
    if(sheet){
      const head=sheet.querySelector('.modal-head');
      if(head&&!sheet.querySelector('.v31-modal-x')&&!head.querySelector('[data-close]'))head.insertAdjacentHTML('beforeend',escapeModalCloseHtml());
      formatElementText(sheet);
      const mb=sheet.querySelector('.modal-body');
      if(mb&&!mb.querySelector('.v31-scroll-end')){/* subtle bottom spacing via CSS */}
    }
  }catch(_){}
};
window.openModal = openModal;

let toastTimerV31=null;
toast = function(msg){
  const box=document.getElementById('toastBox');if(!box)return;
  while(box.firstChild)box.removeChild(box.firstChild);
  const el=document.createElement('div');el.className='toast';el.textContent=String(msg==null?'':msg);
  box.appendChild(el);
  clearTimeout(toastTimerV31);
  toastTimerV31=setTimeout(()=>{if(el.parentNode)el.parentNode.removeChild(el);},2900);
};
window.toast = toast;

const _renderGameBase = renderGame;
renderGame = function(){
  const r=_renderGameBase();
  try{formatElementText(document.getElementById('appMain'));}catch(_){}
  return r;
};
window.renderGame = renderGame;
const _syncBattle31 = syncBattleDOM;
syncBattleDOM = function(){ const r=_syncBattle31(); try{const lg=document.getElementById('battleLog'); if(lg)formatElementText(lg);}catch(_){} return r; };
window.syncBattleDOM = syncBattleDOM;
const _openSettings31 = typeof openSettings==='function' ? openSettings : null;
if(_openSettings31){
  const osWrap=function(...a){
    const r=_openSettings31(...a);
    try{
      const mb=document.querySelector('#modalRoot .modal-body');
      if(mb&&!mb.querySelector('#v31HighlightSwitch')){
        const on = !state || state.textHighlight !== false;
        mb.insertAdjacentHTML('afterbegin',`<div class="toggle-row"><div><b>古风词色高亮</b><div class="tiny muted">【称号】「人名」与数值自动着色分段</div></div><button class="switch" id="v31HighlightSwitch" aria-pressed="${on}" data-v31="toggleHighlight"></button></div>`);
      }
    }catch(_){}
    return r;
  };
  openSettings=osWrap;window.openSettings=osWrap;V3.openSettings=osWrap;
}

/* ============ 二、通用小组件 ============ */
function secHead(title,note,rightHtml){return `<div class="section-head v31-sec-head"><h2 class="section-title">${escH(title)}</h2><div class="v31-head-side">${note?`<span class="section-note">${escH(note)}</span>`:''}${rightHtml||''}</div></div>`;}
function kv(k,v,cls){return `<div class="v31-kv ${cls||''}"><span>${escH(k)}</span><b>${v}</b></div>`;}
function tag(t,cls){return `<span class="v31-pill ${cls||''}">${escH(t)}</span>`;}
function emptyState(text,glyph){return `<div class="v31-empty"><span class="v31-empty-seal">${escH(glyph||'闲')}</span><p>${escH(text)}</p></div>`;}
function modalShell(title,sub,bodyHtml,footHtml){
  return `<div class="modal-head v31-mhead"><div><h2>${escH(title)}</h2>${sub?`<div class="v31-msub">${escH(sub)}</div>`:''}</div><button class="icon-btn v31-modal-x" data-v31="closeModal" aria-label="关闭弹窗">✕</button></div><div class="modal-body v31-mbody">${bodyHtml}</div>${footHtml?`<div class="v31-mfoot">${footHtml}</div>`:''}`;
}
function safeResultModal(title,txt){if(window.V3&&V3.v32&&V3.v32.tryLightResult&&V3.v32.tryLightResult(title,txt))return;openModal(modalShell(title,'尘缘手记 · 落笔为凭',`<div class="card v31-prose-card"><div class="v31-prose">${escH(txt)}</div></div>`,`<button class="btn primary" data-v31="closeModal">记下了</button>`));}

function cultSubtabs31(){
  const v=ui.cultView||'main';
  return `<div class="subtabs v31-sub3"><button class="${v==='main'?'active':''}" data-v3="cultSub" data-v="main">修行吐纳</button><button class="${v==='heart'?'active':''}" data-v3="cultSub" data-v="heart">道心与人生</button><button class="${v==='ming'?'active':''}" data-v31="cultMing">命盘 · 梦境</button></div>`;
}
function travelSubtabs31(){
  const v=ui.travelView||'map';
  return `<div class="subtabs v31-sub2x2"><button class="${v==='map'?'active':''}" data-v3="travelSub" data-v="map">山河舆图</button><button class="${v==='rumor'?'active':''}" data-v3="travelSub" data-v="rumor">传闻簿</button><button class="${v==='chronicle'?'active':''}" data-v3="travelSub" data-v="chronicle">江湖纪事</button><button class="${v==='wonder'?'active':''}" data-v31="travelWonder">风云百业</button></div>`;
}
function fateSubtabs31(){
  const v=ui.fateView||'enc';
  const items=[['enc','江湖际遇'],['people','人物名册'],['identity','自由身份'],['rep','名望势力'],['bounty','天机悬赏'],['market','市井跑商']];
  return `<div class="subtabs v31-sub3">${items.map(([id,n])=>`<button class="${v===id?'active':''}" ${id==='bounty'||id==='market'?`data-v31="fateNew" data-v="${id}"`:`data-v3="fateSub" data-v="${id}"`}>${n}</button>`).join('')}</div>`;
}
function caveSubtabs31(){
  const tab=caveTab||'alchemy';
  const items=[['alchemy','丹房'],['custom','自创百艺'],['farm','灵田'],['shop','坊市'],['sect','宗门'],['abode','山水雅居'],['garden','灵植灵宠']];
  return `<div class="subtabs v31-wrap-pills">${items.map(([id,n])=>`<button class="${tab===id?'active':''}" data-v31="caveTab31" data-sub="${id}">${n}</button>`).join('')}</div>`;
}
function replaceFirstSubtabs(html, newSub, fallbackPrepend){
  const s=String(html);
  const re=/<div class="subtabs[^"]*"[^>]*>[\s\S]*?<\/div>/;
  if(re.test(s))return s.replace(re,newSub);
  return fallbackPrepend?s.replace('<div class="tab-page">','<div class="tab-page">'+newSub):newSub+s;
}

/* ============ 三、十项新功能界面 ============ */
function renderMingDreamView(){
  const s=state,m=S.getMing(s),o=S.getOmen(s),fs=S.computeFengShui(s),pd=s.dreams?.pending;
  const buffLine=[];
  const b=m.buff||{};
  if(b.atkMul)buffLine.push(`攻击 ${b.atkMul>0?'+':''}${Math.round(b.atkMul*100)}%`);
  if(b.defMul)buffLine.push(`防御 ${b.defMul>0?'+':''}${Math.round(b.defMul*100)}%`);
  if(b.hpMul)buffLine.push(`气血上限 +${Math.round(b.hpMul*100)}%`);
  if(b.qiMul)buffLine.push(`修炼灵气 +${Math.round(b.qiMul*100)}%`);
  if(b.craftAdd)buffLine.push(`投料成功率 +${Math.round(b.craftAdd*100)}%`);
  if(b.luck)buffLine.push(`福缘 +${b.luck}`);
  return `${cultSubtabs31()}
    ${secHead('天机命盘 · 星象流转','命由天定，运在人为',`<button class="btn sm soft" data-v31="openHub">十境总览</button>`)}
    <section class="card v31-omen-card">
      <div class="v31-card-top"><div><span class="v31-eyebrow">当前天象 · ${escH(o.glyph)}字星谶</span><h3 class="v31-h3">${escH(o.name)}</h3></div><span class="v31-seal-badge">${escH(o.glyph)}</span></div>
      <p class="v31-desc">${escH(o.desc)}</p>
      <div class="callout v31-callout-clean">星象加持：${escH(o.buffText)}</div>
      <div class="tiny muted">本轮星象持续至天元时序第 ${o.id===s.mingge.omenId?s.mingge.omenUntil:'—'} 月附近 · 闭关于洞府或远行皆会推动星象更替</div>
    </section>
    <section class="card v31-ming-card">
      <div class="v31-card-top"><div><span class="v31-eyebrow">本命命格 · ${escH(m.rarity)}</span><h3 class="v31-h3">${escH(m.name)}</h3></div><span class="v31-seal-badge cinnabar">${escH(m.glyph)}</span></div>
      <div class="v31-poem">「 ${escH(m.poem)} 」</div>
      <p class="v31-desc">${escH(m.desc)}</p>
      <div class="v31-chip-wrap">${buffLine.map(x=>tag(x,'gold')).join('')||tag('福缘深厚')}</div>
      ${s.mingge.luck>0?`<div class="v31-kv" style="margin-top:8px"><span>签运加持</span><b class="tx-plus">运势 +${s.mingge.luck}（剩 ${Math.max(0,s.mingge.luckUntil-s.worldMonths)} 月）</b></div>`:''}
      <div class="btn-grid-2" style="margin-top:10px">
        <button class="btn primary" data-v31="divineMing" data-id="">推演改命 · 160石</button>
        <button class="btn soft" data-v31="drawFortune">求一支灵签 · 15石</button>
      </div>
      ${s.mingge.hexagrams.length?`<details class="v3-advanced" style="margin-top:10px"><summary>往日卦签记录（${s.mingge.hexagrams.length}）</summary><div class="v31-prose tiny" style="margin-top:8px">${s.mingge.hexagrams.map(h=>escH(h)).join('<br>')}</div></details>`:''}
    </section>
    <section class="card">
      <div class="v31-card-top"><div><span class="v31-eyebrow">枕石入梦 · 太虚回响</span><h3 class="v31-h3">梦境与前世记忆</h3></div><span class="v31-pill green">已入梦 ${s.dreams.seen} 次</span></div>
      <p class="v31-desc">梦中或遇前世仙门残影、未来道影，或与【名册中已故的故人】再见一面。故人只入梦、不复活；集齐 3 枚记忆碎片可获大道灌顶。</p>
      <div class="v31-kv"><span>前世记忆碎片</span><b>${s.dreams.fragments} / 3</b></div>
      ${pd?`<div class="v31-dream-preview"><b>未醒之梦：${escH(pd.title)}</b></div>`:''}
      <div class="btn-grid-2" style="margin-top:10px">
        <button class="btn ink" data-v31="enterDream" data-k="">枕石入梦（1 月）</button>
        <button class="btn soft" data-v31="openDreamPicker">择梦而游</button>
      </div>
    </section>`;
}

function renderAbodeView(){
  const s=state, ab=s.abode, fs=S.computeFengShui(s);
  return `${caveSubtabs31()}
    ${secHead('山水雅居 · 洞府风水','方寸洞天，一草一木皆文章')}
    <section class="card v31-fengshui-card">
      <div class="v31-card-top"><div><span class="v31-eyebrow">当前风水格局</span><h3 class="v31-h3">${escH(fs.name)}</h3></div><span class="v31-seal-badge pine">宅</span></div>
      <p class="v31-desc">${escH(fs.desc)}</p>
      <div class="v31-chip-wrap">
        ${fs.qiMul?tag(`修炼灵气 +${Math.round(fs.qiMul*100)}%`,'green'):''}
        ${fs.atkMul?tag(`攻击 +${Math.round(fs.atkMul*100)}%`,'red'):''}
        ${fs.craftAdd?tag(`炼丹符成功率 +${Math.round(fs.craftAdd*100)}%`,'gold'):''}
        ${fs.gardenMul?tag(`灵植长势 +${Math.round(fs.gardenMul*100)}%`,'green'):''}
        ${fs.heartEase?tag(`心魔静化 +${fs.heartEase}`,'ink'):''}
      </div>
      <div class="tiny muted" style="margin-top:8px">雅位：${ab.slots.filter(Boolean).length} / 6 已摆放 · 相同五行或特定器物组合会触发隐藏格局</div>
    </section>
    <div class="v31-sub-label">已摆放陈设（点击可收起）</div>
    <div class="v31-furn-grid">${ab.slots.map((id,i)=>{
      const f=id?D.FURNISH_DEFS.find(x=>x.id===id):null;
      return `<button class="v31-furn-slot ${f?'filled':''}" data-v31="${f?'unplaceFurn':'noop'}" data-id="${f?escH(f.id):''}"><span class="v31-slot-idx">雅位 ${i+1}</span>${f?`<b>${escH(f.name)}</b><small>${escH(f.elem)}行 · 点击收起</small>`:`<b class="muted">虚位以待</b><small>从下方库房添置</small>`}</button>`;
    }).join('')}</div>
    ${secHead('陈设图谱','购置后自动摆入空雅位')}
    ${D.FURNISH_DEFS.map(f=>{
      const owned=ab.owned.includes(f.id), placed=ab.slots.includes(f.id);
      return `<div class="card v31-item-row"><div class="v31-item-glyph">${escH(f.glyph)}</div><div class="v31-item-main"><div class="v31-item-title">${escH(f.name)} ${tag(f.elem+'行')} ${placed?tag('已摆放','green'):owned?tag('库房中'):''}</div><div class="tiny muted">${escH(f.desc)}</div><div class="small pine-text" style="margin-top:4px">${escH(f.buffText)}</div></div><div class="v31-item-act">${owned?`<button class="btn sm ${placed?'soft':'ink'}" data-v31="${placed?'unplaceFurn':'placeFurn'}" data-id="${f.id}">${placed?'收起':'摆出'}</button>`:`<button class="btn sm primary" data-v31="buyFurn" data-id="${f.id}">${f.price}石</button>`}</div></div>`;
    }).join('')}
    <section class="card">
      <div class="v31-card-top"><div><span class="v31-eyebrow">偷得浮生半日闲</span><h3 class="v31-h3">山居闲情 · 不为修为所累</h3></div></div>
      <div class="v31-three-btns"><button class="btn soft" data-v31="leisure" data-k="tea">松风煮茶<small>1 月 · 静心</small></button><button class="btn soft" data-v31="leisure" data-k="chess">楸枰对弈<small>2 月 · 悟道</small></button><button class="btn soft" data-v31="leisure" data-k="music">抚琴观雨<small>1 月 · 忘忧</small></button></div>
    </section>
    <section class="card">
      <div class="section-title" style="font-size:16px">洞府来客 · 拜访手札</div>
      ${ab.visits.length?`<div class="v31-visit-list">${ab.visits.slice(0,5).map(v=>`<div class="v31-visit-item"><span class="v31-date-seal">${escH(V3.formatMonths(v.month))}</span><div><b>${escH(v.name)}</b><p class="small">${escH(v.text)}</p></div></div>`).join('')}</div>`:emptyState('尚无访客登门。添置几件雅居陈设、多结交好友后，自有知己踏雪而来。','客')}
    </section>`;
}

function renderGardenPetView(){
  const s=state, gd=s.garden, ap=S.activePet(s);
  return `${caveSubtabs31()}
    ${secHead('灵植园 · 田园耕耘','种瓜得瓜，收获直通炼丹素材匣')}
    <div class="v31-plot-grid">${gd.plots.map((pl,i)=>{
      if(i>=gd.unlocked)return `<div class="v31-plot locked"><b>未开垦荒垄</b><p class="tiny muted">开垦需灵石，扩充洞府灵田</p>${i===gd.unlocked?`<button class="btn sm soft" data-v31="unlockPlot">开垦此垄</button>`:''}</div>`;
      if(!pl)return `<div class="v31-plot empty"><b>第 ${i+1} 垄 · 空田</b><p class="tiny muted">土质松软，正宜播种</p><button class="btn sm primary" data-v31="pickSeed" data-plot="${i}">播种灵苗</button></div>`;
      const cd=D.CROP_DEFS.find(c=>c.id===pl.cropId), name=pl.mutant?'变异灵株':(cd?.name||'灵植'), ripe=pl.progress>=100;
      return `<div class="v31-plot ${ripe?'ripe':''}"><div class="v31-card-top"><b>${escH(name)}</b>${pl.mutant?tag('变异','red'):''}</div>
        <div class="progress-track light"><div class="progress-fill" style="width:${Math.min(100,pl.progress)}%"></div></div>
        <div class="tiny muted">长势 ${Math.floor(pl.progress)}% · 周期 ${pl.months} 月</div><div style="min-height:20px">${pl.pest?tag('生虫待除','red'):''}${pl.watered?tag('已浇灌','green'):''}${pl.fertilized?tag('灵肥加持','gold'):''}</div>
        <div class="v31-mini-btns">${ripe?`<button class="btn sm primary" data-v31="harvestPlot" data-plot="${i}">收获</button>`:`<button class="btn sm soft" data-v31="tendPlot" data-k="water" data-plot="${i}">浇灌</button><button class="btn sm soft" data-v31="tendPlot" data-k="fertilize" data-plot="${i}">施肥</button>`}${pl.pest?`<button class="btn sm ink" data-v31="tendPlot" data-k="pest" data-plot="${i}">除虫</button>`:''}</div>
      </div>`;
    }).join('')}</div>
    <section class="card">
      <div class="v31-card-top"><div><h3 class="v31-h3">灵植嫁接 · 培育变异珍品</h3></div><span class="tiny muted">需两垄皆成熟</span></div>
      <p class="v31-desc">选两垄成熟作物进行嫁接（消耗 60 灵石与 1 个月），两株合一化作「变异灵株」，产出菩提子、龙血果等珍稀炼丹主材。</p>
      <div class="btn-grid-2"><select id="graftA" class="v31-select">${gd.plots.map((p,i)=>p?`<option value="${i}">第${i+1}垄 · ${p.mutant?'变异株':D.CROP_DEFS.find(c=>c.id===p.cropId)?.name}（${Math.floor(p.progress)}%）</option>`:'').join('')}</select><select id="graftB" class="v31-select">${gd.plots.map((p,i)=>p?`<option value="${i}">第${i+1}垄 · ${p.mutant?'变异株':D.CROP_DEFS.find(c=>c.id===p.cropId)?.name}（${Math.floor(p.progress)}%）</option>`:'').join('')}</select></div>
      <button class="btn soft block" style="margin-top:8px" data-v31="graftDo">施行嫁接</button>
    </section>
    ${secHead('灵兽灵宠 · 御兽相伴',`${s.pets.list.length} / 12 只`)}
    ${ap?`<div class="callout v31-callout-clean">当前出战：「${escH(ap.name)}」Lv.${ap.level} · 被动助益已生效，战斗中亦会出手助拳。</div>`:''}
    ${s.pets.list.length?s.pets.list.map(p=>{
      const sp=D.PET_SPECIES.find(x=>x.id===p.sp), isAct=s.pets.activeId===p.id;
      return `<div class="card v31-pet-card ${isAct?'active-pet':''}">
        <div class="v31-card-top"><div><h3 class="v31-h3">${escH(p.name)} <small>Lv.${p.level} ${escH(sp.name)}</small></h3></div><div>${isAct?tag('出战中','green'):tag('休整中')} ${tag(sp.elem)}</div></div>
        <div class="v31-kv"><span>战斗力 · 亲密</span><b>${S.petPower(p)} · ${p.bond}/100</b></div>
        <div class="tiny muted">天赋技【${escH(sp.skill)}】｜${escH(sp.passiveText)}</div>
        <div class="v31-pet-rename"><input type="text" maxlength="14" id="petName_${p.id}" placeholder="给它起个新名字" value="${escH(p.name)}" aria-label="灵宠名字"><button class="btn sm soft" data-v31="renamePet" data-id="${p.id}">改名</button></div>
        <div class="v31-mini-btns"><button class="btn sm ${isAct?'soft':'ink'}" data-v31="togglePet" data-id="${p.id}">${isAct?'收回灵兽袋':'令它出战'}</button><button class="btn sm soft" data-v31="feedPet" data-id="${p.id}">喂食灵材 / 兽粮</button></div>
      </div>`;
    }).join(''):emptyState('灵兽苑尚空。可去坊市灵宠摊结缘一只幼崽，或到青荒、东海、幽冥等山野间收服野生灵兽。','兽')}
    <section class="card">
      <div class="v31-card-top"><div><h3 class="v31-h3">坊市灵宠摊 · 结缘幼崽</h3></div><button class="btn sm soft" data-v31="captureLocalPet">在山野收服灵宠</button></div>
      <p class="v31-desc">不同地域出没的灵宠不同；青风狼多居青荒，玄甲龟喜近东海，幽冥影猫常伴血河。你也可直接出资结缘：</p>
      <div class="v31-pet-shop-grid">${D.PET_SPECIES.map(sp=>`<div class="v31-pet-shop-item"><span class="v31-item-glyph sm">${escH(sp.glyph)}</span><b>${escH(sp.name)}</b><small>${escH(sp.passiveText.slice(0,14))}…</small><button class="btn sm soft" data-v31="buyPet" data-id="${sp.id}">${sp.price} 石</button></div>`).join('')}</div>
    </section>`;
}

function renderBountyView(){
  S.syncBountyProgress();
  const b=state.bounties;
  const list=b.list.filter(x=>!x.done||x.taken).sort((a,b)=>Number(b.taken)-Number(a.taken)||a.deadline-b.deadline);
  const canClaim=b.list.filter(x=>S.canClaimBounty(x));
  return `${fateSubtabs31()}
    ${secHead('天机阁悬赏榜','纯自愿揭榜 · 不揭榜无任何损失',`<button class="btn sm soft" data-v31="refreshBounties">换一批榜单</button>`)}
    <div class="callout v31-callout-clean">你身上挂着 <b>${b.activeIds.length} / 3</b> 张腰牌，累计完成 ${b.completed} 桩赏格。揭榜后随时可退回，不留骂名。</div>
    ${canClaim.length?`<div class="v31-claim-strip"><b>有 ${canClaim.length} 张悬赏已可交割领赏</b></div>`:''}
    ${list.map(bn=>{
      const can=S.canClaimBounty(bn), matName=V3.data.MATS_V3.find(m=>m.id===bn.matId)?.name||bn.matId;
      const progressTxt = bn.type==='collect'?`已有素材 ${state.craftMats[bn.matId]||0} / ${bn.matN}（${matName}）`:bn.type==='escort'?`目的地：${V3.getLoc(bn.locId)?.name}（到达即达成）`:`进度 ${Math.min(bn.progress,bn.need)} / ${bn.need}`;
      return `<div class="card v31-bounty-card ${bn.taken?'taken':''}">
        <div class="v31-card-top"><div><span class="v31-eyebrow">${escH(bn.issuer)} · 限 ${Math.max(0,bn.deadline-state.worldMonths)} 月内有效</span><h3 class="v31-h3">${escH(bn.title)}</h3></div>${bn.taken?tag('已揭榜','gold'):tag('凶险 '+bn.danger,bn.danger>=6?'red':'green')}</div>
        <p class="v31-desc">${escH(bn.desc)}</p>
        <div class="v31-kv"><span>${escH(progressTxt)}</span><b>赏格：${bn.rewardStones} 石${bn.rewardRep?` · 声望 +${bn.rewardRep}`:''}</b></div>
        <div class="v31-mini-btns wrap">
          ${!bn.taken?`<button class="btn sm primary" data-v31="acceptBounty" data-id="${bn.id}">揭下此榜</button>`:`
            <button class="btn sm primary" data-v31="claimBounty" data-id="${bn.id}" ${can?'':'disabled'}>${bn.type==='collect'?'交料领赏':'交割领赏'}</button>
            ${bn.type==='hunt'?`<button class="btn sm ink" data-v31="challengeBounty" data-id="${bn.id}">前往讨伐</button>`:''}
            ${bn.type==='escort'||bn.type==='beast'?`<button class="btn sm soft" data-v31="travelBounty" data-id="${bn.id}">赶往 ${escH(V3.getLoc(bn.locId)?.name||'目标地')}</button>`:''}
            <button class="btn sm soft" data-v31="abandonBounty" data-id="${bn.id}">退回腰牌</button>
          `}
        </div>
      </div>`;
    }).join('')||emptyState('本季榜单已揭领一空，点击右上「换一批榜单」或静候数月自会换新。','榜')}`;
}

function renderMarketView(){
  const s=state, curLoc=V3.getLoc(s.currentLoc);
  const goods=D.TRADE_GOODS;
  const stockCount=Object.values(s.market.goods).reduce((a,b)=>a+b.qty,0);
  return `${fateSubtabs31()}
    ${secHead('市井跑商 · 地域行情',`当前立足：${curLoc.name}`)}
    <section class="card v31-market-summary">
      <div class="v31-kv"><span>商货箱总存货 / 累计交易</span><b>${stockCount} 件 / ${s.market.trades} 笔</b></div>
      <div class="v31-kv"><span>跑商累计盈亏</span><b class="${s.market.profit>=0?'tx-plus':'tx-minus'}">${s.market.profit>=0?'+':''}${fmtWan(s.market.profit)} 灵石</b></div>
      <p class="tiny muted" style="margin-top:6px">各地物产丰歉不同，价差极大：例如东海珍珠在东海便宜、到北原可翻倍；西域香料入中原身价倍增。倒买倒卖利润计入「坊市商人」身份！</p>
    </section>
    ${goods.map(g=>{
      const buyP=S.tradeQuote(g.id,s.currentLoc,'buy'), sellP=S.tradeQuote(g.id,s.currentLoc,'sell');
      const st=s.market.goods[g.id], best=goodsBestRegion(g);
      return `<div class="card v31-trade-row">
        <div class="v31-card-top"><div><h3 class="v31-h3" style="font-size:16px">${escH(g.name)}</h3><div class="tiny muted">${escH(g.desc)}</div></div><div class="v31-price-col"><b>${buyP} 石</b><span>买入单价</span></div></div>
        <div class="v31-trade-meta"><span>本地卖出价：<b>${sellP}</b> 石/${escH(g.unit)}</span><span>高价产地参考：${escH(best)}</span>${st?`<span class="tx-plus">持有 ${st.qty} 件（均价 ${Math.round(st.cost/st.qty)}）</span>`:''}</div>
        <div class="v31-mini-btns wrap">
          <button class="btn sm primary" data-v31="buyGoods" data-id="${g.id}" data-q="1">买 1 ${escH(g.unit)}</button>
          <button class="btn sm soft" data-v31="buyGoods" data-id="${g.id}" data-q="10">买 10</button>
          <button class="btn sm ink" data-v31="sellGoods" data-id="${g.id}" data-q="1" ${!st?'disabled':''}>卖 1</button>
          <button class="btn sm soft" data-v31="sellGoods" data-id="${g.id}" data-q="99999" ${!st?'disabled':''}>全卖(${st?st.qty:0})</button>
        </div>
      </div>`;
    }).join('')}`;
}
function goodsBestRegion(g){
  let bestR=null,bestV=0;
  V3.data.REGIONS_V3.forEach(r=>{const v=g.reg[r.id]||1;if(v>bestV){bestV=v;bestR=r;}});
  return bestR?`${bestR.name}（约 ${(bestV*g.base).toFixed(0)} 石）`:'仙城坊市';
}

function renderWonderHubView(){
  const s=state, boards=S.computeJianghuRanks(), cur=boards.find(b=>b.key===ui.wonderBoard)||boards[0];
  return `${travelSubtabs31()}
    ${secHead('风云百业 · 万象江湖','十个新江湖维度，皆可自由往来',`<button class="btn sm soft" data-v31="openHub">打开十境图鉴</button>`)}
    <div class="v31-hub-grid">
      ${[
        ['天机命盘','命格改命 · 星象求签','ming','cult'],['山水雅居','风水陈设 · 煮茶迎客','abode','cave'],
        ['论道赌约','辩经斗文 · 押注切磋','debate','modal'],['市井跑商','地域价差 · 囤货居奇','market','fate'],
        ['灵宠养成','收服喂养 · 出战护主','garden','cave'],['藏宝堪舆','残片拼合 · 破五行机关','treasureBag','bag'],
        ['梦境太虚','前世回响 · 故人入梦','dream','ming'],['说书自传','江湖话本 · 此生行状','saga','modal'],
        ['灵植嫁接','六垄耕耘 · 变异奇珍','garden','cave'],['天机悬赏','自愿揭榜 · 风云五榜','bounty','fate']
      ].map(([t,sub,k,kind],i)=>`<button class="v31-hub-tile" data-v31="hubGo" data-k="${k}" data-kind="${kind}"><span class="v31-hub-num">${String(i+1).padStart(2,'0')}</span><b>${t}</b><small>${sub}</small></button>`).join('')}
    </div>
    ${secHead('说书人茶摊','把你真实的一生讲成评书',`<button class="btn sm soft" data-v31="openSagaModal" data-t="ballad">听书 / 自传</button>`)}
    <section class="card">
      <p class="v31-desc">茶楼里的醒木一响，说的正是你的故事——正邪名望不同，坊间传唱的话本也截然不同。还可一键生成并下载你的古风《此生行状》。</p>
    </section>
    ${secHead('百晓生 · 江湖风云榜','与天下真实修士同台排名')}
    <div class="v31-chip-wrap v31-board-tabs">${boards.map(b=>`<button class="v31-chip-btn ${cur.key===b.key?'active':''}" data-v31="boardPick" data-k="${b.key}">${escH(b.title.slice(0,4))}</button>`).join('')}</div>
    <section class="card">
      <div class="v31-kv"><span>${escH(cur.title)} · 你的座次</span><b>${s.bounties.rankHidden?'隐世不列榜（真实第 '+cur.playerRank+'）':'第 '+cur.playerRank+' 位'}</b></div>
      <div class="tiny muted" style="margin-bottom:8px">计量：${escH(cur.unit)} · 榜单随 NPC 生老病死与修为突破实时变化</div>
      <div class="v31-rank-list">${cur.rows.map(r=>`<div class="v31-rank-row ${r.isPlayer?'me':''}"><span class="v31-rank-no ${r.rank<=3?'top':''}">${r.rank}</span><div class="v31-rank-main"><b>${escH(r.name)}</b><small>${escH(r.sub)}</small></div><span class="v31-rank-score">${escH(r.displayScore)}</span></div>`).join('')}</div>
      <button class="btn soft block" style="margin-top:10px" data-v31="toggleRankHide">${s.bounties.rankHidden?'撤销压榜，亮出真名':'托百晓生压榜（隐藏名次，更显低调）'}</button>
    </section>`;
}

function renderTreasureBagHtml(){
  const s=state, t=s.treasure, fn=S.fragNames();
  return `<section class="card v31-treasure-box" id="treasureBagCard">
    <div class="v31-card-top"><div><span class="v31-eyebrow">堪舆寻宝 · 非主线奇遇</span><h3 class="v31-h3">藏宝残片与藏宝图匣</h3></div><span class="v31-pill gold">已探得 ${t.found} 处</span></div>
    <div class="v31-frag-row">
      ${Object.keys(fn).map(k=>`<div class="v31-frag-chip"><b>${t.frags[k]||0}</b><span>${escH(fn[k])}</span></div>`).join('')}
    </div>
    <p class="tiny muted">三类残片各 1 张可拼成一张完整藏宝图。残片可在战后搜获、秘藏附赠，或在下方黑市收购。要拼合后需亲赴目标地点堪舆定位、破解五行生门。</p>
    <div class="btn-grid-2"><button class="btn primary" data-v31="combineMap">拼合藏宝图</button><button class="btn soft" data-v31="buyFrag">黑市购残片 · 90石</button></div>
    ${t.maps.length?`<div class="v31-map-list">${t.maps.map(mp=>`<div class="v31-map-item"><div><b>${escH(mp.title)}</b><p class="tiny muted">指向【${escH(V3.getLoc(mp.targetLocId).name)}】· ${mp.status==='located'?'已定位，待破机关':'待实地堪舆'} · 题诗「${escH(mp.clue)}」</p></div><button class="btn sm ink" data-v31="openTreasure" data-id="${mp.id}">勘舆破关</button></div>`).join('')}</div>`:emptyState('图匣中尚无完整藏宝图，不妨先拼合三类残片试试手气。','图')}
  </section>`;
}

/* ============ 四、渲染函数桥接（保留既有 V3 子视图与测试选择器） ============ */
const _rc31 = renderCult;
renderCult = function(){
  if(state?.created && ui.cultView==='ming')return `<div class="tab-page">${renderMingDreamView()}</div>`;
  return replaceFirstSubtabs(_rc31(), cultSubtabs31(), true);
};
window.renderCult = renderCult;

const _rtr31 = renderTravel;
renderTravel = function(){
  if(state?.created && ui.travelView==='wonder')return `<div class="tab-page">${renderWonderHubView()}</div>`;
  let html=_rtr31();
  html=replaceFirstSubtabs(html, travelSubtabs31(), true);
  if(ui.travelView==='map'||!ui.travelView){
    // 在当前所在地卡片顶部加一条「红尘百业」快捷行动带，10 秒看懂自由玩法
    const quick=`<div class="v31-quick-strip"><span class="v31-quick-lbl">此地亦可</span><button data-v31="openDebate" data-id="">论道赌约</button><button data-v31="goMarketFromMap">市井跑商</button><button data-v31="goBountyFromMap">天机悬赏</button><button data-v31="openSagaModal" data-t="ballad">听说书</button></div>`;
    if(html.includes('<div class="v3-loc-actions">'))html=html.replace('<div class="v3-loc-actions">',quick+'<div class="v3-loc-actions">');
  }
  return html;
};
window.renderTravel = renderTravel;

const _rf31 = renderFate;
renderFate = function(){
  if(state?.created){
    if(ui.fateView==='bounty')return `<div class="tab-page">${renderBountyView()}</div>`;
    if(ui.fateView==='market')return `<div class="tab-page">${renderMarketView()}</div>`;
  }
  return replaceFirstSubtabs(_rf31(), fateSubtabs31(), true);
};
window.renderFate = renderFate;

const _rcave31 = renderCave;
renderCave = function(){
  if(state?.created){
    if(caveTab==='abode')return `<div class="tab-page">${renderAbodeView()}</div>`;
    if(caveTab==='garden')return `<div class="tab-page">${renderGardenPetView()}</div>`;
  }
  return replaceFirstSubtabs(_rcave31(), caveSubtabs31(), true);
};
window.renderCave = renderCave;

const _rbag31 = renderBag;
renderBag = function(){
  const base=_rbag31();
  if(!state?.created)return base;
  return base.replace(/<\/div>\s*$/, '') + `<div style="margin-top:10px">${renderTreasureBagHtml()}</div></div>`;
};
window.renderBag = renderBag;

// 背包顶部小入口：既可先看行囊也可直达藏宝图匣
// 在 openNpcModal 内补充「坐而论道」「斗法赌约」按钮
const _npcModal31 = V3.openNpcModal;
if(_npcModal31){
  const wrapNpc=function(id,...rest){
    const r=_npcModal31.call(V3,id,...rest);
    try{
      const n=V3.getNpc(id), mb=document.querySelector('#modalRoot .modal-sheet .modal-body');
      if(n&&n.alive&&mb&&!mb.querySelector('.v31-npc-extra')){
        const div=document.createElement('div');div.className='v31-npc-extra btn-grid-2';
        div.innerHTML=`<button class="btn soft" data-v31="openDebate" data-id="${escH(n.id)}">坐而论道 · 辩经</button><button class="btn ink" data-v31="openWager" data-id="${escH(n.id)}">斗法赌约 · 切磋</button>`;
        mb.appendChild(div);
      }
    }catch(_){}
    return r;
  };
  V3.openNpcModal=wrapNpc;
  if(window.openNpcModal)window.openNpcModal=wrapNpc;
}

/* ============ 五、独立弹窗：梦境、论道、赌约、藏宝、话本自传、十境总览 ============ */
function openHubModal(){
  const items=[
    ['01','天机命格与星象','先天命格十种，星象三月一换；可推演改命、摇签问运。','cult','ming'],
    ['02','山水雅居风水局','购置八类雅器、触发风水格局，煮茶对弈、好友登门。','cave','abode'],
    ['03','论道辩经与赌约','性格立场影响辩经，论据牌克制博弈；或押灵石斗法。','modal','debate'],
    ['04','市井跑商行情','十二种商货地域价差悬殊，低买高卖自然成为大商人。','fate','market'],
    ['05','灵宠收服与助战','八种灵宠，喂食升阶、命名、出战助战与被动护佑。','cave','garden'],
    ['06','藏宝堪舆机关','三类残片拼图，实地寻龙点穴，破解五行相生机关。','bag','bag'],
    ['07','梦境与前世回响','太虚入梦遇前世道影、已故故人（梦中相逢不复活）。','cult','ming'],
    ['08','说书话本与自传','你的真实事迹编成评书唱词，自动生成此生行状可下载。','modal','saga'],
    ['09','灵植园与嫁接','六垄灵田种三十种素材，嫁接变异产珍奇灵药。','cave','garden'],
    ['10','天机悬赏与风云榜','自愿揭榜的赏格与五张实时江湖排行榜。','fate','bounty']
  ];
  openModal(modalShell('万象江湖 · 十境新图','3.1 自由修真世界增补 · 全部非强制可玩',
    `<p class="v31-desc">这十桩新玩法都已在世界里自行运转：你不点开，它们也照常更替；你随手点开一样，就能立刻扎进去玩。</p><div class="v31-modal-hub">${items.map(([num,t,dsc,kind,target])=>`<div class="v31-mh-card"><span class="v31-mh-no">${num}</span><div class="v31-mh-body"><b>${t}</b><p>${dsc}</p></div><button class="btn sm soft" data-v31="hubJump" data-kind="${kind}" data-target="${target}">前往</button></div>`).join('')}</div>`));
}
function hubJump(kind,target){
  closeModal();
  if(kind==='cult'){currentTab='cult';ui.cultView=target;renderGame();}
  else if(kind==='cave'){currentTab='cave';caveTab=target;renderGame();}
  else if(kind==='fate'){currentTab='fate';ui.fateView=target;renderGame();}
  else if(kind==='bag'){currentTab='bag';renderGame();setTimeout(()=>{document.getElementById('treasureBagCard')?.scrollIntoView({behavior:'smooth',block:'start'});},80);}
  else if(kind==='modal'){if(target==='debate')openDebateModal('');else openSagaModal('ballad');}
}

function openDreamModal(){
  const pd=state.dreams.pending;
  if(!pd){enterDream('');}
  const d=state.dreams.pending;
  if(!d)return;
  openModal(modalShell(d.title,'太虚幻境 · 似真似幻',
    `<div class="card v31-dream-card"><div class="v31-poem">梦</div><div class="v31-prose">${escH(d.text)}</div></div>`+
    d.choices.map((c,i)=>`<button class="choice-btn v31-choice-clean" data-v31="dreamPick" data-i="${i}"><div><b>${escH(c.label)}</b><small>${escH(c.desc)}</small></div><span class="v31-arrow">›</span></button>`).join('')));
}
function openDreamPicker(){
  const opts=S.buildDreamOptions();
  openModal(modalShell('择梦而游','太虚梦境诸多，今夜想去哪一处？',
    opts.map(o=>`<button class="choice-btn v31-choice-clean" data-v31="dreamForced" data-k="${escH(o.key)}"><b>${escH(o.title)}</b><span class="v31-arrow">›</span></button>`).join('')+`<p class="tiny muted" style="margin-top:8px">择梦亦会进入梦境场景，最终抉择与收益仍由你醒来前的回答决定。</p>`));
}

function openDebateModal(npcId){
  const st=state.debate;
  if(st.active){
    const d=st.active;
    openModal(modalShell('坐而论道 · 三局两胜',`${d.npcName} 对阵 ${state.name}`,
      `<div class="card v31-debate-score"><div class="v31-ds-col"><b>${d.myScore}</b><span>我方论点分</span></div><div class="v31-ds-mid">第 ${Math.min(3,d.round)} / 3 局</div><div class="v31-ds-col"><b>${d.aiScore}</b><span>${escH(d.npcName)}</span></div></div>
       <div class="callout v31-callout-clean">${escH(d.lastResult)}</div>
       ${secHead(d.topicTitle,'请选择一张论据牌打出（克制对方牌额外 +3 力）')}
       ${D.DEBATE_CARDS.map(c=>{const beaten=D.DEBATE_CARDS.find(x=>x.id===c.beats);return `<button class="v31-debate-card" data-v31="debateCard" data-id="${c.id}"><div><b>${escH(c.name)}</b><small>「${escH(c.motto)}」· 克【${beaten.name}】</small></div><span class="v31-card-pow">力 ${c.power}</span></button>`;}).join('')}`));
    return;
  }
  const npcs=state.npcs.filter(n=>n.alive).sort((a,b)=>(b.location===state.currentLoc)-(a.location===state.currentLoc)||b.favor-a.favor).slice(0,16);
  const sel=npcId&&npcs.some(n=>n.id===npcId)?npcId:npcs[0]?.id;
  openModal(modalShell('论道辩经与斗法赌约','以文会友，或以武结缘',
    `<div class="subtabs v31-sub2-clean"><button class="active" data-v31="noop">坐而论道 · 辩经</button><button data-v31="openWager" data-id="${escH(npcId||sel||'')}">斗法赌约</button></div>`+
    `<div class="v31-form-row"><label>论道对象</label><select id="debNpcSel" class="v31-select">${npcs.map(n=>`<option value="${n.id}" ${n.id===sel?'selected':''}>${escH(n.name)}（${escH(n.personality)} · ${REALMS[n.realmIdx].name}）</option>`).join('')}</select></div>`+
    `<div class="v31-topic-list">${D.DEBATE_TOPICS.map(t=>`<div class="card v31-topic-card"><b>${escH(t.title)}</b><div class="tiny muted" style="margin:4px 0">甲：${escH(t.a)}<br>乙：${escH(t.b)}<br>丙：${escH(t.c)}</div><button class="btn sm primary" data-v31="startDebateBtn" data-topic="${t.id}">以此题开辩</button></div>`).join('')}</div>`));
}
function startDebateFromModal(topicId){
  const sel=document.getElementById('debNpcSel'), id=sel?sel.value:'';
  const r=S.startDebate(id,topicId);
  if(!r.ok){toast(r.text);return;}
  openDebateModal(id);
}
function openWagerModal(npcId){
  const npcs=state.npcs.filter(n=>n.alive&&!state.partners.includes(n.id)).sort((a,b)=>(b.location===state.currentLoc)-(a.location===state.currentLoc)||b.favor-a.favor).slice(0,16);
  const sel=npcId&&npcs.some(n=>n.id===npcId)?npcId:npcs[0]?.id||'';
  openModal(modalShell('斗法赌约 · 擂台切磋','押注托管，胜者赢取双倍彩头；点到为止或立生死状',
    `<div class="v31-form-row"><label>赌约对手</label><select id="wagerNpcSel" class="v31-select">${npcs.map(n=>`<option value="${n.id}" ${n.id===sel?'selected':''}>${escH(n.name)}（${REALMS[n.realmIdx].name} ${n.layer}层 · ${escH(n.personality)}）</option>`).join('')}</select></div>
     <div class="v31-form-row"><label>押注灵石</label><div class="v31-chip-wrap"><button class="v31-chip-btn" data-v31="setStakePreset" data-v="50">50 石</button><button class="v31-chip-btn" data-v31="setStakePreset" data-v="200">200 石</button><button class="v31-chip-btn" data-v31="setStakePreset" data-v="800">800 石</button></div><input type="number" id="wagerStake" class="v31-input" min="10" max="100000" value="100" aria-label="押注灵石数"></div>
     <div class="v31-form-row"><label>赌约性质</label><div class="v31-two-opts"><label class="v31-radio"><input type="radio" name="wagerMode" value="friendly" checked> 友好切磋（点到为止，不结死仇）</label><label class="v31-radio"><input type="radio" name="wagerMode" value="lethal"> 生死状（胜者通吃，败者可能陨落）</label></div></div>
     <div class="callout v31-callout-clean">提示：战斗中若你战败，除押注归对方外，还需自行疗伤。论道与赌约皆为江湖消遣，不绑定任何主线。</div>`,
     `<button class="btn primary block" data-v31="startWagerBtn">立下赌约 · 登台斗法</button>`));
}

function openTreasureModal(mapId){
  const mp=state.treasure.maps.find(x=>x.id===mapId);
  if(!mp){safeResultModal('图匣','这张藏宝图的造化已经落入你的囊中。');return;}
  const loc=V3.getLoc(mp.targetLocId);
  let inner='';
  if(mp.status==='ready'){
    inner=`${kv('藏宝地点',loc.name+(state.currentLoc===mp.targetLocId?'（已抵达）':'（尚未抵达）'))}${kv('图上题诗','「'+mp.clue+'」')}
      <p class="v31-desc" style="margin-top:8px">你已在${state.currentLoc===mp.targetLocId?'此处':'当地'}踏勘，依题诗与风水之势，宝物入口最可能藏在哪一处？（选错仅多耗 1 月与少量脚力，可重试）</p>`+
      mp.surveyOptions.map((s,i)=>`<button class="choice-btn v31-choice-clean" data-v31="surveyDo" data-id="${mp.id}" data-i="${i}"><b>${escH(s)}</b><span class="v31-arrow">›</span></button>`).join('');
  }else{
    inner=`<div class="callout v31-callout-clean">暗门已寻获！机关五行生门谜题如下：</div><div class="card v31-prose-card"><div class="v31-prose">${escH(mp.mechPrompt)}</div></div>`+
      mp.mechOptions.map((s,i)=>`<button class="v31-mech-btn" data-v31="mechDo" data-id="${mp.id}" data-i="${i}"><span class="v31-seal-badge sm">${escH(s)}</span>推入「${escH(s)}」行生门</button>`).join('');
  }
  const foot=`<div class="btn-grid-2"><button class="btn soft" data-v31="travelTreasure" data-loc="${loc.id}">前往 ${escH(loc.name)}</button><button class="btn ink" data-v31="closeModal">收起图卷</button></div>`;
  openModal(modalShell('藏宝图 · '+mp.title,mp.status==='located'?'已勘明方位 · 破解机关':'实地堪舆 · 寻龙点穴',inner,foot));
}

function openSagaModal(tab='ballad'){
  ui.sagaTab=tab;
  const isB=tab!=='bio';
  let r=null;if(isB){r=S.generateBallad();ui.lastBallad=r;}
  const bio=!isB?S.generateBiography():null;
  const body = `<div class="subtabs v31-sub2-clean"><button class="${isB?'active':''}" data-v31="openSagaModal" data-t="ballad">听书人话本</button><button class="${!isB?'active':''}" data-v31="openSagaModal" data-t="bio">此生行状自传</button></div>`+
    (isB?`<div class="card v31-saga-card"><div class="v31-saga-title">${escH(r.variant)} · 评${escH(state.name)}传</div><div class="v31-poem">${escH(r.poem)}</div><div class="v31-prose v31-saga-body">${escH(r.body)}</div></div>`:
      `<div class="card v31-saga-card"><div class="v31-prose v31-saga-body">${escH(bio.text)}</div></div>`);
  openModal(modalShell(isB?'听书人话本':'人物自传 · 此生行状',isB?'以你真实人生印记改编 · 每次重听随境遇更新':'可一键复制或下载为 .txt 留存',body,
    `<div class="btn-grid-2"><button class="btn soft" data-v31="copySaga">复制全文</button><button class="btn primary" data-v31="downloadSaga">下载 .txt 留存</button></div>`));
}
function currentSagaText(){
  if(ui.sagaTab==='bio')return S.generateBiography().text;
  const b=ui.lastBallad||S.generateBallad();return `${b.variant}\n\n定场诗：\n${b.poem}\n\n${b.body}`;
}
function downloadTextFile(filename,text){
  try{
    const blob=new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    state.saga.exported++;saveState();toast('已开始下载：'+filename);return true;
  }catch(e){toast('当前环境不支持直接下载，请使用「复制全文」');return false;}
}

/* ============ 六、点击与输入统一代理（data-v31 命名空间，与 V2/V3 互不干扰） ============ */
document.addEventListener('click',e=>{
  if(!e.target||!e.target.closest)return;
  const b=e.target.closest('[data-v31]');if(!b||b.disabled)return;
  const a=b.dataset.v31,d=b.dataset;
  switch(a){
    case 'noop':return;
    case 'closeModal':closeModal();renderGame();return;
    case 'openHub':openHubModal();return;
    case 'hubGo':{
      const k=d.k,kind=d.kind;closeModal();
      if(kind==='cult'){currentTab='cult';ui.cultView=k;renderGame();}
      else if(kind==='cave'){currentTab='cave';caveTab=k;renderGame();}
      else if(kind==='fate'){currentTab='fate';ui.fateView=k;renderGame();}
      else if(kind==='bag'){if(window.gotoTreasureBag32)window.gotoTreasureBag32();else{currentTab='bag';renderGame();setTimeout(()=>document.getElementById('treasureBagCard')?.scrollIntoView({block:'start'}),80);}}
      else if(kind==='ming'){currentTab='cult';ui.cultView='ming';renderGame();setTimeout(()=>{if(k==='dream')enterDream('');},120);}
      else if(kind==='modal'){if(k==='debate')openDebateModal('');else openSagaModal('ballad');}
      return;
    }
    case 'hubJump':hubJump(d.kind,d.target);return;
    case 'cultMing':ui.cultView='ming';renderGame();return;
    case 'travelWonder':ui.travelView='wonder';renderGame();return;
    case 'fateNew':ui.fateView=d.v;renderGame();return;
    case 'caveTab31':caveTab=d.sub;renderGame();return;
    case 'boardPick':ui.wonderBoard=d.k;renderGame();return;
    case 'toggleHighlight':{
      state.textHighlight = state.textHighlight===false ? true : false;
      saveState(); if(typeof openSettings==='function')openSettings(); renderGame();
      toast(state.textHighlight!==false?'古风词色高亮已开启':'已切换为素净纯墨文字');
      return;
    }
    case 'toggleRankHide':state.bounties.rankHidden=!state.bounties.rankHidden;saveState();renderGame();toast(state.bounties.rankHidden?'百晓生已为你隐去榜上真名':'你的真名重回风云榜');return;
    // 命格
    case 'divineMing':{const r=S.divineMingge(d.id||'');if(r.ok)safeResultModal('命盘重排 · 改换命格',r.text);return;}
    case 'drawFortune':{const r=S.drawFortune();if(r.ok){safeResultModal(r.label,'签诗：'+r.poem+'\n\n解签：'+r.effect);}return;}
    case 'enterDream':{const r=S.enterDream(d.k||'');if(r.ok)openDreamModal();else toast(r.text);return;}
    case 'openDreamPicker':openDreamPicker();return;
    case 'dreamForced':{S.enterDream(d.k);openDreamModal();return;}
    case 'dreamPick':{const r=S.resolveDream(ic(d.i,0,2));if(r.ok){openModal(modalShell('梦醒时分 · 黄粱初回',r.title,`<div class="card v31-prose-card"><div class="v31-prose">${escH(r.text)}</div></div>`,`<button class="btn primary block" data-v31="closeModal">回神入红尘</button>`));}else toast(r.text);return;}
    // 雅居
    case 'buyFurn':{const r=S.buyFurnish(d.id);if(!r.ok&&r.text)toast(r.text);return;}
    case 'placeFurn':S.togglePlaceFurnish(d.id);return;
    case 'unplaceFurn':S.togglePlaceFurnish(d.id);return;
    case 'leisure':{const r=S.enjoyLeisure(d.k);safeResultModal('山居闲情 · 岁月清欢',r.text);return;}
    // 论道与赌约
    case 'openDebate':openDebateModal(d.id||'');return;
    case 'openWager':openWagerModal(d.id||'');return;
    case 'startDebateBtn':startDebateFromModal(d.topic);return;
    case 'debateCard':{const r=S.debateMove(d.id);if(r.finished){safeResultModal(r.win?'论道得胜 · 满座叹服':'论道终局 · 亦有所得',r.text);}else openDebateModal('');return;}
    case 'setStakePreset':{const inp=document.getElementById('wagerStake');if(inp)inp.value=d.v;return;}
    case 'startWagerBtn':{
      const sel=document.getElementById('wagerNpcSel'), stakeEl=document.getElementById('wagerStake');
      const lethal=document.querySelector('input[name="wagerMode"]:checked')?.value==='lethal';
      const r=S.startWagerDuel(sel?sel.value:'',stakeEl?Number(stakeEl.value):100,lethal);
      if(r.ok){closeModal();toast('赌约已立！论剑台上，生死各安天命。');}else toast(r.text||'无法开擂');
      return;
    }
    // 跑商
    case 'buyGoods':S.buyTradeGood(d.id,ic(d.q,1,99999));return;
    case 'sellGoods':S.sellTradeGood(d.id,ic(d.q,1,99999));return;
    case 'goMarketFromMap':currentTab='fate';ui.fateView='market';renderGame();return;
    case 'goBountyFromMap':currentTab='fate';ui.fateView='bounty';renderGame();return;
    // 灵宠与灵植
    case 'buyPet':{const r=S.buyPet(d.id);if(r.ok)safeResultModal('灵宠结缘',r.text);return;}
    case 'captureLocalPet':{const r=S.capturePet(state.currentLoc);safeResultModal(r.ok?'收服灵宠！':'灵宠遁走了',r.text);return;}
    case 'feedPet':{const r=S.feedPet(d.id,'');if(!r.ok)toast(r.text);else toast(r.text);return;}
    case 'togglePet':S.setActivePet(d.id);return;
    case 'renamePet':{const el=document.getElementById('petName_'+d.id);if(S.renamePet(d.id,el?el.value:''))toast('灵宠名字已改');return;}
    case 'unlockPlot':{const r=S.unlockPlot();if(!r.ok)toast(r.text);return;}
    case 'pickSeed':openSeedModal(ic(d.plot,0,5));return;
    case 'plantSeedDo':{closeModal();const r=S.plantCrop(ic(d.plot,0,5),d.crop);if(r.ok)safeResultModal('播种入土',r.text);else toast(r.text);return;}
    case 'tendPlot':{const r=S.tendPlot(ic(d.plot,0,5),d.k);if(r.ok){saveState();renderGame();toast(r.text);}else toast(r.text);return;}
    case 'harvestPlot':{const r=S.harvestPlot(ic(d.plot,0,5));safeResultModal(r.ok?'灵植丰收':'尚未成熟',r.text);return;}
    case 'graftDo':{const i=Number(document.getElementById('graftA')?.value||0),j=Number(document.getElementById('graftB')?.value||0);const r=S.graftCrops(i,j);if(r.ok)safeResultModal('灵植嫁接',r.text);else toast(r.text);return;}
    // 藏宝
    case 'combineMap':{const r=S.combineTreasureMap();safeResultModal(r.ok?'藏宝图拼合成功':'残片不足',r.text);return;}
    case 'buyFrag':{const r=S.buyTreasureFrag();if(r.ok)toast('购得一张「'+S.fragNames()[r.kind]+'」');return;}
    case 'openTreasure':openTreasureModal(d.id);return;
    case 'travelTreasure':{closeModal();const r=V3.travelTo(d.loc);if(r&&r.needConfirm)toast('凶险之地需确认路途风险');return;}
    case 'surveyDo':{const r=S.surveyTreasure(d.id,ic(d.i,0,2));if(r.ok){toast('堪舆成功，发现暗门！');openTreasureModal(d.id);}else{safeResultModal('堪舆未中',r.text);}return;}
    case 'mechDo':{const r=S.unlockTreasureMechanism(d.id,ic(d.i,0,4));if(r.ok){openModal(modalShell('生门洞开 · 满载而归',mpTitleSafe(),`<div class="card v31-prose-card"><div class="v31-prose">${escH(r.text)}</div></div>`,`<button class="btn primary block" data-v31="closeModal">收下宝物</button>`));}else{safeResultModal('机关受挫',r.text);}return;}
    // 话本与自传
    case 'openSagaModal':openSagaModal(d.t||'ballad');return;
    case 'copySaga':{
      const txt=currentSagaText();
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>toast('话本全文已复制到剪贴板')).catch(()=>fallbackCopy(txt));
      else fallbackCopy(txt);
      return;
    }
    case 'downloadSaga':downloadTextFile(`${state.name}-此生行状.txt`,currentSagaText());return;
    // 悬赏
    case 'refreshBounties':S.refreshBounties(true);return;
    case 'acceptBounty':{const r=S.acceptBounty(d.id);if(!r.ok)toast(r.text);else toast(r.text);return;}
    case 'abandonBounty':{const r=S.abandonBounty(d.id);toast(r.text);return;}
    case 'claimBounty':{const r=S.claimBounty(d.id);if(r.ok)safeResultModal('天机阁交割赏金',r.text);return;}
    case 'challengeBounty':{closeModal();const r=S.challengeBounty(d.id);if(!r.ok)toast(r.text);return;}
    case 'travelBounty':{const bn=state.bounties.list.find(x=>x.id===d.id);if(bn){closeModal();V3.travelTo(bn.locId);if(currentTab!=='travel'){currentTab='fate';ui.fateView='bounty';}renderGame();toast(`已动身前往 ${V3.getLoc(bn.locId).name}，抵达后记得回来交割领赏。`);}return;}
  }
});
function mpTitleSafe(){return '五行机关已破';}
function fallbackCopy(txt){
  try{const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('话本全文已复制');}catch(_){toast('复制受限，可直接使用「下载 .txt 留存」');}
}
function openSeedModal(plot){
  openModal(modalShell('挑选灵苗播种',`第 ${plot+1} 垄灵田 · 收获物直达药性素材匣`,
    D.CROP_DEFS.map(cd=>`<div class="card v31-seed-row"><div><b>${escH(cd.name)}</b><span class="v31-pill green">产 ${escH(V3.data.MATS_V3.find(m=>m.id===cd.matId)?.name||cd.matId)}</span><p class="tiny muted" style="margin-top:3px">${escH(cd.desc)}</p><div class="tiny pine-text">周期约 ${cd.months} 个月 · 种苗 ${cd.seedPrice} 灵石</div></div><button class="btn sm primary" data-v31="plantSeedDo" data-plot="${plot}" data-crop="${cd.id}">播种</button></div>`).join('')));
}

// 暴露常用 3.1 UI API
Object.assign(window,{
  openV31Hub:openHubModal,openDebateModal,openWagerModal,openSagaModal,openTreasureModal,openDreamModal,
  getV31LastBallad:()=>ui.lastBallad
});
V3.openV31Hub=openHubModal;V3.openSagaModal=openSagaModal;V3.openDebateModal=openDebateModal;V3.openWagerModal=openWagerModal;V3.openTreasureModal=openTreasureModal;
V3.renderTreasureBagHtml=renderTreasureBagHtml;window.gotoTreasureBag32=null;

/* 启动合并 3.1 默认字段并刷新一次界面（此时 V3 已完成首次启动） */
try{
  if(state){V3.v31.mergeV31Fields(state);renderHeader();renderGame();}
}catch(e){ if(window.__V31_DEBUG)console.warn(e); }
})();
