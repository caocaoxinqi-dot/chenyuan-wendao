import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.resolve(process.env.UX02_REPORT_DIR || path.join(root, 'reports', 'ux', '02-actions'));
fs.mkdirSync(reportDir, { recursive: true });
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const results = [];
let passed = 0;
let failed = 0;
function check(condition, label, detail){
  if(condition){
    passed++;
    results.push({ ok:true, label });
    console.log('  PASS', label);
  } else {
    failed++;
    results.push({ ok:false, label, detail:detail === undefined ? null : detail });
    console.error('  FAIL', label, detail === undefined ? '' : JSON.stringify(detail));
  }
}
function section(title){ console.log('\n' + title); }

const actionsPath = path.join(root, 'src', 'v10_ux_actions.js');
const cssPath = path.join(root, 'src', 'styles', 'ux-actions.css');
const source = fs.readFileSync(actionsPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');

function copyProject(dest){
  for(const name of ['src','content','tools']) fs.cpSync(path.join(root, name), path.join(dest, name), { recursive:true });
  for(const name of ['version.js','manifest.webmanifest','author-config.js']){
    const from = path.join(root, name);
    if(fs.existsSync(from)) fs.copyFileSync(from, path.join(dest, name));
  }
}
function build(cwd, extraEnv, logName){
  const env = Object.assign({}, process.env, extraEnv || {});
  const res = spawnSync(process.execPath, ['tools/build.mjs'], {
    cwd, env, encoding:'utf8', maxBuffer:32 * 1024 * 1024, timeout:180000
  });
  fs.writeFileSync(path.join(reportDir, logName), (res.stdout || '') + (res.stderr || ''), 'utf8');
  return res;
}

const tempDefault = fs.mkdtempSync(path.join(os.tmpdir(), 'cy-ux02-actions-'));
const tempInline = fs.mkdtempSync(path.join(os.tmpdir(), 'cy-ux02-actions-inline-'));
let srv = null;
let browser = null;
let context = null;
let page = null;
const pageErrors = [];
const consoleErrors = [];

function evalPage(fn, arg, label){
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('page.evaluate timeout: ' + (label || 'eval'))), 20000);
    Promise.resolve(page.evaluate(fn, arg)).then(
      value => { clearTimeout(timer); resolve(value); },
      error => { clearTimeout(timer); reject(error); }
    );
  });
}
function settle(promise, ms){
  return Promise.race([
    Promise.resolve(promise).catch(() => {}),
    new Promise(resolve => setTimeout(resolve, ms))
  ]);
}

