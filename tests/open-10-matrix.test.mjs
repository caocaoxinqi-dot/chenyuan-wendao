import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shotDir = path.join(root, 'reports', 'open-10', 'shots');
fs.mkdirSync(shotDir, { recursive: true });
const rep = makeReporter('open-10-matrix');
const evidence = {
  startedAt: new Date().toISOString(),
  baseline: 'b46980eddf0d47f183e3c4bd6200b5acc3097326',
  viewports: {}, themes: {}, keyboard: {}, swipe: {}, refresh: {}, offline: {}, cache: {}, oldSave: {}
};
fs.writeFileSync(path.join(root, 'reports', 'open-10', 'matrix.json'), JSON.stringify(evidence, null, 1));

const game = await openGame({ viewport: { width: 390, height: 844 } });
const { browser, srv } = game;
const URL = srv.url + '/index.html';
const VPS = [[360, 800], [390, 844], [430, 932], [768, 1024], [1440, 900]];

async function newPage(vp, opts) {
  const ctx = await browser.newContext(Object.assign({ viewport: vp, locale: 'zh-CN', serviceWorkers: 'block' }, opts || {}));
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await page.waitForTimeout(200);
  return { ctx, page, errs };
}

async function startGameEdge(page) {
  const box = await page.locator('#startGame').boundingBox();
  await page.mouse.click(box.x + 4, box.y + box.height / 2);
  await page.waitForFunction(() => window.state && window.state.created, null, { timeout: 15000 });
  await page.waitForTimeout(350);
  return box;
}

async function closeAnyModal(page) {
  const closer = page.locator('#modalRoot [data-cyo5="close"], #modalRoot [data-close="1"]').first();
  if (await closer.count()) { try { await closer.click({ timeout: 1500 }); } catch (_) {} }
  await page.evaluate(() => { if (document.querySelector('#modalRoot .modal-sheet') && typeof window.closeModal === 'function') window.closeModal(); });
  await page.waitForTimeout(150);
}

function saveEvidence() {
  fs.writeFileSync(path.join(root, 'reports', 'open-10', 'matrix.json'), JSON.stringify(evidence, null, 1));
}

