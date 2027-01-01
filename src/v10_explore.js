(function(){
'use strict';
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|v10explore|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function round4(n){ return Math.round(num(n, 0) * 10000) / 10000; }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function arr(v){ return Array.isArray(v) ? v : []; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : null; }
function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max, front){
  if(!Array.isArray(list)) return list;
  if(front){ list.unshift(row); if(list.length > max) list.length = max; }
  else { list.push(row); if(list.length > max) list.splice(0, list.length - max); }
  return list;
}
function toastSafe(text){ try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 90)); } catch(_){} }
function fail(msg){ return { ok:false, msg:String(msg || '这件事没成') }; }

function mapData(){ return window.V10MapData || null; }
function dungeonData(){ return window.V10DungeonData || null; }
function treasureData(){ return window.V10TreasureData || null; }
function worldDef(wid){ const d = mapData(); return d ? d.world(wid) : null; }
function locDef(wid, locId){ const d = mapData(); return d ? d.location(wid, locId) : null; }
function findLoc(locId){ const d = mapData(); return d ? d.findLocation(locId) : null; }
function itemDef(id){ const d = treasureData(); return d ? d.item(id) : null; }
function mapDef(id){ const d = treasureData(); return d ? d.map(id) : null; }
function setDef(id){ const d = treasureData(); return d ? d.set(id) : null; }
function keyDef(id){ const d = treasureData(); return d ? d.key(id) : null; }
function dungeonDef(id){ const d = dungeonData(); return d ? d.get(id) : null; }
function worldIds(){
  const d = mapData();
  if(d && d.worldIds && d.worldIds.length) return d.worldIds.slice();
  try { if(window.V7Cosmos && V7Cosmos.WORLDS) return V7Cosmos.WORLDS.map(w => w.id); } catch(_){}
  return ['qingming'];
}
function worldName(wid){ const w = worldDef(wid); if(w) return w.name; try { if(window.V7Cosmos && V7Cosmos.world){ const x = V7Cosmos.world(wid); if(x) return x.name; } } catch(_){} return wid || '本界'; }

const CAP = {
  history:100, log:80, worldLog:30, worldChanges:12, eventsActive:3, eventsHistory:40,
  dungeonHistory:40, secretHistory:40, treasuresOrder:240, achievements:80
};
const WORLD_MATERIALS = {
  qingming:'iron', yaogu:'jade', xingxu:'star', huangquan:'jade', taichu:'jade',
  wugou:'jade', jiashi:'iron', mofa:'star', honghuang:'dragon', wudao:'dragon',
  shikong:'star', haiyang:'jade', xuwang:'jade'
};
const RIVAL_NAMES = ['厉寒山','燕无双','萧别离','石破天','顾长风','叶孤城','秦无衣','沈惊鸿','洛无涯','白斩堂'];
const ALLY_NAMES = ['散修·陆青','游侠·沈默','丹师·苏禾','剑客·顾寒','妖族·白苓','书生·温言','机关师·墨斗','女修·云岫'];
const RELIC_TYPES = [
  { id:'page', name:'帝经残页', value:30, use:'帝经残页' },
  { id:'ore', name:'神兵胚', value:40, use:'神兵胚' },
  { id:'herb', name:'仙草', value:20, use:'仙草' },
  { id:'egg', name:'灵宠蛋', value:35, use:'灵宠蛋' },
  { id:'legacy', name:'上古传承', value:80, use:'传承' },
  { id:'small', name:'灵石袋', value:10, use:'小宝物' }
];
const EVENT_DEFS = [
  { type:'兽潮', name:'兽潮过境', icon:'兽', duration:3, desc:'凶兽成群冲出荒野，沿途灵脉与荒野都受冲击。', locTypes:['荒野','灵脉','仙城'], rewardCat:'遗物' },
  { type:'灵气复苏', name:'灵气复苏', icon:'灵', duration:3, desc:'天地灵气忽然浓郁，枯竭灵脉重新喷涌。', locTypes:['灵脉','隐藏洞府','荒野'], rewardCat:'奇物' },
  { type:'秘境降临', name:'秘境降临', icon:'秘', duration:2, desc:'界域裂缝中降下一座新秘境，夺宝人闻风而动。', locTypes:['禁地','深渊','隐藏洞府','远古战场'], rewardCat:'古代传承' },
  { type:'仙人遗骸出世', name:'仙人遗骸出世', icon:'仙', duration:3, desc:'古仙遗骸破土而出，遗藏与威压同时现世。', locTypes:['隐藏洞府','禁地','远古战场'], rewardCat:'古代传承' },
  { type:'界域崩坏', name:'界域崩坏', icon:'崩', duration:3, desc:'界域边缘开始塌陷，一处地点正在滑向虚空。', locTypes:['深渊','远古战场','禁地','荒野'], rewardCat:'遗物' },
  { type:'天地异象', name:'天地异象', icon:'象', duration:2, desc:'天穹裂开异光，照出平日看不见的遗迹。', locTypes:['隐藏洞府','观星台','镜湖','潮眼','时空裂隙'], rewardCat:'奇物' },
  { type:'远古封印解除', name:'远古封印解除', icon:'封', duration:3, desc:'古老封印松动，被镇压的禁地与首领重见天日。', locTypes:['禁地','深渊','远古战场'], rewardCat:'古代传承' }
];
const SECRET_ABILITIES = [
  { id:'ab_sword', name:'剑意共鸣', kind:'combat', value:0.22, desc:'本次秘境战斗之力 +22%。' },
  { id:'ab_step', name:'疾风步', kind:'evade', value:0.3, desc:'陷阱与伏击伤害 -30%，撤离更稳。' },
  { id:'ab_sniff', name:'寻宝灵嗅', kind:'find', value:0.2, desc:'本次秘境宝物掉落与品质提升。' },
  { id:'ab_iron', name:'金刚符', kind:'shield', value:1, desc:'抵挡一次战败或致命伤（触发后消耗）。' },
  { id:'ab_herb', name:'炼丹心得', kind:'heal', value:0.25, desc:'休息点回复气血 +25%，丹毒减半。' },
  { id:'ab_merchant', name:'商道直觉', kind:'discount', value:0.35, desc:'商人房间价格 -35%。' },
  { id:'ab_seal', name:'破阵眼', kind:'bossWeaken', value:0.25, desc:'看破首领破绽，首领之力 -25%。' },
  { id:'ab_ally', name:'以诚待人', kind:'ally', value:0.2, desc:'临时盟友更可靠，战力 +20%。' },
  { id:'ab_trap', name:'机关手', kind:'trap', value:0.35, desc:'拆解陷阱成功率 +35%。' },
  { id:'ab_luck', name:'天命余晖', kind:'reroll', value:1, desc:'一次判定失败时自动重掷（触发后消耗）。' }
];
const AB_BY_ID = {};
SECRET_ABILITIES.forEach(a => { AB_BY_ID[a.id] = a; });

const HIDDEN_BOSSES = [
  { id:'hb_jianling', name:'剑冢隐灵', worldId:'qingming', locId:'qm_hidden', danger:4, factor:1.36, rewardTreasure:'leg_jianxin_jue', stones:120, insight:3, desc:'藏在剑心洞府深处的剑灵，出剑前会先问心。', mechanic:'问心剑' },
  { id:'hb_yaowang', name:'万妖药王', worldId:'yaogu', locId:'yg_hidden', danger:4, factor:1.36, rewardTreasure:'leg_yuling_shu', stones:120, insight:3, desc:'白鹿洞府里守着古药田的妖王，最恨人偷药。', mechanic:'百草毒雾' },
  { id:'hb_xingling', name:'星核守灵', worldId:'xingxu', locId:'xx_hidden', danger:4, factor:1.38, rewardTreasure:'leg_xingchen_pian', stones:130, insight:3, desc:'半熄星核里的守灵，能把引力握在手里。', mechanic:'引力锁' },
  { id:'hb_dushou', name:'渡主残念', worldId:'huangquan', locId:'hq_hidden', danger:4, factor:1.38, rewardTreasure:'leg_lunhui_quan', stones:130, insight:3, desc:'上一任渡主留下的执念，仍守着半张旧船契。', mechanic:'忘川潮' },
  { id:'hb_diling', name:'帝陵守灵', worldId:'taichu', locId:'tc_hidden', danger:5, factor:1.42, rewardTreasure:'leg_taichu_jing', stones:150, insight:4, desc:'帝陵深处的守灵，身上残诏仍在发光。', mechanic:'帝威压' },
  { id:'hb_lingzhu', name:'莲池古灵', worldId:'wugou', locId:'wg_hidden', danger:4, factor:1.36, rewardTreasure:'leg_puti_ji', stones:120, insight:3, desc:'莲池水底古灵，照心镜照出它千年执念。', mechanic:'莲台照心' },
  { id:'hb_linghao', name:'零号守卫', worldId:'jiashi', locId:'js_hidden', danger:4, factor:1.38, rewardTreasure:'leg_jijia_xinjing', stones:130, insight:3, desc:'零号机库的守卫机兵，只认零号密钥。', mechanic:'电磁炮' },
  { id:'hb_shouxue', name:'禁书书灵', worldId:'mofa', locId:'mf_hidden', danger:4, factor:1.38, rewardTreasure:'leg_jinshu_zhai', stones:130, insight:3, desc:'由禁书怨念堆成的书灵，最恨守规矩的人。', mechanic:'言灵封口' },
  { id:'hb_shouwang', name:'洪荒兽王', worldId:'honghuang', locId:'hh_hidden', danger:5, factor:1.42, rewardTreasure:'leg_butian_jing', stones:150, insight:4, desc:'补天洞府外的兽王，一爪能拍碎山岩。', mechanic:'血煞兽吼' },
  { id:'hb_wusheng', name:'武圣残影', worldId:'wudao', locId:'wd_hidden', danger:4, factor:1.38, rewardTreasure:'leg_wudao_jing', stones:130, insight:3, desc:'武圣坐化前留下的一缕拳意，只出三招。', mechanic:'三招问拳' },
  { id:'hb_shicha', name:'刹那之灵', worldId:'shikong', locId:'sk_hidden', danger:5, factor:1.42, rewardTreasure:'leg_shikong_lue', stones:150, insight:4, desc:'藏在一刹那里的时灵，错过一息便再等百年。', mechanic:'时间回溯' },
  { id:'hb_longling', name:'龙宫隐龙', worldId:'haiyang', locId:'hy_hidden', danger:5, factor:1.42, rewardTreasure:'leg_longgong_dian', stones:150, insight:4, desc:'盘在龙宫洞府门口的石龙，遇水则活。', mechanic:'潮汐龙息' },
  { id:'hb_benwo', name:'本我镜影', worldId:'xuwang', locId:'xw_hidden', danger:5, factor:1.42, rewardTreasure:'leg_xuwang_jing', stones:150, insight:4, desc:'照心镜湖倒影里的本我，能复制你的招式。', mechanic:'镜像复刻' }
];
const HB_BY_ID = {};
HIDDEN_BOSSES.forEach(b => { HB_BY_ID[b.id] = b; });

function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!obj(s.v10Explore)) s.v10Explore = {};
  const e = s.v10Explore;
  e.version = '10.0.0';
  e.discovered = e.discovered === true;
  e.seq = Math.max(0, Math.round(num(e.seq, 0)));
  e.lastTick = Math.max(0, Math.round(num(e.lastTick, 0)));
  const ids = worldIds();
  if(!e.currentWorldId || ids.indexOf(e.currentWorldId) < 0) e.currentWorldId = ids[0] || 'qingming';
  if(!obj(e.worlds)) e.worlds = {};
  Object.keys(e.worlds).forEach(wid => { e.worlds[wid] = normalizeWorld(e.worlds[wid]); });
  if(!obj(e.secret)) e.secret = {};
  const sec = e.secret;
  if(!Array.isArray(sec.history)) sec.history = [];
  trimEnd(sec.history, CAP.secretHistory);
  if(!obj(sec.stats)) sec.stats = {};
  ['runs','clears','retreats','fails','inherits','bossKills'].forEach(k => { sec.stats[k] = Math.max(0, Math.round(num(sec.stats[k], 0))); });
  if(!Array.isArray(sec.abilitiesSeen)) sec.abilitiesSeen = [];
  sec.abilitiesSeen = sec.abilitiesSeen.filter(Boolean).map(String).slice(-40);
  if(!obj(e.dungeons)) e.dungeons = {};
  const dg = e.dungeons;
  if(!Array.isArray(dg.history)) dg.history = [];
  trimEnd(dg.history, CAP.dungeonHistory);
  if(!obj(dg.cleared)) dg.cleared = {};
  Object.keys(dg.cleared).forEach(id => {
    const c = dg.cleared[id];
    if(!obj(c)){ delete dg.cleared[id]; return; }
    c.count = Math.max(0, Math.round(num(c.count, 0)));
    c.hidden = c.hidden === true;
    c.at = Math.max(0, Math.round(num(c.at, 0)));
  });
  if(dg.active && (!obj(dg.active) || !dungeonDef(dg.active.dungeonId))) dg.active = null;
  if(dg.active) normalizeDungeonActive(dg.active);
  if(!obj(e.collection)) e.collection = {};
  const col = e.collection;
  if(!obj(col.items)) col.items = {};
  if(!Array.isArray(col.order)) col.order = [];
  if(!obj(col.fragments)) col.fragments = {};
  if(!obj(col.maps)) col.maps = {};
  if(!obj(col.setsClaimed)) col.setsClaimed = {};
  const seen = {};
  const order = [];
  col.order.forEach(id => { if(typeof id === 'string' && col.items[id] && !seen[id]){ seen[id] = 1; order.push(id); } });
  Object.keys(col.items).forEach(id => {
    const row = col.items[id];
    if(!obj(row) || !itemDef(id)){ delete col.items[id]; return; }
    row.id = id;
    row.count = clamp(Math.round(num(row.count, 1)), 1, 99);
    row.identified = row.identified === true;
    row.learned = row.learned === true;
    row.at = Math.max(0, Math.round(num(row.at, 0)));
    row.attempts = Math.max(0, Math.round(num(row.attempts, 0)));
    if(!seen[id]){ seen[id] = 1; order.push(id); }
  });
  col.order = order.slice(-CAP.treasuresOrder);
  Object.keys(col.fragments).forEach(mid => {
    if(!mapDef(mid)){ delete col.fragments[mid]; return; }
    const list = arr(col.fragments[mid]).map(x => Math.round(num(x, -1))).filter(x => x >= 0 && x < 4);
    col.fragments[mid] = Array.from(new Set(list)).sort();
  });
  Object.keys(col.maps).forEach(mid => {
    const row = col.maps[mid];
    if(!mapDef(mid) || !obj(row)){ delete col.maps[mid]; return; }
    row.assembled = row.assembled === true;
    row.solved = row.solved === true;
    row.excavated = row.excavated === true;
    row.answer = Math.round(num(row.answer, -1));
  });
  Object.keys(col.setsClaimed).forEach(sid => { if(!setDef(sid)) delete col.setsClaimed[sid]; });
  if(!obj(e.events)) e.events = {};
  const ev = e.events;
  if(!Array.isArray(ev.active)) ev.active = [];
  if(!Array.isArray(ev.history)) ev.history = [];
  ev.active = ev.active.filter(x => obj(x) && x.id && x.type).slice(0, CAP.eventsActive);
  ev.active.forEach(normalizeEvent);
  trimEnd(ev.history, CAP.eventsHistory);
  ev.nextAt = Math.max(0, Math.round(num(ev.nextAt, 0)));
  ev.seq = Math.max(0, Math.round(num(ev.seq, 0)));
  if(!obj(e.challenges)) e.challenges = {};
  const ch = e.challenges;
  if(!obj(ch.tower)) ch.tower = { best:0, run:null, clears:0 };
  ch.tower.best = Math.max(0, Math.round(num(ch.tower.best, 0)));
  ch.tower.clears = Math.max(0, Math.round(num(ch.tower.clears, 0)));
  if(ch.tower.run && !obj(ch.tower.run)) ch.tower.run = null;
  if(!obj(ch.escape)) ch.escape = { active:null, best:0, clears:0 };
  ch.escape.best = Math.max(0, Math.round(num(ch.escape.best, 0)));
  ch.escape.clears = Math.max(0, Math.round(num(ch.escape.clears, 0)));
  if(ch.escape.active && !obj(ch.escape.active)) ch.escape.active = null;
  if(!obj(ch.survival)) ch.survival = { active:null, best:0, clears:0 };
  ch.survival.best = Math.max(0, Math.round(num(ch.survival.best, 0)));
  ch.survival.clears = Math.max(0, Math.round(num(ch.survival.clears, 0)));
  if(ch.survival.active && !obj(ch.survival.active)) ch.survival.active = null;
  if(!obj(ch.hiddenBoss)) ch.hiddenBoss = { found:{}, defeated:{}, active:null };
  if(!obj(ch.hiddenBoss.found)) ch.hiddenBoss.found = {};
  if(!obj(ch.hiddenBoss.defeated)) ch.hiddenBoss.defeated = {};
  if(ch.hiddenBoss.active && !obj(ch.hiddenBoss.active)) ch.hiddenBoss.active = null;
  if(!obj(ch.mapRewards)) ch.mapRewards = {};
  if(!obj(e.achievements)) e.achievements = {};
  if(!obj(e.achievements.unlocked)) e.achievements.unlocked = {};
  Object.keys(e.achievements.unlocked).forEach(id => { if(!ACH_BY_ID[id]) delete e.achievements.unlocked[id]; });
  if(!obj(e.stats)) e.stats = {};
  ['locationsDiscovered','locationsVisited','locationsExplored','worldsEntered','secretRuns','secretClears','secretRetreats','secretFails',
   'dungeonsCleared','dungeonsHidden','treasuresFound','mapsSolved','eventsJoined','eventsStopped','eventsObserved','eventsProfited',
   'bossesDefeated','towerBest','escapeBest','survivalBest'].forEach(k => { e.stats[k] = Math.max(0, Math.round(num(e.stats[k], 0))); });
  if(!Array.isArray(e.history)) e.history = [];
  trimEnd(e.history, CAP.history);
  if(!Array.isArray(e.log)) e.log = [];
  trimEnd(e.log, CAP.log);
  if(!obj(e.flags)) e.flags = {};
  return e;
}
function normalizeWorld(w){
  if(!obj(w)) w = {};
  if(!obj(w.discovered)) w.discovered = {};
  if(!Array.isArray(w.portals)) w.portals = [];
  w.portals = w.portals.filter(Boolean).slice(0, 8);
  if(typeof w.current !== 'string') w.current = '';
  if(!obj(w.mods)) w.mods = {};
  if(!obj(w.locMods)) w.locMods = {};
  if(!Array.isArray(w.changes)) w.changes = [];
  trimEnd(w.changes, CAP.worldChanges);
  if(!Array.isArray(w.log)) w.log = [];
  trimEnd(w.log, CAP.worldLog);
  w.visits = Math.max(0, Math.round(num(w.visits, 0)));
  w.lastAt = Math.max(0, Math.round(num(w.lastAt, 0)));
  Object.keys(w.discovered).forEach(locId => {
    const row = w.discovered[locId];
    if(!obj(row)){ delete w.discovered[locId]; return; }
    row.at = Math.max(0, Math.round(num(row.at, 0)));
    row.visited = row.visited === true;
    row.explored = row.explored === true;
    row.cleared = row.cleared === true;
    row.scouted = row.scouted === true;
    row.visits = Math.max(0, Math.round(num(row.visits, 0)));
    row.lastExploreAt = Math.max(0, Math.round(num(row.lastExploreAt, 0)));
  });
  return w;
}
function normalizeDungeonActive(a){
  a.dungeonId = String(a.dungeonId || '');
  a.stage = Math.max(0, Math.round(num(a.stage, 0)));
  if(!obj(a.flags)) a.flags = {};
  if(!obj(a.keys)) a.keys = {};
  if(!obj(a.mechanicLog)) a.mechanicLog = {};
  a.correct = Math.max(0, Math.round(num(a.correct, 0)));
  a.damageTaken = Math.max(0, Math.round(num(a.damageTaken, 0)));
  if(!Array.isArray(a.log)) a.log = [];
  trimEnd(a.log, 20);
  a.startedAt = Math.max(0, Math.round(num(a.startedAt, 0)));
  return a;
}
function normalizeEvent(ev){
  ev.id = String(ev.id || '');
  ev.type = String(ev.type || '天地异象');
  ev.name = String(ev.name || ev.type);
  ev.worldId = String(ev.worldId || '');
  ev.locId = String(ev.locId || '');
  ev.startedAt = Math.max(1, Math.round(num(ev.startedAt, 1)));
  ev.endsAt = Math.max(ev.startedAt + 1, Math.round(num(ev.endsAt, ev.startedAt + 2)));
  ev.progress = clamp(Math.round(num(ev.progress, 0)), 0, 10);
  ev.target = Math.max(1, Math.round(num(ev.target, 3)));
  if(!obj(ev.acted)) ev.acted = {};
  if(!obj(ev.flags)) ev.flags = {};
  if(!Array.isArray(ev.log)) ev.log = [];
  ev.resolved = ev.resolved === true;
  return ev;
}
function worldState(e, wid){
  if(!obj(e.worlds)) e.worlds = {};
  if(!obj(e.worlds[wid])) e.worlds[wid] = {};
  return normalizeWorld(e.worlds[wid]);
}
function pushLog(s, e, text, tag, worldId){
  const row = { at:nowMonth(s), tag:tag || '探索', text:String(text || '').slice(0, 120) };
  pushCap(e.log, row, CAP.log);
  if(worldId){ const ws = worldState(e, worldId); pushCap(ws.log, row, CAP.worldLog); }
  if(!Array.isArray(e.history)) e.history = [];
  pushCap(e.history, { at:row.at, kind:tag || '探索', worldId:worldId || '', text:row.text }, CAP.history);
  return row;
}
function advanceMonths(s, n, reason){
  n = Math.max(0, Math.round(num(n, 0)));
  if(!n) return 0;
  s.worldMonths = nowMonth(s) + n;
  s.ageMonths = Math.max(0, Math.round(num(s.ageMonths, 0) + n));
  try { tick(s, s.worldMonths); } catch(_){}
  return n;
}
function worldsBridge(){
  try { return window.CYOpen && window.CYOpen.worlds ? window.CYOpen.worlds : null; } catch(_){ return null; }
}
function worldsPos(s){
  const e = ensure(s);
  if(!e) return null;
  const ws = e.worlds && e.worlds[e.currentWorldId] ? e.worlds[e.currentWorldId] : null;
  if(!ws || !ws.current) return null;
  if(!locDef(e.currentWorldId, ws.current)) return null;
  return { worldId:e.currentWorldId, locId:ws.current };
}
function worldsNotifyMove(s, via, from){
  const W = worldsBridge();
  if(!W || typeof W.onExploreMove !== 'function') return;
  const pos = worldsPos(s);
  if(!pos) return;
  try { W.onExploreMove(s, { worldId:pos.worldId, locId:pos.locId, via:via, from:from || null }); } catch(_){ void 0; }
}
function worldsSetAnchor(s){
  const e = ensure(s);
  if(!e) return null;
  if(!obj(e.flags)) e.flags = {};
  const pos = worldsPos(s);
  if(pos) e.flags.returnAnchor = { worldId:pos.worldId, locId:pos.locId, at:nowMonth(s) };
  return e.flags.returnAnchor || null;
}
function worldsRestoreAnchor(s, via){
  const e = ensure(s);
  if(!e) return false;
  const cur = worldsPos(s);
  const W = worldsBridge();
  if(cur){
    if(W && typeof W.onReturn === 'function'){ try { W.onReturn(s, { via:via }); } catch(_){ void 0; } }
    return false;
  }
  const anchor = obj(e.flags && e.flags.returnAnchor);
  let moved = false;
  if(anchor && locDef(anchor.worldId, anchor.locId) && e.worlds && e.worlds[anchor.worldId] && e.worlds[anchor.worldId].discovered && e.worlds[anchor.worldId].discovered[anchor.locId]){
    e.currentWorldId = anchor.worldId;
    e.worlds[anchor.worldId].current = anchor.locId;
    e.worlds[anchor.worldId].lastAt = nowMonth(s);
    moved = true;
  }
  if(e.flags) e.flags.returnAnchor = null;
  if(moved && W && typeof W.onReturn === 'function'){ try { W.onReturn(s, { via:via }); } catch(_){ void 0; } }
  return moved;
}
function addInsight(s, n){
  n = Math.round(num(n, 0));
  if(!n) return 0;
  s.insight = Math.max(0, Math.round(num(s.insight, 0) + n));
  s.karma = s.karma || {};
  s.karma.insight = Math.max(0, Math.round(num(s.karma.insight, s.insight) + n));
  return n;
}
function grantStones(s, n){
  n = Math.round(num(n, 0));
  if(!n) return 0;
  s.stones = Math.max(0, Math.round(num(s.stones, 0) + n));
  return n;
}
function grantWorldResource(s, wid, resource, count){
  if(!resource) return 0;
  const n = Math.max(1, Math.round(num(count, 1)));
  s.bag = s.bag || {};
  s.bag[resource] = Math.max(0, Math.round(num(s.bag[resource], 0) + n));
  return n;
}
function grantWorldHerb(s, wid, n, gains){
  const cnt = Math.max(1, Math.round(num(n, 1)));
  let got = 0;
  try {
    if(window.V7Alchemy && typeof V7Alchemy.grantWorldHerb === 'function'){
      for(let i = 0; i < cnt; i++){ const herb = V7Alchemy.grantWorldHerb(s, wid); if(herb) got++; }
    }
  } catch(_){}
  if(!got){
    s.bag = s.bag || {};
    s.bag.herb = Math.max(0, Math.round(num(s.bag.herb, 0) + cnt));
    got = cnt;
  }
  if(gains) gains.push('诸天灵药 +' + got);
  return got;
}
function grantArmoryMaterial(s, matId, n, gains){
  const id = WORLD_MATERIALS[matId] || matId || 'iron';
  const cnt = Math.max(1, Math.round(num(n, 1)));
  let ok = false;
  try {
    if(window.V7Armory && typeof V7Armory.grantMaterial === 'function'){
      const before = num((V7Armory.ensure(s).materials || {})[id], 0);
      V7Armory.grantMaterial(s, id, cnt);
      const after = num((V7Armory.ensure(s).materials || {})[id], 0);
      ok = after > before;
    }
  } catch(_){}
  if(!ok){
    s.bag = s.bag || {};
    s.bag.ore = Math.max(0, Math.round(num(s.bag.ore, 0) + cnt));
  }
  if(gains) gains.push('神兵材料 +' + cnt);
  return cnt;
}
function tryDaoFragment(s, wid, n, gains){
  const cnt = Math.max(1, Math.round(num(n, 1)));
  let ok = false;
  try {
    if(window.V7Dao && typeof V7Dao.grantFragment === 'function'){
      V7Dao.grantFragment(s, wid, cnt);
      ok = true;
    }
  } catch(_){}
  if(ok && gains) gains.push('帝经残页 +' + cnt);
  return ok;
}

