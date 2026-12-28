/* V3.1 模块二：万象江湖十项系统核心逻辑（存档清洗、属性联动、月度演化、战斗与时间钩子） */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = V3.v31d, U = V3.util, fmtWan = D.fmtWan;
const num = (v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d;};
const ic = (v,a,b)=>Math.max(a,Math.min(b,Math.round(num(v,a))));
const rnd = ()=>state ? V3.v3Rand(state) : Math.random();
const ri = (a,b)=>Math.floor(rnd()*(b-a+1))+a;
const pick = arr => arr[Math.floor(rnd()*arr.length)];
const uid = p => String(p||'v31')+'_'+Math.floor(rnd()*1e9).toString(36)+(Date.now()%1000).toString(36);
const getMing = s => D.MINGGE_DEFS.find(x=>x.id===((s||state).mingge?.id)) || D.MINGGE_DEFS.find(x=>x.id==='fude');
const getOmen = s => D.SKY_OMENS.find(o=>o.id===(s||state).mingge?.omenId) || D.SKY_OMENS[7];

function defaultV31(){
  return {
    mingge:{id:'fude',omenId:'pinghe',omenUntil:4,luck:0,luckUntil:0,divinations:0,hexagrams:[]},
    abode:{owned:[],slots:[null,null,null,null,null,null],visits:[],leisureCount:0},
    debate:{wins:0,losses:0,duels:0,active:null},
    market:{goods:{},profit:0,trades:0,caravans:0},
    pets:{list:[],activeId:null,nextSeq:1},
    treasure:{frags:{fragA:0,fragB:0,fragC:0},maps:[],found:0},
    dreams:{seen:0,fragments:0,history:[]},
    garden:{plots:[null,null,null,null,null,null],unlocked:2},
    bounties:{list:[],activeIds:[],completed:0,lastRefresh:0,rankHidden:false},
    saga:{heard:0,exported:0}
  };
}
V3.defaultV31 = defaultV31;

function mergeV31Fields(out){
  if(!out||typeof out!=='object')return out;
  if(typeof out.textHighlight!=='boolean')out.textHighlight=true;
  const def = defaultV31(), raw = out;
  const src = (k)=> (out[k] && typeof out[k]==='object' && !Array.isArray(out[k])) ? out[k] : {};
  const m = src('mingge');
  out.mingge = {id:D.MINGGE_DEFS.some(x=>x.id===m.id)?m.id:pickBySeedId(out),omenId:D.SKY_OMENS.some(x=>x.id===m.omenId)?m.omenId:'pinghe',omenUntil:Math.max(ic(m.omenUntil,1,1e9),num(out.worldMonths,1)+1),luck:ic(m.luck,0,100),luckUntil:ic(m.luckUntil,0,1e9),divinations:ic(m.divinations,0,1e6),hexagrams:Array.isArray(m.hexagrams)?m.hexagrams.filter(x=>typeof x==='string').slice(0,12):[]};
  const a = src('abode');
  out.abode = {owned:Array.from(new Set((Array.isArray(a.owned)?a.owned:[]).filter(id=>D.FURNISH_DEFS.some(f=>f.id===id)))).slice(0,8),
    slots:Array.from({length:6},(_,i)=>{const id=Array.isArray(a.slots)?a.slots[i]:null;return D.FURNISH_DEFS.some(f=>f.id===id)?id:null;}),
    visits:Array.isArray(a.visits)?a.visits.filter(v=>v&&typeof v.text==='string').slice(0,20).map(v=>({npcId:String(v.npcId||''),name:String(v.name||'访客').slice(0,16),month:ic(v.month,1,1e9),text:String(v.text).slice(0,140)})):[],leisureCount:ic(a.leisureCount,0,1e6)};
  out.abode.slots.forEach(id=>{if(id&&!out.abode.owned.includes(id))out.abode.owned.push(id);});
  const db = src('debate');
  out.debate = {wins:ic(db.wins,0,1e6),losses:ic(db.losses,0,1e6),duels:ic(db.duels,0,1e6),active:null};
  const mk = src('market');
  const goods = {};
  D.TRADE_GOODS.forEach(g=>{const v=mk.goods&&mk.goods[g.id];const q=v?ic(v.qty,0,99999):0;if(q>0)goods[g.id]={qty:q,cost:Math.max(0,Math.min(1e12,num(v.cost,q*g.base)))};});
  out.market = {goods,profit:Math.max(-1e9,Math.min(1e12,num(mk.profit,0))),trades:ic(mk.trades,0,1e7),caravans:ic(mk.caravans,0,1e6)};
  const pt = src('pets');
  const plist = (Array.isArray(pt.list)?pt.list:[]).filter(p=>p&&D.PET_SPECIES.some(s=>s.id===p.sp)).slice(0,12).map((p,i)=>({id:String(p.id||('pet_'+i+'_'+ic(p.level,1,99))).slice(0,40),sp:p.sp,name:String(p.name||D.PET_SPECIES.find(s=>s.id===p.sp).name).slice(0,14),level:ic(p.level,1,30),exp:ic(p.exp,0,1e6),bond:ic(p.bond,20,100),obtainedMonth:ic(p.obtainedMonth,1,1e9)}));
  const actId = plist.some(p=>p.id===pt.activeId)?pt.activeId:(plist[0]?.id||null);
  out.pets = {list:plist,activeId:actId,nextSeq:Math.max(ic(pt.nextSeq,1,1e7),plist.length+1)};
  const tr = src('treasure');
  out.treasure = {frags:{fragA:ic(tr.frags?.fragA,0,99),fragB:ic(tr.frags?.fragB,0,99),fragC:ic(tr.frags?.fragC,0,99)},
    maps:(Array.isArray(tr.maps)?tr.maps:[]).filter(mp=>mp&&typeof mp.id==='string'&&D.TREASURE_KINDS.some(k=>k.id===mp.kind)).slice(0,8).map(mp=>{
      const kd=D.TREASURE_KINDS.find(k=>k.id===mp.kind);
      return {id:String(mp.id).slice(0,40),kind:mp.kind,title:String(mp.title||kd.name).slice(0,30),targetLocId:V3.getLoc(mp.targetLocId)?mp.targetLocId:'qingshi',clue:String(mp.clue||kd.poemHint).slice(0,60),surveyOptions:kd.surveys.slice(),surveyIdx:kd.surveyIdx,mechPrompt:String(mp.mechPrompt||'').slice(0,80),mechOptions:Array.isArray(mp.mechOptions)?mp.mechOptions.slice(0,5).map(x=>String(x)):['金','木','水','火','土'],mechIdx:ic(mp.mechIdx,0,4),status:['ready','located'].includes(mp.status)?mp.status:'ready'};
    }),found:ic(tr.found,0,1e6)};
  const dr = src('dreams');
  out.dreams = {seen:ic(dr.seen,0,1e6),fragments:ic(dr.fragments,0,1e6),history:Array.isArray(dr.history)?dr.history.filter(x=>typeof x==='string').slice(0,16).map(x=>x.slice(0,120)):[]};
  const gd = src('garden'), unlockedG = ic(gd.unlocked,2,6);
  out.garden = {unlocked:unlockedG, plots:Array.from({length:6},(_,i)=>{
    if(i>=unlockedG)return null;
    const pl=Array.isArray(gd.plots)?gd.plots[i]:null;
    if(!pl||typeof pl!=='object')return null;
    const isM=pl.cropId==='mutant', cd=D.CROP_DEFS.find(c=>c.id===pl.cropId);
    if(!isM&&!cd)return null;
    return {cropId:isM?'mutant':cd.id,plantedMonth:ic(pl.plantedMonth,num(out.worldMonths,1),1e9),months:isM?6:cd.months,progress:Math.max(0,Math.min(100,num(pl.progress,0))),watered:!!pl.watered,pest:!!pl.pest,fertilized:!!pl.fertilized,mutant:isM};
  })};
  const bn = src('bounties');
  out.bounties = {list:(Array.isArray(bn.list)?bn.list:[]).filter(b=>b&&typeof b.id==='string'&&['hunt','collect','escort','beast'].includes(b.type)).slice(0,16).map(b=>({id:String(b.id).slice(0,40),type:b.type,title:String(b.title||'江湖悬赏').slice(0,36),desc:String(b.desc||'').slice(0,120),issuer:String(b.issuer||'天机阁').slice(0,20),locId:V3.getLoc(b.locId)?b.locId:'qingshi',targetNpcId:String(b.targetNpcId||''),matId:V3.data.MATS_V3.some(x=>x.id===b.matId)?b.matId:'herb',matN:ic(b.matN,1,999),need:ic(b.need,1,99),progress:ic(b.progress,0,999),rewardStones:ic(b.rewardStones,10,1000000),rewardRep:ic(b.rewardRep,0,50),deadline:ic(b.deadline,num(out.worldMonths,1)+12,1e9),danger:ic(b.danger,1,10),taken:!!b.taken,done:!!b.done,turnIn:!!b.turnIn})),
    activeIds:Array.isArray(bn.activeIds)?bn.activeIds.filter(x=>typeof x==='string').slice(0,3):[],completed:ic(bn.completed,0,1e6),lastRefresh:ic(bn.lastRefresh,0,1e9),rankHidden:!!bn.rankHidden};
  out.bounties.activeIds = out.bounties.activeIds.filter(id=>out.bounties.list.some(b=>b.id===id));
  out.saga = {heard:ic(src('saga').heard,0,1e6),exported:ic(src('saga').exported,0,1e6)};
  return out;
}
function pickBySeedId(s){
  const str = String(s.worldSeed||'cy')+'|'+(s.originId||'farm')+'|ming';
  return D.MINGGE_DEFS[U.hashSeed(str)%D.MINGGE_DEFS.length].id;
}

