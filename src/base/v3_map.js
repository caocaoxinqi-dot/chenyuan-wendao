/* V3 模块三：自由大地图、跨区行旅、路途奇遇、遗闻转化与战斗桥接 */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = V3.data, U = V3.util;
const _v2StartBattle = startBattle;
const _v2SyncBattleDOM = syncBattleDOM;
const _v2WinBattle = winBattle;
const _v2ResolveEnemyTurn = resolveEnemyTurn;
const _v2Explore = explore;

let v3PendingTravelId = null;

function routeInfo(fromId,toId,s=state){
  const from=V3.getLoc(fromId)||D.LOCATIONS_V3[0],to=V3.getLoc(toId)||D.LOCATIONS_V3[0];
  const dist=Math.hypot(to.x-from.x,to.y-from.y);
  const crossRegion=from.region!==to.region;
  let months=Math.max(1,Math.round(dist/18))+(to.terrain==='sea'||to.terrain==='coast'?2:0)+(to.danger>=8?1:0);
  const fly=(s.realm||0)>=3||numFlag(s);const wLv=s.identities?.wanderer?.level||0;
  if(fly)months=Math.max(1,Math.ceil(months*.7));if(wLv)months=Math.max(1,months-Math.min(2,wLv));
  if(to.terrain==='sea'&&!fly)months+=1;
  const warnings=[];
  if(to.danger>=6)warnings.push(`此地凶险度 ${to.danger}/10，当前你的战力约 ${Math.round((V3?stats().power:0))}，越级闯入可能重伤或掉落灵石（仍可强行前往）`);
  if(to.terrain==='sea')warnings.push(fly?'海路辽阔：可御器跨海，途中偶有风浪与妖兽':'需渡海：未备飞行法器亦可乘船前往，仅耗时更久，并非禁入');
  if(to.terrain==='miasma')warnings.push('瘴气弥漫：无避瘴丹药时抵达会损失少量气血，可用自创解毒丹化解');
  if(to.terrain==='void')warnings.push('虚空乱流：空间裂缝不稳定，行程凶险，但绝不设境界硬锁');
  if(to.terrain==='ice'&&(s.realm||0)<2)warnings.push('极寒之地：低境界修士抵御寒潮较吃力，气血会持续受冻');
  const fRel=s.factionRel?.[to.faction];if(typeof fRel==='number'&&fRel<=-35)warnings.push(`势力敌意：当地势力对你评价恶劣（${fRel}），入城可能遭到盘查或伏击`);
  return {from:from.id,to:to.id,crossRegion,months,distance:Math.round(dist),warnings,fly,energyCost:Math.max(3,Math.min(25,4+months*2-wLv*2))};
}
function numFlag(s){return (s.bagEquips||[]).some(it=>it.level>=4);}

function adjustStanding(delta={},reason=''){
  if(!state.standing)state.standing={righteous:0,demonic:0,wanderer:0,demonRace:0,dynasty:0,demonExposure:0};
  const map={righteous:['正道声望','righteous'],demonic:['魔道凶名','demonic'],wanderer:['散修口碑','wanderer'],demonRace:['妖族态度','demonRace'],dynasty:['王朝关系','dynasty'],demonExposure:['魔功暴露度','demonExposure']};
  const changes=[];
  for(const [k,v0] of Object.entries(delta)){
    if(!map[k])continue;const v=Number(v0)||0;if(!v)continue;
    state.standing[k]=Math.max(map[k][1]==='demonExposure'?0:-100,Math.min(100,(state.standing[k]||0)+v));
    changes.push(`${map[k][0]}${v>0?'+':''}${v}`);
  }
  if(delta.righteous)state.karma.good=Math.max(0,(state.karma.good||0)+Math.round(delta.righteous/3));
  if(delta.demonic)state.karma.demon=Math.max(0,(state.karma.demon||0)+Math.round(delta.demonic/3));
  if(reason&&changes.length)addLog(`【${reason}】${changes.join('、')}`);
  return changes.join('、');
}
V3.adjustStanding=adjustStanding;

function changeFactionRel(fid,delta){
  if(!D.FACTIONS_V3.some(f=>f.id===fid))return 0;
  state.factionRel[fid]=Math.max(-100,Math.min(100,(state.factionRel[fid]||0)+delta));return state.factionRel[fid];
}
V3.changeFactionRel=changeFactionRel;

function startV3BattleAt(locId,opts={}){
  const loc=V3.getLoc(locId)||V3.getLoc(state.currentLoc)||D.LOCATIONS_V3[0];
  const m={id:loc.mapId,name:loc.name,sub:loc.desc,enemies:loc.enemies.slice(),drop:loc.drop,unlock:0};
  state.lastExploreLocId=loc.id;
  _v2StartBattle(m,opts);
  if(!battle)return null;
  const tScale=(0.72+loc.danger*0.13)*(numR(state.rules?.talentDensity,1)*0.5+0.5);
  const realmBoost=1+Math.max(0,(loc.danger-4)*.11);
  const mult=tScale*realmBoost;
  battle.maxHp=Math.max(20,Math.round(battle.maxHp*mult));battle.hp=battle.maxHp;
  battle.atk=Math.max(3,Math.round(battle.atk*(0.8+loc.danger*.065)));battle.def=Math.max(0,Math.round(battle.def*(0.8+loc.danger*.07)));
  battle.v3LocId=loc.id;battle.v3LocName=loc.name;
  if(opts.enemyName){battle.name=opts.enemyName;battle.logs[0].text=`你在${loc.name}遭遇了「${battle.name}」${opts.v3NpcId?'（旧怨相逢）':'（首领）'}，战斗开始！`;}
  if(opts.legendId)battle.legendId=opts.legendId;
  if(opts.v3NpcId){battle.v3NpcId=opts.v3NpcId;battle.intentToKill=!!opts.intentToKill;}
  if(opts.energyFree!==true){/* 精力在入口扣除 */}
  if(state.talismanBuffs&&state.talismanBuffs.turns>0)pushBattle('me',`护身符箓灵光闪耀，攻防加成持续生效（剩 ${state.talismanBuffs.turns} 场）。`);
  // 友善高好感修士在同一地域助阵
  const ally=state.npcs.find(n=>n.alive&&n.location===loc.id&&n.favor>=55&&n.gratitude>0);
  if(ally&&!opts.v3NpcId){const dmg=Math.round(battle.maxHp*.1);battle.hp=Math.max(1,battle.hp-dmg);pushBattle('sys',`旧友${ally.name}恰好路过，出手替你削弱了敌方气焰（敌方气血 -${dmg}）！`);recordDeed('repay',`${ally.name}在你历练遇险时出手相助`);}
  syncBattleDOM();saveAndHeader();
  return battle;
}
function numR(v,d){const n=Number(v);return Number.isFinite(n)?n:d;}
V3.startV3BattleAt=startV3BattleAt;window.startV3BattleAt=startV3BattleAt;

