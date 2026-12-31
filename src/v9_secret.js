(function(){
'use strict';
function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function unit(seed, key){ return hash(String(seed) + '|v9secret|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max){ list.push(row); if(list.length > max) list.splice(0, list.length - max); }
function pick(seed, key, list){ return list[hash(String(seed) + '|' + String(key)) % list.length]; }

const TYPES = ['上古洞府','仙人遗迹','魔窟','灵脉','剑冢'];
const RULES = ['限时','限境','禁飞'];
const RELIC_TYPES = [
  { id:'page', name:'帝经残页', value:30, use:'帝经残页' },
  { id:'ore', name:'神兵胚', value:40, use:'神兵胚' },
  { id:'herb', name:'仙草', value:20, use:'仙草' },
  { id:'egg', name:'灵宠蛋', value:35, use:'灵宠蛋' },
  { id:'legacy', name:'上古传承', value:80, use:'传承' },
  { id:'small', name:'灵石袋', value:10, use:'小宝物' }
];
const RIVAL_NAMES = ['厉寒山','燕无双','萧别离','石破天','顾长风','叶孤城','秦无衣','沈惊鸿'];
const CAP = { open:4, relics:40, history:60 };

function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v9Secret || typeof s.v9Secret !== 'object' || Array.isArray(s.v9Secret)) s.v9Secret = {};
  const c = s.v9Secret;
  if(!Array.isArray(c.open)) c.open = [];
  if(!Array.isArray(c.relics)) c.relics = [];
  if(!Array.isArray(c.rivals)) c.rivals = [];
  if(!Array.isArray(c.history)) c.history = [];
  c.tokens = clamp(Math.round(num(c.tokens, 1)), 0, 9);
  c.luck = clamp(Math.round(num(c.luck, 0)), 0, 100);
  c.rank = Math.max(0, Math.round(num(c.rank, 0)));
  c.seq = Math.max(0, Math.round(num(c.seq, 0)));
  c.lastTick = Math.max(0, Math.round(num(c.lastTick, 0)));
  c.open = c.open.filter(x => x && typeof x === 'object').slice(0, CAP.open);
  c.open.forEach(r => {
    r.id = String(r.id || ''); r.name = String(r.name || '无名秘境');
    r.worldId = String(r.worldId || ''); r.worldName = String(r.worldName || '本界');
    if(TYPES.indexOf(r.type) < 0) r.type = '上古洞府';
    if(RULES.indexOf(r.rule) < 0) r.rule = '限时';
    r.openAt = Math.max(1, Math.round(num(r.openAt, 1)));
    r.closeAt = Math.max(r.openAt + 1, Math.round(num(r.closeAt, r.openAt + 3)));
    r.danger = clamp(Math.round(num(r.danger, 1)), 1, 5);
    r.maxDepth = clamp(Math.round(num(r.maxDepth, 4)), 3, 7);
    r.taken = r.taken === true;
  });
  c.relics = c.relics.filter(x => x && typeof x === 'object').slice(-CAP.relics);
  c.relics.forEach(x => {
    x.id = String(x.id || ''); x.name = String(x.name || '宝物'); x.type = String(x.type || '小宝物');
    x.value = Math.max(1, Math.round(num(x.value, 10)));
    x.at = Math.max(1, Math.round(num(x.at, 1)));
    x.used = x.used === true;
  });
  c.rivals = c.rivals.filter(x => x && typeof x === 'object').slice(-20);
  trimEnd(c.history, CAP.history);
  if(c.run && (typeof c.run !== 'object' || !c.run.realmId)) c.run = null;
  if(c.run){
    c.run.depth = Math.max(0, Math.round(num(c.run.depth, 0)));
    c.run.maxDepth = clamp(Math.round(num(c.run.maxDepth, 4)), 3, 7);
    if(!Array.isArray(c.run.found)) c.run.found = [];
    if(!Array.isArray(c.run.log)) c.run.log = [];
    if(!Array.isArray(c.run.abilities)) c.run.abilities = [];
    if(!Array.isArray(c.run.path)) c.run.path = [];
    if(!c.run.flags || typeof c.run.flags !== 'object' || Array.isArray(c.run.flags)) c.run.flags = {};
    c.run.done = c.run.done === true;
    c.run.coreFound = c.run.coreFound === true;
    c.run.bossDefeated = c.run.bossDefeated === true;
    c.run.failed = c.run.failed === true;
    if(c.run.rival && typeof c.run.rival !== 'object') c.run.rival = null;
    if(c.run.pending && (typeof c.run.pending !== 'object' || !c.run.pending.nodeId)) c.run.pending = null;
    if(c.run.map && (typeof c.run.map !== 'object' || !c.run.map.nodes)){ c.run.map = null; c.run.pending = null; }
  }
  return c;
}
function logSecret(s, c, text, tag){
  pushCap(c.history, { at:nowMonth(s), tag:tag || '秘境', text:String(text).slice(0, 80) }, CAP.history);
}
function worldsList(){
  try { if(window.V7Cosmos && typeof V7Cosmos.worlds === 'function') return V7Cosmos.worlds() || []; } catch(_){}
  return [];
}
function worldName(id){
  try { const w = window.V7Cosmos && V7Cosmos.world ? V7Cosmos.world(id) : null; return w ? w.name : (id || '本界'); } catch(_){ return id || '本界'; }
}
function realmNames(type, seed, key){
  const prefix = { '上古洞府':'古府', '仙人遗迹':'仙迹', '魔窟':'魔窟', '灵脉':'灵脉', '剑冢':'剑冢' }[type] || '秘境';
  return prefix + '·' + pick(seed, key, ['青冥','玄天','太虚','赤霄','幽泉','紫霄','星河','九幽','万古','混沌']);
}

function visible(s){
  const c = ensure(s);
  if(!c) return false;
  if(c.open.length || c.relics.length) return true;
  try { if(window.V6Discovery && V6Discovery.isFound && V6Discovery.isFound(s, 'dungeon')) return true; } catch(_){}
  return false;
}

function spawnRealm(s, c, now){
  const seed = seedOf(s);
  const ws = worldsList();
  const w = ws.length ? ws[hash(seed + '|secw|' + now + ':' + c.seq) % ws.length] : { id:'qingming', name:'青冥剑界' };
  const type = pick(seed, 'sectype:' + now + ':' + c.seq, TYPES);
  const rule = pick(seed, 'secrule:' + now + ':' + c.seq, RULES);
  const danger = 1 + (hash(seed + '|secdanger|' + now + ':' + c.seq) % 3);
  const maxDepth = 4 + (hash(seed + '|secdepth|' + now + ':' + c.seq) % 3);
  const id = 'sec_' + (c.seq++) + '_' + now;
  const row = {
    id, worldId:w.id || '', worldName:w.name || '本界',
    name:realmNames(type, seed, 'secname:' + id), type, rule,
    openAt:now, closeAt:now + 3, danger, maxDepth, taken:false
  };
  c.open.push(row);
  if(c.open.length > CAP.open) c.open.splice(0, c.open.length - CAP.open);
  return row;
}

function tick(s, now){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  const c = ensure(s);
  const m = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(c.lastTick >= m) return 0;
  c.lastTick = m;
  const seed = seedOf(s);
  let changed = 0;
  const before = c.open.length;
  c.open = c.open.filter(r => r.closeAt >= m && !r.taken);
  if(c.open.length !== before) changed++;
  if(c.tokens < 5 && m % 3 === 0){ c.tokens += 1; changed++; }
  if(!c.open.length || (m % 3 === 0 && unit(seed, 'secspawn:' + m) < 0.7)){
    spawnRealm(s, c, m);
    logSecret(s, c, '新秘境开启，诸天夺宝人闻风而动。', '开启');
    changed++;
  }
  try { if(window.V10Explore && typeof V10Explore.tick === 'function') V10Explore.tick(s, m); } catch(_){}
  return changed;
}

function openList(s){
  const c = ensure(s);
  return c ? c.open.slice() : [];
}

function enter(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  if(c.run && !c.run.done) return { ok:false, msg:'你还在秘境里，先走完这一趟' };
  const realm = c.open.find(r => r.id === id);
  if(!realm) return { ok:false, msg:'这处秘境已经关闭' };
  if(realm.taken) return { ok:false, msg:'这处秘境的名额已经被人抢了' };
  const now = nowMonth(s);
  if(realm.closeAt < now) return { ok:false, msg:'秘境已闭' };
  let costText = '';
  if(c.tokens > 0){ c.tokens -= 1; costText = '秘境令 -1'; }
  else if(num(s.stones, 0) >= 20){ s.stones = Math.round(num(s.stones, 0) - 20); costText = '灵石 -20'; }
  else return { ok:false, msg:'没有秘境令，也没有 20 灵石' };
  realm.taken = true;
  c.run = { realmId:realm.id, depth:0, maxDepth:realm.maxDepth, found:[], coreFound:false, rival:null, done:false, log:[] };
  try {
    if(window.V10Explore && typeof V10Explore.buildSecretRun === 'function'){
      V10Explore.buildSecretRun(s, realm, c.run);
    }
  } catch(_){}
  logSecret(s, c, '你踏入了「' + realm.name + '」（' + realm.type + ' · ' + realm.rule + '）。', '进入');
  return { ok:true, text:'你踏入「' + realm.name + '」。' + realm.rule + '已生效，分支路线已生成，夺宝开始！', costs:[costText] };
}

function addRelic(s, c, typeId){
  const def = RELIC_TYPES.find(x => x.id === typeId) || RELIC_TYPES[5];
  const row = { id:'rl_' + c.seq + '_' + c.relics.length, name:def.name, type:def.use, value:def.value, at:nowMonth(s), used:false };
  c.seq += 1;
  pushCap(c.relics, row, CAP.relics);
  if(c.run) c.run.found.push({ name:def.name, value:def.value });
  return row;
}

function explore(s, choice){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const run = c.run;
  if(!run) return { ok:false, msg:'尚未进入秘境' };
  if(run.done) return { ok:false, msg:'这一趟已经结束' };
  if(window.V10Explore && typeof V10Explore.secretExplore === 'function' && run.map){
    const res = V10Explore.secretExplore(s, choice);
    if(!res || res.ok === false) return res || { ok:false, msg:'这一步走不通' };
    if(res.finishRun){
      const fin = finishRun(s, c, res.finishLead || '', { kind:res.failed ? 'fail' : 'clear' });
      const out = Object.assign({}, res, { ok:true, run:null, settled:fin });
      out.text = (res.text ? res.text + ' ' : '') + (fin.text || '');
      return out;
    }
    return res;
  }
  const seed = seedOf(s);
  const now = nowMonth(s);
  run.depth += 1;
  const key = 'explore:' + run.realmId + ':' + run.depth + ':' + run.found.length;
  const roll = unit(seed, key);
  let text = '', gains = [];
  if(run.depth >= run.maxDepth && !run.coreFound){
    run.coreFound = true;
    text = '秘境深处轰然洞开——核心传承就在眼前！';
    gains.push('发现：秘境核心');
  } else if(roll < 0.42){
    const kind = RELIC_TYPES[hash(seed + '|relic|' + key) % 4];
    const row = addRelic(s, c, kind.id);
    text = '石壁裂开，一件「' + row.name + '」滚落你手！';
    gains.push(row.name + '（值 ' + row.value + '）');
  } else if(roll < 0.58){
    const dmg = 5 + (hash(seed + '|trap|' + key) % 6);
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - dmg));
    text = '机关骤起，你硬挨了一下，气血 -' + dmg + '。';
  } else if(roll < 0.78){
    const dmg = 6 + (hash(seed + '|beast|' + key) % 6);
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - dmg));
    const kind = RELIC_TYPES[hash(seed + '|beastloot|' + key) % 4];
    const row = addRelic(s, c, kind.id);
    text = '一头守宝妖兽扑来，你一拳打爆它，抢下「' + row.name + '」！';
    gains.push(row.name + '（值 ' + row.value + '）');
  } else if(!run.rival){
    const rname = pick(seed, 'rivname:' + key, RIVAL_NAMES);
    const power = 1 + (hash(seed + '|rivpow|' + key) % 4);
    run.rival = { id:'riv_' + run.depth, name:rname, power };
    text = '「' + rname + '」横在前面：『这件宝物，归我了！』';
    gains.push('遭遇夺宝对手：' + rname);
  } else {
    const kind = RELIC_TYPES[hash(seed + '|relic2|' + key) % 4];
    const row = addRelic(s, c, kind.id);
    text = '你绕过岔路，摸到一件「' + row.name + '」。';
    gains.push(row.name + '（值 ' + row.value + '）');
  }
  pushCap(run.log, { at:now, text }, 20);
  logSecret(s, c, text, '探索');
  if(run.depth >= run.maxDepth && run.coreFound && !run.rival){
    return finishRun(s, c, '你已探到秘境尽头。');
  }
  return { ok:true, text, gains, event:roll < 0.42 ? 'treasure' : roll < 0.58 ? 'trap' : roll < 0.78 ? 'beast' : run.rival ? 'rival' : 'treasure', run };
}

