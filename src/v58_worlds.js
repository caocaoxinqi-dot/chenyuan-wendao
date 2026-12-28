(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = window.V34Destiny || V3.destiny;

function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function h01(s, key){
  const str = String((s && s.worldSeed) || 'seed') + '|v58worlds|' + String(key || '');
  let h = 2166136261;
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 2246822507);
  h ^= h >>> 13; h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function pick(s, key, arr){ return arr[Math.floor(h01(s, key) * arr.length) % arr.length]; }

const WORLDS = [
  {
    id:'qingming', name:'青冥剑界', glyph:'剑', color:'#2f5d7c',
    law:'剑为骨，意斩界。此界万剑有灵，认意不认人。',
    factionId:'sword', mythId:'calamity', regionId:'qinghuang',
    spectacle:'万剑倒悬成瀑，剑光把天幕劈成两半',
    hook:'{myth}折断的帝剑埋在此界剑冢最深处，月圆时万剑齐鸣。',
    nodes:[
      {id:'pu', name:'倒悬剑瀑', desc:'千百柄古剑倒挂在断崖上，剑尖垂落一线寒光，风一过便叮当作响。'},
      {id:'lin', name:'万剑碑林', desc:'石碑上刻满历代剑修的名字，每一块碑前都插着一柄无主之剑。'},
      {id:'qian', name:'断锋天堑', desc:'深渊两岸是折断的剑山，铁锈色的云在谷底翻涌，像一场没停过的剑战。'}
    ],
    decisions:[
      {id:'wen', name:'拔剑问碑', desc:'把名字刻上剑碑，向此界剑意讨一句话。'},
      {id:'yu', name:'以意御剑', desc:'不碰剑碑，只以自身剑意引万剑回应。'}
    ],
    boss:{name:'剑主·叶无归', desc:'守冢三百年的剑灵，白衣负剑立在万剑之巅，一剑可断山。'},
    resource:'青冥剑髓', mark:{key:'v58-w-qingming', label:'青冥剑印', text:'你自青冥剑界带回一枚剑印，此后拔剑时总有一声极远的剑鸣相随。'}
  },
  {
    id:'yaogu', name:'万妖古界', glyph:'妖', color:'#5c6b2f',
    law:'弱肉强食，血脉为尊。古林里每一片叶子都记着谁曾在这里输过。',
    factionId:'demonRace', mythId:'deity', regionId:'nanjiang',
    spectacle:'通天神木拔地千丈，树冠上悬着一轮永不落下的妖月',
    hook:'{myth}种下的第一株灵药仍在此界古林深处开花，花开时百妖朝拜。',
    nodes:[
      {id:'ze', name:'百蛊雾泽', desc:'紫黑色的雾贴着水面游走，水下偶尔有眼睛睁开，又慢慢合上。'},
      {id:'mu', name:'通天神木', desc:'一株古树撑破云层，树干上刻满妖庭的旧契，树冠挂着妖月。'},
      {id:'ji', name:'妖庭旧祭台', desc:'九层石台围着一口古鼎，鼎中香火三千年未断，也三千年没人敢靠近。'}
    ],
    decisions:[
      {id:'xue', name:'与妖庭换血契', desc:'以一滴心头血换妖庭一句承诺，成则百妖让路，败则血脉反噬。'},
      {id:'guo', name:'抢古林道果', desc:'趁妖月当空摘走那枚将熟的道果，妖庭的怒火会跟着你走出古界。'}
    ],
    boss:{name:'白鹿君', desc:'镇守古林的妖王，白衣鹿角，踏出一步古林便安静一分。'},
    resource:'妖血神晶', mark:{key:'v58_world_yaogu', label:'万妖血契', text:'你在万妖古界立下血契，古林里的生灵从此认得你身上的气味。'}
  },
  {
    id:'xingxu', name:'星墟残界', glyph:'星', color:'#3d3f73',
    law:'引力错乱，星辰为薪。碎陆悬在虚空，走错一步便坠入无底星海。',
    factionId:'wanderer', mythId:'deity', regionId:'tianwai',
    spectacle:'破碎星辰连成一条悬空长河，星骸在头顶缓缓翻了个身',
    hook:'{myth}的一只残目落在星墟深处，星石握久了便会发暖。',
    nodes:[
      {id:'lu', name:'悬空星陆', desc:'一块块碎陆悬在黑水里，石缝间漏下细碎星辉，踩上去会轻轻下沉。'},
      {id:'hai', name:'陨星海', desc:'熄灭的星辰堆成一片银灰色海洋，浪头是翻涌的星尘。'},
      {id:'tai', name:'观星古台', desc:'残破的观星台上还立着半架星盘，指针始终指着同一个方向。'}
    ],
    decisions:[
      {id:'yin', name:'引星入体', desc:'把星辉引入经脉，成则道基生辉，败则经脉结霜。'},
      {id:'he', name:'夺星核', desc:'撬开陨星海中央那颗半熄的星核，把残存的本源攥进掌心。'}
    ],
    boss:{name:'星骸巨神', desc:'由千百块星骸拼成的巨人，每一步都踩碎一块悬空古陆。'},
    resource:'星髓神铁', mark:{key:'v58-w-xingxu', label:'星墟道标', text:'你在星墟残界点亮一枚道标，此后星海深处总有一点微光认得你。'}
  },
  {
    id:'huangquan', name:'幽冥黄泉界', glyph:'冥', color:'#5a3b4a',
    law:'生死有账，渡口认约。借来的命要还，欠下的债要清。',
    factionId:'demon', mythId:'calamity', regionId:'youming',
    spectacle:'血河倒悬成幕，万盏幽灯沿着河岸一路亮到地底城门',
    hook:'{myth}留下的旧约散在河面，每一张纸都写着未还的名字。',
    nodes:[
      {id:'du', name:'无灯渡口', desc:'一只纸船停在雾里，船头幽灯将熄，摆渡人斗笠压得很低。'},
      {id:'hua', name:'彼岸花海', desc:'血色的花一直开到河心，花瓣上凝着露水，像谁没擦干的眼泪。'},
      {id:'lie', name:'血河裂隙', desc:'天幕裂开一线，倒悬的血河从缝里倾泻而下，雷声都带着铁锈味。'}
    ],
    decisions:[
      {id:'yue', name:'认下旧约', desc:'把手按在旧契上，替一段没人认领的旧账画押。'},
      {id:'chuan', name:'折一只纸船', desc:'照旧例折船渡魂，船能过去，人未必能全身而退。'}
    ],
    boss:{name:'黄泉渡主', desc:'无面长袍的渡河人，手里一根竹篙点过万古亡魂。'},
    resource:'黄泉幽晶', mark:{key:'v58-w-huangquan', label:'黄泉渡印', text:'你从幽冥黄泉界带回一枚渡印，阴雨天袖口会自己泛起一点凉意。'}
  },
  {
    id:'taichu', name:'太初帝界', glyph:'帝', color:'#7a5a22',
    law:'帝威如狱，一言成法。帝庭废墟之上，残存的帝诏仍在四方回荡。',
    factionId:'dynasty', mythId:'creation', regionId:'immortal',
    spectacle:'太初帝座悬在九霄，一道帝诏化作金色天幕罩住整片大陆',
    hook:'{myth}劈开混沌时留下的斧痕横贯帝界，月圆时会渗出金光。',
    nodes:[
      {id:'ting', name:'帝庭废墟', desc:'断柱撑着一半残破的宫顶，玉阶上落满灰，仍有人影在廊下来回走。'},
      {id:'fu', name:'太初斧痕', desc:'一道斧痕从山巅劈到地脉，裂缝里流着熔金一样的微光。'},
      {id:'tai', name:'万仙台', desc:'九万级玉阶直上云端，阶顶立着一道没有面孔的帝影。'}
    ],
    decisions:[
      {id:'cheng', name:'承帝威', desc:'在万仙台下接一道残诏，借帝威压过四方残念。'},
      {id:'po', name:'破帝座', desc:'不跪不拜，径直走上玉阶，把帝座上的残影打碎。'}
    ],
    boss:{name:'无面帝君', desc:'帝庭残念凝成的身影，开口便是一道压在肩头的帝诏。'},
    resource:'太初帝血', mark:{key:'v58-w-taichu', label:'太初帝诏', text:'你从太初帝界带回半道残诏，开口时声音里多了一点金石之音。'}
  },
  {
    id:'wugou', name:'无垢佛界', glyph:'佛', color:'#8a6a2b',
    law:'因果如镜，梵音度世。心有尘者入界见沙，心无尘者入界见莲。',
    factionId:'buddha', mythId:'deity', regionId:'west',
    spectacle:'琉璃佛国浮在云海之上，万尊金身同时睁眼，梵音铺满整片天穹',
    hook:'{myth}以星髓补天时留下的一缕梵意，至今仍在莲池里回响。',
    nodes:[
      {id:'liu', name:'琉璃佛国', desc:'城墙由七色琉璃砌成，日光穿过时整座城像一盏燃着的灯。'},
      {id:'sha', name:'梵音沙海', desc:'黄沙随着经声起落，风里不断有人低声念着同一个字。'},
      {id:'lian', name:'无垢莲池', desc:'池水清澈见底，每一朵莲花里都映着一个人的前世。'}
    ],
    decisions:[
      {id:'wen', name:'听经问心', desc:'在莲池边坐下来，听完一卷经，也看清自己心里的尘。'},
      {id:'she', name:'夺舍利', desc:'伸手取走莲池中央那颗舍利，佛界不会拦你，因果会。'}
    ],
    boss:{name:'无相古佛', desc:'端坐云端的金身，没有面目，抬手一按便是一整座须弥山。'},
    resource:'菩提圣露', mark:{key:'v58_world_wugou', label:'无垢莲印', text:'你在无垢佛界得了一枚莲印，心魔翻涌时它会自己发出一声清响。'}
  }
];
const BY_ID = {};
WORLDS.forEach(w => { BY_ID[w.id] = w; });

function bibleOf(s){
  try { if(window.V56Bible && V56Bible.ensure) return V56Bible.ensure(s); } catch(_){}
  return null;
}
function loreOf(s, def){
  const b = bibleOf(s);
  const faction = b && b.factions ? (b.factions.find(f => f.id === def.factionId) || b.factions[0]) : null;
  const myth = b && b.myths ? (b.myths.find(m => m.id === def.mythId) || b.myths[0]) : null;
  const region = b && b.regions ? (b.regions.find(r => r.id === def.regionId) || b.regions[0]) : null;
  const vars = {
    myth:myth ? myth.name : '万古旧约',
    faction:faction ? faction.name : '太一剑宗',
    head:faction ? faction.head : '掌门',
    region:region ? region.name : '青荒',
    oldName:region ? region.oldName : '旧郡'
  };
  const fill = t => String(t || '').replace(/\{(\w+)\}/g, (m, k) => vars[k] == null ? m : vars[k]);
  return {vars, fill, faction, myth, region};
}

function sagaActs(s){
  try { return (s.v55Story && s.v55Story.sagaLog && Array.isArray(s.v55Story.sagaLog.acts)) ? s.v55Story.sagaLog.acts.length : 0; } catch(_){ return 0; }
}
function ensure(s){
  s = s || state;
  if(!s) return null;
  const legacy = !s.v58Worlds || typeof s.v58Worlds !== 'object';
  let w = s.v58Worlds;
  if(legacy){
    w = s.v58Worlds = { unlocked:false, marks:[], runs:[], codex:{} };
  }
  if(typeof w.unlocked !== 'boolean') w.unlocked = false;
  if(!Array.isArray(w.marks)) w.marks = [];
  if(!Array.isArray(w.runs)) w.runs = [];
  if(!w.codex || typeof w.codex !== 'object' || Array.isArray(w.codex)) w.codex = {};
  w.marks = w.marks.filter((x, i) => typeof x === 'string' && w.marks.indexOf(x) === i);
  w.runs = w.runs.filter(x => x && typeof x === 'object' && BY_ID[x.worldId]).slice(-20);
  const age = num(s.ageMonths, 0);
  if(!w.unlocked && age >= 192){
    if(sagaActs(s) >= 1) w.unlocked = true;
    else if(legacy) w.unlocked = true;
  }
  return w;
}

function teamPower(s){
  let team = 0;
  try { team += (s.partners || []).length; } catch(_){}
  try { team += (s.disciples || []).length; } catch(_){}
  try { if(s.v5plus && s.v5plus.npc && s.v5plus.npc.companion) team += 1; } catch(_){}
  let fate = '';
  try { if(window.V57Fate && V57Fate.ensure) fate = V57Fate.ensure(s).innate.id || ''; } catch(_){}
  const causal = s.v55Story && s.v55Story.causal ? Object.keys(s.v55Story.causal).length : 0;
  const realm = num(s.realm, 0), layer = num(s.layer, 1);
  return { team, fate, causal, realm, layer };
}
function powerScore(s, def, run){
  const t = teamPower(s);
  const seedRoll = h01(s, 'power:' + def.id + ':' + run.at + ':' + run.path.join(','));
  return t.realm * 9 + t.layer + t.team * 4 + Math.min(12, t.causal) + Math.round(seedRoll * 10);
}
function thresholdOf(s, def, run){
  const seedRoll = h01(s, 'thr:' + def.id + ':' + run.at);
  return 14 + Math.round(seedRoll * 10);
}

function addWound(s, name, desc, severity){
  try {
    if(!window.V5Plus || !V5Plus.ensureP) return;
    const p = V5Plus.ensureP(s);
    const w = {
      id:'v58w_' + name + '_' + (s.worldMonths || 1), type:'meridian', severity:severity || 1, name,
      desc:desc || '界域反噬留下的道伤', lifePenaltyMonths:severity || 1, at:(s.worldMonths || 1)
    };
    p.combat.wounds.push(w);
    if(p.combat.wounds.length > 10) p.combat.wounds.shift();
    s.curseLifeMonths = (s.curseLifeMonths || 0) + (severity || 1);
  } catch(_){}
}
function spendMonths(s, months, reason){
  const m = Math.max(0, Math.round(Number(months) || 0));
  if(!m) return true;
  try {
    if(window.V34Systems && typeof V34Systems.spendMonths === 'function') return V34Systems.spendMonths(m, reason || '星海远征');
  } catch(_){}
  try { if(window.V3 && typeof V3.advanceWorldTime === 'function'){ V3.advanceWorldTime(m, reason || '星海远征', {deferSave:true}); return !s.mortalDead; } } catch(_){}
  s.ageMonths = num(s.ageMonths, 0) + m * 12;
  s.worldMonths = num(s.worldMonths, 1) + m;
  return true;
}
function addSource(s, n){
  try {
    if(window.V34Systems && V34Systems.ensureV34) V34Systems.ensureV34(s).sourceStudy = (V34Systems.ensureV34(s).sourceStudy || 0) + n;
    else { s.v34 = s.v34 || {}; s.v34.sourceStudy = (s.v34.sourceStudy || 0) + n; }
  } catch(_){ s.v34 = s.v34 || {}; s.v34.sourceStudy = (s.v34.sourceStudy || 0) + n; }
}
function addFame(s, n){
  try {
    if(window.V34Systems && V34Systems.ensureV34) V34Systems.ensureV34(s).geniusFame = (V34Systems.ensureV34(s).geniusFame || 0) + n;
    else { s.v34 = s.v34 || {}; s.v34.geniusFame = (s.v34.geniusFame || 0) + n; }
  } catch(_){}
  try { if(window.V58Rivals && V58Rivals.addFame) V58Rivals.addFame(s, n); } catch(_){}
}
function addAspectMarks(s, n){
  try { if(window.V58Aspect && V58Aspect.addMarks) V58Aspect.addMarks(s, n, '星海远征'); } catch(_){}
}
function addCausal(s, def){
  try {
    if(window.V55Story && V55Story.setCausal && !V55Story.causal(s, def.mark.key)){
      V55Story.setCausal(s, def.mark.key, def.mark.label, def.mark.text, 'v58worlds');
      return true;
    }
  } catch(_){}
  return false;
}

function start(s, worldId){
  s = s || state;
  const w = ensure(s);
  if(!w) return { ok:false, msg:'星海未启' };
  if(!w.unlocked) return { ok:false, msg:'十六岁后完成任意篇章第一幕，星海界门才会为你打开。' };
  const def = BY_ID[worldId];
  if(!def) return { ok:false, msg:'此界尚未显化' };
  const seq = w.runs.length + 1;
  const run = {
    id:'run_' + def.id + '_' + (s.worldMonths || 1) + '_' + seq,
    worldId:def.id, step:0, path:[], months:0, done:false, at:num(s.worldMonths, 1), result:null
  };
  w.runs.push(run);
  if(w.runs.length > 20) w.runs.splice(0, w.runs.length - 20);
  const codex = w.codex[def.id] = w.codex[def.id] || { visits:0, cleared:0, best:0, enemy:false };
  codex.visits = (codex.visits || 0) + 1;
  return { ok:true, run };
}

function stepInfo(s, run){
  const def = BY_ID[run.worldId];
  const lore = loreOf(s, def);
  const fill = lore.fill;
  if(run.step === 0){
    return {
      title:def.name + ' · 入境',
      tag:'第 1 站 / 共 3 站 · 择路',
      text:fill(def.hook) + '\n\n' + def.spectacle + '。' + def.law + '此处有三条路可走，每一条都通向不同的机缘，也都标着不同的代价。',
      choices:def.nodes.map(n => ({ label:n.name, sub:n.desc }))
    };
  }
  if(run.step === 1){
    const node = def.nodes.find(n => n.id === run.path[0]) || def.nodes[0];
    return {
      title:def.name + ' · ' + node.name,
      tag:'第 2 站 / 共 3 站 · 抉择',
      text:node.desc + '\n\n' + fill(def.hook) + '你站在' + node.name + '前，身后是来路，面前是此界最要紧的一道门槛。怎么选，都会有人记住。',
      choices:def.decisions.map(d => ({ label:d.name, sub:d.desc }))
    };
  }
  const node = def.nodes.find(n => n.id === run.path[0]) || def.nodes[0];
  return {
    title:def.name + ' · ' + def.boss.name,
    tag:'第 3 站 / 共 3 站 · 终局',
    text:'穿过' + node.name + '，' + def.boss.name + '拦在界门之前。' + def.boss.desc + '它身后悬着' + def.resource + '，也悬着一道只许一人通过的界门。你可以拔刀夺下这份大机缘，也可以稳取一份资源，带着' + def.mark.label + '从容退走。',
    choices:[
      { label:'迎战' + def.boss.name + '，夺下' + def.resource, sub:'高风险 · 大机缘 · 可能负伤并结下界域仇敌' },
      { label:'不争首领，稳取一份' + def.resource + '退走', sub:'稳妥 · 收获较少 · 无仇敌' }
    ]
  };
}

function runResultText(s, run, def, idx, outcome){
  const lore = loreOf(s, def);
  const fill = lore.fill;
  if(run.step === 0){
    const node = def.nodes[idx] || def.nodes[0];
    const line = outcome.crit
      ? '你刚踏进' + node.name + '，地脉便自行让开一条路，一块凝着本源的石片滚到脚边，像是此界先递了拜帖。'
      : '你在' + node.name + '里走了很久，鞋底沾满异界的尘土，才在一处背风的石缝里找到一点可带走的东西。';
    return node.desc + '\n\n' + line + '灵气顺着经脉走了一遭，胸口却像压了一块石头，这是异界法则留下的回响。';
  }
  if(run.step === 1){
    const d = def.decisions[idx] || def.decisions[0];
    const line = idx === 0
      ? '你依着' + d.name + '的规矩做完该做的事，天地间像有一声极轻的应允落下。四下的风声换了调子，连影子都跟着晃了一下。'
      : '你没有循旧例，选了更险的一条路。' + d.name + '的动静惊动了此界深处的存在，也让你在血脉里摸到了一丝从未有过的锋芒。';
    return line + '\n\n' + fill('{faction}的巡界者远远看了你一眼，没有阻拦，只把这个名字记进了界门前的石碑。');
  }
  return outcome.text;
}

function choose(s, runId, idx){
  s = s || state;
  const w = ensure(s);
  if(!w) return { ok:false };
  const run = w.runs.find(r => r.id === runId);
  if(!run || run.done) return { ok:false, msg:'这段远征已经结束' };
  const def = BY_ID[run.worldId];
  const info = stepInfo(s, run);
  const step = run.step;
  const node = def.nodes.find(n => n.id === run.path[0]) || def.nodes[0];
  const choiceIdx = Math.max(0, Math.min(info.choices.length - 1, Number(idx) || 0));
  const key = def.id + ':' + run.at + ':' + run.id + ':' + step + ':' + choiceIdx + ':' + run.path.join(',');
  const roll = h01(s, key);
  const t = teamPower(s);
  const gains = [];
  const costs = [];
  let months = 1 + (roll < 0.35 ? 1 : 0);
  if(step === 0 && choiceIdx === 2) months = 2;
  if(step === 2) months = 1 + (choiceIdx === 0 ? 1 : 0);
  let outcome = { crit:false, text:'', rewards:{}, penalties:{} };

  if(step === 0){
    const crit = roll > 0.62 || t.causal >= 3;
    outcome.crit = crit;
    const src = crit ? 2 : 1;
    addSource(s, src); gains.push('本源 +' + src);
    if(crit){ try { bagAdd('jade', 1); } catch(_){} gains.push('神材 · 紫晶髓 +1'); }
    const heart = 1 + (choiceIdx === 1 ? 1 : 0);
    s.heartDemon = Math.min(100, num(s.heartDemon, 0) + heart); costs.push('心魔 +' + heart);
    run.path.push(def.nodes[choiceIdx].id);
    outcome.text = runResultText(s, run, def, choiceIdx, outcome);
  } else if(step === 1){
    const crit = roll > 0.55 || t.causal >= 4;
    outcome.crit = crit;
    const marks = crit ? 2 : 1;
    addAspectMarks(s, marks); gains.push('法相道痕 +' + marks);
    const fame = 3 + (crit ? 3 : 0);
    addFame(s, fame); gains.push('名望 +' + fame);
    if(crit){ addSource(s, 1); gains.push('本源 +1'); }
    const heart = choiceIdx === 1 ? 2 : 1;
    s.heartDemon = Math.min(100, num(s.heartDemon, 0) + heart); costs.push('心魔 +' + heart);
    if(choiceIdx === 1 && roll < 0.3){
      addWound(s, def.name + '法则反噬', '强行破例引动界域法则，经脉被异界灵气灼伤', 1);
      costs.push('道伤 · 经脉灼伤');
    }
    run.path.push(def.decisions[choiceIdx].id);
    outcome.text = runResultText(s, run, def, choiceIdx, outcome);
  } else {
    const boss = choiceIdx === 0;
    const score = powerScore(s, def, run);
    const thr = thresholdOf(s, def, run);
    if(boss){
      const win = score >= thr;
      if(win){
        const src = 3, jade = 2, aspectMarks = 2, fame = 8;
        addSource(s, src); gains.push('本源 +' + src);
        try { bagAdd('jade', jade); } catch(_){} gains.push('神材 · ' + def.resource + ' +' + jade);
        addAspectMarks(s, aspectMarks); gains.push('法相道痕 +' + aspectMarks);
        addFame(s, fame); gains.push('名望 +' + fame);
        const added = addCausal(s, def);
        if(added && w.marks.indexOf(def.mark.key) < 0) w.marks.push(def.mark.key);
        gains.push('因果 · ' + def.mark.label);
        s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 2); costs.push('心魔 +2');
        addWound(s, def.name + ' · ' + def.boss.name + '余威', '硬撼界域首领留下的道伤', 1);
        costs.push('道伤 · 首领余威');
        w.codex[def.id].cleared = (w.codex[def.id].cleared || 0) + 1;
        w.codex[def.id].best = Math.max(w.codex[def.id].best || 0, score);
        outcome.text = '你与' + def.boss.name + '在' + def.spectacle + '之下交手。' + def.boss.name + '抬手便是此界法则，山岳一样的压力当头压下；你咬住牙关，把一身所学全数押在最后一击上。界门轰然洞开，' + def.resource + '落入掌心，' + lore.fill('{faction}') + '的钟声传遍四野。你也付出了代价：经脉里多了一道灼痕，心口那点魔念趁机翻了个身。';
        run.result = { win:true, score, thr };
      } else {
        const src = 1; addSource(s, src); gains.push('本源 +' + src);
        addAspectMarks(s, 1); gains.push('法相道痕 +1');
        addFame(s, 2); gains.push('名望 +2');
        s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 3); costs.push('心魔 +3');
        addWound(s, def.name + ' · 败于' + def.boss.name, '挑战界域首领未果，被法则震伤', 2);
        costs.push('道伤 · 重伤（2 重）');
        w.codex[def.id].enemy = true;
        costs.push('界域仇敌 · ' + def.boss.name + '记住了你');
        outcome.text = def.boss.name + '只出了一击，' + def.spectacle + '便被震得四散。你被余威扫出界门，撞碎了三块悬空石才勉强站住。' + lore.fill('{faction}') + '没有追出来，界门内只传来一句冷冰冰的话：“下次再来，把命留下。”你带出了一点本源，也带出了一身伤和一个记仇的界域。';
        run.result = { win:false, score, thr };
      }
    } else {
      const src = 1, aspectMarks = 1, fame = 2;
      addSource(s, src); gains.push('本源 +' + src);
      try { bagAdd('jade', 1); } catch(_){} gains.push('神材 · ' + def.resource + ' +1');
      addAspectMarks(s, aspectMarks); gains.push('法相道痕 +' + aspectMarks);
      addFame(s, fame); gains.push('名望 +' + fame);
      const added = addCausal(s, def);
      if(added && w.marks.indexOf(def.mark.key) < 0) w.marks.push(def.mark.key);
      gains.push('因果 · ' + def.mark.label);
      s.heartDemon = Math.min(100, num(s.heartDemon, 0) + 1); costs.push('心魔 +1');
      outcome.text = '你没有去碰' + def.boss.name + '守着的界门，只在' + node.name + '边取了一份' + def.resource + '，把' + def.mark.label + '收进怀里。界门后的目光一直跟着你走到出口，却没有追出来。你带走的不多，心里却踏实，只是那点异界灵气仍在识海里留着一点余味。';
      run.result = { win:false, steady:true, score:0, thr:0 };
    }
  }

  run.months = (run.months || 0) + months;
  run.step = step + 1;
  if(run.step >= 3){
    run.done = true;
    run.result = Object.assign({}, run.result || {}, { gains, costs, months:run.months });
  }
  spendMonths(s, months, '星海远征 · ' + def.name);
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  return { ok:true, run, def, step, months, gains, costs, text:outcome.text, done:run.done, info };
}

