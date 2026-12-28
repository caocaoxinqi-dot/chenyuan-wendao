(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});

function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function h01(s, key){
  const str = String((s && s.worldSeed) || 'seed') + '|v58aspect|' + String(key || '');
  let h = 2166136261;
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 2246822507);
  h ^= h >>> 13; h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const STAGES = [
  {id:0, name:'未显', short:'未显', desc:'法相仍在命盘深处沉睡。'},
  {id:1, name:'初显', short:'初显', desc:'异象第一次在识海睁眼，已有终极技的雏形。'},
  {id:2, name:'法相', short:'法相', desc:'本命形态凝成实体，威势足以压过同代天骄。'},
  {id:3, name:'镇世', short:'镇世', desc:'法相镇住一域气机，成为此世最醒目的神话坐标。'}
];
const MAX_CASTS = [0, 5, 7, 9];
const LIFE_COST = [0, 4, 3, 2];
const HEART_COST = [0, 4, 3, 2];
const MARKS_NEXT = [0, 3, 8, 0];

const ASPECTS = [
  {
    id:'xianwang', name:'仙王临九天', glyph:'王', color:'#7a4b1d', glow:'#f0c36a',
    quote:'帝诏化作金色天幕垂下，九重天阙在身后展开，一尊仙王虚影垂目看向人间。',
    refs:['太初帝界','太初帝诏','无面帝君'],
    passiveName:'九天真名',
    passiveText:'气血跌破三成时，仙王名讳替你挡下一劫，回复气血并留下一层护体金光。',
    activeName:'仙王敕令',
    activeText:'敕令压落，震碎首领护盾并令其短暂失声；代价是寿元上限与心魔同时被牵动。',
    effect:'stun'
  },
  {
    id:'sunmoon', name:'日月重瞳', glyph:'瞳', color:'#5b4a7c', glow:'#cfc1ff',
    quote:'左眼化日，右眼化月，两轮天光在背后交叠，照出敌手气机里最细的一道裂纹。',
    refs:['星墟残界','星墟道标','星骸巨神'],
    passiveName:'重瞳照隙',
    passiveText:'敌人第一次把你打到三成气血以下时，重瞳会替你抓住退路，回复气血并反照弱点。',
    activeName:'日月同天',
    activeText:'双瞳同时睁开，连续照破两重气机，令敌手两回合更容易被击穿。',
    effect:'break'
  },
  {
    id:'wansword', name:'万剑朝宗', glyph:'剑', color:'#2f5d7c', glow:'#9ed6ee',
    quote:'青冥剑界的万剑碑林在识海重现，千万柄剑倒悬成瀑，剑尖齐齐指向同一个名字。',
    refs:['青冥剑界','青冥剑印','万剑碑林'],
    passiveName:'剑碑回声',
    passiveText:'气血将尽时，碑林里会有一柄旧剑替你出鞘，回复气血并把剑意推高一层。',
    activeName:'万剑归宗',
    activeText:'万剑齐落，造成多段重击并堆高剑意，适合在破防窗口前一击定势。',
    effect:'swords'
  },
  {
    id:'kunpeng', name:'鲲鹏吞天', glyph:'鲲', color:'#3c6a54', glow:'#a8e0c1',
    quote:'妖月照见通天神木，海与天在背后翻了个面，鲲鹏张开巨口，把一整片灵潮吞入腹中。',
    refs:['万妖古界','万妖血契','白鹿君'],
    passiveName:'吞海回息',
    passiveText:'气血跌破三成时，鲲鹏替你吞回一口灵潮，回复气血、灵力并凝出一层护体水幕。',
    activeName:'鲲鹏吞天',
    activeText:'吞掉敌方护盾的一角，回复自身气血与灵力，并把吞来的灵潮压成重击。',
    effect:'devour'
  },
  {
    id:'qinglian', name:'青莲剑界', glyph:'莲', color:'#7b5b28', glow:'#f4dc98',
    quote:'无垢佛界的莲池在云海之上铺开，一朵青莲托住剑光，莲心却藏着能斩开须弥的锋芒。',
    refs:['无垢佛界','无垢莲印','无相古佛'],
    passiveName:'莲心不染',
    passiveText:'气血将尽时，青莲合拢护住灵台，回复气血并清去一部分心魔。',
    activeName:'青莲开界',
    activeText:'青莲绽放成剑界，重创敌手并留下高额护体莲光，下一回合仍能稳住阵脚。',
    effect:'lotus'
  },
  {
    id:'huangquan', name:'黄泉渡世', glyph:'渡', color:'#5a3b4a', glow:'#dca9bd',
    quote:'血河倒悬成幕，万盏幽灯沿河岸亮到地底城门，一只纸船载着旧约驶到敌人脚下。',
    refs:['幽冥黄泉界','黄泉渡印','黄泉渡主'],
    passiveName:'渡口还魂',
    passiveText:'气血将尽时，渡口替你记下一笔未清的旧账，回复气血并令敌手短暂迟疑。',
    activeName:'黄泉渡世',
    activeText:'纸船压过战台，令敌手一回合无法出手，并把它欠下的旧账化作重击。',
    effect:'ferry'
  },
  {
    id:'xinghe', name:'星河帝座', glyph:'星', color:'#3d3f73', glow:'#b9c5ff',
    quote:'星墟残界的悬空长河倒卷上天，帝座从星河尽头升起，万千星骸俯首成阶。',
    refs:['星墟残界','太初帝诏','星骸巨神'],
    passiveName:'帝座回星',
    passiveText:'气血将尽时，帝座替你回照一颗命星，回复气血与灵力并凝成护体星幕。',
    activeName:'星河帝座',
    activeText:'星河垂落成帝座，重创敌手、回复灵力并叠起两层蓄势，下一击可以接上爆发。',
    effect:'star'
  }
];
const BY_ID = {};
ASPECTS.forEach(def => { BY_ID[def.id] = def; });

