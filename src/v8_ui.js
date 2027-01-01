(function(){
'use strict';
function stateNow(){ return typeof state !== 'undefined' ? state : null; }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function toastSafe(text){ try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 72)); } catch(_){} }
function found(s, key){ try { return !!(window.V6Discovery && V6Discovery.isFound(s, key)); } catch(_){ return false; } }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }

let codexQuery = '';
let codexType = '';

const STYLE = [
  '#v8NextStrip{margin:6px 0 7px;padding:7px 9px 6px;border:1px solid #e4dac8;border-radius:11px;background:#fbf7ee;box-shadow:0 1px 0 rgba(92,72,38,.04)}',
  '#v8NextStrip .v8-next-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:4px;color:#6a5a42;font-size:11px}',
  '#v8NextStrip .v8-next-head b{color:#3b3328;font-size:12px}',
  '#v8NextStrip .v8-next-row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:1px}',
  '#v8NextStrip .v8-next-row::-webkit-scrollbar{display:none}',
  '#v8ChainStrip{display:grid;gap:7px;margin:8px 0 2px}',
  '#v8ChainStrip .v8-chain{border:1px solid #e0d4bf;border-radius:12px;background:#fffaf1;overflow:hidden}',
  '#v8ChainStrip .v8-chain summary{min-height:44px;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;cursor:pointer;list-style:none}',
  '#v8ChainStrip .v8-chain summary::-webkit-details-marker{display:none}',
  '#v8ChainStrip .v8-chain summary b{font-size:12.5px;color:#352f27}',
  '#v8ChainStrip .v8-chain summary span{flex:0 0 auto;font-size:10.5px;color:#8a6a2b}',
  '#v8ChainStrip .v8-chain-body{padding:0 10px 10px;border-top:1px solid #eee4d3}',
  '#v8ChainStrip .v8-chain-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0 6px}',
  '#v8ChainStrip .v8-chain-actions .v8-btn{min-height:44px;padding:6px 4px;font-size:11px}',
  '.v8-next-btn{flex:0 0 auto;min-height:44px;max-width:250px;padding:7px 11px;border:1px solid #d8c9ac;border-radius:10px;background:#fffdf7;color:#4c3b25;text-align:left;font:inherit;font-size:11.5px;line-height:1.35}',
  '.v8-next-btn b{display:block;color:#2f2921;font-size:12px;font-weight:600}',
  '#v8EntryStrip{display:flex;gap:7px;overflow-x:auto;margin:9px 0 2px;padding:1px 0 3px;scrollbar-width:none}',
  '#v8EntryStrip::-webkit-scrollbar{display:none}',
  '.v8-entry-btn{flex:0 0 auto;min-height:44px;padding:6px 12px;border:1px solid #d9cfbd;border-radius:10px;background:#fffaf1;color:#4f4332;font:inherit;font-size:12px;font-weight:600}',
  '.v8-panel{display:grid;gap:8px;color:#352f27;font-size:12px;line-height:1.6;min-width:0}',
  '.v8-card{border:1px solid #e5dccb;border-radius:12px;background:#fffdf8;padding:10px 11px;min-width:0}',
  '.v8-card-head,.v8-section-head,.v8-row{display:flex;justify-content:space-between;align-items:baseline;gap:9px;min-width:0}',
  '.v8-card-head b,.v8-section-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:14px;color:#2f2820}',
  '.v8-card-head span,.v8-section-head span{font-size:11px;color:#8b6b38;flex:0 0 auto}',
  '.v8-section-head{padding:4px 1px 0;border-top:1px solid #eee5d7;margin-top:2px}',
  '.v8-note,.v8-meta{color:#675b4c;font-size:11.5px;line-height:1.6;overflow-wrap:anywhere}',
  '.v8-meta{color:#7a684d;margin-top:4px}',
  '.v8-row{padding:6px 0;border-top:1px solid #f0e9dc;font-size:11.5px}',
  '.v8-row:first-of-type{border-top:0}',
  '.v8-row b{color:#3d352a;flex:0 0 auto;max-width:46%}',
  '.v8-row span{color:#6f6252;text-align:right;overflow-wrap:anywhere}',
  '.v8-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:9px}',
  '.v8-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}',
  '.v8-choice-btn,.v8-btn,.v8-combat-btn{min-height:44px;border:1px solid #d9cfbd;border-radius:10px;background:#fffaf0;color:#4e422f;padding:7px 10px;font:inherit;font-size:11.5px;line-height:1.35;text-align:left}',
  '.v8-btn{text-align:center;font-weight:600}',
  '.v8-btn.primary,.v8-choice-btn.on,.v8-combat-btn.primary{background:#3f6758;color:#fffdf8;border-color:#35594c}',
  '.v8-btn.danger{background:#fff6f2;color:#923a2e;border-color:#e3beb5}',
  '.v8-choice-btn b,.v8-combat-btn b{display:block;font-size:12px;color:inherit}',
  '.v8-choice-btn small,.v8-combat-btn small{display:block;margin-top:2px;color:#766957;font-size:10.5px;line-height:1.35}',
  '.v8-choice-btn.on small,.v8-combat-btn.primary small{color:#e6f0eb}',
  '.v8-combat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:8px}',
  '.v8-combat-btn:disabled{opacity:.48}',
  '.v8-inline-btn{min-height:44px;margin:-10px 0 -10px 6px;padding:0 9px;border:1px solid #d8cdb8;border-radius:9px;background:#fffaf0;color:#5f4b2e;font:inherit;font-size:11px}',
  '.v8-chip{min-height:44px;padding:0 12px;border:1px solid #d9cfbd;border-radius:999px;background:#fffaf1;color:#62533f;font:inherit;font-size:11.5px}',
  '.v8-chip.on{background:#3f6758;border-color:#3f6758;color:#fff}',
  '.v8-chips,.v8-tags{display:flex;gap:6px;overflow-x:auto;padding:2px 0;scrollbar-width:none}',
  '.v8-tag{flex:0 0 auto;border:1px solid #d8ccb7;border-radius:999px;background:#fffaf0;padding:4px 8px;font-size:11px;color:#5c4b35}',
  '.v8-input{box-sizing:border-box;width:100%;min-height:44px;margin:7px 0 4px;border:1px solid #d9cfbd;border-radius:10px;background:#fff;padding:0 11px;color:#352d23;font:inherit;font-size:12px}',
  '.v8-empty,.v8-muted{color:#8b7e6c;font-size:11.5px}',
  '.v8-codex-item{display:grid;gap:3px;border:1px solid #e5dccb;border-radius:11px;padding:9px 10px;background:#fffdf8}',
  '.v8-codex-item span,.v8-codex-item small{color:#716453;font-size:11px}',
  '.v8-links{display:flex;gap:6px;flex-wrap:wrap;margin-top:3px}',
  '.v8-link-btn{min-height:44px;border:0;border-radius:9px;background:#f4eee2;color:#3f6758;padding:0 10px;font:inherit;font-size:11px}',
  '.v8-memory{display:grid;gap:2px;padding:7px 0;border-top:1px solid #efe6d7}',
  '.v8-memory span{font-size:10.5px;color:#8a7a64}',
  '.v8-memory b{font-size:11.5px;color:#3b3328;font-weight:500}',
  '.v8-bond{border:1px solid #e5dccb;border-radius:12px;background:#fffdf8;overflow:hidden}',
  '.v8-bond summary{min-height:44px;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;cursor:pointer;list-style:none}',
  '.v8-bond summary::-webkit-details-marker{display:none}',
  '.v8-bond summary b{font-size:12.5px;color:#352f27}',
  '.v8-bond summary b small{font-weight:500;color:#8a6b38}',
  '.v8-bond summary span{font-size:11px;color:#6f6252;text-align:right}',
  '.v8-bond-body{padding:8px 10px 10px;border-top:1px solid #efe6d7}',
  '.v8-recon{border:1px solid #d8ccb6;border-radius:11px;background:#fbf7ed;margin:0 0 9px;padding:0 10px;color:#443a2d}',
  '.v8-recon summary{min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;font-size:12px;font-weight:600}',
  '.v8-recon summary span{font-size:10.5px;color:#8a6a2b;font-weight:500}',
  '.v8-recon-body{padding:0 0 9px;font-size:11.5px;line-height:1.6}',
  '.v8-recon-line{color:#675b4c;margin-top:3px}',
  '#v8LegacyChoice{margin:10px 0;padding:10px;border:1px solid #dcc9a1;border-radius:12px;background:#fffaf0}',
  '#v8LegacyChoice .v8-choice-grid{grid-template-columns:minmax(0,1fr)}',
  '#v8LegacyChoice .v8-choice-btn{width:100%}',
  '.v8-focus{outline:2px solid #b78a3d;outline-offset:2px}',
  '.v8-hidden{display:none!important}',
  '.modal-body.v8-modal-body{max-width:100%;overflow-x:hidden;padding-bottom:14px}',
  '@media(min-width:800px){.modal-sheet:has(.v8-modal-body){max-width:720px;width:720px}}',
  '@media(max-width:360px){.v8-actions{grid-template-columns:minmax(0,1fr)}.v8-choice-grid,.v8-combat-grid{grid-template-columns:minmax(0,1fr)}}'
].join('\n');