/* ==================== 奇藏加成与套装 ==================== */
function addEffect(out, eff){
  if(!eff) return;
  ['combat','explore','economy','alchemy','armory','cult','find','dangerReduce','heal','atk','def','maxHp'].forEach(k => {
    if(typeof eff[k] === 'number' && Number.isFinite(eff[k])) out[k] = num(out[k], 0) + eff[k];
  });
}
function bonuses(s){
  const e = ensure(s);
  const out = { combat:0, explore:0, economy:0, alchemy:0, armory:0, cult:0, find:0, dangerReduce:0, heal:0, atk:0, def:0, maxHp:0 };
  if(!e) return out;
  const col = e.collection;
  Object.keys(col.items).forEach(id => {
    const row = col.items[id];
    const item = itemDef(id);
    if(!row || !item) return;
    if(item.category === '古代传承'){ if(!row.learned) return; }
    else if(!row.identified) return;
    addEffect(out, item.effect);
  });
  setProgress(s).forEach(row => {
    if(!row.active) return;
    const def = setDef(row.id);
    if(def) addEffect(out, def.bonus);
  });
  ['combat','explore','economy','alchemy','armory','cult','find','heal'].forEach(k => { out[k] = clamp(round4(out[k]), 0, 3); });
  out.dangerReduce = clamp(round4(out.dangerReduce), 0, 0.75);
  out.atk = clamp(round4(out.atk), 0, 500);
  out.def = clamp(round4(out.def), 0, 500);
  out.maxHp = clamp(round4(out.maxHp), 0, 2000);
  return out;
}
function setProgress(s){
  const e = ensure(s);
  const rows = [];
  const d = treasureData();
  if(!e || !d) return rows;
  d.sets.forEach(def => {
    const pieces = def.pieces.map(id => {
      const row = e.collection.items[id];
      return { id, name:(itemDef(id) || {}).name || id, owned:!!row, identified:!!(row && row.identified) };
    });
    const owned = pieces.filter(x => x.identified).length;
    rows.push({
      id:def.id, name:def.name, desc:def.desc, bonusDesc:def.bonusDesc,
      pieces, owned, total:def.pieces.length, active:owned >= def.pieces.length,
      claimed:!!e.collection.setsClaimed[def.id], claimedAt:Math.max(0, Math.round(num(e.collection.setsClaimed[def.id], 0)))
    });
  });
  return rows;
}
function grantEffectOnce(s, eff, gains, source){
  if(!eff) return;
  const g = gains || [];
  if(num(eff.insight, 0)){ addInsight(s, eff.insight); g.push('悟性 +' + eff.insight); }
  if(num(eff.stones, 0)){ grantStones(s, eff.stones); g.push('灵石 +' + eff.stones); }
  if(num(eff.heart, 0)){
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + eff.heart), 0, 100);
    g.push((eff.heart > 0 ? '心魔 +' : '心魔 ') + eff.heart);
  }
  if(eff.herb){
    s.bag = s.bag || {};
    s.bag[eff.herb] = Math.max(0, Math.round(num(s.bag[eff.herb], 0) + 1));
    g.push('灵植：' + eff.herb + ' +1');
  }
  if(eff.daoFragment){
    try {
      if(window.V7Dao && typeof V7Dao.grantFragment === 'function'){
        V7Dao.grantFragment(s, eff.daoFragment, 1);
        g.push('帝经残页 +1');
      }
    } catch(_){}
  }
  if(eff.armoryMaterial) grantArmoryMaterial(s, eff.armoryMaterial, Math.max(1, Math.round(num(eff.armoryMaterialCount, 1))), g);
  if(eff.recipe){
    try {
      if(window.V7Alchemy && typeof V7Alchemy.grantRecipe === 'function'){
        const r = V7Alchemy.grantRecipe(s, eff.recipe);
        if(r && r.ok) g.push('丹方：' + ((r.recipe && r.recipe.name) || eff.recipe));
      }
    } catch(_){}
  }
}
function hasKey(s, keyId){
  const e = ensure(s);
  const row = e && e.collection.items[keyId];
  return !!(row && row.count > 0 && keyDef(keyId));
}
function consumeKey(s, keyId){
  const e = ensure(s);
  const col = e.collection;
  const row = col.items[keyId];
  if(!row || row.count <= 0) return false;
  row.count = Math.max(0, row.count - 1);
  if(row.count <= 0){
    delete col.items[keyId];
    col.order = col.order.filter(x => x !== keyId);
  }
  return true;
}

/* ==================== 地图探索 ==================== */
function discoverLocInternal(s, e, ws, wid, locId, source, opts){
  const def = locDef(wid, locId);
  if(!def) return null;
  if(ws.discovered[locId]) return ws.discovered[locId];
  const now = nowMonth(s);
  const row = {
    at:now, visited:false, explored:false, cleared:false, scouted:!!(opts && opts.scouted === true),
    visits:0, lastExploreAt:0, source:String(source || '探路')
  };
  ws.discovered[locId] = row;
  e.stats.locationsDiscovered = Math.max(0, Math.round(num(e.stats.locationsDiscovered, 0) + 1));
  pushLog(s, e, '在' + worldName(wid) + '发现「' + def.name + '」（' + def.type + '）。', '发现', wid);
  return row;
}
function discoverLocation(s, worldId, locId, source){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = worldId || e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  const ws = worldState(e, wid);
  if(ws.discovered[locId]) return { ok:true, already:true, text:'「' + def.name + '」早已探明。', location:def };
  discoverLocInternal(s, e, ws, wid, locId, source || '机缘', { scouted:true });
  checkAchievements(s);
  return { ok:true, text:'探明「' + def.name + '」（' + def.type + ' · 危险 ' + def.danger + '）。', location:def };
}
function enterWorld(s, worldId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const def = worldDef(worldId);
  if(!def) return fail('此界尚未显化');
  const beforePos = worldsPos(s);
  const prev = e.currentWorldId;
  const ws = worldState(e, worldId);
  const costs = [];
  if(prev !== worldId){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 5));
    costs.push('灵石 -5', '耗时 1 月');
    e.currentWorldId = worldId;
    advanceMonths(s, 1, '穿行界域');
    pushLog(s, e, '踏入' + def.name + '。', '界域', worldId);
  }
  e.discovered = true;
  ws.visits = Math.max(1, Math.round(num(ws.visits, 0) + 1));
  ws.lastAt = nowMonth(s);
  e.stats.worldsEntered = Math.max(e.stats.worldsEntered, Object.keys(e.worlds).filter(id => e.worlds[id] && e.worlds[id].visits > 0).length);
  let first = false;
  if(!ws.current){
    const city = def.locations.find(l => l.type === '仙城') || def.locations[0];
    ws.current = city.id;
    const row = discoverLocInternal(s, e, ws, worldId, city.id, '界门落脚', { scouted:true });
    if(row && !row.visited){ row.visited = true; row.visits = 1; e.stats.locationsVisited++; first = true; }
  }
  checkAchievements(s);
  worldsNotifyMove(s, 'enterWorld', beforePos);
  return {
    ok:true, text:'你踏入' + def.name + '，落脚在「' + ((locDef(worldId, ws.current) || {}).name || '落脚点') + '」。',
    world:def, worldState:ws, gains:first ? ['初至：' + ((locDef(worldId, ws.current) || {}).name || '落脚点')] : [], costs
  };
}
function scoutLocation(s, locId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  const ws = worldState(e, wid);
  if(ws.discovered[locId]) return fail('此处已经探明');
  const adjacent = def.links.some(id => !!ws.discovered[id]);
  if(!adjacent) return fail('雾太浓，先探明相邻地点才能继续探路');
  const now = nowMonth(s);
  advanceMonths(s, 1, '探路');
  discoverLocInternal(s, e, ws, wid, locId, '探路', { scouted:true });
  ws.discovered[locId].scouted = true;
  ws.lastAt = nowMonth(s);
  pushLog(s, e, '拨开迷雾，探明「' + def.name + '」（' + def.type + ' · 危险 ' + def.danger + '）。', '探路', wid);
  checkAchievements(s);
  return { ok:true, text:'你拨开迷雾，探明「' + def.name + '」（' + def.type + ' · 危险 ' + def.danger + '）。', location:def, gains:[], costs:['耗时 1 月'] };
}
function locationEnvDamage(s, wid, def, factor){
  const wdef = worldDef(wid);
  const b = bonuses(s);
  const raw = (num(wdef && wdef.moveHp, 0) + (def && def.danger >= 4 ? 1 : 0)) * num(factor, 1);
  const dmg = Math.max(0, Math.round(raw * (1 - clamp(b.dangerReduce, 0, 0.75))));
  const heartRaw = num(wdef && wdef.heartPerMove, 0) * num(factor, 1);
  const heart = Math.max(0, Math.round(heartRaw * (1 - clamp(b.dangerReduce, 0, 0.75))));
  return { hp:dmg, heart:heart };
}
function checkHiddenBossFound(s, wid, locId){
  const e = ensure(s);
  const found = HIDDEN_BOSSES.filter(b => b.worldId === wid && b.locId === locId);
  found.forEach(b => {
    if(!e.challenges.hiddenBoss.found[b.id]){
      e.challenges.hiddenBoss.found[b.id] = nowMonth(s);
      pushLog(s, e, '在「' + (locDef(wid, locId) || {}).name + '」感到一股隐藏首领的气息：' + b.name + '。', '首领', wid);
    }
  });
}
function travelTo(s, locId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  const ws = worldState(e, wid);
  const row = ws.discovered[locId];
  if(!row) return fail('此处还在迷雾中，先探路');
  if(ws.current === locId) return fail('你已经在这里');
  const curDef = locDef(wid, ws.current);
  if(!curDef) return fail('当前落脚点不明');
  if(curDef.links.indexOf(locId) < 0) return fail('这里没有直达路线，需沿相邻地点前往或使用传送阵');
  const beforePos = worldsPos(s);
  const wdef = worldDef(wid);
  const costs = [];
  const gains = [];
  const months = Math.max(1, Math.round(num(wdef && wdef.timeCost, 1)));
  advanceMonths(s, months, '赶路');
  const dmg = locationEnvDamage(s, wid, def, 1);
  if(dmg.hp > 0){ s.hp = Math.max(1, Math.round(num(s.hp, 100) - dmg.hp)); costs.push('气血 -' + dmg.hp); }
  if(dmg.heart > 0){ s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + dmg.heart), 0, 100); costs.push('心魔 +' + dmg.heart); }
  costs.push('耗时 ' + months + ' 月');
  ws.current = locId;
  ws.lastAt = nowMonth(s);
  const firstVisit = !row.visited;
  if(firstVisit){ row.visited = true; row.visits = 1; e.stats.locationsVisited++; }
  else row.visits = Math.max(1, row.visits + 1);
  const b = bonuses(s);
  if(firstVisit){
    const stones = Math.round((5 + def.danger * 3) * (1 + clamp(b.explore, 0, 2)));
    grantStones(s, stones);
    const res = 1 + (def.danger >= 4 ? 1 : 0);
    grantWorldResource(s, wid, def.resource, res);
    gains.push('灵石 +' + stones, def.resource + ' +' + res);
    if(def.dungeonId){ const dg = dungeonDef(def.dungeonId); if(dg) gains.push('发现副本入口：' + dg.name); }
  }
  checkHiddenBossFound(s, wid, locId);
  pushLog(s, e, '抵达「' + def.name + '」' + (firstVisit ? '，初次踏足。' : '。'), '赶路', wid);
  checkAchievements(s);
  worldsNotifyMove(s, 'travelTo', beforePos);
  return {
    ok:true, text:'你沿路线抵达「' + def.name + '」' + (costs.length ? '（' + costs.join(' · ') + '）' : '') + '。',
    location:def, gains, costs, firstVisit, worldState:ws
  };
}
function activatePortal(s, locId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  if(!def.portal) return fail('此处没有传送阵');
  const ws = worldState(e, wid);
  if(!ws.discovered[locId]) return fail('需先探明此处');
  if(ws.portals.indexOf(locId) >= 0) return fail('此处的传送阵已经激活');
  const cost = def.type === '仙城' ? 0 : 25;
  if(cost > 0 && num(s.stones, 0) < cost) return fail('激活传送阵需要 ' + cost + ' 灵石');
  if(cost > 0){ s.stones = Math.round(num(s.stones, 0) - cost); }
  ws.portals.push(locId);
  pushLog(s, e, '激活「' + def.name + '」传送阵。', '传送阵', wid);
  checkAchievements(s);
  return { ok:true, text:'「' + def.name + '」传送阵已激活' + (cost ? '（灵石 -' + cost + '）' : '') + '。', gains:[], costs:cost ? ['灵石 -' + cost] : [] };
}
function teleportTo(s, locId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  if(!def.portal) return fail('目标没有传送阵');
  const ws = worldState(e, wid);
  if(!ws.current || !ws.discovered[ws.current]) return fail('当前落脚点不明');
  const curDef = locDef(wid, ws.current);
  if(!curDef || !curDef.portal) return fail('需先站在已激活的传送阵上');
  if(ws.portals.indexOf(curDef.id) < 0) return fail('当前传送阵尚未激活');
  if(ws.portals.indexOf(locId) < 0) return fail('目标传送阵尚未激活');
  if(ws.current === locId) return fail('你已经在传送阵另一端');
  const row = ws.discovered[locId];
  if(!row) return fail('目标传送阵还在迷雾中');
  const beforePos = worldsPos(s);
  advanceMonths(s, 1, '传送阵');
  ws.current = locId;
  ws.lastAt = nowMonth(s);
  const firstVisit = !row.visited;
  if(firstVisit){ row.visited = true; row.visits = 1; e.stats.locationsVisited++; }
  else row.visits = Math.max(1, row.visits + 1);
  checkHiddenBossFound(s, wid, locId);
  pushLog(s, e, '借传送阵抵达「' + def.name + '」。', '传送阵', wid);
  checkAchievements(s);
  worldsNotifyMove(s, 'teleportTo', beforePos);
  return { ok:true, text:'灵光一闪，你借传送阵抵达「' + def.name + '」。', location:def, gains:firstVisit ? ['初至：' + def.name] : [], costs:['耗时 1 月'], firstVisit };
}
function restAt(s, locId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  if(ws_current(e, wid) !== locId) return fail('需先抵达此处才能休整');
  if(def.type !== '仙城') return fail('只有仙城设有休整客栈');
  const ws = worldState(e, wid);
  const now = nowMonth(s);
  if(ws.restAt && ws.restAt >= now) return fail('本月已休整过，下月再来');
  const cost = 5;
  if(num(s.stones, 0) < cost) return fail('休整需要 ' + cost + ' 灵石');
  s.stones = Math.round(num(s.stones, 0) - cost);
  const wdef = worldDef(wid);
  const b = bonuses(s);
  let st = null;
  try { if(typeof stats === 'function') st = stats(s); } catch(_){}
  const maxHp = Math.max(1, Math.round(num(st && st.maxHp, 100)));
  const healPct = clamp(0.25 + clamp(b.heal, 0, 2) + (wdef && wdef.id === 'wugou' ? 0.1 : 0), 0.1, 0.8);
  const heal = Math.max(1, Math.round(maxHp * healPct));
  const before = num(s.hp, maxHp);
  s.hp = Math.min(maxHp, Math.round(before + heal));
  const heartCut = 5 + (wdef && wdef.id === 'wugou' ? 4 : 0);
  s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) - heartCut), 0, 100);
  ws.restAt = now;
  ws.lastAt = now;
  advanceMonths(s, 1, '仙城休整');
  pushLog(s, e, '在「' + def.name + '」休整，气血回复 ' + Math.round(s.hp - before) + '，心魔 -' + heartCut + '。', '休整', wid);
  checkAchievements(s);
  return { ok:true, text:'你在「' + def.name + '」休整一月：气血 +' + Math.round(s.hp - before) + '，心魔 -' + heartCut + '。', gains:['气血 +' + Math.round(s.hp - before)], costs:['灵石 -5', '耗时 1 月'] };
}
function ws_current(e, wid){ return worldState(e, wid).current || ''; }
function blackMarketBuy(s, kind){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = e.currentWorldId;
  const ws = worldState(e, wid);
  const cur = locDef(wid, ws.current);
  if(!cur || cur.type !== '黑市') return fail('需身处黑市才能交易');
  const now = nowMonth(s);
  if(!obj(ws.market) || ws.market.month !== now) ws.market = { month:now, count:0 };
  if(ws.market.count >= 3) return fail('本月黑市货源已尽，下月再来');
  const b = bonuses(s);
  const discount = clamp(round4(b.economy * 0.2), 0, 0.25);
  const baseCost = kind === 'treasure' ? 60 : kind === 'key' ? 45 : kind === 'fragment' ? 35 : 30;
  const cost = Math.max(5, Math.round(baseCost * (1 - discount)));
  if(num(s.stones, 0) < cost) return fail('灵石不足，需要 ' + cost + ' 灵石');
  let text = '', gains = [];
  if(kind === 'key'){
    const keys = treasureData() ? treasureData().keys : [];
    const pickKey = keys[hash(seedOf(s) + '|bmkey|' + now + ':' + ws.market.count) % keys.length];
    const res = acquireTreasure(s, pickKey.id, { identified:true, source:'黑市' });
    text = '黑市购得「' + pickKey.name + '」。'; gains.push(pickKey.name);
  } else if(kind === 'fragment'){
    const r = grantMapFragmentRandom(s, 'bm:' + now + ':' + ws.market.count);
    if(!r) return fail('黑市今天没有藏宝图残片');
    text = '黑市购得' + r; gains.push(r);
  } else if(kind === 'appraise'){
    const target = firstUnidentified(s);
    if(!target) return fail('没有待鉴定的奇藏');
    const r = identifyTreasure(s, target.id, 'master', { free:true });
    text = r.text || '大师替你鉴定了奇藏。'; gains.push((target.item && target.item.name) || target.id);
  } else if(kind === 'treasure'){
    const r = grantRandomTreasure(s, '奇物', 'bmt:' + now + ':' + ws.market.count);
    if(!r) return fail('黑市今天没有新货');
    text = '黑市购得' + r + '。'; gains.push(r);
  } else return fail('黑市没有这种交易');
  s.stones = Math.round(num(s.stones, 0) - cost);
  ws.market.count++;
  advanceMonths(s, 1, '黑市交易');
  pushLog(s, e, '在「' + cur.name + '」' + text + '（灵石 -' + cost + '）', '黑市', wid);
  checkAchievements(s);
  return { ok:true, text:text + '（灵石 -' + cost + '）', gains, costs:['灵石 -' + cost, '耗时 1 月'] };
}
function firstUnidentified(s){
  const e = ensure(s);
  const ids = e.collection.order.slice();
  for(let i = 0; i < ids.length; i++){
    const row = e.collection.items[ids[i]];
    const item = itemDef(ids[i]);
    if(row && item && !row.identified && item.category !== '神秘钥匙' && item.category !== '藏宝图') return { id:ids[i], row, item };
  }
  return null;
}
function pickTreasureId(s, kind, key){
  const d = treasureData();
  if(!d) return '';
  const seed = seedOf(s);
  let pool = [];
  if(kind === 'key') pool = d.keys.map(x => x.id);
  else if(kind === 'fragment') pool = d.maps.map(x => x.id);
  else if(kind === 'relic' || kind === '遗物') pool = d.items.filter(x => x.category === '遗物').map(x => x.id);
  else if(kind === 'curio' || kind === '奇物') pool = d.items.filter(x => x.category === '奇物').map(x => x.id);
  else if(kind === 'legacy' || kind === '古代传承') pool = d.legacies.map(x => x.id);
  else if(kind === 'map' || kind === '藏宝图') pool = d.maps.map(x => x.id);
  else pool = d.items.filter(x => x.category === '奇物' || x.category === '遗物').map(x => x.id);
  if(!pool.length) return '';
  return pool[hash(seed + '|v10pick|' + kind + '|' + key) % pool.length];
}
function grantRandomTreasure(s, kind, key){
  const e = ensure(s);
  const d = treasureData();
  if(!e || !d) return '';
  if(kind === 'fragment'){
    return grantMapFragmentRandom(s, key);
  }
  if(kind === 'key'){
    const id = pickTreasureId(s, 'key', key);
    if(!id) return '';
    const item = itemDef(id);
    acquireTreasure(s, id, { identified:true, source:'探索' });
    return '神秘钥匙「' + item.name + '」';
  }
  if(kind === 'map' || kind === '藏宝图'){
    return grantMapFragmentRandom(s, key);
  }
  const id = pickTreasureId(s, kind, key);
  if(!id) return '';
  const item = itemDef(id);
  const res = acquireTreasure(s, id, { identified:false, source:'探索' });
  return item.category + '「' + item.name + '」' + (res.row && res.row.identified ? '' : '（待鉴定）');
}
function grantMapFragmentRandom(s, key){
  const e = ensure(s);
  const d = treasureData();
  if(!e || !d) return '';
  const options = [];
  d.maps.forEach(m => {
    const have = arr(e.collection.fragments[m.id]);
    for(let i = 0; i < 4; i++){ if(have.indexOf(i) < 0) options.push({ mapId:m.id, idx:i }); }
  });
  if(!options.length) return '';
  const pick = options[hash(seedOf(s) + '|v10frag|' + key) % options.length];
  const res = acquireFragment(s, pick.mapId, pick.idx);
  return res.ok ? res.text : '';
}
function exploreLocation(s, locId, mode){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  const ws = worldState(e, wid);
  const row = ws.discovered[locId];
  if(!row) return fail('此处还在迷雾中');
  if(ws.current !== locId) return fail('需先前往此处才能探索');
  const now = nowMonth(s);
  if(num(row.lastExploreAt, 0) >= now) return fail('此处本月已探索过，下月再来');
  mode = mode === 'bold' ? 'bold' : 'safe';
  const wdef = worldDef(wid);
  const b = bonuses(s);
  const seed = seedOf(s);
  const key = 'explore:' + wid + ':' + locId + ':' + now + ':' + mode + ':' + row.visits;
  const roll = unit(seed, key);
  const danger = clamp(Math.round(num(def.danger, 1)), 1, 5);
  const gains = [];
  const costs = [];
  row.lastExploreAt = now;
  row.explored = true;
  if(!row.visited){ row.visited = true; row.visits = 1; e.stats.locationsVisited++; }
  else row.visits = Math.max(1, row.visits + 1);
  e.stats.locationsExplored = Math.max(0, Math.round(num(e.stats.locationsExplored, 0) + 1));
  const months = 1;
  advanceMonths(s, months, '探索' + def.name);
  costs.push('耗时 ' + months + ' 月');
  let hpCost = Math.max(1, Math.round(danger * (mode === 'bold' ? 1.5 : 0.7) * (1 - clamp(b.dangerReduce, 0, 0.75))));
  if(mode === 'safe') hpCost = Math.max(1, Math.round(hpCost * 0.55));
  const hpBefore = num(s.hp, 100);
  s.hp = Math.max(1, Math.round(hpBefore - hpCost));
  const lost = Math.max(0, Math.round(hpBefore - s.hp));
  if(lost > 0) costs.push('气血 -' + lost);
  if((def.type === '禁地' || def.type === '深渊') && mode === 'bold'){
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
    costs.push('心魔 +1');
  }
  const exploreMult = 1 + clamp(b.explore, 0, 2) + (mode === 'bold' ? 0.25 : 0);
  const stones = Math.round((6 + danger * 5 + (mode === 'bold' ? 6 : 0)) * (1 + num(wdef && wdef.stoneBonus, 0)) * exploreMult);
  grantStones(s, stones);
  gains.push('灵石 +' + stones);
  const resCount = 1 + (danger >= 4 ? 1 : 0) + (mode === 'bold' ? 1 : 0) + Math.round(clamp(b.explore, 0, 2));
  grantWorldResource(s, wid, def.resource, resCount);
  gains.push(def.resource + ' +' + resCount);
  const findChance = clamp(b.find, 0, 1.5);
  if(def.type === '仙城'){
    const ins = 1 + Math.round(clamp(b.cult, 0, 1));
    addInsight(s, ins); gains.push('悟性 +' + ins);
    const fog = def.links.map(id => locDef(wid, id)).filter(x => x && !ws.discovered[x.id]);
    if(fog.length){
      const p = fog[hash(seed + '|cityreveal|' + key) % fog.length];
      discoverLocInternal(s, e, ws, wid, p.id, '仙城传闻', { scouted:true });
      gains.push('探明：' + p.name);
    }
  } else if(def.type === '黑市'){
    const g = grantRandomTreasure(s, mode === 'bold' ? 'key' : 'fragment', key + ':bm');
    if(g) gains.push(g);
  } else if(def.type === '宗门遗址'){
    const ins = 1 + (mode === 'bold' ? 1 : 0) + Math.round(clamp(b.cult, 0, 1));
    addInsight(s, ins); gains.push('悟性 +' + ins);
    tryDaoFragment(s, wid, 1, gains);
  } else if(def.type === '荒野'){
    grantWorldHerb(s, wid, 1 + Math.round(clamp(b.alchemy, 0, 1)), gains);
    grantWorldResource(s, wid, def.resource, 1);
    gains.push(def.resource + ' +1');
  } else if(['灵脉','古渡','观星台','帝台','佛塔','信号塔','祭坛','演武场','时空裂隙','潮眼','镜湖'].indexOf(def.type) >= 0){
    grantWorldHerb(s, wid, 1, gains);
    const ins = 1 + Math.round(clamp(b.cult, 0, 1));
    addInsight(s, ins); gains.push('悟性 +' + ins);
    if(roll < 0.35 + findChance){ const g = grantRandomTreasure(s, '遗物', key + ':special'); if(g) gains.push(g); }
  } else if(def.type === '远古战场'){
    grantArmoryMaterial(s, wid, 1 + Math.round(clamp(b.armory, 0, 1)), gains);
    if(roll < 0.3 + findChance){ const g = grantRandomTreasure(s, '遗物', key + ':bf'); if(g) gains.push(g); }
  } else if(def.type === '禁地' || def.type === '深渊'){
    const chance = clamp(0.32 + findChance + (mode === 'bold' ? 0.22 : 0) - (row.cleared ? 0.12 : 0), 0.05, 0.95);
    if(roll < chance){
      const cat = mode === 'bold' ? (roll < chance * 0.35 ? '古代传承' : '遗物') : (roll < chance * 0.3 ? '遗物' : '奇物');
      const g = grantRandomTreasure(s, cat, key + ':deep');
      if(g) gains.push(g);
    } else {
      const extra = Math.round(15 + danger * 6);
      grantStones(s, extra); gains.push('灵石 +' + extra);
    }
    if(!row.cleared){
      row.cleared = true;
      const g2 = grantRandomTreasure(s, mode === 'bold' ? '古代传承' : '奇物', key + ':first');
      if(g2) gains.push('首探：' + g2);
      const ins = 1 + Math.round(clamp(b.cult, 0, 1));
      addInsight(s, ins); gains.push('悟性 +' + ins);
    }
  } else if(def.type === '隐藏洞府'){
    if(!row.cleared){
      row.cleared = true;
      const g = grantRandomTreasure(s, '古代传承', key + ':hidden');
      if(g) gains.push('洞府传承：' + g);
      const ins = 2 + Math.round(clamp(b.cult, 0, 1));
      addInsight(s, ins); gains.push('悟性 +' + ins);
    } else {
      const g = grantRandomTreasure(s, mode === 'bold' ? '遗物' : '奇物', key + ':hidden2');
      if(g) gains.push(g);
    }
    if(roll < 0.4 + findChance){ const f = grantMapFragmentRandom(s, key + ':map'); if(f) gains.push(f); }
  }
  if(mode === 'bold' && roll > 0.55 && roll < 0.55 + 0.2 + findChance && ['隐藏洞府','禁地','深渊'].indexOf(def.type) < 0){
    const g = grantRandomTreasure(s, '奇物', key + ':bold');
    if(g) gains.push(g);
  }
  ws.lastAt = nowMonth(s);
  pushLog(s, e, '探索「' + def.name + '」：' + gains.slice(0, 3).join('、') + '。', '探索', wid);
  checkAchievements(s);
  return {
    ok:true, text:'你在「' + def.name + '」' + (mode === 'bold' ? '深入' : '稳健') + '探索：' + gains.join('、') + '。',
    gains, costs, location:def, mode
  };
}
function claimWorldReward(s, worldId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = worldId || e.currentWorldId;
  const def = worldDef(wid);
  if(!def) return fail('此界尚未显化');
  const ws = worldState(e, wid);
  if(e.challenges.mapRewards[wid]) return fail('此界全图探索奖励已领取');
  const total = def.locations.length;
  let visited = 0, discovered = 0;
  def.locations.forEach(l => { const row = ws.discovered[l.id]; if(row){ discovered++; if(row.visited) visited++; } });
  if(discovered < total || visited < total) return fail('尚未走遍此界：已探明 ' + discovered + '/' + total + '，到访 ' + visited + '/' + total);
  const gains = [];
  const stones = 100 + def.danger * 25;
  grantStones(s, stones); gains.push('灵石 +' + stones);
  addInsight(s, 3); gains.push('悟性 +3');
  if(def.rewardItem){
    const item = itemDef(def.rewardItem);
    if(item){ acquireTreasure(s, def.rewardItem, { identified:true, source:'全图探索' }); gains.push(item.category + '「' + item.name + '」'); }
  }
  e.challenges.mapRewards[wid] = nowMonth(s);
  pushLog(s, e, '走遍' + def.name + '全境，领取全图探索奖励。', '全图', wid);
  checkAchievements(s);
  return { ok:true, text:'你走遍' + def.name + '全境，获得：' + gains.join('、') + '。', gains, costs:[] };
}
function worldProgress(s, wid){
  const e = ensure(s);
  const def = worldDef(wid);
  const ws = worldState(e, wid);
  const total = def ? def.locations.length : 0;
  let discovered = 0, visited = 0, explored = 0;
  if(def) def.locations.forEach(l => { const r = ws.discovered[l.id]; if(r){ discovered++; if(r.visited) visited++; if(r.explored) explored++; } });
  return { total, discovered, visited, explored, claimed:!!e.challenges.mapRewards[wid] };
}

