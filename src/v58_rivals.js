(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = window.V34Destiny || V3.destiny;

function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function h01(s, key){
  const str = String((s && s.worldSeed) || 'seed') + '|v58rivals|' + String(key || '');
  let h = 2166136261;
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 2246822507);
  h ^= h >>> 13; h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

const NAMES = ['叶惊鸿','顾听雪','陆问天','秦枕流','谢照夜','萧长歌','楚无衣','白鹿鸣','洛青鸾','闻归舟','沈星阑','苏照野'];
const ARCHETYPES = [
  {key:'sword', origin:'青荒剑奴之后', factionId:'sword', personality:'冷硬寡言，输一剑记十年', dream:'重铸古剑冢第一帝兵', weakness:'不擅周旋，最怕欠人情', move:'残锋十三式', speech:'话少，常以剑作答', growth:{base:1, rate:0.055, peak:9}},
  {key:'alchemy', origin:'丹鼎阁弃徒', factionId:'alchemy', personality:'温和执拗，救人先问药性', dream:'炼出能起死回生的九转丹', weakness:'心软，见伤者便走不动路', move:'青囊回春手', speech:'开口先谈火候与药性', growth:{base:0, rate:0.05, peak:8}},
  {key:'yao', origin:'南疆妖庭少主', factionId:'demonRace', personality:'骄傲护短，认亲不认理', dream:'让万妖古林不再向人族低头', weakness:'一激便怒，最恨旁人辱及族名', move:'万妖真形', speech:'句尾总带着一声轻哼', growth:{base:2, rate:0.06, peak:9}},
  {key:'buddha', origin:'小雷音行脚僧', factionId:'buddha', personality:'平和通透，偶尔一语噎人', dream:'渡尽九域心魔', weakness:'不肯伤无辜，常因此束手', move:'无相梵印', speech:'慢条斯理，爱打机锋', growth:{base:1, rate:0.045, peak:8}},
  {key:'demon', origin:'幽冥魔宫圣女', factionId:'demon', personality:'危险从容，笑意里藏着刀', dream:'把血河倒悬的旧账一笔笔讨回', weakness:'不信任何人，夜里睡不安稳', move:'红绡血刃', speech:'声线懒散，句句带钩', growth:{base:2, rate:0.065, peak:9}},
  {key:'dynasty', origin:'大胤边关世子', factionId:'dynasty', personality:'端正倔强，把责任看得比命重', dream:'守住洛京龙脉，不让边关再起烽烟', weakness:'不懂变通，常被规矩绊住', move:'龙旗破阵枪', speech:'一口官话，礼数周全', growth:{base:1, rate:0.05, peak:8}},
  {key:'wander', origin:'雾市散修', factionId:'wanderer', personality:'爽朗跳脱，爱赌也爱笑', dream:'在九域每一座城都留一块自己的招牌', weakness:'见宝眼开，容易被人拿捏', move:'惊鸿一掷', speech:'满口江湖黑话，爱拍人肩膀', growth:{base:0, rate:0.05, peak:7}},
  {key:'array', origin:'符阵世家旁支', factionId:'wanderer', personality:'细致多疑，落子先算三步', dream:'布一座困得住仙人的大阵', weakness:'近身便慌，最怕被贴身', move:'九宫锁灵阵', speech:'说话爱用数目，一句三算', growth:{base:1, rate:0.05, peak:8}},
  {key:'body', origin:'北原猎户之子', factionId:'wanderer', personality:'憨直好胜，认准了就不回头', dream:'靠一双拳头打进天骄榜首', weakness:'脑子转得慢，最怕绕弯子', move:'撼山拳', speech:'嗓门大，爱说“来打一场”', growth:{base:1, rate:0.06, peak:8}},
  {key:'talisman', origin:'西域画符孤女', factionId:'buddha', personality:'安静疏离，笔下却有雷霆', dream:'画出能镇住血河的符', weakness:'不善言辞，容易被人误会', move:'雷纹血符', speech:'声音轻，常只答半句', growth:{base:1, rate:0.05, peak:8}},
  {key:'beast', origin:'归墟鲛人遗脉', factionId:'tide', personality:'天真好奇，对陆地什么都想问', dream:'走遍九域，把海眼外的故事带回家', weakness:'离水太久便会虚弱', move:'潮生引', speech:'句尾爱带一声“呀”', growth:{base:0, rate:0.045, peak:8}},
  {key:'scroll', origin:'太一书院记名弟子', factionId:'sword', personality:'温文腹黑，笑着把人算计到底', dream:'编一部写尽九域天骄的列传', weakness:'手无缚鸡之力，全靠借势', move:'春秋一笔', speech:'客客气气，字字留后手', growth:{base:0, rate:0.05, peak:7}}
];
const SCENES = ['万族天骄台 · 九层玉阶','星海悬桥 · 断月当空','古剑冢外 · 万剑齐鸣','归墟潮台 · 鲛灯千盏'];
const RELATION_STEPS = ['陌生','对手','宿敌','盟友','知己','死敌'];
const TOURNAMENT_TITLE = '万族天骄 · 少年至尊';

function bibleOf(s){
  try { if(window.V56Bible && V56Bible.ensure) return V56Bible.ensure(s); } catch(_){}
  return null;
}
function factionName(s, id){
  const b = bibleOf(s);
  const f = b && b.factions ? b.factions.find(x => x.id === id) : null;
  return f ? f.name : '散修盟';
}
function buildRoster(s){
  const perm = ARCHETYPES.map((a, i) => ({ i, h:h01(s, 'name:' + i) })).sort((x, y) => x.h - y.h || x.i - y.i);
  const roster = ARCHETYPES.map((a, i) => {
    const name = NAMES[perm[i].i % NAMES.length];
    const seedBase = h01(s, 'base:' + a.key);
    const realm = a.growth.base + (seedBase > 0.55 ? 1 : 0);
    return {
      id:'rival_' + a.key, name, origin:a.origin, faction:factionName(s, a.factionId),
      personality:a.personality, dream:a.dream, weakness:a.weakness, move:a.move, speech:a.speech,
      growth:{ base:a.growth.base, rate:a.growth.rate, peak:a.growth.peak },
      realm, layer:1 + Math.floor(seedBase * 8), fame:20 + Math.floor(seedBase * 40), rank:i + 1,
      wins:0, losses:0, relationScore:0, met:false, active:false, alive:true, lastAt:num(s.worldMonths, 1)
    };
  });
  const activeOrder = roster.map((r, i) => ({ id:r.id, h:h01(s, 'active:' + r.id) })).sort((x, y) => x.h - y.h || String(x.id).localeCompare(String(y.id)));
  const activeIds = activeOrder.slice(0, 4).map(x => x.id);
  roster.forEach(r => { r.active = activeIds.indexOf(r.id) >= 0; });
  return roster;
}
function ensure(s){
  s = s || state;
  if(!s) return null;
  let r = s.v58Rivals;
  const seed = String(s.worldSeed || 'seed');
  const legacy = !r || typeof r !== 'object';
  if(legacy){
    r = s.v58Rivals = {
      roster:buildRoster(s),
      tournament:{ nextAt:Math.max(36, (Math.floor((num(s.worldMonths, 1) - 1) / 36) + 1) * 36), round:0, bracket:[], startedAt:0 },
      history:[]
    };
  }
  if(!Array.isArray(r.roster) || !r.roster.length) r.roster = buildRoster(s);
  if(!r.tournament || typeof r.tournament !== 'object') r.tournament = { nextAt:36, round:0, bracket:[], startedAt:0 };
  if(typeof r.tournament.nextAt !== 'number') r.tournament.nextAt = 36;
  if(typeof r.tournament.round !== 'number') r.tournament.round = 0;
  if(!Array.isArray(r.tournament.bracket)) r.tournament.bracket = [];
  if(!Array.isArray(r.history)) r.history = [];
  r.roster.forEach(row => {
    if(typeof row.relationScore !== 'number') row.relationScore = 0;
    if(typeof row.met !== 'boolean') row.met = false;
    if(typeof row.active !== 'boolean') row.active = false;
    if(typeof row.fameBonus !== 'number') row.fameBonus = 0;
  });
  r.history = r.history.filter(x => x && typeof x === 'object').slice(0, 30);
  if(r.history.length > 30) r.history.length = 30;
  return r;
}
function relationOf(row){
  if(!row || !row.met) return '陌生';
  const sc = num(row.relationScore, 0);
  if(sc >= 60) return '知己';
  if(sc >= 30) return '盟友';
  if(sc <= -50) return '死敌';
  if(sc < 0) return '宿敌';
  return '对手';
}
function grow(s){
  const r = ensure(s);
  if(!r) return [];
  const wm = Math.max(1, num(s.worldMonths, 1));
  const passed = Math.max(0, Math.floor((wm - 1) / 24));
  r.roster.forEach(row => {
    const g = row.growth || { base:1, rate:0.05, peak:8 };
    const base = num(g.base, 1);
    row.realm = clamp(Math.floor(base + passed * num(g.rate, 0.05)), 0, Math.min(9, num(g.peak, 8)));
    row.layer = 1 + ((passed * 3 + row.name.length) % 9);
    row.fame = Math.floor(20 + passed * 5 + row.wins * 9 - row.losses * 2 + num(row.fameBonus, 0) + h01(s, 'fame:' + row.id) * 30);
  });
  const ranked = r.roster.slice().sort((a, b) => b.fame - a.fame || String(a.id).localeCompare(String(b.id)));
  ranked.forEach((row, i) => { row.rank = i + 1; });
  return r.roster;
}
function activeRivals(s){
  const r = ensure(s);
  grow(s);
  return r.roster.filter(x => x.active);
}
function pushHistory(s, row){
  const r = ensure(s);
  if(!r) return;
  r.history.unshift(Object.assign({ at:num(s.worldMonths, 1) }, row));
  if(r.history.length > 30) r.history.length = 30;
}
function registerNpc(s, row){
  try {
    if(!D || !D.ensureStoryNpc) return;
    const npc = D.ensureStoryNpc('v58_' + row.id, {
      name:row.name, gender:'—', personality:row.personality, ageYears:18 + row.realm * 4,
      realmIdx:Math.min(6, row.realm), faction:'wanderer',
      bio:row.origin + '，' + row.personality + '。梦想：' + row.dream + '。',
      likes:['切磋','论道'], favor:30
    });
    if(npc && !npc.v58Rival){ npc.v58Rival = row.id; }
  } catch(_){}
}
function activePool(s, kind){
  const r = ensure(s);
  if(!r) return [];
  let list = r.roster.filter(x => x.active);
  if(kind === 'plea') list = list.filter(x => relationOf(x) !== '死敌');
  if(kind === 'feud') list = list.filter(x => {
    const rel = relationOf(x);
    return rel === '盟友' || rel === '知己';
  });
  return list;
}
function eventRival(s, kind){
  const list = activePool(s, kind || 'duel');
  if(!list.length) return null;
  const month = Math.max(1, Math.round(num(s && s.worldMonths, 1)));
  const roll = h01(s, 'event:' + (kind || 'duel') + ':' + month + ':' + list.map(x => x.id).join(','));
  return list[Math.floor(roll * list.length) % list.length] || null;
}
function npcVoice(s, npc, type){
  const id = npc && (npc.v58Rival || (String(npc.storyKey || '').indexOf('v58_') === 0 ? String(npc.storyKey).slice(4) : ''));
  const row = findRival(s, id);
  if(!row) return '';
  if(type === 'letter') return '一封短笺送到你手里，落款是' + row.name + '。纸上说，' + row.move + '最近又进了一层，' + row.faction + '里已经有人开始押他今年能走到哪一步；末尾留了一句：“' + row.dream + '，你到时候来看。”';
  if(type === 'visit') return row.name + '站在门外，衣角带着风尘，手里拎着从' + row.faction + '带来的旧酒。' + row.speech + '，他把酒坛往桌上一放：“今天不谈输赢，喝一场。”';
  if(type === 'plea') return row.name + '遣人带话：“' + row.weakness + '，这回真得请你搭把手。”来人还带着一枚刻着' + row.faction + '纹样的旧令，令边沾着未干的泥，显然一路赶得很急。';
  return row.name + '送来一枚刻着' + row.faction + '纹样的令牌，邀你同去万族天骄台看一场夜战。帖角写着：“' + row.move + '练成了，来给我挑挑毛病。”';
}
function npcClose(s, npc, option){
  const id = npc && npc.v58Rival;
  const row = findRival(s, id);
  if(!row) return '';
  if(option === 'decline' || option === 'refuse' || option === 'ignore') return row.name + '收起信物，神色淡了几分：“路还长，今日先记下。”';
  return row.name + '把信物按在掌心，认真道：“我记下了。下一回，换我站到你前面。”';
}
function eventChoice(s, id, action){
  s = s || state;
  const row = findRival(s, id);
  if(!row) return { ok:false, text:'这道天骄战书已经散在风里。', gains:[] };
  row.met = true;
  if(action === 'duel') return duel(s, id, { spendMonths:false });
  if(action === 'watch') return watch(s, id, { spendMonths:false });
  registerNpc(s, row);
  const v = (window.V34Systems && V34Systems.ensureV34) ? V34Systems.ensureV34(s) : (s.v34 = s.v34 || {});
  if(action === 'help'){
    row.relationScore = clamp(num(row.relationScore, 0) + 32, -100, 100);
    v.geniusFame = (v.geniusFame || 0) + 6;
    s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 1);
    pushHistory(s, { kind:'event', rivalId:row.id, name:row.name, text:'你替' + row.name + '揽下一桩麻烦，对方把你记进了同代名单。' });
    return { ok:true, text:row.name + '把麻烦摊在案上，最要紧的那一处正卡在' + row.weakness + '。你陪他跑完这一趟，又在众目睽睽下替他挡下追来的责难。' + row.name + '把随身信物按进你掌心：“' + row.dream + '，先欠你一回。往后有人动你，报我的名字。”', gains:['与' + row.name + '结为盟友', '名望 +6', '心魔 +1'], costs:['耗时 1 月'] };
  }
  if(action === 'advise'){
    row.relationScore = clamp(num(row.relationScore, 0) + 5, -100, 100);
    v.insight = Math.min(60, num(v.insight, 0) + 1);
    pushHistory(s, { kind:'event', rivalId:row.id, name:row.name, text:'你替' + row.name + '拆开局势，点出一条生路。' });
    return { ok:true, text:'你没有替他拔刀，只把案上的地图往亮处推了推，把三条退路和一处暗桩逐一指给他看。' + row.name + '盯着那道朱砂线看了很久，忽然笑了：“难怪' + row.weakness + '，原来是我把路看窄了。”临走时他把一枚旧符压在你的茶盏下。', gains:['悟性 +1', row.name + '关系更近'], costs:['耗时 1 月'] };
  }
  if(action === 'refuse'){
    row.relationScore = clamp(num(row.relationScore, 0) - 12, -100, 100);
    pushHistory(s, { kind:'event', rivalId:row.id, name:row.name, text:'你婉拒了' + row.name + '的求助。' });
    return { ok:true, text:'你把话说到一半，' + row.name + '已经明白。他没有纠缠，只把桌上的旧令收回袖中：“各人有各人的难处，我懂。”门外风紧，他的背影很快被雨幕吞没。', gains:[row.name + '关系转冷'], costs:['耗时 1 月'] };
  }
  if(action === 'declineDuel'){
    row.relationScore = clamp(num(row.relationScore, 0) - 3, -100, 100);
    pushHistory(s, { kind:'event', rivalId:row.id, name:row.name, text:'你推掉了' + row.name + '的约战。' });
    return { ok:true, text:'你把战书折好，托人原样送还。' + row.name + '听完来人的话，把' + row.move + '在指间转了一圈，笑道：“今日不比，那就把账记到下一回。”台下的人散得很慢，都在猜你们何时再碰面。', gains:[row.name + ' · 约战改期'], costs:['耗时 1 月'] };
  }
  if(action === 'reconcile'){
    row.relationScore = clamp(num(row.relationScore, 0) + 10, -100, 100);
    registerNpc(s, row);
    pushHistory(s, { kind:'event', rivalId:row.id, name:row.name, text:'你与' + row.name + '把旧盟的裂隙当面说开。' });
    return { ok:true, text:'你把那枚旧盟信物放回石台，把这段时日的误会一件件说清。' + row.name + '起先抱着手臂不接话，听到最后，伸手把信物推回你面前：“' + row.weakness + '，我也有错。下一场硬仗，还是一起走。”石台边的火盆爆出一串火星，映得两人影子重新并在一起。', gains:['与' + row.name + '关系回暖'], costs:['耗时 1 月'] };
  }
  if(action === 'break'){
    row.relationScore = -60;
    s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 2);
    pushHistory(s, { kind:'event', rivalId:row.id, name:row.name, text:'你与' + row.name + '当众割袍，从此反目。' });
    return { ok:true, text:'你把旧盟信物掷在地上，当着两族修士的面割断袍角。' + row.name + '没有去捡，只盯着你看了很久，眼底那点热意一点点冷下去：“好。从今日起，你的路我不再问，我的事也不劳你管。”风卷着碎布掠过石阶，四周静得能听见兵刃出鞘的轻响。', gains:['与' + row.name + '反目成仇', '心魔 +2'], costs:['耗时 1 月'] };
  }
  return { ok:false, text:'这一步没有落在战台的规矩里。', gains:[] };
}
function onNpcResolve(s, rivalId, type, option, favor){
  const row = findRival(s, rivalId);
  if(!row) return null;
  row.met = true;
  const delta = favor >= 8 ? 4 : favor > 0 ? 2 : favor <= -10 ? -6 : -2;
  row.relationScore = clamp(num(row.relationScore, 0) + delta, -100, 100);
  registerNpc(s, row);
  pushHistory(s, { kind:'npc', rivalId:row.id, name:row.name, text:'故人' + type + '后，' + row.name + '的态度发生了变化。' });
  return { relation:relationOf(row), delta };
}
function sagaCameo(s, sagaId, actIdx){
  if(actIdx !== 1 && actIdx !== 3) return null;
  const r = ensure(s);
  const list = r ? r.roster.filter(x => x.active) : [];
  if(!list.length) return null;
  const idx = Math.floor(h01(s, 'saga:' + sagaId + ':' + actIdx) * list.length) % list.length;
  return list[idx] || null;
}
function sagaCameoText(s, sagaId, actIdx){
  const row = sagaCameo(s, sagaId, actIdx);
  if(!row) return '';
  if(actIdx === 1) return '战台边的风卷起碎旗，' + row.name + '抱着兵器立在石阶尽头，' + row.move + '的余势把脚边碎石压成粉末。' + row.speech + '。' + row.name + '没有让路，只把“' + row.dream + '”这句话说得很轻，随后抬手示意你先过。';
  return '夜色压到城头，' + row.name + '托人送来一枚刻着' + row.faction + '纹样的旧令。来人转述：“' + row.weakness + '。若你还能从这一卷里走出来，我会在万族天骄台等你。”';
}
function onSagaResolve(s, sagaId, actIdx, choice){
  const row = sagaCameo(s, sagaId, actIdx);
  if(!row) return null;
  row.met = true;
  const delta = actIdx === 3 ? 4 : 2;
  row.relationScore = clamp(num(row.relationScore, 0) + delta, -100, 100);
  registerNpc(s, row);
  pushHistory(s, { kind:'saga', rivalId:row.id, name:row.name, text:'你与' + row.name + '在长篇篇章中再度照面。' });
  return { gain:row.name + ' · 天骄关系 +' + delta, rival:row };
}
function addFame(s, n){
  const r = ensure(s);
  if(!r) return;
  const inc = Math.max(1, Math.round(num(n, 0) * 0.6));
  r.roster.forEach(row => {
    if(row.active) row.fameBonus = Math.max(0, num(row.fameBonus, 0) + inc);
  });
  grow(s);
}
function findRival(s, id){ const r = ensure(s); return r.roster.find(x => x.id === id || x.name === id) || null; }

