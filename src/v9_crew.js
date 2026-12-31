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
function unit(seed, key){ return hash(String(seed) + '|v9crew|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max){ list.push(row); if(list.length > max) list.splice(0, list.length - max); }
function arr(v){ return Array.isArray(v) ? v : []; }
function pick(seed, key, list){ return list[hash(String(seed) + '|' + String(key)) % list.length]; }
function v10Api(){ try { return window.V10People || null; } catch(_){ return null; } }
function notifyV10(s, who, action){
  try { const v = v10Api(); if(v && typeof v.onCrewInteract === 'function') v.onCrewInteract(s, who, action); } catch(_){}
}

const RED_NAMES = ['苏挽月','沈凝霜','白清歌','洛红衣','顾青萝','云绮罗','叶听雪','姜若离','温如玉','陆雪衣'];
const RED_ARCH = ['剑仙','丹师','魔女','圣女','狐妖'];
const FOL_NAMES = ['石头','阿虎','陈小刀','赵大牛','李三','孙七','吴六','郑九','周小乙','钱多多'];
const FOL_ORIGIN = ['天骄','散修','仇敌'];
const FOL_SPEC = ['战斗','打探','经商','炼丹'];
const DIS_NAMES = ['小豆丁','阿宝','二丫','狗蛋','铁柱','小满','阿福','栓子'];
const DIS_TALENT = ['天骄','废柴'];
const STAGES = ['相识','好感','倾心','道侣'];
const CAP = { reds:8, followers:12, disciples:8, sectDisciples:12, history:60 };

function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v9Crew || typeof s.v9Crew !== 'object' || Array.isArray(s.v9Crew)) s.v9Crew = {};
  const c = s.v9Crew;
  if(!Array.isArray(c.reds)) c.reds = [];
  if(!Array.isArray(c.followers)) c.followers = [];
  if(!Array.isArray(c.disciples)) c.disciples = [];
  if(!Array.isArray(c.sectDisciples)) c.sectDisciples = [];
  if(!Array.isArray(c.history)) c.history = [];
  c.seq = Math.max(0, Math.round(num(c.seq, 0)));
  c.favor = clamp(Math.round(num(c.favor, 0)), 0, 100);
  c.jealousy = clamp(Math.round(num(c.jealousy, 0)), 0, 100);
  c.lastTick = Math.max(0, Math.round(num(c.lastTick, 0)));
  c.reds = c.reds.filter(x => x && typeof x === 'object').slice(0, CAP.reds);
  c.reds.forEach(r => {
    r.id = String(r.id || '');
    r.name = String(r.name || '红颜');
    if(RED_ARCH.indexOf(r.archetype) < 0) r.archetype = '剑仙';
    r.favor = clamp(Math.round(num(r.favor, 0)), 0, 100);
    if(STAGES.indexOf(r.stage) < 0) r.stage = '相识';
    r.alive = r.alive !== false;
    r.giftAt = Math.max(0, Math.round(num(r.giftAt, 0)));
    r.talkAt = Math.max(0, Math.round(num(r.talkAt, 0)));
    r.trouble = String(r.trouble || '');
    if(!Array.isArray(r.memory)) r.memory = [];
    trimEnd(r.memory, 12);
  });
  c.followers = c.followers.filter(x => x && typeof x === 'object').slice(0, CAP.followers);
  c.followers.forEach(f => {
    f.id = String(f.id || '');
    f.name = String(f.name || '追随者');
    if(FOL_ORIGIN.indexOf(f.origin) < 0) f.origin = '散修';
    if(FOL_SPEC.indexOf(f.specialty) < 0) f.specialty = '战斗';
    f.loyalty = clamp(Math.round(num(f.loyalty, 40)), 0, 100);
    f.power = Math.max(1, Math.round(num(f.power, 2) * 10) / 10);
    f.level = Math.max(1, Math.round(num(f.level, 1)));
    f.alive = f.alive !== false;
    if(['在侧','外出','被收买'].indexOf(f.status) < 0) f.status = '在侧';
    f.trouble = String(f.trouble || '');
  });
  const legacySect = c.disciples.filter(x => x && typeof x === 'object' && x.sourceSectId);
  c.disciples = c.disciples.filter(x => x && typeof x === 'object' && !x.sourceSectId).slice(0, CAP.disciples);
  if(legacySect.length){
    const have = new Set(c.sectDisciples.map(x => x && x.sourceSectId).filter(Boolean));
    legacySect.forEach(d => { if(d.sourceSectId && !have.has(d.sourceSectId)){ c.sectDisciples.push(d); have.add(d.sourceSectId); } });
  }
  c.sectDisciples = c.sectDisciples.filter(x => x && typeof x === 'object').slice(0, CAP.sectDisciples);
  c.sectDisciples.forEach(d => {
    d.id = String(d.id || '');
    d.sourceSectId = String(d.sourceSectId || d.id || '');
    d.name = String(d.name || '宗门弟子');
    if(DIS_TALENT.indexOf(d.talent) < 0) d.talent = '废柴';
    d.loyalty = clamp(Math.round(num(d.loyalty, 50)), 0, 100);
    d.power = Math.max(1, Math.round(num(d.power, 1) * 10) / 10);
    d.alive = d.alive !== false;
  });
  c.disciples.forEach(d => {
    d.id = String(d.id || '');
    d.name = String(d.name || '徒弟');
    if(DIS_TALENT.indexOf(d.talent) < 0) d.talent = '废柴';
    d.loyalty = clamp(Math.round(num(d.loyalty, 50)), 0, 100);
    d.power = Math.max(1, Math.round(num(d.power, 1) * 10) / 10);
    if(['入门','成长','出师'].indexOf(d.stage) < 0) d.stage = '入门';
    d.alive = d.alive !== false;
    d.trouble = String(d.trouble || '');
  });
  trimEnd(c.history, CAP.history);
  return c;
}

