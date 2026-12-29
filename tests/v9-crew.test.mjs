import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V9Crew');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  await page.evaluate(() => {
    window.__v9crewBase = JSON.parse(JSON.stringify(state));
    window.__v9crewPrep = function(seed){
      const s = JSON.parse(JSON.stringify(window.__v9crewBase));
      s.created = true; s.worldSeed = seed || 'v9crew-seed'; s.worldMonths = 120; s.ageMonths = 360;
      s.stones = 5000; s.hp = 100; s.realm = 5; s.layer = 2; s.insight = 20;
      s.karma = s.karma || {}; s.karma.insight = 20;
      delete s.v9Crew;
      V9Crew.ensure(s);
      return s;
    };
  });

  console.log('\n[1] 状态、纯 JSON、旧档惰性补齐与数组上限');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9crewPrep('v9crew-state');
      const exists = !!s.v9Crew && typeof s.v9Crew === 'object';
      const pure = JSON.stringify(JSON.parse(JSON.stringify(s.v9Crew))) === JSON.stringify(s.v9Crew);
      const old = JSON.parse(JSON.stringify(s));
      delete old.v9Crew;
      old.stones = 321; old.ageMonths = 12;
      const before = JSON.stringify({ stones: old.stones, age: old.ageMonths });
      V9Crew.ensure(old);
      const after = JSON.stringify({ stones: old.stones, age: old.ageMonths });
      const caps = JSON.parse(JSON.stringify(s));
      caps.v9Crew.reds = Array.from({ length: 30 }, (_, i) => ({ id: 'r' + i, name: 'R' + i }));
      caps.v9Crew.followers = Array.from({ length: 40 }, (_, i) => ({ id: 'f' + i, name: 'F' + i }));
      caps.v9Crew.disciples = Array.from({ length: 20 }, (_, i) => ({ id: 'd' + i, name: 'D' + i }));
      caps.v9Crew.history = Array.from({ length: 200 }, (_, i) => ({ i }));
      V9Crew.ensure(caps);
      const fresh = JSON.parse(JSON.stringify(window.__v9crewBase));
      V9Crew.ensure(fresh);
      return {
        exists, pure, unchanged: before === after, recreated: !!old.v9Crew,
        caps: { reds: caps.v9Crew.reds.length, followers: caps.v9Crew.followers.length, disciples: caps.v9Crew.disciples.length, history: caps.v9Crew.history.length },
        freshVisible: V9Crew.visible(fresh),
        version: V9Crew.version
      };
    });
    assert(res.version === '9.0.0' && res.exists && res.recreated, 'v9Crew 状态存在、版本 9.0.0、旧档可惰性补齐');
    assert(res.pure && res.unchanged, 'v9Crew 纯 JSON，补齐不改动灵石/年龄');
    assert(res.caps.reds === 8 && res.caps.followers === 12 && res.caps.disciples === 8 && res.caps.history === 60, '红颜/追随者/徒弟/历史数组有上限');
    assert(res.freshVisible === false, '未结识任何人时不显示班底入口');
  }

  console.log('\n[2] 候选与招募');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9crewPrep('v9crew-recruit');
      const a = V9Crew.candidates(s);
      const b = V9Crew.candidates(s);
      const stable = JSON.stringify(a) === JSON.stringify(b);
      const hasThree = a.length === 3 && a.every(x => x.id && x.name && x.cost > 0);
      const beforeStones = s.stones;
      const first = a[0];
      const r1 = V9Crew.recruit(s, first.id);
      const totalAfter = s.v9Crew.reds.length + s.v9Crew.followers.length + s.v9Crew.disciples.length;
      const paid = beforeStones - s.stones === first.cost;
      const after = V9Crew.candidates(s);
      const changed = JSON.stringify(a) !== JSON.stringify(after);
      const vis = V9Crew.visible(s);
      const s2 = window.__v9crewPrep('v9crew-recruit');
      const r2 = V9Crew.recruit(s2, V9Crew.candidates(s2)[0].id);
      const same = JSON.stringify(s.v9Crew.reds.concat(s.v9Crew.followers, s.v9Crew.disciples)) === JSON.stringify(s2.v9Crew.reds.concat(s2.v9Crew.followers, s2.v9Crew.disciples));
      return { stable, hasThree, ok: r1 && r1.ok, totalAfter, paid, changed, vis, deterministic: same && !!(r2 && r2.ok) };
    });
    assert(res.stable && res.hasThree, '候选 3 人、字段完整、同月同 seed 可复现');
    assert(res.ok && res.totalAfter === 1 && res.paid, '招揽成功、扣灵石、入册');
    assert(res.changed && res.vis, '招揽后候选刷新，班底入口可见');
    assert(res.deterministic, '同 seed 同操作结果一致');
  }

  console.log('\n[3] 好感线：对谈 / 送礼 / 结为道侣');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9crewPrep('v9crew-favor');
      s.v9Crew.reds.push({ id:'red_t', name:'苏挽月', archetype:'剑仙', favor:10, stage:'相识', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      const t1 = V9Crew.talk(s, 'red_t');
      const t2 = V9Crew.talk(s, 'red_t');
      const favorAfterTalk = s.v9Crew.reds[0].favor;
      const g1 = V9Crew.gift(s, 'red_t');
      const g2 = V9Crew.gift(s, 'red_t');
      const favorAfterGift = s.v9Crew.reds[0].favor;
      s.v9Crew.reds[0].favor = 70;
      const c1 = V9Crew.confess(s, 'red_t');
      const stage = s.v9Crew.reds[0].stage;
      const c2 = V9Crew.confess(s, 'red_t');
      return { t1ok:!!(t1 && t1.ok), t2ok:!!(t2 && t2.ok), favorAfterTalk, g1ok:!!(g1 && g1.ok), g2ok:!!(g2 && g2.ok), favorAfterGift, c1ok:!!(c1 && c1.ok), stage, c2ok:!!(c2 && c2.ok) };
    });
    assert(res.t1ok && !res.t2ok, '对谈每月一次，同月重复被拒');
    assert(res.favorAfterTalk >= 13 && res.favorAfterTalk <= 17, '对谈好感 +3..7（实测 ' + res.favorAfterTalk + '）');
    assert(res.g1ok && !res.g2ok && res.favorAfterGift === Math.min(100, res.favorAfterTalk + 10), '送礼好感 +10，每月一次');
    assert(res.c1ok && res.stage === '道侣' && !res.c2ok, '好感 ≥70 可结为道侣，重复被拒');
  }

  console.log('\n[4] 护短打脸 / 吃醋 / 背叛与挽回');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9crewPrep('v9crew-events');
      s.v9Crew.reds.push({ id:'red_a', name:'苏挽月', archetype:'剑仙', favor:75, stage:'倾心', alive:true, giftAt:0, talkAt:0, trouble:'被欺', memory:[] });
      s.v9Crew.reds.push({ id:'red_b', name:'洛红衣', archetype:'魔女', favor:75, stage:'倾心', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      s.v9Crew.followers.push({ id:'fol_a', name:'石头', origin:'散修', specialty:'战斗', loyalty:10, power:2, level:1, alive:true, status:'在侧', trouble:'' });
      s.v9Crew.followers.push({ id:'fol_b', name:'阿虎', origin:'天骄', specialty:'战斗', loyalty:60, power:2, level:1, alive:true, status:'在侧', trouble:'' });
      const hp0 = s.hp;
      const r = V9Crew.rescue(s, 'red_a');
      const troubleCleared = s.v9Crew.reds[0].trouble === '';
      const favorUp = s.v9Crew.reds[0].favor > 75;
      const hpDown = s.hp < hp0;
      const j0 = s.v9Crew.jealousy;
      V9Crew.tick(s, 121);
      const j1 = s.v9Crew.jealousy;
      const so = V9Crew.soothe(s, 'red_a');
      const j2 = s.v9Crew.jealousy;
      s.v9Crew.followers[0].status = '被收买';
      const wb = V9Crew.winBack(s, 'fol_a');
      return { rok:!!(r && r.ok), troubleCleared, favorUp, hpDown, j0, j1, j2, soOk:!!(so && so.ok), wbOk:!!(wb && wb.ok), status:s.v9Crew.followers[0].status };
    });
    assert(res.rok && res.troubleCleared && res.favorUp && res.hpDown, '护短打脸：清除麻烦、好感上升、气血 -10');
    assert(res.j1 > res.j0, '两位红颜倾心后吃醋值上升（' + res.j0 + ' → ' + res.j1 + '）');
    assert(res.soOk && res.j2 < res.j1, '哄一哄可降低吃醋值（' + res.j1 + ' → ' + res.j2 + '）');
    assert(res.wbOk && res.status === '在侧', '被收买的追随者可花 100 灵石赎回');
  }

  console.log('\n[5] 月度成长与班底助战');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9crewPrep('v9crew-tick');
      s.v9Crew.reds.push({ id:'red_d', name:'白清歌', archetype:'丹师', favor:80, stage:'道侣', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      s.v9Crew.followers.push({ id:'fol_c', name:'陈小刀', origin:'散修', specialty:'战斗', loyalty:70, power:2, level:1, alive:true, status:'在侧', trouble:'' });
      s.v9Crew.disciples.push({ id:'dis_a', name:'阿宝', talent:'天骄', loyalty:60, power:1, stage:'入门', alive:true, trouble:'' });
      const p0 = s.v9Crew.followers[0].power;
      const dp0 = s.v9Crew.disciples[0].power;
      const first = V9Crew.tick(s, 121);
      const p1 = s.v9Crew.followers[0].power;
      const dp1 = s.v9Crew.disciples[0].power;
      const again = V9Crew.tick(s, 121);
      const sup = V9Crew.support(s);
      return { p0, p1, dp0, dp1, first, again, supPower: sup.power, supList: sup.list };
    });
    assert(res.p1 > res.p0 && res.dp1 > res.dp0, '月度推进：追随者与徒弟成长');
    assert(res.again === 0, 'tick 幂等：同一个月只结算一次');
    assert(res.supPower >= 0.15 && res.supList.length >= 2, '道侣+战斗追随者+徒弟提供战斗助战（power=' + res.supPower + '）');
  }

  console.log('\n[6] 面板 UI 与 0 pageerror');
  {
    await page.evaluate(() => {
      V9Crew.ensure(state);
      state.v9Crew.reds.push({ id:'red_ui', name:'苏挽月', archetype:'剑仙', favor:30, stage:'相识', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      V9Crew.openPanel();
    });
    await page.waitForTimeout(250);
    const hasPanel = await page.evaluate(() => !!document.querySelector('#modalRoot .modal-body[data-v9panel="crew"]'));
    const hasText = await page.evaluate(() => { const b = document.querySelector('#modalRoot .modal-body[data-v9panel="crew"]'); return !!(b && b.textContent.indexOf('红颜知己') >= 0); });
    assert(hasPanel && hasText, '班底面板可打开并渲染红颜卡片');
    await page.click('#modalRoot [data-v9crew="talk"]');
    await page.waitForTimeout(200);
    const favorAfter = await page.evaluate(() => state.v9Crew.reds[state.v9Crew.reds.length - 1].favor);
    assert(favorAfter > 30, '点击「对谈」真实改好感（30 → ' + favorAfter + '）');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
  }

  assert(errors.length === 0, 'v9Crew 测试 0 pageerror', errors.slice(0, 3));
} finally {
  await game.close();
}

finish();