/* ==================== 肉鸽秘境 ==================== */
function shuffle(list, key){
  const out = list.slice();
  for(let i = out.length - 1; i > 0; i--){
    const j = hash(key + '|shuf|' + i) % (i + 1);
    const t = out[i]; out[i] = out[j]; out[j] = t;
  }
  return out;
}
function abilitySum(run, kind){
  let v = 0;
  arr(run && run.abilities).forEach(a => { if(a && a.kind === kind && !a.used) v += num(a.value, 0); });
  return v;
}
function hasAbility(run, kind){
  return arr(run && run.abilities).some(a => a && a.kind === kind && !a.used);
}
function consumeAbility(run, kind){
  const list = arr(run && run.abilities);
  for(let i = 0; i < list.length; i++){
    const a = list[i];
    if(a && a.kind === kind && !a.used && a.charge !== false){ a.used = true; return true; }
  }
  return false;
}
function gainAbility(s, run, key){
  const e = ensure(s);
  if(!run) return null;
  if(!Array.isArray(run.abilities)) run.abilities = [];
  const owned = {};
  run.abilities.forEach(a => { if(a) owned[a.id] = 1; });
  const pool = SECRET_ABILITIES.filter(a => !owned[a.id]);
  if(!pool.length) return null;
  const pick = pool[hash(seedOf(s) + '|v10ab|' + (run.seedKey || '') + '|' + key) % pool.length];
  const row = { id:pick.id, name:pick.name, desc:pick.desc, kind:pick.kind, value:pick.value, used:false };
  run.abilities.push(row);
  if(e && e.secret.abilitiesSeen.indexOf(pick.id) < 0){ e.secret.abilitiesSeen.push(pick.id); e.secret.abilitiesSeen = e.secret.abilitiesSeen.slice(-40); }
  return row;
}
function nodeTitleFor(s, run, key, kind, idx){
  const seed = seedOf(s);
  const pick = list => list[hash(seed + '|v10node|' + key + '|' + idx) % list.length];
  if(kind === 'battle') return { title:pick(['守宝妖兽','失魂剑傀','巡界妖修','机关战偶','噬灵凶兽']), enemy:pick(['守宝妖兽','失魂剑傀','巡界妖修','机关战偶','噬灵凶兽']), text:'前方杀气扑面，一头守关者拦在路中，身后隐约可见宝物微光。' };
  if(kind === 'adventure') return { title:pick(['岔路奇遇','古碑留影','秘境残念','同路散修']), text:'路旁立着一块斑驳石碑，碑后有人影闪动，似乎不止一条路可走。' };
  if(kind === 'merchant') return { title:pick(['游方秘商','黑市行商','秘境摊主']), text:'一个裹着斗篷的商人支起小摊，摊上摆着丹药、符箓与真假难辨的消息。' };
  if(kind === 'treasure') return { title:pick(['封灵宝箱','古修遗匣','藏宝石龛']), text:'石台中央静静放着一只封灵宝箱，箱缝透出微光，也透出一丝机关气。' };
  if(kind === 'trap') return { title:pick(['连环机关','蚀骨毒雾','落石廊']), text:'脚下石板忽然一沉，机括声从四面响起，前路被机关封住。' };
  if(kind === 'rest') return { title:pick(['灵泉歇脚点','避风石室','古树荫下']), text:'一处未被破坏的歇脚点，灵气比别处温和，正好调息或静心感悟。' };
  if(kind === 'hidden') return { title:pick(['暗门密室','隐藏洞窟','夹层石室']), text:'石壁后有一道几乎看不见的暗门，门后空间不大，却藏着与别处不同的气息。' };
  if(kind === 'boss') return { title:'镇守·' + (run.realmName || '秘境') + '之主', enemy:pick(['秘境之主','守陵古灵','夺宝魁首','沉眠魔影']), text:'最后一层尽头，一道庞大身影缓缓起身，整座秘境的灵气都向它涌去。' };
  return { title:'未知之地', text:'' };
}
function makeSecretNode(s, run, key, layer, col, kind, id, realm){
  const info = nodeTitleFor(s, run, key, kind, id);
  const danger = clamp(Math.round(num(run.danger, 1)), 1, 5);
  const node = {
    id, layer, col, kind, title:info.title, text:info.text,
    icon:({ battle:'战', adventure:'遇', merchant:'商', treasure:'宝', trap:'陷', rest:'憩', hidden:'隐', boss:'首' })[kind] || '?',
    resolved:false, visited:false, data:{}
  };
  if(kind === 'battle'){
    node.data.enemy = { name:info.enemy || info.title, factor:round4(0.78 + danger * 0.055 + layer * 0.035) };
  } else if(kind === 'boss'){
    node.data.enemy = { name:info.enemy || '秘境之主', factor:round4(1.02 + danger * 0.075) };
  }
  return node;
}
function buildSecretRun(s, realm, run){
  s = stateNow(s);
  const e = ensure(s);
  if(!e || !run) return null;
  if(run.map && Array.isArray(run.map.layers)) return run;
  const seed = seedOf(s);
  const now = nowMonth(s);
  const rid = String(run.realmId || 'realm') + ':' + now + ':' + num(s.v9Secret && s.v9Secret.seq, 0) + ':' + num(s.v9Secret && s.v9Secret.tokens, 0);
  const key = 'secrun|' + seed + '|' + rid;
  run.id = 'sr_' + hash(key).toString(36);
  run.seedKey = key;
  run.worldId = String(realm.worldId || e.currentWorldId || 'qingming');
  run.realmName = String(realm.name || '无名秘境');
  run.type = String(realm.type || '上古洞府');
  run.rule = String(realm.rule || '限时');
  run.danger = clamp(Math.round(num(realm.danger, 1)), 1, 5);
  run.maxDepth = 4;
  run.depth = Math.max(0, Math.round(num(run.depth, 0)));
  run.path = [];
  run.abilities = [];
  run.flags = { bossWeaken:0, hiddenFound:false, betrayed:false, trickUsed:false, restCount:0, returnAnchor:(function(){ const pos = worldsPos(s); return pos ? { worldId:pos.worldId, locId:pos.locId } : null; })() };
  worldsSetAnchor(s);
  run.ally = null;
  run.pending = null;
  run.rival = run.rival && typeof run.rival === 'object' ? run.rival : null;
  run.failed = false;
  run.coreFound = false;
  run.bossDefeated = false;
  run.startedAt = now;
  run.settledNodes = {};
  const layerKinds = [
    shuffle(['battle','adventure','merchant'], key + '|l0'),
    shuffle(['treasure','trap','rest'], key + '|l1'),
    shuffle(['hidden','battle','adventure'], key + '|l2')
  ];
  const nodes = {};
  const layers = [];
  for(let li = 0; li < 3; li++){
    const row = [];
    layerKinds[li].forEach((kind, ci) => {
      const id = 'n' + li + '_' + ci;
      nodes[id] = makeSecretNode(s, run, key, li, ci, kind, id, realm);
      row.push(id);
    });
    layers.push(row);
  }
  const bossId = 'n3_0';
  nodes[bossId] = makeSecretNode(s, run, key, 3, 0, 'boss', bossId, realm);
  layers.push([bossId]);
  const edges = { entry:layers[0].slice() };
  for(let li = 0; li < 2; li++){
    const cur = layers[li], nxt = layers[li + 1];
    cur.forEach((id, i) => {
      const outs = {};
      outs[nxt[i % nxt.length]] = true;
      if(unit(key, 'edge:' + li + ':' + i) > 0.3) outs[nxt[(i + 1) % nxt.length]] = true;
      edges[id] = Object.keys(outs);
    });
    nxt.forEach((nid, j) => {
      const has = cur.some(id => edges[id].indexOf(nid) >= 0);
      if(!has) edges[cur[j % cur.length]].push(nid);
    });
  }
  layers[2].forEach(id => { edges[id] = [bossId]; });
  edges[bossId] = [];
  run.map = { layers, nodes, edges, current:'entry', path:[] };
  gainAbility(s, run, 'start');
  if(!Array.isArray(run.found)) run.found = [];
  if(!Array.isArray(run.log)) run.log = [];
  pushCap(run.log, { at:now, text:'踏入「' + run.realmName + '」，分支路线已生成。' }, 30);
  return run;
}
function secretRun(s){
  const c = window.V9Secret && typeof V9Secret.ensure === 'function' ? V9Secret.ensure(s) : null;
  return c && c.run ? c.run : null;
}
function availableSecretNodes(run){
  if(!run || !run.map) return [];
  const cur = run.map.current || 'entry';
  const outs = arr(run.map.edges[cur]);
  return outs.filter(id => run.map.nodes[id] && !run.map.nodes[id].visited && !run.map.nodes[id].resolved);
}
function buildNodeOptions(s, run, node){
  const opts = [];
  const b = bonuses(s);
  if(node.kind === 'battle'){
    opts.push({ id:'fight', label:'迎战', hint:'胜则得宝与灵石，败则受伤' });
    opts.push({ id:'smart', label:'智取绕行', hint:'花 6 灵石避开正面战斗，摸些小利' });
    opts.push({ id:'skip', label:'暂避锋芒', hint:'不战而退，保存气血' });
  } else if(node.kind === 'adventure'){
    opts.push({ id:'explore', label:'探寻奇遇', hint:'可能得临时能力、宝物或传承' });
    opts.push({ id:'contest', label:'争夺宝物', hint:'与夺宝人争夺，可抢可让可结盟' });
    if(!run.ally) opts.push({ id:'ally', label:'结交同行', hint:'与散修临时结盟，共闯秘境' });
  } else if(node.kind === 'merchant'){
    const disc = clamp(abilitySum(run, 'discount'), 0, 0.8);
    const price = Math.max(5, Math.round(20 * (1 - disc)));
    const intel = Math.max(4, Math.round(12 * (1 - disc)));
    opts.push({ id:'buy', label:'购买补给（' + price + ' 灵石）', hint:'回复气血并得一件小奇藏' });
    opts.push({ id:'intel', label:'购买情报（' + intel + ' 灵石）', hint:'得临时能力或首领破绽' });
    opts.push({ id:'leave', label:'离开', hint:'不花灵石' });
  } else if(node.kind === 'treasure'){
    opts.push({ id:'open', label:'直接开箱', hint:'立刻得宝，可能触发小机关' });
    opts.push({ id:'careful', label:'仔细鉴定后开', hint:'多耗 1 月，宝物更好且不触发机关' });
  } else if(node.kind === 'trap'){
    opts.push({ id:'disarm', label:'小心拆解', hint:'有几率无伤通过并得机关材料' });
    opts.push({ id:'rush', label:'硬闯', hint:'必受轻伤但省事' });
  } else if(node.kind === 'rest'){
    opts.push({ id:'rest', label:'调息恢复', hint:'回复气血并清心魔' });
    opts.push({ id:'meditate', label:'感悟修炼', hint:'得悟性或临时能力，回复较少' });
  } else if(node.kind === 'hidden'){
    opts.push({ id:'search', label:'深入搜索', hint:'高概率得宝物或传承，可能惊动守护' });
    opts.push({ id:'grab', label:'取走眼前宝箱', hint:'稳妥拿一份奇藏' });
    opts.push({ id:'study', label:'静心参悟', hint:'得临时能力并回复气血' });
  } else if(node.kind === 'boss'){
    opts.push({ id:'fight', label:'决战首领', hint:'胜则核心传承现世' });
    if(!run.flags.trickUsed) opts.push({ id:'trick', label:'智取破绽（12 灵石）', hint:'花灵石看破破绽，削弱首领后仍可决战' });
    if(run.ally && !run.ally.betrayed) opts.push({ id:'allyfight', label:'请盟友助战', hint:'盟友分担压力，首领之力下降' });
  }
  return opts;
}
function moveSecret(s, nodeId){
  s = stateNow(s);
  const e = ensure(s);
  const run = secretRun(s);
  if(!e || !run || !run.map) return fail('尚未进入秘境');
  if(run.failed) return fail('这一趟已经失败');
  if(run.coreFound) return fail('核心传承已现，请接下传承或离开');
  if(run.pending) return fail('当前房间尚未选择');
  const avail = availableSecretNodes(run);
  if(avail.indexOf(nodeId) < 0) return fail('此处无法到达，请选择相连的下一处节点');
  const node = run.map.nodes[nodeId];
  if(!node) return fail('没有这个房间');
  run.map.current = nodeId;
  node.visited = true;
  run.depth = node.layer + 1;
  if(run.map.path.indexOf(nodeId) < 0) run.map.path.push(nodeId);
  run.path = run.map.path.slice();
  run.pending = { nodeId, options:buildNodeOptions(s, run, node) };
  pushCap(run.log, { at:nowMonth(s), text:'进入「' + node.title + '」（' + node.kind + '）。' }, 30);
  return { ok:true, awaiting:true, node, options:run.pending.options, text:node.text, gains:[], costs:[], event:node.kind, run };
}
function addSecretRelic(s, c, run, typeId){
  const def = RELIC_TYPES.find(x => x.id === typeId) || RELIC_TYPES[5];
  const row = { id:'rl_' + (c.seq++) + '_' + c.relics.length, name:def.name, type:def.use, value:def.value, at:nowMonth(s), used:false };
  pushCap(c.relics, row, 40);
  if(!Array.isArray(run.found)) run.found = [];
  run.found.push({ name:def.name, value:def.value });
  return row;
}
function applySecretHp(s, run, delta, costs, gains){
  const b = bonuses(s);
  if(delta < 0){
    let dmg = Math.max(0, Math.round(-delta * (1 - clamp(abilitySum(run, 'evade'), 0, 0.8)) * (1 - clamp(b.dangerReduce, 0, 0.7))));
    if(dmg > 0 && consumeAbility(run, 'shield')){
      if(costs) costs.push('金刚符挡下伤害');
      return 0;
    }
    const before = num(s.hp, 100);
    s.hp = Math.max(1, Math.round(before - dmg));
    const lost = Math.max(0, Math.round(before - s.hp));
    if(lost > 0 && costs) costs.push('气血 -' + lost);
    return -lost;
  }
  if(delta > 0){
    let st = null;
    try { if(typeof stats === 'function') st = stats(s); } catch(_){}
    const maxHp = Math.max(1, Math.round(num(st && st.maxHp, 100)));
    const heal = Math.max(1, Math.round(delta * (1 + clamp(b.heal, 0, 2))));
    const before = num(s.hp, maxHp);
    s.hp = Math.min(maxHp, Math.round(before + heal));
    const got = Math.max(0, Math.round(s.hp - before));
    if(got > 0 && gains) gains.push('气血 +' + got);
    return got;
  }
  return 0;
}
function addHeart(s, n, costs){
  n = Math.round(num(n, 0));
  if(!n) return;
  s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + n), 0, 100);
  if(costs) costs.push((n > 0 ? '心魔 +' : '心魔 ') + n);
}
function playerPower(s){
  let st = null;
  try { if(typeof stats === 'function') st = stats(s); } catch(_){}
  if(!st || !(num(st.power, 0) > 0)){
    const realm = num(s.realm, 0), layer = num(s.layer, 1), L = realm * 9 + layer;
    st = { atk:13 + L * 4.2, def:4 + L * 2.2, maxHp:90 + L * 22 };
    st.power = Math.round(st.atk * 2.5 + st.def * 2 + st.maxHp * 0.35);
  }
  const b = bonuses(s);
  return Math.max(20, Math.round(num(st.power, 100) + b.atk * 2 + b.def * 1.5 + b.maxHp * 0.2));
}
function referencePower(realm, layer){
  const r = Math.max(0, Math.round(num(realm, 0)));
  const l = Math.max(1, Math.round(num(layer, 1)));
  return Math.round(100 + (r * 9 + l) * 22.6);
}
function combatResolve(s, opts){
  opts = opts || {};
  const e = ensure(s);
  const b = bonuses(s);
  const run = opts.run || null;
  const seed = seedOf(s);
  const key = String(opts.key || 'combat');
  const basePower = playerPower(s);
  const enemyBase = opts.relative === true || (run && opts.referenceRealm == null) ? basePower :
    (opts.referenceRealm != null ? referencePower(opts.referenceRealm, opts.referenceLayer || 3) :
      (opts.referencePower != null ? Math.max(1, num(opts.referencePower, basePower)) : basePower));
  let combatMult = 1 + clamp(b.combat, 0, 2);
  let factor = num(opts.factor, 1);
  const weaken = clamp(num(opts.weaken, 0), 0, 0.85);
  if(run){
    combatMult *= 1 + clamp(abilitySum(run, 'combat'), 0, 1);
    if(run.ally && !run.ally.betrayed){
      combatMult *= 1 + clamp(num(run.ally.power, 0), 0, 0.5) * 0.5;
    }
  }
  if(opts.worldId && run){
    const wdef = worldDef(opts.worldId);
    if(wdef) factor *= num(wdef.enemyPower, 1);
  }
  const rollP = 0.9 + unit(seed, key + ':p') * 0.2;
  const rollE = 0.9 + unit(seed, key + ':e') * 0.2;
  const pScore = basePower * combatMult * rollP;
  const eScore = enemyBase * factor * (1 - weaken) * rollE;
  let win = pScore >= eScore;
  let rerolled = false, shielded = false;
  if(!win && run && consumeAbility(run, 'reroll')){
    rerolled = true;
    const p2 = basePower * combatMult * (0.95 + unit(seed, key + ':p2') * 0.15);
    win = p2 >= eScore;
  }
  if(!win && run && consumeAbility(run, 'shield')){
    shielded = true;
    win = true;
  }
  const battleId = 'v10_' + (run && run.id ? run.id : (opts.scope || 'c')) + '_' + hash(key).toString(36);
  let settled = null;
  let settleTried = false;
  try {
    if(window.V8Combat && typeof V8Combat.settle === 'function'){
      settleTried = true;
      settled = V8Combat.settle(s, { win, id:battleId, source:'v10', name:opts.name || '对手', target:{ worldId:opts.worldId || '' } }, { silent:true });
    }
  } catch(_){ settled = null; }
  if(!settleTried || (settled && settled.ok === false && !settled.duplicate)){
    if(win) grantStones(s, 10);
    else {
      s.hp = Math.max(1, Math.round(num(s.hp, 100) - 4));
      addHeart(s, 2, null);
    }
  }
  if(win && e) e.stats.bossesDefeated = e.stats.bossesDefeated;
  return {
    win, shielded, rerolled, battleId, settled, pScore:Math.round(pScore), eScore:Math.round(eScore),
    weaken:round4(weaken), factor:round4(factor)
  };
}
function resolveSecretNode(s, run, choice){
  s = stateNow(s);
  const e = ensure(s);
  const c = window.V9Secret && typeof V9Secret.ensure === 'function' ? V9Secret.ensure(s) : null;
  if(!e || !c || !run) return fail('尚未进入秘境');
  const pending = run.pending;
  if(!pending || !pending.nodeId) return fail('当前没有待处理的房间');
  const node = run.map && run.map.nodes[pending.nodeId];
  if(!node) return fail('房间不存在');
  if(node.resolved) return fail('此房间已经结算过');
  const opts = arr(pending.options);
  let idx = 0;
  if(typeof choice === 'string'){ idx = opts.findIndex(o => o.id === choice); if(idx < 0) idx = 0; }
  else idx = clamp(Math.round(num(choice, 0)), 0, Math.max(0, opts.length - 1));
  const opt = opts[idx] || opts[0];
  if(!opt) return fail('没有可选行动');
  const optionId = opt.id;
  const seed = seedOf(s);
  const key = (run.seedKey || '') + '|node:' + node.id + ':' + optionId;
  const danger = clamp(Math.round(num(run.danger, 1)), 1, 5);
  const b = bonuses(s);
  const gains = [];
  const costs = [];
  const now = nowMonth(s);
  const findChance = clamp(b.find, 0, 1.5) + clamp(abilitySum(run, 'find'), 0, 1);
  let text = '';
  let event = node.kind;
  let keepPending = false;
  let finishRun = false;
  let finishLead = '';
  let failed = false;
  const needStones = (n) => {
    n = Math.round(num(n, 0));
    if(num(s.stones, 0) < n) return false;
    s.stones = Math.round(num(s.stones, 0) - n);
    costs.push('灵石 -' + n);
    return true;
  };
  const finishNode = () => {
    node.resolved = true;
    run.pending = null;
    run.settledNodes[node.id] = now;
    pushCap(run.log, { at:now, text:node.title + '：' + (text || optionId) }, 30);
    if(run.map && run.map.path.indexOf(node.id) < 0) run.map.path.push(node.id);
  };
  if(node.kind === 'battle'){
    if(optionId === 'fight'){
      const enemy = node.data.enemy || { name:'守关者', factor:0.9 };
      const fight = combatResolve(s, { name:enemy.name, factor:enemy.factor, key:key, run:run, worldId:run.worldId });
      if(fight.win){
        const stones = 12 + danger * 5 + Math.round(6 * (1 + clamp(b.explore, 0, 2)));
        grantStones(s, stones); gains.push('灵石 +' + stones);
        if(unit(seed, key + ':loot') < 0.55 + findChance){
          const g = grantRandomTreasure(s, unit(seed, key + ':cat') < 0.5 ? '奇物' : '遗物', key + ':loot');
          if(g) gains.push(g);
        } else {
          const rel = addSecretRelic(s, c, run, 'small');
          gains.push(rel.name);
        }
        if(unit(seed, key + ':ab') < 0.3){ const ab = gainAbility(s, run, key + ':ab'); if(ab) gains.push('临时能力：' + ab.name); }
        text = '你击败「' + enemy.name + '」' + (fight.shielded ? '，金刚符替你挡下反扑' : fight.rerolled ? '，天命余晖重掷了战局' : '') + '，夺下战利品。';
      } else {
        applySecretHp(s, run, -(5 + danger * 2), costs, gains);
        addHeart(s, 1, costs);
        if(!run.ally || run.ally.betrayed || unit(seed, key + ':ally') > 0.3) run.flags.bossWeaken = clamp(num(run.flags.bossWeaken, 0) + 0.03, 0, 0.7);
        text = '「' + enemy.name + '」攻势凶猛，你带伤退开，没能拿到它的宝物。';
      }
    } else if(optionId === 'smart'){
      if(!needStones(6)) return fail('灵石不足，无法智取');
      applySecretHp(s, run, -1, costs, gains);
      const stones = 6 + danger * 2;
      grantStones(s, stones); gains.push('灵石 +' + stones);
      if(unit(seed, key + ':loot') < 0.4 + findChance){ const g = grantRandomTreasure(s, '奇物', key + ':smart'); if(g) gains.push(g); }
      text = '你绕开正面厮杀，用几块灵石引走守关者，顺手摸走了它藏的小宝。';
    } else {
      text = '你屏息退到石壁后，等守关者走远才继续前行。';
    }
  } else if(node.kind === 'adventure'){
    if(optionId === 'explore'){
      const roll = unit(seed, key);
      if(roll < 0.42){
        const ab = gainAbility(s, run, key + ':ab');
        if(ab) gains.push('临时能力：' + ab.name);
        addInsight(s, 1); gains.push('悟性 +1');
        const stones = 8 + danger * 3; grantStones(s, stones); gains.push('灵石 +' + stones);
        text = '你在古碑后找到一缕残存道意，领悟了临时能力「' + (ab ? ab.name : '道意') + '」。';
      } else if(roll < 0.78){
        const g = grantRandomTreasure(s, roll < 0.6 ? '奇物' : '遗物', key + ':adv');
        if(g) gains.push(g);
        const stones = 10 + danger * 3; grantStones(s, stones); gains.push('灵石 +' + stones);
        text = '你循着石碑后的暗痕摸索，翻出一件前人遗留的奇藏。';
      } else {
        applySecretHp(s, run, -(4 + danger), costs, gains);
        addHeart(s, 1, costs);
        const stones = 6; grantStones(s, stones); gains.push('灵石 +' + stones);
        text = '石碑忽然亮起残阵，你被震伤，只从阵脚捡到几块灵石。';
      }
    } else if(optionId === 'contest'){
      const rname = RIVAL_NAMES[hash(seed + '|v10riv|' + key) % RIVAL_NAMES.length];
      run.rival = { id:'riv_' + node.id, name:rname, power:1 + danger + node.layer, nodeId:node.id, at:now };
      gains.push('遭遇夺宝对手：' + rname);
      text = '「' + rname + '」横在前面：『这件宝物，归我了！』你可以抢、可以让，也可以拉他入伙。';
    } else if(optionId === 'ally'){
      if(run.ally){
        const stones = 8; grantStones(s, stones); gains.push('灵石 +' + stones);
        text = '同行的散修冲你点头，留下几块灵石后各自赶路。';
      } else {
        const aname = ALLY_NAMES[hash(seed + '|v10ally|' + key) % ALLY_NAMES.length];
        run.ally = { id:'ally_' + node.id, name:aname, power:round4(0.16 + danger * 0.035 + abilitySum(run, 'ally') * 0.5), loyalty:55 + (hash(seed + '|loy|' + key) % 35), joinedAt:now, betrayed:false };
        gains.push('临时盟友：' + aname);
        text = '「' + aname + '」抱拳一笑：『同路一场，前面搭把手。』你们临时结盟。';
      }
    }
  } else if(node.kind === 'merchant'){
    const disc = clamp(abilitySum(run, 'discount'), 0, 0.8);
    if(optionId === 'buy'){
      const price = Math.max(5, Math.round(20 * (1 - disc)));
      if(!needStones(price)) return fail('灵石不足，买不起补给');
      applySecretHp(s, run, 18 + danger * 2, costs, gains);
      const g = grantRandomTreasure(s, '奇物', key + ':buy');
      if(g) gains.push(g);
      if(unit(seed, key + ':ab') < 0.35){ const ab = gainAbility(s, run, key + ':mab'); if(ab) gains.push('临时能力：' + ab.name); }
      text = '你从游方秘商手里买下补给，气血回暖，还得了一件小奇藏。';
    } else if(optionId === 'intel'){
      const price = Math.max(4, Math.round(12 * (1 - disc)));
      if(!needStones(price)) return fail('灵石不足，买不起情报');
      const ab = gainAbility(s, run, key + ':intel');
      if(ab){ gains.push('临时能力：' + ab.name); text = '商人压低声音透露一处秘境秘闻，你领悟了临时能力「' + ab.name + '」。'; }
      else { run.flags.bossWeaken = clamp(num(run.flags.bossWeaken, 0) + 0.15, 0, 0.7); gains.push('首领破绽 +15%'); text = '商人把首领的破绽画在纸上，你记下了关键一处。'; }
    } else {
      text = '你冲商人拱了拱手，没有停留。';
    }
  } else if(node.kind === 'treasure'){
    if(optionId === 'careful'){
      advanceMonths(s, 1, '鉴定宝箱'); costs.push('耗时 1 月');
      const g = grantRandomTreasure(s, unit(seed, key + ':cat') < 0.55 ? '遗物' : '奇物', key + ':careful');
      if(g) gains.push(g);
      const stones = 14 + danger * 4; grantStones(s, stones); gains.push('灵石 +' + stones);
      if(unit(seed, key + ':ab') < 0.25){ const ab = gainAbility(s, run, key + ':tab'); if(ab) gains.push('临时能力：' + ab.name); }
      text = '你耐心验过箱上禁制，稳稳开箱，宝物完好无损。';
    } else {
      const g = grantRandomTreasure(s, unit(seed, key + ':cat') < 0.5 ? '奇物' : '遗物', key + ':open');
      if(g) gains.push(g);
      const stones = 10 + danger * 4; grantStones(s, stones); gains.push('灵石 +' + stones);
      if(unit(seed, key + ':trap') < 0.35){
        applySecretHp(s, run, -(3 + danger), costs, gains);
        text = '宝箱打开，宝物到手，箱底小机关却弹出来划伤了你。';
      } else {
        text = '宝箱应声而开，宝物与灵石滚落你手。';
      }
    }
  } else if(node.kind === 'trap'){
    if(optionId === 'disarm'){
      const chance = clamp(0.55 + abilitySum(run, 'trap') + findChance * 0.3, 0.2, 0.98);
      if(unit(seed, key) < chance){
        const stones = 12 + danger * 3; grantStones(s, stones); gains.push('灵石 +' + stones);
        grantArmoryMaterial(s, run.worldId, 1, gains);
        addInsight(s, 1); gains.push('悟性 +1');
        text = '你顺着机括纹路逐一拆解，机关哑火，还拆下一块可用材料。';
      } else {
        applySecretHp(s, run, -(4 + danger), costs, gains);
        text = '机关比预想的更刁钻，你拆到一半触发了暗簧，受了伤才脱身。';
      }
    } else {
      applySecretHp(s, run, -(5 + danger), costs, gains);
      const stones = 8 + danger * 2; grantStones(s, stones); gains.push('灵石 +' + stones);
      text = '你咬牙硬闯机关，皮肉受苦，倒也抢在机关合拢前冲了过去。';
    }
  } else if(node.kind === 'rest'){
    if(optionId === 'rest'){
      const pct = 22 + Math.round(abilitySum(run, 'heal') * 100);
      let st = null;
      try { if(typeof stats === 'function') st = stats(s); } catch(_){}
      const maxHp = Math.max(1, Math.round(num(st && st.maxHp, 100)));
      applySecretHp(s, run, Math.max(8, Math.round(maxHp * pct / 100)), costs, gains);
      addHeart(s, -(5 + Math.round(abilitySum(run, 'heal') * 10)), costs);
      run.flags.restCount = Math.max(0, Math.round(num(run.flags.restCount, 0))) + 1;
      text = '你在歇脚点调息片刻，气血回复，心魔也淡了几分。';
    } else {
      addInsight(s, 1); gains.push('悟性 +1');
      let st = null;
      try { if(typeof stats === 'function') st = stats(s); } catch(_){}
      const maxHp = Math.max(1, Math.round(num(st && st.maxHp, 100)));
      applySecretHp(s, run, Math.max(4, Math.round(maxHp * 0.08)), costs, gains);
      const ab = gainAbility(s, run, key + ':med');
      if(ab) gains.push('临时能力：' + ab.name);
      text = '你静坐感悟洞壁残纹，悟性微涨' + (ab ? '，还领悟了临时能力「' + ab.name + '」' : '') + '。';
    }
  } else if(node.kind === 'hidden'){
    run.flags.hiddenFound = true;
    if(optionId === 'search'){
      const roll = unit(seed, key);
      if(roll < 0.55){
        const g = grantRandomTreasure(s, roll < 0.3 ? '古代传承' : '遗物', key + ':search');
        if(g) gains.push(g);
        const ab = gainAbility(s, run, key + ':hab');
        if(ab) gains.push('临时能力：' + ab.name);
        const stones = 15 + danger * 4; grantStones(s, stones); gains.push('灵石 +' + stones);
        run.flags.bossWeaken = clamp(num(run.flags.bossWeaken, 0) + 0.1, 0, 0.7);
        text = '暗门后是一间前人坐化的小室，你找到遗藏，还从壁上记下首领的一处破绽。';
      } else {
        const fight = combatResolve(s, { name:'守室傀儡', factor:0.84 + danger * 0.05, key:key + ':guard', run:run, worldId:run.worldId });
        if(fight.win){
          const g = grantRandomTreasure(s, '遗物', key + ':guardloot');
          if(g) gains.push(g);
          const stones = 14 + danger * 4; grantStones(s, stones); gains.push('灵石 +' + stones);
          text = '守室傀儡惊醒扑来，你将它击碎，拿下藏在石座下的遗物。';
        } else {
          applySecretHp(s, run, -(5 + danger), costs, gains);
          addHeart(s, 1, costs);
          text = '守室傀儡凶悍，你没能拿下它，带伤退出了暗室。';
        }
      }
    } else if(optionId === 'grab'){
      const g = grantRandomTreasure(s, '奇物', key + ':grab');
      if(g) gains.push(g);
      const stones = 10 + danger * 3; grantStones(s, stones); gains.push('灵石 +' + stones);
      text = '你只取走石台上最显眼的那只宝匣，不贪多，也不惊动暗处的东西。';
    } else {
      const ab = gainAbility(s, run, key + ':study');
      if(ab) gains.push('临时能力：' + ab.name);
      else { addInsight(s, 1); gains.push('悟性 +1'); }
      let st = null;
      try { if(typeof stats === 'function') st = stats(s); } catch(_){}
      const maxHp = Math.max(1, Math.round(num(st && st.maxHp, 100)));
      applySecretHp(s, run, Math.max(6, Math.round(maxHp * 0.1)), costs, gains);
      text = '你在暗室里静心参悟片刻，气息渐稳' + (ab ? '，领悟了临时能力「' + ab.name + '」' : '，悟性微涨') + '。';
    }
  } else if(node.kind === 'boss'){
    if(optionId === 'trick'){
      if(run.flags.trickUsed) return fail('同一处破绽不能用第二次');
      if(!needStones(12)) return fail('灵石不足，看不破这处破绽');
      run.flags.trickUsed = true;
      run.flags.bossWeaken = clamp(num(run.flags.bossWeaken, 0) + 0.22, 0, 0.7);
      applySecretHp(s, run, -2, costs, gains);
      gains.push('首领破绽 +22%');
      text = '你掷出几块灵石试探，首领果然分神去护住旧伤，破绽暴露。';
      keepPending = true;
    } else {
      const enemy = node.data.enemy || { name:'秘境之主', factor:1.12 };
      let weaken = clamp(num(run.flags.bossWeaken, 0), 0, 0.7);
      let allyBetrayed = false;
      if(run.ally && !run.ally.betrayed){
        if(optionId === 'allyfight'){
          weaken += 0.2 + clamp(num(run.ally.power, 0), 0, 0.5) * 0.4;
          run.ally.used = true;
          gains.push('盟友助战：' + run.ally.name);
        } else if(unit(seed, key + ':loyal') < 0.25 && num(run.ally.loyalty, 60) < 50){
          allyBetrayed = true;
          const stolen = Math.min(Math.round(num(s.stones, 0)), 20);
          if(stolen > 0){ s.stones = Math.round(num(s.stones, 0) - stolen); costs.push('盟友背叛，灵石 -' + stolen); }
          run.flags.betrayed = true;
          run.ally.betrayed = true;
          text = '「' + run.ally.name + '」在关键时刻抽身反噬，抢走灵石消失在暗处！';
        }
      }
      const fight = combatResolve(s, { name:enemy.name, factor:enemy.factor, key:key, run:run, worldId:run.worldId, weaken:weaken });
      if(fight.win){
        run.coreFound = true;
        run.bossDefeated = true;
        const stones = 30 + danger * 10;
        grantStones(s, stones); gains.push('灵石 +' + stones);
        const rel = addSecretRelic(s, c, run, 'ore');
        gains.push(rel.name);
        const g = grantRandomTreasure(s, '遗物', key + ':boss');
        if(g) gains.push(g);
        e.secret.stats.bossKills = Math.max(0, Math.round(num(e.secret.stats.bossKills, 0) + 1));
        text = (text ? text + ' ' : '') + '首领「' + enemy.name + '」轰然倒下' + (fight.shielded ? '，金刚符替你挡下最后一击' : fight.rerolled ? '，天命余晖改写了战局' : '') + '，核心传承就在眼前！';
      } else {
        applySecretHp(s, run, -(6 + danger * 2), costs, gains);
        addHeart(s, 2, costs);
        run.failed = true;
        failed = true;
        finishRun = true;
        finishLead = '你不敌「' + enemy.name + '」，被震出秘境。';
        text = (text ? text + ' ' : '') + '首领「' + enemy.name + '」一掌将你震出核心石室，这一趟只能到此为止。';
      }
    }
  }
  if(keepPending){
    if(run.pending) run.pending.options = buildNodeOptions(s, run, node);
    pushCap(run.log, { at:now, text:node.title + '：' + text }, 30);
    return { ok:true, awaiting:true, node, options:run.pending ? run.pending.options : [], text, gains, costs, event, run };
  }
  finishNode();
  if(finishRun){
    run.done = true;
  }
  checkAchievements(s);
  return {
    ok:true, text, gains, costs, event, run,
    awaiting:false, coreFound:!!run.coreFound, bossDefeated:!!run.bossDefeated,
    failed, finishRun, finishLead, node
  };
}
function secretExplore(s, choice){
  s = stateNow(s);
  const run = secretRun(s);
  if(!run || !run.map) return fail('尚未进入秘境');
  if(run.failed) return { ok:false, msg:'这一趟已经结束' };
  if(run.coreFound) return { ok:false, msg:'核心传承已现，请接下传承或离开' };
  if(run.pending) return resolveSecretNode(s, run, choice);
  const avail = availableSecretNodes(run);
  if(!avail.length) return { ok:true, text:'前方已无路可走。', gains:[], costs:[], finishRun:true, finishLead:'前路已尽，' };
  const moved = moveSecret(s, avail[0]);
  if(!moved.ok) return moved;
  const res = resolveSecretNode(s, run, choice);
  res.text = moved.text + ' ' + (res.text || '');
  return res;
}
function retreatSecret(s){
  s = stateNow(s);
  if(!window.V9Secret || typeof V9Secret.leave !== 'function') return fail('没有可撤离的秘境');
  return V9Secret.leave(s);
}
function secretRivalAction(s, action){
  s = stateNow(s);
  const e = ensure(s);
  const run = secretRun(s);
  if(!e || !run || !run.rival) return fail('眼前没有要处理的夺宝对手');
  const rival = run.rival;
  const gains = [], costs = [];
  if(action === 'share'){
    const stones = 12 + clamp(Math.round(num(run.danger, 1)), 1, 5) * 4;
    grantStones(s, stones); gains.push('灵石 +' + stones);
    addInsight(s, 1); gains.push('悟性 +1');
    run.rival = null;
    pushCap(run.log, { at:nowMonth(s), text:'与「' + rival.name + '」平分宝物，各退一步。' }, 30);
    return { ok:true, text:'你与「' + rival.name + '」平分了宝物，各得一份灵石与感悟。', gains, costs, run };
  }
  if(action === 'ally'){
    if(run.ally) return fail('你已经有一位临时盟友');
    run.ally = { id:'ally_riv_' + hash(rival.name).toString(36), name:rival.name, power:round4(0.15 + clamp(num(run.danger, 1), 1, 5) * 0.03), loyalty:42, joinedAt:nowMonth(s), betrayed:false, fromRival:true };
    run.rival = null;
    gains.push('临时盟友：' + rival.name);
    pushCap(run.log, { at:nowMonth(s), text:'与夺宝对手「' + rival.name + '」化敌为友。' }, 30);
    return { ok:true, text:'「' + rival.name + '」收起兵刃：『先联手，出了秘境再算账。』你们临时结盟。', gains, costs, run };
  }
  return fail('没有这种处理方式');
}
function betraySecret(s){
  s = stateNow(s);
  const e = ensure(s);
  const run = secretRun(s);
  if(!e || !run || !run.ally || run.ally.betrayed) return fail('身边没有可背叛的盟友');
  const ally = run.ally;
  const gains = [], costs = [];
  const stones = 25 + clamp(Math.round(num(run.danger, 1)), 1, 5) * 6;
  grantStones(s, stones); gains.push('灵石 +' + stones);
  const g = grantRandomTreasure(s, '遗物', (run.seedKey || '') + ':betray');
  if(g) gains.push(g);
  addHeart(s, 3, costs);
  run.flags.betrayed = true;
  run.flags.bossWeaken = clamp(num(run.flags.bossWeaken, 0) + 0.08, 0, 0.7);
  run.ally = null;
  run.rival = null;
  pushCap(run.log, { at:nowMonth(s), text:'背叛了盟友「' + ally.name + '」，夺走其宝。' }, 30);
  checkAchievements(s);
  return { ok:true, text:'你趁「' + ally.name + '」不备夺走其宝，灵石 +' + stones + '，心魔却重了几分。', gains, costs, run };
}
function onSecretFinish(s, run, result, meta){
  s = stateNow(s);
  const e = ensure(s);
  if(!e || !run) return;
  const kind = (meta && meta.kind) || (run.coreFound ? 'clear' : (run.failed ? 'fail' : 'retreat'));
  e.secret.stats.runs = Math.max(0, Math.round(num(e.secret.stats.runs, 0) + 1));
  if(kind === 'inherit' || kind === 'clear') e.secret.stats.clears = Math.max(0, Math.round(num(e.secret.stats.clears, 0) + 1));
  else if(kind === 'retreat') e.secret.stats.retreats = Math.max(0, Math.round(num(e.secret.stats.retreats, 0) + 1));
  else if(kind === 'fail') e.secret.stats.fails = Math.max(0, Math.round(num(e.secret.stats.fails, 0) + 1));
  if(kind === 'inherit') e.secret.stats.inherits = Math.max(0, Math.round(num(e.secret.stats.inherits, 0) + 1));
  e.stats.secretRuns = e.secret.stats.runs;
  e.stats.secretClears = e.secret.stats.clears;
  e.stats.secretRetreats = e.secret.stats.retreats;
  e.stats.secretFails = e.secret.stats.fails;
  const foundNames = arr(run.found).map(x => x && x.name).filter(Boolean);
  const abNames = arr(run.abilities).map(x => x && x.name).filter(Boolean);
  const row = {
    at:nowMonth(s), id:run.id || '', realmId:run.realmId || '', realmName:run.realmName || '秘境',
    kind, depth:Math.max(0, Math.round(num(run.depth, 0))), maxDepth:Math.max(1, Math.round(num(run.maxDepth, 4))),
    found:foundNames.slice(0, 12), abilities:abNames.slice(0, 8), points:Math.round(num(result && result.points, 0))
  };
  pushCap(e.secret.history, row, CAP.secretHistory, true);
  pushLog(s, e, (kind === 'retreat' ? '从' : kind === 'fail' ? '败退' : '走完') + '「' + row.realmName + '」' + (foundNames.length ? '，所得：' + foundNames.slice(0, 4).join('、') : '') + '。', '秘境');
  worldsRestoreAnchor(s, 'secret-return');
  checkAchievements(s);
}
function seizeBonus(s){
  const b = bonuses(s);
  const run = secretRun(s);
  let v = clamp(b.combat * 0.12, 0, 0.12);
  if(run) v += clamp(abilitySum(run, 'combat') * 0.15, 0, 0.1);
  return v;
}

