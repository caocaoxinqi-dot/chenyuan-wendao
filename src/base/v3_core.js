/* V3 模块二：存档迁移清洗、属性扩展、流动时间、天下大势与传闻 */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = V3.data, U = V3.util;
const {intBetween,pick} = U;
const _v2SafeMerge = safeMerge;
const _v2CreateDefaultState = createDefaultState;
const _v2Stats = stats;
const _v2ShopPrice = shopPrice;
const _v2NormalizeEquipV2 = normalizeEquipV2;
const _v2UsePill = usePill;

let v3StorageWarned = false;
const num = (v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d;};
const iclamp = (v,a,b)=>Math.round(Math.max(a,Math.min(b,num(v,a))));
function getLoc(id){return D.LOCATIONS_V3.find(l=>l.id===id)||null;}
function getRegion(id){return D.REGIONS_V3.find(r=>r.id===id)||D.REGIONS_V3[0];}
function getIdentityDef(id){return D.IDENTITIES_V3.find(x=>x.id===id)||null;}
V3.getLoc=getLoc;V3.getRegion=getRegion;V3.getIdentityDef=getIdentityDef;

function cleanTree(v,depth=0,seen){
  if(v==null)return v;
  if(typeof v==='number')return Number.isFinite(v)?Math.max(-1e13,Math.min(1e13,v)):0;
  if(typeof v==='string')return v.slice(0,2000);
  if(typeof v==='boolean')return v;
  if(typeof v!=='object')return undefined;
  if(depth>10)return null;
  seen=seen||new Set();if(seen.has(v))return null;seen.add(v);
  if(Array.isArray(v)){const out=[];for(const x of v.slice(0,350)){const y=cleanTree(x,depth+1,seen);if(y!==undefined)out.push(y);}seen.delete(v);return out;}
  const out={};
  for(const k of Object.keys(v).slice(0,500)){
    if(k==='__proto__'||k==='constructor'||k==='prototype')continue;
    const val=cleanTree(v[k],depth+1,seen);if(val!==undefined)out[k]=val;
  }
  seen.delete(v);return out;
}
V3.cleanTree=cleanTree;

function registerCustomTemplates(s){
  if(!s||!s.customEquipTemplates||typeof s.customEquipTemplates!=='object')return;
  Object.entries(s.customEquipTemplates).forEach(([key,raw])=>{
    if(!raw||typeof raw!=='object'||!['weapon','robe','accessory'].includes(raw.slot))return;
    const safeId=/^[a-zA-Z0-9_]{1,40}$/.test(key)?key:'cust_'+U.hashSeed(key).toString(36);
    const tpl={id:safeId,name:String(raw.name||'自创法器').slice(0,14),slot:raw.slot,glyph:String(raw.glyph||'器').slice(0,1),price:iclamp(raw.price,1,999999),
      atk:iclamp(raw.atk,0,99999),def:iclamp(raw.def,0,99999),hp:iclamp(raw.hp,0,999999),crit:Math.max(0,Math.min(.5,num(raw.crit,0))),
      mpBonus:Math.max(0,Math.min(1,num(raw.mpBonus,0))),qiBonus:Math.max(0,Math.min(1,num(raw.qiBonus,0))),desc:String(raw.desc||'自创法器').slice(0,120)};
    EQUIP_TEMPLATES[safeId]=tpl;
  });
}
V3.registerCustomTemplates=registerCustomTemplates;
V3.mergeV3Fields=mergeV3Fields;

normalizeEquipV2=function(it){
  if(it&&typeof it==='object'&&!EQUIP_TEMPLATES[it.itemId]&&state?.customEquipTemplates)registerCustomTemplates(state);
  const out=_v2NormalizeEquipV2(it);
  if(out){out.level=iclamp(out.level,0,10);if(!Array.isArray(out.affixes))out.affixes=[];out.affixes=out.affixes.slice(0,4);}
  return out;
};