/* 风水格局计算 */
function computeFengShui(s=state){
  const ab = s?.abode; if(!ab)return {name:'寻常居所',desc:'尚无陈设，打扫干净亦是洞天。',qiMul:0,atkMul:0,craftAdd:0,hpMul:0,gardenMul:0,heartEase:0,buffs:[]};
  const items = ab.slots.map(id=>D.FURNISH_DEFS.find(f=>f.id===id)).filter(Boolean);
  const ec = {}; items.forEach(f=>ec[f.elem]=(ec[f.elem]||0)+1);
  const has = id => ab.slots.includes(id);
  let name = items.length===0?'寻常石室':items.length>=4?'洞天福地':'清简山居';
  let out = {name,desc:'因地制宜的小天地。',qiMul:0,atkMul:0,craftAdd:0,hpMul:0,gardenMul:0,heartEase:0,buffs:[]};
  const apply = (n,dsc,b)=>{name=n;out.desc=dsc;Object.keys(b).forEach(k=>out[k]+=b[k]);out.buffs.push(dsc);};
  if(has('putuan')&&has('chal u'.replace(' ',''))&&has('qipan')) apply('松风禅心局','蒲团、茶炉、棋盘相映成趣，最是养心安神。',{qiMul:.04,heartEase:2,leisure:1});
  if((ec['木']||0)>=3) apply('青木长生局','木气葱茏，藏风聚木，灵植与灵韵皆旺。',{gardenMul:.3,hpMul:.08,qiMul:.03});
  if((ec['火']||0)>=2&&(ec['土']||0)>=1) apply('丹霞暖玉局','火土相生，地脉温暖如春，最宜开炉炼丹。',{craftAdd:.1});
  if((ec['金']||0)>=2) apply('庚金剑肃局','金气肃杀，剑鸣阵阵，攻伐之气内敛锋芒。',{atkMul:.08});
  if((ec['水']||0)>=1&&(ec['土']||0)>=1&&items.length>=3) apply('藏风聚水局','山水相依，灵气回旋不散，心静而魔消。',{qiMul:.08,heartEase:1});
  items.forEach(f=>{out.qiMul+=f.buff.qiMul||0;out.atkMul+=f.buff.atkMul||0;out.craftAdd+=f.buff.craftAdd||0;out.hpMul+=f.buff.hpMul||0;out.gardenMul+=f.buff.garden||0;out.heartEase+=f.buff.heartEase||0;out.tradeMul=(out.tradeMul||0)+(f.buff.tradeMul||0);out.dreamBoost=(out.dreamBoost||0)+(f.buff.dreamBoost||0);out.luck=(out.luck||0)+(f.buff.luck||0);out.leisure=(out.leisure||0)+(f.buff.leisure||0);});
  return out;
}

/* 灵宠被动加成 */
function activePet(s=state){ if(!s?.pets)return null; return s.pets.list.find(p=>p.id===s.pets.activeId)||null; }
function petPower(p){
  if(!p)return 0; const sp=D.PET_SPECIES.find(x=>x.id===p.sp); if(!sp)return 0;
  return Math.round((sp.baseAtk + p.level*sp.baseAtk*.32)*(0.75 + p.bond/250));
}

/* 属性钩子：命格、星象、雅居、灵宠被动 */
const _baseStats31 = stats;
stats = function(s=state){
  const st = _baseStats31(s), s2 = s||state; if(!s2)return st;
  try{
    const m = D.MINGGE_DEFS.find(x=>x.id===s2.mingge?.id), o = getOmen(s2), fs = computeFengShui(s2);
    const mul = (k,v)=>{if(st[k]!=null&&v)st[k]=st[k]*(1+v);};
    if(m){mul('atk',m.buff.atkMul);mul('def',m.buff.defMul);mul('maxHp',m.buff.hpMul);mul('qiMult',m.buff.qiMul);}
    mul('qiMult',o.qiMul);mul('atk',o.atkMul);
    const fsQi = fs.qiMul||0, fsAtk = fs.atkMul||0, fsHp = fs.hpMul||0;
    mul('qiMult',fsQi);mul('atk',fsAtk);mul('maxHp',fsHp);
    const p = activePet(s2);
    if(p){
      const ratio = 0.06 + p.level*0.008 + p.bond/1200;
      if(p.sp==='lang')mul('atk',ratio);
      else if(p.sp==='hu'){mul('atk',ratio*.8);st.crit=(st.crit||0)+.03;}
      else if(p.sp==='gui'){mul('def',ratio*1.1);mul('maxHp',ratio*.6);}
      else if(p.sp==='he'){mul('qiMult',.05);st.maxMp=Math.round(st.maxMp*1.08);}
      else if(p.sp==='mao')mul('atk',ratio*1.25);
      else if(p.sp==='qilin'){mul('atk',.1);mul('def',.1);mul('maxHp',.1);mul('qiMult',.05);}
    }
    ['atk','def','maxHp','maxMp','qiMult'].forEach(k=>{if(typeof st[k]==='number')st[k]=k==='qiMult'?Math.max(.2,st[k]):Math.max(k==='maxHp'?10:1,Math.round(st[k]));});
    if(typeof st.crit==='number')st.crit=Math.min(.85,Math.max(0,st.crit));
    st.power=Math.max(1,Math.round(st.atk*2.6+st.def*2.2+st.maxHp*.35+st.maxMp*.12));
  }catch(_){}
  return st;
};

/* 时间月度结算：星象轮换、灵植生长、雅居访客、通缉过期、心魔微澜 */
function tickV31(s, months, rngFn){
  if(!s||!s.mingge)return;
  const mCount = Math.max(1,ic(months,1,120));
  const r = rngFn || rnd;
  // 星象轮换（每 3 个月审视一次）
  if(s.worldMonths >= num(s.mingge.omenUntil,4)){
    const next = D.SKY_OMENS[(D.SKY_OMENS.findIndex(x=>x.id===s.mingge.omenId)+1 + ic(r()*2,0,1))%D.SKY_OMENS.length];
    s.mingge.omenId = next.id; s.mingge.omenUntil = s.worldMonths + 3;
    V3.addChronicle(`天象轮转：穹星异象「${next.name}」显现。${next.desc}`, '天象');
  }
  if(s.mingge.luckUntil && s.worldMonths>s.mingge.luckUntil)s.mingge.luck=0;
  // 灵植园：按月推进生长
  const o = getOmen(s), fs = computeFengShui(s);
  const sp = s.pets.list.find(p=>p.id===s.pets.activeId && p.sp==='yuan');
  const boost = 1 + (o.gardenBoost||0) + (fs.gardenMul||0) + ((s.caveLevels?.field||1)-1)*.04 + (sp? .12:0);
  const rareMult = num(s.rules?.resourceAbundance,1);
  let ripeCount = 0, pestCount = 0;
  s.garden.plots.forEach((pl,idx)=>{
    if(!pl)return;
    const perMonth = (100/pl.months)*boost*(pl.watered?1.18:1)*(pl.fertilized?1.15:1);
    pl.progress = Math.min(100, pl.progress + perMonth*mCount);
    pl.watered = false;
    if(pl.progress>=100){pl.progress=100;ripeCount++;}
    else if(!pl.pest && r()<.05*mCount){pl.pest=true;pestCount++;}
  });
  if(ripeCount>0 || pestCount>0){
    const msg = `${ripeCount?`${ripeCount} 垄灵植已成熟待收`:''}${ripeCount&&pestCount?'，':''}${pestCount?`${pestCount} 垄生了灵虫需除虫`:''}`;
    if(s.chronicle && (ripeCount>=2 || pestCount>=2)) V3.addChronicle(`洞府灵植园：${msg}。`, '洞府田园');
  }
  // 心魔随雅居香炉/灵泉自然静化（每年）
  if(Math.floor(s.worldMonths/12)!==Math.floor((s.worldMonths-mCount)/12) && fs.heartEase){
    s.heartDemon = Math.max(0, num(s.heartDemon,0) - fs.heartEase);
  }
  // 雅居 NPC 登门拜访（有访客信笺，不弹窗强推）
  if(s.worldMonths>=num(s.abode.nextVisitMonth,0)){
    s.abode.nextVisitMonth = s.worldMonths + ic(r()*14,6,20);
    const guests = s.npcs.filter(n=>n.alive&&(n.met||n.favor>=20||s.partners.includes(n.id)||s.disciples.includes(n.id)));
    if(guests.length && (s.abode.slots.some(Boolean)||s.partners.length)){
      const g = guests[Math.floor(r()*guests.length)];
      const texts = [
        `携一壶灵茶登门拜访，在你洞府的${fs.name}中坐而论道半日，临别赠言“此地风水果然养人”。`,
        `途经${V3.getLoc(s.currentLoc)?.name||'山门'}，特地入山来访，与你对弈三局、共饮松针茶。`,
        `为感谢你平日的照拂，登门送上些许灵材，又指点了一番修炼心得。`
      ];
      const txt = texts[Math.floor(r()*texts.length)];
      s.abode.visits.unshift({npcId:g.id,name:g.name,month:s.worldMonths,text:txt});
      s.abode.visits = s.abode.visits.slice(0,20);
      if(r()<.4){const kinds=Object.keys(s.craftMats||{});if(kinds.length)s.craftMats[kinds[0]]=(s.craftMats[kinds[0]]||0)+2;}
      g.favor = ic(g.favor+3,0,100);
      V3.addChronicle(`${g.name}${txt}`, '洞府访友');
    }
  }
  // 悬赏刷新（每 6 个月补充新榜）与过期清理
  if(s.worldMonths - num(s.bounties.lastRefresh,0) >= 6 || !s.bounties.list.length){
    refreshBounties(false);
  }
  // 出战灵宠缓慢增进默契
  const ap = activePet(s);
  if(ap){ap.bond = ic(Math.min(100,ap.bond + Math.ceil(mCount/2)),20,100);}
}
const _eco31 = V3.ecologyTick;
V3.ecologyTick = function(s,m,rg,opts){
  const d = _eco31 ? _eco31(s,m,rg,opts) : 0;
  try{ tickV31(s||state, m, rg); }catch(e){ if(window.__V31_DEBUG) console.warn('v31 tick',e); }
  return d;
};

