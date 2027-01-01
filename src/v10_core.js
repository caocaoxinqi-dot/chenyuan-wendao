(function(){
'use strict';

const VERSION = '10.0.0';
const CORE_SCHEMA = 1;
const MAX_LOGS = 160;
const MAX_TX = 80;
const MAX_CLAIMS = 500;
const MAX_PROCESSED = 500;
const MAX_LINK_RUNS = 240;
const MAX_ERRORS = 40;
const MAX_NUMBER = 1000000000000;
const MAX_SAFE_NUMBER = Number.MAX_SAFE_INTEGER;

const THEMES = [
  { id:'ink', name:'水墨青山', desc:'浅色宣纸、青绿山水、墨色文字', color:'#f2efe5' },
  { id:'star', name:'玄夜星河', desc:'深蓝夜幕、星辰、金色纹饰', color:'#08111f' },
  { id:'crimson', name:'魔道赤月', desc:'暗黑岩石、深红月色、暗金纹理', color:'#130b0d' }
];

const DIFFICULTIES = [
  {
    id:'xiaoyao', name:'逍遥人生', desc:'资源更丰，失败更轻，适合看故事与轻松养成。',
    reward:1.22, cost:0.86, risk:0.78, growth:1.16, enemy:0.88, marketBuy:0.94, marketSell:1.08, death:0.85
  },
  {
    id:'niting', name:'逆天修仙', desc:'标准体验，成长、经营、战斗与探索相对均衡。',
    reward:1, cost:1, risk:1, growth:1, enemy:1, marketBuy:1, marketSell:1, death:1
  },
  {
    id:'dadao', name:'大道争锋', desc:'资源紧、敌人强、选择代价更重，适合追求策略与挑战。',
    reward:0.86, cost:1.15, risk:1.24, growth:0.9, enemy:1.16, marketBuy:1.1, marketSell:0.94, death:1.18
  }
];

const PACE = [
  { id:'careful', name:'从容', desc:'重要变化逐项停下说明。' },
  { id:'normal', name:'标准', desc:'默认节奏，遇到重要事件自动暂停。' },
  { id:'quick', name:'迅捷', desc:'普通收益合并展示，重大事件仍会暂停。' }
];

const TEXT_SPEED = [
  { id:'slow', name:'慢', ms:42 },
  { id:'normal', name:'标准', ms:24 },
  { id:'fast', name:'快', ms:10 },
  { id:'instant', name:'即时', ms:0 }
];

function achFactList(s){
  const out = {};
  const h = s && s.v10Open02 && s.v10Open02.honors;
  if(h && h.facts && typeof h.facts === 'object'){
    Object.keys(h.facts).forEach(function(id){
      const f = h.facts[id];
      if(f && typeof f === 'object' && f.id) out[String(f.id)] = f;
    });
  }
  const o8 = s && s.v10Open08;
  if(o8 && Array.isArray(o8.outbox)){
    o8.outbox.forEach(function(f){
      if(!f || typeof f !== 'object' || !f.id) return;
      if(f.type !== 'economy.crafted') return;
      const id = String(f.id);
      if(!out[id]) out[id] = f;
    });
  }
  return Object.keys(out).map(function(id){ return out[id]; });
}
function craftState(s){
  const c = s && s.v10Craft && typeof s.v10Craft === 'object' ? s.v10Craft : {};
  const st = c.stats && typeof c.stats === 'object' ? c.stats : {};
  let factBrew = 0, factForge = 0, factCommission = 0;
  achFactList(s).forEach(function(f){
    if(!f || f.type !== 'economy.crafted') return;
    const d = f.data && typeof f.data === 'object' ? f.data : {};
    const kind = str(d.kind || '');
    const cnt = Math.max(1, round(d.count, 1));
    if(kind === 'brew') factBrew += cnt;
    else if(kind === 'forge') factForge += 1;
    else if(kind === 'commission') factCommission += cnt;
  });
  const statBrew = Math.max(0, round(st.brewed, 0));
  const statForge = Math.max(0, round(st.forged, 0));
  const brewPills = Math.max(statBrew, factBrew) + factCommission;
  const forged = Math.max(statForge, factForge);
  let v7Brew = 0;
  const al = s && s.v7Alchemy;
  if(al && Array.isArray(al.history)) v7Brew = al.history.filter(function(x){ return x && x.kind === 'brew'; }).length;
  const legacyTotal = Math.max(0, round(s && s.stats && s.stats.crafts, 0));
  const recipes = Array.isArray(s && s.customRecipes) ? s.customRecipes : [];
  let rPill = 0, rEquip = 0, rTalisman = 0, rAll = 0;
  recipes.forEach(function(r){
    if(!r) return;
    const n = Math.max(0, round(r.crafted, 0));
    rAll += n;
    if(r.mode === 'equip') rEquip += n;
    else if(r.mode === 'talisman') rTalisman += n;
    else rPill += n;
  });
  const legacyOther = Math.max(0, legacyTotal - rAll);
  const legacyPill = rPill + legacyOther;
  const legacyEquip = rEquip;
  const legacyTalisman = rTalisman;
  const est = s && s.v10Estate && typeof s.v10Estate === 'object' ? s.v10Estate : {};
  const harvests = Math.max(0, round(est.harvests, 0));
  const fac = est.fac && typeof est.fac === 'object' ? est.fac : {};
  let builtLevels = 0, builtCount = 0;
  Object.keys(fac).forEach(function(k){
    const lv = Math.max(0, round(fac[k], 0));
    builtLevels += lv;
    if(lv > 0) builtCount++;
  });
  const prof = c.prof && typeof c.prof === 'object' ? c.prof : {};
  const profCount = Object.keys(prof).length;
  const rankXp = [0, 120, 420, 1100, 2600, 6000, 12000, 24000];
  let maxRank = 0;
  Object.keys(prof).forEach(function(id){
    let lv = 0;
    try {
      if(typeof window !== 'undefined' && window.V10Craft && typeof window.V10Craft.levelOf === 'function'){
        lv = Math.max(0, round(window.V10Craft.levelOf(s, id), 0));
      }
    } catch(_){ void 0; }
    if(!lv){
      const xp = Math.max(0, round(prof[id] && prof[id].xp, 0));
      lv = 0;
      for(let i = 0; i < rankXp.length; i++) if(xp >= rankXp[i]) lv = i;
    }
    if(lv + 1 > maxRank) maxRank = lv + 1;
  });
  const brewSuccess = (brewPills + v7Brew + legacyPill) > 0;
  const forgeSuccess = (forged + legacyEquip) > 0;
  const talismanSuccess = legacyTalisman > 0;
  const anySuccess = brewSuccess || forgeSuccess || talismanSuccess;
  const totalCraft = brewPills + v7Brew + forged + legacyTotal;
  return {
    brewPills:brewPills, forged:forged, v7Brew:v7Brew, legacyPill:legacyPill, legacyEquip:legacyEquip,
    legacyTalisman:legacyTalisman, legacyTotal:legacyTotal, harvests:harvests, builtLevels:builtLevels,
    builtCount:builtCount, profCount:profCount, maxRank:maxRank, brewSuccess:brewSuccess,
    forgeSuccess:forgeSuccess, talismanSuccess:talismanSuccess, anySuccess:anySuccess, totalCraft:totalCraft
  };
}
function achBattleWins(s){
  const a = s && s.v9Arena && typeof s.v9Arena === 'object' ? s.v9Arena : {};
  const arenaWins = Math.max(0, round(a.wins, 0));
  const arenaHist = arr(a.history).filter(function(x){ return x && x.win === true; }).length;
  const arenaChal = arr(a.challenges).filter(function(x){ return x && x.win === true; }).length;
  const arena = Math.max(arenaWins, arenaHist, arenaChal);
  const v8 = s && s.v8Combat && Array.isArray(s.v8Combat.history) ? s.v8Combat.history : [];
  const v10 = s && s.v10Combat && Array.isArray(s.v10Combat.history) ? s.v10Combat.history : [];
  const seen = {};
  function keyOf(id){
    const text = str(id || '');
    return text.indexOf('v10_') === 0 ? text.slice(4) : text;
  }
  let other = 0;
  v8.forEach(function(row){
    if(!row || row.win !== true) return;
    if(str(row.source || '') === 'arena') return;
    const k = keyOf(row.id);
    if(!k || seen[k]) return;
    seen[k] = true; other++;
  });
  v10.forEach(function(row){
    if(!row || row.win !== true) return;
    if(str(row.source || '') === 'arena') return;
    if(row.status && row.status !== 'won') return;
    const k = keyOf(row.id);
    if(!k || seen[k]) return;
    seen[k] = true; other++;
  });
  return arena + other;
}
function achPeople(s){
  const b = s && s.v8Bonds && s.v8Bonds.people && typeof s.v8Bonds.people === 'object' ? Object.keys(s.v8Bonds.people).length : 0;
  const c = s && s.v9Crew && typeof s.v9Crew === 'object' ? s.v9Crew : {};
  const crew = arr(c.reds).length + arr(c.followers).length + arr(c.disciples).length + arr(c.sectDisciples).length;
  const npc = arr(s && s.npcs).filter(function(n){ return n && n.alive !== false && n.v8Known === true; }).length;
  return Math.max(0, b + crew + npc);
}
function achSectInfo(s){
  const old = s && s.v9Sect && typeof s.v9Sect === 'object' ? s.v9Sect : {};
  const now = s && s.v10Sect && typeof s.v10Sect === 'object' ? s.v10Sect : {};
  const oldRank = Math.max(0, round(old.rank, 0));
  const newRank = Math.max(0, round(now.rank, 0));
  const buildings = now.buildings && typeof now.buildings === 'object' ? Object.keys(now.buildings).filter(function(k){
    const row = now.buildings[k];
    return row && Math.max(0, round(row.level, 0)) > 0;
  }).length : 0;
  const cores = arr(now.coreDisciples).filter(function(d){ return d && d.alive !== false; }).length;
  const oldDisciples = arr(old.disciples).length;
  const crewSect = arr(s && s.v9Crew && s.v9Crew.sectDisciples).length;
  const groupPop = arr(now.groups).reduce(function(n, g){ return n + Math.max(0, num(g && g.count, 0)); }, 0);
  const population = Math.max(0, groupPop + oldDisciples + crewSect);
  const legacySect = !!(s && s.sect && s.sect !== 'wanderer' && s.sect !== 'none');
  const created = now.created === true || oldRank > 0 || oldDisciples > 0 || crewSect > 0 || legacySect;
  const score = Math.max(0, round(
    oldRank * 3 + newRank * 4 + buildings * 2 + cores * 2 +
    (arr(old.disciples).length + cores + groupPop / 20) +
    num(old.contribution, 0) / 30 + num(old.prestige, 0) / 40 +
    num(now.resources && now.resources.influence, 0) / 20
  ));
  return {
    created:created, buildings:buildings, cores:cores, oldDisciples:oldDisciples, crewSect:crewSect,
    population:population, rank:newRank, score:score,
    firstDisciple:(cores + oldDisciples + crewSect) > 0
  };
}
function achExploreInfo(s){
  const e = s && s.v10Explore && typeof s.v10Explore === 'object' ? s.v10Explore : {};
  const st = e.stats && typeof e.stats === 'object' ? e.stats : {};
  const sec = e.secret && typeof e.secret === 'object' ? e.secret : {};
  const sst = sec.stats && typeof sec.stats === 'object' ? sec.stats : {};
  const explored = Math.max(0, round(st.locationsExplored, 0));
  const secretRuns = Math.max(Math.max(0, round(sst.runs, 0)), Math.max(0, round(st.secretRuns, 0)));
  const dungeons = Math.max(0, round(st.dungeonsCleared, 0));
  const bosses = Math.max(0, round(st.bossesDefeated, 0));
  const events = Math.max(0, round(st.eventsJoined, 0));
  const treasures = Math.max(0, round(st.treasuresFound, 0));
  const relics = Array.isArray(sec.relics) ? sec.relics.length : arr(s && s.v9Secret && s.v9Secret.relics).length;
  const crossSet = {};
  const v7 = s && s.v7Cosmos && s.v7Cosmos.visited && typeof s.v7Cosmos.visited === 'object' ? s.v7Cosmos.visited : {};
  Object.keys(v7).forEach(function(id){
    const row = v7[id];
    if(id !== 'qingming' && row && Math.max(0, round(row.visits, 0)) > 0) crossSet[id] = true;
  });
  const exWorlds = e.worlds && typeof e.worlds === 'object' ? e.worlds : {};
  Object.keys(exWorlds).forEach(function(id){
    const ws = exWorlds[id];
    if(id !== 'qingming' && ws && Math.max(0, round(ws.visits, 0)) > 0) crossSet[id] = true;
  });
  const crossWorlds = Object.keys(crossSet).length;
  const score = explored + secretRuns + dungeons + bosses + events + treasures + relics + crossWorlds;
  return { explored:explored, secretRuns:secretRuns, dungeons:dungeons, bosses:bosses, events:events, treasures:treasures, relics:relics, crossWorlds:crossWorlds, score:score };
}
function achStoryLifeKey(s){
  const story = s && s.v55Story && typeof s.v55Story === 'object' ? s.v55Story : {};
  return [
    Math.max(0, Math.round(Number(s && s.reincarnations) || 0)),
    Math.max(1, Math.round(Number(s && s.generation) || 1)),
    Math.max(0, Math.round(Number(story.startedAt) || 0)),
    String((s && s.lifeSeed) || '')
  ].join('|');
}
function achStoryIsBoundary(entry){
  if(!entry || typeof entry !== 'object') return false;
  if(entry.type === 'rebirth' || entry.type === 'inherit' || entry.type === 'mig') return true;
  return entry.type === 'life' && /^人生剧本\s*·/.test(String(entry.title || ''));
}
function achStoryInfo(s){
  const mt = s && s.mingTu && typeof s.mingTu === 'object' ? s.mingTu : {};
  const v10 = s && s.v10Story && s.v10Story.stats && typeof s.v10Story.stats === 'object' ? s.v10Story.stats : {};
  const v10Choices = Math.max(0, round(v10.choices, 0));
  const lifeKey = achStoryLifeKey(s);
  let scene = 0;
  const sc = mt.sceneChoice && typeof mt.sceneChoice === 'object' ? mt.sceneChoice : null;
  if(sc && typeof sc.lifeKey === 'string' && sc.lifeKey === lifeKey){
    scene = Math.max(0, round(sc.count, 0));
  } else {
    const book = Array.isArray(mt.book) ? mt.book : [];
    let count = 0, hasBoundary = false;
    for(let i = 0; i < book.length; i++){
      const entry = book[i];
      if(achStoryIsBoundary(entry)){ hasBoundary = true; break; }
      if(entry && entry.type === 'scene') count++;
    }
    if(!hasBoundary){
      const startedAt = Math.max(0, Math.round(Number(s && s.v55Story && s.v55Story.startedAt) || 0));
      let provable = 0;
      for(let i = 0; i < book.length; i++){
        const entry = book[i];
        if(!entry || entry.type !== 'scene') continue;
        if(entry.lifeKey === lifeKey) provable++;
        else if(!entry.lifeKey && startedAt > 0 && Number(entry.month) > startedAt) provable++;
      }
      count = provable;
    }
    scene = count;
  }
  scene = Math.max(scene, v10Choices);
  const events = Math.max(0, round(v10.events, 0));
  const butterflies = Math.max(0, round(v10.butterflies, 0));
  const sagas = Math.max(0, round(v10.sagas, 0));
  const hype = s && s.v9Hype && typeof s.v9Hype === 'object' ? s.v9Hype : {};
  const bursts = Array.isArray(hype.bursts) ? hype.bursts.length : 0;
  const hypeScore = Math.floor(Math.max(0, num(hype.value, 0)) / 50);
  return { scene:scene, events:events, butterflies:butterflies, sagas:sagas, bursts:bursts, hypeScore:hypeScore, score:scene + events + butterflies + sagas + bursts + hypeScore };
}
function achLegacyScore(s){
  const leg = s && s.v8Legacy && typeof s.v8Legacy === 'object' ? s.v8Legacy : {};
  const now = s && s.v10Sect && s.v10Sect.legacy && typeof s.v10Sect.legacy === 'object' ? s.v10Sect.legacy : {};
  const past = arr(now.pastSects).length;
  return Math.max(0, round(num(s && s.reincarnations, 0) * 6 + num(s && s.generation, 1) + arr(leg.history).length * 2 + past * 3 + arr(s && s.endings).length));
}
function achCraftPick(key){
  return function(s){
    const c = craftState(s);
    if(key === 'any') return c.anySuccess ? 1 : 0;
    if(key === 'brew') return c.brewSuccess ? 1 : 0;
    if(key === 'forge') return c.forgeSuccess ? 1 : 0;
    if(key === 'prof') return c.profCount > 0 ? 1 : 0;
    if(key === 'talisman') return c.talismanSuccess ? 1 : 0;
    if(key === 'dual') return (c.brewSuccess ? 1 : 0) + (c.forgeSuccess ? 1 : 0);
    if(key === 'brewPills') return c.brewPills + c.v7Brew + c.legacyPill;
    if(key === 'forgeCount') return c.forged + c.legacyEquip;
    if(key === 'harvests') return c.harvests;
    if(key === 'built') return c.builtLevels;
    if(key === 'profCount') return c.profCount;
    if(key === 'maxRank') return c.maxRank;
    return c.totalCraft;
  };
}

const ACHIEVEMENT_GROUPS = [
  {
    id:'life', label:'岁月', titles:['初入人间','三月尘缘','半载风雨','一年灯火','两载春秋','四载寒暑','六载行舟','十载问道','十五载云烟','二十载人间','卅载风霜','四十载山河','五十载星霜','六十载归途','七十五载长明','百载尘缘','百五十载古卷','二百载道碑','三百载天章','五百载万古'],
    thresholds:[1,3,6,12,24,48,72,120,180,240,360,480,600,720,900,1200,1800,2400,3600,6000],
    kind:'cumulative', logic:'cumulative', unit:'月', measureKey:'worldMonths',
    formula:'按实际经历月份（世界月份 worldMonths）计算，不是现实时间。',
    condition:function(n){ return '实际经历达到第 ' + n + ' 月（按世界月份计算，不是现实时间）'; },
    action:'推进时间或经历事件，让世界月份继续增长。',
    verify:'已核对：measure = nowMonth(s)（s.worldMonths）；无旧版额外写入；出生第 1 月仅解锁身份纪念 life_01。',
    measure:function(s){ return nowMonth(s); },
    overrides:{ 0:{ kind:'identity', condition:'初入人间：实际经历达到第 1 月（出生纪念）', action:'出生即记录，无需额外操作。' } }
  },
  {
    id:'cultivation', label:'修行', titles:['引气入体','炼气初成','筑基有望','灵台清明','金丹在望','元婴初现','化神观海','炼虚合道','返虚见性','洞玄问真','太乙照命','大罗临尘','仙君执道','仙王镇界','仙尊重临','仙帝开天','道祖遗篇','混元归一','永恒不灭','彼岸超脱'],
    thresholds:[1,2,3,5,8,12,18,25,35,45,60,80,100,125,150,180,210,240,270,300],
    kind:'cumulative', logic:'cumulative', unit:'进度', measureKey:'realm*13+layer',
    formula:'境界 × 13 + 层数，是修行进度；不把灵气余量（qi > 0）算作进境。',
    condition:function(n){ return '修行进度达到 ' + n + '（境界 × 13 + 层数，不把灵气余量计作进境）'; },
    action:'在修炼页吐纳、破境或渡劫，提高境界与层数。',
    verify:'已核对：measure = realm*13 + layer；去掉旧版 qi>0 的 +1 伪进度；初始炼气一层 = 1，仅解锁身份纪念 cultivation_01。',
    measure:function(s){ return Math.max(0, round(num(s && s.realm, 0) * 13 + Math.max(1, round(num(s && s.layer, 1))), 0)); },
    overrides:{ 0:{ kind:'identity', condition:'引气入体：出生即为炼气一层（身份纪念）', action:'出生即记录，无需额外操作。' } }
  },
  {
    id:'battle', label:'战斗', titles:['初试锋芒','小胜一场','连战三场','十战成名','擂台常客','百战不退','越级而胜','以一敌众','破阵先锋','斩将夺旗','镇场高手','一域豪雄','诸天战将','万军辟易','不败传说','战神临世','以道压天','逆伐仙神','万劫不磨','战道极巅'],
    thresholds:[1,2,4,8,12,20,30,45,60,80,100,140,180,240,320,420,550,700,900,1200],
    kind:'cumulative', logic:'cumulative', unit:'胜场', measureKey:'battleWins(arena.wins + v8Combat/v10Combat non-arena wins deduped)',
    formula:'只计真实胜场：天骄榜胜场 + 非擂台战斗胜场（按战斗 id 去重）；败场、和局与连胜加成不计。',
    condition:function(n){ return '累计胜场达到 ' + n + '（只计真实胜利，败场、和局与连胜加成不计）'; },
    action:'前往天骄榜或秘境挑战对手并取得胜利。',
    verify:'已核对：measure = 真实胜场（arena.wins 与非擂台 v8Combat/v10Combat 胜场去重）；旧版把 losses、history 条数与连胜×2 计入，已修复战败当胜利。',
    measure:function(s){ return achBattleWins(s); }
  },
  {
    id:'wealth', label:'财富', titles:['囊中十石','百石之家','千石小富','万石豪商','一方巨贾','商路初通','诸天行商','富甲一城','富甲一域','金玉满堂','灵石如山','神藏初聚','万宝来朝','财可通神','富甲诸天','仙金满库','大道生财','永续灵脉','天河为仓','万古第一商'],
    thresholds:[10,100,1000,10000,20000,50000,100000,200000,500000,1000000,2000000,5000000,10000000,20000000,50000000,100000000,200000000,500000000,1000000000,2000000000],
    kind:'cumulative', logic:'cumulative', unit:'灵石', measureKey:'stones',
    formula:'按当前实际持有的灵石计算，不含拍卖声望折算与行货库存估值。',
    condition:function(n){ return '持有灵石达到 ' + n + '（按实际灵石计算，不含拍卖声望与行货估值）'; },
    action:'行商、接单、劳作或出售货物，积累灵石。',
    verify:'已核对：measure = s.stones；移除 v9Auction.reputation×10 与 v8Trade.inventory×25 的综合折算，修复综合值冒充精确金额；前四门槛对齐十/百/千/万石。',
    measure:function(s){ return Math.max(0, round(num(s && s.stones, 0), 0)); }
  },
  {
    id:'people', label:'人物', titles:['一见如故','几位故人','知交三人','红颜在侧','追随相随','人情往来','故人成网','桃李初成','门下有人','亲随满堂','故交遍野','一呼百应','群英来投','众生相记','红尘有念','同行者众','知己满天下','万古故人录','诸天群像','红尘不孤'],
    thresholds:[1,2,3,5,8,12,18,25,35,45,60,80,100,125,150,180,220,270,330,400],
    kind:'cumulative', logic:'cumulative', unit:'人物', measureKey:'people(bonds + crew + known alive npcs)',
    formula:'故人录条目 + 红颜 + 追随者 + 弟子 + 宗门弟子 + 已结识且健在的故人，是人物缘分综合值。',
    condition:function(n){ return '人物缘分进度达到 ' + n + '（故人录 + 红颜 + 追随者 + 弟子 + 宗门弟子 + 已识健在故人）'; },
    action:'在人间与故人叙旧、结交、收徒或结缘。',
    verify:'已核对：measure = v8Bonds.people 键数 + v9Crew 红颜/追随者/弟子/宗门弟子 + npcs 中 v8Known 且健在；初始为 0，未发现旧版伪记录。',
    measure:function(s){ return achPeople(s); }
  },
  {
    id:'sect', label:'宗门', titles:['初立山门','收得首徒','外门成列','内门初开','一峰之主','小有名望','一方小宗','名门气象','州域名宗','大教气象','天下名门','圣地雏形','仙朝格局','道统不朽','诸天霸主','万宗来朝','上界总坛','跨世山门','诸天议会','万古第一宗'],
    thresholds:[1,1,4,1,3,15,20,30,40,55,70,90,110,140,180,230,300,400,550,750],
    kind:'cumulative', logic:'cumulative', unit:'宗门', measureKey:'sectScore(oldRank*3 + newRank*4 + buildings*2 + cores*2 + disciples + contribution/30 + prestige/40 + influence/20)',
    formula:'旧宗门品阶 × 3 + 新宗门品阶 × 4 + 建筑数 × 2 + 核心弟子 × 2 + 弟子数（含分组人数 ÷ 20）+ 贡献 ÷ 30 + 声望 ÷ 40 + 影响力 ÷ 20，是宗门综合值。',
    condition:function(n){ return '宗门综合值达到 ' + n + '（旧宗品阶×3 + 新宗品阶×4 + 建筑×2 + 核心弟子×2 + 弟子数 + 贡献÷30 + 声望÷40 + 影响力÷20）'; },
    action:'在宗门页建设山门、招收弟子、提升品阶或参与宗门战。',
    verify:'已核对：行为项用 v10Sect.created / 弟子数 / rank 真实字段；累计项用宗门综合值；初始为 0；旧档无 V10 宗门数据时为 0。',
    measure:function(s){ return achSectInfo(s).score; },
    overrides:{
      0:{ kind:'behavior', measureKey:'sect.created', condition:'建立或承续自己的山门（V10Sect.created 或旧宗记录）', action:'在宗门页开宗立派或承续旧宗山门。', measure:function(s){ return achSectInfo(s).created ? 1 : 0; } },
      1:{ kind:'behavior', measureKey:'sect.firstDisciple', condition:'收得第一名弟子（核心弟子、旧宗弟子或宗门弟子任一）', action:'在宗门页招收一名弟子。', measure:function(s){ return achSectInfo(s).firstDisciple ? 1 : 0; } },
      2:{ kind:'cumulative', measureKey:'sect.population', condition:'门下弟子达到 4 人（外门与旧宗弟子合计）', action:'招收外门弟子或收徒，扩充门下。', measure:function(s){ return achSectInfo(s).population; } },
      3:{ kind:'behavior', measureKey:'sect.rank>=1', condition:'宗门品阶提升到第 1 阶（真实升阶，非初始状态）', action:'在宗门页提升宗门品阶。', measure:function(s){ return achSectInfo(s).rank >= 1 ? 1 : 0; } },
      4:{ kind:'cumulative', measureKey:'sect.rank', condition:'宗门品阶达到第 3 阶', action:'继续经营宗门，提升品阶。', measure:function(s){ return achSectInfo(s).rank; } }
    }
  },
  {
    id:'explore', label:'探索', titles:['踏出一步','初探一界','两界行者','三界留痕','五界闻名','秘境初入','秘境常客','古地寻踪','星路初通','万界有路','诸天舆图','绝地归来','遗境寻宝','界门常客','星海行舟','太虚问路','秘境之主','万界留名','诸天尽览','彼岸行者'],
    thresholds:[1,2,4,7,10,15,20,28,36,46,58,72,88,106,128,152,180,214,255,300],
    kind:'cumulative', logic:'cumulative', unit:'探索', measureKey:'explore(explored + secretRuns + dungeons + bosses + events + treasures + relics + crossWorlds)',
    formula:'已探索地点 + 秘境历程 + 副本通关 + 击败首领 + 参与事件 + 所得奇藏 + 遗物 + 跨界（不含初始本界），是探索综合值。',
    condition:function(n){ return '探索进度达到 ' + n + '（已探索地点 + 秘境历程 + 副本通关 + 击败首领 + 遗物 + 跨界（不含初始本界）+ 参与事件 + 奇藏）'; },
    action:'在诸天探索页探路、探索地点、进入秘境、挑战副本或跨界远行。',
    verify:'已核对：measure 使用 v10Explore.stats.locationsExplored/secret/dungeon/boss/events/treasures、secret.relics 与非 qingming 跨界；不含初始落脚地点与初始本界，修复初始地点当跨界。',
    measure:function(s){ return achExploreInfo(s).score; },
    overrides:{ 0:{ kind:'behavior', condition:'完成第一次真实探索行动（探索地点、秘境、副本、跨界或世界事件；初始落脚点不计）', action:'在诸天探索页探路并探索一个地点。', measure:function(s){ return achExploreInfo(s).score > 0 ? 1 : 0; } } }
  },
  {
    id:'craft', label:'百艺', titles:['初识炉火','炼成一丹','器成一件','百草入门','丹香初起','炼器小成','符成一张','灵植初熟','洞府初开','百艺傍身','丹器双绝','一艺宗师','百匠来问','灵田满园','神兵出炉','仙丹九转','富甲一艺','百艺通神','造化在手','万象皆器'],
    thresholds:[1,1,1,1,3,3,1,1,1,2,2,4,20,10,10,30,60,120,200,300],
    kind:'cumulative', logic:'cumulative', unit:'成品', measureKey:'craftState.totalCraft',
    formula:'真实百艺成功记录：V10Craft.stats.brewed/forged、08 economy.crafted 事实、V7Alchemy 成功历程、stats.crafts 旧版成功与 V10Estate 采收/建造；不把背包字段、购买、拾取、赠送、旧物、打开界面或失败算作制作。',
    condition:function(n){ return '累计百艺成品达到 ' + n + ' 件（炼丹、炼器、画符与旧版成功记录）'; },
    action:'持续炼丹、炼器、画符与采收，积累真实百艺成品。',
    verify:'已核对：不读取 s.bag 键数/库存/customItems；成功来源为 V10Craft.stats.brewed/forged、08 economy.crafted 事实（按 id 去重，data.count 为批量数量）、V7Alchemy.history(kind=brew)、stats.crafts 与 customRecipes.crafted、V10Estate.harvests/fac；修复初始库存当制作。',
    measure:achCraftPick('total'),
    overrides:{
      0:{ kind:'behavior', measureKey:'craft.anySuccess', condition:'亲手炼丹、炼器或画符成功产出一次成品（购买、拾取、赠送、旧物、打开界面与失败取消不计）', action:'去百艺或洞府开炉，亲手成功炼丹、炼器或画符一次。', measure:achCraftPick('any') },
      1:{ kind:'behavior', measureKey:'craft.brewSuccess', condition:'亲手炼丹成功产出一枚丹药（购买、拾取、赠送、旧物、零数量字段与炸炉不计）', action:'在百艺炼丹炉备齐丹方与药材，亲手炼成一炉丹。', measure:achCraftPick('brew') },
      2:{ kind:'behavior', measureKey:'craft.forgeSuccess', condition:'亲手炼器成功产出一件器物（购买、拾取、赠送、旧物、零数量字段与炼废不计）', action:'在百艺炼器炉备齐图纸与炼材，亲手打造一件器物。', measure:achCraftPick('forge') },
      3:{ kind:'behavior', measureKey:'craft.profCount>0', condition:'在百艺拜入第一门手艺（真实 learnProf，打开界面不算）', action:'在百艺拜入一门手艺（首门免费）。', measure:achCraftPick('prof') },
      4:{ kind:'cumulative', measureKey:'craft.brewPills + v7Brew + legacyPill', condition:'累计成功炼出 3 枚丹药（含批量与自动代工成功，按成功事实去重）', action:'继续炼丹，批量或单炉成功都会累计真实成品。', measure:achCraftPick('brewPills') },
      5:{ kind:'cumulative', measureKey:'craft.forged + legacyEquip', condition:'累计成功炼出 3 件器物（含旧版炼器成功记录）', action:'继续炼器，成功出炉才累计。', measure:achCraftPick('forgeCount') },
      6:{ kind:'behavior', measureKey:'craft.talismanSuccess', condition:'亲手画符成功制成 1 张灵符（购买、赠送与失败不计）', action:'在洞府自创画符，备齐符料成功画出一张灵符。', measure:achCraftPick('talisman') },
      7:{ kind:'behavior', measureKey:'craft.harvests', condition:'在洞府灵田种下灵植并成功采收 1 次（初始灵田与购买种子不算）', action:'在洞府灵田播种，成熟后采收一次。', measure:achCraftPick('harvests') },
      8:{ kind:'behavior', measureKey:'craft.builtLevels', condition:'在洞府扩建任意设施 1 级（真实建造，打开界面不算）', action:'在洞府设施页扩建任意设施一级。', measure:achCraftPick('built') },
      9:{ kind:'cumulative', measureKey:'craft.profCount', condition:'拜入 2 门百艺手艺', action:'再拜入第二门百艺手艺。', measure:achCraftPick('profCount') },
      10:{ kind:'behavior', measureKey:'craft.brewSuccess + craft.forgeSuccess', condition:'炼丹与炼器各成功产出至少一次', action:'分别完成一次真实炼丹与一次真实炼器。', measure:achCraftPick('dual') },
      11:{ kind:'cumulative', measureKey:'craft.maxRank', condition:'将任意一门百艺练到宗师阶（第 4 阶）', action:'反复炼丹或炼器积累职业经验，把任一职业升到宗师。', measure:achCraftPick('maxRank') },
      12:{ kind:'cumulative', measureKey:'craft.totalCraft', condition:'累计百艺成品达到 20 件（炼丹、炼器、画符与旧版成功记录）', action:'持续炼丹、炼器、画符与采收，积累真实百艺成品。', measure:achCraftPick('total') },
      13:{ kind:'cumulative', measureKey:'craft.harvests', condition:'灵田累计成功采收 10 次', action:'反复在洞府灵田播种并采收。', measure:achCraftPick('harvests') },
      14:{ kind:'cumulative', measureKey:'craft.forged + legacyEquip', condition:'累计成功炼器 10 件', action:'继续炼器，成功出炉才累计。', measure:achCraftPick('forgeCount') },
      15:{ kind:'cumulative', measureKey:'craft.brewPills + v7Brew + legacyPill', condition:'累计成功炼出 30 枚丹药', action:'继续炼丹，批量或自动代工成功都会累计。', measure:achCraftPick('brewPills') },
      16:{ kind:'cumulative', measureKey:'craft.totalCraft', condition:'累计百艺成品达到 60 件', action:'持续炼丹、炼器、画符与采收，积累真实百艺成品。', measure:achCraftPick('total') },
      17:{ kind:'cumulative', measureKey:'craft.totalCraft', condition:'累计百艺成品达到 120 件', action:'持续炼丹、炼器、画符与采收，积累真实百艺成品。', measure:achCraftPick('total') }
    }
  },
  {
    id:'story', label:'故事', titles:['命途落笔','初逢奇遇','一折回响','三折成章','十折小传','爽点初鸣','连击成势','万人惊愕','故事成卷','因果有痕','旧事重提','诸天留声','红尘成书','传奇初章','万古奇谈','仙途画卷','命途无终','因果如织','诸天演义','万古仙途'],
    thresholds:[1,2,4,7,12,20,30,45,65,90,120,160,210,270,340,420,520,640,780,1000],
    kind:'cumulative', logic:'cumulative', unit:'故事', measureKey:'story(scene + v10Story.events + butterflies + sagas + bursts + hype/50)',
    formula:'真实命途抉择（V34 场景 + V10 剧情线分项计数）+ V10 剧情事件 + 蝴蝶效应 + 剧情线 + 爽点爆发 + 热度 ÷ 50，是故事综合值，不是选择次数；出生手札与初始纪事不计。',
    condition:function(n){ return '故事进度达到 ' + n + '（真实命途抉择 + V10 剧情事件 + 蝴蝶效应 + 剧情线 + 爽点爆发 + 热度，不含出生手札与初始纪事）'; },
    action:'在命途页做出真实抉择，推进 V10 剧情线或触发奇遇。',
    verify:'已核对：measure 使用 sceneChoice/sceneCount 同口径纯计算（真实 scene 抉择，排除 birth life 手札）+ v10Story.stats(events/butterflies/sagas，choices 仅作下界)+ v9Hype；不再用 mingTu.book.length 与初始 chronicle 条数，修复出生手札当多次选择。',
    measure:function(s){ return achStoryInfo(s).score; },
    overrides:{ 0:{ kind:'behavior', condition:'完成第一次真实命途抉择（出生手札、人生剧本与初始纪事不计）', action:'在命途页做出第一个真实抉择。' } }
  },
  {
    id:'legacy', label:'传承', titles:['第一世','薪火再续','三代之家','卷宗初成','旧物相随','残经入世','因果未了','前世回声','道痕不灭','跨世成约','家族初立','血脉相续','故人转世','山门再兴','诸世留名','万古一脉','轮回掌灯','宿命回廊','永恒道统','诸天由我'],
    thresholds:[1,2,4,7,11,16,22,30,40,52,66,82,100,122,150,182,220,265,320,400],
    kind:'cumulative', logic:'cumulative', unit:'传承', measureKey:'legacy(reincarnations*6 + generation + history*2 + pastSects*3 + endings)',
    formula:'转世次数 × 6 + 世代数 + 传承历史条数 × 2 + 前世宗门数 × 3 + 已达成结局数，是传承综合值。',
    condition:function(n){ return '传承综合值达到 ' + n + '（转世次数×6 + 世代数 + 传承历史×2 + 前世宗门×3 + 已达成结局数）'; },
    action:'经历结局、转世传承或留下前世宗门，积累跨世传承。',
    verify:'已核对：measure 使用 reincarnations/generation/v8Legacy.history/v10Sect.legacy.pastSects/endings；初始第 1 世仅解锁身份纪念 legacy_01；未发现旧版伪记录。',
    measure:function(s){ return achLegacyScore(s); },
    overrides:{ 0:{ kind:'identity', condition:'第一世：出生即为第一世（身份纪念）', action:'出生即记录，无需额外操作。' } }
  }
];
function achievementDefs(){
  const out = [];
  ACHIEVEMENT_GROUPS.forEach(group => {
    group.thresholds.forEach((threshold, index) => {
      const ov = group.overrides && group.overrides[index] ? group.overrides[index] : {};
      const hidden = index >= 18;
      const title = group.titles[index] || (group.label + ' · ' + (index + 1));
      const baseLogic = ov.kind || group.kind || 'cumulative';
      const kind = hidden ? 'hidden' : baseLogic;
      const condition = ov.condition || (typeof group.condition === 'function' ? group.condition(threshold) : (group.label + '达到 ' + threshold));
      out.push({
        id:group.id + '_' + String(index + 1).padStart(2, '0'),
        group:group.id,
        groupLabel:group.label,
        index:index,
        title:title,
        kind:kind,
        logic:baseLogic,
        condition:condition,
        threshold:threshold,
        hidden:hidden,
        unit:ov.unit || group.unit || '',
        measureKey:ov.measureKey || group.measureKey || group.id,
        formula:group.formula || '',
        action:ov.action || group.action || '',
        verify:ov.verify || group.verify || '已核对：判定数据源见 measureKey；未凭标题猜测历史。',
        measure:typeof ov.measure === 'function' ? ov.measure : group.measure
      });
    });
  });
  return out;
}
const ACHIEVEMENTS = achievementDefs();


const MODULE_META = {
  V10Story:{ id:'story', label:'逆天改命', group:'命途', api:'V10Story', desc:'剧情、特殊人生、蝴蝶效应与多结局' },
  V10People:{ id:'people', label:'万古红尘', group:'人间', api:'V10People', desc:'人物、道侣、家族、血脉与跨世情缘' },
  V10Explore:{ id:'explore', label:'诸天远征', group:'诸天', api:'V10Explore', desc:'世界地图、探索、秘境与大型副本' },
  V10Combat:{ id:'combat', label:'一剑开天', group:'修行', api:'V10Combat', desc:'回合战斗、功法、流派、突破与天劫' },
  V10Craft:{ id:'craft', label:'炼丹炼器', group:'百艺', api:'V10Craft', desc:'炼丹、装备与制造' },
  V10Economy:{ id:'economy', label:'富甲诸天', group:'百艺', api:'V10Economy', desc:'商业、货币与拍卖经济' },
  V10Estate:{ id:'estate', label:'洞府产业', group:'百艺', api:'V10Estate', desc:'洞府、地产与长期经营' },
  V10Sect:{ id:'v10sect', label:'宗门经营', group:'天下', api:'V10Sect', desc:'山门建设、弟子、政治、外交与跨世宗门' },
  V10War:{ id:'war', label:'万宗争霸', group:'天下', api:'V10War', desc:'宗门战争、势力版图与诸天格局' },
  V10Items:{ id:'items', label:'诸天百宝', group:'百艺', api:'V10Items', desc:'物品、品质、炼制材料与收藏' }
};

const runtime = {
  modules:Object.create(null),
  handlers:Object.create(null),
  seq:0,
  depth:0,
  stack:[],
  diagnosticsInstalled:false,
  recentErrors:[]
};

function clone(value){
  try { return JSON.parse(JSON.stringify(value)); } catch(_){ return null; }
}
function num(value, fallback){
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback == null ? 0 : fallback);
}
function clamp(value, min, max){ return Math.max(min, Math.min(max, value)); }
function round(value, fallback){ return Math.round(num(value, fallback)); }
function arr(value){ return Array.isArray(value) ? value : []; }
function obj(value){ return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
function str(value, max){
  const text = String(value == null ? '' : value);
  return max ? text.slice(0, max) : text;
}
function stateNow(s){
  if(s && typeof s === 'object') return s;
  try { return typeof state !== 'undefined' && state ? state : null; } catch(_){ return null; }
}
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function seedOf(s){
  return str((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || (s && s.name) || 'v10-seed', 96);
}
function hash(value){
  let h = 2166136261 >>> 0;
  const text = String(value == null ? '' : value);
  for(let i = 0; i < text.length; i++){
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(s, key){ return hash(seedOf(s) + '|v10|' + String(key || '')) / 4294967296; }
function randInt(s, key, min, max){
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  return Math.floor(unit(s, key) * (hi - lo + 1)) + lo;
}
function pick(s, key, list){ return arr(list)[hash(seedOf(s) + '|pick|' + String(key || '')) % Math.max(1, list.length)]; }

function themeDef(id){ return THEMES.find(x => x.id === id) || THEMES[0]; }
function difficultyDef(id){ return DIFFICULTIES.find(x => x.id === id) || DIFFICULTIES[1]; }
function paceDef(id){ return PACE.find(x => x.id === id) || PACE[1]; }
function textSpeedDef(id){ return TEXT_SPEED.find(x => x.id === id) || TEXT_SPEED[1]; }

function defaultSettings(){
  return {
    theme:'ink',
    difficulty:'niting',
    pace:'normal',
    textSpeed:'normal',
    lowFx:false,
    fxEnabled:true,
    audio:true,
    volume:0.55,
    autoPause:true,
    autoEquip:true,
    onboarding:true
  };
}
function defaultAppearance(){
  return { title:'', aura:true, orbit:true, dharma:true, particles:true, silhouette:true };
}
function blankCore(){
  return {
    schema:CORE_SCHEMA,
    version:VERSION,
    difficulty:'niting',
    settings:defaultSettings(),
    ui:{ tab:'overview', appearance:defaultAppearance(), recent:[], favorites:[], filters:{} },
    counters:{ months:0, ticks:0, events:0, links:0, saves:0, errors:0 },
    claims:{},
    processed:{},
    logs:[],
    tx:[],
    sources:{},
    linkRuns:{},
    linkLogs:[],
    achievements:{},
    diagnostics:{ errors:[], lastAudit:0, repaired:0 },
    migration:{ from:0, to:VERSION, at:0, preserved:true },
    ticks:{ lastMonth:0, count:0, lastResult:0 },
    runtime:{ lastError:'', lastGuard:'' }
  };
}
function cleanCore(c){
  const base = blankCore();
  if(!c.settings || typeof c.settings !== 'object' || Array.isArray(c.settings)) c.settings = {};
  const st = c.settings;
  st.theme = themeDef(st.theme).id;
  st.difficulty = difficultyDef(st.difficulty).id;
  st.pace = paceDef(st.pace).id;
  st.textSpeed = textSpeedDef(st.textSpeed).id;
  st.lowFx = !!st.lowFx;
  st.fxEnabled = st.fxEnabled !== false && !st.lowFx;
  st.audio = st.audio !== false;
  st.volume = clamp(num(st.volume, 0.55), 0, 1);
  st.autoPause = st.autoPause !== false;
  st.autoEquip = st.autoEquip !== false;
  st.onboarding = st.onboarding !== false;
  c.difficulty = difficultyDef(st.difficulty).id;
  if(!c.ui || typeof c.ui !== 'object' || Array.isArray(c.ui)) c.ui = {};
  if(!c.ui.appearance || typeof c.ui.appearance !== 'object' || Array.isArray(c.ui.appearance)) c.ui.appearance = defaultAppearance();
  const ap = c.ui.appearance;
  ap.title = str(ap.title, 24);
  ap.aura = ap.aura !== false;
  ap.orbit = ap.orbit !== false;
  ap.dharma = ap.dharma !== false;
  ap.particles = ap.particles !== false;
  ap.silhouette = ap.silhouette !== false;
  c.ui.tab = str(c.ui.tab || 'overview', 24);
  c.ui.recent = arr(c.ui.recent).filter(x => x && typeof x === 'object').slice(0, 8);
  c.ui.favorites = Array.from(new Set(arr(c.ui.favorites).map(x => str(x, 32)).filter(Boolean))).slice(0, 8);
  if(!c.ui.filters || typeof c.ui.filters !== 'object' || Array.isArray(c.ui.filters)) c.ui.filters = {};
  c.counters = Object.assign({}, base.counters, obj(c.counters));
  ['months','ticks','events','links','saves','errors'].forEach(k => { c.counters[k] = Math.max(0, round(c.counters[k], 0)); });
  c.claims = obj(c.claims);
  c.processed = obj(c.processed);
  c.logs = arr(c.logs).filter(x => x && typeof x === 'object').slice(-MAX_LOGS);
  c.tx = arr(c.tx).filter(x => x && typeof x === 'object').slice(-MAX_TX);
  c.sources = obj(c.sources);
  c.linkRuns = obj(c.linkRuns);
  const runKeys = Object.keys(c.linkRuns);
  if(runKeys.length > MAX_LINK_RUNS){
    runKeys.slice(0, runKeys.length - MAX_LINK_RUNS).forEach(k => delete c.linkRuns[k]);
  }
  c.linkLogs = arr(c.linkLogs).filter(x => x && typeof x === 'object').slice(-100);
  c.achievements = obj(c.achievements);
  Object.keys(c.achievements).forEach(k => {
    const row = c.achievements[k];
    if(!row || typeof row !== 'object'){ delete c.achievements[k]; return; }
    c.achievements[k] = { at:Math.max(0, round(row.at, 0)), group:str(row.group, 16) };
  });
  c.diagnostics = Object.assign({}, base.diagnostics, obj(c.diagnostics));
  c.diagnostics.errors = arr(c.diagnostics.errors).filter(x => x && typeof x === 'object').slice(-MAX_ERRORS);
  c.diagnostics.lastAudit = Math.max(0, round(c.diagnostics.lastAudit, 0));
  c.diagnostics.repaired = Math.max(0, round(c.diagnostics.repaired, 0));
  c.migration = Object.assign({}, base.migration, obj(c.migration));
  c.migration.to = VERSION;
  c.migration.preserved = true;
  c.ticks = Object.assign({}, base.ticks, obj(c.ticks));
  c.ticks.lastMonth = Math.max(0, round(c.ticks.lastMonth, 0));
  c.ticks.count = Math.max(0, round(c.ticks.count, 0));
  c.ticks.lastResult = Math.max(0, round(c.ticks.lastResult, 0));
  c.runtime = Object.assign({}, base.runtime, obj(c.runtime));
  c.schema = CORE_SCHEMA;
  c.version = VERSION;
  trimMap(c.claims, MAX_CLAIMS);
  trimMap(c.processed, MAX_PROCESSED);
  return c;
}
function trimMap(map, max){
  const keys = Object.keys(map);
  if(keys.length > max) keys.slice(0, keys.length - max).forEach(k => delete map[k]);
}
function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v10Core || typeof s.v10Core !== 'object' || Array.isArray(s.v10Core)) s.v10Core = blankCore();
  return cleanCore(s.v10Core);
}
function migrate(raw){
  if(!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('存档内容为空或格式错误');
  const wrapped = raw.state && typeof raw.state === 'object' && !Array.isArray(raw.state) ? raw.state : raw;
  const source = clone(wrapped);
  if(!source) throw new Error('存档无法序列化');
  const from = str(raw.version || raw.saveSchema || source.saveSchema || 'legacy', 24);
  const existed = !!source.v10Core;
  const c = ensure(source);
  c.migration = Object.assign({}, c.migration, {
    from,
    to:VERSION,
    at:nowMonth(source),
    preserved:true,
    created:!existed
  });
  return { ok:true, state:source, from, to:VERSION, changed:!existed };
}
function applySettings(s, patch){
  const c = ensure(s);
  if(!c) return null;
  Object.keys(obj(patch)).forEach(k => {
    if(Object.prototype.hasOwnProperty.call(c.settings, k)) c.settings[k] = patch[k];
  });
  cleanCore(c);
  return c.settings;
}
function difficultyParams(s){
  const c = ensure(s);
  const id = c ? c.settings.difficulty : 'niting';
  return Object.assign({ id }, difficultyDef(id));
}
function scale(s, kind, value){
  const p = difficultyParams(s);
  const n = num(value, 0);
  if(kind === 'reward') return n >= 0 ? Math.round(n * p.reward) : n;
  if(kind === 'cost') return n >= 0 ? Math.ceil(n * p.cost) : n;
  if(kind === 'risk') return n * p.risk;
  if(kind === 'growth') return n * p.growth;
  if(kind === 'enemy') return n * p.enemy;
  if(kind === 'buy') return n * p.marketBuy;
  if(kind === 'sell') return n * p.marketSell;
  return n;
}
function marketFactors(s){
  const p = difficultyParams(s);
  return { buy:p.marketBuy, sell:p.marketSell };
}
function claim(s, key){
  const c = ensure(s);
  const k = str(key, 120);
  if(!c || !k) return false;
  if(Object.prototype.hasOwnProperty.call(c.claims, k)) return false;
  c.claims[k] = nowMonth(s);
  trimMap(c.claims, MAX_CLAIMS);
  return true;
}
function hasClaim(s, key){
  const c = ensure(s);
  return !!(c && Object.prototype.hasOwnProperty.call(c.claims, String(key || '')));
}
function log(s, kind, text, ref){
  const c = ensure(s);
  if(!c) return;
  c.logs.push({ at:nowMonth(s), kind:str(kind || 'note', 24), text:str(text, 180), ref:str(ref || '', 64) });
  if(c.logs.length > MAX_LOGS) c.logs.splice(0, c.logs.length - MAX_LOGS);
}
function pushError(s, err, where){
  const c = s ? ensure(s) : null;
  const row = {
    at:c ? nowMonth(s) : 0,
    where:str(where || 'runtime', 64),
    name:str(err && err.name || 'Error', 40),
    message:str(err && err.message || err || 'unknown', 220)
  };
  runtime.recentErrors.push(row);
  if(runtime.recentErrors.length > 20) runtime.recentErrors.shift();
  if(c){
    c.diagnostics.errors.push(row);
    if(c.diagnostics.errors.length > MAX_ERRORS) c.diagnostics.errors.splice(0, c.diagnostics.errors.length - MAX_ERRORS);
    c.counters.errors++;
    c.runtime.lastError = row.message;
  }
  return row;
}
function installDiagnostics(){
  if(runtime.diagnosticsInstalled || typeof window === 'undefined' || !window.addEventListener) return;
  runtime.diagnosticsInstalled = true;
  window.addEventListener('error', function(ev){
    try {
      const s = stateNow();
      pushError(s, ev.error || new Error(ev.message || 'script error'), ev.filename ? String(ev.filename).slice(-48) : 'window.error');
    } catch(_){}
  });
  window.addEventListener('unhandledrejection', function(ev){
    try {
      const reason = ev.reason && ev.reason.message ? ev.reason : new Error(String(ev.reason || 'unhandled rejection'));
      pushError(stateNow(), reason, 'unhandledrejection');
    } catch(_){}
  });
}
function guard(label, fn, fallback){
  try { return fn(); }
  catch(err){
    const s = stateNow();
    pushError(s, err, label);
    if(s && s.v10Core) s.v10Core.runtime.lastGuard = str(label, 64);
    return typeof fallback === 'function' ? fallback(err) : fallback;
  }
}

const TX_FIELDS = ['stones','hp','mp','energy','qi','insight','heartDemon','lifespanBonusYears'];
function floorFor(s, key, meta){
  if(key === 'hp' && !(meta && meta.allowDeath)) return 1;
  return 0;
}
function txCopy(t){
  const out = {};
  TX_FIELDS.forEach(k => { if(t && t[k] != null) out[k] = t[k]; });
  if(t && t.bag && typeof t.bag === 'object') out.bag = Object.assign({}, t.bag);
  return out;
}
function normalizeTx(s, deltas, meta){
  s = stateNow(s);
  const c = ensure(s);
  if(!c) return { ok:false, msg:'没有可结算的状态' };
  const source = obj(deltas);
  const out = {};
  for(const k of TX_FIELDS){
    if(Object.prototype.hasOwnProperty.call(source, k) && !Number.isFinite(Number(source[k]))) return { ok:false, msg:k + ' 不是有限数' };
  }
  TX_FIELDS.forEach(k => {
    if(!Object.prototype.hasOwnProperty.call(source, k)) return;
    let v = num(source[k], 0);
    if(meta && meta.scale){
      if(v > 0) v = Math.round(v * difficultyParams(s).reward);
      else if(v < 0) v = -Math.ceil(Math.abs(v) * difficultyParams(s).cost);
    }
    v = Math.round(v);
    if(k === 'heartDemon' && v < 0){
      const current = Math.max(0, num(s.heartDemon, 0));
      v = -Math.min(current, Math.abs(v));
    }
    if(Number.isFinite(v) && v !== 0) out[k] = v;
  });
  if(source.bag && typeof source.bag === 'object' && !Array.isArray(source.bag)){
    out.bag = {};
    const bagKeys = Object.keys(source.bag).slice(0, 24);
    for(const k of bagKeys){
      if(!Number.isFinite(Number(source.bag[k]))) return { ok:false, msg:'bag.' + k + ' 不是有限数' };
    }
    bagKeys.forEach(k => {
      let v = round(source.bag[k], 0);
      if(meta && meta.scale){
        if(v > 0) v = Math.max(1, Math.round(v * difficultyParams(s).reward));
        else if(v < 0) v = -Math.max(1, Math.ceil(Math.abs(v) * difficultyParams(s).cost));
      }
      if(v) out.bag[str(k, 40)] = v;
    });
    if(!Object.keys(out.bag).length) delete out.bag;
  }
  return { ok:true, deltas:out, c };
}
function canApply(s, deltas, meta){
  s = stateNow(s);
  const norm = normalizeTx(s, deltas, meta);
  if(!norm.ok) return norm;
  for(const k of TX_FIELDS){
    if(!Object.prototype.hasOwnProperty.call(norm.deltas, k)) continue;
    const cur = num(s[k], 0) + norm.deltas[k];
    if(!Number.isFinite(cur) || cur < floorFor(s, k, meta)) return { ok:false, msg:k + ' 不足' };
    if(cur > MAX_NUMBER) return { ok:false, msg:k + ' 超出安全上限' };
  }
  if(norm.deltas.bag){
    const bag = obj(s.bag);
    Object.keys(norm.deltas.bag).forEach(k => {
      const cur = Math.max(0, round(bag[k], 0)) + norm.deltas.bag[k];
      if(cur < 0 || cur > MAX_NUMBER) throw new Error('bag.' + k + ' 不足或超出安全上限');
    });
  }
  return { ok:true, norm };
}
function tx(s, deltas, meta){
  s = stateNow(s);
  meta = obj(meta);
  let check;
  try { check = canApply(s, deltas, meta); }
  catch(err){ return { ok:false, msg:String(err.message || err) }; }
  if(!check.ok) return check;
  const c = ensure(s);
  const applied = check.norm.deltas;
  const before = txCopy(applied);
  const id = 'tx_' + c.counters.events + '_' + (c.tx.length + 1);
  TX_FIELDS.forEach(k => {
    if(Object.prototype.hasOwnProperty.call(applied, k)) s[k] = round(num(s[k], 0) + applied[k]);
  });
  if(applied.bag){
    s.bag = obj(s.bag);
    Object.keys(applied.bag).forEach(k => {
      s.bag[k] = Math.max(0, round(s.bag[k], 0) + applied.bag[k]);
      if(!s.bag[k]) delete s.bag[k];
    });
  }
  const row = {
    id,
    at:nowMonth(s),
    reason:str(meta.reason || meta.source || '结算', 80),
    source:str(meta.source || 'v10', 40),
    ref:str(meta.ref || '', 64),
    deltas:applied,
    before,
    undone:false
  };
  c.tx.push(row);
  if(c.tx.length > MAX_TX) c.tx.splice(0, c.tx.length - MAX_TX);
  Object.keys(applied).forEach(k => {
    if(k === 'bag') return;
    const sum = c.sources[k] || (c.sources[k] = { in:0, out:0, delta:0 });
    if(applied[k] > 0) sum.in += applied[k]; else sum.out += Math.abs(applied[k]);
    sum.delta += applied[k];
  });
  if(applied.bag){
    const bagSum = c.sources.bag || (c.sources.bag = { in:0, out:0, delta:0 });
    Object.values(applied.bag).forEach(v => {
      if(v > 0) bagSum.in += v; else bagSum.out += Math.abs(v);
      bagSum.delta += v;
    });
  }
  c.counters.events++;
  return { ok:true, id, applied, text:meta.reason || '结算完成' };
}
function undo(s, id){
  s = stateNow(s);
  const c = ensure(s);
  if(!c) return { ok:false, msg:'没有可撤销的结算' };
  const row = c.tx.find(x => x && x.id === id);
  if(!row) return { ok:false, msg:'找不到这笔结算' };
  if(row.undone) return { ok:false, msg:'这笔结算已经撤销' };
  const inverse = {};
  Object.keys(row.deltas || {}).forEach(k => {
    if(k === 'bag'){
      inverse.bag = {};
      Object.keys(row.deltas.bag).forEach(bk => { inverse.bag[bk] = -row.deltas.bag[bk]; });
    } else inverse[k] = -row.deltas[k];
  });
  const res = canApply(s, inverse, { allowDeath:true });
  if(!res.ok) return res;
  TX_FIELDS.forEach(k => { if(Object.prototype.hasOwnProperty.call(inverse, k)) s[k] = round(num(s[k], 0) + inverse[k]); });
  if(inverse.bag){
    s.bag = obj(s.bag);
    Object.keys(inverse.bag).forEach(k => {
      s.bag[k] = Math.max(0, round(s.bag[k], 0) + inverse.bag[k]);
      if(!s.bag[k]) delete s.bag[k];
    });
  }
  row.undone = true;
  log(s, 'undo', '撤销结算：' + row.reason, row.id);
  return { ok:true, id:row.id, text:'已撤销：' + row.reason };
}
function reward(s, changes, reason, source){
  return tx(s, changes, { reason, source:source || 'reward' });
}
function cost(s, changes, reason, source){
  return tx(s, changes, { reason, source:source || 'cost' });
}

function on(type, handler, id){
  const t = str(type, 48);
  if(!t || typeof handler !== 'function') return false;
  const key = str(id || handler.name || ('handler_' + (++runtime.seq)), 64);
  const list = runtime.handlers[t] || (runtime.handlers[t] = []);
  const at = list.findIndex(x => x.id === key);
  const row = { id:key, fn:handler };
  if(at >= 0) list[at] = row; else list.push(row);
  return key;
}
function off(type, id){
  const list = runtime.handlers[str(type, 48)] || [];
  const at = list.findIndex(x => x.id === str(id, 64));
  if(at >= 0) list.splice(at, 1);
  return at >= 0;
}
function emit(s, type, payload, opts){
  s = stateNow(s);
  const c = ensure(s);
  const t = str(type, 48);
  if(!c || !t) return { ok:false, applied:0, results:[] };
  opts = obj(opts);
  if(runtime.depth >= 8 || runtime.stack.indexOf(t) >= 0){
    pushError(s, new Error('事件循环已拦截：' + t), 'event-cycle');
    return { ok:false, cycle:true, applied:0, results:[] };
  }
  const dedupe = opts.dedupeKey ? (t + ':' + str(opts.dedupeKey, 120)) : '';
  if(dedupe && Object.prototype.hasOwnProperty.call(c.processed, dedupe)){
    return { ok:true, duplicate:true, applied:0, results:[] };
  }
  const event = { id:'evt_' + c.counters.events + '_' + (++runtime.seq), type:t, at:nowMonth(s), payload:obj(payload), source:str(opts.source || 'v10', 40) };
  runtime.depth++;
  runtime.stack.push(t);
  const results = [];
  try {
    const list = (runtime.handlers[t] || []).slice();
    for(const row of list){
      try { results.push({ id:row.id, value:row.fn(s, event) }); }
      catch(err){ pushError(s, err, 'event:' + t + ':' + row.id); results.push({ id:row.id, error:String(err && err.message || err) }); }
    }
  } finally {
    runtime.stack.pop();
    runtime.depth--;
  }
  if(dedupe){
    c.processed[dedupe] = nowMonth(s);
    trimMap(c.processed, MAX_PROCESSED);
  }
  c.counters.events++;
  if(opts.log !== false) log(s, 'event', str(opts.text || t, 140), event.id);
  return { ok:true, event:event.id, applied:results.length, results };
}

function discoverMeta(apiName){
  return MODULE_META[apiName] || { id:apiName.toLowerCase(), label:apiName, group:'其他', api:apiName, desc:'' };
}
function register(apiName, info){
  const api = typeof apiName === 'string' ? window[apiName] : apiName;
  const name = typeof apiName === 'string' ? apiName : (info && info.apiName);
  if(!name || !api || typeof api !== 'object') return false;
  const meta = Object.assign({}, discoverMeta(name), obj(info), { apiName:name });
  const id = str(meta.id || name.toLowerCase(), 48);
  runtime.modules[id] = Object.assign({}, meta, { id });
  return true;
}
function discover(names){
  const list = Array.isArray(names) ? names : Object.keys(MODULE_META);
  let count = 0;
  list.forEach(name => { if(register(name)) count++; });
  return count;
}
function moduleApi(idOrApi){
  if(typeof idOrApi === 'string' && idOrApi.indexOf('V10') === 0) return window[idOrApi] || null;
  const row = runtime.modules[idOrApi];
  return row ? window[row.apiName] || null : null;
}
function modules(includeHidden, s){
  return Object.values(runtime.modules).filter(row => {
    const api = window[row.apiName];
    if(!api) return false;
    if(!includeHidden && s){
      if(s.mortalDead) return false;
      try { return typeof api.visible === 'function' ? !!api.visible(s) : false; }
      catch(_){ return false; }
    }
    return true;
  }).sort((a, b) => String(a.group).localeCompare(String(b.group), 'zh-CN') || String(a.label).localeCompare(String(b.label), 'zh-CN'));
}
function visible(apiName, s){
  const api = typeof apiName === 'string' ? window[apiName] : apiName;
  if(!api) return false;
  if(s && s.mortalDead) return false;
  try { return typeof api.visible === 'function' ? !!api.visible(s) : !!(api.openPanel || api.panelHtml); }
  catch(_){ return false; }
}
function panelHtml(apiName, s){
  const api = typeof apiName === 'string' ? window[apiName] : apiName;
  if(!api || typeof api.panelHtml !== 'function') return '';
  try { return String(api.panelHtml(s) || ''); }
  catch(err){ pushError(stateNow(s), err, 'panel:' + apiName); return ''; }
}
function open(apiName, s){
  const api = typeof apiName === 'string' ? window[apiName] : apiName;
  if(!api || typeof api.openPanel !== 'function') return false;
  if(s && s.mortalDead) return false;
  try { return api.openPanel(s) !== false; }
  catch(err){ pushError(stateNow(s), err, 'open:' + apiName); return false; }
}
function ensureModules(s){
  s = stateNow(s);
  if(!s) return s;
  ensure(s);
  Object.values(runtime.modules).forEach(row => {
    const api = window[row.apiName];
    if(api && typeof api.ensure === 'function'){
      try { api.ensure(s); } catch(err){ pushError(s, err, 'ensure:' + row.id); }
    }
  });
  return s;
}
function tickModules(s, month){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  if(s.mortalDead) return 0;
  ensureModules(s);
  let changed = 0;
  Object.values(runtime.modules).forEach(row => {
    const api = window[row.apiName];
    if(api && typeof api.tick === 'function'){
      try {
        const r = api.tick(s, month);
        if(r) changed += typeof r === 'number' ? r : 1;
      } catch(err){ pushError(s, err, 'tick:' + row.id); }
    }
  });
  return changed;
}

function auditTree(value, path, issues, depth, seen){
  if(depth > 14){ issues.push({ path, kind:'depth', value:depth }); return; }
  if(typeof value === 'number'){
    if(!Number.isFinite(value)) issues.push({ path, kind:'nonfinite', value:String(value) });
    else if(Math.abs(value) > MAX_SAFE_NUMBER) issues.push({ path, kind:'overflow', value });
    return;
  }
  if(!value || typeof value !== 'object') return;
  if(seen.has(value)){ issues.push({ path, kind:'cycle' }); return; }
  seen.add(value);
  if(Array.isArray(value)) value.forEach((x, i) => auditTree(x, path + '[' + i + ']', issues, depth + 1, seen));
  else Object.keys(value).forEach(k => auditTree(value[k], path + '.' + k, issues, depth + 1, seen));
  seen.delete(value);
}
function audit(s){
  s = stateNow(s);
  if(!s) return { ok:false, issues:[{ path:'state', kind:'missing' }], checked:0 };
  ensure(s);
  const issues = [];
  auditTree(s, 'state', issues, 0, new Set());
  s.v10Core.diagnostics.lastAudit = nowMonth(s);
  s.v10Core.diagnostics.issueCount = issues.length;
  return { ok:issues.length === 0, issues:issues.slice(0, 80), checked:Object.keys(s).length };
}
function repairTree(value, state, depth, seen){
  if(depth > 14 || value == null) return value;
  if(typeof value === 'number'){
    if(!Number.isFinite(value) || Math.abs(value) > MAX_SAFE_NUMBER){ state.v10Core.diagnostics.repaired++; return clamp(Number.isFinite(value) ? value : 0, -MAX_SAFE_NUMBER, MAX_SAFE_NUMBER); }
    return value;
  }
  if(typeof value !== 'object') return value;
  if(seen.has(value)) return null;
  seen.add(value);
  if(Array.isArray(value)){
    for(let i = 0; i < value.length; i++) value[i] = repairTree(value[i], state, depth + 1, seen);
  } else {
    Object.keys(value).forEach(k => { value[k] = repairTree(value[k], state, depth + 1, seen); });
  }
  seen.delete(value);
  return value;
}
function repair(s){
  s = stateNow(s);
  if(!s) return { ok:false, repaired:0 };
  ensure(s);
  const before = s.v10Core.diagnostics.repaired;
  repairTree(s, s, 0, new Set());
  cleanCore(s.v10Core);
  return { ok:true, repaired:s.v10Core.diagnostics.repaired - before };
}
function diagnostics(s){
  s = stateNow(s);
  const c = s ? ensure(s) : null;
  return {
    version:VERSION,
    runtimeErrors:runtime.recentErrors.slice(-10),
    stateErrors:c ? c.diagnostics.errors.slice(-10) : [],
    lastAudit:c ? c.diagnostics.lastAudit : 0,
    repaired:c ? c.diagnostics.repaired : 0,
    modules:modules(true).map(x => x.apiName)
  };
}

function achievementKindLabel(kind){
  if(kind === 'behavior') return '具体行为';
  if(kind === 'cumulative') return '累计数值';
  if(kind === 'identity') return '身份纪念';
  if(kind === 'hidden') return '隐藏目标';
  return '累计数值';
}
function achievementValueOf(s, def){
  try { return Math.max(0, num(def.measure(s), 0)); }
  catch(_){ return 0; }
}
function achievementProgressText(item){
  const value = Math.max(0, num(item.value, 0));
  const threshold = Math.max(0, num(item.threshold, 0));
  const remaining = threshold - value;
  if(item.kind === 'identity') return value >= threshold ? '已记录（身份纪念）' : '尚未记录';
  if(item.group === 'life'){
    return '当前第 ' + round(value, 0) + ' 月 / 目标第 ' + round(threshold, 0) + ' 月' +
      (remaining > 0 ? ' · 再过 ' + round(remaining, 0) + ' 个月' : ' · 已达门槛，等待记录');
  }
  if(item.group === 'wealth'){
    return '当前灵石 ' + round(value, 0) + ' / ' + round(threshold, 0) + ' 灵石' +
      (remaining > 0 ? ' · 还差 ' + round(remaining, 0) + ' 灵石' : ' · 已达门槛，等待记录');
  }
  if(item.group === 'battle'){
    return '当前胜场 ' + round(value, 0) + ' / ' + round(threshold, 0) + ' 胜' +
      (remaining > 0 ? ' · 还差 ' + round(remaining, 0) + ' 胜' : ' · 已达门槛，等待记录');
  }
  if(item.group === 'craft' && item.kind === 'behavior'){
    return (value >= threshold ? '已完成' : '未完成') + '（' + round(value, 0) + ' / ' + round(threshold, 0) + '）';
  }
  if(item.group === 'craft'){
    return '当前百艺成品 ' + round(value, 0) + ' / ' + round(threshold, 0) + ' 件' +
      (remaining > 0 ? ' · 还差 ' + round(remaining, 0) + ' 件' : ' · 已达门槛，等待记录');
  }
  if(item.group === 'cultivation'){
    return '当前修行进度 ' + round(value, 0) + ' / ' + round(threshold, 0) +
      (remaining > 0 ? ' · 还差 ' + round(remaining, 0) : ' · 已达门槛，等待记录');
  }
  const label = item.group === 'story' ? '故事综合值' : (item.groupLabel + '综合值');
  return '当前' + label + ' ' + round(value, 0) + ' / ' + round(threshold, 0) +
    (remaining > 0 ? ' · 还差 ' + round(remaining, 0) : ' · 已达门槛，等待记录');
}
function achievementAudit(){
  return ACHIEVEMENTS.map(def => ({
    id:def.id,
    group:def.group,
    groupLabel:def.groupLabel,
    index:def.index,
    title:def.title,
    kind:def.kind,
    kindLabel:achievementKindLabel(def.kind),
    logic:def.logic,
    hidden:def.hidden,
    threshold:def.threshold,
    condition:def.condition,
    unit:def.unit,
    measureKey:def.measureKey,
    formula:def.formula,
    action:def.action,
    verify:def.verify
  }));
}
function achievementValue(s, groupId){
  const g = ACHIEVEMENT_GROUPS.find(x => x.id === groupId);
  if(!g) return 0;
  return achievementValueOf(s, g);
}
function achievementList(s, opts){
  s = stateNow(s);
  if(!s) return [];
  const c = ensure(s);
  const all = !opts || opts.all !== false;
  return ACHIEVEMENTS.filter(row => all || !row.hidden || c.achievements[row.id]).map(row => {
    const unlocked = !!c.achievements[row.id];
    const value = achievementValueOf(s, row);
    const out = {
      id:row.id,
      group:row.group,
      groupLabel:row.groupLabel,
      index:row.index,
      title:row.title,
      kind:row.kind,
      kindLabel:achievementKindLabel(row.kind),
      logic:row.logic,
      condition:row.condition,
      threshold:row.threshold,
      hidden:row.hidden,
      unit:row.unit,
      measureKey:row.measureKey,
      formula:row.formula,
      action:row.action,
      verify:row.verify,
      unlocked:unlocked,
      unlockedAt:unlocked ? Math.max(0, round(c.achievements[row.id].at, 0)) : 0,
      value:value
    };
    out.progressText = achievementProgressText(out);
    out.nextAction = (!unlocked && !row.hidden) ? row.action : '';
    return out;
  });
}
function achievementGroups(s){
  s = stateNow(s);
  const c = ensure(s);
  const rows = achievementList(s, { all:true });
  return ACHIEVEMENT_GROUPS.map(group => {
    const items = rows.filter(x => x.group === group.id);
    return {
      id:group.id,
      label:group.label,
      value:achievementValue(s, group.id),
      unlocked:items.filter(x => x.unlocked).length,
      total:items.length,
      formula:group.formula || '',
      measureKey:group.measureKey || group.id,
      next:items.find(x => !x.unlocked) || null
    };
  });
}
function achievementNextGoal(s){
  s = stateNow(s);
  if(!s) return null;
  const rows = achievementList(s, { all:true });
  const groupOrder = ACHIEVEMENT_GROUPS.map(g => g.id);
  const candidates = [];
  rows.forEach(function(item){
    if(item.unlocked || item.hidden) return;
    const threshold = item.threshold;
    if(!(threshold > 0) || !Number.isFinite(threshold)) return;
    const value = Math.max(0, num(item.value, 0));
    candidates.push({
      item:item,
      gi:groupOrder.indexOf(item.group),
      value:value,
      threshold:threshold,
      remaining:threshold - value
    });
  });
  const upcoming = candidates.filter(function(c){ return c.remaining > 0; });
  let pick = null;
  if(upcoming.length){
    const life = upcoming.filter(function(c){ return c.item.group === 'life' && c.remaining <= 12; });
    if(life.length){
      life.sort(function(a, b){ return a.remaining - b.remaining || a.item.index - b.item.index; });
      pick = life[0];
    } else {
      upcoming.sort(function(a, b){ return a.remaining - b.remaining || a.gi - b.gi || a.item.index - b.item.index; });
      pick = upcoming[0];
    }
  } else {
    const met = candidates.slice().sort(function(a, b){ return a.threshold - b.threshold || a.gi - b.gi || a.item.index - b.item.index; });
    pick = met[0] || null;
  }
  if(!pick) return null;
  return {
    id:pick.item.id,
    group:pick.item.group,
    groupLabel:pick.item.groupLabel,
    title:pick.item.title,
    value:pick.value,
    threshold:pick.threshold,
    remaining:pick.remaining,
    progressText:pick.item.progressText,
    nextAction:pick.item.nextAction,
    condition:pick.item.condition
  };
}
function checkAchievements(s){
  s = stateNow(s);
  if(!s) return [];
  const c = ensure(s);
  const unlocked = [];
  const month = nowMonth(s);
  ACHIEVEMENTS.forEach(def => {
    if(c.achievements[def.id]) return;
    const value = achievementValueOf(s, def);
    if(value >= def.threshold){
      c.achievements[def.id] = { at:month, group:def.group };
      unlocked.push(def);
    }
  });
  if(unlocked.length){
    unlocked.forEach(row => { if(row) log(s, 'achievement', '成就解锁：' + row.title, row.id); });
  }
  return unlocked.filter(Boolean);
}

function boot(){
  installDiagnostics();
}

installDiagnostics();
window.V10Core = {
  version:VERSION,
  schema:CORE_SCHEMA,
  THEMES,
  DIFFICULTIES,
  PACE,
  TEXT_SPEED,
  MODULE_META,
  hash,
  unit,
  randInt,
  pick,
  clone,
  ensure,
  migrate,
  audit,
  repair,
  diagnostics,
  achievements:ACHIEVEMENTS,
  achievementGroups,
  achievementList,
  achievementAudit,
  achievementNextGoal,
  checkAchievements,
  pushError,
  guard,
  log,
  applySettings,
  themeDef,
  difficultyDef,
  difficultyParams,
  paceDef,
  textSpeedDef,
  scale,
  marketFactors,
  claim,
  hasClaim,
  tx,
  canApply,
  reward,
  cost,
  undo,
  on,
  off,
  emit,
  register,
  discover,
  modules,
  moduleApi,
  visible,
  panelHtml,
  open,
  ensureModules,
  tickModules,
  _runtime:runtime
};

if(typeof module !== 'undefined' && module.exports) module.exports = window.V10Core;
if(typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
