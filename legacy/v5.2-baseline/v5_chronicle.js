<script data-v3-module="v5_chronicle.js">
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = window.V34Destiny || V3.destiny;
const S = window.V34Systems || V3.v4;
const T = window.V5Talents;
const ST = window.V5Story;
if(!D || !S) return;

const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F = n => { try { return typeof fmt === 'function' ? fmt(Math.round(Number(n)||0)) : String(Math.round(Number(n)||0)); } catch(_) { return String(Math.round(Number(n)||0)); } };
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const nowMonth = s => ((s || state || {}).worldMonths || 1);
const ageOf = s => Math.floor(((s || state || {}).ageMonths || 192) / 12);
const jsonClone = o => { try { return JSON.parse(JSON.stringify(o || {})); } catch(_) { return {}; } };
const hashStr = str => { let h = 2166136261; const s = String(str || ''); for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const seeded = str => { let a = hashStr(str); return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const safeRealm = s => { try { return realmTitle(s || state); } catch(_) { try { return REALMS[(s || state).realm || 0].name; } catch(__) { return '炼气'; } } };
const alive = () => !!(state && state.created && !state.mortalDead);
const callSave = () => { try { saveState(); } catch(_){} };
const callRender = () => { try { window.__v4RestoreRender && window.__v4RestoreRender(); renderGame(); } catch(_){} };
const safeSound = k => { try { sound(k); } catch(_){} };

function ensureP(s){
  s = s || state;
  if(!s) return null;
  const p = s.v5plus || (s.v5plus = {});
  p.version = 1;
  p.echoes = Array.isArray(p.echoes) ? p.echoes : [];
  p.echoSeq = p.echoSeq || 0;
  p.atlas = p.atlas || { seen:{}, recent:[], lastSurpriseBook:-1 };
  p.atlas.seen = p.atlas.seen || {};
  p.atlas.recent = Array.isArray(p.atlas.recent) ? p.atlas.recent : [];
  if(typeof p.atlas.lastSurpriseBook !== 'number') p.atlas.lastSurpriseBook = -1;
  p.mastery = p.mastery || {};
  p.chain = p.chain || { step:0, completed:[], at:0 };
  p.chain.completed = Array.isArray(p.chain.completed) ? p.chain.completed : [];
  p.npc = p.npc || { lastAgeMonth:0, deaths:[], betrayals:[], farewells:{}, extended:{}, inherited:{} };
  p.npc.lastAgeMonth = p.npc.lastAgeMonth || 0;
  p.npc.deaths = Array.isArray(p.npc.deaths) ? p.npc.deaths : [];
  p.npc.betrayals = Array.isArray(p.npc.betrayals) ? p.npc.betrayals : [];
  p.life = p.life || { omens:{}, pendingOmen:null, extensionCount:0, methods:{}, lastOmenMonth:-99 };
  p.life.omens = p.life.omens || {};
  p.life.methods = p.life.methods || {};
  p.combat = p.combat || { wounds:[], wins:0, bossKills:0, phasesSeen:0 };
  p.combat.wounds = Array.isArray(p.combat.wounds) ? p.combat.wounds : [];
  p.meta = p.meta || {};
  p.meta.pastLives = Array.isArray(p.meta.pastLives) ? p.meta.pastLives : [];
  p.meta.endings = p.meta.endings || {};
  p.meta.scenes = p.meta.scenes || {};
  p.meta.talents = p.meta.talents || {};
  p.meta.achievements = p.meta.achievements || {};
  p.meta.daily = p.meta.daily || null;
  p.meta.lastArchivedLifeId = p.meta.lastArchivedLifeId || '';
  p.meta.seenEvents = p.meta.seenEvents || {};
  p.ui = Object.assign({ fontScale:'normal', eyeCare:false, reduceMotion:false, vibration:true }, p.ui || {});
  return p;
}

const V5_ENDINGS = [
  {id:'echoWeaver', name:'因果织命', desc:'让至少三段旧日选择在二十月后回响并亲手了结。', check:s => (ensureP(s).echoes || []).filter(e => e.status === 'resolved').length >= 3},
  {id:'bodySage', name:'圣体大成', desc:'将肉身一路推到圣体大成，金色苦海镇世。', check:s => !!(T && (T.has(s, 'sheng_ti_full') || (s.talentBuild && s.talentBuild.body_awaken)))},
  {id:'altWay', name:'另类成道', desc:'不循旧经，在红尘中走出自己的成道之路。', check:s => !!(T && (T.has(s, 'dao_tai_alt') || (s.talentBuild && s.talentBuild.alt_awaken)))},
  {id:'devourSovereign', name:'吞噬蜕变', desc:'完成吞噬蜕变，将万灵精气化为自身道基。', check:s => !!(T && (T.has(s, 'tuntian_zhang') || (s.talentBuild && s.talentBuild.devour_awaken)))},
  {id:'kindred', name:'人间有灯', desc:'拥有至少三位好感 65 以上的故人，或两位以上道侣/弟子。', check:s => ((s.npcs || []).filter(n => n.alive && (n.favor || 0) >= 65).length + (s.partners || []).length + (s.disciples || []).length) >= 3},
  {id:'beyondLife', name:'与天争岁', desc:'以两种以上延寿法门与天争命，并留下自己的年轮。', check:s => { const m = ensureP(s).life.methods || {}; return Object.keys(m).filter(k => m[k] > 0).length >= 2 || s.immortalLife === true; }}
];

const V5_ACHIEVEMENTS = [
  {id:'firstEcho', name:'旧事有回音', desc:'了结第一段因果回响。', check:s => (ensureP(s).echoes || []).some(e => e.status === 'resolved'), reward:80},
  {id:'twoLives', name:'两世为人', desc:'留下至少两份前世档案。', check:s => (ensureP(s).meta.pastLives || []).length >= 2, reward:120},
  {id:'halfAtlas', name:'半部江湖', desc:'剧情与天赋图鉴总收集度达到 50%。', check:s => collectionStats(s).overall >= 50, reward:150},
  {id:'masterArt', name:'百艺宗师', desc:'任意一门人间玩法达到宗师阶。', check:s => { const m = ensureP(s).mastery || {}; return Object.keys(m).some(k => masteryTier(m[k].xp || 0) >= 3); }, reward:160},
  {id:'dailyOath', name:'天机有约', desc:'领取一次每日天机。', check:s => !!(ensureP(s).meta.daily && ensureP(s).meta.daily.claimed), reward:60}
];

function masteryTier(xp){ xp = Number(xp)||0; return xp >= 8 ? 3 : xp >= 3 ? 2 : 1; }
function collectionStats(s){
  s = s || state;
  const p = ensureP(s);
  const meta = p.meta;
  const sceneTotal = Math.max(60, Object.keys(D.SCENES || {}).length + 75);
  const talentTotal = T ? T.TALENTS_V5.filter(t => !t.hidden).length : 35;
  const endingTotal = 6 + V5_ENDINGS.length;
  const baseAch = (typeof ACHIEVEMENTS !== 'undefined' && Array.isArray(ACHIEVEMENTS)) ? ACHIEVEMENTS.length : 0;
  const achTotal = baseAch + V5_ACHIEVEMENTS.length;
  const scenes = Object.keys(meta.scenes || {}).length;
  const talents = Object.keys(meta.talents || {}).length;
  const endings = Object.keys(meta.endings || {}).length;
  const achievements = Object.keys(meta.achievements || {}).length;
  const pct = (a,b) => b > 0 ? Math.min(100, Math.round(a / b * 100)) : 0;
  const rows = {
    scenes:{got:Math.min(scenes, sceneTotal), total:sceneTotal, pct:pct(scenes, sceneTotal)},
    talents:{got:Math.min(talents, talentTotal), total:talentTotal, pct:pct(talents, talentTotal)},
    endings:{got:Math.min(endings, endingTotal), total:endingTotal, pct:pct(endings, endingTotal)},
    achievements:{got:Math.min(achievements, achTotal), total:achTotal, pct:pct(achievements, achTotal)}
  };
  const overall = Math.round((rows.scenes.pct + rows.talents.pct + rows.endings.pct + rows.achievements.pct) / 4);
  return {rows, overall};
}

function syncCollections(s){
  s = s || state;
  if(!s || !s.created) return;
  const p = ensureP(s);
  const meta = p.meta;
  const seen = (s.mingTu && s.mingTu.seen) || {};
  Object.keys(seen).forEach(id => {
    if(id && id !== '__general_event__'){
      meta.scenes[id] = meta.scenes[id] || 1;
      const sc = D.SCENES && D.SCENES[id];
      if(sc && sc.title) meta.scenes[id] = sc.title;
    }
  });
  (s.talentsV5 || []).forEach(id => { meta.talents[id] = (T && T.T_MAP && T.T_MAP[id] && T.T_MAP[id].name) || id; });
  (s.talentBook || []).forEach(x => { if(x && x.id) meta.talents[x.id] = (T && T.T_MAP && T.T_MAP[x.id] && T.T_MAP[x.id].name) || x.id; });
  (s.endings || []).forEach(id => { meta.endings[id] = id; });
  (s.v5Endings || []).forEach(id => { meta.endings[id] = id; });
  (s.achievements || []).forEach(id => { meta.achievements[id] = id; });
  (p.meta.achievements || {}) && Object.keys(p.meta.achievements).forEach(id => { if(id.indexOf('v5_') === 0) meta.achievements[id] = p.meta.achievements[id]; });
}

function evaluateV5Endings(s){
  s = s || state;
  if(!s || !s.created) return [];
  const p = ensureP(s);
  s.v5Endings = Array.isArray(s.v5Endings) ? s.v5Endings : [];
  const fresh = [];
  for(const e of V5_ENDINGS){
    if(s.v5Endings.includes(e.id)) continue;
    let ok = false;
    try { ok = !!e.check(s); } catch(_) { ok = false; }
    if(ok){
      s.v5Endings.push(e.id);
      p.meta.endings[e.id] = e.name;
      if(!Array.isArray(s.titles)) s.titles = [];
      if(!s.titles.includes(e.name)) s.titles.push(e.name);
      try { earnStones(100); } catch(_) { s.stones = (s.stones || 0) + 100; }
      try { D.pushBookEntry(s, {type:'ending', title:'新篇证果 · ' + e.name, choice:e.desc, text:`你在这一世走出了一条独属于自己的路，命途图鉴收录新结局【${e.name}】。`, summary:e.desc}); } catch(_){}
      fresh.push(e);
    }
  }
  if(fresh.length){
    try { addLog('证得新结局：' + fresh.map(e => e.name).join('、')); } catch(_){}
    safeSound('break');
  }
  return fresh;
}

function unlockV5Achievements(s){
  s = s || state;
  if(!s || !s.created) return [];
  const p = ensureP(s);
  const got = [];
  for(const a of V5_ACHIEVEMENTS){
    if(p.meta.achievements[a.id]) continue;
    let ok = false;
    try { ok = !!a.check(s); } catch(_) { ok = false; }
    if(ok){
      p.meta.achievements[a.id] = {name:a.name, at:nowMonth(s)};
      try { earnStones(a.reward); } catch(_) { s.stones = (s.stones || 0) + a.reward; }
      if(!Array.isArray(s.titles)) s.titles = [];
      if(!s.titles.includes(a.name)) s.titles.push(a.name);
      got.push(a);
    }
  }
  if(got.length){
    try { addLog('图鉴成就：' + got.map(a => a.name).join('、')); } catch(_){}
    safeSound('success');
  }
  return got;
}

function archiveCurrentLife(old, reason){
  old = old || state;
  if(!old || !old.created) return null;
  const p = ensureP(old);
  syncCollections(old);
  const id = old.lifeId || `life_${old.worldMonths || 0}_${Math.floor((old.ageMonths || 0) / 12)}_${old.name || '无名'}`;
  old.lifeId = id;
  if(p.meta.lastArchivedLifeId === id) return null;
  const endings = [];
  try { (old.endings || []).forEach(x => { const def = (typeof ENDINGS_V2 !== 'undefined' ? ENDINGS_V2 : []).find(e => e.id === x); endings.push(def ? def.name : x); }); } catch(_){}
  (old.v5Endings || []).forEach(x => { const def = V5_ENDINGS.find(e => e.id === x); endings.push(def ? def.name : x); });
  const snap = {
    id, name:old.name || '无名', age:ageOf(old), realm:safeRealm(old), month:nowMonth(old),
    reason:reason || '轮回', endings:Array.from(new Set(endings)),
    echoes:(p.echoes || []).filter(e => e.status === 'resolved').length,
    echoTotal:(p.echoes || []).length,
    talents:(old.talentsV5 || []).map(id => (T && T.T_MAP && T.T_MAP[id] && T.T_MAP[id].name) || id),
    chapters:(old.mingTu && old.mingTu.book ? old.mingTu.book.length : 0),
    collection:collectionStats(old).overall,
    card:buildLifeShareCard(old),
    at:Date.now()
  };
  p.meta.pastLives.unshift(snap);
  p.meta.pastLives = p.meta.pastLives.slice(0, 24);
  p.meta.lastArchivedLifeId = id;
  try { localStorage.setItem('cy_v5_last_backup', JSON.stringify(old)); localStorage.setItem('cy_v5_backup_at', String(Date.now())); } catch(_){}
  return snap;
}

function carryMetaToNewLife(meta, ui){
  const p = ensureP(state);
  if(meta){
    p.meta = jsonClone(meta);
    p.meta.pastLives = Array.isArray(p.meta.pastLives) ? p.meta.pastLives : [];
    p.meta.endings = p.meta.endings || {};
    p.meta.scenes = p.meta.scenes || {};
    p.meta.talents = p.meta.talents || {};
    p.meta.achievements = p.meta.achievements || {};
  }
  if(ui) p.ui = Object.assign(p.ui || {}, ui);
  applyUiPrefs();
}

function lifeData(s){
  s = s || state;
  const eternal = D.isEternalLife(s);
  const age = D.ageYears(s);
  const max = eternal ? Infinity : D.lifeMaxYears(s);
  const rem = eternal ? Infinity : D.effectiveRemainYears(s);
  const ratio = eternal ? 1 : clamp(rem / Math.max(1, max), 0, 1);
  const stage = eternal ? 'eternal' : rem <= 1 ? 'final' : rem <= 3 ? 'near' : rem <= 8 ? 'fading' : rem <= 15 ? 'autumn' : 'bright';
  const labels = {eternal:'与天同寿', bright:'命火正旺', autumn:'命火入秋', fading:'命火将衰', near:'大限将至', final:'灯尽油枯'};
  return {eternal, age, max, rem, ratio, stage, label:labels[stage]};
}

function lifeOmenStage(s){
  const ld = lifeData(s);
  if(ld.eternal) return null;
  if(ld.rem <= 1) return 'final';
  if(ld.rem <= 3) return 'near';
  if(ld.rem <= 8) return 'fading';
  if(ld.rem <= 15) return 'autumn';
  return null;
}

function pickNearbyOldFriend(s){
  const list = (s.npcs || []).filter(n => n.alive && (n.storyKey || (n.favor || 0) >= 20));
  if(!list.length) return null;
  list.sort((a,b) => (b.storyKey ? 1 : 0) - (a.storyKey ? 1 : 0) || (b.favor || 0) - (a.favor || 0));
  return list[0];
}

function triggerLifeOmen(stage, force){
  if(!state || !state.created) return null;
  const p = ensureP(state);
  if(!stage || p.life.omens[stage]) return p.life.omens[stage] || null;
  const friend = pickNearbyOldFriend(state);
  const sect = state.sect && state.sect !== 'wanderer' ? (state.sect === 'sword' ? '青冥剑宗' : state.sect === 'alchemy' ? '丹霞丹鼎阁' : '幽冥魔宫') : '旧日山门';
  const texts = {
    autumn: {
      title:'命火入秋 · 旧友先逝',
      text:`近来你总在夜半惊醒，听见窗外风里有纸钱翻动的轻响。传讯玉符黯淡了一枚——${friend ? '故人「' + friend.name + '」托人带来口信，说他的寿元也快走到尽头' : '当年与你同路的一位散修已经坐化'}。\n\n${sect}也传来钟声，老一辈的执事卸下了玉牌。你第一次真切地感到：有限的不只是自己的寿元，还有那些与你共同记得旧事的人。`
    },
    fading: {
      title:'命火将衰 · 心魔叩门',
      text:`丹田里的命火开始不稳，像一盏被风吹得东倒西歪的灯。你闭目调息时，心底忽然浮起一个陌生的声音：\n\n「夺舍一具年轻肉身，再向天借几十年，有什么不好？你修的难道不是长生？」\n\n心魔不催你，只把一条看似最省力的路摆在眼前。`
    },
    near: {
      title:'大限将至 · 宗门换代',
      text:`镜中鬓发已白了大半。${sect}的新任执事在山门前点卯，旧日的同门有的闭关、有的坐化，已经很少有人记得你初入山门时的模样。\n\n你还能听见自己的心跳，但每一下都像从很远的地方传来。是继续与天争一线，还是把余下的光阴留给真正重要的人？`
    },
    final: {
      title:'灯尽油枯 · 最后一缕命火',
      text:`命火缩成豆大的一点，在胸口明灭不定。旧友、宗门、爱恨与未走完的路，都在这点微光里一一浮现。\n\n你忽然明白：寿元从来不是一条倒计时的数字，而是你愿意拿它去换什么。`
    }
  };
  const def = texts[stage];
  if(!def) return null;
  const rec = {stage, title:def.title, text:def.text, at:nowMonth(state), seen:false};
  p.life.omens[stage] = rec;
  p.life.pendingOmen = stage;
  p.life.lastOmenMonth = nowMonth(state);
  try { D.pushBookEntry(state, {type:'life', title:def.title, choice:'命火异象', text:def.text, summary:'寿元临近大限，命火出现异象'}); } catch(_){}
  try { addLog(def.title); } catch(_){}
  if(force !== true){
    try { toast(def.title + ' · 点击命火查看'); } catch(_){}
  }
  return rec;
}

function afterTimeAdvance(){
  if(!state || !state.created) return;
  const p = ensureP(state);
  const stage = lifeOmenStage(state);
  if(stage) triggerLifeOmen(stage, true);
  try { npcAgingTick(); } catch(_){}
  evaluateV5Endings(state);
  unlockV5Achievements(state);
  syncCollections(state);
  applyUiPrefs();
  const st = window.__v4Fight;
  if(st && !st.over) enhanceFight(st);
  if(state.mortalDead) handleDeath('寿尽');
}

function lifeExtensionGain(s, base){
  const p = ensureP(s || state);
  const count = p.life.extensionCount || 0;
  const realm = (s || state).realm || 0;
  const scale = Math.pow(0.78, count) * (1 - Math.min(0.42, realm * 0.025));
  return Math.max(2, Math.round(base * scale));
}

function isKnownNpc(n){
  if(!n || !n.alive) return false;
  if(n.met === true || n.known === true) return true;
  if(n.storyKey && Array.isArray(n.memories) && n.memories.some(m => /相识|相逢|与君初识/.test(String(m && m.text || '')))) return true;
  return false;
}
function possessCandidates(s, npcId){
  s = s || state;
  if(!s) return [];
  return (s.npcs || []).filter(n => {
    if(!isKnownNpc(n)) return false;
    if(n.immortalBlessed) return false;
    if((s.partners || []).includes(n.id)) return false;
    if((s.disciples || []).includes(n.id)) return false;
    if(npcId && n.id !== npcId) return false;
    return true;
  });
}
function lifeMethodState(method, s){
  s = s || state;
  const bag = (s && s.bag) || {};
  const stones = Number(s && s.stones) || 0;
  const realm = Number(s && s.realm) || 0;
  const heart = Number(s && s.heartDemon) || 0;
  const standing = (s && s.standing) || {};
  const flags = (s && s.flags) || {};
  const unlockedFeature = id => { try { return !!(D && typeof D.isUnlocked === 'function' && D.isUnlocked(id)); } catch(_){ return false; } };
  if(method === 'elixir'){
    const hasPill = (bag.lifePill || 0) > 0;
    const hasMaterials = stones >= 220 && (bag.jade || 0) >= 2 && (bag.blood || 0) >= 2;
    const discovered = hasPill || unlockedFeature('exploreSecret');
    const unlocked = discovered;
    const available = hasPill || (discovered && hasMaterials);
    return {
      id:method, name:'仙药续命', unlocked, available,
      reason:!unlocked ? '需先在剧情中接触延寿丹方，或得到一枚延寿丹' : !available ? '延寿丹 0 枚；或 220 灵石 + 紫晶髓 2 + 赤血芝 2' : '',
      detail:`延寿丹 ${bag.lifePill || 0} 枚 · 紫晶髓 ${bag.jade || 0} · 赤血芝 ${bag.blood || 0}`,
      base:10
    };
  }
  if(method === 'wish'){
    const good = (s && s.karma && s.karma.good) || 0;
    const right = standing.righteous || 0;
    const unlocked = good >= 25 || right >= 25;
    return {
      id:method, name:'红尘愿力', unlocked, available:unlocked,
      reason:unlocked ? '' : '需善缘 25 或正道名望 25（当前善缘 ' + good + ' / 正道 ' + right + '）',
      detail:`善缘 ${good} · 正道名望 ${right}`, base:7
    };
  }
  if(method === 'forbidden'){
    const unlocked = !!flags.knowBurnLife || heart >= 20 || (standing.demonic || 0) >= 15 || unlockedFeature('forbidden');
    return {
      id:method, name:'禁术夺岁', unlocked, available:unlocked,
      reason:unlocked ? '' : '需在剧情中习得禁术，或心魔 20 / 魔道凶名 15',
      detail:`心魔 ${heart} · 魔道凶名 ${standing.demonic || 0}${flags.knowBurnLife ? ' · 已习禁术' : ''}`, base:16
    };
  }
  if(method === 'possess'){
    const candidates = possessCandidates(s);
    const unlocked = realm >= 1 && candidates.length > 0;
    return {
      id:method, name:'夺舍借命', unlocked, available:unlocked,
      reason:realm < 1 ? '需修为达到筑基（境界 1）' : candidates.length === 0 ? '需先结识一位可夺舍的修士（陌生人不可夺舍）' : '',
      detail:candidates.length ? `已识可夺舍者 ${candidates.length} 人` : '尚无已识对象', base:20, candidates
    };
  }
  return {id:method, name:'未知法门', unlocked:false, available:false, reason:'未知的延寿法门', detail:'', base:0};
}

function addLifeEcho(method, extra){
  const names = {elixir:'仙药续命', wish:'红尘愿力', forbidden:'禁术夺岁', possess:'夺舍借命'};
  const rec = {type:method === 'possess' || method === 'forbidden' ? 'relic' : 'debt', targetName:names[method] || '延寿抉择', item:names[method] || '', sceneTitle:'寿元抉择', choice:names[method] || method, createdAt:nowMonth(state), dueAt:nowMonth(state) + 24 + Math.floor(Math.random()*17), status:'pending', outcome:null, importance:2};
  if(extra) Object.assign(rec, extra);
  return addEchoRecord(rec);
}

function chooseLifeExtension(method, npcId){
  if(!alive()) return {ok:false, text:'当前无法延寿'};
  const p = ensureP(state);
  const v = S.ensureV34(state);
  const gate = lifeMethodState(method, state);
  if(!gate.unlocked) return {ok:false, text:gate.reason || '此法尚未解锁'};
  let base = 0, costText = '', text = '', gains = [], title = '延寿抉择';
  if(method === 'elixir'){
    base = 10; title = '仙药续命 · 草木回春';
    const usePill = (state.bag && (state.bag.lifePill || 0) > 0);
    if(usePill){
      state.bag.lifePill -= 1; costText = '延寿丹 ×1';
    }else{
      if(!gate.available) return {ok:false, text:gate.reason || '缺少延寿仙药或炼丹材料'};
      if((state.stones || 0) < 220 || (state.bag && (state.bag.jade || 0) < 2) || (state.bag && (state.bag.blood || 0) < 2)) return {ok:false, text:'需延寿丹 1 枚，或 220 灵石 + 紫晶髓 2 + 赤血芝 2'};
      state.stones -= 220; state.bag.jade -= 2; state.bag.blood -= 2; costText = '灵石 220 + 紫晶髓 2 + 赤血芝 2';
    }
    text = '你封炉七日，将仙药与自身精血一同炼化。药力像一场迟来的春雨，缓缓淌过干涸的经脉，鬓边白发竟又黑了一缕。';
  }else if(method === 'wish'){
    base = 7; title = '红尘愿力 · 万家灯火';
    const good = (state.karma && state.karma.good) || 0;
    const right = (state.standing && state.standing.righteous) || 0;
    if(good < 25 && right < 25) return {ok:false, text:'红尘愿力尚薄：需善缘 25 或正道名望 25'};
    if(right >= 25){ state.standing.righteous -= 15; costText = '正道名望 15'; } else { state.karma.good -= 20; costText = '善缘 20'; }
    state.heartDemon = Math.max(0, (state.heartDemon || 0) - 8);
    text = '你走过几座受灾的村镇，替人修桥、施药、守夜。那些并不认识你的凡人把最朴素的祝愿递到你手里——愿力无形，却让命火重新亮了一分。';
  }else if(method === 'forbidden'){
    base = 16; title = '禁术夺岁 · 逆血燃灯';
    state.heartDemon = Math.min(100, (state.heartDemon || 0) + 16);
    state.curseLifeMonths = (state.curseLifeMonths || 0) + 6;
    state.standing = state.standing || {};
    state.standing.demonic = (state.standing.demonic || 0) + 15;
    v.injuries = Math.min(12, (v.injuries || 0) + 1);
    costText = '心魔 +16 · 岁月诅咒 6 月 · 魔道凶名 +15 · 暗伤 +1';
    text = '你以禁术逆转血脉，将余生未至的岁月强行提到眼前燃烧。命火骤然暴涨，连皮肤下都透出妖异的赤光；可你也清楚，这笔账迟早要在某个雨夜连本带利地还回来。';
  }else if(method === 'possess'){
    base = 20; title = '夺舍借命 · 血债添灯';
    const candidates = possessCandidates(state, npcId);
    const target = npcId ? candidates.find(n => n.id === npcId) : candidates[0];
    if(!target) return {ok:false, text:'没有可夺舍的已识修士（陌生人、道侣、弟子与受赐福者不可夺舍）'};
    const oldName = target.name;
    try { V3.markNpcDead(target.id, '神魂被你强行夺舍，肉身换了一副主人', false); } catch(_) { target.alive = false; target.status = '身亡'; }
    (target.bonds || []).forEach(id => {
      const kin = (state.npcs || []).find(n => n.id === id && n.alive);
      if(kin){ kin.grudgesPlayer = true; kin.favor = Math.max(-100, (kin.favor || 0) - 45); if(!Array.isArray(kin.grudges)) kin.grudges = []; if(!kin.grudges.includes('player')) kin.grudges.push('player'); }
    });
    state.heartDemon = Math.min(100, (state.heartDemon || 0) + 24);
    state.standing = state.standing || {};
    state.standing.demonic = (state.standing.demonic || 0) + 25;
    state.standing.demonExposure = Math.min(100, (state.standing.demonExposure || 0) + 18);
    costText = `夺舍「${oldName}」· 心魔 +24 · 魔道凶名 +25`;
    text = `你趁「${oldName}」闭关时侵入其识海，以强横神魂抹去对方意识，将这具年轻肉身据为己有。镜中容颜重新变得年轻，可镜中那双眼睛，已经不再像从前的你。`;
    addEchoRecord({type:'grudge', targetName:oldName + '的亲友', sceneTitle:'夺舍借命', choice:'夺舍', createdAt:nowMonth(state), dueAt:nowMonth(state) + 18 + Math.floor(Math.random()*17), status:'pending', importance:3});
  }else{
    return {ok:false, text:'未知的延寿法门'};
  }
  const gain = lifeExtensionGain(state, base);
  state.lifespanBonusYears = (state.lifespanBonusYears || 0) + gain;
  p.life.extensionCount = (p.life.extensionCount || 0) + 1;
  p.life.methods[method] = (p.life.methods[method] || 0) + 1;
  gains.push(`寿元上限 +${gain} 年（${base} 年基数，随境界与次数递减）`, `代价：${costText}`);
  if(method === 'forbidden' || method === 'possess') addLifeEcho(method);
  try { D.passMonths(method === 'possess' ? 2 : 1, '延寿抉择·' + title); } catch(_) { state.ageMonths = (state.ageMonths || 192) + 12; }
  try { D.checkV4Lifespan(false); } catch(_){}
  try { D.pushBookEntry(state, {type:'life', title, choice:method === 'elixir' ? '仙药续命' : method === 'wish' ? '愿力续命' : method === 'forbidden' ? '禁术夺岁' : '夺舍借命', text, summary:`寿元上限 +${gain} 年，代价：${costText}`, gains:gains.slice()}); } catch(_){}
  p.life.pendingOmen = null;
  callSave();
  safeSound(method === 'forbidden' || method === 'possess' ? 'awaken' : 'break');
  return {ok:true, title, text:text + `\n\n命火回涨 ${gain} 年（本次按 ${base} 年基数、境界与延寿次数递减结算）。\n代价：${costText}。`, gains};
}

function healDaoWounds(){
  if(!alive()) return {ok:false, text:'当前无法疗伤'};
  const p = ensureP(state);
  const list = p.combat.wounds || [];
  if(!list.length) return {ok:false, text:'身上没有道伤'};
  const cost = 90 + list.length * 35;
  if((state.stones || 0) < cost) return {ok:false, text:`疗愈道伤需 ${cost} 灵石`};
  state.stones -= cost;
  const w = list.shift();
  state.curseLifeMonths = Math.max(0, (state.curseLifeMonths || 0) - (w.lifePenaltyMonths || 0));
  const v = S.ensureV34(state);
  if(v.curse && v.curse.stall) v.curse.stall = Math.max(0, v.curse.stall - 0.04);
  try { D.passMonths(1, '疗愈道伤'); } catch(_){}
  callSave();
  safeSound('success');
  return {ok:true, title:'道伤渐愈', text:`你以 ${cost} 灵石购来温养神魂的灵药，闭关一月将「${w.name}」留下的道伤一点点磨去。寿元上限与修炼滞涩都随之减轻。`};
}

function lifeEmberHtml(s){
  s = s || state;
  const ld = lifeData(s);
  const p = ensureP(s);
  const pct = ld.eternal ? 100 : Math.round(ld.ratio * 100);
  const ageRatio = ld.eternal ? 1 : clamp(ld.age / Math.max(1, ld.max), 0, 1);
  const rOuter = 35, rAge = 28, rCore = 20;
  const cOuter = 2 * Math.PI * rOuter, cAge = 2 * Math.PI * rAge, cCore = 2 * Math.PI * rCore;
  const dashOuter = cOuter * (ld.eternal ? 1 : ld.ratio);
  const dashAge = cAge * ageRatio;
  const coreRatio = ld.eternal ? 1 : clamp(1 - ageRatio * 0.72, 0.18, 1);
  const dashCore = cCore * coreRatio;
  const omen = p.life.pendingOmen ? `<button class="v5plus-omen-btn" type="button" data-v5plus="openLifespan">✦ 命火异象：${E((p.life.omens[p.life.pendingOmen] || {}).title || '查看')}</button>` : '';
  const remTxt = ld.eternal ? '寿与天齐' : `${ld.rem < 1 && ld.rem > 0 ? ld.rem.toFixed(1) : Math.round(ld.rem * 10) / 10} 年`;
  return `<div class="v5plus-ember ${ld.stage}">
    <div class="v5plus-ember-ring" role="img" aria-label="命火余寿 ${pct}%，年轮已行 ${Math.round(ageRatio * 100)}%">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="${rOuter}" class="bg"/>
        <circle cx="40" cy="40" r="${rOuter}" class="fg" stroke-dasharray="${dashOuter.toFixed(2)} ${cOuter.toFixed(2)}"/>
        <circle cx="40" cy="40" r="${rAge}" class="age-bg"/>
        <circle cx="40" cy="40" r="${rAge}" class="age-fg" stroke-dasharray="${dashAge.toFixed(2)} ${cAge.toFixed(2)}"/>
        <circle cx="40" cy="40" r="${rCore}" class="core-bg"/>
        <circle cx="40" cy="40" r="${rCore}" class="core-fg" stroke-dasharray="${dashCore.toFixed(2)} ${cCore.toFixed(2)}"/>
      </svg>
      <div class="v5plus-ember-center"><b>${pct}</b><small>余寿</small></div>
    </div>
    <div class="v5plus-ember-main"><div class="v5plus-ember-title"><span>命火 · 年轮</span><em>${E(ld.label)} · 余寿 ${E(remTxt)}</em></div>
      <div class="v5plus-year-rings v5plus-year-legend"><span><i class="life"></i>命火 ${pct}%</span><span><i class="age"></i>年轮 ${Math.round(ageRatio * 100)}%</span><span><i class="core"></i>${ld.eternal ? '超脱' : '道基'}</span></div>
      <div class="v5plus-ember-sub">${ld.eternal ? '寿元已超脱天道，年轮仍记录每一世足迹' : `已行 ${ld.age} 岁 / 天定 ${Math.round(ld.max)} 岁 · 延寿 ${p.life.extensionCount || 0} 次`}</div>${omen}</div>
  </div>`;
}

function addEchoRecord(rec){
  const p = ensureP(state);
  if(!rec) return null;
  rec.id = rec.id || ('e' + (++p.echoSeq) + '_' + nowMonth(state));
  rec.createdAt = rec.createdAt || nowMonth(state);
  rec.dueAt = rec.dueAt || (rec.createdAt + 20 + Math.floor(Math.random() * 21));
  rec.status = rec.status || 'pending';
  rec.importance = rec.importance || 1;
  p.echoes.unshift(rec);
  if(p.echoes.length > 48) p.echoes.length = 48;
  return rec;
}

function storyNpcByText(text, scene){
  const hay = String(text || '') + ' ' + String((scene && scene.title) || '');
  const presets = D.STORY_NPC_PRESETS || {};
  for(const [key, def] of Object.entries(presets)){
    if(hay.includes(def.name || '')) return {key, name:def.name};
  }
  for(const n of (state.npcs || [])){
    if(n && n.name && hay.includes(n.name)) return {key:n.storyKey || n.id, name:n.name, npcId:n.id};
  }
  const idMap = [
    ['fox', 'fox', '阿白'], ['lin', 'lin', '林晚照'], ['zhou', 'zhou', '周青囊'],
    ['blind', 'blind', '陈半瞎'], ['han', 'han', '韩铁山'], ['kid', 'kid', '小石头'], ['demon', 'demon', '夜红绡']
  ];
  for(const [needle,key,name] of idMap){
    if((scene && String(scene.id || '').includes(needle))) return {key, name};
  }
  return {key:'old_' + ((scene && scene.id) || 'event'), name:(scene && scene.title ? '与「' + scene.title + '」有关的故人' : '那位故人')};
}

function inferEcho(scene, choice, result){
  if(!scene || !choice) return null;
  if(String(scene.id || '').indexOf('v5_echo_') === 0) return null;
  if(choice._noEcho) return null;
  const label = String(choice.label || '') + ' ' + String(choice.sub || '');
  const body = String((result && result.text) || '');
  const hay = label + ' ' + body;
  let type = choice._echo && choice._echo.type;
  if(!type){
    if(/夺舍|禁术|禁忌|魔功|黑帖|仙药|帝兵|极道神兵|残卷|魔体|吞噬/.test(hay)) type = 'relic';
    else if(/偷袭|抢走|夺走|杀|斩|出卖|背叛|黑吃黑|偷走|骗|毁约/.test(label)) type = 'grudge';
    else if(/救|护住|帮|赠|放生|守|医|背|收留|送终|照看|施粥/.test(label)) type = 'debt';
    else if(/故人|重逢|旧友|故交|同门|故人之后/.test(hay)) type = 'reunion';
  }
  if(!type) return null;
  const target = storyNpcByText(hay, scene);
  const itemMatch = hay.match(/「([^」]{2,12})」/);
  const rec = {
    type,
    targetKey:target.key,
    targetName:target.name,
    npcId:target.npcId || null,
    item:(choice._echo && choice._echo.item) || (itemMatch ? itemMatch[1] : ''),
    sceneId:scene.id,
    sceneTitle:scene.title || '旧事',
    choice:String(choice.label || '').slice(0,80),
    importance:/夺舍|背叛|生死|帝兵|仙药|禁术/.test(hay) ? 3 : (scene.chapter || /至尊|九龙|仙路|黑暗/.test(scene.title || '') ? 2 : 1),
    outcome:null
  };
  return rec;
}

function pendingDueEcho(s){
  s = s || state;
  const p = ensureP(s);
  const wm = nowMonth(s);
  return (p.echoes || []).filter(e => (e.status === 'pending' || e.status === 'due') && e.dueAt <= wm)
    .sort((a,b) => (b.importance || 1) - (a.importance || 1) || a.dueAt - b.dueAt)[0] || null;
}

function echoTargetNpc(echo){
  if(!echo) return null;
  if(echo.npcId) return (state.npcs || []).find(n => n.id === echo.npcId) || null;
  return (state.npcs || []).find(n => n.alive && (n.storyKey === echo.targetKey || n.name === echo.targetName)) || null;
}

function buildEchoScene(echoOrId, fixedId){
  const p = ensureP(state);
  const echo = typeof echoOrId === 'string' ? p.echoes.find(e => e.id === echoOrId) : echoOrId;
  if(!echo) return null;
  const id = fixedId || ('v5_echo_' + echo.id);
  const npc = echoTargetNpc(echo);
  const name = (npc && npc.name) || echo.targetName || '故人';
  const types = {
    debt:{tag:'因果回响 · 报恩', title:'旧恩有回 · ' + name + '登门',
      text:`二十个月前的旧事，你几乎已经忘了。那天你曾向「${name}」伸出过一只手，如今对方循着消息找上门来。\n\n「当年那一线恩情，我记到了今天。」${name}把一只旧木匣放在案上，匣中灵光内敛，显然不是凡物。\n\n有些选择当时只像一粒尘，落进岁月里，隔了这么久，终于长成了回响。`},
    grudge:{tag:'因果回响 · 寻仇', title:'旧怨寻来 · ' + name + '拦路',
      text:`山道尽头站着「${name}」。对方身上的旧伤已经结痂，眼底那口气却一直没咽下去。\n\n「你当年那一步，让我记了整整二十个月。」${name}按住兵刃，四周风声骤紧。\n\n你知道这不是偶遇。那笔旧账，终究还是顺着因果找来了。`},
    relic:{tag:'因果回响 · 旧物反噬', title:'旧物反噬 · ' + (echo.item || '禁忌之物') + '苏醒',
      text:`夜深时，你贴身收着的那件旧物忽然发烫。${echo.item ? '「' + echo.item + '」' : '它'}表面浮出细密的裂纹，像有什么东西正在里面醒来。\n\n当年拿走它时只觉是机缘，如今才明白：凡是被你带在身上的东西，也在悄悄记住你。\n\n那股气息顺着经脉往上爬，逼你立刻做个了断。`},
    reunion:{tag:'因果回响 · 故人重逢', title:'故人重逢 · ' + name + '仍在人间',
      text:`你在旧地听见一个熟悉的声音。回头时，「${name}」正站在风里，比记忆中多了几分风霜，却仍认得你。\n\n「这么久不见，你倒是一点没变。」对方笑了笑，眼里藏着许多没说完的话。\n\n有些缘分不会被岁月磨断，只会在某个拐角等你回头。`},
    memory:{tag:'因果回响 · 旧事重现', title:'旧事重现 · ' + (echo.sceneTitle || '那一年'),
      text:`你偶然又走到当年那个地方。树影、风声与石阶都没有变，只有你自己已经不是当初的那个人。\n\n「${echo.choice || '那一念'}」——你在心里默念了一遍，忽然明白那并不是已经过去的旧事，而是把你带到今天的一块路标。`}
  };
  const tpl = types[echo.type] || types.memory;
  const raw = [];
  if(echo.type === 'debt'){
    raw.push({label:`收下这份谢礼，让善缘落到实处`, sub:'报恩 · 灵石与灵材', run(){ return resolveEcho(echo.id, 'accept'); }});
    raw.push({label:`摆摆手：「当年只是顺手，不必挂怀」`, sub:'不图回报 · 道心与善缘更盛', run(){ return resolveEcho(echo.id, 'decline'); }});
    raw.push({label:`请对方把这份人情留给下一个需要的人`, sub:'把回响传下去 · 解锁线索', run(){ return resolveEcho(echo.id, 'passOn'); }});
  }else if(echo.type === 'grudge'){
    raw.push({label:`迎战！把当年的旧账一次算清`, sub:'凶险 · 胜负皆由实力与气运', run(){ return resolveEcho(echo.id, 'fight'); }});
    if(npc && (npc.favor || 0) > -20) raw.push({label:`先放下兵刃，听对方把话说完`, sub:'化解旧怨 · 花费灵石与心力', run(){ return resolveEcho(echo.id, 'talk'); }});
    raw.push({label:`暂避锋芒，改日再登门赔罪`, sub:'破财免灾 · 旧怨暂压心底', run(){ return resolveEcho(echo.id, 'flee'); }});
  }else if(echo.type === 'relic'){
    raw.push({label:`以自身道基封住旧物，不让它继续反噬`, sub:'稳妥 · 花费灵石，清除隐患', run(){ return resolveEcho(echo.id, 'seal'); }});
    raw.push({label:`冒险炼化它！把反噬一起吞进腹中`, sub:'高风险高回报 · 力量与道伤同来', run(){ return resolveEcho(echo.id, 'refine'); }});
    raw.push({label:`将旧物远远丢掉，从此不再沾手`, sub:'断舍离 · 心魔消散', run(){ return resolveEcho(echo.id, 'discard'); }});
  }else if(echo.type === 'reunion'){
    raw.push({label:`与${name}坐下叙旧，把这些年的风雨都讲一遍`, sub:'故人重逢 · 好感与悟性', run(){ return resolveEcho(echo.id, 'catchup'); }});
    raw.push({label:`邀${name}同行一段路，看看彼此的道有没有交集`, sub:'结伴 · 情谊与见闻', run(){ return resolveEcho(echo.id, 'walk'); }});
    raw.push({label:`只问一句：「这些年，你过得可好？」`, sub:'留一份牵挂 · 心魔稍减', run(){ return resolveEcho(echo.id, 'ask'); }});
  }else{
    raw.push({label:`把这段旧事记在心里，继续向前`, sub:'道心 · 悟性 +1', run(){ return resolveEcho(echo.id, 'keep'); }});
    raw.push({label:`放下它，不再让过去拖住脚步`, sub:'心魔 -6', run(){ return resolveEcho(echo.id, 'release'); }});
  }
  return {id, title:tpl.title, tag:tpl.tag, artKey:'echo', text:tpl.text, choices:raw, repeatable:true,
    _replay:{kind:'v5Echo', echoId:echo.id, id}};
}

function resolveEcho(echoId, action){
  const p = ensureP(state);
  const echo = p.echoes.find(e => e.id === echoId);
  if(!echo) return {text:'这段回响已经散在风里。', gains:[]};
  if(echo.status === 'resolved') return {text:'旧事已了，余音却还在心里轻轻回响。', gains:[]};
  const npc = echoTargetNpc(echo);
  const name = (npc && npc.name) || echo.targetName || '故人';
  let text = '', gains = [], reward = {}, bag = {}, lifeYearsNow = 0, heart = 0, good = 0;
  const addNpcFavor = delta => { if(npc){ npc.favor = clamp((npc.favor || 0) + delta, -100, 100); npc.memories = npc.memories || []; npc.memories.unshift({month:nowMonth(state), text:`因果回响：${echo.choice}（${action}）`}); } };
  const addNpcMemory = (n, t) => { if(n){ n.memories = n.memories || []; n.memories.unshift({month:nowMonth(state), text:t}); } };
  if(echo.type === 'debt'){
    if(action === 'accept'){
      reward.stones = 160 + (echo.importance || 1) * 40; bag.jade = 2; addNpcFavor(15);
      text = `${name}把木匣推到你面前，郑重一揖：「这是当年就该给你的谢礼。若没有你，我走不到今天。」\n\n你收下谢礼，忽然觉得当年那一步没有白走。`;
      gains.push('报恩落地：灵石与紫晶髓', '故人好感 +15');
    }else if(action === 'decline'){
      good = 12; addNpcFavor(25); state.v34 = S.ensureV34(state); state.v34.insight = Math.min(60, (state.v34.insight || 0) + 2);
      text = `你笑着把木匣推回去：「当年只是顺手，不必记这么久。」${name}怔了怔，随即也笑了。\n\n这份不图回报的坦荡，反而让你们之间的缘分更深了一层。`;
      gains.push('善缘 +12', '故人好感 +25', '悟性 +2');
    }else{
      addNpcFavor(18); reward.stones = 60; state.v34 = S.ensureV34(state); state.v34.insight = Math.min(60, (state.v34.insight || 0) + 1);
      const locked = D.FEATURE_DEFS.filter(f => !D.isUnlocked(f.id, state));
      if(locked.length) D.unlockFeature(locked[0].id, '把故人的谢意转赠给另一段因缘');
      text = `你请${name}把这份人情留给更需要的人。对方认真记下，临走时塞给你一小袋盘缠，又替你指了一条旧路。\n\n恩情没有消失，只是换了一个人接住。`;
      gains.push('善缘流转 · 解锁一条新线索', '灵石 +60');
    }
    echo.outcome = '旧恩得报';
  }else if(echo.type === 'grudge'){
    if(action === 'fight'){
      const win = Math.random() < clamp(0.45 + ((state.realm || 0) * 0.04) + ((stats().atk || 1) / 400), 0.35, 0.9);
      if(win){
        reward.stones = 180; bag.core = 2; addNpcFavor(-25);
        text = `兵刃相接的刹那，你把二十个月前的旧账一并斩断。${name}踉跄退开，抹去嘴角血迹，终于低声道：「这一回，算我输了。」\n\n恩怨未必化解，但从此再无人能拿旧事逼你低头。`;
        gains.push('旧怨暂清', '灵石 +180', '妖丹 ×2');
      }else{
        const hurt = Math.round(stats().maxHp * 0.3); state.hp = Math.max(1, state.hp - hurt); state.stones = Math.max(0, (state.stones || 0) - 80); addNpcFavor(-10);
        text = `旧怨让对方出手格外狠辣。你硬接三招，胸口像被铁锤砸中，只得借地形脱身，丢下一袋灵石才勉强走脱。\n\n有些账，光靠一时血勇算不清。`;
        gains.push(`重伤气血 -${hurt}`, '灵石 -80');
      }
    }else if(action === 'talk'){
      const cost = 90;
      if((state.stones || 0) < cost){
        echo.outcome = '旧怨未解'; echo.status = 'resolved'; echo.resolvedAt = nowMonth(state);
        evaluateV5Endings(state); unlockV5Achievements(state); syncCollections(state); callSave();
        return {text:'你摸遍全身，发现连一份像样的赔礼都凑不出。对方冷笑一声转身离去，这笔旧账只能留待来日。', gains:[]};
      }
      state.stones -= cost; addNpcFavor(22); heart = -6; good = 6;
      text = `你没有拔剑，只把当年为何那样做、后来又怎样后悔，一五一十说给${name}听。山风从两人之间穿过去，很久之后，对方终于松开了按在刀柄上的手。\n\n「今日先收你这份赔礼。剩下的，看你以后怎么做。」`;
      gains.push('灵石 -90', '故人好感 +22', '心魔 -6');
    }else{
      state.stones = Math.max(0, (state.stones || 0) - 45); heart = 2;
      text = `你没有回头，沿着另一条小路绕了三十里。${name}的骂声被风吹散在身后，你心里却明白：躲开的只是这一次，不是那笔账。`;
      gains.push('灵石 -45', '心魔 +2');
    }
    echo.outcome = action === 'fight' ? '刀剑了怨' : action === 'talk' ? '赔礼化怨' : '暂避锋芒';
  }else if(echo.type === 'relic'){
    if(action === 'seal'){
      if((state.stones || 0) < 110){
        echo.outcome = '无力封印'; echo.status = 'resolved'; echo.resolvedAt = nowMonth(state);
        evaluateV5Endings(state); unlockV5Achievements(state); syncCollections(state); callSave();
        return {text:'你翻遍行囊也凑不齐封禁所需的灵石。旧物在掌心又烫了一下，像是在嘲笑你的窘迫。', gains:[]};
      }
      state.stones -= 110; state.curseLifeMonths = Math.max(0, (state.curseLifeMonths || 0) - 6); good = 8;
      text = `你以一百一十枚灵石布下封禁，将旧物上的裂纹一道道抚平。那股阴冷的气息终于沉了下去，你后背早已被冷汗浸透。\n\n有些机缘，收下时容易，善后却要花更多力气。`;
      gains.push('灵石 -110', '清除 6 月岁月诅咒', '善缘 +8');
    }else if(action === 'refine'){
      state.permaAtk = (state.permaAtk || 0) + 14; heart = 12; state.curseLifeMonths = (state.curseLifeMonths || 0) + 4;
      const p2 = ensureP(state); p2.combat.wounds.push({name:(echo.item || '旧物') + '反噬', desc:'炼化禁忌物留下的道伤', lifePenaltyMonths:4, at:nowMonth(state)});
      text = `你咬破舌尖，以本命真元包裹住旧物，硬生生把那团反噬之力压进丹田。剧痛从骨髓里炸开，等一切平息时，你的气血与攻伐之力都暴涨了一截。\n\n只是从此以后，每逢阴雨，胸口那道裂痕都会提醒你：借来的力量，都标好了价钱。`;
      gains.push('永久攻击 +14', '心魔 +12', '新增道伤：旧物反噬');
    }else{
      state.heartDemon = Math.max(0, (state.heartDemon || 0) - 8); good = 4;
      text = `你拎着旧物走到荒郊，挖了一个三尺深的坑，把它连同那段贪念一起埋了进去。填上最后一铲土时，胸口的沉闷忽然散了大半。\n\n不是每一件送到手边的机缘，都必须握紧。`;
      gains.push('心魔 -8', '善缘 +4');
    }
    echo.outcome = action === 'seal' ? '封禁旧物' : action === 'refine' ? '炼化反噬' : '断舍离';
  }else if(echo.type === 'reunion'){
    if(action === 'catchup'){
      addNpcFavor(15); state.v34 = S.ensureV34(state); state.v34.insight = Math.min(60, (state.v34.insight || 0) + 2);
      text = `你们从当年那场雨聊到各自走过的山河。说到好笑处，${name}笑得眼角都起了纹；说到那些没能回来的人，两个人又一起沉默了很久。\n\n分别时，${name}把一枚旧符塞进你手里：「下次再见面，可别再隔这么久。」`;
      gains.push('故人好感 +15', '悟性 +2');
    }else if(action === 'walk'){
      addNpcFavor(12); reward.stones = 70; state.v34 = S.ensureV34(state); state.v34.insight = Math.min(60, (state.v34.insight || 0) + 1);
      text = `你与${name}并肩走了一程。路上遇见的山匪、茶摊与旧碑，都成了两个人共同的新记忆。原来重逢不只是把过去翻出来，更是把未来重新接上。`;
      gains.push('故人好感 +12', '灵石 +70', '悟性 +1');
    }else{
      addNpcFavor(8); heart = -8;
      text = `你只问了一句：「这些年，你过得可好？」${name}愣了一下，笑着点头，又轻轻摇头。\n\n有些话不必说完。知道彼此还好好活在世上，已经足够让心里的那块石头落下去。`;
      gains.push('故人好感 +8', '心魔 -8');
    }
    echo.outcome = '故人重逢';
  }else{
    if(action === 'keep'){
      state.v34 = S.ensureV34(state); state.v34.insight = Math.min(60, (state.v34.insight || 0) + 1); good = 3;
      text = '你把这段旧事折好，放进心里最稳妥的角落。它不再刺人，只在你偶尔回头时，提醒你曾怎样走到今天。';
      gains.push('悟性 +1', '善缘 +3');
    }else{
      heart = -6;
      text = '你深吸一口气，把那些反复咀嚼的念头放下。风从指缝里穿过去，带走了最后一点不甘。';
      gains.push('心魔 -6');
    }
    echo.outcome = action === 'keep' ? '旧事入心' : '放下旧事';
  }
  echo.status = 'resolved';
  echo.resolvedAt = nowMonth(state);
  if(!echo.outcome) echo.outcome = action;
  const res = {text, gains, reward:{heartDemon:heart, good}};
  if(Object.keys(bag).length) res.bag = bag;
  if(reward.stones) res.stones = reward.stones;
  if(lifeYearsNow) res.lifeYearsNow = lifeYearsNow;
  const p2 = ensureP(state);
  p2.meta.scenes['echo_' + echo.type] = '因果回响·' + echo.type;
  evaluateV5Endings(state);
  unlockV5Achievements(state);
  syncCollections(state);
  callSave();
  safeSound('echo');
  return res;
}

function pickDueRoot(s){
  s = s || state;
  if(!s || !s.created || !s.mortalV4) return null;
  const echo = pendingDueEcho(s);
  if(!echo) return null;
  const p = ensureP(s);
  echo.status = 'due';
  const sc = buildEchoScene(echo, 'v5_echo_' + echo.id);
  if(!sc) return null;
  D.materializeGeneralScene(sc);
  return sc.id;
}

/* ==================== 六、NPC 记忆、关系网与生老病死 ==================== */

const NPC_STAGES = [
  {id:'enemy', min:-100, max:-40, label:'仇敌', cls:'red'},
  {id:'wary', min:-40, max:0, label:'嫌隙', cls:'red'},
  {id:'known', min:0, max:20, label:'相识', cls:''},
  {id:'friend', min:20, max:45, label:'友善', cls:'green'},
  {id:'close', min:45, max:70, label:'知己', cls:'green'},
  {id:'sworn', min:70, max:101, label:'生死之交', cls:'gold'}
];

function npcRelationStage(n){
  if(!n) return {id:'none', label:'陌路', cls:''};
  if(!n.alive) return {id:'gone', label:n.status === '坐化' ? '已坐化' : '已故', cls:''};
  const f = Number(n.favor) || 0;
  if(n.grudgesPlayer) return {id:'enemy', label:'仇敌', cls:'red'};
  for(const s of NPC_STAGES){
    if(f >= s.min && f < s.max) return s;
  }
  return NPC_STAGES[0];
}

function npcRoleLabel(n){
  if(!n) return '';
  if((state.partners || []).includes(n.id)) return '道侣';
  if((state.disciples || []).includes(n.id)) return '弟子';
  if(n.storyKey) return '命途故人';
  return '';
}

function npcMemoryAdd(n, text, deltaFavor){
  if(!n) return n;
  n.memories = Array.isArray(n.memories) ? n.memories : [];
  n.memories.unshift({month:nowMonth(state), text:String(text || '').slice(0, 90)});
  if(n.memories.length > 24) n.memories.length = 24;
  if(deltaFavor){
    n.favor = clamp((n.favor || 0) + deltaFavor, -100, 100);
  }
  return n;
}

function npcRemainYearsV5(n){
  if(!n) return 0;
  if(n.immortalBlessed) return Infinity;
  return Math.max(0, Math.round(((n.lifespan || 120) - (n.ageMonths || 0) / 12) * 10) / 10);
}

function npcImportant(n){
  if(!n) return false;
  return !!(n.storyKey || (state.partners || []).includes(n.id) || (state.disciples || []).includes(n.id) || (n.favor || 0) >= 35);
}

function npcAgingTick(){
  if(!state || !state.created) return;
  const p = ensureP(state);
  const wm = nowMonth(state);
  const prev = p.npc.lastAgeMonth || wm;
  if(prev === wm) return;
  const elapsed = Math.max(0, wm - prev);
  p.npc.lastAgeMonth = wm;
  const noEco = typeof V3.ecologyTick !== 'function';
  for(const n of (state.npcs || [])){
    if(!n) continue;
    if(noEco && n.alive && elapsed > 0){
      n.ageMonths = (n.ageMonths || 0) + elapsed;
      if(n.ageMonths / 12 >= (n.lifespan || 120)){
        try { V3.markNpcDead(n.id, '寿元耗尽，安然坐化', true); } catch(_){ n.alive = false; n.status = '坐化'; }
      }
    }
    if(!n.alive){
      const known = p.npc.deaths.some(d => d.id === n.id);
      if(!known){
        const important = npcImportant(n);
        const rec = {
          id:n.id, name:n.name, month:n.deathMonth || wm,
          reason:n.status === '坐化' ? '寿尽坐化' : '魂归天地',
          important:!!important
        };
        p.npc.deaths.unshift(rec);
        if(important && (n.deathMonth === undefined || (wm - (n.deathMonth || wm)) <= 36)){
          try {
            D.pushBookEntry(state, {type:'npc', title:'故人凋零 · ' + n.name, choice:rec.reason,
              text:`你听闻${n.name}${rec.reason}的消息，沉默了很久。那些一起走过的路、说过的话，从此只剩你一个人记得。\n\n你忽然明白，寿元有限的不只是自己，还有那些与你共同记得旧事的人。`,
              summary:'一位故人离开了人间'});
          } catch(_){}
        }
      }
    }
    if(n.alive && n.grudgesPlayer && !p.npc.betrayals.some(b => b.id === n.id)){
      p.npc.betrayals.unshift({id:n.id, name:n.name, month:wm});
    }
  }
  p.npc.deaths = p.npc.deaths.slice(0, 40);
  p.npc.betrayals = p.npc.betrayals.slice(0, 24);
}

function extendNpcLife(npcId, method){
  if(!alive()) return {ok:false, text:'当前无法为故人延寿'};
  const n = (state.npcs || []).find(x => x.id === npcId);
  if(!n || !n.alive) return {ok:false, text:'故人已不在人世'};
  method = method || 'elixir';
  const p = ensureP(state);
  const times = (p.npc.extended[npcId] || 0);
  let base = 10, costText = '', text = '', title = '为故人延寿';
  if(method === 'elixir'){
    base = 10; title = '仙药续命 · 故人回春';
    if((state.bag && (state.bag.lifePill || 0)) > 0){
      state.bag.lifePill -= 1; costText = '延寿丹 ×1';
    }else{
      if((state.stones || 0) < 160 || (state.bag && (state.bag.jade || 0)) < 2) return {ok:false, text:'需延寿丹 1 枚，或 160 灵石 + 紫晶髓 2'};
      state.stones -= 160; state.bag.jade -= 2; costText = '灵石 160 + 紫晶髓 2';
    }
    text = `你将为数不多的仙药分出一半，亲手送到${n.name}手中。药力化开时，对方鬓角的白发竟缓缓转黑，浑浊的眼底重新亮起了光。`;
  }else if(method === 'share'){
    base = 6; title = '分寿与君 · 同看春秋';
    if(D.effectiveRemainYears(state) <= 6) return {ok:false, text:'自身余寿不足，强行分寿恐先一步坐化'};
    state.ageMonths = (state.ageMonths || 192) + 24;
    state.karma = state.karma || {good:0, insight:0};
    state.karma.good = (state.karma.good || 0) + 6;
    state.heartDemon = Math.max(0, (state.heartDemon || 0) - 4);
    costText = '自身寿元 -2 年 · 善缘 +6';
    text = `你握住${n.name}枯瘦的手，将自己两年阳寿化作一缕温润生机渡了过去。对方想抽回手，却被你按住了。\n\n「我活得够久了，分你两年，算什么。」`;
  }else if(method === 'wish'){
    base = 8; title = '红尘愿力 · 灯火续明';
    const good = (state.karma && state.karma.good) || 0;
    const right = (state.standing && state.standing.righteous) || 0;
    if(good < 20 && right < 20) return {ok:false, text:'红尘愿力不足：需善缘 20 或正道名望 20'};
    if(right >= 20){ state.standing.righteous -= 12; costText = '正道名望 12'; }
    else { state.karma.good -= 16; costText = '善缘 16'; }
    text = `你带着${n.name}走过几座村镇，替人施药修桥。那些受过恩惠的凡人把最朴素的祝愿聚成点点灯火，落在${n.name}肩头，竟为其添了几年阳寿。`;
  }else{
    return {ok:false, text:'未知的延寿法门'};
  }
  const gain = Math.max(3, Math.round(base * Math.pow(0.82, times) * (1 - Math.min(0.35, (state.realm || 0) * 0.015))));
  n.lifespan = (n.lifespan || 120) + gain;
  n.favor = clamp((n.favor || 0) + 12, -100, 100);
  p.npc.extended[npcId] = times + 1;
  npcMemoryAdd(n, `你为TA延寿 ${gain} 年（${title}）`, 0);
  try { D.pushBookEntry(state, {type:'npc', title, choice:`为${n.name}延寿 ${gain} 年`, text, summary:`故人寿元 +${gain} 年，代价：${costText}`}); } catch(_){}
  saveState(); safeSound('break');
  return {ok:true, title, text:text + `\n\n${n.name}寿元上限 +${gain} 年。\n代价：${costText}。`, gains:[`${n.name}寿元 +${gain} 年`, `代价：${costText}`]};
}

function farewellNpc(npcId){
  if(!alive()) return {ok:false, text:'当前无法送终'};
  const n = (state.npcs || []).find(x => x.id === npcId);
  if(!n || !n.alive) return {ok:false, text:'故人已不在人世'};
  const rem = npcRemainYearsV5(n);
  if(rem > 5 && !n.status) return {ok:false, text:'故人寿元尚长，无需送终'};
  const p = ensureP(state);
  const name = n.name;
  try { V3.markNpcDead(n.id, '在你的陪伴下安然走完最后一程', true); }
  catch(_){ n.alive = false; n.status = '坐化'; n.deathMonth = nowMonth(state); }
  p.npc.farewells[n.id] = nowMonth(state);
  state.karma = state.karma || {good:0, insight:0};
  state.karma.good = (state.karma.good || 0) + 15;
  state.heartDemon = Math.max(0, (state.heartDemon || 0) - 10);
  state.v34 = S.ensureV34(state); state.v34.insight = Math.min(60, (state.v34.insight || 0) + 2);
  const relic = npcRelicFor(n);
  p.npc.relics = p.npc.relics || {};
  if(relic && !p.npc.relics[n.id]) p.npc.relics[n.id] = relic;
  npcMemoryAdd(n, '你陪TA走完了最后一程', 0);
  const text = `你守在${name}榻前，听对方断断续续讲完最后一段旧事。窗外的雨声渐渐小了，${name}的手在你掌心慢慢变凉，嘴角却带着一点笑。\n\n你替${name}合上眼，把这一世的恩怨与牵挂一并收进心里。有些告别无法挽留，但至少，不是一个人孤零零地走。`;
  try { D.pushBookEntry(state, {type:'npc', title:'送终 · ' + name, choice:'陪故人走完最后一程', text, summary:'故人安然坐化，善缘 +15，心魔 -10'}); } catch(_){}
  saveState(); safeSound('death');
  return {ok:true, title:'送终 · ' + name, text, gains:['善缘 +15', '心魔 -10', '悟性 +2'] + (relic ? ['留下遗物：' + relic.name] : [])};
}

function npcRelicFor(n){
  if(!n) return null;
  if(n.storyKey === 'zhou') return {id:'relic_zhou', name:'青囊丹炉', desc:'周青囊用了一辈子的旧丹炉，炉底还留着一层药香。', stones:120, bag:{jade:2}, ins:2};
  if(n.storyKey === 'lin') return {id:'relic_lin', name:'晚照剑穗', desc:'林晚照剑穗上的小琉璃灯，灯芯里还藏着一缕剑意。', stones:100, bag:{jade:2}, atk:8};
  if(n.storyKey === 'blind') return {id:'relic_blind', name:'半瞎龟壳', desc:'陈半瞎算命用的旧龟壳，裂纹里隐约可见星轨。', stones:80, bag:{jade:3}, ins:3};
  if(n.storyKey === 'han') return {id:'relic_han', name:'镇远镖旗', desc:'韩铁山的旧镖旗，旗角绣着一个“义”字。', stones:150, bag:{ore:4}, hp:30};
  if(n.storyKey === 'fox') return {id:'relic_fox', name:'白狐灵珠', desc:'阿白吐出的灵珠，温润如玉，握在手里能听见山风。', stones:60, bag:{herb:4}, life:4};
  if(n.storyKey === 'kid') return {id:'relic_kid', name:'小石头木剑', desc:'小石头练剑用的木剑，剑身上歪歪扭扭刻着“师父”。', stones:70, ins:2, good:5};
  if(n.storyKey === 'demon') return {id:'relic_demon', name:'红绡血玉', desc:'夜红绡贴身带着的血玉，玉里封着一缕魔宫真火。', stones:130, bag:{blood:4}, atk:6, heart:2};
  if((n.favor || 0) >= 35 || (state.partners || []).includes(n.id) || (state.disciples || []).includes(n.id)){
    return {id:'relic_' + n.id, name:n.name + '的遗物', desc:`${n.name}留下的旧物，上面还残留着主人的气息。`, stones:80 + Math.max(0, Math.round(n.favor || 0)), bag:{jade:1}, ins:1};
  }
  return null;
}

function inheritNpcRelic(npcId){
  if(!alive()) return {ok:false, text:'当前无法继承遗物'};
  const n = (state.npcs || []).find(x => x.id === npcId);
  if(!n) return {ok:false, text:'没有找到这位故人'};
  if(n.alive) return {ok:false, text:'故人尚在人世，谈何继承'};
  const p = ensureP(state);
  p.npc.inherited = p.npc.inherited || {};
  if(p.npc.inherited[npcId]) return {ok:false, text:'这份遗物已经取过了'};
  p.npc.relics = p.npc.relics || {};
  const relic = p.npc.relics[npcId] || npcRelicFor(n);
  if(!relic) return {ok:false, text:'故人没有留下值得继承的遗物'};
  p.npc.inherited[npcId] = nowMonth(state);
  const gains = [];
  if(relic.stones){ earnStones(relic.stones); gains.push('灵石 +' + relic.stones); }
  if(relic.bag){ for(const [k,v] of Object.entries(relic.bag)){ bagAdd(k, v); const nm = (typeof MATS !== 'undefined' && MATS[k]?.name) || (typeof PILLS !== 'undefined' && PILLS[k]?.name) || k; gains.push(nm + ' ×' + v); } }
  if(relic.atk){ state.permaAtk = (state.permaAtk || 0) + relic.atk; gains.push('永久攻击 +' + relic.atk); }
  if(relic.hp){ state.permaHp = (state.permaHp || 0) + relic.hp; gains.push('气血上限 +' + relic.hp); }
  if(relic.ins){ state.v34 = S.ensureV34(state); state.v34.insight = Math.min(60, (state.v34.insight || 0) + relic.ins); gains.push('悟性 +' + relic.ins); }
  if(relic.life){ state.lifespanBonusYears = (state.lifespanBonusYears || 0) + relic.life; gains.push('寿元上限 +' + relic.life + ' 年'); }
  if(relic.good){ state.karma = state.karma || {good:0, insight:0}; state.karma.good = (state.karma.good || 0) + relic.good; gains.push('善缘 +' + relic.good); }
  if(relic.heart){ state.heartDemon = Math.min(100, (state.heartDemon || 0) + relic.heart); gains.push('心魔 +' + relic.heart); }
  const text = `你打开${n.name}留下的旧物，里面静静躺着「${relic.name}」。${relic.desc}\n\n你把它收进行囊，也把故人的那一份念想一起带上了路。`;
  try { D.pushBookEntry(state, {type:'npc', title:'继承遗物 · ' + relic.name, choice:`收下${n.name}的遗物`, text, summary:relic.desc, gains:gains.slice(0,5)}); } catch(_){}
  saveState(); safeSound('echo');
  return {ok:true, title:'继承遗物 · ' + relic.name, text, gains};
}

function reunionNpc(npcId){
  if(!alive()) return {ok:false, text:'当前无法与故人重逢'};
  const n = (state.npcs || []).find(x => x.id === npcId);
  if(!n || !n.alive) return {ok:false, text:'故人已不在人世，只能凭栏追忆'};
  npcMemoryAdd(n, '与你重逢叙旧，聊起这些年的风雨', 8);
  state.v34 = S.ensureV34(state);
  state.v34.insight = Math.min(60, (state.v34.insight || 0) + 1);
  state.heartDemon = Math.max(0, (state.heartDemon || 0) - 3);
  const text = `你在旧地又见到${n.name}。对方比记忆中多了几分风霜，却仍一眼认出了你。\n\n你们找了个茶摊坐下，从当年那场雨聊到各自走过的山河。临别时${n.name}拍了拍你的肩：「下次再见面，可别再隔这么久。」`;
  try { D.pushBookEntry(state, {type:'npc', title:'故人重逢 · ' + n.name, choice:'与故人叙旧', text, summary:'故人重逢，好感 +8，悟性 +1'}); } catch(_){}
  saveState(); safeSound('echo');
  return {ok:true, title:'故人重逢 · ' + n.name, text, gains:['好感 +8', '悟性 +1', '心魔 -3']};
}

function npcNetworkHtml(){
  if(!state || !state.created) return '';
  const p = ensureP(state);
  const list = (state.npcs || []).filter(n => npcImportant(n) || (n.favor || 0) >= 25 || (n.memories || []).length > 2)
    .slice().sort((a,b) => (b.alive ? 1 : 0) - (a.alive ? 1 : 0) || (b.favor || 0) - (a.favor || 0)).slice(0, 14);
  const aliveCount = list.filter(n => n.alive).length;
  const enemyCount = list.filter(n => n.alive && (n.grudgesPlayer || (n.favor || 0) < 0)).length;
  const cards = list.map(n => {
    const stage = npcRelationStage(n);
    const role = npcRoleLabel(n);
    const rem = npcRemainYearsV5(n);
    const mem = (n.memories || [])[0];
    const dying = n.alive && rem !== Infinity && rem <= 5;
    const relic = p.npc.relics && p.npc.relics[n.id];
    const inherited = p.npc.inherited && p.npc.inherited[n.id];
    const actions = [];
    if(n.alive){
      if(dying){
        actions.push(`<button class="v5plus-btn primary" data-v5plus="npcExtend" data-id="${E(n.id)}" data-method="elixir">仙药延寿</button>`);
        actions.push(`<button class="v5plus-btn" data-v5plus="npcFarewell" data-id="${E(n.id)}">陪伴送终</button>`);
      }else{
        actions.push(`<button class="v5plus-btn" data-v5plus="npcReunion" data-id="${E(n.id)}">重逢叙旧</button>`);
        actions.push(`<button class="v5plus-btn" data-v5plus="npcExtend" data-id="${E(n.id)}" data-method="wish">愿力续命</button>`);
      }
    }else if(relic && !inherited){
      actions.push(`<button class="v5plus-btn primary" data-v5plus="npcRelic" data-id="${E(n.id)}">继承遗物 · ${E(relic.name)}</button>`);
    }
    return `<div class="v5plus-npc-card">
      <div class="v5plus-npc-top"><div><b>${E(n.name)}</b>${role ? `<span class="v5plus-tag">${E(role)}</span>` : ''}<span class="v5plus-tag ${stage.cls}">${E(stage.label)}</span></div><span class="v5plus-muted">${n.alive ? `余寿 ${rem === Infinity ? '长生' : Math.round(rem * 10) / 10 + ' 年'}` : '已故'}</span></div>
      <div class="v5plus-npc-bar"><i style="width:${clamp((n.favor || 0) + 100, 0, 200) / 2}%"></i></div>
      <div class="v5plus-npc-meta">好感 ${Math.round(n.favor || 0)} · 契合 ${Math.round(n.compat || 0)}${mem ? ` · ${E(mem.text)}` : ''}</div>
      ${dying ? `<div class="v5plus-warn">⚠ 寿元将尽，尚可延寿或送终</div>` : ''}
      ${actions.length ? `<div class="v5plus-actions">${actions.join('')}</div>` : ''}
    </div>`;
  }).join('');
  return `<div class="v5plus-card" id="v5plusNpcPanel">
    <div class="v5plus-card-head"><b>故人关系网 · 记忆与生死</b><span class="v5plus-muted">${aliveCount} 位在世 · ${enemyCount} 段旧怨</span></div>
    ${cards || '<div class="v5plus-muted">尚未与谁结下深缘。去命途与人间多走走吧。</div>'}
  </div>`;
}

/* ==================== 七、上下文事件池：五域 75 篇短章 ==================== */

const ATLAS_REGION_NAMES = {dahuang:'八域大荒', sanqian:'三千道州', beidou:'北斗星域', forbidden:'生命禁区', xianyu:'仙域古路'};
const ATLAS_EVENTS = [];

function A(region, id, title, text, safe, bold, meta){
  safe.key = 'safe'; bold.key = 'bold';
  ATLAS_EVENTS.push(Object.assign({region, id, title, text, safe, bold}, meta || {}));
}

/* ---- 八域大荒 15 篇 ---- */
A('dahuang','dh_beast_tide','血月兽潮',
  '血月压得很低，远处山林里兽吼连成一片。石村外那株雷击木下，老祭灵的光已经暗得只剩豆大一点。',
  {label:'守在村口，与村民一同挡下兽潮', sub:'善缘 · 灵石 · 解锁山野历练', text:'你与村民并肩守到天明。兽潮退去后，老村长把一块刻着古纹的兽骨塞进你手里：「大荒的规矩，恩要记，仇也要记。」', r:{st:60, good:8, ins:1, bag:{core:1}, unlock:'explore'}, echo:'debt'},
  {label:'趁乱深入兽群，猎杀领头凶兽', sub:'风险 · 妖丹 · 永久攻击', text:'你逆着兽群冲入山林，在一处断崖前截住了那头独角火犀。血战半宿，你拖着伤腿回来时，背后多了一枚温热的妖丹。', r:{st:90, atk:6, bag:{core:2, blood:2}, heart:2}, echo:'grudge'},
  {realmMin:0, tags:['body','shenti'], loc:['shicun','butiange']}
);
A('dahuang','dh_bone_altar','骨文祭坛',
  '一座半埋在黄土里的古老祭坛露了出来，坛面刻满凶兽骨文，中央凹槽里还凝着一滴早已干涸的金色兽血。',
  {label:'静心观摩，把骨文拓下来', sub:'宝术精元 · 悟性', text:'你以兽皮拓下骨文，虽只看懂三成，却已觉眉心发胀，仿佛有一头太古凶兽在识海里缓缓睁眼。', r:{ess:1, ins:2}, echo:'debt'},
  {label:'划破掌心，以血唤醒祭坛', sub:'血脉共鸣 · 风险与机缘', text:'你的血滴入凹槽，祭坛轰然一震，古老兽影自坛面腾起，又在你强行镇压下化作一枚滚烫的符文烙进掌心。', r:{ess:2, atk:8, heart:4, bag:{jade:1}}, echo:'relic'},
  {tags:['gugu','bone','shenti'], weight:14}
);
A('dahuang','dh_lightning_wood','雷击木下',
  '一道天雷昨夜劈开了山崖，焦黑的雷击木横在涧边，木心还跳动着细碎的电光。',
  {label:'拾一块雷击木回去', sub:'炼器灵材 · 灵石', text:'你小心截下一段木心，掌心被残余雷力麻得发颤。这东西拿去坊市，识货的炼器师一定肯出好价。', r:{st:70, bag:{ore:2}}, echo:'debt'},
  {label:'引雷入体，借天雷淬炼肉身', sub:'风险 · 气血上限 · 雷劫感悟', text:'你抱住焦木，任由残雷钻入经脉。剧痛过后，骨骼里像多了一层细密的雷纹，连呼吸都带着轻微的电鸣。', r:{hp:40, atk:4, heart:2, ins:1}, echo:'relic'},
  {tags:['body','shenti','blood'], weight:13}
);
A('dahuang','dh_cub','受伤的遗种幼崽',
  '溪边石缝里蜷着一只通体雪白的小兽，后腿被兽夹咬得血肉模糊，见你靠近便龇牙低吼，却怎么也站不起来。',
  {label:'拆开兽夹，替它包扎伤口', sub:'善缘 · 灵宠线索', text:'你费了半宿才把兽夹撬开。小兽舔了舔你的手背，一瘸一拐地钻进林子，临走前回头望了你一眼。', r:{good:8, bag:{herb:2}, unlock:'pet'}, echo:'debt'},
  {label:'把它带回洞府，强行结下契约', sub:'灵宠 · 心魔', text:'你以真元压住小兽的挣扎，在它眉心点下契约。它不再反抗，只是那双眼睛里的光暗了几分。', r:{bag:{jade:2}, ins:1, heart:5, unlock:'pet'}, echo:'grudge'},
  {tags:['pet','garden'], weight:12}
);
A('dahuang','dh_butian_ruin','补天阁残卷',
  '补天阁的断墙下压着半只铁箱，箱中残卷被雨水泡得发胀，依稀可见「补天」二字。',
  {label:'把残卷抄下来，再放回原处', sub:'悟性 · 丹道线索', text:'你借着火光抄了整整一夜。残卷里讲的是以百草补天地缺漏的法子，虽残缺不全，却让你对丹道多了几分领悟。', r:{ins:2, bag:{herb:3}, unlock:'alchemy'}, echo:'debt'},
  {label:'劈开断墙，把整只铁箱带走', sub:'风险 · 灵石 · 旧阵反噬', text:'铁箱刚离地，断墙下残阵骤然亮起，一道金光把你掀翻在地。你咳着血爬起来，怀里却多了一卷完整的古经。', r:{st:120, ins:3, curse:4, bag:{jade:2}}, echo:'relic'},
  {loc:['butiange'], weight:14}
);
A('dahuang','dh_stone_carving','石壁古图',
  '山腹石壁上刻着一幅巨大的星图，图中有九道骨文连成一片，像是某种失传的宝术起手式。',
  {label:'拓印下来，慢慢参悟', sub:'宝术精元 · 悟性', text:'你拓了满满三张兽皮，越看越觉得那些骨文像在呼吸。虽然没有立刻参透，但心里已记下了第一笔走势。', r:{ess:1, ins:2}, echo:'debt'},
  {label:'以自身精血涂抹骨文，强行共鸣', sub:'高风险 · 宝术精元 · 道伤', text:'骨文亮起的刹那，整面石壁都在震颤。你硬撑着没有后退，直到九道骨文在识海里排成一线，才脱力跌坐在地。', r:{ess:3, atk:6, curse:5, wound:{name:'石壁反震', penalty:4}}, echo:'relic'},
  {tags:['gugu','eye','bone'], weight:14}
);
A('dahuang','dh_tribe_migrate','部落迁徙',
  '一个避世的古部落正拖家带口迁往深山，队伍里老人咳嗽、孩子啼哭，几个青壮抬着沉重的祖器。',
  {label:'护送他们走过这段险路', sub:'善缘 · 灵石 · 故人', text:'你一路护着队伍穿过兽群出没的山谷。临别时，部落大巫把一袋灵石和一枚祖器碎片郑重放在你手里。', r:{st:80, good:10, ins:1}, echo:'debt'},
  {label:'趁乱夺走那件祖器', sub:'祖器 · 心魔 · 旧怨', text:'你借着夜色截住队伍末尾，抢下祖器便走。身后传来大巫悲愤的咒骂，那声音在山谷里回荡了很久。', r:{st:150, bag:{jade:3}, heart:8, atk:6}, echo:'grudge'},
  {}
);
A('dahuang','dh_ancient_battle','古战场残念',
  '荒原上插满断戟，风一吹便发出呜咽般的响声。夜色里，一队半透明的古兵虚影仍在重复着冲锋。',
  {label:'为他们念一段往生咒', sub:'善缘 · 心魔 -', text:'你盘坐在断戟之间，把记得的经文慢慢念完。古兵虚影朝你遥遥一拜，化作点点微光散在风里。', r:{good:10, heart:-6, ins:1}, echo:'debt'},
  {label:'吞掉那些残念，化为自身修为', sub:'修为 · 心魔 + · 风险', text:'你张开识海，将最近的一缕残念硬生生吞下。磅礴战意冲得你经脉发胀，耳边却多了许多不属于你的喊杀声。', r:{qi:0.2, atk:8, heart:8}, echo:'relic'},
  {tags:['demon'], weight:13}
);
A('dahuang','dh_grey_mist','禁区灰雾',
  '前方的山谷被一层灰白色雾气罩住，雾里隐约有药香，也有细碎的骨骼摩擦声。',
  {label:'绕开灰雾，不拿命去赌', sub:'稳妥 · 悟性', text:'你沿着山脊绕了半日，虽多走了些路，却没被灰雾沾身。回头望去，雾中似乎有东西在盯着你。', r:{ins:1, good:2}, echo:'debt'},
  {label:'闭气闯入雾中，采一株灵药便走', sub:'高风险 · 仙药 · 岁月诅咒', text:'你冲进灰雾，凭记忆抓住一株发光的灵草便往外跑。出雾时，你发现自己的鬓角白了一缕。', r:{life:4, curse:8, bag:{blood:2}, unlock:'exploreSecret'}, echo:'relic'},
  {remainMax:20, tags:['life'], weight:14}
);
A('dahuang','dh_auction','大荒黑市',
  '荒镇尽头支起一片黑布棚子，修士们蒙着脸以物易物。摊上摆着骨文残片、兽牙、还有一块看不出材质的黑石。',
  {label:'花小钱淘一件不起眼的旧物', sub:'灵石 · 小机缘', text:'你挑中一块灰扑扑的骨片，回去用灵水一洗，骨片上竟浮出半行细小的古字。', r:{st:-40, ins:1, ess:1}, echo:'debt'},
  {label:'押上大半身家，赌那块黑石', sub:'高风险 · 神源或空欢喜', text:'黑石切开，里面竟封着一缕精纯源气。摊主脸色一变，你已把石头收进袖中，转身没入人群。', r:{st:180, bag:{jade:2}, atk:5, heart:2}, echo:'relic'},
  {tags:['fate','wealth','eye'], weight:12}
);
A('dahuang','dh_blood_moon','血月夜',
  '血月当空，山野间妖气暴涨。有修士说血月之夜炼体最易引动血脉，也最容易走火入魔。',
  {label:'守在洞府里静诵清心诀', sub:'心魔 - · 稳妥', text:'你紧闭洞门，任外面兽吼阵阵，只管守住灵台一点清明。天亮时，心魔竟比往日淡了几分。', r:{heart:-5, ins:1}, echo:'debt'},
  {label:'借血月之力淬炼气血', sub:'气血 · 攻击 · 心魔 +', text:'你迎着血月运转气血，周身毛孔都渗出淡红色雾气。力量在筋骨间奔涌，识海里却多了一丝嗜血的冲动。', r:{hp:50, atk:8, heart:5}, echo:'relic'},
  {tags:['blood','body','shenti'], weight:12}
);
A('dahuang','dh_herb_guard','灵泉药田',
  '山谷深处有一眼灵泉，泉边生着半亩野生灵草。一个佝偻的老药农正提着木桶，一株一株地给灵草浇水。',
  {label:'帮老药农挑水，换几株药苗', sub:'灵草 · 灵植线索', text:'你挑了整整一日的泉水。老药农笑着拔了几株最壮的药苗给你，又教了你几句辨土识水的口诀。', r:{bag:{herb:4}, ins:1, good:5, unlock:'garden'}, echo:'debt'},
  {label:'趁老药农不备，把药田采空', sub:'灵草 · 灵石 · 心魔', text:'你手脚很快，等老药农回过神，药田里只剩下歪歪斜斜的脚印。那些灵草换了不少灵石，你却总觉得背后有人看着。', r:{st:120, bag:{herb:5}, heart:7}, echo:'grudge'},
  {tags:['craft','life'], weight:11}
);
A('dahuang','dh_bone_boat','骨船渡河',
  '黑水河上漂来一艘骨船，船夫戴着斗笠，只露出半张苍白的脸。他说渡河不要灵石，只要一段故事。',
  {label:'讲一段自己的旧事，换他渡河', sub:'悟性 · 奇遇', text:'你讲了很久，从山神庙的雨夜讲到第一次杀人。船夫听完沉默半晌，把船靠岸，指了指远处一座发光的山：「那里有你要找的东西。」', r:{ins:2, ess:1}, echo:'debt'},
  {label:'不信他的规矩，夺过船桨自己划', sub:'灵石 · 心魔 · 旧怨', text:'骨船行到河心忽然散了架。你挣扎着游上岸，回头看见船夫站在水面上，朝你露出一个没有温度的笑。', r:{st:60, heart:4, curse:4}, echo:'grudge'},
  {season:'autumn', weight:11}
);
A('dahuang','dh_old_hunter','老猎人的托付',
  '一个背弓的老猎人拦住你，说他儿子进山猎妖半月未归，求你帮忙去老林子里找一找。',
  {label:'答应他，进山找人', sub:'善缘 · 灵石 · 可能遇险', text:'你在老林深处找到了猎人的儿子，他腿断了，却还活着。把人背回来时，老猎人把家里最值钱的一张兽皮塞给了你。', r:{st:70, good:10, bag:{core:1}}, echo:'debt'},
  {label:'追问老猎人：你儿子究竟去猎什么', sub:'旧事 · 悟性 · 风险', text:'老猎人支吾半晌才说，儿子是去追一头会学人说话的凶兽。你顺着线索找去，只捡到一只带血的箭囊。', r:{ins:2, bag:{ore:2}, heart:1}, echo:'memory'},
  {}
);
A('dahuang','dh_thunder_trial','荒古雷池',
  '山巅有一汪雷池，池水呈暗紫色，时不时有细小雷蛇跃出水面。传说荒古圣体曾在此沐浴雷劫。',
  {label:'在池边观雷，揣摩雷意', sub:'悟性 · 雷法感悟', text:'你看了整整三日，看雷蛇起落、生灭。第四日清晨，你抬手时指尖竟也跳出一缕细小的电光。', r:{ins:2, atk:3}, echo:'debt'},
  {label:'跃入雷池，以肉身硬抗雷劫', sub:'高风险 · 圣体淬炼 · 道伤', text:'雷池炸开一片紫光，你在池中坚持了九息，最终被一道粗雷劈飞出去。浑身焦黑的你，气血却比从前浑厚了许多。', r:{hp:80, atk:10, curse:5, wound:{name:'雷池灼脉', penalty:4}}, echo:'relic'},
  {realmMin:1, tags:['shenti','body','blood'], weight:13}
);

/* ---- 三千道州 15 篇 ---- */
A('sanqian','sq_source_cut','神城赌石',
  '源石神城的赌石坊里人声鼎沸，地上摆满灰扑扑的源石。有人一刀暴富，也有人一刀倾家荡产。',
  {label:'挑一块便宜的小石试试手气', sub:'稳妥 · 小赚或小亏', text:'小石切开，里面只有一团普通灵髓。虽不算大赚，倒也值回票价。你拍拍手上的石粉，笑着退到一旁看别人赌。', r:{st:30, ins:1}, echo:'debt'},
  {label:'押上大半身家，赌那块最不起眼的黑石', sub:'高风险 · 神源 · 也可能血本无归', text:'黑石裂开，一道璀璨神光冲起三尺高。整个赌石坊都安静了一瞬，随后爆发出惊呼。你抱起神源，头也不回地出了城。', r:{st:260, bag:{jade:3}, atk:8, heart:2}, echo:'relic'},
  {loc:['shencheng'], tags:['fate','eye','wealth'], weight:15}
);
A('sanqian','sq_tianjiao_duel','天骄战台',
  '天骄战台四周挤满了观战修士，台上一位圣地传人正负手而立，目光扫过人群：「还有谁？」',
  {label:'在台下观战，揣摩对方的路数', sub:'悟性 · 稳妥', text:'你看完三场比斗，把对方的起手、变招和收势一一记在心里。虽未登台，收获却不比亲自打一场少。', r:{ins:2}, echo:'debt'},
  {label:'纵身登台，与圣地传人一战', sub:'高风险 · 名望 · 天骄榜线索', text:'你与那圣地传人交手百余招，最终以半式险胜。台下欢呼如潮，你的名字第一次被三千道州的人记住。', r:{st:150, atk:10, ins:2, unlock:'geniusBoard', bag:{core:2}}, echo:'grudge'},
  {loc:['tianjiao_tai'], tags:['sword','body','shenti'], weight:14}
);
A('sanqian','sq_shengya','圣崖佛印',
  '圣崖高耸入云，崖壁上刻着半部帝经。崖下一位老僧正在扫地，见你抬头，便笑道：「施主，看经还是看路？」',
  {label:'向老僧行礼，请教崖上经文', sub:'悟性 · 稳妥', text:'老僧用扫帚指了指崖壁上一处不起眼的凹痕。你顺着看去，那半部帝经的缺失处竟在心中慢慢补全了一角。', r:{ins:3}, echo:'debt'},
  {label:'攀上圣崖，亲手拓下那半部帝经', sub:'高风险 · 帝经残页 · 崖灵反噬', text:'你贴着崖壁攀了半日，终于摸到那行古字。指尖刚触到石面，崖壁里便传来一声冷哼，一股巨力把你震落下去。你护着怀里的拓片，摔得口吐鲜血。', r:{st:100, ins:4, curse:6, wound:{name:'圣崖震伤', penalty:4}, bag:{jade:2}}, echo:'relic'},
  {loc:['shengya'], tags:['dao','eye'], weight:14}
);
A('sanqian','sq_auction','神城拍卖',
  '神城拍卖行今夜压轴之物是一页焦黄的帝经残页，起价便让大多数修士倒吸一口凉气。',
  {label:'老老实实竞拍几件灵材', sub:'灵材 · 稳妥', text:'你没去碰那页帝经，只拍下几件实用的灵材。散场时，你听见有人在背后低声议论那页残经的来历。', r:{st:-60, bag:{jade:2, herb:3}}, echo:'debt'},
  {label:'倾尽灵石，拍下那页帝经残页', sub:'帝经线索 · 可能招来觊觎', text:'你举牌到最后，终于把残页收入囊中。可刚出拍卖行，你就察觉至少有三道目光跟了上来。', r:{st:-180, ins:4, unlock:'dj', curse:3, heart:2}, echo:'relic'},
  {loc:['shencheng'], tags:['wealth','fate'], weight:13}
);
A('sanqian','sq_caravan','道州商队',
  '一支商队正沿着官道缓缓前行，货车上盖着厚布，领头的老掌柜不停回头张望，像是在防备什么。',
  {label:'应下护商之约，一路送到下一个州城', sub:'灵石 · 商道线索', text:'一路上果然有山匪尾随，见你寸步不离，终究没敢动手。到了州城，老掌柜多给了你三成酬金，还塞给你一张商路图。', r:{st:100, good:4, unlock:'market'}, echo:'debt'},
  {label:'夜里摸清商队底细，半路截下最贵的那车货', sub:'高风险 · 灵石 · 旧怨', text:'你趁夜割断绳索，把最重的那只箱子拖进林子。箱子里是整箱灵石，可你也从此多了一群不肯善罢甘休的仇家。', r:{st:220, heart:6, bag:{jade:2}}, echo:'grudge'},
  {tags:['trade','wealth'], weight:12}
);
A('sanqian','sq_alchemy_meet','百药丹会',
  '百药丹会上，各家丹师围着一尊三足丹炉各展手段。有人炼出九转灵丹，也有人当场炸炉，被烟熏得满脸乌黑。',
  {label:'向一位老丹师请教火候', sub:'炼丹心得 · 稳妥', text:'老丹师没有藏私，指着炉火说了一句：「火候不在火，在心。」你琢磨了半日，再开炉时手稳了许多。', r:{ins:1, bag:{herb:3}, unlock:'alchemy'}, echo:'debt'},
  {label:'当场开炉，与众人斗一炉丹', sub:'高风险 · 炼丹声望 · 可能炸炉', text:'你顶着满场目光开炉，三候火候分毫不差。丹成时异香扑鼻，连最挑剔的老丹师也捋着胡子点了点头。', r:{st:130, ins:2, bag:{qiPill:2}, unlock:'alchemy'}, echo:'grudge'},
  {tags:['craft','alch'], weight:13}
);
A('sanqian','sq_assassin','夜雨刺杀',
  '夜雨敲窗，一道黑影从檐角翻下，刀光直取你后心。对方显然已经盯了你很久。',
  {label:'捏碎遁符，先退出这条巷子', sub:'稳妥 · 破财免灾', text:'你借着雨幕翻出巷子，背后传来一声冷哼。虽然丢了遁符，好歹保住了性命，只是对方显然不会就此罢休。', r:{st:-50, ins:1}, echo:'grudge'},
  {label:'反手拔剑，把刺客留在雨里', sub:'高风险 · 灵石 · 旧怨', text:'刀光剑影在雨里交错，你最终一剑刺穿对方肩胛。刺客咬碎牙间的毒囊前，你从他怀里摸出一枚刻着家徽的令牌。', r:{st:90, atk:6, bag:{jade:1}, heart:2}, echo:'grudge'},
  {weight:11}
);
A('sanqian','sq_scripture','书院辩经',
  '道州书院今日开坛辩经，一位年轻书生正高声论道：「修仙者当先修心，心不正则法不正。」台下有人叫好，也有人冷笑。',
  {label:'坐在后排安静听完', sub:'悟性 · 稳妥', text:'你听了整整一日，虽未发言，却把各家观点在心里过了一遍。有些话当时不懂，走出书院时忽然就通了。', r:{ins:2}, echo:'debt'},
  {label:'登台与书生对辩', sub:'悟性 · 名望 · 可能得罪人', text:'你从自身经历讲起，说到寿元有限、因果有回响，台下渐渐安静下来。书生怔了半晌，朝你深深一揖。', r:{ins:3, st:60, good:4}, echo:'memory'},
  {tags:['dao','eye'], weight:12}
);
A('sanqian','sq_plague','道州瘟灾',
  '道州城外几个村落起了瘟病，官府封了路，修士们大多绕道而行。一个抱着孩子的妇人跪在路边，见人就磕头求药。',
  {label:'留下来施药救人，直到瘟疫平息', sub:'善缘 · 愿力 · 耗时', text:'你在村里待了整整两个月，把能配的药都配了。离开那天，全村人站在路口送你，有人把一篮鸡蛋硬塞进你怀里。', r:{st:-40, good:18, ins:2, life:2}, echo:'debt'},
  {label:'追查瘟疫源头，看看是谁在背后动手脚', sub:'风险 · 悟性 · 可能结仇', text:'你顺着水脉查了七天，终于在废井里发现一具被魔气侵蚀的兽尸。有人故意把瘟源投进井里，而那人似乎已经察觉你在查。', r:{ins:3, good:8, curse:3, heart:2}, echo:'grudge'},
  {tags:['life'], weight:12}
);
A('sanqian','sq_guardian','护道人试炼',
  '一位自称护道人的老者拦住你，说他在为自家圣地挑选护道者，要通过三场试炼才有资格。',
  {label:'按规矩接受试炼', sub:'悟性 · 圣地好感', text:'三场试炼考的是心性、眼力和取舍。你虽未拿到第一，却让老者频频点头，临别时赠了你一枚圣地令牌。', r:{ins:2, st:70, bag:{jade:1}}, echo:'debt'},
  {label:'反其道而行，直接去夺试炼背后的机缘', sub:'高风险 · 灵石 · 心魔', text:'你绕过试炼场，摸进后山藏宝洞。东西到手时，老者的叹息从背后传来：「你这性子，迟早要吃亏。」', r:{st:180, bag:{jade:2}, heart:5}, echo:'grudge'},
  {realmMin:1, weight:11}
);
A('sanqian','sq_black_market','神城黑市',
  '神城地下的黑市只在子时开张，摊位上摆着来路不明的功法、丹药和沾血的令牌。',
  {label:'花钱买一条可靠的消息', sub:'情报 · 稳妥', text:'你花了些灵石，从独眼摊主那里买到一条消息：城北废弃矿洞里，最近夜夜有金光透出。', r:{st:-50, ins:2}, echo:'debt'},
  {label:'盯上那枚沾血的令牌，趁乱抢走', sub:'高风险 · 灵石 · 追兵', text:'你一把抓起令牌转身就跑，身后顿时骂声四起。令牌到手了，可黑市里的规矩，从来不是抢完就了事。', r:{st:140, bag:{jade:2}, heart:4, curse:3}, echo:'grudge'},
  {loc:['shencheng'], weight:12}
);
A('sanqian','sq_ancient_road','古路商队',
  '一条废弃的古路上，几支商队正结伴而行。有人说前方有古阵拦路，也有人说阵后藏着前朝修士的洞府。',
  {label:'跟着商队一起走，人多有个照应', sub:'稳妥 · 灵石', text:'你跟着商队绕过古阵，虽没找到洞府，却在路上帮人修好了车轴。商队掌柜分了你一份辛苦钱。', r:{st:80, good:4}, echo:'debt'},
  {label:'独自离队，去闯那座古阵', sub:'高风险 · 洞府机缘 · 道伤', text:'古阵比想象中更凶，你硬扛着阵纹反噬闯了进去，在洞府石桌上找到一只玉盒。盒中丹药早已干裂，玉盒本身却值不少灵石。', r:{st:160, bag:{jade:2}, ins:2, curse:4, wound:{name:'古阵反噬', penalty:3}}, echo:'relic'},
  {weight:11}
);
A('sanqian','sq_star_iron','天外仙金',
  '一块燃烧着微光的黑色金属落在城外荒滩上，周围已经围了几拨修士，谁也不敢先动手。',
  {label:'把消息报给圣地，换一份赏赐', sub:'灵石 · 圣地好感', text:'圣地长老很快赶到，收走了仙金，也给了你一份不薄的赏赐。有人说你傻，你只是笑笑。', r:{st:120, good:4, ins:1}, echo:'debt'},
  {label:'趁乱抢一块仙金，转身就跑', sub:'高风险 · 仙金 · 追兵', text:'你抢下一块拳头大的仙金，钻进山林跑了整整一夜。身后追兵的声音渐渐远了，可你知道这事没完。', r:{st:100, bag:{ore:4}, unlock:'customCraft', curse:3}, echo:'grudge'},
  {tags:['craft'], weight:12}
);
A('sanqian','sq_beggar','老乞丐传艺',
  '城门口的老乞丐拦住你，脏兮兮的手里攥着半块冷饼：「后生，给口吃的，老叫花教你一招保命的本事。」',
  {label:'买两个热包子递过去', sub:'善缘 · 可能得传艺', text:'老乞丐吃完包子，抹了抹嘴，随手在地上画了几笔。你起初没看懂，走出十几步后忽然浑身一震——那几笔竟是一式极妙的护身法。', r:{st:-10, good:6, ins:2, hp:20}, echo:'debt'},
  {label:'不理他，径直走开', sub:'稳妥 · 无事发生', text:'你绕过老乞丐继续赶路。走出很远，你回头看了一眼，那老乞丐正对着你的背影摇头。', r:{ins:1}, echo:'memory'},
  {tags:['fate'], weight:11}
);
A('sanqian','sq_saint_trial','圣地山门试',
  '一座圣地正在山门前开试，数百名年轻修士排成长队。山门旁立着一块石碑：「试心、试骨、试道。」',
  {label:'老老实实排队，按规矩受试', sub:'稳妥 · 圣地线索', text:'你依次过了三关，虽未拔得头筹，却因心性沉稳被执事记下了名字。临别时，执事给了你一枚外门玉牌。', r:{st:60, ins:2, unlock:'sect'}, echo:'debt'},
  {label:'绕到后山，看看圣地不愿示人的东西', sub:'高风险 · 机缘 · 旧怨', text:'后山禁制重重，你仗着身法摸进一处药园，摘了几株灵药便退了出来。只是你离开时，山门上的铜钟忽然无风自响。', r:{st:90, bag:{herb:4, jade:1}, curse:4, heart:3}, echo:'grudge'},
  {realmMin:1, weight:12}
);

/* ---- 北斗星域 15 篇 ---- */
A('beidou','bd_coffin','九龙拉棺',
  '夜空忽然暗了下来。九条巨大的龙形阴影拖着青铜古棺，缓缓从星海深处掠过，遮住了半边天穹。',
  {label:'远远看着，把这一幕记在心里', sub:'悟性 · 星域线索', text:'你站在山巅看了整整一夜。那口古棺里仿佛藏着某种召唤，让你胸口发热，识海深处隐隐响起古老的道音。', r:{ins:3}, echo:'memory'},
  {label:'御剑追上去，伸手触摸古棺', sub:'高风险 · 帝经线索 · 道伤', text:'你的指尖刚碰到棺壁，一股苍茫帝威便顺着经脉倒灌进来。你被震得口喷鲜血，却也看见棺盖缝隙里闪过的一行古字。', r:{ins:4, curse:6, atk:8, unlock:'dj', wound:{name:'帝威震脉', penalty:5}}, echo:'relic'},
  {realmMin:2, weight:14}
);
A('beidou','bd_star_boat','星舟残骸',
  '一艘破碎的星舟半埋在陨石坑里，船身上刻着古老的星纹，船舱深处还有微弱的灵光一闪一闪。',
  {label:'小心搜刮船舱里能带走的东西', sub:'灵石 · 灵材', text:'你在船舱里找到几块星铁和一只破旧的储物袋。袋子里的灵石已经黯淡，星铁却还是好端端的。', r:{st:90, bag:{ore:3}}, echo:'debt'},
  {label:'点燃残存星核，试着把星舟修好', sub:'高风险 · 星舟 · 可能爆炸', text:'星核重新亮起，整艘星舟剧烈震颤。你及时跳下船，星舟冲天而起，在半空炸成一团绚烂的星光，落下一块滚烫的星核碎片。', r:{bag:{jade:2}, ore:0, atk:6, curse:4, unlock:'customCraft'}, echo:'relic'},
  {tags:['craft'], weight:12}
);
A('beidou','bd_wangting','太古王庭',
  '星域深处，一座宏伟的王庭悬浮在虚空中。王庭大门紧闭，门前立着两尊石像，石像的眼睛忽然亮了起来。',
  {label:'献上一份祭品，表明并无恶意', sub:'稳妥 · 王庭线索', text:'石像收下祭品，大门开了一条缝。你得以进入外庭，在壁画上看到了太古王族的兴衰。', r:{st:-60, ins:3, bag:{jade:1}}, echo:'debt'},
  {label:'强行闯入王庭陵寝', sub:'高风险 · 王血 · 诅咒', text:'你踏进陵寝的一瞬，整座王庭都活了。石像、甲士、沉睡的王族残念一齐醒来，你拼着半条命抢出一只玉瓶，瓶里封着一滴金色王血。', r:{st:140, atk:12, hp:40, curse:8, heart:4, wound:{name:'王庭诅咒', penalty:5}}, echo:'relic'},
  {realmMin:2, tags:['blood','body'], weight:14}
);
A('beidou','bd_star_beast','星空巨兽',
  '一头比山岳还大的星空巨兽从陨石带后缓缓游出，它身上布满星斑，每一次呼吸都让周围星光扭曲。',
  {label:'悄悄避开，等它游过去', sub:'稳妥 · 悟性', text:'你藏在一块陨石背后，屏息等了半日。巨兽缓缓游远，留下的星辉落在你身上，竟让经脉暖融融的。', r:{ins:1, qi:0.08}, echo:'debt'},
  {label:'拔剑迎战，猎杀这头星空巨兽', sub:'高风险 · 妖丹 · 宝术精元', text:'你与巨兽缠斗了半日，最终一剑刺入它眉心。巨兽陨落时化作漫天星雨，你在星雨中捡到一枚还在跳动的兽核。', r:{st:200, bag:{core:3, jade:2}, ess:2, atk:10, wound:{name:'星兽撞击', penalty:4}}, echo:'grudge'},
  {realmMin:2, weight:12}
);
A('beidou','bd_emperor_shard','帝兵碎片',
  '一块锈迹斑斑的铁片插在陨石中，表面没有半点灵光，可你的神识刚靠近，便感到一阵刺痛。',
  {label:'用封禁符把它封起来，带回去慢慢研究', sub:'稳妥 · 帝兵线索', text:'你贴了三张封禁符才敢把它收进行囊。铁片很安静，但你知道，那只是因为它还没醒。', r:{st:60, ins:2, unlock:'divineWeapon'}, echo:'debt'},
  {label:'咬破舌尖，以精血强行炼化它', sub:'高风险 · 永久攻击 · 道伤', text:'帝兵碎片吸了你的血，锈迹剥落，露出一道锋利的寒光。你的手臂被剑气割出数道血口，可那股力量已经留在体内。', r:{atk:14, st:120, curse:5, wound:{name:'帝兵割脉', penalty:4}, unlock:'divineWeapon'}, echo:'relic'},
  {tags:['bone','body'], weight:13}
);
A('beidou','bd_starlight','星辉洗体',
  '今夜星河格外明亮，星辉像水一样从天上流下来，落在山巅的岩石上，竟积成浅浅一层银色。',
  {label:'盘膝吐纳，引星辉入体', sub:'修为 · 稳妥', text:'你按着旧法吐纳，星辉顺着毛孔渗入经脉。一夜过去，灵气比平日精纯了不少。', r:{qi:0.14, ins:1}, echo:'debt'},
  {label:'张开全身经脉，把星辉狠狠灌进体内', sub:'高风险 · 气血 · 道伤', text:'星辉如潮水般涌入，你的经脉被撑得剧痛。你咬牙撑了过来，气血与骨骼都像被星光重新洗过一遍。', r:{hp:60, atk:6, curse:4, wound:{name:'星辉撑脉', penalty:3}}, echo:'relic'},
  {tags:['shenti','star','body'], weight:13}
);
A('beidou','bd_bandit','星域盗修',
  '一伙星域盗修拦住了你的去路，领头的是个独眼汉子，扛着大刀笑道：「留下买路财，饶你一条命。」',
  {label:'丢下一袋灵石，破财免灾', sub:'稳妥 · 破财', text:'独眼汉子掂了掂钱袋，挥手放行。你走出很远，还能听见身后传来的哄笑。', r:{st:-70, ins:1}, echo:'grudge'},
  {label:'拔剑迎战，把这伙盗修打散', sub:'高风险 · 灵石 · 旧怨', text:'你以一敌五，剑光在星夜里连成一片。独眼汉子见势不妙，丢下刀就跑，剩下的盗修也一哄而散。', r:{st:130, atk:8, bag:{core:1}, heart:2}, echo:'grudge'},
  {weight:11}
);
A('beidou','bd_bronze_coffin','青铜古棺',
  '荒星上停着一口青铜古棺，棺盖上刻满了看不懂的星纹。棺前摆着一只破碗，碗里竟还有半碗清水。',
  {label:'在棺前上一炷香，然后离开', sub:'善缘 · 稳妥', text:'你点上随身带的香，恭恭敬敬拜了三拜。起身时，棺盖上的星纹亮了一下，像是在回应你。', r:{good:5, ins:1}, echo:'debt'},
  {label:'推开棺盖，看看里面究竟有什么', sub:'高风险 · 古经 · 诅咒', text:'棺盖比想象中轻，里面没有尸体，只有一卷星图和一缕幽冷的气息。你拿走星图后，那口古棺在你身后缓缓合上。', r:{ins:3, st:80, curse:6, unlock:'ming'}, echo:'relic'},
  {tags:['fate'], weight:12}
);
A('beidou','bd_observatory','观星台',
  '一座残破的观星台悬在陨石带边缘，台上星盘还在缓慢转动，指针每转一圈，周围星光便跟着亮一次。',
  {label:'静坐观星，推演自身命数', sub:'悟性 · 命盘线索', text:'你看着星盘转了一夜，渐渐看出自己命线里有一处晦暗不明的节点。虽然还解不开，却已记下了它的方位。', r:{ins:3, unlock:'ming'}, echo:'debt'},
  {label:'拨动星盘，试着改一改自己的星轨', sub:'高风险 · 气运 · 反噬', text:'星盘被你拨偏了一格，满天星斗像被惊动一般闪烁起来。你感到命线一阵剧痛，却也看到一道原本不属于你的星光落进命盘。', r:{ins:2, life:4, curse:5, heart:3}, echo:'relic'},
  {tags:['fate','reborn'], weight:12}
);
A('beidou','bd_star_map','残破星图',
  '陨石坑里散落着几块发光的兽皮，拼在一起，竟是一幅残缺的星图。',
  {label:'耐心地把星图拼起来', sub:'悟性 · 稳妥', text:'你花了三日三夜，终于拼出大半幅星图。图上标着几条早已被遗忘的星路，其中一条正指向北斗古城。', r:{ins:2, st:70}, echo:'debt'},
  {label:'以精血补全星图缺失的部分', sub:'高风险 · 完整星图 · 道伤', text:'你的血落在兽皮上，星图自行延展开来，露出最后一段星路。可你眼前一黑，鼻血长流，神魂像被什么东西撕去了一角。', r:{ins:4, st:120, curse:5, wound:{name:'补图伤神', penalty:3}, unlock:'travel'}, echo:'relic'},
  {tags:['eye','fate'], weight:12}
);
A('beidou','bd_ancient_prince','古皇子嗣',
  '一个身穿古甲的年轻人盘坐在陨石上，额间生有金色纹路。他睁开眼，看了你一眼：「你身上有故人的气息。」',
  {label:'与他坐而论道，交换见闻', sub:'善缘 · 悟性 · 可能结盟', text:'你们聊了很久，从太古王庭聊到如今的星域。他临走前递给你一枚刻着王纹的骨片：「若遇难处，捏碎它。」', r:{good:5, ins:3, bag:{jade:2}}, echo:'debt'},
  {label:'趁他重伤未愈，夺走他体内的王血', sub:'高风险 · 王血 · 旧怨', text:'你突然出手，他显然没料到。王血入体的瞬间，你感到一股庞大力量在体内炸开，也看见他眼底深深的恨意。', r:{atk:14, hp:50, heart:8, curse:5}, echo:'grudge'},
  {realmMin:2, tags:['blood','body'], weight:12}
);
A('beidou','bd_void_storm','虚空风暴',
  '前方的星空忽然扭曲起来，一场虚空风暴正在成形。附近的星舟纷纷转向，只有一处星洞看起来还算安稳。',
  {label:'躲进星洞，等风暴过去', sub:'稳妥 · 悟性', text:'你在星洞里等了半日，听着外面风暴呼啸。风暴过后，洞壁上露出几道被虚空之力冲刷出的天然纹路。', r:{ins:2, bag:{ore:2}}, echo:'debt'},
  {label:'借虚空风暴淬炼手中的兵刃', sub:'高风险 · 兵刃淬炼 · 道伤', text:'你顶着风暴举起兵刃，虚空之力一遍遍冲刷刃身。等风暴散去，兵刃上多了一层幽蓝寒光，你的手掌也被割得血肉模糊。', r:{atk:10, st:90, curse:4, wound:{name:'虚空割脉', penalty:3}}, echo:'relic'},
  {tags:['craft'], weight:11}
);
A('beidou','bd_ice_field','寒冰星原',
  '一片寒冰星原横在眼前，冰面下封着无数星辰碎屑。远处一株冰莲正在风中缓缓开放。',
  {label:'采下冰莲，小心收好', sub:'灵草 · 稳妥', text:'你用真元护住手掌，把冰莲连根采下。莲心还凝着一滴寒露，服下后浑身清凉，心神都静了许多。', r:{bag:{herb:4}, ins:1, heart:-3}, echo:'debt'},
  {label:'破开冰面，潜入冰墓深处', sub:'高风险 · 古物 · 寒毒', text:'冰墓深处躺着一具被冰封的古修尸体，手里还握着一只玉盒。你拿走玉盒时，寒气顺着指尖钻入经脉，冻得你半身发麻。', r:{st:150, bag:{jade:2}, curse:5, wound:{name:'寒毒入脉', penalty:4}}, echo:'relic'},
  {tags:['ice'], weight:11}
);
A('beidou','bd_star_market','星港集市',
  '星港里停着各式各样的星舟，修士们用星石和灵材交换消息。一个摊主正举着一枚星核高声叫卖。',
  {label:'买几件实用的星域灵材', sub:'灵材 · 稳妥', text:'你挑了几块星铁和两瓶星露，摊主还顺手送了你一张星港的旧海图。', r:{st:-50, bag:{ore:3, jade:1}}, echo:'debt'},
  {label:'与摊主竞价，拍下那枚星核', sub:'高风险 · 星核 · 可能被盯上', text:'你最终以高价拍下星核。星核入手温热，里面封着一团精纯星力；可你刚转身，就察觉有人在暗中记下了你的脸。', r:{st:-160, atk:8, qi:0.15, heart:1}, echo:'relic'},
  {tags:['wealth','trade'], weight:12}
);
A('beidou','bd_old_friend','星海故人',
  '星港的茶肆里，一个熟悉的身影正背对着你喝茶。你走近几步，对方恰好回头，两人都愣了一下。',
  {label:'坐下来，好好叙一叙旧', sub:'善缘 · 悟性', text:'你们从当年那场雨聊到各自走过的星路。临别时，对方把一枚旧符塞进你手里：「星海很大，别走散了。」', r:{good:5, ins:2, heart:-3}, echo:'reunion'},
  {label:'邀对方与你同行一段星路', sub:'结伴 · 可能遇到风险', text:'你们并肩走过一段星路，途中遇到劫修，背靠背打了一场硬仗。劫后余生，两人的交情反而比从前更深。', r:{st:80, atk:4, good:4, ins:1}, echo:'reunion'},
  {season:'winter', weight:11}
);

/* ---- 生命禁区 15 篇 ---- */
A('forbidden','fb_grey_mist','灰雾噬寿',
  '禁区边缘的灰雾比往日更浓，雾气贴着地面缓缓流动，所过之处草木尽数枯萎。',
  {label:'退到安全处，不拿寿元去赌', sub:'稳妥 · 心魔 -', text:'你退到山脊上，看着灰雾一点点吞没山谷。虽然什么也没得到，但至少命还在。', r:{ins:1, heart:-3}, echo:'debt'},
  {label:'闭气冲进雾里，采一株发光的灵药', sub:'高风险 · 延寿灵药 · 岁月诅咒', text:'你在雾里摸索了半炷香，终于抓到一株发光的灵草。退出灰雾时，你发现自己的寿元又被削去了一截。', r:{life:5, curse:10, bag:{blood:2}}, echo:'relic'},
  {remainMax:25, weight:15}
);
A('forbidden','fb_immortal_herb','不死神药',
  '禁区深处，一株九叶神药在枯骨间轻轻摇曳。药香入鼻，你感到浑身的旧伤都在发痒。',
  {label:'只取一片叶子，留下根茎', sub:'稳妥 · 延寿 · 善缘', text:'你小心摘下一片叶子，又把土重新培好。神药轻轻一颤，仿佛在谢你手下留情。', r:{life:4, good:5, ins:1}, echo:'debt'},
  {label:'连根拔起，把整株神药带走', sub:'高风险 · 大幅延寿 · 禁区反噬', text:'你刚把神药拔起，整片禁区都暗了下来。一股苍老而愤怒的意志压在你身上，你拼着寿元受损，终于逃出了禁区。', r:{life:10, curse:12, heart:4, wound:{name:'神药反噬', penalty:5}}, echo:'relic'},
  {remainMax:30, tags:['life'], weight:15}
);
A('forbidden','fb_time_beast','岁月古兽',
  '一头浑身覆盖着年轮纹路的古兽趴在禁区边缘，它每呼吸一次，周围的草木便经历一次枯荣。',
  {label:'绕开它，别惊动这头古兽', sub:'稳妥 · 悟性', text:'你远远绕行，古兽连眼皮都没抬。可它呼吸间逸出的岁月气息，还是让你对时间多了一层感悟。', r:{ins:2}, echo:'debt'},
  {label:'出手猎杀，夺它的年轮兽核', sub:'高风险 · 寿元 · 道伤', text:'你与古兽缠斗半日，终于斩下它的头颅。兽核里封着精纯的岁月之力，你吞下后寿元增长，身上却多了一道岁月裂痕。', r:{life:6, atk:10, curse:8, wound:{name:'岁月裂痕', penalty:5}}, echo:'grudge'},
  {realmMin:2, weight:13}
);
A('forbidden','fb_ancient_mine','太初古矿',
  '太初古矿的矿道深不见底，岩壁上嵌着星星点点的源石，深处隐约传来滴水声。',
  {label:'在矿道外层采几块源石就收手', sub:'稳妥 · 灵石', text:'你挑了几块成色不错的源石，没有往深处走。出矿时，守矿的老修士多看了你一眼，似乎有些意外。', r:{st:100, bag:{jade:1}}, echo:'debt'},
  {label:'深入矿脉最深处，寻找传说中的神源', sub:'高风险 · 神源 · 诅咒', text:'你在矿脉深处发现了一块拳头大的神源，可它周围盘踞着一层灰色雾气。你抱着神源冲出来，寿元却被灰雾啃去了一截。', r:{st:220, bag:{jade:3}, curse:10, heart:2, unlock:'sourceGamble'}, echo:'relic'},
  {loc:['taichu_gukuang'], tags:['eye','fate'], weight:14}
);
A('forbidden','fb_old_tree','古木年轮',
  '一株不知生长了多少纪元的古木遮天蔽日，树干上的年轮一圈套着一圈，每一圈都像在讲述一段岁月。',
  {label:'坐在树下，静心感悟年轮中的道韵', sub:'悟性 · 寿元', text:'你靠着树干坐了三日，看年轮在识海里一圈圈展开。醒来时，你觉得自己对生死多了一分坦然。', r:{ins:3, life:2}, echo:'debt'},
  {label:'剥下一块年轮木心带走', sub:'高风险 · 木心 · 古木反噬', text:'你刚撬下一块木心，整株古木便剧烈摇晃起来。无数藤蔓从四面八方抽来，你狼狈逃出，怀里紧紧护着那块木心。', r:{bag:{jade:2}, life:5, curse:6, wound:{name:'古木反噬', penalty:4}}, echo:'relic'},
  {loc:['taichu_gumu'], tags:['life','dao'], weight:13}
);
A('forbidden','fb_yin_ling','禁区阴灵',
  '一队半透明的阴灵从灰雾里飘出，它们穿着古老的甲胄，嘴里重复着听不清的号令。',
  {label:'为它们念一段超度经文', sub:'善缘 · 心魔 -', text:'你盘膝坐下，把记得的经文慢慢念完。阴灵们停下脚步，朝你微微躬身，随后化作点点幽光散去。', r:{good:8, heart:-5, ins:1}, echo:'debt'},
  {label:'张口吞下最前面那缕阴灵', sub:'高风险 · 修为 · 心魔 +', text:'阴灵入腹，一股刺骨寒意顺着经脉蔓延。你强行将它炼化，修为涨了一截，可耳边从此多了些细碎的私语。', r:{qi:0.18, atk:6, heart:8, curse:4}, echo:'relic'},
  {tags:['demon'], weight:12}
);
A('forbidden','fb_broken_array','残破帝阵',
  '荒地上残留着一座巨大的阵法，阵纹已经黯淡，可中央那枚阵眼石还在微微发光。',
  {label:'蹲下来研究阵纹，能抄多少是多少', sub:'悟性 · 阵道线索', text:'你研究了半日，把还能辨认的阵纹抄在兽皮上。虽然残缺不全，但已足够让你对阵法多几分理解。', r:{ins:2, bag:{ore:2}}, echo:'debt'},
  {label:'往阵眼石里灌入真元，强行激活残阵', sub:'高风险 · 阵法反噬 · 机缘', text:'阵纹一道道亮起，整片荒地都在震动。你被反震之力掀飞出去，却也看见阵眼深处浮出一枚古老的阵盘。', r:{st:140, ins:3, curse:6, wound:{name:'阵纹反噬', penalty:4}}, echo:'relic'},
  {tags:['craft'], weight:12}
);
A('forbidden','fb_source_book','源天书残页',
  '一页泛黄的古书被风吹到你脚边，上面画着源石纹路，落款处只剩「源天」二字。',
  {label:'把残页收好，慢慢研读', sub:'悟性 · 切源线索', text:'你读了整整一夜，虽然只读懂两三成，但再看路边的石头时，已经能隐约分辨出几分源气走向。', r:{ins:2, unlock:'sourceGamble'}, echo:'debt'},
  {label:'咬破指尖，以血启封残页里的禁制', sub:'高风险 · 完整源术 · 道伤', text:'血珠落在残页上，纸面忽然浮出一幅完整的源纹图。你只看了几息便觉双目刺痛，两行血泪顺着脸颊流下。', r:{ins:4, bag:{jade:2}, curse:5, wound:{name:'源纹伤目', penalty:3}, unlock:'sourceGamble'}, echo:'relic'},
  {tags:['eye','fate'], weight:12}
);
A('forbidden','fb_devour_vine','噬寿魔藤',
  '一条暗红色的藤蔓从岩缝里伸出来，藤身上长满细小的吸盘，所过之处连石头都像老了几岁。',
  {label:'绕开魔藤，不去招惹它', sub:'稳妥 · 悟性', text:'你远远绕开，魔藤在身后缓缓缩回岩缝。你回头看了一眼，心里记下了这种诡异植物的模样。', r:{ins:1}, echo:'debt'},
  {label:'以真火炼化魔藤，把它的生机收为己用', sub:'高风险 · 寿元 · 诅咒', text:'真火裹住魔藤，它剧烈挣扎，喷出一蓬暗红色毒雾。你屏息硬撑，最终把藤心炼成一枚暗红珠子，寿元却也折损了一些。', r:{life:5, curse:9, atk:6, bag:{blood:2}}, echo:'relic'},
  {tags:['life'], weight:12}
);
A('forbidden','fb_ancient_coffin','古棺低语',
  '一口漆黑的古棺半埋在禁区边缘的沙土里，棺盖缝隙里透出幽幽低语，像是在叫你的名字。',
  {label:'布下封禁，不让低语继续扩散', sub:'稳妥 · 善缘 · 灵石', text:'你以灵石布下封禁，低语渐渐沉了下去。离开前，你在棺前压了一张镇心符，算是尽了一份心力。', r:{st:-60, good:8, heart:-3}, echo:'debt'},
  {label:'掀开棺盖，看看里面究竟是什么', sub:'高风险 · 古物 · 诅咒', text:'棺盖掀开的瞬间，一股黑气扑面而来。你屏住呼吸，从棺中摸出一只玉匣，随即把棺盖狠狠压了回去。', r:{st:150, bag:{jade:3}, curse:10, heart:4, wound:{name:'棺中阴气', penalty:4}}, echo:'relic'},
  {tags:['demon'], weight:12}
);
A('forbidden','fb_time_fragment','时光碎片',
  '灰雾深处悬着一枚透明的碎片，碎片里映着过去的画面：有山神庙的雨夜，也有你从未见过的古老战场。',
  {label:'用玉盒把碎片收起来，带回洞府研究', sub:'稳妥 · 悟性', text:'你把碎片封进玉盒，玉盒表面立刻结了一层薄霜。回到洞府后，你对着碎片静坐数日，心中多了几分明悟。', r:{ins:3, bag:{jade:1}}, echo:'debt'},
  {label:'伸手握住碎片，直接吸收里面的时光之力', sub:'高风险 · 悟性 · 寿元紊乱', text:'碎片融进掌心，无数画面在识海里炸开。你看见了过去的自己，也看见了几条没有走的路。醒来时，你的鬓角白了几缕。', r:{ins:5, life:3, curse:8, heart:3}, echo:'relic'},
  {realmMin:2, tags:['reborn','fate'], weight:12}
);
A('forbidden','fb_grave_keeper','守墓人',
  '禁区边缘的小屋前坐着一个守墓人，他正用一块旧布擦拭一盏青铜灯。灯芯很小，却照得周围一片温暖。',
  {label:'陪他坐一会儿，听他讲禁区里的旧事', sub:'悟性 · 善缘', text:'守墓人讲了一夜，讲那些进去再没出来的人，也讲禁区深处那株会发光的神药。天亮时，他把一盏小灯递给你：「拿着，雾里能用。」', r:{good:6, ins:2, bag:{jade:1}}, echo:'debt'},
  {label:'趁他不备，夺走那盏青铜灯', sub:'高风险 · 青铜灯 · 旧怨', text:'你一把抢过灯，转身就跑。身后传来守墓人苍老而平静的声音：「你拿得走灯，拿不走灯里的东西。」', r:{st:120, bag:{jade:2}, heart:6, curse:4}, echo:'grudge'},
  {weight:11}
);
A('forbidden','fb_reincarnation_sea','轮回海',
  '一片漆黑的海出现在禁区中央，海面没有一丝波纹，却倒映着无数张面孔，有熟悉的，也有陌生的。',
  {label:'站在海边，静静看着那些面孔', sub:'悟性 · 轮回感悟', text:'你在海边站了很久，看见许多不属于自己的记忆。离开时，你心里多了一句说不清的话，像是在提醒你什么。', r:{ins:3, unlock:'ming'}, echo:'memory'},
  {label:'跃入海中，去触碰那些前世的记忆', sub:'高风险 · 宿慧 · 道伤', text:'海水冷得像刀，你在其中看见了自己的一世又一世。等你挣扎着爬上岸，脑子里多了许多零碎的画面，也多了几分说不清的疲惫。', r:{ins:5, life:4, curse:8, wound:{name:'轮回潮伤', penalty:4}}, echo:'relic'},
  {realmMin:3, tags:['reborn','fate'], weight:12}
);
A('forbidden','fb_longevity_disaster','长生祸',
  '禁区深处传来钟声，一声比一声沉。有个声音在你心里说：长生本就是逆天而行，你拿什么去换？',
  {label:'守住道心，不去听那声音', sub:'稳妥 · 心魔 -', text:'你闭上眼，把杂念一点点压下去。钟声渐渐远了，你的心却比来时更静。', r:{heart:-6, ins:1}, echo:'debt'},
  {label:'顺着钟声走下去，看看长生的代价究竟是什么', sub:'高风险 · 寿元 · 悟性', text:'你在禁区深处看见一座石碑，碑上刻满了名字，每一个名字后面都标着他们为长生付出的代价。你在碑前站了很久。', r:{ins:4, life:3, curse:7, heart:2}, echo:'memory'},
  {remainMax:15, tags:['life'], weight:14}
);
A('forbidden','fb_heart_demon','禁区心魔',
  '灰雾里慢慢走出一个与你长得一模一样的人，它笑着问你：「你活得这么累，到底图什么？」',
  {label:'盘膝坐下，直面心魔', sub:'道心 · 心魔 -', text:'你没有回答，只是看着它。它说了很多，从你的恐惧说到你的不甘。听到最后，你忽然笑了，它的身影也跟着淡了。', r:{heart:-8, ins:2}, echo:'debt'},
  {label:'把心魔吞掉，化为自己的修为', sub:'高风险 · 修为 · 心魔 +', text:'你张开识海把心魔吞下，修为暴涨，可那张与你一样的脸却在你识海深处留了下来，偶尔会替你做决定。', r:{qi:0.25, atk:8, heart:10, curse:4}, echo:'relic'},
  {tags:['dao','demon'], weight:13}
);

/* ---- 仙域古路 15 篇 ---- */
A('xianyu','xy_battlefield','仙古战场',
  '荒原上插着无数断裂的仙兵，风一吹便发出金铁交鸣。半截残破的战旗还立在土里，上面绣着一个早已失传的仙门徽记。',
  {label:'在战场边缘祭奠一番，再捡些残兵', sub:'善缘 · 灵材', text:'你点了一炷香，然后捡了几块还算完整的仙兵碎片。离开时，风里的呜咽声似乎轻了些。', r:{good:5, bag:{ore:3}}, echo:'debt'},
  {label:'深入战场中心，寻找仙王遗留的兵器', sub:'高风险 · 仙兵 · 战意反噬', text:'战场中心的战意几乎凝成实质，你每走一步都像扛着一座山。最终你从土里拔出一截断剑，也吐出一口鲜血。', r:{st:160, atk:12, curse:5, wound:{name:'战意反噬', penalty:4}}, echo:'relic'},
  {loc:['xiangu_zhanchang'], weight:14}
);
A('xianyu','xy_palace_ruin','仙庭遗迹',
  '一座残破的仙庭悬在云海之上，白玉台阶断了大半，殿门却还半开着，里面隐约有仙乐飘出。',
  {label:'只在外殿看看，不往深处走', sub:'稳妥 · 悟性', text:'你在外殿转了一圈，从残破的壁画上看出几分仙庭旧日的模样。殿门深处有光，但你没有进去。', r:{ins:2, bag:{jade:1}}, echo:'debt'},
  {label:'穿过殿门，去内殿看看仙庭究竟藏着什么', sub:'高风险 · 仙缘 · 禁制', text:'内殿的禁制比想象中更厉害，你被一道金光扫中，半边身子都麻了。可你也从供台上拿到了一枚还带着温热的玉简。', r:{st:180, ins:4, bag:{jade:2}, curse:6, wound:{name:'仙禁灼脉', penalty:4}}, echo:'relic'},
  {loc:['xianting_yiji'], realmMin:3, weight:14}
);
A('xianyu','xy_immortal_gate','仙门',
  '云海尽头立着一座白玉仙门，门扉紧闭，门上刻着八个古字：「仙路无涯，回头是岸。」',
  {label:'在门前叩首，恭敬问路', sub:'稳妥 · 悟性', text:'你叩了三下，门内传来一声轻叹，随后一缕仙光落在你眉心。门没有开，你却觉得前路清明了许多。', r:{ins:3, good:3}, echo:'debt'},
  {label:'运起全身修为，强行推门', sub:'高风险 · 仙缘 · 反噬', text:'仙门纹丝不动，反震之力却把你震出数丈。你抹去嘴角血迹，再次上前，这一次门缝里透出了一线金光。', r:{st:120, ins:4, life:3, curse:6, wound:{name:'仙门反震', penalty:4}}, echo:'relic'},
  {realmMin:3, weight:13}
);
A('xianyu','xy_residual_soul','古仙残念',
  '一尊半透明的古仙虚影盘坐在星空中，它睁开眼，看了你很久：「后来者，你可愿听我一言？」',
  {label:'恭敬坐下，听古仙讲道', sub:'悟性 · 道心', text:'古仙讲了很久，从天地初开讲到仙路断绝。你听得如痴如醉，醒来时，虚影已经散了，只剩膝前一枚玉简。', r:{ins:4, bag:{jade:1}}, echo:'debt'},
  {label:'趁古仙残念虚弱，出手吞掉它', sub:'高风险 · 仙道记忆 · 心魔', text:'你突然出手，古仙虚影微微一怔，随即苦笑：「贪念至此，也罢。」它的记忆涌入你的识海，其中夹杂着不属于你的情绪。', r:{ins:5, atk:10, heart:10, curse:5}, echo:'grudge'},
  {realmMin:2, tags:['demon'], weight:12}
);
A('xianyu','xy_herb_garden','仙药园',
  '残破的仙庭后院竟还保留着一小片药园，几株仙药在石缝里顽强地活着，叶片上流转着淡淡神光。',
  {label:'只采一株，剩下的留给后来人', sub:'稳妥 · 延寿仙药', text:'你小心采下一株仙药，又把药园的栅栏重新扶好。离开时，药园里飘来一阵若有若无的清香。', r:{life:5, bag:{herb:3}, good:5}, echo:'debt'},
  {label:'把整片药园连根拔起，一株不留', sub:'高风险 · 大量仙药 · 道伤', text:'你采得正欢，药园地底的守园禁制忽然发动。你护着怀里的仙药冲出禁制，后背却被灼出一片焦痕。', r:{life:9, bag:{herb:6, jade:2}, curse:8, heart:4, wound:{name:'药园禁制', penalty:4}}, echo:'relic'},
  {tags:['life','craft'], weight:13}
);
A('xianyu','xy_heavenly_soldier','天兵残躯',
  '一具身穿金甲的天兵残躯倒在仙路旁，甲胄已经碎裂，手中的长戟却还握得很紧。',
  {label:'替它把长戟放平，收殓残躯', sub:'善缘 · 心魔 -', text:'你费了半日才把长戟从它手中取下，又在旁边挖了个坑，把残躯和甲胄一并埋好。埋完时，你心里竟有些沉甸甸的。', r:{good:10, heart:-5, ins:1}, echo:'debt'},
  {label:'拆下它身上的金甲碎片，炼成自己的护具', sub:'高风险 · 金甲碎片 · 战意侵心', text:'你刚拆下第一块甲片，天兵残躯的手指忽然动了一下。你急忙退开，怀里的甲片却已经沾上了一股冰冷的战意。', r:{atk:10, hp:40, bag:{ore:3}, heart:5, curse:4}, echo:'relic'},
  {tags:['craft','body'], weight:12}
);
A('xianyu','xy_emperor_blood','帝血池',
  '仙路深处有一方血池，池水呈暗金色，明明已经过了无尽岁月，却还在微微沸腾。',
  {label:'舀一瓢血水，小心炼化', sub:'稳妥 · 气血 · 攻击', text:'你舀了一瓢血水，以真元包裹着一点点炼化。血水入体，你的骨骼都像被重锤敲打过一遍，气血却厚实了许多。', r:{hp:70, atk:6, heart:2}, echo:'debt'},
  {label:'直接跃入血池，把整池帝血都吸进体内', sub:'极高风险 · 大幅强化 · 道伤', text:'血池在你跃入的瞬间沸腾起来，磅礴帝血冲进经脉。你感到自己快要被撑爆，拼着最后一丝清明爬出池子，浑身都裂开了血口。', r:{hp:160, atk:18, curse:12, heart:6, wound:{name:'帝血冲脉', penalty:6}}, echo:'relic'},
  {realmMin:3, tags:['blood','body','shenti'], weight:14}
);
A('xianyu','xy_ascension_altar','飞升台',
  '一座古老的飞升台立在云端，台面上刻着无数名字，有些名字还亮着微光，有些早已黯淡。',
  {label:'站在台下，瞻仰那些曾经飞升的名字', sub:'悟性 · 道心', text:'你一个个名字看过去，想象他们站在这里时的心情。看完了，你对着飞升台深深一拜。', r:{ins:3, heart:-3}, echo:'debt'},
  {label:'踏上飞升台，感受一次天劫的威压', sub:'高风险 · 渡劫感悟 · 道伤', text:'你刚踏上台阶，头顶便有劫云汇聚。虽然没有真正降下雷劫，那股威压仍把你压得跪倒在地，七窍都渗出血丝。', r:{ins:5, breakBonus:0, life:4, curse:8, wound:{name:'劫压伤魂', penalty:5}}, echo:'relic'},
  {realmMin:3, weight:13}
);
A('xianyu','xy_tribulation_cloud','劫云',
  '仙路上空聚着一团紫色劫云，云中雷光翻滚，却迟迟没有落下。',
  {label:'避开劫云，等它散去', sub:'稳妥 · 悟性', text:'你退到远处等了半日，劫云终于缓缓散去。看着雷光消失的方向，你对天劫的形态多了几分认识。', r:{ins:2}, echo:'debt'},
  {label:'迎着劫云冲上去，借雷劫淬炼肉身', sub:'高风险 · 气血 · 道伤', text:'你冲进劫云，第一道雷就把你劈得皮开肉绽。你咬牙撑过三道，浑身焦黑地落下来，气血却比从前强了不止一筹。', r:{hp:100, atk:10, curse:7, wound:{name:'劫雷灼体', penalty:5}}, echo:'relic'},
  {realmMin:3, tags:['shenti','body'], weight:12}
);
A('xianyu','xy_immortal_bell','仙钟',
  '一口巨大的青铜仙钟悬在仙路尽头，钟身上刻满了看不懂的仙文。风一吹，钟便自己响了一声。',
  {label:'站在钟下，闭眼听钟声', sub:'悟性 · 心魔 -', text:'钟声一声接一声，像在洗刷你心里的杂念。听到第九声时，你睁开眼，觉得整个人都轻了些。', r:{ins:3, heart:-5}, echo:'debt'},
  {label:'运起真元，亲手敲响那口仙钟', sub:'高风险 · 仙钟认可 · 反噬', text:'你一拳砸在钟面上，钟声如潮水般荡开。你的耳膜一阵剧痛，可钟声里似乎夹着一道古老的道音，钻进了你的识海。', r:{ins:5, st:120, curse:6, wound:{name:'钟波震魂', penalty:4}}, echo:'relic'},
  {realmMin:3, tags:['dao'], weight:12}
);
A('xianyu','xy_wang_scripture','仙王法残篇',
  '一块巨大的石碑立在仙路中央，碑上刻着半篇仙王法，字迹苍劲，每一笔都像要破石而出。',
  {label:'盘坐碑前，一句一句参悟', sub:'悟性 · 稳妥', text:'你参悟了七日，只悟出前三句，却已觉得经脉里多了一股说不清的力量。', r:{ins:4, qi:0.12}, echo:'debt'},
  {label:'以神魂临摹碑文，把仙王法刻进识海', sub:'高风险 · 仙王法 · 神魂损伤', text:'你以神魂一笔一划临摹碑文，每临摹一字，识海便震一下。刻到第七字时，你鼻血长流，却也把仙王法的起手式记了下来。', r:{ins:5, atk:12, curse:7, wound:{name:'碑文伤神', penalty:4}}, echo:'relic'},
  {realmMin:3, tags:['dao','eye'], weight:13}
);
A('xianyu','xy_road_rival','仙路争锋',
  '仙路狭窄，前方一个白衣修士正背对着你缓步而行。他头也不回地说：「这条路的机缘，我先看见的。」',
  {label:'退让一步，另寻他路', sub:'稳妥 · 悟性', text:'你没有与他争执，转身走了另一条岔路。虽然绕了远路，却在一处石壁上看到了意外的刻字。', r:{ins:2, good:2}, echo:'debt'},
  {label:'拔剑向前，与他争一争这条仙路', sub:'高风险 · 灵石 · 旧怨', text:'白衣修士回头看了你一眼，剑已出鞘。你们在仙路上交手数十招，最终他退了一步，把前方的机缘让给了你。', r:{st:160, atk:10, heart:3, ins:2}, echo:'grudge'},
  {realmMin:3, weight:12}
);
A('xianyu','xy_ask_dao','问道石',
  '一块平平无奇的青石立在路边，石上刻着两个大字：「问心」。有个老修士坐在石前，已经坐了很久。',
  {label:'在青石前坐下，问问自己的道心', sub:'道心 · 心魔 -', text:'你闭上眼，把这一世的取舍在心里过了一遍。有些事你做得问心无愧，有些事却还欠着一句交代。', r:{heart:-6, ins:2}, echo:'debt'},
  {label:'以寿元为代价，向青石问一条捷径', sub:'高风险 · 悟性 · 折寿', text:'青石亮起一行小字，告诉你一条通往仙路深处的捷径。你记下路线，也感到自己的寿元被抽走了一截。', r:{ins:4, life:-3, curse:6, unlock:'travel'}, echo:'relic'},
  {realmMin:2, tags:['dao','reborn'], weight:12}
);
A('xianyu','xy_immortal_spring','仙泉',
  '一汪仙泉从石缝里涌出，泉水清澈见底，喝一口便觉浑身毛孔都舒展开来。',
  {label:'用玉瓶装些泉水带走', sub:'稳妥 · 延寿 · 灵石', text:'你装了满满一瓶仙泉，又在泉边洗了把脸。离开时，你觉得连日赶路的疲惫都散了大半。', r:{life:3, bag:{jade:1}, st:60}, echo:'debt'},
  {label:'趴在泉边，把整张脸埋进泉水里痛饮', sub:'高风险 · 大幅延寿 · 寒气入体', text:'仙泉入腹，一股清凉之意瞬间流遍四肢百骸。可泉水太寒，你喝得太急，经脉里结了一层薄霜。', r:{life:7, curse:6, wound:{name:'仙泉寒毒', penalty:4}}, echo:'relic'},
  {tags:['life'], weight:12}
);
A('xianyu','xy_end_of_road','仙路尽头',
  '仙路走到尽头，前方是一片茫茫云海。云海深处似乎有一座桥，又似乎什么都没有。',
  {label:'在路边坐下，回头看看走过的路', sub:'悟性 · 道心', text:'你回头望去，来路已经隐在云雾里。你想起很多人、很多事，忽然明白自己为什么要走到这里。', r:{ins:4, heart:-4}, echo:'debt'},
  {label:'踏云向前，看看云海深处究竟有什么', sub:'极高风险 · 仙缘 · 未知', text:'你踏出一步，脚下云海翻涌。不知走了多久，你看见云海深处有一道模糊的门影。等你再眨眼，门影已经消失，只留下满身风霜。', r:{ins:6, life:6, curse:9, heart:3, wound:{name:'云海迷途', penalty:5}}, echo:'relic'},
  {realmMin:4, weight:14}
);

/* 内容管线：构建期把 content/events/*.json 注入 CY_CONTENT；有外置内容时以外置池为准。 */
(function loadExternalAtlas(){
  const ext = window.CY_CONTENT && Array.isArray(window.CY_CONTENT.events) ? window.CY_CONTENT.events : null;
  if(!ext || !ext.length) return;
  ATLAS_EVENTS.length = 0;
  ext.forEach(raw => {
    if(!raw || !raw.id) return;
    const ev = jsonClone(raw);
    if(ev.safe && !ev.safe.key) ev.safe.key = 'safe';
    if(ev.bold && !ev.bold.key) ev.bold.key = 'bold';
    ATLAS_EVENTS.push(ev);
  });
})();

const ATLAS_INDEX = {};
ATLAS_EVENTS.forEach(e => { ATLAS_INDEX[e.id] = e; });

function seasonOf(s){
  s = s || state;
  const wm = nowMonth(s);
  const m = ((wm - 1) % 12) + 1;
  if(m <= 3) return {id:'spring', name:'春'};
  if(m <= 6) return {id:'summer', name:'夏'};
  if(m <= 9) return {id:'autumn', name:'秋'};
  return {id:'winter', name:'冬'};
}

function currentRegion(s){
  s = s || state;
  let loc = {};
  try { loc = V3.getLoc(s.currentLoc) || {}; } catch(_){}
  if(/jindi|gukuang|gumu|forbidden/i.test(loc.id || '')) return 'forbidden';
  if(['dahuang','sanqian','beidou','forbidden','xianyu'].includes(loc.region)) return loc.region;
  const realm = s.realm || 0;
  if(realm >= 4) return 'xianyu';
  if(realm >= 3) return 'beidou';
  if(realm >= 2) return 'sanqian';
  return 'dahuang';
}

function atlasWeight(ev, s){
  if(!ev) return 0;
  let w = ev.weight || 10;
  if(ev.region === currentRegion(s)) w *= 3.2; else w *= 0.35;
  if(ev.loc && ev.loc.includes(s.currentLoc)) w *= 2.6;
  const season = seasonOf(s).id;
  if(ev.season === season) w *= 1.8;
  if(ev.realmMin !== undefined){
    if((s.realm || 0) >= ev.realmMin) w *= 1.5; else w *= 0.12;
  }
  if(ev.realmMax !== undefined && (s.realm || 0) > ev.realmMax) w *= 0.4;
  if(ev.remainMax !== undefined && lifeData(s).rem <= ev.remainMax) w *= 2.2;
  if(ev.tags && ev.tags.length && T){
    const hit = ev.tags.some(t => T.hasTag(s, t));
    w *= hit ? 1.9 : 0.85;
  }
  return Math.max(0.05, w);
}

function pickAtlasEvent(s, opts){
  s = s || state;
  opts = opts || {};
  const p = ensureP(s);
  const recent = (p.atlas.recent || []).slice(0, 3);
  const wm = nowMonth(s);
  let pool = ATLAS_EVENTS.filter(e => !opts.region || e.region === opts.region);
  if(!pool.length) pool = ATLAS_EVENTS;
  const weighted = [];
  let total = 0;
  for(const ev of pool){
    let w = atlasWeight(ev, s);
    if(recent.includes(ev.id)) w *= 0.18;
    const seen = p.atlas.seen && p.atlas.seen[ev.id];
    if(seen && seen.lastAt && (wm - seen.lastAt) < 18) w *= 0.04;
    if(seen && (seen.count || 0) >= 2) w *= 0.5;
    if(p.meta && p.meta.seenEvents && p.meta.seenEvents[ev.id]) w *= 0.78;
    if(w <= 0) continue;
    total += w; weighted.push([ev, w]);
  }
  if(!weighted.length) return ATLAS_EVENTS[0];
  let roll = Math.random() * total;
  for(const [ev, w] of weighted){
    roll -= w;
    if(roll <= 0) return ev;
  }
  return weighted[weighted.length - 1][0];
}

const LIFE_REVISIT_OPENINGS = [
  '你走到这里时，忽然生出一种说不清的熟悉感——仿佛在很久以前，你也曾站在同样的风口。',
  '这条路你前世走过。石阶上的青苔、路边的野草，连风声都似曾相识。',
  '梦里的碎片忽然对上了眼前的景致。你记得自己没有来过，可你的魂魄记得。',
  '冥冥中像有一只手把你推到这里。旧事换了副面孔，又一次摆在你面前。'
];
const LIFE_REVISIT_ENDINGS = [
  '只是这一世，你已经不是当年那个人了。',
  '同样的岔路，这一次你想走出一条不一样的路。',
  '风把旧事吹散，又把新的选择递到你手里。',
  '你笑了笑：原来所谓轮回，就是把同一道题再做一遍。'
];

function pickReunionNpc(s, ev){
  if(!s || !ev || ev.noNpc) return null;
  const list = (s.npcs || []).filter(n => n.alive && !n.grudgesPlayer && (n.storyKey || (n.favor || 0) >= 25));
  if(!list.length) return null;
  list.sort((a,b) => (b.storyKey ? 1 : 0) - (a.storyKey ? 1 : 0) || (b.favor || 0) - (a.favor || 0));
  return list[0];
}

function applyAtlasReward(r, mult, gains){
  r = r || {};
  if(r.st){ const v = Math.max(1, Math.round(r.st * mult)); earnStones(v); gains.push('灵石 +' + v); }
  if(r.qi){ const q = Math.round(qiMax() * r.qi * mult); addQi(q); gains.push('修为 +' + F(q)); }
  if(r.ins){ const v = Math.max(1, Math.round(r.ins * mult)); const vv = S.ensureV34(state); vv.insight = Math.min(60, (vv.insight || 0) + v); gains.push('悟性 +' + v); }
  if(r.good){ const v = Math.max(1, Math.round(r.good * mult)); state.karma = state.karma || {good:0, insight:0}; state.karma.good = (state.karma.good || 0) + v; gains.push('善缘 +' + v); }
  if(r.heart){ const v = Math.round(r.heart * mult); state.heartDemon = Math.max(0, Math.min(100, (state.heartDemon || 0) + v)); gains.push('心魔 ' + (v > 0 ? '+' : '') + v); }
  if(r.life){ const v = Math.round(r.life * mult); state.lifespanBonusYears = (state.lifespanBonusYears || 0) + v; gains.push('寿元上限 ' + (v > 0 ? '+' : '') + v + ' 年'); }
  if(r.curse){ const v = Math.max(1, Math.round(r.curse * mult)); state.curseLifeMonths = (state.curseLifeMonths || 0) + v; gains.push('岁月诅咒 +' + v + ' 月'); }
  if(r.atk){ const v = Math.round(r.atk * mult); state.permaAtk = (state.permaAtk || 0) + v; gains.push('永久攻击 +' + v); }
  if(r.hp){ const v = Math.round(r.hp * mult); state.permaHp = (state.permaHp || 0) + v; gains.push('气血上限 +' + v); }
  if(r.ess){ const v = Math.max(1, Math.round(r.ess * mult)); const vv = S.ensureV34(state); vv.essence = (vv.essence || 0) + v; gains.push('宝术精元 +' + v); }
  if(r.bag){
    for(const [k, n] of Object.entries(r.bag)){
      if(!n) continue;
      const v = Math.max(1, Math.round(n * mult));
      bagAdd(k, v);
      const nm = (typeof MATS !== 'undefined' && MATS[k] && MATS[k].name) || (typeof PILLS !== 'undefined' && PILLS[k] && PILLS[k].name) || k;
      gains.push(nm + ' ×' + v);
    }
  }
  if(r.unlock){ try { if(D.unlockFeature(r.unlock, '命途奇遇')) gains.push('解锁新玩法线索'); } catch(_){} }
  if(r.wound){
    const w = {name:r.wound.name || '道伤', desc:r.wound.desc || '激战留下的暗伤', lifePenaltyMonths:r.wound.penalty || 4, at:nowMonth(state)};
    ensureP(state).combat.wounds.push(w);
    state.curseLifeMonths = (state.curseLifeMonths || 0) + w.lifePenaltyMonths;
    gains.push('新增道伤：' + w.name);
  }
}

function resolveAtlasChoice(ev, variant, upgraded, npc){
  const c = ev[variant] || ev.safe;
  const p = ensureP(state);
  const gains = [];
  const mult = upgraded ? 1.5 : 1;
  applyAtlasReward(c.r, mult, gains);
  let text = c.text || '你在风里站了很久，最终做出了自己的选择。';
  if(upgraded && text.indexOf('【旧事再临】') !== 0) text = '【旧事再临】' + (ev.upgrade || '同样的风，同样的岔路，只是这一次你已不是当年的自己。') + '\n\n' + text;
  if(c.extra) text += '\n\n' + c.extra;
  if(npc && c.favor){ npc.favor = clamp((npc.favor || 0) + c.favor, -100, 100); gains.push(npc.name + '好感 +' + c.favor); }
  try {
    D.pushBookEntry(state, {type:'atlas', title:ev.title, choice:c.label, text, summary:(c.sub || '').slice(0, 44), gains:gains.slice(0, 5)});
  } catch(_){}
  p.atlas.lastSurpriseBook = (state.mingTu && state.mingTu.book ? state.mingTu.book.length : 0);
  p.meta.scenes['atlas_' + ev.id] = ev.title;
  syncCollections(state);
  evaluateV5Endings(state);
  unlockV5Achievements(state);
  callSave();
  safeSound(variant === 'bold' ? 'echo' : 'success');
  return {text, gains};
}

function buildAtlasScene(eventOrId, fixedId, opts){
  opts = opts || {};
  let ev = null;
  if(eventOrId && typeof eventOrId === 'object') ev = eventOrId;
  else if(eventOrId) ev = ATLAS_INDEX[eventOrId] || null;
  if(!ev) ev = pickAtlasEvent(state, opts);
  if(!ev) return null;
  const p = ensureP(state);
  const seen = p.atlas.seen[ev.id];
  const upgraded = opts.upgraded !== undefined ? !!opts.upgraded : !!(seen && seen.count >= 1);
  const lifeSeen = (p.meta.seenEvents && p.meta.seenEvents[ev.id]) || 0;
  const id = fixedId || ('v5_atlas_' + ev.id + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e4));
  let npc = null;
  if(opts.npcId) npc = (state.npcs || []).find(n => n.id === opts.npcId && n.alive) || null;
  else if(!opts.noNpc) npc = pickReunionNpc(state, ev);
  let text = ev.text;
  if(upgraded) text = (ev.upgrade ? '【旧事再临】' + ev.upgrade : '【旧事再临】你以为这段往事早已过去，没想到同样的岔路又出现在眼前。') + '\n\n' + text;
  else if(lifeSeen >= 1){
    const seed = hashStr(ev.id + '|' + (state.lifeId || state.reincarnations || 0) + '|' + nowMonth(state) + '|' + lifeSeen);
    text = '【再世重游】' + LIFE_REVISIT_OPENINGS[seed % LIFE_REVISIT_OPENINGS.length] + '\n\n' + text + '\n\n' + LIFE_REVISIT_ENDINGS[(seed >>> 3) % LIFE_REVISIT_ENDINGS.length];
  }
  const season = seasonOf(state);
  if(ev.season && ev.season === season.id) text += `\n\n${season.name}风正紧，天地间的气息与这段旧事隐隐相合。`;
  const mkChoice = c => ({
    label:c.label, sub:c.sub || '', months:c.months || (upgraded ? 2 : 1),
    _echo:c.echo ? {type:c.echo, item:c.item || ''} : undefined,
    _noEcho:!!c.noEcho,
    run(){ return resolveAtlasChoice(ev, c.key, upgraded, npc); }
  });
  const choices = [mkChoice(ev.safe), mkChoice(ev.bold)];
  if(npc && !opts.noNpc){
    choices.push({
      label:`故人重逢 · 邀${npc.name}并肩而行`, sub:'旧识相助 · 好感与见闻', months:1, _noEcho:true,
      run(){
        const r = reunionNpc(npc.id);
        if(r && r.ok) return {text:r.text, gains:r.gains || []};
        return {text:'故人已不在原地，只剩风穿过空荡的山道。', gains:[]};
      }
    });
  }
  if(!opts.replay){
    p.atlas.seen[ev.id] = {count:(seen ? seen.count : 0) + 1, upgraded, lastAt:nowMonth(state), title:ev.title};
    p.atlas.recent = [ev.id].concat((p.atlas.recent || []).filter(x => x !== ev.id)).slice(0, 12);
    p.atlas.lastSurpriseBook = (state.mingTu && state.mingTu.book ? state.mingTu.book.length : 0);
    p.meta.seenEvents = p.meta.seenEvents || {};
    p.meta.seenEvents[ev.id] = (p.meta.seenEvents[ev.id] || 0) + 1;
  }
  p.meta.scenes['atlas_' + ev.id] = ev.title;
  return {
    id, title:ev.title, tag:'五域奇遇 · ' + (ATLAS_REGION_NAMES[ev.region] || '江湖'), text, choices,
    repeatable:false,
    _replay:{kind:'v5Atlas', eventId:ev.id, upgraded, npcId:npc ? npc.id : null, id}
  };
}

function buildContextual(s){
  s = s || state;
  if(!s || !s.created) return null;
  const p = ensureP(s);
  const ev = pickAtlasEvent(s, {contextual:true});
  if(!ev) return null;
  const sc = buildAtlasScene(ev, null, {contextual:true});
  if(sc) p.atlas.lastSurpriseBook = (s.mingTu && s.mingTu.book ? s.mingTu.book.length : 0);
  return sc;
}

function shouldForceAtlas(s){
  s = s || state;
  if(!s || !s.created || !s.mortalV4) return false;
  const p = ensureP(s);
  const bookLen = (s.mingTu && s.mingTu.book ? s.mingTu.book.length : 0);
  if(p.atlas.lastSurpriseBook < 0){ p.atlas.lastSurpriseBook = bookLen; return false; }
  const gap = bookLen - p.atlas.lastSurpriseBook;
  if(gap >= 3) return true;
  return gap >= 2 && Math.random() < 0.6;
}

window.V5EventAtlas = {
  EVENTS: ATLAS_EVENTS,
  REGIONS: ATLAS_REGION_NAMES,
  INDEX: ATLAS_INDEX,
  seasonOf, currentRegion, atlasWeight, pickAtlasEvent, pickReunionNpc,
  buildScene: buildAtlasScene, buildContextual, shouldForce: shouldForceAtlas,
  eventCount: () => ATLAS_EVENTS.length,
  count: ATLAS_EVENTS.length
};
D.registerSceneFactory('v5Atlas', meta => buildAtlasScene(meta.eventId, meta.id, {upgraded:meta.upgraded, npcId:meta.npcId, replay:true}));

/* ==================== 十、视听、设置与每日天机 ==================== */

let v5AudioCtx = null;
let currentLifeCard = null;

function safeToast(msg){
  try { if(typeof toast === 'function') toast(String(msg || '')); } catch(_){}
}

function reduceMotionEnabled(){
  const p = state && state.v5plus && state.v5plus.ui;
  if(p && p.reduceMotion) return true;
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch(_) { return false; }
}

function applyUiPrefs(){
  if(typeof document === 'undefined' || !document.body) return;
  const ui = (state && state.v5plus && state.v5plus.ui) || {fontScale:'normal', eyeCare:false, reduceMotion:false, vibration:true};
  const cls = document.body.classList;
  cls.toggle('v5-font-large', ui.fontScale === 'large');
  cls.toggle('v5-font-xlarge', ui.fontScale === 'xlarge');
  cls.toggle('v5-eyecare', !!ui.eyeCare);
  cls.toggle('v5-reduce-motion', !!ui.reduceMotion);
  try { document.documentElement.style.setProperty('--v5-font-scale', ui.fontScale === 'xlarge' ? '1.18' : ui.fontScale === 'large' ? '1.09' : '1'); } catch(_){}
}

function vibrate(kind){
  try {
    if(!state || !state.created) return;
    const ui = state.v5plus && state.v5plus.ui;
    if(ui && ui.vibration === false) return;
    if(reduceMotionEnabled()) return;
    if(!navigator || typeof navigator.vibrate !== 'function') return;
    const patterns = {
      tap:[12], hit:[22, 24, 30], break:[18, 28, 46], death:[55, 40, 95],
      cut:[10, 18, 16], up:[14, 20, 26], down:[28, 26], awaken:[18, 30, 22, 44],
      echo:[20, 32, 20], battle:[16, 24, 16]
    };
    navigator.vibrate(patterns[kind] || patterns.tap);
  } catch(_){}
}

function ensureAudioCtx(){
  try {
    if(!v5AudioCtx){
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if(!Ctx) return null;
      v5AudioCtx = new Ctx();
    }
    if(v5AudioCtx.state === 'suspended') v5AudioCtx.resume().catch(()=>{});
    return v5AudioCtx;
  } catch(_) { return null; }
}

function playSynth(kind){
  const ctx = ensureAudioCtx();
  if(!ctx) return;
  const now = ctx.currentTime;
  const maps = {
    tap:{notes:[440], type:'sine', dur:.12, gain:.045, gap:.05},
    success:{notes:[523,659,784], type:'sine', dur:.22, gain:.055, gap:.085},
    hit:{notes:[170,115], type:'triangle', dur:.14, gain:.07, gap:.04},
    break:{notes:[392,523,659,1046], type:'sine', dur:.26, gain:.06, gap:.085},
    up:{notes:[659,880], type:'sine', dur:.2, gain:.05, gap:.07},
    down:{notes:[392,294], type:'triangle', dur:.22, gain:.05, gap:.08},
    death:{notes:[220,196,147,110], type:'sine', dur:.42, gain:.065, gap:.16},
    awaken:{notes:[262,330,392,523,659], type:'triangle', dur:.32, gain:.055, gap:.11},
    echo:{notes:[330,440,330,523], type:'sine', dur:.3, gain:.05, gap:.12},
    battle:{notes:[196,294,392], type:'triangle', dur:.18, gain:.06, gap:.07},
    tribulation:{notes:[98,130,196,392,784], type:'sawtooth', dur:.38, gain:.05, gap:.11},
    cut:{notes:[523,784,1046,1318], type:'sine', dur:.3, gain:.06, gap:.09}
  };
  const cfg = maps[kind] || maps.tap;
  cfg.notes.forEach((freq, i) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * cfg.gap;
      osc.type = cfg.type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(cfg.gain, t + .018);
      gain.gain.exponentialRampToValueAtTime(.0001, t + cfg.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + cfg.dur + .03);
    } catch(_){}
  });
  if(kind === 'hit' || kind === 'tribulation'){
    try {
      const len = Math.floor(ctx.sampleRate * .12);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for(let i=0;i<len;i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) * .18;
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = kind === 'tribulation' ? .09 : .05;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    } catch(_){}
  }
}

