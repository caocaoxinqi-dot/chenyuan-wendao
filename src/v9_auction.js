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
function h01(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function stateNow(s){ return s || (typeof state !== 'undefined' ? state : null); }
function found(s, key){ try { return !!(window.V6Discovery && V6Discovery.isFound(s, key)); } catch(_){ return false; } }
function worldIdOf(s){ try { if(window.V7Cosmos && s.v7Cosmos && s.v7Cosmos.currentWorldId) return s.v7Cosmos.currentWorldId; } catch(_){} return 'qingming'; }
function hype(s, kind, tier, text){ try { if(window.V9Hype && typeof V9Hype.onHype === 'function') V9Hype.onHype(s, kind, tier, text); } catch(_){} }
function echo(s, key, label, text, months){ try { if(window.V6Discovery && V6Discovery.echo) V6Discovery.echo(s, key, label, text, months); } catch(_){} }
function addStones(s, n){ s.stones = Math.max(0, Math.round(num(s.stones, 0) + num(n, 0))); }
function insightOf(s){ return Math.max(num(s && s.insight, 0), num(s && s.karma && s.karma.insight, 0)); }
function addInsight(s, n){
  s.karma = s.karma || {};
  const cur = insightOf(s);
  const next = Math.max(0, Math.round(cur + num(n, 0)));
  s.karma.insight = next; s.insight = next;
}
function bagAdd(s, k, n){
  const q = Math.max(0, Math.round(num(n, 0)));
  if(!q) return;
  s.bag = s.bag || {};
  s.bag[k] = Math.round(num(s.bag[k], 0) + q);
}
function grantFragment(s, count){ try { if(window.V7Dao && V7Dao.grantFragment) return V7Dao.grantFragment(s, worldIdOf(s), count || 1); } catch(_){} return 0; }
function grantMaterial(s, id, count){ try { if(window.V7Armory && V7Armory.grantMaterial) return V7Armory.grantMaterial(s, id, count || 1); } catch(_){} return 0; }
function combatSettle(s, result){ try { if(window.V8Combat && V8Combat.settle) return V8Combat.settle(s, result); } catch(_){} return null; }
function tradeAdjust(s, worldId, resource, stockDelta, demandDelta, source){ try { if(window.V8Trade && V8Trade.adjust) V8Trade.adjust(s, worldId, resource, stockDelta, demandDelta, source); } catch(_){} }
function politicsWanted(s, delta){
  try {
    if(!window.V8Politics || !V8Politics.ensure) return false;
    const p = V8Politics.ensure(s);
    const w = p.worlds[worldIdOf(s)] || p.worlds.qingming;
    const f = w && w.factions && w.factions[0];
    if(!f) return false;
    f.wanted = clamp(Math.round(num(f.wanted, 0) + num(delta, 0)), 0, 9);
    return true;
  } catch(_){ return false; }
}
function titlePriceDiscount(s){
  try { if(window.V9Arena && typeof V9Arena.fame === 'function') return clamp(1 - num(V9Arena.fame(s).priceMod, 1), 0, 0.5); } catch(_){}
  try { if(window.V9Arena && typeof V9Arena.titleBonus === 'function') return num(V9Arena.titleBonus(s).price, 0); } catch(_){}
  return 0;
}
function playerPower(s){
  let base = (clamp(Math.round(num(s.realm, 0)), 0, 8) + 1) * 30 + clamp(Math.round(num(s.layer, 1)), 1, 9) * 4 + Math.min(30, Math.floor(num(s.stones, 0) / 60));
  try { if(window.V9Sect && typeof V9Sect.aidPower === 'function') base += num(V9Sect.aidPower(s), 0); } catch(_){}
  try { if(window.V8World && V8World.Build && V8World.Build.modifiers){ const m = V8World.Build.modifiers(s, 'battle'); if(m && m.power) base = base * m.power; } } catch(_){}
  return Math.round(base);
}

const TIERS = [
  { id:'market', name:'坊市', stones:0, reputation:0, invites:0, desc:'坊市小拍，真假混杂，适合练眼力。' },
  { id:'sect', name:'宗门', stones:200, reputation:10, invites:0, desc:'宗门级拍卖，雅间与压轴初现。' },
  { id:'heaven', name:'诸天', stones:800, reputation:30, invites:1, desc:'诸天拍卖，万界来客，重宝云集。' },
  { id:'myriad', name:'万界', stones:2000, reputation:60, invites:2, desc:'万界拍卖，帝经神兵同台。' }
];
const BOXES = [
  { id:'normal', name:'普通座', cost:0, desc:'不花灵石，身份容易暴露，仇家会盯着你抬价。' },
  { id:'elegant', name:'雅间', cost:20, desc:'隐藏大半身份，避开仇家，可偷听一条内幕。' },
  { id:'heaven', name:'天字包厢', cost:100, desc:'彻底隐藏身份，避开仇家，偷听两条内幕，一口价九折。' }
];
const LOT_DEFS = [
  { key:'lamp', name:'青铜照骨灯', kind:'relic', base:120, desc:'灯芯无油自燃，照出骨相里的暗伤。' },
  { key:'scale', name:'玉鳞残片', kind:'jade', base:150, desc:'残片贴在掌心会自己转向。' },
  { key:'map', name:'墨纹残图', kind:'map', base:110, desc:'图上三座山之间有一条会移动的线。' },
  { key:'sword', name:'断锋古剑', kind:'weapon', base:180, desc:'断口仍能割纸，剑鸣不止。' },
  { key:'pill', name:'云纹丹', kind:'pill', base:130, desc:'丹纹如云，药香里带一点焦味。' },
  { key:'herb', name:'霜心草', kind:'herb', base:90, desc:'草叶结霜，根须却暖。' },
  { key:'ore', name:'乌金矿母', kind:'ore', base:140, desc:'表面星点密布，敲之有声。' },
  { key:'book', name:'无名旧札', kind:'book', base:100, desc:'无落款，只有反复描粗的批注。' },
  { key:'seal', name:'残氏家印', kind:'relic', base:115, desc:'印面缺角，仍认得出半个旧姓。' },
  { key:'sand', name:'星砂瓶', kind:'jade', base:160, desc:'瓶底银蓝细砂，摇动有潮声。' },
  { key:'armor', name:'寒晶残甲', kind:'weapon', base:170, desc:'甲片结霜，缝隙里嵌着旧血。' },
  { key:'bell', name:'镇魂古钟', kind:'relic', base:190, desc:'钟身无字，一碰便有心跳般的回响。' },
  { key:'scroll', name:'残缺帝经', kind:'book', base:260, desc:'经页焦黄，字迹却压得人睁不开眼。' },
  { key:'cauldron', name:'紫金小鼎', kind:'relic', base:210, desc:'鼎底刻着看不懂的火纹。' },
  { key:'pearl', name:'深海明珠', kind:'jade', base:175, desc:'珠内有一缕潮汐来回。' },
  { key:'bone', name:'凶兽真骨', kind:'ore', base:155, desc:'骨纹如刀，握久了掌心发烫。' }
];
const FINALE_DEFS = [
  { key:'finale_scripture', name:'太初帝经残卷', kind:'book', base:520, desc:'压轴重宝：帝经残卷，全场争抢。', reward:{ fragment:2, insight:2 } },
  { key:'finale_weapon', name:'星髓神兵胚', kind:'weapon', base:480, desc:'压轴重宝：神兵胚，器纹未醒。', reward:{ material:'star', count:2 } },
  { key:'finale_pill', name:'九转仙丹', kind:'pill', base:450, desc:'压轴重宝：仙丹一枚，丹霞冲顶。', reward:{ pill:'qiPill', count:3, insight:2 } },
  { key:'finale_inherit', name:'上古传承玉简', kind:'relic', base:500, desc:'压轴重宝：传承玉简，内藏一道完整道统。', reward:{ insight:4, fragment:1 } }
];
const BIDDER_DEFS = [
  { id:'shen', name:'沈万灯', title:'南城商会掌柜', personality:'cautious', budget:220, interest:['relic','map','book'] },
  { id:'bai', name:'白鹭娘', title:'星槎船主', personality:'aggressive', budget:320, interest:['weapon','jade','pill'] },
  { id:'su', name:'苏青囊', title:'药庐传人', personality:'collector', budget:260, interest:['herb','pill','book'] },
  { id:'qin', name:'秦照夜', title:'天骄随侍', personality:'proud', budget:380, interest:['weapon','book','pill','relic'] },
  { id:'xie', name:'谢无咎', title:'游方鉴师', personality:'shill', budget:180, interest:['relic','jade','map'] }
];
const RIVAL_DEFS = [
  { name:'赵天豪', title:'天罡宗少主' }, { name:'林惊鸿', title:'青冥剑宗真传' },
  { name:'萧无涯', title:'万毒谷圣子' }, { name:'慕容雪', title:'玄阴教圣女' }
];
const BLACK_DEFS = [
  { key:'forbidden_blade', name:'禁器·噬魂刃', kind:'weapon', base:180, risk:1, desc:'黑市禁器，买下会被界域势力记名。', reward:{ material:'star', count:2, fragment:1 } },
  { key:'demon_scripture', name:'魔功残卷', kind:'book', base:220, risk:2, desc:'魔道残卷，参悟需承因果。', reward:{ fragment:2, insight:2 } },
  { key:'poison_pill', name:'无解毒丹', kind:'pill', base:120, risk:1, desc:'黑市毒丹，可用于阴人。', reward:{ pill:'qiPill', count:2, insight:1 } },
  { key:'intel', name:'诸天情报', kind:'map', base:90, risk:0, desc:'一页情报，能换商路先机。', reward:{ insight:2, trade:true } },
  { key:'blood_herb', name:'血魂草', kind:'herb', base:140, risk:1, desc:'阴地灵草，药性霸道。', reward:{ herb:3, insight:1 } }
];

function normalizeLot(lot, idx){
  if(typeof lot.id !== 'string' || !lot.id) lot.id = 'lot_' + idx;
  if(typeof lot.name !== 'string') lot.name = '无名拍品';
  if(typeof lot.kind !== 'string') lot.kind = 'relic';
  if(typeof lot.desc !== 'string') lot.desc = '';
  lot.baseValue = Math.max(1, Math.round(num(lot.baseValue, 100)));
  lot.estimate = Math.max(1, Math.round(num(lot.estimate, lot.baseValue)));
  if(['genuine','fake','hidden'].indexOf(lot.trueQuality) < 0) lot.trueQuality = 'genuine';
  lot.trueValue = Math.max(1, Math.round(num(lot.trueValue, lot.baseValue)));
  lot.currentBid = Math.max(0, Math.round(num(lot.currentBid, 0)));
  lot.step = Math.max(1, Math.round(num(lot.step, 10)));
  lot.buyout = Math.max(1, Math.round(num(lot.buyout, lot.baseValue * 1.6)));
  if(typeof lot.leader !== 'string') lot.leader = '';
  lot.playerBid = Math.max(0, Math.round(num(lot.playerBid, 0)));
  lot.playerLeader = !!lot.playerLeader;
  lot.round = clamp(Math.round(num(lot.round, 1)), 1, 9);
  lot.maxRound = clamp(Math.round(num(lot.maxRound, 3)), 1, 9);
  if(['open','sold','passed'].indexOf(lot.status) < 0) lot.status = 'open';
  lot.finale = !!lot.finale;
  lot.revealed = !!lot.revealed;
  lot.appraised = !!lot.appraised;
  lot.pressured = !!lot.pressured;
  lot.shilled = !!lot.shilled;
  if(!Array.isArray(lot.bids)) lot.bids = [];
  lot.rivalContested = !!lot.rivalContested;
  if(typeof lot.soldTo !== 'string') lot.soldTo = '';
  lot.soldPrice = Math.max(0, Math.round(num(lot.soldPrice, 0)));
  if(lot.reward && typeof lot.reward !== 'object') lot.reward = null;
  return lot;
}
function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v9Auction || typeof s.v9Auction !== 'object' || Array.isArray(s.v9Auction)) s.v9Auction = {};
  const a = s.v9Auction;
  const now = nowMonth(s);
  if(typeof a.tier === 'string'){
    const idx = TIERS.findIndex(t => t.id === a.tier);
    a.tier = idx >= 0 ? idx : 0;
  }
  a.tier = clamp(Math.round(num(a.tier, 0)), 0, TIERS.length - 1);
  a.invites = clamp(Math.round(num(a.invites, 0)), 0, 9);
  if(['normal','elegant','heaven'].indexOf(a.box) < 0) a.box = 'normal';
  if(!Array.isArray(a.lots)) a.lots = [];
  a.lots = a.lots.filter(l => l && typeof l === 'object').slice(0, 12);
  a.lots.forEach(normalizeLot);
  if(!a.bids || typeof a.bids !== 'object' || Array.isArray(a.bids)) a.bids = {};
  if(!Array.isArray(a.bidders)) a.bidders = [];
  a.bidders = a.bidders.filter(b => b && typeof b === 'object').slice(0, 8);
  a.bidders.forEach(b => {
    if(typeof b.id !== 'string') b.id = 'b';
    if(typeof b.name !== 'string') b.name = '竞拍者';
    b.budget = Math.max(0, Math.round(num(b.budget, 0)));
    b.relation = clamp(Math.round(num(b.relation, 0)), -100, 100);
    b.active = b.active !== false;
    b.scared = !!b.scared;
    b.isRival = !!b.isRival;
    if(!Array.isArray(b.interest)) b.interest = [];
  });
  a.reputation = clamp(Math.round(num(a.reputation, 0)), 0, 100);
  a.luck = clamp(Math.round(num(a.luck, 0)), 0, 99);
  if(!a.appraisal || typeof a.appraisal !== 'object' || Array.isArray(a.appraisal)) a.appraisal = {};
  if(!Array.isArray(a.history)) a.history = [];
  a.history = a.history.filter(h => h && typeof h === 'object').slice(0, 30);
  a.seq = Math.max(0, Math.round(num(a.seq, 0)));
  a.lastTick = Math.round(num(a.lastTick, 0)) > 0 ? Math.round(num(a.lastTick, 0)) : now;
  a.active = !!a.active;
  a.round = clamp(Math.round(num(a.round, 1)), 1, 3);
  a.nextAt = Math.round(num(a.nextAt, 0)) > 0 ? Math.round(num(a.nextAt, 0)) : now + 6;
  a.startedAt = Math.max(0, Math.round(num(a.startedAt, 0)));
  a.blackMarketAt = Math.max(0, Math.round(num(a.blackMarketAt, 0)));
  if(!Array.isArray(a.blackMarketLots)) a.blackMarketLots = [];
  a.blackMarketLots = a.blackMarketLots.filter(l => l && typeof l === 'object').slice(0, 8);
  a.exposure = clamp(Math.round(num(a.exposure, 0)), 0, 9);
  if(a.marked && (typeof a.marked !== 'object' || Array.isArray(a.marked))) a.marked = null;
  if(a.marked){
    if(typeof a.marked.lotId !== 'string') a.marked.lotId = '';
    if(typeof a.marked.lotName !== 'string') a.marked.lotName = '重宝';
    if(typeof a.marked.bidderName !== 'string') a.marked.bidderName = '黑衣人';
    a.marked.month = Math.max(1, Math.round(num(a.marked.month, now)));
    a.marked.resolved = !!a.marked.resolved;
    a.marked.value = Math.max(1, Math.round(num(a.marked.value, 100)));
    a.marked.power = Math.max(20, Math.round(num(a.marked.power, 150)));
  }
  if(a.rival && (typeof a.rival !== 'object' || Array.isArray(a.rival))) a.rival = null;
  if(!Array.isArray(a.rumors)) a.rumors = [];
  a.rumors = a.rumors.filter(r => r && typeof r === 'object').slice(0, 4);
  a.lastResult = a.lastResult && typeof a.lastResult === 'object' ? a.lastResult : null;
  if(s.v6Auction && typeof s.v6Auction === 'object'){
    if(!a.v6Synced){
      a.v6Synced = true;
      if(!a.reputation && num(s.v6Auction.reputation, 0) > 0) a.reputation = clamp(Math.round(num(s.v6Auction.reputation, 0)), 0, 100);
    }
  }
  return a;
}

