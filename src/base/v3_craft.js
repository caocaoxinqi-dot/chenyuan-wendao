/* V3 模块五：自由投料炼丹、炼器、画符、药性规律、秘方与背包/战斗桥接 */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = V3.data, U = V3.util;
const _v2Craft = craft;

const SHENG={木:'火',火:'土',土:'金',金:'水',水:'木'};
const KE={金:'木',木:'土',土:'水',水:'火',火:'金'};
const MODE_META={pill:{name:'炼丹',skill:'dan',matWord:'药'},equip:{name:'炼器',skill:'qi',matWord:'材'},talisman:{name:'画符',skill:'fu',matWord:'符料'}};
V3.craftModes=MODE_META;

function getCraftMat(id){return D.MATS_V3.find(m=>m.id===id)||null;}
function skillKeyOf(mode){return (MODE_META[mode]||MODE_META.pill).skill;}
function clamp(n,a,b){return Math.max(a,Math.min(b,n));}

function materialPrice(matId){
  const m=getCraftMat(matId);if(!m)return 5;const idx=D.MATS_V3.indexOf(m),h=Math.floor(Date.now()/3600000);
  const rich=Number(state?.rules?.resourceRichness)||1;
  return Math.max(1,Math.round(m.price*(.88+(.5+.5*Math.sin(h*.73+idx*1.3))*.34)/Math.pow(rich,.25)));
}
V3.materialPrice=materialPrice;
V3.buyCraftMat=(...a)=>buyCraftMat(...a);

function buyCraftMat(matId,qty=2){
  const m=getCraftMat(matId);if(!m)return false;qty=Math.max(1,Math.min(50,Number(qty)||2));
  const cost=materialPrice(matId)*qty;if(state.stones<cost){toast(`灵石不足，需 ${cost} 灵石`);return false;}
  state.stones-=cost;state.craftMats[matId]=(state.craftMats[matId]||0)+qty;saveState();renderGame();toast(`购得${m.name} ×${qty}`);return true;
}
function giveRandomCraftMats(count,rng){
  rng=rng||Math.random;let n=0;const pool=D.MATS_V3.filter(m=>m.price<26); // 野外常见中低阶素材
  for(let i=0;i<count;i++){const m=pool[Math.floor(rng()*pool.length)%pool.length];state.craftMats[m.id]=(state.craftMats[m.id]||0)+1;n++;}
  return n;
}
V3.giveRandomCraftMats=giveRandomCraftMats;