// 保留独立战斗接口与 #battleLog 节点身份，只桥接 3.0 地域名与自创丹药
startBattle=function(m,opts={}){
  _v2StartBattle(m,opts);
  if(battle){battle.v3LocName=m.name||MAPS[battle.mapId]?.name||'荒野';syncBattleDOM();}
  return battle;
};
syncBattleDOM=function(){
  _v2SyncBattleDOM();
  if(!battle||!$('#battleLog'))return;
  if(battle.v3LocName&&$('#enemySub'))$('#enemySub').textContent=`${battle.v3LocName} · 第 ${battle.round} 回合`;
  if(!battle.over){
    const customs=(state.customItems||[]).filter(x=>x.type==='pill'&&x.count>0).slice(0,2);
    const html=customs.map(c=>`<button class="btn soft skill-btn" data-v3="useBattleItem" data-id="${esc(c.id)}"><span>${esc(c.name.slice(0,4))}</span><small>自创丹 · 剩 ${c.count}</small></button>`).join('');
    if(html)$('#battleActions').insertAdjacentHTML('beforeend',html);
  }
};
winBattle=function(){
  if(!battle)return;
  const b=battle,wasWin=b.over==='win';
  if(wasWin)return;
  _v2WinBattle();
  if(b.over!=='win')return;
  const loc=b.v3LocId&&V3.getLoc(b.v3LocId);
  if(loc||/妖|兽|狼|蛇|蛟|蟒|蛛|蝎/.test(b.name)){V3.bumpIdentityStat('beastKills',loc&&(loc.region==='nanjiang'||loc.region==='qinghuang')?2:1);if(loc?.faction==='demonRace')V3.changeFactionRel('demonRace',-2);}
  if(/魔|邪/.test(b.name)){V3.adjustStanding({righteous:2,demonic:-1},'斩除魔修');V3.changeFactionRel('demon',-2);}
  if(state.talismanBuffs?.turns>0){state.talismanBuffs.turns--;if(state.talismanBuffs.turns===0)state.talismanBuffs={atk:0,def:0,turns:0};}
  if(b.legendId){const r=V3.completeWorldLegend(b.legendId,{silent:true});if(r&&r.ok){b.reward.extra=(b.reward.extra||'')+'、遗闻重赏 '+r.legend.stones+' 灵石';pushBattle('sys',`你又解开了「${r.legend.title}」遗闻：额外灵石与修为已入账！`);}}
  if(b.v3NpcId){
    const n=V3.getNpc(b.v3NpcId);
    if(n&&n.alive){
      if(b.intentToKill){V3.markNpcDead(n.id,`被${state.name}追杀致死`,false);}
      else{n.favor=Math.max(-100,n.favor-14);n.status='重伤';n.hpState='重伤';n.memories.unshift({month:state.worldMonths,text:`败给${state.name}，怀恨在心（${V3.worldDateLabel(state.worldMonths)}）`});n.bio.push(`${V3.worldDateLabel(state.worldMonths)} 与${state.name}交手落败，受伤退走`);pushBattle('sys',`${n.name}重伤遁走，此梁子算是结下了（日后可能寻仇）。`);}
    }
  }
  V3.checkIdentities?.();
  saveState();syncBattleDOM();
};

resolveEnemyTurn=function(usedSkillId){
  _v2ResolveEnemyTurn(usedSkillId);
  if(!battle||state.mortalDead)return;
  const b=battle,st=stats();
  // 道侣或知交危难救援
  if((b.over==='lose'||(state.hp>0&&state.hp<st.maxHp*.16))&&!b._rescued){
    const candidates=(state.partners||[]).concat(state.disciples||[]).map(id=>V3.getNpc(id)).filter(n=>n&&n.alive)
      .concat(state.npcs.filter(n=>n.alive&&(n.gratitude||0)>0&&n.favor>=35));
    const helper=candidates.find(n=>(state.worldMonths-(n.lastRescueMonth||-99))>=6);
    if(helper){
      b._rescued=true;helper.lastRescueMonth=state.worldMonths;
      b.over=null;b.auto=false;b.playerShield=Math.round(st.maxHp*.18);state.hp=Math.max(state.hp,Math.round(st.maxHp*.36));
      closeBattleLoop();pushBattle('me',`危难之际，${helper.name}踏空而来，以法诀护住你的心脉（气血恢复至 ${state.hp}，护盾 +${b.playerShield}）！`);
      V3.recordDeed('repay',`命悬一线时，${helper.name}不顾自身安危出手相救`);helper.memories.unshift({month:state.worldMonths,text:`在生死关头出手救下了你`});
      addChronicle(`${state.name}遇险，幸得修士${helper.name}仗义出手相救。`,'江湖义气');
    }
  }
  if(b.over==='lose'&&state.talismanBuffs?.turns>0){state.talismanBuffs.turns--;if(state.talismanBuffs.turns<=0)state.talismanBuffs={atk:0,def:0,turns:0};}
  saveState();syncBattleDOM();
};