function activeRun(s){
  const w = ensure(s);
  if(!w) return null;
  for(let i = w.runs.length - 1; i >= 0; i--){ if(!w.runs[i].done) return w.runs[i]; }
  return null;
}

function cardShell(title, sub, inner, btnAttr){
  return '<div class="v5plus-card" style="margin-top:8px;padding:9px 10px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
      '<div><b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13px;color:#3b3328">' + esc(title) + '</b> ' +
      '<span style="font-size:10.5px;color:#8a6a2b">' + esc(sub) + '</span></div>' +
      '<button type="button" ' + btnAttr + ' style="border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:8px;font-size:11px;font-weight:600;padding:4px 8px;min-height:28px;white-space:nowrap">' + esc(title.split(' · ')[0]) + ' ›</button>' +
    '</div>' + inner + '</div>';
}
function mingtuCard(s){
  s = s || state;
  if(!s || !s.created) return '';
  if(!window.V6Discovery || !V6Discovery.isFound(s, 'worlds')) return '';
  const w = ensure(s);
  if(!w) return '';
  const done = w.runs.filter(r => r.done).length;
  const cleared = Object.keys(w.codex).filter(k => (w.codex[k].cleared || 0) > 0).length;
  const status = w.unlocked ? ('已走过 ' + done + ' 次远征 · 界域 ' + cleared + '/6') : '16 岁后 · 完成篇章第一幕开启';
  const inner = '<div style="font-size:11px;line-height:1.5;color:#7b7062;margin-top:3px">' + esc(w.unlocked ? '诸天界门已开，六界各有法则、机缘与仇敌。' : '星海界门尚未显化，先把今世第一篇篇章走出第一幕。') + '</div>';
  return '<div class="v5plus-card" id="v58WorldsCard" data-v58w="card" style="margin-top:8px;padding:9px 10px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
      '<div><b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13px;color:#3b3328">诸天界门 · 星海远征</b> ' +
      '<span style="font-size:10.5px;color:#8a6a2b">' + esc(status) + '</span></div>' +
      '<button type="button" data-v58w="open" style="border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:8px;font-size:11px;font-weight:600;padding:4px 8px;min-height:28px;white-space:nowrap">界门 ›</button>' +
    '</div>' + inner + '</div>';
}

