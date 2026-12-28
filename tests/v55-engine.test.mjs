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
  await sleep(400);

  console.log('\n[1] 婴儿开局、初始仅命途、禁术隐藏与月龄显示');
  {
    const pre = await page.evaluate(() => ({
      ages: [...document.querySelectorAll('[data-v5="pickStartAge"]')].map(b => b.dataset.age),
      selected: document.querySelector('[data-v5="pickStartAge"].selected')?.dataset.age || ''
    }));
    assert(pre.ages.length === 0 && pre.selected === '', `创角页不再提供年龄选择，默认从 0 岁开始：${JSON.stringify(pre)}`);
    await page.click('#startGame');
    await sleep(450);
    const initial = await page.evaluate(() => ({
      ageMonths: state.ageMonths,
      label: V55Story.ageLabel(state),
      unlock: Object.keys(state.unlock40 || {}),
      navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav),
      title: V34Destiny.currentScene()?.title || '',
      burn: document.querySelectorAll('[data-v4="burnLifeArt"]').length,
      burnOk: V34Systems.burnLifeArt().ok,
      exploreSecret: V34Destiny.isUnlocked('exploreSecret')
    }));
    assert(initial.ageMonths === 0 && initial.label === '0 个月', `默认落地 0 岁并显示月龄：${initial.label}`);
    assert(initial.unlock.length === 0 && initial.navs.join(',') === 'mingtu' && initial.title === '初到人间', `新人生 0 门解锁、底栏仅命途、首折为出生：${JSON.stringify(initial)}`);
    assert(initial.burn === 0 && initial.burnOk === false && initial.exploreSecret === false, '开局无禁术面板，exploreSecret 不再兜底燃烧寿元');

    const forced = await page.evaluate(() => {
      window.V55Story.unlockTab(state, 'cult', '测试：开启修行页');
      state.unlock40.exploreSecret = { at: state.worldMonths, age: 0, via: '测试：仅有延寿秘录' };
      state.flags.knowBurnLife = false;
      currentTab = 'cult';
      renderGame();
      const hidden = document.querySelectorAll('[data-v4="burnLifeArt"]').length;
      state.flags.knowBurnLife = true;
      renderGame();
      const shown = document.querySelectorAll('[data-v4="burnLifeArt"]').length;
      state.flags.knowBurnLife = false;
      state.unlock40 = {};
      state.v55Tabs = { mingtu: { at: 1, age: 0, via: '测试复位' } };
      currentTab = 'mingtu';
      renderGame();
      return { hidden, shown };
    });
    assert(forced.hidden === 0 && forced.shown === 1, `禁术面板只在真正学会 flags.knowBurnLife 后出现：${JSON.stringify(forced)}`);
    assert(await page.evaluate(() => V55Story.ageLabel({ ageMonths: 18 })) === '18 个月'
      && await page.evaluate(() => V55Story.ageLabel({ ageMonths: 24 })) === '2 岁'
      && await page.evaluate(() => V55Story.ageLabel({ ageMonths: 30 })) === '2 岁 6 个月', '年龄显示支持月龄、整岁和岁+月');
  }

  console.log('\n[2] 剧情驱动渐进解锁与缘起记录');
  {
    await page.evaluate(() => { state.v55Story = null; state.mingTu = null; V55Story.resetLife(state, { age: 0, seed: state.worldSeed }); V55Story.nextScene(state); renderGame(); });
    await sleep(200);
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await sleep(250);
    await page.evaluate(() => {
      state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
      state.v55Story.pending = [];
      if(state.mingTu) state.mingTu.active = null;
      V55Story.schedule(state, { eventId: 'v55_zhuazhou', atMonth: (state.worldMonths || 1) + 1, key: 'test_zhuazhou' });
      saveState();
    });
    await page.click('[data-v4="continueLife"]');
    await sleep(250);
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await sleep(300);
    const born = await page.evaluate(() => ({
      tabs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav),
      unlock: Object.keys(state.unlock40 || {}),
      via: state.unlock40.market?.via || '',
      tabVia: state.v55Tabs?.renjian?.via || '',
      age: V55Story.ageLabel(state)
    }));
    assert(born.unlock.includes('market') && born.tabs.includes('renjian') && born.tabs.includes('bag') && born.via.includes('抓周') && born.tabVia.includes('抓周'), `抓周选择真实解锁百艺/页签并记录缘起：${JSON.stringify(born)}`);
    await page.evaluate(() => {
      state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
      state.v55Story.pending = [];
      if(state.mingTu) state.mingTu.active = null;
      V55Story.schedule(state, { eventId: 'v55_qimeng', atMonth: (state.worldMonths || 1) + 1, key: 'test_qimeng' });
      saveState();
    });
    await page.click('[data-v4="continueLife"]');
    await sleep(250);
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await sleep(300);
    const qimeng = await page.evaluate(() => ({
      tabs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav),
      ming: !!state.unlock40.ming,
      cultVia: state.v55Tabs?.cult?.via || ''
    }));
    assert(qimeng.ming && qimeng.tabs.includes('cult') && qimeng.cultVia.includes('开蒙'), `开蒙后解锁修行页并写明缘起：${JSON.stringify(qimeng)}`);
  }

  console.log('\n[3] 同一出生地多次开局有差异，同种子可复现');
  {
    const origins = await page.evaluate(() => {
      const run = seed => V55Story.generateOrigin({ originId: 'farm', worldSeed: seed, worldMonths: 1, ageMonths: 0 }, { seed });
      const rows = Array.from({ length: 10 }, (_, i) => run('origin-seed-' + i));
      const sameA = run('same-seed');
      const sameB = run('same-seed');
      return {
        distinct: new Set(rows.map(r => r.id)).size,
        families: new Set(rows.map(r => r.familyId)).size,
        stable: sameA.id === sameB.id && sameA.familyText === sameB.familyText,
        sample: rows.slice(0, 3).map(r => r.id)
      };
    });
    assert(origins.distinct >= 3 && origins.families >= 2, `同一出生地 10 个世界种子生成 ${origins.distinct} 种开局处境、${origins.families} 类家庭`);
    assert(origins.stable, '同一世界种子重复生成出身完全一致');
  }

  console.log('\n[4] 统一时钟：同种子同操作一致、长跨度排期不重不漏、摘要可见');
  {
    const clock = await page.evaluate(() => {
      const snap = JSON.stringify(state);
      const run = () => {
        state = JSON.parse(snap);
        state.worldMonths = 1; state.ageMonths = 0;
        V55Story.resetLife(state, { age: 0, seed: 'clock-det-seed' });
        state.v55Story.pending = [];
        V55Story.setCausal(state, 'kept_ember', '记得灯下那点暖', '出生那夜，你攥住母亲衣襟睡去。', 'v55_birth');
        const base = state.worldMonths || 1;
        V55Story.schedule(state, { eventId: 'v55_zhuazhou', atMonth: base + 12, key: 'det_zhuazhou' });
        V55Story.schedule(state, { eventId: 'v55_qimeng', atMonth: base + 36, key: 'det_qimeng' });
        V55Story.schedule(state, { eventId: 'v55_first_out', atMonth: base + 60, key: 'det_first_out' });
        V55Story.schedule(state, { eventId: 'v55_causal_echo', atMonth: base + 72, key: 'det_echo', meta: { causalKey: 'kept_ember' } });
        const out = V55Clock.advance(state, 72, '长跨度测试');
        const pending = (state.v55Story.pending || []).slice();
        return {
          months: out.elapsedMonths, worldMonths: state.worldMonths, ageMonths: state.ageMonths,
          summary: out.summary.join('；'),
          fired: out.fired.map(x => x.eventId),
          pending,
          firedKeys: Object.keys(state.v55Story.fired).sort(),
          rng: JSON.stringify(state.clock.rng),
          story: JSON.stringify(state.v55Story.scheduled),
          rumors: JSON.stringify((state.rumors || []).slice(0, 6)),
          npc: state.v54?.timeline ? state.v54.timeline.generatedUntil + ':' + state.v54.timeline.events.length : '0:0'
        };
      };
      const a = run();
      const b = run();
      const diff = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
      let at = -1;
      for (let i = 0; i < Math.max(a.summary.length, b.summary.length); i++) { if (a.summary[i] !== b.summary[i]) { at = i; break; } }
      const around = at >= 0 ? { at, a: a.summary.slice(Math.max(0, at - 60), at + 120), b: b.summary.slice(Math.max(0, at - 60), at + 120) } : null;
      return { a, b, diff, around, equal: JSON.stringify(a) === JSON.stringify(b), pending: a.pending, fired: a.fired, summary: a.summary, months: a.months, worldMonths: a.worldMonths, ageMonths: a.ageMonths, rng: a.rng, story: a.story, rumors: a.rumors, npc: a.npc, firedKeys: a.firedKeys };
    });
    assert(clock.equal, '同种子同操作两次推进的月数、年龄、随机流、剧情队列、传闻与 NPC 年表完全一致', clock.equal ? undefined : { diff: clock.diff, around: clock.around });
    assert(clock.months === 72 && clock.worldMonths === 73 && clock.ageMonths === 72, `长跨度 72 月真实推进到第 ${clock.worldMonths} 月、${clock.ageMonths} 月龄`);
    const clockPending = clock.pending.filter(id => String(id).indexOf('det_') === 0).sort();
    assert(clockPending.join(',') === 'det_echo,det_first_out,det_qimeng,det_zhuazhou', `四个测试排期事件各入队一次、不漏不重：${JSON.stringify(clockPending)}`);
    assert(clock.fired.includes('v55_zhuazhou') && clock.fired.includes('v55_qimeng') && clock.fired.includes('v55_first_out') && clock.fired.includes('v55_causal_echo'), `摘要回执记录全部到期事件：${JSON.stringify(clock.fired)}`);
    assert(clock.summary.includes('周岁抓周') && clock.summary.includes('开蒙识字') && clock.summary.includes('第一次出门') && clock.summary.includes('旧事有了回音'), `长跨度摘要可读地写出发生的事：${clock.summary.slice(0, 140)}`);
    assert(clock.firedKeys.filter(k => k.startsWith('det_')).length === 4, 'fired 幂等表只记一次每个排期键');
  }

  console.log('\n[5] 跨季/跨年：四时、故人年表与传闻状态按新时钟推进');
  {
    const world = await page.evaluate(() => {
      state = JSON.parse(JSON.stringify(state));
      state.worldMonths = 1; state.ageMonths = 0;
      state.v54 = null;
      state.npcs = [{ id: 'npc_v55_test', name: '旧友阿青', alive: true, bio: [], memories: [], likes: [], grudges: [], bonds: [] }];
      state.rumors = [{ id: 'r_v55_test', title: '北城灵草缺货', status: 'active', expireAt: 2, tracked: true }];
      state.heartDemon = 0;
      const beforeSeason = V54World.seasonOf(state).id;
      const out = V55Clock.advance(state, 14, '跨年测试');
      const cal = state.v54?.seasons?.calendar || {};
      const tl = state.v54?.timeline || {};
      return {
        beforeSeason, afterSeason: V54World.seasonOf(state).id,
        calendar: Object.keys(cal).length,
        npcGenerated: tl.generatedUntil || 0,
        npcEvents: (tl.events || []).length,
        npcTold: (tl.told || []).length,
        rumor: state.rumors.find(r => r.id === 'r_v55_test'),
        worldMonths: state.worldMonths,
        summary: out.summary.join('；')
      };
    });
    assert(world.worldMonths === 15 && world.calendar >= 4, `跨 14 个月后世界到第 ${world.worldMonths} 月，四时历记录 ${world.calendar} 个季节桶`);
    assert(world.npcGenerated >= world.worldMonths && world.npcEvents > 0, `故人年表逐月生成到第 ${world.npcGenerated} 月，事件 ${world.npcEvents} 条`);
    assert(world.rumor && world.rumor.status === 'expired', `跨年时到期传闻自动转为 expired：${JSON.stringify(world.rumor && { status: world.rumor.status, expireAt: world.rumor.expireAt })}`);
    assert(world.npcTold >= 0 && world.summary.length > 0, '跨季摘要与听闻队列正常产出');
  }

  console.log('\n[6] 因果标记被后续排期剧情回收');
  {
    const echo = await page.evaluate(() => {
      state.worldMonths = 1; state.ageMonths = 60;
      V55Story.resetLife(state, { age: 0, seed: 'echo-seed' });
      state.v55Story.pending = [];
      state.mingTu.seen = {};
      state.mingTu.active = null;
      state.mingTu.lastResult = null;
      V55Story.setCausal(state, 'kept_ember', '记得灯下那点暖', '出生那夜，你攥住母亲衣襟睡去。', 'v55_birth');
      V55Story.schedule(state, { eventId: 'v55_causal_echo', inMonths: 2, key: 'echo_test', meta: { causalKey: 'kept_ember' } });
      const out = V55Clock.advance(state, 2, '回响测试');
      let id = null, sc = null;
      for (let i = 0; i < 8; i++) {
        id = V55Story.nextScene(state);
        sc = V34Destiny.currentScene();
        if (sc && sc.title === '旧事有了回音') break;
        if (!id) break;
      }
      return {
        fired: out.fired.map(x => x.eventId),
        id, title: sc?.title || '',
        text: typeof sc?.text === 'function' ? sc.text(state) : (sc?.text || ''),
        hasCausal: !!(state.v55Story.causal && state.v55Story.causal.kept_ember)
      };
    });
    assert(echo.hasCausal && echo.id && echo.title === '旧事有了回音', `后续剧情读取 kept_ember 并生成回响折：${echo.title}`);
    assert(echo.text.includes('出生那夜') || echo.text.includes('灯下'), '回响正文明确写出前情与当年因果，而不是空泛模板');
  }

  console.log('\n[7] 幼年节拍随机：抓周不是必经、允许平缓无事、同种子可复现');
  {
    const kid = await page.evaluate(() => {
      const snap = JSON.stringify(state);
      const run = seed => {
        state = JSON.parse(snap);
        state.worldSeed = seed;
        state.worldMonths = 1; state.ageMonths = 0; state.unlock40 = {};
        state.mingTu = null;
        state.v55Story = null;
        V55Story.resetLife(state, { age: 0, seed });
        V55Story.nextScene(state);
        V34Destiny.chooseCurrentBranch(0);
        const rows = state.v55Story.scheduled || [];
        const act = (state.mingTu && state.mingTu.active) || '';
        const m = act.match(/^v55_v55_([a-z_]+)_\d+$/);
        let next = m ? 'v55_' + m[1] : '';
        const pendingId = (state.v55Story.pending || [])[0];
        const pendingRow = pendingId ? rows.find(x => x.id === pendingId) : null;
        const activeRow = next ? rows.find(x => x.eventId === next && x.fired) : null;
        const unfiredRow = rows.filter(x => !x.fired)[0] || null;
        if (!next) next = pendingRow ? pendingRow.eventId : ((unfiredRow || {}).eventId || '');
        const nextAt = (pendingRow || activeRow || unfiredRow || {}).atMonth || state.worldMonths;
        return { next, delay: nextAt - state.worldMonths, ageMonths: state.ageMonths, worldMonths: state.worldMonths };
      };
      const seeds = Array.from({ length: 40 }, (_, i) => 'kid-seed-' + i);
      const rows = seeds.map(run);
      const ids = rows.map(r => r.next);
      const a = run('repeat-seed'), b = run('repeat-seed');
      return {
        total: ids.length,
        zhuazhou: ids.filter(x => x === 'v55_zhuazhou').length,
        others: ids.filter(x => x && x !== 'v55_zhuazhou').length,
        delayed: rows.filter(r => r.delay > 0).length,
        maxDelay: Math.max(...rows.map(r => r.delay)),
        kinds: [...new Set(ids)].map(x => x || '(quiet)'),
        same: JSON.stringify(a) === JSON.stringify(b)
      };
    });
    assert(kid.zhuazhou > 0 && kid.zhuazhou < kid.total, `40 个世界种子中仅 ${kid.zhuazhou} 个排到抓周，抓周不再是必经节拍`);
    assert(kid.others > 0 && kid.kinds.length >= 3, `其余种子走向不同幼年节拍：${kid.kinds.join(', ')}`);
    assert(kid.delayed > 0, `有 ${kid.delayed} 个种子出生后先过一段无事月份（最长 ${kid.maxDelay} 个月）才轮到下一节拍`);
    assert(kid.same, '同一种子重复出生选择后得到完全相同的下一幼年排期');
  }

  console.log('\n[8] 世界观扩展：出身池多样、上下文条件事件按环境可触发');
  {
    const world = await page.evaluate(() => {
      const snap = JSON.stringify(state);
      const seenF = new Set(), seenC = new Set(), seenO = new Set();
      for (let i = 0; i < 160; i++) {
        state = JSON.parse(snap);
        state.worldSeed = 'origin-seed-' + i;
        state.worldMonths = 1;
        const o = V55Story.generateOrigin(state, { seed: state.worldSeed });
        seenF.add(o.familyId); seenC.add(o.circumstanceId); seenO.add(o.openingId);
      }
      state = JSON.parse(snap);
      let plagueMonth = 0, clearMonth = 0;
      state.v54 = null;
      for (let m = 1; m <= 480 && (!plagueMonth || !clearMonth); m++) {
        const om = V54World.omenFor(state, m).id;
        if (om === 'plague' && !plagueMonth) plagueMonth = m;
        if (om === 'clear' && !clearMonth) clearMonth = m;
      }
      state.v55Story = null; state.mingTu = null;
      V55Story.resetLife(state, { age: 0, seed: 'ctx-seed' });
      state.v55Story.seen = {};
      state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
      state.v55Story.pending = [];
      V55Story.unlockTab(state, 'renjian', '测试：开启人间页');
      const evP = V55Story.EVENTS.v55_plague_herb, evSea = V55Story.EVENTS.v55_sea_storm, evStar = V55Story.EVENTS.v55_star_ruin;
      const baseCtx = { season: 'spring', omen: 'plague', region: 'eastsea', terrain: 'coast', age: 144, month: 1, realm: 3 };
      const starCtx = Object.assign({}, baseCtx, { region: 'tianwai', terrain: 'ruin' });
      return {
        families: [...seenF], circumstances: [...seenC], openings: [...seenO],
        plagueOk: V55Story.eventAvailableAt(state, evP, 144, plagueMonth),
        clearNo: V55Story.eventAvailableAt(state, evP, 144, clearMonth),
        seaOk: V55Story.contextOk(state, evSea, baseCtx),
        seaNo: V55Story.contextOk(state, evSea, Object.assign({}, baseCtx, { region: 'mortal' })),
        starOk: V55Story.contextOk(state, evStar, starCtx),
        starNo: V55Story.contextOk(state, evStar, Object.assign({}, starCtx, { realm: 0 })),
        plagueMonth, clearMonth
      };
    });
    assert(world.families.length >= 8 && world.circumstances.length >= 6 && world.openings.length >= 6, `出身池扩展生效：160 个种子覆盖 ${world.families.length} 类家庭 / ${world.circumstances.length} 种处境 / ${world.openings.length} 种开场`);
    assert(world.plagueOk && !world.clearNo, `天时条件事件只在对应天时月份可触发（疫病月 ${world.plagueMonth} 可触发、风调雨顺月 ${world.clearMonth} 不可）`);
    assert(world.seaOk && !world.seaNo, '地域条件事件只在对应地域可触发（海港事件仅东海）');
    assert(world.starOk && !world.starNo, '境界条件事件只在境界达标后可触发（星墟残碑需金丹）');
  }

  console.log('\n[9] 因果回响自动排期：到点恰好触发一次、可重复回响不互相封死');
  {
    const auto = await page.evaluate(() => {
      state.worldMonths = 1; state.ageMonths = 60; state.unlock40 = {};
      state.v55Story = null; state.mingTu = null;
      V55Story.resetLife(state, { age: 0, seed: 'echo-auto-seed' });
      state.v55Story.pending = [];
      state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
      if (state.mingTu) { state.mingTu.active = null; state.mingTu.seen = {}; }
      state.ageMonths = 60;
      V55Story.resolveChoice(state, 'v55_lantern_walk', 0, {});
      const rows1 = state.v55Story.scheduled.filter(x => x.eventId === 'v55_causal_echo');
      const echoed1 = !!state.v55Story.echoed.lantern_ask;
      V55Story.resolveChoice(state, 'v55_lantern_walk', 0, {});
      const rows2 = state.v55Story.scheduled.filter(x => x.eventId === 'v55_causal_echo');
      const atMonth = rows1[0] ? rows1[0].atMonth : 0;
      const out = V55Clock.advance(state, Math.max(1, atMonth - state.worldMonths), '回响排期');
      const firedEcho = out.fired.filter(x => x.eventId === 'v55_causal_echo').length;
      const out2 = V55Clock.advance(state, 24, '再推 24 月');
      const firedEcho2 = out2.fired.filter(x => x.eventId === 'v55_causal_echo').length;
      const pendingEcho = state.v55Story.pending.filter(id => {
        const r = state.v55Story.scheduled.find(x => x.id === id);
        return r && r.eventId === 'v55_causal_echo';
      });
      const echoKey = pendingEcho.length ? state.v55Story.scheduled.find(x => x.id === pendingEcho[0]).meta.causalKey : '';
      const sc = pendingEcho.length ? V55Story.buildScene({ id: 'probe', eventId: 'v55_causal_echo', causalKey: echoKey }) : null;
      const echoText = sc ? (typeof sc.text === 'function' ? sc.text(state) : sc.text) : '';
      return { rows1: rows1.length, rows2: rows2.length, echoed1, firedEcho, firedEcho2, pendingEcho: pendingEcho.length, echoKey, echoText, atMonth };
    });
    assert(auto.rows1 === 1 && auto.echoed1 && auto.rows2 === 1, `带 echo 的因果选择自动排期回响且只排一次：${JSON.stringify({ rows1: auto.rows1, rows2: auto.rows2, echoed1: auto.echoed1 })}`);
    assert(auto.firedEcho === 1 && auto.firedEcho2 === 0, `回响到点恰好触发一次，后续 24 个月不再重复触发：${JSON.stringify({ firedEcho: auto.firedEcho, firedEcho2: auto.firedEcho2 })}`);
    assert(auto.pendingEcho === 1 && auto.echoText.includes('灯会') && !auto.echoText.includes('【前情】'), `回响折以自然段重述当年因果（${auto.echoKey}）`);
  }

  assert(errs.length === 0, `v55 引擎测试 0 pageerror${errs.length ? '：' + errs.join(' ; ') : ''}`);
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}

console.log(`\n结果：${passed} 通过，${failed} 失败`);
if (failed) {
  console.error(failures.join('\n'));
  process.exit(1);
}