function seize(s){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const run = c.run;
  if(!run || !run.rival) return { ok:false, msg:'眼前没有要抢的对手' };
  const seed = seedOf(s);
  const key = 'seize:' + run.realmId + ':' + run.depth + ':' + run.rival.name;
  const realm = Math.max(0, num(s.realm, 0)), layer = Math.max(0, num(s.layer, 0));
  let bonus = 0;
  try { if(window.V10Explore && typeof V10Explore.seizeBonus === 'function') bonus = V10Explore.seizeBonus(s); } catch(_){}
  const chance = clamp(0.5 + (realm + layer * 0.25 - run.rival.power) * 0.08 + bonus, 0.15, 0.96);
  const win = unit(seed, key) < chance;
  const rname = run.rival.name;
  run.rival = null;
  if(win){
    const row = addRelic(s, c, 'ore');
    c.luck = clamp(c.luck + 2, 0, 100);
    logSecret(s, c, '你当众打脸「' + rname + '」，抢下「' + row.name + '」。', '夺宝');
    try { if(window.V9Hype && V9Hype.onHype) V9Hype.onHype(s, '越级', '中', '秘境夺宝'); } catch(_){}
    return { ok:true, win:true, text:'你反手打脸「' + rname + '」！宝物「' + row.name + '」到手。', gains:[row.name] };
  }
  const dmg = 8 + (hash(seed + '|seizefail|' + key) % 8);
  s.hp = Math.max(1, Math.round(num(s.hp, 100) - dmg));
  logSecret(s, c, '「' + rname + '」抢先一步，你吃了亏，气血 -' + dmg + '。', '夺宝');
  return { ok:true, win:false, text:'「' + rname + '」抢先一步，你吃了亏，气血 -' + dmg + '。', costs:['气血 -' + dmg] };
}