try {
  window.sound = function(kind){
    if(!state || state.soundOn === false) return;
    playSynth(kind || 'tap');
  };
  sound = window.sound;
} catch(_){}

function showCinematic(kind, title, sub){
  if(reduceMotionEnabled()) return;
  const labels = {
    break:{glyph:'破', title:title || '破境功成', sub:sub || '道基重铸，霞光垂落'},
    tribulation:{glyph:'劫', title:title || '九霄雷劫', sub:sub || '万道雷霆，见证真章'},
    death:{glyph:'逝', title:title || '命火熄灭', sub:sub || '一生功过，尽归尘土'},
    cut:{glyph:'涨', title:title || '一刀切涨', sub:sub || '石破天惊，灵源现世'},
    awaken:{glyph:'觉', title:title || '天赋觉醒', sub:sub || '道途另开一脉'},
    echo:{glyph:'因', title:title || '旧事回响', sub:sub || '隔世因缘，今日相逢'}
  };
  const cfg = labels[kind] || labels.break;
  const el = document.createElement('div');
  el.className = 'v5plus-cinema v5plus-cinema-' + kind;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="v5plus-cinema-veil"></div><div class="v5plus-cinema-core"><div class="v5plus-cinema-glyph">${E(cfg.glyph)}</div><div class="v5plus-cinema-title">${E(cfg.title)}</div><div class="v5plus-cinema-sub">${E(cfg.sub)}</div></div><div class="v5plus-cinema-sparks">${Array.from({length:14},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${.15+(i%5)*.07}s;--r:${(i*53)%360}deg"></i>`).join('')}</div>`;
  document.body.appendChild(el);
  setTimeout(()=>{ try { el.remove(); } catch(_){} }, 1850);
  vibrate(kind === 'tribulation' || kind === 'death' ? 'death' : kind);
}

const DAILY_ORACLES = [
  {title:'紫气东来', verse:'云开见月，旧路忽生新芽。', advice:'今日宜主动赴一场约，久未联系的人会带来消息。', reward:{stones:36, insight:1}},
  {title:'静水流深', verse:'不争一时之先，反得半日清闲。', advice:'宜调息、读书、整理行囊，急事反而要缓做。', reward:{stones:28, insight:2}},
  {title:'金风玉露', verse:'有客自远方来，携一段旧闻。', advice:'宜去茶肆或故人处走动，重逢之喜藏在寻常话里。', reward:{stones:42, good:3}},
  {title:'星火燎原', verse:'微光虽小，照见前路三尺。', advice:'宜推进一门手艺，不必求快，今日的积累会在日后回响。', reward:{stones:30, item:'herb', n:2}},
  {title:'山雨欲来', verse:'云脚低垂，且收锋芒。', advice:'不宜逞强斗狠，留一分余地便是留一线生机。', reward:{stones:24, insight:1, good:2}},
  {title:'石中藏玉', verse:'看似顽石，剖开方见温润。', advice:'宜留意不起眼的旧物与陌生人，机缘常藏在尘埃里。', reward:{stones:48, item:'jade', n:1}},
  {title:'月满则亏', verse:'盛时须记退步，满处要留三分。', advice:'今日得财莫尽取，分出一点善意，来日自有回响。', reward:{stones:55, good:4}},
  {title:'枯木逢春', verse:'旧枝未必无用，春风一到便回青。', advice:'宜探访故人、修补旧怨，曾经断掉的一线缘分或可重续。', reward:{stones:32, insight:2, good:2}},
  {title:'剑鸣匣中', verse:'锋芒未出，已有龙吟。', advice:'宜磨炼宝术与神兵，今日所悟会落在下一场硬仗里。', reward:{stones:40, item:'ore', n:2}},
  {title:'云深不知处', verse:'山路回转，莫问远近。', advice:'宜远行或换一条路走，意外的风景会改换心境。', reward:{stones:38, insight:1, item:'blood', n:1}},
  {title:'一灯如豆', verse:'灯火虽微，足以照见归人。', advice:'宜守心、护人、做一件不求回报的小事。', reward:{stones:26, good:5, insight:1}},
  {title:'天机一线', verse:'万般皆变，唯有一念可定。', advice:'今日的选择会在二十个月后留下回声，落子前先问本心。', reward:{stones:44, insight:3}}
];

function todayKey(){
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
}

function dailyOracleFor(s){
  s = s || state;
  const date = todayKey();
  const rng = seeded('cy-daily-oracle-' + date);
  const idx = Math.floor(rng() * DAILY_ORACLES.length);
  const def = DAILY_ORACLES[idx];
  const reward = jsonClone(def.reward || {});
  const bonus = Math.floor(rng() * 3) * 4;
  if(reward.stones) reward.stones += bonus;
  return Object.assign({date, index:idx, key:'daily_' + date}, def, {reward});
}

function claimDailyOracle(){
  if(!alive()) return {ok:false, text:'当前无法领取每日天机'};
  const p = ensureP(state);
  const f = dailyOracleFor(state);
  if(p.meta.daily && p.meta.daily.date === f.date && p.meta.daily.claimed){
    return {ok:false, text:`今日天机已领：${p.meta.daily.title || f.title}。明日再来，天机自会更新。`};
  }
  const gains = [];
  const r = f.reward || {};
  if(r.stones){
    try { earnStones(r.stones); } catch(_) { state.stones = (state.stones || 0) + r.stones; }
    gains.push('灵石 +' + r.stones);
  }
  if(r.insight){
    const v = S.ensureV34(state);
    v.insight = Math.min(60, (v.insight || 0) + r.insight);
    gains.push('悟性 +' + r.insight);
  }
  if(r.good){
    state.karma = state.karma || {good:0, insight:0};
    state.karma.good = (state.karma.good || 0) + r.good;
    gains.push('善缘 +' + r.good);
  }
  if(r.item && r.n){
    try { bagAdd(r.item, r.n); } catch(_){}
    const nm = (typeof MATS !== 'undefined' && MATS[r.item] && MATS[r.item].name) || r.item;
    gains.push(nm + ' ×' + r.n);
  }
  p.meta.daily = {date:f.date, claimed:true, title:f.title, verse:f.verse, advice:f.advice, rewardText:gains.join(' · ')};
  try {
    D.pushBookEntry(state, {type:'daily', title:'每日天机 · ' + f.title, choice:'以今日之签照见本心', text:f.verse + '\n\n' + f.advice, summary:gains.join(' · ')});
  } catch(_){}
  syncCollections(state);
  unlockV5Achievements(state);
  evaluateV5Endings(state);
  callSave();
  safeSound('echo');
  return {ok:true, title:'每日天机 · ' + f.title, text:f.verse + '\n\n' + f.advice, gains};
}

function buildLifeShareCard(s){
  s = s || state;
  if(!s || !s.created) return '';
  const p = ensureP(s);
  const col = collectionStats(s);
  const echoDone = (p.echoes || []).filter(e => e.status === 'resolved').length;
  const talents = (T ? T.ownedList(s) : []).map(id => (T.T_MAP[id] && T.T_MAP[id].name) || id).join('、') || '凡骨微光';
  const endings = [];
  (s.endings || []).forEach(id => { try { const d = (typeof ENDINGS_V2 !== 'undefined' ? ENDINGS_V2 : []).find(e => e.id === id); endings.push(d ? d.name : id); } catch(_){} });
  (s.v5Endings || []).forEach(id => { const d = V5_ENDINGS.find(e => e.id === id); endings.push(d ? d.name : id); });
  const life = lifeData(s);
  const rem = life.eternal ? '与天同寿' : `余寿 ${Math.round(life.rem * 10) / 10} 年`;
  return [
    '【尘缘问道 · 我这一世】',
    `${s.name || '无名'} · ${safeRealm(s)}`,
    `享年 ${ageOf(s)} 岁 · ${rem}`,
    `先天命格：${talents}`,
    `因果回响：已了结 ${echoDone} 段 / 共留痕 ${(p.echoes || []).length} 段`,
    `故人：${(s.npcs || []).filter(n => n.alive).length} 位在世 · 道侣 ${(s.partners || []).length} 人 · 弟子 ${(s.disciples || []).length} 人`,
    `结局：${Array.from(new Set(endings)).join('、') || '长路未尽'}`,
    `图鉴收集度：${col.overall}% · 前世档案：${p.meta.pastLives.length} 份`,
    '每一个选择都算数，有限的光阴才照得见归途。'
  ].join('\n');
}

function canvasRoundRectV5(ctx, x, y, w, h, r){
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function canvasWrapV5(ctx, text, maxWidth){
  const lines = [];
  String(text || '').split(/\n/).forEach(part => {
    let line = '';
    for(const ch of part){
      if(ctx.measureText(line + ch).width > maxWidth && line){
        lines.push(line);
        line = ch;
      }else line += ch;
    }
    lines.push(line);
  });
  return lines;
}

function drawLifeCard(s){
  s = s || state;
  const canvas = document.createElement('canvas');
  canvas.width = 900; canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 1200);
  bg.addColorStop(0, '#f8f2e4');
  bg.addColorStop(.52, '#f1e8d5');
  bg.addColorStop(1, '#e6d8bd');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 900, 1200);
  ctx.fillStyle = 'rgba(85,65,35,.035)';
  for(let i=0;i<2400;i++) ctx.fillRect((i * 97) % 900, (i * 53) % 1200, 2, 1);
  ctx.strokeStyle = 'rgba(120,85,38,.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 836, 1136);
  ctx.strokeStyle = 'rgba(120,85,38,.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(44, 44, 812, 1112);
  canvasRoundRectV5(ctx, 716, 78, 92, 92, 12);
  ctx.fillStyle = '#a83a2c';
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.font = 'bold 44px "Songti SC","STSong","SimSun",serif';
  ctx.textAlign = 'center';
  ctx.fillText('尘', 762, 138);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#365347';
  ctx.font = 'bold 23px -apple-system,"PingFang SC",sans-serif';
  ctx.fillText('尘 缘 问 道 · 这 一 世', 76, 112);
  ctx.fillStyle = '#262019';
  ctx.font = 'bold 62px "Songti SC","STSong","SimSun",serif';
  ctx.fillText(String(s.name || '无名').slice(0, 8), 76, 198);
  ctx.fillStyle = '#6d6253';
  ctx.font = '25px "Songti SC","STSong","SimSun",serif';
  ctx.fillText(`${safeRealm(s)} · 享年 ${ageOf(s)} 岁`, 78, 244);
  const life = lifeData(s);
  canvasRoundRectV5(ctx, 74, 286, 752, 140, 14);
  ctx.fillStyle = 'rgba(54,83,71,.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(54,83,71,.24)';
  ctx.stroke();
  ctx.fillStyle = '#365347';
  ctx.font = 'bold 22px -apple-system,"PingFang SC",sans-serif';
  ctx.fillText('命火年轮', 104, 326);
  ctx.fillStyle = '#2d2821';
  ctx.font = 'bold 31px "Songti SC","STSong","SimSun",serif';
  ctx.fillText(life.eternal ? '寿与天齐 · 命火长明' : `余寿 ${Math.round(life.rem * 10) / 10} 年 · ${life.label}`, 104, 374);
  ctx.fillStyle = '#7c7060';
  ctx.font = '20px -apple-system,"PingFang SC",sans-serif';
  ctx.fillText(`已行 ${life.age} 岁 / 天定 ${Math.round(life.max)} 岁 · 延寿 ${ensureP(s).life.extensionCount || 0} 次`, 104, 406);
  const card = buildLifeShareCard(s).split('\n').slice(3, 8);
  let y = 484;
  card.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#8a2f24' : '#3c3429';
    ctx.font = i === 0 ? 'bold 24px "Songti SC","STSong","SimSun",serif' : '22px "Songti SC","STSong","SimSun",serif';
    const wrapped = canvasWrapV5(ctx, line, 740);
    wrapped.slice(0, 3).forEach(l => {
      if(y < 980){
        ctx.fillText(l, 78, y);
        y += 36;
      }
    });
    y += 12;
  });
  ctx.strokeStyle = 'rgba(80,58,30,.2)';
  ctx.beginPath();
  ctx.moveTo(78, 1012);
  ctx.lineTo(822, 1012);
  ctx.stroke();
  ctx.fillStyle = '#6c6253';
  ctx.font = '21px "Songti SC","STSong","SimSun",serif';
  ctx.fillText('有限的光阴，照见每一段因缘的回响。', 78, 1060);
  ctx.fillStyle = '#9a8b75';
  ctx.font = '18px -apple-system,"PingFang SC",sans-serif';
  ctx.fillText('文字修仙 · 离线可玩 · 每一世都值得留下', 78, 1102);
  return canvas;
}

