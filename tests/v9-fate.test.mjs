import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V9Fate');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  console.log('\n[1] V9Fate 状态、旧档惰性补齐与数组上限');
  {
    const res = await page.evaluate(() => {
      const s = { created:true, worldSeed:'fate-shape', worldMonths:7, stones:42 };
      const before = { stones:s.stones, age:s.ageMonths };
      const f = V9Fate.ensure(s);
      const fields = ['points','streak','lastSignMonth','tasks','drawCount','pity','shop','titles','achievements','history','seq'];
      const shape = fields.every(k => Object.prototype.hasOwnProperty.call(f, k));
      const taskCount = f.tasks.length;
      const shopCount = f.shop.items.length;
      f.history = new Array(120).fill({ type:'old', at:1 });
      f.achievements = new Array(40).fill({ id:'x', name:'旧成就' });
      f.titles = new Array(20).fill('旧称号');
      V9Fate.ensure(s);
      return {
        version: V9Fate.version, shape, taskCount, shopCount,
        history:f.history.length, achievements:f.achievements.length, titles:f.titles.length,
        unchanged:s.stones === before.stones && s.ageMonths === before.age,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(s.v9Fate))) === JSON.stringify(s.v9Fate)
      };
    });
    assert(res.version === '9.0.0' && res.shape, 'V9Fate 版本与契约字段齐全', res);
    assert(res.taskCount === 3 && res.shopCount >= 8, '旧档补齐 3 个天命任务与完整商城', res);
    assert(res.history <= 80 && res.achievements <= 24 && res.titles <= 12, '历史/成就/称号数组有上限', res);
    assert(res.unchanged && res.jsonOk, 'ensure 不改动旧档灵石/年龄且状态为纯 JSON', res);
  }

  console.log('\n[2] 每月签到、连签递增、重复拒绝与断签清零');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldSeed = 'fate-sign'; s.worldMonths = 7;
      delete s.v9Fate; delete s.v9Hype;
      const f = V9Fate.ensure(s);
      const t1 = V9Fate.tick(s, 7);
      const t2 = V9Fate.tick(s, 7);
      const a = V9Fate.sign(s);
      const dup = V9Fate.sign(s);
      s.worldMonths = 8;
      const b = V9Fate.sign(s);
      s.worldMonths = 10;
      V9Fate.tick(s, 10);
      const broken = f.streak;
      const c = V9Fate.sign(s);
      return { t1, t2, a, dup, b, broken, c, streak:f.streak, last:f.lastSignMonth, points:f.points };
    });
    assert(res.t1 > 0 && res.t2 === 0, 'tick 同月幂等', res.t1);
    assert(res.a.ok && res.a.streak === 1 && res.dup.ok === false && res.dup.reason === 'signed', '首签成功，同月重复签到被拒绝', res.dup);
    assert(res.b.ok && res.b.streak === 2 && res.b.points >= res.a.points, '连签递增', { a:res.a, b:res.b });
    assert(res.broken === 0 && res.c.ok && res.c.streak === 1, '漏签后连签清零，再签从 1 起算', { broken:res.broken, c:res.c });
  }

  console.log('\n[3] 天命任务按真实状态判定，未完成不可领');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldSeed = 'fate-task'; s.worldMonths = 12;
      delete s.v9Fate; delete s.v9Hype;
      const f = V9Fate.ensure(s);
      V9Fate.tick(s, 12);
      const generated = V9Fate.taskList(s);
      f.tasks = [{ id:'task-real', defId:'plot', name:'真实剧情', desc:'完成 2 次剧情', metric:'plotCount', target:2, baseline:0, reward:18, claimed:false, at:12, progress:0, done:false }];
      f.tasksMonth = 12;
      const before = V9Fate.doTask(s, 'task-real');
      s.v7Plot = { history:[{ id:'one' }, { id:'two' }] };
      const beforePoints = f.points;
      const after = V9Fate.doTask(s, 'task-real');
      const again = V9Fate.doTask(s, 'task-real');
      return { generated:generated.length, before, after, again, beforePoints, points:f.points, claimed:f.tasks[0].claimed, history:f.history.filter(x => x.type === 'task').length };
    });
    assert(res.generated === 3, '每月生成 3 个天命任务', res.generated);
    assert(res.before.ok === false && res.before.reason === 'incomplete', '真实状态未达成时不能领奖', res.before);
    assert(res.after.ok && res.points > res.beforePoints && res.claimed, '真实状态达成后可领取天命点', res.after);
    assert(res.again.ok === false && res.again.reason === 'claimed' && res.history === 1, '任务领取后防重复', res.again);
  }

  console.log('\n[4] 抽奖确定性、十连必出宝与保底仙品');
  {
    const res = await page.evaluate(() => {
      const make = seed => {
        const s = JSON.parse(JSON.stringify(state));
        s.created = true; s.worldSeed = seed; s.worldMonths = 14;
        delete s.v9Fate; delete s.v9Hype;
        const f = V9Fate.ensure(s);
        f.points = 5000; f.tickets = 0;
        return { s, f };
      };
      const a = make('fate-draw'), b = make('fate-draw');
      const beforeA = a.f.points;
      const da = V9Fate.draw(a.s, 10);
      const db = V9Fate.draw(b.s, 10);
      const sig = x => JSON.stringify({ results:x.results, points:x.points, pity:x.pity, drawCount:x.drawCount });
      const guaranteed = make('fate-pity');
      guaranteed.f.pity = V9Fate.PITY_N - 1;
      guaranteed.f.points = 100;
      const dp = V9Fate.draw(guaranteed.s, 1);
      return {
        same:sig(da) === sig(db),
        tenOk:da.ok && da.results.length === 10 && da.results.some(x => x.rarityIndex >= 2),
        cost:beforeA - a.f.points,
        pOk:dp.ok && dp.results[0].rarityIndex >= 3 && guaranteed.f.stats.pityHits >= 1 && guaranteed.f.pity === 0,
        pResult:dp.results[0]
      };
    });
    assert(res.same, '同 seed + 同状态抽奖结果完全可复现', res);
    assert(res.tenOk, '十连抽必出宝品或以上', res.tenOk);
    assert(res.cost === 100, '十连抽真实扣除 100 天命点', res.cost);
    assert(res.pOk, 'pity 达到上限必出仙品并重置计数', res.pResult);
  }

  console.log('\n[5] 天命商城：双货币、限购与月度刷新');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldSeed = 'fate-shop'; s.worldMonths = 15;
      s.stones = 0; s.v6Sect = { contribution:0 };
      delete s.v9Fate; delete s.v9Hype;
      const f = V9Fate.ensure(s);
      const h = V9Hype.ensure(s);
      f.points = 500; h.value = 1000;
      const list = V9Fate.shopList(s);
      const p0 = f.points;
      const buyStones = V9Fate.buy(s, 'stones');
      const p1 = f.points;
      const p2 = f.points;
      const buyFrag = V9Fate.buy(s, 'dijing_fragment');
      const p3 = f.points;
      const fragAgain = V9Fate.buy(s, 'dijing_fragment');
      const buySect = V9Fate.buy(s, 'sect_contribution');
      const h0 = h.value;
      const buyTicket = V9Fate.buy(s, 'draw_ticket');
      const h1 = h.value;
      s.worldMonths = 16;
      const refreshed = V9Fate.shopList(s);
      return {
        listCount:list.length, listOk:list.some(x => x.id === 'stones') && list.some(x => x.id === 'draw_ticket') && list.some(x => x.id === 'title_tianming'),
        buyStones, p0, p1, stones:s.stones,
        buyFrag, p2, p3, fragAgain, frag:s.bag && s.bag.dijingFragment,
        buyTicket, h0, h1, tickets:f.tickets,
        buySect, contribution:s.v6Sect.contribution, month:f.shop.month,
        refreshed:refreshed.find(x => x.id === 'stones')
      };
    });
    assert(res.listCount >= 8 && res.listOk, '商城覆盖帝经残页/抽奖券/称号等品类', res.listCount);
    assert(res.buyStones.ok && res.p0 - res.p1 === 30 && res.stones === 120, '天命点兑换灵石真实扣点', { p0:res.p0, p1:res.p1, stones:res.stones });
    assert(res.buyFrag.ok && res.p2 - res.p3 === 120 && res.frag >= 1, '天命点兑换帝经残页并真实入账', { p2:res.p2, p3:res.p3, frag:res.frag });
    assert(res.fragAgain.ok === false && res.fragAgain.reason === 'limit', '每月限购生效', res.fragAgain);
    assert(res.buyTicket.ok && res.h0 - res.h1 === 60 && res.tickets === 1, '震惊值可兑换抽奖券', { h0:res.h0, h1:res.h1, tickets:res.tickets });
    assert(res.buySect.ok && res.contribution === 20, '宗门贡献兑换真实回流 v6Sect', res.buySect);
    assert(res.month === 16 && res.refreshed && res.refreshed.bought === 0, '新月份商城限购刷新', res.refreshed);
  }

  console.log('\n[6] 称号、成就加成与面板');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldSeed = 'fate-title'; s.worldMonths = 20;
      delete s.v9Fate; delete s.v9Hype;
      const f = V9Fate.ensure(s);
      const h = V9Hype.ensure(s);
      V9Hype.onHype(s, '打脸', 'minor', '叮！一');
      V9Hype.onHype(s, '打脸', 'minor', '叮！二');
      V9Hype.onHype(s, '打脸', 'minor', '叮！三');
      V9Hype.onHype(s, '捡漏', 'minor', '叮！漏一');
      V9Hype.onHype(s, '捡漏', 'minor', '叮！漏二');
      h.value = 500;
      const names = V9Fate.titles(s);
      const bonus = V9Fate.pointBonus(s);
      f.points = 100;
      const html = V9Fate.panelHtml(s);
      return { names, bonus, html, achievements:f.achievements.map(x => x.id), open:V9Fate.openPanel() };
    });
    assert(res.names.indexOf('青冥第一狠人') >= 0 && res.names.indexOf('拍卖会鬼见愁') >= 0 && res.names.indexOf('天命之子') >= 0, '天命称号可从爽点战绩解锁', res.names);
    assert(res.bonus > 1, '称号与成就提供真实收益加成', res.bonus);
    assert(res.html.indexOf('天命系统') >= 0 && res.html.indexOf('签到') >= 0 && res.html.indexOf('天命任务') >= 0 && res.html.indexOf('天命转盘') >= 0 && res.html.indexOf('天命商城') >= 0 && res.html.indexOf('称号') >= 0, '天命面板含签到/任务/转盘/商城/称号', res.html.slice(0, 120));
    assert(res.open === true, 'openPanel 可打开天命弹层', res.open);
  }

  const randomHits = ['src/v9_hype.js', 'src/v9_fate.js'].filter(file => /Math\.random|Date\.now/.test(fs.readFileSync(path.join(root, file), 'utf8')));
  assert(randomHits.length === 0, '天命/爽点模块不使用 Math.random / Date.now', randomHits);
  assert(errors.length === 0, `V9 天命测试 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`, errors);
} finally {
  await game.close();
}
finish();