function mergeV3Fields(out,savedRaw){
  const base=V3.createV3Defaults();
  for(const k of Object.keys(base)){
    if(out[k]===undefined||out[k]===null||typeof out[k]!==typeof base[k])out[k]=base[k];
  }
  for(const [k,def] of Object.entries(base.rules))out.rules[k]=Math.max(k==='qiDensity'?0.6:0.5,Math.min(2,num(out.rules[k],def)));
  out.rules.qiDensity=Math.max(0.6,Math.min(2,num(out.rules.qiDensity,1)));
  for(const k of ['righteous','demonic','wanderer','demonRace','dynasty'])out.standing[k]=iclamp(out.standing[k],-100,100);
  out.standing.demonExposure=iclamp(out.standing.demonExposure,0,100);
  for(const f of D.FACTIONS_V3)out.factionRel[f.id]=iclamp(out.factionRel[f.id],-100,100);
  out.currentLoc=getLoc(out.currentLoc)?out.currentLoc:'qingshi';
  out.homeLoc=getLoc(out.homeLoc)?out.homeLoc:'qingshi';
  out.worldSeed=String(out.worldSeed||'').slice(0,48);
  out.lifeWish=String(out.lifeWish||'').slice(0,60);
  out.worldMonths=Math.max(1,Math.floor(num(out.worldMonths,1)));
  out.ageMonths=Math.max(0,Math.floor(num(out.ageMonths,216)));
  out.heartDemon=Math.max(0,Math.min(100,num(out.heartDemon,0)));
  if(!out.daoHeart||typeof out.daoHeart!=='object')out.daoHeart={type:'未定',score:0};
  out.daoHeart.type=D.DAO_HEARTS_V3[out.daoHeart.type]?out.daoHeart.type:'未定';out.daoHeart.score=iclamp(out.daoHeart.score,0,1000);
  if(!out.craftSkill||typeof out.craftSkill!=='object')out.craftSkill={dan:{lv:1,exp:0},qi:{lv:1,exp:0},fu:{lv:1,exp:0}};
  for(const k of ['dan','qi','fu']){const cs=out.craftSkill[k]||{};out.craftSkill[k]={lv:iclamp(cs.lv,1,10),exp:Math.max(0,num(cs.exp,0))};}
  out.customRecipes=(Array.isArray(out.customRecipes)?out.customRecipes:[]).filter(r=>r&&typeof r.name==='string'&&Array.isArray(r.ingredients)).slice(0,80).map(r=>({id:String(r.id||('r_'+U.hashSeed(r.name+Math.random())).slice(0,30)),name:r.name.slice(0,14),mode:['pill','equip','talisman'].includes(r.mode)?r.mode:'pill',ingredients:r.ingredients.filter(id=>D.MATS_V3.some(m=>m.id===id)).slice(0,4),crafted:num(r.crafted,1)}));
  out.customItems=(Array.isArray(out.customItems)?out.customItems:[]).filter(x=>x&&x.id&&['pill','equip','talisman'].includes(x.type)).slice(0,200);
  out.craftMats=cleanTree(out.craftMats||{});
  for(const m of D.MATS_V3)out.craftMats[m.id]=iclamp(out.craftMats[m.id],0,99999);
  Object.keys(out.craftMats).forEach(k=>{if(!D.MATS_V3.some(m=>m.id===k))delete out.craftMats[k];});
  out.lifeDeeds=(Array.isArray(out.lifeDeeds)?out.lifeDeeds:[]).filter(d=>d&&typeof d.text==='string').slice(0,80).map(d=>({type:String(d.type||'deed').slice(0,30),text:d.text.slice(0,120),month:iclamp(d.month,1,out.worldMonths),year:Math.max(1,Math.floor(num(d.month,1)/12)+1)}));
  out.chronicle=(Array.isArray(out.chronicle)?out.chronicle:[]).filter(c=>c&&typeof c.text==='string').slice(0,180).map(c=>({id:String(c.id||U.hashSeed(c.text+Math.random())).slice(0,30),month:iclamp(c.month,1,out.worldMonths),date:String(c.date||worldDateLabel(num(c.month,1))).slice(0,24),category:String(c.category||'天下').slice(0,12),text:c.text.slice(0,180),player:!!c.player}));
  if(!Array.isArray(out.rumors))out.rumors=[];
  const seenR=new Set();
  out.rumors=out.rumors.filter(r=>r&&r.id&&!seenR.has(r.id)&&seenR.add(r.id)).slice(0,80).map(r=>({
    id:String(r.id).slice(0,40),title:String(r.title||'无名传闻').slice(0,40),kind:String(r.kind||'secretOpen').slice(0,24),locId:getLoc(r.locId)?r.locId:'qingshi',
    text:String(r.text||'').slice(0,200),danger:iclamp(r.danger,1,10),credibility:String(r.credibility||'道听途说').slice(0,12),credScore:iclamp(r.credScore,10,99),
    source:String(r.source||'江湖风闻').slice(0,16),bornAt:iclamp(r.bornAt,1,out.worldMonths),expireAt:Math.max(out.worldMonths+1,Math.floor(num(r.expireAt,out.worldMonths+12))),
    status:['active','expired','claimed','resolved'].includes(r.status)?r.status:'active',tracked:!!r.tracked,claimedBy:r.claimedBy?String(r.claimedBy).slice(0,20):'',seed:iclamp(r.seed,1,999999999)
  }));
  let trackedCount=0;out.rumors.forEach(r=>{if(r.status==='active'&&r.tracked){trackedCount++;if(trackedCount>3)r.tracked=false;}});
  out.npcs=(Array.isArray(out.npcs)?out.npcs:[]).filter(n=>n&&n.id).slice(0,140);
  out.npcs.forEach(n=>{
    n.id=String(n.id).slice(0,30);n.name=String(n.name||'无名修士').slice(0,12);n.alive=n.alive!==false;
    n.favor=iclamp(n.favor,-100,100);n.compat=iclamp(n.compat,0,100);n.realmIdx=iclamp(n.realmIdx,0,n.immortalBlessed?24:9);n.layer=iclamp(n.layer,1,9);
    n.ageMonths=Math.max(0,iclamp(n.ageMonths,0,Math.max(12000,out.worldMonths*3+1200)));n.lifespan=Math.max(40,iclamp(n.lifespan,60,5000));if(n.lifespan>=9999999)n.lifespan=n.blessCapLifespan||Math.max(Math.ceil(n.ageMonths/12)+30,120);
    if(!n.alive){n.status=n.status==='坐化'?'坐化':'身亡';if(!n.deathMonth)n.deathMonth=out.worldMonths;}
    if(!Array.isArray(n.memories))n.memories=[];if(!Array.isArray(n.bio))n.bio=[];if(!Array.isArray(n.bonds))n.bonds=[];if(!Array.isArray(n.grudges))n.grudges=[];
  });
  out.deceasedNpcIds=[...new Set(out.npcs.filter(n=>!n.alive).map(n=>n.id))];
  out.partners=(Array.isArray(out.partners)?out.partners:[]).filter(id=>out.npcs.some(n=>n.id===id));
  out.disciples=(Array.isArray(out.disciples)?out.disciples:[]).filter(id=>out.npcs.some(n=>n.id===id));
  out.ancestry=(Array.isArray(out.ancestry)?out.ancestry:[]).slice(0,30);
  out.worldLegendsDone=[...new Set((Array.isArray(out.worldLegendsDone)?out.worldLegendsDone:[]).map(String))];
  if(!Array.isArray(out.identityHistory))out.identityHistory=[];
  if(!out.identities||typeof out.identities!=='object')out.identities={};
  if(!Array.isArray(out.factionLetters))out.factionLetters=[];out.factionLetters=out.factionLetters.slice(0,10);
  registerCustomTemplates(out);
  // 旧主线已完成奖励绝不回收，并把对应奇遇标为已历以免重复发放同一笔遗产
  (out.claimedQuests||[]).forEach(qid=>{const wl='wl_'+qid;if(!out.worldLegendsDone.includes(wl))out.worldLegendsDone.push(wl);});
  out.version=3;
  return out;
}

