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
function arr(v){ return Array.isArray(v) ? v : []; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function stateNow(s){ return s || (typeof state !== 'undefined' ? state : null); }
function found(s, key){ try { return !!(window.V6Discovery && V6Discovery.isFound(s, key)); } catch(_){ return false; } }
function worldIdOf(s){ try { if(window.V7Cosmos && s.v7Cosmos && s.v7Cosmos.currentWorldId) return s.v7Cosmos.currentWorldId; } catch(_){} return 'qingming'; }
function worldNameOf(id){ try { const d = window.V7Cosmos && V7Cosmos.world ? V7Cosmos.world(id) : null; if(d) return d.name; } catch(_){} return '本界'; }
function worldList(){
  try { if(window.V7Cosmos && Array.isArray(V7Cosmos.WORLDS) && V7Cosmos.WORLDS.length) return V7Cosmos.WORLDS; } catch(_){}
  return [
    { id:'qingming', name:'青冥剑界' }, { id:'yaogu', name:'万妖古界' }, { id:'xingxu', name:'星墟残界' },
    { id:'huangquan', name:'幽冥黄泉界' }, { id:'taichu', name:'太初帝界' }, { id:'wugou', name:'无垢佛界' },
    { id:'jiashi', name:'机甲残界' }, { id:'mofa', name:'浮空魔法学院' }, { id:'honghuang', name:'洪荒凶界' },
    { id:'wudao', name:'武道天阶' }, { id:'shikong', name:'时之裂隙' }, { id:'haiyang', name:'深海古殿' }, { id:'xuwang', name:'虚妄之镜' }
  ];
}
function realmName(idx){
  try { if(typeof REALMS !== 'undefined' && REALMS[idx]) return REALMS[idx].name; } catch(_){}
  return ['炼气','筑基','金丹','元婴','化神','炼虚','合体','大乘','渡劫'][clamp(Math.round(num(idx, 0)), 0, 8)] || '炼气';
}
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
function grantFragment(s, count){ try { if(window.V7Dao && V7Dao.grantFragment) return V7Dao.grantFragment(s, worldIdOf(s), count || 1); } catch(_){} return 0; }
function grantMaterial(s, id, count){ try { if(window.V7Armory && V7Armory.grantMaterial) return V7Armory.grantMaterial(s, id, count || 1); } catch(_){} return 0; }
function combatSettle(s, result){ try { if(window.V8Combat && V8Combat.settle) return V8Combat.settle(s, result); } catch(_){} return null; }
function tradeAdjust(s, worldId, resource, stockDelta, demandDelta, source){ try { if(window.V8Trade && V8Trade.adjust) V8Trade.adjust(s, worldId, resource, stockDelta, demandDelta, source); } catch(_){} }
function politicsRep(s, delta, worldId, useFame){
  try {
    if(!window.V8Politics || !V8Politics.ensure) return 0;
    const p = V8Politics.ensure(s);
    const wid = worldId || worldIdOf(s);
    const w = p.worlds[wid] || p.worlds.qingming;
    const f = w && w.factions && w.factions[0];
    if(!f) return 0;
    let amount = num(delta, 0);
    if(amount > 0 && useFame !== false){
      try { amount += Math.max(0, num(fame(s).repBonus, 0)); } catch(_){}
    }
    const before = num(f.reputation, 0);
    f.reputation = clamp(Math.round(before + amount), -100, 100);
    f.relation = clamp(Math.round(num(f.relation, 0) + (amount > 0 ? 1 : -1)), -100, 100);
    return Math.round(f.reputation - before);
  } catch(_){ return 0; }
}
function arenaTradeImpact(s){
  const wid = worldIdOf(s);
  let res = '青冥剑髓';
  try { const d = window.V7Cosmos && V7Cosmos.world ? V7Cosmos.world(wid) : null; if(d && d.resources && d.resources[0]) res = d.resources[0]; } catch(_){}
  tradeAdjust(s, wid, res, -1, 2, '擂台赌斗');
}
function pushCap(list, row, max, front){
  if(front) list.unshift(row); else list.push(row);
  if(list.length > max){ if(front) list.length = max; else list.splice(0, list.length - max); }
}

const SURNAMES = ['顾','陆','沈','闻','苏','秦','叶','白','谢','萧','洛','程','许','林','贺','裴','江','楚','燕','云'];
const GIVEN = ['照夜','听雪','问川','枕流','归舟','长歌','无衣','鹿鸣','青鸾','星阑','照野','临渊','清和','知微','观澜','怀瑾','惊鸿','无涯','霜华','逐日'];
const EPITHETS = ['剑子','刀狂','丹青客','阵痴','枪魁','符君','灵女','雷子','月主','血公子'];
const TITLES = [
  { id:'first', name:'诸天第一天骄', desc:'诸天总榜第一，万界来朝。', bonus:{ power:0.12, reputation:5, price:0.05 }, check:(s, a) => a.rank === 1 },
  { id:'overlord', name:'越级狂人', desc:'越级挑战获胜 3 次，越阶如喝水。', bonus:{ power:0.06, reputation:2, price:0 }, check:(s, a) => num(a.overWins, 0) >= 3 },
  { id:'arena_king', name:'擂台霸主', desc:'擂台赛夺冠，赌盘通吃。', bonus:{ power:0.05, reputation:3, price:0.02 }, check:(s, a) => num(a.arenaWins, 0) >= 1 },
  { id:'rival_bane', name:'榜上煞星', desc:'当众打脸榜上仇家。', bonus:{ power:0.04, reputation:2, price:0 }, check:(s, a) => num(a.rivalSlaps, 0) >= 1 },
  { id:'veteran', name:'百战天骄', desc:'累计胜场达到 20。', bonus:{ power:0.05, reputation:1, price:0.01 }, check:(s, a) => num(a.wins, 0) >= 20 },
  { id:'honor', name:'虽败犹荣', desc:'越级挑战失败 3 次仍不低头。', bonus:{ power:0.02, reputation:1, price:0 }, check:(s, a) => num(a.honorLosses, 0) >= 3 }
];

function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v9Arena || typeof s.v9Arena !== 'object' || Array.isArray(s.v9Arena)) s.v9Arena = {};
  const a = s.v9Arena;
  const now = nowMonth(s);
  a.rank = clamp(Math.round(num(a.rank, 0)), 0, 100);
  a.points = Math.max(0, Math.round(num(a.points, 0)));
  a.wins = Math.max(0, Math.round(num(a.wins, 0)));
  a.losses = Math.max(0, Math.round(num(a.losses, 0)));
  a.streak = Math.max(0, Math.round(num(a.streak, 0)));
  a.season = Math.max(1, Math.round(num(a.season, 1)));
  if(!Array.isArray(a.challenges)) a.challenges = [];
  a.challenges = a.challenges.filter(x => x && typeof x === 'object').slice(-20);
  if(!a.bets || typeof a.bets !== 'object' || Array.isArray(a.bets)) a.bets = {};
  const betKeys = Object.keys(a.bets);
  if(betKeys.length > 20) betKeys.slice(0, betKeys.length - 20).forEach(k => delete a.bets[k]);
  Object.keys(a.bets).forEach(k => {
    const b = a.bets[k];
    if(!b || typeof b !== 'object'){ delete a.bets[k]; return; }
    if(typeof b.id !== 'string') b.id = k;
    if(['open','won','lost'].indexOf(b.status) < 0) b.status = 'open';
    b.amount = Math.max(0, Math.round(num(b.amount, 0)));
    b.odds = Math.max(1, num(b.odds, 1.5));
    b.payout = Math.max(0, Math.round(num(b.payout, 0)));
    b.at = Math.max(1, Math.round(num(b.at, now)));
    b.settledAt = Math.max(0, Math.round(num(b.settledAt, 0)));
  });
  if(!Array.isArray(a.titles)) a.titles = [];
  a.titles = a.titles.filter(t => t && typeof t === 'object' && typeof t.id === 'string').slice(-12);
  if(!Array.isArray(a.history)) a.history = [];
  a.history = a.history.filter(h => h && typeof h === 'object').slice(-40);
  a.seq = Math.max(0, Math.round(num(a.seq, 0)));
  a.lastTick = Math.round(num(a.lastTick, 0)) > 0 ? Math.round(num(a.lastTick, 0)) : now;
  a.lastChallengeAt = Math.max(0, Math.round(num(a.lastChallengeAt, 0)));
  a.seasonEnd = Math.round(num(a.seasonEnd, 0)) > 0 ? Math.round(num(a.seasonEnd, 0)) : now + 6;
  const defTourAt = Math.ceil((now + 1) / 3) * 3;
  a.tournamentAt = Math.round(num(a.tournamentAt, 0)) > 0 ? Math.round(num(a.tournamentAt, 0)) : defTourAt;
  if(a.tournament && (typeof a.tournament !== 'object' || Array.isArray(a.tournament))) a.tournament = null;
  if(a.tournament){
    const t = a.tournament;
    if(typeof t.id !== 'string') t.id = 'at_' + num(t.month, now);
    t.month = Math.max(1, Math.round(num(t.month, now)));
    t.deadline = Math.max(t.month, Math.round(num(t.deadline, t.month + 1)));
    if(['signup','knockout','final','done'].indexOf(t.stage) < 0) t.stage = 'signup';
    if(!Array.isArray(t.entrants)) t.entrants = [];
    if(!Array.isArray(t.rounds)) t.rounds = [];
    if(!Array.isArray(t.commentary)) t.commentary = [];
    t.playerIn = !!t.playerIn;
    t.audience = Math.max(0, Math.round(num(t.audience, 0)));
    if(t.result && typeof t.result !== 'object') t.result = null;
  }
  a.overWins = Math.max(0, Math.round(num(a.overWins, 0)));
  a.honorLosses = Math.max(0, Math.round(num(a.honorLosses, 0)));
  a.arenaWins = Math.max(0, Math.round(num(a.arenaWins, 0)));
  a.rivalSlaps = Math.max(0, Math.round(num(a.rivalSlaps, 0)));
  a.lastResult = a.lastResult && typeof a.lastResult === 'object' ? a.lastResult : null;
  a.lastTournamentResult = a.lastTournamentResult && typeof a.lastTournamentResult === 'object' ? a.lastTournamentResult : null;
  a.lastReward = a.lastReward && typeof a.lastReward === 'object' ? a.lastReward : null;
  if(!a.v10Claims || typeof a.v10Claims !== 'object' || Array.isArray(a.v10Claims)) a.v10Claims = {};
  const claimKeys = Object.keys(a.v10Claims);
  if(claimKeys.length > 32) claimKeys.slice(0, claimKeys.length - 32).forEach(k => delete a.v10Claims[k]);
  if(!Array.isArray(a.v10Replays)) a.v10Replays = [];
  a.v10Replays = a.v10Replays.filter(x => x && typeof x === 'object').slice(-24);
  if(!a.seasonHonors || typeof a.seasonHonors !== 'object' || Array.isArray(a.seasonHonors)) a.seasonHonors = {};
  const honorKeys = Object.keys(a.seasonHonors);
  if(honorKeys.length > 12) honorKeys.slice(0, honorKeys.length - 12).forEach(k => delete a.seasonHonors[k]);
  a.defendStreak = Math.max(0, Math.round(num(a.defendStreak, 0)));
  a.revengeWins = Math.max(0, Math.round(num(a.revengeWins, 0)));
  a.revengeLosses = Math.max(0, Math.round(num(a.revengeLosses, 0)));
  if(a.pending && (typeof a.pending !== 'object' || Array.isArray(a.pending) || !a.pending.token || !a.pending.targetId)) a.pending = null;
  return a;
}

