import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function candidatePlaywrightDirs(){
  const dirs = [];
  const explicit = process.env.PLAYWRIGHT_PATH || process.env.PLAYWRIGHT_MODULE;
  if(explicit){
    const resolved = path.resolve(explicit);
    dirs.push(fs.existsSync(resolved) && fs.statSync(resolved).isDirectory() ? resolved : path.dirname(resolved));
  }
  const nodePaths = String(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean);
  for(const base of nodePaths) dirs.push(path.join(base, 'playwright'));
  dirs.push(
    path.join(root, 'node_modules', 'playwright'),
    path.resolve('E:/npm-global/node_modules/playwright'),
    path.join(process.env.APPDATA || '', 'npm', 'node_modules', 'playwright'),
    path.join(process.env.npm_config_prefix || '', 'node_modules', 'playwright')
  );
  return [...new Set(dirs.filter(Boolean))];
}

function loadPlaywright(){
  const tried = [];
  try {
    const local = createRequire(import.meta.url)('playwright');
    tried.push('module:playwright');
    return { module:local, source:tried[tried.length - 1] };
  } catch(_) {}
  for(const dir of candidatePlaywrightDirs()){
    const pkg = path.join(dir, 'package.json');
    if(!fs.existsSync(pkg)) continue;
    try {
      const req = createRequire(pkg);
      const mod = req('./');
      tried.push(dir);
      return { module:mod, source:dir };
    } catch(_) {}
  }
  throw new Error('无法解析 Playwright。已尝试: ' + tried.concat(candidatePlaywrightDirs()).join(' | '));
}

function chromeCandidates(){
  const list = [];
  if(process.env.CHROME_PATH) list.push({ path:process.env.CHROME_PATH, source:'CHROME_PATH' });
  const programFiles = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)']].filter(Boolean);
  const local = process.env.LOCALAPPDATA || '';
  for(const base of programFiles){
    list.push({ path:path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'), source:'Windows Chrome' });
    list.push({ path:path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), source:'Windows Edge' });
  }
  if(local){
    list.push({ path:path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe'), source:'Windows 用户 Chrome' });
    list.push({ path:path.join(local, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), source:'Windows 用户 Edge' });
  }
  list.push(
    { path:'C:/Program Files/Google/Chrome/Application/chrome.exe', source:'原兼容 Chrome' },
    { path:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', source:'原兼容 Edge' }
  );
  return list;
}

const playwright = loadPlaywright();
export const chromium = playwright.module.chromium;
export const PLAYWRIGHT_SOURCE = playwright.source;

function resolveChrome(){
  for(const candidate of chromeCandidates()){
    if(candidate.source === 'CHROME_PATH' || fs.existsSync(candidate.path)) return candidate;
  }
  try {
    const bundled = chromium.executablePath();
    if(bundled && fs.existsSync(bundled)) return { path:bundled, source:'Playwright bundled Chromium' };
  } catch(_) {}
  return { path:'C:/Program Files/Google/Chrome/Application/chrome.exe', source:'fallback' };
}

const resolvedChrome = resolveChrome();
export const CHROME = resolvedChrome.path;
export const BROWSER_ENV = Object.freeze({
  playwrightSource:PLAYWRIGHT_SOURCE,
  chromeSource:resolvedChrome.source,
  chromePath:resolvedChrome.path
});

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
    const cleanup = Promise.resolve().then(async () => {
      try { await ctx.close(); } catch(_) {}
      try { await browser.close(); } catch(_) {}
      try { srv.server.closeAllConnections?.(); } catch(_) {}
      try { srv.server.close(); } catch(_) {}
    });
    await Promise.race([cleanup, new Promise(resolve => setTimeout(resolve, 2500))]);
  }
  return { root, srv, browser, ctx, page, errors, close };
}

export async function startFresh(page){
  await page.click('#startGame');
  await page.waitForTimeout(350);
  return page.evaluate(() => JSON.parse(JSON.stringify(state)));
}