function syncStage(r){
  if(!r) return;
  const i = STAGES.indexOf(r.stage);
  let want = r.favor >= 70 ? '倾心' : r.favor >= 40 ? '好感' : '相识';
  if(r.stage === '道侣') want = '道侣';
  if(STAGES.indexOf(want) > i) r.stage = want;
}
function logCrew(s, c, text, tag){
  pushCap(c.history, { at:nowMonth(s), tag:tag || '班底', text:String(text).slice(0, 80) }, CAP.history);
}
function findRed(c, id){ return c.reds.find(r => r && r.id === id) || null; }
function findFollower(c, id){ return c.followers.find(f => f && f.id === id) || null; }
function findDisciple(c, id){ return c.disciples.find(d => d && d.id === id) || null; }
function bondsStore(s){
  try { if(window.V8Bonds && typeof V8Bonds.ensure === 'function') return V8Bonds.ensure(s); } catch(_){}
  if(!s.v8Bonds || typeof s.v8Bonds !== 'object' || Array.isArray(s.v8Bonds)) s.v8Bonds = { people:{}, history:[], seq:0, lastMonth:0 };
  const b = s.v8Bonds;
  if(!b.people || typeof b.people !== 'object' || Array.isArray(b.people)) b.people = {};
  if(!Array.isArray(b.history)) b.history = [];
  b.seq = Math.max(0, Math.round(num(b.seq, 0)));
  b.lastMonth = Math.max(0, Math.round(num(b.lastMonth, 0)));
  return b;
}
function bondId(kind, who){
  const prefix = kind === 'red' ? 'v9red' : kind === 'follower' ? 'v9fol' : 'v9dis';
  const raw = String(who && (who.sourceSectId || who.id) || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  return prefix + '_' + (raw || 'person');
}
function bondRelation(kind, who){
  return kind === 'red' ? num(who.favor, 0) : num(who.loyalty, 0);
}
function bondFaction(kind, who){
  if(kind === 'red') return String(who.archetype || '红颜');
  if(kind === 'follower') return String((who.origin || '散修') + (who.specialty ? '·' + who.specialty : ''));
  return String((who.quality || who.talent || '师门') + '徒弟');
}
function bondStatus(kind, who){
  if(kind === 'red') return String(who.stage || '相识') + (who.trouble ? ' · ' + who.trouble : '');
  if(kind === 'follower') return String(who.status || '在侧') + (who.trouble ? ' · ' + who.trouble : '');
  return String(who.stage || '入门') + (who.trouble ? ' · ' + who.trouble : '');
}
function syncBond(s, kind, who, note, tag){
  const b = bondsStore(s);
  if(!b || !who) return null;
  const id = bondId(kind, who);
  const now = nowMonth(s);
  let p = b.people[id];
  if(!p || typeof p !== 'object' || Array.isArray(p)){
    p = b.people[id] = {
      id, name:String(who.name || '班底'), faction:bondFaction(kind, who),
      relationScore:0, relation:0, favors:0, grudges:0, memory:[], alive:who.alive !== false,
      firstMet:now, lastSeen:now, status:'', echo:null
    };
  }
  p.name = String(who.name || p.name || '班底');
  p.faction = bondFaction(kind, who);
  p.relationScore = clamp(Math.round(bondRelation(kind, who)), -100, 100);
  p.relation = p.relationScore;
  p.alive = who.alive !== false;
  p.lastSeen = now;
  p.status = bondStatus(kind, who);
  if(who.sourceSectId) p.sectId = String(who.sourceSectId);
  if(!Array.isArray(p.memory)) p.memory = [];
  p.favors = Math.max(0, Math.round(num(p.favors, 0)));
  p.grudges = Math.max(0, Math.round(num(p.grudges, 0)));
  if(note){
    const t = String(tag || '班底');
    if(/恩|情|送礼|道侣|收服/.test(t)) p.favors += 1;
    if(/吃醋|仇|怨/.test(t)) p.grudges += 1;
    pushCap(p.memory, { at:now, text:String(note).slice(0, 90), tag:t }, 12);
    pushCap(b.history, { at:now, id, tag:t, text:String(note).slice(0, 90) }, 60);
  } else {
    trimEnd(p.memory, 12);
  }
  const keys = Object.keys(b.people);
  if(keys.length > 160) keys.slice(0, keys.length - 160).forEach(k => delete b.people[k]);
  return p;
}
function syncCrewBonds(s, c){
  c.reds.forEach(r => syncBond(s, 'red', r));
  c.followers.forEach(f => syncBond(s, 'follower', f));
  c.disciples.forEach(d => syncBond(s, 'disciple', d));
  c.sectDisciples.forEach(d => syncBond(s, 'disciple', d));
}
function sectTalent(d){
  return d && (d.quality === 'tianjiao' || d.quality === 'hongyan' || d.qualityName === '天骄') ? '天骄' : '废柴';
}
function sectPower(d){
  return Math.max(1, Math.round((num(d && d.skill, 10) / 10 + num(d && d.realm, 0) * 2) * 10) / 10);
}
function onSectDisciple(s, d){
  s = stateNow(s);
  if(!s || !d) return null;
  const c = ensure(s);
  const sid = String(d.id || d.name || '');
  if(!sid) return null;
  let row = c.sectDisciples.find(x => x && x.sourceSectId === sid) || null;
  if(!row){
    if(c.sectDisciples.length >= CAP.sectDisciples) return null;
    row = {
      id:'sect_' + sid, name:String(d.name || '宗门弟子'), talent:sectTalent(d),
      loyalty:clamp(Math.round(num(d.loyalty, 50)), 0, 100), power:sectPower(d),
      stage:'入门', alive:d.alive !== false, trouble:'', sourceSectId:sid, quality:String(d.quality || 'normal')
    };
    c.sectDisciples.push(row);
  } else {
    row.name = String(d.name || row.name);
    row.talent = sectTalent(d);
    row.loyalty = clamp(Math.round(num(d.loyalty, row.loyalty || 50)), 0, 100);
    row.power = sectPower(d);
    row.alive = d.alive !== false;
    row.quality = String(d.quality || row.quality || 'normal');
  }
  syncBond(s, 'disciple', row);
  return row;
}
function syncSectDisciples(s, c){
  try {
    if(!window.V9Sect || typeof V9Sect.ensure !== 'function') return;
    const x = V9Sect.ensure(s);
    arr(x && x.disciples).forEach(d => { if(d) onSectDisciple(s, d); });
  } catch(_){}
}
function onV10Disciple(s, d){
  s = stateNow(s);
  if(!s || !d) return null;
  const c = ensure(s);
  const vid = String(d.id || d.npcId || d.name || '');
  if(!vid) return null;
  let row = c.disciples.find(x => x && x.sourceV10Id === vid);
  if(!row){
    if(c.disciples.length >= CAP.disciples) return null;
    row = {
      id:'dis_v10_' + vid.replace(/[^a-zA-Z0-9_-]/g, '_'), name:String(d.name || '徒弟'),
      talent:(d.talent === '天骄' || d.talent === '上佳' || d.talent === '变异天骄') ? '天骄' : '废柴',
      loyalty:clamp(Math.round(num(d.loyalty, 60)), 0, 100), power:Math.max(1, Math.round(num(d.power, 1) * 10) / 10),
      stage:['入门','成长','出师'].indexOf(d.stage) >= 0 ? d.stage : '入门', alive:d.alive !== false, trouble:'', sourceV10Id:vid
    };
    c.disciples.push(row);
  } else {
    row.name = String(d.name || row.name);
    row.loyalty = clamp(Math.round(num(d.loyalty, row.loyalty)), 0, 100);
    row.power = Math.max(1, Math.round(num(d.power, row.power) * 10) / 10);
    row.alive = d.alive !== false;
    if(['入门','成长','出师'].indexOf(d.stage) >= 0) row.stage = d.stage;
  }
  syncBond(s, 'disciple', row);
  return row;
}
function onV10Bond(s, info){
  s = stateNow(s);
  if(!s || !info || !info.name) return null;
  const c = ensure(s);
  let row = c.reds.find(r => r && (r.sourceV10Id === info.id || r.name === info.name));
  if(!row){
    if(c.reds.length >= CAP.reds) return null;
    row = {
      id:'red_v10_' + String(info.id || 'x').replace(/[^a-zA-Z0-9_-]/g, '_'), name:String(info.name),
      archetype:String(info.archetype || '道侣'), favor:clamp(Math.round(num(info.favor, 80)), 0, 100),
      stage:'道侣', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[], sourceV10Id:String(info.id || '')
    };
    c.reds.push(row);
  } else {
    row.stage = '道侣';
    row.favor = Math.max(row.favor, clamp(Math.round(num(info.favor, 80)), 0, 100));
    row.sourceV10Id = row.sourceV10Id || String(info.id || '');
    row.alive = true;
    row.trouble = '';
  }
  logCrew(s, c, '你与「' + row.name + '」结为道侣，诸天传为美谈。', '道侣');
  syncBond(s, 'red', row, '你与「' + row.name + '」结为道侣，诸天传为美谈。', '道侣');
  return row;
}

function unlocked(s, c){
  if(!s || !s.created || !c) return false;
  if(c.reds.length || c.followers.length || c.disciples.length) return true;
  try { const v = v10Api(); if(v && typeof v.visible === 'function' && v.visible(s)) return true; } catch(_){}
  try { if(window.V8Bonds && typeof V8Bonds.list === 'function' && V8Bonds.list(s).length) return true; } catch(_){}
  try { if(window.V6Discovery && typeof V6Discovery.isFound === 'function' && V6Discovery.isFound(s, 'people')) return true; } catch(_){}
  return false;
}
function visible(s){
  return unlocked(s, ensure(s));
}

function candidates(s){
  const c = ensure(s);
  const seed = seedOf(s);
  const now = nowMonth(s);
  const out = [];
  for(let i = 0; i < 3; i++){
    const key = 'cand:' + c.seq + ':' + now + ':' + i;
    const h = unit(seed, key);
    const kind = h < 0.34 ? 'red' : h < 0.67 ? 'follower' : 'disciple';
    const id = 'cand_' + c.seq + '_' + i;
    if(kind === 'red'){
      out.push({ id, kind, name:pick(seed, key + ':name', RED_NAMES), archetype:pick(seed, key + ':arch', RED_ARCH), cost:120,
        desc:'红颜知己 · 相识后可倾心结为道侣' });
    } else if(kind === 'follower'){
      out.push({ id, kind, name:pick(seed, key + ':name', FOL_NAMES), origin:pick(seed, key + ':org', FOL_ORIGIN),
        specialty:pick(seed, key + ':spec', FOL_SPEC), cost:60, desc:'追随者 · 按月成长，可助战撑场' });
    } else {
      out.push({ id, kind, name:pick(seed, key + ':name', DIS_NAMES), talent:pick(seed, key + ':tal', DIS_TALENT),
        cost:80, desc:'徒弟 · 天骄可成才，废柴可逆袭' });
    }
  }
  return out;
}

function recruit(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const cand = candidates(s).find(x => x.id === id);
  if(!cand) return { ok:false, msg:'这个人已经走远了' };
  if(cand.kind === 'red' && c.reds.length >= CAP.reds) return { ok:false, msg:'红颜席位已满（最多 ' + CAP.reds + ' 位）' };
  if(cand.kind === 'follower' && c.followers.length >= CAP.followers) return { ok:false, msg:'追随者已满（最多 ' + CAP.followers + ' 人）' };
  if(cand.kind === 'disciple' && c.disciples.length >= CAP.disciples) return { ok:false, msg:'徒弟已满（最多 ' + CAP.disciples + ' 人）' };
  if(num(s.stones, 0) < cand.cost) return { ok:false, msg:'灵石不够（需 ' + cand.cost + '）' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - cand.cost));
  c.seq += 1;
  const base = 'cr' + c.seq;
  if(cand.kind === 'red'){
    const row = { id:'red_' + base, name:cand.name, archetype:cand.archetype, favor:10, stage:'相识', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] };
    c.reds.push(row);
    const text = '「' + cand.archetype + '」' + cand.name + ' 入了你的红颜册。';
    logCrew(s, c, cand.archetype + '「' + cand.name + '」入了你的红颜册。', '红颜');
    syncBond(s, 'red', row, cand.archetype + '「' + cand.name + '」入了你的红颜册。', '收服');
    return { ok:true, kind:'red', text, gains:['红颜：' + cand.name], costs:['灵石 -' + cand.cost] };
  }
  if(cand.kind === 'follower'){
    const row = { id:'fol_' + base, name:cand.name, origin:cand.origin, specialty:cand.specialty, loyalty:45, power:2, level:1, alive:true, status:'在侧', trouble:'' };
    c.followers.push(row);
    const text = cand.origin + '「' + cand.name + '」纳头便拜，成了你的追随者。';
    logCrew(s, c, cand.origin + '「' + cand.name + '」纳头便拜，成了你的追随者。', '追随者');
    syncBond(s, 'follower', row, cand.origin + '「' + cand.name + '」纳头便拜，成了你的追随者。', '收服');
    return { ok:true, kind:'follower', text, gains:['追随者：' + cand.name], costs:['灵石 -' + cand.cost] };
  }
  const row = { id:'dis_' + base, name:cand.name, talent:cand.talent, loyalty:55, power:1, stage:'入门', alive:true, trouble:'' };
  c.disciples.push(row);
  const text = cand.talent + '「' + cand.name + '」拜入你门下。';
  logCrew(s, c, cand.talent + '「' + cand.name + '」拜入你门下。', '徒弟');
  syncBond(s, 'disciple', row, cand.talent + '「' + cand.name + '」拜入你门下。', '收服');
  return { ok:true, kind:'disciple', text, gains:['徒弟：' + cand.name], costs:['灵石 -' + cand.cost] };
}

