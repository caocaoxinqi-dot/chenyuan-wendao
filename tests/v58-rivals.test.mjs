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

  console.log('\n[1] 十二人天骄谱、本世激活四人、种子确定性');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = seed; s.worldMonths = 30; s.ageMonths = 192; s.created = true;
        delete s.v58Rivals;
        return s;
      };
      const a = make('rivals-seed-a'), b = make('rivals-seed-a'), c = make('rivals-seed-b');
      const ra = V58Rivals.ensure(a), rb = V58Rivals.ensure(b), rc = V58Rivals.ensure(c);
      const namesA = ra.roster.map(x => x.name), namesB = rb.roster.map(x => x.name), namesC = rc.roster.map(x => x.name);
      const active = ra.roster.filter(x => x.active).length;
      const shapeOk = ra.roster.every(x => x.name && x.origin && x.faction && x.personality && x.dream && x.weakness && x.move && x.speech && x.growth && typeof x.realm === 'number');
      return {
        count:ra.roster.length, active, shapeOk,
        same:namesA.join('|') === namesB.join('|'),
        diff:namesA.join('|') !== namesC.join('|'),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(ra))) === JSON.stringify(ra)
      };
    });
    assert(res.count === 12 && res.active === 4 && res.shapeOk, '每世生成 12 名天骄并激活 4 名，人物字段完整');
    assert(res.same && res.diff, '同种子名单一致，不同种子名单不同');
    assert(res.jsonOk, 'v58Rivals 状态为纯 JSON');
  }

  console.log('\n[2] 每 36 个月开台、到点恰好触发一次、三轮后重新排期');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'rivals-tournament-seed'; s.worldMonths = 36; s.ageMonths = 192; s.created = true;
      s.realm = 9; s.layer = 9; s.v34 = s.v34 || {}; s.v34.geniusFame = 10000;
      delete s.v58Rivals;
      state = s;
      window.saveState = () => {};
      const r = V58Rivals.ensure(s);
      const first = V58Rivals.tick(s, 36);
      const second = V58Rivals.tick(s, 36);
      const before = s.worldMonths;
      const rounds = [];
      for (let i = 0; i < 3 && r.tournament.round > 0; i++) rounds.push(V58Rivals.playRound(s, 0));
      const next = r.tournament.nextAt;
      const early = V58Rivals.tick(s, next - 1);
      const due = V58Rivals.tick(s, next);
      return {
        first, second,
        roundAfterFirst:r.tournament.round,
        rounds:rounds.length,
        done:rounds.some(x => x && x.done),
        champion:rounds.some(x => x && x.champion),
        months:s.worldMonths - before,
        next, early, due
      };
    });
    assert(res.first === 1 && res.second === 0 && res.roundAfterFirst === 1, '第 36 月开台且重复 tick 不重复开台');
    assert(res.rounds === 3 && res.done && res.months === 3, `三轮争锋真实耗时并收束：${JSON.stringify(res)}`);
    assert(res.early === 0 && res.due === 1, '下一届在 36 个月后准点开启一次');
  }

  console.log('\n[3] 挑战、结盟、背刺改变关系；不同打法可产生不同结局');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = (seed, strong) => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = seed; s.worldMonths = 20; s.ageMonths = 192; s.created = true;
        s.realm = strong ? 9 : 0; s.layer = strong ? 9 : 1;
        s.v34 = s.v34 || {}; s.v34.geniusFame = strong ? 10000 : 0;
        delete s.v58Rivals;
        return s;
      };
      const s = make('rivals-relation-seed', true);
      state = s;
      const roster = V58Rivals.ensure(s).roster;
      const target = roster[0];
      const before = V58Rivals.relationOf(target);
      const duel = V58Rivals.duel(s, target.id);
      const afterDuel = V58Rivals.relationOf(target);
      const ally = V58Rivals.alliance(s, target.id);
      const afterAlly = V58Rivals.relationOf(target);
      const betray = V58Rivals.betray(s, target.id);
      const afterBetray = V58Rivals.relationOf(target);

      let different = false;
      for (let i = 0; i < 80 && !different; i++) {
        const seed = 'rivals-choice-' + i;
        const a = make(seed, false), b = make(seed, false);
        state = a; V58Rivals.tick(a, 36); const ra = V58Rivals.playRound(a, 0);
        state = b; V58Rivals.tick(b, 36); const rb = V58Rivals.playRound(b, 1);
        if (ra && rb && ra.ok && rb.ok && ra.win !== rb.win) different = true;
      }
      return { before, afterDuel, afterAlly, afterBetray, duel:duel.ok, ally:ally.ok, betray:betray.ok, different };
    });
    assert(res.duel && res.ally && res.betray && res.before === '陌生' && res.afterDuel !== '陌生' && res.afterAlly === '盟友' && res.afterBetray === '死敌', '挑战、结盟、背刺分别改变关系状态');
    assert(res.different, '同一场争锋中强攻与稳守的选择可导向不同胜负');
  }

  console.log('\n[4] 旧档兼容与 390×844 天骄谱 UI');
  {
    const lazy = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'rivals-lazy-seed'; s.worldMonths = 30; s.ageMonths = 192; s.created = true;
      delete s.v58Rivals;
      const r = V58Rivals.ensure(s);
      return {
        ok:Array.isArray(r.roster) && r.roster.length === 12 && Array.isArray(r.history),
        json:JSON.stringify(JSON.parse(JSON.stringify(r))) === JSON.stringify(r)
      };
    });
    assert(lazy.ok && lazy.json, '旧档无 v58Rivals 时惰性生成并保持纯 JSON');

    await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'rivals-ui-seed'; s.worldMonths = 50; s.ageMonths = 192; s.created = true;
      delete s.v58Rivals;
      state = s; V58Rivals.ensure(s);
      V6Discovery.discover(s, 'rivals', '测试：旧档已实际接触天骄战台');
      V55Story.unlockTab(s, 'bag', '测试：打开行囊');
      currentTab = 'bag';
      saveState(); renderGame();
    });
    await sleep(180);
    const ui = await page.evaluate(() => {
      const fold = document.getElementById('v5plusMingtuFold');
      if(fold) fold.open = true;
      const btn = document.querySelector('[data-v58r="open"]');
      if(btn) btn.click();
      return {
        hasButton:!!btn,
        text:document.getElementById('modalRoot')?.innerText || '',
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav)
      };
    });
    assert(ui.hasButton && ui.text.includes('万族天骄谱') && ui.text.includes('本世群像') && ui.text.includes('十二人'), '天骄谱入口与十二人群像面板可打开');
    assert(!ui.overflow && ui.navs.length <= 4 && ui.navs.every(x => ['mingtu','cult','renjian','bag'].includes(x)), '天骄谱在 390 宽下无横向溢出且不新增底栏');
    await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
  }

  console.log('\n[5] 天骄进入命途事件、长篇篇章与故人系统');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'rivals-link-seed'; s.worldMonths = 24; s.ageMonths = 192; s.created = true;
      s.realm = 9; s.layer = 9; s.v34 = s.v34 || {}; s.v34.geniusFame = 10000;
      delete s.v58Rivals; delete s.npcs;
      state = s;
      const row = V58Rivals.eventRival(s, 'duel');
      const eventText = V55Story.EVENTS.v55_rival_duel.text(s);
      const pleaRow = V58Rivals.eventRival(s, 'plea');
      const pleaText = V55Story.EVENTS.v55_rival_plea.text(s);
      const help = V55Story.resolveChoice(s, 'v55_rival_plea', 0, { kind:'test' });
      const afterHelp = V58Rivals.relationOf(pleaRow);
      const npc = (s.npcs || []).find(n => n.v58Rival === pleaRow.id);
      const npcText = npc ? V58Rivals.npcVoice(s, npc, 'letter') : '';
      const feudRow = V58Rivals.eventRival(s, 'feud');
      const feudText = V55Story.EVENTS.v55_rival_feud.text(s);
      const sagaText = V57Saga.textFor(s, 'sword', 1);
      const cameoText = V58Rivals.sagaCameoText(s, 'sword', 1);
      const activeNames = V58Rivals.ensure(s).roster.filter(x => x.active).map(x => x.name);
      return {
        namedEvent:!!row && eventText.includes(row.name),
        namedPlea:!!pleaRow && pleaText.includes(pleaRow.name),
        namedFeud:!!feudRow && feudText.includes(feudRow.name),
        allied:afterHelp === '盟友' && help.text.includes(row.name),
        npc:npc && npc.v58Rival === row.id,
        voice:npcText.includes(pleaRow.name) && npcText.includes(pleaRow.faction),
        saga:activeNames.some(n => cameoText.includes(n)),
        sagaCameo:!!V58Rivals.sagaCameo(s, 'sword', 1),
        sagaRetired:sagaText === '' && V57Saga.byId('sword') === null && V57Saga.arm(s, s.worldMonths) === 0
      };
    });
    assert(res.namedEvent && res.namedPlea && res.namedFeud, '天骄会以真实姓名进入约战、求助与旧盟生隙事件');
    assert(res.allied && res.npc && res.voice, '天骄求助可结盟，并注册为有专属口吻的故人');
    assert(res.saga && res.sagaCameo, '天骄仍可生成带姓名的客串文本与关系入口');
    assert(res.sagaRetired, '固定篇章不再被选卷或排期，旧长篇文本入口已停用');
  }

  assert(errs.length === 0, `万族天骄谱 0 pageerror${errs.length ? '：' + errs.join('; ') : ''}`);
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV58Rivals: ${passed} passed, ${failed} failed`);
if (failed) { console.error(failures.join('\n')); process.exit(1); }