function geniuses(s, season){
  const worlds = worldList();
  const seedBase = seedOf(s) + '|v9arena|' + Math.max(1, Math.round(num(season, 1)));
  const rows = [];
  worlds.forEach((w, wi) => {
    for(let i = 0; i < 10; i++){
      const id = 'g_' + wi + '_' + i;
      const key = seedBase + '|' + id;
      const realm = clamp(Math.floor(h01(key, 'realm') * 9), 0, 8);
      const layer = 1 + Math.floor(h01(key, 'layer') * 9);
      const power = Math.round((realm + 1) * 32 + layer * 4 + h01(key, 'power') * 60 + (9 - i) * 6 + (Math.max(1, season) - 1) * 4);
      const points = Math.round(power * 10 + h01(key, 'pts') * 200);
      const name = SURNAMES[hash(key + '|s') % SURNAMES.length] + GIVEN[hash(key + '|g') % GIVEN.length];
      const title = EPITHETS[hash(key + '|t') % EPITHETS.length];
      const isRival = i === 0 && wi % 3 === 0;
      const relation = isRival ? -(20 + Math.floor(h01(key, 'grudge') * 40)) : Math.round(h01(key, 'rel') * 30) - 10;
      rows.push({
        id, name, title, realm, layer, worldId:w.id, worldName:w.name, faction:w.name + '·' + title,
        power, points, relation, isRival, grudge:isRival ? 1 + Math.floor(h01(key, 'gr') * 3) : 0,
        isPlayer:false, totalRank:0
      });
    }
  });
  rows.sort((x, y) => y.points - x.points || y.power - x.power || String(x.id).localeCompare(String(y.id)));
  rows.forEach((r, i) => { r.totalRank = i + 1; });
  return rows;
}
function titleBonus(s){
  const a = ensure(s);
  const out = { power:0, reputation:0, price:0 };
  TITLES.forEach(t => {
    if(!a.titles.some(x => x.id === t.id)) return;
    out.power += num(t.bonus.power, 0);
    out.reputation += num(t.bonus.reputation, 0);
    out.price += num(t.bonus.price, 0);
  });
  out.power = Math.min(0.35, out.power);
  out.reputation = Math.min(15, out.reputation);
  out.price = Math.min(0.15, out.price);
  return out;
}
function syncTitles(s, a){
  const now = nowMonth(s);
  TITLES.forEach(t => {
    if(a.titles.some(x => x.id === t.id)) return;
    if(!t.check(s, a)) return;
    a.titles.push({ id:t.id, name:t.name, at:now, desc:t.desc });
    pushCap(a.history, { at:now, kind:'title', title:'称号解锁 · ' + t.name, text:t.desc, gains:[t.name], costs:[] }, 40, false);
    hype(s, '震惊', 'mid', '解锁称号「' + t.name + '」！');
  });
  a.titles = a.titles.slice(-12);
}
function titles(s){
  const a = ensure(s);
  syncTitles(s, a);
  return TITLES.map(t => {
    const row = a.titles.find(x => x.id === t.id);
    return { id:t.id, name:t.name, desc:t.desc, bonus:t.bonus, unlocked:!!row, at:row ? row.at : 0 };
  });
}
function playerPower(s){
  let base = (clamp(Math.round(num(s.realm, 0)), 0, 8) + 1) * 30 + clamp(Math.round(num(s.layer, 1)), 1, 9) * 4 + Math.min(30, Math.floor(num(s.stones, 0) / 60));
  try { if(window.V9Sect && typeof V9Sect.aidPower === 'function') base += num(V9Sect.aidPower(s), 0); } catch(_){}
  try { if(window.V8World && V8World.Build && V8World.Build.modifiers){ const m = V8World.Build.modifiers(s, 'battle'); if(m && m.power) base = base * m.power; } } catch(_){}
  return Math.round(base);
}
function playerRow(s, a){
  const rank = a.rank;
  return {
    id:'player', name:String(s.name || '你'),
    title:rank === 1 ? '诸天第一天骄' : (rank > 0 ? '天骄榜第 ' + rank : '无名挑战者'),
    realm:clamp(Math.round(num(s.realm, 0)), 0, 8), layer:clamp(Math.round(num(s.layer, 1)), 1, 9),
    worldId:worldIdOf(s), worldName:worldNameOf(worldIdOf(s)), faction:'你',
    power:playerPower(s), points:Math.round(num(a.points, 0)), relation:0, isRival:false, grudge:0,
    isPlayer:true, totalRank:rank
  };
}
function insertPlayer(rows, player, rank, limit){
  const list = rows.slice();
  let pos = -1;
  if(rank > 0) pos = clamp(rank - 1, 0, list.length);
  else if(player.points > 0){
    pos = list.findIndex(r => player.points > r.points);
    if(pos < 0) pos = list.length;
  }
  if(pos >= 0 && pos < limit){
    list.splice(pos, 0, Object.assign({}, player, { totalRank:rank || (pos + 1) }));
    if(list.length > limit) list.length = limit;
    return { rows:list, rank:pos + 1 };
  }
  return { rows:list.slice(0, limit), rank:0 };
}
function board(s){
  s = stateNow(s);
  if(!s) return null;
  const a = ensure(s);
  syncTitles(s, a);
  const now = nowMonth(s);
  const all = geniuses(s, a.season);
  const player = playerRow(s, a);
  const totalIns = insertPlayer(all.slice(0, 100), player, a.rank, 100);
  const total = totalIns.rows.map((r, i) => Object.assign({}, r, { rank:i + 1, boardRank:i + 1, canChallenge:!r.isPlayer, overlevel:r.realm > player.realm }));
  const realmPool = all.filter(g => g.realm === player.realm);
  const realmIns = insertPlayer(realmPool, player, 0, 10);
  const realmRows = realmIns.rows.map((r, i) => Object.assign({}, r, { rank:i + 1, boardRank:i + 1, canChallenge:!r.isPlayer, overlevel:r.realm > player.realm }));
  const worldPool = all.filter(g => g.worldId === player.worldId);
  const worldIns = insertPlayer(worldPool, player, 0, 10);
  const worldRows = worldIns.rows.map((r, i) => Object.assign({}, r, { rank:i + 1, boardRank:i + 1, canChallenge:!r.isPlayer, overlevel:r.realm > player.realm }));
  const rivals = all.filter(g => g.isRival).map(g => ({
    id:g.id, name:g.name, title:g.title, realm:g.realm, realmName:realmName(g.realm),
    worldId:g.worldId, worldName:g.worldName, power:g.power, points:g.points, totalRank:g.totalRank,
    relation:g.relation, grudge:g.grudge, isRival:true
  })).sort((x, y) => x.totalRank - y.totalRank);
  return {
    season:a.season, month:now, seasonEnd:a.seasonEnd,
    player: {
      id:'player', name:player.name, rank:a.rank, effectiveRank:totalIns.rank, points:a.points,
      realm:player.realm, realmName:realmName(player.realm), worldId:player.worldId, worldName:player.worldName,
      power:player.power, wins:a.wins, losses:a.losses, streak:a.streak,
      realmRank:realmIns.rank, worldRank:worldIns.rank,
      titles:a.titles.map(t => t.name), titleBonus:titleBonus(s)
    },
    total, realm:{ realm:player.realm, realmName:realmName(player.realm), rows:realmRows },
    world:{ worldId:player.worldId, worldName:player.worldName, rows:worldRows },
    rivals,
    tournament: tournamentInfo(s)
  };
}
function fame(s){
  const a = ensure(s);
  const rank = a.rank;
  const tier = rank === 1 ? '诸天第一天骄' : rank > 0 && rank <= 10 ? '名动诸天' : rank > 0 && rank <= 50 ? '一方天骄' : rank > 0 ? '榜上有名' : '无名之辈';
  const bonus = titleBonus(s);
  return {
    rank, tier,
    priceMod: Math.round((1 - bonus.price - (rank === 1 ? 0.05 : rank > 0 && rank <= 10 ? 0.03 : 0)) * 100) / 100,
    repBonus: bonus.reputation + (rank === 1 ? 5 : rank > 0 && rank <= 10 ? 3 : rank > 0 && rank <= 50 ? 1 : 0),
    eventWeight: rank === 1 ? 1.5 : rank > 0 && rank <= 10 ? 1.3 : rank > 0 && rank <= 50 ? 1.15 : 1,
    title: tier
  };
}

