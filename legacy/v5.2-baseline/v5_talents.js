<script data-v3-module="v5_talents.js">
(function(){
'use strict';
const V3 = window.V3;
const D = window.V34Destiny || V3.destiny;
const S = window.V34Systems || V3.v4;

const TIERS = {
  '仙': {color:'#b8860b', bg:'linear-gradient(135deg,#fff8dc,#f7e3a8)', border:'#d9a828', weight:1.2, label:'仙古禁忌'},
  '帝': {color:'#9b2c1f', bg:'linear-gradient(135deg,#fff0ea,#f7d2c5)', border:'#c84a38', weight:3.5, label:'帝血神藏'},
  '圣': {color:'#6c3fa0', bg:'linear-gradient(135deg,#f6efff,#e9dcfc)', border:'#9b72d4', weight:9, label:'圣体王血'},
  '王': {color:'#265e8c', bg:'linear-gradient(135deg,#eef7ff,#d9ecfc)', border:'#5b97c9', weight:21, label:'王侯灵骨'},
  '灵': {color:'#2d6e54', bg:'linear-gradient(135deg,#f0fbf5,#dcf3e8)', border:'#63a88b', weight:32, label:'灵韵天成'},
  '凡': {color:'#6d6457', bg:'#f8f5ee', border:'#cfc5b5', weight:33.3, label:'凡骨微光'}
};

const TALENTS_V5 = [
  {id:'sheng_ti', name:'荒古圣体', tier:'帝', glyph:'圣', tags:['shenti','sheng_ti','body'], desc:'金色气血如瀚海奔腾，号称肉身成圣、可叫板大帝的旷世体质。气血上限与近战伤害暴涨，修为每进一层皆淬炼金色血气。', pass:{hp:240, atk:22, huntDmg:1.28, lifeYears:35, injuryRate:0.65}, awakenTo:'sheng_ti_full', awakenHint:'修为达金丹（境界3）且阅历达 15 折，可于天赋面板举行「金色苦海觉醒」。'},
  {id:'sheng_ti_full', name:'圣体大成 · 金色苦海', tier:'仙', glyph:'穹', tags:['shenti','sheng_ti','body'], desc:'荒古圣体全面觉醒，金色气血冲霄而起，异象「仙王临九天」护体！近战碾压同阶，寿元远超凡俗。', hidden:true, pass:{hp:900, atk:85, huntDmg:1.75, dmgTaken:0.7, lifeYears:180, lifesteal:0.1, curseResist:0.6}, quote:'我为圣体，当镇压世间一切敌。'},
  {id:'tuntian_zhang', name:'吞噬蜕变 · 万灵归墟', tier:'仙', glyph:'墟', tags:['shenti','demon','body','devour'], desc:'吞天魔体褪去凡壳，化作一方归墟黑洞。万灵精气、道伤与诅咒皆可吞噬，但每一次蜕变都会在道心上留下一道魔痕。', hidden:true, pass:{hp:520, atk:64, huntDmg:1.62, lifesteal:0.16, qiBonus:0.28, lifeYears:70}, quote:'吞尽万灵非我愿，只因大道不肯留一线。'},
  {id:'dao_tai_alt', name:'另类成道 · 红尘道胎', tier:'仙', glyph:'尘', tags:['shenti','dao','alt'], desc:'不循帝经旧路，以自身红尘因果另辟道途。破境、悟性与寿元皆不受常理束缚，岔路与回响亦会反过来滋养道行。', hidden:true, pass:{qiBonus:0.34, breakBonus:0.14, insightGain:1.75, lifeYears:95, hp:160, atk:32}, quote:'前人无路处，我以众生灯火开一道门。'},
  {id:'hundun_wuji', name:'混沌无极 · 万法归一', tier:'仙', glyph:'极', tags:['shenti','hundun','alt'], desc:'混沌道胎返本归元，万法在体内归于无极。修为、破境与抗劫能力全面跃升，但需要以漫长岁月慢慢温养。', hidden:true, pass:{qiBonus:0.5, breakBonus:0.16, lifeYears:140, hp:260, atk:38, curseResist:0.55}, quote:'无极之外，仍有一念未生。'},
  {id:'zhizun_gu', name:'天生至尊骨', tier:'帝', glyph:'骨', tags:['gugu','zhizun','bone'], desc:'胸口天生一块晶莹至尊骨，内藏无上原始宝术符文。破境悟性极高，可参悟骨文宝术，但也容易引来觊觎夺骨之祸。', pass:{breakBonus:0.09, qiBonus:0.2, insightGain:1.45, atk:18, djGain:1.3}, special:'bone'},
  {id:'zhizun_nirvana', name:'涅槃至尊骨 · 轮回重光', tier:'仙', glyph:'涅', tags:['gugu','zhizun','bone'], desc:'破而后立的至尊骨，褪去凡胎后的血与骨。其上古文繁复如星空，自带涅槃真力，被夺走的终将以更强姿态归来。', hidden:true, pass:{breakBonus:0.16, qiBonus:0.35, insightGain:1.8, atk:55, hp:260, lifeYears:90, djGain:1.6, lifesteal:0.1}, quote:'失去的我必亲手拿回，埋下的因果终由我清算。'},
  {id:'chongtong', name:'重瞳者', tier:'帝', glyph:'瞳', tags:['gugu','chongtong','eye'], desc:'一目双瞳，眸中开阖间可看破万物破绽与气机流转。古之圣人异相，斗妖可看穿蓄势杀招，赌源鉴宝百无一失。', pass:{critBonus:0.14, dodgeBonus:0.12, breakBonus:0.06, insightGain:1.5, sourceBonus:0.35}, special:'eye'},
  {id:'tianhuo_dao', name:'天火道胎', tier:'圣', glyph:'炎', tags:['shenti','fire'], desc:'天生亲近天下神火，体内孕有太阳火精。炼丹火候信手拈来，火属宝术威力倍增。', pass:{alchBonus:22, alchYield:1.35, alchSafe:0.35, huntDmg:1.15, atk:12}},
  {id:'hundun_tai', name:'混沌道胎', tier:'仙', glyph:'沌', tags:['shenti','hundun'], desc:'万法未分之前的混沌气机在体内流转，万邪不侵、万法皆通。修炼速度、破境与寿元皆凌驾常理。', pass:{qiBonus:0.45, breakBonus:0.12, lifeYears:120, hp:200, atk:30, curseResist:0.5, insightGain:1.4}},
  {id:'dao_tai', name:'先天道胎', tier:'圣', glyph:'道', tags:['shenti','dao'], desc:'近道之体，呼吸间便与天地大道共鸣。修炼如饮水，坐忘悟道时悟性一日千里。', pass:{qiBonus:0.3, breakBonus:0.1, insightGain:1.6, lifeYears:40}},
  {id:'tuntian_mo', name:'吞天魔体', tier:'帝', glyph:'吞', tags:['shenti','demon','body'], desc:'可吞噬万物精气化为己用的霸道魔体，猎杀强敌即可掠夺气血与本源，但魔性也会加深心魔。', pass:{huntDmg:1.35, lifesteal:0.15, atk:28, qiBonus:0.15, injuryRate:0.85}},
  {id:'fenghuang', name:'凤凰不死真血', tier:'帝', glyph:'凤', tags:['blood','nirvana'], desc:'太古神禽凤凰的一缕本命真血。浴火重生：一世之中遭遇致命重伤时自动涅槃一次（恢复大量气血与寿元）。', pass:{hp:120, atk:14, lifeYears:50, alchBonus:8}, special:'phoenix'},
  {id:'taiyang_ti', name:'太阳神体', tier:'圣', glyph:'阳', tags:['shenti','fire'], desc:'体内孕有一轮大日，至阳至刚。邪祟不近，修炼与斗妖始终气势如虹。', pass:{qiBonus:0.18, atk:20, hp:100, huntDmg:1.18, curseResist:0.4}},
  {id:'taiyin_ti', name:'太阴神体', tier:'圣', glyph:'月', tags:['shenti','ice'], desc:'广寒月华所钟，清冷出尘。心魔不生，灵力绵长，守御无双。', pass:{qiBonus:0.16, hp:150, def:12, dmgTaken:0.8, breakBonus:0.08}},
  {id:'cangtian_baxue', name:'苍天霸血', tier:'圣', glyph:'霸', tags:['blood','body'], desc:'血脉如紫金浇筑，一怒而诸侯惧。越战越勇，战斗伤害与暴击惊人。', pass:{atk:26, critBonus:0.12, huntDmg:1.25, hp:90}},
  {id:'jingang', name:'金刚不坏琉璃身', tier:'王', glyph:'刚', tags:['body'], desc:'骨如精钢、血肉似琉璃。极难受伤，每次重伤大半年内可凭自身血气硬抗一次致命伤。', pass:{hp:180, def:14, dmgTaken:0.82, injuryRate:0.55}, special:'guard'},
  {id:'jiuyang', name:'九阳神脉', tier:'王', glyph:'九', tags:['blood','fire'], desc:'九条阳脉奔流不息，气血旺盛得惊人，暗伤恢复极快，修炼根基稳固。', pass:{hp:120, qiBonus:0.12, injuryRate:0.5, lifeYears:25}},
  {id:'jianxin', name:'剑心通明', tier:'圣', glyph:'剑', tags:['dao','sword'], desc:'一颗纯粹剑心不容半点尘埃，天生为剑而生。破境心魔难侵，战斗暴击凌厉。', pass:{critBonus:0.12, breakBonus:0.08, atk:20, insightGain:1.25}},
  {id:'danxin', name:'丹道圣手', tier:'圣', glyph:'丹', tags:['craft','alch'], desc:'十指天生带药香，辨药控火如有神助。开炉炼丹几乎不炸炉，成丹数量与极品率极高。', pass:{alchBonus:30, alchSafe:0.65, alchYield:1.5, farm:1.2}},
  {id:'yaoLingTong', name:'百草灵瞳', tier:'灵', glyph:'草', tags:['craft'], desc:'双目能透视草木药性，入山采药、灵田种植总能满载而归。', pass:{farm:1.45, alchBonus:10, insightGain:1.15}},
  {id:'linglong_qi', name:'玲珑七窍心', tier:'王', glyph:'心', tags:['dao'], desc:'心思剔透，悟性非凡，他人看不透的功法奥妙在你眼中一目了然。', pass:{insightGain:1.5, breakBonus:0.06, qiBonus:0.1}},
  {id:'tianji_xuan', name:'天机神算', tier:'王', glyph:'卦', tags:['fate'], desc:'可窥一丝天机运转，逢凶化吉、趋利避害，跑商买卖与命盘星象皆有妙处。', pass:{tradeBonus:0.1, breakBonus:0.05, sourceBonus:0.12, injuryRate:0.8}},
  {id:'caishen', name:'聚宝金蟾命', tier:'王', glyph:'财', tags:['fate','wealth'], desc:'天生财帛宫发光，低买高卖手到擒来，开局与历险灵石收益丰厚。', pass:{tradeBonus:0.16, sourceBonus:0.2}},
  {id:'duanshi', name:'源天神眼', tier:'圣', glyph:'源', tags:['fate','eye'], desc:'古籍所载源天师一脉的绝世瞳术，能透视石皮之下神源与生机，切石暴富与避邪圣物。', pass:{sourceBonus:0.55, tradeBonus:0.08, breakBonus:0.04}, special:'eye'},
  {id:'xingchen_ti', name:'星辰战体', tier:'王', glyph:'星', tags:['shenti','star'], desc:'引周天星辰之力淬体，星空下修炼事半功倍，肉身日益强横。', pass:{qiBonus:0.15, hp:80, atk:12, lifeYears:15}},
  {id:'leiling', name:'雷霆战血', tier:'王', glyph:'雷', tags:['blood'], desc:'血脉中流淌紫霄神雷，爆发力恐怖，攻伐猛烈。', pass:{atk:22, critBonus:0.1, huntDmg:1.2}},
  {id:'shouyuan', name:'长春神木命格', tier:'灵', glyph:'椿', tags:['life'], desc:'命盘带一丝青木长生之气，虽不增战力，却让你生来就比旁人多几十年春秋去慢慢试错。', pass:{lifeYears:45, hp:60, injuryRate:0.85}},
  {id:'kunpeng', name:'鲲鹏灵骨', tier:'王', glyph:'鹏', tags:['bone'], desc:'脊骨如鲲鹏展翅，身法轻灵飘逸，战场之上行踪难测。', pass:{dodgeBonus:0.12, atk:10, qiBonus:0.12}},
  {id:'qishi_bisheng', name:'七窍通玄骨', tier:'灵', glyph:'玄', tags:['bone'], desc:'骨相清奇，灵气入体毫无滞涩。', pass:{qiBonus:0.12, breakBonus:0.04, insightGain:1.15}},
  {id:'wuxing', name:'五行均衡道体', tier:'灵', glyph:'行', tags:['shenti'], desc:'金木水火土五行俱全且相生相克，修炼平稳厚重。', pass:{qiBonus:0.1, hp:50, def:5, breakBonus:0.03}},
  {id:'shixian_su', name:'轮回宿慧', tier:'圣', glyph:'宿', tags:['fate','reborn'], desc:'似是活过一世的大能转世，带着朦胧的前世记忆降生。开局悟性极高，命途多折时总能提前避开暗礁。', pass:{breakBonus:0.08, insightGain:1.4, lifeYears:20, injuryRate:0.8}},
  {id:'nuli_fate', name:'逆天命格 · 我命由我', tier:'王', glyph:'逆', tags:['fate'], desc:'最不信命的一群人里走出来的命格：越是绝境，越能爆发出惊人意志。寿元紧迫时修炼反而更快。', pass:{breakBonus:0.05, huntDmg:1.1, lifeYears:-8}},
  {id:'jidi_dao', name:'极道神骨', tier:'圣', glyph:'极', tags:['bone','body'], desc:'骨骼蕴含着一丝极道帝纹，最适合温养极道神兵。铸兵与斗妖威能大增。', pass:{atk:24, hp:110, huntDmg:1.2}},
  {id:'fan_gu', name:'平凡道骨', tier:'凡', glyph:'凡', tags:['bone'], desc:'千千万万凡人中的一副普通骨相，胜在踏实本分，修行从不多生幺蛾子。', pass:{qiBonus:0.03}},
  {id:'liuxiang', name:'勤能补拙', tier:'凡', glyph:'勤', tags:['life'], desc:'天资平平，却胜在勤勉自律。修炼效率比常人略稳。', pass:{qiBonus:0.06, injuryRate:0.7}},
  {id:'chibai', name:'赤子丹心', tier:'灵', glyph:'赤', tags:['dao'], desc:'心性纯良少杂念，心魔增长缓慢，炼气归元安稳。', pass:{qiBonus:0.08, breakBonus:0.03, injuryRate:0.8}},
  {id:'fuqi', name:'洪福齐天', tier:'灵', glyph:'福', tags:['fate'], desc:'走在路上都能捡到灵石袋子的小福星。寻宝、赌源、跑商都有些小运气。', pass:{tradeBonus:0.06, sourceBonus:0.15, alchSafe:0.15}}
];
const T_MAP = {};
TALENTS_V5.forEach(t => T_MAP[t.id] = t);

function ownedList(s){
  s = s || state;
  return (s && Array.isArray(s.talentsV5)) ? s.talentsV5 : [];
}
function has(s, id){ return ownedList(s).indexOf(id) >= 0; }
function hasTag(s, tag){
  s = s || state;
  if(ownedList(s).some(id => (T_MAP[id]?.tags||[]).includes(tag))) return true;
  const builds = (s && s.talentBuild) || {};
  return Object.values(builds).some(b => b && Array.isArray(b.tags) && b.tags.includes(tag));
}
function masteryEntry(s, id){
  s.talentMastery = s.talentMastery || {};
  if(!s.talentMastery[id]) s.talentMastery[id] = {lv:1, exp:0};
  return s.talentMastery[id];
}
function scaleOf(s, id){
  const m = (s.talentMastery && s.talentMastery[id]) || {lv:1};
  const refine = (s.talentRefinement && s.talentRefinement[id]) || 0;
  const built = s.talentBuild && s.talentBuild[id] ? 0.14 : 0;
  return 1 + Math.max(0, (m.lv||1) - 1) * 0.16 + refine * 0.06 + built;
}
const SYNERGY_RULES = [
  {id:'body_fire', name:'气血烘炉', kind:'synergy', need:['body','fire'], desc:'肉身气血与神火相济，攻伐、斗妖与丹火皆受淬炼。', mods:{atk:12, huntDmg:0.08, alchBonus:8}},
  {id:'eye_fate', name:'天机神瞳', kind:'synergy', need:['eye','fate'], desc:'看破气机流转，又能窥见一线天机，切源与斗妖更易抓住破绽。', mods:{critBonus:0.05, sourceBonus:0.12, insightGain:0.08}},
  {id:'blood_body', name:'真血淬体', kind:'synergy', need:['blood','body'], desc:'宝血与肉身共鸣，气血绵长，斗战中越战越稳。', mods:{hp:40, lifesteal:0.03, injuryRate:-0.08}},
  {id:'life_craft', name:'百草长春', kind:'synergy', need:['life','craft'], desc:'草木生机与百艺相合，灵田与寿元皆得滋养。', mods:{lifeYears:6, farm:0.1, alchBonus:6}},
  {id:'reborn_fate', name:'宿慧知命', kind:'synergy', need:['reborn','fate'], desc:'前世残忆与天机互相印证，破境与悟性更胜一筹。', mods:{breakBonus:0.04, insightGain:0.12}},
  {id:'dao_demon', name:'道魔相冲', kind:'conflict', need:['dao','demon'], desc:'道心与魔念彼此撕扯，破境与修炼皆受牵制。', mods:{breakBonus:-0.05, qiBonus:-0.06}},
  {id:'body_demon', name:'血魔反噬', kind:'conflict', need:['body','demon'], desc:'肉身越强，吞噬魔念越盛，修为精进会被分去一部分。', mods:{qiBonus:-0.04, atk:-4}}
];
function activeTags(s){
  const tags = new Set();
  ownedList(s).forEach(id => (T_MAP[id]?.tags||[]).forEach(t => tags.add(t)));
  const builds = (s && s.talentBuild) || {};
  Object.values(builds).forEach(b => (b && b.tags || []).forEach(t => tags.add(t)));
  return tags;
}
function synergyReport(s){
  s = s || state;
  const tags = activeTags(s);
  const active = SYNERGY_RULES.filter(r => r.need.every(t => tags.has(t)));
  return {tags:Array.from(tags), active, synergies:active.filter(r=>r.kind==='synergy'), conflicts:active.filter(r=>r.kind==='conflict')};
}
function val(s, key){
  s = s || state;
  if(!s) return 0;
  let sum = 0;
  for(const id of ownedList(s)){
    const t = T_MAP[id]; if(!t || !t.pass || t.pass[key] === undefined) continue;
    sum += t.pass[key] * scaleOf(s, id);
  }
  for(const r of synergyReport(s).active){
    if(r.mods && r.mods[key] !== undefined) sum += r.mods[key];
  }
  return sum;
}
function mult(s, key){
  if(key === 'qiMult') return 1 + val(s, 'qiBonus');
  if(key === 'cult') return 1 + val(s, 'qiBonus');
  const tVal = val(s, key);
  if(key === 'injuryRate' || key === 'dmgTaken'){
    let prod = 1;
    for(const id of ownedList(s || state)){
      const t = T_MAP[id]; if(t && t.pass && t.pass[key] !== undefined) prod *= Math.pow(t.pass[key], scaleOf(s||state, id));
    }
    return prod;
  }
  return 1 + (tVal || 0);
}
function curseResist(s){ return Math.min(0.85, val(s || state, 'curseResist')); }

function getAwakenPaths(s, id){
  s = s || state;
  const t = T_MAP[id];
  if(!t || t.hidden) return [];
  const tags = t.tags || [];
  const m = masteryEntry(s, id);
  const mastered = (m.lv || 1) >= 2 || (m.exp || 0) >= 60;
  const bookCount = (s.mingTu && s.mingTu.book ? s.mingTu.book.length : 0);
  const out = [];
  const add = (branchId, name, target, desc, tagsAdd, req) => {
    req = req || {};
    const realmMin = req.realmMin !== undefined ? req.realmMin : 2;
    const stones = req.stones !== undefined ? req.stones : 180;
    const months = req.months !== undefined ? req.months : 2;
    const heart = req.heart || 0;
    const already = (s.talentBuild && s.talentBuild[id]) || (target && has(s, target));
    let reason = '';
    if(already) reason = '此路已觉醒';
    else if((s.realm || 0) < realmMin) reason = `需修为达境界 ${realmMin}`;
    else if(req.books && bookCount < req.books) reason = `需命途手札 ${req.books} 折`;
    else if(req.mastered !== false && !mastered) reason = '需天赋熟练 Lv.2 或本源阅历 60';
    else if((s.stones || 0) < stones) reason = `需灵石 ${stones}`;
    out.push({branchId, name, target:target || null, desc, tags:tagsAdd || [], realmMin, stones, months, heart, can:!reason, reason});
  };
  if(id === 'sheng_ti') add('sheng_ti_full', '圣体大成 · 金色苦海', 'sheng_ti_full', '以金色苦海洗尽凡血，觉醒仙王临九天异象。', ['body','sheng_ti'], {realmMin:3, books:15, mastered:false, stones:500, months:6});
  if(id === 'zhizun_gu') add('zhizun_nirvana', '涅槃至尊骨 · 轮回重光', 'zhizun_nirvana', '破而后立，让至尊骨在涅槃真火中重铸。', ['gugu','bone'], {realmMin:3, books:15, mastered:false, stones:500, months:6});
  if(tags.includes('body') && id !== 'sheng_ti') add('body_awaken', '圣体大成 · 肉身证道', tags.includes('shenti') ? 'sheng_ti_full' : null, '以肉身气血反哺道基，走一条肉身成圣的路。', ['body_awaken'], {realmMin:2, stones:220, months:2, heart:3});
  if(tags.includes('demon')) add('devour_awaken', '吞噬蜕变 · 万灵归墟', 'tuntian_zhang', '放开吞噬本能，以万物精气补全自身，代价是心魔滋长。', ['devour'], {realmMin:3, books:10, stones:360, months:4, heart:8});
  if(tags.includes('dao') || tags.includes('fate') || tags.includes('eye')) add('alt_awaken', '另类成道 · 红尘道胎', id === 'dao_tai' ? 'dao_tai_alt' : null, '不走前人旧路，以自己的因果与见闻另开道途。', ['alt'], {realmMin:2, stones:260, months:3});
  if(tags.includes('hundun')) add('hundun_awaken', '混沌无极 · 万法归一', 'hundun_wuji', '让混沌气机归于无极，万法不侵。', ['alt','hundun'], {realmMin:3, books:10, stones:420, months:4});
  if(!out.length) add('alt_awaken', '另类成道 · 红尘道胎', null, '以自身经历补全天赋，走一条不循旧例的道。', ['alt'], {realmMin:2, stones:180, months:2});
  return out;
}

function awakenBranch(id, branchId){
  if(!guardAliveV5()) return {ok:false, text:'当前无法觉醒'};
  if(!has(state, id)) return {ok:false, text:'尚未拥有此天赋'};
  const path = getAwakenPaths(state, id).find(p => p.branchId === branchId);
  if(!path) return {ok:false, text:'没有这条觉醒分支'};
  if(!path.can) return {ok:false, text:path.reason || '条件不足'};
  state.stones -= path.stones;
  passMonthsSafe(path.months, '天赋觉醒·' + path.name);
  if(state.mortalDead) return {ok:false, died:true, text:'觉醒耗尽了最后一缕命火……'};
  if(path.heart) state.heartDemon = Math.min(100, (state.heartDemon || 0) + path.heart);
  state.talentBuild = state.talentBuild || {};
  const rec = {branchId:path.branchId, name:path.name, target:path.target || null, tags:path.tags || [], at:state.worldMonths || 1, months:path.months};
  state.talentBuild[id] = rec;
  const gains = [`灵石 -${path.stones}`, `耗时 ${path.months} 月`];
  if(path.target){
    state.talentsV5 = (state.talentsV5 || []).filter(x => x !== id).concat(path.target);
    state.talentBuild[path.target] = rec;
    delete state.talentMastery[id];
    masteryEntry(state, path.target).lv = 1;
    gains.push('觉醒为「' + (T_MAP[path.target]?.name || path.name) + '」');
  }else{
    state.permaHp = (state.permaHp || 0) + 40;
    state.permaAtk = (state.permaAtk || 0) + 6;
    gains.push('永久攻击 +6，气血上限 +40', '天赋加成随觉醒提升');
  }
  if(path.heart) gains.push('心魔 +' + path.heart);
  gainMastery(state, 25);
  if(!state.talentBook) state.talentBook = [];
  state.talentBook.unshift({id:path.target || id, via:'觉醒·' + path.name, month:state.worldMonths || 1, age:Math.floor((state.ageMonths || 0) / 12)});
  state.talentBook = state.talentBook.slice(0, 40);
  const text = `你以 ${path.months} 月光阴与 ${path.stones} 灵石为引，推动「${T_MAP[id]?.name || id}」走向【${path.name}】。\n\n${path.desc}${path.heart ? `\n\n道途从不白白馈赠力量，你的心魔因此增长了 ${path.heart}。` : ''}`;
  try { D.pushBookEntry(state, {type:'awaken', title:'天赋觉醒 · ' + path.name, choice:`${T_MAP[id]?.name || id} → ${path.name}`, text, summary:path.desc}); } catch(_){}
  saveSafe(); soundSafe('awaken');
  return {ok:true, title:'天赋觉醒 · ' + path.name, text, gains, path};
}

function refineTalent(id){
  if(!guardAliveV5()) return {ok:false, text:'当前无法洗练'};
  if(!has(state, id)) return {ok:false, text:'尚未拥有此天赋'};
  state.talentRefinement = state.talentRefinement || {};
  const cur = state.talentRefinement[id] || 0;
  if(cur >= 3) return {ok:false, text:'此天赋已洗练至三重圆满'};
  const cost = 100 + cur * 60;
  if(state.stones < cost) return {ok:false, text:`洗练需 ${cost} 灵石`};
  state.stones -= cost;
  state.heartDemon = Math.min(100, (state.heartDemon || 0) + 4);
  state.talentRefinement[id] = cur + 1;
  passMonthsSafe(1, '后天洗练天赋');
  if(state.mortalDead) return {ok:false, died:true, text:'洗练时心神失守，命火熄灭了……'};
  gainMastery(state, 18);
  const t = T_MAP[id];
  const text = `你以 ${cost} 灵石购置洗髓灵液，闭目运转真元洗练「${t ? t.name : id}」。整整一月，经脉中排出许多灰黑杂质，天赋本源更加澄澈（洗练 ${cur + 1}/3，全部加成额外 +6%）。\n\n洗练并非无代价：心魔 +4，且每次洗练耗费的灵石都会递增。`;
  try { D.pushBookEntry(state, {type:'awaken', title:'后天洗练 · ' + (t ? t.name : id), choice:`第 ${cur + 1} 重洗练`, text, summary:'天赋加成提升，心魔增长'}); } catch(_){}
  saveSafe(); soundSafe('success');
  return {ok:true, title:'后天洗练', text, gains:[`灵石 -${cost}`, '心魔 +4', '天赋洗练 +1']};
}

/* 接入底层属性计算：window.stats 与词法 stats 双绑定 */
(function bindStats(){
  const orig = window.stats || (typeof stats === 'function' ? stats : null);
  if(!orig || orig.__v5Wrapped) return;
  const wrapped = function(s){
    const out = orig(s);
    const target = s || (typeof state !== 'undefined' ? state : null);
    if(target && target.created && Array.isArray(target.talentsV5) && target.talentsV5.length){
      out.atk = Math.max(1, Math.round(out.atk * (1 + val(target,'atkPct')) + val(target,'atk')));
      out.maxHp = Math.max(10, Math.round(out.maxHp + val(target,'hp')));
      out.maxMp = Math.max(10, Math.round(out.maxMp * (1 + (val(target,'mpBonus')||0))));
      out.def = Math.max(0, Math.round(out.def + val(target,'def')));
      out.crit = Math.min(0.85, out.crit + val(target,'critBonus'));
      out.qiMult = out.qiMult * mult(target, 'qiMult');
      out.power = Math.round(out.atk * 2.5 + out.def * 2 + out.maxHp * 0.35 + out.maxMp * 0.12);
    }
    return out;
  };
  wrapped.__v5Wrapped = true;
  window.stats = wrapped;
  try { stats = wrapped; } catch(_){}
})();

function rollTalents(count, opts){
  opts = opts || {};
  count = count || 3;
  const out = [];
  for(let k=0;k<count;k++){
    const weighted = [];
    for(const t of TALENTS_V5){
      if(t.hidden || out.some(x=>x.id===t.id)) continue;
      let w = (TIERS[t.tier]||TIERS['凡']).weight;
      if(opts.boostHigh && (t.tier==='仙'||t.tier==='帝'||t.tier==='圣')) w *= 2.5;
      for(let i=0;i<Math.round(w*2);i++) weighted.push(t);
    }
    const pick = weighted[Math.floor(Math.random()*weighted.length)];
    out.push(pick);
  }
  // 开局保底：首批至少一枚「王」及以上，让每位玩家开局都有构筑期待
  if(opts.guaranteeGood && !out.some(t=>['仙','帝','圣','王'].includes(t.tier))){
    const good = TALENTS_V5.filter(t=>!t.hidden && ['王','圣'].includes(t.tier) && !out.some(o=>o.id===t.id));
    out[out.length-1] = good[Math.floor(Math.random()*good.length)];
  }
  return out;
}

function grantTalent(s, id, via){
  s = s || state;
  if(!T_MAP[id]) return false;
  s.talentsV5 = Array.isArray(s.talentsV5) ? s.talentsV5 : [];
  if(s.talentsV5.includes(id)){
    const me = masteryEntry(s, id); me.exp = (me.exp||0) + 40;
    levelCheck(s, id);
    return 'repeat';
  }
  s.talentsV5.push(id);
  masteryEntry(s, id);
  if(!s.talentBook) s.talentBook = [];
  s.talentBook.unshift({id, via:via||'先天觉醒', month:s.worldMonths||1, age:Math.floor((s.ageMonths||0)/12)});
  s.talentBook = s.talentBook.slice(0, 40);
  const st = stats(); s.hp = st.maxHp; s.mp = st.maxMp;
  return true;
}

function levelCheck(s, id){
  const m = masteryEntry(s, id);
  const need = m.lv * 60;
  if(m.exp >= need && m.lv < 5){
    m.exp -= need; m.lv++;
    return m.lv;
  }
  return 0;
}

function gainMastery(s, amount){
  s = s || state;
  const ups = [];
  for(const id of ownedList(s)){
    const m = masteryEntry(s, id);
    m.exp = (m.exp||0) + Math.max(1, Math.round(amount));
    const lv = levelCheck(s, id);
    if(lv) ups.push(T_MAP[id].name + ' Lv.' + lv);
  }
  return ups;
}

function awakenTalent(id){
  if(!guardAliveV5()) return {ok:false, text:'当前无法觉醒'};
  if(!has(state, id)) return {ok:false, text:'尚未拥有此天赋'};
  const t = T_MAP[id];
  const m = masteryEntry(state, id);
  const nextLvCost = m.lv * 50;
  if(id === 'sheng_ti' && t.awakenTo){
    if(state.realm < 3 || (state.mingTu?.book||[]).length < 15) return {ok:false, text:'荒古圣体苦海难开：需修至【金丹期】且命途手札达 15 折（当前 ' + E_realm(state.realm) + '、' + (state.mingTu?.book||[]).length + ' 折）'};
    if(state.talentsV5.includes(t.awakenTo)) return {ok:false, text:'圣体早已觉醒大成'};
    const costM = 6, costStones = 500;
    if(state.stones < costStones) return {ok:false, text:'觉醒需筹备源石灵药共 500 灵石（当前 ' + state.stones + '）'};
    state.stones -= costStones;
    passMonthsSafe(costM, '金色苦海觉醒');
    if(state.mortalDead) return {ok:false, died:true, text:'金色苦海大浪淘沙，却没能撑过最后一线生机……'};
    state.talentsV5 = state.talentsV5.filter(x=>x!==id).concat(t.awakenTo);
    delete state.talentMastery[id];
    masteryEntry(state, t.awakenTo).lv = 1;
    state.permaHp = (state.permaHp||0) + 200;
    saveSafe(); soundSafe('break');
    const text = `你引动积攒已久的本源精气冲击金色苦海！刹那间，天地灵气化作肉眼可见的金色狂潮灌入天灵盖，你的血液一滴接一滴化作璀璨赤金，轰鸣声如江海倒悬！\n\n「轰——」异象自生，一轮仙王虚影在你身后苦海之上缓缓睁眼！\n\n【荒古圣体】彻底觉醒，蜕变为【圣体大成 · 金色苦海】！你的气血、攻击、寿元与斗战能力发生了脱胎换骨的飞跃！`;
    try { D.pushBookEntry(state, {type:'awaken', title:'圣体觉醒 · 金色苦海', choice:'以金丹本源冲开苦海', text, summary:'荒古圣体觉醒大成！'}); } catch(_){}
    return {ok:true, text, title:'荒古圣体 · 觉醒大成'};
  }
  if(id === 'zhizun_gu' && t.awakenTo){
    return {ok:false, text:'至尊骨的涅槃需亲历「至尊骨劫」或挖骨重生的生死劫缘才能触发（可在命途中寻找相关剧情，或先提升熟练度）'};
  }
  const stonesCost = 80 * m.lv, monthsCost = 1;
  if(state.stones < stonesCost) return {ok:false, text:'温养本源需 ' + stonesCost + ' 灵石购置灵药淬骨'};
  state.stones -= stonesCost;
  m.exp = (m.exp||0) + 45 * m.lv;
  const lv = levelCheck(state, id);
  passMonthsSafe(monthsCost, '温养先天本源');
  if(state.mortalDead) return {ok:false, died:true, text:'温养本源时耗费心神过度，油尽灯枯……'};
  saveSafe(); soundSafe('success');
  return {ok:true, text:`你用灵药化开一缕本源精华，闭目引导它与「${t.name}」交融。一个月后，天赋光华更加温润凝实${lv?`，天赋熟练等级提升至 Lv.${lv}，全部加成增强 16%！`:'，本源熟练度大幅增长，距下一层更近一步。'}`, title:'天赋温养'};
}

function tryLifeSave(s, v, ctx){
  s = s || state; v = v || s.v34 || (s.v34 = {});
  v.lifeSaveMonth = v.lifeSaveMonth || -999;
  const wm = s.worldMonths || 1;
  if((hasTag(s, 'nirvana') || has(s, 'fenghuang')) && !v.phoenixUsed){
    v.phoenixUsed = true;
    s.ageMonths = Math.max(12*12, (s.ageMonths||0) - 24*12);
    s.heartDemon = Math.min(100, (s.heartDemon||0) + 10);
    return '你血脉深处那一滴凤凰真血骤然沸腾！烈焰自骨髓燃起又熄灭，死气尽数被焚成飞灰——凤凰涅槃，浴火重生！（本次免死并延寿 2 年，每世仅限一次）';
  }
  if((has(s, 'jingang') || has(s, 'jiuyang')) && wm - v.lifeSaveMonth >= 12){
    v.lifeSaveMonth = wm;
    return '千钧一发之际，你的不灭金身血气自行护住心脉！硬生生从鬼门关前挣回了一口气（每 12 个月可触发一次）';
  }
  return null;
}

function onCultivate(s, modeId, v){
  if(!s) return null;
  if(hasTag(s, 'sheng_ti') || hasTag(s, 'body')){
    s.permaHp = (s.permaHp||0) + (modeId==='surge' ? 2 : 1);
  }
  if(has(s, 'tuntian_mo') && Math.random() < 0.25){
    s.heartDemon = Math.min(100, (s.heartDemon||0) + 1);
    addQi(Math.round(qiMax()*0.015));
  }
  gainMastery(s, modeId === 'insight' ? 8 : 4);
  return null;
}

function onHuntWin(s, f, v){
  gainMastery(s, 14);
  if(has(s, 'tuntian_mo')){
    s.permaAtk = (s.permaAtk||0) + 2;
    s.permaHp = (s.permaHp||0) + 6;
    s.heartDemon = Math.min(100, (s.heartDemon||0) + 3);
    return '【吞天魔体】你吞噬了对手逸散的本源血气：永久攻击 +2、气血上限 +6（心魔 +3）！';
  }
  return null;
}

function guardAliveV5(){ return state && state.created && !(state.mortalV4 && state.mortalDead); }
function passMonthsSafe(m, r){ if(typeof D.passMonths === 'function') D.passMonths(m, r); if(state.mortalV4) D.checkV4Lifespan(false); }
function saveSafe(){ try { saveState(); } catch(_){} }
function soundSafe(k){ try { sound(k); } catch(_){} }
function E_realm(r){ return (typeof REALMS !== 'undefined' && REALMS[r]) ? REALMS[r].name : ''; }

/* 包装破境与月度流逝：大境界赐福天命点 + 心魔/诅咒演化 */
if(S && typeof S.v4PerformBreak === 'function' && !S.v4PerformBreak.__v5){
  const origBreak = S.v4PerformBreak;
  const wrappedBreak = function(strategy, opts){
    const oldRealm = state.realm;
    return Promise.resolve(origBreak(strategy, opts)).then(res => {
      if(res && res.ok !== false && state.realm > oldRealm){
        state.fatePoints = (state.fatePoints||0) + 8;
        state.v34.awakenInsight = (state.v34.awakenInsight||0) + 2;
        gainMastery(state, 25);
      }
      try { autoCheckAwaken(state); } catch(_){}
      saveSafe();
      return res;
    });
  };
  wrappedBreak.__v5 = true;
  S.v4PerformBreak = wrappedBreak;
  if(V3.v4) V3.v4.v4PerformBreak = wrappedBreak;
}

function autoCheckAwaken(s){
  const list = s.v34.autoAwakenDone = s.v34.autoAwakenDone || [];
  if(has(s, 'zhizun_gu') && s.flags && s.flags.boneReborn && !has(s, 'zhizun_nirvana')){
    s.talentsV5 = s.talentsV5.filter(x=>x!=='zhizun_gu').concat('zhizun_nirvana');
  }
  return list;
}

/* 给旧版经典剧情追加天赋专属「第四岔路」（when 仅对内存静态场景生效） */
function enrichLegacyScenes(){
  const T = (tag) => (st) => hasTag(st, tag);
  const hasT = (id) => (st) => has(st, id);
  const add = (sid, choice) => {
    const sc = D.SCENES[sid];
    if(sc && !sc.choices.some(c=>c._v5Extra)) { choice._v5Extra = true; sc.choices.push(choice); }
  };
  add('intro_rain', {
    label:'【荒古圣体 · 气血轰鸣】不走寻常路，徒手掀翻骡车、只凭气血吓退蒙面人', sub:'荒古圣体专属 · 体魄震世 · 解锁山野历练与骨文宝术线索', months:1,
    when: T('sheng_ti'),
    run(){
      D.unlockFeature('explore', '圣体气血震慑山野'); D.unlockFeature('baoshu', '徒手拆车观骨纹悟符文');
      state.permaAtk = (state.permaAtk||0) + 16;
      return {text:'你没有去捡木棍，甚至连呼吸都沉了下来。荒古圣体的气血在体内轰鸣如擂鼓，你一步踏出泥水四溅，双手扣住翻倒的骡车车轴，硬生生将千斤重的车辕掀了起来！\n\n两个蒙面人哪见过这种肉身怪物，吓得连火把都扔了，屁滚尿流地逃进山林。\n\n周丹师抱着丹炉目瞪口呆，半晌才颤巍巍指着你心口：「金色血气……你竟然是传说中的荒古圣体？！后生，你这副身子骨别浪费了，老夫把早年从一具凶兽骨上拓下来的符文拓片送你！」', gains:['永久攻击 +16'], bag:{ore:4}};
    }, next:'v5_dahuang_1'
  });
  add('intro_rain', {
    label:'【重瞳洞察】双瞳微敛看穿刀光轨迹，抬手精准接住暗器并反掷伤敌', sub:'重瞳专属 · 看破一切破绽 · 解锁悬赏与天骄线索', months:1,
    when: hasT('chongtong'),
    run(){
      D.unlockFeature('explore', '重瞳初显锋芒'); D.unlockFeature('bounty', '精准暗器技惊黑风岭');
      state.permaAtk = (state.permaAtk||0) + 10;
      return {text:'雨丝在你那双生有重瞳的眼眸里，仿佛慢了下来。黑衣人藏在袖中的飞蝗石刚脱手，你已看穿三道刁钻弧线，随手一抄尽数接住，反手三石齐发，正中两人膝弯！\n\n「双瞳……是重瞳！快走，此地有圣人苗子！」黑衣人失声惊呼，狼狈逃窜。\n\n周丹师盯着你看了半晌，郑重递来一枚玄铁令牌：「好孩子，去黑风岭找镇远镖局，凭这份眼力与准头，天下之大任你闯。」', gains:['永久攻击 +10'], bag:{ore:3}};
    }, next:'v5_dahuang_1'
  });
  add('intro_rain', {
    label:'【至尊骨符文】以胸口至尊骨共鸣神像古字，隔空定住全场兵刃', sub:'至尊骨专属 · 原始符文共鸣 · 解锁骨文宝术与命盘', months:2,
    when: T('gugu'),
    run(){
      D.unlockFeature('explore', '骨文映照古碑'); D.unlockFeature('baoshu', '至尊骨天然符文亲和');
      if(window.V34Systems) window.V34Systems.learnArt('yuanshi', '至尊骨天生符文');
      return {text:'你按在胸口，至尊骨微微发烫。下一刻，破败山神像底座上一道被香火熏黑了不知多少年的古老刻痕突然亮起！你的瞳孔中倒映出神秘符文，整间庙宇里的金铁之物——蒙面人的刀、车夫的矛、连周丹师药锄——统统悬停在半空，嗡嗡颤抖！\n\n雨夜死寂。你与那块古老刻痕之间，仿佛隔万载岁月对视了一眼。\n\n「这便是……骨文宝术的源头？」你伸出手，一道淡金色的符文种子落进了你的掌心。', gains:['习得「狻猊金刚宝术」']};
    }, next:'v5_guwen_2'
  });
  add('fox_debt_1', {
    label:'【吞天魔体】炼化铁夹煞气，收服白狐一族供你驱策', sub:'吞天魔体专属 · 掠夺与恩威并施', months:1,
    when: hasT('tuntian_mo'),
    run(){ D.unlockFeature('pet', '万灵慑服于吞天魔威'); state.heartDemon = Math.min(100, (state.heartDemon||0)+8); return {text:'你屈指一弹，捕兽夹上的千年寒铁煞气被吞天魔体强行抽出炼化！白狐感受到你体内那股令百兽战栗的魔血威压，温顺地匍匐在你脚边，发出臣服的低鸣。山中群狐也纷纷衔来灵果灵药堆在你脚下。力量换来的臣服同样牢固，只是阿白看你的眼神里，多了一丝敬畏与小心。', gains:['心魔 +8'], bag:{herb:6, blood:2}}; },
    next:null
  });
  add('blind_fate_1', {
    label:'【轮回宿慧】报出老瞎子三十年前那桩旧事，换来他压箱底的真传', sub:'轮回宿慧专属 · 一语道破天机', months:1,
    when: hasT('reborn') || hasT('fate'),
    run(){ D.unlockFeature('ming', '以天机互换结下师徒缘'); D.ensureStoryNpc('blind').favor = 70; state.flags.knowBurnLife = true; return {text:'你看着陈半瞎，淡淡说出他年轻时替一位圣人批命反遭天谴、瞎了双眼的隐秘。老瞎子手里的龟壳「啪嗒」一声掉在地上，浑身发抖：「你……你究竟是谁？！」他死死拉住你，把毕生心血凝成的「天机改命诀」和一张古星盘图谱双手奉上。这一夜，你们从子时聊到鸡鸣。', gains:['陈半瞎好感 +50', '习得禁术线索'], bag:{jade:2}}; },
    next:'longevity_tomb_1'
  });
  add('longevity_tomb_1', {
    label:'【凤凰真血】以指尖一滴不死真血浇在枯木药王根上', sub:'凤凰真血专属 · 以血换万古药根', months:2,
    when: T('nirvana'),
    run(){ D.unlockFeature('exploreSecret', '以神血唤醒古药王'); return {text:'你划破指尖，一滴带着淡金色火苗的凤凰真血滴入枯死万年的药王根须中。仅仅三息，赤色根须如同活了过来，疯狂抽枝发芽，一朵散发着浓郁生命气息的九叶灵芝在废墟中央绽放！守墓残魂发出不敢置信的嘶吼：「不死神药……你体内竟有不死神禽的血！」你小心收起这株足以让圣主疯狂的绝世灵药。', lifeYearsNow:35, bag:{blood:6, jade:4}}; },
    next:null
  });
}
enrichLegacyScenes();

window.V5Talents = {
  TIERS, TALENTS_V5, T_MAP,
  has, hasTag, ownedList, val, mult, curseResist, scaleOf, masteryEntry,
  rollTalents, grantTalent, awakenTalent, gainMastery, tryLifeSave, onCultivate, onHuntWin, levelCheck,
  SYNERGY_RULES, synergyReport, getAwakenPaths, awakenBranch, refineTalent
};
})();
</script>