/* 1. 命格与星象、运势签 */
function divineMingge(targetId){
  const s=state, cost=160;
  if(!s||s.mortalDead)return {ok:false,text:'当前无法推演命格'};
  const cur=getMing(s);
  const list=D.MINGGE_DEFS.filter(x=>x.id!==cur.id);
  let next = targetId ? D.MINGGE_DEFS.find(x=>x.id===targetId) : pick(list);
  if(!next||next.id===cur.id){toast('此命格与当前无异，换一格试试');return {ok:false,text:'命格未变'};}
  if(s.stones<cost){toast(`推演改命需灵石 ${cost} 枚`);return {ok:false,text:'灵石不足'};}
  s.stones-=cost;s.mingge.id=next.id;s.mingge.divinations++;
  V3.recordDeed('mingge',`曾耗时推演改命，将先天命格由「${cur.name}」转为「${next.name}」`);
  V3.addChronicle(`命格推演：${s.name}逆天改命，命盘由「${cur.name}」化作「${next.name}」。`, '命格', {player:true});
  saveState();renderHeader();renderGame();
  return {ok:true,from:cur.id,to:next.id,name:next.name,text:`命盘重排，「${next.name}」入命——${next.desc}`};
}
function drawFortune(){
  const s=state,cost=15;
  if(s.stones<cost){toast('求签需 15 灵石香油钱');return {ok:false,text:'灵石不足'};}
  s.stones-=cost;
  const r=rnd(), luck=ic(r*100,1,99);
  let label,effect;
  if(luck>=80){s.mingge.luck=18;s.mingge.luckUntil=s.worldMonths+6;label='上上签 · 紫气东来';effect='未来半年运势加成 +18，炼丹与奇遇更为顺遂';}
  else if(luck>=50){s.mingge.luck=8;s.mingge.luckUntil=s.worldMonths+4;label='中吉签 · 春风得意';effect='未来四月运势加成 +8';}
  else if(luck>=25){label='中平签 · 守静待时';s.mingge.luck=2;s.mingge.luckUntil=s.worldMonths+2;effect='运势平稳，宜按部就班、少涉险地';}
  else{label='下下签 · 云遮月影';s.mingge.luck=0;s.mingge.luckUntil=s.worldMonths+1;s.heartDemon=Math.max(0,s.heartDemon-5);effect='签文示警：塞翁失马焉知非福，静思己过反令心魔 -5';}
  const poems=['石中藏玉待良工，莫向人前叹路穷。','云开月出正分明，暗里雷声何处生。','花开花落自有时，一朝春尽总关情。','道是无情却有情，人间随处可安生。'];
  const poem=poems[ic(luck,0,99)%poems.length];
  s.mingge.divinations++;
  s.mingge.hexagrams.unshift(`${V3.worldDateLabel(s.worldMonths)} 求得【${label}】：${poem}`);
  s.mingge.hexagrams=s.mingge.hexagrams.slice(0,12);
  saveState();renderGame();
  return {ok:true,luck,label,poem,effect,text:`${label}\n${poem}\n${effect}`};
}

/* 2. 雅居营造、风水、闲情 */
function buyFurnish(id){
  const f=D.FURNISH_DEFS.find(x=>x.id===id);if(!f)return {ok:false,text:'无此陈设'};
  if(state.abode.owned.includes(id))return {ok:false,text:'此物已在洞府库房中'};
  if(state.stones<f.price){toast(`灵石不足，需 ${f.price} 石`);return {ok:false,text:'灵石不足'};}
  state.stones-=f.price;state.abode.owned.push(id);
  const slot=state.abode.slots.findIndex(x=>!x);if(slot>=0)state.abode.slots[slot]=id;
  saveState();renderHeader();renderGame();toast(`已购入「${f.name}」${slot>=0?'并摆入雅居':''}`);
  return {ok:true,id,autoPlaced:slot>=0};
}
function togglePlaceFurnish(id, slotIdx){
  const ab=state.abode;if(!ab.owned.includes(id))return {ok:false,text:'尚未拥有此陈设'};
  const existing=ab.slots.indexOf(id);
  if(existing>=0){ab.slots[existing]=null;saveState();renderGame();return {ok:true,placed:false};}
  let idx = Number.isInteger(slotIdx)?slotIdx:ab.slots.findIndex(x=>!x);
  if(idx<0||idx>=6){toast('六个雅位已满，请先收起一件旧陈设');return {ok:false,text:'雅位已满'};}
  ab.slots[idx]=id;saveState();renderGame();
  return {ok:true,placed:true,slot:idx,name:computeFengShui().name};
}
function enjoyLeisure(kind){
  const s=state, fs=computeFengShui(s);
  const table={
    tea:{name:'松风煮茶',months:1,e:25,heart:-6,qi:.08,insight:2},
    chess:{name:'楸枰对弈',months:2,e:15,heart:-8,qi:.12,insight:4},
    music:{name:'抚琴观雨',months:1,e:20,heart:-9,qi:.06,insight:3}
  };
  const t=table[kind]||table.tea;
  if(s.mortalDead)return {ok:false,text:'寿尽之人需先了却尘缘'};
  s.energy=Math.min(100,s.energy+t.e);s.hp=Math.min(stats().maxHp,s.hp+Math.round(stats().maxHp*.2));
  s.heartDemon=Math.max(0,s.heartDemon-Math.round(Math.abs(t.heart)*(1+(fs.leisure?0.4:0))));
  addQi(qiMax()*t.qi*(1+(fs.leisure?0.25:0)));
  s.karma.insight=(s.karma.insight||0)+t.insight;s.abode.leisureCount++;
  V3.advanceWorldTime(t.months,'闲情雅趣');
  saveState();renderGame();
  const txt=`你在${V3.getLoc(s.currentLoc).name}或洞府小院中「${t.name}」，时光轻缓。精力、气血有所恢复，心魔消散，更添几分悟性。`;
  return {ok:true,text:txt,leisureCount:s.abode.leisureCount};
}

/* 3. 论道辩经与斗法赌约 */
function startDebate(npcId, topicId){
  const n=V3.getNpc(npcId);if(!n||!n.alive)return {ok:false,text:'此人已不在世，无法论道'};
  const t=D.DEBATE_TOPICS.find(x=>x.id===topicId)||pick(D.DEBATE_TOPICS);
  // 性格决定对方立场偏好
  const prefMap={'孤傲':0,'淡泊':2,'重义':2,'护短':1,'阴狠':1,'贪财':0,'偏执':0};
  const aiStance = (prefMap[n.personality]??1)%3;
  state.debate.active={npcId:n.id,npcName:n.name,topicId:t.id,topicTitle:t.title,round:1,myScore:0,aiScore:0,myStance:aiStance===0?1:0,aiStance,lastResult:'论道台已设，请出第一张「论据牌」。',log:[]};
  return {ok:true,debate:state.debate.active};
}
function debateMove(cardId){
  const d=state.debate.active;if(!d)return {ok:false,text:'尚未开始论道'};
  const card=D.DEBATE_CARDS.find(c=>c.id===cardId);if(!card)return {ok:false,text:'无此论据'};
  const n=V3.getNpc(d.npcId);
  // 对手选牌：性格偏好 + 随机
  let pool=D.DEBATE_CARDS.slice();
  if(n&&(n.personality==='孤傲'||n.personality==='偏执'))pool=[D.DEBATE_CARDS[3],D.DEBATE_CARDS[5],D.DEBATE_CARDS[1]];
  if(n&&(n.personality==='淡泊'))pool=[D.DEBATE_CARDS[4],D.DEBATE_CARDS[2],D.DEBATE_CARDS[0]];
  const aiCard=pool[Math.floor(rnd()*pool.length)];
  let myPow=card.power + (D.SKY_OMENS.find(o=>o.id===state.mingge.omenId)?.debateBonus||0);
  let aiPow=aiCard.power;
  let tag='';
  if(card.beats===aiCard.id){myPow+=3;tag=`你的「${card.name}」克制对方「${aiCard.name}」，占得先机！`;}
  else if(aiCard.beats===card.id){aiPow+=3;tag=`对方「${aiCard.name}」以「${aiCard.motto}」压住你的论点。`;}
  else tag='双方引经据典，一时难分高下。';
  if(myPow>aiPow){d.myScore+=2;d.lastResult=`第 ${d.round} 回合：你以【${card.name}】（力 ${myPow}）胜过 ${d.npcName} 的【${aiCard.name}】（力 ${aiPow}）。${tag}`;}
  else if(myPow<aiPow){d.aiScore+=2;d.lastResult=`第 ${d.round} 回合：${d.npcName} 以【${aiCard.name}】（力 ${aiPow}）扳回一城，你略逊半筹。${tag}`;}
  else{d.myScore+=1;d.aiScore+=1;d.lastResult=`第 ${d.round} 回合：双方各执一词，平分秋色。`;}
  d.log.unshift(d.lastResult);d.round++;
  if(d.round>3){
    const win=d.myScore>=d.aiScore;
    if(win){state.debate.wins++;n.favor=ic(n.favor+(n.personality==='孤傲'?4:10),-100,100);V3.adjustStanding({righteous:2,wanderer:4},'论道获胜');state.karma.insight=(state.karma.insight||0)+4;addQi(qiMax()*.18);V3.recordDeed('debate',`曾在论道台上与${n.name}辩「${d.topicTitle}」并胜出一筹`);}
    else{state.debate.losses++;n.favor=ic(n.favor+(n.personality==='阴狠'?-6:2),-100,100);state.heartDemon=Math.max(0,state.heartDemon-2);state.karma.insight=(state.karma.insight||0)+2;}
    V3.advanceWorldTime(1,'论道辩经');
    V3.addChronicle(`论道风云：${state.name}与${n.name}就「${d.topicTitle}」坐而论道三局，${win?'以理服人，博得满堂彩':'虽败犹服，彼此惺惺相惜'}。`, '论道', {player:true});
    const summary=d.lastResult;
    state.debate.active=null;saveState();renderGame();
    return {ok:true,finished:true,win,text:`${summary}\n\n论道结果：${win?'你以精妙见解折服全场':'对方略胜一筹，你也获益良多'}（三局积分 ${d.myScore} : ${d.aiScore}）。`};
  }
  return {ok:true,finished:false,debate:d,text:d.lastResult};
}
function startWagerDuel(npcId, stake=100, lethal=false){
  stake=ic(stake,10,100000);
  const n=V3.getNpc(npcId);if(!n||!n.alive)return {ok:false,text:'对手不在世'};
  if(n.id===state.partners[0]||state.partners.includes(n.id))return {ok:false,text:'怎可对道侣兵刃相向？请换切磋人选'};
  if(state.stones<stake){toast('灵石不足以支付赌注');return {ok:false,text:'灵石不足'};}
  state.stones-=stake;
  const loc=V3.getLoc(state.currentLoc)||V3.getLoc('wushi');
  const m={id:loc.mapId||0,name:loc.name,sub:'江湖斗法赌约',enemies:[n.name],drop:loc.drop||'herb',unlock:0};
  startBattle(MAPS[m.id],{});
  if(!battle){state.stones+=stake;return {ok:false,text:'当前状态无法开战'};}
  const pwr=Math.round(((n.realmIdx||0)*9+(n.layer||3))*26*(1+state.realm*.2));
  battle.name=n.name+(lethal?'（生死状）':'（切磋赌约）');
  battle.maxHp=Math.max(80,Math.round(pwr*2.4));battle.hp=battle.maxHp;
  battle.atk=Math.max(8,Math.round(pwr*.42));battle.def=Math.max(0,Math.round(pwr*.16));
  battle.v31Duel={npcId:n.id,npcName:n.name,stake,lethal:!!lethal,logOrigin:battle.logs[0]?.text};
  pushBattle('sys',`你与${n.name}立下${lethal?'生死状':'斗法赌约'}，押注灵石 ${stake} 枚（胜者赢取双倍彩头与名声）。`);
  battle.hp=Math.min(battle.hp,battle.maxHp);
  syncBattleDOM();saveAndHeader();
  state.debate.duels++;
  return {ok:true,stake,lethal,enemy:battle.name};
}

