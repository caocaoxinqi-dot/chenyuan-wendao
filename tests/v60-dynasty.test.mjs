import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Dynasty');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  console.log('\n[1] 初始家谱、祖产恩债、继承人与确定性');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 24; s.ageMonths = 360; s.stones = 100;
        s.name = '顾长风';
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        delete s.v6Dynasty;
        return s;
      };
      const a = make('dyn-seed-a'), b = make('dyn-seed-a'), c = make('dyn-seed-b');
      const x = V6Dynasty.ensure(a);
      const y = V6Dynasty.ensure(b);
      const z = V6Dynasty.ensure(c);
      const head = V6Dynasty.currentHead(a);
      const heir = V6Dynasty.heirMember(a);
      const gens = [...new Set(x.members.map(m => m.generation))].sort();
      return {
        house:x.house, head:!!(head && head.role === '家主' && head.alive),
        heir:!!(heir && heir.id === x.heir && heir.alive && heir.generation === 2),
        gens:gens.join(','), members:x.members.length,
        traits:x.traits.length >= 1 && x.traits.length <= 3,
        heirlooms:x.heirlooms.length >= 1 && x.heirlooms.length <= 2 && x.heirlooms.every(h => h.id && h.name && h.desc && h.effect && h.status === 'held'),
        obligations:x.obligations.length >= 1 && x.obligations.length <= 2 && x.obligations.every(o => o.id && o.title && o.cost > 0 && o.dueAt > 24 && o.status === 'open'),
        prestige:x.prestige >= 8 && x.prestige <= 15,
        history:x.history.length === 0,
        same:JSON.stringify(x) === JSON.stringify(y),
        diff:JSON.stringify(x.traits) !== JSON.stringify(z.traits) || JSON.stringify(x.heirlooms) !== JSON.stringify(z.heirlooms) || JSON.stringify(x.members.map(m => m.name)) !== JSON.stringify(z.members.map(m => m.name)),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(x))) === JSON.stringify(x)
      };
    });
    assert(res.house && res.head && res.heir, `初始家谱含当代家主与继承人（${res.house}）`);
    assert(res.gens === '1,2' && res.members >= 2, '初始家谱覆盖当代与后辈两代');
    assert(res.traits && res.heirlooms && res.obligations, '血脉特质、祖产与未清恩债齐全，恩债带到期月与灵石成本');
    assert(res.prestige && res.history, '初始声望与近事结构正常');
    assert(res.same && res.diff && res.jsonOk, '同种子家谱一致，不同种子特质/祖产/成员有差异，状态为纯 JSON');
  }

  console.log('\n[2] 选继承人、拒绝家主自选、还债重复保护、延期与祭祖代价');
  {
    const res = await page.evaluate(() => {
      const original = state;
      const s = JSON.parse(JSON.stringify(original));
      s.created = true; s.worldMonths = 20; s.ageMonths = 360; s.stones = 100; s.heartDemon = 5; s.name = '顾长风';
      s.v6Life = { seed:'dyn-act-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('dyn-act-a', 1) };
      delete s.v6Dynasty;
      const x = V6Dynasty.ensure(s);
      const head = V6Dynasty.currentHead(s);
      const headReject = V6Dynasty.chooseHeir(s, head.id);
      const missingReject = V6Dynasty.chooseHeir(s, 'nope');
      const heir0 = V6Dynasty.heirMember(s);
      const alt = { id:'heir_alt', name:'顾听雪', relation:'后辈', generation:2, parentId:head.id, alive:true, role:'后辈', ageMonths:0, traits:[], note:'另一名后辈' };
      x.members.push(alt);
      const pick = V6Dynasty.chooseHeir(s, 'heir_alt');
      const heirAfter = x.heir;
      const headAgain = V6Dynasty.chooseHeir(s, head.id);
      // 还债
      const ob = x.obligations[0];
      const cost = ob.cost, stones0 = s.stones, pres0 = x.prestige;
      const pay1 = V6Dynasty.payObligation(s, ob.id);
      const stones1 = s.stones, status1 = ob.status, pres1 = x.prestige;
      const pay2 = V6Dynasty.payObligation(s, ob.id);
      const stones2 = s.stones;
      // 灵石不足
      const poor = JSON.parse(JSON.stringify(original));
      poor.created = true; poor.worldMonths = 20; poor.ageMonths = 360; poor.stones = 0;
      poor.v6Life = { seed:'dyn-act-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('dyn-act-a', 1) };
      delete poor.v6Dynasty;
      const px = V6Dynasty.ensure(poor);
      const poorOb = px.obligations[0];
      const poorPay = V6Dynasty.payObligation(poor, poorOb.id);
      // 延期
      const ob2 = x.obligations.find(o => o.status === 'open');
      const due0 = ob2.dueAt, presBeforeDefer = x.prestige;
      const def = V6Dynasty.deferObligation(s, ob2.id);
      const due1 = ob2.dueAt, presAfterDefer = x.prestige;
      // 祭祖修谱：不足 12 灵石失败；足够时扣 12 灵石、推进 1 月、声望 +3、心魔 -1
      const poorRite = (() => { const r = JSON.parse(JSON.stringify(s)); r.stones = 5; r.worldMonths = 5; delete r.v6Dynasty; const rx = V6Dynasty.ensure(r); return { r: V6Dynasty.holdRite(r), stones:r.stones, month:r.worldMonths, hist:rx.history.length }; })();
      s.worldMonths = 5; s.stones = 100; x.prestige = 20; s.heartDemon = 5;
      const presBeforeRite = x.prestige, hd0 = s.heartDemon, stonesBeforeRite = s.stones;
      const control = JSON.parse(JSON.stringify(s));
      state = control;
      const cx = V6Dynasty.ensure(control);
      const controlBefore = { stones:control.stones, prestige:cx.prestige, heart:control.heartDemon, month:control.worldMonths };
      V3.advanceWorldTime(1, '对照月度推进', { deferSave:true, checkLifespan:false });
      state = s;
      const rite = V6Dynasty.holdRite(s);
      state = original;
      return {
        headRejectOk:headReject && headReject.ok === false, missingRejectOk:missingReject && missingReject.ok === false,
        pickOk:pick && pick.ok === true, heirAfter, headAgainOk:headAgain && headAgain.ok === false,
        pay1Ok:pay1.ok, pay2Ok:pay2.ok, stonesDelta:stones1 - stones0, cost, status1, presDelta:pres1 - pres0, stonesUnchanged:stones1 === stones2,
        poorPayOk:poorPay.ok, poorStatus:poorOb.status, poorStones:poor.stones,
        defOk:def.ok, dueDelta:due1 - due0, deferPresDelta:presAfterDefer - presBeforeDefer,
        poorRiteOk:poorRite.r.ok, poorRiteStones:poorRite.stones, poorRiteHist:poorRite.hist,
        riteOk:rite.ok,
        riteStones:-((s.stones - stonesBeforeRite) - (control.stones - controlBefore.stones)),
        riteMonth:s.worldMonths - 5,
        ritePres:(x.prestige - presBeforeRite) - (cx.prestige - controlBefore.prestige),
        riteHeart:(s.heartDemon - hd0) - (control.heartDemon - controlBefore.heart),
        riteHist:x.history[0] && x.history[0].kind
      };
    });
    assert(res.headRejectOk && res.missingRejectOk && res.headAgainOk, '家主不能把自己列为继承人，无效成员被拒绝');
    assert(res.pickOk && res.heirAfter === 'heir_alt', '可从在世后辈中改立继承人');
    assert(res.pay1Ok && res.pay2Ok === false && res.stonesDelta === -res.cost && res.status1 === 'paid' && res.stonesUnchanged && res.presDelta === 2, '还清旧账扣灵石、加声望并标记已清；重复还债被拒绝且不重复扣款');
    assert(res.poorPayOk === false && res.poorStatus === 'open' && res.poorStones === 0, '灵石不足时无法还债，旧账保持未清');
    assert(res.defOk && res.dueDelta === 6 && res.deferPresDelta === -2, '延期六个月并付出声望 -2 的代价');
    assert(res.poorRiteOk === false && res.poorRiteStones === 5 && res.poorRiteHist === 0, '灵石不足时无法祭祖修谱');
    assert(res.riteOk && res.riteStones === 12 && res.riteMonth === 1 && res.ritePres === 3 && res.riteHeart === -1 && res.riteHist === 'rite', '祭祖修谱扣 12 灵石、推进 1 月，换声望 +3 与心魔 -1', res);
  }

  console.log('\n[3] 年度 tick 幂等、回响与确定性');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 12; s.ageMonths = 480; s.stones = 100; s.name = '顾长风';
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        s.v55Story = V55Story.ensureStory(s);
        s.v55Story.pending = []; s.v55Story.scheduled = []; s.v55Story.causal = {}; s.v55Story.echoed = {};
        delete s.v6Dynasty;
        const x = V6Dynasty.ensure(s);
        return { s, x };
      };
      const a = make('dyn-tick-a'), b = make('dyn-tick-a');
      const t11 = V6Dynasty.tick(a.s, 11);
      const t12 = V6Dynasty.tick(a.s, 12);
      const histAfter = a.x.history.length;
      const row = a.x.history[0];
      const t12again = V6Dynasty.tick(a.s, 12);
      const histAgain = a.x.history.length;
      V6Dynasty.tick(b.s, 12);
      const echo = a.s.v55Story.scheduled.find(x => x.eventId === 'v55_causal_echo' && x.meta && x.meta.causalKey === 'v6_dynasty_12');
      return {
        t11, t12, t12again, histAfter, histAgain,
        row:row && { kind:row.kind, at:row.at, title:row.title, text:!!row.text, gains:row.gains.length, costs:row.costs.length },
        same:row && JSON.stringify(row) === JSON.stringify(b.x.history[0]),
        causal:!!a.s.v55Story.causal['v6_dynasty_12'],
        echoWait:echo ? echo.atMonth - 12 : -1
      };
    });
    assert(res.t11 === 0 && res.t12 === 1, '未满 12 月不触发年度家事，第 12 月触发一次');
    assert(res.row && res.row.kind === 'tick' && res.row.at === 12 && res.row.text && res.row.gains > 0 && res.row.costs > 0, '年度家事同时写有所得与代价');
    assert(res.t12again === 0 && res.histAfter === 1 && res.histAgain === 1, '同一月份重复 tick 不重复生成家事');
    assert(res.same, '同 seed 同月份的年度家事完全一致');
    assert(res.causal && res.echoWait >= 3 && res.echoWait <= 8, `家事排入 3—8 月回响：${res.echoWait} 月`);
  }

  console.log('\n[4] 继承快照纯 JSON，接棒后三代家谱、旧债与声望变化');
  {
    const res = await page.evaluate(() => {
      const original = state;
      const s = JSON.parse(JSON.stringify(original));
      s.created = true; s.worldMonths = 30; s.ageMonths = 480; s.stones = 50; s.name = '顾长风';
      s.v6Life = { seed:'dyn-succ-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('dyn-succ-a', 1) };
      delete s.v6Dynasty;
      const x = V6Dynasty.ensure(s);
      x.prestige = 24;
      const snap = V6Dynasty.snapshotForSuccession(s);
      const snapJson = JSON.stringify(snap);
      const snapPure = JSON.stringify(JSON.parse(snapJson)) === snapJson;
      const oldObs = x.obligations.length, oldPres = x.prestige, oldStones = s.stones;
      const heirName = snap.heirName;
      // 隔离验证 afterSuccession 的家产、旧债与声望变化
      const c = JSON.parse(JSON.stringify(s));
      c.generation = 2; c.ageMonths = 0; c.name = heirName; c.worldMonths = 31;
      V6Dynasty.afterSuccession(c, snap);
      const cx = V6Dynasty.ensure(c);
      const gensC = [...new Set(cx.members.map(m => m.generation))].sort();
      const prevC = cx.members.find(m => m.name === '顾长风' && m.generation === 1);
      const headC = V6Dynasty.currentHead(c);
      const heirC = V6Dynasty.heirMember(c);
      const expectedStones = oldStones + Math.min(40, 10 + Math.floor(Math.max(0, Math.min(100, oldPres - 2)) / 4));
      // 再走一次真实接棒入口
      state = s;
      const cont = V34Systems.continueLegacy('child', { name:heirName, lifeSeed:'dyn-heir-life' });
      state = original;
      const x2 = V6Dynasty.ensure(s);
      const gens = [...new Set(x2.members.map(m => m.generation))].sort();
      return {
        snapFields:!!(snap && snap.house && Array.isArray(snap.members) && Array.isArray(snap.traits) && Array.isArray(snap.heirlooms) && Array.isArray(snap.obligations) && snap.heir && snap.fromName === '顾长风' && snap.fromGen === 1 && snap.heirName),
        snapPure, oldObs, oldPres,
        c: {
          gens:gensC.join(','), obs:cx.obligations.length, pres:cx.prestige,
          stones:c.stones, expectedStones, hist:cx.history[0] && cx.history[0].kind,
          prevDead:!!(prevC && prevC.alive === false && prevC.role === '先代'),
          newHead:!!(headC && headC.alive && headC.role === '家主'),
          newHeir:!!(heirC && heirC.alive && heirC.generation === 3),
          jsonOk:JSON.stringify(JSON.parse(JSON.stringify(cx))) === JSON.stringify(cx)
        },
        contOk:cont && cont.ok === true,
        gen:s.generation, age:s.ageMonths, name:s.name, lifeSeed:s.v6Life && s.v6Life.seed,
        gens:gens.join(','), obs:x2.obligations.length, hist:x2.history[0] && x2.history[0].kind,
        stonesUp:s.stones > oldStones,
        causal:!!(s.v55Story && s.v55Story.causal && s.v55Story.causal.v6_family_succession_2),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(x2))) === JSON.stringify(x2)
      };
    });
    assert(res.snapFields && res.snapPure, '继承快照字段完整且为纯 JSON');
    assert(res.c.gens === '1,2,3' && res.c.prevDead && res.c.newHead && res.c.newHeir, '接棒后家谱至少保留三代，先代标为已故，新家主与新继承人写入家谱');
    assert(res.c.obs === res.oldObs + 1 && res.c.pres === Math.max(0, Math.min(100, res.oldPres - 2)), '接棒新增一笔承继旧债，家族声望下降 2');
    assert(res.c.stones === res.c.expectedStones && res.c.hist === 'succession' && res.c.jsonOk, '接棒获得少量家产并写入大事，家谱保持纯 JSON', res.c);
    assert(res.contOk && res.gen === 2 && res.age === 0 && res.lifeSeed === 'dyn-heir-life' && res.name, '继承人从 0 岁接棒，并生成新的 lifeSeed');
    assert(res.gens === '1,2,3' && res.obs === res.oldObs + 1 && res.stonesUp && res.hist === 'succession' && res.causal && res.jsonOk, '真实接棒入口保留三代家谱、旧债、家产与因果', res);
  }

  console.log('\n[5] 上限、旧档兼容与确定性约束');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 5; s.ageMonths = 300; s.name = '测试';
      delete s.v6Dynasty; delete s.v6Discovery;
      const notFoundPanel = V6Dynasty.panelHtml(s);
      const notFound = V6Discovery.isFound(s, 'dynasty');
      const x = V6Dynasty.ensure(s);
      x.history = Array.from({ length:35 }, (_, i) => ({ at:i + 1, title:'旧事' + i }));
      x.obligations = Array.from({ length:12 }, (_, i) => ({ id:'ob' + i, title:'债' + i, cost:10, dueAt:30, status:'open' }));
      x.heirlooms = Array.from({ length:12 }, (_, i) => ({ id:'h' + i, name:'物' + i, desc:'', effect:'', status:'held' }));
      V6Dynasty.ensure(s);
      const partial = JSON.parse(JSON.stringify(state));
      partial.created = true; partial.worldMonths = 6; partial.ageMonths = 300; partial.name = '旧档人';
      partial.v6Dynasty = { house:'旧氏', prestige:33, members:[], history:[{ at:1, title:'旧事' }] };
      const px = V6Dynasty.ensure(partial);
      return {
        notFound, notFoundPanel,
        hist:x.history.length, obs:x.obligations.length, heirlooms:x.heirlooms.length,
        partialHouse:px.house, partialPrestige:px.prestige, partialHist:px.history.length,
        partialHead:!!V6Dynasty.currentHead(partial), partialHeir:!!V6Dynasty.heirMember(partial),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(px))) === JSON.stringify(px)
      };
    });
    assert(res.notFound === false && res.notFoundPanel === '', '未发现世家时面板为空，不渲染占位');
    assert(res.hist === 30 && res.obs === 8 && res.heirlooms === 8, '家谱近事最多 30 条，恩债与祖产各最多 8 项', res);
    assert(res.partialHouse === '旧氏' && res.partialPrestige === 33 && res.partialHist === 1 && res.partialHead && res.partialHeir && res.jsonOk, '旧档残缺 v6Dynasty 保留原值并补齐家主、继承人与默认字段');
  }

  console.log('\n[6] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v6_dynasty.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v6_dynasty.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `世家专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
