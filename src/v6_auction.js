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
function pick(list, seed, key){ return list[Math.floor(h01(seed, key) * list.length) % list.length]; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }

const BIDDERS = [
  { name:'沈万灯', title:'南城商会掌柜', goal:'压低价钱收古物', temperament:'精明', interest:['relic','map','ledger'] },
  { name:'闻鹤声', title:'书院讲席', goal:'替书院寻一册旧经', temperament:'克制', interest:['book','jade','relic'] },
  { name:'白鹭娘', title:'星槎船主', goal:'换来能在海上保命的东西', temperament:'果断', interest:['weapon','jade','pill'] },
  { name:'陆铁衣', title:'矿山管事', goal:'替东家抢下矿脉线索', temperament:'强硬', interest:['ore','map','weapon'] },
  { name:'苏青囊', title:'药庐传人', goal:'寻找失传的药引', temperament:'谨慎', interest:['herb','pill','book'] },
  { name:'谢无咎', title:'游方鉴师', goal:'从真假之间赚一笔', temperament:'多疑', interest:['relic','jade','ledger'] },
  { name:'秦照夜', title:'天骄随侍', goal:'替少主试探各家底线', temperament:'骄傲', interest:['weapon','book','pill'] },
  { name:'叶归舟', title:'渡口商贩', goal:'替乡里换回一件过冬的器物', temperament:'朴实', interest:['herb','ore','pill'] }
];
const LOT_TEMPLATES = [
  { id:'bronze_lamp', name:'青铜照骨灯', kind:'relic', source:'旧朝秘藏', desc:'灯罩里没有油，灯芯却能把人的骨架照出一层淡金。', base:92, reward:{ bag:{ jade:1 }, insight:1 }, cost:{ heart:1 } },
  { id:'jade_scale', name:'玉鳞残片', kind:'jade', source:'星海遗舟', desc:'残片贴在掌心会自己调整方向，像在寻找另一块同类。', base:118, reward:{ bag:{ jade:2 } }, cost:{ heart:0 } },
  { id:'ink_map', name:'墨纹残图', kind:'map', source:'旧山河司', desc:'图上只有三座山，山之间画着一条会移动的细线。', base:86, reward:{ insight:2, bag:{ jade:1 } }, cost:{ heart:1 } },
  { id:'red_thread', name:'朱砂旧线', kind:'relic', source:'古庙废墟', desc:'旧线一端系着铜扣，另一端在风里始终指向地宫深处。', base:74, reward:{ bag:{ jade:1 }, insight:1 }, cost:{ heart:1 } },
  { id:'iron_ledger', name:'铁线账册', kind:'ledger', source:'商会旧库', desc:'账页被水泡过，仍能认出几笔没有结清的旧债。', base:66, reward:{ insight:1, stones:18 }, cost:{ heart:0 } },
  { id:'frost_herb', name:'霜心草', kind:'herb', source:'北地药行', desc:'草叶一碰就结白霜，根须里却留着一点暖意。', base:58, reward:{ bag:{ herb:3 }, insight:1 }, cost:{ heart:0 } },
  { id:'black_ore', name:'乌金矿母', kind:'ore', source:'后山旧矿', desc:'矿石表面有细密的星点，敲一下会发出沉闷的回声。', base:104, reward:{ bag:{ ore:4 } }, cost:{ heart:1 } },
  { id:'broken_sword', name:'断锋古剑', kind:'weapon', source:'古战场', desc:'剑身只剩半截，断口却仍然锋利得能割开纸页。', base:132, reward:{ bag:{ core:2 }, insight:1 }, cost:{ heart:2 } },
  { id:'cloud_pill', name:'云纹丹', kind:'pill', source:'丹霞丹鼎阁', desc:'丹纹像云，药香却带着一点焦味，没人敢先试。', base:98, reward:{ bag:{ qiPill:2 }, insight:1 }, cost:{ heart:1 } },
  { id:'old_letter', name:'无名旧札', kind:'book', source:'书院废纸堆', desc:'札上没有落款，只有一句被反复描粗的批注。', base:62, reward:{ insight:2 }, cost:{ heart:1 } },
  { id:'star_sand', name:'星砂瓶', kind:'jade', source:'星槎夜拍旧藏', desc:'瓶底沉着一点银蓝细砂，摇动时像有极远的潮声。', base:126, reward:{ bag:{ jade:2 }, insight:1 }, cost:{ heart:1 } },
  { id:'clan_seal', name:'残氏家印', kind:'relic', source:'旧世家库房', desc:'印面缺了一角，仍能认出半个旧姓和一道未清的债。', base:80, reward:{ insight:1, stones:12 }, cost:{ heart:2 } }
];