function finishRun(s, c, lead, meta){
  const run = c.run;
  if(!run) return { ok:false, msg:'没有进行中的秘境' };
  if(!run.found.length){
    const row = addRelic(s, c, 'small');
    run.found.push({ name:row.name, value:row.value });
  }
  let points = 0;
  run.found.forEach(x => { points += Math.max(0, Math.round(num(x.value, 0))); });
  c.rank += points;
  run.done = true;
  const realm = c.open.find(r => r.id === run.realmId);
  const name = realm ? realm.name : (run.realmName || '秘境');
  try { if(window.V10Explore && typeof V10Explore.onSecretFinish === 'function') V10Explore.onSecretFinish(s, run, { points:points, found:run.found }, meta || {}); } catch(_){}
  c.run = null;
  logSecret(s, c, (lead || '') + '离开「' + name + '」，此趟夺宝得 ' + points + ' 分。', '结算');
  return { ok:true, text:(lead || '') + '此趟夺宝得 ' + points + ' 分，累计 ' + c.rank + ' 分。', points, found:run.found };
}

function leave(s){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  if(!c.run) return { ok:false, msg:'没有进行中的秘境' };
  return finishRun(s, c, '你收手退出。', { kind:'retreat' });
}

function inherit(s){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const run = c.run;
  if(!run || !run.coreFound) return { ok:false, msg:'还没走到秘境核心' };
  const row = addRelic(s, c, 'legacy');
  c.rank += 30;
  s.karma = s.karma || {};
  s.karma.insight = Math.round(num(s.karma.insight, num(s.insight, 0)) + 2);
  s.insight = Math.round(num(s.insight, 0) + 2);
  run.coreFound = false;
  logSecret(s, c, '你接下上古传承「' + row.name + '」，悟性 +2。', '传承');
  try { if(window.V9Hype && V9Hype.onHype) V9Hype.onHype(s, '奇遇', '大', '上古传承'); } catch(_){}
  const res = finishRun(s, c, '传承到手，', { kind:'inherit' });
  return { ok:true, text:'上古传承到手！' + (res.text || ''), gains:['上古传承（值 80）', '悟性 +2'] };
}

