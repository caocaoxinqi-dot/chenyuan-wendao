import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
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
  else { failed++; const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : ''; console.error('  FAIL', msg + detail); failures.push(msg + detail); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

console.log('\n[1] 内容 lint 与确定性随机源');
{
  let lintOk = true, lintOut = '';
  try { lintOut = execFileSync(process.execPath, ['tools/lint-content.mjs'], { cwd: root, encoding: 'utf8' }); }
  catch (e) { lintOk = false; lintOut = String(e.stdout || '') + String(e.stderr || ''); }
  assert(lintOk && lintOut.includes('Content lint passed'), 'tools/lint-content.mjs 通过，元标签与硬模板句为 0');
  const files = ['src/v58_worlds.js', 'src/v58_rivals.js', 'src/v58_aspect.js'];
  const randomHits = files.filter(file => /Math\.random|Date\.now/.test(fs.readFileSync(path.join(root, file), 'utf8')));
  assert(randomHits.length === 0, `v58 新系统不使用 Math.random / Date.now 派生存档内容${randomHits.length ? '：' + randomHits.join(',') : ''}`);
}

const srv = await startServer(root);
const browser = await chromium.launch({ headless: true, executablePath: CHROME });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await sleep(250);
  await page.click('#startGame');
  await sleep(350);

  console.log('\n[2] 玩家可见核心叙事无元标签、AI 模板句，关键场景有物象与代价');
  {
    const res = await page.evaluate(() => {
      const banned = /【(?:发生了什么|为何轮到你|后果预告|前情)】|你选择了|事情逐渐明朗|命运的齿轮|这一刻|空气中弥漫着|眼中闪过一丝|嘴角勾起|心中暗道|与此同时|然而|只见|下一刻|说不清道不明/;
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.worldSeed = 'narrative-seed'; s.ageMonths = 192; s.worldMonths = 120; s.created = true;
      s.v55Story = s.v55Story || {};
      s.v55Story.sagaLog = { acts:[{ id:'narrative-act', act:0 }], endings:[] };
      delete s.v58Aspect; delete s.v58Rivals; delete s.v58Worlds;
      const eventTexts = [];
      for (const [id, ev] of Object.entries(V55Story.EVENTS || {})) {
        try {
          const raw = typeof ev.text === 'function' ? ev.text(s, {}) : ev.text;
          if (raw) eventTexts.push({ id, text:String(raw) });
        } catch (_) {}
      }
      const plotTexts = V7Plot.ALL.map(t => ({ id:t.id, text:t.text }));
      const worldTexts = [];
      for (const def of V58Worlds.WORLDS) {
        for (const step of [0, 1, 2]) worldTexts.push({ id:def.id + ':' + step, text:V58Worlds.stepInfo(s, { worldId:def.id, step, path:[def.nodes[0].id, def.decisions[0].id], at:120, months:step }).text });
      }
      const all = eventTexts.concat(plotTexts, worldTexts);
      const bad = all.filter(x => banned.test(x.text));
      const lantern = (V55Story.EVENTS.v55_lantern_walk && V55Story.EVENTS.v55_lantern_walk.text(s)) || '';
      const star = (V55Story.EVENTS.v55_star_ruin && V55Story.EVENTS.v55_star_ruin.text(s)) || '';
      return {
        scanned:all.length, bad,
        lantern: lantern.includes('兔子灯') && lantern.includes('人潮') && lantern.includes('锣鼓'),
        star: star.includes('残碑') && star.includes('星辉') && star.includes('骨文'),
        worlds: V58Worlds.WORLDS.every(x => x.spectacle && x.law && x.boss && x.boss.name && x.mark && x.mark.text && x.resource),
        plot: plotTexts.length >= 60 && V7Plot.ALL.every(t => {
          const range = V7Plot.TIER_RANGES[t.tier] || [20, 180];
          const punctuation = (t.text.match(/[，。；：！？]/g) || []).length;
          return t.text.length >= range[0] && t.text.length <= range[1] && punctuation >= (t.tier === 'minor' ? 1 : 2);
        }),
        plotSituation: V7Plot.ALL.every(t => {
          const minChoices = t.tier === 'minor' ? 2 : 3;
          return Array.isArray(t.situation) && t.situation.length >= 2 && t.situation.length <= 4 && t.choices.length >= minChoices && t.choices.every(c => c.gains && c.costs);
        })
      };
    });
    assert(res.scanned > 20 && res.bad.length === 0, `扫描 ${res.scanned} 段核心玩家文本，未出现元标签与硬模板句`);
    assert(res.lantern && res.star, '灯会与星墟残碑等关键场景含兔子灯、人潮、残碑、星辉、骨文等可视物象');
    assert(res.worlds, '六界场景均含奇观、物件、冲突与后续代价');
    assert(res.plot && res.plotSituation, `随机剧情模板数量与体量合规：${res.scanned} 段扫描，模板按小事/普通/重要/爽点分级落界，小事 2 选、其余 3 选，局势与得失齐全`);
  }

  console.log('\n[3] 同种子同变体、不同种子不同变体');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = seed; s.ageMonths = 192; s.worldMonths = 120; s.created = true;
        s.v55Story = s.v55Story || {}; s.v55Story.sagaLog = { acts:[{ id:'det-act', act:0 }], endings:[] };
        delete s.v58Aspect; delete s.v58Rivals; delete s.v58Worlds;
        return s;
      };
      const a = make('narrative-deterministic-a'), b = make('narrative-deterministic-a'), c = make('narrative-deterministic-b');
      const sig = s => JSON.stringify({
        worlds:V58Worlds.ensure(s),
        roster:V58Rivals.ensure(s).roster.map(x => x.name),
        aspect:V58Aspect.ensure(s).id
      });
      const sa = sig(a), sb = sig(b), sc = sig(c);
      return { same:sa === sb, diff:sa !== sc };
    });
    assert(res.same && res.diff, '同一世界种子重复推导结果一致，不同种子产生不同世界与群像变体');
  }

  assert(errs.length === 0, `叙事整改 0 pageerror${errs.length ? '：' + errs.join('; ') : ''}`);
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV58Narrative: ${passed} passed, ${failed} failed`);
if (failed) { console.error(failures.join('\n')); process.exit(1); }