let focusId = '';

function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  if(!s.v6Auction || typeof s.v6Auction !== 'object'){
    s.v6Auction = { nextAt:nowMonth(s) + 18, lots:[], bidders:[], reputation:0, history:[] };
  }
  const a = s.v6Auction;
  if(!Array.isArray(a.lots)) a.lots = [];
  if(!Array.isArray(a.bidders)) a.bidders = [];
  if(!Array.isArray(a.history)) a.history = [];
  if(typeof a.nextAt !== 'number' || !Number.isFinite(a.nextAt)) a.nextAt = nowMonth(s) + 18;
  if(typeof a.reputation !== 'number' || !Number.isFinite(a.reputation)) a.reputation = 0;
  a.reputation = clamp(Math.round(a.reputation), 0, 100);
  a.lots = a.lots.filter(x => x && typeof x === 'object').slice(0, 8);
  a.bidders = a.bidders.filter(x => x && typeof x === 'object').slice(0, 5);
  a.history = a.history.filter(x => x && typeof x === 'object').slice(0, 20);
  return a;
}

function bidderRows(s, seed, lots){
  const rows = [];
  const start = hash(seed + '|auction-bidders') % BIDDERS.length;
  for(let i = 0; i < 5; i++){
    const def = BIDDERS[(start + i) % BIDDERS.length];
    const target = lots.length ? lots[(i * 3 + hash(seed + '|bid-target|' + i)) % lots.length] : null;
    rows.push({
      id:'b' + i, name:def.name, title:def.title, goal:def.goal, temperament:def.temperament,
      interest:def.interest.slice(), wealth:60 + (hash(seed + '|wealth|' + i) % 90),
      relation:Math.round(h01(seed, 'bid-relation|' + i) * 24) - 4, mood:'观望',
      targetId:target ? target.id : '', alert:0, outbid:0
    });
  }
  return rows;
}

function lotRows(s, seed, theme){
  const count = 6 + (hash(seed + '|lot-count') % 3);
  const rows = [];
  const used = {};
  for(let i = 0; i < count; i++){
    let def = LOT_TEMPLATES[(hash(seed + '|lot|' + i) + i * 5) % LOT_TEMPLATES.length];
    let guard = 0;
    while(used[def.id] && guard++ < LOT_TEMPLATES.length) def = LOT_TEMPLATES[(LOT_TEMPLATES.indexOf(def) + 1) % LOT_TEMPLATES.length];
    used[def.id] = true;
    const value = def.base + (hash(seed + '|value|' + i) % 24) - 8;
    const step = Math.max(6, Math.round(value * (0.08 + h01(seed, 'step|' + i) * 0.05)));
    rows.push({
      id:'lot_' + i, defId:def.id, name:def.name, kind:def.kind, source:def.source, desc:def.desc,
      baseValue:def.base, value, currentBid:Math.round(value * 0.38 / 5) * 5, step, round:1,
      startedAt:nowMonth(s), status:'open', leader:'', playerBid:0, playerLeader:false,
      identified:false, estimated:false, probed:false, favorUsed:false,
      actions:[], reward:JSON.parse(JSON.stringify(def.reward || {})), cost:JSON.parse(JSON.stringify(def.cost || {})),
      theme:theme || '星槎夜拍'
    });
  }
  return rows;
}

function startAuction(s, opts){
  opts = opts || {};
  const a = ensure(s);
  if(!a) return { ok:false };
  if(a.lots.length) return { ok:true, active:true, resumed:true };
  const now = nowMonth(s);
  const seed = seedOf(s) + '|auction|' + now + '|' + (opts.source || 'night');
  const theme = opts.theme || (window.V6Discovery && V6Discovery.isFound(s, 'worlds') ? '星槎夜拍' : '万界夜拍');
  const lots = lotRows(s, seed, theme);
  const bidders = bidderRows(s, seed, lots);
  a.lots = lots;
  a.bidders = bidders;
  a.nextAt = now;
  focusId = lots[0] ? lots[0].id : '';
  return { ok:true, active:true, lots:lots.length, bidders:bidders.length };
}