function copyV5Text(text){
  const value = String(text || '');
  try {
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(value).then(()=>safeToast('已复制到剪贴板')).catch(()=>fallbackCopyV5(value));
      return;
    }
  } catch(_){}
  fallbackCopyV5(value);
}

function fallbackCopyV5(text){
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    safeToast('已复制到剪贴板');
  } catch(_) { safeToast('复制失败，请长按文本手动复制'); }
}

function paraHtmlV5(text){
  return String(text || '').split(/\n+/).filter(Boolean).map(p => `<p>${E(p)}</p>`).join('');
}

function openV5Modal(title, body, foot, center){
  openModal(`<div class="modal-head"><h2>${E(title)}</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>
    <div class="modal-body v5plus-modal-body">${body}</div>
    ${foot ? `<div class="modal-foot">${foot}</div>` : ''}`, !!center);
}

function showResultModal(res, opts){
  opts = opts || {};
  if(!res) return;
  if(state && state.mortalDead){ handleDeath('寿尽'); return; }
  const gains = Array.isArray(res.gains) ? res.gains.filter(Boolean) : [];
  const body = `<div class="v5plus-result">
    <div class="v5plus-result-title">${E(res.title || opts.title || '此行回响')}</div>
    <div class="v5plus-result-text">${paraHtmlV5(res.text || '')}</div>
    ${gains.length ? `<div class="v5plus-result-gains">${gains.map(g => `<span>${E(g)}</span>`).join('')}</div>` : ''}
  </div>`;
  const buttons = [];
  if(opts.backFeature) buttons.push(`<button class="v5plus-btn primary block" data-v5plus="backFeature" data-fid="${E(opts.backFeature)}">返回「${E(metaNameOfFeature(opts.backFeature))}」</button>`);
  if(opts.reopenLifespan) buttons.push(`<button class="v5plus-btn primary block" data-v5plus="backLifespan">继续看命火年轮</button>`);
  if(opts.reopenTalent) buttons.push(`<button class="v5plus-btn primary block" data-v5plus="backTalent">继续看天赋命盘</button>`);
  if(opts.reopenArchive) buttons.push(`<button class="v5plus-btn primary block" data-v5plus="backArchive">返回轮回档案</button>`);
  buttons.push('<button class="v5plus-btn block" data-close="1">收起此页</button>');
  openV5Modal(res.title || opts.title || '此行回响', body, `<div class="v5plus-stack">${buttons.join('')}</div>`, true);
}

