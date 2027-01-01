import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { assert, finish } = makeReporter('Open04');

const FILES = [
  'v10_lives_data.js', 'v10_sagas_a.js', 'v10_sagas_b.js', 'v10_sagas_c.js', 'v10_events_data.js',
  'v10_open_04_content_world.js', 'v10_open_04_content_overrides.js', 'v10_open_04_runtime.js'
];

function loadContent(){
  const ctx = { console, setTimeout, clearTimeout };
  ctx.window = ctx;
  vm.createContext(ctx);
  let seq = 0;
  ctx.V55Story = {
    schedule(s, opts){
      if(!s.v55Story) s.v55Story = {};
      if(!Array.isArray(s.v55Story.scheduled)) s.v55Story.scheduled = [];
      if(!Array.isArray(s.v55Story.pending)) s.v55Story.pending = [];
      const row = Object.assign({ id:'row_' + (++seq), fired:false }, opts);
      s.v55Story.scheduled.push(row);
      return row;
    },
    tick(){ return {}; },
    nextScene(){ return null; }
  };
  for(const f of FILES) vm.runInContext(fs.readFileSync(path.join(root, 'src', f), 'utf8'), ctx, { filename:f });
  return ctx;
}

function baseState(over){
  const s = {
    created:true, worldMonths:100, ageMonths:240, stones:100, hp:80, heartDemon:5,
    insight:0, permaAtk:0, karma:{ good:0, insight:0 }, bag:{}, lifespanBonusYears:0,
    v7Cosmos:{ currentWorldId:'qingming', visited:{ qingming:true } },
    v55Story:{ seen:{}, fired:{}, scheduled:[], pending:[] },
    v10Story:{ flags:{}, truthsFound:[], history:[], lifeId:'' },
    v10Legacy:{ version:1, truths:[], endings:[], butterflies:[], sagasDone:[], history:[] }
  };
  return Object.assign(s, over || {});
}

let W = null, C = null, D = null, X = null;
try {
  W = loadContent();
  C = W.CYOpen.content;
  D = W.V10Data;
  X = W.V10Open04Extras;
} catch(e){
  console.error('加载 04 内容运行时失败:', e && e.stack || e);
  process.exitCode = 1;
}