function duel(s, id, opts){
  opts = opts || {};
  s = s || state;
  const r = ensure(s);
  const row = findRival(s, id);
  if(!row) return { ok:false };
  row.met = true;
  registerNpc(s, row);
  const roll = h01(s, 'duel:' + row.id + ':' + num(s.worldMonths, 1));
  const my = num(s.realm, 0) * 9 + num(s.layer, 1) + Math.round(num(s.v34 && s.v34.geniusFame, 0) / 12) + roll * 12;
  const opp = row.realm * 9 + row.layer + Math.round(row.fame / 12) + h01(s, 'duelopp:' + row.id + ':' + num(s.worldMonths, 1)) * 12;
  const win = my >= opp;
  const v = (window.V34Systems && V34Systems.ensureV34) ? V34Systems.ensureV34(s) : (s.v34 = s.v34 || {});
  const gains = [], costs = [];
  if(win){
    row.losses++; row.relationScore = clamp(num(row.relationScore, 0) - 4, -100, 100);
    v.geniusWins = (v.geniusWins || 0) + 1;
    v.geniusFame = (v.geniusFame || 0) + 10;
    v.geniusRank = Math.min(9, (v.geniusRank || 0) + 1);
    gains.push('名望 +10', '天骄榜位 +1');
    pushHistory(s, { kind:'duel', rivalId:row.id, name:row.name, win:true, text:'你与' + row.name + '在战台交手，你赢了半招。' });
    var text = '战台上，' + row.name + '一出手便是' + row.move + '。你看准他换气的空当，抢上半步，一击定下胜负。' + row.name + '收势抱拳，只留一句：“下一回，我不会再输。”';
  } else {
    row.wins++; row.relationScore = clamp(num(row.relationScore, 0) - 2, -100, 100);
    v.geniusLosses = (v.geniusLosses || 0) + 1;
    s.hp = Math.max(1, Math.round(num(s.hp, 100) * 0.75));
    costs.push('气血受损');
    pushHistory(s, { kind:'duel', rivalId:row.id, name:row.name, win:false, text:'你挑战' + row.name + '未果，被' + row.move + '震下战台。' });
    var text = row.name + '的' + row.move + '比传闻中更快。你拆了三十余招，终究被一记变招扫下战台，胸口一阵翻涌。台下有人替你惋惜，也有人记住了' + row.name + '的名字。';
  }
  if(opts.spendMonths !== false) try { if(window.V34Systems && V34Systems.spendMonths) V34Systems.spendMonths(1, '天骄战台 · ' + row.name); } catch(_){}
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  return { ok:true, win, text, gains, costs, rival:row };
}
function watch(s, id, opts){
  opts = opts || {};
  s = s || state;
  const row = findRival(s, id);
  if(!row) return { ok:false };
  row.met = true;
  registerNpc(s, row);
  row.relationScore = clamp(num(row.relationScore, 0) + 3, -100, 100);
  const v = (window.V34Systems && V34Systems.ensureV34) ? V34Systems.ensureV34(s) : (s.v34 = s.v34 || {});
  v.insight = Math.min(60, num(v.insight, 0) + 1);
  pushHistory(s, { kind:'watch', rivalId:row.id, name:row.name, text:'你观' + row.name + '演武，悟性 +1。' });
  if(opts.spendMonths !== false) try { if(window.V34Systems && V34Systems.spendMonths) V34Systems.spendMonths(1, '观战悟道 · ' + row.name); } catch(_){}
  return { ok:true, text:'你站在台下看' + row.name + '演完一整套' + row.move + '。他收势时朝你这边看了一眼，没有说话，只把剑穗上的尘土弹了弹。回程路上，那几式变化在你脑中反复回放，许多想不通的关窍松动了。', gains:['悟性 +1', row.name + ' · 关系更近一分'], costs:[] };
}
function alliance(s, id, opts){
  opts = opts || {};
  s = s || state;
  const row = findRival(s, id);
  if(!row) return { ok:false };
  if(relationOf(row) === '死敌') return { ok:false, msg:'死敌之间，没有结盟可言。' };
  row.met = true;
  row.relationScore = Math.max(num(row.relationScore, 0), 30);
  registerNpc(s, row);
  pushHistory(s, { kind:'ally', rivalId:row.id, name:row.name, text:'你与' + row.name + '结为盟友。' });
  if(opts.spendMonths !== false) try { if(window.V34Systems && V34Systems.spendMonths) V34Systems.spendMonths(1, '与' + row.name + '结盟'); } catch(_){}
  return { ok:true, text:row.name + '听完你的来意，沉默了很久，才把随身的一枚信物抛给你：“先说明白，我帮你，不等于服你。哪天你挡了我的道，我照样会动手。”你们在战台边击掌为誓，远处有人已经把这一幕记进了天骄谱。', gains:['与' + row.name + '结为盟友', '群像关系变化'], costs:['耗时 1 月'] };
}
function betray(s, id){
  s = s || state;
  const row = findRival(s, id);
  if(!row) return { ok:false };
  const rel = relationOf(row);
  if(rel !== '盟友' && rel !== '知己') return { ok:false, msg:'只有盟友或知己，才谈得上背刺。' };
  row.relationScore = -60;
  s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 3);
  try { if(window.bagAdd) bagAdd('jade', 2); } catch(_){}
  if(window.V34Systems && V34Systems.ensureV34){ V34Systems.ensureV34(s).geniusFame = (V34Systems.ensureV34(s).geniusFame || 0) + 8; }
  pushHistory(s, { kind:'betray', rivalId:row.id, name:row.name, text:'你背刺了' + row.name + '，从此反目成仇。' });
  return { ok:true, text:'你把' + row.name + '的信任卖了个好价钱。他站在原地看着你，眼里的光一点点冷下去，最后只留下一句：“我记住了。”从今日起，' + row.name + '把你写进了死敌那一页。', gains:['紫晶髓 +2', '名望 +8', '关系转为死敌'], costs:['心魔 +3'] };
}

