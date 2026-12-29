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
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }

const SECT_NAMES = { sword:'青冥剑宗', alchemy:'丹霞丹鼎阁', demon:'幽冥魔宫', custom:'自立山门' };
const SURNAMES = ['顾','陆','沈','闻','苏','秦','叶','白','谢','萧','洛','程','许','林','贺','裴'];
const GIVEN = ['照夜','听雪','问川','枕流','归舟','长歌','无衣','鹿鸣','青鸾','星阑','照野','临渊','清和','知微','观澜','怀瑾'];
const HALL_DEFS = [
  { id:'teach', name:'传功堂', duty:'教习与功法' },
  { id:'patrol', name:'巡守堂', duty:'山门与矿脉' },
  { id:'trade', name:'经营堂', duty:'产业与商路' },
  { id:'outer', name:'外事堂', duty:'招徒与交涉' }
];
const TERRITORY_DEFS = [
  { id:'peak', name:'主峰山门', kind:'山门', output:'声望' },
  { id:'mine', name:'后山矿脉', kind:'矿脉', output:'灵石' },
  { id:'field', name:'山脚灵田', kind:'田产', output:'灵材' },
  { id:'market', name:'坊市铺面', kind:'产业', output:'灵石' },
  { id:'tower', name:'镇魔旧塔', kind:'险地', output:'功法' },
  { id:'ferry', name:'河渡关卡', kind:'领地', output:'商路' }
];
const FACTIONS = [
  { id:'sword', name:'青冥剑宗' }, { id:'alchemy', name:'丹霞丹鼎阁' },
  { id:'demon', name:'幽冥魔宫' }, { id:'dynasty', name:'大胤王朝' }, { id:'wanderer', name:'散修盟' }
];
const ACTIONS = [
  { id:'recruit', name:'招募', desc:'招收一名新弟子，花去灵石与人情。' },
  { id:'train', name:'修行', desc:'让一名弟子精进，也占用堂口人手。' },
  { id:'manage', name:'经营', desc:'经营产业得灵石，守备会松一分。' },
  { id:'patrol', name:'巡守', desc:'巡查矿脉与山门，耗去弟子精力。' },
  { id:'diplomacy', name:'外交', desc:'拜访外部势力，换来关系与承诺。' }
];
const DISCiPLE_AMBITIONS = ['成为执事','守住山门','学全功法','下山历练','替师门还债','挣得自由身'];
const TALENTS = ['剑骨','丹心','符脉','阵法','身法','器感','灵植','听风'];

function nameFor(seed, i){ return SURNAMES[Math.floor(h01(seed, 'surname|' + i) * SURNAMES.length)] + GIVEN[Math.floor(h01(seed, 'given|' + i) * GIVEN.length)]; }

function buildDisciples(s, seed, count){
  const rows = [];
  for(let i = 0; i < count; i++){
    rows.push({
      id:'d' + i, name:nameFor(seed, i), talent:TALENTS[Math.floor(h01(seed, 'talent|' + i) * TALENTS.length)],
      ambition:DISCiPLE_AMBITIONS[Math.floor(h01(seed, 'ambition|' + i) * DISCiPLE_AMBITIONS.length)],
      relation:i === 0 ? '亲传' : i < 3 ? '内门' : '外门', loyalty:48 + Math.floor(h01(seed, 'loyal|' + i) * 34),
      skill:12 + Math.floor(h01(seed, 'skill|' + i) * 28), alive:true, role:HALL_DEFS[i % 4].name
    });
  }
  return rows;
}