function panelHtml(s){
  s = s || state;
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'worlds')) return '';
  const w = ensure(s);
  const E = esc;
  const rows = WORLDS.map(def => {
    const lore = loreOf(s, def);
    const cx = w.codex[def.id] || { visits:0, cleared:0, best:0, enemy:false };
    const hasMark = w.marks.indexOf(def.mark.key) >= 0;
    const locked = !w.unlocked;
    return '<div data-v58w-world="' + E(def.id) + '" style="padding:9px 0;border-top:1px solid #f0ebe1">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">' +
        '<b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13.5px;color:' + E(def.color) + '">' + E(def.name) + '</b>' +
        '<span style="font-size:10.5px;color:#8a6a2b">' + E(def.spectacle) + '</span>' +
      '</div>' +
      '<div style="font-size:11.5px;line-height:1.55;color:#5e5344;margin-top:2px">法则：' + E(def.law) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#7b7062">主势力：' + E(lore.vars.faction) + ' · 神话钩子：' + E(lore.fill(def.hook)) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#7b7062">探索节点：' + def.nodes.map(n => E(n.name)).join(' / ') + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#7b7062">首领：' + E(def.boss.name) + ' · 专属资源：' + E(def.resource) + ' · 因果标记：' + E(def.mark.label) + (hasMark ? '（已得）' : '') + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:5px">' +
        '<span style="font-size:10.5px;color:#968a78">入境 ' + E(cx.visits) + ' 次 · 斩首领 ' + E(cx.cleared) + ' 次' + (cx.enemy ? ' · 已结仇敌' : '') + '</span>' +
        '<button type="button" data-v58w="go" data-id="' + E(def.id) + '" ' + (locked ? 'disabled' : '') + ' style="border:1px solid ' + (locked ? '#d8d0c2' : '#d9b76d') + ';background:' + (locked ? '#f4f1ea' : '#fffaf0') + ';color:' + (locked ? '#9a9080' : '#6d4c12') + ';border-radius:8px;font-size:11.5px;font-weight:600;padding:5px 10px;min-height:32px">' + (locked ? '界门未开' : '启程 · 3–6 月') + '</button>' +
      '</div></div>';
  }).join('');
  const markRows = w.marks.length ? w.marks.map(k => {
    const def = WORLDS.find(d => d.mark.key === k);
    return '<div style="font-size:11px;line-height:1.5;color:#5e5344;padding:3px 0">· ' + E(def ? def.mark.label + '（' + def.name + '）' : k) + '</div>';
  }).join('') : '<div style="font-size:11px;color:#968a78;padding:3px 0">尚未带回任何界域因果标记。</div>';
  return '<div style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>诸天万界 · 星海远征</b><span style="font-size:11px;color:#8a6a2b">' + (w.unlocked ? '界门已开' : '尚未开启') + '</span></div>' +
      '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">' + E(w.unlocked ? '十六岁之后，星海界门为你显化。每次远征历时三到六月，三次抉择，六界各有法则与因果。' : '解锁条件：十六岁后完成任意篇章第一幕。旧世存档年满十六岁会自动开门。') + '</div></div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>六界界门</b><span style="font-size:11px;color:#8a6a2b">' + w.marks.length + ' 枚因果标记</span></div>' + rows + '</div>' +
    '<div class="v5plus-card" style="padding:9px 10px"><div class="v5plus-card-head"><b>界域道标</b><span style="font-size:11px;color:#8a6a2b">已得因果</span></div>' + markRows + '</div>' +
    '</div>';
}