/* ==================== 奇藏收集、鉴定、藏宝图、套装、钥匙 ==================== */
function acquireTreasure(s, itemId, opts){
  opts = opts || {};
  s = stateNow(s);
  const e = ensure(s);
  const item = itemDef(itemId);
  if(!e || !item) return fail('没有这件奇藏');
  const col = e.collection;
  const now = nowMonth(s);
  let row = col.items[itemId];
  const isNew = !row;
  const auto = item.category === '神秘钥匙' || item.category === '藏宝图' || opts.identified === true;
  if(!row){
    row = col.items[itemId] = { id:itemId, count:1, identified:auto, learned:false, at:now, attempts:0 };
    if(col.order.indexOf(itemId) < 0) col.order.push(itemId);
    col.order = col.order.slice(-CAP.treasuresOrder);
    e.stats.treasuresFound = Math.max(0, Math.round(num(e.stats.treasuresFound, 0) + 1));
    pushLog(s, e, '获得' + item.category + '「' + item.name + '」' + (auto ? '' : '（待鉴定）') + '。', '奇藏');
  } else {
    row.count = clamp(row.count + 1, 1, 99);
    if(opts.identified === true) row.identified = true;
  }
  if(auto) row.identified = true;
  const activeSets = setProgress(s).filter(x => x.active).map(x => x.id);
  checkAchievements(s);
  return {
    ok:true, item, row, isNew, activeSets,
    text:(isNew ? '获得' : '再得') + item.category + '「' + item.name + '」' + (row.identified ? '' : '（待鉴定）') + '。'
  };
}
function acquireFragment(s, mapId, idx){
  s = stateNow(s);
  const e = ensure(s);
  const def = mapDef(mapId);
  if(!e || !def) return fail('没有这张藏宝图');
  idx = clamp(Math.round(num(idx, 0)), 0, 3);
  if(!Array.isArray(e.collection.fragments[mapId])) e.collection.fragments[mapId] = [];
  const list = e.collection.fragments[mapId];
  if(list.indexOf(idx) >= 0) return fail('已经有这片残图了');
  list.push(idx);
  list.sort();
  const count = list.length;
  const frag = def.fragments[idx] || { name:def.name + '残片' };
  pushLog(s, e, '获得藏宝图残片「' + frag.name + '」（' + count + '/4）。', '藏宝图');
  checkAchievements(s);
  return { ok:true, mapId, idx, count, complete:count >= 4, text:'获得「' + frag.name + '」（' + count + '/4）' };
}
function assembleMap(s, mapId){
  s = stateNow(s);
  const e = ensure(s);
  const def = mapDef(mapId);
  if(!e || !def) return fail('没有这张藏宝图');
  const list = arr(e.collection.fragments[mapId]);
  if(list.length < 4) return fail('残图不全，还差 ' + (4 - list.length) + ' 片');
  if(e.collection.maps[mapId] && e.collection.maps[mapId].assembled) return fail('这张藏宝图已经拼合过了');
  e.collection.maps[mapId] = { assembled:true, solved:false, excavated:false, answer:-1 };
  acquireTreasure(s, mapId, { identified:true, source:'拼合藏宝图' });
  pushLog(s, e, '四片残图拼合为「' + def.name + '」，可以开始遗迹解密。', '藏宝图');
  checkAchievements(s);
  return { ok:true, text:'四片残图拼合成「' + def.name + '」，图上浮现一道遗迹谜题。', map:def };
}
function solveMap(s, mapId, answerIdx){
  s = stateNow(s);
  const e = ensure(s);
  const def = mapDef(mapId);
  if(!e || !def) return fail('没有这张藏宝图');
  const row = e.collection.maps[mapId];
  if(!row || !row.assembled) return fail('需先拼合藏宝图');
  if(row.solved) return fail('这张藏宝图已经解开了');
  const ans = Math.round(num(answerIdx, -1));
  if(ans !== def.puzzle.answer) return fail('遗迹解密失败：答案不对，可再想想图中线索');
  row.solved = true;
  row.answer = ans;
  e.stats.mapsSolved = Math.max(0, Math.round(num(e.stats.mapsSolved, 0) + 1));
  const disc = discoverLocation(s, def.worldId, def.hiddenLoc, '藏宝图解谜');
  addInsight(s, 1);
  const loc = locDef(def.worldId, def.hiddenLoc);
  const locName = loc ? loc.name : def.hiddenLoc;
  pushLog(s, e, '解开「' + def.name + '」的遗迹谜题，藏宝地「' + locName + '」已显现。', '藏宝图', def.worldId);
  checkAchievements(s);
  return {
    ok:true, map:def, location:loc,
    text:'遗迹解密成功！藏宝地「' + locName + '」已在' + worldName(def.worldId) + '地图显现，可前往发掘。',
    gains:['悟性 +1', disc && disc.already ? '藏宝地已探明' : '探明：' + locName]
  };
}
function excavateMap(s, mapId){
  s = stateNow(s);
  const e = ensure(s);
  const def = mapDef(mapId);
  if(!e || !def) return fail('没有这张藏宝图');
  const row = e.collection.maps[mapId];
  if(!row || !row.solved) return fail('需先解开藏宝图谜题');
  if(row.excavated) return fail('这处隐藏宝藏已经挖过了');
  row.excavated = true;
  const ws = worldState(e, def.worldId);
  if(!ws.discovered[def.hiddenLoc]) discoverLocInternal(s, e, ws, def.worldId, def.hiddenLoc, '藏宝图', { scouted:true });
  const gains = [];
  const stones = Math.max(0, Math.round(num(def.treasureStones, 40)));
  grantStones(s, stones); gains.push('灵石 +' + stones);
  const item = itemDef(def.treasureItem);
  if(item){
    acquireTreasure(s, def.treasureItem, { identified:true, source:'藏宝图' });
    gains.push(item.category + '「' + item.name + '」');
  }
  addInsight(s, 1); gains.push('悟性 +1');
  const loc = locDef(def.worldId, def.hiddenLoc);
  ws.locMods[def.hiddenLoc] = Object.assign({}, ws.locMods[def.hiddenLoc] || {}, { mapTreasure:def.id, foundAt:nowMonth(s) });
  pushLog(s, e, '按「' + def.name + '」在「' + (loc ? loc.name : def.hiddenLoc) + '」掘出隐藏宝藏：' + gains.join('、') + '。', '藏宝图', def.worldId);
  checkAchievements(s);
  return { ok:true, text:'你按图索骥，在「' + (loc ? loc.name : def.hiddenLoc) + '」掘出隐藏宝藏：' + gains.join('、') + '。', gains, costs:[] };
}
function identifyTreasure(s, itemId, method, opts){
  opts = opts || {};
  s = stateNow(s);
  const e = ensure(s);
  const item = itemDef(itemId);
  const row = e && e.collection.items[itemId];
  if(!e || !item || !row) return fail('没有这件奇藏');
  if(row.identified) return fail('这件奇藏已经鉴定过了');
  if(item.category === '神秘钥匙' || item.category === '藏宝图'){
    row.identified = true;
    return { ok:true, success:true, text:'「' + item.name + '」无需鉴定，已可直接使用。', gains:[], costs:[] };
  }
  const master = method === 'master';
  const cost = opts.free ? 0 : (master ? 40 : 10);
  if(cost > 0 && num(s.stones, 0) < cost) return fail('灵石不足，鉴定需要 ' + cost + ' 灵石');
  if(cost > 0) s.stones = Math.round(num(s.stones, 0) - cost);
  const b = bonuses(s);
  let success = master || opts.free === true;
  if(!success){
    row.attempts = Math.max(0, Math.round(num(row.attempts, 0))) + 1;
    const chance = clamp(0.55 + clamp(b.find, 0, 1) * 0.3 + clamp(b.cult, 0, 1) * 0.15 - (num(item.rarity, 1) - 1) * 0.04, 0.2, 0.95);
    success = unit(seedOf(s), 'identify:' + itemId + ':' + row.at + ':' + row.attempts) < chance;
  }
  if(!success){
    pushLog(s, e, '鉴定「' + item.name + '」失败，灵石已耗。', '鉴定');
    checkAchievements(s);
    return { ok:true, success:false, text:'鉴定失败，灵石 -' + cost + '。可再花灵石重试，或请大师鉴定。', gains:[], costs:cost ? ['灵石 -' + cost] : [] };
  }
  row.identified = true;
  const gains = [];
  if(item.category !== '古代传承') grantEffectOnce(s, item.effect, gains, 'identify');
  pushLog(s, e, '鉴定出' + item.category + '「' + item.name + '」' + (gains.length ? '：' + gains.join('、') : (item.category === '古代传承' ? '，可参悟传承' : '，宝物加成生效')) + '。', '鉴定');
  checkAchievements(s);
  return {
    ok:true, success:true,
    text:'鉴定成功：' + item.category + '「' + item.name + '」' + (gains.length ? '（' + gains.join('、') + '）' : (item.category === '古代传承' ? '，可参悟传承' : '，宝物加成已生效')) + '。',
    gains, costs:cost ? ['灵石 -' + cost] : []
  };
}
function learnInheritance(s, itemId){
  s = stateNow(s);
  const e = ensure(s);
  const item = itemDef(itemId);
  const row = e && e.collection.items[itemId];
  if(!e || !item || item.category !== '古代传承') return fail('这不是古代传承');
  if(!row) return fail('尚未拥有此传承');
  if(!row.identified) return fail('需先鉴定此传承');
  if(row.learned) return fail('已经参悟过此传承');
  row.learned = true;
  const gains = [];
  grantEffectOnce(s, item.effect, gains, 'inherit');
  if(!gains.length) gains.push('传承加成已生效');
  pushLog(s, e, '参悟「' + item.name + '」：' + gains.join('、') + '。', '传承');
  checkAchievements(s);
  return { ok:true, text:'参悟「' + item.name + '」：' + gains.join('、') + '。', gains, costs:[] };
}
function sellTreasure(s, itemId){
  s = stateNow(s);
  const e = ensure(s);
  const item = itemDef(itemId);
  const row = e && e.collection.items[itemId];
  if(!e || !item || !row) return fail('没有这件奇藏');
  if(!row.identified) return fail('未鉴定的奇藏卖不上价，先鉴定');
  if(item.category !== '奇物' && item.category !== '遗物') return fail('这件奇藏不可出售');
  const b = bonuses(s);
  const price = Math.max(10, Math.round((num(item.rarity, 1) * 35 + 20) * (1 + clamp(b.economy, 0, 1))));
  if(row.count > 1) row.count--;
  else {
    delete e.collection.items[itemId];
    e.collection.order = e.collection.order.filter(x => x !== itemId);
  }
  grantStones(s, price);
  pushLog(s, e, '出售「' + item.name + '」得灵石 ' + price + '。', '交易');
  checkAchievements(s);
  return { ok:true, text:'出售「' + item.name + '」得灵石 ' + price + '。', gains:['灵石 +' + price], costs:[item.name + ' -1'] };
}
function claimSetReward(s, setId){
  s = stateNow(s);
  const e = ensure(s);
  const def = setDef(setId);
  if(!e || !def) return fail('没有这套套装');
  const row = setProgress(s).find(x => x.id === setId);
  if(!row || !row.active) return fail('套装尚未集齐并全部鉴定');
  if(row.claimed) return fail('套装奖励已领取');
  e.collection.setsClaimed[setId] = nowMonth(s);
  const gains = [];
  const rw = def.reward || {};
  if(num(rw.stones, 0)){ grantStones(s, rw.stones); gains.push('灵石 +' + rw.stones); }
  if(num(rw.insight, 0)){ addInsight(s, rw.insight); gains.push('悟性 +' + rw.insight); }
  pushLog(s, e, '领取套装「' + def.name + '」共鸣奖励：' + gains.join('、') + '。', '套装');
  checkAchievements(s);
  return { ok:true, text:'套装「' + def.name + '」共鸣奖励：' + gains.join('、') + '。', gains, costs:[] };
}
function useKey(s, keyId){
  s = stateNow(s);
  const e = ensure(s);
  const def = keyDef(keyId);
  if(!e || !def) return fail('没有这种钥匙');
  if(!hasKey(s, keyId)) return fail('尚未拥有这把钥匙');
  const opens = def.opens || {};
  if(opens.type === 'dungeon'){
    const active = e.dungeons.active;
    if(active && active.dungeonId === opens.id){
      consumeKey(s, keyId);
      active.flags[keyId] = 1;
      active.keys[keyId] = nowMonth(s);
      pushLog(s, e, '在副本中使用「' + def.name + '」，解锁隐藏路线。', '钥匙');
      checkAchievements(s);
      return { ok:true, text:'「' + def.name + '」已嵌入机关，可在首领前开启隐藏路线。', gains:['隐藏路线已解锁'], costs:[def.name + ' -1'] };
    }
    const dg = dungeonDef(opens.id);
    return fail('需先进入「' + (dg ? dg.name : '对应副本') + '」并在首领前使用此钥');
  }
  if(opens.type === 'loc'){
    const loc = locDef(opens.worldId, opens.locId);
    if(!loc) return fail('钥匙对应的地点不存在');
    consumeKey(s, keyId);
    const ws = worldState(e, opens.worldId);
    if(!ws.discovered[loc.id]) discoverLocInternal(s, e, ws, opens.worldId, loc.id, '钥匙开启', { scouted:true });
    const row = ws.discovered[loc.id];
    row.opened = true;
    const gains = [];
    grantStones(s, 40); gains.push('灵石 +40');
    addInsight(s, 1); gains.push('悟性 +1');
    const g = grantRandomTreasure(s, '遗物', 'key:' + keyId + ':' + nowMonth(s));
    if(g) gains.push(g);
    pushLog(s, e, '用「' + def.name + '」开启「' + loc.name + '」暗门：' + gains.join('、') + '。', '钥匙', opens.worldId);
    checkAchievements(s);
    return { ok:true, text:'你用「' + def.name + '」开启了「' + loc.name + '」的暗门：' + gains.join('、') + '。', gains, costs:[def.name + ' -1'] };
  }
  return fail('这把钥匙暂时用不上');
}