function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  if(!s.v6Sect || typeof s.v6Sect !== 'object'){
    const sectId = s.sect && s.sect !== 'wanderer' ? s.sect : 'sword';
    const seed = seedOf(s) + '|' + sectId;
    const count = 8 + (hash(seed + '|count') % 5);
    const hallRows = HALL_DEFS.map((h, i) => ({
      id:h.id, name:h.name, duty:h.duty, lead:nameFor(seed, i + 20),
      level:1 + Math.floor(h01(seed, 'hall|' + i) * 3), mood:50 + Math.floor(h01(seed, 'mood|' + i) * 30)
    }));
    const territories = TERRITORY_DEFS.map((t, i) => ({
      id:t.id, name:t.name, kind:t.kind, output:t.output,
      security:45 + Math.floor(h01(seed, 'sec|' + i) * 35), holder:FACTIONS[i % FACTIONS.length].id
    }));
    const relations = FACTIONS.filter(f => f.id !== sectId).map(f => ({
      id:f.id, name:f.name, trust:Math.round(h01(seed, 'rel|' + f.id) * 40) - 10, stance:'观望'
    }));
    s.v6Sect = {
      sectId, halls:hallRows, disciples:buildDisciples(s, seed, count), territories, relations,
      monthlyPlan:{ month:Math.max(1, num(s.worldMonths,1)), actions:[], lastConflict:Math.max(1, num(s.worldMonths,1)), reputation:12 },
      war:null, history:[]
    };
  }
  const x = s.v6Sect;
  if(!Array.isArray(x.halls) || x.halls.length !== 4) x.halls = HALL_DEFS.map((h, i) => ({ id:h.id, name:h.name, duty:h.duty, lead:nameFor(seedOf(s), i + 20), level:1, mood:55 }));
  if(!Array.isArray(x.disciples)) x.disciples = [];
  x.disciples = x.disciples.filter(d => d && typeof d === 'object').slice(0, 12);
  if(x.disciples.length < 8){
    const extra = buildDisciples(s, seedOf(s) + '|' + x.sectId, 12).filter(d => !x.disciples.some(o => o.id === d.id));
    x.disciples = x.disciples.concat(extra.slice(0, 8 - x.disciples.length));
  }
  if(!Array.isArray(x.territories) || x.territories.length !== 6) x.territories = TERRITORY_DEFS.map((t, i) => ({ id:t.id, name:t.name, kind:t.kind, output:t.output, security:55, holder:FACTIONS[i % FACTIONS.length].id }));
  if(!Array.isArray(x.relations)) x.relations = [];
  if(!x.monthlyPlan || typeof x.monthlyPlan !== 'object') x.monthlyPlan = { month:num(s.worldMonths,1), actions:[], lastConflict:0, reputation:12 };
  if(!Array.isArray(x.monthlyPlan.actions)) x.monthlyPlan.actions = [];
  if(typeof x.monthlyPlan.month !== 'number') x.monthlyPlan.month = num(s.worldMonths,1);
  if(typeof x.monthlyPlan.lastConflict !== 'number' || x.monthlyPlan.lastConflict <= 0) x.monthlyPlan.lastConflict = Math.max(1, num(s.worldMonths,1));
  if(typeof x.monthlyPlan.reputation !== 'number') x.monthlyPlan.reputation = 12;
  if(!('war' in x)) x.war = null;
  if(!Array.isArray(x.history)) x.history = [];
  x.history = x.history.filter(h => h && typeof h === 'object').slice(0, 30);
  return x;
}

function pushHistory(x, row){ x.history.unshift(Object.assign({ at:row.at || 0 }, row)); x.history = x.history.slice(0, 30); }

function setPlan(s, actions){
  const x = ensure(s);
  if(!x) return { ok:false, msg:'尚未建立宗门。' };
  const clean = (Array.isArray(actions) ? actions : [actions]).filter(a => ACTIONS.some(v => v.id === a)).slice(0, 2);
  x.monthlyPlan.actions = clean;
  x.monthlyPlan.month = Math.max(x.monthlyPlan.month, num(s.worldMonths,1));
  return { ok:true, actions:clean.slice() };
}

