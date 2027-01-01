import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch(_) { playwright = createRequire(path.join(process.env.APPDATA || process.cwd(), 'npm/node_modules/playwright/package.json'))('playwright'); }
const { chromium } = playwright;
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);
const CHROME = chromeCandidates.find(p => { try { return fs.existsSync(p); } catch(_) { return false; } }) || chromeCandidates[0];

let passed = 0, failed = 0;
const failures = [];
function assert(cond, msg, extra){
  if(cond){ passed++; console.log('  PASS', msg); return; }
  failed++;
  const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : '';
  console.error('  FAIL', msg + detail);
  failures.push(msg + detail);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const srv = await startServer(root);
const browser = await chromium.launch({ headless:true, executablePath:CHROME });
const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, locale:'zh-CN', serviceWorkers:'block' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const evidence = { generatedAt:new Date().toISOString(), viewport:'390x844', sections:{} };

try {
  await page.goto(srv.url + '/index.html', { waitUntil:'load' });
  await page.waitForSelector('#startGame', { timeout:20000 });
  await page.waitForTimeout(350);

  await page.evaluate(() => {
    window.__cy01Fresh = function(seed, originId){
      // 01 的出生账本用例覆盖“主动选择旧人生”路径；默认自由人生由 open-10 跨线验收单独覆盖。
      window.V10Story.setPendingLife('xian_di_zhuan_shi');
      V34Systems.startFreshCharacter({ name:'测试', originId:originId || 'farm', rootId:'triple', seed:seed, lifeSeed:seed });
      // 夹具：真实王朝供奉身份，跨年由 V3.applyIdentityPeriodicRewards 发放岁俸（不再依赖旧版 V5Guide 误判的 +80 目标奖励）
      state.identities = state.identities || {};
      state.identities.dynastyEnvoy = { level:3, metric:'dynastyMerit', since:1 };
      state.lastSalaryYear = 0;
      return JSON.parse(JSON.stringify({ seed, originId:originId || 'farm', worldSeed:state.worldSeed, worldMonths:state.worldMonths, ageMonths:state.ageMonths, stones:state.stones }));
    };
    window.__cy01Snap = null;
    window.__cy01Scene = function(kind, months, opts){
      opts = opts || {};
      const id = 'gen_cy01_' + (window.__cy01Seq = (window.__cy01Seq || 0) + 1);
      const run = function(){
        if(kind === 'zero'){ state.stones = Math.round((state.stones || 0) + 3); return { text:'未跨月的一折，炉火刚添了一把柴。', gains:['灵石 +3'] }; }
        if(kind === 'twelve'){ state.stones = Math.max(0, Math.round((state.stones || 0) - 10)); return { text:'十二个月的一折，山路走了很远。', gains:['灵石 -10'] }; }
        if(kind === 'long'){ state.bag = state.bag || {}; state.bag.herb = Math.round((state.bag.herb || 0) + 2); return { text:'漫长的一折，灵草长满山坡。', gains:[] }; }
        if(kind === 'plot'){ window.__cy01MakeOffer(); return { text:'一折旧事落定，世界递来新的机缘。', gains:[] }; }
        if(kind === 'death'){ return { text:'岁月催人老，你感到寿元将尽。', gains:[] }; }
        if(kind === 'passAway'){ state.ageMonths = D_lifeMax(state) * 12 + 1; return { text:'你换上一身干净道袍，安静地闭上眼睛。', gains:['此生圆满落幕'], passAway:true }; }
        if(kind === 'twelveStones'){ state.stones = Math.round((state.stones || 0) + 5); return { text:'十二个月的一折，得了一笔小财。', gains:['灵石 +5'] }; }
        return { text:'测试结果。', gains:[] };
      };
      const sc = {
        id, title:opts.title || '结算测试折', tag:'测试 · 结算', text:'这是一段用于核对结算的测试正文。',
        choices:[{ label:'测试选项', sub:'历时 ' + months + ' 月', months:months, run:run, next:null }]
      };
      V34Destiny.materializeGeneralScene(sc);
      state.mingTu.active = id;
      state.mingTu.lastResult = null;
      renderGame();
      return id;
    };
    window.__cy01MakeOffer = function(tplId){
      const id = tplId || 'p_child_fever';
      try {
        const p = V7Plot.ensure(state);
        p.arcs = [{ id:id, kind:'幼年', title:'夜里的高热', dueAt:Number(state.worldMonths || 1) + 6, goal:'母亲与幼弟' }];
      } catch(_){}
      V8World.onPlotResolved(state, id, 0, ['得'], ['失']);
      return (V8Chains.offers(state) || [])[0] || null;
    };
    window.D_lifeMax = function(s){ try { return V34Destiny.lifeMaxYears(s); } catch(_) { return 100; } };
    window.__cy01Invariant = function(pre, res){
      const totalStones = Number(state.stones || 0) - Number(pre.stones || 0);
      const directStones = (res.direct && res.direct.entries || []).filter(e => e.key === 'stones').reduce((a, e) => a + Number(e.delta || 0), 0);
      const periodStones = (res.period && res.period.entries || []).filter(e => e.key === 'stones').reduce((a, e) => a + Number(e.delta || 0), 0);
      const penaltyStones = (res.penalties || []).reduce((a, p) => a - Number((p.actual && p.actual.stones) || 0), 0);
      return { totalStones, directStones, periodStones, penaltyStones, diff:Math.abs(totalStones - (directStones + periodStones + penaltyStones)) };
    };
  });

  console.log('\n[1] 固定种子 ≥30 新档 × 三出生选项：未接机缘不扣款、12 月真实流逝、结果页单一摘要与可展开细账');
  {
    const seeds = Array.from({ length:30 }, (_, i) => 'open01-seed-' + (i + 1));
    const summary = { runs:0, penalties:0, offers:0, legacyChangeBox:0, missingSummary:0, badView:0, badDirect:0, badTime:0, badWindow:0, minPeriodStones:Infinity, badInvariant:0, badLossInGains:0, badResultPage:0 };
    let sample = null;
    for(const seed of seeds){
      for(let idx = 0; idx < 3; idx++){
        await page.evaluate(({ seed }) => window.__cy01Fresh(seed, 'farm'), { seed });
        await page.waitForTimeout(15);
        const pre = await page.evaluate(() => ({
          stones:Number(state.stones || 0), heart:Number(state.heartDemon || 0), hp:Number(state.hp || 0),
          worldMonths:Number(state.worldMonths || 1), ageMonths:Number(state.ageMonths || 0),
          penalties:(state.v8Chains && state.v8Chains.history || []).filter(h => h && h.penalty).length
        }));
        await page.click('[data-v4="chooseScene"][data-idx="' + idx + '"]');
        await page.waitForTimeout(70);
        const post = await page.evaluate(() => {
          const res = state.mingTu.lastResult || {};
          const view = window.CYOpen.settlement.view(state) || {};
          const offers = window.CYOpen.settlement.offers(state) || [];
          const history = (state.v8Chains && state.v8Chains.history) || [];
          const pageEl = document.querySelector('[data-page="mingtu-result"]');
          return {
            stones:Number(state.stones || 0), heart:Number(state.heartDemon || 0), hp:Number(state.hp || 0),
            worldMonths:Number(state.worldMonths || 1), ageMonths:Number(state.ageMonths || 0),
            penalties:history.filter(h => h && h.penalty).length,
            penaltyRows:history.filter(h => h && h.penalty).map(h => ({ action:h.action, accepted:h.accepted, actual:h.actual, requested:h.requested })),
            res:JSON.parse(JSON.stringify({ summary:res.summary, gains:res.gains, costs:res.costs, direct:res.direct, period:res.period, penalties:res.penalties, months:res.months, elapsedMonths:res.elapsedMonths, requestedMonths:res.requestedMonths, offers:res.offers, settlementId:res.settlementId, version:res.version })),
            view:JSON.parse(JSON.stringify({ summary:view.summary, settlementId:view.settlementId, version:view.version, legacy:view.legacy, penalties:view.penalties, offers:view.offers, direct:view.direct, period:view.period, elapsedMonths:view.elapsedMonths, months:view.months })),
            offers:offers.map(o => ({ id:o.id, dueAt:o.dueAt, offeredAt:o.offeredAt, monthsLeft:o.monthsLeft, accepted:o.accepted, riskText:o.riskText, terms:o.terms })),
            hasSummary:!!pageEl && pageEl.querySelectorAll('[data-cy01-summary]').length === 1,
            hasLedger:!!pageEl && !!pageEl.querySelector('[data-cy01-ledger]'),
            legacyChangeBox:!!pageEl && pageEl.querySelectorAll('.v6-change-box:not([data-cy01-summary])').length,
            offerButtons:!!pageEl && pageEl.querySelectorAll('[data-cyoffer]').length,
            pageText:pageEl ? pageEl.innerText.slice(0, 160) : ''
          };
        });
        summary.runs++;
        if(post.penalties !== 0 || post.res.penalties.length) summary.penalties++;
        summary.offers += post.offers.length;
        if(post.legacyChangeBox) summary.legacyChangeBox++;
        if(!post.hasSummary || !post.hasLedger) summary.missingSummary++;
        if(!post.res.summary || !post.view.summary || post.view.legacy !== false || post.view.summary !== post.res.summary || post.view.settlementId !== post.res.settlementId) summary.badView++;
        if(post.res.version !== 1 || post.res.elapsedMonths !== 12 || post.worldMonths - pre.worldMonths !== 12 || post.ageMonths - pre.ageMonths !== 12 || post.res.months !== 12) summary.badTime++;
        if(!post.hasSummary || !post.hasLedger || post.offerButtons !== post.offers.length * 2) summary.badResultPage++;
        const direct = post.res.direct || { entries:[], gains:[], costs:[] };
        const directKeys = (direct.entries || []).map(e => e.key + ':' + e.delta).sort().join(',');
        const expectDirect = idx === 0 ? (pre.heart > 0 ? 'heartDemon:-1' : '') : (idx === 1 ? 'bag:herb:1,hp:-2' : 'heartDemon:1,stones:6');
        if(directKeys !== expectDirect) summary.badDirect++;
        const allGainsText = (post.res.gains || []).join('|');
        if(/代价|失去|失：|灵石\s*-|气血\s*-|心魔\s*\+/.test(allGainsText)) summary.badLossInGains++;
        const inv = await page.evaluate(({ pre }) => window.__cy01Invariant(pre, state.mingTu.lastResult), { pre });
        if(inv.diff > 1e-6) summary.badInvariant++;
        const periodStones = inv.periodStones;
        if(pre.worldMonths <= 12 && post.worldMonths > 12){
          if(periodStones < summary.minPeriodStones) summary.minPeriodStones = periodStones;
        }
        for(const o of post.offers){
          if(o.accepted !== false || !o.riskText || !/灵石 -15/.test(o.riskText) || !/心魔 \+2/.test(o.riskText) || !/声望 -3/.test(o.riskText)) summary.badWindow++;
          if(!(o.dueAt > post.worldMonths) || !(o.dueAt - o.offeredAt >= 3) || !(o.dueAt - o.offeredAt <= 8)) summary.badWindow++;
        }
        if(!sample && post.offers.length && idx === 0) sample = { seed, idx, pre, post, inv };
      }
    }
    evidence.sections.seedMatrix = Object.assign({ seeds:seeds.length, sample }, summary);
    assert(summary.runs === 90, `30 个固定种子 × 3 个出生选项共完成 ${summary.runs} 次真实点击`);
    assert(summary.penalties === 0, `90 次出生选择未出现任何未接受支线罚款（罚款次数 ${summary.penalties}）`);
    assert(summary.offers >= 10, `世界机缘真实生成且保持未接受状态（共 ${summary.offers} 条）`);
    assert(summary.badWindow === 0, '未接受机缘都有 3—8 月真实响应窗口，并明示接受后超时风险（灵石 -15 / 心魔 +2 / 声望 -3）');
    assert(summary.badDirect === 0, '直接收益/明确代价取自真实差额：三个出生选项分别只有各自实际变动');
    assert(summary.badLossInGains === 0, '结果页 gains 不再混入“代价/失去/扣款”等损失');
    assert(summary.badTime === 0, '出生选择 12 个月按实际流逝记账（worldMonths/ageMonths/结果 elapsed 均为 12）');
    assert(summary.badView === 0, 'settlement.view(s) 返回可序列化且与最近结果一致的摘要');
    assert(summary.badInvariant === 0, '每次选择的总差额 = 直接差额 + 期间差额 + 承诺扣款（账目闭合）');
    assert(summary.minPeriodStones >= 80, `跨到第 12 月时同期灵石变化至少含岁俸（≥+80），且未归入直接所得（最小 ${summary.minPeriodStones}）`, summary.minPeriodStones);
    assert(summary.badResultPage === 0 && summary.legacyChangeBox === 0 && summary.missingSummary === 0, '结果页只有一份精简摘要、无旧“本段关键变化”重复块，细账与机缘按钮齐全');
    if(sample){
      assert(sample.post.res.gains.every(g => !/灵石 \+96|灵石 \+92|灵石 \+80/.test(g)) && sample.post.res.period.entries.some(e => e.key === 'stones' && e.delta >= 80), '同月岁俸等期间收入留在“同期世界变化”，没有归给选择');
    }
  }

  console.log('\n[2] 已接委托：明确接受才成承诺；超时/放弃只扣一次；余额不足按实际扣除；同月岁俸与超时扣款分离');
  {
    const fresh = await page.evaluate(() => window.__cy01Fresh('open01-timeout-seed', 'farm'));
    const setup = await page.evaluate(() => {
      const ch = V8Chains.build(state, true);
      ch.title = '测试已接委托';
      ch.dueAt = 12;
      ch.commitment.deadline = 12;
      state.mingTu.active = state.mingTu.active || (V34Destiny.currentScene() && state.mingTu.active);
      renderGame();
      return { id:ch.id, accepted:V8Chains.isAccepted(ch), stones:Number(state.stones || 0), heart:Number(state.heartDemon || 0), rep:Number((((V8Politics.ensure(state).worlds[ch.context.worldId] || V8Politics.ensure(state).worlds.qingming) || {}).factions || [{}])[0].reputation || 0), worldMonths:state.worldMonths };
    });
    await page.evaluate(() => { const b = document.querySelector('[data-v4="chooseScene"][data-idx="0"]'); if(b) b.click(); });
    await page.waitForTimeout(120);
    const timeoutPost = await page.evaluate(({ id }) => {
      const res = state.mingTu.lastResult || {};
      const view = window.CYOpen.settlement.view(state) || {};
      const hist = (state.v8Chains && state.v8Chains.history) || [];
      const penalties = hist.filter(h => h && h.penalty);
      const ch = V8Politics.ensure(state);
      const w = ch.worlds.qingming || Object.values(ch.worlds)[0];
      return {
        stones:Number(state.stones || 0), heart:Number(state.heartDemon || 0),
        rep:Number((w && w.factions && w.factions[0] && w.factions[0].reputation) || 0),
        worldMonths:state.worldMonths,
        penalties:penalties.map(h => ({ id:h.id, title:h.title, action:h.action, accepted:h.accepted, requested:h.requested, actual:h.actual })),
        res:JSON.parse(JSON.stringify({ summary:res.summary, gains:res.gains, costs:res.costs, direct:res.direct, period:res.period, penalties:res.penalties, elapsedMonths:res.elapsedMonths })),
        view:JSON.parse(JSON.stringify({ summary:view.summary, penalties:view.penalties })),
        active:state.v8Chains.active.length,
        hasPenaltyText:document.querySelector('[data-page="mingtu-result"]')?.innerText.includes('承诺违约扣款') || false,
        ledgerOpen:document.querySelector('[data-cy01-ledger]')?.open || false
      };
    }, setup);
    const inv = await page.evaluate(({ pre, res }) => window.__cy01Invariant(pre, res), { pre:{ stones:setup.stones }, res:timeoutPost.res });
    const p = timeoutPost.penalties[0];
    evidence.sections.acceptedTimeout = { setup, timeoutPost, inv };
    assert(setup.accepted === true, '接受后的委托才进入已接状态，明确记录 accepted/deadline/terms');
    assert(timeoutPost.penalties.length === 1 && p && p.id === setup.id && p.action === 'expired' && p.accepted === true, '已接委托超时只生成一条违约记录');
    assert(p.requested.stones === 15 && p.requested.heart === 2 && p.requested.rep === -3 && p.actual.stones === 15 && p.actual.heart === 2 && p.actual.rep === -3, '已接委托超时按约定扣 15 灵石/2 心魔/-3 声望，并记录 requested 与 actual', p);
    assert(timeoutPost.res.penalties.length === 1 && timeoutPost.res.penalties[0].title === '测试已接委托', '结果页把已接超时扣款单列为“承诺扣款”');
    assert(inv.diff <= 1e-6 && inv.penaltyStones === -15 && inv.periodStones >= 80, '同月岁俸留在同期变化，超时 -15 单列，总差额闭合', inv);
    assert(!/灵石 -15/.test((timeoutPost.res.gains || []).join('|')) && !/灵石 -15/.test((timeoutPost.res.costs || []).join('|')), '承诺扣款不混入直接所得或直接代价');
    assert(timeoutPost.view.penalties.length === 1 && timeoutPost.view.summary === timeoutPost.res.summary, 'view(s) 返回同一份真实结果与承诺扣款');
    assert(timeoutPost.active === 0, '超时后事件链移出 active');
    await page.evaluate(() => V3.advanceWorldTime(2, '超时后再走两月', { deferSave:true }));
    const again = await page.evaluate(() => ({ penalties:(state.v8Chains.history || []).filter(h => h && h.penalty).length, stones:state.stones }));
    assert(again.penalties === 1, '继续推进两个月不会重复扣同一笔超时款');

    // 已接委托主动放弃：扣 20/3/-4，且只扣一次
    await page.evaluate(() => window.__cy01Fresh('open01-abandon-seed', 'farm'));
    const abandon = await page.evaluate(() => {
      const ch = V8Chains.build(state, true);
      const w = V8Politics.ensure(state); const world = w.worlds[ch.context.worldId] || w.worlds.qingming;
      const before = { stones:state.stones, heart:state.heartDemon, rep:world.factions[0].reputation };
      const r1 = V8Objectives.act(state, 'chain:' + ch.id, 'abandon');
      const mid = { stones:state.stones, heart:state.heartDemon, rep:world.factions[0].reputation, active:state.v8Chains.active.length, hist:state.v8Chains.history.slice(-1)[0] };
      const r2 = V8Objectives.act(state, 'chain:' + ch.id, 'abandon');
      const after = { stones:state.stones, heart:state.heartDemon, rep:world.factions[0].reputation, penalties:state.v8Chains.history.filter(h => h && h.penalty).length };
      return { before, r1:{ ok:r1.ok }, mid, r2:{ ok:r2.ok, msg:r2.msg }, after };
    });
    evidence.sections.acceptedAbandon = abandon;
    assert(abandon.r1.ok && abandon.mid.active === 0 && abandon.mid.stones === abandon.before.stones - 20 && abandon.mid.heart === abandon.before.heart + 3 && abandon.mid.rep === abandon.before.rep - 4, '已接委托主动放弃按约定扣 20 灵石/3 心魔/-4 声望');
    assert(abandon.mid.hist && abandon.mid.hist.action === 'abandoned' && abandon.mid.hist.penalty === true && abandon.mid.hist.actual.stones === 20, '放弃写入 penalty 历史并记录实际扣款');
    assert(abandon.r2.ok === false && abandon.after.penalties === 1 && abandon.after.stones === abandon.mid.stones, '重复放弃被拒绝，不会二次扣款');

    // 未接受机缘：放弃=暂不理会，不扣任何资源
    await page.evaluate(() => window.__cy01Fresh('open01-decline-seed', 'farm'));
    const decline = await page.evaluate(() => {
      const offer = window.__cy01MakeOffer();
      const before = { stones:state.stones, heart:state.heartDemon, hp:state.hp, age:state.ageMonths };
      const r = V8Objectives.act(state, 'chain:' + offer.id, 'abandon');
      const hist = state.v8Chains.history.slice(-1)[0];
      return { offer:{ id:offer.id, accepted:offer.accepted }, before, ok:r.ok, text:r.text, after:{ stones:state.stones, heart:state.heartDemon, hp:state.hp, age:state.ageMonths }, active:state.v8Chains.active.length, hist:{ action:hist.action, penalty:hist.penalty, accepted:hist.accepted, costs:hist.costs }, penalties:state.v8Chains.history.filter(h => h && h.penalty).length };
    });
    evidence.sections.unacceptedDecline = decline;
    assert(decline.ok && decline.active === 0 && decline.penalties === 0, '未接受机缘放弃/暂不理会直接收束，不产生罚款');
    assert(decline.before.stones === decline.after.stones && decline.before.heart === decline.after.heart && decline.before.hp === decline.after.hp && decline.before.age === decline.after.age, '未接受机缘放弃前后灵石/心魔/气血/年龄完全不变');
    assert(decline.hist.action === 'declined' && decline.hist.penalty === false && decline.hist.accepted === false && decline.hist.costs.length === 0, '未接受放弃写入 declined 历史，成本为空');

    // 余额不足：按实际扣除，仍记录 requested 与 actual
    await page.evaluate(() => window.__cy01Fresh('open01-poor-seed', 'farm'));
    const poor = await page.evaluate(() => {
      const ch = V8Chains.build(state, true);
      state.stones = 5;
      ch.dueAt = state.worldMonths;
      ch.commitment.deadline = state.worldMonths;
      V8Chains.tick(state, state.worldMonths);
      const h = state.v8Chains.history.slice(-1)[0];
      return { stones:state.stones, heart:state.heartDemon, requested:h.requested, actual:h.actual, action:h.action, penalty:h.penalty };
    });
    evidence.sections.insufficient = poor;
    assert(poor.action === 'expired' && poor.penalty === true && poor.requested.stones === 15 && poor.actual.stones === 5 && poor.stones === 0, '余额不足时超时只扣实际 5 灵石，记录应扣 15 与实扣 5', poor);
    assert(poor.actual.heart === 2, '余额不足时心魔仍按约定 +2');
  }

  console.log('\n[3] 0 / 12 / 120 月实际时间、跨月死亡与传承结果');
  {
    await page.evaluate(() => window.__cy01Fresh('open01-time-seed', 'farm'));
    const zero = await page.evaluate(() => {
      const pre = { stones:state.stones, worldMonths:state.worldMonths, ageMonths:state.ageMonths };
      window.__cy01Scene('zero', 0);
      const r = V34Destiny.chooseCurrentBranch(0);
      renderGame();
      const res = state.mingTu.lastResult;
      return { pre, ok:r.ok, after:{ stones:state.stones, worldMonths:state.worldMonths, ageMonths:state.ageMonths }, res:{ months:res.months, elapsedMonths:res.elapsedMonths, requestedMonths:res.requestedMonths, summary:res.summary, gains:res.gains, costs:res.costs, direct:res.direct, period:res.period } };
    });
    assert(zero.ok && zero.res.elapsedMonths === 0 && zero.res.months === 0 && zero.pre.worldMonths === zero.after.worldMonths && zero.pre.ageMonths === zero.after.ageMonths, '0 月选择不推进时间，结果按实际 0 月记录');
    assert(zero.after.stones === zero.pre.stones + 3 && zero.res.direct.entries.some(e => e.key === 'stones' && e.delta === 3) && zero.res.period.entries.length === 0, '0 月选择直接灵石 +3 来自真实差额，期间无变动');
    assert(/未跨月/.test(zero.res.summary), '0 月结果摘要写明未跨月');

    await page.evaluate(() => window.__cy01Fresh('open01-time12-seed', 'farm'));
    const twelve = await page.evaluate(() => {
      const pre = { stones:state.stones, worldMonths:state.worldMonths, ageMonths:state.ageMonths };
      window.__cy01Scene('twelve', 12);
      const r = V34Destiny.chooseCurrentBranch(0);
      renderGame();
      const res = state.mingTu.lastResult;
      return { pre, ok:r.ok, after:{ stones:state.stones, worldMonths:state.worldMonths, ageMonths:state.ageMonths }, res:{ months:res.months, elapsedMonths:res.elapsedMonths, requestedMonths:res.requestedMonths, summary:res.summary, gains:res.gains, costs:res.costs, direct:res.direct, period:res.period, penalties:res.penalties } };
    });
    assert(twelve.ok && twelve.res.elapsedMonths === 12 && twelve.after.worldMonths - twelve.pre.worldMonths === 12 && twelve.after.ageMonths - twelve.pre.ageMonths === 12, '12 月选择真实推进 12 个月（世界月与月龄一致）');
    assert(twelve.res.direct.costs.some(e => e.key === 'stones' && e.delta === -10) && !twelve.res.gains.some(g => /灵石 -10/.test(g)), '12 月选择中扣掉的 10 灵石进入明确代价，不混入所得');
    assert(twelve.res.period.entries.some(e => e.key === 'stones' && e.delta > 0), '12 月选择跨过岁俸月，期间收入进入同期变化而非直接所得');

    await page.evaluate(() => window.__cy01Fresh('open01-time120-seed', 'farm'));
    const long = await page.evaluate(() => {
      const pre = { stones:state.stones, worldMonths:state.worldMonths, ageMonths:state.ageMonths, penalties:(state.v8Chains && state.v8Chains.history || []).filter(h => h && h.penalty).length };
      window.__cy01Scene('long', 120);
      const r = V34Destiny.chooseCurrentBranch(0);
      renderGame();
      const res = state.mingTu.lastResult;
      return { pre, ok:r.ok, after:{ stones:state.stones, worldMonths:state.worldMonths, ageMonths:state.ageMonths, penalties:(state.v8Chains && state.v8Chains.history || []).filter(h => h && h.penalty).length }, res:{ months:res.months, elapsedMonths:res.elapsedMonths, requestedMonths:res.requestedMonths, summary:res.summary, direct:res.direct, period:res.period, penalties:res.penalties, offers:res.offers } };
    });
    evidence.sections.time120 = { pre:long.pre, after:long.after, months:long.res.elapsedMonths, summary:long.res.summary, penalties:long.res.penalties.length, offers:long.res.offers.length };
    assert(long.ok && long.res.elapsedMonths === 120 && long.after.worldMonths - long.pre.worldMonths === 120 && long.after.ageMonths - long.pre.ageMonths === 120, '120 月选择真实推进 120 个月，结果不按请求值糊弄');
    assert(long.after.penalties === 0 && long.res.penalties.length === 0, '120 月推进期间生成的未接受机缘不会在同期扣款');
    assert(long.res.direct.entries.some(e => e.key === 'bag:herb' && e.delta === 2), '120 月选择直接所得灵草 +2 来自真实差额');

    // 跨月死亡：实际只走到寿尽那个月
    await page.evaluate(() => window.__cy01Fresh('open01-death-seed', 'farm'));
    const deathSetup = await page.evaluate(() => {
      const max = D_lifeMax(state);
      state.ageMonths = max * 12 - 2;
      state.lifespanBonusYears = 0;
      state.v10Story = state.v10Story || {};
      state.v10Story.growthStage = 999;
      state.v10Story.lastPassiveYear = state.worldMonths;
      state.v10Story.current = null;
      if(state.v10Story.saga) state.v10Story.saga.status = 'done';
      state.v10Story.nextEventAt = 999999;
      state.v10Story.nextSagaAt = 999999;
      state.mingTu.queue = [];
      if(state.v55Story){ state.v55Story.scheduled = []; state.v55Story.pending = []; }
      window.__cy01Scene('death', 12);
      return { ageMonths:state.ageMonths, worldMonths:state.worldMonths, maxMonths:max * 12 };
    });
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await page.waitForTimeout(180);
    const death = await page.evaluate(() => {
      const res = state.mingTu.lastResult || {};
      const view = window.CYOpen.settlement.view(state) || {};
      const modal = document.getElementById('v4DeathModalOpen');
      if(modal) { try { closeModal(); } catch(_){} renderGame(); }
      const pageEl = document.querySelector('[data-page="mingtu-result"]');
      return {
        mortalDead:state.mortalDead, worldMonths:state.worldMonths, ageMonths:state.ageMonths,
        res:{ elapsedMonths:res.elapsedMonths, months:res.months, requestedMonths:res.requestedMonths, death:res.death, passAway:res.passAway, dangers:res.dangers, summary:res.summary, penalties:res.penalties },
        view:{ death:view.death, elapsedMonths:view.elapsedMonths, summary:view.summary },
        hasDanger:!!pageEl && !!pageEl.querySelector('[data-cy01-danger]'),
        text:pageEl ? pageEl.innerText.slice(0, 200) : ''
      };
    });
    evidence.sections.death = { setup:deathSetup, death };
    assert(death.mortalDead === true && death.res.death === true && death.res.passAway !== true, '跨月寿尽：真实死亡且不是直接 passAway');
    assert(death.res.elapsedMonths > 0 && death.res.elapsedMonths < 12 && death.worldMonths - deathSetup.worldMonths === death.res.elapsedMonths, '跨月死亡按实际走过月份结算，而不是原定 12 月', death.res);
    assert(death.hasDanger && death.res.dangers.some(d => d.type === 'death') && death.view.death === true, '死亡结果页展示“当前危险”，读档视图保留死亡信息');
    assert(death.view.summary === death.res.summary, '跨月死亡后 settlement.view 仍返回最近结果摘要');

    // passAway：此生落幕，保留传承入口，不把年龄跳变算成资源代价
    await page.evaluate(() => window.__cy01Fresh('open01-pass-seed', 'farm'));
    await page.evaluate(() => { window.__cy01Scene('passAway', 0); });
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await page.waitForTimeout(180);
    const pass = await page.evaluate(() => {
      const res = state.mingTu.lastResult || {};
      const modal = document.getElementById('v4DeathModalOpen');
      const modalText = modal ? modal.innerText.slice(0, 120) : '';
      if(modal) { try { closeModal(); } catch(_){} renderGame(); }
      const pageEl = document.querySelector('[data-page="mingtu-result"]');
      return {
        res:{ passAway:res.passAway, death:res.death, elapsedMonths:res.elapsedMonths, summary:res.summary, direct:res.direct, dangers:res.dangers },
        modalOpen:!!modal, modalText,
        continueText:pageEl?.querySelector('[data-v4="continueLife"]')?.innerText || '',
        returnFree:!!pageEl?.querySelector('[data-v4="returnFree"]')
      };
    });
    evidence.sections.passAway = pass;
    assert(pass.res.passAway === true && pass.res.elapsedMonths === 0 && pass.res.dangers.some(d => d.type === 'death'), 'passAway 结果标记此生落幕与死亡危险，时间 0 月');
    assert(!pass.res.direct.entries.some(e => e.key === 'ageMonths'), 'passAway 的年龄跳变不当作资源代价记账');
    assert(/此生落幕 · 薪火相续/.test(pass.continueText) && !pass.returnFree, '落幕结果页保留传承入口，不提供“返回自由行动”绕过死亡');
  }

  console.log('\n[4] 旧档迁移保留进度、旧结果可读、读档往返与防连点重复结算');
  {
    await page.evaluate(() => window.__cy01Fresh('open01-legacy-seed', 'farm'));
    const legacy = await page.evaluate(() => {
      const fold = (i) => ({ title:'第' + i + '折', goal:'目标' + i, obstacle:'阻碍' + i, cost:'气血 -4', branches:['upgrade','counter','betray','pivot','converge'] });
      const row = { id:'legacy_ch_1', title:'旧档未接旧事', source:'旧档', templateId:'p_old_template', context:{ worldId:'qingming', locId:'qingxi' }, stage:2, totalStages:4, folds:[fold(1),fold(2),fold(3),fold(4)], createdAt:1, dueAt:5, branchHistory:[{ at:1, action:'upgrade' }], status:'active', current:{ goal:'目标2', obstacle:'阻碍2', cost:'气血 -4', branches:['upgrade','counter','betray','pivot','converge'] }, tags:[] };
      state.v8Chains = { active:[row], history:[], seq:1, lastArmAt:1 };
      state.stones = 100; state.heartDemon = 10;
      V8Chains.ensure(state);
      const migrated = { accepted:row.commitment.accepted, migrated:row.commitment.migrated, stage:row.stage, total:row.totalStages, folds:row.folds.length, history:row.branchHistory.length, dueAt:row.dueAt };
      V8Chains.tick(state, 5);
      const expired = { stones:state.stones, heart:state.heartDemon, active:state.v8Chains.active.length, hist:state.v8Chains.history.slice(-1)[0], penalties:state.v8Chains.history.filter(h => h && h.penalty).length };
      // 旧档已接标记
      const row2 = JSON.parse(JSON.stringify(row));
      row2.id = 'legacy_ch_2'; row2.title = '旧档已接旧事'; row2.status = 'active'; delete row2.commitment; row2.accepted = true; row2.acceptedAt = 2; row2.dueAt = 4; row2.stage = 1;
      state.v8Chains = { active:[row2], history:[], seq:2, lastArmAt:1 };
      state.stones = 100; state.heartDemon = 10;
      V8Chains.ensure(state);
      const migrated2 = { accepted:row2.commitment.accepted, migrated:row2.commitment.migrated, stage:row2.stage };
      V8Chains.tick(state, 4);
      const expired2 = { stones:state.stones, heart:state.heartDemon, active:state.v8Chains.active.length, hist:state.v8Chains.history.slice(-1)[0] };
      return { migrated, expired, migrated2, expired2 };
    });
    evidence.sections.legacyMigration = legacy;
    assert(legacy.migrated.accepted === false && legacy.migrated.migrated === true && legacy.migrated.stage === 2 && legacy.migrated.total === 4 && legacy.migrated.folds === 4 && legacy.migrated.history === 1 && legacy.migrated.dueAt === 5, '旧档无证据事件链保守迁移为未接受，保留 stage/folds/branchHistory/dueAt 进度');
    assert(legacy.expired.stones === 100 && legacy.expired.heart === 10 && legacy.expired.active === 0 && legacy.expired.penalties === 0 && legacy.expired.hist.action === 'expired' && legacy.expired.hist.accepted === false, '旧档未接事件链到期只写传闻历史，不扣资源');
    assert(legacy.migrated2.accepted === true && legacy.migrated2.migrated === true && legacy.migrated2.stage === 1, '旧档明确 accepted/acceptedAt 标记迁移为已接，保留 stage 进度');
    assert(legacy.expired2.stones === 85 && legacy.expired2.heart === 12 && legacy.expired2.hist.penalty === true && legacy.expired2.hist.actual.stones === 15, '旧档已接事件链到期按约定扣 15 灵石/2 心魔');

    // 旧版 lastResult 无 settlement 字段：仍可阅读并归类旧摘要
    await page.evaluate(() => {
      state.mingTu.lastResult = { title:'旧档结果', choice:'旧选择', text:'这是旧档留下的结果正文，仍可阅读。', gains:['叮！机缘认主','代价：错过屋里急事','心魔 +1'], months:12 };
      delete state.open01Settlement;
      renderGame();
    });
    await page.waitForTimeout(80);
    const oldRead = await page.evaluate(() => {
      const pageEl = document.querySelector('[data-page="mingtu-result"]');
      const view = window.CYOpen.settlement.view(state);
      return {
        result:pageEl ? pageEl.getAttribute('data-cy01-result') : null,
        hasSummary:!!pageEl?.querySelector('[data-cy01-summary]'),
        hasLedger:!!pageEl?.querySelector('[data-cy01-ledger]'),
        text:pageEl?.innerText || '',
        view:view ? { legacy:view.legacy, gains:view.gains, costs:view.costs, summary:view.summary } : null
      };
    });
    evidence.sections.legacyResult = { result:oldRead.result, summary:oldRead.view && oldRead.view.summary };
    assert(oldRead.result === 'legacy' && oldRead.hasSummary && oldRead.hasLedger && /旧档留下的结果正文/.test(oldRead.text), '旧版 lastResult 仍可渲染结果页并显示正文与摘要');
    assert(oldRead.view && oldRead.view.legacy === true && oldRead.view.gains.some(g => /机缘认主/.test(g)) && oldRead.view.costs.some(c => /代价：错过屋里急事/.test(c)) && !oldRead.view.gains.some(g => /代价/.test(g)), '旧结果摘要把“代价/心魔 +1”归入代价，不再混入所得');

    // 读档往返：新结果存盘后重新解析仍可读
    await page.evaluate(() => window.__cy01Fresh('open01-save-seed', 'farm'));
    await page.evaluate(() => { window.__cy01Scene('plot', 1); });
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await page.waitForTimeout(100);
    const beforeSave = await page.evaluate(() => {
      const v = window.CYOpen.settlement.view(state);
      return { summary:v.summary, id:v.settlementId, offers:v.offers.length };
    });
    const reloaded = await page.evaluate(() => {
      const saved = JSON.stringify(state);
      state = JSON.parse(saved);
      window.__v4RestoreRender();
      renderGame();
      const v = window.CYOpen.settlement.view(state);
      const pageEl = document.querySelector('[data-page="mingtu-result"]');
      return { summary:v && v.summary, id:v && v.settlementId, offers:v && v.offers.length, hasSummary:!!pageEl?.querySelector('[data-cy01-summary]'), hasLedger:!!pageEl?.querySelector('[data-cy01-ledger]'), text:pageEl?.innerText || '' };
    });
    evidence.sections.reload = { beforeSave, reloaded:{ summary:reloaded.summary, id:reloaded.id, offers:reloaded.offers, hasSummary:reloaded.hasSummary } };
    assert(reloaded.summary === beforeSave.summary && reloaded.id === beforeSave.id && reloaded.offers === beforeSave.offers, '读档后 settlement.view 返回同一份最近真实结果');
    assert(reloaded.hasSummary && reloaded.hasLedger && reloaded.text.includes('结算摘要'), '读档后结果页仍展示摘要与可展开细账');

    // 防连点/防重入：同一场景连续触发只结算一次
    await page.evaluate(() => window.__cy01Fresh('open01-double-seed', 'farm'));
    const doublePre = await page.evaluate(() => {
      window.__cy01Scene('twelveStones', 12);
      const pre = { stones:state.stones, worldMonths:state.worldMonths, book:(state.mingTu.book || []).length, hist:(state.open01Settlement && state.open01Settlement.history || []).length };
      const b = document.querySelector('[data-v4="chooseScene"][data-idx="0"]');
      if(b){ b.click(); b.click(); }
      return pre;
    });
    await page.waitForTimeout(120);
    const doublePost = await page.evaluate(() => ({
      stones:state.stones, worldMonths:state.worldMonths, book:(state.mingTu.book || []).length,
      choiceBooks:(state.mingTu.book || []).filter(b => b && b.title === '结算测试折').length,
      hist:(state.open01Settlement && state.open01Settlement.history || []).length,
      lastId:state.mingTu.lastResult && state.mingTu.lastResult.settlementId,
      summary:state.mingTu.lastResult && state.mingTu.lastResult.summary
    }));
    const guard = await page.evaluate(() => {
      const s = window.CYOpen.settlement;
      const rec = s.begin(state, { kind:'test', title:'重入测试', choice:'重入' });
      const r = V34Destiny.chooseCurrentBranch(0);
      s.cancel(state);
      return { began:!!rec, ok:r.ok, text:r.text || '' };
    });
    evidence.sections.doubleClick = { pre:doublePre, post:doublePost, guard };
    assert(doublePost.worldMonths - doublePre.worldMonths === 12 && doublePost.choiceBooks === 1 && doublePost.hist - doublePre.hist === 1, '同一按钮连点只推进一次 12 月、只写一笔本折手札与一次结算', { pre:doublePre, post:doublePost });
    assert(guard.began && guard.ok === false && /结算中/.test(guard.text), '结算进行中再次选择被拒绝，防重入');

    // 读档后再操作正常（从存档状态继续）
    await page.evaluate(() => { const saved = JSON.stringify(state); state = JSON.parse(saved); window.__v4RestoreRender(); renderGame(); });
    await page.waitForTimeout(50);
    const afterReloadChoice = await page.evaluate(() => {
      window.__cy01Scene('zero', 0);
      const r = V34Destiny.chooseCurrentBranch(0);
      return { ok:r.ok, summary:state.mingTu.lastResult && state.mingTu.lastResult.summary };
    });
    assert(afterReloadChoice.ok && /未跨月/.test(afterReloadChoice.summary || ''), '读档后可以继续正常结算新选择');
  }

  console.log('\n[5] 跨已接期限风险预览、目标板接受/放弃按钮、结果页机缘交互与同事件去重');
  {
    await page.evaluate(() => window.__cy01Fresh('open01-preview-seed', 'farm'));
    const preview = await page.evaluate(() => {
      const ch = V8Chains.build(state, true);
      ch.title = '期限临近的已接委托';
      ch.dueAt = state.worldMonths + 3;
      ch.commitment.deadline = ch.dueAt;
      const p2 = window.CYOpen.settlement.preview(state, 2);
      const p6 = window.CYOpen.settlement.preview(state, { months:6 });
      return {
        p2:{ crosses:p2.crosses.length, riskText:p2.riskText, accepted:p2.accepted.length },
        p6:{ crosses:p6.crosses.length, riskText:p6.riskText, accepted:p6.accepted.length, dueAt:ch.dueAt },
        hasRisk:/灵石 -15/.test(p6.riskText) && /期限临近的已接委托/.test(p6.riskText)
      };
    });
    evidence.sections.preview = preview;
    assert(preview.p2.crosses === 0 && preview.p6.crosses === 1 && preview.p6.accepted === 1 && preview.hasRisk, '预览 2 月不跨期限、预览 6 月明确提示将跨过已接委托期限与违约金');

    await page.evaluate(() => window.__cy01Fresh('open01-board-seed', 'farm'));
    const board = await page.evaluate(() => {
      const offer = window.__cy01MakeOffer();
      const list = V8Objectives.list(state, { limit:6 });
      const row = list.find(x => x.kind === 'chain');
      const html = V8Objectives.panelHtml(state);
      const before = { stones:state.stones, heart:state.heartDemon };
      V8Objectives.openPanel();
      return { offerId:offer.id, row:{ actions:row && row.actions, accepted:row && row.accepted, cost:row && row.cost }, htmlOk:html.includes('接受这条线') && html.includes('暂不理会') && html.includes('data-cyoffer="accept"') && html.includes('data-cyoffer="decline"'), before };
    });
    await page.waitForTimeout(80);
    await page.click('#modalRoot [data-cyoffer="accept"]');
    await page.waitForTimeout(100);
    const boardAccepted = await page.evaluate(() => {
      const row = state.v8Chains.active[0];
      const body = document.querySelector('#modalRoot .modal-body[data-v8panel="objectives"]');
      return { accepted:row && row.commitment && row.commitment.accepted, stones:state.stones, heart:state.heartDemon, modalText:body ? body.innerText : '', hasAcceptBtn:!!body?.querySelector('[data-cyoffer="accept"]') };
    });
    evidence.sections.boardAccept = { board, boardAccepted:{ accepted:boardAccepted.accepted, stones:boardAccepted.stones, heart:boardAccepted.heart, hasAcceptBtn:boardAccepted.hasAcceptBtn } };
    assert(board.row && board.row.accepted === false && board.row.actions.join(',') === 'accept,decline' && board.htmlOk, '目标板把未接受机缘列为“接受/暂不理会”，不再显示会扣款的完成/放弃');
    assert(boardAccepted.accepted === true && boardAccepted.stones === board.before.stones && boardAccepted.heart === board.before.heart, '目标板接受机缘不扣任何资源，只建立承诺');
    assert(boardAccepted.hasAcceptBtn === false && /放弃/.test(boardAccepted.modalText), '接受后目标板刷新为已接承诺操作（完成/暂缓/放弃）');
    await page.evaluate(() => { try { closeModal(); } catch(_){} });

    // 结果页机缘：接受/暂不理会按钮，不扣资源
    await page.evaluate(() => window.__cy01Fresh('open01-offerui-seed', 'farm'));
    await page.evaluate(() => { window.__cy01Scene('plot', 1); });
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await page.waitForTimeout(100);
    const offerUi = await page.evaluate(() => {
      const res = state.mingTu.lastResult;
      const before = { stones:state.stones, heart:state.heartDemon };
      return { offers:res.offers.length, accepted:res.offers[0] && res.offers[0].accepted, before, hasAccept:!!document.querySelector('[data-cyoffer="accept"]'), hasDecline:!!document.querySelector('[data-cyoffer="decline"]') };
    });
    await page.click('[data-cyoffer="decline"]');
    await page.waitForTimeout(100);
    const offerDeclined = await page.evaluate(() => {
      const res = state.mingTu.lastResult;
      return { offers:res.offers.length, stones:state.stones, heart:state.heartDemon, active:state.v8Chains.active.length, hist:state.v8Chains.history.slice(-1)[0], pageStillResult:!!document.querySelector('[data-page="mingtu-result"]') };
    });
    evidence.sections.resultOfferUi = { offerUi, offerDeclined:{ offers:offerDeclined.offers, stones:offerDeclined.stones, heart:offerDeclined.heart, active:offerDeclined.active } };
    assert(offerUi.offers >= 1 && offerUi.accepted === false && offerUi.hasAccept && offerUi.hasDecline, '结果页展示未接受机缘与“接受/暂不理会”按钮');
    assert(offerDeclined.offers === 0 && offerDeclined.stones === offerUi.before.stones && offerDeclined.heart === offerUi.before.heart && offerDeclined.active === 0 && offerDeclined.hist.action === 'declined' && offerDeclined.hist.penalty === false && offerDeclined.pageStillResult, '结果页点“暂不理会”后机缘消失、不扣资源、页面留在结果页');

    // 同模板/同地点一轮内不重复创建
    await page.evaluate(() => window.__cy01Fresh('open01-dedupe-seed', 'farm'));
    const dedupe = await page.evaluate(() => {
      const first = window.__cy01MakeOffer();
      V8Objectives.act(state, 'chain:' + first.id, 'decline');
      const immediate = V8Chains.flush(state);
      const afterImmediate = V8Chains.offers(state).length;
      V3.advanceWorldTime(1, '去重测试', { deferSave:true });
      V8Chains.flush(state);
      const after1m = V8Chains.offers(state).map(o => o.templateId);
      const activeBeforeTick = state.v8Chains.active.length;
      state.v8Chains.pendingOffer = false;
      V8Chains.tick(state, state.worldMonths + 10);
      const afterTick = state.v8Chains.active.length;
      return { firstId:first.id, immediate:immediate && immediate.id, afterImmediate, after1m, activeBeforeTick, afterTick, pending:state.v8Chains.pendingOffer };
    });
    evidence.sections.dedupe = dedupe;
    assert(dedupe.afterImmediate === 0 && dedupe.after1m.indexOf('p_child_fever') < 0, '同一模板/地点刚放下后不会立刻重复生成同一条线');
    assert(dedupe.afterTick === 0, '月度 tick 只到期结算与标记待生成，不在同一次推进里反复创建并超时');
    assert(dedupe.pending === true, 'tick 标记 pendingOffer，等待玩家边界 flush 再生成机缘');
  }

  console.log('\n[6] 390×844 三主题、离线可用与证据留存');
  {
    await page.evaluate(() => window.__cy01Fresh('open01-visual-seed', 'farm'));
    await page.evaluate(() => { window.__cy01Scene('plot', 12); });
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await page.waitForTimeout(150);
    const reportDir = path.join(root, 'reports/open/01');
    fs.mkdirSync(reportDir, { recursive: true });
    const themes = ['ink', 'star', 'crimson'];
    const themeRows = [];
    for(const theme of themes){
      await page.evaluate(t => { document.documentElement.setAttribute('data-v10-theme', t); }, theme);
      await page.waitForTimeout(60);
      const geo = await page.evaluate(() => {
        const pageEl = document.querySelector('[data-page="mingtu-result"]');
        const sum = pageEl?.querySelector('[data-cy01-summary]');
        const ledger = pageEl?.querySelector('[data-cy01-ledger]');
        const offerBtn = pageEl?.querySelector('[data-cyoffer="accept"]');
        const cont = pageEl?.querySelector('[data-v4="continueLife"]');
        return {
          page:!!pageEl, summary:!!sum, ledger:!!ledger, ledgerOpen:ledger ? ledger.open : null,
          summaryCount:pageEl ? pageEl.querySelectorAll('[data-cy01-summary]').length : 0,
          legacyChangeBox:pageEl ? pageEl.querySelectorAll('.v6-change-box:not([data-cy01-summary])').length : 0,
          offerBtn:offerBtn ? { h:Math.round(offerBtn.getBoundingClientRect().height), w:Math.round(offerBtn.getBoundingClientRect().width) } : null,
          cont:cont ? { h:Math.round(cont.getBoundingClientRect().height), w:Math.round(cont.getBoundingClientRect().width) } : null,
          overflowX:document.documentElement.scrollWidth > document.documentElement.clientWidth,
          bodyBg:getComputedStyle(document.body).backgroundColor,
          summaryText:sum ? sum.innerText.slice(0, 180) : ''
        };
      });
      await page.screenshot({ path:path.join(reportDir, 'result-' + theme + '.png'), fullPage:false });
      themeRows.push({ theme, geo });
    }
    evidence.sections.themes = themeRows;
    assert(themeRows.every(r => r.geo.page && r.geo.summary && r.geo.ledger && r.geo.summaryCount === 1 && r.geo.legacyChangeBox === 0), '三主题下结果页结构一致：单一摘要、可展开细账、无额外旧重复块');
    assert(themeRows.every(r => !r.geo.overflowX && r.geo.cont && r.geo.cont.h >= 44), '390×844 三主题无横向溢出，主继续按钮高度 ≥44px');
    assert(themeRows.every(r => r.geo.ledgerOpen === false), '细账默认收起，需要时再展开');
    assert(new Set(themeRows.map(r => r.geo.bodyBg)).size >= 2, '三主题切换产生实际配色差异', themeRows.map(r => r.geo.bodyBg));

    // 展开细账与键盘快捷键仍可用
    const interaction = await page.evaluate(() => {
      const ledger = document.querySelector('[data-cy01-ledger]');
      if(ledger) ledger.open = true;
      const rows = ledger ? ledger.querySelectorAll('.cy01-ledger-row').length : 0;
      const beforeTab = currentTab;
      return { rows, beforeTab, hasContinue:!!document.querySelector('[data-v4="continueLife"]'), hasFree:!!document.querySelector('[data-v4="returnFree"]') };
    });
    await page.keyboard.press('1');
    await page.waitForTimeout(80);
    const afterKey = await page.evaluate(() => ({ tab:currentTab, resultStill:!!document.querySelector('[data-page="mingtu-result"]') }));
    assert(interaction.rows >= 2 && interaction.hasContinue && interaction.hasFree, '细账展开后逐项可见，继续与返回自由行动入口齐全');
    assert(afterKey.tab === 'mingtu' && afterKey.resultStill, '结果页保留数字快捷键导航，切回命途仍停留在结果页');

    // 离线：断网后仍可结算与渲染
    await ctx.setOffline(true);
    await page.evaluate(() => {
      state.mingTu.lastResult = null;
      window.__cy01Scene('zero', 0);
    });
    await page.click('[data-v4="chooseScene"][data-idx="0"]');
    await page.waitForTimeout(120);
    const offline = await page.evaluate(() => ({ ok:!!state.mingTu.lastResult, summary:state.mingTu.lastResult && state.mingTu.lastResult.summary, hasSummary:!!document.querySelector('[data-cy01-summary]') }));
    await ctx.setOffline(false);
    evidence.sections.offline = offline;
    assert(offline.ok && offline.hasSummary && /未跨月/.test(offline.summary || ''), '离线状态下仍可完成选择、结算并渲染结果页');

    // 返回自由行动按钮
    await page.click('[data-v4="returnFree"]');
    await page.waitForTimeout(100);
    const free = await page.evaluate(() => ({ result:state.mingTu.lastResult, scene:!!V34Destiny.currentScene(), page:document.querySelector('[data-page]')?.getAttribute('data-page') }));
    assert(free.result === null && free.scene && free.page === 'mingtu', '结果页“返回自由行动”清除结果并回到当前自由行动页面');

    fs.writeFileSync(path.join(reportDir, 'evidence.json'), JSON.stringify(evidence, null, 2));
    assert(fs.existsSync(path.join(reportDir, 'evidence.json')) && fs.existsSync(path.join(reportDir, 'result-ink.png')), '390×844 操作证据与三主题截图已留存到 reports/open/01/');
  }

  assert(errors.length === 0, '全流程 0 pageerror' + (errors.length ? '：' + errors.join('; ') : ''));
} finally {
  const cleanup = Promise.resolve().then(async () => {
    try { await ctx.close(); } catch(_){}
    try { await browser.close(); } catch(_){}
    try { srv.server.closeAllConnections?.(); } catch(_){}
    try { srv.server.close(); } catch(_){}
  });
  await Promise.race([cleanup, new Promise(resolve => setTimeout(resolve, 2500))]);
  console.log(`\nCYOpen01: ${passed} passed, ${failed} failed`);
  if(failed) console.error(failures.join('\n'));
  process.exit(failed ? 1 : 0);
}
