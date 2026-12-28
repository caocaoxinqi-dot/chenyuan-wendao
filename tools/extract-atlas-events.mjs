import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const browser = await chromium.launch({ headless: true, executablePath: chrome });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto('file:///' + path.join(root, 'index.html').replace(/\\/g, '/'), { waitUntil: 'load' });
  const events = await page.evaluate(() => window.V5EventAtlas && window.V5EventAtlas.EVENTS || []);
  if (!events.length) throw new Error('V5EventAtlas.EVENTS is empty');
  const outDir = path.join(root, 'content', 'events');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'atlas.json');
  fs.writeFileSync(outFile, JSON.stringify(events, null, 2) + '\n');
  console.log(`Exported ${events.length} events to ${path.relative(root, outFile)}`);
} finally {
  await browser.close();
}