function legacyChallenge(s, targetId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const now = nowMonth(s);
  if(a.lastChallengeAt >= now) return { ok:false, msg:'本月已经挑战过，下月再战' };
  const all = geniuses(s, a.season);
  const target = all.find(g => g.id === targetId);
  if(!target) return { ok:false, msg:'榜上没有这位天骄' };
  const pRow = playerRow(s, a);
  const overlevel = target.realm > pRow.realm;
  const lower = target.realm < pRow.realm - 1;
  const roll = unit(seedOf(s), 'arena-challenge:' + now + ':' + a.season + ':' + target.id + ':' + a.seq);
  const pPow = pRow.power;
  const tPow = target.power;
  let chance = clamp(0.5 + (pPow - tPow) / Math.max(60, tPow * 1.5), 0.08, 0.92);
  if(overlevel) chance = clamp(chance - 0.08, 0.06, 0.9);
  if(lower) chance = clamp(chance + 0.15, 0.1, 0.95);
  const win = roll < chance;
  const rankBefore = a.rank;
  let rankAfter = rankBefore;
  const gains = [], costs = [];
  let text = '', pointsDelta = 0;
  a.lastChallengeAt = now;
  a.seq += 1;
  if(win){
    a.wins += 1; a.streak += 1;
    if(overlevel) a.overWins = num(a.overWins, 0) + 1;
    const basePts = overlevel ? 40 : lower ? 12 : 25;
    const streakBonus = Math.min(20, a.streak * 3);
    const rankBonus = target.totalRank > 0 && target.totalRank <= 10 ? 20 : 0;
    pointsDelta = basePts + streakBonus + rankBonus;
    a.points = Math.round(num(a.points, 0) + pointsDelta);
    if(target.totalRank > 0 && target.totalRank <= 100){
      if(rankBefore === 0 || target.totalRank < rankBefore) rankAfter = target.totalRank;
      else rankAfter = Math.max(1, rankBefore - 2);
    } else {
      if(rankBefore === 0 && a.points >= 60) rankAfter = 100;
      else if(rankBefore > 0) rankAfter = Math.max(1, rankBefore - 1);
      else rankAfter = 0;
    }
    a.rank = rankAfter;
    const stonesGain = (overlevel ? 60 : 30) + (target.totalRank > 0 && target.totalRank <= 10 ? 30 : 0) + Math.min(30, a.streak * 5);
    addStones(s, stonesGain); gains.push('灵石 +' + stonesGain);
    if(overlevel){
      const n = grantFragment(s, 1); gains.push(n ? '帝经残页 +1' : '越级感悟');
      addInsight(s, 1); gains.push('悟性 +1');
      hype(s, '越级', 'mid', '越级挑战成功！' + target.name + '被一拳打飞！');
    } else {
      hype(s, '打脸', 'small', '挑战成功！');
    }
    if(target.isRival){
      a.rivalSlaps = num(a.rivalSlaps, 0) + 1;
      const repGain = politicsRep(s, 5, worldIdOf(s));
      gains.push('界域声望 +' + repGain);
      gains.push('当众打脸仇家 ' + target.name);
      hype(s, '打脸', 'big', '当众打脸！' + target.name + '放狠话反被反杀！');
      text = target.name + '赛前放话「三招之内让你跪下」。你上台，一拳。全场死寂——' + target.name + '飞了出去！当众打脸成功！';
    } else if(overlevel){
      text = '你以' + realmName(pRow.realm) + '越级挑战' + realmName(target.realm) + '的' + target.name + '！' + target.name + '连退七步，围观天骄集体失声：「此子……恐怖如斯！」';
    } else {
      text = '你击败' + target.name + '，排名升至第 ' + (rankAfter || '—') + ' 位。';
    }
    if(rankAfter === 1 && rankBefore !== 1){ gains.push('登顶诸天总榜第一'); hype(s, '震惊', 'big', '诸天第一天骄！'); }
    if(rankAfter > 0) politicsRep(s, rankAfter <= 10 ? 3 : 1, worldIdOf(s));
    combatSettle(s, { win:true, id:'v9arena_' + now + '_' + target.id + '_' + a.seq, name:target.name, source:'arena' });
    try { if(window.V9Sect && typeof V9Sect.onArenaWin === 'function') V9Sect.onArenaWin(s, { targetId:target.id, overlevel, rank:rankAfter }); } catch(_){}
  } else {
    a.losses += 1; a.streak = 0;
    if(overlevel) a.honorLosses = num(a.honorLosses, 0) + 1;
    const drop = overlevel ? 2 : 4;
    rankAfter = rankBefore > 0 ? Math.min(100, rankBefore + drop) : 0;
    a.rank = rankAfter;
    pointsDelta = overlevel ? -5 : -10;
    a.points = Math.max(0, Math.round(num(a.points, 0) + pointsDelta));
    const consol = overlevel ? 15 : 8;
    addStones(s, consol); gains.push('虽败犹荣：灵石 +' + consol);
    if(overlevel){ addInsight(s, 1); gains.push('虽败犹荣：悟性 +1'); }
    costs.push(rankBefore > 0 ? ('排名下降：第 ' + rankBefore + ' → 第 ' + rankAfter) : '排名未升');
    text = overlevel ? ('你越级挑战' + target.name + '，虽败犹荣！围观天骄记住了你的名字，还得了神秘老者赏识。') :
      ('你不敌' + target.name + '，排名下滑，但虽败犹荣，得了一份安慰奖。');
    hype(s, '越级', 'small', '虽败犹荣！');
    combatSettle(s, { win:false, id:'v9arena_' + now + '_' + target.id + '_' + a.seq, name:target.name, source:'arena' });
  }
  const row = {
    id:'ch_' + now + '_' + a.seq, at:now, targetId:target.id, targetName:target.name,
    targetRank:target.totalRank, targetRealm:target.realm, overlevel, win, pointsDelta,
    rankBefore, rankAfter, gains:gains.slice(), costs:costs.slice(), text
  };
  pushCap(a.challenges, row, 20, false);
  pushCap(a.history, { at:now, kind:'challenge', title:(win ? (overlevel ? '越级挑战 · ' : '挑战 · ') : '挑战失利 · ') + target.name, text, gains:gains.slice(), costs:costs.slice(), win, overlevel, rankBefore, rankAfter }, 40, false);
  a.lastResult = row;
  syncTitles(s, a);
  echo(s, 'v9_arena_' + now + '_' + a.seq, '天骄榜震动', text, 4);
  return { ok:true, win, overlevel, target:{ id:target.id, name:target.name, realm:target.realm, rank:target.totalRank }, rankBefore, rankAfter, pointsDelta, gains, costs, text, streak:a.streak };
}

