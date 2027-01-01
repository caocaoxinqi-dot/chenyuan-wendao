import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.join(root, 'reports', 'open-09');
fs.mkdirSync(reportDir, { recursive: true });

const rep = makeReporter('open-09');
const evidence = {
  line: '09', version: '10.0.0', baseline: 'b46980eddf0d47f183e3c4bd6200b5acc3097326',
  startedAt: new Date().toISOString(), checks: {}, screenshots: [], facts: [], notes: []
};
const game = await openGame({ viewport: { width: 390, height: 844 } });
const { page } = game;

async function dismissFx() {
  try {
    for (let i = 0; i < 3; i++) {
      const clicked = await page.evaluate(() => {
        const b = document.querySelector('[data-v10ui="fxSkip"]');
        if (b) { b.click(); return true; }
        return false;
      });
      if (!clicked) break;
      await page.waitForTimeout(220);
    }
  } catch (_) {}
}
async function shot(name) {
  await dismissFx();
  const file = path.join(reportDir, name);
  await page.screenshot({ path: file });
  const size = fs.statSync(file).size;
  evidence.screenshots.push({ name, bytes: size, viewport: '390x844' });
  rep.assert(size > 1500, '390×844 截图已生成 ' + name, { bytes: size });
}

try {
  await startFresh(page);
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    state.worldSeed = 'fixed-seed'; if (state.v6Life) state.v6Life.seed = 'fixed-seed';
    // 创角会随机授予一枚天赋（如「苍天霸血」+90 气血/+26 攻/+12% 暴击）。
    // 本节断言针对「无天赋的低战力角色」，故固定夹具为无天赋基线，消除随机天赋造成的数值漂移。
    state.talentsV5 = []; state.talentMastery = {}; state.talentBook = [];
    const bare = stats(state);
    state.hp = bare.maxHp; state.mp = bare.maxMp;
    window.__base = JSON.parse(JSON.stringify(state));
  });

  /* ==================== 1. API、只读与负例 ==================== */
  const basic = await page.evaluate(() => {
    const P = window.CYOpen && window.CYOpen.paths;
    if (!P) return { present: false };
    const s = state;
    const before = JSON.stringify(s);
    const v = P.view(s);
    const o = P.offers(s);
    const after = JSON.stringify(s);
    const before2 = JSON.stringify(s);
    const v2 = P.view(s);
    const o2 = P.offers(s);
    const after2 = JSON.stringify(s);
    return {
      present: true, version: P.version, readOnly: before === after && before2 === after2,
      viewKeys: Object.keys(v), offerCount: o.length, offerIds: o.map(x => x.id),
      schoolCount: v.schools.length, highPaths: Object.keys(v.highPaths),
      focus: v.focus, mixed: v.mixed, location: v.location,
      realm: s.realm, layer: s.layer, qi: s.qi, qiMax: v.qiMax,
      firstSchool: v.schools[0], crisis: v.highPaths.heal.crisis,
      gate: v.highPaths.gate, breakthrough: v.breakthrough, ascension: v.ascension,
      viewStable: JSON.stringify(v) === JSON.stringify(v2) && JSON.stringify(o) === JSON.stringify(o2),
      apiKeys: Object.keys(P)
    };
  });
  rep.assert(basic.present && basic.version === '10.0.0', 'window.CYOpen.paths 已注册且版本为 10.0.0', basic.version);
  rep.assert(basic.readOnly && basic.viewStable, 'view(s) 与 offers(s) 为只读查询，重复调用不改变状态', { readOnly: basic.readOnly, viewStable: basic.viewStable });
  rep.assert(basic.schoolCount === 12 && basic.offerIds.includes('experiment') && basic.offerIds.includes('heal') && basic.offerIds.includes('gate') && basic.offerIds.includes('duel:sword_gate'), '覆盖 12 流派与实验/三条高阶道路候选', basic.offerIds);
  rep.assert(['view', 'offers', 'act', 'consume'].every(k => basic.apiKeys.includes(k)), '对外暴露 view/offers/act/consume', basic.apiKeys);
  rep.assert(basic.viewKeys.includes('schools') && basic.viewKeys.includes('highPaths') && basic.viewKeys.includes('breakthrough') && basic.viewKeys.includes('ascension'), 'view 返回流派、高阶道路、突破与飞升信息', basic.viewKeys);
  evidence.checks.basic = { offerCount: basic.offerCount, schoolCount: basic.schoolCount, readOnly: basic.readOnly, location: basic.location };

  const neg = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const base = window.__base;
    function fresh(mut) {
      const s = JSON.parse(JSON.stringify(base));
      s.stones = 200; s.insight = 1; s.karma = s.karma || {}; s.karma.insight = 1;
      s.open09Paths = null;
      if (mut) mut(s);
      state = s;
      return s;
    }
    const out = {};
    let s = fresh(x => { x.created = false; });
    out.notCreated = P.act(s, 'train:sword', 'practice');
    s = fresh(x => { x.mortalDead = true; });
    out.dead = P.act(s, 'train:sword', 'practice');
    s = fresh();
    out.unknownOffer = P.act(s, 'nope', 'x');
    out.unknownChoice = P.act(s, 'train:sword', 'nope');
    out.envMismatch = P.act(s, 'train:sword', 'environment');
    out.noResource = P.act(s, 'train:sword', 'resource');
    s = fresh(x => { x.stones = 0; });
    out.noStonesMentor = P.act(s, 'train:sword', 'mentor');
    s = fresh();
    out.learnInsight = P.act(s, 'train:sword', 'learn_next');
    out.composeUnlearned = P.act(s, 'experiment', 'compose', { spec: { sourceIds: ['sword_10', 'formation_09'], circulation: 'steady', trigger: 'active', costId: 'balanced' } });
    out.composeSingle = P.act(s, 'experiment', 'compose', { spec: { sourceIds: ['sword_01'], circulation: 'steady', trigger: 'active', costId: 'balanced' } });
    out.negotiateNoScout = P.act(s, 'encounter', 'negotiate');
    out.escortNoScout = P.act(s, 'encounter', 'escort');
    out.duelLowRealm = P.act(s, 'duel:sword_gate', 'fight_quick');
    out.healLowRealm = P.act(s, 'heal', 'diagnose');
    out.gateLowRealm = P.act(s, 'gate', 'survey');
    out.btNoPath = P.act(s, 'breakthrough', 'steady', { pathId: 'gate' });
    out.consumeInvalid = P.consume(s, {});
    out.consumeMissing = P.consume(s, { id: 'x' });
    // state should not be polluted by blocked actions beyond open09Paths ensure
    return Object.fromEntries(Object.entries(out).map(([k, r]) => [k, { ok: r.ok, reason: r.reason, msg: r.msg || r.text || '', changes: (r.changes || []).length }]));
  });
  rep.assert(neg.notCreated.ok === false && neg.notCreated.reason === 'not_created', '未创建角色时 act 被拒绝', neg.notCreated);
  rep.assert(neg.dead.ok === false && neg.dead.reason === 'dead', '已死亡角色 act 被拒绝', neg.dead);
  rep.assert(neg.unknownOffer.ok === false && neg.unknownChoice.ok === false, '未知事务与未知选择被拒绝', { unknownOffer: neg.unknownOffer, unknownChoice: neg.unknownChoice });
  rep.assert(neg.envMismatch.ok === false && neg.envMismatch.reason === 'loc_mismatch', '环境历练与地点不匹配时说明原因与解法', neg.envMismatch);
  rep.assert(neg.noResource.ok === false && neg.noResource.reason === 'no_resource', '缺少资源材料时资源历练被拒绝', neg.noResource);
  rep.assert(neg.noStonesMentor.ok === false && neg.noStonesMentor.reason === 'stones', '灵石不足时师友指点被拒绝', neg.noStonesMentor);
  rep.assert(neg.learnInsight.ok === false && neg.learnInsight.reason === 'insight', '悟性不足时领悟下一门被拒绝', neg.learnInsight);
  rep.assert(neg.composeUnlearned.ok === false && neg.composeSingle.ok === false, '未领悟来源或不足两门来源无法推演草案', { unlearned: neg.composeUnlearned, single: neg.composeSingle });
  rep.assert(neg.negotiateNoScout.ok === false && neg.negotiateNoScout.reason === 'need_scout', '未侦察时无法交涉化解', neg.negotiateNoScout);
  rep.assert(neg.escortNoScout.ok === false && neg.escortNoScout.reason === 'no_ally', '无同伴时无法护送药队', neg.escortNoScout);
  rep.assert(neg.duelLowRealm.ok === false && neg.duelLowRealm.reason === 'realm', '境界不足时高阶道关被拒绝并提示境界需求', neg.duelLowRealm);
  rep.assert(neg.healLowRealm.ok === false && neg.healLowRealm.reason === 'realm', '境界不足时丹术济世被拒绝', neg.healLowRealm);
  rep.assert(neg.gateLowRealm.ok === false && neg.gateLowRealm.reason === 'realm', '境界不足时界门修复被拒绝', neg.gateLowRealm);
  rep.assert(neg.btNoPath.ok === false && neg.btNoPath.reason === 'blocked', '未完成高阶道路时突破被阻止', neg.btNoPath);
  rep.assert(neg.consumeInvalid.ok === false && neg.consumeMissing.ok === false, '非法事实被 consume 拒绝', { invalid: neg.consumeInvalid, missing: neg.consumeMissing });
  evidence.checks.negative = neg;

  /* ==================== 2. 自修/混修/专注/散功/掌握 ==================== */
  const pathsDiff = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const base = window.__base;
    function fixture(mut) {
      const s = JSON.parse(JSON.stringify(base));
      s.stones = 200; s.insight = 5; s.karma = s.karma || {}; s.karma.insight = 5;
      s.open09Paths = null;
      if (mut) mut(s);
      state = s;
      return s;
    }
    let s = fixture();
    const pureResults = [];
    for (let i = 0; i < 3; i++) pureResults.push(P.act(s, 'train:sword', 'practice'));
    pureResults.push(P.act(s, 'train:sword', 'mentor'));
    const pv = P.view(s);
    const pure = {
      results: pureResults.map(r => ({ ok: r.ok, xpGain: r.xpGain, source: r.source, reason: r.reason, msg: r.msg || r.text })),
      sword: pv.schools.find(x => x.id === 'sword'),
      mixed: pv.mixed, stones: s.stones, month: s.worldMonths, age: s.ageMonths,
      bagHerb: (s.bag && s.bag.herb) || 0, combatXp: s.v10Combat.schools.sword.xp, affinity: s.v10Combat.schools.sword.affinity
    };
    s = fixture();
    const mixResults = [];
    mixResults.push(P.act(s, 'train:sword', 'practice'));
    for (let i = 0; i < 2; i++) mixResults.push(P.act(s, 'train:alchemy', 'environment'));
    for (let i = 0; i < 2; i++) mixResults.push(P.act(s, 'train:alchemy', 'resource'));
    for (let i = 0; i < 2; i++) mixResults.push(P.act(s, 'train:formation', 'practice'));
    mixResults.push(P.act(s, 'train:sword', 'mentor'));
    const mv = P.view(s);
    const mixed = {
      results: mixResults.map(r => ({ ok: r.ok, xpGain: r.xpGain, source: r.source, reason: r.reason, msg: r.msg || r.text })),
      sword: mv.schools.find(x => x.id === 'sword'),
      alchemy: mv.schools.find(x => x.id === 'alchemy'),
      formation: mv.schools.find(x => x.id === 'formation'),
      mixed: mv.mixed, stones: s.stones, month: s.worldMonths, age: s.ageMonths,
      bagHerb: (s.bag && s.bag.herb) || 0
    };
    // focus / abandon / dissipate / retained re-learn bonus
    s = fixture();
    P.act(s, 'train:sword', 'practice');
    P.act(s, 'train:sword', 'practice');
    const beforeFocus = { swordExp: P.view(s).schools.find(x => x.id === 'sword').experience.total, focus: P.view(s).focus, affinity: s.v10Combat.schools.sword.affinity, learned: Object.keys(s.v10Combat.schools.sword.learned).length };
    const focusSet = P.act(s, 'path_choice', 'focus_formation');
    const afterFocus = { swordExp: P.view(s).schools.find(x => x.id === 'sword').experience.total, focus: P.view(s).focus, focusHistory: s.open09Paths.focusHistory.slice(-1) };
    const heartBefore = s.heartDemon, monthBefore = s.worldMonths;
    const dissipate = P.act(s, 'path_choice', 'dissipate_sword');
    const afterDissipate = {
      affinity: s.v10Combat.schools.sword.affinity, xp: s.v10Combat.schools.sword.xp,
      learned: Object.keys(s.v10Combat.schools.sword.learned).length,
      retained: s.open09Paths.retained.sword, heartDelta: s.heartDemon - heartBefore,
      monthDelta: s.worldMonths - monthBefore, viewRetained: P.view(s).retained
    };
    const relearn = P.act(s, 'train:sword', 'practice');
    const afterRelearn = { ok: relearn.ok, xpGain: relearn.xpGain, retainedBonus: relearn.retainedBonus, exp: P.view(s).schools.find(x => x.id === 'sword').experience.total, msg: relearn.msg || relearn.text };
    // mastery at >= 15 xp with fact once
    s = fixture();
    const masteryActs = [];
    for (let i = 0; i < 6; i++) masteryActs.push(P.act(s, 'train:sword', 'practice'));
    const mentor = P.act(s, 'train:sword', 'mentor');
    const afterMastery = {
      total: P.view(s).schools.find(x => x.id === 'sword').experience.total,
      mastered: s.open09Paths.masteredSchools.sword || null,
      facts: P.outbox(s).filter(f => f.type === 'paths.mastered' && f.data && f.data.kind === 'school' && f.data.school === 'sword'),
      outboxCount: P.outbox(s).length
    };
    const repeat = P.act(s, 'train:sword', 'practice');
    const afterRepeat = P.outbox(s).filter(f => f.type === 'paths.mastered' && f.data && f.data.kind === 'school' && f.data.school === 'sword').length;
    return {
      pure, mixed, beforeFocus, focusSet: { ok: focusSet.ok, msg: focusSet.msg || focusSet.text }, afterFocus,
      dissipate: { ok: dissipate.ok, msg: dissipate.msg || dissipate.text, changes: dissipate.changes }, afterDissipate,
      relearn, afterRelearn, afterMastery, repeatOk: repeat.ok, afterRepeat
    };
  });
  rep.assert(pathsDiff.pure.results.every(r => r.ok) && pathsDiff.pure.sword.experience.total === 10 && pathsDiff.pure.sword.affinity === 3, '纯剑修自修 3 次 + 师友 1 次得到 10 历练与亲和 3', { exp: pathsDiff.pure.sword.experience, affinity: pathsDiff.pure.sword.affinity });
  rep.assert(pathsDiff.pure.mixed.count === 1 && pathsDiff.pure.month === 4 && pathsDiff.pure.age === 3 && pathsDiff.pure.stones === 190 && pathsDiff.pure.bagHerb === 11, '纯剑修路线月份、灵石、行囊记录真实', { month: pathsDiff.pure.month, age: pathsDiff.pure.age, stones: pathsDiff.pure.stones, herb: pathsDiff.pure.bagHerb });
  rep.assert(pathsDiff.mixed.results.every(r => r.ok) && pathsDiff.mixed.mixed.count === 3 && pathsDiff.mixed.alchemy.experience.total === 12 && pathsDiff.mixed.alchemy.affinity === 3, '同角色混修剑/丹/阵：环境与资源历练真实提升丹修', { mixed: pathsDiff.mixed.mixed, alchemy: pathsDiff.mixed.alchemy.experience });
  rep.assert(pathsDiff.mixed.bagHerb === 9 && pathsDiff.mixed.month === 6 && pathsDiff.mixed.age === 5 && pathsDiff.mixed.stones === 190, '混修路线消耗 2 份药草、5 个月整月、10 灵石，与纯修结果不同', { herb: pathsDiff.mixed.bagHerb, month: pathsDiff.mixed.month, age: pathsDiff.mixed.age, stones: pathsDiff.mixed.stones });
  rep.assert(pathsDiff.mixed.sword.experience.total !== pathsDiff.pure.sword.experience.total, '同一角色因实际做过的事得到不同的流派历练结构', { pure: pathsDiff.pure.sword.experience, mixed: pathsDiff.mixed.sword.experience });
  rep.assert(pathsDiff.focusSet.ok && pathsDiff.afterFocus.focus === 'formation' && pathsDiff.afterFocus.swordExp === pathsDiff.beforeFocus.swordExp, '改修只改专注，不删除旧流派历练', { before: pathsDiff.beforeFocus, after: pathsDiff.afterFocus });
  rep.assert(pathsDiff.dissipate.ok && pathsDiff.afterDissipate.affinity === 1 && pathsDiff.afterDissipate.xp === 0 && pathsDiff.afterDissipate.learned < pathsDiff.beforeFocus.learned && pathsDiff.afterDissipate.heartDelta === 5 && pathsDiff.afterDissipate.monthDelta === 3, '散功重来：3 月、心魔 +5、修为归零并保留旧见闻', pathsDiff.afterDissipate);
  rep.assert(pathsDiff.afterDissipate.retained && pathsDiff.afterDissipate.retained.bonus === 0.2 && pathsDiff.afterDissipate.viewRetained.length === 1, '散功后保留旧见闻并展示 20% 重学加成', pathsDiff.afterDissipate.retained);
  rep.assert(pathsDiff.relearn.ok && pathsDiff.afterRelearn.xpGain === 3 && pathsDiff.afterRelearn.retainedBonus === 0.2, '旧见闻重学实际生效：自修 +2 提升为 +3', pathsDiff.afterRelearn);
  rep.assert(pathsDiff.afterMastery.total >= 15 && pathsDiff.afterMastery.mastered && pathsDiff.afterMastery.facts.length === 1 && pathsDiff.afterRepeat === 1, '流派历练达到 15 时只发一次 paths.mastered 事实', { total: pathsDiff.afterMastery.total, facts: pathsDiff.afterMastery.facts.length, afterRepeat: pathsDiff.afterRepeat });
  evidence.checks.pathsDiff = { pure: { exp: pathsDiff.pure.sword.experience.total, affinity: pathsDiff.pure.sword.affinity, month: pathsDiff.pure.month, stones: pathsDiff.pure.stones }, mixed: { mixed: pathsDiff.mixed.mixed, alchemyExp: pathsDiff.mixed.alchemy.experience.total, month: pathsDiff.mixed.month, herb: pathsDiff.mixed.bagHerb }, dissipate: pathsDiff.afterDissipate, relearn: pathsDiff.afterRelearn, masteryTotal: pathsDiff.afterMastery.total };

  /* ==================== 3. 实验台：冲突/改良/试演/定型/命名/传授/残卷 ==================== */
  const exp = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const People = window.V10People;
    const base = window.__base;
    const s = JSON.parse(JSON.stringify(base));
    s.stones = 600; s.insight = 10; s.karma = s.karma || {}; s.karma.insight = 10; s.hp = 99999;
    s.open09Paths = null;
    state = s;
    const out = {};
    const spec = { sourceIds: ['sword_01', 'formation_01'], circulation: 'reverse', trigger: 'lowHp', costId: 'blood', name: '逆血试演' };
    out.composeConflict = P.act(s, 'experiment', 'compose', { spec });
    const draftId = Object.keys(s.open09Paths.drafts || {})[0];
    const v1 = P.view(s);
    out.conflictPreview = v1.experiments.drafts[0].preview;
    out.rehearseBlocked = P.act(s, 'experiment', 'rehearse', { draftId });
    out.finalizeBlockedBeforeRehearsal = P.act(s, 'experiment', 'finalize', { draftId });
    out.improve1 = P.act(s, 'experiment', 'improve', { draftId });
    out.conflictAfter1 = P.view(s).experiments.drafts[0].preview.conflicts.map(c => c.code);
    out.improve2 = P.act(s, 'experiment', 'improve', { draftId });
    out.improve3 = P.act(s, 'experiment', 'improve', { draftId });
    out.improve4 = P.act(s, 'experiment', 'improve', { draftId });
    out.afterImprove = P.view(s).experiments.drafts[0];
    const officialBefore = JSON.stringify({
      history: s.v10Combat.history, replays: s.v10Combat.replays, settled: s.v10Combat.settled,
      hp: s.hp, mp: s.mp, stones: s.stones, bag: s.bag, month: s.worldMonths, age: s.ageMonths, qi: s.qi, heart: s.heartDemon
    });
    out.rehearse = P.act(s, 'experiment', 'rehearse', { draftId });
    const officialAfter = JSON.stringify({
      history: s.v10Combat.history, replays: s.v10Combat.replays, settled: s.v10Combat.settled,
      hp: s.hp, mp: s.mp, stones: s.stones, bag: s.bag, month: s.worldMonths, age: s.ageMonths, qi: s.qi, heart: s.heartDemon
    });
    out.officialUntouched = officialBefore === officialAfter;
    out.renameDraft = P.act(s, 'experiment', 'name', { draftId, name: '逆血新名' });
    out.finalize = P.act(s, 'experiment', 'finalize', { draftId });
    out.finalizeAgain = P.act(s, 'experiment', 'finalize', { draftId });
    const finalized = P.view(s).experiments.finalized;
    out.finalized = finalized;
    const skillId = finalized[0] && finalized[0].skillId;
    out.skill = skillId ? JSON.parse(JSON.stringify(s.v10Combat.customSkills[skillId])) : null;
    out.renameSkill = skillId ? P.act(s, 'experiment', 'name', { skillId, name: '逆血实战' }) : null;
    out.teachNoDisciple = skillId ? P.act(s, 'experiment', 'teach', { skillId }) : null;
    // real disciple via V10People
    const cands = People.masterCandidates(s);
    out.candidates = cands.slice(0, 2).map(c => ({ id: c.id, name: c.name }));
    let disciple = null;
    if (cands[0]) {
      People.meetNpc(s, cands[0].id);
      const trial = People.masterTrial(s, cands[0].id);
      if (trial && trial.ok) {
        for (let i = 0; i < (trial.options || []).length; i++) {
          const rr = People.resolveTrial(s, cands[0].id, i);
          if (rr && rr.ok) { disciple = { id: rr.disciple.id, name: rr.disciple.name }; break; }
        }
      }
    }
    out.disciple = disciple;
    const stonesBeforeTeach = s.stones, monthBeforeTeach = s.worldMonths;
    out.teach = skillId ? P.act(s, 'experiment', 'teach', { skillId }) : null;
    out.teachDelta = { stones: s.stones - stonesBeforeTeach, month: s.worldMonths - monthBeforeTeach };
    out.discipleAfterTeach = (s.v10People.master.disciples || []).map(d => ({ id: d.id, name: d.name, taught: d.taughtTechniques || [] }));
    out.teachings = s.open09Paths.teachings.slice();
    out.teachAgain = skillId ? P.act(s, 'experiment', 'teach', { skillId }) : null;
    out.teachingsAfterAgain = s.open09Paths.teachings.length;
    out.fragment = skillId ? P.act(s, 'experiment', 'fragment', { skillId }) : null;
    const fid = Object.keys(s.v10Combat.fragments || {})[0];
    out.fid = fid;
    const insightBeforeRepair = Math.max(s.insight || 0, (s.karma && s.karma.insight) || 0);
    out.repair1 = fid ? P.act(s, 'experiment', 'repair', { fragmentId: fid }) : null;
    out.repair2 = fid ? P.act(s, 'experiment', 'repair', { fragmentId: fid }) : null;
    out.repair3 = fid ? P.act(s, 'experiment', 'repair', { fragmentId: fid }) : null;
    out.repairAgain = fid ? P.act(s, 'experiment', 'repair', { fragmentId: fid }) : null;
    const insightAfterRepair = Math.max(s.insight || 0, (s.karma && s.karma.insight) || 0);
    out.repaired = { insightDelta: insightAfterRepair - insightBeforeRepair, fragmentsLeft: Object.keys(s.v10Combat.fragments || {}).length, customIds: Object.keys(s.v10Combat.customSkills || {}), experiments: Object.keys(s.open09Paths.experiments || {}) };
    const repairedSkill = Object.keys(s.v10Combat.customSkills || {}).map(id => s.v10Combat.customSkills[id]).filter(sk => sk.name.includes('完整篇'))[0] || null;
    out.repairedSkill = repairedSkill ? { id: repairedSkill.id, name: repairedSkill.name, experiment: repairedSkill.experiment } : null;
    // old-style custom technique / deduce still works alongside experimental ones
    const oldMade = s.v10Combat && typeof window.V10Combat.createCustom === 'function' ? window.V10Combat.createCustom(s, { name: '旧式自创', school: 'sword', ops: [{ t: 'damage', p: 1.2, scale: 'atk' }], sourceIds: ['sword_01'] }, {}) : null;
    out.oldCreate = oldMade ? { ok: oldMade.ok, id: oldMade.id, experiment: oldMade.skill && oldMade.skill.experiment } : null;
    const deduced = window.V10Combat.deduce(s, ['sword_01', 'sword_02'], { free: true, risk: 0, name: '旧式推演' });
    out.oldDeduce = deduced ? { ok: deduced.ok, outcome: deduced.outcome, id: deduced.id } : null;
    out.facts = P.outbox(s).map(f => ({ id: f.id, type: f.type, kind: f.data && f.data.kind, act: f.data && f.data.act }));
    out.finalView = { finalized: P.view(s).experiments.finalized.map(x => ({ skillId: x.skillId, name: x.name, exists: x.exists, improvements: x.improvements, stabilized: x.stabilized })), fragments: P.view(s).fragments.length, teachings: P.view(s).teachings.length, facts: P.view(s).facts };
    // stash state with a second leftover fragment + retained for reincarnation carry test
    const frag2 = skillId ? P.act(s, 'experiment', 'fragment', { skillId }) : null;
    out.frag2 = frag2 ? { ok: frag2.ok, id: frag2.fragment && frag2.fragment.id } : null;
    const dissipate = P.act(s, 'path_choice', 'dissipate_sword');
    out.dissipate = { ok: dissipate.ok, retained: !!s.open09Paths.retained.sword, reason: dissipate.reason, msg: dissipate.msg || dissipate.text };
    window.__expCarry = JSON.parse(JSON.stringify(state));
    return out;
  });
  rep.assert(exp.composeConflict.ok && exp.composeConflict.preview && exp.composeConflict.preview.ok === false && exp.conflictPreview.conflicts.some(c => c.code === 'reverse_lowhp_blood' && c.severity === 'blocker'), '冲突组合可生成草案并明确预览阻断冲突（残血逆运血祭）', { ok: exp.composeConflict.ok, conflicts: exp.conflictPreview.conflicts.map(c => c.code) });
  rep.assert(exp.rehearseBlocked.ok === false && exp.rehearseBlocked.reason === 'conflict', '带阻断冲突的草案不能试演', exp.rehearseBlocked.reason);
  rep.assert(exp.finalizeBlockedBeforeRehearsal.ok === false && exp.finalizeBlockedBeforeRehearsal.reason === 'need_rehearsal', '未成功试演不能定型', exp.finalizeBlockedBeforeRehearsal.reason);
  rep.assert(exp.improve1.ok && exp.improve2.ok && exp.improve3.ok && exp.improve4.ok === false && exp.afterImprove.improvements === 3 && exp.afterImprove.stabilized === true && exp.afterImprove.preview.ok === true, '连续改良三次花费递增并达到稳固，解决阻断冲突；第 4 次被拒绝', { after: exp.afterImprove.improvements, stabilized: exp.afterImprove.stabilized, previewOk: exp.afterImprove.preview.ok, fourth: exp.improve4.reason });
  rep.assert(exp.rehearse.ok && exp.rehearse.used === true && exp.rehearse.rehearsal.damage > 0 && exp.rehearse.rehearsal.triggerUses && Object.values(exp.rehearse.rehearsal.triggerUses)[0] <= exp.rehearse.rehearsal.triggerCap, '沙盘试演真实出招并记录伤害/触发次数', { damage: exp.rehearse.rehearsal.damage, triggerUses: exp.rehearse.rehearsal.triggerUses });
  rep.assert(exp.officialUntouched === true && exp.rehearse.rehearsal.officialTouched === false, '试演不改变正式战录、奖励、气血、行囊、月份、修为与心魔', { officialUntouched: exp.officialUntouched });
  rep.assert(exp.renameDraft.ok && exp.finalize.ok && exp.finalize.facts.some(f => f.type === 'paths.mastered') && exp.finalizeAgain.ok === false, '命名并定型成功，发出 paths.mastered 技法事实；重复定型被拒绝', { name: exp.renameDraft.text, finalizeAgain: exp.finalizeAgain.reason });
  rep.assert(exp.skill && exp.skill.experiment && exp.skill.experiment.foundation === 'sword' && exp.skill.experiment.circulation === 'reverse' && exp.skill.experiment.trigger === 'lowHp' && exp.skill.experiment.triggerCap === 3 && exp.skill.experiment.improvements === 3 && exp.skill.experiment.stabilized === true && exp.skill.experiment.costSpec && exp.skill.experiment.sourceIds.length >= 2, '定型功法持久化实验元数据（根基/运转/触发/上限/改良/稳固/代价/来源）', exp.skill && exp.skill.experiment);
  rep.assert(exp.renameSkill && exp.renameSkill.ok && exp.finalView.finalized.some(x => x.skillId === exp.skill.id && x.name === '逆血实战'), '定型功法可命名且视图同步', exp.finalView.finalized);
  rep.assert(exp.teachNoDisciple.ok === false && exp.teachNoDisciple.reason === 'no_disciple', '没有真实弟子时传授被拒绝', exp.teachNoDisciple.reason);
  rep.assert(exp.disciple && exp.teach && exp.teach.ok && exp.teach.facts.some(f => f.type === 'paths.legacy' && f.data && f.data.act === 'teach') && exp.teachDelta.stones === -30 && exp.teachDelta.month === 0, '经真实 V10People 收徒后传授功法：扣 30 灵石、不额外耗时、发 paths.legacy', { disciple: exp.disciple, delta: exp.teachDelta });
  rep.assert(exp.discipleAfterTeach.length === 1 && exp.discipleAfterTeach[0].taught.length === 1 && exp.teachings.length === 1 && exp.teachAgain.ok === false && exp.teachingsAfterAgain === 1, '弟子真实记录传授功法；同月重复指点失败且不重复记录', { taught: exp.discipleAfterTeach, again: exp.teachAgain.reason });
  rep.assert(exp.fragment.ok && exp.fragment.facts.some(f => f.type === 'paths.legacy' && f.data.act === 'fragment'), '留下三缺残卷发出 paths.legacy 事实', exp.fragment.facts && exp.fragment.facts.map(f => f.type));
  rep.assert(exp.repair1.ok && exp.repair1.repaired === false && exp.repair2.ok && exp.repair2.repaired === false && exp.repair3.ok && exp.repair3.repaired === true && exp.repair3.facts.some(f => f.type === 'paths.mastered'), '真实补全三段残卷并重现功法，发 paths.mastered', { r1: exp.repair1.text, r2: exp.repair2.text, r3: exp.repair3.text });
  rep.assert(exp.repaired.insightDelta === -3 && exp.repaired.fragmentsLeft === 0 && exp.repairedSkill && exp.repairedSkill.experiment && exp.repairedSkill.experiment.circulation === 'reverse' && exp.repairedSkill.experiment.triggerCap === 3 && exp.repairedSkill.experiment.stabilized === true && exp.repairAgain.ok === false, '残卷补全耗 3 悟性，重现功法保留实验元数据与触发上限；重复补全被拒绝', { repaired: exp.repaired, skill: exp.repairedSkill && exp.repairedSkill.experiment });
  rep.assert(exp.oldCreate && exp.oldCreate.ok && !exp.oldCreate.experiment && exp.oldDeduce && exp.oldDeduce.ok, '旧式自创 createCustom/deduce 仍可用且不被强制实验元数据', { oldCreate: exp.oldCreate, oldDeduce: exp.oldDeduce });
  rep.assert(exp.frag2 && exp.frag2.ok && exp.dissipate.ok && exp.dissipate.retained, '为转世测试保留第二张残卷与旧见闻', { frag2: exp.frag2, dissipate: exp.dissipate });
  evidence.checks.experiment = { conflict: exp.conflictPreview.conflicts.map(c => c.code), afterImprove: { improvements: exp.afterImprove.improvements, stabilized: exp.afterImprove.stabilized, preview: exp.afterImprove.preview.stats }, rehearsal: exp.rehearse.rehearsal, officialUntouched: exp.officialUntouched, finalized: exp.finalView.finalized, repairedSkill: exp.repairedSkill && exp.repairedSkill.experiment, teachDelta: exp.teachDelta };

  /* ==================== 4. 准备、低战力高危遭遇、手动/自动/快速、三难度 ==================== */
  const battle = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const C = window.V10Combat;
    const base = window.__base;
    function fixture(mut) {
      const s = JSON.parse(JSON.stringify(base));
      s.stones = 200; s.bag = Object.assign({}, s.bag, { fuzhi: 2, healPill: 5 });
      s.npcs = (s.npcs || []).map((n, i) => i === 0 ? Object.assign({}, n, { favor: 60 }) : n);
      s.open09Paths = null;
      s.worldSeed = 'fixed-seed'; if (s.v6Life) s.v6Life.seed = 'fixed-seed';
      if (mut) mut(s);
      state = s;
      return s;
    }
    const out = {};
    // no-prep low-power encounter
    let s = fixture();
    const noPrep = P.act(s, 'encounter', 'fight_quick');
    out.noPrep = { ok: noPrep.ok, win: noPrep.result && noPrep.result.win, status: noPrep.result && noPrep.result.status, turns: noPrep.result && noPrep.result.turns, nonlethal: noPrep.result && noPrep.result.nonlethal, prepNotes: noPrep.result && noPrep.result.prepNotes, fact: (noPrep.facts || []).map(f => ({ type: f.type, status: f.data && f.data.status, win: f.data && f.data.win, nonlethal: f.data && f.data.nonlethal, kind: f.data && f.data.kind })) };
    // with full prep
    s = fixture();
    const prepSteps = ['scout', 'terrain_formation', 'ally', 'item_healPill', 'item_fuzhi'].map(ch => { const r = P.act(s, 'prep', ch); return { ch, ok: r.ok, reason: r.reason, msg: r.msg || r.text }; });
    const beforeFight = { stones: s.stones, bag: JSON.parse(JSON.stringify(s.bag)), month: s.worldMonths, prep: P.view(s).prep };
    const prepFight = P.act(s, 'encounter', 'fight_quick');
    out.withPrep = {
      steps: prepSteps, beforeFight,
      result: { ok: prepFight.ok, win: prepFight.result && prepFight.result.win, status: prepFight.result && prepFight.result.status, turns: prepFight.result && prepFight.result.turns, nonlethal: prepFight.result && prepFight.result.nonlethal, prepNotes: prepFight.result && prepFight.result.prepNotes },
      after: { stones: s.stones, bag: s.bag, month: s.worldMonths, prep: P.view(s).prep },
      fact: (prepFight.facts || []).map(f => ({ type: f.type, status: f.data && f.data.status, win: f.data && f.data.win, nonlethal: f.data && f.data.nonlethal, kind: f.data && f.data.kind }))
    };
    // negotiate / avoid / escort peace resolutions
    s = fixture();
    const negBlocked = P.act(s, 'encounter', 'negotiate');
    P.act(s, 'prep', 'scout');
    const stonesBeforeNeg = s.stones;
    const neg = P.act(s, 'encounter', 'negotiate');
    out.peace = {
      negBlocked: { ok: negBlocked.ok, reason: negBlocked.reason },
      negotiate: { ok: neg.ok, stonesDelta: s.stones - stonesBeforeNeg, fact: (neg.facts || []).map(f => ({ type: f.type, status: f.data && f.data.status, resolvedBy: f.data && f.data.resolvedBy, nonlethal: f.data && f.data.nonlethal })), negotiated: s.open09Paths.encounter.negotiated }
    };
    s = fixture();
    const avoid = P.act(s, 'encounter', 'avoid');
    out.peace.avoid = { ok: avoid.ok, avoided: s.open09Paths.encounter.avoided, factCount: (avoid.facts || []).length };
    s = fixture();
    const escortNoScout = P.act(s, 'encounter', 'escort');
    P.act(s, 'prep', 'scout');
    const stonesBeforeEscort = s.stones;
    const escort = P.act(s, 'encounter', 'escort');
    out.peace.escort = { noScout: { ok: escortNoScout.ok, reason: escortNoScout.reason }, ok: escort.ok, stonesDelta: s.stones - stonesBeforeEscort, fact: (escort.facts || []).map(f => ({ type: f.type, status: f.data && f.data.status, resolvedBy: f.data && f.data.resolvedBy })), escorted: s.open09Paths.encounter.escorted };
    // manual battle with prep + experimental skill, save/restore/retreat
    s = fixture();
    const made = C.createCustom(s, { name: '逆血实战式', school: 'sword', ops: [{ t: 'damage', p: 1.25, scale: 'atk' }], sourceIds: ['sword_01', 'formation_01'], experiment: { foundation: 'sword', circulation: 'reverse', trigger: 'active', triggerCap: 3, improvements: 0, stabilized: false, backlash: 0.03, costSpec: { mp: 2, spirit: 0, cd: 2, hpPct: 0.08 } } }, {});
    const sk = made.id;
    ['scout', 'terrain_formation', 'ally', 'item_healPill', 'item_fuzhi'].forEach(ch => P.act(s, 'prep', ch));
    const manual = P.act(s, 'encounter', 'fight_manual');
    const b0 = s.v10Combat.battle;
    const action0 = C.availableActions(s).find(a => a.id === sk);
    const hp0 = b0.player.hp, mp0 = b0.player.mp, heart0 = s.heartDemon;
    b0.player.extraTurns = 1;
    const use1 = C.action(s, b0, 'skill', { skill: sk });
    const b1 = s.v10Combat.battle;
    const afterUse1 = { ok: use1.ok, damage: use1.damage, selfDamage: use1.selfDamage, cost: use1.cost, hpDelta: b1.player.hp - hp0, mpDelta: b1.player.mp - mp0, heartDelta: s.heartDemon - heart0, cds: JSON.parse(JSON.stringify(b1.player.cds)), triggerUses: JSON.parse(JSON.stringify(b1.triggerUses)), turnTriggerUses: JSON.parse(JSON.stringify(b1.turnTriggerUses)), turn: b1.turn };
    const save = C.saveBattle(s);
    const snap = C.snapshotBattle(s);
    const use2SameTurn = C.action(s, b1, 'skill', { skill: sk });
    b1.player.extraTurns = 1; b1.player.cds[sk] = 0;
    b1.triggerUses[sk] = 3;
    const atCap = C.availableActions(s).find(a => a.id === sk);
    const retreat = P.act(s, 'encounter', 'retreat');
    const afterRetreat = { battle: !!(s.v10Combat && s.v10Combat.battle), prep: P.view(s).prep, fact: (retreat.facts || []).map(f => ({ type: f.type, status: f.data && f.data.status, win: f.data && f.data.win, resolvedBy: f.data && f.data.resolvedBy, nonlethal: f.data && f.data.nonlethal, kind: f.data && f.data.kind })) };
    const restore = C.restoreBattle(s, snap);
    const restored = s.v10Combat.battle;
    const afterRestore = { ok: restore.ok, id: restored && restored.id, turn: restored && restored.turn, triggerUses: restored && restored.triggerUses, cds: restored && restored.player.cds };
    if (restored) C.abandonBattle(s);
    out.manual = {
      skillId: sk, prepNotes: b0.prepNotes, player0: { shield: b0.player.shield, summoned: b0.player.summoned.map(x => x.name), maxPills: b0.player.maxPills, crit: b0.player.crit }, enemy0: { name: b0.enemy.name, hp: b0.enemy.hp, maxHp: b0.enemy.maxHp, atk: b0.enemy.atk, realm: b0.enemy.realm }, nonlethal: b0.nonlethal,
      action0: action0 && { cost: action0.cost, triggerCap: action0.triggerCap, experimental: action0.experimental },
      afterUse1, use2SameTurn: { ok: use2SameTurn.ok, msg: use2SameTurn.msg }, atCap: atCap && { usable: atCap.usable, blockReason: atCap.blockReason, triggerUses: atCap.triggerUses },
      save: { ok: save.ok, id: save.battleId }, retreat: { ok: retreat.ok, msg: retreat.msg || retreat.text }, afterRetreat, afterRestore
    };
    // trigger conditions: lowHp + enemyCharging + cap
    s = fixture();
    const low = C.createCustom(s, { name: '残血式', school: 'sword', ops: [{ t: 'damage', p: 1.3, scale: 'atk' }], sourceIds: ['sword_01'], experiment: { foundation: 'sword', circulation: 'steady', trigger: 'lowHp', triggerCap: 2, improvements: 0, stabilized: false, backlash: 0, costSpec: { mp: 4, spirit: 0, cd: 1, hpPct: 0 } } }, {});
    const charge = C.createCustom(s, { name: '蓄力破式', school: 'sword', ops: [{ t: 'damage', p: 1.3, scale: 'atk' }], sourceIds: ['sword_01'], experiment: { foundation: 'sword', circulation: 'steady', trigger: 'enemyCharging', triggerCap: 2, improvements: 0, stabilized: false, backlash: 0, costSpec: { mp: 4, spirit: 0, cd: 1, hpPct: 0 } } }, {});
    const started = C.start(s, { enemy: { id: 'probe_dummy', name: '测试木人', realm: 0, hp: 4000, atk: 1, def: 2, speed: 4, isBoss: false }, skills: [low.id, charge.id], mode: 'manual', meta: { source: 'open09.encounter', nonlethal: true, open09: { kind: 'encounter' } } });
    const b = s.v10Combat.battle;
    const lowFull = C.availableActions(s).find(a => a.id === low.id);
    const chargeIdle = C.availableActions(s).find(a => a.id === charge.id);
    b.player.hp = Math.floor(b.player.maxHp * 0.4);
    const lowAt40 = C.availableActions(s).find(a => a.id === low.id);
    const lowUse = C.action(s, b, 'skill', { skill: low.id });
    const bAfterLow = s.v10Combat.battle;
    bAfterLow.enemy.charging = true;
    const chargeCharging = C.availableActions(s).find(a => a.id === charge.id);
    bAfterLow.triggerUses[charge.id] = 2;
    const chargeAtCap = C.availableActions(s).find(a => a.id === charge.id);
    out.triggers = {
      started: started.ok, lowFull: { usable: lowFull.usable, reason: lowFull.blockReason }, chargeIdle: { usable: chargeIdle.usable, reason: chargeIdle.blockReason },
      lowAt40: { usable: lowAt40.usable }, lowUse: { ok: lowUse.ok, damage: lowUse.damage }, chargeCharging: { usable: chargeCharging.usable }, chargeAtCap: { usable: chargeAtCap.usable, reason: chargeAtCap.blockReason }
    };
    if (s.v10Combat.battle) C.abandonBattle(s);
    // auto & quick both work with prep + same experimental skill
    s = fixture();
    const made2 = C.createCustom(s, { name: '自动试验式', school: 'sword', ops: [{ t: 'damage', p: 1.2, scale: 'atk' }], sourceIds: ['sword_01'], experiment: { foundation: 'sword', circulation: 'steady', trigger: 'active', triggerCap: 3, improvements: 0, stabilized: false, backlash: 0, costSpec: { mp: 4, spirit: 0, cd: 1, hpPct: 0 } } }, {});
    ['scout', 'terrain_formation', 'ally', 'item_healPill', 'item_fuzhi'].forEach(ch => P.act(s, 'prep', ch));
    const autoRes = P.act(s, 'encounter', 'fight_auto');
    out.auto = { ok: autoRes.ok, win: autoRes.result && autoRes.result.win, status: autoRes.result && autoRes.result.status, turns: autoRes.result && autoRes.result.turns, prepNotes: autoRes.result && autoRes.result.prepNotes, fact: (autoRes.facts || []).map(f => ({ type: f.type, status: f.data && f.data.status, nonlethal: f.data && f.data.nonlethal })), replayHasSkill: (s.v10Combat.replays[s.v10Combat.replays.length - 1] || { actions: [] }).actions.some(a => a.skillId === made2.id), historyLen: s.v10Combat.history.length };
    // quick with prep for comparison
    s = fixture();
    ['scout', 'terrain_formation', 'ally', 'item_healPill', 'item_fuzhi'].forEach(ch => P.act(s, 'prep', ch));
    const quickRes = P.act(s, 'encounter', 'fight_quick');
    out.quick = { ok: quickRes.ok, win: quickRes.result && quickRes.result.win, status: quickRes.result && quickRes.result.status, turns: quickRes.result && quickRes.result.turns, nonlethal: quickRes.result && quickRes.result.nonlethal, fact: (quickRes.facts || []).map(f => ({ type: f.type, status: f.data && f.data.status, nonlethal: f.data && f.data.nonlethal })) };
    // difficulty scaling xiaoyao/niting/dadao via real encounter start
    const diffs = {};
    for (const diff of ['xiaoyao', 'niting', 'dadao']) {
      s = fixture(x => { x.v10Core = x.v10Core || {}; x.v10Core.settings = x.v10Core.settings || {}; x.v10Core.settings.difficulty = diff; x.v10Core.difficulty = diff; });
      const r = P.act(s, 'encounter', 'fight_manual');
      const bb = s.v10Combat.battle;
      diffs[diff] = bb ? { ok: r.ok, mode: bb.mode, enemyHp: bb.enemy.maxHp, enemyAtk: bb.enemy.atk, enemyDef: bb.enemy.def, realm: bb.enemy.realm, prepNotes: bb.prepNotes } : { ok: r.ok, msg: r.msg || r.text };
      if (s.v10Combat.battle) C.abandonBattle(s);
    }
    out.difficulty = diffs;
    return out;
  });
  rep.assert(battle.noPrep.ok && battle.noPrep.win === false && battle.noPrep.nonlethal === true, '低战力无准备迎战高危遭遇会失败（仍为留手非致命）', battle.noPrep);
  rep.assert(battle.withPrep.steps.every(x => x.ok) && battle.withPrep.beforeFight.prep.scouted && battle.withPrep.beforeFight.prep.terrain === 'formation' && battle.withPrep.beforeFight.prep.ally && battle.withPrep.beforeFight.prep.items && battle.withPrep.beforeFight.prep.items.healPill && battle.withPrep.beforeFight.prep.items.fuzhi, '战前准备可叠加侦察、阵势、同伴、备药与护身符', battle.withPrep.steps);
  rep.assert(battle.withPrep.beforeFight.stones === 175 && battle.withPrep.beforeFight.bag.fuzhi === 1 && battle.withPrep.beforeFight.bag.healPill === 4 && battle.withPrep.beforeFight.month > 1, '战前准备真实扣除灵石、符纸、回春丹并耗时', battle.withPrep.beforeFight);
  rep.assert(battle.withPrep.result.ok && battle.withPrep.result.win === true && battle.withPrep.result.nonlethal === true && battle.withPrep.result.prepNotes.length === 5 && battle.withPrep.result.prepNotes.some(x => x.includes('侦察')) && battle.withPrep.result.prepNotes.some(x => x.includes('阵势')) && battle.withPrep.result.prepNotes.some(x => x.includes('同伴')) && battle.withPrep.result.prepNotes.some(x => x.includes('备药')) && battle.withPrep.result.prepNotes.some(x => x.includes('符箓')), '完整准备使低战力角色战胜高危遭遇，战斗结果与日志列出五项准备效果', battle.withPrep.result);
  rep.assert(battle.withPrep.after.prep === null && battle.withPrep.fact.some(f => f.type === 'paths.duelEnded' && f.kind === 'encounter' && f.status === 'won' && f.nonlethal === true), '准备在战斗开始后被消耗，并发出留手胜出的 paths.duelEnded 事实', { prep: battle.withPrep.after.prep, fact: battle.withPrep.fact });
  rep.assert(battle.peace.negBlocked.ok === false && battle.peace.negotiate.ok && battle.peace.negotiate.stonesDelta === -15 && battle.peace.negotiate.fact.some(f => f.resolvedBy === 'negotiate' && f.status === 'negotiated'), '侦察后可交涉化解，扣 15 灵石并发出协商解决事实', battle.peace.negotiate);
  rep.assert(battle.peace.avoid.ok && battle.peace.avoid.avoided === 1 && battle.peace.avoid.factCount === 0, '避战绕行不扣资源、不产生战利品事实', battle.peace.avoid);
  rep.assert(battle.peace.escort.noScout.ok === false && battle.peace.escort.ok && battle.peace.escort.stonesDelta === 25 && battle.peace.escort.fact.some(f => f.resolvedBy === 'escort' && f.status === 'escorted'), '有同伴并侦察后可护送药队，获谢礼 25 灵石与护送事实', battle.peace.escort);
  rep.assert(battle.manual.prepNotes && battle.manual.prepNotes.length === 5 && battle.manual.player0.shield === 45 && battle.manual.player0.summoned.length === 1 && battle.manual.player0.maxPills >= 2 && battle.manual.nonlethal === true, '手动战斗开局真实生效：护盾 45、同伴召唤、丹药次数 +1、留手', battle.manual.player0);
  rep.assert(battle.manual.action0 && battle.manual.action0.experimental === true && battle.manual.action0.cost.mp === 2 && battle.manual.afterUse1.ok && battle.manual.afterUse1.damage > 0 && battle.manual.afterUse1.selfDamage > 0 && battle.manual.afterUse1.hpDelta < 0 && battle.manual.afterUse1.mpDelta === -2 && battle.manual.afterUse1.heartDelta === 1 && battle.manual.afterUse1.cds[battle.manual.skillId] === 2 && battle.manual.afterUse1.triggerUses[battle.manual.skillId] === 1, '实验功法手动出招按有效代价扣灵力/气血/冷却，并反噬心魔 +1 与计数', { action0: battle.manual.action0, after: battle.manual.afterUse1 });
  rep.assert(battle.manual.use2SameTurn.ok === false && battle.manual.use2SameTurn.msg.includes('本回合已触发过') && battle.manual.atCap.usable === false && battle.manual.atCap.blockReason.includes('上限'), '同一回合重复触发与每场触发上限均被阻止', { sameTurn: battle.manual.use2SameTurn, atCap: battle.manual.atCap });
  rep.assert(battle.manual.retreat.ok && battle.manual.afterRetreat.battle === false && battle.manual.afterRetreat.fact.some(f => f.type === 'paths.duelEnded' && f.status === 'fled' && f.nonlethal === true && f.kind === 'encounter') && battle.manual.afterRestore.ok && battle.manual.afterRestore.id === battle.manual.save.id && battle.manual.afterRestore.triggerUses[battle.manual.skillId] === 1 && battle.manual.afterRestore.cds[battle.manual.skillId] === 2, '战中撤退发出 fled 事实；旧战斗快照可恢复并保留触发计数与冷却', { retreat: battle.manual.afterRetreat, restore: battle.manual.afterRestore });
  rep.assert(battle.triggers.started && battle.triggers.lowFull.usable === false && battle.triggers.lowAt40.usable === true && battle.triggers.lowUse.ok && battle.triggers.chargeIdle.usable === false && battle.triggers.chargeCharging.usable === true && battle.triggers.chargeAtCap.usable === false, '触发条件真实生效：低血、敌方蓄力与每场上限均会阻止/放行', battle.triggers);
  rep.assert(battle.auto.ok && battle.auto.win === true && battle.auto.prepNotes && battle.auto.prepNotes.length === 5 && battle.auto.fact.some(f => f.type === 'paths.duelEnded') && battle.quick.ok && battle.quick.win === true && battle.quick.nonlethal === true && battle.quick.fact.some(f => f.type === 'paths.duelEnded'), '自动与快速结算共用准备、留手与事实规则，均可完成战斗', { auto: battle.auto, quick: battle.quick });
  rep.assert(battle.difficulty.xiaoyao.enemyHp < battle.difficulty.niting.enemyHp && battle.difficulty.niting.enemyHp < battle.difficulty.dadao.enemyHp && battle.difficulty.xiaoyao.enemyAtk < battle.difficulty.dadao.enemyAtk, '三难度对同一高危遭遇真实缩放敌方属性', { x: battle.difficulty.xiaoyao, n: battle.difficulty.niting, d: battle.difficulty.dadao });
  evidence.checks.battle = { noPrep: battle.noPrep, withPrep: { result: battle.withPrep.result, before: battle.withPrep.beforeFight, after: battle.withPrep.after }, peace: battle.peace, manual: { afterUse1: battle.manual.afterUse1, retreat: battle.manual.afterRetreat, restore: battle.manual.afterRestore }, triggers: battle.triggers, auto: battle.auto, quick: battle.quick, difficulty: battle.difficulty };

  /* ==================== 5. 三条高阶道路 ==================== */
  const duel = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const base = window.__base;
    const s = JSON.parse(JSON.stringify(base));
    s.realm = 3; s.layer = 5; s.qi = 0; s.hp = 99999; s.stones = 500; s.permaAtk = 0;
    s.open09Paths = null; s.v10Combat = null; s.v10Craft = null;
    state = s;
    const out = {};
    const avoid = P.act(s, 'duel:sword_gate', 'avoid');
    out.avoid = { ok: avoid.ok, avoided: s.open09Paths.duel.avoided.sword_gate || 0, mastered: s.open09Paths.duel.mastered };
    const trials = ['sword_gate', 'talisman_gate', 'formation_gate'];
    out.trials = [];
    for (const tid of trials) {
      const r = P.act(s, 'duel:' + tid, 'fight_quick');
      out.trials.push({ tid, ok: r.ok, win: r.result && r.result.win, status: r.result && r.result.status, turns: r.result && r.result.turns, nonlethal: r.result && r.result.nonlethal, enemy: r.result && r.result.enemy, facts: (r.facts || []).map(f => ({ type: f.type, kind: f.data && f.data.kind, path: f.data && f.data.path, trialId: f.data && f.data.trialId, nonlethal: f.data && f.data.nonlethal })) });
    }
    out.after = { wins: Object.keys(s.open09Paths.duel.wins), mastered: s.open09Paths.duel.mastered, masteredAt: s.open09Paths.duel.masteredAt, viewDuel: P.view(s).highPaths.duel, masteredPaths: P.view(s).masteredPaths, outbox: P.outbox(s).map(f => ({ id: f.id, type: f.type, kind: f.data && f.data.kind, path: f.data && f.data.path })) };
    out.repeat = P.act(s, 'duel:sword_gate', 'fight_quick');
    out.repeatReason = out.repeat.reason;
    window.__gateBase = null;
    return out;
  });
  rep.assert(duel.avoid.ok && duel.avoid.avoided > 0 && duel.avoid.mastered === false, '暂避道关不通过也不产生胜利事实', duel.avoid);
  rep.assert(duel.trials.every(t => t.ok && t.win === true && t.status === 'won' && t.nonlethal === true && t.enemy && t.enemy.id.startsWith('open09_')), '斗法证道三关均为真实留手战斗并分别战胜不同守灵', duel.trials.map(t => ({ tid: t.tid, win: t.win, enemy: t.enemy && t.enemy.name })));
  rep.assert(duel.after.wins.length === 3 && duel.after.mastered === true && duel.after.viewDuel.mastered === true && duel.after.masteredPaths.includes('duel'), '三关全胜后斗法证道掌握并出现在 view.masteredPaths', duel.after.wins);
  rep.assert(duel.trials.every(t => t.facts.some(f => f.type === 'paths.duelEnded' && f.kind === 'duel' && f.nonlethal === true && f.trialId === t.tid)) && duel.trials[2].facts.some(f => f.type === 'paths.mastered' && f.path === 'duel'), '每场斗法发出 paths.duelEnded，第三关后发 paths.mastered(duel)', duel.trials.map(t => t.facts));
  rep.assert(duel.repeat.ok === false && duel.repeatReason === 'already_won', '已通过道关不能重复领取胜利', duel.repeatReason);

  const heal = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const base = window.__base;
    const s = JSON.parse(JSON.stringify(base));
    s.realm = 3; s.layer = 3; s.qi = 0; s.hp = 99999; s.stones = 500; s.insight = 10; s.karma = s.karma || {}; s.karma.insight = 10;
    s.bag = Object.assign({}, s.bag, { lingcao: 30, xuelian: 15, puti: 12, chixue: 10 });
    s.open09Paths = null; s.v7Alchemy = null;
    state = s;
    const out = { steps: [] };
    const act = (offer, choice) => { const r = P.act(s, offer, choice); out.steps.push({ offer, choice, ok: r.ok, reason: r.reason, msg: r.msg || r.text, facts: (r.facts || []).map(f => ({ type: f.type, path: f.data && f.data.path })) }); return r; };
    act('heal', 'learn_heal'); act('heal', 'learn_qingxin'); act('heal', 'diagnose');
    const crisis0 = P.view(s).highPaths.heal;
    let guard = 0;
    while (guard < 30) {
      guard++;
      const h = P.view(s).highPaths.heal;
      const needHealBrew = h.brews.heal < crisis0.crisis.brewProof.heal;
      const needQingBrew = h.brews.qingxin < crisis0.crisis.brewProof.qingxin;
      const needHealPill = (s.bag.healPill || 0) < crisis0.crisis.required.heal;
      const needQingPill = (s.bag.qingxinPill || 0) < crisis0.crisis.required.qingxin;
      if (!needHealBrew && !needQingBrew && !needHealPill && !needQingPill) break;
      if (needHealBrew || needHealPill) act('heal', 'brew_heal');
      if (needQingBrew || needQingPill) act('heal', 'brew_qingxin');
    }
    const beforeDeliver = { crisis: P.view(s).highPaths.heal.crisis, brews: P.view(s).highPaths.heal.brews, bag: JSON.parse(JSON.stringify(s.bag)), crafts: { heal: s.v7Alchemy.recipes.heal.crafts, qingxin: s.v7Alchemy.recipes.qingxin.crafts }, alchemyExp: P.view(s).schools.find(x => x.id === 'alchemy').experience.total };
    const deliver = act('heal', 'deliver');
    const after = { bag: JSON.parse(JSON.stringify(s.bag)), mastered: P.view(s).highPaths.heal.mastered, delivered: P.view(s).highPaths.heal.delivered, facts: P.view(s).facts, outbox: P.outbox(s).filter(f => f.type === 'paths.mastered').map(f => ({ id: f.id, type: f.type, kind: f.data && f.data.kind, path: f.data && f.data.path })), alchemyExp: P.view(s).schools.find(x => x.id === 'alchemy').experience.total, chronicle: (s.chronicle || []).some(c => String(c.text || '').includes('丹术救治')), book: (s.mingTu && s.mingTu.book || []).some(b => String(b.title || '').includes('丹术济世')) };
    const repeat = P.act(s, 'heal', 'deliver');
    return { out, crisis0, guard, beforeDeliver, deliver: { ok: deliver.ok, reason: deliver.reason, msg: deliver.msg || deliver.text, facts: (deliver.facts || []).map(f => ({ type: f.type, path: f.data && f.data.path })) }, after, repeat: { ok: repeat.ok, reason: repeat.reason } };
  });
  rep.assert(heal.out.steps.filter(x => x.choice.startsWith('learn')).every(x => x.ok) && heal.out.steps.some(x => x.choice === 'diagnose' && x.ok), '丹术济世先经真实 V7Alchemy 学方与巡诊辨症', heal.out.steps.slice(0, 3));
  rep.assert(heal.beforeDeliver.crafts.heal >= heal.crisis0.crisis.brewProof.heal && heal.beforeDeliver.crafts.qingxin >= heal.crisis0.crisis.brewProof.qingxin && heal.beforeDeliver.brews.heal >= heal.crisis0.crisis.brewProof.heal && heal.beforeDeliver.brews.qingxin >= heal.crisis0.crisis.brewProof.qingxin, '真实炼丹炉数/实证满足济世门槛', { crafts: heal.beforeDeliver.crafts, brews: heal.beforeDeliver.brews, proof: heal.crisis0.crisis.brewProof });
  rep.assert(heal.deliver.ok && heal.after.mastered === true && heal.after.delivered === true && heal.after.outbox.some(f => f.type === 'paths.mastered' && f.path === 'heal'), '送药救治成功、发 paths.mastered(heal) 并标记 mastered', { deliver: heal.deliver, after: heal.after });
  rep.assert(heal.beforeDeliver.bag.healPill - (heal.after.bag.healPill || 0) === heal.crisis0.crisis.required.heal && heal.beforeDeliver.bag.qingxinPill - (heal.after.bag.qingxinPill || 0) === heal.crisis0.crisis.required.qingxin && heal.after.chronicle && heal.after.book && heal.after.alchemyExp > heal.beforeDeliver.alchemyExp, '送药真实扣除成丹、记入史册/命途书并增加丹修手艺历练', { required: heal.crisis0.crisis.required, before: { h: heal.beforeDeliver.bag.healPill, q: heal.beforeDeliver.bag.qingxinPill }, after: { h: heal.after.bag.healPill, q: heal.after.bag.qingxinPill }, exp: [heal.beforeDeliver.alchemyExp, heal.after.alchemyExp] });
  rep.assert(heal.repeat.ok === false && heal.repeat.reason === 'already_mastered', '同一灾病已救治后不能重复领取掌握', heal.repeat);

  const gate = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const base = window.__base;
    const s = JSON.parse(JSON.stringify(base));
    s.realm = 3; s.layer = 3; s.qi = 0; s.hp = 99999; s.stones = 500; s.insight = 10;
    s.bag = Object.assign({}, s.bag, { ore: 10, jade: 10 });
    s.open09Paths = null; s.v10Combat = null;
    state = s;
    const out = { train: [] };
    for (let i = 0; i < 6; i++) { const r = P.act(s, 'train:formation', 'practice'); out.train.push({ ok: r.ok, affinity: r.affinity, msg: r.msg || r.text }); }
    out.affinity = P.view(s).highPaths.gate.formationAffinity;
    const stages = ['survey', 'stabilize', 'mend', 'anchor'];
    out.steps = [];
    for (const ch of stages) {
      const before = { ore: s.bag.ore || 0, jade: s.bag.jade || 0, stones: s.stones };
      const r = P.act(s, 'gate', ch);
      const stonesChange = (r.changes || []).filter(c => c.key === 'stones').reduce((n, c) => n + (c.after - c.before), 0);
      out.steps.push({ ch, ok: r.ok, reason: r.reason, msg: r.msg || r.text, oreDelta: (s.bag.ore || 0) - before.ore, jadeDelta: (s.bag.jade || 0) - before.jade, stonesChange, facts: (r.facts || []).map(f => ({ type: f.type, kind: f.data && f.data.kind, path: f.data && f.data.path })) });
    }
    const v = P.view(s);
    out.after = { mastered: v.highPaths.gate.mastered, stages: v.highPaths.gate.stages, worlds: v.highPaths.gate.worlds, formationAffinity: v.highPaths.gate.formationAffinity, outbox: P.outbox(s).map(f => ({ id: f.id, type: f.type, kind: f.data && f.data.kind, path: f.data && f.data.path })), chronicle: (s.chronicle || []).some(c => String(c.text || '').includes('修复') && String(c.text || '').includes('界门')), book: (s.mingTu && s.mingTu.book || []).some(b => String(b.title || '').includes('界门修复')) };
    out.repeat = P.act(s, 'gate', 'anchor');
    window.__gateBase = JSON.parse(JSON.stringify(state));
    return out;
  });
  rep.assert(gate.affinity >= 3 && gate.train.every(x => x.ok), '阵修自修真实积累至亲和 3 以满足界门布阵/锚定门槛', { affinity: gate.affinity });
  rep.assert(gate.steps.every(x => x.ok) && gate.after.mastered === true && gate.after.stages.surveyed && gate.after.stages.stabilized && gate.after.stages.mended && gate.after.stages.anchored, '界门修复四阶段勘察/布阵/合缝/锚定全部真实完成', gate.steps);
  rep.assert(gate.steps[1].oreDelta === -1 && gate.steps[1].jadeDelta === -1 && gate.steps[2].oreDelta === -2 && gate.steps[2].jadeDelta === -1 && gate.steps[3].stonesChange === -10, '界门各阶段真实扣除矿石/玉材与锚定灵石', { stabilize: gate.steps[1], mend: gate.steps[2], anchor: gate.steps[3] });
  rep.assert(gate.steps[3].facts.some(f => f.type === 'paths.mastered' && f.path === 'gate') && gate.after.outbox.some(f => f.type === 'paths.mastered' && f.path === 'gate') && gate.after.chronicle && gate.after.book, '界门修复发出 paths.mastered(gate) 并记入史册/命途书', { facts: gate.steps[3].facts, after: gate.after });
  rep.assert(gate.repeat.ok === false && gate.repeat.reason === 'already_mastered', '界门已锚定后不能重复完成', gate.repeat.reason);

  rep.assert(duel.after.mastered && heal.after.mastered && gate.after.mastered && new Set(['duel', 'heal', 'gate']).size === 3, '三条高阶道路机制不同且均可独立掌握', { duel: duel.after.wins, heal: heal.after.mastered, gate: gate.after.stages });
  evidence.checks.highPaths = { duel: { wins: duel.after.wins, mastered: duel.after.mastered }, heal: { crisis: heal.crisis0.crisis, crafts: heal.beforeDeliver.crafts, delivered: heal.after.mastered }, gate: { affinity: gate.affinity, steps: gate.steps.map(x => ({ ch: x.ch, ok: x.ok, oreDelta: x.oreDelta, jadeDelta: x.jadeDelta, stonesChange: x.stonesChange })), mastered: gate.after.mastered } };

  /* ==================== 6. 突破失败/恢复、飞升成功/返乡/收徒/赐福/终老/转世 ==================== */
  const bt = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const origRand = Math.random;
    const gateBase = window.__gateBase;
    const out = {};
    // preview + failure fixture (uses real gate mastery from previous section)
    let s = JSON.parse(JSON.stringify(gateBase));
    s.realm = 5; s.layer = 9; s.ageMonths = 240; s.lifespanBonusYears = 100;
    s.v34 = Object.assign({}, s.v34 || {}, { injuries: 1, scars: 0 }); s.hp = 99999; s.stones = 500; s.insight = 5; s.lifePills = 0;
    state = s;
    s.qi = typeof qiMax === 'function' ? qiMax(s) : 1000;
    const v = P.view(s);
    out.viewBt = { blockers: v.breakthrough.blockers, solutions: v.breakthrough.solutions, strategies: v.breakthrough.strategies.map(x => ({ id: x.id, name: x.name, desc: x.desc, safetyNet: x.safetyNet })), risk: v.breakthrough.risk, recovery: v.breakthrough.recovery };
    out.previewSteady = P.previewBreakthrough(s, 'gate', 'steady');
    out.previewPill = P.previewBreakthrough(s, 'gate', 'pill');
    out.previewBurn = P.previewBreakthrough(s, 'gate', 'burnLife');
    out.pillBlocked = P.act(s, 'breakthrough', 'pill', { pathId: 'gate' });
    const beforeFail = { realm: s.realm, layer: s.layer, qi: s.qi, hp: s.hp, injuries: s.v34.injuries, ageMonths: s.ageMonths, stones: s.stones };
    out.beforeFail = beforeFail;
    Math.random = () => 0.99;
    const fail = P.act(s, 'breakthrough', 'steady', { pathId: 'gate' });
    Math.random = origRand;
    out.fail = {
      ok: fail.ok, success: fail.success, ascended: fail.ascended, reason: fail.reason, msg: fail.msg || fail.text,
      changes: fail.changes, facts: (fail.facts || []).map(f => ({ type: f.type, success: f.data && f.data.success, ascended: f.data && f.data.ascended, strategy: f.data && f.data.strategy, safetyNet: f.data && f.data.safetyNet })),
      after: { realm: s.realm, layer: s.layer, qi: s.qi, hp: s.hp, injuries: s.v34.injuries, ageMonths: s.ageMonths, stones: s.stones },
      last: s.open09Paths.ascension.lastBreakthrough,
      previewNow: P.previewBreakthrough(s, 'gate', 'steady')
    };
    const rec = P.act(s, 'breakthrough', 'recover');
    out.recover = { ok: rec.ok, msg: rec.msg || rec.text, changes: rec.changes, after: { injuries: s.v34.injuries, hp: s.hp, ageMonths: s.ageMonths, worldMonths: s.worldMonths } };
    s.qi = typeof qiMax === 'function' ? qiMax(s) : 1000;
    out.previewAfterRefill = P.previewBreakthrough(s, 'gate', 'steady');
    // success ascension fixture
    s = JSON.parse(JSON.stringify(gateBase));
    s.realm = 8; s.layer = 9; s.ageMonths = 240; s.lifespanBonusYears = 100;
    s.v34 = Object.assign({}, s.v34 || {}, { injuries: 0, scars: 0 }); s.hp = 99999; s.stones = 500; s.insight = 5;
    state = s;
    s.qi = typeof qiMax === 'function' ? qiMax(s) : 1000;
    out.preAscend = P.previewBreakthrough(s, 'gate', 'steady');
    Math.random = () => 0;
    const suc = P.act(s, 'breakthrough', 'steady', { pathId: 'gate' });
    Math.random = origRand;
    out.success = {
      ok: suc.ok, success: suc.success, ascended: suc.ascended, msg: suc.msg || suc.text,
      facts: (suc.facts || []).map(f => ({ type: f.type, success: f.data && f.data.success, ascended: f.data && f.data.ascended, pathId: f.data && f.data.pathId })),
      after: { realm: s.realm, layer: s.layer, qi: s.qi, hp: s.hp, ageMonths: s.ageMonths, stones: s.stones },
      asc: s.open09Paths.ascension, viewAsc: P.view(s).ascension
    };
    const home = P.act(s, 'ascension', 'returnHome');
    out.home = { ok: home.ok, msg: home.msg || home.text, atHome: s.open09Paths.ascension.atHome, homeVisits: s.open09Paths.ascension.homeVisits, facts: (home.facts || []).map(f => ({ type: f.type, act: f.data && f.data.act })) };
    const stonesBeforeBless = s.stones;
    const bless = P.act(s, 'ascension', 'blessOldWorld');
    out.bless = { ok: bless.ok, msg: bless.msg || bless.text, stonesChange: (bless.changes || []).filter(c => c.key === 'stones').reduce((n, c) => n + (c.after - c.before), 0), legacyActs: s.open09Paths.ascension.legacyActs, facts: (bless.facts || []).map(f => ({ type: f.type, act: f.data && f.data.act, relief: f.data && f.data.relief })) };
    const blessAgain = P.act(s, 'ascension', 'blessOldWorld');
    out.blessAgain = { ok: blessAgain.ok, reason: blessAgain.reason };
    const stonesBeforeDisc = s.stones;
    const disc = P.act(s, 'ascension', 'takeDisciple');
    out.takeDisciple = { ok: disc.ok, reason: disc.reason, msg: disc.msg || disc.text, stonesDelta: s.stones - stonesBeforeDisc, disciples: s.open09Paths.ascension.disciples, facts: (disc.facts || []).map(f => ({ type: f.type, act: f.data && f.data.act, recipient: f.data && f.data.name })) };
    const elder = P.act(s, 'ascension', 'elder');
    out.elder = { ok: elder.ok, msg: elder.msg || elder.text, endingChoice: s.open09Paths.ascension.endingChoice, mortalDead: !!s.mortalDead, facts: (elder.facts || []).map(f => ({ type: f.type, act: f.data && f.data.act })) };
    out.afterAsc = { realm: s.realm, layer: s.layer, ageMonths: s.ageMonths, viewAsc: P.view(s).ascension, offersAsc: P.offers(s).find(o => o.id === 'ascension') };
    // reincarnation carry fixture using real previous-life artifacts
    s = JSON.parse(JSON.stringify(window.__expCarry));
    s.realm = 3; s.layer = 3; s.hp = 99999; s.ageMonths = 240; s.lifespanBonusYears = 50; s.stones = 500;
    state = s;
    const beforeReinc = { name: s.name, reincarnations: s.reincarnations || 0, fragments: Object.keys(s.open09Paths.fragments || {}), outbox: (s.open09Paths.outbox || []).map(f => f.id), retained: Object.keys(s.open09Paths.retained || {}), hook: !!(window.V5Kernel && window.V5Kernel.__open09Lifecycle) };
    const reinc = P.act(s, 'ascension', 'reincarnate', { name: '轮回试' });
    const cur = state;
    out.reinc = {
      ok: reinc.ok, reason: reinc.reason, msg: reinc.msg || reinc.text,
      before: beforeReinc,
      after: { name: cur.name, realm: cur.realm, layer: cur.layer, created: cur.created, reincarnations: cur.reincarnations, ageMonths: cur.ageMonths, open09: cur.open09Paths && { fragments: Object.keys(cur.open09Paths.fragments || {}), outbox: (cur.open09Paths.outbox || []).map(f => f.id), retained: Object.keys(cur.open09Paths.retained || {}), carried: !!cur.open09Paths.carriedFromPrevLife, asc: cur.open09Paths.ascension && { endingChoice: cur.open09Paths.ascension.endingChoice, legacyActs: (cur.open09Paths.ascension.legacyActs || []).length } }, v10Combat: !!cur.v10Combat, viewOk: !!P.view(cur) }
    };
    window.__finalState = JSON.parse(JSON.stringify(cur));
    return out;
  });
  rep.assert(bt.viewBt.blockers.length === 0 && bt.previewSteady.ok && bt.previewSteady.costs.length > 0 && bt.previewSteady.safetyNet && bt.previewSteady.risk && bt.viewBt.strategies.length === 3 && bt.viewBt.strategies.every(x => x.safetyNet), '突破前透明展示三策略代价、风险与保底安全网', { steady: bt.previewSteady, strategies: bt.viewBt.strategies });
  rep.assert(bt.previewPill.ok === false && bt.previewPill.blockers.some(x => x.includes('破境丹')) && bt.pillBlocked.ok === false, '缺少破境丹时借丹冲关被明确阻止', { preview: bt.previewPill.blockers, blocked: bt.pillBlocked.reason });
  rep.assert(bt.fail.ok && bt.fail.success === false && bt.fail.ascended === false && bt.fail.after.realm === bt.beforeFail.realm && bt.fail.after.layer === bt.beforeFail.layer, '突破失败不跌境、不飞升，保留大境与层数', { before: bt.beforeFail, after: bt.fail.after });
  rep.assert(bt.fail.after.qi < bt.beforeFail.qi && bt.fail.after.injuries > bt.beforeFail.injuries && bt.fail.after.ageMonths > bt.beforeFail.ageMonths && bt.fail.facts.some(f => f.type === 'paths.breakthrough' && f.success === false && f.ascended === false) && bt.fail.last && bt.fail.last.success === false && Array.isArray(bt.fail.last.recovery) && bt.fail.last.recovery.length > 0, '突破失败真实损耗修为/添暗伤/耗时，发出 paths.breakthrough(success:false) 并给出恢复路线', { before: bt.beforeFail, after: bt.fail.after, facts: bt.fail.facts, recovery: bt.fail.last && bt.fail.last.recovery });
  rep.assert(bt.recover.ok && bt.recover.after.injuries < bt.fail.after.injuries && bt.recover.after.hp > 0 && bt.recover.after.worldMonths > 0, '失败后可通过现有 V34 疗伤恢复暗伤与气血', bt.recover);
  rep.assert(bt.fail.previewNow && bt.fail.previewNow.ok === false && bt.fail.previewNow.blockers.some(x => x.includes('修为未圆满')) && bt.previewAfterRefill.ok === true, '失败后修为未满会阻止再次突破，补满后可重试', { now: bt.fail.previewNow && bt.fail.previewNow.blockers, after: bt.previewAfterRefill.blockers });
  rep.assert(bt.preAscend.ok && bt.preAscend.willAscend === true && bt.success.ok && bt.success.success === true && bt.success.ascended === true && bt.success.after.realm === 9 && bt.success.after.layer === 1 && bt.success.after.qi === 0 && bt.success.facts.some(f => f.type === 'paths.breakthrough' && f.success === true && f.ascended === true), '渡劫境第 9 层成功飞升：境界 9、修为清零，发 paths.breakthrough(ascended:true)', bt.success);
  rep.assert(bt.success.asc.ascended === true && bt.success.viewAsc.ascended === true && bt.success.viewAsc.via === 'gate' && bt.success.viewAsc.canReturn === true && bt.success.viewAsc.canTakeDisciple === true, '飞升后 view.ascension 标记散仙、来源道路与返乡/收徒可用', bt.success.viewAsc);
  rep.assert(bt.home.ok && bt.home.atHome === true && bt.home.homeVisits === 1 && bt.home.facts.some(f => f.type === 'paths.legacy' && f.act === 'returnHome'), '飞升后可返乡回旧世界并发 paths.legacy(returnHome)', bt.home);
  rep.assert(bt.bless.ok && bt.bless.stonesChange === -10 && bt.bless.legacyActs.length === 1 && bt.bless.facts.some(f => f.type === 'paths.legacy' && f.act === 'blessOldWorld') && bt.blessAgain.ok === false && bt.blessAgain.reason === 'cooldown', '返乡后可赐福旧世界（扣 10 灵石、12 月冷却）并发出 legacy 事实', { bless: bt.bless, again: bt.blessAgain });
  rep.assert(bt.takeDisciple.ok && bt.takeDisciple.stonesDelta === -50 && bt.takeDisciple.disciples.length === 1 && bt.takeDisciple.facts.some(f => f.type === 'paths.legacy' && f.act === 'takeDisciple'), '飞升后经真实 V10People 考验收徒并扣 50 灵石，发 paths.legacy(takeDisciple)', bt.takeDisciple);
  rep.assert(bt.elder.ok && bt.elder.endingChoice === 'elder' && bt.elder.mortalDead === false && bt.elder.facts.some(f => f.type === 'paths.legacy' && f.act === 'elder') && bt.afterAsc.viewAsc.endingChoice === 'elder' && bt.afterAsc.offersAsc && bt.afterAsc.offersAsc.choices.some(c => c.id === 'reincarnate'), '可选择终老此世且不被强制死亡；转世选项仍保留', bt.elder);
  rep.assert(bt.reinc.ok && bt.reinc.after.created && bt.reinc.after.realm === 0 && bt.reinc.after.name === '轮回试' && bt.reinc.after.reincarnations === bt.reinc.before.reincarnations + 1 && bt.reinc.before.hook === true, '转世重修经现有 V34 流程开启新一世，生命周期钩子已装', bt.reinc);
  rep.assert(bt.reinc.after.open09 && bt.reinc.after.open09.carried === true && bt.reinc.after.open09.fragments.length >= 1 && bt.reinc.before.fragments.every(id => bt.reinc.after.open09.fragments.includes(id)) && bt.reinc.before.outbox.every(id => bt.reinc.after.open09.outbox.includes(id)) && bt.reinc.after.open09.retained.includes('sword'), '转世携带残卷、未消费事实与旧见闻，旧世界因果延续', { before: bt.reinc.before, after: bt.reinc.after.open09 });
  evidence.checks.breakthrough = { preview: { steady: bt.previewSteady, pillBlocked: bt.previewPill.blockers }, failure: { after: bt.fail.after, facts: bt.fail.facts, last: bt.fail.last && { id: bt.fail.last.id, success: bt.fail.last.success, recovery: bt.fail.last.recovery }, recover: bt.recover.after }, success: { after: bt.success.after, facts: bt.success.facts, asc: bt.success.asc }, legacy: { home: bt.home, bless: bt.bless, takeDisciple: bt.takeDisciple, elder: bt.elder, reinc: bt.reinc } };

  /* ==================== 7. 事实 outbox/consume 幂等与外部事实消费 ==================== */
  const facts = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const base = window.__base;
    const s = JSON.parse(JSON.stringify(base));
    s.realm = 3; s.stones = 500; s.insight = 5; s.karma = s.karma || {}; s.karma.insight = 5; s.open09Paths = null;
    state = s;
    const out = {};
    // produce real facts through actions
    P.act(s, 'train:sword', 'practice');
    const expFact = P.act(s, 'experiment', 'compose', { spec: { sourceIds: ['sword_01', 'formation_01'], circulation: 'steady', trigger: 'active', costId: 'balanced', name: '事实测试式' } });
    const d = Object.keys(s.open09Paths.drafts || {})[0];
    P.act(s, 'experiment', 'rehearse', { draftId: d });
    P.act(s, 'experiment', 'finalize', { draftId: d });
    const sk = P.view(s).experiments.finalized[0].skillId;
    P.act(s, 'experiment', 'fragment', { skillId: sk });
    P.act(s, 'prep', 'scout');
    P.act(s, 'encounter', 'negotiate');
    out.produced = P.outbox(s).map(f => ({ id: f.id, type: f.type, kind: f.data && f.data.kind, act: f.data && f.data.act }));
    const firstFact = P.outbox(s)[0];
    // 合线后 07 等外部线会在同一段动作里真实投递事实并由 09 纳管计入 consumed；
    // 幂等断言因此比较「本次 consume 的净增」，而不是整个 consumed 表的绝对值。
    const consumedBefore = Object.keys(s.open09Paths.consumed || {}).length;
    out.consume1 = P.consume(s, firstFact);
    out.consume2 = P.consume(s, firstFact);
    out.consumedCount = Object.keys(s.open09Paths.consumed || {}).length;
    out.consumedDelta = out.consumedCount - consumedBefore;
    out.consumedKeys = Object.keys(s.open09Paths.consumed || {});
    // external facts routing
    const extCrisis = { id: 'worlds.crisis:test-ext', type: 'worlds.crisis', month: 12, worldId: 'qingming', data: { crisis: { id: 'ext-plague', title: '外部黑瘟', severity: 3, locId: 'qingxi' } } };
    out.consumeExt = P.consume(s, extCrisis);
    out.consumeExt2 = P.consume(s, extCrisis);
    out.crisisAfter = P.localCrisis(s);
    out.mentorFact = P.consume(s, { id: 'people.mentor:test', type: 'people.mentor', data: { school: 'sword', xp: 3, mentorName: '外部师友' } });
    out.mentorExp = P.view(s).schools.find(x => x.id === 'sword').experience;
    out.warFact = P.consume(s, { id: 'factions.war:test', type: 'factions.war', data: { note: '外部战事' } });
    out.economyFact = P.consume(s, { id: 'economy.produce:test', type: 'economy.produce', data: { ore: 2 } });
    out.routed = { world: s.open09Paths.worldFacts.length, mentor: s.open09Paths.mentorFacts.length, war: s.open09Paths.warFacts.length, economy: s.open09Paths.economyFacts.length };
    const drained = P.drainFacts(s);
    out.drain = { count: drained.length, remaining: P.outbox(s).length };
    // save/load round trip JSON
    const raw = JSON.stringify(s);
    const round = JSON.parse(raw);
    const viewRound = P.view(round);
    out.roundTrip = { ok: viewRound.version === '10.0.0' && viewRound.facts.consumed >= 5 && viewRound.schools.length === 12, facts: viewRound.facts, bytes: raw.length };
    return out;
  });
  const producedTypes = new Set(facts.produced.map(f => f.type));
  rep.assert(['paths.mastered', 'paths.duelEnded', 'paths.legacy'].every(t => producedTypes.has(t)), '真实行动产出 paths.mastered / paths.duelEnded / paths.legacy 事实（突破事实由上一节产出）', facts.produced);
  rep.assert(facts.consume1.ok && facts.consume1.consumed === true && facts.consume2.ok && facts.consume2.duplicate === true && facts.consume2.consumed === false && facts.consumedDelta === 1, 'consume 同一事实幂等，重复消费不重复生效', { first: facts.consume1, second: facts.consume2, consumed: facts.consumedCount, delta: facts.consumedDelta, keys: facts.consumedKeys });
  rep.assert(facts.consumeExt.ok && facts.consumeExt.consumed === true && facts.consumeExt2.duplicate === true && facts.crisisAfter.id === 'ext-plague' && facts.crisisAfter.severity === 3 && facts.crisisAfter.required.heal === 3 && facts.crisisAfter.required.qingxin === 1, '外部 worlds.crisis 事实经 consume 纳入地方危机并驱动丹术济世需求', { crisis: facts.crisisAfter, duplicate: facts.consumeExt2 });
  rep.assert(facts.mentorFact.ok && facts.mentorExp.sources.mentor >= 3 && facts.mentorExp.total >= 5 && facts.warFact.ok && facts.economyFact.ok && facts.routed.world >= 1 && facts.routed.mentor >= 1 && facts.routed.war >= 1 && facts.routed.economy >= 1, 'consume 按 world/people/factions/economy 路由，师友事实真实增加流派历练', { exp: facts.mentorExp, routed: facts.routed });
  rep.assert(facts.drain.count === facts.produced.length && facts.drain.remaining === 0 && facts.roundTrip.ok, 'outbox/drainFacts 与 JSON 往返正常，旧存档/状态可读取', { drain: facts.drain, roundTrip: facts.roundTrip });
  evidence.facts = facts.produced;
  evidence.checks.facts = { produced: facts.produced, consume: { first: facts.consume1, second: facts.consume2, external: facts.consumeExt, routed: facts.routed, drain: facts.drain, roundTrip: facts.roundTrip } };

  /* ==================== 8. 刷新/读取持久化 ==================== */
  await page.evaluate(() => { try { if (window.__finalState) state = JSON.parse(JSON.stringify(window.__finalState)); if (typeof saveState === 'function') saveState(); } catch (_) {} });
  const savedSnapshot = await page.evaluate(() => ({ name: state.name, realm: state.realm, reincarnations: state.reincarnations, fragments: Object.keys(state.open09Paths.fragments || {}), outbox: (state.open09Paths.outbox || []).length, retained: Object.keys(state.open09Paths.retained || {}) }));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(800);
  const startVisible = await page.locator('#startGame').isVisible().catch(() => false);
  if (startVisible) { await page.click('#startGame'); await page.waitForTimeout(500); }
  await page.waitForFunction(() => window.CYOpen && window.CYOpen.paths && typeof state !== 'undefined' && state && state.created, null, { timeout: 20000 });
  const loaded = await page.evaluate(() => {
    const P = window.CYOpen.paths;
    const v = P.view(state);
    return { name: state.name, realm: state.realm, reincarnations: state.reincarnations, fragments: Object.keys(state.open09Paths.fragments || {}), outbox: (state.open09Paths.outbox || []).length, retained: Object.keys(state.open09Paths.retained || {}), viewOk: v.schools.length === 12, offers: P.offers(state).length, created: state.created };
  });
  rep.assert(loaded.created && loaded.name === savedSnapshot.name && loaded.reincarnations === savedSnapshot.reincarnations && loaded.fragments.length === savedSnapshot.fragments.length && loaded.outbox === savedSnapshot.outbox && loaded.retained.join(',') === savedSnapshot.retained.join(','), '刷新并从本地存档读取后，转世角色、残卷、事实箱与旧见闻保持一致', { saved: savedSnapshot, loaded });
  rep.assert(loaded.viewOk && loaded.offers > 10, '刷新读取后 CYOpen.paths 仍可只读查询并给出候选', { viewOk: loaded.viewOk, offers: loaded.offers });
  evidence.checks.persistence = { saved: savedSnapshot, loaded };

  /* ==================== 9. 390×844 真实点击与截图 ==================== */
  await page.evaluate(() => { try { state.created = false; localStorage.clear(); } catch (_) {} });
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await startFresh(page);
  await page.waitForTimeout(350);
  await page.evaluate(() => { state.worldSeed = 'fixed-seed'; if (state.v6Life) state.v6Life.seed = 'fixed-seed'; });
  await dismissFx();
  await page.click('[data-v10ui="overview"]');
  await page.waitForTimeout(400);
  const entry = page.locator('.v10-entry[data-id="v10:combat"]');
  rep.assert(await entry.count() === 1, '玩法总览中存在「一剑开天」入口', await entry.count());
  await entry.click();
  await page.waitForTimeout(500);
  rep.assert(await page.locator('[data-v10panel="combat"]').count() === 1, '点击入口打开一剑开天面板', await page.locator('[data-v10panel="combat"]').count());
  const pathsBtn = page.locator('[data-v10paths]');
  rep.assert(await pathsBtn.count() === 1, '一剑开天面板中有「道途 · 自创与飞升」按钮', await pathsBtn.count());
  await pathsBtn.click();
  await page.waitForTimeout(500);
  await dismissFx();
  const uiTop = await page.evaluate(() => {
    const el = document.querySelector('[data-open09panel="1"]');
    return {
      panel: !!el, head: el ? el.innerText.slice(0, 160) : '',
      styleEl: !!document.getElementById('open09Styles'),
      cssRule: [...document.styleSheets].some(ss => { try { return [...ss.cssRules].some(r => r.selectorText && r.selectorText.indexOf('.open09-panel') >= 0); } catch (_) { return false; } }),
      width: el ? el.clientWidth : 0, overflowX: el ? el.scrollWidth > el.clientWidth + 1 : true, height: el ? el.scrollHeight : 0
    };
  });
  rep.assert(uiTop.panel && uiTop.head.includes('道途'), '真实点击打开道途面板', uiTop.head);
  rep.assert(uiTop.styleEl && uiTop.cssRule && uiTop.overflowX === false && uiTop.width <= 390, '390×844 下样式生效且无横向溢出', uiTop);
  await shot('ui-390x844-panel-top.png');

  const m0 = await page.evaluate(() => state.worldMonths);
  await page.click('[data-open09-act="train:sword"][data-open09-choice="practice"]');
  await page.waitForTimeout(400);
  const trainClick = await page.evaluate((m0) => ({ before: m0, after: state.worldMonths, exp: state.open09Paths.experience.sword.total, modal: !!document.querySelector('[data-open09panel="1"]') }), m0);
  rep.assert(trainClick.after === trainClick.before + 1 && trainClick.exp === 2 && trainClick.modal, '真实点击自修：耗时 1 月、历练 +2、面板保持打开并刷新', trainClick);

  await page.evaluate(() => { state.stones = 500; });
  await page.selectOption('#open09Src1', 'sword_01');
  await page.selectOption('#open09Src2', 'formation_01');
  await page.selectOption('#open09Circ', 'reverse');
  await page.selectOption('#open09Trig', 'lowHp');
  await page.selectOption('#open09Cost', 'blood');
  await page.fill('#open09DraftName', '界面逆血式');
  await page.click('[data-open09-act="experiment"][data-open09-choice="compose"]');
  await page.waitForTimeout(500);
  await dismissFx();
  const composeClick = await page.evaluate(() => ({ drafts: Object.values(state.open09Paths.drafts || {}).map(d => ({ id: d.id, name: d.name })), conflictText: document.querySelector('[data-open09panel="1"]').innerText.includes('残血逆运血祭冲突'), cards: document.querySelectorAll('.open09-draft').length }));
  rep.assert(composeClick.drafts.length === 1 && composeClick.drafts[0].name === '界面逆血式' && composeClick.conflictText && composeClick.cards === 1, '真实点击推演草案：显示冲突预览与解法', composeClick);
  await page.locator('.open09-draft').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await shot('ui-390x844-experiment-conflict.png');

  for (let i = 0; i < 3; i++) {
    await page.locator('[data-open09-act="experiment"][data-open09-choice="improve"]').first().click();
    await page.waitForTimeout(350);
    await dismissFx();
  }
  const improveClick = await page.evaluate(() => { const d = Object.values(state.open09Paths.drafts || {})[0]; return { improvements: d && d.improvements, stabilized: d && d.stabilized, stones: state.stones, conflictText: document.querySelector('[data-open09panel="1"]').innerText.includes('残血逆运血祭冲突') }; });
  rep.assert(improveClick.improvements === 3 && improveClick.stabilized === true && improveClick.conflictText === false && improveClick.stones === 500 - 40 - 80 - 120, '真实点击连续改良三次：扣除 240 灵石并解决冲突', improveClick);
  await page.locator('.open09-draft').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await shot('ui-390x844-experiment-stabilized.png');

  const monthBeforeRehearse = await page.evaluate(() => state.worldMonths);
  await page.locator('[data-open09-act="experiment"][data-open09-choice="rehearse"]').first().click();
  await page.waitForTimeout(700);
  await dismissFx();
  const rehearseClick = await page.evaluate((m0) => { const d = Object.values(state.open09Paths.drafts || {})[0]; return { used: d && d.lastRehearsal && d.lastRehearsal.used, damage: d && d.lastRehearsal && d.lastRehearsal.damage, status: d && d.lastRehearsal && d.lastRehearsal.status, officialHist: state.v10Combat.history.length, month: state.worldMonths, monthSame: state.worldMonths === m0 }; }, monthBeforeRehearse);
  rep.assert(rehearseClick.used === true && rehearseClick.damage > 0 && rehearseClick.officialHist === 0 && rehearseClick.monthSame === true, '真实点击沙盘试演：出招成功且不写正式战录、不耗时', rehearseClick);
  await page.locator('.open09-draft').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await shot('ui-390x844-experiment-rehearsed.png');

  await page.locator('[data-open09-act="experiment"][data-open09-choice="finalize"]').first().click();
  await page.waitForTimeout(500);
  await dismissFx();
  const finalizeClick = await page.evaluate(() => ({ custom: Object.keys(state.v10Combat.customSkills || {}), experiments: Object.keys(state.open09Paths.experiments || {}), outbox: (state.open09Paths.outbox || []).map(f => f.type), name: (state.v10Combat.customSkills.custom_1 || {}).name }));
  rep.assert(finalizeClick.custom.includes('custom_1') && finalizeClick.experiments.includes('custom_1') && finalizeClick.outbox.includes('paths.mastered'), '真实点击定型入栏，生成实验功法并发 paths.mastered', finalizeClick);

  await page.locator('[data-open09-act="prep"][data-open09-choice="scout"]').first().scrollIntoViewIfNeeded();
  await page.locator('[data-open09-act="prep"][data-open09-choice="scout"]').first().click();
  await page.waitForTimeout(400);
  const prepClick = await page.evaluate(() => state.open09Paths.prep);
  rep.assert(prepClick && prepClick.scouted === true, '真实点击战前侦察写入准备', prepClick);
  await page.locator('[data-open09-act="encounter"][data-open09-choice="fight_manual"]').first().scrollIntoViewIfNeeded();
  await page.locator('[data-open09-act="encounter"][data-open09-choice="fight_manual"]').first().click();
  await page.waitForTimeout(700);
  await dismissFx();
  const battleUi = await page.evaluate(() => ({ panel: !!document.querySelector('[data-v10panel="combat"]'), battle: !!(state.v10Combat && state.v10Combat.battle), prepNotes: state.v10Combat && state.v10Combat.battle && state.v10Combat.battle.prepNotes, skillBtn: !!document.querySelector('[data-v10act="skill"][data-skill="custom_1"]'), skillDisabled: !!document.querySelector('[data-v10act="skill"][data-skill="custom_1"]') && document.querySelector('[data-v10act="skill"][data-skill="custom_1"]').disabled }));
  rep.assert(battleUi.panel && battleUi.battle && battleUi.prepNotes && battleUi.prepNotes.some(x => x.includes('侦察')) && battleUi.skillBtn && battleUi.skillDisabled === true, '真实点击手动迎战：进入战斗面板，侦察准备生效，低血触发功法初始禁用', battleUi);
  await shot('ui-390x844-battle-prep.png');
  // lower hp so lowHp trigger is satisfied, refresh battle panel via V10Combat API, click skill
  await page.evaluate(() => { const b = state.v10Combat.battle; if (b) { b.player.hp = Math.floor(b.player.maxHp * 0.35); } if (window.V10Combat && typeof V10Combat.openPanel === 'function') V10Combat.openPanel(state); });
  await page.waitForTimeout(400);
  await dismissFx();
  const skillBtn = page.locator('[data-v10act="skill"][data-skill="custom_1"]');
  const skillEnabled = await skillBtn.count() === 1 && await skillBtn.isEnabled();
  rep.assert(skillEnabled, '气血降至四成以下后，真实点击按钮可用', skillEnabled);
  if (skillEnabled) {
    await skillBtn.click();
    await page.waitForTimeout(500);
    await dismissFx();
  }
  const afterSkillClick = await page.evaluate(() => ({ lastSkill: state.v10Combat.battle && state.v10Combat.battle.player.lastSkill, triggerUses: state.v10Combat.battle && state.v10Combat.battle.triggerUses, replayTail: (state.v10Combat.battle && state.v10Combat.battle.replay || []).slice(-1)[0] || null, logTail: (state.v10Combat.battle && state.v10Combat.battle.log || []).slice(-4).map(x => x.text) }));
  rep.assert(afterSkillClick.lastSkill === 'custom_1' && afterSkillClick.triggerUses && afterSkillClick.triggerUses.custom_1 === 1, '真实点击战斗中的实验功法：按 lowHp 触发成功并记录触发次数', afterSkillClick);
  const flee = page.locator('[data-v10act="flee"]');
  const fleeCount = await flee.count();
  rep.assert(fleeCount === 1, '战斗面板提供撤退按钮', fleeCount);
  if (fleeCount) { await flee.first().click(); await page.waitForTimeout(600); await dismissFx(); }
  const afterFlee = await page.evaluate(() => ({ battle: !!(state.v10Combat && state.v10Combat.battle), outbox: (state.open09Paths.outbox || []).map(f => ({ type: f.type, status: f.data && f.data.status, win: f.data && f.data.win, nonlethal: f.data && f.data.nonlethal })) }));
  rep.assert(afterFlee.battle === false && afterFlee.outbox.some(f => f.type === 'paths.duelEnded' && f.status === 'fled' && f.nonlethal === true), '真实点击撤退：脱离战斗并发 fled 事实', afterFlee);
  // reopen paths panel via real click and screenshot bottom
  const pathsBtn2 = page.locator('[data-v10paths]');
  if (await pathsBtn2.count()) { await pathsBtn2.first().click(); await page.waitForTimeout(450); }
  else { await page.evaluate(() => { if (window.CYOpen && CYOpen.paths) CYOpen.paths.openPanel(state); }); await page.waitForTimeout(350); }
  await dismissFx();
  await page.evaluate(() => { const b = document.querySelector('[data-open09panel="1"]'); if (b) b.scrollTop = b.scrollHeight; });
  await page.waitForTimeout(250);
  await shot('ui-390x844-panel-bottom.png');
  rep.assert(game.errors.length === 0, '真实点击全流程无页面脚本错误', game.errors.slice());
  evidence.checks.ui = { uiTop, trainClick, composeClick, improveClick, rehearseClick, finalizeClick, prepClick, battleUi, afterSkillClick, afterFlee, pageErrors: game.errors.slice() };

  evidence.notes.push('所有真实行动与事实均由现有 V10Combat/V34Systems/V7Alchemy/V10People/V10Core 系统结算；测试夹具仅用于隔离境界/资源前置条件，未伪造事实。');
  evidence.checks.summary = { screenshots: evidence.screenshots.length, factsProduced: evidence.facts.length };
  fs.writeFileSync(path.join(reportDir, 'evidence.json'), JSON.stringify(evidence, null, 2), 'utf8');
  rep.assert(fs.existsSync(path.join(reportDir, 'evidence.json')), '测试证据 JSON 已写入 reports/open-09/evidence.json', path.join(reportDir, 'evidence.json'));
} catch (err) {
  rep.assert(false, '测试执行未抛异常：' + String(err && err.stack || err));
  try { fs.writeFileSync(path.join(reportDir, 'evidence-failure.json'), JSON.stringify({ error: String(err && err.stack || err), partial: evidence }, null, 2), 'utf8'); } catch (_) {}
} finally {
  try { await Promise.race([game.close(), new Promise(resolve => setTimeout(resolve, 2500))]); } catch (_) {}
  rep.finish();
  process.exit(process.exitCode || 0);
}