function talk(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const r = findRed(c, id);
  if(!r || !r.alive) return { ok:false, msg:'眼前没有这位红颜' };
  const now = nowMonth(s);
  if(r.talkAt >= now) return { ok:false, msg:'这个月已经陪她说过话了' };
  r.talkAt = now;
  const gain = 3 + (hash(seedOf(s) + '|talk|' + r.id + ':' + now) % 5);
  r.favor = clamp(r.favor + gain, 0, 100);
  syncStage(r);
  c.favor = clamp(c.favor + 1, 0, 100);
  pushCap(r.memory, { at:now, text:'月下对谈，好感 +' + gain }, 12);
  logCrew(s, c, '与「' + r.name + '」对谈，好感 +' + gain + '（' + r.stage + '）', '互动');
  syncBond(s, 'red', r, '与「' + r.name + '」对谈，好感 +' + gain + '（' + r.stage + '）', '交心');
  notifyV10(s, r, 'talk');
  return { ok:true, text:'与「' + r.name + '」对谈半日，好感 +' + gain + '。', gains:['好感 +' + gain], costs:['耗时 1 月'] };
}

function gift(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const r = findRed(c, id);
  if(!r || !r.alive) return { ok:false, msg:'眼前没有这位红颜' };
  const now = nowMonth(s);
  if(r.giftAt >= now) return { ok:false, msg:'这个月已经送过礼了' };
  if(num(s.stones, 0) < 30) return { ok:false, msg:'灵石不够（需 30）' };
  s.stones = Math.round(num(s.stones, 0) - 30);
  r.giftAt = now;
  r.favor = clamp(r.favor + 10, 0, 100);
  syncStage(r);
  pushCap(r.memory, { at:now, text:'收下你的礼，好感 +10' }, 12);
  logCrew(s, c, '给「' + r.name + '」送了礼，好感 +10（' + r.stage + '）', '送礼');
  syncBond(s, 'red', r, '给「' + r.name + '」送了礼，好感 +10（' + r.stage + '）', '送礼');
  notifyV10(s, r, 'gift');
  return { ok:true, text:'「' + r.name + '」收下你的礼，好感 +10。', gains:['好感 +10'], costs:['灵石 -30'] };
}