function locationExplore(opts={}){
  if(state.mortalDead){V3.openLifespanModal?.();return null;}
  const loc=V3.getLoc(opts.locId||state.currentLoc)||D.LOCATIONS_V3[0];
  const wLv=state.identities?.wanderer?.level||0,cost=Math.max(5,10-wLv);
  if(!opts.free&&state.energy<cost){toast(`精力不足（需 ${cost} 点），可在修行页静心调息`);return null;}
  if(!opts.free)state.energy-=cost;
  state.stats.battles++;state.stats.explores=(state.stats.explores||0)+1;V3.bumpIdentityStat('travels',1);
  V3.advanceWorldTime(1,'游历',{deferSave:true});
  const rich=numR(state.rules?.resourceRichness,1),r=Math.random();
  if(r<.55||opts.forceBattle){
    const b=startV3BattleAt(loc.id,opts.boss?{boss:true}:{});
    V3.checkIdentities?.();saveState();return {type:'battle',loc:loc.id,battle:b};
  }
  if(r<.82||opts.forceGather){
    const n=Math.max(1,Math.round((3+rnd(1,4))*(loc.terrain==='miasma'||loc.terrain==='void'?1.2:1)*rich));
    bagAdd(loc.drop,n);if(loc.drop!=='herb')bagAdd('herb',2);
    const customGain=V3.giveRandomCraftMats?V3.giveRandomCraftMats(4,opts.rng||Math.random):4;
    addQi(qiMax()*.14);earnStones(Math.round(rnd(10,26)*rich));
    if(loc.features?.includes('ruin')||loc.terrain==='mountain'&&loc.danger>=5)V3.bumpIdentityStat('tombs',1);
    addLog(`在${loc.name}寻得${MATS[loc.drop].name} ×${n}，另得若干灵材与散碎灵石。`);
    V3.checkIdentities?.();saveState();renderGame();
    if(!opts.silent)openResultNote(`${loc.name} · 就地历练`,`你在${loc.name}避开强敌耳目，采得 ${MATS[loc.drop].name} ×${n}，寻到灵材 ${customGain} 份，修为亦有小进。`);
    return {type:'gather',loc:loc.id,count:n,customMats:customGain};
  }
  const rm=V3.generateRumor(state,{locId:loc.id,source:'实地寻访'});
  const here=state.npcs.filter(n=>n.alive&&n.location===loc.id&&!n.met);
  if(here.length){const npc=here[0];V3.meetNpc(npc.id,'野外遇合');}
  addLog(`在${loc.name}打探到一段风闻：「${rm.title}」。`);saveState();renderGame();
  if(!opts.silent)openResultNote(`${loc.name} · 风闻入耳`,`你在当地人闲谈中听到：${rm.text}\n（已收入传闻簿，有效期 ${V3.formatMonths(rm.expireAt-state.worldMonths)}。）`);
  return {type:'rumor',loc:loc.id,rumor:rm};
}
explore=function(mapId,opts={}){
  if(opts.legacy||(!state.v3Mode&&false))return _v2Explore(mapId);
  return locationExplore(opts);
};
V3.locationExplore=locationExplore;

/* 路途事件 */
const ROAD_DEFS={
  bandit:{title:'山道劫修',text:loc=>`行至${loc.name}外围的狭窄山道，三名蒙面修士祭起飞剑拦住去路，为首者冷笑道：“留下储物袋，饶你性命！”`},
  caravan:{title:'远行商队',text:loc=>`一支挂着大胤商旗的驮队正在休息，掌柜见你气息不凡，上前招呼你同行，又悄悄压低声音说附近有劫匪出没。`},
  templeRain:{title:'雨夜破庙',text:loc=>`暴雨突至，你躲进${loc.name}外一座漏雨的破庙。庙角蜷缩着一对衣衫单薄的母子，供桌后的泥胎神像却似乎被人撬动过。`},
  battlefield:{title:'古战场残域',text:loc=>`雾气低垂，你误入一片无名古战场。残破兵刃半埋黄土，风中隐约有金铁交鸣与英灵不甘的低吼。`},
  mist:{title:'十里迷雾',text:loc=>`前方升起浓稠白雾，五米外不辨人影。雾中时而飘来异香，时而传来低低的啜泣声。`},
  duel:{title:'散修斗法',text:loc=>`林间空地两名散修正斗得难解难分，飞剑与火符横飞，四周已有不少路人驻足围观，也有人蠢蠢欲动想捡漏。`}
};

