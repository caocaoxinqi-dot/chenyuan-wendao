(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = window.V34Destiny || V3.destiny;

function h01(s, key){
  const str = String((s && s.worldSeed) || 'seed') + '|v56|' + String(key || '');
  let h = 2166136261;
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function pick(s, key, arr){ return arr[Math.floor(h01(s, key) * arr.length) % arr.length]; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }

const YEAR_NAMES = ['承光','玄枢','太初','昭明','景元','元和','开皇','灵曜'];
const REIGN_NAMES = ['灵曜纪','玄黄纪','赤明纪','万剑纪'];
const CYCLE_NAMES = ['灵潮劫','剑鸣劫','血河劫','寂灭劫'];
const THEME_DEFS = [
  {name:'灵潮将退', line:'归墟潮眼渐息，旧日仙庭的余光正在散去。'},
  {name:'剑道中兴', line:'古剑冢夜夜长鸣，天下剑修皆往青荒。'},
  {name:'魔涨道消', line:'幽冥裂隙吞光，正道山门各自闭锁。'},
  {name:'群星归位', line:'天外星墟显出门径，古神旧约重新被人念起。'},
  {name:'万法重开', line:'仙庭旧制松动，散修与宗门又站回同一条起跑线。'}
];
const REGION_DEFS = [
  {id:'mortal', name:'凡间城池', old:['赤县旧郡','红尘古州'], line:'地脉平缓而人气绵长，王朝龙气与市井炊烟同走一条脉。'},
  {id:'central', name:'中州仙域', old:['天中旧陆','玄黄中庭'], line:'九州龙脉在此交汇，灵眼密布，连风都带着金石清响。'},
  {id:'qinghuang', name:'青荒山脉', old:['万剑古荒','青冥旧岭'], line:'古木根须缠住剑铁矿脉，断剑沉在土里仍夜夜争鸣。'},
  {id:'eastsea', name:'东海群岛', old:['归墟旧海','潮眼古洋'], line:'海眼吞吐万水，潮信一响，灵气便随浪头漫上诸岛。'},
  {id:'nanjiang', name:'南疆妖域', old:['百蛊旧疆','万妖古林'], line:'瘴气养蛊，古木通灵，地脉深处伏着妖庭最老的根。'},
  {id:'beiyuan', name:'北原冰原', old:['寒渊旧原','玄冰古野'], line:'冰层下压着一条寒渊水脉，极光起时灵气才肯浮出地面。'},
  {id:'west', name:'西域佛魔土', old:['梵沙旧境','修罗古原'], line:'黄沙一侧是梵音金脉，另一侧是血煞裂脉，正邪只隔一线。'},
  {id:'youming', name:'幽冥裂隙', old:['血河旧关','黄泉古隙'], line:'阴气沿裂谷上涌，纸船渡口与血河同源，生者不宜久留。'},
  {id:'tianwai', name:'天外遗迹', old:['星墟旧台','天外残陆'], line:'星辰碎陆悬在虚空，引力错乱，古仙遗脉仍随星辉明灭。'},
  {id:'immortal', name:'仙界云海', old:['云上旧庭','仙庭残都'], line:'仙战打碎的云海浮空不落，残存仙脉被罡风切成一段一段。'}
];
const FACTIONS = [
  {id:'sword', name:'太一剑宗', seat:'太一山门', stance:'正道 · 守山', heads:['顾无尘','叶听雪','陆问天'], c:'{head}闭山鉴剑，万剑冢一响便倾巢而出；{theme}之际，剑宗最忌旧约先乱。'},
  {id:'alchemy', name:'丹鼎阁', seat:'丹霞地火', stance:'丹道 · 中立', heads:['沈青囊','苏怀霜','白知微'], c:'{head}守着丹霞地火，药价涨落皆看其炉温；{theme}之时，一炉丹便是一条退路。'},
  {id:'wanderer', name:'散修盟', seat:'雾市', stance:'江湖 · 逐利', heads:['闻归鸿','秦枕流','谢照夜'], c:'{head}把雾市开在子夜，消息与灵石同价；{theme}之下，散修最懂风往哪边吹。'},
  {id:'demon', name:'幽冥魔宫', seat:'血河裂隙', stance:'魔道 · 扩张', heads:['夜长庚','楚惊澜','洛无衣'], c:'{head}倚血河立宫，以因果作筹码；{theme}之时，魔宫从不白送人情。'},
  {id:'dynasty', name:'大胤王朝', seat:'洛京神都', stance:'皇朝 · 守成', heads:['萧景元','顾明昭','楚承光'], c:'{head}守洛京龙脉，龙旗未倒便仍算正统；{theme}之年，朝堂先问粮价再问仙缘。'},
  {id:'demonRace', name:'南疆妖庭', seat:'万妖古林', stance:'妖族 · 护林', heads:['白鹿君','赤炎王','青木后'], c:'{head}统万妖古林，妖庭只认古约不认人言；{theme}之际，林中根脉比城墙更可靠。'},
  {id:'buddha', name:'小雷音', seat:'西域小雷音', stance:'佛门 · 济世', heads:['无相僧','苦海师','照夜尊者'], c:'{head}守小雷音梵脉，度人亦度己；{theme}之时，一声梵唱能压住半城心魔。'},
  {id:'tide', name:'归墟海族', seat:'归墟海眼', stance:'海族 · 守潮', heads:['沧溟君','鲛绡姬','听潮公'], c:'{head}掌归墟潮信，海市只对持约者开门；{theme}之时，潮退之处才见旧债。'}
];
const MYTH_DEFS = [
  {id:'creation', title:'开天旧痕', names:['太初斧','混元炉','归墟天眼'], lines:['一斧劈开混沌，清气上升为仙域，浊气下沉成九域。','古炉炼出第一缕灵潮，此后万脉才知冷暖。','天眼坠入东海，化作吞吐万水的归墟海眼。'], hooks:['斧痕仍藏在青荒山腹，月圆时会透出一线金光。','炉底余火未灭，丹鼎阁地火便是它漏下的一缕。','每逢潮汐倒卷，海眼深处便有人低声念起旧约。']},
  {id:'deity', title:'古神留名', names:['玄穹神君','青冥神女','烛照古神'], lines:['古神以星髓补天，将自身名讳刻进九域地脉。','神女种下第一株灵药，草木自此各有药性。','古神燃目照夜，星墟的微光便是他的残目。'], hooks:['地脉异动时，古神残名会浮在相应州郡的石碑上。','灵药开花之夜，药圃里会听见轻得不似人声的叹息。','星石握久了便发暖，像有旧神在掌心睁眼。']},
  {id:'calamity', title:'仙庭坠劫', names:['仙庭坠劫','九霄断剑劫','血河倒悬'], lines:['仙庭为争一线长生，打碎了云海与天外星墟。','万剑自九霄坠落，古剑冢便是那场大劫的坟场。','血河第一次倒悬，幽冥裂隙由此与人间相通。'], hooks:['云海残垣每百年下坠一寸，仙战遗物仍在寻主。','断剑夜鸣并非哀悼，而是有人正在重铸旧剑。','血河每逢甲子涨潮，纸船会载回一笔未清的旧债。']},
  {id:'legend', title:'万古遗约', names:['黄泉旧约','灯下古誓','归墟潮信'], lines:['先民与幽冥立约，以纸船渡魂，不渡贪念。','一盏长明灯照过仙凡两界，守灯者不得失约。','海族以潮信为契，潮退时归还借来的东西。'], hooks:['旧约的纸页散在人世，认得灯纹的人才能读全。','灯芯每短一寸，便有人记起一笔旧誓。','潮信到来的那一夜，所有借出的东西都会回来讨还。']}
];

function cycleEra(s){
  const months = Math.max(1, Math.floor(num(s && s.worldMonths, 1)));
  const yearNo = Math.floor(months / 12) + 1;
  const yearName = pick(s, 'year-name', YEAR_NAMES);
  const reign = pick(s, 'reign', REIGN_NAMES);
  const theme = pick(s, 'theme', THEME_DEFS);
  const period = 180 + Math.floor(h01(s, 'cycle-span') * 181);
  const passed = Math.floor((months - 1) / 12);
  const index = Math.floor(passed / period) + 1;
  const remain = period - (passed % period);
  return {
    id:'jinshi', age:'今世', name:yearName, yearName, yearNo,
    reign, eraName:reign, theme:theme.name, themeLine:theme.line,
    cycle:{name:pick(s, 'cycle-name', CYCLE_NAMES), index, span:period, remainYears:remain},
    remainYears:remain
  };
}
function makeMyths(s){
  return MYTH_DEFS.map(def => {
    const at = Math.floor(h01(s, 'myth:' + def.id) * def.names.length) % def.names.length;
    return {id:def.id, category:def.title, name:def.names[at], line:def.lines[at], hook:def.hooks[at]};
  });
}
function makeRegions(s){
  return REGION_DEFS.map(def => ({
    id:def.id, name:def.name,
    oldName:pick(s, 'region:' + def.id, def.old),
    line:def.line
  }));
}
function fill(tpl, vars){ return tpl.replace(/\{(\w+)\}/g, (m, k) => vars[k] === undefined ? m : vars[k]); }
function makeFactions(s, era){
  const legacy = (s && s.worldFactions) || {};
  return FACTIONS.map(def => {
    const old = legacy[def.id];
    const base = old && Number.isFinite(Number(old.power)) ? Math.round(Number(old.power)) : 48 + Math.floor(h01(s, 'faction:power:' + def.id) * 48);
    const fortune = Math.max(1, Math.min(100, base + (old && Number.isFinite(Number(old.trend)) ? Math.round(Number(old.trend)) : 0)));
    const head = pick(s, 'faction:head:' + def.id, def.heads);
    return {
      id:def.id, name:def.name, legacyName:old && old.name ? String(old.name) : '',
      seat:def.seat, head, fortune, stance:def.stance,
      comment:fill(def.c, {head, theme:era.theme})
    };
  });
}
function build(s){
  const era = cycleEra(s);
  const myths = makeMyths(s);
  const regions = makeRegions(s);
  const factions = makeFactions(s, era);
  const ages = [
    {id:'remote', name:'上古', span:'万载以前', line:myths[0].name + '开天，' + myths[1].name + '以星髓定下九域地脉。'},
    {id:'middle', name:'中古', span:'三千年前', line:myths[2].name + '令仙庭崩落，仙凡之间的旧路自此断绝。'},
    {id:'near', name:'近古', span:'八百年前', line:'宗门趁灵潮立山门，' + factions[0].name + '与' + factions[1].name + '并起于中州。'},
    {id:'now', name:'今世 · ' + era.reign, span:era.yearName + era.yearNo + '年', line:era.theme + '：' + era.themeLine + myths[3].name + '的旧痕仍未散去。'}
  ];
  return {
    v:56, seed:String((s && s.worldSeed) || 'seed'), era, ages, myths, factions, regions,
    lastAnnalYear:Math.max(0, Math.floor((Math.max(1, Math.floor(num(s && s.worldMonths, 1))) - 1) / 12))
  };
}
function ensure(s){
  s = s || state;
  if(!s) return null;
  let b = s.v56Bible;
  const seed = String(s.worldSeed || 'seed');
  if(!b || typeof b !== 'object' || b.v !== 56 || b.seed !== seed) b = s.v56Bible = build(s);
  const era = cycleEra(s);
  b.era = era;
  const wf = s.worldFactions || {};
  if(Array.isArray(b.factions)) b.factions.forEach(f => {
    const old = wf[f.id];
    if(old && Number.isFinite(Number(old.power))) f.fortune = Math.max(1, Math.min(100, Math.round(Number(old.power))));
  });
  return b;
}
function npcText(s, text, locId, locName){
  const b = ensure(s);
  if(!b || !text) return text;
  const loc = (V3.getLoc && V3.getLoc(locId)) || null;
  const region = loc && b.regions ? b.regions.find(r => r.id === loc.region) : null;
  const old = region ? region.oldName : '';
  const head = '【' + b.era.yearName + b.era.yearNo + '年 · ' + b.era.theme + (old ? ' · 旧称「' + old + '」' : '') + '】';
  return String(text).indexOf('【' + b.era.yearName + b.era.yearNo + '年') === 0 ? text : head + text;
}
function rumorText(s, text){
  const b = ensure(s);
  if(!b || !text) return text;
  const head = '【' + b.era.yearName + b.era.yearNo + '年 · ' + b.era.theme + '】';
  return String(text).indexOf(head) === 0 ? text : head + text;
}
function sceneText(s, text){
  const b = ensure(s);
  if(!b || !text) return text;
  const head = '【' + b.era.yearName + b.era.yearNo + '年 · ' + b.era.theme + '】\n';
  return String(text).indexOf('【' + b.era.yearName + b.era.yearNo + '年') === 0 ? text : head + text;
}
function bookText(s, entry){
  const b = ensure(s);
  if(!b || !entry) return entry;
  if(entry.era === undefined) entry.era = b.era.yearName + b.era.yearNo + '年 · ' + b.era.theme;
  if(entry.text && String(entry.text).indexOf('【' + b.era.yearName + b.era.yearNo + '年') !== 0){
    entry.text = sceneText(s, entry.text);
  }
  return entry;
}
function annals(s){
  s = s || state;
  if(!s) return [];
  return (s.chronicle || []).slice().sort((a, b) => num(a.month, 0) - num(b.month, 0));
}
function writeYearAnnal(s, year){
  const b = ensure(s);
  if(!b || !V3.addChronicle) return null;
  const idx = pick(s, 'annal:' + year, ['旧山门重开', '商路换新契', '灵田起薄雾', '渡口添新船', '夜雨洗剑冢', '星光照药圃']);
  const myth = b.myths[Math.floor(h01(s, 'annal:myth:' + year) * b.myths.length) % b.myths.length];
  const text = b.era.yearName + b.era.yearNo + '年，' + b.era.theme + '。' + idx + '，' + myth.name + '的旧痕在' + b.regions[Math.floor(h01(s, 'annal:region:' + year) * b.regions.length) % b.regions.length].oldName + '隐隐重现。';
  V3.addChronicle(text, '万古编年', {target:s});
  return text;
}
function syncAnnals(s){
  const b = ensure(s);
  if(!b) return 0;
  const year = Math.floor(Math.max(1, num(s.worldMonths, 1)) / 12);
  let count = 0;
  if(year > (b.lastAnnalYear || 0)){
    const target = Math.min(year, (b.lastAnnalYear || 0) + 4);
    b.lastAnnalYear = target;
    writeYearAnnal(s, target);
    count++;
  }
  return count;
}
function openPanel(){
  const s = state;
  if(!s) return;
  const b = ensure(s);
  const E = esc;
  const card = (title, inner) => '<div class="v5plus-card" style="margin-bottom:10px"><div class="v5plus-card-head"><b>' + E(title) + '</b></div>' + inner + '</div>';
  const body = '<div style="font-size:12px;line-height:1.7;color:#3b3328">' +
    card('今世纪年', '<div style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:15px;font-weight:700;color:#6b4a14">' + E(b.era.reign + ' · ' + b.era.yearName + b.era.yearNo + '年') + '</div>' +
      '<div style="font-size:12px;color:#5d5142;margin-top:4px">时代主题：<b>' + E(b.era.theme) + '</b> · ' + E(b.era.cycle.name) + '尚余 ' + E(b.era.remainYears) + ' 年</div>' +
      '<div style="font-size:11.5px;color:#7c7161;margin-top:3px">' + E(b.era.themeLine) + '</div>') +
    card('四古纪年', b.ages.map(a => '<div class="v55-bible-row" style="display:flex;gap:8px;padding:5px 0;border-top:1px solid #f0ebe1"><b style="flex:0 0 64px;font-size:12px;color:#8a5d12">' + E(a.name) + '</b><div style="flex:1;min-width:0;font-size:11.5px;line-height:1.55;color:#5e5344"><span style="color:#968a78">' + E(a.span) + '</span> · ' + E(a.line) + '</div></div>').join('')) +
    card('开天神话', b.myths.map(m => '<div style="padding:6px 0;border-top:1px solid #f0ebe1"><b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13px;color:#3b3328">' + E(m.name) + '</b> <small style="color:#968a78">' + E(m.category) + '</small><div style="font-size:11.5px;line-height:1.55;color:#5e5344">' + E(m.line) + '</div><div style="font-size:11px;line-height:1.5;color:#8a6a2b">伏笔：' + E(m.hook) + '</div></div>').join('')) +
    card('当世势力', b.factions.map(f => '<div style="padding:6px 0;border-top:1px solid #f0ebe1"><div style="display:flex;justify-content:space-between;gap:8px;font-size:12px"><b style="color:#3b3328">' + E(f.name) + '</b><span style="color:#8a5d12">气运 ' + E(f.fortune) + '</span></div><div style="font-size:11px;color:#7c7161">掌门 ' + E(f.head) + ' · ' + E(f.stance) + '</div><div style="font-size:11.5px;line-height:1.55;color:#5e5344">' + E(f.comment) + '</div></div>').join('')) +
    card('九域地脉', b.regions.map(r => '<div style="padding:5px 0;border-top:1px solid #f0ebe1"><b style="font-size:12px;color:#3b3328">' + E(r.name) + '</b> <span style="font-size:10.5px;color:#8a6a2b">古称「' + E(r.oldName) + '」</span><div style="font-size:11.5px;line-height:1.55;color:#5e5344">' + E(r.line) + '</div></div>').join('')) +
    card('万古编年 · 近录', annals(s).slice(-18).reverse().map(c => '<div style="padding:5px 0;border-top:1px solid #f0ebe1"><div style="font-size:10.5px;color:#968a78">' + E(c.date || ('第 ' + c.month + ' 月')) + ' · ' + E(c.category || '天下') + '</div><div style="font-size:11.5px;line-height:1.55;color:#5e5344">' + E(c.text) + '</div></div>').join('') || '<div style="font-size:12px;color:#968a78">编年尚未落笔，岁月会替你记下。</div>') +
    '</div>';
  if(window.openModal) openModal('<div class="modal-head"><h2>万古编年 · 山河志</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v5plus-modal-body">' + body + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起山河志</button></div>', false);
}

function wrapRumor(){
  if(!V3.generateRumor || V3.generateRumor.__v56) return;
  const orig = V3.generateRumor;
  const wrapped = function(s, opts){
    const r = orig.apply(this, arguments);
    try { if(r && r.text){ r.text = rumorText(s || state, r.text); r.bible = !!(s || state); } } catch(_){}
    return r;
  };
  wrapped.__v56 = true;
  V3.generateRumor = wrapped;
}
function wrapWorldInit(){
  if(!V3.ensureWorldInitialized || V3.ensureWorldInitialized.__v56) return;
  const orig = V3.ensureWorldInitialized;
  const wrapped = function(s){
    const r = orig.apply(this, arguments);
    try { const st = s || state; if(st && Array.isArray(st.rumors)) st.rumors.forEach(x => { if(x && x.text && String(x.text).indexOf('【') !== 0) x.text = rumorText(st, x.text); }); } catch(_){}
    return r;
  };
  wrapped.__v56 = true;
  V3.ensureWorldInitialized = wrapped;
}
function wrapBook(){
  if(!D || !D.pushBookEntry || D.pushBookEntry.__v56) return;
  const orig = D.pushBookEntry;
  const wrapped = function(s, entry){
    try { if(entry && s && s.created) bookText(s, entry); } catch(_){}
    return orig.apply(this, arguments);
  };
  wrapped.__v56 = true;
  D.pushBookEntry = wrapped;
}
function wrapShare(){
  const addLine = text => {
    if(!text || !state || !state.created) return text;
    const b = ensure(state);
    const line = '【' + b.era.yearName + b.era.yearNo + '年 · ' + b.era.theme + '】';
    return String(text).indexOf('【' + b.era.yearName) >= 0 ? text : text + '\n' + line;
  };
  if(window.V5Plus && typeof window.V5Plus.buildLifeShareCard === 'function' && !window.V5Plus.buildLifeShareCard.__v56){
    const orig = window.V5Plus.buildLifeShareCard;
    const wrapped = function(){ return addLine(orig.apply(this, arguments)); };
    wrapped.__v56 = true;
    window.V5Plus.buildLifeShareCard = wrapped;
  }
  if(window.V33Saga && typeof window.V33Saga.generateShareCopy === 'function' && !window.V33Saga.generateShareCopy.__v56){
    const orig = window.V33Saga.generateShareCopy;
    const wrapped = function(){ return addLine(orig.apply(this, arguments)); };
    wrapped.__v56 = true;
    window.V33Saga.generateShareCopy = wrapped;
  }
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v56]') : null;
  if(!el) return;
  const act = el.dataset.v56;
  if(act === 'openBible'){
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    openPanel();
  }
}

function boot(){
  wrapRumor();
  wrapWorldInit();
  wrapBook();
  wrapShare();
  if(window.V55Clock && typeof window.V55Clock.registerStage === 'function'){
    try { window.V55Clock.registerStage('age', function(ctx){ if(ctx && ctx.s && ctx.s.created) syncAnnals(ctx.s); }, 'v56-bible-annals'); } catch(_){}
  }
  document.addEventListener('click', handleClick, true);
}

window.V56Bible = {
  version:'7.0.0', ensure, build, derive:ensure, annals, openPanel, panelHtml:openPanel,
  npcText, rumorText, sceneText, bookText, syncAnnals, region(s,id){ const b = ensure(s); return b ? b.regions.find(r => r.id === id) || null : null; },
  faction(s,id){ const b = ensure(s); return b ? b.factions.find(f => f.id === id) || null : null; },
  myth(s,id){ const b = ensure(s); return b ? b.myths.find(m => m.id === id) || null : null; }
};
boot();
})();