function analyzeIngredients(mode,ids,s=state){
  mode=['pill','equip','talisman'].includes(mode)?mode:'pill';
  const validIds=(ids||[]).filter(id=>!!getCraftMat(id)).slice(0,4);
  const list=validIds.map(getCraftMat);
  if(list.length<2)return {ok:false,reason:'tooFew',text:'请至少选择 2 份有效素材（一份主材 + 辅材或引子），最多 4 份'};
  const counts={};validIds.forEach(id=>{counts[id]=(counts[id]||0)+1;});
  for(const [id,n] of Object.entries(counts))if((s.craftMats?.[id]||0)<n){const m=getCraftMat(id);return {ok:false,reason:'stock',text:`素材「${m?m.name:id}」数量不足（现有 ${s.craftMats?.[id]||0}，需 ${n}）`};}
  const main=list[0],others=list.slice(1);
  const mainMats=list.filter(m=>m.role!=='引子');
  let shengPairs=0,kePairs=0;
  for(let i=1;i<list.length;i++){const a=main.elem,b=list[i].elem;if(SHENG[a]===b||SHENG[b]===a)shengPairs++;if(KE[a]===b||KE[b]===a)kePairs++;}
  const yinYang=new Set(mainMats.map(m=>m.yy)).size===2;
  const hasHot=mainMats.some(m=>m.temp==='热'||m.temp==='温'),hasCold=mainMats.some(m=>m.temp==='寒'||m.temp==='凉');
  const tempClash=hasHot&&hasCold;
  const stabilize=list.filter(m=>m.role==='引子').reduce((a,m)=>a+(m.stabilize||1),0);
  const hasCatalyst=list.some(m=>m.role==='引子');
  const detox=list.reduce((a,m)=>a+(m.detox||0),0);
  const harmonize=list.reduce((a,m)=>a+(m.harmonize||0),0);
  const toxic=list.reduce((a,m)=>a+(m.toxic||0),0);
  const spirit=list.reduce((a,m)=>a+m.spirit,0);
  const effClash=tempClash?Math.max(0,2-harmonize):0;

  const hints=[];
  if(shengPairs){hints.push(`五行相生（${shengPairs} 组）：气息顺畅，成功率与药效提升`);}
  if(kePairs){hints.push(`五行相克（${kePairs} 组）：药性针锋相对，成功率下降且相冲值上升`);}
  if(yinYang)hints.push('一阴一阳相济：阴阳调和，火候更稳');
  else if(mainMats.length>1)hints.push('纯阴或纯阳偏性：成品质性偏烈，阴阳均衡更稳');
  if(tempClash)hints.push(harmonize?`寒热相遇，但有调和之物中和（余相冲 ${effClash}）`:'寒热相冲：温热火药与寒凉之药同炉，炸炉风险大增（可用甘露引、月华露调和）');
  if(toxic>3)hints.push(toxic>6?`毒性猛烈（${toxic}）：极易炸炉或炼成毒丹，需解毒辅药或引子压制`:`微毒相济（毒性 ${toxic}）：慎用`);
  if(hasCatalyst)hints.push(`引子稳火（稳固值 ${stabilize}）：${list.filter(m=>m.role==='引子').map(m=>m.name).join('、')}正在替你镇住炉火`);
  else hints.push('未放「引子」：火候无人牵引，炸炉率偏高（可加无根水、地心炭、甘露引、朱砂粉等）');
  if(mode==='talisman'&&!list.some(m=>m.id==='zhusha'||m.id==='fuzhi'))hints.push('画符提示：加入朱砂粉或百年符纸作为符胆载体，成符更稳');

  const sk=skillKeyOf(mode),profLv=s.craftSkill?.[sk]?.lv||1;
  const idMap={pill:'alchemist',equip:'smith',talisman:'talismancer'},idLv=s.identities?.[idMap[mode]]?.level||0;
  let success=.56+(profLv-1)*.032+idLv*.03+Math.min(.16,shengPairs*.07)-Math.min(.24,kePairs*.11)+(yinYang?.06:0)-(effClash*.12)-Math.max(0,toxic-4-detox)*.035+(hasCatalyst?.05:-.07);
  if(mode==='pill')success+=((s.caveLevels?.furnace||1)-1)*.006;
  if(mode==='talisman'&&(list.some(m=>m.id==='zhusha')||list.some(m=>m.id==='fuzhi')))success+=.05;
  success=clamp(success,.06,.96);
  let explode=clamp(.04+kePairs*.045+effClash*.1+Math.max(0,toxic-3-detox)*.075-stabilize*.012+(1-success)*.08,.01,.72);

  const rarity=spirit>=27?'immortal':spirit>=19?'treasure':spirit>=12?'spirit':'common';
  return {ok:true,mode,ids:ids.slice(0,4),mats:list,main,success:clamp(success,.06,.96),explodeChance:explode,rarity,spirit,toxic,detox,shengPairs,kePairs,yinYang,tempClash,hasCatalyst,hints,
    profLv,powerMult:(1+(profLv-1)*.09)*(1+idLv*.06)*(1+spirit*.035)};
}
V3.analyzeIngredients=analyzeIngredients;

function defaultProductName(mode,info){
  const el=info.main.elem;
  const prefix={木:'青木',火:'赤阳',水:'玄水',金:'锐金',土:'厚土'}[el]||'灵蕴';
  const suffixMap={pill:info.toxic>=5?'毒丹':'灵丹',equip:info.slot==='robe'?'法衣':info.slot==='accessory'?'玉佩':'飞剑',talisman:'灵符'};
  const suffix=suffixMap[mode];
  const pool={pill:['凝元','养魂','破妄','紫府','九转'],equip:['流光','斩星','镇岳','惊雷','太清'],talisman:['雷火','定身','护身','召灵','隐遁']};
  const sub=pool[mode][(info.spirit+info.ids.length)%pool[mode].length];
  return (prefix+sub+suffix).slice(0,12);
}

