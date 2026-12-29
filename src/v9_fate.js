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
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : null; }
function arr(v){ return Array.isArray(v) ? v : []; }
function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function unitFor(s, key){ return unit(seedOf(s), 'v9fate|' + String(key || '')); }
function nowMonth(s, now){ return Math.max(1, Math.round(num(now, num(s && s.worldMonths, 1)))); }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max){ list.push(row); trimEnd(list, max); }
const PITY_N = 30;
const DRAW_COST = 10;
const MAX_HISTORY = 80;
const RARITIES = ['凡','灵','宝','仙','神'];
const TITLE_DEFS = [
  { name:'青冥第一狠人', desc:'打脸或越级累计 3 次', bonus:'天命点收益 +5%' },
  { name:'拍卖会鬼见愁', desc:'捡漏或暴富累计 2 次', bonus:'天命点收益 +10%' },
  { name:'天命之子', desc:'震惊值达到 500 或累计天命点 500', bonus:'天命点收益 +15%' }
];
const SHOP_DEFS = [
  { id:'dijing_fragment', name:'帝经残页', desc:'太初帝经残页 +1', cost:120, currency:'points', limit:1 },
  { id:'shenbing_blueprint', name:'神兵图纸', desc:'神兵图纸 +1', cost:80, currency:'points', limit:2 },
  { id:'heal_pill', name:'九转丹药', desc:'疗伤丹 +1，气血 +20', cost:40, currency:'points', limit:3 },
  { id:'xuelian', name:'百年灵植', desc:'雪莲 +1，灵草 +1', cost:35, currency:'points', limit:3 },
  { id:'stones', name:'灵石袋', desc:'灵石 +120', cost:30, currency:'points', limit:3 },
  { id:'draw_ticket', name:'抽奖券', desc:'抽奖券 +1', cost:60, currency:'hype', limit:2 },
  { id:'title_qingming', name:'称号·青冥第一狠人', desc:'解锁称号：青冥第一狠人', cost:300, currency:'hype', limit:1 },
  { id:'title_auction', name:'称号·拍卖会鬼见愁', desc:'解锁称号：拍卖会鬼见愁', cost:300, currency:'hype', limit:1 },
  { id:'title_tianming', name:'称号·天命之子', desc:'解锁称号：天命之子', cost:600, currency:'hype', limit:1 },
  { id:'sect_contribution', name:'宗门贡献', desc:'宗门贡献 +20', cost:50, currency:'points', limit:2 }
];
const TASK_DEFS = [
  { id:'plot', name:'搅动命途', desc:'完成 2 次剧情抉择', metric:'plotCount', target:2, reward:16 },
  { id:'hype', name:'爽点连爆', desc:'触发 3 次爽点播报', metric:'hypeCount', target:3, reward:18 },
  { id:'stones', name:'灵石进账', desc:'新增 80 灵石', metric:'stones', target:80, reward:20 },
  { id:'combat', name:'越级打脸', desc:'赢下 1 场战斗', metric:'combatWins', target:1, reward:22 },
  { id:'auction', name:'拍卖落槌', desc:'完成 1 次拍卖成交', metric:'auctionDeals', target:1, reward:20 },
  { id:'alchemy', name:'丹炉炸响', desc:'完成 1 次炼丹', metric:'alchemyCount', target:1, reward:20 },
  { id:'travel', name:'诸天穿行', desc:'到访 1 个新界域', metric:'worldVisits', target:1, reward:24 },
  { id:'sect', name:'宗门立功', desc:'新增 20 宗门贡献', metric:'sectContribution', target:20, reward:18 },
  { id:'insight', name:'悟性暴涨', desc:'新增 2 点悟性', metric:'insight', target:2, reward:18 },
  { id:'herb', name:'灵植入库', desc:'获得 1 株灵植', metric:'herbCount', target:1, reward:14 },
  { id:'realm', name:'破境登阶', desc:'境界提升 1 阶', metric:'realm', target:1, reward:28 },
  { id:'shop', name:'天命兑换', desc:'在商城兑换 1 次', metric:'shopBuys', target:1, reward:14 }
];
const ACHIEVEMENT_DEFS = [
  { id:'first_sign', name:'第一次签到', bonus:0.02, check:f => f.lastSignMonth > 0 },
  { id:'streak3', name:'连签三月', bonus:0.03, check:f => f.streak >= 3 },
  { id:'draw10', name:'十连转运', bonus:0.02, check:f => f.drawCount >= 10 },
  { id:'pity', name:'保底成仙', bonus:0.03, check:f => num(f.stats && f.stats.pityHits, 0) > 0 },
  { id:'shop1', name:'天命首兑', bonus:0.02, check:f => arr(f.history).filter(x => x && x.type === 'buy').length > 0 },
  { id:'task3', name:'三月勤王', bonus:0.03, check:f => arr(f.history).filter(x => x && x.type === 'task').length >= 3 },
  { id:'hype100', name:'震惊破百', bonus:0.02, check:(f, s) => !!(window.V9Hype && V9Hype.value(s) >= 100) },
  { id:'fate500', name:'天命加身', bonus:0.05, check:f => num(f.stats && f.stats.pointsEarned, 0) >= 500 || f.points >= 500 }
];
function buildShopRows(){
  return SHOP_DEFS.map(def => ({ id:def.id, bought:0 }));
}
function normalizeShop(f, s){
  if(!obj(f.shop)) f.shop = { month:0, items:[] };
  const old = arr(f.shop.items);
  if(!old.length){
    f.shop = { month:nowMonth(s), items:buildShopRows() };
    f.shopMonth = f.shop.month;
    return f.shop;
  }
  const map = {};
  old.forEach(row => { if(obj(row) && row.id) map[row.id] = row; });
  f.shop.month = Math.max(0, Math.round(num(f.shop.month, 0)));
  f.shop.items = SHOP_DEFS.map(def => ({ id:def.id, bought:clamp(Math.round(num(map[def.id] && map[def.id].bought, 0)), 0, def.limit) }));
  if(!f.shopMonth) f.shopMonth = f.shop.month;
  return f.shop;
}
function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!obj(s.v9Fate)){
    s.v9Fate = { points:0, streak:0, lastSignMonth:0, tasks:[], drawCount:0, pity:0, shop:{ month:0, items:[] }, titles:[], achievements:[], history:[], seq:0, lastTick:0, tickets:0, tasksMonth:0, shopMonth:0, stats:{} };
  }
  const f = s.v9Fate;
  f.points = Math.max(0, Math.round(num(f.points, 0)));
  f.streak = Math.max(0, Math.round(num(f.streak, 0)));
  f.lastSignMonth = Math.max(0, Math.round(num(f.lastSignMonth, 0)));
  f.drawCount = Math.max(0, Math.round(num(f.drawCount, 0)));
  f.pity = clamp(Math.round(num(f.pity, 0)), 0, PITY_N);
  f.seq = Math.max(0, Math.round(num(f.seq, 0)));
  f.lastTick = Math.max(0, Math.round(num(f.lastTick, 0)));
  f.tickets = Math.max(0, Math.round(num(f.tickets, 0)));
  f.tasks = arr(f.tasks).filter(x => obj(x)).slice(-3);
  f.titles = Array.from(new Set(arr(f.titles).map(String).filter(Boolean))).slice(-12);
  f.achievements = arr(f.achievements).filter(x => obj(x)).slice(-24);
  f.history = arr(f.history).filter(x => obj(x)).slice(-MAX_HISTORY);
  if(!obj(f.stats)) f.stats = {};
  ['pointsEarned','pityHits','draws','signs','buys','tasks'].forEach(k => { f.stats[k] = Math.max(0, Math.round(num(f.stats[k], 0))); });
  normalizeShop(f, s);
  f.tasksMonth = Math.max(0, Math.round(num(f.tasksMonth, 0)));
  const month = nowMonth(s);
  if(!f.tasks.length){
    f.tasks = buildTasks(s, month);
    f.tasksMonth = month;
  }
  if(!f.tasksMonth) f.tasksMonth = f.lastTick || month;
  return f;
}
function metricValue(s, metric){
  const bag = obj(s && s.bag) || {};
  switch(String(metric || '')){
    case 'plotCount': return arr(s && s.v7Plot && s.v7Plot.history).length;
    case 'hypeCount': {
      const h = s && s.v9Hype;
      if(h && obj(h.stats) && num(h.stats.total, 0) > 0) return Math.round(num(h.stats.total, 0));
      return arr(h && h.history).filter(x => x && x.type === 'hype').length;
    }
    case 'stones': return Math.max(0, Math.round(num(s && s.stones, 0)));
    case 'combatWins': {
      const c = obj(s && s.v8Combat) || {};
      const fromHistory = arr(c.history).filter(x => x && (x.win === true || x.won === true || x.result === 'win' || x.outcome === 'win')).length;
      return Math.max(Math.round(num(c.wins, 0)), Math.round(num(s && s.combatWins, 0)), fromHistory);
    }
    case 'auctionDeals': return arr(s && s.v6Auction && s.v6Auction.history).length + arr(s && s.v9Auction && s.v9Auction.history).length;
    case 'alchemyCount': {
      const a = obj(s && s.v7Alchemy) || {};
      const rows = arr(a.history);
      const brewed = rows.filter(x => x && (x.kind === 'brew' || x.brewed || x.ok === true)).length;
      return brewed || rows.length;
    }
    case 'worldVisits': {
      const count = v => Array.isArray(v) ? v.length : (obj(v) ? Object.keys(v).length : 0);
      return Math.max(count(s && s.v7Cosmos && s.v7Cosmos.visited), count(s && s.v58Worlds && s.v58Worlds.visited), Math.round(num(s && s.worldVisits, 0)));
    }
    case 'sectContribution': {
      const v9 = num(s && s.v9Sect && s.v9Sect.contribution, 0);
      const v6 = num(s && s.v6Sect && s.v6Sect.contribution, 0);
      return Math.round(Math.max(v9, v6, num(s && s.sectContribution, 0)));
    }
    case 'insight': return Math.round(Math.max(num(s && s.karma && s.karma.insight, 0), num(s && s.insight, 0)));
    case 'herbCount': return Math.round(num(bag.lingcao, 0) + num(bag.xuelian, 0) + num(bag.chixue, 0) + num(bag.puti, 0));
    case 'realm': return Math.round(num(s && s.realm, 0));
    case 'shopBuys': return arr(s && s.v9Fate && s.v9Fate.history).filter(x => x && x.type === 'buy').length;
    default: return 0;
  }
}
function makeTask(s, month, def){
  return {
    id:'ft_' + month + '_' + def.id, defId:def.id, name:def.name, desc:def.desc,
    metric:def.metric, target:def.target, baseline:metricValue(s, def.metric),
    reward:def.reward, claimed:false, at:month, progress:0, done:false
  };
}
function buildTasks(s, month){
  const pool = TASK_DEFS.slice();
  const out = [];
  for(let i = 0; i < 3 && pool.length; i++){
    const roll = unitFor(s, 'task-pick|' + month + '|' + i);
    const idx = Math.min(pool.length - 1, Math.floor(roll * pool.length));
    out.push(makeTask(s, month, pool.splice(idx, 1)[0]));
  }
  return out;
}
function taskProgress(s, task){
  if(!task) return 0;
  const target = Math.max(1, Math.round(num(task.target, 1)));
  if(task.done) return target;
  const base = Math.max(0, Math.round(num(task.baseline, 0)));
  const now = metricValue(s, task.metric);
  return clamp(Math.round(now - base), 0, target);
}
function taskList(s){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return [];
  tick(s, nowMonth(s));
  return f.tasks.map(task => {
    const progress = taskProgress(s, task);
    const done = !!task.done || progress >= Math.max(1, Math.round(num(task.target, 1)));
    task.progress = progress;
    task.done = done;
    return Object.assign({}, task, { progress:progress, done:done });
  });
}
function titleNames(s){
  const f = ensure(s);
  if(!f) return [];
  const names = new Set(f.titles);
  try {
    if(window.V9Hype && typeof V9Hype.ensure === 'function'){
      const h = V9Hype.ensure(s);
      arr(h && h.titles).forEach(name => names.add(String(name)));
    }
  } catch(_){}
  return Array.from(names);
}
function pointBonus(s){
  const f = ensure(s);
  const names = titleNames(s);
  let bonus = 1;
  if(names.indexOf('青冥第一狠人') >= 0) bonus += 0.05;
  if(names.indexOf('拍卖会鬼见愁') >= 0) bonus += 0.10;
  if(names.indexOf('天命之子') >= 0) bonus += 0.15;
  arr(f && f.achievements).forEach(row => { bonus += Math.max(0, num(row && row.bonus, 0)); });
  return Math.min(1.5, bonus);
}
function rollCrit(s, key){
  const r = unitFor(s, 'crit|' + key);
  if(r < 0.02) return 10;
  if(r < 0.08) return 5;
  if(r < 0.25) return 2;
  return 1;
}
function grantTitle(s, f, name){
  if(!name || f.titles.indexOf(name) < 0){
    if(name && f.titles.indexOf(name) < 0) f.titles.push(name);
    f.titles = f.titles.slice(-12);
  }
  try {
    if(window.V9Hype && typeof V9Hype.ensure === 'function'){
      const h = V9Hype.ensure(s);
      if(h && name && h.titles.indexOf(name) < 0){
        h.titles.push(name);
        h.titles = h.titles.slice(-12);
      }
    }
  } catch(_){}
  return true;
}
function checkTitles(s){
  const f = ensure(s);
  if(!f) return [];
  const added = [];
  const before = f.titles.slice();
  try {
    if(window.V9Hype && typeof V9Hype.ensure === 'function'){
      const h = V9Hype.ensure(s);
      const st = obj(h && h.stats) || {};
      const hits = num(st['打脸'], 0) + num(st['越级'], 0);
      const deals = num(st['捡漏'], 0) + num(st['暴富'], 0);
      if(hits >= 3) grantTitle(s, f, '青冥第一狠人');
      if(deals >= 2) grantTitle(s, f, '拍卖会鬼见愁');
      if(num(h && h.value, 0) >= 500) grantTitle(s, f, '天命之子');
      arr(h && h.titles).forEach(name => { if(f.titles.indexOf(name) < 0) f.titles.push(String(name)); });
    }
  } catch(_){}
  if(num(f.stats.pointsEarned, 0) >= 500 || f.points >= 500) grantTitle(s, f, '天命之子');
  f.titles = Array.from(new Set(f.titles)).slice(-12);
  f.titles.forEach(name => { if(before.indexOf(name) < 0) added.push(name); });
  if(added.length){
    f.seq++;
    pushCap(f.history, { type:'title', at:nowMonth(s), titles:added, text:'称号解锁：' + added.join('、') }, MAX_HISTORY);
  }
  return added;
}
function checkAchievements(s){
  const f = ensure(s);
  if(!f) return [];
  const got = new Set(arr(f.achievements).map(x => x && x.id));
  const added = [];
  ACHIEVEMENT_DEFS.forEach(def => {
    if(got.has(def.id)) return;
    let ok = false;
    try { ok = !!def.check(f, s); } catch(_){ ok = false; }
    if(!ok) return;
    const row = { id:def.id, name:def.name, at:nowMonth(s), bonus:def.bonus };
    f.achievements.push(row);
    f.achievements = f.achievements.slice(-24);
    f.seq++;
    pushCap(f.history, { type:'achievement', at:nowMonth(s), id:def.id, name:def.name, bonus:def.bonus, text:'成就达成：' + def.name + '，天命点收益 +' + Math.round(def.bonus * 100) + '%' }, MAX_HISTORY);
    added.push(row);
  });
  if(added.length) checkTitles(s);
  return added;
}
function tick(s, now){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return 0;
  const month = nowMonth(s, now);
  let changed = 0;
  if(f.lastSignMonth > 0 && month > f.lastSignMonth + 1 && f.streak > 0){
    f.streak = 0;
    changed++;
  }
  if(f.lastTick < month){
    f.lastTick = month;
    if(f.tasksMonth !== month || f.tasks.length !== 3){
      f.tasks = buildTasks(s, month);
      f.tasksMonth = month;
      changed++;
    }
    if(!obj(f.shop) || f.shop.month !== month || !arr(f.shop.items).length){
      f.shop = { month:month, items:buildShopRows() };
      f.shopMonth = month;
      changed++;
    }
    checkAchievements(s);
    checkTitles(s);
    changed++;
  }
  return changed;
}
function addStones(s, n){ s.stones = Math.max(0, Math.round(num(s.stones, 0) + Math.round(num(n, 0)))); }
function addInsight(s, n){
  s.karma = s.karma || {};
  const next = Math.max(0, Math.round(Math.max(num(s.karma.insight, 0), num(s.insight, 0)) + Math.round(num(n, 0))));
  s.karma.insight = next;
  s.insight = next;
}
function addBag(s, key, n){
  s.bag = s.bag || {};
  s.bag[key] = Math.max(0, Math.round(num(s.bag[key], 0) + Math.round(num(n, 0))));
}
function sign(s){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return { ok:false, reason:'state' };
  const month = nowMonth(s);
  tick(s, month);
  if(f.lastSignMonth === month) return { ok:false, reason:'signed', month:month, text:'本月已经签过到了。' };
  f.streak = f.lastSignMonth > 0 && f.lastSignMonth === month - 1 ? f.streak + 1 : 1;
  f.lastSignMonth = month;
  const basePoints = 15 + Math.min(7, f.streak) * 5;
  const baseStones = 5 + f.streak * 2;
  const tickets = f.streak % 3 === 0 ? 1 : 0;
  const crit = rollCrit(s, 'sign|' + month + '|' + f.streak);
  const points = Math.max(1, Math.round(basePoints * pointBonus(s)));
  const stones = Math.max(1, Math.round(baseStones * crit));
  f.points += points;
  f.stats.pointsEarned = Math.max(0, Math.round(num(f.stats.pointsEarned, 0) + points));
  f.stats.signs = Math.max(0, Math.round(num(f.stats.signs, 0) + 1));
  f.tickets += tickets;
  addStones(s, stones);
  f.seq++;
  pushCap(f.history, { type:'sign', at:month, streak:f.streak, points:points, stones:stones, tickets:tickets, crit:crit, text:'叮！签到成功，天命点 +' + points + (crit > 1 ? '，暴击 ×' + crit : '') }, MAX_HISTORY);
  checkAchievements(s);
  checkTitles(s);
  return { ok:true, month:month, streak:f.streak, points:points, basePoints:basePoints, stones:stones, tickets:tickets, crit:crit, text:'叮！签到成功，天命点 +' + points + (crit > 1 ? '，暴击 ×' + crit : '') };
}
function doTask(s, id){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return { ok:false, reason:'state' };
  const month = nowMonth(s);
  tick(s, month);
  const task = f.tasks.find(x => x && (x.id === id || x.defId === id));
  if(!task) return { ok:false, reason:'missing' };
  if(task.claimed) return { ok:false, reason:'claimed' };
  const progress = taskProgress(s, task);
  task.progress = progress;
  task.done = progress >= Math.max(1, Math.round(num(task.target, 1)));
  if(!task.done) return { ok:false, reason:'incomplete', progress:progress, target:task.target };
  task.claimed = true;
  task.done = true;
  const base = Math.max(1, Math.round(num(task.reward, 10)));
  const crit = rollCrit(s, 'task|' + month + '|' + task.id);
  const points = Math.max(1, Math.round(base * pointBonus(s) * crit));
  f.points += points;
  f.stats.pointsEarned = Math.max(0, Math.round(num(f.stats.pointsEarned, 0) + points));
  f.stats.tasks = Math.max(0, Math.round(num(f.stats.tasks, 0) + 1));
  f.seq++;
  pushCap(f.history, { type:'task', at:month, id:task.id, name:task.name, points:points, crit:crit, text:'叮！天命任务完成：' + task.name + '，天命点 +' + points }, MAX_HISTORY);
  checkAchievements(s);
  checkTitles(s);
  return { ok:true, points:points, base:base, crit:crit, task:Object.assign({}, task), text:'叮！天命任务完成：' + task.name + '，天命点 +' + points };
}
function rollRarity(s, key){
  const r = unitFor(s, 'rarity|' + key);
  if(r < 0.01) return 4;
  if(r < 0.05) return 3;
  if(r < 0.20) return 2;
  if(r < 0.55) return 1;
  return 0;
}
function rarityReward(s, rarityIndex, key){
  const crit = rollCrit(s, 'draw|' + key);
  const base = [
    { stones:5, tickets:0, insight:0, herb:0 },
    { stones:20, tickets:0, insight:1, herb:0 },
    { stones:80, tickets:0, insight:0, herb:1 },
    { stones:300, tickets:0, insight:1, herb:2 },
    { stones:1000, tickets:1, insight:2, herb:2 }
  ][rarityIndex] || { stones:5, tickets:0, insight:0, herb:0 };
  return {
    stones:Math.round(base.stones * crit), tickets:base.tickets, insight:Math.round(base.insight * crit), herb:Math.round(base.herb * crit), crit:crit
  };
}
function applyDrawReward(s, f, reward){
  addStones(s, reward.stones);
  addInsight(s, reward.insight);
  if(reward.herb) addBag(s, 'xuelian', reward.herb);
  if(reward.tickets) f.tickets += reward.tickets;
}
function draw(s, times){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return { ok:false, reason:'state' };
  const month = nowMonth(s);
  tick(s, month);
  const count = clamp(Math.floor(num(times, 1)), 1, 10);
  const cost = count * DRAW_COST;
  let usedTickets = 0;
  if(f.points < cost && f.tickets >= count){
    usedTickets = count;
    f.tickets -= count;
  } else if(f.points < cost){
    return { ok:false, reason:'points', need:cost, points:f.points, text:'天命点不足，需要 ' + cost + ' 点。' };
  } else {
    f.points -= cost;
  }
  const plans = [];
  for(let i = 0; i < count; i++){
    const seq = f.drawCount + 1;
    f.drawCount = seq;
    f.pity += 1;
    let rarityIndex = rollRarity(s, month + '|' + seq);
    let forced = false;
    if(f.pity >= PITY_N){
      rarityIndex = Math.max(rarityIndex, 3);
      f.pity = 0;
      f.stats.pityHits = Math.max(0, Math.round(num(f.stats.pityHits, 0) + 1));
      forced = true;
    } else if(rarityIndex >= 3){
      f.pity = 0;
    }
    plans.push({ key:month + '|' + seq, rarityIndex:rarityIndex, forced:forced });
  }
  if(count >= 10 && !plans.some(x => x.rarityIndex >= 2)){
    const slot = Math.floor(unitFor(s, 'ten|' + month + '|' + f.drawCount) * plans.length) % plans.length;
    plans[slot].rarityIndex = 2;
    plans[slot].forced = true;
  }
  const results = plans.map(plan => {
    const reward = rarityReward(s, plan.rarityIndex, plan.key);
    applyDrawReward(s, f, reward);
    const row = { rarity:RARITIES[plan.rarityIndex], rarityIndex:plan.rarityIndex, forced:plan.forced, crit:reward.crit, reward:reward };
    f.seq++;
    pushCap(f.history, { type:'draw', at:month, rarity:row.rarity, crit:row.crit, stones:reward.stones, text:'叮！抽中 ' + row.rarity + ' 品' + (row.crit > 1 ? '，暴击 ×' + row.crit : '') }, MAX_HISTORY);
    return row;
  });
  f.stats.draws = Math.max(0, Math.round(num(f.stats.draws, 0) + count));
  checkAchievements(s);
  checkTitles(s);
  const best = results.reduce((m, x) => Math.max(m, x.rarityIndex), 0);
  return { ok:true, times:count, cost:cost, usedTickets:usedTickets, results:results, best:RARITIES[best], points:f.points, tickets:f.tickets, text:'叮！天命转盘转动，最高抽中 ' + RARITIES[best] + ' 品。' };
}
function shopList(s){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return [];
  tick(s, nowMonth(s));
  return SHOP_DEFS.map(def => {
    const row = f.shop.items.find(x => x && x.id === def.id) || { id:def.id, bought:0 };
    const bought = Math.max(0, Math.round(num(row.bought, 0)));
    const remaining = Math.max(0, def.limit - bought);
    const available = def.currency === 'hype'
      ? (window.V9Hype ? V9Hype.value(s) : 0)
      : f.points;
    return Object.assign({}, def, { bought:bought, remaining:remaining, soldOut:remaining <= 0, affordable:available >= def.cost });
  });
}
function shopRow(f, id){
  if(!obj(f.shop)) f.shop = { month:nowMonth(null), items:buildShopRows() };
  if(!arr(f.shop.items).length) f.shop.items = buildShopRows();
  let row = f.shop.items.find(x => x && x.id === id);
  if(!row){
    const def = SHOP_DEFS.find(x => x.id === id);
    row = { id:id, bought:0, limit:def ? def.limit : 1 };
    f.shop.items.push(row);
  }
  return row;
}
function applyShopItem(s, f, def, month){
  const name = def.name;
  if(def.id === 'dijing_fragment'){
    addBag(s, 'dijingFragment', 1);
    try { if(window.V7Dao && typeof V7Dao.grantFragment === 'function') V7Dao.grantFragment(s, 'taichu', 1); } catch(_){}
  } else if(def.id === 'shenbing_blueprint'){
    addBag(s, 'shenbingBlueprint', 1);
    try { if(window.V7Armory && typeof V7Armory.grantMaterial === 'function') V7Armory.grantMaterial(s, 'star', 1); } catch(_){}
  } else if(def.id === 'heal_pill'){
    addBag(s, 'healPill', 1);
    s.hp = clamp(Math.round(num(s.hp, 1) + 20), 1, 999);
  } else if(def.id === 'xuelian'){
    addBag(s, 'xuelian', 1);
    addBag(s, 'lingcao', 1);
  } else if(def.id === 'stones'){
    addStones(s, 120);
  } else if(def.id === 'draw_ticket'){
    f.tickets += 1;
  } else if(def.id === 'title_qingming'){
    grantTitle(s, f, '青冥第一狠人');
  } else if(def.id === 'title_auction'){
    grantTitle(s, f, '拍卖会鬼见愁');
  } else if(def.id === 'title_tianming'){
    grantTitle(s, f, '天命之子');
  } else if(def.id === 'sect_contribution'){
    if(obj(s.v9Sect)) s.v9Sect.contribution = Math.max(0, Math.round(num(s.v9Sect.contribution, 0) + 20));
    if(obj(s.v6Sect)) s.v6Sect.contribution = Math.max(0, Math.round(num(s.v6Sect.contribution, 0) + 20));
    s.sectContribution = Math.max(0, Math.round(num(s.sectContribution, 0) + 20));
    addBag(s, 'sectContribution', 20);
  }
  return name;
}
function buy(s, id){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return { ok:false, reason:'state' };
  const month = nowMonth(s);
  tick(s, month);
  const def = SHOP_DEFS.find(x => x.id === id);
  if(!def) return { ok:false, reason:'missing' };
  if(def.id.indexOf('title_') === 0){
    const title = def.id === 'title_qingming' ? '青冥第一狠人' : def.id === 'title_auction' ? '拍卖会鬼见愁' : '天命之子';
    if(titleNames(s).indexOf(title) >= 0) return { ok:false, reason:'owned', text:'这个称号已经有了。' };
  }
  const row = shopRow(f, id);
  const bought = Math.max(0, Math.round(num(row.bought, 0)));
  if(bought >= def.limit) return { ok:false, reason:'limit', text:'本月限购已经用完。' };
  if(def.currency === 'hype'){
    const have = window.V9Hype ? V9Hype.value(s) : 0;
    if(have < def.cost) return { ok:false, reason:'hype', need:def.cost, have:have, text:'震惊值不足，需要 ' + def.cost + ' 点。' };
    if(!window.V9Hype || !V9Hype.spend(s, def.cost)) return { ok:false, reason:'hype' };
  } else {
    if(f.points < def.cost) return { ok:false, reason:'points', need:def.cost, have:f.points, text:'天命点不足，需要 ' + def.cost + ' 点。' };
    f.points -= def.cost;
  }
  row.bought = bought + 1;
  applyShopItem(s, f, def, month);
  f.stats.buys = Math.max(0, Math.round(num(f.stats.buys, 0) + 1));
  f.seq++;
  pushCap(f.history, { type:'buy', at:month, id:def.id, name:def.name, cost:def.cost, currency:def.currency, text:'叮！兑换成功：' + def.name }, MAX_HISTORY);
  checkAchievements(s);
  checkTitles(s);
  return { ok:true, id:def.id, name:def.name, cost:def.cost, currency:def.currency, points:f.points, hype:window.V9Hype ? V9Hype.value(s) : 0, bought:row.bought, text:'叮！兑换成功：' + def.name };
}
function titles(s){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return [];
  checkTitles(s);
  return f.titles.slice();
}
function titleInfo(s){
  const names = titles(s);
  return TITLE_DEFS.map(def => ({ name:def.name, desc:def.desc, bonus:def.bonus, unlocked:names.indexOf(def.name) >= 0 }));
}
function onPlotResolved(s, tplId, idx, gains, costs){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return null;
  const month = nowMonth(s);
  const crit = rollCrit(s, 'plot|' + month + '|' + String(tplId || '') + '|' + String(idx || 0));
  const points = Math.max(1, Math.round(2 * pointBonus(s) * crit));
  f.points += points;
  f.stats.pointsEarned = Math.max(0, Math.round(num(f.stats.pointsEarned, 0) + points));
  f.seq++;
  pushCap(f.history, { type:'plot', at:month, id:String(tplId || ''), points:points, crit:crit, text:'命途结算，天命点 +' + points }, MAX_HISTORY);
  checkAchievements(s);
  checkTitles(s);
  return { ok:true, points:points, crit:crit };
}
function panelHtml(s){
  s = stateNow(s);
  const f = ensure(s);
  if(!f) return '';
  const E = esc;
  const month = nowMonth(s);
  const signed = f.lastSignMonth === month;
  const tasks = taskList(s);
  const shop = shopList(s);
  const names = titles(s);
  const taskHtml = tasks.map(task => {
    const p = Math.min(Number(task.progress) || 0, Number(task.target) || 1);
    const t = Number(task.target) || 1;
    const btn = task.claimed ? '<span class="v8-meta">已领取</span>' : task.done
      ? '<button type="button" class="v8-btn" data-v9fate-action="task" data-id="' + E(task.id) + '" style="min-height:44px">领取 +' + E(task.reward) + '</button>'
      : '<span class="v8-meta">' + E(p) + ' / ' + E(t) + '</span>';
    return '<div class="v8-card" style="padding:8px 10px;margin:6px 0"><b>' + E(task.name) + '</b> <span class="v8-meta">' + E(task.desc) + '</span><div class="v8-note">进度 ' + E(p) + ' / ' + E(t) + '</div>' + btn + '</div>';
  }).join('') || '<div class="v8-note">本月任务正在生成。</div>';
  const shopHtml = shop.map(item => {
    const cur = item.currency === 'hype' ? '震惊值' : '天命点';
    const disabled = item.soldOut || !item.affordable;
    const btn = item.soldOut
      ? '<span class="v8-meta">本月售罄</span>'
      : '<button type="button" class="v8-btn" data-v9fate-action="buy" data-id="' + E(item.id) + '"' + (disabled ? ' disabled' : '') + ' style="min-height:44px">' + E(cur) + ' ' + E(item.cost) + ' 兑换</button>';
    return '<div class="v8-card" style="padding:8px 10px;margin:6px 0"><b>' + E(item.name) + '</b> <span class="v8-meta">' + E(item.bought) + ' / ' + E(item.limit) + '</span><div class="v8-note">' + E(item.desc) + '</div>' + btn + '</div>';
  }).join('');
  const titleHtml = TITLE_DEFS.map(def => '<div class="v8-note"><b>' + E(def.name) + '</b> · ' + (names.indexOf(def.name) >= 0 ? '已解锁' : '未解锁') + ' · ' + E(def.bonus) + '</div>').join('');
  const recent = f.history.slice(-5).reverse().map(x => '<div class="v8-note">第 ' + E(x.at) + ' 月 · ' + E(x.text || x.type) + '</div>').join('') || '<div class="v8-note">天命系统刚刚苏醒。</div>';
  const drawDisabled = f.points < DRAW_COST && f.tickets < 1;
  return '<div id="v9FatePanel" data-v9panel="fate">' +
    '<div class="v8-card" style="padding:10px 12px"><div class="v8-card-head"><b>天命系统 · 金手指</b><span class="v8-meta">第 ' + E(month) + ' 月</span></div>' +
      '<div style="font-size:18px;font-weight:800;color:#8a3b2e">天命点 ' + E(f.points) + ' · 抽奖券 ' + E(f.tickets) + '</div>' +
      '<div class="v8-note">连签 ' + E(f.streak) + ' 月 · 下次保底 ' + E(Math.max(0, PITY_N - f.pity)) + ' 抽 · 十连必出宝</div>' +
      (signed ? '<span class="v8-meta">本月已签到</span>' : '<button type="button" class="v8-btn" data-v9fate-action="sign" style="min-height:44px">本月签到 · 天命点 +' + E(15 + Math.min(7, f.streak + 1) * 5) + '</button>') +
    '</div>' +
    '<div class="v8-card" style="padding:8px 10px;margin-top:8px"><b>每月三个天命任务</b>' + taskHtml + '</div>' +
    '<div class="v8-card" style="padding:8px 10px;margin-top:8px"><b>天命转盘</b><div class="v8-note">凡 · 灵 · 宝 · 仙 · 神，消耗天命点或抽奖券。</div>' +
      '<button type="button" class="v8-btn" data-v9fate-action="draw" data-times="1"' + (drawDisabled ? ' disabled' : '') + ' style="min-height:44px">单抽 · 10 点</button>' +
      '<button type="button" class="v8-btn" data-v9fate-action="draw" data-times="10"' + (f.points < 100 && f.tickets < 10 ? ' disabled' : '') + ' style="min-height:44px">十连 · 100 点</button>' +
    '</div>' +
    '<div class="v8-card" style="padding:8px 10px;margin-top:8px"><b>天命商城 · 每月刷新限购</b>' + shopHtml + '</div>' +
    '<div class="v8-card" style="padding:8px 10px;margin-top:8px"><b>称号与加成</b>' + titleHtml + '</div>' +
    '<div class="v8-card" style="padding:8px 10px;margin-top:8px"><b>天命记录</b>' + recent + '</div>' +
  '</div>';
}
function openPanel(s){
  s = stateNow(s);
  if(!s) return false;
  ensure(s);
  tick(s, nowMonth(s));
  const html = panelHtml(s);
  if(window.openModal){
    window.openModal('<div class="modal-head"><h2>天命系统 · 金手指</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
      '<div class="modal-body" data-v9panel="fate">' + html + '</div>' +
      '<div class="modal-foot"><button class="btn primary block" data-close="1">收起天命面板</button></div>', false);
    return true;
  }
  return false;
}
function visible(s){
  s = stateNow(s);
  return !!(s && s.created);
}
function handleFateClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v9fate-action]') : null;
  if(!el) return;
  ev.preventDefault();
  ev.stopPropagation();
  const action = el.getAttribute('data-v9fate-action');
  const id = el.getAttribute('data-id');
  let r = null;
  try {
    if(action === 'sign') r = sign(stateNow());
    else if(action === 'task') r = doTask(stateNow(), id);
    else if(action === 'draw') r = draw(stateNow(), Number(el.getAttribute('data-times')) || 1);
    else if(action === 'buy') r = buy(stateNow(), id);
  } catch(_){ r = { ok:false, text:'操作失败，请重试。' }; }
  if(r && r.text){ try { if(typeof toast === 'function') toast(r.text); } catch(_){} }
  openPanel();
}
if(typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', handleFateClick, true);
window.V9Fate = { version:'9.0.0', PITY_N, DRAW_COST, RARITIES, TITLE_DEFS, SHOP_DEFS, TASK_DEFS, ensure, tick, sign, taskList, doTask, draw, shopList, buy, titles, titleInfo, pointBonus, onPlotResolved, panelHtml, openPanel, visible };
})();