function tournamentDue(s, month){
  const r = ensure(s);
  const t = r.tournament;
  return t.round === 0 && month >= t.nextAt;
}
function startTournament(s, month){
  const r = ensure(s);
  const t = r.tournament;
  if(t.round > 0) return false;
  const pool = activeRivals(s).slice().sort((a, b) => b.fame - a.fame);
  t.round = 1;
  t.startedAt = month;
  t.bracket = pool.slice(0, 3).map(x => x.id);
  t.nextAt = month + 36;
  pushHistory(s, { kind:'tournament', round:1, text:'万族天骄争锋开台，你抽中的第一位对手是' + (findRival(s, t.bracket[0]) || {}).name + '。' });
  try { if(V3.addChronicle) V3.addChronicle('万族天骄争锋开台，九域同代齐聚战台，' + (findRival(s, t.bracket[0]) || {}).name + '首轮拦路。', '天骄争锋', { target:s }); } catch(_){}
  return true;
}
function tick(s, month){
  s = s || state;
  if(!s || !s.created) return 0;
  const r = ensure(s);
  grow(s);
  const m = Math.max(1, Math.round(num(month, num(s.worldMonths, 1))));
  let started = 0;
  if(tournamentDue(s, m)) started = startTournament(s, m) ? 1 : 0;
  return started;
}
function roundInfo(s){
  const r = ensure(s);
  const t = r.tournament;
  if(!t.round) return null;
  const opp = findRival(s, t.bracket[t.round - 1]) || activeRivals(s)[0];
  const scene = SCENES[(t.round - 1 + Math.floor(h01(s, 'scene:' + t.round) * SCENES.length)) % SCENES.length];
  return { round:t.round, opponent:opp, scene };
}
function playRound(s, choiceIdx){
  s = s || state;
  const r = ensure(s);
  const t = r.tournament;
  if(!t.round || t.round > 3) return { ok:false };
  const info = roundInfo(s);
  const opp = info.opponent;
  const idx = clamp(Number(choiceIdx) || 0, 0, 1);
  const roll = h01(s, 'tour:' + t.startedAt + ':' + t.round + ':' + idx);
  const my = num(s.realm, 0) * 9 + num(s.layer, 1) + Math.round(num(s.v34 && s.v34.geniusFame, 0) / 14) + (idx === 0 ? 6 : 2) + roll * 10;
  const oppScore = opp.realm * 9 + opp.layer + Math.round(opp.fame / 14) + h01(s, 'touropp:' + t.startedAt + ':' + t.round) * 10;
  const win = my >= oppScore;
  const gains = [], costs = [];
  const settle = () => {
    try { if(window.V34Systems && V34Systems.spendMonths) V34Systems.spendMonths(1, '万族天骄争锋'); } catch(_){}
  };
  if(!win){
    opp.wins++; opp.relationScore = clamp(num(opp.relationScore, 0) - 2, -100, 100);
    t.round = 0;
    t.bracket = [];
    s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 1);
    pushHistory(s, { kind:'tournament', result:'out', opponent:opp.name, round:info.round, text:'止步第 ' + info.round + ' 轮，败于' + opp.name + '。' });
    settle();
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    return { ok:true, win:false, done:true, round:info.round, opponent:opp, scene:info.scene, text:info.scene + '上，' + opp.name + '的' + opp.move + '封死了你所有的去路。你拼到最后一口气，还是被震落战台。台下没有嘘声，只有一片安静的叹息。你记住了这一败，也记住了' + opp.name + '的名字。', gains:['名望 +2'], costs:['耗时 1 月', '心魔 +1'] };
  }
  opp.losses++; opp.relationScore = clamp(num(opp.relationScore, 0) - 3, -100, 100);
  gains.push('名望 +6');
  const v = (window.V34Systems && V34Systems.ensureV34) ? V34Systems.ensureV34(s) : (s.v34 = s.v34 || {});
  v.geniusFame = (v.geniusFame || 0) + 6;
  if(t.round >= 3){
    t.round = 0;
    t.bracket = [];
    const src = 2;
    try { if(V34Systems.ensureV34) V34Systems.ensureV34(s).sourceStudy = (V34Systems.ensureV34(s).sourceStudy || 0) + src; } catch(_){}
    try { if(window.bagAdd) bagAdd('jade', 2); } catch(_){}
    v.geniusFame = (v.geniusFame || 0) + 24;
    v.geniusRank = Math.max(v.geniusRank || 0, 6);
    try { if(window.V58Aspect && V58Aspect.addMarks) V58Aspect.addMarks(s, 2, '万族天骄争锋'); } catch(_){}
    const ym = Math.floor(num(s.worldMonths, 1) / 12);
    const key = 'v58_tournament_' + ym;
    try {
      if(window.V55Story && V55Story.setCausal && !V55Story.causal(s, key)){
        V55Story.setCausal(s, key, '天骄争锋冠军', '你在第 ' + ym + ' 年的万族天骄争锋中连过三轮，夺下少年至尊称号。', 'v58rivals');
      }
    } catch(_){}
    try {
      if(V3.generateRumor) V3.generateRumor(s, { source:'万族天骄台', title:'少年至尊出世', kind:'tianjiao', lifespan:36, credibility:'万人亲见' });
    } catch(_){}
    try { if(V3.addChronicle) V3.addChronicle('万族天骄争锋落幕，你连过三轮，夺得「' + TOURNAMENT_TITLE + '」。', '天骄争锋', { target:s }); } catch(_){}
    gains.push('称号 · ' + TOURNAMENT_TITLE, '本源 +' + src, '紫晶髓 +2', '法相道痕 +2', '名望 +24');
    s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 1);
    pushHistory(s, { kind:'tournament', result:'champion', opponent:opp.name, round:3, text:'你夺得万族天骄争锋冠军，称号「' + TOURNAMENT_TITLE + '」。' });
    settle();
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    return { ok:true, win:true, done:true, champion:true, round:3, opponent:opp, scene:info.scene, text:info.scene + '上，' + opp.name + '把' + opp.move + '催到极处，整座战台都在震颤。你踏前半步，以伤换势，在她收招的间隙一击定音。三轮皆胜，战台下数万修士齐声念出你的名字，金榜之上，「' + TOURNAMENT_TITLE + '」五个字亮得刺眼。', gains, costs:['耗时 1 月', '心魔 +1'] };
  }
  const roundDone = t.round;
  t.round += 1;
  const nextOpp = findRival(s, t.bracket[t.round - 1]);
  pushHistory(s, { kind:'tournament', round:roundDone, opponent:opp.name, win:true, text:'第 ' + roundDone + ' 轮胜' + opp.name + '。' });
  settle();
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  return { ok:true, win:true, done:false, round:roundDone, opponent:opp, nextOpponent:nextOpp, scene:info.scene, text:info.scene + '上，' + opp.name + '的' + opp.move + '被你一步步拆开。最后一击落下，台边铜锣响了三声。你收势站定，下一轮的对手' + (nextOpp ? '「' + nextOpp.name + '」' : '') + '已经在阶下等你了。', gains, costs:['耗去 1 月'] };
}

