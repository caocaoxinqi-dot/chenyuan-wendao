import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V9Secret');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  await page.evaluate(() => {
    window.__v9secBase = JSON.parse(JSON.stringify(state));
    window.__v9secPrep = function(seed){
      const s = JSON.parse(JSON.stringify(window.__v9secBase));
      s.created = true; s.worldSeed = seed || 'v9secret-seed'; if(s.v6Life) s.v6Life.seed = s.worldSeed; s.worldMonths = 120; s.ageMonths = 360;
      s.stones = 5000; s.hp = 100; s.realm = 5; s.layer = 2; s.insight = 20;
      s.karma = s.karma || {}; s.karma.insight = 20;
      delete s.v9Secret;
      V9Secret.ensure(s);
      return s;
    };
  });

  console.log('\n[1] 状态、纯 JSON、旧档惰性补齐与数组上限');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9secPrep('v9secret-state');
      const exists = !!s.v9Secret && typeof s.v9Secret === 'object';
      const pure = JSON.stringify(JSON.parse(JSON.stringify(s.v9Secret))) === JSON.stringify(s.v9Secret);
      const old = JSON.parse(JSON.stringify(s));
      delete old.v9Secret;
      old.stones = 321; old.ageMonths = 12;
      const before = JSON.stringify({ stones: old.stones, age: old.ageMonths });
      V9Secret.ensure(old);
      const after = JSON.stringify({ stones: old.stones, age: old.ageMonths });
      const caps = JSON.parse(JSON.stringify(s));
      caps.v9Secret.open = Array.from({ length: 20 }, (_, i) => ({ id: 'o' + i, closeAt: 200 }));
      caps.v9Secret.relics = Array.from({ length: 90 }, (_, i) => ({ id: 'r' + i }));
      caps.v9Secret.history = Array.from({ length: 200 }, (_, i) => ({ i }));
      V9Secret.ensure(caps);
      const fresh = JSON.parse(JSON.stringify(window.__v9secBase));
      V9Secret.ensure(fresh);
      return {
        exists, pure, unchanged: before === after, recreated: !!old.v9Secret,
        caps: { open: caps.v9Secret.open.length, relics: caps.v9Secret.relics.length, history: caps.v9Secret.history.length },
        freshVisible: V9Secret.visible(fresh),
        version: V9Secret.version
      };
    });
    assert(res.version === '9.0.0' && res.exists && res.recreated, 'v9Secret 状态存在、版本 9.0.0、旧档可惰性补齐');
    assert(res.pure && res.unchanged, 'v9Secret 纯 JSON，补齐不改动灵石/年龄');
    assert(res.caps.open === 4 && res.caps.relics === 40 && res.caps.history === 60, '秘境/宝物/历史数组有上限');
    assert(res.freshVisible === false, '未发现秘境时不显示入口');
  }

  console.log('\n[2] 秘境开启：字段、确定性与 tick 幂等');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9secPrep('v9secret-open');
      V9Secret.tick(s, 120);
      const open1 = V9Secret.openList(s);
      const again = V9Secret.tick(s, 120);
      const s2 = window.__v9secPrep('v9secret-open');
      V9Secret.tick(s2, 120);
      const open2 = V9Secret.openList(s2);
      const s3 = window.__v9secPrep('v9secret-other');
      V9Secret.tick(s3, 120);
      const open3 = V9Secret.openList(s3);
      const f = open1[0] || {};
      return {
        n: open1.length, again,
        same: JSON.stringify(open1) === JSON.stringify(open2),
        diff: JSON.stringify(open1) !== JSON.stringify(open3),
        fields: !!(f.id && f.name && f.worldId !== undefined && f.type && f.rule && f.danger >= 1 && f.maxDepth >= 3 && f.closeAt > f.openAt),
        vis: V9Secret.visible(s)
      };
    });
    assert(res.n >= 1 && res.fields, '秘境开启且字段完整（类型/规则/危险/层数/截止月）');
    assert(res.again === 0, 'tick 幂等：同一个月不重复开启');
    assert(res.same && res.diff, '同 seed 可复现、不同 seed 有差异');
    assert(res.vis, '秘境开启后入口可见');
  }

  console.log('\n[3] 进入 → 探索 → 保底 → 结算');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9secPrep('v9secret-run');
      V9Secret.tick(s, 120);
      const realm = V9Secret.openList(s)[0];
      const t0 = s.v9Secret.tokens;
      const en = V9Secret.enter(s, realm.id);
      const run = s.v9Secret.run;
      let steps = 0;
      let guard = 0;
      while(s.v9Secret.run && !s.v9Secret.run.done && guard < 30){
        guard++;
        const e = V9Secret.explore(s);
        if(!e || !e.ok) break;
        steps++;
        if(s.v9Secret.run && s.v9Secret.run.rival){ V9Secret.seize(s); }
        if(s.v9Secret.run && s.v9Secret.run.coreFound){ V9Secret.inherit(s); break; }
        if(s.v9Secret.run && s.v9Secret.run.depth >= s.v9Secret.run.maxDepth && !s.v9Secret.run.coreFound){ break; }
      }
      const finished = !s.v9Secret.run;
      const relics = s.v9Secret.relics.length;
      const rank = V9Secret.rank(s);
      return { enterOk:!!(en && en.ok), tokenSpent: s.v9Secret.tokens === t0 - 1, hasRun: !!run, steps, finished, relics, rankScore: rank.score, title: rank.title, topHasMe: rank.top.some(x => x.me) };
    });
    assert(res.enterOk && res.tokenSpent && res.hasRun, '进入秘境消耗 1 枚秘境令并生成探索进度');
    assert(res.steps > 0, '探索推进（' + res.steps + ' 步）');
    assert(res.finished && res.relics >= 1, '走完秘境必有保底宝物（宝物 ' + res.relics + ' 件）');
    assert(res.rankScore > 0 && res.topHasMe && res.title, '秘境积分与榜单生效（' + res.rankScore + ' 分 · ' + res.title + '）');
  }

  console.log('\n[4] 夺宝（抢对手）/ 传承 / 用宝');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9secPrep('v9secret-seize');
      V9Secret.tick(s, 120);
      const realm = V9Secret.openList(s)[0];
      V9Secret.enter(s, realm.id);
      s.v9Secret.run.rival = { id:'riv_x', name:'厉寒山', power:3 };
      const hp0 = s.hp;
      const before = s.v9Secret.relics.length;
      const sz = V9Secret.seize(s);
      const after = s.v9Secret.relics.length;
      const seized = !!(sz && sz.ok);
      const changed = (after > before) || (s.hp < hp0);
      s.v9Secret.run.coreFound = true;
      const ins0 = s.insight;
      const inh = V9Secret.inherit(s);
      const hasLegacy = s.v9Secret.relics.some(x => x.type === '传承');
      const insightUp = s.insight === ins0 + 2;
      const relic = s.v9Secret.relics.find(x => !x.used);
      const snap = () => JSON.stringify({ st:s.stones, ins:s.insight, bag:s.bag, mat:(s.v7Armory || {}).materials, frag:(s.v7Dao || {}).fragments });
      const snap0 = snap();
      const use = relic ? V9Secret.useRelic(s, relic.id) : null;
      const used = relic ? relic.used === true : false;
      const usedEffect = snap() !== snap0;
      return { seized, changed, inhOk:!!(inh && inh.ok), hasLegacy, insightUp, useOk:!!(use && use.ok), used, usedEffect };
    });
    assert(res.seized && res.changed, '夺宝：胜则得宝、败则掉气血（真实结算）');
    assert(res.inhOk && res.hasLegacy && res.insightUp, '传承：得「上古传承」宝物并悟性 +2');
    assert(res.useOk && res.used && res.usedEffect, '用宝：宝物标记已用并产生真实收益');
  }

  console.log('\n[5] 面板 UI 与 0 pageerror');
  {
    await page.evaluate(() => {
      V9Secret.ensure(state);
      V9Secret.tick(state, Math.max(1, Math.round(state.worldMonths || 1) + 1));
      V9Secret.openPanel();
    });
    await page.waitForTimeout(250);
    const hasPanel = await page.evaluate(() => !!document.querySelector('#modalRoot .modal-body[data-v9panel="secret"]'));
    const hasText = await page.evaluate(() => { const b = document.querySelector('#modalRoot .modal-body[data-v9panel="secret"]'); return !!(b && b.textContent.indexOf('秘境') >= 0); });
    assert(hasPanel && hasText, '秘境面板可打开并渲染');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
  }

  assert(errors.length === 0, 'v9Secret 测试 0 pageerror', errors.slice(0, 3));
} finally {
  await game.close();
}

finish();
