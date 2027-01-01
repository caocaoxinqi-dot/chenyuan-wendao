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

const ACHIEVEMENT_GROUPS = [
  {
    id:'life', label:'岁月', titles:['初入人间','三月尘缘','半载风雨','一年灯火','两载春秋','四载寒暑','六载行舟','十载问道','十五载云烟','二十载人间','卅载风霜','四十载山河','五十载星霜','六十载归途','七十五载长明','百载尘缘','百五十载古卷','二百载道碑','三百载天章','五百载万古'],
    thresholds:[1,3,6,12,24,48,72,120,180,240,360,480,600,720,900,1200,1800,2400,3600,6000],
    measure:s => nowMonth(s)
  },
  {
    id:'cultivation', label:'修行', titles:['引气入体','炼气初成','筑基有望','灵台清明','金丹在望','元婴初现','化神观海','炼虚合道','返虚见性','洞玄问真','太乙照命','大罗临尘','仙君执道','仙王镇界','仙尊重临','仙帝开天','道祖遗篇','混元归一','永恒不灭','彼岸超脱'],
    thresholds:[1,2,3,5,8,12,18,25,35,45,60,80,100,125,150,180,210,240,270,300],
    measure:s => Math.max(0, Math.round(num(s.realm, 0) * 10 + num(s.layer, 0) + (num(s.qi, 0) > 0 ? 1 : 0)))
  },
  {
    id:'battle', label:'战斗', titles:['初试锋芒','小胜一场','连战三场','十战成名','擂台常客','百战不退','越级而胜','以一敌众','破阵先锋','斩将夺旗','镇场高手','一域豪雄','诸天战将','万军辟易','不败传说','战神临世','以道压天','逆伐仙神','万劫不磨','战道极巅'],
    thresholds:[1,2,4,8,12,20,30,45,60,80,100,140,180,240,320,420,550,700,900,1200],
    measure:s => {
      const a = s.v9Arena || {};
      const history = s.v8Combat && Array.isArray(s.v8Combat.history) ? s.v8Combat.history.length : 0;
      return Math.max(0, round(a.wins, 0) + round(a.losses, 0) + history + Math.max(0, round(a.streak, 0)) * 2);
    }
  },
  {
    id:'wealth', label:'财富', titles:['囊中十石','百石之家','千石小富','万石豪商','一方巨贾','商路初通','诸天行商','富甲一城','富甲一域','金玉满堂','灵石如山','神藏初聚','万宝来朝','财可通神','富甲诸天','仙金满库','大道生财','永续灵脉','天河为仓','万古第一商'],
    thresholds:[10,30,60,100,200,500,1000,2000,5000,10000,20000,50000,100000,200000,500000,1000000,2500000,5000000,10000000,20000000],
    measure:s => {
      const a = s.v9Auction || {}, t = s.v8Trade || {};
      const inv = t.inventory && typeof t.inventory === 'object' ? Object.values(t.inventory).reduce((n, v) => n + Math.max(0, num(v, 0)), 0) : 0;
      return Math.max(0, round(num(s.stones, 0) + num(a.reputation, 0) * 10 + inv * 25, 0));
    }
  },
  {
    id:'people', label:'人物', titles:['一见如故','几位故人','知交三人','红颜在侧','追随相随','人情往来','故人成网','桃李初成','门下有人','亲随满堂','故交遍野','一呼百应','群英来投','众生相记','红尘有念','同行者众','知己满天下','万古故人录','诸天群像','红尘不孤'],
    thresholds:[1,2,3,5,8,12,18,25,35,45,60,80,100,125,150,180,220,270,330,400],
    measure:s => {
      const b = s.v8Bonds && s.v8Bonds.people ? Object.keys(s.v8Bonds.people).length : 0;
      const c = s.v9Crew || {};
      const crew = arr(c.reds).length + arr(c.followers).length + arr(c.disciples).length + arr(c.sectDisciples).length;
      const npc = arr(s.npcs).filter(n => n && n.alive !== false && n.v8Known === true).length;
      return b + crew + npc;
    }
  },
  {
    id:'sect', label:'宗门', titles:['初立山门','收得首徒','外门成列','内门初开','一峰之主','小有名望','一方小宗','名门气象','州域名宗','大教气象','天下名门','圣地雏形','仙朝格局','道统不朽','诸天霸主','万宗来朝','上界总坛','跨世山门','诸天议会','万古第一宗'],
    thresholds:[1,2,4,7,10,15,20,30,40,55,70,90,110,140,180,230,300,400,550,750],
    measure:s => {
      const old = s.v9Sect || {}, now = s.v10Sect || {};
      const built = now.buildings && typeof now.buildings === 'object' ? Object.keys(now.buildings).length : 0;
      const cores = arr(now.coreDisciples).length;
      const disciples = arr(old.disciples).length + cores + arr(now.groups).reduce((n, g) => n + Math.max(0, num(g && g.count, 0)), 0) / 20;
      return Math.max(0, round(num(old.rank, 0) * 3 + num(now.rank, 0) * 4 + built * 2 + cores * 2 + disciples + num(old.contribution, 0) / 30 + num(old.prestige, 0) / 40 + num(now.resources && now.resources.influence, 0) / 20));
    }
  },
  {
    id:'explore', label:'探索', titles:['踏出一步','初探一界','两界行者','三界留痕','五界闻名','秘境初入','秘境常客','古地寻踪','星路初通','万界有路','诸天舆图','绝地归来','遗境寻宝','界门常客','星海行舟','太虚问路','秘境之主','万界留名','诸天尽览','彼岸行者'],
    thresholds:[1,2,4,7,10,15,20,28,36,46,58,72,88,106,128,152,180,214,255,300],
    measure:s => {
      const cos = s.v7Cosmos || {}, sec = s.v9Secret || {}, ex = s.v10Explore || {};
      const visited = cos.visited && typeof cos.visited === 'object' ? Object.keys(cos.visited).length : 0;
      const hist = arr(sec.history).length;
      const relics = arr(sec.relics).length;
      const found = ex.discovered && typeof ex.discovered === 'object' ? Object.keys(ex.discovered).length : (ex.visited && typeof ex.visited === 'object' ? Object.keys(ex.visited).length : 0);
      return visited * 5 + hist + relics + found * 2 + Math.max(0, round(sec.rank, 0) / 10);
    }
  },
  {
    id:'craft', label:'百艺', titles:['初识炉火','炼成一丹','器成一件','百草入门','丹香初起','炼器小成','符成一张','灵植初熟','洞府初开','百艺傍身','丹器双绝','一艺宗师','百匠来问','灵田满园','神兵出炉','仙丹九转','富甲一艺','百艺通神','造化在手','万象皆器'],
    thresholds:[1,2,4,7,11,16,22,30,40,52,66,82,100,122,148,178,214,256,306,380],
    measure:s => {
      const cs = s.v34 && s.v34.craftSkill ? s.v34.craftSkill : {};
      const levels = Object.values(cs).reduce((n, x) => n + Math.max(0, num(x && x.lv, 0)), 0);
      const bag = s.bag && typeof s.bag === 'object' ? Object.keys(s.bag).length : 0;
      const items = arr(s.customItems).length + arr(s.customRecipes).length;
      const craft = s.v10Craft || {};
      return levels + Math.floor(bag / 2) + items + (craft.created ? 5 : 0);
    }
  },
  {
    id:'story', label:'故事', titles:['命途落笔','初逢奇遇','一折回响','三折成章','十折小传','爽点初鸣','连击成势','万人惊愕','故事成卷','因果有痕','旧事重提','诸天留声','红尘成书','传奇初章','万古奇谈','仙途画卷','命途无终','因果如织','诸天演义','万古仙途'],
    thresholds:[1,2,4,7,12,20,30,45,65,90,120,160,210,270,340,420,520,640,780,1000],
    measure:s => {
      const book = s.mingTu && Array.isArray(s.mingTu.book) ? s.mingTu.book.length : 0;
      const bursts = s.v9Hype && Array.isArray(s.v9Hype.bursts) ? s.v9Hype.bursts.length : 0;
      const chron = Array.isArray(s.chronicle) ? s.chronicle.length : 0;
      const hype = s.v9Hype ? Math.floor(num(s.v9Hype.value, 0) / 50) : 0;
      return book + bursts + Math.floor(chron / 5) + hype;
    }
  },
  {
    id:'legacy', label:'传承', titles:['第一世','薪火再续','三代之家','卷宗初成','旧物相随','残经入世','因果未了','前世回声','道痕不灭','跨世成约','家族初立','血脉相续','故人转世','山门再兴','诸世留名','万古一脉','轮回掌灯','宿命回廊','永恒道统','诸天由我'],
    thresholds:[1,2,4,7,11,16,22,30,40,52,66,82,100,122,150,182,220,265,320,400],
    measure:s => {
      const leg = s.v8Legacy || {}, now = s.v10Sect || {};
      const past = arr(now.legacy && now.legacy.pastSects).length;
      return Math.max(0, round(num(s.reincarnations, 0) * 6 + num(s.generation, 1) + arr(leg.history).length * 2 + past * 3 + arr(s.endings).length));
    }
  }
];
const ACH_SUFFIX = ['· 初境','· 小成','· 精熟','· 名动','· 大成','· 绝巅','· 传说','· 神话','· 无极','· 唯一'];
function achievementDefs(){
  const out = [];
  ACHIEVEMENT_GROUPS.forEach(group => {
    group.thresholds.forEach((threshold, index) => {
      const title = group.titles[index] || (group.label + ' · ' + (index + 1));
      out.push({
        id:group.id + '_' + String(index + 1).padStart(2, '0'),
        group:group.id,
        groupLabel:group.label,
        index,
        title,
        condition:group.label + '达到 ' + threshold,
        threshold,
        hidden:index >= 18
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

function achievementValue(s, groupId){
  const g = ACHIEVEMENT_GROUPS.find(x => x.id === groupId);
  if(!g) return 0;
  try { return Math.max(0, num(g.measure(s), 0)); }
  catch(_){ return 0; }
}
function checkAchievements(s){
  s = stateNow(s);
  if(!s) return [];
  const c = ensure(s);
  const unlocked = [];
  const month = nowMonth(s);
  ACHIEVEMENT_GROUPS.forEach(group => {
    const value = achievementValue(s, group.id);
    group.thresholds.forEach((threshold, index) => {
      const id = group.id + '_' + String(index + 1).padStart(2, '0');
      if(value >= threshold && !c.achievements[id]){
        c.achievements[id] = { at:month, group:group.id };
        unlocked.push(ACHIEVEMENTS.find(x => x.id === id));
      }
    });
  });
  if(unlocked.length){
    unlocked.forEach(row => { if(row) log(s, 'achievement', '成就解锁：' + row.title, row.id); });
  }
  return unlocked.filter(Boolean);
}
function achievementList(s, opts){
  s = stateNow(s);
  if(!s) return [];
  const c = ensure(s);
  const all = !opts || opts.all !== false;
  return ACHIEVEMENTS.filter(row => all || !row.hidden || c.achievements[row.id]).map(row => {
    const group = ACHIEVEMENT_GROUPS.find(g => g.id === row.group);
    return Object.assign({}, row, {
      unlocked:!!c.achievements[row.id],
      unlockedAt:c.achievements[row.id] ? c.achievements[row.id].at : 0,
      value:group ? achievementValue(s, group.id) : 0
    });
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
      next:items.find(x => !x.unlocked) || null
    };
  });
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