function pillEffectAndDesc(info,mult){
  const sp=info.spirit,els=info.main.elem;
  const eff={qiPct:.12,healPct:0,permaAtk:0,permaHp:0,mpFull:false,buffAtk:0,poison:false};
  if(info.toxic>=5&&info.detox<3){eff.poison=true;eff.buffAtk=Math.round((.08+sp*.003)*mult*100)/100;eff.qiPct=.1;}
  else if(els==='火'){eff.healPct=.32;eff.permaAtk=Math.round((2+sp*.12)*mult);eff.qiPct=.14;}
  else if(els==='水'){eff.qiPct=.22;eff.mpFull=true;eff.healPct=.15;}
  else if(els==='木'){eff.healPct=.45;eff.qiPct=.17;eff.permaHp=Math.round(10*mult);}
  else if(els==='金'){eff.permaAtk=Math.round((3+sp*.15)*mult);eff.qiPct=.16;}
  else{eff.permaHp=Math.round((16+sp)*mult);eff.qiPct=.18;eff.healPct=.15;}
  eff.qiPct=Math.round(clamp(eff.qiPct*(mult*.85+.15),.05,.65)*100)/100;
  eff.healPct=Math.round(eff.healPct*100)/100;
  const parts=[];
  if(eff.qiPct)parts.push(`修为 +${Math.round(eff.qiPct*100)}%`);
  if(eff.healPct)parts.push(`恢复气血 ${Math.round(eff.healPct*100)}%`);
  if(eff.mpFull)parts.push('灵力全满');
  if(eff.permaAtk)parts.push(`永久攻击 +${eff.permaAtk}`);
  if(eff.permaHp)parts.push(`永久气血 +${eff.permaHp}`);
  if(eff.poison){parts.length=0;parts.push(`以毒攻毒：气血 -8%，24 月内攻击 +${Math.round(eff.buffAtk*100)}%，修为略增`);}
  return {effect:eff,desc:parts.join(' · ')};
}

function gainCraftExp(sk,amount){
  const cs=state.craftSkill[sk];cs.exp+=amount;let ups=0;
  while(cs.lv<10&&cs.exp>=cs.lv*40){cs.exp-=cs.lv*40;cs.lv++;ups++;}
  if(cs.lv>=10)cs.exp=0;return ups;
}

