(function(){
'use strict';

const root = typeof window !== 'undefined' ? window : globalThis;
const VERSION = '10.0.0';
const SCHEMA = 1;
const BATCHES = 8;
const MAX_HISTORY = 160;
const MAX_FACTS = 180;
const MAX_LEDGER = 260;
const PLAYER = 'player';

const WORLD_NAMES = {
  qingming:'青冥界', yaogu:'妖古城', xingxu:'星墟', huangquan:'黄泉界', taichu:'太初界',
  wugou:'无垢净土', jiashi:'迦世佛国', mofa:'末法界', honghuang:'洪荒界', wudao:'悟道界',
  shikong:'时空长河', haiyang:'星海诸岛', xuwang:'虚妄境'
};
const ROLE_NAMES = {
  guest:'客卿', merchant:'行商', envoy:'说客', spy:'间谍', mediator:'调停者', mercenary:'佣兵',
  disciple:'门人', ally:'盟方代表', exile:'流亡者'
};
const IDEOLOGY_BY_TYPE = {
  empire:{ name:'秩序', values:['守土','扩张','法统'] },
  sect:{ name:'传承', values:['清修','传道','外务'] },
  demon_cult:{ name:'弱肉强食', values:['血炼','掠夺','隐秘'] },
  chamber:{ name:'商利', values:['通商','契约','仓储'] },
  yao:{ name:'族群', values:['祖地','血脉','狩猎'] },
  holy_land:{ name:'天命', values:['戒律','济世','朝圣'] },
  loose_alliance:{ name:'自由', values:['互助','游历','自治'] },
  clan:{ name:'宗族', values:['血脉','门第','家法'] }
};
const CAUSES = [
  { kind:'forged_deed', summary:'一方拿出的旧地契年月被改动，渡口归属因此各执一词。', proof:'原契抄本与刻漏记录对不上，伪造痕迹可以公开验证。', evidenceSide:'challenger' },
  { kind:'unpaid_toll', summary:'前任守渡者欠下修堤与护商款，继任者拒绝认旧账。', proof:'两本渡口税册互相对照，欠款与利息都能落到具体月份。', evidenceSide:'defender' },
  { kind:'water_right', summary:'上游截流改变了渡口水位，两岸都指责对方断了生路。', proof:'沿河水位桩与闸门值夜簿能证明谁先改闸。', evidenceSide:'challenger' },
  { kind:'succession', summary:'旧主去世后留下两份互相冲突的继承文书，渡口守军各奉一主。', proof:'祠堂见证人的联署与印泥年代能辨出后一份文书的破绽。', evidenceSide:'defender' }
];
const SURNAMES = ['顾','陆','沈','闻','苏','秦','叶','白','谢','萧','洛','程','许','林','贺','裴','江','楚','温','宋'];
const GIVEN = ['照夜','听雪','问川','枕流','归舟','长歌','无衣','鹿鸣','青鸾','星阑','照野','临渊','清和','知微','观澜','怀瑾'];

function num(value, fallback){
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback == null ? 0 : fallback);
}
function clamp(value, min, max){ return Math.max(min, Math.min(max, value)); }
function round(value, fallback){
  const n = Number(value);
  return Math.round(Number.isFinite(n) ? n : (fallback == null ? 0 : fallback));
}
function arr(value){ return Array.isArray(value) ? value : []; }
function obj(value){ return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
function clone(value){ return value == null ? value : JSON.parse(JSON.stringify(value)); }
function esc(value){
  return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function hash(text){
  let h = 2166136261 >>> 0;
  text = String(text == null ? '' : text);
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
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function seedOf(s){
  return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || (s && s.name) || 'wandering');
}
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function stateNow(s){
  if(s) return s;
  if(root.state) return root.state;
  return null;
}
function trim(list, max){ while(Array.isArray(list) && list.length > max) list.shift(); }
function pushCap(list, row, max, front){
  if(!Array.isArray(list)) return;
  if(front) list.unshift(row); else list.push(row);
  trim(list, max);
}
function idPart(value){ return String(value == null ? '' : value).replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 56); }
function pairKey(a, b){ return a < b ? a + '|' + b : b + '|' + a; }
function nameFor(seed, index){
  return SURNAMES[hash(seed + '|sn|' + index) % SURNAMES.length] + GIVEN[hash(seed + '|gn|' + index) % GIVEN.length];
}
function worldName(worldId){ return WORLD_NAMES[worldId] || String(worldId || '未知界域'); }
function worldDefs(){
  const data = root.V10SectData || (root.V10Sect && root.V10Sect.data) || {};
  return arr(data.WORLD_FACTIONS);
}
function nowStamp(s){
  return { month:nowMonth(s), seed:seedOf(s) };
}

function blankPlayer(s, existing){
  const old = obj(existing);
  const sect = s && s.v10Sect;
  const rank = sect && sect.created ? num(sect.rank, 0) : 0;
  const fallback = Math.max(3, 1 + Math.floor(rank / 3));
  const hasLeverage = old.leverage != null && Number.isFinite(Number(old.leverage));
  return {
    leverage:hasLeverage ? Math.max(0, round(old.leverage, fallback)) : fallback,
    lifetime:0,
    membershipId:String(old.membershipId || ''),
    memberships:arr(old.memberships).filter(Boolean),
    claims:arr(old.claims).filter(Boolean),
    neutral:obj(old.neutral),
    refusals:obj(old.refusals),
    intel:obj(old.intel),
    evidence:obj(old.evidence),
    standing:obj(old.standing),
    combatants:obj(old.combatants),
    escrow:arr(old.escrow).filter(Boolean),
    retired:!!old.retired,
    alive:old.alive !== false,
    refusedIds:arr(old.refusedIds)
  };
}
function blankState(s){
  const m = nowMonth(s);
  return {
    version:VERSION, schema:SCHEMA, initialized:false, lastTick:m, seq:0,
    factions:{}, places:{}, disputes:{}, treaties:{}, campaigns:{}, embargoes:{},
    relations:{}, events:[], history:[], outbox:[], emitted:{}, inbox:{}, bridges:{},
    ledger:[], player:blankPlayer(s, null), stats:{wars:0, treaties:0, embargoes:0, fallen:0, rebuilt:0, splits:0, mediations:0}
  };
}

function ensureRaw(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v10Factions || typeof s.v10Factions !== 'object' || Array.isArray(s.v10Factions)) s.v10Factions = blankState(s);
  const x = s.v10Factions;
  const base = blankState(s);
  x.version = VERSION;
  x.schema = Math.max(SCHEMA, round(x.schema, SCHEMA));
  x.initialized = !!x.initialized;
  x.lastTick = Math.max(0, round(x.lastTick, nowMonth(s)));
  x.seq = Math.max(0, round(x.seq, 0));
  ['factions','places','disputes','treaties','campaigns','embargoes','relations','emitted','inbox','bridges'].forEach(key => {
    if(!x[key] || typeof x[key] !== 'object' || Array.isArray(x[key])) x[key] = {};
  });
  ['events','history','outbox','ledger'].forEach(key => {
    if(!Array.isArray(x[key])) x[key] = [];
  });
  trim(x.history, MAX_HISTORY);
  trim(x.outbox, MAX_FACTS);
  trim(x.ledger, MAX_LEDGER);
  trim(x.events, 90);
  x.stats = Object.assign({}, base.stats, obj(x.stats));
  x.player = blankPlayer(s, x.player);
  return x;
}

function ensurePlace(x, s, def){
  if(!def || !def.id) return null;
  const m = nowMonth(s);
  let p = x.places[def.id];
  if(!p || typeof p !== 'object'){
    p = x.places[def.id] = {
      id:String(def.id), name:String(def.name || def.id), worldId:String(def.worldId || 'qingming'),
      kind:String(def.kind || 'seat'), terrain:String(def.terrain || 'plain'),
      ownerId:String(def.ownerId || ''), claimantIds:arr(def.claimantIds).slice(),
      prosperity:clamp(round(def.prosperity, 48), 0, 100),
      population:Math.max(0, round(def.population, 90)),
      medicineStock:Math.max(0, round(def.medicineStock, 8)),
      medicineNeed:Math.max(1, round(def.medicineNeed, 3)),
      fortification:clamp(round(def.fortification, 12), 0, 100),
      routes:Array.isArray(def.routes) ? clone(def.routes) : [],
      blockedBy:arr(def.blockedBy).slice(),
      shortage:!!def.shortage, controlSince:Math.max(0, round(def.controlSince, m)),
      causeIds:arr(def.causeIds).slice(), history:arr(def.history).slice(-24)
    };
  }
  p.id = String(p.id || def.id);
  p.name = String(p.name || def.name || p.id);
  p.worldId = String(p.worldId || def.worldId || 'qingming');
  p.kind = String(p.kind || def.kind || 'seat');
  p.terrain = String(p.terrain || def.terrain || 'plain');
  p.ownerId = String(p.ownerId || '');
  p.claimantIds = Array.from(new Set(arr(p.claimantIds).map(String).filter(Boolean))).slice(0, 6);
  p.prosperity = clamp(round(p.prosperity, 48), 0, 100);
  p.population = Math.max(0, round(p.population, 90));
  p.medicineStock = Math.max(0, round(p.medicineStock, 8));
  p.medicineNeed = Math.max(1, round(p.medicineNeed, 3));
  p.grainStock = Math.max(0, round(p.grainStock, 0));
  p.fortification = clamp(round(p.fortification, 12), 0, 100);
  if(!Array.isArray(p.routes)) p.routes = [];
  p.routes = p.routes.filter(r => r && typeof r === 'object').map((r, i) => ({
    id:String(r.id || (p.id + '_route_' + (i + 1))),
    name:String(r.name || '通路'),
    open:r.open !== false,
    blockedBy:arr(r.blockedBy).map(String).slice(0, 8)
  }));
  p.blockedBy = Array.from(new Set(arr(p.blockedBy).map(String).filter(Boolean))).slice(0, 12);
  p.shortage = !!p.shortage;
  p.causeIds = Array.from(new Set(arr(p.causeIds).map(String).filter(Boolean))).slice(-24);
  if(!Array.isArray(p.history)) p.history = [];
  trim(p.history, 24);
  return p;
}
function addPlace(x, s, def){ return ensurePlace(x, s, def); }
function route(id, name){ return { id, name, open:true, blockedBy:[] }; }

function makeOffices(s, f){
  if(arr(f.offices).length) return;
  const roles = ['主事','军务长','司库','巡渡使'];
  f.offices = roles.map((role, i) => ({
    id:'off_' + f.id + '_' + (i + 1), role,
    personId:'npcoff_' + f.id + '_' + (i + 1),
    name:nameFor(seedOf(s), hash(f.id + '|off|' + i) % 97),
    vacant:false, causeId:'', since:Math.max(1, nowMonth(s) - (i + 1) * 9)
  }));
  f.rulerId = f.offices[0].personId;
}
function makeCommanders(s, f){
  if(arr(f.commanders).length) return;
  const talent = clamp(num(f.talent, 50), 10, 95);
  f.commanders = [0, 1].map(i => ({
    id:'cmd_' + f.id + '_' + (i + 1),
    personId:'npccmd_' + f.id + '_' + (i + 1),
    name:nameFor(seedOf(s), hash(f.id + '|cmd|' + i) % 113),
    command:clamp(round(talent * 0.55 + 20 + unit(seedOf(s), f.id + '|cmd|' + i) * 24), 10, 100),
    alive:true
  }));
}
function makeInternal(s, f, def){
  if(arr(f.internal && f.internal.factions).length) return;
  const ideo = IDEOLOGY_BY_TYPE[f.type] || IDEOLOGY_BY_TYPE.sect;
  const vals = ideo.values;
  const factions = vals.map((value, i) => ({
    id:'if_' + f.id + '_' + (i + 1), name:value + '一脉', ideology:value,
    influence:clamp(round(28 + unit(seedOf(s), f.id + '|if|' + i) * 24), 8, 70),
    loyalty:clamp(round(48 + unit(seedOf(s), f.id + '|il|' + i) * 25), 15, 88),
    goal:['守旧','扩张','民生'][i],
    causeId:''
  }));
  f.internal = { factions, tension:clamp(round(18 + (100 - num(f.stability, 55)) * 0.35 + num(f.ambition, 40) * 0.15), 0, 85), lastShift:nowMonth(s) };
}
function initialIdeology(f){
  const def = IDEOLOGY_BY_TYPE[f.type] || IDEOLOGY_BY_TYPE.sect;
  return { name:def.name, values:def.values.slice() };
}
function makeFaction(s, x, def, existing){
  const now = nowMonth(s);
  const src = Object.assign({}, clone(def || {}), obj(existing));
  const id = String(src.id || def.id);
  if(!id) return null;
  const territory = clamp(round(src.territory, 2), 0, 200);
  const pop = Math.max(20, round(src.population, 120));
  const power = Math.max(10, round(src.power, 120));
  let f = x.factions[id];
  if(!f) f = x.factions[id] = {};
  const preserveResources = obj(f.resources);
  Object.assign(f, {
    id, name:String(src.name || id), type:String(src.type || 'sect'), typeName:String(src.typeName || '宗门'),
    worldId:String(src.worldId || 'qingming'), route:String(src.route || 'comprehensive'),
    trait:String(src.trait || ''), alive:src.alive !== false, status:src.alive === false ? 'fallen' : 'living',
    power:clamp(power, 10, 1000000), wealth:Math.max(0, round(src.wealth, Math.max(100, power * 2))),
    population:clamp(pop, 0, 100000000), talent:clamp(round(src.talent, 50), 0, 100),
    stability:clamp(round(src.stability, 55), 0, 100), ambition:clamp(round(src.ambition, 45), 0, 100),
    legitimacy:clamp(round(src.legitimacy, round(src.stability, 55)), 0, 100),
    aggression:clamp(num(src.aggression, 0.4), 0, 1), growth:clamp(num(src.growth, 1), 0.2, 2),
    buildingLevel:clamp(round(src.buildingLevel, 2), 0, 20), threat:clamp(round(src.threat, 20), 0, 100),
    overlordId:String(src.overlordId || ''), vassalIds:arr(src.vassalIds).map(String).slice(0, 20),
    allies:arr(src.allies).map(String).slice(0, 24), enemies:arr(src.enemies).map(String).slice(0, 24),
    splitFrom:String(src.splitFrom || ''), foundedAt:Math.max(0, round(src.foundedAt, now)),
    fallenAt:Math.max(0, round(src.fallenAt, 0)), restoredAt:Math.max(0, round(src.restoredAt, 0)),
    warsWon:Math.max(0, round(src.warsWon, 0)), warsLost:Math.max(0, round(src.warsLost, 0)),
    crisisMonths:Math.max(0, round(src.crisisMonths, 0)),
    isPlayer:id === PLAYER, autonomous:src.autonomous !== false, successorId:String(src.successorId || ''),
    revision:Math.max(0, round(f.revision, 0))
  });
  if(!f.ideology || typeof f.ideology !== 'object') f.ideology = initialIdeology(f);
  f.ideology.name = String(f.ideology.name || initialIdeology(f).name);
  f.ideology.values = arr(f.ideology.values).length ? Array.from(new Set(f.ideology.values.map(String))).slice(0, 4) : initialIdeology(f).values;
  if(!Array.isArray(f.landIds)) f.landIds = [];
  f.landIds = Array.from(new Set(f.landIds.map(String).filter(Boolean)));
  if(!Array.isArray(f.neighbors)) f.neighbors = [];
  f.neighbors = Array.from(new Set(f.neighbors.map(String).filter(Boolean))).slice(0, 8);
  if(!Array.isArray(f.claims)) f.claims = [];
  if(!Array.isArray(f.offices)) f.offices = [];
  if(!Array.isArray(f.commanders)) f.commanders = [];
  if(!Array.isArray(f.notables)) f.notables = [];
  if(!Array.isArray(f.history)) f.history = [];
  if(!Array.isArray(f.positionLosses)) f.positionLosses = [];
  trim(f.history, 30); trim(f.positionLosses, 30); trim(f.notables, 12);
  const resources = {
    treasury:num(src.treasury, Math.max(18, round(num(src.wealth, 100) * 0.6))),
    grain:num(src.grain, Math.max(28, round(pop * 0.045))),
    medicine:num(src.medicine, Math.max(6, round(pop * 0.008))),
    recruits:num(src.recruits, Math.max(6, round(pop * 0.018))),
    arms:num(src.arms, Math.max(4, round(power * 0.025)))
  };
  f.resources = Object.assign({}, resources, preserveResources);
  Object.keys(f.resources).forEach(k => { f.resources[k] = Math.max(0, round(f.resources[k], 0)); });
  const deployed = clamp(round(f.military && f.military.deployed, 0), 0, clamp(round(src.troops, Math.max(12, round(power * 0.16))), 0, Math.max(0, round(pop * 0.45))));
  f.military = Object.assign({
    troops:clamp(round(src.troops, Math.max(12, round(power * 0.16))), 0, Math.max(0, round(pop * 0.45))),
    deployed:deployed, training:clamp(round(src.training, 48), 0, 100),
    morale:clamp(round(src.morale, 58), 0, 100)
  }, obj(src.military));
  Object.keys(f.military).forEach(k => { f.military[k] = Math.max(0, round(f.military[k], 0)); });
  f.military.troops = Math.min(f.military.troops, Math.max(0, round(f.population * 0.45)));
  f.military.deployed = Math.min(f.military.deployed, f.military.troops);
  if(!f.reconstruction || typeof f.reconstruction !== 'object'){
    f.reconstruction = { eligibleAt:0, fund:Math.max(0, round(src.reconstructionFund, 0)), claimPlaceIds:arr(src.claimPlaceIds).map(String), exiles:Math.max(0, round(src.exiles, 0)), hostId:'' };
  }
  if(!f.identity) f.identity = { generation:1, parentId:String(src.parentId || ''), culture:f.ideology.name, lineage:'' };
  f.identity.lineage = f.identity.lineage || (id + '_' + f.foundedAt);
  makeInternal(s, f, def);
  makeOffices(s, f);
  makeCommanders(s, f);
  if(f.isPlayer){
    const sect = s.v10Sect;
    f.autonomous = !sect || !sect.created || !!sect.politics && !!sect.politics.retired || !!f.autonomous;
    if(sect && sect.profile && sect.profile.name) f.name = sect.profile.name;
    f.worldId = String((sect && sect.world && sect.world.factions && sect.world.factions.player && sect.world.factions.player.worldId) || f.worldId || 'qingming');
  }
  return f;
}

function factionDefsForSeed(s){
  const defs = worldDefs().slice();
  const legacy = s && s.v10Sect && s.v10Sect.world && s.v10Sect.world.factions;
  if(legacy && legacy[PLAYER]){
    const p = clone(legacy[PLAYER]);
    p.id = PLAYER; p.type = p.type || 'player'; p.typeName = '玩家宗门';
    defs.push(p);
  } else if(s && s.v10Sect && s.v10Sect.created){
    const sx = s.v10Sect;
    defs.push({
      id:PLAYER, name:(sx.profile && sx.profile.name) || '玩家宗门', type:'player', typeName:'玩家宗门',
      worldId:'qingming', route:(sx.profile && sx.profile.route) || 'comprehensive',
      power:Math.max(80, 80 + num(sx.rank, 0) * 35), territory:Math.max(1, 1 + Math.floor(num(sx.rank, 0) / 2)),
      wealth:Math.max(120, round(num(s.stones, 0) * 0.25)), population:Math.max(40, round(num(sx.resources && sx.resources.supplies, 0) * 2) + 30),
      talent:60, stability:num(sx.politics && sx.politics.stability, 55), ambition:50, alive:true,
      aggression:0.35, growth:1, buildingLevel:Math.max(1, num(sx.rank, 0)), trait:'player',
      isPlayer:true, autonomous:!!(sx.politics && sx.politics.retired)
    });
  }
  return defs;
}

function frontierPlaceId(wid, index){ return 'frontier_' + wid + '_' + (index + 1); }
function worldFactionList(x, worldId){
  return Object.keys(x.factions).map(id => x.factions[id]).filter(f => f && f.worldId === worldId);
}
function ensureWorldLand(x, s){
  const groups = {};
  Object.keys(x.factions).forEach(id => {
    const f = x.factions[id];
    if(!f) return;
    if(!groups[f.worldId]) groups[f.worldId] = [];
    groups[f.worldId].push(f);
  });
  Object.keys(groups).forEach(wid => {
    const list = groups[wid].sort((a, b) => a.id.localeCompare(b.id));
    const ferryId = 'place_' + wid + '_ferry';
    if(x.places[ferryId]) return;
    const controller = list.slice().sort((a, b) => (b.power - a.power) || a.id.localeCompare(b.id))[0] || list[0];
    const challenger = list.find(f => controller && f.id !== controller.id && (f.ambition + f.aggression * 40) > (controller.ambition + controller.aggression * 40)) || list.find(f => controller && f.id !== controller.id);
    const p = addPlace(x, s, {
      id:ferryId, name:worldName(wid) + '河渡关', worldId:wid, kind:'ferry', terrain:'river',
      ownerId:controller ? controller.id : '', claimantIds:controller && challenger ? [controller.id, challenger.id] : [],
      prosperity:56, population:Math.max(120, controller ? round(controller.population * 0.08) : 120),
      medicineStock:8, medicineNeed:4, fortification:22,
      routes:[route(ferryId + '_east', '东岸驿道'), route(ferryId + '_west', '西岸栈桥')], shortage:false
    });
    p.legacy = true;
  });
  Object.keys(x.factions).forEach(id => {
    const f = x.factions[id];
    const wanted = f.alive ? Math.max(1, clamp(f.targetTerritory == null ? (f.landIds.length || round(f.power / 80) || 1) : f.targetTerritory, 1, 8)) : 0;
    if(!f.landIds.length && wanted > 0){
      const seatId = 'place_' + id + '_seat';
      const seat = addPlace(x, s, {
        id:seatId, name:(f.isPlayer ? f.name : f.name) + '山门', worldId:f.worldId, kind:'seat', terrain:f.worldId === 'haiyang' ? 'sea' : 'hill',
        ownerId:f.id, prosperity:clamp(round(f.stability, 50), 20, 85), population:Math.max(80, round(f.population * 0.12)),
        medicineStock:Math.max(4, round(f.resources.medicine * 0.5)), medicineNeed:Math.max(2, round(f.resources.medicine * 0.2)),
        fortification:clamp(18 + f.buildingLevel * 4, 15, 70),
        routes:[route(seatId + '_road', '山门官道')]
      });
      f.landIds.push(seat.id);
    }
    for(let i = f.landIds.length; i < wanted; i++){
      const kind = ['field','market','mine'][(hash(f.id + '|land|' + i)) % 3];
      const landId = 'place_' + id + '_' + String(i + 1);
      addPlace(x, s, {
        id:landId, name:f.name + (kind === 'field' ? '灵田' : kind === 'market' ? '坊市' : '矿镇') + (i ? '·' + (i + 1) : ''),
        worldId:f.worldId, kind, terrain:kind === 'field' ? 'plain' : kind === 'mine' ? 'mountain' : 'road',
        ownerId:f.id, prosperity:clamp(round(45 + unit(seedOf(s), landId) * 24), 20, 80),
        population:Math.max(40, round(f.population * 0.06)),
        medicineStock:Math.max(3, round(f.resources.medicine * 0.15)), medicineNeed:2,
        fortification:clamp(8 + f.buildingLevel * 2, 5, 50),
        routes:[route(landId + '_road', '境内官道')]
      });
      f.landIds.push(landId);
    }
    f.landIds = f.landIds.filter(placeId => {
      const place = x.places[placeId];
      if(!place || place.ownerId !== f.id && !f.isPlayer) return !!place;
      if(place && !place.ownerId) place.ownerId = f.id;
      return !!place;
    });
  });
  Object.keys(groups).forEach(wid => {
    for(let i = 0; i < 2; i++){
      const pid = frontierPlaceId(wid, i);
      if(x.places[pid]) continue;
      addPlace(x, s, {
        id:pid, name:worldName(wid) + (i ? '北荒新垦' : '南野边屯'), worldId:wid, kind:'frontier',
        terrain:wid === 'honghuang' ? 'wild' : 'plain', ownerId:'', prosperity:28,
        population:24, medicineStock:2, medicineNeed:1, fortification:4,
        routes:[route(pid + '_trail', '拓荒小径')]
      });
    }
  });
}
function ensureRelations(x, s){
  const ids = Object.keys(x.factions);
  const sorted = ids.sort((a, b) => a.localeCompare(b));
  sorted.forEach((id, index) => {
    const f = x.factions[id];
    if(f.neighbors.length) return;
    const same = worldFactionList(x, f.worldId).map(row => row.id).filter(other => other !== id).sort();
    const ns = [];
    if(same.length){
      ns.push(same[index % same.length]);
      ns.push(same[(index + 1) % same.length]);
      if(same.length > 3) ns.push(same[(index + Math.floor(same.length / 2)) % same.length]);
    }
    const cross = sorted.filter(other => x.factions[other].worldId !== f.worldId && x.factions[other].type === f.type);
    if(cross.length && (f.type === 'empire' || f.type === 'holy_land' || f.type === 'chamber')) ns.push(cross[index % cross.length]);
    f.neighbors = Array.from(new Set(ns.filter(Boolean))).slice(0, 5);
  });
  sorted.forEach(id => {
    const f = x.factions[id];
    f.neighbors.forEach(other => {
      if(!x.factions[other]) return;
      const key = pairKey(id, other);
      if(typeof x.relations[key] !== 'number'){
        const legacy = f.relations && typeof f.relations[other] === 'number' ? f.relations[other] :
          (x.factions[other].relations && typeof x.factions[other].relations[id] === 'number' ? x.factions[other].relations[id] : null);
        const base = legacy == null ? round(unit(seedOf(s), 'rel|' + key) * 70 - 25) : round(legacy);
        x.relations[key] = clamp(base, -100, 100);
      }
      if(f.neighbors.indexOf(other) < 0) f.neighbors.push(other);
    });
  });
}
function ensureLegacySeed(s, x){
  const legacy = s && s.v10Sect && s.v10Sect.world && s.v10Sect.world.factions;
  if(!legacy) return;
  Object.keys(x.factions).forEach(id => {
    const lf = legacy[id];
    if(!lf) return;
    const f = x.factions[id];
    if(!f.identity || !f.identity.imported){
      f.targetTerritory = clamp(round(lf.territory, f.landIds.length || 1), 1, 8);
      f.identity = Object.assign({}, obj(f.identity), { imported:true, legacyName:String(lf.name || f.name) });
      f.warsWon = Math.max(f.warsWon, round(lf.warsWon, 0));
      f.warsLost = Math.max(f.warsLost, round(lf.warsLost, 0));
      f.fallenAt = Math.max(f.fallenAt, round(lf.fallenAt, 0));
    }
  });
}
function chooseCause(seed, disputeId){
  const def = CAUSES[hash(seed + '|cause|' + disputeId) % CAUSES.length];
  return clone(def);
}
function seedDisputes(x, s){
  const now = nowMonth(s);
  Object.keys(x.places).forEach(pid => {
    const p = x.places[pid];
    if(!p || p.kind !== 'ferry' || !p.legacy || p.claimantIds.length < 2) return;
    const id = 'dsp_' + p.worldId + '_ferry';
    if(x.disputes[id]) return;
    const a = p.claimantIds[0], b = p.claimantIds[1];
    if(!x.factions[a] || !x.factions[b]) return;
    const cause = chooseCause(seedOf(s), id);
    const warningAt = now + 2 + (hash(seedOf(s) + '|warn|' + id) % 3);
    x.disputes[id] = {
      id, kind:'ferry', placeId:pid, title:p.name + '归属',
      claimantId:a, defenderId:b, cause:{ kind:cause.kind, summary:cause.summary, proof:cause.proof, evidenceSide:cause.evidenceSide, public:true },
      causeId:'cause_' + cause.kind + '_' + id,
      stage:'tension', openedAt:now, warningAt, deadline:warningAt + 5,
      tension:clamp(50 + (hash(seedOf(s) + '|tension|' + id) % 26), 0, 100),
      severity:clamp(round(num(x.factions[a].ambition, 45) * 0.35 + num(x.factions[b].aggression, 0.4) * 25), 25, 85),
      demands:[
        { side:a, text:'交出渡口税册，并承认新的守渡权。' },
        { side:b, text:'撤回改道工程，补足旧年修堤欠款。' }
      ],
      offers:[{ side:a, text:'可由第三方保管税印六个月。' }, { side:b, text:'可共同派驻巡渡使，账册按月公开。' }],
      evidence:{ found:false, holder:'', text:'' },
      warId:'', settlement:null, reopenAt:0,
      warnings:0, mediatorIds:[], history:[
        { at:now, kind:'cause', text:cause.summary, causeId:'cause_' + cause.kind + '_' + id },
        { at:now, kind:'warning', text:p.name + '两岸开始盘查商旅，争端进入预警期。', causeId:'cause_' + cause.kind + '_' + id }
      ]
    };
    x.history.push({ at:now, kind:'dispute', title:'争端：' + p.name, text:cause.summary, ids:[a, b], disputeId:id, causeId:x.disputes[id].causeId });
    x.stats.disputes = (x.stats.disputes || 0) + 1;
  });
  trim(x.history, MAX_HISTORY);
}
function maybeSeedAdditionalFrictions(x, s){
  const now = nowMonth(s);
  const ids = Object.keys(x.factions).filter(id => id !== PLAYER && x.factions[id].alive);
  for(let i = 0; i < ids.length; i += 24){
    const f = x.factions[ids[i]];
    const neighbors = f.neighbors.filter(n => x.factions[n] && x.factions[n].alive && x.factions[n].worldId === f.worldId);
    for(let k = 0; k < Math.min(1, neighbors.length); k++){
      const other = x.factions[neighbors[k]];
      const rel = relationOf(x, f.id, other.id, s);
      if(rel > 4) continue;
      const pid = f.worldId + ':' + f.id + ':' + other.id;
      if(x.disputes[pid]) continue;
      if(unit(seedOf(s), 'friction|' + pid + '|' + Math.floor(now / 12)) > 0.12) continue;
      x.disputes[pid] = {
        id:pid, kind:'border', placeId:'', title:f.name + '与' + other.name + '边境口角', claimantId:f.id, defenderId:other.id,
        cause:{ kind:'border_incident', summary:'巡界队伍在无主山道互相扣人，双方都要求对方先放人。', proof:'巡界名册与山口脚印对不上，扣人发生在对方越界之后。', evidenceSide:'defender', public:true },
        causeId:'cause_border_' + hash(pid).toString(36), stage:'tension', openedAt:now,
        warningAt:now + 3, deadline:now + 8, tension:58, severity:38,
        demands:[{ side:f.id, text:'先释放被扣巡界人。' }], offers:[], evidence:{ found:false, holder:'', text:'' },
        warId:'', settlement:null, reopenAt:0, warnings:0, mediatorIds:[], history:[{ at:now, kind:'cause', text:'边地口角正在发酵。', causeId:'cause_border_' + hash(pid).toString(36) }]
      };
    }
  }
}
function ensureInitialized(s, x){
  if(x.initialized) return x;
  const defs = factionDefsForSeed(s);
  const legacy = s && s.v10Sect && s.v10Sect.world && s.v10Sect.world.factions;
  defs.forEach((def, index) => {
    const old = legacy && def && legacy[def.id] ? legacy[def.id] : null;
    makeFaction(s, x, def, old);
  });
  Object.keys(x.factions).forEach(id => {
    const f = x.factions[id];
    if(f.neighbors.length) return;
    const same = Object.keys(x.factions).map(key => x.factions[key]).filter(row => row.worldId === f.worldId).map(row => row.id).sort();
    const idx = Math.max(0, same.indexOf(id));
    f.neighbors = Array.from(new Set([
      same[(idx + 1) % Math.max(1, same.length)],
      same[(idx + 2) % Math.max(1, same.length)],
      same[(idx + Math.max(1, Math.floor(same.length / 2))) % Math.max(1, same.length)]
    ].filter(other => other && other !== id))).slice(0, 5);
  });
  ensureRelations(x, s);
  ensureLegacySeed(s, x);
  ensureWorldLand(x, s);
  seedDisputes(x, s);
  maybeSeedAdditionalFrictions(x, s);
  x.initialized = true;
  x.lastTick = nowMonth(s);
  x.schema = SCHEMA;
  worldStatsRefresh(x);
  syncLegacy(s, x);
  return x;
}
function ensure(s){
  s = stateNow(s);
  const x = ensureRaw(s);
  if(!x) return null;
  ensureInitialized(s, x);
  ensurePlayerFaction(s, x);
  return x;
}

function stateReady(x){
  return !!(x && typeof x === 'object' && !Array.isArray(x) && x.initialized === true &&
    x.factions && typeof x.factions === 'object' &&
    x.places && typeof x.places === 'object' &&
    x.disputes && typeof x.disputes === 'object' &&
    x.treaties && typeof x.treaties === 'object' &&
    x.campaigns && typeof x.campaigns === 'object' &&
    x.embargoes && typeof x.embargoes === 'object' &&
    x.relations && typeof x.relations === 'object' &&
    x.player && typeof x.player === 'object');
}
function ephemeralState(s){
  const src = s || {};
  const sect = src.v10Sect;
  const scratch = {
    worldMonths:src.worldMonths, worldSeed:src.worldSeed, name:src.name, stones:src.stones,
    created:src.created, mortalDead:src.mortalDead,
    v6Life:src.v6Life ? { seed:src.v6Life.seed } : null,
    v7Cosmos:src.v7Cosmos ? { currentWorldId:src.v7Cosmos.currentWorldId } : null,
    v10Sect:sect ? {
      created:!!sect.created,
      rank:num(sect.rank, 0),
      profile:sect.profile ? Object.assign({}, sect.profile) : null,
      resources:sect.resources ? { supplies:num(sect.resources.supplies, 0), pills:num(sect.resources.pills, 0) } : null,
      politics:sect.politics ? { stability:num(sect.politics.stability, 55), retired:!!sect.politics.retired } : null,
      world:sect.world && sect.world.factions ? { factions:clone(sect.world.factions) } : null
    } : null
  };
  ensure(scratch);
  return scratch.v10Factions;
}
function readState(s){
  s = stateNow(s);
  if(!s) return null;
  const x = s.v10Factions;
  if(stateReady(x)){
    return Object.assign({}, x, { player:blankPlayer(s, x.player) });
  }
  return ephemeralState(s);
}

function relationOf(x, a, b, s){
  if(!a || !b || a === b) return 0;
  const key = pairKey(a, b);
  if(typeof x.relations[key] === 'number') return clamp(x.relations[key], -100, 100);
  const fa = x.factions[a], fb = x.factions[b];
  if(!fa || !fb) return 0;
  if(fa.allies.indexOf(b) >= 0) return 65;
  if(fa.enemies.indexOf(b) >= 0) return -70;
  return clamp(round(unit(seedOf(s), 'rel|' + key) * 60 - 20), -60, 50);
}
function setRelation(x, a, b, value){
  if(!a || !b || a === b) return 0;
  const key = pairKey(a, b);
  const next = clamp(round(value), -100, 100);
  x.relations[key] = next;
  return next;
}
function changeRelation(x, a, b, delta){
  return setRelation(x, a, b, relationOf(x, a, b) + num(delta, 0));
}
function addUnique(list, value, max){
  if(!Array.isArray(list) || !value) return false;
  if(list.indexOf(value) >= 0) return false;
  list.push(value);
  if(max && list.length > max) list.splice(0, list.length - max);
  return true;
}
function removeValue(list, value){
  if(!Array.isArray(list)) return false;
  const idx = list.indexOf(value);
  if(idx < 0) return false;
  list.splice(idx, 1);
  return true;
}
function isMember(x, factionId){
  const p = x.player;
  return !!(p.membershipId && p.memberships.some(m => m.id === p.membershipId && m.active !== false && m.factionId === factionId));
}
function hasIntel(x, factionId){
  if(factionId === PLAYER) return true;
  return !!x.player.intel[factionId] || isMember(x, factionId);
}
function powerBand(f){
  const value = Math.max(0, num(f.power, 100));
  const step = value >= 1000 ? 200 : value >= 300 ? 50 : 20;
  const low = Math.max(0, Math.floor((value * 0.82) / step) * step);
  const high = Math.ceil((value * 1.18) / step) * step;
  return [low, Math.max(low + step, high)];
}
function publicPower(x, f){
  if(hasIntel(x, f.id) || f.isPlayer) return { known:true, value:round(f.power, 0), band:powerBand(f), label:String(round(f.power, 0)) };
  const band = powerBand(f);
  return { known:false, band, label:'约 ' + band[0] + '–' + band[1] + '（未探明）' };
}
function factionPublic(x, f){
  const land = f.landIds.map(id => x.places[id]).filter(Boolean);
  return {
    id:f.id, name:f.name, type:f.type, typeName:f.typeName, worldId:f.worldId, worldName:worldName(f.worldId),
    alive:!!f.alive, status:f.status || (f.alive ? 'living' : 'fallen'), ideology:clone(f.ideology),
    power:publicPower(x, f), territory:land.length, capital:land[0] ? { id:land[0].id, name:land[0].name } : null,
    stability:hasIntel(x, f.id) ? round(f.stability, 0) : null,
    internalPressure:hasIntel(x, f.id) ? (f.internal.tension >= 65 ? '高' : f.internal.tension >= 40 ? '中' : '低') : '未知',
    overlordId:f.overlordId || '', allies:f.allies.slice(0, 8), enemies:f.enemies.slice(0, 8),
    standing:Object.prototype.hasOwnProperty.call(x.player.standing, f.id) ? clamp(round(x.player.standing[f.id], 0), -100, 100) : null,
    rebuilt:!!f.restoredAt, fallenAt:f.fallenAt || 0, isPlayer:!!f.isPlayer
  };
}
function placePublic(x, p){
  return {
    id:p.id, name:p.name, worldId:p.worldId, worldName:worldName(p.worldId), kind:p.kind, terrain:p.terrain,
    ownerId:p.ownerId, ownerName:p.ownerId && x.factions[p.ownerId] ? x.factions[p.ownerId].name : '无主',
    claimantIds:p.claimantIds.slice(), prosperity:p.prosperity, medicineStock:p.medicineStock,
    medicineNeed:p.medicineNeed, shortage:!!p.shortage, fortification:p.fortification,
    routes:p.routes.map(r => ({ id:r.id, name:r.name, open:!!r.open, blockedBy:r.blockedBy.slice() })),
    causes:p.causeIds.slice(), controlSince:p.controlSince
  };
}
function disputePublic(x, d){
  const claimant = x.factions[d.claimantId], defender = x.factions[d.defenderId];
  const camp = d.warId ? x.campaigns[d.warId] : null;
  const outcome = camp && camp.outcome ? {
    winner:camp.outcome.winner, controlChanged:!!camp.outcome.controlChanged,
    previousOwnerId:camp.outcome.previousOwnerId || '', ownerId:camp.outcome.ownerId || '',
    reparations:num(camp.outcome.reparations, 0),
    officeLosses:arr(camp.outcome.officeLosses).map(v => ({ officeId:v.officeId, name:v.name, personId:v.personId })),
    medicineShortage:!!camp.outcome.medicineShortage, routeOpen:camp.outcome.routeOpen !== false,
    rounds:num(camp.outcome.rounds, 0), casualties:camp.outcome.casualties ? { claimant:num(camp.outcome.casualties.claimant, 0), defender:num(camp.outcome.casualties.defender, 0) } : null
  } : null;
  return {
    id:d.id, kind:d.kind, title:d.title, placeId:d.placeId, placeName:d.placeId && x.places[d.placeId] ? x.places[d.placeId].name : '',
    claimantId:d.claimantId, claimantName:claimant ? claimant.name : d.claimantId,
    defenderId:d.defenderId, defenderName:defender ? defender.name : d.defenderId,
    stage:d.stage, tension:clamp(round(d.tension, 0), 0, 100), severity:d.severity,
    causeId:d.causeId, cause:clone(d.cause), openedAt:d.openedAt, warningAt:d.warningAt, deadline:d.deadline,
    warId:d.warId || '', campaign:camp ? { id:camp.id, stage:camp.stage, round:camp.rounds.length, startedAt:camp.startedAt, endedAt:camp.endedAt || 0, score:clone(camp.score), outcome:outcome } : null,
    settlement:d.settlement ? clone(d.settlement) : null,
    evidencePublic:!!(d.evidence && d.evidence.found && d.evidence.public),
    neutral:!!x.player.neutral[d.id], history:d.history.slice(-12),
    warnings:d.warnings
  };
}
function treatyPublic(t){
  return {
    id:t.id, kind:t.kind, parties:t.parties.slice(), from:t.from, until:t.until, active:t.active !== false,
    guarantor:t.guarantor || '', disputeId:t.disputeId || '', causeId:t.causeId || '', status:t.status || ''
  };
}
function publicViewSnapshot(s, x){
  const month = nowMonth(s);
  const alive = Object.keys(x.factions).map(id => x.factions[id]).filter(f => f && f.alive).sort((a, b) => a.id.localeCompare(b.id));
  const factions = alive.slice(0, 120).map(f => ({
    id:f.id, name:f.name, type:f.type, typeName:f.typeName, worldId:f.worldId,
    ideology:f.ideology ? f.ideology.name : '', alive:!!f.alive, capitalId:f.landIds[0] || '',
    overlordId:f.overlordId && x.factions[f.overlordId] && x.factions[f.overlordId].alive ? f.overlordId : '',
    powerBand:powerBand(f)
  }));
  const places = Object.keys(x.places).map(id => x.places[id])
    .filter(p => p && (p.kind === 'ferry' || p.shortage || (p.claimantIds && p.claimantIds.length > 1) || p.ownerId === PLAYER))
    .sort((a, b) => a.id.localeCompare(b.id)).slice(0, 60)
    .map(p => ({
      id:p.id, name:p.name, worldId:p.worldId, ownerId:p.ownerId || '', open:routeOpenFor(x, p),
      shortage:!!p.shortage, claimants:p.claimantIds.slice(0, 4), causes:p.causeIds.slice(-4)
    }));
  const relations = alive.slice(0, 120).map(f => ({
    id:f.id,
    allies:f.allies.filter(a => x.factions[a] && x.factions[a].alive).slice(0, 8),
    enemies:f.enemies.filter(a => x.factions[a] && x.factions[a].alive).slice(0, 8),
    overlordId:f.overlordId && x.factions[f.overlordId] && x.factions[f.overlordId].alive ? f.overlordId : '',
    powerBand:powerBand(f)
  }));
  const disputes = Object.keys(x.disputes).map(id => x.disputes[id])
    .filter(d => d && d.stage !== 'closed' && d.stage !== 'settled')
    .sort((a, b) => a.id.localeCompare(b.id)).slice(0, 40)
    .map(d => ({
      id:d.id, title:d.title, placeId:d.placeId || '', claimantId:d.claimantId, defenderId:d.defenderId,
      stage:d.stage, tension:clamp(round(d.tension, 0), 0, 100), warningAt:d.warningAt, deadline:d.deadline,
      warId:d.warId || '', causeId:d.causeId
    }));
  const treaties = Object.keys(x.treaties).map(id => x.treaties[id])
    .filter(t => t && t.active !== false && (!t.until || t.until >= month))
    .sort((a, b) => a.id.localeCompare(b.id)).slice(0, 40)
    .map(t => ({ id:t.id, kind:t.kind, parties:t.parties.slice(), until:t.until, guarantor:t.guarantor || '', disputeId:t.disputeId || '', causeId:t.causeId || '' }));
  return { month, factions, places, relations, disputes, treaties };
}
function membershipPublic(m){
  return { id:m.id, factionId:m.factionId, role:m.role, roleName:ROLE_NAMES[m.role] || m.role, contract:!!m.contract, from:m.from, until:m.until || 0, active:m.active !== false };
}
function viewState(s, x){
  if(!x) return { schema:SCHEMA, month:1, factions:[], disputes:[], places:[], treaties:[], player:null, history:[], events:[], stats:{}, ledger:[], facts:[] };
  const factions = Object.keys(x.factions).sort((a, b) => {
    const oa = x.factions[a].isPlayer ? -1 : 0, ob = x.factions[b].isPlayer ? -1 : 0;
    return oa - ob || num(x.factions[b].power, 0) - num(x.factions[a].power, 0) || a.localeCompare(b);
  }).map(id => factionPublic(x, x.factions[id]));
  const disputes = Object.keys(x.disputes).map(id => x.disputes[id]).filter(d => d.stage !== 'closed' && (d.stage !== 'settled' || nowMonth(s) - num(d.settlement && d.settlement.at, 0) < 36))
    .sort((a, b) => num(b.tension, 0) - num(a.tension, 0) || a.id.localeCompare(b.id)).map(d => disputePublic(x, d));
  const places = Object.keys(x.places).map(id => x.places[id]).filter(p => p.kind === 'ferry' || p.ownerId === PLAYER || p.shortage || p.claimantIds.length)
    .map(p => placePublic(x, p));
  const treaties = Object.keys(x.treaties).map(id => x.treaties[id]).filter(t => t.active !== false).map(treatyPublic);
  const memberships = x.player.memberships.filter(m => m.active !== false).map(membershipPublic);
  const player = {
    alive:x.player.alive !== false, leverage:x.player.leverage, lifetime:x.player.lifetime,
    membership:memberships.find(m => m.id === x.player.membershipId) || null, memberships,
    claims:x.player.claims.filter(c => !c.settled).map(c => clone(c)),
    neutralDisputes:Object.keys(x.player.neutral).filter(id => x.player.neutral[id]),
    refusals:Object.keys(x.player.refusals).slice(-24),
    escrow:x.player.escrow.filter(e => e && e.status === 'held').map(e => ({ id:e.id, amount:e.amount, kind:e.kind, disputeId:e.disputeId, treatyId:e.treatyId })),
    retired:!!x.player.retired, combatantCount:Object.keys(x.player.combatants).filter(id => x.player.combatants[id].active !== false).length
  };
  return {
    schema:SCHEMA, version:VERSION, month:nowMonth(s),
    factions, disputes, places:places.slice(0, 40), treaties,
    player, history:x.history.slice(-24).reverse(), events:x.events.slice(-16).reverse(),
    stats:clone(x.stats), ledger:x.ledger.slice(-40).reverse(),
    facts:x.outbox.slice(-24).reverse()
  };
}
function view(s){
  s = stateNow(s);
  return viewState(s, readState(s));
}

function activeTreaty(x, a, b, kind, month, disputeId){
  return Object.keys(x.treaties).map(id => x.treaties[id]).find(t => {
    if(!t || t.active === false) return false;
    if(t.until && t.until < month) return false;
    if(kind && t.kind !== kind) return false;
    if(disputeId && t.disputeId !== disputeId) return false;
    return (t.parties[0] === a && t.parties[1] === b) || (t.parties[0] === b && t.parties[1] === a);
  }) || null;
}
function treatyBetweenAny(x, a, b, month){
  return Object.keys(x.treaties).map(id => x.treaties[id]).find(t => {
    if(!t || t.active === false || (t.until && t.until < month)) return false;
    return ['alliance','non_aggression','peace','guarantee'].indexOf(t.kind) >= 0 &&
      ((t.parties[0] === a && t.parties[1] === b) || (t.parties[0] === b && t.parties[1] === a));
  }) || null;
}

function pushHistory(x, row, max){
  if(!x || !row) return;
  pushCap(x.history, Object.assign({ at:row.at || 0, kind:row.kind || 'event', title:row.title || '', text:row.text || '', ids:arr(row.ids), causeId:row.causeId || '', disputeId:row.disputeId || '' }, row), max || MAX_HISTORY);
}
function addEvent(x, row){
  if(!x || !row) return;
  pushCap(x.events, Object.assign({ at:row.at || 0, kind:row.kind || 'notice', text:row.text || '', causeId:row.causeId || '', disputeId:row.disputeId || '', actorIds:arr(row.actorIds) }, row), 90, true);
}
function addLedger(s, x, entry){
  const old = { id:String(entry.id || ('lg_' + (x.ledger.length + 1) + '_' + hash(seedOf(s) + '|' + x.ledger.length).toString(36))), at:nowMonth(s) };
  pushCap(x.ledger, Object.assign(old, clone(entry)), MAX_LEDGER);
}
function changeRow(list, key, before, after, reason){
  list.push({ key:String(key), before:clone(before), after:clone(after), reason:String(reason || '') });
}
function spendPlayerStones(s, x, amount, reason, causeId){
  const cost = Math.max(0, round(amount, 0));
  if(!cost) return { ok:true, changed:false, cost:0 };
  const before = Math.max(0, round(s.stones, 0));
  if(before < cost) return { ok:false, reason:'灵石不足（需 ' + cost + '）' };
  s.stones = Math.max(0, round(before - cost));
  addLedger(s, x, { kind:'cost', actorId:PLAYER, key:'stones', delta:-cost, before, after:s.stones, source:'player', reason, causeId:causeId || '' });
  return { ok:true, changed:true, cost, before, after:s.stones };
}
function spendLeverage(x, amount, reason){
  const cost = Math.max(0, round(amount, 0));
  const before = Math.max(0, round(x.player.leverage, 0));
  if(cost && before < cost) return { ok:false, reason:'人情筹码不足（需 ' + cost + '）' };
  if(cost) x.player.leverage = Math.max(0, before - cost);
  return { ok:true, changed:!!cost, cost, before, after:x.player.leverage, reason:reason || '' };
}
function gainLeverage(x, amount, reason){
  const before = Math.max(0, round(x.player.leverage, 0));
  x.player.leverage = clamp(before + Math.max(0, round(amount, 0)), 0, 30);
  return { before, after:x.player.leverage, reason:reason || '' };
}
function syncLegacy(s, x){
  if(!s) return;
  const sx = s.v10Sect;
  if(!sx || !sx.world) return;
  const w = sx.world;
  if(!w.factions || typeof w.factions !== 'object' || Array.isArray(w.factions)) w.factions = {};
  if(!Array.isArray(w.order)) w.order = [];
  Object.keys(x.factions).forEach(id => {
    const f = x.factions[id];
    let lf = w.factions[id];
    if(!lf || typeof lf !== 'object'){
      lf = w.factions[id] = {
        id, name:f.name, type:f.type, typeName:f.typeName, worldId:f.worldId, route:f.route,
        relations:{}, allies:[], enemies:[], vassalIds:[]
      };
    }
    lf.id = id; lf.name = f.name; lf.type = f.type; lf.typeName = f.typeName; lf.worldId = f.worldId; lf.route = f.route;
    lf.territory = f.landIds.length;
    lf.power = f.alive ? clamp(round(f.power, 100), 10, 1000000) : Math.max(0, round(f.power, 0));
    lf.wealth = Math.max(0, round(f.resources.treasury + f.resources.grain * 2, 0));
    lf.population = Math.max(0, round(f.population, 0));
    lf.talent = clamp(round(f.talent, 50), 0, 100);
    lf.stability = clamp(round(f.stability, 50), 0, 100);
    lf.ambition = clamp(round(f.ambition, 45), 0, 100);
    lf.alive = !!f.alive;
    lf.overlordId = f.overlordId || '';
    lf.vassalIds = f.vassalIds.slice();
    lf.allies = f.allies.slice();
    lf.enemies = f.enemies.slice();
    lf.warsWon = f.warsWon;
    lf.warsLost = f.warsLost;
    lf.splitFrom = f.splitFrom || '';
    lf.successorId = f.successorId || '';
    lf.fallenAt = f.fallenAt || 0;
    lf.relations = obj(lf.relations);
    f.neighbors.forEach(other => {
      if(x.factions[other]) lf.relations[other] = relationOf(x, id, other, s);
    });
    if(w.order.indexOf(id) < 0) w.order.push(id);
  });
  if(w.stats && typeof w.stats === 'object'){
    const alive = Object.keys(x.factions).map(id => x.factions[id]).filter(f => f && f.alive);
    w.stats.alive = alive.length;
    w.stats.total = Object.keys(x.factions).length;
    w.stats.wars = x.stats.wars || 0;
    w.stats.extinctions = x.stats.fallen || 0;
    w.stats.births = x.stats.splits || 0;
  }
}
function notifyFact(s, x, fact){
  const modules = root.CYOpen && typeof root.CYOpen === 'object' ? root.CYOpen : null;
  if(modules){
    Object.keys(modules).forEach(key => {
      if(key === 'factions') return;
      const api = modules[key];
      if(api && typeof api.consume === 'function'){
        try { api.consume(s, clone(fact)); } catch(_){}
      }
    });
  }
  const C = root.V10Core;
  if(C && typeof C.emit === 'function'){
    try {
      C.emit(s, fact.type, { fact:clone(fact) }, { source:'open-07', dedupeKey:fact.id, log:false });
    } catch(_){}
  }
}
function emitFact(s, x, type, worldId, actorIds, data, signature){
  const month = nowMonth(s);
  const factId = 'f07_' + hash(String(type) + '|' + String(signature || '') + '|' + month).toString(36);
  if(x.emitted[factId] || x.outbox.some(f => f && f.id === factId)) return null;
  const fact = {
    id:factId, type:String(type), month, worldId:String(worldId || ''),
    actorIds:Array.from(new Set(arr(actorIds).map(String).filter(Boolean))),
    data:clone(obj(data))
  };
  x.emitted[factId] = month;
  const keys = Object.keys(x.emitted);
  if(keys.length > 500){
    keys.sort((a, b) => num(x.emitted[a], 0) - num(x.emitted[b], 0));
    keys.slice(0, keys.length - 500).forEach(key => { delete x.emitted[key]; });
  }
  if(type === 'factions.view') x.outbox = x.outbox.filter(f => !f || f.type !== 'factions.view');
  pushCap(x.outbox, fact, MAX_FACTS);
  notifyFact(s, x, fact);
  return fact;
}
function addFact(bucket, fact){
  if(fact) bucket.push(clone(fact));
}
function maybeEmitViewFact(s, x){
  const pub = publicViewSnapshot(s, x);
  const stable = Object.assign({}, pub);
  delete stable.month;
  const sig = hash(JSON.stringify(stable)).toString(36);
  if(x.publicViewSig === sig) return 0;
  x.publicViewSig = sig;
  x.publicViewAt = nowMonth(s);
  const factData = {
    signature:sig,
    month:pub.month,
    counts:{
      factions:pub.factions.length,
      places:pub.places.length,
      disputes:pub.disputes.length,
      treaties:pub.treaties.length
    },
    disputes:pub.disputes.slice(0, 12).map(d => ({
      id:d.id, title:d.title, placeId:d.placeId, stage:d.stage, tension:d.tension,
      claimantId:d.claimantId, defenderId:d.defenderId, warId:d.warId
    })),
    placeAlerts:pub.places.filter(p => p.shortage || !p.open).slice(0, 12).map(p => ({
      id:p.id, name:p.name, worldId:p.worldId, open:p.open, shortage:p.shortage, ownerId:p.ownerId
    })),
    treaties:pub.treaties.slice(0, 8).map(t => ({
      id:t.id, kind:t.kind, parties:t.parties, until:t.until, disputeId:t.disputeId
    }))
  };
  const fact = emitFact(s, x, 'factions.view', 'all', [],
    factData, 'view|' + sig);
  return fact ? 1 : 0;
}

function ensureStock(f, key, amount){
  const before = Math.max(0, round(f.resources[key], 0));
  const take = Math.min(before, Math.max(0, round(amount, 0)));
  if(take > 0) f.resources[key] = Math.max(0, before - take);
  return take;
}
function addStock(f, key, amount){
  f.resources[key] = Math.max(0, round(f.resources[key], 0) + Math.max(0, round(amount, 0)));
  return f.resources[key];
}
function reserveTroops(f, requested){
  const spare = Math.max(0, round(f.military.troops - f.military.deployed, 0));
  const take = Math.min(spare, Math.max(0, round(requested, 0)));
  if(take > 0) f.military.deployed = Math.min(f.military.troops, f.military.deployed + take);
  return take;
}
function returnTroops(f, amount){
  const back = Math.min(Math.max(0, round(amount, 0)), Math.max(0, round(f.military.deployed, 0)));
  f.military.deployed = Math.max(0, round(f.military.deployed - back, 0));
  return back;
}
function killTroops(f, amount){
  const loss = Math.min(Math.max(0, round(amount, 0)), Math.max(0, round(f.military.troops, 0)));
  f.military.troops = Math.max(0, round(f.military.troops - loss, 0));
  f.military.deployed = Math.min(f.military.troops, Math.max(0, round(f.military.deployed - loss, 0)));
  f.population = Math.max(0, round(f.population - Math.ceil(loss * 0.35), 0));
  return loss;
}
function refreshPlaceRoutes(x, p){
  const blocked = [];
  Object.keys(x.embargoes).forEach(id => {
    const e = x.embargoes[id];
    if(!e || e.active === false) return;
    if(e.placeIds.length && e.placeIds.indexOf(p.id) >= 0) blocked.push(e.id);
  });
  p.routes.forEach(r => {
    const ownBlocked = p.blockedBy.concat(blocked).filter((v, i, list) => v && list.indexOf(v) === i);
    const manual = (r.blockedBy || []).filter(id => !x.embargoes[id]);
    r.blockedBy = ownBlocked.concat(manual).filter((v, i, list) => v && list.indexOf(v) === i);
    r.open = r.blockedBy.length === 0;
  });
  p.blockedBy = blocked.filter((v, i, list) => list.indexOf(v) === i);
}
function routeOpenFor(x, place){
  if(!place) return true;
  if(place.blockedBy && place.blockedBy.length) return false;
  return place.routes.length ? place.routes.some(r => r && r.open !== false) : true;
}
function routeStatusFor(x, placeId){
  const p = x && x.places && x.places[placeId];
  if(!p) return { placeId, open:false, routes:[] };
  return { placeId, open:routeOpenFor(x, p), routes:p.routes.map(r => ({ id:r.id, name:r.name, open:r.open !== false, blockedBy:r.blockedBy.slice() })) };
}
function addRouteHistory(p, row){
  if(!Array.isArray(p.history)) p.history = [];
  pushCap(p.history, Object.assign({ at:0, kind:'route', text:'' }, row), 24);
}
function createEmbargo(s, x, opts, changes, facts){
  opts = obj(opts);
  const issuerId = String(opts.issuerId || '');
  const targetId = String(opts.targetId || '');
  const placeIds = arr(opts.placeIds).map(String).filter(id => x.places[id]);
  if(!issuerId || !targetId || issuerId === targetId) return { ok:false, reason:'禁运双方无效' };
  if((issuerId !== PLAYER && (!x.factions[issuerId] || !x.factions[issuerId].alive)) || !x.factions[targetId] || !x.factions[targetId].alive) return { ok:false, reason:'禁运对象已经不存在' };
  const id = String(opts.id || ('emb_' + issuerId + '_' + targetId + '_' + nowMonth(s)));
  if(x.embargoes[id]) return { ok:false, reason:'这项封锁仍在生效', duplicate:true };
  const month = nowMonth(s);
  const until = Math.max(month + 1, round(opts.until, month + Number(opts.months || 12)));
  const row = x.embargoes[id] = {
    id, kind:String(opts.kind || 'embargo'), issuerId, targetId, placeIds,
    from:month, until, active:true, causeId:String(opts.causeId || ''), disputeId:String(opts.disputeId || ''),
    routeIds:arr(opts.routeIds).map(String), reason:String(opts.reason || '封锁商路')
  };
  placeIds.forEach(pid => {
    const p = x.places[pid];
    addUnique(p.blockedBy, id, 12);
    refreshPlaceRoutes(x, p);
    const status = routeStatusFor(x, pid);
    addRouteHistory(p, { at:month, kind:'blockade', text:row.reason + '，' + (status.open ? '仍有支路开放。' : '通路关闭。'), causeId:row.causeId, embargoId:id });
    const fact = emitFact(s, x, 'factions.embargo', p.worldId, [issuerId, targetId],
      { embargoId:id, issuerId, targetId, placeId:pid, active:true, open:status.open, routes:status.routes, causeId:row.causeId, disputeId:row.disputeId, reason:row.reason },
      'start|' + id + '|' + pid);
    addFact(facts, fact);
  });
  if(issuerId !== PLAYER) changeRelation(x, issuerId, targetId, -12);
  x.stats.embargoes = (x.stats.embargoes || 0) + 1;
  syncLegacy(s, x);
  return { ok:true, embargo:row, changes, facts };
}
function expireEmbargoes(s, x, month, changes, facts){
  let changed = 0;
  Object.keys(x.embargoes).forEach(id => {
    const e = x.embargoes[id];
    if(!e || e.active === false || e.until > month) return;
    e.active = false;
    e.endedAt = month;
    e.placeIds.forEach(pid => {
      const p = x.places[pid];
      if(!p) return;
      removeValue(p.blockedBy, id);
      refreshPlaceRoutes(x, p);
      const status = routeStatusFor(x, pid);
      addRouteHistory(p, { at:month, kind:'reopen', text:'封锁到期，' + (status.open ? '通路重开。' : '仍有其他封锁。'), causeId:e.causeId, embargoId:id });
      const fact = emitFact(s, x, 'factions.embargo', p.worldId, [e.issuerId, e.targetId],
        { embargoId:id, issuerId:e.issuerId, targetId:e.targetId, placeId:pid, active:false, open:status.open, routes:status.routes, causeId:e.causeId, disputeId:e.disputeId, reason:'封锁到期' },
        'end|' + id + '|' + pid);
      addFact(facts, fact);
    });
    changed++;
  });
  return changed;
}

function signTreaty(s, x, opts, changes, facts){
  opts = obj(opts);
  const parties = Array.from(new Set(arr(opts.parties).map(String).filter(Boolean)));
  if(parties.length !== 2) return { ok:false, reason:'盟约必须有两方' };
  if(!x.factions[parties[0]] || !x.factions[parties[1]]) return { ok:false, reason:'盟约一方不存在' };
  const kind = String(opts.kind || 'non_aggression');
  const month = nowMonth(s);
  const disputeId = String(opts.disputeId || '');
  const causeId = String(opts.causeId || '');
  const existing = Object.keys(x.treaties).map(id => x.treaties[id]).find(t => t && t.active !== false && t.kind === kind && t.disputeId === disputeId &&
    t.parties.length === 2 && parties.every(p => t.parties.indexOf(p) >= 0));
  if(existing) return { ok:false, duplicate:true, reason:'这项盟约已经存在', treaty:existing };
  const id = String(opts.id || ('tr_' + kind + '_' + parties.join('_') + '_' + month + '_' + (hash(disputeId + '|' + causeId).toString(36))));
  const term = Math.max(6, round(opts.months, 60));
  const t = x.treaties[id] = {
    id, kind, parties, from:month, until:month + term, active:true,
    guarantor:String(opts.guarantor || ''), disputeId, causeId,
    terms:clone(obj(opts.terms)), status:String(opts.status || 'active'), escrowId:String(opts.escrowId || '')
  };
  const a = x.factions[parties[0]], b = x.factions[parties[1]];
  if(kind === 'alliance'){
    addUnique(a.allies, b.id, 24); addUnique(b.allies, a.id, 24);
    removeValue(a.enemies, b.id); removeValue(b.enemies, a.id);
    changeRelation(x, a.id, b.id, 25);
  } else if(kind === 'vassal'){
    b.overlordId = a.id;
    addUnique(a.vassalIds, b.id, 20);
    changeRelation(x, a.id, b.id, 12);
  } else if(kind === 'peace' || kind === 'guarantee' || kind === 'non_aggression'){
    removeValue(a.enemies, b.id); removeValue(b.enemies, a.id);
    changeRelation(x, a.id, b.id, kind === 'peace' ? 14 : 8);
  }
  x.stats.treaties = (x.stats.treaties || 0) + 1;
  pushHistory(x, { at:month, kind:'treaty', title:'盟约：' + a.name + '与' + b.name, text:(opts.text || ('双方签下' + kind + '盟约。')), ids:parties, causeId, disputeId }, MAX_HISTORY);
  const fact = emitFact(s, x, 'factions.treaty', a.worldId, parties.concat(opts.guarantor ? [opts.guarantor] : []),
    { treatyId:id, kind, parties, guarantor:t.guarantor, active:true, until:t.until, disputeId, causeId, status:t.status, terms:t.terms },
    'sign|' + id);
  addFact(facts, fact);
  changeRow(changes, 'treaties.' + id, null, clone(t), opts.text || '缔结盟约');
  syncLegacy(s, x);
  return { ok:true, treaty:t };
}
function settleDispute(s, x, dispute, opts, changes, facts){
  if(!dispute) return { ok:false, reason:'争端不存在' };
  if(dispute.stage === 'settled') return { ok:false, duplicate:true, reason:'争端已经了结' };
  opts = obj(opts);
  const month = nowMonth(s);
  const kind = String(opts.treatyKind || 'peace');
  const guarantor = String(opts.guarantor || '');
  const held = opts.escrowId || '';
  const result = signTreaty(s, x, {
    kind, parties:[dispute.claimantId, dispute.defenderId], months:72, guarantor,
    disputeId:dispute.id, causeId:dispute.causeId, escrowId:held,
    text:opts.text || '双方接受有担保的停战安排。',
    terms:Object.assign({}, obj(opts.terms), { mediated:!!opts.mediated, method:String(opts.method || 'negotiation'), evidence:!!opts.evidence, held:!!held })
  }, changes, facts);
  dispute.stage = 'settled';
  dispute.settlement = {
    at:month, kind:String(opts.method || 'negotiation'), mediatedBy:String(opts.mediator || ''),
    guarantor, treatyId:result.treaty ? result.treaty.id : '', evidence:!!opts.evidence,
    terms:clone(obj(opts.terms)), causeId:dispute.causeId
  };
  dispute.reopenAt = month + 72;
  dispute.warId = '';
  dispute.history.push({ at:month, kind:'settled', text:opts.text || '争端以盟约暂时落幕。', causeId:dispute.causeId });
  trim(dispute.history, 30);
  if(dispute.placeId){
    const p = x.places[dispute.placeId];
    if(p){
      p.causeIds = Array.from(new Set(p.causeIds.concat([dispute.causeId]))).slice(-24);
      p.routes.forEach(r => {
        r.blockedBy = r.blockedBy.filter(id => {
          const e = x.embargoes[id];
          return e && e.active !== false && e.disputeId !== dispute.id;
        });
      });
      refreshPlaceRoutes(x, p);
      const status = routeStatusFor(x, p.id);
      addRouteHistory(p, { at:month, kind:'settlement', text:opts.text || '争端了结，渡口恢复通行。', causeId:dispute.causeId, disputeId:dispute.id });
      const rf = emitFact(s, x, 'factions.embargo', p.worldId, [dispute.claimantId, dispute.defenderId],
        { embargoId:'settlement:' + dispute.id, issuerId:dispute.defenderId, targetId:dispute.claimantId, active:false, placeId:p.id, open:status.open, routes:status.routes, causeId:dispute.causeId, disputeId:dispute.id, reason:'争端了结' },
        'settle-open|' + dispute.id + '|' + status.open);
      addFact(facts, rf);
    }
  }
  x.stats.mediations = (x.stats.mediations || 0) + (opts.method === 'mediation' ? 1 : 0);
  syncLegacy(s, x);
  return { ok:true, duplicate:!!result.duplicate, settlement:clone(dispute.settlement), treaty:result.treaty ? clone(result.treaty) : null };
}

function reconcileTransfers(s, x, month, changes, facts){
  let changed = 0;
  Object.keys(x.treaties).forEach(id => {
    const t = x.treaties[id];
    if(!t || t.active === false) return;
    if(t.until && t.until < month){
      t.active = false; t.endedAt = month; t.status = 'expired';
      if(t.kind === 'vassal'){
        t.parties.forEach((pid, idx) => {
          const other = x.factions[t.parties[1 - idx]];
          if(other && other.overlordId === pid){ other.overlordId = ''; removeValue(x.factions[pid].vassalIds, other.id); }
        });
      }
      if(t.kind === 'guarantee' && t.escrowId){
        const esc = x.player.escrow.find(row => row && row.id === t.escrowId && row.status === 'held');
        if(esc && x.player.alive){
          esc.status = 'returned'; esc.returnedAt = month;
          const before = Math.max(0, round(s.stones, 0));
          s.stones = Math.max(0, round(before + esc.amount, 0));
          addLedger(s, x, { id:'escreturn_' + esc.id, kind:'transfer', actorId:PLAYER, key:'stones', delta:esc.amount, before, after:s.stones, source:esc.id, dest:PLAYER, reason:'担保期满且未破约，押金原额退回', causeId:esc.disputeId });
          changes.push({ key:'player.escrow.' + esc.id + '.status', before:'held', after:'returned', reason:'担保期满退回' });
        } else if(esc && !x.player.alive){
          esc.status = 'settled'; esc.settledAt = month;
        }
      }
      const fact = emitFact(s, x, 'factions.treaty', x.factions[t.parties[0]] ? x.factions[t.parties[0]].worldId : '', t.parties.concat(t.guarantor ? [t.guarantor] : []),
        { treatyId:id, kind:t.kind, parties:t.parties, active:false, until:t.until, disputeId:t.disputeId, causeId:t.causeId, status:'expired' }, 'expire|' + id);
      addFact(facts, fact);
      changes.push({ key:'treaties.' + id + '.active', before:true, after:false, reason:'盟约到期' });
      changed++;
    }
  });
  return changed;
}

function placeTax(p){
  const base = p.kind === 'ferry' ? 5 : p.kind === 'market' ? 4 : p.kind === 'mine' ? 3 : p.kind === 'field' ? 2 : 2;
  return Math.max(0, round(base * (0.55 + p.prosperity / 140)));
}
function placeGrain(p){
  if(p.kind === 'field') return Math.max(1, round(2 + p.prosperity / 45));
  if(p.kind === 'seat' || p.kind === 'frontier') return p.prosperity > 55 ? 2 : 1;
  return 0;
}
function tickFactionEconomy(s, x, f, month){
  if(!f.alive) return 0;
  let changed = 0;
  let tax = 0, grainGain = 0;
  f.landIds.forEach(pid => {
    const p = x.places[pid];
    if(!p || p.ownerId !== f.id) return;
    const open = routeOpenFor(x, p);
    const before = p.prosperity;
    if(open && p.blockedBy.length === 0) p.prosperity = clamp(p.prosperity + (f.stability >= 55 ? 1 : 0) - (p.population > 600 ? 1 : 0), 0, 100);
    else p.prosperity = clamp(p.prosperity - 2, 0, 100);
    if(p.prosperity !== before) changed++;
    tax += Math.max(1, round(placeTax(p) * (open ? 1 : 0.35)));
    grainGain += placeGrain(p);
    if(p.medicineStock <= 0){
      if(!p.shortage){ p.shortage = true; changed++; }
    } else if(p.medicineStock >= p.medicineNeed && p.shortage){ p.shortage = false; changed++; }
  });
  f.resources.treasury = Math.max(0, round(f.resources.treasury + tax, 0));
  f.resources.grain = Math.max(0, round(f.resources.grain + grainGain, 0));
  if(month % 3 === 0){
    const medGain = Math.max(0, round(f.landIds.length * 0.7 + f.population / 2200, 0));
    f.resources.medicine = Math.max(0, round(f.resources.medicine + medGain, 0));
  }
  const grainNeed = Math.max(1, Math.ceil(f.population / 650) + Math.ceil(f.military.troops / 130));
  const paid = Math.min(f.resources.grain, grainNeed);
  f.resources.grain = Math.max(0, round(f.resources.grain - paid, 0));
  if(paid < grainNeed){
    f.stability = clamp(f.stability - 2, 0, 100);
    f.military.morale = clamp(f.military.morale - 3, 0, 100);
    const loss = Math.min(Math.max(1, grainNeed - paid), f.military.troops > 2 ? 2 : 0);
    if(loss) killTroops(f, loss);
    changed++;
  } else {
    f.stability = clamp(f.stability + (f.stability < 55 && f.legitimacy > 45 ? 1 : 0), 0, 100);
  }
  f.landIds.forEach(pid => {
    const p = x.places[pid];
    if(!p || p.ownerId !== f.id) return;
    const use = month % 2 === 0 ? 1 : 0;
    p.medicineStock = Math.max(0, round(p.medicineStock - use, 0));
    if(p.medicineStock < p.medicineNeed && f.resources.medicine > 0){
      const send = Math.min(f.resources.medicine, Math.max(1, p.medicineNeed - p.medicineStock));
      f.resources.medicine = Math.max(0, round(f.resources.medicine - send, 0));
      p.medicineStock = Math.max(0, round(p.medicineStock + send, 0));
      addLedger(s, x, { kind:'transfer', actorId:f.id, key:'medicine', delta:send, before:null, after:p.medicineStock, source:f.id, dest:p.id, reason:'调药补缺', ref:p.id });
      changed++;
    }
    if(p.medicineStock < p.medicineNeed && !p.shortage){
      p.shortage = true;
      p.causeIds = Array.from(new Set(p.causeIds.concat(['scarcity_' + p.worldId]))).slice(-24);
      addRouteHistory(p, { at:month, kind:'medicine', text:'药铺库存见底，城中开始缺药。', causeId:'scarcity_' + p.worldId });
      changed++;
    } else if(p.medicineStock >= p.medicineNeed && p.shortage){ p.shortage = false; changed++; }
  });
  const growth = f.resources.grain > 20 && f.stability > 60 && f.landIds.length ? 0.002 : 0;
  f.population = Math.min(100000000, Math.max(0, round(f.population * (1 + growth), 0)));
  f.resources.recruits = Math.min(Math.max(20, round(f.population * 0.08)), f.resources.recruits + Math.max(0, round(f.population * 0.0012, 0)));
  f.legitimacy = clamp(f.legitimacy + (f.stability >= 60 && f.resources.grain > 8 ? 1 : -1), 0, 100);
  const landScore = f.landIds.reduce((sum, pid) => {
    const p = x.places[pid];
    return sum + (p && p.ownerId === f.id ? p.prosperity + p.population * 0.05 + p.fortification * 0.25 : 0);
  }, 0);
  const targetPower = Math.max(10, round(40 + landScore + f.military.troops * 0.5 + f.resources.treasury * 0.08 + f.stability * 0.5));
  if(Math.abs(targetPower - f.power) >= 3){
    f.power = clamp(round(f.power * 0.84 + targetPower * 0.16, f.power), 10, 1000000);
    changed++;
  }
  let threat = 0;
  f.neighbors.forEach(id => {
    const other = x.factions[id];
    if(!other || !other.alive || other.worldId !== f.worldId) return;
    const rel = relationOf(x, f.id, other.id, s);
    threat = Math.max(threat, (other.power - f.power) / Math.max(60, f.power) * 38 + Math.max(0, -rel) * 0.48);
  });
  threat = clamp(round(threat + (f.enemies.length ? 12 : 0)), 0, 100);
  if(threat !== f.threat){ f.threat = threat; changed++; }
  return changed;
}

function updateInternal(s, x, f, month){
  const int = f.internal;
  if(!int || !arr(int.factions).length) return 0;
  const overextension = Math.max(0, f.landIds.length - (4 + Math.floor(f.legitimacy / 35)));
  const pressure = (55 - f.stability) * 0.25 + (60 - f.legitimacy) * 0.12 + (f.resources.grain <= 2 ? 8 : 0) +
    overextension * 2 + (f.threat > 60 ? 4 : 0) + (f.military.deployed > 0 ? 2 : 0);
  const before = int.tension;
  int.tension = clamp(round(int.tension + pressure * 0.12 - (f.stability > 65 ? 1 : 0)), 0, 100);
  if(month - int.lastShift >= 4){
    int.factions.forEach((faction, idx) => {
      const direction = (unit(seedOf(s), 'internal|' + f.id + '|' + idx + '|' + Math.floor(month / 4)) < 0.5) ? -1 : 1;
      faction.influence = clamp(faction.influence + direction * (1 + Math.floor(unit(seedOf(s), 'ifv|' + f.id + '|' + month) * 3)), 5, 85);
      faction.loyalty = clamp(faction.loyalty + (int.tension > 65 ? -2 : 1), 10, 95);
    });
    int.lastShift = month;
  }
  return int.tension !== before ? 1 : 0;
}

function recruitTalent(s, x, f, month){
  if(f.resources.treasury < 18 || f.stability < 43 || f.notables.length >= 10) return 0;
  if(unit(seedOf(s), 'recruit|' + f.id + '|' + month) > 0.16) return 0;
  const id = 'tal_' + f.id + '_' + (f.notables.length + 1);
  if(f.notables.some(row => row.id === id)) return 0;
  const before = f.resources.treasury;
  f.resources.treasury = Math.max(0, round(before - 12, 0));
  f.notables.push({ id, name:nameFor(seedOf(s), hash(id) % 131), role:['客卿','谋士','渡使'][f.notables.length % 3], joinedAt:month, ideology:f.ideology.values[f.notables.length % f.ideology.values.length] });
  f.talent = clamp(f.talent + 2, 0, 100);
  f.legitimacy = clamp(f.legitimacy + 1, 0, 100);
  addLedger(s, x, { kind:'cost', actorId:f.id, key:'treasury', delta:-12, before, after:f.resources.treasury, source:f.id, reason:'招贤礼聘', ref:id });
  pushHistory(x, { at:month, kind:'talent', title:f.name + '招贤', text:f.name + '以礼聘入一位' + f.notables[f.notables.length - 1].role + '。', ids:[f.id] }, MAX_HISTORY);
  return 1;
}
function maybeExpandFrontier(s, x, f, month, facts){
  if(f.landIds.length >= 7 || f.stability < 62 || f.internal.tension > 52 || f.resources.treasury < 22 || f.resources.grain < 14) return 0;
  if(unit(seedOf(s), 'expand|' + f.id + '|' + month) > 0.08) return 0;
  const placeId = Object.keys(x.places).find(pid => {
    const p = x.places[pid];
    return p.worldId === f.worldId && p.kind === 'frontier' && !p.ownerId;
  });
  if(!placeId) return 0;
  const p = x.places[placeId];
  f.resources.treasury = Math.max(0, round(f.resources.treasury - 18, 0));
  f.resources.grain = Math.max(0, round(f.resources.grain - 8, 0));
  const before = p.ownerId;
  p.ownerId = f.id; p.controlSince = month; p.prosperity = Math.min(100, p.prosperity + 8);
  p.causeIds = p.causeIds.concat('settle_' + month);
  f.landIds.push(p.id);
  pushHistory(x, { at:month, kind:'land', title:f.name + '开垦新地', text:f.name + '派人进入' + p.name + '，在无主边地立起界碑。', ids:[f.id], causeId:'settle_' + month }, MAX_HISTORY);
  addFact(facts || [], emitFact(s, x, 'factions.controlChanged', p.worldId, [f.id],
    { placeId:p.id, previousOwnerId:before, ownerId:f.id, causeId:'settle_' + month, disputeId:'', reason:'开垦无主边地' }, 'settle|' + p.id + '|' + month));
  syncLegacy(s, x);
  return 1;
}
function maybeAlliance(s, x, f, month, changes, facts){
  if(f.threat < 42) return 0;
  const otherId = f.neighbors.find(id => {
    const other = x.factions[id];
    if(!other || !other.alive || other.id === f.id || other.worldId !== f.worldId) return false;
    if(other.overlordId === f.id || f.overlordId === other.id) return false;
    if(treatyBetweenAny(x, f.id, other.id, month)) return false;
    if(f.enemies.indexOf(other.id) >= 0 || other.enemies.indexOf(f.id) >= 0) return false;
    return relationOf(x, f.id, other.id, s) >= 8;
  });
  if(!otherId) return 0;
  if(unit(seedOf(s), 'ally|' + f.id + '|' + otherId + '|' + month) > 0.2) return 0;
  const res = signTreaty(s, x, { kind:'alliance', parties:[f.id, otherId], months:60, text:f.name + '与' + x.factions[otherId].name + '面对共同威胁，互派使者结盟。' }, changes, facts);
  return res.ok ? 1 : 0;
}
function maybeEmbargo(s, x, f, month, changes, facts){
  if(f.aggression < 0.5 || f.resources.treasury < 6) return 0;
  const d = Object.keys(x.disputes).map(id => x.disputes[id]).find(row => row && row.stage === 'standoff' && (row.claimantId === f.id || row.defenderId === f.id));
  if(!d || !d.placeId) return 0;
  const targetId = d.claimantId === f.id ? d.defenderId : d.claimantId;
  if(Object.keys(x.embargoes).some(id => x.embargoes[id].active !== false && x.embargoes[id].disputeId === d.id && x.embargoes[id].issuerId === f.id)) return 0;
  if(unit(seedOf(s), 'embargo|' + d.id + '|' + month) > 0.3) return 0;
  const res = createEmbargo(s, x, { issuerId:f.id, targetId, placeIds:[d.placeId], months:9, kind:'blockade', causeId:d.causeId, disputeId:d.id, reason:f.name + '以查禁走私为名封锁渡口' }, changes, facts);
  return res.ok ? 1 : 0;
}
function splitFaction(s, x, parent, month, changes, facts){
  if(!parent.alive || parent.landIds.length < 2) return 0;
  const index = parent.landIds.length - 1;
  const placeId = parent.landIds[index];
  const place = x.places[placeId];
  if(!place) return 0;
  const id = 'spl_' + parent.id + '_' + (x.stats.splits + 1);
  if(x.factions[id]) return 0;
  const share = 0.28;
  const child = makeFaction(s, x, {
    id, name:parent.name + '·分脉', type:parent.type, typeName:parent.typeName, worldId:parent.worldId, route:parent.route,
    power:Math.max(40, round(parent.power * 0.28)), territory:1, wealth:round(parent.wealth * 0.25),
    population:Math.max(30, round(parent.population * 0.22)), talent:parent.talent,
    stability:clamp(parent.stability + 12, 20, 80), ambition:clamp(parent.ambition + 12, 20, 100),
    alive:true, aggression:parent.aggression, growth:parent.growth, buildingLevel:Math.max(1, parent.buildingLevel - 1),
    trait:'split', splitFrom:parent.id, parentId:parent.id, foundedAt:month
  });
  parent.landIds.splice(index, 1);
  child.landIds = [placeId];
  place.ownerId = id;
  place.claimantIds = [parent.id, id];
  place.controlSince = month;
  const tTake = Math.min(parent.resources.treasury, round(parent.resources.treasury * share));
  const gTake = Math.min(parent.resources.grain, round(parent.resources.grain * share));
  const aTake = Math.min(parent.resources.arms, round(parent.resources.arms * share));
  parent.resources.treasury -= tTake; child.resources.treasury += tTake;
  parent.resources.grain -= gTake; child.resources.grain += gTake;
  parent.resources.arms -= aTake; child.resources.arms += aTake;
  const troops = Math.min(Math.max(0, parent.military.troops - parent.military.deployed), round(parent.military.troops * 0.22));
  parent.military.troops = Math.max(0, parent.military.troops - troops);
  child.military.troops = troops;
  child.population = Math.max(0, round(parent.population * 0.22));
  parent.population = Math.max(1, round(parent.population * 0.78));
  parent.stability = clamp(parent.stability + 4, 0, 100);
  parent.internal.tension = clamp(parent.internal.tension - 18, 0, 100);
  child.internal.tension = 22;
  x.relations[pairKey(parent.id, id)] = -32;
  child.neighbors = [parent.id].concat(child.neighbors).slice(0, 5);
  addUnique(parent.neighbors, id, 8);
  parent.splitFrom = '';
  x.stats.splits = (x.stats.splits || 0) + 1;
  const causeId = 'split_' + id;
  pushHistory(x, { at:month, kind:'split', title:parent.name + '分裂', text:parent.name + '内斗失控，' + child.name + '带走' + place.name + '另立山门。', ids:[parent.id, id], causeId }, MAX_HISTORY);
  const fact = emitFact(s, x, 'factions.controlChanged', place.worldId, [parent.id, id],
    { placeId, previousOwnerId:parent.id, ownerId:id, causeId, disputeId:'', reason:'内部派系分裂' }, 'split|' + id);
  addFact(facts, fact);
  changeRow(changes, 'factions.' + id, null, { id, parentId:parent.id, placeId }, '势力分裂');
  syncLegacy(s, x);
  return 1;
}
function migrateFaction(s, x, f, month, changes, facts){
  if(!f.alive || f.resources.grain < 10 || f.resources.treasury < 6) return 0;
  const placeId = Object.keys(x.places).find(pid => {
    const p = x.places[pid];
    return p.worldId !== f.worldId && p.kind === 'frontier' && !p.ownerId;
  }) || Object.keys(x.places).find(pid => {
    const p = x.places[pid];
    return p.worldId === f.worldId && p.kind === 'frontier' && !p.ownerId;
  });
  if(!placeId) return 0;
  const oldWorld = f.worldId;
  const p = x.places[placeId];
  f.resources.grain = Math.max(0, round(f.resources.grain - 8, 0));
  f.resources.treasury = Math.max(0, round(f.resources.treasury - 5, 0));
  p.ownerId = f.id; p.controlSince = month; p.causeIds = p.causeIds.concat('migrate_' + month);
  f.landIds.push(p.id);
  f.worldId = p.worldId;
  f.stability = clamp(f.stability - 5, 0, 100);
  f.history.push({ at:month, kind:'migrate', text:f.name + '从' + worldName(oldWorld) + '迁往' + worldName(p.worldId) + '，在' + p.name + '落脚。' });
  pushHistory(x, { at:month, kind:'migrate', title:f.name + '举宗迁徙', text:f.name + '避开旧地战火，带着族人迁往' + p.name + '。', ids:[f.id], causeId:'migrate_' + f.id + '_' + month }, MAX_HISTORY);
  const fact = emitFact(s, x, 'factions.controlChanged', p.worldId, [f.id],
    { placeId, previousOwnerId:'', ownerId:f.id, causeId:'migrate_' + f.id + '_' + month, disputeId:'', reason:f.name + '迁入边地', migrationFrom:oldWorld }, 'migrate|' + f.id + '|' + placeId);
  addFact(facts, fact);
  changeRow(changes, 'factions.' + f.id + '.worldId', oldWorld, p.worldId, '举宗迁徙');
  syncLegacy(s, x);
  return 1;
}
function collapseFaction(s, x, f, month, changes, facts){
  if(!f || !f.alive) return 0;
  f.alive = false; f.status = 'fallen'; f.fallenAt = month;
  f.stability = 0; f.legitimacy = 0; f.military.troops = 0; f.military.deployed = 0;
  f.offices.forEach(office => {
    if(!office || office.vacant) return;
    office.vacant = true; office.vacantSince = month; office.causeId = 'fall_' + f.id;
    f.positionLosses.push({ officeId:office.id, personId:office.personId, name:office.name, role:office.role, at:month, causeId:'fall_' + f.id, disputeId:'', warId:'' });
  });
  trim(f.positionLosses, 30);
  Object.keys(x.treaties).forEach(id => {
    const t = x.treaties[id];
    if(!t || t.active === false || t.parties.indexOf(f.id) < 0) return;
    t.active = false; t.endedAt = month; t.status = 'ended';
    emitFact(s, x, 'factions.treaty', f.worldId, t.parties.concat(t.guarantor ? [t.guarantor] : []),
      { treatyId:id, kind:t.kind, parties:t.parties.slice(), active:false, until:t.until, disputeId:t.disputeId || '', causeId:'fall_' + f.id, status:'ended' },
      'fall-treaty|' + id);
  });
  Object.keys(x.factions).forEach(pid => {
    const other = x.factions[pid];
    if(!other) return;
    removeValue(other.allies, f.id);
    removeValue(other.enemies, f.id);
    removeValue(other.vassalIds, f.id);
    if(other.overlordId === f.id) other.overlordId = '';
  });
  f.allies = []; f.enemies = []; f.vassalIds = []; f.overlordId = '';
  const claims = f.landIds.slice();
  f.landIds.forEach(pid => {
    const p = x.places[pid];
    if(p && p.ownerId === f.id){
      p.ownerId = '';
      p.prosperity = Math.max(0, p.prosperity - 16);
      p.shortage = true;
      p.causeIds = Array.from(new Set(p.causeIds.concat(['fall_' + f.id]))).slice(-24);
      addRouteHistory(p, { at:month, kind:'collapse', text:f.name + '政权崩解，' + p.name + '暂成无主之地。', causeId:'fall_' + f.id });
    }
  });
  f.landIds = [];
  f.reconstruction.claimPlaceIds = Array.from(new Set(claims.concat(f.reconstruction.claimPlaceIds))).slice(0, 8);
  f.reconstruction.fund = Math.max(f.reconstruction.fund, round(f.resources.treasury + f.resources.grain * 2));
  f.reconstruction.exiles = Math.max(30, round(f.population * 0.35));
  f.reconstruction.eligibleAt = month + 9;
  x.stats.fallen = (x.stats.fallen || 0) + 1;
  pushHistory(x, { at:month, kind:'fall', title:f.name + '衰亡', text:f.name + '在军败、缺粮与内斗中失去最后的地盘，宗庙暂成废墟。', ids:[f.id], causeId:'fall_' + f.id }, MAX_HISTORY);
  changeRow(changes, 'factions.' + f.id + '.alive', true, false, '势力衰亡');
  Object.keys(x.player.memberships).forEach(key => {
    const m = x.player.memberships[key];
    if(m && m.factionId === f.id && m.active !== false){
      m.active = false; m.endedAt = month; m.endReason = 'fallen';
      if(x.player.membershipId === m.id) x.player.membershipId = '';
    }
  });
  syncLegacy(s, x);
  return 1;
}
function rebuildFaction(s, x, f, sponsorId, month, changes, facts){
  if(!f || f.alive) return { ok:false, reason:'这座势力仍在延续' };
  const r = f.reconstruction;
  if(r.eligibleAt && month < r.eligibleAt) return { ok:false, reason:'流亡者尚未重新集结（最早第 ' + r.eligibleAt + ' 月）' };
  if(r.fund < 30) return { ok:false, reason:'复国资金不足（需 30）' };
  const sponsor = x.factions[sponsorId];
  if(!sponsor || !sponsor.alive || sponsor.id === f.id) return { ok:false, reason:'缺少可提供庇护的复国赞助者' };
  const grain = Math.min(sponsor.resources.grain, 8);
  if(grain < 4) return { ok:false, reason:sponsor.name + '拿不出可供流亡者的口粮' };
  let place = r.claimPlaceIds.map(id => x.places[id]).find(p => p && !p.ownerId) ||
    Object.keys(x.places).map(id => x.places[id]).find(p => p && !p.ownerId && p.worldId === f.worldId);
  if(!place){
    place = x.places[Object.keys(x.places).find(id => x.places[id].worldId === f.worldId && x.places[id].kind === 'frontier' && !x.places[id].ownerId)];
  }
  if(!place) return { ok:false, reason:'旧地已被尽数占据，眼下没有可复立的落脚点' };
  const fund = Math.min(r.fund, 30);
  r.fund -= fund;
  sponsor.resources.grain -= grain;
  sponsor.resources.treasury = Math.max(0, round(sponsor.resources.treasury - 6, 0));
  place.ownerId = f.id; place.controlSince = month; place.shortage = false; place.prosperity = 26;
  place.causeIds = place.causeIds.concat('restore_' + f.id);
  f.alive = true; f.status = 'restored'; f.restoredAt = month; f.fallenAt = 0;
  f.worldId = place.worldId; f.landIds = [place.id];
  f.resources.treasury = Math.max(8, round(f.resources.treasury + fund * 0.5, 0));
  f.resources.grain = Math.max(0, round(f.resources.grain + grain, 0));
  f.resources.arms = Math.max(4, round(f.resources.arms + 2, 0));
  f.military.troops = Math.min(Math.max(6, round(r.exiles * 0.12, 0)), 120);
  f.military.deployed = 0; f.military.morale = 48;
  f.stability = 36; f.legitimacy = 42; f.internal.tension = 34;
  f.population = Math.max(30, r.exiles);
  f.reconstruction.exiles = 0;
  f.identity.generation = Math.max(1, num(f.identity.generation, 1) + 1);
  f.identity.parentId = f.id;
  x.stats.rebuilt = (x.stats.rebuilt || 0) + 1;
  addLedger(s, x, { kind:'transfer', actorId:sponsor.id, key:'grain', delta:-grain, before:null, after:sponsor.resources.grain, source:sponsor.id, dest:f.id, reason:'助人复国口粮', ref:'restore_' + f.id });
  pushHistory(x, { at:month, kind:'rebuild', title:f.name + '复立', text:sponsor.name + '把' + place.name + '交给' + f.name + '旧部，流亡政权重新立起旗帜。', ids:[f.id, sponsor.id], causeId:'restore_' + f.id }, MAX_HISTORY);
  const fact = emitFact(s, x, 'factions.controlChanged', place.worldId, [f.id, sponsor.id],
    { placeId:place.id, previousOwnerId:'', ownerId:f.id, causeId:'restore_' + f.id, disputeId:'', reason:'流亡政权复立', sponsorId:sponsor.id }, 'restore|' + f.id + '|' + month);
  addFact(facts, fact);
  changeRow(changes, 'factions.' + f.id + '.alive', false, true, '流亡政权复立');
  syncLegacy(s, x);
  return { ok:true, place, sponsor, cost:fund };
}
function tickFactionsBatch(s, x, month, changes, facts){
  const ids = Object.keys(x.factions).filter(id => id !== PLAYER || x.factions[id].autonomous).sort();
  let changed = 0;
  ids.forEach(id => {
    const f = x.factions[id];
    if(!f || !f.alive) return;
    changed += tickFactionEconomy(s, x, f, month);
    changed += updateInternal(s, x, f, month);
  });
  const slot = ((month - 1) % BATCHES + BATCHES) % BATCHES;
  ids.forEach((id, index) => {
    if(index % BATCHES !== slot) return;
    const f = x.factions[id];
    if(!f) return;
    if(!f.alive){
      if(f.reconstruction && month >= num(f.reconstruction.eligibleAt, 0) && f.reconstruction.fund >= 30){
        const sponsorId = Object.keys(x.factions).find(pid => x.factions[pid].alive && pid !== f.id && x.factions[pid].resources.grain >= 6);
        if(sponsorId && unit(seedOf(s), 'auto-rebuild|' + f.id + '|' + month) < 0.22){
          const res = rebuildFaction(s, x, f, sponsorId, month, changes, facts);
          if(res.ok) changed++;
        }
      } else if(f.reconstruction && f.reconstruction.exiles){
        f.reconstruction.fund = Math.min(160, f.reconstruction.fund + 1);
      }
      return;
    }
    changed += recruitTalent(s, x, f, month);
    changed += maybeAlliance(s, x, f, month, changes, facts);
    changed += maybeEmbargo(s, x, f, month, changes, facts);
    changed += maybeExpandFrontier(s, x, f, month, facts);
    if(f.internal.tension >= 78 && f.stability < 42 && f.landIds.length >= 2 && month - num(f.lastSplitAt, 0) >= 24 &&
      unit(seedOf(s), 'split|' + f.id + '|' + month) < 0.24){
      const count = splitFaction(s, x, f, month, changes, facts);
      if(count) f.lastSplitAt = month;
      changed += count;
    }
    const desperate = f.landIds.length === 0 || (f.threat >= 68 && f.landIds.length <= 1 && f.military.troops < 12);
    const crisis = f.stability <= 5 && f.resources.grain <= 0 && f.internal.tension >= 85 && f.military.deployed <= 0;
    if(crisis){
      f.crisisMonths = num(f.crisisMonths, 0) + 1;
      changed++;
      const limit = f.landIds.length <= 1 ? 12 : 24;
      if(f.crisisMonths >= limit){
        changed += collapseFaction(s, x, f, month, changes, facts);
        return;
      }
    } else if(num(f.crisisMonths, 0)){
      f.crisisMonths = 0;
      changed++;
    }
    if(desperate && unit(seedOf(s), 'migrate|' + f.id + '|' + month) < 0.16){
      changed += migrateFaction(s, x, f, month, changes, facts);
    }
    const starved = f.resources.grain <= 0 && f.resources.treasury <= 2 && f.military.troops <= 2;
    const landless = f.landIds.length === 0;
    const overrun = f.enemies.length > 2 && f.stability < 18 && f.military.troops <= 2;
    if(starved || landless || overrun){
      changed += collapseFaction(s, x, f, month, changes, facts);
    }
  });
  return changed;
}

function armySpare(f){ return Math.max(0, round(f.military.troops - f.military.deployed, 0)); }
function campaignSide(s, x, f, amount, month, sideName){
  const spare = armySpare(f);
  const troops = Math.min(spare, Math.max(0, round(amount, 0)));
  if(troops < 4) return { ok:false, reason:f.name + '可用的野战兵力不足' };
  const grainAvail = Math.max(0, round(f.resources.grain, 0));
  const grain = Math.min(grainAvail, Math.max(4, round(troops * 0.12 + 3)));
  if(grain < 4) return { ok:false, reason:f.name + '军粮不足，无法让军队离开本土' };
  reserveTroops(f, troops);
  f.resources.grain = Math.max(0, grainAvail - grain);
  const sourceId = 'src_' + sideName + '_' + f.id + '_' + month;
  addLedger(s, x, { id:sourceId, kind:'transfer', actorId:f.id, key:'grain', delta:-grain, before:grainAvail, after:f.resources.grain, source:f.id, dest:'campaign', reason:'出征军粮出库', ref:sideName });
  return {
    ok:true,
    data:{
      factionId:f.id, own:{ factionId:f.id, troops, initialTroops:troops },
      allies:[], troops, initialTroops:troops, casualties:0,
      supplies:grain, supplied:grain, consumed:0, returned:0, spoil:0,
      supplySources:[{ id:sourceId, factionId:f.id, amount:grain, at:month, source:'grain' }],
      morale:clamp(f.military.morale, 20, 100), command:f.commanders[0] ? f.commanders[0].command : 40
    }
  };
}
function startCampaign(s, x, dispute, month, changes, facts, opts){
  if(!dispute || (dispute.stage !== 'standoff' && dispute.stage !== 'tension')) return { ok:false, reason:'争端尚未进入可开战阶段' };
  if(dispute.warId && x.campaigns[dispute.warId] && x.campaigns[dispute.warId].stage !== 'ended') return { ok:false, duplicate:true, reason:'争端已在战争中' };
  if(dispute.placeId && !x.places[dispute.placeId]) return { ok:false, reason:'争夺地点不存在' };
  const a = x.factions[dispute.claimantId], b = x.factions[dispute.defenderId];
  if(!a || !a.alive || !b || !b.alive) return { ok:false, reason:'争端一方已经覆灭' };
  const treaty = treatyBetweenAny(x, a.id, b.id, month);
  if(treaty) return { ok:false, reason:'双方仍有有效和约，不能开战', treatyId:treaty.id };
  const place = dispute.placeId ? x.places[dispute.placeId] : null;
  const claimantShare = opts && opts.claimantTroops != null ? opts.claimantTroops : Math.max(8, Math.floor(a.military.troops * 0.38));
  const defenderShare = opts && opts.defenderTroops != null ? opts.defenderTroops : Math.max(8, Math.floor(b.military.troops * 0.32));
  const ca = campaignSide(s, x, a, claimantShare, month, 'claimant');
  if(!ca.ok) return { ok:false, reason:'攻方无法出兵：' + ca.reason };
  const cb = campaignSide(s, x, b, defenderShare, month, 'defender');
  if(!cb.ok){
    const returned = returnTroops(a, ca.data.own.troops);
    a.resources.grain = Math.max(0, round(a.resources.grain + ca.data.supplies, 0));
    if(returned) addLedger(s, x, { kind:'transfer', actorId:a.id, key:'grain', delta:ca.data.supplies, before:null, after:a.resources.grain, source:'campaign', dest:a.id, reason:'未开战，军粮退回', ref:'abort_' + month });
    return { ok:false, reason:'守方无法出兵：' + cb.reason };
  }
  const id = 'war_' + dispute.id + '_' + month;
  if(x.campaigns[id]) return { ok:false, duplicate:true, reason:'这场战役已经存在' };
  const sides = { claimant:ca.data, defender:cb.data };
  sides.claimant.side = 'claimant'; sides.defender.side = 'defender';
  x.campaigns[id] = {
    id, disputeId:dispute.id, causeId:dispute.causeId, placeId:dispute.placeId || '', worldId:place ? place.worldId : a.worldId,
    stage:'active', startedAt:month, updatedAt:month, rounds:[], score:{ claimant:0, defender:0 },
    sides, interventions:[], duel:null, duelSettledId:'', endedAt:0,
    outcome:null, reparations:null, routesOpen:true
  };
  x.stats.wars = (x.stats.wars || 0) + 1;
  dispute.stage = 'war'; dispute.warId = id;
  dispute.history.push({ at:month, kind:'war', text:'军需出库，战端正式开启。', causeId:dispute.causeId });
  addUnique(dispute.mediatorIds, '', 0);
  pushHistory(x, { at:month, kind:'war', title:dispute.title + '开战', text:a.name + '与' + b.name + '在' + (place ? place.name : '边境') + '投入实兵，双方军粮均由本土仓廪支取。', ids:[a.id, b.id], causeId:dispute.causeId, disputeId:dispute.id }, MAX_HISTORY);
  changeRow(changes, 'campaigns.' + id, null, { id, disputeId:dispute.id, stage:'active' }, '争端升级为战役');
  addEvent(x, { at:month, kind:'war', text:'战报：' + a.name + '与' + b.name + '开战。', causeId:dispute.causeId, disputeId:dispute.id, actorIds:[a.id, b.id] });
  syncLegacy(s, x);
  return { ok:true, campaign:x.campaigns[id] };
}
function sideAliveCount(side){
  let count = side.own.troops;
  side.allies.forEach(row => { count += row.troops; });
  return Math.max(0, round(count, 0));
}
function syncSideTroops(side){ side.troops = sideAliveCount(side); }
function campaignLoss(s, x, campaign, sideKey, amount){
  const side = campaign.sides[sideKey];
  let left = Math.max(0, round(amount, 0));
  let killed = 0;
  for(let i = side.allies.length - 1; i >= 0 && left > 0; i--){
    const aid = side.allies[i];
    const take = Math.min(aid.troops, left);
    if(take > 0){
      aid.troops = Math.max(0, aid.troops - take);
      killTroops(x.factions[aid.factionId], take);
      left -= take; killed += take;
    }
  }
  if(left > 0 && side.own.troops > 0){
    const take = Math.min(side.own.troops, left);
    side.own.troops = Math.max(0, side.own.troops - take);
    killTroops(x.factions[side.own.factionId], take);
    left -= take; killed += take;
  }
  side.casualties += killed;
  syncSideTroops(side);
  return killed;
}
function campaignSideRouteOpen(x, campaign, sideKey, f, place){
  if(!place) return true;
  const fid = f ? f.id : campaign.sides[sideKey].own.factionId;
  const blocked = Object.keys(x.embargoes).some(id => {
    const e = x.embargoes[id];
    return e && e.active !== false && e.targetId === fid && e.placeIds.indexOf(place.id) >= 0;
  });
  return !blocked;
}
function campaignSupply(s, x, campaign, sideKey, month){
  const side = campaign.sides[sideKey];
  const f = x.factions[side.own.factionId];
  const place = campaign.placeId ? x.places[campaign.placeId] : null;
  const distance = f && place && f.worldId !== place.worldId ? 2 : 1;
  const need = Math.max(1, round(side.troops / 58 + distance));
  let used = Math.min(side.supplies, need);
  side.supplies = Math.max(0, side.supplies - used);
  side.consumed += used;
  let starved = 0;
  if(used < need){
    starved = need - used;
    side.morale = clamp(side.morale - Math.min(12, 3 + starved * 2), 5, 100);
    campaignLoss(s, x, campaign, sideKey, Math.min(3, Math.max(1, starved)));
  }
  const open = campaignSideRouteOpen(x, campaign, sideKey, f, place);
  if(open && side.supplies < 7 && f && f.alive){
    const reserve = Math.max(0, round(f.resources.grain - 2, 0));
    const amount = Math.min(reserve, need + 2, 7 - side.supplies);
    if(amount > 0){
      const before = f.resources.grain;
      f.resources.grain = Math.max(0, round(before - amount, 0));
      side.supplies += amount; side.supplied += amount;
      const sourceId = 'src_resupply_' + campaign.id + '_' + sideKey + '_' + month;
      side.supplySources.push({ id:sourceId, factionId:f.id, amount, at:month, source:'grain' });
      addLedger(s, x, { id:sourceId, kind:'transfer', actorId:f.id, key:'grain', delta:-amount, before, after:f.resources.grain, source:f.id, dest:campaign.id, reason:'前线补粮', ref:campaign.id, causeId:campaign.causeId });
    }
  }
  return { used, starved, open, distance };
}
function allyIntervene(s, x, campaign, sideKey, month){
  const side = campaign.sides[sideKey];
  const f = x.factions[side.own.factionId];
  if(!f || !f.alive) return 0;
  let acted = 0;
  f.allies.slice(0, 3).forEach(allyId => {
    if(acted >= 2) return;
    if(campaign.interventions.some(row => row.factionId === allyId && row.side === sideKey)) return;
    const ally = x.factions[allyId];
    if(!ally || !ally.alive) return;
    const treaty = activeTreaty(x, f.id, allyId, 'alliance', month);
    if(!treaty || relationOf(x, f.id, allyId, s) < 12) return;
    const spare = armySpare(ally);
    if(spare < 8 || ally.resources.grain < 6) return;
    const troops = Math.min(10, spare, Math.max(4, Math.floor(ally.military.troops * 0.12)));
    const grain = Math.min(6, ally.resources.grain, Math.max(3, Math.floor(troops / 3)));
    if(troops < 4 || grain < 3) return;
    reserveTroops(ally, troops);
    const before = ally.resources.grain;
    ally.resources.grain = Math.max(0, round(before - grain, 0));
    side.allies.push({ factionId:allyId, troops, initialTroops:troops, grain, treatyId:treaty.id });
    syncSideTroops(side);
    campaign.interventions.push({ factionId:allyId, side:sideKey, troops, grain, treatyId:treaty.id, joinedAt:month, causeId:campaign.causeId });
    addLedger(s, x, { id:'ally_' + campaign.id + '_' + allyId + '_' + month, kind:'transfer', actorId:allyId, key:'grain', delta:-grain, before, after:ally.resources.grain, source:allyId, dest:campaign.id, reason:'同盟军援出粮', ref:campaign.id, causeId:campaign.causeId });
    addLedger(s, x, { id:'ally_troops_' + campaign.id + '_' + allyId + '_' + month, kind:'transfer', actorId:allyId, key:'troops', delta:-troops, before:null, after:ally.military.deployed, source:allyId, dest:campaign.id, reason:'同盟军援出兵', ref:campaign.id, causeId:campaign.causeId });
    acted++;
  });
  return acted;
}
function campaignDefenseFactor(s, x, campaign, sideKey, f, place){
  let value = 1;
  if(place){
    if(sideKey === 'defender') value *= 1.08 + Math.min(0.22, place.fortification / 420) + (place.terrain === 'river' ? 0.08 : 0);
    else value *= 0.95 + (place.terrain === 'plain' || place.terrain === 'road' ? 0.04 : 0);
  }
  if(f && place && f.worldId !== place.worldId) value *= 0.86;
  const internal = f ? clamp(num(f.internal && f.internal.tension, 0), 0, 100) : 0;
  value *= 1 - internal / 650;
  const commander = clamp(round(num(campaign.sides[sideKey].command, 45), 0), 10, 100);
  value *= 0.86 + commander / 360;
  const player = playerCombatant(s, x, campaign, sideKey);
  if(player) value *= 1 + Math.min(0.2, 0.05 + num(player.realm, 0) * 0.01);
  return clamp(value, 0.55, 1.45);
}
function playerCombatant(s, x, campaign, sideKey){
  const c = x && x.player ? x.player.combatants[campaign.id] : null;
  if(!c || c.active === false || c.side !== sideKey) return null;
  return c;
}
function campaignTick(s, x, campaign, month, changes, facts){
  if(!campaign || campaign.stage === 'ended') return 0;
  const place = campaign.placeId ? x.places[campaign.placeId] : null;
  const roundNo = campaign.rounds.length + 1;
  let changed = 0;
  ['claimant','defender'].forEach(sideKey => {
    const f = x.factions[campaign.sides[sideKey].own.factionId];
    if(!f || !f.alive){ campaign.sides[sideKey].morale = 5; return; }
    allyIntervene(s, x, campaign, sideKey, month);
    const sup = campaignSupply(s, x, campaign, sideKey, month);
    const side = campaign.sides[sideKey];
    if(sup.starved) changed++;
    const moraleBase = 0.55 + side.morale / 185;
    const training = 0.72 + clamp(f.military.training, 0, 100) / 250;
    const supplyFactor = side.supplies > 0 ? 1 : 0.66;
    const roll = 0.90 + unit(seedOf(s), 'battle|' + campaign.id + '|' + roundNo + '|' + sideKey) * 0.2;
    side.lastPower = Math.max(1, round(side.troops * (0.42 + f.talent / 280) * moraleBase * training * supplyFactor * campaignDefenseFactor(s, x, campaign, sideKey, f, place) * roll));
  });
  const a = campaign.sides.claimant, b = campaign.sides.defender;
  const powerA = num(a.lastPower, 1), powerB = num(b.lastPower, 1);
  const diff = powerA - powerB;
  campaign.score.claimant += Math.max(1, round(powerA / 3 + (diff > 0 ? diff * 0.08 : 0)));
  campaign.score.defender += Math.max(1, round(powerB / 3 + (diff < 0 ? -diff * 0.08 : 0)));
  if(campaign.duel && !campaign.duel.consumed && campaign.duel.winnerSide){
    const side = campaign.sides[campaign.duel.winnerSide];
    if(side){ side.morale = clamp(side.morale + 5, 5, 100); campaign.score[campaign.duel.winnerSide] += 8; side.duelBonus = 8; }
    campaign.duel.consumed = true;
    changed++;
  }
  const loserKey = powerA >= powerB ? 'defender' : 'claimant';
  const winnerKey = loserKey === 'claimant' ? 'defender' : 'claimant';
  const ratio = Math.min(2.4, Math.max(powerA, powerB) / Math.max(1, Math.min(powerA, powerB)));
  const loserLoss = Math.max(1, Math.min(Math.max(0, campaign.sides[loserKey].troops - 1), round(campaign.sides[loserKey].troops * (0.025 + ratio * 0.012) + 1)));
  const winnerLoss = Math.max(0, Math.min(Math.max(0, campaign.sides[winnerKey].troops - 1), round(campaign.sides[winnerKey].troops * 0.012 + 1)));
  const lostL = campaignLoss(s, x, campaign, loserKey, loserLoss);
  const lostW = campaignLoss(s, x, campaign, winnerKey, winnerLoss);
  campaign.sides[loserKey].morale = clamp(campaign.sides[loserKey].morale - 4, 5, 100);
  campaign.sides[winnerKey].morale = clamp(campaign.sides[winnerKey].morale + 2, 5, 100);
  if(place && campaign.rounds.length % 2 === 0 && num(place.medicineStock, 0) > 0){
    place.medicineStock = Math.max(0, round(place.medicineStock - 1, 0));
    if(place.medicineStock < place.medicineNeed) place.shortage = true;
  }
  const row = {
    at:month, round:roundNo, winner:winnerKey, claimantPower:powerA, defenderPower:powerB,
    claimantTroops:a.troops, defenderTroops:b.troops, claimantLosses:loserKey === 'claimant' ? lostL : lostW,
    defenderLosses:loserKey === 'defender' ? lostL : lostW,
    claimantSupplies:a.supplies, defenderSupplies:b.supplies,
    text:(winnerKey === 'claimant' ? x.factions[a.own.factionId].name : x.factions[b.own.factionId].name) + '在' + (place ? place.name : '边境') + '取得第 ' + roundNo + ' 轮战果。'
  };
  campaign.rounds.push(row);
  trim(campaign.rounds, 24);
  campaign.updatedAt = month;
  addEvent(x, { at:month, kind:'battle', text:row.text, causeId:campaign.causeId, disputeId:campaign.disputeId, actorIds:[a.own.factionId, b.own.factionId] });
  changed++;
  const lead = Math.abs(campaign.score.claimant - campaign.score.defender);
  const collapse = campaign.rounds.length >= 14 || a.troops <= 5 || b.troops <= 5 || campaign.rounds.length >= 3 && lead >= 65;
  if(collapse){
    const claimantAhead = campaign.score.claimant > campaign.score.defender + 6;
    const defenderAhead = campaign.score.defender > campaign.score.claimant + 6;
    let winner = claimantAhead ? 'claimant' : defenderAhead ? 'defender' : 'stalemate';
    if(a.troops <= 5 && b.troops > 5) winner = 'defender';
    else if(b.troops <= 5 && a.troops > 5) winner = 'claimant';
    endCampaign(s, x, campaign, month, winner, changes, facts, { reason:collapse ? '战线无法继续' : '双方停火' });
    changed++;
  }
  return changed;
}
function transferCampaignSupply(s, x, campaign, sideKey, month, changes){
  const side = campaign.sides[sideKey];
  let remainingGrain = 0;
  const own = x.factions[side.own.factionId];
  if(own && own.alive){
    const back = Math.floor(side.supplies * 0.88);
    const spoil = side.supplies - back;
    side.supplies = 0; side.returned = back; side.spoil = spoil;
    own.resources.grain = Math.max(0, round(own.resources.grain + back, 0));
    addLedger(s, x, { id:'ret_supply_' + campaign.id + '_' + sideKey, kind:'transfer', actorId:own.id, key:'grain', delta:back, before:null, after:own.resources.grain, source:campaign.id, dest:own.id, reason:'战后余粮回库（途中损耗 ' + spoil + '）', ref:campaign.id, causeId:campaign.causeId });
    remainingGrain += back;
  }
  side.allies.forEach((allyRow, index) => {
    const ally = x.factions[allyRow.factionId];
    if(ally && ally.alive){
      const back = Math.floor(Math.max(0, num(allyRow.grain, 0) * 0.75));
      ally.resources.grain = Math.max(0, round(ally.resources.grain + back, 0));
      addLedger(s, x, { id:'ret_ally_' + campaign.id + '_' + sideKey + '_' + index, kind:'transfer', actorId:ally.id, key:'grain', delta:back, before:null, after:ally.resources.grain, source:campaign.id, dest:ally.id, reason:'盟友余粮退回', ref:campaign.id, causeId:campaign.causeId });
      remainingGrain += back;
    }
  });
  return remainingGrain;
}
function endCampaign(s, x, campaign, month, winnerSide, changes, facts, opts){
  if(!campaign || campaign.stage === 'ended') return { ok:false, duplicate:true, reason:'战役已经结算' };
  opts = obj(opts);
  const noControl = !!opts.noControlChange;
  const method = String(opts.method || 'war');
  const negotiatedBy = String(opts.negotiatedBy || '');
  const extraTerms = obj(opts.terms);
  const dispute = x.disputes[campaign.disputeId];
  const place = campaign.placeId ? x.places[campaign.placeId] : null;
  const a = campaign.sides.claimant, b = campaign.sides.defender;
  const fa = x.factions[a.own.factionId], fb = x.factions[b.own.factionId];
  const winner = winnerSide === 'claimant' ? 'claimant' : winnerSide === 'defender' ? 'defender' : 'stalemate';
  const winnerFaction = winner === 'claimant' ? fa : winner === 'defender' ? fb : null;
  const loserFaction = winner === 'claimant' ? fb : winner === 'defender' ? fa : null;
  const previousOwnerId = place ? place.ownerId : '';
  let ownerId = previousOwnerId;
  let controlChanged = false;
  if(place && winnerFaction && loserFaction && place.ownerId === loserFaction.id && !noControl){
    place.ownerId = winnerFaction.id; ownerId = winnerFaction.id; controlChanged = true;
    place.controlSince = month;
    place.claimantIds = Array.from(new Set([winnerFaction.id, loserFaction.id])).slice(0, 4);
    place.prosperity = Math.max(0, place.prosperity - clamp(4 + campaign.rounds.length, 0, 24));
    place.fortification = Math.max(0, place.fortification - clamp(3 + Math.floor(campaign.rounds.length / 3), 0, 15));
    removeValue(loserFaction.landIds, place.id);
    addUnique(winnerFaction.landIds, place.id, 20);
    winnerFaction.warsWon += 1; loserFaction.warsLost += 1;
  }
  let reparations = 0;
  if(winnerFaction && loserFaction && loserFaction.alive){
    const ledgerId = 'rep_' + campaign.id;
    if(!x.ledger.some(row => row.id === ledgerId)){
      const demand = Math.min(loserFaction.resources.treasury, Math.max(6, 10 + campaign.rounds.length * 2));
      if(demand > 0){
        const before = loserFaction.resources.treasury;
        loserFaction.resources.treasury = Math.max(0, round(before - demand, 0));
        winnerFaction.resources.treasury = Math.max(0, round(winnerFaction.resources.treasury + demand, 0));
        reparations = demand;
        addLedger(s, x, { id:ledgerId, kind:'reparations', actorId:loserFaction.id, key:'treasury', delta:-demand, before, after:loserFaction.resources.treasury, source:loserFaction.id, dest:winnerFaction.id, reason:'战败赔偿', ref:campaign.id, causeId:campaign.causeId });
        campaign.reparations = { amount:demand, from:loserFaction.id, to:winnerFaction.id, at:month, ledgerId };
      }
    }
  }
  const officeLosses = [];
  if(controlChanged && loserFaction){
    const office = loserFaction.offices.find(row => !row.vacant && row.role !== '主事') || loserFaction.offices.find(row => !row.vacant);
    if(office){
      office.vacant = true; office.vacantSince = month; office.causeId = campaign.causeId;
      const loss = { officeId:office.id, personId:office.personId, name:office.name, role:office.role, at:month, causeId:campaign.causeId, disputeId:campaign.disputeId, warId:campaign.id, placeId:place ? place.id : '' };
      loserFaction.positionLosses.push(loss); trim(loserFaction.positionLosses, 30);
      officeLosses.push(loss);
    }
  }
  if(place){
    place.causeIds = Array.from(new Set(place.causeIds.concat([campaign.causeId]))).slice(-24);
    place.medicineStock = Math.max(0, place.medicineStock - clamp(Math.floor(campaign.rounds.length / 3), 0, 6));
    if(place.medicineStock < place.medicineNeed){
      place.shortage = true;
      addRouteHistory(place, { at:month, kind:'medicine', text:'战火毁去药棚，' + place.name + '开始缺药。', causeId:campaign.causeId, disputeId:campaign.disputeId });
    }
    place.blockedBy = place.blockedBy.filter(id => {
      const e = x.embargoes[id];
      return e && e.active !== false && e.until > month;
    });
    refreshPlaceRoutes(x, place);
    addRouteHistory(place, { at:month, kind:'war-end', text:'战事结束，' + place.name + '由' + (ownerId && x.factions[ownerId] ? x.factions[ownerId].name : '无主') + '控制。', causeId:campaign.causeId, disputeId:campaign.disputeId });
  }
  ['claimant','defender'].forEach(sideKey => {
    const side = campaign.sides[sideKey];
    if(side.own.troops > 0){
      returnTroops(x.factions[side.own.factionId], side.own.troops);
      side.own.troops = 0;
    }
    side.allies.forEach(allyRow => {
      if(allyRow.troops > 0){
        returnTroops(x.factions[allyRow.factionId], allyRow.troops);
        allyRow.troops = 0;
      }
    });
    transferCampaignSupply(s, x, campaign, sideKey, month, changes);
    side.troops = 0;
  });
  campaign.stage = 'ended'; campaign.endedAt = month; campaign.updatedAt = month;
  campaign.routesOpen = place ? routeOpenFor(x, place) : true;
  campaign.outcome = {
    winner, at:month, rounds:campaign.rounds.length, score:clone(campaign.score), method, negotiatedBy,
    casualties:{ claimant:a.casualties, defender:b.casualties }, controlChanged,
    previousOwnerId, ownerId, reparations, officeLosses, routeOpen:campaign.routesOpen,
    medicineShortage:!!(place && place.shortage), causeId:campaign.causeId, disputeId:campaign.disputeId
  };
  const combatant = x.player.combatants[campaign.id];
  if(combatant && combatant.active !== false){
    combatant.active = false; combatant.endedAt = month; combatant.outcome = winner;
    changeRow(changes, 'player.combatants.' + campaign.id + '.active', true, false, '战役结束，志愿身份收束');
  }
  if(dispute){
    dispute.stage = 'settled';
    dispute.settlement = {
      at:month, kind:method, winner, mediatedBy:negotiatedBy, treatyId:'', guarantor:'',
      causeId:campaign.causeId, terms:Object.assign({ controlChanged, reparations, officeLosses:officeLosses.map(v => v.personId) }, extraTerms)
    };
    dispute.warId = campaign.id;
    dispute.reopenAt = month + 48;
    dispute.history.push({ at:month, kind:'war-end', text:winner === 'stalemate' ? '双方耗尽补给，只能停火撤回。' : (winnerFaction ? winnerFaction.name + '赢得' + dispute.title + '。' : '战事落幕。'), causeId:campaign.causeId });
    trim(dispute.history, 30);
    const treaty = signTreaty(s, x, {
      kind:'peace', parties:[fa.id, fb.id], months:48, disputeId:dispute.id, causeId:dispute.causeId,
      text:winner === 'stalemate' ? '双方承认无力再战，签下停火书。' : '败方接受停火，旧怨暂押后。',
      terms:Object.assign({ warId:campaign.id, winner, controlChanged, reparations, method, negotiatedBy }, extraTerms)
    }, changes, facts);
    if(treaty && treaty.treaty) dispute.settlement.treatyId = treaty.treaty.id;
  }
  if(loserFaction && place && controlChanged){
    loserFaction.reconstruction.claimPlaceIds = Array.from(new Set(loserFaction.reconstruction.claimPlaceIds.concat([place.id]))).slice(0, 8);
  }
  if(controlChanged && place){
    const cfact = emitFact(s, x, 'factions.controlChanged', place.worldId, [previousOwnerId, ownerId, campaign.sides.claimant.own.factionId, campaign.sides.defender.own.factionId],
      { placeId:place.id, previousOwnerId, ownerId, causeId:campaign.causeId, disputeId:campaign.disputeId, warId:campaign.id, reason:'战役胜负划定渡口归属' },
      'war-control|' + campaign.id + '|' + place.id);
    addFact(facts, cfact);
  }
  if(place){
    const efact = emitFact(s, x, 'factions.embargo', place.worldId, [campaign.sides.claimant.own.factionId, campaign.sides.defender.own.factionId],
      { embargoId:'war-end:' + campaign.id, issuerId:campaign.sides.claimant.own.factionId, targetId:campaign.sides.defender.own.factionId, active:false, placeId:place.id, open:campaign.routesOpen, routes:routeStatusFor(x, place.id).routes, causeId:campaign.causeId, disputeId:campaign.disputeId, reason:'战役结束重新核定通路' },
      'war-routes|' + campaign.id + '|' + campaign.routesOpen);
    addFact(facts, efact);
  }
  const wfact = emitFact(s, x, 'factions.warEnded', place ? place.worldId : (fa ? fa.worldId : ''),
    [fa && fa.id, fb && fb.id].filter(Boolean),
    {
      warId:campaign.id, campaignId:campaign.id, disputeId:campaign.disputeId, causeId:campaign.causeId,
      winner, winnerFactionId:winnerFaction ? winnerFaction.id : '', loserFactionId:loserFaction ? loserFaction.id : '',
      placeId:campaign.placeId, controlChanged, previousOwnerId, ownerId,
      reparations, officeLosses:officeLosses.map(v => ({ officeId:v.officeId, personId:v.personId, causeId:v.causeId })),
      routeStatus:place ? routeStatusFor(x, place.id) : null, medicineShortage:campaign.outcome.medicineShortage,
      rounds:campaign.rounds.length, casualties:campaign.outcome.casualties, supplies:{ claimant:{ supplied:a.supplied, consumed:a.consumed, returned:a.returned, spoil:a.spoil }, defender:{ supplied:b.supplied, consumed:b.consumed, returned:b.returned, spoil:b.spoil } }
    }, 'war-end|' + campaign.id);
  addFact(facts, wfact);
  x.stats.mediations = (x.stats.mediations || 0);
  changeRow(changes, 'campaigns.' + campaign.id + '.stage', 'active', 'ended', winner === 'stalemate' ? '战事停火' : '战役分出胜负');
  if(controlChanged) changeRow(changes, 'places.' + place.id + '.ownerId', previousOwnerId, ownerId, '战后领地变更');
  if(reparations) changeRow(changes, 'reparations.' + campaign.id, 0, reparations, '战败赔偿一次付清');
  if(loserFaction && loserFaction.alive && loserFaction.landIds.length === 0){
    collapseFaction(s, x, loserFaction, month, changes, facts);
    loserFaction.fallenAt = month;
  }
  if(place && place.ownerId){
    const owner = x.factions[place.ownerId];
    if(owner && owner.alive && !owner.landIds.includes(place.id)) owner.landIds.push(place.id);
  }
  syncLegacy(s, x);
  return { ok:true, outcome:clone(campaign.outcome) };
}

function tickDisputes(s, x, month, changes, facts){
  let changed = 0;
  Object.keys(x.disputes).forEach(id => {
    const d = x.disputes[id];
    if(!d) return;
    if(d.stage === 'settled'){
      if(d.reopenAt && month >= d.reopenAt){
        const still = treatyBetweenAny(x, d.claimantId, d.defenderId, month);
        if(still){
          d.reopenAt = Math.max(month + 2, still.until + 1);
        }else if(x.factions[d.claimantId] && x.factions[d.defenderId] && x.factions[d.claimantId].alive && x.factions[d.defenderId].alive){
          d.stage = 'tension'; d.tension = 42; d.warnings = 0;
          d.openedAt = month; d.warningAt = month + 3; d.deadline = month + 9;
          d.settlement = null; d.warId = '';
          d.history.push({ at:month, kind:'reopen', text:'旧盟约到期，新的税册与地界纠纷再次浮出水面。', causeId:d.causeId });
          addEvent(x, { at:month, kind:'warning', text:d.title + '再次进入预警期。', causeId:d.causeId, disputeId:d.id, actorIds:[d.claimantId, d.defenderId] });
          changed++;
        }
      }
      return;
    }
    if(d.stage === 'tension'){
      if(treatyBetweenAny(x, d.claimantId, d.defenderId, month)){
        d.stage = 'settled'; d.reopenAt = month + 36;
        return;
      }
      const before = d.tension;
      d.tension = clamp(d.tension + Math.max(1, Math.round(d.severity / 34)), 0, 100);
      if(d.tension !== before) changed++;
      if(month >= d.warningAt && d.warnings < 1){
        d.stage = 'standoff'; d.warnings = 1;
        changeRelation(x, d.claimantId, d.defenderId, -8);
        d.history.push({ at:month, kind:'standoff', text:'最后通牒送到对岸，商旅被逐批盘查，双方开始公开集结。', causeId:d.causeId });
        addEvent(x, { at:month, kind:'warning', text:'预警：' + d.title + '进入对峙，最早第 ' + d.deadline + ' 月开战。', causeId:d.causeId, disputeId:d.id, actorIds:[d.claimantId, d.defenderId] });
        changed++;
      }
      return;
    }
    if(d.stage === 'standoff'){
      if(treatyBetweenAny(x, d.claimantId, d.defenderId, month)){
        d.stage = 'settled'; d.reopenAt = month + 36;
        d.settlement = { at:month, kind:'treaty', treatyId:'', causeId:d.causeId, terms:{ status:'existing' } };
        changed++;
        return;
      }
      if(month < d.deadline) return;
      const started = startCampaign(s, x, d, month, changes, facts);
      if(started.ok) changed++;
      else {
        d.deadline = month + 3;
        d.history.push({ at:month, kind:'delay', text:'开战令没有执行：' + started.reason + '。军需与兵员不足迫使双方继续对峙。', causeId:d.causeId });
        addEvent(x, { at:month, kind:'delay', text:d.title + '暂缓开战：' + started.reason, causeId:d.causeId, disputeId:d.id, actorIds:[d.claimantId, d.defenderId] });
        changed++;
      }
      return;
    }
    if(d.stage === 'war' && d.warId){
      const camp = x.campaigns[d.warId];
      if(camp && camp.stage === 'active') changed += campaignTick(s, x, camp, month, changes, facts);
      else if(!camp || camp.stage === 'ended'){
        d.stage = 'settled'; d.reopenAt = month + 48;
      }
    }
  });
  Object.keys(x.campaigns).forEach(id => {
    const camp = x.campaigns[id];
    if(!camp || camp.stage !== 'active') return;
    const d = x.disputes[camp.disputeId];
    if(!d || d.stage !== 'war') changed += campaignTick(s, x, camp, month, changes, facts);
  });
  return changed;
}
function worldStatsRefresh(x){
  const list = Object.keys(x.factions).map(id => x.factions[id]);
  x.stats.alive = list.filter(f => f && f.alive).length;
  x.stats.total = list.length;
  x.stats.warsActive = Object.keys(x.campaigns).filter(id => x.campaigns[id].stage === 'active').length;
  x.stats.disputesOpen = Object.keys(x.disputes).filter(id => ['tension','standoff','war'].indexOf(x.disputes[id].stage) >= 0).length;
  x.stats.avgStability = x.stats.alive ? round(list.filter(f => f && f.alive).reduce((sum, f) => sum + f.stability, 0) / x.stats.alive, 0) : 0;
}
function advanceMonth(s, x, month){
  const changes = [], facts = [];
  let changed = 0;
  changed += expireEmbargoes(s, x, month, changes, facts);
  changed += reconcileTransfers(s, x, month, changes, facts);
  changed += tickMemberships(s, x, month, changes, facts);
  changed += tickFactionsBatch(s, x, month, changes, facts);
  changed += tickDisputes(s, x, month, changes, facts);
  if(month % 12 === 0) maybeSeedAdditionalFrictions(x, s);
  worldStatsRefresh(x);
  changed += maybeEmitViewFact(s, x);
  x.lastTick = month;
  trim(x.history, MAX_HISTORY); trim(x.ledger, MAX_LEDGER); trim(x.outbox, MAX_FACTS); trim(x.events, 90);
  syncLegacy(s, x);
  return changed || changes.length || facts.length ? Math.max(1, changed) : 0;
}
function advanceTo(s, target, maxMonths){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return 0;
  const to = Math.max(1, round(target, nowMonth(s)));
  if(x.lastTick >= to) return 0;
  const from = x.lastTick + 1;
  const end = Math.min(to, from + (maxMonths == null ? 239 : maxMonths) - 1);
  let changed = 0;
  for(let month = from; month <= end; month++) changed += advanceMonth(s, x, month);
  return changed;
}
function tick(s, now){ return advanceTo(s, now == null ? nowMonth(s) : now, 240); }
function tickWorld(s, now){ return advanceTo(s, now == null ? nowMonth(s) : now, 240); }

function membershipActive(x, factionId){
  return x.player.memberships.find(m => m && m.id === x.player.membershipId && m.active !== false && m.factionId === factionId) || null;
}
function standingSet(x, factionId, value){
  if(!factionId) return;
  x.player.standing[factionId] = clamp(round(value, 0), -100, 100);
}
function standingAdd(x, factionId, delta){
  if(!factionId) return;
  standingSet(x, factionId, num(x.player.standing[factionId], 0) + delta);
}
function leaveMembership(s, x, membership, reason, changes, facts){
  if(!membership || membership.active === false) return { ok:false, duplicate:true, reason:'当前没有可退出的身份' };
  const month = nowMonth(s);
  membership.active = false; membership.endedAt = month; membership.endReason = reason;
  if(x.player.membershipId === membership.id) x.player.membershipId = '';
  const f = x.factions[membership.factionId];
  let claim = null;
  if(membership.contract && month < num(membership.until, 0) && reason !== 'expired'){
    const remain = Math.max(1, num(membership.until, month) - month);
    const amount = Math.max(4, 2 + Math.ceil(remain / 2));
    const claimId = 'claim_' + membership.id;
    if(!x.player.claims.some(row => row.id === claimId)){
      claim = { id:claimId, factionId:membership.factionId, kind:membership.role === 'spy' ? 'secrecy' : 'breach', amount, at:month, settled:false, reason:membership.role === 'spy' ? '带走密信与暗桩名册' : '未满契约期限即离开' };
      x.player.claims.push(claim);
      x.player.claims = x.player.claims.slice(-20);
    }
  }
  if(f){
    standingAdd(x, f.id, reason === 'expired' ? 3 : -6);
    if(reason === 'expired'){
      const levBefore = x.player.leverage;
      gainLeverage(x, 1, '契约圆满获得人情');
      changeRow(changes, 'player.leverage', levBefore, x.player.leverage, '契约圆满');
    }
    if(claim) f.history.push({ at:month, kind:'claim', text:f.name + '向你的退宗行为追索 ' + claim.amount + ' 灵石：' + claim.reason + '。', causeId:'claim_' + membership.id });
  }
  pushHistory(x, { at:month, kind:'membership', title:'解除身份 · ' + (ROLE_NAMES[membership.role] || membership.role), text:'你结束了与' + (f ? f.name : membership.factionId) + '的' + (ROLE_NAMES[membership.role] || membership.role) + '关系。' + (claim ? '对方保留一笔可追索的契约索赔，但不会自动从你身上扣款。' : ''), ids:[f ? f.id : membership.factionId], causeId:claim ? claim.id : '' });
  if(claim) addEvent(x, { at:month, kind:'claim', text:'追责：' + (f ? f.name : '原雇主') + '要求你偿还契约索赔 ' + claim.amount + ' 灵石。可申辩或一次付清。', actorIds:[f ? f.id : membership.factionId, PLAYER], causeId:claim.id });
  changeRow(changes, 'player.membership', membership.id, '', claim ? '退宗引发追责' : '退出势力');
  return { ok:true, claim, membership };
}
function tickMemberships(s, x, month, changes, facts){
  let changed = 0;
  x.player.memberships.forEach(m => {
    if(!m || m.active === false) return;
    if(m.contract && m.until && month >= m.until){
      const res = leaveMembership(s, x, m, 'expired', changes, facts);
      if(res.ok){ changed++; addEvent(x, { at:month, kind:'membership', text:'与' + (x.factions[m.factionId] ? x.factions[m.factionId].name : m.factionId) + '的短期契约到期。', actorIds:[m.factionId, PLAYER] }); }
    }
  });
  return changed;
}
function joinFaction(s, x, f, role, months, changes){
  if(!f || !f.alive) return { ok:false, reason:'目标势力已经不存在' };
  if(f.id === PLAYER || f.isPlayer) return { ok:false, reason:'你已经在自己的山门中' };
  if(s && s.v10Sect && s.v10Sect.created && role === 'disciple') return { ok:false, reason:'已有宗门，不能再以门人身份改换山门；可任客卿或使节' };
  const current = x.player.memberships.find(m => m && m.active !== false && m.id === x.player.membershipId);
  if(current && current.factionId === f.id) return { ok:false, reason:'你已经是' + f.name + '的' + (ROLE_NAMES[current.role] || current.role) };
  const now = nowMonth(s);
  if(current){
    const left = leaveMembership(s, x, current, 'switch', changes, []);
    if(!left.ok && !left.duplicate) return { ok:false, reason:left.reason || '原身份尚未解除' };
  }
  const term = Math.max(0, round(months, 0));
  const id = 'mem_' + f.id + '_' + now + '_' + (x.player.memberships.length + 1);
  const row = {
    id, factionId:f.id, role, contract:term > 0, from:now, until:term ? now + term : 0,
    active:true, terms:term ? '到期自动解除，提前退出可能被追责' : '可随时退出，不转交私人财物'
  };
  x.player.memberships.push(row);
  x.player.membershipId = id;
  x.player.neutral = {};
  standingAdd(x, f.id, term ? 2 : 5);
  if(role === 'spy'){ x.player.intel[f.id] = now; standingAdd(x, f.id, 1); }
  pushHistory(x, { at:now, kind:'membership', title:'入局 · ' + f.name, text:'你以' + (ROLE_NAMES[role] || role) + '身份加入' + f.name + (term ? '，契约 ' + term + ' 个月，未转交自己的财物或弟子。' : '，可随时退出，未转交私人财物。'), ids:[f.id] });
  changeRow(changes, 'player.membership', current ? current.factionId : '', f.id, '加入势力');
  return { ok:true, membership:row };
}
function sourceFaction(s, x, sourceId, key, need){
  if(sourceId === PLAYER){
    const sx = s && s.v10Sect;
    const value = key === 'grain' ? num(sx && sx.resources && sx.resources.supplies, 0) : num(sx && sx.resources && sx.resources.pills, 0);
    return value >= need ? { id:PLAYER, player:true, value } : null;
  }
  if(sourceId){
    const f = x.factions[sourceId];
    if(f && f.alive && num(f.resources[key], 0) >= need) return f;
    return null;
  }
  const member = x.player.membershipId ? x.factions[(x.player.memberships.find(m => m.id === x.player.membershipId) || {}).factionId] : null;
  if(member && member.alive && num(member.resources[key], 0) >= need) return member;
  return Object.keys(x.factions).map(id => x.factions[id]).find(f => f && f.alive && (f.type === 'chamber' || f.type === 'empire') && num(f.resources[key], 0) >= need) || null;
}
function campaignSideKeyForFaction(campaign, factionId){
  if(campaign.sides.claimant.own.factionId === factionId) return 'claimant';
  if(campaign.sides.defender.own.factionId === factionId) return 'defender';
  return '';
}
function stopCampaignIfAny(s, x, d, month, changes, facts){
  if(d && d.stage === 'war' && d.warId){
    const camp = x.campaigns[d.warId];
    if(camp && camp.stage === 'active'){
      endCampaign(s, x, camp, month, 'stalemate', changes, facts, { reason:'外交介入，双方停火' });
    }
  }
}
function offerForFaction(s, x, f){
  const now = nowMonth(s);
  const ownSect = !!(s && s.v10Sect && s.v10Sect.created);
  const active = membershipActive(x, f.id);
  const choices = [
    { id:'observe', label:'旁观并探明虚实', months:0, costs:{ stones:0, leverage:0 }, requires:'不提供任何承诺' },
    { id:'investigate', label:'花 6 灵石打探近况', months:0, costs:{ stones:6, leverage:0 }, requires:x.player.intel[f.id] ? '已探明，无需重复' : '至少 6 灵石', available:!x.player.intel[f.id] }
  ];
  if(f.alive){
    if(active){
      choices.push({ id:'leave', label:'退出当前身份', months:0, costs:{ stones:0, leverage:0 }, requires:active.contract ? '未满契约将留下可追索索赔，但不自动扣款' : '随时可退出', available:true });
    } else {
      choices.push({ id:'join_guest', label:'以客卿身份入局', months:0, costs:{ stones:0, leverage:0 }, requires:ownSect ? '已有宗门，以客卿身份参与' : '不入山门，也可自由退出', available:true });
      choices.push({ id:'contract_merchant', label:'签 12 月行商契约', months:0, costs:{ stones:0, leverage:0 }, requires:'短期合作，不转交私人财物', available:true });
      choices.push({ id:'contract_spy', label:'签 12 月密探契约', months:0, costs:{ stones:0, leverage:0 }, requires:'可能掌握敌情，提前退出会被追责', available:true });
      if(!ownSect) choices.push({ id:'contract_mercenary', label:'签 12 月佣兵契约', months:0, costs:{ stones:0, leverage:0 }, requires:'仅在契约内提供选择，不会自动征兵', available:true });
    }
  } else if(f.reconstruction){
    const shortfall = Math.max(0, 30 - num(f.reconstruction.fund, 0));
    choices.push({ id:'sponsor_restore', label:'出资并促成复国', months:0, costs:{ stones:shortfall, leverage:0 }, requires:now < f.reconstruction.eligibleAt ? '流亡者尚未完成集结' : '需一位有存粮的担保势力', available:now >= f.reconstruction.eligibleAt });
  }
  choices.push({ id:'propose_embargo', label:'推动一项限令', months:0, costs:{ stones:4, leverage:1 }, requires:'会得罪被禁运方', available:f.alive });
  choices.push({ id:'refuse', label:'拒绝来使', months:0, costs:{ stones:0, leverage:0 }, requires:'不扣资源，也不关闭地图或其他玩法', available:true });
  return {
    id:'faction:' + f.id, domain:'factions', title:f.name + ' · ' + f.typeName,
    where:worldName(f.worldId), actorIds:[f.id],
    summary:f.alive ? (f.ideology.name + ' · 地盘 ' + f.landIds.length + ' 处 · ' + publicPower(x, f).label) : (f.status === 'fallen' ? '已经衰亡，仍有流亡旧部' : '仍在延续'),
    choices
  };
}
function offerForDispute(s, x, d){
  const camp = d.warId && x.campaigns[d.warId];
  const fighting = d.stage === 'war' && camp && camp.stage === 'active';
  const combatant = Object.keys(x.player.combatants).find(id => {
    const c = x.player.combatants[id];
    return c && c.active !== false && c.disputeId === d.id;
  });
  const costs = { stones:0, leverage:0 };
  const choices = [
    { id:'mediate', label:'撮合双方谈和', months:1, costs:{ stones:8, leverage:2 }, requires:'不是交战方；会在确认时重新验价', available:!combatant },
    { id:'guarantee', label:'押 30 灵石担保休战', months:0, costs:{ stones:30, leverage:1 }, requires:'押金先托管，不自动追加扣款', available:!combatant },
    { id:'investigate', label:'查证旧契与账册', months:0, costs:{ stones:6, leverage:0 }, requires:d.evidence.found ? '证据已经掌握' : '至少 6 灵石', available:!d.evidence.found },
    { id:'publish_evidence', label:'公开证据', months:0, costs:{ stones:0, leverage:1 }, requires:d.evidence.found ? '证据在手' : '尚未查到可公开的证据', available:!!d.evidence.found && !d.evidence.public },
    { id:'escort', label:'护送一批赈济粮', months:1, costs:{ stones:2, leverage:0, grain:6 }, requires:'需从受聘势力或自家山门调出 6 份存粮，途中损耗 1 份', available:sourceFaction(s, x, '', 'grain', 6) != null },
    { id:'rescue', label:'向缺药之城送药', months:1, costs:{ stones:2, leverage:0, medicine:4 }, requires:'需从受聘势力药库调出 4 份药，途中损耗 1 份', available:sourceFaction(s, x, '', 'medicine', 4) != null },
    { id:'cut_supply', label:'断粮施压', months:0, costs:{ stones:6, leverage:1 }, requires:'会关闭关隘并增加被追查风险', available:d.placeId && !d.settlement },
    { id:'stay_neutral', label:'保持中立，不受征召', months:0, costs:{ stones:0, leverage:0 }, requires:'不参战、不站队，不会锁住谋生或修行', available:!combatant },
    { id:'refuse', label:'不接受这份调停邀约', months:0, costs:{ stones:0, leverage:0 }, requires:'无视传闻不会扣钱', available:true }
  ];
  if(fighting){
    choices.push({ id:'join_claimant_war', label:'以志愿客卿助' + (x.factions[d.claimantId] ? x.factions[d.claimantId].name : d.claimantId) + '正面参战', months:0, costs:{ stones:0, leverage:1 }, requires:combatant ? '你已介入此战' : '个人对决仍只由 09 结算', available:!combatant });
    choices.push({ id:'join_defender_war', label:'以志愿客卿助' + (x.factions[d.defenderId] ? x.factions[d.defenderId].name : d.defenderId) + '正面参战', months:0, costs:{ stones:0, leverage:1 }, requires:combatant ? '你已介入此战' : '个人对决仍只由 09 结算', available:!combatant });
  }
  if((d.stage === 'standoff' || fighting) && !combatant){
    choices.push({ id:'broker_withdraw', label:'劝双方撤军停火', months:0, costs:{ stones:6, leverage:1 }, requires:'双方退回原界，不改变渡口归属；需 6 灵石与 1 人情', available:true });
    choices.push({ id:'broker_goal_change', label:'劝攻方改换诉求', months:0, costs:{ stones:8, leverage:1 }, requires:'以共管渡口与通行税代替夺地；需 8 灵石与 1 人情', available:true });
    if(fighting) choices.push({ id:'broker_reparations', label:'促成败方赔款换停战', months:0, costs:{ stones:0, leverage:1 }, requires:'败方从国库赔付，渡口归属不变；国库须有余款', available:true });
  }
  return {
    id:'dispute:' + d.id, domain:'factions', title:d.title,
    where:(d.placeId && x.places[d.placeId] ? x.places[d.placeId].name : worldName((x.factions[d.claimantId] || {}).worldId || 'qingming')),
    actorIds:[d.claimantId, d.defenderId],
    summary:(d.stage === 'tension' ? '预警中' : d.stage === 'standoff' ? '对峙，最早第 ' + d.deadline + ' 月开战' : d.stage === 'war' ? '正在交战' : '已经处置') + ' · 紧张 ' + round(d.tension, 0) + ' · ' + d.cause.summary,
    choices
  };
}
function offersState(s, x){
  if(!x || !x.player || !x.player.alive) return [];
  const out = [];
  const ownSect = !!(s && s.v10Sect && s.v10Sect.created);
  out.push({
    id:'world:overview', domain:'factions', title:'诸天大势', where:'天下',
    actorIds:[], summary:'诸宗各谋其利。你可以只看、只谈，也可以押上自己的信誉。',
    choices:[
      { id:'survey', label:'花 8 灵石重绘一界舆情', months:0, costs:{ stones:8, leverage:0 }, requires:'未探明的势力只显示估算区间', available:true },
      { id:'found_sect', label:'开山立派（进入既有创宗流程）', months:0, costs:{}, requires:ownSect ? '已有宗门' : '由宗门经营模块收取代价', available:!ownSect },
      { id:'lay_low', label:'暂不介入，去过自己的日子', months:0, costs:{ stones:0, leverage:0 }, requires:'保持中立不会被扣钱、征召或封锁谋生', available:true }
    ]
  });
  const open = Object.keys(x.disputes).map(id => x.disputes[id]).filter(d => d && d.stage !== 'closed' && (['tension','standoff','war'].includes(d.stage) || (d.stage === 'settled' && x.player.evidence[d.causeId] && !x.player.evidence[d.causeId].published)))
    .sort((a, b) => num(b.tension, 0) - num(a.tension, 0) || b.id.localeCompare(a.id)).slice(0, 8);
  open.forEach(d => out.push(offerForDispute(s, x, d)));
  const relevant = new Set();
  x.player.memberships.forEach(m => { if(m.active !== false) relevant.add(m.factionId); });
  open.forEach(d => { relevant.add(d.claimantId); relevant.add(d.defenderId); });
  const home = (x.factions[PLAYER] && x.factions[PLAYER].worldId) || (s && s.v7Cosmos && s.v7Cosmos.currentWorldId) || 'qingming';
  Object.keys(x.factions).map(id => x.factions[id]).filter(f => f && f.worldId === home).sort((a, b) => b.power - a.power).slice(0, 4).forEach(f => relevant.add(f.id));
  Object.keys(x.factions).filter(id => x.factions[id].alive).sort((a, b) => x.factions[b].threat - x.factions[a].threat || b.power - a.power).slice(0, 3).forEach(id => relevant.add(id));
  Array.from(relevant).filter(id => id && x.factions[id] && id !== PLAYER).sort((a, b) => {
    const ma = membershipActive(x, a) ? -1 : 0, mb = membershipActive(x, b) ? -1 : 0;
    return ma - mb || x.factions[b].power - x.factions[a].power || a.localeCompare(b);
  }).slice(0, 10).forEach(id => out.push(offerForFaction(s, x, x.factions[id])));
  Object.keys(x.factions).filter(id => x.factions[id].reconstruction && !x.factions[id].alive && x.factions[id].reconstruction.claimPlaceIds.length)
    .slice(0, 3).forEach(id => out.push(offerForFaction(s, x, x.factions[id])));
  return out.slice(0, 20);
}
function offers(s){
  s = stateNow(s);
  return offersState(s, readState(s));
}

function actResult(ok, reason, changes, facts, extra){
  return Object.assign({ ok:!!ok, reason:String(reason || ''), changes:arr(changes), facts:arr(facts) }, obj(extra));
}
function act(s, id, choiceId, ctx){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return actResult(false, '命途尚未落笔', [], []);
  ctx = obj(ctx);
  const offerId = String(id || '');
  const choice = String(choiceId || '').toLowerCase();
  let res;
  if(offerId.indexOf('faction:') === 0) res = actFaction(s, x, offerId.slice(8), choice, ctx);
  else if(offerId.indexOf('dispute:') === 0) res = actDispute(s, x, offerId.slice(8), choice, ctx);
  else if(offerId === 'world:overview') res = actWorld(s, x, choice, ctx);
  else return actResult(false, '没有这项势力事务', [], []);
  if(res && res.ok){
    const viewFact = maybeEmitViewFact(s, x);
    if(viewFact) res.facts = arr(res.facts).concat([viewFact]);
  }
  return res;
}
function actWorld(s, x, choice, ctx){
  const changes = [], facts = [];
  if(choice === 'lay_low'){
    const month = nowMonth(s);
    x.player.refusedIds.push('world:lay_low:' + month); trim(x.player.refusedIds, 80);
    pushHistory(x, { at:month, kind:'neutral', title:'暂不介入天下棋局', text:'你没有接下任何一方的帖子，仍旧可以谋生、修行与远行。', ids:[] });
    return actResult(true, '你选择暂不介入。地图与谋生方式没有被锁住。', changes, facts);
  }
  if(choice === 'survey'){
    const paid = spendPlayerStones(s, x, 8, '重绘诸宗舆情');
    if(!paid.ok) return actResult(false, paid.reason, changes, facts);
    const home = (x.factions[PLAYER] && x.factions[PLAYER].worldId) || (s.v7Cosmos && s.v7Cosmos.currentWorldId) || 'qingming';
    const rows = Object.keys(x.factions).map(key => x.factions[key]).filter(f => f.alive && f.worldId === home && f.id !== PLAYER).slice(0, 5);
    rows.forEach(f => { x.player.intel[f.id] = nowMonth(s); });
    changeRow(changes, 'player.intel', 0, rows.length, '舆图探明');
    return actResult(true, '探明了本界 ' + rows.length + ' 家势力的近期虚实。', changes, facts, { intel:rows.map(f => f.id) });
  }
  if(choice === 'found_sect'){
    if(!root.V10Sect || typeof root.V10Sect.createSect !== 'function') return actResult(false, '宗门经营模块尚未接入', changes, facts);
    if(s.v10Sect && s.v10Sect.created) return actResult(false, '你已经有自己的宗门', changes, facts);
    if(!ctx.profile || typeof ctx.profile !== 'object') return actResult(false, '立宗需要门名、方向与选址（进入创宗门面）', changes, facts, { open:'sect' });
    const res = root.V10Sect.createSect(s, clone(ctx.profile), { free:!!ctx.free });
    if(!res || !res.ok) return actResult(false, (res && (res.msg || res.text)) || '立宗未成', changes, facts);
    x.initialized = true;
    const d = factionDefsForSeed(s).find(f => f.id === PLAYER);
    if(d){ makeFaction(s, x, d, s.v10Sect.world && s.v10Sect.world.factions ? s.v10Sect.world.factions[PLAYER] : null); ensureWorldLand(x, s); }
    syncLegacy(s, x);
    changeRow(changes, 'factions.player', null, { id:PLAYER, name:d ? d.name : '玩家宗门' }, '开山立派');
    return actResult(true, '山门已立。你的宗门继续沿用既有建筑、弟子、职位与战争现场。', changes, facts);
  }
  return actResult(false, '没有这项大势操作', changes, facts);
}
function actFaction(s, x, factionId, choice, ctx){
  const changes = [], facts = [];
  const f = x.factions[factionId];
  const month = nowMonth(s);
  if(!f) return actResult(false, '这家势力不存在', changes, facts);
  if(choice === 'refuse'){
    x.player.refusals['faction:' + f.id] = month;
    x.player.refusedIds.push('faction:' + f.id); trim(x.player.refusedIds, 80);
    return actResult(true, '你拒绝了' + f.name + '的来使。没有资源损失，也没有关闭任何地图或修行入口。', changes, facts);
  }
  if(choice === 'observe'){
    x.player.intel[f.id] = month;
    changeRow(changes, 'player.intel.' + f.id, null, month, '旁观探明');
    return actResult(true, '你记下了' + f.name + '的虚实；对方并未因旁观而受罚。', changes, facts);
  }
  if(choice === 'investigate'){
    if(x.player.intel[f.id]) return actResult(false, '已经掌握' + f.name + '近况', changes, facts);
    const paid = spendPlayerStones(s, x, 6, '打探' + f.name + '虚实');
    if(!paid.ok) return actResult(false, paid.reason, changes, facts);
    x.player.intel[f.id] = month;
    changeRow(changes, 'player.intel.' + f.id, null, month, '花费灵石探明');
    return actResult(true, '你摸清了' + f.name + '的兵力区间与内部压力。', changes, facts);
  }
  if(choice === 'leave'){
    const m = membershipActive(x, f.id);
    const res = leaveMembership(s, x, m, 'leave', changes, facts);
    if(!res.ok) return actResult(false, res.reason || '当前没有这段身份', changes, facts);
    return actResult(true, '你已经退出' + f.name + (res.claim ? '。契约未满，对方留下一笔可申辩或偿还的索赔。' : '。'), changes, facts, res.claim ? { claim:clone(res.claim) } : {});
  }
  if(choice === 'settle_claim'){
    const claim = ctx.claimId ? x.player.claims.find(c => c.id === ctx.claimId && !c.settled) : x.player.claims.find(c => c.factionId === f.id && !c.settled);
    if(!claim) return actResult(false, '没有需要清偿的契约索赔', changes, facts);
    if(claim.factionId !== f.id) return actResult(false, '这笔索赔不属于该势力', changes, facts);
    const paid = spendPlayerStones(s, x, claim.amount, '清偿对' + f.name + '的契约索赔', claim.id);
    if(!paid.ok) return actResult(false, paid.reason, changes, facts);
    claim.settled = true; claim.settledAt = month;
    standingAdd(x, f.id, 5);
    if(f.alive) f.resources.treasury = Math.max(0, round(f.resources.treasury + paid.cost, 0));
    addLedger(s, x, { id:'claimpay_' + claim.id, kind:'transfer', actorId:PLAYER, key:'stones', delta:-paid.cost, before:paid.before, after:paid.after, source:PLAYER, dest:f.id, reason:'清偿契约索赔', causeId:claim.id });
    changeRow(changes, 'player.claims.' + claim.id + '.settled', false, true, '付清索赔');
    return actResult(true, '已向' + f.name + '付清 ' + paid.cost + ' 灵石，追责了结。', changes, facts);
  }
  if(choice.indexOf('join_') === 0 || choice.indexOf('contract_') === 0){
    if(!f.alive) return actResult(false, f.name + '已经覆灭，不能再加入', changes, facts);
    const contract = choice.indexOf('contract_') === 0;
    const role = choice.split('_').slice(1).join('_') || 'guest';
    const allowed = ['guest','merchant','spy','envoy','mediator','mercenary','disciple','exile'];
    if(allowed.indexOf(role) < 0) return actResult(false, '没有这种身份', changes, facts);
    const res = joinFaction(s, x, f, role, contract ? clamp(round(ctx.months, 12), 3, 24) : 0, changes);
    if(!res.ok) return actResult(false, res.reason, changes, facts);
    return actResult(true, '你已加入' + f.name + '，身份是' + (ROLE_NAMES[role] || role) + (contract ? '，期限 ' + res.membership.until + ' 月。' : '。') + '私人财物没有转交。', changes, facts);
  }
  if(choice === 'propose_embargo'){
    if(!f.alive) return actResult(false, f.name + '已经覆灭', changes, facts);
    const targetId = String(ctx.targetId || f.neighbors.find(n => x.factions[n] && x.factions[n].alive) || '');
    if(!targetId) return actResult(false, '没有可实施限令的邻方', changes, facts);
    const paid = spendPlayerStones(s, x, 4, '推动' + f.name + '限令');
    if(!paid.ok) return actResult(false, paid.reason, changes, facts);
    const lev = spendLeverage(x, 1, '推动限令');
    if(!lev.ok){ s.stones = paid.before; return actResult(false, lev.reason, changes, facts); }
    const placeIds = f.landIds.filter(id => {
      const p = x.places[id];
      return p && p.kind === 'ferry' || p && p.kind === 'market';
    }).slice(0, 3);
    const res = createEmbargo(s, x, { issuerId:f.id, targetId, placeIds, months:round(ctx.months, 9), kind:'embargo', reason:f.name + '应你之请限制' + x.factions[targetId].name + '商旅' }, changes, facts);
    if(!res.ok){ s.stones = paid.before; gainLeverage(x, 1, '限令未成退回人情'); return actResult(false, res.reason, changes, facts); }
    changeRow(changes, 'player.leverage', lev.before, lev.after, '推动限令');
    return actResult(true, f.name + '开始限制' + x.factions[targetId].name + '的部分商路。08 只管价格，通路以 05 的消费为准。', changes, facts, { embargo:clone(res.embargo) });
  }
  if(choice === 'sponsor_restore'){
    if(f.alive) return actResult(false, f.name + '仍在延续，无需复国', changes, facts);
    const r = f.reconstruction;
    if(month < r.eligibleAt) return actResult(false, '流亡者尚未完成集结（最早第 ' + r.eligibleAt + ' 月）', changes, facts);
    let sponsorId = String(ctx.sponsorId || '');
    if(!sponsorId){
      const mem = x.player.membershipId ? x.player.memberships.find(m => m.id === x.player.membershipId && m.active !== false) : null;
      sponsorId = mem && x.factions[mem.factionId] && x.factions[mem.factionId].alive && x.factions[mem.factionId].resources.grain >= 6 ? mem.factionId :
        Object.keys(x.factions).find(pid => pid !== f.id && x.factions[pid].alive && x.factions[pid].resources.grain >= 8) || '';
    }
    const sponsor = x.factions[sponsorId];
    if(!sponsor || !sponsor.alive || sponsor.id === f.id) return actResult(false, '复国需要一位尚在延续的担保势力', changes, facts);
    if(num(sponsor.resources.grain, 0) < 4) return actResult(false, sponsor.name + '拿不出可供流亡者的口粮', changes, facts);
    const landing = r.claimPlaceIds.map(id => x.places[id]).find(p => p && !p.ownerId) ||
      Object.keys(x.places).map(id => x.places[id]).find(p => p && !p.ownerId && p.worldId === f.worldId);
    if(!landing) return actResult(false, '旧地已被占据，眼下没有可复立的落脚点', changes, facts);
    const shortfall = Math.max(0, 30 - num(r.fund, 0));
    if(shortfall > 0){
      const paid = spendPlayerStones(s, x, shortfall, '为' + f.name + '复国补足资金', 'restore_' + f.id);
      if(!paid.ok) return actResult(false, paid.reason, changes, facts);
      r.fund = Math.max(0, round(r.fund + paid.cost, 0));
    }
    const res = rebuildFaction(s, x, f, sponsorId, month, changes, facts);
    if(!res.ok) return actResult(false, res.reason, changes, facts);
    standingAdd(x, f.id, 20);
    const levBefore = x.player.leverage;
    gainLeverage(x, 2, '助人复国获得人情');
    changeRow(changes, 'player.leverage', levBefore, x.player.leverage, '助人复国获得人情');
    return actResult(true, '你促成' + res.sponsor.name + '借出' + res.place.name + '与口粮，' + f.name + '流亡政权复立。', changes, facts, { placeId:res.place.id });
  }
  return actResult(false, '这家势力眼下不能这样互动', changes, facts);
}

function campaignForDispute(x, d){ return d && d.warId ? x.campaigns[d.warId] : null; }
function resolveDisputeTargetSide(x, d, ctx){
  const side = String(ctx.side || '').toLowerCase();
  if(side === 'claimant' || side === 'defender') return side;
  if(!d.placeId) return 'defender';
  const p = x.places[d.placeId];
  return p && p.ownerId === d.claimantId ? 'claimant' : 'defender';
}
function addCampaignSupplyTransfer(s, x, campaign, sideKey, source, amount, month, reason, causeId, changes){
  const delivered = Math.max(0, round(amount, 0));
  const side = campaign.sides[sideKey];
  if(!side) return 0;
  side.supplies += delivered;
  side.supplied += delivered;
  const sid = 'src_' + reason + '_' + campaign.id + '_' + sideKey + '_' + month;
  side.supplySources.push({ id:sid, factionId:source.id || source.factionId || PLAYER, amount:delivered, at:month, source:reason });
  addLedger(s, x, { id:sid, kind:'transfer', actorId:source.id || source.factionId || PLAYER, key:'grain', delta:-delivered, before:source.before, after:source.after, source:source.id || source.factionId || PLAYER, dest:campaign.id, reason, ref:campaign.id, causeId });
  changeRow(changes, 'campaigns.' + campaign.id + '.sides.' + sideKey + '.supplies', side.supplies - delivered, side.supplies, reason);
  return delivered;
}
function actDispute(s, x, disputeId, choice, ctx){
  const changes = [], facts = [];
  const d = x.disputes[disputeId];
  if(!d) return actResult(false, '这场争端不存在', changes, facts);
  const month = nowMonth(s);
  if(choice === 'refuse'){
    x.player.refusals['dispute:' + d.id] = month;
    x.player.refusedIds.push('dispute:' + d.id); trim(x.player.refusedIds, 80);
    return actResult(true, '你没有接下这份调停邀约。没有资源损失，也没有被拖入战事。', changes, facts);
  }
  if(choice === 'stay_neutral'){
    const already = Object.keys(x.player.combatants).some(id => {
      const c = x.player.combatants[id];
      return c && c.active !== false && c.disputeId === d.id;
    });
    if(already) return actResult(false, '你已在一线参战，需先促和或等战役结束才能转为中立', changes, facts);
    const before = !!x.player.neutral[d.id];
    x.player.neutral[d.id] = month;
    changeRow(changes, 'player.neutral.' + d.id, before, true, '保持中立');
    pushHistory(x, { at:month, kind:'neutral', title:'不站队', text:'你没有签下任何一方的军约，' + d.title + '不会把你自动征入战斗。', ids:[d.claimantId, d.defenderId], causeId:d.causeId, disputeId:d.id });
    return actResult(true, '你对' + d.title + '保持中立；不会被自动征兵，也不会被扣私人财物。', changes, facts);
  }
  if(d.stage === 'settled') return actResult(false, '争端已经了结，不能重复处置', changes, facts);
  if(choice === 'observe'){
    x.player.intel[d.claimantId] = month; x.player.intel[d.defenderId] = month;
    changeRow(changes, 'player.intel.dispute.' + d.id, null, month, '旁观争端');
    return actResult(true, '你旁观了' + d.title + '，记下双方的兵力区间与预警线。', changes, facts);
  }
  if(choice === 'investigate'){
    if(d.evidence.found) return actResult(false, '关键证据已经查到，无需重复花钱', changes, facts);
    const paid = spendPlayerStones(s, x, 6, '查证' + d.title + '旧契', d.causeId);
    if(!paid.ok) return actResult(false, paid.reason, changes, facts);
    d.evidence.found = true; d.evidence.holder = PLAYER; d.evidence.foundAt = month; d.evidence.text = d.cause.proof; d.evidence.public = false;
    x.player.evidence[d.causeId] = { foundAt:month, text:d.cause.proof, published:false, disputeId:d.id, side:d.cause.evidenceSide };
    d.history.push({ at:month, kind:'evidence', text:'新查到的账册与见证记录锁定了责任，证据暂由你保管。', causeId:d.causeId });
    trim(d.history, 30);
    addEvent(x, { at:month, kind:'evidence', text:'已查到' + d.title + '的关键证据，可选择公开或只用于谈判。', actorIds:[PLAYER], causeId:d.causeId, disputeId:d.id });
    changeRow(changes, 'disputes.' + d.id + '.evidence.found', false, true, '查证旧契');
    return actResult(true, '你查到了能公开验证的证据：' + d.cause.proof, changes, facts, { evidence:clone(d.evidence) });
  }
  if(choice === 'publish_evidence'){
    if(!d.evidence.found) return actResult(false, '还没有可公开的证据，先查证旧契', changes, facts);
    if(d.evidence.public) return actResult(false, '证据已经公开，不会再次结算效果', changes, facts);
    const lev = spendLeverage(x, 1, '公开证据');
    if(!lev.ok) return actResult(false, lev.reason, changes, facts);
    d.evidence.public = true; d.evidence.publishedAt = month; d.evidence.publishedBy = PLAYER;
    if(x.player.evidence[d.causeId]) x.player.evidence[d.causeId].published = true;
    stopCampaignIfAny(s, x, d, month, changes, facts);
    const settled = settleDispute(s, x, d, {
      method:'evidence', mediator:PLAYER, evidence:true, treatyKind:'peace',
      text:'公开证据让双方无法继续各执一词，' + d.title + '据此议定并停止动员。',
      terms:{ verifiedCause:d.cause.kind, evidenceSide:d.cause.evidenceSide }
    }, changes, facts);
    if(!settled.ok && !settled.duplicate) return actResult(false, settled.reason, changes, facts);
    standingAdd(x, d.claimantId, 2); standingAdd(x, d.defenderId, 2);
    gainLeverage(x, 1, '公开证据获得公信');
    changeRow(changes, 'player.leverage', lev.after, x.player.leverage, '公开证据获得公信');
    addEvent(x, { at:month, kind:'settled', text:'证据：' + d.title + '的账册与见证记录公开，战争动员被叫停。', actorIds:[PLAYER, d.claimantId, d.defenderId], causeId:d.causeId, disputeId:d.id });
    changeRow(changes, 'disputes.' + d.id + '.evidence.public', false, true, '公开证据');
    return actResult(true, '证据公开后，双方接受核实结果。' + d.title + '转入处置阶段。', changes, facts, { dispute:disputePublic(x, d) });
  }
  if(choice === 'broker_withdraw' || choice === 'broker_goal_change' || choice === 'broker_reparations'){
    if(d.stage !== 'standoff' && d.stage !== 'war') return actResult(false, '眼下不在对峙或交战阶段，无需斡旋撤军', changes, facts);
    const camp = campaignForDispute(x, d);
    if(d.stage === 'war' && (!camp || camp.stage !== 'active')) return actResult(false, '战役已经结束，不能重复处置', changes, facts);
    const combatant = Object.keys(x.player.combatants).find(cid => {
      const c = x.player.combatants[cid];
      return c && c.active !== false && c.disputeId === d.id;
    });
    if(combatant) return actResult(false, '你已在一线参战，需先停手才能以斡旋者身份促成处置', changes, facts);
    const cost = choice === 'broker_withdraw' ? { stones:6, lev:1 } : choice === 'broker_goal_change' ? { stones:8, lev:1 } : { stones:0, lev:1 };
    if(num(s.stones, 0) < cost.stones) return actResult(false, '灵石不足（需 ' + cost.stones + '）', changes, facts);
    const lev = spendLeverage(x, cost.lev, '斡旋' + d.title);
    if(!lev.ok) return actResult(false, lev.reason, changes, facts);
    let paid = null;
    if(cost.stones){
      paid = spendPlayerStones(s, x, cost.stones, '斡旋' + d.title, d.causeId);
      if(!paid.ok){ gainLeverage(x, cost.lev, '斡旋未成退还人情'); return actResult(false, paid.reason, changes, facts); }
    }
    const refund = () => { if(paid) s.stones = paid.before; gainLeverage(x, cost.lev, '斡旋未成退还人情'); };
    let res = null;
    if(choice === 'broker_reparations'){
      if(camp && camp.stage === 'active'){
        const scoreA = num(camp.score.claimant, 0), scoreB = num(camp.score.defender, 0);
        const leader = scoreA === scoreB ? (num(camp.sides.claimant.troops, 0) >= num(camp.sides.defender.troops, 0) ? 'claimant' : 'defender') : (scoreA > scoreB ? 'claimant' : 'defender');
        const loser = x.factions[leader === 'claimant' ? d.defenderId : d.claimantId];
        if(!loser || !loser.alive || num(loser.resources.treasury, 0) < 1){ refund(); return actResult(false, '败方国库已空，拿不出赔款，无法以赔偿换停战', changes, facts); }
        res = endCampaign(s, x, camp, month, leader, changes, facts, { reason:'败方以国库赔款换取停战，渡口归属不变', noControlChange:true, method:'reparations', negotiatedBy:PLAYER });
      } else {
        const fa = x.factions[d.claimantId], fb = x.factions[d.defenderId];
        const weaker = num(fa && fa.power, 0) <= num(fb && fb.power, 0) ? fa : fb;
        const other = weaker === fa ? fb : fa;
        if(!weaker || !weaker.alive || !other || num(weaker.resources.treasury, 0) < 1){ refund(); return actResult(false, '较弱一方国库见底，无法赔付', changes, facts); }
        const demand = Math.min(weaker.resources.treasury, 12);
        const before = weaker.resources.treasury;
        weaker.resources.treasury = Math.max(0, round(before - demand, 0));
        other.resources.treasury = Math.max(0, round(other.resources.treasury + demand, 0));
        addLedger(s, x, { id:'rep_settle_' + d.id + '_' + month, kind:'reparations', actorId:weaker.id, key:'treasury', delta:-demand, before, after:weaker.resources.treasury, source:weaker.id, dest:other.id, reason:'对峙赔付换停战', ref:d.id, causeId:d.causeId });
        res = settleDispute(s, x, d, { method:'reparations', mediator:PLAYER, treatyKind:'peace', text:'较弱一方从国库赔付 ' + demand + ' 灵石，另一方撤回夺渡之议。', terms:{ reparations:demand, payerId:weaker.id, payeeId:other.id, controlChanged:false } }, changes, facts);
      }
    } else if(choice === 'broker_withdraw'){
      if(camp && camp.stage === 'active'){
        res = endCampaign(s, x, camp, month, 'stalemate', changes, facts, { reason:'双方接受撤军停火，退回原界', noControlChange:true, method:'withdrawal', negotiatedBy:PLAYER });
      } else {
        res = settleDispute(s, x, d, { method:'withdrawal', mediator:PLAYER, treatyKind:'peace', text:'双方撤去集结，退回原界，渡口维持现有归属。', terms:{ withdrawal:true, controlChanged:false } }, changes, facts);
      }
    } else {
      if(camp && camp.stage === 'active'){
        res = endCampaign(s, x, camp, month, 'stalemate', changes, facts, { reason:'攻方改换诉求：以共管渡口与通行税代替夺地', noControlChange:true, method:'goal_change', negotiatedBy:PLAYER, terms:{ goalChanged:true, newGoal:'shared_toll' } });
      } else {
        res = settleDispute(s, x, d, { method:'goal_change', mediator:PLAYER, treatyKind:'peace', text:'攻方改换诉求：以共管渡口与按月公开的通行税代替夺地。', terms:{ goalChanged:true, newGoal:'shared_toll' } }, changes, facts);
      }
    }
    if(!res || (!res.ok && !res.duplicate)){ refund(); return actResult(false, (res && res.reason) || '斡旋未成', changes, facts); }
    changeRelation(x, d.claimantId, d.defenderId, choice === 'broker_goal_change' ? 6 : 4);
    standingAdd(x, d.claimantId, 1); standingAdd(x, d.defenderId, 1);
    const levBefore = x.player.leverage;
    gainLeverage(x, 1, '斡旋成功获得人情');
    changeRow(changes, 'player.leverage', levBefore, x.player.leverage, '斡旋成功获得人情');
    const summary = choice === 'broker_withdraw' ? '双方撤回集结、退回原界。' : choice === 'broker_goal_change' ? '攻方把诉求改为共管渡口与通行税。' : '败方以国库赔款换取停战。';
    pushHistory(x, { at:month, kind:'settlement', title:'斡旋：' + d.title, text:summary + '渡口归属未变，双方把账记在了同一份和约上。', ids:[d.claimantId, d.defenderId, PLAYER], causeId:d.causeId, disputeId:d.id });
    return actResult(true, '斡旋成功：' + summary + d.title + '转入处置阶段。', changes, facts, { dispute:disputePublic(x, d) });
  }
  if(choice === 'mediate' || choice === 'guarantee'){
    const combatant = Object.keys(x.player.combatants).find(cid => {
      const c = x.player.combatants[cid];
      return c && c.active !== false && c.disputeId === d.id;
    });
    if(combatant) return actResult(false, '你已介入交战，不能同时以中立调停者身份担保', changes, facts);
    if(choice === 'mediate'){
      if(num(s.stones, 0) < 8) return actResult(false, '灵石不足（需 8）', changes, facts);
      const lev = spendLeverage(x, 2, '调停' + d.title);
      if(!lev.ok) return actResult(false, lev.reason, changes, facts);
      const paid = spendPlayerStones(s, x, 8, '调停' + d.title, d.causeId);
      if(!paid.ok){ gainLeverage(x, 2, '调停未成退还人情'); return actResult(false, paid.reason, changes, facts); }
      stopCampaignIfAny(s, x, d, month, changes, facts);
      const res = settleDispute(s, x, d, {
        method:'mediation', mediator:PLAYER, treatyKind:'peace',
        text:'你往返两岸，把税册、撤军与共管巡渡使一并写进和约，' + d.title + '在开火前被压下。',
        terms:{ sharedTollWatch:true, withdrawal:true }
      }, changes, facts);
      if(!res.ok && !res.duplicate){ gainLeverage(x, 2, '调停未成退还人情'); return actResult(false, res.reason, changes, facts); }
      gainLeverage(x, 1, '促成和约');
      standingAdd(x, d.claimantId, 3); standingAdd(x, d.defenderId, 2);
      changeRow(changes, 'player.leverage', lev.after, x.player.leverage, '调停成功获得人情');
      return actResult(true, '和约已经签下：' + d.title + '暂以共管渡口与撤军条款解决，战事不会自动爆发。', changes, facts, { dispute:disputePublic(x, d) });
    }
    if(num(s.stones, 0) < 30) return actResult(false, '灵石不足（需 30 托管担保）', changes, facts);
    const lev = spendLeverage(x, 1, '担保' + d.title);
    if(!lev.ok) return actResult(false, lev.reason, changes, facts);
    const paid = spendPlayerStones(s, x, 30, '托管担保金', d.causeId);
    if(!paid.ok){ gainLeverage(x, 1, '担保未成退还人情'); return actResult(false, paid.reason, changes, facts); }
    const escrowId = 'esc_' + d.id + '_' + month;
    if(!x.player.escrow.some(e => e && e.id === escrowId)){
      x.player.escrow.push({ id:escrowId, amount:30, kind:'guarantee', status:'held', disputeId:d.id, from:month, until:month + 72, treatyId:'' });
      trim(x.player.escrow, 20);
    }
    stopCampaignIfAny(s, x, d, month, changes, facts);
    const res = settleDispute(s, x, d, {
      method:'guarantee', mediator:PLAYER, guarantor:PLAYER, treatyKind:'guarantee', escrowId,
      text:'你把 30 灵石押在第三方，写明任何一方先动兵即失去担保，双方据此停火。',
      terms:{ escrow:30, breachForfeits:true }
    }, changes, facts);
    if(res.treaty){ res.treaty.escrowId = escrowId; const e = x.player.escrow.find(row => row.id === escrowId); if(e) e.treatyId = res.treaty.id; }
    standingAdd(x, d.claimantId, 2); standingAdd(x, d.defenderId, 2);
    gainLeverage(x, 1, '担保促成休战');
    changeRow(changes, 'player.leverage', lev.after, x.player.leverage, '担保促成休战');
    changeRow(changes, 'player.escrow.' + escrowId, null, 30, '担保金托管');
    return actResult(true, '你托管的 30 灵石成为担保。' + d.title + '改为有担保的休战，担保期内不会重新开战。', changes, facts, { dispute:disputePublic(x, d), escrowId });
  }
  if(choice === 'escort'){
    if(!d.placeId || !x.places[d.placeId]) return actResult(false, '争端没有可护送的路口', changes, facts);
    const src = sourceFaction(s, x, ctx.sourceId || '', 'grain', 6);
    if(!src) return actResult(false, '没有可调出的 6 份存粮：护送不能凭空补出军粮', changes, facts);
    const fee = spendPlayerStones(s, x, 2, '雇车护送赈济粮', d.causeId);
    if(!fee.ok) return actResult(false, fee.reason, changes, facts);
    const p = x.places[d.placeId];
    const camp = campaignForDispute(x, d);
    let delivered = 0;
    if(src.id === PLAYER){
      const sx = s.v10Sect, before = Math.max(0, round(sx && sx.resources ? sx.resources.supplies : 0, 0));
      if(before < 6){ s.stones = fee.before; return actResult(false, '自家山门存粮不足 6 份', changes, facts); }
      sx.resources.supplies = Math.max(0, before - 6);
      addLedger(s, x, { id:'escort_player_' + d.id + '_' + month, kind:'transfer', actorId:PLAYER, key:'supplies', delta:-6, before, after:sx.resources.supplies, source:'sect', dest:camp ? camp.id : p.id, reason:'护送赈济粮，途中损耗', ref:d.id, causeId:d.causeId });
      delivered = 5;
    } else {
      const before = src.resources.grain;
      src.resources.grain = Math.max(0, before - 6);
      addLedger(s, x, { id:'escort_' + src.id + '_' + d.id + '_' + month, kind:'transfer', actorId:src.id, key:'grain', delta:-6, before, after:src.resources.grain, source:src.id, dest:camp ? camp.id : p.id, reason:'护送赈济粮，途中损耗 1 份', ref:d.id, causeId:d.causeId });
      delivered = 5;
    }
    if(camp && camp.stage === 'active'){
      const sideKey = resolveDisputeTargetSide(x, d, ctx);
      addCampaignSupplyTransfer(s, x, camp, sideKey, src, delivered, month, 'escort', d.causeId, changes);
    } else {
      p.grainStock = Math.max(0, round(num(p.grainStock, 0) + delivered, 0));
      p.prosperity = Math.min(100, p.prosperity + 1);
      changeRow(changes, 'places.' + p.id + '.grainStock', Math.max(0, num(p.grainStock, 0) - delivered), p.grainStock, '赈济粮入库（途中损耗）');
    }
    standingAdd(x, d.claimantId, 1); standingAdd(x, d.defenderId, 1);
    const levBefore = x.player.leverage;
    gainLeverage(x, 1, '护送粮车获得人情');
    changeRow(changes, 'player.leverage', levBefore, x.player.leverage, '护送粮车获得人情');
    pushHistory(x, { at:month, kind:'relief', title:'护送粮车', text:'你从' + (src.id === PLAYER ? '自家山门' : src.name) + '调出 6 份存粮，送到' + p.name + '，途中损耗 1 份。', ids:[d.claimantId, d.defenderId, src.id === PLAYER ? PLAYER : src.id], causeId:d.causeId, disputeId:d.id });
    changeRow(changes, 'relief.' + d.id + '.' + month, 0, delivered, '有来源的护送补给');
    return actResult(true, '粮食已从实际库存调出，' + delivered + ' 份送达' + p.name + '（途中损耗 1 份）。', changes, facts);
  }
  if(choice === 'rescue'){
    if(!d.placeId || !x.places[d.placeId]) return actResult(false, '争端没有可救援的城邑', changes, facts);
    const src = sourceFaction(s, x, ctx.sourceId || '', 'medicine', 4);
    if(!src) return actResult(false, '没有可调出的 4 份药：救援不能凭空制药', changes, facts);
    const fee = spendPlayerStones(s, x, 2, '雇人运药', d.causeId);
    if(!fee.ok) return actResult(false, fee.reason, changes, facts);
    let delivered = 0;
    if(src.id === PLAYER){
      const sx = s.v10Sect, before = Math.max(0, round(sx && sx.resources ? sx.resources.pills : 0, 0));
      if(before < 4){ s.stones = fee.before; return actResult(false, '自家丹药不足 4 份', changes, facts); }
      sx.resources.pills = Math.max(0, before - 4);
      delivered = 3;
      addLedger(s, x, { id:'rescue_player_' + d.id + '_' + month, kind:'transfer', actorId:PLAYER, key:'pills', delta:-4, before, after:sx.resources.pills, source:'sect', dest:d.placeId, reason:'救援缺药城，途中损耗', ref:d.id, causeId:d.causeId });
    } else {
      const before = src.resources.medicine;
      src.resources.medicine = Math.max(0, before - 4);
      delivered = 3;
      addLedger(s, x, { id:'rescue_' + src.id + '_' + d.id + '_' + month, kind:'transfer', actorId:src.id, key:'medicine', delta:-4, before, after:src.resources.medicine, source:src.id, dest:d.placeId, reason:'救援缺药城，途中损耗 1 份', ref:d.id, causeId:d.causeId });
    }
    const p = x.places[d.placeId];
    p.medicineStock = Math.max(0, round(p.medicineStock + delivered, 0));
    if(p.medicineStock >= p.medicineNeed) p.shortage = false;
    p.causeIds = Array.from(new Set(p.causeIds.concat([d.causeId]))).slice(-24);
    standingAdd(x, d.claimantId, 1); standingAdd(x, d.defenderId, 1);
    const levBefore = x.player.leverage;
    gainLeverage(x, 1, '送药救急获得人情');
    changeRow(changes, 'player.leverage', levBefore, x.player.leverage, '送药救急获得人情');
    pushHistory(x, { at:month, kind:'rescue', title:'送药进城', text:'你从' + (src.id === PLAYER ? '自家丹房' : src.name) + '调出 4 份药，送到' + p.name + '，途中损耗 1 份。', ids:[d.claimantId, d.defenderId, src.id === PLAYER ? PLAYER : src.id], causeId:d.causeId, disputeId:d.id });
    changeRow(changes, 'places.' + p.id + '.medicineStock', p.medicineStock - delivered, p.medicineStock, '有来源的药品救援');
    return actResult(true, '来自实际药库的 3 份药送达' + p.name + (p.shortage ? '，但仍未补足全部缺口。' : '，缺药状况缓解。'), changes, facts);
  }
  if(choice === 'cut_supply'){
    if(!d.placeId || !x.places[d.placeId]) return actResult(false, '这里没有可封锁的关隘', changes, facts);
    const sideKey = resolveDisputeTargetSide(x, d, ctx);
    const targetId = sideKey === 'claimant' ? d.claimantId : d.defenderId;
    const lev = spendLeverage(x, 1, '断粮施压');
    if(!lev.ok) return actResult(false, lev.reason, changes, facts);
    const paid = spendPlayerStones(s, x, 6, '买通脚夫断粮', d.causeId);
    if(!paid.ok){ gainLeverage(x, 1, '断粮未成退还人情'); return actResult(false, paid.reason, changes, facts); }
    const member = x.player.membershipId ? x.player.memberships.find(m => m.id === x.player.membershipId && m.active !== false) : null;
    const issuerId = member && x.factions[member.factionId] && x.factions[member.factionId].alive ? member.factionId : PLAYER;
    const id = 'emb_cut_' + d.id + '_' + targetId + '_' + month;
    const res = createEmbargo(s, x, { id, issuerId, targetId, placeIds:[d.placeId], months:clamp(round(ctx.months, 18), 3, 36), kind:'cut_supply', causeId:d.causeId, disputeId:d.id, reason:'你买通脚夫与渡船，切断' + (x.factions[targetId] ? x.factions[targetId].name : targetId) + '的补给线' }, changes, facts);
    if(!res.ok){ s.stones = paid.before; gainLeverage(x, 1, '断粮未成退还人情'); return actResult(false, res.reason, changes, facts); }
    standingAdd(x, targetId, -8);
    d.history.push({ at:month, kind:'cut_supply', text:'补给线被外部插手切断，' + (x.factions[targetId] ? x.factions[targetId].name : targetId) + '的前线很快将无粮可补。', causeId:d.causeId });
    trim(d.history, 30);
    if(member) standingAdd(x, member.factionId, 1);
    changeRow(changes, 'player.leverage', lev.before, lev.after, '断粮施压');
    return actResult(true, '补给线已切断。已出库的军粮不会被凭空抹除，但前线此后的补粮会中断。', changes, facts, { embargo:clone(res.embargo) });
  }
  if(choice === 'join_claimant_war' || choice === 'join_defender_war'){
    if(d.stage !== 'war') return actResult(false, '战事尚未开始，可先以客卿或短期契约入局', changes, facts);
    const camp = campaignForDispute(x, d);
    if(!camp || camp.stage !== 'active') return actResult(false, '战役已经结束，不能再加入', changes, facts);
    const sideKey = choice === 'join_claimant_war' ? 'claimant' : 'defender';
    const existing = x.player.combatants[camp.id];
    if(existing && existing.active !== false) return actResult(false, '你已在这场战役中站队，个人对决不会重复结算', changes, facts);
    const lev = spendLeverage(x, 1, '签志愿客卿书');
    if(!lev.ok) return actResult(false, lev.reason, changes, facts);
    const sideFaction = sideKey === 'claimant' ? d.claimantId : d.defenderId;
    const otherFaction = sideKey === 'claimant' ? d.defenderId : d.claimantId;
    x.player.combatants[camp.id] = {
      side:sideKey, disputeId:d.id, campaignId:camp.id, active:true, joinedAt:month,
      realm:num(s.realm, 0), layer:num(s.layer, 0), battles:0, wounds:0, duelSettledId:''
    };
    camp.sides[sideKey].playerJoinedAt = month;
    x.player.neutral[d.id] = false;
    standingAdd(x, sideFaction, 9); standingAdd(x, otherFaction, -9);
    pushHistory(x, { at:month, kind:'battle-join', title:'志愿参战', text:'你以客卿身份站到' + (x.factions[sideFaction] ? x.factions[sideFaction].name : sideFaction) + '一侧。你带来的是个人战力与决断，不是凭空变出的军队；生死仍由 06，个人对决由 09 处理。', ids:[sideFaction, otherFaction, PLAYER], causeId:d.causeId, disputeId:d.id });
    addEvent(x, { at:month, kind:'battle', text:'你加入' + d.title + '的前线，未触发任何自动征兵或私人扣款。', actorIds:[sideFaction, PLAYER], causeId:d.causeId, disputeId:d.id });
    changeRow(changes, 'player.combatants.' + camp.id, null, { side:sideKey, disputeId:d.id }, '志愿参战');
    changeRow(changes, 'player.leverage', lev.before, lev.after, '签志愿书');
    return actResult(true, '你已在一线助战。此后每轮的战果会记在' + d.title + '名下，个人对决仍须由 09 单独结算一次。', changes, facts);
  }
  return actResult(false, '这场争端眼下不能这样处置', changes, facts);
}

function consume(s, fact){
  s = stateNow(s);
  const x = ensure(s);
  if(!x || !fact || typeof fact !== 'object') return { ok:false, reason:'缺少事实', changes:[], facts:[] };
  const id = String(fact.id || '');
  if(!id) return { ok:false, reason:'事实缺少稳定 id', changes:[], facts:[] };
  if(x.inbox[id]) return { ok:true, duplicate:true, reason:'同一事实已消费', changes:[], facts:[] };
  const type = String(fact.type || '');
  const month = nowMonth(s);
  const changes = [], facts = [];
  if(type === 'people.died' || type === 'person.died' || type === 'people.playerDied'){
    const personId = String((fact.data && (fact.data.personId || fact.data.id)) || (fact.actorIds && fact.actorIds[0]) || '');
    const playerDead = type === 'people.playerDied' || personId === PLAYER || arr(fact.actorIds).indexOf(PLAYER) >= 0;
    if(playerDead){
      x.player.alive = false; x.player.retired = true;
      x.player.memberships.forEach(m => { if(m && m.active !== false){ m.active = false; m.endReason = 'death'; m.endedAt = month; } });
      x.player.membershipId = '';
      Object.keys(x.player.combatants).forEach(cid => { if(x.player.combatants[cid]) x.player.combatants[cid].active = false; });
      changeRow(changes, 'player.alive', true, false, '人物身故事实');
    }
    Object.keys(x.factions).forEach(fid => {
      const f = x.factions[fid];
      if(!f || !f.alive) return;
      let lost = 0;
      f.offices.forEach(office => {
        if(office && office.personId === personId && !office.vacant){
          office.vacant = true; office.vacantSince = month; office.causeId = 'death_' + id;
          f.positionLosses.push({ officeId:office.id, personId, name:office.name, role:office.role, at:month, causeId:'death_' + id, disputeId:'', warId:'' });
          lost++;
        }
      });
      if(f.rulerId === personId){
        const next = f.offices.find(o => o && !o.vacant && o.personId !== personId);
        f.rulerId = next ? next.personId : '';
      }
      if(lost){ trim(f.positionLosses, 30); changeRow(changes, 'factions.' + fid + '.offices.vacant', false, true, '人物身故，职位出缺'); }
      if(f.isPlayer && playerDead){ f.autonomous = true; f.successorId = f.rulerId || f.successorId; }
    });
  } else if(type === 'paths.duelSettled' || type === 'paths.duelResolved' || type === 'battle.duelSettled' || type === 'combat.duelSettled'){
    const campaignId = String((fact.data && (fact.data.campaignId || fact.data.warId || fact.data.campaign)) || '');
    const camp = campaignId ? x.campaigns[campaignId] : null;
    if(!camp) return { ok:false, reason:'个人对决指向的战役不存在', changes:[], facts:[] };
    if(camp.duelSettledId) return { ok:true, duplicate:true, reason:'这场战役的个人对决已经结算', changes:[], facts:[] };
    let side = String((fact.data && (fact.data.winnerSide || fact.data.side)) || '').toLowerCase();
    if(side !== 'claimant' && side !== 'defender'){
      const winnerFactionId = String((fact.data && fact.data.winnerFactionId) || '');
      if(winnerFactionId && winnerFactionId === camp.sides.claimant.own.factionId) side = 'claimant';
      else if(winnerFactionId && winnerFactionId === camp.sides.defender.own.factionId) side = 'defender';
    }
    if(side !== 'claimant' && side !== 'defender') return { ok:false, reason:'对决结果缺少可识别的胜负方', changes:[], facts:[] };
    camp.duelSettledId = id;
    camp.duel = { factId:id, winnerSide:side, at:month, consumed:false, source:String(fact.source || '09') };
    changeRow(changes, 'campaigns.' + campaignId + '.duel', null, { factId:id, winnerSide:side }, '09 个人对决结果只接入一次');
  } else if(type.indexOf('factions.') === 0){
    return { ok:true, ignored:true, duplicate:false, reason:'本域不反向覆盖自己投递的政治事实', changes:[], facts:[] };
  } else {
    x.inbox[id] = { type, at:month, ignored:true };
    return { ok:true, ignored:true, changed:false, reason:'与政治战争真值无关的事实已登记', changes:[], facts:[] };
  }
  x.inbox[id] = { type, at:month };
  const keys = Object.keys(x.inbox);
  if(keys.length > 600){
    keys.sort((a, b) => num(x.inbox[a].at, 0) - num(x.inbox[b].at, 0));
    keys.slice(0, keys.length - 600).forEach(key => { delete x.inbox[key]; });
  }
  syncLegacy(s, x);
  return { ok:true, consumed:true, changes, facts };
}

function audit(s){
  s = stateNow(s);
  const x = readState(s);
  const issues = [];
  const bad = (kind, path, detail) => { if(issues.length < 80) issues.push({ kind, path, detail:detail == null ? '' : String(detail) }); };
  if(!x) return { ok:false, issues:[{ kind:'state', path:'state', detail:'missing' }], checked:0 };
  Object.keys(x.factions).forEach(id => {
    const f = x.factions[id];
    ['treasury','grain','medicine','recruits','arms'].forEach(key => {
      const value = num(f.resources[key], NaN);
      if(!Number.isFinite(value) || value < 0) bad('resource', 'factions.' + id + '.resources.' + key, value);
    });
    ['troops','deployed','training','morale'].forEach(key => {
      const value = num(f.military[key], NaN);
      if(!Number.isFinite(value) || value < 0) bad('military', 'factions.' + id + '.military.' + key, value);
    });
    if(f.military.deployed > f.military.troops) bad('deployed', 'factions.' + id + '.military.deployed', f.military.deployed + '>' + f.military.troops);
    const counts = {};
    f.landIds.forEach(pid => { counts[pid] = (counts[pid] || 0) + 1; });
    Object.keys(counts).forEach(pid => { if(counts[pid] > 1) bad('land-duplicate', 'factions.' + id + '.landIds', pid); });
    f.landIds.forEach(pid => {
      const p = x.places[pid];
      if(!p) bad('land-missing', 'factions.' + id + '.landIds', pid);
      else if(p.ownerId !== id) bad('land-owner', 'places.' + pid + '.ownerId', p.ownerId + ' != ' + id);
    });
  });
  Object.keys(x.places).forEach(pid => {
    const p = x.places[pid];
    if(p.ownerId && (!x.factions[p.ownerId] || !x.factions[p.ownerId].alive)) bad('place-owner', 'places.' + pid + '.ownerId', p.ownerId);
    p.blockedBy.forEach(id => { if(!x.embargoes[id]) bad('route-block', 'places.' + pid + '.blockedBy', id); });
  });
  Object.keys(x.campaigns).forEach(cid => {
    const camp = x.campaigns[cid];
    ['claimant','defender'].forEach(sideKey => {
      const side = camp.sides[sideKey];
      const sourceSum = side.supplySources.reduce((sum, row) => sum + Math.max(0, num(row.amount, 0)), 0);
      if(Math.abs(sourceSum - side.supplied) > 1) bad('supply-source', 'campaigns.' + cid + '.' + sideKey + '.supplied', sourceSum + ' != ' + side.supplied);
      const balance = side.supplied - side.consumed - side.returned - side.spoil - side.supplies;
      if(Math.abs(balance) > 1) bad('supply-balance', 'campaigns.' + cid + '.' + sideKey, balance);
      if(side.supplies < 0) bad('supply-negative', 'campaigns.' + cid + '.' + sideKey + '.supplies', side.supplies);
      const counted = side.own.troops + side.allies.reduce((sum, row) => sum + Math.max(0, num(row.troops, 0)), 0);
      if(Math.abs(counted - side.troops) > 0) bad('campaign-troops', 'campaigns.' + cid + '.' + sideKey + '.troops', counted + ' != ' + side.troops);
      side.supplySources.forEach((row, i) => {
        if(!row.id || !row.factionId || !row.source) bad('supply-quote', 'campaigns.' + cid + '.' + sideKey + '.supplySources[' + i + ']', JSON.stringify(row));
      });
    });
    const ended = camp.stage === 'ended';
    if(ended && !camp.outcome) bad('campaign-outcome', 'campaigns.' + cid, 'ended without outcome');
  });
  const ledgerIds = new Set();
  x.ledger.forEach(row => {
    if(row && row.id && row.kind === 'reparations'){
      if(ledgerIds.has(row.id)) bad('reparations-duplicate', 'ledger.' + row.id, 'duplicate');
      ledgerIds.add(row.id);
    }
  });
  const factIds = new Set();
  x.outbox.forEach(fact => {
    if(fact && fact.id && factIds.has(fact.id)) bad('fact-duplicate', 'outbox.' + fact.id, 'duplicate');
    if(fact && fact.id) factIds.add(fact.id);
  });
  Object.keys(x.treaties).forEach(id => {
    const t = x.treaties[id];
    if(!t || t.active === false) return;
    t.parties.forEach(pid => { if(pid !== PLAYER && (!x.factions[pid] || !x.factions[pid].alive)) bad('treaty-party', 'treaties.' + id, pid); });
  });
  return { ok:issues.length === 0, issues, checked:Object.keys(x.factions).length + Object.keys(x.campaigns).length + Object.keys(x.places).length, samples:issues.slice(0, 8) };
}

function ensurePlayerFaction(s, x){
  if(!s.v10Sect || !s.v10Sect.created) return x.factions[PLAYER] || null;
  let f = x.factions[PLAYER];
  if(!f){
    const def = factionDefsForSeed(s).find(row => row.id === PLAYER);
    if(def){ makeFaction(s, x, def, s.v10Sect.world && s.v10Sect.world.factions ? s.v10Sect.world.factions[PLAYER] : null); ensureWorldLand(x, s); }
    f = x.factions[PLAYER];
  }
  if(f && s.v10Sect.profile && s.v10Sect.profile.name) f.name = s.v10Sect.profile.name;
  if(f && s.v10Sect.world && s.v10Sect.world.factions && s.v10Sect.world.factions[PLAYER]) f.worldId = s.v10Sect.world.factions[PLAYER].worldId || f.worldId;
  return f || null;
}
function onSectAbdicate(s, info){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return { ok:false, reason:'势力状态未建立' };
  const f = ensurePlayerFaction(s, x);
  if(!f) return { ok:false, reason:'没有可承续的玩家宗门势力' };
  const heir = obj(info && info.heir ? info.heir : info);
  f.autonomous = true;
  f.successorId = String(heir.personId || heir.id || f.rulerId || '');
  if(f.successorId) f.rulerId = f.successorId;
  f.offices.forEach(o => { if(o.personId === f.successorId && !o.vacant) o.since = nowMonth(s); });
  pushHistory(x, { at:nowMonth(s), kind:'succession', title:f.name + '退位承续', text:'你退居幕后，' + (heir.name || '继任者') + '接掌日常政务；山门、领地与在办战争继续按月演化。', ids:[f.id, f.successorId].filter(Boolean) });
  f.history.push({ at:nowMonth(s), kind:'succession', text:'宗主退位，' + (heir.name || '继任者') + '接掌政务。' });
  trim(f.history, 30);
  syncLegacy(s, x);
  return { ok:true, faction:clone(f), autonomous:true };
}
function onSectCreated(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return { ok:false, reason:'势力状态未建立' };
  const f = ensurePlayerFaction(s, x);
  if(!f) return { ok:false, reason:'玩家宗门尚未写入势力真值' };
  f.autonomous = !!(s.v10Sect && s.v10Sect.politics && s.v10Sect.politics.retired);
  syncLegacy(s, x);
  return { ok:true, faction:clone(f) };
}
function closePairTreaties(s, x, a, b, month, status){
  let closed = 0;
  Object.keys(x.treaties).forEach(id => {
    const t = x.treaties[id];
    if(!t || t.active === false) return;
    if(['alliance','vassal','non_aggression','guarantee'].indexOf(t.kind) < 0) return;
    if(!((t.parties[0] === a && t.parties[1] === b) || (t.parties[0] === b && t.parties[1] === a))) return;
    t.active = false; t.endedAt = month; t.status = status || 'ended';
    if(t.kind === 'vassal'){
      const over = x.factions[t.parties[0]], vas = x.factions[t.parties[1]];
      if(vas && vas.overlordId === t.parties[0]) vas.overlordId = '';
      if(over) removeValue(over.vassalIds, t.parties[1]);
    }
    emitFact(s, x, 'factions.treaty', (x.factions[t.parties[0]] || {}).worldId || '', t.parties.concat(t.guarantor ? [t.guarantor] : []),
      { treatyId:id, kind:t.kind, parties:t.parties.slice(), active:false, until:t.until, disputeId:t.disputeId || '', causeId:t.causeId || '', status:t.status },
      'close|' + id);
    closed++;
  });
  return closed;
}
function bridgeLegacyDiplomacy(s, targetId, act, payload, legacyRow){
  s = stateNow(s);
  if(!s) return { ok:false, reason:'命途尚未落笔' };
  const x = ensure(s);
  const f = x && x.factions[targetId];
  if(!f) return { ok:false, reason:'目标势力不在政治真值中' };
  const pf = ensurePlayerFaction(s, x);
  if(!pf) return { ok:false, reason:'玩家尚无山门势力' };
  const row = obj(legacyRow);
  const month = nowMonth(s);
  const rel = clamp(num(row.relation, 0), -100, 100);
  setRelation(x, PLAYER, targetId, rel);
  if(row.ally){
    addUnique(pf.allies, targetId, 24); addUnique(f.allies, PLAYER, 24);
    removeValue(pf.enemies, targetId); removeValue(f.enemies, PLAYER);
    if(!activeTreaty(x, PLAYER, targetId, 'alliance', month, '')){
      signTreaty(s, x, { kind:'alliance', parties:[PLAYER, targetId], months:60, text:pf.name + '与' + f.name + '经既有外交渠道缔结同盟。' }, [], []);
      setRelation(x, PLAYER, targetId, rel);
    }
  } else {
    removeValue(pf.allies, targetId); removeValue(f.allies, PLAYER);
  }
  if(row.status === 'vassal'){
    f.overlordId = PLAYER; addUnique(pf.vassalIds, targetId, 20);
    if(!activeTreaty(x, PLAYER, targetId, 'vassal', month, '')){
      signTreaty(s, x, { kind:'vassal', parties:[PLAYER, targetId], months:120, text:f.name + '向' + pf.name + '递上附庸书。' }, [], []);
      setRelation(x, PLAYER, targetId, rel);
    }
  } else if(act === 'break'){
    f.overlordId = ''; removeValue(pf.vassalIds, targetId);
  }
  if(row.status === 'war' || act === 'declarewar'){
    addUnique(pf.enemies, targetId, 24); addUnique(f.enemies, PLAYER, 24);
    removeValue(pf.allies, targetId); removeValue(f.allies, PLAYER);
    setRelation(x, PLAYER, targetId, Math.min(rel, -60));
    const open = Object.keys(x.disputes).map(id => x.disputes[id]).find(d => d && d.stage !== 'settled' && d.stage !== 'closed' &&
      ((d.claimantId === PLAYER && d.defenderId === targetId) || (d.claimantId === targetId && d.defenderId === PLAYER)));
    if(!open){
      const place = Object.keys(x.places).map(id => x.places[id]).find(p => p && p.ownerId === targetId && p.worldId === f.worldId) ||
        Object.keys(x.places).map(id => x.places[id]).find(p => p && p.worldId === f.worldId && p.kind === 'frontier' && !p.ownerId);
      if(place){
        const id = 'dsp_player_' + targetId + '_' + month;
        if(!x.disputes[id]){
          x.disputes[id] = {
            id, kind:'player_war', placeId:place.id, title:pf.name + '与' + f.name + '的战事',
            claimantId:PLAYER, defenderId:targetId,
            cause:{ kind:'declared_war', summary:'旧账与边境冲突无人肯退，战书已经送到。', proof:'双方使节的往还文书能辨出谁先撕毁和约。', evidenceSide:'defender', public:true },
            causeId:'cause_war_' + id, stage:'war', openedAt:month, warningAt:month, deadline:month, tension:100, severity:80,
            demands:[], offers:[], evidence:{ found:false, holder:'', text:'' }, warId:'', settlement:null, reopenAt:0,
            warnings:1, mediatorIds:[], history:[{ at:month, kind:'cause', text:'战书已下，双方进入交战状态。', causeId:'cause_war_' + id }]
          };
          x.stats.disputes = (x.stats.disputes || 0) + 1;
        }
      }
    }
  }
  if(act === 'break') closePairTreaties(s, x, PLAYER, targetId, month, 'broken');
  if(act === 'truce' && num(row.truceUntil, 0) > month){
    const months = Math.max(6, round(num(row.truceUntil, 0) - month, 24));
    if(!activeTreaty(x, PLAYER, targetId, 'non_aggression', month, '')){
      signTreaty(s, x, { kind:'non_aggression', parties:[PLAYER, targetId], months, text:'双方约定停战，边界暂熄烽火。' }, [], []);
      setRelation(x, PLAYER, targetId, rel);
    }
  }
  if(act === 'spy' || row.intelKnown) x.player.intel[targetId] = month;
  syncLegacy(s, x);
  return { ok:true, relation:relationOf(x, PLAYER, targetId, s) };
}
function bridgeOnce(x, key, month){
  if(!x.bridges || typeof x.bridges !== 'object' || Array.isArray(x.bridges)) x.bridges = {};
  const id = String(key || '');
  if(!id || x.bridges[id]) return false;
  x.bridges[id] = Math.max(1, round(month, 1));
  const keys = Object.keys(x.bridges);
  if(keys.length > 500){
    keys.sort((a, b) => num(x.bridges[a], 0) - num(x.bridges[b], 0));
    keys.slice(0, keys.length - 500).forEach(k => { delete x.bridges[k]; });
  }
  return true;
}
function legacyFactionRow(s, factionId){
  const w = s && s.v10Sect && s.v10Sect.world;
  return w && w.factions ? w.factions[factionId] || null : null;
}
function mirrorLegacyFaction(f, row, month){
  if(!f || !row) return false;
  if(Number.isFinite(Number(row.power))) f.power = clamp(round(row.power, f.power), 0, 1000000);
  if(Number.isFinite(Number(row.stability))) f.stability = clamp(round(row.stability, f.stability), 0, 100);
  if(Number.isFinite(Number(row.population))) f.population = Math.max(0, round(row.population, f.population));
  if(Number.isFinite(Number(row.wealth))) f.wealth = Math.max(0, round(row.wealth, f.wealth));
  if(Number.isFinite(Number(row.warsWon))) f.warsWon = Math.max(0, round(row.warsWon, f.warsWon));
  if(Number.isFinite(Number(row.warsLost))) f.warsLost = Math.max(0, round(row.warsLost, f.warsLost));
  if(typeof row.alive === 'boolean' && row.alive === false){
    f.alive = false; f.status = 'fallen'; f.fallenAt = Math.max(1, round(row.fallenAt, month || 1));
  }
  return true;
}
function bridgeWarResolved(s, war, win){
  s = stateNow(s);
  if(!s || !war) return { ok:false };
  const x = ensure(s);
  if(!x) return { ok:false };
  const f = x.factions[war.targetId];
  if(!f) return { ok:false };
  const month = nowMonth(s);
  if(!bridgeOnce(x, 'war-resolved|' + war.id, month)) return { ok:true, duplicate:true };
  const actualWin = war.outcome ? !!war.outcome.win : !!win;
  const legacyTarget = legacyFactionRow(s, war.targetId);
  if(!mirrorLegacyFaction(f, legacyTarget, month)){
    if(actualWin){
      f.power = Math.max(40, round(f.power * 0.70));
      f.stability = clamp(f.stability - 8, 0, 100);
      f.warsLost = Math.max(0, round(f.warsLost, 0) + 1);
    } else {
      f.power = Math.min(1000000, round(f.power * 1.08));
      f.stability = clamp(f.stability + 3, 0, 100);
      f.warsWon = Math.max(0, round(f.warsWon, 0) + 1);
    }
  }
  const pf = x.factions[PLAYER];
  if(pf){
    const legacyPlayer = legacyFactionRow(s, PLAYER);
    if(!mirrorLegacyFaction(pf, legacyPlayer, month)){
      if(actualWin) pf.warsWon = Math.max(0, round(pf.warsWon, 0) + 1);
      else pf.warsLost = Math.max(0, round(pf.warsLost, 0) + 1);
    }
  }
  maybeEmitViewFact(s, x);
  syncLegacy(s, x);
  return { ok:true };
}
function bridgeWarPeace(s, war, pick, win, peaceBefore){
  s = stateNow(s);
  if(!s || !war) return { ok:false };
  const x = ensure(s), month = nowMonth(s);
  const target = x.factions[war.targetId];
  const pf = ensurePlayerFaction(s, x);
  if(!target || !pf) return { ok:false };
  peaceBefore = obj(peaceBefore);
  const treasuryBefore = target.resources.treasury;
  const playerTreasuryBefore = pf.resources.treasury;
  const alias = { vassal:'puppet', loot:'resources', compensation:'reparations', accept_surrender:'surrender', truce:'surrender', tolerate:'release', endure_retreat:'endure' };
  const choice = alias[pick] || pick;
  const actualWin = war.outcome ? !!war.outcome.win : !!win;
  const allowed = actualWin ? ['annex','puppet','recruit','resources','reparations','surrender','release'] : ['endure','revenge','exile'];
  if(allowed.indexOf(choice) < 0) return { ok:false, reason:'这场战争的胜负不允许这种处置方式' };
  if(!bridgeOnce(x, 'war-peace|' + war.id, month)) return { ok:true, duplicate:true };
  const legacyTarget = legacyFactionRow(s, war.targetId);
  const legacyPlayer = legacyFactionRow(s, PLAYER);
  const beforeOwner = {};
  if(actualWin){
    if(choice === 'annex'){
      const moved = target.landIds.slice();
      moved.forEach(pid => {
        const p = x.places[pid];
        if(!p || p.ownerId !== target.id) return;
        beforeOwner[pid] = p.ownerId;
        p.ownerId = PLAYER; p.controlSince = month;
        p.claimantIds = Array.from(new Set([PLAYER, target.id].concat(p.claimantIds || []))).slice(0, 4);
        addUnique(pf.landIds, pid, 20);
        p.causeIds = Array.from(new Set((p.causeIds || []).concat(['legacy_war_' + war.id]))).slice(-24);
        addRouteHistory(p, { at:month, kind:'war-end', text:pf.name + '接管' + p.name + '。', causeId:'legacy_war_' + war.id });
        refreshPlaceRoutes(x, p);
        emitFact(s, x, 'factions.controlChanged', p.worldId, [target.id, PLAYER],
          { placeId:p.id, previousOwnerId:target.id, ownerId:PLAYER, causeId:'legacy_war_' + war.id, disputeId:'', warId:'legacy:' + war.id, reason:'旧战争系统吞并' },
          'legacywar|' + war.id + '|' + p.id);
        const status = routeStatusFor(x, p.id);
        emitFact(s, x, 'factions.embargo', p.worldId, [target.id, PLAYER],
          { embargoId:'legacy-war-end:' + war.id + ':' + p.id, issuerId:target.id, targetId:PLAYER, active:false, placeId:p.id, open:status.open, routes:status.routes, causeId:'legacy_war_' + war.id, disputeId:'', reason:'战后重定通路' },
          'legacywar-routes|' + war.id + '|' + p.id + '|' + status.open);
      });
      target.landIds = [];
      target.alive = false; target.status = 'fallen'; target.fallenAt = month;
      target.stability = 0; target.legitimacy = 0; target.power = 0; target.overlordId = '';
      target.military.troops = 0; target.military.deployed = 0;
      target.reconstruction.claimPlaceIds = Array.from(new Set(target.reconstruction.claimPlaceIds.concat(moved))).slice(0, 8);
      target.reconstruction.eligibleAt = month + 9;
      target.reconstruction.exiles = Math.max(30, round(target.population * 0.35));
      removeValue(pf.allies, target.id); removeValue(target.allies, PLAYER); removeValue(pf.vassalIds, target.id);
      setRelation(x, PLAYER, target.id, -100);
      x.stats.fallen = (x.stats.fallen || 0) + 1;
      closePairTreaties(s, x, PLAYER, target.id, month, 'ended');
      Object.keys(x.treaties).forEach(id => {
        const t = x.treaties[id];
        if(!t || t.active === false) return;
        if(t.parties.indexOf(target.id) >= 0){
          t.active = false; t.endedAt = month; t.status = 'ended';
          emitFact(s, x, 'factions.treaty', target.worldId, t.parties.concat(t.guarantor ? [t.guarantor] : []),
            { treatyId:id, kind:t.kind, parties:t.parties.slice(), active:false, until:t.until, disputeId:t.disputeId || '', causeId:'legacy_war_' + war.id, status:'ended' },
            'legacywar-treaty|' + war.id + '|' + id);
        }
      });
      Object.keys(x.disputes).forEach(id => {
        const d = x.disputes[id];
        if(!d || (d.claimantId !== target.id && d.defenderId !== target.id)) return;
        if(d.stage === 'settled' || d.stage === 'closed') return;
        d.stage = 'settled'; d.reopenAt = month + 999;
        d.settlement = { at:month, kind:'war', winner:'player', mediatedBy:'', guarantor:'', treatyId:'', causeId:d.causeId, terms:{ annexedBy:PLAYER } };
        d.history.push({ at:month, kind:'settled', text:target.name + '被吞并，相关争端随之终止。', causeId:d.causeId });
      });
      Object.keys(x.campaigns).forEach(id => {
        const camp = x.campaigns[id];
        if(!camp || camp.stage !== 'active') return;
        if(camp.sides.claimant.own.factionId === target.id || camp.sides.defender.own.factionId === target.id){
          endCampaign(s, x, camp, month, 'stalemate', [], [], { reason:'一方被吞并，战事终止', noControlChange:true, method:'withdrawal' });
        }
      });
    } else if(choice === 'puppet'){
      target.overlordId = PLAYER; addUnique(pf.vassalIds, target.id, 20);
      if(!activeTreaty(x, PLAYER, target.id, 'vassal', month, '')){
        signTreaty(s, x, { kind:'vassal', parties:[PLAYER, target.id], months:120, causeId:'legacy_war_' + war.id, text:target.name + '向' + pf.name + '称臣纳贡。' }, [], []);
      }
      setRelation(x, PLAYER, target.id, Math.max(-100, Math.min(100, Math.round(relationOf(x, PLAYER, target.id, s)))));
    } else if(choice === 'recruit'){
      if(!legacyTarget){
        target.power = Math.max(30, round(target.power * 0.86));
        target.stability = clamp(target.stability - 4, 0, 100);
        target.population = Math.max(20, round(target.population * 0.92));
      }
    } else if(choice === 'resources'){
      if(!legacyTarget){
        target.power = Math.max(30, round(target.power * 0.85));
        target.resources.treasury = Math.max(0, round(target.resources.treasury * 0.72));
      }
    } else if(choice === 'reparations'){
      const paid = Math.max(0, round(num(s.stones, 0) - num(peaceBefore.stones, num(s.stones, 0)), 0));
      let recordedReparation = false;
      if(paid > 0){
        const transfer = Math.min(treasuryBefore, paid);
        if(transfer > 0){
          target.resources.treasury = Math.max(0, round(treasuryBefore - transfer, 0));
          pf.resources.treasury = Math.max(0, round(playerTreasuryBefore + transfer, 0));
          addLedger(s, x, { id:'legacy_war_rep_' + war.id, kind:'reparations', actorId:target.id, key:'treasury', delta:-transfer, before:treasuryBefore, after:target.resources.treasury, source:target.id, dest:PLAYER, reason:'旧战争胜后赔偿', ref:String(war.id || ''), causeId:'legacy_war_' + war.id });
          recordedReparation = true;
        }
      }
      if(!legacyTarget && !recordedReparation){
        target.power = Math.max(30, round(target.power * 0.90));
        const demand = Math.min(target.resources.treasury, 24);
        if(demand > 0){
          const before = target.resources.treasury;
          target.resources.treasury = Math.max(0, round(before - demand, 0));
          pf.resources.treasury = Math.max(0, round(pf.resources.treasury + demand, 0));
          addLedger(s, x, { id:'legacy_war_rep_' + war.id, kind:'reparations', actorId:target.id, key:'treasury', delta:-demand, before, after:target.resources.treasury, source:target.id, dest:PLAYER, reason:'旧战争胜后赔偿', ref:war.id, causeId:'legacy_war_' + war.id });
        }
      }
      if(!activeTreaty(x, PLAYER, target.id, 'peace', month, '')){
        signTreaty(s, x, { kind:'peace', parties:[PLAYER, target.id], months:12, causeId:'legacy_war_' + war.id, text:target.name + '以国库赔款换取停战，旧盟约暂押后。' }, [], []);
      }
    } else if(choice === 'surrender'){
      if(!legacyTarget){
        target.power = Math.max(30, round(target.power * 0.72));
        target.stability = clamp(target.stability - 8, 0, 100);
      }
      removeValue(target.enemies, PLAYER); removeValue(pf.enemies, target.id);
      if(!activeTreaty(x, PLAYER, target.id, 'peace', month, '')){
        signTreaty(s, x, { kind:'peace', parties:[PLAYER, target.id], months:36, causeId:'legacy_war_' + war.id, text:target.name + '接受停战条件，保留独立传承。' }, [], []);
      }
    } else if(choice === 'release'){
      if(!legacyTarget){
        target.power = Math.max(30, round(target.power * 0.82));
        target.stability = clamp(target.stability + 2, 0, 100);
      }
      removeValue(target.enemies, PLAYER); removeValue(pf.enemies, target.id);
      if(!activeTreaty(x, PLAYER, target.id, 'non_aggression', month, '')){
        signTreaty(s, x, { kind:'non_aggression', parties:[PLAYER, target.id], months:24, causeId:'legacy_war_' + war.id, text:'双方放回俘虏，约定边界暂不再战。' }, [], []);
      }
    }
  } else {
    if(choice === 'revenge'){ addUnique(target.enemies, PLAYER, 24); addUnique(pf.enemies, target.id, 24); }
    else { removeValue(target.enemies, PLAYER); removeValue(pf.enemies, target.id); }
    if(!legacyTarget && (choice === 'endure' || choice === 'exile')) target.power = Math.max(10, round(target.power * 1.02));
    if(choice === 'exile' && pf.landIds.length > 1){
      const pid = pf.landIds[pf.landIds.length - 1];
      const place = x.places[pid];
      if(place && place.ownerId === PLAYER){
        place.ownerId = '';
        pf.landIds = pf.landIds.filter(id => id !== pid);
        emitFact(s, x, 'factions.controlChanged', place.worldId, [PLAYER],
          { placeId:pid, previousOwnerId:PLAYER, ownerId:'', causeId:'legacy_war_' + war.id, disputeId:'', warId:'legacy:' + war.id, reason:'战败流亡，放弃一处行辕' },
          'legacywar-exile|' + war.id + '|' + pid);
      }
    }
  }
  mirrorLegacyFaction(target, legacyTarget, month);
  mirrorLegacyFaction(pf, legacyPlayer, month);
  if(legacyTarget && (choice === 'resources' || choice === 'reparations')){
    target.resources.treasury = Math.min(target.resources.treasury, Math.max(0, round(num(legacyTarget.wealth, 0) * 0.6)));
  }
  const targetName = target.name;
  const previousOwnerId = beforeOwner && Object.keys(beforeOwner).length ? beforeOwner[Object.keys(beforeOwner)[0]] : target.id;
  const controlChanged = choice === 'annex' || choice === 'exile';
  emitFact(s, x, 'factions.warEnded', target.worldId, [PLAYER, target.id],
    {
      warId:'legacy:' + war.id, legacyWarId:String(war.id || ''), disputeId:'', causeId:'legacy_war_' + war.id,
      winner:actualWin ? 'player' : 'enemy', winnerFactionId:actualWin ? PLAYER : target.id,
      loserFactionId:actualWin ? target.id : PLAYER, controlChanged, previousOwnerId,
      ownerId:choice === 'annex' ? PLAYER : (choice === 'exile' ? '' : previousOwnerId),
      targetName, terms:{ legacyChoice:choice, legacy:true }
    }, 'legacy-peace|' + war.id + '|' + choice);
  x.stats.treaties = (x.stats.treaties || 0);
  maybeEmitViewFact(s, x);
  syncLegacy(s, x);
  return { ok:true };
}
function carrySnapshot(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return null;
  const snap = clone(x);
  const oldPlayer = blankPlayer(s, null);
  oldPlayer.leverage = 1; oldPlayer.standing = clone(x.player.standing);
  snap.player = oldPlayer;
  if(snap.factions[PLAYER]){
    snap.factions[PLAYER].autonomous = true;
    snap.factions[PLAYER].successorId = snap.factions[PLAYER].successorId || snap.factions[PLAYER].rulerId || '';
  }
  snap._carriedAt = nowMonth(s);
  return snap;
}
function applyReincarnationCarry(s, snapshot){
  s = stateNow(s);
  if(!s || !snapshot || typeof snapshot !== 'object') return { ok:false, reason:'缺少转世势力快照' };
  const next = clone(snapshot);
  s.v10Factions = next;
  const x = ensureRaw(s);
  x.initialized = true;
  x.player = blankPlayer(s, next.player);
  x.player.membershipId = '';
  x.player.memberships = [];
  x.player.combatants = {};
  x.player.neutral = {};
  x.player.alive = true;
  x.player.retired = false;
  x.player.leverage = Math.max(1, num(x.player.leverage, 1));
  if(x.factions[PLAYER]){
    x.factions[PLAYER].autonomous = true;
    x.factions[PLAYER].successorId = x.factions[PLAYER].successorId || x.factions[PLAYER].rulerId || '';
  }
  pushHistory(x, { at:nowMonth(s), kind:'reincarnation', title:'旧世势力仍在', text:'你转世后，前世的诸宗、关隘与战事并未重置；原山门由继任者或议事会继续运转。', ids:x.factions[PLAYER] ? [PLAYER] : [] });
  syncLegacy(s, x);
  return { ok:true, month:nowMonth(s), factions:Object.keys(x.factions).length, disputes:Object.keys(x.disputes).length };
}
function wrapLifecycle(){
  const S = root.V34Systems || (root.V3 && root.V3.v4);
  if(!S || typeof S.reincarnateV4 !== 'function' || S.reincarnateV4.__open07Wrapped) return false;
  const orig = S.reincarnateV4;
  const wrapped = function(){
    const old = root.state;
    let snap = null;
    try { if(old && old.v10Factions) snap = carrySnapshot(old); } catch(_){}
    const res = orig.apply(this, arguments);
    try {
      const next = root.state;
      if(snap && next && next !== old) applyReincarnationCarry(next, snap);
    } catch(_){}
    return res;
  };
  wrapped.__open07Wrapped = true;
  wrapped.__open07Original = orig;
  S.reincarnateV4 = wrapped;
  if(root.V3 && root.V3.v4 && root.V3.v4 !== S) root.V3.v4.reincarnateV4 = wrapped;
  return true;
}
function openDispute(s, opts){
  s = stateNow(s);
  const x = ensure(s);
  opts = obj(opts);
  const changed = [], facts = [];
  const placeId = String(opts.placeId || '');
  const place = x.places[placeId];
  if(!place) return { ok:false, reason:'争端地点不存在', changes:changed, facts:facts };
  const claimantId = String(opts.claimantId || place.ownerId || '');
  const defenderId = String(opts.defenderId || place.claimantIds.find(id => id !== claimantId) || '');
  if(!x.factions[claimantId] || !x.factions[defenderId] || claimantId === defenderId) return { ok:false, reason:'争端双方无效', changes:changed, facts:facts };
  const id = String(opts.id || ('dsp_' + placeId + '_' + claimantId + '_' + defenderId));
  if(x.disputes[id] && x.disputes[id].stage !== 'closed') return { ok:false, duplicate:true, reason:'这场争端已经存在', dispute:x.disputes[id] };
  const causeDef = clone(opts.cause || CAUSES[0]);
  if(!causeDef.kind) causeDef.kind = 'custom';
  if(!causeDef.summary) causeDef.summary = '双方对同一处关隘的旧账与新税各执一词。';
  if(!causeDef.proof) causeDef.proof = '旧账、见证人与关口刻漏能核对出谁先违约。';
  if(!causeDef.evidenceSide) causeDef.evidenceSide = 'settlement';
  const now = nowMonth(s);
  const warningAt = Math.max(now + 1, round(opts.warningAt, now + 2));
  const deadline = Math.max(warningAt + 1, round(opts.deadline, warningAt + 4));
  const d = x.disputes[id] = {
    id, kind:String(opts.kind || 'ferry'), placeId, title:String(opts.title || (place.name + '归属')),
    claimantId, defenderId, cause:causeDef, causeId:String(opts.causeId || ('cause_' + causeDef.kind + '_' + id)),
    stage:'tension', openedAt:now, warningAt, deadline, tension:clamp(round(opts.tension, 62), 0, 100),
    severity:clamp(round(opts.severity, 62), 0, 100), demands:arr(opts.demands).slice(),
    offers:arr(opts.offers).slice(), evidence:{ found:false, holder:'', text:'' },
    warId:'', settlement:null, reopenAt:0, warnings:0, mediatorIds:[],
    history:[{ at:now, kind:'cause', text:causeDef.summary, causeId:String(opts.causeId || ('cause_' + causeDef.kind + '_' + id)) }]
  };
  place.claimantIds = Array.from(new Set([claimantId, defenderId].concat(place.claimantIds))).slice(0, 6);
  x.stats.disputes = (x.stats.disputes || 0) + 1;
  pushHistory(x, { at:now, kind:'dispute', title:'新争端：' + d.title, text:d.cause.summary, ids:[claimantId, defenderId], disputeId:id, causeId:d.causeId });
  syncLegacy(s, x);
  return { ok:true, dispute:clone(d), changes:changed, facts:facts };
}
function startCampaignPublic(s, disputeId, opts){
  s = stateNow(s);
  const x = ensure(s);
  const d = x.disputes[String(disputeId || '')];
  if(!d) return { ok:false, reason:'争端不存在', changes:[], facts:[] };
  const changes = [], facts = [];
  if(d.stage === 'tension') d.stage = 'standoff';
  const res = startCampaign(s, x, d, nowMonth(s), changes, facts, opts);
  return actResult(res.ok, res.ok ? '战役已开，军粮与兵力均从账面库存调出。' : res.reason, changes, facts, res.campaign ? { campaign:clone(res.campaign) } : {});
}
function settleCampaignPublic(s, campaignId, winnerSide){
  s = stateNow(s);
  const x = ensure(s);
  const camp = x.campaigns[String(campaignId || '')];
  if(!camp) return { ok:false, reason:'战役不存在', changes:[], facts:[] };
  const changes = [], facts = [];
  const res = endCampaign(s, x, camp, nowMonth(s), String(winnerSide || 'stalemate'), changes, facts, { reason:'外部确认结果' });
  return actResult(res.ok, res.ok ? '战役已经结算一次。' : res.reason, changes, facts, res.outcome ? { outcome:clone(res.outcome) } : {});
}

function costText(costs){
  costs = obj(costs);
  const parts = [];
  if(costs.stones) parts.push('灵石 ' + costs.stones);
  if(costs.leverage) parts.push('人情 ' + costs.leverage);
  if(costs.grain) parts.push('存粮 ' + costs.grain);
  if(costs.medicine) parts.push('药 ' + costs.medicine);
  return parts.length ? parts.join(' · ') : '无即时物耗';
}
function choiceButtonHtml(offer, choice){
  const cost = costText(choice.costs);
  const disabled = choice.available === false;
  const openSect = choice.id === 'found_sect';
  return '<button type="button" class="cy07-choice' + (disabled ? ' is-off' : '') + '"' +
    (openSect ? ' data-cy07-open-sect="1"' : ' data-cy07-act="' + esc(offer.id) + '" data-cy07-choice="' + esc(choice.id) + '"') +
    ' data-cy07-months="' + esc(choice.months || 0) + '"' + (disabled ? ' disabled aria-disabled="true"' : '') + '>' +
    '<b>' + esc(choice.label || choice.id) + '</b>' +
    '<span>' + esc(cost) + (choice.months ? ' · 用时 ' + esc(choice.months) + ' 月' : '') + '</span>' +
    '<small>' + esc(choice.requires || '') + '</small></button>';
}
function offerHtml(offer, open){
  return '<details class="cy07-offer"' + (open ? ' open' : '') + ' data-cy07-offer-card="' + esc(offer.id) + '">' +
    '<summary><span class="cy07-offer-title"><b>' + esc(offer.title) + '</b><i>' + esc(offer.where || '') + '</i></span>' +
    '<small>' + esc(offer.summary || '') + '</small></summary>' +
    '<div class="cy07-choices">' + arr(offer.choices).map(choice => choiceButtonHtml(offer, choice)).join('') + '</div></details>';
}
function membershipHtml(x){
  const p = x.player;
  const active = p.memberships.filter(m => m && m.active !== false).map(m => {
    const f = x.factions[m.factionId];
    return '<div class="cy07-line"><span><b>' + esc(f ? f.name : m.factionId) + '</b> · ' + esc(ROLE_NAMES[m.role] || m.role) + '</span><em>' +
      (m.contract ? '契约至第 ' + esc(m.until) + ' 月' : '可随时退出') + '</em></div>';
  }).join('');
  const claims = p.claims.filter(c => c && !c.settled).map(c => {
    const f = x.factions[c.factionId];
    return '<div class="cy07-claim"><div><b>' + esc(f ? f.name : c.factionId) + '追责</b><span>' + esc(c.reason) + ' · ' + esc(c.amount) + ' 灵石</span></div>' +
      '<button type="button" class="cy07-mini" data-cy07-act="faction:' + esc(c.factionId) + '" data-cy07-choice="settle_claim" data-cy07-claim="' + esc(c.id) + '" data-cy07-months="0">一次付清</button></div>';
  }).join('');
  return '<section class="cy07-card"><div class="cy07-card-head"><b>你的身份</b><span>人情 ' + esc(p.leverage) + '</span></div>' +
    (active || '<div class="cy07-empty">白身散修。没有效忠、没有被征召，也不欠任何军费。</div>') + claims +
    (p.retired ? '<div class="cy07-note">前世/退位状态：原山门仍作为独立势力继续演化。</div>' : '') + '</section>';
}
function panelHtml(s){
  s = stateNow(s);
  const x = readState(s);
  if(!x) return '';
  const v = viewState(s, x);
  const offerList = offersState(s, x).slice(0, 14);
  const nameById = {};
  v.factions.forEach(f => { nameById[f.id] = f.name; });
  const nameOf = id => nameById[id] || (id === PLAYER ? '你' : id) || '无主';
  const activeWar = v.disputes.filter(d => d.stage === 'war').length;
  const warning = v.disputes.filter(d => d.stage === 'standoff').length;
  const top = v.factions.slice(0, 5).map(f => {
    const rel = f.standing == null ? '关系未明' : (f.standing >= 25 ? '亲近 ' + f.standing : f.standing <= -25 ? '戒备 ' + f.standing : '观望 ' + f.standing);
    const links = [];
    if(f.allies && f.allies.length) links.push('盟 ' + f.allies.slice(0, 2).map(nameOf).join('、'));
    if(f.enemies && f.enemies.length) links.push('敌 ' + f.enemies.slice(0, 2).map(nameOf).join('、'));
    return '<div class="cy07-faction"><div class="cy07-faction-top"><b>' + esc(f.name) + '</b><span>' + esc(f.power.label) + '</span></div>' +
      '<small>' + esc(f.worldName) + ' · ' + esc(f.typeName) + ' · 地盘 ' + esc(f.territory) + ' · ' + esc(f.ideology && f.ideology.name) + '</small>' +
      '<div class="cy07-tags"><i>' + esc(rel) + '</i><i>' + (f.alive ? '内压 ' + esc(f.internalPressure) : '流亡旧部') + '</i>' + links.map(x => '<i>' + esc(x) + '</i>').join('') + '</div></div>';
  }).join('');
  const ongoing = v.disputes.slice(0, 5).map(d => {
    const stage = d.stage === 'tension' ? '预警至第 ' + d.warningAt + ' 月' : d.stage === 'standoff' ? '对峙，最早第 ' + d.deadline + ' 月开战' : d.stage === 'war' ? '战事进行中' : '已处置';
    const out = d.campaign && d.campaign.outcome ? d.campaign.outcome : null;
    const settle = out ? ' · 战后：' + (out.controlChanged ? '归属变更' : '归属未变') + (out.reparations ? ' · 赔偿 ' + out.reparations : '') + (out.medicineShortage ? ' · 缺药' : '') + (out.officeLosses.length ? ' · 去职 ' + out.officeLosses.length : '') : '';
    return '<div class="cy07-dispute" data-cy07-cause="' + esc(d.causeId) + '"><b>' + esc(d.title) + '</b><span>' + esc(d.claimantName) + ' ↔ ' + esc(d.defenderName) + '</span>' +
      '<small>' + esc(stage) + ' · 紧张 ' + esc(d.tension) + ' · ' + esc(d.cause && d.cause.summary || '') + '</small>' +
      '<small class="cy07-outcome">' + esc(settle) + (d.settlement && d.settlement.terms && d.settlement.terms.goalChanged ? ' · 诉求已改为共管通行税' : '') + '</small></div>';
  }).join('');
  const places = v.places.filter(p => p.kind === 'ferry' || p.shortage).slice(0, 4).map(p =>
    '<div class="cy07-place"><b>' + esc(p.name) + '</b><span>' + esc(p.ownerName) + '</span><small>' + (p.routes.some(r => r.open) ? '仍有路开放' : '政治通路关闭') + (p.shortage ? ' · 缺药' : ' · 药足') + '</small></div>'
  ).join('');
  const treatyRows = v.treaties.slice(0, 6).map(t =>
    '<div class="cy07-line"><span><b>' + esc(t.kind) + '</b> · ' + esc(t.parties.map(nameOf).join(' ↔ ')) + '</span><em>至第 ' + esc(t.until) + ' 月' + (t.guarantor ? ' · 担保 ' + esc(nameOf(t.guarantor)) : '') + '</em></div>'
  ).join('');
  const historyRows = v.history.slice(0, 6).map(row =>
    '<div class="cy07-event" data-cy07-cause="' + esc(row.causeId || '') + '"><time>第 ' + esc(row.at) + ' 月</time><b>' + esc(row.title || row.kind) + '</b><span>' + esc(String(row.text || '').slice(0, 86)) + '</span></div>'
  ).join('');
  const offersHtml = offerList.map((o, i) => offerHtml(o, i < 2)).join('');
  return '<section class="cy07" id="cy07Panel" data-cy07-panel="1">' +
    '<div class="cy07-hero"><div class="cy07-hero-top"><b>诸天势力 · 不掌权也有分量</b><span>第 ' + esc(v.month) + ' 月</span></div>' +
    '<p>宗门、商会、王朝与散修盟都有自己的粮仓、派系和旧怨。你可以旁观、入局、谈和，也可以什么都不答应。</p>' +
    '<div class="cy07-stats"><div><b>' + esc(v.stats.alive || 0) + '</b><span>存续势力</span></div><div><b>' + esc(warning) + '</b><span>对峙预警</span></div><div><b>' + esc(activeWar) + '</b><span>在战战役</span></div><div><b>' + esc(v.stats.rebuilt || 0) + '</b><span>复立政权</span></div></div></div>' +
    '<div class="cy07-sec"><div class="cy07-sec-head"><b>眼下能做的事</b><span>确认时再验条件</span></div>' + offersHtml + '</div>' +
    '<div class="cy07-sec"><div class="cy07-sec-head"><b>公开争端</b><span>未探明敌情只给区间</span></div>' + (ongoing || '<div class="cy07-empty">诸天暂时无公开争端。</div>') + '</div>' +
    '<div class="cy07-sec"><div class="cy07-sec-head"><b>关隘与补给</b><span>归属与通路是公共信息</span></div>' + (places || '<div class="cy07-empty">尚无公开关隘。</div>') + '</div>' +
    '<div class="cy07-sec"><div class="cy07-sec-head"><b>盟约与担保</b><span>条款公开、到期可查</span></div>' + (treatyRows || '<div class="cy07-empty">还没有生效中的盟约。</div>') + '</div>' +
    '<div class="cy07-sec"><div class="cy07-sec-head"><b>领地变迁与处置</b><span>同一起因贯穿战前战后</span></div>' + (historyRows || '<div class="cy07-empty">还没有写入史册的势力变迁。</div>') + '</div>' +
    membershipHtml(x) +
    '<div class="cy07-sec"><div class="cy07-sec-head"><b>势力与未知敌情</b><span>点“旁观”探明</span></div><div class="cy07-grid">' + top + '</div></div>' +
    '<div class="cy07-foot">政治与战争真值仅在 07 结算；通路由 05 消费，人物生死由 06，价格由 08，个人对决由 09 只结算一次。</div>' +
    '</section>';
}
function openPanel(s){
  s = stateNow(s);
  const html = panelHtml(s);
  if(!html || typeof root.openModal !== 'function') return false;
  root.openModal('<div class="modal-head"><h2>诸天势力 · 宗门政治与战争</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v8-modal-body" data-v10panel="open07-factions">' + html + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起天下局</button></div>', false);
  return true;
}
function advanceUi(s, months){
  const count = Math.max(0, round(months, 0));
  if(!count) return;
  try {
    if(root.V3 && typeof root.V3.advanceWorldTime === 'function'){
      root.V3.advanceWorldTime(count, '势力交涉', { deferSave:true, checkLifespan:false });
      return;
    }
  } catch(_){}
  s.worldMonths = nowMonth(s) + count;
  advanceTo(s, s.worldMonths, count);
}
function refreshAfterAction(){
  const s = stateNow();
  try { if(typeof root.saveState === 'function') root.saveState(); } catch(_){}
  try { if(typeof root.renderGame === 'function') root.renderGame(); } catch(_){}
  try { if(typeof root.V10UI === 'object' && root.V10UI && typeof root.V10UI.refresh === 'function') root.V10UI.refresh(); } catch(_){}
  openPanel(s);
}
function handleClick(ev){
  if(!ev || !ev.target || typeof ev.target.closest !== 'function') return;
  const button = ev.target.closest('[data-cy07-act],[data-cy07-open-sect]');
  if(!button) return;
  ev.preventDefault();
  ev.stopPropagation();
  const s = stateNow();
  if(button.hasAttribute('data-cy07-open-sect')){
    try { if(typeof root.closeModal === 'function') root.closeModal(); } catch(_){}
    if(root.V10Sect && typeof root.V10Sect.openPanel === 'function') root.V10Sect.openPanel(s);
    return;
  }
  const offerId = button.getAttribute('data-cy07-act') || '';
  const choiceId = button.getAttribute('data-cy07-choice') || '';
  const months = num(button.getAttribute('data-cy07-months'), 0);
  const claimId = button.getAttribute('data-cy07-claim') || '';
  const res = act(s, offerId, choiceId, claimId ? { claimId } : {});
  if(res.ok) advanceUi(s, months);
  try { if(typeof root.toast === 'function') root.toast(res.ok ? res.reason : (res.reason || '此事未成')); } catch(_){}
  if(res.ok) refreshAfterAction();
}
function ensureStyles(){
  try {
    if(typeof document === 'undefined' || !document.head || document.getElementById('open07Styles')) return;
    const style = document.createElement('style');
    style.id = 'open07Styles';
    style.textContent = '.cy07{--c07ink:#252a33;--c07muted:#667080;--c07line:#dfe3eb;--c07paper:#fff;--c07soft:#f5f7fb;--c07accent:#3c5f8f;--c07warn:#9b583d;font-size:13px;line-height:1.55;color:var(--c07ink)}' +
      '.cy07 *{box-sizing:border-box}.cy07-hero{padding:13px;border:1px solid var(--c07line);border-radius:15px;background:linear-gradient(140deg,#f8fafc,#eef3f8);margin-bottom:9px}' +
      '.cy07-hero-top,.cy07-sec-head,.cy07-card-head,.cy07-faction-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.cy07-hero-top b{font-size:16px}.cy07-hero-top span,.cy07-sec-head span,.cy07-card-head span{font-size:11px;color:var(--c07muted);white-space:nowrap}' +
      '.cy07-hero p{margin:6px 0 9px;color:#4f5867;font-size:12px}.cy07-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}.cy07-stats div{padding:6px 4px;border-radius:9px;background:#fff;border:1px solid #e3e7ee;text-align:center}.cy07-stats b{display:block;font-size:15px}.cy07-stats span{font-size:9.5px;color:var(--c07muted)}' +
      '.cy07-sec{margin:9px 0}.cy07-sec-head{margin:0 0 6px}.cy07-sec-head b{font-size:13px}.cy07-card,.cy07-offer,.cy07-faction,.cy07-dispute,.cy07-place{padding:9px 10px;border:1px solid var(--c07line);border-radius:11px;background:var(--c07paper);margin-bottom:7px}' +
      '.cy07-offer summary{display:grid;gap:3px;cursor:pointer;list-style:none}.cy07-offer summary::-webkit-details-marker{display:none}.cy07-offer-title{display:flex;justify-content:space-between;gap:7px}.cy07-offer-title b{font-size:13px}.cy07-offer-title i{font-style:normal;color:var(--c07muted);font-size:10px;white-space:nowrap}.cy07-offer summary small,.cy07-dispute small,.cy07-place small,.cy07-faction small{display:block;color:var(--c07muted);font-size:10.5px;margin-top:3px}' +
      '.cy07-choices{display:grid;gap:5px;margin-top:8px}.cy07-choice{display:grid;gap:2px;width:100%;text-align:left;border:1px solid #d7deea;border-radius:9px;background:#fff;padding:7px 8px;color:var(--c07ink);font:inherit}.cy07-choice b{font-size:12px}.cy07-choice span{font-size:10.5px;color:var(--c07accent)}.cy07-choice small{font-size:10px;color:var(--c07muted)}.cy07-choice:disabled,.cy07-choice.is-off{opacity:.45;cursor:not-allowed}' +
      '.cy07-line,.cy07-claim{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed #e1e5ec;font-size:11px}.cy07-line:first-of-type{border-top:0}.cy07-line em{font-style:normal;color:var(--c07muted);text-align:right}.cy07-claim div{display:grid;gap:2px}.cy07-claim span{font-size:10.5px;color:var(--c07muted)}.cy07-mini{flex:none;border:1px solid #ccd5e3;border-radius:7px;background:#fff;padding:4px 7px;font-size:10.5px}' +
      '.cy07-note,.cy07-empty,.cy07-foot{padding:7px 9px;border-radius:8px;background:var(--c07soft);color:var(--c07muted);font-size:10.5px}.cy07-foot{margin-top:9px}.cy07-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.cy07-grid .cy07-faction{margin:0}.cy07-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.cy07-tags i{font-style:normal;font-size:9.5px;padding:2px 5px;border-radius:99px;background:#eef2f7;color:#536176}' +
      '.cy07-event{display:grid;grid-template-columns:52px minmax(0,1fr);gap:2px 7px;padding:7px 9px;border:1px solid var(--c07line);border-radius:10px;background:var(--c07paper);margin-bottom:6px}.cy07-event time{grid-row:span 2;font-size:10px;color:var(--c07muted);white-space:nowrap}.cy07-event b{font-size:11.5px}.cy07-event span{font-size:10.5px;color:var(--c07muted);line-height:1.45;overflow-wrap:anywhere}.cy07-outcome:empty{display:none}' +
      '@media(max-width:430px){.cy07-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.cy07-grid{grid-template-columns:1fr}.cy07-hero-top b{font-size:15px}.cy07-offer-title i{max-width:42%;overflow:hidden;text-overflow:ellipsis}}';
    document.head.appendChild(style);
  } catch(_){}
}
function visible(s){
  s = stateNow(s);
  return !!(s && s.created && !s.mortalDead);
}
function boot(){
  ensureStyles();
  if(typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', handleClick, true);
  if(root.V10Core && typeof root.V10Core.register === 'function'){
    try {
      root.V10Core.register('V10Factions', {
        id:'factions', label:'诸天势力', group:'天下', apiName:'V10Factions',
        desc:'势力关系、争端预警、和谈、封锁与战后变迁'
      });
    } catch(_){}
  }
  if(root.V55Clock && typeof root.V55Clock.registerStage === 'function'){
    try {
      root.V55Clock.registerStage('age', function(ctx){
        const st = ctx && ctx.s;
        if(st && st.created && !st.mortalDead && st.v10Factions) tick(st, st.worldMonths);
      }, 'open-07-factions-tick');
    } catch(_){}
  }
  wrapLifecycle();
}

const API = {
  version:VERSION, schema:SCHEMA, domain:'factions',
  ensure, tick, tickWorld, advanceTo, visible, view, offers, act, consume, audit,
  panelHtml, openPanel, handleClick, crossSection:true,
  openDispute, startCampaign:startCampaignPublic, settleCampaign:settleCampaignPublic, createEmbargo,
  carrySnapshot, applyReincarnationCarry, onSectAbdicate, onSectCreated, wrapLifecycle,
  bridgeLegacyDiplomacy, bridgeWarResolved, bridgeWarPeace, closePairTreaties,
  publicSnapshot:function(s){ const x = readState(stateNow(s)); return x ? publicViewSnapshot(stateNow(s), x) : null; },
  factionPublic, placePublic, disputePublic, relationOf, powerBand
};
root.V10Factions = API;
root.CYOpen = root.CYOpen || {};
root.CYOpen.factions = API;
if(typeof module !== 'undefined' && module.exports) module.exports = API;
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}else {
  wrapLifecycle();
}
})();
