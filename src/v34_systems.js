(function(){
'use strict';
const V3 = window.V3 = window.V3 || {};
const D = window.V34Destiny || V3.destiny;
if(!D) return;

const LIFE_PILL = {id:'lifePill', name:'延寿丹', glyph:'寿', price:520, desc:'服之寿命上限 +8 年（多次服用药力递减，最低 +2 年）', use:'life'};
if(typeof PILLS !== 'undefined' && !PILLS.lifePill) PILLS.lifePill = LIFE_PILL;

/* ==================== 一、常量：星象、配方、作物、悬赏、心愿 ==================== */
const STARS = [
  {id:'tanlang', name:'贪狼星动', tag:'桃花与奇遇', desc:'人际好感提升五成，山野寻访更易遇上奇人异事。', cult:1.05, break:0, trade:1.05, alch:1, favor:1.5, hunt:1.15},
  {id:'tianfu', name:'天府坐守', tag:'仓廪丰实', desc:'跑商卖价 +15%，灵田收获 +25%。', cult:1, break:.02, trade:1.15, alch:1, farm:1.25, favor:1, hunt:1},
  {id:'qisha', name:'七杀临凡', tag:'杀伐果决', desc:'破境成功率 +6%，斗妖与悬赏胜率 +12%，但修炼时心魔微生。', cult:1, break:.06, trade:.95, alch:1, favor:1, hunt:1.12, heart:2},
  {id:'pojun', name:'破军变换', tag:'破旧立新', desc:'炼丹与画符更易出精品，冲关成败皆在豪赌之间。', cult:1.02, break:.03, trade:1, alch:1.22, favor:1, hunt:1},
  {id:'tiantong', name:'天同福寿', tag:'福寿绵长', desc:'修炼速度 +12%，心魔消减翻倍，最适合温养道基。', cult:1.12, break:.03, trade:1.05, alch:1.05, calm:2, favor:1.2, hunt:1},
  {id:'taiyin', name:'太阴化忌', tag:'阴气凝滞', desc:'修炼速度 -15%，火候难控；宜读书静养、调息疗伤。', cult:.85, break:-.04, trade:.95, alch:.85, favor:1, hunt:.92},
  {id:'taiyang', name:'太阳炳耀', tag:'光风霁月', desc:'悟道所得悟性翻倍，善缘与名望倍增，行侠事半功倍。', cult:1.06, break:.04, trade:1.08, alch:1, favor:1.3, hunt:1.08, insight:2},
  {id:'tianji', name:'天机灵动', tag:'神机妙算', desc:'求签必得吉兆且半价，悬赏赏格 +20%，奇遇连连。', cult:1.08, break:.02, trade:1.12, alch:1.05, bounty:1.2, favor:1.15, hunt:1.15}
];

const RECIPES_V4 = [
  {id:'qi', out:'qiPill', cost:{herb:2}, n:2, hint:'青灵草木性柔和，宜先温养出汁，中段文武相济，尾段文火慢收。', rec:['wen','zhong','wen'], open:true},
  {id:'heal', out:'healPill', cost:{herb:1,blood:1}, n:1, hint:'赤血芝性烈，先文火化开草气，再以武火逼出芝血，最后温火收丹。', rec:['wen','wu','zhong'], open:true},
  {id:'mp', out:'mpPill', cost:{herb:2,jade:1}, n:1, hint:'紫晶髓性寒，需武火破晶、文武火调平、文火固本。', rec:['wu','zhong','wen'], open:true},
  {id:'foundation', out:'foundationPill', cost:{blood:2,jade:1,core:1}, n:1, hint:'破境丹要借妖丹暴烈之气，三候皆须敢下重手，但尾火过猛易裂丹。', rec:['wu','wu','zhong'], open:true},
  {id:'body', out:'bodyPill', cost:{blood:2,jade:2}, n:1, hint:'金髓丸重在洗髓温润，全程以稳为主，末候方可稍加火势凝髓。', rec:['zhong','zhong','wu'], open:true},
  {id:'life', out:'lifePill', cost:{blood:5,jade:3,core:2}, n:1, hint:'延寿丹夺天地造化：一候文火引阳，二候文火守魂，三候可武火强逼丹纹！', rec:['wen','wen','wu'], life:true}
];
const HEATS = {
  wen: {id:'wen', name:'文火慢煨', icon:'微火', desc:'火势绵柔，药气不损', color:'#d99b43'},
  zhong: {id:'zhong', name:'文武相济', icon:'平火', desc:'寒热调和，稳妥中正', color:'#c45d35'},
  wu: {id:'wu', name:'武火急攻', icon:'烈火', desc:'烈焰冲顶，逼药成纹亦易炸炉', color:'#b3241b'}
};

const CROPS = [
  {id:'herb', name:'青灵草', months:3, seedCost:6, yield:[4,6], desc:'三月一熟 · 炼丹主药'},
  {id:'blood', name:'赤血芝', months:6, seedCost:14, yield:[3,4], desc:'六月一熟 · 回春与延寿丹主材'},
  {id:'jade', name:'紫晶髓参', months:12, seedCost:30, yield:[2,3], desc:'一年一熟 · 破境与延寿珍材'}
];

const BOUNTY_TYPES = [
  {t:'黑风寨恶匪劫道', kind:'剿匪', danger:2, reward:95, drop:'ore', righteous:6, detail:'一伙亡命之徒聚在官道隘口，已有三队商客折在他们手里。'},
  {t:'百年赤鳞蟒伤人', kind:'猎妖', danger:3, reward:150, drop:'core', righteous:5, detail:'深潭大蟒吞了采药人的牲口，近来又伤了两个进山砍柴的村民。'},
  {t:'采花贼「一阵风」', kind:'追缉', danger:2, reward:120, drop:'jade', righteous:8, detail:'此人轻功卓绝，专在月圆夜作案，官府与仙门联手悬红。'},
  {t:'魔教暗桩据点', kind:'除魔', danger:4, reward:240, drop:'core', righteous:10, detail:'城里米行地下藏着幽冥魔宫的传讯法阵，需有人一夜之间拔掉。'},
  {t:'护送药材过瘴岭', kind:'押镖', danger:2, reward:105, drop:'blood', righteous:3, detail:'瘟疫蔓延，邻城急缺药材，途中瘴气与山贼皆不可不防。'},
  {t:'寻回失窃古剑匣', kind:'追索', danger:3, reward:175, drop:'ore', righteous:4, detail:'铸剑山庄镇庄剑匣失窃，庄主愿以重金酬谢寻回之人。'},
  {t:'镇服古桥千年尸煞', kind:'镇邪', danger:4, reward:260, drop:'jade', righteous:9, detail:'阴雨天桥下总有敲击声，已有夜归人失足落水再也没上来。'},
  {t:'雪岭寻回暖阳草', kind:'寻药', danger:3, reward:135, drop:'blood', righteous:5, detail:'一位母亲跪在悬赏堂前，只为求一株救女儿命的药。'}
];

const WISH_PRESETS = {
  zhou: {item:'blood', n:4, title:'治腿旧伤', text:'「当年雨夜那一刀伤了腿筋，阴雨天疼得钻心。若你能寻来 4 份赤血芝，再帮我温一回酒……」', rewardText:'周青囊的腿疾大好，他拉着你钻进丹房，把压箱底的「回阳手诀」倾囊相授！', alchBonus:8, stones:120, favor:25},
  lin: {item:'ore', n:5, title:'重铸「照雪」', text:'「佩剑在上一战卷了刃。剑冢或深山的玄铁最是坚韧，若你能替我寻 5 块来，我想亲手把它打好。」', rewardText:'七日后，林晚照把重新淬火的「照雪」递给你看，剑身映着你们两人的影子。她从袖中取出一枚亲手打的剑穗系在你腕上（攻击永久提升！）。', permaAtk:10, favor:25, compat:12},
  blind: {item:'stones', n:60, title:'一壶猴儿醉', text:'「老瞎子我喝了一辈子掺水浊酒，临老就想喝口正宗的猴儿醉。给我 60 枚灵石，咱俩喝个痛快。」', rewardText:'三碗烈酒下肚，陈半瞎拍着大腿大笑，说看你顺眼，非要用他压箱底的八字绝活替你推演了一番命数（悟性 +8、命盘运势大开）！', insight:8, favor:30},
  han: {item:'stones', n:100, title:'兄弟们的抚恤', text:'「上个月走了一帮兄弟……官府的抚恤还没下来，家里孤儿寡母快揭不开锅了。借我 100 灵石应个急，韩某记你一辈子的情！」', rewardText:'韩铁山接过灵石眼圈通红，当场给你跪下去被你一把扶住。后来镖局走了一趟大买卖，他非要塞给你双倍谢礼与一面「义薄云天」的腰牌！', stonesBack:180, righteous:15, favor:35},
  fox: {item:'herb', n:5, title:'青溪的草木香', text:'阿白最近总往外跑，回来爪子湿漉漉的。它眼巴巴望着你药篓里的青灵草，小声呜咽了一声——它想用灵草去救治山林里生病的同伴。', rewardText:'阿白叼着草药跑进了山林深处。傍晚回来时，它不光带回了同伴平安的消息，还领来了一只衔着紫晶髓的小松鼠！', favor:20, bond:18, extraBag:{jade:2,core:1}},
  kid: {item:'qiPill', n:2, title:'强身聚气散', text:'小石头练功特别狠，可到底底子太薄，练完总是脸色发白。他攥着你的袖子小声说：「师父，给我两瓶聚气散好不好……我想快点变强。」', rewardText:'服下聚气散后，小石头打坐时头顶冒起白烟，竟一口气冲开了两条闭塞经脉！他仰头看你时，眼睛里像有星星。', kidRealm:true, favor:20},
  demon: {item:'core', n:2, title:'妖丹淬刃', text:'夜红绡把玩着一缕红线，懒懒抬眼：「姐姐这把弯刀最近钝了。替我寻 2 枚妖丹来祭刃，我教你一手魔宫的真本事。」', rewardText:'两枚妖丹在红线缠绕下化作血雾融入刀锋，夜红绡满意地吹了个口哨，随即并指如刀点在你掌心，一股阴柔霸道的真元涌入你的四肢百骸！', permaAtk:12, demonic:10, favor:25}
};

/* ==================== 二、状态规范化 ==================== */
function ensureV34(s){
  s = s || state;
  if(!s) return null;
  if(!s.v34 || typeof s.v34 !== 'object'){
    s.v34 = {
      mode:'gentle', injuries:0, scars:0, insight:5,
      furnaceLv:1, alchemyCount:0, topPills:0, lifePillUsed:0, alchBonus:0,
      plots:[null,null,null,null].map(()=>({crop:null,plantedAt:0,duration:0,early:0,tended:0})),
      garden:[null,null,null],
      petBond:12, petMood:80, petLevel:1, petFinds:0, petLines:[],
      goods:{herb:0,blood:0,jade:0,core:0,ore:0}, goodsCost:{herb:0,blood:0,jade:0,core:0,ore:0},
      warehouseCap:30, tradeLv:1, tradeExp:0, tradeProfit:0,
      bounties:[], bountyMonth:-99, activeBounties:[], bountyDone:0,
      wishesDone:{}, npcTalkMonth:{},
      talismans:{heart:0,qi:0}, craftSkill:1, craftCount:0,
      job:null, jobMonths:0, jobRank:0,
      homeOwned:null, homeTeaCount:0,
      fortuneBuff:null, starShift:null,
      exploreCount:0, huntWins:0, herbalGains:0,
      identityHints:[], lastSummary:null
    };
  }
  const v = s.v34;
  if(!v.plots || v.plots.length !== 4) v.plots = [null,null,null,null].map(()=>({crop:null,plantedAt:0,duration:0,early:0,tended:0}));
  if(!v.garden || v.garden.length !== 3) v.garden = [null,null,null];
  v.goods = Object.assign({herb:0,blood:0,jade:0,core:0,ore:0}, v.goods||{});
  v.goodsCost = Object.assign({herb:0,blood:0,jade:0,core:0,ore:0}, v.goodsCost||{});
  v.talismans = Object.assign({heart:0,qi:0}, v.talismans||{});
  v.wishesDone = v.wishesDone || {};
  v.bounties = Array.isArray(v.bounties) ? v.bounties : [];
  v.activeBounties = Array.isArray(v.activeBounties) ? v.activeBounties : [];
  v.tradeMarket = v.tradeMarket || {};
  v.tradeOrders = Array.isArray(v.tradeOrders) ? v.tradeOrders : [];
  v.tradeAccepted = Array.isArray(v.tradeAccepted) ? v.tradeAccepted : [];
  if(typeof v.tradeOrderMonth !== 'number') v.tradeOrderMonth = -99;
  s.unlock40 = s.unlock40 || {};
  if(s.immortalLife !== false) s.immortalLife = false;
  if(typeof s.lifespanBonusYears !== 'number') s.lifespanBonusYears = 0;
  D.ensureMingTu(s);
  return v;
}

function guardAlive(){
  if(!state || !state.created) return false;
  if(state.mortalV4 && state.mortalDead){ if(V3.openV4DeathModal) V3.openV4DeathModal(); return false; }
  if(state.mortalDead){ toast('你已寿尽坐化，请先选择传承或转世。'); return false; }
  return true;
}

function spendMonths(months, reason, opts){
  opts = opts || {};
  if(!guardAlive()) return false;
  if(window.V55Clock && typeof V3.advanceWorldTime === 'function'){
    V3.advanceWorldTime(months, reason || '岁月流转', {deferSave:true, checkLifespan:false});
  }else if(state.mortalV4) D.passMonths(months, reason);
  else if(typeof V3.advanceWorldTime === 'function') V3.advanceWorldTime(months, reason || '岁月流转', {deferSave:true, checkLifespan:false});
  if(state.mortalV4 && !opts.skipCheck) D.checkV4Lifespan(false);
  try { V3.checkIdentities && V3.checkIdentities(); } catch(_){}
  try { saveState(); } catch(_){}
  return !state.mortalDead;
}

function starNow(s){
  s = s || state;
  const v = ensureV34(s);
  const wm = s.worldMonths || 1;
  if(v.starShift && v.starShift.untilMonth > wm){
    return STARS.find(x => x.id === v.starShift.star) || STARS[0];
  }
  const idx = Math.floor(wm / 12) % STARS.length;
  return STARS[idx];
}
function fortuneMul(kind){
  const v = ensureV34(state);
  const st = starNow(state);
  let m = st[kind] || 1;
  if(v.fortuneBuff && v.fortuneBuff.untilMonth > (state.worldMonths||1) && (!v.fortuneBuff.kind || v.fortuneBuff.kind === kind)) m *= v.fortuneBuff.mult;
  return m;
}

/* ==================== 三、修炼三策、闭关、燃寿禁术 ==================== */
function woundSummary(s){
  s = s || state;
  const wounds = (s && s.v5plus && s.v5plus.combat && Array.isArray(s.v5plus.combat.wounds)) ? s.v5plus.combat.wounds : [];
  let meridianSev=0, soulSev=0, foundationSev=0, meridianCount=0;
  for(const w of wounds){
    if(!w || !w.type) continue;
    const sev = Math.max(1, Number(w.severity)||1);
    if(w.type==='meridian'){ meridianSev += sev; meridianCount++; }
    else if(w.type==='soul'){ soulSev += sev; }
    else if(w.type==='foundation'){ foundationSev += sev; }
  }
  const totalSev = meridianSev + soulSev + foundationSev;
  const immortal = (s.realm||0) >= 9;
  const meridianMul = Math.max(0.3, 1 - 0.085 * meridianSev - (immortal ? 0.04 * foundationSev : 0));
  const meridianMonthsMul = meridianCount > 0 ? 1 + 0.1 * meridianCount : 1;
  const soulCritLoss = 0.04 * soulSev;
  const soulShieldLoss = 0.12 * soulSev;
  const soulHeartRate = soulSev * 0.25;
  let foundationBreakLoss = 0.05 * foundationSev;
  if(immortal) foundationBreakLoss += 0.03 * (meridianSev + soulSev);
  let foundationDmgMul = 1 + 0.25 * foundationSev;
  if(immortal) foundationDmgMul *= 1 + 0.12 * totalSev;
  return {meridianSev, meridianCount, soulSev, foundationSev, totalSev, meridianMul, meridianMonthsMul, soulCritLoss, soulShieldLoss, soulHeartRate, foundationBreakLoss, foundationDmgMul};
}
function woundDisplayName(w, s){
  s = s || state;
  if((s.realm||0) >= 9) return '道基裂纹';
  return ({meridian:'经脉伤', soul:'神魂伤', foundation:'道基伤'})[w && w.type] || (w && w.name) || '道伤';
}

const CULT_MODES = {
  gentle: {id:'gentle', name:'温养周天', months:0.5, mult:0.115, desc:'每次历时半月 · 气息绵长不伤身，寿元消耗最省'},
  surge: {id:'surge', name:'冲脉冲关', months:1, mult:0.25, desc:'每次历时 1 月 · 修为猛进，但有 20% 概率留下暗伤'},
  insight: {id:'insight', name:'坐忘悟道', months:1.5, mult:0.14, desc:'每次历时 1 个半月 · 涤荡心魔、积攒悟性，稳中求破'}
};

function hypeCultivationMult(s){
  try {
    if(window.V9Hype && typeof V9Hype.bonuses === 'function'){
      const mult = Number(V9Hype.bonuses(s || state).cultivation);
      if(Number.isFinite(mult) && mult > 1) return mult;
    }
  } catch(_){}
  return 1;
}

function difficultyGrowthMult(s){
  try {
    if(window.V10Core && typeof V10Core.difficultyParams === 'function'){
      const mult = Number(V10Core.difficultyParams(s || state).growth);
      if(Number.isFinite(mult) && mult > 0) return mult;
    }
  } catch(_){}
  return 1;
}

function gainForOnce(modeId){
  const m = CULT_MODES[modeId] || CULT_MODES.gentle;
  const v = ensureV34(state);
  const st = stats();
  let mult = m.mult * st.qiMult * fortuneMul('cult') * hypeCultivationMult(state);
  if(v.talismans && v.talismans.qi>0) mult *= (1 + Math.min(0.3, v.talismans.qi*0.1));
  if(state.homeOwned) mult *= (1 + (state.homeOwned.qiBonus||0));
  const qiMul = (state.homeOwned ? 1 : 1) * (1 + Math.min(0.12, (state.v34.insight||0)*0.0015));
  if(v.curse && v.curse.stall) mult *= Math.max(0.45, 1 - v.curse.stall);
  if(v.djLv) mult *= 1 + Math.min(0.3, (v.djLv||0)*0.03);
  if(v.forbiddenLv) mult *= 1 + Math.min(0.2, (v.forbiddenLv||0)*0.02);
  const ws = woundSummary(state);
  mult *= ws.meridianMul;
  if(window.V54World) mult *= window.V54World.weatherMods(state, 'cult');
  const baseGain = Math.max(1, Math.round(qiMax() * mult * (qiMul/1.12)));
  const gain = Math.max(1, Math.round(baseGain * difficultyGrowthMult(state)));
  return Math.min(gain, Math.max(0, qiMax() - state.qi));
}

function cultivateStep(modeId){
  modeId = modeId || ensureV34(state).mode || 'gentle';
  const v = ensureV34(state);
  v.mode = modeId;
  if(!guardAlive()) return {ok:false};
  const m = CULT_MODES[modeId] || CULT_MODES.gentle;
  const st = starNow(state);
  const before = state.qi, max = qiMax();
  const baseGain = gainForOnce(modeId);
  addQi(baseGain);
  let notes = [], heartDelta = -(modeId==='insight' ? 7 : modeId==='gentle' ? 2 : -2) * (st.calm||1);
  const T = window.V5Talents;
  const injChance = 0.2 * (T ? T.mult(state, 'injuryRate') : 1);
  if(modeId==='surge' && Math.random() < injChance){
    v.injuries = Math.min(12, (v.injuries||0)+1);
    const hurt = Math.round(stats().maxHp * 0.12);
    state.hp = Math.max(1, state.hp - hurt);
    notes.push(`气血逆冲，受了些内伤（气血 -${hurt}，暗伤 +1）`);
  }else if(modeId==='surge' && st.heart){
    heartDelta += st.heart;
  }
  if(modeId==='insight'){
    const ins = Math.max(1, Math.round((st.insight || 1) * (T ? T.mult(state, 'insightGain') : 1)));
    v.insight = Math.min(60, (v.insight||0) + ins);
    notes.push(`悟性 +${ins}`);
  }
  if(T){
    const echo = T.onCultivate(state, modeId, v);
    if(echo && echo.text) notes.push(echo.text);
  }
  const ws = woundSummary(state);
  const actualMonths = +(m.months * ws.meridianMonthsMul).toFixed(3);
  if(ws.meridianCount > 0) notes.push(`经脉道伤使灵气运转滞涩，效率 -${Math.round((1-ws.meridianMul)*100)}%，本次耗时增至 ${actualMonths} 月`);
  state.heartDemon = Math.max(0, Math.min(100, (state.heartDemon||0) + heartDelta));
  state.hp = Math.min(stats().maxHp, state.hp + Math.round(stats().maxHp * (modeId==='gentle'?0.05:0.02)));
  state.mp = Math.min(stats().maxMp, state.mp + Math.round(stats().maxMp * 0.25));
  state.stats.cultivations = (state.stats.cultivations||0) + 1;
  if(!spendMonths(actualMonths, `修炼·${m.name}`)) return {ok:false, died:true};
  const realGain = state.qi - before;
  const prose = {
    gentle: [
      `窗外日影挪了一寸。你收功睁眼，一缕温热的真元沉入丹田，像春溪融进冻土。`,
      `半月枯坐，呼吸渐渐与山风同频。经脉里没有丝毫滞涩，只有灵气缓缓积淀。`,
      `香炉里的灰积了薄薄一层。你不急着求快，只把每一缕灵气都打磨得圆润温顺。`
    ],
    surge: [
      `你低喝一声，引导真元如奔雷般撞向闭塞的脉门！轰的一声轻响，体内灵海骤然开阔。`,
      `经脉鼓胀得发疼，你咬牙挺住，硬生生把那股汹涌灵气压进了气海漩涡。`
    ],
    insight: [
      `你望着檐角滴落的雨水，忽然想起入道之初的那个问题：人修长生，究竟是在求什么？念头通达的一瞬，道心微明。`,
      `枯坐忘机，万籁俱寂。那些纠缠多日的执念像晨雾被朝阳一照，悄然散开。`
    ]
  };
  const arr = prose[modeId] || prose.gentle;
  const text = arr[Math.floor(Math.random()*arr.length)];
  const full = state.qi >= qiMax();
  addLog(`【${m.name}】历经 ${actualMonths} 月，修为 +${fmt(realGain)}${notes.length?'（'+notes.join('、')+'）':''}。`);
  sound('tap'); saveState();
  return {ok:true, gain:realGain, text, notes, full, injuries:v.injuries, months:actualMonths};
}

function closedRetreat(months){
  if(!guardAlive()) return {ok:false};
  months = Math.max(1, Math.min(120, Math.round(months||6)));
  const v = ensureV34(state);
  const modeId = v.mode || 'gentle';
  const growthMult = difficultyGrowthMult(state);
  const startRealm = state.realm, startLayer = state.layer, startQiPct = state.qi/qiMax();
  let layersGained = 0, innerCrops = [], spanEvents = [];
  for(let i=0;i<months;i++){
    if(state.mortalDead || effectiveRemain(state) <= 0) break;
    // 按月修炼：小境自动破（不走天劫，但第 9 层大境瓶颈留给玩家抉择）
    const mult = modeId==='surge' ? 0.22 : modeId==='insight' ? 0.13 : 0.115;
    const g = Math.round(qiMax() * mult * stats().qiMult * 0.92 * hypeCultivationMult(state) * growthMult);
    addQi(g);
    if(state.qi >= qiMax() && state.layer < 9){
      state.qi = Math.max(0, state.qi - qiMax()*0.08);
      state.layer++;
      layersGained++;
    }else if(state.layer === 9){
      state.qi = Math.min(qiMax(), state.qi);
    }
    if(modeId==='surge' && Math.random() < 0.08) v.injuries = Math.min(12, (v.injuries||0)+1);
    state.heartDemon = Math.max(0, (state.heartDemon||0) + (modeId==='surge'?1:-2));
    if(!spendMonths(1, '闭关修炼', {skipCheck:true})) break;
    const span = state.clock && state.clock.lastSummary;
    if(span && Array.isArray(span.events)){
      span.events.forEach(e=>{ if(e && e.text && !spanEvents.some(x=>x.text===e.text)) spanEvents.push(e); });
    }
    const c = D.checkV4Lifespan(false);
    if(c || state.mortalDead) break;
  }
  state.hp = stats().maxHp; state.mp = stats().maxMp; state.energy = 100;
  const years = ((state.ageMonths - 0) / 12);
  const worldNews = (state.chronicle||[]).filter(c=>!c.player).slice(0,2).map(c=>c.text);
  const fromLabel = REALMS[startRealm].name + startLayer + '层';
  const toLabel = REALMS[state.realm].name + state.layer + '层';
  let text;
  if(state.mortalDead){
    text = `你在洞府中闭关了太久……等到石门外的山花开到第十二度时，守门的道童再也没有听见里面的呼吸声。岁月不等人，这一坐，便坐到了生命的尽头。`;
    saveState();
    return {ok:true, died:true, text, layersGained};
  }
  text = `你在${V3.getLoc(state.currentLoc)?.name || '山居洞府'}闭门谢客，一闭关便是 ${months} 个月。\n\n再推开门时，门环上的铜绿又深了一层，台阶缝里的青苔已经漫到了脚边。你的境界从【${fromLabel}】走到了【${toLabel}】${layersGained?`（冲破 ${layersGained} 道小境瓶颈）`:'（修为愈发浑厚，但大境天堑仍需你亲自渡劫）'}。`;
  if(worldNews.length) text += `\n\n山中无甲子，人间却变了模样：\n· ${worldNews.join('\n· ')}`;
  if(spanEvents.length) text += `\n\n这 ${months} 个月并非一片空白：\n· ${spanEvents.slice(0,6).map(e=>e.text).join('\n· ')}`;
  if((state.realm||0) < 9 && effectiveRemain(state) < 15) text += `\n\n（出关后你咳了两声，镜中鬓角已见霜色——余寿不足 15 年，天道的大限正在逼近。）`;
  D.pushBookEntry(state, {type:'retreat', title:`闭关${months}月`, choice:`从${fromLabel}至${toLabel}`, text, summary:`闭关 ${months} 月，${layersGained} 次小破境`});
  saveState(); sound('break');
  return {ok:true, text, layersGained, months, fromLabel, toLabel};
}
function effectiveRemain(s){ return D.effectiveRemainYears ? D.effectiveRemainYears(s) : D.remainYears(s); }

function healCultivation(){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state);
  const had = v.injuries||0;
  state.hp = stats().maxHp; state.mp = stats().maxMp; state.energy = 100;
  v.injuries = Math.max(0, had - 2);
  state.heartDemon = Math.max(0, (state.heartDemon||0) - 8);
  spendMonths(1, '调息疗伤');
  const msg = had ? `你泡了一桶滚烫的药浴，用指腹一寸寸揉开淤堵的经络。一个月光阴过去，气血尽复，暗伤消除了 ${Math.min(2, had)} 处（余 ${v.injuries} 处）。` : `你焚香沐浴，彻底放松紧绷了许久的神魂。一个月后推门而出，只觉神清气爽，心魔也淡了几分。`;
  return {ok:true, text:msg, injuries:v.injuries};
}

function burnLifeArt(){
  if(!guardAlive()) return {ok:false};
  if(!state.flags?.knowBurnLife){ toast('尚未习得燃寿禁术（需在幽冥请帖等剧情中结缘魔道秘法）'); return {ok:false}; }
  const burnMonths = 60;
  state.ageMonths = (state.ageMonths||192) + burnMonths;
  addQi(qiMax() * 0.88);
  state.permaAtk = (state.permaAtk||0) + 12;
  state.heartDemon = Math.min(100, (state.heartDemon||0) + 14);
  state.standing = state.standing || {}; state.standing.demonic = (state.standing.demonic||0) + 6;
  D.pushBookEntry(state, {type:'burn', title:'燃寿禁术', choice:'以五年阳寿祭炼魔功', text:'你逆运《噬元魔诀》，将五年阳寿化作滔天黑炎灌入丹田！', summary:'烧寿 5 年，修为大进'});
  const dead = D.checkV4Lifespan(false);
  saveState(); sound('hit');
  return {ok:true, died:dead, text: dead ? '黑炎燃起的刹那，你听见体内最后一根生命之弦崩断的声音……魔功再强，也敌不过命数燃尽。' : `你一口黑血喷在蒲团前，随即感到一股蛮横的力量在经脉里横冲直撞——寿元燃烧了 5 年，但修为暴涨了 88%，肉身力道永久增强（永久攻击 +12）！`, gainPct:0.88};
}

/* ==================== 四、破境三策 ==================== */
function breakPlanInfo(strategy){
  const major = state.layer === 9;
  let c = (typeof breakChance === 'function' ? breakChance(false) : 0.7);
  const v = ensureV34(state), st = starNow(state);
  c += (v.insight||0)*0.004 - (v.injuries||0)*0.025 - (v.scars||0)*0.015 + (st.break||0);
  if(window.V5Talents) c += window.V5Talents.val(state, 'breakBonus');
  c += Math.min(0.12, (v.djLv||0)*0.012) + Math.min(0.06, (v.forbiddenLv||0)*0.006);
  let months = major ? 6 : 2;
  if(strategy==='steady'){ c += major ? .08 : .06; months = major ? 8 : 3; }
  if(strategy==='pill'){
    c += 0.22; months = major ? 6 : 2;
    if(countBag('foundationPill') < 1 && (state.lifePills||0) <= -1) c += 0; // 校验在外面做
  }
  if(strategy==='burnLife'){ c += 0.36; months = major ? 4 : 1; }
  if(v.fortuneBuff && v.fortuneBuff.kind==='break' && v.fortuneBuff.untilMonth > (state.worldMonths||1)) c += v.fortuneBuff.bonus||0.08;
  const ws = woundSummary(state);
  c -= ws.foundationBreakLoss;
  c = Math.max(0.06, Math.min(0.97, c));
  return {chance:c, months, major, woundPenalty:ws.foundationBreakLoss, name: strategy==='steady'?'稳扎道基':strategy==='pill'?'借丹冲关':'燃寿强破'};
}

function v4PerformBreak(strategy, opts){
  opts = opts || {};
  if(!guardAlive()) return Promise.resolve({ok:false});
  const major = state.layer === 9;
  if(state.qi < qiMax()){ toast('修为尚未圆满，请先打坐修炼至当前层圆满'); return Promise.resolve({ok:false, reason:'qi'}); }
  if(strategy === 'pill'){
    if(countBag('foundationPill') >= 1) removeBag('foundationPill', 1);
    else if((state.lifePills||0) > 0){ state.lifePills--; }
    else { toast('没有破境丹（可在丹房炼制或行囊查看）'); return Promise.resolve({ok:false, reason:'nopill'}); }
  }
  const plan = breakPlanInfo(strategy);
  const beforeLabel = realmTitle(state);
  const beforeMax = D.lifeMaxYears(state);
  let burnCostMonths = 0;
  if(strategy === 'burnLife'){
    const remM = Math.max(1, D.effectiveLifeMax(state)*12 - state.ageMonths);
    burnCostMonths = Math.max(12, Math.round(remM * 0.12));
  }
  const success = Math.random() < plan.chance;
  state._breakInProgress = true;

  const doSettle = () => {
    // 耗时（含燃寿代价）
    D.passMonths(plan.months + burnCostMonths/12, '破境耗时');
    state.v4DoomGraceMonths = 0;
    state._tribBonus = 0;
    const v = ensureV34(state);
    let text = '', lifeGainText = '';
    if(success){
      state.qi = 0;
      if(state.layer < 9) state.layer++;
      else if(state.realm < 8){ state.realm++; state.layer=1; }
      else if(state.realm === 8 && !(state.immortal && state.immortal.unlocked)){
        try { unlockImmortal(); } catch(_){ state.immortal = state.immortal||{}; state.immortal.unlocked = true; }
        state.realm = 9; state.layer = 1;
      } else if(state.realm < REALMS.length - 1){ state.realm++; state.layer = 1; }
      else { state.eternalEra = (state.eternalEra||1) + 1; state.eternalMarks = (state.eternalMarks||0) + 1; state.realm = 9; state.layer = 1; }
      if(state.realm >= 9){
        state.immortalLife = false;
        if(!state.immortalTribMonth || state.immortalTribMonth <= (state.worldMonths||1)){
          state.immortalTribMonth = (state.worldMonths||1) + D.immortalCycleYears(state) * 12;
        }
      }
      const st = stats(); state.hp = st.maxHp; state.mp = st.maxMp; state.energy = 100;
      state.heartDemon = Math.max(0, (state.heartDemon||0) - (major?20:8));
      if(strategy === 'steady'){
        state.lifespanBonusYears = (state.lifespanBonusYears||0) + 3;
        v.injuries = Math.max(0, (v.injuries||0)-2);
        v.scars = Math.max(0, (v.scars||0)-1);
        lifeGainText = '稳扎道基令你的寿元上限额外增加 3 年，旧日暗伤亦随之痊愈！';
      }
      v.insight = Math.min(60, (v.insight||0) + (major?3:1));
      v.scars = Math.max(0, (v.scars||0)-1);
      try { if(window.V58Aspect && V58Aspect.addMarks) V58Aspect.addMarks(state, major ? 2 : 1, '破境'); } catch(_){}
      const afterLabel = realmTitle(state);
      const eraNote = (state.eternalMarks||0) > 0 ? `\n\n永恒破界功成！你已踏入第 ${state.eternalEra} 纪元，凝聚第 ${state.eternalMarks} 枚【永恒道印】，从此每一纪元皆可重修证道。` : '';
      text = `雷云散尽，万道霞光自天穹垂落，将你整个人笼罩其中。你内视丹田，往日那道坚不可摧的壁垒已化为齑粉，新的天地在经脉中铺展开来。\n\n你成功踏入【${afterLabel}】！气血、灵力与精力尽数恢复。${lifeGainText}${eraNote}`;
      if(!D.isEternalLife(state) && (state.realm||0) < 9){
        text += `\n\n突破至更高境界，你的寿元大限也随之延长（当前上限 ${Math.round(D.lifeMaxYears(state))} 岁）。`;
      } else if((state.realm||0) >= 9) {
        text += `\n\n霞举飞升！凡人寿数再难束缚于你，唯有纪元大劫的古老钟声，在仙域深处缓缓倒数（当前纪元劫期约 ${D.immortalCycleYears(state)} 年一轮）。`;
      } else {
        text += `\n\n你已斩断一道寿元枷锁，岁月长河在你脚下愈发宽广。`;
      }
      try { V3.addChronicle(`${state.name}渡劫功成，晋入【${afterLabel}】，天地异象惊动八方。`, '破境飞升', {player:true}); } catch(_){}
      addLog(`渡劫功成，突破至【${afterLabel}】。`);
      sound('break');
    }else{
      state.qi = Math.round(state.qi * (major ? 0.72 : 0.6));
      const dmg = Math.max(1, Math.round(stats().maxHp * (major ? 0.24 : 0.16) * woundSummary(state).foundationDmgMul));
      state.hp = Math.max(1, state.hp - dmg);
      v.injuries = Math.min(12, (v.injuries||0) + (strategy==='burnLife'?3:major?2:1));
      if(strategy === 'burnLife') state.heartDemon = Math.min(100, (state.heartDemon||0) + 12);
      text = `轰——！护体真元在最后一道关口寸寸崩裂，你像断线风筝一样被震飞出去，狠狠撞在石壁上，喷出一大口鲜血。\n\n冲关失败了。世间最昂贵的代价不是灵石，而是你白白耗费的那 ${plan.months} 个月光阴——它们再也不会回来了。你失去了部分修为，体内也添了新的暗伤（气血 -${dmg}，暗伤增加）。`;
      addLog(`冲击瓶颈未果，耗去 ${plan.months} 个月寿元，暗伤累积。`);
      sound('hit');
    }
    D.pushBookEntry(state, {type:'break', title: plan.name, choice: `${beforeLabel} 冲击 ${realmTitle(state)}`, text, summary: success?`突破至${realmTitle(state)}`:'破境失败，折损寿元'});
    state._breakInProgress = false;
    const died = D.checkV4Lifespan(false);
    saveAndHeader(); renderGame();
    return {ok:true, success, died, text, beforeLabel, afterLabel:realmTitle(state), months:plan.months, lifeGainText, woundPenalty:plan.woundPenalty||0};
  };

  if(opts.instant) return Promise.resolve(doSettle());

  const steps = plan.major ? ['引气入体，叩问玄关', '心魔来袭，旧事如潮', '九霄雷落，淬炼道胎', '万法归元，见证真章'] : ['真元汇聚，冲击玄关', '灵力撞脉，气机翻腾', '气海重铸，尘埃落定'];
  openModal(`<div class="modal-head"><h2>${plan.major?'九霄雷劫 · 逆天争命':'冲关破境 · 灵力冲脉'}</h2></div>
    <div class="modal-body v4-trib-box">
      <div class="v4-trib-sky"><div class="v4-trib-ring"></div><div class="v4-trib-seal" id="v4TribSeal">劫</div></div>
      <h3 class="v4-serif" id="v4TribTitle" style="text-align:center;font-size:20px;margin:8px 0">${steps[0]}</h3>
      <div class="v4-trib-dots">${steps.map((_,i)=>`<i class="${i===0?'on':''}"></i>`).join('')}</div>
      <p class="v4-muted" style="text-align:center;margin-top:10px;line-height:1.7" id="v4TribText">天地灵气疯狂向你头顶汇聚，衣袂无风自动……</p>
    </div>`, true);
  try { if(typeof triggerTribVisual === 'function') triggerTribVisual(false); } catch(_){}
  return new Promise(resolve => {
    let i = 1;
    const timer = setInterval(() => {
      const tEl = document.getElementById('v4TribTitle'), xEl = document.getElementById('v4TribText');
      const msgs = [
        '灵气如百川归海，疯狂涌入你的百会穴……',
        '眼前浮现出这一生放不下的面孔与遗憾，心魔低语：“停下来吧，何必这么苦……”',
        '头顶雷霆撕裂长空，第一重劫雷狠狠砸在你的护体灵光上！',
        '金光万丈，丹海翻腾，最后的蜕变就在此刻！'
      ];
      if(i < steps.length && tEl){
        tEl.textContent = steps[i];
        if(xEl) xEl.textContent = msgs[Math.min(i, msgs.length-1)];
        document.querySelectorAll('.v4-trib-dots i').forEach((d,k)=>d.classList.toggle('on', k<=i));
        sound('hit');
        if(plan.major) { try { triggerTribVisual(i===steps.length-1); } catch(_){} }
        i++;
      }else{
        clearInterval(timer);
        const r = doSettle();
        openModal(`<div class="modal-head"><h2>${r.success?'破境功成':'破境未果'}</h2></div>
          <div class="modal-body">
            <div class="v4-result-banner ${r.success?'good':'bad'}"><b>${r.success?'✦ '+r.afterLabel:'劫雷无情 · 岁月已逝'}</b></div>
            <div class="v4-prose">${esc(r.text)}</div>
          </div>
          <div class="modal-foot"><button class="btn primary block" data-close="1">${r.died?'面对天命落幕':'收下这段造化 ›'}</button></div>`, true);
        resolve(r);
      }
    }, 520);
  });
}

/* ==================== 五、丹房炼丹：三候火候 ==================== */
function canRefineRecipe(r){
  if(!r) return {ok:false, why:'配方不存在'};
  if(r.life && !D.isUnlocked('exploreSecret') && (state.lifePills||0) < 1){
    return {ok:false, why:'尚未掌握延寿丹方（通过延寿秘录剧情或解锁对应玩法）'};
  }
  for(const [k,n] of Object.entries(r.cost)){
    if(countBag(k) < n) return {ok:false, why:`缺少 ${MATS[k]?.name||k}×${n - countBag(k)}`};
  }
  return {ok:true};
}

function startAlchemy(recipeId){
  if(!guardAlive()) return {ok:false};
  const r = RECIPES_V4.find(x => x.id === recipeId) || RECIPES_V4[0];
  if(!state.mortalV4 || D.isUnlocked('alchemy')){
    const can = canRefineRecipe(r);
    if(!can.ok){ toast(can.why); return {ok:false}; }
  }
  Object.entries(r.cost).forEach(([k,n])=>removeBag(k,n));
  // 开炉先耗 1 个月寿元
  if(!spendMonths(1, `开炉炼制${PILLS[r.out].name}`, {skipCheck:true})){
    // 若在炉火中寿尽，材料已耗，直接坐化
    D.checkV4Lifespan(false);
    return {ok:true, died:true};
  }
  window.__v4Alch = { recipeId:r.id, step:0, picks:[], score:0, startedAt:state.worldMonths };
  renderAlchemyModal();
  return {ok:true};
}

function renderAlchemyModal(feedback){
  const sess = window.__v4Alch;
  if(!sess) return;
  const r = RECIPES_V4.find(x => x.id === sess.recipeId) || RECIPES_V4[0];
  const stageNames = ['一候 · 融药出汁', '二候 · 寒热转性', '三候 · 凝丹收火'];
  const v = ensureV34(state);
  const stageHints = [
    `炉中的${MATS[Object.keys(r.cost)[0]]?.name||'灵药'}正缓缓舒展，药汁初融。这一候火候该如何掌握？`,
    sess.picks[0] === r.rec[0] ? '药汁交融得极顺畅，泛起一层温润的珠光！接下来要让它药性蜕变。' : '炉里飘出一丝焦糊味，药汁翻滚得有些急，得小心调和药性了。',
    sess.score >= 45 ? '丹胚已在炉心成形，只待最后一道收丹火候——要稳稳收住，还是赌一把丹纹？' : '炉温忽高忽低，丹胚还没凝实，最后这一把火将决定成败！'
  ];
  openModal(`<div class="modal-head"><h2>丹房开炉 · ${PILLS[r.out].name}</h2></div>
    <div class="modal-body">
      <div class="v4-furnace-visual s${sess.step}">
        <div class="v4-flame f1"></div><div class="v4-flame f2"></div><div class="v4-flame f3"></div>
        <div class="v4-pot"><div class="v4-pot-lid"></div><div class="v4-pot-body">丹</div></div>
      </div>
      <div style="text-align:center;margin-top:4px"><span class="v4-tag vermilion">${stageNames[sess.step] || '开炉'}</span> <span class="v4-tiny muted">丹炉 Lv.${v.furnaceLv} · 本次已耗时 1 月</span></div>
      <p class="v4-prose-sm" style="margin:12px 0 8px">${stageHints[sess.step]||''}</p>
      ${sess.step===0?`<div class="v4-callout"><b>丹方要诀：</b>${esc(r.hint)}</div>`:''}
      ${feedback?`<div class="v4-feedback-note">${feedback}</div>`:''}
      <div class="v4-stack" style="margin-top:12px">
        ${Object.values(HEATS).map(h=>{
          const pick = (sess.lastPick === h.id) ? 'picked' : '';
          return `<button class="v4-heat-btn ${pick}" data-v4act="alchPick" data-heat="${h.id}">
            <span class="v4-heat-dot" style="background:${h.color}"></span>
            <span style="flex:1;text-align:left"><b>${h.name}</b><small>${h.desc}</small></span><span class="v4-muted">›</span>
          </button>`;
        }).join('')}
      </div>
      <div class="v4-tiny muted" style="margin-top:10px;text-align:center">已下火候：${sess.picks.map(p=>HEATS[p].name.slice(0,2)).join(' → ')||'尚未投火'}</div>
    </div>`, true);
}

function alchemyPick(heatId){
  const sess = window.__v4Alch;
  if(!sess || !HEATS[heatId]) return {ok:false};
  const r = RECIPES_V4.find(x => x.id === sess.recipeId) || RECIPES_V4[0];
  const v = ensureV34(state);
  sess.picks.push(heatId);
  const idx = sess.step;
  let gain = heatId === r.rec[idx] ? 26 : (heatId === 'zhong' || r.rec[idx] === 'zhong') ? 12 : 2;
  if(heatId==='wu' && r.rec[idx]!=='wu' && Math.random()<0.4) gain -= 12;
  sess.score += gain;
  sess.lastPick = heatId;
  sess.step++;
  if(sess.step < 3){
    renderAlchemyModal(`这一手${HEATS[heatId].name}，炉火${heatId===r.rec[idx]?'呼地一稳，青焰吐珠，极是熨帖！':heatId==='wu'?'猛地窜起三尺高，炉壁烫得吓人……':'烧得四平八稳，药香渐渐浓了。'}`);
    return {ok:true, step:sess.step};
  }
  // 结算
  const st = starNow(state);
  let stability = sess.score + (v.furnaceLv-1)*4 + (v.alchBonus||0) + (state.flags?.alchInsight||0);
  if(window.V5Talents) stability += window.V5Talents.val(state, 'alchBonus');
  if(st.id==='pojun') stability += 6;
  stability = Math.round(stability / (st.alch || 1));
  const wuCount = sess.picks.filter(p=>p==='wu').length;
  let exploded = stability < 38 || (wuCount >= 2 && Math.random() < 0.32);
  if(window.V5Talents && exploded && Math.random() < window.V5Talents.val(state, 'alchSafe')) exploded = false;
  const topTier = !exploded && stability >= 82 && sess.picks[2] === r.rec[2];
  const alchMul = window.V5Talents ? window.V5Talents.mult(state, 'alchYield') : 1;
  const outN = exploded ? 0 : Math.max(1, Math.round(((topTier ? r.n*2 : r.n) + (getRoot().craftBonus && Math.random()<0.3 ? 1 : 0)) * alchMul));
  v.alchemyCount++; state.stats.crafts = (state.stats.crafts||0) + 1;
  let text = '';
  if(exploded){
    const dmg = Math.max(1, Math.round(stats().maxHp * 0.18));
    state.hp = Math.max(1, state.hp - dmg);
    v.injuries = Math.min(12, (v.injuries||0)+1);
    bagAdd('herb', 1);
    text = `「嘭——！」最后一道火刚压下去，炉盖便像被巨锤砸中一样冲天而起！浓烟滚滚中，炉膛里只剩一摊焦黑的药渣。你被气浪掀翻在地，呛得直咳嗽（气血 -${dmg}，暗伤 +1）。\n\n炼丹之道，火候差之毫厘，结果便谬以千里。好在炉没炸碎，材料也只折了大半药性（拾回青灵草×1）。`;
    sound('hit');
  }else{
    bagAdd(r.out, outN);
    if(topTier){ v.topPills++; v.alchBonus = Math.min(20, (v.alchBonus||0) + 2); }
    const quality = topTier ? '丹成极品！每一枚丹药表面都萦绕着天然道纹，丹香隔着三间房都能闻见。' : stability >= 60 ? '丹成上佳！圆润饱满，药力醇厚，开炉时满室生香。' : '丹成了，虽然卖相平平，有两枚还沾着炉灰，但药性完好无损。';
    text = `你屏住呼吸揭开炉盖，一团柔和的白雾「呼」地涌了出来。\n\n${quality}\n\n最终收获：【${PILLS[r.out].name}】 ×${outN}${topTier?'（火候圆满，触发双倍成丹！炼丹手感 +2）':''}`;
    sound('success');
  }
  addLog(`炼丹【${PILLS[r.out].name}】${exploded?'炸炉失败':`成丹 ×${outN}${topTier?'（丹纹上品）':''}`}。`);
  saveState();
  window.__v4AlchDone = {ok:true, exploded, topTier, out: r.out, count: outN, text, picks: sess.picks.map(p=>HEATS[p].name)};
  openModal(`<div class="modal-head"><h2>${exploded?'炸炉':'炉火纯青'}</h2></div>
    <div class="modal-body">
      <div class="v4-result-banner ${exploded?'bad':'good'}"><b>${exploded?'炉火反噬 · 功亏一篑':topTier?'✦ 丹纹上品 · 双倍成丹':'丹药出炉'}</b></div>
      <div class="v4-prose">${esc(text)}</div>
      <div class="v4-tiny muted" style="margin-top:10px">火候轨迹：${sess.picks.map(p=>HEATS[p].name).join(' → ')}</div>
    </div>
    <div class="modal-foot"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-close="1">收炉回房</button><button class="btn primary" data-v4act="alchAgain" data-id="${r.id}">再开一炉</button></div></div>`, true);
  window.__v4Alch = null;
  return window.__v4AlchDone;
}

function upgradeFurnace(){
  const v = ensureV34(state);
  if(v.furnaceLv >= 10){ toast('丹炉已达凡间极品（Lv.10）'); return false; }
  const cost = Math.round(110 * Math.pow(v.furnaceLv, 1.5));
  if(state.stones < cost){ toast(`灵石不足，升级丹炉需 ${cost} 灵石`); return false; }
  state.stones -= cost; v.furnaceLv++;
  saveState(); toast(`丹炉重铸升级至 Lv.${v.furnaceLv}！火候更稳、成丹品质提升。`); renderGame();
  return true;
}

function useLifePill(){
  if(!guardAlive()) return {ok:false};
  if(countBag('lifePill') < 1 && (state.lifePills||0) < 1){ toast('你没有延寿丹'); return {ok:false}; }
  if(countBag('lifePill') >= 1) removeBag('lifePill', 1); else state.lifePills--;
  const v = ensureV34(state);
  const used = v.lifePillUsed || 0;
  const bonus = used === 0 ? 8 : used <= 2 ? 5 : used <= 4 ? 3 : 2;
  v.lifePillUsed = used + 1;
  state.lifespanBonusYears = (state.lifespanBonusYears||0) + bonus;
  D.checkV4Lifespan(false);
  addLog(`服下延寿丹，寿元上限增加 ${bonus} 年（累计延寿丹 ${v.lifePillUsed} 枚）。`);
  D.pushBookEntry(state, {type:'life', title:'吞服延寿丹', choice:`寿元上限 +${bonus} 年`, text:`琥珀色的丹药入口即化，一股暖流顺着喉咙一直淌进枯竭的丹田。你能清晰地感觉到，死神在你家门口停下脚步，往后退了几步。`, summary:`延寿 +${bonus} 年`});
  saveState(); sound('success'); renderGame();
  toast(`服下延寿丹：寿元上限 +${bonus} 年！`);
  return {ok:true, bonus};
}

// 接管 usePill 支持延寿丹
const _usePillV34 = window.usePill || (typeof usePill === 'function' ? usePill : null);
window.usePill = function(id){
  if(id === 'lifePill') return useLifePill();
  if(state && state.mortalV4 && state.mortalDead){ V3.openV4DeathModal?.(); return false; }
  return _usePillV34 ? _usePillV34(id) : false;
};
try { usePill = window.usePill; } catch(_){}

/* ==================== 六、灵田四时 & 灵植园圃 ==================== */
function plotProgress(p){
  if(!p || !p.crop) return null;
  const elapsed = ((state.worldMonths||1) - p.plantedAt) + (p.early||0) + (state.mingTu?.fracMonths||0);
  const pct = Math.max(0, Math.min(100, Math.round(elapsed / p.duration * 100)));
  return {pct, ready: pct >= 100, left: Math.max(0, +(p.duration - elapsed).toFixed(1))};
}
function plantCrop(slot, cropId){
  if(!guardAlive() || (!state.mortalV4 || D.isUnlocked('farm'))){ if(!guardAlive()) return {ok:false}; }
  const v = ensureV34(state), p = v.plots[slot], c = CROPS.find(x=>x.id===cropId);
  if(!p || !c) return {ok:false};
  if(p.crop){ toast('这块地已经种着作物了'); return {ok:false}; }
  if(state.stones < c.seedCost){ toast(`灵石不足，买种需 ${c.seedCost} 灵石`); return {ok:false}; }
  state.stones -= c.seedCost;
  p.crop = c.id; p.plantedAt = state.worldMonths||1; p.duration = c.months; p.early = 0; p.tended = 0;
  // 播种本身耗 0.5 个月劳作
  spendMonths(0.5, '躬耕灵田');
  saveState(); sound('tap');
  toast(`已在第 ${slot+1} 畦种下${c.name}，约 ${c.months} 个月成熟`);
  renderGame();
  return {ok:true};
}
function tendCrop(slot){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state), p = v.plots[slot];
  if(!p || !p.crop){ toast('先播下种子'); return {ok:false}; }
  if(plotProgress(p).ready){ toast('作物已经成熟啦，快收获吧！'); return {ok:false}; }
  p.early = Math.min(2.5, (p.early||0) + 0.8);
  p.tended = (p.tended||0) + 1;
  spendMonths(1, '照料灵田');
  saveState();
  toast(`你花费一个月为灵苗除草浇灌灵泉水：成熟提前，且收获更丰！`);
  renderGame();
  return {ok:true};
}
function harvestCrop(slot){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state), p = v.plots[slot];
  const prog = plotProgress(p);
  if(!p || !p.crop || !prog.ready){ toast('灵药尚未成熟，还需时日'); return {ok:false}; }
  const c = CROPS.find(x=>x.id===p.crop);
  let n = Math.round(c.yield[0] + Math.random()*(c.yield[1]-c.yield[0]) + (p.tended||0)*1.2);
  n = Math.max(1, Math.round(n * (starNow(state).farm || 1)));
  if(window.V5Talents) n = Math.max(1, Math.round(n * window.V5Talents.mult(state, 'farm')));
  if(window.V54World) n = Math.max(1, Math.round(n * window.V54World.weatherMods(state, 'farm')));
  bagAdd(p.crop, n);
  const name = c.id==='jade' ? '紫晶髓' : c.name;
  p.crop = null; p.plantedAt = 0; p.duration = 0; p.early = 0; p.tended = 0;
  // 收获用 0.5 月
  spendMonths(0.5, '收获灵药');
  addLog(`灵田丰收，收获${name} ×${n}。`);
  saveState(); sound('success');
  toast(`收获 ${name} ×${n}（已入背包，可用于炼丹）`);
  renderGame();
  return {ok:true, n, crop:c.id};
}

