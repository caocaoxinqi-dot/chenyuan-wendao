import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh, BROWSER_ENV } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EVID = path.join(root, 'reports', 'open', '05');
fs.mkdirSync(EVID, { recursive: true });
const { assert, finish } = makeReporter('Open05');
const report = { generatedBy:'tests/open-05.test.mjs', baseline:'b46980eddf0d47f183e3c4bd6200b5acc3097326', branch:'open/05', browser:BROWSER_ENV, checks:{}, metrics:{}, screenshots:[], errors:[] };
const SOURCE_FILES = fs.readdirSync(path.join(root, 'src')).filter(n => /^v10_open_05_.*\.js$/.test(n)).sort();
const CSS_FILE = 'src/styles/open-05.css';

console.log('\n[0] 文件、静态扫描、数据规模与通路图校验');
{
  const need = ['src/v10_open_05_data.js', 'src/v10_open_05_1_core.js', 'src/v10_open_05_2_graph.js', 'src/v10_open_05_3_sim.js', 'src/v10_open_05_4_move.js', 'src/v10_open_05_5_act.js', 'src/v10_open_05_6_act2.js', 'src/v10_open_05_7_view.js', 'src/v10_open_05_8_ui.js', CSS_FILE, 'tests/open-05.test.mjs', 'docs/open/05.md'];
  const missing = need.filter(f => !fs.existsSync(path.join(root, f)));
  assert(missing.length === 0, '05 号模块、样式、测试与文档均已落地', missing);
  const bad = [];
  for(const file of SOURCE_FILES){
    const code = fs.readFileSync(path.join(root, 'src', file), 'utf8');
    if(/\bNaN\b|\bInfinity\b/.test(code)) bad.push(file + ':nonfinite-literal');
    if(/\bMath\s*\.\s*random\s*\(/.test(code) || /\bDate\s*\.\s*now\s*\(/.test(code) || /\bnew\s+Date\s*\(/.test(code)) bad.push(file + ':random-clock');
    if(/\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/.test(code) || /https?:\/\//.test(code)) bad.push(file + ':network');
    if(/MutationObserver/.test(code) || /归真减负/.test(code) || /<\/script/i.test(code)) bad.push(file + ':banned');
    const emptyCatch = code.match(/catch\s*\([^)]*\)\s*\{\s*\}/g) || [];
    if(emptyCatch.length) bad.push(file + ':emptyCatch=' + emptyCatch.length);
  }
  assert(bad.length === 0, '05 号源码无随机/时钟/网络/禁用词/空 catch/非有限字面量', bad);
  const css = fs.readFileSync(path.join(root, CSS_FILE), 'utf8');
  const cssBad = /(data-v10|data-v10ui|#modalRoot|\.modal-|\.v10-)/.test(css);
  assert(!cssBad && /\.cyo5-panel/.test(css), '05 样式仅使用自有 cyo5 选择器，不污染公共样式', cssBad);
  assert(SOURCE_FILES.length === 9, '05 号源码由数据 + 8 个职责模块组成', SOURCE_FILES);
}

const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;
const externalRequests = [];
page.on('request', r => {
  const u = r.url();
  if(!/^http:\/\/127\.0\.0\.1(?::\d+)?\//.test(u) && !u.startsWith('data:') && !u.startsWith('blob:')) externalRequests.push(u);
});
async function shot(name){
  await page.screenshot({ path:path.join(EVID, name) });
  report.screenshots.push(name);
}
async function installHelpers(){
  await page.evaluate(() => {
    window.__o5t = {
      clone:o => JSON.parse(JSON.stringify(o)),
      base:null,
      fresh(seed, opts){
        opts = opts || {};
        const s = this.clone(this.base);
        s.created = true;
        s.worldSeed = seed || 'open05-test';
        s.v6Life = Object.assign({}, s.v6Life || {}, { seed:s.worldSeed, profile:Object.assign({}, (s.v6Life && s.v6Life.profile) || {}, { region:opts.region || 'linhe' }) });
        s.worldMonths = opts.month || 1;
        s.ageMonths = opts.age == null ? 18 : opts.age;
        s.realm = opts.realm == null ? 1 : opts.realm;
        s.layer = opts.layer == null ? 1 : opts.layer;
        delete s.v10Open05; delete s.v10Explore; delete s.v9Secret;
        if(opts.hp == null){
          let mx = 100;
          try { const st = (typeof stats === 'function') ? stats(s) : null; if(st && Number.isFinite(Number(st.maxHp))) mx = Math.max(1, Math.round(Number(st.maxHp))); } catch(_){ void 0; }
          s.hp = mx;
        } else s.hp = opts.hp;
        s.heartDemon = opts.heart == null ? 0 : opts.heart;
        s.stones = opts.stones == null ? 0 : opts.stones;
        s.insight = opts.insight == null ? 5 : opts.insight;
        s.bag = {};
        s.currentLoc = opts.currentLoc || 'qingxi';
        s.mortalDead = false;
        s.lifespanBonusYears = 50000;
        if(opts.enter && window.CYOpen && window.CYOpen.worlds){
          try { window.CYOpen.worlds.ensure(s).worlds.qingming.nextAt = 99999; } catch(_){ void 0; }
          window.CYOpen.worlds.act(s, 'worlds.depart', 'enter:qingming:qm_city');
        }
        return s;
      }
    };
    window.__o5t.base = JSON.parse(JSON.stringify(state));
  });
}
try {
  await startFresh(page);
  await shot('01-birth-start.png');
  await installHelpers();

  console.log('\n[1] 入口、出生真值、只读纯净、反例、失败分支与位置恢复');
  const birth = await page.evaluate(() => {
    const W = window.CYOpen && window.CYOpen.worlds;
    const T = window.__o5t;
    const out = {};
    out.hasW = !!W;
    out.version = W && W.version;
    out.graph = W && W.graph ? W.graph() : null;
    out.vg = W && W.validateGraph ? W.validateGraph() : null;
    out.oldLabel = (window.V3 && V3.getLoc && V3.getLoc(state.currentLoc) || {}).name;
    out.truth = W ? W.locationTruth(state) : null;
    out.label = W ? W.locationLabel(state) : null;
    out.birth = W ? W.birthInfo(state) : null;
    out.currentLoc = state.currentLoc;
    // deterministic birth conflict case
    const sb = T.fresh('birth-linhe', { region:'linhe' });
    const tb = W.locationTruth(sb);
    const oldB = (V3.getLoc(sb.currentLoc) || {}).name;
    const rb = W.reconcileBirth(sb, { applyLegacy:true, force:true });
    const lt = W.onLegacyTravel(sb, 'qingxi', 'qingshi');
    out.birthCase = { label:tb.label, oldLabel:oldB, mismatch:tb.mismatch, birthRegion:tb.birthRegionName, legacyLoc:tb.v3LocId, reconciled:sb.currentLoc, afterLabel:rb.truth.label, legacyTravelLabel:lt.truth.label, legacyExpected:(V3.getLoc('qingshi') || {}).name, legacyLayer:lt.truth.layer, legacyFact:lt.fact && lt.fact.type };
    // readonly purity
    const s0 = T.fresh('purity', { enter:true });
    const before = JSON.stringify(s0);
    const v0 = W.view(s0);
    const o0 = W.offers(s0);
    const h0 = W.panelHtml(s0, 'travel');
    out.readonly = { same:JSON.stringify(s0) === before, offers:o0.length, viewLayer:v0.layer, htmlLen:h0.length, hasDataV10:/data-v10/.test(h0) };
    // failure branches
    const sf = T.fresh('fail', { enter:true, stones:0 });
    const snap = () => JSON.stringify({ stones:sf.stones, month:sf.worldMonths, hp:sf.hp, heart:sf.heartDemon });
    const b0 = snap();
    const cases = [
      ['worlds.work','work:not_exist'], ['worlds.place','moveHome'], ['worlds.news','remote'],
      ['worlds.route','journey:wugou:wg_city:fastest'], ['worlds.route','travel:not_a_route:pay'],
      ['worlds.route','travel:cr_qm_yg:pay'], ['worlds.ruin','safe'], ['worlds.law','law:swordTemper'],
      ['worlds.conflict','bogus'], ['worlds.depart','enter:no_world:no_loc']
    ];
    out.failures = cases.map(([o, c]) => { const r = W.act(sf, o, c); return { o, c, ok:r.ok, reason:r.reason }; });
    out.failSame = snap() === b0;
    const se = T.fresh('escape-fail', { enter:true, stones:10 });
    const stE = W.ensure(se);
    stE.routes = {};
    se.hp = W.internal.maxHpOf(se);
    const seBefore = JSON.stringify({ stones:se.stones, month:se.worldMonths, hp:se.hp });
    const seRes = W.act(se, 'worlds.survive', 'emergencyReturn');
    out.escapeFail = { ok:seRes.ok, reason:seRes.reason, same:JSON.stringify({ stones:se.stones, month:se.worldMonths, hp:se.hp }) === seBefore };
    const sd = T.fresh('dead', { enter:true });
    sd.mortalDead = true;
    const dr = W.act(sd, 'worlds.place', 'restFree');
    out.dead = { ok:dr.ok, dead:dr.dead, offers:W.offers(sd).length };
    // same-month duplicate work: stale request after month rollback is rejected without double reward
    const sw = T.fresh('dup', { enter:true, stones:0 });
    const w1 = W.act(sw, 'worlds.work', 'work:qm_grind');
    const st1 = sw.stones;
    sw.worldMonths = 2;
    const w2 = W.act(sw, 'worlds.work', 'work:qm_grind');
    out.dupWork = { first:w1.ok, second:w2.ok, sameStones:sw.stones === st1, sameMonth:sw.worldMonths === 2 };
    // dungeon anchor restore on invalid position
    const sp = T.fresh('anchor', { enter:true, stones:100, month:300 });
    V10Explore.discoverLocation(sp, 'qingming', 'qm_forbidden', 'test');
    const e = V10Explore.ensure(sp);
    e.currentWorldId = 'qingming';
    e.worlds.qingming.current = 'qm_forbidden';
    e.worlds.qingming.discovered.qm_forbidden.visited = true;
    W.onExploreMove(sp, { worldId:'qingming', locId:'qm_forbidden', via:'travelTo' });
    const en = V10Explore.enterDungeon(sp, 'd_wanjian');
    const anchor = e.flags.returnAnchor;
    e.worlds.qingming.current = 'bogus_loc';
    const invalid = W.validatePosition(sp);
    const rt = V10Explore.dungeonRetreat(sp);
    const after = W.validatePosition(sp);
    const lastFact = sp.v10Open05.outbox[sp.v10Open05.outbox.length - 1];
    out.anchor = { en:en.ok, hasAnchor:!!anchor, invalid:!invalid.valid && invalid.canRestore, retreat:rt.ok, restored:after.valid && after.locId === 'qm_forbidden', via:lastFact && lastFact.data && lastFact.data.via };
    const sp2 = T.fresh('repair', { enter:true });
    const e2 = V10Explore.ensure(sp2);
    e2.flags.returnAnchor = { worldId:'qingming', locId:'qm_city' };
    e2.worlds.qingming.current = 'bad_loc';
    const rp = W.repairPosition(sp2);
    out.repair = { ok:rp.ok, moved:rp.moved, loc:e2.worlds.qingming.current };
    return out;
  });
  report.checks.birth = birth;
  report.metrics.graph = birth.graph;
  assert(birth.hasW && birth.version === '10.0.0', 'CYOpen.worlds 已导出且版本 10.0.0', birth.version);
  assert(birth.vg && birth.vg.ok && birth.vg.nodes === 117 && birth.vg.crossEdges === 33, '通路图 117 节点 / 33 条跨界边，无悬空边/自环且全图连通', birth.vg);
  assert(birth.truth && birth.truth.layer === 'birth' && birth.truth.label === birth.birth.regionName, '出生真值优先显示乡里名而非旧图地名', birth.truth);
  assert(birth.label === birth.birth.regionName, 'locationLabel 可供 10 号状态栏同源使用', birth.label);
  assert(birth.birthCase.label === '临河渡' && birth.birthCase.oldLabel === '青溪村' && birth.birthCase.mismatch === true && birth.birthCase.afterLabel === '临河渡' && birth.birthCase.reconciled === 'qingxi', '临河渡出生：正文乡里与旧图青溪村差异被标出，reconcileBirth 对齐旧图后真值不变', birth.birthCase);
  assert(birth.birthCase.legacyTravelLabel === birth.birthCase.legacyExpected && birth.birthCase.legacyLayer === 'legacy' && birth.birthCase.legacyFact === 'world.arrived', '旧图旅行钩子更新位置真值并发出到达事实', birth.birthCase);
  assert(birth.readonly.same && birth.readonly.offers >= 3 && !birth.readonly.hasDataV10, 'view/offers/panelHtml 只读无副作用且不占用 data-v10 属性', birth.readonly);
  assert(birth.failures.every(x => !x.ok && x.reason), '非法/条件不足行动全部返回失败与原因', birth.failures);
  assert(birth.failSame, '失败分支不扣资源、不推进时间');
  assert(!birth.escapeFail.ok && /还能自己走动/.test(birth.escapeFail.reason || '') && birth.escapeFail.same, '未受困时护送脱困被拒且不改状态', birth.escapeFail);
  assert(!birth.dead.ok && birth.dead.dead && birth.dead.offers === 0, '死亡状态拒绝行动且不返回候选');
  assert(birth.dupWork.first && !birth.dupWork.second && birth.dupWork.sameStones && birth.dupWork.sameMonth, '同月同差事重复请求被拒，不重复到账');
  assert(birth.anchor.en && birth.anchor.hasAnchor && birth.anchor.invalid && birth.anchor.retreat && birth.anchor.restored && birth.anchor.via === 'dungeon-return', '当前位置失效时副本撤离按锚点回退并投递返回事实', birth.anchor);
  assert(birth.repair.ok && birth.repair.moved && birth.repair.loc === 'qm_city', 'repairPosition 可将失效位置恢复到有效锚点', birth.repair);

  console.log('\n[2] 法则门槛、零资源通行、高危进入、封路恢复与重建');
  const routes = await page.evaluate(() => {
    const W = CYOpen.worlds, T = window.__o5t, out = {};
    const s = T.fresh('routes', { enter:true, stones:1000 });
    out.reach = {};
    for(const wid of W.graph().worlds){
      const w = V10MapData.world(wid);
      const city = w.locations.find(l => l.type === '仙城') || w.locations[0];
      if(wid === 'qingming'){ out.reach[wid] = { months:0, stones:0, legs:0, self:true }; continue; }
      const plans = W.planRoutes(s, { worldId:'qingming', locId:'qm_city' }, { worldId:wid, locId:city.id }, { includeUnknown:true, ignoreLaw:true, ignoreAccess:true, maxPlans:1 });
      out.reach[wid] = plans.length ? { months:plans[0].months, stones:plans[0].stones, legs:plans[0].legsCount } : null;
    }
    const sl = T.fresh('law', { enter:true, stones:100 });
    const gated = W.edgeInfo(sl, 'cr_qm_yg_spring', { worldId:'qingming', locId:'qm_spring' }, {});
    const w1 = W.act(sl, 'worlds.work', 'work:qm_grind');
    const law = W.act(sl, 'worlds.law', 'law:swordTemper');
    const opened = W.edgeInfo(sl, 'cr_qm_yg_spring', { worldId:'qingming', locId:'qm_spring' }, {});
    out.law = { gatedAvail:gated.available, gatedReason:gated.reason, work:w1.ok, law:law.ok, level:W.view(sl).law.level, opened:opened.available, unlockFact:(law.facts || []).some(f => f.type === 'world.routeChanged' && f.data && f.data.unlocked), months:law.elapsedMonths };
    const sh = T.fresh('hr', { enter:true, stones:0, realm:1 });
    const hr = W.edgeInfo(sh, 'ir:qingming:qm_forbidden|qm_market', { worldId:'qingming', locId:'qm_market' }, {});
    const hrEsc = W.edgeInfo(sh, 'ir:qingming:qm_forbidden|qm_market', { worldId:'qingming', locId:'qm_market' }, { accessMode:'escort' });
    sh.hp = 20;
    const hrLow = W.edgeInfo(sh, 'ir:qingming:qm_forbidden|qm_market', { worldId:'qingming', locId:'qm_market' }, {});
    out.highrisk = { base:{ avail:hr.available, access:hr.access, stones:hr.stones, months:hr.months, risk:hr.risk }, escort:{ avail:hrEsc.available, access:hrEsc.access, stones:hrEsc.stones, months:hrEsc.months }, lowHp:{ avail:hrLow.available, reason:hrLow.reason } };
    const sz = T.fresh('zero', { enter:true, stones:0 });
    const plans = W.planRoutes(sz, { worldId:'qingming', locId:'qm_city' }, { worldId:'yaogu', locId:'yg_city' }, { maxPlans:2 });
    const j = W.act(sz, 'worlds.route', 'journey:yaogu:yg_city:cheapest');
    out.zero = { plans:plans.map(p => ({ pref:p.pref, months:p.months, stones:p.stones, modes:p.legs.map(l => l.mode) })), journey:j.ok, world:sz.v10Explore.currentWorldId, loc:sz.v10Open05.pos.locId, stones:sz.stones, month:sz.worldMonths };
    const sc = T.fresh('closure', { enter:true, stones:100 });
    const st = W.ensure(sc);
    const until = sc.worldMonths + 3;
    W.internal.closeRoute(sc, st, 'cr_qm_yg', { at:sc.worldMonths, until, reason:'山石塌方', cause:'test', locId:'qm_city' });
    const closedInfo = W.edgeInfo(sc, 'cr_qm_yg', { worldId:'qingming', locId:'qm_city' }, {});
    const rbOffer = W.offers(sc).find(o => o.id === 'worlds.rebuild');
    let waitRes = null;
    for(let i = 0; i < 4; i++){ waitRes = W.act(sc, 'worlds.route', 'wait'); if(W.edgeInfo(sc, 'cr_qm_yg', { worldId:'qingming', locId:'qm_city' }, {}).available) break; }
    const reopened = W.edgeInfo(sc, 'cr_qm_yg', { worldId:'qingming', locId:'qm_city' }, {});
    out.closure = { closed:closedInfo.closed, rebuildChoice:!!(rbOffer && rbOffer.choices.some(c => c.id === 'reopen')), waitOk:!!(waitRes && waitRes.ok), reopened:reopened.available, reopenFact:sc.v10Open05.outbox.some(f => f.type === 'world.routeChanged' && f.data && f.data.routeId === 'cr_qm_yg' && f.data.closed === false), until, month:sc.worldMonths };
    const sc2 = T.fresh('closure2', { enter:true, stones:100 });
    const st2 = W.ensure(sc2);
    W.internal.closeRoute(sc2, st2, 'cr_qm_yg', { at:sc2.worldMonths, until:sc2.worldMonths + 40, reason:'测试封路', cause:'test', locId:'qm_city' });
    let steps = 0, reopenedByPlayer = false, lastR = null;
    for(let i = 0; i < 6; i++){ steps++; lastR = W.act(sc2, 'worlds.rebuild', 'reopen'); if(W.edgeInfo(sc2, 'cr_qm_yg', { worldId:'qingming', locId:'qm_city' }, {}).available){ reopenedByPlayer = true; break; } }
    out.manualReopen = { steps, reopened:reopenedByPlayer, lastOk:!!(lastR && lastR.ok), fact:sc2.v10Open05.outbox.some(f => f.type === 'world.routeChanged' && f.data && f.data.closed === false) };
    return out;
  });
  report.checks.routes = routes;
  assert(routes.reach && Object.keys(routes.reach).length === 13 && Object.values(routes.reach).every(Boolean), '从青冥剑城可规划通往全部 13 界仙城的路线', routes.reach);
  assert(!routes.law.gatedAvail && /需/.test(routes.law.gatedReason) && routes.law.work && routes.law.law && routes.law.level === 1 && routes.law.opened && routes.law.unlockFact, '法则门槛阻止密道，做工攒资源修法后解锁并投递 routeChanged 事实', routes.law);
  assert(routes.highrisk.base.avail && routes.highrisk.base.stones === 0 && ['escort','force'].includes(routes.highrisk.base.access), '零灵石普通人可凭随队帮工或硬闯进入高危地', routes.highrisk.base);
  assert(routes.highrisk.escort.avail && routes.highrisk.escort.access === 'escort' && routes.highrisk.escort.stones === 0 && routes.highrisk.escort.months >= 4, '高危地可明确选随队帮工（多耗时、零灵石）', routes.highrisk.escort);
  assert(!routes.highrisk.lowHp.avail && /气血/.test(routes.highrisk.lowHp.reason || ''), '气血过低时硬闯被拒并提示先休养', routes.highrisk.lowHp);
  assert(routes.zero.journey && routes.zero.world === 'yaogu' && routes.zero.stones === 0 && routes.zero.plans.some(p => p.stones === 0 && p.modes.includes('work')), '零灵石可随队帮工完成跨界定居/旅行', routes.zero);
  assert(routes.closure.closed && routes.closure.rebuildChoice && routes.closure.waitOk && routes.closure.reopened && routes.closure.reopenFact, '封路可等待到期自动重开并投递 routeChanged', routes.closure);
  assert(routes.manualReopen.reopened && routes.manualReopen.steps <= 4 && routes.manualReopen.fact, '封路也可在当地修路提前恢复并投递事实', routes.manualReopen);

  console.log('\n[3] 多段行程、途中停留/折返/改道/中止、真实点击与刷新续走');
  const prepJourney = await page.evaluate(() => {
    const W = CYOpen.worlds, T = window.__o5t;
    const s = T.fresh('journey-ui', { enter:true, stones:200, month:300 });
    const a = W.act(s, 'worlds.route', 'travel:cr_qm_yg:pay');
    const b = W.act(s, 'worlds.route', 'travel:cr_qm_yg:pay');
    const c = W.act(s, 'worlds.route', 'travel:cr_qm_wd:pay');
    state = s;
    saveState();
    return { a:a.ok, b:b.ok, c:c.ok, month:s.worldMonths, world:s.v10Explore.currentWorldId, loc:s.v10Open05.pos.locId, stones:s.stones };
  });
  assert(prepJourney.a && prepJourney.b && prepJourney.c && prepJourney.world === 'wudao' && prepJourney.loc === 'wd_city', '准备三界已知位置（青冥/妖界/武道）', prepJourney);
  await page.evaluate(() => { V10Explore.openPanel('map'); });
  await page.waitForSelector('#modalRoot [data-v10="openWorlds"]');
  await page.click('#modalRoot [data-v10="openWorlds"]');
  await page.waitForSelector('#modalRoot [data-cyo5panel="main"]');
  const openedFromMap = await page.evaluate(() => ({ own:!!document.querySelector('#modalRoot [data-cyo5panel="main"]'), v10:!!document.querySelector('#modalRoot [data-v10panel="main"]') }));
  assert(openedFromMap.own && !openedFromMap.v10, '从诸天探索地图页真实点击「进入诸天行旅」打开 05 面板');
  await page.click('#modalRoot [data-cyo5tab="travel"]');
  await page.waitForSelector('#modalRoot [data-cyo5="dest"][data-w="yaogu"][data-l="yg_city"]');
  await page.click('#modalRoot [data-cyo5="dest"][data-w="yaogu"][data-l="yg_city"]');
  await page.waitForSelector('#modalRoot [data-cyo5list="plans"]');
  const plannerView = await page.evaluate(() => {
    const root = document.querySelector('#modalRoot [data-cyo5panel="main"]');
    const plans = document.querySelectorAll('#modalRoot [data-cyo5list="plans"] > li').length;
    return { plans, text:root.innerText.includes('最快') && root.innerText.includes('最省'), hasConditions:root.innerText.includes('条件：') || root.innerText.includes('多段') };
  });
  await shot('04-route-planner.png');
  assert(plannerView.plans >= 2 && plannerView.text, '选目的地后展示最快/最省等多段行程方案与条件', plannerView);
  await page.click('#modalRoot [data-cyo5="choice"][data-offer="worlds.route"][data-choice^="journey:yaogu:yg_city:"]');
  await page.waitForTimeout(160);
  const mid = await page.evaluate(() => ({ journey:state.v10Open05.journey && { idx:state.v10Open05.journey.idx, total:state.v10Open05.journey.legs.length, status:state.v10Open05.journey.status }, world:state.v10Explore.currentWorldId, loc:state.v10Explore.worlds[state.v10Explore.currentWorldId].current, month:state.worldMonths, stones:state.stones, toast:(document.querySelector('[data-cyo5toast]') || {}).innerText || '' }));
  await page.evaluate(() => { const c = document.querySelector('[data-cyo5card="journey"]'); if(c && c.scrollIntoView) c.scrollIntoView({ block:'center' }); });
  await shot('05-journey-stop.png');
  assert(mid.journey && mid.journey.idx === 1 && mid.journey.total === 2 && mid.world === 'qingming' && mid.loc === 'qm_city', '多段行程走完第一段停在中转站，行程保留可停留/折返/改道', mid);
  assert(mid.month > prepJourney.month && mid.stones < prepJourney.stones, '行旅真实消耗月份与灵石', { before:prepJourney, after:mid });
  await page.evaluate(() => saveState());
  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof state !== 'undefined' && state && state.created, null, { timeout:20000 });
  await page.waitForTimeout(300);
  await installHelpers();
  const persisted = await page.evaluate(() => {
    const j = state.v10Open05 && state.v10Open05.journey;
    const offs = CYOpen.worlds.offers(state);
    const route = offs.find(o => o.id === 'worlds.route');
    return { journey:j && { idx:j.idx, total:j.legs.length, status:j.status, target:j.target }, world:state.v10Explore.currentWorldId, loc:state.v10Explore.worlds[state.v10Explore.currentWorldId].current, month:state.worldMonths, choices:route ? route.choices.map(c => c.id) : [] };
  });
  assert(persisted.journey && persisted.journey.idx === 1 && persisted.journey.total === 2 && persisted.journey.status === 'traveling' && persisted.world === 'qingming' && persisted.loc === 'qm_city', '刷新读档后多段行程从中转站恢复', persisted);
  await page.evaluate(() => { CYOpen.worlds.openPanel('travel'); const c = document.querySelector('[data-cyo5card="journey"]'); if(c && c.scrollIntoView) c.scrollIntoView({ block:'center' }); });
  await page.waitForTimeout(120);
  await shot('06-journey-reloaded.png');
  await page.click('#modalRoot [data-cyo5="choice"][data-offer="worlds.route"][data-choice="continue"]');
  await page.waitForTimeout(180);
  const continued = await page.evaluate(() => ({ world:state.v10Explore.currentWorldId, loc:state.v10Explore.worlds[state.v10Explore.currentWorldId].current, journey:state.v10Open05.journey, lastJourney:!!state.v10Open05.lastJourney, month:state.worldMonths, stones:state.stones, toast:(document.querySelector('[data-cyo5toast]') || {}).innerText || '' }));
  assert(continued.world === 'yaogu' && continued.loc === 'yg_city' && !continued.journey && continued.lastJourney, '读档后真实点击「继续」走完余下行程并抵达妖界白鹿妖城', continued);
  const journeyOps = await page.evaluate(() => {
    const W = CYOpen.worlds, T = window.__o5t;
    function setup(seed){
      const s = T.fresh(seed, { enter:true, stones:200, month:300 });
      W.act(s, 'worlds.route', 'travel:cr_qm_yg:pay');
      W.act(s, 'worlds.route', 'travel:cr_qm_yg:pay');
      W.act(s, 'worlds.route', 'travel:cr_qm_wd:pay');
      return s;
    }
    const s1 = setup('j-stop');
    W.act(s1, 'worlds.route', 'journey:yaogu:yg_city:fastest');
    const m0 = s1.worldMonths;
    const stop = W.act(s1, 'worlds.route', 'stop');
    const stopInfo = { ok:stop.ok, status:s1.v10Open05.journey && s1.v10Open05.journey.status, sameMonth:s1.worldMonths === m0, timeApplied:stop.timeApplied };
    const cont = W.act(s1, 'worlds.route', 'continue');
    const resumeInfo = { ok:cont.ok, world:s1.v10Explore.currentWorldId, journey:!!s1.v10Open05.journey };
    const s2 = setup('j-turn');
    W.act(s2, 'worlds.route', 'journey:yaogu:yg_city:fastest');
    const turn = W.act(s2, 'worlds.route', 'turnback');
    const turnInfo = { ok:turn.ok, world:s2.v10Explore.currentWorldId, loc:s2.v10Open05.pos.locId, journey:!!s2.v10Open05.journey, lastJourney:!!s2.v10Open05.lastJourney };
    const s3 = setup('j-reroute');
    W.act(s3, 'worlds.route', 'journey:yaogu:yg_city:fastest');
    const rer = W.act(s3, 'worlds.route', 'reroute:wudao:wd_city:fastest');
    const rerInfo = { ok:rer.ok, world:s3.v10Explore.currentWorldId, loc:s3.v10Open05.pos.locId, journey:!!s3.v10Open05.journey };
    const s4 = setup('j-abort');
    W.act(s4, 'worlds.route', 'journey:yaogu:yg_city:fastest');
    const at = s4.v10Explore.currentWorldId + ':' + s4.v10Open05.pos.locId;
    const ab = W.act(s4, 'worlds.route', 'abort');
    const abInfo = { ok:ab.ok, still:at === s4.v10Explore.currentWorldId + ':' + s4.v10Open05.pos.locId, journey:!!s4.v10Open05.journey };
    return { stopInfo, resumeInfo, turnInfo, rerInfo, abInfo };
  });
  report.checks.journeyOps = journeyOps;
  assert(journeyOps.stopInfo.ok && journeyOps.stopInfo.status === 'stopped' && journeyOps.stopInfo.sameMonth && journeyOps.stopInfo.timeApplied === false, '途中停留不耗时且保留行程', journeyOps.stopInfo);
  assert(journeyOps.resumeInfo.ok && journeyOps.resumeInfo.world === 'yaogu' && !journeyOps.resumeInfo.journey, '停留后可继续走到终点', journeyOps.resumeInfo);
  assert(journeyOps.turnInfo.ok && journeyOps.turnInfo.world === 'wudao' && journeyOps.turnInfo.loc === 'wd_city' && !journeyOps.turnInfo.journey && journeyOps.turnInfo.lastJourney, '途中折返回到行程起点（武道天阶）并结束行程', journeyOps.turnInfo);
  assert(journeyOps.rerInfo.ok && journeyOps.rerInfo.world === 'wudao' && journeyOps.rerInfo.loc === 'wd_city' && !journeyOps.rerInfo.journey, '途中改道按新目标走完', journeyOps.rerInfo);
  assert(journeyOps.abInfo.ok && journeyOps.abInfo.still && !journeyOps.abInfo.journey, '中止行程留在原地且行程清除', journeyOps.abInfo);

  console.log('\n[4] 离开 120 月后重访、消息时间差与地方史');
  const absence = await page.evaluate(() => {
    const W = CYOpen.worlds, T = window.__o5t;
    const s = T.fresh('open05-r2', { enter:true, stones:150, month:1 });
    const a = W.act(s, 'worlds.route', 'travel:cr_qm_yg:pay');
    const b = W.act(s, 'worlds.route', 'travel:cr_qm_yg:pay');
    const leaveMonth = s.worldMonths;
    const t0 = performance.now();
    const out = V55Clock.advance(s, 120, '离开十年', { deferSave:true });
    const t1 = performance.now();
    const afterAdvanceMonth = s.worldMonths;
    const plans = W.planRoutes(s, { worldId:'qingming', locId:'qm_city' }, { worldId:'yaogu', locId:'yg_city' }, { maxPlans:2 });
    const j = plans.length ? W.act(s, 'worlds.route', 'journey:yaogu:yg_city:' + plans[0].pref) : null;
    const v = W.view(s);
    window.__o5Abs = s;
    return {
      a:a.ok, b:b.ok, leaveMonth, advanceMs:Math.round(t1 - t0), outElapsed:out && out.elapsedMonths, afterAdvanceMonth, month:s.worldMonths, dead:!!s.mortalDead,
      plans:plans.map(p => ({ pref:p.pref, months:p.months, stones:p.stones, legs:p.legsCount })), travelOk:!!(j && j.ok), travelReason:j && j.reason,
      world:s.v10Explore.currentWorldId, loc:s.v10Open05.pos.locId,
      region:v.region && { state:v.region.state, prosperity:v.region.prosperity, history:v.region.history.slice(-5), rebuiltAt:v.region.rebuiltAt, rebuiltBy:v.region.rebuiltBy },
      revisit:v.lastRevisit && { at:v.lastRevisit.at, entries:v.lastRevisit.entries },
      news:v.news.slice(0, 4).map(n => ({ source:n.source, reliability:n.reliability, title:n.title, text:n.text, truth:n.truthRevealed })), newsCount:v.news.length, pending:v.pendingCount,
      regions:Object.keys(s.v10Open05.regions).length, outbox:s.v10Open05.outbox.length, emittedKeys:Object.keys(s.v10Open05.emitted).length
    };
  });
  report.checks.absence = absence;
  report.metrics.advance120Ms = absence.advanceMs;
  assert(absence.a && absence.b && absence.leaveMonth > 0, '离开前完成青冥—妖界往返');
  assert(absence.outElapsed === 120 && absence.afterAdvanceMonth === absence.leaveMonth + 120 && !absence.dead, '真实 V55Clock 推进 120 个月且未死亡', { elapsed:absence.outElapsed, leave:absence.leaveMonth, after:absence.afterAdvanceMonth, month:absence.month, dead:absence.dead });
  assert(absence.advanceMs > 0 && absence.advanceMs < 15000, '长时推进 120 月耗时在可接受范围', absence.advanceMs + 'ms');
  assert(absence.travelOk && absence.world === 'yaogu' && absence.loc === 'yg_city', '十年后重新规划并回到妖界白鹿妖城', { travelOk:absence.travelOk, reason:absence.travelReason, world:absence.world, loc:absence.loc, plans:absence.plans });
  assert(absence.region && absence.region.history.length >= 1 && absence.region.history.every(h => h.at > 0 && h.who && h.why), '重访看到地方史：何时、为何、谁', absence.region && absence.region.history);
  assert(absence.revisit && absence.revisit.entries.length >= 1, '到访时汇总上次离开后本地变化', absence.revisit);
  assert(absence.regions >= 40 && absence.newsCount > 0 && absence.news.every(n => n.source && n.reliability >= 0.2 && n.reliability <= 1 && n.text), '缺席期间诸界按重要度演变并积累有来源/可信度的消息', { regions:absence.regions, news:absence.newsCount });
  const newsFlow = await page.evaluate(() => {
    const W = CYOpen.worlds, T = window.__o5t;
    const s = T.fresh('newsflow', { enter:true, stones:20, month:120 });
    const st = W.ensure(s);
    st.worlds.qingming.nextAt = 99999;
    let outbreak = null;
    for(let i = 0; i < 8; i++){
      const r = W.act(s, 'worlds.conflict', 'sideA');
      if(!r.ok) break;
      const cf = (r.facts || []).find(f => f.type === 'world.crisis' && f.worldId === 'qingming' && f.data && f.data.locId === 'qm_city');
      if(cf){ outbreak = cf; break; }
    }
    const pendingRow = s.v10Open05.pendingNews.find(n => n.kind === 'crisis' && n.worldId === 'qingming');
    const beforeLocal = s.v10Open05.news.find(n => n.kind === 'crisis' && n.worldId === 'qingming');
    let delivered = null;
    for(let i = 0; i < 4; i++){
      const w = W.act(s, 'worlds.route', 'wait');
      if(!w.ok) break;
      delivered = s.v10Open05.news.find(n => n.kind === 'crisis' && n.worldId === 'qingming');
      if(delivered) break;
    }
    const beforeReveal = delivered ? delivered.truthRevealed : null;
    const local = W.act(s, 'worlds.news', 'local');
    const afterRow = s.v10Open05.news.find(n => n.id === (delivered && delivered.id));
    const remote = W.act(s, 'worlds.news', 'remote');
    return {
      outbreak:outbreak && { id:outbreak.id, month:outbreak.month }, pending:pendingRow && { arriveAt:pendingRow.arriveAt, at:pendingRow.at, source:pendingRow.source, reliability:pendingRow.reliability, text:pendingRow.text },
      delivered:delivered && { arriveAt:delivered.arriveAt, at:delivered.at, source:delivered.source, reliability:delivered.reliability, partial:delivered.partial },
      beforeReveal, localOk:local.ok, afterReveal:afterRow && afterRow.truthRevealed, afterText:afterRow && afterRow.text,
      remoteOk:remote.ok, stones:s.stones, localNews:s.v10Open05.news.some(n => n.kind === 'local' && n.truthRevealed)
    };
  });
  report.checks.newsFlow = newsFlow;
  assert(newsFlow.outbreak && newsFlow.pending && newsFlow.pending.arriveAt >= newsFlow.pending.at && newsFlow.pending.source && newsFlow.pending.reliability >= 0.2 && newsFlow.pending.text.includes('传来消息'), '灾害消息按来源与时间差先进入途中队列', newsFlow.pending);
  assert(newsFlow.delivered && newsFlow.delivered.partial && newsFlow.beforeReveal === false, '消息到达时仍是待核实的部分文本', newsFlow.delivered);
  assert(newsFlow.localOk && newsFlow.afterReveal === true && newsFlow.localNews, '到访/本地打听后核实真相', { localOk:newsFlow.localOk, afterReveal:newsFlow.afterReveal });
  assert(newsFlow.remoteOk && newsFlow.stones === 18, '驿馆花 2 灵石可听远方消息', { remoteOk:newsFlow.remoteOk, stones:newsFlow.stones });
  await page.evaluate(() => {
    state = JSON.parse(JSON.stringify(window.__o5Abs));
    saveState();
    CYOpen.worlds.openPanel('travel');
    const c = document.querySelector('[data-cyo5card="region"]');
    if(c && c.scrollIntoView) c.scrollIntoView({ block:'start' });
  });
  await page.waitForTimeout(140);
  await shot('07-revisit-history.png');

  console.log('\n[5] 同一灾害：介入重建 vs 旁观演变');
  const disaster = await page.evaluate(() => {
    const W = CYOpen.worlds, T = window.__o5t;
    const s = T.fresh('open05-disaster', { enter:true, stones:0, month:120 });
    W.ensure(s).worlds.qingming.nextAt = 99999;
    let outbreak = null, closedRoute = '';
    for(let i = 0; i < 8; i++){
      const r = W.act(s, 'worlds.conflict', 'sideA');
      if(!r.ok) break;
      const cf = (r.facts || []).find(f => f.type === 'world.crisis' && f.worldId === 'qingming' && f.data && f.data.locId === 'qm_city');
      if(cf){
        outbreak = cf;
        const rf = (r.facts || []).find(f => f.type === 'world.routeChanged' && f.worldId === 'qingming' && f.data && f.data.closed === true);
        if(rf) closedRoute = rf.data.routeId;
        break;
      }
    }
    const A = T.clone(s), B = T.clone(s);
    W.ensure(A).worlds.qingming.nextAt = 99999;
    let helpOk = 0, helpFacts = [], done = false;
    for(let i = 0; i < 8 && !done; i++){
      const r = W.act(A, 'worlds.rebuild', 'help');
      if(!r.ok) break;
      helpOk++;
      helpFacts = helpFacts.concat(r.facts || []);
      const reg = W.internal.regionRead(W.ensure(A), 'qm_city');
      if(!reg.rebuild) done = true;
    }
    const regA = W.internal.regionRead(W.ensure(A), 'qm_city');
    const routeA = closedRoute && A.v10Open05.routes[closedRoute] ? A.v10Open05.routes[closedRoute] : null;
    W.ensure(B).worlds.qingming.nextAt = 1;
    const t0 = performance.now();
    const outB = V55Clock.advance(B, 80, '旁观', { deferSave:true });
    const t1 = performance.now();
    const regB = W.internal.regionRead(W.ensure(B), 'qm_city');
    const routeB = closedRoute && B.v10Open05.routes[closedRoute] ? B.v10Open05.routes[closedRoute] : null;
    window.__o5A = A; window.__o5B = B;
    return {
      outbreak:outbreak && { id:outbreak.id, month:outbreak.month, locId:outbreak.data.locId }, closedRoute, helpOk,
      A:{ month:A.worldMonths, state:regA.state, prosperity:regA.prosperity, dangerDelta:regA.dangerDelta, rebuiltAt:regA.rebuiltAt, rebuiltBy:regA.rebuiltBy, history:regA.history.slice(-4), routeClosed:routeA ? routeA.closed : null, routeReopenedAt:routeA ? routeA.reopenedAt : 0, rebuiltFact:helpFacts.some(f => f.type === 'world.rebuilt' && f.data && f.data.by === 'player'), routeFact:helpFacts.some(f => f.type === 'world.routeChanged' && f.data && f.data.closed === false), crisisInOutbox:A.v10Open05.outbox.some(f => f.type === 'world.crisis' && f.data && f.data.locId === 'qm_city') },
      B:{ month:B.worldMonths, advanceMs:Math.round(t1 - t0), outElapsed:outB && outB.elapsedMonths, state:regB.state, prosperity:regB.prosperity, dangerDelta:regB.dangerDelta, rebuiltAt:regB.rebuiltAt, rebuiltBy:regB.rebuiltBy, history:regB.history.slice(-4), routeReopenedAt:routeB ? routeB.reopenedAt : 0, dead:!!B.mortalDead }
    };
  });
  report.checks.disaster = disaster;
  report.metrics.advance80Ms = disaster.B.advanceMs;
  assert(disaster.outbreak && disaster.closedRoute && disaster.helpOk >= 1, '地方矛盾激化爆发为同一场灾害并封路', { outbreak:disaster.outbreak, closedRoute:disaster.closedRoute, helpOk:disaster.helpOk });
  assert(disaster.A.rebuiltBy === 'player' && disaster.A.rebuiltAt > 0 && disaster.A.rebuiltFact && disaster.A.routeFact && disaster.A.crisisInOutbox, '介入：玩家参与重建完成，投递 rebuilt/routeChanged 事实并修通封路', disaster.A);
  assert(disaster.A.routeClosed === false && disaster.A.routeReopenedAt === disaster.A.rebuiltAt, '介入后封路随重建提前恢复', { closed:disaster.A.routeClosed, reopen:disaster.A.routeReopenedAt, rebuilt:disaster.A.rebuiltAt });
  assert(disaster.B.outElapsed === 80 && disaster.B.rebuiltBy === 'world' && disaster.B.rebuiltAt > disaster.A.rebuiltAt && !disaster.B.dead, '旁观：世界自行演变完成重建，时间晚于介入且无人死亡', { A:disaster.A.rebuiltAt, B:disaster.B.rebuiltAt, by:disaster.B.rebuiltBy, dead:disaster.B.dead });
  assert(disaster.A.history.some(h => h.kind === 'rebuilt' && /你/.test(h.who || '')) && disaster.B.history.some(h => h.kind === 'rebuilt' && h.who === '当地人'), '介入与旁观留下不同的地方史（谁重建）', { A:disaster.A.history, B:disaster.B.history });
  await page.evaluate(() => {
    state = JSON.parse(JSON.stringify(window.__o5A)); saveState(); CYOpen.worlds.openPanel('travel');
    const c = document.querySelector('[data-cyo5card="region"]'); if(c && c.scrollIntoView) c.scrollIntoView({ block:'start' });
  });
  await page.waitForTimeout(140);
  await shot('08-crisis-intervene.png');
  await page.evaluate(() => {
    state = JSON.parse(JSON.stringify(window.__o5B)); saveState(); CYOpen.worlds.openPanel('travel');
    const c = document.querySelector('[data-cyo5card="region"]'); if(c && c.scrollIntoView) c.scrollIntoView({ block:'start' });
  });
  await page.waitForTimeout(140);
  await shot('09-crisis-observe.png');

  console.log('\n[6] 390×844 真实点击、键盘列表、四页签、溢出与错误检查');
  await page.evaluate(() => {
    const T = window.__o5t;
    const W = CYOpen.worlds;
    const s = T.fresh('ui-final', { enter:true, stones:50, month:300 });
    state = s;
    saveState();
    CYOpen.worlds.openPanel('travel');
  });
  await page.waitForSelector('#modalRoot [data-cyo5panel="main"]');
  await page.waitForTimeout(100);
  await shot('03-travel-map.png');
  await page.click('#modalRoot [data-cyo5tab="life"]');
  await page.waitForSelector('#modalRoot [data-cyo5="choice"][data-offer="worlds.work"]');
  const stonesBefore = await page.evaluate(() => state.stones);
  await page.click('#modalRoot [data-cyo5="choice"][data-offer="worlds.work"]');
  await page.waitForTimeout(140);
  const afterWork = await page.evaluate(() => ({ stones:state.stones, lawRes:state.v10Open05.worlds[state.v10Explore.currentWorldId].lawRes, month:state.worldMonths, toast:(document.querySelector('[data-cyo5toast]') || {}).innerText || '', tab:document.querySelector('[data-cyo5panel="main"]').getAttribute('data-cyo5tab') }));
  assert(afterWork.stones > stonesBefore && afterWork.lawRes >= 1 && afterWork.tab === 'life' && afterWork.toast.includes('灵石'), '生计页真实点击做工：灵石与法则资源到账并刷新', afterWork);
  await page.click('#modalRoot [data-cyo5tab="law"]');
  await page.waitForSelector('#modalRoot [data-cyo5="choice"][data-offer="worlds.law"]');
  await shot('12-law-conflict.png');
  await page.click('#modalRoot [data-cyo5="choice"][data-offer="worlds.law"]');
  await page.waitForTimeout(140);
  const afterLaw = await page.evaluate(() => ({ level:CYOpen.worlds.view(state).law.level, month:state.worldMonths, toast:(document.querySelector('[data-cyo5toast]') || {}).innerText || '' }));
  assert(afterLaw.level === 1 && afterLaw.toast.includes('修成'), '法则页真实点击修行：法则升至 1 级', afterLaw);
  await page.click('#modalRoot [data-cyo5tab="news"]');
  await page.waitForSelector('#modalRoot [data-cyo5="choice"][data-offer="worlds.news"]');
  await page.click('#modalRoot [data-cyo5="choice"][data-offer="worlds.news"][data-choice="local"]');
  await page.waitForTimeout(140);
  const afterNews = await page.evaluate(() => ({ hasLocal:state.v10Open05.news.some(n => n.kind === 'local' && n.truthRevealed), month:state.worldMonths, toast:(document.querySelector('[data-cyo5toast]') || {}).innerText || '' }));
  assert(afterNews.hasLocal && afterNews.toast.length > 0, '消息页真实点击本地打听：得到并核实本地消息', afterNews);
  await shot('11-news-tab.png');
  await page.click('#modalRoot [data-cyo5tab="travel"]');
  await page.waitForSelector('#modalRoot [data-cyo5list="dest"] button');
  const layout = await page.evaluate(() => {
    const root = document.querySelector('#modalRoot [data-cyo5panel="main"]');
    const sheet = document.querySelector('#modalRoot .modal-sheet');
    const btn = root.querySelector('[data-cyo5="choice"]');
    const rect = btn ? btn.getBoundingClientRect() : null;
    return { docOverflow:document.documentElement.scrollWidth > window.innerWidth + 1, rootOverflow:root.scrollWidth > root.clientWidth + 1, sheetOverflow:sheet ? sheet.scrollWidth > sheet.clientWidth + 1 : false, btnH:rect ? Math.round(rect.height) : 0, btnW:rect ? Math.round(rect.width) : 0, viewport:[window.innerWidth, window.innerHeight] };
  });
  assert(!layout.docOverflow && !layout.rootOverflow && !layout.sheetOverflow && layout.btnH >= 44 && layout.btnW <= 390, '390×844 无横向溢出，行动按钮触控高度 ≥44px', layout);
  const keyboard = await page.evaluate(() => {
    const first = document.querySelector('#modalRoot [data-cyo5list="dest"] [data-w="qingming"][data-l="qm_market"]');
    if(!first) return { ok:false };
    first.focus();
    return { ok:true, firstW:first.getAttribute('data-w'), firstL:first.getAttribute('data-l'), label:first.innerText };
  });
  await page.keyboard.press('ArrowDown');
  const kb1 = await page.evaluate(() => { const a = document.activeElement; return { kind:a && a.getAttribute && a.getAttribute('data-cyo5'), w:a && a.getAttribute('data-w'), l:a && a.getAttribute('data-l') }; });
  await page.keyboard.press('ArrowUp');
  const kb2 = await page.evaluate(() => { const a = document.activeElement; return { kind:a && a.getAttribute && a.getAttribute('data-cyo5'), w:a && a.getAttribute('data-w'), l:a && a.getAttribute('data-l') }; });
  assert(keyboard.ok && kb1.kind === 'dest' && (kb1.w !== keyboard.firstW || kb1.l !== keyboard.firstL) && kb2.kind === 'dest' && kb2.w === keyboard.firstW && kb2.l === keyboard.firstL, '文字列表方向键移动焦点（ArrowDown/ArrowUp）', { keyboard, kb1, kb2 });
  await page.keyboard.press('Enter');
  await page.waitForSelector('#modalRoot [data-cyo5list="plans"] [data-cyo5="choice"]');
  await page.waitForTimeout(100);
  const kbPlanFocus = await page.evaluate(() => { const a = document.activeElement; return { kind:a && a.getAttribute && a.getAttribute('data-cyo5'), offer:a && a.getAttribute && a.getAttribute('data-offer'), choice:a && a.getAttribute && a.getAttribute('data-choice') }; });
  assert(kbPlanFocus.kind === 'choice' && kbPlanFocus.offer === 'worlds.route' && /^journey:/.test(kbPlanFocus.choice || ''), '键盘 Enter 选目的地后焦点进入行程方案列表', kbPlanFocus);
  const beforeKeyAct = await page.evaluate(() => ({ month:state.worldMonths, loc:state.v10Open05.pos && state.v10Open05.pos.locId }));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(180);
  const kbAct = await page.evaluate(() => ({ month:state.worldMonths, loc:state.v10Open05.pos && state.v10Open05.pos.locId, world:state.v10Explore.currentWorldId, toast:(document.querySelector('[data-cyo5toast]') || {}).innerText || '', overflow:document.documentElement.scrollWidth > window.innerWidth + 1 }));
  await shot('10-keyboard-list.png');
  assert(kbAct.month > beforeKeyAct.month && (kbAct.loc !== beforeKeyAct.loc || kbAct.world), '键盘 Enter 真正执行行程并改变游戏状态', { before:beforeKeyAct, after:kbAct });
  assert(!kbAct.overflow, '键盘操作后仍无横向溢出');
  await page.click('#modalRoot [data-cyo5="close"]');
  await page.waitForTimeout(80);
  const closed = await page.evaluate(() => !document.querySelector('#modalRoot [data-cyo5panel="main"]'));
  assert(closed, '收起按钮真实点击可关闭 05 面板');

  console.log('\n[7] 运行期零报错、零外部请求与证据报告');
  assert(errors.length === 0, '运行期 0 pageerror', errors);
  assert(externalRequests.length === 0, '运行期 0 外部网络请求', externalRequests);
  report.errors = errors.slice();
  report.externalRequests = externalRequests.slice();
  report.checks.ui = { afterWork, afterLaw, afterNews, layout, keyboard, kb1, kb2, kbPlanFocus, beforeKeyAct, kbAct, closed };
  report.checks.plannerView = plannerView;
  report.checks.midJourney = mid;
  report.checks.continued = continued;
  report.checks.persisted = persisted;
  fs.writeFileSync(path.join(EVID, 'report.json'), JSON.stringify(report, null, 2));
  assert(fs.existsSync(path.join(EVID, 'report.json')) && report.screenshots.length >= 8, '390×844 截图与 JSON 报告已保存到 reports/open/05/', { shots:report.screenshots.length });
} finally {
  await Promise.race([ game.close().catch(() => {}), new Promise(resolve => setTimeout(resolve, 2500)) ]);
}
finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
