import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V10Story');
const game = await openGame();
const { page, errors, root } = game;

const V10_FILES = ['v10_lives_data.js','v10_sagas_a.js','v10_sagas_b.js','v10_sagas_c.js','v10_events_data.js','v10_story.js'];

async function injectV10(){
  const built = await page.evaluate(() => !!(window.V10Story && window.V10Data && V10Story.ensure));
  if (!built) {
    for (const f of V10_FILES) await page.addScriptTag({ path: path.join(root, 'src', f) });
    await page.evaluate(() => { try { delete V55Story.EVENTS.v7_plot_event; } catch(_){} });
    await page.addScriptTag({ path: path.join(root, 'src', 'v7_plot.js') });
  }
  await page.waitForTimeout(650);
}

try {
  await injectV10();

  console.log('\n[1] 数据规模、原创文本与结构完整性');
  {
    const fileCheck = {};
    for (const f of V10_FILES) {
      const src = fs.readFileSync(path.join(root, 'src', f), 'utf8');
      fileCheck[f] = {
        forbidden: /MutationObserver|归真减负|<\/script/.test(src),
        banned: /叮|震惊全场/.test(src)
      };
    }
    const plotSrc = fs.readFileSync(path.join(root, 'src', 'v7_plot.js'), 'utf8');
    const plotHooksOk = ['V10Story.onPlotResolved', 'V10Story.cardHtml', 'V10Story.tick'].every(token => plotSrc.includes(token));
    const res = await page.evaluate(() => {
      const S = V10Story, D = S.data;
      const stageTitles = [], stageTexts = [], evTitles = [], evTexts = [];
      const styleCounts = {};
      const prefixSet = new Set();
      const issues = [];
      for (const saga of S.SAGAS) {
        if (saga.stages.length < 6 || saga.stages.length > 15) issues.push('stageCount:' + saga.id);
        if ((saga.lifeId && !S.LIFE_BY_ID[saga.lifeId]) || !saga.summary || !Array.isArray(saga.cast) || saga.cast.length < 2) issues.push('meta:' + saga.id);
        if (!Array.isArray(saga.endings) || saga.endings.length < 2) issues.push('endings:' + saga.id);
        if (!saga.failEnding || !S.ENDING_BY_ID[saga.failEnding.endingId]) issues.push('failEnding:' + saga.id);
        const prefix = saga.stages[0].choices[0] && Object.keys(saga.stages[0].choices[0].flags || {})[0];
        if (!prefix) issues.push('prefix:' + saga.id);
        else prefixSet.add(prefix.replace(/_a$/, ''));
        let hasBranchJump = false, hasHidden = false, hasFail = false;
        const ids = new Set(saga.stages.map(st => st.id));
        saga.stages.forEach((st, i) => {
          stageTitles.push(st.title);
          stageTexts.push(st.text);
          styleCounts[st.style || saga.style] = (styleCounts[st.style || saga.style] || 0) + 1;
          if (!st.title || !st.text || st.text.length < 30) issues.push('stageText:' + saga.id + ':' + st.id);
          if (!st.say || !st.speaker) issues.push('dialogue:' + saga.id + ':' + st.id);
          if (!Array.isArray(st.choices) || st.choices.length < 3) issues.push('choices:' + saga.id + ':' + st.id);
          st.choices.forEach(c => {
            if (!c.label || !c.outcome || c.outcome.length < 10) issues.push('choiceText:' + saga.id + ':' + st.id);
            if (c.fail) hasFail = true;
            if (c.hidden) {
              hasHidden = true;
              if (!c.req || !c.req.flag) issues.push('hiddenReq:' + saga.id + ':' + st.id);
            }
            if (c.ending && !S.ENDING_BY_ID[c.ending]) issues.push('choiceEnding:' + saga.id + ':' + c.ending);
            if (c.next && c.next !== 'END') {
              if (!ids.has(c.next)) issues.push('nextMissing:' + saga.id + ':' + st.id + ':' + c.next);
              if (c.next !== saga.stages[i + 1].id) hasBranchJump = true;
            }
          });
        });
        if (!hasHidden) issues.push('noHidden:' + saga.id);
        if (!hasFail) issues.push('noFail:' + saga.id);
        if (!hasBranchJump) issues.push('noBranchJump:' + saga.id);
        saga.endings.forEach(e => { if (!S.ENDING_BY_ID[e.endingId]) issues.push('endingMissing:' + saga.id + ':' + e.endingId); });
      }
      for (const e of S.EVENTS) {
        evTitles.push(e.title);
        evTexts.push(e.text);
        styleCounts[e.style] = (styleCounts[e.style] || 0) + 1;
        if (!e.title || !e.text || e.text.length < 30) issues.push('eventText:' + e.id);
        if (!Array.isArray(e.choices) || e.choices.length < 3) issues.push('eventChoices:' + e.id);
        e.choices.forEach(c => { if (!c.label || !c.outcome || c.outcome.length < 8) issues.push('eventChoice:' + e.id); });
        if (!Array.isArray(e.age) || e.age.length !== 2) issues.push('eventAge:' + e.id);
      }
      const lifeIssues = [];
      for (const l of S.LIVES) {
        if (!l.name || !l.epithet || !l.opening || !l.truthHint) lifeIssues.push('text:' + l.id);
        if (!l.ability || !l.ability.name || !l.ability.desc || !l.ability.mods) lifeIssues.push('ability:' + l.id);
        if (!Array.isArray(l.growth) || l.growth.length < 3) lifeIssues.push('growth:' + l.id);
        if (!l.nemesis || !l.nemesis.name || !l.nemesis.title || !Array.isArray(l.nemesis.lines) || l.nemesis.lines.length < 2) lifeIssues.push('nemesis:' + l.id);
        if (!Array.isArray(l.endings) || l.endings.length < 2) lifeIssues.push('endings:' + l.id);
        if (!S.SAGA_BY_ID[l.sagaId]) lifeIssues.push('saga:' + l.id);
        if (S.lifeExclusiveEvents(l.id).length < 1) lifeIssues.push('exclusiveEvent:' + l.id);
      }
      const endingIssues = [];
      for (const e of S.ENDINGS) {
        if (!e.name || !e.text || !e.grade) endingIssues.push('endingText:' + e.id);
        if (e.truth && !S.TRUTH_BY_ID[e.truth]) endingIssues.push('endingTruth:' + e.id);
      }
      const butterflyIssues = [];
      for (const b of S.BUTTERFLIES) {
        if (!b.title || !b.text || !Array.isArray(b.choices) || b.choices.length < 3) butterflyIssues.push('bf:' + b.id);
        if (!(b.delayMonths > 0)) butterflyIssues.push('bfDelay:' + b.id);
        b.choices.forEach(c => { if (!c.label || !c.outcome) butterflyIssues.push('bfChoice:' + b.id); });
      }
      const mapOk = Object.entries(D.plotButterflies || {}).every(([, v]) => !!S.BUTTERFLY_BY_ID[v.id]);
      const unique = arr => new Set(arr).size === arr.length;
      return {
        version: S.version,
        counts: {
          lives: S.lifeCount, sagas: S.sagaCount, stages: S.stageCount, standalone: S.standaloneCount,
          events: S.eventCount, endings: S.endingCount, truths: S.truthCount, butterflies: S.butterflyCount
        },
        api: ['ensure','tick','visible','panelHtml','openPanel','cardHtml','buildScene','resolveChoice','startSaga','checkReq','addTruth','addButterfly','recordEnding','breakDao','truthUnlocked'].every(k => typeof S[k] === 'function'),
        issues: issues.slice(0, 20), issueCount: issues.length,
        lifeIssues: lifeIssues.slice(0, 10), endingIssues, butterflyIssues, mapOk,
        uniqueStageTitles: unique(stageTitles), uniqueStageTexts: unique(stageTexts), uniqueEvTitles: unique(evTitles), uniqueEvTexts: unique(evTexts),
        uniqueLifeNames: unique(S.LIVES.map(l => l.name)), uniqueSagaNames: unique(S.SAGAS.map(s => s.name)),
        uniqueEndingNames: unique(S.ENDINGS.map(e => e.name)), uniqueTruthNames: unique(S.TRUTHS.map(t => t.name)),
        styleCounts, styleList: [...new Set(Object.keys(styleCounts))].sort(),
        prefixCount: prefixSet.size,
        hasUltimate: typeof D.ultimateTruth === 'string' && D.ultimateTruth.length > 80,
        hiddenEnding: !!S.ENDING_BY_ID.end_po_ju_zhe,
        liveCountsMatch: S.lifeCount === S.LIVES.length && S.sagaCount === S.SAGAS.length && S.stageCount === S.SAGAS.reduce((a, s) => a + s.stages.length, 0),
        eventCountOk: S.eventCount === S.stageCount + S.standaloneCount
      };
    });
    assert(res.version === '10.0.0' && res.api, 'V10Story 版本 10.0.0 且导出完整运行时接口');
    assert(res.counts.lives >= 20, `特殊人生剧本 ${res.counts.lives} 种（≥20）`);
    assert(res.counts.sagas >= 30, `连续剧情线 ${res.counts.sagas} 条（≥30）`);
    assert(res.counts.stages >= 180 && res.liveCountsMatch, `剧情线共 ${res.counts.stages} 幕（每条 6—15 阶段，实际 7 阶段）`);
    assert(res.counts.events >= 300 && res.eventCountOk, `原创剧情事件 ${res.counts.events} 个（${res.counts.stages} 幕 + ${res.counts.standalone} 独立事件，≥300）`);
    assert(res.counts.endings >= 25, `重大人生结局 ${res.counts.endings} 种（≥25），含隐藏结局「破局者」=${res.hiddenEnding}`);
    assert(res.counts.truths === 7 && res.hasUltimate && res.counts.butterflies >= 15, `真相碎片 ${res.counts.truths} 枚 + 终极真相，蝴蝶效应 ${res.counts.butterflies} 条`);
    assert(res.issueCount === 0, `每条剧情线均有 ≥3 选项、分支跳转、隐藏条件、失败路线、多结局与角色对白${res.issueCount ? '；问题：' + res.issues.join(',') : ''}`);
    assert(res.lifeIssues.length === 0 && res.endingIssues.length === 0 && res.butterflyIssues.length === 0 && res.mapOk, '24 种人生能力/成长/宿敌/结局、32 种结局与 19 条蝴蝶效应数据完整，v7 映射全部命中');
    assert(res.uniqueLifeNames && res.uniqueSagaNames && res.uniqueEndingNames && res.uniqueTruthNames, '人生、剧情线、结局、真相命名均唯一，无重复改名凑数');
    assert(res.uniqueStageTitles && res.uniqueStageTexts && res.uniqueEvTitles && res.uniqueEvTexts, '224 幕与 84 则独立事件的标题和正文全局唯一');
    assert(res.styleList.length >= 5 && ['悲壮','热血','幽默','悬疑','温情'].every(s => res.styleCounts[s] > 0), `五种文风齐备：${res.styleList.map(k => k + ' ' + res.styleCounts[k]).join(' / ')}`);
    assert(res.prefixCount === res.counts.sagas, `32 条剧情线各自拥有独立的隐藏旗标体系（${res.prefixCount} 组）`);
    const badFiles = Object.entries(fileCheck).filter(([, v]) => v.forbidden || v.banned).map(([k, v]) => k + ':' + JSON.stringify(v));
    assert(badFiles.length === 0 && plotHooksOk, `V10 源码不含构建禁用串与模板禁用词，v7_plot 接入钩子完整${badFiles.length ? '：' + badFiles.join(',') : ''}${plotHooksOk ? '' : '：v7_plot 钩子缺失'}`);
  }

  console.log('\n[2] 创角选择人生剧本 → 出生 → 进入 V10 人生线首幕');
  {
    await page.selectOption('#v10OnboardSelect', 'xian_di_zhuan_shi');
    await page.waitForTimeout(120);
    const pending = await page.evaluate(() => V10Story.getPendingLife() && V10Story.getPendingLife().id);
    assert(pending === 'xian_di_zhuan_shi', '创角下拉选择「仙帝转世」后记为下一世/本世剧本');
    await page.click('#startGame');
    await page.waitForTimeout(450);
    const res = await page.evaluate(() => {
      const D = V34Destiny;
      const first = D.currentScene();
      const lifeStart = {
        lifeId: state.v10Story && state.v10Story.lifeId,
        lives: state.v10Legacy && state.v10Legacy.livesPlayed.map(x => x.lifeId),
        saga: state.v10Story && state.v10Story.saga && state.v10Story.saga.sagaId,
        birthTitle: first && first.title,
        birthTag: first && first.tag
      };
      const birthChoice = first ? first.choices[0] : null;
      const r1 = D.chooseCurrentBranch(0);
      const v10Scene = D.currentScene();
      const stage1 = {
        title: v10Scene && v10Scene.title,
        tag: v10Scene && v10Scene.tag,
        choices: v10Scene ? v10Scene.choices.length : 0,
        storyEvent: v10Scene && v10Scene.storyEvent,
        hasRun: !!(v10Scene && v10Scene.choices[0] && typeof v10Scene.choices[0].run === 'function'),
        active: state.mingTu.active
      };
      const r2 = D.chooseCurrentBranch(0);
      const v = state.v10Story;
      const sched = state.v55Story.scheduled.filter(x => x.meta && x.meta.v10Kind === 'saga' && x.meta.stageId === 's2');
      const meta = sched.length ? { kind:'v55Story', id:'v10_hidden_probe', eventId:'v10_story_event', scheduleId:sched[0].id, causalKey:sched[0].meta.causalKey } : null;
      const probe = meta ? V10Story.buildScene(state, meta, V55Story.EVENTS.v10_story_event) : null;
      return {
        lifeStart, birthChoice: !!birthChoice, r1ok: r1 && r1.ok, r2ok: r2 && r2.ok, stage1,
        after: { stageId:v.saga.stageId, status:v.saga.status, flags:Object.keys(v.flags), stages:v.stats.stages, choices:v.stats.choices, scheduled:sched.length },
        hiddenProbe: probe ? { title:probe.title, choices:probe.choices.map(c => c.label), count:probe.choices.length } : null
      };
    });
    assert(res.lifeStart.lifeId === 'xian_di_zhuan_shi' && res.lifeStart.saga === 'saga_xian_di', '创角选定的人生剧本生效，绑定专属剧情线「帝魂蒙尘」');
    assert(res.lifeStart.lives.length === 1 && res.lifeStart.lives[0] === 'xian_di_zhuan_shi', '新档只生成 1 份人生记录，无重复创建与重复计入轮回');
    assert(res.birthChoice && res.r1ok && res.stage1.title === '雪夜帝纹' && /人生剧本 · 仙帝转世/.test(res.stage1.tag || ''), '出生结算后当前场景自动进入 V10 人生线首幕「雪夜帝纹」');
    assert(res.stage1.choices >= 3 && res.stage1.hasRun && res.stage1.storyEvent === 'v10_story_event', 'V10 场景由 v10_story_event 驱动，选项可执行且具备 ≥3 种解法');
    assert(res.r2ok && res.after.stageId === 's2' && res.after.flags.includes('xd_a') && res.after.stages === 1 && res.after.scheduled >= 1, '选择首幕选项 0 后写入旗标 xd_a、推进到 s2 并排期下一幕');
    assert(res.hiddenProbe && res.hiddenProbe.title === '旧部寻来' && res.hiddenProbe.count === 4, '持有 xd_a 后，第二幕场景出现第 4 个隐藏选项（隐藏条件生效）');
  }

  console.log('\n[3] 全部 32 条剧情线：正常结局、隐藏分支、失败路线与隐藏结局');
  {
    const res = await page.evaluate(() => {
      const S = V10Story;
      const base = {
        created:true, mortalV4:true, name:'试道者', worldSeed:'v10-sim', worldMonths:100, ageMonths:240,
        realm:2, layer:1, stones:100, hp:50, heartDemon:0, karma:{ good:0, insight:0 }, bag:{}, flags:{}, standing:{}, unlock40:{}, stats:{},
        mingTu:{ queue:[], active:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99 },
        v55Story:{ version:1, startedAt:100, ageStart:0, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, seq:0, origin:null, lastCausal:null, reincarnated:false }
      };
      const mk = (sagaId) => {
        const s = JSON.parse(JSON.stringify(base));
        S.ensure(s);
        const saga = S.SAGA_BY_ID[sagaId];
        s.v10Story.lifeId = saga.lifeId || s.v10Story.lifeId;
        s.v10Story.saga = { sagaId, stageId:saga.stages[0].id, status:'active', startedAt:100, visits:{}, failed:false, endingId:null };
        s.v10Story.flags = {}; s.v10Story.current = null; s.v10Story.history = [];
        s.v10Story.stats = { stages:0, choices:0, butterflies:0, events:0, sagas:0 };
        s.v10Legacy.endings = []; s.v10Legacy.truths = []; s.v10Legacy.sagasDone = [];
        return s;
      };
      const play = (sagaId, chooser, truths) => {
        const s = mk(sagaId);
        if (truths) s.v10Legacy.truths = S.TRUTHS.map(t => t.id).slice(0, truths);
        const saga = S.SAGA_BY_ID[sagaId];
        let steps = 0, text = '';
        while (s.v10Story.saga.status === 'active' && steps < 24) {
          const stId = s.v10Story.saga.stageId;
          const stage = saga.stages.find(x => x.id === stId);
          if (!stage) return { error:'missing stage ' + stId };
          const idx = chooser(stage, steps, s);
          const meta = { v10Kind:'saga', sagaId, stageId:stId, causalKey:'sim:' + sagaId + ':' + stId + ':' + steps };
          const r = S.resolveStage(s, meta, idx);
          text = r && r.text || '';
          steps++;
        }
        return {
          status:s.v10Story.saga.status, endingId:s.v10Story.saga.endingId, failed:s.v10Story.saga.failed, steps,
          flags:Object.keys(s.v10Story.flags), endingCount:s.v10Legacy.endings.length, lastEnding:s.v10Legacy.endings.slice(-1)[0],
          textTail:text.slice(-36), truthCount:s.v10Legacy.truths.length
        };
      };
      const out = [];
      for (const saga of S.SAGAS) {
        const normal = saga.endings.filter(e => !e.hidden && !(e.when && e.when.truthsAll));
        const hiddenDef = saga.endings.find(e => e.hidden && e.when && e.when.truthsAll);
        const all0 = play(saga.id, () => 0);
        const all1 = play(saga.id, () => 1);
        const failStageIdx = saga.stages.findIndex(st => st.choices.some(c => c.fail));
        const fail = play(saga.id, (st) => {
          const fi = st.choices.findIndex(c => c.fail);
          if (fi >= 0) return fi;
          const curIdx = saga.stages.findIndex(x => x.id === st.id);
          for (let j = 0; j < st.choices.length; j++) {
            const nx = st.choices[j].next;
            const ni = saga.stages.findIndex(x => x.id === nx);
            if (ni >= 0 && ni > curIdx && ni <= failStageIdx) return j;
          }
          return 0;
        });
        const hsStage = saga.stages.find(st => st.choices.some(c => c.hidden));
        const hsChoiceIdx = hsStage.choices.findIndex(c => c.hidden);
        const hsFlag = hsStage.choices[hsChoiceIdx].req.flag;
        const preChoice = {};
        saga.stages.forEach(st => {
          if (st.id === hsStage.id) return;
          st.choices.forEach((c, j) => { if (c.flags && c.flags[hsFlag]) preChoice[st.id] = j; });
        });
        const hiddenChooser = (st) => {
          if (st.choices.some(c => c.hidden)) return st.choices.findIndex(c => c.hidden);
          if (preChoice[st.id] !== undefined) return preChoice[st.id];
          return 0;
        };
        const hidden = play(saga.id, hiddenChooser);
        let hiddenEnding = null;
        if (hiddenDef) hiddenEnding = play(saga.id, hiddenChooser, S.TRUTHS.length);
        // 隐藏选项在无旗标时不可见，有旗标时可见
        const sNo = mk(saga.id), sYes = mk(saga.id);
        const hs = saga.stages.find(st => st.choices.some(c => c.hidden));
        const hIdx = hs.choices.findIndex(c => c.hidden);
        const reqFlag = hs.choices[hIdx].req.flag;
        const metaNo = { v10Kind:'saga', sagaId:saga.id, stageId:hs.id, id:'probe_no', causalKey:'probe:no:' + saga.id };
        const metaYes = { v10Kind:'saga', sagaId:saga.id, stageId:hs.id, id:'probe_yes', causalKey:'probe:yes:' + saga.id };
        const scNo = S.buildScene(sNo, metaNo, V55Story.EVENTS.v10_story_event);
        sYes.v10Story.flags[reqFlag] = true;
        const scYes = S.buildScene(sYes, metaYes, V55Story.EVENTS.v10_story_event);
        const hiddenLabel = hs.choices[hIdx].label;
        out.push({
          id:saga.id, stages:saga.stages.length,
          expected0:normal[0] && normal[0].endingId, expected1:normal[1] && normal[1].endingId,
          expectedFail:saga.failEnding.endingId,
          all0, all1, fail, hidden, hiddenEnding, hiddenDef:!!hiddenDef,
          visNo:scNo ? scNo.choices.length : 0, visYes:scYes ? scYes.choices.length : 0,
          hiddenLeaked:scNo ? scNo.choices.some(c => c.label === hiddenLabel) : true,
          hiddenShown:scYes ? scYes.choices.some(c => c.label === hiddenLabel) : false
        });
      }
      return out;
    });
    const bad0 = res.filter(r => r.all0.status !== 'done' || r.all0.endingId !== r.expected0);
    const bad1 = res.filter(r => r.all1.status !== 'done' || r.all1.endingId !== r.expected1);
    const badFail = res.filter(r => r.fail.status !== 'failed' || r.fail.endingId !== r.expectedFail || !r.fail.lastEnding || r.fail.lastEnding.endingId !== r.expectedFail);
    const badHidden = res.filter(r => r.hidden.status !== 'done' || r.hidden.steps >= r.stages || r.visNo !== 3 || r.visYes !== 4 || r.hiddenLeaked || !r.hiddenShown);
    const hiddenSagas = res.filter(r => r.hiddenDef);
    const badHiddenEnd = hiddenSagas.filter(r => !r.hiddenEnding || r.hiddenEnding.endingId !== 'end_po_ju_zhe' || r.hiddenEnding.truthCount !== 7);
    const hiddenNotAuto = hiddenSagas.filter(r => r.hidden.endingId === 'end_po_ju_zhe');
    assert(res.length === 32, `逐条跑完 ${res.length} 条剧情线（每条 7 阶段）`);
    assert(bad0.length === 0, `全选 0 路线均抵达第一结局（a + w0 旗标）${bad0.length ? '；异常：' + bad0.map(x => x.id + ':' + x.all0.endingId).join(',') : ''}`);
    assert(bad1.length === 0, `全选 1 路线均抵达第二结局（b 旗标）${bad1.length ? '；异常：' + bad1.map(x => x.id + ':' + x.all1.endingId).join(',') : ''}`);
    assert(badFail.length === 0, `每条线都有可触发的失败路线并记录对应失败结局${badFail.length ? '；异常：' + badFail.map(x => x.id + ':' + x.fail.endingId).join(',') : ''}`);
    assert(badHidden.length === 0, `每条线隐藏选项在条件不足时隐藏、满足时出现，并可跳转捷径通关（跳过 ${res[0].stages - res[0].hidden.steps} 幕以上）${badHidden.length ? '；异常：' + badHidden.map(x => x.id).join(',') : ''}`);
    assert(hiddenSagas.length === 3 && badHiddenEnd.length === 0, `集齐 7 枚真相并走隐藏线时，${hiddenSagas.length} 条真相线均抵达隐藏结局「破局者」${badHiddenEnd.length ? '；异常：' + badHiddenEnd.map(x => x.id).join(',') : ''}`);
    assert(hiddenNotAuto.length === 0, '未走隐藏线时，即便集齐真相也不会误触隐藏结局');
  }

  console.log('\n[4] 84 则独立剧情事件：全部可结算，隐藏条件随真相数量解锁');
  {
    const res = await page.evaluate(() => {
      const S = V10Story;
      const base = {
        created:true, mortalV4:true, name:'见闻者', worldSeed:'v10-ev', worldMonths:100, ageMonths:240,
        realm:2, layer:1, stones:100, hp:50, heartDemon:0, karma:{ good:0, insight:0 }, bag:{}, flags:{}, standing:{}, unlock40:{}, stats:{},
        mingTu:{ queue:[], active:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99 },
        v55Story:{ version:1, startedAt:100, ageStart:0, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, seq:0, origin:null, lastCausal:null, reincarnated:false }
      };
      const mk = () => {
        const s = JSON.parse(JSON.stringify(base));
        S.ensure(s);
        s.v10Story.saga.status = 'done';
        return s;
      };
      const results = [];
      for (const e of S.EVENTS) {
        const s0 = mk();
        const meta = { v10Kind:'event', eventId:e.id, id:'probe_ev_' + e.id, causalKey:'probe_ev:' + e.id };
        const sc0 = S.buildScene(s0, meta, V55Story.EVENTS.v10_story_event);
        const normalCount = e.choices.filter(c => !c.hidden).length;
        const hiddenLabels = e.choices.filter(c => c.hidden).map(c => c.label);
        const leakedAtZero = sc0 ? sc0.choices.some(c => hiddenLabels.includes(c.label)) : true;
        const s1 = mk();
        S.addTruth(s1, 'truth_01', { silent:true });
        const sc1 = S.buildScene(s1, meta, V55Story.EVENTS.v10_story_event);
        const hiddenShown = hiddenLabels.length ? (sc1 && hiddenLabels.every(lb => sc1.choices.some(c => c.label === lb))) : true;
        const r = S.resolveEvent(s1, meta, 0);
        const hiddenIdx = e.choices.findIndex(c => c.hidden);
        let hiddenResolve = null;
        if (hiddenIdx >= 0) {
          const s2 = mk();
          S.addTruth(s2, 'truth_01', { silent:true });
          hiddenResolve = S.resolveEvent(s2, { v10Kind:'event', eventId:e.id, id:'probe_evh_' + e.id, causalKey:'probe_evh:' + e.id }, hiddenIdx);
        }
        results.push({
          id:e.id, title:e.title, lifeId:e.lifeId || '',
          choices:sc0 ? sc0.choices.length : 0, normalCount, hiddenCount:hiddenLabels.length,
          leakedAtZero, hiddenShown,
          resolvedText:r && r.text, expectedOutcome:e.choices[0].outcome,
          seen:!!s1.v10Legacy.seenEvents[e.id], seenInStory:s1.v10Story.seenEventIds.includes(e.id),
          hiddenText:hiddenResolve ? hiddenResolve.text : '', hiddenOutcome:hiddenIdx >= 0 ? e.choices[hiddenIdx].outcome : ''
        });
      }
      return results;
    });
    const badScene = res.filter(r => r.choices < r.normalCount || r.choices < 3);
    const badLeak = res.filter(r => r.hiddenCount > 0 && (r.leakedAtZero || !r.hiddenShown));
    const badResolve = res.filter(r => !r.resolvedText || r.resolvedText !== r.expectedOutcome || !r.seen || !r.seenInStory);
    const badHiddenResolve = res.filter(r => r.hiddenCount > 0 && r.hiddenText !== r.hiddenOutcome);
    assert(res.length === 84, `84 则独立事件全部进入事件库（另有 224 幕剧情线事件，共 308 个）`);
    assert(badScene.length === 0, `全部独立事件至少 3 个可见选项，隐藏选项不占用常规解法${badScene.length ? '；异常：' + badScene.map(x => x.id).join(',') : ''}`);
    assert(badLeak.length === 0, `0 真相碎片时隐藏选项不泄露；持有 ≥1 枚真相后隐藏选项出现${badLeak.length ? '；异常：' + badLeak.map(x => x.id).join(',') : ''}`);
    assert(badResolve.length === 0, `每个独立事件均可结算，正文回显、当前世与跨世见闻记录同步${badResolve.length ? '；异常：' + badResolve.map(x => x.id).join(',') : ''}`);
    assert(badHiddenResolve.length === 0, '隐藏选项在满足条件后也可实际结算并回显对应结局文本');
    const lifeEvents = res.filter(r => r.lifeId).length;
    assert(lifeEvents === 24 && new Set(res.map(r => r.title)).size === 84, `24 则人生专属事件绑定对应人生剧本，84 则事件标题无重复`);
  }

  console.log('\n[5] 蝴蝶效应：v7 跨百年映射、到期回响、跨世携带与轮回后触发');
  {
    const res = await page.evaluate(async () => {
      const S = V10Story;
      const snap = JSON.parse(JSON.stringify(state));
      const clean = () => {
        state = JSON.parse(JSON.stringify(snap));
        state.created = true; state.mortalV4 = true; state.mortalDead = false;
        state.worldMonths = 100; state.ageMonths = 240;
        state.v55Story = { version:1, startedAt:100, ageStart:0, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, seq:0, origin:null, lastCausal:null, reincarnated:false };
        state.mingTu = { queue:[], active:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99 };
        delete state.v10Story; delete state.v10Legacy;
        S.ensure(state);
        state.v10Story.saga.status = 'done';
        state.v10Story.current = null;
        state.v10Story.nextEventAt = 99999; state.v10Story.nextSagaAt = 99999;
        S.clearPendingLife();
      };
      // v7 模板映射
      clean();
      const gains = [];
      const r1 = V7Plot.resolve(state, 'v7_plot_event', 0, { plotId:'p_child_fever' });
      const bf1 = state.v10Legacy.butterflies.find(b => b.defId === 'bf_saved_child');
      const r2 = V7Plot.resolve(state, 'v7_plot_event', 2, { plotId:'p_old_enemy' });
      const bf2 = state.v10Legacy.butterflies.find(b => b.defId === 'bf_spared_enemy');
      const v7info = {
        gains:r1 && r1.gains, hasGain:!!(r1 && r1.gains.some(g => /蝴蝶效应：幼年救下的孩子（120 年后回响）/.test(g))),
        bf1:bf1 ? { delay:bf1.dueAt - bf1.createdAt, crossLife:bf1.crossLife, status:bf1.status, source:bf1.source } : null,
        bf2:bf2 ? { delay:bf2.dueAt - bf2.createdAt, crossLife:bf2.crossLife, status:bf2.status } : null,
        pending: S.visible(state).butterflies.pending.map(b => b.defId + ':' + b.monthsLeft)
      };
      // 到期回响生命周期
      clean();
      state.worldMonths = 100;
      const entry = S.addButterfly(state, { id:'bf_old_debt' }, { source:'test', title:'旧债' });
      const dueAt = entry.dueAt;
      state.worldMonths = dueAt - 1;
      S.tick(state, state.worldMonths);
      const early = { status:entry.status, scheduled:state.v55Story.scheduled.filter(x => x.meta && x.meta.v10Kind === 'butterfly').length };
      state.worldMonths = dueAt;
      S.tick(state, state.worldMonths);
      const onDue = { status:entry.status, cur:state.v10Story.current && state.v10Story.current.meta && state.v10Story.current.meta.v10Kind, scheduled:state.v55Story.scheduled.filter(x => x.meta && x.meta.v10Kind === 'butterfly').length };
      state.worldMonths = dueAt + 1;
      V55Story.tick(state, state.worldMonths);
      const sc = V34Destiny.currentScene();
      const sceneInfo = sc ? { title:sc.title, tag:sc.tag, choices:sc.choices.length } : null;
      const r = sc ? V34Destiny.chooseCurrentBranch(0) : null;
      const after = { ok:r && r.ok, status:entry.status, outcome:entry.outcome || '', resolved:state.v10Legacy.butterflies.filter(b => b.status === 'resolved').length };
      // 跨世：v10Legacy 随轮回携带，旧蝴蝶在下一世到期触发
      clean();
      state.worldMonths = 100;
      S.addTruth(state, 'truth_01', { silent:true });
      S.addTruth(state, 'truth_02', { silent:true });
      S.recordEnding(state, 'end_xian_di_gui_lai', { source:'test' });
      const cross = S.addButterfly(state, { id:'bf_freed_prisoner' }, { source:'test', title:'旧日释放' });
      const crossDue = cross.dueAt;
      const oldLife = state.v10Story.lifeId;
      const legacyBefore = { truths:state.v10Legacy.truths.slice(), endings:state.v10Legacy.endings.map(e => e.endingId), lives:state.v10Legacy.livesPlayed.length };
      S.selectLife('tian_sheng_fei_ti');
      const rr = S.reincarnateWithLife('tian_sheng_fei_ti');
      const afterReinc = {
        ok:rr.ok, life:rr.life && rr.life.id, returned:state.v10Story.lifeId, saga:state.v10Story.saga.sagaId,
        truths:state.v10Legacy.truths.slice(), endings:state.v10Legacy.endings.map(e => e.endingId),
        bf:state.v10Legacy.butterflies.map(b => ({ id:b.id, defId:b.defId, status:b.status, dueAt:b.dueAt, crossLife:b.crossLife })),
        lives:state.v10Legacy.livesPlayed.map(x => x.lifeId), stats:state.v10Story.stats, age:state.ageMonths,
        oldLife
      };
      // 下一世到期：清掉出生排期，直接验证跨世蝴蝶被 tick 激活并结算
      state.worldMonths = crossDue;
      state.v55Story.scheduled = []; state.v55Story.pending = [];
      state.v10Story.saga.status = 'done'; state.v10Story.current = null;
      state.v10Story.nextEventAt = 99999; state.v10Story.nextSagaAt = 99999;
      S.tick(state, state.worldMonths);
      const crossEntry = state.v10Legacy.butterflies.find(b => b.defId === 'bf_freed_prisoner');
      const crossTriggered = { status:crossEntry.status, dueAt:crossEntry.dueAt, wm:state.worldMonths };
      const rb = S.resolveButterfly(state, { v10Kind:'butterfly', butterflyId:crossEntry.id, defId:'bf_freed_prisoner' }, 0);
      const crossResolved = { status:crossEntry.status, text:rb.text, outcome:crossEntry.outcome, truthAfter:state.v10Legacy.truths.length };
      return { v7info, early, onDue, sceneInfo, after, crossDue, legacyBefore, afterReinc, crossTriggered, crossResolved };
    });
    assert(res.v7info.hasGain && res.v7info.bf1 && res.v7info.bf1.delay === 1440 && res.v7info.bf1.crossLife && res.v7info.bf1.status === 'pending', 'v7 模板 p_child_fever:0 触发蝴蝶效应「幼年救下的孩子」，排期 1440 月（120 年）且可跨世');
    assert(res.v7info.bf2 && res.v7info.bf2.delay === 1200 && res.v7info.bf2.crossLife, 'v7 模板 p_old_enemy:2 触发「放过旧敌」，排期 1200 月（100 年）');
    assert(res.early.status === 'pending' && res.early.scheduled === 0, '蝴蝶效应到期前不触发、不占排期');
    assert(res.onDue.status === 'triggered' && res.onDue.cur === 'butterfly' && res.onDue.scheduled === 1, '到期当月转化为待回响场景并写入排期');
    assert(res.sceneInfo && res.sceneInfo.title && /蝴蝶效应/.test(res.sceneInfo.tag || '') && res.sceneInfo.choices >= 3, '蝴蝶效应场景可正常显示，标题/标签/选项完整');
    assert(res.after.ok && res.after.status === 'resolved' && res.after.resolved === 1 && res.after.outcome.length > 10, '结算后蝴蝶状态变为 resolved，记录结局文本并进入已落定列表');
    assert(res.afterReinc.ok && res.afterReinc.life === 'tian_sheng_fei_ti' && res.afterReinc.returned === 'tian_sheng_fei_ti' && res.afterReinc.saga === 'saga_fei_ti', '择定「天生废体」转世后，新一世绑定对应人生剧本与剧情线');
    assert(res.afterReinc.truths.length >= 2 && res.afterReinc.endings.includes('end_xian_di_gui_lai') && res.afterReinc.bf.some(b => b.defId === 'bf_freed_prisoner' && b.dueAt === res.crossDue && b.crossLife), '跨世携带真相碎片、人生结局与待回响蝴蝶效应，到期时间保持不变');
    assert(res.afterReinc.lives.length === 2 && res.afterReinc.age === 0 && res.afterReinc.stats.stages === 0, '轮回后 0 岁开局，人生记录与统计正确重置，旧世记录保留');
    assert(res.crossTriggered.status === 'triggered' && res.crossTriggered.wm === res.crossDue, '上一世的蝴蝶效应在下一世到期时被 tick 正常激活');
    assert(res.crossResolved.status === 'resolved' && res.crossResolved.text.length > 10 && res.crossResolved.truthAfter >= 2, '跨世回响可结算并保留真相累积');
  }

  console.log('\n[6] 真相碎片、隐藏真相、重大结局、旧档兼容与确定性随机');
  {
    const res = await page.evaluate(() => {
      const S = V10Story;
      const base = {
        created:true, mortalV4:true, name:'问真者', worldSeed:'v10-truth', worldMonths:100, ageMonths:240,
        realm:2, layer:1, stones:100, hp:50, heartDemon:0, karma:{ good:0, insight:0 }, bag:{}, flags:{}, standing:{}, unlock40:{}, stats:{},
        mingTu:{ queue:[], active:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99 },
        v55Story:{ version:1, startedAt:100, ageStart:0, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, seq:0, origin:null, lastCausal:null, reincarnated:false }
      };
      const mk = () => { const s = JSON.parse(JSON.stringify(base)); S.ensure(s); return s; };
      // 结局与真相
      const s = mk();
      const htmlBefore = S.panelHtml(s);
      const beforeBreak = S.breakDao(s);
      const added = [];
      for (const t of S.TRUTHS) added.push(S.addTruth(s, t.id, { silent:true }));
      const dup = S.addTruth(s, 'truth_01', { silent:true });
      const afterAll = { count:s.v10Legacy.truths.length, unlocked:S.truthUnlocked(s), can:S.canBreakDao(s), ultimate:!!s.v10Legacy.ultimateUnlocked, dup, added };
      const htmlAll = S.panelHtml(s);
      const br = S.breakDao(s);
      const afterBreak = {
        ok:br.ok, ending:br.ending && br.ending.endingId, broke:!!s.v10Story.flags.brokeScript, world:!!s.v10Legacy.worldFlags.scriptBroken,
        endings:s.v10Legacy.endings.map(e => e.endingId), hasUltimate:typeof br.truth === 'string' && br.truth.length > 50
      };
      // 隐藏结局已收录且不重复
      const ecount = s.v10Legacy.endings.length;
      S.recordEnding(s, 'end_po_ju_zhe', { source:'test' });
      // 全局结局：凡人终老 / 逆伐天道 / 集齐真相破局
      const mkDead = (over) => {
        const x = mk();
        x.mortalDead = true; x.ageMonths = 720; x.heartDemon = 0; x.standing = { demonic:0 };
        Object.assign(x, over || {});
        return x;
      };
      const deadOld = mkDead();
      const g1 = S.checkEndings(deadOld);
      const g1again = S.checkEndings(deadOld);
      const deadHeaven = mkDead();
      deadHeaven.v10Story.flags.defeatedHeaven = true;
      const g2 = S.checkEndings(deadHeaven);
      const deadTruths = mkDead();
      deadTruths.mortalDead = false;
      S.TRUTHS.forEach(t => S.addTruth(deadTruths, t.id, { silent:true }));
      deadTruths.mortalDead = true;
      const g3 = S.checkEndings(deadTruths);
      // 隐藏结局条件（saga_tian_ji 全真相 + 隐藏路线已在 [3] 验证，此处验证条件函数直接判定）
      const hiddenCond = S.SAGA_BY_ID.saga_tian_ji.endings.find(e => e.hidden && e.when && e.when.truthsAll);
      // 旧档兼容：无 v10Story / v10Legacy，age≥60 月，自动从第 3 幕开始
      const old = JSON.parse(JSON.stringify(base));
      old.worldSeed = 'old-save-seed'; old.ageMonths = 720; old.worldMonths = 300;
      old.v10Story = undefined; old.v10Legacy = undefined;
      const ov = S.ensure(old);
      const oldInfo = {
        oldSave:ov.oldSave, mode:ov.mode, bound:ov.bound, lifeId:ov.lifeId, sagaStatus:ov.saga && ov.saga.status, sagaId:ov.saga && ov.saga.sagaId,
        migrated:!!ov.migration, viewUnbound:!!(S.view(old) && S.view(old).unbound),
        stats:ov.stats, legacyArrays:Array.isArray(old.v10Legacy.truths) && Array.isArray(old.v10Legacy.endings) && Array.isArray(old.v10Legacy.butterflies),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(old.v10Story))) === JSON.stringify(old.v10Story),
        visible:!!S.visible(old), panelLen:S.panelHtml(old).length
      };
      S.tick(old, old.worldMonths);
      oldInfo.tickScheduled = old.v55Story.scheduled.filter(x => x.meta && x.meta.v10Kind === 'saga').length;
      oldInfo.currentAlive = !!(old.v10Story.current && old.v10Story.current.key);
      oldInfo.tickThreads = (old.v10Story.threads || []).length;
      // 旧档再次 ensure 幂等
      const livesBefore = old.v10Legacy.livesPlayed.length;
      S.ensure(old);
      oldInfo.idempotent = old.v10Legacy.livesPlayed.length === livesBefore && old.v10Story.lifeId === oldInfo.lifeId && old.v10Story.mode === 'free';
      // 确定性随机
      const mkDet = (seed) => {
        const d = JSON.parse(JSON.stringify(base));
        d.worldSeed = seed; d.ageMonths = 12; d.worldMonths = 50;
        delete d.v10Story; delete d.v10Legacy;
        S.ensure(d);
        return d;
      };
      const detA = mkDet('det-seed'), detB = mkDet('det-seed'), detC = mkDet('det-seed');
      const originSig = d => JSON.stringify({
        f:d.v10Story.origin && d.v10Story.origin.familyId, p:d.v10Story.origin && d.v10Story.origin.placeId,
        pot:(d.v10Story.origin && d.v10Story.origin.potentials || []).map(x => x.id + ':' + x.tier),
        traits:(d.v10Story.traits || []).map(x => x.id)
      });
      const originsSeen = {};
      for (let i = 0; i < 12; i++) { const d = mkDet('det-multi-' + i); originsSeen[originSig(d)] = true; }
      const tickA = mkDet('det-tick'), tickB = mkDet('det-tick');
      tickA.v10Story.nextEventAt = 50; tickB.v10Story.nextEventAt = 50;
      tickA.v10Story.nextSagaAt = 50; tickB.v10Story.nextSagaAt = 50;
      S.tick(tickA, 50); S.tick(tickB, 50);
      const rowsA = tickA.v55Story.scheduled.filter(x => x.meta && (x.meta.v10Kind === 'event' || x.meta.v10Kind === 'saga')).map(x => x.id);
      const rowsB = tickB.v55Story.scheduled.filter(x => x.meta && (x.meta.v10Kind === 'event' || x.meta.v10Kind === 'saga')).map(x => x.id);
      // 实际寿尽流程：checkV4Lifespan 触发死亡时由 V10 钩子自动记录人生结局
      const savedState = state;
      const deadRun = JSON.parse(JSON.stringify(state));
      deadRun.mortalV4 = true; deadRun.realm = 0; deadRun.mortalDead = false; deadRun._deathRecorded = false;
      deadRun.heartDemon = 0; deadRun.standing = { demonic:0 }; deadRun.ageMonths = 12;
      deadRun.v10Story.flags = {}; deadRun.v10Story.globalEndingRecorded = false;
      deadRun.v10Legacy.truths = []; deadRun.v10Legacy.endings = [];
      state = deadRun;
      const died = V34Destiny.checkV4Lifespan(true);
      const deathInfo = {
        died, mortalDead:!!deadRun.mortalDead,
        recorded:!!(deadRun.v10Story && deadRun.v10Story.globalEndingRecorded),
        endings:deadRun.v10Legacy.endings.map(e => e.endingId)
      };
      const beforeSecond = deadRun.v10Legacy.endings.length;
      V34Destiny.checkV4Lifespan(false);
      deathInfo.secondNoDup = deadRun.v10Legacy.endings.length === beforeSecond;
      try { closeModal(); } catch(_){}
      state = savedState;
      try { renderGame(); } catch(_){}
      return {
        deathInfo,
        beforeBreak, afterAll, htmlHasBreak:htmlAll.includes('data-v10="breakDao"'), htmlBeforeHasBreak:htmlBefore.includes('data-v10="breakDao"'), htmlLockedCount:(htmlBefore.match(/？？？/g) || []).length,
        afterBreak, ecount, endingsUnique:new Set(s.v10Legacy.endings.map(e => e.endingId)).size,
        g1:g1 && g1.endingId, g1again, g2:g2 && g2.endingId, g3:g3 && g3.endingId,
        hiddenCond:!!hiddenCond,
        oldInfo,
        det: { sameLife:originSig(detA) === originSig(detB), sameSeedAgain:originSig(detB) === originSig(detC), distinct:Object.keys(originsSeen).length, lifeId:detA.v10Story.lifeId, mode:detA.v10Story.mode, tickSame:JSON.stringify(rowsA) === JSON.stringify(rowsB), rowsA }
      };
    });
    assert(res.beforeBreak.ok === false, '真相未集齐时无法触发「撕页破局」');
    assert(res.afterAll.count === 7 && res.afterAll.unlocked && res.afterAll.can && res.afterAll.ultimate && res.afterAll.dup === false, '集齐 7 枚真相后解锁终极真相，重复获得不叠加');
    assert(res.htmlHasBreak && !res.htmlBeforeHasBreak && res.htmlLockedCount >= 7, '面板在真相未解锁时显示「？？？」与线索，集齐后出现「撕页破局」按钮');
    assert(res.afterBreak.ok && res.afterBreak.ending === 'end_po_ju_zhe' && res.afterBreak.broke && res.afterBreak.world && res.afterBreak.hasUltimate, '撕页破局记录隐藏结局「破局者」，写入 brokeScript 与世界旗标 scriptBroken');
    assert(res.endingsUnique && res.afterBreak.endings.includes('end_po_ju_zhe'), '结局记录去重，隐藏结局正确收入跨世结局册');
    assert(res.g1 === 'end_fan_ren_zhong_lao' && res.g1again === null, '凡人寿终且无特殊条件时记录「凡人终老」，不重复结算');
    assert(res.g2 === 'end_ni_fa_tian_dao' && res.g3 === 'end_po_ju_zhe', '逆伐天道与集齐真相的破局结局均可由人生落幕检查触发');
    assert(res.deathInfo.died && res.deathInfo.mortalDead && res.deathInfo.recorded && res.deathInfo.endings.includes('end_fan_ren_zhong_lao') && res.deathInfo.secondNoDup, '实际寿尽流程自动记录「凡人终老」结局且不重复结算');
    assert(res.hiddenCond, '真相线隐藏结局条件为 truthsAll + 隐藏旗标');
    assert(res.oldInfo.oldSave && res.oldInfo.mode === 'free' && res.oldInfo.bound === false && res.oldInfo.lifeId === '' && res.oldInfo.sagaStatus === 'unbound' && res.oldInfo.sagaId === '' && res.oldInfo.migrated && res.oldInfo.viewUnbound && res.oldInfo.legacyArrays && res.oldInfo.jsonOk, '旧档（无 v10 状态、年龄≥60 月）不再自动跳第 3 幕或抽人生：迁移为未绑定的自由身并保留旧结构，状态为纯 JSON', res.oldInfo);
    assert(res.oldInfo.visible && res.oldInfo.panelLen > 500 && res.oldInfo.tickScheduled === 0 && !res.oldInfo.currentAlive && res.oldInfo.tickThreads === 0 && res.oldInfo.idempotent, '旧档 tick 不自动排旧传奇/独立事件、不自动生成牵挂，重复 ensure 幂等且不重复计入人生', res.oldInfo);
    assert(res.det.sameLife && res.det.sameSeedAgain && res.det.distinct >= 4 && res.det.tickSame && res.det.mode === 'free' && res.det.lifeId === '' && res.det.rowsA.length === 0, `同 seed 同状态生成同一身世（自由身未绑定，12 个 seed 覆盖 ${res.det.distinct} 种身世），tick 不自动排期`, res.det);
  }

  console.log('\n[7] 命途页卡片、剧本面板、转世交互与 390×844 适配');
  {
    await page.evaluate(() => {
      const s = state;
      if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
      currentTab = 'mingtu';
      try { closeModal(); } catch(_){}
      renderGame();
    });
    await page.waitForTimeout(250);
    const cardRes = await page.evaluate(() => {
      const card = document.getElementById('v10StoryCard');
      const html = V7Plot.mingtuHtml(state);
      const main = document.getElementById('appMain');
      const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1;
      const cardOverflow = card ? card.getBoundingClientRect().right > window.innerWidth + 1 : true;
      return {
        card:!!card, text:card ? card.textContent : '', htmlHasCard:/id="v10StoryCard"/.test(html),
        overflow, cardOverflow, mainOverflow:main ? main.scrollWidth > main.clientWidth + 1 : true
      };
    });
    assert(cardRes.card && cardRes.htmlHasCard && /人生剧本/.test(cardRes.text) && /真相碎片/.test(cardRes.text), '命途页嵌入 V10 人生剧本卡片（mingtuHtml 注入，无需改动公共 UI）');
    assert(!cardRes.overflow && !cardRes.cardOverflow && !cardRes.mainOverflow, '390×844 命途页与 V10 卡片无横向溢出');

    // 新版首页默认折叠次要资料；先真实展开「人生剧本」，再验证旧入口仍可打开面板。
    const sagaFold = page.locator('#v10SagaFold');
    if(await sagaFold.count() && !(await sagaFold.evaluate(el => el.open))) await page.click('#v10SagaFold > summary');
    await page.click('#v10StoryCard [data-v10="openPanel"]');
    await page.waitForTimeout(220);
    const panelRes = await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .v10-modal-body');
      const sheet = document.querySelector('#modalRoot .modal-sheet');
      const text = body ? body.innerText : '';
      const lifeCards = body ? body.querySelectorAll('.v10-life').length : 0;
      const pickBtns = body ? body.querySelectorAll('[data-v10="pickLife"]').length : 0;
      const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1;
      const sheetOverflow = sheet ? sheet.getBoundingClientRect().right > window.innerWidth + 1 : true;
      return {
        open:!!body, text, lifeCards, pickBtns, overflow, sheetOverflow,
        sections:['此世','当前剧情线','成长路线','蝴蝶效应','诸天真相','重大人生结局','经典剧情线','人生剧本 · 24 种'].filter(k => text.includes(k)),
        noComingSoon:!/敬请期待|暂未开放|未解锁内容/.test(text)
      };
    });
    assert(panelRes.open && panelRes.sections.length === 8, `点击卡片打开剧本面板，包含 ${panelRes.sections.length}/8 个完整分区`);
    assert(panelRes.lifeCards === 32 && panelRes.pickBtns === 24, `面板展示 8 条经典线 + 24 种人生剧本（${panelRes.lifeCards} 张卡片，${panelRes.pickBtns} 个择定按钮）`);
    assert(panelRes.noComingSoon && !panelRes.overflow && !panelRes.sheetOverflow, '面板无「敬请期待」占位，390×844 无横向溢出');

    // 择定下一世 → 刷新 → 随机 → 关闭
    await page.click('#modalRoot [data-v10="pickLife"][data-id="tian_sheng_fei_ti"]');
    await page.waitForTimeout(120);
    const picked = await page.evaluate(() => ({
      pending:V10Story.getPendingLife() && V10Story.getPendingLife().id,
      text:document.querySelector('#modalRoot .v10-panel') ? document.querySelector('#modalRoot .v10-panel').innerText : ''
    }));
    assert(picked.pending === 'tian_sheng_fei_ti' && /下一世：天生废体/.test(picked.text), '点击「择为下一世剧本」更新待转世剧本并即时刷新面板');
    await page.click('#modalRoot [data-v10="randomLife"]');
    await page.waitForTimeout(100);
    const cleared = await page.evaluate(() => V10Story.getPendingLife());
    assert(cleared === null, '点击「随机人生」清除指定剧本，恢复天意择定');
    await page.click('#modalRoot [data-v10="closePanel"]');
    await page.waitForTimeout(150);
    const closed = await page.evaluate(() => !document.querySelector('#modalRoot .v10-modal-body') && document.getElementById('modalRoot').innerHTML === '');
    assert(closed, '面板「收起剧本」按钮可正常关闭弹窗');

    // 经典通用线：人生线收束后可从面板手动开启并排期首幕
    await page.evaluate(() => {
      if (state.v10Story.saga) { state.v10Story.saga.status = 'done'; }
      state.v10Story.current = null;
      state.mingTu.active = null;
      V10Story.openPanel();
    });
    await page.waitForTimeout(160);
    await page.click('#modalRoot [data-v10="startSaga"][data-id="saga_tui_hun"]');
    await page.waitForTimeout(160);
    const sagaStart = await page.evaluate(() => ({
      saga:state.v10Story.saga.sagaId, status:state.v10Story.saga.status, stage:state.v10Story.saga.stageId,
      scheduled:state.v55Story.scheduled.some(x => x.meta && x.meta.v10Kind === 'saga' && x.meta.sagaId === 'saga_tui_hun'),
      panelText:document.querySelector('#modalRoot .v10-panel') ? document.querySelector('#modalRoot .v10-panel').innerText : ''
    }));
    assert(sagaStart.saga === 'saga_tui_hun' && sagaStart.status === 'active' && sagaStart.stage === 's1' && sagaStart.scheduled && /退婚逆袭/.test(sagaStart.panelText), '经典通用线可从面板开启并排期首幕（示例：退婚逆袭）');
    await page.click('#modalRoot [data-v10="closePanel"]');
    await page.waitForTimeout(120);
  }

  assert(errors.length === 0, `V10 剧情测试 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
}

finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
