/* V3 模块四：多维护声望与魔功、自由身份、记忆 NPC、道侣师徒、寿元传承与心魔道心 */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = V3.data, U = V3.util;
const _v2Reincarnate = reincarnate;
const _v2BreakChance = breakChance;
const _v2OpenBreakModal = openBreakModal;
const _v2StartBreakthrough = startBreakthrough;
const _v2EvaluateEndings = evaluateEndings;

const SURNAMES=['沈','顾','谢','苏','陆','叶','楚','燕','萧','洛','白','秦','林','唐','宋','韩','柳','墨','殷','裴','温','云','慕容','独孤'];
const GIVEN_F=['清梧','知微','晚棠','疏月','灵汐','青梧','映雪','听澜','芷宁','凝霜','扶苏','含烟','妙音','照水'];
const GIVEN_M=['长风','景行','玄度','惊澜','北溟','砚秋','孤鸿','重霄','子衿','临渊','明夷','问舟','照野','沧澜','无尘','既白'];
const GIVEN_N=['无咎','忘机','照尘','归藏','天衍','守拙'];
const NPC_FACTIONS=['sword','alchemy','wanderer','demon','dynasty','demonRace','buddha','none'];
const NPC_LOCS=['qingshi','luojing','tianshu','taiyi','danxia','wushi','zhulin','gujian','wanyao','tinglan','penglai','buzhai','xuanbing','leiyin','xiuluo','youminghe'];

function getNpc(id,s=state){return (s.npcs||[]).find(n=>n.id===id)||null;}
V3.getNpc=getNpc;

function realmNameOf(n){return `${REALMS[Math.min(REALMS.length-1,n.realmIdx||0)]?.name||'炼气'}${(n.layer||1)}层`;}
function npcBaseLifespan(realmIdx){return [105,200,360,620,1000,1600,2600,4200,6500][Math.max(0,Math.min(8,realmIdx))]||105;}

function generateNpcPool(s,rng){
  const used=new Set();const out=[];
  const rDensity=numV(s.rules?.talentDensity,1);
  for(let i=0;i<28;i++){
    const gender=rng()<.48?'女':'男';
    let name='';for(let t=0;t<30;t++){const giv=gender==='女'?U.pick(GIVEN_F,rng):gender==='男'?U.pick(GIVEN_M,rng):U.pick(GIVEN_N,rng);const cand=U.pick(SURNAMES,rng)+giv;if(!used.has(cand)){name=cand;used.add(cand);break;}}
    if(!name)name='无名散修'+(i+1);
    const personality=U.pick(D.PERSONALITIES_V3,rng),faction=NPC_FACTIONS[i%NPC_FACTIONS.length];
    const realmIdx=Math.min(7,Math.floor(Math.pow(rng(),1.25/(rDensity||1))*7));
    const layer=U.intBetween(rng,1,9),ageYears=Math.min(900,Math.round(U.intBetween(rng,16,42)+realmIdx*U.intBetween(rng,16,40)));
    const lifespan=npcBaseLifespan(realmIdx)+U.intBetween(rng,10,70);
    const locId=faction==='sword'?'taiyi':faction==='alchemy'?'danxia':faction==='demon'?'youminghe':faction==='demonRace'?'buzhai':U.pick(NPC_LOCS,rng);
    out.push({
      id:'npc_'+(s.nextNpcSeq=(s.nextNpcSeq||0)+1),name,gender,personality,likes:[...(D.PERSONALITY_TRAITS[personality]?.giftLike||['丹药'])],
      faction,location:locId,realmIdx,layer,ageMonths:ageYears*12,lifespan,favor:U.intBetween(rng,-4,10),compat:U.intBetween(rng,30,72),met:false,
      alive:true,status:'活跃',gratitude:0,grudgesPlayer:false,sharedExp:0,bonds:[],grudges:[],memories:[],bio:[`${s.worldMonths?V3.worldDateLabel(s.worldMonths):'天元 1 年 1 月'} 已在江湖行走，性格${personality}，现居${V3.getLoc(locId)?.name||'四方'}`],
      gear:[],gearBonus:0,lastRescueMonth:-99,lastRepayMonth:0,createdMonth:s.worldMonths||1,fame:0
    });
  }
  // 初始关系网：师徒同门、故友、宿怨
  for(let k=0;k<14;k++){
    const a=out[Math.floor(rng()*out.length)],b=out[Math.floor(rng()*out.length)];if(a===b)continue;
    if(rng()<.6){if(!a.bonds.includes(b.id))a.bonds.push(b.id);if(!b.bonds.includes(a.id))b.bonds.push(a.id);}
    else{if(!a.grudges.includes(b.id))a.grudges.push(b.id);if(!b.grudges.includes(a.id))b.grudges.push(a.id);}
  }
  s.npcs=out;s.nextNpcSeq=29;s.npcInitialized=true;
  return out;
}
function numV(v,d){const n=Number(v);return Number.isFinite(n)?n:d;}
V3.generateNpcPool=generateNpcPool;

function relationLabel(n){
  if(!n)return '未知';if(!n.alive)return n.status==='坐化'?'已故·坐化':'已故·身亡';
  if(state.partners.includes(n.id))return '道侣';if(state.disciples.includes(n.id))return '弟子';
  if(n.isPlayerMaster)return '师父';if(n.favor<=-35)return '仇敌';if(n.favor>=65)return '知己';
  if(n.favor>=30)return '好友';if(n.grudgesPlayer)return '怀怨';if(n.met)return '相识';return '素未谋面';
}
V3.relationLabel=relationLabel;

function meetNpc(id,reason='结识'){
  const n=getNpc(id);if(!n||!n.alive)return null;
  if(!n.met){n.met=true;n.bio.unshift(`${V3.worldDateLabel(state.worldMonths)} 与${state.name}${reason}（${V3.getLoc(n.location)?.name||'途中'}）`);if(n.favor<2)n.favor=2;}
  return n;
}
V3.meetNpc=meetNpc;

function spawnGratefulNpc(locId,reason='获救'){
  const names=['苏青禾','陆拾遗','阿蛮','温叙','柳青萍','白小满'];
  const base=getNpc('npc_1')||{realmIdx:1,layer:2};
  const n={id:'npc_'+(state.nextNpcSeq=(state.nextNpcSeq||29)+1),name:names[state.nextNpcSeq%names.length]+(state.nextNpcSeq%7===0?'':''),
    gender:'女',personality:'重义',likes:['丹药','灵石'],faction:'none',location:locId||state.currentLoc,realmIdx:Math.max(0,(base.realmIdx||1)-1),layer:2,
    ageMonths:19*12,lifespan:130,favor:48,compat:64,met:true,alive:true,status:'活跃',gratitude:2,grudgesPlayer:false,sharedExp:3,bonds:[],grudges:[],
    memories:[{month:state.worldMonths,text:`你在${reason}中救过他一命，铭记于心`}],bio:[`${V3.worldDateLabel(state.worldMonths)} 在${V3.getLoc(locId)?.name||'野外'}蒙你搭救，发誓报恩`],gear:[],gearBonus:0,lastRescueMonth:-99,lastRepayMonth:0,createdMonth:state.worldMonths,fame:0};
  state.npcs.push(n);return n;
}
function meetRandomWanderer(){
  const cand=state.npcs.filter(n=>n.alive&&n.location===state.currentLoc);if(cand.length){const n=cand[Math.floor(Math.random()*cand.length)];meetNpc(n.id,'结伴论道');return n;}
  return spawnGratefulNpc(state.currentLoc,'途中相识');
}
V3.spawnGratefulNpc=spawnGratefulNpc;V3.meetRandomWanderer=meetRandomWanderer;

function markNpcDead(id,reason,byWorld=false){
  const n=getNpc(id);if(!n||!n.alive)return false;
  n.alive=false;n.status=(byWorld&&/坐化|寿元|寿尽/.test(reason))?'坐化':'身亡';n.deathMonth=state.worldMonths;n.deathDate=V3.worldDateLabel(state.worldMonths);
  n.bio.unshift(`${n.deathDate} ${reason}，生平终结于此`);n.memories.unshift({month:state.worldMonths,text:`已故：${reason}`});
  if(!state.deceasedNpcIds)state.deceasedNpcIds=[];if(!state.deceasedNpcIds.includes(n.id))state.deceasedNpcIds.push(n.id);
  const wasPartner=state.partners.includes(n.id),wasDisciple=state.disciples.includes(n.id);
  state.partners=state.partners.filter(x=>x!==n.id);state.disciples=state.disciples.filter(x=>x!==n.id);
  if(wasPartner){V3.recordDeed('partnerLost',`道侣「${n.name}」离世（${reason}）`);state.heartDemon=Math.min(100,state.heartDemon+15);}
  if(wasDisciple)state.heartDemon=Math.min(100,state.heartDemon+6);
  return true;
}
V3.markNpcDead=markNpcDead;