function triggerRoadEvent(kindOverride){
  const keys=Object.keys(ROAD_DEFS),kind=ROAD_DEFS[kindOverride]?kindOverride:keys[Math.floor(Math.random()*keys.length)];
  const loc=V3.getLoc(state.currentLoc),def=ROAD_DEFS[kind];
  const choicesMap={
    bandit:[['拔剑迎战','进入独立战斗 · 胜则夺其积蓄'],['破财消灾','支付少量灵石（不足则扣除随身药材）'],['反劫回去','占山立威：高风险高收益，涨山贼履历']],
    caravan:[['护送商队同行','获王朝功绩、正道声望与酬谢'],['与商队交换灵材','花 20 灵石购入一批药性素材'],['劫富济贫，分与流民','散修口碑大涨，但王朝关系下降、落下劫名']],
    templeRain:[['生火调息打坐','恢复气血灵力并略增修为'],['撬开神像查探暗格','摸金盗墓人履历 +1，或有古物或有机关'],['赠药救助这对母子','记录救助弱者人生印记，正道与散修口碑提升']],
    battlefield:[['搜寻残兵法器','摸金履历 +1，可能淘到宝品法器'],['诵经超度亡魂','正道声望与悟性提升，心魔下降'],['炼化战场煞气','修为大涨，但增长魔功暴露度']],
    mist:[['静坐参悟雾中灵机','修为与悟性增长'],['循异香采药','获得大量药性素材与灵药'],['循哭声救人','可能救下遇险修士结下善缘，也可能中了幻象']],
    duel:[['出手调解两方恩怨','两方散修皆记你的情，涨散修口碑'],['旁观参悟招式','增长修为与悟性'],['偷袭重伤者夺宝','刺客履历与杀人夺宝印记，涨魔道凶名与暴露度']]
  };
  state.roadEvent={kind,title:def.title,text:def.text(loc),locId:loc.id,choices:choicesMap[kind].map(([label,detail])=>({label,detail}))};
  if(typeof V3.openRoadModal==='function')V3.openRoadModal();
  return state.roadEvent;
}
V3.triggerRoadEvent=triggerRoadEvent;

function travelTo(locId,opts={}){
  if(state.mortalDead){V3.openLifespanModal?.();return {ok:false,reason:'mortalDead'};}
  const to=V3.getLoc(locId);if(!to){toast('舆图上没有这个地方');return {ok:false,reason:'invalidLoc'};}
  if(to.id===state.currentLoc){if(!opts.quiet)toast(`你已身处${to.name}`);return {ok:false,reason:'sameLoc',locId:to.id};}
  const route=routeInfo(state.currentLoc,to.id);
  const weatherMul = opts.weatherFree || !window.V54World ? 1 : window.V54World.weatherMods(state, 'travel');
  const fateMul = window.V57Fate && V57Fate.travelMul ? V57Fate.travelMul(state) : 1;
  const travelMonths = opts.monthsOverride != null ? opts.monthsOverride : Math.max(0.5, Math.round(route.months * weatherMul * fateMul));
  if(!opts.force&&!opts.riskConfirmed&&(to.danger>=6||route.warnings.length>=2)){
    v3PendingTravelId=to.id;
    if(typeof V3.openRiskModal==='function')V3.openRiskModal(to,route,opts);
    return {ok:false,needConfirm:true,locId:to.id,warnings:route.warnings,months:travelMonths};
  }
  const fromId=state.currentLoc,from=V3.getLoc(fromId);
  state.currentLoc=to.id;state.lastExploreLocId=to.id;state.selectedLocId=to.id;
  V3.bumpIdentityStat('travels',1);
  let span=null;
  if(!opts.skipTimeAdvance) span=V3.advanceWorldTime(travelMonths,'赶路',{deferSave:true,checkLifespan:true});
  const st=stats();let terrainNote='';
  if(!state.mortalDead){
    if(to.terrain==='miasma'){const loss=Math.round(st.maxHp*(state.talismanBuffs?.turns>0?.03:.06));hurt(loss);terrainNote=`瘴气侵体，气血损失 ${loss}。`;}
    if(to.terrain==='ice'&&(state.realm||0)<2){const loss=Math.round(st.maxHp*.04);hurt(loss);terrainNote=`北原寒潮刺骨，气血损失 ${loss}。`;}
    if(to.terrain==='sea'&&Math.random()<.3)terrainNote='海上突遇大风浪，你御法稳住舟楫，平安靠岸。';
  }
  addLog(`自${from.name}启程前往${to.name}，历时${V3.formatMonths(travelMonths)}抵达。${terrainNote}`);
  V3.checkIdentities?.();
  if(span && span.events && span.events.length && window.V55Clock) addLog(`途中纪事：${V55Clock.summaryText(span)}`);
  const out={ok:true,from:fromId,to:to.id,months:travelMonths,crossRegion:route.crossRegion,warnings:route.warnings,event:null,ambushNpcId:null,worldSummary:span,summary:span?span.summary:[]};
  // 恶意高仇恨修士寻仇伏击
  const hostile=state.npcs.find(n=>n.alive&&(n.location===to.id||(n.grudgesPlayer&&Math.random()<.4))&&((n.favor<=-35)||(n.memories||[]).some(m=>/报仇|杀|夺|辱/.test(m.text)))&&(n.favor<=-25));
  let modalOpened=false;
  if(opts.roadEvent!==false){
    const chance=opts.roadEvent?1:(.32+.06*numR(state.rules?.conflictRate,1));
    if(Math.random()<chance){
      const kind=typeof opts.roadEvent==='string'?opts.roadEvent:null;
      const ev=triggerRoadEvent(kind);out.event=ev.kind;modalOpened=true;
      if(opts.interactive===false){const r=resolveRoadChoice(opts.choiceIndex!==undefined?opts.choiceIndex:(ev.kind==='bandit'?1:0),{noRender:true});out.roadResult=r;}
    }
  }
  if(!opts.noAmbush&&!modalOpened&&hostile&&(opts.forceAmbush||Math.random()<(.22+.08*numR(state.rules?.conflictRate,1)))){
    out.ambushNpcId=hostile.id;modalOpened=true;
    if(typeof V3.openNpcEncounter==='function')V3.openNpcEncounter(hostile.id,true);
  }
  // 行路偶遇传闻
  if(Math.random()<.28){const nr=V3.generateRumor(state,{locId:to.id,source:'行路偶遇'});addLog(`途中听闻「${nr.title}」，已记入传闻簿。`);}
  if(!opts.deferSave)saveState();
  if(!modalOpened){renderGame();if(!opts.quiet)toast(`历时${V3.formatMonths(travelMonths)}，抵达${to.name}`);}
  return out;
}
V3.travelTo=travelTo;V3.routeInfo=routeInfo;V3.getPendingTravelId=()=>v3PendingTravelId;

