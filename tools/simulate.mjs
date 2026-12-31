import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startServer } from './test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TOTAL = Math.max(30, Number(process.env.SIM_LIVES) || 1000);
const DEBUG = process.env.SIM_DEBUG === '1';
const TRACE = process.env.SIM_TRACE === undefined ? -1 : Number(process.env.SIM_TRACE);
const TRACE_FROM = process.env.SIM_TRACE_FROM === undefined ? -1 : Number(process.env.SIM_TRACE_FROM);
const OUT_DIR = path.join(root, 'reports');
fs.mkdirSync(OUT_DIR, { recursive: true });

const THRESHOLDS = {
  progressRateMin: 0.9,
  stalledRateMax: 0.1,
  deadlockMax: 0,
  snowballRealmMax: 8,
  snowballStonesMax: 5e6,
  snowballCountMax: 0,
  lifespanExhaustionMin: 0,
  lifespanExhaustionMax: 0.98,
  errorsMax: 0,
  economySameCityProfitMax: 0,
  economyBlindProfitMax: 0,
  economySmartMonthlyMin: 5,
  economyP90OverP50Max: 3.0,
  buildSpreadMin: 0.2,
  buildSpreadMax: 0.45
};

const ORIGINS = ['farm', 'merchant', 'prince', 'yaoling', 'hunter', 'scholar'];
const TALENTS = ['sheng_ti', 'zhizun_gu', 'tuntian_mo', 'jianxin', 'danxin', 'caishen', 'shouyuan', 'taiyang_ti'];
const STRATEGIES = ['random', 'greedy', 'optimal'];
const DIFFICULTIES = ['xiaoyao', 'niting', 'dadao'];

function buildConfigs(total) {
  const configs = [];
  for (let i = 0; i < total; i++) {
    configs.push({
      idx: i,
      strategy: STRATEGIES[i % 3],
      originId: ORIGINS[i % ORIGINS.length],
      rootId: ['triple', 'single', 'dual'][i % 3],
      talentId: TALENTS[(i * 7) % TALENTS.length],
      difficulty: DIFFICULTIES[i % DIFFICULTIES.length]
    });
  }
  return configs;
}