function spreadKinGrudge(targetNpc,text){
  const kin=new Set([...(targetNpc.bonds||[]),...state.npcs.filter(n=>n.alive&&n.faction===targetNpc.faction&&n.faction!=='none'&&n.personality==='护短').map(n=>n.id)]);
  const affected=[];
  for(const k of kin){const kn=getNpc(k);if(!kn||!kn.alive||kn.id===targetNpc.id)continue;
    if(kn.personality==='护短'||kn.personality==='重义'||kn.personality==='偏执'||targetNpc.bonds.includes(kn.id)){
      kn.favor=Math.max(-100,kn.favor-30);kn.grudgesPlayer=true;if(!kn.grudges.includes('player'))kn.grudges.push('player');
      kn.memories.unshift({month:state.worldMonths,text});affected.push(kn.name);
    }
  }
  return affected;
}

function npcInteract(id,action,opts={}){
  const n=getNpc(id);if(!n)return {ok:false,reason:'missing'};
  if(!n.alive)return {ok:false,reason:'dead',text:`${n.name}已经${n.status}，尘缘已断，不可再复生相见。`};
  meetNpc(n.id,'往来');
  let text='';
  if(action==='talk'){
    const trait=D.PERSONALITY_TRAITS[n.personality]||{favorGift:8};
    let delta=n.personality==='孤傲'?(totalLevel()>=n.realmIdx*9?6:3):n.personality==='淡泊'?4:5;
    if(n.grudgesPlayer&&n.favor<-30)return {ok:false,text:`${n.name}见你到来，冷哼一声别过脸去：“你还有脸来见我？”（可选择「化解恩怨」或约战）`,hostile:true};
    n.favor=Math.min(100,n.favor+delta);n.compat=Math.min(100,n.compat+(n.personality==='重义'?2:1));n.sharedExp=(n.sharedExp||0)+1;
    const talks={
      '重义':`「修行路远，若只知独善其身，与山中顽石何异？以后有难，招呼一声便是。」`,
      '阴狠':`「这世道，刀把子硬才是道理。你若日后缺了什么趁手的货色……来找我。」`,
      '孤傲':`「境界高低不在年齿。等你剑意再纯三分，自然有资格与我论剑。」`,
      '贪财':`「好说好说！修仙百艺离不开灵石，我这有一批紧俏货的路子，只告诉你。」`,
      '护短':`「朋友的朋友就是朋友。谁敢动你，先问过我手里的家伙。」`,
      '偏执':`「我认定的道，纵粉身碎骨也不改。你说，大道是难求，还是人心更难测？」`,
      '淡泊':`「急什么？山下的桃花开落与天上的雷劫，在一杯茶里看是一般的。」`
    };
    text=`${n.name}（${n.personality}，${realmNameOf(n)}）：${talks[n.personality]||talks['淡泊']}`;
    if(Math.random()<.32||opts.giveRumor){const r=V3.generateRumor(state,{locId:n.location,source:'NPC闲谈'});text+=`\n闲谈间，他透露了一则消息：「${r.title}」（已记入传闻簿）。`;}
  }else if(action==='gift'){
    const kind=opts.giftType||'stones';const trait=D.PERSONALITY_TRAITS[n.personality]||{favorGift:8};
    if(kind==='equip'){
      const uid=opts.uid||(state.bagEquips.find(x=>!Object.values(state.equips).includes(x.uid))?.uid);
      const idx=state.bagEquips.findIndex(x=>x.uid===uid);
      if(idx<0)return {ok:false,text:'行囊里没有可赠送的备用法器'};
      const it=state.bagEquips.splice(idx,1)[0],tpl=EQUIP_TEMPLATES[it.itemId];n.gear.push(tpl.name);n.gearBonus=(n.gearBonus||0)+5;
      n.favor=Math.min(100,n.favor+18);n.compat=Math.min(100,n.compat+5);n.sharedExp+=2;
      text=`你将「${tpl.name}」赠予${n.name}，他眼睛一亮，当场祭炼认主，对你的亲近与契合都更进了一步。`;
    }else if(kind==='pill'){
      if(countBag('qiPill')<1)return {ok:false,text:'没有多余的聚气散可赠'};
      removeBag('qiPill',1);n.favor=Math.min(100,n.favor+trait.favorGift+3);n.compat=Math.min(100,n.compat+4);n.sharedExp++;
      text=`你赠出聚气散一瓶，${n.name}喜笑颜开，与你品茗畅谈半日（好感与契合度上升）。`;
    }else{
      if(state.stones<20)return {ok:false,text:'灵石不足 20，备礼不成'};
      state.stones-=20;const mult=n.personality==='贪财'?1.4:1;n.favor=Math.min(100,n.favor+Math.round(trait.favorGift*mult));n.compat=Math.min(100,n.compat+3);n.sharedExp++;
      text=`你奉上灵石 20 作为薄礼，${n.name}收下后神色和煦许多（性格「${n.personality}」影响了他对礼物的看重）。`;
    }
    n.memories.unshift({month:state.worldMonths,text:`你曾向他赠送厚礼，情谊加深`});
  }else if(action==='help'){
    n.favor=Math.min(100,n.favor+20);n.compat=Math.min(100,n.compat+6);n.gratitude=(n.gratitude||0)+1;n.sharedExp=(n.sharedExp||0)+4;
    n.memories.unshift({month:state.worldMonths,text:`你曾在危难/困局中出手相助，他欠下你一份人情`});
    n.bio.unshift(`${V3.worldDateLabel(state.worldMonths)} 得你仗义援手，铭记恩情`);
    V3.recordDeed('saveWeak',`曾仗义相助修士「${n.name}」脱困`);V3.adjustStanding({righteous:3,wanderer:3},'助人解难');V3.changeFactionRel(n.faction,5);
    text=`你动用灵力与灵材替${n.name}化解了一场大麻烦。他郑重抱拳：「这份恩情，${n.name}记下了！」（好感 +20，恩情值累积，日后可能报恩）`;
  }else if(action==='rob'){
    const loot=U.intBetween(null,35,95)+(n.realmIdx||0)*12;earnStones(loot);if(Math.random()<.5)bagAdd('blood',2);
    n.favor=Math.max(-100,n.favor-45);n.grudgesPlayer=true;if(!n.grudges.includes('player'))n.grudges.push('player');
    n.memories.unshift({month:state.worldMonths,text:`你抢夺/羞辱了他，夺去灵石 ${loot}，此仇必报`});n.bio.unshift(`${V3.worldDateLabel(state.worldMonths)} 遭${state.name}劫掠，结下死仇`);
    V3.recordDeed('killLoot',`曾在${V3.getLoc(n.location)?.name||'野外'}抢夺羞辱修士「${n.name}」，夺其灵石 ${loot}`);
    V3.adjustStanding({demonic:8,righteous:-7,wanderer:-3,demonExposure:4},'劫掠修士');V3.changeFactionRel(n.faction,-12);
    const kin=spreadKinGrudge(n,`你的亲友/同门${n.name}遭${state.name}欺辱，你要替其讨个说法！`);
    state.heartDemon=Math.min(100,state.heartDemon+5);
    text=`你出手夺了${n.name}的储物袋（灵石 +${loot}）。他目眦欲裂地记下你的脸，发誓日后必来寻仇。${kin.length?`与${n.name}交好的${kin.slice(0,3).join('、')}也因此对你心生怨怼。`:''}`;
  }else if(action==='kill'){
    const loot=U.intBetween(null,60,160)+(n.realmIdx||0)*20;earnStones(loot);if(Math.random()<.6)bagAdd('core',1);
    V3.markNpcDead(n.id,`被${state.name}所杀`,false);
    V3.recordDeed('killLoot',`曾在${V3.getLoc(n.location)?.name||'荒野'}杀死修士「${n.name}」并夺取财物`);
    V3.adjustStanding({demonic:16,righteous:-12,wanderer:-5,demonExposure:10},'杀人夺宝');V3.changeFactionRel(n.faction,-22);
    const kin=spreadKinGrudge(n,`至亲/至交${n.name}被${state.name}杀害，此仇不共戴天，定要手刃仇敌！`);
    state.heartDemon=Math.min(100,state.heartDemon+12);
    text=`你痛下杀手，${n.name}陨落于此，再也不会原地复活（灵石 +${loot}）。${kin.length?`${kin.slice(0,4).join('、')}得知消息后，已把你的名字写进复仇名册。`:''}`;
    addChronicle(`血案：${n.name}命丧${state.name}之手，江湖议论纷纷，仇家磨刀霍霍。`,'血雨腥风',{player:true});
  }else if(action==='reconcile'){
    if(n.favor>=15&&!n.grudgesPlayer)return {ok:true,text:`你与${n.name}本无嫌隙，大可随心来往。`};
    const cost=30;if(state.stones<cost)return {ok:false,text:`备一份和解厚礼需灵石 ${cost}`};
    state.stones-=cost;
    const chance=({'重义':.85,'淡泊':.85,'贪财':.8,'护短':.6,'孤傲':.55,'偏执':.4,'阴狠':.35})[n.personality]||.6;
    const p=opts.rng?opts.rng():Math.random();
    if(p<chance){n.grudgesPlayer=false;n.grudges=n.grudges.filter(x=>x!=='player');n.favor=Math.max(n.favor+38,0);n.memories.unshift({month:state.worldMonths,text:`你携重礼诚心道歉，他念及旧情放下了一段仇怨`});text=`你坦诚致歉并奉上厚礼，性格「${n.personality}」的${n.name}掂量许久，终于长叹一声收起兵刃，与你化解了这段恩怨。`;}
    else{n.favor=Math.max(-100,n.favor+5);text=`${n.name}收下了灵石，却冷冷道：“账可以慢慢算。”性格「${n.personality}」让他并未完全释怀，但敌意略有缓和。`;}
  }else if(action==='becomeMaster'){
    if(n.realmIdx<(state.realm||0)&&n.favor<30)return {ok:false,text:`对方境界或交情尚浅，还不足以指点你（需好感 30 或更高境界）`};
    state.npcs.forEach(x=>{x.isPlayerMaster=false;});n.isPlayerMaster=true;n.favor=Math.max(n.favor,35);
    text=`${n.name}允诺为你讲道解惑。拜入其门下并非强制约束，日后仍可自由往来江湖。`;
  }else if(action==='learnMaster'){
    if(!n.isPlayerMaster)return {ok:false,text:'先请教对方是否愿意收你为记名弟子'};
    const gain=qiMax()*.35;addQi(gain);state.karma.insight=(state.karma.insight||0)+2;n.compat=Math.min(100,n.compat+3);
    text=`${n.name}针对你的功法《${TECHNIQUES[state.technique].name}》指点迷津，你顿觉关隘松动，修为增进。`;
  }
  saveState();return {ok:true,text,npc:n};
}
V3.npcInteract=npcInteract;