function applyAction(s, x, action, month){
  const seed = seedOf(s) + '|sect|' + month + '|' + action;
  const alive = x.disciples.filter(d => d.alive);
  if(action === 'recruit' && x.disciples.length < 12){
    const id = 'd' + (x.disciples.length + 1) + '_' + (hash(seed) % 999);
    const row = { id, name:nameFor(seed, 50 + x.disciples.length), talent:TALENTS[hash(seed + '|t') % TALENTS.length], ambition:DISCiPLE_AMBITIONS[hash(seed + '|a') % DISCiPLE_AMBITIONS.length], relation:'外门', loyalty:42 + (hash(seed + '|l') % 24), skill:8 + (hash(seed + '|s') % 18), alive:true, role:'外事堂' };
    x.disciples.push(row);
    s.stones = Math.max(0, num(s.stones,0) - 12);
    pushHistory(x, { at:month, kind:'recruit', title:'新弟子入山', text:`外事堂招来${row.name}，山门添了一张新面孔，也花去十二枚灵石。`, disciple:row.id });
  } else if(action === 'train' && alive.length){
    const d = alive[hash(seed + '|pick') % alive.length];
    d.skill = Math.min(100, d.skill + 4 + (hash(seed + '|gain') % 5));
    d.loyalty = clamp(d.loyalty + 2, 0, 100);
    const h = x.halls[0]; h.level = Math.min(9, h.level + (d.skill > 85 ? 1 : 0));
    pushHistory(x, { at:month, kind:'train', title:'传功堂开课', text:`${d.name}在传功堂练完一轮功课，修为精进，也把同门留在演武场多耗了半日。`, disciple:d.id });
  } else if(action === 'manage'){
    const t = x.territories[hash(seed + '|territory') % x.territories.length];
    const gain = 12 + (hash(seed + '|gold') % 12);
    s.stones = num(s.stones,0) + gain;
    t.security = clamp(t.security - 4, 0, 100);
    pushHistory(x, { at:month, kind:'manage', title:t.name + '交账', text:`${t.name}送来${gain}枚灵石，守备因抽调人手松了一分。`, territory:t.id });
  } else if(action === 'patrol'){
    const t = x.territories.find(v => v.id === 'mine') || x.territories[0];
    t.security = clamp(t.security + 8, 0, 100);
    const d = alive[hash(seed + '|patrol') % alive.length];
    d.loyalty = clamp(d.loyalty + 1, 0, 100);
    pushHistory(x, { at:month, kind:'patrol', title:'巡守矿脉', text:`${d.name}带人巡过${t.name}，赶走一伙偷矿的散修，也让这名弟子累得病了一场。`, disciple:d.id, territory:t.id });
  } else if(action === 'diplomacy' && x.relations.length){
    const r = x.relations[hash(seed + '|rel') % x.relations.length];
    r.trust = clamp(r.trust + 6, -100, 100);
    r.stance = r.trust >= 30 ? '亲近' : r.trust >= 0 ? '观望' : '戒备';
    x.monthlyPlan.reputation = clamp(x.monthlyPlan.reputation + 2, 0, 100);
    pushHistory(x, { at:month, kind:'diplomacy', title:'外事堂出访', text:`外事堂拜访${r.name}，换来一句含糊的承诺，也让门内弟子多了一层外出应酬的负担。`, faction:r.id });
  }
}

function startConflict(s, opts){
  opts = opts || {};
  const x = ensure(s);
  if(!x || (x.war && !x.war.resolved)) return x && x.war;
  const month = Math.max(1, Math.round(num(opts.month, num(s.worldMonths,1))));
  const target = x.territories[hash(seedOf(s) + '|war|' + month) % x.territories.length];
  const rival = x.relations[hash(seedOf(s) + '|rival|' + month) % Math.max(1, x.relations.length)] || { id:'wanderer', name:'散修盟' };
  x.war = {
    id:'war_' + month, startedAt:month, title:target.name + '起争', targetId:target.id, targetName:target.name,
    rivalId:rival.id, rivalName:rival.name, reason:opts.reason || '旧年地界与矿脉账目被重新翻出，双方都不肯退让。',
    resolved:false
  };
  x.monthlyPlan.lastConflict = month;
  pushHistory(x, { at:month, kind:'war-start', title:x.war.title, text:x.war.reason, territory:target.id, faction:rival.id });
  return x.war;
}