function tournamentLabel(s){
  const r = ensure(s);
  const t = r.tournament;
  if(t.round > 0){
    const info = roundInfo(s);
    return '进行中 · 第 ' + t.round + '/3 轮 · 对手 ' + (info && info.opponent ? info.opponent.name : '待定');
  }
  return '下次开台 · 第 ' + t.nextAt + ' 月';
}

function mingtuCard(s){
  s = s || state;
  if(!s || !s.created) return '';
  if(!window.V6Discovery || !V6Discovery.isFound(s, 'rivals')) return '';
  const r = ensure(s);
  grow(s);
  const act = r.roster.filter(x => x.active);
  const top = act.slice().sort((a, b) => b.fame - a.fame)[0];
  return '<div class="v5plus-card" id="v58RivalsCard" data-v58r="card" style="margin-top:8px;padding:9px 10px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
      '<div><b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13px;color:#3b3328">万族天骄谱 · 群像争锋</b> ' +
      '<span style="font-size:10.5px;color:#8a6a2b">' + esc(tournamentLabel(s)) + '</span></div>' +
      '<button type="button" data-v58r="open" style="border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:8px;font-size:11px;font-weight:600;padding:4px 8px;min-height:28px;white-space:nowrap">天骄谱 ›</button>' +
    '</div>' +
    '<div style="font-size:11px;line-height:1.5;color:#7b7062;margin-top:3px">' + esc(top ? ('本世同代 ' + act.map(x => x.name).join('、') + ' · 当前风头最盛：' + top.name + '（第 ' + top.rank + ' 名）') : '同代天骄尚未登场。') + '</div>' +
  '</div>';
}