const GARDEN_PLANTS = [
  {id:'orchid', name:'月华兰', cycle:6, cost:40, desc:'每半年吐蕊一次 · 赏花悟道（心魔 -8、修为 +12%）'},
  {id:'zhuguo', name:'赤玉朱果树', cycle:12, cost:90, desc:'一年一果 · 服之气血上限 +35、永久攻击 +4'},
  {id:'forget', name:'忘忧灵草', cycle:4, cost:50, desc:'四月一采 · 作丹道药引，永久提升炼丹成功率与品质'}
];
function plantGarden(i, pid){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state), def = GARDEN_PLANTS.find(x=>x.id===pid);
  if(!def || i<0 || i>2) return {ok:false};
  if(v.garden[i] && v.garden[i].alive !== false){ toast('此圃已有灵植'); return {ok:false}; }
  if(state.stones < def.cost){ toast(`购买幼苗需 ${def.cost} 灵石`); return {ok:false}; }
  state.stones -= def.cost;
  v.garden[i] = {id:pid, plantedAt:state.worldMonths||1, harvests:0};
  spendMonths(0.5, '栽种灵植');
  saveState(); toast(`种下了${def.name}，静心等它开花吧。`); renderGame();
  return {ok:true};
}
function tendGarden(i){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state), g = v.garden[i];
  if(!g){ toast('这里还是一方空土'); return {ok:false}; }
  const def = GARDEN_PLANTS.find(x=>x.id===g.id);
  const cycles = Math.floor(((state.worldMonths||1) - g.plantedAt) / def.cycle);
  if(cycles <= (g.harvests||0)){ toast(`${def.name}还没到花期/果期，花开有时，不必着急`); return {ok:false}; }
  g.harvests = (g.harvests||0) + 1;
  let msg = '';
  if(g.id==='orchid'){
    const q = Math.round(qiMax()*0.12); addQi(q);
    state.heartDemon = Math.max(0, (state.heartDemon||0) - 8);
    msg = `月光洒在月华兰的花瓣上，像镀了一层银霜。你在花前坐了半夜，看它无声绽放，心里的执念忽然就轻了（修为 +${fmt(q)}，心魔 -8）。`;
  }else if(g.id==='zhuguo'){
    state.permaHp = (state.permaHp||0) + 35; state.permaAtk = (state.permaAtk||0) + 4;
    const st = stats(); state.hp = Math.min(st.maxHp, state.hp+35);
    msg = `朱果红得像一粒凝固的晚霞。你咬下去的时候满口甘甜，一股暖流顺着四肢百骸游走，多年未能打通的细小脉络都被冲刷开了（气血上限永久 +35、攻击 +4）！`;
  }else{
    v.alchBonus = Math.min(24, (v.alchBonus||0) + 5);
    msg = `你将忘忧灵草细细捣碎收进瓷瓶。之后炼丹时添入少许作引，药性会格外平和（炼丹火候稳定永久 +5，当前 ${v.alchBonus}）。`;
  }
  spendMonths(0.5, '照料园圃');
  addLog(`园圃·${def.name}：${msg.slice(0,36)}…`);
  saveState(); sound('success');
  return {ok:true, text:msg, title:def.name};
}