function pushHist(s, a, row){
  a.history.unshift(Object.assign({ at:nowMonth(s) }, row));
  if(a.history.length > 30) a.history.length = 30;
}
function buyoutPrice(s, lot){
  const a = ensure(s);
  let price = num(lot.buyout, Math.round(num(lot.baseValue, 100) * 1.6));
  if(a.box === 'heaven') price *= 0.9;
  price *= (1 - titlePriceDiscount(s));
  return Math.max(1, Math.round(price));
}
function makeLot(s, seed, def, idx, finale, tier){
  const base = Math.round(def.base * (1 + tier * 0.35) * (0.9 + h01(seed, 'base:' + idx) * 0.25));
  const qroll = h01(seed, 'quality:' + idx + ':' + def.key);
  const quality = finale ? (qroll < 0.5 ? 'hidden' : 'genuine') : (qroll < 0.22 ? 'fake' : qroll < 0.55 ? 'hidden' : 'genuine');
  const mult = quality === 'fake' ? 0.08 + h01(seed, 'fake:' + idx) * 0.1 : quality === 'hidden' ? 2.2 + h01(seed, 'hidden:' + idx) * 1.5 : 0.9 + h01(seed, 'genuine:' + idx) * 0.25;
  const trueValue = Math.max(5, Math.round(base * mult));
  const estimate = Math.round(base * (0.85 + h01(seed, 'est:' + idx) * 0.3));
  const step = Math.max(10, Math.round(base * 0.1 / 5) * 5);
  const startBid = Math.max(10, Math.round(base * 0.35 / 5) * 5);
  return {
    id:'lot_' + idx + '_' + (hash(seed + '|id|' + idx) % 1000),
    defKey:def.key, name:def.name, kind:def.kind, source:'诸天遗珍', desc:def.desc,
    baseValue:base, estimate, trueQuality:quality, trueValue, currentBid:startBid, step,
    buyout:Math.round(base * (finale ? 2.0 : 1.6)), leader:'', playerBid:0, playerLeader:false,
    round:1, maxRound:3, status:'open', finale:!!finale, revealed:false, appraised:false,
    pressured:false, shilled:false, bids:[], rivalContested:false, soldTo:'', soldPrice:0,
    reward:def.reward ? JSON.parse(JSON.stringify(def.reward)) : null
  };
}
function makeBidders(s, seed, tier){
  const rows = [];
  const start = hash(seed + '|bidder-start') % BIDDER_DEFS.length;
  for(let i = 0; i < 4; i++){
    const def = BIDDER_DEFS[(start + i) % BIDDER_DEFS.length];
    const budget = Math.round(def.budget * (1 + tier * 0.75) * (0.85 + h01(seed, 'budget:' + i) * 0.3));
    rows.push({
      id:def.id, name:def.name, title:def.title, personality:def.personality, budget, maxBudget:budget,
      interest:def.interest.slice(), relation:Math.round(h01(seed, 'rel:' + i) * 20) - 5,
      active:true, scared:false, spent:0, isRival:false
    });
  }
  const hasRival = tier >= 1 || h01(seed, 'rival-present') < 0.4;
  if(hasRival){
    const rdef = RIVAL_DEFS[hash(seed + '|rival') % RIVAL_DEFS.length];
    const budget = Math.round(300 * (1 + tier * 0.85) * (0.9 + h01(seed, 'rival-budget') * 0.3));
    rows.push({
      id:'rival', name:rdef.name, title:rdef.title, personality:'rival', budget, maxBudget:budget,
      interest:['book','weapon','relic','jade','pill','map','ore','herb'], relation:-20,
      active:true, scared:false, spent:0, isRival:true, grudge:1 + Math.floor(h01(seed, 'grudge') * 3)
    });
  }
  return rows;
}
function startAuction(s, now, tierIdx){
  const a = ensure(s);
  const tier = clamp(Math.round(num(tierIdx, a.tier)), 0, TIERS.length - 1);
  a.tier = tier;
  const seed = seedOf(s) + '|v9auc|' + now + '|' + tier + '|' + a.seq;
  const count = 5 + (hash(seed + '|count') % 2);
  const lots = [];
  const used = {};
  for(let i = 0; i < count; i++){
    let def = LOT_DEFS[(hash(seed + '|lot|' + i) + i * 3) % LOT_DEFS.length];
    let guard = 0;
    while(used[def.key] && guard++ < LOT_DEFS.length) def = LOT_DEFS[(LOT_DEFS.indexOf(def) + 1) % LOT_DEFS.length];
    used[def.key] = true;
    lots.push(makeLot(s, seed, def, i, false, tier));
  }
  const fdef = FINALE_DEFS[hash(seed + '|finale') % FINALE_DEFS.length];
  lots.push(makeLot(s, seed, fdef, count, true, tier));
  a.lots = lots;
  a.bidders = makeBidders(s, seed, tier);
  const rival = a.bidders.find(b => b.isRival);
  a.rival = rival ? { name:rival.name, title:rival.title, grudge:rival.grudge, budget:rival.budget } : null;
  a.active = true;
  a.startedAt = now;
  a.round = 1;
  a.bids = {};
  a.appraisal = {};
  a.rumors = [];
  a.exposure = 0;
  a.marked = null;
  a.seq += 1;
  return a;
}
function makeBlackMarket(s, now){
  const seed = seedOf(s) + '|v9bm|' + Math.floor(now / 3);
  const a = ensure(s);
  const rows = [];
  const start = hash(seed + '|start') % BLACK_DEFS.length;
  for(let i = 0; i < 4; i++){
    const def = BLACK_DEFS[(start + i) % BLACK_DEFS.length];
    rows.push({
      id:'bm_' + i + '_' + (hash(seed + '|id|' + i) % 1000),
      defKey:def.key, name:def.name, kind:def.kind, desc:def.desc,
      price:Math.round(def.base * (1 + a.tier * 0.2) * (0.9 + h01(seed, 'price:' + i) * 0.25)),
      risk:def.risk, sold:false, reward:JSON.parse(JSON.stringify(def.reward || {}))
    });
  }
  return rows;
}