function openModalHtml(html){
  if(window.openModal) window.openModal(html, false);
}
function openPanel(){
  const s = state;
  if(!s) return;
  if(!window.V6Discovery || !V6Discovery.isFound(s, 'worlds')) return false;
  ensure(s);
  openModalHtml('<div class="modal-head"><h2>诸天界门 · 星海远征</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body">' + panelHtml(s) + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起界门</button></div>');
  return true;
}
function renderRun(run){
  const s = state;
  const def = BY_ID[run.worldId];
  const info = stepInfo(s, run);
  const E = esc;
  const choices = info.choices.map((c, i) =>
    '<button type="button" data-v58w="pick" data-run="' + E(run.id) + '" data-i="' + i + '" style="display:block;width:100%;text-align:left;border:1px solid #e3d8c2;background:#fffdf8;border-radius:11px;padding:9px 11px;margin-bottom:7px;min-height:46px">' +
      '<b style="font-size:13px;color:#3b3328">' + E(c.label) + '</b>' +
      '<div style="font-size:11px;color:#7b7062;line-height:1.5;margin-top:2px">' + E(c.sub || '') + '</div>' +
    '</button>').join('');
  openModalHtml('<div class="modal-head"><h2>' + E(info.title) + '</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body"><div style="font-size:12px;line-height:1.7;color:#3b3328">' +
      '<div style="font-size:10.5px;color:#8a6a2b;margin-bottom:5px">' + E(info.tag) + ' · 已历 ' + E(run.months || 0) + ' 月</div>' +
      '<div class="v5plus-card" style="padding:9px 10px;margin-bottom:9px"><div class="v5plus-result-text">' + info.text.split('\n\n').map(p => '<p>' + E(p) + '</p>').join('') + '</div></div>' +
      choices +
      '<button type="button" data-v58w="back" style="display:block;width:100%;border:1px dashed #d8c9ad;background:#fbf6ea;border-radius:10px;padding:8px;font-size:12px;color:#6d5b3d;min-height:40px">暂离界门（进度保留）</button>' +
    '</div></div>');
}
function renderResult(res){
  const E = esc;
  const def = res.def;
  const gains = (res.gains || []).map(g => '<span style="display:inline-block;font-size:10.5px;color:#3e6b58;background:#edf6f1;border:1px solid #cfe3d8;border-radius:8px;padding:1px 6px;margin:2px 3px 0 0">' + E(g) + '</span>').join('');
  const costs = (res.costs || []).map(g => '<span style="display:inline-block;font-size:10.5px;color:#9a3a2c;background:#fbeeea;border:1px solid #e8c7bf;border-radius:8px;padding:1px 6px;margin:2px 3px 0 0">' + E(g) + '</span>').join('');
  openModalHtml('<div class="modal-head"><h2>' + E(def.name) + ' · 远征归来</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body"><div style="font-size:12px;line-height:1.7;color:#3b3328">' +
      '<div class="v5plus-card" style="padding:9px 10px;margin-bottom:9px"><div class="v5plus-result-text">' + res.text.split('\n\n').map(p => '<p>' + E(p) + '</p>').join('') + '</div>' +
      '<div style="margin-top:7px;font-size:11px;color:#7b7062">历时 ' + E(res.months) + ' 月 · 收获</div><div style="margin-top:3px">' + gains + '</div>' +
      '<div style="margin-top:6px;font-size:11px;color:#7b7062">代价</div><div style="margin-top:3px">' + costs + '</div></div>' +
      '<button type="button" data-v58w="open" class="btn primary block" style="min-height:44px">回到诸天界门</button>' +
      '<button type="button" data-close="1" class="btn block" style="margin-top:6px;min-height:40px">收起此页</button>' +
    '</div></div>');
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v58w]') : null;
  if(!el || el.disabled) return;
  const act = el.dataset.v58w;
  if(act === 'card') return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = state;
  if(act === 'open'){ openPanel(); return; }
  if(act === 'go'){
    const r = start(s, el.dataset.id);
    if(!r.ok){ try { if(typeof toast === 'function') toast(r.msg || '界门未开'); } catch(_){} return; }
    renderRun(r.run);
    return;
  }
  if(act === 'pick'){
    const res = choose(s, el.dataset.run, Number(el.dataset.i) || 0);
    if(!res.ok){ try { if(typeof toast === 'function') toast(res.msg || '这段远征已经结束'); } catch(_){} return; }
    if(res.done) renderResult(res); else renderRun(res.run);
    return;
  }
  if(act === 'back'){ openPanel(); }
}

function boot(){
  document.addEventListener('click', handleClick, true);
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try { V55Clock.registerStage('age', function(ctx){ const s = ctx && ctx.s; if(s && s.created) ensure(s); }, 'v58-worlds-unlock'); } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V58Worlds = {
  version:'7.0.0', WORLDS, ensure, start, choose, stepInfo, activeRun, powerScore, thresholdOf,
  panelHtml, openPanel, mingtuCard, worlds(){ return WORLDS.slice(); },
  world(id){ return BY_ID[id] || null; }
};
})();