function invite(s){
  const a = ensure(s);
  if(!a) return null;
  if(!a.lots.length) a.nextAt = Math.min(a.nextAt, nowMonth(s) + 1);
  return a;
}

function activeRound(a){ return a && a.lots.length ? Math.max(1, Math.min(3, Math.round(num(a.lots[0].round, 1)))) : 0; }
function committedStones(a){
  return (a.lots || []).reduce((sum, lot) => sum + (lot.playerLeader ? Math.round(num(lot.playerBid, 0)) : 0), 0);
}
function bidderForLot(a, lot, preferRelation){
  const list = a.bidders || [];
  if(!list.length) return null;
  const target = list.find(b => b.targetId === lot.id);
  if(target && !preferRelation) return target;
  return list.slice().sort((x, y) => (preferRelation ? (y.relation || 0) - (x.relation || 0) : (y.wealth || 0) - (x.wealth || 0)))[0];
}
function revealLot(s, a, lot, action){
  const seed = seedOf(s) + '|auction|' + lot.id;
  if(action === 'identify'){
    if(lot.identified) return { ok:false, msg:'这件拍品已经鉴定过。' };
    if(num(s.stones, 0) < 6) return { ok:false, msg:'鉴定需要 6 枚灵石。' };
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 6));
    lot.identified = true;
    lot.actions.push({ round:lot.round, act:action, text:'你请鉴师看过成色，确认了估价与隐患。' });
    return { ok:true, text:`鉴师把${lot.name}翻看两遍，指给你看一处容易看漏的旧痕。估价约 ${lot.value} 灵石，隐患也一并看清了。` };
  }
  if(action === 'estimate'){
    if(lot.estimated) return { ok:false, msg:'已经估过这一件。' };
    lot.estimated = true;
    const b = bidderForLot(a, lot, false);
    if(b) b.alert = clamp((b.alert || 0) + 1, 0, 5);
    lot.actions.push({ round:lot.round, act:action, text:'你没有上手，只按来历和成色估了一遍。' });
    return { ok:true, text:`你从木纹和封蜡看出${lot.name}来自${lot.source}，心里有了一个大概的价钱。旁人却注意到你多看了它两眼。` };
  }
  if(action === 'probe'){
    if(lot.probed) return { ok:false, msg:'已经试探过这一件。' };
    lot.probed = true;
    const b = bidderForLot(a, lot, false);
    if(b){ b.relation = clamp((b.relation || 0) - 2, -100, 100); b.mood = '不悦'; }
    lot.actions.push({ round:lot.round, act:action, text:'你用闲话试探旁人，对方没有完全露底。' });
    return { ok:true, text:`你问起${b ? b.name : '旁人'}为何总看这件东西，对方笑了笑，只说家里有人等着。你看出了他的目标，也让他记住了你的试探。` };
  }
  if(action === 'favor'){
    if(lot.favorUsed) return { ok:false, msg:'这份人情已经用过。' };
    lot.favorUsed = true;
    const b = bidderForLot(a, lot, true);
    if(!b) return { ok:false, msg:'席间没有可托人情的人。' };
    b.relation = clamp((b.relation || 0) - 8, -100, 100);
    b.mood = '记下人情';
    lot.actions.push({ round:lot.round, act:action, text:'你托人情换来一条不肯公开的线索。' });
    return { ok:true, text:`你向${b.name}递去旧日信物。对方压低声音说出${lot.name}的来路，也把这份人情记在了账上。` };
  }
  return { ok:false, msg:'这件拍品没有这种动作。' };
}

