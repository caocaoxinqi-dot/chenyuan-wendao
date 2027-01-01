/* 尘缘问道 V10.0 · UX05 吐纳 / 闭关 / 时间风险
   只负责时间说明与面板 HTML，不推进时间、不复制世界时钟、不绑定监听。 */
(function(){
'use strict';

const FALLBACK_COST = '消耗时间，增加灵气';
const INTRO_LINE = '闭关会让时间过去。想接着看故事，请回命途选一条路。';
const PANEL_TITLES = { batch:'批量推进', batchResult:'岁月小结' };
const STOP_LABELS = {
  done:'按计划完成',
  full:'灵气圆满',
  break:'境界变化',
  story:'剧情待选',
  heart:'心魔高涨',
  lifespan:'余寿不足三年',
  death:'此生落幕',
  error:'推进异常'
};
const STOP_HINTS = {
  full:'灵气已圆满：目标模式会先停在这里；「至突破」不会自动突破，仍需你亲自前往修行冲关。',
  break:'境界或层数发生变化，自动停下；请确认状态后再决定是否继续。',
  story:'新的剧情岔路出现，自动停下等你抉择；闭关不会替你落笔。',
  heart:'心魔高涨，自动停下；宜坐忘悟道，或回命途化解。',
  lifespan:'余寿不足三年，自动暂停已拦下；再闭关可能寿尽坐化。',
  death:'此生在这一段岁月中落幕；闭关无法替你续命。',
  error:'推进途中出现异常，已安全停下；当前状态已保存。'
};
const RECOMMENDED_MODES = [
  {
    mode:'1', label:'1 个月', tag:'先走一小步', meta:'最多 1 个月 · 试探近况',
    desc:'按 1 个月推进；即使只走 1 个月，也会在结算后检查死亡、境界变化，以及自动暂停开启时的新剧情、心魔 ≥ 60、余寿不足 3 年。',
    confirm:'确认闭关 · 1 个月'
  },
  {
    mode:'12', label:'1 年', tag:'看四季轮转', meta:'最多 12 个月 · 常规闭关',
    desc:'按最多 12 个月推进；自动暂停开启时，遇到新剧情、心魔 ≥ 60、余寿不足 3 年会提前停笔；死亡或境界变化立即停下。',
    confirm:'确认闭关 · 1 年（12 个月）'
  }
];
const MORE_MODES = [
  {
    mode:'36', label:'3 年', tag:'一段长途', meta:'最多 36 个月',
    desc:'按最多 36 个月（3 年）推进；自动暂停开启时，新剧情、心魔高涨或余寿不足三年会提前停下；死亡或境界变化立即停下。',
    confirm:'确认闭关 · 3 年（36 个月）'
  },
  {
    mode:'120', label:'10 年', tag:'单次上限', meta:'最多 120 个月 · 硬上限',
    desc:'按最多 120 个月（10 年）推进，这也是单次批量推进的硬上限。长寿不等于安全：余寿不足时，可能在这段岁月里坐化。',
    confirm:'确认闭关 · 10 年（120 个月）'
  },
  {
    mode:'full', label:'至灵气圆满', tag:'目标模式', meta:'最多 120 个月 · 灵气满即停',
    desc:'按最多 120 个月规划，逐月推进；某月结算后灵气达到上限即停。当前版本会先因灵气圆满停下，需要你亲自前往修行冲关破境；自动暂停开启时仍会因新剧情、心魔或余寿不足三年停下。',
    confirm:'确认闭关 · 至灵气圆满'
  },
  {
    mode:'break', label:'至突破', tag:'目标模式', meta:'最多 120 个月 · 可能先停在灵气圆满',
    desc:'按最多 120 个月规划；但当前版本同样会在灵气圆满时先停下，不会自动替你突破，也不保证能突破。突破需你亲自前往修行冲关；自动暂停与死亡风险照常生效。',
    confirm:'确认闭关 · 至突破'
  }
];

function fallbackEsc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
  });
}
function num(v, fallback){
  const n = Number(v);
  return Number.isFinite(n) ? n : (fallback === undefined ? 0 : fallback);
}
function fallbackFmtNum(v){
  const n = num(v, 0);
  if(Math.abs(n) >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
  if(Math.abs(n) >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  return String(Math.round(n));
}
function makeH(h){
  h = h || {};
  const esc = typeof h.esc === 'function' ? h.esc : fallbackEsc;
  const fmtNum = typeof h.fmtNum === 'function' ? h.fmtNum : fallbackFmtNum;
  function qiMaxOf(s){
    if(typeof h.qiMax === 'function'){
      try { return Math.max(1, num(h.qiMax(s), 1)); } catch(_){ void 0; }
    }
    try { if(typeof window.qiMax === 'function') return Math.max(1, num(window.qiMax(s), 1)); } catch(_){ void 0; }
    return Math.max(1, num(s && s.qi, 1));
  }
  function remainOf(s){
    if(typeof h.remainYears === 'function'){
      try { return num(h.remainYears(s), 0); } catch(_){ void 0; }
    }
    try {
      if(window.V34Destiny && typeof window.V34Destiny.effectiveRemainYears === 'function'){
        return num(window.V34Destiny.effectiveRemainYears(s), 0);
      }
    } catch(_){ void 0; }
    return 99;
  }
  function realmOf(s){
    if(typeof h.realmName === 'function'){
      try { return String(h.realmName(s) || ''); } catch(_){ void 0; }
    }
    try { if(typeof window.realmTitle === 'function') return String(window.realmTitle(s) || ''); } catch(_){ void 0; }
    return '修士';
  }
  function wrap(kind, sub, inner){
    if(typeof h.panelWrap === 'function') return h.panelWrap(kind, sub, inner);
    const title = PANEL_TITLES[kind] || '诸天';
    return '<div class="modal-head v10-panel-head"><div class="v10-panel-title-wrap"><h2>' + fallbackEsc(title) + '</h2><div class="v10-panel-sub">' + fallbackEsc(sub) + '</div></div><button type="button" class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
      '<div class="modal-body v10-panel" data-v10panel="' + fallbackEsc(kind) + '">' + inner + '</div>';
  }
  return { esc:esc, fmtNum:fmtNum, qiMaxOf:qiMaxOf, remainOf:remainOf, realmOf:realmOf, wrap:wrap };
}

function isEternalLife(s){
  try {
    if(s && s.immortalLife === true) return true;
    if(window.V34Destiny && typeof window.V34Destiny.isEternalLife === 'function' && window.V34Destiny.isEternalLife(s)) return true;
  } catch(_){ void 0; }
  return false;
}
function ageText(s){
  try {
    if(window.V55Story && typeof window.V55Story.ageLabel === 'function'){
      const label = window.V55Story.ageLabel(s);
      if(label) return String(label);
    }
  } catch(_){ void 0; }
  const m = Math.max(0, Math.round(num(s && s.ageMonths, 0)));
  if(m < 24) return m + ' 个月';
  const y = Math.floor(m / 12), r = m % 12;
  return y + ' 岁' + (r ? ' ' + r + ' 个月' : '');
}
function remainText(rem, eternal){
  if(eternal) return '寿元自在';
  if(!Number.isFinite(rem) || rem >= 90) return '寿元绵长';
  if(rem <= 0) return '0 年（大限已至）';
  if(rem < 0.1) return '不足 0.1 年';
  return (Math.round(rem * 10) / 10) + ' 年';
}
function autoPauseOn(s){
  try {
    const st = s && s.v10Core && s.v10Core.settings;
    if(st && typeof st === 'object') return st.autoPause !== false;
  } catch(_){ void 0; }
  return true;
}
function pendingInfo(s){
  const pending = Array.isArray(s && s.v55Story && s.v55Story.pending) ? s.v55Story.pending.length : 0;
  const active = !!(s && s.mingTu && s.mingTu.active);
  const lastResult = !!(s && s.mingTu && s.mingTu.lastResult);
  return { pending:pending, active:active, lastResult:lastResult, has:pending > 0 || active || lastResult };
}
function pendingCopy(info){
  const bits = [];
  if(info.pending > 0) bits.push('有 ' + info.pending + ' 条待选剧情排队');
  if(info.lastResult) bits.push('上一折刚落幕，等你回去继续这段人生');
  else if(info.active) bits.push('命途上的当前岔路尚未落笔');
  return bits.length ? bits.join('；') : '命途上还有故事等你回去落笔';
}

function cost(s){
  try {
    if(!s || typeof s !== 'object') return FALLBACK_COST;
    const S = window.V34Systems || (window.V3 && window.V3.v4);
    if(!S || !S.CULT_MODES || typeof S.woundSummary !== 'function') return FALLBACK_COST;
    const modes = S.CULT_MODES;
    const modeId = (s.v34 && s.v34.mode) || 'gentle';
    const mode = modes[modeId] || modes.gentle;
    if(!mode) return FALLBACK_COST;
    const baseMonths = Number(mode.months);
    if(!Number.isFinite(baseMonths) || baseMonths <= 0) return FALLBACK_COST;
    const ws = S.woundSummary(s);
    if(!ws || typeof ws !== 'object') return FALLBACK_COST;
    const mul = Number(ws.meridianMonthsMul);
    if(!Number.isFinite(mul) || mul <= 0) return FALLBACK_COST;
    const actualMonths = +(baseMonths * mul).toFixed(3);
    if(!Number.isFinite(actualMonths) || actualMonths <= 0) return FALLBACK_COST;
    const name = String(mode.name || modeId);
    let text = name + ' · 每次吐纳消耗 ' + String(actualMonths) + ' 个月';
    if((Number(ws.meridianCount) || 0) > 0){
      text += '（经脉道伤 ×' + String(+mul.toFixed(3)) + '）';
    }
    return text;
  } catch(_){ return FALLBACK_COST; }
}

function optionHtml(o, esc){
  return '<details class="ux-time-opt">' +
    '<summary>' +
      '<span class="ux-time-opt-main"><b>' + esc(o.label) + '</b><em>' + esc(o.tag) + '</em></span>' +
      '<span class="ux-time-opt-meta">' + esc(o.meta) + '</span>' +
    '</summary>' +
    '<div class="ux-time-opt-body">' +
      '<p>' + esc(o.desc) + '</p>' +
      '<button type="button" class="v10-btn primary block ux-time-confirm" data-v10ui="batchRun" data-mode="' + esc(o.mode) + '">' + esc(o.confirm) + '</button>' +
    '</div>' +
  '</details>';
}

function batch(s, h){
  const H = makeH(h);
  const esc = H.esc;
  const qmax = H.qiMaxOf(s);
  const qi = Math.max(0, num(s && s.qi, 0));
  const pct = Math.max(0, Math.min(100, qmax > 0 ? qi / qmax * 100 : 0));
  const eternal = isEternalLife(s);
  const rem = H.remainOf(s);
  const remTxt = remainText(rem, eternal);
  const age = ageText(s);
  const apOn = autoPauseOn(s);
  const info = pendingInfo(s);
  const shortLife = !eternal && rem > 0 && rem < 3;
  const doomed = !eternal && rem <= 0;
  const qiFull = qi >= qmax;

  const pendingHtml = info.has
    ? '<div class="ux-time-pending" role="status">' +
        '<b>待选剧情</b>' +
        '<p>' + esc(pendingCopy(info)) + '。闭关不会替你落笔，也不会自动推进剧情。</p>' +
        '<button type="button" class="v10-btn primary sm" data-v10ui="gotoMingtu">返回命途 · 落笔抉择</button>' +
      '</div>'
    : '';
  const warnHtml =
    (shortLife
      ? '<div class="ux-time-warn" role="alert"><b>余寿不足三年</b><p>每次确认至少先结算 1 个月；即使开启自动暂停，也可能在这 1 个月里寿尽坐化。请先破境或寻找延寿机缘，或回命途继续剧情。</p></div>'
      : '') +
    (doomed
      ? '<div class="ux-time-warn is-bad" role="alert"><b>大限已至</b><p>余寿已尽，继续闭关会立刻坐化；请先破境或寻找延寿机缘。</p></div>'
      : '') +
    (qiFull
      ? '<div class="ux-time-note"><b>灵气已圆满</b><p>可前往修行冲关破境。选择「至灵气圆满」或「至突破」仍会先结算 1 个月，再因灵气圆满停下。</p></div>'
      : '');
  const apDesc = apOn
    ? '遇到新的剧情岔路、心魔 ≥ 60、余寿不足 3 年时，当月结算后自动停下。'
    : '不会因新剧情、心魔或余寿不足 3 年停下；死亡、境界变化、目标模式灵气圆满与 120 月上限仍会停下。';
  const rulesAp = apOn
    ? '遇到新的剧情岔路、心魔 ≥ 60、余寿不足 3 年时，当月结算后自动停下。'
    : '不再因新剧情、心魔或余寿不足 3 年停下；死亡、境界变化、目标模式灵气圆满与 120 月上限仍会停。';

  const content =
    '<div class="ux-time-intro">' +
      '<p class="ux-time-lead">' + INTRO_LINE + '</p>' +
      '<p class="ux-time-desc">闭关会按月推进世界时间，只结算修行、寿元与月度变化，不会替你落笔剧情。命途里的岔路才会带你继续故事，每个选择也会按它标注的月数消耗时间。</p>' +
      '<button type="button" class="v10-btn sm ux-time-mingtu" data-v10ui="gotoMingtu">返回命途 · 继续剧情</button>' +
    '</div>' +
    pendingHtml +
    '<div class="ux-time-now">' +
      '<div><b>当前年龄</b><span>' + esc(age) + '</span></div>' +
      '<div' + (shortLife || doomed ? ' class="is-danger"' : '') + '><b>余寿</b><span>' + esc(remTxt) + '</span></div>' +
      '<div><b>当前境界</b><span>' + esc(H.realmOf(s)) + '</span></div>' +
      '<div><b>当前灵气</b><span>' + esc(H.fmtNum(qi)) + ' / ' + esc(H.fmtNum(qmax)) + '（' + pct.toFixed(0) + '%）</span></div>' +
    '</div>' +
    '<div class="ux-time-setting' + (apOn ? ' is-on' : ' is-off') + '">' +
      '<div class="ux-time-setting-copy">' +
        '<b>自动暂停：' + (apOn ? '已开启' : '已关闭') + '</b>' +
        '<span>' + esc(apDesc) + '</span>' +
      '</div>' +
      '<button type="button" class="v10-btn sm" data-v10ui="toggle" data-key="autoPause" aria-pressed="' + (apOn ? 'true' : 'false') + '">' + (apOn ? '点击关闭' : '点击开启') + '</button>' +
    '</div>' +
    warnHtml +
    '<div class="v10-section-title"><b>选择闭关时长</b><span>先展开选项，再点确认才会推进时间</span></div>' +
    '<div class="ux-time-recommend">' + RECOMMENDED_MODES.map(function(o){ return optionHtml(o, esc); }).join('') + '</div>' +
    '<details class="ux-time-more">' +
      '<summary>更多选项 · 3 年 / 10 年 / 至灵气圆满 / 至突破</summary>' +
      '<div class="ux-time-more-body">' + MORE_MODES.map(function(o){ return optionHtml(o, esc); }).join('') + '</div>' +
    '</details>' +
    '<div class="ux-time-rules">' +
      '<b>闭关规则与停下顺序</b>' +
      '<ul>' +
        '<li><b>120 个月上限：</b>每次批量最多推进 120 个月（10 年），到点即停；想继续需再次选时长并确认。</li>' +
        '<li><b>目标模式：</b>「至灵气圆满」与「至突破」都按最多 120 个月规划，逐月推进；只要某月结算后灵气达到上限，就先停在「灵气圆满」。</li>' +
        '<li><b>至突破：</b>不会自动替你突破，也不保证能突破；灵气满了就先停下，突破仍需你亲自前往修行冲关。</li>' +
        '<li><b>自动暂停（当前' + (apOn ? '开启' : '关闭') + '）：</b>' + esc(rulesAp) + '</li>' +
        '<li><b>死亡风险：</b>每次确认至少先结算 1 个月；余寿耗尽会当场坐化，即使开启自动暂停也不能避免。</li>' +
        '<li><b>停下顺序：</b>同一月触发多个条件时，按 死亡 → 境界变化 → 目标模式灵气圆满 → 新剧情 → 心魔 → 余寿不足三年 的顺序停下。</li>' +
        '<li><b>与继续剧情的区别：</b>闭关只推进岁月，不替你选择命途岔路；想接着看故事，请回命途选一条路。</li>' +
      '</ul>' +
    '</div>';

  return H.wrap('batch', '先选时长再确认 · 时间会真实流逝', content);
}

function result(s, r, h){
  const H = makeH(h);
  const esc = H.esc;
  r = r && typeof r === 'object' ? r : {};
  const months = Math.max(0, Math.round(num(r.months, 0)));
  const stop = String(r.stop || 'done');
  const stopLabel = STOP_LABELS[stop] || stop || '已停下';
  const reason = String(r.reason || '已按计划推进完毕。');
  const before = r.before && typeof r.before === 'object' ? r.before : {};
  const after = r.after && typeof r.after === 'object' ? r.after : {};
  const lines = (Array.isArray(r.lines) ? r.lines : []).map(function(t){
    return String(t == null ? '' : t).trim();
  }).filter(Boolean).slice(0, 12);
  const info = pendingInfo(s);
  const dead = !!(s && s.mortalDead) || stop === 'death';
  const storyPending = stop === 'story' || info.has;
  const eternal = isEternalLife(s);
  const rem = s ? H.remainOf(s) : 0;
  const remLabel = dead ? '此生已落幕' : remainText(rem, eternal);
  const years = months >= 12 ? +(months / 12).toFixed(1) : 0;
  const monthsLabel = months + ' 个月' + (years ? '（约 ' + years + ' 年）' : '');

  const diffs = [];
  function addDiff(label, a, b){
    const d = num(b, 0) - num(a, 0);
    if(!d) return;
    diffs.push('<div><b>' + (d > 0 ? '+' : '') + esc(H.fmtNum(d)) + '</b><span>' + esc(label) + '</span></div>');
  }
  addDiff('灵石', before.stones, after.stones);
  addDiff('修为', before.qi, after.qi);
  addDiff('悟性', before.insight, after.insight);
  addDiff('心魔', before.heart, after.heart);
  addDiff('年岁（月）', before.ageMonths, after.ageMonths);
  if(before.realm !== after.realm || before.layer !== after.layer){
    const rn = String(after.realmName || (s ? H.realmOf(s) : '') || '');
    diffs.push('<div><b>' + esc(rn || '境界变化') + '</b><span>境界变化</span></div>');
  }
  const linkDiff = num(after.links, 0) - num(before.links, 0);
  if(linkDiff > 0) diffs.push('<div><b>+' + esc(H.fmtNum(linkDiff)) + '</b><span>联动</span></div>');

  const hint = STOP_HINTS[stop] || '';
  const heroHtml =
    '<div class="v10-result-hero ux-time-result-hero">' +
      '<p class="ux-time-result-first"><b>实际耗时 ' + esc(monthsLabel) + '</b><span> · 停下原因：' + esc(reason) + '</span></p>' +
      '<div class="ux-time-result-stop">停下类型：' + esc(stopLabel) + '</div>' +
    '</div>';
  const nowHtml = s
    ? '<div class="ux-time-result-now"><span>当前年龄 ' + esc(ageText(s)) + '</span><span>余寿 ' + esc(remLabel) + '</span></div>'
    : '';
  const deadHtml = dead && stop !== 'death'
    ? '<div class="ux-time-warn is-bad"><b>此生已落幕</b><p>无法继续闭关；可查看账本、时间轴，或返回命途处理后事。</p></div>'
    : '';
  const hintHtml = hint
    ? '<div class="ux-time-hint' + (stop === 'death' ? ' is-bad' : '') + '"><b>' + esc(stopLabel) + '</b><p>' + esc(hint) + '</p></div>'
    : '';
  const diffsHtml = diffs.length
    ? '<div class="v10-result-diff">' + diffs.join('') + '</div>'
    : '<div class="v10-empty">这一段岁月平静无波，四时照常流转。</div>';
  const linesHtml = lines.length
    ? '<div class="v10-result-lines ux-time-lines"><b>岁月留痕</b>' + lines.map(function(t){
        return '<p>' + esc(t.slice(0, 120)) + '</p>';
      }).join('') + '</div>'
    : '';
  let gotoLabel = storyPending ? '前往命途 · 落笔抉择' : '返回命途 · 继续剧情';
  if(dead && stop !== 'story') gotoLabel = '返回命途';
  const gotoClass = (storyPending || dead) ? 'v10-btn primary block' : 'v10-btn block';
  const actionsHtml =
    '<div class="v10-panel-actions ux-time-actions">' +
      '<button type="button" class="' + gotoClass + '" data-v10ui="gotoMingtu">' + gotoLabel + '</button>' +
      (!dead ? '<button type="button" class="v10-btn block" data-v10ui="openPanel" data-panel="batch">继续推进</button>' : '') +
      '<div class="v10-row-2">' +
        '<button type="button" class="v10-btn" data-v10ui="openPanel" data-panel="ledger">查看账本</button>' +
        '<button type="button" class="v10-btn" data-v10ui="openPanel" data-panel="timeline">时间轴</button>' +
      '</div>' +
    '</div>';

  const content = heroHtml + nowHtml + deadHtml + hintHtml + diffsHtml + linesHtml + actionsHtml;
  return H.wrap('batchResult', '实际耗时 ' + months + ' 个月 · ' + stopLabel, content);
}

window.CYUX = window.CYUX || {};
window.CYUX.time = Object.assign(window.CYUX.time || {}, {
  version:'10.0.0',
  cost:cost,
  batch:batch,
  result:result
});
})();