/* 4. 跑商与地域行情 */
function tradeQuote(goodId, locId=state.currentLoc, mode='buy'){
  const g=D.TRADE_GOODS.find(x=>x.id===goodId);if(!g)return 0;
  const loc=V3.getLoc(locId)||V3.getLoc(state.currentLoc)||{region:'mortal'};
  const baseFactor=g.reg[loc.region]||1;
  const month=state.worldMonths||1;
  const wave = getOmen().calm ? 1 : 1 + Math.sin(month*0.37 + D.TRADE_GOODS.indexOf(g)*1.7)*0.07;
  // world events / conflict factor
  const conflictF = state.worldFactions?.war?1.08:1;
  const raw = g.base*baseFactor*wave*conflictF;
  const mlevel = state.identities?.merchant?.level||0;
  const price = mode==='buy' ? Math.max(1,Math.round(raw*(1-Math.min(.22,mlevel*.04)))) : Math.max(1,Math.round(raw*(0.86+mlevel*.025)));
  return price;
}
function buyTradeGood(goodId, qty=1){
  const g=D.TRADE_GOODS.find(x=>x.id===goodId);if(!g)return {ok:false,text:'无此商货'};
  qty=ic(qty,1,999);
  // 最多买得起的数量
  const unit=tradeQuote(goodId,state.currentLoc,'buy');
  const maxAfford=Math.floor(state.stones/unit);
  if(maxAfford<1){toast('囊中羞涩，买不起商货');return {ok:false,text:'灵石不足'};}
  const q=Math.min(qty,maxAfford), cost=q*unit;
  state.stones-=cost;
  const slot=state.market.goods[goodId]||{qty:0,cost:0};
  slot.qty+=q;slot.cost+=cost;state.market.goods[goodId]=slot;
  state.market.trades++;
  // 同城转手不走时间，但大额采买偶尔推 1 个月
  saveState();renderHeader();renderGame();
  toast(`购入「${g.name}」×${q}，花去 ${unit*q} 灵石`);
  return {ok:true,qty:q,cost,unit};
}
function sellTradeGood(goodId, qty=1){
  const g=D.TRADE_GOODS.find(x=>x.id===goodId);if(!g)return {ok:false,text:'无此商货'};
  const slot=state.market.goods[goodId];
  if(!slot||slot.qty<1){toast('商货箱里没有此物');return {ok:false,text:'无货可卖'};}
  qty=Math.min(ic(qty,1,999),slot.qty);
  const unit=tradeQuote(goodId,state.currentLoc,'sell');
  const revenue=unit*qty, avgCost=slot.cost/slot.qty, profit=Math.round(revenue-avgCost*qty);
  slot.qty-=qty;slot.cost=Math.max(0,slot.cost-avgCost*qty);
  if(slot.qty<=0)delete state.market.goods[goodId];
  state.stones+=revenue;state.market.profit+=profit;state.market.trades++;
  V3.bumpIdentityStat('soldValue',revenue);
  saveState();renderHeader();renderGame();
  toast(`售出「${g.name}」×${qty}，入账 ${revenue} 灵石（盈亏 ${profit>=0?'+':''}${profit}）`);
  return {ok:true,qty,unit,revenue,profit};
}

/* 5. 灵宠系统 */
function grantPet(spId, opts={}){
  const sp=D.PET_SPECIES.find(x=>x.id===spId)||D.PET_SPECIES[0];
  if(state.pets.list.length>=12){toast('灵兽苑已满（最多 12 只）');return null;}
  const id='pet_'+(state.pets.nextSeq++);
  const p={id,sp:sp.id,name:String(opts.name||sp.name).slice(0,14),level:opts.level||1,exp:0,bond:opts.bond||45,obtainedMonth:state.worldMonths||1};
  state.pets.list.push(p);
  if(!state.pets.activeId)state.pets.activeId=p.id;
  V3.addChronicle(`灵宠结缘：${state.name}在${V3.getLoc(opts.locId||state.currentLoc)?.name||'山野'}收服了灵宠「${p.name}」（${sp.name}）。`, '灵宠', {player:true});
  return p;
}
function buyPet(spId){
  const sp=D.PET_SPECIES.find(x=>x.id===spId);if(!sp)return {ok:false,text:'无此灵宠'};
  if(state.stones<sp.price){toast(`灵石不足，需 ${sp.price} 石`);return {ok:false,text:'灵石不足'};}
  const p=grantPet(spId,{locId:state.currentLoc});
  if(!p)return {ok:false,text:'灵兽苑已满'};
  state.stones-=sp.price;saveState();renderHeader();renderGame();
  return {ok:true,pet:p,text:`你将「${sp.name}」幼崽收入灵兽苑，取名或唤作「${p.name}」，已设为出战灵宠。`};
}
function capturePet(locId=state.currentLoc){
  const loc=V3.getLoc(locId)||V3.getLoc(state.currentLoc);
  const candidates=D.PET_SPECIES.filter(s=>s.price<1000 && (s.locHints.includes(loc.id)||s.locHints.includes(locId)));
  const sp=candidates.length?pick(candidates):pick(D.PET_SPECIES.filter(s=>s.id!=='qilin'));
  const chance=Math.min(.85,.45+(state.identities?.hunter?.level||0)*.1+(state.mingge.luck||0)/200);
  if(rnd()>chance)return {ok:false,text:`你发现了一只「${sp.name}」的踪迹，但它机警地遁入山林，未能收服。`};
  const p=grantPet(sp.id,{locId:loc.id});
  if(!p)return {ok:false,text:'灵兽苑已满'};
  saveState();renderGame();
  return {ok:true,pet:p,text:`你以灵兽袋结印收服了一只「${sp.name}」，它亲昵地蹭了蹭你的手心！`};
}
function feedPet(petId, matId){
  const p=state.pets.list.find(x=>x.id===petId);if(!p)return {ok:false,text:'未找到灵宠'};
  let matUsed = matId && state.craftMats?.[matId]>0 ? matId : null;
  if(matUsed){state.craftMats[matUsed]-=1;}
  else{
    if(state.stones<20){toast('需一份炼丹素材或 20 灵石购买兽粮');return {ok:false,text:'缺少兽粮'};}
    state.stones-=20;
  }
  const omenBoost=getOmen().gardenBoost?1.3:1;
  const gain=Math.round((26+ri(4,18))*omenBoost);
  p.exp+=gain;p.bond=ic(Math.min(100,p.bond+8),20,100);
  let ups=0;
  while(p.exp>=p.level*40 && p.level<30){p.exp-=p.level*40;p.level++;ups++;}
  saveState();renderHeader();renderGame();
  return {ok:true,level:p.level,ups,text:`${p.name}吃得心满意足，经验 +${gain}，亲密提升${ups?`，成功升至 Lv.${p.level}`:''}！`};
}
function setActivePet(petId){
  const p=state.pets.list.find(x=>x.id===petId);if(!p)return false;
  state.pets.activeId=(state.pets.activeId===petId?null:petId);saveState();renderGame();return true;
}
function renamePet(petId,name){
  const p=state.pets.list.find(x=>x.id===petId);if(!p)return false;
  const nm=String(name||'').trim().slice(0,14);if(!nm){toast('名字不可留白');return false;}
  p.name=nm;saveState();renderGame();return true;
}
function petAssistAfterTurn(){
  if(typeof battle==='undefined'||!battle||battle.over||petAssistAfterTurn._busy)return;
  petAssistAfterTurn._busy=true;
  try{
    const p=activePet(state);if(!p)return;
    if(rnd()>.62)return; // 灵宠不必每手都抢戏
    const sp=D.PET_SPECIES.find(x=>x.id===p.sp), pw=petPower(p);
    if(p.sp==='gui' && rnd()<.5){
      battle.playerShield=(battle.playerShield||0)+Math.round(pw*.7+10);
      pushBattle('me',`灵宠「${p.name}」低吼一声，祭起玄甲灵盾护住你周身。`);
    }else if(p.sp==='he' && rnd()<.45){
      const h=Math.round(stats().maxHp*.05+p.level*2);state.hp=Math.min(stats().maxHp,state.hp+h);
      pushBattle('me',`灵宠「${p.name}」啼鸣清越，洒下碧羽灵光，助你恢复 ${h} 点气血。`);
    }else{
      const dmg=Math.max(4,Math.round(pw*(.85+rnd()*.3)));
      battle.hp-=dmg;
      pushBattle('me',`灵宠「${p.name}」施展「${sp.skill}」，对 ${battle.name} 造成 ${dmg} 点伤害！`);
      if(battle.hp<=0 && !battle.over){battle.hp=0;winBattle();}
    }
    p.exp+=2;
    syncBattleDOM();
  }finally{petAssistAfterTurn._busy=false;}
}