function settingsExtraHtml(){
  const p = state && state.created ? ensureP(state) : null;
  const ui = p ? p.ui : {fontScale:'normal', eyeCare:false, reduceMotion:false, vibration:true};
  const fontBtn = (id, label) => `<button class="v5plus-btn ${ui.fontScale === id ? 'primary' : ''}" data-v5plus="setFont" data-size="${id}">${label}</button>`;
  const toggle = (act, on, label) => `<button class="v5plus-btn ${on ? 'primary' : ''}" data-v5plus="${act}">${label}：${on ? '开' : '关'}</button>`;
  return `<div class="v5plus-card v5plus-settings-extra" data-v5plus-injected="settings">
    <div class="v5plus-card-head"><b>阅读与动效</b><span class="v5plus-muted">本地保存 · 离线可用</span></div>
    <div class="v5plus-setting-row"><span>字号</span><div class="v5plus-actions">${fontBtn('normal','标准')}${fontBtn('large','大')}${fontBtn('xlarge','特大')}</div></div>
    <div class="v5plus-setting-row"><span>护眼</span>${toggle('toggleEyeCare', !!ui.eyeCare, '暖纸护眼')}</div>
    <div class="v5plus-setting-row"><span>动效</span>${toggle('toggleReduceMotion', !!ui.reduceMotion, '减少动效')}</div>
    <div class="v5plus-setting-row"><span>触感</span>${toggle('toggleVibration', ui.vibration !== false, '震动反馈')}</div>
    <div class="v5plus-muted">音效由 WebAudio 现场合成，不加载外部音频；关闭“减少动效”可保留突破、渡劫、寿尽与切涨演出。</div>
  </div>`;
}