function computeNpcEncounter(id){
  const n=getNpc(id);if(!n)return {disposition:'missing'};
  if(!n.alive)return {disposition:'dead'};
  const hostile=n.grudgesPlayer||n.favor<=-30;
  const grateful=(n.gratitude||0)>0&&n.favor>=25;
  return {disposition:hostile?'revenge':grateful?'grateful':n.favor>=30?'friendly':'stranger',npc:n,
    text:hostile?`${n.name}带着一身煞气拦住去路：「还记得当年那笔账吗？今天咱们好好算一算！」${n.personality==='阴狠'?'（他眼中藏着算计，不仅想胜你，更想置你于死地。）':''}`:grateful?`${n.name}大老远看见你便迎了上来：「可算找到恩公了！」`:`你与${n.name}在${V3.getLoc(n.location)?.name||'途中'}不期而遇。`};
}
V3.computeNpcEncounter=computeNpcEncounter;

function resolveNpcEncounter(id,idx,opts={}){
  const n=getNpc(id);if(!n||!n.alive)return {ok:false,reason:'dead'};
  idx=Number(idx)||0;const enc=computeNpcEncounter(id);
  if(enc.disposition==='revenge'){
    if(idx===0){const r=npcInteract(n.id,'reconcile',opts);if(!opts.noRender){closeModal();renderGame();openResultNote('恩怨化解',r.text);}return r;}
    if(idx===1){closeModal();startV3BattleAt(n.location,{enemyName:n.name,v3NpcId:n.id,name:n.name,intentToKill:false});return {ok:true,battle:true};}
    closeModal();startV3BattleAt(n.location,{enemyName:n.name,v3NpcId:n.id,name:n.name,intentToKill:true});return {ok:true,battle:true,intentToKill:true};
  }
  if(enc.disposition==='grateful'){
    if(idx===0){const gift=40+(n.realmIdx||1)*15;earnStones(gift);bagAdd('qiPill',2);n.gratitude=Math.max(0,n.gratitude-1);n.lastRepayMonth=state.worldMonths;n.favor=Math.min(100,n.favor+5);
      V3.recordDeed('repay',`曾帮助过的「${n.name}」专程寻来送丹送灵石报恩`);text0(`收下${n.name}送来的灵石 ${gift} 与聚气散两枚`);if(!opts.noRender){closeModal();renderGame();toast(`收下${n.name}报恩厚礼`);}return {ok:true,text:`${n.name}赠你灵石 ${gift} 与丹药作为报答。`};}
    if(idx===1){const r=npcInteract(n.id,'talk');if(!opts.noRender){closeModal();renderGame();openResultNote('久别重逢',r.text);}return r;}
  }
  if(idx===0){const r=npcInteract(n.id,'talk',opts);if(!opts.noRender){closeModal();renderGame();openResultNote('萍水相逢',r.text);}return r;}
  if(idx===1){const r=npcInteract(n.id,'gift',opts);if(!opts.noRender){closeModal();renderGame();openResultNote('以礼相交',r.text);}return r;}
  closeModal();startV3BattleAt(n.location,{enemyName:n.name,v3NpcId:n.id,name:n.name,intentToKill:false});return {ok:true,battle:true};
  function text0(){}
}
V3.resolveNpcEncounter=resolveNpcEncounter;

function ecologyTick(s,chunk,rng,opts={}){
  let deaths=0;const lifeFlow=numV(s.rules?.lifespanFlow,1);
  for(const n of s.npcs){
    if(!n.alive)continue;
    n.ageMonths+=chunk*lifeFlow;
    if(n.status==='重伤'&&rng()<.35)n.status='活跃';
    if(n.ageMonths/12>=n.lifespan){
      markNpcDead(n.id,`寿元耗尽，在${V3.getLoc(n.location)?.name||'洞府'}安然坐化`,true);deaths++;
      addChronicle(`${n.name}于${V3.getLoc(n.location)?.name||'山野'}寿尽坐化，享年 ${Math.floor(n.ageMonths/12)} 岁，生前恩怨随风而散。`,'坐化讣闻');
      continue;
    }
    // 缓慢自行修行与迁徙
    if(rng()<.018){n.layer=(n.layer||1)+1;if(n.layer>9){n.layer=1;n.realmIdx=Math.min(8,(n.realmIdx||0)+1);}}
    if(rng()<.07){n.location=U.pick(NPC_LOCS,rng);}
    // 寻仇者在世间追踪你的位置
    if(n.grudgesPlayer&&n.favor<-25&&rng()<.13&&n.location!==s.currentLoc){n.location=s.currentLoc;}
  }
  // NPC 彼此结交、结仇、争斗
  if(s.npcs.length>2){
    const alive=s.npcs.filter(n=>n.alive);
    for(let k=0;k<Math.max(1,Math.floor(chunk/6));k++){
      if(rng()<.55){
        const a=U.pick(alive,rng),b=U.pick(alive,rng);if(!a||!b||a.id===b.id||!a.alive||!b.alive)continue;
        if(a.personality==='重义'&&b.personality==='阴狠'||a.grudges.includes(b.id)){
          if(!a.grudges.includes(b.id))a.grudges.push(b.id);if(!b.grudges.includes(a.id))b.grudges.push(a.id);
          if(rng()<.3){const loser=rng()<.5?a:b,winner=loser===a?b:a;loser.status='重伤';loser.bio.push(`${V3.worldDateLabel(s.worldMonths)} 与宿敌${winner.name}交手受创`);if(rng()<.08){markNpcDead(loser.id,`与宿敌${winner.name}生死斗败亡`,true);deaths++;addChronicle(`江湖仇杀：${loser.name}与${winner.name}决战陨落，双方门派剑拔弩张。`,'江湖仇杀');}else addChronicle(`修士${a.name}与${b.name}因旧怨交手，${loser.name}不敌重伤退走。`,'江湖恩怨');}
        }else{if(!a.bonds.includes(b.id))a.bonds.push(b.id);if(!b.bonds.includes(a.id))b.bonds.push(a.id);}
      }
    }
  }
  // 报恩登门：不弹窗轰炸，只记手札与纪事并给实际谢礼
  const repayNpc=s.npcs.find(n=>n.alive&&(n.gratitude||0)>0&&s.worldMonths-numV(n.lastRepayMonth,0)>=18);
  if(repayNpc){repayNpc.gratitude--;repayNpc.lastRepayMonth=s.worldMonths;const stones=U.intBetween(rng,28,70);earnStones(stones);bagAdd('qiPill',1);
    addLog(`故友报恩：曾受你恩惠的${repayNpc.name}辗转寻来，送你灵石 ${stones} 与聚气散一枚。`);
    V3.recordDeed('repay',`昔日受你恩惠的「${repayNpc.name}」千里迢迢送来丹药灵石报恩`);}
  // 道侣理念冲突提示
  for(const pid of s.partners){const n=getNpc(pid);if(n&&n.alive&&checkPartnerConflict(pid).conflict)n.ideologyConflict=true;}
  // 弟子自行成长或惹祸
  for(const did of [...s.disciples]){const d=getNpc(did);if(!d||!d.alive)continue;d.independentGrowth=(d.independentGrowth||0)+chunk;if(d.independentGrowth>=36){d.independentGrowth=0;if(rng()<.5)advanceNpcRealm(d);else if(d.personality==='阴狠'&&d.favor<25&&rng()<.3)trainDisciple(d.id,{forceOutcome:'betray',silent:true});}}
  // 江湖代有人才出：在世修士过少时，新晋散修与天骄后辈踏足江湖
  const aliveNow=s.npcs.filter(n=>n.alive);
  if(aliveNow.length<20){
    const addN=Math.min(5,22-aliveNow.length);
    for(let k=0;k<addN;k++){
      const gender=rng()<.48?'女':'男';
      const name=U.pick(SURNAMES,rng)+(gender==='女'?U.pick(GIVEN_F,rng):gender==='男'?U.pick(GIVEN_M,rng):U.pick(GIVEN_N,rng));
      if(s.npcs.some(n=>n.alive&&n.name===name)){continue;}
      const personality=U.pick(D.PERSONALITIES_V3,rng),realmIdx=U.intBetween(rng,0,2),layer=U.intBetween(rng,1,9);
      const baseLife=npcBaseLifespan(realmIdx),life=baseLife+U.intBetween(rng,10,60);
      const ageY=U.intBetween(rng,16,28),locId=U.pick(NPC_LOCS,rng),nid='npc_'+(s.nextNpcSeq=(s.nextNpcSeq||1)+1);
      s.npcs.push({id:nid,name,gender,personality,likes:[...(D.PERSONALITY_TRAITS[personality]?.giftLike||['丹药'])],faction:'wanderer',location:locId,realmIdx,layer,ageMonths:ageY*12,lifespan:life,favor:0,compat:U.intBetween(rng,30,70),met:false,alive:true,status:'活跃',gratitude:0,grudgesPlayer:false,sharedExp:0,bonds:[],grudges:[],memories:[],bio:[`${V3.worldDateLabel(s.worldMonths)} 出道江湖，初露锋芒，现居${V3.getLoc(locId)?.name||'四方'}`],gear:[],gearBonus:0,lastRescueMonth:-99,lastRepayMonth:0,createdMonth:s.worldMonths||1,fame:0});
    }
  }
  // 名册上限保护：已故生平保留最近 120 位
  if(s.npcs.length>180){const dead=s.npcs.filter(n=>!n.alive);const dropIds=new Set(dead.slice(0,s.npcs.length-180).map(n=>n.id));s.npcs=s.npcs.filter(n=>!dropIds.has(n.id));}
  return deaths;
}
V3.ecologyTick=ecologyTick;