function v10CombatApi(){
  try { return window.V10Combat && typeof V10Combat.start === 'function' && typeof V10Combat.quickResolve === 'function' ? V10Combat : null; }
  catch(_){ return null; }
}
function arenaEnemySpec(target, kind){
  const tag = kind === 'revenge' ? '宿敌复仇' : kind === 'defend' ? '守擂迎战' : '天骄榜挑战';
  return {
    id:target.id, name:target.name, title:target.title || '榜上天骄', realm:target.realm, layer:target.layer || 1,
    power:target.power, isBoss:false, signature:tag + '：对手会根据境界与战力临场变招。',
    mechanics:['arena'], scout:{ weakness:'观察敌方意图；蓄力大招用破招或防御拆解。', counters:['break','defend','dodge'] },
    rules:{ noFlee:false }
  };
}
function targetSnapshot(target){
  return {
    id:target.id, name:target.name, title:target.title || '', realm:target.realm, layer:target.layer || 1,
    power:target.power, points:target.points || 0, totalRank:target.totalRank || 100,
    isRival:!!target.isRival, grudge:target.grudge || 0, worldId:target.worldId || worldIdOf(null)
  };
}
function v10Challenge(s, targetId, opts){
  opts = opts || {};
  const V = v10CombatApi();
  if(!V) return null;
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s), now = nowMonth(s);
  if(a.pending){
    const active = typeof V.loadBattle === 'function' ? V.loadBattle(s, a.pending.battleId) : null;
    return { ok:false, pending:true, battleId:a.pending.battleId, battle:active || undefined, msg:'已有一场天骄挑战待完成，请先继续或放弃' };
  }
  if(a.lastChallengeAt >= now && !opts.ignoreCooldown) return { ok:false, msg:'本月已经挑战过，下月再战' };
  const target = geniuses(s, a.season).find(g => g.id === targetId);
  if(!target) return { ok:false, msg:'榜上没有这位天骄' };
  const mode = opts.mode === 'auto' ? 'auto' : opts.mode === 'quick' ? 'quick' : 'manual';
  const kind = ['challenge','defend','revenge'].indexOf(opts.kind) >= 0 ? opts.kind : 'challenge';
  const beforeAt = a.lastChallengeAt, beforeSeq = a.seq;
  a.lastChallengeAt = now; a.seq += 1;
  const token = 'v10a_' + now + '_' + a.seq;
  const snap = targetSnapshot(target);
  const meta = {
    source:'arena', deferReward:true, legacySettle:false, persistHp:false,
    arena:{ completeOnFinish:true, token, targetId:target.id, target:snap, kind, startedAt:now, mode }
  };
  const battleOpts = { mode, enemy:arenaEnemySpec(target, kind), id:token, meta, reward:null, maxTurns:opts.maxTurns };
  if(mode === 'manual'){
    const started = V.start(s, battleOpts);
    if(!started || !started.ok){ a.lastChallengeAt = beforeAt; a.seq = beforeSeq; return started || { ok:false, msg:'战斗无法启动' }; }
    a.pending = { token, targetId:target.id, battleId:started.id, mode, kind, at:now, target:snap };
    return { ok:true, pending:true, mode, kind, target:snap, battleId:started.id, battle:started.battle, text:'已进入天骄战，手动出招决定胜负。' };
  }
  a.pending = { token, targetId:target.id, battleId:token, mode, kind, at:now, target:snap };
  let result;
  if(mode === 'quick') result = V.quickResolve(s, battleOpts);
  else {
    const started = V.start(s, battleOpts);
    result = started && started.ok ? V.resolve(s, started.battle) : started;
  }
  if(result && result.arena) return result.arena;
  if(result && result.result && result.result.arena) return result.result.arena;
  if(result && result.ok === false){
    if(a.pending && a.pending.token === token) a.pending = null;
    return result;
  }
  return result || { ok:false, msg:'天骄战未能结算' };
}
function challenge(s, targetId, opts){
  s = stateNow(s);
  opts = opts || {};
  const mode = String(opts.mode || (opts.v10 === true ? 'manual' : '')).toLowerCase();
  if(opts.legacy === true || !mode || mode === 'legacy' || !v10CombatApi()) return legacyChallenge(s, targetId);
  if(mode === 'manual' || mode === 'auto' || mode === 'quick') return v10Challenge(s, targetId, Object.assign({}, opts, { mode }));
  return legacyChallenge(s, targetId);
}
function startChallenge(s, targetId, opts){
  return challenge(s, targetId, Object.assign({}, opts || {}, { mode:(opts && opts.mode) || 'manual' }));
}
function quickChallenge(s, targetId, opts){
  return challenge(s, targetId, Object.assign({}, opts || {}, { mode:'quick' }));
}

function applyArenaChallenge(s, target, win, opts){
  opts = opts || {};
  const a = ensure(s), now = nowMonth(s);
  const pRow = playerRow(s, a);
  const overlevel = target.realm > pRow.realm;
  const lower = target.realm < pRow.realm - 1;
  const kind = ['challenge','defend','revenge'].indexOf(opts.kind) >= 0 ? opts.kind : 'challenge';
  const rankBefore = a.rank;
  let rankAfter = rankBefore, pointsDelta = 0, text = '';
  const gains = [], costs = [];
  a.lastChallengeAt = Math.max(a.lastChallengeAt, now);
  if(win){
    a.wins += 1; a.streak += 1;
    if(overlevel) a.overWins = num(a.overWins, 0) + 1;
    const basePts = overlevel ? 40 : lower ? 12 : 25;
    const streakBonus = Math.min(20, a.streak * 3);
    const rankBonus = target.totalRank > 0 && target.totalRank <= 10 ? 20 : 0;
    pointsDelta = basePts + streakBonus + rankBonus;
    if(kind === 'defend'){
      a.defendStreak = Math.max(0, num(a.defendStreak, 0)) + 1;
      pointsDelta += Math.min(15, a.defendStreak * 2);
      gains.push('连续守擂 ' + a.defendStreak + ' 场');
    }
    if(kind === 'revenge' && target.isRival){
      a.revengeWins = Math.max(0, num(a.revengeWins, 0)) + 1;
      gains.push('宿敌复仇成功');
    }
    a.points = Math.round(num(a.points, 0) + pointsDelta);
    if(target.totalRank > 0 && target.totalRank <= 100){
      if(rankBefore === 0 || target.totalRank < rankBefore) rankAfter = target.totalRank;
      else rankAfter = Math.max(1, rankBefore - 2);
    } else {
      if(rankBefore === 0 && a.points >= 60) rankAfter = 100;
      else if(rankBefore > 0) rankAfter = Math.max(1, rankBefore - 1);
    }
    a.rank = rankAfter;
    const stonesGain = (overlevel ? 60 : 30) + (target.totalRank > 0 && target.totalRank <= 10 ? 30 : 0) + Math.min(30, a.streak * 5) + (kind === 'defend' ? 10 + Math.min(20, a.defendStreak * 2) : 0) + (kind === 'revenge' && target.isRival ? 20 : 0);
    addStones(s, stonesGain); gains.push('灵石 +' + stonesGain);
    if(overlevel){
      const n = grantFragment(s, 1); gains.push(n ? '帝经残页 +1' : '越级感悟');
      addInsight(s, 1); gains.push('悟性 +1');
      hype(s, '越级', 'mid', '越级挑战成功！' + target.name + '被一拳打飞！');
    } else hype(s, '打脸', 'small', '挑战成功！');
    if(target.isRival){
      a.rivalSlaps = num(a.rivalSlaps, 0) + 1;
      const repGain = politicsRep(s, 5 + (kind === 'revenge' ? 3 : 0), worldIdOf(s));
      gains.push('界域声望 +' + repGain);
      gains.push('当众打脸仇家 ' + target.name);
      hype(s, '打脸', 'big', '当众打脸！' + target.name + '放狠话反被反杀！');
    }
    if(kind === 'defend') text = '你守擂成功，连胜推至 ' + a.defendStreak + ' 场，围观修士高声喝彩。';
    else if(kind === 'revenge' && target.isRival) text = '宿敌复仇成功！你当众击败' + target.name + '，旧怨一朝清算，排名升至第 ' + (rankAfter || '—') + ' 位。';
    else if(target.isRival) text = target.name + '赛前放话「三招之内让你跪下」。你上台，一拳。全场死寂——' + target.name + '飞了出去！当众打脸成功！';
    else if(overlevel) text = '你以' + realmName(pRow.realm) + '越级挑战' + realmName(target.realm) + '的' + target.name + '！' + target.name + '连退七步，围观天骄集体失声：「此子……恐怖如斯！」';
    else text = '你击败' + target.name + '，排名升至第 ' + (rankAfter || '—') + ' 位。';
    if(rankAfter === 1 && rankBefore !== 1){ gains.push('登顶诸天总榜第一'); hype(s, '震惊', 'big', '诸天第一天骄！'); }
    if(rankAfter > 0) politicsRep(s, rankAfter <= 10 ? 3 : 1, worldIdOf(s));
    try { if(window.V9Sect && typeof V9Sect.onArenaWin === 'function') V9Sect.onArenaWin(s, { targetId:target.id, overlevel, rank:rankAfter }); } catch(_){}
  } else {
    a.losses += 1; a.streak = 0;
    if(overlevel) a.honorLosses = num(a.honorLosses, 0) + 1;
    if(kind === 'defend') a.defendStreak = 0;
    if(kind === 'revenge') a.revengeLosses = Math.max(0, num(a.revengeLosses, 0)) + 1;
    const drop = overlevel ? 2 : 4;
    rankAfter = rankBefore > 0 ? Math.min(100, rankBefore + drop) : 0;
    a.rank = rankAfter;
    pointsDelta = overlevel ? -5 : -10;
    a.points = Math.max(0, Math.round(num(a.points, 0) + pointsDelta));
    const consol = overlevel ? 15 : 8;
    addStones(s, consol); gains.push('虽败犹荣：灵石 +' + consol);
    if(overlevel){ addInsight(s, 1); gains.push('虽败犹荣：悟性 +1'); }
    costs.push(rankBefore > 0 ? ('排名下降：第 ' + rankBefore + ' → 第 ' + rankAfter) : '排名未升');
    if(opts.status === 'fled') text = '你脱离战斗，天骄榜记为守擂失利，未获排名奖励。';
    else if(kind === 'defend') text = '守擂失利，' + target.name + '攻破擂台，连续守擂中断。';
    else if(kind === 'revenge' && target.isRival) text = '复仇未成，' + target.name + '再胜一场，旧怨更深。';
    else if(overlevel) text = '你越级挑战' + target.name + '，虽败犹荣！围观天骄记住了你的名字，还得了神秘老者赏识。';
    else text = '你不敌' + target.name + '，排名下滑，但虽败犹荣，得了一份安慰奖。';
    hype(s, '越级', 'small', '虽败犹荣！');
  }
  const token = opts.token || ('v10a_' + now + '_' + a.seq);
  const battleId = opts.battleId || '';
  const row = {
    id:'ch_' + now + '_' + a.seq, token, battleId, replayId:battleId || token, at:now, kind,
    targetId:target.id, targetName:target.name, targetRank:target.totalRank || 100,
    targetRealm:target.realm, overlevel, win, pointsDelta, rankBefore, rankAfter,
    gains:gains.slice(), costs:costs.slice(), text, mode:opts.mode || 'manual'
  };
  pushCap(a.challenges, row, 20, false);
  pushCap(a.history, { at:now, kind:'challenge', title:(win ? (kind === 'defend' ? '守擂 · ' : kind === 'revenge' ? '复仇 · ' : overlevel ? '越级挑战 · ' : '挑战 · ') : (kind === 'defend' ? '守擂失利 · ' : kind === 'revenge' ? '复仇失利 · ' : '挑战失利 · ')) + target.name, text, gains:gains.slice(), costs:costs.slice(), win, overlevel, rankBefore, rankAfter }, 40, false);
  a.lastResult = row;
  syncTitles(s, a);
  echo(s, 'v9_arena_' + token, '天骄榜震动', text, 4);
  return { ok:true, win, overlevel, kind, target:{ id:target.id, name:target.name, realm:target.realm, rank:target.totalRank || 100 }, rankBefore, rankAfter, pointsDelta, gains, costs, text, streak:a.streak, defendStreak:a.defendStreak, revengeWins:a.revengeWins, replayId:battleId || token, row };
}

