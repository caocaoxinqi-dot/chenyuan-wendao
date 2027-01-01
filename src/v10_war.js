(function(){
'use strict';

const VERSION = '10.0.0';
const MAX_ROUNDS = 6;
const MAX_WARS = 48;
const MAX_HISTORY = 140;
const MAX_LOG = 72;
const MAX_TREATIES = 36;

const GOALS = {
  resource:{ id:'resource', name:'资源争夺', desc:'夺取灵脉、矿藏与库藏，削弱对方长期供给。', threshold:42 },
  territory:{ id:'territory', name:'领土扩张', desc:'压过边境守军，把对方领地并入宗门版图。', threshold:54 },
  extermination:{ id:'extermination', name:'灭门复仇', desc:'攻破山门，终结旧仇与宿敌传承。', threshold:74 },
  rescue:{ id:'rescue', name:'营救弟子', desc:'突破包围救回被扣弟子与长老，不贪恋疆土。', threshold:48 },
  demon_tide:{ id:'demon_tide', name:'抵御魔灾', desc:'守住山门并反推魔潮，阻止灾厄扩散。', threshold:56 },
  holy_land:{ id:'holy_land', name:'争夺圣地', desc:'夺下圣地控制权，取得跨域话语权。', threshold:68 },
  unify:{ id:'unify', name:'统一天下', desc:'击溃最强反对者，让诸宗承认新秩序。', threshold:82 },
  cross_world:{ id:'cross_world', name:'跨世界远征', desc:'穿过界门在异界建立桥头堡，胜负影响诸天格局。', threshold:64 }
};
const GOAL_ALIAS = {
  resource:'resource', loot:'resource', territory:'territory', expand:'territory',
  extermination:'extermination', revenge:'extermination', revenge_sect:'extermination',
  rescue:'rescue', demon:'demon_tide', demon_tide:'demon_tide', calamity:'demon_tide',
  holy:'holy_land', holy_land:'holy_land', sanctuary:'holy_land',
  unify:'unify', unification:'unify', world:'unify',
  cross_world:'cross_world', crossworld:'cross_world', otherworld:'cross_world'
};
const FORMATIONS = {
  balanced:{ id:'balanced', name:'中军稳阵', desc:'攻守均衡，适合情报不足时使用。', attack:0.04, defense:0.04 },
  offensive:{ id:'offensive', name:'锋矢阵', desc:'正面突破更强，侧翼与补给更脆。', attack:0.13, defense:-0.04, supply:0.08 },
  defensive:{ id:'defensive', name:'龟甲阵', desc:'适合守山与持久战，主动进攻略慢。', attack:-0.03, defense:0.15 },
  ambush:{ id:'ambush', name:'伏兵阵', desc:'有侦察时收益极高，否则容易空等。', attack:0.08, defense:0.04, intel:0.10 },
  array:{ id:'array', name:'周天阵', desc:'以阵法抵消突袭与斩首，守城尤其稳固。', attack:0.02, defense:0.19, formation:0.12 },
  siege:{ id:'siege', name:'攻城阵', desc:'攻打山门、圣地与领土时效率高，野战较笨重。', attack:0.10, defense:0.02, siege:0.16 },
  mobile:{ id:'mobile', name:'轻骑阵', desc:'远征补给消耗低，适合突袭与救援。', attack:0.07, defense:0.03, supply:-0.10 }
};
const TACTICS = {
  frontal:{ id:'frontal', name:'正面决战', desc:'不依赖侦察，以硬实力压过去。' },
  flank:{ id:'flank', name:'侧翼包抄', desc:'至少侦察一级才能找到薄弱侧翼。' },
  siege:{ id:'siege', name:'围城强攻', desc:'领土、圣地与灭门目标收益最高。' },
  raid:{ id:'raid', name:'奇袭粮道', desc:'依赖侦察，削弱敌军补给。' },
  attrition:{ id:'attrition', name:'坚壁消耗', desc:'降低己方补给消耗，慢慢磨掉敌军士气。' },
  decapitation:{ id:'decapitation', name:'斩首行动', desc:'至少侦察二级；配合人物决战可重创指挥层。' },
  rescue:{ id:'rescue', name:'穿插营救', desc:'营救弟子目标收益最高，也能减少己方伤亡。' },
  defend:{ id:'defend', name:'据险固守', desc:'作为防守方或守山时收益高。' }
};
const INTERVENTIONS = {
  ambush:{ name:'亲自设伏', desc:'借地形与侦察打一轮伏击。', stones:10, supplies:5 },
  charge:{ name:'阵前冲阵', desc:'亲率精锐压上，提高本轮突破力。', stones:8, supplies:6 },
  defend:{ name:'稳住阵脚', desc:'亲自巡阵，降低本轮伤亡并强化防守。', stones:4, supplies:4 },
  sabotage:{ name:'夜袭敌营', desc:'烧粮破械，直接削弱敌军战力与补给。', stones:18, supplies:2 },
  reinforce:{ name:'抽调后援', desc:'把未动员弟子补入战场。', stones:12, supplies:5 },
  rescue:{ name:'接应被困弟子', desc:'打开缺口，强化营救目标。', stones:12, supplies:8 }
};
const PEACE_WIN = [
  { id:'annex', name:'吞并山门', desc:'灭亡对方，接管领地、库藏与部分弟子。' },
  { id:'puppet', name:'扶持傀儡', desc:'保留对方名号，使其成为按月纳贡的附庸。' },
  { id:'recruit', name:'收编弟子', desc:'带走降卒与一名核心候选，削弱对方人口。' },
  { id:'resources', name:'夺取资源', desc:'搬空库藏与灵材，不立刻改变其名号。' },
  { id:'reparations', name:'签订赔偿', desc:'先收一笔赔款，再在未来十二个月持续索偿。' },
  { id:'surrender', name:'接受投降', desc:'对方低头认输并接受长期停战，保留独立传承。' },
  { id:'release', name:'放虎归山', desc:'不夺基业，换回声望与关系，但对方会记恨并恢复。' }
];
const PEACE_LOSS = [
  { id:'endure', name:'隐忍休养', desc:'保留山门，用缓冲期恢复防御与稳定。' },
  { id:'revenge', name:'隐忍复仇', desc:'立下复仇誓约，获得短期战意加成并锁定仇敌。' },
  { id:'exile', name:'流亡重建', desc:'带核心弟子与火种撤离，降阶并受损，但不会被灭门。' }
];

function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|v10war|' + String(key)) / 4294967296; }
function num(value, fallback){ const n = Number(value); return Number.isFinite(n) ? n : fallback; }
function clamp(value, min, max){ return Math.max(min, Math.min(max, value)); }
function round(value, fallback){ return Math.round(num(value, fallback == null ? 0 : fallback)); }
function arr(value){ return Array.isArray(value) ? value : []; }
function obj(value){ return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
function clone(value){ return value == null ? value : JSON.parse(JSON.stringify(value)); }
function esc(value){
  return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
}
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max){ if(!Array.isArray(list)) return; list.push(row); trimEnd(list, max); }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'v10-war-seed'); }
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function sectStore(s){ try { return window.V10Sect ? V10Sect.ensure(s) : null; } catch(_){ return null; } }
function targetOf(s, targetId){
  const x = sectStore(s);
  return x && x.world && x.world.factions ? x.world.factions[targetId] || null : null;
}
function goalOf(id){
  const key = GOAL_ALIAS[String(id || '').toLowerCase()] || String(id || '').toLowerCase();
  return GOALS[key] || null;
}
function blankState(){
  return {
    version:VERSION, schema:1, seq:0, lastTick:0, wars:{}, active:[], history:[], lastResult:null,
    stats:{ started:0, warsWon:0, warsLost:0, peace:0, conquered:0, crossWorld:0 },
    treaties:[], compatV9:false, ui:{ selected:'' }
  };
}
function normalizeWar(raw, id, s){
  const w = obj(raw);
  const now = nowMonth(s);
  w.id = String(w.id || id || '');
  w.targetId = String(w.targetId || w.rivalId || '');
  w.targetName = String(w.targetName || w.rivalName || '敌对势力');
  w.targetWorldId = String(w.targetWorldId || w.worldId || 'qingming');
  const goal = goalOf(w.goal) || GOALS.territory;
  w.goal = goal.id;
  w.goalName = goal.name;
  w.side = w.side === 'defender' ? 'defender' : 'attacker';
  w.crossWorld = !!w.crossWorld || goal.id === 'cross_world';
  w.startedAt = Math.max(1, round(w.startedAt, now));
  w.updatedAt = Math.max(w.startedAt, round(w.updatedAt, w.startedAt));
  w.resolvedAt = Math.max(0, round(w.resolvedAt, 0));
  w.endedAt = Math.max(0, round(w.endedAt, 0));
  w.round = clamp(round(w.round, 0), 0, 24);
  w.maxRounds = clamp(round(w.maxRounds, MAX_ROUNDS), 1, 12);
  if(['prep','active','resolved','ended'].indexOf(w.stage) < 0) w.stage = 'prep';
  w.nextRoundAt = Math.max(0, round(w.nextRoundAt, w.startedAt + 1));
  w.momentum = clamp(round(w.momentum, 0), -100, 100);
  w.playerScore = Math.max(0, round(w.playerScore, 0));
  w.enemyScore = Math.max(0, round(w.enemyScore, 0));
  const p = Object.assign({
    basePower:100, initialPower:100, troops:10, initialTroops:10, availableTroops:10, supplies:0,
    morale:55, formation:'balanced', tactic:'frontal', reconLevel:0, reconAt:0, losses:0,
    deployments:{ main:10 }, coreIds:[], powerSnapshot:100, intel:null
  }, obj(w.player));
  p.basePower = Math.max(20, round(p.basePower, 100));
  p.initialPower = Math.max(20, round(p.initialPower, p.basePower));
  p.troops = Math.max(0, round(p.troops, 10));
  p.initialTroops = Math.max(1, round(p.initialTroops, p.troops || 1));
  p.availableTroops = Math.max(p.troops, round(p.availableTroops, p.troops));
  p.supplies = Math.max(0, round(p.supplies, 0));
  p.morale = clamp(round(p.morale, 55), 0, 100);
  p.formation = FORMATIONS[p.formation] ? p.formation : 'balanced';
  p.tactic = TACTICS[p.tactic] ? p.tactic : 'frontal';
  p.reconLevel = clamp(round(p.reconLevel, 0), 0, 3);
  p.reconAt = Math.max(0, round(p.reconAt, 0));
  p.losses = Math.max(0, round(p.losses, 0));
  p.powerSnapshot = Math.max(20, round(p.powerSnapshot, p.basePower));
  p.deployments = obj(p.deployments);
  ['main','vanguard','flank','reserve'].forEach(key => { p.deployments[key] = Math.max(0, round(p.deployments[key], 0)); });
  if(!p.deployments.main && !p.deployments.vanguard && !p.deployments.flank && !p.deployments.reserve) p.deployments.main = p.troops;
  if(!Array.isArray(p.coreIds)) p.coreIds = [];
  w.player = p;
  const e = Object.assign({
    basePower:100, power:100, initialPower:100, troops:100, initialTroops:100, supplies:40,
    morale:60, formation:'balanced', tactic:'frontal', losses:0, duelistPower:40, weakness:'主力疲敝'
  }, obj(w.enemy));
  e.basePower = Math.max(20, round(e.basePower, 100));
  e.power = Math.max(20, round(e.power, e.basePower));
  e.initialPower = Math.max(20, round(e.initialPower, e.power));
  e.troops = Math.max(1, round(e.troops, 100));
  e.initialTroops = Math.max(1, round(e.initialTroops, e.troops));
  e.supplies = Math.max(0, round(e.supplies, 40));
  e.morale = clamp(round(e.morale, 60), 0, 100);
  e.formation = FORMATIONS[e.formation] ? e.formation : 'balanced';
  e.tactic = TACTICS[e.tactic] ? e.tactic : 'frontal';
  e.losses = Math.max(0, round(e.losses, 0));
  e.duelistPower = Math.max(20, round(e.duelistPower, 40));
  e.weakness = String(e.weakness || '主力疲敝');
  w.enemy = e;
  w.objectives = Object.assign({ threshold:goal.threshold }, obj(w.objectives));
  w.objectives.threshold = clamp(round(w.objectives.threshold, goal.threshold), 10, 100);
  w.fronts = arr(w.fronts).filter(row => row && typeof row === 'object').slice(-16);
  w.log = arr(w.log).filter(row => row && typeof row === 'object').slice(-MAX_LOG);
  w.interventions = arr(w.interventions).filter(row => row && typeof row === 'object').slice(-32);
  w.duel = w.duel && typeof w.duel === 'object' ? w.duel : null;
  w.plan = w.plan && typeof w.plan === 'object' ? w.plan : null;
  w.outcome = w.outcome && typeof w.outcome === 'object' ? w.outcome : null;
  w.peace = w.peace && typeof w.peace === 'object' ? w.peace : null;
  w.pendingPeace = !!w.pendingPeace && w.stage === 'resolved';
  w.legacyId = String(w.legacyId || '');
  return w;
}
function recountWorld(w){
  if(!w || !w.factions) return;
  const alive = Object.keys(w.factions).map(id => w.factions[id]).filter(f => f && f.alive);
  const byType = {};
  let totalPower = 0, stability = 0;
  alive.forEach(f => {
    byType[f.type] = (byType[f.type] || 0) + 1;
    totalPower += num(f.power, 0);
    stability += num(f.stability, 0);
  });
  w.stats = Object.assign({}, obj(w.stats), {
    alive:alive.length, total:Object.keys(w.factions).length, byType,
    totalPower:Math.round(totalPower), avgStability:alive.length ? Math.round(stability / alive.length) : 0
  });
}
function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v10War || typeof s.v10War !== 'object' || Array.isArray(s.v10War)) s.v10War = blankState();
  const x = s.v10War;
  const blank = blankState();
  x.version = VERSION;
  x.schema = 1;
  x.seq = Math.max(0, round(x.seq, 0));
  x.lastTick = Math.max(0, round(x.lastTick, 0));
  if(!x.wars || typeof x.wars !== 'object' || Array.isArray(x.wars)) x.wars = {};
  Object.keys(x.wars).forEach(id => {
    if(!x.wars[id] || typeof x.wars[id] !== 'object'){
      delete x.wars[id];
      return;
    }
    x.wars[id] = normalizeWar(x.wars[id], id, s);
  });
  const ids = Object.keys(x.wars);
  if(ids.length > MAX_WARS){
    ids.sort((a, b) => num(x.wars[a].updatedAt, 0) - num(x.wars[b].updatedAt, 0));
    ids.slice(0, ids.length - MAX_WARS).forEach(id => { delete x.wars[id]; });
  }
  x.active = Object.keys(x.wars).filter(id => {
    const war = x.wars[id];
    return war && (war.stage === 'prep' || war.stage === 'active');
  });
  x.history = arr(x.history).filter(row => row && typeof row === 'object');
  trimEnd(x.history, MAX_HISTORY);
  x.stats = Object.assign({}, blank.stats, obj(x.stats));
  Object.keys(x.stats).forEach(key => { x.stats[key] = Math.max(0, round(x.stats[key], 0)); });
  x.treaties = arr(x.treaties).filter(row => row && typeof row === 'object').slice(-MAX_TREATIES);
  x.treaties.forEach(row => {
    row.id = String(row.id || '');
    row.targetId = String(row.targetId || '');
    row.monthly = Math.max(1, round(row.monthly, 1));
    row.monthsLeft = clamp(round(row.monthsLeft, 0), 0, 60);
    row.nextAt = Math.max(0, round(row.nextAt, 0));
    row.active = row.active !== false && row.monthsLeft > 0;
  });
  x.lastResult = x.lastResult && typeof x.lastResult === 'object' ? x.lastResult : null;
  x.ui = Object.assign({ selected:'' }, obj(x.ui));
  x.compatV9 = !!x.compatV9;
  if(!x.compatV9 && s.v9Sect && window.V9Sect) importV9Wars(s, x);
  return x;
}
function importV9Wars(s, x){
  x.compatV9 = true;
  const v9 = s.v9Sect && typeof s.v9Sect === 'object' ? s.v9Sect : null;
  if(!v9 || !Array.isArray(v9.wars) || !v9.wars.length) return;
  const sect = sectStore(s);
  const factions = sect && sect.world && sect.world.factions ? sect.world.factions : {};
  const rivals = arr(v9.rivals);
  arr(v9.wars).filter(row => row && (row.status === 'pending' || row.status === 'active')).forEach((old, index) => {
    const id = String(old.rivalId || old.targetId || '');
    const name = String(old.rivalName || old.targetName || '');
    const rival = rivals.find(row => row && (row.id === id || row.name === name)) || {};
    const target = factions[id] || Object.keys(factions).map(key => factions[key]).find(f => f && f.alive && f.name === name);
    if(!target || !target.alive) return;
    const warId = 'legacy_' + (x.seq + index + 1);
    if(x.wars[warId]) return;
    const now = nowMonth(s);
    const power = Math.max(80, round(target.power || rival.power || 160));
    const goal = old.kind === 'revenge' ? 'extermination' : 'territory';
    const stats = window.V10Sect.computeStats(s) || { power:120, population:3, coreCount:1 };
    const troops = Math.max(10, round(num(stats.population, 3) * 0.25 + num(stats.coreCount, 1) * 50));
    x.wars[warId] = normalizeWar({
      id:warId, targetId:target.id, targetName:target.name, targetWorldId:target.worldId || 'qingming', goal,
      side:old.kind === 'raid' ? 'defender' : 'attacker', startedAt:now, updatedAt:now, stage:'prep', nextRoundAt:now + 1,
      player:{ basePower:stats.power, initialPower:stats.power, troops, initialTroops:troops, availableTroops:troops, supplies:8, morale:55, deployments:{ main:troops } },
      enemy:{ basePower:power, power, initialPower:power, troops:Math.max(80, round(power)), initialTroops:Math.max(80, round(power)), supplies:Math.max(20, round(power * 0.12)), morale:55, duelistPower:Math.max(30, round(power * 0.2)) },
      legacyId:String(old.id || '')
    }, warId, s);
    x.seq += 1;
    pushWarHistory(x, { at:now, warId, targetId:target.id, targetName:target.name, kind:'import', title:'旧战承续', text:'旧档中未结的宗门冲突被接入新的战争系统。' });
  });
}