try {
  section('[A] 独立模块静态契约');
  check(source.startsWith('(function(){') && /\}\)\(\);\s*$/.test(source), '新模块使用 IIFE');
  check(/window\.CYUX = window\.CYUX \|\| \{\}/.test(source) && /window\.CYUX\.actions = \{ html:html, sync:sync \}/.test(source), '通过 window.CYUX 扩展 actions，不覆盖其他模块');
  check(!/addEventListener\(['"]click/.test(source) && !/\.onclick\s*=/.test(source), '模块不绑定点击监听，只复用现有 data-v10ui 分发');
  check(!/setInterval\s*\(/.test(source) && !/setTimeout\s*\(/.test(source), '模块没有额外全局定时器');
  check(!/createElement\s*\(/.test(source) && !/innerHTML\s*=/.test(source), '模块不自行建导航/不写 innerHTML，动态值统一转义');
  check(!/currentTab|tabUnlocked|v55Tabs|data-nav\s*=/.test(source), 'sync 不读取或改写页签解锁/当前页逻辑，只消费真实 #bottomNav [data-nav]');
  check(!/aria-current/.test(source), 'sync 不改写原有 aria-current');
  check(!/v10-dock-main/.test(source) && !/v10-dock-main/.test(css), '没有沿用默认高亮“修炼”的 v10-dock-main');
  check(['cultivate','batch','overview','achievements'].every(id => source.includes("id:'" + id + "'")), '四个 data-v10ui 标识完整');
  check(/CYUX\.time/.test(source) && /typeof T\.cost !== 'function'/.test(source), '首项优先调用 CYUX.time.cost(s)，缺失回退通用说明');
  check(!/position\s*:\s*(fixed|absolute)/i.test(css), '样式不含 fixed/absolute 悬浮定位');
  check(/#v10Dock\.cyux-actions/.test(css) && /cyux-actions-single #bottomNav/.test(css), '样式含行内 Dock 与单页签命途标记规则');
  check(/#v10Dock\.v10-dock:not\(\.cyux-actions\)/.test(css), '未接线的旧悬浮 Dock 会被隐藏，避免误触');

  section('[B] 真实构建：默认 payload 与自动收录顺序');
  copyProject(tempDefault);
  copyProject(tempInline);
  const buildDefault = build(tempDefault, null, 'build-default.log');
  const buildInline = build(tempInline, { CY_PAYLOAD:'0' }, 'build-inline.log');
  check(buildDefault.status === 0, '默认 tools/build.mjs 构建成功', { status:buildDefault.status, stderr:(buildDefault.stderr || '').slice(0,500) });
  check(buildInline.status === 0, '非 payload tools/build.mjs 构建成功（用于核对模块顺序）', { status:buildInline.status, stderr:(buildInline.stderr || '').slice(0,500) });
  const defaultHtml = fs.readFileSync(path.join(tempDefault, 'index.html'), 'utf8');
  const inlineHtml = fs.readFileSync(path.join(tempInline, 'index.html'), 'utf8');
  check(defaultHtml.includes('cyPayload'), '默认产物保留 payload 与页面骨架');
  const pUx = inlineHtml.indexOf('data-v3-module="v10_ux_actions.js"');
  const pWire = inlineHtml.indexOf('data-v3-module="v10_wire.js"');
  const pUi = inlineHtml.indexOf('data-v3-module="v10_ui.js"');
  check(pUx > 0 && pUx < pWire && pUx < pUi, 'tools/build.mjs 自动收录 v10_ux_actions.js，且排在 v10_wire.js / v10_ui.js 之前', { pUx, pWire, pUi });

  srv = await startServer(tempDefault);
  browser = await chromium.launch({ headless:true, executablePath:chromePath });
  context = await browser.newContext({ viewport:{ width:390, height:844 }, locale:'zh-CN', serviceWorkers:'block' });
  page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(30000);
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', msg => { if(msg.type() === 'error') consoleErrors.push(msg.text()); });
  await page.goto(srv.url + '/index.html', { waitUntil:'load' });
  await page.waitForSelector('#startGame', { timeout:20000 });
  await page.click('#startGame');
  await page.waitForTimeout(500);
  await page.addStyleTag({ path:cssPath });
  await evalPage(() => {
    try { closeModal(); } catch(_){}
    const mr = document.getElementById('modalRoot');
    if(mr) mr.innerHTML = '';
    return true;
  }, null, 'close onboarding');

  section('[C] 真实页加载、接口与转义');
  const boot = await evalPage(() => ({
    version:window.CY_VERSION,
    build:window.CY_BUILD,
    actions:!!(window.CYUX && window.CYUX.actions && typeof window.CYUX.actions.html === 'function' && typeof window.CYUX.actions.sync === 'function'),
    keys:Object.keys(window.CYUX || {}),
    oldDock:!!document.querySelector('#v10Dock.v10-dock:not(.cyux-actions)')
  }), null, 'boot');
  check(boot.version === '10.0.0' && boot.build === 'chenyuan-v100-10.0.0', '真实页面仍是 V10.0.0 基线', boot);
  check(boot.actions, 'CYUX.actions.html / sync 已随默认构建加载', boot);
  check(boot.keys.includes('actions'), 'CYUX 包含本模块 actions', boot.keys);

  const contract = await evalPage(() => {
    const keep = { untouched:true };
    window.CYUX.other = keep;
    const original = window.CYUX.time;
    const realSub = original && typeof original.cost === 'function'
      ? original.cost({ created:true, mortalDead:false, name:'测试者' })
      : '消耗时间，增加灵气';
    const before = CYUX.actions.html({ created:true, mortalDead:false, name:'测试者' });
    let received = null;
    window.CYUX.time = { cost(s){ received = s; return { months:0.5 }; } };
    const withTime = CYUX.actions.html({ created:true, mortalDead:false, name:'测试者' });
    window.CYUX.time = { cost(){ return '<img src=x onerror=1>'; } };
    const escaped = CYUX.actions.html({ created:true, mortalDead:false, name:'测试者' });
    const escapedDom = document.createElement('div');
    escapedDom.innerHTML = escaped;
    const custom = CYUX.actions.html({ created:true, mortalDead:false }, { esc(v){ return 'E(' + v + ')'; } });
    delete window.CYUX.time;
    const fallback = CYUX.actions.html({ created:true, mortalDead:false });
    window.CYUX.time = original;
    const parsed = document.createElement('div');
    parsed.innerHTML = before;
    const dock = parsed.querySelector('#v10Dock');
    const titles = [...parsed.querySelectorAll('.cyux-action-title')].map(x => x.textContent);
    const subs = [...parsed.querySelectorAll('.cyux-action-sub')].map(x => x.textContent);
    return {
      count:parsed.querySelectorAll('#v10Dock').length,
      role:dock && dock.getAttribute('role'),
      label:dock && dock.getAttribute('aria-label'),
      ids:[...parsed.querySelectorAll('[data-v10ui]')].map(x => x.getAttribute('data-v10ui')),
      buttons:[...parsed.querySelectorAll('button')].every(x => x.tagName === 'BUTTON' && x.getAttribute('type') === 'button'),
      titles, subs, realSub,
      before:before.includes(realSub),
      withTime:withTime.includes('0.5 个月') && received && received.created === true,
      escaped:!escapedDom.querySelector('img') && escaped.includes('&lt;img'),
      custom:custom.includes('E(吐纳一次)') && custom.includes('E(先选时长)'),
      fallback:fallback.includes('消耗时间，增加灵气'),
      keep:window.CYUX.other === keep
    };
  }, null, 'html contract');
  check(contract.count === 1 && contract.role === 'region' && contract.label === '常用操作', 'html 返回唯一 id=v10Dock 的常用操作区块', contract);
  check(contract.ids.join(',') === 'cultivate,batch,overview,achievements', '四个 data-v10ui 顺序与标识保留', contract.ids);
  check(contract.buttons, '每项都是可聚焦的原生 button type=button');
  check(JSON.stringify(contract.titles) === JSON.stringify(['吐纳一次','闭关过月','玩法总览','成就图鉴']), '四项完整主文案正确', contract.titles);
  check(JSON.stringify(contract.subs) === JSON.stringify([contract.realSub,'先选时长','查看已解锁玩法','达成后自动记录']), '四项完整副文案正确，吐纳首项与真实 CYUX.time.cost 一致', contract.subs);
  check(contract.before && contract.fallback, 'CYUX.time 缺失时首项使用通用说明', contract);
  check(contract.withTime, 'CYUX.time.cost(s) 存在时首项替换为真实耗时，且传入角色状态', contract);
  check(contract.escaped && contract.custom, '动态耗时与外部 esc 均被转义/使用', contract);
  check(contract.keep, 'sync/html 不覆盖 CYUX 上其他模块');

  await evalPage(() => {
    window.__ux02Base = JSON.parse(JSON.stringify(state));
    window.__ux02 = {
      reset(opts){
        opts = opts || {};
        state = JSON.parse(JSON.stringify(window.__ux02Base));
        state.created = true;
        state.mortalV4 = true;
        state.mortalDead = !!opts.dead;
        state.v55Tabs = opts.tabs || { mingtu:{at:1}, cult:{at:1}, renjian:{at:1}, bag:{at:1} };
        currentTab = opts.tab || 'mingtu';
        try { closeModal(); } catch(_){}
        const mr = document.getElementById('modalRoot');
        if(mr) mr.innerHTML = '';
        const curtain = document.getElementById('v10Curtain');
        if(curtain) curtain.remove();
        document.documentElement.classList.remove('v10-curtain-on');
        renderGame();
        return state;
      },
      mount(){
        let host = document.getElementById('v10ActionsMount');
        document.querySelectorAll('#v10Dock').forEach(el => { if(!host || !host.contains(el)) el.remove(); });
        if(!host){
          host = document.createElement('div');
          host.id = 'v10ActionsMount';
          document.getElementById('appMain').appendChild(host);
        }
        host.innerHTML = CYUX.actions.html(state);
        CYUX.actions.sync(state);
        return host;
      },
      fixture(){
        const main = document.getElementById('appMain');
        document.querySelectorAll('#v10Dock').forEach(el => el.remove());
        main.innerHTML = '';
        const shell = document.createElement('div');
        shell.id = 'cyuxFixtureShell';
        const left = document.createElement('div');
        left.id = 'cyuxFixtureLeft';
        left.style.height = '1400px';
        const aside = document.createElement('aside');
        aside.id = 'cyuxFixtureAside';
        const host = document.createElement('div');
        host.id = 'v10ActionsMount';
        aside.appendChild(host);
        if(innerWidth >= 900){
          shell.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,320px);gap:16px;align-items:start;';
        } else {
          shell.style.cssText = 'display:block;';
        }
        shell.appendChild(left);
        shell.appendChild(aside);
        main.appendChild(shell);
        host.innerHTML = CYUX.actions.html(state);
        CYUX.actions.sync(state);
        main.scrollTop = 0;
        return host;
      },
      snapshot(){
        const nav = document.getElementById('bottomNav');
        const main = document.getElementById('appMain');
        const navTabs = [...nav.querySelectorAll('[data-nav]')];
        const navRect = nav.getBoundingClientRect();
        const mainRect = main.getBoundingClientRect();
        const dock = document.getElementById('v10Dock');
        const dockRect = dock ? dock.getBoundingClientRect() : null;
        return {
          vw:innerWidth, vh:innerHeight,
          ids:navTabs.map(n => n.getAttribute('data-nav')),
          current:navTabs.filter(n => n.getAttribute('aria-current') === 'page').map(n => n.getAttribute('data-nav')),
          aria:navTabs.map(n => n.getAttribute('aria-current')),
          navCount:document.querySelectorAll('#bottomNav').length,
          dockCount:document.querySelectorAll('#v10Dock').length,
          body:document.body.className,
          layout:document.documentElement.getAttribute('data-cyux-actions-layout'),
          navPosition:getComputedStyle(nav).position,
          navRect:{ top:Math.round(navRect.top), bottom:Math.round(navRect.bottom), left:Math.round(navRect.left), right:Math.round(navRect.right), width:Math.round(navRect.width), height:Math.round(navRect.height) },
          mainRect:{ top:Math.round(mainRect.top), bottom:Math.round(mainRect.bottom), left:Math.round(mainRect.left), right:Math.round(mainRect.right) },
          navText:nav.innerText.trim(),
          dock: dock ? {
            hidden:dock.hidden,
            ariaHidden:dock.getAttribute('aria-hidden'),
            disabled:[...dock.querySelectorAll('[data-v10ui]')].map(b => b.disabled),
            position:getComputedStyle(dock).position,
            rect:dockRect ? { top:Math.round(dockRect.top), bottom:Math.round(dockRect.bottom), left:Math.round(dockRect.left), right:Math.round(dockRect.right), width:Math.round(dockRect.width), height:Math.round(dockRect.height) } : null
          } : null
        };
      }
    };
    return true;
  }, null, 'install helper');

  section('[D] 单页签、部分解锁、四页签与当前页');
  const single = await evalPage(() => {
    window.__ux02.reset({ tabs:{ mingtu:{at:1} } });
    window.__ux02.mount();
    return window.__ux02.snapshot();
  }, null, 'single');
  check(single.ids.join(',') === 'mingtu' && single.current.join(',') === 'mingtu', '单页签保留真实命途按钮与 aria-current=page', single);
  check(single.body.includes('cyux-actions-single') && !single.body.includes('cyux-actions-multi'), '单页签进入 single 模式，不占整行固定底栏', single);
  check(single.navPosition === 'static' && single.navRect.width < single.vw - 16 && single.navRect.bottom <= single.mainRect.top + 1, '单页签底栏变为页面上方行内“命途”标记', single);
  check(single.navText.includes('命途') && single.navCount === 1, '页面标明命途且只有一条 #bottomNav', single);

  const partial = await evalPage(() => {
    const out = {};
    window.__ux02.reset({ tabs:{ mingtu:{at:1}, cult:{at:1} } });
    window.__ux02.mount();
    out.two = window.__ux02.snapshot();
    window.__ux02.reset({ tabs:{ mingtu:{at:1}, cult:{at:1}, renjian:{at:1} } });
    window.__ux02.mount();
    out.three = window.__ux02.snapshot();
    return out;
  }, null, 'partial');
  check(partial.two.ids.join(',') === 'mingtu,cult' && partial.three.ids.join(',') === 'mingtu,cult,renjian', '部分解锁按原顺序出现，不绕开解锁', partial);
  check(partial.two.body.includes('cyux-actions-multi') && partial.two.navPosition !== 'static' && partial.two.navRect.bottom >= partial.two.vh - 20, '两页签只保留一条底部主导航', partial.two);
  check(partial.three.navCount === 1 && partial.three.navPosition !== 'static', '三页签仍只有一条主导航', partial.three);

  const full = await evalPage(() => {
    window.__ux02.reset({ tabs:{ mingtu:{at:1}, cult:{at:1}, renjian:{at:1}, bag:{at:1} }, tab:'cult' });
    window.__ux02.mount();
    const one = window.__ux02.snapshot();
    for(let i = 0; i < 8; i++) CYUX.actions.sync(state);
    const many = window.__ux02.snapshot();
    return { one, many };
  }, null, 'full');
  check(full.one.ids.join(',') === 'mingtu,cult,renjian,bag' && full.one.current.join(',') === 'cult' && full.one.aria.join(',') === 'false,page,false,false', '四页签保留 data-nav、aria-current 与当前页', full.one);
  check(full.many.navCount === 1 && full.many.dockCount === 1 && full.many.ids.join(',') === 'mingtu,cult,renjian,bag', '重复 sync 不产生重复导航或重复 Dock', full.many);

  section('[E] 死亡、弹窗与安全区提示');
  const dead = await evalPage(() => {
    window.__ux02.reset({ dead:true, tabs:{ mingtu:{at:1}, cult:{at:1} } });
    window.__ux02.mount();
    const snap = window.__ux02.snapshot();
    openModal('<div class="modal-head"><h2>测试弹窗</h2></div><div class="modal-body">弹窗内容</div>', true);
    const modal = {
      navPointer:getComputedStyle(document.getElementById('bottomNav')).pointerEvents,
      dockPointer:getComputedStyle(document.getElementById('v10Dock')).pointerEvents
    };
    try { closeModal(); } catch(_){}
    const mr = document.getElementById('modalRoot');
    if(mr) mr.innerHTML = '';
    return { snap, modal };
  }, null, 'dead');
  check(dead.snap.dock && dead.snap.dock.hidden === true && dead.snap.dock.disabled.every(Boolean) && dead.snap.dock.ariaHidden === 'true', '死亡后隐藏并禁用常用操作', dead.snap);
  check(dead.snap.ids.join(',') === 'mingtu,cult' && dead.snap.navCount === 1, '死亡页仍保留命途主导航，不改变解锁页签', dead.snap);
  check(dead.modal.navPointer === 'none' && dead.modal.dockPointer === 'none', '弹窗打开时背景导航与操作区不参与命中', dead.modal);

  const safe = await evalPage(async () => {
    window.__ux02.reset({ tabs:{ mingtu:{at:1}, cult:{at:1}, renjian:{at:1}, bag:{at:1} } });
    window.__ux02.mount();
    let jump = document.getElementById('v4JumpChoices');
    if(!jump){
      jump = document.createElement('button');
      jump.id = 'v4JumpChoices';
      jump.className = 'v4-jump-choices';
      jump.textContent = '跳转';
      jump.style.position = 'fixed';
      jump.style.right = '14px';
      jump.style.bottom = '82px';
      document.body.appendChild(jump);
    }
    jump.style.display = 'block';
    toast('测试提示');
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const nav = document.getElementById('bottomNav').getBoundingClientRect();
    const toastRect = document.getElementById('toastBox').getBoundingClientRect();
    const jumpRect = jump.getBoundingClientRect();
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cyux-nav-height')) || 0;
    const mainPad = parseFloat(getComputedStyle(document.getElementById('appMain')).paddingBottom) || 0;
    const jumpAncestors = [];
    let node = jump.parentElement;
    while(node){
      const style = getComputedStyle(node);
      if(style.transform !== 'none' || style.filter !== 'none' || style.backdropFilter !== 'none' || style.perspective !== 'none' || style.contain !== 'none'){
        jumpAncestors.push({ tag:node.tagName, id:node.id, cls:String(node.className || ''), transform:style.transform, filter:style.filter, backdropFilter:style.backdropFilter, contain:style.contain, height:Math.round(node.getBoundingClientRect().height) });
      }
      node = node.parentElement;
    }
    const out = {
      navTop:Math.round(nav.top), navH:Math.round(navH), mainPad:Math.round(mainPad),
      toastBottom:Math.round(toastRect.bottom), jumpBottom:Math.round(jumpRect.bottom),
      jumpPosition:getComputedStyle(jump).position,
      jumpAncestors,
      toastBottomCss:getComputedStyle(document.getElementById('toastBox')).bottom,
      jumpBottomCss:getComputedStyle(jump).bottom
    };
    jump.remove();
    return out;
  }, null, 'safe area');
  check(safe.navH > 0 && safe.mainPad >= safe.navH + 20, '主导航高度写入变量，主滚动区按实际遮挡高度留白', safe);
  check(safe.toastBottom <= safe.navTop - 4 && safe.jumpBottom <= safe.navTop - 4, 'toast 与跳到选项提示位于实际主导航上方', safe);

  await page.setViewportSize({ width:844, height:390 });
  await page.waitForTimeout(180);
  const landscape = await evalPage(() => {
    const nav = document.getElementById('bottomNav').getBoundingClientRect();
    const main = document.getElementById('appMain');
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cyux-nav-height')) || 0;
    return {
      vw:innerWidth, vh:innerHeight,
      navH:Math.round(navH), navTop:Math.round(nav.top), navBottom:Math.round(nav.bottom),
      mainPad:Math.round(parseFloat(getComputedStyle(main).paddingBottom) || 0),
      dockPos:getComputedStyle(document.getElementById('v10Dock')).position,
      overflowX:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
      ids:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.getAttribute('data-nav'))
    };
  }, null, 'landscape');
  check(landscape.navH > 0 && landscape.mainPad >= landscape.navH + 20 && landscape.dockPos === 'static' && !landscape.overflowX && landscape.ids.length === 4, '横屏切换后实际导航高度、留白与文档流 Dock 同步更新', landscape);
  await page.setViewportSize({ width:390, height:844 });
  await page.waitForTimeout(180);
  await evalPage(() => { CYUX.actions.sync(state); return true; }, null, 'portrait restore');

  section('[F] 三视口独立命中夹具：每项完整滚入并命中中心/边缘');
  const viewports = [{ width:360, height:800 }, { width:390, height:844 }, { width:1440, height:900 }];
  for(const viewport of viewports){
    await page.setViewportSize(viewport);
    await page.waitForTimeout(80);
    const setup = await evalPage(() => {
      window.__ux02.reset({ tabs:{ mingtu:{at:1}, cult:{at:1}, renjian:{at:1}, bag:{at:1} } });
      window.__ux02.fixture();
      return { vw:innerWidth, vh:innerHeight };
    }, null, `setup ${viewport.width}`);
    await page.waitForTimeout(120);
    await evalPage(() => { CYUX.actions.sync(state); return true; }, null, `sync ${viewport.width}`);
    const metric = await evalPage(async () => {
      const main = document.getElementById('appMain');
      const nav = document.getElementById('bottomNav');
      const dock = document.getElementById('v10Dock');
      const shell = document.getElementById('cyuxFixtureShell');
      const aside = document.getElementById('cyuxFixtureAside');
      const left = document.getElementById('cyuxFixtureLeft');
      const mainRect = main.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      const asideRect = aside.getBoundingClientRect();
      const leftRect = left.getBoundingClientRect();
      const dockStyle = getComputedStyle(dock);
      const grid = dock.querySelector('.cyux-actions-grid');
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
      const desktop = innerWidth >= 900;
      const items = [];
      for(const id of ['cultivate','batch','overview','achievements']){
        const btn = dock.querySelector('[data-v10ui="' + id + '"]');
        if(!desktop){
          const br = btn.getBoundingClientRect();
          const visibleTop = Math.max(0, mainRect.top);
          const visibleBottom = Math.min(innerHeight, navRect.top);
          const targetY = (visibleTop + visibleBottom) / 2;
          main.scrollTop += (br.top + br.height / 2) - targetY;
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        }
        const r = btn.getBoundingClientRect();
        const title = btn.querySelector('.cyux-action-title');
        const sub = btn.querySelector('.cyux-action-sub');
        const tr = title.getBoundingClientRect();
        const sr = sub.getBoundingClientRect();
        const pts = [
          [r.left + r.width / 2, r.top + r.height / 2, 'center'],
          [r.left + r.width / 2, r.top + 3, 'top'],
          [r.left + r.width / 2, r.bottom - 3, 'bottom'],
          [r.left + 3, r.top + r.height / 2, 'left'],
          [r.right - 3, r.top + r.height / 2, 'right']
        ];
        const hits = pts.map(([x,y,pos]) => {
          const el = document.elementFromPoint(x,y);
          return { pos, ok:!!el && (el === btn || btn.contains(el)), target:el ? el.tagName + '#' + el.id + '.' + el.className : null };
        });
        items.push({
          id, w:Math.round(r.width), h:Math.round(r.height),
          top:Math.round(r.top), bottom:Math.round(r.bottom),
          inMain:r.top >= Math.max(0, mainRect.top) - 1 && r.bottom <= Math.min(innerHeight, navRect.top) - 4,
          text:title.textContent + ' · ' + sub.textContent,
          textInside:tr.top >= r.top - 1 && sr.bottom <= r.bottom + 1,
          clipped:btn.scrollWidth > btn.clientWidth + 1 || btn.scrollHeight > btn.clientHeight + 1,
          focusable:btn.tabIndex >= 0 && !btn.disabled,
          hits
        });
      }
      const finalDock = dock.getBoundingClientRect();
      const timeSub = CYUX.time && typeof CYUX.time.cost === 'function'
        ? CYUX.time.cost(state)
        : '消耗时间，增加灵气';
      return {
        vw:innerWidth, vh:innerHeight, desktop, cols,
        dockCount:document.querySelectorAll('#v10Dock').length,
        navCount:document.querySelectorAll('#bottomNav').length,
        dockPos:dockStyle.position, dockTransform:dockStyle.transform,
        dockRect:{ top:Math.round(finalDock.top), bottom:Math.round(finalDock.bottom), left:Math.round(finalDock.left), right:Math.round(finalDock.right) },
        asideRect:{ left:Math.round(asideRect.left), right:Math.round(asideRect.right) },
        leftRect:{ left:Math.round(leftRect.left), right:Math.round(leftRect.right) },
        navRect:{ top:Math.round(navRect.top), bottom:Math.round(navRect.bottom) },
        mainRect:{ left:Math.round(mainRect.left), right:Math.round(mainRect.right) },
        dockAboveNav:finalDock.bottom <= navRect.top - 2,
        inAside:finalDock.left >= asideRect.left - 1 && finalDock.right <= asideRect.right + 1,
        asideIsRight:desktop ? asideRect.left >= leftRect.right - 1 : true,
        overflowX:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
        gridStyle:getComputedStyle(shell).display,
        items,
        expectedTexts:['吐纳一次 · ' + timeSub,'闭关过月 · 先选时长','玩法总览 · 查看已解锁玩法','成就图鉴 · 达成后自动记录']
      };
    }, null, `measure ${viewport.width}`);
    const allHits = metric.items.every(i => i.hits.every(h => h.ok));
    const allSizes = metric.items.every(i => i.w >= 44 && i.h >= 44 && i.inMain && i.textInside && !i.clipped && i.focusable);
    check(metric.dockPos === 'static' && metric.dockTransform === 'none', `${viewport.width}×${viewport.height} Dock 为文档流（computed ${metric.dockPos}）`, metric);
    check(metric.dockAboveNav, `${viewport.width}×${viewport.height} Dock 不覆盖底栏（dockBottom=${metric.dockRect.bottom}, navTop=${metric.navRect.top}）`, metric);
    check(allSizes, `${viewport.width}×${viewport.height} 四项完整滚入、≥44×44、文案未裁切且可聚焦`, metric.items);
    check(allHits, `${viewport.width}×${viewport.height} 每项中心/四边 elementFromPoint 均命中自身`, metric.items.map(i => ({ id:i.id, hits:i.hits })));
    check(metric.items.map(i => i.text).join('|') === metric.expectedTexts.join('|'), `${viewport.width}×${viewport.height} 四项主副文案完整可见`, metric.items.map(i => i.text));
    check(metric.cols === 2, `${viewport.width}×${viewport.height} 常用操作保持两列`, metric.cols);
    check(!metric.overflowX && metric.navCount === 1 && metric.dockCount === 1, `${viewport.width}×${viewport.height} 无横向溢出且仅一条导航/一个 Dock`, metric);
    check(metric.inAside && metric.asideIsRight, `${viewport.width}×${viewport.height} Dock 位于挂载列${metric.desktop ? '（桌面右栏）' : '（手机内容列）'}`, metric);
    await page.screenshot({ path:path.join(reportDir, `fixture-${viewport.width}x${viewport.height}.png`), fullPage:false });
  }

  section('[G] 真实事件分发：查看入口不耗时，吐纳只执行一次');
  await page.setViewportSize({ width:390, height:844 });
  await page.waitForTimeout(100);
  await evalPage(() => {
    window.__ux02.reset({ tabs:{ mingtu:{at:1}, cult:{at:1}, renjian:{at:1}, bag:{at:1} } });
    window.__ux02.fixture();
    const original = V34Systems.cultivateStep;
    window.__ux02CultivateCalls = 0;
    V34Systems.cultivateStep = function(){ window.__ux02CultivateCalls++; return original.apply(this, arguments); };
    return true;
  }, null, 'event fixture');
  await page.waitForTimeout(120);
  const before = await evalPage(() => ({ age:state.ageMonths, world:state.worldMonths, frac:(state.clock && state.clock.frac) || 0 }), null, 'before clicks');
  for(const id of ['batch','overview','achievements']){
    await page.locator(`#v10Dock [data-v10ui="${id}"]`).click();
    await page.waitForTimeout(150);
    const opened = await evalPage(() => {
      const sheet = document.querySelector('#modalRoot .modal-sheet');
      return { sheet:!!sheet, heading:sheet ? sheet.querySelector('h2')?.textContent || '' : '', age:state.ageMonths, world:state.worldMonths, calls:window.__ux02CultivateCalls };
    }, null, `click ${id}`);
    check(opened.sheet && opened.age === before.age && opened.world === before.world && opened.calls === 0, `点击 ${id} 打开面板且年龄/世界月份不变`, opened);
    await evalPage(() => { try { closeModal(); } catch(_){} const mr=document.getElementById('modalRoot'); if(mr) mr.innerHTML=''; return true; }, null, `close ${id}`);
  }
  await page.locator('#v10Dock [data-v10ui="cultivate"]').click();
  await page.waitForTimeout(350);
  const cult = await evalPage(() => ({ calls:window.__ux02CultivateCalls, age:state.ageMonths, world:state.worldMonths, frac:(state.clock && state.clock.frac) || 0 }), null, 'click cultivate');
  check(cult.calls === 1, '吐纳点击只调用现有 cultivateStep 一次，不重复执行', cult);
  check(cult.age !== before.age || cult.world !== before.world || cult.frac !== before.frac, '吐纳实际消耗时间（年龄、世界月份或历册进度变化）', { before, cult });

  section('[H] 保存、读档与反复刷新');
  await evalPage(() => {
    window.__ux02.reset({ tabs:{ mingtu:{at:1}, cult:{at:1}, renjian:{at:1}, bag:{at:1} }, tab:'mingtu' });
    window.__ux02.mount();
    saveState();
    return true;
  }, null, 'save four tabs');
  await page.reload({ waitUntil:'load' });
  await page.waitForSelector('#bottomNav [data-nav]', { timeout:20000 });
  await page.waitForTimeout(350);
  await page.addStyleTag({ path:cssPath });
  const reload = await evalPage(() => {
    const nav = document.getElementById('bottomNav');
    const tabs = [...nav.querySelectorAll('[data-nav]')];
    CYUX.actions.sync(state);
    CYUX.actions.sync(state);
    return {
      actions:!!(window.CYUX && window.CYUX.actions),
      ids:tabs.map(x => x.getAttribute('data-nav')),
      current:tabs.filter(x => x.getAttribute('aria-current') === 'page').map(x => x.getAttribute('data-nav')),
      navCount:document.querySelectorAll('#bottomNav').length,
      dockCount:document.querySelectorAll('#v10Dock').length,
      layout:document.documentElement.getAttribute('data-cyux-actions-layout'),
      body:document.body.className
    };
  }, null, 'reload');
  check(reload.actions && reload.ids.join(',') === 'mingtu,cult,renjian,bag' && reload.current.length === 1, '刷新后模块重新加载，读档仍保留四页签与唯一当前页', reload);
  check(reload.navCount === 1 && reload.dockCount === 1 && reload.body.includes('cyux-actions-multi'), '刷新后只有一条主导航和一个 Dock，未重复挂载', reload);

  section('[I] 页面错误与收尾');
  check(pageErrors.length === 0, '整页加载、交互、刷新 0 pageerror', pageErrors);
  check(consoleErrors.filter(x => /Uncaught|TypeError|ReferenceError|SyntaxError/.test(x)).length === 0, '无未捕获脚本错误（console error）', consoleErrors);
  console.log('  NOTE 独立验证：CSS 由测试夹具注入；v10_ui.js / manifest 未改，整页接线由 01/08 完成。');
} catch(error){
  failed++;
  results.push({ ok:false, label:'test exception', detail:String(error && error.stack || error) });
  console.error('\nTEST EXCEPTION', error);
} finally {
  const summary = {
    utc:new Date().toISOString(),
    baseline:'71ccb273d2712c53c5d9f69d67a494932a82aca0',
    version:'10.0.0',
    passed, failed,
    results,
    pageErrors,
    consoleErrors,
    note:'独立验证：真实默认构建页面加载模块与事件分发；操作区定位使用 01 约定的 #v10ActionsMount 夹具，测试临时注入 src/styles/ux-actions.css。未修改 v10_ui.js / manifest，整页整合验证需 01/08 接线后另行执行。'
  };
  fs.writeFileSync(path.join(reportDir, 'actions-report.json'), JSON.stringify(summary, null, 2), 'utf8');
  fs.writeFileSync(path.join(reportDir, 'actions-test.log'), results.map(r => (r.ok ? 'PASS ' : 'FAIL ') + r.label + (r.detail ? ' | ' + JSON.stringify(r.detail) : '')).join('\n') + `\n\n${passed} passed, ${failed} failed\n`, 'utf8');
  try { if(context) await settle(context.close(), 1500); } catch(_){}
  try { if(browser) await settle(browser.close(), 2500); } catch(_){}
  try {
    if(srv){
      if(typeof srv.server.closeAllConnections === 'function') srv.server.closeAllConnections();
      srv.server.close();
    }
  } catch(_){}
  try { fs.rmSync(tempDefault, { recursive:true, force:true }); } catch(_){}
  try { fs.rmSync(tempInline, { recursive:true, force:true }); } catch(_){}
  console.log(`\nUX02ACTIONS: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