function giveStonesSafe(amount){
  if(amount>=0){earnStones(amount);return amount;}
  const pay=Math.min(state.stones,Math.abs(amount));state.stones-=pay;
  const rest=Math.abs(amount)-pay;if(rest>0){const k=countBag('herb')>0?'herb':'ore';removeBag(k,Math.min(countBag(k),2));}
  return pay;
}

function resolveRoadChoice(idx,opts={}){
  const ev=state.roadEvent;if(!ev){if(!opts.noRender)closeModal();return null;}
  idx=Math.max(0,Math.min(2,Number(idx)||0));const loc=V3.getLoc(ev.locId)||V3.getLoc(state.currentLoc);
  state.roadEvent=null;let text='';
  const st=stats(),rng=Math.random;
  if(ev.kind==='bandit'){
    if(idx===0){closeModal();startV3BattleAt(state.currentLoc,{enemyName:'拦路劫修首领',role:'刺客'});return {battle:true,text:'你与拦路劫修战作一团！'};}
    if(idx===1){const paid=giveStonesSafe(16);state.energy=Math.max(0,state.energy-3);text=`你抛出${paid} 枚灵石（不足部分以药材折价），劫修掂量后让开了山道。你暗记下方位，下次未必再饶他们。`;}
    else{
      if(rng()<.66){const loot=rnd(38,75);earnStones(loot);V3.bumpIdentityStat('robberies',1);V3.adjustStanding({demonic:5,righteous:-5,wanderer:2},'黑吃黑');V3.recordDeed('killLoot',`曾在${loc.name}古道反劫劫修，夺其灵石 ${loot}`);addEquipDrop('ring2','spirit');text=`你佯装解囊，骤然发难放倒为首劫修，反夺灵石 ${loot}，并缴获一枚雷鸣戒。绿林中人很快都知道了你的狠劲。`;}
      else{const loss=Math.round(st.maxHp*.18);hurt(loss);state.hp=Math.max(1,state.hp);text=`反劫不成反被暗算，你硬挨一记毒砂逃出包围，气血损失 ${loss}。`;}
    }
  }else if(ev.kind==='caravan'){
    if(idx===0){earnStones(34);V3.bumpIdentityStat('dynastyMerit',12);V3.adjustStanding({dynasty:5,righteous:3,wanderer:3},'护送商队');changeFactionRel('dynasty',6);text='你一路替商队驱赶狼群、震慑宵小，平安抵达下一处集镇。掌柜奉上酬谢灵石 34，官府也记了你一笔功劳。';}
    else if(idx===1){if(state.stones<20)text='你摸了摸干瘪的储物袋，商队掌柜笑了笑，仍送你两株寻常青灵草。';else{state.stones-=20;const got=V3.giveRandomCraftMats(7);bagAdd('herb',2);text=`你与商队公平交易，花 20 灵石换得 ${got} 份药材矿石，商队掌柜赞你懂行，与你互换了商路传讯符。`;}}
    else{const loot=rnd(60,110);earnStones(loot);V3.bumpIdentityStat('robberies',1);V3.adjustStanding({wanderer:12,dynasty:-14,righteous:-5,demonic:3},'劫富济贫');V3.recordDeed('backstab',`曾在${loc.name}劫掠富户商队，将大半财物散给沿路流民`);bagAdd('blood',3);text=`你截下商队为富不仁的一批黑货，只留少量盘缠，将其余财物散给路边流民。百姓称颂你是侠盗，商队与官府却对你恨之入骨（灵石入账含你自留部分 ${loot}）。`;}
  }else if(ev.kind==='templeRain'){
    if(idx===0){state.hp=Math.min(st.maxHp,state.hp+Math.round(st.maxHp*.28));state.mp=st.maxMp;state.energy=Math.min(100,state.energy+16);addQi(qiMax()*.16);text='你在破庙生起篝火，运功烘干衣衫。雨声敲瓦，反而助你心境澄明，气血灵力恢复不少。';}
    else if(idx===1){V3.bumpIdentityStat('tombs',1);if(rng()<.7){const stones=rnd(35,80);earnStones(stones);V3.giveRandomCraftMats(4);text=`你在神像底座摸到一处精巧暗格，取出前朝香客供奉的灵石 ${stones} 与几件古材。`;}else{const loss=Math.round(st.maxHp*.12);hurt(loss);state.hp=Math.max(1,state.hp);V3.giveRandomCraftMats(2);text=`暗格里连着一张锈蚀的弩机，你闪避不及被擦伤，气血 -${loss}，好歹带走了格中两份灵材。`;}}
    else{if(countBag('healPill')>0)removeBag('healPill',1);else giveStonesSafe(-10);state.karma.good+=3;V3.adjustStanding({righteous:4,wanderer:5},'雨庙救人');V3.recordDeed('saveWeak',`曾在雨夜破庙赠药救助一对逃难母子`);const kid=V3.spawnGratefulNpc?V3.spawnGratefulNpc(loc.id,'雨庙获救'):null;text=`你把丹药与干粮留给母子二人，并替她们封住破窗。妇人含泪记下你的道号「${state.name}」，说今生必报此恩。`;}
  }else if(ev.kind==='battlefield'){
    if(idx===0){V3.bumpIdentityStat('tombs',1);if(rng()<.55){addEquipDrop(rng()<.5?'sword2':'ring2',rng()<.3?'treasure':'spirit');text='你翻遍焦土，寻得一柄保存尚好的紫电飞剑！剑身虽带血锈，灵性犹在。';}else{bagAdd('ore',5);V3.giveRandomCraftMats(3);text='你没能找到完整法器，但收集到不少古战场玄铁残片与炼材。';}}
    else if(idx===1){state.karma.insight+=2;state.heartDemon=Math.max(0,state.heartDemon-5);addQi(qiMax()*.22);V3.adjustStanding({righteous:6,wanderer:3},'超度亡魂');text='你盘膝诵了一夜清心度魂咒，战场的阴风渐渐止息。远方似有无数透明身影向你一拜后消散，道心澄澈。';}
    else{addQi(qiMax()*.45);V3.adjustStanding({demonic:9,demonExposure:7,righteous:-4},'炼化煞气');V3.recordDeed('demonArt',`曾在${loc.name}古战场炼化阴煞血气助长魔功`);text='你逆转经脉，将战场千年煞气尽数吞入丹田。修为暴涨，但眼底掠过一抹不易察觉的赤色。';}
  }else if(ev.kind==='mist'){
    if(idx===0){addQi(qiMax()*.26);state.karma.insight+=2;state.mp=stats().maxMp;text='你不被幻象所惑，就地盘膝吐纳，将雾中浓郁的木水灵机纳入经脉。修为与悟性皆有进益。';}
    else if(idx===1){bagAdd('herb',5);bagAdd('blood',2);const n=V3.giveRandomCraftMats(6);text=`你闭着眼循着灵药特有的苦香前行，穿过迷阵找到一片野生药圃，收获颇丰（另得药性素材 ${n} 份）。`;}
    else{if(rng()<.7){const n=V3.spawnGratefulNpc?V3.spawnGratefulNpc(loc.id,'迷雾相救'):null;state.karma.good+=2;V3.recordDeed('saveWeak',`曾在十里迷雾中寻声救出迷路的修士${n?'「'+n.name+'」':''}`);V3.adjustStanding({righteous:3,wanderer:3},'雾中援手');text=`你循声破雾，发现一名被困在迷阵里的年轻修士${n?'「'+n.name+'」':''}。你带他走出迷雾，他激动地握住你的手连声道谢。`;}else{const loss=Math.round(st.maxHp*.12);hurt(loss);state.hp=Math.max(1,state.hp);text=`哭声竟是一只雾魈的诱饵！你及时祭起护体灵盾斩碎幻象，虽受了些震荡，也斩得妖核一枚。`;bagAdd('core',1);}}
  }else if(ev.kind==='duel'){
    if(idx===0){V3.adjustStanding({wanderer:6,righteous:2},'调停斗法');state.karma.good+=1;text='你祭出法器横亘在两人之间，又点破双方招式破绽各打五十大板。两名散修冷静下来，拱手向你道谢，各自留了你的传讯印记。';V3.meetRandomWanderer?.();}
    else if(idx===1){addQi(qiMax()*.3);state.karma.insight+=3;text='你目不转睛看着两人交手，将他们的发力、走位与灵力运转一一拆解对照。夕阳西下时，你大有领悟。';}
    else{V3.bumpIdentityStat('assassinations',1);V3.adjustStanding({demonic:11,righteous:-11,demonExposure:12,wanderer:-4},'偷袭夺宝');V3.recordDeed('killLoot',`曾在${loc.name}两修斗法时偷袭重伤者夺其财物`);addEquipDrop('sword2',rng()<.3?'treasure':'spirit');earnStones(55);text='你等到其中一人重伤力竭、旁人又未留意的刹那出手，取其储物袋与飞剑后飘然远去。此事一旦传开，你的凶名将多上一笔。';}
  }
  addLog(`【路途·${ev.title}】${text}`);
  V3.checkIdentities?.();V3.checkLifespan?.();saveState();
  if(!opts.noRender){renderGame();openResultNote(`途中奇遇 · ${ev.title}`,text);}
  return {kind:ev.kind,index:idx,text};
}
V3.resolveRoadChoice=resolveRoadChoice;