function openLifespanPanel(){
  if(!state || !state.created) return;
  const p = ensureP(state);
  const ld = lifeData(state);
  const stage = p.life.pendingOmen;
  const omen = stage ? p.life.omens[stage] : null;
  const wounds = p.combat.wounds || [];
  const gates = {
    elixir:lifeMethodState('elixir', state),
    wish:lifeMethodState('wish', state),
    forbidden:lifeMethodState('forbidden', state),
    possess:lifeMethodState('possess', state)
  };
  const unlockedCount = Object.keys(gates).filter(k => gates[k].unlocked).length;
  const candidates = (gates.possess.candidates || []).slice(0, 5);
  const omenHtml = omen ? `<div class="v5plus-omen-card"><div class="v5plus-card-head"><b>${E(omen.title || '命火异象')}</b><span class="v5plus-tag red">寿元异象</span></div><div class="v5plus-result-text">${paraHtmlV5(omen.text)}</div></div>` : '';
  const woundHtml = wounds.length ? `<div class="v5plus-card"><div class="v5plus-card-head"><b>道伤 · ${wounds.length} 处</b><button class="v5plus-btn sm" data-v5plus="healDao">疗愈一处（${90 + wounds.length * 35} 灵石）</button></div>${wounds.map(w => `<div class="v5plus-list-row"><span>${E(w.name)}</span><small>寿元 -${w.lifePenaltyMonths || 0} 月 · ${E(w.desc || '')}${w.battleId ? ` · <button class="v5plus-btn sm" data-v5plus="woundDetail" data-id="${E(w.battleId)}">查看那场战斗</button>` : ''}</small></div>`).join('')}</div>` : '';
  const extCard = (method, title, sub) => {
    const g = gates[method];
    const disabled = !g.available;
    return `<div class="v5plus-ext-card ${g.unlocked ? '' : 'locked'} ${disabled ? 'disabled' : ''}">
      <div class="v5plus-ext-head"><b>${title}</b><span class="v5plus-tag ${g.unlocked ? 'green' : ''}">${g.unlocked ? '已解锁' : '未解锁'}</span></div>
      <small>${sub}</small>
      <small class="v5plus-lock-reason">${E(g.unlocked ? (g.detail || '') : (g.reason || '尚未满足解锁条件'))}</small>
      <button class="v5plus-btn primary" data-v5plus="lifeExtend" data-method="${method}" ${disabled ? 'disabled' : ''}>${g.unlocked ? (g.available ? '选择此法' : '条件不足') : '尚未解锁'}</button>
    </div>`;
  };
  const possess = candidates.length
    ? `<div class="v5plus-possess-list"><div class="v5plus-muted">只可选已结识的修士（夺舍会令其亲友结怨，并留下长期回响）：</div>${candidates.map(n => `<button class="v5plus-btn" data-v5plus="lifeExtend" data-method="possess" data-npc="${E(n.id)}">夺舍 ${E(n.name)}${n.favor >= 50 ? ' · 相识' : ''}</button>`).join('')}</div>`
    : `<div class="v5plus-muted">${E(gates.possess.reason || '当前没有已结识、可夺舍的修士。')}</div>`;
  const body = `${lifeEmberHtml(state)}
    ${omenHtml}
    <div class="v5plus-card"><div class="v5plus-card-head"><b>与天争岁 · 延寿四法</b><span class="v5plus-muted">已解锁 ${unlockedCount} / 4 · 收益随境界与次数递减</span></div>
      <div class="v5plus-ext-grid">
        ${extCard('elixir','仙药续命','延寿丹 1 枚，或 220 灵石 + 紫晶髓 2 + 赤血芝 2；上限 +10 年基数。')}
        ${extCard('wish','红尘愿力','善缘 25 或正道名望 25；愿力换岁，心魔略减，上限 +7 年基数。')}
        ${extCard('forbidden','禁术夺岁','心魔 +16、岁月诅咒 6 月、魔道凶名 +15、暗伤 +1；上限 +16 年基数。')}
        <div class="v5plus-ext-card ${gates.possess.unlocked ? '' : 'locked'}"><div class="v5plus-ext-head"><b>夺舍借命</b><span class="v5plus-tag ${gates.possess.unlocked ? 'green' : ''}">${gates.possess.unlocked ? '已解锁' : '未解锁'}</span></div><small>强占已识修士肉身，心魔 +24、魔道凶名 +25，并触发亲友寻仇回响；上限 +20 年基数。</small>${possess}</div>
      </div>
    </div>
    ${woundHtml}
    <div class="v5plus-muted">当前余寿：${ld.eternal ? '与天同寿' : Math.round(ld.rem * 10) / 10 + ' 年'} · 寿元上限：${ld.eternal ? '∞' : Math.round(ld.max) + ' 年'}。每次延寿都会耗去光阴，并让下一次收益递减。</div>`;
  openV5Modal('命火 · 年轮与延寿', body, '<button class="v5plus-btn block" data-close="1">收起命火</button>', false);
}

function echoTypeName(t){
  return {debt:'报恩', grudge:'寻仇', relic:'旧物反噬', reunion:'故人重逢', memory:'旧事重现'}[t] || '旧事回响';
}

function activateEcho(echoId){
  if(!alive()) return;
  const p = ensureP(state);
  const echo = p.echoes.find(e => e.id === echoId);
  if(!echo) return;
  echo.status = 'due';
  const sc = buildEchoScene(echo, 'v5_echo_' + echo.id);
  if(!sc) return;
  D.materializeGeneralScene(sc);
  state.mingTu = D.ensureMingTu(state);
  state.mingTu.active = sc.id;
  state.mingTu.lastResult = null;
  callSave();
  try { closeModal(); } catch(_){}
  try { currentTab = 'mingtu'; } catch(_){}
  callRender();
  safeSound('echo');
}

function openEchoPanel(){
  if(!state || !state.created) return;
  const p = ensureP(state);
  const wm = nowMonth(state);
  const pending = (p.echoes || []).filter(e => e.status === 'pending' || e.status === 'due')
    .slice().sort((a,b) => a.dueAt - b.dueAt || (b.importance || 1) - (a.importance || 1));
  const resolved = (p.echoes || []).filter(e => e.status === 'resolved').slice(0, 10);
  const row = e => {
    const due = e.dueAt <= wm;
    const left = e.dueAt - wm;
    return `<div class="v5plus-echo-row ${due ? 'due' : ''}">
      <div class="v5plus-echo-main"><div><b>${E(e.sceneTitle || '旧事')}</b><span class="v5plus-tag ${e.type === 'grudge' ? 'red' : e.type === 'relic' ? 'gold' : ''}">${E(echoTypeName(e.type))}</span></div>
      <small>${E(e.choice || '')}${e.targetName ? ' · ' + E(e.targetName) : ''}</small>
      <div class="v5plus-muted">留痕于第 ${e.createdAt} 月 · ${due ? '已到期' : `余 ${left} 月回响`} · ${e.status === 'resolved' ? '已了结：' + E(e.outcome || '') : '等待回响'}</div></div>
      ${due && e.status !== 'resolved' ? `<button class="v5plus-btn primary" data-v5plus="echoOpen" data-id="${E(e.id)}">应响此折</button>` : ''}
    </div>`;
  };
  const body = `<div class="v5plus-card"><div class="v5plus-card-head"><b>因果回响 · 留痕 ${pending.length} 段</b><span class="v5plus-muted">20–40 个月后应响</span></div>
    ${pending.map(row).join('') || '<div class="v5plus-muted">目前没有等待回响的旧事。你的每一次援手、抢夺、夺舍与重逢，都会在岁月里留下回声。</div>'}
    <div class="v5plus-muted">到期回响会优先排入下一折；报恩、寻仇、旧物反噬与故人重逢，都会改变当下。</div></div>
    <div class="v5plus-card"><div class="v5plus-card-head"><b>已了结的旧事</b><span class="v5plus-muted">${resolved.length} 段</span></div>
    ${resolved.map(e => `<div class="v5plus-list-row"><span>${E(e.sceneTitle || '旧事')} · ${E(echoTypeName(e.type))}</span><small>${E(e.outcome || '已了结')} · 第 ${e.resolvedAt || e.dueAt} 月</small></div>`).join('') || '<div class="v5plus-muted">尚无了结的回响。时间会把旧选择带到你面前。</div>'}</div>`;
  openV5Modal('因果回响 · 选择留痕', body, '<button class="v5plus-btn block" data-close="1">收起因果</button>', false);
}