function completeV10Challenge(s, battle, status){
  s = stateNow(s);
  if(!s || !battle) return null;
  const a = ensure(s), meta = battle.meta && battle.meta.arena;
  if(!meta || !meta.targetId) return null;
  const token = String(meta.token || battle.id || '');
  if(token && a.v10Claims[token]) return Object.assign({}, JSON.parse(JSON.stringify(a.v10Claims[token])), { duplicate:true });
  if(a.pending && a.pending.token && token && a.pending.token !== token) return { ok:false, msg:'这场战斗不属于当前待结算的天骄挑战' };
  const all = geniuses(s, a.season);
  const target = all.find(g => g.id === meta.targetId) || (meta.target && meta.target.id ? Object.assign({ totalRank:100 }, meta.target) : null);
  if(!target) return { ok:false, msg:'天骄榜目标已失效' };
  const win = status === 'won';
  const result = applyArenaChallenge(s, target, win, { token, battleId:battle.id, mode:meta.mode || battle.mode, kind:meta.kind || 'challenge', status });
  const replayRow = {
    id:token || battle.id, battleId:battle.id || token, at:nowMonth(s), targetId:target.id, targetName:target.name,
    win, status, turns:battle.turn || 0, mode:meta.mode || battle.mode || 'manual', kind:meta.kind || 'challenge',
    replayId:battle.id || token, text:result.text
  };
  pushCap(a.v10Replays, replayRow, 24, false);
  if(token) a.v10Claims[token] = JSON.parse(JSON.stringify(result));
  const keys = Object.keys(a.v10Claims);
  if(keys.length > 32) keys.slice(0, keys.length - 32).forEach(k => delete a.v10Claims[k]);
  if(a.pending && a.pending.token === token) a.pending = null;
  combatSettle(s, { win, id:'v9arena_v10_' + (token || battle.id || a.seq), name:target.name, source:'arena' });
  return result;
}

function defendStreak(s, opts){
  opts = opts || {};
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  if(!v10CombatApi()) return { ok:false, msg:'V10 战斗模块尚未载入' };
  const a = ensure(s);
  const all = geniuses(s, a.season).filter(g => g.id !== 'player').slice(0, 20);
  if(!all.length) return { ok:false, msg:'榜上暂无可守擂的对手' };
  let target = null;
  if(opts.targetId) target = all.find(g => g.id === opts.targetId) || null;
  if(!target) target = all[(Math.max(0, num(a.defendStreak, 0)) + 3) % all.length];
  const res = challenge(s, target.id, { mode:opts.mode || 'quick', kind:'defend', ignoreCooldown:!!opts.ignoreCooldown });
  if(res && res.ok && res.kind === 'defend') res.defendStreak = a.defendStreak;
  return res;
}
function rivalRevenge(s, opts){
  opts = opts || {};
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  if(!v10CombatApi()) return { ok:false, msg:'V10 战斗模块尚未载入' };
  const a = ensure(s);
  const rivals = board(s).rivals || [];
  if(!rivals.length) return { ok:false, msg:'榜上暂无宿敌可复仇' };
  let target = opts.targetId ? rivals.find(r => r.id === opts.targetId) : rivals[0];
  if(!target) target = rivals[0];
  const res = challenge(s, target.id, { mode:opts.mode || 'quick', kind:'revenge', ignoreCooldown:!!opts.ignoreCooldown });
  if(res && res.ok && res.kind === 'revenge') res.revengeWins = a.revengeWins;
  return res;
}
function seasonHonor(s){
  s = stateNow(s);
  if(!s) return null;
  const a = ensure(s), f = fame(s), key = String(a.season);
  const saved = a.seasonHonors[key] && typeof a.seasonHonors[key] === 'object' ? a.seasonHonors[key] : null;
  return {
    ok:true, season:a.season, rank:a.rank, tier:f.tier, points:a.points, wins:a.wins, losses:a.losses,
    streak:a.streak, overWins:a.overWins, honorLosses:a.honorLosses, defendStreak:a.defendStreak,
    revengeWins:a.revengeWins, titles:a.titles.slice(), claimed:!!(saved && saved.claimed), honor:saved ? JSON.parse(JSON.stringify(saved)) : null
  };
}
function claimSeasonHonor(s){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s), key = String(a.season);
  if(a.rank <= 0) return { ok:false, msg:'尚未登上天骄榜，暂无可领赛季荣誉' };
  const saved = a.seasonHonors[key];
  if(saved && saved.claimed) return { ok:true, already:true, season:a.season, honor:JSON.parse(JSON.stringify(saved)), text:'本赛季荣誉已领取。' };
  const tier = a.rank === 1 ? '诸天第一天骄' : a.rank <= 10 ? '名动诸天' : a.rank <= 50 ? '一方天骄' : '榜上有名';
  const stones = a.rank === 1 ? 120 : a.rank <= 10 ? 60 : a.rank <= 50 ? 30 : 15;
  const insight = a.rank <= 10 ? 2 : 1;
  addStones(s, stones); addInsight(s, insight);
  const honor = { season:a.season, rank:a.rank, tier, stones, insight, at:nowMonth(s), claimed:true };
  a.seasonHonors[key] = honor;
  pushCap(a.history, { at:nowMonth(s), kind:'honor', title:'赛季荣誉 · ' + tier, text:'第 ' + a.season + ' 赛季荣誉结算：灵石 +' + stones + '，悟性 +' + insight + '。', gains:['灵石 +' + stones, '悟性 +' + insight], costs:[] }, 40, false);
  syncTitles(s, a);
  return { ok:true, already:false, season:a.season, honor:JSON.parse(JSON.stringify(honor)), gains:['灵石 +' + stones, '悟性 +' + insight], text:'领取第 ' + a.season + ' 赛季荣誉：' + tier + '。' };
}
function arenaReplays(s){
  s = stateNow(s);
  if(!s) return [];
  const a = ensure(s);
  let live = [];
  try { if(v10CombatApi() && V10Combat.replays) live = V10Combat.replays(s) || []; } catch(_){}
  return a.v10Replays.slice().reverse().map(row => {
    const detail = live.find(r => r && (r.battleId === row.battleId || r.id === row.replayId || r.id === row.battleId)) || null;
    return Object.assign({}, row, { detail:detail ? JSON.parse(JSON.stringify(detail)) : null });
  });
}
function arenaReplay(s, id){
  const list = arenaReplays(s);
  return list.find(r => r && (r.id === id || r.battleId === id || r.replayId === id || r.token === id)) || null;
}
function championship(s, opts){
  const res = enterTournament(s);
  if(res && res.ok) return Object.assign({}, res, { crossWorld:true, championship:'诸天跨界锦标赛', realBattleSupported:true });
  return res;
}