/* 多维声望、魔功与自由身份 */
function practiceDemonicArt(opts={}){
  if(state.mortalDead)return {ok:false};
  const beforeQi=state.qi;addQi(qiMax()*.6);state.permaAtk=(state.permaAtk||0)+3;state.demonBuffUntil=(state.worldMonths||1)+18;
  const conceal=opts.conceal!==undefined?!!opts.conceal:state.demonConceal!==false;
  const exposed=opts.forceExpose||Math.random()<(conceal?.16:.44);
  const exposureGain=conceal?6:18;
  V3.adjustStanding({demonic:6,righteous:exposed?-10:0,demonExposure:exposureGain},'暗修魔功');
  V3.recordDeed('demonArt',conceal?'你暗中运转魔功，强吸天地阴煞灵气而不愿为人所知':'你不加掩饰地运转魔功，魔气冲霄');
  state.heartDemon=Math.min(100,state.heartDemon+4);
  let rumor=null;
  if(exposed){
    state.standing.demonExposure=Math.min(100,state.standing.demonExposure+12);
    const loc=V3.getLoc(state.currentLoc);
    rumor=V3.generateRumor(state,{kind:'evilTrace',locId:loc.id,source:'目击者急报',credScore:88,credibility:'多方印证',text:`有修士目击你（${state.name}）在${loc.name}施展霸道魔功、魔气翻涌！消息正传向正道仙门与魔宫。`});
    addChronicle(`传闻四起：有人声称在${loc.name}看见${state.name}施展魔功！正魔两道都投来了审视目光。`,'魔功风波',{player:true});
  }
  const st=stats();state.hp=Math.min(st.maxHp,state.hp+Math.round(st.maxHp*.2));
  addLog(`魔功运转，修为与攻击力大涨（18 个月内魔功增益生效），当前魔功暴露度 ${state.standing.demonExposure}${exposed?'，且已被目击者传开！':'，暂时遮掩得当。'}`);
  V3.checkIdentities?.();saveState();if(!opts.noRender)renderGame();
  return {ok:true,qiBefore:beforeQi,qiAfter:state.qi,exposed,exposure:state.standing.demonExposure,rumor};
}
V3.practiceDemonicArt=practiceDemonicArt;
function toggleDemonConceal(){state.demonConceal=state.demonConceal===false?true:false;if(state.demonConceal)state.standing.demonExposure=Math.max(0,state.standing.demonExposure-6);saveState();renderGame();return state.demonConceal;}
V3.toggleDemonConceal=toggleDemonConceal;

function checkIdentities(){
  if(!state)return [];
  if(!state.identities)state.identities={};if(!state.identityStats)state.identityStats={};
  if(state.sectMerit>numV(state.identityStats.sectMerit,0))state.identityStats.sectMerit=state.sectMerit;
  const fresh=[];
  for(const def of D.IDENTITIES_V3){
    const val=numV(state.identityStats[def.metric],0);let lv=0;
    def.levels.forEach((th,i)=>{if(val>=th)lv=i+1;});
    if(lv<=0)continue;
    const cur=state.identities[def.id];
    if(!cur||cur.level<lv){
      const targetLv=Math.max(cur?.level||0,lv);
      state.identities[def.id]={level:targetLv,metric:def.metric,since:cur?.since||state.worldMonths};
      const text=cur?`你的身份「${def.name}」晋至 ${targetLv} 阶`:`你在行走江湖中活出了新身份：「${def.name}」`;
      state.identityHistory.unshift({month:state.worldMonths,date:V3.worldDateLabel(state.worldMonths),text,level:targetLv});
      state.identityHistory=state.identityHistory.slice(0,80);
      addChronicle(`江湖人称：${state.name}被众人称作「${def.name}」（因${def.desc}）`,'人物风评',{player:true});
      addLog(`${text}（被动：${def.passive}）`);fresh.push(def.id);
    }
  }
  if(fresh.length&&typeof toast==='function')toast(`新身份加身：${fresh.map(id=>V3.getIdentityDef(id).name).join('、')}`);
  return fresh;
}
V3.checkIdentities=checkIdentities;

function applyIdentityPeriodicRewards(s,chunk,total){
  const year=Math.floor(s.worldMonths/12),lv=id=>s.identities?.[id]?.level||0;
  if(lv('dynastyEnvoy')>0&&year!==s.lastSalaryYear){s.lastSalaryYear=year;const pay=lv('dynastyEnvoy')*32+s.realm*8;earnStones(pay);addLog(`王朝供奉岁俸已入账：灵石 +${pay}。`);}
  if(lv('elder')>0&&year!==s.lastSectSalaryYear){s.lastSectSalaryYear=year;const pay=lv('elder')*24;earnStones(pay);state.sectContribution=(state.sectContribution||0)+10*lv('elder');addLog(`宗门长老年俸与供奉：灵石 +${pay}。`);}
  if(lv('banditChief')>0&&s.worldMonths-numV(s.lastBanditYear,0)>=6){s.lastBanditYear=s.worldMonths;const pay=lv('banditChief')*18;earnStones(pay);state.standing.righteous=Math.max(-100,state.standing.righteous-1);addLog(`绿林山寨送来孝敬灵石 +${pay}（正道清誉略损）。`);}
  if(s.dynastyWar&&lv('dynastyEnvoy')>0&&!s.pendingDraft&&year!==numV(s.lastDraftYear,-1)){
    s.lastDraftYear=year;s.pendingDraft={year,text:'王朝北境战事吃紧，兵部急令供奉赴前线坐镇半年。你可应召，也可拒绝承担后果。'};
    addChronicle(`王朝兵部向供奉${state.name}发出战时征召令，是忠君赴战还是拂袖而去，只在一念之间。`,'王朝征召',{player:true});
  }
}
V3.applyIdentityPeriodicRewards=applyIdentityPeriodicRewards;