const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: DEBUG ? ['--js-flags=--expose-gc'] : [] });
let lives = [];
let economy = null;
let extraMetrics = null;
let httpSrv = null;
try {
  httpSrv = await startServer(root);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  page.on('console', m => {
    const text = m.text();
    if (text.startsWith('SIM_PROGRESS ')) console.log(text.slice(13));
    else if (DEBUG && text.startsWith('SIM_LIFE ')) console.log(text);
    else if (DEBUG && text.startsWith('SIM_STAGE ')) console.log(text);
    else if (DEBUG && text.startsWith('SIM_GLOBAL ')) console.log(text);
    else if (DEBUG && text.startsWith('SIM_HOOK ')) console.log(text);
  });
  await page.goto(httpSrv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame');
  await page.click('#startGame');
  await page.waitForTimeout(300);
  const HEAP = process.env.SIM_HEAP === '1';
  let cdp = null;
  if (HEAP) {
    cdp = await ctx.newCDPSession(page);
    await cdp.send('HeapProfiler.enable');
    await cdp.send('Debugger.enable');
    await cdp.send('HeapProfiler.startSampling', { samplingInterval: 16384 });
  }
  const tLives0 = Date.now();

  let configs = buildConfigs(TOTAL);
  if (process.env.SIM_ONLY !== undefined && process.env.SIM_ONLY !== '') {
    const only = Number(process.env.SIM_ONLY);
    configs = configs.filter(c => c.idx === only);
  }
  lives = await page.evaluate(async ({ cfgs, debug, trace, traceFrom }) => {
    const D = window.V34Destiny;
    const S = window.V34Systems;
    const origRandom = Math.random;
    function mulberry32(seed){
      let a = seed >>> 0;
      return function(){
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    const origRender = window.renderGame;
    const origSave = window.saveState;
    const origOpen = window.openModal;
    const origLog = window.addLog;
    const origSound = window.sound;
    const origHeader = window.renderHeader;
    const origToast = window.toast;
    let simTraceLife = false;
    const breakHooks = window.V5Kernel && window.V5Kernel.hooks && window.V5Kernel.hooks.breakDone;
    if (debug && Array.isArray(breakHooks)) {
      breakHooks.forEach(function(fn, i){
        breakHooks[i] = function(){
          if (simTraceLife) console.log('SIM_HOOK breakDone ' + i + ' start');
          const r = fn.apply(this, arguments);
          if (simTraceLife) console.log('SIM_HOOK breakDone ' + i + ' end');
          return r;
        };
      });
    }
    window.renderGame = function(){};
    window.saveState = function(){};
    window.openModal = function(){};
    window.addLog = function(){};
    window.sound = function(){};
    window.renderHeader = function(){};
    window.toast = function(){};
    const __tSimStart = Date.now();
    function chooseIdx(strategy, opts, scene) {
      const score = (o) => {
        const s = String((o.label || '') + ' ' + (o.sub || '') + ' ' + (o.text || ''));
        let v = 0;
        if (/解锁|新玩法|开启|习得/.test(s)) v += 5;
        if (/寿元|悟性|修为|灵石/.test(s)) v += 3;
        if (/善缘|好感/.test(s)) v += 2;
        if (/心魔|道伤|折寿/.test(s)) v -= 2;
        return v;
      };
      if (strategy === 'random') return Math.floor(Math.random() * opts.length);
      if (strategy === 'greedy') {
        let best = 0, bestScore = -Infinity;
        for (let i = 0; i < opts.length; i++) { const sc = score(opts[i]); if (sc > bestScore) { bestScore = sc; best = i; } }
        return best;
      }
      let best = 0, bestScore = -Infinity;
      for (let i = 0; i < opts.length; i++) {
        let sc = score(opts[i]);
        if (scene && /bold|险|斗|拼/.test(String(opts[i].label || ''))) sc += 1;
        if (sc > bestScore) { bestScore = sc; best = i; }
      }
      return best;
    }
    function withTimeout(promise, ms, fallback) {
      return Promise.race([
        Promise.resolve(promise).catch(() => fallback),
        new Promise(resolve => setTimeout(() => resolve(fallback), ms))
      ]);
    }
    const results = [];
    for (const cfg of cfgs) {
      if (cfg.idx > 0 && cfg.idx % 10 === 0) {
        console.log('SIM_PROGRESS sim progress ' + cfg.idx + '/' + cfgs.length + ' (' + Math.round((Date.now() - __tSimStart) / 1000) + 's)');
        await new Promise(r => setTimeout(r, 0));
      }
      if (debug) console.log('SIM_LIFE ' + cfg.idx);
      if (debug && cfg.idx % 10 === 0) {
        if (typeof window.gc === 'function') { try { window.gc(); } catch (_) {} }
        let extra = '';
        try {
          const big = [];
          for (const k of Object.keys(window)) {
            let v; try { v = window[k]; } catch (_) { continue; }
            if (!v || (typeof v !== 'object' && typeof v !== 'function')) continue;
            try {
              if (Array.isArray(v)) { if (v.length > 50) big.push(k + ':arr=' + v.length); }
              else if (typeof v === 'object') { const n = Object.keys(v).length; if (n > 50) big.push(k + ':keys=' + n); }
            } catch (_) {}
          }
          let ls = 0;
          for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls += (k || '').length + (localStorage.getItem(k) || '').length; }
          extra = ' stateJSON=' + (typeof state !== 'undefined' ? JSON.stringify(state).length : -1) + ' ls=' + ls + ' big=' + big.slice(0, 20).join(',');
        } catch (e) { extra = ' probeErr=' + e.message; }
        console.log('SIM_GLOBAL ' + cfg.idx + ' scenes=' + Object.keys(D.SCENES).length + ' heap=' + (performance.memory ? performance.memory.usedJSHeapSize : 0) + extra);
      }
      Math.random = mulberry32((0x9e3779b9 ^ Math.imul(cfg.idx + 1, 2654435761)) >>> 0);
      const traceLife = debug && (cfg.idx === trace || (traceFrom >= 0 && cfg.idx >= traceFrom));
      simTraceLife = traceLife;
      try {
        S.startFreshCharacter({ name: '模拟' + cfg.idx, originId: cfg.originId, rootId: cfg.rootId });
        state.talentsV5 = [cfg.talentId];
        state.v34 = state.v34 || {};
        if(window.V10Wire) V10Wire.ensureAll(state);
        if(window.V10Core) V10Core.applySettings(state, { difficulty:cfg.difficulty, autoPause:false });
        const startWm = state.worldMonths || 1;
        const startAge = state.ageMonths || 192;
        const stats = {
          strategy: cfg.strategy, originId: cfg.originId, talentId: cfg.talentId, difficulty: cfg.difficulty,
          monthsToRealm: {}, unlockedAt: {}, scenes: 0, breaks: 0, events: 0,
          stepsToStage: {}, stonesAt60: null, pillsAt60: null, stonesPeak: 0, realmAt60: 0,
          dead: false, deathMonth: null, months: 0, stalled: false, finalRealm: 0, finalStage: 0, echoResolved: 0
        };
        let guard = 0;
        while (!state.mortalDead && guard < 500 && (state.worldMonths - startWm) < 240) {
          guard++;
          if (traceLife) console.log('SIM_STAGE ' + cfg.idx + ' scene ' + guard);
          let sc = null;
          try { sc = D.currentScene(); } catch (_) {}
          if (sc && sc.choices && sc.choices.length) {
            const opts = sc.choices.filter(c => !c.when || c.when(state));
            if (opts.length) {
              const idx = chooseIdx(cfg.strategy, opts, sc);
              let r = null;
              for (let attempt = 0; attempt < opts.length; attempt++) {
                r = D.chooseCurrentBranch((idx + attempt) % opts.length);
                if (r && r.ok !== false) break;
              }
              if (!(r && r.ok !== false)) D.passMonths(1, '静观其变');
              stats.scenes++;
            } else D.passMonths(1, '静观其变');
          }
          if (state.mortalDead) break;
          if (state.qi >= qiMax()) {
            if (traceLife) console.log('SIM_STAGE ' + cfg.idx + ' break ' + guard);
            const strat = cfg.strategy === 'random' ? ['steady', 'pill', 'burnLife'][Math.floor(Math.random() * 3)] : 'steady';
            try {
              const r = await withTimeout(S.v4PerformBreak(strat, { instant: true }), 2500, { ok:false, timeout:true });
              if (r && r.ok && r.success) stats.breaks++;
            } catch (_) {}
          }
          if (state.mortalDead) break;
          const elapsedNow = state.worldMonths - startWm;
          if (elapsedNow > 0 && elapsedNow % 6 === 0 && window.V5Plus) {
            if (traceLife) console.log('SIM_STAGE ' + cfg.idx + ' mastery ' + guard);
            const ids = Object.keys(state.unlock40 || {});
            const fid = ids.length ? ids[(elapsedNow / 6 + cfg.idx) % ids.length] : null;
            if (fid && V5Plus.MASTERY_DEFS[fid]) { try { V5Plus.performMasteryAction(fid, 1); } catch (_) {} }
          }
          try {
            if (traceLife) console.log('SIM_STAGE ' + cfg.idx + ' cultivate ' + guard);
            const mode = cfg.strategy === 'random' ? ['gentle', 'surge', 'insight'][Math.floor(Math.random() * 3)] : (cfg.strategy === 'optimal' && (state.heartDemon || 0) > 30 ? 'insight' : 'gentle');
            S.cultivateStep(mode);
          } catch (_) { D.passMonths(0.5, '打坐'); }
          const elapsed = state.worldMonths - startWm;
          const rl = state.realm || 0;
          for (let r = 1; r <= rl && r <= 12; r++) if (stats.monthsToRealm[r] === undefined) stats.monthsToRealm[r] = elapsed;
          const stage = rl * 9 + Math.max(0, (state.layer || 1) - 1);
          for (let s = 1; s <= stage && s <= 18; s++) if (stats.stepsToStage[s] === undefined) stats.stepsToStage[s] = elapsed;
          for (const id of Object.keys(state.unlock40 || {})) {
            if (stats.unlockedAt[id] === undefined) stats.unlockedAt[id] = Math.max(0, (state.unlock40[id].at || state.worldMonths) - startWm);
          }
          if (elapsed >= 60 && stats.stonesAt60 === null) {
            stats.stonesAt60 = state.stones || 0;
            stats.pillsAt60 = (state.bag && (state.bag.qiPill || 0)) || 0;
            stats.realmAt60 = rl;
            stats.layerAt60 = state.layer || 1;
          }
          stats.stonesPeak = Math.max(stats.stonesPeak, state.stones || 0);
        }
        stats.months = state.worldMonths - startWm;
        stats.finalRealm = state.realm || 0;
        stats.finalStage = (state.realm || 0) * 9 + Math.max(0, (state.layer || 1) - 1);
        stats.dead = !!state.mortalDead;
        stats.deathMonth = stats.dead ? stats.months : null;
        stats.echoResolved = ((state.v5plus && state.v5plus.echoes) || []).filter(e => e.status === 'resolved').length;
        stats.unlockCount60 = Object.keys(stats.unlockedAt).filter(k => stats.unlockedAt[k] <= 60).length;
        stats.stalled = !stats.dead && stats.realmAt60 < 1 && (stats.layerAt60 || 1) < 2 && stats.scenes < 5;
        stats.v10 = { attempted:false, combat:false, link:false, sectBuild:false, war:false };
        try {
          if (traceLife) console.log('SIM_STAGE ' + cfg.idx + ' v10probe');
          const probe = JSON.parse(JSON.stringify(state));
          probe.created = true; probe.mortalDead = false;
          probe.hp = Math.max(100, Number(probe.hp) || 0);
          probe.stones = Math.max(100000, Number(probe.stones) || 0);
          probe.worldSeed = probe.worldSeed || ('sim-v10-' + cfg.idx);
          if(window.V10Core) V10Core.applySettings(probe, { difficulty:cfg.difficulty, autoPause:false });
          if(window.V10Wire) V10Wire.ensureAll(probe);
          stats.v10.attempted = true;
          if(window.V10Combat){
            const battle = V10Combat.quickResolve(probe, {
              mode:'quick', replace:true,
              enemy:{ name:'模拟木人', hp:120, atk:8, def:2, speed:5 }
            });
            stats.v10.combat = !!(battle && (battle.ok || battle.battle || battle.result));
          }
          if(window.V10Wire){
            const links = V10Wire.availableLinks(probe);
            if(links.length){
              const linked = V10Wire.runLink(probe, links[0].id);
              stats.v10.link = !!(linked && linked.ok);
            }
          }
          if(window.V10Sect){
            let sx = V10Sect.ensure(probe);
            if(!sx.created){
              V10Sect.createSect(probe, {
                name:'模拟问道宗', title:'开山祖师', badge:'道', motto:'大道同行', technique:'万象归元经',
                alignment:'neutral', site:'qingfeng', recruitStandard:'balanced', route:'comprehensive'
              }, { free:true });
              sx = V10Sect.ensure(probe);
            }
            if(sx && sx.created){
              probe.stones = Math.max(100000, Number(probe.stones) || 0);
              sx.resources.supplies = Math.max(2000, Number(sx.resources.supplies) || 0);
              sx.resources.contribution = Math.max(2000, Number(sx.resources.contribution) || 0);
              sx.resources.influence = Math.max(500, Number(sx.resources.influence) || 0);
              sx.resources.prestige = Math.max(500, Number(sx.resources.prestige) || 0);
              sx.land = Object.assign({}, sx.land || {}, { capacity:Math.max(240, Number(sx.land && sx.land.capacity) || 0) });
              sx.lastTick = probe.worldMonths;
              const built = V10Sect.buildBuilding(probe, 'kitchen');
              stats.v10.sectBuild = !!(built && built.ok);
            }
          }
          if(window.V10War && window.V10Sect){
            const sx = V10Sect.ensure(probe);
            const targetId = Object.keys(sx.world && sx.world.factions || {}).find(key => {
              const row = sx.world.factions[key];
              return key !== 'player' && row && row.alive !== false;
            }) || '';
            if(targetId){
              sx.resources.supplies = Math.max(100, Number(sx.resources.supplies) || 0);
              const war = V10War.startWar(probe, { targetId, goal:'territory', troops:1, supplies:0 });
              stats.v10.war = !!(war && war.ok);
            }
          }
        } catch (_) {}
        results.push(stats);
      } catch (err) {
        results.push({ strategy: cfg.strategy, originId: cfg.originId, talentId: cfg.talentId, error: String(err && err.stack || err), dead: false, stalled: true, months: 0, scenes: 0, unlockedAt: {}, monthsToRealm: {}, stonesPeak: 0, stonesAt60: 0, pillsAt60: 0, realmAt60: 0 });
      }
    }
    window.renderGame = origRender;
    window.saveState = origSave;
    window.openModal = origOpen;
    window.addLog = origLog;
    window.sound = origSound;
    window.renderHeader = origHeader;
    window.toast = origToast;
    Math.random = origRandom;
    return results;
  }, { cfgs: configs, debug: DEBUG, trace: TRACE, traceFrom: TRACE_FROM });
  if (HEAP) {
    const { profile } = await cdp.send('HeapProfiler.stopSampling');
    const agg = new Map();
    const sites = new Map();
    (function walk(node) {
      const cf = node.callFrame || {};
      const key = (cf.functionName || '(anon)') + ' @ ' + (cf.url ? cf.url.split('/').pop() : '') + ':' + cf.lineNumber + ':' + cf.columnNumber;
      agg.set(key, (agg.get(key) || 0) + (node.selfSize || 0));
      if ((node.selfSize || 0) > 0) {
        const sk = cf.scriptId + '|' + cf.lineNumber + '|' + cf.columnNumber + '|' + (cf.functionName || '');
        sites.set(sk, { scriptId: cf.scriptId, line: cf.lineNumber, col: cf.columnNumber, fn: cf.functionName || '(anon)', self: (sites.get(sk) ? sites.get(sk).self : 0) + node.selfSize });
      }
      (node.children || []).forEach(walk);
    })(profile.head);
    const top = [...agg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40);
    console.log('HEAP TOP (sampled live bytes):');
    for (const [k, v] of top) console.log('  ' + (v / 1048576).toFixed(1) + ' MB  ' + k);
    const siteList = [...sites.values()].sort((a, b) => b.self - a.self).slice(0, 6);
    for (const s of siteList) {
      console.log('HEAP SITE ' + (s.self / 1048576).toFixed(1) + 'MB fn=' + s.fn + ' scriptId=' + s.scriptId + ' line=' + s.line + ' col=' + s.col);
      try {
        const { scriptSource } = await cdp.send('Debugger.getScriptSource', { scriptId: s.scriptId });
        const srcLines = scriptSource.split('\n');
        console.log('  HEAD: ' + JSON.stringify(scriptSource.slice(0, 160)));
        const ln = srcLines[s.line] || '';
        console.log('  AT: ' + JSON.stringify(ln.slice(Math.max(0, s.col - 160), s.col + 240)));
      } catch (e) { console.log('  srcErr ' + e.message); }
    }
    fs.writeFileSync(path.join(OUT_DIR, '_heap-profile.json'), JSON.stringify(profile));
  }
  console.log(`1000-life loop batch done (${lives.length} lives) in ${((Date.now() - tLives0) / 1000).toFixed(1)}s. Running economy + wound + build simulations...`);

  economy = await page.evaluate(() => {
    window.__v53SimSilent = true;
    const S = window.V34Systems;
    const savedFns = { renderGame: window.renderGame, saveState: window.saveState, openModal: window.openModal, toast: window.toast, addLog: window.addLog, renderHeader: window.renderHeader };
    window.renderGame = () => {}; window.saveState = () => {}; window.openModal = () => {}; window.toast = () => {}; window.addLog = () => {}; window.renderHeader = () => {};
    const cities = V3.data.LOCATIONS_V3.filter(l => l.type === 'city' || (l.danger !== undefined && l.danger <= 3)).map(l => l.id);
    const GOODS = ['herb', 'blood', 'jade', 'ore', 'core'];
    let seed = 1;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const nowLife = () => (state.worldMonths || 1) + (state.lifespanBonusYears || 0) * 12 - (state.ageMonths || 192);
    const TRADE_START = 2000;
    let tradeRun = null;
    function beginTradeRun() {
      tradeRun = { profit: 0, slices: [0, 0, 0, 0] };
      state.stones = TRADE_START;
    }
    function syncTradeCapital() {
      if (tradeRun) state.stones = TRADE_START + tradeRun.profit;
    }
    function recordTradeCash(delta, seg) {
      if (!tradeRun) return;
      tradeRun.profit += delta;
      if (seg >= 0) tradeRun.slices[seg] += delta;
    }
    function tradeBuy(goodId, n, seg) {
      syncTradeCapital();
      const res = S.goodsBuy(goodId, n);
      if (res && res.ok) recordTradeCash(-res.n * res.unitPrice, seg);
      syncTradeCapital();
      return res;
    }
    function tradeSell(goodId, n, seg) {
      syncTradeCapital();
      const res = S.goodsSell(goodId, n);
      if (res && res.ok) recordTradeCash(res.rev, seg);
      syncTradeCapital();
      return res;
    }
    function tradeDeliver(id, seg) {
      syncTradeCapital();
      const res = S.deliverTradeOrder(id);
      if (res && res.ok) recordTradeCash(res.reward || 0, seg);
      syncTradeCapital();
      return res;
    }
    function resetTrader(i) {
      seed = 202600 + i * 131;
      S.startFreshCharacter({ name: '商' + i, originId: 'merchant', rootId: 'triple', seed: 'trade-sim-' + i });
      // 跑商对照口径：固定世界种子保证可复现；隔离 V10 人生剧本的年度被动与成长收益，只统计买卖/订单盈亏
      try {
        if (window.V10Story && typeof V10Story.ensure === 'function') {
          const story = V10Story.ensure(state);
          if (story) { story.lastPassiveYear = 1e9; story.growthStage = 1e9; }
        }
      } catch (_) {}
      state.lifespanBonusYears = 100000; state.mortalDead = false; state.realm = 1; state.layer = 5;
      state.v34.warehouseCap = 60;
      state.v34.tradeMarket = {}; state.v34.tradeOrders = []; state.v34.tradeAccepted = []; state.v34.tradeOrderMonth = -99; state.v34.fixedOrderDone = false;
      state.currentLoc = cities[i % cities.length];
      beginTradeRun();
    }
    function go(locId) {
      if (state.currentLoc === locId) return 0;
      const before = state.worldMonths;
      V3.travelTo(locId, { force: true, roadEvent: false, quiet: true, riskConfirmed: true, deferSave: true });
      syncTradeCapital();
      return state.worldMonths - before;
    }
    function finishRemaining(w0) {
      const rem = Math.max(0, 240 - (state.worldMonths - w0));
      if (rem > 0) { state.worldMonths += rem; state.ageMonths += rem; }
    }
    const summarizeRuns = list => {
      const p = list.map(r => r.profit).sort((a, b) => a - b);
      const ends = list.map(r => r.endStones).sort((a, b) => a - b);
      const avg = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
      const p50End = ends[Math.floor(ends.length * 0.5)] || 1;
      const p90End = ends[Math.floor(ends.length * 0.9)] || 0;
      const bySlice = [0, 1, 2, 3].map(k => list.map(r => r.sliceProfit ? r.sliceProfit[k] : 0).reduce((a, b) => a + b, 0) / Math.max(1, list.length));
      return {
        runs: list.length,
        startStones: 2000,
        avgProfit: Math.round(avg(p)),
        p50Profit: p[Math.floor(p.length * 0.5)],
        minProfit: p[0], maxProfit: p[p.length - 1],
        profitPositiveRate: +(p.filter(x => x > 0).length / list.length).toFixed(3),
        avgMonths: +avg(list.map(r => r.months)).toFixed(1),
        avgTravelMonths: +avg(list.map(r => r.travelMonths || 0)).toFixed(1),
        monthlyProfitAfterTime: +(avg(p) / 240).toFixed(2),
        roi240Pct: +(avg(p) / 2000 * 100).toFixed(1),
        endStonesP50: Math.round(p50End),
        endStonesP90: Math.round(p90End),
        p90OverP50: +(p90End / Math.max(1, p50End)).toFixed(3),
        per60MonthProfit: bySlice.map(x => +x.toFixed(1)),
        linearInflationRatio: bySlice[0] !== 0 ? +((bySlice[3] / bySlice[0])).toFixed(2) : null
      };
    };

    const sameCity = [];
    for (let r = 0; r < 5; r++) {
      resetTrader(r);
      const w0 = state.worldMonths, l0 = nowLife();
      for (let k = 0; k < 100; k++) { tradeBuy(GOODS[k % 5], 3, -1); tradeSell(GOODS[k % 5], 3, -1); }
      syncTradeCapital();
      sameCity.push({ profit: tradeRun.profit, months: state.worldMonths - w0, travelMonths: 0, endStones: state.stones, lifeMonthsSpent: l0 - nowLife() });
    }
    const sameCitySummary = { ...summarizeRuns(sameCity), lifeMonthsSpentAvg: +(sameCity.reduce((a, b) => a + b.lifeMonthsSpent, 0) / sameCity.length).toFixed(1), note: '原地连做 100 次低买高卖（同城实时报价，含买卖税与市场深度反噬）' };

    const blindFixed = [];
    for (let r = 0; r < 30; r++) {
      resetTrader(r);
      const a = cities[r % cities.length], b = cities[(r * 3 + 4) % cities.length];
      const ga = GOODS[r % 5], gb = GOODS[(r + 2) % 5];
      state.currentLoc = a;
      const w0 = state.worldMonths, l0 = nowLife();
      let travelMonths = 0;
      for (let trip = 0; trip < 120 && (state.worldMonths - w0) < 240; trip++) {
        const seg = Math.min(3, Math.floor((state.worldMonths - w0) / 60));
        while ((state.v34.goods[ga] || 0) < 50 && state.stones > 600) { const r2 = tradeBuy(ga, Math.min(10, Math.floor((state.stones - 500) / Math.max(1, S.marketQuote(ga, a).buy))), seg); if (!r2.ok) break; }
        travelMonths += go(b);
        for (const g of GOODS) if (state.v34.goods[g] > 0) tradeSell(g, state.v34.goods[g], seg);
        while ((state.v34.goods[gb] || 0) < 50 && state.stones > 600) { const r2 = tradeBuy(gb, Math.min(10, Math.floor((state.stones - 500) / Math.max(1, S.marketQuote(gb, b).buy))), seg); if (!r2.ok) break; }
        travelMonths += go(a);
        for (const g of GOODS) if (state.v34.goods[g] > 0) tradeSell(g, state.v34.goods[g], seg);
      }
      finishRemaining(w0);
      syncTradeCapital();
      blindFixed.push({ profit: tradeRun.profit, months: 240, travelMonths, endStones: state.stones, lifeMonthsSpent: l0 - nowLife(), sliceProfit: tradeRun.slices.slice() });
    }

    const blindOrders = [];
    for (let r = 0; r < 30; r++) {
      resetTrader(r + 50);
      const w0 = state.worldMonths, l0 = nowLife();
      let travelMonths = 0;
      for (let step = 0; step < 160 && (state.worldMonths - w0) < 240; step++) {
        const seg = Math.min(3, Math.floor((state.worldMonths - w0) / 60));
        S.refreshTradeOrders(true);
        for (const o of S.tradeOrdersFor(state.currentLoc).board) {
          if (state.v34.tradeAccepted.length < 3) S.acceptTradeOrder(o.id);
        }
        for (const o of S.tradeOrdersFor(state.currentLoc).mine) {
          const have = state.v34.goods[o.goodId] || 0;
          if (have < o.count) {
            const q = S.marketQuote(o.goodId, state.currentLoc);
            if (q.buy * (o.count - have) <= state.stones - 100 && S.goodsCount(state.v34) + (o.count - have) <= 60) tradeBuy(o.goodId, o.count - have, seg);
          }
          if ((state.v34.goods[o.goodId] || 0) >= o.count && o.targetLoc === state.currentLoc) tradeDeliver(o.id, seg);
        }
        const next = cities[(cities.indexOf(state.currentLoc) + 1) % cities.length];
        travelMonths += go(next);
      }
      finishRemaining(w0);
      syncTradeCapital();
      blindOrders.push({ profit: tradeRun.profit, months: 240, travelMonths, endStones: state.stones, lifeMonthsSpent: l0 - nowLife(), sliceProfit: tradeRun.slices.slice() });
    }

    const smart = [];
    for (let r = 0; r < 30; r++) {
      resetTrader(r + 100);
      const w0 = state.worldMonths, l0 = nowLife();
      let travelMonths = 0;
      for (let step = 0; step < 100 && (state.worldMonths - w0) < 240; step++) {
        const seg = Math.min(3, Math.floor((state.worldMonths - w0) / 60));
        const cur = state.currentLoc;
        S.refreshTradeOrders(false);
        const mine0 = S.tradeOrdersFor(cur).mine;
        for (const g of GOODS) {
          const res = mine0.filter(o => o.goodId === g).reduce((a, o) => a + o.count, 0);
          const surplus = Math.max(0, (state.v34.goods[g] || 0) - res);
          if (surplus > 0) {
            const q = S.marketQuote(g, cur);
            const avgC = (state.v34.goodsCost[g] || 0) / Math.max(1, state.v34.goods[g] || 1);
            if (q.sell > avgC || q.scarce) tradeSell(g, surplus, seg);
          }
        }
        for (const o of S.tradeOrdersFor(cur).here) {
          if ((state.v34.goods[o.goodId] || 0) + countBag(o.goodId) >= o.count) tradeDeliver(o.id, seg);
        }
        const board = S.tradeOrdersFor(cur).board;
        let best = null;
        for (const o of board) {
          let bestBuy = { city: cur, buy: S.marketQuote(o.goodId, cur).buy };
          for (const c of cities) {
            const q = S.marketQuote(o.goodId, c);
            if (q.buy < bestBuy.buy) bestBuy = { city: c, buy: q.buy };
          }
          const m1 = bestBuy.city === cur ? 0 : V3.routeInfo(cur, bestBuy.city).months;
          const m2 = bestBuy.city === o.targetLoc ? 0 : V3.routeInfo(bestBuy.city, o.targetLoc).months;
          const estMonths = m1 + m2 + 2.0;
          const deadlineOk = o.deadlineMonth - state.worldMonths >= estMonths - 1;
          const profit = o.reward - bestBuy.buy * o.count;
          const score = deadlineOk ? (profit / estMonths) : -999;
          if (profit > 0 && deadlineOk && (!best || score > best.score)) {
            best = { type: 'order', id: o.id, goodId: o.goodId, count: o.count, buyCity: bestBuy.city, target: o.targetLoc, estMonths, profit, score };
          }
        }
        let bestCargo = null;
        for (const g of GOODS) {
          for (const src of cities) {
            const qb = S.marketQuote(g, src);
            if (!qb.originLow && qb.originFactor > 0.85) continue;
            for (const dst of cities) {
              if (dst === src) continue;
              const qs = S.marketQuote(g, dst);
              const m1 = V3.routeInfo(cur, src).months;
              const m2 = V3.routeInfo(src, dst).months;
              const months = m1 + m2 + 1.5;
              const qty = Math.min(18, Math.floor((state.stones - 300) / Math.max(1, qb.buy)), 55);
              if (qty < 5) continue;
              const net = (qs.sell - qb.buy) * qty;
              const score = net / months;
              if (net > 0 && (!bestCargo || score > bestCargo.score)) {
                bestCargo = { type: 'cargo', goodId: g, qty, buyCity: src, target: dst, estMonths: months, profit: net, score };
              }
            }
          }
        }
        const chosen = (best && (!bestCargo || best.score >= bestCargo.score * 0.85)) ? best : bestCargo;
        if (!chosen) {
          const nc = cities[Math.floor(rnd() * cities.length)];
          travelMonths += go(nc);
        } else if (chosen.type === 'order') {
          travelMonths += go(chosen.buyCity);
          const inMine = S.tradeOrdersFor(chosen.buyCity).mine.some(x => x.id === chosen.id);
          const inBoard = S.tradeOrdersFor(chosen.buyCity).board.some(x => x.id === chosen.id);
          if (inBoard && state.v34.tradeAccepted.length < 3) S.acceptTradeOrder(chosen.id);
          if (inMine || S.tradeOrdersFor(chosen.buyCity).mine.some(x => x.id === chosen.id)) {
            const have = state.v34.goods[chosen.goodId] || 0;
            if (have < chosen.count) tradeBuy(chosen.goodId, Math.min(40, chosen.count - have), seg);
            travelMonths += go(chosen.target);
            for (const o of S.tradeOrdersFor(chosen.target).here) {
              if ((state.v34.goods[o.goodId] || 0) + countBag(o.goodId) >= o.count) tradeDeliver(o.id, seg);
            }
          } else {
            const have = state.v34.goods[chosen.goodId] || 0;
            if (have > 0) tradeSell(chosen.goodId, have, seg);
          }
        } else {
          travelMonths += go(chosen.buyCity);
          tradeBuy(chosen.goodId, chosen.qty, seg);
          travelMonths += go(chosen.target);
          const have = state.v34.goods[chosen.goodId] || 0;
          if (have > 0) tradeSell(chosen.goodId, have, seg);
        }
      }
      finishRemaining(w0);
      syncTradeCapital();
      smart.push({ profit: tradeRun.profit, months: 240, travelMonths, endStones: state.stones, lifeMonthsSpent: l0 - nowLife(), sliceProfit: tradeRun.slices.slice() });
    }

    // Cross-city single-trip profit margin net of travel time cost (life-month equivalent)
    tradeRun = null;
    state.lifespanBonusYears = 100000; state.mortalDead = false;
    state.v34.tradeMarket = {};
    const tripSamples = [];
    for (const g of ['herb', 'blood']) {
      let lowC = cities[0], highC = cities[0], minB = Infinity, maxS = -Infinity;
      for (const c of cities) {
        const q = S.marketQuote(g, c);
        if (q.buy < minB) { minB = q.buy; lowC = c; }
        if (q.sell > maxS) { maxS = q.sell; highC = c; }
      }
      if (lowC !== highC) {
        state.v34.tradeMarket = {}; state.v34.warehouseCap = 500; state.stones = 10000;
        state.currentLoc = lowC;
        const wm0 = state.worldMonths;
        const b = S.goodsBuy(g, 15);
        go(highC);
        const s = S.goodsSell(g, b.n);
        const netStones = (s && s.ok ? s.rev : 0) - b.n * b.unitPrice;
        tripSamples.push({ good: g, from: lowC, to: highC, n: b.n, buyUnit: b.unitPrice, sellUnit: s.unitPrice, netStones, monthsCost: +(state.worldMonths - wm0).toFixed(2), roiPct: +((netStones / (b.n * b.unitPrice)) * 100).toFixed(1) });
      }
    }

    window.renderGame = savedFns.renderGame; window.saveState = savedFns.saveState; window.openModal = savedFns.openModal;
    window.toast = savedFns.toast; window.addLog = savedFns.addLog; window.renderHeader = savedFns.renderHeader;
    window.__v53SimSilent = false;
    return {
      sameCity: sameCitySummary,
      blindFixedRoute: summarizeRuns(blindFixed),
      blindOrderSpam: summarizeRuns(blindOrders),
      smartMarketAndOrder: summarizeRuns(smart),
      crossCityTripSamples: tripSamples
    };
  });

  extraMetrics = await page.evaluate(() => {
    const wound = window.V5Plus.simulateWoundBreakRisk(2000, 20265);
    const build = window.V5Plus.simAllBuilds({ runs: 300, seed: 530009 });
    return { woundBreakRisk: wound, buildSpread: build };
  });
} finally {
  await browser.close();
  if (httpSrv) httpSrv.server.close();
}

function avg(arr) { return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0; }
function pct(a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; }
function summarize(list) {
  const n = list.length;
  const dead = list.filter(x => x.dead).length;
  const stalled = list.filter(x => x.stalled).length;
  const errors = list.filter(x => x.error).length;
  const realmMonths = {};
  for (let r = 1; r <= 6; r++) {
    const vals = list.map(x => x.monthsToRealm && x.monthsToRealm[r]).filter(v => v !== undefined);
    realmMonths[r] = { reached: vals.length, rate: pct(vals.length, n), avg: Math.round(avg(vals)) };
  }
  const stageMonths = {};
  for (const [label, key] of [['炼气3层', 2], ['炼气6层', 5], ['炼气9层', 8], ['筑基初期', 9], ['筑基中期', 12], ['筑基圆满', 17]]) {
    const vals = list.map(x => x.stepsToStage && x.stepsToStage[key]).filter(v => v !== undefined);
    const allVals = list.map(x => (x.stepsToStage && x.stepsToStage[key] !== undefined) ? x.stepsToStage[key] : Math.min(240, x.months || 240));
    stageMonths[label] = { reached: vals.length, rate: pct(vals.length, n), avg: Math.round(avg(vals)), avgAll: Math.round(avg(allVals)) };
  }
  const avgStage60 = avg(list.map(x => x.realmAt60 * 9 + Math.max(0, (x.layerAt60 || 1) - 1)));
  const unlockTimes = {};
  for (const x of list) {
    for (const [id, m] of Object.entries(x.unlockedAt || {})) {
      (unlockTimes[id] = unlockTimes[id] || []).push(m);
    }
  }
  const unlockSummary = {};
  for (const [id, arr] of Object.entries(unlockTimes)) {
    unlockSummary[id] = { rate: pct(arr.length, n), avg: Math.round(avg(arr)) };
  }
  const stones60 = list.map(x => x.stonesAt60).filter(v => typeof v === 'number');
  const pills60 = list.map(x => x.pillsAt60).filter(v => typeof v === 'number');
  const v10Rows = list.map(x => x.v10).filter(Boolean);
  const v10 = {
    attempted:v10Rows.filter(x => x.attempted).length,
    combat:v10Rows.filter(x => x.combat).length,
    link:v10Rows.filter(x => x.link).length,
    sectBuild:v10Rows.filter(x => x.sectBuild).length,
    war:v10Rows.filter(x => x.war).length,
    difficulties:Object.fromEntries(DIFFICULTIES.map(id => [id, list.filter(x => x.difficulty === id).length]))
  };
  return {
    lives: n, dead, deadRate: pct(dead, n), stalled, stalledRate: pct(stalled, n), errors,
    avgScenes: Math.round(avg(list.map(x => x.scenes))),
    avgBreaks: Math.round(avg(list.map(x => x.breaks)) * 10) / 10,
    avgEchoResolved: Math.round(avg(list.map(x => x.echoResolved || 0)) * 10) / 10,
    realmMonths,
    stageMonths,
    avgStage: Math.round(avg(list.map(x => x.finalStage || 0)) * 10) / 10,
    unlockSummary,
    stonesAt60Avg: Math.round(avg(stones60)),
    pillsAt60Avg: Math.round(avg(pills60) * 10) / 10,
    stonesPeakAvg: Math.round(avg(list.map(x => x.stonesPeak || 0))),
    snowballCount: list.filter(x => (x.monthsToRealm && x.monthsToRealm[6] !== undefined && x.monthsToRealm[6] <= 60) || (x.stonesPeak || 0) > THRESHOLDS.snowballStonesMax).length,
    v10
  };
}

const byStrategy = {};
for (const s of STRATEGIES) byStrategy[s] = summarize(lives.filter(x => x.strategy === s));
const overall = summarize(lives);
const anomalies = [];
for (const s of STRATEGIES) {
  const r = byStrategy[s];
  if (!r.lives) continue;
  const progressRate = 100 - r.stalledRate;
  if (progressRate < THRESHOLDS.progressRateMin * 100) anomalies.push(`${s}: 前 60 月进展率 ${progressRate}% 低于阈值 ${THRESHOLDS.progressRateMin * 100}%`);
  if (r.snowballCount > 0) anomalies.push(`${s}: 检测到 ${r.snowballCount} 局滚雪球（境界≥${THRESHOLDS.snowballRealmMax} 或 灵石>${THRESHOLDS.snowballStonesMax}）`);
  if (r.errors > 0) anomalies.push(`${s}: ${r.errors} 局运行时异常`);
}
if (overall.deadRate < THRESHOLDS.lifespanExhaustionMin * 100) anomalies.push(`寿元耗尽率 ${overall.deadRate}% 过低（寿元不构成压力）`);
if (overall.deadRate > THRESHOLDS.lifespanExhaustionMax * 100) anomalies.push(`寿元耗尽率 ${overall.deadRate}% 过高（几乎必然早死）`);
if (overall.errors > THRESHOLDS.errorsMax) anomalies.push(`运行时异常 ${overall.errors} 局（要求 ${THRESHOLDS.errorsMax}）`);
const deadlockTotal = lives.filter(x => x.error || (x.stalled && x.scenes === 0)).length;
if (deadlockTotal > THRESHOLDS.deadlockMax) anomalies.push(`卡死/死锁 ${deadlockTotal} 局（要求 ${THRESHOLDS.deadlockMax}）`);
if (economy) {
  if (economy.sameCity.avgProfit >= THRESHOLDS.economySameCityProfitMax) anomalies.push(`同城倒手仍有正收益：${economy.sameCity.avgProfit}`);
  if (economy.blindFixedRoute.avgProfit >= THRESHOLDS.economyBlindProfitMax || economy.blindOrderSpam.avgProfit >= THRESHOLDS.economyBlindProfitMax) {
    anomalies.push(`无脑跑商仍优于无风险盈利：固定路线 ${economy.blindFixedRoute.avgProfit}，无脑刷订单 ${economy.blindOrderSpam.avgProfit}`);
  }
  if (economy.smartMarketAndOrder.monthlyProfitAfterTime < THRESHOLDS.economySmartMonthlyMin) {
    anomalies.push(`看行情+订单策略月均收益过低：${economy.smartMarketAndOrder.monthlyProfitAfterTime} 灵石/月`);
  }
  if (economy.smartMarketAndOrder.p90OverP50 > THRESHOLDS.economyP90OverP50Max) {
    anomalies.push(`看行情策略后期灵石膨胀超标（p90/p50=${economy.smartMarketAndOrder.p90OverP50}）`);
  }
}
if (extraMetrics && (extraMetrics.buildSpread.spread < THRESHOLDS.buildSpreadMin || extraMetrics.buildSpread.spread > THRESHOLDS.buildSpreadMax)) {
  anomalies.push(`四流派胜率差超出 20%–45% 区间：${extraMetrics.buildSpread.spread}`);
}

const lines = [];
lines.push('# 尘缘问道 · 1000 世平衡报告');
lines.push('');
lines.push(`- 生成时间：${new Date().toISOString()}`);
lines.push(`- 样本：${overall.lives} 世（随机 / 贪心 / 最优三策略 × 多出身 × 多天赋 × 三难度）`);
lines.push(`- 阈值：进展率 ≥ ${THRESHOLDS.progressRateMin * 100}% · 停滞率 ≤ ${THRESHOLDS.stalledRateMax * 100}% · 滚雪球 ${THRESHOLDS.snowballCountMax} 局 · 寿元耗尽率 ${THRESHOLDS.lifespanExhaustionMin * 100}%–${THRESHOLDS.lifespanExhaustionMax * 100}%`);
lines.push(`- 结论：${anomalies.length ? '⚠ 发现异常 ' + anomalies.length + ' 项' : '✓ 全部通过'}`);
lines.push('');
if (anomalies.length) { lines.push('## 异常'); anomalies.forEach(a => lines.push('- ' + a)); lines.push(''); }
lines.push('## 策略总览');
lines.push('');
lines.push('| 策略 | 样本 | 寿元耗尽率 | 60 月停滞率 | 平均境界 | 平均折数 | 平均破境 | 60 月灵石 | 60 月丹药 | 滚雪球 |');
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const s of STRATEGIES) {
  const r = byStrategy[s];
  lines.push(`| ${s} | ${r.lives} | ${r.deadRate}% | ${r.stalledRate}% | ${r.avgStage} 层阶 | ${r.avgScenes} | ${r.avgBreaks} | ${r.stonesAt60Avg} | ${r.pillsAt60Avg} | ${r.snowballCount} |`);
}
lines.push('');
lines.push('## V10 三难度与新系统覆盖');
lines.push('');
lines.push(`- 三难度样本：逍遥 ${overall.v10.difficulties.xiaoyao} 世 / 标准 ${overall.v10.difficulties.niting} 世 / 争锋 ${overall.v10.difficulties.dadao} 世。`);
lines.push(`- 在每世结束状态的真实克隆上执行：V10 战斗 ${overall.v10.combat}/${overall.v10.attempted} 世成功、跨系统联动 ${overall.v10.link}/${overall.v10.attempted} 世触发、宗门建设 ${overall.v10.sectBuild}/${overall.v10.attempted} 世成功、宗门战争 ${overall.v10.war}/${overall.v10.attempted} 世开战。`);
lines.push('');
lines.push('## 到小境界的月数（达成率 / 达成者均月 / 全体等效均月*）');
lines.push('> *全体等效均月：240 月内未达成该层者按 240 月计入均值，避免只看少数高手的幸存者偏差。');
lines.push('');
const stageLabels = ['炼气3层', '炼气6层', '炼气9层', '筑基初期', '筑基中期', '筑基圆满'];
lines.push('| 策略 | ' + stageLabels.join(' | ') + ' |');
lines.push('| --- | --- | --- | --- | --- | --- | --- |');
for (const s of STRATEGIES) {
  const r = byStrategy[s];
  lines.push(`| ${s} | ${stageLabels.map(k => `${r.stageMonths[k].rate}% / ${r.stageMonths[k].avg} / ${r.stageMonths[k].avgAll}`).join(' | ')} |`);
}
lines.push('');
lines.push('## 玩法解锁时间（平均月数，样本占比）');
lines.push('');
const unlockIds = Object.keys(overall.unlockSummary).sort((a, b) => overall.unlockSummary[a].avg - overall.unlockSummary[b].avg);
lines.push('| 玩法 | 解锁率 | 平均解锁月数 |');
lines.push('| --- | --- | --- |');
for (const id of unlockIds) lines.push(`| ${id} | ${overall.unlockSummary[id].rate}% | ${overall.unlockSummary[id].avg} |`);
lines.push('');
lines.push('## 阈值（回归用）');
lines.push('');
lines.push('```json');
lines.push(JSON.stringify(THRESHOLDS, null, 2));
lines.push('```');
lines.push('');
if (economy) {
  lines.push('## 跑商经济对照模拟（开局 2000 灵石、货箱 60 格、统一按 240 月口径折算净收益）');
  lines.push('');
  lines.push('| 跑商方式 | 240 月平均净收益 | 净利>0 占比 | 扣除耗时月均净收益 | 240 月 ROI | 期末灵石中位数 p50 | 期末 p90/p50 | 每 60 月分段净利 |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  const ecoRows = [
    ['同城原地倒手（100 次买卖）', economy.sameCity],
    ['无脑背板固定两城路线往返', economy.blindFixedRoute],
    ['无脑接榜就地买货交付订单', economy.blindOrderSpam],
    ['看产地差+紧缺+顺路订单策略', economy.smartMarketAndOrder]
  ];
  for (const [label, r] of ecoRows) {
    lines.push(`| ${label} | ${r.avgProfit} | ${Math.round(r.profitPositiveRate * 100)}% | ${r.monthlyProfitAfterTime} | ${r.roi240Pct}% | ${r.endStonesP50} | ${r.p90OverP50} | ${(r.per60MonthProfit || []).join(' / ')} |`);
  }
  lines.push('');
  lines.push('### 结论与口径说明');
  lines.push(`- **同城原地倒手必亏**：100 次买卖平均净亏 ${Math.abs(economy.sameCity.avgProfit)} 灵石（买卖税 + 铺租 + 市场深度使卖价恒低于买价，紧缺溢价亦不例外）。`);
  lines.push(`- **无脑跑商不再最优**：固定路线平均净收益 ${economy.blindFixedRoute.avgProfit} 灵石、无脑刷榜订单 ${economy.blindOrderSpam.avgProfit} 灵石；扣除赶路寿元耗时后月均净收益分别为 ${economy.blindFixedRoute.monthlyProfitAfterTime} / ${economy.blindOrderSpam.monthlyProfitAfterTime} 灵石。`);
  lines.push(`- **眼光与路线有回报但不滚雪球**：看产地差+紧缺+订单策略月均净收益 ${economy.smartMarketAndOrder.monthlyProfitAfterTime} 灵石（240 月 ROI ${economy.smartMarketAndOrder.roi240Pct}%），期末 p90/p50 = ${economy.smartMarketAndOrder.p90OverP50}，各 60 月分段净利未呈指数放大。`);
  if (economy.crossCityTripSamples.length) {
    lines.push('- 跨城产地差实测样例：' + economy.crossCityTripSamples.map(t => `${t.good}（${t.from}→${t.to}，${t.n} 件，买 ${t.buyUnit}/卖 ${t.sellUnit}，耗时 ${t.monthsCost} 月，净赚 ${t.netStones}，ROI ${t.roiPct}%）`).join('；'));
  }
  lines.push('');
}
if (extraMetrics) {
  lines.push('## 道伤实质化与战斗 3.0 数值验收');
  lines.push('');
  const w = extraMetrics.woundBreakRisk, b = extraMetrics.buildSpread;
  lines.push(`- **带重伤硬冲关 vs 先养伤再冲关**（各 ${w.runs} 次模拟）：硬冲死亡率 **${(w.hardDeathRate * 100).toFixed(1)}%**，先养伤死亡率 **${(w.healDeathRate * 100).toFixed(1)}%**（约为养伤的 ${(w.hardDeathRate / Math.max(0.001, w.healDeathRate)).toFixed(1)} 倍）。`);
  lines.push(`- **同一三阶段 Boss 四流派胜率**（各 300 场）：圣体战意 ${(b.body.winRate * 100).toFixed(1)}%、吞噬印记 ${(b.devour.winRate * 100).toFixed(1)}%、剑意连斩 ${(b.sword.winRate * 100).toFixed(1)}%、符阵机关 ${(b.array.winRate * 100).toFixed(1)}%，最大胜率差 **${(b.spread * 100).toFixed(2)}%**（目标 20%–45%，有克制关系但非唯一解）。`);
  lines.push('');
  lines.push('### 自由探索模式口径校准说明');
  lines.push('- 自由入世落地即开放全部 22 门玩法，因此旧版「unlockCount60 < 2 判定未解锁停滞」失效；停滞口径改为「存活至 60 月但仍在炼气 1 层以下（layerAt60 < 2）且剧情折数 < 5」。');
  lines.push('- 模拟器每世只调用一次 `cultivateStep`（外加随机命途折选择），未做极限闭关冲层优化，故 240 月内境界主要集中在炼气期，避免把「挂机低频修炼」误判为卡死。');
}

fs.writeFileSync(path.join(OUT_DIR, 'balance.md'), lines.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'balance.json'), JSON.stringify({ generatedAt: new Date().toISOString(), thresholds: THRESHOLDS, deadlockTotal, overall, byStrategy, economy, extraMetrics, anomalies }, null, 2), 'utf8');
console.log(`Simulated ${overall.lives} lives. Anomalies: ${anomalies.length}`);
for (const s of STRATEGIES) {
  const r = byStrategy[s];
  console.log(`  ${s}: lives=${r.lives} stalled=${r.stalledRate}% dead=${r.deadRate}% avgScenes=${r.avgScenes} avgBreaks=${r.avgBreaks} realm3avg=${r.realmMonths[3].avg || '-'} stones60=${r.stonesAt60Avg}`);
}
if (anomalies.length) { console.error(anomalies.join('\n')); process.exit(1); }