function resolveWar(s, choice){
  const x = ensure(s);
  if(!x || !x.war || x.war.resolved) return { ok:false, msg:'眼下没有宗门争端。' };
  const war = x.war;
  const month = num(s.worldMonths,1);
  const alive = x.disciples.filter(d => d.alive);
  const target = x.territories.find(t => t.id === war.targetId) || x.territories[0];
  const rival = x.relations.find(r => r.id === war.rivalId) || x.relations[0];
  const pick = alive.length ? alive[hash(seedOf(s) + '|war-pick|' + month) % alive.length] : null;
  const gains = [], costs = [];
  let text = '';
  let warWin = false;
  if(choice === 'fight'){
    const win = h01(seedOf(s), 'war-result|' + month + '|' + war.id) > 0.38;
    if(win){
      warWin = true;
      target.security = clamp(target.security + 12, 0, 100);
      x.monthlyPlan.reputation = clamp(x.monthlyPlan.reputation + 8, 0, 100);
      s.stones = num(s.stones,0) + 25;
      gains.push('守住' + target.name, '宗门声望 +8', '灵石 +25');
    } else {
      target.security = clamp(target.security - 14, 0, 100);
      x.monthlyPlan.reputation = clamp(x.monthlyPlan.reputation - 5, 0, 100);
      s.stones = Math.max(0, num(s.stones,0) - 15);
      gains.push('看清' + war.rivalName + '的布阵');
      costs.push(target.name + '守备受损', '宗门声望 -5', '灵石 -15');
    }
    if(pick){
      pick.skill = Math.max(1, pick.skill - 6);
      pick.loyalty = clamp(pick.loyalty - (win ? 2 : 8), 0, 100);
      if(!win && pick.loyalty < 20){ pick.alive = false; costs.push(pick.name + '战死'); }
      else if(!win) costs.push(pick.name + '负伤');
    }
    if(rival){ rival.trust = clamp(rival.trust - 18, -100, 100); rival.stance = '敌对'; costs.push(rival.name + '结怨'); }
    text = win ? `山门弟子在${target.name}外挡住了对手。${pick ? pick.name + '冲在最前，身上留下几道伤。' : ''}对手退去，却把这笔账记在了宗门名下。` : `这一场没有守住。${pick ? pick.name + '带伤退回，另有弟子被抬下山。' : ''}对手拿走了部分矿利，山门里第一次有人低声议论掌门的选择。`;
  } else if(choice === 'negotiate'){
    target.security = clamp(target.security - 3, 0, 100);
    s.stones = Math.max(0, num(s.stones,0) - 18);
    if(rival){ rival.trust = clamp(rival.trust + 14, -100, 100); rival.stance = '暂和'; }
    if(pick) pick.loyalty = clamp(pick.loyalty + 4, 0, 100);
    gains.push('与' + war.rivalName + '暂和', (pick ? pick.name : '门内弟子') + '得到喘息');
    costs.push('灵石 -18', target.name + '让出一分矿利', '声望暂未增长');
    text = `你没有让弟子继续流血，而是把${war.rivalName}请到山门外的石亭。双方各退一步，${target.name}让出一分矿利，换来一纸暂和。门内有人松了口气，也有人觉得这口气咽不下去。`;
  } else {
    const leaving = pick || alive[0];
    if(leaving){ leaving.alive = false; }
    target.security = clamp(target.security + 5, 0, 100);
    x.monthlyPlan.reputation = clamp(x.monthlyPlan.reputation - 3, 0, 100);
    s.stones = num(s.stones,0) + 10;
    gains.push('保住' + target.name, '灵石 +10');
    costs.push((leaving ? leaving.name : '一名弟子') + '离山', '宗门声望 -3', '门内人心浮动');
    text = `你把争端压到最小，却没能给所有人一个交代。${leaving ? leaving.name + '当夜收拾行囊下山，临走把弟子玉牌放在石阶上。' : '一名弟子当夜离山。'}山门保住了，留下的空位却让每个人都在看你的背影。`;
  }
  war.resolved = true;
  x.monthlyPlan.reputation = clamp(x.monthlyPlan.reputation, 0, 100);
  pushHistory(x, { at:month, kind:'war-end', title:war.title + '落幕', text, disciple:pick && pick.id || '', faction:war.rivalId, gains:gains.slice(), costs:costs.slice() });
  if(window.V6Discovery && V6Discovery.echo) V6Discovery.echo(s, 'v6_sect_' + war.id, '山门争端的余波', text, 6);
  x.war = Object.assign({}, war, { resolved:true, choice, gains:gains.slice(), costs:costs.slice(), text });
  try {
    if(window.V7Cross && V7Cross.fromAux && window.V6Discovery &&
      (V6Discovery.isFound(s, 'dao') || V6Discovery.isFound(s, 'armory') || V6Discovery.isFound(s, 'alchemy'))){
      const payload = choice === 'fight'
        ? { fragment:warWin ? 'taichu' : 'xingxu', material:warWin ? 'iron' : 'jade' }
        : (choice === 'negotiate' ? { recipe:'heal', herb:'古林道果' } : { herb:'古林道果' });
      V7Cross.fromAux(s, 'sect', payload);
    }
  } catch(_){}
  const out = { ok:true, done:true, text, gains, costs };
  try { if(window.V8Trade && V8Trade.onSectResolve) V8Trade.onSectResolve(s, out); } catch(_){}
  return out;
}

