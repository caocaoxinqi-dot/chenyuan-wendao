import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Debate');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  console.log('\n[1] 论剑状态、真实经历证据与确定性');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = (seed, rich) => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.heartDemon = 0;
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        delete s.v6Debate;
        s.v55Story = V55Story.ensureStory(s);
        s.v55Story.causal = {};
        s.mingTu = s.mingTu || {};
        s.mingTu.book = [];
        s.npcs = [];
        s.techniques = [];
        if(rich){
          s.mingTu.book = [
            { title:'桥下旧事', choice:'我把木匣带回家', summary:'父亲看见匣底记号后变了脸色。' },
            { title:'药铺旧事', choice:'我当场指出换药', summary:'老船工记住了我，药铺把我请出门。' }
          ];
          s.v55Story.causal = {
            k1:{ key:'k1', label:'守住木匣', text:'那一夜你替家里守住了旧木匣，后来母亲把钥匙交给了你。' },
            k2:{ key:'k2', label:'欠下药钱', text:'为了退热，你敲开邻家的门借了一包药。' }
          };
          s.npcs = [
            { id:'npc_a', name:'邻家婶子', alive:true, favor:35, storyKey:'neighbor' },
            { id:'npc_b', name:'老船工', alive:true, favor:24, storyKey:'boatman' }
          ];
          s.techniques = ['qingmu_heal', 'sword_basic'];
        }
        const x = V6Debate.ensure(s);
        return { s, x };
      };
      const empty = make('deb-seed-a', false);
      const fresh = { school:empty.x.school, insights:empty.x.insights.length, record:JSON.stringify(empty.x.record), active:empty.x.activeDebate, history:empty.x.history.length };
      const a = make('deb-seed-a', true), b = make('deb-seed-a', true), c = make('deb-seed-b', true);
      const st = V6Debate.start(a.s, { source:'probe' });
      V6Debate.start(b.s, { source:'probe' });
      V6Debate.start(c.s, { source:'probe' });
      const da = a.s.v6Debate.activeDebate, db = b.s.v6Debate.activeDebate, dc = c.s.v6Debate.activeDebate;
      const ev = da.evidence;
      const sources = [...new Set(ev.map(e => e.source))];
      const resumed = V6Debate.start(a.s, { source:'probe' });
      const plain = make('deb-plain', false);
      V6Debate.start(plain.s, { source:'probe' });
      const pev = plain.s.v6Debate.activeDebate.evidence;
      return {
        fresh,
        ok:st.ok, active:st.active,
        topic:!!(da.topic && da.topic.id && da.topic.title && da.topic.positions.length === 3 && da.topic.arguments.length === 3 && da.topic.audience),
        opponent:!!(da.opponent && da.opponent.name && da.opponent.school && da.opponent.belief && da.opponent.interest.length),
        audience:!!(da.audience && da.audience.name && da.audience.care.length && typeof da.audience.mood === 'number'),
        evidence:ev.length, sources,
        evidenceShape:ev.every(e => e.id && e.kind && e.label && e.detail && e.truth >= 0.78 && e.truth <= 0.93 && e.source && Array.isArray(e.fit) && e.fit.length),
        round0:da.currentRound === 0 && da.rounds.length === 0 && da.resolved === false,
        same:JSON.stringify([da.topic.id, da.opponent.name, da.evidence.map(e => e.id)]) === JSON.stringify([db.topic.id, db.opponent.name, db.evidence.map(e => e.id)]),
        diff:da.topic.id !== dc.topic.id || da.opponent.name !== dc.opponent.name || JSON.stringify(da.evidence.map(e => e.id)) !== JSON.stringify(dc.evidence.map(e => e.id)),
        resumed:resumed.resumed === true && resumed.debate.id === da.id,
        fallbackEvidence:pev.length >= 1 && pev.every(e => e.source),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(a.s.v6Debate))) === JSON.stringify(a.s.v6Debate)
      };
    });
    assert(res.fresh.school === '未定' && res.fresh.insights === 0 && res.fresh.record === '{"wins":0,"losses":0,"draws":0,"total":0}' && res.fresh.active === null && res.fresh.history === 0, '初始 v6Debate 字段完整且全为空档');
    assert(res.ok && res.active && res.topic && res.opponent && res.audience, '论剑包含三立场、三论点、听众与有信念的对手');
    assert(res.evidence >= 3 && res.evidenceShape, `证据来自真实经历并带真实度：${res.evidence} 条`);
    assert(['命途手札', '因果回响', '人间故人', '功法理解'].every(x => res.sources.includes(x)), '证据来源覆盖命途手札、因果、故人与功法理解', res.sources);
    assert(res.round0 && res.resumed, '从第 0 轮开始，中途重开恢复同一场论剑');
    assert(res.same && res.diff && res.jsonOk, '同 seed 论题/对手/证据可复现，不同 seed 有变化，状态为纯 JSON');
    assert(res.fallbackEvidence, '没有亲历记录时仍能从脚下见闻取出真实证据');
  }

  console.log('\n[2] 三轮提交、输入校验、三轮回看、推进 1 月与重复提交拒绝');
  {
    const res = await page.evaluate(() => {
      const original = state;
      const s = JSON.parse(JSON.stringify(original));
      s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.heartDemon = 10;
      s.v6Life = { seed:'deb-flow-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('deb-flow-a', 1) };
      s.v34 = Object.assign({ insight:0 }, s.v34 || {});
      s.standing = {};
      s.v55Story = V55Story.ensureStory(s);
      s.v55Story.pending = []; s.v55Story.scheduled = []; s.v55Story.causal = {}; s.v55Story.echoed = {};
      s.mingTu = s.mingTu || {};
      s.mingTu.book = [{ title:'旧事一', choice:'我选了留下', summary:'一段真实经历' }];
      s.npcs = [{ id:'npc_a', name:'故人甲', alive:true, favor:30, storyKey:'x' }];
      s.techniques = ['sword_basic'];
      delete s.v6Debate;
      state = s;
      const st = V6Debate.start(s, { source:'probe' });
      const d = s.v6Debate.activeDebate;
      const bad0 = V6Debate.submit(s, {});
      const bad1 = V6Debate.submit(s, { stance:0 });
      const bad2 = V6Debate.submit(s, { stance:0, argument:0, evidence:'nope' });
      const eid = d.evidence[0].id;
      const r1 = V6Debate.submit(s, { stance:0, argument:0, evidence:eid });
      const r2 = V6Debate.submit(s, { stance:0, argument:0, evidence:eid });
      const r3 = V6Debate.submit(s, { stance:0, argument:0, evidence:eid });
      const after = V6Debate.submit(s, { stance:0, argument:0, evidence:eid });
      const row = d.rounds[0];
      const summary = s.v6Debate.history[0];
      const echoRow = s.v55Story.scheduled.find(x => x.eventId === 'v55_causal_echo' && x.meta && x.meta.causalKey === 'v6_debate_' + d.id);
      state = original;
      return {
        bad:[bad0.ok, bad1.ok, bad2.ok],
        rounds:[r1.done, r2.done, r3.done], r3ok:r3.ok,
        roundCount:d.rounds.length, currentRound:d.currentRound,
        rowShape:!!(row && row.round === 1 && row.stanceLabel && row.argumentLabel && row.argumentClaim && row.evidenceLabel && row.evidenceDetail && row.evidenceSource && typeof row.score === 'number' && row.opponentResponse && row.result),
        response:row && row.opponentResponse.length,
        resolved:d.resolved, result:d.result, text:d.text, gains:d.gains.length, costs:d.costs.length,
        hist:s.v6Debate.history.length, record:s.v6Debate.record, insights:s.v6Debate.insights.length,
        summaryRounds:summary && summary.rounds && summary.rounds.length,
        summaryShape:summary && summary.rounds.every(r => r.round && r.stance && r.argument && r.evidence && typeof r.score === 'number' && r.result && r.response),
        afterOk:after.ok, month:s.worldMonths - 30,
        insight:s.v34.insight, echoWait:echoRow ? echoRow.atMonth - s.worldMonths : -1,
        causal:!!s.v55Story.causal['v6_debate_' + d.id]
      };
    });
    assert(res.bad.every(x => x === false), '缺少立场、论点或有效证据时拒绝提交');
    assert(res.rounds.join(',') === 'false,false,true' && res.r3ok && res.roundCount === 3 && res.currentRound === 3, '三轮提交后结束，回看保留三轮');
    assert(res.rowShape && res.response > 10, '每轮记录立场、论点、证据、评分与对手回应');
    assert(res.resolved && ['win', 'draw', 'loss'].includes(res.result) && res.text && res.gains > 0 && res.costs > 0, '论剑结束给出胜/和/负结果、正文、所得与代价');
    assert(res.hist === 1 && res.insights === 1 && res.record.total === 1 && (res.record.wins + res.record.draws + res.record.losses) === 1, '旧录与思想所得落账，记录累计一致');
    assert(res.summaryRounds === 3 && res.summaryShape, '旧录保留三轮摘要，可回看每轮立场、论点、证据与回应');
    assert(res.afterOk === false, '论剑结束后重复提交被拒绝');
    assert(res.month === 1, `论剑推进 1 个月：${res.month}`);
    assert(res.causal && res.echoWait >= 3 && res.echoWait <= 8, `论剑结果排入 3—8 月回响：${res.echoWait} 月`);
  }

  console.log('\n[3] 立场与论点匹配分数更高，境界不直接碾压');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.heartDemon = 0;
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        s.mingTu = s.mingTu || {};
        s.mingTu.book = [{ title:'旧事一', choice:'我选了留下', summary:'一段真实经历' }];
        s.npcs = []; s.techniques = [];
        delete s.v6Debate;
        return s;
      };
      let matchedWins = 0;
      const samples = [];
      for(let i = 0; i < 6; i++){
        const a = make('deb-score-' + i), b = make('deb-score-' + i);
        V6Debate.start(a, { source:'probe' }); V6Debate.start(b, { source:'probe' });
        const da = a.v6Debate.activeDebate, db = b.v6Debate.activeDebate;
        const ra = V6Debate.submit(a, { stance:0, argument:0, evidence:da.evidence[0].id }).round;
        const rb = V6Debate.submit(b, { stance:1, argument:0, evidence:db.evidence[0].id }).round;
        if(ra.score > rb.score) matchedWins++;
        samples.push({ a:ra.score, b:rb.score, ac:ra.consistency, bc:rb.consistency });
      }
      const c = make('deb-realm'), d = make('deb-realm');
      c.realm = 0; c.layer = 1; c.cultivation = 0; c.v34 = Object.assign({}, c.v34 || {}, { insight:0, realm:0, cultivation:0 });
      d.realm = 9; d.layer = 9; d.cultivation = 99999; d.v34 = Object.assign({}, d.v34 || {}, { insight:80, realm:9, cultivation:99999 });
      V6Debate.start(c, { source:'probe' }); V6Debate.start(d, { source:'probe' });
      const rc = V6Debate.submit(c, { stance:0, argument:0, evidence:c.v6Debate.activeDebate.evidence[0].id }).round;
      const rd = V6Debate.submit(d, { stance:0, argument:0, evidence:d.v6Debate.activeDebate.evidence[0].id }).round;
      return { matchedWins, samples, realmSame:rc.score === rd.score, rc:rc.score, rd:rd.score, cCons:rc.consistency, dCons:rd.consistency };
    });
    assert(res.matchedWins === 6, '立场与论点一致时评分高于立场错位', res.samples);
    assert(res.samples.every(x => x.ac === 100 && x.bc < 100), '一致性项真实参与评分（一致 100，错位 28）', res.samples);
    assert(res.realmSame && res.rc === res.rd, `境界与修为变化不影响同一轮评分（${res.rc} vs ${res.rd}）`);
  }

  console.log('\n[4] 胜、和、负三种结局均有结果与后果');
  {
    const res = await page.evaluate(() => {
      const original = state;
      const base = JSON.parse(JSON.stringify(original));
      const make = (seed, hd) => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.heartDemon = hd;
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        s.v34 = Object.assign({}, s.v34 || {}, { insight:0 });
        s.standing = { righteous:0 };
        s.mingTu = s.mingTu || {};
        s.mingTu.book = [{ title:'旧事一', choice:'我选了留下', summary:'一段真实经历' }];
        s.npcs = []; s.techniques = [];
        delete s.v6Debate;
        return s;
      };
      const run = (seed, hd, pick) => {
        const s = make(seed, hd);
        const control = JSON.parse(JSON.stringify(s));
        state = control;
        V3.advanceWorldTime(1, '对照月度推进', { deferSave:true, checkLifespan:false });
        const baselineHeart = control.heartDemon;
        state = s;
        V6Debate.start(s, { source:'probe' });
        const d = s.v6Debate.activeDebate;
        for(let r = 0; r < 3; r++){
          const p = pick(r, d);
          V6Debate.submit(s, { stance:p.stance, argument:p.argument, evidence:p.ev });
        }
        const out = {
          seed, result:d.result, gains:d.gains.slice(), costs:d.costs.slice(), text:d.text,
          school:s.v6Debate.school, schoolAfter:d.school,
          insight:s.v34.insight, heart:s.heartDemon, heartDelta:s.heartDemon - baselineHeart, righteous:s.standing.righteous,
          record:JSON.parse(JSON.stringify(s.v6Debate.record)),
          hist:s.v6Debate.history.length, rounds:d.rounds.map(x => x.result), avg:Math.round(d.totalScore / 3 * 100)
        };
        state = original;
        return out;
      };
      let win = null, draw = null, loss = null;
      for(let i = 0; i < 60 && !win; i++){
        const out = run('deb-out-win-' + i, 10, (r, d) => ({ stance:0, argument:0, ev:d.evidence[0].id }));
        if(out.result === 'win') win = out;
      }
      for(let i = 0; i < 60 && !draw; i++){
        const out = run('deb-out-draw-' + i, 85, (r, d) => ({ stance:0, argument:1, ev:d.evidence[0].id }));
        if(out.result === 'draw') draw = out;
      }
      for(let i = 0; i < 80 && !loss; i++){
        const out = run('deb-out-loss-' + i, 85, (r, d) => ({ stance:r % 3, argument:(r + 1) % 3, ev:d.evidence[d.evidence.length - 1].id }));
        if(out.result === 'loss') loss = out;
      }
      return { win, draw, loss };
    });
    const { win, draw, loss } = res;
    assert(win && win.gains.length > 0 && win.costs.length > 0 && win.text && win.insight === 2 && win.heartDelta === -1 && win.righteous === 4 && win.record.wins === 1, '胜局：悟性 +2、心魔 -1、名望 +4，并留下对手记恨的代价', win);
    assert(draw && draw.gains.length > 0 && draw.costs.length > 0 && draw.text && draw.insight === 1 && draw.heartDelta === 0 && draw.record.draws === 1 && draw.schoolAfter !== '未定', '和局：悟性 +1，留下可再谈的缘分，也有未定道统的代价', draw);
    assert(loss && loss.gains.length > 0 && loss.costs.length > 0 && loss.text && loss.insight === 1 && loss.heartDelta === 3 && loss.righteous === -2 && loss.record.losses === 1, '负局：留下思想岔路与悟性 +1，同时心魔 +3、名望 -2', loss);
    assert([win, draw, loss].every(x => x.hist === 1 && x.rounds.length === 3), '胜、和、负都写入旧录并保留三轮回看');
  }

  console.log('\n[5] 上限、旧档兼容与确定性约束');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 5; s.ageMonths = 300;
      delete s.v6Debate; delete s.v6Discovery;
      const panel = V6Debate.panelHtml(s);
      const notFound = V6Discovery.isFound(s, 'debate');
      const d = V6Debate.ensure(s);
      d.history = Array.from({ length:25 }, (_, i) => ({ id:'h' + i, title:'旧论' }));
      d.insights = Array.from({ length:16 }, (_, i) => ({ id:'i' + i, title:'所得' }));
      V6Debate.ensure(s);
      const partial = JSON.parse(JSON.stringify(state));
      partial.created = true; partial.worldMonths = 7; partial.ageMonths = 300;
      partial.v6Debate = { school:'问心书院', record:{ wins:2 }, history:[{ id:'old' }] };
      const pd = V6Debate.ensure(partial);
      return {
        notFound, panel, hist:d.history.length, insights:d.insights.length,
        partialSchool:pd.school, partialRecord:pd.record, partialHist:pd.history.length,
        partialInsights:pd.insights.length, partialActive:pd.activeDebate,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(pd))) === JSON.stringify(pd)
      };
    });
    assert(res.notFound === false && res.panel === '', '未发现论剑时面板为空，不渲染占位');
    assert(res.hist === 20 && res.insights === 12, '论剑旧录最多 20 场，思想所得最多 12 条');
    assert(res.partialSchool === '问心书院' && res.partialRecord.wins === 2 && res.partialRecord.losses === 0 && res.partialRecord.draws === 0 && res.partialRecord.total === 0 && res.partialHist === 1 && res.partialInsights === 0 && res.partialActive === null && res.jsonOk, '旧档残缺 v6Debate 保留道统与胜场，补齐其余字段');
  }

  console.log('\n[6] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v6_debate.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v6_debate.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `论剑专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