function sagaActs(s){
  try { return s && s.v55Story && s.v55Story.sagaLog && Array.isArray(s.v55Story.sagaLog.acts) ? s.v55Story.sagaLog.acts.length : 0; } catch(_){ return 0; }
}
function factorKey(s){
  let innate = '';
  try { if(window.V57Fate && V57Fate.ensure) innate = V57Fate.ensure(s).innate.id || ''; } catch(_){}
  let causal = '';
  try { causal = Object.keys((s.v55Story && s.v55Story.causal) || {}).sort().join(','); } catch(_){}
  let weapon = '';
  try { if(window.V34Systems && V34Systems.ensureV34) weapon = V34Systems.ensureV34(s).weaponId || ''; } catch(_){}
  let endings = '';
  try {
    const rows = (s.v55Story && s.v55Story.sagaLog && s.v55Story.sagaLog.endings) || [];
    endings = rows.map(x => String(x.id || '') + ':' + String(x.ending || '')).sort().join(',');
  } catch(_){}
  return [String(s.worldSeed || 'seed'), innate, causal, weapon, endings].join('|');
}
function chooseAspect(s){
  const idx = Math.floor(h01(s, 'pick:' + factorKey(s)) * ASPECTS.length) % ASPECTS.length;
  return ASPECTS[idx] || ASPECTS[0];
}
function stageForMarks(marks){
  const n = Math.max(0, num(marks, 0));
  if(n >= 8) return 3;
  if(n >= 3) return 2;
  return 1;
}
function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  const legacy = !s.v58Aspect || typeof s.v58Aspect !== 'object';
  let a = s.v58Aspect;
  if(legacy) a = s.v58Aspect = { id:'', stage:0, marks:0, awakenedAt:0, used:0 };
  a.marks = Math.max(0, Math.round(num(a.marks, 0)));
  a.used = Math.max(0, Math.round(num(a.used, 0)));
  a.awakenedAt = Math.max(0, Math.round(num(a.awakenedAt, 0)));
  a.stage = clamp(Math.round(num(a.stage, 0)), 0, 3);
  if(!BY_ID[a.id]) a.id = chooseAspect(s).id;
  if(!a.awakenedAt){
    a.id = chooseAspect(s).id;
    const shouldWake = !!s.created && (num(s.ageMonths, 0) >= 192 || sagaActs(s) >= 1);
    if(shouldWake){
      a.awakenedAt = Math.max(1, Math.round(num(s.worldMonths, 1)));
      a.stage = Math.max(1, stageForMarks(a.marks));
    }
  }
  if(a.awakenedAt){
    a.stage = Math.max(1, a.stage, stageForMarks(a.marks));
    a.stage = clamp(a.stage, 1, 3);
  }
  return a;
}
function defOf(a){
  const id = a && a.id;
  return BY_ID[id] || ASPECTS[0];
}
function info(s){
  const a = ensure(s);
  if(!a) return null;
  const def = defOf(a);
  const stage = a.awakenedAt ? Math.max(1, a.stage) : 0;
  return {
    a, state:a, def, stage,
    stageName:STAGES[stage].name,
    remaining:Math.max(0, MAX_CASTS[stage] - a.used),
    maxCasts:MAX_CASTS[stage],
    lifeCost:LIFE_COST[stage],
    heartCost:HEART_COST[stage],
    nextMarks:MARKS_NEXT[stage],
    progress:stage === 3 ? 1 : Math.min(1, a.marks / Math.max(1, MARKS_NEXT[stage]))
  };
}
function awaken(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  const a = ensure(s);
  if(!a) return null;
  if(!a.awakenedAt){
    a.id = chooseAspect(s).id;
    a.awakenedAt = Math.max(1, Math.round(num(s.worldMonths, 1)));
  }
  a.stage = Math.max(a.stage, stageForMarks(a.marks));
  return a;
}
function addMarks(s, n, source){
  s = s || (typeof state !== 'undefined' ? state : null);
  const a = ensure(s);
  if(!a) return null;
  const add = Math.max(0, Math.round(num(n, 0)));
  if(add > 0 && !a.awakenedAt) awaken(s);
  a.marks += add;
  if(a.awakenedAt) a.stage = Math.max(a.stage, stageForMarks(a.marks));
  return info(s);
}