function confess(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const r = findRed(c, id);
  if(!r || !r.alive) return { ok:false, msg:'眼前没有这位红颜' };
  if(r.stage === '道侣') return { ok:false, msg:'你们已是道侣' };
  if(r.favor < 70) return { ok:false, msg:'好感不足 70，还差些火候' };
  if(num(s.stones, 0) < 200) return { ok:false, msg:'结为道侣需 200 灵石' };
  s.stones = Math.round(num(s.stones, 0) - 200);
  r.stage = '道侣';
  r.favor = clamp(r.favor + 10, 0, 100);
  logCrew(s, c, '你与「' + r.name + '」结为道侣，诸天传为美谈。', '道侣');
  syncBond(s, 'red', r, '你与「' + r.name + '」结为道侣，诸天传为美谈。', '道侣');
  try { if(window.V9Hype && V9Hype.onHype) V9Hype.onHype(s, '红颜', '大', '道侣结成'); } catch(_){}
  notifyV10(s, r, 'confess');
  return { ok:true, text:'你与「' + r.name + '」结为道侣！', gains:['道侣：' + r.name, '战斗助战 +8%'], costs:['灵石 -200'] };
}

function rescue(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const r = findRed(c, id), f = findFollower(c, id), d = findDisciple(c, id);
  const who = r || f || d;
  if(!who) return { ok:false, msg:'眼前没有这个人' };
  if(!who.trouble) return { ok:false, msg:'眼下没人受欺负' };
  s.hp = Math.max(1, Math.round(num(s.hp, 100) - 10));
  who.trouble = '';
  if(r){ r.favor = clamp(r.favor + 15, 0, 100); syncStage(r); }
  if(f){ f.loyalty = clamp(f.loyalty + 15, 0, 100); if(f.status === '被收买') f.status = '在侧'; }
  if(d){ d.loyalty = clamp(d.loyalty + 15, 0, 100); }
  c.favor = clamp(c.favor + 3, 0, 100);
  logCrew(s, c, '「你动我的人？」你出手替「' + who.name + '」打脸，当众镇场。', '打脸');
  syncBond(s, r ? 'red' : f ? 'follower' : 'disciple', who, '「你动我的人？」你出手替「' + who.name + '」打脸，当众镇场。', '救场');
  if(r) notifyV10(s, r, 'rescue');
  try { if(window.V9Hype && V9Hype.onHype) V9Hype.onHype(s, '打脸', '中', '护短打脸'); } catch(_){}
  return { ok:true, text:'「你动我的人？」你出手替「' + who.name + '」打脸，当众镇场！', gains:[who.name + ' 好感/忠诚 +15'], costs:['气血 -10'] };
}