/* 6. 藏宝图、堪舆与机关 */
function makeTreasureMap(){
  const kd=pick(D.TREASURE_KINDS);
  const loc=pick(V3.data.LOCATIONS_V3.filter(l=>l.danger>=2&&l.danger<=8));
  // 五行相生机关
  const keyElem=pick(D.WUXING_ARR), ansElem=D.WUXING_SHENG[keyElem];
  const options=D.WUXING_ARR.slice().sort(()=>rnd()-.5);
  const mechIdx=options.indexOf(ansElem);
  return {id:uid('map'),kind:kd.id,title:kd.name,targetLocId:loc.id,clue:kd.poemHint,
    surveyOptions:kd.surveys.slice(),surveyIdx:kd.surveyIdx,
    mechPrompt:`石门上刻着古篆「${keyElem}」与四字铭文「母子相生」。按五行相生之理（金生水、水生木、木生火、火生土、土生金），「${keyElem}」所生者为何？开启此属性对应的生门。`,
    mechOptions:options,mechIdx,status:'ready'};
}
function buyTreasureFrag(){
  const cost=90;
  if(state.stones<cost){toast('残片黑市底价 90 灵石');return {ok:false,text:'灵石不足'};}
  state.stones-=cost;
  const keys=['fragA','fragB','fragC'], k=keys.filter(x=>state.treasure.frags[x]<3).length?pick(keys.filter(x=>state.treasure.frags[x]<3)):pick(keys);
  state.treasure.frags[k]=(state.treasure.frags[k]||0)+1;
  saveState();renderHeader();renderGame();
  return {ok:true,kind:k,frags:{...state.treasure.frags},names:fragNames()};
}
function fragNames(){return {fragA:'山形堪舆残片',fragB:'水脉寻龙残片',fragC:'星位机关残片'};}
function combineTreasureMap(){
  const f=state.treasure.frags;
  if((f.fragA||0)<1||(f.fragB||0)<1||(f.fragC||0)<1){toast('需集齐三类残片各 1 张才能拼合藏宝图');return {ok:false,text:'残片不足'};}
  f.fragA--;f.fragB--;f.fragC--;
  const mp=makeTreasureMap();state.treasure.maps.push(mp);
  saveState();renderGame();
  return {ok:true,map:mp,text:`三张残片拼合完整！藏宝图「${mp.title}」显现，宝物指向【${V3.getLoc(mp.targetLocId).name}】，图上题诗：「${mp.clue}」。`};
}
function surveyTreasure(mapId, optIdx){
  const mp=state.treasure.maps.find(x=>x.id===mapId);if(!mp)return {ok:false,text:'无此藏宝图'};
  if(mp.status==='located')return {ok:true,already:true,text:'此处方位已然勘明，可直入破机关！'};
  if(state.currentLoc!==mp.targetLocId){toast(`需先抵达【${V3.getLoc(mp.targetLocId).name}】实地堪舆`);return {ok:false,text:'不在藏宝地点'};}
  if(mp.surveyIdx===Number(optIdx)){
    mp.status='located';V3.bumpIdentityStat('tombs',1);saveState();renderGame();
    return {ok:true,text:'你依堪舆术寻龙点穴，果然在隐蔽处发现了暗门入口！接下来需破解五行机关。'};
  }
  hurt(Math.max(5,Math.round(stats().maxHp*.08)));
  V3.advanceWorldTime(1,'堪舆迷途');
  saveState();renderGame();
  return {ok:false,text:`此处风水不对，你白跑了一遭山路，耗去一月光阴与些许脚力。再对照图上诗句「${mp.clue}」细细分辨。`};
}
function unlockTreasureMechanism(mapId, elemOptIdx){
  const mp=state.treasure.maps.find(x=>x.id===mapId);if(!mp)return {ok:false,text:'无此藏宝图'};
  if(mp.status!=='located')return {ok:false,text:'需先勘舆定位找到暗门'};
  if(Number(elemOptIdx)!==mp.mechIdx){
    const dmg=Math.max(8,Math.round(stats().maxHp*.12));hurt(dmg);
    // 触发守护妖物小战斗或仅受伤：为简洁稳定，受伤 + 推 1 月，机关可再试
    V3.advanceWorldTime(1,'机关受挫');
    saveState();renderGame();
    return {ok:false,text:`生门选错，机关弩箭齐发！你受创损失 ${dmg} 点气血（已退出暗道包扎），可再次尝试破解。`};
  }
  const loc=V3.getLoc(mp.targetLocId), mult=D.TREASURE_KINDS.find(k=>k.id===mp.kind).rewardMult;
  const fsBonus = state.mingge && (D.MINGGE_DEFS.find(x=>x.id===state.mingge.id)?.buff.treasureMul||0);
  const stones=Math.round((280+loc.danger*95+state.realm*220)*mult*(1+(fsBonus||0)));
  earnStones(stones);addQi(qiMax()*.45);
  const matIds=['longxueguo','xingzhu','yaodan','jinshen','puti'], mid=pick(matIds);
  state.craftMats[mid]=(state.craftMats[mid]||0)+ri(2,4);
  const tIds=['sword2','robe2','ring1'], it=addEquipDrop(pick(tIds), rnd()<.3?'treasure':'spirit');
  const extraFrag=pick(['fragA','fragB','fragC']);state.treasure.frags[extraFrag]=(state.treasure.frags[extraFrag]||0)+1;
  state.treasure.maps=state.treasure.maps.filter(x=>x.id!==mapId);
  state.treasure.found++;V3.bumpIdentityStat('tombs',2);
  V3.recordDeed('treasure',`曾在${loc.name}破解「${mp.title}」的堪舆与五行机关，满载而归`);
  V3.addChronicle(`摸金奇闻：${state.name}于${loc.name}寻得「${mp.title}」，破五行生门，获灵石 ${stones} 与法宝，江湖侧目。`, '藏宝秘境', {player:true});
  saveState();renderHeader();renderGame();
  return {ok:true,stones,item:it.name,matId:mid,text:`五行相生，生门洞开！你在「${mp.title}」中获得灵石 ${stones} 枚、珍稀装备【${it.name}】、稀有炼丹素材与 1 张藏宝残片！`};
}

/* 7. 梦境与前世回响 */
function buildDreamOptions(){
  const list=D.DREAM_SCENES.map(s=>({key:s.key,title:s.title}));
  const dead=(state.npcs||[]).filter(n=>!n.alive);
  if(dead.length)list.push({key:'deceasedMeet',title:'故人入梦 · 再见一面'});
  return list;
}
function enterDream(forceKey){
  const s=state;if(s.mortalDead)return {ok:false,text:'请先以传承或轮回开启新生'};
  s.energy=Math.max(0,s.energy-8);
  let scene;
  const dead=(s.npcs||[]).filter(n=>!n.alive);
  if(forceKey==='deceasedMeet'&&dead.length)scene={key:'deceasedMeet'};
  else scene=D.DREAM_SCENES.find(x=>x.key===forceKey)||pick(D.DREAM_SCENES);
  let customText='',who=null;
  if(scene.key==='deceasedMeet'&&dead.length){
    const favored=dead.slice().sort((a,b)=>(s.partners.includes(b.id)?100:0)+(b.favor||0)-(s.partners.includes(a.id)?100:0)-(a.favor||0));
    who=favored[0];
    customText=`烛火轻摇，你又回到了${V3.getLoc(who.location)?.name||'旧日山门'}的庭院。已故的「${who.name}」正坐在石凳上沏茶，抬头对你笑道：“别来无恙？看你眉头紧锁，可是红尘路上又受了委屈？”（梦中相逢，梦醒人各天涯，故人并未复生。）`;
    scene={key:'deceasedMeet',title:`故人入梦 · ${who.name}`,icon:'月',text:customText,choices:[
      {label:'静坐共饮一杯，说说心里话',desc:'心魔大幅降低 20 点，获得故人祝福与修为感悟',fx:{heart:-20,qiPct:.2}},
      {label:'请教生前未解的修行难题',desc:'参悟心得，前世/故人记忆碎片 +1，炼丹素材 +2',fx:{frag:1,mats:2}},
      {label:'含笑道别，道一声珍重',desc:'心境豁达，道心向逍遥自在倾斜，精力全满',fx:{dao:'逍遥自在',energy:100,heart:-8}}
    ]};
  }
  s.dreams.pending={key:scene.key,title:scene.title,text:scene.text,choices:scene.choices.map(c=>({label:c.label,desc:c.desc,fx:c.fx})),npcName:who?who.name:null};
  return {ok:true,dream:s.dreams.pending};
}
function resolveDream(choiceIndex){
  const pd=state.dreams?.pending;if(!pd)return {ok:false,text:'当前并无未醒之梦'};
  const c=pd.choices[ic(choiceIndex,0,pd.choices.length-1)], fx=c.fx||{};
  const s=state, fs=computeFengShui(s);
  const notes=[];
  if(fx.qiPct){const q=Math.round(qiMax()*fx.qiPct);addQi(q);notes.push(`修为精进（+${Math.round(q/qiMax()*100)}% 周天灵气）`);}
  if(fx.heart)s.heartDemon=Math.max(0,Math.min(100,s.heartDemon+fx.heart)),notes.push(`心魔 ${fx.heart<0?'消散':'浮动'} ${Math.abs(fx.heart)} 点`);
  if(fx.energy)s.energy=fx.energy>=100?100:Math.min(100,s.energy+fx.energy);
  if(fx.stones){earnStones(fx.stones);notes.push(`拾得梦中结缘灵石 ${fx.stones}`);}
  if(fx.mat){s.craftMats[fx.mat]=(s.craftMats[fx.mat]||0)+(fx.matN||1);notes.push(`得灵材 ${(fx.matN||1)} 份`);}
  if(fx.mats){V3.giveRandomCraftMats?.(fx.mats);notes.push(`获药性素材 ×${fx.mats}`);}
  if(fx.craftExp==='dan'){s.craftSkill.dan.exp=(s.craftSkill.dan.exp||0)+60;while(s.craftSkill.dan.exp>=s.craftSkill.dan.lv*100&&s.craftSkill.dan.lv<10){s.craftSkill.dan.exp-=s.craftSkill.dan.lv*100;s.craftSkill.dan.lv++;}notes.push('丹道熟练度大有长进');}
  if(fx.craftExp==='qifu'){['qi','fu'].forEach(k=>{s.craftSkill[k].exp=(s.craftSkill[k].exp||0)+45;});notes.push('炼器与画符熟练度提升');}
  if(fx.dao){V3.setDaoHeart?.(fx.dao,12);notes.push(`道心愈加趋向「${fx.dao}」`);}
  if(fx.frag){s.dreams.fragments+=fx.frag;notes.push(`前世记忆碎片 +${fx.frag}（现有 ${s.dreams.fragments}）`);}
  if(fx.healFull){s.hp=stats().maxHp;s.permaHp=(s.permaHp||0)+3;notes.push('气血充盈，体魄根基微固');}
  if(fx.favorAll||fx.partnerBond){
    s.npcs.filter(n=>n.alive&&(n.met||n.favor>=20||s.partners.includes(n.id))).slice(0,4).forEach(n=>{n.favor=ic(n.favor+(fx.favorAll||5),-100,100);n.compat=ic((n.compat||40)+(fx.partnerBond?4:1),0,100);});
    notes.push('梦中温情化作现实中的默契，旧友与伴侣好感增进');
  }
  if(fx.revealRumor){
    const act=s.rumors.filter(r=>r.status==='active');
    if(act.length){const r=pick(act);r.credScore=r.credScore>=55?100:0;r.dreamVerified=true;notes.push(`梦中窥见天机：传闻「${r.title}」的可信度已验明（${r.credScore}）`);}
    else notes.push('近来江湖平静，梦中未见明确预兆');
  }
  if(s.dreams.fragments>=3){
    s.dreams.fragments-=3;addQi(qiMax()*.5);s.karma.insight=(s.karma.insight||0)+8;
    notes.push('三枚记忆碎片合一，前世大道感悟灌顶，灵气大进、悟性 +8');
    V3.addChronicle(`太虚顿悟：${s.name}梦中集齐前世记忆碎片，一朝明悟宿慧，境界气机大涨。`, '梦境奇缘', {player:true});
  }
  s.dreams.seen++;s.dreams.history.unshift(`${V3.worldDateLabel(s.worldMonths)}【${pd.title}】${c.label}`);
  s.dreams.history=s.dreams.history.slice(0,16);
  s.dreams.lastChoiceText=`${pd.title} · ${c.label}：${c.desc}`;
  s.dreams.pending=null;
  V3.advanceWorldTime(1,'枕石入梦');
  saveState();renderGame();
  return {ok:true,title:pd.title,choice:c.label,notes,text:`梦醒时分，残月西斜。\n你在「${pd.title}」中选择了【${c.label}】。\n${notes.map(n=>'· '+n).join('\n')}`};
}