function closedDoorCultivate(months,opts={}){
  if(state.mortalDead){V3.openLifespanModal?.();return null;}
  months=Math.max(1,Math.min(240,Math.round(Number(months)||12)));
  const fromTotal=totalLevel(),fromRealm=state.realm,fromLayer=state.layer;
  let breakthroughs=0;
  for(let m=0;m<months;m++){
    gainCultivationOnce();gainCultivationOnce();
    if(state.qi>=qiMax()){
      if(state.layer<9){state.qi=Math.max(0,state.qi-qiMax());state.layer++;breakthroughs++;}
      else{state.qi=qiMax();state.karma.insight=(state.karma.insight||0)+1;break;}
    }
    state.mp=stats().maxMp;
  }
  const w=V3.advanceWorldTime(months,'闭关',{deferSave:true,checkLifespan:false});
  if(!state.mortalDead){const st=stats();state.hp=Math.min(st.maxHp,state.hp+Math.round(st.maxHp*.25));state.energy=100;}
  addLog(`你在${V3.getLoc(state.currentLoc).name}闭关${V3.formatMonths(months)}，运转周天不断，${breakthroughs?`冲破 ${breakthroughs} 道小境界瓶颈`:'境界未破但根基更厚'}。出关时天下已是${V3.worldDateLabel(state.worldMonths)}。`);
  if(breakthroughs>=2)addChronicle(`${state.name}闭关多年后再度破境，修士圈皆惊叹其沉潜功夫。`,'个人修行',{player:true});
  V3.checkIdentities?.();V3.checkLifespan?.();saveState();renderGame();
  return {months,fromTotal,toTotal:totalLevel(),fromRealm,fromLayer,realm:state.realm,layer:state.layer,breakthroughs,worldSummary:w};
}
V3.closedDoorCultivate=closedDoorCultivate;

