import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { assert, finish } = makeReporter('UX06Directory');

console.log('\n[1] 静态门禁：职责文件、模块形态与入口发现改动');
{
  const modulePath = path.join(root, 'src/v10_ux_directory.js');
  const cssPath = path.join(root, 'src/styles/ux-directory.css');
  const testPath = path.join(root, 'tests/ux-06-directory.test.mjs');
  const docPath = path.join(root, 'docs/ux/06-directory.md');
  assert(fs.existsSync(modulePath) && fs.existsSync(cssPath) && fs.existsSync(testPath) && fs.existsSync(docPath), '职责文件齐全（模块、样式、测试、交接文档）');
  const mod = fs.readFileSync(modulePath, 'utf8');
  const css = fs.readFileSync(cssPath, 'utf8');
  const v8 = fs.readFileSync(path.join(root, 'src/v8_ui.js'), 'utf8');
  const wire = fs.readFileSync(path.join(root, 'src/v10_wire.js'), 'utf8');
  const version = fs.readFileSync(path.join(root, 'version.js'), 'utf8');
  assert(version.includes("'10.0.0'") && version.includes('chenyuan-v100-10.0.0'), '版本保持 10.0.0 / chenyuan-v100-10.0.0，未改发布版本');
  assert(/^(?:\/\*[\s\S]*?\*\/\s*)?\(function\(\)\{[\s\S]*\}\)\(\);\s*$/.test(mod.trim()), '新模块使用 IIFE 包裹');
  assert(/window\.CYUX\s*=\s*window\.CYUX\s*\|\|\s*\{\}/.test(mod) && /Object\.assign\(window\.CYUX\.directory/.test(mod), '按 CYUX 命名空间扩展自己的属性，不覆盖别人的模块');
  assert(!/document\.|addEventListener|setTimeout|setInterval|MutationObserver|Math\.random|Date\.now|\bNaN\b|\bInfinity\b|\bforce\b/.test(mod), '模块无 DOM 监听、全局定时器、随机/时钟、NaN/Infinity 或 force');
  assert(!/旧版已发现玩法|个真实入口/.test(mod) && !/旧版已发现玩法/.test(wire), '旧文案“旧版已发现玩法”已从入口来源与目录模块替换');
  assert(/window\.V8UI\s*=\s*\{[\s\S]*pageEntries/.test(v8), 'V8UI 导出 pageEntries(s)');
  assert(/V8UI\.pageEntries\(s\)/.test(wire) && /#v8EntryStrip \[data-v8open\]/.test(wire), 'V10Wire.entryList 优先 pageEntries(s) 并保留 DOM 兼容回退');
  assert(/\.cyux-dir/.test(css) && /\.cyux-confirm/.test(css) && !/@import|url\(\s*['"]?https?:/i.test(css), '独立样式覆盖目录与确认区，且无外部资源依赖');
}

const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;

try {
  await startFresh(page);

  await page.evaluate(() => {
    window.__ux06Base = JSON.parse(JSON.stringify(state));
    window.__ux06 = {
      esc(v){
        return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
          return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
        });
      },
      h: {
        esc(v){ return window.__ux06.esc(v); },
        panelWrap(kind, sub, inner){
          const titles = { overview:'诸天总览', links:'跨系统联动' };
          return '<div class="modal-head v10-panel-head"><div class="v10-panel-title-wrap"><h2>' + titles[kind] + '</h2>' +
            (sub ? '<div class="v10-panel-sub">' + window.__ux06.esc(sub) + '</div>' : '') +
            '</div><button type="button" class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
            '<div class="modal-body v10-panel" data-v10panel="' + kind + '">' + inner + '</div>';
        }
      },
      open(kind){
        try { closeModal(); } catch(_){ /* modal may be closed already */ }
        const html = kind === 'overview' ? CYUX.directory.overview(state, window.__ux06.h) : CYUX.directory.links(state, window.__ux06.h);
        window.openModal(html, false);
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        if(sheet) sheet.classList.add('v10-modal');
        return html;
      },
      snap(){
        const c = state.v10Core || {};
        const h = state.v9Hype || {};
        const f = state.v9Fate || {};
        const se = state.v9Secret || {};
        const au = state.v9Auction || {};
        const ar = state.v9Arena || {};
        return JSON.stringify({
          stones:state.stones, insight:state.insight, hp:state.hp, mp:state.mp, qi:state.qi, heartDemon:state.heartDemon,
          age:state.ageMonths, month:state.worldMonths, bag:state.bag,
          hype:h.value, combo:h.combo, fate:f.points, streak:f.streak, titles:f.titles,
          tokens:se.tokens, secretLuck:se.luck, auctionLuck:au.luck, auctionRep:au.reputation, arena:ar.points,
          runs:c.linkRuns || {}, logs:(c.linkLogs || []).length, tx:(c.tx || []).length, links:(c.counters && c.counters.links) || 0
        });
      },
      rich(seed){
        const s = JSON.parse(JSON.stringify(window.__ux06Base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed || 'ux06-rich';
        s.name = '目录测试道人';
        s.worldMonths = 120; s.ageMonths = 360; s.realm = 10; s.layer = 3;
        s.hp = 50; s.mp = 50; s.energy = 80; s.heartDemon = 10;
        s.stones = 100000; s.insight = 50; s.qi = 0; s.lifespanBonusYears = 5;
        s.karma = Object.assign({}, s.karma || {}, { insight:50, good:10 });
        s.bag = Object.assign({}, s.bag || {}, { healPill:5, lingcao:10 });
        s.techniques = [{ id:'t_sword', name:'青冥剑诀' }];
        s.v34 = Object.assign({}, s.v34 || {}, { craftSkill:{ level:3, xp:0 } });
        s.v6Discovery = { found:{ worlds:{at:110}, dao:{at:110}, armory:{at:110}, cave:{at:110}, alchemy:{at:110}, auction:{at:110}, sect:{at:110}, dungeon:{at:110}, people:{at:110}, rivals:{at:110} }, introduced:{} };
        s.v7Cosmos = V7Cosmos.ensure(s);
        s.v7Cosmos.unlocked = true; s.v7Cosmos.currentWorldId = 'qingming';
        s.v7Cosmos.visited = Object.assign({}, s.v7Cosmos.visited || {}, {
          qingming:{ firstAt:1, lastAt:120, visits:3 }, xingxu:{ firstAt:1, lastAt:120, visits:2 }, taichu:{ firstAt:1, lastAt:120, visits:2 }
        });
        const pol = V8Politics.ensure(s);
        const qw = pol.worlds.qingming; qw.embargo = 2;
        const faction = qw.factions[0];
        faction.relation = 20; faction.reputation = 20; faction.wanted = 2; faction.grudge = 2;
        const tr = V8Trade.ensure(s);
        tr.known = Object.assign({}, tr.known, { qingming:1, xingxu:1, taichu:1 });
        tr.inventory = Object.assign({}, tr.inventory, { '青冥剑髓':5 });
        tr.warehouse = Math.max(12, tr.warehouse);
        tr.contracts = [{ id:'c1', from:'qingming', to:'xingxu', goods:'青冥剑髓', qty:1, arriveAt:130 }];
        const bd = V8Bonds.ensure(s);
        bd.people = Object.assign({}, bd.people, {
          n_lin:{ id:'n_lin', name:'林晚照', faction:'青冥剑宗', alive:true, relationScore:20, relation:20, favors:2, grudges:2, memory:[{ at:100, text:'旧事', tag:'故人' }] }
        });
        const hy = V9Hype.ensure(s); hy.value = 60; hy.combo = 3;
        const fa = V9Fate.ensure(s); fa.points = 20; fa.streak = 3; fa.titles = ['天命之子'];
        const xs = V9Sect.ensure(s);
        xs.prestige = 30; xs.contribution = 40;
        xs.disciples = [{ id:'d1', name:'顾照夜', alive:true, loyalty:50 }];
        xs.facilities = { mine:{ lv:2 } };
        const au = V9Auction.ensure(s);
        au.reputation = 20; au.luck = 10; au.exposure = 2; au.invites = 1;
        au.history = [{ at:100, text:'旧拍' }];
        const ar = V9Arena.ensure(s);
        ar.rank = 5; ar.points = 20; ar.wins = 2; ar.season = 2; ar.titles = [{ id:'first', name:'诸天第一天骄', at:1, desc:'诸天总榜第一' }];
        const cr = V9Crew.ensure(s);
        cr.jealousy = 20;
        cr.reds = [{ id:'r1', name:'苏青', alive:true, favor:60, stage:'道侣', archetype:'剑修', memory:[] }];
        cr.followers = [
          { id:'f1', name:'阿青', alive:true, status:'在侧', specialty:'经商', loyalty:40, power:2 },
          { id:'f2', name:'石猛', alive:true, status:'在侧', specialty:'战斗', loyalty:40, power:2 }
        ];
        const se = V9Secret.ensure(s);
        se.tokens = 3; se.luck = 10; se.rivals = [{ name:'血衣客', power:5 }];
        se.relics = [
          { id:'rel_ore', name:'神兵胚·星髓', type:'神兵胚', used:false },
          { id:'rel_frag', name:'帝经残页', type:'帝经残页', used:false },
          { id:'rel_herb', name:'仙草', type:'仙草', used:false }
        ];
        V10Sect.createSect(s, {
          name:'联动问道宗', title:'开山祖师', badge:'道', motto:'大道同行', technique:'万象归元经',
          alignment:'neutral', site:'qingfeng', recruitStandard:'balanced', route:'comprehensive'
        }, { free:true });
        const v10s = V10Sect.ensure(s);
        v10s.resources.supplies = 100; v10s.resources.influence = 20;
        if(!Array.isArray(v10s.coreDisciples) || !v10s.coreDisciples.some(d => d && d.alive !== false)){
          v10s.coreDisciples = v10s.coreDisciples || [];
          v10s.coreDisciples.push({ id:'cd1', personId:'cd1', name:'核心弟子', alive:true, loyalty:50, realm:6 });
        }
        V10Core.ensure(s);
        V10Wire.ensureAll(s);
        const lg = V8Legacy.ensure(s);
        lg.history = [{ at:100, text:'旧世因缘' }];
        V8Codex.sync(s);
        return s;
      },
      noLinks(){
        const s = JSON.parse(JSON.stringify(window.__ux06Base));
        s.created = true; s.mortalV4 = true; s.worldSeed = 'ux06-nolinks';
        s.name = '无机缘道人'; s.worldMonths = 1; s.ageMonths = 0;
        s.techniques = [];
        s.v34 = Object.assign({}, s.v34 || {}); delete s.v34.craftSkill;
        s.bag = Object.assign({}, s.bag || {}); delete s.bag.healPill;
        V10Wire.ensureAll(s);
        const se = V9Secret.ensure(s); se.tokens = 0; se.relics = []; se.open = []; se.rivals = [];
        const hy = V9Hype.ensure(s); hy.value = 0; hy.combo = 0;
        const fa = V9Fate.ensure(s); fa.points = 0; fa.streak = 0; fa.titles = []; fa.signedMonth = 0;
        const au = V9Auction.ensure(s); au.luck = 0; au.reputation = 0; au.history = []; au.exposure = 0; au.invites = 0;
        const ar = V9Arena.ensure(s); ar.points = 0; ar.rank = 0; ar.wins = 0; ar.season = 0; ar.titles = [];
        const cr = V9Crew.ensure(s); cr.reds = []; cr.followers = []; cr.disciples = []; cr.jealousy = 0;
        const xs = V9Sect.ensure(s); xs.prestige = 0; xs.contribution = 0; xs.disciples = []; xs.facilities = {}; xs.wars = []; xs.history = [];
        const pol = V8Politics.ensure(s);
        Object.keys(pol.worlds || {}).forEach(wid => {
          const w = pol.worlds[wid];
          if(!w) return;
          w.embargo = 0;
          (w.factions || []).forEach(f => { f.relation = 0; f.reputation = 0; f.wanted = 0; f.grudge = 0; });
        });
        const tr = V8Trade.ensure(s); tr.known = {}; tr.inventory = {}; tr.contracts = [];
        const bd = V8Bonds.ensure(s); bd.people = {};
        V10Core.ensure(s);
        return s;
      }
    };
  });

  console.log('\n[2] 新档：0 岁开局、玩法总览首句、分组、路径与入口来源');
  {
    const res = await page.evaluate(() => {
      state = JSON.parse(JSON.stringify(window.__ux06Base));
      currentTab = 'mingtu';
      try { closeModal(); } catch(_){ /* closed */ }
      renderGame();
      V10Wire.ensureAll(state);
      const before = window.__ux06.snap();
      const entries = V10Wire.entries(state);
      const avail = V10Wire.availableLinks(state);
      const html = CYUX.directory.overview(state, window.__ux06.h);
      const linksHtml = CYUX.directory.links(state, window.__ux06.h);
      const after = window.__ux06.snap();
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const box = document.createElement('div');
      box.innerHTML = html;
      const entryIds = entries.map(e => e.id);
      const domIds = [...box.querySelectorAll('[data-cyux-section="all"] [data-v10ui="entry"]')].map(x => x.getAttribute('data-id'));
      const ovLinkIds = [...box.querySelectorAll('[data-v10ui="linkRun"]')].map(x => x.getAttribute('data-id'));
      const quickPanels = ['ledger', 'saves', 'codex', 'appearance', 'diagnostics', 'timeline'].filter(p => html.includes('data-panel="' + p + '"'));
      return {
        age: state.ageMonths, created: !!state.created, mortalV4: !!state.mortalV4,
        entries, entryIds, domIds, avail: avail.map(x => x.id), ovLinkIds,
        hasOverviewWrap: html.includes('data-v10panel="overview"') && html.includes('modal-head v10-panel-head'),
        hasLinksWrap: linksHtml.includes('data-v10panel="links"') && linksHtml.includes('modal-head v10-panel-head'),
        firstSentence: text.includes('诸天，就是玩法总览：这里收录你已经解锁的玩法'),
        sections: ['最近使用', '当前能做', '全部已发现', '常用功能'].filter(s => html.includes('<b>' + s + '</b>')),
        quickPanels,
        badCopy: /旧版已发现玩法|个真实入口/.test(html + linksHtml),
        pure: before === after,
        rules: V10Wire.links.length,
        linksHasAll: V10Wire.links.every(r => linksHtml.includes('data-link-id="' + r.id + '"')),
        linksFallback: linksHtml.includes('查看规则说明'),
        linksHasCond: linksHtml.includes('查看条件'),
        linksBadCond: linksHtml.includes('条件不足'),
        linksCap: linksHtml.includes('单次上限 12 条'),
        linksFacts: linksHtml.includes('秘境令 ×1') && linksHtml.includes('鉴宝气运 +3') && linksHtml.includes('消耗') && linksHtml.includes('获得') && linksHtml.includes('条件') && linksHtml.includes('周期'),
        recentEmptyStep: html.includes('data-v10ui="gotoMingtu"') || html.includes('data-v10ui="entry"')
      };
    });
    assert(res.age === 0 && res.created && res.mortalV4, '新档保持 0 岁自由开局', { age:res.age });
    assert(res.hasOverviewWrap && res.hasLinksWrap, '分别返回 h.panelWrap(overview/links, 副标题, 内容)');
    assert(res.firstSentence && res.sections.length === 4, '首句说明玩法总览收录已解锁玩法，并包含最近使用/当前能做/全部已发现/常用功能', res.sections);
    assert(res.quickPanels.length === 6, '保留账本、存档、百科、外观、诊断、时间轴路径', res.quickPanels);
    assert(!res.badCopy, '总览与机缘面板不含旧文案');
    assert(res.entryIds.length > 0 && res.entryIds.every(id => res.domIds.includes(id)) && res.domIds.length === res.entryIds.length, '总览入口与 V10Wire.entries(s) 完全一致，只列真实解锁项', { entries:res.entryIds, dom:res.domIds });
    assert(res.entries.every(e => e.desc && !/旧版已发现玩法/.test(e.desc)), '入口记录使用短句描述', res.entries.map(e => [e.id, e.desc]));
    assert(res.pure, '打开总览与机缘面板不消耗资源、不写联动记录');
    assert(res.ovLinkIds.length === res.avail.length && res.ovLinkIds.every(id => res.avail.includes(id)), '总览中的机缘按钮只对应 availableLinks 的条目', { avail:res.avail, buttons:res.ovLinkIds });
    assert(res.rules === 50 && res.linksHasAll && !res.linksFallback, '机缘面板保留全部 50 条规则且每条都有消耗/获得/条件/周期说明');
    assert(res.linksHasCond && !res.linksBadCond && res.linksCap && res.linksFacts, '无法判断写查看条件、不写条件不足，说明秘境令换情报代价并标明 12 条上限');
    assert(res.recentEmptyStep, '没有最近记录时给出实际可做的一步');
    assert(errors.length === 0, '新档运行期 0 pageerror', errors);
  }

  console.log('\n[3] 丰富旧档：最近使用校验、入口分组、机缘规则与近期记录');
  {
    const res = await page.evaluate(() => {
      const s = window.__ux06.rich('ux06-rich');
      const c = V10Core.ensure(s);
      c.ui.recent = [
        { kind:'entry', id:'v9:fate', label:'天命', at:120 },
        { kind:'entry', id:'v10:explore', label:'诸天远征', at:120 },
        { kind:'entry', id:'v8:codex', label:'图鉴', at:120 },
        { kind:'entry', id:'v10:ghost', label:'失效旧入口', at:120 },
        { kind:'entry', id:'v10:items', label:'诸天百宝', at:120 },
        { kind:'panel', id:'ledger', label:'资源账本', at:120 },
        { kind:'panel', id:'bogus', label:'失效面板', at:120 },
        { kind:'entry', id:'v9:fate', label:'天命重复', at:120 }
      ];
      c.linkRuns = { 'hype_to_fate:120': { id:'hype_to_fate', at:120, count:1 } };
      c.linkLogs = Array.from({ length:12 }, (_, i) => ({
        at:110 + i, id:'hype_to_fate', name:'万众惊愕化作天命', from:'爽点', to:'天命', text:'第' + (i + 1) + '条真实促成记录'
      }));
      c.counters.links = 12;
      state = s;
      V10Wire.ensureAll(state);
      const entries = V10Wire.entries(state);
      const avail = V10Wire.availableLinks(state);
      const html = CYUX.directory.overview(state, window.__ux06.h);
      const linksHtml = CYUX.directory.links(state, window.__ux06.h);
      const box = document.createElement('div'); box.innerHTML = html;
      const lbox = document.createElement('div'); lbox.innerHTML = linksHtml;
      const recentChips = [...box.querySelectorAll('[data-cyux-section="recent"] .cyux-recent-chip')].map(x => ({
        kind: x.hasAttribute('data-panel') ? 'panel' : 'entry',
        id: x.getAttribute('data-panel') || x.getAttribute('data-id')
      }));
      const allIds = [...box.querySelectorAll('[data-cyux-section="all"] [data-v10ui="entry"]')].map(x => x.getAttribute('data-id'));
      const counts = {
        v8: entries.filter(e => e.source === 'v8').length,
        v9: entries.filter(e => e.source === 'v9').length,
        v10: entries.filter(e => e.source === 'v10').length
      };
      const rulesIds = [...lbox.querySelectorAll('[data-cyux-section="rules"] [data-link-id]')].map(x => x.getAttribute('data-link-id'));
      const readyIds = [...lbox.querySelectorAll('[data-cyux-section="ready"] [data-link-id]')].map(x => x.getAttribute('data-link-id'));
      const doneCard = lbox.querySelector('[data-cyux-section="rules"] [data-link-id="hype_to_fate"]');
      const secretCard = lbox.querySelector('[data-link-id="secret_token_to_auction"]');
      const groupTitles = [...lbox.querySelectorAll('[data-cyux-section="rules"] .cyux-link-group-title b')].map(x => x.textContent);
      return {
        counts, entries: entries.map(e => e.id), avail: avail.map(x => x.id),
        recentChips, allIds, allUnique: new Set(allIds).size === allIds.length,
        hasPhrases: html.includes('天命 · 查看本月任务') && html.includes('逆天改命 · 查看人生剧本') && html.includes('图鉴 · 查看已见图鉴'),
        hasOld: /旧版已发现玩法|个真实入口/.test(html + linksHtml),
        invalidGone: !html.includes('失效旧入口') && !html.includes('v10:ghost') && !html.includes('v10:items') && !html.includes('bogus'),
        rulesIds, rulesUnique: new Set(rulesIds).size, readyIds,
        doneText: doneCard ? doneCard.innerText : '', doneButtons: doneCard ? doneCard.querySelectorAll('[data-v10ui="linkRun"]').length : -1,
        doneClass: doneCard ? doneCard.className : '',
        secretText: secretCard ? secretCard.innerText : '',
        groupTitles,
        logsAllKept: Array.from({ length:12 }, (_, i) => linksHtml.includes('第' + (i + 1) + '条真实促成记录')).every(Boolean),
        logsOlder: linksHtml.includes('更早的促成记录（2 条）'),
        logsCount: c.linkLogs.length,
        cap: linksHtml.includes('单次最多列出 12 条') && linksHtml.includes('不是全部可促成数量')
      };
    });
    assert(res.counts.v8 >= 1 && res.counts.v9 >= 1 && res.counts.v10 >= 1, '丰富旧档入口同时包含 V8/V9/V10 真实模块', res.counts);
    assert(JSON.stringify(res.recentChips) === JSON.stringify([
      { kind:'entry', id:'v9:fate' }, { kind:'entry', id:'v10:explore' }, { kind:'entry', id:'v8:codex' }, { kind:'panel', id:'ledger' }
    ]), '最近使用保留可打开项、过滤失效/锁定/未知面板并按稳定 ID 去重', res.recentChips);
    assert(res.allIds.length === res.entries.length && res.allUnique && res.entries.every(id => res.allIds.includes(id)), '全部已发现与真实入口一致且不重复罗列', { entries:res.entries.length, dom:res.allIds.length });
    assert(res.hasPhrases && !res.hasOld && res.invalidGone, '使用“天命 · 查看本月任务”等短句，失效最近项不出现');
    assert(res.rulesIds.length === 50 && res.rulesUnique === 50, '全部规则保留 50 条且不重复', { total:res.rulesIds.length, unique:res.rulesUnique });
    assert(res.readyIds.length === res.avail.length && res.readyIds.every(id => res.avail.includes(id)), '当前可促成与 availableLinks 一致', { ready:res.readyIds.length, avail:res.avail.length });
    assert(res.avail.length === 12 && res.cap, '超过 12 条时说明单次上限，不把 12 当全量');
    assert(/本月已触发/.test(res.doneText) && res.doneButtons === 0 && /done/.test(res.doneClass), '已触发规则显示状态且不再提供促成按钮', res.doneText);
    assert(res.secretText.includes('秘境令 ×1') && res.secretText.includes('鉴宝气运 +3') && res.secretText.includes('查看条件') && !res.secretText.includes('条件不足'), '秘境令换情报写明消耗所得，列表外规则写查看条件');
    assert(res.groupTitles.some(t => t.includes('对应玩法 · 秘境')) && res.groupTitles.some(t => t.includes('对应玩法 · 天命')), '规则按对应玩法分组，机缘排在玩法之后', res.groupTitles.slice(0, 6));
    assert(res.logsAllKept && res.logsOlder && res.logsCount === 12, '近期促成记录全部保留（含更早记录折叠）');
    assert(errors.length === 0, '丰富旧档运行期 0 pageerror', errors);
  }

  console.log('\n[4] 不同页签：V8 入口不依赖 #v8EntryStrip DOM，原入口条保留');
  {
    const res = await page.evaluate(() => {
      state = window.__ux06.rich('ux06-tabs');
      currentTab = 'mingtu';
      try { closeModal(); } catch(_){ /* closed */ }
      renderGame();
      V8UI.injectPage();
      V9UI.injectPage();
      const stripsBefore = {
        v8: document.querySelectorAll('#v8EntryStrip [data-v8open]').length,
        v9: document.querySelectorAll('#v9EntryStrip [data-v9open]').length,
        hasV8: !!document.getElementById('v8EntryStrip'),
        hasV9: !!document.getElementById('v9EntryStrip')
      };
      CYUX.directory.overview(state, window.__ux06.h);
      const stripsAfterRender = { hasV8: !!document.getElementById('v8EntryStrip'), hasV9: !!document.getElementById('v9EntryStrip') };
      const entriesMingtu = V10Wire.entries(state).map(e => e.id);
      const pageEntries = V8UI.pageEntries(state);
      return { stripsBefore, stripsAfterRender, entriesMingtu, pageEntries };
    });
    assert(res.stripsBefore.hasV8 && res.stripsBefore.hasV9 && res.stripsBefore.v8 > 0 && res.stripsBefore.v9 > 0, '命途页原 #v8EntryStrip / #v9EntryStrip 均存在', res.stripsBefore);
    assert(res.stripsAfterRender.hasV8 && res.stripsAfterRender.hasV9, '渲染总览不改动/不删除原入口条');
    assert(Array.isArray(res.pageEntries) && res.pageEntries.length >= 1 && res.entriesMingtu.some(id => id.indexOf('v8:') === 0), 'V8UI.pageEntries(s) 可直接构造真实入口', res.pageEntries);

    for(const tab of ['bag', 'cult', 'renjian']){
      const tabRes = await page.evaluate((tab) => {
        currentTab = tab;
        try { closeModal(); } catch(_){ /* closed */ }
        renderGame();
        const stripGone = !document.getElementById('v8EntryStrip');
        const entries = V10Wire.entries(state);
        const html = CYUX.directory.overview(state, window.__ux06.h);
        return {
          stripGone,
          v8Entries: entries.filter(e => e.source === 'v8').map(e => e.id),
          htmlHasV8: html.includes('data-v10ui="entry" data-id="v8:'),
          sameCount: entries.length
        };
      }, tab);
      assert(tabRes.stripGone && tabRes.v8Entries.length >= 1 && tabRes.htmlHasV8, `切到 ${tab} 页签后仍能发现 V8 入口`, tabRes);
    }

    const back = await page.evaluate(() => {
      currentTab = 'mingtu';
      renderGame();
      V8UI.injectPage();
      V9UI.injectPage();
      const html = CYUX.directory.overview(state, window.__ux06.h);
      return {
        hasV8: !!document.getElementById('v8EntryStrip'),
        hasV9: !!document.getElementById('v9EntryStrip'),
        v8Buttons: document.querySelectorAll('#v8EntryStrip [data-v8open]').length,
        overviewHasCodex: html.includes('data-id="v8:codex"')
      };
    });
    assert(back.hasV8 && back.hasV9 && back.v8Buttons >= 1 && back.overviewHasCodex, '切回命途页后入口条仍在且总览仍列出 V8 入口', back);
    assert(errors.length === 0, '切换页签运行期 0 pageerror', errors);
  }

  console.log('\n[5] 无机缘与失效最近项：给出实际可做的一步');
  {
    const res = await page.evaluate(() => {
      const s = window.__ux06.noLinks();
      state = s;
      const avail = V10Wire.availableLinks(state);
      const before = window.__ux06.snap();
      const html = CYUX.directory.overview(state, window.__ux06.h);
      const linksHtml = CYUX.directory.links(state, window.__ux06.h);
      const after = window.__ux06.snap();
      const box = document.createElement('div'); box.innerHTML = html;
      const nowSection = box.querySelector('[data-cyux-section="now"]');
      const rulesCount = (linksHtml.match(/data-cyux-section="rules"[\s\S]*$/)[0].match(/data-link-id="/g) || []).length;
      const stale = window.__ux06.noLinks();
      V10Core.ensure(stale).ui.recent = [
        { kind:'entry', id:'v9:secret', label:'诸天秘境', at:1 },
        { kind:'entry', id:'v9:fate', label:'天命', at:1 },
        { kind:'panel', id:'ledger', label:'资源账本', at:1 }
      ];
      state = stale;
      const staleHtml = CYUX.directory.overview(state, window.__ux06.h);
      const sbox = document.createElement('div'); sbox.innerHTML = staleHtml;
      const staleChips = [...sbox.querySelectorAll('[data-cyux-section="recent"] .cyux-recent-chip')].map(x => x.getAttribute('data-panel') || x.getAttribute('data-id'));
      return {
        avail: avail.map(x => x.id),
        nowText: nowSection ? nowSection.innerText : '',
        nowLinkRun: nowSection ? nowSection.querySelectorAll('[data-v10ui="linkRun"]').length : -1,
        nowStep: nowSection ? !!nowSection.querySelector('[data-v10ui="gotoMingtu"], [data-v10ui="entry"]') : false,
        linksText: linksHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '),
        rulesCount,
        badCond: linksHtml.includes('条件不足'),
        condCount: (linksHtml.match(/查看条件/g) || []).length,
        cap: linksHtml.includes('单次上限 12 条'),
        pure: before === after,
        staleChips,
        staleGone: !staleHtml.includes('v9:secret') && !staleHtml.includes('诸天秘境')
      };
    });
    assert(res.avail.length === 0, '夹具确实处于无机缘状态', res.avail);
    assert(/没有可促成的机缘/.test(res.nowText) && res.nowStep && res.nowLinkRun === 0, '无机缘时总览给出实际可做的一步且不提供促成按钮', res.nowText.slice(0, 120));
    assert(res.rulesCount === 50 && res.condCount > 0 && !res.badCond && res.cap, '无机缘时机缘面板仍保留 50 条规则、写查看条件、不写条件不足', { rules:res.rulesCount, cond:res.condCount });
    assert(res.pure, '无机缘状态渲染不消费资源');
    assert(res.staleGone && res.staleChips.includes('v9:fate') && res.staleChips.includes('ledger') && !res.staleChips.includes('v9:secret'), '失效最近项（已锁定入口）被过滤，仍保留可用项', res.staleChips);
    assert(errors.length === 0, '无机缘状态运行期 0 pageerror', errors);
  }

  console.log('\n[6] 超过 12 条与确认结算：先看代价、同一规则只结算一次');
  {
    await page.evaluate(() => {
      state = window.__ux06.rich('ux06-confirm');
      currentTab = 'mingtu';
      try { closeModal(); } catch(_){ /* closed */ }
      renderGame();
      V10Wire.ensureAll(state);
      window.__ux06.open('links');
    });
    const pre = await page.evaluate(() => {
      const box = document.querySelector('#modalRoot .modal-body');
      const secCard = box ? box.querySelector('[data-cyux-section="rules"] [data-link-id="secret_token_to_auction"]') : null;
      const secBtn = secCard ? secCard.querySelector('[data-v10ui="linkRun"]') : null;
      const secDet = secCard ? secCard.querySelector('details.cyux-confirm') : null;
      const readyCard = box ? box.querySelector('[data-cyux-section="ready"] [data-link-id="fate_to_insight"]') : null;
      const readyBtn = readyCard ? readyCard.querySelector('[data-v10ui="linkRun"]') : null;
      const avail = V10Wire.availableLinks(state).map(x => x.id);
      return {
        avail,
        tokens: state.v9Secret.tokens, luck: state.v9Auction.luck,
        fate: state.v9Fate.points, insight: state.insight,
        secText: secCard ? secCard.innerText : '',
        secHidden: secBtn ? !secBtn.checkVisibility() : null,
        secDetOpen: secDet ? secDet.open : null,
        secBtnOuter: secBtn ? secBtn.outerHTML : '',
        readyExists: !!readyCard,
        readyHidden: readyBtn ? !readyBtn.checkVisibility() : null,
        snap: window.__ux06.snap()
      };
    });
    assert(pre.avail.length === 12 && pre.avail.indexOf('secret_token_to_auction') < 0 && pre.avail.indexOf('fate_to_insight') >= 0, '夹具超过 12 条可促成机缘，秘境令换情报位于列表外', pre.avail);
    assert(pre.secText.includes('秘境令 ×1') && pre.secText.includes('鉴宝气运 +3') && pre.secText.includes('查看条件') && !pre.secText.includes('条件不足'), '列表外规则明确展示代价、所得与查看条件', pre.secText.slice(0, 160));
    assert(pre.secHidden === true && pre.secDetOpen === false && pre.readyHidden === true, '确认按钮默认折叠，打开面板不能直接点击结算', { secHidden:pre.secHidden, secDetOpen:pre.secDetOpen, readyHidden:pre.readyHidden });
    assert(pre.secBtnOuter.includes('data-v10ui="linkRun"') && pre.secBtnOuter.includes('data-id="secret_token_to_auction"') && !/force/i.test(pre.secBtnOuter), '确认按钮保留 data-v10ui="linkRun" 与 data-id，不含 force', pre.secBtnOuter);

    await page.click('#modalRoot [data-cyux-section="rules"] [data-link-id="secret_token_to_auction"] details.cyux-confirm summary');
    const expanded = await page.evaluate(() => {
      const card = document.querySelector('#modalRoot [data-cyux-section="rules"] [data-link-id="secret_token_to_auction"]');
      const btn = card.querySelector('[data-v10ui="linkRun"]');
      return {
        open: card.querySelector('details.cyux-confirm').open,
        visible: btn ? btn.checkVisibility() : false,
        snap: window.__ux06.snap(),
        tokens: state.v9Secret.tokens, luck: state.v9Auction.luck
      };
    });
    assert(expanded.open === true && expanded.visible === true && expanded.snap === pre.snap && expanded.tokens === pre.tokens && expanded.luck === pre.luck, '仅展开确认区不消费资源', expanded);

    await page.click('#modalRoot [data-cyux-section="rules"] [data-link-id="secret_token_to_auction"] [data-v10ui="linkRun"]');
    await page.waitForTimeout(200);
    const settled = await page.evaluate(() => ({
      tokens: state.v9Secret.tokens, luck: state.v9Auction.luck,
      run: state.v10Core.linkRuns['secret_token_to_auction:120'] || null,
      logs: state.v10Core.linkLogs.slice(-1),
      snap: window.__ux06.snap()
    }));
    assert(settled.tokens === pre.tokens - 1 && settled.luck === pre.luck + 3 && settled.run && settled.run.count === 1, '确认秘境令换情报后真实扣除秘境令并增加鉴宝气运一次', settled);
    const dup = await page.evaluate(() => {
      const before = window.__ux06.snap();
      const res = V10Wire.runLink(state, 'secret_token_to_auction');
      return { res, same: before === window.__ux06.snap() };
    });
    assert(dup.res && dup.res.duplicate === true && dup.same, '再次触发同一条规则被去重拒绝，不重复结算', dup.res);

    // 对已在可促成清单内的规则做同任务双击确认，只结算一次
    const dbl = await page.evaluate(() => {
      state = window.__ux06.rich('ux06-double');
      V10Wire.ensureAll(state);
      window.__ux06.open('links');
      const card = document.querySelector('#modalRoot [data-cyux-section="ready"] [data-link-id="fate_to_insight"]');
      if(!card) return { missing:true };
      const det = card.querySelector('details.cyux-confirm');
      det.open = true;
      const btn = card.querySelector('[data-v10ui="linkRun"]');
      const before = { fate:state.v9Fate.points, insight:state.insight, logs:state.v10Core.linkLogs.length };
      btn.click();
      btn.click();
      const after = { fate:state.v9Fate.points, insight:state.insight, logs:state.v10Core.linkLogs.length, run:state.v10Core.linkRuns['fate_to_insight:120'] || null };
      return { before, after, missing:false };
    });
    assert(!dbl.missing && dbl.after.fate === dbl.before.fate - 4 && dbl.after.insight === dbl.before.insight + 1 && dbl.after.logs === dbl.before.logs + 1 && dbl.after.run && dbl.after.run.count === 1, '同一条规则连续确认两次只结算一次', dbl);
    assert(errors.length === 0, '确认结算运行期 0 pageerror', errors);
  }

  console.log('\n[7] 转义与 XSS：动态文案按 h.esc 输出');
  {
    const res = await page.evaluate(() => {
      const s = window.__ux06.rich('ux06-xss');
      s.name = '<img src=x onerror="window.__ux06Xss=1">';
      const c = V10Core.ensure(s);
      c.linkLogs = [{
        at:1, id:'xss', name:'<img src=x onerror="window.__ux06Xss=2">', from:'<b>源</b>', to:'"去向"',
        text:'<script>window.__ux06Xss=3<\/script>'
      }];
      state = s;
      const html = CYUX.directory.overview(state, window.__ux06.h);
      const linksHtml = CYUX.directory.links(state, window.__ux06.h);
      const box = document.createElement('div');
      box.innerHTML = linksHtml;
      document.body.appendChild(box);
      const xss = window.__ux06Xss;
      box.remove();
      return {
        html,
        linksHtml,
        xss,
        escapedOverview: html.includes('&lt;img src=x onerror=') && !/<img src=x/i.test(html),
        escapedLinks: linksHtml.includes('&lt;img src=x onerror=') && linksHtml.includes('&lt;script&gt;') && !/<img src=x/i.test(linksHtml) && !/<script>window\.__ux06Xss/i.test(linksHtml)
      };
    });
    assert(res.xss === undefined && res.escapedOverview && res.escapedLinks, '姓名与促成记录中的 HTML 均被转义，未执行脚本', { xss:res.xss });
    assert(errors.length === 0, 'XSS 夹具运行期 0 pageerror', errors);
  }

  console.log('\n[8] 死亡态：入口与机缘关闭，只留可做的回看路径');
  {
    const res = await page.evaluate(() => {
      const s = window.__ux06.rich('ux06-dead');
      V10Core.ensure(s).linkLogs = [{ at:119, id:'hype_to_fate', name:'万众惊愕化作天命', from:'爽点', to:'天命', text:'旧日促成' }];
      state = s;
      V10Wire.ensureAll(state);
      state.mortalDead = true;
      const before = window.__ux06.snap();
      const entries = V10Wire.entries(state);
      const avail = V10Wire.availableLinks(state);
      const html = CYUX.directory.overview(state, window.__ux06.h);
      const linksHtml = CYUX.directory.links(state, window.__ux06.h);
      const after = window.__ux06.snap();
      const box = document.createElement('div'); box.innerHTML = html;
      const lbox = document.createElement('div'); lbox.innerHTML = linksHtml;
      return {
        entries: entries.length, avail: avail.length,
        pure: before === after,
        deadCopy: html.includes('此生已落幕') && linksHtml.includes('此生已落幕'),
        entryButtons: box.querySelectorAll('[data-v10ui="entry"]').length,
        ovLinkRun: box.querySelectorAll('[data-v10ui="linkRun"]').length,
        lkLinkRun: lbox.querySelectorAll('[data-v10ui="linkRun"]').length,
        step: !!box.querySelector('[data-v10ui="openPanel"][data-panel="timeline"]') && !!box.querySelector('[data-v10ui="openPanel"][data-panel="saves"]'),
        quick: ['ledger','saves','codex','appearance','diagnostics','timeline'].every(p => html.includes('data-panel="' + p + '"')),
        rules: lbox.querySelectorAll('[data-cyux-section="rules"] [data-link-id]').length,
        logs: linksHtml.includes('旧日促成'),
        openEntry: V10Wire.openEntry(state, 'v9:fate'),
        runLink: V10Wire.runLink(state, 'fate_to_insight')
      };
    });
    assert(res.entries === 0 && res.avail === 0, '死亡后入口与可促成机缘均为空', res);
    assert(res.pure, '死亡态渲染不消费资源');
    assert(res.deadCopy && res.entryButtons === 0 && res.ovLinkRun === 0 && res.lkLinkRun === 0, '死亡态不提供入口与促成按钮', res);
    assert(res.step && res.quick, '死亡态给出时间轴/存档等实际可做的路径');
    assert(res.rules === 50 && res.logs, '死亡态仍保留全部规则与近期记录供回看');
    assert(res.openEntry === false && res.runLink && res.runLink.dead === true, '死亡态现有入口/联动校验继续拒绝');
    assert(errors.length === 0, '死亡态运行期 0 pageerror', errors);
  }

  console.log('\n[9] V8 / V9 / V10 各至少一个已解锁入口：能打开、能返回、最近使用更新');
  {
    await page.evaluate(() => {
      state = window.__ux06.rich('ux06-open');
      currentTab = 'mingtu';
      try { closeModal(); } catch(_){ /* closed */ }
      renderGame();
      V8UI.injectPage();
      V9UI.injectPage();
      window.__ux06.open('overview');
    });
    const ids = ['v8:codex', 'v9:fate', 'v10:story'];
    for(const id of ids){
      const exists = await page.evaluate((id) => {
        const btn = document.querySelector('#modalRoot [data-cyux-section="all"] [data-v10ui="entry"][data-id="' + id + '"]');
        return !!btn;
      }, id);
      assert(exists, `总览提供已解锁入口 ${id}`);
      if(!exists) continue;
      await page.click(`#modalRoot [data-cyux-section="all"] [data-v10ui="entry"][data-id="${id}"]`);
      await page.waitForTimeout(250);
      const opened = await page.evaluate((id) => {
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        const body = document.querySelector('#modalRoot .modal-body');
        return {
          sheet: !!sheet,
          text: body ? body.innerText.slice(0, 160) : '',
          recent: (state.v10Core.ui.recent || [])[0] || null,
          id
        };
      }, id);
      assert(opened.sheet && opened.text.length > 20 && opened.recent && opened.recent.id === id && opened.recent.kind === 'entry', `打开 ${id} 成功并记入最近使用`, opened);
      const closeBtn = await page.$('#modalRoot [data-close="1"]');
      if(closeBtn){
        await closeBtn.click();
        await page.waitForTimeout(150);
      }
      const closed = await page.evaluate(() => {
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        return !sheet || !sheet.getClientRects().length;
      });
      assert(closed, `关闭 ${id} 后回到页面（能返回）`);
      await page.evaluate(() => window.__ux06.open('overview'));
      const back = await page.evaluate((id) => {
        const box = document.querySelector('#modalRoot .modal-body');
        return {
          entryStill: !!box.querySelector('[data-cyux-section="all"] [data-v10ui="entry"][data-id="' + id + '"]'),
          recentChip: !!box.querySelector('[data-cyux-section="recent"] [data-id="' + id + '"]'),
          v8Strip: !!document.getElementById('v8EntryStrip'),
          v9Strip: !!document.getElementById('v9EntryStrip')
        };
      }, id);
      assert(back.entryStill && back.recentChip, `返回总览后 ${id} 仍可再次打开且出现在最近使用`, back);
      assert(back.v8Strip && back.v9Strip, `打开/关闭 ${id} 后原入口条未被删除`, back);
    }
    assert(errors.length === 0, '入口打开/返回运行期 0 pageerror', errors);
  }

  console.log('\n[10] h 接口与命名空间：使用 h.panelWrap / h.esc，不覆盖他人 CYUX 属性');
  {
    const res = await page.evaluate(() => {
      state = window.__ux06.rich('ux06-spy');
      V10Core.ensure(state).ui.recent = [{ kind:'entry', id:'v9:fate', label:'天命', at:120 }];
      window.CYUX.other = 'keep-other';
      window.CYUX.directory.keep = 'keep-directory';
      const calls = [];
      let escCalls = 0;
      const spyH = {
        esc(v){ escCalls++; return String(v == null ? '' : v); },
        panelWrap(kind, sub, inner){ calls.push({ kind, sub, len:inner.length }); return 'WRAP:' + kind + ':' + sub + ':' + inner; }
      };
      const ov = CYUX.directory.overview(state, spyH);
      const lk = CYUX.directory.links(state, spyH);
      return {
        version: CYUX.directory.version,
        fns: typeof CYUX.directory.overview === 'function' && typeof CYUX.directory.links === 'function',
        ovPrefix: ov.slice(0, 20), lkPrefix: lk.slice(0, 20),
        calls, escCalls,
        other: window.CYUX.other, keep: window.CYUX.directory.keep
      };
    });
    assert(res.version === '10.0.0' && res.fns, 'CYUX.directory 暴露 version / overview / links');
    assert(res.ovPrefix.indexOf('WRAP:overview:') === 0 && res.lkPrefix.indexOf('WRAP:links:') === 0 && res.calls.length === 2 && res.escCalls > 0, '通过 h.panelWrap 包装、通过 h.esc 转义动态内容', res);
    assert(res.other === 'keep-other' && res.keep === 'keep-directory', '扩展 CYUX 时未覆盖其他模块或已有属性');
    assert(errors.length === 0, '全部测试运行期 0 pageerror', errors);
  }
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
}

finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