safeMerge=function(base,saved){
  const cleaned=cleanTree(saved||{})||{};
  registerCustomTemplates(cleaned);
  const b=base&&base.version>=2?base:_v2CreateDefaultState();
  const merged=_v2SafeMerge(b,cleaned);
  merged.bag=merged.bag||{};Object.keys(merged.bag).forEach(k=>{merged.bag[k]=iclamp(merged.bag[k],0,999999);});
  merged.stones=iclamp(merged.stones,0,999999999);merged.permaAtk=iclamp(merged.permaAtk,0,100000);merged.permaHp=iclamp(merged.permaHp,0,100000);
  merged.name=String(merged.name||'').slice(0,10);
  merged.bagEquips=(merged.bagEquips||[]).map(normalizeEquipV2).filter(Boolean).map(it=>{it.level=iclamp(it.level,0,10);return it;});
  merged.qi=Math.max(0,Math.min(qiMax(merged),num(merged.qi,0)));
  return mergeV3Fields(merged,cleaned);
};

createDefaultState=function(){
  const s=_v2CreateDefaultState();
  return mergeV3Fields(s,s);
};

saveState=function(){
  try{
    if(!state)return false;
    state.lastSaved=Date.now();state.version=3;
    localStorage.setItem(SAVE_KEY,JSON.stringify(state));
    v3StorageWarned=false;window.__v3LastSaveError=null;return true;
  }catch(e){
    window.__v3LastSaveError=String(e&&e.name||e||'save_error');
    if(!v3StorageWarned){v3StorageWarned=true;toast('浏览器存储空间不足或不可用，请到「设置与存档」导出备份文件');}
    try{console.warn('存档失败',e);}catch(_){}
    return false;
  }
};

