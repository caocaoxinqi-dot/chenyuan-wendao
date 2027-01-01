(function(){
'use strict';

const VERSION = '1.0.0';
const LEAD_TEXT = '成就会随经历自动记录，无需领取。';
const HIDDEN_REMAIN_TEXT = '还有隐藏成就待发现';
const GROUP_DONE_TEXT = '此卷已圆满';
const ALL_DONE_TEXT = '全部圆满';
const HIDDEN_TITLE = '？？？';
const HIDDEN_DESC = '隐藏成就 · 达成后显化';

const METRICS = {
  life:{
    label:'岁月',
    composite:false,
    formula:'按实际经历月份（世界月份 worldMonths）计算，不是现实时间。'
  },
  cultivation:{
    label:'修行',
    composite:true,
    formula:'境界 × 10 + 层数 + 灵气在身（灵气大于 0 时加 1），是修行综合值。'
  },
  battle:{
    label:'战斗',
    composite:true,
    formula:'擂台胜场 + 擂台负场 + 战斗记录条数 + 连胜 × 2，是战斗综合值，不是胜场数。'
  },
  wealth:{
    label:'财富',
    composite:true,
    formula:'灵石 + 拍卖声望 × 10 + 行商库存数量 × 25，是财富综合值，不是现有灵石数。'
  },
  people:{
    label:'人物',
    composite:true,
    formula:'故人录条目 + 红颜 + 追随者 + 弟子 + 宗门弟子 + 已结识且健在的故人，是人物综合值。'
  },
  sect:{
    label:'宗门',
    composite:true,
    formula:'旧宗门品阶 × 3 + 新宗门品阶 × 4 + 建筑数 × 2 + 核心弟子 × 2 + 弟子数（含分组人数 ÷ 20）+ 贡献 ÷ 30 + 声望 ÷ 40 + 影响力 ÷ 20，是宗门综合值，不是单纯弟子人数。'
  },
  explore:{
    label:'探索',
    composite:true,
    formula:'已访世界 × 5 + 秘境历史条数 + 遗物数 + 已发现地点 × 2 + 秘境品阶 ÷ 10，是探索综合值。'
  },
  craft:{
    label:'百艺',
    composite:true,
    formula:'技艺等级总和 + 背包物品种类 ÷ 2（向下取整）+ 自创物品与配方数 + 开启炼制加 5，是百艺综合值。'
  },
  story:{
    label:'故事',
    composite:true,
    formula:'命途书页 + 爽点爆发次数 + 编年史条数 ÷ 5（向下取整）+ 热度值 ÷ 50（向下取整），是故事综合值，不是选择次数。'
  },
  legacy:{
    label:'传承',
    composite:true,
    formula:'转世次数 × 6 + 世代数 + 传承历史条数 × 2 + 前世宗门数 × 3 + 已达成结局数，是传承综合值。'
  }
};

function num(value, fallback){
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback === undefined ? 0 : fallback);
}
function str(value){ return value == null ? '' : String(value); }
function fmtInt(value){ return String(Math.max(0, Math.round(num(value, 0)))); }
function clamp(value, lo, hi){ return Math.max(lo, Math.min(hi, value)); }
function fallbackEsc(value){
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
  });
}
function metricFor(id, label){
  const m = METRICS[id];
  if(m) return { label:m.label, composite:m.composite, formula:m.formula };
  return { label:label || '成就', composite:true, formula:'按本卷真实进度记录计算。' };
}

