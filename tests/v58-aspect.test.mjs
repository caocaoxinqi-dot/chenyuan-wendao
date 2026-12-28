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
  else { failed++; const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : ''; console.error('  FAIL', msg + detail); failures.push(msg + detail); }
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
  await sleep(250);
  await page.click('#startGame');
  await sleep(350);

  console.log('\n[1] 法相觉醒确定性、七种神话形态、旧档惰性兼容');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = (seed, age) => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = seed; s.ageMonths = age; s.worldMonths = 60; s.created = true;
        s.v55Story = s.v55Story || {};
        s.v55Story.sagaLog = { acts:age >= 192 ? [{ id:'aspect-act', act:0 }] : [], endings:[] };
        delete s.v58Aspect;
        return s;
      };
      const a = make('aspect-seed-a', 192), b = make('aspect-seed-a', 192);
      const aa = V58Aspect.ensure(a), ab = V58Aspect.ensure(b);
      let diff = false;
      for (let i = 0; i < 30 && !diff; i++) {
        const c = make('aspect-seed-' + i, 192);
        diff = V58Aspect.ensure(c).id !== aa.id;
      }
      const dormant = V58Aspect.ensure(make('aspect-young', 12));
      const legacy = V58Aspect.ensure(make('aspect-old', 240));
      const keys = Object.keys(aa).sort().join(',');
      const defs = V58Aspect.ASPECTS.map(x => ({ id:x.id, refs:x.refs.length, passive:x.passiveName, active:x.activeName }));
      return {
        same:aa.id === ab.id && aa.stage === ab.stage,
        diff, awake:aa.stage === 1 && aa.awakenedAt > 0,
        dormant:dormant.stage === 0 && dormant.awakenedAt === 0,
        legacy:legacy.awakenedAt > 0 && legacy.stage >= 1,
        count:defs.length, defs,
        keys,
        json:JSON.stringify(JSON.parse(JSON.stringify(aa))) === JSON.stringify(aa)
      };
    });
    assert(res.same && res.diff && res.awake, '同种子法相觉醒一致，不同种子可出现不同本命法相');
    assert(res.dormant && res.legacy, '未满十六岁保持沉睡，旧档年满十六岁惰性觉醒');
    assert(res.count === 7 && res.defs.every(x => x.refs >= 3 && x.passive && x.active), '七种法相均带世界圣经专名、被动与终极技');
    assert(res.keys === 'awakenedAt,id,marks,stage,used' && res.json, `v58Aspect 状态字段纯 JSON：${res.keys}`);
  }

  console.log('\n[2] 三阶成长：初显 → 法相 → 镇世');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'aspect-growth-seed'; s.ageMonths = 192; s.worldMonths = 70; s.created = true;
      s.v55Story = s.v55Story || {}; s.v55Story.sagaLog = { acts:[{ id:'grow-act', act:0 }], endings:[] };
      delete s.v58Aspect;
      V58Aspect.ensure(s);
      const one = V58Aspect.info(s);
      V58Aspect.addMarks(s, 3, '测试');
      const two = V58Aspect.info(s);
      V58Aspect.addMarks(s, 5, '测试');
      const three = V58Aspect.info(s);
      return { one:one.stageName, two:two.stageName, three:three.stageName, marks:s.v58Aspect.marks, used:s.v58Aspect.used };
    });
    assert(res.one === '初显' && res.two === '法相' && res.three === '镇世' && res.marks === 8, `道痕 0/3/8 驱动三阶晋升：${res.one} → ${res.two} → ${res.three}`);
  }

  console.log('\n[3] 战斗终极技、被动护命与寿元/心魔代价');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'aspect-fight-seed'; s.ageMonths = 192; s.worldMonths = 80; s.created = true;
      s.v55Story = s.v55Story || {}; s.v55Story.sagaLog = { acts:[{ id:'fight-act', act:0 }], endings:[] };
      delete s.v58Aspect;
      state = s;
      V58Aspect.ensure(s);
      const beforeLife = s.curseLifeMonths || 0, beforeHeart = s.heartDemon || 0;
      const fight = { name:'试炼傀儡', hp:2000, maxHp:2000, def:5, log:[], dmgBy:{}, dmgTotal:0 };
      const cast = V58Aspect.useBattle(s, fight, (f, dmg, kind) => {
        f.hp = Math.max(0, f.hp - dmg); f.dmgTotal = (f.dmgTotal || 0) + dmg;
        f.dmgBy[kind] = (f.dmgBy[kind] || 0) + dmg;
      });
      const second = V58Aspect.useBattle(s, fight);
      const maxHp = (typeof stats === 'function' ? stats().maxHp : 160);
      s.hp = Math.max(1, Math.round(maxHp * 0.2));
      const passiveFight = { name:'第二傀儡', hp:200, maxHp:200, def:1, log:[], dmgBy:{}, dmgTotal:0 };
      const passive = V58Aspect.afterEnemyHit(s, passiveFight);
      const hpAfter = s.hp;
      return {
        castOk:cast.ok, damage:cast.damage, fightHp:fight.hp,
        used:s.v58Aspect.used, battleUsed:fight.v58AspectUsed,
        secondOk:second.ok,
        lifeDelta:(s.curseLifeMonths || 0) - beforeLife,
        heartDelta:(s.heartDemon || 0) - beforeHeart,
        passive:!!passive, hpAfter, shield:passiveFight.shield || 0,
        maxHp
      };
    });
    assert(res.castOk && res.damage > 0 && res.fightHp < 2000 && res.battleUsed, `终极技造成 ${res.damage} 点伤害并标记本战已显化`);
    assert(res.secondOk === false && res.used === 1, '同一场战斗不能重复释放法相终极技');
    assert(res.lifeDelta > 0 && res.heartDelta > 0, `显化真实支付寿元上限与心魔：${JSON.stringify({ life:res.lifeDelta, heart:res.heartDelta })}`);
    assert(res.passive && res.hpAfter > Math.round(res.maxHp * 0.2) && res.shield > 0, '气血跌破三成时被动回复气血并生成护体');
  }

  console.log('\n[4] 命盘与命途入口、法相 SVG、390 宽无溢出');
  {
    await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'aspect-ui-seed'; s.ageMonths = 192; s.worldMonths = 90; s.created = true;
      s.v55Story = s.v55Story || {}; s.v55Story.sagaLog = { acts:[{ id:'ui-act', act:0 }], endings:[] };
      delete s.v58Aspect;
      state = s; V58Aspect.ensure(s);
      V6Discovery.discover(s, 'aspect', '测试：旧档已实际觉醒法相');
      V55Story.unlockTab(s, 'bag', '测试：打开行囊');
      currentTab = 'bag';
      saveState(); renderGame();
    });
    await sleep(180);
    const ui = await page.evaluate(() => {
      const fold = document.getElementById('v5plusMingtuFold');
      if(fold) fold.open = true;
      const btn = document.querySelector('[data-v58a="open"]');
      if(btn) btn.click();
      const modal = document.getElementById('modalRoot');
      return {
        hasButton:!!btn,
        text:modal?.innerText || '',
        svg:modal?.querySelectorAll('svg').length || 0,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav)
      };
    });
    assert(ui.hasButton && ui.text.includes('神话法相') && ui.text.includes('终极技') && ui.svg >= 1, '发现后行囊手札入口可打开法相面板并渲染 SVG 法相盘');
    assert(!ui.overflow && ui.navs.length <= 4 && ui.navs.every(x => ['mingtu','cult','renjian','bag'].includes(x)), '法相面板 390 宽无横向溢出且不新增底栏');
    await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
  }

  assert(errs.length === 0, `神话法相 0 pageerror${errs.length ? '：' + errs.join('; ') : ''}`);
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV58Aspect: ${passed} passed, ${failed} failed`);
if (failed) { console.error(failures.join('\n')); process.exit(1); }