function applyIdentityStatBonus(s,st){
  const lv=id=>(s.identities&&s.identities[id]?s.identities[id].level:0);
  const dh=D.DAO_HEARTS_V3[s.daoHeart?.type]||{qi:0,atk:1,def:1,crit:0};
  const qiDensity=num(s.rules?.qiDensity,1);
  let qiBonus=(dh.qi||0)+lv('teacher')*.04+lv('elder')*.025;
  if(num(s.lingchaoUntil,0)>num(s.worldMonths,1))qiBonus+=.12;
  if(num(s.demonBuffUntil,0)>num(s.worldMonths,1))qiBonus+=.15;
  let atkMult=(dh.atk||1)*(1+lv('hunter')*.05+lv('assassin')*.06)*(1+num(s.talismanBuffs?.atk,0)/100);
  if(num(s.demonBuffUntil,0)>num(s.worldMonths,1))atkMult*=1.15;
  if(lv('wanderer'))atkMult*=1+lv('wanderer')*.02;
  const defMult=(dh.def||1)*(1+num(s.talismanBuffs?.def,0)/100+lv('teacher')*.025);
  const hpMult=1+lv('teacher')*.03+(s.daoHeart?.type==='厚德载物'?.05:0);
  st.qiMult=st.qiMult*qiDensity*(1+qiBonus);
  st.atk=Math.max(1,Math.round(st.atk*atkMult));
  st.def=Math.max(0,Math.round(st.def*defMult));
  st.maxHp=Math.max(1,Math.round(st.maxHp*hpMult));
  st.crit=Math.min(.8,st.crit+(dh.crit||0));
  st.power=Math.round(st.atk*2.6+st.def*2.2+st.maxHp*.35+st.maxMp*.12);
  return st;
}
stats=function(s=state){
  const st=_v2Stats(s);
  return applyIdentityStatBonus(s||state,st);
};
shopPrice=function(base){
  const basePrice=_v2ShopPrice(base),lv=state?.identities?.merchant?.level||0;
  return Math.max(1,Math.round(basePrice*(1-Math.min(.2,lv*.04))));
};
usePill=function(id){
  if(typeof id==='string'&&id.startsWith('citem_'))return V3.useCustomItem?V3.useCustomItem(id):false;
  return _v2UsePill(id);
};

/* 世界时间、纪事、传闻与天下大势 */
function worldDateLabel(m){
  const mm=Math.max(1,Math.floor(num(m,1)));return `天元 ${Math.floor((mm-1)/12)+1} 年 ${((mm-1)%12)+1} 月`;
}
function formatMonths(m){
  m=Math.max(1,Math.round(m));const y=Math.floor(m/12),r=m%12;return y?(r?`${y} 年 ${r} 个月`:`${y} 年`):`${r} 个月`;
}
V3.worldDateLabel=worldDateLabel;V3.formatMonths=formatMonths;

function v3Rand(s){
  if(window.V55Clock && typeof window.V55Clock.rand==='function')return window.V55Clock.rand(s,'world');
  if(!s._rngState||typeof s._rngState!=='number')s._rngState=U.hashSeed((s.worldSeed||'seed')+'#step');
  let a=s._rngState|0;a=a+0x6D2B79F5|0;s._rngState=a>>>0;
  let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;
}
V3.v3Rand=v3Rand;

function addChronicle(text,category='天下',opts={}){
  const s=opts.target||state;
  if(!s)return;
  if(!s.chronicle)s.chronicle=[];
  const m=opts.month||s.worldMonths||1;
  s.chronicle.unshift({id:'ch_'+(++s.nextChronicleSeq||((s.nextChronicleSeq=1))),month:m,date:worldDateLabel(m),category,text:String(text).slice(0,180),player:!!opts.player});
  s.chronicle=s.chronicle.slice(0,180);
}
V3.addChronicle=addChronicle;

function recordDeed(type,text){
  if(!state.lifeDeeds)state.lifeDeeds=[];
  const last=state.lifeDeeds[0];
  if(last&&last.type===type&&last.text===text)return last;
  const item={type,text:String(text).slice(0,120),month:state.worldMonths||1,year:Math.floor((state.worldMonths||1)/12)+1};
  state.lifeDeeds.unshift(item);state.lifeDeeds=state.lifeDeeds.slice(0,80);
  return item;
}
V3.recordDeed=recordDeed;window.addChronicle=addChronicle;window.recordDeed=recordDeed;

const RUMOR_TITLES_V3={
  swordBirth:['古剑剑鸣，灵气冲霄','寒潭剑影惊动四方','古剑择主传闻四起'],
  secretOpen:['秘境门户隐现，仙缘将开','上古秘境禁制松动','云海秘境三十年一启'],
  elderPass:['老祖坐化，洞府禁制无人主持','坐化洞府引群雄窥探','洞府灵灯熄灭之谜'],
  auction:['大拍卖会请帖流出','压轴拍品竟是仙家残宝','坊市夜拍暗潮涌动'],
  beastTide:['兽潮集结，边镇告急','万兽奔徙，似有大妖出世','猎妖盟急征四方好手'],
  evilTrace:['邪修夜里采补，血雾弥漫','血衣邪修出没，行踪诡秘','禁法气息惊现坊市周边'],
  caveRift:['洞天裂缝显现，灵气外溢','山腹裂开，露出先天福地一角','洞天裂缝三日一开'],
  demonRelic:['上古魔藏地图残片现世','魔门遗迹禁制露出破绽','无名魔匣流落黑市']
};
const CRED_LABELS=['道听途说','真假难辨','多方印证','确凿可信'];