function winBack(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const f = findFollower(c, id);
  if(!f) return { ok:false, msg:'眼前没有这位追随者' };
  if(f.status !== '被收买') return { ok:false, msg:'他没有背叛' };
  if(num(s.stones, 0) < 100) return { ok:false, msg:'赎回需 100 灵石' };
  s.stones = Math.round(num(s.stones, 0) - 100);
  f.status = '在侧';
  f.loyalty = 55;
  logCrew(s, c, '你花 100 灵石把「' + f.name + '」从收买者手里赎了回来。', '挽回');
  syncBond(s, 'follower', f, '你花 100 灵石把「' + f.name + '」从收买者手里赎了回来。', '挽回');
  return { ok:true, text:'你把「' + f.name + '」赎了回来，他跪地认错。', gains:['追随者回归'], costs:['灵石 -100'] };
}

function soothe(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const c = ensure(s);
  const r = findRed(c, id);
  if(!r || !r.alive) return { ok:false, msg:'眼前没有这位红颜' };
  if(num(s.stones, 0) < 10) return { ok:false, msg:'哄人也要本钱（需 10 灵石）' };
  s.stones = Math.round(num(s.stones, 0) - 10);
  c.jealousy = clamp(c.jealousy - 20, 0, 100);
  r.favor = clamp(r.favor + 2, 0, 100);
  logCrew(s, c, '你哄好了「' + r.name + '」，后院火气消了些。', '安抚');
  syncBond(s, 'red', r, '你哄好了「' + r.name + '」，后院火气消了些。', '安抚');
  notifyV10(s, r, 'soothe');
  return { ok:true, text:'你哄好了「' + r.name + '」，吃醋值 -20。', gains:['吃醋 -20'], costs:['灵石 -10'] };
}