function makeEntrants(s, t, count){
  const seed = seedOf(s);
  const all = geniuses(s, ensure(s).season).slice().sort((x, y) => y.points - x.points);
  const picked = [];
  const usedWorlds = {};
  for(let i = 0; i < all.length && picked.length < count; i++){
    const g = all[i];
    if(usedWorlds[g.worldId] && picked.length < Math.min(5, count)) continue;
    usedWorlds[g.worldId] = true;
    picked.push({ id:g.id, name:g.name, title:g.title, realm:g.realm, worldId:g.worldId, power:g.power, points:g.points, isRival:g.isRival, isPlayer:false });
  }
  for(let i = 0; picked.length < count && i < all.length; i++){
    const g = all[i];
    if(picked.some(p => p.id === g.id)) continue;
    picked.push({ id:g.id, name:g.name, title:g.title, realm:g.realm, worldId:g.worldId, power:g.power, points:g.points, isRival:g.isRival, isPlayer:false });
  }
  const maxPow = Math.max.apply(null, picked.map(p => p.power).concat([playerPower(s)]));
  picked.forEach(p => { p.odds = Math.round(clamp(1.4 + (maxPow - p.power) / Math.max(1, maxPow) * 5.5, 1.4, 9) * 10) / 10; });
  return picked;
}
function startArenaTournament(s, now){
  const a = ensure(s);
  const seed = seedOf(s) + '|at|' + now + '|' + a.season;
  const t = {
    id:'at_' + now + '_' + a.season, month:now, stage:'signup', deadline:now + 1,
    entrants:[], rounds:[], commentary:[], audience:300 + (hash(seed + '|aud') % 500), result:null, playerIn:false
  };
  t.entrants = makeEntrants(s, t, 7);
  a.tournament = t;
  pushCap(a.history, { at:now, kind:'tournament-start', title:'诸天擂台赛开赛', text:'第 ' + a.season + ' 赛季擂台赛开赛，海选报名截止第 ' + t.deadline + ' 月。', gains:[], costs:[] }, 40, false);
  return t;
}
function simulateBracket(s, t, player){
  const seed = seedOf(s);
  const pool = arr(t.entrants).map(e => Object.assign({}, e));
  if(player) pool.push(player);
  let alive = pool.slice().sort((x, y) => h01(seed, 'at-bracket:' + t.id + ':' + x.id) - h01(seed, 'at-bracket:' + t.id + ':' + y.id));
  const rounds = [], commentary = [];
  const stageNames = ['海选', '淘汰', '决赛'];
  let playerOut = 0;
  for(let r = 0; r < 3; r++){
    const matches = [], winners = [];
    for(let i = 0; i < alive.length; i += 2){
      const x = alive[i], y = alive[i + 1];
      if(!y){ winners.push(x); continue; }
      const roll = h01(seed, 'at-match:' + t.id + ':' + r + ':' + x.id + ':' + y.id);
      const px = x.power * (0.72 + roll * 0.56);
      const py = y.power * (0.72 + (1 - roll) * 0.56);
      const winner = px >= py ? x : y;
      const loser = winner === x ? y : x;
      const upset = winner.power < loser.power;
      matches.push({ a:x.id, aName:x.name, b:y.id, bName:y.name, winner:winner.id, winnerName:winner.name, upset });
      winners.push(winner);
      if(loser.isPlayer && !playerOut) playerOut = r + 1;
      if(upset) commentary.push('第' + (r + 1) + '轮爆冷！' + winner.name + '掀翻' + loser.name + '！观众席炸了！');
      else commentary.push('第' + (r + 1) + '轮：' + winner.name + '击败' + loser.name + '。');
    }
    rounds.push({ round:r + 1, name:stageNames[r], matches });
    alive = winners;
  }
  const champion = alive[0] || null;
  if(champion && champion.isPlayer) playerOut = 0;
  return { rounds, commentary, champion, playerOut };
}
function trimBets(a){
  const keys = Object.keys(a.bets);
  if(keys.length > 20) keys.slice(0, keys.length - 20).forEach(k => delete a.bets[k]);
}
function settleTournamentBets(s, a, championId, tournamentId, nowArg){
  const results = [];
  const settledAt = Math.max(1, Math.round(num(nowArg, nowMonth(s))));
  Object.keys(a.bets).forEach(id => {
    const b = a.bets[id];
    if(!b || b.status !== 'open' || b.kind !== 'tournament') return;
    if(b.tournamentId && tournamentId && b.tournamentId !== tournamentId) return;
    const win = b.targetId === championId;
    b.status = win ? 'won' : 'lost';
    b.settledAt = settledAt;
    if(win){
      b.payout = Math.round(b.stakeValue * b.odds);
      addStones(s, b.payout);
      if(b.item === 'weapon'){ try { const arm = window.V7Armory && V7Armory.ensure(s); if(arm) arm.affinity = num(arm.affinity, 0) + 2; } catch(_){} }
      if(b.item === 'scripture'){ addInsight(s, 1); }
    } else {
      b.payout = 0;
      if(b.item === 'weapon'){ try { const arm = window.V7Armory && V7Armory.ensure(s); if(arm) arm.forgeStage = Math.max(0, num(arm.forgeStage, 0) - 1); } catch(_){} }
      if(b.item === 'scripture'){ try { const dao = window.V7Dao && V7Dao.ensure(s); if(dao){ const ids = Object.keys(obj(dao.scriptures)); if(ids.length) delete dao.scriptures[ids[ids.length - 1]]; } } catch(_){} }
    }
    results.push({ id:b.id, targetName:b.targetName, status:b.status, payout:b.payout, stakeText:b.stakeText });
  });
  return results;
}
function closeArenaTournamentNpc(s, a, month){
  const t = a.tournament;
  if(!t) return;
  const sim = simulateBracket(s, t, null);
  const betResults = settleTournamentBets(s, a, sim.champion ? sim.champion.id : '', t.id, month);
  t.stage = 'done';
  t.rounds = sim.rounds;
  t.commentary = sim.commentary.slice(-8);
  t.result = {
    placement:0, championId:sim.champion ? sim.champion.id : '', championName:sim.champion ? sim.champion.name : '',
    rounds:sim.rounds, commentary:sim.commentary.slice(-8), gains:[], costs:[],
    text:'擂台赛落幕，' + (sim.champion ? sim.champion.name : '无名者') + '夺冠。', bets:betResults
  };
  a.lastTournamentResult = t.result;
  a.tournamentAt = t.month + 3;
  arenaTradeImpact(s);
  pushCap(a.history, { at:month, kind:'tournament', title:'诸天擂台赛落幕', text:t.result.text, gains:[], costs:[] }, 40, false);
}
function tournamentInfo(s){
  const a = ensure(s);
  const now = nowMonth(s);
  const t = a.tournament;
  const openBets = Object.keys(a.bets).filter(k => a.bets[k] && a.bets[k].status === 'open').length;
  if(!t || t.stage === 'done'){
    return {
      active:false, stage:'idle', nextAt:a.tournamentAt, wait:Math.max(0, a.tournamentAt - now),
      canEnter:false, playerIn:false, entrants:0, entrantList:[], rounds:[], commentary:[],
      result:a.lastTournamentResult || null, bets:openBets
    };
  }
  return {
    active:true, id:t.id, month:t.month, stage:t.stage, deadline:t.deadline, wait:Math.max(0, t.deadline - now),
    canEnter:t.stage === 'signup' && !t.playerIn, playerIn:!!t.playerIn, entrants:arr(t.entrants).length,
    entrantList:arr(t.entrants).map(e => ({ id:e.id, name:e.name, title:e.title, realm:e.realm, power:e.power, odds:e.odds, isRival:!!e.isRival })),
    rounds:arr(t.rounds).slice(), result:t.result || null, audience:t.audience || 0,
    commentary:arr(t.commentary).slice(-6), bets:openBets
  };
}
function tournament(s, opts){
  const info = tournamentInfo(s);
  if(opts && opts.enter) return enterTournament(s);
  return info;
}
function enterTournament(s){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const a = ensure(s);
  const now = nowMonth(s);
  let t = a.tournament;
  if(!t || t.stage === 'done'){
    if(now < a.tournamentAt) return { ok:false, msg:'擂台赛尚未开赛（第 ' + a.tournamentAt + ' 月）' };
    t = startArenaTournament(s, now);
  }
  if(t.stage !== 'signup') return { ok:false, msg:'本届擂台赛报名已截止' };
  if(now > t.deadline){ closeArenaTournamentNpc(s, a, now); return { ok:false, msg:'本届擂台赛报名已截止' }; }
  if(t.playerIn) return { ok:false, msg:'你已经报名本届擂台赛' };
  t.playerIn = true;
  const player = { id:'player', name:String(s.name || '你'), realm:clamp(Math.round(num(s.realm, 0)), 0, 8), power:playerPower(s), isPlayer:true };
  const sim = simulateBracket(s, t, player);
  const placement = sim.playerOut === 0 ? 1 : sim.playerOut === 1 ? 4 : sim.playerOut === 2 ? 3 : 2;
  const gains = [], costs = [];
  let text = '';
  if(placement === 1){
    a.arenaWins = num(a.arenaWins, 0) + 1;
    a.points = Math.round(num(a.points, 0) + 80); gains.push('擂台积分 +80');
    addStones(s, 150); gains.push('灵石 +150');
    if(a.rank === 0) a.rank = 10; else a.rank = Math.max(1, a.rank - 5);
    gains.push('排名升至第 ' + a.rank);
    const repGain = politicsRep(s, 6, worldIdOf(s));
    gains.push('界域声望 +' + repGain);
    hype(s, '震惊', 'big', '擂台赛夺冠！全场高呼你的名字！');
    text = '擂台赛决赛，你一路横推，最终夺冠！观众席山呼海啸，解说嗓子都喊哑了！';
  } else if(placement === 2){
    a.points = Math.round(num(a.points, 0) + 40); gains.push('擂台积分 +40');
    addStones(s, 60); gains.push('灵石 +60');
    const repGain = politicsRep(s, 2, worldIdOf(s));
    gains.push('界域声望 +' + repGain);
    text = '擂台赛决赛惜败，屈居亚军。虽败犹荣，观众仍为你鼓掌。';
  } else if(placement === 3){
    a.points = Math.round(num(a.points, 0) + 20); gains.push('擂台积分 +20');
    addStones(s, 25); gains.push('灵石 +25');
    text = '擂台赛止步四强，你已名动一方。';
  } else {
    a.points = Math.round(num(a.points, 0) + 8); gains.push('擂台积分 +8');
    addStones(s, 10); gains.push('虽败犹荣：灵石 +10');
    text = '擂台赛海选出局，但虽败犹荣，得了一份安慰奖。';
  }
  const betResults = settleTournamentBets(s, a, sim.champion ? sim.champion.id : '', t.id, now);
  betResults.forEach(b => {
    if(b.status === 'won') gains.push('赌盘赢：灵石 +' + b.payout);
    else costs.push('赌盘输：' + b.stakeText);
  });
  t.stage = 'done';
  t.rounds = sim.rounds;
  t.commentary = sim.commentary.slice(-8);
  t.result = {
    placement, championId:sim.champion ? sim.champion.id : '', championName:sim.champion ? sim.champion.name : '',
    rounds:sim.rounds, commentary:sim.commentary.slice(-8), gains:gains.slice(), costs:costs.slice(), text, bets:betResults
  };
  a.lastTournamentResult = t.result;
  a.tournamentAt = t.month + 3;
  a.seq += 1;
  arenaTradeImpact(s);
  pushCap(a.history, { at:now, kind:'tournament', title:'诸天擂台赛 · ' + (placement === 1 ? '夺冠' : placement === 2 ? '亚军' : placement === 3 ? '四强' : '海选'), text, gains:gains.slice(), costs:costs.slice() }, 40, false);
  syncTitles(s, a);
  echo(s, 'v9_arena_tournament_' + t.id, '擂台赛落幕', text, 4);
  return { ok:true, placement, champion:sim.champion ? { id:sim.champion.id, name:sim.champion.name } : null, rounds:sim.rounds, commentary:sim.commentary.slice(-8), gains, costs, text, bets:betResults };
}