/* ==================== 七、灵宠相伴：阿白 ==================== */
const PET_LINES = [
  '阿白四脚朝天躺在你的膝盖上露出软乎乎的肚皮，你挠它下巴的时候，它舒服得眼睛眯成一条缝，喉咙里发出「咕噜咕噜」的声响。',
  '你把一颗洗干净的灵果递给阿白，它却没有马上吃，而是小心翼翼地推到桌子中央，掰了一半推回给你——它想跟你一人一半。',
  '窗外下了雨，阿白缩成毛茸茸的一团蜷在你脚边打盹。偶尔耳朵动一下，梦话似的哼唧两声，大概梦见了青溪边肥美的鱼。',
  '你练剑的时候，阿白就蹲在院墙头看。剑光一闪，它好奇地扑过去追飘落的竹叶，追着追着自己转晕了头，一屁股坐在地上晃了晃脑袋。',
  '阿白不知从哪儿叼来一朵野山花，郑重其事地放在你的鞋面上，然后仰起小脸看你，尾巴摇得像一面小旗子。',
  '夜里你咳了两声，本来睡得好好的阿白一下子惊醒，跳下蒲团跑过来看你的脸色，湿凉的鼻尖蹭了蹭你的手心。'
];
function petInteract(kind){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state);
  let text = '', ok = true;
  if(kind==='feed'){
    if(countBag('herb') >= 1){ removeBag('herb',1); v.petBond = Math.min(200, (v.petBond||0)+7); }
    else if(state.stones >= 15){ state.stones -= 15; v.petBond = Math.min(200, (v.petBond||0)+6); }
    else { ok = false; toast('背包里没有青灵草，灵石也不足 15'); return {ok:false}; }
    v.petMood = Math.min(100, (v.petMood||70)+18);
    text = `你特意把灵草切碎拌进肉糜里。阿白吃得头都不抬，尾巴欢快地在地上扫来扫去。吃饱后它打了个带着奶味的饱嗝，满足地舔了舔你的手指（羁绊 +7）。`;
  }else if(kind==='play'){
    const idx = (state.worldMonths + (v.petLines?.length||0)) % PET_LINES.length;
    v.petLines = (v.petLines||[]).slice(-5); v.petLines.push(idx);
    v.petBond = Math.min(200, (v.petBond||0)+5); v.petMood = Math.min(100, (v.petMood||70)+15);
    spendMonths(0.5, '陪伴灵宠');
    text = PET_LINES[idx] + '（羁绊 +5）';
  }else if(kind==='train'){
    spendMonths(1, '训练灵宠');
    v.petLevel = (v.petLevel||1) + 1; v.petBond = Math.min(200, (v.petBond||0)+4);
    text = `你带着阿白在山谷里练了一整月的扑闪腾挪与寻宝感应。它起初总被藤蔓绊倒，后来已经能迎着风准确扑住你抛出的铜铃了（灵宠品阶提升至 Lv.${v.petLevel}，寻宝收获更丰厚）！`;
  }else if(kind==='treasure'){
    spendMonths(2, '灵宠外出寻宝');
    if(state.mortalDead) return {ok:true, died:true};
    const power = (v.petLevel||1)*8 + (v.petBond||0)*0.5;
    const roll = Math.random()*100 + power*0.4;
    let bag = {}, extraLife = 0, stones = 0;
    if(roll > 95){
      extraLife = 3; bag.jade = 2; bag.herb = 3;
      text = `阿白三天两夜没有回家，你急得到处找它。第四天清晨，它浑身沾满露水与草籽，摇摇晃晃地出现在门口——嘴里死死叼着一枚金灿灿、形似小仙桃的灵果！\n\n你服下仙果后只觉得久旱的经脉重新涌出了清泉（寿元上限 +3 年）！阿白得意地扬起小脑袋，等你来夸它。`;
    }else if(roll > 55){
      bag.blood = 2 + Math.floor((v.petLevel||1)/3); bag.jade = 1 + Math.floor(Math.random()*2); bag.core = 1;
      text = `阿白钻进后山一处隐蔽的岩缝，傍晚回来时背上沾满了红色的草籽，怀里鼓鼓囊囊地揣着一堆宝贝：两株赤血芝、一块亮晶晶的紫晶髓，还有一枚它跟守洞妖兽「切磋」赢来的妖丹！`;
    }else{
      bag.herb = 3 + (v.petLevel||1); bag.ore = 2; stones = 25;
      text = `阿白兴冲冲地跑了一趟集市外的山林，回来的时候叼回一个破布包：里面有几株上好的青灵草、两块玄铁，还有不知道是哪个粗心旅人掉在路上的 25 枚灵石！`;
    }
    for(const [k,n] of Object.entries(bag)) bagAdd(k, n);
    if(stones) earnStones(stones);
    if(extraLife) state.lifespanBonusYears = (state.lifespanBonusYears||0) + extraLife;
    v.petFinds = (v.petFinds||0) + 1; v.petBond = Math.min(200, (v.petBond||0)+6);
    D.checkV4Lifespan(false);
    saveState(); sound('success');
    return {ok:true, title:'灵宠寻宝归来', text};
  }
  D.checkV4Lifespan(false);
  saveState();
  return ok ? {ok:true, text, title:'与阿白相伴'} : {ok:false};
}

/* ==================== 八、市井跑商（低买高卖 + 地域差价 + 寿元路费） ==================== */
const TRADE_GOODS = [
  {id:'herb', name:'青灵草', base:6}, {id:'blood', name:'赤血芝', base:13},
  {id:'jade', name:'紫晶髓', base:26}, {id:'core', name:'妖丹', base:32}, {id:'ore', name:'玄铁', base:8}
];
function goodsCount(v){ return Object.values(v.goods||{}).reduce((a,b)=>a+(Number(b)||0),0); }
function hashTradeStr(str){
  let h = 2166136261;
  const s = String(str);
  for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function cityFactor(locId, goodId){ return originFactor(locId, goodId); }
function originFactor(locId, goodId){
  locId = locId || state.currentLoc;
  const loc = V3.getLoc(locId) || {terrain:'plain', name:locId};
  const name = loc.name || '';
  let f = 1;
  if(loc.terrain === 'forest' || /药|草|谷|青溪|灵植/.test(name)){
    if(goodId==='herb') f = 0.68;
    else if(goodId==='blood') f = 0.78;
  }
  if(loc.terrain === 'mountain' || loc.terrain === 'mine' || /铁|矿|剑冢|金/.test(name)){
    if(goodId==='ore') f = 0.68;
    else if(goodId==='jade') f = 0.82;
  }
  if(loc.terrain === 'desert' || loc.terrain === 'volcano'){
    if(goodId==='jade') f = Math.min(f, 0.85);
    if(goodId==='blood') f = Math.min(f, 0.88);
  }
  const isCity = loc.type === 'city' || (loc.danger !== undefined && loc.danger <= 2) || /城|京|都|府|宗/.test(name);
  if(isCity && f === 1){
    if(goodId==='herb') f = 1.18;
    else if(goodId==='blood') f = 1.16;
    else if(goodId==='core') f = 1.20;
  } else if(isCity && (goodId==='herb' || goodId==='blood')){
    f = Math.min(f, 1.08);
  }
  const micro = ((hashTradeStr(locId + ':' + goodId) % 7) - 3) * 0.01;
  return f + micro;
}
function getMarketRec(locId, goodId){
  const v = ensureV34(state);
  v.tradeMarket[locId] = v.tradeMarket[locId] || {};
  let rec = v.tradeMarket[locId][goodId];
  if(!rec){ rec = {f:1, lastMonth:(state.worldMonths||1), scarceUntil:0}; v.tradeMarket[locId][goodId] = rec; }
  return rec;
}
function marketBucketInfo(locId, goodId, wm){
  wm = wm || (state.worldMonths||1);
  const bucket = Math.floor(wm / 4);
  const h = hashTradeStr(locId + ':' + goodId + ':' + bucket);
  const drift = 1 + ((h % 25) - 12) / 100;
  const scarce = (h % 29 === 0);
  return {bucket, drift, scarceWindow: scarce, scarceUntil: scarce ? bucket*4 + 4 : 0};
}
function marketQuote(goodId, locId, wmArg){
  locId = locId || state.currentLoc;
  const v = ensureV34(state);
  const g = TRADE_GOODS.find(x=>x.id===goodId) || TRADE_GOODS[0];
  const wm = wmArg || state.worldMonths||1;
  const rec = getMarketRec(locId, goodId);
  const dt = Math.max(0, wm - (rec.lastMonth || wm));
  if(dt > 0){ rec.f = 1 + (rec.f - 1) * Math.pow(0.9, dt); rec.lastMonth = wm; }
  const info = marketBucketInfo(locId, goodId, wm);
  if(info.scarceWindow && info.scarceUntil > (rec.scarceUntil||0)) rec.scarceUntil = info.scarceUntil;
  let eventMul = 1;
  if(state.dynastyWar && ['blood','herb','ore'].includes(goodId)) eventMul = 1.12;
  if((state.lingchaoUntil||0) > wm && ['jade','core'].includes(goodId)) eventMul = 0.94;
  const of = originFactor(locId, goodId);
  const impact = Math.max(0.5, Math.min(1.95, rec.f));
  const raw = g.base * of * impact * info.drift * eventMul;
  const shopTax = Math.max(0.05, 0.11 - ((v.tradeLv||1)-1)*0.004);
  const tradeTax = Math.max(0.04, 0.10 - ((v.tradeLv||1)-1)*0.004);
  const lvBonus = Math.min(0.12, (window.V5Talents ? window.V5Talents.val(state,'tradeBonus') : 0) * 0.5);
  let buy = Math.max(2, Math.ceil(raw * (1 + shopTax) * (1 - lvBonus)));
  let sell = Math.max(1, Math.floor(raw * (1 - tradeTax) * (1 + lvBonus)));
  const scarce = (impact >= 1.36) || ((rec.scarceUntil||0) > wm) || info.scarceWindow;
  if(scarce) sell = Math.max(sell, Math.round(raw * 1.24));
  const w54 = window.V54World;
  if(w54){
    const wmul = w54.marketWeatherMul(state, goodId, locId, wm);
    const rmul = w54.rumorPriceMul(state, goodId, locId, wm);
    buy = Math.max(2, Math.round(buy * wmul * (1 + (rmul - 1)*0.4)));
    sell = Math.max(1, Math.round(sell * wmul * rmul));
    if(sell >= buy) buy = sell + 1;
  }
  if(sell >= buy) sell = Math.max(1, buy - 1);
  if(sell >= buy) buy = sell + 1;
  const originLow = of < 0.85;
  return {buy, sell, scarce, originLow, raw:+raw.toFixed(2), originFactor:+of.toFixed(2), impact:+impact.toFixed(2), drift:+info.drift.toFixed(3), trend:+(impact*info.drift).toFixed(2), ratio:+(sell/buy).toFixed(2)};
}
function goodsBuy(goodId, n){
  n = Math.max(1, Math.min(999, Math.round(n||1)));
  const v = ensureV34(state);
  const q = marketQuote(goodId);
  const space = (v.warehouseCap||30) - goodsCount(v);
  n = Math.min(n, Math.max(0, space), Math.floor(state.stones / q.buy));
  if(n <= 0){ if(!window.__v53SimSilent) toast(space<=0?'货箱已满，快找地方卖出吧':'灵石不足，进不起这批货'); return {ok:false}; }
  state.stones -= q.buy*n;
  v.goods[goodId] = (v.goods[goodId]||0) + n;
  v.goodsCost[goodId] = (v.goodsCost[goodId]||0) + q.buy*n;
  const rec = getMarketRec(state.currentLoc, goodId);
  rec.f = Math.max(0.5, Math.min(1.95, (rec.f||1) + 0.006*n + 0.004));
  spendMonths(0.5, '集市采买');
  saveState(); sound('tap');
  if(!window.__v53SimSilent){
    toast(`购入${TRADE_GOODS.find(g=>g.id===goodId).name} ×${n}（单价 ${q.buy}，已入商队货箱）`);
    renderGame();
  }
  return {ok:true, n, unitPrice:q.buy};
}
function goodsSell(goodId, n){
  n = Math.max(1, Math.round(n||1));
  const v = ensureV34(state);
  n = Math.min(n, v.goods[goodId]||0);
  if(n <= 0){ if(!window.__v53SimSilent) toast('货箱里没有这件货物'); return {ok:false}; }
  const q = marketQuote(goodId);
  const rev = q.sell * n;
  const avgCost = (v.goodsCost[goodId]||0) / Math.max(1, v.goods[goodId]);
  const profit = Math.round(rev - avgCost*n);
  state.stones += rev;
  v.goodsCost[goodId] = Math.max(0, (v.goodsCost[goodId]||0) - avgCost*n);
  v.goods[goodId] -= n;
  if(v.goods[goodId] <= 0) v.goodsCost[goodId] = 0;
  v.tradeExp = (v.tradeExp||0) + Math.max(2, Math.round(Math.abs(profit)*0.3));
  v.tradeProfit = (v.tradeProfit||0) + profit;
  const lv = Math.min(10, 1 + Math.floor((v.tradeExp||0)/60));
  v.tradeLv = Math.max(v.tradeLv||1, lv);
  const rec = getMarketRec(state.currentLoc, goodId);
  rec.f = Math.max(0.5, Math.min(1.95, (rec.f||1) - 0.007*n - 0.004));
  spendMonths(0.5, '集市售货');
  saveState(); sound('success');
  if(!window.__v53SimSilent){
    toast(`售出 ${n} 件，得灵石 ${rev}（${profit>=0?'赚':'亏'} ${Math.abs(profit)} 灵石）`);
    renderGame();
  }
  return {ok:true, rev, profit, unitPrice:q.sell};
}
function upgradeWarehouse(){
  const v = ensureV34(state);
  const cap = v.warehouseCap||30;
  const inc = Math.max(6, Math.round(25 * Math.pow(30 / cap, 0.5)));
  const cost = Math.round(90 * Math.pow(cap/30, 1.5));
  if(state.stones < cost){ toast(`扩容需 ${cost} 灵石`); return false; }
  state.stones -= cost; v.warehouseCap = cap + inc;
  saveState(); toast(`商队货箱已扩容至 ${v.warehouseCap} 格！`); renderGame();
  return true;
}
function warehouseUpgradeCost(){
  const v = ensureV34(state);
  const cap = v.warehouseCap||30;
  return {cost:Math.round(90 * Math.pow(cap/30, 1.5)), inc:Math.max(6, Math.round(25 * Math.pow(30 / cap, 0.5)))};
}

const TRADE_ISSUERS = ['丹霞丹鼎阁 · 宗门丹房', '天骄战榜 · 镇守使府', '凡间王朝 · 大司空商会', '青冥剑宗 · 执事堂', '凡间王朝 · 户部漕运司'];
function tradeCities(){
  const all = (V3.data && V3.data.LOCATIONS_V3) || (typeof LOCATIONS_V3 !== 'undefined' ? LOCATIONS_V3 : []);
  return all.filter(l => l && (l.type === 'city' || (l.danger !== undefined && l.danger <= 4) || l.id === 'qingshi'));
}
function tradeOrdersRefresh(force){
  const v = ensureV34(state);
  const wm = state.worldMonths || 1;
  if(!force && v.tradeOrders.length && (wm - (v.tradeOrderMonth||0) < 3)) return v.tradeOrders;
  const cities = tradeCities();
  const curLoc = state.currentLoc;
  const qingshi = (V3.getLoc && V3.getLoc('qingshi')) ? 'qingshi' : curLoc;
  const orders = [];
  if(!v.fixedOrderDone){
    orders.push({
      id:'ord_fixed_' + Math.floor(wm/3), issuer:TRADE_ISSUERS[0], goodId:'blood', count:10, reward:600,
      targetLoc:qingshi, postedMonth:wm, deadlineMonth:wm+3, accepted:false, fixedOrder:true,
      flavor:`三月内送赤血芝×10 到${(V3.getLoc(qingshi)||{}).name||'青石城'}，赏灵石×600`
    });
  }
  const nOrders = orders.length ? 4 : 5;
  for(let i=1;i<=nOrders;i++){
    const g = TRADE_GOODS[hashTradeStr('good:'+wm+':'+i) % TRADE_GOODS.length];
    const count = 6 + (hashTradeStr('cnt:'+wm+':'+i) % 10);
    let target = curLoc;
    const far = cities.filter(c => c.id !== curLoc);
    if(far.length) target = far[(hashTradeStr('dst:'+wm+':'+i) % far.length)].id;
    const dstQ = marketQuote(g.id, target);
    const urgency = dstQ.scarce ? 1.28 : (1.08 + (hashTradeStr('rew:'+wm+':'+i)%9)/100);
    const reward = Math.max(Math.round(count * g.base), Math.round(count * dstQ.sell * urgency + 35));
    const goodName = g.name;
    const tName = (V3.getLoc(target)||{}).name || '目标城';
    orders.push({
      id:'ord_' + Math.floor(wm/3) + '_' + i, issuer:TRADE_ISSUERS[i % TRADE_ISSUERS.length], goodId:g.id, count, reward,
      targetLoc:target, postedMonth:wm, deadlineMonth:wm+3, accepted:false, scarceOrder:!!dstQ.scarce,
      flavor:`${dstQ.scarce ? '【紧缺急征】' : ''}三月内送${goodName}×${count} 到${tName}，赏灵石×${reward}`
    });
  }
  const activeIds = new Set(v.tradeAccepted.map(o => o.id));
  for(const o of orders) if(activeIds.has(o.id)) o.accepted = true;
  v.tradeOrders = orders;
  v.tradeOrderMonth = wm;
  return orders;
}
function goodsOwnedTotal(goodId){
  const v = ensureV34(state);
  return (v.goods[goodId]||0) + countBag(goodId);
}
function tradeOrdersFor(locId){
  locId = locId || state.currentLoc;
  const v = ensureV34(state);
  tradeOrdersRefresh(false);
  const wm = state.worldMonths || 1;
  v.tradeAccepted = v.tradeAccepted.filter(o => wm <= o.deadlineMonth);
  const board = v.tradeOrders.filter(o => wm <= o.deadlineMonth && !o.accepted).map(o => Object.assign({}, o, {targetName:(V3.getLoc(o.targetLoc)||{}).name||o.targetLoc, goodName:(TRADE_GOODS.find(g=>g.id===o.goodId)||{}).name||o.goodId}));
  const mine = v.tradeAccepted.map(o => Object.assign({}, o, {here:o.targetLoc===locId, remainMonths:Math.max(0, o.deadlineMonth - wm), targetName:(V3.getLoc(o.targetLoc)||{}).name||o.targetLoc, goodName:(TRADE_GOODS.find(g=>g.id===o.goodId)||{}).name||o.goodId, have:goodsOwnedTotal(o.goodId)}));
  return {board, mine, here:mine.filter(o=>o.here)};
}
function acceptTradeOrder(id){
  const v = ensureV34(state);
  const wm = state.worldMonths || 1;
  tradeOrdersRefresh(false);
  if(v.tradeAccepted.some(o => o.id === id)) return {ok:false, text:'你已经接下了这份订单'};
  if(v.tradeAccepted.length >= 3) return {ok:false, text:'最多同时承接 3 份采购订单'};
  const o = v.tradeOrders.find(x => x.id === id && wm <= x.deadlineMonth);
  if(!o) return {ok:false, text:'这份订单已经撤榜或过期'};
  const copy = JSON.parse(JSON.stringify(o));
  copy.accepted = true;
  copy.acceptedMonth = wm;
  v.tradeAccepted.push(copy);
  o.accepted = true;
  saveState();
  return {ok:true, text:`已接下「${copy.flavor}」`, order:copy};
}
function deliverTradeOrder(id){
  const v = ensureV34(state);
  const idx = v.tradeAccepted.findIndex(o => o.id === id);
  if(idx < 0) return {ok:false, text:'你未接取此订单'};
  const o = v.tradeAccepted[idx];
  const wm = state.worldMonths || 1;
  if(wm > o.deadlineMonth){ v.tradeAccepted.splice(idx,1); saveState(); return {ok:false, text:'订单已逾期作废'}; }
  if(state.currentLoc !== o.targetLoc) return {ok:false, text:'需将货物送往 ' + ((V3.getLoc(o.targetLoc)||{}).name||o.targetLoc) + ' 交付'};
  const have = goodsOwnedTotal(o.goodId);
  if(have < o.count) return {ok:false, text:`货物不足：需 ${o.count} 件，当前货箱与行囊共 ${have} 件`};
  let rem = o.count;
  const fromBox = Math.min(rem, v.goods[o.goodId]||0);
  if(fromBox > 0){
    const avg = (v.goodsCost[o.goodId]||0) / Math.max(1, v.goods[o.goodId]);
    v.goods[o.goodId] -= fromBox;
    v.goodsCost[o.goodId] = Math.max(0, (v.goodsCost[o.goodId]||0) - avg*fromBox);
    if(v.goods[o.goodId] <= 0) v.goodsCost[o.goodId] = 0;
    rem -= fromBox;
  }
  if(rem > 0) removeBag(o.goodId, rem);
  earnStones(o.reward);
  const base = (TRADE_GOODS.find(g=>g.id===o.goodId)||{base:10}).base;
  v.tradeProfit = (v.tradeProfit||0) + Math.round(o.reward - o.count*base*0.9);
  v.tradeExp = (v.tradeExp||0) + 30;
  v.tradeLv = Math.max(v.tradeLv||1, Math.min(10, 1 + Math.floor(v.tradeExp/60)));
  state.karma = state.karma || {good:0};
  state.karma.good = (state.karma.good||0) + 4;
  if(/宗门|剑宗|丹鼎阁/.test(o.issuer)) state.sectMerit = (state.sectMerit||0) + 8;
  if(o.fixedOrder) v.fixedOrderDone = true;
  v.tradeAccepted.splice(idx, 1);
  spendMonths(0.5, '交付采购订单');
  saveState();
  return {ok:true, reward:o.reward, text:`订单交付完成！${o.issuer} 验收无误，赏金 ${o.reward} 灵石已入账（商道经验 +30，善缘 +4）。`};
}

/* ==================== 九、天机悬赏 ==================== */
function refreshBounties(force){
  const v = ensureV34(state);
  const wm = state.worldMonths||1;
  if(!force && v.bounties.length && wm - v.bountyMonth < 3) return v.bounties;
  const pool = [...BOUNTY_TYPES].sort(()=>Math.random()-0.5).slice(0, 3);
  v.bountyMonth = wm;
  v.bounties = pool.map((b,i)=>({
    id:'bn_' + wm + '_' + i,
    ...b,
    reward: Math.round(b.reward * (1 + Math.min(2.2, (state.realm||0)*0.35)) * (starNow(state).bounty||1)),
    minPower: 50 + b.danger * 38 + (state.realm||0) * 65
  }));
  return v.bounties;
}
function acceptBounty(id){
  const v = ensureV34(state);
  if(v.activeBounties.length >= 2){ toast('你手里已经揣着两张悬赏令了，先办完手头的事吧'); return {ok:false}; }
  const idx = v.bounties.findIndex(b=>b.id===id);
  if(idx<0) return {ok:false};
  const b = v.bounties.splice(idx,1)[0];
  b.acceptMonth = state.worldMonths||1;
  v.activeBounties.push(b);
  saveState(); toast(`已揭下悬赏「${b.t}」，去「进行中悬赏」定策执行吧！`); renderGame();
  return {ok:true};
}
function abandonBounty(id){
  const v = ensureV34(state);
  v.activeBounties = v.activeBounties.filter(b=>b.id!==id);
  saveState(); toast('你撕下了那张悬赏令，只当没接过。'); renderGame();
}
function executeBounty(id, tactic){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state);
  const idx = v.activeBounties.findIndex(b=>b.id===id);
  if(idx<0) return {ok:false};
  const b = v.activeBounties[idx];
  const st = stats(), star = starNow(state);
  let winP = st.power / Math.max(1, st.power + b.minPower);
  winP = Math.max(0.15, Math.min(0.92, winP + ((star.hunt||1) - 1)));
  let months = 1, costStones = 0, hurtPct = 0.14, label = '';
  if(tactic==='ambush'){ winP += 0.08; months = 1; hurtPct = 0.08; label = '设伏夜袭'; }
  else if(tactic==='frontal'){ winP += 0.04; months = 1.5; hurtPct = 0.22; b.reward = Math.round(b.reward*1.2); label = '正面强攻'; }
  else { costStones = 30; months = 0.5; hurtPct = 0.03; winP += 0.12; label = '重金谋略'; }
  winP = Math.max(0.1, Math.min(0.96, winP + (v.insight||0)*0.002));
  if(costStones){ if(state.stones < costStones){ toast('灵石不足以打点情报'); return {ok:false}; } state.stones -= costStones; }
  v.activeBounties.splice(idx,1);
  const win = Math.random() < winP;
  spendMonths(months, `悬赏·${b.t}`, {skipCheck:true});
  v.bountyDone++;
  state.stats.battles = (state.stats.battles||0) + 1;
  let text = '';
  if(win){
    earnStones(b.reward);
    bagAdd(b.drop, 2 + b.danger);
    state.stats.kills = (state.stats.kills||0) + 1;
    const bonusBag = {};
    bonusBag[b.drop] = 2 + b.danger;
    if(Math.random() < 0.35){ bagAdd('qiPill', 2); bonusBag.qiPill = 2; }
    const dmg = Math.round(stats().maxHp * hurtPct * 0.4);
    state.hp = Math.max(1, state.hp - dmg);
    const victoryScene = tactic==='ambush'
      ? `你借着夜色摸到目标落脚处，等到换岗那一瞬才出手。${b.t}的案子比悬赏令上写的更棘手，但对方终究没来得及合围，尘埃落定时只剩满地打翻的灯盏。`
      : tactic==='frontal'
        ? `你没有绕路，提剑从正门踏进${b.t}的是非之地。对方果然藏了后手，几轮硬碰硬下来，你以伤换势，终于把局面彻底压住。`
        : `你先把三十枚灵石撒进消息最灵通的茶楼与暗巷，几张互相矛盾的供词拼出了目标的退路。等对方察觉不对，退路早已被你先一步堵死，${b.t}就此收网。`;
    text = `${victoryScene}\n\n赏金榜前，执事把沉甸甸的钱袋拍在你掌心（灵石 +${b.reward}），另附战利品若干${dmg?`；你自己也添了点皮外伤（气血 -${dmg}）`:''}。`;
    if(b.kind==='除魔' || b.kind==='剿匪' || b.kind==='镇邪'){ state.standing = state.standing||{}; state.standing.righteous = (state.standing.righteous||0) + b.righteous; }
    if(tactic==='frontal' && b.danger>=4){ state.standing.demonic = (state.standing.demonic||0)+2; }
    sound('success');
  }else{
    const dmg = Math.round(stats().maxHp * hurtPct * 1.6);
    state.hp = Math.max(1, state.hp - dmg);
    const lost = Math.min(state.stones, Math.round(b.reward*0.15));
    state.stones -= lost;
    const extraMonths = 2;
    D.passMonths(extraMonths, '悬赏重伤养伤');
    text = `你本以为十拿九稳，没想到对方竟藏了后手！一场恶斗下来，你身上添了好几道深可见骨的口子，只得捏碎遁符狼狈逃回城中（气血 -${dmg}，丢失灵石 ${lost}）。\n\n重伤之下无法继续行动，你在床上足足躺了 ${extraMonths} 个月才缓过劲来——伤势好了，可命又短了一截。`;
    sound('hit');
  }
  D.checkV4Lifespan(false);
  addLog(`悬赏【${b.t}】：${win?'功成领赏':'失利重伤'}，历时 ${win?months:months+2} 月。`);
  saveState();
  return {ok:true, win, text, title:win?`悬赏功成 · ${b.t}`:`悬赏失利 · ${b.t}`};
}

