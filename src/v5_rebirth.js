(function(){
'use strict';
const K = window.V5Kernel;
const D = window.V34Destiny || (window.V3 && V3.destiny);
const S = window.V34Systems || (window.V3 && V3.v4);
const V5 = window.V5Plus;
if(!D || !S || !V5) return;

function ensureTalent(s, id){
  s.talentsV5 = Array.isArray(s.talentsV5) ? s.talentsV5 : [];
  if(!s.talentsV5.includes(id)) s.talentsV5.push(id);
}
function unlock(s, id, via){
  try { s.unlock40 = s.unlock40 || {}; if(!s.unlock40[id]) s.unlock40[id] = {at:s.worldMonths || 1, age:16, via:via || '前世道果'}; } catch(_){}
}
const REBIRTH_FRUITS = [
  {id:'old_friend', name:'旧友之约', desc:'本世必遇一位故人：开局便与周青囊重逢，好感 +20。', effectText:'开局结识故人 · 好感 +20',
    apply(s){ const n = D.ensureStoryNpc('zhou'); n.favor = Math.max(-100, Math.min(100, (n.favor || 0) + 20)); n.met = true; }},
  {id:'forbidden_memory', name:'禁忌记忆', desc:'解锁隐藏回响：开局携带一段「旧物反噬」回响，30 个月后到期。', effectText:'隐藏回响 · 旧物反噬',
    apply(s, wm){ const p = V5.ensureP(s); if(!p.echoes.some(e => e.hidden === 'forbidden_memory')) p.echoes.push({id:'echo_hidden_' + (p.echoSeq = (p.echoSeq || 0) + 1), type:'relic', item:'禁忌残页', targetName:'旧物', sceneTitle:'前世禁记', choice:'带走禁忌残页', createdAt:wm, dueAt:wm + 30, status:'pending', importance:3, hidden:'forbidden_memory'}); }},
  {id:'body_seed', name:'圣体道种', desc:'开局获得「荒古圣体」天赋，肉身成圣之路提前开启。', effectText:'天赋 · 荒古圣体',
    apply(s){ ensureTalent(s, 'sheng_ti'); }},
  {id:'devour_seed', name:'吞噬道种', desc:'开局获得「吞天魔体」天赋，猎杀强敌可掠夺本源。', effectText:'天赋 · 吞天魔体',
    apply(s){ ensureTalent(s, 'tuntian_mo'); }},
  {id:'sword_bone', name:'剑骨遗韵', desc:'开局获得「剑心通明」天赋，剑道暴击与破境更稳。', effectText:'天赋 · 剑心通明',
    apply(s){ ensureTalent(s, 'jianxin'); }},
  {id:'alchemy_flame', name:'丹火余温', desc:'开局解锁炼丹，并获得「丹道圣手」天赋。', effectText:'解锁炼丹 · 丹道圣手',
    apply(s){ unlock(s, 'alchemy', '前世道果 · 丹火余温'); ensureTalent(s, 'danxin'); }},
  {id:'merchant_eye', name:'商眼', desc:'开局解锁跑商与舆图，灵石 +120。', effectText:'解锁跑商/舆图 · 灵石 +120',
    apply(s){ unlock(s, 'market', '前世道果 · 商眼'); unlock(s, 'travel', '前世道果 · 商眼'); s.stones = (s.stones || 0) + 120; }},
  {id:'long_life', name:'龟息延年', desc:'寿元上限 +18 年，这一世可以慢慢走。', effectText:'寿元上限 +18 年',
    apply(s){ s.lifespanBonusYears = (s.lifespanBonusYears || 0) + 18; }},
  {id:'echo_bond', name:'因果丝线', desc:'开局多记一段善缘回响，18 个月后到期；回响更早找上门。', effectText:'开局善缘回响 · 18 个月到期',
    apply(s, wm){ const p = V5.ensureP(s); if(!p.echoes.some(e => e.hidden === 'echo_bond')) p.echoes.push({id:'echo_bond_' + (p.echoSeq = (p.echoSeq || 0) + 1), type:'debt', targetName:'无名散修', sceneTitle:'前世善缘', choice:'随手赠药', createdAt:wm, dueAt:wm + 18, status:'pending', importance:2, hidden:'echo_bond'}); }},
  {id:'wound_scar', name:'道伤旧痕', desc:'心魔 +10，但永久攻击 +10。前世的道伤化作了今生的锋芒。', effectText:'心魔 +10 · 永久攻击 +10',
    apply(s){ s.heartDemon = Math.min(100, (s.heartDemon || 0) + 10); s.permaAtk = (s.permaAtk || 0) + 10; }},
  {id:'soul_insight', name:'宿慧清明', desc:'悟性 +8，参悟功法与破境都更快。', effectText:'悟性 +8',
    apply(s){ s.v34 = S.ensureV34(s); s.v34.insight = Math.min(60, (s.v34.insight || 0) + 8); }},
  {id:'karma_debt', name:'红尘旧债', desc:'善缘 +15，正道名望 +10。前世的善意仍在人间流转。', effectText:'善缘 +15 · 正道名望 +10',
    apply(s){ s.karma = s.karma || {good:0, insight:0}; s.karma.good = (s.karma.good || 0) + 15; s.standing = s.standing || {}; s.standing.righteous = (s.standing.righteous || 0) + 10; }},
  {id:'fox_contract', name:'白狐之契', desc:'开局结识阿白，解锁灵宠玩法。', effectText:'结识阿白 · 解锁灵宠',
    apply(s){ D.ensureStoryNpc('fox'); unlock(s, 'pet', '前世道果 · 白狐之契'); }},
  {id:'tribulation_ward', name:'渡劫余荫', desc:'开局获得「轮回宿慧」天赋，并带 60 灵石。', effectText:'天赋 · 轮回宿慧 · 灵石 +60',
    apply(s){ ensureTalent(s, 'shixian_su'); s.stones = (s.stones || 0) + 60; }}
];
const ERA_VARIANTS = [
  {id:'dharma_end', name:'末法时代', desc:'天地灵气稀薄：修炼速度 ×0.8、资源 ×0.85，但修士寿元上限 +8 年。', effectText:'灵气 ×0.8 · 寿元 +8 年',
    apply(s){ s.rules = s.rules || {}; s.rules.qiDensity = 0.8; s.rules.resourceRichness = 0.85; s.lifespanBonusYears = (s.lifespanBonusYears || 0) + 8; }},
  {id:'qi_revival', name:'灵气复苏', desc:'天地灵气回流：修炼速度 ×1.25，天骄辈出。', effectText:'灵气 ×1.25 · 天骄 ×1.2',
    apply(s){ s.rules = s.rules || {}; s.rules.qiDensity = 1.25; s.rules.talentDensity = 1.2; }},
  {id:'great_calamity', name:'大劫将至', desc:'大劫气息笼罩：灵气 ×1.1、冲突 ×1.5，但你开局势力更强（永久攻击 +8）。', effectText:'灵气 ×1.1 · 冲突 ×1.5 · 攻击 +8',
    apply(s){ s.rules = s.rules || {}; s.rules.qiDensity = 1.1; s.rules.conflictRate = 1.5; s.permaAtk = (s.permaAtk || 0) + 8; }}
];
function lifeScore(s){
  s = s || state;
  if(!s) return 0;
  const p = V5.ensureP(s);
  const realm = s.realm || 0;
  const chapters = ((s.mingTu && s.mingTu.book) || []).length;
  const echoes = (p.echoes || []).filter(e => e.status === 'resolved').length;
  const talents = (s.talentsV5 || []).length;
  const mastery = Object.keys(p.mastery || {}).length;
  const col = V5.collectionStats ? V5.collectionStats(s).overall : 0;
  const endings = (s.endings || []).length + (s.v5Endings || []).length;
  const farewells = Object.keys(((p.npc || {}).companionFarewells) || {}).length;
  return Math.round(realm * 18 + Math.min(40, chapters * 2) + echoes * 4 + talents * 3 + mastery * 2 + col * 0.5 + endings * 10 + farewells * 60);
}
function nextChallenge(s){
  s = s || state;
  const p = V5.ensureP(s);
  const realm = s.realm || 0;
  const echoes = (p.echoes || []).filter(e => e.status === 'resolved').length;
  const mastery = Object.keys(p.mastery || {}).length;
  if(realm < 3) return {id:'ch_realm3', title:'三十岁前破境三次', desc:'把修为推到境界 3，看看换一种活法能走多远。'};
  if(echoes < 3) return {id:'ch_echo3', title:'了结至少三段因果回响', desc:'让救过的人、得罪的人、拿过的旧物都有一个交代。'};
  if(mastery < 5) return {id:'ch_mastery5', title:'点亮五门人间百艺', desc:'把灵田、炼丹、跑商、宗门、天骄榜串成一条产出链。'};
  return {id:'ch_realm6', title:'四十岁前踏入境界 6', desc:'带着前世道果，挑战更高的境界与更难的纪元。'};
}
function collectionBonus(s){
  s = s || state;
  const col = V5.collectionStats ? V5.collectionStats(s).overall : 0;
  return {overall:col, stones:Math.round(col * 1.5), insight:Math.floor(col / 15)};
}
function applyToNewLife(s, opts){
  if(!s || !s.created) return null;
  opts = opts || {};
  const fruit = REBIRTH_FRUITS.find(f => f.id === opts.fruitId) || null;
  const era = ERA_VARIANTS.find(e => e.id === opts.eraId) || null;
  const p = V5.ensureP(s);
  p.meta = p.meta || {};
  p.meta.build = p.meta.build || {};
  const wm = s.worldMonths || 1;
  if(fruit){ try { fruit.apply(s, wm); } catch(_){} p.meta.build.fruit = fruit.id; p.meta.build.fruitName = fruit.name; }
  if(era){ try { era.apply(s); } catch(_){} p.meta.build.era = era.id; p.meta.build.eraName = era.name; }
  const bonus = collectionBonus(s);
  if(bonus.stones) s.stones = (s.stones || 0) + bonus.stones;
  if(bonus.insight){ s.v34 = S.ensureV34(s); s.v34.insight = Math.min(60, (s.v34.insight || 0) + bonus.insight); }
  p.meta.build.collection = bonus.overall;
  p.meta.build.collectionBonus = bonus;
  p.meta.build.appliedAt = wm;
  try {
    D.pushBookEntry(s, {type:'rebirth', title:'轮回构筑 · ' + (fruit ? fruit.name : '凡尘之身') + ' × ' + (era ? era.name : '寻常岁月'),
      choice:'携带前世道果与纪元变体重入红尘',
      text:`前世道果「${fruit ? fruit.name : '无'}」已融入魂魄，这一世的天地是「${era ? era.name : '寻常岁月'}」。${fruit ? fruit.desc : ''}${era ? '\n\n' + era.desc : ''}\n\n图鉴收集度 ${bonus.overall}% 化作永久小加成：灵石 +${bonus.stones}、悟性 +${bonus.insight}。`,
      summary:'道果：' + (fruit ? fruit.name : '无') + ' · 纪元：' + (era ? era.name : '寻常岁月')});
  } catch(_){}
  return {fruit:fruit ? fruit.id : '', era:era ? era.id : '', bonus};
}

let pendingName = '';
let chosenFruit = '';
let chosenEra = '';
function openRebirthModal(name){
  pendingName = name || (state && state.name) || '念初';
  chosenFruit = '';
  chosenEra = '';
  renderRebirthModal();
}
function renderRebirthModal(){
  const score = lifeScore(state);
  const challenge = nextChallenge(state);
  const bonus = collectionBonus(state);
  const fruits = REBIRTH_FRUITS.map(f => `<button class="v5rb-card ${chosenFruit === f.id ? 'on' : ''}" data-v5rebirth="fruit" data-id="${f.id}"><b>${f.name}</b><small>${f.desc}</small><em>${f.effectText}</em></button>`).join('');
  const eras = ERA_VARIANTS.map(e => `<button class="v5rb-era ${chosenEra === e.id ? 'on' : ''}" data-v5rebirth="era" data-id="${e.id}"><b>${e.name}</b><small>${e.desc}</small></button>`).join('');
  const html = `<div class="modal-head"><h2>轮回构筑 · 第 ${((state.reincarnations || 0) + 1)} 世</h2><button class="icon-btn" data-close="1">✕</button></div>
    <div class="modal-body v5rb-body">
      <div class="v5rb-score"><div><span>本世命途评分</span><b>${score}</b></div><div><span>下一世挑战</span><b>${challenge.title}</b><small>${challenge.desc}</small></div></div>
      <div class="v5rb-hint">选 1 枚前世道果带入下一世（可选，不选则空手重来）：</div>
      <div class="v5rb-fruits">${fruits}</div>
      <div class="v5rb-hint">选 1 个纪元变体（可选）：</div>
      <div class="v5rb-eras">${eras}</div>
      <div class="v5rb-bonus">图鉴收集度 ${bonus.overall}% · 永久小加成：灵石 +${bonus.stones}、悟性 +${bonus.insight}</div>
      <div class="v5rb-actions"><button class="v5plus-btn" data-close="1">再想想</button><button class="v5plus-btn primary" data-v5rebirth="confirm">携道果入轮回 ›</button></div>
    </div>`;
  try { openModal(html, true); } catch(_){}
}
function confirmRebirth(){
  const opts = {name:pendingName, rootId:state.rootId, fruitId:chosenFruit, eraId:chosenEra};
  window.__v5RebirthChoice = {fruitId:chosenFruit, eraId:chosenEra};
  try { closeModal(); } catch(_){}
  try { S.reincarnateV4(opts); } catch(_){}
}
function ensureStyles(){
  if(document.getElementById('v5RebirthStyles')) return;
  const st = document.createElement('style');
  st.id = 'v5RebirthStyles';
  st.textContent = [
    '.v5rb-body{display:grid;gap:8px;}.v5rb-score{display:grid;grid-template-columns:1fr 1.3fr;gap:8px;}.v5rb-score>div{border:1px solid #e3d8c2;border-radius:11px;padding:8px 10px;background:#fbf8f1;}.v5rb-score span{display:block;font-size:10.5px;color:#8a7f6e;}.v5rb-score b{display:block;font-size:15px;color:#3b3328;margin-top:2px;}.v5rb-score small{display:block;font-size:10.5px;color:#7d715e;line-height:1.45;}',
    '.v5rb-hint{font-size:11.5px;color:#6f6453;margin-top:2px;}.v5rb-fruits{display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:240px;overflow:auto;padding:2px;}.v5rb-card{text-align:left;border:1px solid #e2d8c6;background:#fbf8f1;border-radius:10px;padding:7px 8px;display:grid;gap:2px;}.v5rb-card.on{border-color:#3e6b58;background:#e9f4ee;}.v5rb-card b{font-size:12px;color:#3b3328;}.v5rb-card small{font-size:10px;color:#7d715e;line-height:1.45;}.v5rb-card em{font-style:normal;font-size:9.5px;color:#8a6a2f;}',
    '.v5rb-eras{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;}.v5rb-era{text-align:left;border:1px solid #e2d8c6;background:#fbf8f1;border-radius:10px;padding:7px 8px;display:grid;gap:2px;}.v5rb-era.on{border-color:#8f5b12;background:#fff6e4;}.v5rb-era b{font-size:11.5px;color:#3b3328;}.v5rb-era small{font-size:9.5px;color:#7d715e;line-height:1.4;}',
    '.v5rb-bonus{border:1px dashed #c8b48a;border-radius:10px;padding:7px 9px;font-size:11px;color:#6f5320;background:#fbf6ea;}.v5rb-actions{display:flex;gap:8px;justify-content:flex-end;}.v5rb-actions .v5plus-btn{min-width:96px;}',
    '@media (max-width:420px){.v5rb-fruits{grid-template-columns:1fr;}.v5rb-eras{grid-template-columns:1fr;}.v5rb-score{grid-template-columns:1fr;}}'
  ].join('\n');
  document.head.appendChild(st);
}
function handleClick(ev){
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-v5rebirth]') : null;
  if(!btn) return;
  const act = btn.dataset.v5rebirth;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(act === 'fruit'){ chosenFruit = chosenFruit === btn.dataset.id ? '' : btn.dataset.id; renderRebirthModal(); }
  else if(act === 'era'){ chosenEra = chosenEra === btn.dataset.id ? '' : btn.dataset.id; renderRebirthModal(); }
  else if(act === 'confirm'){ confirmRebirth(); }
}
function registerHooks(){
  if(K && K.registerClick) K.registerClick(handleClick);
  else document.addEventListener('click', handleClick, true);
  if(K){
    K.on('afterLifecycle', function(ctx){
      try {
        if(!state || !state.created) return;
        if(ctx && ctx.kind === 'reincarnateV4'){
          const choice = window.__v5RebirthChoice || {};
          window.__v5RebirthChoice = null;
          applyToNewLife(state, choice);
          try { if(typeof saveState === 'function') saveState(); } catch(_){}
        }
      } catch(_){}
    });
  }
}
ensureStyles();
registerHooks();

window.V5Rebirth = {
  REBIRTH_FRUITS, ERA_VARIANTS,
  lifeScore, nextChallenge, collectionBonus, applyToNewLife,
  openModal: openRebirthModal, confirm: confirmRebirth,
  _choose: function(fruitId, eraId){ chosenFruit = fruitId || ''; chosenEra = eraId || ''; }
};
})();