function tick(s, now){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  const c = ensure(s);
  const m = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(c.lastTick >= m) return 0;
  if(!unlocked(s, c)){
    c.lastTick = m;
    return 0;
  }
  c.lastTick = m;
  const seed = seedOf(s);
  let changed = 0;
  syncSectDisciples(s, c);
  c.reds.forEach(r => {
    if(!r.alive) return;
    if(r.favor < 100 && r.stage !== '道侣' && unit(seed, 'red:' + r.id + ':' + m) < 0.5){
      r.favor = clamp(r.favor + 1, 0, 100);
      syncStage(r);
      changed++;
    }
  });
  let dividend = 0;
  c.followers.forEach(f => {
    if(!f.alive || f.status === '被收买') return;
    f.power = Math.round((num(f.power, 1) + 0.2) * 10) / 10;
    if(m % 12 === 0 && f.level < 20){ f.level += 1; changed++; }
    if(f.specialty === '经商' && f.status === '在侧') dividend += Math.max(1, Math.round(1 + f.level * 0.6 + num(f.loyalty, 0) * 0.02));
  });
  c.disciples.forEach(d => {
    if(!d.alive) return;
    d.power = Math.round((num(d.power, 1) + (d.talent === '天骄' ? 0.4 : 0.2)) * 10) / 10;
    if(d.stage === '入门' && d.power >= 3) d.stage = '成长';
    if(d.stage === '成长' && d.power >= 8) d.stage = '出师';
  });
  if(dividend > 0){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) + dividend));
    logCrew(s, c, '经商班底送来商路分红：灵石 +' + dividend, '分红');
    changed++;
  }
  if(c.followers.length < CAP.followers && unit(seed, 'join:' + m) < 0.12){
    const name = pick(seed, 'joinname:' + m, FOL_NAMES);
    c.followers.push({ id:'fol_j' + m, name, origin:pick(seed, 'joinorg:' + m, FOL_ORIGIN), specialty:pick(seed, 'joinspec:' + m, FOL_SPEC), loyalty:45, power:2, level:1, alive:true, status:'在侧', trouble:'' });
    logCrew(s, c, '「' + name + '」慕名来投，纳头便拜。', '来投');
    changed++;
  }
  if(c.followers.length && unit(seed, 'trouble:' + m) < 0.1){
    const f = c.followers[hash(seed + '|tr|' + m) % c.followers.length];
    if(f && !f.trouble && f.status === '在侧'){ f.trouble = '惹事'; logCrew(s, c, '「' + f.name + '」在外惹了事，等人撑腰。', '惹事'); changed++; }
  }
  if(c.disciples.length && unit(seed, 'trouble2:' + m) < 0.08){
    const d = c.disciples[hash(seed + '|tr2|' + m) % c.disciples.length];
    if(d && !d.trouble){ d.trouble = '被欺'; logCrew(s, c, '「' + d.name + '」被人欺负了，等你护短。', '被欺'); changed++; }
  }
  if(c.reds.length && unit(seed, 'trouble3:' + m) < 0.07){
    const r = c.reds[hash(seed + '|tr3|' + m) % c.reds.length];
    if(r && r.alive && !r.trouble){ r.trouble = '被欺'; logCrew(s, c, '「' + r.name + '」被纨绔纠缠，等你出手。', '被欺'); changed++; }
  }
  const deep = c.reds.filter(r => r.alive && (r.stage === '倾心' || r.stage === '道侣')).length;
  if(deep >= 2){
    c.jealousy = clamp(c.jealousy + 8, 0, 100);
    if(c.jealousy >= 60 && unit(seed, 'jealous:' + m) < 0.3){
      logCrew(s, c, '红颜之间起了醋意，后院火气上来了。', '吃醋');
      changed++;
    }
  }
  c.followers.forEach(f => {
    if(f.alive && f.status === '在侧' && f.loyalty < 25 && unit(seed, 'betray:' + f.id + ':' + m) < 0.08){
      f.status = '被收买';
      logCrew(s, c, '「' + f.name + '」被人收买了，暗中递出你的消息。', '背叛');
      changed++;
    }
  });
  if(changed) syncCrewBonds(s, c);
  try { const v = v10Api(); if(v && typeof v.tick === 'function') v.tick(s, m); } catch(_){}
  return changed;
}