function craftCustom(mode,ingredients,opts={}){
  mode=['pill','equip','talisman'].includes(mode)?mode:'pill';
  if(state.mortalDead)return {ok:false,reason:'mortalDead'};
  const rawIds=Array.isArray(ingredients)?ingredients:(ingredients?.ids||[]);
  const ids=rawIds.filter(id=>!!getCraftMat(id)).slice(0,4);
  const info=analyzeIngredients(mode,ids,state);
  if(!info.ok){toast(info.text);return info;}
  info.slot=opts.equipSlot||opts.slot||'weapon';info.name=String(opts.name||'').trim().slice(0,14);
  const name=info.name||defaultProductName(mode,info);
  // 扣料（仅扣有效素材 id）
  ids.forEach(id=>{state.craftMats[id]=Math.max(0,(state.craftMats[id]||0)-1);});
  const rng=opts.rng||Math.random;
  let outcome=opts.forceResult||null;
  if(!outcome){const rSuccess=rng();if(rSuccess<=info.success)outcome='success';else outcome=(rng()<info.explodeChance/Math.max(.05,1-info.success))?'explode':'waste';}
  const sk=skillKeyOf(mode),meta=MODE_META[mode];
  V3.advanceWorldTime(1,meta.name,{deferSave:true,checkLifespan:true});

  if(outcome==='explode'){
    const loss=Math.max(1,Math.round(stats().maxHp*.14));hurt(loss);if(state.hp<1)state.hp=1;
    const ups=gainCraftExp(sk,10);V3.bumpIdentityStat('craftsPill',mode==='pill'?0:0);
    addLog(`【${meta.name}炸炉】炉火失控、丹炉轰鸣！你在${info.main.name}与辅料的相冲中受了 ${loss} 点气血反噬，但炸炉也让你积累了火候经验。`);
    saveState();V3.checkIdentities?.();
    const res={ok:true,success:false,exploded:true,name,costIds:ids,chance:info.success,text:`炉膛轰然炸开，黑烟弥漫！${info.mats.map(m=>m.name).join('、')}尽数化为焦灰。${info.tempClash||info.toxic>4?'（寒热相冲或毒性过猛是此次炸炉的重要诱因，下次试试加引子或甘露调和。）':'（此次火候失控，下次放入稳固引子可显著降低炸炉率。）'}气血受损 ${loss}，失败亦是经验（熟练度增长${ups?'，境界已提升！':''}）。`};
    if(!opts.noRender){renderGame();if(!opts.silentModal)openResultNote(`${meta.name} · 炸炉`,res.text);}return res;
  }

  gainCraftExp(sk,outcome==='waste'?8:30);
  if(outcome==='waste'){
    const item={id:'citem_'+(state.customSeq=(state.customSeq||1)+1),type:'pill',name:`废${mode==='pill'?'丹':mode==='equip'?'渣':'灰'}·${name.slice(0,5)}`,glyph:'废',count:1,rarity:'common',desc:'炼制失手所成之物，聊胜于无：修为 +2%，服用时气血微损 3%',effect:{qiPct:.02,hpLossPct:.03},quality:1};
    state.customItems.unshift(item);
    addLog(`【${meta.name}】炼成了一炉废${mode==='pill'?'丹':'品'}「${item.name}」，药性驳杂却并非毫无用处。`);
    saveState();V3.checkIdentities?.();
    if(!opts.noRender){renderGame();if(!opts.silentModal)openResultNote(`${meta.name} · 未竟全功`,`火候差了一线，只凝成「${item.name}」（已放入行囊丹药栏，可服用也可丢弃）。下次注意五行相生与寒热搭配。`);}
    return {ok:true,success:false,exploded:false,waste:true,product:item,name:item.name,chance:info.success,text:'只炼成了药效驳杂的次品。'};
  }

  // 成功造物
  const rarity=info.rarity,qualityMult=info.powerMult;let product,item;
  if(mode==='pill'){
    const {effect,desc}=pillEffectAndDesc(info,qualityMult);
    const sig=name+'|'+JSON.stringify(effect);
    item=state.customItems.find(x=>x.type==='pill'&&x.name===name&&x.desc===desc);
    if(item){item.count++;}
    else{item={id:'citem_'+(state.customSeq=(state.customSeq||1)+1),type:'pill',name,glyph:info.main.glyph,count:1,rarity,desc,quality:Math.round(qualityMult*100),effect};state.customItems.unshift(item);}
    product=item;
    V3.bumpIdentityStat('craftsPill',1);
  }else if(mode==='equip'){
    const tplId='ctpl_'+(state.customSeq=(state.customSeq||1)+1);
    const slot=info.slot,tplName=name.slice(0,12);
    const multBase=qualityMult*(1+(rarity==='immortal'?.35:rarity==='treasure'?.2:rarity==='spirit'?.1:0));
    const tpl={id:tplId,name:tplName,glyph:info.main.glyph,slot,price:Math.round(70+info.spirit*8*multBase),
      atk:slot==='weapon'?Math.round((10+info.spirit*1.5)*multBase):slot==='accessory'?Math.round((4+info.spirit*.6)*multBase):Math.round(3*multBase),
      def:slot==='robe'?Math.round((7+info.spirit*1.2)*multBase):slot==='accessory'?Math.round(2*multBase):0,
      hp:slot==='robe'?Math.round((35+info.spirit*12)*multBase):Math.round(info.spirit*3*multBase),
      crit:slot==='weapon'||slot==='accessory'?Math.round((.03+info.spirit*.003)*1000)/1000:0,
      mpBonus:slot==='accessory'?.08:.04,qiBonus:slot==='robe'?.04:.02,
      desc:`自创${slot==='weapon'?'兵刃':slot==='robe'?'法衣':'配饰'} · 灵蕴 ${info.spirit} · 可由强化与重铸继续打磨`};
    state.customEquipTemplates[tplId]=tpl;EQUIP_TEMPLATES[tplId]=tpl;
    product=makeEquipV2(tplId,rarity);if(!product){product={uid:uid(),itemId:tplId,rarity,level:0,affixes:rollAffixesV2(tplId,rarity)};}
    product.affixes=product.affixes.slice(0,4);state.bagEquips.unshift(product);product.name=tplName;
        V3.bumpIdentityStat('craftsEquip',1);
  }else{
    const atkB=Math.round((8+info.spirit*1.6)*qualityMult),defB=Math.round((5+info.spirit)*qualityMult);
    item={id:'citem_'+(state.customSeq=(state.customSeq||1)+1),type:'talisman',name,glyph:'符',count:1,rarity,desc:`激发后 3 场战斗攻击 +${atkB}%、防御 +${defB}%`,effect:{atk:atkB,def:defB,turns:3},quality:Math.round(qualityMult*100)};
    item.desc=`激发后 3 场战斗攻击 +${atkB}%、防御 +${defB}%`;
    state.customItems.unshift(item);product=item;V3.bumpIdentityStat('craftsTalisman',1);
  }
  state.stats.crafts=(state.stats.crafts||0)+1;
  if(mode==='equip')state.stats.crafts=state.stats.crafts; // 保留原生炼丹/炼器统计口径一致

  // 秘方保存与研发名声
  const saveRecipe=opts.saveRecipe!==false;
  let recipe=null,isNew=false;
  if(saveRecipe){
    recipe=state.customRecipes.find(r=>r.mode===mode&&r.name===name);
    if(recipe){recipe.ingredients=ids.slice();recipe.slot=info.slot;recipe.crafted=(recipe.crafted||0)+1;}
    else{recipe={id:'cr_'+U.hashSeed(name+mode+Date.now()+Math.floor(rng()*9999)).toString(36),name,mode,ingredients:ids.slice(),slot:info.slot,crafted:1};state.customRecipes.unshift(recipe);isNew=true;}
    state.customRecipes=state.customRecipes.slice(0,80);
  }
  if(isNew){
    gainCraftExp(sk,35);state.karma.insight=(state.karma.insight||0)+1;
    V3.adjustStanding({wanderer:3,righteous:mode==='talisman'?2:1},'自创技艺');
    addChronicle(`${meta.name}佳话：修士${state.name}自创${mode==='pill'?'灵丹':'秘术'}「${name}」，配方独特、药力不俗，一时在坊间传为佳话。`,'自创传世',{player:true});
  }
  const resText=mode==='pill'?`丹成！你炼成了「${name}」×1（${RARITIES_V2[rarity].name}，成丹率约 ${Math.round(info.success*100)}%）。药效：${product.desc}。已收入行囊丹药栏。`:mode==='equip'?`器成！你亲手打造出「${name}」（${RARITIES_V2[rarity].name}），自带原生词条、可强化重铸，已收入行囊法器栏。`:`符成！「${name}」一笔勾勒而成（${RARITIES_V2[rarity].name}），${product.desc}。已收入行囊。`;
  addLog(`【${meta.name}成功】${resText}${recipe?'（已存入「我的秘方」）':''}`);
  V3.checkIdentities?.();saveState();
  if(!opts.noRender){renderGame();if(!opts.silentModal)openResultNote(`${meta.name} · 大功告成`,resText+(recipe?`\n\n秘方「${name}」已保存在「洞府 · 自创」下方，集齐材料即可一键重炼。`:''));}
  return {ok:true,success:true,exploded:false,name,product,recipe,chance:info.success,isNew,text:resText};
}
V3.craftCustom=craftCustom;