function statsFor(s){
  try { if(typeof stats === 'function' && s === (typeof state !== 'undefined' ? state : s)) return stats(); } catch(_){}
  return {atk:Math.max(1, num(s && s.atk, 24)), maxHp:Math.max(1, num(s && s.maxHp, 160)), maxMp:Math.max(1, num(s && s.maxMp, 80))};
}
function castCost(s, a){
  const stage = a && a.awakenedAt ? a.stage : 1;
  return {life:LIFE_COST[stage], heart:HEART_COST[stage], max:MAX_CASTS[stage]};
}
function applyBattleEffect(s, f, def, stage, damage, dealDamage){
  if(def.effect === 'stun'){
    f.stunTurns = Math.max(f.stunTurns || 0, 1);
    f.bossShield = 0;
    f.phaseWindow = null;
  } else if(def.effect === 'break'){
    f.breakTurns = Math.max(f.breakTurns || 0, 2);
    f.playerCharge = Math.min(3, Math.max(f.playerCharge || 0, 1));
  } else if(def.effect === 'swords'){
    f.momentum = Math.min(20, (f.momentum || 0) + 3);
    f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
  } else if(def.effect === 'devour'){
    const st = statsFor(s);
    s.hp = Math.min(num(st.maxHp, 1), Math.max(1, num(s.hp, 1)) + Math.round(num(st.maxHp, 1) * 0.16));
    s.mp = Math.min(num(st.maxMp, 1), num(s.mp, 0) + Math.round(num(st.maxMp, 1) * 0.2));
    f.shield = Math.max(f.shield || 0, 0.45);
  } else if(def.effect === 'lotus'){
    f.shield = Math.max(f.shield || 0, 0.85);
    s.heartDemon = Math.max(0, num(s.heartDemon, 0) - 1);
  } else if(def.effect === 'ferry'){
    f.stunTurns = Math.max(f.stunTurns || 0, 1);
    f.breakTurns = Math.max(f.breakTurns || 0, 1);
  } else if(def.effect === 'star'){
    const st = statsFor(s);
    s.mp = Math.min(num(st.maxMp, 1), num(s.mp, 0) + Math.round(num(st.maxMp, 1) * 0.35));
    f.playerCharge = Math.min(3, (f.playerCharge || 0) + 2);
    f.shield = Math.max(f.shield || 0, 0.5);
  }
  if(typeof dealDamage === 'function') dealDamage(f, damage, 'aspect');
  else {
    f.hp = Math.max(0, num(f.hp, num(f.maxHp, 1)) - damage);
    f.dmgTotal = (f.dmgTotal || 0) + damage;
    f.dmgBy = f.dmgBy || {};
    f.dmgBy.aspect = (f.dmgBy.aspect || 0) + damage;
  }
}
function prepareBattle(s, f){
  if(!f) return null;
  const a = ensure(s);
  if(!a) return null;
  f.v58AspectUsed = !!f.v58AspectUsed;
  f.v58AspectPassiveUsed = !!f.v58AspectPassiveUsed;
  return info(s);
}
function useBattle(s, f, dealDamage){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !f) return {ok:false, msg:'战斗尚未开始'};
  const a = ensure(s);
  if(!a || !a.awakenedAt) return {ok:false, msg:'法相尚未觉醒，十六岁后完成篇章第一幕再来。'};
  if(f.v58AspectUsed) return {ok:false, msg:'此战法相已经显化过一次。'};
  const now = info(s);
  if(now.remaining <= 0) return {ok:false, msg:'这一世的法相次数已经用尽。'};
  const cost = castCost(s, a);
  const st = statsFor(s);
  const stage = Math.max(1, a.stage || 1);
  const atk = Math.max(1, num(st.atk, 24));
  const maxHp = Math.max(1, num(st.maxHp, 160));
  const enemyMax = Math.max(1, num(f.maxHp, 180));
  const damage = Math.max(20, Math.round(atk * (2.6 + stage * 0.8) + maxHp * stage * 0.035 + enemyMax * (0.12 + stage * 0.025)));
  a.used += 1;
  s.curseLifeMonths = num(s.curseLifeMonths, 0) + cost.life;
  s.heartDemon = Math.min(100, num(s.heartDemon, 0) + cost.heart);
  f.v58AspectUsed = true;
  f.v58AspectCast = true;
  applyBattleEffect(s, f, now.def, stage, damage, dealDamage);
  return {
    ok:true, damage, aspect:now.def, stage,
    text:'【法相 · ' + now.def.name + '】' + now.def.quote + ' ' + now.def.activeText + ' 本次显化耗去寿元上限 ' + cost.life + ' 月、心魔 +' + cost.heart + '。'
  };
}
function afterEnemyHit(s, f){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(window.__v53SimSilent || !s || !f || f.v58AspectPassiveUsed || f.over) return null;
  const a = ensure(s);
  if(!a || !a.awakenedAt) return null;
  const st = statsFor(s);
  const maxHp = Math.max(1, num(st.maxHp, 160));
  if(num(s.hp, 0) > maxHp * 0.35) return null;
  const stage = Math.max(1, a.stage || 1);
  const def = defOf(a);
  const heal = Math.max(1, Math.round(maxHp * (0.12 + stage * 0.035)));
  s.hp = Math.min(maxHp, Math.max(1, num(s.hp, 1) + heal));
  if(def.effect === 'lotus') s.heartDemon = Math.max(0, num(s.heartDemon, 0) - (1 + stage));
  if(def.effect === 'devour' || def.effect === 'star') s.mp = Math.min(num(st.maxMp, 1), num(s.mp, 0) + Math.round(num(st.maxMp, 1) * 0.16));
  if(def.effect === 'ferry') f.stunTurns = Math.max(f.stunTurns || 0, 1);
  f.shield = Math.max(f.shield || 0, 0.5);
  f.v58AspectPassiveUsed = true;
  return { text:'【法相被动 · ' + def.passiveName + '】' + def.passiveText + ' 气血回复 ' + heal + '。' };
}