function ensureStyles(){
  if(document.getElementById('v8Styles')) return;
  const style = document.createElement('style');
  style.id = 'v8Styles';
  style.textContent = STYLE;
  document.head.appendChild(style);
}

function pageEntries(s){
  const rows = [];
  const anyCore = ['worlds','dao','armory','cave','alchemy'].some(k => found(s, k));
  try {
    if(window.V8Objectives && V8Objectives.list(s, { limit:3 }).length) rows.push(['objectives', '目标板']);
    if(anyCore && window.V8Build) rows.push(['build', '构筑']);
    if(window.V8Bonds && V8Bonds.list(s).length) rows.push(['bonds', '人物网']);
    if(window.V8Codex && V8Codex.catalog(s).length) rows.push(['codex', '图鉴']);
    if(s.v8Legacy && (s.v8Legacy.history.length || s.v8Legacy.inherited.length)) rows.push(['legacy', '轮回账']);
  } catch(_){}
  return rows;
}
function entriesHtml(s){
  const rows = pageEntries(s);
  if(!rows.length) return '';
  return '<nav id="v8EntryStrip" aria-label="已发现世界工具">' + rows.map(row =>
    '<button type="button" class="v8-entry-btn" data-v8open="' + row[0] + '">' + esc(row[1]) + '</button>').join('') + '</nav>';
}