function tick(s, month){
  const x = ensure(s);
  if(!x) return 0;
  const now = Math.max(1, Math.round(num(month, num(s.worldMonths,1))));
  let progressed = 0;
  if(now > x.monthlyPlan.month){
    const actions = x.monthlyPlan.actions.slice(0, 2);
    if(actions.length){
      actions.forEach(a => applyAction(s, x, a, now));
      progressed = 1;
    }
    x.monthlyPlan.month = now;
    x.monthlyPlan.actions = [];
  }
  if((!x.war || x.war.resolved) && now - num(x.monthlyPlan.lastConflict,0) >= 36) startConflict(s, { month:now, reason:'三十六个月的旧账与地界终于压不住，山门外第一次有人公开叫阵。' });
  if(x.war && now - num(x.war.startedAt, now) >= 3 && !x.war.resolved) resolveWar(s, 'negotiate');
  x.history = x.history.slice(0, 30);
  return progressed;
}

function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !V6Discovery.isFound(s,'sect')) return '';
  const x = ensure(s);
  const sectName = SECT_NAMES[x.sectId] || SECT_NAMES.sword;
  const alive = x.disciples.filter(d => d.alive);
  const plan = x.monthlyPlan.actions || [];
  const warHtml = x.war ? '<div class="v6-war-card"><div class="v6-kicker">山门争端 · ' + esc(x.war.title) + '</div><p>' + esc(x.war.reason) + '</p>' +
    (x.war.resolved ? '<div class="v6-result-box"><b>已落幕</b><p>' + esc(x.war.text || '') + '</p></div>' : '<div class="v6-choice-grid"><button type="button" class="v6-choice-btn" data-v6sect="war" data-choice="fight"><b>正面迎战</b><small>得：守住领地 · 失：弟子伤亡与结怨</small></button><button type="button" class="v6-choice-btn" data-v6sect="war" data-choice="negotiate"><b>各退一步</b><small>得：暂和与喘息 · 失：灵石与矿利</small></button><button type="button" class="v6-choice-btn" data-v6sect="war" data-choice="sacrifice"><b>压下争端</b><small>得：保住山门 · 失：弟子离山与声望</small></button></div>') + '</div>' : '';
  const planHtml = ACTIONS.map(a => '<button type="button" class="v6-chip-btn ' + (plan.indexOf(a.id) >= 0 ? 'on ' : '') + '" data-v6sect="plan" data-action="' + a.id + '" ' + (plan.length >= 2 && plan.indexOf(a.id) < 0 ? 'disabled' : '') + '>' + esc(a.name) + '</button>').join('');
  return '<section id="v6SectPanel" class="v6-panel">' +
    '<div class="v6-kicker">宗门霸业 · ' + esc(sectName) + '</div><div class="v6-stat-line"><span>声望 ' + x.monthlyPlan.reputation + '</span><span>弟子 ' + alive.length + ' / ' + x.disciples.length + '</span><span>灵石 ' + num(s.stones,0) + '</span></div>' +
    '<div class="v6-hall-grid">' + x.halls.map(h => '<div class="v6-hall-card"><b>' + esc(h.name) + '</b><span>' + esc(h.duty) + '</span><small>主事 ' + esc(h.lead) + ' · 堂口 Lv.' + h.level + '</small></div>').join('') + '</div>' +
    '<div class="v6-section-head"><b>本月有限安排</b><span>最多两项 · 弟子与势力会记住选择</span></div><div class="v6-plan-row">' + planHtml + '<button type="button" class="v6-btn primary" data-v6sect="runMonth">推行本月</button></div>' +
    '<div class="v6-kicker">八至十二名弟子</div><div class="v6-disciple-grid">' + x.disciples.map(d => '<div class="v6-disciple ' + (d.alive ? '' : 'dead') + '"><b>' + esc(d.name) + '</b><span>' + esc(d.relation) + ' · ' + esc(d.talent) + '</span><small>' + (d.alive ? '志向：' + esc(d.ambition) + ' · 忠诚 ' + d.loyalty : '已离山或战死') + '</small></div>').join('') + '</div>' +
    '<div class="v6-kicker">六处产业与领地</div><div class="v6-territory-grid">' + x.territories.map(t => '<div class="v6-territory"><b>' + esc(t.name) + '</b><span>' + esc(t.kind) + ' · ' + esc(t.output) + '</span><small>守备 ' + t.security + ' · 归属 ' + esc(t.holder) + '</small></div>').join('') + '</div>' +
    warHtml + '<div class="v6-section-head"><b>近事</b><span>最多 30 条</span></div>' + (x.history.length ? '<div class="v6-history-list">' + x.history.slice(0, 5).map(h => '<div class="v6-history-row"><div><b>' + esc(h.title) + '</b><span>第 ' + esc(h.at) + ' 月</span></div><small>' + esc(h.text || '') + '</small></div>').join('') + '</div>' : '<div class="v6-empty">山门刚刚立起，还没有留下大事。</div>') +
    '</section>';
}