function bet(s, opt){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  opt = opt || {};
  const a = ensure(s);
  const now = nowMonth(s);
  const kind = opt.kind || 'duel';
  const item = opt.item || '';
  const amount = Math.max(10, Math.round(num(opt.amount, 50)));
  let stakeText = '', stakeValue = 0;
  if(item === 'weapon'){
    const arm = window.V7Armory && V7Armory.ensure ? V7Armory.ensure(s) : null;
    if(!arm || num(arm.forgeStage, 0) < 1) return { ok:false, msg:'没有可押的法宝（需先炼出本命器）' };
    stakeText = '法宝（本命器）'; stakeValue = 120;
  } else if(item === 'scripture'){
    const dao = window.V7Dao && V7Dao.ensure ? V7Dao.ensure(s) : null;
    if(!dao || !Object.keys(obj(dao.scriptures)).length) return { ok:false, msg:'没有可押的帝经（需先参悟一门帝经）' };
    stakeText = '帝经'; stakeValue = 200;
  } else {
    if(num(s.stones, 0) < amount) return { ok:false, msg:'灵石不足（需 ' + amount + '）' };
    stakeText = '灵石 ' + amount; stakeValue = amount;
  }
  if(kind === 'tournament'){
    const t = a.tournament;
    if(!t || t.stage !== 'signup') return { ok:false, msg:'眼下没有可下注的擂台赛' };
    const targetId = opt.targetId || 'player';
    let target = null;
    if(targetId === 'player') target = { id:'player', name:String(s.name || '你'), power:playerPower(s) };
    else target = arr(t.entrants).find(e => e.id === targetId);
    if(!target) return { ok:false, msg:'擂台赛里没有这位选手' };
    const maxPow = Math.max.apply(null, arr(t.entrants).map(e => e.power).concat([playerPower(s)]));
    const odds = Math.round(clamp(1.4 + (maxPow - target.power) / Math.max(1, maxPow) * 5.5, 1.4, 9) * 10) / 10;
    if(!item) s.stones = Math.round(num(s.stones, 0) - amount);
    a.seq += 1;
    const id = 'bet_' + now + '_' + a.seq;
    const row = {
      id, kind:'tournament', targetId:target.id, targetName:target.name, amount:item ? 0 : amount, item,
      stakeText, stakeValue, odds, status:'open', at:now, settledAt:0, payout:0, tournamentId:t.id
    };
    a.bets[id] = row;
    trimBets(a);
    pushCap(a.history, { at:now, kind:'bet', title:'擂台赌盘 · 押' + target.name, text:'你押' + stakeText + '赌' + target.name + '夺冠，赔率 ' + odds + '。', gains:[], costs:[stakeText] }, 40, false);
    return { ok:true, bet:row, text:'你押' + stakeText + '赌' + target.name + '夺冠，赔率 ' + odds + '。', costs:[stakeText] };
  }
  const targetId = opt.targetId || '';
  const all = geniuses(s, a.season);
  const target = all.find(g => g.id === targetId);
  if(!target) return { ok:false, msg:'榜上没有这位天骄' };
  const pPow = playerPower(s);
  const roll = unit(seedOf(s), 'arena-bet:' + now + ':' + target.id + ':' + a.seq);
  const chance = clamp(0.5 + (pPow - target.power) / Math.max(60, target.power * 1.5), 0.08, 0.92);
  const win = roll < chance;
  const odds = Math.round(clamp(1.2 + target.power / Math.max(40, pPow) * 0.9, 1.3, 3.5) * 10) / 10;
  if(!item) s.stones = Math.round(num(s.stones, 0) - amount);
  a.seq += 1;
  const id = 'bet_' + now + '_' + a.seq;
  const gains = [], costs = [stakeText];
  let payout = 0, text = '';
  if(win){
    payout = Math.round(stakeValue * odds);
    addStones(s, payout);
    gains.push('赌斗赢：灵石 +' + payout);
    a.points = Math.round(num(a.points, 0) + 10); gains.push('擂台积分 +10');
    if(item === 'weapon'){ try { const arm = V7Armory.ensure(s); arm.affinity = num(arm.affinity, 0) + 2; } catch(_){} }
    if(item === 'scripture'){ addInsight(s, 1); gains.push('悟性 +1'); }
    text = '赌斗台上，你击败' + target.name + '！押注翻倍，灵石 +' + payout + '！';
    hype(s, '暴富', 'mid', '赌斗暴富！灵石 +' + payout + '！');
  } else {
    if(item === 'weapon'){ try { const arm = V7Armory.ensure(s); arm.forgeStage = Math.max(0, num(arm.forgeStage, 0) - 1); } catch(_){} }
    if(item === 'scripture'){ try { const dao = V7Dao.ensure(s); const ids = Object.keys(obj(dao.scriptures)); if(ids.length) delete dao.scriptures[ids[ids.length - 1]]; } catch(_){} }
    costs.push('赌注全失');
    text = '赌斗失利，' + target.name + '技高一筹，赌注全失。';
  }
  const row = {
    id, kind:'duel', targetId:target.id, targetName:target.name, amount:item ? 0 : amount, item,
    stakeText, stakeValue, odds, status:win ? 'won' : 'lost', at:now, settledAt:now, payout
  };
  a.bets[id] = row;
  trimBets(a);
  pushCap(a.history, { at:now, kind:'bet', title:'赌斗 · ' + target.name, text, gains:gains.slice(), costs:costs.slice() }, 40, false);
  return { ok:true, win, bet:row, payout, gains, costs, text };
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
    if(month >= a.seasonEnd){
      a.season += 1;
      a.seasonEnd = month + 6;
      a.points = Math.max(0, Math.floor(num(a.points, 0) * 0.5));
      if(a.rank > 0) a.rank = Math.min(100, a.rank + 3);
      pushCap(a.history, { at:month, kind:'season', title:'天骄榜新赛季', text:'第 ' + a.season + ' 赛季开启，诸天榜单重新洗牌。', gains:[], costs:[] }, 40, false);
      changed++;
    }
    if(a.rank > 0){
      const tier = a.rank === 1 ? 4 : a.rank <= 10 ? 3 : a.rank <= 50 ? 2 : 1;
      const stones = tier === 4 ? 120 : tier === 3 ? 60 : tier === 2 ? 30 : 15;
      addStones(s, stones);
      const rep = tier === 4 ? 4 : tier === 3 ? 2 : tier === 2 ? 1 : 0;
      if(rep) politicsRep(s, rep, worldIdOf(s), false);
      a.points = Math.round(num(a.points, 0) + (tier >= 3 ? 8 : 4));
      a.lastReward = { at:month, stones, rep, rank:a.rank };
      changed++;
    }
    if(!a.tournament || a.tournament.stage === 'done'){
      if(month >= a.tournamentAt){ startArenaTournament(s, month); changed++; }
    } else if(a.tournament.stage === 'signup' && month > a.tournament.deadline){
      closeArenaTournamentNpc(s, a, month);
      changed++;
    }
    syncTitles(s, a);
  }
  a.lastTick = m;
  return changed;
}
function unlocked(s, a){
  if(!s || !s.created) return false;
  if(num(s.realm, 0) >= 1 || num(s.worldMonths, 0) >= 12) return true;
  if(found(s, 'rivals')) return true;
  if(s.v58Rivals && (arr(s.v58Rivals.roster).length || arr(s.v58Rivals.history).length)) return true;
  return !!(a && (num(a.rank, 0) > 0 || num(a.wins, 0) > 0 || num(a.points, 0) > 0 || arr(a.history).length || arr(a.challenges).length));
}
function visible(s){
  s = stateNow(s);
  return unlocked(s, s && s.v9Arena);
}