function support(s){
  const c = ensure(s);
  if(!c) return { power:0, guard:0, trade:0, alchemy:0, charm:0, list:[] };
  let power = 0, guard = 0, trade = 0, alchemy = 0, charm = 0;
  const list = [];
  const hasV10 = !!v10Api();
  c.reds.forEach(r => {
    if(!r.alive) return;
    if(hasV10 && r.sourceV10Id) return;
    if(r.stage === '道侣'){ power += 0.08; list.push(r.name + '（道侣）'); }
    else if(r.stage === '倾心'){ power += 0.04; list.push(r.name); }
    if(r.archetype === '丹师'){ alchemy += 0.02 + r.favor * 0.0003; list.push(r.name + '（丹道）'); }
    if(r.stage === '道侣' || r.stage === '倾心') charm += 0.01;
  });
  c.followers.forEach(f => {
    if(!f.alive || f.status !== '在侧') return;
    if(f.specialty === '战斗'){ power += 0.05 + f.level * 0.01; list.push(f.name); }
    else if(f.specialty === '打探'){ guard += 0.03; list.push(f.name + '（打探）'); }
    else if(f.specialty === '经商'){ trade += 0.03 + f.level * 0.006 + f.loyalty * 0.0002; list.push(f.name + '（商路）'); }
    else if(f.specialty === '炼丹'){ alchemy += 0.03 + f.level * 0.006 + f.loyalty * 0.0002; list.push(f.name + '（丹道）'); }
  });
  c.disciples.forEach(d => {
    if(!d.alive) return;
    power += 0.02;
    list.push(d.name + '（徒弟）');
  });
  c.sectDisciples.forEach(d => {
    if(!d.alive) return;
    power += 0.02;
    list.push(d.name + '（宗门弟子）');
  });
  try {
    const v = v10Api();
    if(v && typeof v.support === 'function'){
      const extra = v.support(s) || {};
      power += num(extra.power, 0); guard += num(extra.guard, 0); trade += num(extra.trade, 0);
      alchemy += num(extra.alchemy, 0); charm += num(extra.charm, 0);
      arr(extra.list).forEach(t => { if(t) list.push(String(t)); });
    }
  } catch(_){}
  return {
    power:Math.min(0.5, Math.round(power * 100) / 100),
    guard:Math.min(0.2, Math.round(guard * 100) / 100),
    trade:Math.min(0.2, Math.round(trade * 100) / 100),
    alchemy:Math.min(0.2, Math.round(alchemy * 100) / 100),
    charm:Math.min(0.2, Math.round(charm * 100) / 100),
    list
  };
}
function onAuctionGift(s, lot){
  s = stateNow(s);
  if(!s || !s.created || !lot || lot.trueQuality === 'fake') return null;
  const c = ensure(s);
  const red = c.reds.filter(r => r && r.alive).slice().sort((a, b) => num(b.favor, 0) - num(a.favor, 0) || String(a.id).localeCompare(String(b.id)))[0];
  if(!red) return null;
  const gain = lot.kind === 'pill' || lot.kind === 'herb' ? 8 : 5;
  red.favor = clamp(red.favor + gain, 0, 100);
  syncStage(red);
  const text = '你把拍得的「' + lot.name + '」转赠给「' + red.name + '」，好感 +' + gain + '。';
  pushCap(red.memory, { at:nowMonth(s), text:text.slice(0, 80) }, 12);
  logCrew(s, c, text, '拍卖送礼');
  syncBond(s, 'red', red, text, '送礼');
  return { ok:true, gain:'红颜「' + red.name + '」好感 +' + gain, text:' ' + text };
}

function list(s){
  const c = ensure(s);
  if(!c) return { reds:[], followers:[], disciples:[] };
  return { reds:c.reds.slice(), followers:c.followers.slice(), disciples:c.disciples.slice() };
}