function chainStripHtml(s){
  if(!window.V8Chains || !V8Chains.ensure) return '';
  let ch = null;
  try { ch = V8Chains.ensure(s); } catch(_){}
  const active = ch && Array.isArray(ch.active) ? ch.active.slice(0, 2) : [];
  if(!active.length) return '';
  const now = Math.max(1, Math.round(Number(s && s.worldMonths) || 1));
  const actions = [['upgrade', '追下去'], ['counter', '反杀'], ['betray', '背叛'], ['pivot', '转线'], ['converge', '收束']];
  return '<section id="v8ChainStrip" aria-label="正在发生的事件链"><div class="v8-next-head"><b>正在发生的事</b><span>只列眼前，不列目录</span></div>' +
    active.map(row => {
      const cur = row.current || {};
      const left = Math.max(0, Math.round(Number(row.dueAt) || now) - now);
      return '<details class="v8-chain" data-v8chain-row="' + esc(row.id) + '"><summary><b>' + esc(row.title) + '</b><span>剩 ' + left + ' 月</span></summary>' +
        '<div class="v8-chain-body"><div class="v8-note">下一步：' + esc(cur.goal || '把这条线推到能收手的地方') + '</div>' +
        '<div class="v8-meta">阻碍：' + esc(cur.obstacle || '对方先一步封路') + ' · 代价：' + esc(cur.cost || '灵石 -8') + '</div>' +
        '<div class="v8-chain-actions">' + actions.map(a => '<button type="button" class="v8-btn" data-v8chain="' + a[0] + '" data-id="' + esc(row.id) + '">' + a[1] + '</button>').join('') + '</div>' +
        '<button type="button" class="v8-link-btn" data-v8open="objectives">打开命途目标板</button></div></details>';
    }).join('') + '</section>';
}

