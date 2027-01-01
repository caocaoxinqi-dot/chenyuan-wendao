(function(){
'use strict';
const V3 = window.V3;
const MORTAL_LIFE_BASE = [120, 220, 380, 650, 1050, 1700, 2800, 4500, 7000];

/* ==================== 一、16 项人间功能：唯有剧情岔路能为你点亮 ==================== */
const FEATURE_DEFS = [
  {id:'explore', name:'山野历练', glyph:'山', cat:'行旅', clue:'离开熟悉的官道，亲自踏入山林之间，自有第一次历练。', unlockHint:'自由入世后随时开放，去市井、山野或秘境随心探索即可。', panel:'explore'},
  {id:'travel', name:'山河舆图', glyph:'图', cat:'行旅', clue:'需要一张地图，或一颗不再安分的心。', unlockHint:'自由入世后随时开放，也可在商船、卜命剧情中取得地图。', go:'travel'},
  {id:'alchemy', name:'丹房炼丹', glyph:'丹', cat:'百艺', clue:'炉火三更，总有人需要一双手替他护住那炉将炸的丹。', unlockHint:'自由入世后随时开放，亦可在护炉、卜命剧情中研习丹道。', panel:'alchemy'},
  {id:'customCraft', name:'炼器画符', glyph:'器', cat:'百艺', clue:'百炼寒铁与朱砂黄纸，只交给沉得下心的匠人。', unlockHint:'自由入世后随时开放，亦可在「寒夜铸剑」中选择研习匠艺。', panel:'craft'},
  {id:'farm', name:'灵田四时', glyph:'田', cat:'洞府', clue:'一方水土养一方人，春种秋收最忌逆天而行。', unlockHint:'置办溪畔荒宅、与周老头开辟药田，或与林晚照共建药圃。', panel:'farm'},
  {id:'garden', name:'灵植园圃', glyph:'植', cat:'洞府', clue:'灵草有灵，非有缘与耐心之人不得见其开花结果。', unlockHint:'救治青溪白狐，或与老村长换得《四时草木谱》。', panel:'garden'},
  {id:'pet', name:'灵宠相伴', glyph:'兽', cat:'洞府', clue:'山野间最干净的信任，换不来也抢不走。', unlockHint:'在「青溪狐债」中真心救下白狐，并在月下选择结下灵宠契约。', panel:'pet'},
  {id:'market', name:'市井跑商', glyph:'商', cat:'百业', clue:'南货北运，低买高卖，价差里藏着刀光也藏着黄金。', unlockHint:'自由入世后随时开放，也可在商路、行船剧情中结识商帮。', panel:'market'},
  {id:'bounty', name:'天机悬赏', glyph:'榜', cat:'百业', clue:'悬红榜下人头攒动，赏格越高，刀越快。', unlockHint:'在黑风岭镖车剧情中护镖立功、卖狐换牌或举报魔宫暗桩。', panel:'bounty'},
  {id:'people', name:'红尘人际', glyph:'友', cat:'人情', clue:'独修大道虽快，却无人与你共看灯花。', unlockHint:'在桥头问姻缘、收下小石头为徒、或灯桥之上结识林晚照。', go:'fate_people'},
  {id:'identity', name:'百业身份', glyph:'份', cat:'百业', clue:'你不只是修士，也可以是郎中、剑客、掌柜或闲云野鹤。', unlockHint:'在山门雪试、黑风岭押镖等谋生剧情中挣下一份江湖身份。', go:'fate_identity'},
  {id:'sect', name:'宗门事务', glyph:'宗', cat:'洞府', clue:'背靠大树好乘凉，入了山门，便多了一层规矩与庇护。', unlockHint:'在山门雪试中拜入剑宗，或为弟子传承立下自家山门。', go:'cave_sect'},
  {id:'ming', name:'命盘星象', glyph:'命', cat:'修行', clue:'命有定数，运有变数；看不见命盘的人，只能被命推着走。', unlockHint:'在「桥头卜命」请陈半瞎替你排开八字命盘。', panel:'ming'},
  {id:'abode', name:'山水雅居', glyph:'宅', cat:'洞府', clue:'修仙修久了，人会忘了屋檐、热茶与炉火的滋味。', unlockHint:'在溪畔荒宅安顿下来，或于宗门执事堂剧情中购置别院。', go:'cave_abode'},
  {id:'rep', name:'名望正魔', glyph:'名', cat:'修行', clue:'江湖人嘴里的你，有时比你以为的自己更陌生。', unlockHint:'在镖车遇袭、百药丹会或幽冥请帖剧情中闯出正名或凶名。', go:'fate_rep'},
  {id:'exploreSecret', name:'延寿秘录', glyph:'寿', cat:'修行', clue:'世间确有逆天延寿之物，只是每一株都要用人命去换。', unlockHint:'开启命盘后结识炼丹或古冢高人，寻得延寿秘方（炼制延寿丹）。', panel:'longevity'}
  ,{id:'baoshu', name:'骨文宝术', glyph:'骨', cat:'百艺', clue:'凶兽骨上天然生有神秘纹络，那是太古凶兽留给后代的神通。', unlockHint:'在大荒凶兽潮或骨文祭坛剧情中参悟第一枚原始宝术符文。', panel:'baoshu'}
  ,{id:'forbidden', name:'禁区探秘', glyph:'禁', cat:'行旅', clue:'地图边缘被朱砂涂黑的地方，连圣地长老都不敢踏足。', unlockHint:'在荒古禁地或生命禁区剧情中活着走出来，掌握禁区生存法则。', panel:'forbidden'}
  ,{id:'dj', name:'帝经参悟', glyph:'经', cat:'修行', clue:'一页残经可压塌山河，真正的大帝古经从不轻易现世。', unlockHint:'在三千道州或圣地藏经阁剧情中夺得帝经残页。', panel:'dj'}
  ,{id:'sourceGamble', name:'源石赌切', glyph:'源', cat:'百业', clue:'石皮之下可能是绝世神源，也可能是一场空欢喜。', unlockHint:'在北原神城源石坊或商道奇缘中结识解石大师。', panel:'sourceGamble'}
  ,{id:'divineWeapon', name:'极道神兵', glyph:'极', cat:'百艺', clue:'以星辰神铁为骨、大帝鲜血淬火，铸一件伴随一生的本命极道器。', unlockHint:'在极道铸兵谷或荒古神金剧情中点燃铸兵神火。', panel:'divineWeapon'}
  ,{id:'geniusBoard', name:'天骄战榜', glyph:'榜', cat:'行旅', clue:'三千道州群雄并起，登上天骄金榜者，万法朝拜。', unlockHint:'在圣地大比或道州天骄争锋剧情中一战成名。', panel:'geniusBoard'}
];

/* 寿元公式：与游戏底层完全统一，保证任何耗时操作都准确扣减寿命 */
function baseLifespanYears(s){
  s = s || state;
  if((s.realm||0) >= 9) return immortalCycleYears(s);
  const base = MORTAL_LIFE_BASE[Math.max(0, Math.min(MORTAL_LIFE_BASE.length-1, s.realm||0))] || 120;
  let bonus = (s.layer||1) * 4 + ((s.daoHeart && s.daoHeart.type==='厚德载物') ? 30 : 0) + ((s.lifespanBonusYears)||0);
  if(window.V5Talents) bonus += window.V5Talents.val(s, 'lifeYears');
  if(s.curseLifeMonths) bonus -= s.curseLifeMonths / 12;
  return base + bonus;
}
function immortalCycleYears(s){
  s = s || state;
  return 3600 + Math.max(0, (s.realm||9) - 9) * 1200 + (s.layer||1) * 60;
}
function isEternalLife(s){
  s = s || state;
  if(!s) return false;
  return s.immortalLife === true;
}
function lifeMaxYears(s){ return isEternalLife(s) ? Infinity : baseLifespanYears(s); }
function ageYears(s){ s=s||state; return Math.floor((s.ageMonths||0)/12); }
function remainYears(s){
  s = s || state;
  if(isEternalLife(s)) return Infinity;
  if((s.realm||0) >= 9){
    const wm = s.worldMonths || 1;
    const tribAt = s.immortalTribMonth || (wm + immortalCycleYears(s) * 12);
    return Math.max(0, +((tribAt - wm) / 12).toFixed(1));
  }
  return Math.max(0, +(lifeMaxYears(s)-((s.ageMonths||0)/12)).toFixed(1));
}
function effectiveLifeMax(s){ s=s||state; const m = lifeMaxYears(s); return isFinite(m) ? +(m + ((s.v4DoomGraceMonths||0)/12)).toFixed(2) : m; }
function effectiveRemainYears(s){ s=s||state; const r = remainYears(s); if(!isFinite(r)) return r; return Math.max(0, +(r + ((s.v4DoomGraceMonths||0)/12)).toFixed(1)); }

/* ==================== 二、工具：NPC 入册、道具与寿元流转 ==================== */
const STORY_NPC_PRESETS = {
  zhou: {name:'周青囊', gender:'男', personality:'执拗', ageYears:58, realmIdx:1, faction:'alchemy', bio:'山神庙里差点炸炉的落魄丹师，脾气又臭又硬，唯独舍不得炉火烧尽。', metAt:'山神庙丹炉案', likes:['灵草','丹方']},
  lin: {name:'林晚照', gender:'女', personality:'清冷', ageYears:19, realmIdx:0, layer:5, faction:'sword', compat:68, favor:25, bio:'青竹山下来的女剑修，剑穗上挂着一盏小小的琉璃灯。话不多，剑极快。', metAt:'灯下相逢', likes:['剑器','清茶']},
  blind: {name:'陈半瞎', gender:'男', personality:'诙谐', ageYears:71, realmIdx:2, faction:'wanderer', bio:'桥头摆摊算命的老瞎子，据说年轻时替一位仙人批过命。', metAt:'桥头卜命'},
  han: {name:'韩铁山', gender:'男', personality:'豪爽', ageYears:36, realmIdx:1, layer:3, faction:'wanderer', bio:'镇远镖局总镖头，一身横练功夫，最讲义气。', metAt:'黑风岭镖车'},
  fox: {name:'阿白', gender:'女', personality:'灵慧', ageYears:12, realmIdx:0, layer:8, faction:'yaoling', bio:'青溪边的白狐，眼睛像琥珀。你曾在一副捕兽夹下救过它。', metAt:'青溪狐债', likes:['灵果','草药']},
  kid: {name:'小石头', gender:'男', personality:'倔强', ageYears:11, realmIdx:0, layer:1, faction:'wanderer', bio:'雪夜敲你房门的流浪儿，手冻得通红也不肯喊冷。', metAt:'雪夜收徒'},
  demon: {name:'夜红绡', gender:'女', personality:'桀骜', ageYears:29, realmIdx:2, layer:6, faction:'demon', bio:'幽冥魔宫红衣使者，笑起来像刀锋舔血，最恨正道虚礼。', metAt:'幽冥请帖'}
};

function ensureStoryNpc(key, data){
  data = data || STORY_NPC_PRESETS[key] || {name:key};
  state.npcs = state.npcs || [];
  let n = state.npcs.find(x => x.storyKey === key || x.id === ('npc_story_' + key));
  if(n) return n;
  const realmIdx = data.realmIdx !== undefined ? data.realmIdx : Math.min(4, state.realm || 0);
  const age = data.ageYears || 24;
  n = {
    id: 'npc_story_' + key,
    storyKey: key,
    name: data.name,
    gender: data.gender || '男',
    personality: data.personality || '温和',
    likes: data.likes || ['丹药', '灵草'],
    faction: data.faction || 'wanderer',
    location: state.currentLoc || 'qingshi',
    realmIdx: realmIdx,
    layer: data.layer || 1,
    ageMonths: age * 12,
    lifespan: (MORTAL_LIFE_BASE[Math.min(8, realmIdx)] || 100) + 20,
    favor: data.favor !== undefined ? data.favor : 20,
    compat: data.compat !== undefined ? data.compat : 55,
    hpState: '安好',
    alive: true,
    status: '活跃',
    bio: data.bio ? [data.bio] : [`与你相识于「${data.metAt || '一段江湖际遇'}」。`],
    memories: [{month: state.worldMonths, text: `与君初相识：${data.metAt || '一段江湖际遇'}`}],
    sharedExp: 3,
    mortal: data.mortal !== false,
    grudgesPlayer: !!data.grudgesPlayer
  };
  state.npcs.push(n);
  try { if(typeof meetNpc === 'function') meetNpc(n.id, '剧情相逢'); } catch(_){}
  return n;
}

function pushBookEntry(s, entry){
  s.mingTu = s.mingTu || {book:[]};
  s.mingTu.book = s.mingTu.book || [];
  s.mingTu.book.unshift(Object.assign({month: s.worldMonths, age: Math.floor((s.ageMonths||0)/12), ageMonths: s.ageMonths||0, realm: (typeof REALMS!=='undefined' && REALMS[s.realm])?REALMS[s.realm].name:''}, entry));
  if(s.mingTu.book.length > 200) s.mingTu.book.length = 200;
  try { V3.addChronicle(`【${entry.title}】${entry.choice||''}`, '命途书卷', {player:true}); } catch(_){}
  try { if(typeof addLog === 'function') addLog(`【${entry.title}】选择了「${(entry.choice||'').slice(0,18)}」`); } catch(_){}
}

function passMonths(months, reason){
  const raw = Math.max(0, Number(months)||0);
  if(raw <= 0) return;
  state.mingTu = state.mingTu || {book:[]};
  state.mingTu.fracMonths = (state.mingTu.fracMonths||0) + raw;
  const whole = Math.floor(state.mingTu.fracMonths + 1e-6);
  state.mingTu.fracMonths = Math.max(0, +(state.mingTu.fracMonths - whole).toFixed(4));
  if(whole > 0){
    state.ageMonths = (state.ageMonths||192) + whole;
    state.worldMonths = (state.worldMonths||1) + whole;
    try {
      if(window.V34Systems && typeof window.V34Systems.woundSummary === 'function'){
        const ws = window.V34Systems.woundSummary(state);
        if(ws && ws.soulHeartRate > 0) state.heartDemon = Math.min(100, (state.heartDemon||0) + ws.soulHeartRate * whole);
      }
    } catch(_){}
  }
  const m = Math.max(1, whole);
  try {
    if(window.V54World){
      const om = window.V54World.omenFor(state);
      if(om.id === 'plague') state.heartDemon = Math.min(100, (state.heartDemon||0) + m * 0.5);
      if(om.id === 'spiritTide' && typeof qiMax === 'function') state.qi = Math.min(qiMax(), (state.qi||0) + m * qiMax() * 0.02);
    }
  } catch(_){}
  // 通知底层世界演化（传闻与势力随时间变化），用 checkLifespan:false 后由 v4 精确检查寿元
  if(typeof V3.ecologyTick === 'function'){
    try { V3.ecologyTick(state, m, () => V3.rand ? V3.rand(state) : Math.random(), {}); } catch(_){}
  }
  try {
    state.rumors = state.rumors || [];
    for(const r of state.rumors){ if(r.status==='active' && r.expireAt <= state.worldMonths){ r.status='expired'; r.tracked=false; } }
  } catch(_){}
}

function isUnlocked(id, s){
  s = s || state;
  if(!s || !s.created) return false;
  if(!s.mortalV4) return true;
  return !!(s.unlock40 && s.unlock40[id]);
}

function unlockFeature(id, via){
  if(!state.mortalV4) return false;
  state.unlock40 = state.unlock40 || {};
  if(state.unlock40[id]) return false;
  const def = FEATURE_DEFS.find(f => f.id === id);
  state.unlock40[id] = { at: state.worldMonths, age: ageYears(), via: via || '命途剧情' };
  try { if(window.V55Story) window.V55Story.noteFeatureUnlocked(state, id, via); } catch(_){}
  return true;
}

function grantReward(g, gains){
  if(!g) return;
  if(g.qiPct){ const q = Math.max(1, Math.round(qiMax()*g.qiPct)); addQi(q); gains.push(`修为 +${fmt(q)}`); }
  if(g.stones){
    if(g.stones >= 0){ earnStones(g.stones); gains.push(`灵石 +${fmt(g.stones)}`); }
    else { state.stones = Math.max(0, state.stones + g.stones); gains.push(`灵石 ${g.stones}`); }
  }
  if(g.lifeYears){ state.lifespanBonusYears = (state.lifespanBonusYears || 0) + g.lifeYears; gains.push(`寿元上限 +${g.lifeYears} 年`); }
  if(g.heartDemon){ state.heartDemon = Math.max(0, (state.heartDemon||0) + g.heartDemon); gains.push(`心魔 ${g.heartDemon>0?'+':''}${g.heartDemon}`); }
  if(g.daoHeart){ state.daoHeart = state.daoHeart || {type:'未定',score:0}; state.daoHeart.score = (state.daoHeart.score||0) + g.daoHeart; gains.push(`道心 +${g.daoHeart}`); }
  if(g.good){ state.karma = state.karma || {good:0,insight:0}; state.karma.good = (state.karma.good||0) + g.good; gains.push(`善缘 +${g.good}`); }
  if(g.bag){
    const names = [];
    for(const [k,v] of Object.entries(g.bag)){
      bagAdd(k, v);
      const label = (typeof PILLS!=='undefined' && PILLS[k]) ? PILLS[k].name : (typeof MATS!=='undefined' && MATS[k]) ? MATS[k].name : k;
      names.push(`${label}×${v}`);
    }
    if(names.length) gains.push(names.join('、'));
  }
  if(g.npcFavor){
    for(const [nk, fv] of Object.entries(g.npcFavor)){
      const n = ensureStoryNpc(nk);
      n.favor = Math.max(-100, Math.min(100, (n.favor||0) + fv));
      if(fv !== 0) gains.push(`${n.name}好感 ${fv>0?'+':''}${fv}`);
    }
  }
}

/* ==================== 三、剧情库：每条岔路都通向不同的人生与功能 ==================== */
const SCENES = {};
function defScene(s){ SCENES[s.id] = s; }

/* 0. 序章 */
defScene({
  id:'intro_rain', title:'山神庙的雨夜', tag:'卷一 · 缘起', chapter:true,
  text: () => `你离开家乡的那天，下了一场很大很大的雨。\n\n青石板路被冲得发亮，你走了四十里泥路，在天黑透之前钻进了半山腰一座漏雨的山神庙。神像的金漆早就掉光了，供桌上却还有人刚上过一炷香，烟味混着潮湿的泥土气。\n\n三更时分，庙门外突然传来「哐当」一声巨响，接着是骡子的惊嘶和男人的咳嗽。你推开门缝往外看：山道上横着一辆翻倒的骡车，两个蒙面人正举着火把逼近，车底下压着一个满头白发的老头，他怀里死死抱着一口还在冒紫烟的青铜丹炉。\n\n而在神像背后的破供桌底下，你刚才无意中摸到了一个硬邦邦的油布包——里面像是一张图，还有一沓写着字的货单。\n\n雨更大了。你知道，过了今晚，你的人生就不会再和从前一样。`,
  choices: [
    {
      label:'抄起门后的断木棍冲出去，帮那个丹师老头把丹炉抢回来', sub:'侠义 · 历时 1 月 · 仁心侠胆',
      months:1,
      run(){
        const zhou = ensureStoryNpc('zhou'); zhou.favor = 35;
        const hurt = Math.round(stats().maxHp*.12); state.hp = Math.max(1, state.hp - hurt);
        unlockFeature('explore', '随周丹师上山采药');
        unlockFeature('alchemy', '周青囊亲授丹炉火候');
        state.flags = state.flags||{}; state.flags.moralPath = '善'; state.flags.metZhou = true;
        const txt = `你抡着湿透的木棍砸在蒙面人手腕上，虎口震得发麻。周丹师——后来才知道他叫周青囊——把丹炉往你怀里一塞，反手撒出一把赤红药粉，燎得两个毛贼怪叫着逃进了雨幕。\n\n老头看你的眼神变了。他掀开丹炉盖，里面三颗丹药只成了两颗，还有一颗焦了一半。他分了你一颗完好的，又指了指后山：“小子，胆子够肥。明早跟我上山认药去，这炉子的本事，我传你几分。”`;
        return {text:txt, gains:[`气血 -${hurt}`], bag:{qiPill:2, healPill:1}};
      },
      next:'pill_road_2'
    },
    {
      label:'趁乱摸走神像后的油布包，从后窗翻下山去（不管闲事了）', sub:'机变 · 历时 1 月 · 事不关己',
      months:1,
      run(){
        unlockFeature('explore', '独自夜奔山野');
        unlockFeature('travel', '油布包里的残破山河图');
        unlockFeature('market', '油布包里夹着的商路货单');
        state.flags = state.flags||{}; state.flags.moralPath = '利'; state.flags.hasMap = true;
        const txt = `你没有多管闲事。江湖险恶，泥菩萨过江的时候，先抱住自己的命才是真的。\n\n油布包里是一张画满朱砂记号的残破山河图，还有一页密密麻麻写着南北货价的商路清单，末尾盖着「万货行」的印。你翻窗跳下土坡，滚了一身泥，头也不回地往南跑了三十里。\n\n天亮时你在渡口回头望，山神庙方向隐隐有火光。你怀里的这张图和货单，也许能让你在这乱世活得比别人滋润。`;
        return {text:txt, gains:[], stones:25};
      },
      next:'river_trade_1'
    },
    {
      label:'躲在门后不出声，等两拨人都走了再出来收拾残局', sub:'隐忍 · 历时 1 月 · 稳中求进',
      months:1,
      run(){
        unlockFeature('explore', '雨停后独自翻山');
        unlockFeature('customCraft', '拾得残炉碎片与玄铁片');
        state.flags = state.flags||{}; state.flags.moralPath = '稳';
        const txt = `你屏住呼吸贴在香案后面，听着外面的叫骂声、金属撞击声和炉盖落地的脆响，指甲掐进了掌心。\n\n半个时辰后，马蹄声和马贼的笑声一起远了。你走出来时，周丹师已经被同伙救走，雪泥里只留下半截烧裂的丹炉耳、几把散落的草药和一块刻着符文的铁片。你没有逞匹夫之勇，但你活得好好的，而且地上这些东西，够你琢磨好一阵子了。`;
        return {text:txt, gains:[], bag:{ore:4, herb:4}};
      },
      next:'forge_moon_1'
    }
  ]
});

/* 1. 丹道链 */
defScene({
  id:'pill_road_2', title:'后山百草与旧伤疤', tag:'丹道 · 第二折',
  text: () => `后山的雾比城里厚得多。周青囊走得一瘸一拐——昨晚那一刀伤到了腿筋——嘴上却不饶人，一会儿嫌你眼神不好认不出紫背天葵，一会儿又骂你手重扯断了须根。\n\n走到一处背阴石壁下，他忽然不走了。石壁缝里长着一株三叶朱红的灵芝，旁边盘踞着一条通体碧绿的竹叶青。周老头摸出烟袋锅，低声说：“那是赤血芝，炼回春丹的主药。蛇有毒，灵芝也有灵性，你自己选个法子拿。”`,
  choices: [
    { label:'听周老头的，撒药粉把蛇引开，连土带根完整挖回来', sub:'稳妥 · 历时 1 月 · 不伤蛇命', months:1,
      run(){ unlockFeature('farm','周老头指点你开辟药田'); return {text:'你屏住呼吸撒下驱蛇药粉，竹叶青吐了吐信子滑进了石缝。周青囊接过灵芝时手都在抖：“好苗子！根须一根没断。种药的功夫跟炼丹一样，急不得。”他指着这片背阴坡说：“回去找块向阳潮湿地，你也该有自己的药田了。”', gains:[], bag:{blood:3, herb:3}}; },
      next:'pill_road_3' },
    { label:'不等他开口，一剑削掉蛇头把灵芝抢到手', sub:'果决 · 历时 半月 · 小心蛇毒', months:1,
      run(){ state.hp = Math.max(1, state.hp - Math.round(stats().maxHp*.15)); return {text:'你出手比蛇快，剑锋过处蛇头落地。但竹叶青垂死反扑，尾巴在你手背抽出一道血痕，麻意顿时顺着手腕往上爬。周青囊又气又笑，骂了你一句“莽撞”，赶紧从怀里掏出解毒散灌你喝下去。仙缘险中求，这四个字你算是记住了。', gains:['气血受损'], bag:{blood:4}}; },
      next:'pill_road_3' },
    { label:'“老头，炼丹太慢，不如跟我下山开个药铺赚钱！”', sub:'经商 · 历时 2 月 · 人间烟火', months:2,
      run(){ unlockFeature('market','与周青囊合办药材铺'); unlockFeature('travel','替药材铺跑南北货源'); return {text:'周青囊愣了半天，吧嗒吧嗒抽完一锅烟，叹了口气：“炼丹救不了穷命，你这话说得糙，理不糙。”你拉着他下山在青溪城盘了个小药铺，他坐诊你跑外。南北药材进价出货价差多少、哪个渡口好走船，你一个月就摸了个门清。', gains:['周青囊好感 +10'], stones:120, reward:{npcFavor:{zhou:10}}}; },
      next:'river_trade_1' }
  ]
});

defScene({
  id:'pill_road_3', title:'百药城丹会：一张请柬两种命', tag:'丹道 · 第三折',
  text: () => `三个月后，百药城十年一度的丹会贴出了告示：夺魁者可入「丹霞丹鼎阁」藏经阁任选丹方三部。\n\n周青囊把请柬拍在你面前：“我老了，手抖，炼不动九转炉火。你去替我比——但我丑话说前头，丹会上有林家的丹师，他们最擅长在炉灰里做手脚。你要是只想赢，我有法子；你要是想走正道，比登天还难。”`,
  choices: [
    { label:'凭真本事文火慢炼，哪怕只拿第三也问心无愧', sub:'守正 · 历时 3 月 · 丹道精进', months:3,
      run(){ unlockFeature('customCraft','丹会观礼习得符纹火候'); return {text:'丹会连比三日。林家丹师的炉子冒了黑烟急得跳脚；你不慌不忙，按周老头教的法子先以药引稳火，再分三次下辅药。开炉时丹香不冲鼻，温厚绵长，七枚丹药粒粒带着浅浅的云纹。你只得了第三名，但台下三位白发丹痴追出来问了半个时辰的「云纹养气法」。周老头摸着胡子笑得比拿第一还开心。', gains:['正道名望 +10'], stones:180, righteous:10, bag:{qiPill:5, healPill:3, foundationPill:1}}; },
      next:null },
    { label:'假意与林家合作，在丹会上当众戳穿他们换药的勾当', sub:'智斗 · 历时 2 月 · 扬名亦结仇', months:2,
      run(){ unlockFeature('rep','丹会风波名动百药城'); return {text:'你答应了林家的拉拢，却在丹会开炉前故意装作失手碰翻药匣——滚出来的药材里混着颜色发暗的催熟赤参！满场哗然，林家执事当场变脸，你却早一步退到了丹霞阁长老身后。\n\n这一局你赢得漂亮，名声一夜传遍百药城，但也把林家彻底得罪死了。周青囊看着你的背影，喃喃道：“这小子心太活，将来不知是福是祸。”', gains:['正道名望 +8，心魔 +2'], stones:260, reward:{righteous:8}, extraHeart:2}; },
      next:'blind_fate_1' },
    { label:'不去争虚名，求周老头把最基础的《延寿小方》传给你', sub:'惜命 · 历时 2 月 · 延年益寿', months:2,
      run(){ unlockFeature('exploreSecret','周青囊传授《延寿小方》'); return {text:'你把丹会请柬推了回去：“真人，争一时长短有什么用？凡人百岁如白驹过隙，我想多活几年，陪您多看几炉烟火。”\n\n周青囊盯着你看了一盏茶的功夫，忽然笑了：“好，好得很。修仙界人人都想踩着别人往上爬，你还记得自己为什么修仙，难得。”他从床底摸出一个铁盒，里面是他半生调养气血的《延寿小方》——虽不能让你长生不死，却足以帮你洗净脏腑积秽，多争十五年阳寿。', gains:[], reward:{lifeYears:15}, bag:{qiPill:4, foundationPill:1}}; },
      next:null }
  ]
});

/* 2. 灵狐线 */
defScene({
  id:'fox_debt_1', title:'青溪狐债', tag:'灵兽 · 第一折',
  text: () => `你在青溪边歇脚时，听见芦苇荡里传来细细的呜咽声。\n\n拨开一人高的芦苇，一只通体雪白的狐狸被捕兽铁夹夹住了后腿，血把白毛浸成了一绺一绺。它看见你，立刻龇牙嘶叫，琥珀色的眼睛里全是恐惧和倔强。\n\n就在这时，林子外传来脚步声和说话声——两个背着弩弓的猎妖人正顺着血迹找过来：“那小畜生中了我的铁夹，跑不远！活剥狐狸皮，这张灵狐皮能卖八十灵石！”`,
  choices: [
    { label:'蹲下对它伸出手：“别怕，我带你走。”（用外袍裹住它）', sub:'仁心 · 历时 半月 · 灵兽有灵', months:1,
      run(){ const n=ensureStoryNpc('fox'); n.favor = 42; state.flags=state.flags||{}; state.flags.spiritBond=(state.flags.spiritBond||0)+1; return {text:'你没有直接去掰铁夹——那样只会让它挣扎得更狠。你解下水囊，先倒了一点水在它嘴边，然后用手掌慢慢覆住它的眼睛。白狐浑身发抖，最后居然慢慢不动了。\n\n你撬开铁夹，把它塞进自己的外袍里。等猎妖人骂骂咧咧地走近，你已经抱着它上了树，借着枝叶遮掩绕出了芦苇荡。', gains:[], bag:{herb:1}}; },
      next:'fox_debt_2' },
    { label:'从另一边扔石头制造声响，引开猎妖人再回来救它', sub:'机巧 · 历时 半月 · 以身犯险', months:1,
      run(){ const ok = Math.random() < .72; const n=ensureStoryNpc('fox'); state.flags=state.flags||{}; state.flags.spiritBond=(state.flags.spiritBond||0)+1; if(ok){ n.favor=30; return {text:'你绕到上游往乱石堆里狠狠砸了两块石头，故意压低嗓子喊了一声“在这儿！”两个猎妖人果然顺着声音追了过去。你这才跑回来撬开铁夹，白狐落地后没有立刻跑，而是回头看了你一眼，像是在记你的气味。', gains:[]}; } else { const d=Math.round(stats().maxHp*.18); state.hp=Math.max(1,state.hp-d); n.favor=25; return {text:'你刚引开半个山坡，另一个猎妖人却从斜刺里包抄了过来！好在你撒腿跑得够快，怀里的白狐替你挨了一下弩箭擦伤（鲜血染红了你的袖子），总算脱险了。', gains:[`气血 -${d}`]}; } },
      next:'fox_debt_2' },
    { label:'按住白狐的嘴，对猎妖人说：“这只狐五十灵石让给你们”', sub:'现实 · 灵石落袋 · 冷血求财', months:1,
      run(){ unlockFeature('bounty','猎妖人引你进天机悬赏阁'); unlockFeature('rep','青溪卖狐一事传开'); state.flags = state.flags||{}; state.flags.soldFox = true; return {text:'两个猎妖人对视一眼，哈哈大笑：“是个明白人！”他们抛给你一只沉甸甸的钱袋，接过还在挣扎的白狐装进铁笼。\n\n其中一个拍着你的肩膀说：“小兄弟有眼力见，猎妖这碗饭虽然血腥，可比种地来钱快多了。城里天机阁的悬赏榜，常去瞧瞧。”你掂着灵石往回走，身后铁笼里的呜咽声越来越远，那天晚上你睡得不太踏实。', gains:[], stones:65, extraHeart:3}; },
      next:'escort_storm_1' }
  ]
});

defScene({
  id:'fox_debt_2', title:'山涧月下的回礼', tag:'灵兽 · 第二折',
  text: () => `半个月后的夜里，你睡在借宿的柴房里，忽然听见窗棂被轻轻抓响。\n\n推开门，月光下站着那只白狐。它腿上的伤已经结了痂，嘴里叼着一株叶片上凝着银色露珠的小草，轻轻放在你的鞋尖前。紧接着，它又衔出几颗圆润的灵种和一枚刻着古篆的木牌。\n\n这时，门外传来一个少女清越的声音：“它伤还没好利索就偷跑出来，我说怎么一转眼就不见了。”你抬头望去，月光下站着一个提着灯笼、剑佩青穗的少女，正似笑非笑地看着你和脚边的狐狸。`,
  choices: [
    { label:'收下药草和灵种，与这位提灯少女一起照料这片草木', sub:'结缘 · 历时 2 月 · 灵植与人缘', months:2,
      run(){ unlockFeature('garden','白狐衔来的灵植灵种'); unlockFeature('farm','少女教你开垦药田'); unlockFeature('people','与提灯少女林晚照相识'); const lin=ensureStoryNpc('lin'); lin.favor=Math.max(lin.favor||0, 38); lin.compat=68; state.flags = state.flags||{}; state.flags.metLin=true; return {text:'少女名叫林晚照，青竹山弟子，这株灵草是她小时候救过的白狐一族守护的灵药。她见你包扎的手法温柔，也愿意蹲下身跟狐狸说话，眼神里的戒备散了大半。\n\n你们在山脚下辟出了一小片灵植园，把白狐衔来的种子埋进土里。临走时她把自己的一枚木牌剑穗解下来系在篱笆上：“等花开的时候，我再来找你。”', gains:[], bag:{herb:4, jade:1}, reward:{npcFavor:{fox:20, lin:8}}}; },
      next:null },
    { label:'用灵兽契约术在白狐眉心点下印记，与它缔结灵宠之约', sub:'灵宠 · 历时 1 月 · 并肩作战', months:1,
      run(){ unlockFeature('pet','白狐自愿结下灵宠契约'); const fox=ensureStoryNpc('fox'); fox.favor=65; fox.name='阿白'; state.flags=state.flags||{}; state.flags.hasFoxPet=true; if(!state.pets || !state.pets.list) state.pets = state.pets || {list:[],activeId:null}; state.pets.foxFriend = true; return {text:'白狐没有躲。它仰着头，让你把指尖的灵力点在它温热的眉心。一缕银白色的魂息顺着你的指尖流进心田——你能感觉到它的欢喜、它的亲近。\n\n它蹭了蹭你的手心，用只有你们俩懂的方式告诉你，它叫「阿白」。它在洞府里安了家，日后你外出历练，它也愿意化作一道白光与你同行。', gains:['灵宠伙伴「阿白」与你心意相通'], bag:{jade:2}}; },
      next:'fox_debt_3' },
    { label:'收下灵草和木牌，婉拒少女和狐狸，独自去寻秘境', sub:'独行 · 历时 1 月 · 秘境灵泉', months:1,
      run(){ unlockFeature('travel','白狐木牌指向秘境坐标'); return {text:'你朝少女拱手道了声谢，收下灵草和木牌便告辞了。木牌背面刻着一处隐秘山谷的方位——那是狐族世代守护的一处上古灵泉。\n\n你按着坐标找到灵泉，在泉边足足打坐了数日，出来时一身凡骨竟被洗去了三分杂质。只是此后每次路过青溪，你总会想起那双琥珀色的眼睛。', gains:['秘境灵泉洗涤经脉'], reward:{qiPct:.35}}; },
      next:null }
  ]
});

defScene({
  id:'fox_debt_3', title:'灵谷深处：要药还是要命', tag:'灵兽 · 终折',
  text: () => `阿白带着你穿过一道隐蔽的瀑布，眼前出现一片被瘴气笼罩的灵谷。谷底的石台上生长着一株通体金黄的小参——「地髓金参」，传说中能延寿十年的天材地宝！\n\n但石台旁边的泥沼里，盘踞着一条足有水桶粗的赤鳞蟒。它刚刚蜕皮，正是最虚弱也最暴躁的时候。阿白咬住你的裤脚往后拖，示意你趁蟒蛇没发现赶紧退走。`,
  choices: [
    { label:'听阿白的，只采外围灵药，不贪那株金参', sub:'知足 · 历时 1 月 · 平安是福', months:1,
      run(){ return {text:'你深吸一口气，压下了心里的贪念。你和阿白在谷口采了满满一包年份不低的灵药，临走前还把外围的一处裂缝用石头堵好，免得别人误入惊动赤鳞蟒。\n\n走出瀑布时，夕阳正好照在水帘上，折射出一道彩虹。阿白跳上你的肩膀，用毛茸茸的脑袋拱了拱你的脖子。', gains:[], bag:{herb:8, blood:4, jade:2}}; },
      next:null },
    { label:'让阿白在崖顶推石头引开蟒蛇，你贴地潜入摘参', sub:'豪赌 · 历时 2 月 · 非富即伤', months:2,
      run(){ const st=stats(); const power=st.atk+st.def+(state.realm*20); const win = Math.random() < (power > 160 ? .72 : .48); if(win){ unlockFeature('exploreSecret','自金参灵气中参悟延寿药理'); return {text:'阿白心领神会，窜上崖顶接连推下十几块巨石。赤鳞蟒被激怒，巨大的身躯猛地撞向崖壁，你则借着乱石扬尘贴地滑入石台，一把攥住金参根茎连根拔起！\n\n蟒蛇回身扑来的一瞬，阿白一口咬在它七寸上，你趁这一瞬用灵力护住心脉，从另一道石缝滚出了灵谷！怀里那颗金参，还带着温热的土腥气。', gains:[], lifePillGet:1, bag:{blood:3}}; } else { const d=Math.round(st.maxHp*.55); state.hp=Math.max(1,st.maxHp-d); state.ageMonths += 6; return {text:'你的脚步还是慢了一线！赤鳞蟒尾巴一扫，像铁鞭一样抽在你的肋骨上，你听见骨头「咔嚓」一声响，整个人飞出三丈远，一口鲜血喷在金参叶子上。\n\n阿白拼死咬了蟒蛇眼睛一口，才把你从蛇口下拖出来。金参没抢到，你的伤势却极重——这一养伤，又是半年光阴白白流逝。', gains:[`重伤气血 -${d}，额外折损半年寿元`], bag:{healPill:2}}; } },
      next:null },
    { label:'把灵谷消息卖给城里的万宝楼，换取现钱', sub:'稳妥变现 · 灵石与商路', months:1,
      run(){ unlockFeature('market','向万宝楼出售灵谷药材线索'); return {text:'你不打算自己拼命。回到城里，你直接找上万宝楼的采买执事，把灵谷的位置和大致草药品阶绘成草图卖给了他。执事验过图后爽快地付了钱，还递给你一张万宝楼的上宾铜牌：“以后有这种消息，尽管来找我们。”', gains:[], stones:200}; },
      next:null }
  ]
});

/* 3. 宗门雪试 */
defScene({
  id:'sect_gate_1', title:'山门雪试', tag:'宗门 · 第一折',
  text: () => `冬天来得早，太一剑宗的山门前铺了厚厚一层雪。\n\n十年一次的收徒大典，山下聚了几千个和你差不多大的年轻人。山门上贴着榜文：三关考校，根骨、悟性、道心，三关全过者列入外门。\n\n排队时，前面一个锦衣公子悄悄碰了碰你的胳膊：“朋友，我从执事堂买了引路符。我手里多一张，八十灵石卖给你，不用在山脚下挨冻排队。”\n\n而在另一侧的山道上，一群衣衫褴褛的散修正往山下走，边议论边笑：“去什么剑宗当牛做马？三年不得下山！咱们去黑风岭镖局，走一趟镖就够吃半年！”`,
  choices: [
    { label:'排正门，一关一关凭真本事考进去', sub:'正道 · 历时 4 月 · 名门正统', months:4,
      run(){ unlockFeature('sect','通过太一剑宗三关考校'); unlockFeature('identity','列入外门弟子身份'); state.flags=state.flags||{}; state.flags.sectJoined=true; if(!state.sect||state.sect==='none')state.sect='sword'; state.sectMerit=(state.sectMerit||0)+20; return {text:'第一关测灵碑，你的灵根亮起微光；第二关问心梯，你在幻境里看见了家乡的爹娘和冒着热气的饭菜，但你咬着牙一步一步爬到了顶；第三关论剑，你被一个使重剑的少年打得嘴角流血，却在倒下前用剑柄撞开了他的肋门！\n\n主考长老在你名字后面画了一个朱圈：“韧性可嘉，留籍外门。”大雪落在你肩头——从今天起，你有了师门，也有了门派事务可打理。', gains:['获得宗门身份加成（战力提升）'], bag:{qiPill:3}}; },
      next:'sect_gate_2' },
    { label:'花 80 灵石买下引路符，跟锦衣公子绕后山小路', sub:'捷径 · 历时 1 月 · 灵石 -80', months:1,
      run(){ if(state.stones < 80){ return {text:'你摸了摸干瘪的钱袋，脸色涨得通红——八十灵石你根本拿不出来！锦衣公子嗤笑一声收回符纸走了。你站在雪地里吹了半宿冷风，灰溜溜地下山了。穷，连走捷径的资格都要掂量。', gains:['灵石不足未能走后门'], reward:{qiPct:.08}}; } state.stones -= 80; const caught = Math.random() < .32; if(caught){ state.flags=state.flags||{}; state.flags.exiledSect=true; return {text:'后山小路走到一半，四名佩剑巡山弟子从林子里闪了出来！你们被当场拿下，锦衣公子亮出长辈名帖被放了，你却因为是外乡人，被逐下山门！\n\n临下山时你回头看了一眼云雾里的仙宫——有些捷径，走上去就是绝路。', gains:['灵石 -80，被逐下山门，心魔 +2'], extraHeart:2, extraQi:0.15}; } unlockFeature('sect','混入外门杂役院'); unlockFeature('identity','宗门杂役身份'); state.flags=state.flags||{}; state.flags.sectJoined=true; if(!state.sect||state.sect==='none')state.sect='wanderer'; return {text:'引路符化作一团青烟裹住你们，避开了巡山弟子的灯笼。你们后半夜摸进了外门杂役院。虽然没有正式拜师的名分，但你住进了仙家宗门的地盘，这里的灵气比山下浓了三倍不止！', gains:['灵石 -80'], bag:{qiPill:2}, extraQi:0.25}; },
      next:'sect_gate_2' },
    { label:'转身下山，跟那群散修去黑风岭镖局吃江湖饭', sub:'江湖 · 历时 2 月 · 快意恩仇', months:2,
      run(){ unlockFeature('bounty','黑风岭镖局领取镖师腰牌'); unlockFeature('identity','闯荡江湖成为职业镖师'); const han=ensureStoryNpc('han'); han.favor=30; return {text:'你想通了。修仙又不是只有拜宗门一条路，当年多少大能都是从江湖客一路杀出来的！\n\n黑风岭镖局的总镖头韩铁山是个铁塔般的汉子，看了你的手板心就点头：“手上有茧，眼里有光，是个能吃苦的。”当夜，你们在院子里支起篝火烤全羊，烈酒一碗接一碗。这里没有仙山楼阁的清冷，只有滚烫的人间烟火气。', gains:['结识总镖头韩铁山'], stones:30, bag:{healPill:2}}; },
      next:'escort_storm_1' }
  ]
});

defScene({
  id:'sect_gate_2', title:'执事堂的暗账', tag:'宗门 · 第二折',
  text: () => `入山门没多久，你就发现外门弟子过得并不像传闻中那么风光。\n\n你所在的青禾院这个月应发的灵石被管事钱执事克扣了大半。今天夜里，钱执事房里的灯亮到了三更，窗纸上印出两个人影——他正在和山下的丹药贩子清点倒卖宗门资产的账本。\n\n第二天一早，钱执事突然把你叫到后堂，笑眯眯地推过来一小袋灵石：“小道友悟性不错，这是一点小意思。昨晚你什么都没看见，下个月你的月例照双倍发。”`,
  choices: [
    { label:'收下灵石闭口不言，并向钱执事讨要去丹房当差的差事', sub:'隐忍 · 历时 2 月 · 偷师炼丹', months:2,
      run(){ unlockFeature('alchemy','在废丹房当差偷学炼丹'); return {text:'你笑着把灵石收进袖子，弯腰说了一句：“弟子天生眼神不好，夜里更是什么都瞧不见。”钱执事哈哈大笑，觉得你上道极了。\n\n半个月后，他把你调去后山的废丹处理房。别人嫌弃废丹渣又苦又臭，你却天天跟在烧炉老道后面打下手，把废弃丹药重新配伍炼制，居然摸到了丹房炼丹的门道。', gains:[], stones:90, bag:{herb:4}}; },
      next:null },
    { label:'连夜把账册抄录一份，冒死交给刑堂长老', sub:'刚正 · 历时 3 月 · 风骨与风险', months:3,
      run(){ const win = Math.random() < .68; unlockFeature('rep', win?'扳倒贪墨执事名动外门':'弹劾失败遭人排挤'); if(win){ return {text:'刑堂长老看完账册，带着执法队夜闯后堂人赃并获。钱执事被废除修为打入寒潭时，恶狠狠地盯着你看了最后一眼。\n\n外门弟子私下都叫你一声「铁面师兄」，掌门亲批你入藏经阁一层挑选功法！', gains:['正道名望 +15'], stones:150, reward:{qiPct:.4, righteous:15}}; } else { state.hp=Math.max(1,state.hp-Math.round(stats().maxHp*.3)); return {text:'没想到刑堂里也有钱执事的干亲戚！你的状纸当天夜里就回了钱执事桌上。半夜你回宿舍路上，两个蒙面人把你套进麻袋毒打了一顿。\n\n你在床上躺了整整三个月才能下地，但你把这笔账，牢牢记在了心里。', gains:['重伤卧床三月，道心不屈'], extraHeart:3}; } },
      next:null },
    { label:'不愿掺和内斗，悄悄下山在溪畔置办一处带田的小院', sub:'退隐 · 历时 3 月 · 山水雅居', months:3,
      run(){ unlockFeature('abode','下山购置溪畔雅居'); unlockFeature('farm','在雅居后山开辟灵田'); return {text:'勾心斗角看得你心烦。你托山下一户茶农在溪边帮你租下了一处带竹篱的小院。\n\n你把屋前屋后打扫得干干净净，在后坡翻出了一片两亩见方的药田，又从泉眼引了一管竹水到院里。钱执事爱贪就让他贪去吧，你坐在自己的小院子里煮一壶清茶，觉得这才是神仙日子。', gains:[], bag:{herb:4}}; },
      next:null }
  ]
});

/* 4. 桥头卜命 */
defScene({
  id:'blind_fate_1', title:'桥头卜命：你还能活多久', tag:'命数 · 第一折',
  text: () => `青石城十字街的桥头，坐着一个戴墨镜、穿破道袍的老瞎子。摊子上摆着三枚铜钱、一支秃笔，还有一块掉了漆的木牌：「批八字，断生死，不准不要钱」。\n\n你本来只想路过讨碗水喝，老瞎子忽然开口了：“这位小友，留步。你眉宇间有一道青气缠着寿纹，十年之内，必有一场夺命的大坎。”\n\n你心里一紧。老瞎子朝你招招手：“批一次命，十块灵石。你可以问，也可以不问——命这东西，有时候知道了比不知道更煎熬。”`,
  choices: [
    { label:'把十块灵石拍在桌上：“请您替我排开命盘，看我寿元与劫数！”', sub:'知命 · 历时 半月 · 灵石 -10', months:1,
      run(){ if(state.stones<10){ return {text:'你摸遍全身口袋，凑不出十块灵石。老瞎子笑出了满脸褶子：“命格还没摸到，穷命先应上了！去吧去吧，攒够钱再来。”你尴尬地退了开去，虽未看成命盘，却也把生辰八字牢牢记在了心里。', gains:['灵石不足'], reward:{qiPct:.06}}; } state.stones -= 10; unlockFeature('ming','陈半瞎为你排开命盘'); unlockFeature('people','陈半瞎认作忘年交，引你入江湖人脉'); const b=ensureStoryNpc('blind'); b.favor=30; const ly = lifeMaxYears(); return {text:`老瞎子枯瘦的手指在三枚铜钱上飞快地掐算，脸上的笑容一点点收敛了。他用朱笔在黄纸上写下你的生辰四柱：“看见没有？这是你的寿宫，气数约在【${ly} 年】上下，但里头有一道横死的暗纹——若不能在寿尽前冲破境界，那道关口就是你的棺材钉！”\n\n他把黄纸塞进你手里：“命盘我给你开了。往后每逢星象轮转，你自己多留心。想改命？拿你的心性与抉择去换！”`, gains:['命盘星象开启'], reward:{qiPct:.12}}; },
      next:'blind_fate_2' },
    { label:'不问寿元，只问他：“我这一生的道侣在哪里？”', sub:'问情 · 历时 1 月 · 红尘姻缘', months:1,
      run(){ unlockFeature('people','老瞎子指点你红尘姻缘所在'); const lin=ensureStoryNpc('lin'); lin.favor=Math.max(lin.favor||0, 32); state.flags=state.flags||{}; state.flags.metLin=true; return {text:'老瞎子闻言，嘿嘿一笑：“情关比死关还难过，你倒先问这个。”他掐指一算，指了指城南灯市：“月望之夜，城南文昌桥头总有一个提着琉璃灯的姑娘独自看河灯。去帮她挡一次麻烦，别说是我指点的。”\n\n月望那晚你果然去了。几个醉汉正围着那位佩剑的姑娘纠缠，你挤进人群替她付了酒钱，姑娘抬眼看你时，琉璃灯的暖光映在她眼睛里。她轻声道：“多谢，我叫林晚照。”', gains:['结识林晚照'], reward:{npcFavor:{lin:12}}}; },
      next:'luoyang_heart_2' },
    { label:'冷笑一声：“若命由天定，我修仙做什么？”转身就走', sub:'逆天 · 历时 2 月 · 我命由我', months:2,
      run(){ state.daoHeart = state.daoHeart || {type:'未定',score:0}; state.daoHeart.type = '我命由我'; state.daoHeart.score = (state.daoHeart.score||0) + 25; return {text:'你没有掏灵石，只是站在桥头笑了笑：“老先生，若我认了命，今天就不站在这儿了。”\n\n老瞎子愣了一下，随即抚掌大笑，笑声惊起了树上的寒鸦：“好一句‘我修仙做什么’！贫道算了六十年命，头一回有人拿这句话堵我！”你走出半里地，只觉得胸中一口浊气尽出。', gains:['道心「我命由我」初立（修炼效率提升）'], reward:{qiPct:.25}}; },
      next:null }
  ]
});

defScene({
  id:'blind_fate_2', title:'命盘背面的小字', tag:'命数 · 第二折',
  text: () => `老瞎子用指节在桌上敲了敲：“命盘开了，缘分也就结了。贫道送你最后一句忠告：你八字里‘财’与‘劫’挨得极近，这辈子若只顾着挣灵石，迟早给灵石陪葬；若是肯分三分给别人，路反而宽。”\n\n他摸索着从桌底抽出三张泛黄的符纸：“这三张是我自己画的平安符，挑一张拿去吧。”`,
  choices: [
    { label:'选画着青木云纹的那张：“祝我旅途平安，去更远的地方看看”', sub:'远行 · 历时 1 月 · 天地辽阔', months:1,
      run(){ unlockFeature('travel','陈半瞎符纸夹层里的手绘地图'); return {text:'你把青木符贴身收好，指尖却摸到符纸夹层里有一小片极薄的绸布——竟是老瞎子年轻时亲手绘制的「中州山川秘径图」，上面用朱砂标着许多连坊市地图都没有的山间捷径！\n\n“拿着它，以后想去哪就去哪吧。别像老朽一样，一辈子困在这桥头。”', gains:['获得秘径图（远行耗时减少）'], custom:{travelBonus:true}}; },
      next:null },
    { label:'选画着炉火金丹的那张：“祝我炉火旺，延年益寿”', sub:'丹缘 · 历时 1 月 · 炉火长生', months:1,
      run(){ unlockFeature('alchemy','平安符背面记着的基础丹诀'); unlockFeature('exploreSecret','符纸内藏的《温养肾气诀》'); return {text:'老瞎子摸着那张炉火符笑了：“小小年纪倒知道惜命，好事。”你翻到符纸背面，上面密密麻麻写着一首《温养肾气诀》和三个基础丹方！\n\n按着他的口诀调息，你当晚便觉得小腹温热，连精气神都旺盛了不少。', gains:[], reward:{lifeYears:6}, bag:{qiPill:3}}; },
      next:null },
    { label:'三张都不要，借来竹扫帚帮他把摊子周围的雪扫干净', sub:'善缘 · 历时 半月 · 人间温暖', months:1,
      run(){ unlockFeature('people','桥头帮老瞎子扫地结识茶肆掌柜'); return {text:'老瞎子手一抖，脸上的皱纹舒展开来：“你这孩子，有点意思。”你扫干净了积雪，又在路边茶摊给他买了碗热茶。茶摊老板跟你聊得投机，把城里各路人马的八卦说了一箩筐，临走硬塞给你二十块灵石当跑腿脚钱。', gains:[], stones:20, bag:{qiPill:1}}; },
      next:null }
  ]
});

/* 5. 黑风岭镖局 */
defScene({
  id:'escort_storm_1', title:'黑风岭的风雪镖车', tag:'江湖 · 第一折',
  text: () => `黑风岭的风刮在脸上像刀子。你随镖局押送十二辆红货镖车走到一线天时，道旁的枯树上忽然齐齐落下四十多个蒙面刀客。\n\n为首的是个戴银面具的女人，刀尖直指镖车：“留下中间那口黑漆箱子，其余红货我一根毛都不要。”\n\n总镖头韩铁山脸色一沉，低声在你耳边说：“那口黑箱子里是城里赵老爷偷运的一百二十名童男童女的名册和卖身契——赵家跟幽冥魔宫做人口买卖！今天豁出这条命也不能让箱子过去。小子，你帮我拖住左翼那六个！”`,
  choices: [
    { label:'信韩铁山！拔剑冲向那六个刀客，死战不退', sub:'血战 · 历时 1 月 · 义薄云天', months:1,
      run(){ const win=Math.random()<.7; unlockFeature('bounty','官衙与江湖联名授予缉捕悬赏令'); unlockFeature('rep', win?'黑风岭血战名扬青州':'黑风岭负伤护镖'); const han=ensureStoryNpc('han'); han.favor=win?55:38; if(win){ return {text:'那一战你杀得昏天黑地，剑刃卷了口就用刀背砸。你和韩铁山背靠背站在镖车上，硬生生撑到了青州巡城卫赶到！\n\n事后官府查出黑箱子里竟藏着魔宫名册，连抄了三家暗窟！韩铁山把一块青铜令牌递给你：“以后青州地界的悬红榜，你拿这牌子去，赏钱先结！”', gains:['正道名望 +12'], stones:160, reward:{righteous:12}, bag:{healPill:2}}; } else { state.hp=Math.max(1,Math.round(stats().maxHp*.25)); return {text:'你武艺还不够精熟，左肩挨了一刀，血把半边衣服浸透了。韩铁山红着眼冲过来把你捞上马背，拼死杀出了包围圈。黑箱子到底还是被那蒙面女人抢走了。\n\n韩铁山一拳砸在桌上：“这笔仇我记下了。小兄弟，你这人情我拿命记着！”', gains:['身受重伤但义薄云天'], bag:{healPill:3}, reward:{npcFavor:{han:15}}}; } },
      next:'escort_storm_2' },
    { label:'不掺和恩怨，盯上那口黑箱：“箱子里的好处分我一半，我帮你们夺”', sub:'豪赌 · 黑吃黑 · 魔道财路', months:1,
      run(){ const win=Math.random()<.5; if(win){ unlockFeature('market','黑吃黑后接手地下商路'); unlockFeature('rep','黑风岭狠辣名声传出'); state.standing=state.standing||{}; state.standing.demonic=(state.standing.demonic||0)+8; return {text:'你的刀比脑子转得还快。趁双方主力绞杀时，你一刀劈开黑箱暗扣，从夹层里摸出了三张金票和一枚漆黑玉简！\n\n箱子最后被刀客抢走，你却揣着黑箱里的暗财全身而退。韩铁山看你一眼，当面与你割袍断义，而你拿着这笔横财，去了只有熟客才知道的地下黑市。', gains:['正道名望受损，魔道凶名 +8'], stones:320, extraHeart:4}; } else { state.hp=Math.max(1,Math.round(stats().maxHp*.2)); return {text:'你想两边通吃，结果两边都不拿你当自己人！韩铁山一刀背把你砸翻，蒙面刀客的黑镖也钉进了你的小腿。最后是个赶车的老丈把你拖回了家。你躺了一个多月才缓过来，灵石倒是一块没多挣。', gains:['重伤静养一月，光阴白耗'], reward:{qiPct:.04}}; } },
      next:null },
    { label:'悄悄跳上屋顶放信号烟火：“官府的人马上就到！”（虚张声势）', sub:'巧退 · 不流血的智谋 · 商路', months:1,
      run(){ unlockFeature('market','押镖途中与各城掌柜建立买卖渠道'); unlockFeature('bounty','领赏衙役引荐你进悬赏榜'); return {text:'你摸出防潮的焰火筒窜上屋脊，「嗖」地一声，一道红光直冲云霄！接着你扯着嗓子往山后大喊：“弟兄们再加把劲，总兵大人亲率八百精骑马上就到——”\n\n黑风岭回音阵阵，谁也数不清山后藏了多少人。那银面具女人死死盯了你一眼，忽然冷笑一声带人退了。韩铁山半晌竖了个大拇指：“臭小子，就你鬼点子多！”后来你们顺顺利利交完这趟镖，各城掌柜都夸你有胆识。', gains:['正道名望 +5'], stones:80, reward:{righteous:5}}; },
      next:null }
  ]
});

defScene({
  id:'escort_storm_2', title:'亡命徒的遗孤', tag:'江湖 · 第二折',
  text: () => `镖队回到青州的第七天，一个面黄肌瘦的小男孩跪在镖局门口，怀里抱着一张皱巴巴的纸。他爹是上次死在黑风岭的趟子手，家里欠了赌坊五十两碎银，赌坊把他娘抵去抵债，说三天内不还钱就把人卖进窑子。\n\n韩铁山把手里刚领的镖银攥得咯吱响：“兄弟们拼死拼活，换来的钱还不够给家里人买命。小子，这事你看见了，管还是不管？”`,
  choices: [
    { label:'掏 50 灵石替孩子还债，顺便去赌坊把放贷的管事教训一顿', sub:'仗义 · 灵石 -50 · 侠义与传承', months:2,
      run(){ if(state.stones>=50){ state.stones-=50; } unlockFeature('bounty','赌坊背后正是官府通缉的黑帮据点'); unlockFeature('identity','受聘成为镖局客座教习'); state.flags=state.flags||{}; state.flags.metKid=true; const kid=ensureStoryNpc('kid'); kid.favor=45; return {text:'你甩出五十灵石赎了孩子娘，当天晚上又拎着剑去了城南赌坊。你没杀人，只是把那个放高利贷的管事连同两个打手挂在了赌坊旗杆上，顺走了一册赌账名册送去官府领赏。\n\n第二天，悬赏阁的差役亲自登门说这正是朝廷通缉多年的黑道窝点！而小男孩小石头跟在你身后，眼睛亮得像星星：“我以后也想跟你一样厉害。”', gains:['赏金回流，侠义之名传开'], stones:80, reward:{righteous:10}, bag:{qiPill:2}}; },
      next:null },
    { label:'不掏钱，只教小石头一套吐纳口诀：“求人不如求己”', sub:'授渔 · 历时 3 月 · 师徒缘法', months:3,
      run(){ unlockFeature('people','教导小石头结下师徒因果'); unlockFeature('identity','以武授徒混迹市井'); const kid=ensureStoryNpc('kid'); kid.favor=55; kid.compat=62; state.flags=state.flags||{}; state.flags.metKid=true; return {text:'你没有直接给灵石，而是把一口袋粗粮塞给孩子，蹲下来把最基础的引气入体口诀一字一句教给他：“灵石能花完，学进脑子里的本事谁也抢不走。”\n\n此后三个月，你每天早起都看见小石头在院子里对着朝阳吐纳，小脸冻得通红也不肯停。第三个月末，他体内竟然真的生出了一丝微弱真气！', gains:[], reward:{qiPct:.25}}; },
      next:null },
    { label:'叹口气绕开走：“江湖就是这样，我自身尚且难保”', sub:'冷峻 · 道心蒙尘 · 苦修自保', months:2,
      run(){ return {text:'你绕开了那个孩子。回到房里你关了门苦修两个月，修为确实涨了一些，只是每次运功到心口时，总会听见门外若有若无的哭声。\n\n两个月后你出门，听厨娘说那孩子已经被他娘带去邻州要饭了。你从床头拿过水壶喝了一口，水是凉的。', gains:[], reward:{qiPct:.32}, extraHeart:4}; },
      next:null }
  ]
});

/* 6. 雾江夜航 */
defScene({
  id:'river_trade_1', title:'雾江夜航：一船压舱货', tag:'商道 · 第一折',
  text: () => `雾江起雾的时候，两岸的灯火全化成了模糊的黄团。你搭上的一艘乌篷货船走到江心，船老大忽然掐灭了所有风灯。\n\n你顺着船舷缝隙望出去，雾中并排飘着十几盏惨白的河灯，河灯后面是一艘挂着幽绿灯笼的大船——江匪「鬼面蛟」的巡江船！\n\n船舱里装满了万货行托运的货物，还有夹层里一船见不得光的私盐。船老大急得团团转：“江匪一会儿必来登船验货！让他们发现私盐，咱们全船都得喂鱼！”`,
  choices: [
    { label:'帮他出主意：把私盐沉进江底做浮标记号，白天再捞', sub:'商智 · 历时 2 月 · 化险为夷', months:2,
      run(){ unlockFeature('market','船老大赠予万货行商路暗语与货单'); return {text:'你当机立断：“江匪查的是货舱，查不到江底！”你让船老大把盐包捆上牛皮气囊和坠石，沉入江底你记下的三处沉船残骸旁，又让小船绕着浮标转圈把水搅浑。鬼面蛟的喽啰上船翻了一遍，见只有药材和绸布，骂了几句便离开了。\n\n船老大握着你的手连声道谢，把万货行内部才用的南北货价差册子和商路暗语抄了一份给你：“以后你去十二座大城做买卖，报我‘老潮’的名号！”', gains:['南北货单与商路人脉到手'], stones:60}; },
      next:null },
    { label:'站起身走向船头：“私盐我买了！我替船老大跟江匪谈”', sub:'胆识 · 历时 3 月 · 虎口夺食', months:3,
      run(){ const cost=Math.min(state.stones, 120); state.stones-=cost; unlockFeature('market','直接接手私盐北运渠道'); return {text:'你整了整衣冠走到船头，隔着江雾拱了拱手：“对面可是鬼面蛟大当家？这批私盐我们东家本就想孝敬您，只是运船太小怕怠慢了——不如换成灵石现结，按黑市价八折跟您换货，各赚一半，岂不两利？”\n\n江面上静了半晌，忽然传来一阵沙哑的大笑！灯笼一举，一个满脸刀疤的汉子出现在船头：“多年不见这么有种的白面书生了！成，这买卖我跟你做！”这一趟转手，你非但没赔，反倒大赚了一笔差价！', gains:[`以灵石 ${cost} 周转，净赚一笔横财`], stones:180}; },
      next:null },
    { label:'趁乱潜入江匪大船暗舱，摸走他们的水路藏宝图', sub:'冒险 · 历时 1 月 · 富贵险中求', months:1,
      run(){ const ok=Math.random()<.62; if(ok){ unlockFeature('travel','鬼面蛟水路藏宝图标注的水道'); unlockFeature('bounty','巡江司重金悬赏追缴江匪'); return {text:'浓雾是你最好的掩护。你腰里缠着绳子从船尾潜下水，像条泥鳅一样摸到江匪大船吃水线以下的破舢板旁，顺着绳梯爬进了堆满油布的暗舱！\n\n暗舱里有一幅用防水鲛皮画的「雾江七十二暗礁藏宝图」！你刚把图塞进怀里，外面就响起了狗吠——你连滚带爬跳回江里，差点冻僵才游回乌篷船。', gains:[], bag:{jade:2}}; } else { const d=Math.round(stats().maxHp*.3); state.hp=Math.max(1,state.hp-d); return {text:'你太低估江匪了！刚爬上暗舱甲板就被水匪一棍子敲在背上，两张渔网兜头罩下！幸好乌篷船老大塞了一袋灵石才把你赎回来。你断了三根肋骨，在船舱里躺了一个月。', gains:[`气血 -${d}，静养一月`], bag:{healPill:2}}; } },
      next:null }
  ]
});

/* 7. 寒夜铸剑 */
defScene({
  id:'forge_moon_1', title:'寒夜铸剑：断剑里的哭声', tag:'匠道 · 第一折',
  text: () => `城里打更敲过三声，城南老铁匠铺的炉火却还亮着。\n\n老师傅姓莫，是个聋了半只耳朵的独臂匠人。他正用仅剩的左臂举着大锤，一下一下砸着砧板上一块暗青色的金属。那块铁每挨一锤，炉膛里就传出一声像婴孩啼哭般的尖啸。\n\n“又炸炉了……第七块了。”莫师傅用炭条在地上写字给你看：「此铁乃天外陨星所化，性烈不受凡火，需一人以灵力顺其纹理引火，老夫来锻。若成，分你工钱；若败，小心铁星溅瞎眼。」`,
  choices: [
    { label:'坐下来稳住呼吸，把灵力注入锤头替他稳住星铁灵性', sub:'匠人 · 历时 2 月 · 锤炼百艺', months:2,
      run(){ unlockFeature('customCraft','协助莫师傅锻造星铁领悟百艺'); const ok=Math.random()<.72; if(ok){ addEquipDrop('sword2','rare'); return {text:'你双掌贴在风箱旁，灵力像温热的溪水一样一点点渗进滚烫的星铁。说来也怪，刚才还狂躁啼哭的金属渐渐平静了。\n\n莫师傅独臂挥锤如飞。天亮时，一柄寒光凛凛的「紫电飞剑」躺在淬火池边！莫师傅把剑推给你，又塞给你一本手抄的《百艺锤炼札记》：“炼器和画符，说到底都是跟天地规律对话。”', gains:['获赠「紫电飞剑」'], bag:{ore:3}}; } else { const d=Math.round(stats().maxHp*.2); state.hp=Math.max(1,state.hp-d); return {text:'最后一锤落下时，星铁内部忽然炸开一团刺目的白光！你撑开了灵盾，左臂还是被飞溅的铁星灼伤了一大片。剑胚裂成两半，莫师傅愧疚地摇头，把炉底一块最好的星铁残核塞给了你：“你这份心，比我那些只懂抢宝的王八蛋徒弟强百倍。”', gains:[`手臂灼伤气血 -${d}`], bag:{ore:6}}; } },
      next:null },
    { label:'不碰铁锤，劝他先用黄纸朱砂把星铁邪气封住', sub:'符箓 · 历时 2 月 · 朱砂锁灵', months:2,
      run(){ unlockFeature('customCraft','以朱砂封灵铁习得符箓之道'); return {text:'你裁了一张黄纸，咬破指尖混入朱砂，在星铁四周画下一道「锁灵封纹」。\n\n奇迹发生了：符纸落下的瞬间，铁器里的尖啸声戛然而止！莫师傅瞪大眼睛，激动得一把抱住你的胳膊。从此他管打铁，你管画符封灵，两个人珠联璧合做了好几笔大生意。', gains:[], stones:80, bag:{jade:2}}; },
      next:null },
    { label:'趁莫师傅打盹，把炉底那块最大的星铁原料偷走', sub:'贪念 · 材料暴利 · 心魔暗生', months:1,
      run(){ return {text:'莫师傅疲惫地靠在墙角打盹时，你悄悄把炉膛最底层那块通体乌亮的星铁胚子塞进了储物袋。转身出门时，风铃响了一声，你吓得心跳漏了半拍。\n\n材料确实极为珍贵，但此后半个多月，你打坐练气时总觉得耳边有婴孩般的哭声在笑你。', gains:[], bag:{ore:10, jade:3}, extraHeart:8}; },
      next:null }
  ]
});

/* 8. 溪畔荒宅 */
defScene({
  id:'old_house_1', title:'溪畔荒宅：三棵桃树的约定', tag:'闲居 · 第一折',
  text: () => `城外清溪绕着一个废弃的小村子，村尾有座爬满青苔的院落。院墙塌了一半，院里却长着三棵老桃树，枝干苍劲挺拔，树下的土地油黑松软。\n\n村里的老人拄着拐杖说：“那宅子是以前一个女丹修留下的。她飞升前交代过，房子可以送给有缘人住，但院子里的三棵桃树，每年开春得有人替它们剪枝浇水，不能让它枯了。”`,
  choices: [
    { label:'接下这份嘱托，在宅子里住下来，把它修葺一新', sub:'安家 · 历时 3 月 · 一方天地', months:3,
      run(){ unlockFeature('abode','受赠溪畔老宅并亲手修葺'); unlockFeature('farm','打理桃园时开出三亩灵田'); state.flags=state.flags||{}; state.flags.hasAbode=true; return {text:'你用旧砖补好了院墙，换了青瓦，在堂屋里摆了一张旧竹榻和一方茶桌。前两个月你几乎没怎么修炼，天天扛着锄头在地里松土、拔草、引溪水。\n\n第三个月清晨，三棵老桃树忽然一夜之间全开了花！粉白的花瓣落满你的竹榻，树下翻开的湿土里，还埋着前代女丹修留下的一坛灵谷种和一个小陶瓶。', gains:[], bag:{herb:6, qiPill:2}}; },
      next:null },
    { label:'不搬来住，只把院里的老树根挖出来卖给城里根雕商人', sub:'急功近利 · 眼前利', months:1,
      run(){ return {text:'根雕商人出九十块灵石收走了三棵老桃树的主根。你雇了两个壮丁忙了两天，把树根刨了出来，院子里留下三个触目惊心的大坑。\n\n老人拄着拐杖来看了一眼，一句话也没说就走了。你揣着灵石回城时，路过溪边看见水面漂着一层被打落的花苞。', gains:[], stones:95, extraHeart:2}; },
      next:null },
    { label:'问婆婆有没有灵药种，想在这里建一座灵植园', sub:'灵植 · 历时 2 月 · 草木有灵', months:2,
      run(){ unlockFeature('garden','婆婆赠予女丹修遗留的《四时草木谱》'); return {text:'老人听了你的话，颤巍巍地从怀里摸出一把铜钥匙：“难怪桃树种不肯枯，原来一直在等个懂行的人。”她打开院里水井旁一口尘封的石匣，里面是一本手写的《四时草木谱》和几十包灵植种子！\n\n你按照书上的法子搭起竹架、调配腐土，把灵植一株株栽下。园子虽不大，却很快绿意盎然，连山里的灵雀都爱往你这儿飞。', gains:[], bag:{herb:5, jade:2}}; },
      next:null }
  ]
});

/* 9. 幽冥请帖 */
defScene({
  id:'demon_invite_1', title:'幽冥请帖：以寿换力的魔剑', tag:'正魔 · 第一折',
  text: () => `一封黑色的请柬悄无声息地出现在你的枕下。\n\n信封上没有署名，只画着一轮血月：“闻君近日意气风发，我家夜尊久仰风采，邀君今晚子时到乱葬岗废亭一叙。不必带刀，但若君心有魔，自会相见。”\n\n请柬里还裹着一片暗红色的鳞甲。你指尖刚碰到鳞甲，一股灼热而霸道的气流便顺着指尖窜了上来——但气息阴寒，正与正道功法相冲。`,
  choices: [
    { label:'孤身赴约！“正邪无非是世人贴的标签，我倒要看看你们能给我什么”', sub:'入魔 · 历时 2 月 · 燃寿禁术', months:2,
      run(){ unlockFeature('rep','幽冥魔宫夜宴一举成名'); const d=ensureStoryNpc('demon'); d.favor=45; state.flags=state.flags||{}; state.flags.knowBurnLife=true; state.standing=state.standing||{}; state.standing.demonExposure=Math.min(100,(state.standing.demonExposure||0)+15); return {text:'废亭里燃着七盏绿油油的鬼火。红衣女子夜红绡递给你一把通体漆黑的短剑：“这把剑饮过三百修士的血。你再拿我的燃寿法门去，便能以寿元换取狂暴的力量——只是这法子用一次，寿元就薄一分。”\n\n她教了你「逆血燃寿诀」——往后遇到强敌或瓶颈时，你可以燃烧寿元换取强大的力量！你握着那把冰冷的短剑，手心里全是汗，眼里却有压不住的光。', gains:['习得「燃寿禁术」（可在修行页与破境台使用）'], reward:{qiPct:.4}}; },
      next:null },
    { label:'假意赴约，暗中将请柬和鳞甲交给当地正道执事换取赏金', sub:'卧底 · 历时 1 月 · 正道嘉奖', months:1,
      run(){ unlockFeature('rep','举报魔宫密使获正道盟嘉奖'); unlockFeature('bounty','正道盟将魔宫暗桩列入悬赏'); return {text:'你拿着黑帖找到了巡守此地的正道盟主事。主事验过那枚幽冥鳞甲后立刻封锁了乱葬岗（夜红绡显然留了后手，扑了个空），但你在正道盟挂上了「义士」的名号。\n\n主事拍着你的肩膀许诺：“夜红绡是魔宫心腹大患，正道盟已对她开出重金悬红，往后若发现她的踪迹，第一时间来报！”', gains:[], stones:180, reward:{righteous:15}}; },
      next:null },
    { label:'把请柬原封不动烧了，连那半张黑纸都用溪水泡烂', sub:'守心 · 历时 半月 · 不为外魔所动', months:1,
      run(){ state.daoHeart = state.daoHeart||{type:'守一',score:0}; state.daoHeart.score = (state.daoHeart.score||0) + 12; return {text:'你没给这封信任何机会。你在院子里点起火盆，看着那张黑纸在火里卷曲、燃烧，最后连灰烬都被你撒进了门前的小溪。\n\n当夜子时，你果然做了一个很长的梦，但你盘膝念了一夜《清心咒》，天亮时出了一身透汗，只觉得灵台前所未有的清明。', gains:['心魔 -10'], reward:{qiPct:.15}}; },
      next:null }
  ]
});

/* 10. 雪夜收徒 */
defScene({
  id:'child_disciple_1', title:'雪夜敲门声', tag:'师徒 · 第一折',
  text: () => `今年的雪下得太大了，你推开门倒炉灰时，发现门槛外蜷着一个瘦小的身影。\n\n是个十来岁的孩子，嘴唇冻得发紫，怀里死死抱着一本翻烂了的识字书。听见门响，他第一句话却是：“别赶我走……我会劈柴、会烧水，还能帮你试毒——我吃了半个月观音土都没死。”\n\n你摸他的脉门，发现这孩子虽然饿得皮包骨头，经脉却出奇的宽阔坚韧，是个天生适合吃苦修行的「藏锋骨相」！`,
  choices: [
    { label:'把他拉进屋，灌下热姜汤，收他做你的衣钵传人', sub:'师徒 · 历时 3 月 · 薪火相传', months:3,
      run(){ unlockFeature('people','收下小石头为亲传弟子'); unlockFeature('sect','为了传承衣钵立下山门规矩'); const kid=ensureStoryNpc('kid'); kid.favor=70; kid.compat=70; try{ if(typeof V3.acceptDisciple === 'function') V3.acceptDisciple(kid.id); }catch(_){} if(!state.disciples.includes(kid.id))state.disciples.push(kid.id); state.flags=state.flags||{}; state.flags.tookDisciple=true; return {text:'热姜汤下肚，孩子的眼泪大颗大颗往下掉，却倔强地不肯哭出声。他在你面前恭恭敬敬磕了三个头，叫你一声“师父”。\n\n往后三个月，你白天教他识字练气，晚上给他掖被角。看着他一天天结实起来，你心里生出一种前所未有的柔软——原来修仙不只是自己长生，还是看着一个小生命因为你，有了完全不同的人生。（若你日后寿尽坐化，他便能接棒继承你的家业！）', gains:['收下亲传弟子小石头'], bag:{qiPill:2}}; },
      next:'child_disciple_2' },
    { label:'不收入门下，只给足他盘缠，送他去山下大派谋生', sub:'放手 · 灵石 -20 · 种下善缘', months:1,
      run(){ state.stones=Math.max(0,state.stones-20); const kid=ensureStoryNpc('kid'); kid.favor=35; kid.location='taiyi'; state.flags=state.flags||{}; state.flags.sentKidAway=true; return {text:'你给自己找了个理由：你的路太险，身边留不住人。你取出二十块灵石塞进他怀里，把他送到山下大派的杂役招收处。\n\n离开前他一步三回头地看你，嘴唇动了动，终究没喊出声。你以为这辈子不会再见到他了。', gains:[], reward:{qiPct:.1}}; },
      next:null },
    { label:'翻看他怀里那本识字书——书夹层里竟藏着半张秘境图！', sub:'秘密 · 藏宝图 · 人心难测', months:1,
      run(){ unlockFeature('travel','小石头识字书里夹藏的秘道图'); const kid=ensureStoryNpc('kid'); kid.favor=15; state.flags=state.flags||{}; state.flags.sawKidSecret=true; return {text:'那根本不是普通的识字书！夹层里藏着一张薄如蝉翼的兽皮，画着一处古修坐化秘境的机关暗道图！孩子之所以偷跑出来，是因为家里被仇家追杀，爹娘临死前让他“死也不能把图交给别人”。\n\n孩子看你翻出了地图，吓得浑身发抖，眼神里第一次露出了戒备。他往后退了一步。', gains:['获得秘境暗道图'], bag:{jade:2}}; },
      next:'child_disciple_2' }
  ]
});

defScene({
  id:'child_disciple_2', title:'衣钵与远方', tag:'师徒 · 终折',
  text: () => `几年后的一个黄昏，小石头练剑归来，兴冲冲地告诉你：远方有一座大灵脉秘境开启，他想去闯一闯，拜别师门前想听听你的意见。\n\n你的鬓角不知何时已经添了几根白发。你看着他朝气蓬勃的脸，仿佛看到了很多年前那个在雨夜里浑身湿透的自己。`,
  choices: [
    { label:'替他整理好行装：“去吧，记得活着回来”', sub:'放手 · 历时 3 月 · 天高任鸟飞', months:3,
      run(){ const kid=(state.disciples||[]).map(id=>V3.getNpc(id)).find(Boolean) || ensureStoryNpc('kid'); kid.favor=95; kid.realmProgress=(kid.realmProgress||0)+80; kid.layer=Math.min(9,(kid.layer||1)+2); state.flags=state.flags||{}; state.flags.heirBoost=(state.flags.heirBoost||0)+1; return {text:'你把自己珍藏着的一块护身玉佩系在他腰间，又细细叮嘱了十几条路途注意事项。\n\n两年后他回来时，一身风尘，修为精进，身后还跟着一群仰慕他的少年修士——他逢人便说：“我这一身本事，都是我师父教的。”', gains:[`弟子「${kid.name}」修为与传承能力大增`], reward:{qiPct:.2}}; },
      next:null },
    { label:'留下他在身边：“外面太危险，陪着师父不好吗”', sub:'相守 · 历时 2 月 · 岁月静好', months:2,
      run(){ const kid=ensureStoryNpc('kid'); kid.favor=Math.min(100,(kid.favor||50)+10); kid.layer=Math.min(9,(kid.layer||1)+1); return {text:'他看了你花白的鬓角，点了点头留了下来。你们师徒二人就在这方寸小院和山间修行，春看花开，冬煮雪茶。\n\n日子过得很慢，也很静。每逢瓶颈有人为你护法，每逢病厄有人为你煎药。你忽然明白，漫长岁月里有人记得你爱吃什么口味的点心，比长生更温暖。', gains:[`与弟子相伴，「${kid.name}」境界小进`], reward:{qiPct:.2}}; },
      next:null }
  ]
});

/* 11. 灯下相逢 */
defScene({
  id:'luoyang_heart_1', title:'灯下相逢：她袖里的断剑', tag:'情缘 · 第一折',
  text: () => `月望之夜，城南灯市。\n\n你又见到了那个提琉璃灯的姑娘——林晚照。她站在河边的石桥上，面前站着一个身穿锦袍的青年剑修，正冷笑着把一柄断剑扔到她脚边：“林晚照，你们林家现在靠山倒了，这把定情信物的断剑，你不捡起来吗？”\n\n四周看热闹的人越来越多。林晚照脸色苍白，背脊却挺得笔直，右手按在剑柄上——她敌不过那个青年，但她绝不肯低头。`,
  choices: [
    { label:'走上石桥，把断剑捡起来擦干净，挡在她身前：“阁下的剑掉了，我替她捡”', sub:'护花 · 历时 1 月 · 情意生根', months:1,
      run(){ const lin=ensureStoryNpc('lin'); lin.favor=Math.max(lin.favor||0,58); lin.compat=72; unlockFeature('people','灯桥之上与林晚照共患难'); state.flags=state.flags||{}; state.flags.metLin=true; return {text:'你弯腰把断剑捡起来，用袖口擦去上面的尘土：“断了的剑可以重铸，丢了的风骨可就捡不回来了。灯市是给大家看灯的地方，别败了众人的兴。”\n\n锦衣青年恼羞成怒向你拔剑，林晚照却先一步拔剑出鞘，剑光如秋水横空，逼退了对方半步。两个人并肩站在桥上，竟有一种说不出的默契。\n\n人潮散去，林晚照把那只琉璃灯举高了一点照着你，轻声说：“我叫林晚照，你呢？”', gains:[], reward:{npcFavor:{lin:10}}}; },
      next:'luoyang_heart_2' },
    { label:'把上等丹药塞给她：“你硬撑什么？服了丹药亲手打赢他！”', sub:'直率 · 灵石/丹药消耗 · 侠骨柔情', months:1,
      run(){ if(countBag('qiPill')>=2) removeBag('qiPill',2); const lin=ensureStoryNpc('lin'); lin.favor=Math.max(lin.favor||0,50); lin.compat=66; unlockFeature('people','赠药助林晚照战胜宿敌'); return {text:'你挤上前把丹药塞进她手心：“拿着！天底下没有谁能让你低头，先把状态补回来，用你自己的剑讨回来！”\n\n她仰头把丹药咽下，一套凌厉的「回风舞雪剑」将锦衣青年逼得连连后退，最后一剑削断了对方一缕鬓发！\n\n收剑入鞘后她回头找你，发现你正蹲在桥边吃一碗热气腾腾的馄饨。她忍不住笑出了声：“喂，请你吃碗甜酒酿吧，刚才……多谢你的丹药。”', gains:['消耗少量丹药'], reward:{npcFavor:{lin:12}}}; },
      next:'luoyang_heart_2' },
    { label:'在人群里喊句公道话，见势不妙便悄悄退去，不求结识', sub:'旁观 · 独善其身 · 不惹情丝', months:1,
      run(){ return {text:'你在人群里大声嚷了一句“以势压人算什么本事”，见有人响应，便趁乱退了出来。修仙路上红颜知己固然好，但也意味着无尽的牵挂和软肋。\n\n你漫步走下桥头，把那点莫名的悸动压进心底。夜风一吹，只觉得大道清冷，独行也挺好。', gains:[], reward:{qiPct:.15}}; },
      next:null }
  ]
});

defScene({
  id:'luoyang_heart_2', title:'剑穗与药香', tag:'情缘 · 第二折',
  text: () => `你与林晚照相识已有数月。今日你路过她的住处，看见她正坐在廊下发呆——她的灵剑裂了一道细纹，是前些天替她师父挡仇家时伤的。\n\n“这把剑跟了我八年，是我娘留给我的。”她抚摸着剑身的裂痕，“下个月南疆剑冢有古剑出世，可那里危险重重……我不知道该不该去。”\n\n她抬头看你时，灯火映着她的侧脸。你发现，你竟然一点也不想让她独自去冒险。`,
  choices: [
    { label:'“我陪你去南疆剑冢，我替你寻一柄更好的。”', sub:'同行 · 历时 4 月 · 生死与共', months:4,
      run(){ const lin=ensureStoryNpc('lin'); lin.favor=Math.min(100,(lin.favor||40)+26); lin.compat=Math.min(100,(lin.compat||60)+15); lin.location=state.currentLoc; state.flags=state.flags||{}; state.flags.linDeep=true; addEquipDrop('sword2','rare'); return {text:'南疆剑冢的瘴气遮天蔽日，你们在剑山里走了七天七夜。一路上被毒蜂追过、在暴雨里共披一件蓑衣、分吃过最后半块干粮。第三天夜里你高烧不退，是林晚照把你背到山洞里守了一宿。\n\n第七天清晨，你们找到了一柄温润如玉的古剑。出谷那天，晨光洒在她脸上，她把一缕重新编好的剑穗系在你的剑柄上：“以后剑在人在，别弄丢了。”', gains:['林晚照好感大增（可在红尘名册中结道侣）', '获赠古剑（已收入背包）'], reward:{npcFavor:{lin:10}}}; },
      next:null },
    { label:'“古剑太险，我帮你寻炼器师修补旧剑。”', sub:'温情 · 历时 2 月 · 润物无声', months:2,
      run(){ const lin=ensureStoryNpc('lin'); lin.favor=Math.min(100,(lin.favor||40)+20); return {text:'你跑遍了周边三座城的铁匠铺，甚至专程去求了莫师傅，用玄铁和温玉一点点把剑身上的裂纹补好。\n\n林晚照接过剑时摩挲了很久，轻声说：“你知道吗，它好像更听话了。”', gains:[], reward:{npcFavor:{lin:6}}}; },
      next:null },
    { label:'“既然危险，不如趁此断了这份牵挂，修道当以长生为先。”', sub:'无情 · 太上忘情 · 剑心更冷', months:2,
      run(){ const lin=ensureStoryNpc('lin'); lin.favor=Math.max(0,(lin.favor||40)-12); state.daoHeart=state.daoHeart||{type:'太上忘情',score:0}; state.daoHeart.score=(state.daoHeart.score||0)+10; return {text:'话说出口的瞬间，你自己都愣了一下。林晚照怔怔地看了你很久，最后垂下眼帘：“你说得对，是我着相了。”\n\n那之后你们再见面，她依然礼貌地叫你道友，只是眼里的温度没了。你把更多时间花在了闭关修炼上，剑招愈发凌厉，只是偶尔夜深人静，会想起那盏琉璃灯的温度。', gains:['林晚照好感下降，忘情剑心精进'], reward:{qiPct:.3}}; },
      next:null }
  ]
});

/* 12. 古修寿冢：延寿灵药线 */
defScene({
  id:'longevity_tomb_1', title:'寿冢前：最后一味药', tag:'逆天改命 · 生死局', when: s => (s.realm||0) < 9,
  text: () => `你最近咳出来的血里带着黑丝——寿元流逝带来的衰败感让你心惊。为了寻找续命灵药，你根据传闻寻到了这座古老的地道。\n\n洞里吹出来的风带着腐朽和檀香味，洞壁上刻着一行古篆：「入吾冢者，取吾药，承吾业」。\n\n一位早你一步闯进来的老修士坐在门槛上，腿断了，怀里却死死抱着一个玉盒。他看见你，惨笑道：“里面只有两颗「延寿蟠桃」……墓主的棺椁就在里面，动棺就会触发护药妖火……小辈，你是自己进去抢，还是替我治伤一起破禁？”`,
  choices: [
    { label:'替他包扎断腿，联手用秘法共同破禁平分灵药', sub:'合作 · 历时 2 月 · 平分药力', months:2,
      run(){ const success=Math.random()<.75; if(success){ unlockFeature('exploreSecret','老修士与你共享《续命秘录》'); state.lifePills=(state.lifePills||0)+2; return {text:'你撕下衣摆替他固定断腿。老修士感动得老泪纵横，说出自己钻研了四十年的破禁口诀：“棺前那盏长明灯不是灯，是吸人阳气的妖火！要用土属灵力盖住它！”\n\n你们配合无间，压灭妖火的一瞬，玉盘里盛着的两枚蟠桃状灵果滚落下来——你们没有多抢，一人留一枚炼化成延寿丹，另一枚炼成了丹胚！', gains:['获得延寿灵药，可即刻或随时炼制服用'], lifePillGet:2, lifeYearsNow:8}; } else { state.hp=Math.max(1,Math.round(stats().maxHp*.4)); return {text:'禁制比你们想象的凶险！妖火突然暴涨，你们刚碰到玉盘就被震飞出去。老修士一把将你推出石门，你们拼尽全力才滚出地道，灵药最终没能带出来。', gains:['灵药未得，身受重伤'], bag:{healPill:2}}; } },
      next:null },
    { label:'不跟他废话，一掌夺过他怀里的玉盒：「物竞天择！」', sub:'掠夺 · 即刻延寿 12 年 · 心魔丛生', months:1,
      run(){ unlockFeature('exploreSecret','抢夺寿冢灵药得知续命秘辛'); state.standing=state.standing||{}; state.standing.demonic=(state.standing.demonic||0)+12; return {text:'你眼中精光一闪，毫不留情地一掌印在老人胸口！他喷出一口鲜血，颤抖着手指着你：“你……你不得好死……”的手垂了下去。\n\n你冲进墓室吞下延寿紫芝！温润磅礴的生命力瞬间冲刷四肢百骸，白发之下重新长出了黑根，脸上的皱纹都平复了——整整十二年寿元回到命盘之中！只是那一夜，你做了个噩梦，梦见一只枯瘦的手一直抓着你的脚踝。', gains:['即刻延寿 12 年'], lifeYearsNow:12, extraHeart:12, bag:{healPill:3}}; },
      next:null },
    { label:'转身离开：“靠抢来的寿元活着，我和墓里这具尸体有什么区别”', sub:'悟道 · 知天命 · 心境升华', months:2,
      run(){ unlockFeature('ming','在生死边缘看破命盘玄机'); state.daoHeart=state.daoHeart||{type:'顺天知命',score:0}; state.daoHeart.score=(state.daoHeart.score||0)+20; return {text:'你在墓口站了很久，最后朝着墓里长揖了一礼，转身走出了阴暗的地道。\n\n头顶的阳光洒下来的时候，你忽然觉得无比温暖。长生是为了什么？如果为了活着连做人的底线都丢了，那活一千年也只是一具行尸走肉。\n\n你的心从未像此刻这样平静过，对生死、对灵气运转的理解，也在这一刻豁然开朗。', gains:['心魔 -15，道心「顺天知命」大成'], reward:{qiPct:.85}}; },
      next:null }
  ]
});

/* 13. 大限将至紧急剧情（剩余寿元 ≤ 3 年时插队） */
defScene({
  id:'doom_urgent_1', title:'油尽灯枯：最后的三年', tag:'生死 · 燃眉之急', urgent:true,
  text: (s) => {
    const rem = remainYears(s).toFixed(1);
    return `铜镜里的那个人让你感到陌生：两鬓全白，眼窝深陷，眼角的皱纹像刀刻的一样深。你今年 ${ageYears(s)} 岁了，距离你这一境界的寿元大限，只剩下约【${rem} 年】。\n\n你试着运转灵力，却发现往日如江河奔涌的经脉如今滞涩如油尽灯枯。有人偷偷背过身为你抹眼泪，有人日夜守在门口为你煎药。\n\n天地不仁，寿元如漏沙。可你真的甘心就此化作一抔黄土吗？`;
  },
  choices: [
    { label:'耗尽半数积蓄广撒英雄帖，重金求购天下延寿灵药', sub:'求药 · 花费半数灵石 · 续命一搏', months:6,
      canRun: () => state.stones >= 60,
      run(){
        const spend = Math.max(60, Math.round(state.stones*.5)); state.stones -= spend;
        const rich = spend > 200;
        const success = Math.random() < (rich ? .85 : .68);
        if(success){
          unlockFeature('exploreSecret','重金购得延寿古方');
          const ly = 10 + (state.realm*3);
          return {text:`你把手中的灵石洒向四方商会、炼丹宗门与隐居山林的游医。整整半年的寻觅后，一名云游的老丹王带着丹炉敲开了你的门。\n\n“寿元将尽之人最忌大补，老夫以千年黄精、钟乳灵髓配了三七开炉，文火慢煨四十九天——服下这枚「续元回春丹」，能为你抢回约 ${ly} 年阳寿！若想真正挣脱生死，仍需冲破眼前境界！”`, gains:[`花费灵石 ${fmt(spend)}，成功续命`], lifeYearsNow:ly};
        } else {
          return {text:`你砸了大量灵石，可那些丹药吃下去却像石沉大海——寿元已竭之人，普通药材已经灌不进枯竭的命源了。半年时间匆匆过去，你的积蓄少了 ${fmt(spend)} 灵石。`, gains:['延寿未果（切勿放弃，去修行页突破境界！）']};
        }
      },
      next:'doom_resolve_1' },
    { label:'既然天不给寿元，我就拿剩下的命赌一把破境！', sub:'破境 · 修为直推 94% · 速去突破', months:1,
      run(){
        const max=qiMax(); state.qi=Math.max(state.qi, Math.round(max*.94));
        return {text:'你把门封死，在洞口立下「生死由命」四个大字。你将体内最后一丝真元压榨出来，把修为强行推到了当前层九成四！\n\n成败在此一举——只要冲破瓶颈，寿命便能再上一个台阶！现在立刻前往「修行」页冲击瓶颈！', gains:['修为飙升至当前层的 94%，速去「修行」破境！'], toBreak:true};
      },
      next:null },
    { label:'静下心来，召来弟子亲朋：“把心里话说完，我就不怕走了”', sub:'安顿 · 历时 3 月 · 传承祝福', months:3,
      run(){
        unlockFeature('people','大限之前亲朋齐聚化解生平遗憾');
        state.flags=state.flags||{}; state.flags.lastWordsDone=true; state.flags.blessLegacy=(state.flags.blessLegacy||0)+1;
        return {text:'你把道侣、弟子和相识多年的老友都请到了院子里。你把这些年想说没说的话、攒下的功法心得和挂念的人，一样一样交代清楚。\n\n你摸着弟子的头说：“我走后，别急着报仇，好好替我看看这个世界。”那一刻，你心里的执念像春雪一样消融了，你的家族血脉里也注入了温和坚韧的传承之气（继承人将更强大、更幸运）。', gains:['心魔尽去，家族传承之力提升']};
      },
      next:'doom_resolve_1' }
  ]
});

defScene({
  id:'doom_resolve_1', title:'最后的晨光', tag:'生死 · 归途', urgent:true,
  text: (s) => `晨光透过窗棂照在你的手背上——那双手已经布满老人斑，枯瘦得几乎握不住茶杯。\n\n你能感觉到，寿元的尽头已经很近了。这一生你从一个小小的凡人走到今天，遇见过好人、恶人、爱过、恨过、错过、也得到过。现在，终点就在眼前。`,
  choices: [
    { label:'燃尽最后一滴精血，强行冲击当前境界！', sub:'死战天道 · 破釜沉舟', months:0,
      run(){
        const max=qiMax(); state.qi = Math.max(state.qi, Math.round(max*1.02));
        state._tribBonus = (state._tribBonus||0) + .15;
        return {text:'你站起身，将毕生精血与灵魂凝成一股洪流，狠狠撞向丹田气海！既然注定要死，那就死在攀登大道的路上！\n\n你的修为已推至圆满、破境成功率额外提升 15%！请立刻前往「修行」页破境，这一线生机只争朝夕！', gains:['燃命冲关：修为已满，本次破境成功率 +15%！'], toBreak:true};
      },
      next:null },
    { label:'整理好衣冠躺下，望着窗外的云：“这一生，我不后悔”', sub:'坐化 · 此生落幕 · 开启传承', months:0,
      run(){
        state.ageMonths = lifeMaxYears(state)*12 + 1;
        return {text:'你换上了一身干净的青色道袍，安静地躺回床上。窗外的云慢慢地飘着，你想起了娘亲做的葱花面，想起了山神庙那场雨，想起了灯下那个提灯对你笑的姑娘。\n\n你慢慢闭上了眼睛。世界没有因你的离去而停止转动，你留下的故事，才刚刚开始……', gains:['此生圆满落幕'], passAway:true};
      },
      next:null }
  ]
});

const GENERAL_POOL = ['fox_debt_1', 'sect_gate_1', 'blind_fate_1', 'escort_storm_1', 'river_trade_1', 'forge_moon_1', 'old_house_1', 'demon_invite_1', 'child_disciple_1', 'luoyang_heart_1', 'longevity_tomb_1'];

function ensureMingTu(s){
  s = s || state;
  if(!s.mingTu || typeof s.mingTu !== 'object'){
    s.mingTu = { queue:[], active:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99 };
  }
  const m = s.mingTu;
  if(!Array.isArray(m.queue)) m.queue = [];
  if(!m.seen || typeof m.seen !== 'object') m.seen = {};
  if(!Array.isArray(m.book)) m.book = [];
  if(!Array.isArray(m.unlockedFeed)) m.unlockedFeed = [];
  if(typeof m.lastUrgentMonth !== 'number') m.lastUrgentMonth = -99;
  return m;
}

const SCENE_COUNT_VERSION = 1;
let choiceResolutionBusy = false;

function sceneLifeKey(s){
  const story = s && s.v55Story && typeof s.v55Story === 'object' ? s.v55Story : {};
  return [
    Math.max(0, Math.round(Number(s && s.reincarnations) || 0)),
    Math.max(1, Math.round(Number(s && s.generation) || 1)),
    Math.max(0, Math.round(Number(story.startedAt) || 0)),
    String((s && s.lifeSeed) || '')
  ].join('|');
}

function isLifeBoundaryEntry(entry){
  if(!entry || typeof entry !== 'object') return false;
  if(entry.type === 'rebirth' || entry.type === 'inherit' || entry.type === 'mig') return true;
  return entry.type === 'life' && /^人生剧本\s*·/.test(String(entry.title || ''));
}

function recoverSceneCount(s, m, lifeKey){
  const book = Array.isArray(m && m.book) ? m.book : [];
  let count = 0;
  let hasBoundary = false;
  for(const entry of book){
    if(isLifeBoundaryEntry(entry)){ hasBoundary = true; break; }
    if(entry && entry.type === 'scene') count++;
  }
  if(!hasBoundary){
    const startedAt = Math.max(0, Math.round(Number(s && s.v55Story && s.v55Story.startedAt) || 0));
    let provable = 0;
    for(const entry of book){
      if(!entry || entry.type !== 'scene') continue;
      if(entry.lifeKey === lifeKey) provable++;
      else if(!entry.lifeKey && startedAt > 0 && Number(entry.month) > startedAt) provable++;
    }
    count = provable;
  }
  let v10SagaChoices = 0;
  try { v10SagaChoices = Math.max(0, Math.round(Number(s && s.v10Story && s.v10Story.stats && s.v10Story.stats.choices) || 0)); } catch(_){}
  return {
    count:Math.max(count, v10SagaChoices),
    hasBoundary,
    v10SagaChoices,
    limit:'旧档只按本世手札 scene 记录与 V10 剧情线分项计数保守恢复；已被 200 条上限截断且无独立计数的历史无法补全'
  };
}

function ensureSceneChoiceState(s, m){
  const lifeKey = sceneLifeKey(s);
  const saved = m.sceneChoice && typeof m.sceneChoice === 'object' ? m.sceneChoice : null;
  if(saved && Number(saved.version) === SCENE_COUNT_VERSION && typeof saved.lifeKey === 'string'){
    if(saved.lifeKey !== lifeKey){
      m.sceneChoice = {
        version:SCENE_COUNT_VERSION, lifeKey, count:0, recovered:false,
        updatedAt:Math.max(1, Math.round(Number(s && s.worldMonths) || 1))
      };
    } else {
      saved.count = Math.max(0, Math.round(Number(saved.count) || 0));
    }
    return m.sceneChoice;
  }
  const recovered = recoverSceneCount(s, m, lifeKey);
  m.sceneChoice = {
    version:SCENE_COUNT_VERSION,
    lifeKey,
    count:recovered.count,
    recovered:true,
    recoveredAt:Math.max(1, Math.round(Number(s && s.worldMonths) || 1)),
    recoverySource:'book-scene+v10-saga-lower-bound',
    recoveryLimit:recovered.limit
  };
  return m.sceneChoice;
}

function sceneCount(s){
  s = s || state;
  if(!s || typeof s !== 'object') return 0;
  const m = ensureMingTu(s);
  return ensureSceneChoiceState(s, m).count;
}

function bumpSceneCount(s){
  const m = ensureMingTu(s);
  const counter = ensureSceneChoiceState(s, m);
  counter.count = Math.max(0, Math.round(Number(counter.count) || 0)) + 1;
  counter.updatedAt = Math.max(1, Math.round(Number(s && s.worldMonths) || 1));
  return counter.count;
}

function sceneAvailable(id, s){
  s = s || state;
  const sc = SCENES[id];
  if(!sc) return false;
  if(s.mingTu.seen[id] && !sc.urgent && !sc.repeatable) return false;
  if((s.realm||0) >= 9 && (id.indexOf('doom_') === 0 || id === 'longevity_tomb_1')) return false;
  if(sc.immortalOnly && (s.realm||0) < 9) return false;
  if(sc.when && !sc.when(s)) return false;
  if(id === 'fox_debt_1' && s.flags?.soldFox) return false;
  return true;
}

function pickNextScene(s){
  s = s || state;
  const m = ensureMingTu(s);
  if(window.V55Story && typeof window.V55Story.nextScene === 'function'){
    const storyId = window.V55Story.nextScene(s);
    if(storyId) return storyId;
  }
  if((s.realm||0) >= 9 && window.V53Immortal) return window.V53Immortal.pickId(s);
  while(m.queue.length){
    const qid = m.queue.shift();
    if(SCENES[qid] && sceneAvailable(qid, s)) return qid;
  }
  const rem = remainYears(s);
  if(!isEternalLife(s) && (s.realm||0) < 9){
    if(rem <= 3){
      if((state.worldMonths||1) - m.lastUrgentMonth >= 6){ m.lastUrgentMonth = state.worldMonths||1; return 'doom_urgent_1'; }
    }
    if(rem <= 12 && !m.seen.longevity_tomb_1 && V3.v55Rand('story') < .5){
      return 'longevity_tomb_1';
    }
  }
  if(window.V53World && typeof window.V53World.maybePastEcho === 'function'){
    const pe = window.V53World.maybePastEcho(s);
    if(pe && SCENES[pe]) return pe;
  }
  if(m.introId && !m.freeMode && SCENES[m.introId] && !m.seen[m.introId]) return m.introId;

  const weighted = [];
  GENERAL_POOL.forEach(id => {
    if(!sceneAvailable(id, s)) return;
    let w = 10;
    if(id.indexOf('v5_') === 0){
      const chainCount = (m.book||[]).filter(b=>b.title && /荒古|至尊|三千|禁地|九龙|黑暗|仙路|古棺|补天/.test(b.title)).length;
      w = (m.book||[]).length < 36 ? (chainCount < 6 ? 30 : 18) : 9;
    }
    const catUnlocked = {
      fox_debt_1: isUnlocked('pet') || isUnlocked('garden'),
      sect_gate_1: isUnlocked('sect'),
      blind_fate_1: isUnlocked('ming'),
      escort_storm_1: isUnlocked('bounty'),
      river_trade_1: isUnlocked('market'),
      forge_moon_1: isUnlocked('customCraft'),
      old_house_1: isUnlocked('abode'),
      child_disciple_1: isUnlocked('people'),
      luoyang_heart_1: (s.partners||[]).length > 0 || !!s.flags?.metLin
    };
    if(catUnlocked[id] === false) w = 12;
    for(let i=0;i<w;i++) weighted.push(id);
  });
  if(weighted.length) return weighted[Math.floor(V3.v55Rand('story')*weighted.length)];

  // 所有主线都经历过了：触发「江湖随机万象」由 v34_systems 提供的无限短章
  return '__general_event__';
}

const SCENE_FACTORIES = {};
function registerSceneFactory(kind, fn){ SCENE_FACTORIES[kind] = fn; }
function ensureSceneObject(id){
  if(!id || id === '__general_event__') return null;
  const existing = SCENES[id];
  if(existing && Array.isArray(existing.choices) && existing.choices.length && typeof existing.choices[0].run === 'function'){
    return existing;
  }
  const m = ensureMingTu(state);
  const cached = m._genCache && m._genCache[id];
  if(cached && cached._replay && SCENE_FACTORIES[cached._replay.kind]){
    try {
      const rebuilt = SCENE_FACTORIES[cached._replay.kind](cached._replay);
      if(rebuilt){
        rebuilt.__generated = true;
        SCENES[id] = rebuilt;
        m._genCache[id] = serializeGeneralScene(rebuilt);
        return rebuilt;
      }
    } catch(e){ console.warn('v4 scene rebuild failed', e); }
  }
  return existing || null;
}
function serializeGeneralScene(gen){
  if(!gen) return null;
  const cleanChoices = (gen.choices || []).map(c => ({label:c.label, sub:c.sub, months:c.months, next: typeof c.next === 'string' ? c.next : null}));
  const out = {id:gen.id, title:gen.title, tag:gen.tag, text: typeof gen.text === 'string' ? gen.text : '', _replay:gen._replay || null, choices:cleanChoices};
  return JSON.parse(JSON.stringify(out));
}
function currentScene(){
  if(!state || !state.created || !state.mortalV4) return null;
  const m = ensureMingTu(state);
  if(m.active && m.active !== '__general_event__'){
    const obj = ensureSceneObject(m.active);
    if(obj) return obj;
  }
  if(m.active === '__general_event__' && V3.mingtuGeneralScene) return materializeGeneralScene(V3.mingtuGeneralScene());
  const nextId = pickNextScene(state);
  m.active = nextId;
  if(nextId && nextId !== '__general_event__' && SCENES[nextId]) return SCENES[nextId];
  if(nextId === '__general_event__' && V3.mingtuGeneralScene) return materializeGeneralScene(V3.mingtuGeneralScene());
  return null;
}
function peekCurrentScene(s){
  s = s || state;
  if(!s || !s.mingTu || !s.mingTu.active || s.mingTu.active === '__general_event__') return null;
  return SCENES[s.mingTu.active] || null;
}
function materializeGeneralScene(gen){
  if(!gen || !gen.id) return gen;
  gen.__generated = true;
  SCENES[gen.id] = gen;
  const m = ensureMingTu(state);
  m.active = gen.id;
  m._genCache = m._genCache || {};
  m._genCache[gen.id] = serializeGeneralScene(gen);
  const keys = Object.keys(m._genCache).filter(k => k !== m.active);
  while(Object.keys(m._genCache).length > 12 && keys.length) delete m._genCache[keys.shift()];
  pruneGeneratedScenes(gen.id);
  return gen;
}
function pruneGeneratedScenes(activeId){
  const m = state && state.mingTu ? state.mingTu : null;
  const keep = new Set();
  if(activeId) keep.add(activeId);
  if(m){
    if(m.active) keep.add(m.active);
    if(Array.isArray(m.queue)) m.queue.forEach(id => { if(id) keep.add(id); });
    if(m._genCache) Object.keys(m._genCache).forEach(id => keep.add(id));
  }
  const ids = Object.keys(SCENES).filter(k => (SCENES[k] && SCENES[k].__generated) || k.indexOf('gen_') === 0).filter(k => !keep.has(k));
  const overflow = ids.length - 48;
  for(let i = 0; i < overflow; i++) delete SCENES[ids[i]];
}

function runTrackedChoiceNow(index){
  const S = window.CYOpen && window.CYOpen.settlement;
  if(S && typeof S.inAction === 'function' && S.inAction(state)) return {ok:false, text:'上一次选择还在结算中，请稍候。'};
  const sc = currentScene();
  if(!sc) return {ok:false, text:'当前没有正在发生的剧情岔路。'};
  const opts = (sc.choices || []).filter(c => !c.when || c.when(state));
  const c = opts[index];
  if(!c) return {ok:false};
  if(c.canRun && !c.canRun(state)){
    try{ toast('当前条件不足（如灵石不够），请选择其他道路。'); }catch(_){}
    return {ok:false};
  }
  const choiceLabel = c.label;
  const beforeUnlock = Object.keys(state.unlock40 || {});
  let chainBegun = false;
  try { if(window.V8Chains && typeof V8Chains.beginAction === 'function'){ V8Chains.beginAction(state); chainBegun = true; } } catch(_){}
  let rec = null;
  try { if(S && typeof S.begin === 'function') rec = S.begin(state, {kind:'story', title:sc.title, choice:choiceLabel, sceneId:sc.id}); } catch(_){ rec = null; }
  let settled = false;
  try {
    const out = c.run ? c.run(state) : {text:'你做出了选择，岁月无声流逝。', gains:[]};
    const res = typeof out === 'string' ? {text:out, gains:[]} : (out || {text:'', gains:[]});
    const months = c.months !== undefined ? c.months : (res.months !== undefined ? res.months : 1);
    const gains = Array.isArray(res.gains) ? res.gains.slice() : [];

    if(res.stones){
      if(res.stones > 0) earnStones(res.stones); else state.stones = Math.max(0, state.stones + res.stones);
      // 若 run 内已扣灵石，仅对未在 gains 注明的石头展示
      if(!gains.some(g => /灵石/.test(g))) gains.push(`灵石 ${res.stones > 0 ? '+' : ''}${fmt(res.stones)}`);
    }
    if(res.reward) grantReward(res.reward, gains);
    if(res.bag){
      const names=[];
      for(const [k,v] of Object.entries(res.bag)){
        if(!v) continue;
        bagAdd(k, v);
        const label = (typeof PILLS!=='undefined' && PILLS[k]) ? PILLS[k].name : (typeof MATS!=='undefined' && MATS[k]) ? MATS[k].name : k;
        names.push(`${label} ×${v}`);
      }
      if(names.length) gains.push(names.join('、'));
    }
    if(res.lifeYearsNow){
      state.lifespanBonusYears = (state.lifespanBonusYears || 0) + res.lifeYearsNow;
      gains.push(`寿元延寿 +${res.lifeYearsNow} 年（当前寿命增加）`);
    }
    if(res.lifePillGet){
      state.lifePills = (state.lifePills||0) + res.lifePillGet;
      gains.push(`延寿丹药胚 ×${res.lifePillGet}（已入延寿秘录）`);
    }
    if(res.extraHeart){ state.heartDemon = Math.max(0, (state.heartDemon||0) + res.extraHeart); gains.push(`心魔 +${res.extraHeart}`); }
    if(res.righteous){ state.standing = state.standing||{}; state.standing.righteous = (state.standing.righteous||0) + res.righteous; }
    if(res.extraQi){ addQi(Math.round(qiMax()*res.extraQi)); gains.push('修为增进'); }
    if(res.grantTalent){
      const ids = Array.isArray(res.grantTalent) ? res.grantTalent : [res.grantTalent];
      ids.forEach(tid=>{
        try { if(window.V5Talents) window.V5Talents.grantTalent(state, tid, '剧情觉醒'); } catch(_){}
        gains.push('觉醒天赋缘分（可在「修行 · 本命天赋」查看）');
      });
    }
    if(res.talentEcho) gains.push(res.talentEcho);
    if(res.toBreak && !isEternalLife(state)){
      state.v4DoomGraceMonths = Math.max(state.v4DoomGraceMonths||0, 3);
      gains.push('回光返照：破境前宽限 3 个月寿元，速去「修行」冲关！');
    }
    if(res.passAway){
      checkV4Lifespan(true);
      let passResult = null;
      if(S && rec && typeof S.finish === 'function'){
        passResult = S.finish(state, { kind:'story', title:sc.title, choice:choiceLabel, text:res.text || '', requestedMonths:0, passAway:true, nextId:null, narrativeGains:gains.slice(), unlockedNow:[], record:true });
        if(passResult) settled = true;
      }
      if(!passResult){
        passResult = {title:sc.title, choice:choiceLabel, text:res.text || '', gains:gains.filter(g => !/^(代价|失去|失：|心魔\s*\+|气血\s*-|灵石\s*-)/.test(String(g))), months:0, unlockedNow:[], passAway:true};
      }
      passResult.passAway = true;
      state.mingTu.lastResult = passResult;
      bumpSceneCount(state);
      saveState();
      return {ok:true, passAway:true, result:state.mingTu.lastResult};
    }

    pushBookEntry(state, {type:'scene', title:sc.title, choice:choiceLabel, text:res.text, summary:(res.text||'').split('\n').pop().slice(0,50), gains:gains.slice(0,5)});
    if(!sc.urgent && sc.id.indexOf('gen_') !== 0) state.mingTu.seen[sc.id] = state.worldMonths||1;
    if(sc.id.indexOf('gen_') === 0){ const mt = ensureMingTu(state); if(mt._genCache) delete mt._genCache[sc.id]; }
    state.stats.events = (state.stats.events||0) + 1;

    if(months > 0){
      if(window.V55Clock && V3.advanceWorldTime) V3.advanceWorldTime(months, `命途·${sc.title}`, {deferSave:true,checkLifespan:false});
      else passMonths(months, `命途·${sc.title}`);
    }

    let nextId = null;
    if(typeof c.next === 'function') nextId = c.next(state);
    else if(c.next) nextId = c.next;
    state.mingTu.active = (nextId && SCENES[nextId]) ? nextId : null;
    if(nextId && SCENES[nextId]) state.mingTu.queue.unshift(nextId);
    if(sc.id.indexOf('gen_') === 0 && state.mingTu.active !== sc.id && state.mingTu.queue.indexOf(sc.id) < 0){
      delete SCENES[sc.id];
    }

    const added = Object.keys(state.unlock40 || {}).filter(k => !beforeUnlock.includes(k));
    const unlockedNow = added.map(k => {
      const d = FEATURE_DEFS.find(f => f.id === k);
      return {id:k, name:d?d.name:k, via:state.unlock40[k].via};
    });
    checkV4Lifespan();
    let result = null;
    if(S && rec && typeof S.finish === 'function'){
      result = S.finish(state, {
        kind:'story', title:sc.title, choice:choiceLabel, text:res.text || '',
        requestedMonths:months, nextId, narrativeGains:gains.slice(), unlockedNow, record:true
      });
      if(result) settled = true;
    }
    if(!result){
      if(window.V8Chains && typeof V8Chains.flush === 'function'){ try { V8Chains.flush(state); } catch(_){} }
      const cleanGains = gains.filter(g => !/^(代价|失去|失：|心魔\s*\+|气血\s*-|灵石\s*-)/.test(String(g)));
      result = {
        title: sc.title,
        choice: choiceLabel,
        text: res.text || '',
        summary: '历时 ' + months + ' 月',
        gains: cleanGains,
        costs: [],
        months,
        unlockedNow,
        nextId,
        toBreakBtn: gains.some(g => /速去|立刻|破境/.test(String(g))) && String(res.text || '').indexOf('破境') >= 0
      };
    }
    state.mingTu.lastResult = result;
    bumpSceneCount(state);
    saveState();
    return {ok:true, result:state.mingTu.lastResult};
  } catch(err){
    try { if(S && rec && !settled && typeof S.cancel === 'function') S.cancel(state); } catch(_){}
    throw err;
  } finally {
    if(chainBegun){ try { V8Chains.endAction(state, { flush:false }); } catch(_){} }
  }
}

function runTrackedChoice(index){
  if(choiceResolutionBusy) return {ok:false, text:'上一段选择仍在结算，请稍候。'};
  choiceResolutionBusy = true;
  try { return runTrackedChoiceNow(index); }
  finally { choiceResolutionBusy = false; }
}

/* 大限落幕：延寿、境界突破可解死劫；死则开启传承/转世 */
function ensureV34Immortal(s){
  if(window.V34Systems && typeof window.V34Systems.ensureV34 === 'function') return window.V34Systems.ensureV34(s);
  s.v34 = s.v34 || {};
  s.v34.injuries = s.v34.injuries || 0;
  return s.v34;
}
function checkV4Lifespan(force){
  if(!state || !state.created || !state.mortalV4) return false;
  if(isEternalLife(state)){ state.mortalDead = false; state.v4DoomGraceMonths = 0; return false; }
  if(state._breakInProgress && !force) return false;
  if((state.realm||0) >= 9){
    if(!force && remainYears(state) > 0){ state.mortalDead = false; return false; }
    const v = ensureV34Immortal(state);
    state.immortalTribMonth = (state.worldMonths||1) + Math.round(immortalCycleYears(state) * 12 * 0.85);
    state.hp = Math.max(1, Math.round(stats().maxHp * 0.45));
    state.heartDemon = Math.min(100, (state.heartDemon||0) + 12);
    v.injuries = Math.min(12, (v.injuries||0) + 2);
    state.immortalTribCount = (state.immortalTribCount||0) + 1;
    state.mortalDead = false;
    state.v4DoomGraceMonths = 0;
    try {
      const p = (state.v5plus || (state.v5plus = {}));
      p.combat = p.combat || {wounds:[]};
      p.combat.wounds = Array.isArray(p.combat.wounds) ? p.combat.wounds : [];
      p.combat.wounds.push({id:'wound_jie_' + Date.now() + '_' + state.immortalTribCount, type:'foundation', name:'道基裂纹', severity:2, desc:'纪元大劫留下的道基裂痕，破境成功率下降、天劫反噬加剧', lifePenaltyMonths:0, at:state.worldMonths||1});
      pushBookEntry(state, {type:'trib', title:'纪元大劫 · 天地重开', choice:'以道基承劫，再活一轮纪元', text:'古老钟声敲碎了仙域的云海，纪元大劫如约而至。你于劫雷与混沌风暴中站定，凡人寿数早已困不住你，但这一纪元的因果却在你道基上留下了深深的裂痕。\n\n大劫退去，天地重开。你的寿元不再以凡岁计量，下一轮纪元劫期的倒计时已然重新亮起。', summary:'扛过纪元大劫，道基添一道裂纹'});
    } catch(_){}
    try { toast('纪元大劫降临：天地重开，你扛过劫波，道基添了一道裂纹'); } catch(_){}
    saveState();
    return false;
  }
  if(effectiveRemainYears(state) <= 0 || force){
    if(force && remainYears(state) > 0) state.ageMonths = lifeMaxYears(state)*12;
    state.v4DoomGraceMonths = 0;
    if(state.mortalDead && window.__v4DeathModalOpen) return true;
    state.mortalDead = true;
    state.cultModeAuto = false;
    try { if(typeof autoTimer !== 'undefined' && autoTimer){ clearInterval(autoTimer); autoTimer = null; } } catch(_){}
    if(!state._deathRecorded){
      state._deathRecorded = true;
      try { if(typeof addLog === 'function') addLog(`寿元已尽，${state.name}于红尘中坐化，享年 ${ageYears()} 岁。`); } catch(_){}
      try { if(typeof V3.addChronicle === 'function') V3.addChronicle(`${state.name}寿尽坐化，享年 ${ageYears()} 岁。其一生事迹留在了人间。`, '坐化讣闻', {player:true}); } catch(_){}
    }
    saveState();
    if(V3.openV4DeathModal){
      window.__v4DeathModalOpen = true;
      setTimeout(() => { try { V3.openV4DeathModal(); } finally { window.__v4DeathModalOpen = false; } }, 20);
    }
    return true;
  }
  return false;
}

/* 接管底层的寿元计算（包括 V3.getLifespanYears 和合并存档） */
V3.getLifespanYears = function(s){
  s = s || state;
  if(isEternalLife(s)) return 99999999;
  return baseLifespanYears(s);
};
window.getLifespanYears = V3.getLifespanYears;

function checkLifespanV4(){
  if(state && state.mortalV4) return checkV4Lifespan(false);
  if(!state || !state.created || state.mortalDead) return false;
  if(isEternalLife(state)) return false;
  if((state.realm||0) >= 9) return false;
  if(state.ageMonths/12 >= V3.getLifespanYears(state)){ state.mortalDead = true; return true; }
  return false;
}
V3.checkLifespan = checkLifespanV4;
window.checkLifespan = checkLifespanV4;
V3.triggerLifespanEnd = function(){ checkV4Lifespan(true); };
window.triggerLifespanEnd = V3.triggerLifespanEnd;

/* 存档合并保护：禁止 v33 或旧合并把 immortalLife 默认填成 true */
const _safeMergeV34 = window.safeMerge;
if(typeof _safeMergeV34 === 'function'){
  window.safeMerge = function(base, saved){
    const out = _safeMergeV34(base, saved);
    out.immortalLife = (saved && saved.immortalLife === true) ? true : false;
    if(out.mortalV4 === undefined) out.mortalV4 = !!(saved && saved.mortalV4);
    return out;
  };
  try { safeMerge = window.safeMerge; } catch(_){}
}

const _mergeV3FieldsV34 = V3.mergeV3Fields;
if(typeof _mergeV3FieldsV34 === 'function'){
  V3.mergeV3Fields = function(out, savedRaw){
    const r = _mergeV3FieldsV34(out, savedRaw);
    if(r) r.immortalLife = (savedRaw && savedRaw.immortalLife === true) ? true : false;
    return r;
  };
}

const _advanceWorldTimeV34 = V3.advanceWorldTime;
if(typeof _advanceWorldTimeV34 === 'function'){
  V3.advanceWorldTime = function(months, reason, opts){
    const r = _advanceWorldTimeV34(months, reason, opts);
    if(state && state.mortalV4 && !state.mortalDead) checkV4Lifespan(false);
    return r;
  };
  window.advanceWorldTime = V3.advanceWorldTime;
}

V3.destiny = {
  FEATURE_DEFS, SCENES, GENERAL_POOL, STORY_NPC_PRESETS,
  baseLifespanYears, lifeMaxYears, effectiveLifeMax, ageYears, remainYears, effectiveRemainYears, isEternalLife,
  ensureMingTu, currentScene, peekCurrentScene, sceneCount, chooseCurrentBranch: runTrackedChoice, runTrackedChoiceNow,
  isUnlocked, unlockFeature, ensureStoryNpc, pushBookEntry, checkV4Lifespan, registerSceneFactory,
  passMonths, materializeGeneralScene, immortalCycleYears, sceneAvailable
};
window.V34Destiny = V3.destiny;
})();
