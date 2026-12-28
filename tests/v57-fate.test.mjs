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

  console.log('\n[1] 先天/后天命格确定性、槽位与因缘演化');
  {
    const res = await page.evaluate(() => {
      const origin = { id:'ferry_tight_rain', familyId:'ferry', circumstanceId:'tight', season:'winter', originId:'boat' };
      const make = (seed, keys) => {
        const causal = {};
        (keys || []).forEach((k, i) => { causal[k] = { key:k, label:'因缘' + (i + 1), text:'一段选择留下的旧痕。', month:i + 2 }; });
        return { worldSeed:seed, worldMonths:30, ageMonths:24, created:true, worldFactions:{}, chronicle:[], v55Story:{ origin, causal, echoed:{}, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[] } };
      };
      const a = make('fate-seed-a', ['lamp_oath', 'ferry_debt', 'rain_letter', 'herb_box']);
      const b = make('fate-seed-a', ['lamp_oath', 'ferry_debt', 'rain_letter', 'herb_box']);
      const c = make('fate-seed-b', ['sword_echo', 'tide_oath']);
      const ea = V57Fate.ensure(a), eb = V57Fate.ensure(b), ec = V57Fate.ensure(c), none = V57Fate.ensure(make('fate-seed-c', []));
      return {
        same: JSON.stringify(ea) === JSON.stringify(eb),
        diff: ea.innate.name !== ec.innate.name || ea.acquired[0].name !== ec.acquired[0].name,
        aSlots: ea.acquired.length, cSlots: ec.acquired.length, noneSlots: none.acquired.length,
        noDup: new Set(ea.acquired.map(x => x.id)).size === ea.acquired.length,
        proper: [ea.innate].concat(ea.acquired).every(x => x.name && x.verdict && x.effectText && /[\u4e00-\u9fa5]/.test(x.verdict)),
        blank: none.acquired.every(x => x.name.includes('未应之格')),
        jsonOk: JSON.stringify(JSON.parse(JSON.stringify(ea))) === JSON.stringify(ea)
      };
    });
    assert(res.same, '同一种子、同一出身与因果组合推导出完全相同的命盘');
    assert(res.diff, '不同种子或因果组合推导出不同命格');
    assert(res.aSlots === 3 && res.cSlots === 2 && res.noneSlots === 2, `后天命格槽位 2–3 个且随因果演化：${res.aSlots}/${res.cSlots}/${res.noneSlots}`);
    assert(res.noDup && res.proper && res.blank, '命格含名称/判词/效果，无重复槽位，空因缘显示未应之格');
    assert(res.jsonOk, 'state.v55Fate 为纯 JSON 字段');
  }

  console.log('\n[2] 因果落星确定、同 key 不重复、回响点亮幂等');
  {
    const res = await page.evaluate(() => {
      const s = { worldSeed:'star-seed', worldMonths:25, ageMonths:24, created:true, chronicle:[], v55Story:{ origin:{id:'x',familyId:'lantern',circumstanceId:'clear',season:'spring',originId:'farm'}, causal:{}, echoed:{}, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[] } };
      V55Story.setCausal(s, 'star_key_a', '留住一盏灯', '雨夜里替人留过一盏灯。', 'test');
      const one = V57Fate.ensure(s);
      const count1 = one.stars.length;
      const p1 = JSON.stringify(one.stars[0]);
      V57Fate.place(s, 'star_key_a', '留住一盏灯');
      V57Fate.place(s, 'star_key_a', '留住一盏灯');
      const count2 = V57Fate.ensure(s).stars.length;
      const posA = V57Fate.ensure(s).stars.find(x => x.key === 'star_key_a');
      V57Fate.light(s, 'star_key_a', 30);
      V57Fate.light(s, 'star_key_a', 31);
      const st = V57Fate.ensure(s).stars.find(x => x.key === 'star_key_a');
      V55Story.setCausal(s, 'star_key_b', '渡口旧账', '渡口的旧账终于有人来还。', 'test');
      const two = V57Fate.ensure(s);
      return { count1, count2, samePos:posA.x === JSON.parse(p1).x && posA.y === JSON.parse(p1).y, lit:st.lit, litAt:st.litAt, litCount:two.stars.filter(x => x.lit).length, twoCount:two.stars.length };
    });
    assert(res.count1 === 1 && res.count2 === 1 && res.samePos, '同一 causalKey 只落一颗星，坐标由 key 确定性生成');
    assert(res.lit && res.litAt === 30 && res.litCount === 1, '回响点亮幂等：重复点亮不重复计星也不改首次月份');
    assert(res.twoCount === 2, '新 causalKey 仅新增对应命星');

    const engine = await page.evaluate(() => {
      const st = { worldSeed:'echo-light-seed', worldMonths:6, ageMonths:24, created:true, mortalV4:true, chronicle:[], nps:[], worldFactions:{} };
      state = st;
      state.mingTu = { book:[], seen:{} };
      V55Story.resetLife(state, { age:0, seed:'echo-light-seed' });
      state.worldMonths = 25; state.ageMonths = 24;
      state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
      state.v55Story.pending = [];
      V55Story.setCausal(state, 'echo_star', '旧事回响', '这段旧事会被后来的人提起。', 'test');
      V55Story.schedule(state, { eventId:'v55_causal_echo', atMonth:26, key:'fate_echo_test', meta:{ causalKey:'echo_star' } });
      const before = V57Fate.ensure(state).stars.find(x => x.key === 'echo_star').lit;
      V55Clock.advance(state, 2, '回响点亮测试');
      const after = V57Fate.ensure(state).stars.find(x => x.key === 'echo_star');
      const count = V57Fate.ensure(state).stars.length;
      V55Clock.advance(state, 3, '回响不重复测试');
      return { before, lit:after.lit, litAt:after.litAt, count, countAfter:V57Fate.ensure(state).stars.length };
    });
    assert(engine.before === false && engine.lit === true && engine.count === engine.countAfter, `v55_causal_echo 到点后点亮对应命星且不重复落星：${JSON.stringify(engine)}`);
  }

  console.log('\n[3] 命格被动接入旅行与月推进，宿慧/寿元不改');
  {
    const passive = await page.evaluate(() => {
      const origin = { id:'x', familyId:'lantern', circumstanceId:'clear', season:'spring', originId:'farm' };
      let travel = null, heart = null;
      for(let i=0;i<24 && (!travel || !heart);i++){
        const s = { worldSeed:'passive-seed-' + i, worldMonths:25, ageMonths:24, created:true, worldFactions:{}, chronicle:[], v55Story:{ origin:{...origin, familyId:i%2?'lantern':'ferry'}, causal:{}, echoed:{}, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[] } };
        const f = V57Fate.ensure(s);
        if(!travel && f.innate.code === 'travel') travel = { seed:s.worldSeed, mul:V57Fate.travelMul(s) };
        if(!heart && f.innate.code === 'heart'){ s.heartDemon = 7; V57Fate.heartTick(s); heart = { seed:s.worldSeed, after:s.heartDemon }; }
      }
      const registered = !!(window.V55Clock && V55Clock.stages && (V55Clock.stages.age || []).some(x => x.id === 'v57-fate-heart'));
      return { travel, heart, registered };
    });
    assert(passive.travel && passive.travel.mul < 1, `远行命格实际把耗时乘数压到 ${passive.travel && passive.travel.mul}`);
    assert(passive.heart && passive.heart.after === 6, `心魔命格每月减 1：${JSON.stringify(passive.heart)}`);
    assert(passive.registered, '命盘被动已注册到 V55Clock age 阶段');
  }

  console.log('\n[4] 旧档惰性生成与命盘 UI 无溢出');
  {
    await page.click('#startGame');
    await sleep(350);
    const before = await page.evaluate(() => {
      const r = document.querySelector('[data-v4="chooseScene"]')?.getBoundingClientRect();
      return { top:r ? r.top : null, mingtuBtn:document.querySelectorAll('[data-v57fate="open"]').length };
    });
    await page.evaluate(() => {
      V55Story.unlockTab(state, 'bag', '测试：打开行囊');
      currentTab = 'bag'; renderGame();
    });
    await sleep(180);
    const bag = await page.evaluate(() => {
      const d = document.getElementById('v5plusMingtuFold'); if(d) d.open = true;
      return { btn:document.querySelectorAll('[data-v57fate="open"]').length };
    });
    if (bag.btn) await page.click('[data-v57fate="open"]');
    else await page.evaluate(() => V57Fate.openPanel());
    await sleep(220);
    const ui = await page.evaluate(() => {
      const modal = document.getElementById('modalRoot')?.innerText || '';
      const svg = document.querySelector('#modalRoot svg[aria-label="命盘因果星图"]');
      const old = { worldSeed:'lazy-fate-old', worldMonths:37, ageMonths:24, created:true, chronicle:[] };
      delete old.v55Fate;
      const first = JSON.stringify(V57Fate.ensure(old));
      delete old.v55Fate;
      const second = JSON.stringify(V57Fate.ensure(old));
      return {
        modal, hasSvg:!!svg, svgW:svg ? svg.getBoundingClientRect().width : 0,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
        lazySame:first === second, lazyBuilt:!!old.v55Fate
      };
    });
    assert(before.mingtuBtn === 0 && bag.btn === 1, '命途主页不展示系统目录，行囊页底部折叠含命盘入口');
    assert(before.top !== null && before.top < 844, `新开局岔路按钮仍在首屏：top=${before.top}`);
    assert(ui.modal.includes('命盘') && ui.modal.includes('先天命格') && ui.modal.includes('后天命格') && ui.modal.includes('寿元刻度') && ui.modal.includes('当前天时'), '命盘面板展示命格、命星、因果线与天时/寿元刻度');
    assert(ui.hasSvg && ui.svgW <= 366, `SVG 命盘适配 390 宽：${ui.svgW}`);
    assert(!ui.overflowX && ui.navs.length <= 4 && ui.navs.every(x => ['mingtu','cult','renjian','bag'].includes(x)), '命盘 UI 无横向溢出且不新增底栏页签');
    assert(ui.lazyBuilt && ui.lazySame, '旧档无 v55Fate 时惰性生成且重算一致');
  }
  assert(errs.length === 0, `命盘测试 0 pageerror${errs.length ? '：' + errs.join(';') : ''}`);
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV57Fate: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