function repeatRecipe(recipeId,opts={}){
  const r=state.customRecipes.find(x=>x.id===recipeId);if(!r)return {ok:false};
  return craftCustom(r.mode,r.ingredients,{...opts,name:r.name,equipSlot:r.slot||r.ingredients.slot||'weapon'});
}
V3.repeatRecipe=repeatRecipe;

function useCustomItem(id,opts={}){
  const idx=state.customItems.findIndex(x=>x.id===id&&x.count>0);if(idx<0)return false;
  const item=state.customItems[idx],st=stats();
  if(item.type==='pill'){
    const e=item.effect||{};if(e.hpLossPct){const loss=Math.round(st.maxHp*e.hpLossPct);hurt(loss);}
    if(e.qiPct)addQi(qiMax()*e.qiPct);
    if(e.healPct){const h=Math.round(st.maxHp*e.healPct);state.hp=Math.min(st.maxHp,state.hp+h);}
    if(e.mpFull)state.mp=st.maxMp;
    if(e.permaAtk)state.permaAtk=(state.permaAtk||0)+e.permaAtk;
    if(e.permaHp)state.permaHp=(state.permaHp||0)+e.permaHp;
    if(e.poison){const loss=Math.round(st.maxHp*.08);hurt(loss);state.demonBuffUntil=Math.max(state.demonBuffUntil||0,state.worldMonths+24);}
    item.count--;if(item.count<=0)state.customItems.splice(idx,1);
    addLog(`你服下自创丹药「${item.name}」，${item.desc}。`);
    saveState();
    if(battle&&!battle.over&&opts.inBattle!==false){finishPlayerTurn(null);syncBattleDOM();saveAndHeader();}
    else{renderGame();toast(`服用${item.name}成功`);}
    return true;
  }
  if(item.type==='talisman'){
    const e=item.effect||{};state.talismanBuffs={atk:Math.min(80,(state.talismanBuffs?.atk||0)+(e.atk||8)),def:Math.min(80,(state.talismanBuffs?.def||0)+(e.def||5)),turns:Math.max(3,e.turns||3)};
    item.count--;if(item.count<=0)state.customItems.splice(idx,1);saveState();renderGame();toast(`激发${item.name}：符箓护体 3 场战斗`);return true;
  }
  return false;
}
V3.useCustomItem=useCustomItem;