function nextStripHtml(s){
  let acts = [];
  try { if(window.V8Flow) acts = V8Flow.next(s).filter(x => x.kind !== 'scene').slice(0, 3); } catch(_){}
  if(!acts.length) return '';
  return '<section id="v8NextStrip" aria-label="下一件值得做"><div class="v8-next-head"><b>下一件值得做</b><span>做完就消失，不列固定任务</span></div><div class="v8-next-row">' +
    acts.map(act => '<button type="button" class="v8-next-btn" data-v8flow="' + esc(act.id) + '"><b>' + esc(act.text) + '</b>' + esc(act.hint || '') + '</button>').join('') +
    '</div></section>';
}

function injectPage(){
  const s = stateNow();
  if(!s || !s.created) return;
  ensureStyles();
  const main = document.getElementById('appMain');
  if(!main) return;
  const top = main.scrollTop;
  ['v8NextStrip','v8EntryStrip','v8ChainStrip'].forEach(id => { const row = document.getElementById(id); if(row) row.remove(); });
  const page = main.querySelector('[data-page="mingtu"]');
  if(page){
    const choiceBox = page.querySelector('#v4ChoiceBox');
    const next = nextStripHtml(s);
    if(next && choiceBox) choiceBox.insertAdjacentHTML('beforebegin', next);
    const chain = chainStripHtml(s);
    if(chain && choiceBox) choiceBox.insertAdjacentHTML('afterend', chain);
  }
  const holder = main.querySelector('[data-page="mingtu"]') || main.querySelector('[data-page="mingtu-result"]');
  if(holder){
    const entries = entriesHtml(s);
    if(entries) holder.insertAdjacentHTML('beforeend', entries);
  }
  if(top) main.scrollTop = top;
}

function combatActive(){
  let core = null, hunt = null;
  try { if(typeof battle !== 'undefined' && battle && !battle.over && document.getElementById('battleActions')) core = battle; } catch(_){}
  try { if(window.__v4Fight && !window.__v4Fight.over && document.querySelector('#modalRoot [data-v4act="huntMove"]')) hunt = window.__v4Fight; } catch(_){}
  return core || hunt || null;
}

function reconHtml(s, b){
  const r = V8Combat.recon(s, b);
  if(!r) return '';
  const actions = V8Combat.actionsHtml(s, b);
  if(!actions) return '';
  const parts = [];
  if(r.world) parts.push('界域：' + r.world.name + (r.lawSuppress ? ' · 压制生效' : r.lawBoost ? ' · 法则增益' : ''));
  if(r.dao) parts.push('帝经：《' + r.dao.name + '》' + r.dao.layer + ' 层' + (r.dao.unlocked ? ' · 神通已开' : ''));
  if(r.armory) parts.push('神兵：' + r.armory.name + ' · ' + r.armory.move + ' · ' + r.armory.stage + ' 阶');
  if(r.alchemy) parts.push('丹囊：' + (r.alchemy.pills.length ? r.alchemy.pills.map(x => x.key + '×' + x.count).join('、') : '无可用丹') + ' · 丹毒 ' + r.alchemy.poison);
  if(r.cave) parts.push('洞天：灵宠 ' + r.cave.beasts + ' · 设施 ' + r.cave.facilities + ' · 防御 ' + r.cave.defense);
  if(r.build && r.build.name && r.build.name !== '未定') parts.push('构筑：' + r.build.name + ' · 共鸣 ' + r.build.resonance);
  return '<section id="v8CombatBox" class="v8-recon"><details><summary>战前侦察 · ' + esc(r.target.name) + '<span>' + (r.target.breakWindow ? '破招窗口已现' : '意图 ' + esc(r.target.intent)) + '</span></summary>' +
    '<div class="v8-recon-body">' + parts.map(x => '<div class="v8-recon-line">' + esc(x) + '</div>').join('') +
    '<div class="v8-recon-line">对手法则：' + esc(r.target.law) + '</div></div></details>' +
    '<div class="v8-combat-grid">' + actions + '</div></section>';
}

