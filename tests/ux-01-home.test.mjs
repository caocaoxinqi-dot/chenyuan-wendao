import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.join(root, 'reports', 'ux', '01-home');
fs.mkdirSync(reportDir, { recursive: true });
const rawReporter = makeReporter('UX01Home');
const checks = [];
const pageErrors = [];

function check(ok, message, extra){
  rawReporter.assert(!!ok, message, extra);
  checks.push({ ok:!!ok, message, extra:extra === undefined ? null : extra });
}

function source(rel){
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

async function settle(page, ms = 80){
  await page.waitForTimeout(ms);
}

async function waitHome(page){
  await page.waitForSelector('#v10HomeLayout', { timeout:10000 });
  await settle(page);
}

async function clearCurtain(page){
  const skip = page.locator('[data-v10ui="fxSkip"]');
  if(await skip.count()) await skip.first().click();
  await page.waitForFunction(() => !document.getElementById('v10Curtain'), null, { timeout:5000 }).catch(() => {});
  await settle(page, 40);
}

async function waitToasts(page){
  await page.waitForFunction(() => !document.querySelector('#toastBox .toast'), null, { timeout:5000 }).catch(() => {});
  await settle(page, 40);
}

async function closeModal(page){
  await page.evaluate(() => {
    try { if(typeof closeModal === 'function') closeModal(); } catch(_){}
  });
  await settle(page, 40);
}

async function closeGame(game){
  try { await Promise.race([game.ctx.close(), settle(game.page, 1200)]); } catch(_){}
  try { Promise.resolve(game.browser.close()).catch(() => {}); } catch(_){}
  try { game.srv.server.close(); } catch(_){}
}

check(source('version.js').includes('10.1.0') && source('version.js').includes('chenyuan-v101-10.1.0'), '发布版本升级到 10.1.0 / chenyuan-v101-10.1.0');
const uiSource = source('src/v10_ui.js');
const cssSource = source('src/styles/style-8-v10.css');
check((uiSource.match(/\bsetInterval\s*\(/g) || []).length === 1, '未新增全局 setInterval 定时器');
check(uiSource.includes("overview:'玩法总览'") && uiSource.includes("batch:'闭关过月'") && uiSource.includes("batchResult:'闭关小结'"), '统一面板标题映射已写入源码');
check(uiSource.includes('A.html(s, uxHelper(s))') && uiSource.includes('A.sync(s)'), 'actions.html 与 actions.sync 接口接线存在');
check(cssSource.includes('@media (min-width:1024px)') && cssSource.includes('body.v10-ux-home .v10-home-layout{display:grid;'), '两栏断点与命途页限定样式存在');
check(!/\bfetch\s*\(|XMLHttpRequest|WebSocket\s*\(/.test(uiSource), '本次公共层源码不新增网络请求');

const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;
const baseOrigin = new URL(game.srv.url).origin;
const externalRequests = [];
page.on('request', request => {
  const url = request.url();
  if(/^(data|blob):/.test(url)) return;
  try { if(new URL(url).origin !== baseOrigin) externalRequests.push(url); } catch(_){}
});

try {
  await startFresh(page);
  await waitHome(page);
  await clearCurtain(page);
  await waitToasts(page);

  const mobile = await page.evaluate(() => {
    const qs = selector => document.querySelector(selector);
    const qsa = selector => Array.from(document.querySelectorAll(selector));
    const rect = element => {
      if(!element) return null;
      const box = element.getBoundingClientRect();
      return { top:box.top, bottom:box.bottom, left:box.left, right:box.right, width:box.width, height:box.height };
    };
    const ids = ['v10NowBar', 'v10Dock', 'v10HomeDeck', 'v10HomeLayout', 'v10ActionsMount', 'v4ChoiceBox',
      'v10TravelFold', 'v10JournalFold', 'v10SagaFold', 'v10ProfileFold', 'v10AvatarFold'];
    const folds = qsa('#v10HomeLayout .v10-fold');
    return {
      brandSub:qs('#brandSub') ? qs('#brandSub').textContent : '',
      brandWhiteSpace:qs('#brandSub') ? getComputedStyle(qs('#brandSub')).whiteSpace : '',
      nowText:qs('#v10NowBar') ? qs('#v10NowBar').innerText : '',
      nowButtons:qsa('#v10NowBar button').length,
      oldNowLines:qsa('#v10NowBar .v10-nowbar-line').length,
      cultivateInNow:qsa('#v10NowBar [data-v10ui="cultivate"]').length,
      title:qs('.v6-scene-title') ? qs('.v6-scene-title').innerText.trim() : '',
      optionCount:qsa('#v4ChoiceBox .v4-choice').length,
      firstOption:rect(qs('#v4ChoiceBox .v4-choice')),
      rects:{
        now:rect(qs('#v10NowBar')), head:rect(qs('.v6-page-head')), scene:rect(qs('.v6-scene-card')),
        guide:rect(qs('.v10-choice-guide')), choices:rect(qs('#v4ChoiceBox')), dock:rect(qs('#v10Dock'))
      },
      statusDisplay:qs('.v10-status-card') ? getComputedStyle(qs('.v10-status-card')).display : '',
      profileOpen:qs('#v10ProfileFold') ? qs('#v10ProfileFold').open : null,
      deckInsideFold:!!(qs('#v10HomeDeck') && qs('#v10HomeDeck').closest('details')),
      deckOpps:qsa('#v10HomeDeck .v10-opps').length,
      deckMini:qsa('#v10HomeDeck .v10-mini-strip').length,
      deckActions:qsa('#v10HomeDeck .v10-hero-actions').length,
      travelGoal:qsa('#v10TravelFold .v53-goal-bar').length,
      journal:qs('#v10JournalFold') && qs('#v10JournalFold').tagName,
      avatarAction:qsa('#v10AvatarFold [data-v10ui="appearance"]').length,
      foldIds:folds.map(fold => fold.id),
      foldsOpen:folds.filter(fold => fold.open).length,
      dockParent:qs('#v10Dock') ? qs('#v10Dock').parentElement.id : '',
      dockPosition:qs('#v10Dock') ? getComputedStyle(qs('#v10Dock')).position : '',
      directShellDock:qsa('#appShell > #v10Dock').length,
      ids:Object.fromEntries(ids.map(id => [id, qsa('#' + id).length])),
      choiceHeights:qsa('#v4ChoiceBox .v4-choice').map(element => element.getBoundingClientRect().height),
      dockButtonHeights:qsa('#v10Dock button').map(element => element.getBoundingClientRect().height),
      overflow:document.documentElement.scrollWidth - window.innerWidth,
      atmosphere:{
        near:qs('.v10-range-near') ? getComputedStyle(qs('.v10-range-near')).display : '',
        mid:qs('.v10-range-mid') ? Number(getComputedStyle(qs('.v10-range-mid')).opacity) : -1
      }
    };
  });

  check(mobile.brandSub.split('·').length === 2 && / · /.test(mobile.brandSub), '#brandSub 只显示姓名与境界的一行身份摘要', mobile.brandSub);
  check(mobile.brandWhiteSpace === 'nowrap', '#brandSub 使用单行省略', mobile.brandWhiteSpace);
  check(mobile.nowButtons === 1 && mobile.oldNowLines === 0 && mobile.cultivateInNow === 0, '提示栏只保留一条行动提示，已移除此刻/下一步双行与吐纳按钮', mobile.nowText);
  check(mobile.nowText.includes('岁') || /[0-9]/.test(mobile.nowText), '提示栏仍包含年龄、地点、日期和行动提示', mobile.nowText);
  check(mobile.title.length > 1 && mobile.optionCount >= 2, '390×844 首屏可见故事标题与真实选项', { title:mobile.title, options:mobile.optionCount });
  check(mobile.firstOption && mobile.firstOption.top >= 0 && mobile.firstOption.bottom <= 844 && mobile.firstOption.height >= 44, '390×844 至少一个完整选项位于首屏', mobile.firstOption);
  check(mobile.rects.now.bottom <= mobile.rects.head.top && mobile.rects.head.bottom <= mobile.rects.scene.top && mobile.rects.scene.bottom <= mobile.rects.guide.top && mobile.rects.guide.bottom <= mobile.rects.choices.top,
    '手机首页顺序为提示、标题、正文、如何选择、选项', mobile.rects);
  check(mobile.choiceHeights.every(height => height >= 44) && mobile.dockButtonHeights.every(height => height >= 44), '选项与常用操作触控高度不低于 44px');
  check(mobile.statusDisplay === 'none', '手机首屏隐藏重复的角色状态大卡', mobile.statusDisplay);
  check(mobile.profileOpen === false && mobile.deckInsideFold && mobile.deckOpps === 0 && mobile.deckMini === 0 && mobile.deckActions === 0,
    '完整角色卡折叠收纳，首页无第二份机缘列表、入口横条和重复动作按钮');
  check(mobile.travelGoal === 1 && mobile.journal === 'DETAILS' && mobile.avatarAction === 1, '山河历法、命途手札与法相均保留原入口');
  check(mobile.foldsOpen === 0 && ['v10TravelFold', 'v10JournalFold', 'v10SagaFold', 'v10ProfileFold', 'v10AvatarFold'].every(id => mobile.foldIds.includes(id)),
    '五类次要资料默认折叠且 ID 完整', mobile.foldIds);
  check(mobile.dockParent === 'v10ActionsMount' && mobile.dockPosition === 'static' && mobile.directShellDock === 0,
    '常用操作位于页面内挂载点，旧悬浮坞已移除', { parent:mobile.dockParent, position:mobile.dockPosition });
  check(Object.values(mobile.ids).every(count => count === 1), '首屏每个公共 ID 仅有一份', mobile.ids);
  check(mobile.overflow <= 1, '390×844 无横向溢出', mobile.overflow);
  check(mobile.atmosphere.near === 'none' && mobile.atmosphere.mid <= 0.14, '命途页弱化重复山形，保留水墨氛围', mobile.atmosphere);

  const reach = await page.evaluate(async () => {
    const options = Array.from(document.querySelectorAll('#v4ChoiceBox .v4-choice'));
    const results = [];
    for(const option of options){
      option.scrollIntoView({ block:'center' });
      await new Promise(resolve => setTimeout(resolve, 20));
      const box = option.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + Math.min(box.height / 2, 30));
      results.push({
        top:box.top, bottom:box.bottom,
        visible:box.top >= 0 && box.bottom <= window.innerHeight,
        hit:!!(hit && (hit === option || option.contains(hit)))
      });
    }
    const main = document.getElementById('appMain');
    if(main) main.scrollTop = 0;
    window.scrollTo(0, 0);
    return results;
  });
  check(reach.length === mobile.optionCount && reach.every(item => item.visible && item.hit), '手机端所有选项均可滚动到完整且可命中的位置', reach);
  await settle(page, 40);

  await page.screenshot({ path:path.join(reportDir, '01-birth-390x844-ink.png') });

  const themePairs = [];
  for(const theme of ['ink', 'star', 'crimson']){
    await page.evaluate(name => {
      V10UI.applyTheme(name, state, true);
      V10UI.refresh();
    }, theme);
    await settle(page, 60);
    const contrast = await page.evaluate(() => {
      const parse = value => {
        const text = String(value || '').trim();
        if(text.startsWith('#')){
          const hex = text.length === 4 ? text.slice(1).split('').map(ch => ch + ch).join('') : text.slice(1, 7);
          return [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16));
        }
        const match = text.match(/rgba?\(([^)]+)\)/i);
        if(!match) return [0, 0, 0, 0];
        const parts = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
        return [parts[0], parts[1], parts[2], parts.length > 3 && Number.isFinite(parts[3]) ? parts[3] : 1];
      };
      const blend = (foreground, background) => {
        const alpha = foreground.length > 3 ? foreground[3] : 1;
        return [0, 1, 2].map(index => foreground[index] * alpha + background[index] * (1 - alpha));
      };
      const luminance = rgb => {
        const values = rgb.slice(0, 3).map(value => {
          const normalized = value / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : Math.pow((normalized + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
      };
      const ratio = (foreground, background) => {
        const first = luminance(foreground);
        const second = luminance(background);
        return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
      };
      const elementRatio = (foregroundElement, backgroundElement) => {
        const foreground = parse(getComputedStyle(foregroundElement).color);
        const background = parse(getComputedStyle(backgroundElement || foregroundElement).backgroundColor);
        return ratio(blend(foreground, background), background);
      };
      const css = getComputedStyle(document.documentElement);
      const token = name => parse(css.getPropertyValue(name));
      const nowbar = document.querySelector('#v10NowBar');
      const hint = document.querySelector('.v10-nowbar-hint');
      const choice = document.querySelector('#v4ChoiceBox .v4-choice:not(.primary-choice)');
      const choiceLabel = choice ? choice.querySelector('.v4-choice-label') : null;
      const guide = document.querySelector('.v10-choice-guide p');
      const dock = document.querySelector('#v10Dock');
      const actionButtons = dock ? [...dock.querySelectorAll('.v10-dock-btn')] : [];
      const dockPrimary = actionButtons[0] || (dock ? dock.querySelector('.v10-dock-main') : null);
      const dockSmall = dockPrimary ? (dockPrimary.querySelector('.cyux-action-title, small') || dockPrimary) : null;
      const dockRegular = actionButtons[1] || (dock ? dock.querySelector('.v10-dock-btn:not(.v10-dock-main)') : null);
      const dockRegularSmall = dockRegular ? (dockRegular.querySelector('.cyux-action-sub, small') || dockRegular) : null;
      return {
        nowbar:elementRatio(hint, nowbar),
        choice:elementRatio(choiceLabel, choice),
        guide:ratio(token('--v10-ink-2'), token('--v10-bg')),
        modalTokens:ratio(token('--v10-ink'), token('--v10-surface')),
        mutedSurface:ratio(token('--v10-muted'), token('--v10-surface')),
        dockRegular:elementRatio(dockRegular, dockRegular),
        dockRegularSmall:elementRatio(dockRegularSmall, dockRegular),
        dockPrimary:elementRatio(dockPrimary, dockPrimary),
        dockPrimarySmall:elementRatio(dockSmall, dockPrimary)
      };
    });
    themePairs.push({ theme, contrast });
    check(await page.getAttribute('html', 'data-v10-theme') === theme, `主题 ${theme} 可切换并应用`, theme);
    check(Object.values(contrast).every(value => value >= 4.5), `主题 ${theme} 的首页关键文字对比度不低于 4.5`, contrast);
    await page.screenshot({ path:path.join(reportDir, `02-theme-${theme}-390x844.png`) });
  }
  await page.evaluate(() => { V10UI.applyTheme('ink', state, true); V10UI.refresh(); });
  await settle(page);

  await page.setViewportSize({ width:1440, height:900 });
  await page.evaluate(() => { const main = document.getElementById('appMain'); if(main) main.scrollTop = 0; V10UI.refresh(); });
  await settle(page);
  const desktop = await page.evaluate(() => {
    const rect = selector => {
      const element = typeof selector === 'string' ? document.querySelector(selector) : selector;
      if(!element) return null;
      const box = element.getBoundingClientRect();
      return { top:box.top, bottom:box.bottom, left:box.left, right:box.right, width:box.width, height:box.height };
    };
    const mainColumn = rect('.v10-home-main');
    const aside = rect('.v10-home-aside');
    const dock = rect('#v10Dock');
    const status = rect('.v10-status-card');
    return {
      shell:rect('#appShell'), mainColumn, aside, dock, status,
      layoutDisplay:getComputedStyle(document.querySelector('#v10HomeLayout')).display,
      dockInAside:!!(document.querySelector('#v10Dock').closest('.v10-home-aside')),
      firstOption:rect('#v4ChoiceBox .v4-choice'),
      overflow:document.documentElement.scrollWidth - window.innerWidth
    };
  });
  check(desktop.layoutDisplay === 'grid', '1440×900 命途布局启用双栏网格', desktop.layoutDisplay);
  check(desktop.mainColumn.width >= 600 && desktop.mainColumn.width <= 680, '1440×900 主栏宽度在 600–680px', desktop.mainColumn);
  check(desktop.aside.width >= 280 && desktop.aside.width <= 340, '1440×900 侧栏宽度在 280–340px', desktop.aside);
  check(desktop.aside.left >= desktop.mainColumn.right + 20, '1440×900 主栏与侧栏实际并排', { main:desktop.mainColumn, aside:desktop.aside });
  check(desktop.dockInAside && desktop.dock.left >= desktop.aside.left && desktop.dock.right <= desktop.aside.right, '1440×900 常用操作位于侧栏内', desktop.dock);
  check(desktop.dock.top >= desktop.status.bottom, '桌面侧栏顺序为角色状态、常用操作、可展开资料', { status:desktop.status, dock:desktop.dock });
  check(desktop.firstOption && desktop.firstOption.bottom <= 900, '1440×900 选项仍在首屏可读区', desktop.firstOption);
  check(desktop.overflow <= 1, '1440×900 无横向溢出', desktop.overflow);
  await page.screenshot({ path:path.join(reportDir, '03-home-1440x900.png') });

  await page.setViewportSize({ width:1024, height:768 });
  await page.evaluate(() => V10UI.refresh());
  await settle(page, 50);
  const edge = await page.evaluate(() => {
    const box = selector => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { left:rect.left, right:rect.right, width:rect.width };
    };
    return { main:box('.v10-home-main'), aside:box('.v10-home-aside'), display:getComputedStyle(document.querySelector('#v10HomeLayout')).display };
  });
  check(edge.display === 'grid' && edge.aside.left > edge.main.right && edge.main.width >= 600 && edge.aside.width >= 280,
    '1024px 临界宽度仍为双栏且列宽保持在约束内', edge);

  await page.setViewportSize({ width:1023, height:768 });
  await page.evaluate(() => V10UI.refresh());
  await settle(page, 50);
  const belowEdge = await page.evaluate(() => {
    const main = document.querySelector('.v10-home-main').getBoundingClientRect();
    const aside = document.querySelector('.v10-home-aside').getBoundingClientRect();
    return { display:getComputedStyle(document.querySelector('#v10HomeLayout')).display, mainBottom:main.bottom, asideTop:aside.top };
  });
  check(belowEdge.display === 'block' && belowEdge.asideTop >= belowEdge.mainBottom, '1023px 及以下回到自然滚动单栏', belowEdge);

  await page.setViewportSize({ width:390, height:844 });
  await page.evaluate(() => V10UI.refresh());
  await settle(page, 50);
  await page.locator('#v10TravelFold > summary').click();
  await page.locator('#v10ProfileFold > summary').click();
  const opened = await page.evaluate(() => ({
    travel:document.getElementById('v10TravelFold').open,
    profile:document.getElementById('v10ProfileFold').open
  }));
  check(opened.travel && opened.profile, '用户可以展开山河历法与角色详细属性', opened);

  const beforeGuard = await page.evaluate(() => {
    const main = document.getElementById('appMain');
    main.scrollTop = 180;
    const button = document.querySelector('#v4ChoiceBox .v4-choice');
    button.focus({ preventScroll:true });
    return { scroll:main.scrollTop };
  });
  const guardState = () => page.evaluate(() => {
    const main = document.getElementById('appMain');
    const active = document.activeElement;
    return {
      scroll:main.scrollTop,
      focusV4:active ? active.getAttribute('data-v4') : '',
      travel:document.getElementById('v10TravelFold') ? document.getElementById('v10TravelFold').open : null,
      profile:document.getElementById('v10ProfileFold') ? document.getElementById('v10ProfileFold').open : null,
      ids:['v10NowBar', 'v10Dock', 'v10HomeDeck', 'v10HomeLayout', 'v10ActionsMount'].map(id => document.querySelectorAll('#' + id).length)
    };
  });
  await page.evaluate(() => V10UI.refresh());
  let guarded = await guardState();
  check(Math.abs(guarded.scroll - beforeGuard.scroll) <= 1 && guarded.focusV4 === 'chooseScene' && guarded.travel && guarded.profile && guarded.ids.every(count => count === 1),
    'V10UI.refresh 保留滚动、焦点、展开状态且无重复节点', guarded);
  await page.evaluate(() => V5Kernel.emit('renderRestore'));
  guarded = await guardState();
  check(Math.abs(guarded.scroll - beforeGuard.scroll) <= 1 && guarded.focusV4 === 'chooseScene' && guarded.travel && guarded.profile && guarded.ids.every(count => count === 1),
    'renderRestore 重复触发后仍保留滚动、焦点与展开状态', guarded);
  await page.evaluate(() => renderGame());
  await settle(page, 100);
  guarded = await guardState();
  check(Math.abs(guarded.scroll - beforeGuard.scroll) <= 1 && guarded.focusV4 === 'chooseScene' && guarded.travel && guarded.profile && guarded.ids.every(count => count === 1),
    '完整 renderGame 后仍保留命途页的滚动、焦点与展开状态', guarded);

  await page.locator('#v10TravelFold > summary').click();
  await page.evaluate(() => V10UI.refresh());
  await settle(page, 60);
  const afterFold = await page.evaluate(() => ({
    travel:document.getElementById('v10TravelFold').open,
    profile:document.getElementById('v10ProfileFold').open,
    focusFold:document.activeElement && document.activeElement.closest('details') ? document.activeElement.closest('details').id : ''
  }));
  check(!afterFold.travel && afterFold.profile && afterFold.focusFold === 'v10TravelFold', '折叠开关状态和 summary 焦点可跨刷新保持', afterFold);

  await page.setViewportSize({ width:1440, height:900 });
  await page.evaluate(() => { const main = document.getElementById('appMain'); if(main) main.scrollTop = 0; V10UI.refresh(); });
  await settle(page, 60);
  await page.screenshot({ path:path.join(reportDir, '04-home-expanded-1440x900.png') });

  await page.evaluate(() => { V55Story.unlockTab(state, 'cult', 'UX01 切页验证'); renderGame(); });
  await settle(page, 100);
  await page.locator('#bottomNav [data-nav="cult"]').click();
  await settle(page, 140);
  const otherPage = await page.evaluate(() => {
    const shell = document.getElementById('appShell');
    const main = document.getElementById('appMain');
    return {
      uxClasses:document.body.classList.contains('v10-ux-home') || document.body.classList.contains('v10-ux-result'),
      shellWidth:shell ? shell.getBoundingClientRect().width : -1,
      mainWidth:main ? main.getBoundingClientRect().width : -1,
      mainMax:main ? getComputedStyle(main).maxWidth : '',
      dock:document.querySelectorAll('#v10Dock').length
    };
  });
  check(!otherPage.uxClasses && otherPage.mainWidth <= 640.5 && otherPage.shellWidth <= 760.5 && otherPage.dock === 0,
    '非命途页面不被拉宽，也不残留命途页样式或旧悬坞', otherPage);
  await page.screenshot({ path:path.join(reportDir, '05-other-page-1440x900.png') });

  await page.locator('#bottomNav [data-nav="mingtu"]').click();
  await settle(page, 140);
  await page.setViewportSize({ width:390, height:844 });
  await page.evaluate(() => V10UI.refresh());
  await settle(page, 60);
  const enabledChoice = page.locator('#v4ChoiceBox .v4-choice:not([disabled])').first();
  await enabledChoice.click();
  await page.waitForSelector('[data-page="mingtu-result"]', { timeout:10000 });
  await waitHome(page);
  await waitToasts(page);

  const result = await page.evaluate(() => {
    const rect = selector => {
      const element = document.querySelector(selector);
      if(!element) return null;
      const box = element.getBoundingClientRect();
      return { top:box.top, bottom:box.bottom, left:box.left, right:box.right, width:box.width, height:box.height };
    };
    const scene = document.querySelector('.v10-result-scene');
    const children = scene ? Array.from(scene.children).map(element => ({
      className:element.className, top:element.getBoundingClientRect().top
    })) : [];
    const dock = document.getElementById('v10Dock');
    return {
      page:document.querySelector('[data-page="mingtu-result"]') ? 'mingtu-result' : '',
      changeText:document.querySelector('.v6-change-box') ? document.querySelector('.v6-change-box').innerText : '',
      change:rect('.v6-change-box'), actions:rect('.v4-result-actions'), prose:rect('.v10-result-scene > .v4-prose'),
      continueButton:rect('.v4-result-actions .btn.primary'),
      children, ids:['v10NowBar', 'v10Dock', 'v10ActionsMount', 'v4ChoiceBox'].map(id => [id, document.querySelectorAll('#' + id).length]),
      dockParent:dock ? dock.parentElement.id : '',
      dockPosition:dock ? getComputedStyle(dock).position : '',
      overflow:document.documentElement.scrollWidth - window.innerWidth
    };
  });
  check(result.page === 'mingtu-result' && result.changeText.length > 0, '选择后进入结果页并展示实际变化或无变化说明', result.changeText);
  // 01 号结算页新契约：先让玩家看到实际变化，再读后果正文，最后才决定继续或离开；
  // 旧 UX-01 要求“继续按钮压到正文前”已与 01 的单一摘要/回退自由行动冲突，保留顺序保护但改查新顺序。
  check(result.change && result.actions && result.prose && result.change.top < result.prose.top && result.prose.top < result.actions.top,
    '结果页按实际变化、正文、继续操作的顺序呈现', { change:result.change, actions:result.actions, prose:result.prose });
  check(result.continueButton && result.continueButton.top >= 0 && result.continueButton.bottom <= 844 && result.continueButton.height >= 44,
    '结果页继续按钮首屏完整可见且可触控', result.continueButton);
  check(result.dockParent === 'v10ActionsMount' && result.dockPosition === 'static', '结果页常用操作挂在结果之后且不悬浮', result.dockParent);
  check(result.ids.every(pair => pair[0] === 'v4ChoiceBox' ? pair[1] === 0 : pair[1] === 1), '结果页无重复锚点、提示栏与操作坞', result.ids);
  check(result.overflow <= 1, '结果页 390×844 无横向溢出', result.overflow);
  await page.screenshot({ path:path.join(reportDir, '06-result-390x844.png') });

  const resultThemes = [];
  for(const theme of ['ink', 'star', 'crimson']){
    await page.evaluate(name => { V10UI.applyTheme(name, state, true); V10UI.refresh(); }, theme);
    await settle(page, 50);
    const ratio = await page.evaluate(() => {
      const parse = value => {
        const match = String(value || '').match(/rgba?\(([^)]+)\)/i);
        if(!match) return [0, 0, 0];
        return match[1].split(/[,\s/]+/).filter(Boolean).slice(0, 3).map(Number);
      };
      const luminance = rgb => {
        const values = rgb.map(value => {
          const normalized = value / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : Math.pow((normalized + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
      };
      const label = document.querySelector('.v6-change-label');
      const box = document.querySelector('.v6-change-box');
      const fore = luminance(parse(getComputedStyle(label).color));
      const back = luminance(parse(getComputedStyle(box).backgroundColor));
      return (Math.max(fore, back) + 0.05) / (Math.min(fore, back) + 0.05);
    });
    resultThemes.push({ theme, ratio });
    check(ratio >= 4.5, `结果页 ${theme} 主题的变化标题对比度不低于 4.5`, ratio);
  }
  await page.evaluate(() => { V10UI.applyTheme('ink', state, true); V10UI.refresh(); });
  await settle(page, 60);

  await page.setViewportSize({ width:1440, height:900 });
  await page.evaluate(() => { const main = document.getElementById('appMain'); if(main) main.scrollTop = 0; V10UI.refresh(); });
  await settle(page, 60);
  const resultDesktop = await page.evaluate(() => {
    const main = document.querySelector('.v10-home-main').getBoundingClientRect();
    const aside = document.querySelector('.v10-home-aside').getBoundingClientRect();
    return { mainWidth:main.width, asideWidth:aside.width, sideBySide:aside.left > main.right };
  });
  check(resultDesktop.sideBySide && resultDesktop.mainWidth >= 600 && resultDesktop.asideWidth >= 280, '1440×900 结果页同样使用双栏', resultDesktop);
  await page.screenshot({ path:path.join(reportDir, '07-result-1440x900.png') });
  await page.setViewportSize({ width:390, height:844 });
  await page.evaluate(() => { const main = document.getElementById('appMain'); if(main) main.scrollTop = 0; V10UI.refresh(); });
  await settle(page, 60);

  const panelChecks = [];
  for(const panel of ['batch', 'overview', 'batch']){
    const trigger = page.locator(`#v10Dock [data-v10ui="${panel}"]`).first();
    await trigger.click();
    await page.waitForSelector('#modalRoot .modal-sheet .modal-head h2', { timeout:5000 });
    const title = await page.locator('#modalRoot .modal-head h2').innerText();
    panelChecks.push({ panel, title, docks:await page.locator('#v10Dock').count() });
    await page.locator('#modalRoot .modal-head [data-close="1"]').click();
    await page.waitForFunction(() => !document.querySelector('#modalRoot .modal-sheet'), null, { timeout:5000 });
  }
  check(panelChecks[0].title === '闭关过月' && panelChecks[1].title === '玩法总览' && panelChecks[2].title === '闭关过月' && panelChecks.every(item => item.docks === 1),
    '反复打开与关闭弹窗后标题正确且只挂载一份常用操作', panelChecks);

  await page.locator('.v4-result-actions .btn.primary').click();
  await page.waitForSelector('[data-page="mingtu"]', { timeout:10000 });
  await waitHome(page);
  const continued = await page.evaluate(() => ({
    page:document.querySelector('[data-page="mingtu"]') ? 'mingtu' : '',
    ids:['v10NowBar', 'v10Dock', 'v10HomeDeck', 'v10HomeLayout', 'v10ActionsMount', 'v4ChoiceBox'].map(id => document.querySelectorAll('#' + id).length),
    dockParent:document.getElementById('v10Dock') ? document.getElementById('v10Dock').parentElement.id : ''
  }));
  check(continued.page === 'mingtu' && continued.ids.every(count => count === 1) && continued.dockParent === 'v10ActionsMount',
    '继续人生后回到命途页且无重复挂载', continued);
  check(errors.length === 0, '安全回退整页运行无 pageerror', errors);
} finally {
  pageErrors.push(...errors);
  await closeGame(game);
}

check(externalRequests.length === 0, '整页运行未产生外部网络请求', externalRequests);

const fixtureGame = await openGame({ viewport:{ width:390, height:844 } });
const fixturePage = fixtureGame.page;
try {
  await startFresh(fixturePage);
  await waitHome(fixturePage);
  await clearCurtain(fixturePage);
  await fixturePage.evaluate(() => {
    window.__calls = { actionsHtml:0, actionsSync:0, guide:0, panels:[] };
    window.__guideMarkup = '<img src=x onerror=window.__uxPwned=1>先读正文，再作选择';
    window.CYUX = {
      guide:{
        text:function(){ window.__calls.guide++; return window.__guideMarkup; }
      }
    };
    V10UI.refresh();
  });
  await settle(fixturePage, 100);
  const guideOnly = await fixturePage.evaluate(() => {
    const hint = document.querySelector('.v10-nowbar-hint');
    return {
      text:hint ? hint.textContent : '',
      images:document.querySelectorAll('#v10NowBar img').length,
      pwned:window.__uxPwned === 1
    };
  });
  check(guideOnly.text === '<img src=x onerror=window.__uxPwned=1>先读正文，再作选择' && guideOnly.images === 0 && !guideOnly.pwned,
    'guide.text 动态内容在命途提示中按纯文本转义', guideOnly);
  await fixturePage.evaluate(() => V10UI.showPanel('overview'));
  await fixturePage.waitForSelector('#modalRoot .modal-body[data-v10panel="overview"]');
  const overviewGuide = await fixturePage.evaluate(() => {
    const lines = Array.from(document.querySelectorAll('#modalRoot .v10-ov-line'));
    return { text:lines.map(line => line.textContent).join(' '), images:document.querySelectorAll('#modalRoot .v10-panel img').length };
  });
  check(overviewGuide.text.includes('<img src=x') && overviewGuide.images === 0, '玩法总览安全回退沿用同一条转义后的建议', overviewGuide);
  await closeModal(fixturePage);

  await fixturePage.evaluate(() => {
    window.CYUX = {
      actions:{
        html:function(s, helper){
          window.__calls.actionsHtml++;
          window.__helperFrozen = Object.isFrozen(helper);
          window.__helperKeys = Object.keys(helper).sort();
          return '<section id="v10Dock" class="v10-dock v10-dock-inline" role="toolbar" data-cyux-actions="1">' +
            '<div class="v10-actions-head"><b>接口常用操作</b><span data-helper-escaped="' + helper.esc('<x>') + '">02 已接线</span></div></section>';
        },
        sync:function(s){
          window.__calls.actionsSync++;
          const dock = document.getElementById('v10Dock');
          if(dock){ dock.setAttribute('data-synced-months', String(s.worldMonths)); }
        }
      },
      guide:{
        text:function(){ window.__calls.guide++; return window.__guideMarkup; }
      },
      directory:{
        overview:function(s, helper){ window.__calls.panels.push('overview'); return helper.panelWrap('overview', '02 总览', '<div data-cyux-panel="overview">接口总览</div>'); },
        links:function(s, helper){ window.__calls.panels.push('links'); return helper.panelWrap('links', '02 机缘', '<div data-cyux-panel="links">接口机缘</div>'); }
      },
      time:{
        batch:function(s, helper){ window.__calls.panels.push('batch'); return helper.panelWrap('batch', '02 闭关', '<div data-cyux-panel="batch">接口闭关</div>'); },
        result:function(s, result, helper){
          window.__calls.panels.push('batchResult');
          window.__fixtureResult = {
            months:result && result.months, stop:result && result.stop, reason:result && result.reason,
            hasBefore:!!(result && result.before), hasAfter:!!(result && result.after)
          };
          return helper.panelWrap('batchResult', '02 小结', '<div data-cyux-panel="batchResult">接口小结</div>');
        }
      },
      achievements:{
        panel:function(s, helper){ window.__calls.panels.push('achievements'); return helper.panelWrap('achievements', '02 图鉴', '<div data-cyux-panel="achievements">接口图鉴</div>'); }
      }
    };
    V10UI.refresh();
  });
  await settle(fixturePage, 100);
  const fixture = await fixturePage.evaluate(() => {
    const dock = document.getElementById('v10Dock');
    const options = document.getElementById('v4ChoiceBox');
    const dockFollows = options && dock ? !!(options.compareDocumentPosition(dock) & Node.DOCUMENT_POSITION_FOLLOWING) : false;
    const hint = document.querySelector('.v10-nowbar-hint');
    return {
      calls:JSON.parse(JSON.stringify(window.__calls)),
      actions:dock ? dock.getAttribute('data-cyux-actions') : '',
      synced:dock ? dock.getAttribute('data-synced-months') : '',
      escaped:dock ? dock.querySelector('[data-helper-escaped]').getAttribute('data-helper-escaped') : '',
      dockParent:dock ? dock.parentElement.id : '',
      dockPosition:dock ? getComputedStyle(dock).position : '',
      dockFollows,
      dockCount:document.querySelectorAll('#v10Dock').length,
      hintText:hint ? hint.textContent : '',
      hintImages:document.querySelectorAll('#v10NowBar img').length,
      frozen:window.__helperFrozen === true,
      helperKeys:window.__helperKeys || []
    };
  });
  check(fixture.actions === '1' && fixture.dockParent === 'v10ActionsMount' && fixture.dockPosition === 'static' && fixture.dockFollows && fixture.dockCount === 1,
    'CYUX.actions.html 返回的 #v10Dock 挂在选项之后且只有一份', fixture);
  check(fixture.synced !== '' && fixture.calls.actionsSync >= 1, '主内容就位后调用 CYUX.actions.sync', fixture.calls);
  check(fixture.escaped === '<x>' && fixture.frozen && ['ageLabel', 'dateLabel', 'esc', 'fmtNum', 'locName', 'panelWrap', 'qiMax', 'realmName', 'remainYears'].every(key => fixture.helperKeys.includes(key)),
    '传给 02–07 的只读辅助对象字段齐全且 esc 可用', fixture.helperKeys);
  check(fixture.hintText.includes('<img src=x') && fixture.hintImages === 0, '完整 CYUX 接线后提示文本仍安全转义', fixture.hintText);

  await fixturePage.evaluate(() => V10UI.refresh());
  await settle(fixturePage, 60);
  const repeated = await fixturePage.evaluate(() => JSON.parse(JSON.stringify(window.__calls)));
  const dockAfterRefresh = await fixturePage.locator('#v10Dock').count();
  check(repeated.actionsHtml === fixture.calls.actionsHtml && repeated.actionsSync > fixture.calls.actionsSync && dockAfterRefresh === 1,
    '重复刷新不重写已有操作区，只调用 actions.sync 同步状态', repeated);

  await fixturePage.evaluate(() => window.openSettings());
  await fixturePage.waitForSelector('[data-v10ui="toggle"][data-key="onboarding"]', { timeout:5000 });
  const beforeOnboarding = await fixturePage.evaluate(() => window.__calls.guide);
  await fixturePage.locator('[data-v10ui="toggle"][data-key="onboarding"]').click();
  await settle(fixturePage, 120);
  const onboarding = await fixturePage.evaluate(() => ({
    state:state.v10Core.settings.onboarding,
    pressed:document.querySelector('[data-v10ui="toggle"][data-key="onboarding"]') ? document.querySelector('[data-v10ui="toggle"][data-key="onboarding"]').getAttribute('aria-pressed') : '',
    guideCalls:window.__calls.guide,
    hint:document.querySelector('.v10-nowbar-hint') ? document.querySelector('.v10-nowbar-hint').textContent : ''
  }));
  check(onboarding.state === false && onboarding.pressed === 'false' && onboarding.guideCalls === beforeOnboarding && !onboarding.hint.includes('<img src=x'),
    '现有 onboarding 开关关闭后不再调用 guide.text，提示回退为普通行动建议', onboarding);
  await closeModal(fixturePage);

  const panelExpectations = [
    ['batch', '闭关过月'],
    ['overview', '玩法总览'],
    ['links', '机缘详情'],
    ['achievements', '成就图鉴']
  ];
  const panelResults = [];
  for(const [kind, title] of panelExpectations){
    await fixturePage.evaluate(panel => V10UI.showPanel(panel), kind);
    await fixturePage.waitForSelector(`#modalRoot .modal-body[data-v10panel="${kind}"]`, { timeout:5000 });
    const actualTitle = await fixturePage.locator('#modalRoot .modal-head h2').innerText();
    const hasFixture = await fixturePage.locator(`[data-cyux-panel="${kind}"]`).count();
    panelResults.push({ kind, title:actualTitle, hasFixture });
    await closeModal(fixturePage);
  }
  check(panelResults.every((item, index) => item.title === panelExpectations[index][1] && item.hasFixture === 1),
    '02–07 面板完整 panelWrap 接入且标题统一', panelResults);

  const batchResult = await fixturePage.evaluate(() => {
    window.__calls.panels = [];
    const returned = V10UI.batch(1);
    return {
      returned:returned ? { months:returned.months, stop:returned.stop, reason:returned.reason } : null,
      captured:window.__fixtureResult || null,
      panels:window.__calls.panels.slice()
    };
  });
  check(batchResult.returned && batchResult.captured && batchResult.returned.months === batchResult.captured.months && batchResult.returned.stop === batchResult.captured.stop &&
    batchResult.captured.hasBefore && batchResult.captured.hasAfter && batchResult.panels.includes('batchResult'),
    '真实 runBatch 结果对象原样传给 CYUX.time.result，未复制结算逻辑', batchResult);
  await fixturePage.waitForSelector('#modalRoot .modal-body[data-v10panel="batchResult"]', { timeout:5000 });
  const batchResultTitle = await fixturePage.locator('#modalRoot .modal-head h2').innerText();
  check(batchResultTitle === '闭关小结' && await fixturePage.locator('[data-cyux-panel="batchResult"]').count() === 1, '闭关结算是完整的闭关小结 panelWrap', batchResultTitle);
  await closeModal(fixturePage);

  const syncBeforeNav = await fixturePage.evaluate(() => window.__calls.actionsSync);
  await fixturePage.evaluate(() => { V55Story.unlockTab(state, 'cult', 'UX01 接口切页验证'); renderGame(); });
  await settle(fixturePage, 100);
  await fixturePage.locator('#bottomNav [data-nav="cult"]').click();
  await settle(fixturePage, 120);
  const syncCult = await fixturePage.evaluate(() => window.__calls.actionsSync);
  check(syncCult > syncBeforeNav, '切到其他页面时仍调用 actions.sync', { before:syncBeforeNav, after:syncCult });
  await fixturePage.locator('#bottomNav [data-nav="mingtu"]').click();
  await settle(fixturePage, 120);
  const backHome = await fixturePage.evaluate(() => ({
    sync:window.__calls.actionsSync,
    dock:document.querySelectorAll('#v10Dock').length,
    parent:document.getElementById('v10Dock') ? document.getElementById('v10Dock').parentElement.id : ''
  }));
  check(backHome.sync >= syncCult && backHome.dock === 1 && backHome.parent === 'v10ActionsMount', '切回命途后恢复唯一常用操作区并再次同步', backHome);
  const syncBeforeDeath = backHome.sync;
  const syncDeath = await fixturePage.evaluate(() => {
    state.mortalDead = true;
    V10UI.refresh();
    const sync = window.__calls.actionsSync;
    state.mortalDead = false;
    return sync;
  });
  check(syncDeath > syncBeforeDeath, '死亡状态分支也调用 actions.sync', { before:syncBeforeDeath, after:syncDeath });
  check(fixtureGame.errors.length === 0, 'CYUX 夹具接线测试无 pageerror', fixtureGame.errors);
} finally {
  pageErrors.push(...fixtureGame.errors);
  await closeGame(fixtureGame);
}

check(pageErrors.length === 0, '全部页面测试无 pageerror', pageErrors);

const log = {
  suite:'UX01Home',
  root,
  versions:{ app:source('version.js').includes('10.1.0') ? '10.1.0' : 'unknown' },
  checks,
  externalRequests,
  pageErrors
};
fs.writeFileSync(path.join(reportDir, 'result.json'), JSON.stringify(log, null, 2));
rawReporter.finish();
setTimeout(() => process.exit(process.exitCode || 0), 80);