function generateRumor(s=sateSafe(),opts={}){
  const rng=opts.rng||(()=>v3Rand(s));
  const loc=getLoc(opts.locId)||pick(D.LOCATIONS_V3,rng);
  const kind=D.RUMOR_KINDS_V3.find(k=>k.id===opts.kind)||pick(D.RUMOR_KINDS_V3,rng);
  const titles=RUMOR_TITLES_V3[kind.id]||['山野异闻'];
  const title=opts.title||`${loc.name}·${pick(titles,rng)}`;
  const life=opts.lifespan||intBetween(rng,18,52);
  const credScore=opts.credScore||intBetween(rng,opts.source==='传讯玉简'?72:42,opts.source==='传讯玉简'?96:88);
  const credLabel=opts.credibility||(credScore>=84?'确凿可信':credScore>=68?'多方印证':credScore>=52?'真假难辨':'道听途说');
  const rumor={
    id:opts.id||('rm_'+(s.nextRumorSeq=(s.nextRumorSeq||1)+1)+'_'+Math.floor(rng()*9999).toString(36)),
    title,kind:kind.id,locId:loc.id,text:opts.text||`${pick(kind.tags,rng)}的风闻在${getRegion(loc.region).name}一带传开：${loc.name}附近似有${kind.name}的线索。${loc.desc}`,
    danger:opts.danger||loc.danger,credibility:credLabel,credScore,source:opts.source||'江湖风闻',
    bornAt:s.worldMonths||1,expireAt:(s.worldMonths||1)+life,status:'active',tracked:false,seed:Math.floor(rng()*1e9)||12345
  };
  if(!Array.isArray(s.rumors))s.rumors=[];
  s.rumors.unshift(rumor);
  const actives=s.rumors.filter(r=>r.status==='active');
  if(actives.length>18){actives.slice(18).forEach(r=>{r.status='expired';r.tracked=false;r.expireReason='风声渐息';});}
  if(s.rumors.length>80){const keepActive=s.rumors.filter(r=>r.status==='active');const others=s.rumors.filter(r=>r.status!=='active').slice(0,25);s.rumors=[...keepActive,...others];}
  return rumor;
}
function sateSafe(){return state;}
V3.generateRumor=generateRumor;

function getTrackedRumors(s=state){return (s.rumors||[]).filter(r=>r.status==='active'&&r.tracked);}
function toggleTrackRumor(id,force){
  const r=state.rumors.find(x=>x.id===id);if(!r||r.status!=='active'){toast('这条传闻已经随风散去');return false;}
  const target=force!==undefined?!!force:!r.tracked;
  if(target&&!r.tracked&&getTrackedRumors().length>=3){toast('最多同时留意 3 条传闻，可先取消一条');return false;}
  r.tracked=target;saveState();renderGame();return true;
}
V3.getTrackedRumors=getTrackedRumors;V3.toggleTrackRumor=toggleTrackRumor;

const WORLD_EVENTS_V3=[
  {type:'rise',cat:'宗门兴衰'},
  {type:'war',cat:'势力攻伐'},
  {type:'lingchao',cat:'天地灵潮'},
  {type:'mozai',cat:'魔灾异象'},
  {type:'zhenmo',cat:'正魔摩擦'},
  {type:'secret',cat:'秘境兴亡'},
  {type:'talentUp',cat:'天骄崛起'},
  {type:'talentFall',cat:'江湖陨落'},
  {type:'alliance',cat:'势力结盟'}
];