function injectBattle(s, sheet, body){
  const b = combatActive();
  if(!b) {
    const old = document.getElementById('v8CombatBox');
    if(old) old.remove();
    return;
  }
  const html = reconHtml(s, b);
  const old = document.getElementById('v8CombatBox');
  if(old) old.remove();
  if(!html) return;
  let anchor = null;
  if(document.getElementById('battleActions')) anchor = document.getElementById('battleActions');
  if(!anchor){
    const huntBtn = sheet.querySelector('[data-v4act="huntMove"]');
    anchor = huntBtn ? huntBtn.parentElement : null;
  }
  if(!anchor){
    const modalBody = body || sheet.querySelector('.modal-body');
    if(modalBody) modalBody.insertAdjacentHTML('beforeend', html);
    return;
  }
  anchor.insertAdjacentHTML('beforebegin', html);
}

function rebirthHtml(s){
  const opts = V8Legacy.options(s).slice(0, 2);
  const selected = Array.isArray(s.v8Legacy && s.v8Legacy.selected) ? s.v8Legacy.selected : [];
  return '<section id="v8LegacyChoice"><div class="v8-card-head"><b>携往来世的少量遗产</b><span>最多选两件</span></div>' +
    '<div class="v8-choice-grid">' + opts.map(row => '<button type="button" class="v8-choice-btn ' + (selected.indexOf(row.id) >= 0 ? 'on' : '') + '" data-v8legacy="toggle" data-id="' + esc(row.id) + '"><b>' + esc(row.name) + '</b><small>得：' + esc(row.gain) + '</small><small>失：' + esc(row.cost) + '</small></button>').join('') + '</div>' +
    '<div class="v8-note">只带少量旧物、残页、道痕或旧账。代价在转世落地时结算，仍从 0 岁开局。</div></section>';
}
function injectRebirth(s, sheet){
  const confirm = sheet.querySelector('[data-v5rebirth="confirm"]');
  const old = document.getElementById('v8LegacyChoice');
  if(old) old.remove();
  if(!confirm) return;
  const body = sheet.querySelector('.modal-body');
  const actions = sheet.querySelector('.v5rb-actions');
  if(!body) return;
  const html = rebirthHtml(s);
  if(actions) actions.insertAdjacentHTML('beforebegin', html);
  else body.insertAdjacentHTML('beforeend', html);
}

function injectModal(){
  const s = stateNow();
  if(!s || !s.created) return;
  ensureStyles();
  const sheet = document.querySelector('#modalRoot .modal-sheet');
  if(!sheet) return;
  const body = sheet.querySelector('.modal-body');
  const top = body ? body.scrollTop : 0;
  try { injectBattle(s, sheet, body); } catch(_){}
  try { injectRebirth(s, sheet); } catch(_){}
  if(body && top) body.scrollTop = top;
}

function applyCodexFilter(){
  const panel = document.getElementById('v8CodexPanel');
  if(!panel) return;
  const q = codexQuery.trim().toLowerCase();
  let shown = 0;
  [...panel.querySelectorAll('.v8-codex-item')].forEach(item => {
    const type = item.getAttribute('data-v8type') || '';
    const text = item.getAttribute('data-v8text') || '';
    const ok = (!codexType || type === codexType) && (!q || text.indexOf(q) >= 0);
    item.classList.toggle('v8-hidden', !ok);
    if(ok) shown++;
  });
  let empty = document.getElementById('v8CodexNoMatch');
  if(!shown){
    if(!empty){
      empty = document.createElement('div');
      empty.id = 'v8CodexNoMatch';
      empty.className = 'v8-empty';
      empty.textContent = '没有已发现的匹配条目。';
      panel.appendChild(empty);
    }
  } else if(empty) empty.remove();
  const input = document.getElementById('v8CodexSearch');
  if(input && input.value !== codexQuery) input.value = codexQuery;
  [...panel.querySelectorAll('.v8-chip')].forEach(chip => {
    chip.classList.toggle('on', (chip.getAttribute('data-v8codexfilter') || '') === codexType);
  });
}