function aspectSvg(def, a, mini){
  const w = mini ? 96 : 320, h = mini ? 96 : 252;
  const cx = w / 2, cy = mini ? h / 2 : h / 2 - 4;
  const r = mini ? 31 : 82;
  const id = 'v58a-' + def.id + '-' + (mini ? 'm' : 'f');
  const rings = [0, 1, 2].map(i => '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - i * (mini ? 7 : 18)) + '" fill="none" stroke="' + def.glow + '" stroke-width="' + (mini ? 1 : 1.4) + '" opacity="' + (0.62 - i * 0.14) + '"' + (i === 1 ? ' stroke-dasharray="3 5"' : '') + '/>').join('');
  const rays = mini ? '' : Array.from({length:12}, (_, i) => {
    const ang = i * Math.PI / 6;
    const x1 = cx + Math.cos(ang) * (r + 9), y1 = cy + Math.sin(ang) * (r + 9);
    const x2 = cx + Math.cos(ang) * (r + 24), y2 = cy + Math.sin(ang) * (r + 24);
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + def.glow + '" stroke-width="1" opacity=".55"/>';
  }).join('');
  const orbit = mini ? '' : '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (r + 20) + '" ry="' + (r * 0.48) + '" fill="none" stroke="' + def.color + '" stroke-width="1" opacity=".35" transform="rotate(-18 ' + cx + ' ' + cy + ')"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (r + 12) + '" ry="' + (r * 0.3) + '" fill="none" stroke="' + def.glow + '" stroke-width="1" opacity=".5" transform="rotate(24 ' + cx + ' ' + cy + ')"/>';
  const title = mini ? '' : '<text x="' + cx + '" y="' + (h - 12) + '" text-anchor="middle" font-size="11" fill="#7c6b54">' + esc(def.name) + ' · ' + esc(a && a.stage ? STAGES[a.stage].name : '未显') + '</text>';
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(def.name) + '法相图" style="display:block;width:100%;max-width:' + (mini ? 96 : 320) + 'px;height:auto;margin:0 auto">' +
    '<defs><radialGradient id="' + id + '" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="' + def.glow + '" stop-opacity=".82"/><stop offset="55%" stop-color="' + def.glow + '" stop-opacity=".2"/><stop offset="100%" stop-color="' + def.color + '" stop-opacity="0"/></radialGradient></defs>' +
    '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="' + (mini ? 14 : 18) + '" fill="' + def.color + '" opacity=".07"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + (mini ? 8 : 32)) + '" fill="url(#' + id + ')"/>' + rays + orbit + rings +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + (mini ? 19 : 42) + '" fill="' + def.color + '" opacity=".86"/>' +
    '<text x="' + cx + '" y="' + (cy + (mini ? 7 : 15)) + '" text-anchor="middle" font-family="Songti SC,STSong,SimSun,serif" font-size="' + (mini ? 20 : 42) + '" font-weight="700" fill="#fff8e8">' + esc(def.glyph) + '</text>' +
    title + '</svg>';
}

function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'aspect')) return '';
  const now = info(s);
  if(!now) return '';
  const {a, def, stage} = now;
  const stageMeta = STAGES[stage] || STAGES[0];
  const progress = Math.round(now.progress * 100);
  const remaining = now.remaining;
  const progressText = stage === 3 ? '已至镇世' : ('距下一阶 ' + Math.max(0, now.nextMarks - a.marks) + ' 道痕');
  return '<div style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>神话法相 · 本命异象</b><span style="font-size:11px;color:#8a6a2b">' + esc(stageMeta.name) + ' · 道痕 ' + a.marks + '</span></div>' +
      '<div style="max-width:320px;margin:2px auto 5px">' + aspectSvg(def, a, false) + '</div>' +
      '<div style="font-size:12px;line-height:1.7;color:#5e5344">' + esc(def.quote) + '</div>' +
      '<div style="height:5px;border-radius:5px;background:#eee5d5;overflow:hidden;margin:7px 0 3px"><i style="display:block;height:100%;width:' + progress + '%;background:linear-gradient(90deg,' + def.color + ',' + def.glow + ')"></i></div>' +
      '<div style="display:flex;justify-content:space-between;gap:8px;font-size:10.5px;color:#8a7f6e"><span>' + esc(progressText) + '</span><span>本世余 ' + remaining + ' 次</span></div>' +
    '</div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>法相与领域各司其职</b><span style="font-size:11px;color:#8a6a2b">本命形态</span></div>' +
      '<div style="font-size:11.5px;line-height:1.65;color:#5e5344">法相是神话级本命形态，领域仍是战斗场，极道神兵仍是兵刃。三者可以同时存在，不互相替代。</div>' +
      '<div style="font-size:11px;line-height:1.6;color:#7b7062;margin-top:4px">世界圣经坐标：' + esc(def.refs.join(' · ')) + '</div>' +
    '</div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>被动 · ' + esc(def.passiveName) + '</b><span style="font-size:11px;color:#8a6a2b">濒危自动触发</span></div>' +
      '<div style="font-size:11.5px;line-height:1.65;color:#5e5344">' + esc(def.passiveText) + '</div></div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>终极技 · ' + esc(def.activeName) + '</b><span style="font-size:11px;color:#8a6a2b">每战一次</span></div>' +
      '<div style="font-size:11.5px;line-height:1.65;color:#5e5344">' + esc(def.activeText) + '</div>' +
      '<div style="font-size:10.5px;line-height:1.6;color:#9a3a2c;margin-top:4px">显化代价：寿元上限 -' + now.lifeCost + ' 月 · 心魔 +' + now.heartCost + ' · 每世至多 ' + now.maxCasts + ' 次。</div></div>' +
  '</div>';
}
function fateCardHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'aspect')) return '';
  const now = info(s);
  if(!now) return '';
  const {a, def, stage} = now;
  const name = stage ? def.name : '法相未显';
  const sub = stage ? (now.stageName + ' · 余 ' + now.remaining + ' 次') : '十六岁后 · 完成篇章第一幕';
  return '<div class="v5plus-card" id="v58AspectCard" data-v58a="card" style="margin-top:8px;padding:9px 10px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
      '<div style="display:flex;align-items:center;gap:8px;min-width:0">' + aspectSvg(def, a, true) +
        '<div style="min-width:0"><b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13px;color:#3b3328">' + esc(name) + '</b><div style="font-size:10.5px;color:#8a6a2b">' + esc(sub) + '</div></div></div>' +
      '<button type="button" data-v58a="open" style="border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:8px;font-size:11px;font-weight:600;padding:4px 8px;min-height:28px;white-space:nowrap">法相 ›</button>' +
    '</div><div style="font-size:11px;line-height:1.5;color:#7b7062;margin-top:3px">' + esc(stage ? def.quote : '命盘深处尚有一道异象没有睁眼，十六岁并走过篇章第一幕后会显化。') + '</div></div>';
}
function mingtuCard(s){ return fateCardHtml(s); }
function openModalHtml(html){ if(window.openModal) window.openModal(html, false); }
function openPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s) return;
  if(!window.V6Discovery || !V6Discovery.isFound(s, 'aspect')) return false;
  ensure(s);
  openModalHtml('<div class="modal-head"><h2>神话法相 · 本命异象</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body">' + panelHtml(s) + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起法相</button></div>');
  return true;
}
function fightButtonHtml(s, f){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'aspect')) return '';
  const now = info(s || (typeof state !== 'undefined' ? state : null));
  if(!now) return '';
  const {a, def, stage} = now;
  if(!stage) return '<button class="v5plus-move" data-v4act="huntMove" data-move="aspect" disabled><b>法相未显</b><small>十六岁后完成篇章第一幕</small></button>';
  const disabled = !!(f && f.v58AspectUsed) || now.remaining <= 0;
  const sub = disabled ? (now.remaining <= 0 ? '本世次数已尽' : '此战已显化') : ('终极技 · 余 ' + now.remaining + ' 次 · 寿元 -' + now.lifeCost + ' 月 / 心魔 +' + now.heartCost);
  return '<button class="v5plus-move' + (disabled ? '' : ' gold') + '" data-v4act="huntMove" data-move="aspect" ' + (disabled ? 'disabled' : '') + '><b>法相 · ' + esc(def.name) + '</b><small>' + esc(sub) + '</small></button>';
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v58a]') : null;
  if(!el || el.disabled) return;
  const act = el.dataset.v58a;
  if(act === 'card') return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(act === 'open') openPanel();
}
function boot(){
  document.addEventListener('click', handleClick, true);
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try { V55Clock.registerStage('age', function(ctx){ const s = ctx && ctx.s; if(s && s.created) ensure(s); }, 'v58-aspect-awaken'); } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V58Aspect = {
  version:'7.0.0', ASPECTS, STAGES, ensure, awaken, addMarks, info,
  prepareBattle, useBattle, castBattle:useBattle, afterEnemyHit, fightButtonHtml,
  panelHtml, fateCardHtml, talentCardHtml:fateCardHtml, mingtuCard, openPanel,
  def(id){ return BY_ID[id] || null; }
};
})();
