import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
export const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export function makeReporter(label){
  let passed = 0;
  let failed = 0;
  const failures = [];
  function assert(cond, msg, extra){
    if(cond){
      passed++;
      console.log('  PASS', msg);
      return;
    }
    failed++;
    const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : '';
    console.error('  FAIL', msg + detail);
    failures.push(msg + detail);
  }
  function finish(){
    console.log(`\n${label}: ${passed} passed, ${failed} failed`);
    if(failed){
      console.error(failures.join('\n'));
      process.exitCode = 1;
    }
  }
  return { assert, finish };
}

export async function openGame(opts){
  opts = opts || {};
  const viewport = opts.viewport || { width:390, height:844 };
  const srv = await startServer(root);
  const browser = await chromium.launch({ headless:true, executablePath:CHROME });
  const ctx = await browser.newContext({ viewport, locale:'zh-CN', serviceWorkers:'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(srv.url + '/index.html', { waitUntil:'load' });
  await page.waitForSelector('#startGame', { timeout:20000 });
  await page.waitForTimeout(250);
  async function close(){
    await ctx.close();
    await browser.close();
    srv.server.close();
  }
  return { root, srv, browser, ctx, page, errors, close };
}

export async function startFresh(page){
  await page.click('#startGame');
  await page.waitForTimeout(350);
  return page.evaluate(() => JSON.parse(JSON.stringify(state)));
}