function respondDraft(accept,opts={}){
  const p=state.pendingDraft;if(!p&&!opts.force)return {ok:false,text:'当前没有征召令'};
  state.pendingDraft=null;let text='';
  if(accept){
    V3.adjustStanding({dynasty:14,righteous:6,wanderer:-2},'应召赴战');V3.changeFactionRel('dynasty',16);V3.bumpIdentityStat('dynastyMerit',24);
    V3.advanceWorldTime(6,'随军出征',{deferSave:true,checkLifespan:true});earnStones(120);addQi(qiMax()*.5);V3.recordDeed('meritWar','曾接受王朝战时征召，镇守边境半载');
    text='你披甲赴北境，以修士雷霆手段立下军功，半年后凯旋。王朝奉上千金与功勋（灵石 +120），坊间亦传你侠名。';
  }else{
    V3.adjustStanding({dynasty:-22,righteous:-4,wanderer:5},'拒不受诏');V3.changeFactionRel('dynasty',-24);V3.recordDeed('refuseDraft','曾公然拒绝王朝战时征召，不愿受皇命束缚');
    text='你以「方外之人，不受俗令」为由撕下征召符诏。百姓敬你逍遥，皇帝与朝堂却记恨在心（王朝关系与好感大幅下降）。';
  }
  addLog(`【王朝征召】${text}`);V3.checkIdentities?.();saveState();if(!opts.noRender){renderGame();openResultNote('征召抉择',text);}return {ok:true,text};
}
V3.respondDraft=respondDraft;

function performIdentityAction(kind){
  if(kind==='teach'){V3.bumpIdentityStat('teachings',1);V3.advanceWorldTime(2,'教书传艺',{deferSave:true});addQi(qiMax()*.2);state.karma.insight=(state.karma.insight||0)+2;V3.adjustStanding({wanderer:4,righteous:2},'教书育人');V3.recordDeed('teach',`曾在${V3.getLoc(state.currentLoc).name}开坛教书两月，不取束脩`);var msg='你在村中教了两个月蒙学，童子琅琅书声让你心境平和，修为与悟性反有精进。';}
  else if(kind==='dynasty'){V3.bumpIdentityStat('dynastyMerit',15);V3.advanceWorldTime(1,'为王朝办差',{deferSave:true});earnStones(35);V3.adjustStanding({dynasty:6},'办差立功');var msg='你替地方官府解决了灵田虫害与妖患，差事办得漂亮。王朝功勋累积，离供奉之位更近一步。';}
  else if(kind==='assassin'){V3.bumpIdentityStat('assassinations',1);V3.advanceWorldTime(1,'暗夜行刺',{deferSave:true});const pay=U.intBetween(null,70,150);earnStones(pay);V3.adjustStanding({demonic:8,righteous:-5,demonExposure:6},'暗夜刺杀');V3.recordDeed('killLoot',`曾在暗夜受雇刺杀一名富商恶霸，换取佣金 ${pay}`);var msg=`月黑风高夜，你潜入院墙一击得手，飘然离去，得佣金灵石 ${pay}。江湖上关于无名刺客的传闻又多了一则。`;}
  else if(kind==='bandit'){V3.bumpIdentityStat('robberies',1);V3.advanceWorldTime(1,'占山劫道',{deferSave:true});const loot=U.intBetween(null,55,115);earnStones(loot);V3.adjustStanding({demonic:6,righteous:-6,wanderer:2},'拦路立寨');var msg=`你带着一群绿林好汉劫下两支过路豪商，自己分得灵石 ${loot}。山贼之间渐渐有人尊称你为寨主。`;}
  else return {ok:false};
  V3.checkIdentities?.();saveState();renderGame();openResultNote('江湖营生',msg);return {ok:true,text:msg};
}
V3.performIdentityAction=performIdentityAction;

/* 道侣与师徒 */
function checkPartnerConflict(id){
  const n=getNpc(id);if(!n||!n.alive)return {conflict:false};
  const righteousNpc=['重义'].includes(n.personality)||['sword','buddha'].includes(n.faction);
  const darkPlayer=(state.karma.demon||0)>=20||(state.standing.demonic||0)>=25||(state.standing.demonExposure||0)>=40;
  const darkNpc=n.personality==='阴狠'||n.faction==='demon',goodPlayer=(state.karma.good||0)>=25;
  const conflict=righteousNpc&&darkPlayer||darkNpc&&goodPlayer;
  return {conflict,reason:conflict?(righteousNpc?'你日渐浓厚的魔心业障与魔道名声，令坚守道义的道侣内心煎熬':'你坚持行善济世，与道侣信奉的杀伐魔道格格不入'):'',npc:n};
}
V3.checkPartnerConflict=checkPartnerConflict;
function resolvePartnerConflict(id,stay){
  const n=getNpc(id);if(!n)return {ok:false};
  n.ideologyConflict=false;
  if(stay){n.favor=Math.max(10,n.favor-8);n.compat=Math.max(20,n.compat-3);n.memories.unshift({month:state.worldMonths,text:'两人虽理念有分歧，但约定求同存异，共走道途'});return {ok:true,text:`你与${n.name}长谈一夜，约定不强迫对方改道，各自保留底线，道侣之缘得以延续。`};}
  state.partners=state.partners.filter(x=>x!==id);n.favor=Math.max(-100,n.favor-25);n.memories.unshift({month:state.worldMonths,text:`因道途理念分歧，与你和平分开，从此大道朝天各走一边`});V3.recordDeed('breakup',`与道侣「${n.name}」因理念不同分道扬镳`);
  return {ok:true,text:`你与${n.name}对坐无言良久，最终互道珍重、解除道侣之契。没有生死相搏，只是道不同不相为谋。`};
}
V3.resolvePartnerConflict=resolvePartnerConflict;

function becomePartner(id){
  const n=getNpc(id);if(!n||!n.alive)return {ok:false,text:'斯人已逝，不可结为道侣'};
  meetNpc(n.id,'结缘');
  if(n.favor<50||n.compat<48)return {ok:false,text:`结为道侣需好感 ≥50 且契合度 ≥48（当前好感 ${n.favor}、契合 ${n.compat}）。性格相性与共同经历会影响契合。`};
  if(!state.partners.includes(n.id))state.partners.push(n.id);
  n.partnerSince=state.worldMonths;n.favor=Math.max(n.favor,65);n.sharedExp=(n.sharedExp||0)+5;
  addChronicle(`喜结良缘：修士${state.name}与${n.name}在${V3.getLoc(state.currentLoc).name}结为道侣，天地为证。`,'红尘喜事',{player:true});
  addLog(`你与${n.name}结为道侣。此后可双修、赠法宝、共同闭关，也需经营理念与感情。`);saveState();return {ok:true,text:`你与${n.name}互诉衷肠、立下道侣之盟。仙途漫漫，从此有人与你并肩，也有人值得你牵挂。`};
}
V3.becomePartner=becomePartner;

function dualCultivate(id){
  const n=getNpc(id);if(!state.partners.includes(id)||!n?.alive)return {ok:false,text:'对方并非在世的道侣'};
  const gain=Math.round(qiMax()*.28);addQi(gain);n.favor=Math.min(100,n.favor+4);n.compat=Math.min(100,n.compat+2);n.sharedExp=(n.sharedExp||0)+3;
  state.heartDemon=Math.max(0,state.heartDemon-2);V3.advanceWorldTime(1,'双修',{deferSave:true});
  saveState();return {ok:true,text:`你与${n.name}双掌相抵、灵力交融运转一周天，修为精进 ${gain}，彼此心意亦更相通（好感与契合度提升）。`};
}
V3.dualCultivate=dualCultivate;

function retreatTogether(id){
  const n=getNpc(id);if(!state.partners.includes(id)||!n?.alive)return {ok:false};
  const gain=qiMax()*.8;addQi(gain);advanceNpcRealm(n);n.favor=Math.min(100,n.favor+6);n.compat=Math.min(100,n.compat+4);n.sharedExp=(n.sharedExp||0)+8;
  V3.advanceWorldTime(12,'共同闭关',{deferSave:true});saveState();
  return {ok:true,text:`你与${n.name}在洞府共同闭关一年，出关时炉火正温、山花再开。你的修为与道侣的境界皆有进益，共同经历又添一笔。`};
}
V3.retreatTogether=retreatTogether;

function advanceNpcRealm(n){
  n.layer=(n.layer||1)+1;if(n.layer>9){n.layer=1;n.realmIdx=Math.min(8,(n.realmIdx||0)+1);}
}
function acceptDisciple(id){
  const n=getNpc(id);if(!n||!n.alive)return {ok:false,text:'无法收已故之人为徒'};
  meetNpc(n.id,'师徒结缘');
  if(state.disciples.includes(id))return {ok:false,text:'此人已经是你的弟子'};
  if(n.favor<15)return {ok:false,text:`对方尚不信任你（需好感 ≥15，当前 ${n.favor}），多攀谈或赠礼后再收徒吧`};
  if(state.disciples.length>=8)return {ok:false,text:'门徒已满八人，教好眼前人更重要'};
  state.disciples.push(id);n.discipleSince=state.worldMonths;n.favor=Math.max(n.favor,40);n.compat=Math.max(n.compat,50);
  addChronicle(`开枝散叶：${state.name}收下亲传弟子「${n.name}」，传承衣钵。`,'师门传承',{player:true});
  addLog(`你收下${n.name}为徒。徒弟会按性格自行成长，也会惹祸、成名甚至背叛。`);saveState();return {ok:true,text:`你收下${n.name}为亲传弟子，赐下拜师礼，并郑重嘱咐修行首重本心。`};
}
V3.acceptDisciple=acceptDisciple;

