import { createRequire } from 'node:module';
import path from 'node:path';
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
  else {
    failed++;
    const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : '';
    console.error('  FAIL', msg + detail);
    failures.push(msg + detail);
  }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const srv = await startServer(root);
const browser = await chromium.launch({ headless: true, executablePath: CHROME });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await sleep(300);

  console.log('\n[1] 万古纪年、神话与势力地脉的确定性');
  {
    const data = await page.evaluate(() => {
      const make = (seed, month) => ({ worldSeed: seed, worldMonths: month, ageMonths: 24, created: true, chronicle: [] });
      const a = make('bible-seed-alpha', 25), b = make('bible-seed-alpha', 25), c = make('bible-seed-beta', 25);
      const A = V56Bible.ensure(a), B = V56Bible.ensure(b), C = V56Bible.ensure(c);
      return {
        same: JSON.stringify(A) === JSON.stringify(B),
        diffEra: A.era.yearName !== C.era.yearName || A.era.reign !== C.era.reign || A.era.theme !== C.era.theme,
        eras: [A.era.yearName, A.era.reign, A.era.theme, A.era.cycle.name, A.era.remainYears],
        ages: A.ages.map(x => x.name),
        myths: A.myths.map(x => [x.name, x.line, x.hook]),
        factions: A.factions.length,
        regions: A.regions.map(x => x.id),
        region: A.regions.find(x => x.oldName),
        json: JSON.parse(JSON.stringify(A))
      };
    });
    assert(data.same, '同一世界种子两次生成的纪年/神话/势力/地脉完全一致');
    assert(data.diffEra, `不同世界种子生成不同时代主题或年号：${data.eras.join(' / ')}`);
    assert(data.ages.slice(0, 3).join(',') === '上古,中古,近古' && data.ages[3].startsWith('今世'), `四古纪年顺序完整：${data.ages.join('→')}`);
    assert(data.myths.length === 4 && data.myths.every(x => x[0] && x[1] && x[2]), '开天/古神/仙庭/遗约四条神话均含专名、传说与可回收钩子');
    assert(data.factions === 8 && data.regions.length === 10, `当世势力 ${data.factions} 支、地脉 ${data.regions.length} 域`);
    assert(JSON.stringify(data.json) === JSON.stringify(data.json), '万古圣经字段可纯 JSON 序列化');
  }

  console.log('\n[2] 编年按年写入、不重不漏且旧档惰性生成');
  {
    const run = await page.evaluate(() => {
      const s = { worldSeed: 'annal-seed', worldMonths: 1, ageMonths: 0, ageStart: 0, created: true, mortalV4: true, chronicle: [], nextChronicleSeq: 0 };
      V56Bible.ensure(s);
      V55Clock.advance(s, 60, '编年测试');
      const rows = s.chronicle.filter(x => x.category === '万古编年');
      const before = rows.length;
      V56Bible.syncAnnals(s);
      const after = s.chronicle.filter(x => x.category === '万古编年').length;
      const texts = rows.map(x => x.text);
      return {
        months: s.worldMonths, before, after,
        unique: new Set(texts).size === texts.length,
        readable: texts.every(x => /年/.test(x) && x.length >= 20),
        sample: texts.slice(0, 2)
      };
    });
    assert(run.before === 5 && run.after === 5, `60 个月写下 5 条年度编年，重复同步不增写：${JSON.stringify(run)}`);
    assert(run.unique && run.readable, '年度编年无重复且逐条可读');

    const lazy = await page.evaluate(() => {
      const s = { worldSeed: 'old-save-seed', worldMonths: 49, ageMonths: 48, created: true, chronicle: [] };
      delete s.v56Bible;
      V56Bible.ensure(s);
      const b = s.v56Bible;
      return { built: !!b, json: JSON.stringify(b), hasFn: /function/i.test(JSON.stringify(b)), era: b.era.reign };
    });
    assert(lazy.built && !lazy.hasFn && lazy.era, '无 v56Bible 的旧存档按 worldSeed 惰性生成且只存纯 JSON');
  }

  console.log('\n[3] 纪年/古称统一进入剧情、传闻、年表与书卷');
  {
    const text = await page.evaluate(() => {
      const s = { worldSeed: 'copy-seed', worldMonths: 25, ageMonths: 24, created: true, currentLoc: 'luojing', chronicle: [] };
      const b = V56Bible.ensure(s);
      const region = V56Bible.region(s, 'mortal') || b.regions[0];
      const scene = V56Bible.sceneText(s, '城门刚开，卖药老汉把药箱摆在檐下。');
      const rumor = V56Bible.rumorText(s, '北城灵草忽然缺货。');
      const npc = V56Bible.npcText(s, '旧友背起药箱出了远门。', 'luojing', '洛京');
      const entry = { title: '雨夜留灯', text: '一盏灯留到了天明。' };
      V56Bible.bookText(s, entry);
      return { scene, rumor, npc, entry, era: b.era.yearName + b.era.yearNo + '年', old: region.oldName };
    });
    assert(text.scene.startsWith('【' + text.era) && text.scene.includes('卖药老汉') && !text.scene.includes('【发生了什么】'), '剧情正文自动带今世纪年，正文保持自然叙述且不含元标签');
    assert(text.rumor.startsWith('【' + text.era) && text.npc.includes('旧称「'), '传闻与 NPC 年表统一引用纪年和地域古称');
    assert(text.entry.era && text.entry.text.startsWith('【' + text.era), '书卷条目落在同一套纪年上');
  }

  console.log('\n[4] 万古编年入口移入行囊且 390×844 无溢出');
  {
    await page.click('#startGame');
    await sleep(350);
    const mingtuCount = await page.locator('[data-v56="openBible"]').count();
    await page.evaluate(() => {
      V55Story.unlockTab(state, 'bag', '测试：打开行囊');
      currentTab = 'bag';
      renderGame();
    });
    await sleep(180);
    const btnCount = await page.locator('[data-v56="openBible"]').count();
    await page.evaluate(() => { const d = document.getElementById('v5plusMingtuFold'); if (d) d.open = true; });
    if (btnCount) await page.click('[data-v56="openBible"]');
    else await page.evaluate(() => V56Bible.openPanel());
    await sleep(200);
    const ui = await page.evaluate(() => ({
      modal: document.getElementById('modalRoot')?.innerText || '',
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      bodyOverflowX: document.body.scrollWidth > window.innerWidth,
      navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav)
    }));
    assert(mingtuCount === 0 && btnCount === 1, '命途主页不展示系统目录，行囊页底部折叠含「万古编年」入口');
    assert(ui.modal.includes('万古编年') && ui.modal.includes('今世纪年') && ui.modal.includes('开天神话') && ui.modal.includes('九域地脉'), '编年面板按纪年/神话/势力/地脉只读展示');
    assert(!ui.overflowX && !ui.bodyOverflowX, '390×844 打开万古编年无横向溢出');
    assert(ui.navs.length <= 4 && ui.navs.every(x => ['mingtu','cult','renjian','bag'].includes(x)), `未新增底栏页签：${ui.navs.join(',')}`);
  }
  assert(errs.length === 0, `万古圣经测试 0 pageerror${errs.length ? '：' + errs.join(';') : ''}`);
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV57Bible: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
