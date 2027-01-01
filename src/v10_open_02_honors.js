(function(){
'use strict';

const VERSION = '1.0.0';
const DOMAIN = 'honors';
const MAX_FACTS = 500;
const ORIGIN_NOTE = '从可证实成功记录继续累计：V10Craft.stats.brewed/forged、08 economy.crafted 事实、V7Alchemy.history(kind=brew)、stats.crafts、V10Estate.harvests/fac；不依据背包库存或旧综合值补发。';

function core(){ try { return (typeof window !== 'undefined' && window.V10Core) ? window.V10Core : null; } catch(_){ return null; } }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : (d === undefined ? 0 : d); }
function round(v, d){ return Math.round(num(v, d)); }
function str(v, max){ const t = String(v == null ? '' : v); return max ? t.slice(0, max) : t; }
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function copy(v){ try { return JSON.parse(JSON.stringify(v)); } catch(_){ return null; } }

function ledgerOf(s, create){
  if(!s || typeof s !== 'object') return null;
  let wrap = s.v10Open02;
  if(!wrap || typeof wrap !== 'object' || Array.isArray(wrap)){
    if(!create) return null;
    wrap = s.v10Open02 = {};
  }
  let h = wrap.honors;
  if(!h || typeof h !== 'object' || Array.isArray(h)){
    if(!create) return null;
    h = wrap.honors = {
      version:1,
      origin:{ at:nowMonth(s), version:'10.0.0', note:ORIGIN_NOTE },
      facts:{},
      seq:0
    };
  }
  if(!h.facts || typeof h.facts !== 'object' || Array.isArray(h.facts)){
    if(!create) return null;
    h.facts = {};
  }
  if(create){
    h.version = 1;
    h.seq = Math.max(0, round(h.seq, 0));
    if(!h.origin || typeof h.origin !== 'object'){
      h.origin = { at:nowMonth(s), version:'10.0.0', note:ORIGIN_NOTE };
    }
  }
  return h;
}

function trimFacts(h){
  if(!h || !h.facts) return;
  const keys = Object.keys(h.facts);
  if(keys.length <= MAX_FACTS) return;
  keys.slice(0, keys.length - MAX_FACTS).forEach(function(k){ delete h.facts[k]; });
}

function normalizeFact(fact, s){
  if(!fact || typeof fact !== 'object' || Array.isArray(fact)) return null;
  const id = str(fact.id, 96);
  const type = str(fact.type, 48);
  if(!id || !type) return null;
  return {
    id:id,
    type:type,
    month:Math.max(1, round(fact.month, nowMonth(s))),
    worldId:str(fact.worldId, 48),
    actorIds:Array.isArray(fact.actorIds) ? fact.actorIds.slice(0, 6).map(function(x){ return str(x, 48); }) : [],
    data:(fact.data && typeof fact.data === 'object' && !Array.isArray(fact.data)) ? copy(fact.data) : {},
    source:str(fact.source || 'external', 32)
  };
}

function isCraftFact(fact){
  if(!fact) return false;
  const type = str(fact.type);
  if(type === 'economy.crafted' || type === 'craft.success' || type === 'craft.brewed' || type === 'craft.forged') return true;
  return false;
}

function consume(s, fact){
  if(!s || typeof s !== 'object') return { ok:false, reason:'没有可结算的状态', duplicate:false, changes:[], facts:[] };
  const f = normalizeFact(fact, s);
  if(!f) return { ok:false, reason:'事实缺少稳定 id 或 type', duplicate:false, changes:[], facts:[] };
  const h = ledgerOf(s, true);
  if(!h) return { ok:false, reason:'成就记录不可用', duplicate:false, changes:[], facts:[] };
  if(Object.prototype.hasOwnProperty.call(h.facts, f.id)){
    return { ok:true, handled:true, duplicate:true, id:f.id, type:f.type, changes:[], facts:[] };
  }
  if(!isCraftFact(f)){
    return { ok:true, handled:false, duplicate:false, id:f.id, type:f.type, changes:[], facts:[] };
  }
  h.facts[f.id] = f;
  h.seq = Math.max(0, round(h.seq, 0)) + 1;
  trimFacts(h);
  return {
    ok:true,
    handled:true,
    duplicate:false,
    id:f.id,
    type:f.type,
    changes:[{ key:'honors.facts.' + f.id, before:false, after:true, reason:'记录一次真实制作成功事实' }],
    facts:[f]
  };
}

function record(s, event){
  if(!event || typeof event !== 'object') return { ok:false, reason:'缺少成功事件', duplicate:false, changes:[], facts:[] };
  const h = ledgerOf(s, true);
  const month = nowMonth(s);
  const type = str(event.type || 'economy.crafted', 48);
  const id = str(event.id, 96) || ('honors_' + type.replace(/[^a-z]/g, '').slice(0, 12) + '_' + month + '_' + (h ? (Math.max(0, round(h.seq, 0)) + 1) : 1));
  return consume(s, Object.assign({}, event, { id:id, type:type, month:event.month || month, source:event.source || 'honors' }));
}

function facts(s){
  const h = ledgerOf(s, false);
  if(!h) return [];
  return Object.keys(h.facts).map(function(id){ return copy(h.facts[id]); }).filter(Boolean);
}

function safeItem(item){
  if(!item) return null;
  const hiddenLocked = item.hidden && !item.unlocked;
  if(hiddenLocked){
    return {
      id:item.id,
      group:item.group,
      groupLabel:item.groupLabel,
      index:item.index,
      title:'？？？',
      kind:'hidden',
      kindLabel:'隐藏目标',
      hidden:true,
      unlocked:false,
      unlockedAt:0
    };
  }
  return {
    id:item.id,
    group:item.group,
    groupLabel:item.groupLabel,
    index:item.index,
    title:item.title,
    kind:item.kind,
    kindLabel:item.kindLabel,
    logic:item.logic,
    condition:item.condition,
    threshold:item.threshold,
    hidden:item.hidden,
    unlocked:item.unlocked,
    unlockedAt:item.unlockedAt,
    value:item.value,
    unit:item.unit,
    progressText:item.progressText,
    nextAction:item.nextAction,
    action:item.action,
    measureKey:item.measureKey,
    formula:item.formula,
    verify:item.verify
  };
}

function view(s){
  const C = core();
  if(!s || typeof s !== 'object' || !C){
    return { version:VERSION, domain:DOMAIN, month:0, total:0, unlocked:0, hiddenLocked:0, percent:0, groups:[], items:[], audit:[], facts:[], nextGoal:null, origin:null };
  }
  const list = typeof C.achievementList === 'function' ? C.achievementList(s, { all:true }) : [];
  const groups = typeof C.achievementGroups === 'function' ? C.achievementGroups(s) : [];
  const audit = typeof C.achievementAudit === 'function' ? C.achievementAudit() : [];
  const nextGoal = typeof C.achievementNextGoal === 'function' ? C.achievementNextGoal(s) : null;
  const total = list.length;
  const unlocked = list.filter(function(x){ return x && x.unlocked; }).length;
  const hiddenLocked = list.filter(function(x){ return x && x.hidden && !x.unlocked; }).length;
  const h = ledgerOf(s, false);
  const origin = (h && h.origin && typeof h.origin === 'object') ? copy(h.origin) : { at:1, version:'10.0.0', note:ORIGIN_NOTE };
  return {
    version:VERSION,
    domain:DOMAIN,
    month:nowMonth(s),
    total:total,
    unlocked:unlocked,
    hiddenLocked:hiddenLocked,
    percent:total > 0 ? Math.round(unlocked / total * 1000) / 10 : 0,
    groups:groups.map(function(g){
      return {
        id:g.id,
        label:g.label,
        value:g.value,
        unlocked:g.unlocked,
        total:g.total,
        formula:g.formula,
        measureKey:g.measureKey,
        nextId:g.next ? g.next.id : ''
      };
    }),
    items:list.map(safeItem).filter(Boolean),
    audit:audit,
    facts:facts(s),
    nextGoal:nextGoal ? copy(nextGoal) : null,
    origin:origin
  };
}

function audit(){
  const C = core();
  return (C && typeof C.achievementAudit === 'function') ? C.achievementAudit() : [];
}

function offers(){
  return [];
}

function act(s, id, choiceId){
  return { ok:false, reason:'honors 为只读成就记录域，没有可结算动作', id:str(id, 64), choiceId:str(choiceId, 64), changes:[], facts:[] };
}

window.CYOpen = window.CYOpen || {};
window.CYOpen.honors = Object.assign({}, window.CYOpen.honors || {}, {
  version:VERSION,
  domain:DOMAIN,
  view:view,
  audit:audit,
  offers:offers,
  act:act,
  consume:consume,
  record:record,
  facts:facts
});
})();