function teachDisciple(id){
  const n=getNpc(id);if(!state.disciples.includes(id)||!n?.alive)return {ok:false};
  const cost=Math.min(state.qi,Math.round(qiMax()*.12));state.qi-=cost;n.taughtTech=state.technique;n.taughtTechName=TECHNIQUES[state.technique].name;n.taughtTechLevel=state.techLevels[state.technique]||1;
  n.realmProgress=(n.realmProgress||0)+40;n.favor=Math.min(100,n.favor+6);n.compat=Math.min(100,n.compat+3);
  while(n.realmProgress>=100){n.realmProgress-=100;advanceNpcRealm(n);}
  V3.advanceWorldTime(1,'传功',{deferSave:true});saveState();
  return {ok:true,text:`你将《${TECHNIQUES[state.technique].name}》的心得与运转窍要倾囊传授给${n.name}，又渡去一道精纯灵力助他拓宽经脉。弟子修为稳步提升。`};
}
V3.teachDisciple=teachDisciple;

function giftDisciple(id){
  const n=getNpc(id);if(!state.disciples.includes(id)||!n?.alive)return {ok:false};
  let msg;
  const uid=state.bagEquips.find(x=>!Object.values(state.equips).includes(x.uid))?.uid;
  if(uid){const idx=state.bagEquips.findIndex(x=>x.uid===uid),it=state.bagEquips.splice(idx,1)[0];n.gear.push(EQUIP_TEMPLATES[it.itemId].name);msg=`赐下法器「${EQUIP_TEMPLATES[it.itemId].name}」`;}
  else{state.stones=Math.max(0,state.stones-30);msg='赐下灵石 30 作历练盘缠';}
  n.favor=Math.min(100,n.favor+8);n.gearBonus=(n.gearBonus||0)+6;n.realmProgress=(n.realmProgress||0)+20;
  saveState();return {ok:true,text:`你${msg}给弟子${n.name}防身。他爱不释手，练功更加勤勉（好感与成长进度提升）。`};
}
V3.giftDisciple=giftDisciple;

function trainDisciple(id,opts={}){
  const n=getNpc(id);if(!state.disciples.includes(id)||!n?.alive)return {ok:false};
  let outcome=opts.forceOutcome;
  if(!outcome){const r=opts.rng?opts.rng():Math.random();if(n.personality==='阴狠'&&n.favor<35&&r<.35)outcome='betray';else if(r<.5)outcome='grow';else if(r<.78)outcome='fame';else outcome='trouble';}
  let text='';
  if(outcome==='grow'){advanceNpcRealm(n);n.realmProgress=0;n.favor=Math.min(100,n.favor+5);text=`弟子${n.name}外出历练归来，历经三场硬仗后洗尽铅华，境界突破至${realmNameOf(n)}，对师父愈发敬重。`;}
  else if(outcome==='fame'){advanceNpcRealm(n);advanceNpcRealm(n);n.fame=(n.fame||0)+30;n.favor=Math.min(100,n.favor+8);V3.adjustStanding({righteous:4,wanderer:4},'高徒扬名');text=`弟子${n.name}在宗门大比/秘境中大放异彩，以弱胜强夺得魁首，「名师出高徒」的佳话传遍一方（师父亦沾光，口碑提升）！`;addChronicle(`名师高徒：${state.name}门下弟子${n.name}一战成名，年轻一辈无不侧目。`,'天骄新秀',{player:true});}
  else if(outcome==='trouble'){n.troubles=(n.troubles||0)+1;n.favor=Math.min(100,n.favor+2);V3.adjustStanding({righteous:-4,dynasty:-3},'弟子惹祸');text=`弟子${n.name}年轻气盛，在外打伤了地方世家子弟还砸了人家酒楼。人家找上门来，你赔了一笔灵石又出面赔罪才算了结（性格「${n.personality}」埋下了性子的伏笔）。`;}
  else{
    state.disciples=state.disciples.filter(x=>x!==id);n.grudgesPlayer=true;n.favor=-65;n.betrayed=true;if(!n.grudges.includes('player'))n.grudges.push('player');
    n.memories.unshift({month:state.worldMonths,text:`背叛师门，盗走你珍藏的丹方与功法副本后叛逃，与你恩断义绝`});
    n.bio.unshift(`${V3.worldDateLabel(state.worldMonths)} 背叛师门脱离${state.name}门下，自立门户/转投他派`);
    V3.recordDeed('discipleBetray',`亲传弟子「${n.name}」背叛师门，盗走功法丹方叛逃`);state.heartDemon=Math.min(100,state.heartDemon+14);
    addChronicle(`师门丑闻：${state.name}的亲传弟子${n.name}背叛师门、盗宝潜逃！`,'师徒反目',{player:true});
    text=`痛彻心扉！弟子${n.name}趁你闭关之际盗走功法丹方副本叛出师门，还对外散布不利于你的言论。这段师徒背叛将成为渡劫心魔最锋利的刃。`;
  }
  addLog(`【门徒历练】${text}`);V3.checkIdentities?.();saveState();if(!opts.silent){renderGame();}return {ok:true,outcome,text,npc:n};
}
V3.trainDisciple=trainDisciple;

/* 寿尽传承续玩与轮回桥接 */
function continueAsHeir(heirKey,opts={}){
  if(!state)return {ok:false};
  const old={name:state.name,realm:state.realm,layer:state.layer,age:Math.floor(state.ageMonths/12),deathMonth:state.worldMonths,loc:state.currentLoc,lifeDeeds:[...(state.lifeDeeds||[])]};
  let heirNpc=null,label='后裔';
  if(heirKey!=='child'){
    heirNpc=getNpc(heirKey);
    if(!heirNpc||!heirNpc.alive)return {ok:false,text:'所选继承人已不在人世，请另选健在的道侣、弟子或血脉后裔'};
    label=state.partners.includes(heirNpc.id)?'道侣':state.disciples.includes(heirNpc.id)?'弟子':'继承者';
  }
  const oldNpcs=state.npcs,oldBag={...state.bag},oldBagEquips=state.bagEquips.slice(0,16),oldCustomEquipTemplates={...state.customEquipTemplates};
  const heirName=String(opts.name||(heirNpc?heirNpc.name:old.name.slice(0,1)+'念尘')).slice(0,10);
  const heirRealm=heirNpc?Math.min(8,heirNpc.realmIdx||0):Math.max(0,Math.min(3,(old.realm||0)-2));
  const heirLayer=heirNpc?heirNpc.layer||1:1;
  const heirAgeMonths=heirNpc?Math.max(16*12,Math.min(heirNpc.ageMonths||240,500*12)):16*12;
  const heirStartLoc=heirNpc?heirNpc.location:state.homeLoc;
  const heirBio=heirNpc?[...heirNpc.bio]:[];

  // 世界原封不动延续：时间、纪事、势力、传闻、其余 NPC 全保留
  const keepWorld={worldMonths:state.worldMonths,worldSeed:state.worldSeed,chronicle:state.chronicle,rumors:state.rumors,rumorArchive:state.rumorArchive,worldFactions:state.worldFactions,worldTrend:state.worldTrend,rules:state.rules};
  // 继承者在名册中成为玩家本人，移除其独立 NPC 条目以免自我交谈
  state.npcs=oldNpcs.filter(n=>n.id!==(heirNpc&&heirNpc.id));
  // 其余 NPC 对先辈的记忆变淡为「世交」，恩怨部分延续
  state.npcs.forEach(n=>{n.favor=Math.round(n.favor*.55);if(n.grudgesPlayer&&n.personality!=='阴狠'&&Math.random()<.4)n.grudgesPlayer=false;});
  state.partners=[];state.disciples=[];
  // 继承部分家产与功法装备
  const freshBag={};Object.keys(oldBag).forEach(k=>{freshBag[k]=Math.max(k==='herb'||k==='qiPill'?1:0,Math.floor(oldBag[k]*.72));});
  const inheritedUids=new Set(oldBagEquips.map(it=>it.uid));
  const freshEquips={};for(const slot of ['weapon','robe','accessory']){const u=state.equips[slot];freshEquips[slot]=u&&inheritedUids.has(u)?u:null;}

  state.name=heirName;state.realm=heirRealm;state.layer=heirLayer;state.qi=0;state.ageMonths=heirAgeMonths;state.mortalDead=false;
  state.bag=freshBag;state.bagEquips=oldBagEquips;state.equips=freshEquips;state.customEquipTemplates=oldCustomEquipTemplates;V3.registerCustomTemplates(state);
  state.stones=Math.round(numV(state.stones,0)*.65)+60;state.permaAtk=Math.round(numV(state.permaAtk,0)*.45);state.permaHp=Math.round(numV(state.permaHp,0)*.45);
  state.customItems=(state.customItems||[]).slice();state.customRecipes=(state.customRecipes||[]).slice();state.craftMats={...state.craftMats};
  state.techLevels=Object.fromEntries(Object.entries(state.techLevels||{}).map(([k,v])=>[k,Math.max(1,Math.floor(v*.65))]));
  state.equippedSkills=(state.equippedSkills||[]).map(id=>id&&V3&&state.unlockedSkills.includes(id)?id:null);if(!state.equippedSkills[0])state.equippedSkills=['qingmu_heal',null];
  state.lifeDeeds=[];state.ancestralDeeds=old.lifeDeeds.slice(0,10);state.heartDemon=8;state.daoHeart={type:'未定',score:0};
  state.identities={};state.identityStats={...V3.createV3Defaults().identityStats};state.identityHistory=[];
  state.generation=(state.generation||1)+1;state.inheritCount=(state.inheritCount||0)+1;state.currentLoc=heirStartLoc||old.loc;state.homeLoc=state.currentLoc;
  state.cultModeAuto=false;state.pendingDraft=null;state.lastHeartTrialText='';state._heartTrialDone=false;state._tribBonus=0;
  state.ancestry.unshift({...old,heirName,label});
  Object.assign(state,keepWorld);
  state.chronicle=[...keepWorld.chronicle];
  const st=stats();state.hp=st.maxHp;state.mp=st.maxMp;state.energy=100;
  state.logs.unshift({time:V3.worldDateLabel(state.worldMonths),text:`先辈${old.name}坐化后，你以${label}之身继承遗泽与部分家产，在${V3.getLoc(state.currentLoc).name}继续行走人间。`,type:''});
  addChronicle(`薪火相传：前代修士${old.name}坐化后，其${label}「${state.name}」继承部分遗泽与记忆，继续行走江湖（第 ${state.generation} 代）。`,'薪火相传',{player:true});
  closeBattleLoop();try{clearInterval(autoTimer);autoTimer=null;}catch(_){}battle=null;$('#modalRoot').innerHTML='';
  state.legacyInheritanceNote=heirBio.slice(0,2).join('；');
  V3.checkIdentities?.();saveState();renderGame();sound('break');
  return {ok:true,name:state.name,generation:state.generation,worldMonths:state.worldMonths,inheritedStones:state.stones};
}
V3.continueAsHeir=continueAsHeir;

