(function(){
'use strict';
const KEYS = ['worlds','rivals','aspect','dungeon','sect','dynasty','auction','debate'];
const NEW_KEYS = ['dao','armory','cave','alchemy'];
const ALL_KEYS = KEYS.concat(NEW_KEYS);
const LABELS = {
  worlds:'诸天界门', rivals:'万族天骄谱', aspect:'神话法相', dungeon:'万象秘境',
  sect:'宗门霸业', dynasty:'血脉世家', auction:'万界拍卖', debate:'道心论剑',
  dao:'帝经神通', armory:'极道神兵', cave:'洞天福地', alchemy:'丹道万药'
};

function nowMonth(s){ return Math.max(1, Math.round(Number(s && s.worldMonths) || 1)); }
function nowAge(s){ return Math.max(0, Math.round(Number(s && s.ageMonths) || 0)); }
function normalize(s){
  if(!s || typeof s !== 'object') return null;
  const legacy = !s.v6Discovery || typeof s.v6Discovery !== 'object';
  if(legacy) s.v6Discovery = { found:{}, introduced:{} };
  const d = s.v6Discovery;
  if(!d.found || typeof d.found !== 'object' || Array.isArray(d.found)) d.found = {};
  if(!d.introduced || typeof d.introduced !== 'object' || Array.isArray(d.introduced)) d.introduced = {};
  if(legacy) migrateLegacy(s);
  return d;
}

function migrateLegacy(s){
  if(!s || !s.created) return s && s.v6Discovery || null;
  const d = normalize(s);
  const mark = (key, source) => {
    if(!d.found[key]) d.found[key] = { at:nowMonth(s), ageMonths:nowAge(s), source:source || '旧档因缘' };
  };
  const w = s.v58Worlds;
  if(w && typeof w === 'object'){
    const runs = Array.isArray(w.runs) ? w.runs.length : 0;
    const marks = Array.isArray(w.marks) ? w.marks.length : 0;
    const codexTouched = w.codex && Object.keys(w.codex).some(k => {
      const x = w.codex[k] || {};
      return Number(x.visits) > 0 || Number(x.cleared) > 0 || Number(x.best) > 0;
    });
    if(runs || marks || codexTouched) mark('worlds', '旧档界门远征记录');
  }
  const r = s.v58Rivals;
  if(r && typeof r === 'object'){
    const touched = (Array.isArray(r.roster) && r.roster.some(x => x && (x.met || Math.abs(Number(x.relationScore) || 0) > 0))) ||
      (Array.isArray(r.history) && r.history.length > 0);
    if(touched) mark('rivals', '旧档天骄接触记录');
  }
  const a = s.v58Aspect;
  if(a && typeof a === 'object' && (Number(a.stage) > 0 || Number(a.awakenedAt) > 0)) mark('aspect', '旧档法相觉醒');
  const dg = s.v6Dungeon;
  if(dg && ((Array.isArray(dg.history) && dg.history.length) || (dg.codex && Object.keys(dg.codex).length))) mark('dungeon', '旧档秘境记录');
  else if(s.v34 && (Number(s.v34.forbiddenLv) > 1 || Number(s.v34.forbiddenExp) > 0)) mark('dungeon', '旧档禁区探索');
  if(s.sect && s.sect !== 'wanderer' && ((s.flags && s.flags.sectJoined) || Number(s.sectMerit) > 0)) mark('sect', '旧档宗门身份');
  const dyn = s.v6Dynasty;
  if((dyn && Array.isArray(dyn.members) && dyn.members.length) || (Array.isArray(s.partners) && s.partners.length) || (Array.isArray(s.disciples) && s.disciples.length)) mark('dynasty', '旧档亲缘传承');
  const auc = s.v6Auction;
  if(auc && ((Array.isArray(auc.history) && auc.history.length) || Number(auc.reputation) > 0)) mark('auction', '旧档拍卖记录');
  const deb = s.v6Debate;
  if(deb && ((Array.isArray(deb.history) && deb.history.length) || (deb.record && (Number(deb.record.wins) + Number(deb.record.losses)) > 0))) mark('debate', '旧档论道记录');
  const cosmos = s.v7Cosmos;
  if(cosmos && ((Array.isArray(cosmos.history) && cosmos.history.length) || Object.keys(cosmos.visited || {}).length)) mark('worlds', '旧档诸天穿行记录');
  const dao = s.v7Dao;
  if(dao && ((Array.isArray(dao.history) && dao.history.length) || Object.keys(dao.scriptures || {}).length)) mark('dao', '旧档帝经参悟记录');
  const armory = s.v7Armory;
  if(armory && ((Array.isArray(armory.history) && armory.history.length) || Number(armory.forgeStage) > 0)) mark('armory', '旧档本命器锻造记录');
  const cave = s.v7Cave;
  if(cave && ((Array.isArray(cave.history) && cave.history.length) || cave.worldId || Number(cave.spiritVein) > 1)) mark('cave', '旧档洞天经营记录');
  const alchemy = s.v7Alchemy;
  if(alchemy && ((Array.isArray(alchemy.history) && alchemy.history.length) || Object.keys(alchemy.recipes || {}).length)) mark('alchemy', '旧档丹道传承记录');
  return d;
}

function resolveArgs(a, b){
  if(typeof a === 'string') return { s:(b && typeof b === 'object') ? b : (typeof state !== 'undefined' ? state : null), key:a };
  return { s:a || (typeof state !== 'undefined' ? state : null), key:b };
}

function isFound(a, b){
  const x = resolveArgs(a, b);
  if(!x.s || ALL_KEYS.indexOf(x.key) < 0) return false;
  const d = normalize(x.s);
  return !!(d && d.found && d.found[x.key]);
}

function discover(a, b, c){
  let s, key, source;
  if(typeof a === 'string'){
    key = a;
    if(typeof b === 'object' && b) { s = b; source = c; }
    else { s = typeof state !== 'undefined' ? state : null; source = b; }
  } else {
    s = a || (typeof state !== 'undefined' ? state : null);
    key = b;
    source = c;
  }
  if(!s || !s.created || ALL_KEYS.indexOf(key) < 0) return false;
  const d = normalize(s);
  if(d.found[key]) return false;
  d.found[key] = { at:nowMonth(s), ageMonths:nowAge(s), source:String(source || '亲历剧情') };
  d.introduced[key] = false;
  const mods = {
    dungeon:'V6Dungeon', sect:'V6Sect', dynasty:'V6Dynasty', auction:'V6Auction', debate:'V6Debate',
    dao:'V7Dao', armory:'V7Armory', cave:'V7Cave', alchemy:'V7Alchemy'
  };
  if(mods[key] && window[mods[key]] && window[mods[key]].ensure){
    try { window[mods[key]].ensure(s); } catch(_){}
  }
  return true;
}

function markIntroduced(a, b){
  const x = resolveArgs(a, b);
  if(!x.s || ALL_KEYS.indexOf(x.key) < 0) return false;
  const d = normalize(x.s);
  if(!d.found[x.key]) return false;
  d.introduced[x.key] = true;
  return true;
}

function sourceOf(a, b){
  const x = resolveArgs(a, b);
  if(!x.s || ALL_KEYS.indexOf(x.key) < 0) return '';
  const d = normalize(x.s);
  const row = d.found[x.key];
  return row && row.source || '';
}

function listFound(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return [];
  const d = normalize(s);
  return ALL_KEYS.filter(k => d.found[k]);
}

function echo(s, key, label, text, months){
  if(!s || !key || !window.V55Story) return null;
  try {
    const st = V55Story.ensureStory(s);
    V55Story.setCausal(s, key, label || key, text || '', 'v6');
    if(!st.echoed[key]){
      V55Story.schedule(s, {eventId:'v55_causal_echo', inMonths:Math.max(3, Math.min(8, Number(months) || 5)), key:'echo:' + key, meta:{causalKey:key}});
      st.echoed[key] = s.worldMonths || 1;
    }
    return st.causal[key];
  } catch(_){ return null; }
}

function syncFromState(s){
  if(!s || !s.created) return;
  const d = normalize(s);
  if((Array.isArray(s.partners) && s.partners.length) || (Array.isArray(s.disciples) && s.disciples.length) ||
     (s.flags && s.flags.familyResponsibility) || (s.v6Dynasty && Array.isArray(s.v6Dynasty.members) && s.v6Dynasty.members.length > 3)){
    if(!d.found.dynasty){
      d.found.dynasty = { at:nowMonth(s), ageMonths:nowAge(s), source:'第一次承担亲近关系或家族责任' };
      d.introduced.dynasty = false;
    }
  }
  if(s.sect && s.sect !== 'wanderer' && ((s.flags && s.flags.sectJoined) || Number(s.sectMerit) > 0)){
    if(!d.found.sect){
      d.found.sect = { at:nowMonth(s), ageMonths:nowAge(s), source:'正式拜入山门或建立师承' };
      d.introduced.sect = false;
    }
  }
}

function tick(s, month){
  if(!s || !s.created) return;
  const d = normalize(s);
  syncFromState(s);
  const mods = [
    ['dungeon','V6Dungeon'], ['sect','V6Sect'], ['dynasty','V6Dynasty'], ['auction','V6Auction'], ['debate','V6Debate']
  ];
  mods.forEach(([key, name]) => {
    if(d.found[key] && window[name] && window[name].tick){
      try { window[name].tick(s, month || nowMonth(s)); } catch(_){}
    }
  });
}

function boot(){
  if(window.V55Clock && V55Clock.registerStage){
    try { V55Clock.registerStage('age', function(ctx){ if(ctx && ctx.s) tick(ctx.s, ctx.s.worldMonths); }, 'v6-discovery-tick'); } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V6Discovery = {
  version:'7.1.0', KEYS, ALL_KEYS, NEW_KEYS, LABELS,
  ensure(s){ return normalize(s || (typeof state !== 'undefined' ? state : null)); },
  migrateLegacy, isFound, discover, markIntroduced, sourceOf, listFound, echo, syncFromState, tick
};
})();