function discardCustomItem(id){const idx=state.customItems.findIndex(x=>x.id===id);if(idx<0)return false;const it=state.customItems.splice(idx,1)[0];it.count=0;saveState();renderGame();toast(`已处理掉${it.name}`);return true;}
V3.discardCustomItem=discardCustomItem;

function sellCustomItem(id){
  const idx=state.customItems.findIndex(x=>x.id===id&&x.count>0);if(idx<0)return false;
  const item=state.customItems[idx],price=Math.max(12,Math.round((item.quality||100)*.45*(RARITIES_V2[item.rarity]?.mult||1)));
  earnStones(price);item.count--;if(item.count<=0)state.customItems.splice(idx,1);
  V3.bumpIdentityStat('soldPills',1);V3.bumpIdentityStat('soldValue',price);
  addLog(`你在坊市售出自制之物「${item.name}」，得灵石 ${price}。`);
  V3.checkIdentities?.();saveState();renderGame();toast(`售出${item.name}，灵石 +${price}`);return true;
}
V3.sellCustomItem=sellCustomItem;

// 原生炼丹同样推动时间并累积炼丹师身份履历
craft=function(id){
  const r=RECIPES.find(x=>x.id===id);if(!r||!canAffordCost(r.cost))return _v2Craft(id);
  _v2Craft(id);
  if(state.craftSkill&&state.craftSkill.dan)V3.bumpIdentityStat('craftsPill',1);
  V3.advanceWorldTime(1,'炼丹',{deferSave:true});V3.checkIdentities?.();saveState();renderGame();
};
})();
