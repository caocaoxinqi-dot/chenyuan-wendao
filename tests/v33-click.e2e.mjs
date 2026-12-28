import { createRequire } from 'node:module';
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, locale: 'zh-CN', serviceWorkers: 'block' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
let pass = 0, fail = 0;
const assert = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

await page.goto('file:///E:/chenyuan-wendao-v3.2-pwa/index.html', { waitUntil: 'load' });
await page.waitForSelector('#startGame');
await page.click('#startGame');
await sleep(400);
await page.evaluate(() => {
  closeModal();
  V3.v4.toggleMortalMode(false);
  state.realm = 8; state.layer = 9; state.qi = qiMax(); state.immortal.unlocked = false; state._heartTrialDone = false;
  currentTab = 'cult'; ui.cultView = 'main'; renderGame();
});
await page.click('[data-act="openBreak"]');
await sleep(150);
const modal1 = await page.locator('#modalRoot').innerText();
assert(modal1.includes('仙界') || modal1.includes('白日飞升') || modal1.includes('飞升'), '非命途沙盒点击「渡劫破境」弹出飞升说明弹窗');

await page.click('#confirmBreakV33');
await sleep(250);
const heartVisible = await page.locator('[data-v3="heartChoice"]').count();
assert(heartVisible >= 2, `出现心魔劫抉择（${heartVisible} 个选项）`);
await page.evaluate(() => { window.__origRnd = Math.random; Math.random = () => 0.001; });
await page.click('[data-v3="heartChoice"]');
await sleep(2900);
await page.evaluate(() => { Math.random = window.__origRnd || Math.random; });
const afterAsc = await page.evaluate(() => ({ realm: state.realm, layer: state.layer, unlocked: state.immortal.unlocked, power: stats().power, modal: document.getElementById('modalRoot').innerText }));
assert(afterAsc.realm === 9 && afterAsc.layer === 1 && afterAsc.unlocked, `纯点击心魔劫+雷劫后真实飞升至散仙1层（realm=${afterAsc.realm}, layer=${afterAsc.layer}）`);
assert(afterAsc.power > 30000, `飞升后战力大幅跃升至 ${afterAsc.power}`);
assert(afterAsc.modal.includes('散仙'), '突破成功页显示散仙境界');

await page.evaluate(() => { closeModal(); currentTab = 'cult'; renderGame(); });
await sleep(150);
const homeText = await page.locator('#appMain').innerText();
assert(homeText.includes('我这一生') && await page.locator('[data-act="openNovelHub"]').count() === 1, '主页露出「我这一生」小说入口卡片');

await page.click('[data-act="openNovelHub"]');
await sleep(250);
assert((await page.locator('.v33-novel').count()) === 1, '点击「阅读小说正传与海报」直接打开小说');
await page.click('[data-v33saga="tab"][data-t="poster"]');
await sleep(350);
assert((await page.locator('#v33PosterImg').count()) === 1, '切换到海报长卷正常渲染');
await page.click('[data-v33saga="tab"][data-t="share"]');
await sleep(100);
await page.fill('#v33GameUrlInput', 'https://mygame.example.com');
await page.click('[data-v33saga="saveUrl"]');
await sleep(100);
assert((await page.locator('#v33GameUrlInput').inputValue()) === 'https://mygame.example.com', '保存游戏网址生效');
await page.keyboard.press('Escape');
await sleep(150);
await page.evaluate(() => { saveState(); closeModal(); });

await page.reload({ waitUntil: 'load' });
await sleep(600);
const afterReload = await page.evaluate(() => {
  if (document.querySelector('[data-v4="migContinue"]')) document.querySelector('[data-v4="migContinue"]').click();
  return { realm: state.realm, layer: state.layer, name: state.name, qiMax: qiMax(), overflow: document.documentElement.scrollWidth > window.innerWidth };
});
await sleep(150);
assert(afterReload.realm === 9 && afterReload.layer === 1, `刷新页面读档仍为散仙1层（realm=${afterReload.realm}, layer=${afterReload.layer}）`);
assert(!afterReload.overflow, '360px 窄屏飞升后主页无横向溢出');

await page.evaluate(() => V33Eternal.openImmortalModal());
await sleep(120);
const immText = await page.locator('#modalRoot').innerText();
assert(immText.includes('法则'), '打开无尽仙界面板正常显示法则内容');
await page.keyboard.press('Escape');
await sleep(100);
await page.evaluate(() => V33Eternal.openLongevityModal());
await sleep(120);
assert((await page.locator('#modalRoot').innerText()).includes('陪他走完这一生'), '打开长生相伴弹窗显示陪伴送终入口而非批量赐福');

assert(errors.length === 0, `全程零未捕获异常（${errors.join(';')}）`);
await page.screenshot({ path: 'shots/v33-home-immortal.png' });
await browser.close();
console.log(`\nClick Flow Result: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
