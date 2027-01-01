import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.join(root, 'reports', 'open-10');
fs.mkdirSync(reportDir, { recursive: true });

const rep = makeReporter('open-10');
const evidence = {
  line: '10', version: '10.1.0', baseline: 'b46980eddf0d47f183e3c4bd6200b5acc3097326',
  startedAt: new Date().toISOString(), checks: {}, notes: [
    '02 号线已合入（open/02 提交 77114d4、2ed97b4）：200 项成就按真实行为语义验收，CYOpen.honors 为只读记录域；本文件补充 02 与公共层/08 的联调断言，详细核对表见 docs/open/02-audit.json。'
  ]
};
const game = await openGame({ viewport: { width: 390, height: 844 } });
const { page } = game;

try {
  /* ==================== 1. 新档默认自由人生（真实点击 #startGame） ==================== */
  await startFresh(page);
  await page.waitForTimeout(400);
  const fresh = await page.evaluate(() => {
    const s = state;
    let scene = null;
    try { scene = window.V34Destiny && V34Destiny.currentScene ? V34Destiny.currentScene() : null; } catch(_){}
    return {
      mode: s.v10Story && s.v10Story.mode, lifeId: s.v10Story && s.v10Story.lifeId,
      saga: s.v10Story && s.v10Story.saga && s.v10Story.saga.status,
      modeFlag: s.__open03Mode || '', free: window.V55Story && V55Story.isFreeLife ? V55Story.isFreeLife(s) : null,
      ageMonths: s.ageMonths, worldMonths: s.worldMonths,
      sceneId: scene && scene.id ? String(scene.id) : '', sceneTag: scene && scene.tag ? String(scene.tag) : ''
    };
  });
  rep.assert(fresh.mode === 'free' && fresh.lifeId === '' && fresh.saga === 'unbound' && fresh.free === true, '新档默认「自由人生」：v10Story.mode=free、未绑定人生线、传奇状态 unbound', fresh);
  rep.assert(fresh.ageMonths === 0 && fresh.worldMonths === 1, '新档从 0 岁、第 1 月起步', fresh);
  rep.assert(!/xian_di|life_|saga_/.test(fresh.sceneId) && /v55_|birth|出生/.test(fresh.sceneId + ' ' + fresh.sceneTag), '首屏是 0 岁出生场景，不是任何旧人生剧本的强制开场', fresh.sceneId);
  evidence.checks.fresh = fresh;

  const freshHonors = await page.evaluate(() => {
    const s = state;
    const H = window.CYOpen && window.CYOpen.honors;
    if(!H) return { missing: true };
    const v = H.view(s);
    const unlocked = v.items.filter(x => x.unlocked).map(x => x.id).sort();
    const audit = H.audit();
    const kinds = {};
    audit.forEach(a => { kinds[a.kind] = (kinds[a.kind] || 0) + 1; });
    const hiddenLocked = v.items.filter(x => x.hidden && !x.unlocked);
    const before = JSON.stringify(s.v10Core && s.v10Core.achievements || {});
    H.view(s);
    const unchanged = JSON.stringify(s.v10Core && s.v10Core.achievements || {}) === before;
    return {
      total: v.total, unlocked, unlockedCount: v.unlocked, hiddenLocked: v.hiddenLocked,
      masked: hiddenLocked.length === 20 && hiddenLocked.every(x => x.title === '？？？' && !('condition' in x) && !('threshold' in x) && !('value' in x)),
      auditCount: audit.length, kinds,
      fieldsOk: audit.every(a => a.id && a.kind && a.logic && a.condition && a.measureKey && a.verify && typeof a.threshold === 'number'),
      offersEmpty: H.offers(s).length === 0,
      actRefused: H.act(s, 'craft_01', 'x').ok === false,
      readOnly: unchanged
    };
  });
  rep.assert(freshHonors.missing !== true && freshHonors.total === 200 && freshHonors.auditCount === 200 && freshHonors.kinds.identity === 3 && freshHonors.kinds.behavior === 13 && freshHonors.kinds.cumulative === 164 && freshHonors.kinds.hidden === 20 && freshHonors.fieldsOk, '02 成就核对表 200 项（identity 3 / behavior 13 / cumulative 164 / hidden 20），每项带可审核字段', freshHonors.kinds);
  rep.assert(Array.isArray(freshHonors.unlocked) && freshHonors.unlocked.length >= 4 && freshHonors.unlocked.length <= 5 && freshHonors.unlocked.every(id => ['life_01', 'cultivation_01', 'wealth_01', 'legacy_01', 'wealth_02'].includes(id)), '新档只按真实出生解锁 4—5 项成就，无百艺/战斗/探索/故事/宗门假解锁', freshHonors.unlocked);
  rep.assert(freshHonors.masked === true && freshHonors.offersEmpty === true && freshHonors.actRefused === true && freshHonors.readOnly === true, 'CYOpen.honors 只读：隐藏未解锁项打码、offers 为空、act 拒绝、view 不改存档', freshHonors);
  evidence.checks.freshHonors = freshHonors;

  /* ==================== 2. 真实 DOM：常用操作 → 玩法总览 → 五个真实入口 ==================== */
  await page.locator('[data-v10ui="overview"]').first().click();
  await page.waitForTimeout(500);
  const entryIds = await page.evaluate(() => Array.from(document.querySelectorAll('.modal-body [data-v10ui="entry"]'))
    .map(b => b.getAttribute('data-id')).filter(id => id && id.indexOf('open:') === 0));
  const wanted = ['open:worlds', 'open:people', 'open:factions', 'open:economy', 'open:paths'];
  rep.assert(wanted.every(id => entryIds.includes(id)), '玩法总览真实 DOM 列出 05–09 五个入口（open:worlds/people/factions/economy/paths）', entryIds);
  const domPanels = [];
  for (const id of wanted) {
    const hit = page.locator('.modal-body [data-v10ui="entry"][data-id="' + id + '"]').first();
    await hit.scrollIntoViewIfNeeded();
    await hit.click();
    await page.waitForTimeout(450);
    const state1 = await page.evaluate(() => {
      const mr = document.getElementById('modalRoot');
      const open = !!mr && mr.querySelector('.modal-sheet') !== null;
      const marker = !!(mr && (mr.querySelector('[data-cyo5panel]') || mr.querySelector('[data-v10panel="people"]')
        || mr.querySelector('[data-v10panel="open07-factions"]') || mr.querySelector('[data-v10panel="open08"]')
        || mr.querySelector('[data-open09panel="1"]')));
      return { open, marker, text: mr ? (mr.innerText || '').slice(0, 24) : '' };
    });
    domPanels.push({ id, ...state1 });
    const closer = page.locator('#modalRoot [data-cyo5="close"], #modalRoot [data-close="1"]').first();
    if (await closer.count()) {
      await closer.click({ timeout: 4000 });
      await page.waitForTimeout(280);
    }
    const stillOpen = await page.evaluate(() => !!document.querySelector('#modalRoot .modal-sheet'));
    if (stillOpen) await page.evaluate(() => { if (typeof window.closeModal === 'function') window.closeModal(); });
    await page.waitForTimeout(200);
    await page.locator('[data-v10ui="overview"]').first().click();
    await page.waitForTimeout(400);
  }
  rep.assert(domPanels.length === 5 && domPanels.every(p => p.open && p.marker), '五个入口逐一点击都打开了各自真实面板（行旅/人物/势力/生计/道途）', domPanels);
  evidence.checks.domEntries = domPanels;

  /* ==================== 3. 三种出身 × 30 种子：默认自由人生、0 岁、不自动绑定 ==================== */
  const seeds = await page.evaluate(() => {
    const origins = ['farm', 'merchant', 'prince'];
    const out = { total: 0, freeOk: 0, age0: 0, unbound: 0, bad: [], originsUsed: [] };
    for (const originId of origins) {
      out.originsUsed.push(originId);
      for (let i = 0; i < 30; i++) {
        const seed = 'open10-' + originId + '-' + (i + 1);
        try { V10Story.setPendingLife(''); } catch(_){}
        V34Systems.startFreshCharacter({ name: '验' + (i + 1), originId, rootId: 'triple', seed, lifeSeed: seed });
        const s = state;
        out.total++;
        const free = (s.v10Story && s.v10Story.mode === 'free') || s.__open03Mode === 'free';
        if (free) out.freeOk++;
        if (s.ageMonths === 0) out.age0++;
        const unbound = !!(s.v10Story && !s.v10Story.lifeId && s.v10Story.saga && s.v10Story.saga.status === 'unbound') && !s.v10LifeId;
        if (unbound) out.unbound++;
        if (!free || s.ageMonths !== 0 || !unbound) out.bad.push({ seed, mode: s.v10Story && s.v10Story.mode, flag: s.__open03Mode, age: s.ageMonths, lifeId: s.v10Story && s.v10Story.lifeId, saga: s.v10Story && s.v10Story.saga && s.v10Story.saga.status });
      }
    }
    return out;
  });
  rep.assert(seeds.total === 90 && seeds.originsUsed.length === 3, '三种创角出身（农家/商贾/贵胄）× 30 种子 = 90 次真实开档', seeds.originsUsed);
  rep.assert(seeds.freeOk === 90 && seeds.age0 === 90 && seeds.unbound === 90 && seeds.bad.length === 0, '90 个种子全部 0 岁起手、默认自由人生、不自动绑定任何人生线', seeds.bad.slice(0, 3));
  evidence.checks.seedMatrix = seeds;

  /* ==================== 4. 同一份 0 岁自由人生推进 120 月：无强制主线、无无故扣款、无死局 ==================== */
  const ten = await page.evaluate(() => {
    try { V10Story.setPendingLife(''); } catch(_){}
    V34Systems.startFreshCharacter({ name: '十年', originId: 'farm', rootId: 'triple', seed: 'open10-ten-a', lifeSeed: 'open10-ten-a' });
    const s = state;
    const start = { stones: s.stones, worldMonths: s.worldMonths, ageMonths: s.ageMonths };
    let minStones = s.stones, advanced = 0, drops = 0;
    for (let i = 0; i < 120 && !s.mortalDead; i++) {
      const before = s.stones;
      const r = V55Clock.advance(s, 1, '自由人生十年日常');
      advanced += r.elapsedMonths || 0;
      if (s.stones < before) drops++;
      minStones = Math.min(minStones, s.stones);
    }
    const scheduled = (s.v55Story && s.v55Story.scheduled) || [];
    const fired = scheduled.filter(r => r && r.fired);
    const mainline = fired.filter(r => r.eventId === 'v10_story_event' || (r.meta && (r.meta.lifeId || r.meta.v10Kind === 'saga')));
    const echoes = fired.filter(r => r.eventId === 'v55_causal_echo').length;
    const penalty = ((s.v8Chains && s.v8Chains.history) || []).filter(h => h && h.penalty).length;
    let roundTrip = false, bytes = 0;
    try { const raw = JSON.stringify(s); bytes = raw.length; roundTrip = JSON.parse(raw).worldMonths === s.worldMonths; } catch(_){}
    return {
      start, advanced, minStones, drops, penalty,
      worldMonths: s.worldMonths, ageMonths: s.ageMonths, dead: !!s.mortalDead,
      mode: s.v10Story && s.v10Story.mode, lifeId: s.v10Story && s.v10Story.lifeId,
      saga: s.v10Story && s.v10Story.saga && s.v10Story.saga.status,
      mainlineFired: mainline.map(r => r.eventId), echoCount: echoes, pending: (s.v55Story && s.v55Story.pending || []).length,
      roundTrip, bytes, free: window.V55Story.isFreeLife(s)
    };
  });
  rep.assert(ten.advanced === 120 && ten.worldMonths === 121 && ten.ageMonths === 120, '自由人生推进 120 月：世界月 +120、年龄 +120，时钟无偏差', { start: ten.start, world: ten.worldMonths, age: ten.ageMonths });
  rep.assert(ten.dead === false && ten.mode === 'free' && ten.lifeId === '' && ten.saga === 'unbound' && ten.free === true, '十年后仍是自由人生、未绑传奇、未死亡（无解锁死局）', { mode: ten.mode, saga: ten.saga, dead: ten.dead });
  rep.assert(ten.minStones >= ten.start.stones && ten.penalty === 0, '十年未接任何承诺：灵石最低值不低于开局、无违约扣款', { start: ten.start.stones, minStones: ten.minStones, penalty: ten.penalty });
  rep.assert(ten.mainlineFired.length === 0, '十年里没有任何自动触发的人生主线事件（只有真实世界回声/出生）', { mainline: ten.mainlineFired, echoes: ten.echoCount });
  rep.assert(ten.roundTrip === true && ten.bytes > 0, '十年存档可 JSON 往返（记录存档字节用于长局容量观察）', { bytes: ten.bytes });
  evidence.checks.tenYears = ten;

  /* ==================== 5. 200 项成就 + 24 出身 / 32 线 / 224 幕 / 84 事件 ==================== */
  const mapping = await page.evaluate(() => {
    const s = state;
    const D = window.V10Data || {};
    const ach = V10Core.achievementList(s, { all: true });
    const groupCount = {};
    ach.forEach(a => { groupCount[a.group] = (groupCount[a.group] || 0) + 1; });
    const unlockedKeys = Object.keys((s.v10Core && s.v10Core.achievements) || {});
    const flagsMatch = ach.filter(a => !!a.unlocked === unlockedKeys.includes(a.id)).length === ach.length;
    const lives = D.lives || [], sagas = D.sagas || [], events = D.events || [];
    const stages = sagas.reduce((rows, g) => rows.concat(g.stages || []), []);
    const stageIds = stages.map(x => x.globalId || x.id);
    const uniqueStages = new Set(stageIds).size;
    const legacyMapped = stages.filter(st => Array.isArray(st.legacyIds) && st.legacyIds.length).length;
    const contentList = window.CYOpen && CYOpen.content && CYOpen.content.list ? CYOpen.content.list(s, { limit: 2000 }) : [];
    const sample = contentList[0] || {};
    const sampleRender = sample && window.CYOpen.content.render ? window.CYOpen.content.render(s, sample.id, {}) : null;
    const H = window.CYOpen && CYOpen.honors;
    const hv = H && H.view ? H.view(s) : null;
    const honorsOk = !!(hv && hv.total === ach.length && hv.unlocked === unlockedKeys.length && hv.groups.length === 10 && Array.isArray(hv.audit) && hv.audit.length === 200);
    return {
      achCount: ach.length, achGroups: groupCount, flagsMatch, unlockedNow: unlockedKeys.length,
      honorsOk, honorsUnlocked: hv ? hv.unlocked : -1,
      lives: lives.length, sagas: sagas.length, stages: stages.length, uniqueStages, legacyMapped,
      events: events.length,
      livesUnique: new Set(lives.map(x => x.id)).size, sagasUnique: new Set(sagas.map(x => x.id)).size, eventsUnique: new Set(events.map(x => x.id)).size,
      everySaga7: sagas.every(g => (g.stages || []).length === 7),
      contentList: contentList.length,
      sampleFields: sample ? ['id', 'tags', 'requires', 'excludes', 'choices'].filter(k => k in sample) : [],
      renderOk: !!(sampleRender && sampleRender.title && Array.isArray(sampleRender.choices))
    };
  });
  rep.assert(mapping.achCount === 200 && Object.keys(mapping.achGroups).length === 10 && mapping.flagsMatch && mapping.honorsOk, 'V10Core 成就 200 项、10 组、解锁标记与存档一致，且与 CYOpen.honors.view 同一判定', mapping.achGroups);
  rep.assert(mapping.lives === 24 && mapping.livesUnique === 24 && mapping.sagas === 32 && mapping.sagasUnique === 32 && mapping.everySaga7, '24 种出身（唯一 id）、32 条线（唯一 id），每条线 7 幕', { lives: mapping.lives, sagas: mapping.sagas });
  rep.assert(mapping.stages === 224 && mapping.uniqueStages === 224, '32 线 × 7 幕 = 224 幕，幕 id 全局唯一', { stages: mapping.stages, unique: mapping.uniqueStages });
  rep.assert(mapping.events === 84 && mapping.eventsUnique === 84, '84 个独立事件 id 唯一', { events: mapping.events, unique: mapping.eventsUnique });
  rep.assert(mapping.contentList > 0 && mapping.sampleFields.length === 5 && mapping.renderOk, '04 素材库 content.list 返回带 id/tags/requires/excludes/choices 的素材，content.render 可渲染标题与选项', { list: mapping.contentList, fields: mapping.sampleFields, renderOk: mapping.renderOk });
  evidence.checks.mapping = mapping;

  /* ==================== 6. 跨线事实幂等：07→09、05→08、01 消费 ==================== */
  const cross = await page.evaluate(() => {
    const s = state;
    const P = window.CYOpen.paths, E = window.CYOpen.economy, S = window.CYOpen.settlement, W = window.CYOpen.worlds;
    const month = s.worldMonths || 1;
    const warFact = { id: 'open10:factions.war:1', type: 'factions.war', month, worldId: 'all', actorIds: ['f001'], data: { note: '跨线验收' } };
    const war1 = P.consume(s, warFact), war2 = P.consume(s, warFact);
    const pos = W && W.view ? W.view(s).position : null;
    const wid = (pos && pos.worldId) || (s.v10Explore && s.v10Explore.currentWorldId) || 'qingming';
    const blockFact = { id: 'open10:world.blockade:1', type: 'world.blockade', month, worldId: wid, data: { worldId: wid, reason: '跨线验收封关' } };
    const blk1 = E.consume(s, blockFact), blk2 = E.consume(s, blockFact);
    const settle1 = S.consume(s, { id: 'open10:settle:1' }), settle2 = S.consume(s, { id: 'open10:settle:1' });
    return {
      war1: { ok: war1 && war1.ok, consumed: war1 && war1.consumed, duplicate: war1 && war1.duplicate },
      war2: { ok: war2 && war2.ok, consumed: war2 && war2.consumed, duplicate: war2 && war2.duplicate },
      wid,
      blk1: { ok: blk1 && blk1.ok, handled: blk1 && blk1.handled, duplicate: blk1 && blk1.duplicate },
      blk2: { ok: blk2 && blk2.ok, handled: blk2 && blk2.handled, duplicate: blk2 && blk2.duplicate },
      settle1, settle2,
      pathsViewOk: !!(P.view(s) && P.view(s).schools && P.view(s).schools.length === 12),
      econViewOk: !!(E.view(s) && E.view(s).market)
    };
  });
  rep.assert(cross.war1.consumed === true && cross.war2.duplicate === true && cross.war2.consumed === false && cross.pathsViewOk, '07 战事事实进入 09：首次 consumed、重复投递 duplicate，不二次记账', { war1: cross.war1, war2: cross.war2 });
  rep.assert(cross.blk1.handled === true && cross.blk2.duplicate === true && cross.econViewOk, '05 封关事实进入 08：首次 handled、重复 duplicate，行情仍可读', { blk1: cross.blk1, blk2: cross.blk2, wid: cross.wid });
  rep.assert(cross.settle1 === true && cross.settle2 === false, '01 结算事实消费幂等：同一 id 第一次 true、第二次 false', { settle1: cross.settle1, settle2: cross.settle2 });
  evidence.checks.crossFacts = cross;

  const honorsWire = await page.evaluate(() => {
    const s = state;
    const H = window.CYOpen && window.CYOpen.honors;
    if(!H) return { missing: true };
    const month = (s.worldMonths || 1) + 1;
    if(!s.v10Open08 || typeof s.v10Open08 !== 'object') s.v10Open08 = { outbox: [], outboxIds: {} };
    if(!Array.isArray(s.v10Open08.outbox)) s.v10Open08.outbox = [];
    const fact = {
      id: 'open10:economy.crafted:1', type: 'economy.crafted', month, worldId: 'qingming', actorIds: ['player'], source: 'economy',
      data: { kind: 'brew', id: 'open10_pill', uid: 'open10_pill', name: '验收丹', count: 2, quality: 'fine', qualityName: '中品', seq: 9901, at: month, xp: 3 }
    };
    s.v10Open08.outbox.unshift(fact);
    const before = H.facts(s).length;
    V10Wire.tickAll(s, month);
    const after1 = H.facts(s).filter(f => f.id === fact.id);
    const seq1 = s.v10Open02 && s.v10Open02.honors ? s.v10Open02.honors.seq : -1;
    V10Wire.tickAll(s, month + 1);
    const after2 = H.facts(s).filter(f => f.id === fact.id);
    const seq2 = s.v10Open02 && s.v10Open02.honors ? s.v10Open02.honors.seq : -1;
    const craft = V10Core.achievementList(s, { all: true }).find(x => x.id === 'craft_05');
    return {
      before, after1: after1.length, after2: after2.length, seq1, seq2,
      count: after1[0] && after1[0].data ? after1[0].data.count : 0,
      craft05: craft ? craft.value : -1,
      consumedOk: after1.length === 1 && after2.length === 1 && seq1 === seq2 && seq1 >= 0
    };
  });
  rep.assert(honorsWire.missing !== true && honorsWire.consumedOk === true && honorsWire.count === 2 && honorsWire.craft05 >= 2, '08 economy.crafted 经 V10Wire.tickAll 幂等进入 02 honors 账本：data.count 批量计入、重复 tick 不再消费', honorsWire);
  evidence.checks.honorsWire = honorsWire;

  /* ==================== 7. 迁移/重复加载幂等 + 同月重复 tick 不重复结算 ==================== */
  const idem = await page.evaluate(() => {
    const s = state;
    const raw = JSON.stringify(s);
    const a = JSON.parse(raw);
    V10Wire.ensureAll(a);
    const once = JSON.stringify(a);
    V10Wire.ensureAll(a);
    const twice = JSON.stringify(a);
    const beforeTick = JSON.stringify(a);
    const ticked = V10Wire.tickAll(a, a.worldMonths || 1);
    const afterTick = JSON.stringify(a);
    return { sameTwice: once === twice, ticked, tickNoChange: beforeTick === afterTick, bytes: raw.length };
  });
  rep.assert(idem.sameTwice === true, '同一存档重复 ensureAll 结果一致（迁移/加载幂等）', { bytes: idem.bytes });
  rep.assert(idem.ticked === 0 && idem.tickNoChange === true, '同一月份重复 tickAll 返回 0 且不改动存档（不重复结算）', { ticked: idem.ticked, noChange: idem.tickNoChange });
  evidence.checks.idempotence = idem;

  const migrationPrecision = await page.evaluate(() => {
    const zero = window.V5Save.migrate({ created: true, name: '零岁旧档', worldMonths: 1, ageMonths: 0 });
    const heart = window.V5Save.migrate({ created: true, name: '小数心魔', worldMonths: 12, ageMonths: 12, heartDemon: 4.5 });
    const merged = window.V3.mergeV3Fields(Object.assign({}, window.V3.createV3Defaults(), heart.state), heart.state);
    const tree = window.V3.cleanTree({ lastSaved: 1798796884106 });
    return {
      zeroAge: zero.state.ageMonths,
      heart: merged.heartDemon,
      timestamp: tree.lastSaved
    };
  });
  rep.assert(migrationPrecision.zeroAge === 0, '旧档迁移保留合法的 0 岁，不把婴儿改成 18 岁', migrationPrecision);
  rep.assert(migrationPrecision.heart === 4.5 && migrationPrecision.timestamp === 1798796884106, '读档清洗保留心魔小数与毫秒时间戳，不制造离线时间或数值漂移', migrationPrecision);
  evidence.checks.migrationPrecision = migrationPrecision;

  rep.assert(game.errors.length === 0, '全流程无未捕获页面脚本错误', game.errors.slice(0, 5));
  evidence.checks.pageErrors = game.errors.slice();
} catch (err) {
  rep.assert(false, '测试执行未抛异常：' + String(err && err.stack || err));
  try { fs.writeFileSync(path.join(reportDir, 'evidence-failure.json'), JSON.stringify({ error: String(err && err.stack || err), partial: evidence }, null, 2), 'utf8'); } catch (_) {}
} finally {
  try { await Promise.race([game.close(), new Promise(resolve => setTimeout(resolve, 2500))]); } catch (_) {}
  try { fs.writeFileSync(path.join(reportDir, 'evidence.json'), JSON.stringify(evidence, null, 2), 'utf8'); } catch (_) {}
  rep.finish();
  process.exit(process.exitCode || 0);
}