/* ==================== 十、红尘人际与故人寿命、心愿 ==================== */
function npcRemainYears(n){
  if(!n) return 0;
  const life = n.lifespan || 120;
  return Math.max(0, Math.round((life - (n.ageMonths||0)/12)*10)/10);
}
function getWishFor(n){
  const v = ensureV34(state);
  if(v.wishesDone[n.id]) return null;
  if(n.storyKey && WISH_PRESETS[n.storyKey]) return {...WISH_PRESETS[n.storyKey], npcId:n.id};
  // 普通修士的心愿按名字稳定生成
  const opts = [
    {item:'qiPill', n:2, title:'疗伤聚气丹', text:`${n.name}近来修炼遇到了瓶颈，气血也亏空得厉害：「若你能匀我两瓶聚气散，这份情我记一辈子。」`, rewardText:`${n.name}服下药后气色大好，他感激地拉着你的手说了许久的话，还悄悄告诉你一处隐秘灵泉的位置（赠你灵石与灵草）！`, stones:65, favor:25},
    {item:'herb', n:5, title:'采药之托', text:`${n.name}的师门长辈病重，急需 5 份青灵草配药。他看你为人仗义，厚着脸皮来求你。`, rewardText:`${n.name}把药收好，郑重朝你深深作揖。第二天他提来一坛好酒与一包灵石谢你，你们由此成了过命的交情。`, stones:55, favor:25},
    {item:'stones', n:50, title:'应急盘缠', text:`${n.name}在坊市看中了一件心仪的法宝，奈何囊中羞涩，实在不好意思地向你开口借 50 枚灵石。`, rewardText:`${n.name}买下法宝后喜出望外，执意拉你去城里最好的酒楼吃酒，席间他把自己的独家修炼心得也分享给了你！`, qiPct:0.25, favor:25}
  ];
  let h = 0; for(let i=0;i<(n.name||'').length;i++) h += n.name.charCodeAt(i);
  return {...opts[h%opts.length], npcId:n.id};
}
function wishProgressText(w){
  if(!w) return '';
  if(w.item==='stones') return `花费灵石 ${w.n}（现有 ${fmt(state.stones)}）`;
  const cur = countBag(w.item), nm = MATS[w.item]?.name || PILLS[w.item]?.name || w.item;
  return `交付 ${nm} ×${w.n}（你有 ${cur}）`;
}
function canDoWish(w){
  if(!w) return false;
  return w.item==='stones' ? state.stones >= w.n : countBag(w.item) >= w.n;
}
function completeWish(npcId){
  if(!guardAlive()) return {ok:false};
  const n = (state.npcs||[]).find(x=>x.id===npcId);
  if(!n || !n.alive){ toast('斯人已不在人世'); return {ok:false}; }
  const v = ensureV34(state);
  const w = getWishFor(n);
  if(!w || !canDoWish(w)){ toast('心愿所需的物品或灵石还不够'); return {ok:false}; }
  if(w.item==='stones') state.stones -= w.n;
  else removeBag(w.item, w.n);
  v.wishesDone[n.id] = state.worldMonths||1;
  n.favor = Math.min(100, (n.favor||0) + (w.favor||25));
  n.compat = Math.min(100, (n.compat||50) + (w.compat||8));
  n.sharedExp = (n.sharedExp||0) + 10;
  let extra = '';
  if(w.stones){ earnStones(w.stones); extra += `灵石 +${w.stones}，`; }
  if(w.stonesBack){ earnStones(w.stonesBack); extra += `谢礼灵石 +${w.stonesBack}，`; }
  if(w.permaAtk){ state.permaAtk = (state.permaAtk||0) + w.permaAtk; extra += `永久攻击 +${w.permaAtk}，`; }
  if(w.alchBonus){ v.alchBonus = Math.min(30, (v.alchBonus||0) + w.alchBonus); extra += `炼丹火候心得 +${w.alchBonus}，`; }
  if(w.insight){ v.insight = Math.min(60, (v.insight||0) + w.insight); extra += `悟性 +${w.insight}，`; }
  if(w.qiPct){ const q = Math.round(qiMax()*w.qiPct); addQi(q); extra += `修为 +${fmt(q)}，`; }
  if(w.bond){ v.petBond = Math.min(200, (v.petBond||0) + w.bond); }
  if(w.righteous){ state.standing = state.standing||{}; state.standing.righteous = (state.standing.righteous||0) + w.righteous; }
  if(w.demonic){ state.standing = state.standing||{}; state.standing.demonic = (state.standing.demonic||0) + w.demonic; }
  if(w.extraBag) for(const [k,c] of Object.entries(w.extraBag)) bagAdd(k, c);
  if(w.kidRealm){ n.realmIdx = Math.min(8, (n.realmIdx||0)); n.layer = (n.layer||1) + 2; if(n.layer>9){n.layer=1;n.realmIdx++;} }
  // 为了替人办心愿，花 1 个月寿元
  spendMonths(1, `了却${n.name}心愿`);
  D.pushBookEntry(state, {type:'wish', title:`${n.name}的心愿`, choice:w.title, text:w.rewardText, summary:`为${n.name}完成心愿「${w.title}」`});
  saveState(); sound('success');
  return {ok:true, title:`心愿已了 · ${w.title}`, text:w.rewardText + `\n\n（${extra.replace(/，$/,'') || '情谊深重，无可替代'}）`};
}

function peopleAction(id, act, opt){
  if(!guardAlive()) return {ok:false};
  const n = (state.npcs||[]).find(x=>x.id===id);
  if(!n || !n.alive){ toast('故人已不在世，只能凭栏追忆了。'); return {ok:false}; }
  let text = '';
  if(act==='talk'){
    const r = V3.npcInteract(id, 'talk', {});
    text = (r && r.text) || `你与${n.name}临窗对坐，聊起了这些年的风雨。`;
    n.favor = Math.min(100, (n.favor||0) + Math.round(3*fortuneMul('favor') - 3));
    spendMonths(0.5, `与${n.name}叙话`);
  }else if(act==='giftStones'){
    if(state.stones < 20){ toast('灵石不足 20'); return {ok:false}; }
    state.stones -= 20; n.favor = Math.min(100, (n.favor||0) + 12); n.compat = Math.min(100, (n.compat||50)+3);
    text = `你备了一份 20 灵石的厚礼送到${n.name}手上，笑道：「一点心意，莫要推辞。」${n.name}推让不过收下了，眉眼间的生疏散了许多（好感 +12，契合 +3）。`;
    spendMonths(0.5, `拜访${n.name}`);
  }else if(act==='giftPill'){
    if(countBag('qiPill') < 1){ toast('没有聚气散了'); return {ok:false}; }
    removeBag('qiPill', 1); n.favor = Math.min(100, (n.favor||0) + 15); n.compat = Math.min(100, (n.compat||50)+4);
    text = `你将一瓶聚气散递给${n.name}。对方又惊又喜，连声道谢——在这资源匮乏的修真界，愿意把丹药拱手送人的人可不多（好感 +15，契合 +4）。`;
  }else if(act==='partner'){
    const r = V3.becomePartner(id);
    text = r.text;
    if(!r.ok){ toast(text); return {ok:false}; }
    try { if(window.V6Discovery) V6Discovery.discover(state,'dynasty','第一次建立足以改变人生的亲密关系'); } catch(_){}
  }else if(act==='dual'){
    if(!(state.partners||[]).includes(id)){ toast('唯有结为道侣后方可双修'); return {ok:false}; }
    const beforeAge = state.ageMonths||192, beforeWm = state.worldMonths||1;
    const r = V3.dualCultivate(id);
    text = (r && r.text) || ('你与' + n.name + '双掌相抵，真气交融，一室春温。');
    if((state.worldMonths||1) <= beforeWm && Math.abs((state.ageMonths||0) - beforeAge) < 1){
      state.ageMonths = (state.ageMonths||192) + 12;
      state.worldMonths = (state.worldMonths||1) + 1;
    }
  }else if(act==='disciple'){
    const r = V3.acceptDisciple(id);
    text = r.text;
    if(!r.ok){ toast(text); return {ok:false}; }
    try { if(window.V6Discovery) V6Discovery.discover(state,'dynasty','第一次正式收徒并承担师门责任'); } catch(_){}
  }else if(act==='teach'){
    if(!(state.disciples||[]).includes(id)){ toast('此人还不是你的弟子'); return {ok:false}; }
    const r = V3.teachDisciple(id);
    text = r.text || '';
  }else if(act==='bless'){
    if(typeof V3.eternal?.blessNpc === 'function') V3.eternal.blessNpc(id);
    else toast('尚未掌握长生赐福之法');
    return {ok:true};
  }
  D.checkV4Lifespan(false);
  saveState(); renderGame();
  return {ok:true, text, title:n.name};
}

/* ==================== 十一、命盘星象：求签与燃寿改命 ==================== */
const FORTUNES = [
  {lv:'上上签', poem:'云开月出正分明，万里乾坤眼自新。莫道前程无好路，东风吹送一帆轻。', kind:'break', bonus:0.08, mult:1.12, tip:'未来 6 个月：破境成功率 +8%，修炼效率 +12%'},
  {lv:'上上签', poem:'枯木逢春再发枝，南山春色正当时。贵人携雨来相访，笑看庭前花满篱。', kind:'cult', bonus:0, mult:1.25, tip:'未来 6 个月：修炼效率 +25%，吉星高照'},
  {lv:'中吉签', poem:'舟行江上几回风，稳把樯桅莫问东。待到潮平风浪定，轻歌一曲过桥东。', kind:'trade', bonus:0, mult:1.18, tip:'未来 6 个月：跑商行情利好，卖价提升'},
  {lv:'中吉签', poem:'炉中真火慢慢烧，金丹一粒自逍遥。休嫌时节来偏晚，大器从来成在朝。', kind:'alch', bonus:0, mult:1.15, tip:'未来 6 个月：炼丹时心平气和，火候稳健'},
  {lv:'平签', poem:'半晴半雨过溪桥，世事由来未可料。守得平常心一颗，春来自有故人到。', kind:'none', bonus:0, mult:1.03, tip:'未来 6 个月：平平顺顺，无大喜亦无大悲'},
  {lv:'下下签', poem:'夜半灯花昨夜残，行人休向险处攀。若得高人相指点，方知退步即登岸。', kind:'warn', bonus:0, mult:0.92, warn:true, tip:'未来 6 个月运势低迷：破境请备好丹药，或考虑「燃寿改命」扭转乾坤'}
];
function drawFortune(){
  if(!guardAlive()) return {ok:false};
  const star = starNow(state);
  const cost = star.id==='tianji' ? 10 : 20;
  if(state.stones < cost){ toast(`求签需 ${cost} 灵石香火钱`); return {ok:false}; }
  state.stones -= cost;
  let pool = FORTUNES;
  if(star.id==='tianji') pool = FORTUNES.slice(0, 2);
  const f = pool[Math.floor(Math.random()*pool.length)];
  const v = ensureV34(state);
  if(f.lv !== '下下签'){
    v.fortuneBuff = {name:f.lv, kind:f.kind==='none'?'all':f.kind, mult:f.mult, bonus:f.bonus||0, untilMonth:(state.worldMonths||1)+6};
  }else{
    v.fortuneBuff = {name:'厄运缠身', kind:'cult', mult:0.92, bonus:-0.05, untilMonth:(state.worldMonths||1)+6};
    state.heartDemon = Math.min(100, (state.heartDemon||0) + 5);
  }
  saveState(); sound('tap');
  return {ok:true, fortune:f};
}
function burnLifeFate(starId){
  if(!guardAlive()) return {ok:false};
  const target = STARS.find(s=>s.id===starId) || STARS.find(s=>s.id==='tiantong');
  const v = ensureV34(state);
  state.ageMonths = (state.ageMonths||192) + 24; // 燃 2 年寿元
  v.starShift = {star:target.id, untilMonth:(state.worldMonths||1)+12, fromAge:Math.floor(state.ageMonths/12)};
  v.fortuneBuff = {name:'逆天改命·大吉', kind:'all', mult:1.2, bonus:0.08, untilMonth:(state.worldMonths||1)+12};
  state.heartDemon = Math.max(0, (state.heartDemon||0) - 10);
  D.pushBookEntry(state, {type:'fate', title:'燃寿改命', choice:`以 2 年寿元换「${target.name}」照命一年`, text:`你在命盘前划破指尖，将两年阳寿滴入星盘。刹那间星轨倒转，原本黯淡的命灯轰然亮起金光——命由我不由天！`, summary:'燃寿改命，星轨倒转'});
  const died = D.checkV4Lifespan(false);
  saveState(); sound('break');
  return {ok:true, died, star:target, text: died ? `你强行逆转星盘，两年寿元的流逝成了压垮骆驼的最后一根稻草。命盘上的金光还未亮起，你的眼睛便永远地闭上了。逆天改命，终究是要付代价的。` : `你以指尖精血为引，将两年寿元献祭给漫天星斗！原本缓慢转动的命盘发出一声低鸣，强行拨向了【${target.name}】！\n\n未来一年，${target.desc}同时你还获得「逆天改命」护佑：各项行动运势大幅提升。`};
}

/* ==================== 十二、山野历练：采集、寻访、三招斗妖 ==================== */
function exploreLocal(act){
  if(!guardAlive()) return {ok:false};
  const loc = V3.getLoc(state.currentLoc) || {name:'青竹山', danger:2, terrain:'forest'};
  if(act==='gather'){
    const star = starNow(state);
    const bag = {};
    const mainDrop = loc.terrain==='mine'||loc.terrain==='mountain' ? 'ore' : loc.terrain==='desert'||loc.terrain==='volcano' ? 'blood' : 'herb';
    bag[mainDrop] = 3 + Math.floor(Math.random()*3);
    if(Math.random()<0.45) bag.blood = 2;
    if(Math.random()<0.22) bag.jade = 1;
    for(const [k,n] of Object.entries(bag)) bagAdd(k,n);
    spendMonths(1, '山野采药');
    const names = Object.entries(bag).map(([k,n])=>`${MATS[k].name}×${n}`).join('、');
    let text = `你在${loc.name}的山涧与岩壁间穿行了一月，裤脚被荆棘划破了好几道口子，背篓倒是装得满满当当：采得了 ${names}。\n\n傍晚你坐在溪边烤火，看着炊烟升起，觉得这种脚踩泥土的日子也很踏实。`;
    let extra = '';
    if(Math.random() < 0.18 * (star.hunt||1)){
      earnStones(45); addQi(qiMax()*0.15);
      extra = `\n\n【意外之喜】归途中你在塌陷的狐穴里摸到了一个旧布袋，里面竟有 45 枚灵石！溪水洗去了布袋上的泥，也让你心情大好，修为随之一畅。`;
    }
    saveState(); sound('success');
    return {ok:true, title:`山野采集 · ${loc.name}`, text:text+extra};
  }
  if(act==='visit'){
    if(state.stones < 10){ toast('进茶馆听消息需 10 灵石茶水钱'); return {ok:false}; }
    state.stones -= 10;
    spendMonths(1, '四方寻访');
    if(state.mortalDead) return {ok:true, died:true};
    const star = starNow(state);
    // 优先触发一条玩家还没解锁玩法的剧情线！让历练真正驱动剧情分岔
    const m = D.ensureMingTu(state);
    const pool = D.GENERAL_POOL.filter(id => !m.seen[id] && D.SCENES[id] && !D.SCENES[id].urgent);
    if(pool.length && Math.random() < 0.62 * (star.hunt||1)){
      const pickId = pool[Math.floor(Math.random()*pool.length)];
      m.queue.unshift(pickId);
      // 若当前并没有正在阅读的主线岔路（或已是通用短章），直接把这个因缘提到眼前
      const cur = m.active;
      const activeIsHandpicked = cur && D.SCENES[cur] && !cur.startsWith('gen_') && !m.seen[cur];
      if(!activeIsHandpicked || cur === '__general_event__'){
        m.active = pickId;
        m.queue = m.queue.filter(id => id !== pickId);
      }
      const sc = D.SCENES[pickId];
      const n = ensureLocalNpc(loc);
      n.favor = Math.min(100, (n.favor||0)+15);
      saveState();
      const readyNow = m.active === pickId;
      return {ok:true, queued:pickId, readyNow, title:'茶肆闻缘 · 新的故事在等你', text:`你在${loc.name}的茶肆要了一壶粗茶，听南来北往的客商摆龙门阵。邻桌一位佩刀汉子喝多了酒，拍着桌子说起一桩奇事——他提到的地名与人物，竟与你心里隐隐牵挂的事对上了！\n\n你多问了几句，那人把细节一五一十告诉了你。${readyNow ? `这段故事——「${sc.title}」——已经浮现在你的命途书卷上，收起此窗去抉择吧！` : `这桩因缘（「${sc.title}」）已记入你的「命途」队列，做完手头这一段故事便会遇上。`}\n\n另外，你与茶客【${n.name}】相谈甚欢，成了朋友。`};
    }
    // 主线听尽了（或排队已满），茶楼里遇到的人和意外本身就是一场新故事
    if((m.active === null || m.active === '__general_event__' || m.lastResult) && Math.random() < 0.72){
      m.active = null;
      const gen = V3.mingtuGeneralScene();
      D.materializeGeneralScene(gen);
      saveState();
      return {ok:true, readyNow:true, queuedGen:gen.id, title:'茶肆逢奇缘 · 一出戏码在眼前展开', text:`你正听着台上的说书人拍响惊堂木，邻桌忽然起了一阵争执——你顺着众人的目光望过去，一桩活生生的江湖奇遇竟就这么撞到了你眼前！\n\n新故事「${gen.title}」已落在你的「命途」书卷上，收起此窗去经历与抉择吧！`};
    }
    const n = ensureLocalNpc(loc);
    n.favor = Math.min(100, (n.favor||0)+20);
    const tips = [
      `他在茶桌上铺开一张皱巴巴的舆图，指着上面的山川走势告诉你：「这世道看着太平，实则暗流涌动。你看这条商路，明年灵石行情必涨。」`,
      `他压低声音跟你说：「前些日子后山雷云聚了三天三夜，听说有位闭死关的前辈冲破了境界，也有说是妖物出世……兄弟若去后山，千万当心。」`,
      `你们聊到各自的家乡。他说他出来修仙三十年，老娘去年就走了，坟头的草青了又黄。「早知道，就该多回去看看。」他端着酒杯，半天没再说话。`
    ];
    const t = tips[Math.floor(Math.random()*tips.length)];
    const qiG = Math.round(qiMax()*0.12); addQi(qiG);
    saveState();
    return {ok:true, title:`结识江湖客 · ${n.name}`, text:`茶烟袅袅，你与${loc.name}本地的修士【${n.name}】拼了一桌。\n\n${t}\n\n临别时他拱手道：「出门在外多个朋友多条路，以后有难处报我的名字！」（${n.name}好感 +20，听君一席话胜读十年书，修为 +${fmt(qiG)}）`};
  }
  if(act==='hunt') return startHuntFight();
}

function ensureLocalNpc(loc){
  state.npcs = state.npcs || [];
  let n = state.npcs.find(x=>x.metHere === loc.id && x.alive && x.favor < 60);
  if(n) return n;
  const fam = ['沈','顾','陆','苏','叶','楚','秦','燕','霍','柳'], giv = ['孤鸿','望北','青萝','疏雨','惊澜','拾遗','长风','砚秋','听雪','照野'];
  const realms = Math.max(0, Math.min(5, Math.floor((loc.danger||2)/2) + (Math.random()<0.3?1:0)));
  n = {
    id: 'npc_loc_' + loc.id + '_' + Math.floor(Math.random()*1e6),
    name: fam[Math.floor(Math.random()*fam.length)] + giv[Math.floor(Math.random()*giv.length)],
    gender: Math.random()<0.5?'男':'女', personality: ['豪爽','淡泊','重义','诙谐'][Math.floor(Math.random()*4)],
    likes:['灵草','灵石'], faction:'wanderer', location:loc.id,
    realmIdx: realms, layer: 1+Math.floor(Math.random()*6), ageMonths:(22+Math.floor(Math.random()*20))*12, lifespan: 200,
    favor: 18, compat: 55, alive:true, status:'活跃', bio:[`在${loc.name}相识的江湖朋友。`], memories:[], metHere:loc.id, mortal:true
  };
  state.npcs.push(n);
  return n;
}

