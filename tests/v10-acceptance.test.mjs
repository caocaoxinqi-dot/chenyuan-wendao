import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { assert, finish } = makeReporter('V10Acceptance');

const DELIVERED = [
  'v10_core.js', 'v10_wire.js', 'v10_ui.js',
  'v10_bosses_data.js', 'v10_skills_data.js', 'v10_sect_data.js', 'v10_items.js',
  'v10_lives_data.js', 'v10_sagas_a.js', 'v10_sagas_b.js', 'v10_sagas_c.js', 'v10_events_data.js',
  'v10_people_data.js', 'v10_map_data.js', 'v10_dungeon_data.js', 'v10_treasure_data.js',
  'v10_story.js', 'v10_people.js', 'v10_explore.js', 'v10_combat.js', 'v10_sect.js', 'v10_war.js',
  'v10_craft.js', 'v10_economy.js', 'v10_estate.js'
];
const BUSINESS = [
  ['V10Story', 'v10_story.js'],
  ['V10People', 'v10_people.js'],
  ['V10Explore', 'v10_explore.js'],
  ['V10Craft', 'v10_craft.js'],
  ['V10Economy', 'v10_economy.js'],
  ['V10Estate', 'v10_estate.js'],
  ['V10Items', 'v10_items.js']
];
const V10_SOURCE_FILES = fs.readdirSync(path.join(root, 'src')).filter(f => /^v10_.*\.js$/.test(f));