function refresh(s){
  const el = document.getElementById('v6SectPanel');
  if(!el) return;
  const modalBody = el.closest('.modal-body'); const top = modalBody ? modalBody.scrollTop : 0;
  el.outerHTML = panelHtml(s);
  if(modalBody) modalBody.scrollTop = top;
}

function openPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s || !V6Discovery.isFound(s,'sect')) return false;
  ensure(s); V6Discovery.markIntroduced(s,'sect');
  if(window.openModal) openModal('<div class="modal-head"><h2>宗门霸业 · 山门争锋</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v6-modal-body">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起宗门</button></div>');
  return true;
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v6sect]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = typeof state !== 'undefined' ? state : null; if(!s) return;
  const x = ensure(s);
  const act = el.dataset.v6sect;
  if(act === 'plan'){
    const list = x.monthlyPlan.actions.slice();
    const id = el.dataset.action;
    const at = list.indexOf(id);
    if(at >= 0) list.splice(at, 1); else if(list.length < 2) list.push(id);
    setPlan(s, list);
  } else if(act === 'runMonth'){
    if(!x.monthlyPlan.actions.length){ if(window.toast) toast('先为这个月安排一到两项事务'); return; }
    const plan = x.monthlyPlan.actions.slice();
    if(window.V3 && V3.advanceWorldTime) V3.advanceWorldTime(1, '宗门月度安排', { deferSave:true, checkLifespan:false });
    else { s.worldMonths = num(s.worldMonths,1) + 1; tick(s, s.worldMonths); }
    x.monthlyPlan.actions = [];
  } else if(act === 'war'){
    resolveWar(s, el.dataset.choice || 'negotiate');
  }
  if(window.saveState) saveState();
  refresh(s);
  if(window.__v6AfterAction) window.__v6AfterAction();
}

function boot(){ document.addEventListener('click', handleClick, true); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V6Sect = {
  version:'8.0.0', ACTIONS, ensure, setPlan, tick, startConflict, resolveWar, panelHtml, openPanel
};
})();
