(function(){
'use strict';

const API = window.V10Open06;
if(!API){
  window.V10Open06UI = { embedHtml:function(){ return ''; }, refresh:function(){ return false; } };
  return;
}

let selectedId = '';
let busy = false;

function stateNow(){
  try { return typeof state !== 'undefined' ? state : (window.state || null); } catch(_){ return window.state || null; }
}
function esc(value){
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
  });
}
function playerWhere(s){
  try {
    if(window.V3 && typeof V3.getLoc === 'function'){
      const loc = V3.getLoc(s && s.currentLoc);
      if(loc && loc.name) return String(loc.name);
    }
  } catch(_){ void 0; }
  return String(s && s.currentLoc || '四方');
}
function refresh(){
  try {
    if(window.V10People && typeof V10People.openPanel === 'function') return V10People.openPanel('people') !== false;
  } catch(_){ void 0; }
  return false;
}
function save(){
  try { if(typeof saveState === 'function') saveState(); } catch(_){ void 0; }
  try { if(window.saveState && window.saveState !== saveState) window.saveState(); } catch(_){ void 0; }
}
function notify(text){
  try { if(typeof toast === 'function') toast(String(text || '').slice(0, 96)); } catch(_){ void 0; }
}
function offerChoices(o){
  return Array.isArray(o && o.choices) ? o.choices : [];
}
function choiceText(choice){
  const months = Number(choice && choice.months) || 0;
  const stones = Number(choice && choice.costs && choice.costs.stones) || 0;
  const parts = [String(choice && choice.label || '试试')];
  if(months) parts.push(months + ' 月');
  if(stones) parts.push(stones + ' 灵石');
  return parts.join(' · ');
}
function choiceButton(o, choice){
  return '<button type="button" class="v8-btn o6-choice" data-o6act="' + esc(o.id) + '" data-o6choice="' +
    esc(choice.id) + '"' + (busy ? ' disabled' : '') + '>' + esc(choiceText(choice)) + '</button>';
}
function personCard(p, offersFor){
  const rel = p.relationship || {};
  const standing = rel.known ? (rel.standing || '相识') : '尚未相识';
  const track = p.trackName || '人物';
  const where = p.knownByPlayer ? (p.where || '四方') : '行踪不明';
  const route = p.metVia || '尚未相识';
  const count = offersFor.length;
  return '<article class="v8-card v10-card o6-person" data-o6person-card="' + esc(p.id) + '">' +
    '<div class="v8-card-head"><b>' + esc(p.name) + '</b><span>' + esc(standing) + '</span></div>' +
    '<div class="v8-meta">' + esc(track) + ' · ' + esc(p.job || '谋生') + ' · ' + esc(where) + '</div>' +
    '<div class="v8-meta">相识：' + esc(route) + ' · 最近往来：' + esc(p.lastContact ? ('第 ' + p.lastContact + ' 月') : '尚无') + '</div>' +
    '<div class="v8-meta">' + esc(p.publicGoal || '过好自己的日子') + (p.lifecycleName ? ' · ' + esc(p.lifecycleName) : '') + '</div>' +
    '<div class="v10-actions"><button type="button" class="v8-btn" data-o6person="' + esc(p.id) + '">查看往来</button>' +
    '<span class="v10-chip">' + esc(count ? (count + ' 件可做之事') : '暂无行动') + '</span></div>' +
  '</article>';
}
function detailHtml(p, offersFor){
  if(!p) return '';
  const rel = p.relationship || {};
  const facts = p.visibleFacts || {};
  const eventRows = (p.recent || []).map(function(e){
    return '<div class="v8-meta">' + esc(e.month ? ('第 ' + e.month + ' 月') : '') + ' · ' + esc(e.place || '') + ' · ' + esc(e.text || '') + '</div>';
  }).join('') || '<div class="v8-meta">还没有可确认的往来记录。</div>';
  const rumorRows = (p.rumor || []).map(function(r){
    const state = r.status === 'corrected' ? '已被证据澄清' : '尚未证实';
    return '<div class="v8-meta">传闻（' + esc(state) + '）：' + esc(r.claim) + ' · 来源：' + esc(r.source || '传闻') + '</div>';
  }).join('');
  const evidenceRows = (p.evidence || []).map(function(e){
    return '<div class="v8-meta">证据：' + esc(e.summary) + (e.corrects && e.corrects.length ? '（澄清了 ' + esc(e.corrects.join('、')) + '）' : '') + '</div>';
  }).join('');
  const offerHtml = offersFor.length ? offersFor.map(function(o){
    const choices = offerChoices(o).map(function(c){ return choiceButton(o, c); }).join('');
    return '<div class="v10-event o6-offer"><b>' + esc(o.title) + '</b><div class="v8-meta">' +
      esc(o.where || p.where || '四方') + ' · 把握：' + esc(o.meta && o.meta.readiness != null ? Math.round(o.meta.readiness) : '未知') + '</div>' +
      '<div class="v10-actions">' + choices + '</div></div>';
  }).join('') : '<div class="v8-meta">眼下没有适合提出的行动。</div>';
  return '<section class="v10-section o6-detail" data-o6detail="' + esc(p.id) + '">' +
    '<h3 class="v9-h">' + esc(p.name) + ' · 往来与去向</h3>' +
    '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(p.job || '谋生') + '</b><span>' + esc(rel.standing || (rel.known ? '相识' : '尚未相识')) + '</span></div>' +
    '<div class="v8-meta">所在地：' + esc(p.where || '行踪不明') + ' · 相识途径：' + esc(p.metVia || '尚未相识') + '</div>' +
    '<div class="v8-meta">信任 ' + esc(rel.trust == null ? '—' : rel.trust) + ' · 恩义 ' + esc(rel.debt == null ? '—' : rel.debt) +
      ' · 利益 ' + esc(rel.interest == null ? '—' : rel.interest) + ' · 戒心 ' + esc(rel.wariness == null ? '—' : rel.wariness) + '</div>' +
    (rel.known ? '<div class="v8-meta">想要：' + esc(facts.want || '') + ' · 责任：' + esc(facts.duty || '') + '</div>' +
      '<div class="v8-meta">可支配：' + esc(facts.assets || '') + ' · 边界：' + esc(facts.bounds || '') + '</div>' : '') +
    '<div class="v10-section-title"><b>最近可做</b></div>' + offerHtml +
    '<div class="v10-section-title"><b>往来记录</b></div>' + eventRows +
    (rumorRows ? '<div class="v10-section-title"><b>听到的消息</b></div>' + rumorRows : '') +
    (evidenceRows ? '<div class="v10-section-title"><b>可查证的证据</b></div>' + evidenceRows : '') +
    '</div></section>';
}