function exploreLegend(id,opts={}){
  const l=V3.getWorldLegends().find(x=>x.id===id||x.legacyId===id);if(!l)return {ok:false};
  if(state.worldLegendsDone.includes(l.id)){toast('这段遗闻的因果已了');return {ok:false,already:true};}
  if(opts.battle){closeModal();startV3BattleAt(l.locId,{boss:true,name:l.title+'镇守者',legendId:l.id});return {ok:true,battle:true};}
  const r=V3.completeWorldLegend(l.id,{silent:true});
  V3.checkIdentities?.();saveState();
  if(!opts.noRender){renderGame();if(r&&r.ok)openResultNote(`遗闻 · ${l.title}`,r.text+'\n\n（这只是世间无数旧闻中的一段，不催你前往下一处。）');}
  return r;
}
V3.exploreLegend=exploreLegend;
V3.locationActions={
  hearTavern(){if(state.stones<5){toast('听一段评书需 5 枚灵石');return null;}state.stones-=5;const r=V3.generateRumor(state,{source:'酒楼听说'});V3.advanceWorldTime(1,'酒楼闲话',{deferSave:true});saveState();renderGame();toast(`酒楼里听来：${r.title}`);return r;},
  jadeMessage(){if(state.stones<8){toast('点亮传讯玉简需 8 枚灵石');return null;}state.stones-=8;const r=V3.generateRumor(state,{source:'传讯玉简',credScore:90});V3.advanceWorldTime(1,'传讯往来',{deferSave:true});saveState();renderGame();toast(`传讯玉简传来消息：${r.title}`);return r;},
  searchLocal(){const r=V3.generateRumor(state,{locId:state.currentLoc,source:'实地寻访'});V3.advanceWorldTime(1,'寻访传闻',{deferSave:true});saveState();renderGame();toast(`你在本地打探到：${r.title}`);return r;}
};

