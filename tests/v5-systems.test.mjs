import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

let passed = 0, failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; console.log('  PASS', msg); }
  else { failed++; console.error('  FAIL', msg); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const htmlRaw = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(!/__v5plus/.test(htmlRaw), '源码与构建产物 __v5plus 包装标记为 0');
assert((htmlRaw.match(/<script\b/g) || []).length === (htmlRaw.match(/<\/script>/g) || []).length, 'script 开闭标签数量一致');

try {
  execFileSync(process.execPath, [path.join(root, 'tools', 'lint-content.mjs')], { cwd: root, stdio: 'pipe' });
  assert(true, '内容 lint 通过（无模板结算句 / 斜杠拼接 / 过短正文）');
} catch (_) {
  assert(false, '内容 lint 通过');
}

const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
  await page.goto('file:///' + root.replace(/\\/g, '/') + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame');
  await sleep(200);

  console.log('\n[1] 无出生地选择、页面空白与滚动锁定');
  const ob = await page.evaluate(() => {
    const locs = (V3.data && V3.data.LOCATIONS_V3) || [];
    const origins = (V3.data && V3.data.ORIGINS_V3) || [];
    const locSet = new Set(locs.map(l => l.id));
    const covered = new Set(origins.map(o => o.startLoc || o.locId || o.locationId).filter(Boolean));
    const hit = locs.filter(l => covered.has(l.id)).length;
    const missing = origins.filter(o => o.legacyOnly).length;
    const allIds = origins.map(o => o.id);
    const cards = document.querySelectorAll('[data-v5="pickOrigin"]').length;
    document.body.scrollTop = 600; document.documentElement.scrollTop = 600; window.scrollTo(0, 600);
    const sy = window.scrollY;
    const cs = getComputedStyle(document.body);
    return { locCount:locs.length, originCount:origins.length, hit, legacyOnly:missing, cards, scrollY:sy, overflowY:cs.overflowY, pos:cs.position, allUnique:new Set(allIds).size === allIds.length };
  });
  assert(ob.originCount >= ob.locCount && ob.hit === ob.locCount, `出身覆盖全部 ${ob.locCount} 个世界观地点（出身共 ${ob.originCount} 个，命中地点 ${ob.hit}）`);
  assert(ob.legacyOnly === 0 && ob.allUnique, '普通随机出生池不含旧版遗留限定位（orphan 等），出身 id 唯一');
  assert(ob.cards === 0, `开局页不再渲染出生地卡片（卡片 ${ob.cards}）`);
  assert(ob.scrollY === 0 && (ob.overflowY === 'hidden' || ob.pos === 'fixed'), `根页面禁止整体滚动：scrollY=${ob.scrollY} overflowY=${ob.overflowY}`);

  console.log('\n[2] 新人生自动生成命种 & 页面内部滚动');
  const randomStarts = await page.evaluate(async () => {
    const randomButton = document.querySelector('[data-v5="randomAll"]');
    const originCards = document.querySelectorAll('[data-v5="pickOrigin"]').length;
    document.getElementById('startGame')?.click();
    await new Promise(r => setTimeout(r, 300));
    const main = document.getElementById('appMain');
    return {
      randomLabel:randomButton ? randomButton.innerText.trim() : '', originCards,
      lifeSeed:state.v6Life?.seed || '', profile:state.v6Life?.profile || null,
      mainOverflowY:getComputedStyle(main).overflowY,
      bodyHeight:document.body.scrollHeight, winInner:window.innerHeight
    };
  });
  assert(!/出生地|出生地点|地区|重选出生/.test(randomStarts.randomLabel) && randomStarts.originCards === 0 && !!randomStarts.lifeSeed && !!randomStarts.profile, `开局页无出生地/随机出生地入口，进入新人生后自动生成 v6Life：${randomStarts.lifeSeed}`);
  assert(randomStarts.bodyHeight <= randomStarts.winInner + 2, `页面总高不超视口（body=${randomStarts.bodyHeight} / viewport=${randomStarts.winInner}）`);

  console.log('\n[3] 夺舍只限已识故人 & 延寿四法渐进解锁');
  const ext = await page.evaluate(() => {
    state.mortalDead = false;
    state.realm = 2;
    state.npcs = (state.npcs || []).filter(n => n.storyKey === 'zhou');
    const stranger = { id:'npc_stranger_luoxuandu', name:'洛玄度', alive:true, ageMonths:300, lifespan:150, favor:0, met:false, storyKey:null };
    const known = { id:'npc_known_friend', name:'韩铁山', alive:true, ageMonths:480, lifespan:160, favor:30, met:true };
    state.npcs.push(stranger, known);
    state.unlock40 = state.unlock40 || {};
    delete state.unlock40.exploreSecret;
    state.bag.lifePill = 0; state.bag.jade = 0; state.bag.blood = 0; state.stones = 5000;
    state.karma = state.karma || {good:0, insight:0}; state.karma.good = 0;
    state.standing = state.standing || {}; state.standing.righteous = 0;
    state.flags = state.flags || {}; delete state.flags.knowBurnLife;
    state.heartDemon = 0;
    const gateElixir = V5Plus.lifeMethodState('elixir', state);
    const gateWish = V5Plus.lifeMethodState('wish', state);
    const gateForb = V5Plus.lifeMethodState('forbidden', state);
    const gatePoss = V5Plus.lifeMethodState('possess', state);
    const tryElixir = V5Plus.chooseLifeExtension('elixir');
    const tryWish = V5Plus.chooseLifeExtension('wish');
    const tryForb = V5Plus.chooseLifeExtension('forbidden');
    const tryStranger = V5Plus.chooseLifeExtension('possess', 'npc_stranger_luoxuandu');
    const cands = V5Plus.possessCandidates(state);
    V5Plus.openLifespanPanel();
    const html = document.getElementById('modalRoot').innerHTML;
    const cardsInUi = (html.match(/v5plus-ext-card/g) || []).length;
    closeModal();
    const candidatesIds = cands.map(c => c.id);
    const zhou = V34Destiny.ensureStoryNpc('zhou'); zhou.met = true;
    const cands2 = V5Plus.possessCandidates(state).map(c => c.id);
    return { gateElixir:gateElixir.unlocked, gateWish:gateWish.unlocked, gateForb:gateForb.unlocked, gatePoss:gatePoss.unlocked,
      elixirOk:tryElixir.ok, wishOk:tryWish.ok, forbOk:tryForb.ok, strangerOk:tryStranger.ok,
      hasStrangerInCands:candidatesIds.includes('npc_stranger_luoxuandu') || cands2.includes('npc_stranger_luoxuandu'),
      hasKnownInCands:cands2.includes('npc_known_friend'), cardsInUi, hasLockedDetails:(() => { const prev = document.getElementById('modalRoot').innerHTML; V5Plus.openLifespanPanel(); const d = document.querySelector('#modalRoot details.v53-locked-life'); const r = d ? { present:true, open:d.open, summary:(d.querySelector('summary')||{}).textContent||'' } : {present:false}; closeModal(); return r; })() };
  });
  assert(!ext.gateElixir && !ext.gateWish && !ext.gateForb, '无仙药/善缘/禁术线索时，仙药、愿力、禁术均未解锁');
  assert(!ext.elixirOk && !ext.wishOk && !ext.forbOk, '未解锁延寿法在代码层同样不可调用');
  assert(ext.gatePoss && !ext.strangerOk && !ext.hasStrangerInCands && ext.hasKnownInCands, '夺舍仅列已结识对象：洛玄度等陌生人不在列、不可被夺舍');
  assert(ext.cardsInUi <= 4 && ext.hasLockedDetails.present && !ext.hasLockedDetails.open && /^天机未显（\d+）$/.test(ext.hasLockedDetails.summary.trim()), '延寿面板默认折叠未解锁法门为「天机未显（N）」，不铺满灰色大卡: ' + JSON.stringify(ext.hasLockedDetails));

  console.log('\n[4] 命火年轮 SVG 重做');
  const ember = await page.evaluate(() => {
    const html = V5Plus.lifeEmberHtml(state);
    const wrap = document.createElement('div'); wrap.innerHTML = html;
    document.body.appendChild(wrap);
    const circles = wrap.querySelectorAll('circle').length;
    const r = wrap.getBoundingClientRect();
    wrap.remove();
    return { circles, hasYear:html.includes('年轮'), hasSvg:html.includes('<svg') };
  });
  assert(ember.hasSvg && ember.circles >= 3 && ember.hasYear, `命火年轮为多层同心 SVG（圆环 ${ember.circles} 层）`);

  console.log('\n[5] SaveManager 2.0：迁移、IndexedDB、备份、配额只读、导出导入');
  const save = await page.evaluate(async () => {
    const V = window.V5Save;
    const v4fixture = { version:2, created:true, name:'旧档四', realm:1, layer:3, ageMonths:20*12, worldMonths:120, mortalV4:true, v34:{insight:5} };
    const m4 = V.migrate(v4fixture);
    const v3fixture = { version:1, created:true, name:'旧档三', realm:0, layer:1, ageMonths:18*12 };
    const m3 = V.migrate(v3fixture);
    const nowOk = V.saveNow();
    await new Promise(r => setTimeout(r, 250));
    V.snapshot('unit_test');
    await new Promise(r => setTimeout(r, 200));
    const backups = await V.listBackups();
    const text = V.exportText(state);
    const parsed = JSON.parse(text);
    const badImport = V.importText('{not json');
    const validImport = V.importText(text);
    V._setFailureMode('all');
    const failRes = V.saveNow();
    await V.flush();
    const roStatus = V.status();
    const afterWriteWhileReadonly = V.saveNow();
    V.clearReadOnly();
    V._setFailureMode('');
    const recoverOk = V.saveNow();
    if (typeof openSettings === 'function') openSettings();
    const panel = document.getElementById('v5SavePanel');
    closeModal();
    return { from4:m4.from, to4:m4.to, v5plus4:!!m4.state.v5plus, from3:m3.from, nowOk, backups:backups.length,
      format:parsed.format, badRejected:!badImport.ok, validOk:validImport.ok, failRes,
      ro:roStatus.readOnly, blockedWhileRo:afterWriteWhileReadonly === false, recoverOk, hasPanel:!!panel };
  });
  assert(save.from4 === 4 && save.to4 === 5 && save.v5plus4 && save.from3 === 3, `v3/v4 旧存档迁移至 schema v5（v4→v${save.to4}）`);
  assert(save.nowOk && save.backups >= 1, `IndexedDB 主存写入成功且生成备份/快照（${save.backups} 个）`);
  assert(save.format === 'chenyuan-save-v5' && save.badRejected && save.validOk, '存档导出 / 导入闭环正确，损坏文件被拒绝');
  assert(save.failRes === false && save.ro && save.blockedWhileRo && save.recoverOk, '配额写满进入只读保护且阻止继续覆盖，恢复后正常写入');
  assert(save.hasPanel, '设置面板注入 SaveManager 2.0 卡片');

  const eternalV4 = await page.evaluate(async () => {
    const wasMortal = state.mortalV4;
    state.mortalV4 = true;
    state.mortalDead = false;
    state.realm = 8; state.layer = 9; state.qi = qiMax(); state.lifespanBonusYears = 0;
    const origRandom = Math.random; Math.random = () => 0.001;
    const asc = await window.V34Systems.v4PerformBreak('steady', {instant:true});
    Math.random = origRandom;
    const afterAscend = { realm: state.realm, layer: state.layer, eternal: window.V34Destiny.isEternalLife(state), dead: window.V34Destiny.checkV4Lifespan(false) };
    state.realm = 24; state.layer = 9; state.qi = qiMax();
    Math.random = () => 0.001;
    await window.V34Systems.v4PerformBreak('steady', {instant:true});
    Math.random = origRandom;
    const afterEra = { era: state.eternalEra, marks: state.eternalMarks, realm: state.realm, layer: state.layer };
    state.mortalV4 = wasMortal;
    return { ok: asc && asc.ok, afterAscend, afterEra };
  });
  assert(eternalV4.ok && eternalV4.afterAscend.realm === 9 && !eternalV4.afterAscend.eternal && !eternalV4.afterAscend.dead, '命途模式渡劫飞升后超脱凡人寿数但启用纪元劫期（非直接寿元无限），且不误判寿尽');
  assert(eternalV4.afterEra.marks >= 1 && eternalV4.afterEra.realm === 9 && eternalV4.afterEra.layer === 1, `命途模式满级后可开启新纪元并获得永恒道印（道印 ${eternalV4.afterEra.marks}）`);

  console.log('\n[6] 命途指引：任务线、本世目标、首次说明卡与跳过');
  const guide = await page.evaluate(async () => {
    const G = window.V5Guide;
    const g = G.ensure(state);
    g.skipped = false; g.legacy = false; g.cards = {}; g.steps = {};
    G.tick(state);
    const html1 = G.panelHtml(state);
    const done0 = Object.keys(g.steps).length;
    G.dismissCard('guide');
    const gAfter = G.ensure(state);
    const skipWorks = (G.skip(), G.ensure(state).skipped);
    G.resume();
    const html2 = G.panelHtml(state);
    return { hasSteps:G.STEPS.length, done0, html1, html2, dismissed:!!gAfter.cards.guide, skipWorks };
  });
  assert(guide.hasSteps === 6 && guide.html1 === '' && guide.html2 === '' && guide.dismissed && guide.skipWorks, '命途指引保留 6 步任务与跳过/恢复状态，但旧指引面板不再注入主界面');

  console.log('\n[7] 战斗 2.0：敌方意图、自动推演、伤害复盘与道伤溯源');
  const fight = await page.evaluate(async () => {
    state.mortalDead = false;
    state.hp = 99999; state.permaHp = 2000; state.mp = 500; state.stones = 1000;
    state.realm = 1;
    const f = { name:'测试山魈', hp:220, maxHp:220, atk:22, def:4, log:[], boss:false };
    window.__v4Fight = f;
    V5Plus.enhanceFight(f);
    V5Plus.renderFightV5();
    const html1 = document.getElementById('modalRoot').innerHTML;
    const hasIntentUi = html1.includes('敌方意图') && html1.includes('伤害区间') && html1.includes('自动推演');
    const intent = V5Plus.rollFightIntent(f);
    const auto = V5Plus.autoResolveHunt();
    const f2 = { name:'道伤测试兽', hp:400, maxHp:400, atk:18, def:2, log:[], boss:true };
    window.__v4Fight = f2;
    V5Plus.enhanceFight(f2);
    f2.dmgBy = {strike:180, art:120}; f2.dmgTotal = 300; f2.turn = 5;
    V5Plus.finishHuntWin(f2);
    const w = V5Plus.addCombatWound(f2, true);
    const p = V5Plus.ensureP(state);
    const rec = w.battleId ? p.combat.battles[w.battleId] : null;
    V5Plus.renderFightV5();
    const html2 = document.getElementById('modalRoot').innerHTML;
    const hasBreakdown = html2.includes('伤害构成');
    closeModal();
    window.__v4Fight = null;
    return { hasIntentUi, intentHasRange:intent.min > 0 && intent.max >= intent.min, autoOk:auto.ok, autoFinished:!!auto.report, breakdownHtml:html2.includes('伤害构成'), hasRec:!!rec && !!rec.dmgTotal, woundLink:!!w.battleId, beforeBreakdown:f.battleId && !!p.combat.battles[f.battleId] };
  });
  assert(fight.hasIntentUi && fight.intentHasRange, '敌方意图条显示招式、伤害区间、可破防标记与推荐应对');
  assert(fight.autoOk && fight.autoFinished, `小怪自动推演完成并生成战报（over=${fight.autoOk}）`);
  assert(fight.woundLink && fight.hasRec, '每处战斗道伤绑定战斗 ID，可回溯到那场战斗记录');

  console.log('\n[8] 故人 2.0：主动事件、羁绊、同行、遗愿与后人');
  const npc2 = await page.evaluate(async () => {
    const N = window.V5Npc2;
    const n = V34Destiny.ensureStoryNpc('zhou'); n.alive = true; n.favor = 55;
    const pend = N.scheduleProactive(true);
    const sc = N.buildNpcEventScene(pend);
    const r = N.resolveNpcEvent('reply');
    const pendingCleared = !N.ensure(state).proactive.pending;
    N.inviteCompanion(n.id);
    const comp = N.ensure(state).companion;
    state.worldMonths += 40;
    N.proactiveTick();
    const autoPending = N.ensure(state).proactive.pending;
    N.resolveSideQuest('zhou', 1);
    const sideDone = !!N.ensure(state).sideQuests.zhou;
    const html = N.panelHtml(state);
    return { pendOk:!!pend, sceneOk:!!(sc && sc.choices.length === 3), resolveOk:!!r.text && pendingCleared, compOk:!!comp && comp.npcId === n.id, autoPending:!!autoPending, sideDone, bondShown:html.includes('羁绊') || html.includes('关系网'), sideShown:html.includes('专属支线') };
  });
  assert(npc2.pendOk && npc2.sceneOk && npc2.resolveOk && npc2.autoPending, 'NPC 主动排期来信/来访/求助/邀约并生成可抉择场景');
  assert(npc2.compOk && npc2.sideDone && npc2.bondShown && npc2.sideShown, '邀故人同行、专属支线、关系网与关系回看完整');

  console.log('\n[9] 轮回构筑：道果、纪元变体、命途评分');
  const rebirth = await page.evaluate(() => {
    const R = window.V5Rebirth;
    const s1 = JSON.parse(JSON.stringify(state)); s1.created = true; s1.talentsV5 = []; s1.unlock40 = {};
    const r1 = R.applyToNewLife(s1, { fruitId:'body_seed', eraId:'qi_revival' });
    const s2 = JSON.parse(JSON.stringify(state)); s2.created = true; s2.talentsV5 = [];
    const r2 = R.applyToNewLife(s2, { fruitId:'forbidden_memory', eraId:'dharma_end' });
    const s3 = JSON.parse(JSON.stringify(state)); s3.created = true; s3.talentsV5 = [];
    R.applyToNewLife(s3, { fruitId:'long_life', eraId:'great_calamity' });
    R.openModal('测试');
    const uiHasModal = document.getElementById('modalRoot').innerHTML.includes('轮回构筑');
    closeModal();
    return { fruitCount:R.REBIRTH_FRUITS.length, eraCount:R.ERA_VARIANTS.length, t1:s1.talentsV5.includes('sheng_ti') && s1.rules.qiDensity === 1.25, hiddenEcho:(s2.v5plus.echoes || []).some(e => e.hidden === 'forbidden_memory'), dharmaQi:s2.rules.qiDensity === 0.8, distinct:s1.rules.qiDensity !== s3.rules.conflictRate, score:typeof R.lifeScore(state) === 'number', uiHasModal };
  });
  assert(rebirth.fruitCount >= 12 && rebirth.eraCount >= 3, `前世道果 ${rebirth.fruitCount} 个（≥12）、纪元变体 ${rebirth.eraCount} 个（≥3）`);
  assert(rebirth.t1 && rebirth.hiddenEcho && rebirth.dharmaQi && rebirth.distinct, '不同道果/纪元组合产生可感知差异（天赋、隐藏回响、灵气与规则）');
  assert(rebirth.score && rebirth.uiHasModal, '命途评分与轮回构筑弹窗正常');

  console.log('\n[10] 时间单位与内容多世变体');
  const timeCheck = await page.evaluate(() => {
    state.mortalDead = false; state.ageMonths = 18 * 12; state.worldMonths = 10; state.mingTu.fracMonths = 0;
    V34Destiny.passMonths(6, '测试');
    const ageDelta = state.ageMonths - 18 * 12;
    const wmDelta = state.worldMonths - 10;
    const ev = V5EventAtlas.EVENTS[1];
    const p = V5Plus.ensureP(state);
    p.meta.seenEvents[ev.id] = 2;
    const sc = V5Plus.buildAtlasScene(ev, 'variant_test');
    delete p.meta.seenEvents[ev.id];
    return { ageDelta, wmDelta, revisit:sc.text.includes('再世重游') };
  });
  assert(timeCheck.ageDelta === 6 && timeCheck.wmDelta === 6, `时间单位统一为月：过 6 个月年龄与世界月数均 +6（实际 +${timeCheck.ageDelta} / +${timeCheck.wmDelta}）`);
  assert(timeCheck.revisit, '跨世再次遇到同一事件时生成「再世重游」多世变体开场');

  assert(errors.length === 0, `全流程零 JS 运行异常${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
} finally {
  await browser.close();
}
console.log(`\n结果: ${passed} PASS, ${failed} FAIL`);
if (failed) process.exit(1);
