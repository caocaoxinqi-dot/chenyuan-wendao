import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Sect');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  console.log('\n[1] 四堂口、8—12 名弟子、六处产业与确定性');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = (seed, sect) => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 24; s.ageMonths = 360; s.sect = sect || 'sword'; s.stones = 100;
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        delete s.v6Sect;
        return s;
      };
      const a = make('sect-seed-a'), b = make('sect-seed-a'), c = make('sect-seed-b');
      const x = V6Sect.ensure(a);
      const y = V6Sect.ensure(b);
      const z = V6Sect.ensure(c);
      return {
        halls:x.halls.length, hallShape:x.halls.every(h => h.id && h.name && h.duty && h.lead && h.level >= 1),
        disciples:x.disciples.length,
        discipleShape:x.disciples.every(d => d.id && d.name && d.talent && d.ambition && d.relation && d.loyalty >= 0 && d.skill > 0 && d.alive === true && d.role),
        territories:x.territories.length, terrShape:x.territories.every(t => t.id && t.name && t.kind && t.output && t.security >= 0 && t.holder),
        relations:x.relations.length, relShape:x.relations.every(r => r.id && r.name && typeof r.trust === 'number' && r.stance),
        plan:x.monthlyPlan && x.monthlyPlan.month === 24 && Array.isArray(x.monthlyPlan.actions) && x.monthlyPlan.lastConflict === 24 && typeof x.monthlyPlan.reputation === 'number',
        war:x.war === null, history:x.history.length === 0,
        same:JSON.stringify(x) === JSON.stringify(y),
        diff:JSON.stringify(x.disciples.map(d => d.name)) !== JSON.stringify(z.disciples.map(d => d.name)) || JSON.stringify(x.halls) !== JSON.stringify(z.halls),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(x))) === JSON.stringify(x)
      };
    });
    assert(res.halls === 4 && res.hallShape, '四个堂口齐全且各有主事、职责与等级');
    assert(res.disciples >= 8 && res.disciples <= 12 && res.discipleShape, `弟子 8—12 名且有名有姓有天赋志向：${res.disciples}`);
    assert(res.territories === 6 && res.terrShape, '六处产业/领地齐全，带守备与归属');
    assert(res.relations >= 3 && res.relShape, '外部势力关系带信任与立场');
    assert(res.plan && res.war && res.history, 'monthlyPlan、war、history 初始结构完整');
    assert(res.same && res.diff && res.jsonOk, '同种子宗门一致，不同种子弟子/堂口有差异，状态为纯 JSON');
  }

  console.log('\n[2] 月度安排最多两项，tick 执行并清空，重复 tick 不重复');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 10; s.ageMonths = 360; s.sect = 'sword'; s.stones = 100;
      s.v6Life = { seed:'sect-plan-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('sect-plan-a', 1) };
      delete s.v6Sect;
      const x = V6Sect.ensure(s);
      V6Sect.setPlan(s, ['train', 'manage', 'patrol']);
      const planCapped = x.monthlyPlan.actions.slice();
      V6Sect.setPlan(s, 'recruit');
      const planSingle = x.monthlyPlan.actions.slice();
      V6Sect.setPlan(s, ['bogus', 'patrol', 'train']);
      const planFiltered = x.monthlyPlan.actions.slice();
      V6Sect.setPlan(s, ['train', 'manage']);
      const before = {
        stones:s.stones, hist:x.history.length,
        skills:x.disciples.map(d => d.skill).join(','),
        sec:x.territories.map(t => t.security).join(',')
      };
      const r1 = V6Sect.tick(s, 11);
      const afterFirst = {
        r1, actions:x.monthlyPlan.actions.slice(), month:x.monthlyPlan.month,
        hist:x.history.length, stones:s.stones,
        skills:x.disciples.map(d => d.skill).join(','),
        sec:x.territories.map(t => t.security).join(','),
        kinds:x.history.map(h => h.kind)
      };
      const r2 = V6Sect.tick(s, 11);
      const afterSecond = { r2, hist:x.history.length, actions:x.monthlyPlan.actions.slice() };
      V6Sect.setPlan(s, ['recruit']);
      const r3 = V6Sect.tick(s, 11);
      const planKept = x.monthlyPlan.actions.slice();
      // 其余动作各跑一遍，确认会落到弟子/势力/领地上
      const kinds = {};
      const rows = [];
      x.disciples = x.disciples.slice(0, 8);
      let month = x.monthlyPlan.month;
      for(const action of ['recruit', 'patrol', 'diplomacy']){
        month += 1;
        V6Sect.setPlan(s, [action]);
        V6Sect.tick(s, month);
        const row = x.history[0];
        kinds[action] = row && row.kind;
        rows.push({ action, at:row && row.at, disciple:!!(row && row.disciple), faction:!!(row && row.faction), territory:!!(row && row.territory) });
      }
      return {
        planCapped, planSingle, planFiltered, before, afterFirst, afterSecond, r3, planKept, kinds, rows,
        disciples:x.disciples.length
      };
    });
    assert(res.planCapped.join(',') === 'train,manage' && res.planSingle.join(',') === 'recruit' && res.planFiltered.join(',') === 'patrol,train', '每月安排最多两项，并过滤无效动作');
    assert(res.afterFirst.r1 === 1 && res.afterFirst.actions.length === 0 && res.afterFirst.month === 11, 'tick 推进到新月后执行安排并清空');
    assert(res.afterFirst.hist === 2 && res.afterFirst.kinds.includes('train') && res.afterFirst.kinds.includes('manage'), '安排的两项事务各留下一条近事');
    assert(res.afterFirst.stones > res.before.stones, '经营动作带来灵石收益');
    assert(res.afterFirst.skills !== res.before.skills || res.afterFirst.sec !== res.before.sec, '修行或经营实际改变弟子能力或领地守备');
    assert(res.afterSecond.r2 === 0 && res.afterSecond.hist === res.afterFirst.hist && res.afterSecond.actions.length === 0, '同一月份重复 tick 不会重复执行');
    assert(res.r3 === 0 && res.planKept.join(',') === 'recruit', '未到新月份时安排保留而不提前执行');
    assert(res.rows.every(r => r.action === 'recruit' ? r.disciple : r.action === 'diplomacy' ? r.faction : r.disciple || r.territory), '招募、巡守、外交都落到弟子、势力或领地', res.rows);
  }

  console.log('\n[3] 36 月冲突、重复触发保护与三种争端均有所得/代价');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 135; s.ageMonths = 480; s.sect = 'sword'; s.stones = 200;
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        delete s.v6Sect;
        const x = V6Sect.ensure(s);
        x.monthlyPlan.lastConflict = 100;
        x.monthlyPlan.month = 135;
        return s;
      };
      const s = make('sect-war-timing');
      const x = V6Sect.ensure(s);
      V6Sect.tick(s, 135);
      const war35 = !!x.war;
      V6Sect.tick(s, 136);
      const war36 = !!(x.war && x.war.id === 'war_136' && x.monthlyPlan.lastConflict === 136);
      const startCount = x.history.filter(h => h.kind === 'war-start').length;
      V6Sect.tick(s, 136);
      const startCount2 = x.history.filter(h => h.kind === 'war-start').length;
      const sameWar = x.war && x.war.id === 'war_136';
      const outcomes = {};
      for(const choice of ['fight', 'negotiate', 'sacrifice']){
        const s2 = make('sect-war-' + choice);
        const x2 = V6Sect.ensure(s2);
        V6Sect.startConflict(s2);
        const beforeStones = s2.stones;
        const beforeAlive = x2.disciples.filter(d => d.alive).length;
        const r = V6Sect.resolveWar(s2, choice);
        const again = V6Sect.resolveWar(s2, choice);
        outcomes[choice] = {
          ok:r.ok, done:r.done, text:!!r.text, gains:r.gains && r.gains.length, costs:r.costs && r.costs.length,
          resolved:x2.war && x2.war.resolved === true, choice:x2.war && x2.war.choice,
          histKind:x2.history[0] && x2.history[0].kind,
          againOk:again && again.ok,
          discipleChanged:x2.disciples.some(d => d.skill < 100) || x2.disciples.filter(d => d.alive).length !== beforeAlive,
          rivalChanged:x2.relations.some(rr => rr.stance === '敌对' || rr.stance === '暂和'),
          stonesChanged:s2.stones !== beforeStones
        };
      }
      // 找到 fight 的胜、负两个分支，确认两边都有所得与代价
      let winBranch = null, loseBranch = null;
      for(let i = 0; i < 40 && (!winBranch || !loseBranch); i++){
        const s3 = make('sect-fight-' + i);
        const x3 = V6Sect.ensure(s3);
        V6Sect.startConflict(s3);
        const r = V6Sect.resolveWar(s3, 'fight');
        const row = x3.history[0];
        const win = row && (row.gains || []).some(g => /守住/.test(g));
        if(win && !winBranch) winBranch = { gains:row.gains.length, costs:row.costs.length, text:r.text };
        if(!win && !loseBranch) loseBranch = { gains:row.gains.length, costs:row.costs.length, text:r.text };
      }
      // 3 个月后未处理自动转为谈和
      const s4 = make('sect-auto');
      const x4 = V6Sect.ensure(s4);
      V6Sect.startConflict(s4);
      s4.worldMonths = 139; x4.monthlyPlan.month = 139;
      V6Sect.tick(s4, 139);
      return { war35, war36, startCount, startCount2, sameWar, outcomes, winBranch, loseBranch, auto:x4.war && x4.war.resolved && x4.war.choice };
    });
    assert(res.war35 === false && res.war36 === true, '第 35 个月无冲突，第 36 个月触发争端');
    assert(res.startCount === 1 && res.startCount2 === 1 && res.sameWar, '重复 tick 不会重复触发或覆盖同一场争端');
    assert(['fight', 'negotiate', 'sacrifice'].every(k => res.outcomes[k].ok && res.outcomes[k].done && res.outcomes[k].text), '三种争端选择都能落幕并给出结果正文');
    assert(['fight', 'negotiate', 'sacrifice'].every(k => res.outcomes[k].gains > 0 && res.outcomes[k].costs > 0), '三种争端选择都同时产生所得与代价', res.outcomes);
    assert(['fight', 'negotiate', 'sacrifice'].every(k => res.outcomes[k].resolved && res.outcomes[k].choice === k && res.outcomes[k].againOk === false), '争端落幕后重复处理被拒绝');
    assert(res.winBranch && res.loseBranch && res.winBranch.gains > 0 && res.winBranch.costs > 0 && res.loseBranch.gains > 0 && res.loseBranch.costs > 0, '正面迎战的胜、负分支都写有所得与代价', { win:res.winBranch, lose:res.loseBranch });
    assert(res.auto === 'negotiate', '争端拖延三个月后自动转为各退一步');
  }

  console.log('\n[4] 历史上限 30、旧档兼容与确定性约束');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 5; s.ageMonths = 300; s.sect = 'sword';
      delete s.v6Sect; delete s.v6Discovery;
      const notFoundPanel = V6Sect.panelHtml(s);
      const notFound = V6Discovery.isFound(s, 'sect');
      const x = V6Sect.ensure(s);
      x.history = Array.from({ length:35 }, (_, i) => ({ at:i + 1, title:'旧事' + i }));
      V6Sect.ensure(s);
      const histCap = x.history.length;
      x.disciples = Array.from({ length:14 }, (_, i) => ({ id:'x' + i, name:'弟子' + i, alive:true }));
      V6Sect.ensure(s);
      const discCap = x.disciples.length;
      const partial = JSON.parse(JSON.stringify(state));
      partial.created = true; partial.worldMonths = 8; partial.sect = 'alchemy';
      partial.v6Sect = { sectId:'alchemy', monthlyPlan:{ actions:['train'] }, history:[] };
      const px = V6Sect.ensure(partial);
      return {
        notFound, notFoundPanel, histCap, discCap,
        partialHalls:px.halls.length, partialDisciples:px.disciples.length, partialTerr:px.territories.length,
        partialPlan:px.monthlyPlan.actions.join(','), partialMonth:px.monthlyPlan.month,
        partialWar:px.war === null, jsonOk:JSON.stringify(JSON.parse(JSON.stringify(px))) === JSON.stringify(px)
      };
    });
    assert(res.notFound === false && res.notFoundPanel === '', '未发现宗门时面板为空，不渲染占位');
    assert(res.histCap === 30, `history 最多保留 30 条：${res.histCap}`);
    assert(res.discCap === 12, `弟子最多保留 12 名：${res.discCap}`);
    assert(res.partialHalls === 4 && res.partialDisciples >= 8 && res.partialTerr === 6 && res.partialPlan === 'train' && res.partialMonth === 8 && res.partialWar && res.jsonOk, '旧档残缺 v6Sect 自动补齐默认值并保留原有安排');
  }

  console.log('\n[5] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v6_sect.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v6_sect.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `宗门专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