function enter(s, box){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const now = nowMonth(s);
  if(a.active) return { ok:false, msg:'本场拍卖尚未散场' };
  const bdef = BOXES.find(b => b.id === (box || a.box || 'normal'));
  if(!bdef) return { ok:false, msg:'没有这种包厢' };
  if(bdef.id === 'heaven' && a.tier < 1 && a.reputation < 20) return { ok:false, msg:'天字包厢需宗门级拍卖或拍卖声望 20' };
  const tier = TIERS[a.tier];
  if(num(s.stones, 0) < tier.stones) return { ok:false, msg:tier.name + '拍卖需身家 ' + tier.stones + ' 灵石' };
  if(a.reputation < tier.reputation) return { ok:false, msg:tier.name + '拍卖需拍卖声望 ' + tier.reputation };
  if(a.invites < tier.invites) return { ok:false, msg:tier.name + '拍卖需请柬 ' + tier.invites + ' 张' };
  if(num(s.stones, 0) < bdef.cost) return { ok:false, msg:bdef.name + '需 ' + bdef.cost + ' 灵石' };
  if(bdef.cost) s.stones = Math.max(0, Math.round(num(s.stones, 0) - bdef.cost));
  if(tier.invites) a.invites = Math.max(0, a.invites - tier.invites);
  a.box = bdef.id;
  startAuction(s, now, a.tier);
  const n = bdef.id === 'heaven' ? 2 : bdef.id === 'elegant' ? 1 : 0;
  a.rumors = [];
  for(let i = 0; i < n && a.lots.length; i++){
    const lot = a.lots[(hash(seedOf(s) + '|rumor|' + now + '|' + i) + i * 2) % a.lots.length];
    const q = lot.trueQuality;
    const text = q === 'fake' ? '偷听到：' + lot.name + '是赝品，别当冤大头。' : q === 'hidden' ? '偷听到：' + lot.name + '蒙尘，内里价值远超估价。' : '偷听到：' + lot.name + '是真品，成色不差。';
    a.rumors.push({ lotId:lot.id, lotName:lot.name, quality:q, text });
  }
  const gains = ['入场：' + tier.name + '拍卖 · ' + bdef.name], costs = [];
  if(bdef.cost) costs.push('灵石 -' + bdef.cost);
  if(tier.invites) costs.push('请柬 -' + tier.invites);
  const text = '你以' + bdef.name + '入场' + tier.name + '拍卖，席间共 ' + a.lots.length + ' 件拍品、' + a.bidders.length + ' 名竞拍者。' + (a.rumors.length ? '偷听到 ' + a.rumors.length + ' 条内幕。' : '');
  pushHist(s, a, { kind:'enter', title:'入场 · ' + tier.name + '拍卖', text, gains:gains.slice(), costs:costs.slice() });
  return { ok:true, active:true, tier:a.tier, box:a.box, lots:a.lots.length, bidders:a.bidders.length, rumors:a.rumors.slice(), text, gains, costs };
}
function setTier(s, tier){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const idx = typeof tier === 'string' ? TIERS.findIndex(t => t.id === tier) : Math.round(num(tier, a.tier));
  if(idx < 0 || idx >= TIERS.length) return { ok:false, msg:'没有这个拍卖等级' };
  if(idx > a.tier){
    const t = TIERS[idx];
    if(num(s.stones, 0) < t.stones) return { ok:false, msg:t.name + '拍卖需身家 ' + t.stones + ' 灵石' };
    if(a.reputation < t.reputation) return { ok:false, msg:t.name + '拍卖需拍卖声望 ' + t.reputation };
    if(a.invites < t.invites) return { ok:false, msg:t.name + '拍卖需请柬 ' + t.invites + ' 张' };
  }
  a.tier = idx;
  return { ok:true, tier:idx, tierName:TIERS[idx].name, text:'拍卖等级已设为' + TIERS[idx].name + '。' };
}
function nextAuction(s){
  const a = ensure(s);
  const now = nowMonth(s);
  const tier = TIERS[a.tier];
  return {
    active:a.active, nextAt:a.nextAt, wait:Math.max(0, a.nextAt - now), startedAt:a.startedAt,
    tier:a.tier, tierId:tier.id, tierName:tier.name,
    tiers:TIERS.map((t, i) => ({ index:i, id:t.id, name:t.name, stones:t.stones, reputation:t.reputation, invites:t.invites, unlocked:num(s.stones, 0) >= t.stones && a.reputation >= t.reputation && a.invites >= t.invites })),
    invites:a.invites, box:a.box,
    boxOptions:BOXES.map(b => ({ id:b.id, name:b.name, cost:b.cost, desc:b.desc })),
    reputation:a.reputation, luck:a.luck, lots:a.lots.length, bidders:a.bidders.length,
    blackMarketAt:a.blackMarketAt,
    marked:a.marked ? { lotName:a.marked.lotName, resolved:!!a.marked.resolved, month:a.marked.month } : null,
    v6NextAt:s.v6Auction ? Math.round(num(s.v6Auction.nextAt, 0)) : 0
  };
}
function lotList(s){
  const a = ensure(s);
  return a.lots.map(lot => {
    const leader = lot.leader === 'player' ? { name:String(s.name || '你'), isPlayer:true } : a.bidders.find(b => b.id === lot.leader) || null;
    const revealed = !!lot.revealed || !!lot.appraised;
    return {
      id:lot.id, name:lot.name, kind:lot.kind, desc:lot.desc, finale:!!lot.finale, status:lot.status,
      estimate:lot.estimate, currentBid:lot.currentBid, step:lot.step, buyout:buyoutPrice(s, lot),
      leader:lot.leader, leaderName:leader ? leader.name : '', playerLeader:!!lot.playerLeader, playerBid:lot.playerBid,
      round:lot.round, maxRound:lot.maxRound, appraised:!!lot.appraised, revealed,
      quality:revealed ? lot.trueQuality : 'unknown', trueValue:revealed ? lot.trueValue : 0,
      pressured:!!lot.pressured, shilled:!!lot.shilled, rivalContested:!!lot.rivalContested,
      soldTo:lot.soldTo, soldPrice:lot.soldPrice
    };
  });
}
function appraise(s, lotId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const lot = a.lots.find(l => l.id === lotId);
  if(!lot) return { ok:false, msg:'没有这件拍品' };
  if(lot.status !== 'open') return { ok:false, msg:'这件拍品已经落槌' };
  if(lot.appraised) return { ok:false, msg:'已经鉴定过这件拍品' };
  const cost = 12 + a.tier * 4;
  let paid = '';
  if(num(s.stones, 0) >= cost){ s.stones = Math.round(num(s.stones, 0) - cost); paid = '灵石 -' + cost; }
  else if(insightOf(s) >= 1){ addInsight(s, -1); paid = '悟性 -1'; }
  else return { ok:false, msg:'鉴宝需 ' + cost + ' 灵石或 1 点悟性' };
  lot.appraised = true; lot.revealed = true;
  a.appraisal[lot.id] = { done:true, quality:lot.trueQuality, value:lot.trueValue, at:nowMonth(s) };
  const qName = lot.trueQuality === 'fake' ? '赝品' : lot.trueQuality === 'hidden' ? '蒙尘重宝' : '真品';
  const text = lot.trueQuality === 'fake' ? '鉴宝师摇头：' + lot.name + '是赝品，只值 ' + lot.trueValue + ' 灵石。' :
    lot.trueQuality === 'hidden' ? '鉴宝师手一抖：' + lot.name + '是蒙尘重宝，真值约 ' + lot.trueValue + ' 灵石！' :
    '鉴宝师点头：' + lot.name + '是真品，约值 ' + lot.trueValue + ' 灵石。';
  if(lot.trueQuality === 'hidden'){ a.luck = Math.min(99, a.luck + 1); hype(s, '捡漏', 'small', '鉴宝看出蒙尘重宝！'); }
  return { ok:true, quality:lot.trueQuality, value:lot.trueValue, text, gains:[qName + '：真值约 ' + lot.trueValue], costs:[paid] };
}
function tradeImpact(s, lot, who){
  const map = {
    book:['taichu','残诏金简'], map:['taichu','残诏金简'], relic:['taichu','太初帝血'],
    weapon:['xingxu','星髓神铁'], ore:['xingxu','星髓神铁'], pill:['yaogu','古林道果'],
    herb:['yaogu','古林道果'], jade:['qingming','青冥剑髓']
  };
  const pair = map[lot.kind] || ['taichu','残诏金简'];
  tradeAdjust(s, pair[0], pair[1], -1, 2, who === 'player' ? '拍卖成交' : '拍卖外流');
}
function applyLot(s, a, lot, price, now){
  const q = lot.trueQuality;
  const gains = [], costs = ['灵石 -' + price];
  let text = '';
  if(q === 'fake'){
    const salvage = Math.max(1, Math.round(lot.trueValue * 0.2));
    addStones(s, salvage);
    a.reputation = Math.max(0, a.reputation - 1);
    gains.push('赝品残值：灵石 +' + salvage);
    costs.push('打眼亏本', '拍卖声望 -1');
    text = '打眼了！' + lot.name + '是赝品，只换回一点残值。';
  } else {
    if(lot.reward){
      if(lot.reward.fragment){ const n = grantFragment(s, lot.reward.fragment); gains.push('帝经残页 +' + (n || lot.reward.fragment)); }
      if(lot.reward.material){ const n = grantMaterial(s, lot.reward.material, lot.reward.count || 1); gains.push('神兵器材 ' + lot.reward.material + ' +' + (lot.reward.count || 1)); }
      if(lot.reward.pill){ bagAdd(s, lot.reward.pill, lot.reward.count || 1); gains.push('丹药 ×' + (lot.reward.count || 1)); }
      if(lot.reward.insight){ addInsight(s, lot.reward.insight); gains.push('悟性 +' + lot.reward.insight); }
    }
    const hidden = q === 'hidden';
    if(lot.kind === 'book' || lot.kind === 'map'){
      const n = grantFragment(s, hidden ? 2 : 1); gains.push('帝经残页 +' + (n || (hidden ? 2 : 1)));
      addInsight(s, hidden ? 2 : 1); gains.push('悟性 +' + (hidden ? 2 : 1));
    } else if(lot.kind === 'weapon' || lot.kind === 'ore'){
      const mat = lot.kind === 'weapon' ? 'star' : 'iron';
      grantMaterial(s, mat, hidden ? 2 : 1); gains.push('神兵器材 ' + mat + ' +' + (hidden ? 2 : 1));
      const st = Math.round(lot.trueValue * 0.15); addStones(s, st); gains.push('灵石 +' + st);
    } else if(lot.kind === 'pill' || lot.kind === 'herb'){
      const key = lot.kind === 'pill' ? 'qiPill' : 'lingcao';
      bagAdd(s, key, hidden ? 3 : 1); gains.push((lot.kind === 'pill' ? '聚气散' : '灵草') + ' ×' + (hidden ? 3 : 1));
      addInsight(s, 1); gains.push('悟性 +1');
    } else {
      const st = Math.round(lot.trueValue * 0.5); addStones(s, st); gains.push('灵石 +' + st);
      addInsight(s, hidden ? 2 : 1); gains.push('悟性 +' + (hidden ? 2 : 1));
    }
    if(hidden){
      a.luck = Math.min(99, a.luck + 2);
      a.reputation = Math.min(100, a.reputation + 3);
      gains.push('捡漏成功：真值约 ' + lot.trueValue + ' 灵石', '拍卖声望 +3');
      text = '捡漏大赚！' + lot.name + '蒙尘多年，真值约 ' + lot.trueValue + ' 灵石！全场哗然！';
      hype(s, '捡漏', 'mid', '捡漏大赚！' + lot.name + '！');
    } else {
      a.reputation = Math.min(100, a.reputation + 1);
      gains.push('拍得 ' + lot.name, '拍卖声望 +1');
      text = '你拍下' + lot.name + '，成色与估价相符。';
    }
  }
  try {
    if(window.V9Crew && typeof V9Crew.onAuctionGift === 'function'){
      const gift = V9Crew.onAuctionGift(s, lot);
      if(gift && gift.ok){
        if(gift.gain) gains.push(gift.gain);
        if(gift.text) text += gift.text;
      }
    }
  } catch(_){}
  lot.rewardText = text;
  pushHist(s, a, { kind:'lot', title:(q === 'fake' ? '打眼 · ' : q === 'hidden' ? '捡漏 · ' : '拍得 · ') + lot.name, text, gains:gains.slice(), costs:costs.slice(), lotId:lot.id, quality:q });
  tradeImpact(s, lot, 'player');
  return { gains, costs, text };
}
function maybeMark(s, a, lot, price, now){
  const valuable = lot.finale || lot.trueQuality === 'hidden' || price >= 300;
  if(!valuable) return;
  if(a.box === 'heaven') return;
  if(a.box === 'elegant' && !lot.finale && lot.trueQuality !== 'hidden') return;
  if(a.marked && !a.marked.resolved) return;
  const seed = seedOf(s);
  const attacker = RIVAL_DEFS[hash(seed + '|ambush|' + lot.id) % RIVAL_DEFS.length];
  a.marked = {
    lotId:lot.id, lotName:lot.name, bidderName:attacker.name, bidderTitle:attacker.title,
    month:now, resolved:false, value:Math.max(price, lot.trueValue),
    power:120 + a.tier * 80 + Math.round(lot.trueValue * 0.25)
  };
}
function closeLot(s, a, lot, now){
  if(lot.status !== 'open') return;
  if(lot.playerLeader && lot.leader === 'player'){
    const price = Math.round(num(lot.playerBid, 0));
    if(num(s.stones, 0) >= price){
      s.stones = Math.round(num(s.stones, 0) - price);
      lot.status = 'sold'; lot.soldTo = 'player'; lot.soldPrice = price;
      applyLot(s, a, lot, price, now);
      maybeMark(s, a, lot, price, now);
    } else {
      lot.status = 'passed'; lot.soldTo = ''; lot.soldPrice = 0;
      a.reputation = Math.max(0, a.reputation - 2);
      pushHist(s, a, { at:now, kind:'forfeit', title:'灵石不足 · ' + lot.name, text:'你喊出 ' + price + ' 灵石却拿不出，拍品流拍，拍卖声望 -2。', gains:[], costs:['拍卖声望 -2'] });
    }
  } else if(lot.leader && lot.leader !== 'player'){
    const b = a.bidders.find(x => x.id === lot.leader);
    lot.status = 'sold'; lot.soldTo = lot.leader; lot.soldPrice = lot.currentBid;
    if(b && b.isRival && lot.shilled){
      a.reputation = Math.min(100, a.reputation + 2);
      hype(s, '打脸', 'small', '托儿抬价，仇家高价接盘！');
      pushHist(s, a, { at:now, kind:'shill-win', title:'托儿打脸 · ' + lot.name, text:b.name + '高价接盘' + lot.name + '，你请的托儿立了大功！', gains:['拍卖声望 +2'], costs:[] });
    }
    tradeImpact(s, lot, 'npc');
  } else {
    lot.status = 'passed';
  }
}
function bid(s, lotId, amount){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  if(!a.active) return { ok:false, msg:'眼下没有正在举行的拍卖' };
  const lot = a.lots.find(l => l.id === lotId);
  if(!lot) return { ok:false, msg:'没有这件拍品' };
  if(lot.status !== 'open') return { ok:false, msg:'这件拍品已经落槌' };
  if(lot.round > lot.maxRound) return { ok:false, msg:'这件拍品已到最后一轮' };
  const minNext = lot.currentBid + lot.step;
  const amt = Math.round(num(amount, minNext));
  if(amt < minNext) return { ok:false, msg:'出价至少 ' + minNext + ' 灵石' };
  const committed = a.lots.reduce((sum, l) => sum + (l.playerLeader ? Math.round(num(l.playerBid, 0)) : 0), 0);
  const prevOwn = lot.playerLeader ? Math.round(num(lot.playerBid, 0)) : 0;
  if(num(s.stones, 0) < committed - prevOwn + amt) return { ok:false, msg:'灵石不足（需 ' + (committed - prevOwn + amt) + '）' };
  const wasLeader = lot.leader;
  const prevBid = lot.currentBid;
  lot.currentBid = amt;
  lot.playerBid = amt;
  lot.playerLeader = true;
  lot.leader = 'player';
  lot.bids.push({ round:lot.round, who:'player', amount:amt });
  if(a.box === 'normal' && amt >= 150) a.exposure = Math.min(9, a.exposure + 1);
  const seed = seedOf(s) + '|v9auc-bid|' + lot.id + '|' + lot.round + '|' + amt;
  const scared = [];
  a.bidders.forEach(b => {
    if(!b.active || b.scared) return;
    const interested = b.isRival || (b.interest || []).indexOf(lot.kind) >= 0 || h01(seed, 'int:' + b.id) < 0.4;
    if(!interested) return;
    if(amt > b.budget || amt >= prevBid * 1.9 || h01(seed, 'scare:' + b.id) < (amt >= prevBid * 1.5 ? 0.45 : 0.12)){
      b.scared = true; b.active = false; scared.push(b.name);
      if(b.isRival) lot.rivalContested = true;
    }
  });
  let counter = null;
  const contenders = a.bidders.filter(b => b.active && !b.scared && b.budget >= amt + lot.step &&
    (b.isRival || (b.interest || []).indexOf(lot.kind) >= 0 || h01(seed, 'want:' + b.id) < 0.35));
  for(const b of contenders){
    const aggression = b.personality === 'aggressive' || b.personality === 'rival' ? 0.72 : b.personality === 'proud' ? 0.62 : b.personality === 'shill' ? 0.55 : 0.45;
    const roll = h01(seed, 'counter:' + b.id);
    if(roll > aggression) continue;
    const raise = lot.step * (1 + Math.floor(h01(seed, 'raise:' + b.id) * 2));
    const next = amt + raise;
    if(next > b.budget) continue;
    lot.currentBid = next;
    lot.leader = b.id;
    lot.playerLeader = false;
    lot.bids.push({ round:lot.round, who:b.id, amount:next });
    b.spent = Math.round(num(b.spent, 0) + next);
    counter = { bidder:b, amount:next };
    if(b.isRival) lot.rivalContested = true;
    break;
  }
  lot.round += 1;
  if(lot.round > lot.maxRound) closeLot(s, a, lot, nowMonth(s));
  let faceSlap = false;
  if(counter === null && (wasLeader === 'rival' || a.bidders.some(b => b.isRival && b.scared))){
    faceSlap = true;
    a.reputation = Math.min(100, a.reputation + 2);
    hype(s, '打脸', 'small', '竞价打脸！仇家被吓退！');
  }
  const text = counter ? ('你出价 ' + amt + '，' + counter.bidder.name + '立刻抬到 ' + counter.amount + '！') :
    scared.length ? ('你出价 ' + amt + '，' + scared.join('、') + '被吓退！') : ('你出价 ' + amt + '，暂时无人跟价。');
  return {
    ok:true, lotId:lot.id, amount:amt, currentBid:lot.currentBid, leader:lot.leader, playerLeader:lot.playerLeader,
    counter:counter ? { name:counter.bidder.name, amount:counter.amount } : null, scared,
    faceSlap, round:lot.round, closed:lot.status !== 'open', text
  };
}
function buyout(s, lotId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  if(!a.active) return { ok:false, msg:'眼下没有正在举行的拍卖' };
  const lot = a.lots.find(l => l.id === lotId);
  if(!lot) return { ok:false, msg:'没有这件拍品' };
  if(lot.status !== 'open') return { ok:false, msg:'这件拍品已经落槌' };
  const price = buyoutPrice(s, lot);
  const committed = a.lots.reduce((sum, l) => sum + (l.playerLeader && l.id !== lot.id ? Math.round(num(l.playerBid, 0)) : 0), 0);
  if(num(s.stones, 0) < committed + price) return { ok:false, msg:'灵石不足（一口价 ' + price + '）' };
  s.stones = Math.round(num(s.stones, 0) - price);
  lot.status = 'sold'; lot.soldTo = 'player'; lot.soldPrice = price;
  lot.playerLeader = true; lot.playerBid = price; lot.leader = 'player';
  if(a.box === 'normal' && price >= 200) a.exposure = Math.min(9, a.exposure + 1);
  const res = applyLot(s, a, lot, price, nowMonth(s));
  let faceSlap = false;
  if(a.bidders.some(b => b.isRival && b.active && !b.scared)){
    faceSlap = true;
    a.reputation = Math.min(100, a.reputation + 2);
    lot.rivalContested = true;
    hype(s, '打脸', 'small', '一口价压场！仇家脸色铁青！');
  }
  maybeMark(s, a, lot, price, nowMonth(s));
  return { ok:true, lotId:lot.id, price, text:'你直接喊出一口价 ' + price + ' 灵石！' + res.text, gains:res.gains, costs:res.costs, faceSlap };
}
function pressure(s, lotId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const lot = a.lots.find(l => l.id === lotId);
  if(!lot) return { ok:false, msg:'没有这件拍品' };
  if(lot.status !== 'open') return { ok:false, msg:'这件拍品已经落槌' };
  if(lot.pressured) return { ok:false, msg:'这件拍品已经压过价' };
  if(a.luck < 1 && a.reputation < 5) return { ok:false, msg:'压价需 1 点气运或 5 点拍卖声望' };
  let costText = '';
  if(a.luck >= 1){ a.luck -= 1; costText = '气运 -1'; }
  else { a.reputation -= 5; costText = '拍卖声望 -5'; }
  const drop = Math.max(lot.step, Math.round(lot.currentBid * 0.15));
  lot.currentBid = Math.max(Math.round(lot.baseValue * 0.2), lot.currentBid - drop);
  lot.pressured = true;
  if(lot.leader === 'player'){ lot.playerLeader = false; lot.leader = ''; lot.playerBid = 0; }
  return { ok:true, text:'你放出风声压价，当前价跌到 ' + lot.currentBid + ' 灵石。', currentBid:lot.currentBid, gains:['压价成功'], costs:[costText] };
}
function shill(s, lotId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const lot = a.lots.find(l => l.id === lotId);
  if(!lot) return { ok:false, msg:'没有这件拍品' };
  if(lot.status !== 'open') return { ok:false, msg:'这件拍品已经落槌' };
  if(lot.shilled) return { ok:false, msg:'这件拍品已经安排过托儿' };
  if(num(s.stones, 0) < 10) return { ok:false, msg:'请托儿需 10 灵石' };
  s.stones = Math.round(num(s.stones, 0) - 10);
  lot.shilled = true;
  lot.currentBid += lot.step * 2;
  if(lot.leader === 'player'){ lot.playerLeader = false; lot.leader = ''; lot.playerBid = 0; }
  const rival = a.bidders.find(b => b.isRival && b.active && !b.scared);
  let bait = '';
  if(rival && rival.budget >= lot.currentBid + lot.step && h01(seedOf(s), 'shill:' + lot.id + ':' + lot.round) < 0.75){
    lot.currentBid += lot.step; lot.leader = rival.id; lot.rivalContested = true; bait = rival.name;
  }
  const text = bait ? ('托儿抬价，' + bait + '果然上钩，价钱抬到 ' + lot.currentBid + '！') : ('托儿把价钱抬到 ' + lot.currentBid + '。');
  return { ok:true, text, currentBid:lot.currentBid, bait, gains:['托儿抬价'], costs:['灵石 -10'] };
}
function blackMarket(s){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const now = nowMonth(s);
  if(!a.blackMarketLots.length || now >= a.blackMarketAt){
    a.blackMarketLots = makeBlackMarket(s, now);
    a.blackMarketAt = now + 3;
  }
  return {
    month:now, nextAt:a.blackMarketAt,
    lots:a.blackMarketLots.map(l => ({ id:l.id, name:l.name, kind:l.kind, desc:l.desc, price:l.price, risk:l.risk, sold:!!l.sold, reward:l.reward }))
  };
}
function buyBlack(s, lotId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  blackMarket(s);
  const lot = a.blackMarketLots.find(l => l.id === lotId);
  if(!lot) return { ok:false, msg:'黑市没有这件货' };
  if(lot.sold) return { ok:false, msg:'这件货已经被人买走' };
  if(num(s.stones, 0) < lot.price) return { ok:false, msg:'灵石不足（需 ' + lot.price + '）' };
  s.stones = Math.round(num(s.stones, 0) - lot.price);
  lot.sold = true;
  const gains = [], costs = ['灵石 -' + lot.price];
  const r = lot.reward || {};
  if(r.fragment){ const n = grantFragment(s, r.fragment); gains.push('帝经残页 +' + (n || r.fragment)); }
  if(r.material){ grantMaterial(s, r.material, r.count || 1); gains.push('神兵器材 +' + (r.count || 1)); }
  if(r.pill){ bagAdd(s, r.pill, r.count || 1); gains.push('丹药 ×' + (r.count || 1)); }
  if(r.herb){ bagAdd(s, 'lingcao', r.herb); gains.push('灵草 ×' + r.herb); }
  if(r.insight){ addInsight(s, r.insight); gains.push('悟性 +' + r.insight); }
  if(r.trade){
    const wid = worldIdOf(s);
    tradeAdjust(s, wid, '残诏金简', -1, 2, '黑市情报');
    gains.push('商路先机');
  }
  if(lot.risk > 0){
    if(politicsWanted(s, lot.risk)) costs.push('通缉 +' + lot.risk);
    a.reputation = Math.max(0, a.reputation - 1);
    costs.push('拍卖声望 -1');
  }
  const text = '你在黑市买下' + lot.name + '。' + (lot.risk ? '暗处有人记下了你的脸。' : '这桩买卖无人知晓。');
  pushHist(s, a, { kind:'black', title:'黑市 · ' + lot.name, text, gains:gains.slice(), costs:costs.slice() });
  return { ok:true, text, gains, costs };
}
function ambush(s, nowArg){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const now = Math.max(1, Math.round(num(nowArg, nowMonth(s))));
  if(!a.marked || a.marked.resolved) return { ok:false, msg:'眼下无人截杀' };
  const m = a.marked;
  const roll = unit(seedOf(s), 'ambush:' + m.lotId + ':' + m.month);
  const pPow = playerPower(s);
  const win = pPow * (0.9 + roll * 0.35) >= m.power;
  const gains = [], costs = [];
  let text = '';
  if(win){
    m.resolved = true; m.result = 'win';
    const loot = Math.round(m.value * 0.25) + 30;
    addStones(s, loot);
    a.reputation = Math.min(100, a.reputation + 4);
    gains.push('反杀截杀者：灵石 +' + loot, '拍卖声望 +4');
    text = m.bidderName + '带人截杀，被你反手斩杀！杀人夺宝，反赚一笔！';
    hype(s, '打脸', 'mid', '截杀反杀！');
    combatSettle(s, { win:true, id:'v9auc_ambush_' + m.lotId + '_' + m.month, name:m.bidderName, source:'auction' });
  } else {
    m.resolved = true; m.result = 'lose';
    const loss = Math.min(num(s.stones, 0), Math.round(m.value * 0.4));
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - loss));
    a.reputation = Math.max(0, a.reputation - 2);
    costs.push('被截杀：灵石 -' + loss, '拍卖声望 -2');
    gains.push('保住性命，重宝被夺');
    text = m.bidderName + '半路截杀，你重伤脱身，重宝被夺！';
    combatSettle(s, { win:false, id:'v9auc_ambush_' + m.lotId + '_' + m.month, name:m.bidderName, source:'auction' });
  }
  pushHist(s, a, { kind:'ambush', title:(win ? '反杀截杀 · ' : '遭截杀 · ') + m.lotName, text, gains:gains.slice(), costs:costs.slice() });
  return { ok:true, win, text, gains, costs, marked:m };
}
function settle(s, nowArg){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const now = Math.max(1, Math.round(num(nowArg, nowMonth(s))));
  if(!a.active && !a.lots.length) return { ok:false, msg:'眼下没有正在举行的拍卖' };
  a.lots.forEach(lot => {
    if(lot.status !== 'open') return;
    const seed = seedOf(s) + '|v9auc-final|' + lot.id;
    if(!lot.playerLeader){
      const contenders = a.bidders.filter(b => b.active && !b.scared && b.budget >= lot.currentBid + lot.step &&
        (b.isRival || (b.interest || []).indexOf(lot.kind) >= 0 || h01(seed, 'want:' + b.id) < 0.3));
      if(contenders.length && h01(seed, 'bid') < 0.6){
        const b = contenders[hash(seed + '|pick') % contenders.length];
        lot.currentBid += lot.step; lot.leader = b.id; lot.playerLeader = false;
        if(b.isRival) lot.rivalContested = true;
      }
    }
    closeLot(s, a, lot, now);
  });
  const won = [], lost = [], gains = [], costs = [];
  let spent = 0;
  a.lots.forEach(lot => {
    if(lot.soldTo === 'player'){
      won.push(lot.name); spent += lot.soldPrice;
      gains.push('拍得 ' + lot.name + '（' + lot.soldPrice + ' 灵石）');
      if(lot.trueQuality === 'hidden') gains.push('捡漏：' + lot.name + '真值约 ' + lot.trueValue);
      if(lot.trueQuality === 'fake') costs.push('打眼：' + lot.name + '是赝品');
    } else if(lot.playerBid || lot.playerLeader){
      lost.push(lot.name);
      const b = a.bidders.find(x => x.id === lot.soldTo);
      if(b) costs.push(b.name + '压过你拿下' + lot.name);
    }
  });
  if(spent) costs.unshift('灵石 -' + spent);
  if(!gains.length) gains.push('看清席间底价与各人路数');
  if(!costs.length) costs.push('错过本轮其他拍品');
  const wonCount = won.length;
  if(wonCount) a.reputation = Math.min(100, a.reputation + Math.min(5, wonCount));
  let exposed = false;
  if(a.box === 'normal' && a.exposure >= 3){
    exposed = true;
    a.reputation = Math.min(100, a.reputation + 5);
    gains.push('身份曝光：全场震惊，拍卖声望 +5');
    hype(s, '震惊', 'mid', '身份曝光！全场震惊！');
  }
  const rival = a.bidders.find(b => b.isRival);
  let faceSlap = false;
  if(rival && wonCount && a.lots.some(l => l.soldTo === 'player' && l.rivalContested)){
    faceSlap = true;
    a.reputation = Math.min(100, a.reputation + 3);
    gains.push('当众打脸仇家：拍卖声望 +3');
    hype(s, '打脸', 'mid', '拍卖会打脸成功！');
  }
  const title = wonCount ? (faceSlap ? '拍卖会打脸得手' : '拍卖会得手') : '拍卖会散场';
  const text = wonCount ? ('落槌散场，你带走了' + won.join('、') + '。' + (faceSlap ? '仇家脸色铁青，全场都在看你。' : '席间有人把你的出价记了下来。')) :
    '几轮竞价下来，你没有带走任何拍品。席间的灯一盏盏熄灭，有人朝你点了点头。';
  const row = {
    id:'v9auc_' + now + '_' + a.seq, at:now, kind:'settle', title, text,
    won:won.slice(), lost:lost.slice(), gains:gains.slice(), costs:costs.slice(),
    spent, tier:a.tier, box:a.box, faceSlap, exposed, reputation:a.reputation
  };
  pushHist(s, a, row);
  a.lastResult = row;
  a.active = false;
  a.lots = [];
  a.bidders = [];
  a.bids = {};
  a.appraisal = {};
  a.rumors = [];
  a.rival = null;
  a.exposure = 0;
  a.round = 1;
  a.nextAt = now + 6;
  if(s.v6Auction && typeof s.v6Auction === 'object'){
    if(!Array.isArray(s.v6Auction.history)) s.v6Auction.history = [];
    s.v6Auction.history.unshift({ at:now, title:'诸天拍卖 · ' + title, text, gains:gains.slice(), costs:costs.slice(), won:won.slice() });
    if(s.v6Auction.history.length > 20) s.v6Auction.history.length = 20;
  }
  echo(s, 'v9_auction_' + now, '拍卖余波', text, 5);
  return { ok:true, done:true, result:row, gains:gains.slice(), costs:costs.slice(), won:won.slice(), lost:lost.slice(), spent, faceSlap, exposed };
}
function tick(s, now){
  const a = ensure(s);
  if(!a) return 0;
  const m = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(a.lastTick >= m) return 0;
  if(!unlocked(s, a)){
    a.lastTick = m;
    return 0;
  }
  let changed = 0;
  const start = Math.max(a.lastTick + 1, m - 23);
  for(let month = start; month <= m; month++){
    if(!a.active && month >= a.nextAt){ startAuction(s, month, a.tier); changed++; }
    if(a.active && month - a.startedAt >= 3){ settle(s, month); changed++; }
    if(month % 6 === 0 && a.invites < 9){ a.invites += 1; changed++; }
    if(month >= a.blackMarketAt){ a.blackMarketLots = makeBlackMarket(s, month); a.blackMarketAt = month + 3; changed++; }
    if(a.marked && !a.marked.resolved && month - a.marked.month >= 2){ ambush(s, month); changed++; }
  }
  a.lastTick = m;
  return changed;
}
function unlocked(s, a){
  if(!s || !s.created) return false;
  if(found(s, 'auction') || s.v6Auction || num(s.stones, 0) >= 100) return true;
  return !!(a && (a.active || num(a.invites, 0) > 0 || num(a.reputation, 0) > 0 || num(a.luck, 0) > 0 || arr(a.history).length || arr(a.lots).length));
}
function visible(s){
  s = stateNow(s);
  return unlocked(s, s && s.v9Auction);
}

function panelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const a = ensure(s);
  const E = esc;
  const now = nowMonth(s);
  const tier = TIERS[a.tier];
  const tierBtns = TIERS.map((t, i) => '<button type="button" class="v8-chip' + (i === a.tier ? ' on' : '') + '" data-v9auc="tier" data-tier="' + i + '">' + E(t.name) + '</button>').join('');
  const headCard = '<div class="v8-card"><div class="v8-card-head"><b>诸天拍卖会 · ' + E(tier.name) + '级</b><span>' + (a.active ? '进行中 · 第 ' + a.startedAt + ' 月' : '下一场第 ' + a.nextAt + ' 月（' + Math.max(0, a.nextAt - now) + ' 月后）') + '</span></div>' +
    '<div class="v8-tags"><span class="v8-tag">拍卖声望 ' + a.reputation + '</span><span class="v8-tag">气运 ' + a.luck + '</span><span class="v8-tag">请柬 ' + a.invites + '</span><span class="v8-tag">包厢 ' + E((BOXES.find(b => b.id === a.box) || BOXES[0]).name) + '</span></div>' +
    '<div class="v8-note">' + E(tier.desc) + ' 凭身家 / 声望 / 请柬入场；坊市 → 宗门 → 诸天 → 万界。</div>' +
    '<div class="v8-chips">' + tierBtns + '</div></div>';
  let bodyCard = '';
  if(a.active){
    const rumors = a.rumors.length ? '<div class="v8-note">' + a.rumors.map(r => '· ' + E(r.text)).join('<br>') + '</div>' : '';
    const lotHtml = a.lots.map(lot => {
      const leader = lot.leader === 'player' ? '你' : ((a.bidders.find(b => b.id === lot.leader) || {}).name || '无人');
      const qText = lot.revealed ? (lot.trueQuality === 'fake' ? '赝品（真值约 ' + lot.trueValue + '）' : lot.trueQuality === 'hidden' ? '蒙尘重宝（真值约 ' + lot.trueValue + '）' : '真品（约值 ' + lot.trueValue + '）') : '未鉴定';
      const open = lot.status === 'open';
      const btns = open ? '<div class="v8-actions">' +
        '<button type="button" class="v8-btn" data-v9auc="appraise" data-lot="' + E(lot.id) + '"' + (lot.appraised ? ' disabled' : '') + '>' + (lot.appraised ? '已鉴宝' : '鉴宝') + '</button>' +
        '<button type="button" class="v8-btn primary" data-v9auc="bid" data-lot="' + E(lot.id) + '">出价 ' + (lot.currentBid + lot.step) + '</button>' +
        '<button type="button" class="v8-btn" data-v9auc="buyout" data-lot="' + E(lot.id) + '">一口价 ' + buyoutPrice(s, lot) + '</button>' +
        '<button type="button" class="v8-btn" data-v9auc="pressure" data-lot="' + E(lot.id) + '"' + (lot.pressured ? ' disabled' : '') + '>' + (lot.pressured ? '已压价' : '压价') + '</button>' +
        '<button type="button" class="v8-btn" data-v9auc="shill" data-lot="' + E(lot.id) + '"' + (lot.shilled ? ' disabled' : '') + '>' + (lot.shilled ? '已请托' : '托儿') + '</button>' +
        '</div>' : '<div class="v8-meta">' + (lot.soldTo === 'player' ? '你已拍得' : lot.soldTo ? '被他人拍走' : '流拍') + '</div>';
      return '<div class="v8-card"><div class="v8-card-head"><b>' + (lot.finale ? '【压轴】' : '') + E(lot.name) + '</b><span>' + E(lot.kind) + ' · 第 ' + lot.round + '/' + lot.maxRound + ' 轮</span></div>' +
        '<div class="v8-note">' + E(lot.desc) + '</div>' +
        '<div class="v8-row"><b>估价 ' + lot.estimate + ' · 当前 ' + lot.currentBid + ' 石</b><span>领先：' + E(leader) + ' · ' + E(qText) + '</span></div>' + btns + '</div>';
    }).join('');
    const bidderHtml = a.bidders.map(b => '<div class="v8-row"><b>' + E(b.name) + (b.isRival ? '（仇家）' : '') + '</b><span>' + E(b.title) + ' · 预算 ' + b.budget + ' · ' + (b.scared ? '已被吓退' : b.active ? '在场' : '观望') + '</span></div>').join('');
    bodyCard = '<div class="v8-card"><div class="v8-card-head"><b>本场拍品 · ' + a.lots.length + ' 件</b><span>多轮竞价 · 一口价 · 鉴宝捡漏</span></div>' + rumors + lotHtml +
      '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v9auc="settle">落槌散场</button></div></div>' +
      '<div class="v8-card"><div class="v8-card-head"><b>席间竞拍者</b><span>' + a.bidders.length + ' 人</span></div>' + bidderHtml + '</div>';
  } else {
    const boxBtns = BOXES.map(b => '<button type="button" class="v8-choice-btn" data-v9auc="enter" data-box="' + b.id + '"><b>' + E(b.name) + (b.cost ? '（' + b.cost + ' 石）' : '') + '</b><small>' + E(b.desc) + '</small></button>').join('');
    bodyCard = '<div class="v8-card"><div class="v8-card-head"><b>入场赴拍</b><span>距开市 ' + Math.max(0, a.nextAt - now) + ' 月</span></div>' +
      '<div class="v8-note">每 6 月一场，到点自动开市；也可现在入场。包厢决定身份暴露与仇家纠缠。</div>' +
      '<div class="v8-choice-grid">' + boxBtns + '</div></div>';
  }
  const marked = a.marked && !a.marked.resolved ? '<div class="v8-card"><div class="v8-card-head"><b>被盯上了！</b><span>' + E(a.marked.bidderName) + '</span></div><div class="v8-note">你拍下的' + E(a.marked.lotName) + '引来截杀，对方战力约 ' + a.marked.power + '。先下手为强！</div><div class="v8-actions"><button type="button" class="v8-btn danger" data-v9auc="ambush">迎战截杀</button></div></div>' : '';
  const bm = blackMarket(s);
  const bmHtml = bm.lots.map(l => '<div class="v8-row"><b>' + E(l.name) + '</b><span>' + l.price + ' 石 · 风险 ' + l.risk + ' <button type="button" class="v8-inline-btn" data-v9auc="black" data-lot="' + E(l.id) + '"' + (l.sold ? ' disabled' : '') + '>' + (l.sold ? '已售' : '买下') + '</button></span></div>').join('');
  const bmCard = '<div class="v8-card"><div class="v8-card-head"><b>黑市</b><span>每 3 月刷新 · 下次第 ' + bm.nextAt + ' 月</span></div><div class="v8-note">违禁品与情报，便宜但会涨通缉、掉声望。</div>' + bmHtml + '</div>';
  const histHtml = a.history.slice(0, 6).map(h => '<div class="v8-row"><b>' + E(h.title) + '</b><span>第 ' + h.at + ' 月 · ' + E(h.text || '') + '</span></div>').join('');
  const histCard = '<div class="v8-card"><div class="v8-card-head"><b>拍卖旧账</b><span>最多 30 条</span></div>' + (histHtml || '<div class="v8-empty">还没有落槌记录。</div>') + '</div>';
  return '<section id="v9AuctionPanel" class="v8-panel" data-v9panel="auction">' + headCard + bodyCard + marked + bmCard + histCard + '</section>';
}
function refresh(s){
  const body = document.querySelector('#modalRoot .modal-body[data-v9panel="auction"]');
  if(!body) return;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
}
function openPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>诸天拍卖会 · 捡漏鉴宝</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v9panel="auction">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起拍卖</button></div>', false);
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v9auc]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = stateNow();
  if(!s) return;
  const act = el.getAttribute('data-v9auc');
  let res = null;
  if(act === 'tier') res = setTier(s, el.getAttribute('data-tier'));
  else if(act === 'enter') res = enter(s, el.getAttribute('data-box') || 'normal');
  else if(act === 'appraise') res = appraise(s, el.getAttribute('data-lot') || '');
  else if(act === 'bid') res = bid(s, el.getAttribute('data-lot') || '');
  else if(act === 'buyout') res = buyout(s, el.getAttribute('data-lot') || '');
  else if(act === 'pressure') res = pressure(s, el.getAttribute('data-lot') || '');
  else if(act === 'shill') res = shill(s, el.getAttribute('data-lot') || '');
  else if(act === 'settle') res = settle(s);
  else if(act === 'ambush') res = ambush(s);
  else if(act === 'black') res = buyBlack(s, el.getAttribute('data-lot') || '');
  if(res && typeof window.toast === 'function'){ try { window.toast(res.ok ? (res.text || '已办妥') : (res.msg || '未能办成')); } catch(_){} }
  try { if(window.saveState) saveState(); } catch(_){}
  refresh(s);
  try { if(window.__v6AfterAction) window.__v6AfterAction(); } catch(_){}
}
function boot(){ document.addEventListener('click', handleClick, true); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V9Auction = {
  version:'9.0.0', TIERS, BOXES, LOT_DEFS, FINALE_DEFS,
  ensure, tick, visible, nextAuction, enter, setTier, lotList, appraise, bid, buyout,
  pressure, shill, blackMarket, buyBlack, settle, ambush, panelHtml, openPanel
};
})();