function openTalentPanel(){
  if(!state || !state.created || !T) return;
  const report = T.synergyReport(state);
  const owned = T.ownedList(state);
  const tagLine = report.tags.length ? report.tags.map(t => `<span class="v5plus-tag">${E(t)}</span>`).join('') : '<span class="v5plus-muted">尚无命格词条</span>';
  const rules = report.active.map(r => `<div class="v5plus-rule ${r.kind === 'conflict' ? 'bad' : 'good'}"><b>${E(r.name)} · ${r.kind === 'conflict' ? '相斥' : '相生'}</b><small>${E(r.desc)}</small></div>`).join('');
  const cards = owned.map(id => {
    const t = T.T_MAP[id];
    if(!t) return '';
    const build = state.talentBuild && state.talentBuild[id];
    const refine = (state.talentRefinement && state.talentRefinement[id]) || 0;
    const mastery = (state.talentMastery && state.talentMastery[id]) || {lv:1, exp:0};
    const paths = T.getAwakenPaths(state, id);
    const pathHtml = paths.map(p => `<button class="v5plus-path ${p.can ? '' : 'locked'}" data-v5plus="talentAwaken" data-id="${E(id)}" data-branch="${E(p.branchId)}" ${p.can ? '' : 'disabled'}>
      <b>${E(p.name)}</b><small>${E(p.desc)} · 需 ${p.stones} 灵石 / ${p.months} 月${p.heart ? ' / 心魔 +' + p.heart : ''}${p.can ? '' : ' · ' + E(p.reason)}</small></button>`).join('');
    const cost = 100 + refine * 60;
    return `<div class="v5plus-talent-card">
      <div class="v5plus-talent-top"><span class="v5plus-talent-glyph">${E(t.glyph || '命')}</span><div><b>${E(t.name)}</b><small>${E(t.tier || '')} · ${E((t.tags || []).join(' / '))} · 熟练 Lv.${mastery.lv || 1}</small></div><span class="v5plus-tag ${build ? 'gold' : ''}">${build ? E(build.name || '已觉醒') : '未觉醒'}</span></div>
      <div class="v5plus-talent-desc">${E(t.desc || '')}</div>
      <div class="v5plus-talent-meta">洗练 ${refine}/3 · 当前加成 ×${(T.scaleOf ? T.scaleOf(state, id) : 1).toFixed(2)}${build ? ' · 已开专属路线' : ''}</div>
      <div class="v5plus-path-list">${pathHtml || '<div class="v5plus-muted">此天赋暂未开出觉醒分支。</div>'}</div>
      <div class="v5plus-actions"><button class="v5plus-btn" data-v5plus="talentRefine" data-id="${E(id)}" ${refine >= 3 ? 'disabled' : ''}>后天洗练 ${refine >= 3 ? '已圆满' : `（${cost} 灵石 · 心魔 +4）`}</button></div>
    </div>`;
  }).join('');
  const body = `<div class="v5plus-card"><div class="v5plus-card-head"><b>天赋 Build · 相生相斥</b><span class="v5plus-muted">${owned.length} 门命格</span></div>
    <div class="v5plus-actions">${tagLine}</div>
    <div class="v5plus-rule-list">${rules || '<div class="v5plus-muted">当前命格尚未形成明显的相生或相斥词条。继续觉醒与洗练，会让 Build 路线逐渐成形。</div>'}</div></div>
    ${cards || '<div class="v5plus-card"><div class="v5plus-muted">尚未拥有天赋。回到序章或轮回时，天命星盘会为你点亮第一枚命格。</div></div>'}`;
  openV5Modal('天赋命盘 · Build 化', body, '<button class="v5plus-btn block" data-close="1">收起命盘</button>', false);
}

function collectionBarHtml(label, row){
  return `<div class="v5plus-collect-row"><div><span>${E(label)}</span><b>${row.got} / ${row.total} · ${row.pct}%</b></div><div class="v5plus-bar"><i style="width:${row.pct}%"></i></div></div>`;
}

function openArchivePanel(){
  if(!state || !state.created) return;
  const p = ensureP(state);
  const col = collectionStats(state);
  const daily = dailyOracleFor(state);
  const claimed = p.meta.daily && p.meta.daily.date === daily.date && p.meta.daily.claimed;
  const past = (p.meta.pastLives || []).map((x, i) => `<details class="v5plus-past-life" ${i === 0 ? 'open' : ''}>
    <summary><b>${E(x.name || '无名')}</b><span>${E(x.realm || '')} · ${x.age || 0} 岁 · ${E(x.reason || '轮回')}</span></summary>
    <div class="v5plus-muted">${E((x.endings || []).join('、') || '未证结局')} · 回响 ${x.echoes || 0} · 收集 ${x.collection || 0}%</div>
    <pre class="v5plus-share-text">${E(x.card || '')}</pre>
  </details>`).join('');
  const body = `<div class="v5plus-card"><div class="v5plus-card-head"><b>轮回档案 · 图鉴收集</b><span class="v5plus-tag gold">${col.overall}%</span></div>
    ${collectionBarHtml('剧情 / 事件', col.rows.scenes)}
    ${collectionBarHtml('天赋', col.rows.talents)}
    ${collectionBarHtml('结局', col.rows.endings)}
    ${collectionBarHtml('成就', col.rows.achievements)}
    <div class="v5plus-actions"><button class="v5plus-btn primary" data-v5plus="openLifeCard">生成这一世短卡</button></div></div>
    <div class="v5plus-card"><div class="v5plus-card-head"><b>每日天机 · ${E(daily.title)}</b><span class="v5plus-muted">${E(daily.date)} · 本地日期种子</span></div>
    <div class="v5plus-result-text"><p>${E(daily.verse)}</p><p>${E(daily.advice)}</p></div>
    <div class="v5plus-actions"><button class="v5plus-btn ${claimed ? '' : 'primary'}" data-v5plus="dailyClaim" ${claimed ? 'disabled' : ''}>${claimed ? '今日已领 · 明日天机再续' : '领取今日天机'}</button></div></div>
    <div class="v5plus-card"><div class="v5plus-card-head"><b>前世档案</b><span class="v5plus-muted">${p.meta.pastLives.length} 份</span></div>${past || '<div class="v5plus-muted">还没有前世档案。寿尽、轮回或开启新人生时，这一世会自动封存。</div>'}</div>`;
  openV5Modal('多世轮回 · 档案与收集', body, '<button class="v5plus-btn block" data-close="1">收起档案</button>', false);
}

function openLifeCardModal(){
  if(!state || !state.created) return;
  const canvas = drawLifeCard(state);
  const text = buildLifeShareCard(state);
  const url = canvas.toDataURL('image/png');
  currentLifeCard = {canvas, text, url};
  const body = `<div class="v5plus-lifecard-wrap"><img class="v5plus-lifecard-img" src="${url}" alt="这一世命途短卡"><div class="v5plus-card"><div class="v5plus-card-head"><b>这一世 · 短卡文案</b><span class="v5plus-muted">可复制分享</span></div><pre class="v5plus-share-text">${E(text)}</pre></div></div>`;
  const foot = `<div class="v5plus-stack"><div class="v5plus-actions"><button class="v5plus-btn primary" data-v5plus="copyLifeCard">复制文案</button><button class="v5plus-btn ink" data-v5plus="downloadLifeCard">下载 PNG 短卡</button></div><button class="v5plus-btn block" data-close="1">收起短卡</button></div>`;
  openV5Modal('这一世 · 命途短卡', body, foot, true);
}

/* ==================== 十一、注入样式与页面增强 ==================== */

function injectV5Styles(){
  if(document.getElementById('v5plusChronicleStyles')) return;
  const css = [
    '.v5plus-card{background:#fffdf9;border:1px solid #e7e0d2;border-radius:14px;padding:13px 14px;margin-bottom:11px;color:#2b2620;}',
    '.v5plus-card-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;}',
    '.v5plus-card-head b{font-family:"Songti SC","STSong","SimSun",serif;font-size:15px;color:#2b251e;}',
    '.v5plus-muted{font-size:11.5px;color:#8a7f6e;line-height:1.68;}',
    '.v5plus-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:99px;font-size:10.5px;background:#f3eee4;color:#6d6253;border:1px solid #e4dac8;white-space:nowrap;}',
    '.v5plus-tag.gold{background:#fbf1d6;color:#7b5618;border-color:#e8ce8e;}.v5plus-tag.red{background:#fae9e5;color:#a33023;border-color:#f1c8bf;}.v5plus-tag.green{background:#e6f1ec;color:#336751;border-color:#cde4d7;}',
    '.v5plus-actions{display:flex;flex-wrap:wrap;gap:7px;align-items:center;}',
    '.v5plus-stack{display:flex;flex-direction:column;gap:8px;}',
    '.v5plus-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid #e2d8c6;background:#f4efe5;color:#3d352c;border-radius:10px;padding:7px 10px;font-size:12px;cursor:pointer;min-height:36px;line-height:1.35;text-align:center;box-sizing:border-box;}',
    '.v5plus-btn.primary{background:#a83a2c;border-color:#a83a2c;color:#fff8ee;}.v5plus-btn.ink{background:#3b352d;border-color:#3b352d;color:#fff8ee;}',
    '.v5plus-btn.block{display:flex;width:100%;}.v5plus-btn.sm{min-height:30px;padding:4px 9px;font-size:11px;border-radius:9px;}.v5plus-btn:disabled{opacity:.42;}',
    '.v5plus-bar{height:7px;background:#ece5d8;border-radius:99px;overflow:hidden;margin:6px 0 4px;}.v5plus-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#8a6a2b,#c9a24a);}',
    '.v5plus-quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:8px;}',
    '.v5plus-quick-btn{display:flex;align-items:center;justify-content:space-between;gap:6px;border:1px solid #e4dac8;background:#fffdf9;color:#3d352c;border-radius:11px;padding:8px 10px;font-size:12px;min-height:38px;cursor:pointer;text-align:left;box-sizing:border-box;}',
    '.v5plus-quick-btn b{font-size:13px;color:#2b251e;}.v5plus-quick-btn small{font-size:10px;color:#8a7f6e;white-space:nowrap;}',
    '.v5plus-ember{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#fffdf8,#f8f1e2);border:1px solid #e6dcc9;border-radius:14px;padding:10px 12px;margin-bottom:8px;}',
    '.v5plus-ember-ring{width:72px;height:72px;flex:0 0 72px;position:relative;}.v5plus-ember-ring svg{width:72px;height:72px;transform:rotate(-90deg);overflow:visible;}.v5plus-ember-ring circle{fill:none;stroke-linecap:round;}.v5plus-ember-ring .bg{stroke:#e7dfd1;stroke-width:4;}.v5plus-ember-ring .fg{stroke:#b2732c;stroke-width:4;}.v5plus-ember-ring .age-bg{stroke:#ece5d8;stroke-width:3;}.v5plus-ember-ring .age-fg{stroke:#7c8f78;stroke-width:3;}.v5plus-ember-ring .core-bg{stroke:#f0e8db;stroke-width:2;}.v5plus-ember-ring .core-fg{stroke:#c9a24a;stroke-width:2;}.v5plus-ember-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;}.v5plus-ember-center b{font-family:"Songti SC","STSong","SimSun",serif;font-size:15px;color:#5e4319;}.v5plus-ember-center small{font-size:8px;color:#9a8b75;margin-top:3px;letter-spacing:.08em;}',
    '.v5plus-ember.final .fg,.v5plus-ember.near .fg{stroke:#a83a2c;}.v5plus-ember.final .v5plus-ember-center b,.v5plus-ember.near .v5plus-ember-center b{color:#a83a2c;}',
    '.v5plus-ember-main{flex:1;min-width:0;}.v5plus-ember-title{display:flex;justify-content:space-between;gap:8px;align-items:baseline;font-size:11px;color:#7c705e;font-weight:700;}.v5plus-ember-title em{font-style:normal;font-weight:600;color:#8a5d12;font-size:11px;}',
    '.v5plus-year-rings{display:flex;flex-wrap:wrap;gap:5px 9px;align-items:center;margin:5px 0;}.v5plus-year-rings i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#e9e1d3;}.v5plus-year-rings i.life{background:#b57c34;}.v5plus-year-rings i.age{background:#7c8f78;}.v5plus-year-rings i.core{background:#c9a24a;}.v5plus-year-legend span{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;color:#8a7f6e;}',
    '.v5plus-ember-sub{font-size:10px;color:#958a78;line-height:1.4;}',
    '.v5plus-omen-btn{display:block;width:100%;margin-top:6px;border:1px solid #e8c68a;background:#fff7e7;color:#7b5316;border-radius:9px;padding:5px 8px;font-size:11px;cursor:pointer;text-align:left;}',
    '.v5plus-result{background:linear-gradient(160deg,#fbf6ea,#f7eeda);border:1px solid #e4cf9c;border-radius:14px;padding:12px 13px;margin-bottom:10px;}',
    '.v5plus-result-title{font-family:"Songti SC","STSong","SimSun",serif;font-size:15px;font-weight:700;color:#6b4a14;margin-bottom:6px;}',
    '.v5plus-result-text{font-family:"Songti SC","STSong","SimSun",serif;font-size:13px;line-height:1.8;color:#3b3327;}.v5plus-result-text p{margin:0 0 8px;}.v5plus-result-text p:last-child{margin-bottom:0;}',
    '.v5plus-result-gains{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;}.v5plus-result-gains span{font-size:10.5px;padding:2px 8px;border-radius:99px;background:#fff8e8;border:1px solid #e6d3a5;color:#7a5a1c;}',
    '.v5plus-omen-card{background:#fff8ee;border:1px solid #e6c58a;border-radius:14px;padding:12px 13px;margin-bottom:10px;}',
    '.v5plus-ext-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}.v5plus-ext-card{border:1px solid #e7e0d2;border-radius:12px;padding:10px;background:#fffdf9;display:flex;flex-direction:column;gap:6px;min-width:0;}.v5plus-ext-card.locked{background:#f6f2ea;}.v5plus-ext-card b{font-family:"Songti SC","STSong","SimSun",serif;font-size:13px;color:#3b3328;}.v5plus-ext-card small{font-size:10.5px;color:#8a7f6e;line-height:1.5;flex:1;}.v5plus-ext-head{display:flex;justify-content:space-between;gap:6px;align-items:flex-start;}.v5plus-lock-reason{color:#a06428!important;}.v5plus-possess-list{display:flex;flex-wrap:wrap;gap:5px;}',
    '.v5plus-list-row{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #f0ebe1;font-size:12px;color:#3d352c;}.v5plus-list-row:last-child{border-bottom:0;}.v5plus-list-row small{color:#8a7f6e;font-size:10.5px;text-align:right;line-height:1.5;}',
    '.v5plus-echo-row{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #f0ebe1;}.v5plus-echo-row:last-child{border-bottom:0;}.v5plus-echo-row.due{background:#fff8ed;margin:0 -6px;padding:10px 6px;border-radius:9px;}.v5plus-echo-main{flex:1;min-width:0;}.v5plus-echo-main>div{display:flex;gap:6px;align-items:center;flex-wrap:wrap;}.v5plus-echo-main b{font-size:13px;color:#332b23;}.v5plus-echo-main small{display:block;font-size:11px;color:#5d5142;margin-top:3px;line-height:1.5;}',
    '.v5plus-rule-list{display:flex;flex-direction:column;gap:6px;margin-top:8px;}.v5plus-rule{border-left:3px solid #7b9d87;background:#f3f8f4;border-radius:8px;padding:7px 9px;}.v5plus-rule.bad{border-left-color:#b85748;background:#fbf1ee;}.v5plus-rule b{display:block;font-size:12px;color:#2f5947;}.v5plus-rule.bad b{color:#923326;}.v5plus-rule small{display:block;font-size:10.5px;color:#7c7161;line-height:1.55;margin-top:2px;}',
    '.v5plus-talent-card{border:1px solid #e7e0d2;border-radius:14px;padding:12px;margin-bottom:10px;background:#fffdf9;}.v5plus-talent-top{display:flex;gap:9px;align-items:center;}.v5plus-talent-glyph{width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:#f2ead8;color:#8a5d12;display:flex;align-items:center;justify-content:center;font-family:"Songti SC","STSong",serif;font-size:18px;font-weight:700;}.v5plus-talent-top>div{flex:1;min-width:0;}.v5plus-talent-top b{display:block;font-family:"Songti SC","STSong",serif;font-size:14px;color:#2b251e;}.v5plus-talent-top small{display:block;font-size:10.5px;color:#8a7f6e;margin-top:2px;}.v5plus-talent-desc{font-size:12px;line-height:1.7;color:#554a3c;margin:8px 0 5px;}.v5plus-talent-meta{font-size:10.5px;color:#8a6a2b;margin-bottom:7px;}',
    '.v5plus-path-list{display:flex;flex-direction:column;gap:6px;margin:7px 0;}.v5plus-path{text-align:left;border:1px solid #e4dac8;background:#faf6ee;border-radius:10px;padding:8px 10px;cursor:pointer;color:#3d352c;}.v5plus-path b{display:block;font-size:12px;color:#5a4218;}.v5plus-path small{display:block;font-size:10.5px;color:#807565;line-height:1.5;margin-top:2px;}.v5plus-path.locked{opacity:.55;}',
    '.v5plus-chain{display:flex;flex-direction:column;gap:6px;}.v5plus-chain-step{display:flex;align-items:center;gap:9px;padding:7px 0;border-bottom:1px solid #f0ebe1;}.v5plus-chain-step:last-child{border-bottom:0;}.v5plus-chain-dot{width:26px;height:26px;flex:0 0 26px;border-radius:50%;background:#efe8da;color:#8a7f6e;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;}.v5plus-chain-step.done .v5plus-chain-dot{background:#3e6b58;color:#fff;}.v5plus-chain-step.cur .v5plus-chain-dot{background:#a83a2c;color:#fff;}.v5plus-chain-step>div{flex:1;min-width:0;}.v5plus-chain-step b{display:block;font-size:12.5px;color:#332b23;}.v5plus-chain-step small{display:block;font-size:10.5px;color:#8a7f6e;line-height:1.45;}',
    '.v5plus-npc-card{border:1px solid #e7e0d2;border-radius:12px;padding:10px;margin-bottom:8px;background:#fffdf9;}.v5plus-npc-top{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;}.v5plus-npc-top>div{display:flex;gap:6px;align-items:center;flex-wrap:wrap;}.v5plus-npc-bar{height:4px;background:#eee7db;border-radius:9px;overflow:hidden;margin:7px 0;}.v5plus-npc-bar i{display:block;height:100%;background:#b85748;border-radius:9px;}.v5plus-npc-meta{font-size:10.5px;color:#8a7f6e;line-height:1.55;}.v5plus-warn{font-size:11px;color:#a33023;background:#fae9e5;border-radius:8px;padding:5px 8px;margin-top:6px;}',
    '.v5plus-mastery .v5plus-tier-row{display:flex;gap:5px;flex-wrap:wrap;margin:5px 0 7px;}.v5plus-tier{font-size:10.5px;border:1px solid #e4dac8;border-radius:99px;padding:2px 8px;color:#9a8e7c;background:#f7f3ea;}.v5plus-tier.on{color:#336751;border-color:#bcd6c8;background:#edf6f1;}.v5plus-tier.cur{color:#a33023;border-color:#ecc8be;background:#fbf0ec;}.v5plus-mastery-actions .v5plus-btn{flex:1;min-width:120px;}',
    '.v5plus-fight-top{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:9px;}.v5plus-fight-phases{display:flex;align-items:center;justify-content:center;gap:6px;margin-bottom:9px;}.v5plus-fight-phases span{width:25px;height:25px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#eee7da;color:#968b7a;font-size:11px;font-weight:700;}.v5plus-fight-phases span.on{background:#3e6b58;color:#fff;}.v5plus-fight-phases span.cur{background:#a83a2c;color:#fff;}.v5plus-fight-phases em{font-style:normal;color:#b4a998;font-size:10px;}',
    '.v5plus-fight-bar{margin-bottom:7px;}.v5plus-fight-lbl{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:600;color:#4a4034;margin-bottom:3px;}.v5plus-fight-meters{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:10.5px;color:#756a5b;margin:8px 0;}.v5plus-fight-meters>div{display:flex;align-items:center;gap:5px;}.v5plus-pips{display:flex;gap:3px;}.v5plus-pips i{width:10px;height:5px;border-radius:3px;background:#e6decf;}.v5plus-pips i.on{background:#3e6b58;}.v5plus-pips.gold i.on{background:#c28a2c;}',
    '.v5plus-fight-log{background:#f4f0e8;border-radius:11px;padding:9px 11px;font-size:12px;line-height:1.7;color:#4a4237;max-height:180px;overflow:auto;margin-bottom:10px;}.v5plus-fight-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;}.v5plus-move{display:flex;flex-direction:column;align-items:flex-start;gap:2px;border:1px solid #e2d8c6;background:#f7f3ea;color:#3b3328;border-radius:10px;padding:8px 9px;cursor:pointer;text-align:left;min-height:46px;}.v5plus-move b{font-size:12px;}.v5plus-move small{font-size:9.5px;color:#8a7f6e;line-height:1.35;}.v5plus-move.gold{border-color:#d8ae57;background:#fff8e8;}.v5plus-move.on{border-color:#3e6b58;background:#edf6f1;}.v5plus-move:disabled{opacity:.42;}',
    '.v5plus-intent{border:1px solid #d9d0bf;border-radius:11px;padding:8px 10px;margin:8px 0 2px;background:#f8f5ee;}.v5plus-intent.danger{border-color:#d9a79e;background:#fbf0ed;}.v5plus-intent-head{display:flex;align-items:center;gap:7px;}.v5plus-intent-head span{font-size:10.5px;letter-spacing:.08em;color:#8a7f6e;}.v5plus-intent-head b{font-size:13px;color:#3b3328;flex:1;}.v5plus-intent-head em{font-style:normal;font-size:10px;color:#8f5b12;background:#f4e7c8;border-radius:6px;padding:1px 6px;}.v5plus-intent-body{display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:#5a5044;margin:4px 0 2px;}.v5plus-intent-body b{color:#8f2b20;}.v5plus-intent small{font-size:10.5px;color:#7d715e;line-height:1.5;}',
    '.v5plus-move.rec{border-color:#3e6b58;background:#e9f4ee;box-shadow:inset 0 0 0 1px rgba(62,107,88,.25);}.v5plus-move.auto{border-style:dashed;border-color:#c8b48a;background:#fbf6ea;}.v5plus-fight-breakdown{border:1px solid #e3d8c2;border-radius:11px;padding:9px 10px;margin:0 0 9px;background:#fbf8f1;}.v5plus-fight-breakdown-head{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:#4a4034;margin-bottom:5px;}.v5plus-fight-breakdown-head span{font-size:10.5px;color:#8a7f6e;}.v5plus-fight-bd-row{display:flex;align-items:center;gap:7px;font-size:11px;color:#5a5044;margin:3px 0;}.v5plus-fight-bd-row span{width:72px;flex:0 0 auto;}.v5plus-fight-bd-row i{flex:1;height:6px;border-radius:4px;background:#eee4d2;overflow:hidden;}.v5plus-fight-bd-row i b{display:block;height:100%;background:linear-gradient(90deg,#c9a25a,#7d9b76);border-radius:4px;}.v5plus-fight-bd-row em{font-style:normal;font-size:10.5px;color:#7d715e;width:70px;text-align:right;flex:0 0 auto;}.v5plus-auto-report{display:flex;flex-direction:column;gap:2px;border:1px dashed #c8b48a;border-radius:10px;padding:8px 10px;margin:0 0 9px;background:#fbf6ea;font-size:11px;color:#5a5044;}.v5plus-auto-report b{font-size:11.5px;color:#6f5320;}',
    '.v5plus-settings-extra{margin-top:10px;}.v5plus-setting-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f0ebe1;font-size:12px;color:#4b4237;}.v5plus-setting-row:last-of-type{border-bottom:0;}.v5plus-setting-row>span{white-space:nowrap;font-weight:600;}.v5plus-setting-row .v5plus-actions{justify-content:flex-end;}',
    '.v5plus-collect-row{padding:7px 0;border-bottom:1px solid #f0ebe1;}.v5plus-collect-row:last-child{border-bottom:0;}.v5plus-collect-row>div:first-child{display:flex;justify-content:space-between;font-size:11.5px;color:#5e5344;}.v5plus-collect-row b{color:#8a5d12;}',
    '.v5plus-past-life{border:1px solid #e7e0d2;border-radius:10px;padding:8px 10px;margin-bottom:7px;background:#fffdf9;}.v5plus-past-life summary{cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:baseline;font-size:12px;color:#3b3328;}.v5plus-past-life summary span{font-size:10.5px;color:#8a7f6e;}',
    '.v5plus-share-text{white-space:pre-wrap;word-break:break-word;font-family:"Songti SC","STSong","SimSun",serif;font-size:12.5px;line-height:1.8;color:#3b3328;background:#faf6ee;border:1px solid #e9dfcc;border-radius:10px;padding:10px;margin:8px 0 0;}',
    '.v5plus-lifecard-wrap{display:flex;flex-direction:column;gap:10px;}.v5plus-lifecard-img{width:100%;max-width:430px;margin:0 auto;display:block;border-radius:12px;border:1px solid #e4d6ba;box-shadow:0 8px 24px rgba(80,58,25,.12);}',
    '.v5plus-cinema{position:fixed;inset:0;z-index:99999;pointer-events:none;display:flex;align-items:center;justify-content:center;overflow:hidden;animation:v5plusCinemaOut 1.85s ease forwards;}',
    '.v5plus-cinema-veil{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(255,244,215,.22),rgba(25,20,16,.68) 70%);}',
    '.v5plus-cinema-core{position:relative;z-index:2;text-align:center;color:#fff5df;text-shadow:0 2px 18px rgba(0,0,0,.45);animation:v5plusCinemaCore 1.6s cubic-bezier(.2,.8,.2,1) both;}',
    '.v5plus-cinema-glyph{width:92px;height:92px;margin:0 auto 10px;border:2px solid rgba(255,236,194,.72);border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:"Songti SC","STSong","SimSun",serif;font-size:46px;font-weight:700;background:rgba(120,30,22,.55);box-shadow:0 0 36px rgba(255,208,130,.3);}',
    '.v5plus-cinema-title{font-family:"Songti SC","STSong","SimSun",serif;font-size:25px;letter-spacing:4px;font-weight:700;}.v5plus-cinema-sub{font-size:12px;letter-spacing:2px;opacity:.86;margin-top:7px;}',
    '.v5plus-cinema-sparks i{position:absolute;left:var(--x);top:54%;width:4px;height:4px;border-radius:50%;background:#ffe0a0;box-shadow:0 0 10px #ffd27d;animation:v5plusSpark 1.2s var(--d) ease-out both;}',
    '.v5plus-cinema-tribulation .v5plus-cinema-veil{background:radial-gradient(circle at 50% 40%,rgba(151,185,255,.25),rgba(15,18,34,.82) 70%);}.v5plus-cinema-tribulation .v5plus-cinema-glyph{background:rgba(35,48,88,.7);border-color:rgba(189,211,255,.8);}',
    '.v5plus-cinema-death .v5plus-cinema-veil{background:radial-gradient(circle at 50% 45%,rgba(220,210,196,.16),rgba(18,16,14,.86) 72%);}.v5plus-cinema-death .v5plus-cinema-glyph{background:rgba(55,48,42,.72);border-color:rgba(218,202,174,.55);}',
    '.v5plus-cinema-cut .v5plus-cinema-veil{background:radial-gradient(circle at 50% 45%,rgba(255,225,130,.32),rgba(45,30,10,.72) 72%);}.v5plus-cinema-cut .v5plus-cinema-glyph{background:rgba(144,87,20,.68);border-color:rgba(255,224,145,.9);}',
    '@keyframes v5plusCinemaOut{0%{opacity:0}10%{opacity:1}78%{opacity:1}100%{opacity:0}}',
    '@keyframes v5plusCinemaCore{0%{opacity:0;transform:scale(.78) translateY(12px)}22%{opacity:1;transform:scale(1.03)}70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.08) translateY(-8px)}}',
    '@keyframes v5plusSpark{0%{opacity:0;transform:translateY(0) rotate(0) scale(.4)}20%{opacity:1}100%{opacity:0;transform:translateY(-240px) rotate(var(--r)) scale(1.2)}}',
    'body.v4-on .v4-page{animation:v5plusPageTurn .26s ease-out both;}',
    '@keyframes v5plusPageTurn{0%{opacity:.3;transform:translateY(8px) rotateX(1.4deg);transform-origin:top center}100%{opacity:1;transform:translateY(0) rotateX(0)}}',
    'body.v5-font-large .v4-prose{font-size:17.2px!important;line-height:1.92!important;}body.v5-font-large .v4-choice-label,body.v5-font-large .v4-prose-sm{font-size:15.8px!important;}body.v5-font-large .v4-tiny,body.v5-font-large .v5plus-muted{font-size:12.8px!important;}',
    'body.v5-font-xlarge .v4-prose{font-size:19px!important;line-height:2!important;}body.v5-font-xlarge .v4-choice-label,body.v5-font-xlarge .v4-prose-sm{font-size:17px!important;}body.v5-font-xlarge .v4-tiny,body.v5-font-xlarge .v5plus-muted{font-size:13.5px!important;}',
    'body.v5-eyecare.v4-on{--bg:#e9e4d2!important;--card:#f7f1df!important;--line:#d9cfb8!important;background:#e9e4d2!important;}body.v5-eyecare.v4-on .app-shell,body.v5-eyecare.v4-on .app-main{background:#e9e4d2!important;}body.v5-eyecare.v4-on .v4-mini-card,body.v5-eyecare.v4-on .v4-qi-card,body.v5-eyecare.v4-on .v5plus-card,body.v5-eyecare.v4-on .v4-life-card{background:#f8f2e2!important;border-color:#d9cfb8!important;}body.v5-eyecare.v4-on .v4-prose{color:#302a22!important;}',
    'body.v5-reduce-motion *,body.v5-reduce-motion *::before,body.v5-reduce-motion *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important;}',
    '@media (prefers-reduced-motion:reduce){.v5plus-cinema{display:none!important;}}',
    '@media (max-width:420px){.v5plus-ext-grid{grid-template-columns:1fr;}.v5plus-quick-grid{grid-template-columns:1fr 1fr;}.v5plus-fight-actions{grid-template-columns:1fr 1fr;}.v5plus-ember{gap:10px;padding:10px 11px;}.v5plus-ember-ring,.v5plus-ember-ring svg{width:68px;height:68px;}.v5plus-ember-ring{flex-basis:68px;}}'
  ].join('\n');
  const st = document.createElement('style');
  st.id = 'v5plusChronicleStyles';
  st.textContent = css;
  document.head.appendChild(st);
}

function quickToolsHtml(){
  if(!state || !state.created) return '';
  const p = ensureP(state);
  const due = (p.echoes || []).filter(e => (e.status === 'pending' || e.status === 'due') && e.dueAt <= nowMonth(state)).length;
  const pending = (p.echoes || []).filter(e => e.status === 'pending' || e.status === 'due').length;
  const daily = dailyOracleFor(state);
  const dailyDone = p.meta.daily && p.meta.daily.date === daily.date && p.meta.daily.claimed;
  return `<div id="v5plusMingtuTools">
    ${lifeEmberHtml(state)}
    <div class="v5plus-quick-grid">
      <button class="v5plus-quick-btn" data-v5plus="openEcho"><span><b>因果回响</b><br><small>${due ? due + ' 段已到期' : pending ? pending + ' 段留痕' : '暂无留痕'}</small></span><span>›</span></button>
      <button class="v5plus-quick-btn" data-v5plus="openTalent"><span><b>天赋命盘</b><br><small>${T ? T.ownedList(state).length : 0} 门命格</small></span><span>›</span></button>
      <button class="v5plus-quick-btn" data-v5plus="openLifespan"><span><b>命火延寿</b><br><small>${lifeData(state).eternal ? '与天同寿' : '余 ' + Math.round(lifeData(state).rem * 10) / 10 + ' 年'}</small></span><span>›</span></button>
      <button class="v5plus-quick-btn" data-v5plus="openArchive"><span><b>轮回档案</b><br><small>${dailyDone ? '今日天机已领' : '每日天机可领'}</small></span><span>›</span></button>
    </div>
  </div>`;
}

function daoWoundHtml(){
  if(!state || !state.created) return '';
  const p = ensureP(state);
  const wounds = p.combat.wounds || [];
  if(!wounds.length && !(state.curseLifeMonths > 0)) return '';
  return `<div class="v5plus-card" id="v5plusCultWounds">
    <div class="v5plus-card-head"><b>道伤与岁月诅咒</b><span class="v5plus-tag ${wounds.length ? 'red' : 'gold'}">${wounds.length} 处道伤 · ${state.curseLifeMonths || 0} 月折寿</span></div>
    ${wounds.map(w => `<div class="v5plus-list-row"><span>${E(w.name)}</span><small>寿元 -${w.lifePenaltyMonths || 0} 月${w.battleId ? ` · <button class="v5plus-btn sm" data-v5plus="woundDetail" data-id="${E(w.battleId)}">那场战斗</button>` : ''}</small></div>`).join('')}
    <div class="v5plus-actions"><button class="v5plus-btn primary" data-v5plus="openLifespan">去命火面板疗愈</button></div>
  </div>`;
}

function archiveTeaserHtml(){
  if(!state || !state.created) return '';
  const p = ensureP(state);
  const col = collectionStats(state);
  const daily = dailyOracleFor(state);
  const claimed = p.meta.daily && p.meta.daily.date === daily.date && p.meta.daily.claimed;
  return `<div class="v5plus-card" id="v5plusBagArchive">
    <div class="v5plus-card-head"><b>这一世 · 档案与短卡</b><span class="v5plus-tag gold">图鉴 ${col.overall}%</span></div>
    <div class="v5plus-muted">前世档案 ${p.meta.pastLives.length} 份 · 因果回响 ${(p.echoes || []).length} 段 · 今日天机「${E(daily.title)}」${claimed ? '已领取' : '待领取'}。</div>
    <div class="v5plus-actions"><button class="v5plus-btn primary" data-v5plus="openArchive">打开轮回档案</button><button class="v5plus-btn" data-v5plus="openLifeCard">生成短卡</button></div>
  </div>`;
}

function injectAfterRender(){
  if(!state || !state.created) return;
  const main = document.getElementById('appMain');
  if(!main) return;
  ['v5plusMingtuTools','v5plusRenjianChain','v5plusCultWounds','v5plusBagArchive'].forEach(id => { const el = document.getElementById(id); if(el) el.remove(); });
  const pageEl = main.querySelector('[data-page]');
  const page = pageEl ? pageEl.dataset.page : '';
  const insertAfterLife = html => {
    const life = pageEl && pageEl.querySelector('.v4-life-card');
    if(life) life.insertAdjacentHTML('afterend', html);
    else if(pageEl) pageEl.insertAdjacentHTML('afterbegin', html);
  };
  if(page === 'mingtu' || page === 'mingtu-result') insertAfterLife(quickToolsHtml());
  else if(page === 'renjian') insertAfterLife(`<div id="v5plusRenjianChain">${chainOverviewHtml()}</div>`);
  else if(page === 'cult'){
    const html = daoWoundHtml();
    if(html && pageEl) pageEl.insertAdjacentHTML('beforeend', html);
  }else if(page === 'bag'){
    const html = archiveTeaserHtml();
    if(html && pageEl) pageEl.insertAdjacentHTML('beforeend', html);
  }
}

function injectSettingsExtras(body){
  if(!body || body.querySelector('[data-v5plus-injected="settings"]')) return;
  body.insertAdjacentHTML('beforeend', settingsExtraHtml());
}