/* ==================== 大型特色副本 ==================== */
function hiddenReady(s, active, def){
  if(!active || !def || !def.hiddenClear) return false;
  const hc = def.hiddenClear;
  if(hc.type === 'allCorrect') return num(active.correct, 0) >= def.stages.length;
  if(hc.type === 'flag') return !!active.flags[hc.flag];
  if(hc.type === 'key') return hasKey(s, hc.keyId) || !!active.flags[hc.keyId];
  if(hc.type === 'noDamage') return num(active.damageTaken, 0) === 0;
  return false;
}
function enterDungeon(s, dungeonId){
  s = stateNow(s);
  const e = ensure(s);
  const def = dungeonDef(dungeonId);
  if(!e || !def) return fail('没有这座副本');
  if(e.dungeons.active) return fail('你还在副本中，先通关或撤离');
  const ws = worldState(e, def.worldId);
  if(!ws.discovered[def.locId]){
    const loc = locDef(def.worldId, def.locId);
    return fail('尚未在诸天地图探明副本入口「' + (loc ? loc.name : def.locId) + '」');
  }
  const cost = 10;
  if(num(s.stones, 0) < cost) return fail('进入副本需要 ' + cost + ' 灵石');
  const anchor = worldsSetAnchor(s);
  s.stones = Math.round(num(s.stones, 0) - cost);
  const now = nowMonth(s);
  e.dungeons.active = {
    dungeonId:def.id, stage:0, flags:{ returnAnchor:anchor ? { worldId:anchor.worldId, locId:anchor.locId } : null }, keys:{}, mechanicLog:{}, correct:0, damageTaken:0,
    log:[], startedAt:now, hpStart:Math.round(num(s.hp, 100))
  };
  advanceMonths(s, 1, '进入副本');
  pushLog(s, e, '踏入大型副本「' + def.name + '」。', '副本', def.worldId);
  return { ok:true, text:'你踏入「' + def.name + '」——' + def.subtitle + '。', dungeon:def, active:e.dungeons.active, costs:['灵石 -' + cost, '耗时 1 月'] };
}
function dungeonChoose(s, choiceId){
  s = stateNow(s);
  const e = ensure(s);
  const active = e && e.dungeons.active;
  if(!e || !active) return fail('当前没有进行中的副本');
  const def = dungeonDef(active.dungeonId);
  if(!def) return fail('副本不存在');
  if(active.stage >= def.stages.length) return fail('机关已经走完，首领就在前方');
  const stage = def.stages[active.stage];
  let choice = null;
  if(typeof choiceId === 'string') choice = stage.choices.find(c => c.id === choiceId) || null;
  else choice = stage.choices[clamp(Math.round(num(choiceId, 0)), 0, stage.choices.length - 1)] || null;
  if(!choice) return fail('没有这个选择');
  const eff = choice.effects || {};
  const b = bonuses(s);
  if(num(eff.requiresStones, 0) > 0 && num(s.stones, 0) < eff.requiresStones) return fail('灵石不足，需要 ' + eff.requiresStones + ' 灵石');
  if(num(eff.requiresHp, 0) > 0 && num(s.hp, 100) < eff.requiresHp) return fail('气血不足，需要至少 ' + eff.requiresHp + ' 气血');
  if(eff.requiresKey && !(hasKey(s, eff.requiresKey) || active.flags[eff.requiresKey])) return fail('需要对应钥匙才能选择这条路');
  const gains = [], costs = [];
  if(num(eff.requiresStones, 0) > 0){
    s.stones = Math.round(num(s.stones, 0) - eff.requiresStones);
    costs.push('灵石 -' + eff.requiresStones);
  }
  if(num(eff.stones, 0) > 0){ grantStones(s, eff.stones); gains.push('灵石 +' + eff.stones); }
  else if(num(eff.stones, 0) < 0){ const n = Math.min(Math.round(num(s.stones, 0)), -eff.stones); s.stones = Math.round(num(s.stones, 0) - n); costs.push('灵石 -' + n); }
  if(num(eff.insight, 0) > 0){ addInsight(s, eff.insight); gains.push('悟性 +' + eff.insight); }
  if(num(eff.heart, 0) !== 0) addHeart(s, eff.heart, eff.heart > 0 ? costs : gains);
  if(num(eff.hp, 0) < 0){
    let dmg = Math.max(1, Math.round(-eff.hp * (1 - clamp(b.dangerReduce, 0, 0.7))));
    const before = num(s.hp, 100);
    s.hp = Math.max(1, Math.round(before - dmg));
    const lost = Math.max(0, Math.round(before - s.hp));
    active.damageTaken = Math.max(0, Math.round(num(active.damageTaken, 0) + lost));
    if(lost > 0) costs.push('气血 -' + lost);
  } else if(num(eff.hp, 0) > 0 || num(eff.heal, 0) > 0){
    let st = null;
    try { if(typeof stats === 'function') st = stats(s); } catch(_){}
    const maxHp = Math.max(1, Math.round(num(st && st.maxHp, 100)));
    const healAmt = Math.max(1, Math.round((num(eff.heal, 0) || Math.round(maxHp * 0.15)) * (1 + clamp(b.heal, 0, 1))));
    const before = num(s.hp, maxHp);
    s.hp = Math.min(maxHp, Math.round(before + healAmt));
    const got = Math.max(0, Math.round(s.hp - before));
    if(got > 0) gains.push('气血 +' + got);
  }
  if(eff.flag) active.flags[eff.flag] = 1;
  if(eff.treasure){
    const item = itemDef(eff.treasure);
    if(item){ acquireTreasure(s, eff.treasure, { identified:true, source:'副本' }); gains.push(item.category + '「' + item.name + '」'); }
  }
  if(eff.key){
    const item = itemDef(eff.key);
    if(item){ acquireTreasure(s, eff.key, { identified:true, source:'副本' }); gains.push('钥匙「' + item.name + '」'); }
  }
  if(eff.material) grantArmoryMaterial(s, eff.material, 1, gains);
  if(eff.herb) grantWorldHerb(s, def.worldId, 1, gains);
  if(choice.correct) active.correct = Math.max(0, Math.round(num(active.correct, 0) + 1));
  active.mechanicLog[stage.id] = { mechanic:stage.mechanic, correct:!!choice.correct, at:nowMonth(s) };
  active.stage = Math.max(0, Math.round(num(active.stage, 0))) + 1;
  pushCap(active.log, { at:nowMonth(s), stage:stage.name, choice:choice.id, text:choice.result }, 20);
  pushLog(s, e, '副本「' + def.name + '」·' + stage.name + '：' + choice.result, '副本', def.worldId);
  checkAchievements(s);
  const atBoss = active.stage >= def.stages.length;
  return {
    ok:true, text:choice.result + (atBoss ? ' 机关已尽，首领就在前方。' : ''),
    gains, costs, atBoss, hiddenReady:atBoss && hiddenReady(s, active, def),
    stageIndex:active.stage, active
  };
}
function grantDungeonRewards(s, def, active, hidden){
  const e = ensure(s);
  const col = e.dungeons.cleared;
  const prev = col[def.id] || null;
  const first = !prev || num(prev.count, 0) === 0;
  const firstHidden = hidden && !(prev && prev.hidden === true);
  const gains = [];
  if(first){
    const rw = def.rewards || {};
    if(num(rw.stones, 0)){ grantStones(s, rw.stones); gains.push('灵石 +' + rw.stones); }
    if(num(rw.insight, 0)){ addInsight(s, rw.insight); gains.push('悟性 +' + rw.insight); }
    arr(rw.treasures).forEach(id => {
      const item = itemDef(id);
      if(item){ acquireTreasure(s, id, { identified:true, source:'副本' }); gains.push(item.category + '「' + item.name + '」'); }
    });
    arr(rw.materials).forEach(mat => { grantArmoryMaterial(s, mat, 1, gains); });
    arr(rw.herbs).forEach(() => { grantWorldHerb(s, def.worldId, 1, gains); });
  } else {
    const rw = def.repeatReward || { stones:30, insight:1 };
    if(num(rw.stones, 0)){ grantStones(s, rw.stones); gains.push('重温灵石 +' + rw.stones); }
    if(num(rw.insight, 0)){ addInsight(s, rw.insight); gains.push('悟性 +' + rw.insight); }
  }
  if(hidden){
    if(firstHidden){
      const hc = def.hiddenClear || {};
      const item = itemDef(hc.rewardTreasure);
      if(item){ acquireTreasure(s, hc.rewardTreasure, { identified:true, source:'隐藏通关' }); gains.push('隐藏奖励：' + item.category + '「' + item.name + '」'); }
      grantStones(s, 40); gains.push('灵石 +40');
      addInsight(s, 2); gains.push('悟性 +2');
      e.stats.dungeonsHidden = Math.max(0, Math.round(num(e.stats.dungeonsHidden, 0) + 1));
      if(num(s.realm, 0) <= 2) e.flags.lowRealmWisdom = true;
    } else {
      grantStones(s, 20); gains.push('重温灵石 +20');
    }
  }
  col[def.id] = {
    count:(prev ? Math.max(0, Math.round(num(prev.count, 0))) : 0) + 1,
    hidden:!!(prev && prev.hidden) || hidden,
    at:nowMonth(s),
    best:(prev && num(prev.best, 0)) || 0
  };
  e.stats.dungeonsCleared = Math.max(0, Math.round(num(e.stats.dungeonsCleared, 0) + 1));
  if(num(s.realm, 0) <= 2 && hidden) e.flags.lowRealmWisdom = true;
  return { gains, first, firstHidden };
}
function finishDungeon(s, def, active, win, hidden, lead){
  const e = ensure(s);
  const now = nowMonth(s);
  const costs = [];
  let gains = [];
  if(win){
    const rw = grantDungeonRewards(s, def, active, hidden);
    gains = rw.gains;
    pushCap(e.dungeons.history, {
      at:now, dungeonId:def.id, name:def.name, win:true, hidden:!!hidden, first:rw.first,
      gains:gains.slice(0, 10), costs:costs, text:(lead || '') + (hidden ? '以隐藏方式通关「' + def.name + '」。' : '通关「' + def.name + '」。')
    }, CAP.dungeonHistory, true);
    pushLog(s, e, (lead ? lead + ' ' : '') + (hidden ? '以隐藏方式通关' : '通关') + '副本「' + def.name + '」：' + gains.slice(0, 4).join('、') + '。', '副本', def.worldId);
  } else {
    costs.push('气血受损', '心魔滋生');
    pushCap(e.dungeons.history, {
      at:now, dungeonId:def.id, name:def.name, win:false, hidden:false, first:false,
      gains:[], costs:costs, text:(lead || '') + '在「' + def.name + '」中败退。'
    }, CAP.dungeonHistory, true);
    pushLog(s, e, (lead ? lead + ' ' : '') + '在副本「' + def.name + '」中败退。', '副本', def.worldId);
  }
  e.dungeons.active = null;
  worldsRestoreAnchor(s, 'dungeon-return');
  checkAchievements(s);
  return { ok:true, win:!!win, hidden:!!hidden, text:(lead ? lead + ' ' : '') + (win ? (hidden ? '隐藏通关' : '通关') + '「' + def.name + '」：' + gains.join('、') + '。' : '你在「' + def.name + '」中败退。'), gains, costs, dungeon:def };
}
function dungeonBoss(s, mode){
  s = stateNow(s);
  const e = ensure(s);
  const active = e && e.dungeons.active;
  if(!e || !active) return fail('当前没有进行中的副本');
  const def = dungeonDef(active.dungeonId);
  if(!def) return fail('副本不存在');
  if(active.stage < def.stages.length) return fail('尚未走完副本机关，不能直面首领');
  if(mode === 'hidden'){
    if(!hiddenReady(s, active, def)) return fail('尚未满足隐藏通关条件：' + def.hiddenClear.desc);
    const hc = def.hiddenClear;
    if(hc.type === 'key'){
      if(hasKey(s, hc.keyId)) consumeKey(s, hc.keyId);
      else delete active.flags[hc.keyId];
    }
    return finishDungeon(s, def, active, true, true, '你以隐藏方式解开「' + def.name + '」：' + def.hiddenClear.desc);
  }
  const weaken = clamp(num(active.correct, 0) * 0.035, 0, 0.14);
  const factor = round4(0.95 + def.danger * 0.025);
  const fight = combatResolve(s, {
    name:def.boss.name, factor:factor, weaken:weaken,
    key:'dungeon:' + def.id + ':' + active.startedAt + ':' + active.stage,
    scope:'dungeon_' + def.id, worldId:def.worldId,
    referenceRealm:def.realm, referenceLayer:4
  });
  if(fight.win){
    return finishDungeon(s, def, active, true, false, '你击败首领「' + def.boss.name + '」' + (fight.shielded ? '，金刚符挡下致命一击' : fight.rerolled ? '，天命余晖重掷战局' : '') + '，');
  }
  s.hp = Math.max(1, Math.round(num(s.hp, 100) - 2));
  addHeart(s, 1, null);
  return finishDungeon(s, def, active, false, false, '首领「' + def.boss.name + '」一掌将你拍出副本，');
}
function dungeonRetreat(s){
  s = stateNow(s);
  const e = ensure(s);
  const active = e && e.dungeons.active;
  if(!e || !active) return fail('当前没有进行中的副本');
  const def = dungeonDef(active.dungeonId);
  const name = def ? def.name : '副本';
  pushCap(e.dungeons.history, { at:nowMonth(s), dungeonId:active.dungeonId, name:name, win:false, retreat:true, hidden:false, first:false, gains:[], costs:[], text:'从「' + name + '」中途撤离。' }, CAP.dungeonHistory, true);
  e.dungeons.active = null;
  pushLog(s, e, '从副本「' + name + '」中途撤离，已得物品保留。', '副本', def ? def.worldId : '');
  worldsRestoreAnchor(s, 'dungeon-return');
  checkAchievements(s);
  return { ok:true, text:'你从「' + name + '」中途撤离，已得物品保留。', gains:[], costs:[] };
}

/* ==================== 动态世界事件 ==================== */
function spawnEvent(s, forceType){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return null;
  const evs = e.events;
  if(evs.active.length >= CAP.eventsActive) return null;
  const seed = seedOf(s);
  const now = nowMonth(s);
  let defs = EVENT_DEFS;
  if(forceType){
    const found = EVENT_DEFS.find(d => d.type === forceType || d.name === forceType);
    if(found) defs = [found];
  }
  const seq = Math.max(0, Math.round(num(e.seq, 0))) + 1;
  const def = defs[hash(seed + '|v10evtype|' + now + ':' + seq) % defs.length];
  const ids = worldIds();
  let wid = ids[hash(seed + '|v10evworld|' + now + ':' + seq) % ids.length];
  const taken = {};
  evs.active.forEach(x => { taken[x.worldId] = 1; });
  if(taken[wid] && ids.length > 1){
    const start = ids.indexOf(wid);
    for(let i = 1; i < ids.length; i++){
      const cand = ids[(start + i) % ids.length];
      if(!taken[cand]){ wid = cand; break; }
    }
  }
  const wdef = worldDef(wid);
  if(!wdef) return null;
  const pool = wdef.locations.filter(l => def.locTypes.indexOf(l.type) >= 0 && !evs.active.some(x => x.worldId === wid && x.locId === l.id));
  const loc = pool.length ? pool[hash(seed + '|v10evloc|' + now + ':' + seq) % pool.length] : wdef.locations[hash(seed + '|v10evloc2|' + now + ':' + seq) % wdef.locations.length];
  if(!loc) return null;
  e.seq = seq;
  const ev = {
    id:'ev_' + seq + '_' + now, type:def.type, name:def.name, icon:def.icon, desc:def.desc,
    worldId:wid, worldName:wdef.name, locId:loc.id, locName:loc.name,
    startedAt:now, endsAt:now + def.duration, progress:0, target:3,
    acted:{}, flags:{}, joined:false, observed:false, resolved:false, outcome:'', log:[],
    rewardCat:def.rewardCat, spawnedRealmId:''
  };
  evs.active.push(ev);
  pushCap(ev.log, { at:now, text:def.name + '在' + wdef.name + '「' + loc.name + '」爆发！' }, 10);
  pushLog(s, e, '世界事件「' + def.name + '」在' + wdef.name + '「' + loc.name + '」爆发。', '事件', wid);
  checkAchievements(s);
  return ev;
}
function spawnEventSecretRealm(s, ev){
  try {
    if(!window.V9Secret || typeof V9Secret.ensure !== 'function') return null;
    const c = V9Secret.ensure(s);
    if(!c) return null;
    if(ev.spawnedRealmId && Array.isArray(c.open)){
      const exists = c.open.find(r => r && r.id === ev.spawnedRealmId);
      if(exists) return exists;
    }
    const now = nowMonth(s);
    const wdef = worldDef(ev.worldId);
    const seed = seedOf(s);
    const types = ['上古洞府','仙人遗迹','魔窟','灵脉','剑冢'];
    const rules = ['限时','限境','禁飞'];
    const type = types[hash(seed + '|evrealmtype|' + ev.id) % types.length];
    const suffix = ['青冥','玄天','太虚','赤霄','幽泉'][hash(seed + '|evrealmname|' + ev.id) % 5];
    const row = {
      id:'evsec_' + ev.id,
      worldId:ev.worldId, worldName:ev.worldName || (wdef ? wdef.name : '本界'),
      name:'降世秘境·' + suffix, type:type,
      rule:rules[hash(seed + '|evrealmrule|' + ev.id) % rules.length],
      openAt:now, closeAt:now + 4,
      danger:clamp((wdef ? wdef.danger : 1) + 1, 1, 5),
      maxDepth:4 + (hash(seed + '|evrealmdepth|' + ev.id) % 3),
      taken:false
    };
    c.open.push(row);
    if(c.open.length > 4) c.open.splice(0, c.open.length - 4);
    pushLog(s, ensure(s), '秘境降临：新秘境「' + row.name + '」在' + row.worldName + '开启，剩 4 月。', '事件', ev.worldId);
    return row;
  } catch(_){ return null; }
}
function finishEvent(s, ev, outcome){
  s = stateNow(s);
  const e = ensure(s);
  if(!e || !ev || ev.resolved) return null;
  ev.resolved = true;
  const idx = e.events.active.findIndex(x => x.id === ev.id);
  if(idx >= 0) e.events.active.splice(idx, 1);
  const now = nowMonth(s);
  const wdef = worldDef(ev.worldId);
  const ws = worldState(e, ev.worldId);
  const changes = [];
  const addChange = (text, locId) => {
    changes.push(text);
    const row = { at:now, eventId:ev.id, type:ev.type, outcome:outcome, locId:locId || ev.locId, text:text };
    pushCap(ws.changes, row, CAP.worldChanges, true);
  };
  if(!ws.discovered[ev.locId]) discoverLocInternal(s, e, ws, ev.worldId, ev.locId, '事件余波', { scouted:true });
  const locRow = ws.discovered[ev.locId];
  const mod = { id:ev.id, type:ev.type, outcome:outcome, startedAt:ev.startedAt, endedAt:now, expiresAt:now + 6, expired:false };
  if(ev.type === '兽潮'){
    if(outcome === 'stopped'){
      mod.resourceBonus = 0.15;
      addChange('兽潮被挡回荒野，' + ev.locName + '资源渐复，荒野产出提升。');
    } else {
      locRow.ruined = true;
      locRow.dangerDelta = Math.max(0, Math.round(num(locRow.dangerDelta, 0))) + 1;
      mod.resourceBonus = -0.1;
      addChange('兽潮过境，' + ev.locName + '受损，危险上升，荒野留下凶兽精血。');
    }
    ws.locMods[ev.locId] = Object.assign({}, ws.locMods[ev.locId] || {}, { lastEvent:ev.type, outcome:outcome, dangerDelta:locRow.dangerDelta || 0 });
  } else if(ev.type === '灵气复苏'){
    mod.resourceBonus = 0.25;
    const hiddenLoc = (wdef ? wdef.locations.find(l => !ws.discovered[l.id] && (l.type === '灵脉' || l.type === '隐藏洞府')) : null) ||
      (wdef ? wdef.locations.find(l => l.id !== ev.locId && !ws.discovered[l.id]) : null);
    if(hiddenLoc){
      discoverLocInternal(s, e, ws, ev.worldId, hiddenLoc.id, '灵气复苏', { scouted:true });
      addChange('灵气复苏冲开地脉，显露出隐藏地点「' + hiddenLoc.name + '」。', hiddenLoc.id);
      mod.revealedLoc = hiddenLoc.id;
    } else addChange('灵气复苏后' + ev.locName + '灵脉更盛，资源产出提升。');
    ws.locMods[ev.locId] = Object.assign({}, ws.locMods[ev.locId] || {}, { spiritRich:true, resourceBonus:0.2 });
  } else if(ev.type === '秘境降临'){
    const spawned = spawnEventSecretRealm(s, ev);
    mod.spawnedRealmId = spawned ? spawned.id : '';
    ev.spawnedRealmId = mod.spawnedRealmId;
    addChange(spawned ? '秘境降临后留下「' + spawned.name + '」，已列入诸天秘境榜。' : '秘境降临的裂缝留在' + ev.locName + '，灵气异动。');
    ws.locMods[ev.locId] = Object.assign({}, ws.locMods[ev.locId] || {}, { realmGate:true, spawnedRealmId:mod.spawnedRealmId });
  } else if(ev.type === '仙人遗骸出世'){
    const loc = (wdef ? wdef.locations.find(l => l.type === '隐藏洞府') : null) || locDef(ev.worldId, ev.locId);
    if(loc && !ws.discovered[loc.id]) discoverLocInternal(s, e, ws, ev.worldId, loc.id, '仙人遗骸', { scouted:true });
    const legacyId = pickTreasureId(s, 'legacy', 'ev:' + ev.id + ':' + ev.type);
    ws.legacySite = { locId:loc ? loc.id : ev.locId, treasureId:legacyId, available:true, at:now, eventId:ev.id };
    mod.legacyLoc = ws.legacySite.locId;
    mod.legacyTreasure = legacyId;
    addChange('仙人遗骸留下传承气息，' + ((locDef(ev.worldId, ws.legacySite.locId) || {}).name || ev.locName) + '出现可领取的古仙遗藏。', ws.legacySite.locId);
    ws.locMods[ws.legacySite.locId] = Object.assign({}, ws.locMods[ws.legacySite.locId] || {}, { legacySite:true, treasureId:legacyId });
  } else if(ev.type === '界域崩坏'){
    if(outcome === 'stopped'){
      mod.saved = true;
      locRow.dangerDelta = Math.min(0, Math.round(num(locRow.dangerDelta, 0))) - 1;
      addChange('界域崩坏被稳住，' + ev.locName + '保留下来，危险略降。');
    } else {
      locRow.ruined = true;
      locRow.dangerDelta = Math.max(0, Math.round(num(locRow.dangerDelta, 0))) + 2;
      mod.collapseScar = true;
      mod.dangerDelta = 1;
      addChange('界域崩坏吞没' + ev.locName + '一角，该地危险永久上升，界域留下裂痕。');
    }
    ws.locMods[ev.locId] = Object.assign({}, ws.locMods[ev.locId] || {}, { lastEvent:ev.type, outcome:outcome, dangerDelta:locRow.dangerDelta || 0, collapsed:outcome !== 'stopped' });
  } else if(ev.type === '天地异象'){
    mod.lootBonus = 0.2;
    const revealed = [];
    if(wdef){
      wdef.locations.forEach(l => {
        if(revealed.length < 2 && !ws.discovered[l.id]){
          discoverLocInternal(s, e, ws, ev.worldId, l.id, '天地异象', { scouted:true });
          revealed.push(l.name);
        }
      });
    }
    if(revealed.length) addChange('天地异象照出' + revealed.map(n => '「' + n + '」').join('、') + '，地图迷雾散去。');
    else addChange('天地异象过后' + ev.locName + '灵气大盛，寻宝收获提升。');
    mod.revealed = revealed;
  } else if(ev.type === '远古封印解除'){
    const opened = outcome !== 'stopped';
    if(opened){
      locRow.dangerDelta = Math.max(0, Math.round(num(locRow.dangerDelta, 0))) + 1;
      mod.sealOpened = true;
      addChange('远古封印彻底解除，' + ev.locName + '露出封印古地，危险与机缘并存。');
    } else {
      mod.sealReinforced = true;
      locRow.dangerDelta = Math.min(0, Math.round(num(locRow.dangerDelta, 0))) - 1;
      addChange('你阻止了封印解除，' + ev.locName + '重归沉寂，封印仍在。');
    }
    ws.locMods[ev.locId] = Object.assign({}, ws.locMods[ev.locId] || {}, { sealOpened:opened, dangerDelta:locRow.dangerDelta || 0, lastEvent:ev.type });
  }
  ws.mods[ev.id] = mod;
  ev.outcome = outcome;
  const histRow = {
    id:ev.id, type:ev.type, name:ev.name, worldId:ev.worldId, worldName:ev.worldName, locId:ev.locId, locName:ev.locName,
    startedAt:ev.startedAt, endsAt:ev.endsAt, endedAt:now, outcome:outcome, progress:ev.progress,
    joined:ev.joined, observed:ev.observed, changes:changes.slice(), text:changes.join(' ')
  };
  pushCap(e.events.history, histRow, CAP.eventsHistory, true);
  pushLog(s, e, ev.name + '落幕：' + (changes[0] || '界域重归平静。'), '事件', ev.worldId);
  checkAchievements(s);
  return histRow;
}
function eventAction(s, eventId, action){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const ev = e.events.active.find(x => x.id === eventId);
  if(!ev) return fail('这场世界事件已经结束');
  if(ev.resolved) return fail('这场世界事件已经结算');
  if(ev.acted[action]) return fail('这件事你已经做过一次了');
  if(['participate','observe','stop','profit'].indexOf(action) < 0) return fail('没有这种应对方式');
  const now = nowMonth(s);
  const seed = seedOf(s);
  const def = EVENT_DEFS.find(d => d.type === ev.type) || EVENT_DEFS[0];
  const wdef = worldDef(ev.worldId);
  const ws = worldState(e, ev.worldId);
  const b = bonuses(s);
  const gains = [], costs = [];
  ev.acted[action] = now;
  const key = 'evact:' + ev.id + ':' + action + ':' + now;
  let text = '', stopped = false;
  if(action === 'participate'){
    ev.joined = true;
    ev.progress = clamp(ev.progress + 1, 0, ev.target);
    const stones = Math.round((20 + (wdef ? wdef.danger : 1) * 10) * (1 + clamp(b.explore, 0, 2)));
    grantStones(s, stones); gains.push('灵石 +' + stones);
    const g = grantRandomTreasure(s, def.rewardCat === '古代传承' ? '奇物' : def.rewardCat, key + ':part');
    if(g) gains.push(g);
    if(unit(seed, key) < 0.4){ const f = grantMapFragmentRandom(s, key + ':frag'); if(f) gains.push(f); }
    const dmg = Math.max(0, Math.round((3 + (wdef ? wdef.danger : 1)) * (1 - clamp(b.dangerReduce, 0, 0.7))));
    if(dmg > 0){ s.hp = Math.max(1, Math.round(num(s.hp, 100) - dmg)); costs.push('气血 -' + dmg); }
    e.stats.eventsJoined = Math.max(0, Math.round(num(e.stats.eventsJoined, 0) + 1));
    discoverLocInternal(s, e, ws, ev.worldId, ev.locId, '世界事件', { scouted:true });
    text = '你冲入' + ev.name + '的乱局，抢下灵石与奇藏，也挨了几下。';
  } else if(action === 'observe'){
    ev.observed = true;
    ev.flags.observed = true;
    discoverLocInternal(s, e, ws, ev.worldId, ev.locId, '旁观事件', { scouted:true });
    addInsight(s, 1); gains.push('悟性 +1');
    const loc = locDef(ev.worldId, ev.locId);
    if(loc){
      const fog = loc.links.map(id => locDef(ev.worldId, id)).filter(x => x && !ws.discovered[x.id]);
      if(fog.length){
        const p = fog[hash(seed + '|evobs|' + key) % fog.length];
        discoverLocInternal(s, e, ws, ev.worldId, p.id, '旁观事件', { scouted:true });
        gains.push('探明：' + p.name);
      }
    }
    e.stats.eventsObserved = Math.max(0, Math.round(num(e.stats.eventsObserved, 0) + 1));
    text = '你退到高处旁观' + ev.name + '，看清了地势与暗处的路线。';
  } else if(action === 'stop'){
    const wd = wdef ? wdef.danger : 1;
    const refRealm = wd >= 3 ? 7 : wd === 2 ? 3 : 1;
    const fight = combatResolve(s, { name:def.name + '之劫', factor:1.0, key:key, worldId:ev.worldId, referenceRealm:refRealm, referenceLayer:3 });
    if(fight.win){
      stopped = true;
      ev.progress = ev.target;
      e.stats.eventsStopped = Math.max(0, Math.round(num(e.stats.eventsStopped, 0) + 1));
      const stones = Math.round((50 + (wdef ? wdef.danger : 1) * 15) * (1 + clamp(b.explore, 0, 1)));
      grantStones(s, stones); gains.push('灵石 +' + stones);
      addInsight(s, 2); gains.push('悟性 +2');
      const g = grantRandomTreasure(s, def.rewardCat, key + ':stop');
      if(g) gains.push(g);
      discoverLocInternal(s, e, ws, ev.worldId, ev.locId, '阻止事件', { scouted:true });
      text = '你迎上' + ev.name + '的源头，硬生生将这场灾劫压了回去！';
    } else {
      const dmg = Math.max(1, Math.round((6 + (wdef ? wdef.danger : 1) * 2) * (1 - clamp(b.dangerReduce, 0, 0.7))));
      s.hp = Math.max(1, Math.round(num(s.hp, 100) - dmg)); costs.push('气血 -' + dmg);
      addHeart(s, 1, costs);
      ev.flags.stopFailed = true;
      text = '你试图阻止' + ev.name + '，却被灾劫余波震退。';
    }
  } else if(action === 'profit'){
    ev.progress = clamp(ev.progress + 1, 0, ev.target);
    const stones = Math.round((28 + (wdef ? wdef.danger : 1) * 12) * (1 + clamp(b.economy, 0, 1) + clamp(b.explore, 0, 1) * 0.5));
    grantStones(s, stones); gains.push('灵石 +' + stones);
    const g = grantRandomTreasure(s, unit(seed, key) < 0.4 ? 'key' : def.rewardCat, key + ':profit');
    if(g) gains.push(g);
    if(unit(seed, key + ':frag') < 0.5){ const f = grantMapFragmentRandom(s, key + ':frag'); if(f) gains.push(f); }
    const dmg = Math.max(0, Math.round((4 + (wdef ? wdef.danger : 1)) * (1 - clamp(b.dangerReduce, 0, 0.7))));
    if(dmg > 0){ s.hp = Math.max(1, Math.round(num(s.hp, 100) - dmg)); costs.push('气血 -' + dmg); }
    if(unit(seed, key + ':heart') < 0.5) addHeart(s, 1, costs);
    e.stats.eventsProfited = Math.max(0, Math.round(num(e.stats.eventsProfited, 0) + 1));
    discoverLocInternal(s, e, ws, ev.worldId, ev.locId, '趁机获利', { scouted:true });
    text = '你趁' + ev.name + '造成的混乱，摸进无人看守之处大捞一笔。';
  }
  pushCap(ev.log, { at:now, text:text }, 10);
  pushLog(s, e, text, '事件', ev.worldId);
  if(stopped) finishEvent(s, ev, 'stopped');
  const hist = e.events.history.find(x => x.id === ev.id);
  const ended = !!hist;
  const outcome = hist ? hist.outcome : '';
  return {
    ok:true,
    text:text + (ended ? '（' + (outcome === 'stopped' ? '事件已被你提前平息' : '事件已落幕，界域留下新的变化') + '）' : ''),
    gains, costs, stopped, ended, outcome, event:ev
  };
}
function claimLegacySite(s, worldId){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return fail('命途尚未落笔');
  const wid = worldId || e.currentWorldId;
  const ws = worldState(e, wid);
  const site = ws.legacySite;
  if(!site || !site.available) return fail('此处没有可领取的仙人遗藏');
  const loc = locDef(wid, site.locId);
  if(!ws.discovered[site.locId]) return fail('需先探明遗藏所在「' + (loc ? loc.name : '地点') + '」');
  site.available = false;
  site.claimedAt = nowMonth(s);
  const gains = [];
  const item = itemDef(site.treasureId);
  if(item){ acquireTreasure(s, site.treasureId, { identified:true, source:'仙人遗骸' }); gains.push(item.category + '「' + item.name + '」'); }
  grantStones(s, 50); gains.push('灵石 +50');
  addInsight(s, 2); gains.push('悟性 +2');
  pushLog(s, e, '在「' + (loc ? loc.name : '遗藏地') + '」领取仙人遗骸留下的古仙遗藏：' + gains.join('、') + '。', '事件', wid);
  checkAchievements(s);
  return { ok:true, text:'你在「' + (loc ? loc.name : '遗藏地') + '」取得仙人遗藏：' + gains.join('、') + '。', gains, costs:[] };
}

