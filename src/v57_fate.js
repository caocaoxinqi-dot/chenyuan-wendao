(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = window.V34Destiny || V3.destiny;

function h01(s, key){
  const str = String((s && s.worldSeed) || 'seed') + '|v57fate|' + String(key || '');
  let h = 2166136261;
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function round(n){ return Math.round(Number(n) * 10) / 10; }
function fill(tpl, vars){ return String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => vars[k] == null ? m : vars[k]); }

const INNATE = [
  {id:'lamp', name:'灯下守夜人', code:'heart', effectText:'心魔月减 1',
    verdict:'{myth}的余光落在灯芯上；你信{region}的旧路，也信晚归的人值得一盏灯。'},
  {id:'ferry', name:'渡口问路人', code:'travel', effectText:'远行耗时 -5%',
    verdict:'{myth}的潮声催你问路；{faction}的渡船与旧约都记得你的名字。'},
  {id:'herb', name:'药圃听雨人', code:'heart', effectText:'心魔月减 1',
    verdict:'你听得懂{region}的雨落在草叶上的轻重，也记得{faction}炉火里那一点苦香。'},
  {id:'sword', name:'青荒问剑客', code:'travel', effectText:'远行耗时 -5%',
    verdict:'{myth}的断锋在梦里作响；你往{region}去时，脚步总比旁人先一步。'},
  {id:'tide', name:'归墟守潮人', code:'travel', effectText:'远行耗时 -5%',
    verdict:'潮退时你认得{myth}留下的盐痕，{faction}的旧契也愿为你让开一寸水路。'},
  {id:'scribe', name:'市井记事人', code:'heart', effectText:'心魔月减 1',
    verdict:'你把{region}的旧称写进随身册，{faction}的浮沉在你笔下只剩几行清醒。'}
];
const ACQUIRED = [
  {id:'ember_watch', name:'守灯成契', code:'heart', effectText:'心魔月减 1',
    verdict:'你替别人留过的灯，被{myth}记成一笔不催不讨的旧账。'},
  {id:'road_oath', name:'问路有应', code:'travel', effectText:'远行耗时 -5%',
    verdict:'{faction}的门槛没有拦住你；每一次问路，都让{region}的旧道更近一寸。'},
  {id:'medicine_debt', name:'药香还债', code:'heart', effectText:'心魔月减 1',
    verdict:'{myth}的炉灰落在你袖口，你欠过的人情正在{region}慢慢长成草药。'},
  {id:'sword_edge', name:'锋芒自守', code:'travel', effectText:'远行耗时 -5%',
    verdict:'你从{region}带回一段不肯低头的锋意，{faction}也高看你半步。'},
  {id:'tide_bond', name:'潮信在身', code:'travel', effectText:'远行耗时 -5%',
    verdict:'{myth}的潮线沿着你的掌纹走，{faction}的渡口认这枚旧记号。'},
  {id:'quill_eye', name:'冷眼记事', code:'heart', effectText:'心魔月减 1',
    verdict:'你看惯了{region}的人情冷暖，{faction}的喧哗再难乱你的心。'}
];
const BLANK = [
  {id:'blank_a', name:'未应之格 · 一', code:'', effectText:'因缘尚未落笔',
    verdict:'{myth}的旧卷仍合着，等你在{region}写下第一笔选择。'},
  {id:'blank_b', name:'未应之格 · 二', code:'', effectText:'因缘尚未落笔',
    verdict:'{faction}的钟声还远，你的第二条命线仍在雾里。'}
];

function bibleFor(s){
  try { if(window.V56Bible && V56Bible.ensure) return V56Bible.ensure(s); } catch(_){}
  return null;
}
function loreVars(s, b, salt){
  const r = Math.floor(h01(s, salt) * 10) % 10;
  const m = b && b.myths && b.myths[r % b.myths.length];
  const f = b && b.factions && b.factions[(r + 3) % b.factions.length];
  const g = b && b.regions && b.regions[(r + 6) % b.regions.length];
  const era = b && b.era ? b.era : {};
  return {
    myth:m ? m.name : '万古旧约', faction:f ? f.name : '太一剑宗',
    region:g ? g.oldName : '赤县旧郡', era:era.yearName ? era.yearName + '纪' : '今世'
  };
}
function makeFate(def, vars){
  return {
    id:def.id, name:def.name, verdict:fill(def.verdict, vars),
    effect:def.effectText, effectText:def.effectText, code:def.code || '', slot:def.slot || 0
  };
}
function originOf(s){
  const st = window.V55Story && V55Story.ensureStory ? V55Story.ensureStory(s) : (s.v55Story || {});
  if(st.origin) return st.origin;
  try { if(window.V55Story && V55Story.generateOrigin) return V55Story.generateOrigin(s, {seed:s.worldSeed || 'seed'}); } catch(_){}
  return {familyId:'lantern', circumstanceId:'clear', season:'spring', originId:'farm'};
}
function innateFor(s, origin){
  const affinity = {lantern:0, ferry:1, herb:2, smith:3, fisher:1, scribe:5, wander:1, herder:2, miner:3, storyteller:5};
  const base = affinity[origin.familyId] == null ? Math.floor(h01(s, 'innate-base:' + origin.familyId) * INNATE.length) : affinity[origin.familyId];
  const roll = Math.floor(h01(s, 'innate:' + origin.familyId + '|' + origin.circumstanceId + '|' + origin.season) * 3);
  const idx = (base + roll + (String(origin.circumstanceId || '').length % 2)) % INNATE.length;
  const def = INNATE[idx];
  return makeFate(def, loreVars(s, bibleFor(s), 'innate-lore:' + idx));
}
function acquiredFor(s, st){
  const keys = Object.keys((st && st.causal) || {}).sort();
  const count = keys.length >= 4 ? 3 : 2;
  const b = bibleFor(s);
  const picked = [];
  const rows = [];
  for(let i=0;i<count;i++){
    let def;
    if(!keys.length) def = BLANK[i % BLANK.length];
    else {
      let idx = Math.floor(h01(s, 'acq:' + i + '|' + keys.join('|')) * ACQUIRED.length) % ACQUIRED.length;
      let guard = 0;
      while(picked.indexOf(idx) >= 0 && guard++ < ACQUIRED.length) idx = (idx + 1) % ACQUIRED.length;
      picked.push(idx);
      def = ACQUIRED[idx];
    }
    const row = makeFate(def, loreVars(s, b, 'acq-lore:' + i + '|' + keys.join('|')));
    row.slot = i + 1;
    rows.push(row);
  }
  return rows;
}
function starAt(s, key, label, month, lit){
  const ang = h01(s, 'star-angle:' + key) * Math.PI * 2;
  const rad = 50 + h01(s, 'star-radius:' + key) * 84;
  return {
    key:String(key), label:String(label || key).slice(0, 18),
    x:round(160 + Math.cos(ang) * rad * 0.92),
    y:round(142 + Math.sin(ang) * rad * 0.74),
    lit:!!lit, litAt:lit ? (Number(month) || 1) : 0, month:Number(month) || 1
  };
}
function buildFrom(s, st){
  const origin = originOf(s);
  const b = bibleFor(s);
  const causal = (st && st.causal) || {};
  const echoed = (st && st.echoed) || {};
  const stars = Object.keys(causal).sort().map(k => starAt(s, k, causal[k] && causal[k].label, causal[k] && causal[k].month, !!echoed[k]));
  const f = {
    v:57, seed:String(s.worldSeed || 'seed'), originId:origin.id || '',
    innate:innateFor(s, origin), acquired:acquiredFor(s, st), stars
  };
  return f;
}
function ensure(s){
  s = s || state;
  if(!s) return null;
  let st = s.v55Story || {};
  try { if(window.V55Story && V55Story.ensureStory) st = V55Story.ensureStory(s); } catch(_){}
  const seed = String(s.worldSeed || 'seed');
  let f = s.v55Fate;
  if(!f || typeof f !== 'object' || f.v !== 57 || f.seed !== seed){
    f = s.v55Fate = buildFrom(s, st);
  }
  if(!Array.isArray(f.stars)) f.stars = [];
  if(!f.innate || typeof f.innate !== 'object') f.innate = innateFor(s, originOf(s));
  const causal = (st && st.causal) || {};
  const echoed = (st && st.echoed) || {};
  Object.keys(causal).sort().forEach(k => {
    if(!f.stars.some(x => x && x.key === k)){
      f.stars.push(starAt(s, k, causal[k] && causal[k].label, causal[k] && causal[k].month, !!echoed[k]));
    }
  });
  f.stars.sort((a, b) => String(a.key).localeCompare(String(b.key)));
  f.acquired = acquiredFor(s, st);
  return f;
}
function place(s, key, label){
  if(!key) return null;
  const f = ensure(s || state);
  if(!f) return null;
  let star = f.stars.find(x => x.key === key);
  if(!star){
    const st = (s && s.v55Story) || {};
    const c = st.causal && st.causal[key];
    star = starAt(s, key, label || (c && c.label) || key, (c && c.month) || (s && s.worldMonths) || 1, false);
    f.stars.push(star);
    f.stars.sort((a, b) => String(a.key).localeCompare(String(b.key)));
  } else if(label && star.label === star.key) star.label = String(label).slice(0, 18);
  return star;
}
function light(s, key, month){
  if(!key) return null;
  const c = s && s.v55Story && s.v55Story.causal ? s.v55Story.causal[key] : null;
  const star = place(s, key, (c && c.label) || key);
  if(star && !star.lit){
    star.lit = true; star.litAt = Number(month) || (s && s.worldMonths) || 1;
    try { if(window.V58Aspect && V58Aspect.addMarks) V58Aspect.addMarks(s, 1, '命盘因果'); } catch(_){}
  }
  return star;
}
function hasCode(f, code){
  const rows = [f.innate].concat(f.acquired || []);
  return rows.some(x => x && x.code === code);
}
function travelMul(s){
  const f = ensure(s || state);
  if(!f) return 1;
  let mul = 1;
  if(hasCode(f, 'travel')) mul *= 0.95;
  return Math.max(0.82, mul);
}
function heartTick(s){
  const f = ensure(s || state);
  if(f && hasCode(f, 'heart')) s.heartDemon = Math.max(0, (s.heartDemon || 0) - 1);
  return s.heartDemon || 0;
}
function summary(s){
  const f = ensure(s || state);
  if(!f) return '命格未显';
  return f.innate.name + ' · 命星 ' + f.stars.length;
}
function starSvg(f, s){
  const lines = f.stars.map(st => '<line data-fate-line="' + esc(st.key) + '" x1="160" y1="142" x2="' + st.x + '" y2="' + st.y + '" stroke="' + (st.lit ? '#b58a3c' : '#d9cfbd') + '" stroke-width="' + (st.lit ? 1.4 : 1) + '" opacity="' + (st.lit ? .9 : .55) + '"/>').join('');
  const dots = f.stars.map(st => '<g><circle data-fate-star="' + esc(st.key) + '" data-lit="' + (st.lit ? '1' : '0') + '" cx="' + st.x + '" cy="' + st.y + '" r="' + (st.lit ? 5 : 3.4) + '" fill="' + (st.lit ? '#b58a3c' : '#f8f2e6') + '" stroke="#8a6a2b" stroke-width="1.1"><title>' + esc(st.label + (st.lit ? ' · 已应' : ' · 未应')) + '</title></circle><text x="' + st.x + '" y="' + (st.y - 8) + '" text-anchor="middle" font-size="8.5" fill="' + (st.lit ? '#75501d' : '#a29684') + '">' + esc(st.label.slice(0, 4)) + '</text></g>').join('');
  let ticks = '';
  for(let i=0;i<12;i++){
    const a = i * Math.PI / 6, c = Math.cos(a), s2 = Math.sin(a);
    ticks += '<line x1="' + round(160 + c * 104) + '" y1="' + round(142 + s2 * 96) + '" x2="' + round(160 + c * 111) + '" y2="' + round(142 + s2 * 102) + '" stroke="#d8cdbb" stroke-width="1"/>';
  }
  let pct = 0, age = round((s.ageMonths || 0) / 12), max = 0, remain = 0;
  try { if(D && D.lifeMaxYears) max = D.lifeMaxYears(s); if(D && D.effectiveRemainYears) remain = D.effectiveRemainYears(s); } catch(_){}
  if(Number.isFinite(max) && max > 0){ age = round((s.ageMonths || 0) / 12); pct = Math.max(0, Math.min(1, age / max)); }
  const remainTxt = !Number.isFinite(remain) ? '寿元自在' : ('余寿 ' + round(remain) + ' 年');
  const inner = '<circle cx="160" cy="142" r="104" fill="none" stroke="#e5dbca" stroke-width="1.2"/>' +
    '<circle cx="160" cy="142" r="72" fill="none" stroke="#eee5d6" stroke-width="1" stroke-dasharray="2 5"/>' +
    ticks + lines + '<circle cx="160" cy="142" r="4.5" fill="#6b4a14"/><text x="160" y="134" text-anchor="middle" font-size="9" fill="#8a6a2b">命枢</text>' +
    dots + '<text x="160" y="267" text-anchor="middle" font-size="10" fill="#7c7161">' + (f.stars.length ? '因果命星 ' + f.stars.length + ' 颗 · 已应 ' + f.stars.filter(x => x.lit).length + ' 颗' : '因缘尚未落星') + '</text>' +
    '<rect x="28" y="285" width="264" height="6" rx="3" fill="#eee6d8"/><rect x="28" y="285" width="' + Math.max(2, Math.round(264 * pct)) + '" height="6" rx="3" fill="#b58a3c"/>' +
    '<text x="28" y="305" font-size="9" fill="#8e8170">寿元刻度 · 已历 ' + age + ' 年</text><text x="292" y="305" text-anchor="end" font-size="9" fill="#8e8170">' + remainTxt + '</text>';
  return '<svg viewBox="0 0 320 318" role="img" aria-label="命盘因果星图" style="display:block;width:100%;max-width:320px;height:auto;margin:0 auto">' + inner + '</svg>';
}
function panelHtml(s){
  s = s || state;
  const f = ensure(s);
  const E = esc;
  let season = '四时未明';
  try {
    if(window.V54World){ season = V54World.seasonOf(s).name + ' · ' + V54World.omenFor(s).name + '｜' + V54World.seasonText(s); }
  } catch(_){}
  const card = (label, row) => '<div style="padding:7px 0;border-top:1px solid #f0ebe1"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:13px;color:#3b3328">' + E(row.name) + '</b><span style="font-size:10.5px;color:#9a7a3f">' + E(label) + '</span></div><div style="font-size:11.5px;line-height:1.55;color:#5e5344;margin-top:2px">' + E(row.verdict) + '</div><div style="font-size:11px;color:#8a6a2b;margin-top:2px">命效：' + E(row.effectText || row.effect || '因缘未定') + '</div></div>';
  return '<div style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>命盘星图</b><span style="font-size:11px;color:#8a6a2b">' + E(summary(s)) + '</span></div>' + starSvg(f, s) + '</div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>当前天时与被动</b></div><div style="font-size:11.5px;line-height:1.55;color:#5e5344">' + E(season) + '</div><div style="font-size:11px;color:#8a6a2b;margin-top:3px">命盘小效：' + E((hasCode(f, 'travel') ? '远行耗时 -5%' : '') + (hasCode(f, 'travel') && hasCode(f, 'heart') ? ' · ' : '') + (hasCode(f, 'heart') ? '心魔月减 1' : '') || '静待因缘') + '。宿慧与先天寿元不变。</div></div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>先天命格</b></div>' + card('先天', f.innate) + '</div>' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>后天命格 · ' + f.acquired.length + ' 槽</b></div>' + f.acquired.map(x => card('后天', x)).join('') + '</div>' +
    (window.V58Aspect ? V58Aspect.fateCardHtml(s) : '') +
    '</div>';
}
function openPanel(){
  const s = state;
  if(!s) return;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>命盘 · 因果星图</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v5plus-modal-body">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起命盘</button></div>', false);
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v57fate]') : null;
  if(!el) return;
  if(el.dataset.v57fate === 'open'){
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    openPanel();
  }
}
if(window.V55Clock && typeof window.V55Clock.registerStage === 'function'){
  try { window.V55Clock.registerStage('age', function(ctx){
    const s = ctx && ctx.s;
    if(!s || !s.created || s.mortalDead) return;
    ensure(s);
    if((Number(s.heartDemon) || 0) >= 5) heartTick(s);
  }, 'v57-fate-heart'); } catch(_){}
}
document.addEventListener('click', handleClick, true);

window.V57Fate = {
  version:'7.0.0', ensure, build(s){ s = s || state; if(s) delete s.v55Fate; return ensure(s); },
  place, light, travelMul, heartTick, summary, panelHtml, openPanel
};
})();