function panelHtml(s){
  const c = ensure(s);
  if(!c) return '';
  const bar = v => '<span class="v9bar"><i style="width:' + clamp(Math.round(v), 0, 100) + '%"></i></span>';
  const reds = c.reds.length ? c.reds.map(r => '<div class="v8-card v9-card"><div class="v8-card-head"><b>' + esc(r.name) + '</b><span>' + esc(r.archetype) + ' · ' + esc(r.stage) + '</span></div>' +
    '<div class="v8-meta">好感 ' + r.favor + ' / 100 ' + bar(r.favor) + (r.trouble ? ' · <em>' + esc(r.trouble) + '，等你出手</em>' : '') + '</div>' +
    '<div class="v9-actions">' +
    '<button type="button" class="v8-btn" data-v9crew="talk" data-id="' + esc(r.id) + '">对谈</button>' +
    '<button type="button" class="v8-btn" data-v9crew="gift" data-id="' + esc(r.id) + '">送礼（30）</button>' +
    (r.stage === '道侣' ? '' : '<button type="button" class="v8-btn" data-v9crew="confess" data-id="' + esc(r.id) + '">结为道侣（200）</button>') +
    (r.trouble ? '<button type="button" class="v8-btn" data-v9crew="rescue" data-id="' + esc(r.id) + '">护短打脸</button>' : '') +
    (c.jealousy >= 20 ? '<button type="button" class="v8-btn" data-v9crew="soothe" data-id="' + esc(r.id) + '">哄一哄（10）</button>' : '') +
    '</div></div>').join('') : '<div class="v8-note">还没有红颜知己。</div>';
  const fols = c.followers.length ? c.followers.map(f => '<div class="v8-card v9-card"><div class="v8-card-head"><b>' + esc(f.name) + '</b><span>' + esc(f.origin) + ' · ' + esc(f.specialty) + ' · Lv.' + f.level + '</span></div>' +
    '<div class="v8-meta">忠诚 ' + f.loyalty + ' · 战力 ' + f.power + (f.status === '被收买' ? ' · <em>已被收买</em>' : '') + (f.trouble ? ' · <em>' + esc(f.trouble) + '</em>' : '') + '</div>' +
    '<div class="v9-actions">' +
    (f.trouble ? '<button type="button" class="v8-btn" data-v9crew="rescue" data-id="' + esc(f.id) + '">出头打脸</button>' : '') +
    (f.status === '被收买' ? '<button type="button" class="v8-btn" data-v9crew="winback" data-id="' + esc(f.id) + '">赎回来（100）</button>' : '') +
    '</div></div>').join('') : '<div class="v8-note">还没有追随者。</div>';
  const diss = c.disciples.length ? c.disciples.map(d => '<div class="v8-card v9-card"><div class="v8-card-head"><b>' + esc(d.name) + '</b><span>' + esc(d.talent) + ' · ' + esc(d.stage) + '</span></div>' +
    '<div class="v8-meta">忠诚 ' + d.loyalty + ' · 修为 ' + d.power + (d.trouble ? ' · <em>' + esc(d.trouble) + '</em>' : '') + '</div>' +
    '<div class="v9-actions">' + (d.trouble ? '<button type="button" class="v8-btn" data-v9crew="rescue" data-id="' + esc(d.id) + '">护短打脸</button>' : '') + '</div></div>').join('') : '<div class="v8-note">还没有徒弟。</div>';
  const cands = candidates(s).map(x => '<div class="v8-card v9-card"><div class="v8-card-head"><b>' + esc(x.name) + '</b><span>' + (x.kind === 'red' ? esc(x.archetype) + ' · 红颜' : x.kind === 'follower' ? esc(x.origin) + ' · ' + esc(x.specialty) : esc(x.talent) + ' · 徒弟') + '</span></div>' +
    '<div class="v8-meta">' + esc(x.desc) + '</div>' +
    '<div class="v9-actions"><button type="button" class="v8-btn" data-v9crew="recruit" data-id="' + esc(x.id) + '">招揽（' + x.cost + ' 灵石）</button></div></div>').join('');
  let v10Card = '';
  try {
    const v = v10Api();
    if(v && typeof v.visible === 'function' && v.visible(s)){
      const sum = typeof v.summary === 'function' ? (v.summary(s) || {}) : {};
      v10Card = '<h3 class="v9-h">人物生态 · 情缘资料片</h3><div class="v8-card v9-card"><div class="v8-card-head"><b>人间群像</b><span>' + esc(sum.line || 'V10.0') + '</span></div>' +
        '<div class="v8-meta">' + esc(sum.detail || '独立人生、深度道侣、血脉家族、师徒兄弟、宿敌与跨世情缘。') + '</div>' +
        '<div class="v9-actions"><button type="button" class="v8-btn primary" data-v10open="1">进入人物生态</button></div></div>';
    }
  } catch(_){}
  return '<section class="v9-panel" data-v9panel="crew">' +
    '<div class="v9-summary"><span>班底人气 ' + c.favor + '</span><span>后院吃醋 ' + c.jealousy + '</span><span>红颜 ' + c.reds.length + ' · 追随者 ' + c.followers.length + ' · 徒弟 ' + c.disciples.length + '</span></div>' +
    v10Card +
    '<h3 class="v9-h">红颜知己</h3>' + reds +
    '<h3 class="v9-h">追随者</h3>' + fols +
    '<h3 class="v9-h">徒弟</h3>' + diss +
    '<h3 class="v9-h">眼前可招揽的人</h3>' + cands +
    '</section>';
}
function openPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  if(window.openModal) window.openModal('<div class="modal-head"><h2>红颜知己 · 追随者班底</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v9panel="crew">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起班底</button></div>', false);
  return true;
}

window.V9Crew = {
  version:'9.0.0', ensure, tick, visible, candidates, recruit, talk, gift, confess, rescue, winBack, soothe, support, list,
  onSectDisciple, onAuctionGift, onV10Disciple, onV10Bond, panelHtml, openPanel
};
})();