function useRelic(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const row = c.relics.find(x => x.id === id);
  if(!row) return { ok:false, msg:'没有这件宝物' };
  if(row.used) return { ok:false, msg:'这件宝物已经用掉了' };
  row.used = true;
  let text = '';
  if(row.type === '帝经残页'){
    let done = false;
    try {
      if(window.V7Dao && V7Dao.grantFragment){
        const ids = (V7Dao.SCRIPTURES || []).map(x => x.id);
        const key = ids.length ? ids[hash(seedOf(s) + '|' + row.id) % ids.length] : '';
        if(key){ V7Dao.grantFragment(s, key, 1); done = true; text = '残页化光没入识海，帝经残页 +1。'; }
      }
    } catch(_){}
    if(!done){ s.insight = Math.round(num(s.insight, 0) + 1); text = '残页化光没入识海，悟性 +1。'; }
  } else if(row.type === '神兵胚'){
    let done = false;
    try { if(window.V7Armory && V7Armory.grantMaterial){ V7Armory.grantMaterial(s, 'star', 1); done = true; text = '神兵胚入炉，星髓神铁 +1。'; } } catch(_){}
    if(!done){ s.stones = Math.round(num(s.stones, 0) + 40); text = '神兵胚换了 40 灵石。'; }
  } else if(row.type === '仙草'){
    s.bag = s.bag || {};
    s.bag.lingcao = Math.round(num(s.bag.lingcao, 0) + 2);
    text = '仙草入囊，灵草 +2。';
  } else if(row.type === '灵宠蛋'){
    s.stones = Math.round(num(s.stones, 0) + 30);
    s.insight = Math.round(num(s.insight, 0) + 1);
    text = '灵宠蛋孵出灵光，灵石 +30、悟性 +1。';
  } else if(row.type === '传承'){
    s.insight = Math.round(num(s.insight, 0) + 3);
    s.karma = s.karma || {};
    s.karma.insight = Math.round(num(s.karma.insight, num(s.insight, 0)) + 3);
    text = '传承入体，悟性 +3。';
  } else {
    s.stones = Math.round(num(s.stones, 0) + 25);
    text = '灵石袋倒出来，灵石 +25。';
  }
  logSecret(s, c, '使用了「' + row.name + '」：' + text, '用宝');
  return { ok:true, text };
}