/* ==================== 探索成就 ==================== */
function collectibleCount(e){
  let n = 0;
  Object.keys(e.collection.items).forEach(id => {
    const item = itemDef(id);
    if(item && (item.category === '奇物' || item.category === '遗物' || item.category === '古代传承')) n++;
  });
  return n;
}
const ACH_DEFS = [
  { id:'first_map', name:'初入诸天', desc:'在诸天地图发现第一个地点', reward:{ stones:20 }, check:(e) => e.stats.locationsDiscovered >= 1 },
  { id:'scout10', name:'踏遍迷雾', desc:'累计发现 10 个地点', reward:{ stones:40, insight:1 }, check:(e) => e.stats.locationsDiscovered >= 10 },
  { id:'world_full', name:'一界尽览', desc:'领取任意一界的全图探索奖励', reward:{ stones:60, insight:1 }, check:(e) => Object.keys(e.challenges.mapRewards).length > 0 },
  { id:'secret_clear', name:'秘境破局', desc:'通关一次肉鸽秘境', reward:{ stones:50, insight:1 }, check:(e) => e.stats.secretClears >= 1 },
  { id:'secret_retreat', name:'见好就收', desc:'从秘境中途撤离一次', reward:{ stones:20 }, check:(e) => e.stats.secretRetreats >= 1 },
  { id:'dungeon1', name:'副本初捷', desc:'通关一座大型特色副本', reward:{ stones:60, insight:1 }, check:(e) => e.stats.dungeonsCleared >= 1 },
  { id:'dungeon_hidden', name:'另有捷径', desc:'以隐藏方式通关一座副本', reward:{ stones:80, insight:2 }, check:(e) => e.stats.dungeonsHidden >= 1 },
  { id:'collect10', name:'奇藏入门', desc:'收藏 10 件奇物、遗物或古代传承', reward:{ stones:50 }, check:(e) => collectibleCount(e) >= 10 },
  { id:'map_solved', name:'藏宝图大师', desc:'拼合并解开一张藏宝图', reward:{ stones:60, insight:1 }, check:(e) => e.stats.mapsSolved >= 1 },
  { id:'set_active', name:'套装共鸣', desc:'激活任意一套套装效果', reward:{ stones:80, insight:1 }, check:(e, s) => setProgress(s).some(x => x.active) },
  { id:'event_join', name:'乱世行者', desc:'参与一次世界事件', reward:{ stones:40 }, check:(e) => e.stats.eventsJoined >= 1 },
  { id:'event_stop', name:'力挽狂澜', desc:'阻止一次世界事件', reward:{ stones:80, insight:2 }, check:(e) => e.stats.eventsStopped >= 1 },
  { id:'tower10', name:'试炼登高', desc:'无尽试炼塔到达第 10 层', reward:{ stones:100, insight:2 }, check:(e) => e.challenges.tower.best >= 10 },
  { id:'escape_ok', name:'死里逃生', desc:'完成一次限时逃生', reward:{ stones:60 }, check:(e) => e.challenges.escape.clears >= 1 },
  { id:'survival_ok', name:'极限求生', desc:'完成一次极限生存', reward:{ stones:60 }, check:(e) => e.challenges.survival.clears >= 1 },
  { id:'hidden_boss', name:'弑隐者', desc:'击败一位隐藏首领', reward:{ stones:100, insight:2 }, check:(e) => Object.keys(e.challenges.hiddenBoss.defeated).length >= 1 },
  { id:'low_realm', name:'以智取胜', desc:'低境界（≤2）依靠智慧与路线通关高危内容', reward:{ stones:100, insight:2 }, check:(e) => e.flags.lowRealmWisdom === true },
  { id:'all_worlds', name:'诸天行者', desc:'到访全部 13 界', reward:{ stones:200, insight:3 }, check:(e) => Object.keys(e.worlds).filter(w => e.worlds[w] && e.worlds[w].visits > 0).length >= worldIds().length }
];
const ACH_BY_ID = {};
ACH_DEFS.forEach(a => { ACH_BY_ID[a.id] = a; });
function checkAchievements(s){
  const e = ensure(s);
  if(!e) return [];
  const added = [];
  ACH_DEFS.forEach(def => {
    if(e.achievements.unlocked[def.id]) return;
    let ok = false;
    try { ok = !!def.check(e, s); } catch(_){ ok = false; }
    if(!ok) return;
    const row = { id:def.id, name:def.name, at:nowMonth(s), claimed:false };
    e.achievements.unlocked[def.id] = row;
    pushLog(s, e, '达成探索成就「' + def.name + '」：' + def.desc + '。', '成就');
    added.push(row);
  });
  return added;
}
function claimAchievement(s, id){
  s = stateNow(s);
  const e = ensure(s);
  const def = ACH_BY_ID[id];
  const row = e && e.achievements.unlocked[id];
  if(!e || !def || !row) return fail('成就尚未达成');
  if(row.claimed) return fail('成就奖励已领取');
  row.claimed = true;
  const gains = [];
  const rw = def.reward || {};
  if(num(rw.stones, 0)){ grantStones(s, rw.stones); gains.push('灵石 +' + rw.stones); }
  if(num(rw.insight, 0)){ addInsight(s, rw.insight); gains.push('悟性 +' + rw.insight); }
  pushLog(s, e, '领取成就「' + def.name + '」奖励：' + gains.join('、') + '。', '成就');
  return { ok:true, text:'领取成就「' + def.name + '」：' + gains.join('、') + '。', gains, costs:[] };
}

/* ==================== 特殊挑战：试炼塔 / 限时逃生 / 极限生存 / 隐藏首领 ==================== */
function towerStart(s){
  s = stateNow(s);
  const e = ensure(s);
  const t = e.challenges.tower;
  if(t.run) return fail('试炼尚未结束，先继续或退出');
  e.seq = Math.max(0, Math.round(num(e.seq, 0))) + 1;
  t.run = { floor:1, startedAt:nowMonth(s), seedKey:'tower:' + seedOf(s) + ':' + nowMonth(s) + ':' + e.seq, rewards:0, log:[], settled:{} };
  worldsSetAnchor(s);
  pushLog(s, e, '踏入无尽试炼塔，从第 1 层开始。', '挑战');
  return { ok:true, text:'你推开试炼塔大门，第 1 层守关者已经就位。', run:t.run };
}
function towerStep(s, mode){
  s = stateNow(s);
  const e = ensure(s);
  const t = e.challenges.tower;
  const run = t.run;
  if(!run) return fail('尚未进入试炼塔');
  const floor = Math.max(1, Math.round(num(run.floor, 1)));
  if(run.settled[floor]) return fail('这一层已经结算过');
  mode = mode === 'smart' ? 'smart' : 'fight';
  const b = bonuses(s);
  let factor = 0.78 + floor * 0.05 + (floor % 5 === 0 ? 0.14 : 0);
  const costs = [], gains = [];
  if(mode === 'smart'){
    const cost = 18 + floor * 3;
    if(num(s.stones, 0) < cost) return fail('灵石不足，智取需要 ' + cost + ' 灵石');
    s.stones = Math.round(num(s.stones, 0) - cost);
    costs.push('灵石 -' + cost);
    factor *= 0.72;
  }
  const newBest = floor > t.best;
  const fight = combatResolve(s, {
    name:'试炼第' + floor + '层守关者', factor:factor, key:run.seedKey + ':' + floor + ':' + mode, scope:'tower',
    referenceRealm:Math.min(12, Math.floor((floor - 1) / 3)), referenceLayer:1 + ((floor - 1) % 9)
  });
  run.settled[floor] = nowMonth(s);
  if(!fight.win){
    t.run = null;
    pushLog(s, e, '试炼塔第 ' + floor + ' 层失利，止步于此。', '挑战');
    checkAchievements(s);
    return { ok:true, win:false, text:'试炼塔第 ' + floor + ' 层守关者太强，你被送出塔外。', gains, costs, floor, best:t.best };
  }
  let stones = newBest ? (15 + floor * 6) : Math.round((15 + floor * 6) * 0.3);
  stones = Math.round(stones * (1 + clamp(b.explore, 0, 1)));
  grantStones(s, stones); gains.push('灵石 +' + stones);
  run.rewards = Math.max(0, Math.round(num(run.rewards, 0) + stones));
  const insight = newBest ? (floor % 5 === 0 ? 2 : 1) : 0;
  if(insight){ addInsight(s, insight); gains.push('悟性 +' + insight); }
  if(newBest && floor % 5 === 0){
    const g = grantRandomTreasure(s, floor % 10 === 0 ? '遗物' : '奇物', run.seedKey + ':floor' + floor);
    if(g) gains.push(g);
  }
  if(newBest){
    t.best = floor;
    e.stats.towerBest = Math.max(e.stats.towerBest, floor);
  }
  run.floor = floor + 1;
  pushCap(run.log, { floor, mode, win:true, at:nowMonth(s) }, 20);
  let cleared = false;
  if(floor >= 30){
    t.clears = Math.max(0, Math.round(num(t.clears, 0) + 1));
    t.run = null;
    cleared = true;
    addInsight(s, 3); gains.push('悟性 +3');
    pushLog(s, e, '通关无尽试炼塔 30 层！', '挑战');
  } else pushLog(s, e, '试炼塔第 ' + floor + ' 层通过。', '挑战');
  if(cleared) worldsRestoreAnchor(s, 'tower-return');
  checkAchievements(s);
  return { ok:true, win:true, cleared, text:'你击败第 ' + floor + ' 层守关者' + (cleared ? '，登顶无尽试炼塔！' : '，下一层大门开启。'), gains, costs, floor, best:t.best };
}
function towerRetreat(s){
  s = stateNow(s);
  const e = ensure(s);
  const t = e.challenges.tower;
  if(!t.run) return fail('当前没有进行中的试炼');
  const floor = Math.max(0, Math.round(num(t.run.floor, 1)) - 1);
  t.run = null;
  pushLog(s, e, '从试炼塔第 ' + (floor || 1) + ' 层退出。', '挑战');
  worldsRestoreAnchor(s, 'tower-return');
  return { ok:true, text:'你收手退出试炼塔，已通过 ' + floor + ' 层。', gains:[], costs:[] };
}
function escapeStart(s){
  s = stateNow(s);
  const e = ensure(s);
  const esc = e.challenges.escape;
  if(esc.active) return fail('逃生尚未结束');
  const now = nowMonth(s);
  e.seq = Math.max(0, Math.round(num(e.seq, 0))) + 1;
  esc.active = { round:0, maxRounds:5, progress:0, target:5, hpLost:0, startedAt:now, seedKey:'escape:' + seedOf(s) + ':' + now + ':' + e.seq, log:[], done:false };
  worldsSetAnchor(s);
  pushLog(s, e, '踏入限时逃生试炼：五息之内冲出崩坏禁地。', '挑战');
  return { ok:true, text:'限时逃生开始：五息之内冲出禁地，走稳每一步比贪快更可靠。', active:esc.active };
}
function escapeStep(s, choiceIdx){
  s = stateNow(s);
  const e = ensure(s);
  const esc = e.challenges.escape;
  const a = esc.active;
  if(!a) return fail('当前没有进行中的限时逃生');
  if(a.done) return fail('这次逃生已经结束');
  const idx = clamp(Math.round(num(choiceIdx, 0)), 0, 2);
  const mode = ['safe','swift','risky'][idx];
  const b = bonuses(s);
  const key = a.seedKey + ':' + a.round + ':' + mode;
  a.round = Math.max(0, Math.round(num(a.round, 0))) + 1;
  const costs = [], gains = [];
  let prog = 0, baseHp = 1;
  if(mode === 'safe'){ prog = 1; baseHp = 1; }
  else if(mode === 'swift'){ prog = unit(seedOf(s), key) < 0.7 ? 2 : 0; baseHp = 4; }
  else { prog = unit(seedOf(s), key) < 0.55 ? 3 : 0; baseHp = 7; }
  a.progress = clamp(num(a.progress, 0) + prog, 0, 99);
  const dmg = Math.max(0, Math.round(baseHp * (1 - clamp(b.dangerReduce, 0, 0.7))));
  if(dmg > 0){
    const before = num(s.hp, 100);
    s.hp = Math.max(1, Math.round(before - dmg));
    const lost = Math.max(0, Math.round(before - s.hp));
    a.hpLost = Math.max(0, Math.round(num(a.hpLost, 0) + lost));
    costs.push('气血 -' + lost);
  }
  const modeName = ({ safe:'稳走密道', swift:'抢走捷径', risky:'冒险冲关' })[mode];
  pushCap(a.log, { at:nowMonth(s), text:'第 ' + a.round + ' 息选择' + modeName + '，进度 +' + prog + '。' }, 10);
  let ended = false, success = false, text = '';
  if(a.progress >= a.target){
    ended = true; success = true;
    const remain = Math.max(0, a.maxRounds - a.round);
    const firstClear = num(esc.clears, 0) === 0;
    const stones = Math.round((60 + remain * 15 + a.progress * 4) * (firstClear ? 1 : 0.35));
    grantStones(s, stones); gains.push('灵石 +' + stones);
    if(firstClear){
      addInsight(s, 2); gains.push('悟性 +2');
      const g = grantRandomTreasure(s, '遗物', a.seedKey + ':reward');
      if(g) gains.push(g);
    }
    esc.clears = Math.max(0, Math.round(num(esc.clears, 0) + 1));
    esc.best = Math.max(esc.best, remain + 1);
    e.stats.escapeBest = Math.max(e.stats.escapeBest, esc.best);
    if(num(s.realm, 0) <= 2) e.flags.lowRealmWisdom = true;
    text = '你在第 ' + a.round + ' 息冲出禁地，限时逃生成功！';
  } else if(a.round >= a.maxRounds){
    ended = true; success = false;
    text = '五息已尽，禁地彻底合拢，你被守关人拖出试炼场。';
  } else {
    text = '第 ' + a.round + ' 息：你沿密道前进，进度 ' + a.progress + '/' + a.target + '。';
  }
  if(ended){
    a.done = true;
    if(!Array.isArray(esc.history)) esc.history = [];
    pushCap(esc.history, { at:nowMonth(s), success, round:a.round, progress:a.progress, hpLost:a.hpLost }, 20);
    esc.active = null;
    advanceMonths(s, 1, '限时逃生');
    pushLog(s, e, text, '挑战');
  }
  if(ended) worldsRestoreAnchor(s, 'escape-return');
  checkAchievements(s);
  return { ok:true, ended, success, text, gains, costs, active:esc.active, round:a.round, progress:a.progress, target:a.target };
}
function escapeRetreat(s){
  s = stateNow(s);
  const e = ensure(s);
  const esc = e.challenges.escape;
  if(!esc.active) return fail('当前没有进行中的限时逃生');
  const round = esc.active.round;
  esc.active = null;
  pushLog(s, e, '主动放弃限时逃生（第 ' + round + ' 息）。', '挑战');
  worldsRestoreAnchor(s, 'escape-return');
  return { ok:true, text:'你放弃这次限时逃生，退出试炼场。', gains:[], costs:[] };
}
function survivalStart(s){
  s = stateNow(s);
  const e = ensure(s);
  const sv = e.challenges.survival;
  if(sv.active) return fail('生存试炼尚未结束');
  const now = nowMonth(s);
  e.seq = Math.max(0, Math.round(num(e.seq, 0))) + 1;
  sv.active = { wave:0, maxWaves:5, score:0, hpLost:0, startedAt:now, seedKey:'survive:' + seedOf(s) + ':' + now + ':' + e.seq, log:[], done:false };
  worldsSetAnchor(s);
  pushLog(s, e, '进入极限生存试炼：五波灾劫，稳住气血。', '挑战');
  return { ok:true, text:'极限生存开始：五波灾劫，可守可采可伏击，先活下来。', active:sv.active };
}
function survivalStep(s, mode){
  s = stateNow(s);
  const e = ensure(s);
  const sv = e.challenges.survival;
  const a = sv.active;
  if(!a) return fail('当前没有进行中的极限生存');
  if(a.done) return fail('这次生存试炼已经结束');
  mode = ['guard','forage','ambush'].indexOf(mode) >= 0 ? mode : 'guard';
  const b = bonuses(s);
  const key = a.seedKey + ':' + a.wave + ':' + mode;
  a.wave = Math.max(0, Math.round(num(a.wave, 0))) + 1;
  const costs = [], gains = [];
  let dmg = 0, heal = 0, scoreGain = 1, text = '';
  if(mode === 'guard'){ dmg = 1; scoreGain = 1; text = '你稳守石台，硬接灾劫余波。'; }
  else if(mode === 'forage'){ dmg = 0; heal = 6; scoreGain = 1; text = '你趁灾劫间隙采药回气。'; }
  else {
    const ok = unit(seedOf(s), key) < 0.55;
    if(ok){ scoreGain = 2; dmg = 1; text = '你伏击灾劫前锋，占得先机。'; }
    else { scoreGain = 0; dmg = 6; text = '你伏击失手，被灾劫反扑。'; }
  }
  dmg = Math.max(0, Math.round(dmg * (1 - clamp(b.dangerReduce, 0, 0.7))));
  if(dmg > 0){
    const before = num(s.hp, 100);
    s.hp = Math.max(1, Math.round(before - dmg));
    const lost = Math.max(0, Math.round(before - s.hp));
    a.hpLost = Math.max(0, Math.round(num(a.hpLost, 0) + lost));
    costs.push('气血 -' + lost);
  }
  if(heal > 0){
    let st = null;
    try { if(typeof stats === 'function') st = stats(s); } catch(_){}
    const maxHp = Math.max(1, Math.round(num(st && st.maxHp, 100)));
    const before = num(s.hp, maxHp);
    s.hp = Math.min(maxHp, Math.round(before + Math.max(1, Math.round(maxHp * heal / 100 * (1 + clamp(b.heal, 0, 1))))));
    const got = Math.max(0, Math.round(s.hp - before));
    if(got > 0) gains.push('气血 +' + got);
  }
  a.score = Math.max(0, Math.round(num(a.score, 0) + scoreGain));
  pushCap(a.log, { at:nowMonth(s), text:'第 ' + a.wave + ' 波：' + text }, 10);
  let ended = false, success = false;
  if(a.wave >= a.maxWaves){
    ended = true; success = true;
    const firstClear = num(sv.clears, 0) === 0;
    const stones = Math.round((50 + a.score * 12) * (firstClear ? 1 : 0.35));
    grantStones(s, stones); gains.push('灵石 +' + stones);
    if(firstClear){
      addInsight(s, 2); gains.push('悟性 +2');
      const g = grantRandomTreasure(s, '奇物', a.seedKey + ':reward');
      if(g) gains.push(g);
    }
    sv.clears = Math.max(0, Math.round(num(sv.clears, 0) + 1));
    sv.best = Math.max(sv.best, a.score);
    e.stats.survivalBest = Math.max(e.stats.survivalBest, sv.best);
    if(num(s.realm, 0) <= 2) e.flags.lowRealmWisdom = true;
    text += ' 五波灾劫已过，极限生存成功！';
  }
  if(ended){
    a.done = true;
    if(!Array.isArray(sv.history)) sv.history = [];
    pushCap(sv.history, { at:nowMonth(s), success, wave:a.wave, score:a.score, hpLost:a.hpLost }, 20);
    sv.active = null;
    advanceMonths(s, 1, '极限生存');
    pushLog(s, e, text, '挑战');
  }
  if(ended) worldsRestoreAnchor(s, 'survival-return');
  checkAchievements(s);
  return { ok:true, ended, success, text, gains, costs, active:sv.active, wave:a.wave, maxWaves:a.maxWaves, score:a.score };
}
function survivalRetreat(s){
  s = stateNow(s);
  const e = ensure(s);
  const sv = e.challenges.survival;
  if(!sv.active) return fail('当前没有进行中的极限生存');
  const wave = sv.active.wave;
  sv.active = null;
  pushLog(s, e, '退出极限生存（第 ' + wave + ' 波）。', '挑战');
  worldsRestoreAnchor(s, 'survival-return');
  return { ok:true, text:'你退出极限生存试炼。', gains:[], costs:[] };
}
function challengeHiddenBoss(s, bossId, mode){
  s = stateNow(s);
  const e = ensure(s);
  const def = HB_BY_ID[bossId];
  if(!e || !def) return fail('没有这位隐藏首领');
  if(!e.challenges.hiddenBoss.found[bossId]) return fail('尚未发现这位隐藏首领，先去对应隐藏洞府或禁地探明并到访');
  if(e.challenges.hiddenBoss.defeated[bossId]) return fail('这位隐藏首领已被击败');
  mode = mode === 'smart' ? 'smart' : 'fight';
  const costs = [], gains = [];
  let weaken = 0;
  if(mode === 'smart'){
    const cost = 20 + def.danger * 5;
    if(num(s.stones, 0) < cost) return fail('灵石不足，智取需要 ' + cost + ' 灵石');
    s.stones = Math.round(num(s.stones, 0) - cost);
    costs.push('灵石 -' + cost);
    weaken = 0.52;
    advanceMonths(s, 1, '勘察首领弱点');
    costs.push('耗时 1 月');
  }
  const fight = mode === 'smart'
    ? combatResolve(s, { name:def.name, factor:def.factor, weaken:weaken, relative:true, key:'hb:' + bossId + ':' + mode + ':' + nowMonth(s), scope:'hb_' + bossId, worldId:def.worldId })
    : combatResolve(s, { name:def.name, factor:1.0, weaken:weaken, key:'hb:' + bossId + ':' + mode + ':' + nowMonth(s), scope:'hb_' + bossId, worldId:def.worldId, referenceRealm:def.danger >= 5 ? 9 : 7, referenceLayer:3 });
  if(!fight.win){
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 4));
    pushLog(s, e, '挑战隐藏首领「' + def.name + '」失败，带伤退走。', '首领', def.worldId);
    checkAchievements(s);
    return { ok:true, win:false, text:'「' + def.name + '」的' + def.mechanic + '太强，你带伤退走。', gains, costs };
  }
  e.challenges.hiddenBoss.defeated[bossId] = { at:nowMonth(s), mode:mode };
  e.stats.bossesDefeated = Math.max(0, Math.round(num(e.stats.bossesDefeated, 0) + 1));
  const stones = def.stones + (mode === 'smart' ? 0 : 30);
  grantStones(s, stones); gains.push('灵石 +' + stones);
  addInsight(s, def.insight); gains.push('悟性 +' + def.insight);
  const item = itemDef(def.rewardTreasure);
  if(item){
    acquireTreasure(s, def.rewardTreasure, { identified:true, source:'隐藏首领' });
    gains.push(item.category + '「' + item.name + '」');
  }
  if(num(s.realm, 0) <= 2) e.flags.lowRealmWisdom = true;
  pushLog(s, e, '击败隐藏首领「' + def.name + '」，夺得' + (item ? item.name : '秘宝') + '。', '首领', def.worldId);
  checkAchievements(s);
  return { ok:true, win:true, text:'你识破「' + def.name + '」的' + def.mechanic + '，将其击败：' + gains.join('、') + '。', gains, costs };
}

/* ==================== 月度推进 ==================== */
function tick(s, now){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  const e = ensure(s);
  if(!e) return 0;
  const m = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(e.lastTick >= m) return 0;
  e.lastTick = m;
  let changed = 0;
  const active = e.events.active.slice();
  active.forEach(ev => {
    if(num(ev.endsAt, 0) <= m){ finishEvent(s, ev, 'natural'); changed++; }
  });
  const evs = e.events;
  const shouldSpawn = evs.active.length === 0 ? (evs.nextAt <= m) : (evs.active.length < 2 && m >= evs.nextAt);
  if(shouldSpawn){
    const ev = spawnEvent(s);
    if(ev){
      evs.nextAt = m + 2 + (hash(seedOf(s) + '|v10evnext|' + m + ':' + e.seq) % 3);
      changed++;
    }
  }
  Object.keys(e.worlds).forEach(wid => {
    const ws = e.worlds[wid];
    if(!ws || !obj(ws.mods)) return;
    Object.keys(ws.mods).forEach(mid => {
      const mod = ws.mods[mid];
      if(obj(mod) && mod.expiresAt && m > mod.expiresAt && !mod.expired){ mod.expired = true; changed++; }
    });
  });
  const added = checkAchievements(s);
  changed += added.length;
  try {
    const W = worldsBridge();
    if(W && typeof W.tick === 'function') changed += Math.max(0, Math.round(num(W.tick(s, m), 0)));
  } catch(_){ void 0; }
  return changed;
}