/* 8. 说书话本与自传 */
function generateBallad(){
  const s=state, st=stats();
  const demonic=num(s.standing?.demonic,0), right=num(s.standing?.righteous,0);
  const variant = demonic>right+8 ? '《罗刹煞星录》' : demonic>15 ? '《亦正亦邪客》' : '《红尘逍遥剑侠传》';
  const originName='那'+originFullName(s)+'出身的红尘客';
  const deeds=(s.lifeDeeds||[]).slice(0,4).map(d=>d.text);
  const feats=[];
  feats.push(`自出道以来，历经大小战阵 ${s.stats?.kills||0} 场，手中三尺剑饮尽风霜`);
  if((s.customRecipes||[]).length)feats.push(`自创丹方秘方 ${s.customRecipes.length} 道，丹鼎烟火中另辟蹊径`);
  if(s.partners.length){const pn=s.npcs.find(n=>n.id===s.partners[0])?.name||'红颜知己';feats.push(`与那「${pn}」结为道侣，双修共参长生大道`);}
  if(s.disciples.length)feats.push(`座下桃李满门，收了 ${s.disciples.length} 名弟子传衣钵`);
  if((s.pets?.list||[]).length)feats.push(`身边更有灵宠 ${s.pets.list.length} 只相随，其中出战灵宠「${activePet(s)?.name||'灵兽'}」颇通人性`);
  if(!feats.length)feats.push('虽暂未有惊天动地之名，却也逍遥自在，看遍山河日月');
  const poem = demonic>right+8
    ? '魔云压城山欲裂，血衣一怒鬼神惊。\n红尘任尔千般谤，我自横刀向天行。'
    : '青衫一剑走天涯，笑看风云起碧霞。\n不为仙班金榜上，偏求自在老烟霞。';
  const deedsText = deeds.length ? deeds.map(d=>`话说这一桩：${d}。`).join('\n') : '话说此子初入江湖，每日里或吐纳打坐，或沽酒听书，倒也快活似神仙。';
  const body = `（醒木一拍，满堂俱寂）\n列位看官，今日不说那玉皇大帝凌霄殿，也不表西方如来灵山大佛，单表一表咱们这九州大地上，新近冒出来的一位奇人——【${s.name}】！\n\n话说这位道友，本是${originName}出身，如今已是【${REALMS[s.realm].name}】第 ${s.layer} 层的修士，拜的不是什么死板规矩，求的是「行止由心」四字！江湖人送他一个响亮名号，唤作【${getIdentityTitle()}】。\n\n${feats.slice(0,2).join('；')}。\n\n${deedsText}\n\n（折扇一收，卖个关子）\n欲知这${s.name}下一章是登仙证道，还是携侣归隐、又或是闹出更大的动静？且听下回分解！`;
  return {title:`评书话本 · ${variant}`,variant,poem,body};
}
function getIdentityTitle(){
  const s=state, lv=Object.entries(s.identities||{}).sort((a,b)=>b[1].level-a[1].level)[0];
  if(lv&&lv[1].level>0)return V3.getIdentityDef(lv[0])?.name||'无名散修';
  return '天涯客';
}
function generateBiography(){
  const s=state, life=V3.getLifespanYears(s), age=Math.floor(s.ageMonths/12);
  const locName=V3.getLoc(s.currentLoc)?.name||'四方天地';
  const head = `《${s.name}此生行状》\n—— 天元历 ${V3.worldDateLabel(s.worldMonths)} 录 ——\n\n【卷一 · 根脚】\n姓名：${s.name}，现年 ${age} 岁（寿元上限约 ${life} 年）。\n出身：${originFullName(s)}，现居【${locName}】。\n修为：【${REALMS[s.realm].name}】第 ${s.layer} 层（共历 ${totalLevel(s)} 周天），当前灵气值 ${Math.round(s.qi)}。\n道心：${s.daoHeart?.type||'未定'}（坚定 ${s.daoHeart?.score||0}）｜心魔：${s.heartDemon}｜当前命格：「${getMing(s).name}」。\n因果名望：正道声望 ${s.standing?.righteous||0}，魔道凶名 ${s.standing?.demonic||0}，散修口碑 ${s.standing?.wanderer||0}，魔息暴露 ${s.standing?.demonExposure||0}%。`;
  const rels=[];
  const ps=(s.partners||[]).map(id=>s.npcs.find(n=>n.id===id)).filter(Boolean);
  const ds=(s.disciples||[]).map(id=>s.npcs.find(n=>n.id===id)).filter(Boolean);
  ps.forEach(n=>rels.push(`道侣：「${n.name}」（${n.alive?'在世相携':'已故，令人缅怀'}，性格${n.personality}）`));
  ds.forEach(n=>rels.push(`弟子：「${n.name}」（${n.alive?'传承衣钵':'已逝，生平留名册'}，现境界 ${REALMS[n.realmIdx].name}）`));
  if((s.pets?.list||[]).length)rels.push(`灵宠：${s.pets.list.map(p=>`「${p.name}」Lv.${p.level}`).join('、')}`);
  if(!rels.length)rels.push('孑然一身或知己未深交，天地山水皆是伴侣。');
  const skills = `\n\n【卷三 · 百艺与财富】\n身家灵石：${fmtWan(s.stones)} 枚｜装备栏位宝物 ${Object.values(s.equips||{}).filter(Boolean).length} 件。\n百艺造诣：炼丹 Lv.${s.craftSkill?.dan?.lv||1}、炼器 Lv.${s.craftSkill?.qi?.lv||1}、画符 Lv.${s.craftSkill?.fu?.lv||1}。\n自创秘方：${(s.customRecipes||[]).length} 道｜跑商累计盈亏：${s.market?.profit||0} 灵石｜寻得秘境遗藏：${s.treasure?.found||0} 处。\n此生心愿：「${s.lifeWish||'暂未写下，来日方长'}」。`;
  const deeds=(s.lifeDeeds||[]).slice(0,12).map(d=>`· 天元${Math.floor(d.month/12)+1}年：${d.text}`).join('\n')||'· 岁月平淡如水，尚未留下浓墨重彩的一笔，亦未尝不是一种福气。';
  const mid = `\n\n【卷二 · 情缘羁绊】\n${rels.join('\n')}\n${skills}\n\n【卷四 · 平生功过（真实人生印记）】\n${deeds}`;
  return {title:`《${s.name}此生行状》`,text:head+mid+`\n\n—— 尘缘未尽，行状尚待续写 ——`};
}
function originFullName(s){return D_ORIGIN_LOOKUP(s.originId);}
function D_ORIGIN_LOOKUP(id){
  const map={farm:'农家子',prince:'落魄皇族',demonOut:'魔门弃徒',yaoling:'妖族幼崽',reborn:'转世大能',servant:'宗门杂役',merchant:'商贾之子',destiny:'天命之人'};
  if(map[id])return map[id];
  try{const o=ORIGINS.find(x=>x.id===id);if(o)return o.name;}catch(_){}
  return id||'无名出身';
}

