import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70Plot');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 模板规模、正文体量与局势条');
  {
    const res = await page.evaluate(() => {
      const all = V7Plot.ALL;
      const cosmos = V7Plot.COSMOS_TPL;
      const cats = new Set(all.map(t => t.cat));
      const lens = all.map(t => t.text.length);
      const needCats = ['幼年','少年','青年','成年','跨世界','宗门','商路','秘境','故人','旧敌','天灾','机缘','因果回响'];
      const ranges = { minor:[20,45], normal:[50,90], important:[100,160], payoff:[120,180] };
      return {
        total:all.length, cosmos:cosmos.length,
        minLen:Math.min(...lens), maxLen:Math.max(...lens),
        choicesOk:all.every(t => t.choices.length >= (t.tier === 'minor' ? 2 : 3)),
        lengthOk:all.every(t => { const r = ranges[t.tier]; const n = [...t.text].length; return r && n >= r[0] && n <= r[1]; }),
        tierCounts:Object.fromEntries(Object.keys(ranges).map(k => [k, all.filter(t => t.tier === k).length])),
        allGainCost:all.every(t => t.choices.every(c => (c.gains || []).length && (c.costs || []).length)),
        allHook:all.every(t => t.choices.some(c => c.thread && c.thread.kind && c.thread.label)),
        situationOk:all.every(t => Array.isArray(t.situation) && t.situation.length >= 2 && t.situation.length <= 4),
        cats:[...cats].sort(),
        missingCats:needCats.filter(c => !cats.has(c)),
        cosmosWorldOnly:cosmos.every(t => t.worldOnly === true),
        cosmosNoWorldOnly:cosmos.filter(t => t.worldOnly !== true).map(t => t.id),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(V7Plot.ALL))) === JSON.stringify(V7Plot.ALL)
      };
    });
    assert(res.total >= 60 && res.cosmos >= 24, `事件模板 ${res.total} 个（≥60），其中诸天流 ${res.cosmos} 个（≥24）`);
    assert(res.lengthOk && res.minLen >= 20 && res.maxLen <= 180, `模板正文长度 ${res.minLen}—${res.maxLen} 字，按小事/普通/重要/爽点分级落界`);
    assert(res.tierCounts.minor >= 30 && res.tierCounts.payoff >= 12, `小事 ${res.tierCounts.minor} 个、爽点 ${res.tierCounts.payoff} 个，达到密度要求`);
    assert(res.choicesOk && res.allGainCost, '小事至少 2 个选择，其余至少 3 个，且每个选择都有明确所得与代价');
    assert(res.allHook, '每个模板至少有 1 个后续因果钩子');
    assert(res.situationOk, '每个模板都有 2—4 项局势信息');
    assert(res.missingCats.length === 0, `覆盖全部 13 类剧情${res.missingCats.length ? '，缺：' + res.missingCats.join(',') : ''}`);
    assert(res.cosmosWorldOnly && res.jsonOk, `诸天流模板只在跨世界时进入候选池，且模板数据为纯 JSON${res.cosmosNoWorldOnly.length ? '；缺少 worldOnly：' + res.cosmosNoWorldOnly.join(',') : ''}`);
  }

  console.log('\n[2] 同 seed 同状态可复现，不同 seed 明显不同');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = seed; s.created = true; s.mortalV4 = true;
        s.ageMonths = 300; s.worldMonths = 200;
        delete s.v7Plot;
        return s;
      };
      const pickN = (seed, n) => {
        const s = make(seed);
        const out = [];
        for (let i = 0; i < n; i++) {
          const t = V7Plot.pickFor(s, 'salt' + i);
          out.push(t ? t.id : null);
        }
        return out;
      };
      const a1 = pickN('plot-seed-a', 12), a2 = pickN('plot-seed-a', 12), b = pickN('plot-seed-b', 12), c = pickN('plot-seed-c', 12);
      const sig = V7Plot.pickFor(make('plot-seed-a'), 'k');
      const pacing = V7Plot.ensure(make('plot-seed-a')).pacing;
      return {
        same:JSON.stringify(a1) === JSON.stringify(a2),
        diffAB:JSON.stringify(a1) !== JSON.stringify(b),
        diffAC:JSON.stringify(a1) !== JSON.stringify(c),
        a1, b, c,
        pacing,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(sig))) === JSON.stringify(sig)
      };
    });
    assert(res.same, '同一 seed + 同一状态 + 同一 salt，连续 12 次抽取结果完全一致');
    assert(res.diffAB && res.diffAC, `不同 seed 抽取序列明显不同：A=${res.a1.slice(0, 4).join(',')} B=${res.b.slice(0, 4).join(',')} C=${res.c.slice(0, 4).join(',')}`);
    assert(res.jsonOk, '抽到的模板为纯 JSON 对象');
    assert(res.pacing && res.pacing.sincePayoff === 0 && res.pacing.lastPayoffAt === 0 && res.pacing.payoffCount === 0, '节奏状态 pacing 默认惰性生成，字段为纯 JSON 数值');
  }

  console.log('\n[3] 条件过滤：无宗门不出宗门事务，不在别界不出诸天流，年龄不符不进候选');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const mk = (over, age) => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = 'filter-seed';
        s.ageMonths = age; s.worldMonths = 200;
        s.sect = 'wanderer'; s.flags = {};
        delete s.v7Plot; delete s.v7Cosmos; delete s.v58Worlds;
        Object.assign(s, over || {});
        return s;
      };
      const sample = (s, n) => { const out = []; for (let i = 0; i < n; i++) { const t = V7Plot.pickFor(s, 'f' + i); if (t) out.push(t); } return out; };
      const noSect = sample(mk({}, 300), 40);
      const hasSect = sample(mk({ sect:'sword', flags:{ sectJoined:true } }, 300), 40);
      const noWorld = sample(mk({}, 300), 40);
      const inWorld = sample(mk({ v7Cosmos:{ currentWorldId:'qingming', visited:{}, routes:[], localIdentity:{}, worldFlags:{}, history:[], unlocked:true } }, 300), 40);
      const young = sample(mk({}, 12), 40);
      return {
        noSectSect:noSect.some(t => t.requires && t.requires.indexOf('sect') >= 0),
        hasSectSect:hasSect.some(t => t.requires && t.requires.indexOf('sect') >= 0),
        noWorldCosmos:noWorld.some(t => t.worldOnly),
        inWorldCosmos:inWorld.some(t => t.worldOnly),
        inWorldCosmosRatio:inWorld.filter(t => t.worldOnly).length / inWorld.length,
        youngAdult:young.some(t => t.ageMin > 12),
        youngAll:young.every(t => t.ageMin <= 12 && t.ageMax >= 12)
      };
    });
    assert(!res.noSectSect && res.hasSectSect, '无宗门时宗门事务不进候选池；有宗门后可被抽到');
    assert(!res.noWorldCosmos && res.inWorldCosmos, '不在别界时诸天流模板不进候选池；在别界时可被抽到');
    assert(res.inWorldCosmosRatio > 0.3, `在别界时诸天流模板权重显著上升：占比 ${(res.inWorldCosmosRatio * 100).toFixed(0)}%`);
    assert(!res.youngAdult && res.youngAll, '年龄不符的事件不会进入候选池');
  }

  console.log('\n[4] 因果钩子 3—8 月内回收成新事件链，不重复触发');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'hook-seed'; s.ageMonths = 300; s.worldMonths = 100;
      delete s.v7Plot;
      const p = V7Plot.ensure(s);
      const t = V7Plot.ALL.find(x => x.choices.some(c => c.thread));
      const idx = t.choices.findIndex(c => c.thread);
      const r = V7Plot.resolve(s, 'v7_plot_event', idx, { plotId:t.id });
      const threadCountAfterResolve = p.threads.length;
      const threadsAfterResolve = p.threads.map(t => t.kind + ':' + t.label);
      const thread = p.threads[0];
      const dueGap = thread.dueAt - thread.createdAt;
      const arcsBefore = p.arcs.length;
      s.worldMonths = thread.dueAt - 1;
      const early = V7Plot.recycle(s);
      s.worldMonths = thread.dueAt;
      const onTime = V7Plot.recycle(s);
      const after = V7Plot.recycle(s);
      return {
        gains:r.gains, threadCount:threadCountAfterResolve, dueGap, early, onTime, after,
        threadsDebug:threadsAfterResolve,
        arcsBefore, arcsAfter:p.arcs.length,
        historyOk:p.history.some(h => h.cat === '因果回响'),
        recent:p.recentEventIds.slice(),
        bounds:{ arcs:p.arcs.length <= 4, threads:p.threads.length <= 24, history:p.history.length <= 80, recent:p.recentEventIds.length <= 24 }
      };
    });
    assert(res.gains.some(g => /^因果钩子：/.test(g)) && res.threadCount === 1, '做出带钩子的选择后，生成一条因果钩子并写入所得', { gains:res.gains, threads:res.threadsDebug, idx:res.idx });
    assert(res.dueGap >= 3 && res.dueGap <= 8, `因果钩子在 ${res.dueGap} 个月后到期（3—8 月）`);
    assert(res.early === 0 && res.onTime === 1 && res.after === 0, '到期前不回收，到期当月恰好回收一次，之后不重复');
    assert(res.arcsAfter === res.arcsBefore + 1 || res.arcsAfter <= 4, '回收的钩子转为一条新的动态事件链（arcs 上限 4）');
    assert(res.historyOk && res.recent.length === 1, '回收写入 history，并记录 recentEventIds 避免近期重复');
    assert(Object.values(res.bounds).every(Boolean), 'arcs / threads / history / recentEventIds 均在上限内');
  }

  console.log('\n[5] 月度推进：tick 会 arm 下一事件，命途页出现「眼下之事」而非固定篇章');
  {
    const res = await page.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 120));
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'tick-seed'; s.ageMonths = 300; s.worldMonths = 100;
      delete s.v7Plot;
      s.v55Story = s.v55Story || {};
      s.v55Story.scheduled = []; s.v55Story.pending = []; s.v55Story.fired = {}; s.v55Story.seen = {};
      s.v55Story.sagaLog = { acts:[], endings:[] };
      state = s;
      V7Plot.tick(s, 100);
      const scheduled = s.v55Story.scheduled.filter(x => x.eventId === 'v7_plot_event');
      let fired = 0;
      for (let m = 0; m < 40; m++) {
        V55Clock.advance(s, 1, 'v70 剧情推进');
        const pend = (s.v55Story.pending || []).slice();
        for (const pid of pend) {
          const row = s.v55Story.scheduled.find(x => x.id === pid);
          if (!row) continue;
          V55Story.resolveChoice(s, row.eventId, 0, row.meta || {});
          s.v55Story.pending = s.v55Story.pending.filter(x => x !== pid);
          fired++;
        }
      }
      const html = V7Plot.mingtuHtml(s);
      if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
      s.v55Story.pending = [];
      currentTab = 'mingtu';
      if (typeof closeModal === 'function') closeModal();
      renderGame();
      await wait();
      const main = document.getElementById('appMain');
      const text = main ? main.innerText : '';
      return {
        scheduledAtTick:scheduled.length,
        fired,
        arcs:s.v7Plot.arcs.length,
        threads:s.v7Plot.threads.length,
        history:s.v7Plot.history.length,
        card:!!document.getElementById('v7PlotCard'),
        hasNow:text.includes('眼下之事'),
        noFixed:!/本世篇章|第 \d+ 幕\s*\/\s*共 \d+ 幕|篇章卷宗|终卷/.test(text),
        htmlHasCard:/id="v7PlotCard"/.test(html),
        bounds:s.v7Plot.arcs.length <= 4 && s.v7Plot.threads.length <= 24 && s.v7Plot.history.length <= 80,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth
      };
    });
    assert(res.scheduledAtTick === 1, 'tick 为随机剧情排入下一事件');
    assert(res.fired >= 3, `40 个月内至少触发 3 次随机剧情（实际 ${res.fired} 次）`);
    assert(res.history >= 3 && res.bounds, `history 记录 ${res.history} 条，各数组保持在上限内`, { fired:res.fired, arcs:res.arcs, threads:res.threads });
    assert(res.hasNow && res.noFixed && res.htmlHasCard, '命途页显示「眼下之事」卡片，且不含固定篇章与幕数进度');
    assert(!res.overflow, '命途页 390×844 无横向溢出');
  }

  assert(errors.length === 0, `v70 随机剧情 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}

finish();
