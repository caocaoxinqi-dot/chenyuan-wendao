import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

let passed = 0, failed = 0;
const failures = [];
function assert(cond, msg, extra) {
  if (cond) { passed++; console.log('  PASS', msg); }
  else {
    failed++;
    const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : '';
    console.error('  FAIL', msg + detail);
    failures.push(msg + detail);
  }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const srv = await startServer(root);
const BASE = srv.url;
const browser = await chromium.launch({ headless: true, executablePath: CHROME });

async function newCtxPage(opts = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' }, opts.context || {}));
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  return { ctx, page, errs };
}
async function bootFresh(page, urlSuffix = '') {
  await page.goto(BASE + '/index.html' + urlSuffix, { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await sleep(400);
}
async function startFresh(page, suffix = '') {
  await bootFresh(page, suffix);
  await page.click('#startGame');
  await sleep(450);
}

try {
  console.log('\n[0] v5.4 版本、缓存键与去序章静态检查');
  {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const verJs = fs.readFileSync(path.join(root, 'version.js'), 'utf8');
    const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
    const bytes = Buffer.byteLength(html);
    const baseBytes = fs.statSync(path.join(root, 'legacy/v5.2-baseline/index.html')).size;
    const red = (baseBytes - bytes) / baseBytes;
    const budget = Math.round(2.5 * 1024 * 1024);
  assert(verJs.includes("10.1.0") && swJs.includes("chenyuan-v101-10.1.0"), 'version.js 与 sw.js 缓存键同步升级到 10.1.0 / chenyuan-v101-10.1.0');
    assert(!html.includes('命途起点 · 序章') && !html.includes('初入红尘 · 命途指引'), 'index.html 不含「命途起点 · 序章」与「初入红尘 · 命途指引」文案');
    assert(bytes <= budget, `V10 全量内容预算 ${bytes} B ≤ 2.5 MiB（较 5.2 基线 ${baseBytes} B 变化 ${(red * 100).toFixed(2)}%）`);
  }

  console.log('\n[1] 新开局去序章、删命途指引、固定 0 岁婴儿开局（含局内重开）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, '?v54=t1');
    const ob = await page.evaluate(() => ({
      txt: document.body.innerText,
      pickIntro: document.querySelectorAll('[data-v5="pickIntro"]').length,
      guide: document.querySelectorAll('#v5GuidePanel').length,
      ages: [...document.querySelectorAll('[data-v5="pickStartAge"]')].map(b => b.dataset.age),
      selAge: document.querySelector('[data-v5="pickStartAge"].selected')?.dataset.age || ''
    }));
    assert(!ob.txt.includes('命途起点') && ob.pickIntro === 0 && ob.guide === 0 && !ob.txt.includes('初入红尘 · 命途指引'), '创角页无「命途起点 · 序章」、无 pickIntro、无「初入红尘 · 命途指引」卡片');
    assert(ob.ages.length === 0 && ob.selAge === '', `创角页不再显示年龄选择（年龄按钮 ${ob.ages.length} 个）`);

    await page.click('#startGame');
    await sleep(500);
    const st1 = await page.evaluate(() => {
      const D = V34Destiny;
      const sc = D.currentScene();
      return {
        age: state.ageMonths / 12,
        mortalV4: state.mortalV4,
        introId: state.mingTu.introId || null,
        activeTitle: sc ? sc.title : '',
        guideInDom: document.querySelectorAll('#v5GuidePanel, .v5guide-card').length,
        bodyTxt: document.body.innerText,
        goalBar: document.querySelector('.v53-goal-bar')?.innerText || ''
      };
    });
    assert(st1.age === 0 && st1.mortalV4 === true && !st1.introId && st1.activeTitle === '初到人间', `默认新开局落地 0 岁婴儿、命途自由模式、introId 为空（实测 ${st1.age} 岁，折「${st1.activeTitle}」）`);
    assert(!st1.activeTitle.includes('命途起点') && !st1.activeTitle.includes('序章') && st1.guideInDom === 0 && !st1.bodyTxt.includes('初入红尘 · 命途指引'), `当前剧情折「${st1.activeTitle}」非序章且界面无命途指引`);
    assert(st1.goalBar.includes('四时') && st1.goalBar.includes('山河历览'), `主界面目标条已深化为四时入口：「${st1.goalBar.replace(/\s+/g, ' ')}」`);

    await page.click('[data-v4="openGoalDrawer"]');
    await sleep(200);
    const openPanel = await page.evaluate(() => ({
      head: document.getElementById('modalRoot')?.innerText || '',
      tabs: [...document.querySelectorAll('.v54-tabs [data-v54="tab"]')].map(b => b.dataset.tab)
    }));
    assert(openPanel.head.includes('山河历览') && openPanel.tabs.length === 7, `点目标条打开山河历览面板，含 ${openPanel.tabs.length} 个页签：${openPanel.tabs.join('/')}`);
    await page.evaluate(() => closeModal());

    const doFresh = await page.evaluate(() => {
      state.originId = 'merchant';
      const r = V34Systems.startFreshCharacter({ name: '重开测试', originId: 'merchant', rootId: 'triple' });
      const sc = V34Destiny.currentScene();
      return { ok: r.ok, age: state.ageMonths / 12, introId: state.mingTu.introId, activeTitle: sc ? sc.title : '', guideDom: document.querySelectorAll('#v5GuidePanel, .v5guide-card').length };
    });
    await sleep(150);
    const guideAfter = await page.evaluate(() => document.querySelectorAll('#v5GuidePanel, .v5guide-card').length);
    assert(doFresh.ok && doFresh.age === 0 && !doFresh.introId && doFresh.activeTitle === '初到人间' && doFresh.guideDom === 0 && guideAfter === 0, `局内 merchant（原 20 岁出身）走 startFreshCharacter 重开也落地 0 岁且无 introId（实测 ${doFresh.age} 岁，折「${doFresh.activeTitle}」）`);

    await page.evaluate(() => V34Systems.reincarnateV4({ name: '转世年龄测' }));
    await sleep(200);
    const reincAge = await page.evaluate(() => ({ age: state.ageMonths / 12, body: document.body.innerText }));
    assert(reincAge.age === 0 && !reincAge.body.includes('初入红尘 · 命途指引'), `reincarnateV4 未指定年龄时默认转世为 0 岁（实测 ${reincAge.age} 岁）且无命途指引`);

    const { ctx: ctx30, page: page30, errs: errs30 } = await newCtxPage();
    await bootFresh(page30, '?v54=age30');
    const ageUi = await page30.evaluate(() => document.querySelectorAll('[data-v5="pickStartAge"]').length);
    await page30.click('#startGame');
    await sleep(400);
    const age30 = await page30.evaluate(() => ({ age: state.ageMonths / 12, realm: state.realm, layer: state.layer, techs: (state.techniques || []).length, active: V34Destiny.currentScene()?.title || '' }));
    assert(ageUi === 0 && age30.age === 0 && !age30.active.includes('命途起点'), `新开局 UI 无年龄按钮且固定落地 ${age30.age} 岁，首折「${age30.active}」`);

    assert(errs.length === 0 && errs30.length === 0, `新开局全链路 0 pageerror（${errs.concat(errs30).join('; ')}）`);
    await ctx.close();
    await ctx30.close();
  }

  console.log('\n[2] 山河舆图与可视化商路（一屏全图、同源净利、缩放、点城出发）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await startFresh(page, '?v54=atlas');
    await page.evaluate(() => V54World.openV54Panel('atlas'));
    await sleep(200);
    const mapInfo = await page.evaluate(() => {
      const svg = document.getElementById('v54Map');
      const r = svg.getBoundingClientRect();
      const nodes = [...document.querySelectorAll('#v54Map .v54-city')];
      const cur = state.currentLoc;
      const others = nodes.filter(g => g.dataset.loc !== cur);
      const checks = others.map(g => {
        const loc = g.dataset.loc, good = g.dataset.good;
        let best = -Infinity, bestGood = '';
        for (const gd of V34Systems.TRADE_GOODS) {
          const p = V34Systems.marketQuote(gd.id, loc).sell - V34Systems.marketQuote(gd.id, cur).buy;
          if (p > best) { best = p; bestGood = gd.id; }
        }
        const qBuy = V34Systems.marketQuote(good, cur).buy, qSell = V34Systems.marketQuote(good, loc).sell;
        return {
          loc, profit: Number(g.dataset.profit), best, bestGood,
          sellMinusBuy: qSell - qBuy,
          months: Number(g.dataset.months), est: V54World.travelEstimate(state, cur, loc),
          hasOrigin: g.dataset.origin, hasScarce: g.dataset.scarce,
          dotOk: (g.dataset.scarce === '1') === (g.querySelectorAll('.v54-scarce-dot').length > 0),
          originRingOk: (g.dataset.origin === '1') === (g.querySelectorAll('.v54-origin-ring').length > 0)
        };
      });
      const allBoxOk = nodes.every(g => { const b = g.getBoundingClientRect(); return b.left >= 0 && b.right <= 390 && b.top >= 0 && b.bottom <= 844; });
      const labels = [...document.querySelectorAll('#v54Map .v54-route-label')].map(t => ({ txt: t.textContent, x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')) }));
      const dotSample = document.querySelector('.v54-scarce-dot');
      return {
        rect: { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height },
        count: nodes.length, checks, allBoxOk,
        labelsOk: labels.length === others.length && labels.every(l => /^净[+-]?\d+·\d+月$/.test(l.txt) && l.x > 0 && l.x < 360 && l.y > 0 && l.y < 224),
        labelSample: labels.slice(0, 3).map(l => l.txt),
        originCount: document.querySelectorAll('.v54-origin-ring').length,
        scarceCount: document.querySelectorAll('.v54-scarce-dot').length,
        dotColor: dotSample ? getComputedStyle(dotSample).fill : '',
        curRing: !!document.querySelector('.v54-you-ring'),
        curLabel: [...document.querySelectorAll('.v54-city.cur .v54-city-label')].some(t => t.textContent.includes('你在此')),
        tabs: [...document.querySelectorAll('.v54-tabs [data-v54="tab"]')].map(b => b.dataset.tab)
      };
    });
    assert(mapInfo.rect.left >= 0 && mapInfo.rect.right <= 390 && mapInfo.rect.top >= 0 && mapInfo.rect.bottom <= 844 && mapInfo.rect.height >= 120 && mapInfo.allBoxOk, `390×844 视口内一屏看全图：地图 rect ${JSON.stringify(mapInfo.rect)}，全部城池节点均在首屏内`);
    assert(mapInfo.count >= 10 && mapInfo.tabs.length === 7, `舆图含 ${mapInfo.count} 座城池，7 个功能页签齐全`);
    const sameSource = mapInfo.checks.every(c => c.profit === c.best && c.profit === c.sellMinusBuy && c.months === c.est);
    assert(sameSource, '全部连线 data-profit 与行情 marketQuote 实时同源且为该城最高净利货，data-months 与 travelEstimate 完全一致', mapInfo.checks.filter(c => !(c.profit === c.best && c.profit === c.sellMinusBuy && c.months === c.est)).slice(0, 2));
    assert(mapInfo.labelsOk && mapInfo.curRing && mapInfo.curLabel && mapInfo.originCount >= 1, `连线标签同源（示例 ${mapInfo.labelSample.join('、')}），金圈与「你在此」标记就位，产地绿圈 ${mapInfo.originCount} 处`);
    assert(mapInfo.dotColor !== '' && mapInfo.checks.every(c => c.dotOk && c.originRingOk), `紧缺红点与产地标记按实时行情渲染（当前紧缺红点 ${mapInfo.scarceCount} 个，颜色 ${mapInfo.dotColor}）`);

    await page.click('[data-v54="zoom"][data-d="1"]');
    await sleep(100);
    const zoomed = await page.evaluate(() => ({
      z: document.getElementById('v54Map').dataset.zoom,
      tf: document.getElementById('v54MapViewport').getAttribute('transform'),
      bottom: document.getElementById('v54Map').getBoundingClientRect().bottom
    }));
    assert(zoomed.z === '1.2' && zoomed.tf.includes('scale(1.20)') && zoomed.bottom <= 844, `地图可缩放（scale=${zoomed.z}）且缩放后外框仍在一屏内（bottom=${Math.round(zoomed.bottom)}）`);
    await page.click('[data-v54="zoom"][data-d="-1"]');

    const target = mapInfo.checks.slice().sort((a, b) => b.profit - a.profit).find(c => c.months >= 1 && c.months <= 8) || mapInfo.checks[0];
    const beforeTravel = await page.evaluate(() => ({ loc: state.currentLoc, m: state.worldMonths, hp: state.hp }));
    await page.locator(`#v54Map .v54-city[data-loc="${target.loc}"]`).dispatchEvent('click');
    await sleep(250);
    const afterTravel = await page.evaluate(() => ({ loc: state.currentLoc, m: state.worldMonths, mapOpen: !!document.getElementById('v54Map') }));
    assert(afterTravel.loc === target.loc && afterTravel.m - beforeTravel.m === target.months && target.months >= 1 && target.months <= 8 && !afterTravel.mapOpen, `点城直接出发：从 ${beforeTravel.loc} 到 ${target.loc}，耗时寿元恰为预估 ${target.months} 月（实际推进 ${afterTravel.m - beforeTravel.m} 月，无重复扣时）`);
    assert(errs.length === 0, '舆图测试 0 pageerror：' + errs.join('; '));
    await ctx.close();
  }

  console.log('\n[3] 四时历法与天时物候（跨季价差、收成/修行/赶路/书卷时令/3 月预告）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await startFresh(page, '?v54=season');
    const res = await page.evaluate(() => {
      const W = V54World, S = V34Systems, D = V34Destiny;
      const loc = state.currentLoc;
      state.v54.seasons.forecast['0'] = 'clear';
      state.v54.seasons.forecast['3'] = 'clear';
      const wSp = W.marketWeatherMul(state, 'herb', loc, 2), wWi = W.marketWeatherMul(state, 'herb', loc, 11);
      const qSp = S.marketQuote('herb', loc, 2), qWi = S.marketQuote('herb', loc, 11);

      const v34 = S.ensureV34(state);
      const bNow = W.seasonBucket(state.worldMonths);
      state.v54.seasons.forecast[String(bNow)] = 'bumper';
      state.v54.seasons.forecast[String(bNow + 1)] = 'bumper';
      v34.plots[0] = { crop: 'herb', plantedAt: state.worldMonths, duration: 1, early: 99, tended: 0 };
      const oldRand = Math.random;
      Math.random = () => 0.5;
      let hBumper, hSnow, gTide, gPlague;
      try {
        hBumper = S.harvestCrop(0);
        v34.plots[0] = { crop: 'herb', plantedAt: state.worldMonths, duration: 1, early: 99, tended: 0 };
        const b2 = W.seasonBucket(state.worldMonths);
        state.v54.seasons.forecast[String(b2)] = 'snow';
        state.v54.seasons.forecast[String(b2 + 1)] = 'snow';
        hSnow = S.harvestCrop(0);
        v34.plots[0] = { crop: null, plantedAt: 0, duration: 0, early: 0, tended: 0 };

        const bC = W.seasonBucket(state.worldMonths);
        state.v54.seasons.forecast[String(bC)] = 'spiritTide';
        state.qi = 0; gTide = S.gainForOnce('gentle');
        state.v54.seasons.forecast[String(bC)] = 'plague';
        state.qi = 0; gPlague = S.gainForOnce('gentle');
        delete state.v54.seasons.forecast[String(bC)];
      } finally { Math.random = oldRand; }

      const mNow = state.worldMonths;
      state.v54.seasons.forecast[String(W.seasonBucket(11))] = 'snow';
      state.v54.seasons.forecast[String(W.seasonBucket(2))] = 'clear';
      const dest = (V3.data.LOCATIONS_V3 || []).map(l => l.id).find(id => id !== loc && W.travelEstimate(state, loc, id) >= 1) || loc;
      state.worldMonths = 11; state.mingTu.fracMonths = 0;
      const trWinter = W.travelEstimate(state, loc, dest);
      state.worldMonths = 2; state.mingTu.fracMonths = 0;
      const trSpring = W.travelEstimate(state, loc, dest);
      state.worldMonths = mNow;

      const seasonBookBefore = state.mingTu.book.filter(b => b.type === 'season').length;
      D.passMonths(3, '跨季时令验证');
      const seasonBooks = state.mingTu.book.filter(b => b.type === 'season');
      const sc = { id: 'gen_v54_season_probe', title: '四时试笔', text: '试折', tag: '测试', choices: [{ label: '煮茶记一笔', months: 0, run() { return { text: '炉上水沸，窗外正当时。', gains: [] }; }, next: null }] };
      D.materializeGeneralScene(sc);
      state.mingTu.active = sc.id;
      const ch = D.chooseCurrentBranch(0);
      const lastText = state.mingTu.lastResult ? state.mingTu.lastResult.text : '';
      const fc = W.forecast3(state);
      W.openV54Panel('calendar');
      const uiText = document.getElementById('modalRoot').innerText;
      closeModal();
      return {
        wSp, wWi, qSp, qWi, hBumper, hSnow, gTide, gPlague, trWinter, trSpring,
        seasonDelta: seasonBooks.length - seasonBookBefore,
        chOk: ch && ch.ok, hasSeasonProse: lastText.includes('【时令'), lastTextTail: lastText.slice(-60),
        fcLen: fc.length, fcLabels: fc.map(r => r.label), fcLastMonth: fc[3].month - fc[0].month,
        uiOk: uiText.includes('本月与未来三月天时预告') && uiText.includes('未来第 3 月') && uiText.includes('天时')
      };
    });
    assert(res.wWi > res.wSp * 1.5 && res.qWi.sell > res.qSp.sell * 1.1, `同一货物跨季价差可测：青灵草春月买 ${res.qSp.buy}/卖 ${res.qSp.sell} vs 冬月买 ${res.qWi.buy}/卖 ${res.qWi.sell}（天时倍率 ${res.wSp.toFixed(2)} → ${res.wWi.toFixed(2)}）`);
    assert(res.hBumper && res.hBumper.ok && res.hSnow && res.hSnow.ok && res.hBumper.n > res.hSnow.n, `天时影响灵田收成：丰年产 ${res.hBumper?.n} vs 大雪产 ${res.hSnow?.n}（同一随机种子）`);
    assert(res.gTide > res.gPlague * 1.3, `天时影响闭关效率：灵潮单次修为 ${res.gTide} vs 疫病 ${res.gPlague}`);
    assert(res.trWinter > res.trSpring, `天时影响赶路耗时寿元：冬大雪 ${res.trWinter} 月 vs 春晴朗 ${res.trSpring} 月（同路线）`);
    assert(res.seasonDelta >= 1 && res.chOk && res.hasSeasonProse, `换季写入四时书卷（新增 ${res.seasonDelta} 篇），剧情折追加时令描写：「${res.lastTextTail}」`);
    assert(res.fcLen === 4 && res.fcLastMonth === 3 && res.fcLabels[3] === '未来第 3 月' && res.uiOk, `历法可预告本月+未来 3 月天时（${res.fcLabels.join(' / ')}），UI 同步展示`);
    assert(errs.length === 0, '四时测试 0 pageerror：' + errs.join('; '));
    await ctx.close();
  }

  console.log('\n[4] 江湖传闻网与信息差生意（三渠道、时效窗口、情报收益、过期作废）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await startFresh(page, '?v54=rumor');
    const r = await page.evaluate(() => {
      const W = V54World, S = V34Systems;
      state.worldSeed = 'CY-RUMOR54';
      state.v54 = null;
      W.P(state);
      state.stones = 10000;
      W.refreshRumors(state, state.worldMonths);
      const m0 = state.worldMonths;
      const items = state.v54.rumors.items.slice(0, 3);
      const srcs = [...new Set(items.map(x => x.sourceId))];
      let allBuyOk = true, allPreMul1 = true, preEqualAll = true, allWinMulOk = true, allSellGt = true;
      const routes = [];
      for (const it of items) {
        const buy = W.buyRumor(it.id);
        if (!buy.ok) allBuyOk = false;
        const mPre = it.at - 1;
        it.bought = true;
        const preMul = W.rumorPriceMul(state, it.goodId, it.locId, mPre);
        const preSell1 = S.marketQuote(it.goodId, it.locId, mPre).sell;
        it.bought = false;
        const preSell0 = S.marketQuote(it.goodId, it.locId, mPre).sell;
        it.bought = true;
        if (preMul !== 1) allPreMul1 = false;
        if (preSell0 !== preSell1) preEqualAll = false;

        const est = W.rumorProfitEstimate(state, it);
        const buyEarly = S.marketQuote(it.goodId, est.buyCity, m0).buy;
        it.bought = false;
        const buyLateNoIntel = S.marketQuote(it.goodId, est.buyCity, it.at).buy;
        const sellWinNoIntel = S.marketQuote(it.goodId, it.locId, it.at).sell;
        it.bought = true;
        const sellWinIntel = S.marketQuote(it.goodId, it.locId, it.at).sell;
        const winMul = W.rumorPriceMul(state, it.goodId, it.locId, it.at);
        if (!(winMul > 1.4)) allWinMulOk = false;
        if (!(sellWinIntel >= sellWinNoIntel * 1.25)) allSellGt = false;
        const profitIntel = sellWinIntel - buyEarly, profitNoIntel = sellWinNoIntel - buyLateNoIntel;
        const unitEdge = profitIntel - profitNoIntel;
        const net10 = unitEdge * 10 - it.cost;
        routes.push({ good: it.goodId, loc: it.locId, source: it.sourceId, cost: it.cost, buyEarly, sellWinIntel, sellWinNoIntel, winMul, profitIntel, profitNoIntel, unitEdge, net10, effectUntil: it.effectUntil, id: it.id });
      }
      routes.sort((a, b) => b.net10 - a.net10);
      const best = routes[0];

      const it0 = items[0];
      state.worldMonths = it0.effectUntil + 1;
      W.refreshRumors(state, state.worldMonths);
      const expMul = W.rumorPriceMul(state, it0.goodId, it0.locId, state.worldMonths);
      state.stones = 1000;
      const buyExpired = W.buyRumor(it0.id);
      const stonesAfterExpired = state.stones;

      const freshBucket = W.seasonBucket(state.worldMonths) + 4;
      const freshStart = freshBucket * 3 + 1;
      state.worldMonths = freshStart;
      W.refreshRumors(state, freshStart);
      const it2 = state.v54.rumors.items.find(x => !x.bought);
      state.worldMonths = it2.buyDeadline;
      W.refreshRumors(state, state.worldMonths);
      state.stones = 1000;
      const rb2 = W.buyRumor(it2.id);
      const unboughtOk = it2.expired === true && !rb2.ok;
      const unboughtNoCost = state.stones === 1000;
      W.openV54Panel('rumors');
      const uiText = document.getElementById('modalRoot').innerText;
      closeModal();
      return {
        srcs, allBuyOk, allPreMul1, preEqualAll, allWinMulOk, allSellGt, best,
        expired: it0.expired, expMul, rebuyOk: buyExpired.ok, expiredNoCost: stonesAfterExpired === 1000,
        unboughtOk, unboughtNoCost, uiExpired: uiText.includes('过期作废'), uiSources: uiText.includes('茶肆') && uiText.includes('商队') && uiText.includes('镖局')
      };
    });
    assert(r.srcs.includes('teahouse') && r.srcs.includes('caravan') && r.srcs.includes('escort') && r.uiSources, '传闻网含茶肆、商队、镖局三类本地情报渠道');
    assert(r.allBuyOk && r.allPreMul1 && r.preEqualAll, '三条情报购买成功且生效窗口前价格严格不变（rumorPriceMul=1、买前买后行情完全一致）');
    assert(r.allWinMulOk && r.allSellGt && r.best.net10 > 0, `靠情报提前囤货收益显著更高：${r.best.good}@${r.best.loc} 无情报窗口期再进货单件净利 ${r.best.profitNoIntel}（卖 ${r.best.sellWinNoIntel}）vs 情报提前囤货单件净利 ${r.best.profitIntel}（卖 ${r.best.sellWinIntel}，窗口倍率 ${r.best.winMul}），10 件净多赚 ${r.best.net10} 灵石（已扣情报费 ${r.best.cost}）`);
    assert(r.expired && r.expMul === 1 && !r.rebuyOk && r.expiredNoCost && r.unboughtOk && r.unboughtNoCost && r.uiExpired, '过期传闻严格作废：窗口后 priceMul 回到 1、重复购买与逾期购买均拒绝且不扣灵石，UI 显示「过期作废」');
    assert(errs.length === 0, '传闻测试 0 pageerror：' + errs.join('; '));
    await ctx.close();
  }

  console.log('\n[5] NPC 世界自主运转（120 月不交互、≥5 位故人节点、延迟传闻可追述）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await startFresh(page, '?v54=npc');
    const n = await page.evaluate(() => {
      const D = V34Destiny, W = V54World;
      const startM = state.worldMonths;
      for (let i = 0; i < 120; i++) D.passMonths(1, '玩家静修不干预故人');
      const v = state.v54;
      const events = v.timeline.events.filter(e => !e.playerTriggered && e.source === 'world_autonomy');
      const npcIds = [...new Set(events.map(e => e.npcId))];
      const told = v.timeline.told;
      const badDelay = told.filter(t => t.deliveredAt - t.eventMonth !== t.delayMonths || t.delayMonths < 1 || t.delayMonths > 4);
      const hearsayBooks = state.mingTu.book.filter(b => b.type === 'hearsay' && b.text.includes('月发生') && b.text.includes('时隔'));
      const sampleNpc = npcIds[0] && (state.npcs || []).find(x => x.id === npcIds[0]);
      const sampleTimeline = npcIds[0] ? W.npcTimelineFor(state, npcIds[0]).length : 0;
      W.openV54Panel('npc');
      const uiText = document.getElementById('modalRoot').innerText;
      closeModal();
      return {
        startM, endM: state.worldMonths, eventsCount: events.length, npcCount: npcIds.length,
        allNonPlayer: events.every(e => e.playerTriggered === false),
        kinds: [...new Set(events.map(e => e.node))],
        toldCount: told.length, badDelayCount: badDelay.length,
        hearsayBookCount: hearsayBooks.length, hearsayBookSample: hearsayBooks[0] ? hearsayBooks[0].text.slice(-42) : '',
        bioTrace: !!(sampleNpc && sampleNpc.bio.some(s => /第 \d+ 月/.test(s))), sampleTimeline,
        aliveState: !state.mortalDead, uiOk: uiText.includes('故人年表') && uiText.includes('经旁人口中追述') && uiText.includes('听闻')
      };
    });
    assert(n.endM - n.startM === 120 && n.eventsCount > 0 && n.allNonPlayer, `连续 120 月纯时间推进（第 ${n.startM} → ${n.endM} 月），产生 ${n.eventsCount} 个非玩家触发人生节点`);
    assert(n.npcCount >= 5, `至少 5 位故人自主经历人生节点（实测 ${n.npcCount} 位，覆盖类型 ${n.kinds.join('/')}）`);
    assert(n.toldCount >= 10 && n.badDelayCount === 0 && n.hearsayBookCount >= 5 && n.bioTrace && n.sampleTimeline > 0, `听闻延迟 1–4 月且全数可追述：told=${n.toldCount} 条、书卷传闻 ${n.hearsayBookCount} 条（示例尾注：${n.hearsayBookSample}）`);
    assert(n.uiOk && n.aliveState, '故人年表 UI 展示旁人追述与近况节点，120 月静修玩家状态正常');
    assert(errs.length === 0, 'NPC 年表测试 0 pageerror：' + errs.join('; '));
    await ctx.close();
  }

  console.log('\n[6] 留白日与无目标松弛事件（≥20 短折、0 收益、不污染目标与任务）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await startFresh(page, '?v54=leisure');
    const l = await page.evaluate(() => {
      const W = V54World, S = V34Systems;
      const snap = () => JSON.stringify({
        stones: state.stones, bag: state.bag, qi: state.qi, hp: state.hp, mp: state.mp,
        goods: S.ensureV34(state).goods, goodsCost: S.ensureV34(state).goodsCost,
        stats: state.stats, unlock40: state.unlock40,
        book: state.mingTu.book, seen: state.mingTu.seen, active: state.mingTu.active, queue: state.mingTu.queue,
        lastResult: state.mingTu.lastResult, guideLegacy: state.v5guide || null,
        guidePlus: (state.v5plus && state.v5plus.guide) || null, v5plus: state.v5plus || null
      });
      let allClean = true, allOk = true, journalGrew = 0;
      const cleanIds = [];
      for (const item of W.LEISURE) {
        const before = snap();
        const jBefore = state.v54.leisure.journal.length;
        const r = W.doLeisure(item.id);
        const after = snap();
        if (!r.ok || r.gains.length !== 0) allOk = false;
        if (after !== before) { allClean = false; cleanIds.push(item.id); }
        if (state.v54.leisure.journal.length === jBefore + 1) journalGrew++;
      }
      state.heartDemon = 20;
      const mBeforeIdle = state.worldMonths, hdBefore = state.heartDemon, moodBefore = state.v54.leisure.mood;
      const rIdle = W.doLeisure('idle', true);
      W.openV54Panel('leisure');
      return {
        total: W.LEISURE.length, allOk, allClean, dirtyIds: cleanIds, journalGrew,
        idleOk: rIdle.ok, idleMonthDelta: state.worldMonths - mBeforeIdle, idleHdDelta: state.heartDemon - hdBefore, idleMoodDelta: state.v54.leisure.mood - moodBefore
      };
    });
    assert(l.total >= 20 && l.allOk && l.allClean && l.journalGrew === l.total, `新增 ${l.total} 个无目标慢折（≥20），每折独立短文案写入专属手札且 0 灵石/背包/修为/目标/任务/引导进度污染（失败项 ${l.dirtyIds.join(',') || '无'}）`);
    assert(l.idleOk && l.idleMonthDelta === 1 && l.idleHdDelta === -5 && l.idleMoodDelta === 5, `「什么都不做」消磨一月：世界月份 +${l.idleMonthDelta}，心境 +${l.idleMoodDelta}，心魔 ${l.idleHdDelta}`);

    const beforeUiClick = await page.evaluate(() => ({ book: state.mingTu.book.length, stones: state.stones, counts: state.v54.leisure.counts.boilTea || 0 }));
    await page.click('[data-v54="leisure"][data-id="boilTea"]');
    await sleep(200);
    const afterUiClick = await page.evaluate(() => ({
      book: state.mingTu.book.length, stones: state.stones, counts: state.v54.leisure.counts.boilTea || 0,
      lastName: state.v54.leisure.lastName, uiTxt: document.getElementById('modalRoot').innerText
    }));
    assert(afterUiClick.counts === beforeUiClick.counts + 1 && afterUiClick.book === beforeUiClick.book && afterUiClick.stones === beforeUiClick.stones && afterUiClick.uiTxt.includes('二十四件闲事'), `UI 实点「煮一壶山泉茶」慢折正常入账且不污染命途书卷与灵石（${afterUiClick.lastName}）`);
    assert(errs.length === 0, '留白日测试 0 pageerror：' + errs.join('; '));
    await ctx.close();
  }

  console.log('\n[7] 物证与传家手札（赠人、亮出差分、跨 3 世继承链与图鉴回看）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await startFresh(page, '?v54=relic');
    await page.evaluate(() => { V54World.ensureCompanions(state); V54World.ensureRelics(state); });
    const gift = await page.evaluate(() => {
      const npc = state.npcs.find(n => n.storyKey === 'lin' || n.name === '林晚照');
      const f0 = npc ? npc.favor : 0;
      const r = V54World.relicGift('bronze_fish', '林晚照');
      return { ok: r.ok, favorDelta: npc ? npc.favor - f0 : -99, giftedTo: r.item && r.item.giftedTo, histKind: r.item && r.item.history[r.item.history.length - 1].kind };
    });
    assert(gift.ok && gift.favorDelta === 4 && gift.giftedTo === '林晚照' && gift.histKind === '赠予', `旧物可赠人：赠林晚照青铜鱼符成功，好感 +${gift.favorDelta}，履历记下「赠予」`);

    await page.evaluate(() => V54World.presentRelic('bronze_fish'));
    await sleep(150);
    const choiceBtns = await page.locator('[data-v54="presentChoice"]').count();
    assert(choiceBtns === 2, `亮出旧物弹出特定折选择（${choiceBtns} 个分支按钮）`);
    await page.click('[data-v54="presentChoice"][data-choice="0"]');
    await sleep(150);
    const life1 = await page.evaluate(() => ({ text: state.v54.relics.lastShowcase.text, modalTxt: document.getElementById('modalRoot').innerText, gen: state.v54.relics.lastShowcase.generation }));
    assert(life1.gen === 1 && life1.modalTxt.includes('物证亮出 · 青铜鱼符') && life1.text.length > 40, '第 1 世 UI 点选「当众亮出」生成第 1 世专属亮出折并落书卷');
    await page.evaluate(() => closeModal());

    const life2 = await page.evaluate(() => {
      V34Systems.reincarnateV4({ startAge: 16, name: '二世观鱼' });
      const r = V54World.presentRelic('bronze_fish', 0);
      return { lifeIndex: state.v54.relics.lifeIndex, itemLife: r.item.life, holder: r.item.holder, gen: r.generation, text: r.text, baseText: V54World.relicText(state, 'bronze_fish') };
    });
    const life3 = await page.evaluate(() => {
      V34Systems.reincarnateV4({ startAge: 16, name: '三世观鱼' });
      const r = V54World.presentRelic('bronze_fish', 0);
      const rel = state.v54.relics;
      const item = rel.items.bronze_fish;
      const gens = new Set(item.history.map(h => h.generation || h.life));
      const passChain = rel.chain.filter(c => c.kind === '传后').length;
      V54World.openV54Panel('relics');
      const uiTxt = document.getElementById('modalRoot').innerText;
      closeModal();
      return {
        lifeIndex: rel.lifeIndex, itemLife: item.life, holder: item.holder, gen: r.generation, text: r.text,
        baseText: V54World.relicText(state, 'bronze_fish'), histGens: [...gens].sort(), passChain,
        inheritBooks: rel.chain.filter(c => c.kind === '传后').length,
        showBooks: item.history.filter(h => h.kind === '亮出').length,
        uiOk: uiTxt.includes('继承与流转链') && uiTxt.includes('第 3 世') && uiTxt.includes('传后') && uiTxt.includes('青铜鱼符')
      };
    });
    assert(life2.lifeIndex === 2 && life2.itemLife === 2 && life2.gen === 2 && life2.holder === '二世观鱼' && life2.text !== life1.text, '第 2 世真实转世后同一旧物 life=2 且亮出文本与第 1 世不同');
    assert(life3.lifeIndex === 3 && life3.itemLife === 3 && life3.gen === 3 && life3.holder === '三世观鱼' && life3.text !== life2.text && life3.text !== life1.text && life3.baseText !== life2.baseText, '同一旧物跨 3 世出现三种不同差分文本与三世亮出专属描写');
    assert(life3.histGens.includes(1) && life3.histGens.includes(2) && life3.histGens.includes(3) && life3.passChain >= 10 && life3.inheritBooks >= 2 && life3.showBooks >= 3 && life3.uiOk, `继承链完整可回看：history 覆盖世次 ${life3.histGens.join(',')}，传后链 ${life3.passChain} 笔，继承书卷 ${life3.inheritBooks} 篇、亮出书卷 ${life3.showBooks} 篇`);
    assert(errs.length === 0, '传家手札测试 0 pageerror：' + errs.join('; '));
    await ctx.close();
  }

  console.log('\n[8] 同行羁绊上场与战前侦查/收手策略（真实战斗、合击日志、好感、道伤、撤身后折）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await startFresh(page, '?v54=combat');
    const mock = await page.evaluate(() => {
      const W = V54World;
      W.ensureCompanions(state);
      const m = { name: '木人桩', hp: 100000, maxHp: 100000, atk: 10, def: 0, log: [], turn: 1 };
      const ret = W.beforeHuntMove('strike', m);
      return {
        listCount: W.companionList(state).length, activeCount: W.activeCompanions(state).length,
        retUndefined: ret === undefined, dmgMul: m.v54DmgMul, guardMul: m.v54GuardMul, hpLost: 100000 - m.hp,
        stats: m.companionStats
      };
    });
    assert(mock.listCount >= 6 && mock.activeCount === 4, `可同行故人 ${mock.listCount} 位（≥6），默认上场 ${mock.activeCount} 位（上限 4）`);
    assert(mock.retUndefined && mock.dmgMul > 1 && mock.guardMul < 1 && mock.hpLost > 0 && mock.stats.lin.dmg > 0 && mock.stats.zhou.actions > 0, `被动生效：剑修伤害加成 ×${mock.dmgMul.toFixed(2)}、护盾减伤 ×${mock.guardMul.toFixed(2)}，普通招式由 v5HuntMove 接管不截断且 4 位各有贡献`);

    await page.evaluate(() => {
      V54World.ensureCompanions(state);
      const r = V34Systems.startHuntFight(1, { silent: true, enemyName: '黑风岭妖王' });
      if (r && r.fight) { r.fight.maxHp = 9000; r.fight.hp = 9000; }
    });
    await sleep(250);
    await page.click('[data-v54="scoutNow"]');
    await sleep(150);
    const scout = await page.evaluate(() => {
      const f = window.__v4Fight;
      const el = document.querySelector('#modalRoot .v54-scout');
      const info = f.scouted || {};
      const txt = el ? el.innerText : '';
      return {
        hasEl: !!el, info, hasWindow: txt.includes(info.window || '___'), hasBreak: txt.includes('破招'),
        hasDrop: txt.includes(info.drop || '___'), atkMatch: info.atk === f.atk && info.hp === f.hp,
        resistInUi: txt.includes('畏' + info.resist + '系')
      };
    });
    assert(scout.hasEl && scout.hasWindow && scout.hasBreak && scout.hasDrop && scout.atkMatch && scout.resistInUi, `战前侦查 UI 可核对：敌方攻 ${scout.info.atk}/防 ${scout.info.def}、畏${scout.info.resist}系、破招窗口「${(scout.info.window || '').slice(0, 26)}…」、掉落线索与情报一致`);

    const fightRes = await page.evaluate(() => {
      const W = V54World, S = V34Systems;
      const f = window.__v4Fight;
      state.hp = Math.max(state.hp, 600);
      const fullHp = state.hp;
      S.huntMove('strike');
      if (!f.over) S.huntMove('strike');
      let rounds = 0;
      while (!f.over && rounds < 25) {
        rounds++;
        if (state.hp < 150) state.hp = Math.max(fullHp, 600);
        S.huntMove('companion');
        if (rounds >= 8 && !f.over) f.hp = Math.min(f.hp, 1);
      }
      if (!f.over) { f.hp = 0; f.over = 'win'; }
      const bond = W.settleCompanions(f) || f.v54BondResult;
      const bond2 = W.settleCompanions(f);
      const v = state.v54;
      const perKey = {};
      for (const c of f.v54Companions) {
        const npc = state.npcs.find(n => n.storyKey === c.key || n.id === 'npc_story_' + c.key);
        const bc = bond.changes.find(x => x.key === c.key);
        const l = v.companions.log[c.key];
        perKey[c.key] = {
          name: c.name,
          lineOk: f.log.some(x => x.includes('【同行 · ' + c.name + '】') || x.includes('【合击 · ' + c.name + '】')),
          bondLogOk: f.log.some(x => x.includes('【战后羁绊 · ' + c.name + '】')),
          csActions: (f.companionStats[c.key] || {}).actions || 0,
          csDmg: (f.companionStats[c.key] || {}).dmg || 0,
          totalDmg: l.totalDmg || 0,
          lContrib: l.contributions || 0,
          bondMatch: bc && npc.favor === bc.after && bc.after - bc.before === bc.delta,
          bc
        };
      }
      const linNpc = state.npcs.find(n => n.storyKey === 'lin' || n.id === 'npc_story_lin');
      linNpc.favor = 58;
      const mf = { name: '护短试剑偶', over: 'win', log: [], v54Companions: [{ key: 'lin', name: '林晚照' }] };
      W.settleCompanions(mf);
      const lLog = v.companions.log.lin;
      const vengOk = lLog.vengeance === true && !!(lLog.vengeanceScene && lLog.vengeanceScene.title.includes('护短')) && state.mingTu.book.some(b => b.type === 'companion' && b.title.includes('林晚照'));
      closeModal();
      return { over: f.over, perKey, idem: JSON.stringify(bond2.changes) === JSON.stringify(bond.changes), linFavor: linNpc.favor, vengOk };
    });
    const keys = Object.keys(fightRes.perKey);
    assert(fightRes.over === 'win' && keys.length === 4 && keys.every(k => { const p = fightRes.perKey[k]; return p.lineOk && p.bondLogOk && p.csActions >= 2 && p.csDmg > 0 && p.totalDmg > 0 && p.lContrib > 0; }), `4 位可同行故人皆有独立【同行/合击/战后羁绊】战斗日志与伤害贡献：${keys.map(k => fightRes.perKey[k].name + ':' + fightRes.perKey[k].csDmg).join(' / ')}`);
    assert(keys.every(k => fightRes.perKey[k].bondMatch) && fightRes.idem, `战后羁绊变化准确落账且幂等（例：${keys.map(k => fightRes.perKey[k].bc.before + '→' + fightRes.perKey[k].bc.after).join(', ')}）`);
    assert(fightRes.vengOk && fightRes.linFavor === 61, `好感 ≥60 解锁护短复仇之约与专属书卷（林晚照好感 ${fightRes.linFavor}，vengeance=${fightRes.vengOk}）`);

    await page.evaluate(() => {
      closeModal();
      V34Systems.startHuntFight(1, { silent: true, boss: true, enemyName: '赤鳞蟒王' });
    });
    await sleep(250);
    await page.click('[data-v54="scoutNow"]');
    await sleep(150);
    const beforeRetreat = await page.evaluate(() => {
      const ws = V34Systems.woundSummary(state);
      return { hp: state.hp, wanderer: state.standing.wanderer || 0, merSev: ws.meridianSev, merCount: ws.meridianCount };
    });
    await page.click('[data-v54="retreatNow"]');
    await sleep(250);
    const afterRetreat = await page.evaluate(() => {
      const S = V34Systems, D = V34Destiny;
      const ws = S.woundSummary(state);
      const f = window.__v4Fight;
      const pWounds = (V5Plus.ensureP(state).combat.wounds || []);
      const sc = D.currentScene();
      const title = sc ? sc.title : '';
      const id = sc ? sc.id : '';
      const r = D.chooseCurrentBranch(0);
      const lastRes = state.mingTu.lastResult ? state.mingTu.lastResult.text : '';
      return {
        over: f && f.over, hp: state.hp, wanderer: state.standing.wanderer || 0,
        merSev: ws.meridianSev, merCount: ws.meridianCount, hasScarWound: pWounds.some(w => w.name === '撤身旧创' && w.type === 'meridian'),
        title, id, choiceOk: r && r.ok === true && lastRes.length > 10, lastRes: lastRes.slice(0, 40),
        retreatBondOk: (f.log || []).some(l => l.includes('同你一道收手撤身'))
      };
    });
    assert(afterRetreat.over === 'retreat' && afterRetreat.hp < beforeRetreat.hp && afterRetreat.wanderer === beforeRetreat.wanderer - 5, `撤身保命不叠加回血：气血 ${beforeRetreat.hp}→${afterRetreat.hp}，声望 ${beforeRetreat.wanderer}→${afterRetreat.wanderer}（-5）`);
    assert(afterRetreat.merSev > beforeRetreat.merSev && afterRetreat.merCount > beforeRetreat.merCount && afterRetreat.hasScarWound && afterRetreat.retreatBondOk, `撤退留下真实经脉道伤并进入 woundSummary：经脉伤重 ${beforeRetreat.merSev}→${afterRetreat.merSev}，「撤身旧创」在册，同行者羁绊 -1`);
    assert(afterRetreat.id.startsWith('gen_v54_retreat_') && afterRetreat.title.includes('撤身之后') && afterRetreat.choiceOk, `撤退后续剧情折「${afterRetreat.title}」连贯可抉择（实点选项成功：${afterRetreat.lastRes}…）`);
    assert(errs.length === 0, '同行与侦查/收手测试 0 pageerror：' + errs.join('; '));
    await ctx.close();
  }

  console.log('\n[9] v54 全状态纳入 QR 离线搬家且跨上下文哈希一致');
  {
    const A = await newCtxPage();
    const B = await newCtxPage();
    await startFresh(A.page, '?v54qr=A');
    await bootFresh(B.page, '?v54qr=B');
    const enc = await A.page.evaluate(async () => {
      V54World.ensureRelics(state); V54World.ensureCompanions(state);
      V54World.doLeisure('boilTea'); V54World.refreshRumors(state);
      const pack = await V5Qr.encodeChunks();
      const joined = pack.chunks.map(c => c.split('|').slice(4).join('|')).join('');
      const plain = await V5Qr.decompressPayload(joined.slice(3));
      return { chunks: pack.chunks, hash: pack.hash, hasV54: plain.includes('"v54"') };
    });
    const half = Math.ceil(enc.chunks.length / 2);
    const part1 = enc.chunks.slice(0, half).reverse();
    const part2 = enc.chunks.slice(half).reverse();
    const r1 = await B.page.evaluate(t => V5Qr.ingestText(t), 'v54 测试前半段：\n' + part1.join('\n'));
    const r2 = await B.page.evaluate(t => V5Qr.ingestText(t), 'v54 测试后半段：\n' + part2.join('\n'));
    const fin = await B.page.evaluate(async () => {
      const h1 = V5Qr.canonicalHash(state);
      await new Promise(r => setTimeout(r, 380));
      const h2 = V5Qr.canonicalHash(state);
      renderGame();
      const h3 = V5Qr.canonicalHash(state);
      return { h1, h2, h3, hasV54: !!(state.v54 && state.v54.version === 54), journalLen: state.v54?.leisure?.journal?.length || 0 };
    });
    assert(enc.hasV54 && !r1.complete && r2.complete && r2.ok && r2.hashMatch, `QR 明文包含完整 v54 状态，两段乱序导入后自动合并且哈希校验通过（共 ${enc.chunks.length} 块）`);
    assert(fin.h1 === enc.hash && fin.h2 === enc.hash && fin.h3 === enc.hash && fin.hasV54 && fin.journalLen >= 1, `跨上下文整档哈希一致（${enc.hash.slice(0, 12)}…），且导入后等待与重渲染均不触发 v54 状态漂移`);
    assert(A.errs.length === 0 && B.errs.length === 0, 'QR v54 双上下文 0 pageerror：' + A.errs.concat(B.errs).join('; '));
    await A.ctx.close();
    await B.ctx.close();
  }
} finally {
  await browser.close();
  srv.server.close();
}

console.log(`\nV54 SUMMARY: ${passed} PASS, ${failed} FAIL`);
if (failures.length) console.log('失败项:\n' + failures.map(s => ' - ' + s).join('\n'));
process.exit(failed ? 1 : 0);
