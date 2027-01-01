import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('Open03');
const game = await openGame({ viewport: { width: 390, height: 844 } });
const { page, errors, root } = game;
const shotDir = path.join(root, 'reports', 'open', '03');
fs.mkdirSync(shotDir, { recursive: true });
const shots = [];

async function injectCss(){
  await page.addStyleTag({ path: path.join(root, 'src/styles/open-03.css') });
}
async function shot(name){
  const file = path.join(shotDir, name);
  await page.screenshot({ path: file });
  const size = fs.statSync(file).size;
  shots.push({ name, size });
  assert(size > 800, `截图 ${name} 已生成（${size} bytes）`);
}
async function waitMount(){
  await page.waitForSelector('#open03StoryMount [data-open03="act"]', { timeout: 6000 });
  await page.waitForTimeout(160);
}
async function clickAct(choiceId, offerPrefix){
  const sel = `#open03StoryMount [data-open03="act"][data-choice="${choiceId}"]` + (offerPrefix ? `[data-offer^="${offerPrefix}"]` : '');
  const loc = page.locator(sel).first();
  await loc.waitFor({ state: 'visible', timeout: 6000 });
  await loc.scrollIntoViewIfNeeded();
  await loc.click({ timeout: 5000 });
  await page.waitForTimeout(100);
  const cont = page.locator('[data-v4="continueLife"]');
  if(await cont.count()){ await cont.first().click(); await page.waitForTimeout(140); }
  await waitMount();
  return true;
}
async function birthAndHub(choiceIdx){
  await page.locator('[data-v4="chooseScene"]').nth(choiceIdx || 0).waitFor({ state: 'visible', timeout: 6000 });
  await page.locator('[data-v4="chooseScene"]').nth(choiceIdx || 0).click();
  await page.waitForTimeout(220);
  const cont = page.locator('[data-v4="continueLife"]');
  if(await cont.count()){ await cont.first().click(); await page.waitForTimeout(220); }
  await waitMount();
}
async function routeSummary(){
  return page.evaluate(() => {
    const s = state, v = s.v10Story || {};
    return {
      ageMonths: s.ageMonths, worldMonths: s.worldMonths, currentLoc: s.currentLoc,
      mode: v.mode, bound: v.bound, lifeId: v.lifeId, sagaStatus: v.saga && v.saga.status,
      topic: v.topic ? v.topic.id : null, doing: v.doing ? v.doing.label : null,
      residence: v.residence ? v.residence.name : null, work: v.work ? v.work.label : null,
      traits: (v.traits || []).filter(t => t && t.active !== false).map(t => t.label),
      features: Object.keys(s.unlock40 || {}).sort(), stones: s.stones, qi: s.qi, insight: s.insight,
      threads: (v.threads || []).map(th => ({ id: th.id, status: th.status, cause: th.outcomeCause || '' })),
      footprints: (v.footprints || []).length, topicLabel: v.topic ? v.topic.label : ''
    };
  });
}
function diffKeys(a, b, keys){
  const diff = [];
  keys.forEach(k => {
    const av = JSON.stringify(a[k]), bv = JSON.stringify(b[k]);
    if(av !== bv) diff.push(k);
  });
  return diff;
}
const routeKeys = ['currentLoc','residence','work','doing','features','traits','stones','qi','topic','threads'];