/* 9. 灵植园与嫁接 */
function plantCrop(plotIdx, cropId){
  const s=state, pl=ic(plotIdx,0,5);
  if(pl>=s.garden.unlocked){toast('此田垄尚未开垦');return {ok:false,text:'田垄未开垦'};}
  if(s.garden.plots[pl]){toast('此田垄已有灵植生长');return {ok:false,text:'田垄已占用'};}
  const cd=D.CROP_DEFS.find(c=>c.id===cropId);if(!cd)return {ok:false,text:'无此灵种'};
  if(s.stones<cd.seedPrice){toast(`种苗需灵石 ${cd.seedPrice} 枚`);return {ok:false,text:'灵石不足'};}
  s.stones-=cd.seedPrice;
  s.garden.plots[pl]={cropId:cd.id,plantedMonth:s.worldMonths,months:cd.months,progress:0,watered:true,pest:false,fertilized:false,mutant:false};
  V3.advanceWorldTime(1,'栽种灵植');
  saveState();renderHeader();renderGame();
  return {ok:true,plot:pl,cropId:cd.id,text:`已在第 ${pl+1} 垄种下「${cd.name}」，预计约 ${cd.months} 个月成熟（灵田与风水可加速）。`};
}
function tendPlot(plotIdx, action){
  const s=state, pl=s.garden.plots[ic(plotIdx,0,5)];
  if(!pl)return {ok:false,text:'田垄是空的'};
  if(action==='water'){pl.watered=true;pl.progress=Math.min(100,pl.progress+6);return {ok:true,text:'引灵泉细细浇灌，灵植叶片舒展，进度 +6%。'};}
  if(action==='pest'){pl.pest=false;return {ok:true,text:'你已手掐驱虫诀除去灵虫，灵植不再受损。'};}
  if(action==='fertilize'){
    const cost=25;if(s.stones<cost)return {ok:false,text:'灵石不足'};
    s.stones-=cost;pl.fertilized=true;pl.progress=Math.min(100,pl.progress+15);saveState();renderHeader();
    return {ok:true,text:`撒入灵肥（${cost} 灵石），灵植长势喜人，进度 +15% 且生长加速！`};
  }
  return {ok:false,text:'未知打理方式'};
}
function harvestPlot(plotIdx){
  const s=state, idx=ic(plotIdx,0,5), pl=s.garden.plots[idx];
  if(!pl)return {ok:false,text:'此垄尚无作物'};
  if(pl.progress<100){toast(`尚未成熟（长势 ${Math.floor(pl.progress)}%）`);return {ok:false,text:'未成熟'};}
  const fs=computeFengShui(s), bonus=((s.caveLevels?.field||1)>=5?1:0)+(fs.gardenMul>=.3?1:0);
  const qty=Math.max(1,(pl.pest?1:2)+ri(1,3)+bonus);
  let matName='';
  if(pl.mutant){
    const rare=['puti','longxueguo','yaodan','jinshen'], got=rare.map(id=>{const m=V3.data.MATS_V3.find(x=>x.id===id);s.craftMats[id]=(s.craftMats[id]||0)+qty;return `${m?m.name:id}×${qty}`;});
    matName='变异珍品（'+got.join('、')+'）';
    V3.addChronicle(`灵植异闻：${s.name}嫁接培育的变异灵株成熟，结出惊世灵材，震动坊市。`, '灵植奇珍', {player:true});
  }else{
    const cd=D.CROP_DEFS.find(c=>c.id===pl.cropId), m=V3.data.MATS_V3.find(x=>x.id===cd.matId);
    s.craftMats[cd.matId]=(s.craftMats[cd.matId]||0)+qty;
    matName=`${m?m.name:cd.matId} ×${qty}`;
  }
  s.garden.plots[idx]=null;saveState();renderGame();
  return {ok:true,matName,qty,text:`收获满满！你获得了【${matName}】，已自动收入药性素材匣，可直接用于自创百艺炼丹！`};
}
function unlockPlot(){
  const s=state;if(s.garden.unlocked>=6)return {ok:false,text:'六垄已全部开垦'};
  const cost=160+s.garden.unlocked*80;if(s.stones<cost){toast(`开垦新垄需灵石 ${cost}`);return {ok:false,text:'灵石不足'};}
  s.stones-=cost;s.garden.unlocked++;saveState();renderHeader();renderGame();
  return {ok:true,unlocked:s.garden.unlocked};
}
function graftCrops(i,j){
  const s=state, a=s.garden.plots[i], b=s.garden.plots[j];
  if(i===j||!a||!b)return {ok:false,text:'请选择两垄不同的灵植进行嫁接'};
  if(a.progress<100||b.progress<100){toast('两垄灵植皆需成熟后方可嫁接');return {ok:false,text:'灵植未成熟'};}
  if(s.stones<60){toast('嫁接需灵石 60 枚温养切口');return {ok:false,text:'灵石不足'};}
  s.stones-=60;s.garden.plots[i]=null;s.garden.plots[j]={cropId:'mutant',plantedMonth:s.worldMonths,months:6,progress:0,watered:true,pest:false,fertilized:false,mutant:true};
  V3.advanceWorldTime(1,'灵植嫁接');
  saveState();renderHeader();renderGame();
  return {ok:true,text:'嫁接成功！两株灵植精华相融，长出了一株灵气氤氲的「变异灵株」，6 个月后将结出罕见珍品！'};
}

/* 10. 天机悬赏与风云榜 */
function makeBounty(){
  const r=rnd(), dangerLocs=V3.data.LOCATIONS_V3.filter(l=>l.danger>=2&&l.danger<=8);
  const loc=pick(dangerLocs), lifeSpan=12+ri(3,12), id=uid('bnt');
  if(r<.32){
    const t=pick(D.BOUNTY_TEMPLATE_NAMES);
    return {id,type:'hunt',title:`追缉令 · ${t.title}`,desc:`发布方称：${t.title}盘踞于【${loc.name}】一带，${t.crime}。天机阁悬红缉拿（前往讨伐战，击败即可）。`,issuer:pick(['天机阁','散修盟执法堂','大胤刑部']),locId:loc.id,targetNpcId:'',matId:'herb',matN:0,need:1,progress:0,rewardStones:180+loc.danger*60,rewardRep:5,danger:loc.danger,deadline:state.worldMonths+lifeSpan,taken:false,done:false};
  }else if(r<.55){
    const mid=pick(['qingling','xuezhi','hansui','yaodan','zhusha']), m=V3.data.MATS_V3.find(x=>x.id===mid), n=ri(4,10);
    return {id,type:'collect',title:`求购令 · 征集${m?m.name:mid}`,desc:`发布方急需【${m?m.name:mid}】×${n} 入药或开炉，愿出高价收购（需自备素材，在素材匣交付）。`,issuer:pick(['丹霞丹鼎阁','济世药堂','万宝楼']),locId:'danxia',targetNpcId:'',matId:mid,matN:n,need:n,progress:0,rewardStones:n*(m?m.price:40)*2+60,rewardRep:2,danger:1,deadline:state.worldMonths+lifeSpan,taken:false,done:false};
  }else if(r<.78){
    const dest=pick(V3.data.LOCATIONS_V3.filter(l=>l.terrain!=='sea'));
    return {id,type:'escort',title:`护送令 · 商队前往${dest.name}`,desc:`一支商队想请一位修士压阵护送至【${dest.name}】。揭榜后只需亲自抵达该城（舆图移动或行路前往），赏金自动记入。`,issuer:pick(['四海商盟','大胤皇商号','西域驼队']),locId:dest.id,targetNpcId:'',matId:'herb',matN:0,need:1,progress:state.currentLoc===dest.id?1:0,rewardStones:150+dest.danger*55,rewardRep:3,danger:Math.max(1,dest.danger),deadline:state.worldMonths+lifeSpan,taken:false,done:state.currentLoc===dest.id};
  }else{
    const n=ri(2,5);
    return {id,type:'beast',title:`除妖令 · 猎杀作乱妖兽`,desc:`【${loc.name}】附近妖兽成患，发布方悬赏猎杀当地妖兽 ${n} 只（前往该地「就地历练」获胜累计）。`,issuer:pick(['猎妖人公会','当地世家','镇妖司']),locId:loc.id,targetNpcId:'',matId:'yaodan',matN:0,need:n,progress:0,rewardStones:n*110+100,rewardRep:4,danger:loc.danger,deadline:state.worldMonths+lifeSpan,taken:false,done:false};
  }
}
function refreshBounties(force=true){
  const b=state.bounties;
  b.list=b.list.filter(x=>x.taken||x.deadline>state.worldMonths).slice(0,16);
  const openCount=b.list.filter(x=>!x.taken).length;
  for(let i=openCount;i<10;i++)b.list.push(makeBounty());
  b.lastRefresh=state.worldMonths||1;
  // 同步已揭榜的护送进度
  syncBountyProgress();
  if(force){saveState();renderGame();toast('天机阁悬赏榜已张榜更新');}
  return b.list;
}
function syncBountyProgress(){
  const b=state.bounties;
  b.list.forEach(bn=>{
    if(bn.deadline<state.worldMonths && !bn.done){bn.expired=true;}
    if(bn.type==='escort'&&state.currentLoc===bn.locId)bn.progress=1;
    if(bn.progress>=bn.need && bn.need>0 && bn.type!=='collect')bn.done=true;
  });
}
function acceptBounty(id){
  const b=state.bounties, bn=b.list.find(x=>x.id===id);
  if(!bn)return {ok:false,text:'此悬赏已撤榜'};
  if(b.activeIds.length>=3 && !b.activeIds.includes(id)){toast('身上最多同时挂 3 张悬赏腰牌，可先完成或放弃其中一张');return {ok:false,text:'腰牌已满'};}
  if(bn.deadline<state.worldMonths){toast('这张悬赏已过揭榜期限');return {ok:false,text:'已过期限'};}
  bn.taken=true;if(!b.activeIds.includes(id))b.activeIds.push(id);
  syncBountyProgress();saveState();renderGame();
  return {ok:true,text:`已揭下「${bn.title}」。此非强迫差事，你随时可放弃。`};
}
function abandonBounty(id){
  const b=state.bounties, bn=b.list.find(x=>x.id===id);
  b.activeIds=b.activeIds.filter(x=>x!==id);
  if(bn){bn.taken=false;bn.done=false;bn.progress=bn.type==='escort'&&state.currentLoc===bn.locId?1:0;}
  saveState();renderGame();return {ok:true,text:'已退回悬赏腰牌，于名声无损。'};
}
function canClaimBounty(bn){
  if(!bn||!bn.taken||bn.deadline<state.worldMonths)return false;
  if(bn.type==='collect')return (state.craftMats[bn.matId]||0)>=bn.matN;
  return bn.progress>=bn.need||bn.done;
}
function claimBounty(id){
  syncBountyProgress();
  const b=state.bounties, bn=b.list.find(x=>x.id===id);
  if(!canClaimBounty(bn)){toast('条件尚未达成或已过期限，暂不可领赏');return {ok:false,text:'未达成条件'};}
  if(bn.type==='collect'){state.craftMats[bn.matId]-=bn.matN;}
  earnStones(bn.rewardStones);
  if(bn.rewardRep)V3.adjustStanding({righteous:bn.rewardRep,wanderer:Math.ceil(bn.rewardRep/2)},'完成悬赏善举');
  if(bn.type==='hunt'||bn.type==='beast')V3.bumpIdentityStat('beastKills',bn.type==='beast'?bn.need:1);
  b.activeIds=b.activeIds.filter(x=>x!==id);b.list=b.list.filter(x=>x.id!==id);
  b.completed++;
  V3.addChronicle(`江湖义举：${state.name}揭榜完成「${bn.title}」，获天机阁赏金 ${bn.rewardStones} 灵石。`, '天机悬赏', {player:true});
  saveState();renderHeader();renderGame();
  return {ok:true,reward:bn.rewardStones,text:`悬赏交割完成！入账灵石 ${bn.rewardStones} 枚，江湖声望随之上涨。`};
}
function challengeBounty(id){
  const bn=state.bounties.list.find(x=>x.id===id);if(!bn||bn.type!=='hunt')return {ok:false,text:'此非讨伐类悬赏'};
  const loc=V3.getLoc(bn.locId)||V3.getLoc(state.currentLoc);
  state.currentLoc=loc.id;
  const m={id:loc.mapId||0,name:loc.name,sub:'天机悬赏讨伐',enemies:[bn.title.replace(/^追缉令 · /,'')],drop:loc.drop||'herb',unlock:0};
  startBattle(MAPS[m.id],{});
  if(!battle)return {ok:false,text:'当前无法进入战斗'};
  battle.v31BountyId=id;
  battle.name=bn.title.replace(/^追缉令 · /,'');
  pushBattle('sys',`天机阁悬红在案：击败「${battle.name}」即可凭功领赏。`);
  syncBattleDOM();saveAndHeader();
  return {ok:true,locId:loc.id};
}
function computeJianghuRanks(){
  const s=state, st=stats();
  const h=name=>U.hashSeed(String(name))+0;
  const alive=(s.npcs||[]).filter(n=>n.alive);
  const mk=(key,title,unit,myScore,npcFn,hidePlayer)=>{
    const rows=alive.map(n=>({name:n.name,sub:`${V3.getLoc(n.location)?.name||'江湖'} · ${REALMS[n.realmIdx]?.name||'炼气'}${n.layer||''}层`,score:Math.max(1,Math.round(npcFn(n))),isPlayer:false,npcId:n.id}));
    rows.push({name:s.name,sub:'你 · 本人',score:Math.max(0,Math.round(myScore)),isPlayer:true,npcId:''});
    rows.sort((a,b)=>b.score-a.score);
    const rank=rows.findIndex(r=>r.isPlayer)+1;
    return {key,title,unit,playerRank:rank,hidden:!!s.bounties.rankHidden,rows:rows.slice(0,20).map((r,i)=>({...r,rank:i+1,displayScore:r.isPlayer&&hidePlayer?'——':r.score}))};
  };
  const boards=[];
  boards.push(mk('might','武道魁首榜','战力',st.power,n=>(n.realmIdx+1)*430+(n.layer||1)*32+(n.fame||0)*5,false));
  boards.push(mk('wealth','天下豪富榜','身家(石)',s.stones,n=>ic((n.realmIdx+1)*900+(h(n.name)%9000),0,1e7),true));
  boards.push(mk('dan','丹道宗师榜','丹道造诣',(s.craftSkill?.dan?.lv||1)*120+(s.customRecipes||[]).length*25+(s.craftSkill?.dan?.exp||0)*.3,n=>(h(n.name+'dan')%240)+(n.personality==='淡泊'?220:60),false));
  boards.push(mk('demon','魔道凶名榜','凶名值',s.standing?.demonic||0,n=>((n.faction==='demon'||n.personality==='阴狠')?30+(h(n.name)%60):h(n.name)%12),false));
  const heartScore=num(s.standing?.righteous,0)+num(s.standing?.wanderer,0)+(s.partners?.length||0)*15+(s.disciples?.length||0)*10+Math.round((s.abode?.owned?.length||0)*5+(s.debate?.wins||0)*12);
  boards.push(mk('heart','红尘名士榜','风雅名望',heartScore,n=>Math.round((n.fame||0)*2+(n.favor||0)*.3+(h(n.name+'h')%90)),false));
  return boards;
}