const ENEMY_POOL = {
  forest:['青竹山魈','碧鳞蟒妖','噬灵妖藤'], mountain:['玄岩山魈','铁背苍狼','断魂剑客'],
  mine:['玄铁傀儡','矿洞尸虫王','守矿邪修'], desert:['赤沙毒蝎王','黄沙刀客','赤火蜥'], volcano:['熔岩火鸦','赤炎兽王'],
  miasma:['瘴气妖蟾','腐骨鬼修'], sea:['玄水夜叉','吞舟海兽'], snow:['冰原雪狼王','寒髓冰魅'], plain:['黑风马贼头目','流窜魔修']
};
function startHuntFight(forcePower, opts){
  if(!guardAlive()) return {ok:false};
  opts = opts || {};
  const loc = V3.getLoc(state.currentLoc) || {name:'山野', danger:2, terrain:'forest'};
  const names = Array.isArray(loc.enemies) && loc.enemies.length ? loc.enemies : (ENEMY_POOL[loc.terrain] || ENEMY_POOL.forest);
  const name = opts.enemyName || names[Math.floor(Math.random()*names.length)];
  const st = stats();
  const pm = (opts.powerMul || 1);
  const enemyHp = Math.round(st.maxHp * (1.15 + (loc.danger||2)*0.06) * pm);
  const f = {
    name, maxHp:enemyHp, hp:enemyHp,
    atk: Math.round(st.atk * (0.85 + (loc.danger||2)*0.04) * Math.sqrt(pm)),
    def: Math.round(st.def * 0.5),
    turn:1, charging:false, shield:0, log:[`你在${loc.name}的荒径上撞见了【${name}】！它低吼着拦住了去路。`],
    over:null, locName:loc.name, drainLife:opts.drainLife||0, rewardMul:opts.rewardMul||1, boss:!!opts.boss, essencePool:opts.essencePool||null, curseChance:opts.curseChance||0
  };
  if(opts.banner) f.log.push(opts.banner);
  window.__v4Fight = f;
  if(!opts.silent) renderHuntModal();
  return {ok:true, fight:f};
}
function renderHuntModal(){
  const f = window.__v4Fight;
  if(!f) return;
  const st = stats();
  const artBtns = (state.mortalV4 && v5ArtsList().length) ? '<button class="v4-heat-btn" data-v4act="huntMove" data-move="art" style="border-color:#d7b46a;background:linear-gradient(135deg,#fff9ea,#f8edd2)"><span class="v4-glyph-mini" style="color:#8f5b12">术</span><span style="flex:1;text-align:left"><b>骨文宝术 · ' + esc(v5ArtsList()[0].short || v5ArtsList()[0].name) + '</b><small>催动原始宝术轰杀（耗灵力 ' + Math.round(st.maxMp*0.2) + ' · 大额真伤兼破甲）</small></span></button>' : '';
  const pPct = Math.max(0, Math.round(state.hp/st.maxHp*100)), ePct = Math.max(0, Math.round(f.hp/f.maxHp*100));
  const w54b = window.V54World;
  const scoutInfo = w54b && (f.scouted || (state.v54 && state.v54.scout && state.v54.scout[f.name]));
  const scoutHtml54 = scoutInfo ? '<div class="v54-scout"><b>战前侦查 · ' + esc(scoutInfo.enemy) + '</b><div>抗性：畏' + esc(scoutInfo.resist) + '系 · ' + esc(scoutInfo.window) + '</div><div>掉落线索：' + esc(scoutInfo.drop) + '</div></div>' : '';
  const w54Combat = w54b ? '<div class="v54-combat-actions">' + scoutHtml54 +
    '<button class="v54-sm" data-v54="scoutNow">战前侦查（0.5 月）</button>' +
    ((w54b.activeCompanions(state)||[]).length ? '<button class="v54-sm primary" data-v54="huntMove" data-move="companion">同行合击</button>' : '') +
    (f.over ? '' : '<button class="v54-sm warn" data-v54="retreatNow">收手 / 撤身</button>') + '</div>' : '';
  openModal(`<div class="modal-head"><h2>山野遭遇 · ${esc(f.name)}</h2>${f.over?'<button class="icon-btn" data-close="1">✕</button>':''}</div>
    <div class="modal-body">
      <div class="v4-fight-bars">
        <div><div class="v4-fight-lbl"><span>${esc(state.name)}（第 ${state.realm*9+state.layer} 周天）</span><b>${Math.ceil(state.hp)}/${st.maxHp}</b></div><div class="v4-bar"><i style="width:${pPct}%;background:#3e7d63"></i></div></div>
        <div style="margin-top:10px"><div class="v4-fight-lbl"><span>${esc(f.name)} ${f.charging?'<em class="v4-warn-red">（蓄势猛击中！下回合爆发！）</em>':''}</span><b>${Math.max(0,Math.ceil(f.hp))}/${f.maxHp}</b></div><div class="v4-bar"><i style="width:${ePct}%;background:#b03a2c"></i></div></div>
      </div>
      <div class="v4-fight-log">${f.log.slice(-5).map(l=>`<div>${esc(l)}</div>`).join('')}</div>
      ${w54Combat}
      ${f.over ? `<button class="btn primary block" data-close="1" style="margin-top:12px">${f.over==='win'?'打扫战场，收下战利品':'带伤回城，好生休养'}</button>` :
        `<div class="v4-stack" style="margin-top:12px">
          <button class="v4-heat-btn" data-v4act="huntMove" data-move="strike"><span class="v4-glyph-mini">剑</span><span style="flex:1;text-align:left"><b>御剑猛攻</b><small>全力攻伐 · 造成高额伤害（耗灵力 10）</small></span></button>
          <button class="v4-heat-btn" data-v4act="huntMove" data-move="shield"><span class="v4-glyph-mini">盾</span><span style="flex:1;text-align:left"><b>灵盾守御</b><small>本回合受伤 -65% 并回灵 · 专克敌方蓄势重击</small></span></button>
          <button class="v4-heat-btn" data-v4act="huntMove" data-move="dodge"><span class="v4-glyph-mini">风</span><span style="flex:1;text-align:left"><b>身法游斗</b><small>55% 概率闪避攻击 · 借机反击并回复 8% 气血</small></span></button>
          ${artBtns}
          ${countBag('healPill')>0?`<button class="btn soft block" data-v4act="huntMove" data-move="heal">服回春丹（余 ${countBag('healPill')} · 恢复 45% 气血，不耽误出剑一半）</button>`:''}
        </div>`}
    </div>`, true);
}
function huntMove(move){
  const f = window.__v4Fight;
  if(!f || f.over) return {ok:false};
  const st = stats();
  const star = starNow(state);
  const T = window.V5Talents;
  const huntMul = (T ? T.mult(state, 'huntDmg') : 1) * (f.v54DmgMul || 1);
  const takenMul = (T ? T.mult(state, 'dmgTaken') : 1) * (f.v54GuardMul || 1);
  let dodgeBonus = T ? T.val(state, 'dodgeBonus') : 0;
  let acted = true, counterMult = 0;
  if(move==='heal'){
    if(countBag('healPill')<1){ toast('没有回春丹'); return {ok:false}; }
    removeBag('healPill',1);
    const h = Math.round(st.maxHp*0.45); state.hp = Math.min(st.maxHp, state.hp+h);
    f.log.push(`你服下一枚回春丹，暖流化开，气血恢复 ${h}。`);
    counterMult = 0.5;
  }else if(move==='art'){
    const arts = v5ArtsList();
    if(!arts.length){ toast('尚未参悟骨文宝术，去大荒剧情或骨文宝术面板结缘吧'); return {ok:false}; }
    const art = arts[0];
    const cost = Math.round(st.maxMp*0.2);
    if(state.mp < cost){ toast('灵力不足，先灵盾守御回灵或服养元丹！'); return {ok:false}; }
    state.mp -= cost;
    const lvMul = 1 + Math.min(8, art.lv||1)*0.12;
    let dmg = Math.max(10, Math.round((st.atk * 2.1 * lvMul + (art.power||0)*2.4) * huntMul * (0.92+Math.random()*0.18)));
    const pierce = (art.pierce||0.4);
    dmg = Math.max(1, Math.round(dmg - f.def*(1-pierce)));
    const crit = Math.random() < (st.crit||0.1) + 0.08 + (T?T.val(state,'critBonus'):0);
    if(crit) dmg = Math.round(dmg*1.6);
    f.hp -= dmg;
    const lifesteal = (art.lifesteal||0) + (T?T.val(state,'lifesteal'):0);
    if(lifesteal > 0){
      const heal = Math.round(dmg*lifesteal);
      state.hp = Math.min(st.maxHp, state.hp + heal);
      f.log.push(`【宝术 · ${art.name}】符文凭空燃烧，太古凶兽虚影扑杀而下！造成 ${dmg} 点伤害${crit?'（暴击）':''}，吞噬生机回复气血 ${heal}！`);
    } else {
      f.log.push(`【宝术 · ${art.name}】符文冲天而起，上古异象镇压四方！对${f.name}造成 ${dmg} 点恐怖伤害${crit?'（符文暴击）':''}！`);
    }
    if(!f.essenceUsed && Math.random() < 0.18 + (T?T.val(state,'insightLuck'):0)){
      f.essenceUsed = true;
      const v5 = ensureV34(state); v5.essence = (v5.essence||0) + 1;
      f.log.push(`你在搏杀间窥见 ${art.name} 的一缕原始骨文，宝术造诣 +1（宝术精元 +1，可在宝术面板升级）！`);
    }
    sound('hit');
  }else if(move==='strike'){
    const mpUse = Math.min(state.mp, Math.round(st.maxMp*0.08));
    state.mp -= mpUse;
    const crit = Math.random() < (st.crit||0.1) + (T?T.val(state,'critBonus'):0);
    let dmg = Math.max(4, Math.round(st.atk * (1.15 + mpUse/Math.max(1,st.maxMp)) * (0.9+Math.random()*0.2) * (star.hunt||1) * huntMul - f.def*0.35));
    if(crit){ dmg = Math.round(dmg*1.65); }
    f.hp -= dmg;
    f.log.push(`${crit?'剑光暴涨，正中妖物要害！':'你剑指一点，寒光直取对方咽喉！'}对${f.name}造成 ${dmg} 点伤害。`);
    sound('hit');
  }else if(move==='shield'){
    f.shield = 0.65;
    const mpBack = Math.round(st.maxMp*0.2); state.mp = Math.min(st.maxMp, state.mp+mpBack);
    f.log.push(`你掐诀祭起护体灵盾，土黄色的光幕将周身护住（灵力 +${mpBack}）。`);
    counterMult = 0.35;
  }else if(move==='dodge'){
    f.shield = Math.random() < (0.55 + dodgeBonus) ? 0.95 : 0.2;
    f.log.push(f.shield > 0.5 ? '你脚踏七星罡步，身形如风般缥缈不定——对方怕是很难摸到你了！' : '你试图游斗拉开距离，但对方封死了侧翼！');
    const h = Math.round(st.maxHp*0.08); state.hp = Math.min(st.maxHp, state.hp+h);
    counterMult = 0.65;
  }
  if(counterMult > 0){
    const cd = Math.max(3, Math.round(st.atk*counterMult*(0.85+Math.random()*0.3) - f.def*0.25));
    f.hp -= cd;
    f.log.push(`你借势递出一剑，追加造成 ${cd} 点伤害。`);
  }
  if(f.hp <= 0){
    f.hp = 0; f.over = 'win';
    const rm = f.rewardMul || 1;
    const stones = Math.round((35 + (f.maxHp/8|0) + (state.realm*15)) * rm), drop = 'core';
    earnStones(stones); bagAdd('core', 2); bagAdd('ore', 2);
    const qGain = Math.round(qiMax()*0.2); addQi(qGain);
    const vv = ensureV34(state); vv.huntWins++;
    if(f.boss){ vv.bossKills = (vv.bossKills||0)+1; bagAdd('jade', 2); state.permaHp = (state.permaHp||0) + 12; f.log.push(`斩杀太古强敌，夺其本源精血：气血上限永久 +12、紫晶髓 ×2！`); }
    if(f.essencePool){ const essGain = Math.max(1, Math.round(f.essencePool)); vv.essence = (vv.essence||0) + essGain; f.log.push(`你在凶兽残骸中窥见原始骨文，宝术精元 +${essGain}！`); }
    if(f.curseChance && Math.random() < f.curseChance * (1 - (T ? T.curseResist(state) : 0))){
      const cm = 6 + Math.floor(Math.random()*7);
      state.curseLifeMonths = (state.curseLifeMonths||0) + cm;
      vv.curse = vv.curse || {months:0, stall:0.2};
      vv.curse.months = (vv.curse.months||0) + cm/12;
      vv.curse.stall = Math.min(0.55, (vv.curse.stall||0.2) + 0.06);
      f.log.push(`【岁月诅咒】禁区灰雾趁你力竭侵入经脉：寿元上限 -${cm} 个月，修炼速度受损（可在「禁区探秘」净化）！`);
    }
    if(T){ const tMsg = T.onHuntWin(state, f, vv); if(tMsg) f.log.push(tMsg); }
    state.stats.kills = (state.stats.kills||0) + 1;
    f.log.push(`【战斗胜利】${f.name}轰然倒地化作一团黑气散去！你获得灵石 ${stones}、妖丹×2、玄铁×2，实战磨砺令修为 +${fmt(qGain)}。`);
    sound('success');
    // 战斗尘埃落定，耗费 1 个月历练光阴
    if(!spendMonths(1, '山野斗妖')) f.log.push('历尽生死归来，你却感到寿元已走到了尽头……');
    saveState(); renderHuntModal(); renderHeader();
    return {ok:true, over:'win'};
  }
  // 敌方回合
  if(f.charging){
    let raw = f.atk * 1.85 * (0.9+Math.random()*0.2);
    const dmg = Math.max(2, Math.round(raw * (1 - (f.shield||0)) * takenMul));
    state.hp -= dmg;
    f.log.push(`【重击爆发】${f.name}积蓄已久的杀招狠狠砸落！你受到 ${dmg} 点伤害${f.shield>0.5?'（护体灵盾挡下了大半威能！）':''}！`);
    f.charging = false;
  }else{
    let raw = f.atk * (0.85+Math.random()*0.3);
    const dmg = Math.max(2, Math.round(raw * (1 - (f.shield||0)) * takenMul));
    state.hp -= dmg;
    f.log.push(`${f.name}猛扑过来，利爪带起腥风，你受到 ${dmg} 点伤害。`);
    f.charging = Math.random() < 0.34;
    if(f.charging) f.log.push(`${f.name}突然收势后退，周身妖气疯狂向内压缩——它下一击要拼命了！（建议下回合用灵盾守御！）`);
  }
  f.shield = 0; f.turn++;
  if(f.drainLife && !f.over){
    state.ageMonths = (state.ageMonths||192) + f.drainLife;
    f.log.push(`【禁区诡异】四周灰雾无声吞噬你的寿元（额外折寿 ${(f.drainLife/12).toFixed(1)} 年）！`);
  }
  if(T && state.hp < st.maxHp * 0.25){
    const saved = T.tryLifeSave(state, vvRef(), `与【${f.name}】死战`);
    if(saved){ state.hp = Math.max(state.hp, Math.round(st.maxHp*0.35)); f.log.push('【天赋护命】' + saved); }
  }
  sound('hit');
  if(state.hp <= 0){
    if(T){
      const saved = T.tryLifeSave(state, vvRef(), `与【${f.name}】死战`);
      if(saved){ state.hp = Math.max(state.hp, Math.round(st.maxHp*0.4)); f.log.push('【浴火涅槃】' + saved); renderHuntModal(); renderHeader(); return {ok:true, savedByTalent:true}; }
    }
    state.hp = 1;
    f.over = 'lose';
    const lost = Math.min(state.stones, Math.max(10, Math.round(state.stones*0.1)));
    state.stones -= lost;
    f.log.push(`【重伤败退】你不慎被${f.name}重创，拼尽最后一丝力气捏碎遁符逃回城里，遗失灵石 ${lost}。重伤之躯又需耗时静养……`);
    spendMonths(2, '重伤养伤');
    saveState(); renderHeader();
  }
  renderHuntModal();
  return {ok:true, over:f.over};
}
function vvRef(){ return ensureV34(state); }
function v5ArtsList(){
  const v = ensureV34(state);
  return Array.isArray(v.arts) ? v.arts.slice().sort((a,b)=>((b.star||1)*10+(b.lv||1))-((a.star||1)*10+(a.lv||1))) : [];
}
const ART_BOOK_V5 = [
  {id:'kunpeng', name:'鲲鹏极速法', short:'鲲鹏法', star:5, desc:'太古十凶鲲鹏遗术，观想鲲化鹏、扶摇九万里。速度冠绝八域，斗妖与闪避大幅增强。', power:26, pierce:0.45, bonus:'闪避率 +12%'},
  {id:'leidi', name:'雷帝天劫宝术', short:'雷帝诀', star:5, desc:'掌五雷天心正法，召唤上古雷劫洗礼己身，攻伐无双。', power:38, pierce:0.55, bonus:'暴击与破甲极强'},
  {id:'zhenlong', name:'真龙镇世宝术', short:'真龙印', star:5, desc:'真龙之骨上的原始符文，一印既出，万兽臣服，附带龙血反哺生机。', power:32, pierce:0.42, lifesteal:0.2, bonus:'20% 伤害转化为气血'},
  {id:'zhuque', name:'朱雀焚天涅槃术', short:'朱雀炎', star:4, desc:'烈焰焚尽八荒，更能以真火淬炼体内杂质。', power:30, pierce:0.4, bonus:'克制阴邪诡异'},
  {id:'qilin', name:'麒麟踏天步', short:'麒麟踏', star:4, desc:'祥瑞古兽步法与拳印合一，厚重磅礴，守中带攻。', power:24, pierce:0.38, bonus:'气血厚、续航稳'},
  {id:'yuanshi', name:'狻猊金刚宝术', short:'狻猊吼', star:3, desc:'大荒常见的太古遗种宝术，最宜新手参悟骨文根基。', power:18, pierce:0.32, bonus:'基础扎实'},
  {id:'bifang', name:'毕方赤炎符', short:'毕方炎', star:3, desc:'独脚神鸟骨文，火性精纯，炼丹与火系杀伐两相宜。', power:20, pierce:0.35, bonus:'炼丹火候微增'},
  {id:'tianjiao', name:'梼杌凶煞诀', short:'梼杌煞', star:4, desc:'四凶之一梼杌凶性符文，愈战愈狂，煞气蚀骨。', power:33, pierce:0.44, lifesteal:0.12, bonus:'嗜血凶煞'}
];
function learnArt(artId, via){
  const v = ensureV34(state);
  v.arts = Array.isArray(v.arts) ? v.arts : [];
  const def = ART_BOOK_V5.find(a=>a.id===artId) || ART_BOOK_V5[0];
  const exist = v.arts.find(a=>a.id===def.id);
  if(exist){ exist.lv = (exist.lv||1)+1; v.essence = (v.essence||0) + 1; return {ok:true, levelUp:true, name:def.name, lv:exist.lv}; }
  v.arts.push({id:def.id, name:def.name, short:def.short, star:def.star, power:def.power, pierce:def.pierce, lifesteal:def.lifesteal||0, lv:1, via:via||'剧情参悟'});
  if(def.star>=5) state.permaAtk = (state.permaAtk||0) + 18;
  else state.permaAtk = (state.permaAtk||0) + 10;
  return {ok:true, newArt:true, name:def.name, def};
}
function upgradeArt(artId){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state), art = (v.arts||[]).find(a=>a.id===artId);
  if(!art) return {ok:false};
  const costEss = Math.max(1, Math.floor((art.lv||1)*1.2));
  const costStone = 60 * (art.lv||1);
  if((v.essence||0) < costEss || state.stones < costStone){ toast(`需宝术精元 ${costEss}、灵石 ${costStone}（斗妖与禁区探秘可得精元）`); return {ok:false}; }
  v.essence -= costEss; state.stones -= costStone;
  art.lv = (art.lv||1) + 1; art.power = Math.round((art.power||18)*1.14 + 3);
  state.permaAtk = (state.permaAtk||0) + 8;
  spendMonths(1, '参悟骨文宝术');
  saveState();
  return {ok:true, text:`你盘坐在骨文拓片前整整一个月，反复以真元临摹「${art.name}」的每一笔走势。月中忽然灵光乍现，骨文在你掌心亮起太古凶兽虚影，宝术提升至 Lv.${art.lv}（威力 ${art.power}、永久攻击 +8）！`, title:'骨文宝术进阶'};
}

/* ==================== 十三、画符炼器、百业身份、宗门、雅居、名望（v4 原生深化） ==================== */
function craftV4(kind, mode){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state);
  if(kind==='talismanHeart'){
    if(countBag('ore')<1 || state.stones<10){ toast('画镇心符需玄铁 1 份（作符板）与 10 灵石朱砂钱'); return {ok:false}; }
    removeBag('ore',1); state.stones -= 10;
    const ok = Math.random() < (mode==='bold'?0.62:0.88) + (v.craftSkill||1)*0.02;
    spendMonths(1, '绘制镇心符');
    if(ok){ v.talismans.heart++; v.craftCount++; textMsg('你屏息凝神，笔尖蘸满朱砂，一笔到底没有丝毫颤抖——成符了！符纸上隐约有青光流转（镇心符 +1：破境或心魔来袭时自动护住道心）。'); }
    else textMsg('最后一笔灵气接错了岔，符纸「嗤」地自燃起来，烧成了灰烬。画符如修心，急不得（材料损耗）。');
  }else if(kind==='talismanQi'){
    if(countBag('herb')<2 || state.stones<15){ toast('画聚灵符需青灵草 2 份（捣汁调墨）与 15 灵石'); return {ok:false}; }
    removeBag('herb',2); state.stones -= 15;
    const ok = Math.random() < 0.85;
    spendMonths(1, '绘制聚灵符');
    if(ok){ v.talismans.qi = Math.min(3, (v.talismans.qi||0) + 1); textMsg('符成之时，四周天地灵气竟主动向你的小屋汇聚过来！（聚灵符 +1：每张修炼效率 +10%，上限 +30%，当前 ' + v.talismans.qi + ' 张）'); }
    else textMsg('灵气汇聚太猛，符纸承受不住裂成了两半。再试一次吧。');
  }else if(kind==='temper'){
    if(countBag('ore')<4){ toast('淬炼法器需玄铁 4 份（现只有 '+countBag('ore')+'）'); return {ok:false}; }
    removeBag('ore',4);
    spendMonths(1, '锤锻兵刃');
    const bonus = mode==='bold'? Math.round(14 + Math.random()*10) : 9;
    state.permaAtk = (state.permaAtk||0) + bonus;
    textMsg(`炉火映红了你的脸，你一锤接一锤砸在烧红的铁胚上，火星四溅。一个月的苦功后，你敲去剑脊上的最后一粒铁屑，随手一挥，剑风啸叫（永久攻击 +${bonus}，当前累计额外攻击 +${state.permaAtk}）！`);
  }
  saveState(); sound('success');
  return {ok:true, text: textMsgBuf, title:'匠艺手作'};
}
let textMsgBuf = '';
function textMsg(t){ textMsgBuf = t; }

const JOBS_V4 = [
  {id:'doctor', name:'游方郎中', icon:'医', pay:28, desc:'悬壶济世 · 行医时可积攒善缘，有机会邂逅隐世药王传授延寿方', req:'一颗悲悯之心'},
  {id:'scholar', name:'书院先生', icon:'书', pay:24, desc:'教书传道 · 静心明理，执业时心魔消减、悟性提升极快', req:'识文断字'},
  {id:'escort', name:'镖局镖师', icon:'镖', pay:38, desc:'刀口舔血 · 进项丰厚，战力随押镖增长，偶有受伤风险', req:'一身胆气'},
  {id:'keeper', name:'酒肆掌柜', icon:'酒', pay:32, desc:'迎来送往 · 灵石稳定入账，最易听到江湖秘闻与美人恩', req:'八面玲珑'},
  {id:'hermitJob', name:'闲云墨客', icon:'墨', pay:14, desc:'卖字鬻画 · 不问俗事，道心澄澈，所得灵石虽少却逍遥自在', req:'清风明月'}
];
function chooseJob(jobId){
  if(!guardAlive()) return {ok:false};
  const j = JOBS_V4.find(x=>x.id===jobId);
  if(!j) return {ok:false};
  const v = ensureV34(state);
  v.job = j.id; v.jobMonths = 0; v.jobRank = 1;
  state.identityHistory = state.identityHistory||[];
  state.identityHistory.unshift({month:state.worldMonths||1, date:V3.worldDateLabel(state.worldMonths||1), text:`你决定在江湖上以「${j.name}」的身份谋生行走`, level:1});
  saveState(); sound('tap');
  toast(`你已接下「${j.name}」的行当，点击「执业经营」赚取收入与阅历`);
  renderGame();
  return {ok:true};
}
function workJob(months){
  if(!guardAlive()) return {ok:false};
  const v = ensureV34(state), j = JOBS_V4.find(x=>x.id===v.job);
  if(!j){ toast('先选择一门行当'); return {ok:false}; }
  months = months || 3;
  let earned = j.pay * months * (1 + (v.jobRank-1)*0.15);
  let extraText = '';
  spendMonths(months, `执业·${j.name}`, {skipCheck:true});
  if(state.mortalDead){ D.checkV4Lifespan(false); return {ok:true, died:true}; }
  v.jobMonths = (v.jobMonths||0) + months;
  v.jobRank = Math.min(10, 1 + Math.floor(v.jobMonths/12));
  if(j.id==='doctor'){
    state.karma = state.karma||{good:0}; state.karma.good = (state.karma.good||0) + months*2;
    if(Math.random() < 0.55 && !D.isUnlocked('exploreSecret')){
      unlockByWork('exploreSecret', '行医途中救下隐居的药王谷前辈，获赠《延寿古方残卷》');
      extraText = '\n\n【大机缘】你在行医途中救治了一位咳血垂死的邋遢老人。他醒来后盯着你看了半晌，从怀里摸出一卷泛黄的手抄书塞给你：「娃娃，老夫是药王谷最后一任谷主。看在你心善的份上，这卷延寿秘方……传你了！」（解锁「延寿秘录」！）';
    }
  }else if(j.id==='scholar'){
    v.insight = Math.min(60, (v.insight||0) + months*2);
    state.heartDemon = Math.max(0, (state.heartDemon||0) - months*2);
    extraText = `\n\n教书匠的日子平淡却养心，你教孩子们念「人之初」，自己的心也跟着静下来（悟性 +${months*2}）。`;
  }else if(j.id==='escort'){
    state.permaAtk = (state.permaAtk||0) + months*3;
    if(Math.random()<0.3){ const d=Math.round(stats().maxHp*0.15); state.hp=Math.max(1,state.hp-d); extraText=`\n\n途中遇上一伙劫道的山匪，你拼死护住镖车，胳膊挨了一刀（气血 -${d}，但实战经验令攻击 +${months*3}）。`; }
    else extraText=`\n\n这几趟镖走得有惊无险，你的刀法和名气一起在道上传开了（永久攻击 +${months*3}）。`;
  }else if(j.id==='keeper'){
    earned = Math.round(earned*1.1);
    const r = V3.generateRumor ? V3.generateRumor(state, {source:'酒肆听来'}) : null;
    if(r) extraText = `\n\n酒酣耳热时，一位过路剑客趴在柜台上跟你透露了一则消息：「${r.title}」。`;
  }else if(j.id==='hermitJob'){
    v.insight = Math.min(60, (v.insight||0) + months);
    state.heartDemon = Math.max(0, (state.heartDemon||0) - months*3);
    state.lifespanBonusYears = (state.lifespanBonusYears||0) + (Math.random()<0.4?1:0);
    extraText = '\n\n你在山水间写字作画，心境与天地相合。自在逍遥之人，连老天爷都舍不得催他上路（心魔大减，偶有寿元增长）。';
  }
  const st = stats(); state.hp = Math.min(st.maxHp, state.hp + Math.round(st.maxHp*0.3));
  earnStones(earned);
  D.checkV4Lifespan(false);
  saveState();
  return {ok:true, title:`执业三月 · ${j.name}`, text:`你在「${j.name}」的行当上兢兢业业做了 ${months} 个月。凭着手艺和信誉，你的名号在这一带渐渐叫响了（职级提升至 Lv.${v.jobRank}）。\n\n扣除食宿与成本，净赚得灵石 +${earned}。代价是你这 ${months} 个月没有用来闭关苦修——修行与谋生，终究是在拿寿元做取舍。${extraText}`};
}
function unlockByWork(id, via){
  return D.unlockFeature(id, via);
}

const SECT_TASKS = [
  {id:'chore', name:'洒扫山门 · 外门杂务', months:1, desc:'安稳差事 · 赚贡献与月俸，无风险', merit:20, stones:45, qi:0.08},
  {id:'lecture', name:'讲经堂听长老讲道', months:1, desc:'修行圣地 · 修为与悟性双收', merit:8, stones:0, qi:0.22, insight:3},
  {id:'tower', name:'镇守镇魔塔第七层', months:2, desc:'凶险任务 · 大量贡献与妖丹，但有受伤风险', merit:65, stones:90, qi:0.3, risk:true}
];
function sectTask(taskId){
  if(!guardAlive()) return {ok:false};
  const t = SECT_TASKS.find(x=>x.id===taskId);
  if(!t) return {ok:false};
  if(!state.sect || state.sect==='wanderer'){
    toast('你尚未拜入宗门，先「拜师入山」吧'); return {ok:false};
  }
  spendMonths(t.months, '宗门差事', {skipCheck:true});
  if(state.mortalDead){ D.checkV4Lifespan(false); return {ok:true, died:true}; }
  state.sectMerit = (state.sectMerit||0) + t.merit;
  if(t.stones) earnStones(t.stones);
  if(t.qi) addQi(qiMax()*t.qi);
  if(t.insight) ensureV34(state).insight += t.insight;
  let text = `你完成了宗门派下的【${t.name}】，历时 ${t.months} 个月。执事堂长老在你的玉牌上记下了 ${t.merit} 点贡献${t.stones?`，并赏了你 ${t.stones} 枚灵石`:''}。`;
  if(t.risk && Math.random()<0.4){
    const d = Math.round(stats().maxHp*0.2); state.hp = Math.max(1, state.hp-d);
    bagAdd('core', 2);
    text += `\n\n塔中镇压的千年怨灵突然暴动，你拼死才没让它冲出塔门，胸口被阴风扫中（气血 -${d}），但也趁机剖出了两枚阴煞妖丹（妖丹 +2）！`;
  }else{
    text += '\n\n山门里的银杏叶落了一地，日常琐碎中，你的心境也沉稳了几分。';
  }
  saveState(); sound('success');
  return {ok:true, title:`宗门事务 · ${t.name}`, text};
}
function joinSectV4(sectId){
  if(!guardAlive()) return {ok:false};
  if(state.sect && state.sect!=='wanderer'){ toast('你已经是有宗门的人了'); return {ok:false}; }
  state.sect = sectId || 'sword';
  state.flags = state.flags||{}; state.flags.sectJoined = true;
  state.sectMerit = (state.sectMerit||0) + 30;
  const names = {sword:'青冥剑宗', alchemy:'丹霞丹鼎阁', demon:'幽冥魔宫'};
  const nm = names[state.sect] || '云岚宗';
  try { if(window.V6Discovery) V6Discovery.discover(state,'sect','正式拜入' + nm); } catch(_){}
  spendMonths(3, '山门考核拜入宗门');
  const text = `你背着简单的行囊来到【${nm}】山下。测灵碑前人头攒动，天骄辈出，你在人群中并不起眼。\n\n三轮考核下来，你凭着一股不服输的韧劲和扎实的根基，最终被一位执事长老点中收入门下！递给你弟子玉牌时，长老只说了一句话：「入了此门，生死修行各凭本事。」（宗门贡献 +30，历时 3 月）`;
  saveState(); sound('success');
  return {ok:true, title:`拜入 ${nm}`, text};
}
function sectExchange(what){
  const cost = what==='pill' ? 40 : what==='tech' ? 90 : 25;
  if((state.sectMerit||0) < cost){ toast(`宗门贡献不足（需 ${cost} 点，现有 ${state.sectMerit||0}）`); return {ok:false}; }
  state.sectMerit -= cost;
  if(what==='pill') bagAdd('foundationPill', 1);
  else if(what==='tech'){ if(!state.techniques.includes('taixu')) state.techniques.push('taixu'); equipTech && equipTech('taixu'); }
  else earnStones(70);
  saveState(); renderGame();
  toast(what==='pill'?'兑换破境丹 ×1':what==='tech'?'兑换并主修《太虚御剑典》':'兑换灵石 70');
  return {ok:true};
}

const HOMES_V4 = [
  {id:'cottage', name:'临溪青瓦小筑', price:260, qiBonus:0.08, calm:6, desc:'门前一弯溪水，屋后半亩竹林。虽不大，却有家的温度。'},
  {id:'bamboo', name:'半山听雨竹楼', price:680, qiBonus:0.16, calm:12, desc:'推窗便是云海松涛，灵气比山下浓郁得多，最适合闭关静修。'},
  {id:'court', name:'金陵暮春庭院', price:1800, qiBonus:0.25, calm:20, desc:'三进三出的雅致庭院，假山池沼、曲径通幽。住在其中，连岁月都变得温柔了。'}
];
function buyHomeV4(homeId){
  if(!guardAlive()) return {ok:false};
  const h = HOMES_V4.find(x=>x.id===homeId);
  if(!h) return {ok:false};
  if(state.homeOwned && state.homeOwned.id === h.id){ toast('这就是你现在住的家'); return {ok:false}; }
  if(state.stones < h.price){ toast(`置办宅院需 ${h.price} 灵石`); return {ok:false}; }
  state.stones -= h.price; state.homeOwned = {...h}; state.flags = state.flags||{}; state.flags.hasAbode = true;
  spendMonths(1, '修缮家园');
  saveState(); sound('success');
  const text = `签下房契的那天，阳光正好。你站在【${h.name}】的院子里，看工人把崭新的门匾挂上去，心里涌起一种从未有过的踏实。\n\n从山野逃命到门派寄居，你在这人世间漂泊了这么久，终于有了一方真正属于自己的屋檐。今后在此修行可享「灵气汇聚 +${Math.round(h.qiBonus*100)}%」的加成。`;
  return {ok:true, title:'乔迁之喜', text};
}
function homeRelax(inviteId){
  if(!guardAlive()) return {ok:false};
  if(!state.homeOwned){ toast('你还没有置办雅居，先去庭院置业吧'); return {ok:false}; }
  const v = ensureV34(state);
  const h = state.homeOwned;
  let text = '';
  if(inviteId){
    const n = (state.npcs||[]).find(x=>x.id===inviteId && x.alive);
    if(!n){ toast('未找到这位故人'); return {ok:false}; }
    spendMonths(1, '与故友小聚');
    n.favor = Math.min(100, (n.favor||0)+14); n.compat = Math.min(100, (n.compat||50)+5);
    const rem = npcRemainYears(n);
    const mood = rem < 10 && rem !== Infinity ? `\n\n席间${n.name}喝了点酒，握着你的手感慨：「我这把老骨头也不知道还能陪你喝几回了……这院子真暖和，以后常喊我来坐坐。」` : `\n\n你们聊起相识以来的种种趣事，笑声惊起了屋檐下的燕子。修仙路上能有一个听你说话的人，比什么都珍贵。`;
    text = `你亲自下厨做了几道拿手小菜，烫了一壶温酒，请【${n.name}】来你的【${h.name}】小住。\n\n庭前花开花落，炉上茶香袅袅。你们卸下了修士的身份与防备，像寻常凡人一样虚度了一日光阴（好感 +14，契合 +5）。${mood}`;
  }else{
    v.homeTeaCount = (v.homeTeaCount||0)+1;
    spendMonths(0.5, '山居听雨');
    state.hp = stats().maxHp; state.mp = stats().maxMp;
    state.heartDemon = Math.max(0, (state.heartDemon||0) - (h.calm||6));
    ensureV34(state).injuries = Math.max(0, ensureV34(state).injuries - 1);
    text = `你哪儿也没去，就在自家院子里搬了把竹椅坐下，看了一场淅淅沥沥的春雨。\n\n茶是旧年存的明前，水是清晨接的檐漏。没有非报不可的仇，也没有非抢不可的宝。半个月后你起身时，只觉浑身上下每一个毛孔都舒展开了（气血灵力全满，心魔 -${h.calm||6}，暗伤 -1）。`;
  }
  saveState(); sound('tap');
  return {ok:true, title:'人间烟火', text};
}