function refreshV8Panel(kind){
  const s = stateNow();
  const body = document.querySelector('#modalRoot .modal-body[data-v8panel]');
  if(!s || !body) return;
  const panel = body.getAttribute('data-v8panel') || kind;
  const top = body.scrollTop;
  let html = '';
  try {
    if(panel === 'objectives') html = V8Objectives.panelHtml(s);
    else if(panel === 'build') html = V8Build.panelHtml(s);
    else if(panel === 'bonds') html = V8Bonds.panelHtml(s) + (window.V8Bonds && V8Bonds.list ? '' : '');
    else if(panel === 'codex') html = V8Codex.panelHtml(s);
    else if(panel === 'legacy') html = V8Legacy.panelHtml(s);
    else if(panel === 'politics') html = V8Politics.panelHtml(s);
    else if(panel === 'trade') html = V8Trade.panelHtml(s);
  } catch(_){}
  if(!html){
    try { if(typeof closeModal === 'function') closeModal(); } catch(_){}
    return;
  }
  body.innerHTML = html;
  body.scrollTop = top;
  if(panel === 'codex') applyCodexFilter();
  injectModal();
}

function openEntry(key){
  const map = {
    objectives:() => window.V8Objectives && V8Objectives.openPanel(),
    build:() => window.V8Build && V8Build.openPanel(),
    bonds:() => window.V8Bonds && V8Bonds.openPanel(),
    codex:() => window.V8Codex && V8Codex.openPanel(),
    legacy:() => window.V8Legacy && V8Legacy.openPanel(),
    politics:() => window.V8Politics && V8Politics.openPanel(),
    trade:() => window.V8Trade && V8Trade.openPanel()
  };
  const fn = map[key];
  if(!fn) return false;
  const opened = !!fn();
  if(!opened) toastSafe('眼前还没有可展开的内容');
  return opened;
}

function runFlow(id){
  const s = stateNow();
  if(!s || !window.V8Flow) return;
  const res = V8Flow.run(s, id);
  if(!res || !res.ok){ toastSafe(res && res.msg ? res.msg : '这件事暂时做不成'); return; }
  if(res.scene) return;
  if(res.opened){ return; }
  toastSafe(res.text || '做成了。');
  const main = document.getElementById('appMain');
  const top = main ? main.scrollTop : 0;
  try { if(typeof renderGame === 'function') renderGame(); } catch(_){}
  setTimeout(() => { if(main) main.scrollTop = top; injectPage(); }, 0);
}

function handleTrade(el){
  const s = stateNow();
  const act = el.getAttribute('data-v8trade');
  let res = null;
  if(act === 'buy') res = V8Trade.buy(s, el.dataset.world, el.dataset.resource, num(el.dataset.qty, 1));
  else if(act === 'sell') res = V8Trade.sell(s, el.dataset.world, el.dataset.resource, num(el.dataset.qty, 1));
  else if(act === 'plan'){
    const mode = el.dataset.mode || 'guard';
    res = V8Trade.plan(s, {
      to:el.dataset.to, resource:el.dataset.resource, qty:num(el.dataset.qty, 1),
      guard:mode === 'guard' || mode === 'insure', insurance:mode === 'insure',
      smuggle:mode === 'smuggle', hoard:mode === 'hoard'
    });
  }
  toastSafe(res && res.ok ? (res.text || '已记入商路账本') : (res && res.msg ? res.msg : '商路动作未成'));
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  refreshV8Panel('trade');
}