function rivalRowHtml(s, row){
  const rel = relationOf(row);
  const E = esc;
  const btn = (act, label) => '<button type="button" data-v58r="' + act + '" data-id="' + E(row.id) + '" style="border:1px solid #d8c9ad;background:#fffaf0;color:#5e4a24;border-radius:8px;font-size:10.5px;padding:4px 7px;min-height:30px">' + label + '</button>';
  return '<div data-v58r-rival="' + E(row.id) + '" style="padding:8px 0;border-top:1px solid #f0ebe1">' +
    '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">' +
      '<b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13px;color:#3b3328">' + E(row.name) + ' <span style="font-weight:400;font-size:10.5px;color:#8a6a2b">' + E(row.origin) + ' · ' + E(row.faction) + '</span></b>' +
      '<span style="font-size:10.5px;color:' + (rel === '死敌' || rel === '宿敌' ? '#a83a2c' : rel === '盟友' || rel === '知己' ? '#3e6b58' : '#8a6a2b') + ';white-space:nowrap">' + E(rel) + ' · 第 ' + E(row.rank) + ' 名</span>' +
    '</div>' +
    '<div style="font-size:11px;line-height:1.55;color:#5e5344">' + E(row.personality) + ' · 梦想：' + E(row.dream) + '</div>' +
    '<div style="font-size:11px;line-height:1.55;color:#7b7062">弱点：' + E(row.weakness) + ' · 招式：' + E(row.move) + ' · 说话：' + E(row.speech) + '</div>' +
    '<div style="font-size:10.5px;color:#8a7f6e">境界 ' + E(row.realm) + ' 重 · 名望 ' + E(row.fame) + ' · 战绩 ' + E(row.wins) + ' 胜 ' + E(row.losses) + ' 负</div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px">' + btn('duel', '挑战') + btn('watch', '观战') + btn('ally', '结盟') + (rel === '盟友' || rel === '知己' ? btn('betray', '背刺') : '') + '</div>' +
  '</div>';
}
function panelHtml(s){
  s = s || state;
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'rivals')) return '';
  const r = ensure(s);
  grow(s);
  const E = esc;
  const act = r.roster.filter(x => x.active);
  const info = roundInfo(s);
  const v = (window.V34Systems && V34Systems.ensureV34) ? V34Systems.ensureV34(s) : (s.v34 || {});
  const tourHtml = info
    ? '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">' + E(info.scene) + ' · 第 ' + E(info.round) + ' 轮，对手「' + E(info.opponent.name) + '」（' + E(info.opponent.move) + '，境界 ' + E(info.opponent.realm) + ' 重）。<br>选择打法：</div>' +
      '<div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">' +
        '<button type="button" data-v58r="tour" data-i="0" style="flex:1;min-width:120px;border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:9px;padding:7px 9px;font-size:12px;font-weight:600;min-height:40px">强攻 · 以势压人</button>' +
        '<button type="button" data-v58r="tour" data-i="1" style="flex:1;min-width:120px;border:1px solid #d8c9ad;background:#fffdf8;color:#5e4a24;border-radius:9px;padding:7px 9px;font-size:12px;min-height:40px">稳守 · 后发制人</button>' +
      '</div>'
    : '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">' + E(tournamentLabel(s)) + '。每 36 个月开台一次，三轮淘汰，每轮对手、场景、打法各有变数；夺魁者得专属称号、资源、因果与九域传闻。</div>';
  const hist = r.history.length ? r.history.slice(0, 12).map(h => '<div style="padding:4px 0;border-top:1px solid #f0ebe1;font-size:11px;line-height:1.55;color:#5e5344"><span style="color:#968a78">第 ' + E(h.at) + ' 月</span> · ' + E(h.text || '') + '</div>').join('') : '<div style="font-size:11px;color:#968a78;padding-top:4px">天骄谱尚未落笔。</div>';
  return '<div style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>万族天骄争锋</b><span style="font-size:11px;color:#8a6a2b">' + E(tournamentLabel(s)) + '</span></div>' + tourHtml + '</div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>本世群像 · 四位同代天骄</b><span style="font-size:11px;color:#8a6a2b">名望 ' + E(v.geniusFame || 0) + '</span></div>' +
      act.map(row => rivalRowHtml(s, row)).join('') + '</div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>天骄谱 · 十二人</b><span style="font-size:11px;color:#8a6a2b">按名望排位</span></div>' +
      r.roster.slice().sort((a, b) => a.rank - b.rank).map(row => '<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px solid #f0ebe1;font-size:11px;color:#5e5344"><span>' + E(row.rank) + ' · ' + E(row.name) + ' <span style="color:#968a78">' + E(row.faction) + '</span></span><span style="color:#8a6a2b">' + E(relationOf(row)) + (row.active ? ' · 本世' : '') + '</span></div>').join('') + '</div>' +
    '<div class="v5plus-card" style="padding:9px 10px"><div class="v5plus-card-head"><b>天骄近况</b><span style="font-size:11px;color:#8a6a2b">最近 ' + E(r.history.length) + ' 条</span></div>' + hist + '</div>' +
    '</div>';
}
function openModalHtml(html){ if(window.openModal) window.openModal(html, false); }
function openPanel(){
  const s = state;
  if(!s) return;
  if(!window.V6Discovery || !V6Discovery.isFound(s, 'rivals')) return false;
  ensure(s);
  openModalHtml('<div class="modal-head"><h2>万族天骄谱 · 群像争锋</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body">' + panelHtml(s) + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起天骄谱</button></div>');
  return true;
}
function showOutcome(res){
  const E = esc;
  const gains = (res.gains || []).map(g => '<span style="display:inline-block;font-size:10.5px;color:#3e6b58;background:#edf6f1;border:1px solid #cfe3d8;border-radius:8px;padding:1px 6px;margin:2px 3px 0 0">' + E(g) + '</span>').join('');
  const costs = (res.costs || []).map(g => '<span style="display:inline-block;font-size:10.5px;color:#9a3a2c;background:#fbeeea;border:1px solid #e8c7bf;border-radius:8px;padding:1px 6px;margin:2px 3px 0 0">' + E(g) + '</span>').join('');
  openModalHtml('<div class="modal-head"><h2>' + E(res.champion ? '天骄争锋 · 夺魁' : res.win === false ? '天骄争锋 · 惜败' : '群像争锋') + '</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body"><div style="font-size:12px;line-height:1.7;color:#3b3328">' +
      '<div class="v5plus-card" style="padding:9px 10px;margin-bottom:9px"><div class="v5plus-result-text"><p>' + E(res.text || '') + '</p></div>' +
      (gains ? '<div style="margin-top:6px">' + gains + '</div>' : '') + (costs ? '<div style="margin-top:5px">' + costs + '</div>' : '') + '</div>' +
      '<button type="button" data-v58r="open" class="btn primary block" style="min-height:44px">回到天骄谱</button>' +
      '<button type="button" data-close="1" class="btn block" style="margin-top:6px;min-height:40px">收起此页</button>' +
    '</div></div>');
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v58r]') : null;
  if(!el || el.disabled) return;
  const act = el.dataset.v58r;
  if(act === 'card') return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = state;
  if(act === 'open'){ openPanel(); return; }
  if(act === 'duel' || act === 'watch' || act === 'ally' || act === 'betray'){
    const fn = act === 'duel' ? duel : act === 'watch' ? watch : act === 'ally' ? alliance : betray;
    const res = fn(s, el.dataset.id);
    if(!res.ok){ try { if(typeof toast === 'function') toast(res.msg || '此刻不便'); } catch(_){} return; }
    showOutcome(res);
    return;
  }
  if(act === 'tour'){
    const res = playRound(s, Number(el.dataset.i) || 0);
    if(!res.ok){ try { if(typeof toast === 'function') toast('争锋尚未开台'); } catch(_){} return; }
    showOutcome(res);
  }
}

function boot(){
  document.addEventListener('click', handleClick, true);
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try { V55Clock.registerStage('age', function(ctx){ const s = ctx && ctx.s; if(s && s.created && !s.mortalDead) tick(s, s.worldMonths); }, 'v58-rivals-tick'); } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V58Rivals = {
  version:'7.0.0', NAMES, ARCHETYPES, TOURNAMENT_TITLE, ensure, grow, activeRivals, relationOf, addFame,
  eventRival, eventChoice, npcVoice, npcClose, onNpcResolve, sagaCameo, sagaCameoText, onSagaResolve,
  findRival, duel, watch, alliance, betray, tick, startTournament, tournamentDue, roundInfo, playRound, tournamentLabel,
  panelHtml, openPanel, mingtuCard, roster(s){ const r = ensure(s || state); return r ? r.roster.slice() : []; }
};
})();