try {
  /* ==================== 1. 五个视口：新档 + 旧档迁移 ==================== */
  for (const [w, h] of VPS) {
    const key = w + 'x' + h;
    const { ctx, page, errs } = await newPage({ width: w, height: h });
    try {
      const startBox = await startGameEdge(page);
      const m = await page.evaluate(() => {
        const main = document.getElementById('appMain');
        const nav = document.getElementById('bottomNav');
        const navBtns = nav ? Array.from(nav.querySelectorAll('[data-nav]')) : [];
        const navRect = nav ? nav.getBoundingClientRect() : null;
        const dock = Array.from(document.querySelectorAll('#v10Dock [data-v10ui]')).map(el => {
          const r = el.getBoundingClientRect();
          return { id: el.getAttribute('data-v10ui') || '', w: Math.round(r.width), h: Math.round(r.height), visible: r.width > 0 && r.height > 0 };
        }).filter(x => x.visible);
        const themeBtn = document.getElementById('themeBtn');
        const themeRect = themeBtn ? themeBtn.getBoundingClientRect() : null;
        return {
          vw: window.innerWidth, vh: window.innerHeight,
          wm: window.state && state.worldMonths, age: window.state && state.ageMonths,
          docScrollW: document.documentElement.scrollWidth, mainScrollW: main ? main.scrollWidth : 0, mainClientW: main ? main.clientWidth : 0,
          navCount: navBtns.length, navIds: navBtns.map(b => b.getAttribute('data-nav')),
          navBottom: navRect ? Math.round(navRect.bottom) : -1,
          dock, themeBtnSize: themeRect ? Math.round(Math.min(themeRect.width, themeRect.height)) : 0,
          bodyText: (main ? main.innerText : '').replace(/\s+/g, ' ').slice(0, 60),
          live: !!(window.state && state.created && state.v10Story && state.v10Story.mode === 'free')
        };
      });
      const hit = {};
      try {
        const ob = await page.locator('[data-v10ui="overview"]').first().boundingBox();
        await page.mouse.click(ob.x + 3, ob.y + ob.height / 2);
        await page.waitForSelector('#modalRoot .modal-sheet', { timeout: 4000 });
        hit.overviewEdge = true;
        await closeAnyModal(page);
      } catch (err) { hit.overviewEdge = false; hit.error = String(err && err.message || err).slice(0, 160); }
      await page.screenshot({ path: path.join(shotDir, 'home-' + key + '.png') });

      // 旧档：去掉 v10 各模块字段（模拟 3.x / 10 以前旧档），写回 localStorage 后刷新
      const oldText = await page.evaluate(() => {
        const s = JSON.parse(JSON.stringify(window.state));
        Object.keys(s).forEach(k => { if (/^(v10|__open|open0)/i.test(k) || k.charCodeAt(0) === 123) delete s[k]; });
        s.version = 3;
        return JSON.stringify(s);
      });
      // 用 addInitScript 在下次启动脚本读取存档前写入旧档（避免 beforeunload 的自动保存把旧档覆盖回去）
      await page.addInitScript((txt) => {
        try {
          let best = '', bestLen = -1;
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i), v = localStorage.getItem(k) || '';
            if (v.indexOf('"created":true') >= 0 && v.length > bestLen) { best = k; bestLen = v.length; }
          }
          if (best) localStorage.setItem(best, txt);
        } catch (_) {}
      }, oldText);
      await page.reload({ waitUntil: 'load' });
      await page.waitForSelector('#v10Dock [data-v10ui="overview"]', { timeout: 15000 });
      await page.waitForTimeout(300);
      const old = await page.evaluate(() => {
        const main = document.getElementById('appMain');
        return {
          created: !!(window.state && state.created), wm: state.worldMonths, age: state.ageMonths,
          hasCore: !!state.v10Core, mode: state.v10Story && state.v10Story.mode, theme: document.documentElement.getAttribute('data-v10-theme'),
          docScrollW: document.documentElement.scrollWidth, vw: window.innerWidth,
          mainScrollW: main ? main.scrollWidth : 0, mainClientW: main ? main.clientWidth : 0,
          navCount: document.querySelectorAll('#bottomNav [data-nav]').length
        };
      });
      await page.screenshot({ path: path.join(shotDir, 'old-' + key + '.png') });

      evidence.viewports[key] = { startBox: startBox && { w: Math.round(startBox.width), h: Math.round(startBox.height) }, newGame: m, edge: hit, oldSave: old, errors: errs.slice(0, 3) };
      rep.assert(m.docScrollW <= m.vw + 1 && m.mainScrollW <= m.mainClientW + 1, key + ' 新档无横向溢出', { doc: m.docScrollW, vw: m.vw });
      rep.assert(m.navCount >= 1 && m.navCount <= 4 && m.navBottom <= m.vh + 1, key + ' 底部页签 1–4 个（0 岁按规则逐步解锁）且不出屏', { navIds: m.navIds, bottom: m.navBottom, vh: m.vh });
      rep.assert(m.live && m.dock.length > 0 && m.dock.every(d => d.h >= 40) && m.themeBtnSize >= 40, key + ' 新档自由人生 + 操作按钮可命中（≥40px）', { dock: m.dock.slice(0, 4), theme: m.themeBtnSize });
      rep.assert(hit.overviewEdge === true, key + ' 点击「玩法总览」按钮左侧边缘 3px 仍能打开面板', hit);
      rep.assert(old.created && old.hasCore && old.mode === 'free' && old.wm === m.wm && old.age === m.age && old.docScrollW <= old.vw + 1,
        key + ' 旧档（无 v10 字段）刷新后自动迁移为自由人生且版面不溢出', old);
      rep.assert(errs.length === 0, key + ' 全流程无未捕获脚本错误', errs.slice(0, 3));
    } catch (err) {
      rep.assert(false, key + ' 视口测试执行异常：' + String(err && err.message || err).slice(0, 200));
    } finally {
      try { await ctx.close(); } catch (_) {}
    }
    saveEvidence();
  }

  /* ==================== 2. 三主题（390×844） ==================== */
  {
    const { ctx, page, errs } = await newPage({ width: 390, height: 844 });
    try {
      await startGameEdge(page);
      const themeInfo = {};
      for (const id of ['ink', 'star', 'crimson']) {
        await page.evaluate(t => { window.V10UI.applyTheme(t, window.state, true); }, id);
        await page.waitForTimeout(220);
        themeInfo[id] = await page.evaluate(() => ({
          attr: document.documentElement.getAttribute('data-v10-theme'),
          cls: document.body.className,
          bg: getComputedStyle(document.body).backgroundColor,
          saved: window.state.v10Core && window.state.v10Core.settings && window.state.v10Core.settings.theme,
          overflow: document.documentElement.scrollWidth - window.innerWidth
        }));
        await page.screenshot({ path: path.join(shotDir, 'theme-' + id + '.png') });
      }
      const bgs = ['ink', 'star', 'crimson'].map(id => themeInfo[id].bg);
      const okAll = ['ink', 'star', 'crimson'].every(id => themeInfo[id].attr === id && themeInfo[id].cls.indexOf('v10-theme-' + id) >= 0 && themeInfo[id].saved === id && themeInfo[id].overflow <= 1);
      rep.assert(okAll && new Set(bgs).size === 3, '三主题（水墨/星河/赤月）都能切换、写入存档且背景不同、无溢出', themeInfo);
      await page.evaluate(() => { window.V10UI.applyTheme('ink', window.state, true); });
      await page.waitForTimeout(120);
      await page.locator('#themeBtn').first().click();
      await page.waitForTimeout(200);
      const afterClick = await page.evaluate(() => document.documentElement.getAttribute('data-v10-theme'));
      rep.assert(afterClick === 'star', '点击右上角主题按钮可从水墨切到星河', afterClick);
      evidence.themes = { themeInfo, afterClick, errors: errs.slice(0, 3) };
    } catch (err) {
      rep.assert(false, '主题测试执行异常：' + String(err && err.message || err).slice(0, 200));
    } finally { try { await ctx.close(); } catch (_) {} }
    saveEvidence();
  }

  /* ==================== 3. 键盘 ==================== */
  {
    const { ctx, page, errs } = await newPage({ width: 390, height: 844 });
    try {
      await startGameEdge(page);
      await page.evaluate(() => { window.V10UI.applyTheme('ink', window.state, true); const b = document.getElementById('themeBtn'); if (b) b.focus(); });
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      const k1 = await page.evaluate(() => ({ theme: document.documentElement.getAttribute('data-v10-theme'), active: document.activeElement && document.activeElement.id }));
      await page.keyboard.press('Tab');
      await page.waitForTimeout(80);
      const k2 = await page.evaluate(() => {
        const a = document.activeElement;
        return { tag: a && a.tagName, id: a && a.id, cls: a && String(a.className || '').slice(0, 40), focused: !!(a && a !== document.body), outline: a ? getComputedStyle(a).outlineStyle : '' };
      });
      rep.assert(k1.theme === 'star', '键盘 Enter 可激活主题按钮（水墨→星河）', k1);
      rep.assert(k2.focused, '键盘 Tab 可把焦点移到下一个可聚焦控件', k2);
      evidence.keyboard = { k1, k2, errors: errs.slice(0, 3) };
    } catch (err) {
      rep.assert(false, '键盘测试执行异常：' + String(err && err.message || err).slice(0, 200));
    } finally { try { await ctx.close(); } catch (_) {} }
    saveEvidence();
  }

  /* ==================== 4. 触摸滑动（hasTouch + CDP） ==================== */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block', hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    try {
      await page.goto(URL, { waitUntil: 'load' });
      await page.waitForSelector('#startGame', { timeout: 20000 });
      await page.tap('#startGame');
      await page.waitForFunction(() => window.state && window.state.created, null, { timeout: 15000 });
      await page.waitForTimeout(350);
      const target = await page.evaluate(() => {
        const main = document.getElementById('appMain');
        const mainScrollable = main && main.scrollHeight > main.clientHeight + 8;
        return { mainScrollable, sh: main ? main.scrollHeight : 0, ch: main ? main.clientHeight : 0 };
      });
      let scrollBefore = 0, scrollAfter = 0, where = 'appMain';
      if (!target.mainScrollable) {
        const ob = await page.locator('[data-v10ui="overview"]').first().boundingBox();
        await page.touchscreen.tap(ob.x + ob.width / 2, ob.y + ob.height / 2);
        await page.waitForSelector('#modalRoot .modal-sheet', { timeout: 4000 });
        await page.waitForTimeout(250);
        where = 'modalBody';
      }
      const cdp = await ctx.newCDPSession(page);
      scrollBefore = await page.evaluate(w => { const el = w === 'modalBody' ? document.querySelector('#modalRoot .modal-body') : document.getElementById('appMain'); return el ? el.scrollTop : -1; }, where);
      const x = 195, y0 = 520, y1 = 210;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
      for (let i = 1; i <= 6; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * i / 6 }] });
        await page.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(450);
      scrollAfter = await page.evaluate(w => { const el = w === 'modalBody' ? document.querySelector('#modalRoot .modal-body') : document.getElementById('appMain'); return el ? el.scrollTop : -1; }, where);
      rep.assert(target.mainScrollable || where === 'modalBody', '触摸模式能进入页面（0 岁首屏或总览弹层可滚动）', target);
      rep.assert(scrollAfter > scrollBefore + 10, '手指上滑可滚动内容（' + where + ' scrollTop 增大）', { scrollBefore, scrollAfter, where });
      evidence.swipe = { target, where, scrollBefore, scrollAfter, errors: errs.slice(0, 3) };
    } catch (err) {
      rep.assert(false, '滑动测试执行异常：' + String(err && err.message || err).slice(0, 200));
    } finally { try { await ctx.close(); } catch (_) {} }
    saveEvidence();
  }

  /* ==================== 5. 刷新后恢复 ==================== */
  {
    const { ctx, page, errs } = await newPage({ width: 390, height: 844 });
    try {
      await startGameEdge(page);
      const before = await page.evaluate(() => {
        for (let i = 0; i < 4; i++) window.V55Clock.advance(window.state, 1, '刷新测试');
        window.saveState();
        return { wm: state.worldMonths, age: state.ageMonths, stones: state.stones, mode: state.v10Story && state.v10Story.mode };
      });
      await page.reload({ waitUntil: 'load' });
      await page.waitForSelector('#v10Dock [data-v10ui="overview"]', { timeout: 15000 });
      await page.waitForTimeout(300);
      const after = await page.evaluate(() => ({ wm: state.worldMonths, age: state.ageMonths, stones: state.stones, mode: state.v10Story && state.v10Story.mode, created: !!state.created }));
      rep.assert(after.created && after.wm === before.wm && after.age === before.age && after.stones === before.stones && after.mode === before.mode,
        '刷新页面后世界月/年龄/灵石/人生模式与刷新前一致（不重复结算）', { before, after });
      rep.assert(errs.length === 0, '刷新无未捕获脚本错误', errs.slice(0, 3));
      evidence.refresh = { before, after, errors: errs.slice(0, 3) };
    } catch (err) {
      rep.assert(false, '刷新测试执行异常：' + String(err && err.message || err).slice(0, 200));
    } finally { try { await ctx.close(); } catch (_) {} }
    saveEvidence();
  }

  /* ==================== 6. 离线 + 旧缓存升级（允许 Service Worker 的独立上下文） ==================== */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'allow' });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    try {
      await page.addInitScript(() => {
        try {
          caches.open('chenyuan-v99-9.9.9-legacy').then(c => c.put('./index.html', new Response('<!DOCTYPE html><html><body>旧缓存</body></html>', { headers: { 'Content-Type': 'text/html' } })));
        } catch (_) {}
      });
      await page.goto(URL, { waitUntil: 'load' });
      await page.waitForSelector('#startGame', { timeout: 20000 });
      const swReady = await page.evaluate(async () => {
        try {
          const reg = await navigator.serviceWorker.ready;
          for (let i = 0; i < 60 && !navigator.serviceWorker.controller; i++) await new Promise(r => setTimeout(r, 150));
          return { active: !!(reg && reg.active), controller: !!navigator.serviceWorker.controller };
        } catch (err) { return { error: String(err && err.message || err) }; }
      });
      let cacheKeys = [];
      for (let i = 0; i < 40; i++) {
        cacheKeys = await page.evaluate(() => caches.keys());
        if (!cacheKeys.some(k => k.indexOf('legacy') >= 0)) break;
        await page.waitForTimeout(200);
      }
      const legacyGone = !cacheKeys.some(k => k.indexOf('legacy') >= 0);
      const curCache = cacheKeys.find(k => k.indexOf('chenyuan-') === 0) || '';
      rep.assert(!!swReady.active && !!swReady.controller, 'Service Worker 安装并接管页面', swReady);
      rep.assert(legacyGone && curCache.indexOf('chenyuan-v101-10.1.0') === 0, '旧缓存 chenyuan-v99-9.9.9-legacy 在激活时被清理，现役缓存名已升级为 10.1.0', cacheKeys);

      await page.tap('#startGame').catch(() => page.click('#startGame'));
      await page.waitForFunction(() => window.state && window.state.created, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      const before = await page.evaluate(() => {
        for (let i = 0; i < 3; i++) window.V55Clock.advance(window.state, 1, '离线测试');
        window.saveState();
        return { wm: state.worldMonths, age: state.ageMonths, stones: state.stones };
      });
      await page.waitForTimeout(500);
      await ctx.setOffline(true);
      let offlineErr = '';
      try { await page.reload({ waitUntil: 'load', timeout: 20000 }); } catch (err) { offlineErr = String(err && err.message || err).slice(0, 200); }
      await page.waitForTimeout(600);
      const offline = await page.evaluate(() => ({
        title: document.title,
        hasApp: !!document.getElementById('bottomNav') || !!document.getElementById('v10Dock') || !!document.getElementById('startGame'),
        created: !!(window.state && window.state.created), wm: window.state && state.worldMonths, age: window.state && state.ageMonths, stones: window.state && state.stones
      })).catch(err => ({ evalError: String(err && err.message || err) }));
      await ctx.setOffline(false);
      rep.assert(!offlineErr && offline.hasApp && offline.created && offline.wm === before.wm && offline.age === before.age,
        '断网后刷新仍能从缓存打开游戏并恢复存档（世界月/年龄一致）', { offlineErr, before, offline });
      evidence.cache = { swReady, cacheKeys, curCache, legacyGone };
      evidence.offline = { before, offlineErr, offline, errors: errs.slice(0, 3) };
    } catch (err) {
      try { await ctx.setOffline(false); } catch (_) {}
      rep.assert(false, '离线/缓存测试执行异常：' + String(err && err.message || err).slice(0, 200));
      evidence.cache = evidence.cache || {};
      evidence.cache.fatal = String(err && err.stack || err).slice(0, 500);
    } finally { try { await ctx.close(); } catch (_) {} }
    saveEvidence();
  }
} finally {
  saveEvidence();
  await game.close();
  rep.finish();
  process.exit(process.exitCode || 0);
}