function loadModel(s, C){
  const listRaw = C && typeof C.achievementList === 'function' ? C.achievementList(s, { all:true }) : [];
  const groupsRaw = C && typeof C.achievementGroups === 'function' ? C.achievementGroups(s) : [];
  const list = (Array.isArray(listRaw) ? listRaw : []).filter(function(x){
    return x && typeof x === 'object';
  }).map(function(raw){
    return {
      id:str(raw.id),
      group:str(raw.group),
      groupLabel:str(raw.groupLabel),
      index:Math.max(0, Math.round(num(raw.index, 0))),
      title:str(raw.title) || '未命名成就',
      condition:str(raw.condition),
      threshold:Math.max(0, num(raw.threshold, 0)),
      hidden:raw.hidden === true,
      unlocked:raw.unlocked === true,
      unlockedAt:Math.max(0, Math.round(num(raw.unlockedAt, 0))),
      value:Math.max(0, num(raw.value, 0))
    };
  });
  const groups = [];
  const used = {};
  (Array.isArray(groupsRaw) ? groupsRaw : []).forEach(function(raw){
    if(!raw || typeof raw !== 'object' || !raw.id) return;
    const id = str(raw.id);
    if(used[id]) return;
    used[id] = true;
    const items = list.filter(function(x){ return x.group === id; }).sort(function(a, b){
      return a.index - b.index || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
    const label = str(raw.label) || (METRICS[id] && METRICS[id].label) || id || '成就';
    const total = items.length || Math.max(0, Math.round(num(raw.total, 0)));
    const unlocked = items.length ? items.filter(function(x){ return x.unlocked; }).length : Math.max(0, Math.round(num(raw.unlocked, 0)));
    groups.push({
      id:id,
      label:label,
      value:Math.max(0, num(raw.value, items.length ? items[0].value : 0)),
      unlocked:unlocked,
      total:total,
      items:items,
      metric:metricFor(id, label)
    });
  });
  if(list.length){
    list.forEach(function(item){
      const id = item.group || 'other';
      if(used[id]) return;
      used[id] = true;
      const items = list.filter(function(x){ return (x.group || 'other') === id; }).sort(function(a, b){
        return a.index - b.index || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      });
      const label = item.groupLabel || (METRICS[id] && METRICS[id].label) || id || '成就';
      groups.push({
        id:id,
        label:label,
        value:item.value,
        unlocked:items.filter(function(x){ return x.unlocked; }).length,
        total:items.length,
        items:items,
        metric:metricFor(id, label)
      });
    });
  }
  const unlockedItems = list.filter(function(x){ return x.unlocked; });
  const total = list.length || groups.reduce(function(n, g){ return n + g.total; }, 0);
  const unlocked = list.length ? unlockedItems.length : groups.reduce(function(n, g){ return n + g.unlocked; }, 0);
  const hiddenLocked = list.filter(function(x){ return !x.unlocked && x.hidden; }).length;
  const labelById = {};
  groups.forEach(function(g){ labelById[g.id] = g.label; });
  return {
    list:list,
    groups:groups,
    unlockedItems:unlockedItems,
    total:total,
    unlocked:unlocked,
    hiddenLocked:hiddenLocked,
    labelById:labelById
  };
}

function pickGoal(model){
  const candidates = [];
  model.groups.forEach(function(group, gi){
    group.items.forEach(function(item){
      if(item.unlocked || item.hidden) return;
      const threshold = item.threshold;
      if(!(threshold > 0) || !Number.isFinite(threshold)) return;
      const value = Math.max(0, num(item.value, group.value));
      candidates.push({
        group:group,
        item:item,
        gi:gi,
        value:value,
        threshold:threshold,
        remaining:threshold - value
      });
    });
  });
  const upcoming = candidates.filter(function(c){ return c.remaining > 0; });
  if(upcoming.length){
    const life = upcoming.filter(function(c){ return c.group.id === 'life' && c.remaining <= 12; });
    if(life.length){
      life.sort(function(a, b){ return a.remaining - b.remaining || a.item.index - b.item.index; });
      return life[0];
    }
    upcoming.sort(function(a, b){
      return a.remaining - b.remaining || a.gi - b.gi || a.item.index - b.item.index;
    });
    return upcoming[0];
  }
  const met = candidates.slice().sort(function(a, b){
    return a.threshold - b.threshold || a.gi - b.gi || a.item.index - b.item.index;
  });
  return met[0] || null;
}

function goalStateOf(model){
  const candidate = pickGoal(model);
  if(candidate) return { kind:'goal', candidate:candidate };
  if(model.hiddenLocked > 0) return { kind:'hidden' };
  if(model.total > 0 && model.unlocked >= model.total) return { kind:'allDone' };
  if(model.total === 0) return { kind:'empty' };
  return { kind:'none' };
}

function renderGoal(gs, model, e){
  const tag = function(text){
    return '<span class="cyux-ach-tag">' + e(text) + '</span>';
  };
  if(gs.kind === 'goal'){
    const c = gs.candidate;
    const group = c.group;
    const item = c.item;
    const isLife = group.metric.composite === false || group.id === 'life';
    const met = c.remaining <= 0;
    const pct = c.threshold > 0 ? clamp(c.value / c.threshold * 100, 0, 100) : 0;
    let main;
    if(isLife){
      main = met
        ? '已达门槛，等待经历自动记录 · 当前第 ' + fmtInt(c.value) + ' 月 / 目标第 ' + fmtInt(c.threshold) + ' 月'
        : '再过 ' + fmtInt(c.remaining) + ' 个月 · 当前第 ' + fmtInt(c.value) + ' 月 / 目标第 ' + fmtInt(c.threshold) + ' 月';
    } else {
      main = met
        ? group.label + '综合值已达门槛，等待经历自动记录 · 当前 ' + fmtInt(c.value) + ' / ' + fmtInt(c.threshold)
        : group.label + '综合值 ' + fmtInt(c.value) + ' / ' + fmtInt(c.threshold) + '，还差 ' + fmtInt(c.remaining);
    }
    return {
      meta:'来自 · ' + group.label,
      html:'<div class="cyux-ach-goal-card">' +
        '<div class="cyux-ach-goal-head">' + tag(group.label) + '<b>' + e(item.title) + '</b></div>' +
        '<p class="cyux-ach-goal-main">' + e(main) + '</p>' +
        '<div class="cyux-ach-bar" role="progressbar" aria-label="下个目标进度" aria-valuemin="0" aria-valuemax="' + e(fmtInt(c.threshold)) + '" aria-valuenow="' + e(fmtInt(Math.min(c.value, c.threshold))) + '"><i style="width:' + e(pct.toFixed(1)) + '%"></i></div>' +
        '<p class="cyux-ach-source"><b>来源</b>：' + e(group.metric.formula) + '</p>' +
        '</div>'
    };
  }
  if(gs.kind === 'hidden'){
    return {
      meta:'待发现',
      html:'<div class="cyux-ach-goal-card hidden-wait">' +
        '<div class="cyux-ach-goal-head">' + tag('待发现') + '<b>' + HIDDEN_REMAIN_TEXT + '</b></div>' +
        '<p class="cyux-ach-goal-main">可见目标均已达成，继续经历，隐藏成就会在达成时显形。</p>' +
        '</div>'
    };
  }
  if(gs.kind === 'allDone'){
    return {
      meta:'十卷圆满',
      html:'<div class="cyux-ach-goal-card done">' +
        '<div class="cyux-ach-goal-head">' + tag('十卷圆满') + '<b>' + ALL_DONE_TEXT + '</b></div>' +
        '<p class="cyux-ach-goal-main">十卷 ' + e(fmtInt(model.total)) + ' 项成就已全部达成，成就图鉴已完整。</p>' +
        '</div>'
    };
  }
  if(gs.kind === 'empty'){
    return {
      meta:'暂无记录',
      html:'<div class="cyux-ach-goal-card empty">' +
        '<div class="cyux-ach-goal-head"><b>暂无可展示的目标</b></div>' +
        '<p class="cyux-ach-goal-main">成就数据暂时不可用，稍后再来看看。</p>' +
        '</div>'
    };
  }
  return {
    meta:'暂无记录',
    html:'<div class="cyux-ach-goal-card empty">' +
      '<div class="cyux-ach-goal-head"><b>暂无可展示的近期目标</b></div>' +
      '<p class="cyux-ach-goal-main">继续经历，新的目标会随记录出现。</p>' +
      '</div>'
  };
}

function renderRecent(model, e){
  if(!model.unlockedItems.length){
    return {
      meta:'尚无记录',
      html:'<div class="cyux-ach-empty"><b>尚无达成记录</b><span>继续经历，第一项达成后会显示在这里。</span></div>'
    };
  }
  const positive = model.unlockedItems.filter(function(x){ return x.unlockedAt > 0; });
  const unknown = model.unlockedItems.filter(function(x){ return !(x.unlockedAt > 0); });
  let recent = [];
  let atText = '';
  let meta = '';
  let latest = 0;
  if(positive.length){
    latest = positive.reduce(function(m, x){ return Math.max(m, x.unlockedAt); }, 0);
    recent = positive.filter(function(x){ return x.unlockedAt === latest; });
    const tie = recent.length > 1;
    atText = tie ? '同月达成' : '第 ' + fmtInt(latest) + ' 月达成';
    meta = '第 ' + fmtInt(latest) + ' 月' + (tie ? ' · 同月达成 ' + fmtInt(recent.length) + ' 项' : '');
  } else {
    recent = unknown;
    atText = '达成时间未记录';
    meta = '达成时间未记录';
  }
  const hasEarlier = positive.length ? positive.some(function(x){ return x.unlockedAt !== latest; }) : false;
  const items = recent.map(function(item){
    const label = model.labelById[item.group] || item.groupLabel || (METRICS[item.group] && METRICS[item.group].label) || item.group || '成就';
    return '<li><b>' + e(item.title) + '</b><span>' + e(label) + ' · ' + e(atText) + '</span></li>';
  }).join('');
  const notes = [];
  if(hasEarlier) notes.push('更早的达成记录可在下方十卷查看。');
  if(positive.length && unknown.length) notes.push('另有 ' + fmtInt(unknown.length) + ' 项达成时间未记录，可在下方十卷查看。');
  return {
    meta:meta,
    html:'<ul class="cyux-ach-recent-list">' + items + '</ul>' +
      (notes.length ? '<p class="cyux-ach-recent-more">' + e(notes.join(' ')) + '</p>' : '')
  };
}

function renderItem(item, group, e){
  if(item.hidden && !item.unlocked){
    return '<div class="cyux-ach-item is-locked is-hidden" data-cyux-state="hidden">' +
      '<div class="cyux-ach-item-head"><b>' + HIDDEN_TITLE + '</b></div>' +
      '<span class="cyux-ach-cond">' + HIDDEN_DESC + '</span>' +
      '</div>';
  }
  if(item.unlocked){
    const at = item.unlockedAt > 0 ? '第 ' + fmtInt(item.unlockedAt) + ' 月达成' : '达成时间未记录';
    return '<div class="cyux-ach-item is-unlocked" data-cyux-state="unlocked">' +
      '<div class="cyux-ach-item-head"><b>' + e(item.title) + '</b><em>已达成</em></div>' +
      '<span class="cyux-ach-cond">' + e(item.condition) + '</span>' +
      '<span class="cyux-ach-time">' + e(at) + '</span>' +
      '</div>';
  }
  const value = Math.max(0, num(item.value, group.value));
  const threshold = Math.max(0, item.threshold);
  const remaining = threshold - value;
  const pct = threshold > 0 ? clamp(value / threshold * 100, 0, 100) : 0;
  const isLife = group.metric.composite === false || group.id === 'life';
  let progress;
  if(isLife){
    progress = '当前第 ' + fmtInt(value) + ' 月 / 目标第 ' + fmtInt(threshold) + ' 月' +
      (remaining > 0 ? ' · 再过 ' + fmtInt(remaining) + ' 个月' : ' · 已达门槛，等待记录');
  } else {
    progress = '当前综合值 ' + fmtInt(value) + ' / ' + fmtInt(threshold) +
      (remaining > 0 ? ' · 还差 ' + fmtInt(remaining) : ' · 已达门槛，等待记录');
  }
  return '<div class="cyux-ach-item is-locked" data-cyux-state="locked">' +
    '<div class="cyux-ach-item-head"><b>' + e(item.title) + '</b></div>' +
    '<span class="cyux-ach-cond">' + e(item.condition) + '</span>' +
    '<div class="cyux-ach-ibar" aria-hidden="true"><i style="width:' + e(pct.toFixed(1)) + '%"></i></div>' +
    '<span class="cyux-ach-progress">' + e(progress) + '</span>' +
    '</div>';
}

function renderGroup(group, openId, e){
  const items = group.items;
  const hasItems = items.length > 0;
  const done = hasItems ? items.every(function(x){ return x.unlocked; }) : (group.total > 0 && group.unlocked >= group.total);
  const nextVisible = items.find(function(x){
    return !x.unlocked && !x.hidden && x.threshold > 0;
  }) || null;
  const lockedHidden = items.filter(function(x){ return !x.unlocked && x.hidden; }).length;
  let summaryNext;
  if(!hasItems && !group.total){
    summaryNext = '暂无记录';
  } else if(done){
    summaryNext = GROUP_DONE_TEXT;
  } else if(nextVisible){
    const value = Math.max(0, num(nextVisible.value, group.value));
    const threshold = Math.max(0, nextVisible.threshold);
    const remaining = threshold - value;
    const isLife = group.metric.composite === false || group.id === 'life';
    if(isLife){
      summaryNext = '下一目标：' + nextVisible.title + '（第 ' + fmtInt(threshold) + ' 月' +
        (remaining > 0 ? '，再过 ' + fmtInt(remaining) + ' 个月' : '，已达门槛') + '）';
    } else {
      summaryNext = '下一目标：' + nextVisible.title + '（' + group.label + '综合值 ' + fmtInt(value) + ' / ' + fmtInt(threshold) +
        (remaining > 0 ? '，还差 ' + fmtInt(remaining) : '，已达门槛') + '）';
    }
  } else if(lockedHidden > 0){
    summaryNext = HIDDEN_REMAIN_TEXT;
  } else {
    summaryNext = '暂无可展示目标';
  }
  const itemsHtml = items.map(function(item){ return renderItem(item, group, e); }).join('');
  return '<details class="cyux-ach-group" data-cyux-group="' + e(group.id) + '"' + (openId === group.id ? ' open' : '') + '>' +
    '<summary>' +
      '<span class="cyux-ach-gsum-main"><b>' + e(group.label) + '</b><em>' + e(fmtInt(group.unlocked) + '/' + fmtInt(group.total)) + '</em></span>' +
      '<span class="cyux-ach-gsum-next">' + e(summaryNext) + '</span>' +
    '</summary>' +
    '<div class="cyux-ach-gbody">' +
      '<p class="cyux-ach-metric"><b>本卷口径</b>：' + e(group.metric.formula) + '</p>' +
      '<div class="cyux-ach-grid">' + itemsHtml + '</div>' +
    '</div>' +
    '</details>';
}

function emptyPanel(h, e){
  const inner = '<div class="cyux-ach">' +
    '<p class="cyux-ach-lead">' + LEAD_TEXT + '</p>' +
    '<div class="cyux-ach-empty"><b>成就图鉴暂时无法显示</b><span>请稍后再试，成就记录不会因此改变。</span></div>' +
    '</div>';
  if(h && typeof h.panelWrap === 'function') return h.panelWrap('achievements', '十卷 · 暂无成就记录', inner);
  return '<div class="modal-head v10-panel-head"><div class="v10-panel-title-wrap"><h2>成就图鉴</h2><div class="v10-panel-sub">' + e('十卷 · 暂无成就记录') + '</div></div></div>' +
    '<div class="modal-body v10-panel" data-v10panel="achievements">' + inner + '</div>';
}

function panel(s, h){
  h = h && typeof h === 'object' ? h : {};
  const esc = typeof h.esc === 'function' ? h.esc : fallbackEsc;
  const e = function(value){ return esc(str(value)); };
  try {
    const C = typeof window !== 'undefined' ? window.V10Core : null;
    if(!s || typeof s !== 'object' || !C) return emptyPanel(h, e);
    const model = loadModel(s, C);
    const gs = goalStateOf(model);
    const goal = renderGoal(gs, model, e);
    const recent = renderRecent(model, e);
    const total = model.total;
    const unlocked = model.unlocked;
    const pctNum = total > 0 ? Math.round(clamp(unlocked / total * 100, 0, 100) * 10) / 10 : 0;
    const pctText = total > 0 ? String(pctNum) + '%' : '0%';
    let stateLine;
    if(!total) stateLine = '暂无可展示的成就记录';
    else if(unlocked >= total) stateLine = '十卷全部圆满';
    else if(unlocked === 0) stateLine = '尚无达成记录，从下个目标开始';
    else stateLine = '已达成 ' + fmtInt(unlocked) + ' 项，还剩 ' + fmtInt(total - unlocked) + ' 项';
    const noteText = total > 0
      ? '十卷共 ' + fmtInt(total) + ' 项，隐藏成就在达成前只显示问号，达成后正常记录。'
      : '隐藏成就在达成前只显示问号，达成后正常记录。';
    const openId = gs.kind === 'goal' ? gs.candidate.group.id : (model.groups[0] ? model.groups[0].id : '');
    const groupsHtml = model.groups.map(function(group){ return renderGroup(group, openId, e); }).join('');
    const completeGroups = model.groups.filter(function(group){
      if(group.items.length) return group.items.every(function(x){ return x.unlocked; });
      return group.total > 0 && group.unlocked >= group.total;
    }).length;
    const inner = '<div class="cyux-ach">' +
      '<p class="cyux-ach-lead">' + LEAD_TEXT + '</p>' +
      '<section class="cyux-ach-hero" aria-label="成就总进度">' +
        '<div class="cyux-ach-hero-top">' +
          '<div class="cyux-ach-count"><b>' + e(fmtInt(unlocked)) + '</b><span>/ ' + e(fmtInt(total)) + '</span></div>' +
          '<div class="cyux-ach-hero-copy"><strong>总进度 ' + e(pctText) + '</strong><span>' + e(stateLine) + '</span></div>' +
        '</div>' +
        '<div class="cyux-ach-bar" role="progressbar" aria-label="成就总进度" aria-valuemin="0" aria-valuemax="' + e(fmtInt(total)) + '" aria-valuenow="' + e(fmtInt(unlocked)) + '"><i style="width:' + e(pctNum) + '%"></i></div>' +
        '<p class="cyux-ach-note">' + e(noteText) + '</p>' +
      '</section>' +
      '<section class="cyux-ach-block cyux-ach-goal" aria-label="下个目标">' +
        '<div class="cyux-ach-block-head"><h3>下个目标</h3><span>' + e(goal.meta) + '</span></div>' +
        goal.html +
      '</section>' +
      '<section class="cyux-ach-block cyux-ach-recent" aria-label="最近达成">' +
        '<div class="cyux-ach-block-head"><h3>最近达成</h3><span>' + e(recent.meta) + '</span></div>' +
        recent.html +
      '</section>' +
      '<section class="cyux-ach-block cyux-ach-volumes" aria-label="十卷成就">' +
        '<div class="cyux-ach-block-head"><h3>十卷图鉴</h3><span>' + e(fmtInt(completeGroups) + '/' + fmtInt(model.groups.length) + ' 卷已圆满') + '</span></div>' +
        '<div class="cyux-ach-groups">' + groupsHtml + '</div>' +
      '</section>' +
      '</div>';
    const subtitle = total > 0
      ? '十卷 · ' + fmtInt(total) + ' 项 · 已达成 ' + fmtInt(unlocked)
      : '十卷 · 暂无成就记录';
    if(typeof h.panelWrap === 'function') return h.panelWrap('achievements', subtitle, inner);
    return '<div class="modal-head v10-panel-head"><div class="v10-panel-title-wrap"><h2>成就图鉴</h2><div class="v10-panel-sub">' + e(subtitle) + '</div></div></div>' +
      '<div class="modal-body v10-panel" data-v10panel="achievements">' + inner + '</div>';
  } catch(_){
    return emptyPanel(h, e);
  }
}

function bindSpaceToggle(){
  if(typeof window === 'undefined' || typeof document === 'undefined' || !document.addEventListener) return;
  if(window.__cyuxAchSpaceBound) return;
  window.__cyuxAchSpaceBound = true;
  let keydownReached = false;
  document.addEventListener('keydown', function(ev){
    if(!ev || (ev.key !== ' ' && ev.code !== 'Space')) return;
    keydownReached = true;
  }, true);
  document.addEventListener('keyup', function(ev){
    if(!ev || (ev.key !== ' ' && ev.code !== 'Space')) return;
    const reached = keydownReached;
    keydownReached = false;
    if(reached) return;
    if(ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const target = ev.target;
    if(!target || !target.closest) return;
    const summary = target.closest('.cyux-ach details.cyux-ach-group > summary');
    if(!summary) return;
    const details = summary.parentNode;
    if(!details || details.tagName !== 'DETAILS') return;
    if(ev.preventDefault) ev.preventDefault();
    details.open = !details.open;
  }, false);
}
bindSpaceToggle();

window.CYUX = window.CYUX || {};
window.CYUX.achievements = Object.assign({}, window.CYUX.achievements || {}, {
  version:VERSION,
  panel:panel
});
})();