function injectFeatureExtras(body, fid){
  if(!body || !fid) return;
  if(body.dataset.v5plusFeatureInjected === fid) return;
  body.dataset.v5plusFeatureInjected = fid;
  let html = '';
  if(fid === 'people') html += npcNetworkHtml();
  html += featureMasteryHtml(fid);
  if(fid === 'exploreSecret') html += '<div class="v5plus-card"><div class="v5plus-card-head"><b>延寿四法</b><span class="v5plus-muted">寿元是这一世最真实的刻度</span></div><button class="v5plus-btn primary block" data-v5plus="openLifespan">打开命火 · 年轮</button></div>';
  if(html) body.insertAdjacentHTML('beforeend', `<div class="v5plus-feature-extras">${html}</div>`);
}

function injectModalExtras(){
  const sheet = document.querySelector('#modalRoot .modal-sheet');
  if(!sheet) return;
  const body = sheet.querySelector('.modal-body');
  if(!body) return;
  const head = sheet.querySelector('.modal-head h2');
  const title = head ? String(head.textContent || '') : '';
  if(title.indexOf('设置') >= 0) injectSettingsExtras(body);
  if(body.dataset && body.dataset.panel) injectFeatureExtras(body, body.dataset.panel);
  const sig = title + '|' + String(body.textContent || '').slice(0, 120);
  if(sheet.__v5CutSig !== sig && /一刀惊世|切涨\s*·|神源现世/.test(sheet.textContent || '')){
    sheet.__v5CutSig = sig;
    showCinematic('cut', '一刀切涨', '石破天惊，灵源现世');
  }
}

function refreshSettingsExtras(){
  document.querySelectorAll('.v5plus-settings-extra').forEach(el => {
    try { el.outerHTML = settingsExtraHtml(); } catch(_){}
  });
}

/* ==================== 十二、交互委托与旧玩法阅历记录 ==================== */

const LEGACY_FEATURE_BY_ACTION = {
  expAct:'explore', travelGoV4:'travel', travelGo:'travel',
  alchStart:'alchemy', alchPick:'alchemy', alchAgain:'alchemy', upgradeFurnace:'alchemy',
  craftV4:'customCraft', plantCrop:'farm', tendCrop:'farm', harvestCrop:'farm',
  plantGarden:'garden', tendGarden:'garden', petAct:'pet',
  goodsBuy:'market', goodsSell:'market', upgradeWh:'market',
  acceptBounty:'bounty', doBounty:'bounty', npcDo:'people', completeWish:'people',
  chooseJob:'identity', workJob:'identity', joinSect:'sect', sectTask:'sect', sectEx:'sect',
  drawFortune:'ming', burnFate:'ming', buyHome:'abode', homeRelax:'abode', repAct:'rep',
  refineLifeEmbryo:'exploreSecret', useLifePillNow:'exploreSecret',
  artStudy:'baoshu', artUp:'baoshu', forbExplore:'forbidden', forbPurify:'forbidden',
  djStudy:'dj', srcCut:'sourceGamble', srcStudy:'sourceGamble',
  dwForge:'divineWeapon', dwTemper:'divineWeapon', dwInfuse:'divineWeapon',
  gbChallenge:'geniusBoard', gbWatch:'geniusBoard'
};

function legacyFeatureFor(el){
  if(!el) return null;
  const act = el.dataset.v4 || el.dataset.v4act || el.dataset.v5act || '';
  return LEGACY_FEATURE_BY_ACTION[act] || null;
}

function handleDeath(reason){
  if(!state || !state.created || !state.mortalDead) return;
  const snap = archiveCurrentLife(state, reason || '寿尽');
  if(!state._v5DeathCinema){
    state._v5DeathCinema = true;
    showCinematic('death', '命火熄灭', `${state.name || '无名'}的一生，归于岁月`);
    try { addLog(`${state.name || '无名'}寿尽坐化，这一世的因果已封存为前世档案。`); } catch(_){}
  }
  if(snap) callSave();
}

function handleV5PlusClick(ev){
  const target = ev.target && ev.target.closest ? ev.target : null;
  if(!target) return;
  const btn = target.closest('[data-v5plus]');
  if(btn){
    const act = btn.dataset.v5plus;
    ev.preventDefault();
    ev.stopPropagation();
    ev.stopImmediatePropagation();
    try { vibrate('tap'); } catch(_){}
    if(act === 'openLifespan') openLifespanPanel();
    else if(act === 'openEcho') openEchoPanel();
    else if(act === 'openTalent') openTalentPanel();
    else if(act === 'openArchive') openArchivePanel();
    else if(act === 'openLifeCard') openLifeCardModal();
    else if(act === 'backFeature'){
      const fid = btn.dataset.fid;
      try { closeModal(); } catch(_){}
      if(fid && V3.v4ui && V3.v4ui.openFeature) V3.v4ui.openFeature(fid);
    }
    else if(act === 'backLifespan'){ try { closeModal(); } catch(_){} openLifespanPanel(); }
    else if(act === 'backTalent'){ try { closeModal(); } catch(_){} openTalentPanel(); }
    else if(act === 'backArchive'){ try { closeModal(); } catch(_){} openArchivePanel(); }
    else if(act === 'lifeExtend'){
      const res = chooseLifeExtension(btn.dataset.method, btn.dataset.npc || null);
      if(res && res.ok){ handleDeath('寿尽'); if(!state.mortalDead) showResultModal(res, {reopenLifespan:true}); }
      else safeToast((res && res.text) || '此路暂不可行');
    }
    else if(act === 'healDao'){
      const res = healDaoWounds();
      if(res && res.ok) showResultModal(res, {reopenLifespan:true});
      else safeToast((res && res.text) || '没有可疗愈的道伤');
    }
    else if(act === 'huntAuto'){ autoResolveHunt(); }
    else if(act === 'woundDetail'){ openBattleRecord(btn.dataset.id); }
    else if(act === 'echoOpen') activateEcho(btn.dataset.id);
    else if(act === 'talentAwaken'){
      const res = T && T.awakenBranch(btn.dataset.id, btn.dataset.branch);
      if(res && res.ok){ handleDeath('寿尽'); if(!state.mortalDead) showResultModal(res, {reopenTalent:true}); }
      else safeToast((res && res.text) || '觉醒条件不足');
    }
    else if(act === 'talentRefine'){
      const res = T && T.refineTalent(btn.dataset.id);
      if(res && res.ok){ handleDeath('寿尽'); if(!state.mortalDead) showResultModal(res, {reopenTalent:true}); }
      else safeToast((res && res.text) || '洗练条件不足');
    }
    else if(act === 'npcExtend'){
      const res = extendNpcLife(btn.dataset.id, btn.dataset.method || 'elixir');
      if(res && res.ok) showResultModal(res, {backFeature:'people'});
      else safeToast((res && res.text) || '无法为故人延寿');
    }
    else if(act === 'npcFarewell'){
      const res = farewellNpc(btn.dataset.id);
      if(res && res.ok) showResultModal(res, {backFeature:'people'});
      else safeToast((res && res.text) || '此刻尚不能送终');
    }
    else if(act === 'npcRelic'){
      const res = inheritNpcRelic(btn.dataset.id);
      if(res && res.ok) showResultModal(res, {backFeature:'people'});
      else safeToast((res && res.text) || '没有可继承的遗物');
    }
    else if(act === 'npcReunion'){
      const res = reunionNpc(btn.dataset.id);
      if(res && res.ok) showResultModal(res, {backFeature:'people'});
      else safeToast((res && res.text) || '故人已不在人世');
    }
    else if(act === 'masteryAct'){
      const res = performMasteryAction(btn.dataset.fid, Number(btn.dataset.tier) || 1);
      if(res && res.ok){ handleDeath('寿尽'); if(!state.mortalDead) showResultModal(res, {backFeature:btn.dataset.fid}); }
      else safeToast((res && res.text) || '行动条件不足');
    }
    else if(act === 'dailyClaim'){
      const res = claimDailyOracle();
      if(res && res.ok) showResultModal(res, {reopenArchive:true});
      else safeToast((res && res.text) || '今日天机已领');
    }
    else if(act === 'copyLifeCard'){
      copyV5Text((currentLifeCard && currentLifeCard.text) || buildLifeShareCard(state));
    }
    else if(act === 'downloadLifeCard'){
      try {
        const data = currentLifeCard || {canvas:drawLifeCard(state), text:buildLifeShareCard(state)};
        const link = document.createElement('a');
        link.download = `尘缘问道-${state.name || '这一世'}-命途短卡.png`;
        link.href = data.canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        link.remove();
        safeToast('短卡已生成，请保存图片');
      } catch(_) { safeToast('当前浏览器无法下载图片'); }
    }
    else if(act === 'setFont'){
      if(state && state.created){
        const p = ensureP(state);
        p.ui.fontScale = ['normal','large','xlarge'].includes(btn.dataset.size) ? btn.dataset.size : 'normal';
        applyUiPrefs(); callSave(); refreshSettingsExtras();
      }
    }
    else if(act === 'toggleEyeCare' || act === 'toggleReduceMotion' || act === 'toggleVibration'){
      if(state && state.created){
        const p = ensureP(state);
        if(act === 'toggleEyeCare') p.ui.eyeCare = !p.ui.eyeCare;
        else if(act === 'toggleReduceMotion') p.ui.reduceMotion = !p.ui.reduceMotion;
        else p.ui.vibration = p.ui.vibration === false;
        applyUiPrefs(); callSave(); refreshSettingsExtras();
      }
    }
    return;
  }
  const legacy = target.closest('[data-v4],[data-v4act],[data-v5act]');
  if(legacy && state && state.created){
    const fid = legacyFeatureFor(legacy);
    if(fid && MASTERY_DEFS[fid]){
      try { recordFeatureUse(fid, 1); callSave(); } catch(_){}
    }
  }
}

if(window.V5Kernel) window.V5Kernel.registerClick(handleV5PlusClick);
else window.addEventListener('click', handleV5PlusClick, true);

/* ==================== 十三、系统挂钩：时间、选择、轮回与叙事 ==================== */

function registerKernelHooks(){
  const K = window.V5Kernel;
  if(!K || K.__v5ChronicleRegistered) return;
  K.__v5ChronicleRegistered = true;

  K.on('sceneResolve', function(){
    try {
      if(state && state.created && state.mortalV4){
        const m = D.ensureMingTu(state);
        const act = m.active;
        const sc = act && act !== '__general_event__' ? D.SCENES[act] : null;
        const interrupt = !act || act === '__general_event__' || (sc && m.seen[act] && !sc.urgent && !sc.repeatable && m.lastResult && m.lastResult.nextId !== act);
        if(interrupt && pendingDueEcho(state)) pickDueRoot(state);
      }
    } catch(_){}
  });

  K.on('choice', function(ctx){
    if(!state || !state.created || !ctx) return;
    try {
      if(ctx.scene && ctx.choice){
        const rec = inferEcho(ctx.scene, ctx.choice, ctx.result || {});
        if(rec) addEchoRecord(rec);
      }
    } catch(_){}
    try { afterTimeAdvance(); } catch(_){}
    try { syncCollections(state); } catch(_){}
    callSave();
  });

  K.on('timeAdvance', function(){ try { afterTimeAdvance(); } catch(_){} });
  K.on('worldAdvance', function(){ try { afterTimeAdvance(); } catch(_){} });
  K.on('lifespanCheck', function(){ try { handleDeath('寿尽'); } catch(_){} });

  K.on('breakDone', function(res){
    const major = !!(state && state.layer === 9);
    try {
      if(res && res.died) handleDeath('寿尽');
      else if(res && res.success) showCinematic(major ? 'tribulation' : 'break', major ? '渡劫成功' : '破境功成', res.afterLabel || '道途更进一重');
    } catch(_){}
    try { afterTimeAdvance(); } catch(_){}
  });

  K.on('beforeLifecycle', function(ctx){
    const old = (ctx && ctx.oldState) || state;
    if(!old || !old.v5plus) return;
    ctx.v5 = {
      meta: jsonClone(old.v5plus.meta),
      ui: jsonClone(old.v5plus.ui),
      full: jsonClone(old.v5plus)
    };
    if(old.created){
      try { archiveCurrentLife(old, ctx.kind === 'continueLegacy' ? '传承' : ctx.kind === 'reincarnateV4' ? '轮回' : '新开人生'); } catch(_){}
    }
  });

  K.on('afterLifecycle', function(ctx){
    if(!state || !state.created) return;
    const saved = (ctx && ctx.v5) || {};
    try {
      if(saved.meta || saved.ui) carryMetaToNewLife(saved.meta, saved.ui);
      if(ctx && ctx.kind === 'continueLegacy' && saved.full){
        const p = ensureP(state);
        ['mastery','chain','atlas','npc','echoes'].forEach(function(k){
          if(saved.full[k] !== undefined) p[k] = jsonClone(saved.full[k]);
        });
        p.echoSeq = Math.max(p.echoSeq || 0, saved.full.echoSeq || 0);
      }
      applyUiPrefs();
      callSave();
    } catch(_){}
  });

  K.on('render', function(){ try { setTimeout(injectAfterRender, 0); } catch(_){} });
  K.on('renderRestore', function(){ try { setTimeout(injectAfterRender, 0); } catch(_){} });
  K.on('modalReady', function(){ try { injectModalExtras(); } catch(_){} });

  K.on('sagaNovel', function(r, s){
    const st = s || state;
    if(r && r.text && st && st.created){
      try {
        const p = ensureP(st);
        const col = collectionStats(st);
        const done = (p.echoes || []).filter(function(e){ return e.status === 'resolved'; }).length;
        r.text += `\n\n【后世补记 · 因果图鉴】\n　　这一世留下因果回响 ${done} 段，命途图鉴收集度 ${col.overall}%，前世档案 ${p.meta.pastLives.length} 份。天赋 Build 与有限寿元，让每一步选择都成了后来者读到的伏笔。`;
      } catch(_){}
    }
    return r;
  });
  K.on('sagaShare', function(out, s){
    const st = s || state;
    if(st && st.created){
      try {
        const p = ensureP(st);
        const col = collectionStats(st);
        const done = (p.echoes || []).filter(function(e){ return e.status === 'resolved'; }).length;
        return String(out || '') + `\n🌌 因果回响：已了结 ${done} 段 · 图鉴 ${col.overall}% · 前世 ${p.meta.pastLives.length} 份`;
      } catch(_){}
    }
    return out;
  });
  K.on('sagaPoster', function(canvas, s){
    const st = s || state;
    if(!canvas || !st || !st.created) return;
    try {
      const ctx = canvas.getContext('2d');
      const p = ensureP(st);
      const col = collectionStats(st);
      const done = (p.echoes || []).filter(function(e){ return e.status === 'resolved'; }).length;
      ctx.save();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#365347';
      ctx.font = 'bold 18px "Songti SC","STSong","SimSun",serif';
      ctx.fillText(`因果回响 ${done} 段 · 图鉴 ${col.overall}% · 前世档案 ${p.meta.pastLives.length} 份`, 76, 1524);
      ctx.restore();
    } catch(_){}
  });

}

function bootV5Chronicle(){
  injectV5Styles();
  registerKernelHooks();
  applyUiPrefs();
  setTimeout(()=>{
    try { applyUiPrefs(); injectAfterRender(); injectModalExtras(); } catch(_){}
  }, 40);
}

/* ==================== 八、22 门人间玩法：三阶深度与产出链 ==================== */

const MASTERY_DEFS = {
  explore:   {tierNames:['识途','老练','宗师'], actions:['采药寻矿','深山猎妖','开辟秘境'], kind:'gather', special:'你在山涧尽头发现一处从未被人踏足的药圃，多采了几株灵草。'},
  travel:    {tierNames:['行脚','识路','踏遍山河'], actions:['短途跋涉','远行商路','寻访古渡'], kind:'travel', special:'你在一条废弃古道上遇到一位老船夫，听他讲了一段失传的渡口旧事。'},
  alchemy:   {tierNames:['学徒','丹师','丹道宗师'], actions:['照方抓药','三候炼丹','丹纹天成'], kind:'alchemy', special:'炉火将熄时忽然跳出一缕青色丹焰，这一炉丹药竟多凝了一枚。'},
  customCraft:{tierNames:['匠徒','巧匠','器道宗师'], actions:['打磨凡铁','刻纹画符','铸器开锋'], kind:'craft', special:'锤落最后一记时，器身自己发出一声清越长鸣，像是有了灵性。'},
  farm:      {tierNames:['农事','熟田','四时宗师'], actions:['翻土播种','引泉灌溉','灵田丰年'], kind:'farm', special:'一夜春雨过后，田里最不起眼的那一畦竟冒出了带着灵光的嫩芽。'},
  garden:    {tierNames:['识草','育苗','百草宗师'], actions:['辨认药性','移栽灵苗','催花结果'], kind:'garden', special:'一株快要枯死的灵植在你手里重新抽芽，叶片上还凝着一滴灵露。'},
  pet:       {tierNames:['相伴','通灵','万灵宗师'], actions:['喂食灵宠','林间遛兽','心意相通'], kind:'pet', special:'灵宠忽然咬住你的衣角，把你带到一处埋着旧物的小土坑前。'},
  market:    {tierNames:['小贩','行商','商道宗师'], actions:['摆摊叫卖','倒卖灵材','低买高卖'], kind:'market', special:'你从一位急着用钱的修士手里捡了个大漏，转手便赚了一笔。'},
  bounty:    {tierNames:['揭榜人','赏金猎手','悬赏宗师'], actions:['打听消息','追查匪踪','斩凶领赏'], kind:'combat', special:'你在悬赏目标身上搜出一枚刻着暗号的令牌，似乎牵出更大的鱼。'},
  people:    {tierNames:['相识','知交','红尘宗师'], actions:['登门拜访','置酒叙旧','成人之美'], kind:'social', special:'一位久未谋面的故人托人送来一封信，信里夹着一枚温热的旧玉。'},
  identity:  {tierNames:['入行','熟手','一行宗师'], actions:['替人跑腿','独立执业','开宗立派'], kind:'trade', special:'你这一手活儿做得漂亮，主顾逢人便夸，很快又带来几位新客人。'},
  sect:      {tierNames:['外门','内门','宗门柱石'], actions:['领取杂役','完成差事','代师授业'], kind:'sect', special:'执事长老当着众人夸了你一句，当月月俸多算了一成。'},
  ming:      {tierNames:['观星','知命','天机宗师'], actions:['排盘推演','观星望气','卜问吉凶'], kind:'fate', special:'星盘上的指针忽然自己转了一格，指向一个你从未留意过的方位。'},
  abode:     {tierNames:['安居','雅室','洞天宗师'], actions:['洒扫庭院','烹茶待客','布置洞府'], kind:'rest', special:'你在旧书架的夹层里翻出半卷前人的手札，上面记着几式养神法。'},
  rep:       {tierNames:['小有名气','名动一方','天下闻名'], actions:['行侠仗义','结交同道','立威扬名'], kind:'social', special:'茶楼里有人说书，讲到兴处竟提起了你的名字，满堂听客拍案叫好。'},
  exploreSecret:{tierNames:['闻寿','知寿','延寿宗师'], actions:['采延寿药','炼延寿丹','逆天改命'], kind:'life', special:'你在古方残页里找到一味被划掉的药引，似乎能补全延寿丹方。'},
  baoshu:    {tierNames:['认符','刻符','宝术宗师'], actions:['临摹骨文','淬炼符文','施展宝术'], kind:'art', special:'骨文在识海里忽然自己转了一圈，竟拼出一式你没见过的杀招。'},
  forbidden: {tierNames:['边缘','深入','禁区宗师'], actions:['探查灰雾','采禁区药','闯核心区'], kind:'forbidden', special:'你在禁区石壁上看到一行前人留言：「灰雾噬寿，却也养药。」'},
  dj:        {tierNames:['读经','悟经','帝经宗师'], actions:['诵读残页','参悟经义','以身合经'], kind:'scripture', special:'帝经残页无风自动，翻到某一页时，你听见一声极轻的叹息。'},
  sourceGamble:{tierNames:['看皮','辨纹','源术宗师'], actions:['挑石看皮','解石辨纹','赌切神源'], kind:'gamble', special:'你从一块废石里切出一缕精纯源气，围观的人顿时围了上来。'},
  divineWeapon:{tierNames:['淬铁','养兵','极道宗师'], actions:['温养神兵','注入精元','以战养器'], kind:'weapon', special:'神兵器身在夜里轻轻震颤，仿佛在回应远处某种古老的召唤。'},
  geniusBoard:{tierNames:['新秀','天骄','少年至尊'], actions:['观战学招','登台切磋','天骄争锋'], kind:'duel', special:'台下有位白发老者看了你很久，临走时留下一句：「后生可畏。」'}
};

const MASTERY_KIND_REWARD = {
  gather: t => ({st:30*t, bag:{herb:1+t, ore:1}, ins:t>=2?1:0}),
  travel: t => ({st:40*t, ins:t, bag:{jade:t>=2?1:0}}),
  alchemy: t => ({st:30*t, bag:{qiPill:t, herb:t}, ins:t>=2?1:0}),
  craft: t => ({st:30*t, bag:{ore:2*t}, ins:t>=2?1:0}),
  farm: t => ({st:35*t, bag:{herb:2*t, blood:t}}),
  garden: t => ({st:25*t, bag:{herb:2*t, jade:t>=3?1:0}}),
  pet: t => ({st:25*t, good:2*t, bag:{core:t}}),
  market: t => ({st:60*t, good:t>=2?2:0}),
  combat: t => ({st:50*t, atk:t, bag:{core:t}}),
  social: t => ({st:30*t, good:3*t, ins:t}),
  trade: t => ({st:50*t, good:t>=2?2:0}),
  sect: t => ({st:35*t, good:2*t, bag:{jade:t>=3?1:0}}),
  fate: t => ({st:25*t, ins:t+1}),
  rest: t => ({st:20*t, heart:-2*t, hp:20*t}),
  life: t => ({st:20*t, life:t>=3?1:0, ins:t}),
  art: t => ({st:25*t, ess:t, ins:t>=2?1:0}),
  forbidden: t => ({st:55*t, curse:t*2, bag:{jade:t}, ins:t}),
  scripture: t => ({st:30*t, ins:t+1, ess:t>=2?1:0}),
  gamble: t => ({st:80*t, heart:t, bag:{jade:t>=2?1:0}}),
  weapon: t => ({st:40*t, atk:t, bag:{ore:t}}),
  duel: t => ({st:70*t, atk:t, ins:t>=2?1:0})
};

const MASTERY_EVENTS = [
  {kind:'good', text:'你在{name}时偶遇一位前辈，对方随口指点了几句，令你豁然开朗。', r:{ins:1}},
  {kind:'gain', text:'你在{name}时发现一处意外的小机缘，收获比预想多了一些。', r:{st:50, bag:{jade:1}}},
  {kind:'risk', text:'你在{name}时出了点岔子，虽然及时补救，还是受了些损失。', r:{st:-30, heart:2}},
  {kind:'social', text:'你在{name}时结识了一位投缘的同行，两人交换了不少见闻。', r:{good:4, ins:1}},
  {kind:'rare', text:'你在{name}时触发了一段难得的机缘，连你自己都有些不敢相信。', r:{st:90, ins:2, bag:{jade:1}}}
];

const PRODUCTION_CHAIN = [
  {id:'farm', name:'灵田四时', desc:'春种秋收，先让灵田长出第一茬灵草'},
  {id:'alchemy', name:'丹房炼丹', desc:'以灵草开炉，炼出第一炉丹药'},
  {id:'market', name:'市井跑商', desc:'把丹药与灵材带入市井，换回第一桶金'},
  {id:'sect', name:'宗门事务', desc:'凭商贡与声望叩开宗门，领一份差事'},
  {id:'geniusBoard', name:'天骄战榜', desc:'名动道州，登上天骄战榜'}
];

function masteryMeta(fid){
  return MASTERY_DEFS[fid] || {tierNames:['入门','精通','宗师'], actions:['初试','熟练','大成'], kind:'gather', special:'你在日复一日的磨练中忽然有了一点新的领悟。'};
}

function featureMasteryEntry(fid){
  const p = ensureP(state);
  if(!p.mastery[fid]) p.mastery[fid] = {xp:0};
  return p.mastery[fid];
}

function recordFeatureUse(fid, amount){
  if(!state || !state.created || !fid || !MASTERY_DEFS[fid]) return null;
  const p = ensureP(state);
  const entry = featureMasteryEntry(fid);
  const before = masteryTier(entry.xp || 0);
  entry.xp = (entry.xp || 0) + Math.max(1, Number(amount) || 1);
  const after = masteryTier(entry.xp);
  if(after > before){
    const meta = masteryMeta(fid);
    const tierName = meta.tierNames[after - 1] || ('第' + after + '阶');
    try { addLog(`${metaNameOfFeature(fid)} 晋升至【${tierName}】`); } catch(_){}
    try { toast(`${metaNameOfFeature(fid)} · 晋入${tierName}`); } catch(_){}
    try { D.pushBookEntry(state, {type:'mastery', title:'百艺进阶 · ' + metaNameOfFeature(fid), choice:`${tierName}（第 ${after} 阶）`, text:`你在${metaNameOfFeature(fid)}上日复一日地打磨，终于跨过了一道看不见的门槛。新的行动与随机事件已经向你敞开。`, summary:`${metaNameOfFeature(fid)} 达到 ${tierName}`}); } catch(_){}
    safeSound('up');
    vibrate('break');
  }
  syncProductionChain();
  return {fid, xp:entry.xp, tier:after, leveled:after > before};
}

function metaNameOfFeature(fid){
  const d = D.FEATURE_DEFS.find(f => f.id === fid);
  return d ? d.name : fid;
}

function performMasteryAction(fid, tier){
  if(!alive()) return {ok:false, text:'当前无法行动'};
  if(!D.isUnlocked(fid)) return {ok:false, text:'此玩法尚未在命途剧情中解锁'};
  const meta = MASTERY_DEFS[fid];
  if(!meta) return {ok:false, text:'这门玩法尚未开放三阶修行'};
  tier = clamp(Number(tier) || 1, 1, 3);
  const entry = featureMasteryEntry(fid);
  const current = masteryTier(entry.xp || 0);
  if(current < tier) return {ok:false, text:`需先将「${metaNameOfFeature(fid)}」修至第 ${tier} 阶（当前阅历 ${entry.xp || 0}/8）`};
  const actionName = meta.actions[tier - 1] || meta.actions[0];
  const gains = [];
  const reward = (MASTERY_KIND_REWARD[meta.kind] || MASTERY_KIND_REWARD.gather)(tier);
  applyAtlasReward(reward, 1, gains);
  let extraText = '';
  let roll = Math.random();
  if(roll < 0.18 + tier * 0.06){
    const ev = MASTERY_EVENTS[Math.floor(Math.random() * MASTERY_EVENTS.length)];
    applyAtlasReward(ev.r, 1, gains);
    extraText += '\n\n' + ev.text.replace(/\{name\}/g, actionName);
  }else if(roll > 0.82){
    applyAtlasReward({st:30, ins:1}, 1, gains);
    extraText += '\n\n' + meta.special;
  }
  const months = tier;
  if(typeof spendMonths === 'function'){
    if(!spendMonths(months, `${metaNameOfFeature(fid)}·${actionName}`)) return {ok:false, text:'寿元已尽……'};
  }else{
    try { D.passMonths(months, `${metaNameOfFeature(fid)}·${actionName}`); } catch(_){}
  }
  if(state.mortalDead) return {ok:false, text:'寿元已尽……'};
  const rec = recordFeatureUse(fid, tier + 1);
  const title = `${metaNameOfFeature(fid)} · ${actionName}`;
  const text = `你花了 ${months} 个月，专心投入「${actionName}」。${extraText || '日复一日的打磨让你对这门手艺多了几分把握。'}`;
  try { D.pushBookEntry(state, {type:'mastery', title, choice:actionName, text, summary:gains.slice(0,3).join(' · '), gains:gains.slice(0,5)}); } catch(_){}
  syncCollections(state);
  callSave(); safeSound('success');
  return {ok:true, title, text, gains, mastery:rec};
}

function chainReady(id){
  const p = ensureP(state);
  const used = fid => !!(p.mastery[fid] && (p.mastery[fid].xp || 0) > 0);
  if(id === 'farm') return D.isUnlocked('farm') && used('farm');
  if(id === 'alchemy') return D.isUnlocked('alchemy') && used('alchemy');
  if(id === 'market') return D.isUnlocked('market') && used('market');
  if(id === 'sect') return D.isUnlocked('sect') && ((state.sect && state.sect !== 'wanderer') || used('sect'));
  if(id === 'geniusBoard') return D.isUnlocked('geniusBoard') && (((state.v34 && (state.v34.geniusRank || 0) > 0)) || used('geniusBoard'));
  return false;
}

function syncProductionChain(){
  if(!state || !state.created) return null;
  const p = ensureP(state);
  let guard = 0;
  while(p.chain.step < PRODUCTION_CHAIN.length && guard++ < PRODUCTION_CHAIN.length){
    const step = PRODUCTION_CHAIN[p.chain.step];
    if(!chainReady(step.id)) break;
    const gains = [];
    applyAtlasReward({st:100 * (p.chain.step + 1), qi:0.12, ins:1, bag:{jade:1}}, 1, gains);
    p.chain.completed.push({id:step.id, name:step.name, step:p.chain.step + 1, at:nowMonth(state)});
    p.chain.step++;
    p.chain.at = nowMonth(state);
    try {
      D.pushBookEntry(state, {type:'chain', title:'产出链贯通 · ' + step.name, choice:`第 ${p.chain.step} / ${PRODUCTION_CHAIN.length} 环`, text:`${step.desc}。灵田、丹炉、商路、宗门与天骄榜之间终于连成了一条完整的产出链，你的名字开始在这条链上流转。`, summary:gains.slice(0,3).join(' · '), gains:gains.slice(0,5)});
    } catch(_){}
    try { toast(`产出链贯通：${step.name}（${p.chain.step}/${PRODUCTION_CHAIN.length}）`); } catch(_){}
    safeSound('up');
  }
  return p.chain;
}

function featureMasteryHtml(fid){
  const meta = MASTERY_DEFS[fid];
  if(!meta) return '';
  const entry = featureMasteryEntry(fid);
  const xp = entry.xp || 0;
  const tier = masteryTier(xp);
  const nextNeed = tier === 1 ? 3 : tier === 2 ? 8 : null;
  const tierNames = meta.tierNames;
  const buttons = [1, 2, 3].map(t => {
    const unlocked = tier >= t;
    return `<button class="v5plus-btn ${unlocked ? (t === tier ? 'primary' : '') : ''}" data-v5plus="masteryAct" data-fid="${E(fid)}" data-tier="${t}" ${unlocked ? '' : 'disabled'}>
      <b>${E(meta.actions[t - 1] || '行动')}</b><small>${t} 阶 · 耗时 ${t} 月${unlocked ? '' : ' · 未解锁'}</small>
    </button>`;
  }).join('');
  return `<div class="v5plus-card v5plus-mastery" id="v5plusMastery_${E(fid)}">
    <div class="v5plus-card-head"><b>三阶深度 · ${E(metaNameOfFeature(fid))}</b><span class="v5plus-muted">阅历 ${xp}${nextNeed ? ` / ${nextNeed}` : ' · 已臻宗师'}</span></div>
    <div class="v5plus-tier-row">${tierNames.map((n, i) => `<span class="v5plus-tier ${tier >= i + 1 ? 'on' : ''} ${tier === i + 1 ? 'cur' : ''}">${i + 1} 阶 · ${E(n)}</span>`).join('')}</div>
    <div class="v5plus-bar"><i style="width:${tier >= 3 ? 100 : Math.min(100, Math.round((xp - (tier === 1 ? 0 : tier === 2 ? 3 : 0)) / (tier === 1 ? 3 : 5) * 100))}%"></i></div>
    <div class="v5plus-actions v5plus-mastery-actions">${buttons}</div>
    <div class="v5plus-muted">每阶解锁新行动与随机事件；反复使用原有玩法也会积累阅历。</div>
  </div>`;
}

function chainOverviewHtml(){
  if(!state || !state.created) return '';
  const p = ensureP(state);
  const step = p.chain.step || 0;
  const rows = PRODUCTION_CHAIN.map((c, i) => {
    const done = i < step;
    const current = i === step;
    return `<div class="v5plus-chain-step ${done ? 'done' : ''} ${current ? 'cur' : ''}">
      <span class="v5plus-chain-dot">${done ? '✓' : i + 1}</span>
      <div><b>${E(c.name)}</b><small>${E(c.desc)}</small></div>
      <span class="v5plus-tag ${done ? 'green' : current ? 'gold' : ''}">${done ? '已贯通' : current ? '进行中' : '未开启'}</span>
    </div>`;
  }).join('');
  return `<div class="v5plus-card" id="v5plusChainBox">
    <div class="v5plus-card-head"><b>人间产出链 · 五环相生</b><span class="v5plus-muted">${step} / ${PRODUCTION_CHAIN.length}</span></div>
    <div class="v5plus-chain">${rows}</div>
    <div class="v5plus-muted">灵田 → 炼丹 → 跑商 → 宗门 → 天骄榜。依次完成每一环，会得到额外奖励并记入命途手札。</div>
  </div>`;
}

/* ==================== 九、招式对轰：宝术 × 神兵 × 体质 ==================== */

const V5_WEAPON_INFO = {
  taihuang:{name:'太皇剑', glyph:'剑'},
  hundun:{name:'混沌钟', glyph:'钟'},
  zhenlong:{name:'真龙战戟', glyph:'戟'}
};
const V5_BOSS_LINES = [
  '「蝼蚁，也敢挡我的路？」',
  '「有点意思，你配让我认真了。」',
  '「能逼我走到这一步，你足以自傲——然后去死吧！」'
];
const V5_DOMAIN_DEFS = {
  sword:{id:'sword', name:'剑域', desc:'剑意笼罩四方：攻伐 +25%，所受伤害 -12%。', atk:1.25, taken:0.88},
  body:{id:'body', name:'圣体异象', desc:'金色血气镇世：攻伐 +18%，所受伤害 -25%。', atk:1.18, taken:0.75},
  devour:{id:'devour', name:'归墟黑洞', desc:'吞噬万物精气：攻伐 +20%，每回合吸取对手气血。', atk:1.2, taken:0.85, drain:0.05}
};
const V5_INTENTS = {
  claw:   {move:'claw', name:'妖爪扑击', breakable:true, hint:'伤害中等：可用灵盾守御，或身法游斗借机反击', counter:'shield'},
  sweep:  {move:'sweep', name:'横扫千军', breakable:true, hint:'伤害偏高：推荐灵盾守御硬吃，或身法游斗闪避', counter:'shield'},
  gather: {move:'gather', name:'凝聚妖气', breakable:true, hint:'它正在蓄势——用破防一击打断，或先叠灵盾', counter:'break'},
  heavy:  {move:'heavy', name:'蓄势重击', breakable:true, hint:'毁灭一击！灵盾守御可挡下大半，破防一击能打断', counter:'shield'}
};
const V5_DMG_LABELS = {strike:'御剑猛攻', art:'骨文宝术', combo:'三合绝击', break:'破防一击', counter:'借势反击', other:'其他'};
let fightSeq = 0;
let autoRunning = false;
function rollFightIntent(f){
  if(!f) return Object.assign({}, V5_INTENTS.claw);
  const boss = !!f.boss;
  const atk = Number(f.atk) || 1;
  if(f.charging){
    return Object.assign({}, V5_INTENTS.heavy, {min:Math.max(2, Math.round(atk * 1.55)), max:Math.max(3, Math.round(atk * 2.05))});
  }
  const r = Math.random();
  let key = 'claw';
  if(r < (boss ? 0.26 : 0.18)) key = 'gather';
  else if(r < (boss ? 0.58 : 0.46)) key = 'sweep';
  const base = V5_INTENTS[key];
  const mulMin = key === 'sweep' ? 0.95 : key === 'claw' ? 0.72 : 0;
  const mulMax = key === 'sweep' ? 1.25 : key === 'claw' ? 1.0 : 0;
  return Object.assign({}, base, {min:Math.max(1, Math.round(atk * mulMin)), max:Math.max(2, Math.round(atk * mulMax))});
}
function recordFightDmg(f, key, amount){
  if(!f) return;
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if(!n) return;
  f.dmgBy = f.dmgBy || {};
  f.dmgBy[key] = (f.dmgBy[key] || 0) + n;
  f.dmgTotal = (f.dmgTotal || 0) + n;
}
function dmgBreakdownHtml(f){
  const rows = Object.keys(f.dmgBy || {}).filter(k => f.dmgBy[k] > 0).sort((a,b) => f.dmgBy[b] - f.dmgBy[a]);
  if(!rows.length) return '';
  const total = Math.max(1, f.dmgTotal || rows.reduce((a,k) => a + f.dmgBy[k], 0));
  return `<div class="v5plus-fight-breakdown"><div class="v5plus-fight-breakdown-head"><b>伤害构成</b><span>共 ${total} 点 · ${f.turn || 1} 回合</span></div>${rows.map(k => {
    const val = f.dmgBy[k];
    const pct = Math.round(val / total * 100);
    return `<div class="v5plus-fight-bd-row"><span>${E(V5_DMG_LABELS[k] || k)}</span><i><b style="width:${pct}%"></b></i><em>${val} · ${pct}%</em></div>`;
  }).join('')}${f.takenTotal ? `<div class="v5plus-muted">本场承受伤害 ${f.takenTotal} 点 · 道伤来源可在命火面板追溯</div>` : ''}</div>`;
}
function fightIntentHtml(f){
  const it = f.intent || (f.intent = rollFightIntent(f));
  const heavy = it.move === 'heavy' || it.move === 'gather';
  return `<div class="v5plus-intent ${heavy ? 'danger' : ''}">
    <div class="v5plus-intent-head"><span>敌方意图</span><b>${E(it.name)}</b>${it.breakable ? '<em>可破防</em>' : ''}</div>
    <div class="v5plus-intent-body"><span>伤害区间 <b>${it.min}–${it.max}</b></span><span>推荐应对：<b>${it.counter === 'break' ? '破防一击' : '灵盾守御'}</b></span></div>
    <small>${E(it.hint)}</small>
  </div>`;
}