function repAction(act){
  if(!guardAlive()) return {ok:false};
  state.standing = state.standing || {};
  let text = '';
  if(act==='good'){
    if(state.stones < 40){ toast('施粥赠药需 40 灵石'); return {ok:false}; }
    state.stones -= 40;
    spendMonths(1, '行侠仗义');
    const m = starNow(state).id==='taiyang' ? 2 : 1;
    state.standing.righteous = Math.min(200, (state.standing.righteous||0) + 14*m);
    state.karma = state.karma||{}; state.karma.good = (state.karma.good||0) + 6;
    state.standing.demonExposure = Math.max(0, (state.standing.demonExposure||0) - 8);
    text = `你在闹饥荒的县城设了一个月粥棚，又请来郎中免费为百姓治病。离城那天，上百个受过你恩惠的百姓自发跪在官道两旁送你，往你车筐里塞煮熟的鸡蛋和鞋垫。\n\n你没有要那些鸡蛋，但那份滚烫的心意让你道心无比坚定（正道名望 +${14*m}，善缘 +6，魔道暴露度 -8）。`;
  }else if(act==='low'){
    spendMonths(1, '收敛锋芒');
    state.standing.demonExposure = Math.max(0, (state.standing.demonExposure||0) - 22);
    state.standing.wanderer = Math.max(0, (state.standing.wanderer||0) - 4);
    state.heartDemon = Math.max(0, (state.heartDemon||0) - 6);
    // 消除部分仇恨
    let cleared = 0;
    (state.npcs||[]).forEach(n=>{ if(n.grudgesPlayer && Math.random()<0.3){ n.grudgesPlayer=false; n.favor=Math.max(-10,n.favor+20); cleared++; } });
    text = `你换了一身粗布衣裳，摘了佩剑上的玉坠，低调地在小城住了几个月。江湖上关于你的传闻渐渐淡了，那些寻仇的人没了你的踪迹，也慢慢散了（魔道暴露度 -22，${cleared} 位仇家放下了仇恨）。`;
  }else if(act==='raid'){
    spendMonths(1, '劫掠立威');
    const loot = 140 + Math.round((state.realm||0)*80) + Math.random()*60;
    earnStones(Math.round(loot));
    bagAdd('core', 3);
    state.standing.demonic = Math.min(200, (state.standing.demonic||0) + 22);
    state.standing.righteous = Math.max(-100, (state.standing.righteous||0) - 15);
    state.standing.demonExposure = (state.standing.demonExposure||0) + 25;
    state.heartDemon = Math.min(100, (state.heartDemon||0) + 16);
    const rival = ensureLocalNpc({id:state.currentLoc||'qingshi'});
    rival.favor = -60; rival.grudgesPlayer = true;
    text = `月黑风高夜，你带上面具闯进了城内为富不仁、暗中倒卖人口的大盐商府邸。你没有杀无辜之人，但下手极狠——当场废了盐商一身修为，将库房里的不义之财洗劫一空（灵石 +${Math.round(loot)}，妖丹 +3）！\n\n第二天全城轰动。百姓拍手称快，官府却贴出了海捕文书，正道仙门也将你的名字记上了黑榜（魔道凶名 +22，暴露度 +25，心魔 +16）。夜深人静时，那个盐商临死前怨毒的眼神，总在你眼前晃。`;
  }
  D.checkV4Lifespan(false);
  saveState(); sound('tap');
  return {ok:true, title:'江湖声名', text};
}

/* ==================== 十四、无限江湖随机短章池（供命途通用池无限接续） ==================== */
let genSeq = 0;
const GENERAL_TEMPLATES = [
  (loc, friend, lover) => ({
    title:'夜宿荒驿，敲门的三声轻响', tag:'江湖 · 雨夜奇遇',
    text:`你在${loc}外三十里的荒驿歇脚。半夜三更，雨点敲打着瓦片，门外忽然响起三声极轻极缓的敲门声——笃，笃，笃。\n\n你从门缝往外看：门外站着一个浑身湿透的白衣女子，怀里紧紧抱着一个黑色的木匣，脸色白得没有一丝血色。她说她是山中守灵人的后代，被人追杀至此，只求借你的炉火烤一烤火，天亮就走。`,
    choices:[
      {label:'开门让她进来烤火，今晚你守在门口替她挡着风雨', sub:'侠义 · 历时 1 月 · 但行好事', months:1, run(){
        state.karma = state.karma||{}; state.karma.good = (state.karma.good||0)+5;
        if(Math.random()<0.6){ D.unlockFeature('exploreSecret','雨夜救下守灵女获得古丹方谢礼'); return {text:'女子进门后向你深深一福。天亮追兵赶来时，你提剑站在院中，剑未出鞘，单凭一身逼人的灵压便让那群黑衣人不敢近前。\n\n临走时，女子把怀里的木匣打开一条缝——里面是一页泛黄的帛书。「公子救命之恩无以为报，这是先祖留下的《养命丹诀》残页，望公子好生收着。」', gains:['善缘 +5'], lifeYearsNow:3, bag:{blood:2}}; }
        return {text:'你开门递给她一碗热姜汤，自己抱着剑坐在门槛上守了一夜。天蒙蒙亮时，女子悄然离去，只在桌上留了一朵还带着露水的白色山茶花，和一张字条：「人间自有真心在，祝君大道长青。」', gains:['心魔 -10，道心澄澈'], reward:{heartDemon:-10, qiPct:0.12}};
      }, next:null},
      {label:'江湖险恶，仙缘骗局多，任她敲破门槛也不开', sub:'谨慎 · 历时 0 月 · 明哲保身', months:0, run(){ return {text:'你把油灯吹灭，连呼吸都放轻了。敲门声持续了一刻钟，终于停了。第二天清晨你推门出去，门槛上只有一滩积水和半截断掉的青色发带。\n\n你活下来了，也避开了所有可能的麻烦。只是在很久以后的某个雨天，你偶尔会想起那三声轻轻的敲门声。', gains:['无所得亦无所失，安全第一']}; }, next:null}
    ]
  }),
  (loc, friend) => ({
    title:'桥头棋局：老叟以百年寿元为注', tag:'奇遇 · 博弈天机',
    text:`${loc}的竹林茶馆里，一位仙风道骨的老者独自摆着一局残棋，棋盘上黑子白子交错如星河。棋盘边立着一块木牌：「胜我者，赠《黄庭养气篇》一部；输我者，陪我下棋三月」。\n\n老者抬眼看你，目光仿佛能穿透你的修为：「小友，可敢与老夫手谈一局？」`,
    choices:[
      {label:'凝神入局，与他斗一斗这盘天地棋', sub:'博弈 · 历时 1 月 · 悟性决定成败', months:1, run(){
        const v = ensureV34(state);
        const win = Math.random() < Math.min(0.85, 0.42 + (v.insight||5)*0.008);
        if(win){ v.insight = Math.min(60, (v.insight||0)+8); return {text:'你落下一子「天元」，满盘皆活！老者抚掌大笑，笑声震得竹林落叶簌簌而下。他指着自己心口道：「能破此局者，百年不过二三。这卷吐纳真解，合该归你！」', gains:['悟性 +8'], reward:{qiPct:0.45}, stones:80}; }
        return {text:'整整一个月，你在黑白世界里杀得昏天黑地。虽然最终输了半目，但老者拆解棋路时的每一句话都像金铁交鸣，把你往日修炼中的郁结之处一一点破。', gains:['历时 1 月，道心棋艺大进'], reward:{qiPct:0.28}, insightGain:5};
      }, next:null},
      {label:'婉拒棋局，只讨一杯清茶坐坐', sub:'随缘 · 历时 0.5 月 · 不落窠臼', months:0.5, run(){ return {text:'你拱手笑道：「老丈这局太大，晚辈囊中羞涩，不敢拿光阴做赌注。讨杯清茶喝罢。」老者也不恼，亲自给你斟了一杯春茶。茶香入喉，你只觉灵台一片清明。', gains:['清茶明心'], reward:{qiPct:0.12, heartDemon:-8}}; }, next:null}
    ]
  }),
  (loc, friend, lover) => {
    const who = lover ? `${lover.name}（你的道侣）` : friend ? `你的故友「${friend.name}」` : '一位曾与你有一面之缘的旧友';
    return {
      title:'故人深夜叩门，携一身血雨而来', tag:'人情 · 患难见真心',
      text:`深夜，你的院门被人拍得山响。你拉开门闩，${who}跌跌撞撞地摔了进来，半边身子都是血！\n\n「对不起……我实在没地方可去了。」${lover?'她':'他'}咬着牙说，「我无意中撞破了玄阴教血祭凡人炼魂的勾当，偷出了他们的名册。现在他们派了三个金丹杀手追我……求你，带我走，或者替我藏起来！」`,
      choices:[
        {label:'二话不说背起TA连夜转移，拼死护TA周全', sub:'重义 · 历时 3 月 · 有受伤与折寿风险', months:3, run(){
          const win = Math.random() < 0.68 + (state.realm||0)*0.05;
          if(win){ state.karma.good = (state.karma.good||0)+12; if(lover) lover.favor = Math.min(100,(lover.favor||60)+20); else if(friend) friend.favor = Math.min(100,(friend.favor||30)+30);
            const endingLine = lover ? '她靠在你肩膀上哭了很久。' : '他红着眼眶向你抱拳，说这条命以后就是你的了。';
            const whoName = (lover || friend) ? (lover || friend).name : '友人';
            return {text:'接下来的三个月，你们昼伏夜出，穿过瘴气弥漫的沼泽，躲进废弃的古矿洞。追兵三次从头顶掠过，你把自己的灵气渡给伤员护住心脉，硬是一次次熬了过来。\n\n三个月后追兵终于放弃。你们坐在小山坡上看着日出，' + endingLine + '这份过命的交情，比任何灵丹妙药都暖。', gains:['善缘 +12', whoName + '好感大增'], bag:{healPill:3}, stones:-30}; }
          const who = (lover || friend);
          const wname = who ? who.name : '友人';
          if(who){ who.favor = Math.max(-50, (who.favor||30) - 12); who.hpState = '重伤'; }
          return {text:`你以为借着夜色能带${wname}突围出城，谁知城门口早已挂起了海捕文书！一名金丹期的黑衣人立在城楼上，只一剑便斩断了你们的去路。\n\n你拼了命燃烧精血硬接了那道剑气，抱着重伤的${wname}滚进了臭水沟里装死，才侥幸逃过一劫。回到破庙时，${wname}看着你胸口深可见骨的剑伤，眼泪止不住地往下掉：「若不是我拖累你……」\n\n你摇了摇头没说话。有些路走错了一步就要付出血的代价——你们都得在床上躺上整整两个月才能下地。`, gains:[`你与${wname}皆身受重伤`, `${wname}好感 -12`], hurtPct:0.6, bag:{healPill:1}};
          }, next:null},
        {label:'给TA十枚疗伤丹药和盘缠，让他往西走，自己不便插手', sub:'自保 · 历时 0.5 月 · 情义打折', months:0.5, run(){ if(countBag('healPill')>0) removeBag('healPill',1); state.stones = Math.max(0,state.stones-10); return {text:`你关上门，压低声音说：「不是我不讲情义，是我背后也拖着一家老小/道统。」你塞给${lover?'她':'他'}一瓶药和十枚灵石，指了指西边的密林。\n\n${lover?'她站在雨里看了你很久，一句话也没说，转身走进了黑暗里。': '他默默收下东西，深深看了你一眼，转身消失在雨幕中。'}你关上门，背靠着门板滑坐在地上，一夜无眠。`, gains:['灵石 -10', `${lover?'你们之间似乎隔了一层看不见的墙':'故友离去，关系转淡'}`], npcFavorSingle:{id:(lover||friend)?.id, delta: lover?-30:-20}}; }, next:null}
      ]
    };
  },
  (loc) => ({
    title:'山洪暴发：浊浪里的万家灯火', tag:'世道 · 苍生大义',
    text:`连日暴雨，${loc}上游的河堤在一夜之间决了口！浑浊的洪水像一头发狂的巨兽，夹着木头和牲畜，咆哮着朝下游的村落扑去！\n\n成千上万村民哭喊着往高处逃，还有几十个老人孩子被困在屋顶上，眼看浪头就要把房梁掀翻。周围几个散修都祭起飞剑往远处飞——谁也不想为了凡人耗费自己苦修的真元。`,
    choices:[
      {label:'祭出本命灵力筑堤，哪怕折损修为和数月寿元也要救人！', sub:'大义 · 历时 4 月 · 耗真元折寿但得无量功德', months:4, run(){
        state.standing = state.standing||{}; state.standing.righteous = Math.min(200, (state.standing.righteous||0)+25);
        state.karma = state.karma||{}; state.karma.good = (state.karma.good||0)+20;
        state.daoHeart = state.daoHeart||{type:'未定',score:0}; state.daoHeart.score = (state.daoHeart.score||0)+20;
        const hpLoss = Math.round(stats().maxHp*0.5); state.hp = Math.max(1, state.hp-hpLoss);
        return {text:'你逆着人流冲向决口，将全身真元注入河床，硬生生在洪峰前筑起一道百丈长的青色灵力堤坝！\n\n四个月后洪水退去，村民们在那片高地上自发给你立了一块「长生碑」，虽然你严词谢绝，但乡亲们还是偷偷把你的生辰八字供进了祠堂。你虽然耗损了大量元气与寿元，但每当想起那天夜里屋顶上的灯火，你的心从未如此踏实过。', gains:['正道名望 +25，善缘 +20，气血大损'], hurtHp:hpLoss, qiGainPct:0.6, heartLoss:-15};
      }, next:null},
      {label:'量力而行，只用法术卷走一部分孩童便离开这是非之地', sub:'量力 · 历时 1 月 · 小善亦可贵', months:1, run(){ state.karma.good=(state.karma.good||0)+4; bagAdd('herb',4); return {text:'你卷起五个孩子跃上高坡，又用法力帮他们搭了几间避雨的草棚便飘然离去。孩子们在后头追着你喊「神仙爷爷」，你笑着摆了摆手。江湖路远，先做力所能及的事吧。', gains:['善缘 +4']}; }, next:null},
      {label:'洪水过后必有大藏出世，去下游淤泥里寻被冲出的古修洞府', sub:'逐利 · 历时 2 月 · 发死人财招心魔', months:2, run(){ earnStones(160); bagAdd('jade',3); bagAdd('core',1); return {text:'你没有理会哀嚎的人群，御剑绕过洪峰，直奔下游传闻中被大水冲开的一座上古墓穴。泥沙之下，你果然摸到了三件陪葬的灵物（灵石 +160、紫晶髓 +3、妖丹 +1）！只是返程路上听见逃难百姓的哭声，你心里莫名烦乱，半天静不下心来。', gains:['灵石 +160、紫晶髓 ×3', '心魔 +10'], extraHeart:10}; }, next:null}
    ]
  }),
  (loc) => ({
    title:'灵狐渡劫：雷云下的选择', tag:'灵兽 · 因果一线',
    text:`深夜，${loc}后山雷声滚滚，紫色的闪电把半边天都照亮了。你循声赶去，只见山顶一块巨大的青石上，一只毛色火红、身后生有六条尾巴的灵狐正奄奄一息地蜷缩着——它已经接连挨了三道天雷，皮毛烧焦，眼看第四道紫霄神雷就要落下！\n\n看到你来，六尾灵狐抬起头，那双通人性的眼睛里竟流出了两行清泪，它没有逃，只是用尽最后力气朝你低低呜咽了一声。`,
    choices:[
      {label:'掷出护身法器替它挡下这最后一道天雷', sub:'善缘 · 历时 1 月 · 损器救世', months:1, run(){
        const hasEq = (state.bagEquips||[]).length > 0 && Object.values(state.equips||{}).length >= 0;
        if(hasEq){ const worn = Object.values(state.equips).filter(Boolean); if(worn.length){ const u=worn[worn.length-1]; const ix=state.bagEquips.findIndex(x=>x.uid===u); if(ix>=0) state.bagEquips.splice(ix,1); for(const s of Object.keys(state.equips)) if(state.equips[s]===u) state.equips[s]=null; } }
        state.karma = state.karma||{}; state.karma.good = (state.karma.good||0)+15;
        if(Math.random()<0.5 && !D.isUnlocked('pet')){
          D.unlockFeature('pet','六尾灵狐感念救命之恩，遣族中小白狐伴你左右');
          return {text:'你抛出自己的法器迎向天雷，轰鸣声中法器寸寸碎裂，你也受了内伤。可雷光散去时，那只六尾灵狐在烟尘里站了起来，周身伤口以肉眼可见的速度愈合，化作一个红衣少女的模样向你盈盈下拜：「多谢上仙赐我第二次生命。」\n\n她吹了声口哨，草丛里钻出一只雪白的小狐狸蹦进你怀里。「这是我的族妹，往后就让她跟着你吧，这大荒山里，她最想念有温度的人家。」', gains:['善缘 +15，法器损毁换来灵宠奇缘'], bag:{core:2, jade:2}};
        }
        return {text:'雷光散去，六尾灵狐活了下来。它变作人形向你长揖到地，随后从掌心吐出一颗流光溢彩的妖丹精华递给你：「一点心意，助道友修行。」说罢它化作一道红霞遁入群山。你握着那枚温热的内丹，只觉灵气精纯得不可思议。', gains:['善缘 +15，获赠千年灵狐内丹精华'], reward:{qiPct:0.6}, bag:{core:3}};
      }, next:null},
      {label:'天劫乃妖族必经之劫，旁人插手必遭天谴——趁它虚弱取其内丹！', sub:'狠辣 · 历时 1 月 · 得大造化结因果', months:1, run(){ return {text:'你眼中寒光一闪，在它渡劫力竭的瞬间祭出飞剑！灵狐最后看了你一眼，那眼神里的悲哀让你握剑的手都抖了一下，但剑锋还是落了下去。\n\n你剖出了那枚凝聚了数百年修为的六尾妖丹！一口吞下后，磅礴的灵力几乎要把你的经脉撑爆——你的修为暴涨了一大截，境界壁垒都隐隐松动。只是那一夜，你总觉得窗外有一双哭红的眼睛在看着你。', gains:['吞噬灵狐内丹，修为大进', '心魔 +18，仇怨暗结'], reward:{qiPct:1.5}, extraHeart:18, lifeYearsNow:5}; }, next:null}
    ]
  }),
  (loc) => ({
    title:'地宫壁画：那道门后藏着长生？', tag:'秘境 · 古修遗迹',
    text:`你在${loc}的一处山崩地裂后，发现了一条通往地底的石阶。石阶尽头是一座宏伟的地下宫殿，四壁绘满了色彩依旧鲜艳的壁画：画上的古修士服金丹、炼霞光，最后一步画着他们推开一扇刻着「永生」二字的大门。\n\n宫殿正中央摆着一口晶莹剔透的水晶棺，棺盖没有合严，里面隐隐透出柔和的绿光——像是能让人起死回生的灵药！可棺椁四周的地上，横七竖八躺着十几具早已化作白骨的盗墓者尸体。`,
    choices:[
      {label:'不贪棺中药，仔细研读四壁的炼丹与吐纳壁画', sub:'研学 · 历时 2 月 · 稳妥增长见识', months:2, run(){
        const v = ensureV34(state); v.alchBonus = Math.min(24, (v.alchBonus||0)+6); v.insight = Math.min(60, (v.insight||0)+6);
        if(Math.random()<0.35){ D.unlockFeature('alchemy','参悟古修壁画炼丹图'); }
        return {text:'你在地宫里点起长明灯，摒除一切杂念，花了两个月时间将壁画上的每一道符文、每一个火候手势都临摹了下来。\n\n等你走出地宫重见天日时，你对天地灵气运转和草木生克的理解已非吴下阿蒙——那些盗墓者死前死死盯着棺材，却偏偏错过了满墙的绝世大道。', gains:['炼丹火候理解 +6，悟性 +6，修为增进'], reward:{qiPct:0.35}};
      }, next:null},
      {label:'富贵险中求！越过白骨直取水晶棺里的绿色灵药', sub:'豪赌 · 历时 1 月 · 九死一生', months:1, run(){
        const win = Math.random() < 0.48;
        if(win){ state.lifespanBonusYears = (state.lifespanBonusYears||0) + 25; return {text:'你的靴底刚踩上最后一具白骨前的青砖，四周墙壁里突然射出密密麻麻的毒箭！你凭着神乎其技的身法在箭雨中翻滚，肩头还是擦破了一道血痕，但你终于扑到了水晶棺前，一把抓起里面盛在玉盏中的「碧髓长生露」一饮而尽！\n\n轰！一股浩瀚如海的生机在你体内炸开，你仿佛年轻了十岁——寿元上限暴涨 25 年！', gains:['夺得碧髓长生露：寿元上限 +25 年'], lifeYearsAlreadyApplied:true, bag:{jade:3}}; }
        return {text:'你刚冲到棺材边，棺盖下突然弹出一道墨色毒烟！你屏住呼吸暴退三丈，还是被烟气扫中了脸颊，半张脸顿时麻了。棺里的绿光「噗」地熄灭了——原来那根本不是什么灵药，而是古人留下的以活人精血为食的蚀心蛊虫！你拼尽真元才烧死钻进经脉的蛊虫，侥幸捡回一条命。', gains:['机关毒蛊！重伤折寿'], hurtPct:0.55, lifeCostMonths:10};
      }, next:null}
    ]
  }),
  /* 6 · 补缘：灵宠阿白 */
  (loc) => ({
    title:'青溪雪夜：一团会呼吸的雪', tag:'灵兽 · 掌心相逢',
    text:`傍晚经过${loc}外的溪桥时，雪下得像扯絮一样。你听见桥洞底下传来断断续续的呜咽声，拨开芦苇一看——一只通体雪白的小狐狸正被铁夹子夹住了后腿，怀里还死死护着半颗冻得硬邦邦的野果。\n\n它不过猫儿大小，饿得肋骨分明，见你走近，非但不龇牙，反而把那半颗野果往前推了推，喉咙里发出细软的讨饶声。`,
    choices:[
      {label:'蹲下身替它拆开捕兽夹，抱回住处细心包扎调养', sub:'善缘 · 历时 1 月 · 结缘灵宠「阿白」', months:1, run(){
        D.unlockFeature('pet','你从青溪雪地的捕兽夹下救回了灵狐阿白');
        const v = ensureV34(state); v.petBond = Math.max(v.petBond||0, 36);
        state.flags = state.flags||{}; state.flags.savedFox = true;
        return {text:'你用匕首撬开捕兽夹时，手掌被锋利的铁齿划了一道深口。小狐狸吓了一抖，却没有咬你，只是伸出温热的小舌头，轻轻舔了舔你流血的手指。\n\n你把它裹在棉袄里抱了回去，用灵药敷好了它的腿。第七天夜里，它第一次跳上你的膝盖睡着了，肚皮一起一伏，暖烘烘的。你给它取名叫「阿白」——从此人间风大，总有个小东西在家里等你点灯。', gains:['结缘灵宠「阿白」','灵宠羁绊 +36'], bag:{herb:3}};
      }, next:null},
      {label:'放生即可，山野生灵自有造化，不必带回身边牵绊', sub:'随缘 · 历时 0.5 月 · 不受羁绊', months:0.5, run(){
        state.karma = state.karma||{}; state.karma.good = (state.karma.good||0)+3;
        return {text:'你替它掰开铁夹，又从怀里摸出两块干粮放在雪地上，转身便走。走了十几步回头望，那团雪白的小东西还坐在桥头望着你的背影，看了很久很久，才一瘸一拐地钻进山林里。', gains:['善缘 +3','放归山野']};
      }, next:null}
    ]
  }),
  /* 7 · 补缘：灵植园圃 */
  (loc) => ({
    title:'古墓幽兰：开在死人骨头上的花', tag:'草木 · 岁寒知音',
    text:`春雨过后，${loc}城郊一处坍塌的古墓里，被人发现生出了一片奇异的幽蓝兰草。守墓的老花匠拦着蜂拥而上的修士，急得直跺脚：「这花不是靠土养的，是靠墓主生前一缕未散的执念养着的！连根挖走，三天就枯了！」\n\n众人哄笑着推开老人，只有你看清了老人箩筐里那套精巧的移栽玉铲和紫砂花盆——那是一整套失传的「养灵圃艺」家伙什。`,
    choices:[
      {label:'帮老花匠拦下哄抢之人，向他讨教真正的「养灵之术」', sub:'草木缘 · 历时 2 月 · 解锁灵植园圃', months:2, run(){
        D.unlockFeature('garden','从古墓老花匠手中习得养灵圃艺');
        state.stones = Math.max(0, state.stones - 30);
        bagAdd('jade', 2);
        return {text:'你上前一步亮出修士腰牌，替老花匠挡下了那群躁动的散修。老人浑浊的眼睛盯着你看了半晌，枯瘦的手颤巍巍地捧起一盆根须完好的幽兰。\n\n接下来的两个月，你跟着他翻土、引泉、调阴阳二气。老人临走前把那套传了三代的玉铲留给了你：「种灵花跟养孩子一样，不能光想着啥时候摘果子卖钱。你肯守，它才肯开。」', gains:['解锁「灵植园圃」','习得养灵圃艺（紫晶髓 ×2）'], reward:{qiPct:0.2}};
      }, next:null},
      {label:'趁乱也挖两株灵兰去坊市卖个好价钱', sub:'逐利 · 历时 1 月 · 得灵石伤根苗', months:1, run(){
        earnStones(95); bagAdd('herb', 4); state.heartDemon = (state.heartDemon||0) + 4;
        return {text:'你趁着人群推挤，用剑鞘连土铲起两株品相最好的幽蓝兰草，转身送进坊市药材铺换了 95 枚灵石。只是回家路上，花叶很快便蔫黄了下来——没了那缕执念，再好的灵花也只是一把枯草。', gains:['灵石 +95、青灵草 ×4','心魔 +4']};
      }, next:null}
    ]
  }),
  /* 8 · 补缘：命盘星象 */
  (loc) => ({
    title:'天桥底下：一张批自己死期的命纸', tag:'天机 · 星轨暗涌',
    text:`${loc}的天桥底下新来了个摆卦摊的盲眼琴师。他不给人算命，只在身前摆一张白纸，纸上用朱砂端端正正写着他自己的生辰八字和四个大字：「三日后死」。\n\n来往行人无不称奇。你驻足良久，琴师忽然停了指下的琴弦，朝着你的方向偏过头：「这位道友，你身上的死气比我还重。坐下聊聊么？」`,
    choices:[
      {label:'请他为你排一盘紫微斗数，看看大限与生机何在', sub:'观星 · 历时 1 月 · 解锁命盘星象', months:1, run(){
        D.unlockFeature('ming','盲眼琴师以紫微星盘为你推演命数');
        const v = ensureV34(state); v.insight = Math.min(60, (v.insight||0) + 5);
        v.fortuneBuff = {name:'吉星入命 · 诸事顺遂', kind:'break', bonus:0.05, untilMonth:(state.worldMonths||1)+12};
        return {text:'琴师的手指在冰凉的星盘上摸索了许久，忽然轻轻「咦」了一声：「你的命格很奇怪……像一棵被雷劈过却没死透的老树，树心里偏能长出新的枝芽。」\n\n他说到这里，自己先淡淡一笑，把七枚磨得发亮的星子推到你面前：「往后看天色、看星宿吃饭。天机不全由天定，善观星者，能赶在风雨来前收衣裳。」', gains:['解锁「命盘星象」','悟性 +5，获赠 12 个月吉星护佑']};
      }, next:null},
      {label:'笑着摇摇头，生死有命，我只信手里的剑和脚下的路', sub:'我命由我 · 历时 0.5 月 · 道心坚定', months:0.5, run(){
        state.daoHeart = state.daoHeart||{type:'未定',score:0}; state.daoHeart.score = (state.daoHeart.score||0) + 8;
        return {text:'你把一枚灵石轻轻放在卦摊边缘：「先生既然连自己的死期都敢写出来，想必是不信天的。那我也一样。」琴师愣了愣，随即抚掌大笑，当场为你弹了一曲《广陵散》，杀伐之气震得桥下落叶倒卷。', gains:['道心 +8，心魔 -6'], reward:{heartDemon:-6, qiPct:0.15}};
      }, next:null}
    ]
  }),
  /* 9 · 补缘：雅居宅院 */
  (loc) => ({
    title:'半亩破院与一株不肯死的桂花', tag:'栖身 · 人间烟火',
    text:`你在${loc}南巷深处避雨时，撞见牙行老掌柜正对着一座破落小院叹气。院子不大，围墙塌了半边，唯独庭心一株老桂树枝叶繁茂得惊人，香气隔着三条巷子都能闻到。\n\n「主家飞升去了，再没回来。这宅子挂卖了十年，人家嫌地基阴气重不肯要。」老掌柜搓着手，「道友若懂些风水的门道，便宜点盘下来，也是给它找个活人伺候。」`,
    choices:[
      {label:'盘下这座带桂花树的院子，亲手把围墙与屋顶修好', sub:'置业 · 历时 2 月 · 解锁雅居风水', months:2, run(){
        D.unlockFeature('abode','在城南盘下桂花老宅，开始经营人间烟火');
        const price = Math.min(state.stones, 120);
        state.stones -= price;
        if(!state.homeOwned){ state.homeOwned = S_HOME(); }
        function S_HOME(){ return {id:'lane_osmanthus', name:'桂花巷老宅', desc:'一方青瓦小院，秋日满庭桂香，最适宜煮茶听雨、调息静心。', qiBonus:0.08}; }
        return {text:'两个月的工夫，你脱下道袍换上短打，和泥瓦匠一起搬砖挑瓦。墙砌好的那天傍晚，你往院里那张竹椅上一躺，金桂落了一身，连头发丝里都是甜的。\n\n你忽然明白为什么那么多人修仙修到最后，最想寻的反而是一个能回家的地方。', gains:['解锁「雅居风水」','购得宅院「桂花巷老宅」（灵气 +8%）']};
      }, next:null},
      {label:'我只借宿几日避雨，宅子好不好与我何干', sub:'潇洒 · 历时 0.5 月 · 来去自由', months:0.5, run(){
        return {text:'你在桂花树下打地铺睡了几晚好觉，临行时折了一小枝桂花插在剑囊上。老掌柜送出门外，塞给你一包晒干的桂花：「冲水喝，安神。」', gains:['心魔 -5，精力恢复'], reward:{heartDemon:-5}, qiGainPct:0.08};
      }, next:null}
    ]
  }),
  /* 10 · 补缘：丹房/跑商 */
  (loc) => ({
    title:'行脚药商的百草担与一张假方子', tag:'百业 · 初试炉火',
    text:`在${loc}的渡口茶棚里，你邻桌坐着个挑扁担的行脚药商。他正眉飞色舞地向几个外行人推销一张「九转紫金丹」的古方，可你一眼扫过去，发现那方子上写着「赤血芝三钱、雷公藤一两」——这两味药性相冲，同炉非炸不可！\n\n药商见你盯着方子看，悄悄凑过来压低声音：「小兄弟是懂行的吧？我这还有一担祖上传下来的老药材，便宜出给你！」`,
    choices:[
      {label:'拆穿假方救人，并出钱买下他那担真实的老药材', sub:'丹道入门 · 历时 2 月 · 解锁炼丹或跑商', months:2, run(){
        state.stones = Math.max(0, state.stones - 40);
        bagAdd('herb', 10); bagAdd('blood', 5);
        if(!D.isUnlocked('alchemy')) D.unlockFeature('alchemy','从行脚药商处得《药性赋》手抄本与一包灵种');
        else D.unlockFeature('market','药商感激赠予南北药材商路密账');
        return {text:'你当场指出「雷公藤克赤血芝」的配伍忌讳，药商脸涨得通红，拽着你到了僻静处才拱手认错：「先生好眼力！不瞒您说，我大字不识几个，全是照着我爹的账本瞎背……」\n\n你花四十灵石买下了他担子底下真正的老药材。他非塞给你一本油渍麻花的手抄《药性赋》，临走时又把记满各地药价的账本给你抄了一份。识字读书，识药识人，江湖大学问都在这烟火气里。', gains:['青灵草 ×10、赤血芝 ×5','习得药性配伍真传']};
      }, next:null},
      {label:'闷声发大财——按低价买下他的「古方」和药材自己研究', sub:'机缘 · 历时 1 月 · 得配方心得', months:1, run(){
        bagAdd('herb', 6); bagAdd('blood', 2);
        const v = ensureV34(state); v.alchBonus = Math.min(24, (v.alchBonus||0) + 5);
        return {text:'你不动声色地花二十灵石把药商的样品和古方都收了下来。拿回去细细推演药性，虽然主方确实不能合用，但角落里批注的几句「文火三转、武火急攻」却字字珠玑，让你对火候的拿捏凭空涨了几分心得。', gains:['青灵草 ×6、赤血芝 ×2','炼丹心得 +5']};
      }, next:null}
    ]
  }),
  /* 11 · 补缘：百业身份 */
  (loc) => ({
    title:'县城里的「招人榜」：修仙者也要吃饭', tag:'谋生 · 百业有门',
    text:`闭关的积蓄见了底，你在${loc}城门告示墙前站了许久。墙上除了缉拿要犯的通缉令，还贴着几张被雨水打湿又晒干的招工红纸：回春堂招坐堂医助、四海镖局招走镖趟子手、城南书院招代写书信的私塾先生、城中仙材行招识货的采买伙计。\n\n旁边一位老秀才瞥了你一眼，笑道：「后生，身上这身青布袍子虽然旧，可你眼里有定力。修仙路远，口袋没米可是走不远的。」`,
    choices:[
      {label:'放下身段去应征一门行当，靠双手挣一份安稳灵石', sub:'立业 · 历时 2 月 · 解锁百业身份', months:2, run(){
        D.unlockFeature('identity','在城门告示墙揭下招工红纸，踏入百业谋生');
        earnStones(90); state.reputation = (state.reputation||0) + 2;
        return {text:'你在回春堂柜前坐下，替掌柜分拣了半个月药材、抄写了半个月药方。掌柜夸你心细如发，临工期满，非多结了二十枚灵石给你。\n\n捏着那袋沉甸甸、靠双手挣来的灵石，你忽然觉得心里特别踏实——原来不靠杀人夺宝，这世上也有堂堂正正安身立命的路。', gains:['解锁「百业身份」','赚取灵石 +90']};
      }, next:null},
      {label:'我不做这些凡俗杂事，去山野碰碰运气挖灵石', sub:'清修 · 历时 1 月 · 小赌手气', months:1, run(){
        const lucky = Math.random() < 0.45;
        if(lucky){ earnStones(130); return {text:'你在山涧断崖边寻到一条细小灵脉支流，花了一个月凿出一百三十枚下品灵石。虽然累得腰酸背痛，倒也没求于人。', gains:['灵石 +130']}; }
        return {text:'你在荒山里挖了一个月，除了满手血泡和几只晒太阳的石蜥蜴，连块灵石渣都没见着。回城路上你盯着那几张招工红纸看了半天，心里第一次对「凡俗杂事」四个字有了别样的滋味。', gains:['耗时 1 月，无功而返'], reward:{qiPct:0.08}};
      }, next:null}
    ]
  }),
  /* 12 · 补缘：悬赏/宗门 */
  (loc) => ({
    title:'黑风岭上的带刀客：捉刀人的投名状', tag:'刀光 · 以武止戈',
    text:`${loc}城门口围了一圈人，指指点点墙上新贴的朱砂榜文——县衙悬红 300 灵石捉拿独行大盗「翻江鼠」，此人行踪诡秘，已接连劫掠三家商号，伤了十余人。\n\n一个满脸刀疤的汉子正拿着榜文比划，见你在看，咧嘴一笑：「小兄弟，看你脚步轻飘，是个练家子吧？一个人吃独食难，不如跟我搭伙？要是命硬，以后官府的赏金堂随你挑！」`,
    choices:[
      {label:'接下这单买卖，跟他去摸清大盗的落脚巢穴', sub:'江湖 · 历时 2 月 · 解锁战术悬赏', months:2, run(){
        D.unlockFeature('bounty','随捉刀人接下朱砂榜文，踏入悬红赏格之列');
        earnStones(110); bagAdd('ore', 4);
        state.standing = state.standing||{}; state.standing.righteous = (state.standing.righteous||0) + 8;
        return {text:'你们在城外破瓦窑里蹲守了两夜，终于在第三天拂晓堵住了那个满脸横肉的大盗。刀疤汉正面缠斗，你绕后封住门窗退路，一场恶战下来，你肩头挨了一刀，大盗也被你们结结实实捆成了粽子。\n\n交人领赏那天，刀疤汉非多分了二十枚灵石给你：「够胆色！往后城中悬红堂的榜文，兄弟你尽可来揭——设的什么局、下的什么套，哥教你！」', gains:['解锁「战术悬赏」','灵石 +110、玄铁 ×4、正道名望 +8'], hurtPct:0.18};
      }, next:null},
      {label:'太危险，举报消息换点赏钱便抽身离去', sub:'谨慎 · 历时 0.5 月 · 小赚一笔', months:0.5, run(){
        earnStones(30);
        return {text:'你把在城外茶棚听到的几句关于大盗的闲谈报给了巡街差役，领了三十枚举报赏钱便回了城。第二天听说大盗在客栈被围，一刀劈伤两名捕快后突围跑了。你摸了摸怀里的灵石，暗道还是命重要。', gains:['灵石 +30']};
      }, next:null}
    ]
  }),
  /* 13 · 补缘：延寿秘录 */
  (loc) => ({
    title:'子时鬼市：没有影子的卖药人', tag:'幽冥 · 寿元奇货',
    text:`三更时分，你在${loc}旧城墙根下迷了路，眼前忽然亮起两排惨绿的纸灯笼。灯笼下是个从未见过的夜市，摊贩卖什么的都有：装在瓶子里会哭的眼泪、用红绳扎着的影子，以及一尘不染的古旧丹瓶。\n\n一个面覆白纱的摊主向你招手，嗓音轻得像风吹过纸灰：「客人，看你阳气流失得厉害……要不要来一枚『续命丹』？不用灵石买，只消拿你一段回忆来换。」`,
    choices:[
      {label:'追问她这续命丹的药方来历，若可行便以灵石求购丹方', sub:'求药 · 历时 1 月 · 解锁延寿秘录', months:1, run(){
        D.unlockFeature('exploreSecret','在子时鬼市窥得延寿丹炼制秘要');
        state.lifePills = (state.lifePills||0) + 1;
        state.heartDemon = (state.heartDemon||0) + 5;
        return {text:'白纱摊主发出一声极轻的叹息，掀开摊前的黑布，露出一本以人皮为封的薄册。「世人皆道长生好，殊不知多活的每一年，都是拿命换的。」\n\n她没有要你的回忆，只收走了你身上一件最旧的护身物——那是你离家时母亲缝的旧荷包。临走时她在你手心放了一枚温热的丹胚：「收好这丹胚，再送你半张丹方。总有一天，你会自己来炼它。」\n\n走出鬼市再回头，纸灯笼已经不见了，只有满地露水。只是那个旧荷包，再也想不起母亲绣的花样了。', gains:['解锁「延寿秘录」','获得延寿丹胚 ×1','心魔 +5（遗失了一段温暖记忆）']};
      }, next:null},
      {label:'连退三步，捂住口鼻不敢多看——此处邪性太重！', sub:'避凶 · 耗时即刻 · 保命要紧', months:0, run(){
        return {text:'你猛地咬破舌尖，一股腥甜让你灵台瞬间清明！再睁眼时，哪有什么纸灯笼夜市，自己正站在荒郊一座无碑孤坟前，鞋尖离坟前的死水坑只差一寸。你后背冷汗涔涔，御风而起一口气跑回了城里。', gains:['惊险脱身，心魔 -3'], reward:{heartDemon:-3}};
      }, next:null}
    ]
  }),
  /* 14 · 补缘：画符炼器 */
  (loc) => ({
    title:'铁匠铺的最后一炉火：百炼成钢', tag:'匠作 · 百炼玄铁',
    text:`连日大雪，${loc}东街的铁匠铺掌柜却对着一座熄了三天的炉子发愁。他接了一笔大单要打造一柄镇宅铁剑，可请来了三个炼器师都没能化开那块黑沉沉的千年寒铁。\n\n你路过时多看了一眼炉膛里堆着的炭火，随口说了一句：「寒铁性脆，先用暗火煨，再猛吹北风——师父，你倒反过来了。」老铁匠猛地回头，一把抓住了你的手腕。`,
    choices:[
      {label:'卷起袖子留下来给他搭手，跟他学一手画符炼器的本事', sub:'匠缘 · 历时 2 月 · 解锁画符炼器', months:2, run(){
        D.unlockFeature('customCraft','在铁匠铺帮工熔炼寒铁，习得画符炼器手法');
        bagAdd('ore', 6); state.permaAtk = (state.permaAtk||0) + 6;
        return {text:'你在烟熏火燎的铁匠铺里待了整整两个月，挥锤挥得虎口崩裂又结痂。第七次开炉时，通红的铁水终于听话地在模具里流淌成剑。\n\n老铁匠把那柄剑的残次品样品随手扔给了你，又扔来一卷泛黄的《符箓锤锻杂记》：「别嫌丑！自己打铁炼符，才知道什么是真材实料。这把剑你带在身上，砍人也好砍柴也罢，好使！」', gains:['解锁「画符炼器」','玄铁 ×6、永久攻击 +6']};
      }, next:null},
      {label:'指点一句已尽缘分，告辞上路', sub:'点拨 · 历时 0.5 月 · 得好人缘', months:0.5, run(){
        earnStones(25); bagAdd('ore', 2);
        return {text:'铁匠依你的法子重新生火，半个时辰后寒铁果然开始发红软化！老头激动得非要塞给你二十五枚灵石和两块上好的边角玄铁不可。', gains:['灵石 +25、玄铁 ×2']};
      }, next:null}
    ]
  }),
  /* 15 · 悬疑：大漠黑店 */
  (loc) => ({
    title:'龙门孤店：那碗加了料的羊肉汤', tag:'悬疑 · 人心叵测',
    text:`黄沙漫天，你在${loc}百里外的戈壁上找到唯一一家孤零零的酒馆。掌柜是个满脸横肉的独眼胖子，伙计是个总低着头笑的小姑娘。\n\n羊肉汤端上来香气扑鼻，可你鼻尖微动，闻到一缕极淡的苦杏仁味——是「蒙汗散」！环顾四周，店里除了你，还有三桌行商打扮的客人，其中一个独臂汉子正朝你隐晦地摇头，手已经悄悄按在了刀柄上。`,
    choices:[
      {label:'不动声色把汤泼进袖中暗袋，暗中观察独臂汉子的眼色行事', sub:'机变 · 历时 1 月 · 斗智破局', months:1, run(){
        if(!D.isUnlocked('travel')) D.unlockFeature('travel','从黑店缴获的客商地图中认得了远近山河路径');
        const smart = Math.random() < 0.7;
        if(smart){ earnStones(140); bagAdd('blood', 3); return {text:'你借着喝汤的动作将大半碗汤倒进袖中暗袋，随后假装药效发作「咚」地一头栽在桌上。半夜三更，当三个蒙面伙计提着刀悄悄摸进柴房时，你和独臂汉子同时暴起！\n\n原来他早看出这家黑店有古怪，故意引你们合伙做戏。一场混战，你们端了整个黑店，从地窖里搜出他们多年劫掠积攒的 140 枚灵石和几盒珍贵药材！', gains:['灵石 +140、赤血芝 ×3','智勇双全']}; }
        return {text:'你的演技到底差了些火候，袖子里的暗袋突然破了个洞，汤水淅淅沥沥流了一地。独眼胖子脸色骤变，大吼一声抄起剔骨尖刀就扑了过来！你们从店里打到店外，刀刀见血，最后你虽然拼死突围，却也受了不轻的伤。', gains:['黑店突围受创'], hurtPct:0.42, bag:{ore:2}};
      }, next:null},
      {label:'直接掀桌亮兵器，先下手为强！', sub:'刚烈 · 历时 1 月 · 狭路相逢勇者胜', months:1, run(){
        if(!D.isUnlocked('travel')) D.unlockFeature('travel','从黑店缴获的客商地图中认得了远近山河路径');
        const win = Math.random() < (0.5 + (state.realm||0)*0.08);
        if(win){ earnStones(180); state.standing.righteous = (state.standing.righteous||0) + 12; return {text:'你一脚踹翻桌面，滚烫的羊汤泼了冲上来的伙计满头满脸！你拔剑出鞘，寒光连闪，只用了不到半炷香的工夫便斩断了独眼胖子的手腕。\n\n地窖里关着十几个被他们迷倒的路商，众人千恩万谢凑出一百八十枚灵石酬谢你的救命之恩。', gains:['灵石 +180','正道名望 +12'], hurtPct:0.2}; }
        return {text:'你刚掀开桌子，房梁上突然撒下一张浸过迷药的渔网！你奋力一剑劈开罗网冲出窗户，背后三支冷箭擦着你的肋下飞过，疼得你眼前发黑。这一仗，你输了半步。', gains:['中了埋伏，重伤遁走'], hurtPct:0.5, extraHeart:6};
      }, next:null}
    ]
  }),
  /* 16 · 温情：渡口送别 */
  (loc, friend, lover) => {
    const person = lover || friend || D.ensureStoryNpc('lin');
    return {
      title:'长亭外古道边：故人问君何日归', tag:'故人 · 离合悲欢',
      text:`码头上的渡船要开了。${person.name}站在石阶上，手里提着一包还热乎的桂花糕，看着你要远行的背影，忽然喊了一声你的名字。\n\n「外面的世界那么大，仙子仙人也那么多……你还会记得回${loc}来看看吗？」风掀起${person.name}的衣角，江上的雾气白茫茫一片。`,
      choices:[
        {label:'留下来陪 TA 在江边走走，看完这一场落日再动身', sub:'惜缘 · 历时 1 月 · 情谊加深，心魔尽去', months:1, run(){
          person.favor = Math.min(100, (person.favor||30) + 22);
          return {text:`你没有立刻登船。你接过那包还烫手的桂花糕，陪${person.name}沿着江岸一直走到了渡口尽头的老柳树下。\n\n你们聊了很多不着边际的话：聊城里新开的点心铺子，聊小时候偷桃子被狗追，聊如果有一天不修仙了想去哪儿。太阳慢慢沉进江心的时候，${person.name}把头轻轻靠在你肩上，小声说了一句「真好」。\n\n那一刻你忽然觉得，修仙路上那些冰冷的境界和数字，都不及肩头这一点温热来得实在。`, gains:[`${person.name} 好感 +22`,'心魔 -12，道心温润'], reward:{heartDemon:-12}};
        }, next:null},
        {label:'接过桂花糕匆匆塞入怀中，登船挥手——仙路不等人', sub:'向道 · 历时 0.5 月 · 修为精进，情谊微淡', months:0.5, run(){
          person.favor = Math.max(0, (person.favor||30) - 5);
          return {text:'你接过纸包笑了笑：「等我在外面闯出名堂，一定回来接你！」渡船离岸时，你盘膝坐在船头运功，江风鼓荡衣袖，灵气顺着呼吸涌入丹田。\n\n船行出很远后，你鬼使神差地回头看了一眼——那个站在渡口小桥上的人影，已经变成了白雾里的一个小黑点。', gains:['修为精进，道心专注',`${person.name} 好感 -5`], reward:{qiPct:0.28}};
        }, next:null}
      ]
    };
  },
  /* 17 · 魔道/豪赌：幽冥赌局 */
  (loc) => ({
    title:'无灯黑棋：用一年阳寿做赌注', tag:'豪赌 · 与魔对弈',
    text:`深巷尽头的一座朱红小楼里，檀香混着血腥味扑面而来。一个穿着玄金宽袍的中年人坐在昏暗的灯下自斟自饮，桌上没有棋盘，只有两枚白骨磨成的骰子。\n\n他见你进来，并不惊讶，反而推过来一只青瓷酒杯：「朋友，来玩一把简单的。赢了你拿走桌上这三百灵石和这块天材地宝；输了……输给我两年的寿数。怎么样，敢不敢伸手？」`,
    choices:[
      {label:'入座！凭手气与眼力掷这一把，赢了便风光离场', sub:'豪赌 · 历时 1 月 · 50% 赢取重金，败则折寿', months:1, run(){
        if(Math.random() < 0.5){ earnStones(300); bagAdd('jade', 4); bagAdd('core', 2); return {text:'你拿起骰子在手心掂了掂，内力微吐震开骰面上一丝极不易察觉的暗纹机关，随即反手一扣——双六朝天！\n\n玄袍中年人盯着骰子看了许久，忽然哈哈大笑，把灵石袋和玉盒一股脑推了过来：「好！好一招内劲透骨！阁下这份胆色和手段，我服！」你收起灵石宝贝大步出门，背后笑声渐渐冷了下去。', gains:['赢得灵石 300、紫晶髓 ×4、妖丹 ×2']}; }
        const cost = 24; state.ageMonths = (state.ageMonths||192) + cost;
        return {text:'骰子撞在木碗里滴溜溜转了半天，最终停在了「一点」。玄袍中年人脸上的笑意瞬间变得残忍而妖异——他枯瘦的手隔空一抓，你只觉得浑身血液倒流，一股看不见的热流从眉心被生生抽走，镜中自己的鬓角竟多出了几缕银丝！\n\n整整两年寿元，就这么没了。你踉跄走出门外，雨丝打在脸上，才知道什么叫「鬼门关前走一遭」。', gains:['折损寿元 2 年'], extraHeart:10};
      }, next:null},
      {label:'转身就走——拿命去赌的钱，赢了也是催命符', sub:'清醒 · 耗时即刻 · 心志坚定', months:0, run(){
        state.daoHeart = state.daoHeart||{type:'未定',score:0}; state.daoHeart.score = (state.daoHeart.score||0) + 5;
        return {text:'你站在门口连脚步都没停，拱手笑道：「我的命金贵，不赌。」身后传来一声带着怒意的冷哼，一股阴风卷着碎瓷片直袭你的后心，被你头也不回地反手一剑斩落！\n\n走出巷口，你长出一口气——拒绝诱惑，有时候比拼死一搏更需要勇气。', gains:['道心 +5，道心澄明'], reward:{heartDemon:-8}};
      }, next:null}
    ]
  })
];