function embedHtml(s){
  s = s || stateNow();
  if(!s || !s.created || !API.visible(s)) return '';
  let view;
  try { view = API.view(s, { all:true, detail:true }); } catch(_){ return ''; }
  let offers = [];
  try { offers = API.offers(s, { limit:400, maxActions:24 }); } catch(_){ offers = []; }
  const records = {};
  try {
    const x = API.ensure(s);
    Object.keys(x.records || {}).forEach(function(id){ records[id] = x.records[id]; });
  } catch(_){ void 0; }
  const here = playerWhere(s);
  const rows = (view.people || []).filter(function(p){
    const rec = records[p.id];
    return p.knownByPlayer || (rec && rec.alive && String(rec.where) === here);
  }).slice(0, 18);
  const byPerson = {};
  offers.forEach(function(o){
    const id = (o.actorIds || [])[0];
    if(!id) return;
    (byPerson[id] = byPerson[id] || []).push(o);
  });
  if(!selectedId || !rows.some(function(p){ return p.id === selectedId; })){
    selectedId = rows.length ? rows[0].id : '';
  }
  const selected = rows.find(function(p){ return p.id === selectedId; }) || null;
  const quick = offers.filter(function(o){
    const rec = records[(o.actorIds || [])[0]];
    return rec && (rec.knownByPlayer || (rec.alive && String(rec.where) === here));
  }).slice(0, 8);
  let html = '<section class="o6-panel v10-section" data-o6root="1">' +
    '<div class="v10-section-title"><b>人物往来 · 自己的日子</b><span class="v10-chip">' + esc(view.summary.visible || 0) + ' 位相识</span></div>' +
    '<div class="v8-meta">旧九阶段只作为旧档回放保留；这里按实际相遇、相助、拒绝和迁移继续关系。每个人先过自己的日子，也可以拒绝你。</div>';
  if(quick.length){
    html += '<div class="v10-section-title"><b>眼下可做之事</b></div>';
    quick.forEach(function(o){
      const choice = offerChoices(o)[0];
      if(!choice) return;
      html += '<div class="v10-event o6-offer"><b>' + esc(o.title) + '</b><div class="v8-meta">' + esc(o.where || '') + '</div>' +
        '<div class="v10-actions">' + choiceButton(o, choice) + '</div></div>';
    });
  }
  html += '<div class="v10-section-title"><b>可结识与已知人物</b></div>' +
    (rows.length ? rows.map(function(p){ return personCard(p, byPerson[p.id] || []); }).join('') : '<div class="v8-meta">眼下没有可接触的人。</div>') +
    detailHtml(selected, selected ? (byPerson[selected.id] || []) : []) +
    '</section>';
  return html;
}

function actFromClick(el, ev){
  if(busy) return;
  ev.preventDefault();
  ev.stopPropagation();
  const offerId = el.getAttribute('data-o6act') || '';
  const choiceId = el.getAttribute('data-o6choice') || '';
  const s = stateNow();
  if(!s || !offerId || !choiceId) return;
  busy = true;
  try {
    const token = 'o6ui:' + Math.max(1, Math.round(Number(s.worldMonths) || 1)) + ':' + offerId + ':' + choiceId;
    const result = API.act(s, offerId, choiceId, { token:token });
    if(result && result.ok && !result.duplicate){
      if(result.months) API.commitTime(s, result.months, '人物往来 · ' + (result.text || ''));
      save();
      notify(result.text || '这件事谈成了。');
    } else if(result && result.duplicate){
      notify('这一步已经结算过。');
    } else {
      notify(result && result.reason || '这件事没有谈成。');
    }
  } catch(_) {
    notify('这一步没有走通。');
  } finally {
    busy = false;
  }
  refresh();
}

function handleClick(ev){
  const target = ev.target && ev.target.closest ? ev.target.closest('[data-o6person],[data-o6act],[data-o6refresh]') : null;
  if(!target) return;
  if(target.hasAttribute('data-o6person')){
    ev.preventDefault();
    ev.stopPropagation();
    selectedId = target.getAttribute('data-o6person') || '';
    refresh();
    return;
  }
  if(target.hasAttribute('data-o6refresh')){
    ev.preventDefault();
    ev.stopPropagation();
    refresh();
    return;
  }
  actFromClick(target, ev);
}

function boot(){
  if(typeof document === 'undefined' || !document.addEventListener) return;
  if(!window.__v10Open06ClickBound){
    window.__v10Open06ClickBound = 1;
    document.addEventListener('click', handleClick, true);
  }
}

window.V10Open06UI = {
  embedHtml:embedHtml,
  refresh:refresh,
  selected:function(){ return selectedId; },
  commitTime:API.commitTime
};
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
} else boot();
})();
