/* 尘缘问道 V10.0 · 06 玩法总览与机缘说明 */
(function(){
'use strict';
const VERSION = '10.0.0';

function arr(v){ return Array.isArray(v) ? v : []; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function str(v, d){
  if(typeof v === 'string') return v;
  if(v == null) return d || '';
  return String(v);
}
function fallbackEsc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
  });
}
function escOf(h, v){ return h && typeof h.esc === 'function' ? h.esc(v) : fallbackEsc(v); }
function fallbackWrap(kind, sub, inner){
  const title = kind === 'links' ? '机缘说明' : '玩法总览';
  return '<div class="modal-head v10-panel-head"><div class="v10-panel-title-wrap"><h2>' + fallbackEsc(title) + '</h2>' +
    (sub ? '<div class="v10-panel-sub">' + fallbackEsc(sub) + '</div>' : '') +
    '</div><button type="button" class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v10-panel" data-v10panel="' + fallbackEsc(kind) + '">' + inner + '</div>';
}
function wrapOf(h, kind, sub, inner){
  return h && typeof h.panelWrap === 'function' ? h.panelWrap(kind, sub, inner) : fallbackWrap(kind, sub, inner);
}
function wire(){ return window.V10Wire || null; }
function monthOf(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function coreState(s){ return obj(s && s.v10Core); }
function linkRunsOf(s){ return obj(coreState(s).linkRuns); }
function linkLogsOf(s){ return arr(coreState(s).linkLogs); }
function linkCountOf(s){ return num(obj(coreState(s).counters).links, 0); }
function recentOf(s){ return arr(obj(coreState(s).ui).recent); }

const ENTRY_PHRASES = {
  'v10:story':'逆天改命 · 查看人生剧本',
  'v10:people':'万古红尘 · 查看故人与道侣',
  'v10:explore':'诸天远征 · 查看地图与秘境',
  'v10:combat':'一剑开天 · 查看功法与战斗',
  'v10:craft':'炼丹炼器 · 查看丹炉与制造',
  'v10:economy':'富甲诸天 · 查看商路与行情',
  'v10:estate':'洞府产业 · 查看洞府与灵田',
  'v10:v10sect':'宗门经营 · 查看山门与弟子',
  'v10:war':'万宗争霸 · 查看势力与战局',
  'v10:items':'诸天百宝 · 查看物品与材料',
  'v9:fate':'天命 · 查看本月任务',
  'v9:sect':'宗门大比 · 查看本月比试',
  'v9:auction':'诸天拍卖 · 查看在拍藏品',
  'v9:arena':'天骄榜 · 查看榜上名次',
  'v9:crew':'人物班底 · 查看班底近况',
  'v9:secret':'诸天秘境 · 查看秘境行踪',
  'v9:hype':'爽点连击 · 查看连击与震惊值',
  'v8:objectives':'目标板 · 查看当前目标',
  'v8:build':'构筑 · 查看当前构筑',
  'v8:bonds':'人物网 · 查看人物往来',
  'v8:codex':'图鉴 · 查看已见图鉴',
  'v8:legacy':'轮回账 · 查看前世账本'
};

const PANEL_LABELS = {
  ledger:'资源账本',
  saves:'多存档槽',
  codex:'修仙百科',
  appearance:'法相与外观',
  diagnostics:'诊断与修复',
  timeline:'人生时间轴',
  achievements:'成就图鉴',
  batch:'批量推进',
  links:'机缘说明'
};

const QUICK_PATHS = [
  ['ledger', '资源账本', '来源与撤销'],
  ['saves', '多存档槽', '备份与导入导出'],
  ['codex', '修仙百科', '属性与成长建议'],
  ['appearance', '法相与外观', '七重人生形态'],
  ['diagnostics', '诊断与修复', '完整性与错误'],
  ['timeline', '人生时间轴', '大事记与统计'],
  ['achievements', '成就图鉴', '200 项追求'],
  ['batch', '批量推进', '1 月到 10 年']
];

const GROUP_ORDER = ['命途', '修行', '人间', '百艺', '天下', '诸天', '其他'];

/* 每条机缘的消耗 / 获得 / 条件说明，数值与 src/v10_wire.js 中现有规则逐条对应，不参与结算。 */
const LINK_FACTS = {
  hype_to_fate:['震惊值 ×5', '天命点 +1', '震惊值不少于 5 点'],
  fate_to_insight:['天命点 ×4', '悟性 +1', '天命点不少于 4 枚'],
  fate_streak_to_arena:['无额外消耗', '擂台积分 +2', '天命连续签到至少 2 月'],
  fate_title_to_sect:['无额外消耗', '宗门声望 +2', '已拥有至少 1 个天命称号'],
  hype_combo_to_trade:['当地库存 ×1', '当地需求 +2', '爽点连击至少 2 层，且已有可交易商路资源'],
  sect_to_arena:['无额外消耗', '弟子忠诚 +2、擂台积分 +1', '宗门门下至少有 1 名弟子'],
  sect_to_auction:['无额外消耗', '鉴宝气运 +2', '宗门声望不少于 10'],
  sect_to_politics:['宗门贡献 ×15', '当地势力关系 +2', '宗门贡献不少于 15，且当地有主事势力'],
  sect_facility_to_armory:['无额外消耗', '神兵星材 +1', '宗门任一设施达到二阶'],
  sect_disciple_to_dao:['无额外消耗', '帝经残页 +1', '宗门门下至少有 1 名弟子'],
  auction_to_politics:['无额外消耗', '界域声望 +2', '拍卖声望不少于 5，且当地有主事势力'],
  auction_to_trade:['太初残诏金简库存 ×1', '残诏金简需求 +2', '拍卖会至少有 1 条成交记录'],
  auction_luck_to_secret:['无额外消耗', '秘境气运 +2', '拍卖鉴宝气运不少于 5'],
  auction_history_to_arena:['无额外消耗', '擂台积分 +2', '拍卖会至少有 1 条成交记录'],
  auction_exposure_to_heart:['黑市暴露度 ×1', '心魔 +1（负面）', '黑市暴露度大于 0'],
  arena_to_politics:['无额外消耗', '界域关系 +2', '天骄榜排名前 20，且当地有主事势力'],
  arena_win_to_hype:['无额外消耗', '震惊值与连击上涨', '擂台至少胜过 1 场'],
  arena_points_to_fate:['擂台积分 ×10', '天命点 +2', '擂台积分不少于 10'],
  arena_title_to_auction:['无额外消耗', '鉴宝气运 +1、拍卖声望 +1', '已拥有至少 1 个擂台称号'],
  arena_season_to_sect:['无额外消耗', '宗门贡献 +5', '天骄榜赛季数达到 2'],
  crew_trade_to_market:['当地库存 ×1', '当地商货 +1、当地需求 +1', '有在侧的经商追随者，且已有可交易商路资源'],
  crew_red_to_heal:['无额外消耗', '气血 +5', '有道侣且好感不少于 50'],
  crew_fighter_to_power:['无额外消耗', '追随者战力 +0.5', '有存活的战斗追随者'],
  crew_lover_to_sect:['无额外消耗', '弟子忠诚 +2', '有道侣（或好感不少于 75 的红颜），且门下至少有 1 名弟子'],
  crew_soothe_to_heart:['班底妒意 ×5', '心魔 -1', '班底妒意大于 0'],
  secret_ore_to_armory:['秘境神兵胚 ×1', '神兵星材（由秘境遗物转化）', '持有未使用的秘境神兵胚或矿类遗物'],
  secret_frag_to_dao:['秘境帝经残页 ×1', '帝经残篇（由秘境残页转化）', '持有未使用的秘境帝经残页遗物'],
  secret_herb_to_alchemy:['秘境仙草 ×1', '灵草材料（由秘境仙草转化）', '持有未使用的秘境仙草或灵草遗物'],
  secret_token_to_auction:['秘境令 ×1', '鉴宝气运 +3', '持有至少 1 枚秘境令'],
  secret_rival_to_arena:['无额外消耗', '擂台积分 +2', '秘境中至少有 1 名宿敌'],
  trade_route_to_politics:['无额外消耗', '界域关系 +1', '已探明至少 1 条商路，且当地有主事势力'],
  trade_goods_to_sect:['库存商货 ×1', '宗门贡献 +3', '商路库存中至少有 1 件商货'],
  trade_route_to_auction:['无额外消耗', '拍卖请柬 +1', '已探明至少 2 条商路'],
  trade_contract_to_hype:['无额外消耗', '震惊值与连击上涨', '至少有 1 支在途商队'],
  trade_inventory_to_sale:['库存商货 ×1', '按真实行情卖出所得灵石', '有库存商货且已探明商路'],
  politics_rep_to_arena:['无额外消耗', '擂台积分 +2', '当地主事势力声望不少于 3'],
  politics_relation_to_auction:['无额外消耗', '拍卖声望 +2', '与当地主事势力关系不少于 3'],
  politics_wanted_to_secret:['通缉 ×1', '秘境气运 +3', '当地通缉值大于 0'],
  politics_grudge_to_heart:['势力积怨 ×1', '心魔 +1（负面）', '当地势力积怨大于 0'],
  politics_embargo_to_trade:['禁运 ×1', '当地商路库存 +2', '当地禁运值大于 0，且已有可交易商路资源'],
  bonds_favor_to_crew:['无额外消耗', '追随者忠诚 +2', '有旧人欠情（人情不少于 1）且有存活追随者'],
  bonds_memory_to_insight:['无额外消耗', '悟性 +1', '有故人记忆（至少 1 段旧事）'],
  bonds_grudge_to_arena:['无额外消耗', '擂台积分 +2', '有故人怀怨（宿怨大于 0）'],
  bonds_relation_to_hype:['无额外消耗', '震惊值与连击上涨', '有故人关系深厚（关系分不少于 5）'],
  alchemy_bag_to_heal:['回春丹 ×1', '气血 +10', '背包中至少有 1 枚回春丹'],
  sword_art_to_armory:['悟性 ×1', '神兵星材 +1', '已习得至少 1 门功法，且神兵与天命模块可用'],
  craft_to_market:['当地库存 ×1', '当地需求 +1', '已入门百艺（有 craftSkill），且已有可交易商路资源'],
  v10sect_to_trade:['宗门物资 ×4', '可流通商货 +1', '宗门已建立且物资不少于 4，且已有可交易商路资源'],
  v10sect_to_politics:['宗门影响力 ×2', '界域关系 +2', '宗门已建立且影响力不少于 2，当地有主事势力'],
  v10sect_to_arena:['无额外消耗', '核心弟子忠诚 +2、擂台积分 +2', '宗门已建立且至少有 1 名核心弟子']
};

function entryPhrase(row){
  if(!row) return '查看玩法';
  if(ENTRY_PHRASES[row.id]) return ENTRY_PHRASES[row.id];
  if(row.label) return row.label + ' · 查看';
  if(row.desc) return row.desc;
  return '查看玩法';
}

function safeEntries(s){
  const W = wire();
  const out = [];
  const seen = new Set();
  if(!s || s.mortalDead || !W || typeof W.entries !== 'function') return out;
  try {
    arr(W.entries(s)).forEach(function(r){
      if(!r || !r.id) return;
      const id = str(r.id);
      if(!id || seen.has(id)) return;
      seen.add(id);
      out.push({
        id: id,
        api: str(r.api, ''),
        key: str(r.key, ''),
        label: str(r.label, '玩法'),
        group: str(r.group, '其他') || '其他',
        desc: str(r.desc, ''),
        source: str(r.source, '')
      });
    });
  } catch(_){ /* 入口来源异常时保留空目录，不伪造入口 */ }
  return out;
}

function safeLinks(s){
  const W = wire();
  const all = W && Array.isArray(W.links) ? W.links.slice() : [];
  const avail = [];
  if(W && typeof W.availableLinks === 'function' && s && !s.mortalDead){
    try {
      const seen = new Set();
      arr(W.availableLinks(s)).forEach(function(spec){
        if(!spec || !spec.id) return;
        const id = str(spec.id);
        if(!id || seen.has(id)) return;
        seen.add(id);
        avail.push(spec);
      });
    } catch(_){ /* 读取可促成列表失败时按未判断处理 */ }
  }
  return { all: all, avail: avail };
}

function linkFacts(spec){
  const id = str(spec && spec.id, '');
  const row = LINK_FACTS[id];
  const desc = str(spec && spec.desc, '查看规则说明');
  return {
    cost: row ? row[0] : '查看规则说明',
    gain: row ? row[1] : '查看规则说明',
    cond: row ? row[2] : desc,
    desc: desc,
    period: spec && spec.period === 'once' ? '仅一次' : '每月一次'
  };
}

function linkKeyOf(spec, s){
  return spec && spec.period === 'once' ? str(spec.id) : str(spec.id) + ':' + monthOf(s);
}

function linkStatus(spec, s, availIds, runs){
  if(s && s.mortalDead) return 'dead';
  if(spec && availIds && availIds[spec.id]) return 'ready';
  const key = linkKeyOf(spec, s);
  if(runs && Object.prototype.hasOwnProperty.call(runs, key)) return 'done';
  return 'unknown';
}

function statusText(status, spec){
  if(status === 'ready') return '此刻可促成';
  if(status === 'done') return spec && spec.period === 'once' ? '已触发 · 仅一次' : '本月已触发 · 下月可再促成';
  if(status === 'dead') return '此生已落幕';
  return '查看条件';
}

function linkCardHtml(spec, s, status, h, opts){
  opts = opts || {};
  const esc = function(v){ return escOf(h, v); };
  const facts = linkFacts(spec);
  const name = str(spec && spec.name, str(spec && spec.id, '机缘'));
  const from = str(spec && spec.from, '');
  const to = str(spec && spec.to, '');
  const badge = status === 'ready' && opts.inAll
    ? '可促成 · 见上方'
    : statusText(status, spec);
  const head = '<div class="cyux-link-head"><b>' + esc(name) + '</b><span class="cyux-badge ' + esc(status) + '">' + esc(badge) + '</span></div>' +
    '<div class="cyux-link-flow"><span>' + esc(from) + '</span><i>→</i><span>' + esc(to) + '</span></div>';
  const factHtml = '<div class="cyux-facts">' +
    '<div class="cyux-fact"><span>消耗</span><b>' + esc(facts.cost) + '</b></div>' +
    '<div class="cyux-fact"><span>获得</span><b>' + esc(facts.gain) + '</b></div>' +
    '<div class="cyux-fact wide"><span>条件</span><b>' + esc(facts.cond) + '</b></div>' +
    '<div class="cyux-fact wide"><span>周期</span><b>' + esc(facts.period) + '</b></div>' +
    '</div>';
  const descHtml = '<div class="cyux-link-desc">' + esc(facts.desc) + '</div>';
  let action = '';
  if(status === 'ready' && opts.inAll){
    action = '<div class="cyux-link-state">已在上方「当前可促成」列出，可前往确认。</div>';
  } else if(status === 'ready' || status === 'unknown'){
    const summary = status === 'ready' ? '确认促成 · 先看代价' : '查看条件 · 确认后再促成';
    const btnLabel = status === 'ready' ? '确认促成' : '确认尝试促成';
    const hint = status === 'ready'
      ? '确认后由现有规则结算，同一周期只结算一次。'
      : '未列入单次可促成清单，条件由现有规则再次校验；不满足时不会扣除资源。';
    action = '<details class="cyux-confirm"><summary>' + summary + '</summary>' +
      '<div class="cyux-confirm-body">' +
        '<div class="cyux-confirm-facts">消耗：' + esc(facts.cost) + '；获得：' + esc(facts.gain) + '；条件：' + esc(facts.cond) + '；周期：' + esc(facts.period) + '</div>' +
        '<div class="cyux-confirm-hint">' + hint + '</div>' +
        '<button type="button" class="v10-btn sm primary cyux-confirm-btn" data-v10ui="linkRun" data-id="' + esc(spec && spec.id) + '">' + btnLabel + '</button>' +
      '</div></details>';
  } else {
    action = '<div class="cyux-link-state">' + esc(statusText(status, spec)) + '</div>';
  }
  return '<div class="cyux-link-card ' + esc(status) + '" data-link-id="' + esc(spec && spec.id) + '">' + head + factHtml + descHtml + action + '</div>';
}

function groupByFrom(specs){
  const order = [];
  const map = {};
  specs.forEach(function(spec){
    const key = str(spec && spec.from, '其他') || '其他';
    if(!map[key]){ map[key] = []; order.push(key); }
    map[key].push(spec);
  });
  return order.map(function(key){ return { name: key, rows: map[key] }; });
}

function linkGroupsHtml(specs, s, availIds, runs, h, opts){
  opts = opts || {};
  return groupByFrom(specs).map(function(group){
    return '<div class="cyux-link-group">' +
      '<div class="cyux-link-group-title"><b>对应玩法 · ' + escOf(h, group.name) + '</b><span>' + group.rows.length + ' 条</span></div>' +
      group.rows.map(function(spec){
        const st = linkStatus(spec, s, availIds, runs);
        return linkCardHtml(spec, s, st, h, { inAll: !!opts.inAll });
      }).join('') +
      '</div>';
  }).join('');
}

function collectRecent(s, entryById){
  const out = [];
  const seen = new Set();
  recentOf(s).forEach(function(rec){
    if(!rec || typeof rec !== 'object') return;
    const kind = str(rec.kind, 'entry');
    const id = str(rec.id, '');
    if(!id) return;
    if(kind === 'entry'){
      const row = entryById[id];
      if(!row) return;
      const key = 'entry:' + id;
      if(seen.has(key)) return;
      seen.add(key);
      out.push({ kind: 'entry', id: id, label: row.label });
    } else if(kind === 'panel'){
      if(id === 'overview' || !PANEL_LABELS[id]) return;
      const key = 'panel:' + id;
      if(seen.has(key)) return;
      seen.add(key);
      out.push({ kind: 'panel', id: id, label: PANEL_LABELS[id] });
    }
  });
  return out.slice(0, 6);
}

function entriesByGroup(entries){
  const map = {};
  entries.forEach(function(row){
    const g = row.group || '其他';
    if(!map[g]) map[g] = [];
    map[g].push(row);
  });
  const keys = GROUP_ORDER.filter(function(k){ return map[k] && map[k].length; })
    .concat(Object.keys(map).filter(function(k){ return GROUP_ORDER.indexOf(k) < 0 && map[k].length; }));
  return keys.map(function(k){ return { name: k, rows: map[k] }; });
}

function entryButtonHtml(row, h){
  const esc = function(v){ return escOf(h, v); };
  return '<button type="button" class="v10-entry cyux-entry" data-v10ui="entry" data-id="' + esc(row.id) + '">' +
    '<b>' + esc(row.label) + '</b>' +
    '<span>' + esc(row.group || '玩法') + '</span>' +
    '<em>' + esc(entryPhrase(row)) + '</em>' +
    '</button>';
}

function recentHtml(s, recent, entries, h){
  const esc = function(v){ return escOf(h, v); };
  if(recent.length){
    return '<div class="cyux-recent">' + recent.map(function(rec){
      if(rec.kind === 'panel'){
        return '<button type="button" class="cyux-recent-chip" data-v10ui="openPanel" data-panel="' + esc(rec.id) + '">' +
          esc(rec.label) + '<i>最近</i></button>';
      }
      return '<button type="button" class="cyux-recent-chip" data-v10ui="entry" data-id="' + esc(rec.id) + '">' +
        esc(rec.label) + '<i>最近</i></button>';
    }).join('') + '</div>';
  }
  if(s && s.mortalDead){
    return '<div class="cyux-empty"><span>此生已落幕，最近使用已收起。</span>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="timeline">回看人生时间轴</button></div>';
  }
  if(entries.length){
    const first = entries[0];
    return '<div class="cyux-empty"><span>还没有最近使用记录，先从一项已解锁玩法开始。</span>' +
      '<button type="button" class="v10-btn sm" data-v10ui="entry" data-id="' + esc(first.id) + '">先打开「' + esc(first.label) + '」</button></div>';
  }
  return '<div class="cyux-empty"><span>还没有最近使用记录。先去命途落笔一段经历，解锁的玩法会收录在这里。</span>' +
    '<button type="button" class="v10-btn sm primary" data-v10ui="gotoMingtu">前往命途</button></div>';
}

function capNote(availCount, totalRules, h){
  const esc = function(v){ return escOf(h, v); };
  if(availCount >= 12){
    return '<div class="cyux-note cyux-cap">单次最多列出 12 条可促成机缘，这不是全部可促成数量；未列出的规则并未判定为条件不足。全部规则共 ' + esc(totalRules) + ' 条，可在机缘说明中逐条核对条件。</div>';
  }
  return '<div class="cyux-note">当前列出可促成机缘 ' + esc(availCount) + ' 条；单次上限 12 条，全部规则共 ' + esc(totalRules) + ' 条。</div>';
}

function overview(s, h){
  const esc = function(v){ return escOf(h, v); };
  s = s && typeof s === 'object' ? s : {};
  const dead = !!s.mortalDead;
  const entries = dead ? [] : safeEntries(s);
  const entryById = {};
  entries.forEach(function(row){ entryById[row.id] = row; });
  const recent = dead ? [] : collectRecent(s, entryById);
  const L = safeLinks(s);
  const runs = linkRunsOf(s);
  const availIds = {};
  L.avail.forEach(function(spec){ if(spec && spec.id) availIds[spec.id] = true; });

  let body = '';
  body += '<div class="cyux-dir">';
  body += '<div class="cyux-intro"><b>玩法总览</b><p>诸天，就是玩法总览：这里收录你已经解锁的玩法，按最近使用、当前能做、全部已发现整理。</p></div>';

  body += '<section class="cyux-section" data-cyux-section="recent">' +
    '<div class="cyux-sec-title"><b>最近使用</b><span>只留仍能打开的项目</span></div>' +
    recentHtml(s, recent, entries, h) + '</section>';

  body += '<section class="cyux-section" data-cyux-section="now">' +
    '<div class="cyux-sec-title"><b>当前能做</b><span>机缘跟在对应玩法之后</span></div>';
  if(dead){
    body += '<div class="cyux-empty"><span>此生已落幕，玩法与机缘入口已关闭。可先回看时间轴或打开存档槽。</span>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="timeline">回看人生时间轴</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="saves">打开存档槽</button></div>';
  } else if(L.avail.length){
    body += linkGroupsHtml(L.avail, s, availIds, runs, h) +
      capNote(L.avail.length, L.all.length, h) +
      '<button type="button" class="v10-btn block ghost" data-v10ui="openPanel" data-panel="links">查看全部机缘规则（' + esc(L.all.length) + ' 条）</button>';
  } else {
    body += '<div class="cyux-empty"><span>眼下没有可促成的机缘。先推进命途或打开一个已解锁玩法，机缘会随经历显化。</span>' +
      '<button type="button" class="v10-btn sm primary" data-v10ui="gotoMingtu">前往命途</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="links">查看全部规则（' + esc(L.all.length) + ' 条）</button></div>';
  }
  body += '</section>';

  body += '<section class="cyux-section" data-cyux-section="all">' +
    '<div class="cyux-sec-title"><b>全部已发现</b><span>按玩法分组，只列真实解锁项</span></div>';
  if(entries.length){
    body += entriesByGroup(entries).map(function(group){
      return '<div class="cyux-group">' +
        '<div class="cyux-group-title"><b>' + esc(group.name) + '</b><span>' + group.rows.length + ' 项</span></div>' +
        '<div class="cyux-entry-grid">' + group.rows.map(function(row){ return entryButtonHtml(row, h); }).join('') + '</div>' +
        '</div>';
    }).join('');
  } else if(dead){
    body += '<div class="cyux-empty"><span>此生已落幕，已解锁玩法不再开放。</span>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="timeline">回看人生时间轴</button></div>';
  } else {
    body += '<div class="cyux-empty"><span>还没有已解锁的玩法。先去命途落笔一段经历，解锁后会收录在这里。</span>' +
      '<button type="button" class="v10-btn sm primary" data-v10ui="gotoMingtu">前往命途</button></div>';
  }
  body += '</section>';

  body += '<section class="cyux-section" data-cyux-section="quick">' +
    '<div class="cyux-sec-title"><b>常用功能</b><span>账本、存档、百科、外观、诊断与时间轴</span></div>' +
    '<div class="cyux-quick-grid">' + QUICK_PATHS.map(function(q){
      return '<button type="button" class="cyux-quick" data-v10ui="openPanel" data-panel="' + esc(q[0]) + '"><b>' + esc(q[1]) + '</b><span>' + esc(q[2]) + '</span></button>';
    }).join('') + '</div></section>';

  body += '</div>';
  const subtitle = dead
    ? '玩法总览 · 此生已落幕'
    : '玩法总览 · ' + str(s.name, '无名修士') + ' · 已解锁 ' + entries.length + ' 项';
  return wrapOf(h, 'overview', subtitle, body);
}

function logRowsHtml(logs, h){
  const esc = function(v){ return escOf(h, v); };
  return logs.map(function(row){
    const from = str(row && row.from, '');
    const to = str(row && row.to, '');
    return '<div class="cyux-log-row"><time>第 ' + esc(num(row && row.at, 1)) + ' 月</time>' +
      '<b>' + esc(str(row && row.name, '机缘')) + '</b>' +
      '<span>' + esc(str(row && row.text, '')) + '</span>' +
      (from || to ? '<i>' + esc(from) + ' → ' + esc(to) + '</i>' : '') +
      '</div>';
  }).join('');
}

function logsHtml(s, h){
  const esc = function(v){ return escOf(h, v); };
  const all = linkLogsOf(s).slice().reverse();
  if(!all.length){
    return '<div class="cyux-empty"><span>还没有促成过机缘。先看「当前可促成」或回到玩法总览挑一件此刻能做的事。</span>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="overview">打开玩法总览</button></div>';
  }
  const recent = all.slice(0, 10);
  const older = all.slice(10);
  let html = '<div class="cyux-logs">' + logRowsHtml(recent, h) + '</div>';
  if(older.length){
    html += '<details class="cyux-older-logs"><summary>更早的促成记录（' + esc(older.length) + ' 条）</summary>' +
      '<div class="cyux-logs">' + logRowsHtml(older, h) + '</div></details>';
  }
  return html;
}

function links(s, h){
  const esc = function(v){ return escOf(h, v); };
  s = s && typeof s === 'object' ? s : {};
  const dead = !!s.mortalDead;
  const L = safeLinks(s);
  const runs = linkRunsOf(s);
  const availIds = {};
  L.avail.forEach(function(spec){ if(spec && spec.id) availIds[spec.id] = true; });
  const total = L.all.length;
  const totalLogs = linkLogsOf(s).length;

  let body = '';
  body += '<div class="cyux-dir">';
  body += '<div class="cyux-intro"><b>机缘说明</b><p>机缘说明：这里保留全部 ' + esc(total) + ' 条规则与近期记录；每条先写明消耗、获得、条件、周期，打开面板不会结算，需展开确认并按下按钮才会生效。</p></div>';

  if(dead){
    body += '<div class="cyux-empty"><span>此生已落幕，机缘暂歇，所有促成按钮已关闭。可先回看时间轴或打开存档槽。</span>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="timeline">回看人生时间轴</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="saves">打开存档槽</button></div>';
  }

  body += '<div class="cyux-summary"><span>全部规则 ' + esc(total) + ' 条</span>' +
    '<span>当前列出可促成 ' + esc(L.avail.length) + ' 条</span>' +
    '<span>单次上限 12 条</span>' +
    '<span>累计促成 ' + esc(linkCountOf(s)) + ' 次</span></div>';

  if(!dead){
    body += '<section class="cyux-section" data-cyux-section="ready">' +
      '<div class="cyux-sec-title"><b>当前可促成</b><span>来自现有规则的实时校验</span></div>';
    if(L.avail.length){
      body += linkGroupsHtml(L.avail, s, availIds, runs, h) + capNote(L.avail.length, total, h);
    } else {
      body += '<div class="cyux-empty"><span>眼下没有能促成的机缘。先推进命途或打开一个已解锁玩法，机缘会随经历出现。</span>' +
        '<button type="button" class="v10-btn sm primary" data-v10ui="gotoMingtu">前往命途</button></div>';
    }
    body += '</section>';
  }

  body += '<section class="cyux-section" data-cyux-section="logs">' +
    '<div class="cyux-sec-title"><b>最近促成</b><span>真实记录 ' + esc(totalLogs) + ' 条</span></div>' +
    logsHtml(s, h) + '</section>';

  body += '<section class="cyux-section" data-cyux-section="rules">' +
    '<div class="cyux-sec-title"><b>全部规则</b><span>按对应玩法分组 · 共 ' + esc(total) + ' 条</span></div>';
  if(total){
    body += linkGroupsHtml(L.all, s, availIds, runs, h, { inAll: true });
  } else {
    body += '<div class="cyux-empty"><span>暂时读取不到机缘规则。先回到玩法总览看看已解锁玩法。</span>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="overview">打开玩法总览</button></div>';
  }
  body += '</section>';
  body += '</div>';

  const subtitle = dead
    ? '机缘说明 · 全部 ' + total + ' 条 · 此生已落幕'
    : '机缘说明 · 全部 ' + total + ' 条 · 累计促成 ' + linkCountOf(s) + ' 次';
  return wrapOf(h, 'links', subtitle, body);
}

window.CYUX = window.CYUX || {};
window.CYUX.directory = window.CYUX.directory || {};
Object.assign(window.CYUX.directory, {
  version: VERSION,
  overview: overview,
  links: links
});
})();