function buildMingtuGeneralScene(idx, loc, friend, lover, fixedId, replayMeta){
  const raw = GENERAL_TEMPLATES[idx](loc, friend, lover);
  const id = fixedId || ('gen_' + Date.now().toString(36) + '_' + (genSeq++));
  const choices = raw.choices.map(c => ({
    label: c.label, sub: c.sub, months: c.months, next: c.next,
    when: (c._needUnlock || c._needTalent || c._needTag) ? (st) => (!c._needUnlock || D.isUnlocked(c._needUnlock, st)) && (!c._needTalent || !window.V5Talents || window.V5Talents.has(st, c._needTalent)) && (!c._needTag || !window.V5Talents || window.V5Talents.hasTag(st, c._needTag)) : undefined,
    run(){
      const r = c.run() || {text:'岁月流转。'};
      const res = typeof r === 'string' ? {text:r} : {...r};
      const gains = Array.isArray(res.gains) ? res.gains.slice() : [];
      if(res.insightGain){ ensureV34(state).insight += res.insightGain; gains.push(`悟性 +${res.insightGain}`); }
      if(res.hurtPct){ const d = Math.round(stats().maxHp*res.hurtPct); state.hp = Math.max(1, state.hp-d); gains.push(`重伤气血 -${d}`); }
      if(res.hurtHp){ state.hp = Math.max(1, state.hp - res.hurtHp); }
      if(res.lifeCostMonths){ state.ageMonths = (state.ageMonths||192) + res.lifeCostMonths; gains.push(`额外折寿 ${Math.round(res.lifeCostMonths/12*10)/10} 年`); }
      if(res.qiGainPct){ addQi(Math.round(qiMax()*res.qiGainPct)); gains.push('真元恢复与反哺修为'); }
      if(res.heartLoss){ state.heartDemon = Math.max(0, (state.heartDemon||0)+res.heartLoss); gains.push('道心坚定，心魔尽去'); }
      if(res.npcFavorSingle && res.npcFavorSingle.id){ const n=(state.npcs||[]).find(x=>x.id===res.npcFavorSingle.id); if(n) n.favor=Math.max(-100,Math.min(100,(n.favor||0)+res.npcFavorSingle.delta)); }
      return {...res, gains};
    }
  }));
  return {id, title:raw.title, tag:raw.tag || '红尘万象', artKey:raw.artKey || '', realmHint:raw.realmHint || '', text:raw.text, choices, _replay:replayMeta || null};
}
function mingtuGeneralScene(){
  const loc = V3.getLoc(state.currentLoc)?.name || '青溪城';
  const lover = (state.partners||[]).map(id=>(state.npcs||[]).find(n=>n.id===id)).find(n=>n&&n.alive) || null;
  const friend = (state.npcs||[]).filter(n=>n.alive && n.favor>=25).slice(-1)[0] || D.ensureStoryNpc('zhou');
  const m = D.ensureMingTu(state);
  m.recentGen = Array.isArray(m.recentGen) ? m.recentGen : [];
  const has = id => D.isUnlocked(id);
  // 未解锁玩法对应的「补缘短章」索引（放在数组末尾，索引固定不漂移）
  const boostMap = {};
  if(!has('pet')) boostMap[6] = 12;        // 青溪雪夜：灵宠阿白
  if(!has('garden')) boostMap[7] = 11;      // 古墓幽兰：灵植园圃
  if(!has('ming')) boostMap[8] = 10;        // 天桥琴师：命盘星象
  if(!has('abode')) boostMap[9] = 8;        // 桂花老宅：雅居
  if(!has('alchemy') && !has('market')) boostMap[10] = 9;  // 行脚药商
  if(!has('identity')) boostMap[11] = 9;    // 招工红纸：百业
  if(!has('bounty') && !has('sect')) boostMap[12] = 9;     // 黑风带刀客：悬赏
  if(!has('exploreSecret')) boostMap[13] = V3.destiny.remainYears(state) < 25 ? 14 : 7;  // 子时鬼市：延寿
  if(!has('customCraft')) boostMap[14] = 9; // 铁匠铺：画符炼器
  if(!has('travel')) boostMap[15] = 8;      // 龙门黑店（荒漠远行）：远行可能（短章内补）
  const pool = [];
  GENERAL_TEMPLATES.forEach((_, i) => {
    if(m.recentGen.includes(i)) return;
    const w = 10 + (boostMap[i]||0);
    for(let k=0;k<w;k++) pool.push(i);
  });
  const idx = pool.length ? pool[Math.floor(Math.random()*pool.length)] : Math.floor(Math.random()*GENERAL_TEMPLATES.length);
  m.recentGen = [...m.recentGen.filter(x => x !== idx), idx].slice(-4);
  return buildMingtuGeneralScene(idx, loc, friend, lover, null, {kind:'mingtuGeneral', idx, loc, friendId:friend.id, loverId:lover?lover.id:null});
}
V3.mingtuGeneralScene = mingtuGeneralScene;
D.registerSceneFactory('mingtuGeneral', meta => {
  const friend = (state.npcs||[]).find(n=>n.id===meta.friendId) || D.ensureStoryNpc('zhou');
  const lover = meta.loverId ? ((state.npcs||[]).find(n=>n.id===meta.loverId && n.alive) || null) : null;
  const id = state.mingTu && state.mingTu.active;
  return buildMingtuGeneralScene(meta.idx, meta.loc, friend, lover, id || undefined, meta);
});

function buildHeirIntroScene(meta){
  const introId = meta.id;
  const openText = `灵堂里的白幡还没有撤去，先代家主「${meta.prevName}」的灵位前香火正盛。\n\n上一任主人从炼气微末走到【${meta.prevRealm}】，在人间活了 ${meta.prevAge} 年，经历了 ${meta.prevCount} 段刻骨铭心的故事，点亮了 ${meta.unlockCount} 门人间百艺。如今，这些产业、人脉、书卷和那些没来得及走完的路，都交到了你这个${meta.label}的手上。\n\n镜子里是一张年轻的面孔。世界还是那个世界，故人大多还在——只是看着你这张脸，有人会露出恍如隔世的神情。这一世，你要带着祖辈留下的火种，走出什么样的道？`;
  const choices = [
    {label:`推开家门，走进先辈当年走过的山河（开启继承者人生）`, sub:'薪火续燃 · 保留全部已解锁玩法与人间产业', months:0, run(){
      return {text:`你对着灵位磕了三个头，起身将那枚尚有余温的家主玉佩系在腰间。\n\n门外阳光正烈，街市喧嚣如旧。你翻开先辈留下的命途手札，第一页写着一行字：「寿元有价，缘分无价。孩子，别怕慢，别怕死，只怕这辈子没认真活过。」`, gains:['寿元福泽底蕴 +' + meta.lifeBonus + ' 年', `继承 ${meta.unlockCount} 项人间玩法`]};
    }, next:null}
  ];
  return {id:introId, title:meta.title, tag:`传承 · ${meta.label}`, text:openText, choices, _replay:meta};
}
D.registerSceneFactory('heirIntro', meta => buildHeirIntroScene(meta));