function rowHtml(r, s, a, now){
  const E = esc;
  const can = !r.isPlayer && a.lastChallengeAt < now;
  const hasV10 = !!v10CombatApi();
  const tag = r.isPlayer ? '（你）' : r.isRival ? '（仇家）' : '';
  return '<div class="v8-row"><b>#' + r.rank + ' ' + E(r.name) + tag + '</b><span>' + E(realmName(r.realm)) + ' · 战力 ' + r.power + ' · 积分 ' + r.points +
    (r.isPlayer ? '' : ' <button type="button" class="v8-inline-btn" data-v9arena="challenge" data-target="' + E(r.id) + '"' + (can ? '' : ' disabled') + '>' + (r.overlevel ? '越级挑战' : '挑战') + '</button>' +
      (hasV10 ? ' <button type="button" class="v8-inline-btn" data-v9arena="challenge" data-mode="manual" data-target="' + E(r.id) + '"' + (can ? '' : ' disabled') + '>手动</button><button type="button" class="v8-inline-btn" data-v9arena="challenge" data-mode="quick" data-target="' + E(r.id) + '"' + (can ? '' : ' disabled') + '>速战</button>' : '')) + '</span></div>';
}
function panelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const a = ensure(s);
  const E = esc;
  const now = nowMonth(s);
  const b = board(s);
  const f = fame(s);
  const t = tournamentInfo(s);
  const headCard = '<div class="v8-card"><div class="v8-card-head"><b>天骄榜 · ' + E(f.tier) + '</b><span>第 ' + a.season + ' 赛季 · 第 ' + now + ' 月</span></div>' +
    '<div class="v8-tags"><span class="v8-tag">总榜 ' + (a.rank > 0 ? '第 ' + a.rank : '未上榜') + '</span><span class="v8-tag">积分 ' + a.points + '</span><span class="v8-tag">胜 ' + a.wins + ' / 负 ' + a.losses + '</span><span class="v8-tag">连胜 ' + a.streak + '</span><span class="v8-tag">战力 ' + playerPower(s) + '</span></div>' +
    '<div class="v8-note">名动诸天：' + E(f.tier) + ' · 事件权重 ×' + f.eventWeight + ' · 商价 ×' + f.priceMod + ' · 界域声望加成 +' + f.repBonus + '。每月上榜可领奖励。</div>' +
    (a.titles.length ? '<div class="v8-tags">' + a.titles.map(x => '<span class="v8-tag">' + E(x.name) + '</span>').join('') + '</div>' : '') + '</div>';
  const totalHtml = b.total.slice(0, 15).map(r => rowHtml(r, s, a, now)).join('');
  const totalCard = '<div class="v8-card"><div class="v8-card-head"><b>诸天总榜 · 前 100</b><span>展示前 15</span></div>' + totalHtml + '</div>';
  const realmHtml = b.realm.rows.map(r => rowHtml(r, s, a, now)).join('');
  const realmCard = '<div class="v8-card"><div class="v8-card-head"><b>境界榜 · ' + E(b.realm.realmName) + '</b><span>同境前 10</span></div>' + (realmHtml || '<div class="v8-empty">同境暂无天骄。</div>') + '</div>';
  const worldHtml = b.world.rows.map(r => rowHtml(r, s, a, now)).join('');
  const worldCard = '<div class="v8-card"><div class="v8-card-head"><b>世界榜 · ' + E(b.world.worldName) + '</b><span>本界前 10</span></div>' + (worldHtml || '<div class="v8-empty">本界暂无天骄。</div>') + '</div>';
  const rivalHtml = b.rivals.map(r => '<div class="v8-row"><b>' + E(r.name) + ' · ' + E(r.title) + '</b><span>总榜 #' + r.totalRank + ' · ' + E(r.realmName) + ' · 战力 ' + r.power + ' · 怨气 ' + r.grudge +
    ' <button type="button" class="v8-inline-btn" data-v9arena="challenge" data-target="' + E(r.id) + '"' + (a.lastChallengeAt < now ? '' : ' disabled') + '>打脸</button></span></div>').join('');
  const rivalCard = '<div class="v8-card"><div class="v8-card-head"><b>榜上仇家</b><span>' + b.rivals.length + ' 人</span></div>' + (rivalHtml || '<div class="v8-empty">榜上暂无仇家。</div>') + '</div>';
  const tCard = '<div class="v8-card"><div class="v8-card-head"><b>诸天擂台赛</b><span>' + (t.active ? '第 ' + a.season + ' 赛季 · 报名截止第 ' + t.deadline + ' 月' : '下一届第 ' + t.nextAt + ' 月（' + t.wait + ' 月后）') + '</span></div>' +
    (t.active ? '<div class="v8-note">海选 → 淘汰 → 决赛 · 观众 ' + t.audience + ' 人 · 参赛 ' + t.entrants + ' 人。赌盘已开，爆冷随时发生！</div>' +
      '<div class="v8-note">' + t.entrantList.slice(0, 4).map(e => E(e.name) + '（' + E(realmName(e.realm)) + ' · 赔率 ' + e.odds + '）').join('；') + '</div>' +
      (t.canEnter ? '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v9arena="enterTournament">报名参赛</button><button type="button" class="v8-btn" data-v9arena="bettour" data-target="' + E(t.entrantList[0] ? t.entrantList[0].id : '') + '">押 50 赌冠军</button></div>' :
        '<div class="v8-meta">' + (t.playerIn ? '你已参赛，本届擂台赛已落幕。' : '本届报名已截止。') + '</div>') :
      '<div class="v8-note">每 3 月一届擂台赛，海选 → 淘汰 → 决赛，可押灵石 / 法宝 / 帝经赌冠军。</div>') +
    (t.result ? '<div class="v8-note">上届：' + E(t.result.text || '') + '</div>' : '') + '</div>';
  const top3 = b.total.filter(r => !r.isPlayer).slice(0, 3);
  const betHtml = top3.map(r => '<button type="button" class="v8-btn" data-v9arena="bet" data-target="' + E(r.id) + '" data-amount="50">押 50 赌斗 ' + E(r.name) + '</button>').join('');
  const betCard = '<div class="v8-card"><div class="v8-card-head"><b>赌斗</b><span>押灵石 / 法宝 / 帝经</span></div><div class="v8-note">赢则暴富，输则破产。也可在擂台赛报名期押冠军。</div><div class="v8-actions">' + betHtml + '</div></div>';
  const titleHtml = titles(s).map(x => '<div class="v8-row"><b>' + E(x.name) + (x.unlocked ? '（已解锁）' : '（未解锁）') + '</b><span>' + E(x.desc) + ' · 战力 +' + Math.round(num(x.bonus.power, 0) * 100) + '%</span></div>').join('');
  const titleCard = '<div class="v8-card"><div class="v8-card-head"><b>称号</b><span>' + a.titles.length + ' / ' + TITLES.length + '</span></div>' + titleHtml + '</div>';
  const histHtml = a.history.slice(-6).reverse().map(h => '<div class="v8-row"><b>' + E(h.title) + '</b><span>第 ' + h.at + ' 月 · ' + E(h.text || '') + '</span></div>').join('');
  const histCard = '<div class="v8-card"><div class="v8-card-head"><b>擂台近事</b><span>最多 40 条</span></div>' + (histHtml || '<div class="v8-empty">还没有挑战记录。</div>') + '</div>';
  const v10Card = v10CombatApi() ? '<div class="v8-card"><div class="v8-card-head"><b>策略实战</b><span>真实回合 · 手动/速战</span></div>' +
    '<div class="v8-note">天骄战可亲自出招，也可一键速战；蓄力、破招、护盾与功法均按真实战斗结算。连续守擂 ' + a.defendStreak + ' 场 · 宿敌复仇 ' + a.revengeWins + ' 胜 · 回放 ' + a.v10Replays.length + ' 条。</div>' +
    '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v9arena="defend">连续守擂</button><button type="button" class="v8-btn" data-v9arena="revenge">宿敌复仇</button><button type="button" class="v8-btn" data-v9arena="honor">领取赛季荣誉</button></div></div>' : '';
  return '<section id="v9ArenaPanel" class="v8-panel" data-v9panel="arena">' + headCard + v10Card + totalCard + realmCard + worldCard + rivalCard + tCard + betCard + titleCard + histCard + '</section>';
}
function refresh(s){
  const body = document.querySelector('#modalRoot .modal-body[data-v9panel="arena"]');
  if(!body) return;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
}
function openPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>天骄榜 · 诸天擂台</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v9panel="arena">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起天骄榜</button></div>', false);
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v9arena]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = stateNow();
  if(!s) return;
  const act = el.getAttribute('data-v9arena');
  let res = null;
  if(act === 'challenge') res = challenge(s, el.getAttribute('data-target') || '', { mode:el.getAttribute('data-mode') || 'manual' });
  else if(act === 'defend') res = defendStreak(s, {});
  else if(act === 'revenge') res = rivalRevenge(s, {});
  else if(act === 'honor') res = claimSeasonHonor(s);
  else if(act === 'enterTournament') res = enterTournament(s);
  else if(act === 'bet') res = bet(s, { kind:'duel', targetId:el.getAttribute('data-target') || '', amount:num(el.getAttribute('data-amount'), 50) });
  else if(act === 'bettour') res = bet(s, { kind:'tournament', targetId:el.getAttribute('data-target') || '', amount:50 });
  if(res && typeof window.toast === 'function'){ try { window.toast(res.ok ? (res.text || '已办妥') : (res.msg || '未能办成')); } catch(_){} }
  try { if(window.saveState) saveState(); } catch(_){}
  refresh(s);
  try { if(window.__v6AfterAction) window.__v6AfterAction(); } catch(_){}
}
function boot(){ document.addEventListener('click', handleClick, true); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V9Arena = {
  version:'9.0.0', TITLES,
  ensure, tick, visible, board, challenge, tournament, enterTournament, bet, titles,
  titleBonus, fame, playerPower, panelHtml, openPanel,
  legacyChallenge, startChallenge, quickChallenge, completeV10Challenge,
  defendStreak, rivalRevenge, seasonHonor, claimSeasonHonor, replays:arenaReplays, replay:arenaReplay,
  championship
};
})();