document.addEventListener('click', function(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v8open],[data-v8flow],[data-v8chain],[data-v8objective],[data-v8build],[data-v8legacy],[data-v8trade],[data-v8politics],[data-v8codexfilter],[data-v8codexopen],[data-v8combat]') : null;
  if(!el || el.disabled) return;
  const s = stateNow();
  if(!s) return;
  ev.preventDefault();
  ev.stopPropagation();
  ev.stopImmediatePropagation();
  if(el.hasAttribute('data-v8open')){
    openEntry(el.getAttribute('data-v8open'));
    return;
  }
  if(el.hasAttribute('data-v8flow')){
    runFlow(el.getAttribute('data-v8flow'));
    return;
  }
  if(el.hasAttribute('data-v8chain')){
    const res = V8Chains.choose(s, el.getAttribute('data-id'), el.getAttribute('data-v8chain'));
    toastSafe(res && res.ok ? res.text : (res && res.msg ? res.msg : '这条线暂时推不动'));
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    const main = document.getElementById('appMain');
    const top = main ? main.scrollTop : 0;
    try { if(typeof renderGame === 'function') renderGame(); } catch(_){}
    setTimeout(() => { if(main) main.scrollTop = top; injectPage(); }, 0);
    return;
  }
  if(el.hasAttribute('data-v8objective')){
    const res = V8Objectives.act(s, el.getAttribute('data-id'), el.getAttribute('data-v8objective'));
    toastSafe(res && res.ok ? res.text : (res && res.msg ? res.msg : '这件事未能结算'));
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    refreshV8Panel('objectives');
    return;
  }
  if(el.hasAttribute('data-v8build')){
    const res = V8Build.switchBuild(s, el.getAttribute('data-id'));
    toastSafe(res && res.ok ? res.text : (res && res.msg ? res.msg : '构筑未能转过去'));
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    refreshV8Panel('build');
    return;
  }
  if(el.hasAttribute('data-v8legacy')){
    const id = el.getAttribute('data-id');
    const cur = Array.isArray(s.v8Legacy && s.v8Legacy.selected) ? s.v8Legacy.selected.slice() : [];
    const at = cur.indexOf(id);
    if(at >= 0) cur.splice(at, 1);
    else if(cur.length < 2) cur.push(id);
    const res = V8Legacy.select(s, cur);
    toastSafe(res && res.ok ? res.text : (res && res.msg ? res.msg : '遗产选择未改'));
    const sheet = document.querySelector('#modalRoot .modal-sheet');
    if(sheet && sheet.querySelector('[data-v5rebirth="confirm"]')) injectRebirth(s, sheet);
    else refreshV8Panel('legacy');
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    return;
  }
  if(el.hasAttribute('data-v8trade')){
    handleTrade(el);
    return;
  }
  if(el.hasAttribute('data-v8politics')){
    const res = V8Politics.help(s, el.getAttribute('data-world'));
    toastSafe(res && res.ok ? res.text : (res && res.msg ? res.msg : '无人肯在这时替你说话'));
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    refreshV8Panel('politics');
    return;
  }
  if(el.hasAttribute('data-v8codexfilter')){
    codexType = el.getAttribute('data-v8codexfilter') || '';
    applyCodexFilter();
    return;
  }
  if(el.hasAttribute('data-v8codexopen')){
    const key = el.getAttribute('data-v8codexopen');
    codexType = '';
    codexQuery = '';
    refreshV8Panel('codex');
    const item = document.querySelector('[data-v8key="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]');
    if(item && item.scrollIntoView) item.scrollIntoView({ block:'center' });
    return;
  }
  if(el.hasAttribute('data-v8combat')){
    const b = combatActive();
    const res = V8Combat.perform(s, b, el.getAttribute('data-v8combat'));
    toastSafe(res && res.ok ? res.text : (res && res.msg ? res.msg : '这一招未能落下'));
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    setTimeout(injectModal, 0);
  }
}, true);

document.addEventListener('input', function(ev){
  if(!ev.target || ev.target.id !== 'v8CodexSearch') return;
  codexQuery = ev.target.value || '';
  applyCodexFilter();
}, true);

function boot(){
  ensureStyles();
  if(window.V5Kernel && typeof V5Kernel.on === 'function'){
    V5Kernel.on('render', function(){ setTimeout(injectPage, 0); });
    V5Kernel.on('renderRestore', function(){ setTimeout(injectPage, 0); });
    V5Kernel.on('modalReady', function(){ setTimeout(function(){ injectPage(); injectModal(); }, 0); });
  }
  setTimeout(function(){ injectPage(); injectModal(); }, 0);
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V8UI = {
  version:'8.0.0', injectPage, injectModal, injectBattle, injectRebirth, openEntry, applyCodexFilter, pageEntries
};
})();