function buildRebirthIntroScene(meta){
  const origIntro = D.SCENES.intro_rain;
  const text = `你又闻到了那股潮湿的土腥味。\n\n还是那座漏雨的山神庙，还是那一年那场下不完的大雨。神像后的油布包、庙门外翻倒的骡车、那个抱着青铜丹炉咳嗽的白发老头……一切都和 ${meta.oldAge} 岁那一年、也是你「上辈子」的起点一模一样。\n\n不同的是，这次你睁开眼睛时，脑海里装着前世整整 ${meta.oldAge} 年的记忆——你记得后来丹会上的明枪暗箭，记得桥头那盏温暖的琉璃灯，也记得大限将至时铜镜里自己满头的白发。\n\n这一世，你带着宿慧（悟性初始 ${meta.insight}，先天寿元底蕴 +${meta.giftYears} 年，以及前世苦学的手艺）重新站在了这个三岔路口。`;
  const cloneChoices = origIntro.choices.filter(c => !c.when || c.when(state)).map((c, i) => ({
    label:c.label, sub:c.sub+' · 宿慧已知因果', months:c.months, next:c.next,
    run(){
      const r = c.run(state);
      if(r && typeof r==='object') r.text = '【宿慧灵光】' + (r.text||'') + '\n\n前世的情景与今生的选择在脑海里重叠，这一次，你的眼底比从前多了几分从容。';
      return r;
    }
  }));
  return {id:meta.id, title:'重返山神庙：前世雨夜又重来', tag:`第 ${meta.reincarnations+1} 世 · 轮回宿慧`, text, choices:cloneChoices, _replay:meta};
}
D.registerSceneFactory('rebirthIntro', meta => buildRebirthIntroScene(meta));
function buildFreeRebirthScene(meta){
  const text = `${meta.locName}的春风拂过你的面颊，你睁开眼睛，指尖仍是少年人的柔软。\n\n第 ${meta.reincarnations + 1} 世了。前世走到 ${meta.oldAge} 岁的那些荣光与遗憾，都化作脑海里澄明的宿慧。你没有急着去赶赴任何一个预设的旧局——天地辽阔，故人的后代在这座城里开起了新的铺子，茶楼里的说书人正拍着醒木，门外长街一眼望不到头。\n\n这一世从哪一天、哪条街、哪一门手艺走起，全由你此刻的心意。`;
  return {
    id:meta.id, title:`再入红尘 · 第 ${meta.reincarnations + 1} 世初醒`, tag:'轮回宿慧 · 自由探索', text,
    choices:[
      {label:'先去逛逛如今的街市，看看这一世的人间有什么新鲜行当', sub:'入市长见识 · 灵石与人脉', months:1,
        run(){ earnStones(60); D.unlockFeature('market','转世后逛街市，替掌柜掌眼结下商缘'); if(window.V55Story) window.V55Story.unlockTab(state,'bag','街市掌柜塞来六十枚灵石'); return {text:`街市比记忆中更热闹了。你凭着前世练就的眼力替一位掌柜掌了回眼，对方硬塞给你六十枚灵石作谢礼。`, gains:['灵石 +60']}; }, next:null},
      {label:'寻一处僻静院子闭门参悟，把前世宿慧化作修为', sub:'宿慧冲关 · 修为 +40%', months:2,
        run(){ addQi(Math.round(qiMax()*0.4)); if(window.V55Story) window.V55Story.unlockTab(state,'cult','转世后闭门两月，把宿慧化回吐纳'); return {text:`前世的功法口诀在你识海里一遍遍流过，去芜存菁。不过两月光景，你的修为已逼近了这一层的大圆满关口。`, gains:['修为大幅增长'], extraHeart:-5}; }, next:null},
      {label:'去故人旧居门前站一站，看这一世他们过得好不好', sub:'访旧缘 · 故人好感与善缘', months:1,
        run(){ const n=D.ensureStoryNpc('lin'); n.favor=Math.min(100,(n.favor||0)+10); D.unlockFeature('people','转世后重访故人旧居，重新结下人情'); if(window.V55Story) window.V55Story.unlockTab(state,'bag','故人旧居门前拾回一枚旧物'); return {text:`你远远望见${n.name}正从巷口走过——这一世的TA还不认得你，但擦肩而过时，TA下意识回头看了你一眼，像是想起了什么久远的梦。`, gains:[`${n.name}好感 +10`,'善缘 +5'], reward:{good:5}}; }, next:null}
    ],
    _replay:{kind:'rebirthFree', id:meta.id, locName:meta.locName, oldAge:meta.oldAge, giftYears:meta.giftYears, reincarnations:meta.reincarnations}
  };
}
D.registerSceneFactory('rebirthFree', meta => buildFreeRebirthScene(meta));

/* ==================== 十五、命途模式的开启、迁移、传承与轮回 ==================== */
function resetForNewLifeFlags(){
  state.mortalV4 = true;
  state.immortalLife = false;
  state.unlock40 = {};
  state.v6Discovery = { found:{}, introduced:{} };
  state.v55Tabs = {mingtu:{at:state.worldMonths||1,age:0,via:'命途本卷'}};
  state.v55Story = null;
  if(state.flags){ delete state.flags.knowBurnLife; }
  state.mortalDead = false;
  state._deathRecorded = false;
  state.v4DoomGraceMonths = 0;
  state.lifespanBonusYears = 0;
  state.mingTu = {queue:[], active:null, introId:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99, fracMonths:0, freeMode:true, introSeen:true};
  if(state.v34) state.v34.introId = null;
  state.cultModeAuto = false;
  ensureV34(state);
}

function buildFreeStartScene(meta){
  const locName = meta.locName || '青石城';
  const id = meta.id || 'free_start_1';
  const text = `晨雾还未散尽，你背着简单的行囊踏进了${locName}。\n\n街边炊饼的热气混着茶汤香扑面而来，牙行的伙计站在门口高声报着今日的米价与药草行市；远处的官道上，南来北往的商队扬起初升的太阳。没有人给你安排好非走不可的路，也没有从天而降的重任——这方天地虽然寿数有尽，但市井烟火、山川秘境、仙缘杀机，此刻都真真实实地摊开在你眼前。\n\n你摸了摸怀里的几枚碎灵石，决定先在${locName}的街头走一走。`;
  const choices = [
    {label:'去市井茶肆坐坐，听听南来北往的风声与人情', sub:'结识故人 · 打听到城里外的消息', months:1,
      run(){ const z=D.ensureStoryNpc('zhou'); z.favor=Math.min(100,(z.favor||0)+6); D.unlockFeature('people','初到城里，在茶肆结识周青囊'); if(window.V55Story) window.V55Story.unlockTab(state,'bag','茶肆里收下第一包草药'); return {text:`茶肆里人声鼎沸。跑堂的老茶博士一眼看出你面生，多送了一碟瓜子。\n\n邻桌一个正在为炉温发愁的白发丹师——周青囊，跟你聊起了城南药铺收赤血芝的价钱，末了拍拍你的肩：“后生，看你脚步稳，是个能吃苦的。往后缺药材，可以来寻我。”`, gains:['结识周青囊 · 好感 +6','获得江湖消息线索'], bag:{herb:3}, extraHeart:-2}; }, next:null},
    {label:'出城门入山野，亲自采几味草药看看地形', sub:'山野历练 · 得灵草与玄铁', months:2,
      run(){ D.unlockFeature('explore','初到' + locName + '，独自走进城外山野'); if(window.V55Story) window.V55Story.unlockTab(state,'bag','山野归来，衣袋里装着草药与玄铁'); return {text:`你顺着樵夫踩出的小路钻进${locName}外的山野。晨露打湿了衣角，石缝里却生着几株品相极佳的青灵草，溪底的乱石间还夹着两块黑沉沉的好铁。\n\n山里风清，你的呼吸也慢了下来——大道不在天上，就在脚下这一步一步里。`, gains:['青灵草 ×4','玄铁 ×2'], bag:{herb:4, ore:2}, extraQi:0.12}; }, next:null},
    {label:'寻一间干净的静室打坐吐纳，先把根基打牢', sub:'静心修行 · 修为增进、心魔平息', months:2,
      run(){ addQi(Math.round(qiMax()*0.38)); if(window.V55Story) window.V55Story.unlockTab(state,'cult','初到' + locName + '，第一次关门吐纳'); return {text:`你租下一间临街的小静室，把门窗关好，五心向天。\n\n引气诀在体内缓缓转了十二周天。周遭天地灵气虽不算浓郁，却极干净，一缕缕沉入气海。你隐约摸到下一层修为的门槛，心里前所未有的踏实。`, gains:['修为 +38% 当前层上限','心境澄明'], extraHeart:-4}; }, next:null},
    {label:'去牙行与商队档口转转，看看各地货物行情', sub:'跑商初窥 · 得商路消息与灵石', months:1,
      run(){ earnStones(45); D.unlockFeature('market','初到' + locName + '，在牙行看懂南北差价'); if(window.V55Story) window.V55Story.unlockTab(state,'bag','牙行老行商塞来一枚铜筹码'); return {text:`牙行的墙上贴满了各城收购榜。你一页页看下来，发现同样一包赤血芝，在山脚药乡和大城里的价钱竟能差出一倍还多。\n\n一位跑惯了南北的老行商见你看得入神，丢给你一枚铜筹码当彩头：“后生，跑商赚的是眼光和脚力，可不是在同一家铺子里左手倒右手。”`, gains:['灵石 +45','获赠商道手抄单'], reward:{stones:0}}; }, next:null}
  ];
  return {id, title:`落脚 · 初到${locName}`, tag:'自由探索 · 人间入世', text, choices, next:null, freeStart:true, _replay:{kind:'freeStart', id, locName}};
}
D.registerSceneFactory('freeStart', meta => buildFreeStartScene(meta));

function inferLegacyUnlocks(s){
  const u = {explore:true};
  const via = '往昔岁月的旧因缘（老存档继承）';
  const mark = id => { u[id] = {at:s.worldMonths||1, age:Math.floor((s.ageMonths||216)/12), via}; };
  if((s.stats?.crafts||0)>0 || countBag('qiPill')>=2) mark('alchemy');
  if((s.stats?.explores||0)>0 || Object.keys(s.identities||{}).length>0) mark('explore');
  if((s.chronicle||[]).some(c=>c.category==='远行游历' || /启程|游历/.test(c.text||'')) || s.flags?.hasMap) mark('travel');
  if((s.caveLevels?.field||1)>1) mark('farm');
  if(Object.keys(s.pets?.list||{}).length || (s.pets?.list||[]).length) mark('pet');
  if(Object.keys(s.npcsMet||{}).length>2 || (s.npcs||[]).some(n=>n.met) || (s.partners||[]).length) mark('people');
  if(s.identities && Object.keys(s.identities).length) mark('identity');
  if(s.sect && s.sect!=='wanderer') mark('sect');
  if(s.mingge || s.mingTu) mark('ming');
  if(s.homeLoc && (s.customItems||[]).length) mark('customCraft');
  if((s.standing?.righteous||0)>25 || (s.standing?.demonic||0)>25) mark('rep');
  if(s.lifePills>0) mark('exploreSecret');
  return u;
}

function migrateLegacy(mode, opts){
  opts = opts || {};
  if(!state || !state.created) return {ok:false};
  ensureV34(state);
  if(mode === 'fresh'){
    try { localStorage.setItem('cy_v34_legacy_save_backup', JSON.stringify(state)); } catch(_){}
    const keepName = opts.name || state.name;
    const keepRoot = opts.rootId || state.rootId, keepOrigin = state.originId;
    startFreshCharacter({name:keepName, rootId:keepRoot, originId:keepOrigin, skipReset:true});
    state.flags = Object.assign({}, state.flags, {rebornFromLegacy:true});
    return {ok:true, fresh:true};
  }
  // mode === 'story'：以当前角色继续命途人生
  state.mortalV4 = true;
  state.immortalLife = false;
  state.mortalDead = false;
  state._deathRecorded = false;
  state.unlock40 = inferLegacyUnlocks(state);
  D.ensureMingTu(state);
  state.mingTu.seen = {};
  // 不让序章再重播，若尚未有 active 则走正常剧情池（优先未解锁玩法链）
  state.mingTu.active = null;
  state.mingTu.queue = [];
  const maxY = D.lifeMaxYears(state);
  const curY = state.ageMonths/12;
  if(curY > maxY * 0.85){
    state.ageMonths = Math.round(maxY * 0.45 * 12);
    state.flags = state.flags||{}; state.flags.fateRewrittenNote = true;
  }
  if(state.mingTu.lastResult) state.mingTu.lastResult = null;
  D.pushBookEntry(state, {type:'mig', title:'命途重开：旧人新命', choice:`时年 ${Math.floor(state.ageMonths/12)} 岁，踏上命途书卷`, text:`前尘往事并未消散，只是这一页起，天地以「命途」相待。你发现自己身上还剩多少春秋，第一次变得如此清晰可感。`, summary:'开启命途人生'});
  saveState();
  currentTab = 'mingtu';
  renderGame();
  return {ok:true, migrated:true};
}

function startFreshCharacter(opts){
  opts = opts || {};
  const prevSeed = state && state.created ? 'none' : 'none';
  // 调用原版 startNewLife（传 _forceNewLife:true 跳过二次确认弹窗，由我们自己的确认流程负责）
  const origSnl = V3.startNewLife;
  const keepSect = null;
  if(typeof startNewLife === 'function' || origSnl){
    // 注意：这里调用 window.__v34StartNewLifeBase（在下方保存的最纯净版本），避免循环
    (window.__v34StartNewLifeBase || V3.startNewLife)({
      name: opts.name, originId: opts.originId || 'farm', rootId: opts.rootId, seed: opts.seed,
      showIntro:false, soundOn: state?.soundOn !== false, _forceNewLife:true
    });
  }
  resetForNewLifeFlags();
  if(opts.originId) state.originId = opts.originId;
  if(opts.rootId) state.rootId = opts.rootId;
  const askedAge = opts.startAge === undefined || opts.startAge === null || opts.startAge === '' ? 0 : Number(opts.startAge);
  const startAge = [0,16,30,50].includes(askedAge) ? askedAge : 0;
  state.ageMonths = startAge * 12;
  try { if(window.V6Origin) window.V6Origin.beginLife(state,{seed:opts.lifeSeed, force:true, generation:(state.reincarnations||0)+1}); } catch(_){}
  try { const st = stats(); state.hp = st.maxHp; state.mp = st.maxMp; } catch(_){}
  if(startAge === 0 && window.V55Story){
    window.V55Story.startLife(state,{age:0});
  }else if(startAge === 16 && state.mingTu){
    if(window.V55Story) window.V55Story.resetLife(state,{age:16});
    const locName = (V3.getLoc(state.currentLoc)||{}).name || '青石城';
    const sc = buildFreeStartScene({id:(V3.v55Id ? V3.v55Id('free_start') : 'free_start_'+(state.worldMonths||1)), locName});
    D.materializeGeneralScene(sc);
    state.mingTu.active = sc.id;
  }else if(startAge >= 30 && window.V53World){
    if(window.V55Story) window.V55Story.resetLife(state,{age:startAge});
    window.V53World.applyLateStart(state, startAge);
  }
  state.currentTabLock = true;
  currentTab = 'mingtu';
  if(typeof ui !== 'undefined') { ui.cultView = 'main'; ui.travelView = 'map'; }
  $('#modalRoot').innerHTML = '';
  const tb = document.getElementById('toastBox'); if(tb) tb.innerHTML = '';
  saveAndHeader();
  renderGame();
  sound('break');
  return {ok:true, name:state.name};
}

// 保存当前最内层基础 startNewLife 供开新档直接调用
window.__v34StartNewLifeBase = V3.startNewLife;

// 包装 createDefaultState 保持不变（由 startNewLife 底层调用），在 startNewLife 全链路外再兜底
const _prevSnlV34 = V3.startNewLife;
V3.startNewLife = function(opts){
  opts = opts || {};
  if(opts._v34SkipWrap) return _prevSnlV34(opts);
  const r = _prevSnlV34(Object.assign({}, opts, {_forceNewLife: opts._forceNewLife}));
  // 若真正新建了角色（没有被确认框拦下），把状态切为 v4 命途
  if(state && state.created && state.mortalV4 !== true && (!opts._legacyMode)){
    resetForNewLifeFlags();
    currentTab = 'mingtu';
    if(typeof ui !== 'undefined') ui.cultView = 'main';
    saveState();
    setTimeout(()=>{ try{ renderGame(); }catch(_){} }, 0);
  }
  return r;
};
window.startNewLife = V3.startNewLife;
try { startNewLife = window.startNewLife; } catch(_){}

// 钩子拦截 startNewGame 调用的底层 applyOriginToFresh / ensureWorldInitialized，双重保险
const _ensureWorldV34 = V3.ensureWorldInitialized;
if(typeof _ensureWorldV34 === 'function'){
  V3.ensureWorldInitialized = function(s){
    const r = _ensureWorldV34(s);
    if(s && s.created && s === state && !s.mortalV4 && !s._v34Importing && !window.__v4BuildingLegacyImport){
      resetForNewLifeFlags();
    }
    return r;
  };
}
// startNewGame 原版会 showIntro:true 弹旧开场 modal：在 UI 层自动清理 originIntro
const _startNewGameV34 = window.startNewGame;
window.startNewGame = function(){
  if(state && state.created && !window.__v4ConfirmNewLifeDirect){
    // 走带确认的 startNewLife（v321 已包装确认）
    return V3.startNewLife({name:state.name, originId:state.originId, rootId:state.rootId, _forceNewLife:false});
  }
  return _startNewGameV34 ? _startNewGameV34() : V3.startNewLife({});
};
try { startNewGame = window.startNewGame; } catch(_){}

/* 薪火传承：完整保留解锁玩法、道统书卷与世界岁月 */
function continueLegacy(heirKey, opts){
  opts = opts || {};
  if(!state) return {ok:false};
  const dynastySnap = window.V6Dynasty && V6Dynasty.snapshotForSuccession ? V6Dynasty.snapshotForSuccession(state) : null;
  const prev = {
    unlock40: JSON.parse(JSON.stringify(state.unlock40||{})),
    mingTu: JSON.parse(JSON.stringify(state.mingTu||{})),
    v34: JSON.parse(JSON.stringify(state.v34||{})),
    lifeBonus: Math.round((state.lifespanBonusYears||0)*0.4),
    blessings: (state.flags?.blessLegacy||0),
    prevName: state.name, prevAge: Math.floor((state.ageMonths||0)/12),
    prevRealm: realmTitle(state), prevCount: (state.mingTu?.book||[]).length,
    partnerIds: [...(state.partners||[])], discipleIds: [...(state.disciples||[])]
  };
  // 若选择的继承人不在世，回退到孩子或弟子
  let useKey = heirKey;
  if(useKey && useKey !== 'child'){
    const n = (state.npcs||[]).find(x=>x.id===useKey);
    if(!n || !n.alive){
      const fallback = (state.partners||[]).concat(state.disciples||[]).find(id=>{const x=(state.npcs||[]).find(y=>y.id===id);return x&&x.alive;});
      useKey = fallback || 'child';
    }
  }else if(useKey === 'child'){
    // 找一个道侣或弟子名字作血脉呼应更好，底层 child 即可
  }
  const r = V3.continueAsHeir(useKey, {name: opts.name});
  if(!r || r.ok === false) return r || {ok:false};

  // 恢复世界与家业的延续（底层 continueAsHeir 保留了 worldMonths，我们再恢复解锁与书卷）
  state.mortalV4 = true;
  state.immortalLife = false;
  state.mortalDead = false;
  state._deathRecorded = false;
  state.v4DoomGraceMonths = 0;
  state.ageMonths = 0;
  state.v6Discovery = { found:{}, introduced:{} };
  try { if(window.V6Origin) window.V6Origin.beginLife(state,{seed:opts.lifeSeed, force:true, generation:state.generation||2}); } catch(_){}
  state.unlock40 = prev.unlock40;
  if(window.V55Story){
    window.V55Story.ensureTabs(state);
    window.V55Story.unlockTab(state,'cult','继承了先辈的修行法门');
    window.V55Story.unlockTab(state,'bag','继承了先辈的行囊');
    if(Object.keys(state.unlock40).length) window.V55Story.unlockTab(state,'renjian','继承了先辈结下的人间因缘');
  }
  state.v34 = prev.v34;
  ensureV34(state);
  state.lifespanBonusYears = prev.lifeBonus + prev.blessings*5;
  const keepBook = (prev.mingTu.book||[]).slice(0, 120);
  const label = useKey === 'child' ? '血脉后裔' : '衣钵传人';
  state.mingTu = {
    queue:[], active:null, seen:prev.mingTu.seen||{}, lastResult:null,
    book: keepBook, unlockedFeed:[], lastUrgentMonth:-99, fracMonths:0, freeMode:true, introSeen:true
  };
  let introId = '';
  if(window.V55Story && typeof V55Story.startLife === 'function'){
    const started = V55Story.startLife(state, { age:0, salt:'heir:' + (state.generation||2) + ':' + state.worldMonths, generation:state.generation||2 });
    introId = started && started.storyId || state.mingTu.active || '';
    const sc = introId && D.currentScene ? D.currentScene() : null;
    const heirId = V3.v55Id ? V3.v55Id('gen_heir',state) : 'gen_heir_' + (state.worldMonths||1);
    if(sc){
      sc.id = heirId;
      if(sc._replay) sc._replay.id = heirId;
      D.materializeGeneralScene(sc);
      state.mingTu.active = heirId;
      introId = heirId;
    }
  }
  try { if(window.V6Dynasty && V6Dynasty.afterSuccession) V6Dynasty.afterSuccession(state, dynastySnap, opts); } catch(_){}
  if(!introId){
    introId = V3.v55Id ? V3.v55Id('gen_heir',state) : 'gen_heir_' + (state.worldMonths||1);
    D.materializeGeneralScene(buildHeirIntroScene({
      kind:'heirIntro', id:introId, title:`薪火相传 · 第 ${state.generation||2} 代登场`, label,
      prevName:prev.prevName, prevRealm:prev.prevRealm, prevAge:prev.prevAge, prevCount:prev.prevCount,
      unlockCount:Object.keys(prev.unlock40).length, lifeBonus:state.lifespanBonusYears
    }));
    state.mingTu.active = introId;
  }
  state.flags = state.flags||{}; state.flags.blessLegacy = 0;
  D.pushBookEntry(state, {type:'inherit', title:`薪火相传：${prev.prevName} → ${state.name}`, choice:label, text:`先辈 ${prev.prevName} 于 ${prev.prevAge} 岁坐化后，你以${label}「${state.name}」之身继承了全部人间百艺与家业。`, summary:`第 ${state.generation||2} 代接过命途`});
  currentTab = 'mingtu';
  $('#modalRoot').innerHTML = '';
  saveState(); renderGame(); sound('break');
  return {ok:true, name:state.name, generation:state.generation||2};
}

/* 转世重修：宿慧与先天寿元相随，重入红尘自由探索 */
function reincarnateV4(opts){
  opts = opts || {};
  const old = {
    originId:state.originId, name:state.name, realm:state.realm, layer:state.layer, age:Math.floor((state.ageMonths||0)/12),
    bookCount:(state.mingTu?.book||[]).length, unlock40:Object.assign({}, state.unlock40),
    reincarnations:(state.reincarnations||0)+1, soundOn:state.soundOn!==false,
    endings:[...(state.endings||[])], achievements:[...(state.achievements||[])],
    titles:[...(state.titles||[])]
  };
  const name = String(opts.name|| (old.name.slice(0,1)+'念初')).trim().slice(0,10) || '念初';
  const rootId = ROOTS.some(r=>r.id===opts.rootId) ? opts.rootId : 'triple';
  const talent = ['swordBone','danHeart','chaosSeed'].includes(opts.talentId) ? opts.talentId : 'danHeart';
  // 世界继续流转：记住旧世界参数
  const worldKeep = {
    worldMonths:state.worldMonths, worldSeed:state.worldSeed, chronicle:state.chronicle, rumors:state.rumors,
    worldFactions:state.worldFactions, worldTrend:state.worldTrend, rules:state.rules, npcs:state.npcs
  };
  // 先标记避免包装器干扰
  window.__v4Importing = true;
  try {
    if(typeof V3.startNewLife === 'function'){
      const base = _prevSnlV34 || V3.startNewLife;
      base({name, rootId, originId:'farm', seed: worldKeep.worldSeed, showIntro:false, soundOn:old.soundOn, _forceNewLife:true, _v34SkipWrap:true});
    }
  } finally { window.__v4Importing = false; }
  // 恢复世界岁月与故人名册（故人还在世上变老！）
  Object.assign(state, {
    worldMonths:worldKeep.worldMonths||1, worldSeed:worldKeep.worldSeed, chronicle:worldKeep.chronicle||[],
    rumors:worldKeep.rumors||[], worldFactions:worldKeep.worldFactions, worldTrend:worldKeep.worldTrend,
    rules:worldKeep.rules, npcs:worldKeep.npcs||[]
  });
  state.reincarnations = old.reincarnations;
  state.endings = old.endings; state.achievements = old.achievements;
  state.titles = Array.from(new Set([...(state.titles||[]), '轮回宿慧', '三世为人']));
  state.legacyTalent = talent;
  const askedAge = opts.startAge === undefined || opts.startAge === null || opts.startAge === '' ? 0 : Number(opts.startAge);
  const startAge = [0,16,30,50].includes(askedAge) ? askedAge : 0;
  state.ageMonths = startAge * 12;
  // 先天寿元底蕴：根据前世境界赐予 +12 ~ +50 年
  const giftYears = Math.min(50, 12 + old.realm*5 + Math.floor(old.layer/2));
  state.lifespanBonusYears = giftYears;
  state.unlock40 = {};
  state.mortalV4 = true; state.immortalLife = false; state.mortalDead = false; state._deathRecorded = false;
  state.v6Discovery = { found:{}, introduced:{} };
  try { if(window.V6Origin) window.V6Origin.beginLife(state,{seed:opts.lifeSeed, force:true, generation:old.reincarnations}); } catch(_){}
  ensureV34(state);
  const v = ensureV34(state);
  v.insight = Math.min(40, 15 + old.realm*4);
  state.mingTu = {queue:[], active:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99, fracMonths:0, freeMode:true, introSeen:true};
  const locName = (V3.getLoc(state.currentLoc)||{}).name || '青石城';
  let rbId = '';
  if(startAge === 0 && window.V55Story){
    const started = window.V55Story.startLife(state,{age:0,reincarnated:true,oldAge:old.age,giftYears,salt:'rebirth:'+old.reincarnations+':'+state.worldMonths});
    rbId = started.storyId || '';
  }else if(startAge === 16){
    if(window.V55Story) window.V55Story.resetLife(state,{age:16,salt:'rebirth16:'+old.reincarnations});
    rbId = V3.v55Id ? V3.v55Id('gen_rebirth_free',state) : 'gen_rebirth_free_' + old.reincarnations;
    const rbScene = buildFreeRebirthScene({id:rbId, locName, oldAge:old.age, giftYears, reincarnations:old.reincarnations});
    D.materializeGeneralScene(rbScene);
    state.mingTu.active = rbId;
  }else if(window.V53World){
    if(window.V55Story) window.V55Story.resetLife(state,{age:startAge,salt:'rebirth'+startAge+':'+old.reincarnations});
    window.V53World.applyLateStart(state,startAge);
    rbId = state.mingTu.active || '';
  }
  D.pushBookEntry(state, {type:'rebirth', title:`第 ${old.reincarnations+1} 世轮回开启`, choice:`前世${old.prevName||old.name}享年 ${old.age} 岁，携宿慧重生`, text:`前世历经 ${old.bookCount} 章故事后坐化。这一世你带着 ${giftYears} 年先天寿元与宿慧重入红尘。`, summary:'带着前世记忆重活一世'});
  window.__v4LastRebirthId = rbId;
  currentTab = 'mingtu';
  $('#modalRoot').innerHTML = '';
  saveState(); renderGame(); sound('break');
  return {ok:true, giftYears, name:state.name};
}

function toggleMortalMode(enable){
  if(!state) return false;
  if(enable){
    state.mortalV4 = true; state.immortalLife = false;
    ensureV34(state);
    currentTab = 'mingtu';
  }else{
    state.mortalV4 = false;
    document.body.classList.remove('v4-on');
    currentTab = 'cult';
  }
  try { if(typeof window.__v4RestoreRender === 'function') window.__v4RestoreRender(); } catch(_){}
  saveState(); renderGame();
  return state.mortalV4;
}
V3.toggleMortalMode = toggleMortalMode;
window.toggleMortalMode = toggleMortalMode;

V3.v4 = {
  STARS, RECIPES_V4, HEATS, CROPS, GARDEN_PLANTS, TRADE_GOODS, JOBS_V4, HOMES_V4, SECT_TASKS, BOUNTY_TYPES, WISH_PRESETS,
  CULT_MODES, starNow, fortuneMul, ensureV34, spendMonths,
  cultivateStep, gainForOnce, closedRetreat, healCultivation, burnLifeArt,
  breakPlanInfo, v4PerformBreak,
  startAlchemy, alchemyPick, renderAlchemyModal, upgradeFurnace, canRefineRecipe, useLifePill,
  plotProgress, plantCrop, tendCrop, harvestCrop, plantGarden, tendGarden,
  petInteract, marketQuote, goodsBuy, goodsSell, upgradeWarehouse, goodsCount,
  refreshBounties, acceptBounty, abandonBounty, executeBounty,
  npcRemainYears, getWishFor, wishProgressText, canDoWish, completeWish, peopleAction,
  drawFortune, burnLifeFate, exploreLocal, startHuntFight, huntMove, huntMoveRaw: huntMove, renderHuntModal,
  craftV4, chooseJob, workJob, sectTask, joinSectV4, sectExchange,
  buyHomeV4, homeRelax, repAction,
  mingtuGeneralScene, migrateLegacy, startFreshCharacter, continueLegacy, reincarnateV4, toggleMortalMode, resetForNewLifeFlags,
  ART_BOOK_V5, learnArt, upgradeArt, v5ArtsList, buildMingtuGeneralScene,
  marketQuote, goodsBuy, goodsSell, upgradeWarehouse, warehouseUpgradeCost, goodsCount, originFactor, cityFactor,
  refreshTradeOrders:tradeOrdersRefresh, tradeOrdersFor, acceptTradeOrder, deliverTradeOrder,
  woundSummary, woundDisplayName, buildFreeStartScene
};
window.V34Systems = V3.v4;
})();