if(C){
  console.log('\n[1] 目录与旧 ID 映射：371 条 / 308 旧 ID 逐条可解析');
  {
    const counts = C.catalogCounts();
    assert(counts.total === 371 && counts.saga === 224 && counts.event === 84 && counts.extras === 44 && counts.butterfly === 19,
      '统一目录 371 条（32 线 224 幕 + 84 事件 + 44 素材 + 19 蝴蝶）', counts);
    const rows = C.legacyIds();
    const all = C.list(null);
    assert(all.length === 371 && rows.length === 371, 'list(null) 与 legacyIds 均为 371 条');
    const sagaRows = rows.filter(r => r.source === 'saga');
    const eventRows = rows.filter(r => r.source === 'event');
    const extraRows = rows.filter(r => r.source === 'extras');
    const bfRows = rows.filter(r => r.source === 'butterfly');
    const oldIds = [];
    let mapOk = true, lookupOk = true;
    for(const r of sagaRows){
      const oldId = r.legacyIds.find(x => x.indexOf('v10:saga:') === 0);
      if(!oldId || C.resolveId(oldId) !== r.id) mapOk = false;
      if(oldId) oldIds.push(oldId);
      const lk = C.lookup(oldId);
      if(!lk || lk.id !== r.id || lk.legacyIds.indexOf(oldId) < 0) lookupOk = false;
    }
    for(const r of eventRows){
      const oldId = r.legacyIds.find(x => x.indexOf('v10:event:') === 0);
      if(!oldId || C.resolveId(oldId) !== r.id) mapOk = false;
      if(oldId) oldIds.push(oldId);
      const lk = C.lookup(oldId);
      if(!lk || lk.id !== r.id || lk.legacyIds.indexOf(oldId) < 0) lookupOk = false;
    }
    let extraOk = true, bfOk = true;
    for(const r of extraRows){
      const oldId = 'extras:' + r.id;
      if(r.legacyIds.indexOf(oldId) < 0 || C.resolveId(oldId) !== r.id) extraOk = false;
    }
    for(const r of bfRows){
      const oldId = 'v10:butterfly:' + r.id.replace(/^c_/, '');
      if(r.legacyIds.indexOf(oldId) < 0 || C.resolveId(oldId) !== r.id) bfOk = false;
    }
    assert(sagaRows.length === 224 && eventRows.length === 84 && oldIds.length === 308 && new Set(oldIds).size === 308 && mapOk && lookupOk,
      '224 幕 + 84 事件共 308 个旧 ID 逐条映射到 c_*，lookup/legacyIds 可反查', { saga:sagaRows.length, event:eventRows.length, oldIds:oldIds.length, mapOk, lookupOk });
    assert(extraRows.length === 44 && bfRows.length === 19 && extraOk && bfOk, '44 素材与 19 蝴蝶旧 ID（extras:/v10:butterfly:）均可解析');
    const d = D.sagas.find(s => s.id === 'saga_xian_di');
    assert(C.resolveId('saga_xian_di:s1') === 'c_saga_xian_di_s1' && d && d.stages.length === 7 && C.resolveId('ev_g01') === 'c_ev_g01',
      '旧短 ID（saga_xian_di:s1 / ev_g01）兼容解析');
  }

  console.log('\n[2] 旧帝印六分支互不汇流：继承/藏匿/卖掉/交还/追查/离开');
  {
    const branches = [
      ['ch0', 'c_seal_ferry_inherit', 1, 'scene'],
      ['ch1', 'c_seal_ferry_hidden', 2, 'scene'],
      ['ch2', 'c_seal_ferry_buyer_hunted', 2, 'scene'],
      ['ch3', 'c_seal_ferry_returned', 1, 'scene'],
      ['ch4', 'c_seal_ferry_trace', 2, 'scene'],
      ['ch5', 'c_seal_ferry_news', 4, 'heard']
    ];
    const targets = new Set();
    let allOk = true, distinct = true, heardOnly = true, noLeak = true;
    for(const [choiceId, target, delay, mode] of branches){
      const s = baseState();
      const a = C.act(s, 'c_seal_ferry_start', choiceId);
      if(!a.ok || !a.pendingEchoes || a.pendingEchoes.length !== 1) { allOk = false; continue; }
      const echo = a.pendingEchoes[0];
      targets.add(echo.materialId);
      if(echo.materialId !== target || echo.mode !== mode || echo.dueAt !== 100 + delay) distinct = false;
      if(choiceId === 'ch5'){
        if(!a.exit || a.months !== 0 || a.costs.length || a.changes.length || a.state.promises.length) heardOnly = false;
      } else if(a.exit || a.months < 1 || !a.costs.length || a.state.promises.length !== 1){
        allOk = false;
      }
      const otherTarget = branches.find(b => b[1] !== target)[1];
      const other = C.act(s, otherTarget, 'ch0');
      if(other.ok || other.reason !== 'requirements') noLeak = false;
      const t0 = C.tick(s, 100 + delay - 1);
      if(t0.scheduled.length || t0.heard.length) allOk = false;
      const t1 = C.tick(s, 100 + delay);
      if(mode === 'heard'){
        if(t1.heard.length !== 1 || t1.heard[0].materialId !== target || t1.scheduled.length !== 0) heardOnly = false;
      } else if(t1.scheduled.length !== 1 || t1.scheduled[0].materialId !== target || t1.scheduled[0].atMonth !== 100 + delay + 1){
        allOk = false;
      }
      const sealOffers = C.offers(s).filter(o => o.id.indexOf('c_seal_ferry_') === 0);
      if(sealOffers.length !== 1 || sealOffers[0].id !== target) noLeak = false;
      if(mode === 'heard' && !(sealOffers[0] && sealOffers[0].state === 'heard')) heardOnly = false;
    }
    assert(allOk && targets.size === 6 && distinct, '六个分支各自只生成一个后续回声，延迟与模式正确且互不汇流', { targets:[...targets] });
    assert(noLeak, '任选一支后其余五支后续均因事实条件不满足而不可结算/不可见');
    assert(heardOnly, '离开分支：无花费、无承诺、无强制场景，到期仅进入 heard 消息');
    const inheritState = baseState();
    C.act(inheritState, 'c_seal_ferry_start', 'ch0');
    const inh = C.act(inheritState, 'c_seal_ferry_inherit', 'ch0');
    assert(inh.ok && inh.facts.indexOf('seal.returned_by_inherit') >= 0, '只有继承分支可继续进入 c_seal_ferry_inherit 并产生交还事实');
  }

  console.log('\n[3] 无帝印完整一生 + 平凡终老');
  {
    const s = baseState({ worldMonths:1, ageMonths:0 });
    for(let m = 1; m <= 1200; m++){
      s.ageMonths = Math.min(1200, m);
      C.tick(s, m);
    }
    const st = s.v10Open04;
    const sealFacts = Object.keys(st.facts).filter(f => f.indexOf('seal.') === 0);
    const sealResolved = Object.keys(st.resolved).filter(id => id.indexOf('c_seal_ferry_') === 0);
    const sealEchoes = st.pendingEchoes.filter(e => e.materialId && e.materialId.indexOf('c_seal_ferry_') === 0);
    const sealOffers = C.offers(s).filter(o => o.id.indexOf('c_seal_ferry_') === 0);
    assert(sealFacts.length === 0 && sealResolved.length === 0 && sealEchoes.length === 0,
      '不碰渡口旧印可完整走过 100 年：无任何 seal.* 事实、结算或回声', { sealFacts, sealResolved });
    assert(sealOffers.every(o => o.id === 'c_seal_ferry_start'), '未选择旧印时只有起始素材可能出现，后续分支不泄露', sealOffers.map(o => o.id));
    const ending = D.endings.find(e => e.id === 'end_fan_ren_zhong_lao');
    assert(ending && !/娶妻|妻子|铺子|孙儿|儿子|女儿/.test(ending.text), '平凡终老结局存在且不编造配偶/子女/铺子');
    s.mortalDead = true;
    const r = C.render(s, 'c_death_review_plain');
    assert(r.ok && r.body.indexOf('一个人走') >= 0 && r.body.indexOf('同守一盏灯') < 0 && r.body.indexOf('守过一间铺子') < 0,
      '无配偶无铺子时死亡回顾只呈现独行事实，不虚构家室', { applied:r.variantsApplied });
    assert(r.choices.length === 1 && r.choices[0].exit && r.choices[0].months === 0 && r.choices[0].costs.length === 0,
      '死亡回顾只有退出项：0 月、0 花费');
    const a = C.act(s, 'c_death_review_plain', 'ch0');
    assert(a.ok && a.exit && a.months === 0 && a.costs.length === 0 && a.changes.length === 0 && a.state.promises.length === 0,
      '平凡终老可正常结算，不产生承诺与强制后续');
  }

  console.log('\n[4] 家计 36 月回响与事实变体');
  {
    const s = baseState();
    const a = C.act(s, 'c_family_boat_start', 'ch2');
    const echo = a.pendingEchoes && a.pendingEchoes[0];
    assert(a.ok && echo && echo.materialId === 'c_family_boat_echo' && echo.dueAt === 136 && echo.mode === 'scene',
      '修船分支排入 36 个月后的家计回响（第 136 月）', echo);
    const t35 = C.tick(s, 135);
    assert(t35.scheduled.length === 0 && t35.fired.length === 0, '第 135 月（35 月后）尚未到期，不提前触发');
    const t36 = C.tick(s, 136);
    assert(t36.scheduled.length === 1 && t36.scheduled[0].materialId === 'c_family_boat_echo' && t36.scheduled[0].atMonth === 137,
      '第 136 月到期后通过 V55Story 排入下月命途场景（第 137 月）', t36.scheduled);
    assert(s.v55Story.scheduled.some(row => row.eventId === 'open04_content_event' && row.meta.materialId === 'c_family_boat_echo' && row.atMonth === 137),
      'V55Story.scheduled 收到 open04_content_event 行且 atMonth 正确');
    assert(C.offers(s).some(o => o.id === 'c_family_boat_echo' && o.state === 'echo-scheduled'),
      '到期排期后因缘簿可见「已排入命途」状态');
    const sMove = baseState();
    C.act(sMove, 'c_family_boat_start', 'ch3');
    const rMoved = C.render(sMove, 'c_family_boat_echo');
    const rRepaired = C.render(s, 'c_family_boat_echo');
    assert(rMoved.variantsApplied.indexOf('v_moved') >= 0 && rRepaired.variantsApplied.indexOf('v_moved') < 0 && rMoved.body !== rRepaired.body,
      '家计回响按事实（family.moved / family.repaired_boat）呈现不同正文', { moved:rMoved.variantsApplied, repaired:rRepaired.variantsApplied });
    const aEcho = C.act(s, 'c_family_boat_echo', 'ch0');
    assert(aEcho.ok && aEcho.facts.indexOf('family.reunion') >= 0 && aEcho.months >= 1, '家计回响可继续结算并写下 family.reunion 事实');
  }

  console.log('\n[5] 13 界本地冲突与本地余波');
  {
    const worldIds = Object.keys(X.worlds);
    let ok = true, uniqueTitles = new Set(), variantsOk = true, exitOk = true, followOk = true;
    for(const wid of worldIds){
      const w = X.worlds[wid];
      const s = baseState({ ageMonths:240, v7Cosmos:{ currentWorldId:wid, visited:{ [wid]:true } } });
      const lifeId = 'c_world_' + wid + '_life';
      const r = C.render(s, lifeId);
      if(!r.ok || r.body.indexOf(w.name) < 0 || r.body.indexOf(w.law) < 0 || r.world.id !== wid) ok = false;
      if(r.variantsApplied.indexOf('v_world') < 0) variantsOk = false;
      uniqueTitles.add(r.title);
      const active = r.choices.filter(c => !c.exit && c.approach !== 'exit');
      const exits = r.choices.filter(c => c.exit || c.approach === 'exit');
      if(active.length < 2 || new Set(active.map(c => c.approach)).size < 2 || exits.length !== 1) ok = false;
      if(exits.length === 1){
        const a = C.act(s, lifeId, exits[0].id);
        if(!a.ok || !a.exit || a.months !== 0 || a.costs.length || a.changes.length || a.state.promises.length) exitOk = false;
      }
      const s2 = baseState({ ageMonths:240, v7Cosmos:{ currentWorldId:wid, visited:{ [wid]:true } } });
      const fid = 'c_world_' + wid + '_follow';
      const rf = C.render(s2, fid);
      if(!rf.ok || rf.body.indexOf(w.name) < 0) followOk = false;
      const fActive = rf.choices.find(c => !c.exit && c.approach !== 'exit');
      if(!fActive || !fActive.costs.length) followOk = false;
      if(fActive){
        const af = C.act(s2, fid, fActive.id);
        if(!af.ok || !af.costs.length || af.months < 1) followOk = false;
      }
    }
    assert(worldIds.length === 13 && ok && uniqueTitles.size === 13, '13 界本地冲突各自可渲染、含世界名与律法、≥2 种主动 approach 且标题唯一', { worlds:worldIds.length, titles:uniqueTitles.size });
    assert(variantsOk, '13 界本地冲突均命中各自 v_world 世界变体');
    assert(exitOk, '13 界本地冲突退出项均 0 月/0 花费/0 变化/无承诺');
    assert(followOk, '13 界本地余波均可渲染且主动项有代价、可结算');
  }

  console.log('\n[6] 跨三界：worldVisited + 事实链');
  {
    const s = baseState();
    const start = C.act(s, 'c_cross_three_start', 'ch0');
    assert(start.ok && start.facts.indexOf('cross.accepted') >= 0, '接下跨三界托付，写下 cross.accepted');
    const early = C.act(s, 'c_cross_three_xingxu', 'ch0');
    assert(!early.ok && early.reason === 'requirements', '未访问星墟残界时无法直接取星轨刻度');
    C.tick(s, 101);
    const q = C.act(s, 'c_cross_three_qingming', 'ch0');
    assert(q.ok && q.facts.indexOf('cross.qingming') >= 0, '青冥剑界已访问且接托付后可取剑痕拓片（cross.qingming）');
    const noJiashi = C.act(s, 'c_cross_three_jiashi', 'ch0');
    assert(!noJiashi.ok && noJiashi.reason === 'requirements', '未访问机甲残界时无法取航标旧牌');
    s.v7Cosmos.currentWorldId = 'xingxu';
    s.v7Cosmos.visited.xingxu = true;
    const x = C.act(s, 'c_cross_three_xingxu', 'ch0');
    assert(x.ok && x.facts.indexOf('cross.xingxu') >= 0, '转赴星墟残界后可取旧刻度（cross.xingxu）');
    s.v7Cosmos.currentWorldId = 'jiashi';
    s.v7Cosmos.visited.jiashi = true;
    const j = C.act(s, 'c_cross_three_jiashi', 'ch0');
    assert(j.ok && j.facts.indexOf('cross.jiashi') >= 0, '转赴机甲残界后可取航标旧牌（cross.jiashi）');
    const offersBefore = C.offers(s).map(o => o.id);
    const r = C.render(s, 'c_cross_three_finish');
    const fin = C.act(s, 'c_cross_three_finish', 'ch0');
    assert(offersBefore.indexOf('c_cross_three_finish') >= 0 && r.ok && fin.ok && fin.facts.indexOf('cross.completed') >= 0 && fin.facts.indexOf('cross.beacon_ferry') >= 0,
      '三界事实齐备后最终素材出现在因缘簿并可完成航标（cross.completed）');
  }

  console.log('\n[7] 彻底放弃：无强制后续');
  {
    const s = baseState();
    const a = C.act(s, 'c_seal_ferry_start', 'ch5');
    assert(a.ok && a.exit && a.months === 0 && a.costs.length === 0 && a.changes.length === 0 && a.state.promises.length === 0,
      '旧印离开分支立即落定，无花费、无承诺');
    const t = C.tick(s, 104);
    assert(t.heard.length === 1 && t.heard[0].materialId === 'c_seal_ferry_news' && t.scheduled.length === 0 && s.v55Story.scheduled.filter(r => r.eventId === 'open04_content_event').length === 0,
      '离开后到期只进 heard 消息，不排强制场景');
    const news = C.act(s, 'c_seal_ferry_news', 'ch1');
    assert(news.ok && news.exit && news.facts.indexOf('seal.news_ignored') >= 0 && news.state.promises.length === 0 && news.pendingEchoes.length === 0,
      '听到消息后仍可彻底不介入，写下 seal.news_ignored 且不产生新承诺/回声');
    const s2 = baseState();
    const b = C.act(s2, 'c_cross_three_start', 'ch2');
    assert(b.ok && b.exit && b.months === 0 && b.costs.length === 0 && b.changes.length === 0 && b.pendingEchoes.length === 0 && b.state.promises.length === 0 && b.facts.indexOf('cross.declined') >= 0,
      '跨三界托付可直接拒绝：0 月/0 花费/无回声/无承诺');
    assert(!C.offers(s2).some(o => o.id === 'c_cross_three_qingming'), '拒绝后不出现跨三界强制后续');
  }

  console.log('\n[8] 同事件在不同世界/年龄/事实/关系下的正文、选项与后果');
  {
    const sA = baseState({ v7Cosmos:{ currentWorldId:'huangquan', visited:{ huangquan:true } } });
    const sB = baseState({ v7Cosmos:{ currentWorldId:'qingming', visited:{ qingming:true } } });
    const rA = C.render(sA, 'c_seal_ferry_start');
    const rB = C.render(sB, 'c_seal_ferry_start');
    const aA = C.act(sA, 'c_seal_ferry_start', 'ch0');
    const aB = C.act(sB, 'c_seal_ferry_start', 'ch0');
    assert(rA.body !== rB.body && rA.world.name !== rB.world.name && JSON.stringify(rA.choices) !== JSON.stringify(rB.choices),
      '不同世界：同一旧印事件正文、世界档案与选项本地提示不同');
    assert(aA.ok && aB.ok && aA.text !== aB.text && JSON.stringify(aA.changes) !== JSON.stringify(aB.changes),
      '不同世界：同一选择结算后果文本与实际变化不同', { A:aA.changes, B:aB.changes });

    const y12 = baseState({ ageMonths:12, v7Cosmos:{ currentWorldId:'yaogu', visited:{ yaogu:true } } });
    const y240 = baseState({ ageMonths:240, v7Cosmos:{ currentWorldId:'yaogu', visited:{ yaogu:true } } });
    const ry12 = C.render(y12, 'c_saga_yao_zu_s1');
    const ry240 = C.render(y240, 'c_saga_yao_zu_s1');
    const ay12 = C.act(y12, 'c_saga_yao_zu_s1', 'ch0');
    const ay240 = C.act(y240, 'c_saga_yao_zu_s1', 'ch0');
    assert(ry12.body !== ry240.body && ry240.variantsApplied.indexOf('v_state') >= 0 && ry12.choices[0].label !== ry240.choices[0].label,
      '不同年龄：同一幕正文、选项文案与状态变体不同');
    assert(ay12.ok && ay240.ok && ay12.text !== ay240.text, '不同年龄：同一选项结算后果文本不同');

    const f0 = baseState();
    const f1 = baseState();
    C.consume(f1, 'yz_wolf_pact');
    const rf0 = C.render(f0, 'c_saga_yao_zu_s2');
    const rf1 = C.render(f1, 'c_saga_yao_zu_s2');
    assert(rf0.body !== rf1.body && rf1.variantsApplied.indexOf('v_state') >= 0, '不同事实：同一幕在 yz_wolf_pact 事实下正文不同');

    const rel0 = baseState();
    const rel1 = baseState();
    const st1 = C.ensure(rel1);
    st1.rel.lu_chen = 42;
    const rr0 = C.render(rel0, 'c_saga_yao_zu_s3', { knownActors:[] });
    const rr1 = C.render(rel1, 'c_saga_yao_zu_s3', { knownActors:['lu_chen'] });
    const role0 = rr0.roles.find(r => r.id === 'lu_chen');
    const role1 = rr1.roles.find(r => r.id === 'lu_chen');
    assert(rr0.body !== rr1.body && role0 && role1 && !role0.known && role1.known && role1.relation === 42 && role0.relation === 0 && role0.displayName !== role1.displayName,
      '不同关系/相识状态：同一幕正文、角色称呼与关系数值不同', { role0, role1 });
  }

  console.log('\n[9] 纯函数、JSON 往返、幂等、上限与旧档增量迁移');
  {
    const pure = baseState();
    delete pure.v10Open04;
    const before = JSON.stringify(pure);
    C.view(pure); C.offers(pure); C.list(pure); C.render(pure, 'c_seal_ferry_start'); C.render(pure, 'c_saga_xian_di_s1');
    assert(JSON.stringify(pure) === before && !pure.v10Open04, 'view/offers/list/render 对无状态纯函数，不写 state、不 ensure');

    const s = baseState();
    const first = C.act(s, 'c_seal_ferry_start', 'ch0');
    const json = JSON.stringify(s);
    const copy = JSON.parse(json);
    assert(JSON.stringify(copy) === json && C.view(copy).hasState, '状态可 JSON 往返，往返后 view 识别 v10Open04');
    const aCopy = C.act(copy, 'c_seal_ferry_inherit', 'ch0');
    const aOrig = C.act(s, 'c_seal_ferry_inherit', 'ch0');
    assert(first.ok && aCopy.ok && aOrig.ok && JSON.stringify(aCopy.facts) === JSON.stringify(aOrig.facts) && aCopy.text === aOrig.text,
      'JSON 往返后的结算结果与原状态一致');

    const repeatState = baseState();
    C.act(repeatState, 'c_seal_ferry_start', 'ch0');
    const actedCount = repeatState.v10Open04.counters.acted;
    const again = C.act(repeatState, 'c_seal_ferry_start', 'ch0');
    assert(!again.ok && again.reason === 'already_resolved' && repeatState.v10Open04.counters.acted === actedCount,
      '重复 act 同一素材被 already_resolved 拒绝且不重复计数');

    const cState = baseState();
    const c1 = C.consume(cState, { id:'life.married', label:'成了家' });
    const c2 = C.consume(cState, 'life.married');
    assert(c1.ok && c1.added && !c1.duplicate && c2.ok && !c2.added && c2.duplicate && Object.keys(cState.v10Open04.facts).filter(k => k === 'life.married').length === 1,
      'consume 幂等：首次写入，重复调用返回 duplicate 且事实只存一份');

    const capState = baseState();
    const st = C.ensure(capState);
    st.log = Array.from({ length:130 }, (_, i) => ({ at:i, type:'x', text:'t' + i }));
    C.ensure(capState);
    const capAct = C.act(capState, 'c_seal_ferry_start', 'ch0');
    assert(st.log.length <= 100 && capAct.ok && st.log.length <= 100, '日志上限 100：ensure 与 act 后都不超过上限', { len:st.log.length });
    for(let i = 0; i < 850; i++) C.consume(capState, 'cap.fact.' + i);
    assert(st.factList.length <= 800, '事实索引上限 800：大量事实写入后 factList 仍被裁剪', { len:st.factList.length });

    const old = baseState();
    old.v10Story = {
      flags:{ xd_a:true }, truthsFound:['truth_01'],
      history:[
        { type:'stage', at:40, sagaId:'saga_xian_di', stageId:'s1', title:'旧档第一幕', choice:0, label:'x' },
        { type:'event', at:50, eventId:'ev_life_xian_di', title:'旧档事件', choice:1, label:'y' },
        { type:'butterfly', at:60, defId:'bf_saved_child', title:'旧日回响', choice:0, label:'z' }
      ]
    };
    old.v10Legacy = {
      version:1, truths:['truth_01'], endings:[{ endingId:'end_fan_ren_zhong_lao', name:'凡人终老', at:70 }],
      butterflies:[{ id:'bf_1', defId:'bf_saved_child', status:'resolved', choice:0, outcome:'旧档已落定', resolvedAt:60 }],
      sagasDone:[{ sagaId:'saga_xian_di', endingId:'end_xian_di_gui_lai', at:60 }],
      livesPlayed:[], worldFlags:{}, seenEvents:{}, endingCounts:{}, truthSeen:{}
    };
    delete old.v10Open04;
    const oldBefore = JSON.stringify({ v10Story:old.v10Story, v10Legacy:old.v10Legacy });
    const oldSnap = JSON.stringify(old);
    C.render(old, 'c_seal_ferry_start'); C.list(old); C.offers(old); C.view(old);
    assert(JSON.stringify(old) === oldSnap && !old.v10Open04, '旧档在纯读取时不写入 v10Open04');
    const mst = C.ensure(old);
    const oldAfter = JSON.stringify({ v10Story:old.v10Story, v10Legacy:old.v10Legacy });
    assert(oldAfter === oldBefore, '旧档迁移只读同步，不改写 v10Story/v10Legacy 原字段');
    assert(mst.migratedFromLegacy && mst.resolved.c_saga_xian_di_s1 && mst.resolved.c_saga_xian_di_s1.legacy && mst.resolved.c_ev_life_xian_di && mst.resolved.c_bf_saved_child,
      '旧档 history/legacy 的幕、事件、蝴蝶增量迁入 v10Open04.resolved 并标记 legacy');
    assert(mst.facts['legacy:truth:truth_01'] && mst.facts['ending:end_fan_ren_zhong_lao'] && mst.facts['legacy:saga:saga_xian_di:end_xian_di_gui_lai'] && mst.flags.xd_a,
      '旧档真相、结局、剧情线完成与旗标以只读方式同步为事实/旗标');
    assert(mst.legacySync.historyLen === 3, 'legacySync.historyLen 记录已同步的旧历史长度', mst.legacySync);
    old.v10Story.history.push({ type:'stage', at:81, sagaId:'saga_xian_di', stageId:'s2', title:'旧档第二幕', choice:0, label:'w' });
    const oldBeforeInc = JSON.stringify({ v10Story:old.v10Story, v10Legacy:old.v10Legacy });
    C.tick(old, 81);
    assert(mst.resolved.c_saga_xian_di_s2 && mst.resolved.c_saga_xian_di_s2.legacy && mst.legacySync.historyLen === 4,
      '新增旧历史行后再次同步只增量迁入新条目', mst.legacySync);
    assert(JSON.stringify({ v10Story:old.v10Story, v10Legacy:old.v10Legacy }) === oldBeforeInc, '增量同步同样不改写旧档字段');
  }
}