try {
  await injectCss();

  console.log('\n[1] 接口、onboarding 默认自由与显式旧人生选项');
  {
    const api = await page.evaluate(() => {
      const st = window.CYOpen && window.CYOpen.story;
      const fns = ['view','offers','act','consume','legacyControl','render','panelHtml','mountHtml','mount','refresh','unmount','isHubVisible','remount','state'];
      return { ok: !!st, version: st && st.version, autoMount: st && st.autoMount, missing: fns.filter(k => !st || typeof st[k] !== 'function') };
    });
    assert(api.ok && api.version === '10.0.0', 'CYOpen.story 已暴露且版本为 10.0.0', api);
    assert(api.missing.length === 0, 'CYOpen.story 必需接口齐全', api.missing);
    assert(api.autoMount === true, '自动挂载默认开启');
    assert(fs.existsSync(path.join(root, 'src/styles/open-03.css')), '独立样式 src/styles/open-03.css 存在');
    await page.waitForSelector('#v10OnboardSelect', { timeout: 4000 });
    const ob = await page.evaluate(() => {
      const sel = document.querySelector('#v10OnboardSelect');
      const opts = [...sel.options].map(o => ({ value: o.value, text: o.textContent }));
      const first = opts[0];
      const oldOpt = opts.find(o => o.value);
      sel.value = oldOpt ? oldOpt.value : '';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      const descOld = document.querySelector('#v10OnboardDesc').textContent;
      sel.value = '';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      const descFree = document.querySelector('#v10OnboardDesc').textContent;
      return { count: opts.length, first, oldOpt, descOld, descFree, pending: V10Story.getPendingLife() };
    });
    assert(ob.count === 25, '创角页提供 1 个自由人生 + 24 个旧人生剧本', ob.count);
    assert(ob.first.value === '' && ob.first.text.includes('自由人生') && ob.first.text.includes('默认'), '默认选项为自由人生（不预设剧本）', ob.first);
    assert(ob.oldOpt && ob.descOld.includes('宿敌') && ob.descOld.includes('能力'), '显式选择旧人生时说明能力与宿敌', ob.descOld.slice(0, 80));
    assert(ob.descFree.includes('不预设') && ob.pending === null, '切回默认后不预设任何剧本', ob.descFree.slice(0, 60));
    await shot('01-onboarding.png');
  }

  console.log('\n[2] 新档默认未绑定、出生内容与自由生活入口');
  {
    await startFresh(page);
    await page.waitForTimeout(260);
    const birth = await page.evaluate(() => {
      const s = state, v = s.v10Story;
      const sc = V34Destiny.currentScene();
      const text = document.querySelector('#appMain')?.innerText || '';
      return {
        ageMonths: s.ageMonths, mode: v && v.mode, bound: v && v.bound, lifeId: v && v.lifeId,
        sagaStatus: v && v.saga && v.saga.status, current: v && v.current,
        pending: (s.v55Story && s.v55Story.pending || []).length,
        title: sc && sc.title, choices: (sc && sc.choices || []).length,
        sceneText: sc && String(typeof sc.text === 'function' ? sc.text(s) : sc.text),
        changes: (sc && sc.changes || []).map(c => c.label),
        forbidden: /叮|认主|宿敌|师父|爱人|震惊全场|归真减负/.test(text + '\n' + (sc && sc.text ? String(typeof sc.text === 'function' ? sc.text(s) : sc.text) : '')),
        hasNarrative: /没有预设|自由|身世|潜质/.test(text)
      };
    });
    assert(birth.ageMonths === 0 && birth.mode === 'free' && birth.bound === false && birth.lifeId === '', '新档为 0 岁自由人生且未绑定', birth);
    assert(birth.sagaStatus === 'unbound' && birth.current === null && birth.pending === 0, '新档无主线 saga 且无旧自动事件排队', birth);
    assert(birth.title === '初到人间' && birth.choices === 3, '出生场景为「初到人间」并有 3 个普通婴儿反应', { title: birth.title, choices: birth.choices });
    assert(!birth.forbidden, '出生场景不含叮/认主/宿敌/师父/爱人等旧剧本文本', birth.sceneText);
    assert(birth.changes.includes('出身') && birth.changes.includes('潜质'), '出生卡只给家庭地点条件与潜质', birth.changes);
    await shot('02-birth.png');

    await page.locator('[data-v4="chooseScene"]').first().click();
    await page.waitForTimeout(240);
    await shot('04-result.png');
    await page.locator('[data-v4="continueLife"]').first().click();
    await waitMount();
    const hub = await page.evaluate(() => {
      const s = state, v = s.v10Story;
      const sc = V34Destiny.currentScene();
      const mount = document.getElementById('open03StoryMount');
      const text = mount ? mount.innerText : '';
      const acts = [...document.querySelectorAll('#open03StoryMount .open03-act')];
      const rects = acts.map(b => b.getBoundingClientRect());
      return {
        title: sc && sc.title, tag: sc && sc.tag, mount: !!mount,
        text, offers: V10Story.offers(s, { limit: 20 }).map(o => ({ kind: o.kind, baseId: o.baseId, title: o.title })),
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        minBtnH: rects.length ? Math.min(...rects.map(r => r.height)) : 0,
        mountW: mount ? mount.getBoundingClientRect().width : 0,
        hasOldCard: /迷雾暂起/.test(document.querySelector('#appMain')?.innerText || ''),
        birthTrait: (v.traits || []).filter(t => t && t.active !== false).map(t => t.label)
      };
    });
    assert(hub.mount && hub.title && hub.title.includes('此刻'), '出生选择后进入自由生活 hub', { title: hub.title, mount: hub.mount });
    assert(hub.text.includes('身世与牵挂') && hub.text.includes('在做') && hub.text.includes('牵挂') && hub.text.includes('眼前可做'), '挂载卡显示身世/在做/牵挂/可见机会', hub.text.slice(0, 80));
    assert(hub.offers.some(o => o.kind === 'action' && o.baseId === 'action:rest') && hub.offers.some(o => o.kind === 'action' && o.baseId === 'action:topic'), '自由 hub 提供休息、专题等真实生活入口', hub.offers.map(o => o.baseId));
    assert(!hub.offers.some(o => o.kind === 'old' || o.kind === 'tpl' || o.kind === 'legacy'), '未选择旧事/专题时没有旧自动事件或模板堆积', hub.offers.map(o => o.kind));
    assert(!hub.hasOldCard, '自由 hub 不显示「迷雾暂起」卡死');
    assert(!hub.overflow && hub.mountW <= 390 && hub.minBtnH >= 44, '390×844 下无横向溢出且按钮高度 ≥44px', { overflow: hub.overflow, mountW: hub.mountW, minBtnH: hub.minBtnH });
    await shot('03-hub.png');

    const pure = await page.evaluate(() => {
      const s = state;
      const before = JSON.stringify({ v: s.v10Story, st: s.v55Story });
      const view = CYOpen.story.view(s);
      const offs = CYOpen.story.offers(s, { limit: 20 });
      const html = CYOpen.story.render(s);
      const panel = CYOpen.story.panelHtml(s);
      const after = JSON.stringify({ v: s.v10Story, st: s.v55Story });
      return { same: before === after, viewKeys: Object.keys(view || {}), offers: offs.length, htmlLen: html.length, panelLen: panel.length, panelHasLegacy: /旧传奇|下一世/.test(panel) };
    });
    assert(pure.same, 'view/offers/render/panelHtml 无状态副作用', pure);
    assert(pure.viewKeys.includes('mode') && pure.viewKeys.includes('threads') && pure.viewKeys.includes('traits') && pure.htmlLen > 100 && pure.panelHasLegacy, 'CYOpen.story 视图/卡片/面板接口返回完整内容', pure);

    const manual = await page.evaluate(() => {
      const host = document.createElement('div');
      host.id = 'open03TestHost';
      host.style.cssText = 'position:fixed;left:-9999px;top:0;width:360px';
      document.body.appendChild(host);
      const ok = CYOpen.story.mount(host, state);
      const node = host.querySelector('#open03StoryMount');
      const isManual = !!(node && node.getAttribute('data-open03-manual') === '1');
      CYOpen.story.remount();
      const still = !!document.getElementById('open03TestHost')?.querySelector('#open03StoryMount[data-open03-manual="1"]');
      const removed = CYOpen.story.unmount();
      const gone = !document.getElementById('open03TestHost')?.querySelector('#open03StoryMount');
      host.remove();
      CYOpen.story.refresh();
      return { ok, isManual, still, removed, gone };
    });
    assert(manual.ok && manual.isManual && manual.still && manual.removed && manual.gone, '可手动挂载到独立宿主且不被自动挂载移走/卸载', manual);
  }

  console.log('\n[3] 自由动作、连续静养与单次时钟');
  {
    const before = await page.evaluate(() => ({ wm: state.worldMonths, age: state.ageMonths, topic: state.v10Story.topic ? state.v10Story.topic.id : null }));
    await clickAct('topic_topic_trade');
    const afterTopic = await page.evaluate(() => ({ wm: state.worldMonths, age: state.ageMonths, topic: state.v10Story.topic }));
    assert(afterTopic.topic && afterTopic.topic.id === 'topic_trade' && afterTopic.wm === before.wm, '设置专题不推进时间且持久化', afterTopic);
    await clickAct('rest_year');
    const afterRest = await page.evaluate(() => {
      const s = state, v = s.v10Story;
      return { wm: s.worldMonths, age: s.ageMonths, doing: v.doing, pending: (s.v55Story && s.v55Story.pending || []).length, saga: v.saga.status, current: v.current, lastResult: s.mingTu.lastResult };
    });
    assert(afterRest.wm - before.wm === 12 && afterRest.age - before.age === 12, '静养一年只推进一次时钟 12 个月（无二次扣月）', { dWm: afterRest.wm - before.wm, dAge: afterRest.age - before.age });
    assert(afterRest.pending === 0 && afterRest.saga === 'unbound' && afterRest.current === null && !afterRest.lastResult, '静养期间不强制消费、不自动排主线', afterRest);

    const idle = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      const v = s.v10Story;
      v.doing = { id: 'rest', label: '安静休整', kind: 'rest', startedAt: s.worldMonths, endsAt: s.worldMonths + 12 };
      v.threads = [];
      const now = s.worldMonths;
      const beforeSched = (s.v55Story.scheduled || []).filter(x => !x.fired).length;
      V10Story.tick(s, now + 5);
      const midDoing = !!v.doing;
      V10Story.tick(s, now + 12);
      const endDoing = !!v.doing;
      V10Story.tick(s, now + 12);
      const pending = (s.v55Story.pending || []).length;
      const sched = (s.v55Story.scheduled || []).filter(x => !x.fired).length;
      return { midDoing, endDoing, pending, schedSame: sched === beforeSched, saga: v.saga.status, current: v.current };
    });
    assert(idle.midDoing && !idle.endDoing, '连续静养进行中不被强制打断，到期自然结束', idle);
    assert(idle.pending === 0 && idle.schedSame && idle.saga === 'unbound' && idle.current === null, '无剧情过月不自动排期、不自动开启主线', idle);
  }

  console.log('\n[4] 条件线程：拒绝/暂缓不复现、并行事件、不参与自然落定');
  {
    const cond = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.ageMonths = 156; s.worldMonths = 157; s.v10Story.lastTickMonth = 0;
      s.v10Story.topic = { id: 'topic_trade', label: '行商四方', startedAt: 157 };
      const offerOf = (base) => V10Story.offers(s, { limit: 20 }).find(o => o.baseId === base);
      const market = offerOf('tpl:tpl_market_stall');
      const refused = market ? V10Story.act(s, market.id, 'refuse') : null;
      const refusals = { tpl: !!s.v10Story.refusals.tpl_market_stall, group: !!s.v10Story.refusals['group:market'] };
      const marketGone = !offerOf('tpl:tpl_market_stall');
      s.worldMonths += 60; s.ageMonths += 60;
      const marketStillGone = !V10Story.offers(s, { limit: 20, includeSettled: true }).find(o => o.baseId === 'tpl:tpl_market_stall');
      const offers217 = V10Story.offers(s, { limit: 20 }).map(o => o.baseId);
      const caravan = offerOf('tpl:tpl_caravan_guide');
      const now = s.worldMonths;
      const defer = caravan ? V10Story.act(s, caravan.id, 'defer') : null;
      const snoozeKey = Object.keys(s.v10Story.snoozed).find(k => k.indexOf('tpl_caravan_guide') >= 0);
      const snoozeUntil = snoozeKey ? s.v10Story.snoozed[snoozeKey] : 0;
      const hiddenNow = !offerOf('tpl:tpl_caravan_guide');
      s.worldMonths = snoozeUntil; s.ageMonths += (snoozeUntil - now);
      const backAfter = !!offerOf('tpl:tpl_caravan_guide');
      return { refused: refused && refused.ok, refusals, marketGone, marketStillGone, defer: defer && defer.ok, snoozeUntil, hiddenNow, backAfter, dbg: { offers217, age217: 216, age: s.ageMonths, wm: s.worldMonths, topic: s.v10Story.topic, refusals: Object.keys(s.v10Story.refusals || {}), hist: Object.keys(s.v10Story.offerHistory || {}), snoozed: s.v10Story.snoozed, offers: V10Story.offers(s, { limit: 20 }).map(o => o.baseId) } };
    });
    assert(cond.refused && cond.refusals.tpl && cond.refusals.group && cond.marketGone && cond.marketStillGone, '拒绝后模板与同类 group 永久抑制，不换标题逼回', cond);
    assert(cond.defer && cond.hiddenNow && cond.snoozeUntil > 157 && cond.backAfter, '暂缓 6 个月内不出现、到期后才可再遇', cond);

    const parallel = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.npcs = s.npcs || [];
      s.npcs.push({ id: 'npc_he', name: '阿禾', met: true, favor: 30, alive: true, location: s.currentLoc });
      s.ageMonths = 180; s.worldMonths = 200; s.v10Story.lastTickMonth = 0;
      const setTopic = id => {
        const o = V10Story.offers(s, { limit: 20 }).find(x => x.baseId === 'action:topic');
        return V10Story.act(s, o.id, 'topic_' + id);
      };
      setTopic('topic_people');
      const peopleOffers = V10Story.offers(s, { limit: 20 });
      const neighbor = peopleOffers.find(o => o.baseId === 'tpl:tpl_neighbor_promise');
      const letter = peopleOffers.find(o => o.baseId === 'tpl:tpl_friend_letter');
      const r1 = neighbor ? V10Story.act(s, neighbor.id, 'promise_help') : null;
      const r2 = letter ? V10Story.act(s, letter.id, 'accept') : null;
      setTopic('topic_trade');
      const tradeOffers = V10Story.offers(s, { limit: 20 });
      const escort = tradeOffers.find(o => o.baseId === 'tpl:tpl_escort_goods');
      const r3 = escort ? V10Story.act(s, escort.id, 'accept') : null;
      const active = s.v10Story.threads.filter(th => ['open','latent','investigate','remedy'].indexOf(th.status) >= 0);
      const threadOffers = V10Story.offers(s, { limit: 20 }).filter(o => o.kind === 'thread');
      const neighborTh = active.find(th => th.templateId === 'tpl_neighbor_promise');
      const threadOffer = neighborTh ? V10Story.offers(s, { limit: 20 }).find(o => o.kind === 'thread' && o.data.threadId === neighborTh.id) : null;
      const resolved = neighborTh && threadOffer ? V10Story.act(s, threadOffer.id, 'help') : null;
      const afterActive = s.v10Story.threads.filter(th => ['open','latent','investigate','remedy'].indexOf(th.status) >= 0);
      return {
        r1: r1 && r1.ok, r2: r2 && r2.ok, r3: r3 && r3.ok,
        activeCount: active.length, threadOfferCount: threadOffers.length,
        templates: active.map(th => th.templateId).sort(),
        resolved: resolved && resolved.ok, afterActive: afterActive.length,
        promises: (s.v10Story.promises || []).map(p => p.status)
      };
    });
    assert(parallel.r1 && parallel.r2 && parallel.r3 && parallel.activeCount === 3 && parallel.threadOfferCount >= 3, '条件满足时多个事件可并行挂起（3 条活跃牵挂同时可见）', parallel);
    assert(parallel.resolved && parallel.afterActive === 2, '并行牵挂可各自独立处理，处理一条不影响其余', parallel);

    const natural = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldMonths = 300; s.ageMonths = 300; s.v10Story.lastTickMonth = 0;
      const v = s.v10Story;
      v.threads = [{ id: 'th_nat', templateId: 'tpl_clue_lead', topicId: 'topic_clue', title: '线索 · 旧闻', status: 'open', visibility: 'known', actorIds: [], placeId: s.currentLoc, placeOwner: '', itemKey: '', targetLoc: '', promiseId: '', createdAt: 250, dueAt: 260, lastTickMonth: 0, outcome: '', outcomeCause: '' }];
      V10Story.tick(s, 300);
      const th = v.threads[0];
      const firstStatus = th.status, cause = th.outcomeCause, fps = (v.footprints || []).length;
      V10Story.tick(s, 300);
      const same = v.threads[0].status === firstStatus && (v.footprints || []).length === fps;
      return { status: firstStatus, cause, same, outcome: th.outcome };
    });
    assert(['others','natural_end','failed'].indexOf(natural.status) >= 0 && /他人|自然|拖延/.test(natural.cause) && natural.same, '玩家不参与的牵挂到期自动他人解决/自然平息/拖延失败，且同月幂等', natural);
  }

  console.log('\n[5] 读档不重抽（真实 reload）');
  {
    const saved = await page.evaluate(() => {
      saveState();
      const v = state.v10Story;
      return {
        originKey: JSON.stringify(v.origin && v.origin.potentials),
        family: v.origin && v.origin.familyId, topic: v.topic && v.topic.id,
        age: state.ageMonths, wm: state.worldMonths, mode: v.mode, traits: (v.traits || []).map(t => t.id).sort(),
        footprints: (v.footprints || []).length, lifeId: v.lifeId
      };
    });
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(900);
    await injectCss();
    await page.waitForTimeout(900);
    const loaded = await page.evaluate(() => {
      const s = state, v = s && s.v10Story;
      const sc = window.V34Destiny && V34Destiny.currentScene ? V34Destiny.currentScene() : null;
      return s && s.created ? {
        created: true, age: s.ageMonths, wm: s.worldMonths, mode: v && v.mode, lifeId: v && v.lifeId,
        originKey: JSON.stringify(v && v.origin && v.origin.potentials), family: v && v.origin && v.origin.familyId,
        topic: v && v.topic && v.topic.id, traits: (v && v.traits || []).map(t => t.id).sort(),
        footprints: (v && v.footprints || []).length,
        mount: !!document.getElementById('open03StoryMount'),
        hub: window.V10Story ? V10Story.isHubVisible(s) : null,
        lastResult: s.mingTu && s.mingTu.lastResult ? s.mingTu.lastResult.title : null,
        active: s.mingTu && s.mingTu.active, pending: (s.v55Story && s.v55Story.pending || []).length,
        sceneTitle: sc && sc.title, page: document.querySelector('[data-page]') ? document.querySelector('[data-page]').getAttribute('data-page') : null,
        homeMain: !!document.querySelector('.v10-home-main'), holder: !!document.querySelector('[data-page="mingtu"]'),
        appText: (document.getElementById('appMain')?.innerText || '').slice(0, 120)
      } : { created: false };
    });
    assert(loaded.created && loaded.mode === saved.mode && loaded.lifeId === saved.lifeId, 'reload 后仍是同一自由人生', { saved, loaded });
    assert(loaded.originKey === saved.originKey && loaded.family === saved.family && loaded.topic === saved.topic && loaded.age === saved.age && loaded.wm === saved.wm && JSON.stringify(loaded.traits) === JSON.stringify(saved.traits), '读档保留出身潜质/家庭/专题/年龄/特征，不重抽', { saved, loaded });
    await page.waitForTimeout(500);
    const mountAfterReload = await page.locator('#open03StoryMount [data-open03="act"]').count();
    assert(mountAfterReload > 0, 'reload 后自由 hub 挂载卡自动恢复', mountAfterReload);
  }

  console.log('\n[6] 事实驱动：死亡/离开/倒戈/地点易主/货物脱手/他人解决，幂等可溯源');
  {
    const facts = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.npcs = s.npcs || [];
      s.npcs.push(
        { id: 'npc_he', name: '阿禾', met: true, favor: 30, alive: true, location: s.currentLoc },
        { id: 'npc_li', name: '李伯', met: true, favor: 12, alive: true, location: s.currentLoc },
        { id: 'npc_wang', name: '王五', met: true, favor: 12, alive: true, location: s.currentLoc },
        { id: 'npc_zhao', name: '赵六', met: true, favor: 12, alive: true, location: s.currentLoc }
      );
      s.ageMonths = 180; s.worldMonths = 210; s.v10Story.lastTickMonth = 0;
      const setTopic = id => {
        const o = V10Story.offers(s, { limit: 20 }).find(x => x.baseId === 'action:topic');
        return V10Story.act(s, o.id, 'topic_' + id);
      };
      setTopic('topic_people');
      const offs = V10Story.offers(s, { limit: 20 });
      const letter = offs.find(o => o.baseId === 'tpl:tpl_friend_letter');
      const rLetter = letter ? V10Story.act(s, letter.id, 'accept') : null;
      const friendTh = (s.v10Story.threads || []).find(th => th.templateId === 'tpl_friend_letter');
      if(friendTh) friendTh.actorIds = ['open03_test_friend'];
      const friendActor = 'open03_test_friend';
      const v = s.v10Story;
      const now = s.worldMonths;
      v.threads.push(
        { id: 'th_lost', templateId: 'tpl_caravan_guide', topicId: 'topic_trade', title: '带路差事', status: 'open', visibility: 'known', actorIds: ['open03_test_zhao'], placeId: s.currentLoc, placeOwner: '', itemKey: '', targetLoc: '', promiseId: '', createdAt: now, dueAt: now + 20, lastTickMonth: 0, outcome: '', outcomeCause: '' },
        { id: 'th_left', templateId: 'tpl_neighbor_promise', topicId: 'topic_people', title: '邻里托付', status: 'open', visibility: 'known', actorIds: ['open03_test_li'], placeId: s.currentLoc, placeOwner: '', itemKey: '', targetLoc: '', promiseId: '', createdAt: now, dueAt: now + 20, lastTickMonth: 0, outcome: '', outcomeCause: '' },
        { id: 'th_defect', templateId: 'tpl_faction_task', topicId: 'topic_jianghu', title: '势力差事', status: 'open', visibility: 'known', actorIds: ['open03_test_wang'], placeId: s.currentLoc, placeOwner: '', itemKey: '', targetLoc: '', promiseId: '', createdAt: now, dueAt: now + 20, lastTickMonth: 0, outcome: '', outcomeCause: '' },
        { id: 'th_place', templateId: 'tpl_neighbor_promise', topicId: 'topic_people', title: '旧日约定', status: 'open', visibility: 'known', actorIds: [], placeId: 'other_place', placeOwner: 'old_owner', itemKey: '', targetLoc: '', promiseId: '', createdAt: now, dueAt: now + 20, lastTickMonth: 0, outcome: '', outcomeCause: '' },
        { id: 'th_item', templateId: 'tpl_escort_goods', topicId: 'topic_trade', title: '押货去邻镇', status: 'open', visibility: 'known', actorIds: [], placeId: s.currentLoc, placeOwner: '', itemKey: 'goods_escort', targetLoc: '', promiseId: '', createdAt: now, dueAt: now + 20, lastTickMonth: 0, outcome: '', outcomeCause: '' },
        { id: 'th_other', templateId: 'tpl_neighbor_promise', topicId: 'topic_people', title: '旁人代劳', status: 'open', visibility: 'known', actorIds: [], placeId: s.currentLoc, placeOwner: '', itemKey: '', targetLoc: '', promiseId: '', createdAt: now, dueAt: now + 20, lastTickMonth: 0, outcome: '', outcomeCause: '' }
      );
      s.bag = s.bag || {}; s.bag.goods_escort = 1; s.stones = Math.max(50, s.stones || 0);
      const byId = id => v.threads.find(th => th.id === id);
      const consume = fact => CYOpen.story.consume(s, fact);
      const fDead = consume({ id: 'fact_he_dead', type: 'people.died', actorIds: [friendActor], data: { name: '阿禾' }, source: '05-npc' });
      const friendAfterDead = { status: byId(friendTh.id).status, cause: byId(friendTh.id).outcomeCause, dead: !!v.deadActors[friendActor] };
      const dup = consume({ id: 'fact_he_dead', type: 'people.died', actorIds: [friendActor], data: { name: '阿禾' }, source: '05-npc' });
      const fpsAfterDup = (v.footprints || []).length;
      const dupOk = dup.duplicate && dup.changes.length === 0 && (v.footprints || []).length === fpsAfterDup;
      const fLost = consume({ id: 'fact_zhao_dead', type: 'npc.died', actorIds: ['open03_test_zhao'], data: { name: '赵六' } });
      const fLeft = consume({ id: 'fact_li_left', type: 'npc.left', actorIds: ['open03_test_li'], data: { name: '李伯', to: 'tpl_x' } });
      const fDef = consume({ id: 'fact_wang_defect', type: 'npc.defected', actorIds: ['open03_test_wang'], data: { name: '王五', to: 'demon' } });
      const fPlace = consume({ id: 'fact_place', type: 'place.owner_changed', data: { placeId: 'other_place', newOwner: 'new_owner', placeName: '青石镇' } });
      const fItem = consume({ id: 'fact_item', type: 'item.sold', data: { itemId: 'goods_escort' } });
      const fOther = consume({ id: 'fact_other', type: 'story.thread.resolved_by_other', data: { threadId: 'th_other', outcome: '旁人先一步了结。' } });
      const statuses = {
        friend: byId(friendTh.id).status, lost: byId('th_lost').status, left: byId('th_left').status,
        defect: byId('th_defect').status, place: byId('th_place').status, item: byId('th_item').status, other: byId('th_other').status
      };
      const causes = {
        friend: byId(friendTh.id).outcomeCause, lost: byId('th_lost').outcomeCause, left: byId('th_left').outcomeCause,
        defect: byId('th_defect').outcomeCause, place: byId('th_place').outcomeCause, item: byId('th_item').outcomeCause, other: byId('th_other').outcomeCause
      };
      const placeOwner = byId('th_place').placeOwner;
      const offerItem = V10Story.offers(s, { limit: 20 }).find(o => o.kind === 'thread' && o.data.threadId === 'th_item');
      const remedyRes = offerItem ? V10Story.act(s, offerItem.id, 'remedy') : null;
      const itemAfter = { status: byId('th_item').status, cause: byId('th_item').outcomeCause, stones: s.stones };
      const offerFriend = V10Story.offers(s, { limit: 20 }).find(o => o.kind === 'thread' && o.data.threadId === friendTh.id);
      const recheck = offerFriend ? V10Story.act(s, offerFriend.id, 'investigate_resolve') : null;
      const friendAfterResolve = { status: byId(friendTh.id).status, cause: byId(friendTh.id).outcomeCause, dead: !!v.deadActors[friendActor] };
      const factLogTypes = (v.factLog || []).map(x => x.type);
      const fpCauses = (v.footprints || []).map(x => x.cause || '');
      const fpsFinal = (v.footprints || []).length;
      const revisitOffer = V10Story.offers(s, { limit: 20 }).find(o => o.baseId === 'action:revisit');
      const revisitChoice = revisitOffer ? (revisitOffer.choices.find(c => c.id.indexOf('revisit_th') === 0) || null) : null;
      const read1 = revisitOffer && revisitChoice ? V10Story.act(s, revisitOffer.id, revisitChoice.id) : null;
      const read2 = revisitOffer && revisitChoice ? V10Story.act(s, revisitOffer.id, revisitChoice.id) : null;
      const afterRead = { fps: (v.footprints || []).length, settlements: Object.keys(v.settlements || {}).length, factLog: (v.factLog || []).length };
      return {
        rLetter: rLetter && rLetter.ok, friendThId: friendTh && friendTh.id,
        fDead: fDead.ok && !fDead.duplicate, friendAfterDead, dup: dupOk, dupObj: { ok: dup.ok, duplicate: dup.duplicate, changes: dup.changes, fps: (v.footprints || []).length, fpsAfterDup, processed: Object.keys(v.processedFacts || {}) },
        fLost: fLost.ok, fLeft: fLeft.ok, fDef: fDef.ok, fPlace: fPlace.ok, fItem: fItem.ok, fOther: fOther.ok,
        statuses, causes, placeOwner, remedy: remedyRes && remedyRes.ok, itemAfter,
        recheck: recheck && recheck.ok, friendAfterResolve, factLogTypes, fpCauses,
        readOnly: read1 && read1.ok && read2 && read2.ok && afterRead.fps === fpsFinal,
        revisitText: read1 && read1.text, remedyObj: remedyRes, recheckObj: recheck, offerItemFound: !!offerItem, offerFriendFound: !!offerFriend, revisitFound: !!revisitOffer
      };
    });
    assert(facts.rLetter && facts.fDead && facts.dup, '事实消费成功且同一事实重复消费幂等（不重复足迹/变化）', { fDead: facts.fDead, dup: facts.dup });
    assert(facts.statuses.friend === 'investigate' && /actor_dead|离世/.test(facts.causes.friend) && facts.friendAfterDead.dead, '故人离世使牵挂转向调查，不复活', facts.friendAfterDead);
    assert(facts.statuses.lost === 'lost' && /离世/.test(facts.causes.lost), '非调查类牵挂遇当事人死亡转向失去', { status: facts.statuses.lost, cause: facts.causes.lost });
    assert(facts.statuses.left === 'investigate' && /离开/.test(facts.causes.left) && facts.statuses.defect === 'investigate' && /倒戈|倒向/.test(facts.causes.defect), '当事人离开/倒戈转向调查', facts.statuses);
    assert(facts.statuses.place === 'investigate' && /易主|换了主事/.test(facts.causes.place) && facts.placeOwner === 'new_owner', '地点易主转向调查并记录新主事', { status: facts.statuses.place, cause: facts.causes.place, owner: facts.placeOwner });
    assert(facts.statuses.item === 'remedy' && /脱手/.test(facts.causes.item) && facts.remedy && facts.itemAfter.status === 'resolved', '货物脱手转向补救，补救后可了结', { status: facts.statuses.item, cause: facts.causes.item, after: facts.itemAfter, remedy: facts.remedyObj, found: facts.offerItemFound });
    assert(facts.statuses.other === 'others' && /他人解决/.test(facts.causes.other), '外部事实可令事件被他人解决', { status: facts.statuses.other, cause: facts.causes.other });
    assert(facts.recheck && facts.friendAfterResolve.status === 'resolved' && facts.friendAfterResolve.dead, '调查后了结，死者状态不被虚构复活', { after: facts.friendAfterResolve, recheck: facts.recheckObj, found: facts.offerFriendFound, statuses: facts.statuses });
    assert(facts.factLogTypes.includes('people.died') && facts.fpCauses.some(c => /actor_dead|离世/.test(c)) && facts.fpCauses.some(c => /actor_left|离开/.test(c)), '后果可溯源：factLog 与足迹 cause 记录事实来源', { types: facts.factLogTypes.slice(0, 8), causes: facts.fpCauses.slice(0, 6) });
    assert(facts.readOnly && /不会再结算一次/.test(facts.revisitText || ''), '回访旧事为只读：读多次不重复结算/不增足迹', { text: facts.revisitText, revisitFound: facts.revisitFound });
  }

  console.log('\n[7] 04 content 素材替身与 01 CYOpen.settlement 适配');
  {
    const content = await page.evaluate(() => {
      window.__settleCalls = [];
      window.CYOpen.content = {
        list(s, ctx) {
          return [{
            id: 'evt_open03_demo', title: '素材 · 雨中借伞', requires: { ageMin: 12, placeId: ctx.placeId }, excludes: { flag: 'blocked' },
            roles: ['place', 'npc', 'self'], cooldown: 12,
            choices: [
              { id: 'join', label: '撑伞送她回去', months: 2, costs: { stones: 0 } },
              { id: 'refuse_me', label: '婉拒离开', months: 0 }
            ]
          }];
        },
        render(s, id, ctx) {
          return {
            title: '雨中借伞（04 素材）', body: '雨里有人站在檐下，手里抱着书卷。' + (ctx.roles && ctx.roles.npc ? ctx.roles.npc.name : '') + '看了看天色。',
            choices: [
              { id: 'join', label: '撑伞送她回去', months: 2, outcome: { text: '你撑着伞送她走过长街。', changes: { stones: 7, fx: { insight: 1, bag: { herb: 1 } }, bag: { jade: 1 } }, facts: [{ id: 'fact_content_demo', type: 'story.content.test', data: { contentId: 'evt_open03_demo' }, source: '04-content' }] } },
              { id: 'refuse_me', label: '婉拒离开', months: 0 }
            ]
          };
        }
      };
      const s = JSON.parse(JSON.stringify(state));
      s.npcs = s.npcs || [];
      s.npcs.push({ id: 'npc_he', name: '阿禾', met: true, favor: 30, alive: true, location: s.currentLoc });
      s.ageMonths = 24; s.worldMonths = 300; s.v10Story.lastTickMonth = 0;
      s.stones = 50; s.insight = 3;
      const contentOffer = () => V10Story.offers(s, { limit: 20 }).find(o => o.kind === 'content');
      const o1 = contentOffer();
      const roles = o1 ? o1.data.roles : null;
      s.v10Story.flags.blocked = true;
      const excluded = !contentOffer();
      delete s.v10Story.flags.blocked;
      s.ageMonths = 6;
      const tooYoung = !contentOffer();
      s.ageMonths = 24;
      const back = !!contentOffer();
      window.CYOpen.settlement = {
        apply(st, deltas, meta) {
          window.__settleCalls.push({ deltas, meta });
          Object.keys(deltas || {}).forEach(k => {
            if (k === 'bag') { st.bag = st.bag || {}; Object.keys(deltas.bag).forEach(bk => { st.bag[bk] = (st.bag[bk] || 0) + deltas.bag[bk]; }); }
            else st[k] = (Number(st[k]) || 0) + deltas[k];
          });
          return { ok: true };
        }
      };
      const offer = contentOffer();
      const beforeStones = s.stones;
      const res = offer ? V10Story.act(s, offer.id, 'join') : null;
      const after = { stones: s.stones, insight: s.insight, herb: s.bag.herb || 0, jade: s.bag.jade || 0, seen: !!s.v10Story.contentSeen.evt_open03_demo, settleCalls: window.__settleCalls.length, settleReason: window.__settleCalls[0] && window.__settleCalls[0].meta.reason };
      const fact = res && res.facts && res.facts[0];
      const c1 = fact ? CYOpen.story.consume(s, fact) : null;
      const c2 = fact ? CYOpen.story.consume(s, fact) : null;
      const factLogged = (s.v10Story.factLog || []).some(x => x.type === 'story.content.test');
      s.worldMonths += 5;
      const cooling = !contentOffer();
      s.worldMonths += 8;
      const cooled = !!contentOffer();
      const s2 = JSON.parse(JSON.stringify(state));
      s2.npcs = JSON.parse(JSON.stringify(s.npcs)); s2.ageMonths = 24; s2.worldMonths = 300; s2.v10Story.lastTickMonth = 0; s2.stones = 50;
      const off2 = V10Story.offers(s2, { limit: 20 }).find(o => o.kind === 'content');
      const before2 = s2.stones;
      const refused = off2 ? V10Story.act(s2, off2.id, 'refuse_me') : null;
      const refuseState = { stones: s2.stones, refused: !!s2.v10Story.refusals['content:evt_open03_demo'], gone: !V10Story.offers(s2, { limit: 20 }).find(o => o.kind === 'content') };
      const s3 = JSON.parse(JSON.stringify(state));
      s3.npcs = JSON.parse(JSON.stringify(s.npcs)); s3.ageMonths = 24; s3.worldMonths = 300; s3.v10Story.lastTickMonth = 0; s3.stones = 50; s3.insight = 3;
      window.__settleCalls = [];
      window.CYOpen.settlement = { apply(st, deltas, meta) { window.__settleCalls.push({ deltas, meta, rejected: true }); return { ok: false, msg: '测试拒绝' }; } };
      const off3 = V10Story.offers(s3, { limit: 20 }).find(o => o.kind === 'content');
      const fallback = off3 ? V10Story.act(s3, off3.id, 'join') : null;
      const fallbackState = { ok: fallback && fallback.ok, stones: s3.stones, calls: window.__settleCalls.length, insight: s3.insight };
      delete window.CYOpen.content;
      delete window.CYOpen.settlement;
      return {
        offerTitle: o1 && o1.title, roles, excluded, tooYoung, back,
        resOk: res && res.ok, beforeStones, after, factType: fact && fact.type, c1: c1 && c1.ok && !c1.duplicate, c2: c2 && c2.duplicate, factLogged,
        cooling, cooled, refused: refused && refused.ok, refuseState, fallbackState
      };
    });
    assert(content.offerTitle.includes('雨中借伞') && content.roles && content.roles.place && content.roles.place.id && content.roles.npc && content.roles.npc.id && content.roles.self && content.roles.self.id === 'self', '04 素材 requires/excludes/roles 绑定生效', content);
    assert(content.excluded && content.tooYoung && content.back, '04 素材 excludes 与 requires 条件驱动出现/隐藏', { excluded: content.excluded, tooYoung: content.tooYoung, back: content.back });
    assert(content.resOk && content.after.stones === content.beforeStones + 7 && content.after.insight >= 4 && content.after.herb >= 1 && content.after.jade >= 1, '04 素材 outcome changes 经结算生效', content.after);
    assert(content.after.settleCalls === 1 && /素材/.test(content.after.settleReason || ''), '自由人生结算优先调用 CYOpen.settlement 适配器', content.after);
    assert(content.after.seen && content.factType === 'story.content.test' && content.factLogged && content.c1 && content.c2, '素材 facts 可经 consume 幂等落账并记录 factLog', { factType: content.factType, c1: content.c1, c2: content.c2 });
    assert(content.cooling && content.cooled, '04 素材 cooldown 冷却期内不出现、到期可再遇', { cooling: content.cooling, cooled: content.cooled });
    assert(content.refused && content.refuseState.refused && content.refuseState.gone && content.refuseState.stones === 50, '04 素材拒绝后不复现且不结算', content.refuseState);
    assert(content.fallbackState.ok && content.fallbackState.stones === 57 && content.fallbackState.calls === 1 && content.fallbackState.insight >= 4, 'CYOpen.settlement 拒绝时回退 V10Core.tx 结算', content.fallbackState);
  }

  console.log('\n[8] 旧档迁移：v1 传奇暂存、旧档无 v10Story 不跳第 3 幕、旧队列转可选');
  {
    const mig = await page.evaluate(() => {
      const life = V10Story.LIVES[0];
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.ageMonths = 120; s.worldMonths = 120;
      s.mingTu = { queue: [], active: 'v10_old_scene', seen: {}, lastResult: null, book: [], unlockedFeed: [], lastUrgentMonth: -99 };
      s.v10Legacy = { version: 1, truths: ['truth_1'], endings: [{ endingId: 'end_x', name: '旧结局' }], butterflies: [{ id: 'b1' }], sagasDone: [], livesPlayed: [], worldFlags: { oldFlag: true }, seenEvents: {}, endingCounts: {}, truthSeen: {} };
      s.v10Story = {
        version: 1, lifeId: life.id, flags: { oldFlag: true }, abilityApplied: true, growthStage: 2, growthDone: [{ name: '旧成长' }],
        saga: { sagaId: life.sagaId, stageId: '', status: 'active', startedAt: 10, visits: {}, failed: false, endingId: null },
        current: { key: 'old', meta: {} }, truthsFound: ['truth_1'],
        stats: { stages: 2, choices: 3, butterflies: 1, events: 2, sagas: 1 }, history: [{ type: 'old' }],
        recentEventIds: [], seenEventIds: []
      };
      s.v55Story = s.v55Story || { startedAt: 1, seen: {}, fired: {}, scheduled: [], pending: [], echoes: [], causal: {}, seq: 0 };
      s.v55Story.scheduled = [
        { id: 'old_v10', eventId: 'v10_story_event', atMonth: 120, meta: { v10Kind: 'saga', sagaId: life.sagaId, stageId: 's1' }, createdAt: 100 },
        { id: 'old_v6', eventId: 'v6_early_1', atMonth: 120, meta: {}, createdAt: 100 },
        { id: 'old_v55', eventId: 'v55_rain_guest', atMonth: 122, meta: {}, createdAt: 100 }
      ];
      s.v55Story.pending = ['old_v10', 'old_v6'];
      const v = V10Story.ensure(s);
      const after1 = {
        mode: v.mode, bound: v.bound, lifeId: v.lifeId, sagaStatus: v.saga.status, legacyPaused: !!v.legacyPaused,
        current: v.current, migration: v.migration, flags: v.flags, growthStage: v.growthStage, abilityApplied: v.abilityApplied,
        truths: s.v10Legacy.truths.slice(), endings: s.v10Legacy.endings.length, butterflies: s.v10Legacy.butterflies.length,
        scheduled: s.v55Story.scheduled.map(x => x.eventId), pending: s.v55Story.pending.slice(),
        offered: s.v55Story.offered.map(x => x.eventId), active: s.mingTu.active
      };
      const v2 = V10Story.ensure(s);
      const idem = JSON.stringify(v2.migration) === JSON.stringify(after1.migration) && v2.saga.status === 'paused' && v2.mode === 'legacy';
      const resume = CYOpen.story.legacyControl(s, 'resume');
      const resumed = { ok: resume.ok, mode: v.mode, bound: v.bound, saga: v.saga.status, scheduled: s.v55Story.scheduled.filter(x => x.eventId === 'v10_story_event' && !x.fired).length, pending: s.v55Story.pending.length };
      const pause = CYOpen.story.legacyControl(s, 'pause');
      const paused = { ok: pause.ok, status: v.saga.status, pendingV10: s.v55Story.pending.filter(id => { const r = s.v55Story.scheduled.find(x => x.id === id); return r && r.meta && r.meta.v10Kind === 'saga'; }).length };
      const exit = CYOpen.story.legacyControl(s, 'exit');
      const exited = { ok: exit.ok, mode: v.mode, bound: v.bound, saga: v.saga.status, legacyExited: !!v.legacyExited, truths: s.v10Legacy.truths.length, endings: s.v10Legacy.endings.length, migrationKept: !!v.migration };
      return { after1, idem, resumed, paused, exited };
    });
    assert(mig.after1.mode === 'legacy' && mig.after1.bound === true && mig.after1.sagaStatus === 'paused' && mig.after1.legacyPaused && mig.after1.current === null, 'v1 旧档有进行中传奇时迁移为 legacy 暂存，不代玩家选择', mig.after1);
    assert(mig.after1.flags.oldFlag && mig.after1.growthStage === 2 && mig.after1.abilityApplied && mig.after1.truths.length === 1 && mig.after1.endings === 1 && mig.after1.butterflies === 1, '迁移保留旧 flags/成长/能力/真相/结局/跨世蝴蝶', mig.after1);
    assert(mig.after1.scheduled.length === 0 && mig.after1.pending.length === 0 && mig.after1.offered.includes('v55_rain_guest') && mig.after1.active === null, '迁移清掉旧自动 saga/早期剧情与旧活跃场景，旧 v55 事件转可选 offered', mig.after1);
    assert(mig.idem, '迁移幂等（重复 ensure 不改写）');
    assert(mig.resumed.ok && mig.resumed.mode === 'legacy' && mig.resumed.bound && mig.resumed.saga === 'active' && (mig.resumed.scheduled >= 1 || mig.resumed.pending >= 1), '旧传奇可继续：恢复 legacy active 并重新排入当前幕', mig.resumed);
    assert(mig.paused.ok && mig.paused.status === 'paused' && mig.paused.pendingV10 === 0, '旧传奇可暂存：清掉待演旧 saga 场景', mig.paused);
    assert(mig.exited.ok && mig.exited.mode === 'free' && !mig.exited.bound && mig.exited.saga === 'exited' && mig.exited.legacyExited && mig.exited.truths === 1 && mig.exited.endings === 1 && mig.exited.migrationKept, '旧传奇可退出：转自由身且保留旧回响/真相/结局与迁移记录', mig.exited);

    const oldSave = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.ageMonths = 240; s.worldMonths = 200;
      s.mingTu = { queue: [], active: null, seen: {}, lastResult: null, book: [], unlockedFeed: [], lastUrgentMonth: -99 };
      delete s.v10Story; delete s.v10Legacy;
      s.v55Story = s.v55Story || { startedAt: 1, seen: {}, fired: {}, scheduled: [], pending: [], echoes: [], causal: {}, seq: 0 };
      s.v55Story.scheduled = [
        { id: 'os_v10', eventId: 'v10_story_event', atMonth: 200, meta: { v10Kind: 'saga', sagaId: V10Story.LIVES[0].sagaId, stageId: 's1' }, createdAt: 190 },
        { id: 'os_old', eventId: 'v55_rain_guest', atMonth: 201, meta: {}, createdAt: 190 }
      ];
      s.v55Story.pending = ['os_v10'];
      const v = V10Story.ensure(s);
      return {
        mode: v.mode, bound: v.bound, lifeId: v.lifeId, oldSave: v.oldSave, current: v.current,
        sagaStatus: v.saga && v.saga.status, migration: v.migration, active: s.mingTu.active,
        pending: s.v55Story.pending.slice(), offered: s.v55Story.offered.map(x => x.eventId),
        scheduled: s.v55Story.scheduled.map(x => x.eventId), bookTypes: (s.mingTu.book || []).map(b => b.type),
        hasAct3: (s.mingTu.book || []).some(b => /第\s*3\s*幕|第三幕/.test(String(b.title || '') + String(b.text || '')))
      };
    });
    assert(oldSave.mode === 'free' && oldSave.bound === false && oldSave.lifeId === '' && oldSave.oldSave === true, '旧档无 v10Story 迁移为自由人生，不预设主线', oldSave);
    assert(oldSave.current === null && oldSave.sagaStatus === 'unbound' && oldSave.pending.length === 0 && oldSave.active === null && !oldSave.hasAct3, '旧档不自动跳第 3 幕/不自动排旧 saga', oldSave);
    assert(oldSave.migration && oldSave.migration.from === 'oldSave' && oldSave.offered.includes('v55_rain_guest') && !oldSave.scheduled.includes('v10_story_event'), '旧档旧队列转可选旧事，保留旧日所得', oldSave);
  }

  console.log('\n[9] 三条路线 ≥120 月实测与两两持久差异（390×844 真实点击）');
  let sumA, sumB, sumC;
  {
    const startA = await page.evaluate(() => ({ wm: state.worldMonths, age: state.ageMonths }));
    await clickAct('topic_none');
    for(let i = 0; i < 10; i++) await clickAct('rest_year');
    await clickAct('home_settle', 'offer:action:homestead');
    await clickAct('work_field', 'offer:action:work');
    await clickAct('seek_lead', 'offer:action:seek');
    sumA = await routeSummary();
    assert(sumA.worldMonths - startA.wm >= 120, `路线 A 隐居自给实测 ≥120 月（${sumA.worldMonths - startA.wm} 月）`, { start: startA, end: sumA });
    assert(sumA.residence && /小院/.test(sumA.residence) && sumA.features.includes('garden') && sumA.traits.includes('安于田园'), '路线 A 形成居所/灵田/隐居特征', { residence: sumA.residence, traits: sumA.traits, features: sumA.features });
    await shot('07-route-hermit.png');

    const deathA = await page.evaluate(() => {
      const s = state, v = s.v10Story, L = s.v10Legacy || (s.v10Legacy = {});
      const openBefore = (v.threads || []).filter(th => ['open','latent','investigate','remedy'].indexOf(th.status) >= 0).length;
      s.mortalDead = true; s.hp = 0;
      const e1 = V10Story.checkEndings(s);
      const e2 = V10Story.checkEndings(s);
      const snap1 = { archive: (L.livesArchive || []).length, books: (s.mingTu.book || []).filter(b => b.type === 'biography').length, endings: (L.endings || []).length, counts: JSON.stringify(L.endingCounts || {}), worldThreads: (L.worldThreads || []).length };
      V10Story.checkEndings(s);
      const snap2 = { archive: (L.livesArchive || []).length, books: (s.mingTu.book || []).filter(b => b.type === 'biography').length, endings: (L.endings || []).length, counts: JSON.stringify(L.endingCounts || {}), worldThreads: (L.worldThreads || []).length };
      const bio = v.biography || {};
      try { if (window.V3 && typeof V3.openV4DeathModal === 'function') V3.openV4DeathModal(); } catch(_){ /* 忽略 */ }
      return {
        e1: !!e1, e2: e2, openBefore, bioTitle: bio.title, bioText: bio.text || '', summary: bio.summary,
        archive: (L.livesArchive || []).length, books: (s.mingTu.book || []).filter(b => b.type === 'biography').length,
        endings: (L.endings || []).length, worldThreads: (L.worldThreads || []).length, snapSame: JSON.stringify(snap1) === JSON.stringify(snap2),
        endingId: v.lastEnding, globalRecorded: !!v.globalEndingRecorded
      };
    });
    assert(deathA.e1 && deathA.e2 === null && deathA.snapSame, '整世落幕只记录一次（重复 checkEndings 幂等）', deathA);
    assert(/没有接下任何传奇|平凡安稳|寻常日子/.test(deathA.bioText) && deathA.bioTitle && deathA.bioText.includes('足迹'), '整世无传奇按真实足迹写实传记，允许平凡安稳', { title: deathA.bioTitle, text: deathA.bioText.slice(0, 260) });
    assert(deathA.archive >= 1 && deathA.books === 1 && deathA.worldThreads >= 1 && deathA.openBefore >= 1, '死亡写入当世生平/档案/book，并关闭未了牵挂入 worldThreads', deathA);
    await shot('10-biography.png');

    const reinc = await page.evaluate(() => {
      const L = state.v10Legacy || {};
      const before = {
        truths: (L.truths || []).length, endings: (L.endings || []).length, archive: (L.livesArchive || []).length,
        worldThreads: (L.worldThreads || []).length, livesPlayed: (L.livesPlayed || []).length, reinc: state.reincarnations || 0
      };
      const oldTraits = (state.v10Story.traits || []).map(t => t.id);
      const out = V10Story.reincarnateWithLife();
      const s = state, v = s.v10Story || {}, L2 = s.v10Legacy || {};
      return {
        ok: out && out.ok, outOk: out && out.ok, outMsg: out && out.msg, outKeys: out ? Object.keys(out) : [], hasS: !!(window.V34Systems && window.V34Systems.reincarnateV4), created: !!s.created, mode: out && out.mode, before, oldTraits,
        newMode: v.mode, bound: v.bound, lifeId: v.lifeId, sagaStatus: v.saga && v.saga.status, current: v.current,
        traits: (v.traits || []).map(t => t.id), doing: v.doing, threads: (v.threads || []).length, work: v.work, residence: v.residence, topic: v.topic,
        truths: (L2.truths || []).length, endings: (L2.endings || []).length, archive: (L2.livesArchive || []).length,
        worldThreads: (L2.worldThreads || []).length, livesPlayed: (L2.livesPlayed || []).length, reinc: s.reincarnations || 0,
        carriedOldTrait: oldTraits.some(id => /hermit|herb_hand|roadwise/.test(id) && (v.traits || []).some(t => t.id === id)),
        ageMonths: s.ageMonths, sceneTitle: (V34Destiny.currentScene() || {}).title
      };
    });
    assert(reinc.ok && reinc.newMode === 'free' && reinc.bound === false && reinc.lifeId === '' && reinc.sagaStatus === 'unbound' && reinc.current === null, '自由转世后新世仍未绑定，不自动继承旧 saga', reinc);
    assert(reinc.threads === 0 && !reinc.doing && !reinc.work && !reinc.residence && !reinc.topic && !reinc.carriedOldTrait, '自由转世不继承身世特征/在做之事/牵挂/居所', reinc);
    assert(reinc.truths >= reinc.before.truths && reinc.endings >= reinc.before.endings && reinc.archive >= reinc.before.archive && reinc.worldThreads >= reinc.before.worldThreads && reinc.livesPlayed > reinc.before.livesPlayed && reinc.reinc > reinc.before.reinc, '转世只按规则保留真相/结局/跨世蝴蝶/档案/旧闻并增轮回计数', { before: reinc.before, after: reinc });
    await birthAndHub(0);

    const startB = await page.evaluate(() => ({ wm: state.worldMonths, age: state.ageMonths }));
    await clickAct('topic_topic_trade');
    for(let i = 0; i < 11; i++) await clickAct('rest_year');
    await clickAct('stall', 'offer:tpl:tpl_market_stall');
    await clickAct('guide', 'offer:tpl:tpl_caravan_guide');
    const cross = await page.evaluate(() => {
      const s = state;
      const off = V10Story.offers(s, { limit: 20 }).find(o => o.baseId === 'action:travel');
      if(!off) return null;
      const cur = V3.getLoc(s.currentLoc) || {};
      const pick = off.choices.find(c => { const id = String(c.id).replace(/^travel_/, ''); const l = V3.getLoc(id) || {}; return l && l.region && l.region !== cur.region; });
      return pick ? { offerId: off.id, choiceId: pick.id, label: pick.label } : null;
    });
    assert(!!cross, '路线 B 可找到跨域远行选项', cross);
    if(cross) await clickAct(cross.choiceId, 'offer:action:travel');
    await clickAct('work_shop', 'offer:action:work');
    await clickAct('rest_year');
    sumB = await routeSummary();
    assert(sumB.worldMonths - startB.wm >= 120, `路线 B 跨界行商实测 ≥120 月（${sumB.worldMonths - startB.wm} 月）`, { start: startB, end: sumB });
    assert(sumB.features.includes('travel') && sumB.features.includes('market') && sumB.traits.includes('识路') && sumB.traits.includes('勤恳'), '路线 B 形成远行/行商/识路/勤恳特征', { features: sumB.features, traits: sumB.traits });
    assert(cross && sumB.currentLoc !== 'qingshi' && sumB.currentLoc === cross.choiceId.replace(/^travel_/, ''), '路线 B 真实抵达另一域', { loc: sumB.currentLoc, cross });
    await shot('08-route-caravan.png');

    const deathB = await page.evaluate(() => {
      const s = state, v = s.v10Story, L = s.v10Legacy || {};
      s.mortalDead = true; s.hp = 0;
      const e = V10Story.checkEndings(s);
      return { ok: !!e, bio: v.biography && v.biography.text, archive: (L.livesArchive || []).length, worldThreads: (L.worldThreads || []).length };
    });
    assert(deathB.ok && deathB.archive >= 2 && /没有接下任何传奇|平凡安稳|寻常日子/.test(deathB.bio || ''), '路线 B 落幕写入第二世写实传记', { archive: deathB.archive, bio: (deathB.bio || '').slice(0, 180) });

    const reincB = await page.evaluate(() => {
      const L = state.v10Legacy || {};
      const before = { truths: (L.truths || []).length, endings: (L.endings || []).length, archive: (L.livesArchive || []).length, worldThreads: (L.worldThreads || []).length };
      const oldTraitIds = (state.v10Story.traits || []).map(t => t.id);
      const out = V10Story.reincarnateWithLife();
      const v = state.v10Story || {}, L2 = state.v10Legacy || {};
      return {
        ok: out && out.ok, newMode: v.mode, bound: v.bound, sagaStatus: v.saga && v.saga.status,
        traits: (v.traits || []).map(t => t.id), oldTraitIds,
        truths: (L2.truths || []).length, endings: (L2.endings || []).length, archive: (L2.livesArchive || []).length, worldThreads: (L2.worldThreads || []).length
      };
    });
    assert(reincB.ok && reincB.newMode === 'free' && !reincB.bound && reincB.sagaStatus === 'unbound' && !reincB.traits.some(id => /roadwise|diligent/.test(id)), '再次自由转世仍不继承行商特征', reincB);
    await birthAndHub(0);

    const startC = await page.evaluate(() => ({ wm: state.worldMonths, age: state.ageMonths }));
    await clickAct('topic_topic_cult');
    for(let i = 0; i < 2; i++) await clickAct('rest_year');
    await clickAct('learn_school', 'offer:action:learn');
    for(let i = 0; i < 5; i++) await clickAct('rest_year');
    await clickAct('breath', 'offer:tpl:tpl_tide_breath');
    for(let i = 0; i < 4; i++) await clickAct('rest_year');
    await clickAct('climb', 'offer:tpl:tpl_herb_cliff');
    await clickAct('cult_gentle', 'offer:action:cultivate');
    for(let i = 0; i < 5; i++) await clickAct('rest_year');
    await clickAct('rest_year');
    await clickAct('topic_none');
    const factionDest = await page.evaluate(() => {
      const s = state;
      const off = V10Story.offers(s, { limit: 20 }).find(o => o.baseId === 'action:travel');
      if(!off) return null;
      const pick = off.choices.find(c => {
        const id = String(c.id).replace(/^travel_/, '');
        const l = V3.getLoc(id) || {};
        const feats = Array.isArray(l.features) ? l.features : [];
        return feats.indexOf('sect') >= 0 || (l.faction && l.faction !== 'none' && l.faction !== 'dynasty');
      });
      return pick ? { offerId: off.id, choiceId: pick.id, label: pick.label } : null;
    });
    assert(!!factionDest, '路线 C 可找到有势力/宗门的地点', factionDest);
    if(factionDest) await clickAct(factionDest.choiceId, 'offer:action:travel');
    await clickAct('topic_topic_jianghu');
    const hasFactionTpl = await page.evaluate(() => V10Story.offers(state, { limit: 20 }).some(o => o.baseId === 'tpl:tpl_faction_task'));
    if(hasFactionTpl) await clickAct('serve', 'offer:tpl:tpl_faction_task');
    else await clickAct('faction_help', 'offer:action:faction');
    sumC = await routeSummary();
    assert(sumC.worldMonths - startC.wm >= 120, `路线 C 修行介入冲突实测 ≥120 月（${sumC.worldMonths - startC.wm} 月）`, { start: startC, end: sumC });
    assert(sumC.qi > 0 && sumC.traits.includes('气息沉静') && sumC.traits.includes('识药') && sumC.features.includes('garden') && (sumC.traits.includes('江湖气') || sumC.features.includes('rep')), '路线 C 形成吐纳/识药/介入势力的修行冲突特征', { qi: sumC.qi, traits: sumC.traits, features: sumC.features });
    await shot('09-route-cultivator.png');

    const dAB = diffKeys(sumA, sumB, routeKeys);
    const dAC = diffKeys(sumA, sumC, routeKeys);
    const dBC = diffKeys(sumB, sumC, routeKeys);
    assert(dAB.length >= 3 && dAC.length >= 3 && dBC.length >= 3, '三条路线两两至少 3 项持久差异', { dAB, dAC, dBC });
    console.log('  ROUTES', JSON.stringify({
      A: { months: sumA.worldMonths - startA.wm, ageMonths: sumA.ageMonths, residence: sumA.residence, work: sumA.work, traits: sumA.traits, features: sumA.features, stones: sumA.stones, qi: sumA.qi },
      B: { months: sumB.worldMonths - startB.wm, ageMonths: sumB.ageMonths, loc: sumB.currentLoc, work: sumB.work, traits: sumB.traits, features: sumB.features, stones: sumB.stones, qi: sumB.qi },
      C: { months: sumC.worldMonths - startC.wm, ageMonths: sumC.ageMonths, loc: sumC.currentLoc, traits: sumC.traits, features: sumC.features, stones: sumC.stones, qi: sumC.qi },
      diffs: { dAB, dAC, dBC }
    }));

    const deathC = await page.evaluate(() => {
      const s = state, v = s.v10Story, L = s.v10Legacy || {};
      s.mortalDead = true; s.hp = 0;
      const e = V10Story.checkEndings(s);
      return { ok: !!e, bio: v.biography && v.biography.text, archive: (L.livesArchive || []).length };
    });
    assert(deathC.ok && deathC.archive >= 3, '路线 C 落幕写入第三世写实传记', { archive: deathC.archive });
  }

  console.log('\n[10] 显式旧人生、旧传奇暂存/继续/退出真实点击');
  {
    const legacyStart = await page.evaluate(() => {
      const life = V10Story.LIVES[0];
      const L = state.v10Legacy || {};
      const before = { truths: (L.truths || []).length, endings: (L.endings || []).length, archive: (L.livesArchive || []).length, worldThreads: (L.worldThreads || []).length };
      V10Story.setPendingLife(life.id);
      const out = V10Story.reincarnateWithLife(life.id);
      const s = state, v = s.v10Story || {};
      return {
        ok: out && out.ok, mode: out && out.mode, lifeId: life.id, before,
        newMode: v.mode, bound: v.bound, lifeIdNow: v.lifeId, sagaId: v.saga && v.saga.sagaId, sagaStatus: v.saga && v.saga.status,
        truths: (L.truths || []).length, endings: (L.endings || []).length, archive: (L.livesArchive || []).length, worldThreads: (L.worldThreads || []).length,
        sceneTitle: (V34Destiny.currentScene() || {}).title
      };
    });
    assert(legacyStart.ok && legacyStart.newMode === 'legacy' && legacyStart.bound === true && legacyStart.lifeIdNow === legacyStart.lifeId && legacyStart.sagaStatus === 'active', '显式选择旧人生后进入绑定 legacy 并开启旧传奇', legacyStart);
    assert(legacyStart.truths >= legacyStart.before.truths && legacyStart.endings >= legacyStart.before.endings && legacyStart.archive >= legacyStart.before.archive && legacyStart.worldThreads >= legacyStart.before.worldThreads, '显式旧人生转世保留旧日真相/结局/档案/旧闻', legacyStart);

    const paused = await page.evaluate(() => {
      const r = CYOpen.story.legacyControl(state, 'pause');
      try { if (window.renderGame) renderGame(); } catch(_){}
      return { ok: r && r.ok, mode: state.v10Story.mode, saga: state.v10Story.saga.status, active: state.mingTu && state.mingTu.active };
    });
    await page.waitForTimeout(500);
    await waitMount();
    await shot('05-legacy-paused.png');
    assert(paused.ok && paused.mode === 'legacy' && paused.saga === 'paused', '旧传奇可暂存且保留 legacy 模式', paused);
    const pauseUi = await page.evaluate(() => {
      const m = document.getElementById('open03StoryMount');
      return { hasLegacy: !!m && !!m.querySelector('[data-open03="legacy"]'), text: m ? m.innerText : '' };
    });
    assert(pauseUi.hasLegacy && pauseUi.text.includes('旧传奇暂存') && pauseUi.text.includes('继续旧传奇') && pauseUi.text.includes('退出旧传奇'), '暂存后挂载卡提供继续/保持暂存/退出旧传奇入口', pauseUi.text.slice(0, 120));

    await page.locator('#open03StoryMount [data-open03="legacy"][data-legacy="pause"]').click();
    await page.waitForTimeout(300);
    const keep = await page.evaluate(() => ({ mode: state.v10Story.mode, saga: state.v10Story.saga.status, legacyPaused: !!state.v10Story.legacyPaused }));
    assert(keep.mode === 'legacy' && keep.saga === 'paused', '点击保持暂存后旧传奇仍停在原处', keep);

    await page.locator('#open03StoryMount [data-open03="legacy"][data-legacy="resume"]').click();
    await page.waitForTimeout(500);
    const resumedUi = await page.evaluate(() => ({
      mode: state.v10Story.mode, bound: state.v10Story.bound, saga: state.v10Story.saga.status,
      scheduled: (state.v55Story.scheduled || []).filter(x => x.eventId === 'v10_story_event' && !x.fired).length,
      pending: (state.v55Story.pending || []).length, active: state.mingTu && state.mingTu.active
    }));
    assert(resumedUi.mode === 'legacy' && resumedUi.bound && resumedUi.saga === 'active' && (resumedUi.scheduled >= 1 || resumedUi.pending >= 1 || !!resumedUi.active), '点击继续旧传奇后续上当前幕并恢复 legacy active', resumedUi);

    const paused2 = await page.evaluate(() => {
      const r = CYOpen.story.legacyControl(state, 'pause');
      try { if (window.renderGame) renderGame(); } catch(_){}
      return { ok: r && r.ok, saga: state.v10Story.saga.status };
    });
    await page.waitForTimeout(450);
    await waitMount();
    assert(paused2.ok && paused2.saga === 'paused', '再次暂存成功');
    const beforeExit = await page.evaluate(() => ({
      truths: (state.v10Legacy.truths || []).length, endings: (state.v10Legacy.endings || []).length,
      archive: (state.v10Legacy.livesArchive || []).length, worldThreads: (state.v10Legacy.worldThreads || []).length
    }));
    await page.locator('#open03StoryMount [data-open03="legacy"][data-legacy="exit"]').click();
    await page.waitForTimeout(500);
    const exitedUi = await page.evaluate(() => {
      const s = state, v = s.v10Story, L = s.v10Legacy || {};
      const sc = V34Destiny.currentScene();
      return {
        mode: v.mode, bound: v.bound, saga: v.saga.status, legacyExited: v.legacyExited, legacyPaused: !!v.legacyPaused,
        truths: (L.truths || []).length, endings: (L.endings || []).length, archive: (L.livesArchive || []).length, worldThreads: (L.worldThreads || []).length,
        mount: !!document.getElementById('open03StoryMount'), title: sc && sc.title,
        offers: V10Story.offers(s, { limit: 20 }).map(o => o.kind)
      };
    });
    await page.waitForTimeout(400);
    assert(exitedUi.mode === 'free' && exitedUi.bound === false && exitedUi.saga === 'exited' && exitedUi.legacyExited && !exitedUi.legacyPaused, '点击退出旧传奇后转自由身并记录 legacyExited', exitedUi);
    assert(exitedUi.truths >= beforeExit.truths && exitedUi.endings >= beforeExit.endings && exitedUi.archive >= beforeExit.archive && exitedUi.worldThreads >= beforeExit.worldThreads, '退出旧传奇仍保留旧回响/真相/能力/结局/档案', { beforeExit, after: exitedUi });
    assert(exitedUi.mount && exitedUi.title && exitedUi.title.includes('此刻') && exitedUi.offers.includes('action'), '退出旧传奇后回到自由 hub 且有真实生活入口', exitedUi);
    await shot('06-legacy-exit.png');
  }

  console.log('\n[11] 证据与错误检查');
  {
    for(const s of shots) assert(fs.existsSync(path.join(shotDir, s.name)) && s.size > 800, `证据文件存在 ${s.name}（${s.size} bytes）`);
    assert(errors.length === 0, `全程 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`, errors.slice(0, 5));
    fs.writeFileSync(path.join(shotDir, 'screenshots.json'), JSON.stringify({ viewport: { width: 390, height: 844 }, shots }, null, 2));
  }
} catch (e) {
  console.error('OPEN03 TEST ERROR', e && e.stack || e);
  console.error('pageerrors', errors.slice(0, 8));
  process.exitCode = 1;
} finally {
  await Promise.race([game.close().catch(() => {}), new Promise(resolve => setTimeout(resolve, 2500))]);
  finish();
  process.exit(process.exitCode || 0);
}