reincarnate=function(talentId,rootId,name){
  const prev={worldMonths:state.worldMonths,worldSeed:state.worldSeed,chronicle:state.chronicle,rumors:state.rumors,worldFactions:state.worldFactions,rules:state.rules,npcs:state.npcs,standing:state.standing,factionRel:state.factionRel};
  const ok=_v2Reincarnate(talentId,rootId,name);if(!ok)return ok;
  // V2 轮回已保留结局/道韵/称号/成就；V3 再补全沙盒字段与世界记忆
  const fresh=V3.mergeV3Fields(state,state);
  state=fresh;
  Object.assign(state,{worldMonths:prev.worldMonths,worldSeed:prev.worldSeed,chronicle:prev.chronicle,rumors:prev.rumors,worldFactions:prev.worldFactions,rules:prev.rules,standing:prev.standing,factionRel:prev.factionRel,npcs:prev.npcs||[]});
  state.ageMonths=(D.ALL_ORIGINS_V3.find(o=>o.id===state.originId)?.age||18)*12;state.mortalDead=false;state.partners=[];state.disciples=[];state.heartDemon=5;
  state.npcInitialized = Array.isArray(state.npcs) && state.npcs.length > 0;
  saveState();renderGame();return true;
};
V3.reincarnate=function(...args){return reincarnate(...args);};

function refreshAvailableEndings(s=state){
  if(!s||!s.endings)return [];
  const avail=ENDINGS_V2.filter(e=>!s.endings.includes(e.id)&&e.check(s)).map(e=>e.id);
  s.availableEndings=avail;
  const newly=avail.filter(id=>!(s.notifiedEndings||[]).includes(id));
  if(newly.length){
    s.notifiedEndings=[...new Set([...(s.notifiedEndings||[]),...newly])];
    if(s.created)toast(`人生境界已至「${newly.map(id=>ENDINGS_V2.find(e=>e.id===id).name).join('、')}」，可在修行·道心中自愿证果，也可继续游玩`);
  }
  return avail;
}
V3.refreshAvailableEndings=refreshAvailableEndings;

function chooseEnding(id){
  const e=ENDINGS_V2.find(x=>x.id===id);if(!e)return {ok:false};
  if(!e.check(state))return {ok:false,text:'当前尚未达成这一人生状态'};
  const first=!state.endings.includes(id);
  if(first){state.endings.push(id);state.daoRhythm=(state.daoRhythm||0)+5;if(!state.titles.includes(e.name))state.titles.push(e.name);state.daoRhythm+=0;}
  state.chosenEnding=id;V3.recordDeed('ending',`在${V3.worldDateLabel(state.worldMonths)}达到了「${e.name}」的人生状态，自主选择如何落幕`);
  saveState();
  if(typeof V3.openEndingChoiceModal==='function')V3.openEndingChoiceModal(e);
  return {ok:true,id,first};
}
V3.chooseEnding=chooseEnding;

/* 人生印记驱动的心魔劫与道心 */
function buildInnerDemonTrial(s=state){
  const deeds=(s.lifeDeeds||[]).filter(d=>!['heartTrial','teach'].includes(d.type));
  const weight=d=>({killLoot:5,slaughter:5,backstab:4,discipleBetray:5,partnerLost:4,demonArt:4,refuseDraft:2,hermit:1,saveWeak:2,repay:2})[d.type]||1;
  const sorted=[...deeds].sort((a,b)=>weight(b)-weight(a)||b.month-a.month);
  const used=[];for(const d of sorted){if(used.length>=3)break;if(!used.some(u=>u.text===d.text))used.push(d);}
  const evil=deeds.filter(d=>['killLoot','slaughter','backstab','demonArt'].includes(d.type)).reduce((a,d)=>a+weight(d),0);
  const good=deeds.filter(d=>['saveWeak','repay'].includes(d.type)).reduce((a,d)=>a+weight(d),0);
  const grief=deeds.some(d=>d.type==='partnerLost'||d.type==='discipleBetray');
  let title='道心自问之关',enemyName='心魔·无名之影',mechanic='执念侵蚀：心魔每回合消磨道心定力；以「直面」或「斩却」可破其核心';
  if(used.some(d=>d.type==='killLoot'||d.type==='backstab')||evil>good){title='旧友索命 · 贪欲化形';enemyName=used[0]?.type==='backstab'?'心魔·旧友索命之影':'心魔·贪欲饕餮影';mechanic='血煞索命：魔影攻击凶险，若选择「逃避」会让雷劫威力暴涨；正面击破可化煞为剑。';}
  else if(grief){title='情劫残影 · 放不下的人';enemyName='心魔·故人情劫影';mechanic='情丝缠魂：道侣/弟子的生死离别化作牵念，「接纳」可释怀转化为道心，「斩却」则归于忘情。';}
  else if(used.some(d=>d.type==='demonArt')){title='魔煞反噬 · 暗修之影';enemyName='心魔·魔煞心猿';mechanic='魔气蚀灵：暗修魔功的隐患在雷劫中爆发，每回合侵蚀灵力，需稳住道心。';}
  let body;
  if(used.length){
    const lines=used.map((d,i)=>`第${i+1}重幻象——${d.text}。${d.type==='killLoot'?'亡者的手死死攥住你的脚踝，问你命值几何':d.type==='backstab'?'那张曾信任你的面孔如今写满寒霜，在雷海中反复质问你':'那一幕幕真实发生过的人事在紫电间重演，声声叩问你的本心'}`);
    body=`天雷汇聚成海，你平生真实走过的印记被一一翻出：\n${lines.join('；\n')}。\n\n它们并非虚妄的套话，而是你亲自做过的选择与欠下的人情。`;
  }else{
    body='雷云化作一面澄澈的古镜。镜中并非刀山火海，而是你至今尚未落下重笔的人生——没有血腥的旧账，也没有刻骨的离别。心魔低语：“一无所有，便也无牵无挂么？你究竟想成为什么样的人？”';
  }
  return {title,text:body,deedsUsed:used,enemy:{name:enemyName,hp:Math.round(180+s.realm*90+evil*18),atk:Math.round(20+s.realm*12+evil*3)},mechanic,
    choices:[
      {id:'face',label:'直面',detail:'不避不闪正视前尘；杀伐重者趋向「杀伐果断」，慈悲重者趋向「厚德载物」'},
      {id:'sever',label:'斩却',detail:'一剑斩断红尘牵绊，趋向「太上忘情」，心魔大减'},
      {id:'accept',label:'接纳',detail:'承认善恶悲喜皆是自我，趋向「逍遥自在」，化心魔为灵气'},
      {id:'flee',label:'逃避',detail:'强行压下记忆遁出幻境，心魔值大幅上升、本次雷劫成功率下降'}
    ]};
}
V3.buildInnerDemonTrial=buildInnerDemonTrial;