console.log('\n[10] 真实 UI：命途页因缘簿 → 面板 → 场景选择 → 刷新读档 → 390×844 无溢出');
let game = null;
try {
  game = await openGame();
  const { page, errors, root: gameRoot } = game;
  await startFresh(page);
  await page.evaluate(() => {
    const s = state;
    s.worldMonths = 24; s.ageMonths = 240; s.stones = 100; s.hp = 80; s.heartDemon = 5;
    s.karma = { good:2, insight:3 };
    s.v7Cosmos = { currentWorldId:'qingming', visited:{ qingming:{} }, routes:[], localIdentity:{}, worldFlags:{}, history:[], unlocked:true };
    s.v55Story = { seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, seq:0 };
    if(s.mingTu){ s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
    delete s.v10Story; delete s.v10Legacy; delete s.v10Open04;
    currentTab = 'mingtu';
    try { closeModal(); } catch(_){}
    renderGame();
  });
  await page.waitForTimeout(350);
  const info = await page.evaluate(() => {
    const entry = document.querySelector('[data-open04-entry]');
    const main = document.getElementById('appMain');
    const rect = entry ? entry.getBoundingClientRect() : null;
    return {
      entry:!!entry, entryText: entry ? entry.innerText.slice(0, 120) : '',
      entryVisible: !!(rect && rect.width > 0 && rect.height > 0),
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1,
      mainOverflow: main ? main.scrollWidth > main.clientWidth + 1 : true,
      width: window.innerWidth, height: window.innerHeight
    };
  });
  assert(info.entry && info.entryVisible && info.entryText.indexOf('因缘簿') >= 0 && !info.overflow && !info.mainOverflow,
    '390×844 命途页显示因缘簿入口且无横向溢出', info);
  const reportDir = path.join(gameRoot, 'reports', 'open', '04');
  fs.mkdirSync(reportDir, { recursive: true });
  await page.screenshot({ path:path.join(reportDir, '01-mingtu-entry-390x844.png') });

  await page.click('[data-open04-open]');
  await page.waitForTimeout(250);
  const book = await page.evaluate(() => {
    const bookEl = document.querySelector('[data-open04-book]');
    const sheet = document.querySelector('#modalRoot .modal-sheet');
    return {
      book:!!bookEl,
      cards:Array.from(document.querySelectorAll('[data-open04-card]')).map(x => x.getAttribute('data-open04-card')),
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1,
      sheetOverflow: sheet ? sheet.scrollWidth > sheet.clientWidth + 1 : null
    };
  });
  assert(book.book && book.cards.indexOf('c_seal_ferry_start') >= 0 && !book.overflow && !book.sheetOverflow,
    '打开因缘簿面板，含旧帝印素材卡片且 390×844 无横向溢出', book);
  await page.screenshot({ path:path.join(reportDir, '02-book-modal-390x844.png') });

  await page.click('[data-open04-go="c_seal_ferry_start"]');
  await page.waitForTimeout(350);
  const afterGo = await page.evaluate(() => {
    const sc = window.V34Destiny.currentScene();
    const main = document.getElementById('appMain');
    return {
      active: !!(state.mingTu && state.mingTu.active),
      sceneTitle: sc && sc.title,
      sceneTag: sc && sc.tag,
      choices: sc ? sc.choices.map(c => c.label) : [],
      scheduled: state.v55Story.scheduled.filter(x => x.eventId === 'open04_content_event').map(x => x.meta && x.meta.materialId),
      pending: (state.v55Story.pending || []).length,
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1,
      mainOverflow: main ? main.scrollWidth > main.clientWidth + 1 : true
    };
  });
  assert(afterGo.sceneTitle && afterGo.choices.length >= 2 && afterGo.scheduled.indexOf('c_seal_ferry_start') >= 0 && !afterGo.overflow && !afterGo.mainOverflow,
    '点击「去看看」把旧帝印排入命途并显示真实场景与选项，无横向溢出', afterGo);
  await page.screenshot({ path:path.join(reportDir, '03-scene-390x844.png') });

  const beforeChoice = await page.evaluate(() => ({ worldMonths:state.worldMonths, ageMonths:state.ageMonths }));
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await page.waitForTimeout(450);
  const afterChoice = await page.evaluate(() => ({
    worldMonths:state.worldMonths,
    ageMonths:state.ageMonths,
    resolved:Object.keys((state.v10Open04 && state.v10Open04.resolved) || {}),
    facts:Object.keys((state.v10Open04 && state.v10Open04.facts) || {}),
    echoes:((state.v10Open04 && state.v10Open04.pendingEchoes) || []).map(e => e.materialId + '@' + e.dueAt),
    overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1,
    pageText: document.getElementById('appMain') ? document.getElementById('appMain').innerText.slice(0, 180) : ''
  }));
  assert(afterChoice.worldMonths === beforeChoice.worldMonths + 1 && afterChoice.ageMonths > beforeChoice.ageMonths,
    '真实点击场景选项后由既有命途时钟推进 1 个月（年龄同步增长）', { beforeChoice, afterChoice });
  assert(afterChoice.resolved.indexOf('c_seal_ferry_start') >= 0 && afterChoice.facts.indexOf('content:choice:c_seal_ferry_start:ch0') >= 0 && afterChoice.echoes.some(e => e.indexOf('c_seal_ferry_inherit@') === 0),
    '场景选择写入 v10Open04 结算、事实与后续回声', afterChoice);
  assert(!afterChoice.overflow, '选择后页面仍无横向溢出');
  await page.screenshot({ path:path.join(reportDir, '04-after-choice-390x844.png') });

  await page.reload({ waitUntil:'load' });
  await page.waitForFunction(() => typeof state !== 'undefined' && !!state && !!state.created, null, { timeout:20000 });
  await page.waitForTimeout(600);
  const afterReload = await page.evaluate(() => ({
    hasState: !!(state && state.v10Open04),
    resolved: Object.keys((state && state.v10Open04 && state.v10Open04.resolved) || {}),
    facts: Object.keys((state && state.v10Open04 && state.v10Open04.facts) || {}),
    echoes: ((state && state.v10Open04 && state.v10Open04.pendingEchoes) || []).map(e => e.materialId),
    entry: !!document.querySelector('[data-open04-entry]'),
    overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1
  }));
  assert(afterReload.hasState && afterReload.resolved.indexOf('c_seal_ferry_start') >= 0 && afterReload.facts.indexOf('content:choice:c_seal_ferry_start:ch0') >= 0 && afterReload.echoes.indexOf('c_seal_ferry_inherit') >= 0,
    '刷新后读档保留 v10Open04 结算、事实与回声', afterReload);
  assert(afterReload.entry && !afterReload.overflow, '刷新后因缘簿入口仍在且无横向溢出');
  await page.screenshot({ path:path.join(reportDir, '05-after-reload-390x844.png') });

  assert(errors.length === 0, '全程 0 pageerror' + (errors.length ? '：' + errors.join(' | ') : ''));
  await game.close();
  game = null;
} catch(e){
  console.error('UI 测试异常:', e && e.stack || e);
  assert(false, '真实 UI 测试未抛出异常: ' + (e && e.message || e));
} finally {
  if(game){
    try { await Promise.race([game.close(), new Promise(resolve => setTimeout(resolve, 2500))]); } catch(_){}
  }
}

finish();
process.exit(process.exitCode || 0);
