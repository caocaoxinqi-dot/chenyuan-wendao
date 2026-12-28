import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');

let srv = null;
let BASE = process.env.BASE_URL || '';
if (!BASE) {
  srv = await startServer(root);
  BASE = srv.url + '/index.html';
}
let passed = 0, failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; console.log('  PASS', msg); }
  else { failed++; console.error('  FAIL', msg); }
}

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const context = await browser.newContext({ viewport: { width: 375, height: 667 }, locale: 'zh-CN', serviceWorkers: 'allow' });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message));

try {
  console.log('[1] 首屏未创角隔离');
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('#startGame');
  await page.waitForTimeout(450);
  assert(await page.evaluate(() => document.body.classList.contains('v321-prestart')), '未开局标记类已挂载');
  assert(await page.evaluate(() => document.getElementById('appMain').innerText.includes('等你落笔')), '底层显示引导占位而非默认角色属性');
  assert(await page.evaluate(() => getComputedStyle(document.getElementById('bottomNav')).visibility === 'hidden'), '底部导航在未开局隐藏');
  await page.fill('#playerName', '云测试123');
  await page.keyboard.press('Space');
  assert(await page.evaluate(() => state.stats.cultivations === 0 && !state.created), '输入框内按空格不误触吐纳');
  await page.evaluate(() => openFeatureHub32(''));
  await page.waitForTimeout(100);
  assert(await page.evaluate(() => !document.getElementById('v32HubSearch')), '未开局打开功能目录被拒绝');
  await page.evaluate(() => { closeModal(); window.renderOnboarding(); });
  await page.waitForSelector('#startGame');
  await page.click('#startGame');
  await page.waitForTimeout(350);
  assert(await page.evaluate(() => state.created === true && state.mortalV4 === true), '正常点击开局创建角色成功并进入自由命途');
  assert(await page.evaluate(() => !document.body.classList.contains('v321-prestart')), '开局后解除未开局隔离');
  await page.evaluate(() => { closeModal(); renderGame(); });

  console.log('[2] 新 4 底栏快捷键与目录拦截');
  await page.evaluate(() => {
    V55Story.unlockTab(state, 'cult', 'e2e 快捷键验证');
    V55Story.unlockTab(state, 'renjian', 'e2e 快捷键验证');
    saveState();
    renderGame();
  });
  await page.keyboard.press('3');
  assert(await page.evaluate(() => currentTab === 'renjian'), '数字键 3 切到人间');
  await page.keyboard.press('1');
  assert(await page.evaluate(() => currentTab === 'mingtu'), '数字键 1 切回命途');
  await page.keyboard.press('2');
  assert(await page.evaluate(() => currentTab === 'cult'), '数字键 2 切到修行');
  const cult0 = await page.evaluate(() => state.stats.cultivations);
  await page.keyboard.press('Space');
  assert(await page.evaluate(c0 => state.stats.cultivations === c0 + 1, cult0), '空格吐纳只执行一次（不重复触发）');
  await page.keyboard.press('/');
  await page.waitForTimeout(100);
  assert(await page.evaluate(() => !document.getElementById('v32HubSearch')), '按 / 不再强塞旧功能大全弹窗');
  await page.click('#settingsBtn');
  await page.waitForSelector('#modalRoot .modal-sheet');
  await page.waitForTimeout(80);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  assert(await page.evaluate(() => document.querySelectorAll('#modalRoot .modal-sheet').length === 0), '设置弹窗可按 Esc 关闭');

  console.log('[3] 新人生覆盖保护与自动备份');
  await page.evaluate(() => { state.stones = 54321; state.name = '旧档张三'; saveState(); });
  await page.evaluate(() => { V3.startNewLife({ name: '新档李四', originId: 'farm', rootId: 'triple' }); });
  await page.waitForSelector('#v321ConfirmNewLife');
  assert(await page.evaluate(() => state.name === '旧档张三'), '未确认前旧角色不受影响');
  await page.click('#v321ConfirmNewLife');
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => state.name === '新档李四'), '确认后创建新角色');
  const bkpInfo = await page.evaluate(() => { const b = V321.hasBackup(); return b && b.state && b.state.name; });
  assert(bkpInfo === '旧档张三', `旧档已自动写入备份（备份道号：${bkpInfo}）`);
  await page.evaluate(() => { closeModal(); window.renderOnboarding(); });
  await page.waitForTimeout(100);
  // 确认当前在开局页而非存档覆盖弹窗：直接通过 API 打开设置
  await page.evaluate(() => { closeModal(); document.getElementById('modalRoot').innerHTML = ''; state.mortalV4 = true; renderGame(); openSettings(); });
  await page.waitForTimeout(120);
  await page.evaluate(() => { const h = document.querySelector('#modalRoot .modal-head h2'); if (h && !h.textContent.includes('设置')) { closeModal(); openSettings(); } V321.injectRestoreBtn(); });
  await page.waitForSelector('#v321RestoreBtn', { timeout: 5000 });
  await page.evaluate(() => document.getElementById('v321RestoreBtn').click());
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => state.name === '旧档张三' && state.stones === 54321), '从设置一键恢复自动备份成功');

  console.log('[4] 导入预览确认与坏档拦截');
  const exportObj = await page.evaluate(() => JSON.parse(JSON.stringify(state)));
  exportObj.name = '导入角色王五'; exportObj.stones = 88888;
  const tmpFile = path.join(root, 'tests', '.tmp-import.json');
  fs.writeFileSync(tmpFile, JSON.stringify(exportObj));
  await page.evaluate(() => { closeModal(); document.getElementById('modalRoot').innerHTML = ''; });
  await page.setInputFiles('#importFile', tmpFile);
  await page.waitForSelector('#v321ConfirmImport');
  assert(await page.evaluate(() => state.name === '旧档张三'), '选择导入文件后不立即覆盖当前角色');
  await page.click('#v321ConfirmImport');
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => state.name === '导入角色王五' && state.stones === 88888), '确认导入后新角色生效');
  fs.writeFileSync(tmpFile, '{broken json');
  await page.setInputFiles('#importFile', tmpFile);
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => state.name === '导入角色王五' && !document.getElementById('v321ConfirmImport')), '损坏 JSON 被拦截且不弹覆盖确认');
  fs.unlinkSync(tmpFile);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  assert(await page.evaluate(() => state.name === '导入角色王五'), '刷新后从 localStorage 恢复正确');

  console.log('[5] 移动端窄屏不横向溢出');
  const overflow = await page.evaluate(() => ({ docW: document.documentElement.scrollWidth, vw: innerWidth }));
  assert(overflow.docW <= overflow.vw + 1, `375px 宽视口无横向溢出（${overflow.docW}/${overflow.vw}）`);
  await page.screenshot({ path: path.join(root, 'shots', 'v321-mobile.png') });

  console.log('[6] Service Worker 与离线可用');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 10000 });
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  assert(await page.evaluate(() => state && state.created && state.name === '导入角色王五'), '断网离线刷新仍可启动并恢复存档');
  await context.setOffline(false);

  console.log('[7] 未开局直接导入存档恢复 + 360px 超窄屏');
  const backupFile = path.join(root, 'tests', '.tmp-restore.json');
  const obj2 = await page.evaluate(() => JSON.parse(JSON.stringify(state)));
  obj2.name = '换机恢复者';
  fs.writeFileSync(backupFile, JSON.stringify(obj2));
  const freshCtx = await browser.newContext({ viewport: { width: 360, height: 640 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const fp = await freshCtx.newPage();
  fp.on('pageerror', e => pageErrors.push(e.message));
  await fp.goto(BASE, { waitUntil: 'networkidle' });
  await fp.waitForSelector('#startGame');
  await fp.waitForTimeout(450);
  const freshIso = await fp.evaluate(() => ({ pre: document.body.classList.contains('v321-prestart'), hint: document.getElementById('appMain').innerText.includes('等你落笔'), navHid: getComputedStyle(document.getElementById('bottomNav')).visibility === 'hidden' }));
  assert(freshIso.pre && freshIso.hint && freshIso.navHid, '干净新设备首屏挂未开局标记、显示等你落笔且底栏隐藏');
  await fp.evaluate(() => { document.getElementById('modalRoot').innerHTML = ''; });
  await fp.setInputFiles('#importFile', backupFile);
  await fp.waitForSelector('#v321ConfirmImport');
  await fp.click('#v321ConfirmImport');
  await fp.waitForTimeout(350);
  assert(await fp.evaluate(() => state.created && state.name === '换机恢复者' && !document.body.classList.contains('v321-prestart')), '未创角状态导入备份后直接恢复人生');
  fs.unlinkSync(backupFile);

  await fp.setViewportSize({ width: 360, height: 640 });
  await fp.evaluate(() => { currentTab = 'cult'; renderGame(); });
  const narrow = await fp.evaluate(() => {
    const tb = document.querySelector('.topbar');
    return { docW: document.documentElement.scrollWidth, tbRight: tb.getBoundingClientRect().right, setRight: document.getElementById('settingsBtn').getBoundingClientRect().right };
  });
  assert(narrow.docW <= 360 && narrow.setRight <= 360, '360px 顶栏与页面均不溢出（settings right=' + Math.round(narrow.setRight) + '）');
  await freshCtx.close();
} finally {
  assert(pageErrors.length === 0, `运行期间零未捕获异常（${pageErrors.join(' | ')}）`);
  await browser.close();
  if (srv) srv.server.close();
}

console.log(`\nResult: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

