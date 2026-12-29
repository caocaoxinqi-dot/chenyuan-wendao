import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V9Style');
const game = await openGame();
const { page, errors, root } = game;

function freshState(seed, month) {
  return page.evaluate(({ seed, month }) => {
    const s = JSON.parse(JSON.stringify(state));
    s.created = true;
    s.worldSeed = seed;
    s.worldMonths = month;
    delete s.v9Hype;
    delete s.v9Fate;
    delete s.v7Plot;
    return s;
  }, { seed, month });
}

try {
  await startFresh(page);

  console.log('\n[1] 114 模板的 hype、爽文禁词与结果播报');
  {
    const res = await page.evaluate(() => {
      const banned = /你选择了|命运的齿轮|岁月静好|冥冥之中|说不清的情绪|不知为何|忽然觉得|这一刻|与此同时|然而|只见|下一刻|空气中弥漫着|眼中闪过一丝|嘴角勾起|心中暗道/;
      const allowed = ['打脸','装逼','暴富','越级','收服','震惊','奇遇','捡漏','红颜','小弟'];
      const all = V7Plot.ALL;
      const copy = t => [t.title, t.text].concat(t.choices.map(c => [c.label, c.sub, c.result].join(' '))).join('\n');
      return {
        total: all.length,
        base: V7Plot.TPL.length,
        cosmos: V7Plot.COSMOS_TPL.length,
        hypeBad: all.filter(t => !Array.isArray(t.hype) || !t.hype.length || t.hype.some(x => allowed.indexOf(x) < 0)).map(t => t.id),
        copyBad: all.filter(t => banned.test(copy(t))).map(t => t.id),
        resultBad: all.filter(t => t.choices.some(c => !c.result || !/(叮！|震惊值\s*\+\d+)/.test(c.result) || [...c.result].length > 50)).map(t => t.id),
        jsonOk: JSON.stringify(JSON.parse(JSON.stringify(all))) === JSON.stringify(all)
      };
    });
    assert(res.total === 114 && res.base === 75 && res.cosmos === 39, `模板数保持 114（基础 ${res.base}，诸天 ${res.cosmos}）`, res);
    assert(res.hypeBad.length === 0, '每个模板至少带一个合法 hype 标签', res.hypeBad.slice(0, 8));
    assert(res.copyBad.length === 0, '标题、正文、选项与结果无文艺腔禁用词', res.copyBad.slice(0, 8));
    assert(res.resultBad.length === 0, '每个选择结果都有叮/震惊值播报且不超过 50 字', res.resultBad.slice(0, 8));
    assert(res.jsonOk, '模板数据保持纯 JSON');
  }

  console.log('\n[2] V9Hype 状态、五档收益、连击与断连');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldSeed = 'hype-shape'; s.worldMonths = 10;
      delete s.v9Hype; delete s.v9Fate;
      const h = V9Hype.ensure(s);
      const fields = ['value','combo','comboTtl','lastHypeAt','recent','bursts','titles','history','seq'];
      const shape = fields.every(k => Object.prototype.hasOwnProperty.call(h, k));
      const a = V9Hype.onHype(s, '打脸', 'minor', '叮！小爽');
      const b = V9Hype.onHype(s, '打脸', 'normal', '叮！中爽');
      const c = V9Hype.onHype(s, '打脸', 'important', '叮！大爽');
      const d = V9Hype.onHype(s, '打脸', 'payoff', '叮！核弹爽');
      const beforeSpend = V9Hype.value(s);
      const spent = V9Hype.spend(s, 50);
      const afterSpend = V9Hype.value(s);
      const tooMuch = V9Hype.spend(s, 999999);
      s.worldMonths = 30;
      const t1 = V9Hype.tick(s, 30);
      const t2 = V9Hype.tick(s, 30);
      return {
        version: V9Hype.version, shape,
        gains: [a.gain, b.gain, c.gain, d.gain],
        mult: [a.multiplier, b.multiplier, c.multiplier, d.multiplier],
        combo: V9Hype.combo(s), spent, beforeSpend, afterSpend, tooMuch,
        tick: [t1, t2], value: V9Hype.value(s),
        jsonOk: JSON.stringify(JSON.parse(JSON.stringify(s.v9Hype))) === JSON.stringify(s.v9Hype),
        caps: { recent:h.recent.length, bursts:h.bursts.length, history:h.history.length, titles:h.titles.length }
      };
    });
    assert(res.version === '9.0.0' && res.shape, 'V9Hype 版本与状态字段齐全', res);
    assert(JSON.stringify(res.gains) === JSON.stringify([5, 30, 120, 300]), '五档基础值按 5/15/40/100 结算，连击依次 1x/2x/3x', res.gains);
    assert(JSON.stringify(res.mult) === JSON.stringify([1, 2, 3, 3]), '连击倍率封顶 3x', res.mult);
    assert(res.spent && res.afterSpend === res.beforeSpend - 50 && res.tooMuch === false, '震惊值可消费，余额不足拒绝', res);
    assert(res.tick[0] === 1 && res.tick[1] === 0 && res.combo === 0, '跨月断连清零且 tick 幂等', res.tick);
    assert(res.jsonOk && res.caps.recent <= 24 && res.caps.bursts <= 16 && res.caps.history <= 80 && res.caps.titles <= 12, 'V9Hype 纯 JSON 且数组有上限', res.caps);
  }

  console.log('\n[3] 称号解锁与面板');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldSeed = 'hype-title'; s.worldMonths = 20;
      delete s.v9Hype; delete s.v9Fate;
      V9Hype.ensure(s);
      V9Hype.onHype(s, '打脸', 'minor', '叮！一');
      V9Hype.onHype(s, '打脸', 'minor', '叮！二');
      V9Hype.onHype(s, '打脸', 'minor', '叮！三');
      V9Hype.onHype(s, '捡漏', 'minor', '叮！漏一');
      V9Hype.onHype(s, '捡漏', 'minor', '叮！漏二');
      s.v9Hype.value = 499;
      V9Hype.onHype(s, '震惊', 'minor', '叮！破五百');
      const names = V9Hype.titles(s);
      const html = V9Hype.panelHtml(s);
      return { names, html, panelOk: html.indexOf('爽点条') >= 0 && html.indexOf('青冥第一狠人') >= 0 && html.indexOf('震惊值') >= 0 };
    });
    assert(res.names.indexOf('青冥第一狠人') >= 0 && res.names.indexOf('拍卖会鬼见愁') >= 0 && res.names.indexOf('天命之子') >= 0, '青冥第一狠人、拍卖会鬼见愁、天命之子均可解锁', res.names);
    assert(res.panelOk, '爽点面板展示震惊值、连击与称号', res.html.slice(0, 120));
  }

  console.log('\n[4] V7Plot.resolve 结算后自动调用 V9Hype');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'resolve-hype'; s.worldMonths = 200; s.ageMonths = 300; s.realm = 6;
      s.stones = 500; s.hp = 100; s.heartDemon = 0;
      s.karma = Object.assign({}, s.karma || {}, { insight:100 });
      delete s.v7Plot; delete s.v7Cosmos; delete s.v58Worlds; delete s.v9Hype; delete s.v9Fate;
      const t = V7Plot.ALL.find(x => x.tier === 'normal');
      const r = V7Plot.resolve(s, 'v7_plot_event', 0, { plotId:t.id });
      return { ok:!!r, text:r && r.text, hype:r && r.hype, value:V9Hype.value(s), has:!!(r && r.text && /(叮！|震惊值\s*\+\d+)/.test(r.text)) };
    });
    assert(res.ok && res.has, 'resolve 返回带播报的结果文案', res.text);
    assert(res.value > 0 && res.hype && res.hype.ok, 'resolve 结算后自动增加 V9Hype 震惊值', res);
  }

  console.log('\n[5] 0 岁出生页与早期幼年事件的爽文回归');
  {
    const res = await page.evaluate(() => {
      const literary = /宿命|命运的齿轮|岁月静好|冥冥之中|说不清的情绪|不知为何|忽然觉得/;
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldSeed = 'v9-early-style'; s.worldMonths = 1; s.ageMonths = 0;
      delete s.v55Story;
      const origin = V6Origin.previewOrigin(s, 'v9-early-style', 1);
      const originText = V6Origin.originText(origin);
      const ids = ['v55_zhuazhou','v55_qimeng','v55_first_out','v55_home_lamp','v55_neighbor_kid','v55_herb_garden','v55_lantern_walk','v55_sick_night','v55_elder_tale'];
      const events = ids.map(id => {
        const ev = V55Story.EVENTS[id];
        return { id, text: ev.text(s), results: ev.choices.map(c => c.text) };
      });
      return {
        originText,
        originLen: [...originText].length,
        originDing: originText.includes('叮'),
        originBad: literary.test(originText),
        badBody: events.filter(e => literary.test(e.text) || [...e.text].length > 110).map(e => e.id),
        badResult: events.filter(e => e.results.some(r => !r || literary.test(r) || !r.includes('叮！'))).map(e => e.id)
      };
    });
    assert(res.originDing && !res.originBad && res.originLen <= 140, '0 岁出生页含“叮”且为短句爽文（≤140 字）', res);
    assert(res.badBody.length === 0, '早期 9 个幼年事件正文无文艺腔且不超过 110 字', res.badBody);
    assert(res.badResult.length === 0, '早期 9 个幼年事件选择结果均带“叮！”播报且无文艺腔', res.badResult);
  }

  const randomHits = ['src/v9_hype.js', 'src/v9_fate.js'].filter(file => /Math\.random|Date\.now/.test(fs.readFileSync(path.join(root, file), 'utf8')));
  assert(randomHits.length === 0, 'v9 新模块不使用 Math.random / Date.now', randomHits);
  assert(errors.length === 0, `V9 文风/爽点测试 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`, errors);
} finally {
  await game.close();
}
finish();