/* 战斗胜利钩子：斗法彩头、悬赏进度、摸金碎片 */
const _winBattle31 = winBattle;
winBattle = function(){
  const b=battle, preOver=b?b.over:null;
  _winBattle31();
  if(!b||preOver==='win'||b.over!=='win')return;
  try{
    if(state.mingge){
      const m=D.MINGGE_DEFS.find(x=>x.id===state.mingge.id), o=getOmen();
      const stBonus=(m?.buff.stoneMul||0)+(o.buff?.stoneMul||0)+(o.stoneMul||0);
      if(stBonus>0){const ex=Math.round(state.stones>0?40*stBonus+15:10);earnStones(ex);pushBattle('me',`命格/星象财星助力，额外拾得灵石 ${ex} 枚。`);}
      const p=activePet(state);if(p)p.exp+=10+p.level;
      // 讨伐/杀妖悬赏进度
      state.bounties.list.forEach(bn=>{
        if(bn.taken&&bn.type==='beast'&&!bn.done){bn.progress++;if(bn.progress>=bn.need)bn.done=true;}
      });
      // 若为天机悬赏战斗，标记完成
      if(b.v31BountyId){
        const bn=state.bounties.list.find(x=>x.id===b.v31BountyId);
        if(bn){bn.progress=bn.need;bn.done=true;V3.addChronicle(`讨逆捷报：${state.name}击败了「${bn.title.replace(/^追缉令 · /,'')}」，可前往天机阁交令领赏。`, '天机悬赏', {player:true});}
      }
      // 斗法赌约结算
      if(b.v31Duel){
        const d=b.v31Duel;nudgeDuel(d,true);b.v31Duel=null;
      }else{
        // 探索掉落藏宝残片（低概率，不扰人）
        if(b.v3LocId && rnd()<.12){
          const k=pick(['fragA','fragB','fragC']);
          if(state.treasure.frags[k]<4){state.treasure.frags[k]++;toast(`战后清理战场，拾得一张「${fragNames()[k]}」！`);}
        }
      }
      saveState();syncBattleDOM();
    }
  }catch(e){ if(window.__V31_DEBUG)console.warn(e); }
};
function nudgeDuel(d, won){
  const n=V3.getNpc(d.npcId);
  if(won){
    earnStones(d.stake*2);state.debate.wins++;
    V3.adjustStanding(d.lethal?{demonic:3}:{righteous:2,wanderer:3},'斗法取胜');
    if(n&&!d.lethal)n.favor=ic(n.favor+3,-100,100);
    if(n&&d.lethal){V3.markNpcDead?.(n.id,`于斗法生死状中败于${state.name}`,false);}
    V3.addChronicle(`斗法赌约：${state.name}在斗法台上击败${n?n.name:d.npcName}，赢取彩头灵石 ${d.stake*2} 枚。`, '斗法赌约', {player:true});
  }
}

/* 时间推进包装：战败时清理斗法标记、保底未结算状态 */
const _advTime31 = V3.advanceWorldTime;
// advanceWorldTime 内部调用局部引用，因此主时间在 core 内已推进；此处仅做安全合并入口
const _mergeV3_31 = V3.mergeV3Fields;
V3.mergeV3Fields = function(out,savedRaw){ const r=_mergeV3_31(out,savedRaw); return mergeV31Fields(r); };
const _createDefault31 = createDefaultState;
createDefaultState = function(){ const s=_createDefault31(); mergeV31Fields(s); return s; };

/* 传承与轮回时，灵宠延续、部分雅居/图鉴记忆可留 */
const _reincFn31 = reincarnate;
const reincWrap31 = function(...args){
  const oldPets=state?.pets?JSON.parse(JSON.stringify(state.pets)):null;
  const r=_reincFn31(...args);
  if(state&&oldPets){mergeV31Fields(state);if(oldPets.list.length){state.pets=oldPets;state.pets.activeId=oldPets.activeId;V3.addChronicle('轮回仙缘：旧日灵宠循着一缕魂息寻来，仍伴君左右。','灵宠奇缘',{player:true});}saveState();renderGame();}
  return r;
};
reincarnate = reincWrap31;
window.reincarnate = reincWrap31;
V3.reincarnate = reincWrap31;
const _heir31 = V3.continueAsHeir;
V3.continueAsHeir = function(...args){
  const r=_heir31(...args);
  if(state){mergeV31Fields(state);saveState();renderGame();}
  return r;
};
window.continueAsHeir=V3.continueAsHeir;

/* 战斗行动包装：灵宠助战 + 赌约落败结算 */
const _battleAction31 = battleAction;
battleAction = function(act,isAuto){
  const r=_battleAction31(act,isAuto);
  try{
    if(typeof battle!=='undefined'&&battle){
      if(!battle.over)petAssistAfterTurn();
      if(battle.over==='lose'&&battle.v31Duel){
        const d=battle.v31Duel;battle.v31Duel=null;state.debate.losses++;
        V3.adjustStanding({wanderer:-2},'赌约落败');
        pushBattle('sys',`斗法赌约已分胜负，你押下的 ${d.stake} 灵石归对手所有，他收剑笑道：“承让了！”`);
        syncBattleDOM();
      }
    }
  }catch(_){}
  return r;
};

/* 旅行包装：抵达触发护送悬赏进度 */
const _travelTo31 = V3.travelTo;
V3.travelTo = function(id,opts){ const r=_travelTo31(id,opts); try{ if(state?.bounties){syncBountyProgress();} }catch(_){} return r; };
window.travelTo = V3.travelTo;

V3.v31 = {
  defaultV31,mergeV31Fields,computeFengShui,activePet,petPower,
  divineMingge,drawFortune,buyFurnish,togglePlaceFurnish,enjoyLeisure,
  startDebate,debateMove,startWagerDuel,
  tradeQuote,buyTradeGood,sellTradeGood,
  grantPet,buyPet,capturePet,feedPet,setActivePet,renamePet,
  buyTreasureFrag,combineTreasureMap,surveyTreasure,unlockTreasureMechanism,fragNames,
  enterDream,resolveDream,buildDreamOptions,
  generateBallad,generateBiography,getIdentityTitle,
  plantCrop,tendPlot,harvestPlot,unlockPlot,graftCrops,
  refreshBounties,acceptBounty,abandonBounty,canClaimBounty,claimBounty,challengeBounty,syncBountyProgress,
  computeJianghuRanks,getMing,getOmen
};
Object.assign(V3,{computeFengShui,activePet,petPower,divineMingge,drawFortune,buyFurnish,togglePlaceFurnish,enjoyLeisure,startDebate,debateMove,startWagerDuel,tradeQuote,buyTradeGood,sellTradeGood,buyPet,capturePet,feedPet,setActivePet,renamePet,grantPet,combineTreasureMap,surveyTreasure,unlockTreasureMechanism,buyTreasureFrag,enterDream,resolveDream,generateBallad,generateBiography,plantCrop,tendPlot,harvestPlot,unlockPlot,graftCrops,refreshBounties,acceptBounty,abandonBounty,canClaimBounty,claimBounty,challengeBounty,computeJianghuRanks,syncBountyProgress,mergeV31Fields});
Object.assign(window,{divineMingge,drawFortune,buyFurnish,togglePlaceFurnish,enjoyLeisure,startDebate,debateMove,startWagerDuel,tradeQuote,buyTradeGood,sellTradeGood,buyPet,capturePet,feedPet,setActivePet,renamePet,combineTreasureMap,surveyTreasure,unlockTreasureMechanism,enterDream,resolveDream,generateBallad,generateBiography,plantCrop,tendPlot,harvestPlot,graftCrops,acceptBounty,claimBounty,computeJianghuRanks});
})();