console.log('\n[0] 静态门禁：交付文件、版本、PWA、源码纪律');
{
  const missingDelivered = DELIVERED.filter(f => !fs.existsSync(path.join(root, 'src', f)));
  assert(missingDelivered.length === 0, '公共层与七线业务模块源码齐全', missingDelivered);
  for (const [api, file] of BUSINESS) {
    assert(fs.existsSync(path.join(root, 'src', file)), `${api} 源码已交付`);
  }
  const versionJs = fs.readFileSync(path.join(root, 'version.js'), 'utf8');
  const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert(versionJs.includes("'10.1.0'") && versionJs.includes('chenyuan-v101-10.1.0'), 'version.js 升级到 10.1.0 / chenyuan-v101-10.1.0');
  assert(swJs.includes("CACHE = 'chenyuan-v101-10.1.0'") && swJs.includes('./index.html') && swJs.includes('./version.js'), 'sw.js 缓存名与离线预缓存同步 V10.1');
  assert(manifest.name.includes('自由探索') && manifest.display === 'standalone' && manifest.start_url === './' && manifest.icons.length === 2, 'PWA manifest 保持离线安装信息');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert(html.includes('id="cyPayload"') || html.includes('data-v3-module="v10_core.js"'), 'index.html 已由 V10 构建（payload 或内联模块）');
  assert(!/https?:\/\//.test(html.replace(/https?:\/\/www\.w3\.org[^"']*/g, '')), 'index.html 无外部网络资源依赖（SVG 命名空间除外）');
  const forbidden = [];
  for (const file of V10_SOURCE_FILES) {
    const code = fs.readFileSync(path.join(root, 'src', file), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    if (/\bMath\s*\.\s*random\s*\(/.test(code) || /\bDate\s*\.\s*now\s*\(/.test(code)) forbidden.push(file);
  }
  assert(forbidden.length === 0, '全部 v10_*.js 源码不使用 Math.random / Date.now 决定存档内容', forbidden);
}

const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;

try {
  const onboard = await page.evaluate(() => ({
    diff:document.querySelectorAll('[data-v10diff] [data-v10ui="pickDifficulty"]').length,
    themeBtn:!!document.getElementById('themeBtn'),
    atmosphere:!!document.getElementById('v10Atmosphere')
  }));
  await startFresh(page);

  await page.evaluate(() => {
    window.__v10q = {
      clone(v){ return JSON.parse(JSON.stringify(v)); },
      pure(v){ try { return JSON.stringify(JSON.parse(JSON.stringify(v))) === JSON.stringify(v); } catch(_) { return false; } },
      stripCore(v){ const x = JSON.parse(JSON.stringify(v)); delete x.v10Core; return x; },
      diff(a, b){ return JSON.stringify(a) !== JSON.stringify(b); }
    };
    window.__v10Base = window.__v10q.clone(state);
    window.__v10Rich = function(seed){
      const s = window.__v10q.clone(window.__v10Base);
      s.created = true; s.mortalV4 = true; s.worldSeed = seed || 'v10-links';
      s.name = '联动测试道人';
      s.worldMonths = 120; s.ageMonths = 360; s.realm = 10; s.layer = 3;
      s.hp = 50; s.mp = 50; s.energy = 80; s.heartDemon = 10;
      s.stones = 100000; s.insight = 50; s.qi = 0; s.lifespanBonusYears = 5;
      s.karma = Object.assign({}, s.karma || {}, { insight:50, good:10 });
      s.bag = Object.assign({}, s.bag || {}, { healPill:5, lingcao:10 });
      s.techniques = [{ id:'t_sword', name:'青冥剑诀' }];
      s.v34 = Object.assign({}, s.v34 || {}, { craftSkill:{ level:3, xp:0 } });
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
      const h = V9Hype.ensure(s); h.value = 60; h.combo = 3;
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
      if (!Array.isArray(v10s.coreDisciples) || !v10s.coreDisciples.some(d => d && d.alive !== false)) {
        v10s.coreDisciples = v10s.coreDisciples || [];
        v10s.coreDisciples.push({ id:'cd1', personId:'cd1', name:'核心弟子', alive:true, loyalty:50, realm:6 });
      }
      V10Core.ensure(s);
      return s;
    };
  });

  console.log('\n[1] 全新人生从 0 岁开始，三难度创角与设置注入');
  {
    const res = await page.evaluate(() => {
      state = window.__v10q.clone(window.__v10Base);
      currentTab = 'mingtu'; closeModal(); renderGame(); V10UI.refresh();
      const main = document.getElementById('appMain');
      const deck = document.getElementById('v10HomeDeck');
      const nowbar = document.getElementById('v10NowBar');
      const dock = document.getElementById('v10Dock');
      const actionMount = document.getElementById('v10ActionsMount');
      const nowbarRect = nowbar ? nowbar.getBoundingClientRect() : null;
      const diffBtns = [...document.querySelectorAll('[data-v10diff]')].map(b => b.getAttribute('data-v10diff'));
      return {
        created:!!state.created, age:state.ageMonths, mortalV4:!!state.mortalV4,
        deck:!!deck, deckText:deck ? (deck.textContent || '').slice(0, 300) : '',
        nowbar:!!nowbar, nowbarTop:nowbarRect ? Math.round(nowbarRect.top) : -1,
        nowbarText:nowbar ? nowbar.innerText.slice(0, 240) : '',
        nowbarCultivate:nowbar ? nowbar.querySelectorAll('[data-v10ui="cultivate"]').length : -1,
        dock:!!dock, dockButtons:dock ? dock.querySelectorAll('button').length : 0,
        dockInMount:!!(dock && actionMount && dock.parentElement === actionMount),
        dockActions:dock ? [...dock.querySelectorAll('button[data-v10ui]')].map(b => b.getAttribute('data-v10ui')) : [],
        diffBtns, themeBtn:!!document.getElementById('themeBtn'),
        atmosphere:!!document.getElementById('v10Atmosphere'),
        coreTheme:state.v10Core && state.v10Core.settings.theme,
        mainText:(main && main.innerText || '').length
      };
    });
    assert(res.created && res.age === 0 && res.mortalV4, '全新人生从 0 岁开始，自由探索模式开启', res);
    assert(res.deck && res.deckText.length > 30 && /万古仙途|灵气/.test(res.deckText), '命途首页保留真实此世档案与成长状态');
    assert(res.nowbar && res.nowbarTop >= 0 && res.nowbarTop < 300 && res.nowbarText.length > 12 && res.nowbarCultivate === 0, '首屏正文前显示单行行动提示，不再塞入重复吐纳按钮', res);
    assert(
      res.dock && res.dockInMount && res.dockButtons >= 4 &&
      ['cultivate', 'batch', 'overview', 'achievements'].every(act => res.dockActions.includes(act)),
      '行内常用操作区挂载吐纳、闭关、玩法总览与成就图鉴四个真实入口',
      res
    );
    assert(onboard.diff === 3 && onboard.themeBtn && onboard.atmosphere && res.themeBtn && res.atmosphere, '创角注入三难度选择，主题按钮与动态场景层已挂载');
    assert(res.mainText > 100, '首屏非空白');
  }

  console.log('\n[2] V9 旧存档迁移：保留原始数据、纯 JSON、失败不破坏');
  {
    const res = await page.evaluate(() => {
      const old = window.__v10q.clone(window.__v10Base);
      old.name = '旧档道人'; old.stones = 4321; old.worldMonths = 240; old.ageMonths = 600; old.realm = 6;
      old.bag = Object.assign({}, old.bag || {}, { lingcao:9 });
      delete old.v10Core;
      const snapshot = JSON.stringify(old);
      const before = { stones:old.stones, name:old.name, age:old.ageMonths, bag:JSON.stringify(old.bag) };
      const migrated = V10Core.migrate({ version:'9.0.0', saveSchema:5, state:old });
      const s = migrated.state;
      const after = { stones:s.stones, name:s.name, age:s.ageMonths, bag:JSON.stringify(s.bag) };
      const c = V10Core.ensure(s);
      V10Wire.ensureAll(s);
      let bad = null;
      try { V10Core.migrate('not-an-object'); } catch (err) { bad = String(err && err.message || err); }
      return {
        ok:migrated.ok, from:migrated.from, to:migrated.to, preserved:before.stones === after.stones && before.name === after.name && before.age === after.age && before.bag === after.bag,
        originalUnchanged:JSON.stringify(old) === snapshot,
        hasCore:!!s.v10Core, migration:c.migration, pure:window.__v10q.pure(s.v10Core),
        bad, migratedPure:window.__v10q.pure(s.v10Core)
      };
    });
    assert(res.ok && res.from === '9.0.0' && res.to === '10.0.0' && res.preserved && res.originalUnchanged, 'V9 旧档迁移补齐 v10Core，原有姓名/灵石/年龄/背包不变，原对象未被改写', res);
    assert(res.hasCore && res.pure && res.migratedPure && res.migration && res.migration.preserved === true, '迁移结果纯 JSON 且记录 from/to/preserved');
    assert(!!res.bad, '非法存档迁移抛错而不是清空当前存档');
  }

  console.log('\n[3] 真实模块加载：七线业务模块可注册，统一接口契约');
  {
    const res = await page.evaluate(() => {
      const s = window.__v10Rich('v10-modules');
      V10Core.discover();
      const mods = V10Core.modules(true, s).map(m => m.apiName || m.api);
      const apis = ['V10Story', 'V10People', 'V10Explore', 'V10Combat', 'V10Sect', 'V10War', 'V10Craft', 'V10Economy', 'V10Estate', 'V10Items'];
      const shapes = {};
      for (const api of apis) {
        const m = window[api];
        shapes[api] = m ? {
          version:m.version, ensure:typeof m.ensure, tick:typeof m.tick, visible:typeof m.visible,
          panelHtml:typeof m.panelHtml, openPanel:typeof m.openPanel
        } : null;
      }
      const panels = {};
      for (const api of apis) {
        try {
          panels[api] = typeof window[api].panelHtml === 'function' ? String(window[api].panelHtml(s) || '').length : null;
        } catch (err) { panels[api] = 'ERR:' + err.message; }
      }
      return {
        mods, shapes, panels,
        missing: apis.filter(k => !window[k]),
        unregistered: apis.filter(k => mods.indexOf(k) < 0)
      };
    });
    assert(res.missing.length === 0 && res.unregistered.length === 0, '七线业务 API 全部存在并已注册', { missing: res.missing, unregistered: res.unregistered });
    for (const api of ['V10Story', 'V10People', 'V10Explore', 'V10Combat', 'V10Sect', 'V10War', 'V10Craft', 'V10Economy', 'V10Estate']) {
      const m = res.shapes[api];
      assert(m && m.version === '10.0.0' && m.ensure === 'function' && m.tick === 'function' && m.visible === 'function' && m.panelHtml === 'function' && m.openPanel === 'function', `${api} 模块满足统一接口契约`, m);
    }
    assert(res.shapes.V10Items && res.shapes.V10Items.version === '10.0.0', 'V10Items 数据表版本为 10.0.0', res.shapes.V10Items);
    const panelApis = ['V10Story', 'V10People', 'V10Explore', 'V10Combat', 'V10Sect', 'V10War', 'V10Craft', 'V10Economy', 'V10Estate'];
    assert(panelApis.every(api => typeof res.panels[api] === 'number' && res.panels[api] > 0), '九个业务模块 panelHtml 均有真实内容', res.panels);
  }

  console.log('\n[4] 首次成长与剧情长期影响');
  {
    const res = await page.evaluate(() => {
      const s = window.__v10q.clone(window.__v10Base);
      s.created = true; s.mortalV4 = true; s.worldSeed = 'v10-grow'; s.name = '成长道人';
      state = s;
      V10Wire.ensureAll(state);
      const before = { age:state.ageMonths, month:state.worldMonths, qi:state.qi || 0, insight:state.insight || 0, realm:state.realm || 0, layer:state.layer || 1 };
      V34Systems.cultivateStep('gentle');
      V3.advanceWorldTime(1, '验收推进');
      const grew = { age:state.ageMonths, month:state.worldMonths, qi:state.qi || 0, insight:state.insight || 0 };
      const plotBefore = JSON.stringify((state.v7Plot && state.v7Plot.history) || []);
      let events = 0;
      const offKey = V10Core.on('plot:resolved', () => { events++; });
      let tpl = null;
      try { tpl = V7Plot.pickFor(state, 'v10-accept-plot'); } catch (_) {}
      let resolved = null;
      if (tpl) {
        try { resolved = V7Plot.resolve(state, 'v7_plot_event', 0, { plotId:tpl.id }); } catch (_) {}
      }
      try { if (offKey) V10Core.off('plot:resolved', offKey); } catch (_) {}
      const plotAfter = JSON.stringify((state.v7Plot && state.v7Plot.history) || []);
      const c = V10Core.ensure(state);
      return {
        before, grew, plotBefore, plotAfter, events, resolved:!!resolved, tplId:tpl && tpl.id,
        corePure:window.__v10q.pure(c),
        plotHistory:((state.v7Plot && state.v7Plot.history) || []).length,
        coreLogs:(c.logs || []).length
      };
    });
    assert(res.grew.month > res.before.month && res.grew.age > res.before.age, '推进一月后年龄与世界月份真实增长', res);
    assert(res.grew.qi !== res.before.qi || res.grew.insight !== res.before.insight, '修炼产生真实灵气/悟性成长', res.grew);
    assert(res.resolved && res.plotAfter !== res.plotBefore && res.plotHistory >= 1, '剧情选择写入人生历史并改变状态', { before:res.plotBefore.slice(0, 120), after:res.plotAfter.slice(0, 160) });
    assert(res.events >= 1, '剧情落定通过 V10Core 事件总线广播 plot:resolved', res.events);
    assert(res.corePure, '成长与剧情后 v10Core 仍为纯 JSON');
  }

  console.log('\n[5] 人物关系、秘境、战斗、宗门战争、商贸制造与漏洞回归');
  {
    const res = await page.evaluate(() => {
      const s = window.__v10Rich('v10-systems');
      state = s;
      V10Wire.ensureAll(state);

      // NPC 关系：真实招募红颜、交谈、赠礼
      state.stones = Math.max(5000, state.stones);
      const crew = V9Crew.ensure(state);
      crew.reds = []; crew.followers = []; crew.disciples = [];
      let red = null;
      for (let i = 0; i < 30 && !red; i++) {
        state.worldMonths += 1;
        const cands = V9Crew.candidates(state);
        const c = cands.find(x => x.kind === 'red');
        if (c) {
          const r = V9Crew.recruit(state, c.id);
          if (r && r.ok) red = V9Crew.ensure(state).reds[V9Crew.ensure(state).reds.length - 1];
        }
      }
      let talk = null, gift = null;
      if (red) {
        const favorBefore = red.favor;
        talk = V9Crew.talk(state, red.id);
        gift = V9Crew.gift(state, red.id);
        red = V9Crew.ensure(state).reds.find(x => x.id === red.id) || red;
        var favorDelta = red.favor - favorBefore;
      }
      V8Bonds.sync(state);
      const bond = V8Bonds.remember(state, '林晚照', '当年同看一场山雨。', '旧事');
      const bondList = V8Bonds.list(state);

      // 秘境：进入 → 探索至通关 → 用宝
      const secret = V9Secret.ensure(state);
      secret.open = [{ id:'realm_qa', name:'验收秘境', closeAt:state.worldMonths + 24, taken:false, danger:1, depth:3 }];
      secret.tokens = 3;
      let realmId = secret.open[0].id;
      const entered = V9Secret.enter(state, realmId);
      let steps = 0;
      while (V9Secret.ensure(state).run && !V9Secret.ensure(state).run.done && steps < 60) {
        const runNow = V9Secret.ensure(state).run;
        if (runNow.rival) V9Secret.seize(state);
        else if (runNow.coreFound) V9Secret.inherit(state);
        else V9Secret.explore(state);
        steps++;
      }
      const secretAfter = V9Secret.ensure(state);
      const secretDone = !secretAfter.run || secretAfter.run.done === true;
      const relicsBefore = secretAfter.relics.length;
      let used = null;
      if (secretAfter.relics.length) used = V9Secret.useRelic(state, secretAfter.relics[0].id);

      // 战斗：手动 / 自动 / 快速
      const easy = { enemy:{ name:'验收木人', hp:80, atk:1, def:0, speed:1, realm:0 }, replace:true };
      const manual = V10Combat.start(state, Object.assign({ mode:'manual' }, easy));
      let manualActs = 0, manualAction = null;
      if (manual.ok) {
        for (let i = 0; i < 30 && V10Combat.ensure(state).battle && !V10Combat.ensure(state).battle.over; i++) {
          manualAction = V10Combat.action(state, 'attack');
          manualActs++;
          if (!manualAction || manualAction.ok === false) break;
        }
      }
      const autoStart = V10Combat.start(state, Object.assign({ mode:'auto' }, easy));
      const autoRes = autoStart.ok ? V10Combat.resolve(state, autoStart.id) : null;
      const quickRes = V10Combat.quickResolve(state, Object.assign({ mode:'quick' }, easy));
      const combatHist = V10Combat.ensure(state).history.length;

      // 宗门：建设 → 招募 → 战争
      const sect = V10Sect.ensure(state);
      state.stones = Math.max(80000, state.stones);
      sect.rank = Math.max(sect.rank || 0, 10);
      sect.resources.supplies = 3000; sect.resources.herbs = 1000; sect.resources.ore = 1000; sect.resources.pills = 500;
      sect.resources.contribution = 3000; sect.resources.influence = 1500; sect.resources.prestige = 1500;
      sect.land = Object.assign({}, sect.land || {}, { capacity:Math.max(240, Number(sect.land && sect.land.capacity) || 0) });
      sect.lastTick = state.worldMonths;
      const built = V10Sect.buildBuilding(state, 'mine');
      const upgraded = V10Sect.upgradeBuilding(state, 'mine');
      const recruited = V10Sect.recruit(state, { quality:'normal' });
      const coreD = V10Sect.ensure(state).coreDisciples.find(d => d && d.alive !== false) || V10Sect.ensure(state).coreDisciples[0];
      if (coreD) { coreD.realm = Math.max(15, Number(coreD.realm) || 0); coreD.potential = 100; coreD.loyalty = 100; }
      const grp = V10Sect.ensure(state).groups[0];
      if (grp) { grp.count = Math.max(1200, Number(grp.count) || 0); grp.avgRealm = 10; grp.avgPotential = 80; grp.loyalty = 92; grp.morale = 92; }
      const sx = V10Sect.ensure(state);
      const targetId = Object.keys(sx.world.factions).find(id => id !== 'player' && sx.world.factions[id] && sx.world.factions[id].alive);
      if (targetId) {
        const target = sx.world.factions[targetId];
        target.power = 55; target.territory = 1; target.wealth = 220; target.population = 45;
        target.talent = 20; target.stability = 20; target.buildingLevel = 1; target.aggression = 0.2;
      }
      const warStart = targetId ? V10War.startWar(state, { targetId, goal:'territory', supplies:30 }) : null;
      let warPlan = null, warResolve = null, warSim = null, warResolved = false;
      if (warStart && warStart.ok) {
        V10War.recon(state, warStart.id);
        V10War.setFormation(state, warStart.id, 'ambush');
        V10War.setTactic(state, warStart.id, 'flank');
        warPlan = V10War.planWar(state, warStart.id, {});
        warSim = V10War.simulate(state, warStart.id, 3);
        const stageNow = V10War.warInfo(state, warStart.id).stage;
        if (stageNow === 'active') warResolve = V10War.resolveWar(state, warStart.id, { win:true });
        warResolved = V10War.warInfo(state, warStart.id).stage === 'resolved';
      }

      // 商贸：零库存不可买、负数量不可买、正常买卖、制造、装备
      const trade = V8Trade.ensure(state);
      trade.known = Object.assign({}, trade.known, { qingming:1, xingxu:1, taichu:1 });
      delete trade.inventory['青冥剑髓'];
      trade.worlds.qingming.stock['青冥剑髓'] = 0;
      const stonesBeforeZero = state.stones;
      const invBeforeZero = JSON.stringify(trade.inventory);
      const buyZero = V8Trade.buy(state, 'qingming', '青冥剑髓', 1);
      const buyNeg = V8Trade.buy(state, 'qingming', '青冥剑髓', -2);
      const zeroUnchanged = state.stones === stonesBeforeZero && JSON.stringify(trade.inventory) === invBeforeZero;
      trade.worlds.qingming.stock['青冥剑髓'] = 5;
      const buyOk = V8Trade.buy(state, 'qingming', '青冥剑髓', 2);
      const sellOk = V8Trade.sell(state, 'qingming', '青冥剑髓', 1);
      V7Armory.grantMaterial(state, 'star', 2);
      const forge = V7Armory.forge(state, 'sword', 'star');
      const temper = V7Armory.temper(state);
      const buildSwitch = V8Build.switchBuild(state, V8Build.BUILDS[0].id);
      const buildMods = V8Build.modifiers(state, 'trade');

      return {
        crew:{ red:!!red, talk:talk && talk.ok, gift:gift && gift.ok, favorDelta:typeof favorDelta === 'number' ? favorDelta : null, bond:!!bond, bonds:bondList.length },
        secret:{ entered:entered && entered.ok, steps, done:secretDone, relicsBefore, used:used && used.ok, tokens:secretAfter.tokens },
        combat:{ manual:manual.ok, manualActs, manualOver:!!(V10Combat.ensure(state).battle && (V10Combat.ensure(state).battle.over || !manual.ok)), auto:autoRes && (autoRes.ok !== false), quick:quickRes && (quickRes.ok !== false), hist:combatHist },
        sect:{ built:built && built.ok, upgraded:upgraded && upgraded.ok, recruited:recruited && recruited.ok, warStart:warStart && warStart.ok, warPlan:warPlan && warPlan.ok, warSim:warSim && warSim.ok, warResolved },
        trade:{ buyZeroOk:!!(buyZero && buyZero.ok), buyNegOk:!!(buyNeg && buyNeg.ok), zeroUnchanged, buyOk:buyOk && buyOk.ok, sellOk:sellOk && sellOk.ok, forge:forge && forge.ok, temper:temper && temper.ok, buildSwitch:buildSwitch && buildSwitch.ok, buildMods:!!buildMods && Object.keys(buildMods).length > 0 }
      };
    });
    assert(res.crew.red && res.crew.talk && res.crew.gift && res.crew.favorDelta > 0, 'NPC/道侣：真实招募红颜、交谈与赠礼使好感上升', res.crew);
    assert(res.crew.bond && res.crew.bonds >= 1, '人物关系网记住旧事并可列出人物（V10People 已接入）', res.crew);
    assert(res.secret.entered && res.secret.steps >= 1 && res.secret.done, '秘境可进入、逐步探索并通关', res.secret);
    assert(res.secret.used, '秘境宝物可真实使用（残页/神兵胚/仙草转化）', res.secret);
    assert(res.combat.manual && res.combat.manualActs >= 1, 'V10 战斗可手动逐回合行动', res.combat);
    assert(res.combat.auto && res.combat.quick && res.combat.hist >= 2, 'V10 战斗可自动结算与快速结算并写入历史', res.combat);
    assert(res.sect.built && res.sect.upgraded && res.sect.recruited, '宗门可建设、升级建筑与招募弟子', res.sect);
    assert(res.sect.warStart && res.sect.warPlan && res.sect.warResolved, '宗门可对真实势力发动战争、军议定案并结算', res.sect);
    assert(!res.trade.buyZeroOk && !res.trade.buyNegOk && res.trade.zeroUnchanged, 'V8Trade.buy 零库存/负数量均拒绝，灵石与库存不变（漏洞回归）', res.trade);
    assert(res.trade.buyOk && res.trade.sellOk, '商贸可正常买入与卖出', res.trade);
    assert(res.trade.forge && res.trade.temper, '神兵可开炉与温养', res.trade);
    assert(res.trade.buildSwitch && res.trade.buildMods, '构筑可切换并提供真实修正', res.trade);
  }

  console.log('\n[6] 三难度参数真实生效，设置持久化');
  {
    const res = await page.evaluate(() => {
      const s = window.__v10q.clone(window.__v10Base);
      s.created = true; s.worldSeed = 'v10-diff';
      const out = {};
      for (const id of ['xiaoyao', 'niting', 'dadao']) {
        V10Core.applySettings(s, { difficulty:id });
        out[id] = {
          params:V10Core.difficultyParams(s),
          reward:V10Core.scale(s, 'reward', 100),
          cost:V10Core.scale(s, 'cost', 100),
          enemy:V10Core.scale(s, 'enemy', 100),
          market:V10Core.marketFactors(s)
        };
      }
      const gameplay = {};
      for (const id of ['xiaoyao', 'niting', 'dadao']) {
        const growState = window.__v10q.clone(window.__v10Base);
        growState.created = true; growState.mortalV4 = true; growState.mortalDead = false;
        growState.worldSeed = 'v10-diff-grow'; growState.name = '难度道人';
        growState.worldMonths = 120; growState.ageMonths = 360; growState.realm = 0; growState.layer = 1;
        growState.qi = 0; growState.hp = 100; growState.mp = 100; growState.heartDemon = 0; growState.stones = 1000;
        delete growState.v10Core;
        state = growState;
        V10Core.applySettings(state, { difficulty:id });
        V10Wire.ensureAll(state);
        const beforeQi = Number(state.qi) || 0;
        const growth = V34Systems.cultivateStep('gentle');
        const gain = Math.max(0, (Number(growth && growth.gain) || 0) || ((Number(state.qi) || 0) - beforeQi));
        const battle = V10Combat.start(state, {
          mode:'manual', replace:true,
          enemy:{ name:'难度木人', hp:200, atk:20, def:5, speed:8 }
        });
        const warState = window.__v10Rich('v10-diff-war-' + id);
        state = warState;
        V10Core.applySettings(state, { difficulty:id });
        V10Wire.ensureAll(state);
        state.v10Sect.resources.supplies = Math.max(100, Number(state.v10Sect.resources.supplies) || 0);
        const targetId = Object.keys(state.v10Sect.world.factions).find(key => {
          const row = state.v10Sect.world.factions[key];
          return key !== 'player' && row && row.alive !== false;
        }) || '';
        const war = targetId ? V10War.startWar(state, { targetId, goal:'territory', troops:1, supplies:0 }) : null;
        gameplay[id] = {
          gain,
          enemyHp:battle && battle.ok ? Number(battle.battle.enemy.maxHp) : -1,
          warPower:war && war.ok && war.war ? Number(war.war.enemy.power) : -1
        };
      }
      V10Core.applySettings(s, { difficulty:'dadao', theme:'star', pace:'quick', textSpeed:'fast', volume:0.4, lowFx:true });
      const st = JSON.parse(JSON.stringify(V10Core.ensure(s).settings));
      const round = JSON.parse(JSON.stringify(s));
      return { out, gameplay, st, roundTheme:round.v10Core.settings.theme, roundDiff:round.v10Core.settings.difficulty };
    });
    assert(res.out.xiaoyao.reward > res.out.niting.reward && res.out.niting.reward > res.out.dadao.reward, '难度奖励倍率：逍遥 > 标准 > 争锋', res.out);
    assert(res.out.xiaoyao.cost < res.out.niting.cost && res.out.niting.cost < res.out.dadao.cost, '难度代价倍率：逍遥 < 标准 < 争锋', res.out);
    assert(res.out.xiaoyao.enemy < res.out.niting.enemy && res.out.niting.enemy < res.out.dadao.enemy, '难度敌人倍率：逍遥 < 标准 < 争锋', res.out);
    assert(res.out.xiaoyao.market.buy !== res.out.dadao.market.buy, '难度市场买卖价真实不同', res.out);
    assert(res.gameplay.xiaoyao.gain > res.gameplay.niting.gain && res.gameplay.niting.gain > res.gameplay.dadao.gain, '难度真实改变修炼收益：逍遥 > 标准 > 争锋', res.gameplay);
    assert(res.gameplay.xiaoyao.enemyHp < res.gameplay.niting.enemyHp && res.gameplay.niting.enemyHp < res.gameplay.dadao.enemyHp, '难度真实改变 V10 战斗敌人强度', res.gameplay);
    assert(res.gameplay.xiaoyao.warPower < res.gameplay.niting.warPower && res.gameplay.niting.warPower < res.gameplay.dadao.warPower, '难度真实改变宗门战争敌军战力', res.gameplay);
    assert(res.st.difficulty === 'dadao' && res.st.theme === 'star' && res.st.pace === 'quick' && res.st.lowFx === true, '难度/主题/节奏/文字速度/低特效写入设置', res.st);
    assert(res.roundTheme === 'star' && res.roundDiff === 'dadao', '设置经 JSON 往返后保持');
  }

  console.log('\n[7] 死亡、转世与遗产继承');
  {
    const res = await page.evaluate(() => {
      const s = window.__v10Rich('v10-rebirth');
      s.worldMonths = 600; s.ageMonths = 7200; s.realm = 6; s.layer = 4;
      state = s;
      V10Wire.ensureAll(state);
      V10Core.applySettings(state, { theme:'crimson', difficulty:'dadao' });
      const before = {
        life:state.lifeIndex || 0, reinc:state.reincarnations || 0, achievements:Object.keys(V10Core.ensure(state).achievements || {}).length,
        settings:JSON.stringify(V10Core.ensure(state).settings)
      };
      state.hp = 0; state.mortalDead = true;
      const deathCheck = V3.advanceWorldTime ? true : true;
      V34Systems.reincarnateV4({ name:'再世道人', rootId:state.rootId, talentId:(state.talentsV5 && state.talentsV5[0]) || undefined });
      const after = {
        created:!!state.created, age:state.ageMonths, life:state.lifeIndex || 0, reinc:state.reincarnations || 0,
        name:state.name, dead:!!state.mortalDead,
        core:!!state.v10Core, theme:state.v10Core && state.v10Core.settings.theme, diff:state.v10Core && state.v10Core.settings.difficulty,
        achievements:Object.keys(V10Core.ensure(state).achievements || {}).length
      };
      return { before, after, deathCheck };
    });
    assert(res.after.created && !res.after.dead && res.after.age === 0, '死亡后可转世为新人生，默认 0 岁再启', res.after);
    assert(res.after.life > res.before.life || res.after.reinc > res.before.reinc, '转世累计人生/轮回次数', { before:res.before, after:res.after });
    assert(res.after.core && res.after.theme === 'crimson' && res.after.diff === 'dadao' && res.after.achievements >= res.before.achievements, '转世后 V10 跨世设置与成就收藏保留', { before:res.before, after:res.after });
  }

  console.log('\n[8] 50 条跨系统联动：逐条富状态触发、真实数据变化、幂等与上限');
  {
    const res = await page.evaluate(() => {
      const rules = V10Wire.links.slice();
      const failures = [];
      let changed = 0;
      for (const spec of rules) {
        const s = window.__v10Rich('link-' + spec.id);
        const before = window.__v10q.stripCore(s);
        let out = null;
        try { out = V10Links.run(s, spec.id); } catch (err) { failures.push({ id:spec.id, err:String(err && err.message || err) }); continue; }
        if (!out || !out.ok) { failures.push({ id:spec.id, msg:out && (out.msg || out.text) || 'no result' }); continue; }
        const after = window.__v10q.stripCore(s);
        if (JSON.stringify(before) === JSON.stringify(after)) { failures.push({ id:spec.id, msg:'no real state change outside v10Core' }); continue; }
        const dup = V10Links.run(s, spec.id);
        if (!(dup && dup.duplicate)) { failures.push({ id:spec.id, msg:'duplicate run was not rejected' }); continue; }
        changed++;
      }
      const rich = window.__v10Rich('link-cap');
      const avail = V10Links.list(rich);
      return { total:rules.length, changed, failures, avail:avail.length, corePure:window.__v10q.pure(V10Core.ensure(rich)) };
    });
    assert(res.total >= 50, `联动规则至少 50 条（实际 ${res.total}）`, res.total);
    assert(res.failures.length === 0 && res.changed === res.total, `全部 ${res.total} 条联动在富状态上逐条产生 v10Core 之外的真实状态变化`, res.failures.slice(0, 8));
    assert(res.avail > 0 && res.avail <= 12, 'availableLinks 每次最多返回 12 条', res.avail);
    assert(res.corePure, '联动后状态仍为纯 JSON');
  }

  console.log('\n[9] 200 项成就、6 个存档槽、批量推进、三主题、七阶段法相、设置注入');
  {
    const res = await page.evaluate(async () => {
      const s = window.__v10Rich('v10-meta');
      state = s; V10Wire.ensureAll(state);
      const all = V10Core.achievementList(state, { all:true });
      const visible = V10Core.achievementList(state, { all:false });
      const hidden = all.filter(a => a.hidden).length;
      state.worldMonths = 1200; state.realm = 12; state.layer = 6; state.stones = 50000;
      const unlocked = V10Core.checkAchievements(state);
      const achPanel = V10UI.showPanel('achievements');
      const achEl = document.querySelector('#modalRoot .modal-body[data-v10panel="achievements"]');
      const achPanelLen = achEl ? achEl.innerHTML.length : 0;
      closeModal();

      // 6 个存档槽
      V10Wire.save.list().forEach(x => V10Wire.save.remove(x.id));
      for (let i = 0; i < 8; i++) {
        state.worldMonths = 120 + i;
        V10Wire.save.save(state, '验收槽' + i, 'slot_' + i);
      }
      const slots = V10Wire.save.list();
      const loaded = V10Wire.save.load(slots[0].id);
      const removed = V10Wire.save.remove(slots[0].id);
      const integrity = V10Wire.save.integrity(state);

      // 批量推进
      const s2 = window.__v10q.clone(window.__v10Base);
      s2.created = true; s2.mortalV4 = true; s2.worldSeed = 'v10-batch'; s2.name = '闭关道人';
      state = s2; V10Wire.ensureAll(state);
      V10Core.applySettings(state, { autoPause:true });
      const m0 = state.worldMonths;
      const batch = V10UI.batch('3');
      const batchPanel = !!document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]');
      closeModal();
      const s3 = window.__v10q.clone(window.__v10Base);
      s3.created = true; s3.mortalV4 = true; s3.worldSeed = 'v10-batch-full'; s3.name = '圆满道人';
      state = s3; V10Wire.ensureAll(state);
      V10Core.applySettings(state, { autoPause:true });
      state.qi = (typeof qiMax === 'function' ? qiMax() : 100);
      const batchFull = V10UI.batch('full');
      closeModal();

      // 主题
      state = window.__v10Rich('v10-theme');
      const themes = V10Core.THEMES.map(t => t.id);
      const applied = themes.map(id => { V10UI.applyTheme(id, state, true); return document.documentElement.getAttribute('data-v10-theme'); });
      V10UI.applyTheme('star', state, true);
      V10UI.showPanel('overview');
      const surface = sel => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const css = getComputedStyle(el);
        return { bg:css.backgroundColor, img:css.backgroundImage, color:css.color };
      };
      const starSurfaces = {
        body:surface('body'), topbar:surface('.topbar'), sheet:surface('#modalRoot .modal-sheet'),
        sheetHead:surface('#modalRoot .modal-head'), sheetBody:surface('#modalRoot .modal-body')
      };
      closeModal();

      // 法相七阶段
      const stages = [];
      const stageMap = { infant:{ ageMonths:6, realm:0, layer:1 }, child:{ ageMonths:120, realm:0, layer:2 }, youth:{ ageMonths:240, realm:1, layer:2 }, adult:{ ageMonths:480, realm:4, layer:3 }, elder:{ ageMonths:900, realm:5, layer:5 }, rejuvenated:{ ageMonths:1200, realm:8, layer:8 }, ascended:{ ageMonths:2400, realm:9, layer:9 } };
      for (const id of Object.keys(stageMap)) {
        const a = window.__v10Rich('avatar-' + id);
        Object.assign(a, stageMap[id]);
        if (id === 'ascended') a.immortal = Object.assign({}, a.immortal || {}, { unlocked:true });
        const svg = V10UI.avatarSvg(a, { uid:'av_' + id });
        stages.push({ id, stage:V10UI.avatarStage(a, id), hasGrad:svg.includes('id="av_' + id + '-robe"') && svg.includes('url(#av_' + id + '-robe)'), len:svg.length });
      }

      // 设置注入 + 外观
      state = window.__v10Rich('v10-settings');
      renderGame();
      openSettings();
      await new Promise(r => setTimeout(r, 140));
      const settingsBlock = document.querySelector('[data-v10settings]');
      const settingsLen = settingsBlock ? settingsBlock.innerHTML.length : 0;
      closeModal();
      V10UI.showPanel('appearance');
      const appearanceLen = (document.querySelector('#modalRoot .modal-body[data-v10panel="appearance"]') || {}).innerHTML || '';
      closeModal();

      return {
        ach:{ total:all.length, hidden, visible:visible.length, unlocked:unlocked.length, panel:achPanel && achPanelLen > 300 },
        slots:{ count:slots.length, loaded:loaded && loaded.ok, removed:removed && removed.ok, integrity:integrity && integrity.ok, issues:integrity && (integrity.issues || []).slice(0, 6) },
        batch:{ months:batch && batch.months, stop:batch && batch.stop, advanced:state ? null : null, panel:batchPanel, fullStop:batchFull && batchFull.stop, fullMonths:batchFull && batchFull.months, m0 },
        themes:{ list:themes, applied, starSurfaces },
        stages,
        settings:{ len:settingsLen }, appearance:appearanceLen.length
      };
    });
    assert(res.ach.total === 200 && res.ach.hidden >= 2 && res.ach.visible < 200 && res.ach.unlocked > 0 && res.ach.panel, '200 项成就（含隐藏项），真实解锁并可打开图鉴面板', res.ach);
    assert(res.slots.count === 6 && res.slots.loaded && res.slots.removed && res.slots.integrity, '6 个手动存档槽：写入第 7/8 个仍保留 6 个，读取/删除/完整性检查可用', res.slots);
    assert(res.batch.months >= 1 && res.batch.panel, '批量推进至少推进 1 月并弹出合并结果面板', res.batch);
    assert(res.batch.fullStop && res.batch.fullStop !== 'done' && res.batch.fullMonths < 120, '灵气圆满后批量推进自动暂停（不空转 120 月）', res.batch);
    assert(res.themes.list.join(',') === 'ink,star,crimson' && res.themes.applied.join(',') === 'ink,star,crimson', '三主题 ink/star/crimson 可切换并写入 html[data-v10-theme]', res.themes);
    const surfaces = res.themes.starSurfaces || {};
    assert(
      surfaces.body && surfaces.body.bg === 'rgb(8, 17, 31)' && surfaces.body.color === 'rgb(233, 237, 247)' &&
      surfaces.topbar && surfaces.topbar.bg === 'rgba(12, 24, 44, 0.92)' &&
      surfaces.sheet && surfaces.sheet.img.includes('rgb(8, 17, 31)') && surfaces.sheet.color === 'rgb(233, 237, 247)' &&
      surfaces.sheetHead && surfaces.sheetHead.bg === 'rgb(16, 29, 51)' &&
      surfaces.sheetBody && surfaces.sheetBody.color === 'rgb(233, 237, 247)',
      '玄夜主题真实覆盖旧模块 !important：页面、顶栏、弹窗与正文保持深色与高对比', surfaces
    );
    assert(res.stages.length === 7 && res.stages.every(x => x.stage === x.id && x.hasGrad && x.len > 1500), '法相七阶段（婴幼/少年/青年/中年/老年/返老还童/飞升）SVG 均有真实差异且袍服渐变 UID 生效', res.stages);
    assert(res.settings.len > 300, '设置页注入 V10 设置区（主题/难度/节奏/文字速度/低特效等）', res.settings);
    assert(res.appearance > 300, '外观收藏面板可打开');
  }

  console.log('\n[10] 五视口 UI：无横向溢出、按钮可点、弹窗可关、底栏不遮挡');
  {
    const viewports = [
      { width:360, height:800 }, { width:390, height:844 }, { width:430, height:932 },
      { width:768, height:1024 }, { width:1440, height:900 }
    ];
    for (const vp of viewports) {
      await page.setViewportSize(vp);
      const res = await page.evaluate(() => {
        state = window.__v10Rich('v10-vp');
        currentTab = 'mingtu'; closeModal(); renderGame(); V10UI.refresh(); V10UI.injectPage();
        const main = document.getElementById('appMain');
        const deck = document.getElementById('v10HomeDeck');
        const dock = document.getElementById('v10Dock');
        const nav = document.getElementById('bottomNav');
        const navRect = nav ? nav.getBoundingClientRect() : null;
        const dockRect = dock ? dock.getBoundingClientRect() : null;
        const deckRect = deck ? deck.getBoundingClientRect() : null;
        const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1;
        const buttons = [...document.querySelectorAll('#v10Dock button, #v10HomeDeck button')];
        const small = buttons.filter(b => { const r = b.getBoundingClientRect(); return r.width < 28 || r.height < 28; }).length;
        const opened = V10UI.showPanel('overview');
        const body = document.querySelector('#modalRoot .modal-body[data-v10panel="overview"]');
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        const modalOk = !!(body && body.innerText.length > 20 && sheet && sheet.getBoundingClientRect().width <= window.innerWidth);
        const closeBtn = document.querySelector('#modalRoot [data-close]');
        if (closeBtn) closeBtn.click();
        const closed = !document.querySelector('#modalRoot .modal-body[data-v10panel]');
        if (!closed && typeof closeModal === 'function') closeModal();
        const ownHit = (button, x, y) => {
          const element = document.elementFromPoint(x, y);
          return !!(element && element.closest('button') === button);
        };
        const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
        const choiceInfo = choices.map(button => {
          const rect = button.getBoundingClientRect();
          const left = Math.max(0, rect.left + 8);
          const right = Math.min(window.innerWidth - 1, rect.right - 8);
          const top = Math.max(0, rect.top + 4);
          const bottom = Math.min(window.innerHeight - 1, rect.bottom - 4);
          const middleX = (left + right) / 2;
          const middleY = (top + bottom) / 2;
          return {
            fullyInside:rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth,
            ownHits:ownHit(button, middleX, middleY) && ownHit(button, middleX, top) &&
              ownHit(button, middleX, bottom) && ownHit(button, left, middleY) && ownHit(button, right, middleY)
          };
        });
        const bottomNav = document.getElementById('bottomNav');
        const navPosition = bottomNav ? getComputedStyle(bottomNav).position : '';
        const navIds = document.querySelectorAll('#bottomNav').length;
        const currentDock = document.getElementById('v10Dock');
        const actionMount = document.getElementById('v10ActionsMount');
        const fixedMainNavs = [...document.querySelectorAll('body *')].filter(element => {
          if(!element.querySelector || !element.querySelector('[data-nav]')) return false;
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return (style.position === 'fixed' || style.position === 'sticky') &&
            rect.height > 20 && rect.width > window.innerWidth * 0.6;
        }).length;
        return {
          overflow, small, opened, modalOk, closed,
          deck:!!deck, dock:!!dock,
          dockInMount:!!(currentDock && actionMount && currentDock.parentElement === actionMount),
          navVisible:!!(navRect && navRect.height > 20),
          navPosition, navIds, fixedMainNavs,
          firstComplete:choiceInfo.some(row => row.fullyInside && row.ownHits),
          choiceCount:choiceInfo.length,
          textLen:(main && main.innerText || '').length,
          firstChoiceTop:(() => { const c = [...document.querySelectorAll('[data-v4="chooseScene"]')]; return c.length ? Math.round(Math.max(...c.map(x => x.getBoundingClientRect().top))) : -1; })()
        };
      });
      assert(!res.overflow, `${vp.width}×${vp.height} 无横向溢出`, res);
      assert(
        res.textLen > 100 && res.deck && res.dock && res.dockInMount && res.navVisible && res.firstComplete,
        `${vp.width}×${vp.height} 首屏非空、操作区行内可见，且至少一个完整选择中心与内边缘可命中`,
        res
      );
      assert(res.small === 0, `${vp.width}×${vp.height} 快捷坞与总览按钮均不小于 28px`, res.small);
      assert(
        res.navIds <= 1 && res.fixedMainNavs <= 1 && (res.navPosition !== 'fixed' || res.fixedMainNavs === 1),
        `${vp.width}×${vp.height} 主内容底部最多一条固定主导航，无重复导航`,
        res
      );
      assert(res.opened && res.modalOk && res.closed, `${vp.width}×${vp.height} 公共面板可打开、内容可读、可点击关闭`, res);
      const count = await page.locator('[data-v4="chooseScene"]').count();
      const scrollable = [];
      for (let index = 0; index < count; index++) {
        await page.evaluate(i => {
          const choice = document.querySelectorAll('[data-v4="chooseScene"]')[i];
          if (choice) choice.scrollIntoView({ block:'center', inline:'nearest' });
        }, index);
        await page.waitForTimeout(90);
        scrollable.push(await page.evaluate(i => {
          const button = document.querySelectorAll('[data-v4="chooseScene"]')[i];
          if (!button) return { ok:false, reason:'missing' };
          const rect = button.getBoundingClientRect();
          const left = Math.max(0, rect.left + 8);
          const right = Math.min(window.innerWidth - 1, rect.right - 8);
          const top = Math.max(0, rect.top + 4);
          const bottom = Math.min(window.innerHeight - 1, rect.bottom - 4);
          const middleX = (left + right) / 2;
          const middleY = (top + bottom) / 2;
          const own = (x, y) => {
            const element = document.elementFromPoint(x, y);
            return !!(element && element.closest('button') === button);
          };
          return {
            ok:rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth &&
              own(middleX, middleY) && own(middleX, top) && own(middleX, bottom) &&
              own(left, middleY) && own(right, middleY),
            rect:{ top:Math.round(rect.top), bottom:Math.round(rect.bottom) }
          };
        }, index));
      }
      assert(
        count > 0 && scrollable.every(row => row.ok),
        `${vp.width}×${vp.height} 每个选择都能完整滚入视口，中心与内边缘最近按钮均为自身`,
        scrollable
      );
      await page.evaluate(() => {
        const main = document.getElementById('appMain');
        if (main) main.scrollTop = 0;
      });
    }
    await page.setViewportSize({ width:390, height:844 });
  }

  assert(errors.length === 0, '主流程与五视口测试 0 个未捕获 pageerror', errors.slice(0, 5));

  console.log('\n[11] PWA / 离线：Service Worker 预缓存 V10 单文件并离线启动');
  {
    const ctx2 = await game.browser.newContext({ viewport:{ width:390, height:844 }, locale:'zh-CN', serviceWorkers:'allow' });
    const page2 = await ctx2.newPage();
    const errs2 = [];
    page2.on('pageerror', e => errs2.push(e.message));
    try {
      await page2.goto(game.srv.url + '/index.html', { waitUntil:'load' });
      await page2.evaluate(() => navigator.serviceWorker.ready);
      await page2.reload({ waitUntil:'load' });
      await page2.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout:15000 });
      await page2.waitForTimeout(400);
      const cache = await page2.evaluate(async () => {
        const keys = await caches.keys();
        let hasIndex = false, hasVersion = false;
        for (const k of keys) {
          const c = await caches.open(k);
          const reqs = await c.keys();
          if (reqs.some(r => /\/index\.html$/.test(r.url))) hasIndex = true;
          if (reqs.some(r => /\/version\.js$/.test(r.url))) hasVersion = true;
        }
        return { keys, hasIndex, hasVersion };
      });
      assert(cache.keys.includes('chenyuan-v101-10.1.0') && cache.hasIndex && cache.hasVersion, 'SW 安装后缓存名为 V10.1 并预缓存 index.html 与 version.js', cache);
      await ctx2.setOffline(true);
      errs2.length = 0;
      await page2.reload({ waitUntil:'domcontentloaded' });
      await page2.waitForSelector('#startGame', { timeout:15000 });
      await page2.waitForTimeout(300);
      const offline = await page2.evaluate(() => ({
        version:window.CY_VERSION, build:window.CY_BUILD,
        core:!!window.V10Core, combat:!!window.V10Combat, sect:!!window.V10Sect, war:!!window.V10War,
        text:(document.body.innerText || '').length
      }));
      assert(offline.version === '10.1.0' && offline.build === 'chenyuan-v101-10.1.0' && offline.core && offline.combat && offline.sect && offline.war && offline.text > 100, '断网重载后游戏与 V10 模块仍可启动（PWA 离线可用）', offline);
      assert(errs2.length === 0, '离线启动 0 pageerror', errs2.slice(0, 3));
    } finally {
      await ctx2.close();
    }
  }
} catch (err) {
  assert(false, '验收脚本执行未抛出未预期异常', String(err && err.stack || err));
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
  finish();
  await new Promise(resolve => setTimeout(resolve, 80));
  process.exit(process.exitCode || 0);
}