/* ==================== 界面渲染 ==================== */
let uiTab = 'map';
let uiLoc = '';
const TABS = [['map','地图'],['secret','秘境'],['dungeon','副本'],['treasure','奇藏'],['events','事件'],['challenge','挑战'],['achieve','成就']];
const STYLE = [
  '.v10-panel{display:grid;gap:8px;color:#352f27;font-size:12px;line-height:1.55;min-width:0;box-sizing:border-box}',
  '.v10-panel *{box-sizing:border-box}',
  '.v10-summary{display:flex;flex-wrap:wrap;gap:6px;font-size:11px;color:#6a5a42}',
  '.v10-summary span{padding:3px 8px;border:1px solid #e0d4bf;border-radius:999px;background:#fffaf1}',
  '.v10-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
  '.v10-tabs::-webkit-scrollbar{display:none}',
  '.v10-tab{flex:0 0 auto;min-height:44px;padding:6px 12px;border:1px solid #d9cfbd;border-radius:999px;background:#fffaf1;color:#5a4a35;font:inherit;font-size:12px;font-weight:600;cursor:pointer}',
  '.v10-tab.on{background:#3f6758;border-color:#3f6758;color:#fffdf8}',
  '.v10-card{border:1px solid #e5dccb;border-radius:12px;background:#fffdf8;padding:9px 10px;min-width:0;overflow-wrap:anywhere}',
  '.v10-card-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;min-width:0}',
  '.v10-card-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:13.5px;color:#2f2820}',
  '.v10-card-head span{font-size:10.5px;color:#8b6b38;flex:0 0 auto}',
  '.v10-note{color:#675b4c;font-size:11.5px;line-height:1.55;overflow-wrap:anywhere}',
  '.v10-meta{color:#7a684d;font-size:11px;margin-top:3px;overflow-wrap:anywhere}',
  '.v10-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}',
  '.v10-btn{min-height:44px;padding:7px 10px;border:1px solid #d9cfbd;border-radius:10px;background:#fffaf0;color:#4e422f;font:inherit;font-size:11.5px;line-height:1.35;text-align:center;font-weight:600;cursor:pointer}',
  '.v10-btn.primary{background:#3f6758;color:#fffdf8;border-color:#35594c}',
  '.v10-btn.warn{background:#fff6f2;color:#923a2e;border-color:#e3beb5}',
  '.v10-btn:disabled{opacity:.45}',
  '.v10-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}',
  '.v10-chips::-webkit-scrollbar{display:none}',
  '.v10-chip{flex:0 0 auto;min-height:44px;padding:5px 10px;border:1px solid #d8ccb7;border-radius:10px;background:#fffaf1;color:#5c4b35;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}',
  '.v10-chip.on{background:#3f6758;border-color:#3f6758;color:#fff}',
  '.v10-map{position:relative;width:100%;height:340px;border:1px solid #e0d4bf;border-radius:12px;background:radial-gradient(circle at 30% 20%,#fffaf0,#f3ead8);overflow:hidden;margin-top:4px}',
  '.v10-map svg,.v10-secmap svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
  '.v10-node{position:absolute;width:28%;min-height:46px;transform:translate(-50%,-50%);padding:4px 3px;border:1px solid #cdbfa6;border-radius:10px;background:#fffdf8;color:#3d352a;font:inherit;font-size:10.5px;line-height:1.2;text-align:center;cursor:pointer;z-index:2;overflow:hidden}',
  '.v10-node b{display:block;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.v10-node small{display:block;font-size:9.5px;color:#7a6a52;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.v10-node.fog{border-style:dashed;background:#f1eadc;color:#8b7e6c}',
  '.v10-node.fog.adj{border-color:#b78a3d;background:#fff8e8;color:#7a5a22}',
  '.v10-node.cur{border-color:#3f6758;background:#e9f2ec;box-shadow:0 0 0 2px rgba(63,103,88,.25)}',
  '.v10-node.vis{border-color:#8a6a2b}',
  '.v10-node:disabled{opacity:.6;cursor:default}',
  '.v10-legend{font-size:10.5px;color:#7a6a52;margin-top:4px}',
  '.v10-secmap{position:relative;width:100%;height:390px;border:1px solid #e0d4bf;border-radius:12px;background:#fbf7ee;overflow:hidden;margin-top:4px}',
  '.v10-snode{position:absolute;width:28%;min-height:46px;transform:translate(-50%,-50%);padding:4px 3px;border:1px solid #cdbfa6;border-radius:10px;background:#fffdf8;color:#3d352a;font:inherit;font-size:10.5px;line-height:1.2;text-align:center;z-index:2;cursor:default;overflow:hidden}',
  '.v10-snode b{display:block;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.v10-snode small{display:block;font-size:9.5px;color:#7a6a52}',
  '.v10-snode.avail{border-color:#b78a3d;background:#fff8e8;cursor:pointer;box-shadow:0 0 0 2px rgba(183,138,61,.2)}',
  '.v10-snode.cur{border-color:#3f6758;background:#e9f2ec}',
  '.v10-snode.done{background:#f1eadc;color:#8b7e6c}',
  '.v10-snode.locked{opacity:.55}',
  '.v10-tag{display:inline-block;padding:2px 7px;border:1px solid #d8ccb7;border-radius:999px;background:#fffaf0;font-size:10.5px;color:#5c4b35;margin:2px 3px 2px 0}',
  '.v10-row{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px dashed #ece2d1;font-size:11.5px}',
  '.v10-row:first-child{border-top:0}',
  '.v10-row b{color:#3d352a;min-width:0;overflow-wrap:anywhere}',
  '.v10-row span{color:#6f6252;text-align:right;min-width:0;overflow-wrap:anywhere}',
  '.v10-pend{border:1px solid #dcc9a1;border-radius:12px;background:#fffaf0;padding:9px 10px;margin-top:8px}',
  '.v10-pend-opt{display:block;width:100%;min-height:44px;margin-top:6px;padding:7px 10px;border:1px solid #d9cfbd;border-radius:10px;background:#fffdf8;color:#4e422f;font:inherit;font-size:11.5px;text-align:left;font-weight:600;cursor:pointer}',
  '.v10-pend-opt small{display:block;font-weight:400;color:#766957;font-size:10.5px;margin-top:2px}',
  '.v10-bar{height:6px;border-radius:999px;background:#eee4d3;overflow:hidden;margin-top:4px}',
  '.v10-bar i{display:block;height:100%;background:#3f6758}',
  '.modal-body.v10-modal-body{max-width:100%;overflow-x:hidden;padding-bottom:14px}',
  '@media(min-width:800px){.modal-sheet:has(.v10-modal-body){max-width:760px;width:760px}}',
  '@media(max-width:360px){.v10-node,.v10-snode{font-size:9.5px}.v10-btn{font-size:11px}}'
].join('\n');
function ensureStyles(){
  try {
    if(typeof document === 'undefined' || !document.head) return;
    if(document.getElementById('v10ExploreStyles')) return;
    const st = document.createElement('style');
    st.id = 'v10ExploreStyles';
    st.textContent = STYLE;
    document.head.appendChild(st);
  } catch(_){}
}
function pct(n){ return Math.round(num(n, 0) * 100) + '%'; }
function effectText(eff){
  if(!eff) return '';
  const parts = [];
  if(eff.combat) parts.push('战斗 +' + pct(eff.combat));
  if(eff.explore) parts.push('探索 +' + pct(eff.explore));
  if(eff.economy) parts.push('经济 +' + pct(eff.economy));
  if(eff.alchemy) parts.push('炼丹 +' + pct(eff.alchemy));
  if(eff.armory) parts.push('神兵 +' + pct(eff.armory));
  if(eff.cult) parts.push('修炼 +' + pct(eff.cult));
  if(eff.find) parts.push('寻宝 +' + pct(eff.find));
  if(eff.dangerReduce) parts.push('减伤 +' + pct(eff.dangerReduce));
  if(eff.heal) parts.push('疗伤 +' + pct(eff.heal));
  if(eff.insight) parts.push('悟性 +' + eff.insight);
  if(eff.stones) parts.push('灵石 +' + eff.stones);
  if(eff.heart) parts.push((eff.heart > 0 ? '心魔 +' : '心魔 ') + eff.heart);
  if(eff.herb) parts.push('灵植：' + eff.herb);
  if(eff.daoFragment) parts.push('帝经残页 +1');
  if(eff.armoryMaterial) parts.push('神兵材料 +' + (eff.armoryMaterialCount || 1));
  if(eff.recipe) parts.push('丹方：' + eff.recipe);
  return parts.join('、');
}
function nodePos(loc){ return { x:clamp(num(loc.x, 50), 15, 85), y:clamp(num(loc.y, 50), 12, 86) }; }
function tabsHtml(cur){
  return '<nav class="v10-tabs" aria-label="探索分类">' + TABS.map(t =>
    '<button type="button" class="v10-tab' + (t[0] === cur ? ' on' : '') + '" data-v10="tab" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>').join('') + '</nav>';
}
function summaryHtml(s, e){
  const wid = e.currentWorldId;
  const def = worldDef(wid);
  const ws = worldState(e, wid);
  let disc = 0, total = 0;
  worldIds().forEach(id => {
    const wd = worldDef(id);
    if(!wd) return;
    const w = e.worlds[id];
    total += wd.locations.length;
    if(w && w.discovered) disc += Object.keys(w.discovered).length;
  });
  const b = bonuses(s);
  const owned = Object.keys(e.collection.items).length;
  return '<div class="v10-summary">' +
    '<span>当前：' + esc(def ? def.name : worldName(wid)) + '</span>' +
    '<span>地图 ' + disc + '/' + total + '</span>' +
    '<span>奇藏 ' + owned + '</span>' +
    '<span>事件 ' + e.events.active.length + '</span>' +
    '<span>战斗 +' + pct(b.combat) + ' · 探索 +' + pct(b.explore) + '</span>' +
    '</div>';
}
function mapTabHtml(s, e){
  const ids = worldIds();
  const wid = e.currentWorldId;
  const def = worldDef(wid);
  if(!def) return '<div class="v10-card"><div class="v10-note">地图数据尚未载入。</div></div>';
  const ws = worldState(e, wid);
  const curLocId = ws.current || '';
  const curLoc = locDef(wid, curLocId);
  const prog = worldProgress(s, wid);
  const chips = ids.map(id => {
    const wd = worldDef(id);
    const w = e.worlds[id];
    const n = w && w.discovered ? Object.keys(w.discovered).length : 0;
    return '<button type="button" class="v10-chip' + (id === wid ? ' on' : '') + '" data-v10="world" data-id="' + esc(id) + '">' +
      esc(wd ? wd.name : id) + (n ? ' ' + n + '/' + (wd ? wd.locations.length : 0) : '') + '</button>';
  }).join('');
  const mods = Object.keys(ws.mods).map(k => ws.mods[k]).filter(m => m && !m.expired);
  const modHtml = mods.length ? '<div class="v10-note">界域异动：' + mods.map(m => esc(m.type + (m.outcome === 'stopped' ? '（已平息）' : '（余波中）'))).join('、') + '</div>' : '';
  const changeHtml = ws.changes.length ? '<div class="v10-note">地图变迁：' + esc(ws.changes[0].text) + '</div>' : '';
  const legacyHtml = ws.legacySite && ws.legacySite.available
    ? '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="legacyClaim" data-id="' + esc(wid) + '">领取仙人遗藏（' + esc((locDef(wid, ws.legacySite.locId) || {}).name || '') + '）</button></div>' : '';
  const rewardReady = prog.total > 0 && prog.visited >= prog.total && prog.discovered >= prog.total && !prog.claimed;
  const rewardHtml = prog.claimed
    ? '<div class="v10-meta">全图探索奖励已领取</div>'
    : '<div class="v10-meta">全图探索：探明 ' + prog.discovered + '/' + prog.total + ' · 到访 ' + prog.visited + '/' + prog.total + (rewardReady ? ' · 可领取奖励' : '') + '</div>' +
      (rewardReady ? '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="mapRewardClaim" data-id="' + esc(wid) + '">领取全图探索奖励</button></div>' : '');
  let lines = '';
  const seenEdges = {};
  def.locations.forEach(a => {
    const pa = nodePos(a);
    a.links.forEach(bid => {
      const key = a.id < bid ? a.id + '|' + bid : bid + '|' + a.id;
      if(seenEdges[key]) return;
      seenEdges[key] = 1;
      const b = locDef(wid, bid);
      if(!b) return;
      const pb = nodePos(b);
      const both = !!ws.discovered[a.id] && !!ws.discovered[bid];
      lines += '<line x1="' + pa.x + '" y1="' + pa.y + '" x2="' + pb.x + '" y2="' + pb.y + '" stroke="' + (both ? '#b9a57f' : '#e3d8c4') + '" stroke-width="1.2" vector-effect="non-scaling-stroke"/>';
    });
  });
  const nodesHtml = def.locations.map(loc => {
    const p = nodePos(loc);
    const row = ws.discovered[loc.id];
    const adj = !!(curLoc && curLoc.links.indexOf(loc.id) >= 0);
    const cls = ['v10-node'];
    if(!row) cls.push('fog'); else if(row.visited) cls.push('vis');
    if(!row && adj) cls.push('adj');
    if(loc.id === curLocId) cls.push('cur');
    const dis = !row && !adj ? ' disabled' : '';
    let inner = '';
    if(row){
      const mark = (loc.portal ? '◈' : '') + (loc.dungeonId ? '⚔' : '') + (row.cleared ? '★' : '');
      inner = '<b>' + esc(mark + loc.name) + '</b><small>' + esc(loc.type + '·危' + loc.danger) + '</small>';
    } else if(adj){
      inner = '<b>迷雾</b><small>点击探路</small>';
    } else {
      inner = '<b>?</b><small>未探明</small>';
    }
    return '<button type="button" class="' + cls.join(' ') + '" data-v10="mapLoc" data-id="' + esc(loc.id) + '" style="left:' + p.x + '%;top:' + p.y + '%"' + dis + ' title="' + esc(row ? loc.name + '：' + loc.desc : '未探明地点') + '">' + inner + '</button>';
  }).join('');
  let selected = uiLoc && ws.discovered[uiLoc] ? uiLoc : curLocId;
  let detailHtml = '';
  if(selected){
    const loc = locDef(wid, selected);
    const row = ws.discovered[selected];
    if(loc && row){
      const isCur = selected === curLocId;
      const curIsPortal = !!(curLoc && curLoc.portal && ws.portals.indexOf(curLoc.id) >= 0);
      const adj = !!(curLoc && curLoc.links.indexOf(selected) >= 0);
      const btns = [];
      if(!isCur && adj) btns.push('<button type="button" class="v10-btn primary" data-v10="mapTravel" data-id="' + esc(loc.id) + '">前往此处</button>');
      if(loc.portal && ws.portals.indexOf(loc.id) < 0) btns.push('<button type="button" class="v10-btn" data-v10="mapPortal" data-id="' + esc(loc.id) + '">激活传送阵（' + (loc.type === '仙城' ? '免费' : '25 灵石') + '）</button>');
      if(!isCur && loc.portal && curIsPortal && ws.portals.indexOf(loc.id) >= 0) btns.push('<button type="button" class="v10-btn" data-v10="mapTeleport" data-id="' + esc(loc.id) + '">传送至此</button>');
      if(isCur){
        btns.push('<button type="button" class="v10-btn primary" data-v10="mapExploreSafe" data-id="' + esc(loc.id) + '">稳健探索</button>');
        btns.push('<button type="button" class="v10-btn" data-v10="mapExploreBold" data-id="' + esc(loc.id) + '">冒险深入</button>');
        if(loc.type === '仙城') btns.push('<button type="button" class="v10-btn" data-v10="mapRest" data-id="' + esc(loc.id) + '">休整（5 灵石）</button>');
        if(loc.type === '黑市'){
          btns.push('<button type="button" class="v10-btn" data-v10="mapMarket" data-kind="key" data-id="' + esc(loc.id) + '">黑市买钥匙（45）</button>');
          btns.push('<button type="button" class="v10-btn" data-v10="mapMarket" data-kind="fragment" data-id="' + esc(loc.id) + '">黑市买残图（35）</button>');
          btns.push('<button type="button" class="v10-btn" data-v10="mapMarket" data-kind="appraise" data-id="' + esc(loc.id) + '">黑市大师鉴定（30）</button>');
          btns.push('<button type="button" class="v10-btn" data-v10="mapMarket" data-kind="treasure" data-id="' + esc(loc.id) + '">黑市淘奇藏（60）</button>');
        }
      }
      if(loc.dungeonId){
        const dg = dungeonDef(loc.dungeonId);
        if(dg) btns.push('<button type="button" class="v10-btn" data-v10="mapDungeon" data-id="' + esc(dg.id) + '">进入副本·' + esc(dg.name) + '</button>');
      }
      const hbs = HIDDEN_BOSSES.filter(hb => hb.worldId === wid && hb.locId === loc.id && e.challenges.hiddenBoss.found[hb.id] && !e.challenges.hiddenBoss.defeated[hb.id]);
      hbs.forEach(hb => {
        btns.push('<button type="button" class="v10-btn warn" data-v10="bossFight" data-id="' + esc(hb.id) + '">挑战隐藏首领·' + esc(hb.name) + '</button>');
        btns.push('<button type="button" class="v10-btn" data-v10="bossSmart" data-id="' + esc(hb.id) + '">智取·' + esc(hb.name) + '（' + (20 + hb.danger * 5) + ' 灵石）</button>');
      });
      const dangerDelta = Math.round(num(ws.locMods[selected] && ws.locMods[selected].dangerDelta, 0));
      const dangerNow = clamp(loc.danger + dangerDelta, 1, 7);
      detailHtml = '<div class="v10-card"><div class="v10-card-head"><b>' + esc(loc.name) + (loc.id === curLocId ? ' · 当前' : '') + '</b><span>' + esc(loc.type) + ' · 危险 ' + dangerNow + '</span></div>' +
        '<div class="v10-note">' + esc(loc.desc) + '</div>' +
        '<div class="v10-meta">环境：' + esc((worldDef(wid) || {}).rule || '') + ' · 资源：' + esc(loc.resource) + ' · 险情：' + esc(loc.hazard) + '</div>' +
        '<div class="v10-meta">状态：' + (row.visited ? '已到访' : '已探明未到访') + (row.explored ? ' · 已探索' : '') + (row.cleared ? ' · 已清空' : '') + (row.opened ? ' · 暗门已开' : '') + (ws.portals.indexOf(loc.id) >= 0 ? ' · 传送阵已激活' : '') + '</div>' +
        (btns.length ? '<div class="v10-actions">' + btns.join('') + '</div>' : '') +
        '</div>';
    }
  }
  const logHtml = ws.log.slice(-6).reverse().map(row => '<div class="v10-row"><b>' + esc(row.text) + '</b><span>第 ' + row.at + ' 月</span></div>').join('') || '<div class="v10-note">尚无探索记录。</div>';
  return '<div class="v10-chips">' + chips + '</div>' +
    '<div class="v10-card"><div class="v10-card-head"><b>' + esc(def.name) + '</b><span>' + esc(def.type) + ' · 危险 ' + def.danger + '</span></div>' +
      '<div class="v10-note">' + esc(def.law) + '</div>' +
      '<div class="v10-note">环境规则「' + esc(def.rule) + '」：' + esc(def.ruleDesc) + '</div>' +
      '<div class="v10-meta">资源：' + esc(def.resources.join('、')) + ' · 险情：' + esc(def.hazards.join('、')) + '</div>' +
      modHtml + changeHtml + rewardHtml + legacyHtml +
    '</div>' +
    '<div class="v10-map" data-v10map="' + esc(wid) + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' + nodesHtml + '</div>' +
    '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="openWorlds">进入诸天行旅</button></div>' +
    '<div class="v10-legend">点迷雾探路 · 点相邻地点赶路 · 点当前地点查看探索与休整 · ◈传送阵 ⚔副本 ★已清空</div>' +
    detailHtml +
    '<div class="v10-card"><div class="v10-card-head"><b>探索记录</b><span>近 6 条</span></div>' + logHtml + '</div>';
}
function secretMapHtml(run){
  if(!run || !run.map) return '';
  const map = run.map;
  const layers = map.layers || [];
  const avail = availableSecretNodes(run);
  const curId = map.current || 'entry';
  const rowY = [14, 38, 62, 86];
  const colX = { 0:16, 1:50, 2:84 };
  let lines = '';
  const nodePosMap = {};
  layers.forEach((row, li) => row.forEach((id, ci) => {
    const n = map.nodes[id];
    const cols = row.length;
    const x = cols === 1 ? 50 : (cols === 2 ? (ci === 0 ? 28 : 72) : colX[ci]);
    nodePosMap[id] = { x, y:rowY[li] };
  }));
  const entryPos = { x:50, y:2 };
  arr(map.edges.entry).forEach(id => {
    const p = nodePosMap[id]; if(!p) return;
    lines += '<line x1="' + entryPos.x + '" y1="' + entryPos.y + '" x2="' + p.x + '" y2="' + p.y + '" stroke="#d8c9ac" stroke-width="1.1" vector-effect="non-scaling-stroke"/>';
  });
  Object.keys(map.edges || {}).forEach(from => {
    const fp = nodePosMap[from]; if(!fp) return;
    arr(map.edges[from]).forEach(to => {
      const tp = nodePosMap[to]; if(!tp) return;
      const activeEdge = from === curId && avail.indexOf(to) >= 0;
      lines += '<line x1="' + fp.x + '" y1="' + fp.y + '" x2="' + tp.x + '" y2="' + tp.y + '" stroke="' + (activeEdge ? '#b78a3d' : '#e0d4bf') + '" stroke-width="' + (activeEdge ? '1.8' : '1.1') + '" vector-effect="non-scaling-stroke"/>';
    });
  });
  const nodesHtml = layers.map((row, li) => row.map((id, ci) => {
    const n = map.nodes[id]; if(!n) return '';
    const p = nodePosMap[id];
    const isCur = id === curId;
    const isAvail = avail.indexOf(id) >= 0 && !run.pending && !run.coreFound && !run.failed;
    const cls = ['v10-snode'];
    if(n.visited) cls.push('done');
    if(isCur) cls.push('cur');
    if(isAvail) cls.push('avail');
    if(!n.visited && !isAvail) cls.push('locked');
    const label = n.visited || isAvail ? (n.icon + ' ' + n.title) : (li <= 2 ? n.icon + ' 未至' : n.icon + ' 首领');
    const sub = n.visited ? (n.resolved ? '已过' : '当前') : isAvail ? '可前往' : (li === 3 ? '镇守' : '未至');
    const tag = isAvail ? 'button' : 'div';
    const attr = isAvail ? ' type="button" data-v10="secretNode" data-id="' + esc(id) + '"' : '';
    return '<' + tag + attr + ' class="' + cls.join(' ') + '" style="left:' + p.x + '%;top:' + p.y + '%" title="' + esc(n.title + '：' + n.text) + '"><b>' + esc(label) + '</b><small>' + esc(sub) + '</small></' + tag + '>';
  }).join('')).join('');
  return '<div class="v10-secmap" data-v10secretmap="1"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' + nodesHtml + '</div>';
}
function secretRunHtml(s, run){
  const e = ensure(s);
  const abilities = arr(run.abilities).filter(a => !a.used);
  const abilityHtml = abilities.length ? abilities.map(a => '<span class="v10-tag" title="' + esc(a.desc) + '">' + esc(a.name) + '</span>').join('') : '<span class="v10-note">暂无临时能力</span>';
  let html = '<div class="v10-card"><div class="v10-card-head"><b>' + esc(run.realmName || '秘境') + '</b><span>第 ' + Math.max(0, Math.round(num(run.depth, 0))) + ' / ' + Math.max(1, Math.round(num(run.maxDepth, 4))) + ' 层</span></div>' +
    '<div class="v10-meta">' + esc(run.type || '秘境') + ' · ' + esc(run.rule || '') + ' · 危险 ' + esc(String(run.danger || 1)) + ' · ' + esc(worldName(run.worldId)) + ' · 气血 ' + Math.round(num(s.hp, 100)) + '</div>' +
    '<div class="v10-note">临时能力：</div><div>' + abilityHtml + '</div>';
  if(run.ally && !run.ally.betrayed){
    html += '<div class="v10-pend"><div class="v10-card-head"><b>临时盟友：' + esc(run.ally.name) + '</b><span>战力 +' + pct(run.ally.power) + ' · 忠诚 ' + Math.round(num(run.ally.loyalty, 50)) + '</span></div>' +
      '<div class="v10-note">盟友会在首领战助你一臂之力，但忠诚过低时也可能反噬。</div>' +
      '<div class="v10-actions"><button type="button" class="v10-btn warn" data-v10="secretBetray">背叛盟友（夺宝，心魔 +3）</button></div></div>';
  }
  if(run.rival){
    html += '<div class="v10-pend"><div class="v10-card-head"><b>夺宝对手：' + esc(run.rival.name) + '</b><span>实力 ' + esc(String(run.rival.power || 1)) + '</span></div>' +
      '<div class="v10-note">「' + esc(run.rival.name) + '」横在前面：『这件宝物，归我了！』</div>' +
      '<div class="v10-actions">' +
        '<button type="button" class="v10-btn primary" data-v10="secretSeize">抢他的宝！</button>' +
        '<button type="button" class="v10-btn" data-v10="secretRivalShare">平分宝物</button>' +
        '<button type="button" class="v10-btn" data-v10="secretRivalAlly">化敌为友</button>' +
      '</div></div>';
  }
  html += secretMapHtml(run);
  if(run.pending && run.pending.options && run.pending.options.length){
    const node = run.map && run.map.nodes[run.pending.nodeId];
    html += '<div class="v10-pend"><div class="v10-card-head"><b>' + esc(node ? node.title : '当前房间') + '</b><span>' + esc(node ? node.kind : '') + '</span></div>' +
      '<div class="v10-note">' + esc(node ? node.text : '') + '</div>' +
      run.pending.options.map((o, i) => '<button type="button" class="v10-pend-opt" data-v10="secretOpt" data-i="' + i + '">' + esc(o.label) + '<small>' + esc(o.hint || '') + '</small></button>').join('') +
      '</div>';
  }
  if(run.coreFound){
    html += '<div class="v10-pend"><div class="v10-card-head"><b>核心传承已现</b><span>可接下或离开</span></div>' +
      '<div class="v10-note">首领已伏诛，秘境核心在石台上缓缓旋转。接下传承可获上古传承，或见好就收带走已得宝物。</div>' +
      '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="secretInherit">接下核心传承</button>' +
      '<button type="button" class="v10-btn" data-v10="secretLeave">见好就收</button></div></div>';
  }
  html += '<div class="v10-actions">' +
    (run.coreFound ? '' : '<button type="button" class="v10-btn warn" data-v10="secretLeave">中途撤离（保留已得宝物）</button>') +
    '</div>';
  const found = arr(run.found).slice(-10).reverse();
  html += '<div class="v10-card"><div class="v10-card-head"><b>本次已得</b><span>' + found.length + ' 件</span></div>' +
    (found.length ? found.map(x => '<span class="v10-tag">' + esc(x.name) + ' · 值 ' + esc(String(x.value || 0)) + '</span>').join('') : '<div class="v10-note">尚无收获。</div>') + '</div>';
  html += '</div>';
  return html;
}
function secretTabHtml(s, e){
  const c = window.V9Secret && typeof V9Secret.openList === 'function' ? V9Secret.openList(s) : [];
  const now = nowMonth(s);
  const run = secretRun(s);
  let html = '';
  if(run && run.map) html += '<h3 class="v9-h" style="margin:2px 0;font-size:13px">正在探索 · 肉鸽秘境</h3>' + secretRunHtml(s, run);
  html += '<div class="v10-card"><div class="v10-card-head"><b>开启中的秘境</b><span>分支路线 · 临时能力 · 可撤离</span></div>';
  if(c.length){
    html += c.map(r => {
      const left = Math.max(0, num(r.closeAt, now) - now);
      return '<div class="v10-row"><b>' + esc(r.name) + '<br><small class="v10-meta">' + esc(r.type || '') + ' · ' + esc(r.rule || '') + ' · ' + esc(r.worldName || '') + ' · 危险 ' + esc(String(r.danger || 1)) + ' · 剩 ' + left + ' 月' + (r.taken ? ' · 已入' : '') + '</small></b>' +
        '<span>' + (r.taken ? '已入' : '<button type="button" class="v10-btn primary" data-v10="secretEnter" data-id="' + esc(r.id) + '">进入</button>') + '</span></div>';
    }).join('');
  } else {
    html += '<div class="v10-note">此刻没有开启的秘境，可在诸天探索中触发「秘境降临」世界事件，或等待月度刷新。</div>';
  }
  html += '</div>';
  const hist = arr(e.secret.history).slice(0, 6);
  html += '<div class="v10-card"><div class="v10-card-head"><b>秘境记录</b><span>通关 ' + e.secret.stats.clears + ' · 撤离 ' + e.secret.stats.retreats + ' · 失败 ' + e.secret.stats.fails + '</span></div>' +
    (hist.length ? hist.map(r => '<div class="v10-row"><b>' + esc(r.realmName) + ' · ' + esc(({ inherit:'传承', clear:'通关', retreat:'撤离', fail:'失败' })[r.kind] || r.kind) + '</b><span>' + esc(r.found.join('、') || '无所得') + '</span></div>').join('') : '<div class="v10-note">还没有秘境记录。</div>') +
    '</div>';
  return html;
}
function dungeonTabHtml(s, e){
  const active = e.dungeons.active;
  let html = '';
  if(active){
    const def = dungeonDef(active.dungeonId);
    if(def){
      const atBoss = active.stage >= def.stages.length;
      const ready = atBoss && hiddenReady(s, active, def);
      html += '<div class="v10-pend"><div class="v10-card-head"><b>' + esc(def.name) + ' · 进行中</b><span>' + (atBoss ? '首领前' : '机关 ' + (active.stage + 1) + '/' + def.stages.length) + '</span></div>' +
        '<div class="v10-note">' + esc(def.story) + '</div>';
      if(!atBoss){
        const stage = def.stages[active.stage];
        html += '<div class="v10-card" style="margin-top:7px"><div class="v10-card-head"><b>' + esc(stage.name) + '</b><span>' + esc(stage.mechanic) + '</span></div>' +
          '<div class="v10-note">' + esc(stage.mechanicDesc) + '</div>' +
          '<div class="v10-note" style="margin-top:4px">' + esc(stage.text) + '</div>' +
          stage.choices.map(ch => '<button type="button" class="v10-pend-opt" data-v10="dungeonChoice" data-id="' + esc(ch.id) + '">' + esc(ch.label) + '<small>' + esc(ch.hint || '') + '</small></button>').join('') +
          '</div>';
      } else {
        html += '<div class="v10-card" style="margin-top:7px"><div class="v10-card-head"><b>首领：' + esc(def.boss.name) + '</b><span>危险 ' + def.danger + '</span></div>' +
          '<div class="v10-note">' + esc(def.boss.desc) + '</div>' +
          '<div class="v10-meta">机制「' + esc(def.boss.mechanic) + '」：' + esc(def.boss.mechanicDesc) + '</div>' +
          '<div class="v10-meta">隐藏通关条件：' + esc(def.hiddenClear.desc) + '（' + (ready ? '已满足' : '未满足') + '）</div>' +
          '<div class="v10-actions">' +
            '<button type="button" class="v10-btn primary" data-v10="dungeonFight">决战首领</button>' +
            '<button type="button" class="v10-btn" data-v10="dungeonHidden"' + (ready ? '' : ' disabled') + '>隐藏通关</button>' +
            '<button type="button" class="v10-btn warn" data-v10="dungeonRetreat">撤离副本</button>' +
          '</div></div>';
      }
      if(!atBoss) html += '<div class="v10-actions"><button type="button" class="v10-btn warn" data-v10="dungeonRetreat">撤离副本（保留已得物品）</button></div>';
      html += '<div class="v10-meta">隐藏通关线索：' + esc(def.hiddenClear.hint) + ' · 正确机关 ' + active.correct + '/' + def.stages.length + '</div></div>';
    }
  }
  const list = dungeonData() ? dungeonData().dungeons : [];
  html += '<div class="v10-card"><div class="v10-card-head"><b>大型特色副本</b><span>' + list.length + ' 座 · 独立机制与隐藏通关</span></div>';
  html += list.map(def => {
    const cleared = e.dungeons.cleared[def.id];
    const ws = worldState(e, def.worldId);
    const discovered = !!ws.discovered[def.locId];
    const loc = locDef(def.worldId, def.locId);
    const btn = active
      ? '<button type="button" class="v10-btn" disabled>副本进行中</button>'
      : (discovered ? '<button type="button" class="v10-btn primary" data-v10="dungeonEnter" data-id="' + esc(def.id) + '">进入副本</button>' : '<button type="button" class="v10-btn" disabled>需先探明入口</button>');
    return '<div class="v10-row" style="display:block"><div class="v10-card-head"><b>' + esc(def.glyph + ' ' + def.name) + '</b><span>' + esc(worldName(def.worldId)) + ' · 危 ' + def.danger + (cleared ? ' · 已通关' + (cleared.hidden ? '·隐藏' : '') : '') + '</span></div>' +
      '<div class="v10-meta">' + esc(def.subtitle) + ' · 入口：' + esc(loc ? loc.name : def.locId) + ' · 机制：' + esc(def.mechanics.join('、')) + '</div>' +
      '<div class="v10-note">' + esc(def.story) + '</div>' +
      '<div class="v10-meta">隐藏通关：' + esc(def.hiddenClear.hint) + '</div>' +
      '<div class="v10-actions">' + btn + '</div></div>';
  }).join('');
  html += '</div>';
  const hist = arr(e.dungeons.history).slice(0, 5);
  if(hist.length){
    html += '<div class="v10-card"><div class="v10-card-head"><b>副本记录</b><span>近 5 条</span></div>' +
      hist.map(r => '<div class="v10-row"><b>' + esc(r.name) + (r.hidden ? ' · 隐藏通关' : r.win ? ' · 通关' : r.retreat ? ' · 撤离' : ' · 失败') + '</b><span>第 ' + r.at + ' 月</span></div>').join('') + '</div>';
  }
  return html;
}
function treasureTabHtml(s, e){
  const b = bonuses(s);
  const col = e.collection;
  let html = '<div class="v10-card"><div class="v10-card-head"><b>奇藏加成</b><span>鉴定并参悟后生效</span></div><div>' +
    '<span class="v10-tag">战斗 +' + pct(b.combat) + '</span>' +
    '<span class="v10-tag">探索 +' + pct(b.explore) + '</span>' +
    '<span class="v10-tag">经济 +' + pct(b.economy) + '</span>' +
    '<span class="v10-tag">炼丹 +' + pct(b.alchemy) + '</span>' +
    '<span class="v10-tag">神兵 +' + pct(b.armory) + '</span>' +
    '<span class="v10-tag">修炼 +' + pct(b.cult) + '</span>' +
    '<span class="v10-tag">寻宝 +' + pct(b.find) + '</span>' +
    '<span class="v10-tag">减伤 ' + pct(b.dangerReduce) + '</span>' +
    '<span class="v10-tag">疗伤 +' + pct(b.heal) + '</span>' +
    '</div></div>';
  const sets = setProgress(s);
  html += '<div class="v10-card"><div class="v10-card-head"><b>套装共鸣</b><span>' + sets.filter(x => x.active).length + ' / ' + sets.length + ' 套激活</span></div>' +
    sets.map(row => {
      const pieces = row.pieces.map(p => (p.identified ? '✓' : p.owned ? '待鉴定' : '○') + p.name).join(' · ');
      return '<div class="v10-row" style="display:block"><b>' + esc(row.name) + ' <small class="v10-meta">' + row.owned + '/' + row.total + (row.active ? ' · 已激活' : '') + '</small></b>' +
        '<div class="v10-meta">' + esc(pieces) + '</div>' +
        '<div class="v10-note">' + esc(row.bonusDesc) + '</div>' +
        (row.active && !row.claimed ? '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="setClaim" data-id="' + esc(row.id) + '">领取共鸣奖励</button></div>' : '') +
        '</div>';
    }).join('') + '</div>';
  const maps = treasureData() ? treasureData().maps : [];
  html += '<div class="v10-card"><div class="v10-card-head"><b>藏宝图与遗迹解密</b><span>4 片残图拼合 · 解谜 · 发掘</span></div>' +
    maps.map(m => {
      const have = arr(col.fragments[m.id]);
      const row = col.maps[m.id] || {};
      let btn = '';
      if(have.length >= 4 && !row.assembled) btn = '<button type="button" class="v10-btn primary" data-v10="mapAssemble" data-id="' + esc(m.id) + '">拼合残图</button>';
      else if(row.assembled && !row.solved){
        btn = '<div class="v10-note" style="margin-top:4px">' + esc(m.puzzle.question) + '</div>' + m.puzzle.options.map((op, i) =>
          '<button type="button" class="v10-pend-opt" data-v10="mapSolve" data-id="' + esc(m.id) + '" data-ans="' + i + '">' + esc(op) + '</button>').join('');
      } else if(row.solved && !row.excavated) btn = '<button type="button" class="v10-btn primary" data-v10="mapExcavate" data-id="' + esc(m.id) + '">按图发掘隐藏宝藏</button>';
      else if(row.excavated) btn = '<div class="v10-meta">已掘出隐藏宝藏</div>';
      return '<div class="v10-row" style="display:block"><b>' + esc(m.name) + ' <small class="v10-meta">残片 ' + have.length + '/4 · ' + esc(worldName(m.worldId)) + '</small></b>' +
        '<div class="v10-meta">' + esc(m.desc) + '</div>' +
        (have.length ? '<div class="v10-meta">已得：' + esc(have.map(i => m.fragments[i].name).join('、')) + '</div>' : '') +
        btn + '</div>';
    }).join('') + '</div>';
  const order = col.order.slice().reverse();
  html += '<div class="v10-card"><div class="v10-card-head"><b>奇藏库</b><span>' + order.length + ' 种 · 共 ' + Object.keys(col.items).reduce((n, id) => n + num(col.items[id].count, 0), 0) + ' 件</span></div>';
  if(!order.length) html += '<div class="v10-note">还没有奇藏。去地图探索、秘境、副本或世界事件中寻宝吧。</div>';
  html += order.map(id => {
    const item = itemDef(id); const row = col.items[id];
    if(!item || !row) return '';
    const btns = [];
    if(!row.identified){
      btns.push('<button type="button" class="v10-btn" data-v10="treasureIdentifySelf" data-id="' + esc(id) + '">自己鉴定（10 灵石）</button>');
      btns.push('<button type="button" class="v10-btn" data-v10="treasureIdentifyMaster" data-id="' + esc(id) + '">大师鉴定（40 灵石）</button>');
    } else {
      if(item.category === '古代传承' && !row.learned) btns.push('<button type="button" class="v10-btn primary" data-v10="treasureLearn" data-id="' + esc(id) + '">参悟传承</button>');
      if(item.category === '奇物' || item.category === '遗物') btns.push('<button type="button" class="v10-btn" data-v10="treasureSell" data-id="' + esc(id) + '">出售</button>');
      if(item.category === '神秘钥匙' && item.opens) btns.push('<button type="button" class="v10-btn primary" data-v10="treasureUseKey" data-id="' + esc(id) + '">使用钥匙</button>');
    }
    const status = item.category === '古代传承' ? (row.learned ? '已参悟' : row.identified ? '已鉴定' : '待鉴定') : (row.identified ? '已鉴定' : '待鉴定');
    return '<div class="v10-row" style="display:block"><div class="v10-card-head"><b>' + esc(item.name) + ' ×' + row.count + '</b><span>' + esc(item.category) + ' · ' + esc(status) + '</span></div>' +
      '<div class="v10-meta">' + esc(item.desc) + '</div>' +
      '<div class="v10-meta">' + (item.category === '神秘钥匙' && item.opens ? esc(item.opens.desc || '') : esc(effectText(item.effect) || '特殊奇藏')) + '</div>' +
      (btns.length ? '<div class="v10-actions">' + btns.join('') + '</div>' : '') + '</div>';
  }).join('');
  html += '</div>';
  return html;
}
function eventsTabHtml(s, e){
  const now = nowMonth(s);
  let html = '<div class="v10-card"><div class="v10-card-head"><b>正在发生的世界事件</b><span>' + e.events.active.length + ' 场</span></div>';
  if(!e.events.active.length) html += '<div class="v10-note">此刻诸天平静。世界事件会随月度推进自然爆发。</div>';
  html += e.events.active.map(ev => {
    const left = Math.max(0, num(ev.endsAt, now) - now);
    const acts = [['participate','参与','primary'],['observe','旁观',''],['stop','阻止','warn'],['profit','趁机获利','']];
    return '<div class="v10-pend"><div class="v10-card-head"><b>' + esc(ev.icon + ' ' + ev.name) + '</b><span>剩 ' + left + ' 月</span></div>' +
      '<div class="v10-meta">' + esc(ev.worldName) + ' · ' + esc(ev.locName) + ' · 进度 ' + ev.progress + '/' + ev.target + '</div>' +
      '<div class="v10-bar"><i style="width:' + Math.min(100, Math.round(ev.progress / Math.max(1, ev.target) * 100)) + '%"></i></div>' +
      '<div class="v10-note">' + esc(ev.desc) + '</div>' +
      '<div class="v10-actions">' + acts.map(a =>
        '<button type="button" class="v10-btn ' + a[2] + '" data-v10="eventAct" data-id="' + esc(ev.id) + '" data-action="' + a[0] + '"' + (ev.acted[a[0]] ? ' disabled' : '') + '>' + a[1] + (ev.acted[a[0]] ? '（已做）' : '') + '</button>').join('') + '</div>' +
      (ev.log.length ? '<div class="v10-meta">' + esc(ev.log[ev.log.length - 1].text) + '</div>' : '') + '</div>';
  }).join('');
  html += '</div>';
  const hist = arr(e.events.history).slice(0, 6);
  html += '<div class="v10-card"><div class="v10-card-head"><b>事件余波与变迁</b><span>结束后留下真实变化</span></div>' +
    (hist.length ? hist.map(h => '<div class="v10-row" style="display:block"><b>' + esc(h.name) + ' · ' + esc(h.worldName) + ' · ' + (h.outcome === 'stopped' ? '已阻止' : '已落幕') + '</b>' +
      '<div class="v10-meta">' + esc(h.text || (h.changes && h.changes[0]) || '') + '</div></div>').join('') : '<div class="v10-note">还没有事件记录。</div>') +
    '</div>';
  return html;
}
function challengeTabHtml(s, e){
  const ch = e.challenges;
  const t = ch.tower, escp = ch.escape, sv = ch.survival;
  let html = '';
  html += '<div class="v10-card"><div class="v10-card-head"><b>无尽试炼塔</b><span>最高 ' + t.best + ' 层 · 通关 ' + t.clears + ' 次</span></div>' +
    '<div class="v10-note">每层奖励只在刷新最高层时全额发放，重复刷低层只给少量灵石，避免无限刷奖。</div>' +
    (t.run
      ? '<div class="v10-meta">当前第 ' + Math.round(num(t.run.floor, 1)) + ' 层 · 累计奖励 ' + Math.round(num(t.run.rewards, 0)) + ' 灵石</div><div class="v10-actions">' +
        '<button type="button" class="v10-btn primary" data-v10="towerFight">迎战</button>' +
        '<button type="button" class="v10-btn" data-v10="towerSmart">智取（' + (18 + Math.round(num(t.run.floor, 1)) * 3) + ' 灵石）</button>' +
        '<button type="button" class="v10-btn warn" data-v10="towerRetreat">退出</button></div>'
      : '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="towerStart">进入试炼塔</button></div>') + '</div>';
  html += '<div class="v10-card"><div class="v10-card-head"><b>限时逃生</b><span>最佳 ' + escp.best + ' · 通关 ' + escp.clears + ' 次</span></div>' +
    '<div class="v10-note">五息之内冲出崩坏禁地。稳妥路线必定成功，贪快路线收益更高但可能失手；低境界可靠稳健路线过关。</div>' +
    (escp.active
      ? '<div class="v10-meta">第 ' + Math.round(num(escp.active.round, 0)) + ' / ' + escp.active.maxRounds + ' 息 · 进度 ' + escp.active.progress + '/' + escp.active.target + '</div><div class="v10-actions">' +
        '<button type="button" class="v10-btn primary" data-v10="escapeStep" data-i="0">稳走密道（+1）</button>' +
        '<button type="button" class="v10-btn" data-v10="escapeStep" data-i="1">抢走捷径（+2）</button>' +
        '<button type="button" class="v10-btn" data-v10="escapeStep" data-i="2">冒险冲关（+3）</button>' +
        '<button type="button" class="v10-btn warn" data-v10="escapeRetreat">放弃</button></div>'
      : '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="escapeStart">开始限时逃生</button></div>') + '</div>';
  html += '<div class="v10-card"><div class="v10-card-head"><b>极限生存</b><span>最佳 ' + sv.best + ' 分 · 通关 ' + sv.clears + ' 次</span></div>' +
    '<div class="v10-note">五波灾劫，稳守与采药可保命，伏击高分但可能失手。</div>' +
    (sv.active
      ? '<div class="v10-meta">第 ' + Math.round(num(sv.active.wave, 0)) + ' / ' + sv.active.maxWaves + ' 波 · 得分 ' + Math.round(num(sv.active.score, 0)) + '</div><div class="v10-actions">' +
        '<button type="button" class="v10-btn primary" data-v10="survivalGuard">稳守</button>' +
        '<button type="button" class="v10-btn" data-v10="survivalForage">采药回气</button>' +
        '<button type="button" class="v10-btn" data-v10="survivalAmbush">伏击（高分）</button>' +
        '<button type="button" class="v10-btn warn" data-v10="survivalRetreat">退出</button></div>'
      : '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="survivalStart">开始极限生存</button></div>') + '</div>';
  const foundBosses = HIDDEN_BOSSES.filter(hb => ch.hiddenBoss.found[hb.id]);
  html += '<div class="v10-card"><div class="v10-card-head"><b>隐藏首领</b><span>已发现 ' + foundBosses.length + ' / ' + HIDDEN_BOSSES.length + '</span></div>';
  if(!foundBosses.length) html += '<div class="v10-note">探明并到访各界的隐藏洞府、禁地或深渊，可能会发现隐藏首领。</div>';
  html += foundBosses.map(hb => {
    const done = ch.hiddenBoss.defeated[hb.id];
    const loc = locDef(hb.worldId, hb.locId);
    return '<div class="v10-row" style="display:block"><div class="v10-card-head"><b>' + esc(hb.name) + '</b><span>' + esc(worldName(hb.worldId)) + ' · ' + esc(loc ? loc.name : hb.locId) + '</span></div>' +
      '<div class="v10-meta">' + esc(hb.desc) + ' · 机制：' + esc(hb.mechanic) + '</div>' +
      (done ? '<div class="v10-meta">已击败（' + (done.mode === 'smart' ? '智取' : '力战') + '）</div>' :
        '<div class="v10-actions"><button type="button" class="v10-btn warn" data-v10="bossFight" data-id="' + esc(hb.id) + '">直接挑战</button>' +
        '<button type="button" class="v10-btn primary" data-v10="bossSmart" data-id="' + esc(hb.id) + '">智取（' + (20 + hb.danger * 5) + ' 灵石）</button></div>') + '</div>';
  }).join('');
  html += '</div>';
  const worlds = worldIds().map(id => {
    const wd = worldDef(id); const prog = worldProgress(s, id);
    return '<div class="v10-row"><b>' + esc(wd ? wd.name : id) + '</b><span>' + prog.visited + '/' + prog.total + (prog.claimed ? ' · 已领全图奖励' : (prog.visited >= prog.total && prog.discovered >= prog.total ? ' · 可领取' : '')) +
      (!prog.claimed && prog.visited >= prog.total && prog.discovered >= prog.total ? ' <button type="button" class="v10-btn primary" data-v10="mapRewardClaim" data-id="' + esc(id) + '">领取</button>' : '') + '</span></div>';
  }).join('');
  html += '<div class="v10-card"><div class="v10-card-head"><b>全地图探索奖励</b><span>走遍一界全部地点可领</span></div>' + worlds + '</div>';
  return html;
}
function achieveTabHtml(s, e){
  const st = e.stats;
  let html = '<div class="v10-card"><div class="v10-card-head"><b>探索统计</b><span>纯记录，不重置</span></div>' +
    '<div class="v10-meta">发现地点 ' + st.locationsDiscovered + ' · 到访 ' + st.locationsVisited + ' · 探索 ' + st.locationsExplored + ' · 秘境通关 ' + st.secretClears + ' · 副本通关 ' + st.dungeonsCleared + ' · 奇藏 ' + st.treasuresFound + ' · 事件参与 ' + st.eventsJoined + ' · 首领 ' + st.bossesDefeated + '</div></div>';
  html += '<div class="v10-card"><div class="v10-card-head"><b>探索成就</b><span>' + Object.keys(e.achievements.unlocked).length + ' / ' + ACH_DEFS.length + '</span></div>';
  html += ACH_DEFS.map(def => {
    const row = e.achievements.unlocked[def.id];
    const rw = def.reward || {};
    const rwText = [rw.stones ? '灵石 +' + rw.stones : '', rw.insight ? '悟性 +' + rw.insight : ''].filter(Boolean).join('、');
    return '<div class="v10-row" style="display:block"><div class="v10-card-head"><b>' + esc(def.name) + '</b><span>' + (row ? (row.claimed ? '已领取' : '已达成') : '未达成') + '</span></div>' +
      '<div class="v10-meta">' + esc(def.desc) + ' · 奖励：' + esc(rwText || '荣誉') + '</div>' +
      (row && !row.claimed ? '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="achClaim" data-id="' + esc(def.id) + '">领取奖励</button></div>' : '') + '</div>';
  }).join('');
  html += '</div>';
  return html;
}
function panelHtml(s, tab){
  if(typeof s === 'string' && tab === undefined){ tab = s; s = null; }
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return '';
  ensureStyles();
  const cur = tab && TABS.some(t => t[0] === tab) ? tab : (uiTab || 'map');
  let body = '';
  try {
    if(cur === 'map') body = mapTabHtml(s, e);
    else if(cur === 'secret') body = secretTabHtml(s, e);
    else if(cur === 'dungeon') body = dungeonTabHtml(s, e);
    else if(cur === 'treasure') body = treasureTabHtml(s, e);
    else if(cur === 'events') body = eventsTabHtml(s, e);
    else if(cur === 'challenge') body = challengeTabHtml(s, e);
    else body = achieveTabHtml(s, e);
  } catch(err){
    body = '<div class="v10-card"><div class="v10-note">面板渲染出错：' + esc(String(err && err.message || err)) + '</div></div>';
  }
  return '<section class="v10-panel" data-v10panel-inner="1">' + summaryHtml(s, e) + tabsHtml(cur) + body + '</section>';
}
function openPanel(tab){
  const s = stateNow();
  if(!s || !s.created) return false;
  const e = ensure(s);
  if(!e) return false;
  if(!worldState(e, e.currentWorldId).current){
    try { enterWorld(s, e.currentWorldId); } catch(_){}
  }
  if(tab && TABS.some(t => t[0] === tab)) uiTab = tab;
  e.discovered = true;
  ensureStyles();
  if(!window.openModal) return false;
  window.openModal(
    '<div class="modal-head"><h2>诸天探索 · 开放世界</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v8-modal-body v10-modal-body" data-v10panel="main">' + panelHtml(s, uiTab) + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起探索</button></div>', false);
  return true;
}
function handleMapNode(s, locId){
  const e = ensure(s);
  const wid = e.currentWorldId;
  const def = locDef(wid, locId);
  if(!def) return fail('此处不在此界');
  const ws = worldState(e, wid);
  const row = ws.discovered[locId];
  if(!row){
    const adj = def.links.some(id => !!ws.discovered[id]);
    if(adj) return scoutLocation(s, locId);
    return fail('此处还在迷雾深处，需先探明相邻地点');
  }
  if(ws.current === locId){ uiLoc = locId; return { ok:true, silent:true, text:'已选中当前地点「' + def.name + '」。' }; }
  const curDef = locDef(wid, ws.current);
  if(curDef && curDef.links.indexOf(locId) >= 0){ uiLoc = locId; return travelTo(s, locId); }
  uiLoc = locId;
  return { ok:true, silent:true, text:'已选中「' + def.name + '」，可从相邻地点前往或使用传送阵。' };
}
function dispatch(s, act, el){
  const id = el.getAttribute('data-id') || '';
  const data = el.getAttribute('data-action') || '';
  if(act === 'tab'){ const t = el.getAttribute('data-tab') || 'map'; if(TABS.some(x => x[0] === t)) uiTab = t; uiLoc = ''; return { ok:true, silent:true }; }
  if(act === 'world'){ uiLoc = ''; return enterWorld(s, id); }
  if(act === 'mapLoc') return handleMapNode(s, id);
  if(act === 'mapScout') return scoutLocation(s, id);
  if(act === 'mapTravel') return travelTo(s, id);
  if(act === 'mapExploreSafe') return exploreLocation(s, id, 'safe');
  if(act === 'mapExploreBold') return exploreLocation(s, id, 'bold');
  if(act === 'mapPortal') return activatePortal(s, id);
  if(act === 'mapTeleport') return teleportTo(s, id);
  if(act === 'mapRest') return restAt(s, id);
  if(act === 'mapMarket') return blackMarketBuy(s, el.getAttribute('data-kind') || 'treasure');
  if(act === 'mapDungeon'){ const r = enterDungeon(s, id); if(r.ok) uiTab = 'dungeon'; return r; }
  if(act === 'mapRewardClaim') return claimWorldReward(s, id);
  if(act === 'legacyClaim') return claimLegacySite(s, id);
  if(act === 'secretEnter'){
    if(!window.V9Secret || typeof V9Secret.enter !== 'function') return fail('秘境系统尚未载入');
    const c = V9Secret.ensure(s);
    const realm = c && arr(c.open).find(r => r.id === id);
    const r = V9Secret.enter(s, id);
    if(r && r.ok && realm){
      const run = c.run;
      if(run && !run.map) buildSecretRun(s, realm, run);
      uiTab = 'secret';
    }
    return r;
  }
  if(act === 'secretNode') return moveSecret(s, id);
  if(act === 'secretOpt'){
    if(!window.V9Secret || typeof V9Secret.explore !== 'function') return fail('秘境系统尚未载入');
    return V9Secret.explore(s, Number(el.getAttribute('data-i')) || 0);
  }
  if(act === 'secretLeave') return window.V9Secret ? V9Secret.leave(s) : fail('秘境系统尚未载入');
  if(act === 'secretInherit') return window.V9Secret ? V9Secret.inherit(s) : fail('秘境系统尚未载入');
  if(act === 'secretSeize') return window.V9Secret ? V9Secret.seize(s) : fail('秘境系统尚未载入');
  if(act === 'secretRivalShare') return secretRivalAction(s, 'share');
  if(act === 'secretRivalAlly') return secretRivalAction(s, 'ally');
  if(act === 'secretBetray') return betraySecret(s);
  if(act === 'dungeonEnter'){ const r = enterDungeon(s, id); if(r.ok) uiTab = 'dungeon'; return r; }
  if(act === 'dungeonChoice') return dungeonChoose(s, id);
  if(act === 'dungeonFight') return dungeonBoss(s, 'fight');
  if(act === 'dungeonHidden') return dungeonBoss(s, 'hidden');
  if(act === 'dungeonRetreat') return dungeonRetreat(s);
  if(act === 'treasureIdentifySelf') return identifyTreasure(s, id, 'self');
  if(act === 'treasureIdentifyMaster') return identifyTreasure(s, id, 'master');
  if(act === 'treasureLearn') return learnInheritance(s, id);
  if(act === 'treasureSell') return sellTreasure(s, id);
  if(act === 'treasureUseKey') return useKey(s, id);
  if(act === 'mapAssemble') return assembleMap(s, id);
  if(act === 'mapSolve') return solveMap(s, id, Number(el.getAttribute('data-ans')));
  if(act === 'mapExcavate') return excavateMap(s, id);
  if(act === 'setClaim') return claimSetReward(s, id);
  if(act === 'eventAct') return eventAction(s, id, data);
  if(act === 'towerStart') return towerStart(s);
  if(act === 'towerFight') return towerStep(s, 'fight');
  if(act === 'towerSmart') return towerStep(s, 'smart');
  if(act === 'towerRetreat') return towerRetreat(s);
  if(act === 'escapeStart') return escapeStart(s);
  if(act === 'escapeStep') return escapeStep(s, Number(el.getAttribute('data-i')) || 0);
  if(act === 'escapeRetreat') return escapeRetreat(s);
  if(act === 'survivalStart') return survivalStart(s);
  if(act === 'survivalGuard') return survivalStep(s, 'guard');
  if(act === 'survivalForage') return survivalStep(s, 'forage');
  if(act === 'survivalAmbush') return survivalStep(s, 'ambush');
  if(act === 'survivalRetreat') return survivalRetreat(s);
  if(act === 'bossFight') return challengeHiddenBoss(s, id, 'fight');
  if(act === 'bossSmart') return challengeHiddenBoss(s, id, 'smart');
  if(act === 'achClaim') return claimAchievement(s, id);
  if(act === 'openWorld'){ openPanel('map'); return { ok:true, silent:true }; }
  if(act === 'openWorlds'){
    const W = worldsBridge();
    if(!W || typeof W.openPanel !== 'function') return fail('诸天行旅尚未载入');
    W.openPanel();
    return { ok:true, silent:true };
  }
  return fail('未知操作');
}
function refreshModal(s, act){
  if(act === 'openWorld' || act === 'openWorlds') return;
  try {
    const main = document.querySelector('#modalRoot [data-v10panel="main"]');
    if(main){
      const top = main.scrollTop;
      main.innerHTML = panelHtml(s, uiTab);
      main.scrollTop = top;
      return;
    }
    const old = document.querySelector('#modalRoot .modal-body[data-v9panel="secret"]');
    if(old && window.V9Secret && typeof V9Secret.panelHtml === 'function'){
      const top = old.scrollTop;
      old.innerHTML = V9Secret.panelHtml(s);
      old.scrollTop = top;
    }
  } catch(_){}
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v10]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault();
  ev.stopPropagation();
  ev.stopImmediatePropagation();
  const s = stateNow();
  if(!s) return;
  const act = el.getAttribute('data-v10') || '';
  let res = null;
  try { res = dispatch(s, act, el); } catch(err){ res = fail(String(err && err.message || err)); }
  if(res && !res.silent){
    const text = res.ok ? (res.text || '') : (res.msg || res.text || '这件事没成');
    if(text) toastSafe(text);
  }
  if(!res || res.ok !== false){
    try { if(window.saveState) saveState(); } catch(_){}
  }
  refreshModal(s, act);
}
function boot(){
  ensureStyles();
  try { if(typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', handleClick, true); } catch(_){}
  try {
    if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
      V55Clock.registerStage('age', function(ctx){
        const s = ctx && ctx.s;
        if(s && s.created) tick(s, s.worldMonths);
      }, 'v10-explore-tick');
    }
  } catch(_){}
}
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

function discover(s, source){
  s = stateNow(s);
  const e = ensure(s);
  if(!e) return false;
  const was = e.discovered;
  e.discovered = true;
  if(!was) pushLog(s, e, '你展开诸天地图，开始主动探索十三界。' + (source ? '（' + source + '）' : ''), '地图');
  return true;
}
function visible(s){
  s = stateNow(s);
  if(!s || !s.created) return false;
  const e = ensure(s);
  if(e && e.discovered) return true;
  try { if(window.V9Secret && typeof V9Secret.visible === 'function' && V9Secret.visible(s)) return true; } catch(_){}
  try {
    if(window.V6Discovery && typeof V6Discovery.isFound === 'function'){
      if(V6Discovery.isFound(s, 'worlds') || V6Discovery.isFound(s, 'dungeon')) return true;
    }
  } catch(_){}
  return false;
}

window.V10Explore = {
  version:'10.0.0',
  ensure, tick, visible, discover, panelHtml, openPanel,
  bonuses, setProgress,
  worldIds, worldDef, worldProgress, enterWorld, scoutLocation, travelTo, exploreLocation, activatePortal, teleportTo, restAt, blackMarketBuy, claimWorldReward, discoverLocation,
  buildSecretRun, moveSecret, secretExplore, secretRivalAction, betraySecret, retreatSecret, onSecretFinish, seizeBonus, secretRunHtml, availableSecretNodes,
  enterDungeon, dungeonChoose, dungeonBoss, dungeonRetreat, hiddenReady,
  acquireTreasure, acquireFragment, assembleMap, solveMap, excavateMap, identifyTreasure, learnInheritance, sellTreasure, claimSetReward, useKey, hasKey,
  spawnEvent, eventAction, claimLegacySite,
  towerStart, towerStep, towerRetreat, escapeStart, escapeStep, escapeRetreat, survivalStart, survivalStep, survivalRetreat, challengeHiddenBoss,
  checkAchievements, claimAchievement, ACH_DEFS, HIDDEN_BOSSES, EVENT_DEFS, SECRET_ABILITIES,
  MAP:mapData(), DUNGEON:dungeonData(), TREASURE:treasureData()
};

})();