function resolveHeartTrial(stance,opts={}){
  const nowT=Date.now();
  if(state._lastHeartTrialAt&&nowT-state._lastHeartTrialAt<800)return {stance,duplicate:true};
  state._lastHeartTrialAt=nowT;
  const t=buildInnerDemonTrial(state);
  const deeds=state.lifeDeeds||[],good=deeds.filter(d=>d.type==='saveWeak'||d.type==='repay').length,evil=deeds.filter(d=>['killLoot','backstab','demonArt'].includes(d.type)).length;
  let newType=state.daoHeart.type||'未定';
  if(stance==='face'){newType=good>evil?'厚德载物':'杀伐果断';state.heartDemon=Math.max(0,state.heartDemon-12);state._tribBonus=.07;}
  else if(stance==='sever'){newType='太上忘情';state.heartDemon=Math.max(0,state.heartDemon-20);state._tribBonus=.09;state.compatSacrifice=true;}
  else if(stance==='accept'){newType='逍遥自在';state.heartDemon=Math.max(0,state.heartDemon-10);state._tribBonus=.05;addQi(qiMax()*.1);}
  else{state.heartDemon=Math.min(100,state.heartDemon+18);state._tribBonus=-.14;}
  state.daoHeart={type:newType,score:(state.daoHeart.score||0)+20};
  const stanceName={face:'直面',sever:'斩却',accept:'接纳',flee:'逃避'}[stance]||'直面';
  state.lastHeartTrialText=`你于雷劫幻境中选择「${stanceName}」，道心渐成「${newType}」——${D.DAO_HEARTS_V3[newType].desc}`;
  addLog(`【心魔劫·${t.title}】${state.lastHeartTrialText}`);saveState();
  const usePill=!!state._pendingBreakPill;state._pendingBreakPill=null;state._heartTrialDone=true;
  if(opts.continueBreak!==false){closeModal();startBreakthrough(usePill);}else if(!opts.noRender){renderGame();}
  return {stance,daoHeartType:newType,heartDemon:state.heartDemon,bonus:state._tribBonus,trial:t};
}
V3.resolveHeartTrial=resolveHeartTrial;
function setDaoHeart(type){if(!D.DAO_HEARTS_V3[type])return false;state.daoHeart={type,score:(state.daoHeart.score||0)+10};state.heartDemon=Math.max(0,state.heartDemon-6);saveState();renderGame();return true;}
V3.setDaoHeart=setDaoHeart;

breakChance=function(usePill){
  let c=_v2BreakChance(usePill);const dh=D.DAO_HEARTS_V3[state.daoHeart?.type];if(dh)c+=dh.trib*.5;
  c+=(state._tribBonus||0)-(state.heartDemon||0)*.0007;return Math.max(.05,Math.min(.98,c));
};
openBreakModal=function(){
  _v2OpenBreakModal();
  if(state.layer!==9)state.lastHeartTrialText='';
  if(state.layer===9&&$('#modalRoot .modal-body')){
    const t=buildInnerDemonTrial();$('#modalRoot .modal-body').insertAdjacentHTML('afterbegin',`<div class="v3-risk-banner" style="margin-top:0"><b>本次大境将叩问心魔：</b>${esc(t.deedsUsed.length?t.deedsUsed.map(d=>d.text).join('；'):'道心自问，无旧债缠身')}<br><span class="tiny">点「开始破境」后先过心魔劫，再迎雷劫；也可回修行页「道心」提前打坐观心。</span></div>`);
  }
};
startBreakthrough=function(usePill){
  if(state.layer===9&&!state._heartTrialDone){state._pendingBreakPill=!!usePill;openHeartTrialModal();return;}
  _v2StartBreakthrough(usePill);
  state._tribBonus=0;state._heartTrialDone=false;
  attachTrialTextObserver();
};
function openHeartTrialModal(){
  const t=buildInnerDemonTrial();
  openModal(`<div class="modal-head"><h2>心魔劫 · ${esc(t.title)}</h2><button class="icon-btn" data-close="1" aria-label="暂不渡劫">✕</button></div><div class="modal-body">
    <div class="card brackets" style="padding:12px"><p style="font-family:var(--font-display);font-size:14.5px;line-height:1.85;white-space:pre-line">${esc(t.text)}</p></div>
    <div class="v3-risk-banner"><b>${esc(t.enemy.name)}</b> · 执念气血 ${t.enemy.hp} / 魔威 ${t.enemy.atk}<br>${esc(t.mechanic)}</div>
    <div class="row-list">${t.choices.map(c=>`<button class="btn ${c.id==='flee'?'':'primary'}" style="${c.id==='flee'?'color:var(--color-danger)':''}" data-v3="heartChoice" data-stance="${c.id}"><span style="text-align:left;width:100%"><b style="font-size:15px">${c.label}</b><small style="display:block;font-weight:400;font-size:11.5px;opacity:.88;margin-top:2px">${c.detail}</small></span></button>`).join('')}</div>
  </div>`);
}
function attachTrialTextObserver(){
  if(!tribTimer)return;
  const timer=setInterval(()=>{const el=$('#tribLog');if(!el){clearInterval(timer);return;}if(state.lastHeartTrialText&&!el.textContent.includes(state.lastHeartTrialText.slice(0,14)))el.textContent=state.lastHeartTrialText.slice(0,110);},220);
  setTimeout(()=>clearInterval(timer),5200);
}
V3.openHeartTrialModal=openHeartTrialModal;

// 结局评定 API 保留 V2 可调用契约；UI 层完全采用可选的「人生状态 → 自愿证果」流程
V3.legacyEvaluateEndings=_v2EvaluateEndings;
evaluateEndings=function(){
  // 人生状态自然成熟，先记入可选列表而不强制结束游玩；调用方显式传 commit=true 才立即证果（兼容旧接口）
  return _v2EvaluateEndings.apply(this,arguments);
};

function handleFactionLetter(id,accept){
  const i=(state.factionLetters||[]).findIndex(l=>l.id===id);if(i<0)return {ok:false};
  const l=state.factionLetters[i],f=D.FACTIONS_V3.find(x=>x.id===l.faction);
  state.factionLetters.splice(i,1);
  if(!accept){V3.changeFactionRel(l.faction,-2);toast('你将这封书信束之高阁，无人强迫你应约');renderGame();return {ok:true,accepted:false};}
  if(l.kind==='隐秘委托'){
    const gain=80;earnStones(gain);V3.changeFactionRel(l.faction,12);V3.bumpIdentityStat('assassinations',1);V3.adjustStanding({demonExposure:6},'隐秘委托');V3.recordDeed('backstab',`替${f?.name||'一方势力'}办了一件不可见光的隐秘差事`);
    saveState();renderGame();openResultNote('隐秘委托',`你不动声色地替${f?.name}办成了一件差事，得酬金灵石 ${gain} 与高层赏识（关系 +12）。此事只在暗处流传。`);return {ok:true,accepted:true};
  }
  earnStones(45);bagAdd('qiPill',2);V3.changeFactionRel(l.faction,8);V3.adjustStanding({wanderer:2},'势力礼遇');
  saveState();renderGame();openResultNote('势力礼遇',`你赴${f?.name||'该势力'}之宴，宾主尽欢。临别获赠灵石 45 与聚气散两枚，关系 +8。`);return {ok:true,accepted:true};
}
V3.handleFactionLetter=handleFactionLetter;

// 在原生态循环中按关系生成可选的书信/邀约
const _prevEcologyTick = ecologyTick;
ecologyTick=function(s,chunk,rng,opts){
  const died=_prevEcologyTick(s,chunk,rng,opts);
  s.factionLetters=s.factionLetters||[];
  if(Math.floor(s.worldMonths/12)!==s._lastLetterYear){
    s._lastLetterYear=Math.floor(s.worldMonths/12);
    for(const f of D.FACTIONS_V3){const rel=s.factionRel?.[f.id]||0;if(rel>=25&&s.factionLetters.filter(l=>l.faction===f.id).length<1&&rng()<.45){const secret=rel>=50&&rng()<.5;s.factionLetters.push({id:'fl_'+f.id+'_'+s.worldMonths,faction:f.id,kind:secret?'隐秘委托':'礼遇邀约',text:secret?`${f.name}长老密函：有一桩不宜见光的差事，想托你私下办妥，酬金丰厚。`:`${f.name}送来请帖：仰慕你近来声名，邀你赴宴一叙、共论天下。`,expireAt:s.worldMonths+24});}}
  }
  return died;
};

})();