function evolveFactionsOnce(s,rng,out,forceBig){
  const aliveF=D.FACTIONS_V3.map(f=>s.worldFactions[f.id]).filter(Boolean);
  const types=WORLD_EVENTS_V3;
  let pool=types;
  const roll=types[Math.floor(rng()*types.length)]||types[0];
  let ev=roll;
  if(forceBig&&out._majorCount===0)ev=types[1]; // 首次强制重大势力变动
  const f1=pick(aliveF,rng),others=aliveF.filter(f=>f.id!==f1.id),f2=pick(others,rng);
  switch(ev.type){
    case 'rise':{
      const up=rng()<.5;const delta=up?intBetween(rng,5,12):-intBetween(rng,5,11);
      f1.power=Math.max(12,Math.min(120,f1.power+delta));f1.trend=(f1.trend||0)+delta;
      const reasonsUp=['多位长老联手开拓灵脉，新弟子数百人拜山','数位真传弟子接连破境，声势一时无两','攻下一处中型灵矿，宗门库藏愈发充盈'];
      const reasonsDown=['宗主闭关冲击化神未果，内部长老争执渐起','灵田遭天灾减产，外门弟子人心浮动','宝库失窃与内奸流言叠加，门中士气低落'];
      addChronicle(`${f1.name}${up?pick(reasonsUp,rng):pick(reasonsDown,rng)}，势力气运${delta>0?'上升':'下降'} ${Math.abs(delta)}（现 ${f1.power}）。`,ev.cat);break;
    }
    case 'war':{
      const winner=f1.power>=f2.power?f1:f2,loser=winner===f1?f2:f1;
      const transfer=intBetween(rng,4,9);winner.power=Math.min(120,winner.power+transfer);loser.power=Math.max(10,loser.power-transfer);
      if(!winner.atWar.includes(loser.id))winner.atWar.push(loser.id);if(!loser.atWar.includes(winner.id))loser.atWar.push(winner.id);
      addChronicle(`${winner.name}与${loser.name}因灵矿归属爆发大战，${winner.name}略占上风并吞并其外围三处产业（气运 +${transfer}），伤者无数。`,ev.cat);
      if(winner.id==='dynasty'||loser.id==='dynasty'){s.dynastyWar=true;s.dynastyWarUntil=(s.worldMonths||1)+36;}
      break;
    }
    case 'lingchao':{
      s.lingchaoUntil=(s.worldMonths||1)+intBetween(rng,12,24);s.worldTrend.lingchao=12;
      addChronicle(`天地灵潮自东海归墟倒卷而至，预计未来两年天下修炼效率提升，各地散修与妖兽皆有所感。`,ev.cat);break;
    }
    case 'mozai':{
      s.mozaiUntil=(s.worldMonths||1)+intBetween(rng,12,24);s.worldTrend.mozai=15;
      const m1=f1.id==='demon'?f2:f1;m1.power=Math.max(15,m1.power-4);s.worldFactions.demon.power=Math.min(120,s.worldFactions.demon.power+5);
      addChronicle(`幽冥血河异动，魔灾之气沿地脉蔓延至${getRegion((getLoc('youminghe').region)).name}之外多处州郡，${m1.name}封山应对，魔宫声势却因此上涨。`,ev.cat);break;
    }
    case 'zhenmo':{
      const zf=s.worldFactions.sword,mf=s.worldFactions.demon,shift=intBetween(rng,3,7);
      if(zf.power>=mf.power){mf.power=Math.max(12,mf.power-shift);zf.power=Math.min(120,zf.power+2);}else{zf.power=Math.max(12,zf.power-shift);}
      addChronicle(`${zf.name}与${mf.name}在雾市外围因一件邪器大打出手，双方执法堂均阵亡弟子，正魔边界互市被迫关闭数月。`,ev.cat);break;
    }
    case 'secret':{
      const loc=pick(D.LOCATIONS_V3.filter(l=>l.danger>=4),rng);
      const r=generateRumor(s,{locId:loc.id,kind:'secretOpen',source:'天地异象',lifespan:intBetween(rng,24,48),credibility:'确凿可信'});
      addChronicle(`${loc.name}附近霞光蔽日，一座上古秘境门户出世！已有一批修士先行走入，门户或将于${formatMonths(r.expireAt-s.worldMonths)}后闭合。`,ev.cat);break;
    }
    case 'talentUp':{
      const npcs=(s.npcs||[]).filter(n=>n.alive);if(npcs.length){const n=pick(npcs,rng);n.realmIdx=Math.min(8,(n.realmIdx||0)+1);n.fame=(n.fame||0)+10;n.bio.push(`${worldDateLabel(s.worldMonths)} 于乱世中突破至${REALMS[n.realmIdx].name}，声名鹊起`);const facName=D.FACTIONS_V3.find(f=>f.id===n.faction)?.name||'散修盟';addChronicle(`天骄崛起：${facName==='散修盟'?'散修界':facName}修士「${n.name}」连破瓶颈，踏入${REALMS[n.realmIdx].name}境界，震动一方。`,ev.cat);}break;
    }
    case 'talentFall':{
      const starName=pick(['顾','沈','陆','叶','萧','楚','韩','洛'],rng)+pick(['无尘','孤鸿','惊澜','问天','破军','青冥','听雪','断岳'],rng);const starLoc=pick(D.LOCATIONS_V3.filter(l=>l.danger>=3),rng);addChronicle(`天骄陨落：新近崛起的天骄「${starName}」遭仇家围杀于${starLoc.name}，其师门立誓报复，一时人心惶惶。`,ev.cat);break;
    }
    case 'alliance':{
      if(!f1.ally.includes(f2.id))f1.ally.push(f2.id);if(!f2.ally.includes(f1.id))f2.ally.push(f1.id);
      f1.power=Math.min(120,f1.power+3);f2.power=Math.min(120,f2.power+3);
      addChronicle(`${f1.name}与${f2.name}结为攻守同盟，互通灵材商路与护山大阵，双方气运各涨 3 点。`,ev.cat);break;
    }
  }
  out._majorCount=(out._majorCount||0)+1;
  s.worldTrend.summary=ev.cat==='天地灵潮'?'天地灵潮涌动，灵气充盈':ev.cat==='魔灾异象'?'魔灾之气弥漫，各地戒严':ev.cat==='势力攻伐'?'势力征伐四起，格局动荡':'诸方势力消长，江湖暗流涌动';
}