function pushWarLog(war, at, text, kind){
  if(!war) return;
  pushCap(war.log, { at:Math.max(1, round(at, 1)), kind:String(kind || 'war'), text:String(text || '').slice(0, 180) }, MAX_LOG);
}
function pushWarHistory(x, row){
  pushCap(x.history, Object.assign({ at:nowMonth(stateNow()), warId:'', targetId:'', targetName:'', kind:'war', title:'宗门战报', text:'' }, row), MAX_HISTORY);
}
function pushSectHistory(x, row){
  const list = arr(x && x.history);
  pushCap(list, Object.assign({ at:1, kind:'war', title:'宗门战报', text:'', gains:[], costs:[] }, row), 140);
  if(x) x.history = list;
}
function pushWorldHistory(x, row){
  if(!x || !x.world) return;
  if(!Array.isArray(x.world.history)) x.world.history = [];
  pushCap(x.world.history, Object.assign({ at:1, kind:'war', title:'宗门战争', text:'', ids:[] }, row), 220);
}
function addSectResource(x, key, delta){
  if(!x || !x.resources) return;
  const value = num(x.resources[key], 0) + num(delta, 0);
  if(['stability','legitimacy','corruption','rebellionRisk'].indexOf(key) >= 0) x.resources[key] = clamp(round(value, 0), 0, 100);
  else x.resources[key] = key === 'prestige' || key === 'influence' || key === 'reputation' ? round(value, 0) : Math.max(0, round(value, 0));
}
function paySect(s, x, stones, supplies){
  const st = Math.max(0, round(stones, 0));
  const sp = Math.max(0, round(supplies, 0));
  if(num(s.stones, 0) < st) return { ok:false, msg:'灵石不足（需 ' + st + '）' };
  if(num(x.resources.supplies, 0) < sp) return { ok:false, msg:'宗门物资不足（需 ' + sp + '）' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - st));
  x.resources.supplies = Math.max(0, round(x.resources.supplies, 0) - sp);
  return { ok:true, stones:st, supplies:sp };
}
function relationRow(s, x, targetId){
  try {
    const row = window.V10Sect && V10Sect.relationOf ? V10Sect.relationOf(s, targetId, true) : null;
    if(row) return row;
  } catch(_){}
  if(!x.diplomacy) x.diplomacy = { relations:{}, history:[], seq:0, lastTick:0, offers:[] };
  if(!x.diplomacy.relations[targetId]){
    x.diplomacy.relations[targetId] = {
      id:targetId, relation:-35, status:'neutral', ally:false, truceUntil:0, tribute:0,
      marriage:false, protection:false, grudge:0, lastEnvoyAt:0, lastGiftAt:0, lastExchangeAt:0,
      intelKnown:false, since:nowMonth(s), lastActionAt:nowMonth(s)
    };
  }
  return x.diplomacy.relations[targetId];
}
function defaultAvailableTroops(stats){
  const pop = Math.max(0, num(stats && stats.population, 0));
  const cores = Math.max(0, num(stats && stats.coreCount, 0));
  const groupPower = Math.max(0, num(stats && stats.groupPower, 0));
  return Math.max(30, round(pop * 0.35 + cores * 70 + Math.min(2400, groupPower * 0.035)));
}
function targetPowerOf(f, crossWorld){
  const base = num(f && f.power, 300) + num(f && f.territory, 2) * 24 + num(f && f.buildingLevel, 2) * 14 + num(f && f.stability, 55) * 1.6;
  return Math.max(80, round(base * (crossWorld ? 1.12 : 1)));
}
function weaknessOf(f){
  if(num(f.stability, 55) < 42) return '内部派系离心，守军号令不一';
  if(num(f.wealth, 180) < 260) return '库藏吃紧，长期补给难以维持';
  if(num(f.buildingLevel, 2) < 3) return '山门工事薄弱，适合围城强攻';
  if(num(f.territory, 2) > 8) return '疆域过长，主力回援缓慢';
  return '主力久战疲敝，侧翼警戒松懈';
}
function enemyFormationFor(f, side){
  if(side === 'defender') return num(f.buildingLevel, 2) >= 4 ? 'array' : 'offensive';
  if(num(f.aggression, 0.4) > 0.7) return 'offensive';
  if(f.type === 'holy_land') return 'array';
  if(f.type === 'yao') return 'mobile';
  if(f.type === 'empire') return 'siege';
  return 'balanced';
}
function enemyTacticFor(f, side){
  if(side === 'defender') return 'siege';
  if(f.type === 'demon_cult') return 'raid';
  if(f.type === 'holy_land') return 'defend';
  if(num(f.aggression, 0.4) > 0.65) return 'frontal';
  return 'attrition';
}
function warSummary(war){
  return {
    id:war.id, targetId:war.targetId, targetName:war.targetName, goal:war.goal, goalName:war.goalName,
    side:war.side, stage:war.stage, round:war.round, maxRounds:war.maxRounds, momentum:war.momentum,
    playerTroops:war.player.troops, playerSupplies:war.player.supplies, crossWorld:war.crossWorld,
    outcome:war.outcome ? { win:!!war.outcome.win, winner:war.outcome.winner, at:war.outcome.at } : null,
    peace:war.peace ? { choice:war.peace.choice, at:war.peace.at } : null,
    startedAt:war.startedAt, updatedAt:war.updatedAt
  };
}
function startWar(s, opts){
  s = stateNow(s);
  opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const sx = sectStore(s);
  if(!sx || !sx.created) return { ok:false, msg:'需先建立自己的宗门' };
  const targetId = String(opts.targetId || opts.target || '');
  if(!targetId || targetId === 'player') return { ok:false, msg:'请选择宣战对象' };
  const target = sx.world && sx.world.factions ? sx.world.factions[targetId] : null;
  if(!target || !target.alive) return { ok:false, msg:'目标势力不存在或已经覆灭' };
  const active = Object.keys(x.wars).map(id => x.wars[id]).find(war => war && war.targetId === targetId && (war.stage === 'prep' || war.stage === 'active' || war.stage === 'resolved'));
  if(active) return { ok:false, msg:'与' + target.name + '的战争尚未了结（' + active.id + '）', warId:active.id };
  const goal = goalOf(opts.goal) || GOALS.territory;
  const stats = window.V10Sect.computeStats(s);
  if(!stats) return { ok:false, msg:'无法计算宗门战力' };
  const available = defaultAvailableTroops(stats);
  const troops = opts.troops == null ? Math.max(10, round(available * 0.62)) : round(opts.troops, 0);
  if(troops <= 0) return { ok:false, msg:'出征兵力必须大于零' };
  if(troops > available) return { ok:false, msg:'可动员兵力不足（最多 ' + available + '）', available };
  const stock = Math.max(0, round(sx.resources.supplies, 0));
  const transfer = opts.supplies == null ? Math.min(10, stock) : round(opts.supplies, 0);
  if(transfer < 0) return { ok:false, msg:'出征补给不能为负' };
  if(transfer > stock) return { ok:false, msg:'宗门物资不足（需 ' + transfer + '）' };
  const playerWorld = sx.world && sx.world.factions && sx.world.factions.player ? sx.world.factions.player.worldId : 'qingming';
  const targetWorldId = String(opts.worldId || target.worldId || 'qingming');
  const crossWorld = !!(opts.crossWorld || goal.id === 'cross_world' || targetWorldId !== playerWorld);
  const side = opts.side === 'defender' ? 'defender' : 'attacker';
  const difficulty = window.V10Core && typeof V10Core.difficultyParams === 'function' ? V10Core.difficultyParams(s) : null;
  const enemyScale = difficulty ? Math.max(0.5, Math.min(1.5, num(difficulty.enemy, 1))) : 1;
  const enemyPower = Math.max(1, round(targetPowerOf(target, crossWorld) * enemyScale));
  const enemyTroops = Math.max(60, round((enemyPower * 0.92 + num(target.population, 300) * 0.025) * enemyScale));
  const enemySupplies = Math.max(18, round(num(target.wealth, 180) * 0.12 + num(target.buildingLevel, 2) * 7));
  const now = nowMonth(s);
  sx.resources.supplies = Math.max(0, round(sx.resources.supplies, 0) - transfer);
  const id = 'w_' + (x.seq + 1) + '_' + hash(seedOf(s) + '|' + targetId + ':' + now).toString(36);
  const war = normalizeWar({
    id, targetId, targetName:target.name, targetWorldId, goal:goal.id, side, crossWorld,
    startedAt:now, updatedAt:now, stage:'prep', nextRoundAt:now + 1, maxRounds:MAX_ROUNDS,
    player:{
      basePower:stats.power, initialPower:stats.power, powerSnapshot:stats.power,
      troops, initialTroops:troops, availableTroops:available, supplies:transfer, morale:clamp(round((stats.stability + stats.avgLoyalty) / 2), 20, 100),
      formation:side === 'defender' ? 'defensive' : 'balanced', tactic:side === 'defender' ? 'defend' : 'frontal',
      reconLevel:0, reconAt:0, losses:0, deployments:{ main:troops },
      coreIds:arr(sx.coreDisciples).filter(d => d && d.alive && d.status === '在宗').slice(0, 10).map(d => d.id)
    },
    enemy:{
      basePower:enemyPower, power:enemyPower, initialPower:enemyPower, troops:enemyTroops, initialTroops:enemyTroops,
      supplies:enemySupplies, morale:clamp(round(target.stability, 20), 95),
      formation:enemyFormationFor(target, side), tactic:enemyTacticFor(target, side), losses:0,
      duelistPower:Math.max(35, round(enemyPower * 0.24 + num(target.talent, 50) * 1.6)), weakness:weaknessOf(target)
    },
    objectives:{ threshold:goal.threshold }
  }, id, s);
  x.seq += 1;
  x.wars[id] = war;
  x.active.push(id);
  x.stats.started += 1;
  if(crossWorld) x.stats.crossWorld += 1;
  const row = relationRow(s, sx, targetId);
  row.status = 'war';
  row.ally = false;
  row.protection = false;
  row.lastActionAt = now;
  row.relation = clamp(round(row.relation, 0) - 18, -100, 100);
  if(arr(target.enemies).indexOf('player') < 0) target.enemies.push('player');
  const playerFaction = sx.world.factions.player;
  if(playerFaction && arr(playerFaction.enemies).indexOf(targetId) < 0) playerFaction.enemies.push(targetId);
  if(sx.world.stats) sx.world.stats.wars = Math.max(0, round(sx.world.stats.wars, 0)) + 1;
  pushWarLog(war, now, sx.profile.name + '以“' + goal.name + '”为目标向' + target.name + '开战，投入 ' + troops + ' 名战修与 ' + transfer + ' 份补给。', 'start');
  pushWarHistory(x, { at:now, warId:id, targetId, targetName:target.name, kind:'start', title:'战鼓初响 · ' + target.name, text:goal.name + '战争开始，双方进入备战阶段。' });
  pushSectHistory(sx, { at:now, kind:'war-start', title:'宣战 · ' + target.name, text:'宗门以“' + goal.name + '”为目标整军出征。', gains:['战争：' + target.name], costs:['物资 -' + transfer] });
  pushWorldHistory(sx, { at:now, kind:'war', title:sx.profile.name + '向' + target.name + '宣战', text:'战云在' + target.name + '边境聚集，周边势力开始重新站队。', ids:['player', targetId] });
  return { ok:true, text:'宗门已向' + target.name + '开战，战争编号 ' + id + '。', id, war:clone(war), warId:id };
}
function warInfo(s, id){
  const x = ensure(s);
  if(!x || !id) return null;
  const war = x.wars[id];
  return war ? clone(war) : null;
}
function listWars(s, filter){
  const x = ensure(s);
  if(!x) return [];
  let rows = Object.keys(x.wars).map(id => x.wars[id]).filter(Boolean);
  if(filter === 'active') rows = rows.filter(war => war.stage === 'prep' || war.stage === 'active');
  else if(filter === 'resolved') rows = rows.filter(war => war.stage === 'resolved');
  else if(filter === 'ended') rows = rows.filter(war => war.stage === 'ended');
  return rows.sort((a, b) => num(b.updatedAt, 0) - num(a.updatedAt, 0)).map(war => clone(war));
}
function recon(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const sx = sectStore(s);
  const war = x && x.wars[id];
  if(!sx || !war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep' && war.stage !== 'active') return { ok:false, msg:'战争已经进入结算阶段' };
  if(war.player.reconLevel >= 3) return { ok:false, msg:'已经摸清对方全部底细' };
  const now = nowMonth(s);
  if(war.player.reconAt >= now) return { ok:false, msg:'本月已经完成过侦察' };
  const level = war.player.reconLevel + 1;
  const cost = { stones:6 + level * 6, supplies:1 + level };
  const paid = paySect(s, sx, cost.stones, cost.supplies);
  if(!paid.ok) return paid;
  war.player.reconLevel = level;
  war.player.reconAt = now;
  const target = targetOf(s, war.targetId);
  const intel = {
    level, powerKnown:level >= 2, exact:level >= 2,
    power:level >= 2 ? war.enemy.power : Math.round(war.enemy.power / 50) * 50,
    supplies:level >= 2 ? war.enemy.supplies : null,
    duelistPower:level >= 3 ? war.enemy.duelistPower : null,
    weakness:war.enemy.weakness,
    formation:level >= 3 ? war.enemy.formation : '',
    tactic:level >= 3 ? war.enemy.tactic : '',
    revealedAt:now
  };
  war.player.intel = intel;
  war.updatedAt = now;
  const text = level === 1 ? '斥候摸清敌军大致兵力：' + intel.power + '，弱点为“' + intel.weakness + '”。'
    : level === 2 ? '细作确认敌军战力 ' + intel.power + '、补给 ' + intel.supplies + '。'
      : '情报阁摸清对方阵型“' + FORMATIONS[war.enemy.formation].name + '”、战术“' + TACTICS[war.enemy.tactic].name + '”，决战底牌也已查明。';
  pushWarLog(war, now, text, 'recon');
  pushWarHistory(x, { at:now, warId:war.id, targetId:war.targetId, targetName:war.targetName, kind:'recon', title:'侦察等级 ' + level, text });
  return { ok:true, level, intel, text, cost };
}
function deployTroops(s, id, troopsOrOpts, assignment){
  s = stateNow(s);
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep' && war.stage !== 'active') return { ok:false, msg:'战争已经进入结算阶段' };
  const opts = troopsOrOpts && typeof troopsOrOpts === 'object' ? troopsOrOpts : {};
  const requested = round(opts.troops == null ? troopsOrOpts : opts.troops, 0);
  const slot = ['main','vanguard','flank','reserve'].indexOf(opts.assignment || assignment) >= 0 ? (opts.assignment || assignment) : 'main';
  if(requested < 0) return { ok:false, msg:'兵力不能为负' };
  const current = ['main','vanguard','flank','reserve'].reduce((sum, key) => sum + num(war.player.deployments[key], 0), 0);
  const next = current - num(war.player.deployments[slot], 0) + requested;
  if(next > war.player.availableTroops) return { ok:false, msg:'可动员兵力不足（最多 ' + war.player.availableTroops + '）' };
  war.player.deployments[slot] = requested;
  war.player.troops = next;
  if(next <= 0) return { ok:false, msg:'至少要留下一支作战队伍' };
  war.updatedAt = nowMonth(s);
  pushWarLog(war, war.updatedAt, '兵力调配：' + ({ main:'中军', vanguard:'先锋', flank:'侧翼', reserve:'预备队' }[slot]) + ' ' + requested + ' 人。', 'deploy');
  return { ok:true, text:'已把 ' + requested + ' 名战修编入' + ({ main:'中军', vanguard:'先锋', flank:'侧翼', reserve:'预备队' }[slot]) + '。', troops:next, deployments:clone(war.player.deployments) };
}
function supply(s, id, amount){
  s = stateNow(s);
  const x = ensure(s);
  const sx = sectStore(s);
  const war = x && x.wars[id];
  if(!sx || !war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep' && war.stage !== 'active') return { ok:false, msg:'战争已经进入结算阶段' };
  const qty = clamp(round(amount == null ? 10 : amount, 10), 1, 500);
  const paid = paySect(s, sx, Math.ceil(qty * 0.35), qty);
  if(!paid.ok) return paid;
  war.player.supplies = Math.min(500, war.player.supplies + qty);
  war.updatedAt = nowMonth(s);
  pushWarLog(war, war.updatedAt, '后方运来 ' + qty + ' 份军粮与阵材，随军补给增至 ' + war.player.supplies + '。', 'supply');
  return { ok:true, text:'军需入库：补给 +' + qty + '。', supplies:war.player.supplies, cost:paid };
}
function setFormation(s, id, formationId){
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep' && war.stage !== 'active') return { ok:false, msg:'战争已经进入结算阶段' };
  const def = FORMATIONS[formationId];
  if(!def) return { ok:false, msg:'没有这种阵法' };
  war.player.formation = formationId;
  war.updatedAt = nowMonth(s);
  pushWarLog(war, war.updatedAt, '中军改布“' + def.name + '”。', 'formation');
  return { ok:true, text:'阵法已改为“' + def.name + '”。', formation:formationId };
}
function setTactic(s, id, tacticId){
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep' && war.stage !== 'active') return { ok:false, msg:'战争已经进入结算阶段' };
  const def = TACTICS[tacticId];
  if(!def) return { ok:false, msg:'没有这种战术' };
  war.player.tactic = tacticId;
  war.updatedAt = nowMonth(s);
  pushWarLog(war, war.updatedAt, '主帅定下“' + def.name + '”方略。', 'tactic');
  return { ok:true, text:'战术已定为“' + def.name + '”。', tactic:tacticId };
}
function planWar(s, id, opts){
  s = stateNow(s);
  opts = opts || {};
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep') return { ok:false, msg:war.stage === 'active' ? '战争已经开始' : '战争已经结束' };
  if(opts.formation && FORMATIONS[opts.formation]) war.player.formation = opts.formation;
  if(opts.tactic && TACTICS[opts.tactic]) war.player.tactic = opts.tactic;
  if(opts.troops != null || opts.assignment){
    const deployed = deployTroops(s, id, opts);
    if(!deployed.ok) return deployed;
  }
  if(war.player.troops <= 0) return { ok:false, msg:'尚未调配出征兵力' };
  const now = nowMonth(s);
  war.stage = 'active';
  war.nextRoundAt = Math.max(war.nextRoundAt, now + 1);
  war.plan = {
    at:now, formation:war.player.formation, tactic:war.player.tactic, troops:war.player.troops,
    supplies:war.player.supplies, reconLevel:war.player.reconLevel, threshold:war.objectives.threshold
  };
  war.updatedAt = now;
  if(x.active.indexOf(id) < 0) x.active.push(id);
  pushWarLog(war, now, '军议定案：' + FORMATIONS[war.player.formation].name + '配' + TACTICS[war.player.tactic].name + '，' + war.player.troops + ' 人进入战区。', 'plan');
  pushWarHistory(x, { at:now, warId:id, targetId:war.targetId, targetName:war.targetName, kind:'plan', title:'军议定案', text:'侦察 ' + war.player.reconLevel + ' 级，补给 ' + war.player.supplies + ' 份，战争进入多回合推演。' });
  return { ok:true, text:'战争方略已定，随时可以推进下一轮。', plan:clone(war.plan), war:warSummary(war) };
}
function interventionBonus(war, roundNo){
  return arr(war.interventions).filter(row => round(row.round, 0) === roundNo).reduce((sum, row) => sum + num(row.bonus, 0), 0);
}
function playerRoundPower(s, war){
  const sx = sectStore(s);
  const stats = sx && window.V10Sect ? window.V10Sect.computeStats(s) : null;
  const p = war.player;
  const activeTroops = Math.max(1, num(p.deployments.main, 0) + num(p.deployments.vanguard, 0) + num(p.deployments.flank, 0));
  const ratio = clamp(activeTroops / Math.max(1, p.initialTroops), 0.18, 1.25);
  const currentBase = stats ? Math.max(40, round(num(stats.power, p.basePower) * 0.62 + num(p.basePower, 100) * 0.38)) : p.basePower;
  let power = currentBase * (0.50 + 0.50 * ratio);
  const form = FORMATIONS[p.formation] || FORMATIONS.balanced;
  const defending = war.side === 'defender' || p.tactic === 'defend';
  power *= 1 + (defending ? num(form.defense, 0) : num(form.attack, 0));
  if(p.tactic === 'flank') power *= p.reconLevel >= 1 ? 1.09 : 0.96;
  else if(p.tactic === 'siege') power *= ['territory','holy_land','unify','extermination'].indexOf(war.goal) >= 0 ? 1.11 : 1.03;
  else if(p.tactic === 'raid') power *= p.reconLevel >= 1 ? 1.08 : 1.02;
  else if(p.tactic === 'attrition') power *= 1.05;
  else if(p.tactic === 'decapitation') power *= p.reconLevel >= 2 ? 1.13 : 0.97;
  else if(p.tactic === 'rescue') power *= war.goal === 'rescue' ? 1.13 : 1.03;
  else if(p.tactic === 'defend') power *= defending ? 1.14 : 1.04;
  const need = Math.max(2, round(activeTroops / 38 + war.round * 0.8));
  power *= p.supplies <= 0 ? 0.60 : p.supplies < need ? 0.82 : 1.04;
  power *= 0.76 + p.morale / 410;
  power *= 1 + clamp(num(stats && stats.bonuses && stats.bonuses.attack, 0) + num(stats && stats.bonuses && stats.bonuses.formation, 0) * 0.5, -0.2, 0.3);
  if(stats) power *= 1 - clamp(num(stats.corruption, 0) / 450 + num(stats.rebellionRisk, 0) / 600, 0, 0.25);
  power *= 1 + p.reconLevel * 0.025;
  power *= 1 + (war.duel && war.duel.done ? (war.duel.win ? 0.13 : -0.07) : 0);
  power *= 1 + interventionBonus(war, war.round + 1);
  if(war.goal === 'demon_tide' && p.tactic === 'defend') power *= 1.08;
  return Math.max(20, Math.round(power));
}
function enemyRoundPower(s, war){
  const e = war.enemy;
  const form = FORMATIONS[e.formation] || FORMATIONS.balanced;
  const defending = war.side !== 'defender';
  let power = e.power * (defending ? 1 + num(form.defense, 0) : 1 + num(form.attack, 0));
  if(e.tactic === 'raid') power *= 1.06;
  else if(e.tactic === 'attrition') power *= 1.04;
  else if(e.tactic === 'frontal') power *= 1.02;
  else if(e.tactic === 'defend') power *= defending ? 1.12 : 1.02;
  else if(e.tactic === 'siege') power *= 1.08;
  const need = Math.max(3, round(e.troops / 70 + war.round));
  power *= e.supplies <= 0 ? 0.60 : e.supplies < need ? 0.82 : 1.03;
  power *= 0.72 + e.morale / 300;
  if(war.player.reconLevel >= 3) power *= 0.95;
  return Math.max(20, Math.round(power));
}
function reduceDeployment(war, loss){
  let left = Math.max(0, round(loss, 0));
  ['main','vanguard','flank','reserve'].forEach(key => {
    if(left <= 0) return;
    const take = Math.min(num(war.player.deployments[key], 0), left);
    war.player.deployments[key] = Math.max(0, num(war.player.deployments[key], 0) - take);
    left -= take;
  });
  war.player.troops = ['main','vanguard','flank','reserve'].reduce((sum, key) => sum + num(war.player.deployments[key], 0), 0);
}
function runRound(s, war, month, autoResolve){
  const x = ensure(s);
  if(!war || war.stage === 'resolved' || war.stage === 'ended') return { ok:false, msg:'战争已经结束', war:war ? clone(war) : null };
  const at = Math.max(1, round(month, nowMonth(s)));
  if(war.stage === 'prep'){
    war.stage = 'active';
    if(x.active.indexOf(war.id) < 0) x.active.push(war.id);
  }
  const roundNo = war.round + 1;
  const pPower = playerRoundPower(s, war);
  const ePower = enemyRoundPower(s, war);
  const roll = 0.88 + unit(seedOf(s), 'round:' + war.id + ':' + roundNo) * 0.24;
  const winRound = pPower * roll >= ePower;
  const ratio = pPower / Math.max(1, ePower);
  const swing = winRound ? clamp(round(12 + ratio * 9), 12, 36) : -clamp(round(12 + (1 / Math.max(0.05, ratio)) * 8), 12, 34);
  const pLoss = Math.min(Math.max(0, war.player.troops - 1), Math.max(0, round(war.player.troops * (winRound ? 0.018 : 0.060) + unit(seedOf(s), 'ploss:' + war.id + ':' + roundNo) * 2)));
  const eLoss = Math.min(Math.max(0, war.enemy.troops - 1), Math.max(0, round(war.enemy.troops * (winRound ? 0.060 : 0.018) + unit(seedOf(s), 'eloss:' + war.id + ':' + roundNo) * 3)));
  const form = FORMATIONS[war.player.formation] || FORMATIONS.balanced;
  const pUse = Math.max(1, round((num(war.player.deployments.main, 0) + num(war.player.deployments.vanguard, 0)) / 85 + (war.player.tactic === 'attrition' ? 0 : 1)) * (1 + num(form.supply, 0)));
  const eUse = Math.max(1, round(war.enemy.troops / 100 + (war.player.tactic === 'raid' || war.player.tactic === 'attrition' ? 2 : 0)));
  war.player.losses += pLoss;
  war.enemy.losses += eLoss;
  reduceDeployment(war, pLoss);
  war.enemy.troops = Math.max(1, war.enemy.troops - eLoss);
  war.player.supplies = Math.max(0, war.player.supplies - pUse);
  war.enemy.supplies = Math.max(0, war.enemy.supplies - eUse);
  war.player.morale = clamp(war.player.morale + (winRound ? 2 : -4), 8, 100);
  war.enemy.morale = clamp(war.enemy.morale + (winRound ? -4 : 2), 5, 100);
  war.enemy.power = Math.max(20, round(war.enemy.power * (winRound ? 0.94 : 0.985)));
  war.playerScore += Math.max(1, round(pPower * (winRound ? 1 : 0.62)));
  war.enemyScore += Math.max(1, round(ePower * (winRound ? 0.62 : 1)));
  war.momentum = clamp(war.momentum + swing, -100, 100);
  war.round = roundNo;
  war.updatedAt = at;
  const target = targetOf(s, war.targetId);
  if(target && target.alive){
    target.power = Math.max(40, round(target.power * (winRound ? 0.985 : 0.995)));
    if(winRound) target.stability = clamp(num(target.stability, 50) - 1, 0, 100);
  }
  const text = winRound
    ? '第 ' + roundNo + ' 轮：' + TACTICS[war.player.tactic].name + '压过敌军，战线前推，敌方折损 ' + eLoss + ' 人。'
    : '第 ' + roundNo + ' 轮：敌军挡住攻势并反扑，我方折损 ' + pLoss + ' 人，士气下降。';
  pushCap(war.fronts, {
    round:roundNo, at, win:winRound, playerPower:pPower, enemyPower:ePower, swing,
    playerLosses:pLoss, enemyLosses:eLoss, playerSupplies:war.player.supplies, enemySupplies:war.enemy.supplies, text
  }, 16);
  pushWarLog(war, at, text, winRound ? 'round-win' : 'round-loss');
  const threshold = war.objectives.threshold;
  const collapse = war.round >= war.maxRounds || Math.abs(war.momentum) >= threshold || war.player.troops <= 1 || war.enemy.power <= 40;
  if(autoResolve && collapse) resolveWar(s, war.id, { auto:true, at, precomputed:true });
  return { ok:true, round:roundNo, win:winRound, swing, playerPower:pPower, enemyPower:ePower, text, resolved:war.stage === 'resolved', war:clone(war) };
}
function simulate(s, id, rounds){
  s = stateNow(s);
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war) return { ok:false, msg:'没有这场战争' };
  if(war.stage === 'resolved' || war.stage === 'ended') return { ok:false, msg:'战争已经结束', war:clone(war), resolved:true };
  if(war.stage === 'prep'){
    war.stage = 'active';
    war.plan = { at:nowMonth(s), formation:war.player.formation, tactic:war.player.tactic, troops:war.player.troops, supplies:war.player.supplies, reconLevel:war.player.reconLevel, threshold:war.objectives.threshold };
    if(x.active.indexOf(id) < 0) x.active.push(id);
  }
  const count = clamp(round(rounds == null ? 1 : rounds, 1), 1, 12);
  const fronts = [];
  for(let i = 0; i < count; i++){
    if(war.stage !== 'active') break;
    const result = runRound(s, war, nowMonth(s) + i, true);
    fronts.push({ round:result.round, win:result.win, swing:result.swing, text:result.text });
  }
  war.nextRoundAt = Math.max(war.nextRoundAt, nowMonth(s) + 1);
  return {
    ok:true, rounds:fronts.length, fronts, war:clone(war), resolved:war.stage === 'resolved',
    win:war.outcome ? !!war.outcome.win : null, text:fronts.length ? fronts[fronts.length - 1].text : '战线暂时没有变化。'
  };
}
function resolveWar(s, id, opts){
  s = stateNow(s);
  opts = opts || {};
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war) return { ok:false, msg:'没有这场战争' };
  if(war.stage === 'resolved' || war.stage === 'ended') return { ok:false, duplicate:true, msg:'这场战争已经结算', war:clone(war) };
  const now = Math.max(1, round(opts.at, nowMonth(s)));
  if(war.stage === 'prep'){
    war.stage = 'active';
    if(x.active.indexOf(id) < 0) x.active.push(id);
  }
  const forced = typeof opts.win === 'boolean' ? opts.win : opts.outcome === 'win' ? true : opts.outcome === 'loss' || opts.outcome === 'lose' ? false : null;
  if(forced == null && war.round === 0) runRound(s, war, now, false);
  const threshold = war.objectives.threshold;
  const margin = war.playerScore - war.enemyScore;
  let win;
  if(forced != null) win = forced;
  else {
    win = war.momentum >= Math.max(1, Math.round(threshold * 0.72)) && margin >= -10;
    if(!win && war.round >= war.maxRounds) win = war.momentum > 0 || (war.momentum === 0 && margin >= 0);
    if(!win && war.enemy.power <= Math.max(35, war.enemy.initialPower * 0.34)) win = true;
    if(!win && war.player.troops <= 1) win = false;
  }
  const sx = sectStore(s);
  const stats = sx && window.V10Sect ? window.V10Sect.computeStats(s) : null;
  const target = targetOf(s, war.targetId);
  const pop = Math.max(0, num(stats && stats.population, 0));
  const popLoss = Math.min(Math.max(0, pop - 2), Math.max(0, round(war.player.losses * 0.22)));
  if(sx && popLoss > 0) window.V10Sect.applyEffects(s, sx, { population:-popLoss }, '战争伤亡');
  if(win){
    if(target){
      target.power = Math.max(40, round(num(target.power, 100) * 0.70));
      target.stability = clamp(num(target.stability, 50) - 8, 0, 100);
      target.warsLost = Math.max(0, round(target.warsLost, 0) + 1);
    }
    const playerFaction = sx && sx.world && sx.world.factions ? sx.world.factions.player : null;
    if(playerFaction) playerFaction.warsWon = Math.max(0, round(playerFaction.warsWon, 0) + 1);
    if(sx){
      addSectResource(sx, 'prestige', 10);
      addSectResource(sx, 'influence', 4);
      sx.legacy.worlds = arr(sx.legacy.worlds);
      if(sx.legacy.worlds.indexOf(war.targetWorldId) < 0) sx.legacy.worlds.push(war.targetWorldId);
      if(war.crossWorld) sx.legacy.worldWins = Math.max(0, round(sx.legacy.worldWins, 0) + 1);
    }
    x.stats.warsWon += 1;
  } else {
    if(target){
      target.power = Math.min(1000000, round(num(target.power, 100) * 1.08));
      target.stability = clamp(num(target.stability, 50) + 3, 0, 100);
      target.warsWon = Math.max(0, round(target.warsWon, 0) + 1);
    }
    if(sx){
      window.V10Sect.applyEffects(s, sx, { prestige:-8, influence:-3, stability:-6, rebellionRisk:5, supplies:-Math.min(20, Math.round(num(sx.resources.supplies, 0) * 0.12)) }, '战败震荡');
    }
    const playerFaction = sx && sx.world && sx.world.factions ? sx.world.factions.player : null;
    if(playerFaction) playerFaction.warsLost = Math.max(0, round(playerFaction.warsLost, 0) + 1);
    x.stats.warsLost += 1;
  }
  war.stage = 'resolved';
  war.resolvedAt = now;
  war.updatedAt = now;
  war.pendingPeace = true;
  war.outcome = {
    winner:win ? 'player' : 'enemy', win, at:now, goal:war.goal, goalName:war.goalName,
    threshold, momentum:war.momentum, playerScore:war.playerScore, enemyScore:war.enemyScore,
    playerLosses:war.player.losses, enemyLosses:war.enemy.losses, popLoss
  };
  x.active = arr(x.active).filter(wid => wid !== id);
  x.lastResult = { id, win, targetId:war.targetId, targetName:war.targetName, goal:war.goal, at:now, peacePending:true };
  const title = win ? '战局已定 · ' + war.targetName + '败退' : '战局失利 · ' + war.targetName + '反扑';
  const text = win ? '敌军阵线被击穿，' + war.targetName + '已无力继续正面对抗，战后处置权落在宗门手中。'
    : '宗门主力被迫后撤，' + war.targetName + '趁势压境；但核心弟子与山门火种仍在，仍有东山再起的机会。';
  pushWarLog(war, now, text, win ? 'resolved-win' : 'resolved-loss');
  pushWarHistory(x, { at:now, warId:id, targetId:war.targetId, targetName:war.targetName, kind:win ? 'victory' : 'defeat', title, text });
  if(sx) pushSectHistory(sx, { at:now, kind:'war-result', title, text, gains:win ? ['战后处置权'] : [], costs:win ? ['弟子折损 ' + popLoss] : ['弟子折损 ' + popLoss, '声望 -8', '稳定 -6'] });
  pushWorldHistory(sx, { at:now, kind:'war', title, text, ids:['player', war.targetId] });
  try {
    if(window.V10Factions && typeof window.V10Factions.bridgeWarResolved === 'function'){
      window.V10Factions.bridgeWarResolved(s, war, win);
    }
  } catch(_){}
  return { ok:true, win, text, war:clone(war), outcome:clone(war.outcome) };
}
function peaceOptions(s, id){
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war || war.stage !== 'resolved' || !war.outcome) return [];
  return (war.outcome.win ? PEACE_WIN : PEACE_LOSS).map(row => Object.assign({}, row, { available:true }));
}
function makePeace(s, id, choice){
  s = stateNow(s);
  const x = ensure(s);
  const sx = sectStore(s);
  const war = x && x.wars[id];
  if(!sx || !war) return { ok:false, msg:'没有这场战争' };
  if(war.stage === 'ended') return { ok:false, duplicate:true, msg:'战后处置已经完成', war:clone(war) };
  if(war.stage !== 'resolved' || !war.outcome) return { ok:false, msg:'战争尚未分出胜负' };
  const win = !!war.outcome.win;
  const alias = { vassal:'puppet', loot:'resources', compensation:'reparations', accept_surrender:'surrender', truce:'surrender', tolerate:'release', endure_retreat:'endure' };
  const pick = alias[choice] || choice;
  const allowed = win ? ['annex','puppet','recruit','resources','reparations','surrender','release'] : ['endure','revenge','exile'];
  if(allowed.indexOf(pick) < 0) return { ok:false, msg:'这场战争的胜负不允许这种处置方式' };
  const now = nowMonth(s);
  const target = targetOf(s, war.targetId);
  const row = relationRow(s, sx, war.targetId);
  const playerFaction = sx.world && sx.world.factions ? sx.world.factions.player : null;
  const bridgeBefore = { stones:Math.max(0, round(num(s.stones, 0))) };
  const gains = [], costs = [];
  if(win){
    if(pick === 'annex'){
      const priorTerritory = target ? Math.max(1, round(target.territory, 1)) : 1;
      const gainTerritory = Math.max(1, round(priorTerritory * 0.65));
      const loot = target ? Math.min(num(target.wealth, 0), Math.max(24, round(num(target.wealth, 180) * 0.18))) : 24;
      if(target){
        target.alive = false;
        target.fallenAt = now;
        target.power = 0;
        target.territory = 0;
        target.wealth = Math.max(0, round(target.wealth - loot));
        target.overlordId = '';
        target.vassalIds = [];
      }
      sx.legacy.territory = Math.max(0, round(sx.legacy.territory, 0) + gainTerritory);
      if(playerFaction){
        playerFaction.territory = clamp(num(playerFaction.territory, 1) + gainTerritory, 0, 200);
        playerFaction.vassalIds = arr(playerFaction.vassalIds).filter(tid => tid !== war.targetId);
        playerFaction.power = Math.min(1000000, round(num(playerFaction.power, 200) * 1.12));
      }
      s.stones = Math.round(num(s.stones, 0) + loot);
      addSectResource(sx, 'prestige', 18);
      addSectResource(sx, 'influence', 8);
      x.stats.conquered += 1;
      if(sx.world && sx.world.stats) sx.world.stats.extinctions = Math.max(0, round(sx.world.stats.extinctions, 0)) + 1;
      row.status = 'fallen'; row.ally = false; row.protection = false; row.truceUntil = 0; row.relation = -100;
      gains.push('吞并 ' + war.targetName, '领地 +' + gainTerritory, '灵石 +' + loot, '声望 +18');
      pushWarLog(war, now, war.targetName + '山门被接管，旗号从诸天版图消失。', 'peace');
    } else if(pick === 'puppet'){
      if(!target || !target.alive) return { ok:false, msg:'目标已经覆灭，无法扶持傀儡' };
      const tribute = Math.max(4, round(num(target.power, 100) / 70));
      target.overlordId = 'player';
      target.power = Math.max(35, round(num(target.power, 100) * 0.62));
      target.stability = clamp(num(target.stability, 50) - 8, 0, 100);
      if(playerFaction && arr(playerFaction.vassalIds).indexOf(war.targetId) < 0) playerFaction.vassalIds.push(war.targetId);
      row.status = 'vassal'; row.ally = false; row.protection = false; row.tribute = tribute; row.truceUntil = 0; row.relation = clamp(round(row.relation, 0) + 18, -100, 100);
      addSectResource(sx, 'influence', 9); addSectResource(sx, 'prestige', 8);
      gains.push('附庸：' + war.targetName, '月贡 +' + tribute, '影响力 +9');
      pushWarLog(war, now, war.targetName + '接受傀儡宗主权，每月纳贡 ' + tribute + ' 灵石。', 'peace');
    } else if(pick === 'recruit'){
      const popGain = Math.max(10, round((target ? num(target.population, 300) : 300) * 0.08));
      if(target){
        target.power = Math.max(30, round(num(target.power, 100) * 0.86));
        target.population = Math.max(20, round(num(target.population, 300) - popGain));
        target.stability = clamp(num(target.stability, 50) - 4, 0, 100);
      }
      const outcome = window.V10Sect.applyEffects(s, sx, { population:popGain, coreCandidate:1, loyalty:2 }, '战后收编');
      gains.push.apply(gains, outcome.gains);
      row.relation = clamp(round(row.relation, 0) + 4, -100, 100);
      pushWarLog(war, now, popGain + ' 名降卒编入外门，一名降将进入核心候选名册。', 'peace');
    } else if(pick === 'resources'){
      const loot = target ? Math.min(num(target.wealth, 0), Math.max(28, round(num(target.wealth, 180) * 0.24))) : 28;
      if(target){ target.wealth = Math.max(0, round(target.wealth - loot)); target.power = Math.max(30, round(num(target.power, 100) * 0.85)); }
      s.stones = Math.round(num(s.stones, 0) + loot);
      addSectResource(sx, 'supplies', Math.round(loot * 0.18));
      addSectResource(sx, 'herbs', Math.round(loot * 0.08));
      addSectResource(sx, 'ore', Math.round(loot * 0.10));
      addSectResource(sx, 'pills', Math.round(loot * 0.04));
      gains.push('灵石 +' + loot, '物资与灵材入库');
      pushWarLog(war, now, '宗门从' + war.targetName + '库房搬回 ' + loot + ' 灵石与一批军需。', 'peace');
    } else if(pick === 'reparations'){
      const immediate = target ? Math.min(num(target.wealth, 0), Math.max(24, round(num(target.wealth, 180) * 0.14))) : 24;
      if(target){ target.wealth = Math.max(0, round(target.wealth - immediate)); target.power = Math.max(30, round(num(target.power, 100) * 0.90)); }
      s.stones = Math.round(num(s.stones, 0) + immediate);
      const monthly = Math.max(3, round((target ? num(target.wealth, 120) : 120) / 180));
      pushCap(x.treaties, { id:'tr_' + (x.seq + 1), targetId:war.targetId, targetName:war.targetName, monthly, monthsLeft:12, nextAt:now + 1, active:true, warId:war.id }, MAX_TREATIES);
      x.seq += 1;
      row.status = 'truce'; row.truceUntil = now + 12; row.ally = false; row.relation = clamp(round(row.relation, 0) + 8, -100, 100);
      gains.push('赔款 +' + immediate, '未来 12 月月赔 +' + monthly);
      pushWarLog(war, now, war.targetName + '签下赔款契：先付 ' + immediate + ' 灵石，此后每月再付 ' + monthly + '。', 'peace');
    } else if(pick === 'surrender'){
      if(target){
        target.power = Math.max(30, round(num(target.power, 100) * 0.72));
        target.stability = clamp(num(target.stability, 50) - 8, 0, 100);
        target.wealth = Math.max(0, round(num(target.wealth, 180) * 0.72));
        target.enemies = arr(target.enemies).filter(tid => tid !== 'player');
      }
      row.status = 'truce'; row.ally = false; row.protection = false; row.truceUntil = now + 36; row.relation = clamp(round(row.relation, 0) + 18, -100, 100);
      addSectResource(sx, 'influence', 7); addSectResource(sx, 'prestige', 5);
      gains.push(war.targetName + '接受投降', '停战 36 月', '影响力 +7');
      pushWarLog(war, now, war.targetName + '递上降书，双方约定停战三十六个月。', 'peace');
    } else if(pick === 'release'){
      if(target){
        target.power = Math.max(30, round(num(target.power, 100) * 0.82));
        target.stability = clamp(num(target.stability, 50) + 2, 0, 100);
        target.ambition = clamp(num(target.ambition, 50) + 8, 0, 100);
        target.enemies = arr(target.enemies).filter(tid => tid !== 'player');
      }
      row.status = 'neutral'; row.ally = false; row.protection = false; row.grudge = Math.max(0, round(row.grudge, 0) + 1);
      row.relation = clamp(round(row.relation, 0) + 6, -100, 100);
      addSectResource(sx, 'reputation', 4); addSectResource(sx, 'prestige', 2);
      gains.push('放回 ' + war.targetName, '名望 +4', '对方记下旧怨');
      pushWarLog(war, now, '宗门没有赶尽杀绝，放' + war.targetName + '归山；对方表面称谢，心里却记下今日之败。', 'peace');
    }
    if(war.crossWorld){
      sx.legacy.worlds = arr(sx.legacy.worlds);
      if(sx.legacy.worlds.indexOf(war.targetWorldId) < 0) sx.legacy.worlds.push(war.targetWorldId);
      if(pick === 'annex' || pick === 'puppet'){
        sx.legacy.worldsControlled = arr(sx.legacy.worldsControlled);
        if(sx.legacy.worldsControlled.indexOf(war.targetWorldId) < 0) sx.legacy.worldsControlled.push(war.targetWorldId);
      }
    }
  } else {
    if(pick === 'endure'){
      window.V10Sect.applyEffects(s, sx, { stability:4, loyalty:2, defense:8, supplies:5 }, '战败隐忍');
      sx.recovery = { status:'active', mode:'endure', targetId:war.targetId, safeUntil:now + 12, startedAt:now };
      gains.push('稳定 +4', '防御 +8（12 月）', '恢复缓冲 12 月');
      pushWarLog(war, now, '宗门收拢残部、修补防线，决定先活下来再谈雪耻。', 'peace');
    } else if(pick === 'revenge'){
      window.V10Sect.applyEffects(s, sx, { attack:0.09, stability:-2, rebellionRisk:-4 }, '复仇誓约');
      sx.flags.revengeTarget = war.targetId;
      sx.flags.revengeAt = now;
      sx.recovery = { status:'active', mode:'revenge', targetId:war.targetId, safeUntil:now + 6, startedAt:now };
      row.status = 'hostile'; row.relation = clamp(round(row.relation, 0) - 25, -100, 100); row.grudge = Math.max(0, round(row.grudge, 0) + 2);
      gains.push('战意 +9%（18 月）', '复仇目标：' + war.targetName);
      pushWarLog(war, now, '宗门把败绩刻进祖师碑，立誓向' + war.targetName + '讨回这笔血债。', 'peace');
    } else if(pick === 'exile'){
      sx.rank = Math.max(0, round(sx.rank, 0) - 1);
      window.V10Sect.applyEffects(s, sx, { condition:-18, supplies:12, stability:2 }, '流亡重建');
      s.stones = Math.round(num(s.stones, 0) + 18);
      sx.legacy.territory = Math.max(0, round(sx.legacy.territory, 0) - 1);
      sx.recovery = { status:'active', mode:'exile', targetId:war.targetId, safeUntil:now + 18, startedAt:now };
      gains.push('带走核心火种', '灵石 +18', '恢复缓冲 18 月');
      costs.push('宗门品阶 -1', '建筑完好度 -18', '领地 -1');
      pushWarLog(war, now, '核心弟子带着祖师牌位撤离旧山门，在别处重建道统；只要人还在，宗门就没有灭。', 'peace');
    }
    row.status = pick === 'revenge' ? 'hostile' : 'truce';
    if(pick !== 'revenge'){ row.truceUntil = now + (pick === 'exile' ? 24 : 12); row.relation = clamp(round(row.relation, 0) - 12, -100, 100); }
    row.ally = false; row.protection = false;
  }
  war.stage = 'ended';
  war.endedAt = now;
  war.updatedAt = now;
  war.pendingPeace = false;
  war.peace = { choice:pick, at:now, gains:gains.slice(), costs:costs.slice() };
  x.stats.peace += 1;
  x.active = arr(x.active).filter(wid => wid !== id);
  x.lastResult = { id:war.id, win, targetId:war.targetId, targetName:war.targetName, goal:war.goal, at:now, peace:pick };
  recountWorld(sx.world);
  const label = (win ? PEACE_WIN : PEACE_LOSS).find(row => row.id === pick);
  const text = label ? label.name + '完成：' + war.targetName + '的战事正式落幕。' : '战后处置完成。';
  pushWarHistory(x, { at:now, warId:id, targetId:war.targetId, targetName:war.targetName, kind:'peace', title:'战后处置 · ' + (label ? label.name : pick), text, gains:gains.slice(), costs:costs.slice() });
  pushSectHistory(sx, { at:now, kind:'peace', title:'战后处置 · ' + war.targetName, text, gains:gains.slice(), costs:costs.slice() });
  pushWorldHistory(sx, { at:now, kind:'peace', title:war.targetName + '战事落幕', text, ids:['player', war.targetId] });
  try {
    if(window.V10Factions && typeof window.V10Factions.bridgeWarPeace === 'function'){
      window.V10Factions.bridgeWarPeace(s, war, pick, win, bridgeBefore);
    }
  } catch(_){}
  return { ok:true, choice:pick, text, gains, costs, war:clone(war) };
}
function rebuildAfterDefeat(s, id, mode){
  s = stateNow(s);
  const x = ensure(s);
  const war = x && x.wars[id];
  if(!war) return { ok:false, msg:'没有这场战争' };
  if(!war.outcome || war.outcome.win) return { ok:false, msg:'只有战败宗门才需要重建' };
  const pick = mode === 'revenge' || mode === 'exile' ? mode : 'endure';
  if(war.stage === 'resolved'){
    const result = makePeace(s, id, pick);
    if(result.ok){
      war.rebuild = { mode:pick, at:nowMonth(s) };
      result.rebuild = clone(war.rebuild);
    }
    return result;
  }
  if(war.stage !== 'ended') return { ok:false, msg:'战争尚未结束' };
  if(war.rebuild) return { ok:false, duplicate:true, msg:'已经执行过败后重建', rebuild:clone(war.rebuild) };
  const sx = sectStore(s);
  const now = nowMonth(s);
  if(pick === 'endure'){
    window.V10Sect.applyEffects(s, sx, { stability:3, loyalty:2, defense:6 }, '战后重整');
    sx.recovery = { status:'active', mode:'endure', targetId:war.targetId, safeUntil:now + 12, startedAt:now };
  } else if(pick === 'revenge'){
    window.V10Sect.applyEffects(s, sx, { attack:0.06, stability:-1 }, '旧仇未忘');
    sx.flags.revengeTarget = war.targetId;
    sx.recovery = { status:'active', mode:'revenge', targetId:war.targetId, safeUntil:now + 6, startedAt:now };
  } else {
    window.V10Sect.applyEffects(s, sx, { condition:-8, supplies:8, stability:1 }, '流亡余部');
    s.stones = Math.round(num(s.stones, 0) + 8);
    sx.recovery = { status:'active', mode:'exile', targetId:war.targetId, safeUntil:now + 18, startedAt:now };
  }
  war.rebuild = { mode:pick, at:now };
  war.updatedAt = now;
  pushWarHistory(x, { at:now, warId:war.id, targetId:war.targetId, targetName:war.targetName, kind:'rebuild', title:'败后重整 · ' + pick, text:'宗门从战败中选择了' + pick + '路线，恢复期开始。' });
  return { ok:true, text:'已执行败后重建路线：' + pick + '。', rebuild:clone(war.rebuild), recovery:clone(sx.recovery) };
}
function intervene(s, id, action, payload){
  s = stateNow(s);
  payload = payload || {};
  const x = ensure(s);
  const sx = sectStore(s);
  const war = x && x.wars[id];
  if(!sx || !war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep' && war.stage !== 'active') return { ok:false, msg:'战争已经进入结算阶段' };
  if(action === 'duel') return resolveDuel(s, id, payload);
  const act = String(action || '').toLowerCase();
  const def = INTERVENTIONS[act];
  if(!def) return { ok:false, msg:'没有这种参战方式' };
  const roundNo = war.round + 1;
  if(arr(war.interventions).some(row => round(row.round, 0) === roundNo)) return { ok:false, msg:'本轮已经亲自出手过一次' };
  const paid = paySect(s, sx, def.stones, def.supplies);
  if(!paid.ok) return paid;
  let bonus = 0.05;
  if(act === 'ambush') bonus = war.player.reconLevel >= 1 ? 0.09 : 0.025;
  else if(act === 'charge') bonus = 0.10;
  else if(act === 'defend') bonus = 0.11;
  else if(act === 'sabotage'){
    bonus = 0.05;
    war.enemy.power = Math.max(20, round(war.enemy.power * 0.94));
    war.enemy.supplies = Math.max(0, war.enemy.supplies - 4);
    war.enemy.morale = clamp(war.enemy.morale - 5, 0, 100);
  } else if(act === 'reinforce'){
    bonus = 0.04;
    const current = war.player.troops;
    const add = Math.min(Math.max(0, war.player.availableTroops - current), Math.max(5, round(war.player.initialTroops * 0.15)));
    if(add > 0){
      war.player.troops += add;
      war.player.deployments.main = num(war.player.deployments.main, 0) + add;
    }
  } else if(act === 'rescue'){
    bonus = war.goal === 'rescue' ? 0.12 : 0.04;
    war.enemy.morale = clamp(war.enemy.morale - 3, 0, 100);
  }
  const row = { round:roundNo, action:act, name:def.name, bonus, at:nowMonth(s) };
  war.interventions.push(row);
  trimEnd(war.interventions, 32);
  war.updatedAt = nowMonth(s);
  pushWarLog(war, war.updatedAt, '你亲自' + def.name + '，下一轮战力获得 ' + Math.round(bonus * 100) + '% 加成。', 'intervene');
  return { ok:true, text:def.name + '已生效，本轮战力 +' + Math.round(bonus * 100) + '%。', bonus, round:roundNo, cost:paid };
}
function resolveDuel(s, id, opts){
  s = stateNow(s);
  opts = opts || {};
  const x = ensure(s);
  const sx = sectStore(s);
  const war = x && x.wars[id];
  if(!sx || !war) return { ok:false, msg:'没有这场战争' };
  if(war.stage !== 'prep' && war.stage !== 'active') return { ok:false, msg:'战争已经进入结算阶段' };
  if(war.duel && war.duel.done) return { ok:false, msg:'双方关键人物已经决战过', duel:clone(war.duel) };
  const cores = arr(sx.coreDisciples).filter(d => d && d.alive && d.status === '在宗');
  const core = cores.find(d => d.id === opts.coreId) || cores.slice().sort((a, b) => (b.realm * 30 + b.potential * 0.5 + b.loyalty * 0.1) - (a.realm * 30 + a.potential * 0.5 + a.loyalty * 0.1))[0] || null;
  const stats = window.V10Sect.computeStats(s) || { power:100 };
  const playerScore = core ? round(num(core.realm, 0) * 32 + num(core.potential, 0) * 0.55 + num(core.loyalty, 0) * 0.12) : Math.max(20, round(num(stats.power, 100) * 0.12));
  const enemyScore = Math.max(20, round(war.enemy.duelistPower * (1 - war.player.reconLevel * 0.04)));
  let best = null, win = null;
  try {
    if(window.V8Combat && typeof V8Combat.simulate === 'function'){
      const sim = V8Combat.simulate(s, {
        bossHp:Math.max(80, enemyScore * 5 + 80),
        bossAtk:Math.max(10, round(enemyScore * 0.22 + 12)),
        bossDef:Math.max(4, round(enemyScore * 0.10 + 6))
      });
      const rows = Array.isArray(sim) ? sim : [];
      if(rows.length){
        best = rows.slice().sort((a, b) => num(b.score, 0) - num(a.score, 0))[0];
        win = !!best.win;
      }
    }
  } catch(_){ best = null; }
  if(win == null){
    const roll = 0.84 + unit(seedOf(s), 'duel:' + war.id + ':' + nowMonth(s)) * 0.32;
    win = playerScore * roll >= enemyScore;
  }
  let settle = null;
  try {
    if(window.V8Combat && typeof V8Combat.settle === 'function'){
      settle = V8Combat.settle(s, {
        id:'v10war_duel_' + war.id, win, name:(core ? core.name : '宗门主帅') + ' 对 敌方首席',
        source:'v10_sect_war_duel', target:{ worldId:war.targetWorldId }
      }, { id:'v10war_duel_' + war.id });
    }
  } catch(_){ settle = null; }
  const now = nowMonth(s);
  war.duel = {
    done:true, win, at:now, coreId:core ? core.id : '', coreName:core ? core.name : '宗门主帅',
    playerScore, enemyScore, simulation:best ? clone(best) : null, settle:settle ? { ok:!!settle.ok, id:settle.id || '' } : null
  };
  if(core){
    if(win){
      core.growth = clamp(num(core.growth, 0) + 16, 0, 100);
      core.contribution = Math.max(0, round(core.contribution, 0) + 14);
      core.loyalty = clamp(num(core.loyalty, 50) + 3, 0, 100);
    } else {
      core.status = '养伤';
      core.loyalty = clamp(num(core.loyalty, 50) - 2, 0, 100);
    }
  }
  war.enemy.duelistPower = Math.max(15, round(war.enemy.duelistPower * (win ? 0.58 : 1.04)));
  war.enemy.power = Math.max(20, round(war.enemy.power * (win ? 0.86 : 1.04)));
  war.momentum = clamp(war.momentum + (win ? 16 : -11), -100, 100);
  war.updatedAt = now;
  const text = win ? (core ? core.name : '宗门主帅') + '在阵前击败敌方首席，敌阵士气骤降。' : (core ? core.name : '宗门主帅') + '不敌敌方首席，被护送回营养伤。';
  pushWarLog(war, now, text, win ? 'duel-win' : 'duel-loss');
  pushWarHistory(x, { at:now, warId:id, targetId:war.targetId, targetName:war.targetName, kind:'duel', title:'长老决战 · ' + (win ? '胜' : '败'), text });
  return { ok:true, win, text, duel:clone(war.duel), war:warSummary(war) };
}
function startCrossWorldWar(s, opts){
  s = stateNow(s);
  opts = opts || {};
  const sx = sectStore(s);
  const x = ensure(s);
  if(!sx || !sx.created) return { ok:false, msg:'需先建立宗门' };
  if(round(sx.rank, 0) < 7 && !sx.legacy.upperRealm && !sx.flags.crossWorld) return { ok:false, msg:'需达到二品宗门、举宗飞升或取得跨界坐标，才能发动跨世界战争' };
  const playerWorld = sx.world && sx.world.factions && sx.world.factions.player ? sx.world.factions.player.worldId : 'qingming';
  let target = opts.targetId ? targetOf(s, opts.targetId) : null;
  if(target && (!target.alive || target.worldId === playerWorld)) target = null;
  if(!target){
    target = Object.keys(sx.world.factions).map(id => sx.world.factions[id]).filter(f => f && f.alive && f.id !== 'player' && f.worldId !== playerWorld && (!opts.worldId || f.worldId === opts.worldId)).sort((a, b) => a.power - b.power)[0] || null;
  }
  if(!target) return { ok:false, msg:'没有找到可远征的异界势力' };
  return startWar(s, Object.assign({}, opts, { targetId:target.id, goal:'cross_world', crossWorld:true, worldId:target.worldId }));
}
function tick(s, now){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return 0;
  const target = Math.max(1, round(now, nowMonth(s)));
  if(x.lastTick >= target) return 0;
  const from = x.lastTick + 1;
  const to = Math.min(target, from + 239);
  let changed = 0;
  for(let month = from; month <= to; month++){
    arr(x.treaties).forEach(row => {
      if(!row || !row.active || num(row.nextAt, 0) > month) return;
      const f = targetOf(s, row.targetId);
      if(!f || !f.alive || num(f.wealth, 0) <= 0){ row.active = false; return; }
      const pay = Math.min(num(f.wealth, 0), row.monthly);
      f.wealth = Math.max(0, round(f.wealth - pay));
      s.stones = Math.round(num(s.stones, 0) + pay);
      row.monthsLeft = Math.max(0, row.monthsLeft - 1);
      row.nextAt = month + 1;
      if(row.monthsLeft <= 0) row.active = false;
      pushWarHistory(x, { at:month, targetId:row.targetId, targetName:row.targetName, kind:'treaty', title:'赔款到账', text:row.targetName + '按约送来 ' + pay + ' 灵石，剩余 ' + row.monthsLeft + ' 月。' });
      changed++;
    });
    const ids = arr(x.active).slice();
    ids.forEach(id => {
      const war = x.wars[id];
      if(!war || war.stage === 'resolved' || war.stage === 'ended') return;
      if(war.stage === 'prep' && month >= war.startedAt + 3){
        war.stage = 'active';
        war.nextRoundAt = month;
        war.plan = { at:month, formation:war.player.formation, tactic:war.player.tactic, troops:war.player.troops, supplies:war.player.supplies, reconLevel:war.player.reconLevel, threshold:war.objectives.threshold };
        pushWarLog(war, month, '备战期限已到，双方军队进入战区，战争自动推进。', 'auto-plan');
        changed++;
      }
      if(war.stage === 'active' && num(war.nextRoundAt, 0) <= month){
        runRound(s, war, month, true);
        war.nextRoundAt = month + 1;
        changed++;
      }
    });
    x.lastTick = month;
    changed++;
  }
  x.active = Object.keys(x.wars).filter(id => x.wars[id] && (x.wars[id].stage === 'prep' || x.wars[id].stage === 'active'));
  return changed;
}
function visible(s){
  s = stateNow(s);
  const x = sectStore(s);
  return !!(x && x.created);
}

function ensureStyles(){
  try {
    if(typeof document === 'undefined' || document.getElementById('v10WarStyles')) return;
    const style = document.createElement('style');
    style.id = 'v10WarStyles';
    style.textContent = '.v10w-panel{color:#1d2433;font-size:14px;line-height:1.55}.v10w-hero{padding:14px;border:1px solid #d9deea;border-radius:14px;background:#f7f9ff;margin-bottom:10px}.v10w-hero b{font-size:18px}.v10w-meta{color:#657089;font-size:12px}.v10w-card{border:1px solid #dfe4ef;border-radius:14px;padding:12px;margin:10px 0;background:#fff}.v10w-card h3{margin:0 0 8px;font-size:15px}.v10w-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.v10w-box{padding:8px;border-radius:10px;background:#f4f6fb}.v10w-box b{display:block;font-size:16px}.v10w-row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #edf0f6}.v10w-row:last-child{border-bottom:0}.v10w-row span{color:#657089;text-align:right}.v10w-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.v10w-btn{border:1px solid #ccd4e5;border-radius:9px;padding:6px 9px;background:#fff;color:#24304a;cursor:pointer}.v10w-btn.primary{background:#3659b8;border-color:#3659b8;color:#fff}.v10w-btn.danger{border-color:#d59a9a;color:#9e2d2d}.v10w-btn:disabled{opacity:.45;cursor:not-allowed}.v10w-bar{height:9px;border-radius:9px;background:#e7ebf3;overflow:hidden;margin:6px 0}.v10w-bar i{display:block;height:100%;background:linear-gradient(90deg,#d95c5c,#e7b24c,#4e8bd7);border-radius:9px}.v10w-field{width:100%;box-sizing:border-box;border:1px solid #ccd4e5;border-radius:9px;padding:7px;background:#fff;margin:3px 0 8px}.v10w-field-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.v10w-log{padding:6px 0;border-bottom:1px dashed #e4e8f1;color:#4b5670}.v10w-log:last-child{border-bottom:0}';
    document.head.appendChild(style);
  } catch(_){}
}
function statBox(label, value){ return '<div class="v10w-box"><span class="v10w-meta">' + esc(label) + '</span><b>' + esc(value) + '</b></div>'; }
function optionList(map, selected){
  return Object.keys(map).map(id => '<option value="' + esc(id) + '"' + (id === selected ? ' selected' : '') + '>' + esc(map[id].name) + '</option>').join('');
}
function warCard(s, war){
  const sx = sectStore(s);
  const target = targetOf(s, war.targetId);
  const stageName = { prep:'备战', active:'交战中', resolved:'等待处置', ended:'已落幕' }[war.stage] || war.stage;
  const targetInfo = war.player.reconLevel >= 2 ? '战力 ' + war.enemy.power + ' · 补给 ' + war.enemy.supplies : '战力约 ' + (Math.round(war.enemy.power / 50) * 50) + ' · 详情未明';
  const fronts = war.fronts.slice(-5).map(row => '<div class="v10w-log">第 ' + row.round + ' 轮 · ' + (row.win ? '胜' : '败') + ' · ' + esc(row.text) + '</div>').join('');
  let controls = '';
  if(war.stage === 'prep' || war.stage === 'active'){
    controls = '<div class="v10w-actions">' +
      '<button type="button" class="v10w-btn" data-v10war="recon" data-id="' + esc(war.id) + '">侦察 Lv.' + (war.player.reconLevel + 1) + '</button>' +
      '<button type="button" class="v10w-btn" data-v10war="supply" data-id="' + esc(war.id) + '" data-amount="10">补给 +10</button>' +
      '<button type="button" class="v10w-btn" data-v10war="deploy" data-id="' + esc(war.id) + '" data-assignment="vanguard" data-troops="' + Math.max(5, Math.round(war.player.troops * 0.18)) + '">补先锋</button>' +
      '<button type="button" class="v10w-btn" data-v10war="deploy" data-id="' + esc(war.id) + '" data-assignment="reserve" data-troops="' + Math.max(5, Math.round(war.player.troops * 0.12)) + '">留预备</button>' +
      '</div><div class="v10w-actions">' +
      Object.keys(FORMATIONS).slice(0, 5).map(id => '<button type="button" class="v10w-btn' + (war.player.formation === id ? ' primary' : '') + '" data-v10war="formation" data-id="' + esc(war.id) + '" data-value="' + id + '">' + esc(FORMATIONS[id].name) + '</button>').join('') +
      '</div><div class="v10w-actions">' +
      ['frontal','flank','siege','raid','attrition','decapitation','rescue','defend'].map(id => '<button type="button" class="v10w-btn' + (war.player.tactic === id ? ' primary' : '') + '" data-v10war="tactic" data-id="' + esc(war.id) + '" data-value="' + id + '">' + esc(TACTICS[id].name) + '</button>').join('') +
      '</div><div class="v10w-actions">' +
      (war.stage === 'prep' ? '<button type="button" class="v10w-btn primary" data-v10war="plan" data-id="' + esc(war.id) + '">军议定案</button>' : '') +
      '<button type="button" class="v10w-btn primary" data-v10war="simulate" data-id="' + esc(war.id) + '">推进一轮</button>' +
      '<button type="button" class="v10w-btn danger" data-v10war="resolve" data-id="' + esc(war.id) + '">立即决战</button>' +
      '<button type="button" class="v10w-btn" data-v10war="duel" data-id="' + esc(war.id) + '">长老决战</button>' +
      '</div><div class="v10w-actions">' +
      Object.keys(INTERVENTIONS).map(id => '<button type="button" class="v10w-btn" data-v10war="intervene" data-id="' + esc(war.id) + '" data-action="' + id + '">' + esc(INTERVENTIONS[id].name) + '</button>').join('') +
      '</div>';
  }
  if(war.stage === 'resolved'){
    controls = '<div class="v10w-actions">' + peaceOptions(s, war.id).map(row => '<button type="button" class="v10w-btn primary" data-v10war="peace" data-id="' + esc(war.id) + '" data-choice="' + row.id + '">' + esc(row.name) + '</button>').join('') + '</div>';
  }
  if(war.stage === 'ended' && war.outcome && !war.outcome.win && !war.rebuild){
    controls = '<div class="v10w-actions"><button type="button" class="v10w-btn" data-v10war="rebuild" data-id="' + esc(war.id) + '" data-mode="endure">继续休养</button><button type="button" class="v10w-btn" data-v10war="rebuild" data-id="' + esc(war.id) + '" data-mode="revenge">筹备复仇</button><button type="button" class="v10w-btn" data-v10war="rebuild" data-id="' + esc(war.id) + '" data-mode="exile">安排流亡</button></div>';
  }
  const pct = clamp(Math.round((war.momentum + 100) / 2), 0, 100);
  const peace = war.peace ? '<div class="v10w-meta">战后处置：' + esc(war.peace.choice) + ' · 第 ' + war.peace.at + ' 月</div>' : '';
  return '<div class="v10w-card"><div class="v10w-row"><b>' + esc(war.targetName) + ' · ' + esc(war.goalName) + '</b><span>' + stageName + ' · ' + (war.side === 'defender' ? '守方' : '攻方') + (war.crossWorld ? ' · 跨世界' : '') + '</span></div>' +
    '<div class="v10w-grid">' + statBox('我方兵力', war.player.troops + ' / ' + war.player.availableTroops) + statBox('随军补给', war.player.supplies) + statBox('我方士气', war.player.morale) + statBox('敌军情报', targetInfo) + '</div>' +
    '<div class="v10w-meta">阵势：' + esc(FORMATIONS[war.player.formation].name) + ' · 战术：' + esc(TACTICS[war.player.tactic].name) + ' · 轮次 ' + war.round + ' / ' + war.maxRounds + ' · 目标阈值 ' + war.objectives.threshold + '</div>' +
    '<div class="v10w-bar"><i style="width:' + pct + '%"></i></div><div class="v10w-meta">战局倾向：' + war.momentum + '（越靠右越有利） · 侦察 ' + war.player.reconLevel + ' / 3 · 决战 ' + (war.duel && war.duel.done ? (war.duel.win ? '胜' : '败') : '未进行') + '</div>' +
    peace + (fronts ? '<div style="margin-top:8px">' + fronts + '</div>' : '') + controls + '</div>';
}
function panelHtml(s){
  s = stateNow(s);
  const x = ensure(s);
  const sx = sectStore(s);
  if(!x || !sx || !sx.created) return '<section class="v10w-panel" id="v10WarPanel" data-v10panel="war"><div class="v10w-card">先在山门中建立自己的宗门，才能发动宗门战争。</div></section>';
  const wars = Object.keys(x.wars).map(id => x.wars[id]).filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt);
  if(!x.ui.selected || !x.wars[x.ui.selected]) x.ui.selected = wars[0] ? wars[0].id : '';
  const selected = x.wars[x.ui.selected] || null;
  const stats = window.V10Sect.computeStats(s) || { power:0, population:0, coreCount:0 };
  const targets = Object.keys(sx.world.factions).map(id => sx.world.factions[id]).filter(f => f && f.alive && f.id !== 'player').sort((a, b) => a.power - b.power).slice(0, 28);
  const targetOptions = targets.map(f => '<option value="' + esc(f.id) + '">' + esc(f.name) + ' · ' + esc(f.typeName) + ' · 战力 ' + f.power + '</option>').join('');
  const active = wars.filter(war => war.stage === 'prep' || war.stage === 'active' || war.stage === 'resolved');
  const recent = wars.slice(0, 12).map(war => '<div class="v10w-row"><b>' + esc(war.targetName) + ' · ' + esc(war.goalName) + '</b><span>' + ({ prep:'备战', active:'交战', resolved:'待处置', ended:'已落幕' }[war.stage] || war.stage) + ' · 第 ' + war.updatedAt + ' 月</span></div>').join('');
  const log = selected ? selected.log.slice(-10).reverse().map(row => '<div class="v10w-log">第 ' + row.at + ' 月 · ' + esc(row.text) + '</div>').join('') : '';
  return '<section class="v10w-panel" id="v10WarPanel" data-v10panel="war">' +
    '<div class="v10w-hero"><b>宗门战争 · 山河战局</b><div class="v10w-meta">宗门战力 ' + stats.power + ' · 可动员约 ' + defaultAvailableTroops(stats) + ' 人 · 宗门物资 ' + sx.resources.supplies + ' · 灵石 ' + Math.round(num(s.stones, 0)) + '</div><div class="v10w-meta">从侦察到决战，再到吞并、傀儡、赔偿与败后重建，每一步都会改变诸天格局。</div></div>' +
    '<div class="v10w-card"><h3>发起新战争</h3><div class="v10w-field-row"><div><label class="v10w-meta">目标势力</label><select class="v10w-field" data-v10w-field="target">' + targetOptions + '</select></div><div><label class="v10w-meta">战争目标</label><select class="v10w-field" data-v10w-field="goal">' + optionList(GOALS, 'territory') + '</select></div></div>' +
    '<div class="v10w-field-row"><div><label class="v10w-meta">我方身份</label><select class="v10w-field" data-v10w-field="side"><option value="attacker">主动出征</option><option value="defender">迎击来犯</option></select></div><div><label class="v10w-meta">投入补给</label><input class="v10w-field" data-v10w-field="supplies" type="number" min="0" max="500" value="10"></div></div>' +
    '<label class="v10w-meta">出征兵力（留空自动抽调）</label><input class="v10w-field" data-v10w-field="troops" type="number" min="1" placeholder="自动">' +
    '<div class="v10w-actions"><button type="button" class="v10w-btn primary" data-v10war="start">宣战并进入备战</button><button type="button" class="v10w-btn" data-v10war="startCross">发动跨世界远征</button></div></div>' +
    '<div class="v10w-card"><h3>进行中的战争</h3>' + (active.length ? active.map(war => '<button type="button" class="v10w-btn' + (selected && selected.id === war.id ? ' primary' : '') + '" data-v10war="select" data-id="' + esc(war.id) + '">' + esc(war.targetName) + ' · ' + ({ prep:'备战', active:'交战', resolved:'待处置' }[war.stage] || war.stage) + '</button>').join(' ') : '<div class="v10w-meta">当前没有进行中的战争。可以从上方选择目标，或在外交中宣战。</div>') + '</div>' +
    (selected ? warCard(s, selected) + '<div class="v10w-card"><h3>战争日志</h3>' + (log || '<div class="v10w-meta">尚无战报。</div>') + '</div>' : '') +
    '<div class="v10w-card"><h3>战争史</h3>' + (recent || '<div class="v10w-meta">尚无战争记录。</div>') + '</div>' +
    '</section>';
}
function refresh(s){
  try {
    if(typeof document === 'undefined') return;
    const body = document.querySelector('#modalRoot .modal-body[data-v10panel="war"]');
    if(!body) return;
    const top = body.scrollTop;
    body.innerHTML = panelHtml(s);
    body.scrollTop = top;
  } catch(_){}
}
function openPanel(s){
  s = s || stateNow();
  if(!s) return false;
  if(typeof window.openModal !== 'function') return false;
  ensureStyles();
  const html = panelHtml(s);
  if(!html) return false;
  try {
    window.openModal('<div class="modal-head"><h2>宗门战争 · 山河战局</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="war">' + html + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起战争面板</button></div>', false);
    return true;
  } catch(_){ return false; }
}
function fieldValue(root, name){
  const el = root && root.querySelector ? root.querySelector('[data-v10w-field="' + name + '"]') : null;
  return el ? String(el.value == null ? '' : el.value).trim() : '';
}
function handleClick(ev){
  const target = ev && ev.target;
  const el = target && target.closest ? target.closest('[data-v10war]') : null;
  if(!el || el.disabled) return;
  if(ev.preventDefault){ ev.preventDefault(); ev.stopPropagation(); if(ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
  const s = stateNow();
  if(!s) return;
  const act = el.getAttribute('data-v10war') || '';
  const id = el.getAttribute('data-id') || '';
  const scope = el.closest && el.closest('.modal-body') ? el.closest('.modal-body') : (typeof document !== 'undefined' ? document : null);
  let res = null;
  try {
    if(act === 'start'){
      const rawTroops = fieldValue(scope, 'troops');
      res = startWar(s, {
        targetId:fieldValue(scope, 'target'), goal:fieldValue(scope, 'goal'), side:fieldValue(scope, 'side'),
        troops:rawTroops === '' ? undefined : Number(rawTroops), supplies:Number(fieldValue(scope, 'supplies') || 0)
      });
    } else if(act === 'startCross') res = startCrossWorldWar(s, {});
    else if(act === 'select'){
      const x = ensure(s);
      if(x && x.wars[id]) x.ui.selected = id;
      res = { ok:true };
    } else if(act === 'recon') res = recon(s, id);
    else if(act === 'supply') res = supply(s, id, Number(el.getAttribute('data-amount') || 10));
    else if(act === 'deploy') res = deployTroops(s, id, Number(el.getAttribute('data-troops') || 10), el.getAttribute('data-assignment') || 'main');
    else if(act === 'formation') res = setFormation(s, id, el.getAttribute('data-value') || '');
    else if(act === 'tactic') res = setTactic(s, id, el.getAttribute('data-value') || '');
    else if(act === 'plan') res = planWar(s, id, {});
    else if(act === 'simulate') res = simulate(s, id, 1);
    else if(act === 'resolve') res = resolveWar(s, id, {});
    else if(act === 'duel') res = resolveDuel(s, id, {});
    else if(act === 'intervene') res = intervene(s, id, el.getAttribute('data-action') || '');
    else if(act === 'peace') res = makePeace(s, id, el.getAttribute('data-choice') || '');
    else if(act === 'rebuild') res = rebuildAfterDefeat(s, id, el.getAttribute('data-mode') || 'endure');
  } catch(err){ res = { ok:false, msg:String(err && err.message || err) }; }
  if(res && typeof window.toast === 'function'){ try { window.toast(res.ok ? (res.text || '已办妥') : (res.msg || '未能办成')); } catch(_){} }
  try { if(typeof window.saveState === 'function') window.saveState(); } catch(_) {}
  refresh(s);
  try { if(typeof window.__v6AfterAction === 'function') window.__v6AfterAction(); } catch(_) {}
}
function boot(){
  try { ensureStyles(); } catch(_){}
  try { if(typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', handleClick, true); } catch(_){}
  try {
    if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
      V55Clock.registerStage('age', function(ctx){ const st = ctx && ctx.s; if(st && st.created) tick(st, st.worldMonths); }, 'v10-war-tick');
    }
  } catch(_){}
}
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

window.V10War = {
  version:VERSION, data:{ GOALS, FORMATIONS, TACTICS, INTERVENTIONS, PEACE_WIN, PEACE_LOSS },
  GOALS, FORMATIONS, TACTICS, INTERVENTIONS,
  ensure, tick, visible, panelHtml, openPanel, handleClick,
  startWar, warInfo, listWars, recon, scout:recon, deployTroops, assignTroops:deployTroops,
  supply, setFormation, setTactic, planWar, intervene, playerIntervene:intervene,
  resolveDuel, simulate, resolveWar, peaceOptions, makePeace, choosePeace:makePeace,
  rebuildAfterDefeat, startCrossWorldWar
};
})();
