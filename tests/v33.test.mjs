import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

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
const browser = await chromium.launch({ headless: true, executablePath: CHROME });

async function runSuite(url, label, shotDir) {
  console.log(`\n======== ${label} (${url}) ========`);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('#startGame');
  await sleep(450);
  await page.click('#startGame');
  await sleep(350);
  await page.evaluate(() => { closeModal(); if (V3.v4 && V3.v4.toggleMortalMode) V3.v4.toggleMortalMode(false); else state.mortalV4 = false; renderGame(); });

  console.log('[A] 仙界十六境与永恒纪元循环');
  const asc = await page.evaluate(async () => {
    const out = { steps: [] };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    state.realm = 8; state.layer = 9; state.qi = qiMax();
    const origRandom = Math.random;
    Math.random = () => 0.001;
    state._heartTrialDone = true;
    openBreakModal();
    out.modalTextBefore = document.querySelector('#modalRoot .modal-body')?.innerText || '';
    closeModal();
    startBreakthrough(false);
    await wait(2600);
    out.ascended = { realm: state.realm, layer: state.layer, immortalUnlocked: state.immortal.unlocked };
    closeModal();
    Math.random = origRandom;
    for (const r of [9, 10, 12, 16, 20, 24]) {
      state.realm = r; state.layer = 5; state.qi = qiMax() / 2;
      const st = stats();
      out.steps.push({ r, name: REALMS[r].name, qiMax: qiMax(), atk: st.atk, hp: st.maxHp, power: st.power, label: V3.eternal.fullRealmLabel(state) });
    }
    state.realm = 24; state.layer = 9; state.qi = qiMax(); saveState();
    const loaded = loadState();
    out.loadedRealm = loaded.realm; out.loadedQiMax = qiMax(loaded);
    state = loaded;
    state.qi = qiMax(); state._heartTrialDone = true;
    Math.random = () => 0.001;
    startBreakthrough(false);
    await wait(2600);
    Math.random = origRandom;
    out.eternalAfter = { era: state.eternalEra, realm: state.realm, layer: state.layer, marks: state.eternalMarks, label: V3.eternal.fullRealmLabel(state) };
    closeModal();
    state.realm = 10; state.layer = 9; state.qi = qiMax();
    openBreakModal();
    out.immortalBreakText = document.querySelector('#modalRoot .modal-body')?.innerText.slice(0, 300);
    closeModal();
    renderGame();
    out.heroText = document.getElementById('appMain').innerText.slice(0, 180);
    return out;
  });
  assert(asc.ascended.immortalUnlocked && asc.ascended.realm === 9 && asc.ascended.layer === 1, `渡劫圆满飞升后真正踏入散仙 1 层（实际 ${asc.ascended.realm}:${asc.ascended.layer}）`);
  assert(asc.steps.every(s => s.qiMax > 1e6 && Number.isFinite(s.atk) && Number.isFinite(s.hp)), '仙界各大境界修为上限与属性均为有效递增数值');
  assert(asc.steps[0].qiMax < asc.steps[asc.steps.length - 1].qiMax, '仙界修为上限随大境界严格递增');
  assert(asc.loadedRealm === 24, `存档读回不截断仙界境界（realm=${asc.loadedRealm}）`);
  assert(asc.eternalAfter.era === 2 && asc.eternalAfter.realm === 9 && asc.eternalAfter.marks === 1, `永恒真仙圆满后开启第 2 纪元并获得永恒道印（era=${asc.eternalAfter.era}, marks=${asc.eternalAfter.marks}）`);
  assert(asc.immortalBreakText.includes('仙界灵石淬雷'), '仙界突破弹窗正常显示并可灵石淬雷');

  console.log('[B] 长生赐福代价、上限与岁月孤离心魔考验');
  const life = await page.evaluate(() => {
    const S = V34Systems;
    if (!state.npcs.length) V3.generateNpcPool(state, V3.util.makeRng('t'));
    const p = state.npcs[0];
    p.ageMonths = 40 * 12; p.lifespan = 55; p.alive = true; p.compat = 50; p.favor = 60;
    state.partners = [p.id];
    state.stones = 1e8;
    state.realm = 1; state.layer = 3; state.immortalLife = false; state.mortalV4 = true;
    state.ageMonths = 30 * 12; state.lifespanBonusYears = 500;
    const v = S.ensureV34(state);
    v.insight = 0; v.essence = 0;
    const noInsight = V33Eternal.blessNpc(p.id);
    const lifeAfterRefuse = p.lifespan;
    v.insight = 10000;
    const age0 = state.ageMonths, life0 = p.lifespan;
    const yes = V33Eternal.blessNpc(p.id); closeModal();
    const gainY = p.lifespan - life0, costAgeM = state.ageMonths - age0, insightLeft = v.insight;
    const cap0 = p.mindCapYears, capAdded = p.blessAddedYears;
    let guard = 0;
    while (p.alive && (p.blessAddedYears || 0) < cap0 && guard < 20) { V33Eternal.blessNpc(p.id); closeModal(); guard++; }
    p.mindStrain = 30;
    const afterCap = V33Eternal.blessNpc(p.id);
    const batch = V33Eternal.blessAll();
    p.mindStrain = 30;
    V33Eternal.openLongevityModal();
    const modalTxt = document.getElementById('modalRoot').innerText;
    const hasBatchBtn = !!document.querySelector('[data-v33="blessAll"]');
    closeModal();
    // 心境考验触发
    p.lifespan = Math.max(p.lifespan, p.ageMonths / 12 + 500);
    state.mortalV4 = true;
    const trials0 = p.mindTrials || 0;
    state.worldMonths = (p.nextMindTrialMonth || state.worldMonths + 500) + 1;
    state.mortalDead = false; state.ageMonths = 30 * 12; state.lifespanBonusYears = 5000;
    V3.ecologyTick(state, 12, Math.random, {});
    const trials1 = p.mindTrials || 0;
    const hasMindScene = (state.mingTu.queue || []).some(q => q.startsWith('gen_mind_'));
    // 不点安慰，让心境负荷继续涨到崩解验证非永生与代价
    let diedNaturally = false;
    for (let i = 0; i < 30 && p.alive; i++) {
      state.worldMonths = (p.nextMindTrialMonth || state.worldMonths + 450) + 1;
      state.mortalDead = false; state.ageMonths = 30 * 12; state.lifespanBonusYears = 99999;
      V3.ecologyTick(state, 6, () => 0.5, {});
    }
    diedNaturally = !p.alive;
    // 单独测陪伴解心结
    const q = state.npcs.find(n => n.alive && n.id !== p.id) || V34Destiny.ensureStoryNpc('lin');
    q.alive = true;
    V33Eternal.blessNpc(q.id); closeModal();
    const st0 = q.mindStrain;
    state.stones = 1e6;
    const cm = V33Eternal.resolveMindTrial(q.id, 'comfort');
    closeModal();
    saveState();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    const savedQ = saved.npcs.find(n => n.id === q.id);
    return {
      noInsight, lifeAfterRefuse, life0, yes, gainY, costAgeM, insightLeft, cap0, capAdded, afterCap, batch,
      modalOk: modalTxt.includes('长生相伴') && modalTxt.includes('陪他走完这一生'), hasBatchBtn,
      trials0, trials1, hasMindScene, diedNaturally, finiteLife: Number.isFinite(p.lifespan) && p.lifespan < 1000,
      cmOk: cm.ok && q.mindStrain < st0, savedBlessFinite: saved.npcs.every(n => n.lifespan < 9999999) && (!savedQ || savedQ.lifespan < 9999999)
    };
  });
  assert(!life.noInsight && life.lifeAfterRefuse === life.life0, '只花灵石没有法则感悟/精元时拒绝赐长生');
  assert(life.yes && life.gainY > 0 && life.gainY <= 50 && life.costAgeM === 36, `赐福非永生（本次 +${life.gainY} 年）且凡界自身折寿 36 月、扣法则感悟`);
  assert(life.afterCap === false && life.batch.ok === false && !life.hasBatchBtn && life.modalOk, '受心境承受上限封顶，无批量赐福按钮且代码拒绝批量赐福');
  assert(life.trials1 > life.trials0 && life.hasMindScene && life.cmOk, '数十年后触发「岁月孤离」心境考验并入队专属场景，陪伴解心结可降低负荷');
  assert(life.diedNaturally && life.finiteLife, '被赐长生者心境崩解/寿尽会坐化，不再永生不死（与送终生态一致）');

  console.log('[C] 85 篇五域奇遇全分支可执行 + 命途结算正文与所得');
  const story = await page.evaluate(() => {
    const out = { totalRuns: 0, fails: [], sample: '' };
    const atlas = (window.V5EventAtlas && window.V5EventAtlas.EVENTS) || [];
    for (let ei = 0; ei < atlas.length; ei++) {
      const ev = atlas[ei];
      for (let ci = 0; ci < 2; ci++) {
        const snap = { hp: state.hp, stones: state.stones, mortalDead: state.mortalDead, bag: JSON.stringify(state.bag) };
        try {
          const sc = window.V5EventAtlas.buildScene(ev, 'v33_t_' + ei + '_' + ci);
          const res = sc.choices[ci].run(state);
          const txt = (res && typeof res === 'object') ? String(res.text || '') : String(res || '');
          out.totalRuns++;
          if (txt.length < 20 || txt.includes('undefined') || txt.includes('NaN')) out.fails.push(`${ev.id}[${ci}] bad text: ${txt.slice(0, 80)}`);
          if (!out.sample) out.sample = txt.slice(0, 120);
        } catch (e) {
          out.fails.push(`${ev.id}[${ci}] threw: ${e.message}`);
        } finally {
          state.hp = snap.hp; state.stones = snap.stones; state.mortalDead = false; state.bag = JSON.parse(snap.bag);
        }
      }
    }
    const cyCount = (window.CY_CONTENT && window.CY_CONTENT.events || []).length;
    // 命途真实结算流程
    state.mortalV4 = true; state.mortalDead = false; state.hp = stats().maxHp; state.ageMonths = 20 * 12;
    const sc = window.V5EventAtlas.buildScene(atlas[0], 'v33_ui_scene');
    V34Destiny.materializeGeneralScene(sc);
    state.mingTu.lastResult = null;
    const r = V34Destiny.chooseCurrentBranch(0);
    const lr = state.mingTu.lastResult || {};
    state.mortalV4 = false; state.mingTu.lastResult = null;
    renderGame();
    return { totalRuns: out.totalRuns, fails: out.fails.slice(0, 5), failCount: out.fails.length, cyCount, atlasCount: atlas.length, lastText: lr.text || '', gainsArr: Array.isArray(lr.gains), sample: out.sample };
  });
  assert(story.atlasCount === 85 && story.cyCount >= 80, `五域奇遇图鉴 85 篇与内容包 ${story.cyCount} 篇就绪`);
  assert(story.failCount === 0 && story.totalRuns >= 170, `奇遇全部分支 ${story.totalRuns} 次运行零异常且无 undefined/NaN（失败 ${story.failCount}：${story.fails.join('; ')}）`);
  assert(story.lastText.length > 10 && story.gainsArr, '奇遇在命途模式走真实结算并返回正文与所得列表');

  console.log('[D] 小说、海报与结缘分享');
  const saga = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    V33Saga.setConfig({ gameUrl: 'https://example.com/play', wechatId: 'wendao_author' });
    const novel = V33Saga.generateNovel(state);
    V33Saga.openSagaNovelModal('novel');
    await wait(100);
    const novelDom = document.querySelector('.v33-novel')?.innerText || '';
    V33Saga.openSagaNovelModal('poster');
    await wait(300);
    const posterImg = document.getElementById('v33PosterImg');
    const posterLen = posterImg ? posterImg.src.length : 0;
    const share = V33Saga.generateShareCopy(state);
    V33Saga.openRewardPage();
    const rewardHtml = document.getElementById('modalRoot').innerText;
    closeModal(); renderGame();
    const search = V3.v32.searchFeatures32('小说').map(f => f.name);
    return { novelLen: novel.text.length, novelDomLen: novelDom.length, hasName: novel.text.includes(state.name), posterLen, shareHasUrl: share.includes('https://example.com/play'), rewardHasWx: rewardHtml.includes('wendao_author'), search };
  });
  assert(saga.novelLen > 1800 && saga.hasName, `章回体小说生成成功（${saga.novelLen} 字，包含角色道号）`);
  assert(saga.novelDomLen > 1200, `小说弹窗完整渲染（DOM 文本 ${saga.novelDomLen} 字）`);
  assert(saga.posterLen > 20000, `国风人生海报成功绘制成图片（dataURL 长度 ${saga.posterLen}）`);
  assert(saga.shareHasUrl && saga.rewardHasWx, '分享文案含游戏链接、赞赏页正确展示配置的联系方式');
  assert(saga.search.some(n => n.includes('我这一生')), '搜索「小说」可直达我这一生功能');

  if (shotDir) {
    fs.mkdirSync(shotDir, { recursive: true });
    await page.evaluate(() => V33Saga.openSagaNovelModal('poster'));
    await sleep(300);
    const tag = label === 'HTTP' ? 'http' : 'file';
    await page.screenshot({ path: path.join(shotDir, `v33-${tag}-poster.png`) });
    const dataUrl = await page.evaluate(() => V33Saga.drawScrollPoster(state).toDataURL('image/png'));
    fs.writeFileSync(path.join(shotDir, `poster-${tag}.png`), Buffer.from(dataUrl.split(',')[1], 'base64'));
    await page.evaluate(() => { V33Saga.openSagaNovelModal('novel'); });
    await sleep(200);
    await page.screenshot({ path: path.join(shotDir, `v33-${tag}-novel.png`) });
    await page.evaluate(() => { closeModal(); renderGame(); });
  }

  console.log('[E] 仙界与全功能目录回归');
  const reg = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    state.mortalV4 = false; state.realm = Math.max(10, state.realm || 0); state.layer = 5;
    state.immortal = state.immortal || { unlocked: true, laws: { sword: 1, body: 1, void: 1 }, office: 1 };
    state.immortal.unlocked = true; state.stones = 1e9;
    const fails = [];
    for (const f of V3.v32.FEATURE_INDEX_32) {
      try { closeModal(); f.go(); await wait(40); }
      catch (e) { fails.push(f.id + ': ' + e.message); }
    }
    closeModal();
    for (const t of ['cult', 'travel', 'fate', 'cave', 'bag']) {
      try { currentTab = t; renderGame(); } catch (e) { fails.push('tab ' + t + ': ' + e.message); }
    }
    currentTab = 'cult'; ui.cultView = 'main'; renderGame();
    const hasNovelCard = document.getElementById('appMain').innerHTML.includes('我这一生');
    try {
      if (typeof V3.advanceWorldTime === 'function') V3.advanceWorldTime(200, '测试演化');
      else V3.ecologyTick(state, 200, Math.random, {});
    } catch (e) { fails.push('advance200: ' + e.message); }
    return { fails, hasNovelCard, idxCount: V3.v32.FEATURE_INDEX_32.length };
  });
  assert(reg.fails.length === 0, `全部功能索引入口（${reg.idxCount} 项）+ 5 沙盒页签 + 200 月世界演化无报错（${reg.fails.join(' | ')}）`);
  assert(reg.hasNovelCard, '修行页内嵌「我这一生」小说与海报入口');
  assert(errors.length === 0, `全程零未捕获异常（${errors.slice(0, 3).join(' ; ')}）`);
  await ctx.close();
  if (errors.length) console.error('CAPTURED PAGE ERRORS:', errors);
}

const { server, url: httpUrl } = await startServer(root);
try {
  try { await runSuite(httpUrl + '/index.html', 'HTTP', path.join(root, 'shots')); }
  catch (e) { failed++; console.error('HTTP SUITE THREW:', e.message, e.stack); }
  try { await runSuite(`file://${path.join(root, 'index.html').replace(/\\/g, '/')}`, 'FILE-DIRECT', path.join(root, 'shots')); }
  catch (e) { failed++; console.error('FILE SUITE THREW:', e.message, e.stack); }
} finally {
  server.close();
  await browser.close();
}
console.log(`\nV3.3 Result: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