function advanceWorldTime(months,reason='岁月流逝',opts={}){
  if(!state)return {months:0};
  const total=Math.max(1,Math.min(1200,Math.round(num(months,1))));
  const rng=opts.rng||(()=>v3Rand(state));
  const out={months:total,expired:0,claimed:0,spawned:0,majorEvents:0,npcDeaths:0};const startChronicle=state.chronicle.length;
  const conflictRate=num(state.rules?.conflictRate,1);
  let remain=total,sinceWorldEv=0;
  while(remain>0){
    const chunk=Math.min(3,remain);remain-=chunk;
    state.worldMonths=(state.worldMonths||1)+chunk;
    state.ageMonths=Math.round(num(state.ageMonths,216)+chunk*num(state.rules?.lifespanFlow,1));
    // 传闻过期、被人捷足先登与新风闻
    for(const r of state.rumors){
      if(r.status!=='active')continue;
      if(r.expireAt<=state.worldMonths){r.status='expired';r.tracked=false;r.expireReason='时限已过';out.expired++;}
      else if(r.expireAt-state.worldMonths<=12&&rng()<.035*conflictRate){
        const others=state.npcs.filter(n=>n.alive);
        r.status='claimed';r.tracked=false;r.claimedBy=others.length?pick(others,rng).name:'一位神秘剑修';out.claimed++;
        addChronicle(`传闻「${r.title}」被人捷足先登：${r.claimedBy}在${getLoc(r.locId).name}夺得先机，后来者只得空手而归。`,'传闻落幕');
      }
    }
    const activeCount=state.rumors.filter(r=>r.status==='active').length;
    if(activeCount<7||rng()<.3){const nr=generateRumor(state,{rng,source:'江湖演化'});out.spawned++;if(activeCount<4)out.spawned+=generateRumor?1:0;}
    if(state.rumors.filter(r=>r.status==='active').length<4){generateRumor(state,{rng,source:'江湖演化'});out.spawned++;}
    // 世界大势：寻常游历每约半年一桩大事，长期闭关每约一年一桩大事，沉稳演化不刷屏
    sinceWorldEv+=chunk;
    const evInterval=total>=24?12:6;
    if(sinceWorldEv>=evInterval){
      sinceWorldEv=0;const before=state.chronicle.length;
      evolveFactionsOnce(state,rng,out,total>=36&&out.majorEvents===0);
      out.majorEvents+=Math.max(1,state.chronicle.length-before);
    }
    if(state.dynastyWar&&state.worldMonths>num(state.dynastyWarUntil,0)){state.dynastyWar=false;addChronicle('大胤王朝与交战势力暂罢刀兵，边境互市重新开放。','王朝休兵');}
    if(typeof V3.ecologyTick==='function'){const died=V3.ecologyTick(state,chunk,rng,opts);out.npcDeaths+=(died||0);}
    // 身份俸禄与周期收益
    V3.applyIdentityPeriodicRewards?.(state,chunk,total);
  }
  state.chronicle=state.chronicle.slice(0,180);
  if(reason==='闭关'&&total>=60){recordDeed('hermit',`曾在${getLoc(state.currentLoc)?.name||'洞府'}闭门隐居${formatMonths(total)}，不问世事`);if(state.heartDemon>2)state.heartDemon=Math.max(0,state.heartDemon-Math.floor(total/24));}
  V3.checkIdentities?.();
  out.chronicleAdded=state.chronicle.length-startChronicle+(state.chronicle.length>=180?Math.max(0,total):0);
  if(opts.checkLifespan!==false)checkLifespan();
  if(!opts.deferSave)saveState();
  return out;
}
V3.advanceWorldTime=advanceWorldTime;
V3.evolveFactionsOnce=evolveFactionsOnce;

/* 世界遗闻：原 40 节有价值的内容化作 40 处非线性奇遇，不回收旧档奖励 */
function getWorldLegends(){
  if(V3._legends)return V3._legends;
  const drops=[['sword2','spirit'],['ring2','spirit'],['robe3','treasure'],['sword3','treasure'],['pendant1','immortal']];
  const kindMap={bosses:'boss',kills:'bounty',realm:'inheritance',level:'cave',crafts:'workshop',events:'story',caveLv:'formation',techs:'canon',techLv:'canon',equips:'armory',sectMerit:'sect',immortal:'immortal',laws:'law'};
  V3._legends=QUESTS_V2.map((q,i)=>{
    const loc=D.LOCATIONS_V3[(U.hashSeed(q.id)*7+i*3)%D.LOCATIONS_V3.length];
    const kind=kindMap[q.type]||'story';
    const flavor=D.LEGEND_FLAVORS_V3[(q.chapter*3+q.node)%D.LEGEND_FLAVORS_V3.length];
    return {id:'wl_'+q.id,legacyId:q.id,title:q.title,kind,locId:loc.id,stones:q.stones,qiPct:q.qiPct,titleReward:q.titleReward,equip:q.node===7?drops[q.chapter]:null,
      desc:`在${loc.name}流传着「${q.title}」的旧闻：${flavor}。人们只知道线索指向${loc.name}，既无人催你前来，也无须按先后次序寻访。`};
  });
  return V3._legends;
}
V3.getWorldLegends=getWorldLegends;