function npcBids(s, a, lot){
  const round = Math.max(1, Math.min(3, Math.round(num(lot.round, 1))));
  if(lot.status !== 'open') return;
  const seed = seedOf(s) + '|auction-npc|' + lot.id + '|' + round;
  const bidders = (a.bidders || []).filter(b => b.wealth > 0);
  bidders.forEach((b, i) => {
    const match = (b.interest || []).indexOf(lot.kind) >= 0 || b.targetId === lot.id;
    const desire = h01(seed, b.id + '|' + i);
    const threshold = match ? 0.34 : 0.68;
    if(desire < threshold) return;
    const raise = lot.step + Math.floor(h01(seed, b.id + '|raise') * lot.step);
    const next = lot.currentBid + raise;
    if(next > b.wealth) return;
    if(lot.playerLeader && b.relation > 24 && desire < 0.55) return;
    lot.currentBid = next;
    lot.leader = b.id;
    lot.playerLeader = false;
    b.outbid = (b.outbid || 0) + 1;
    b.wealth = Math.max(0, b.wealth - Math.round(raise * 0.25));
    b.mood = match ? '势在必得' : '跟价';
    if(b.relation < -20 && lot.playerBid) b.relation = clamp(b.relation - 2, -100, 100);
  });
  const leader = (a.bidders || []).find(b => b.id === lot.leader);
  if(leader && lot.playerBid && !lot.playerLeader){
    const playerBidder = (a.bidders || []).slice().sort((x, y) => (y.wealth || 0) - (x.wealth || 0))[0];
    if(playerBidder && playerBidder.id !== leader.id && h01(seed, 'grudge') > 0.6){
      leader.relation = clamp((leader.relation || 0) - 3, -100, 100);
      leader.mood = '记仇';
    }
  }
}

function advanceRound(s, a){
  a.lots.forEach(lot => npcBids(s, a, lot));
  const next = activeRound(a) + 1;
  if(next > 3) return settle(s, a);
  a.lots.forEach(lot => { lot.round = next; });
  return { ok:true, done:false, round:next };
}

function applyReward(s, lot, gains, costs){
  const reward = lot.reward || {};
  if(reward.stones){ s.stones = Math.max(0, Math.round(num(s.stones, 0) + reward.stones)); gains.push('灵石 +' + reward.stones); }
  if(reward.insight){ if(s.v34) s.v34.insight = Math.min(99, Math.round(num(s.v34.insight, 0) + reward.insight)); gains.push('悟性 +' + reward.insight); }
  if(reward.bag){
    s.bag = s.bag || {};
    Object.keys(reward.bag).forEach(k => {
      const n = Math.max(0, Math.round(num(reward.bag[k], 0)));
      if(!n) return;
      if(typeof window.bagAdd === 'function'){ try { window.bagAdd(k, n); } catch(_){ s.bag[k] = num(s.bag[k], 0) + n; } }
      else s.bag[k] = num(s.bag[k], 0) + n;
      gains.push((k === 'jade' ? '玉髓' : k === 'ore' ? '玄铁' : k === 'herb' ? '灵草' : k === 'qiPill' ? '聚气散' : k === 'core' ? '妖丹' : k) + ' ×' + n);
    });
  }
  const cost = lot.cost || {};
  if(cost.heart){ s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + cost.heart), 0, 100); costs.push('心魔 +' + cost.heart); }
}

