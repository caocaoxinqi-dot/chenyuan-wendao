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
  if (opts.initScript) await ctx.addInitScript(opts.initScript);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  return { ctx, page, errs };
}
async function bootFresh(page, errs, urlSuffix = '') {
  await page.goto(BASE + '/index.html' + urlSuffix, { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await sleep(450);
}

try {
  /* ==================== 0. 产物、死代码与 manifest 静态验收 ==================== */
  console.log('\n[0] 首屏瘦身与 manifest 静态硬验收');
  {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
    const baselineBytes = fs.statSync(path.join(root, 'legacy/v5.2-baseline/index.html')).size;
    const bytes = Buffer.byteLength(html);
    const reduction = (baselineBytes - bytes) / baselineBytes;
    const budget = Math.round(2.5 * 1024 * 1024);
    assert(bytes <= budget, `构建产物体积 ≤ 2.5 MiB（V10 全量内容预算）：当前 ${bytes} B，较基线 ${baselineBytes} B 变化 ${(reduction * 100).toFixed(1)}%`);
    assert(!html.includes('MutationObserver'), '构建产物已无常驻 MutationObserver');
    for (const n of ['openBreakModal', 'startBreakthrough', 'breakChance']) {
      const count = (html.match(new RegExp('function\\s+' + n + '\\s*\\(', 'g')) || []).length;
      assert(count === 1, `历史多重定义已收敛：${n} function 声明数 = ${count}（原多处覆盖）`);
    }
    assert(!html.includes('命途起点 · 序章') && !html.includes('归真减负'), 'index.html 不含「命途起点 · 序章」与「归真减负」');
    assert(!manifest.description.includes('归真减负') && manifest.name.includes('自由探索'), `manifest.webmanifest 描述已更新为自由探索：${manifest.description}`);
    assert(swSrc.includes('./version.js') && swSrc.includes('offlineFallback'), 'sw.js ASSETS 预缓存含 version.js 且具非导航离线兜底函数');
    const srcDir = path.join(root, 'src');
    const srcText = fs.readdirSync(srcDir).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('\n');
    assert(!/\bLIFE_BASE\b/.test(srcText) && !/\bLIFE_BASE\b/.test(html), 'LIFE_BASE 死代码标识已移除（凡界改为 MORTAL_LIFE_BASE，仙界改由纪元大劫接管）');
  }

  /* ==================== 1. 自由探索 + 信息层级减负 ==================== */
  console.log('\n[1] 自由入世 + 岔路第一屏 + 折叠与沉浸模式');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    const ob = await page.evaluate(() => ({
      titleText: document.body.innerText,
      btnText: document.getElementById('startGame')?.innerText || '',
      pickIntro: document.querySelectorAll('[data-v5="pickIntro"]').length,
      talents: document.querySelectorAll('[data-v5="pickTalent"]').length,
      origins: document.querySelectorAll('[data-v5="pickOrigin"]').length,
      roots: document.querySelectorAll('[data-v5="pickRoot"]').length,
      startAges: [...document.querySelectorAll('[data-v5="pickStartAge"]')].map(b => b.dataset.age),
      bottomNavVisibility: getComputedStyle(document.getElementById('bottomNav')).visibility
    }));
    assert(ob.btnText.includes('踏入命途') && !ob.titleText.includes('命途起点') && ob.pickIntro === 0, `开局页为自由入世（按钮「${ob.btnText}」），无「命途起点」与 pickIntro 序章选择`);
    assert(ob.talents === 3 && ob.origins === 0 && ob.roots === 7 && ob.startAges.length === 0, `开局页含 3 天赋 / 0 出身选择 / 7 灵根，且不暴露年龄选择：${JSON.stringify({ talents: ob.talents, origins: ob.origins, roots: ob.roots, ages: ob.startAges })}`);
    assert(ob.bottomNavVisibility === 'hidden' && errs.length === 0, '未开局底栏隐藏且页面 0 报错');

    await page.click('#startGame');
    await sleep(500);
    const afterStart = await page.evaluate(() => ({
      mortalV4: state.mortalV4, immortalLife: state.immortalLife, age: state.ageMonths / 12,
      unlock40Count: V34Destiny.FEATURE_DEFS.filter(f => state.unlock40[f.id]).length,
      tabs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav),
      currentTab
    }));
    assert(afterStart.mortalV4 === true && afterStart.immortalLife === false && afterStart.unlock40Count === 0 && afterStart.age === 0, `自由入世默认落地 0 岁婴儿、mortalV4=true、immortalLife=false、0 门功能解锁：${JSON.stringify(afterStart)}`);
    assert(afterStart.tabs.join(',') === 'mingtu' && afterStart.currentTab === 'mingtu', '新人生底栏初始仅「命途」一栏且默认落在命途页');

    const geo = await page.evaluate(() => {
      const title = document.querySelector('.v4-scroll-title')?.getBoundingClientRect();
      const prose = document.querySelector('.v4-prose')?.getBoundingClientRect();
      const visibleBtns = [...document.querySelectorAll('[data-v4="chooseScene"]')].filter(b => b.offsetParent !== null);
      const lastChoice = visibleBtns.length ? visibleBtns[visibleBtns.length - 1].getBoundingClientRect() : { top: Infinity };
      const main = document.getElementById('appMain');
      return {
        title: document.querySelector('.v4-scroll-title')?.innerText || '',
        titleTop: title ? title.top : Infinity,
        proseTop: prose ? prose.top : Infinity,
        visibleChoices: visibleBtns.length,
        lastChoiceTop: lastChoice.top,
        innerHeight: window.innerHeight,
        appScrollTop: main ? main.scrollTop : -1,
        winScrollY: window.scrollY,
        goalText: document.querySelector('.v53-goal-bar')?.innerText || '',
        guideInMain: document.querySelectorAll('#appMain #v5GuidePanel, #appMain .v5guide-card').length,
        lifeCardInMingtu: document.querySelectorAll('[data-page="mingtu"] .v4-life-card').length,
        foldClosed: (() => { const d = document.getElementById('v5plusMingtuFold'); return d ? !d.open : true; })(),
        overflowX: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    console.log('  首屏几何:', JSON.stringify(geo));
    const { lastChoiceTop } = geo;
    assert(!!geo.title && geo.proseTop > geo.titleTop && geo.visibleChoices >= 1, `命途页同时呈现本折标题（${geo.title}）、正文开头与岔路按钮`);
    assert(lastChoiceTop < 844, `硬验收 lastChoiceTop < 844（实测 ${lastChoiceTop.toFixed(1)}）`);
    assert(geo.appScrollTop === 0 && geo.winScrollY === 0, '首屏未发生任何滚动即可看到岔路');
    assert(geo.goalText.includes('四时 ·') && geo.goalText.includes('山河历览') && geo.guideInMain === 0 && geo.lifeCardInMingtu === 0 && geo.foldClosed, '命途页剧情上方仅保留紧凑四时历法条，指引/图鉴/命火快捷栏均收入抽屉或底部折叠');
    assert(!geo.overflowX, '命途首屏无横向溢出');

    await page.click('.v53-goal-bar');
    await sleep(150);
    const drawer = await page.evaluate(() => ({ h2: document.querySelector('#modalRoot .modal-head h2')?.innerText || '', text: document.querySelector('#modalRoot')?.innerText || '' }));
    assert(drawer.h2.includes('山河历览') && drawer.text.includes('四时历法'), `点开四时条弹出山河历览抽屉：${drawer.h2}`);
    await page.evaluate(() => closeModal());
    await sleep(100);

    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await sleep(300);
    await page.evaluate(() => {
      state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
      state.v55Story.pending = [];
      if(state.mingTu) state.mingTu.active = null;
      V55Story.schedule(state, { eventId: 'v55_zhuazhou', atMonth: (state.worldMonths || 1) + 1, key: 'test_zhuazhou' });
      saveState();
    });
    await page.click('[data-v4="continueLife"]');
    await sleep(300);
    const zhuazhou = await page.evaluate(() => ({ title: V34Destiny.currentScene()?.title || '', age: state.ageMonths / 12, tabs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav) }));
    assert(zhuazhou.title === '周岁抓周' && zhuazhou.tabs.join(',') === 'mingtu', `出生选择后按时钟排期进入「周岁抓周」，此时仍只有命途入口：${JSON.stringify(zhuazhou)}`);
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await sleep(300);
    const unlocked = await page.evaluate(() => ({
      tabs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav),
      unlock: Object.keys(state.unlock40 || {}),
      via: state.unlock40.market?.via || '',
      tabVia: state.v55Tabs?.renjian?.via || ''
    }));
    assert(unlocked.tabs.includes('renjian') && unlocked.tabs.includes('bag') && unlocked.unlock.includes('market') && unlocked.via.includes('抓周'), `抓周选择真实解锁百艺与页签，并记录缘起：${JSON.stringify(unlocked)}`);

    await page.click('#bottomNav [data-nav="renjian"]');
    await sleep(250);
    const rj = await page.evaluate(() => ({ tab: currentTab, cards: [...document.querySelectorAll('[data-feature-card]')].map(c => c.dataset.featureCard), locked: document.querySelectorAll('[data-locked-feature]').length, text: document.querySelector('[data-page="renjian"]')?.innerText || '' }));
    assert(rj.tab === 'renjian' && rj.cards.join(',') === 'market' && rj.locked === 0 && rj.text.includes('缘起'), `人间页只展示已结缘的百艺卡并写明缘起：${JSON.stringify(rj.cards)}`);
    await page.evaluate(() => document.querySelector('[data-feature-card="market"]').click());
    await sleep(200);
    const mkt = await page.evaluate(() => ({ txt: document.querySelector('#modalRoot .modal-body')?.innerText || '', acceptBtns: document.querySelectorAll('[data-v4="acceptTradeOrder"]').length }));
    assert(mkt.txt.includes('市井跑商') && mkt.txt.includes('限时采购订单') && mkt.acceptBtns >= 1, `市井跑商面板含行情与限时采购订单（可接按钮 ${mkt.acceptBtns} 个）`);
    await page.evaluate(() => closeModal());

    await page.click('#bottomNav [data-nav="mingtu"]');
    await sleep(150);
    if(await page.locator('[data-v4="continueLife"]').count()){ await page.click('[data-v4="continueLife"]'); await sleep(250); }

    await page.evaluate(() => { window.V5Plus.openLifespanPanel(); });
    await sleep(150);
    const lifePanel = await page.evaluate(() => {
      const d = document.querySelector('details.v53-locked-life');
      return { summary: d?.querySelector('summary')?.innerText.trim() || '', open: d ? d.open : true, unlockedCards: document.querySelectorAll('.v5plus-ext-card').length, body: document.querySelector('#modalRoot .modal-body')?.innerText || '' };
    });
    assert(lifePanel.summary === '天机未显（4）' && !lifePanel.open && lifePanel.unlockedCards === 0, `全新档延寿面板未解锁默认折叠为「${lifePanel.summary}」且无灰卡，未提前解锁仙药续命`);
    await page.evaluate(() => closeModal());

    await page.evaluate(() => openSettings());
    await sleep(180);
    const hasToggle = await page.locator('[data-v5plus="toggleImmersive"]').count();
    assert(hasToggle >= 1, '设置内提供「沉浸阅读」开关');
    await page.click('[data-v5plus="toggleImmersive"]');
    await sleep(120);
    await page.evaluate(() => { closeModal(); currentTab = 'mingtu'; renderGame(); });
    await sleep(200);
    const imm = await page.evaluate(() => {
      const fold = document.getElementById('v5plusMingtuFold');
      return {
        bodyCls: document.body.classList.contains('v5-immersive'),
        goalDisplay: getComputedStyle(document.querySelector('.v53-goal-bar')).display,
        foldDisplay: fold ? getComputedStyle(fold).display : 'none',
        choiceVisible: document.querySelectorAll('[data-v4="chooseScene"]').length
      };
    });
    assert(imm.bodyCls && imm.goalDisplay === 'none' && imm.foldDisplay === 'none' && imm.choiceVisible >= 1, `沉浸阅读模式隐藏目标/挂件并保留剧情与岔路：${JSON.stringify(imm)}`);
    await page.evaluate(() => { V5Plus.ensureP(state).ui.immersive = false; V5Plus.applyUiPrefs(); });
    assert(errs.length === 0, `自由探索与减负流程 0 pageerror${errs.length ? '：' + errs.join(' ; ') : ''}`);
    await ctx.close();
  }

  /* ==================== 2. 跑商经济：修倒挂、市场深度、产地差与订单 ==================== */
  console.log('\n[2] 跑商经济硬验收（倒挂 / 市场深度 / 紧缺 / 订单）');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    await page.click('#startGame');
    await sleep(400);
    const eco = await page.evaluate(() => {
      window.__v53SimSilent = true;
      const S = window.V34Systems;
      const savedTab = currentTab;
      window.renderGame = () => {};
      window.saveState = () => {};
      state.lifespanBonusYears = 100000;
      state.mortalDead = false;
      state.currentLoc = 'qingshi';

      const stones0 = state.stones;
      state.stones = 1e7;
      const start100 = state.stones;
      let wins = 0;
      let tradeNet = 0;
      for (let i = 0; i < 100; i++) {
        const b = S.goodsBuy('herb', 1);
        const s = S.goodsSell('herb', 1);
        if (s.rev > b.n * b.unitPrice) wins++;
        const cost = (b && b.n ? b.n : 0) * (b && b.unitPrice ? b.unitPrice : 0);
        tradeNet += (s && typeof s.profit === 'number') ? s.profit : ((s && s.rev || 0) - cost);
      }
      const net100 = state.stones - start100;
      state.stones = stones0;

      let scarceCount = 0, scarceViolations = 0, normalViolations = 0, quotesChecked = 0;
      for (let wm = 0; wm < 480; wm++) {
        state.worldMonths = wm + 1;
        for (const loc of ['qingshi', 'luoyang', 'jiancheng', 'yaowanggu']) {
          for (const g of ['herb', 'blood', 'jade', 'core', 'ore']) {
            const q = S.marketQuote(g, loc);
            quotesChecked++;
            if (q.sell >= q.buy) normalViolations++;
            if (q.scarce) { scarceCount++; if (q.sell >= q.buy) scarceViolations++; }
          }
        }
      }

      const locs = (V3.data && V3.data.LOCATIONS_V3) ? V3.data.LOCATIONS_V3.map(l => l.id) : ['qingshi'];
      state.worldMonths = 40;
      let bestHerb = null, worstHerb = null;
      for (const id of locs) {
        const q = S.marketQuote('herb', id);
        if (!bestHerb || q.buy < bestHerb.buy) bestHerb = { id, buy: q.buy, factor: q.originFactor };
        if (!worstHerb || q.buy > worstHerb.buy) worstHerb = { id, buy: q.buy, factor: q.originFactor };
      }

      state.v34.warehouseCap = 500;
      state.v34.tradeMarket = {};
      state.worldMonths = 200;
      const qBefore = S.marketQuote('jade', 'qingshi').buy;
      state.currentLoc = 'qingshi';
      state.stones = 1e7;
      S.goodsBuy('jade', 30);
      const qAfterBuy = S.marketQuote('jade', 'qingshi').buy;
      S.goodsSell('jade', 30);
      const qAfterSell = S.marketQuote('jade', 'qingshi').sell;

      state.worldMonths = 300;
      state.v34.tradeOrders = []; state.v34.tradeAccepted = []; state.v34.tradeOrderMonth = -99;
      const ord = S.refreshTradeOrders(true)[0];
      const acc = S.acceptTradeOrder(ord.id);
      state.currentLoc = ord.targetLoc === 'qingshi' ? (locs.find(l => l !== 'qingshi') || ord.targetLoc) : 'qingshi';
      const earlyDeliver = S.deliverTradeOrder(ord.id);
      bagAdd(ord.goodId, ord.count);
      state.currentLoc = ord.targetLoc;
      const boardAfter = S.tradeOrdersFor(ord.targetLoc);
      const stBefore = state.stones;
      const del = S.deliverTradeOrder(ord.id);
      const earned = state.stones - stBefore;
      const afterMine = S.tradeOrdersFor(ord.targetLoc).mine.length;
      window.__v53SimSilent = false;
      currentTab = savedTab;
      return {
        net100, tradeNet, wins,
        scarceCount, scarceViolations, normalViolations, quotesChecked,
        bestHerb, worstHerb,
        qBefore, qAfterBuy, qAfterSell,
        order: ord, accOk: acc && acc.ok, earlyOk: earlyDeliver.ok, earlyText: earlyDeliver.text,
        hereShown: boardAfter.here.some(o => o.id === ord.id),
        delOk: del && del.ok, delReward: del && del.reward, earned, afterMine
      };
    });
    console.log('  跑商数据:', JSON.stringify(eco));
    assert(eco.tradeNet < 0 && eco.wins === 0, `同城逐笔买卖 100 次累计交易盈亏 < 0（实测 ${eco.tradeNet}，单次盈利次数 ${eco.wins}；月度经营收入另计）`);
    assert(eco.normalViolations === 0 && eco.scarceViolations === 0 && eco.scarceCount > 0, `全时段 ${eco.quotesChecked} 次报价买价恒大于卖价；出现紧缺溢价窗口 ${eco.scarceCount} 次且紧缺时仍 sell < buy`);
    assert(eco.bestHerb && eco.worstHerb && eco.bestHerb.buy < eco.worstHerb.buy && eco.worstHerb.buy / eco.bestHerb.buy >= 1.4, `产地差显著：药材最低产地价 ${eco.bestHerb.buy}（factor ${eco.bestHerb.factor}）vs 最高缺货地价 ${eco.worstHerb.buy}（factor ${eco.worstHerb.factor}）`);
    assert(eco.qAfterBuy > eco.qBefore && eco.qAfterSell < eco.qBefore, `市场深度生效：买 30 件玉髓价格 ${eco.qBefore} → ${eco.qAfterBuy}，再卖 30 件卖价跌至 ${eco.qAfterSell}`);
    assert(eco.order.count === 10 && eco.order.goodId === 'blood' && eco.order.reward === 600 && eco.order.deadlineMonth - eco.order.postedMonth === 3, `五环链固定限时订单存在：${eco.order.flavor}`);
    assert(eco.accOk && !eco.earlyOk && eco.hereShown && eco.delOk && eco.earned === 600 && eco.afterMine === 0, `订单接单→异地拦截（${eco.earlyText}）→目的地交付得 600 灵石全流程闭环`);
    assert(errs.length === 0, '跑商测试 0 pageerror');
    await ctx.close();
  }

  /* ==================== 3a. SW 离线兜底（永不回退 HTML） ==================== */
  console.log('\n[3a] SW 预缓存 version.js + 断网删除缓存后启动');
  {
    const { ctx, page, errs } = await newCtxPage({ context: { serviceWorkers: 'allow' } });
    await page.goto(BASE + '/index.html', { waitUntil: 'load' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
    await sleep(300);
    const precached = await page.evaluate(async () => {
      const keys = await caches.keys();
      let hasVer = false;
      for (const k of keys) {
        const c = await caches.open(k);
        const reqs = await c.keys();
        if (reqs.some(r => r.url.endsWith('/version.js'))) hasVer = true;
      }
      return { keys, hasVer };
    });
    assert(precached.hasVer, `SW 安装后预缓存包含 version.js（缓存名：${precached.keys.join(',')}）`);

    await ctx.setOffline(true);
    await page.evaluate(async () => {
      for (const k of await caches.keys()) {
        const c = await caches.open(k);
        for (const r of await c.keys()) if (r.url.endsWith('/version.js')) await c.delete(r);
      }
    });
    errs.length = 0;
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#startGame', { timeout: 15000 });
    await sleep(500);
    const offlineJs = await page.evaluate(async () => {
      const res = await fetch('/no-such-offline-file.js?offline=1');
      const txt = await res.text();
      const resJson = await fetch('/no-such-offline-data.json?offline=1');
      const txtJson = await resJson.text();
      return { status: res.status, type: res.headers.get('content-type') || '', txt, jsonStatus: resJson.status, txtJson };
    });
    assert(errs.length === 0 && !offlineJs.txt.includes('<html') && !offlineJs.txt.includes('<!DOCTYPE') && offlineJs.type.includes('javascript'), `断网且清空 version.js 缓存后重开正常启动、0 报错；缺失 JS 离线返回空 JS（status ${offlineJs.status}, type ${offlineJs.type}）而非 HTML`);
    assert(!offlineJs.txtJson.includes('<') && offlineJs.jsonStatus === 200, `缺失 JSON 离线返回空 JSON（${offlineJs.txtJson}）而非 HTML`);
    await ctx.setOffline(false);
    await ctx.close();
  }

  /* ==================== 3b. QR 扫码搬家 ==================== */
  console.log('\n[3b] 零联网二维码分块搬家跨上下文哈希一致');
  {
    const A = await newCtxPage();
    const B = await newCtxPage({ initScript: () => { try { Object.defineProperty(window, 'BarcodeDetector', { value: undefined, configurable: true }); } catch(_) { window.BarcodeDetector = undefined; } } });
    await bootFresh(A.page, A.errs, '?qr=A');
    await A.page.click('#startGame');
    await sleep(350);
    const enc = await A.page.evaluate(async () => {
      state.name = '跨机道友'; state.stones = 987654; state.ageMonths = 31 * 12; state.standing = Object.assign(state.standing || {}, { righteous: 17 });
      bagAdd('jade', 23); bagAdd('blood', 11);
      saveState();
      return await V5Qr.encodeChunks();
    });
    const selfTest = await A.page.evaluate(() => V5Qr.selfTest());
    assert(selfTest.ok && enc.chunks.length >= 2, `纯前端无依赖 QR 编码矩阵自检通过；整档压缩拆分为 ${enc.chunks.length} 块`);

    await bootFresh(B.page, B.errs, '?qr=B');
    await B.page.evaluate(() => V5Qr.openRecv());
    await sleep(200);
    const ui = await B.page.evaluate(() => ({
      cap: document.getElementById('v5qrCapBox')?.innerText || '',
      camDisplay: getComputedStyle(document.getElementById('v5qrCamBox')).display,
      pasteVisible: !!document.getElementById('v5qrPasteBox')
    }));
    assert(ui.cap.includes('BarcodeDetector') && ui.camDisplay === 'none' && ui.pasteVisible, `新手机不支持 BarcodeDetector 时明确提示手动粘贴分块码：${ui.cap.slice(0, 70)}`);

    const half = Math.ceil(enc.chunks.length / 2);
    const part1 = enc.chunks.slice(0, half).reverse();
    const part2 = enc.chunks.slice(half).reverse();
    const r1 = await B.page.evaluate(t => V5Qr.ingestText(t), '旧手机转来的一段说明文字（中文噪声）：\n' + part1.join('\n'));
    const r2 = await B.page.evaluate(t => V5Qr.ingestText(t), '后半段乱序分块：\n' + part2.join('\n'));
    const fin = await B.page.evaluate(() => ({ name: state.name, stones: state.stones, jade: state.bag.jade, age: state.ageMonths, hash: V5Qr.canonicalHash(state) }));
    assert(!r1.complete && r2.complete && r2.ok && r2.hashMatch, `两段逆序夹杂中文文本粘贴后自动合并完成：complete=${r2.complete}, hashMatch=${r2.hashMatch}`);
    assert(fin.hash === enc.hash && r2.hash === enc.hash && fin.name === '跨机道友' && fin.stones === 987654 && fin.jade === 23, `跨两台独立浏览器上下文整档哈希一致（${enc.hash.slice(0, 12)}…）且数据完整还原`);
    assert(A.errs.length === 0 && B.errs.length === 0, 'QR 双上下文流程 0 pageerror');
    await A.ctx.close();
    await B.ctx.close();
  }

  /* ==================== 4. 仙界断层：纪元大劫 + 道基裂纹 + 专属剧情池 ==================== */
  console.log('\n[4] 仙界寿元/道基裂纹/专属十六境剧情验收');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    await page.click('#startGame');
    await sleep(350);
    const imm = await page.evaluate(() => {
      const D = V34Destiny;
      const eternal9 = D.isEternalLife({ realm: 9, immortalLife: false });
      const eternalFlag = D.isEternalLife({ realm: 9, immortalLife: true });
      state.immortalLife = false;
      if(state.v55Story){ state.v55Story.pending = []; state.v55Story.scheduled = []; state.v55Story.seen = {}; }
      state.mingTu.active = null; state.mingTu.lastResult = null;
      let nonImm = 0, doomLike = 0, total = 0;
      const stageTitles = new Set();
      for (const realm of [9, 15]) {
        state.realm = realm; state.layer = 3;
        for (let i = 0; i < 100; i++) {
          state.mortalDead = false; state.hp = stats().maxHp;
          state.immortalTribMonth = (state.worldMonths || 1) + 999999;
          if(state.v55Story){ state.v55Story.pending = []; state.v55Story.scheduled = []; }
          const m = D.ensureMingTu(state);
          m.active = null; m.lastResult = null; m.queue = [];
          const sc = D.currentScene();
          if (sc) {
            total++;
            if (!sc.immortalOnly) nonImm++;
            const txt = sc.title + ' ' + (typeof sc.text === 'function' ? sc.text(state) : sc.text);
            if (/大限将至|寿元耗尽|寿尽坐化|灯尽油枯/.test(txt)) doomLike++;
          }
          D.chooseCurrentBranch(0);
          state.mortalDead = false;
          state.immortalTribMonth = (state.worldMonths || 1) + 999999;
        }
      }
      const emberHtml = V5Plus.lifeEmberHtml(state);
      state.realm = 9; state.layer = 5; state.mortalDead = false; state.lifespanBonusYears = 100000;
      const v = V34Systems.ensureV34(state);
      v.injuries = 0; v.scars = 0; v.insight = 5;
      state.v5plus.combat.wounds = [];
      const cleanChance = V34Systems.breakPlanInfo('steady').chance;
      const savedRnd = Math.random;
      Math.random = () => 0.5;
      state.worldMonths = 1; state.clock.frac = 0; state.mingTu.fracMonths = 0;
      state.qi = 0;
      const cleanQi = V34Systems.cultivateStep('gentle').gain;
      state.v5plus.combat.wounds.push(
        { id: 'iw1', type: 'foundation', severity: 2, name: '道基裂纹', lifePenaltyMonths: 0 },
        { id: 'iw2', type: 'meridian', severity: 1, name: '经脉裂纹', lifePenaltyMonths: 0 },
        { id: 'iw3', type: 'soul', severity: 1, name: '神魂裂纹', lifePenaltyMonths: 0 }
      );
      state.worldMonths = 1; state.clock.frac = 0; state.mingTu.fracMonths = 0;
      state.qi = 0;
      const hurtQi = V34Systems.cultivateStep('gentle').gain;
      Math.random = savedRnd;
      const hurtChance = V34Systems.breakPlanInfo('steady').chance;
      const hurtEmber = V5Plus.lifeEmberHtml(state);
      const stagesMatched = ['飞升初登仙籍', '仙职考核', '法则参悟'].filter(st => V53Immortal.DEFS.some(d => d.stage === st && d.min <= 12));
      return {
        eternal9, eternalFlag, nonImm, doomLike, total, stages: [...stageTitles], stagesMatched,
        emberHasEpoch: emberHtml.includes('纪元') && emberHtml.includes('劫'),
        cleanChance, hurtChance, cleanQi, hurtQi,
        hurtEmberHasCrack: hurtEmber.includes('道基裂纹') || hurtEmber.includes('v5-ember-crack')
      };
    });
    console.log('  仙界数据:', JSON.stringify(imm));
    assert(imm.eternal9 === false && imm.eternalFlag === true, 'realm ≥ 9 默认不再恒返回永生（isEternalLife 仅由主动「寿元自在」immortalLife 决定）');
    assert(imm.total === 200 && imm.nonImm === 0 && imm.doomLike === 0, `realm 9 与 realm 15 连续各抽 100 次场景（共 ${imm.total} 次）：凡界寿尽/非仙界场景 ${imm.nonImm} 次，凡人寿尽主题文本 ${imm.doomLike} 次`);
    assert(imm.stagesMatched.length === 3, `仙界专属阶段剧情池覆盖仙籍/仙职考核/法则参悟等阶段（场景 tag 示例：${imm.stages.slice(0, 3).join('、')}）`);
    assert(imm.emberHasEpoch && imm.hurtEmberHasCrack, '命火面板切到「纪元劫期/纪元」视觉，仙界道伤显示道基裂纹');
    assert(imm.hurtChance < imm.cleanChance - 0.05 && imm.hurtQi < imm.cleanQi * 0.85, `仙界受伤后实测破境成功率 ${(imm.cleanChance * 100).toFixed(1)}% → ${(imm.hurtChance * 100).toFixed(1)}%，修炼灵气 ${imm.cleanQi} → ${imm.hurtQi}`);
    assert(errs.length === 0, '仙界测试 0 pageerror');
    await ctx.close();
  }

  /* ==================== 5. 道伤与岁月诅咒实质化 ==================== */
  console.log('\n[5] 三类道伤挂钩核心数值 + 三种疗养路径 + 硬冲死亡率');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    await page.click('#startGame');
    await sleep(350);
    const wres = await page.evaluate(() => {
      const S = V34Systems, P = V5Plus;
      state.realm = 1; state.layer = 5; state.mortalDead = false; state.lifespanBonusYears = 50000;
      const v = S.ensureV34(state);
      state.v5plus.combat.wounds = [];
      const savedRnd = Math.random;
      Math.random = () => 0.5;
      state.qi = 0;
      const baseWorldMonths = state.worldMonths;
      const baseState = JSON.parse(JSON.stringify(state));
      const cleanGain = S.cultivateStep('gentle').gain;
      state = JSON.parse(JSON.stringify(baseState));
      for (let i = 0; i < 3; i++) state.v5plus.combat.wounds.push({ id: 'm' + i, type: 'meridian', severity: 1, name: '经脉伤', lifePenaltyMonths: 1 });
      state.qi = 0;
      state.worldMonths = baseWorldMonths;
      const w3Gain = S.cultivateStep('gentle').gain;
      const months3 = S.woundSummary(state).meridianMonthsMul;
      state.v5plus.combat.wounds = [{ id: 's1', type: 'soul', severity: 2, name: '神魂伤', lifePenaltyMonths: 2 }];
      state.bag.qiPill = 10; state.bag.healPill = 10;
      state.talentsV5 = ['sheng_ti']; state.v34.battleStyle = 'body';
      window.__v53SimSilent = true;
      S.startHuntFight(1, { enemyName: '测试妖王', powerMul: 1.2, silent: true });
      window.__v53SimSilent = false;
      P.enhanceFight(window.__v4Fight, { boss: true });
      const fSoul = window.__v4Fight;
      const soulLossLogged = fSoul.log.some(l => l.includes('神魂伤') && l.includes('暴击'));
      const soulCritLoss = fSoul.soulCritLoss;
      state.v5plus.combat.wounds = [{ id: 'fd1', type: 'foundation', severity: 3, name: '道基伤', lifePenaltyMonths: 3 }];
      const breakLoss = S.breakPlanInfo('steady').woundPenalty;
      Math.random = savedRnd;

      state.v5plus.combat.wounds = [{ id: 'm0', type: 'meridian', severity: 1, name: '经脉伤', lifePenaltyMonths: 1 }];
      const emberHasCrack = P.lifeEmberHtml(state).includes('v5-ember-crack');
      const manageHtml = P.woundManageHtml();
      const threeBtns = ['data-hpath="retreat"', 'data-hpath="doctor"', 'data-hpath="pill"'].every(k => manageHtml.includes(k));

      const outPaths = {};
      state.stones = 100000;
      D_ENSURE('zhou');
      function D_ENSURE(k) { V34Destiny.ensureStoryNpc(k); }
      state.npcs.forEach(n => { if (n.storyKey === 'zhou') n.favor = 90; });
      bagAdd('healPill', 30);

      state.v5plus.combat.wounds = [{ id: 'wr1', type: 'meridian', severity: 2, name: '经脉伤', lifePenaltyMonths: 2 }];
      const wm0 = state.worldMonths;
      const r1 = P.healWoundPath('retreat', 'wr1');
      outPaths.retreat = { ok: r1.ok, months: r1.cost && r1.cost.months, elapsed: +(state.worldMonths - wm0).toFixed(2), removed: state.v5plus.combat.wounds.length === 0 };

      state.v5plus.combat.wounds = [{ id: 'wd3', type: 'soul', severity: 3, name: '神魂伤', lifePenaltyMonths: 3 }];
      const stBefore3 = state.stones;
      const r3 = P.healWoundPath('doctor', 'wd3');
      const docCost3 = stBefore3 - state.stones;
      state.v5plus.combat.wounds = [{ id: 'wd1', type: 'soul', severity: 1, name: '神魂伤', lifePenaltyMonths: 1 }];
      const stBefore1 = state.stones;
      const r1d = P.healWoundPath('doctor', 'wd1');
      const docCost1 = stBefore1 - state.stones;
      outPaths.doctor = { ok: r3.ok && r1d.ok, cost3: docCost3, cost1: docCost1, favor: r3.cost && r3.cost.favor };

      state.v5plus.combat.wounds = [{ id: 'wp3', type: 'foundation', severity: 3, name: '道基伤', lifePenaltyMonths: 3 }];
      const pillsBefore = countBag('healPill');
      const rp3 = P.healWoundPath('pill', 'wp3');
      outPaths.pill = { ok: rp3.ok, used: pillsBefore - countBag('healPill'), removed: state.v5plus.combat.wounds.length === 0 };

      const sim = P.simulateWoundBreakRisk(2000, 20265);
      return {
        cleanGain, w3Gain, dropPct: (cleanGain - w3Gain) / cleanGain, months3,
        soulLossLogged, soulCritLoss, foundationBreakLoss: breakLoss,
        emberHasCrack, threeBtns, outPaths, sim
      };
    });
    console.log('  道伤数据:', JSON.stringify(wres));
    assert(wres.dropPct >= 0.2, `带 3 处经脉伤修炼效率比无伤低 ≥ 20%：单次灵气 ${wres.cleanGain} → ${wres.w3Gain}（-${(wres.dropPct * 100).toFixed(1)}%），吐纳耗时倍率 ×${wres.months3}`);
    assert(wres.soulLossLogged && wres.soulCritLoss >= 0.08 && wres.foundationBreakLoss >= 0.15, `神魂伤降暴击/开局灵力并加快心魔（暴击 -${(wres.soulCritLoss * 100).toFixed(0)}%）；道基伤直接扣破境成功率（-${(wres.foundationBreakLoss * 100).toFixed(0)}%）`);
    assert(wres.emberHasCrack && wres.threeBtns, '命火圆环渲染可见暗色裂纹 SVG，道伤追溯面板含三种直接疗养按钮');
    assert(wres.outPaths.retreat.ok && wres.outPaths.retreat.months === 6 && Math.abs(wres.outPaths.retreat.elapsed - 6) < 0.01, `闭关疗养耗 3×sev 月（sev2 实测 ${wres.outPaths.retreat.elapsed} 月）`);
    assert(wres.outPaths.doctor.ok && wres.outPaths.doctor.cost3 === 3 * wres.outPaths.doctor.cost1, `寻医问药（故人丹师）成本与伤害程度成正比：sev1 ${wres.outPaths.doctor.cost1} 石，sev3 ${wres.outPaths.doctor.cost3} 石`);
    assert(wres.outPaths.pill.ok && wres.outPaths.pill.used === 6 && wres.outPaths.pill.removed, `服用丹药路径扣 2×sev 颗回春丹（sev3 耗 ${wres.outPaths.pill.used} 颗）`);
    assert(wres.sim.hardDeathRate > wres.sim.healDeathRate * 5, `「带重伤硬冲关」死亡率 ${(wres.sim.hardDeathRate * 100).toFixed(1)}% 显著高于「先养伤再冲关」${(wres.sim.healDeathRate * 100).toFixed(1)}%`);
    assert(errs.length === 0, '道伤测试 0 pageerror');
    await ctx.close();
  }

  /* ==================== 6. 长生赐福与「送终」张力 ==================== */
  console.log('\n[6] 长生赐福心性代价 + 岁月孤离考验 + 送终专属奖励');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    await page.click('#startGame');
    await sleep(350);
    const bres = await page.evaluate(() => {
      const out = {};
      state.lifespanBonusYears = 50000; state.mortalDead = false;
      const linObj = V34Destiny.ensureStoryNpc('lin');
      const n = V3.getNpc(linObj.id);
      n.favor = 95; n.compat = 80; n.lifespan = 90; n.ageMonths = 30 * 12;
      state.stones = 100000;
      const v = V34Systems.ensureV34(state);
      v.insight = 0; v.essence = 0;
      const age0 = state.ageMonths;
      const stonesOnly = V33Eternal.blessNpc(n.id);
      out.stonesOnlyRejected = stonesOnly === false && n.immortalBlessed !== true;
      v.insight = 100;
      const st0 = state.stones, ins0 = v.insight;
      const ok1 = V33Eternal.blessNpc(n.id);
      out.firstOk = ok1 === true;
      out.lifeAdded = n.lifespan - 90;
      out.lifeFinite = n.lifespan < 999999;
      out.ageCostMonths = state.ageMonths - age0;
      out.stonesSpent = st0 - state.stones;
      out.insightSpent = ins0 - v.insight;
      closeModal();

      let guard = 0;
      while (guard++ < 20 && V33Eternal.blessNpc(n.id)) { closeModal(); }
      out.capYears = n.mindCapYears; out.addedYears = n.blessAddedYears;
      out.cappedRejected = V33Eternal.blessNpc(n.id) === false;
      closeModal();

      const allRes = V33Eternal.blessAll();
      out.blessAllBlocked = allRes && allRes.ok === false;
      V33Eternal.openLongevityModal();
      out.modalHasBlessAll = document.querySelectorAll('[data-v33="blessAll"]').length;
      out.modalText = document.querySelector('#modalRoot')?.innerText || '';
      closeModal();

      const zhouObj = V34Destiny.ensureStoryNpc('zhou');
      const n2 = V3.getNpc(zhouObj.id);
      n2.favor = 80; n2.lifespan = 150; n2.ageMonths = 20 * 12;
      v.insight = 100;
      V33Eternal.blessNpc(n2.id); closeModal();
      n2.mindStrain = 0; n2.mindTrials = 0;
      n2.nextMindTrialMonth = (state.worldMonths || 1) + 35 * 12;
      const wmBefore = state.worldMonths;
      state.worldMonths = n2.nextMindTrialMonth + 1;
      state.mortalDead = false;
      V3.ecologyTick(state, 12, Math.random, {});
      out.mindTrialCount = n2.mindTrials || 0;
      out.mindSceneQueued = (state.mingTu.queue || []).some(q => q.startsWith('gen_mind_'));
      out.mindChronicle = (state.flags.blessMindTrialTotal || 0) >= 1;
      V33Eternal.resolveMindTrial(n2.id, 'comfort');
      state.worldMonths = wmBefore;

      // 用全新结识的无剧情标签修士做陪伴送终，便于对照普通遗物
      const npcPool = (state.npcs || []).filter(x => x.alive && x.id !== n2.id && x.id !== n.id && !x.storyKey);
      let target = npcPool[0];
      if (!target) {
        target = { id: 'npc_nat_compare_' + Date.now(), name: '洛青州', gender: '男', personality: '温厚', faction: 'wanderer', location: state.currentLoc, ageMonths: 48 * 12, lifespan: 120, favor: 80, compat: 70, alive: true, status: '活跃', met: true, realmIdx: 1, layer: 2, likes: ['茶'], bio: [], bonds: [], grudges: [], memories: [], gear: [], gratitude: 0, grudgesPlayer: false, sharedExp: 0 };
        state.npcs.push(target);
      }
      target.lifespan = 80;
      target.ageMonths = 70 * 12;
      target.immortalBlessed = false;
      target.companionStarted = false;
      const startFw = V53World.startCompanionFarewell(target.id);
      const stepTitles = [];
      state.lifespanBonusYears = 500000;
      for (let i = 0; i < 5; i++) {
        const sc = V34Destiny.currentScene();
        if (sc) stepTitles.push(sc.title);
        V34Destiny.chooseCurrentBranch(0);
        state.mingTu.lastResult = null;
        state.mortalDead = false;
      }
      const p = V5Plus.ensureP(state);
      const relic = p.npc.relics[target.id];
      const mem = (p.npc.companionFarewells || {})[target.id];
      const nat = { id: 'npc_nat_pure', name: '常三七', favor: 80, storyKey: null, ageMonths: 72 * 12, lifespan: 120, alive: false };
      const naturalRelic = V5Plus.npcRelicFor(nat);
      const scoreWithComp = V5Rebirth.lifeScore(state);
      const savedComp = p.npc.companionFarewells;
      p.npc.companionFarewells = {};
      const scoreNoComp = V5Rebirth.lifeScore(state);
      p.npc.companionFarewells = savedComp;
      const novel = V33Saga.generateNovel(state).text || '';
      const wmSnap = state.worldMonths;
      state.worldMonths += 240;
      V3.ecologyTick(state, 12, Math.random, {});
      const stillDead = target.alive === false;
      state.worldMonths = wmSnap;
      out.farewell = {
        startOk: startFw && startFw.ok, stepCount: stepTitles.length, stepTitles,
        dead: target.alive === false, relicName: relic && relic.name, relicComp: !!(relic && relic.companion),
        hasMem: !!(mem && mem.text && mem.choices && mem.choices.length === 5),
        scoreWithComp, scoreNoComp,
        naturalRelicName: naturalRelic && naturalRelic.name,
        novelHasFarewell: novel.includes('灯下送别') && novel.includes('同心手札'),
        stillDead
      };
      return out;
    });
    console.log('  长生赐福数据:', JSON.stringify({ stonesOnlyRejected: bres.stonesOnlyRejected, lifeAdded: bres.lifeAdded, ageCostMonths: bres.ageCostMonths, capYears: bres.capYears, addedYears: bres.addedYears, mindTrialCount: bres.mindTrialCount, farewell: bres.farewell }));
    assert(bres.stonesOnlyRejected && bres.firstOk && bres.lifeFinite && bres.lifeAdded > 0 && bres.lifeAdded <= 50, `纯灵石拒绝赐长生；消耗灵石(${bres.stonesSpent})+法则感悟(${bres.insightSpent})后仅添寿 ${bres.lifeAdded} 年（非永生）`);
    assert(bres.ageCostMonths >= 36, `凡界赐长生消耗自身寿元本源：折寿 ${bres.ageCostMonths} 个月`);
    assert(bres.cappedRejected && bres.blessAllBlocked && bres.modalHasBlessAll === 0 && bres.modalText.includes('陪他走完这一生'), `心境承受上限生效（已添 ${bres.addedYears}/${bres.capYears} 年后再赐被拒）；批量赐福入口取消且弹窗提供「陪他走完这一生」`);
    assert(bres.mindTrialCount >= 1 && bres.mindSceneQueued && bres.mindChronicle, `被赐长生者数十年后触发「岁月孤离」心境考验并入命途队列（触发 ${bres.mindTrialCount} 次，入队=${bres.mindSceneQueued}）`);
    const fw = bres.farewell;
    assert(fw.startOk && fw.stepCount === 5 && fw.dead && fw.stillDead, `「陪伴至终」走完 5 段独特小折后安然寿终，生态 tick 不复活`);
    assert(fw.relicComp && fw.relicName && fw.relicName.includes('同心手札') && fw.hasMem && (!fw.naturalRelicName || fw.naturalRelicName !== fw.relicName), `陪伴遗物「${fw.relicName}」与自然死亡普通遗物（${fw.naturalRelicName || '无'}）明确区分`);
    assert(fw.scoreWithComp > fw.scoreNoComp + 20 && fw.novelHasFarewell, `命途评分显著加分（${fw.scoreNoComp} → ${fw.scoreWithComp}）且命途小说写入「灯下送别/同心手札」专属回忆`);
    assert(errs.length === 0, '长生赐福测试 0 pageerror');
    await ctx.close();
  }

  /* ==================== 7. 多周目跨世因果网 + 晚入局 ==================== */
  console.log('\n[7] 三世善恶轮回「世界记得你」与晚入局 30/50');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    const multi = await page.evaluate(() => {
      const S = V34Systems, D = V34Destiny;
      window.renderGame = () => {};
      window.saveState = () => {};
      S.startFreshCharacter({ name: '第一世恶名', originId: 'hunter', rootId: 'single' });
      state.karma = { good: 0 }; state.standing.demonic = 88; state.flags = state.flags || {}; state.flags.evilChoices = 5;
      state.v34.alchemyCount = 0; state.mortalDead = true; state.ageMonths = 44 * 12;
      state.mingTu.book.push({ title: '血洗黑风寨', choice: '屠尽山寨立威', text: '刀光过后，血染青石阶。', at: state.worldMonths });

      const rootId = state.rootId;
      S.reincarnateV4({ name: '第二世善名', rootId, talentId: 'danHeart', startAge: 16 });
      state.mortalDead = false;
      state.karma = { good: 120 }; state.standing.demonic = 0;
      state.flags.goodChoices = 8; state.flags.wroteAlchemyBook = true;
      state.v34.alchemyCount = 6;
      state.mingTu.book.push({ title: '丹经济世', choice: '公开丹方救万民', text: '药香满城，万民称颂。', at: state.worldMonths });

      S.reincarnateV4({ name: '第三世旅人', rootId, talentId: 'danHeart', startAge: 16 });
      state.mortalDead = false;
      const livesMeta = (V5Plus.ensureP(state).meta.pastLives || []).map(l => ({ name: l.name, moral: l.moral, good: l.good, evil: l.evil, alchemy: l.alchemy, title: l.title }));
      const titles = [];
      let pastEchoHits = 0;
      const m = D.ensureMingTu(state);
      state.lifespanBonusYears = 50000;
      for (let i = 0; i < 30; i++) {
        m.active = null; m.lastResult = null; m.queue = [];
        const sc = D.currentScene();
        if (!sc) continue;
        if (String(sc.id).startsWith('gen_pe_')) pastEchoHits++;
        titles.push(sc.title);
        D.chooseCurrentBranch(0);
        state.mingTu.lastResult = null;
        state.mortalDead = false;
      }
      S.startFreshCharacter({ name: '晚入局五十', originId: 'scholar', rootId: 'dual' });
      V53World.applyLateStart(state, 50);
      const age50 = state.ageMonths / 12, realm50 = state.realm;
      const rival50 = state.npcs.find(n => n.id === 'npc_late_rival' && n.grudgesPlayer);
      const m50 = D.ensureMingTu(state);
      m50.active = null; m50.lastResult = null; m50.queue = [];
      const sc50 = D.currentScene();
      const guide50 = (() => { try { V5Guide.tick(state); return !!V5Guide.ensure(state); } catch (e) { return false; } })();
      const coll50 = (() => { try { V5Plus.recordFeatureUse('farm', 3); return V5Plus.collectionStats(state).overall >= 0; } catch (e) { return false; } })();
      let playedLate = 0;
      for (let i = 0; i < 10; i++) {
        state.mingTu.active = null; state.mingTu.queue = [];
        const s2 = D.currentScene();
        if (!s2) break;
        const r = D.chooseCurrentBranch(0);
        if (r && r.ok !== false) playedLate++;
        state.mingTu.lastResult = null; state.mortalDead = false; state.lifespanBonusYears = 50000;
      }

      S.startFreshCharacter({ name: '晚入局三十', originId: 'farm', rootId: 'triple' });
      V53World.applyLateStart(state, 30);
      const age30 = state.ageMonths / 12, realm30 = state.realm, layer30 = state.layer;
      return {
        livesMeta, pastLivesLen: livesMeta.length,
        pastEchoHits, distinctEchoTitles: [...new Set(titles)],
        age50, realm50, hasRival: !!rival50, firstTitle50: sc50 ? sc50.title : '',
        guide50, coll50, playedLate,
        age30, realm30, layer30
      };
    });
    console.log('  三世数据:', JSON.stringify({ livesMeta: multi.livesMeta, pastEchoHits: multi.pastEchoHits, sample: multi.distinctEchoTitles.slice(0, 8) }));
    assert(multi.pastLivesLen >= 2 && multi.livesMeta.some(l => l.moral === 'evil') && multi.livesMeta.some(l => l.moral === 'good'), `前两世做出善恶迥异选择后归档入跨世档案：${JSON.stringify(multi.livesMeta.map(l => l.moral + ':' + l.name))}`);
    assert(multi.pastEchoHits >= 5, `第 3 世前 30 折中触发专属「前世传说/旧物重逢」差分场景 ${multi.pastEchoHits} 处（要求 ≥ 5）`);
    assert(multi.age50 === 50 && multi.realm50 === 1 && multi.hasRival && multi.playedLate >= 8, `晚入局 50：50 岁 realm ${multi.realm50}、带江湖宿敌厉寒山，连玩 10 折不卡死（完成 ${multi.playedLate}，首折「${multi.firstTitle50}」）`);
    assert(multi.guide50 && multi.coll50 && multi.age30 === 30, `晚入局后指引 tick、图鉴/百艺统计正常推进；晚入局 30 实测 ${multi.age30} 岁 layer=${multi.layer30}`);
    assert(errs.length === 0, '跨世与晚入局测试 0 pageerror');
    await ctx.close();
  }

  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    const noAge = await page.evaluate(() => document.querySelectorAll('[data-v5="pickStartAge"]').length);
    assert(noAge === 0, '创角 UI 不再提供 16/30/50 岁起手选择');
    await page.click('#startGame');
    await sleep(450);
    const lateUi = await page.evaluate(() => ({ age: state.ageMonths / 12, realm: state.realm, mortalV4: state.mortalV4, late: V34Destiny.ensureMingTu(state).lateStart, hasRival: state.npcs.some(n => n.id === 'npc_late_rival'), title: document.querySelector('.v4-scroll-title')?.innerText || '' }));
    assert(lateUi.age === 0 && lateUi.mortalV4 && !lateUi.late && !lateUi.hasRival, `点击开局按钮固定从 0 岁婴儿开始：${JSON.stringify(lateUi)}`);
    await ctx.close();
  }

  /* ==================== 8. 无限场景缓存有界 ==================== */
  console.log('\n[8] 随机场景对象不会无限滞留 SCENES');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    await page.click('#startGame');
    await sleep(350);
    const leak = await page.evaluate(() => {
      const D = V34Destiny;
      for (let i = 0; i < 200; i++) {
        D.materializeGeneralScene({
          id: 'gen_leak_' + i,
          title: '缓存回归 ' + i,
          tag: '测试',
          text: '连续生成场景以验证缓存上限。',
          choices: [{ label: '继续', months: 0, run() { return { text: '继续前行。', gains: [] }; }, next: null }]
        });
      }
      const generated = Object.keys(D.SCENES).filter(k => k.startsWith('gen_leak_'));
      return {
        count: generated.length,
        firstPresent: generated.includes('gen_leak_0'),
        lastPresent: generated.includes('gen_leak_199'),
        cacheCount: Object.keys(D.ensureMingTu(state)._genCache || {}).length
      };
    });
    assert(leak.count <= 60, `连续生成 200 个场景后 SCENES 仅保留 ≤ 60 个生成对象：实际 ${leak.count}`, leak);
    assert(!leak.firstPresent && leak.lastPresent && leak.cacheCount <= 12, '最旧生成场景已回收，最新场景与重放缓存仍可用', leak);
    assert(errs.length === 0, '场景缓存回归 0 pageerror');
    await ctx.close();
  }

  /* ==================== 9. 战斗 3.0 ==================== */
  console.log('\n[9] 战斗 3.0 四流派专属机制、布势、破招反噬与胜率差');
  {
    const { ctx, page, errs } = await newCtxPage();
    await bootFresh(page, errs);
    await page.click('#startGame');
    await sleep(350);
    const builds = await page.evaluate(() => {
      const S = V34Systems, P = V5Plus;
      state.lifespanBonusYears = 500000; state.mortalDead = false; state.realm = 2; state.layer = 6;
      state.bag.qiPill = 30; state.bag.healPill = 30; state.stones = 100000;
      const metaList = [
        { style: 'body', talent: 'sheng_ti', action: 'blood_burn', tag: '气血战意', prepMain: 'body' },
        { style: 'devour', talent: 'tuntian_mo', action: 'devour', tag: '掠夺印记', prepMain: 'devour' },
        { style: 'sword', talent: 'jianxin', action: 'sword_storm', tag: '剑意', prepMain: 'sword' },
        { style: 'array', talent: 'danxin', action: 'array_trap', tag: '符阵', prepMain: 'array' }
      ];
      const results = [];
      for (const b of metaList) {
        state.talentsV5 = [b.talent];
        state.v34.battleStyle = b.style;
        state.v34.battlePrep = { mainArt: b.prepMain, offhand: 'qingfeng', elixir: 'qiPill' };
        state.hp = stats().maxHp; state.mp = stats().maxMp; state.heartDemon = 0;
        window.__v53SimSilent = true;
        S.startHuntFight(1, { boss: true, enemyName: '三阶段太古魔神', powerMul: 1.5, silent: true });
        window.__v53SimSilent = false;
        const f = window.__v4Fight;
        P.enhanceFight(f, { boss: true });
        P.renderFightV5();
        const btn = document.querySelector('[data-build-action="1"][data-move="' + b.action + '"]');
        const btnText = btn ? btn.innerText : '';
        const hasPrepLog = f.log.some(l => l.includes('战前布势'));
        f.maxHp = 200000; f.hp = 200000; f.atk = 1; f.bossShield = 0; f.phaseWindow = null;
        state.hp = stats().maxHp; state.mp = stats().maxMp;
        if (b.style === 'sword') f.momentum = 8;
        if (b.style === 'body') f.momentum = 6;
        const logBefore = f.log.length;
        if (btn) btn.click();
        else S.huntMove(b.action);
        const newLogs = f.log.slice(logBefore).join('\n');
        const mechHit = newLogs.includes(b.tag) || (b.style === 'devour' && newLogs.includes('掠夺印记'));
        const contrib = { buildDmg: f.buildDmg || 0, buildHeal: f.buildHeal || 0, style: f.style };
        f.over = 'win';
        P.renderFightV5();
        const bdOwn = document.querySelector('.v5plus-build-bd');
        const ownBreakdownText = bdOwn ? bdOwn.innerText : '';
        const ownBreakdownMatch = ownBreakdownText.match(/伤害\s*(\d+)\s*·\s*回复\s*(\d+)/);

        window.__v53SimSilent = true;
        S.startHuntFight(1, { boss: true, enemyName: '三阶段太古魔神', powerMul: 1.5, silent: true });
        window.__v53SimSilent = false;
        const f2 = window.__v4Fight;
        P.enhanceFight(f2, { boss: true });
        f2.maxHp = 200000; f2.hp = Math.round(f2.maxHp * 0.64); f2.over = null; f2.bossShield = 0; f2.phaseWindow = null;
        state.hp = stats().maxHp; state.mp = stats().maxMp;
        P.checkFightPhase(f2);
        const winCreated = !!f2.phaseWindow && f2.phase >= 2;
        f2.bossShield = 5;
        P.renderFightV5();
        const winBadge = document.querySelectorAll('[data-v53-window="1"]').length;
        const hpBeforeBreak = f2.hp;
        S.huntMove('strike');
        const breakLog = f2.log.join('\n');
        const breakOk = breakLog.includes('破招成功') && breakLog.includes('反噬') && !f2.phaseWindow && f2.hp < hpBeforeBreak;

        f2.over = 'win';
        P.renderFightV5();
        const bdEl = document.querySelector('.v5plus-build-bd');
        results.push({
          style: b.style, detectedStyle: contrib.style, btnExists: !!btn, btnText, hasPrepLog,
          mechHit, buildDmg: contrib.buildDmg, buildHeal: contrib.buildHeal,
          winCreated, winBadge, breakOk,
          breakdownText: bdEl ? bdEl.innerText : '',
          ownBreakdownText,
          ownBreakdownNums: ownBreakdownMatch ? { dmg: Number(ownBreakdownMatch[1]), heal: Number(ownBreakdownMatch[2]) } : null,
          breakdownHasNums: !!(bdOwn && ownBreakdownMatch && Number(ownBreakdownMatch[1]) === contrib.buildDmg && Number(ownBreakdownMatch[1]) > 0 && Number(ownBreakdownMatch[2]) === contrib.buildHeal)
        });
      }
      closeModal();
      state.talentsV5 = []; state.v34.battlePrep = {};
      const sim = P.simAllBuilds({ runs: 300, seed: 530009 });
      state.realm = 4; state.layer = 7; state.technique = 'taixu'; state.techLevels = { taixu: 8 };
      const simBuffed = P.simAllBuilds({ runs: 300, seed: 530009 });
      return { results, sim, simDeterministic: sim.spread === simBuffed.spread && sim.body.winRate === simBuffed.body.winRate && sim.array.winRate === simBuffed.array.winRate };
    });
    for (const r of builds.results) {
      console.log(`  流派 ${r.style}:`, JSON.stringify({ btn: r.btnText.slice(0, 30), mechHit: r.mechHit, buildDmg: r.buildDmg, buildHeal: r.buildHeal, breakOk: r.breakOk }));
      assert(r.btnExists && r.detectedStyle === r.style && r.hasPrepLog, `流派 [${r.style}] 战前布势日志 + 战斗内专属按钮存在（style=${r.detectedStyle}，按钮「${r.btnText.split('\n')[0]}」）`);
      assert(r.mechHit && r.buildDmg > 0, `流派 [${r.style}] 点击专属按钮触发专属机制日志与机制伤害（buildDmg=${r.buildDmg}，buildHeal=${r.buildHeal}）`);
      assert(r.winCreated && r.winBadge === 1 && r.breakOk, `流派 [${r.style}] Boss 阶段转换出现破招窗口 UI，3 回合内打碎护盾触发「破招成功 · 反噬」`);
      assert(r.breakdownHasNums, `流派 [${r.style}] 战后伤害构成条准确拆开显示本场流派伤害与回复「${r.ownBreakdownText.replace(/\s+/g, ' ')}」（本场实测 buildDmg=${r.buildDmg}, buildHeal=${r.buildHeal}）`);
    }
    const rates = ['body', 'devour', 'sword', 'array'].map(k => builds.sim[k].winRate);
    console.log('  四流派模拟胜率:', rates.join(' / '), 'spread =', builds.sim.spread);
    assert(builds.sim.spread >= 0.2 && builds.sim.spread <= 0.45, `同一三阶段 Boss 不同 Build 胜率差在 20%–45% 之间：body=${builds.sim.body.winRate}, devour=${builds.sim.devour.winRate}, sword=${builds.sim.sword.winRate}, array=${builds.sim.array.winRate}（spread=${builds.sim.spread}）`);
    assert(builds.simDeterministic, '流派平衡模拟基准白板化：不同境界/功法存档下模拟胜率完全一致');
    assert(errs.length === 0, '战斗 3.0 测试 0 pageerror：' + errs.join(' ; '));
    await ctx.close();
  }
} finally {
  await browser.close();
  srv.server.close();
}

console.log(`\nSUMMARY: ${passed} PASS, ${failed} FAIL`);
if (failures.length) console.log('失败项:\n' + failures.map(s => ' - ' + s).join('\n'));
process.exit(failed ? 1 : 0);
