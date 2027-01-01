import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('Open06People');
const game = await openGame();
const { page, errors, root } = game;
const evidenceDir = path.join(root, 'reports', 'open', '06');
fs.mkdirSync(evidenceDir, { recursive:true });

try {
  await startFresh(page);
  if(!await page.evaluate(() => !!(window.V10Open06 && window.V10Open06Data && window.V10Open06UI))){
    await page.addScriptTag({ path:path.join(root, 'src/v10_open_06_data.js') });
    await page.addScriptTag({ path:path.join(root, 'src/v10_open_06_core.js') });
    await page.addScriptTag({ path:path.join(root, 'src/v10_open_06_ui.js') });
  }
  await page.addStyleTag({ path:path.join(root, 'src/styles/open-06.css') });
  await page.evaluate(() => {
    window.__o6prep = function(seed, opt){
      opt = opt || {};
      const s = JSON.parse(JSON.stringify(state));
      s.created = true;
      s.worldSeed = seed || 'open06-seed';
      s.worldMonths = opt.month || 1;
      s.ageMonths = (opt.age == null ? 24 : opt.age) * 12;
      s.stones = opt.stones == null ? 5000 : opt.stones;
      s.currentLoc = opt.loc || 'qingxi';
      s.reincarnations = opt.reinc || 0;
      s.hp = 100;
      s.mortalDead = false;
      delete s.v10Open06;
      V10Open06.ensure(s);
      return s;
    };
    window.__o6offer = function(s, action, personId){
      const id = 'o6:' + action + ':' + personId;
      return V10Open06.offers(s, { limit:2000, maxActions:30 }).find(function(o){ return o.id === id; }) || null;
    };
    window.__o6act = function(s, action, personId, choiceId, ctx){
      const offer = window.__o6offer(s, action, personId);
      if(!offer) return { ok:false, reason:'no-offer:' + action + ':' + personId, changes:[], facts:[] };
      const choice = choiceId || (offer.choices[0] && offer.choices[0].id);
      return V10Open06.act(s, offer.id, choice, ctx || {});
    };
    window.__o6meet = function(s, personId){
      const offer = window.__o6offer(s, 'meet', personId);
      return offer ? V10Open06.act(s, offer.id, offer.choices[0].id, { token:'meet:' + personId + ':' + s.worldMonths }) : { ok:false, reason:'no-meet' };
    };
  });

  console.log('\n[1] 静态资料、ID 与隐藏信息');
  {
    const res = await page.evaluate(() => {
      const s = window.__o6prep('model-seed', { loc:'qingshi' });
      const v = V10Open06.view(s, { personId:'v10:su_wanyue', detail:true });
      const p = v.people[0] || {};
      const life = V10Open06Data.CORE_LIFE;
      const defs = (window.V10PeopleData && window.V10PeopleData.NPC_DATA) || [];
      const coreIds = defs.filter(function(d){ return d && d.id; }).map(function(d){ return d.id; });
      return {
        version:V10Open06.version,
        coreCount:coreIds.length,
        lifeCount:Object.keys(life).length,
        allFields:Object.keys(life).every(function(id){ const d = life[id]; return d && d.want && d.job && d.home && d.assets && d.duty && d.bounds && Array.isArray(d.sources) && d.sources.length; }),
        coreMapped:Object.keys(life).every(function(id){ return coreIds.indexOf(id) >= 0; }),
        known:p.relationship && p.relationship.known,
        where:p.where,
        want:p.visibleFacts && p.visibleFacts.want,
        secret:p.visibleFacts && p.visibleFacts.secret,
        limits:V10Open06.limits(),
        stats:V10Open06.stats(s)
      };
    });
    assert(res.version === '10.0.0-open06', '版本仍为 10.0.0-open06');
    assert(res.coreCount >= 12 && res.lifeCount >= 12 && res.allFields && res.coreMapped, '核心生活表覆盖 12 位人物且均有生活、资源、责任、边界与消息来源');
    assert(res.known === false && res.where === '行踪不明' && res.want === '尚未可知' && !res.secret, '未相识核心人物不泄露位置、欲望和秘密');
    assert(res.limits.people === 120 && res.stats.records <= 120, '人物记录有上限且当前记录数受控');
  }

  console.log('\n[2] 同名不同人、唯一姓名兜底与传闻证据');
  {
    const res = await page.evaluate(() => {
      const s = window.__o6prep('same-name-seed', { loc:'qingshi' });
      const base = { month:1, worldId:'qingming', actorIds:['player'] };
      V10Open06.consume(s, Object.assign({}, base, { id:'f:intro:a', type:'people.introduced', data:{ personId:'test:same_a', name:'同名', knownByPlayer:true, where:'青石城', job:'脚夫' } }));
      V10Open06.consume(s, Object.assign({}, base, { id:'f:intro:b', type:'people.introduced', data:{ personId:'test:same_b', name:'同名', knownByPlayer:true, where:'青石城', job:'药铺伙计' } }));
      const rumorB = V10Open06.consume(s, Object.assign({}, base, {
        id:'f:rumor:b', type:'people.rumor',
        data:{ personId:'test:same_b', claim:'乙偷了药', source:'街坊', heardBy:['player'] }
      }));
      V10Open06.consume(s, Object.assign({}, base, { id:'f:intro:c', type:'people.introduced', data:{ personId:'test:amb_a', name:'重名', knownByPlayer:true, where:'青石城' } }));
      V10Open06.consume(s, Object.assign({}, base, { id:'f:intro:d', type:'people.introduced', data:{ personId:'test:amb_b', name:'重名', knownByPlayer:true, where:'青石城' } }));
      const amb = V10Open06.consume(s, Object.assign({}, base, {
        id:'f:rumor:amb', type:'people.rumor',
        data:{ name:'重名', claim:'无法定位到具体的人', source:'传闻', heardBy:['player'] }
      }));
      const a = V10Open06.view(s, { personId:'test:same_a', detail:true }).people[0];
      const b = V10Open06.view(s, { personId:'test:same_b', detail:true }).people[0];
      const ambA = V10Open06.view(s, { personId:'test:amb_a', detail:true }).people[0];
      const ambB = V10Open06.view(s, { personId:'test:amb_b', detail:true }).people[0];
      return { rumorB, amb, a, b, ambA, ambB };
    });
    assert(res.rumorB.ok && res.rumorB.rumor, '带稳定 ID 的传闻只投给指定同名人物');
    assert(res.a && res.b && res.a.id !== res.b.id && res.a.rumor.length === 0 && res.b.rumor.length === 1, '同名人物不按姓名合并，甲无传闻、乙有传闻');
    assert(res.amb.ok === false && res.ambA.rumor.length === 0 && res.ambB.rumor.length === 0, '重名且无 ID 的传闻不会错误落到任意一人');

    const evidence = await page.evaluate(() => {
      const s = window.__o6prep('rumor-evidence-seed', { loc:'qingxi' });
      window.__o6meet(s, 'v10:wen_ruyu');
      const base = { month:1, worldId:'qingming', actorIds:['player'] };
      const r = V10Open06.consume(s, Object.assign({}, base, {
        id:'f:rumor:wen', type:'people.rumor',
        data:{ personId:'v10:wen_ruyu', claim:'温如玉收了黑心钱', source:'街坊传言', heardBy:['player'] }
      }));
      const before = V10Open06.view(s, { personId:'v10:wen_ruyu', detail:true }).people[0];
      const corrected = V10Open06.consume(s, Object.assign({}, base, {
        id:'f:evidence:wen', type:'people.evidence',
        data:{ personId:'v10:wen_ruyu', kind:'账册', summary:'医馆账册证明药费分文未收', corrects:[r.rumor] }
      }));
      const after = V10Open06.view(s, { personId:'v10:wen_ruyu', detail:true }).people[0];
      const quiet = V10Open06.consume(s, Object.assign({}, base, {
        id:'f:rumor:quiet', type:'people.rumor',
        data:{ personId:'v10:wen_ruyu', claim:'无人传播的私语', source:'风', heardBy:[] }
      }));
      const quietView = V10Open06.view(s, { personId:'v10:wen_ruyu', detail:true }).people[0];
      const x = V10Open06.ensure(s);
      const rec = x.records['v10:wen_ruyu'];
      const hidden = V10Open06.recordEvent(s, x, rec, 'private', { month:1, place:'青石城', actorIds:[rec.id, 'npc:other'], summary:'无人目击的秘密' });
      const shown = V10Open06.recordEvent(s, x, rec, 'public', { month:1, place:'青石城', actorIds:[rec.id], witnessIds:['player'], summary:'玩家亲眼所见' });
      const afterEvent = V10Open06.view(s, { personId:'v10:wen_ruyu', detail:true }).people[0];
      return { before, corrected, after, quiet, quietView, hidden, shown, afterEvent };
    });
    assert(evidence.before.rumor[0].status === 'unverified', '未经证实的传闻只显示为传闻');
    assert(evidence.corrected.ok && evidence.after.rumor[0].status === 'corrected' && evidence.after.evidence.length === 1, '证据可以把虚假传闻标为已澄清');
    assert(evidence.quiet.ok && evidence.quietView.rumor.length === 1, '没有传播路径的私语不会进入玩家可见传闻');
    assert(evidence.hidden && evidence.shown && evidence.afterEvent.recent.some(function(e){ return e.id === evidence.shown.id; }) && !evidence.afterEvent.recent.some(function(e){ return e.id === evidence.hidden.id; }), '未目击且无传播路径的事件不会出现在玩家可见记录中');
  }

  console.log('\n[3] 邀约条件、拒绝、求援与单次时间推进');
  {
    const res = await page.evaluate(() => {
      const s = window.__o6prep('action-seed', { loc:'qingxi', stones:1000 });
      const target = 'v10:wen_ruyu';
      const meet = window.__o6meet(s, target);
      const invite = window.__o6offer(s, 'invite', target);
      const asked = V10Open06.act(s, invite.id, 'invite_respect_duty', { token:'invite:condition' });
      const conditioned = window.__o6offer(s, 'invite', target);
      const conditionChoice = conditioned && conditioned.choices.find(function(c){ return c.id.indexOf('condition_') === 0; });
      const monthBefore = s.worldMonths;
      const accepted = V10Open06.act(s, conditioned.id, conditionChoice && conditionChoice.id, { token:'invite:accept' });
      const monthAfter = s.worldMonths;
      const companionAfterInvite = V10Open06.ensure(s).records[target].companion;
      const duplicate = V10Open06.act(s, conditioned.id, conditionChoice && conditionChoice.id, { token:'invite:accept' });
      const committed = V10Open06.commitTime(s, accepted.months, '测试邀约耗时');
      const x = V10Open06.ensure(s);
      const rec = x.records[target];
      const rel = x.relations[target];
      const condition = x.conditions[target + ':invite'];
      rec.needs.help = 1;
      rec.needs.kind = 'request';
      rec.needs.deadline = s.worldMonths + 3;
      const refuseOffer = window.__o6offer(s, 'refuse', target);
      const refused = refuseOffer ? V10Open06.act(s, refuseOffer.id, 'refuse_decline', { token:'refuse:test' }) : { ok:false, reason:'no-refuse-offer' };
      rec.companion = 0;
      rec.partyWith = '';
      rel.trust = 30; rel.debt = 10; rel.interest = 20; rel.wariness = 0;
      const helpOffer = window.__o6offer(s, 'seek_help', target);
      const helpChoice = helpOffer && helpOffer.choices.find(function(c){ return c.id === 'seek_help_ask'; });
      const helped = helpOffer ? V10Open06.act(s, helpOffer.id, helpChoice && helpChoice.id, { token:'help:test' }) : { ok:false, reason:'no-help-offer' };
      return {
        meet, asked, conditioned, conditionChoice, accepted, monthBefore, monthAfter, duplicate, committed,
        refused, helped, rec, rel, condition, companionAfterInvite, facts:accepted.facts && accepted.facts.map(function(f){ return f.type; }),
        helpFacts:helped.facts && helped.facts.map(function(f){ return f.type; })
      };
    });
    assert(res.meet.ok, '初识是可实际执行的动作');
    assert(res.asked.ok === false && res.asked.facts && res.asked.facts[0].type === 'people.condition', '关系不足时对方提出条件而非直接放行');
    assert(res.accepted.ok && res.condition && res.condition.status === 'accepted' && res.companionAfterInvite === 1, '答应条件后条件被消耗，邀约生效');
    assert(res.monthBefore === res.monthAfter && res.duplicate.ok && res.duplicate.duplicate, 'act 不自行走月，重复 token 不重复结算');
    assert(res.committed.ok && res.committed.months === res.accepted.months, 'commitTime 只推进一次主时钟');
    assert(res.helpFacts && res.helpFacts.indexOf('people.debt') >= 0, '救助类动作同时投递 people.debt 事实');
    assert(res.refused.ok && res.rec.flags.playerDeclined, '玩家可以拒绝对方的请求');
    assert(res.helped.ok && res.rec.flags.aidedPlayer && res.rel.debt > 0, '玩家可以求援，恩义方向由人物记录承接');
  }

  console.log('\n[4] 救助、拒绝与未曾相遇的十年分岔');
  {
    const res = await page.evaluate(() => {
      const target = 'v10:wen_ruyu';
      const run = function(mode){
        const s = window.__o6prep('ten-year-seed', { loc:'qingxi' });
        const x = V10Open06.ensure(s);
        const rec = x.records[target];
        rec.risk = 0;
        rec.mobility = 0.8;
        rec.lifespanMonths = 200 * 12;
        if(mode !== 'never') window.__o6meet(s, target);
        if(mode === 'aided'){
          rec.needs.help = 1;
          rec.needs.kind = 'danger';
          rec.needs.deadline = 3;
          rec.health = 45;
          window.__o6act(s, 'rescue', target, 'rescue_go', { token:'ten:rescue' });
        }
        if(mode === 'refused'){
          const rel = x.relations[target];
          rel.trust = -30; rel.interest = -5; rel.wariness = 75; rel.standing = '敌视';
          window.__o6act(s, 'invite', target, 'invite_plain', { token:'ten:refuse' });
        }
        for(let month = 2; month <= 121; month++){
          s.worldMonths = month;
          V10Open06.tick(s, month);
        }
        const v = V10Open06.view(s, { personId:target, detail:true }).people[0];
        return {
          mode:mode, known:v.knownByPlayer, alive:v.alive, where:v.where, path:rec.flags.path || '',
          goal:rec.goalState.progress, done:rec.goalState.done, status:rec.status, events:v.recent.length
        };
      };
      return { aided:run('aided'), refused:run('refused'), never:run('never') };
    });
    assert(res.aided.path === '报恩' && res.refused.path === '避嫌' && res.never.path === '自立', '同一人物在救助、拒绝、未相遇三种状态下十年后走向不同');
    assert(res.aided.known && res.refused.known && !res.never.known, '十年后是否相识和是否受过援手仍可追溯');
    assert(res.aided.events >= 0 && res.refused.events >= 0 && res.never.events === 0, '未曾相遇者没有凭空获得玩家目击记录');
  }

  console.log('\n[5] 死亡换人、跨界迁居、敌人合作、终生无伴与转世重逢');
  {
    const res = await page.evaluate(() => {
      const s = window.__o6prep('life-seed', { loc:'qingxi', stones:3000 });
      const target = 'v10:wen_ruyu';
      window.__o6meet(s, target);
      const before = V10Open06.view(s, { personId:target, detail:true }).people[0];
      const moved = V10Open06.consume(s, {
        id:'f:moved:wen', type:'people.moved', month:2, worldId:'qingming', actorIds:[target, 'player'],
        data:{ personId:target, to:'云外海洲', worldId:'outer-sea', lifecycle:'resident', status:'远迁海洲', channel:'letter' }
      });
      const afterMove = V10Open06.view(s, { personId:target, detail:true }).people[0];
      const died = V10Open06.consume(s, {
        id:'f:died:wen', type:'people.died', month:4, worldId:'qingming', actorIds:[target, 'player'],
        data:{ personId:target, reason:'旧伤复发', relic:'半本医案', nextId:'v10:wen_ruyu_next', reincarnate:{ name:'温见山', role:'新身份的年轻医者', job:'药铺学徒', where:'青溪村', ageMonths:18 * 12, carrierId:'relic:旧医案' } }
      });
      const x = V10Open06.ensure(s);
      const oldRec = x.records[target];
      const nextRec = x.records['v10:wen_ruyu_next'];
      const nextBefore = V10Open06.view(s, { personId:'v10:wen_ruyu_next', detail:true }).people[0];
      const oldOffers = V10Open06.offers(s, { limit:1000, maxActions:30 }).filter(function(o){ return o.actorIds && o.actorIds[0] === target; }).map(function(o){ return o.id; });
      const nextOffers = V10Open06.offers(s, { limit:1000, maxActions:30 }).filter(function(o){ return o.actorIds && o.actorIds[0] === 'v10:wen_ruyu_next'; }).map(function(o){ return o.id; });
      const echo = window.__o6act(s, 'past_echo', 'v10:wen_ruyu_next', 'past_echo_show', { token:'echo:test' });
      const nextAfter = V10Open06.view(s, { personId:'v10:wen_ruyu_next', detail:true }).people[0];
      return { before, moved, afterMove, died, oldRec, nextRec, nextBefore, nextKnownBefore:nextBefore.knownByPlayer, oldOffers, nextOffers, echo, nextAfter };
    });
    assert(res.moved.ok && res.afterMove.where === '云外海洲' && res.afterMove.worldId === 'outer-sea', '人物可以跨界迁居并保留世界 ID');
    assert(res.died.ok && res.oldRec.alive === 0 && res.nextRec && res.nextKnownBefore === false, '死亡留下新身份，转世者必须重新相识');
    assert(res.oldOffers.length === 0 && res.nextOffers.length > 0, '死者不再亲自委托，新身份有新的可做之事');
    assert(res.echo.ok && res.nextAfter.knownByPlayer && res.echo.facts.some(function(f){ return f.type === 'people.past_echo'; }), '前世旧物可以作为重逢载体，而非无条件继承记忆');
  }

  {
    const res = await page.evaluate(() => {
      const s = window.__o6prep('enemy-seed', { loc:'wushi', stones:3000 });
      const target = 'v10:yun_qiluo';
      window.__o6meet(s, target);
      const x = V10Open06.ensure(s);
      const rec = x.records[target];
      const rel = x.relations[target];
      rel.trust = -35; rel.debt = 0; rel.interest = 10; rel.wariness = 70; rel.standing = '敌视';
      rec.needs.help = 1; rec.needs.kind = 'danger'; rec.needs.deadline = 3; rec.health = 40;
      const rescue = window.__o6act(s, 'rescue', target, 'rescue_go', { token:'enemy:rescue' });
      const aid = window.__o6act(s, 'aid', target, 'aid_direct', { token:'enemy:aid1' });
      const aidAgain = window.__o6act(s, 'aid', target, 'aid_direct', { token:'enemy:aid3' });
      const coop = window.__o6act(s, 'cooperate', target, 'cooperate_share_risk', { token:'enemy:coop' });
      const after = V10Open06.view(s, { personId:target, detail:true }).people[0];
      return { rescue, aid, aidAgain, coop, after, rel:V10Open06.ensure(s).relations[target] };
    });
    assert(res.rescue.ok && res.aid.ok && res.aidAgain.ok && res.coop.ok, '敌人可以经由实际救助与共事变成合作者');
    assert(res.after.relationship.standing !== '敌视' && res.rel.interest > 0, '合作状态由关系变化解释，不是简单加一条好感');
  }

  {
    const res = await page.evaluate(() => {
      const s = window.__o6prep('solo-seed', { loc:'qingxi' });
      for(let month = 2; month <= 121; month++){
        s.worldMonths = month;
        V10Open06.tick(s, month);
      }
      const v = V10Open06.view(s, { all:true, detail:true });
      return {
        companions:v.summary.companions,
        inParty:v.people.filter(function(p){ return p.inParty; }).length,
        records:v.summary.total,
        live:v.summary.living,
        stats:V10Open06.stats(s)
      };
    });
    assert(res.companions === 0 && res.inParty === 0, '终生无伴是合法轨迹，不自动强配');
    assert(res.stats.records <= 120 && res.stats.events <= 280 && res.stats.facts <= 360, '长局人物数量、事件与事实记忆都有上限');
    assert(res.stats.saveBytes > 0 && res.stats.saveBytes < 250000, '长局人物状态可 JSON 持久化且体积受控（' + res.stats.saveBytes + ' 字节）');
    fs.writeFileSync(path.join(evidenceDir, 'long-run-120m.json'), JSON.stringify({
      month:121, companions:res.companions, live:res.live, stats:res.stats
    }, null, 2));
  }

  console.log('\n[6] 重复事实、读档往返与真实点击');
  {
    const res = await page.evaluate(() => {
      const s = window.__o6prep('idem-seed', { loc:'qingxi', stones:1000 });
      const target = 'v10:wen_ruyu';
      window.__o6meet(s, target);
      const debt = { id:'f:debt:once', type:'people.debt', month:1, worldId:'qingming', actorIds:[target, 'player'], data:{ personId:target, debtId:'d:once', amount:30, reason:'一笔旧账', dueMonth:12 } };
      const d1 = V10Open06.consume(s, debt);
      const rel1 = JSON.parse(JSON.stringify(V10Open06.ensure(s).relations[target]));
      const d2 = V10Open06.consume(s, debt);
      const rel2 = JSON.parse(JSON.stringify(V10Open06.ensure(s).relations[target]));
      const loaded = JSON.parse(JSON.stringify(s));
      const d3 = V10Open06.consume(loaded, debt);
      const rel3 = JSON.parse(JSON.stringify(V10Open06.ensure(loaded).relations[target]));
      const gift = { id:'f:gift:once', type:'people.gift', month:1, worldId:'qingming', actorIds:[target, 'player'], data:{ personId:target, giftId:'g:once' } };
      const g1 = V10Open06.consume(s, gift);
      const gifts1 = V10Open06.ensure(s).relations[target].gifts;
      const g2 = V10Open06.consume(JSON.parse(JSON.stringify(s)), gift);
      const gifts2 = V10Open06.ensure(JSON.parse(JSON.stringify(s))).relations[target].gifts;
      const offer = window.__o6offer(s, 'visit', target);
      const token = 'ui:once:' + s.worldMonths + ':' + offer.id;
      const a1 = V10Open06.act(s, offer.id, offer.choices[0].id, { token:token });
      const reloaded = JSON.parse(JSON.stringify(s));
      const a2 = V10Open06.act(reloaded, offer.id, offer.choices[0].id, { token:token });
      return { d1, d2, d3, rel1, rel2, rel3, g1, g2, gifts1, gifts2, a1, a2 };
    });
    assert(res.d1.ok && res.d2.duplicate && res.d3.duplicate && JSON.stringify(res.rel1) === JSON.stringify(res.rel2) && JSON.stringify(res.rel2) === JSON.stringify(res.rel3), '重复投递与 JSON 读档后不重复记恩怨');
    assert(res.g1.ok && res.g2.duplicate && res.gifts1 === res.gifts2, '重复投递与 JSON 读档后不重复发放礼物');
    assert(res.a1.ok && res.a2.duplicate, '同一动作 token 在读档后仍只结算一次');
  }

  {
    await page.evaluate(() => {
      const s = window.__o6prep('ui-seed', { loc:'qingxi', month:2, stones:1000 });
      window.__o6meet(s, 'v10:wen_ruyu');
      state = s;
      if(window.V10People && V10People.openPanel) V10People.openPanel('people');
    });
    await page.waitForSelector('[data-o6root]', { timeout:10000 });
    const before = await page.evaluate(() => ({
      month:state.worldMonths,
      root:!!document.querySelector('[data-o6root]'),
      buttons:document.querySelectorAll('[data-o6choice]').length,
      overflow:document.querySelector('[data-o6root]').scrollWidth > document.querySelector('[data-o6root]').clientWidth + 2
    }));
    assert(before.root && before.buttons > 0 && !before.overflow, '390×844 人物页可渲染、有可点击行动且无横向溢出');
    await page.locator('[data-o6root]').scrollIntoViewIfNeeded();
    await page.screenshot({ path:path.join(evidenceDir, '390x844-before.png'), fullPage:false });
    await page.locator('[data-o6choice="visit_go"]').first().click();
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => ({
      month:state.worldMonths,
      toast:document.querySelector('.toast') && document.querySelector('.toast').textContent,
      root:!!document.querySelector('[data-o6root]')
    }));
    assert(after.month > before.month && after.root, '真实点击行动会刷新面板并只推进一次时间');
    fs.writeFileSync(path.join(evidenceDir, 'ui-click.json'), JSON.stringify({ before, after }, null, 2));
    await page.locator('[data-o6root]').scrollIntoViewIfNeeded();
    await page.screenshot({ path:path.join(evidenceDir, '390x844-after.png'), fullPage:false });
  }

  assert(errors.length === 0, 'open-06 测试 0 pageerror', errors.slice(0, 4));
} finally {
  await Promise.race([
    game.close(),
    new Promise(function(resolve){ setTimeout(resolve, 3000); })
  ]);
}

finish();
process.exit(process.exitCode || 0);