function rank(s){
  const c = ensure(s);
  const score = c ? c.rank : 0;
  const title = score >= 300 ? '秘境之王' : score >= 150 ? '夺宝狂人' : score >= 50 ? '探宝好手' : '初入秘境';
  const seed = seedOf(s);
  const top = RIVAL_NAMES.slice(0, 5).map((name, i) => ({ name, score:Math.round(180 - i * 28 + (hash(seed + '|sectop|' + i) % 40)) }));
  top.push({ name:'你', score, me:true });
  top.sort((a, b) => b.score - a.score);
  return { score, title, top };
}

function panelHtml(s){
  const c = ensure(s);
  if(!c) return '';
  const now = nowMonth(s);
  const openHtml = c.open.length ? c.open.map(r => {
    const left = Math.max(0, r.closeAt - now);
    return '<div class="v8-card v9-card"><div class="v8-card-head"><b>' + esc(r.name) + '</b><span>' + esc(r.type) + ' · ' + esc(r.worldName) + '</span></div>' +
      '<div class="v8-meta">' + esc(r.rule) + ' · 危险 ' + r.danger + ' · 剩 ' + left + ' 月 · 深 ' + r.maxDepth + ' 层' + (r.taken ? ' · 已入' : '') + '</div>' +
      (r.taken ? '' : '<div class="v9-actions"><button type="button" class="v8-btn" data-v9secret="enter" data-id="' + esc(r.id) + '">进入秘境</button></div>') + '</div>';
  }).join('') : '<div class="v8-note">此刻没有开启的秘境。</div>';
  let runHtml = '';
  if(c.run){
    const run = c.run;
    if(run.map && window.V10Explore && typeof V10Explore.secretRunHtml === 'function'){
      try { runHtml = V10Explore.secretRunHtml(s, run); } catch(_){ runHtml = ''; }
    }
    if(!runHtml){
      runHtml = '<div class="v8-card v9-card v9-run"><div class="v8-card-head"><b>正在探索</b><span>第 ' + run.depth + ' / ' + run.maxDepth + ' 层</span></div>' +
        '<div class="v8-meta">已得：' + (run.found.length ? esc(run.found.map(x => x.name).join('、')) : '暂无') + (run.coreFound ? ' · 核心已现' : '') + '</div>' +
        '<div class="v9-actions">' +
        (run.done ? '' : '<button type="button" class="v8-btn" data-v9secret="explore">继续探索</button>') +
        (run.rival ? '<button type="button" class="v8-btn" data-v9secret="seize">抢他的宝！</button>' : '') +
        (run.coreFound ? '<button type="button" class="v8-btn" data-v9secret="inherit">接下传承</button>' : '') +
        '<button type="button" class="v8-btn" data-v9secret="leave">收手离开</button>' +
        '</div></div>';
    }
  }
  let v10Entry = '';
  if(window.V10Explore && typeof V10Explore.openPanel === 'function'){
    let v10Info = '';
    try {
      const e = V10Explore.ensure(s);
      if(e) v10Info = '已探明地点 ' + e.stats.locationsDiscovered + ' · 奇藏 ' + Object.keys(e.collection.items).length + ' · 世界事件 ' + e.events.active.length;
    } catch(_){}
    v10Entry = '<div class="v8-card v9-card"><div class="v8-card-head"><b>诸天探索 · 开放世界</b><span>V10</span></div>' +
      '<div class="v8-meta">' + esc(v10Info || '十三界地图、肉鸽秘境、特色副本、奇藏与动态世界事件') + '</div>' +
      '<div class="v9-actions"><button type="button" class="v8-btn primary" data-v10="openWorld">打开诸天探索地图</button></div></div>';
  }
  const relicHtml = c.relics.length ? c.relics.slice(-12).reverse().map(r =>
    '<div class="v8-card v9-card"><div class="v8-card-head"><b>' + esc(r.name) + '</b><span>值 ' + r.value + '</span></div>' +
    '<div class="v8-meta">' + esc(r.type) + (r.used ? ' · 已用' : '') + '</div>' +
    (r.used ? '' : '<div class="v9-actions"><button type="button" class="v8-btn" data-v9secret="use" data-id="' + esc(r.id) + '">用掉</button></div>') + '</div>').join('') : '<div class="v8-note">还没有夺到宝物。</div>';
  const rk = rank(s);
  const topHtml = rk.top.map((x, i) => '<div class="v9-rank-row' + (x.me ? ' me' : '') + '"><span>' + (i + 1) + '. ' + esc(x.name) + '</span><b>' + x.score + '</b></div>').join('');
  return '<section class="v9-panel" data-v9panel="secret">' +
    '<div class="v9-summary"><span>秘境令 ' + c.tokens + '</span><span>积分 ' + c.rank + '</span><span>' + esc(rk.title) + '</span></div>' +
    v10Entry +
    runHtml +
    '<h3 class="v9-h">开启中的秘境</h3>' + openHtml +
    '<h3 class="v9-h">秘境榜</h3>' + topHtml +
    '<h3 class="v9-h">已得宝物</h3>' + relicHtml +
    '</section>';
}
function openPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  if(window.openModal) window.openModal('<div class="modal-head"><h2>诸天秘境 · 夺宝</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v9panel="secret">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起秘境</button></div>', false);
  return true;
}

window.V9Secret = {
  version:'9.0.0', ensure, tick, visible, openList, enter, explore, seize, inherit, leave, useRelic, rank, panelHtml, openPanel
};
})();