function bodyTalentOf(s){
  if(!T) return null;
  const list = T.ownedList(s);
  for(const id of list){
    const t = T.T_MAP[id];
    if(!t) continue;
    const tags = t.tags || [];
    if(tags.includes('shenti') || tags.includes('body')) return {id, name:t.name, tags};
  }
  return null;
}

function domainFor(s){
  if(T){
    if(T.hasTag(s, 'devour') || T.hasTag(s, 'demon')) return V5_DOMAIN_DEFS.devour;
    if(T.hasTag(s, 'shenti') || T.hasTag(s, 'body')) return V5_DOMAIN_DEFS.body;
  }
  return V5_DOMAIN_DEFS.sword;
}

function enhanceFight(f, opts){
  if(!f) return f;
  if(f.__v5Enhanced) return f;
  f.__v5Enhanced = true;
  fightSeq++;
  f.battleId = 'btl-' + nowMonth(state) + '-' + fightSeq;
  f.dmgBy = f.dmgBy || {};
  f.dmgTotal = f.dmgTotal || 0;
  f.takenTotal = f.takenTotal || 0;
  f.intent = null;
  f.boss = !!(f.boss || (opts && opts.boss));
  f.phase = 1;
  f.maxPhases = f.boss ? 3 : 2;
  f.phaseLines = f.boss ? V5_BOSS_LINES.slice() : ['「你比我想的难缠。」', '「那就拼命吧！」'];
  f.playerCharge = 0;
  f.breakMeter = 0;
  f.breakTurns = 0;
  f.domain = null;
  f.domainTurns = 0;
  f.turn = f.turn || 1;
  if(!f.intent) f.intent = rollFightIntent(f);
  return f;
}

function checkFightPhase(f){
  if(!f || f.over) return;
  const ratio = Math.max(0, f.hp) / Math.max(1, f.maxHp);
  const thresholds = f.boss ? [0.68, 0.32] : [0.42];
  let target = 1;
  for(const t of thresholds) if(ratio <= t) target++;
  target = Math.min(target, f.maxPhases);
  if(target > f.phase){
    f.phase = target;
    const line = f.phaseLines[Math.min(f.phaseLines.length - 1, f.phase - 1)] || '「来战！」';
    f.log.push(`【第 ${f.phase} 阶段】${f.name}${line}`);
    f.atk = Math.round((f.atk || 1) * 1.12);
    f.charging = false;
    if(f.boss){
      const st = stats();
      state.hp = Math.min(st.maxHp, state.hp + Math.round(st.maxHp * 0.08));
      f.log.push('Boss 气势暴涨，你借机稳住心神，气血略复。');
    }
    safeSound('awaken');
    vibrate('break');
  }
}

function fightBarHtml(label, cur, max, color, extra){
  const pct = Math.max(0, Math.min(100, max > 0 ? cur / max * 100 : 0));
  return `<div class="v5plus-fight-bar"><div class="v5plus-fight-lbl"><span>${E(label)}${extra || ''}</span><b>${Math.max(0, Math.ceil(cur))}/${Math.ceil(max)}</b></div><div class="v5plus-bar"><i style="width:${pct}%;background:${color}"></i></div></div>`;
}

function renderFightV5(){
  const f = window.__v4Fight;
  if(!f) return;
  if(autoRunning) return;
  enhanceFight(f);
  const st = stats();
  const v = S.ensureV34(state);
  const weapon = v.weaponId ? (V5_WEAPON_INFO[v.weaponId] || {name:v.weaponId}) : null;
  const body = bodyTalentOf(state);
  const arts = (typeof S.v5ArtsList === 'function') ? S.v5ArtsList() : [];
  const art = arts[0] || null;
  const healCount = typeof countBag === 'function' ? countBag('healPill') : 0;
  const chargePips = Array.from({length:3}, (_, i) => `<i class="${(f.playerCharge || 0) > i ? 'on' : ''}"></i>`).join('');
  const breakPips = Array.from({length:4}, (_, i) => `<i class="${(f.breakMeter || 0) > i ? 'on' : ''}"></i>`).join('');
  const comboMissing = [];
  if(!art) comboMissing.push('骨文宝术');
  if(!weapon) comboMissing.push('极道神兵');
  if(!body) comboMissing.push('炼体天赋');
  const domain = domainFor(state);
  const phaseHtml = `<div class="v5plus-fight-phases">${Array.from({length:f.maxPhases}, (_, i) => `<span class="${f.phase > i ? 'on' : ''} ${f.phase === i + 1 ? 'cur' : ''}">${i + 1}</span>`).join('<em>→</em>')}</div>`;
  const logHtml = (f.log || []).slice(-6).map(l => `<div>${E(l)}</div>`).join('');
  const rec = f.intent ? f.intent.counter : '';
  const recCls = move => (rec === move ? ' rec' : '');
  const autoReport = f.autoReport ? `<div class="v5plus-auto-report"><b>自动推演战报</b><span>${E(f.autoReport.summary)}</span></div>` : '';
  const actionHtml = f.over ? `${dmgBreakdownHtml(f)}${autoReport}<button class="btn primary block" data-close="1">${f.over === 'win' ? '打扫战场，收下战利品' : '带伤回城，好生休养'}</button>` :
    `<div class="v5plus-fight-actions">
      <button class="v5plus-move${recCls('strike')}" data-v4act="huntMove" data-move="strike"><b>御剑猛攻</b><small>耗灵 8% · 破防 +1${f.playerCharge ? ' · 将释放蓄势' : ''}</small></button>
      <button class="v5plus-move${recCls('shield')}" data-v4act="huntMove" data-move="shield"><b>灵盾守御</b><small>减伤 65% · 回灵 20% · 破防 +1${rec === 'shield' ? ' · 推荐应对' : ''}</small></button>
      <button class="v5plus-move${recCls('dodge')}" data-v4act="huntMove" data-move="dodge"><b>身法游斗</b><small>55% 闪避 · 回血 8% · 反击</small></button>
      <button class="v5plus-move${recCls('charge')}" data-v4act="huntMove" data-move="charge"><b>蓄势待发</b><small>蓄力 +1（最高 3 层）· 回灵 12%</small></button>
      <button class="v5plus-move${(f.breakMeter || 0) >= 2 ? ' gold' : ''}${recCls('break')}" data-v4act="huntMove" data-move="break"><b>破防一击</b><small>需 2 格破防 · 打断蓄力 · 敌方易伤 2 回合${rec === 'break' ? ' · 推荐应对' : ''}</small></button>
      <button class="v5plus-move${f.domainTurns > 0 ? ' on' : ''}" data-v4act="huntMove" data-move="domain"><b>展开领域 · ${E(domain.name)}</b><small>耗灵 22% · 持续 3 回合${f.domainTurns > 0 ? ' · 剩余 ' + f.domainTurns : ''}</small></button>
      <button class="v5plus-move${comboMissing.length ? '' : ' gold'}" data-v4act="huntMove" data-move="combo" ${comboMissing.length ? 'disabled' : ''}><b>三合绝击</b><small>${comboMissing.length ? '缺：' + E(comboMissing.join(' / ')) : '宝术 × 神兵 × 体质 · 耗灵 30%'}</small></button>
      ${art ? `<button class="v5plus-move" data-v4act="huntMove" data-move="art"><b>骨文宝术 · ${E(art.short || art.name)}</b><small>耗灵 20% · 真伤破甲 · 破防 +1</small></button>` : ''}
      ${healCount > 0 ? `<button class="v5plus-move" data-v4act="huntMove" data-move="heal"><b>服回春丹（余 ${healCount}）</b><small>回复 45% 气血</small></button>` : ''}
      ${f.boss ? '' : `<button class="v5plus-move auto" data-v5plus="huntAuto"><b>自动推演</b><small>由你当前招式自动打完这场小怪战，并生成战报</small></button>`}
    </div>`;
  const html = `<div class="modal-head"><h2>${f.boss ? '强敌当前' : '山野遭遇'} · ${E(f.name)}</h2>${f.over ? '<button class="icon-btn" data-close="1">✕</button>' : ''}</div>
    <div class="modal-body">
      <div class="v5plus-fight">
        <div class="v5plus-fight-top">
          <span class="v5plus-tag ${f.boss ? 'red' : 'gold'}">${f.boss ? 'Boss' : '遭遇'} · 第 ${f.phase}/${f.maxPhases} 阶段</span>
          <span class="v5plus-tag">${weapon ? '神兵 · ' + E(weapon.name) + ' Lv.' + (v.weaponLv || 1) : '未铸神兵'}</span>
          <span class="v5plus-tag">${body ? '体质 · ' + E(body.name) : '凡体'}</span>
        </div>
        ${phaseHtml}
        ${fightBarHtml(state.name + ' · 气血', state.hp, st.maxHp, '#3e7d63')}
        ${fightBarHtml(state.name + ' · 灵力', state.mp, st.maxMp, '#4c6f9e')}
        ${fightBarHtml(f.name + (f.charging ? '（蓄势猛击中！）' : ''), f.hp, f.maxHp, '#b03a2c', f.breakTurns > 0 ? ' · 破防易伤' : '')}
        ${f.over ? '' : fightIntentHtml(f)}
        <div class="v5plus-fight-meters">
          <div><span>蓄势</span><div class="v5plus-pips">${chargePips}</div></div>
          <div><span>破防</span><div class="v5plus-pips gold">${breakPips}</div></div>
          <div><span>领域</span><b>${f.domainTurns > 0 && f.domain ? E(f.domain.name) + ' ' + f.domainTurns + ' 回合' : '未展开'}</b></div>
        </div>
        <div class="v5plus-fight-log">${logHtml}</div>
        ${actionHtml}
      </div>
    </div>`;
  openModal(html, true);
}

function saveBattleRecord(f, outcome){
  const p = ensureP(state);
  p.combat.battles = p.combat.battles || {};
  const id = f.battleId || ('btl-' + nowMonth(state) + '-' + (++fightSeq));
  f.battleId = id;
  const rec = {
    id, enemy: f.name, boss: !!f.boss, outcome: outcome || f.over || 'win',
    turns: f.turn || 1, at: nowMonth(state), phase: f.phase || 1,
    dmgBy: jsonClone(f.dmgBy || {}), dmgTotal: f.dmgTotal || 0, takenTotal: f.takenTotal || 0,
    log: (f.log || []).slice(-14), auto: !!f.autoReport
  };
  p.combat.battles[id] = rec;
  const keys = Object.keys(p.combat.battles);
  if(keys.length > 16){
    keys.sort((a,b) => (p.combat.battles[a].at || 0) - (p.combat.battles[b].at || 0));
    keys.slice(0, keys.length - 16).forEach(k => { delete p.combat.battles[k]; });
  }
  return rec;
}

function openBattleRecord(battleId){
  const p = ensureP(state);
  const rec = p.combat.battles && p.combat.battles[battleId];
  if(!rec){ try { toast('没有找到那场战斗的记录'); } catch(_){} return; }
  const rows = Object.keys(rec.dmgBy || {}).filter(k => rec.dmgBy[k] > 0).sort((a,b) => rec.dmgBy[b] - rec.dmgBy[a]).map(k => `<div class="v5plus-list-row"><span>${E(V5_DMG_LABELS[k] || k)}</span><small>${rec.dmgBy[k]} 点</small></div>`).join('');
  openV5Modal('道伤溯源 · ' + rec.enemy,
    `<div class="v5plus-card"><div class="v5plus-card-head"><b>${E(rec.enemy)}</b><span class="v5plus-tag ${rec.boss ? 'red' : 'gold'}">${rec.boss ? 'Boss' : '遭遇'} · ${rec.turns} 回合 · ${rec.outcome === 'win' ? '胜' : rec.outcome === 'lose' ? '败' : '战至中途'}</span></div><div class="v5plus-muted">发生于第 ${rec.at} 月${rec.auto ? ' · 自动推演' : ''}</div>${rows || '<div class="v5plus-muted">未记录到伤害构成</div>'}<div class="v5plus-muted">承受伤害合计 ${rec.takenTotal || 0} 点</div></div><div class="v5plus-card"><div class="v5plus-card-head"><b>战斗回放</b></div><div class="v5plus-fight-log">${(rec.log || []).map(l => `<div>${E(l)}</div>`).join('')}</div></div>`,
    '<button class="v5plus-btn block" data-close="1">收起记录</button>', false);
}

function addCombatWound(f, isBoss){
  const p = ensureP(state);
  const v = S.ensureV34(state);
  const penalty = isBoss ? 5 : 3;
  const rec = saveBattleRecord(f, f.over || 'ongoing');
  const w = {name:(isBoss ? '强敌' : '激战') + '道伤', desc:`与${f.name}死战留下的道伤，寿元与修炼皆受牵累`, lifePenaltyMonths:penalty, at:nowMonth(state), battleId:rec.id, source:`${f.name} · 第 ${f.turn || 1} 回合`};
  p.combat.wounds.push(w);
  if(p.combat.wounds.length > 8) p.combat.wounds.shift();
  state.curseLifeMonths = (state.curseLifeMonths || 0) + penalty;
  v.curse = v.curse || {months:0, stall:0.2};
  v.curse.stall = Math.min(0.55, (v.curse.stall || 0.2) + 0.04);
  f.log.push(`【道伤】${w.name}：寿元上限 -${penalty} 月，修炼滞涩 +4%（可在命火面板疗愈）。`);
  return w;
}

function finishHuntWin(f){
  f.hp = 0; f.over = 'win';
  const p = ensureP(state);
  const v = S.ensureV34(state);
  saveBattleRecord(f, 'win');
  const T = window.V5Talents;
  const rm = f.rewardMul || 1;
  const stones = Math.round((35 + (f.maxHp / 8 | 0) + ((state.realm || 0) * 15)) * rm);
  earnStones(stones); bagAdd('core', 2); bagAdd('ore', 2);
  const qGain = Math.round(qiMax() * 0.2); addQi(qGain);
  v.huntWins = (v.huntWins || 0) + 1;
  p.combat.wins = (p.combat.wins || 0) + 1;
  if(f.boss){
    v.bossKills = (v.bossKills || 0) + 1;
    p.combat.bossKills = (p.combat.bossKills || 0) + 1;
    bagAdd('jade', 2);
    state.permaHp = (state.permaHp || 0) + 12;
    f.log.push('斩杀太古强敌，夺其本源精血：气血上限永久 +12、紫晶髓 ×2！');
  }
  if(f.essencePool){
    const essGain = Math.max(1, Math.round(f.essencePool));
    v.essence = (v.essence || 0) + essGain;
    f.log.push(`你在凶兽残骸中窥见原始骨文，宝术精元 +${essGain}！`);
  }
  if(f.curseChance && Math.random() < f.curseChance * (1 - (T ? T.curseResist(state) : 0))){
    const cm = 6 + Math.floor(Math.random() * 7);
    state.curseLifeMonths = (state.curseLifeMonths || 0) + cm;
    v.curse = v.curse || {months:0, stall:0.2};
    v.curse.months = (v.curse.months || 0) + cm / 12;
    v.curse.stall = Math.min(0.55, (v.curse.stall || 0.2) + 0.06);
    f.log.push(`【岁月诅咒】禁区灰雾趁你力竭侵入经脉：寿元上限 -${cm} 个月，修炼速度受损（可在「禁区探秘」净化）！`);
  }
  const woundChance = f.boss ? 1 : (f.phase >= 3 ? 0.6 : 0.22);
  if(Math.random() < woundChance) addCombatWound(f, f.boss);
  if(T){ const tMsg = T.onHuntWin(state, f, v); if(tMsg) f.log.push(tMsg); }
  state.stats.kills = (state.stats.kills || 0) + 1;
  p.combat.phasesSeen = (p.combat.phasesSeen || 0) + Math.max(0, (f.phase || 1) - 1);
  f.log.push(`【战斗胜利】${f.name}轰然倒地化作一团黑气散去！你获得灵石 ${stones}、妖丹×2、玄铁×2，实战磨砺令修为 +${F(qGain)}。`);
  safeSound('success');
  if(typeof spendMonths === 'function'){
    if(!spendMonths(1, '山野斗妖')) f.log.push('历尽生死归来，你却感到寿元已走到了尽头……');
  }
  callSave();
  if(state.mortalDead){ try { closeModal(); } catch(_){} }
  else renderFightV5();
  try { renderHeader(); } catch(_){}
  afterTimeAdvance();
  return {ok:true, over:'win'};
}

function v5HuntMove(move){
  const f = window.__v4Fight;
  if(!f || f.over) return {ok:false};
  if(!alive()) return {ok:false};
  enhanceFight(f);
  const st = stats();
  const T = window.V5Talents;
  const star = (typeof S.starNow === 'function') ? S.starNow(state) : {hunt:1};
  const huntMul = T ? T.mult(state, 'huntDmg') : 1;
  const takenMul = T ? T.mult(state, 'dmgTaken') : 1;
  const dodgeBonus = T ? T.val(state, 'dodgeBonus') : 0;
  const v = S.ensureV34(state);
  const arts = (typeof S.v5ArtsList === 'function') ? S.v5ArtsList() : [];
  const weapon = v.weaponId ? (V5_WEAPON_INFO[v.weaponId] || {name:v.weaponId}) : null;
  const weaponAtk = v.weaponAtk || 0;
  const body = bodyTalentOf(state);
  const domainAtk = (f.domainTurns > 0 && f.domain && f.domain.atk) ? f.domain.atk : 1;
  const domainTaken = (f.domainTurns > 0 && f.domain && f.domain.taken) ? f.domain.taken : 1;
  let counterMult = 0;
  let acted = true;

  if(move === 'heal'){
    if(typeof countBag !== 'function' || countBag('healPill') < 1){ try { toast('没有回春丹'); } catch(_){} return {ok:false}; }
    if(typeof removeBag === 'function') removeBag('healPill', 1);
    const h = Math.round(st.maxHp * 0.45);
    state.hp = Math.min(st.maxHp, state.hp + h);
    f.log.push(`你服下一枚回春丹，暖流化开，气血恢复 ${h}。`);
    counterMult = 0.5;
  }else if(move === 'art'){
    if(!arts.length){ try { toast('尚未参悟骨文宝术，去大荒剧情或骨文宝术面板结缘吧'); } catch(_){} return {ok:false}; }
    const art = arts[0];
    const cost = Math.round(st.maxMp * 0.2);
    if(state.mp < cost){ try { toast('灵力不足，先灵盾守御回灵或服养元丹！'); } catch(_){} return {ok:false}; }
    state.mp -= cost;
    const lvMul = 1 + Math.min(8, art.lv || 1) * 0.12;
    let dmg = Math.max(10, Math.round((st.atk * 2.1 * lvMul + (art.power || 0) * 2.4) * huntMul * domainAtk * (0.92 + Math.random() * 0.18)));
    const pierce = art.pierce || 0.4;
    dmg = Math.max(1, Math.round(dmg - f.def * (1 - pierce)));
    if((f.playerCharge || 0) > 0){
      dmg = Math.round(dmg * (1 + 0.35 * f.playerCharge));
      f.log.push(`【蓄势爆发】${f.playerCharge} 层蓄势尽数灌入宝术！`);
      f.playerCharge = 0;
    }
    const crit = Math.random() < (st.crit || 0.1) + 0.08 + (T ? T.val(state, 'critBonus') : 0);
    if(crit) dmg = Math.round(dmg * 1.6);
    f.hp -= dmg;
    recordFightDmg(f, 'art', dmg);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    const lifesteal = (art.lifesteal || 0) + (T ? T.val(state, 'lifesteal') : 0);
    if(lifesteal > 0){
      const heal = Math.round(dmg * lifesteal);
      state.hp = Math.min(st.maxHp, state.hp + heal);
      f.log.push(`【宝术 · ${art.name}】符文凭空燃烧，太古凶兽虚影扑杀而下！造成 ${dmg} 点伤害${crit ? '（暴击）' : ''}，吞噬生机回复气血 ${heal}！`);
    }else{
      f.log.push(`【宝术 · ${art.name}】符文冲天而起，上古异象镇压四方！对${f.name}造成 ${dmg} 点恐怖伤害${crit ? '（符文暴击）' : ''}！`);
    }
    if(!f.essenceUsed && Math.random() < 0.18 + (T ? T.val(state, 'insightLuck') : 0)){
      f.essenceUsed = true;
      v.essence = (v.essence || 0) + 1;
      f.log.push(`你在搏杀间窥见 ${art.name} 的一缕原始骨文，宝术造诣 +1（宝术精元 +1，可在宝术面板升级）！`);
    }
    safeSound('hit');
  }else if(move === 'strike'){
    const mpUse = Math.min(state.mp, Math.round(st.maxMp * 0.08));
    state.mp -= mpUse;
    const crit = Math.random() < (st.crit || 0.1) + (T ? T.val(state, 'critBonus') : 0);
    let dmg = Math.max(4, Math.round(st.atk * (1.15 + mpUse / Math.max(1, st.maxMp)) * (0.9 + Math.random() * 0.2) * (star.hunt || 1) * huntMul * domainAtk - f.def * (f.breakTurns > 0 ? 0.12 : 0.35)));
    if((f.playerCharge || 0) > 0){
      dmg = Math.round(dmg * (1 + 0.35 * f.playerCharge));
      f.log.push(`【蓄势爆发】你蓄了 ${f.playerCharge} 层的势，尽数斩在这一剑上！`);
      f.playerCharge = 0;
    }
    if(crit) dmg = Math.round(dmg * 1.65);
    f.hp -= dmg;
    recordFightDmg(f, 'strike', dmg);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    f.log.push(`${crit ? '剑光暴涨，正中妖物要害！' : '你剑指一点，寒光直取对方咽喉！'}对${f.name}造成 ${dmg} 点伤害。`);
    safeSound('hit');
  }else if(move === 'shield'){
    f.shield = 0.65;
    const mpBack = Math.round(st.maxMp * 0.2);
    state.mp = Math.min(st.maxMp, state.mp + mpBack);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    f.log.push(`你掐诀祭起护体灵盾，土黄色的光幕将周身护住（灵力 +${mpBack}）。`);
    counterMult = 0.35;
  }else if(move === 'dodge'){
    f.shield = Math.random() < (0.55 + dodgeBonus) ? 0.95 : 0.2;
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    f.log.push(f.shield > 0.5 ? '你脚踏七星罡步，身形如风般缥缈不定——对方怕是很难摸到你了！' : '你试图游斗拉开距离，但对方封死了侧翼！');
    const h = Math.round(st.maxHp * 0.08);
    state.hp = Math.min(st.maxHp, state.hp + h);
    counterMult = 0.65;
  }else if(move === 'charge'){
    f.playerCharge = Math.min(3, (f.playerCharge || 0) + 1);
    const mpBack = Math.round(st.maxMp * 0.12);
    state.mp = Math.min(st.maxMp, state.mp + mpBack);
    f.log.push(`你深吸一口气，将周身灵力压进丹田，蓄势 ${f.playerCharge} 层（灵力 +${mpBack}）。下一击将更沉重！`);
    safeSound('tap');
  }else if(move === 'break'){
    if((f.breakMeter || 0) < 2){ try { toast('破防值不足（需 2 格），先用猛攻、守御或游斗积累破绽'); } catch(_){} return {ok:false}; }
    f.breakMeter -= 2;
    f.breakTurns = 2;
    f.charging = false;
    const dmg = Math.max(6, Math.round((st.atk * 1.35 + weaponAtk * 0.6) * huntMul * domainAtk * (0.92 + Math.random() * 0.16) - f.def * 0.15));
    f.hp -= dmg;
    recordFightDmg(f, 'break', dmg);
    f.log.push(`【破防一击】你抓住对方气机一滞的瞬间，震散其护体妖气，造成 ${dmg} 点伤害！${f.name}接下来两回合将陷入易伤。`);
    safeSound('break');
    vibrate('break');
  }else if(move === 'domain'){
    if(f.domainTurns > 0){ try { toast('领域仍在维持，无需重复展开'); } catch(_){} return {ok:false}; }
    if((state.realm || 0) < 1){ try { toast('需境界 1 以上方可展开领域'); } catch(_){} return {ok:false}; }
    const cost = Math.round(st.maxMp * 0.22);
    if(state.mp < cost){ try { toast('灵力不足，无法展开领域'); } catch(_){} return {ok:false}; }
    state.mp -= cost;
    const d = domainFor(state);
    f.domain = d; f.domainTurns = 3;
    f.log.push(`你展开【${d.name}】！${d.desc}`);
    safeSound('awaken');
    vibrate('break');
  }else if(move === 'combo'){
    const missing = [];
    if(!arts.length) missing.push('骨文宝术');
    if(!weapon) missing.push('极道神兵');
    if(!body) missing.push('炼体天赋');
    if(missing.length){ try { toast('三合绝击需同时具备：' + missing.join('、')); } catch(_){} return {ok:false}; }
    const art = arts[0];
    const cost = Math.round(st.maxMp * 0.3);
    if(state.mp < cost){ try { toast('灵力不足，无法施展三合绝击'); } catch(_){} return {ok:false}; }
    state.mp -= cost;
    const lvMul = 1 + Math.min(8, art.lv || 1) * 0.12;
    let dmg = Math.round((st.atk * 1.6 + (art.power || 0) * 2.2 + weaponAtk * 1.4) * lvMul * huntMul * domainAtk * (0.94 + Math.random() * 0.14));
    if((f.playerCharge || 0) > 0){
      dmg = Math.round(dmg * (1 + 0.4 * f.playerCharge));
      f.log.push(`【三合蓄势】${f.playerCharge} 层蓄势与三种力量合而为一！`);
      f.playerCharge = 0;
    }
    dmg = Math.max(10, Math.round(dmg - f.def * 0.35));
    const crit = Math.random() < (st.crit || 0.1) + 0.1 + (T ? T.val(state, 'critBonus') : 0);
    if(crit) dmg = Math.round(dmg * 1.55);
    f.hp -= dmg;
    recordFightDmg(f, 'combo', dmg);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 2);
    f.log.push(`【三合绝击 · ${art.name} × ${weapon.name} × ${body.name}】宝术符文、极道帝威与肉身气血同时爆发，对${f.name}造成 ${dmg} 点毁灭伤害${crit ? '（暴击）' : ''}！`);
    safeSound('echo');
    vibrate('hit');
  }else{
    acted = false;
  }
  if(!acted) return {ok:false};

  if(counterMult > 0){
    const cd = Math.max(3, Math.round(st.atk * counterMult * (0.85 + Math.random() * 0.3) - f.def * 0.25));
    f.hp -= cd;
    recordFightDmg(f, 'counter', cd);
    f.log.push(`你借势递出一剑，追加造成 ${cd} 点伤害。`);
  }

  checkFightPhase(f);
  if(f.hp <= 0) return finishHuntWin(f);

  // 敌方回合：按已预告的意图结算
  const intent = f.intent || (f.intent = rollFightIntent(f));
  if(intent.move === 'heavy'){
    const raw = (f.atk || 1) * 1.85 * (0.9 + Math.random() * 0.2);
    const dmg = Math.max(2, Math.round(raw * (1 - (f.shield || 0)) * takenMul * domainTaken));
    state.hp -= dmg;
    f.takenTotal = (f.takenTotal || 0) + dmg;
    f.log.push(`【蓄势重击】${f.name}积蓄已久的杀招狠狠砸落！你受到 ${dmg} 点伤害${f.shield > 0.5 ? '（护体灵盾挡下了大半威能！）' : ''}！`);
    f.charging = false;
  }else if(intent.move === 'gather'){
    f.charging = true;
    f.log.push(`【凝聚妖气】${f.name}收势后退，周身妖气疯狂向内压缩——它正在为下一击蓄势！`);
  }else{
    let raw = (f.atk || 1) * (intent.move === 'sweep' ? 1.08 : 0.92) * (0.9 + Math.random() * 0.2);
    if(f.breakTurns > 0) raw *= 0.72;
    const dmg = Math.max(2, Math.round(raw * (1 - (f.shield || 0)) * takenMul * domainTaken));
    state.hp -= dmg;
    f.takenTotal = (f.takenTotal || 0) + dmg;
    f.log.push(`${f.name}使出【${intent.name}】，你受到 ${dmg} 点伤害${f.breakTurns > 0 ? '（破防易伤让它攻势大减）' : ''}。`);
    f.charging = false;
  }
  if(!f.over) f.intent = rollFightIntent(f);
  if(f.domainTurns > 0 && f.domain && f.domain.drain){
    const drain = Math.round((f.maxHp || 1) * f.domain.drain);
    state.hp = Math.min(st.maxHp, state.hp + drain);
    f.log.push(`【${f.domain.name}】你吞噬对手一缕精气，回复气血 ${drain}。`);
  }
  f.shield = 0;
  if(f.breakTurns > 0) f.breakTurns--;
  if(f.domainTurns > 0){
    f.domainTurns--;
    if(f.domainTurns === 0 && f.domain){ f.log.push(`【${f.domain.name}】领域缓缓散去。`); f.domain = null; }
  }
  f.turn++;

  if(f.drainLife && !f.over){
    state.ageMonths = (state.ageMonths || 192) + f.drainLife;
    f.log.push(`【禁区诡异】四周灰雾无声吞噬你的寿元（额外折寿 ${(f.drainLife / 12).toFixed(1)} 年）！`);
  }
  if(T && state.hp < st.maxHp * 0.25){
    const saved = T.tryLifeSave(state, v, `与【${f.name}】死战`);
    if(saved){ state.hp = Math.max(state.hp, Math.round(st.maxHp * 0.35)); f.log.push('【天赋护命】' + saved); }
  }
  safeSound('hit');
  if(state.hp <= 0){
    if(T){
      const saved = T.tryLifeSave(state, v, `与【${f.name}】死战`);
      if(saved){
        state.hp = Math.max(state.hp, Math.round(st.maxHp * 0.4));
        f.log.push('【浴火涅槃】' + saved);
        renderFightV5(); try { renderHeader(); } catch(_){}
        return {ok:true, savedByTalent:true};
      }
    }
    state.hp = 1;
    f.over = 'lose';
    saveBattleRecord(f, 'lose');
    const lost = Math.min(state.stones, Math.max(10, Math.round(state.stones * 0.1)));
    state.stones -= lost;
    f.log.push(`【重伤败退】你不慎被${f.name}重创，拼尽最后一丝力气捏碎遁符逃回城里，遗失灵石 ${lost}。重伤之躯又需耗时静养……`);
    if(typeof spendMonths === 'function') spendMonths(2, '重伤养伤');
    callSave();
    try { renderHeader(); } catch(_){}
    if(!state.mortalDead) renderFightV5();
    return {ok:true, over:'lose'};
  }
  renderFightV5();
  try { renderHeader(); } catch(_){}
  return {ok:true, over:f.over};
}

function chooseAutoMove(f){
  const st = stats();
  const healCount = typeof countBag === 'function' ? countBag('healPill') : 0;
  const hpRatio = state.hp / Math.max(1, st.maxHp);
  const intent = f.intent || (f.intent = rollFightIntent(f));
  if(hpRatio < 0.32 && healCount > 0) return 'heal';
  if(intent.move === 'heavy' || intent.move === 'gather'){
    if((f.breakMeter || 0) >= 2) return 'break';
    return 'shield';
  }
  if(f.domainTurns <= 0 && (state.realm || 0) >= 1 && state.mp > st.maxMp * 0.5) return 'domain';
  if((f.playerCharge || 0) < 2 && hpRatio > 0.5) return 'charge';
  if((f.breakMeter || 0) >= 2 && f.breakTurns <= 0) return 'break';
  const arts = (typeof S.v5ArtsList === 'function') ? S.v5ArtsList() : [];
  if(arts.length && state.mp > st.maxMp * 0.35) return 'art';
  return 'strike';
}

function autoResolveHunt(){
  const f = window.__v4Fight;
  if(!f || f.over) return {ok:false};
  if(f.boss){ try { toast('Boss 战保留手动应对'); } catch(_){} return {ok:false, text:'Boss 战保留手动应对'}; }
  enhanceFight(f);
  autoRunning = true;
  let guard = 0;
  const startHp = state.hp;
  try {
    while(!f.over && guard < 40){
      const move = chooseAutoMove(f);
      let r = v5HuntMove(move);
      if(!r || !r.ok) r = v5HuntMove('strike');
      if(!r || !r.ok) break;
      guard++;
    }
  } finally { autoRunning = false; }
  f.autoReport = {
    summary: `${f.over === 'win' ? '胜利' : f.over === 'lose' ? '败退' : '未分胜负'} · 历时 ${guard} 回合 · 气血 ${Math.max(0, Math.round(startHp))} → ${Math.max(0, Math.round(state.hp))}`,
    turns: guard, outcome: f.over || 'ongoing'
  };
  try { saveBattleRecord(f, f.over || 'ongoing'); } catch(_){}
  try { callSave(); } catch(_){}
  renderFightV5();
  try { renderHeader(); } catch(_){}
  return {ok:true, over:f.over, turns:guard, report:f.autoReport};
}

/* 战斗入口与招式由 V5Kernel 单次适配，扩展只注册 hook */
if(window.V5Kernel){
  window.V5Kernel.on('huntMovePre', function(move){
    if(window.__v4Fight && window.__v4Fight.__v5Enhanced) return v5HuntMove(move);
    return undefined;
  });
  window.V5Kernel.on('huntStart', function(result, args){
    if(result && result.ok && window.__v4Fight){
      enhanceFight(window.__v4Fight, args && args[1]);
      renderFightV5();
    }
  });
}

D.registerSceneFactory('v5Echo', meta => buildEchoScene(meta.echoId, meta.id));

window.V5Echo = {
  ensureP, addEchoRecord, inferEcho, pendingDueEcho, buildEchoScene, resolveEcho, pickDueRoot,
  openPanel: openEchoPanel, activate: activateEcho
};

window.V5Plus = {
  ensureP, collectionStats, syncCollections, archiveCurrentLife, carryMetaToNewLife,
  lifeData, lifeEmberHtml, lifeOmenStage, triggerLifeOmen, lifeMethodState, isKnownNpc, possessCandidates, chooseLifeExtension, healDaoWounds,
  addEchoRecord, inferEcho, pendingDueEcho, buildEchoScene, resolveEcho, pickDueRoot,
  npcRelationStage, npcMemoryAdd, npcAgingTick, extendNpcLife, farewellNpc, npcRelicFor, inheritNpcRelic, reunionNpc,
  ATLAS_EVENTS, ATLAS_INDEX, pickAtlasEvent, buildAtlasScene, buildContextual, shouldForceAtlas,
  MASTERY_DEFS, PRODUCTION_CHAIN, recordFeatureUse, performMasteryAction, syncProductionChain, featureMasteryHtml, chainOverviewHtml,
  enhanceFight, checkFightPhase, renderFightV5, addCombatWound, finishHuntWin, v5HuntMove,
  rollFightIntent, fightIntentHtml, dmgBreakdownHtml, autoResolveHunt, openBattleRecord, saveBattleRecord,
  dailyOracleFor, claimDailyOracle, buildLifeShareCard, drawLifeCard,
  openLifespanPanel, openEchoPanel, openTalentPanel, openArchivePanel, openLifeCardModal,
  applyUiPrefs, vibrate, showCinematic, injectAfterRender, injectModalExtras
};

bootV5Chronicle();

})();
</script>