function resolveRumorAction(rumorId,choiceIndex=0,opts={}){
  const r=state.rumors.find(x=>x.id===rumorId);if(!r||r.status!=='active')return {ok:false,reason:'inactive',text:'这条传闻已经落幕了'};
  if(state.currentLoc!==r.locId&&!opts.remote){return {ok:false,needTravel:true,locId:r.locId,text:`线索指向${V3.getLoc(r.locId).name}，需先动身前往当地再探查（舆图不会替你强制导航）。`};}
  const loc=V3.getLoc(r.locId);choiceIndex=Number(choiceIndex)||0;
  let text='',rewardTitle='传闻探查';
  if(r.kind==='swordBirth'){
    if(choiceIndex===0){const pool=r.danger>=6?['sword3','treasure']:['sword2','spirit'];const it=addEquipDrop(pool[0],pool[1]);bagAdd('ore',4);V3.bumpIdentityStat('tombs',1);text=`你循剑鸣穿过乱石，在残碑下寻得古剑！获得${it?EQUIP_TEMPLATES[it.itemId].name:'一柄古剑'}与玄铁 4 份。`;}
    else{V3.adjustStanding({wanderer:5,righteous:2},'成人之美');state.heartDemon=Math.max(0,state.heartDemon-4);addQi(qiMax()*.2);text='你看出一柄古剑与身旁苦苦等候的落魄剑修更有缘，转身飘然而去。对方深深记下了你的风骨，修为亦因心境澄澈而精进。';}
  }else if(r.kind==='secretOpen'){
    if(choiceIndex===0){bagAdd('jade',3);bagAdd('herb',4);V3.giveRandomCraftMats(5);addQi(qiMax()*.35);earnStones(60);text=`你赶在秘境闭合前取走几株灵药、紫晶髓与灵石，还参悟了石壁残文（修为大涨）。秘境随后在你身后缓缓合拢。`;}
    else{addChronicle(`${state.name}抵达${loc.name}秘境门前，见其中凶险未明，转身将名额让给了一个年轻小队。`,'秘境见闻',{player:true});V3.adjustStanding({wanderer:4},'秘境让贤');earnStones(30);text='你选择不趟这浑水，只把查探到的外围安全路线卖给一支商队，落得 30 灵石与一身轻松。';}
  }else if(r.kind==='elderPass'){
    if(choiceIndex===0){V3.bumpIdentityStat('tombs',2);V3.recordDeed('tomb','曾探访前辈坐化洞府并取走遗物');const loss=Math.round(stats().maxHp*.05);if(choiceIndex===0&&Math.random()<.35){hurt(loss);state.hp=Math.max(1,state.hp);}earnStones(85);bagAdd('jade',2);V3.giveRandomCraftMats(4);text=`你破解了坐化洞府的禁制，在蒲团旁找到灵石 85、紫晶髓与前人药囊${loss?`，触动旧禁制被震伤 ${loss} 气血`:''}。摸金生涯又添一笔。`;}
    else{V3.adjustStanding({righteous:6,wanderer:3},'守墓报恩');state.heartDemon=Math.max(0,state.heartDemon-5);addQi(qiMax()*.18);text='你没有翻动前辈遗物，反而替他修补了塌陷的墓门、诵经半日。出洞时山风清朗，你的道心亦沉稳几分。';}
  }else if(r.kind==='auction'){
    if(choiceIndex===0){if(state.stones<60){earnStones(0);text='拍卖会上竞价激烈，你的灵石不足以举牌到底，但近距离观摩宝光让你对炼材多了几分心得（获得药性素材 3 份）。';V3.giveRandomCraftMats(3);}else{state.stones-=60;const rar=r.danger>=5?'treasure':'spirit';const it=addEquipDrop(rar==='treasure'?'robe3':'sword2',rar);text=`你举牌拿下压轴拍品：${EQUIP_TEMPLATES[it.itemId].name}（${RARITIES_V2[rar].name}）！全场修士纷纷侧目打听你的来历。`;}}
    else{const gain=V3.bumpIdentityStat?38:38;earnStones(gain);V3.bumpIdentityStat('soldValue',gain);V3.bumpIdentityStat('soldPills',1);text=`你没买大件，只趁人多支了个小摊，把随身余丹卖出了好价钱（灵石 +${gain}），经商之道越发纯熟。`;}
  }else if(r.kind==='beastTide'){
    if(choiceIndex===0){const myPower=stats().power,need=loc.danger*42+60;if(myPower*(.85+Math.random()*.35)>=need){V3.bumpIdentityStat('beastKills',3);bagAdd('core',4);earnStones(75);V3.adjustStanding({righteous:8,wanderer:5,demonRace:-4},'驰援妖潮');text=`你在兽潮中连斩数头凶妖、救下被围的猎妖队，获妖丹 4 枚、酬谢灵石 75，正道与散修对你交口称赞。`;}else{const loss=Math.round(stats().maxHp*.25);hurt(loss);state.hp=Math.max(1,state.hp);bagAdd('core',1);V3.bumpIdentityStat('beastKills',1);text=`妖潮比传闻中更汹涌！你拼死杀出重围救下一名孩童，仅带回 1 枚妖丹，自身气血损失 ${loss}。`;}}
    else{V3.adjustStanding({demonic:4,demonRace:4},'置身事外');earnStones(20);text='你趁兽潮混乱绕道而行，在无人争抢的山谷顺手采了些灵材，没有去替别人挡刀。';bagAdd('herb',4);}
  }else if(r.kind==='evilTrace'){
    if(choiceIndex===0){if(Math.random()<.6||stats().power>loc.danger*40){earnStones(50);addQi(qiMax()*.25);V3.adjustStanding({righteous:10,demonic:-3},'追剿邪修');V3.changeFactionRel('demon',-10);V3.changeFactionRel('sword',8);text='你设伏重创了作恶邪修，缴获其不义之财灵石 50。正道仙门闻讯为你记下一功，魔宫则把你的名字列入黑名单。';}else{const loss=Math.round(stats().maxHp*.18);hurt(loss);state.hp=Math.max(1,state.hp);V3.adjustStanding({righteous:4,demonExposure:4},'追剿失利');text=`邪修狡猾，布下血阵反咬你一口，你受伤 ${loss} 气血后脱身。`;} }
    else{V3.adjustStanding({demonic:12,righteous:-8,demonExposure:12},'暗通邪修');V3.changeFactionRel('demon',12);V3.changeFactionRel('sword',-10);state.craftMats.mosha=(state.craftMats.mosha||0)+3;V3.recordDeed('backstab','曾暗通邪修、为其遮掩行踪并分赃魔材');text='你替那名邪修引开了追兵，作为回报分到了三块稀缺的魔煞晶。此事若被正道知道，你的名声将一落千丈。';}
  }else if(r.kind==='caveRift'){
    addQi(qiMax()*.48);state.energy=100;V3.giveRandomCraftMats(4);state.karma.insight+=2;
    if(choiceIndex===1){const n=V3.meetRandomWanderer();if(n){n.favor=Math.min(100,n.favor+12);n.compat=Math.min(100,n.compat+5);}V3.adjustStanding({wanderer:5,righteous:2},'福地同享');text='你吸纳了裂口中喷薄而出的先天灵气，又招呼附近一位散修一同分享。灵气与善缘双收。';}
    else text='你独占裂缝灵气席地吐纳半日，修为大幅精进，并捡拾了被灵气滋养的灵材（裂口随后闭合）。';
  }else{
    if(choiceIndex===0){addQi(qiMax()*.3);V3.adjustStanding({demonExposure:15,demonic:8,righteous:-5},'开启魔匣');if(!state.techniques.includes('wuxiang')&&Math.random()<.5){state.techniques.push('wuxiang');text='你打开了魔匣，竟是一部残缺的《无相天魔策》！已收入功法列表，可随时在主修界面切换参研，但魔气也沾上了你的道基。';}else{addEquipDrop('sword3',r.danger>=8?'treasure':'spirit');text='魔匣中没有魔头夺舍，只有一件封存的上古兵刃与几枚血丹（修为增长，魔功暴露度上升）。';}}
    else{V3.adjustStanding({righteous:9,wanderer:3},'封印魔物');V3.changeFactionRel('sword',10);state.karma.good+=3;text='你没有贪念，而是亲手将魔匣重新封入镇魔石下。正道仙门与乡里百姓都对这份稳妥与正气颇为敬重。';}
  }
  r.status='resolved';r.tracked=false;r.resolvedAt=state.worldMonths;r.resolution=text;
  addLog(`【传闻·${r.title}】${text}`);V3.checkIdentities?.();saveState();
  if(!opts.noRender){renderGame();openResultNote(`${r.title} · 尘埃落定`,text+'\n\n（这段传闻已落幕，世界很快又会有新的风声。）');}
  return {ok:true,rumor:r,text};
}
V3.resolveRumorAction=resolveRumorAction;

})();