function settle(s, a){
  const gains = [], costs = [], won = [], lost = [], wonLots = [];
  const relationDrops = [];
  let spent = 0;
  (a.lots || []).forEach(lot => {
    if(lot.playerLeader && lot.currentBid <= num(s.stones, 0) - spent){
      spent += Math.round(lot.currentBid);
      won.push(lot.name);
      wonLots.push(lot);
      gains.push('拍得 ' + lot.name);
      applyReward(s, lot, gains, costs);
    } else if(lot.playerBid || lot.playerLeader){
      lost.push(lot.name);
      costs.push('错过 ' + lot.name);
      const b = (a.bidders || []).find(x => x.id === lot.leader);
      if(b){
        b.relation = clamp((b.relation || 0) - 3, -100, 100);
        relationDrops.push({ bidder:b.name, delta:-3 });
        costs.push(b.name + '记下竞价之怨');
      }
    }
  });
  if(a.lots && a.lots.length){
    if(!gains.length) gains.push('看清席间底价与各人的目标');
    if(!costs.length) costs.push('错过本轮其他拍品');
  }
  if(spent){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - spent));
    costs.unshift('灵石 -' + spent);
  }
  a.reputation = clamp(Math.round(num(a.reputation, 0) + (won.length ? 2 : 0) - (lost.length > 1 ? 1 : 0)), 0, 100);
  const at = nowMonth(s);
  const title = won.length ? '夜拍得手' : '夜拍散场';
  const text = won.length
    ? `星槎夜拍散场时，你带走了${won.join('、')}。账单压在袖里，席间也有人把你方才的出价记了下来。`
    : `三轮回价过后，你没有带走任何拍品。席间的灯一盏盏熄下去，有人朝你点了点头，也有人把方才的试探记在心里。`;
  const row = {
    id:'auc_' + hash(seedOf(s) + '|' + at + '|' + (a.lots[0] && a.lots[0].startedAt)).toString(36),
    at, title, text, won:won.slice(), lost:lost.slice(), gains:gains.slice(), costs:costs.slice(),
    reputationDelta:won.length ? 2 : 0, relationDrops:relationDrops.slice(), rounds:3
  };
  a.history.unshift(row);
  a.history = a.history.slice(0, 20);
  a.nextAt = at + 18;
  a.lots = [];
  a.bidders = [];
  focusId = '';
  if(window.V6Discovery && V6Discovery.echo) V6Discovery.echo(s, 'v6_auction_' + at, '夜拍余波', text, 5);
  try {
    if(window.V7Cross && V7Cross.fromAux && wonLots.length && window.V6Discovery &&
      (V6Discovery.isFound(s, 'dao') || V6Discovery.isFound(s, 'armory') || V6Discovery.isFound(s, 'alchemy'))){
      wonLots.forEach(lot => {
        const payload = {};
        if(lot.kind === 'book' || lot.kind === 'relic' || lot.kind === 'map') payload.fragment = lot.kind === 'book' ? 'taichu' : 'xingxu';
        else if(lot.kind === 'pill') payload.recipe = 'heal';
        else if(lot.kind === 'ore' || lot.kind === 'weapon') payload.material = lot.kind === 'weapon' ? 'star' : 'iron';
        else if(lot.kind === 'herb') payload.herb = '古林道果';
        if(Object.keys(payload).length) V7Cross.fromAux(s, 'auction', payload);
      });
    }
  } catch(_){}
  const out = { ok:true, done:true, result:row, gains:gains.slice(), costs:costs.slice() };
  try { if(window.V8Trade && V8Trade.onAuctionSettle) V8Trade.onAuctionSettle(s, out); } catch(_){}
  return out;
}

function act(s, action, lotId){
  const a = ensure(s);
  if(!a) return { ok:false, msg:'夜拍尚未开场。' };
  if(!a.lots.length) return { ok:false, msg:'眼下没有正在举行的夜拍。' };
  const lot = a.lots.find(x => x.id === lotId) || a.lots.find(x => x.status === 'open');
  if(!lot || lot.status !== 'open') return { ok:false, msg:'这件拍品已经落槌。' };
  const actName = String(action || '');
  if(['identify','estimate','probe','favor'].indexOf(actName) >= 0){
    const r = revealLot(s, a, lot, actName);
    if(!r.ok) return r;
    lot.round = activeRound(a);
    return r;
  }
  if(actName === 'bid'){
    const next = lot.currentBid + lot.step;
    const committed = committedStones(a);
    if(num(s.stones, 0) - committed < next) return { ok:false, msg:'手头灵石不足以再抬这一口价。' };
    lot.currentBid = next;
    lot.playerBid = next;
    lot.playerLeader = true;
    lot.leader = 'player';
    lot.actions.push({ round:lot.round, act:'bid', amount:next, text:'你举牌报出 ' + next + ' 灵石。' });
    return advanceRound(s, a);
  }
  if(actName === 'proxy'){
    const b = bidderForLot(a, lot, true);
    if(!b) return { ok:false, msg:'席间没有可托价的人。' };
    const next = lot.currentBid + lot.step;
    if(next > b.wealth) return { ok:false, msg:b.name + '不愿再替你抬价。' };
    lot.currentBid = next;
    lot.leader = b.id;
    lot.playerLeader = false;
    b.wealth = Math.max(0, b.wealth - Math.round(lot.step * 0.2));
    b.relation = clamp((b.relation || 0) - 3, -100, 100);
    b.mood = '被托价';
    lot.actions.push({ round:lot.round, act:'proxy', bidder:b.id, amount:next, text:b.name + '替你举牌，把价钱抬到 ' + next + '。' });
    return advanceRound(s, a);
  }
  if(actName === 'pass'){
    lot.status = 'passed';
    lot.playerLeader = false;
    lot.actions.push({ round:lot.round, act:'pass', text:'你放下号牌，没有再跟。' });
    return advanceRound(s, a);
  }
  return { ok:false, msg:'夜拍里没有这种动作。' };
}

