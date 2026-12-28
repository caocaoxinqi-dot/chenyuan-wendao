import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const root = path.resolve('.');
let pass = 0, fail = 0;
const assert = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 临时替换 author-config.js 内容模拟作者发布后的线上文件
const cfgPath = path.join(root, 'author-config.js');
const backup = fs.readFileSync(cfgPath, 'utf8');
let currentCfg = 'window.CY_AUTHOR_CONFIG = { gameUrl: "", authorName: "", wechatId: "", qrImage: "", patrons: [] };';

const server = http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/') u = '/index.html';
  if (u === '/author-config.js') { res.writeHead(200, { 'Content-Type': 'application/javascript;charset=utf-8' }); res.end(currentCfg); return; }
  const p = path.join(root, u);
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); res.end(); return; }
  const ext = path.extname(p);
  const mime = { '.html': 'text/html;charset=utf-8', '.js': 'application/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  res.end(fs.readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });

try {
  // 1. 作者本地配置
  const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const pA = await ctxA.newPage();
  const errsA = [];
  pA.on('pageerror', e => errsA.push(e.message));
  await pA.goto(url, { waitUntil: 'load' });
  await pA.waitForSelector('#startGame');
  await pA.click('#startGame');
  await sleep(200);
  await pA.evaluate(() => { closeModal(); window.V33Saga.openSagaNovelModal('share'); });
  await sleep(100);
  await pA.fill('#v33GameUrlInput', 'https://wendao-demo.pages.dev');
  await pA.fill('#v33WechatInput', 'cy_master_2026');
  await pA.fill('#v33AuthorInput', '陈缘居士');
  // 用生成的测试收款码图片上传
  const dataUrl = await pA.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 200;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,200,200); x.fillStyle = '#000';
    for (let i=0;i<12;i++) for (let j=0;j<12;j++) if ((i*j+i+j)%3===0) x.fillRect(10+i*15,10+j*15,14,14);
    return c.toDataURL('image/png');
  });
  const pngBuf = Buffer.from(dataUrl.split(',')[1], 'base64');
  const tmpImg = path.join(root, 'shots', '_test_qr.png');
  fs.mkdirSync(path.dirname(tmpImg), { recursive: true });
  fs.writeFileSync(tmpImg, pngBuf);
  await pA.setInputFiles('#v33QrFile', tmpImg);
  await sleep(300);
  const qrVal = await pA.inputValue('#v33QrInput');
  assert(qrVal.startsWith('data:image/jpeg;base64,'), `本地上传收款码自动压缩内嵌（长度 ${qrVal.length}）`);

  const [download] = await Promise.all([pA.waitForEvent('download'), pA.click('[data-v33saga="exportAuthorConfig"]')]);
  const dlPath = path.join(root, 'shots', 'author-config.exported.js');
  await download.saveAs(dlPath);
  currentCfg = fs.readFileSync(dlPath, 'utf8');
  assert(currentCfg.includes('wendao-demo.pages.dev') && currentCfg.includes('陈缘居士') && currentCfg.includes('data:image/jpeg;base64'), '下载的配置文件包含游戏网址、署名与内嵌收款码');
  assert(errsA.length === 0, `作者配置过程零异常（${errsA.join(';')}）`);
  await ctxA.close();

  // 2. 全新玩家（干净浏览器上下文，无 localStorage）打开游戏
  const ctxB = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const pB = await ctxB.newPage();
  const errsB = [];
  pB.on('pageerror', e => errsB.push(e.message));
  await pB.goto(url, { waitUntil: 'load' });
  await pB.waitForSelector('#startGame');
  await pB.click('#startGame');
  await sleep(200);
  const playerView = await pB.evaluate(() => {
    closeModal();
    window.V33Saga.setConfig({}); // 清掉本地覆盖后重读公开配置不可行，直接 reload 已测；这里直接调用 openRewardPage 前先清空 localStorage 并刷新
    localStorage.removeItem('chenyuan_saga_config');
    return window.V33Saga.getConfig();
  });
  assert(playerView.gameUrl === 'https://wendao-demo.pages.dev' && playerView.authorName === '陈缘居士' && playerView.qrImage.startsWith('data:image'), '全新玩家无需任何设置即读到作者发布的赞赏配置');
  await pB.evaluate(() => { localStorage.removeItem('chenyuan_saga_config'); location.reload(); });
  await pB.waitForSelector('#appShell');
  await sleep(400);
  await pB.evaluate(() => { closeModal(); window.V33Saga.openRewardPage(); });
  await sleep(150);
  const html = await pB.locator('#modalRoot').innerText();
  assert(html.includes('陈缘居士') && html.includes('一盏清茶') && html.includes('cy_master_2026'), '玩家打开赞赏页看到作者署名、心意档位与微信号');
  assert((await pB.locator('#modalRoot img[alt="作者赞赏收款码"]').count()) === 1, '玩家端正常显示内嵌收款码图片');
  assert(errsB.length === 0, `玩家端零未捕获异常（${errsB.join(';')}）`);
  await ctxB.close();
} finally {
  fs.writeFileSync(cfgPath, backup);
  server.close();
  await browser.close();
}
console.log(`\nReward Loop Result: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
