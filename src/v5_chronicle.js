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
const callSave = () => { if(window.__v53SimSilent) return; try { saveState(); } catch(_){} };
const callRender = () => { try { window.__v4RestoreRender && window.__v4RestoreRender(); renderGame(); } catch(_){} };
const safeSound = k => { try { sound(k); } catch(_){} };

function ensureP(s){
  s = s || state;
  if(!s) return null;
  const p = s.v5plus || (s.v5plus = {});
  p.version = Math.max(2, Number(p.version) || 2);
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
  p.npc.relics = p.npc.relics || {};
  p.npc.farewells = p.npc.farewells || {};
  p.npc.companionFarewells = p.npc.companionFarewells || {};
  p.combat = p.combat || { wounds:[], wins:0, bossKills:0, phasesSeen:0 };
  p.combat.wounds = Array.isArray(p.combat.wounds) ? p.combat.wounds : [];
  p.combat.wounds.forEach((w, i) => { if(w && !w.id) w.id = 'w_old_' + (w.battleId || 'x') + '_' + i; });
  p.life = p.life || { omens:{}, pendingOmen:null, extensionCount:0, methods:{}, lastOmenMonth:-99 };
  p.life.omens = p.life.omens || {};
  p.life.methods = p.life.methods || {};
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
  const prevArchivedId = p.meta.lastArchivedLifeId || '';
  if(old.__archivedLifeId && old.__archivedLifeId === prevArchivedId) return null;
  let id = old.lifeId || `life_${old.worldMonths || 0}_${Math.floor((old.ageMonths || 0) / 12)}_${old.name || '无名'}`;
  if(id === prevArchivedId || p.meta.pastLives.some(x => x && x.id === id)){
    id = id + '_' + (p.meta.pastLives.length + 1) + '_' + Math.random().toString(36).slice(2, 7);
  }
  old.lifeId = id;
  old.__archivedLifeId = id;
  const endings = [];
  try { (old.endings || []).forEach(x => { const def = (typeof ENDINGS_V2 !== 'undefined' ? ENDINGS_V2 : []).find(e => e.id === x); endings.push(def ? def.name : x); }); } catch(_){}
  (old.v5Endings || []).forEach(x => { const def = V5_ENDINGS.find(e => e.id === x); endings.push(def ? def.name : x); });
  const good = ((old.karma && old.karma.good) || 0) + ((old.flags && old.flags.goodChoices) || 0) * 10;
  const evil = ((old.standing && old.standing.demonic) || 0) + ((old.flags && old.flags.evilChoices) || 0) * 12;
  const moral = evil > good + 10 ? 'evil' : (good > 25 ? 'good' : 'neutral');
  const alchemyCount = ((old.v34 && old.v34.alchemyCount) || 0) + (old.flags && old.flags.wroteAlchemyBook ? 10 : 0);
  let weapon = '旧青锋剑';
  try {
    const eqUid = old.equips && old.equips.weapon;
    const eqIt = (old.bagEquips || []).find(x => x.uid === eqUid);
    const tpl = eqIt && EQUIP_TEMPLATES[eqIt.itemId];
    if(tpl && tpl.name) weapon = tpl.name;
  } catch(_){}
  const locName = (V3.getLoc(old.currentLoc) || {}).name || '青石城';
  const title = moral === 'evil' ? '血衣魔君' : (alchemyCount >= 3 ? '丹道宗师' : good > 25 ? '济世青衫' : '无名剑客');
  const snap = {
    id, name:old.name || '无名', age:ageOf(old), realm:safeRealm(old), month:nowMonth(old),
    reason:reason || '轮回', endings:Array.from(new Set(endings)),
    echoes:(p.echoes || []).filter(e => e.status === 'resolved').length,
    echoTotal:(p.echoes || []).length,
    talents:(old.talentsV5 || []).map(id => (T && T.T_MAP && T.T_MAP[id] && T.T_MAP[id].name) || id),
    chapters:(old.mingTu && old.mingTu.book ? old.mingTu.book.length : 0),
    collection:collectionStats(old).overall,
    card:buildLifeShareCard(old),
    good, evil, moral,
    suppressed:moral === 'evil' && (!!old.mortalDead || (old.realm || 0) < 9),
    alchemy:alchemyCount,
    bookTitle:alchemyCount >= 3 ? '《青囊丹道手札》' : '',
    weapon, locName, title,
    family:String(old.name || '陈').slice(0, 1),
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
  const immortal = (s.realm || 0) >= 9;
  const max = eternal ? Infinity : D.lifeMaxYears(s);
  const rem = eternal ? Infinity : D.effectiveRemainYears(s);
  const ratio = eternal ? 1 : clamp(rem / Math.max(1, max), 0, 1);
  const stage = eternal ? 'eternal' : immortal ? (rem <= 150 ? 'final' : rem <= 450 ? 'near' : 'bright') : (rem <= 1 ? 'final' : rem <= 3 ? 'near' : rem <= 8 ? 'fading' : rem <= 15 ? 'autumn' : 'bright');
  const labels = {eternal:'寿元自在', bright:immortal ? '劫期轮转' : '命火正旺', autumn:'命火入秋', fading:'命火将衰', near:immortal ? '大劫渐近' : '大限将至', final:immortal ? '大劫将至' : '灯尽油枯'};
  return {eternal, immortal, age, max, rem, ratio, stage, label:labels[stage]};
}

function lifeOmenStage(s){
  s = s || state;
  if((s.realm || 0) >= 9) return null;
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
  if(!state || !state.created || (state.realm || 0) >= 9) return null;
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
  const unlockedFeature = id => { try { return !!(s.unlock40 && s.unlock40[id]); } catch(_){ return false; } };
  if(method === 'elixir'){
    const hasPill = (bag.lifePill || 0) > 0;
    const hasMaterials = stones >= 220 && (bag.jade || 0) >= 2 && (bag.blood || 0) >= 2;
    const exRec = s.unlock40 && s.unlock40.exploreSecret;
    const viaFree = exRec && (exRec.via === '自由入世' || exRec.via === '薪火继承');
    const discovered = hasPill || (unlockedFeature('exploreSecret') && !viaFree) || !!(flags.knowLifePill || flags.elixirRecipe || flags.lifePillRecipe);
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
    const unlocked = !!flags.knowBurnLife || heart >= 20 || (standing.demonic || 0) >= 15;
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
  const wounds = p.combat.wounds || [];
  const cracksD = [
    'M40 5 L37 16 L43 23 L36 31',
    'M71 22 L59 27 L53 36 L46 42',
    'M66 68 L56 56 L47 55 L41 47',
    'M13 62 L24 53 L31 57 L36 45',
    'M11 23 L23 30 L29 25 L35 38'
  ];
  const crackCount = Math.min(5, wounds.length);
  const crackSvg = Array.from({length: crackCount}, (_, i) => '<path class="v5-ember-crack" d="' + cracksD[i] + '" stroke="#2b1914" stroke-width="1.8" fill="none" opacity="0.85"/>').join('');
  const omen = p.life.pendingOmen && !ld.immortal ? '<button class="v5plus-omen-btn" type="button" data-v5plus="openLifespan">✦ 命火异象：' + E((p.life.omens[p.life.pendingOmen] || {}).title || '查看') + '</button>' : '';
  const remTxt = ld.eternal ? '寿元自在' : ((ld.rem < 1 && ld.rem > 0 ? ld.rem.toFixed(1) : Math.round(ld.rem * 10) / 10) + ' 年');
  const ws = S.woundSummary ? S.woundSummary(s) : {meridianCount:0, totalSev:0};
  const title = ld.immortal ? '命火 · 纪元年轮' : '命火 · 年轮';
  const centerSub = ld.immortal ? '纪元' : (ld.eternal ? '超脱' : '余寿');
  const emTxt = ld.immortal ? ('距下次大劫 ' + remTxt) : (ld.eternal ? ld.label : (ld.label + ' · 余寿 ' + remTxt));
  const sub = ld.immortal
    ? ('本轮劫期 ' + Math.round(ld.max) + ' 年 · 第 ' + ((s.immortalTribCount || 0) + 1) + ' 纪元劫期' + (wounds.length ? ' · 道基裂纹 ' + wounds.length + ' 处' : ''))
    : (ld.eternal ? '寿元自在 · 超脱劫期，年轮仍记录每一世足迹' : ('已行 ' + ld.age + ' 岁 / 天定 ' + Math.round(ld.max) + ' 岁 · 延寿 ' + (p.life.extensionCount || 0) + ' 次'));
  return '<div class="v5plus-ember ' + ld.stage + '">' +
    '<div class="v5plus-ember-ring" role="img" aria-label="命火余寿 ' + pct + '%">' +
      '<svg viewBox="0 0 80 80" aria-hidden="true">' +
        '<circle cx="40" cy="40" r="' + rOuter + '" class="bg"/>' +
        '<circle cx="40" cy="40" r="' + rOuter + '" class="fg" stroke-dasharray="' + dashOuter.toFixed(2) + ' ' + cOuter.toFixed(2) + '"/>' +
        '<circle cx="40" cy="40" r="' + rAge + '" class="age-bg"/>' +
        '<circle cx="40" cy="40" r="' + rAge + '" class="age-fg" stroke-dasharray="' + dashAge.toFixed(2) + ' ' + cAge.toFixed(2) + '"/>' +
        '<circle cx="40" cy="40" r="' + rCore + '" class="core-bg"/>' +
        '<circle cx="40" cy="40" r="' + rCore + '" class="core-fg" stroke-dasharray="' + dashCore.toFixed(2) + ' ' + cCore.toFixed(2) + '"/>' +
        crackSvg +
      '</svg>' +
      '<div class="v5plus-ember-center"><b>' + (ld.immortal ? Math.max(0, Math.round(ld.rem / Math.max(1, ld.max) * 100)) : pct) + '</b><small>' + centerSub + '</small></div>' +
    '</div>' +
    '<div class="v5plus-ember-main"><div class="v5plus-ember-title"><span>' + title + '</span><em>' + E(emTxt) + '</em></div>' +
      '<div class="v5plus-year-rings v5plus-year-legend"><span><i class="life"></i>' + (ld.immortal ? '劫期余量' : '命火') + ' ' + pct + '%</span><span><i class="age"></i>' + (ld.immortal ? '仙途岁月' : '年轮') + ' ' + Math.round(ageRatio * 100) + '%</span><span><i class="core"></i>' + (ws.totalSev > 0 ? '裂纹 ' + wounds.length + ' 处' : '道基完好') + '</span></div>' +
      '<div class="v5plus-ember-sub">' + E(sub) + '</div>' + omen + '</div>' +
  '</div>';
}

function ensureWoundIds(){
  const p = ensureP(state);
  (p.combat.wounds || []).forEach((w, i) => { if(w && !w.id) w.id = 'w_old_' + i + '_' + (w.at || 0); });
  return p.combat.wounds || [];
}
function woundEffectText(w){
  const sev = Math.max(1, Number(w && w.severity) || 1);
  const type = (w && w.type) || 'meridian';
  const imm = (state.realm || 0) >= 9;
  if(type === 'meridian') return (imm ? '仙元运转受损：灵气吸纳 -' + Math.round(8.5 * sev + 3 * sev) + '% · 道基裂纹加重' : '修炼灵气 -' + Math.round(8.5 * sev) + '% · 吐纳耗时增加');
  if(type === 'soul') return '战斗暴击 -' + (4 * sev) + '% · 开局灵力与护盾削弱 · 心魔加快';
  return '破境成功率 -' + (5 * sev) + '%' + (imm ? ' · 道基裂纹令灵气漏散（修炼 -' + (4 * sev) + '%）· 天劫反噬加剧' : ' · 冲关失败伤势加重');
}
function woundManageHtml(){
  if(!state || !state.created) return '';
  const wounds = ensureWoundIds();
  const ws = S.woundSummary ? S.woundSummary(state) : null;
  if(!wounds.length && !(state.curseLifeMonths > 0)) return '';
  const inner = wounds.map(w => {
    const sev = Math.max(1, Number(w.severity) || 1);
    const nm = S.woundDisplayName ? S.woundDisplayName(w, state) : w.name;
    return '<div class="v5plus-card" style="padding:10px 11px;margin-bottom:8px;background:#fcf8f1">' +
      '<div class="v5plus-card-head" style="margin-bottom:4px"><b>' + E(nm) + ' · ' + sev + ' 重</b>' + (w.battleId ? '<button class="v5plus-btn sm" data-v5plus="woundDetail" data-id="' + E(w.battleId) + '">战报追溯</button>' : '') + '</div>' +
      '<div class="v5plus-muted" style="color:#9a3528;font-weight:600">' + E(woundEffectText(w)) + '</div>' +
      '<div class="v5plus-muted" style="margin-top:2px">来源：' + E(w.source || w.desc || '激战旧创') + ((w.lifePenaltyMonths || 0) > 0 ? ' · 附带折寿 -' + w.lifePenaltyMonths + ' 月' : '') + '</div>' +
      '<div class="v5plus-actions" style="margin-top:7px;gap:5px">' +
        '<button class="v5plus-btn sm" data-v5plus="healWoundPath" data-hpath="retreat" data-id="' + E(w.id) + '">闭关疗养（耗 ' + (3 * sev) + ' 月）</button>' +
        '<button class="v5plus-btn sm" data-v5plus="healWoundPath" data-hpath="doctor" data-id="' + E(w.id) + '">寻医问药（' + (100 * sev) + ' 灵石）</button>' +
        '<button class="v5plus-btn sm" data-v5plus="healWoundPath" data-hpath="pill" data-id="' + E(w.id) + '">服回春丹（×' + (2 * sev) + '）</button>' +
      '</div>' +
    '</div>';
  }).join('');
  return '<div class="v5plus-card" id="v5plusWoundManage"><div class="v5plus-card-head"><b>道伤追溯与疗养 · 未愈道伤 ' + wounds.length + ' 处</b><span class="v5plus-tag red">' + (ws ? ('灵气效率 ' + Math.round(ws.meridianMul * 100) + '% · 破境 -' + Math.round(ws.foundationBreakLoss * 100) + '%') : '') + '</span></div>' +
    (inner || '<div class="v5plus-muted">道伤已尽去，尚余些许岁月诅咒留下的滞涩，随时间或破境自解。</div>') + '</div>';
}
function healWoundPath(path, woundId){
  if(!alive()) return {ok:false, text:'当前无法疗伤'};
  const wounds = ensureWoundIds();
  if(!wounds.length) return {ok:false, text:'身上没有需要疗养的道伤'};
  const w = wounds.find(x => x.id === woundId) || wounds.slice().sort((a, b) => (b.severity || 1) - (a.severity || 1))[0];
  const sev = Math.max(1, Number(w.severity) || 1);
  const name = S.woundDisplayName ? S.woundDisplayName(w, state) : w.name;
  const removeOne = () => {
    const p = ensureP(state);
    p.combat.wounds = p.combat.wounds.filter(x => x !== w && x.id !== w.id);
    state.curseLifeMonths = Math.max(0, (state.curseLifeMonths || 0) - (w.lifePenaltyMonths || 0));
    const v = S.ensureV34(state);
    if(v.curse && v.curse.stall) v.curse.stall = Math.max(0.1, v.curse.stall - 0.02 * sev);
  };
  const months = path === 'retreat' ? 3 * sev : 0.5;
  const stones = path === 'doctor' ? 100 * sev : 0;
  const pills = path === 'pill' ? 2 * sev : 0;
  let text = '', favorUsed = 0;
  if(path === 'retreat'){
    S.spendMonths(months, '闭关疗养道伤');
    if(state.mortalDead) return {ok:false, text:'寿元耗尽，未能出关'};
    removeOne();
    text = '你封洞闭关 ' + months + ' 个月，将「' + name + '」逐分逐寸温养化解。出关时经脉重归通畅（耗时 ' + months + ' 月）。';
  } else if(path === 'doctor'){
    const w54 = window.V54World;
    if(w54 && w54.P(state)) w54.P(state).seasons.muted = true;
    const wm = state.worldMonths || 1;
    if(w54 && w54.P(state)) w54.P(state).seasons.forecast[String(w54.seasonBucket(wm))] = 'clear';
    const docs = (state.npcs || []).filter(n => n && n.alive && (n.storyKey === 'zhou' || n.faction === 'alchemy' || (n.likes || []).some(x => /丹|药/.test(x))));
    docs.sort((a, b) => (b.favor || 0) - (a.favor || 0));
    const doc = docs[0];
    if(!doc) return {ok:false, text:'暂无丹师故友可托付（可在「人间」结识周青囊或丹修）'};
    if((state.stones || 0) < stones) return {ok:false, text:'寻医问药需 ' + stones + ' 灵石（当前 ' + (state.stones || 0) + '）'};
    const beforeStones = state.stones;
    state.stones -= stones;
    favorUsed = Math.min(Math.max(0, doc.favor || 0), 5 * sev);
    doc.favor = Math.max(0, (doc.favor || 0) - favorUsed);
    S.spendMonths(months, '丹师诊治道伤');
    if(w54 && w54.P(state)) w54.P(state).seasons.forecast[String(w54.seasonBucket(state.worldMonths || 1))] = 'clear';
    if(state.mortalDead) return {ok:false, text:'诊治途中大限已至'};
    state.stones = Math.max(0, beforeStones - stones);
    removeOne();
    text = '你携 ' + stones + ' 灵石登门求见故人丹师「' + doc.name + '」。TA 亲自开炉煎药、替你运功疏导三日，「' + name + '」应声而散（灵石 -' + stones + '，耗人情好感 ' + favorUsed + '）。';
  } else if(path === 'pill'){
    if(countBag('healPill') < pills) return {ok:false, text:'需回春丹 ' + pills + ' 颗（当前 ' + countBag('healPill') + ' 颗）'};
    removeBag('healPill', pills);
    S.spendMonths(months, '服丹疗伤');
    if(state.mortalDead) return {ok:false, text:'丹力未至，大限已至'};
    removeOne();
    const st = stats();
    state.hp = Math.min(st.maxHp, state.hp + Math.round(st.maxHp * 0.2));
    text = '你服下 ' + pills + ' 颗回春丹，药力沿经脉化开，「' + name + '」随之愈合，气血亦恢复两成（回春丹 -' + pills + '）。';
  } else return {ok:false, text:'未知的疗伤方式'};
  callSave(); safeSound('success');
  return {ok:true, path, wound:name, title:'道伤疗愈 · ' + name, text, cost:{months, stones, pills, favor:favorUsed}};
}
function simulateWoundBreakRisk(runs, seed){
  runs = runs || 2000;
  let sd = (seed || 20265) >>> 0;
  const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  let hardDeaths = 0, healDeaths = 0;
  for(let r = 0; r < runs; r++){
    let hp = 1, woundLoss = 0.24, dmgMul = 1.75, dead = false;
    for(let t = 0; t < 3; t++){
      const p = Math.max(0.08, 0.62 - woundLoss);
      if(rnd() < p){ woundLoss = Math.max(0.1, woundLoss - 0.06); }
      else {
        hp -= 0.22 * dmgMul;
        woundLoss += 0.05; dmgMul += 0.18;
        if(hp <= 0 || rnd() < (hp < 0.3 ? 0.12 : 0)){ dead = true; break; }
      }
      hp = Math.min(1, hp + 0.05);
    }
    if(dead) hardDeaths++;

    hp = 1; woundLoss = 0; dmgMul = 1; dead = false;
    for(let t = 0; t < 3; t++){
      if(rnd() < 0.70) hp = Math.min(1, hp + 0.1);
      else {
        hp -= 0.16;
        if(hp <= 0 || rnd() < 0.015){ dead = true; break; }
        hp = Math.min(1, hp + 0.6);
      }
    }
    if(dead) healDeaths++;
  }
  return {runs, hardDeathRate:+(hardDeaths / runs).toFixed(4), healDeathRate:+(healDeaths / runs).toFixed(4), hardDeaths, healDeaths};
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
    if(p.npc.farewellJourney && p.npc.farewellJourney.npcId === n.id) continue;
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
  if(rem > 5) return {ok:false, text:'故人寿元尚长，无需送终'};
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
        actions.push(`<button class="v5plus-btn" data-v5plus="startCompanion" data-id="${E(n.id)}">陪他走完这一生</button>`);
        actions.push(`<button class="v5plus-btn" data-v5plus="npcFarewell" data-id="${E(n.id)}">陪伴送终</button>`);
      }else{
        actions.push(`<button class="v5plus-btn" data-v5plus="npcReunion" data-id="${E(n.id)}">重逢叙旧</button>`);
        actions.push(`<button class="v5plus-btn" data-v5plus="startCompanion" data-id="${E(n.id)}">陪他走完这一生</button>`);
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
/* 内置事件文本已统一由 content/events/*.json 内容管线注入（见构建产物 CY_CONTENT）。 */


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
  cls.toggle('v5-immersive', !!ui.immersive);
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
    <div class="v5plus-setting-row"><span>沉浸</span>${toggle('toggleImmersive', !!ui.immersive, '沉浸阅读')}</div>
    <div class="v5plus-muted">音效由 WebAudio 现场合成，不加载外部音频；关闭“减少动效”可保留突破、渡劫、寿尽与切涨演出。</div>
  </div>`;
}

function openLifespanPanel(){
  if(!state || !state.created) return;
  const p = ensureP(state);
  const ld = lifeData(state);
  const stage = p.life.pendingOmen;
  const omen = stage && !ld.immortal ? p.life.omens[stage] : null;
  const gates = {
    elixir:lifeMethodState('elixir', state),
    wish:lifeMethodState('wish', state),
    forbidden:lifeMethodState('forbidden', state),
    possess:lifeMethodState('possess', state)
  };
  const unlockedCount = Object.keys(gates).filter(k => gates[k].unlocked).length;
  const omenHtml = omen ? '<div class="v5plus-omen-card"><div class="v5plus-card-head"><b>' + E(omen.title || '命火异象') + '</b><span class="v5plus-tag red">' + (ld.immortal ? '纪元劫兆' : '寿元异象') + '</span></div><div class="v5plus-result-text">' + paraHtmlV5(omen.text) + '</div></div>' : '';
  const extCard = (method, title, sub) => {
    const g = gates[method];
    if(!g.unlocked) return '';
    const disabled = !g.available;
    return '<div class="v5plus-ext-card ' + (disabled ? 'disabled' : '') + '">' +
      '<div class="v5plus-ext-head"><b>' + title + '</b><span class="v5plus-tag green">已解锁</span></div>' +
      '<small>' + sub + '</small>' +
      '<small class="v5plus-lock-reason">' + E(g.detail || '') + '</small>' +
      '<button class="v5plus-btn primary" data-v5plus="lifeExtend" data-method="' + method + '" ' + (disabled ? 'disabled' : '') + '>' + (disabled ? '条件不足' : '选择此法') + '</button>' +
    '</div>';
  };
  const lockedItems = [
    ['elixir', '仙药续命'], ['wish', '红尘愿力'], ['forbidden', '禁术夺岁'], ['possess', '夺舍借命']
  ].filter(([k]) => !gates[k].unlocked);
  const lockedDetails = lockedItems.length
    ? '<details class="v53-locked-life" data-v53-locked-life="1"><summary>天机未显（' + lockedItems.length + '）</summary><div class="v53-locked-list">' +
      lockedItems.map(([k, nm]) => '<div>· ' + nm + '：' + E(gates[k].reason || '尚未满足解锁条件') + '</div>').join('') + '</div></details>'
    : '';
  const possessInner = (gates.possess.candidates || []).slice(0, 5).length
    ? '<div class="v5plus-possess-list">' + (gates.possess.candidates || []).slice(0, 5).map(n => '<button class="v5plus-btn" data-v5plus="lifeExtend" data-method="possess" data-npc="' + E(n.id) + '">夺舍 ' + E(n.name) + '</button>').join('') + '</div>'
    : '<div class="v5plus-muted">当前没有已结识、可夺舍的修士。</div>';
  const possessCard = gates.possess.unlocked
    ? '<div class="v5plus-ext-card"><div class="v5plus-ext-head"><b>夺舍借命</b><span class="v5plus-tag green">已解锁</span></div><small>强占已识修士肉身，心魔 +24、魔道凶名 +25；上限 +20 年基数。</small>' + possessInner + '</div>'
    : '';
  const remainLabel = ld.eternal ? '寿元自在' : (ld.immortal ? ('纪元劫期余 ' + Math.round(ld.rem * 10) / 10 + ' 年') : ('余寿 ' + (Math.round(ld.rem * 10) / 10) + ' 年'));
  const maxLabel = ld.eternal ? '超脱' : (ld.immortal ? ('本轮劫期 ' + Math.round(ld.max) + ' 年') : ('寿元上限 ' + Math.round(ld.max) + ' 年'));
  const body = lifeEmberHtml(state) + omenHtml +
    '<div class="v5plus-card"><div class="v5plus-card-head"><b>' + (ld.immortal ? '与天争劫 · 延寿四法' : '与天争岁 · 延寿四法') + '</b><span class="v5plus-muted">已解锁 ' + unlockedCount + ' / 4 · 收益随次数递减</span></div>' +
      '<div class="v5plus-ext-grid">' +
        extCard('elixir','仙药续命','延寿丹 1 枚，或 220 灵石 + 紫晶髓 2 + 赤血芝 2；上限 +10 年基数。') +
        extCard('wish','红尘愿力','善缘 25 或正道名望 25；愿力换岁，心魔略减，上限 +7 年基数。') +
        extCard('forbidden','禁术夺岁','心魔 +16、岁月诅咒 6 月、暗伤加重；上限 +16 年基数。') +
        possessCard +
      '</div>' +
      lockedDetails +
    '</div>' +
    woundManageHtml() +
    '<div class="v5plus-muted">当前状态：' + remainLabel + ' · ' + maxLabel + '。每次延寿都会耗去光阴，并让下一次收益递减。</div>';
  openV5Modal(ld.immortal ? '命火 · 纪元年轮' : '命火 · 年轮与延寿', body, '<button class="v5plus-btn block" data-close="1">收起命火</button>', false);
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
    ${cards || '<div class="v5plus-card"><div class="v5plus-muted">尚未拥有天赋。回到序章或轮回时，天命星盘会为你点亮第一枚命格。</div></div>'}
    ${window.V58Aspect ? V58Aspect.fateCardHtml(state) : ''}`;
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
    'body.v5-immersive .v53-goal-bar,body.v5-immersive #v5GuidePanel,body.v5-immersive #v5plusMingtuFold,body.v5-immersive #v5plusMingtuTools,body.v5-immersive #v5plusRenjianChain,body.v5-immersive #v5plusCultWounds,body.v5-immersive #v5plusBagArchive,body.v5-immersive .topbar{display:none!important;}',
    '.v5-ember-crack{pointer-events:none;stroke-linecap:round;stroke-linejoin:round;}',
    '.v5plus-build-bd{background:#fbf4e4;border-radius:8px;padding:4px 6px;margin-top:4px;}',
    '.v5plus-window-alert{background:#fae9e5;border:1px solid #efc7bf;color:#9b2c20;border-radius:10px;padding:7px 10px;font-size:12px;font-weight:700;margin:6px 0;line-height:1.45;}',
    '.v5plus-build-bar{background:#eef4ef;border:1px solid #d5e4da;border-radius:10px;padding:6px 9px;font-size:11.5px;color:#335c48;margin:6px 0;line-height:1.5;}',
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
  const discoveredTools = [];
  if(window.V6Discovery){
    if(V6Discovery.isFound(state,'worlds')) discoveredTools.push('<button class="v5plus-quick-btn" data-v58w="open"><span><b>诸天界门</b><br><small>六界星海远征</small></span><span>›</span></button>');
    if(V6Discovery.isFound(state,'rivals')) discoveredTools.push('<button class="v5plus-quick-btn" data-v58r="open"><span><b>万族天骄谱</b><br><small>本世群像争锋</small></span><span>›</span></button>');
    if(V6Discovery.isFound(state,'aspect')) discoveredTools.push('<button class="v5plus-quick-btn" data-v58a="open"><span><b>神话法相</b><br><small>本命异象 · 终极技</small></span><span>›</span></button>');
  }
  return `<div id="v5plusMingtuTools">
    ${lifeEmberHtml(state)}
    <div class="v5plus-quick-grid">
      <button class="v5plus-quick-btn" data-v56="openBible"><span><b>万古编年</b><br><small>年号 · 神话 · 九域</small></span><span>›</span></button>
      <button class="v5plus-quick-btn" data-v57fate="open"><span><b>命盘星图</b><br><small>${window.V57Fate ? E(V57Fate.summary(state)) : '命格 · 因果 · 寿元'}</small></span><span>›</span></button>
      <button class="v5plus-quick-btn" data-v5plus="openEcho"><span><b>因果回响</b><br><small>${due ? due + ' 段已到期' : pending ? pending + ' 段留痕' : '暂无留痕'}</small></span><span>›</span></button>
      <button class="v5plus-quick-btn" data-v5plus="openTalent"><span><b>天赋命盘</b><br><small>${T ? T.ownedList(state).length : 0} 门命格</small></span><span>›</span></button>
      ${discoveredTools.join('')}
      <button class="v5plus-quick-btn" data-v5plus="openLifespan"><span><b>命火延寿</b><br><small>${lifeData(state).immortal ? '劫期 ' + Math.round(lifeData(state).rem) + ' 年' : (lifeData(state).eternal ? '寿元自在' : '余 ' + Math.round(lifeData(state).rem * 10) / 10 + ' 年')}</small></span><span>›</span></button>
      <button class="v5plus-quick-btn" data-v5plus="openArchive"><span><b>轮回档案</b><br><small>${dailyDone ? '今日天机已领' : '每日天机可领'}</small></span><span>›</span></button>
    </div>
  </div>`;
}

function daoWoundHtml(){
  if(!state || !state.created) return '';
  return woundManageHtml();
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
  ['v5plusMingtuTools','v5plusMingtuFold','v5plusRenjianChain','v5plusCultWounds','v5plusBagArchive'].forEach(id => { const el = document.getElementById(id); if(el) el.remove(); });
  document.querySelectorAll('#appMain #v5GuidePanel, #appMain .v5guide-card').forEach(el => el.remove());
  const pageEl = main.querySelector('[data-page]');
  const page = pageEl ? pageEl.dataset.page : '';
  const insertAfterLife = html => {
    const life = pageEl && pageEl.querySelector('.v4-life-card');
    if(life) life.insertAdjacentHTML('afterend', html);
    else if(pageEl) pageEl.insertAdjacentHTML('afterbegin', html);
  };
  if(page === 'renjian') insertAfterLife(`<div id="v5plusRenjianChain">${chainOverviewHtml()}</div>`);
  else if(page === 'cult'){
    const html = daoWoundHtml();
    if(html && pageEl) pageEl.insertAdjacentHTML('beforeend', html);
  }else if(page === 'bag'){
    const html = archiveTeaserHtml() + '<details id="v5plusMingtuFold" class="v53-bottom-fold" style="margin-top:10px"><summary style="cursor:pointer;font-size:12px;color:#857b6e;padding:6px 4px">命火与尘缘手札 · 快捷工具</summary>' + quickToolsHtml() + '</details>';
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
  if(window.V6Discovery){
    if(fid === 'sect' && V6Discovery.isFound(state,'sect') && window.V6Sect) html += V6Sect.panelHtml(state);
    if(fid === 'people' && V6Discovery.isFound(state,'dynasty') && window.V6Dynasty) html += V6Dynasty.panelHtml(state);
    if(fid === 'people' && V6Discovery.isFound(state,'debate') && window.V6Debate) html += V6Debate.panelHtml(state);
    if(fid === 'sect' && V6Discovery.isFound(state,'debate') && window.V6Debate) html += V6Debate.panelHtml(state);
    if(fid === 'baoshu' && V6Discovery.isFound(state,'debate') && window.V6Debate) html += V6Debate.panelHtml(state);
    if((fid === 'market' || fid === 'travel') && V6Discovery.isFound(state,'auction') && window.V6Auction) html += V6Auction.panelHtml(state);
  }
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
    else if(act === 'healWoundPath'){
      const res = healWoundPath(btn.dataset.hpath, btn.dataset.id);
      if(res && res.ok) showResultModal(res, {reopenLifespan:true});
      else safeToast((res && res.text) || '暂无法疗愈');
    }
    else if(act === 'startCompanion'){
      if(!window.V53World) return;
      const res = window.V53World.startCompanionFarewell(btn.dataset.id);
      if(res && res.ok === false) safeToast(res.text);
    }
    else if(act === 'healDao'){
      const res = healDaoWounds();
      if(res && res.ok) showResultModal(res, {reopenLifespan:true});
      else safeToast((res && res.text) || '没有可疗愈的道伤');
    }
    else if(act === 'huntAuto'){ autoResolveHunt({allowBoss:true}); }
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
    else if(act === 'toggleEyeCare' || act === 'toggleReduceMotion' || act === 'toggleVibration' || act === 'toggleImmersive'){
      if(state && state.created){
        const p = ensureP(state);
        if(act === 'toggleEyeCare') p.ui.eyeCare = !p.ui.eyeCare;
        else if(act === 'toggleReduceMotion') p.ui.reduceMotion = !p.ui.reduceMotion;
        else if(act === 'toggleImmersive') p.ui.immersive = !p.ui.immersive;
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
      const txt = String((ctx.choice && ctx.choice.label) || '') + ' ' + String((ctx.result && ctx.result.text) || '');
      state.flags = state.flags || {};
      if(/杀|屠|掠夺|夺过|血祭|炼魂|灭门|夺宝杀人/.test(txt) && !/不杀|饶他|饶她|止杀|放过|罢手/.test(txt)){
        state.flags.evilChoices = (state.flags.evilChoices || 0) + 1;
      }
      if(/救|赠|施药|济世|护送|收留|医治|布施|守护/.test(txt)){
        state.flags.goodChoices = (state.flags.goodChoices || 0) + 1;
      }
    } catch(_){}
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
    if(!old) return;
    if(old.created){
      try { ensureP(old); } catch(_){}
      try { archiveCurrentLife(old, ctx.kind === 'continueLegacy' ? '传承' : ctx.kind === 'reincarnateV4' ? '轮回' : '新开人生'); } catch(_){}
    }
    if(!old.v5plus) return;
    ctx.v5 = {
      meta: jsonClone(old.v5plus.meta),
      ui: jsonClone(old.v5plus.ui),
      full: jsonClone(old.v5plus)
    };
  });

  K.on('afterLifecycle', function(ctx){
    if(!state || !state.created) return;
    const saved = (ctx && ctx.v5) || {};
    try {
      if(saved.meta || saved.ui) carryMetaToNewLife(saved.meta, saved.ui);
      state.lifeId = 'life_' + (state.worldMonths || 1) + '_' + Math.random().toString(36).slice(2, 9);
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
        const cfw = (p.npc && p.npc.companionFarewells) || {};
        Object.keys(cfw).forEach(function(k){
          const f = cfw[k];
          if(f && f.text) r.text += '\n\n【灯下送别 · ' + (f.name || '故人') + '】（同心手札）\n　　' + f.text;
        });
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
const V5_DMG_LABELS = {strike:'御剑猛攻', art:'骨文宝术', combo:'三合绝击', break:'破防一击', counter:'借势反击', build:'流派机制', aspect:'神话法相', other:'破招反噬与余波'};
const BUILD_STYLE_META = {
  body:   {name:'圣体 · 气血战意', short:'气血战意', unit:'层', action:'blood_burn', btn:'燃血硬拼', talent:'sheng_ti', desc:'越挨打越勇，燃烧气血换取重击'},
  devour: {name:'吞噬 · 掠夺印记', short:'掠夺印记', unit:'层', action:'devour', btn:'吞噬炼化', talent:'tuntian_mo', desc:'炼化敌手精血回灵回血，心魔暗长'},
  sword:  {name:'剑修 · 剑意', short:'剑意', unit:'层', action:'sword_storm', btn:'万剑归宗', talent:'jianxin', desc:'出招凝剑意，蓄势连斩；怕被重击震散'},
  array:  {name:'道术 · 符阵机关', short:'符阵机关', unit:'重', action:'array_trap', btn:'埋设符阵', talent:'danxin', desc:'预判敌方蓄势大招提前埋阵引爆'}
};
const BUILD_ACTIONS = {blood_burn:'body', devour:'devour', sword_storm:'sword', array_trap:'array'};

function detectBuildStyle(s, f){
  s = s || state;
  if(s && s.v34 && s.v34.battleStyle && BUILD_STYLE_META[s.v34.battleStyle]) return s.v34.battleStyle;
  if(f && f.style && BUILD_STYLE_META[f.style]) return f.style;
  if(T){
    try {
      if(T.hasTag(s, 'devour')) return 'devour';
      if(T.hasTag(s, 'shenti') || T.hasTag(s, 'sheng_ti')) return 'body';
      if(T.hasTag(s, 'sword')) return 'sword';
    } catch(_){}
  }
  if(T){
    try {
      const owned = T.ownedList(s) || [];
      if(owned.includes('danxin') || owned.includes('tianji_xuan')) return 'array';
      if(owned.includes('jianxin')) return 'sword';
      if(owned.includes('chongtong') || owned.includes('zhizun_gu')) return 'array';
    } catch(_){}
  }
  return 'sword';
}
function setBuildStyle(style){
  const v = S.ensureV34(state);
  v.battleStyle = style && BUILD_STYLE_META[style] ? style : '';
  return v.battleStyle;
}
function momentumText(f){
  const m = BUILD_STYLE_META[f.style] || BUILD_STYLE_META.sword;
  if(f.style === 'array') return (m.short + ' ' + (f.arrays || 0) + ' 重');
  return (m.short + ' ' + (f.momentum || 0) + ' ' + m.unit);
}
function absorbShieldAndDamage(f, dmg){
  let rest = Math.max(0, dmg);
  if((f.bossShield || 0) > 0){
    const ab = Math.min(f.bossShield, rest);
    f.bossShield -= ab;
    rest -= ab;
    if(f.bossShield <= 0){
      f.bossShield = 0;
      if(f.phaseWindow) triggerBreakWindow(f);
    }
  }
  f.hp -= rest;
  return rest;
}
function triggerBreakWindow(f){
  if(!f || !f.phaseWindow) return;
  const back = Math.round(f.maxHp * 0.15);
  f.bossShield = 0;
  f.phaseWindow = null;
  f.charging = false;
  f.stunTurns = Math.max(f.stunTurns || 0, 1);
  f.hp -= back;
  recordFightDmg(f, 'other', back);
  f.log.push('【破招成功 · 反噬】吞灵护盾轰然崩碎，对方吞噬到一半的本源逆冲经脉，反噬自伤 ' + back + ' 点并陷入 1 回合硬直！');
}
function dealBossDamage(f, dmg, bucket){
  dmg = Math.max(0, Math.round(dmg));
  if(!dmg) return 0;
  absorbShieldAndDamage(f, dmg);
  recordFightDmg(f, bucket, dmg);
  if(bucket === 'build') f.buildDmg = (f.buildDmg || 0) + dmg;
  return dmg;
}
function recordBuildHeal(f, amount){
  const n = Math.max(0, Math.round(amount));
  if(n > 0) f.buildHeal = (f.buildHeal || 0) + n;
}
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
  if(!rows.length && !f.buildHeal) return '';
  const total = Math.max(1, f.dmgTotal || rows.reduce((a,k) => a + f.dmgBy[k], 0));
  const meta = BUILD_STYLE_META[f.style] || BUILD_STYLE_META.sword;
  const rowsHtml = rows.map(k => {
    const val = f.dmgBy[k];
    const pct = Math.round(val / total * 100);
    return '<div class="v5plus-fight-bd-row"><span>' + E(V5_DMG_LABELS[k] || k) + '</span><i><b style="width:' + pct + '%"></b></i><em>' + val + ' · ' + pct + '%</em></div>';
  }).join('');
  const buildRow = '<div class="v5plus-fight-bd-row v5plus-build-bd"><span>流派机制贡献（' + E(meta.name) + '）</span><em>伤害 ' + (f.buildDmg || 0) + ' · 回复 ' + (f.buildHeal || 0) + '</em></div>';
  return '<div class="v5plus-fight-breakdown"><div class="v5plus-fight-breakdown-head"><b>伤害构成</b><span>共 ' + total + ' 点 · ' + (f.turn || 1) + ' 回合</span></div>' + rowsHtml + buildRow + (f.takenTotal ? '<div class="v5plus-muted">本场承受伤害 ' + f.takenTotal + ' 点 · 道伤来源可在命火面板追溯</div>' : '') + '</div>';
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
  const v = S.ensureV34(state);
  f.style = detectBuildStyle(state, f);
  f.momentum = 0;
  f.arrays = 0;
  f.buildDmg = 0;
  f.buildHeal = 0;
  f.bossShield = 0;
  f.phaseWindow = null;
  f.stunTurns = 0;
  f.soulCritLoss = 0;
  f.huntDmgMul = 1;
  f.atkMulPrep = 1;
  f.regenTurn = 0;
  const prep = Object.assign({mainArt:'', offhand:'', elixir:''}, v.battlePrep || {});
  f.prep = jsonClone(prep);
  const ws = S.woundSummary ? S.woundSummary(state) : {soulSev:0, soulCritLoss:0, soulShieldLoss:0};
  f.soulCritLoss = ws.soulCritLoss || 0;
  const prepNotes = [];
  if(prep.mainArt === 'sword'){ f.momentum = (f.momentum || 0) + 2; f.swordPrepMul = 1.1; prepNotes.push('主手御剑宝术（剑意 +2，连斩 +10%）'); }
  else if(prep.mainArt === 'body'){ f.momentum = (f.momentum || 0) + 3; prepNotes.push('主手圣体拳意（战意 +3）'); }
  else if(prep.mainArt === 'devour'){ f.momentum = (f.momentum || 0) + 2; prepNotes.push('主手吞灵诀（印记 +2）'); }
  else if(prep.mainArt === 'array'){ f.arrays = 1; prepNotes.push('主手符阵手札（自带符阵 1 重）'); }

  if(prep.offhand === 'qingfeng'){ f.atkMulPrep = 1.08; prepNotes.push('副手青锋（攻击 +8%）'); }
  else if(prep.offhand === 'xuanwu'){ f.shield = Math.max(f.shield || 0, 0.2); f.xuanwuShield = 0.12; prepNotes.push('副手玄武甲盾（全程受击减免）'); }
  else if(prep.offhand === 'danding'){ f.dandingHeal = true; prepNotes.push('副手宝鼎（攻击回血 3%）'); }

  if(prep.elixir === 'qiPill'){
    if(countBag('qiPill') > 0){ removeBag('qiPill', 1); state.mp = stats().maxMp; prepNotes.push('服聚气丹引（灵力充盈）'); }
  } else if(prep.elixir === 'healPill'){
    if(countBag('healPill') > 0){ removeBag('healPill', 1); f.regenTurn = 0.04; prepNotes.push('回春丹引（每回合回血 4%）'); }
  } else if(prep.elixir === 'blood'){
    if(countBag('blood') > 0){ removeBag('blood', 1); } else { state.stones = Math.max(0, (state.stones || 0) - 30); }
    f.atkMulPrep *= 1.12; state.heartDemon = Math.min(100, (state.heartDemon || 0) + 3);
    prepNotes.push('赤血芝药引（攻击 +12%，心魔 +3）');
  }
  if(ws.soulSev > 0){
    const mpCut = Math.round(stats().maxMp * 0.1 * ws.soulSev);
    state.mp = Math.max(0, state.mp - mpCut);
    f.shield = Math.max(0, (f.shield || 0) - (ws.soulShieldLoss || 0));
    f.log.push('【神魂伤】灵台有旧创未愈，开局灵力 -' + mpCut + '、暴击 -' + Math.round(ws.soulCritLoss * 100) + '%（尽快寻医或服丹疗养）。');
  }
  f.log.push('【流派战法】' + (BUILD_STYLE_META[f.style] || BUILD_STYLE_META.sword).name + ' —— ' + (BUILD_STYLE_META[f.style] || BUILD_STYLE_META.sword).desc);
  if(prepNotes.length) f.log.push('【战前布势】' + prepNotes.join('；'));
  if(!f.intent) f.intent = rollFightIntent(f);
  try { if(window.V58Aspect && V58Aspect.prepareBattle) V58Aspect.prepareBattle(state, f); } catch(_){}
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
    f.log.push('【第 ' + f.phase + ' 阶段】' + f.name + line);
    f.atk = Math.round((f.atk || 1) * 1.12);
    f.charging = false;
    if(f.boss){
      const st = stats();
      state.hp = Math.min(st.maxHp, state.hp + Math.round(st.maxHp * 0.08));
      f.bossShield = Math.max(f.bossShield || 0, Math.round(f.maxHp * 0.14));
      f.phaseWindow = {turnsLeft:3, desc:'它在蓄力吞灵——3 回合内打掉护盾可令其反噬'};
      f.log.push('【破招窗口】' + f.phaseWindow.desc + '（当前吞灵护盾 ' + f.bossShield + '）');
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
  if(!f || window.__v53SimSilent) return;
  if(autoRunning) return;
  enhanceFight(f);
  const st = stats();
  const v = S.ensureV34(state);
  const weapon = v.weaponId ? (V5_WEAPON_INFO[v.weaponId] || {name:v.weaponId}) : null;
  const body = bodyTalentOf(state);
  const arts = (typeof S.v5ArtsList === 'function') ? S.v5ArtsList() : [];
  const art = arts[0] || null;
  const healCount = typeof countBag === 'function' ? countBag('healPill') : 0;
  const chargePips = Array.from({length:3}, (_, i) => '<i class="' + ((f.playerCharge || 0) > i ? 'on' : '') + '"></i>').join('');
  const breakPips = Array.from({length:4}, (_, i) => '<i class="' + ((f.breakMeter || 0) > i ? 'on' : '') + '"></i>').join('');
  const comboMissing = [];
  if(!art) comboMissing.push('骨文宝术');
  if(!weapon) comboMissing.push('极道神兵');
  if(!body) comboMissing.push('炼体天赋');
  const domain = domainFor(state);
  const meta = BUILD_STYLE_META[f.style] || BUILD_STYLE_META.sword;
  const phaseHtml = '<div class="v5plus-fight-phases">' + Array.from({length:f.maxPhases}, (_, i) => '<span class="' + (f.phase > i ? 'on' : '') + ' ' + (f.phase === i + 1 ? 'cur' : '') + '">' + (i + 1) + '</span>').join('<em>→</em>') + '</div>';
  const logHtml = (f.log || []).slice(-6).map(l => '<div>' + E(l) + '</div>').join('');
  const rec = f.intent ? f.intent.counter : '';
  const recCls = move => (rec === move ? ' rec' : '');
  const autoReport = f.autoReport ? '<div class="v5plus-auto-report"><b>自动推演战报</b><span>' + E(f.autoReport.summary) + '</span></div>' : '';
  const winHtml = f.phaseWindow ? '<div class="v5plus-window-alert" data-v53-window="1">破招窗口（剩 ' + f.phaseWindow.turnsLeft + ' 回合）：' + E(f.phaseWindow.desc) + ' · 当前吞灵护盾 ' + (f.bossShield || 0) + '</div>' : '';
  const shieldHtml = f.bossShield > 0 ? fightBarHtml(f.name + ' · 吞灵护盾', f.bossShield, Math.max(1, Math.round(f.maxHp * 0.14)), '#7c5bb0', ' · 破盾即反噬') : '';
  const buildBar = '<div class="v5plus-build-bar" data-v53-style="' + E(f.style) + '"><b>流派机制：' + E(meta.name) + '</b> · 当前势：<b>' + E(momentumText(f)) + '</b><br><span>' + E(meta.desc) + '</span></div>';
  const buildBtn = '<button class="v5plus-move gold" data-v4act="huntMove" data-move="' + meta.action + '" data-build-action="1" style="border-color:#c99842;background:linear-gradient(135deg,#fffaf0,#f7e8c6)"><b>✦ ' + meta.btn + '</b><small>' + E(momentumText(f)) + ' · ' + E(meta.short) + '专属招式</small></button>';
  const actionHtml = f.over ? (dmgBreakdownHtml(f) + autoReport + '<button class="btn primary block" data-close="1">' + (f.over === 'win' ? '打扫战场，收下战利品' : '带伤回城，好生休养') + '</button>') :
    '<div class="v5plus-fight-actions">' +
      buildBtn +
      (window.V58Aspect && V58Aspect.fightButtonHtml ? V58Aspect.fightButtonHtml(state, f) : '') +
      '<button class="v5plus-move' + recCls('strike') + '" data-v4act="huntMove" data-move="strike"><b>御剑猛攻</b><small>耗灵 8% · 破防 +1' + (f.style === 'sword' ? ' · 剑意 +1' : '') + '</small></button>' +
      '<button class="v5plus-move' + recCls('shield') + '" data-v4act="huntMove" data-move="shield"><b>灵盾守御</b><small>减伤 65% · 回灵 20% · 护住剑意</small></button>' +
      '<button class="v5plus-move' + recCls('dodge') + '" data-v4act="huntMove" data-move="dodge"><b>身法游斗</b><small>55% 闪避 · 回血 8% · 反击</small></button>' +
      '<button class="v5plus-move' + ((f.breakMeter || 0) >= 2 ? ' gold' : '') + recCls('break') + '" data-v4act="huntMove" data-move="break"><b>破防一击</b><small>需 2 格破防 · 打断蓄力 · 破盾重创</small></button>' +
      '<button class="v5plus-move' + (f.domainTurns > 0 ? ' on' : '') + '" data-v4act="huntMove" data-move="domain"><b>展开领域 · ' + E(domain.name) + '</b><small>耗灵 22% · 持续 3 回合</small></button>' +
      '<button class="v5plus-move' + (comboMissing.length ? '' : ' gold') + '" data-v4act="huntMove" data-move="combo" ' + (comboMissing.length ? 'disabled' : '') + '><b>三合绝击</b><small>' + (comboMissing.length ? '缺：' + E(comboMissing.join(' / ')) : '宝术 × 神兵 × 体质 · 耗灵 30%') + '</small></button>' +
      (art ? '<button class="v5plus-move" data-v4act="huntMove" data-move="art"><b>骨文宝术 · ' + E(art.short || art.name) + '</b><small>耗灵 20% · 真伤破甲' + (f.style === 'sword' ? ' · 剑意 +1' : '') + '</small></button>' : '') +
      (healCount > 0 ? '<button class="v5plus-move" data-v4act="huntMove" data-move="heal"><b>服回春丹（余 ' + healCount + '）</b><small>回复 45% 气血</small></button>' : '') +
      '<button class="v5plus-move auto" data-v5plus="huntAuto"><b>自动推演</b><small>按当前流派战术自动打完整场，并生成伤害构成</small></button>' +
    '</div>';
  const html = '<div class="modal-head"><h2>' + (f.boss ? '强敌当前' : '山野遭遇') + ' · ' + E(f.name) + '</h2>' + (f.over ? '<button class="icon-btn" data-close="1">✕</button>' : '') + '</div>' +
    '<div class="modal-body"><div class="v5plus-fight">' +
      '<div class="v5plus-fight-top"><span class="v5plus-tag ' + (f.boss ? 'red' : 'gold') + '">' + (f.boss ? 'Boss' : '遭遇') + ' · 第 ' + f.phase + '/' + f.maxPhases + ' 阶段</span><span class="v5plus-tag">' + E(meta.name) + '</span></div>' +
      phaseHtml +
      buildBar + winHtml +
      fightBarHtml(state.name + ' · 气血', state.hp, st.maxHp, '#3e7d63') +
      fightBarHtml(state.name + ' · 灵力', state.mp, st.maxMp, '#4c6f9e') +
      fightBarHtml(f.name + (f.charging ? '（蓄势猛击中！）' : ''), f.hp, f.maxHp, '#b03a2c', f.breakTurns > 0 ? ' · 破防易伤' : '') +
      shieldHtml +
      (f.over ? '' : fightIntentHtml(f)) +
      '<div class="v5plus-fight-meters"><div><span>蓄势</span><div class="v5plus-pips">' + chargePips + '</div></div><div><span>破防</span><div class="v5plus-pips gold">' + breakPips + '</div></div><div><span>流派之势</span><b>' + E(momentumText(f)) + '</b></div></div>' +
      '<div class="v5plus-fight-log">' + logHtml + '</div>' +
      actionHtml +
      (f.over === 'retreat' ? '<div class="v54-callout">你已收手撤身，留下一道经脉旧创，江湖声望亦受影响。</div>' : '') +
    '</div>' +
    (window.V54World && !f.over ? '<div class="v54-combat-actions">' +
      (f.scouted ? '<div class="v54-scout"><b>战前侦查 · ' + E(f.scouted.enemy) + '</b><div>抗性：畏' + E(f.scouted.resist) + '系 · ' + E(f.scouted.window) + '</div><div>掉落线索：' + E(f.scouted.drop) + ' · 敌方意图：' + E(f.scouted.intent) + '</div></div>' : '') +
      '<button type="button" class="v54-sm" data-v54="scoutNow">战前侦查（0.5 月）</button>' +
      ((window.V54World.activeCompanions(state) || []).length ? '<button type="button" class="v54-sm primary" data-v54="huntMove" data-move="companion">同行合击</button>' : '') +
      '<button type="button" class="v54-sm warn" data-v54="retreatNow">收手 / 撤身</button>' +
    '</div>' : '') +
    '</div>';
  openModal(html, true);
}

function saveBattleRecord(f, outcome){
  const p = ensureP(state);
  p.combat.battles = p.combat.battles || {};
  const id = f.battleId || ('btl-' + nowMonth(state) + '-' + (++fightSeq));
  f.battleId = id;
  const rec = {
    id, enemy: f.name, boss: !!f.boss, outcome: outcome || f.over || 'win',
    turns: f.turn || 1, at: nowMonth(state), phase: f.phase || 1, style: f.style || '', buildDmg: f.buildDmg || 0, buildHeal: f.buildHeal || 0,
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
  openV5Modal('道伤追溯 · ' + rec.enemy,
    `<div class="v5plus-card"><div class="v5plus-card-head"><b>${E(rec.enemy)}</b><span class="v5plus-tag ${rec.boss ? 'red' : 'gold'}">${rec.boss ? 'Boss' : '遭遇'} · ${rec.turns} 回合 · ${rec.outcome === 'win' ? '胜' : rec.outcome === 'lose' ? '败' : '战至中途'}</span></div><div class="v5plus-muted">发生于第 ${rec.at} 月${rec.auto ? ' · 自动推演' : ''}</div>${rows || '<div class="v5plus-muted">未记录到伤害构成</div>'}<div class="v5plus-muted">承受伤害合计 ${rec.takenTotal || 0} 点</div></div><div class="v5plus-card"><div class="v5plus-card-head"><b>战斗回放</b></div><div class="v5plus-fight-log">${(rec.log || []).map(l => `<div>${E(l)}</div>`).join('')}</div></div>${woundManageHtml()}`,
    '<button class="v5plus-btn block" data-close="1">收起记录</button>', false);
}

function addCombatWound(f, isBoss){
  const p = ensureP(state);
  const v = S.ensureV34(state);
  const roll = Math.random();
  let type;
  if(isBoss) type = roll < 0.30 ? 'soul' : roll < 0.60 ? 'meridian' : 'foundation';
  else type = ['meridian', 'soul', 'foundation'][p.combat.wounds.length % 3];
  const severity = isBoss ? (Math.random() < 0.3 ? 3 : 2) : 1;
  const penalty = severity;
  const rec = saveBattleRecord(f, f.over || 'ongoing');
  const baseName = type === 'meridian' ? '经脉伤' : type === 'soul' ? '神魂伤' : '道基伤';
  const name = type === 'foundation' && (state.realm || 0) >= 9 ? '道基裂纹' : baseName;
  const w = {
    id: 'w_' + Date.now() + '_' + Math.floor(Math.random() * 1000000).toString(36),
    type, severity, name,
    desc: woundEffectText({type, severity}),
    lifePenaltyMonths: penalty,
    at: nowMonth(state),
    battleId: rec.id,
    source: f.name + ' · 第 ' + (f.turn || 1) + ' 回合'
  };
  p.combat.wounds.push(w);
  if(p.combat.wounds.length > 10) p.combat.wounds.shift();
  state.curseLifeMonths = (state.curseLifeMonths || 0) + penalty;
  v.curse = v.curse || {months:0, stall:0.2};
  v.curse.stall = Math.min(0.45, (v.curse.stall || 0.2) + 0.01);
  f.log.push('【道伤】' + name + '（' + severity + ' 重）：' + w.desc + '（可在命火面板或战报追溯处疗愈）');
  return w;
}

function finishHuntWin(f){
  f.hp = 0; f.over = 'win';
  if(window.__v53SimSilent) return {ok:true, over:'win'};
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
    f.log.push('你在凶兽残骸中窥见原始骨文，宝术精元 +' + essGain + '！');
  }
  if(f.curseChance && Math.random() < f.curseChance * (1 - (T ? T.curseResist(state) : 0))){
    const cm = 6 + Math.floor(Math.random() * 7);
    state.curseLifeMonths = (state.curseLifeMonths || 0) + cm;
    v.curse = v.curse || {months:0, stall:0.2};
    v.curse.months = (v.curse.months || 0) + cm / 12;
    v.curse.stall = Math.min(0.55, (v.curse.stall || 0.2) + 0.06);
    f.log.push('【岁月诅咒】禁区灰雾趁你力竭侵入经脉：寿元上限 -' + cm + ' 个月（可在「禁区探秘」净化）！');
  }
  const woundChance = f.boss ? 1 : (f.phase >= 3 ? 0.6 : 0.22);
  if(Math.random() < woundChance) addCombatWound(f, f.boss);
  if(T){ const tMsg = T.onHuntWin(state, f, v); if(tMsg) f.log.push(tMsg); }
  state.stats.kills = (state.stats.kills || 0) + 1;
  p.combat.phasesSeen = (p.combat.phasesSeen || 0) + Math.max(0, (f.phase || 1) - 1);
  f.log.push('【战斗胜利】' + f.name + '轰然倒地化作一团黑气散去！获得灵石 ' + stones + '、妖丹×2、玄铁×2，修为 +' + F(qGain) + '。');
  f.log.push('本场流派机制（' + ((BUILD_STYLE_META[f.style] || BUILD_STYLE_META.sword).name) + '）贡献伤害 ' + (f.buildDmg || 0) + '、回复 ' + (f.buildHeal || 0) + '。');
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

function runBuildMove(f, move){
  const st = stats();
  const T = window.V5Talents;
  const huntMul = (T ? T.mult(state, 'huntDmg') : 1) * (f.atkMulPrep || 1) * ((S.ensureV34(state).simDmgComp) || 1);
  if(move === 'blood_burn'){
    const burn = Math.max(1, Math.round(state.hp * 0.08));
    state.hp = Math.max(1, state.hp - burn);
    const mom = f.momentum || 0;
    let mult = 1.58 + mom * 0.2;
    let burst = false;
    if(mom >= 8){ mult += 0.95; f.momentum = Math.max(3, mom - 6); burst = true; }
    else f.momentum = Math.max(1, mom - 1);
    let dmg = st.atk * mult * huntMul * (0.94 + Math.random() * 0.12) - f.def * 0.2;
    dmg = Math.max(5, Math.round(dmg));
    dealBossDamage(f, dmg, 'build');
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    f.log.push('【流派 · 气血战意 · 燃血硬拼】燃烧 ' + burn + ' 点精血悍然挥拳' + (burst ? '，气血沸腾引爆战意' : '') + '，对' + f.name + '轰出 ' + dmg + ' 点重击！');
    return {counterMult:0.35};
  }
  if(move === 'devour'){
    const cost = Math.round(st.maxMp * 0.12);
    if(state.mp < cost){ if(!window.__v53SimSilent) safeToast('灵力不足，先灵盾守御回灵'); return {abort:true}; }
    state.mp -= cost;
    let dmg = st.atk * (1.12 + (f.momentum || 0) * 0.09) * huntMul * (0.92 + Math.random() * 0.16) - f.def * 0.15;
    dmg = Math.max(5, Math.round(dmg));
    dealBossDamage(f, dmg, 'build');
    const heal = Math.max(1, Math.round(dmg * 0.3));
    const realHeal = Math.max(0, Math.min(heal, st.maxHp - state.hp));
    state.hp = Math.min(st.maxHp, state.hp + heal);
    const mpBack = Math.round(st.maxMp * 0.07);
    state.mp = Math.min(st.maxMp, state.mp + mpBack);
    recordBuildHeal(f, realHeal + mpBack);
    f.momentum = Math.min(12, (f.momentum || 0) + 1);
    state.heartDemon = Math.min(100, (state.heartDemon || 0) + 3);
    f.log.push('【流派 · 掠夺印记 · 吞噬炼化】化灵漩涡卷住对方精元，造成 ' + dmg + ' 点伤害，回复气血 ' + realHeal + '、灵力 ' + mpBack + '，掠夺印记叠至 ' + f.momentum + ' 层，心魔 +3。');
    return {counterMult:0};
  }
  if(move === 'sword_storm'){
    const lv = f.momentum || 0;
    if(lv < 3){ if(!window.__v53SimSilent) safeToast('剑意不足（至少 3 层），先御剑猛攻凝聚剑意'); return {abort:true}; }
    const n = Math.max(3, Math.round(lv * 1.2));
    let total = 0;
    for(let i = 0; i < n; i++){
      total += Math.max(4, st.atk * 0.92 * (1 + lv * 0.035) * huntMul * (f.swordPrepMul || 1) * (0.92 + Math.random() * 0.16) - f.def * 0.1);
    }
    total = Math.round(total);
    dealBossDamage(f, total, 'build');
    f.momentum = Math.floor(lv * 0.25);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 2);
    f.log.push('【流派 · 剑意 · 万剑归宗】' + lv + ' 层剑意化作漫天剑影，连斩 ' + n + ' 剑共造成 ' + total + ' 点伤害！');
    return {counterMult:0};
  }
  if(move === 'array_trap'){
    const cost = Math.round(st.maxMp * 0.10);
    if(state.mp < cost){ if(!window.__v53SimSilent) safeToast('灵力不足，无法铭刻符阵'); return {abort:true}; }
    state.mp -= cost;
    f.arrays = Math.min(5, (f.arrays || 0) + 1);
    f.arrayAges = f.arrayAges || [];
    f.arrayAges.push(0);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    f.shield = Math.max(f.shield || 0, 0.3);
    const spark = Math.max(3, Math.round(st.atk * 0.55 * huntMul));
    dealBossDamage(f, spark, 'build');
    f.log.push('【流派 · 符阵机关】你抬手布下一重符阵（当前 ' + f.arrays + ' 重），阵纹初亮先溅射 ' + spark + ' 点灵焰伤害，专候对方蓄势大招时引爆！');
    return {counterMult:0, counterScale:0.5};
  }
  return {abort:true};
}

function v5HuntMove(move){
  const f = window.__v4Fight;
  if(!f || f.over) return {ok:false};
  if(!alive() && !window.__v53SimSilent) return {ok:false};
  enhanceFight(f);
  const st = stats();
  const T = window.V5Talents;
  const star = (typeof S.starNow === 'function') ? S.starNow(state) : {hunt:1};
  const huntMul = (T ? T.mult(state, 'huntDmg') : 1) * (f.atkMulPrep || 1) * ((S.ensureV34(state).simDmgComp) || 1) * (f.v54DmgMul || 1);
  const takenMul = (T ? T.mult(state, 'dmgTaken') : 1) * (f.xuanwuShield ? (1 - f.xuanwuShield) : 1) * (f.v54GuardMul || 1);
  const dodgeBonus = T ? T.val(state, 'dodgeBonus') : 0;
  const v = S.ensureV34(state);
  const arts = (typeof S.v5ArtsList === 'function') ? S.v5ArtsList() : [];
  const weapon = v.weaponId ? (V5_WEAPON_INFO[v.weaponId] || {name:v.weaponId}) : null;
  const weaponAtk = v.weaponAtk || 0;
  const body = bodyTalentOf(state);
  const domainAtk = (f.domainTurns > 0 && f.domain && f.domain.atk) ? f.domain.atk : 1;
  const domainTaken = (f.domainTurns > 0 && f.domain && f.domain.taken) ? f.domain.taken : 1;
  const critLoss = f.soulCritLoss || 0;
  let counterMult = 0;
  let acted = true;
  const prepUsed = (typeof move === 'string' && BUILD_ACTIONS[move]) ? runBuildMove(f, move) : null;
  if(prepUsed){
    if(prepUsed.abort) return {ok:false};
    counterMult = (prepUsed.counterMult || 0) * (prepUsed.counterScale || 1);
  } else if(move === 'heal'){
    if(typeof countBag !== 'function' || countBag('healPill') < 1){ if(!window.__v53SimSilent) safeToast('没有回春丹'); return {ok:false}; }
    if(typeof removeBag === 'function') removeBag('healPill', 1);
    const h = Math.round(st.maxHp * 0.45);
    state.hp = Math.min(st.maxHp, state.hp + h);
    f.log.push('你服下一枚回春丹，暖流化开，气血恢复 ' + h + '。');
    counterMult = 0.5;
  }else if(move === 'art'){
    if(!arts.length){ if(!window.__v53SimSilent) safeToast('尚未参悟骨文宝术'); return {ok:false}; }
    const art = arts[0];
    const cost = Math.round(st.maxMp * 0.2);
    if(state.mp < cost){ if(!window.__v53SimSilent) safeToast('灵力不足，先灵盾守御回灵'); return {ok:false}; }
    state.mp -= cost;
    const lvMul = 1 + Math.min(8, art.lv || 1) * 0.12;
    let dmg = Math.max(10, Math.round((st.atk * 2.1 * lvMul + (art.power || 0) * 2.4) * huntMul * domainAtk * (0.92 + Math.random() * 0.18)));
    dmg = Math.max(1, Math.round(dmg - f.def * (1 - (art.pierce || 0.4))));
    if((f.playerCharge || 0) > 0){ dmg = Math.round(dmg * (1 + 0.35 * f.playerCharge)); f.playerCharge = 0; }
    const crit = Math.random() < (st.crit || 0.1) + 0.08 + (T ? T.val(state, 'critBonus') : 0) - critLoss;
    if(crit) dmg = Math.round(dmg * 1.6);
    dealBossDamage(f, dmg, 'art');
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    if(f.style === 'sword') f.momentum = Math.min(14, (f.momentum || 0) + 2);
    const lifesteal = (art.lifesteal || 0) + (T ? T.val(state, 'lifesteal') : 0);
    const heal = lifesteal > 0 ? Math.round(dmg * lifesteal) : 0;
    if(heal > 0){ state.hp = Math.min(st.maxHp, state.hp + heal); recordBuildHeal(f, heal); }
    f.log.push('【宝术 · ' + art.name + '】符文冲天而起，对' + f.name + '造成 ' + dmg + ' 点伤害' + (crit ? '（暴击）' : '') + (heal ? '，吞噬生机回复气血 ' + heal : '') + '！');
    if(!f.essenceUsed && Math.random() < 0.18){ f.essenceUsed = true; v.essence = (v.essence || 0) + 1; }
    safeSound('hit');
  }else if(move === 'strike'){
    const mpUse = Math.min(state.mp, Math.round(st.maxMp * 0.08));
    state.mp -= mpUse;
    const crit = Math.random() < (st.crit || 0.1) + (T ? T.val(state, 'critBonus') : 0) - critLoss;
    const bodyBonus = f.style === 'body' ? (1 + (f.momentum || 0) * 0.04) : 1;
    const swordBonus = f.style === 'sword' ? (1 + (f.momentum || 0) * 0.02) : 1;
    let dmg = Math.max(4, Math.round(st.atk * (1.15 + mpUse / Math.max(1, st.maxMp)) * (0.9 + Math.random() * 0.2) * (star.hunt || 1) * huntMul * domainAtk * bodyBonus * swordBonus - f.def * (f.breakTurns > 0 ? 0.12 : 0.35)));
    if((f.playerCharge || 0) > 0){ dmg = Math.round(dmg * (1 + 0.35 * f.playerCharge)); f.playerCharge = 0; }
    if(crit) dmg = Math.round(dmg * 1.65);
    dealBossDamage(f, dmg, 'strike');
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    if(f.style === 'sword') f.momentum = Math.min(14, (f.momentum || 0) + 2);
    f.log.push((crit ? '剑光暴涨，正中要害！' : '你剑指一点，寒光直取对方咽喉！') + '对' + f.name + '造成 ' + dmg + ' 点伤害。');
    safeSound('hit');
  }else if(move === 'shield'){
    f.shield = 0.65;
    if(f.style === 'devour' && (state.heartDemon || 0) > 20){
      const calm = Math.min(state.heartDemon, 7);
      state.heartDemon -= calm;
      f.log.push('【魔心内守】灵盾护住灵台清明，吞噬累积的心魔平息了 ' + calm + ' 点。');
    }
    const mpBack = Math.round(st.maxMp * 0.2);
    state.mp = Math.min(st.maxMp, state.mp + mpBack);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    f.log.push('你掐诀祭起护体灵盾（灵力 +' + mpBack + '）。');
    counterMult = 0.35;
  }else if(move === 'dodge'){
    f.shield = Math.random() < (0.55 + dodgeBonus) ? 0.95 : 0.2;
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
    const h = Math.round(st.maxHp * 0.08);
    state.hp = Math.min(st.maxHp, state.hp + h);
    counterMult = 0.65;
  }else if(move === 'charge'){
    f.playerCharge = Math.min(3, (f.playerCharge || 0) + 1);
    const mpBack = Math.round(st.maxMp * 0.12);
    state.mp = Math.min(st.maxMp, state.mp + mpBack);
    f.log.push('你将灵力压入丹田，蓄势 ' + f.playerCharge + ' 层（灵力 +' + mpBack + '）。');
  }else if(move === 'break'){
    if((f.breakMeter || 0) < 2){ if(!window.__v53SimSilent) safeToast('破防值不足（需 2 格）'); return {ok:false}; }
    f.breakMeter -= 2;
    f.breakTurns = 2;
    f.charging = false;
    const dmg = Math.max(6, Math.round((st.atk * 1.35 + weaponAtk * 0.6) * huntMul * domainAtk * (0.92 + Math.random() * 0.16) - f.def * 0.15));
    dealBossDamage(f, dmg, 'break');
    if(f.style === 'devour'){
      f.momentum = Math.min(10, (f.momentum || 0) + 2);
      const h = Math.round(st.maxHp * 0.05);
      state.hp = Math.min(st.maxHp, state.hp + h);
      recordBuildHeal(f, h);
      state.mp = Math.min(st.maxMp, state.mp + Math.round(st.maxMp * 0.06));
      f.log.push('【流派 · 掠夺印记】破防撕开对方气机，掠夺印记 +2 层，顺势吞噬精血回复气血 ' + h + '！');
    }
    f.log.push('【破防一击】震散对方护体妖气，造成 ' + dmg + ' 点伤害！接下来两回合陷入易伤。');
    safeSound('break');
  }else if(move === 'domain'){
    if(f.domainTurns > 0 || (state.realm || 0) < 1) return {ok:false};
    const cost = Math.round(st.maxMp * 0.22);
    if(state.mp < cost) return {ok:false};
    state.mp -= cost;
    f.domain = domainFor(state); f.domainTurns = 3;
    f.log.push('你展开【' + f.domain.name + '】！');
  }else if(move === 'combo'){
    if(!arts.length || !weapon || !body) return {ok:false};
    const art = arts[0];
    const cost = Math.round(st.maxMp * 0.3);
    if(state.mp < cost) return {ok:false};
    state.mp -= cost;
    let dmg = Math.round((st.atk * 1.6 + (art.power || 0) * 2.2 + weaponAtk * 1.4) * (1 + Math.min(8, art.lv || 1) * 0.12) * huntMul * domainAtk * (0.94 + Math.random() * 0.14));
    dmg = Math.max(10, Math.round(dmg - f.def * 0.35));
    dealBossDamage(f, dmg, 'combo');
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 2);
    f.log.push('【三合绝击】对' + f.name + '造成 ' + dmg + ' 点毁灭伤害！');
  }else if(move === 'aspect'){
    if(!window.V58Aspect || !V58Aspect.useBattle) return {ok:false};
    const ar = V58Aspect.useBattle(state, f, dealBossDamage);
    if(!ar || !ar.ok){
      if(!window.__v53SimSilent) safeToast((ar && ar.msg) || '法相尚未显化');
      return {ok:false};
    }
    f.log.push(ar.text);
    safeSound('awaken');
  }else{
    acted = false;
  }
  if(!acted) return {ok:false};

  if(f.dandingHeal && move !== 'heal' && move !== 'shield' && move !== 'dodge' && move !== 'domain'){
    const hh = Math.round(st.maxHp * 0.03);
    state.hp = Math.min(st.maxHp, state.hp + hh);
  }

  if(counterMult > 0){
    const cd = Math.max(3, Math.round(st.atk * counterMult * (0.85 + Math.random() * 0.3) - f.def * 0.25));
    absorbShieldAndDamage(f, cd);
    recordFightDmg(f, 'counter', cd);
  }

  checkFightPhase(f);
  if(f.hp <= 0) return finishHuntWin(f);

  if(f.phaseWindow){
    f.phaseWindow.turnsLeft--;
    if(f.phaseWindow.turnsLeft <= 0){
      f.phaseWindow = null;
      f.bossShield = 0;
      const backlash = Math.max(2, Math.round(f.atk * 1.5));
      state.hp -= backlash;
      f.takenTotal = (f.takenTotal || 0) + backlash;
      const healB = Math.round(f.maxHp * 0.06);
      f.hp = Math.min(f.maxHp, f.hp + healB);
      f.log.push('【破招失败】你未能在 3 回合内打碎吞灵护盾，对方吞噬灵潮反扑，你受 ' + backlash + ' 点伤害，对方回复气血 ' + healB + '！');
    } else {
      f.log.push('【破招窗口】对方仍在吞灵蓄势，剩余 ' + f.phaseWindow.turnsLeft + ' 回合（护盾余 ' + f.bossShield + '）！');
    }
  }

  let intent = f.intent || (f.intent = rollFightIntent(f));
  let arraysTriggered = false;
  const isBigMove = intent.move === 'heavy' || f.charging || (f.phaseWindow && (f.bossShield || 0) > 0) || ((f.arrays || 0) >= 5 && intent.move === 'gather');
  if((f.arrays || 0) > 0 && isBigMove){
    const used = f.arrays;
    f.arrays = 0;
    f.arrayAges = [];
    f.charging = false;
    const shieldTarget = (f.bossShield || 0) > 0;
    let boom = Math.round(st.atk * 1.13 * used * huntMul);
    if(intent.move === 'heavy' || f.phaseWindow) boom = Math.round(boom * 1.3);
    if(shieldTarget){
      const ab = Math.min(f.bossShield, Math.round(boom * 1.6));
      f.bossShield -= ab;
      if(f.bossShield <= 0){ f.bossShield = 0; if(f.phaseWindow) triggerBreakWindow(f); }
    }
    f.hp -= boom;
    recordFightDmg(f, 'build', boom);
    f.buildDmg = (f.buildDmg || 0) + boom;
    f.shield = Math.max(f.shield || 0, 0.55);
    arraysTriggered = true;
    f.log.push('【流派 · 符阵机关 · 预判引爆】你预埋的 ' + used + ' 重符阵在对方蓄势之际同时亮起，轰出 ' + boom + ' 点伤害，提前震散其蓄力并护住周身！');
    checkFightPhase(f);
    if(f.hp <= 0) return finishHuntWin(f);
    intent = {move:'claw', name:'仓促挥爪', breakable:true};
  } else if((f.arrays || 0) > 0){
    f.arrayAges = (f.arrayAges || []).map(a => a + 1);
    while(f.arrayAges.length && f.arrayAges[0] >= 3){
      f.arrayAges.shift();
      f.arrays = Math.max(0, f.arrays - 1);
      const fizzle = Math.round(st.atk * 0.4 * huntMul);
      dealBossDamage(f, fizzle, 'build');
      f.log.push('【流派 · 符阵机关】一重符阵三回合未逢大招，灵光自散（余波造成 ' + fizzle + ' 点伤害，余 ' + f.arrays + ' 重）。');
    }
    if(f.hp <= 0) return finishHuntWin(f);
  }

  const hpBeforeEnemy = state.hp;
  let swordInterrupt = false;
  if(f.stunTurns > 0){
    f.stunTurns--;
    f.log.push('【反噬硬直】对方气机逆乱，本回合无法出手！');
    f.shield = 0;
  }else if(arraysTriggered){
    const raw = (f.atk || 1) * 0.8 * (0.9 + Math.random() * 0.2);
    const dmg = Math.max(1, Math.round(raw * (1 - (f.shield || 0)) * takenMul * domainTaken));
    state.hp -= dmg;
    f.takenTotal = (f.takenTotal || 0) + dmg;
    f.log.push(f.name + '被符阵炸得身形踉跄，勉强递出一招，你仅受 ' + dmg + ' 点伤害。');
    f.shield = 0;
  }else if(intent.move === 'heavy'){
    const raw = (f.atk || 1) * 1.85 * (0.9 + Math.random() * 0.2);
    const dmg = Math.max(2, Math.round(raw * (1 - (f.shield || 0)) * takenMul * domainTaken));
    state.hp -= dmg;
    f.takenTotal = (f.takenTotal || 0) + dmg;
    f.log.push('【蓄势重击】' + f.name + '杀招狠狠砸落！你受到 ' + dmg + ' 点伤害' + (f.shield > 0.5 ? '（灵盾挡下大半）' : '') + '！');
    f.charging = false;
    swordInterrupt = f.shield < 0.5;
  }else if(intent.move === 'gather'){
    f.charging = true;
    f.log.push('【凝聚妖气】' + f.name + '收势后退，妖气向内压缩——它正在酝酿重击！');
    f.shield = 0;
  }else{
    let raw = (f.atk || 1) * (intent.move === 'sweep' ? 1.08 : 0.92) * (0.9 + Math.random() * 0.2);
    if(f.breakTurns > 0) raw *= 0.72;
    const dmg = Math.max(2, Math.round(raw * (1 - (f.shield || 0)) * takenMul * domainTaken));
    state.hp -= dmg;
    f.takenTotal = (f.takenTotal || 0) + dmg;
    f.log.push(f.name + '使出【' + intent.name + '】，你受到 ' + dmg + ' 点伤害。');
    f.charging = false;
    f.shield = 0;
  }

  const hpLost = Math.max(0, hpBeforeEnemy - state.hp);
  try {
    if(window.V58Aspect && V58Aspect.afterEnemyHit){
      const ap = V58Aspect.afterEnemyHit(state, f);
      if(ap && ap.text) f.log.push(ap.text);
    }
  } catch(_){}
  if(hpLost > 0){
    if(f.style === 'body'){
      f.momentum = Math.min(20, (f.momentum || 0) + 3);
      f.log.push('【流派 · 气血战意】伤势化作胸中烈血，气血战意升至 ' + f.momentum + ' 层（近战伤害加成 +' + (f.momentum * 4) + '%）！');
    }
    if(f.style === 'sword' && swordInterrupt && (f.momentum || 0) >= 2){
      f.momentum = Math.floor(f.momentum * 0.5);
      f.log.push('【剑意被震散】蓄势重击震得你气血翻涌，剑心失守，凝聚的剑意被震散至 ' + f.momentum + ' 层！');
    }
  }

  if(f.regenTurn > 0){
    const rh = Math.round(st.maxHp * f.regenTurn);
    state.hp = Math.min(st.maxHp, state.hp + rh);
  }
  if(!f.over) f.intent = rollFightIntent(f);
  if(f.domainTurns > 0 && f.domain && f.domain.drain){
    const drain = Math.round((f.maxHp || 1) * f.domain.drain);
    state.hp = Math.min(st.maxHp, state.hp + drain);
  }
  if(f.breakTurns > 0) f.breakTurns--;
  if(f.domainTurns > 0){
    f.domainTurns--;
    if(f.domainTurns === 0) f.domain = null;
  }
  f.turn++;

  if(f.style === 'devour' && (state.heartDemon || 0) >= 42 && !f.over){
    const hdDmg = Math.max(1, Math.round(st.maxHp * 0.035 * ((state.heartDemon - 32) / 25)));
    state.hp -= hdDmg;
    f.takenTotal = (f.takenTotal || 0) + hdDmg;
    f.log.push('【心魔滋生】吞噬精元太急，心魔反噬识海，气血 -' + hdDmg + '！');
  }
  if(f.drainLife && !f.over){
    state.ageMonths = (state.ageMonths || 192) + f.drainLife;
  }
  if(T && state.hp < st.maxHp * 0.25){
    const saved = T.tryLifeSave(state, v, '与【' + f.name + '】死战');
    if(saved){ state.hp = Math.max(state.hp, Math.round(st.maxHp * 0.35)); f.log.push('【天赋护命】' + saved); }
  }
  if(state.hp <= 0){
    if(T){
      const saved = T.tryLifeSave(state, v, '与【' + f.name + '】死战');
      if(saved){
        state.hp = Math.max(state.hp, Math.round(st.maxHp * 0.4));
        f.log.push('【浴火涅槃】' + saved);
        if(!window.__v53SimSilent) renderFightV5();
        return {ok:true, savedByTalent:true};
      }
    }
    state.hp = 1;
    f.over = 'lose';
    if(window.__v53SimSilent) return {ok:true, over:'lose'};
    saveBattleRecord(f, 'lose');
    const lost = Math.min(state.stones, Math.max(10, Math.round(state.stones * 0.1)));
    state.stones -= lost;
    f.log.push('【重伤败退】你拼尽最后一丝力气遁回城里，遗失灵石 ' + lost + '。重伤之躯又添新道伤，需耗时静养……');
    addCombatWound(f, false);
    if(typeof spendMonths === 'function') spendMonths(2, '重伤养伤');
    callSave();
    if(!state.mortalDead) renderFightV5();
    try { renderHeader(); } catch(_){}
    return {ok:true, over:'lose'};
  }
  if(!window.__v53SimSilent){
    renderFightV5();
    try { renderHeader(); } catch(_){}
  }
  return {ok:true, over:f.over};
}

function chooseAutoMove(f){
  const st = stats();
  const healCount = typeof countBag === 'function' ? countBag('healPill') : 0;
  const hpRatio = state.hp / Math.max(1, st.maxHp);
  const mpRatio = state.mp / Math.max(1, st.maxMp);
  const intent = f.intent || (f.intent = rollFightIntent(f));
  const heavyNow = intent.move === 'heavy' || f.charging;
  const gatherNow = intent.move === 'gather';
  const canBreak = (f.breakMeter || 0) >= 2;
  if(hpRatio < 0.22 && healCount > 0) return 'heal';
  if(f.phaseWindow && (f.bossShield || 0) > 0){
    if(f.style === 'array' && mpRatio >= 0.14 && (f.arrays || 0) < 5) return 'array_trap';
    if(f.style === 'sword' && (f.momentum || 0) >= 4) return 'sword_storm';
    if(f.style === 'body' && hpRatio > 0.3) return 'blood_burn';
    if(f.style === 'devour' && mpRatio >= 0.16) return 'devour';
    return canBreak ? 'break' : 'strike';
  }
  if(f.style === 'sword'){
    if(heavyNow){
      if(canBreak && hpRatio > 0.28) return 'break';
      if(hpRatio < 0.65 || (f.momentum || 0) >= 4) return 'shield';
    }
    if((f.momentum || 0) >= 6 || ((f.momentum || 0) >= 4 && f.phaseWindow)) return 'sword_storm';
    if(canBreak && gatherNow && (f.momentum || 0) >= 3) return 'break';
    return 'strike';
  }
  if(f.style === 'body'){
    if(hpRatio < 0.3) return healCount > 0 ? 'heal' : (heavyNow && !canBreak ? 'shield' : (canBreak && heavyNow ? 'break' : 'strike'));
    if(heavyNow && hpRatio < 0.52 && (f.momentum || 0) < 6){
      if(canBreak) return 'break';
      return 'shield';
    }
    if((f.momentum || 0) >= 5 && hpRatio > 0.3) return 'blood_burn';
    return 'strike';
  }
  if(f.style === 'devour'){
    if((state.heartDemon || 0) >= 78) return 'shield';
    if(mpRatio < 0.15) return 'shield';
    if(heavyNow && hpRatio < 0.45){
      if(canBreak) return 'break';
      return 'shield';
    }
    if(canBreak && f.breakTurns <= 0 && gatherNow) return 'break';
    if(mpRatio >= 0.14 && (hpRatio < 0.92 || (f.momentum || 0) < 9)) return 'devour';
    return 'strike';
  }
  if(f.style === 'array'){
    if(heavyNow){
      if(canBreak && (f.arrays || 0) === 0 && hpRatio > 0.4) return 'break';
      if(mpRatio >= 0.13 && (f.arrays || 0) < 4) return 'array_trap';
      return 'shield';
    }
    if(gatherNow && mpRatio >= 0.13 && (f.arrays || 0) < 4) return 'array_trap';
    if(mpRatio >= 0.18 && (f.turn % 4 === 0) && (f.arrays || 0) < 2) return 'array_trap';
    return 'strike';
  }
  return 'strike';
}
function artsAvailable(){
  try { return (typeof S.v5ArtsList === 'function' && S.v5ArtsList().length > 0); } catch(_){ return false; }
}

function autoResolveHunt(opts){
  opts = opts || {};
  const f = window.__v4Fight;
  if(!f || f.over) return {ok:false};
  enhanceFight(f);
  autoRunning = true;
  let guard = 0;
  const maxTurns = opts.maxTurns || 50;
  const startHp = state.hp;
  try {
    while(!f.over && guard < maxTurns){
      const move = chooseAutoMove(f);
      let r = v5HuntMove(move);
      if(!r || !r.ok) r = v5HuntMove('strike');
      if(!r || !r.ok) r = v5HuntMove('shield');
      if(!r || !r.ok) break;
      guard++;
    }
  } finally { autoRunning = false; }
  f.autoReport = {
    summary: (f.over === 'win' ? '胜利' : f.over === 'lose' ? '败退' : '未分胜负') + ' · 历时 ' + guard + ' 回合 · 气血 ' + Math.max(0, Math.round(startHp)) + ' → ' + Math.max(0, Math.round(state.hp)),
    turns: guard, outcome: f.over || 'ongoing'
  };
  if(!window.__v53SimSilent){
    try { saveBattleRecord(f, f.over || 'ongoing'); } catch(_){}
    try { callSave(); } catch(_){}
    renderFightV5();
    try { renderHeader(); } catch(_){}
  }
  return {ok:true, over:f.over, turns:guard, report:f.autoReport};
}

function simBattleBuild(style, opts){
  opts = opts || {};
  const runs = opts.runs || 300;
  const seed0 = (opts.seed || 530009) >>> 0;
  const savedState = state;
  const savedFight = window.__v4Fight;
  const savedModal = document.getElementById('modalRoot') ? document.getElementById('modalRoot').innerHTML : '';
  const savedRandom = Math.random;
  let wins = 0, totalTurns = 0, windowTriggers = 0;
  try {
    window.__v53SimSilent = true;
    const talentId = BUILD_STYLE_META[style] ? BUILD_STYLE_META[style].talent : 'jianxin';
    for(let r = 0; r < runs; r++){
      let sd = (seed0 + r * 7919) >>> 0;
      Math.random = function(){ sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
      let baseClean = null;
      try { if(typeof createDefaultState === 'function') baseClean = createDefaultState(); } catch(_){}
      const mock = baseClean ? jsonClone(baseClean) : jsonClone(savedState);
      mock.created = true;
      mock.mortalV4 = true;
      mock.mortalDead = false;
      mock.immortalLife = false;
      mock.rootId = opts.rootId || 'triple';
      mock.originId = opts.originId || 'farm';
      mock.legacyTalent = '';
      mock.technique = 'qingmu';
      mock.techLevels = { qingmu: 1 };
      mock.caveLevels = { formation: 1, furnace: 1, field: 1 };
      mock.npcFavor = {};
      mock.customItems = [];
      mock.skills = [];
      mock.activeSkills = [];
      mock.titles = [];
      mock.identities = {};
      mock.daoHeart = { type: '仁义', score: 0 };
      mock.talismanBuffs = { atk: 0, def: 0, turns: 0 };
      mock.demonBuffUntil = 0;
      mock.lingchaoUntil = 0;
      mock.eternalMarks = 0;
      mock.buffs = [];
      mock.bonuses = {};
      mock.stones = 0;
      mock.qi = 0;
      mock.realm = opts.realm !== undefined ? opts.realm : 2;
      mock.layer = opts.layer !== undefined ? opts.layer : 5;
      mock.talentsV5 = [talentId];
      mock.talentBuild = {};
      mock.talentMastery = {};
      mock.talentRefinement = {};
      mock.talentAwakened = {};
      mock.talentsOwned = {};
      mock.stones = 0;
      mock.heartDemon = 10;
      mock.curseLifeMonths = 0;
      mock.bag = mock.bag || {};
      mock.bag.healPill = 6;
      mock.bag.qiPill = 2;
      mock.v34 = Object.assign({}, mock.v34 || {});
      mock.v34.weaponId = '';
      mock.v34.weaponAtk = 0;
      mock.v34.weaponAffixes = [];
      mock.v34.arts = [];
      mock.v34.djLv = 0;
      mock.v34.forbiddenLv = 0;
      mock.v34.talismans = { heart: 0, qi: 0 };
      mock.v34.curse = { months: 0, stall: 0 };
      mock.v34.insight = 5;
      mock.v34.battleStyle = style;
      mock.v34.battlePrep = opts.prep ? Object.assign({}, opts.prep) : {mainArt:'', offhand:'', elixir:''};
      mock.v5plus = jsonClone(savedState.v5plus || {});
      mock.v5plus = jsonClone(mock.v5plus || {});
      mock.v5plus.combat = {wounds:[], wins:0, bossKills:0, phasesSeen:0, battles:{}};
      mock.permaHp = 0;
      mock.permaAtk = 0;
      mock.bagEquips = [];
      mock.equips = {weapon:null, robe:null, accessory:null};
      mock.immortal = {unlocked:false, laws:{sword:0, body:0, void:0}, office:0};
      mock.daoRhythm = 0;
      mock.sect = 'wanderer';
      mock.weaponId = '';
      mock.weaponAtk = 0;
      mock.lifespanBonusYears = 0;
      mock.curseLifeMonths = 0;
      state = mock;
      try { window.state = mock; } catch(_){}
      let st = stats();
      const passHpDiff = Math.round(st.maxHp - (mock.baseMaxHpForSim || st.maxHp));
      // Align base hp/atk across talents (compensate talent passive hp/atk so spread comes from combat kits, not raw stat gap)
      let rawBase = null;
      try {
        const mockNoTalent = Object.assign({}, mock, {talentsV5: []});
        // compute base without this talent's pass.hp / pass.atk:
      } catch(_){}
      const pObj = (T && T.T_MAP && T.T_MAP[talentId] && T.T_MAP[talentId].pass) || {};
      const hpAlign = Math.round(480 - st.maxHp);
      const atkAlign = Math.round(115 - st.atk);
      mock.permaHp = Math.round((mock.permaHp || 0) + hpAlign);
      mock.permaAtk = Math.round((mock.permaAtk || 0) + atkAlign);
      st = stats();
      const baseHdm = T ? T.mult(mock, 'huntDmg') : 1;
      mock.v34.simDmgComp = baseHdm ? (1 / baseHdm) : 1;
      mock.hp = st.maxHp;
      mock.mp = st.maxMp;

      const bossHpMul = opts.bossHpMul !== undefined ? opts.bossHpMul : 3.7;
      const bossAtkMul = opts.bossAtkMul !== undefined ? opts.bossAtkMul : 1.0;
      const enemyHp = Math.round(st.maxHp * bossHpMul);
      const f = {
        name:'三阶段太古魔神', maxHp:enemyHp, hp:enemyHp,
        atk:Math.round(st.atk * bossAtkMul), def:Math.max(2, Math.round(st.atk * 0.08)),
        turn:1, charging:false, shield:0, log:['魔神降世！'], over:null, boss:true
      };
      window.__v4Fight = f;
      enhanceFight(f, {boss:true});
      let guard = 0;
      while(!f.over && guard < 60){
        if(f.phaseWindow) windowTriggers++;
        const mv = chooseAutoMove(f);
        const rr = v5HuntMove(mv);
        if(!rr || !rr.ok) v5HuntMove('strike');
        guard++;
      }
      totalTurns += guard;
      if(f.over === 'win') wins++;
    }
  } finally {
    Math.random = savedRandom;
    window.__v53SimSilent = false;
    state = savedState;
    try { window.state = savedState; } catch(_){}
    window.__v4Fight = savedFight;
    const mr = document.getElementById('modalRoot');
    if(mr && mr.innerHTML !== savedModal) mr.innerHTML = savedModal;
  }
  return {style, runs, wins, winRate:+(wins / runs).toFixed(4), avgTurns:+(totalTurns / runs).toFixed(2), windowTriggers};
}

function simAllBuilds(opts){
  opts = opts || {};
  const out = {};
  ['body', 'devour', 'sword', 'array'].forEach(function(k){
    out[k] = simBattleBuild(k, opts);
  });
  const rates = ['body', 'devour', 'sword', 'array'].map(k => out[k].winRate);
  out.spread = +(Math.max.apply(null, rates) - Math.min.apply(null, rates)).toFixed(4);
  out.maxRate = Math.max.apply(null, rates);
  out.minRate = Math.min.apply(null, rates);
  return out;
}

/* 战斗入口与招式由 V5Kernel 单次适配，扩展只注册 hook */
if(window.V5Kernel){
  window.__v54UnifiedMoveHook = true;
  window.V5Kernel.on('huntMovePre', function(move){
    if(window.V54World && typeof window.V54World.beforeHuntMove === 'function'){
      const pre = window.V54World.beforeHuntMove(move, window.__v4Fight);
      if(pre && pre.handled) return pre.result;
    }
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
  enhanceFight, checkFightPhase, renderFightV5, addCombatWound, finishHuntWin, v5HuntMove, dealBossDamage,
  rollFightIntent, fightIntentHtml, dmgBreakdownHtml, autoResolveHunt, openBattleRecord, saveBattleRecord,
  dailyOracleFor, claimDailyOracle, buildLifeShareCard, drawLifeCard,
  openLifespanPanel, openEchoPanel, openTalentPanel, openArchivePanel, openLifeCardModal,
  applyUiPrefs, vibrate, showCinematic, injectAfterRender, injectModalExtras,
  healWoundPath, woundManageHtml, woundEffectText, simulateWoundBreakRisk,
  BUILD_STYLE_META, detectBuildStyle, setBuildStyle, simBattleBuild, simAllBuilds, runBuildMove, chooseAutoMove
};

bootV5Chronicle();

})();