function tick(s, month){
  const a = ensure(s);
  if(!a) return 0;
  const now = Math.max(1, Math.round(num(month, nowMonth(s))));
  if(a.lots.length && now - num(a.lots[0].startedAt, now) >= 3){ settle(s, a); return 1; }
  if(!a.lots.length && now >= num(a.nextAt, 0)){ startAuction(s); return 1; }
  return 0;
}

function lotStateLabel(lot){
  if(lot.status === 'passed') return '已放弃';
  if(lot.playerLeader) return '你暂居高位';
  if(lot.leader === 'player') return '你已出价';
  const b = (ensure(typeof state !== 'undefined' ? state : null) || { bidders:[] }).bidders.find(x => x.id === lot.leader);
  return b ? b.name + ' 领先' : '尚未有人出价';
}

function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'auction')) return '';
  const a = ensure(s);
  const active = a.lots.length > 0;
  let body = '';
  if(active){
    const round = activeRound(a);
    if(!focusId || !a.lots.some(x => x.id === focusId && x.status === 'open')) focusId = (a.lots.find(x => x.status === 'open') || a.lots[0] || {}).id || '';
    const focus = a.lots.find(x => x.id === focusId) || a.lots[0];
    const bidder = focus ? bidderForLot(a, focus, false) : null;
    const lotNav = a.lots.map(lot => '<button type="button" class="v6-lot-tab ' + (lot.id === focusId ? 'on ' : '') + (lot.status === 'passed' ? 'passed ' : '') + '" data-v6a="focus" data-id="' + esc(lot.id) + '"><b>' + esc(lot.name) + '</b><span>' + esc(lot.currentBid) + ' 石 · ' + esc(lot.status === 'passed' ? '放弃' : lot.playerLeader ? '你在前' : '竞价中') + '</span></button>').join('');
    const bidderCards = a.bidders.map(b => '<div class="v6-bidder ' + (b.relation < -10 ? 'bad' : b.relation > 15 ? 'good' : '') + '"><b>' + esc(b.name) + '</b><span>' + esc(b.title) + ' · ' + esc(b.mood) + '</span><small>' + esc(b.goal) + ' · 关系 ' + esc(b.relation) + '</small></div>').join('');
    const known = [];
    if(focus.identified) known.push('已鉴定 · 估价约 ' + focus.value + ' 石');
    if(focus.estimated) known.push('已估价 · 来自' + focus.source);
    if(focus.probed) known.push('已知对手：' + (bidder ? bidder.name : '席间众人'));
    if(focus.favorUsed) known.push('已用人情换来内情');
    const infoBtns = [
      ['identify','鉴定','得：真伪与隐患 · 失：6 灵石'],
      ['estimate','估价','得：来路与区间 · 失：旁人警觉'],
      ['probe','试探','得：对手目标 · 失：关系 -2'],
      ['favor','人情换信息','得：隐藏线索 · 失：欠下一份人情']
    ].map(([act,label,sub]) => '<button type="button" class="v6-choice-btn" data-v6a="act" data-act="' + act + '" data-lot="' + esc(focus.id) + '" ' + (focus[act === 'identify' ? 'identified' : act === 'estimate' ? 'estimated' : act === 'probe' ? 'probed' : 'favorUsed'] ? 'disabled' : '') + '><b>' + label + '</b><small>' + sub + '</small></button>').join('');
    body = '<div class="v6-auction-active"><div class="v6-section-head"><b>第 ' + round + ' / 3 轮</b><span>本轮落槌后，五名竞拍者会各自跟价</span></div><div class="v6-lot-tabs">' + lotNav + '</div>' +
      '<div class="v6-lot-focus"><div class="v6-kicker">' + esc(focus.kind) + ' · ' + esc(focus.source) + '</div><h3>' + esc(focus.name) + '</h3><p class="v6-prose-sm">' + esc(focus.desc) + '</p><div class="v6-lot-meta"><span>当前价 ' + esc(focus.currentBid) + ' 灵石</span><span>加价 ' + esc(focus.step) + '</span><span>' + esc(focus.playerLeader ? '你暂居高位' : (a.bidders.find(b => b.id === focus.leader)?.name || '无人领先')) + '</span></div>' +
      (known.length ? '<div class="v6-known-list">' + known.map(k => '<span>' + esc(k) + '</span>').join('') + '</div>' : '') +
      '<div class="v6-choice-grid">' + infoBtns + '</div><div class="v6-choice-grid v6-bid-actions">' +
      '<button type="button" class="v6-choice-btn primary" data-v6a="act" data-act="bid" data-lot="' + esc(focus.id) + '"><b>举牌竞价</b><small>得：争下拍品 · 失：' + esc(focus.currentBid + focus.step) + ' 灵石与对手记恨</small></button>' +
      '<button type="button" class="v6-choice-btn" data-v6a="act" data-act="proxy" data-lot="' + esc(focus.id) + '"><b>托人抬价</b><small>得：让对手多付 · 失：人情关系 -3</small></button>' +
      '<button type="button" class="v6-choice-btn" data-v6a="act" data-act="pass" data-lot="' + esc(focus.id) + '"><b>放下号牌</b><small>得：保住灵石 · 失：错过此件</small></button></div></div>' +
      '<div class="v6-section-head"><b>席间人物</b><span>结盟、抬价与记仇都在这里发生</span></div><div class="v6-bidder-grid">' + bidderCards + '</div></div>';
  } else {
    const wait = Math.max(0, Math.round(num(a.nextAt, nowMonth(s)) - nowMonth(s)));
    body = '<div class="v6-auction-wait"><div class="v6-kicker">星槎夜拍 · 下一场</div><p class="v6-prose-sm">夜拍每十八个月或重大剧情节点开市。席间会来六到八件拍品、五名有身份的竞拍者，三轮落槌后只留下成交与代价。</p><div class="v6-stat-line"><span>距开市 ' + wait + ' 月</span><span>声望 ' + a.reputation + '</span><span>历史 ' + a.history.length + ' 场</span></div>' +
      (wait === 0 ? '<button type="button" class="v6-btn primary" data-v6a="start">入场赴拍</button>' : '') + '</div>';
  }
  const history = a.history.length ? '<div class="v6-history-list">' + a.history.slice(0, 6).map(h => '<div class="v6-history-row"><div><b>' + esc(h.title) + '</b><span>第 ' + esc(h.at) + ' 月 · 3 轮</span></div><small>' + esc((h.gains || []).join('，') || (h.costs || []).join('，') || h.text) + '</small></div>').join('') + '</div>' : '<div class="v6-empty">还没有落槌记录。</div>';
  return '<section id="v6AuctionPanel" class="v6-panel v6-auction-panel">' + body + '<div class="v6-section-head"><b>夜拍旧账</b><span>只留结果，不保存竞价细节</span></div>' + history + '</section>';
}