function completeWorldLegend(id,opts={}){
  const l=getWorldLegends().find(x=>x.id===id||x.legacyId===id);if(!l)return null;
  if(state.worldLegendsDone.includes(l.id)){toast('这段旧闻的因果已经落在你的行囊里');return {ok:false,already:true};}
  state.worldLegendsDone.push(l.id);
  earnStones(l.stones);addQi(qiMax()*l.qiPct);
  const extras=[];
  if(l.titleReward&&!state.titles.includes(l.titleReward)){state.titles.push(l.titleReward);state.activeTitle=l.titleReward;extras.push(`称号「${l.titleReward}」`);}
  if(l.equip){const it=addEquipDrop(l.equip[0],l.equip[1]);if(it)extras.push(`${RARITIES_V2[l.equip[1]].name}·${EQUIP_TEMPLATES[it.itemId].name}`);}
  if(l.kind==='ruin'||l.kind==='cave'){if(V3.bumpIdentityStat)V3.bumpIdentityStat('tombs',1);} // 探索遗迹经验
  const msg=`你寻到「${l.title}」遗闻的真相，获得灵石 ${l.stones}、修为增进${extras.length?'，另获'+extras.join('、'):''}。`;
  addChronicle(`你在${getLoc(l.locId).name}解开「${l.title}」旧闻之谜，声名随说书人的惊堂木传遍茶肆。`,'个人行迹',{player:true});
  addLog(`【遗闻·${l.title}】${msg}`);saveState();
  if(!opts.silent){V3.checkIdentities?.();renderGame();}
  return {ok:true,text:msg,legend:l};
}
V3.completeWorldLegend=completeWorldLegend;

/* 寿元 */
function getLifespanYears(s=state){
  if(s&&(s.immortalLife===true||s.realm>=9||(s.immortal&&s.immortal.unlocked)))return 99999999;
  const base=[120,220,380,650,1050,1700,2800,4500,7000,10000][clamp(num(s.realm,0),0,9)]||120;
  return base+(s.layer||1)*4+((s.daoHeart?.type==='厚德载物')?30:0);
}
V3.getLifespanYears=getLifespanYears;
function checkLifespan(){
  if(!state?.created||state.mortalDead)return false;
  const age=state.ageMonths/12,life=getLifespanYears(state);
  if(age>=life){triggerLifespanEnd();return true;}
  return false;
}
function triggerLifespanEnd(){
  state.mortalDead=true;state.cultModeAuto=false;
  try{clearInterval(autoTimer);autoTimer=null;}catch(_){}
  addChronicle(`${state.name}真人于${getLoc(state.currentLoc)?.name||'洞府'}寿尽坐化，享年 ${Math.floor(state.ageMonths/12)} 岁。其一生事迹仍留在江湖口中。`,'坐化讣闻',{player:true});
  addLog(`寿元已尽，你于蒲团上安然坐化。此身道途告一段落，世间缘分却仍可延续。`);
  saveState();
  if(typeof V3.openLifespanModal==='function')V3.openLifespanModal();
}
V3.triggerLifespanEnd=triggerLifespanEnd;V3.checkLifespan=checkLifespan;

function ensureWorldInitialized(s,opts={}){
  if(!s.worldSeed)s.worldSeed='seed-'+Math.floor(Math.random()*1e9).toString(36);
  const rng=U.makeRng(s.worldSeed+'|initial');
  // 初始势力格局按种子确定
  D.FACTIONS_V3.forEach(f=>{s.worldFactions[f.id]={id:f.id,name:f.name,power:f.power+intBetween(rng,-5,5),prestige:f.power,trend:0,ally:[],atWar:[]};});
  if(typeof V3.generateNpcPool==='function'&&!s.npcInitialized)V3.generateNpcPool(s,rng);
  if(!opts.freshRumors&&s.rumors.some(r=>r.status==='active'))return;
  s.rumors=[];s.rumorArchive=[];
  for(let i=0;i<9;i++){const r=generateRumor(s,{rng,source:i<3?'传讯玉简':'开局势闻'});r.bornAt=s.worldMonths;r.expireAt=s.worldMonths+intBetween(rng,24,60);}
  if(!s.chronicle.length){
    addChronicle('太一剑宗广开山门收徒，南疆妖庭亦有使者入中州互市，表面风平浪静。','江湖纪年');
    addChronicle('东海渔民称夜里听见海底传来古钟之声，东海群岛修士正结伴前往查探。','山川异闻');
    addChronicle('中州雾市灵材价格因季节浮动，茶馆说书人正讲着百年前那位无名剑仙的旧事。','市井风声');
  }
}
V3.ensureWorldInitialized=ensureWorldInitialized;

function bumpIdentityStat(key,n=1){if(!state.identityStats)state.identityStats={};state.identityStats[key]=num(state.identityStats[key],0)+n;}
V3.bumpIdentityStat=bumpIdentityStat;

V3.recordDeed=recordDeed;
V3.addChronicle=addChronicle;
})();