function refresh(s){
  const el = document.getElementById('v6AuctionPanel');
  if(!el) return;
  const modalBody = el.closest('.modal-body');
  const top = modalBody ? modalBody.scrollTop : 0;
  el.outerHTML = panelHtml(s);
  if(modalBody) modalBody.scrollTop = top;
}
function openPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'auction')) return false;
  ensure(s); V6Discovery.markIntroduced(s, 'auction');
  if(window.openModal) openModal('<div class="modal-head"><h2>万界拍卖 · 星槎夜拍</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v6-modal-body">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起夜拍</button></div>');
  return true;
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v6a]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = typeof state !== 'undefined' ? state : null;
  if(!s) return;
  const actName = el.dataset.v6a;
  if(actName === 'focus'){ focusId = el.dataset.id || ''; refresh(s); return; }
  if(actName === 'start'){ startAuction(s); }
  else if(actName === 'act'){ act(s, el.dataset.act, el.dataset.lot); }
  if(window.saveState) saveState();
  refresh(s);
  if(window.__v6AfterAction) window.__v6AfterAction();
}

function boot(){ document.addEventListener('click', handleClick, true); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V6Auction = {
  version:'8.0.0', BIDDERS, LOT_TEMPLATES, ensure, invite, startAuction, act, tick, settle, panelHtml, openPanel
};
})();
