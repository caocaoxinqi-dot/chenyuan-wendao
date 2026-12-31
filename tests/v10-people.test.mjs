import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V10People');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);
  await page.addScriptTag({ path: path.join(root, 'src/v9_crew.js') });
  await page.addScriptTag({ path: path.join(root, 'src/v10_people_data.js') });
  await page.addScriptTag({ path: path.join(root, 'src/v10_people.js') });

  await page.evaluate(() => {
    window.__v10prep = function(seed, opt){
      opt = opt || {};
      const s = JSON.parse(JSON.stringify(state));
      s.created = true;
      s.worldSeed = seed || 'v10-seed';
      s.worldMonths = opt.month || 120;
      s.ageMonths = (opt.age == null ? 24 : opt.age) * 12;
      s.stones = opt.stones == null ? 5000 : opt.stones;
      s.hp = opt.hp == null ? 100 : opt.hp;
      s.realm = opt.realm || 0;
      s.layer = opt.layer || 1;
      s.permaAtk = opt.permaAtk || 0;
      s.name = opt.name || '测试者';
      s.rootId = opt.rootId || 'triple';
      s.originId = opt.originId || 'orphan';
      s.reincarnations = opt.reinc || 0;
      s.generation = opt.generation || 1;
      s.v34 = { insight: opt.insight == null ? 10 : opt.insight };
      s.karma = { insight: opt.insight == null ? 10 : opt.insight };
      s.insight = opt.insight == null ? 10 : opt.insight;
      delete s.v9Crew;
      delete s.v10People;
      delete s.v8Bonds;
      delete s.v9Hype;
      if(s.v6Life) delete s.v6Life.seed;
      V10People.ensure(s);
      return s;
    };
    window.__v10insight = function(s){
      return (s.v34 && s.v34.insight ? s.v34.insight : 0) + (s.karma && s.karma.insight ? s.karma.insight : 0) + (typeof s.insight === 'number' ? s.insight : 0);
    };
  });

  console.log('\n[1] 内容规模、状态、纯 JSON、旧档兼容与上限');
  {
    const res = await page.evaluate(() => {
      const st = V10People.stats();
      const data = V10People.data;
      const ids = new Set();
      const names = new Set();
      let dup = 0, fieldBad = 0, romanceBad = 0;
      data.npcs.forEach(n => {
        if(ids.has(n.id) || names.has(n.name)) dup++;
        ids.add(n.id); names.add(n.name);
        if(!n.id || !n.name || !n.bio || !n.goal || !n.secret || !Array.isArray(n.personality) || n.personality.length < 2 ||
          !Array.isArray(n.values) || !n.values.length || !n.talent || !n.stance || !n.constitution || !n.bloodline) fieldBad++;
      });
      data.npcs.filter(n => n.romance).forEach(n => {
        const r = n.romance;
        if(n.age < 18 || !Array.isArray(r.story) || r.story.length !== 9 ||
          r.probe.options.filter(o => o[1] === 1).length !== 1 ||
          r.reconcile.options.filter(o => o[1] === 1).length !== 1 ||
          !r.deed || !r.criteria || !r.probe.q) romanceBad++;
      });
      const rom = data.npcs.filter(n => n.romance);
      const probeQs = new Set(rom.map(n => n.romance.probe.q));
      const deeds = new Set(rom.map(n => n.romance.deed));
      const crits = new Set(rom.map(n => n.romance.criteria.compat + '/' + n.romance.criteria.trust));
      const storyTitles = new Set(rom.map(n => n.romance.story[0][0]));
      const evIds = new Set(data.events.map(e => e.id));
      const crossIds = new Set(data.cross.map(c => c.id));
      const crossDiff = data.cross.every(c => c.past.name !== c.present.name && c.past.role !== c.present.role && c.beats.length === 3);
      const base = JSON.parse(JSON.stringify(state));
      base.created = true; base.worldSeed = 'v10-sec1'; base.worldMonths = 1; base.ageMonths = 24 * 12; base.stones = 1234; base.hp = 88;
      delete base.v10People;
      const old = JSON.parse(JSON.stringify(base));
      const before = JSON.stringify({ stones: old.stones, age: old.ageMonths, hp: old.hp });
      V10People.ensure(old);
      const after = JSON.stringify({ stones: old.stones, age: old.ageMonths, hp: old.hp });
      const x = V10People.ensure(old);
      const pure = JSON.stringify(JSON.parse(JSON.stringify(x))) === JSON.stringify(x);
      const visibleFresh = V10People.visible(old);
      old.worldMonths = 2;
      const visibleMonth2 = V10People.visible(old);
      const caps = JSON.parse(JSON.stringify(base));
      V10People.ensure(caps);
      const cx = caps.v10People;
      cx.history = Array.from({ length: 200 }, (_, i) => ({ at: i, tag: 'x', text: 't' + i }));
      cx.letters = Array.from({ length: 60 }, (_, i) => ({ id: 'L' + i, at: 1, from: 'su_wanyue', kind: 'letter', title: 't', text: 'x' }));
      cx.known = { bad1: 1, bad2: 1, su_wanyue: 1 };
      cx.bonds.su_wanyue = { stage: 99, compat: 999, trust: -5, history: Array.from({ length: 30 }, (_, i) => ({ at: i, tag: 't', text: 'x' })) };
      cx.family.founded = 1; cx.family.name = '测试'; cx.family.head = 'm_head';
      cx.family.members = Array.from({ length: 40 }, (_, i) => ({ id: i === 0 ? 'm_head' : 'm' + i, name: 'M' + i, gen: 1 }));
      cx.master.disciples = Array.from({ length: 20 }, (_, i) => ({ id: 'd' + i, npcId: 'a_man', name: 'D' + i }));
      cx.brothers = Array.from({ length: 12 }, (_, i) => ({ id: 'b' + i, npcId: 'tie_shan', name: 'B' + i }));
      cx.rivals = Array.from({ length: 20 }, (_, i) => ({ id: 'r' + i, npcId: 'yan_luocha', name: 'R' + i }));
      cx.npcs.su_wanyue = { realm: 4, history: Array.from({ length: 30 }, (_, i) => ({ at: i, tag: 't', text: 'x' })) };
      V10People.ensure(caps);
      const capRes = {
        history: cx.history.length, letters: cx.letters.length, known: Object.keys(cx.known).length,
        bondStage: cx.bonds.su_wanyue.stage, bondCompat: cx.bonds.su_wanyue.compat, bondTrust: cx.bonds.su_wanyue.trust,
        bondHist: cx.bonds.su_wanyue.history.length, members: cx.family.members.length,
        disciples: cx.master.disciples.length, brothers: cx.brothers.length, rivals: cx.rivals.length,
        npcHist: cx.npcs.su_wanyue.history.length
      };
      return {
        st, dup, fieldBad, romanceBad, probeQs: probeQs.size, deeds: deeds.size, crits: crits.size, storyTitles: storyTitles.size,
        evUnique: evIds.size === data.events.length, crossUnique: crossIds.size === data.cross.length, crossDiff,
        unchanged: before === after, pure, visibleFresh, visibleMonth2, capRes, version: V10People.version
      };
    });
    assert(res.version === '10.0.0' && res.st.npcs >= 60, '核心人物 ≥60（实测 ' + res.st.npcs + '）');
    assert(res.st.romanceables >= 20, '可结缘成年人物 ≥20（实测 ' + res.st.romanceables + '）');
    assert(res.st.events >= 80 && res.evUnique, '专属人物事件 ≥80 且 ID 唯一（实测 ' + res.st.events + '）');
    assert(res.st.crossStories >= 10 && res.crossUnique && res.crossDiff, '跨世情感故事 ≥10 且前世今生身份不同（实测 ' + res.st.crossStories + '）');
    assert(res.st.storyStages === res.st.romanceables * 9 && res.storyTitles >= 12, '每位可结缘人物均有 9 阶段专属故事（共 ' + res.st.storyStages + ' 段）');
    assert(res.dup === 0 && res.fieldBad === 0, '66 位核心人物背景/性格/目标/天赋/立场/秘密字段齐全且不重名');
    assert(res.romanceBad === 0, '可结缘人物全部成年、试探/和解各恰有一个正确选项、择偶条件独立');
    assert(res.probeQs === res.st.romanceables && res.deeds >= 8 && res.crits >= 10, '试探问题、择偶事迹与条件各不相同（事迹 ' + res.deeds + ' 类 / 条件 ' + res.crits + ' 档）');
    assert(res.unchanged && res.pure, '旧档惰性补齐不改灵石/年龄，状态为纯 JSON');
    assert(res.visibleFresh === false && res.visibleMonth2 === true, '未发现时不显示入口，推进到第 2 月自动可见');
    assert(res.capRes.history === 80 && res.capRes.letters === 24 && res.capRes.known === 1 && res.capRes.bondStage === 8 && res.capRes.bondCompat === 100 && res.capRes.bondTrust === 0, '历史/来信/人物/情缘数值上限生效', res.capRes);
    assert(res.capRes.bondHist === 8 && res.capRes.members === 24 && res.capRes.disciples === 8 && res.capRes.brothers === 5 && res.capRes.rivals === 8 && res.capRes.npcHist === 6, '情缘史/族人/弟子/兄弟/宿敌/NPC 经历均有上限', res.capRes);
  }

  console.log('\n[2] 独立人生：自主行为、生平回顾、确定性与存档规模');
  {
    const res = await page.evaluate(() => {
      const acts = {};
      const a = __v10prep('v10-actions');
      const rMaster = V10People.forceAction(a, 'a_man', '拜师');
      acts.master = { ok: rMaster.ok, master: a.v10People.npcs.a_man && a.v10People.npcs.a_man.master };
      const exp0 = a.v10People.npcs.a_man.exp;
      const rCult = V10People.forceAction(a, 'a_man', '修炼');
      acts.cultivate = { ok: rCult.ok, exp0, exp1: a.v10People.npcs.a_man.exp };
      const realm0 = a.v10People.npcs.a_man.realm;
      const rBreak = V10People.forceAction(a, 'a_man', '突破');
      acts.breakthrough = { ok: rBreak.ok, before: realm0, after: a.v10People.npcs.a_man.realm };
      const rAlly = V10People.forceAction(a, 'a_man', '结盟');
      acts.ally = { ok: rAlly.ok, allies: (a.v10People.npcs.a_man.allies || []).slice() };
      const rFight = V10People.forceAction(a, 'a_man', '争斗');
      acts.fight = { ok: rFight.ok, text: rFight.text, tagged: a.v10People.history.some(h => h.tag === '争斗') };
      const rDef = V10People.forceAction(a, 'a_man', '叛逃');
      acts.defect = { ok: rDef.ok, faction: a.v10People.npcs.a_man.faction, status: a.v10People.npcs.a_man.status };
      const rTreas = V10People.forceAction(a, 'a_man', '寻宝');
      acts.treasure = { ok: rTreas.ok, status: a.v10People.npcs.a_man.status };
      const rFaction = V10People.forceAction(a, 'a_man', '立势');
      acts.faction = { ok: rFaction.ok, founded: a.v10People.npcs.a_man.founded, faction: a.v10People.npcs.a_man.faction };
      const rDie = V10People.forceAction(a, 'a_man', '死亡');
      acts.die = { ok: rDie.ok, alive: a.v10People.npcs.a_man.alive, text: rDie.text };
      const bioDead = V10People.biography(a, 'a_man');
      const secretBefore = V10People.biography(a, 'li_taibai').secret;
      V10People.meetNpc(a, 'li_taibai');
      const secretAfter = V10People.biography(a, 'li_taibai').secret;

      const s = __v10prep('indep-sim', { month: 1 });
      const beforeRealm = V10People.roster(s).reduce((m, p) => { m[p.id] = p.realm; return m; }, {});
      const beforeFaction = V10People.roster(s).filter(p => p.known).length;
      for(let m = 1; m <= 120; m++){ s.worldMonths = m; V10People.tick(s, m); }
      const x = s.v10People;
      const after = V10People.roster(s);
      const progressed = after.filter(p => p.realm > beforeRealm[p.id]).length;
      const npcHistCount = Object.values(x.npcs).filter(d => d && d.history && d.history.length).length;
      const maxHist = Math.max(0, ...Object.values(x.npcs).map(d => d && d.history ? d.history.length : 0));
      const factions = new Set(Object.values(x.npcs).map(d => d.faction));
      const masters = Object.values(x.npcs).filter(d => d.master).length;
      const size = JSON.stringify(x).length;
      const globalHist = x.history.length;

      const d1 = __v10prep('det-seed', { month: 1 });
      const d2 = __v10prep('det-seed', { month: 1 });
      const d3 = __v10prep('det-other', { month: 1 });
      for(let m = 1; m <= 40; m++){
        d1.worldMonths = m; d2.worldMonths = m; d3.worldMonths = m;
        V10People.tick(d1, m); V10People.tick(d2, m); V10People.tick(d3, m);
      }
      return {
        acts, bioDead: { alive: bioDead.npc.alive, timeline: bioDead.timeline.length, hasBg: !!bioDead.background, hasGoal: !!bioDead.goal, hasMaster: !!bioDead.masterName },
        secretBefore, secretAfter, progressed, npcHistCount, maxHist, factions: factions.size, masters, size, globalHist,
        detSame: JSON.stringify(d1.v10People) === JSON.stringify(d2.v10People),
        detDiff: JSON.stringify(d1.v10People) !== JSON.stringify(d3.v10People),
        beforeFaction
      };
    });
    assert(res.acts.master.ok && res.acts.master.master, 'NPC 可自主拜师');
    assert(res.acts.cultivate.ok && res.acts.cultivate.exp1 > res.acts.cultivate.exp0, 'NPC 可自行修炼（修为增长）');
    assert(res.acts.breakthrough.ok && res.acts.breakthrough.after > res.acts.breakthrough.before, 'NPC 可自行突破');
    assert(res.acts.ally.ok && res.acts.ally.allies.length > 0, 'NPC 可结盟');
    assert(res.acts.fight.ok && res.acts.fight.tagged && /动手|上风/.test(res.acts.fight.text), 'NPC 可争斗并留下记录');
    assert(res.acts.defect.ok && res.acts.defect.status === '叛逃', 'NPC 可叛逃改换门庭');
    assert(res.acts.treasure.ok && res.acts.treasure.status === '寻宝', 'NPC 可外出寻宝');
    assert(res.acts.faction.ok && /一脉$/.test(res.acts.faction.founded || '') && res.acts.faction.faction === res.acts.faction.founded, 'NPC 可建立自身势力');
    assert(res.acts.die.ok && res.acts.die.alive === 0, 'NPC 会死亡');
    assert(res.bioDead.alive === false && res.bioDead.timeline >= 1 && res.bioDead.hasBg && res.bioDead.hasGoal, '人物生平包含背景、目标、重要经历回顾');
    assert(res.secretBefore !== res.secretAfter && res.secretAfter.length > 6, '未结识时秘密隐藏，结识后可查看');
    assert(res.progressed >= 8 && res.npcHistCount >= 20 && res.factions >= 5 && res.masters >= 3, '玩家不参与时 NPC 人生继续发展（突破 ' + res.progressed + ' 人 / 势力 ' + res.factions + ' 种 / 拜师 ' + res.masters + ' 人）');
    assert(res.maxHist <= 6 && res.globalHist <= 80 && res.size < 120000, 'NPC 经历与全局历史受控，120 月存档仅 ' + res.size + ' 字节');
    assert(res.detSame && res.detDiff, '同 seed 推演完全一致，不同 seed 结果不同（确定性随机）');
  }

  console.log('\n[3] 深度道侣：成年限制、价值观试探、九阶段与送礼无效');
  {
    const res = await page.evaluate(() => {
      const young = __v10prep('v10-underage', { age: 17 });
      const youngMeet = V10People.meetBond(young, 'su_wanyue');
      const nonRom = V10People.meetBond(young, 'a_man');
      const s0 = __v10prep('v10-gift-only', { stones: 3000 });
      V10People.meetBond(s0, 'su_wanyue');
      let gifts = 0;
      for(let m = 120; m < 132; m++){
        s0.worldMonths = m;
        const g = V10People.bondGift(s0, 'su_wanyue');
        if(g.ok) gifts++;
        V10People.tick(s0, m);
      }
      const gb = s0.v10People.bonds.su_wanyue;
      const giftConfess = V10People.bondConfess(s0, 'su_wanyue');

      const s = __v10prep('v10-bond-full', { stones: 3000 });
      const meet = V10People.meetBond(s, 'su_wanyue');
      const v8AfterMeet = !!(s.v8Bonds && s.v8Bonds.people && s.v8Bonds.people.v10_su_wanyue);
      const wrong = V10People.bondProbe(s, 'su_wanyue', 1);
      const probeBlocked = V10People.bondProbe(s, 'su_wanyue', 0);
      s.worldMonths = 121; V10People.tick(s, 121);
      const probe = V10People.bondProbe(s, 'su_wanyue', 0);
      const ev = V10People.resolveEvent(s, 'ev_su_wanyue_1', 0);
      const journey = V10People.bondJourney(s, 'su_wanyue');
      const trust = V10People.bondTrust(s, 'su_wanyue');
      const stageAfterTrust = s.v10People.bonds.su_wanyue.stage;
      s.worldMonths = 122; V10People.tick(s, 122);
      const bAfterMis = s.v10People.bonds.su_wanyue;
      const misStage = bAfterMis.stage;
      const misTrustVal = Math.round(bAfterMis.trust * 10) / 10;
      const misLetter = s.v10People.letters.find(l => l.kind === 'misunderstand');
      const reconWrong = V10People.bondReconcile(s, 'su_wanyue', 1);
      s.worldMonths = 123; V10People.tick(s, 123);
      const recon = V10People.bondReconcile(s, 'su_wanyue', 0);
      const confessEarly = V10People.bondConfess(s, 'su_wanyue');
      const ins0 = __v10insight(s);
      const seclude = V10People.bondSeclude(s, 'su_wanyue');
      const ins1 = __v10insight(s);
      const confess = V10People.bondConfess(s, 'su_wanyue');
      const confessStage = s.v10People.bonds.su_wanyue.stage;
      const stonesBeforeForm = s.stones;
      const form = V10People.bondForm(s, 'su_wanyue');
      const formStage = s.v10People.bonds.su_wanyue.stage;
      const red = s.v9Crew && s.v9Crew.reds ? s.v9Crew.reds.find(r => r.name === '苏挽月') : null;
      const supAfterForm = V9Crew.support(s);
      const hpBeforeLD = s.hp;
      const ld = V10People.bondLifeDeath(s, 'su_wanyue');
      const bond = V10People.bondList(s).find(b => b.id === 'su_wanyue');
      const sup = V9Crew.support(s);
      const v8 = s.v8Bonds && s.v8Bonds.people && s.v8Bonds.people.v10_su_wanyue;
      const stories = V10People.data.npcs.find(n => n.id === 'su_wanyue').romance.story.map(x => x[0]);
      return {
        youngMeet: { ok: youngMeet.ok, msg: youngMeet.msg }, nonRom: { ok: nonRom.ok, msg: nonRom.msg },
        gift: { gifts, stage: gb.stage, compat: gb.compat, trust: gb.trust, confessOk: giftConfess.ok },
        meetOk: meet.ok, v8AfterMeet, wrongAccepted: wrong.accepted, probeBlocked: probeBlocked.ok, probe: probe.accepted,
        evDeed: ev.applied && ev.applied.deed, journeyOk: journey.ok, trustOk: trust.ok, stageAfterTrust,
        misStage, misLetterKind: misLetter && misLetter.kind, misTrust: misTrustVal,
        reconWrongAccepted: reconWrong.accepted, reconOk: recon.ok && recon.accepted,
        confessEarly: { ok: confessEarly.ok, msg: confessEarly.msg },
        secludeOk: seclude.ok, insightGain: ins1 - ins0,
        confessOk: confess.ok, confessStage: confessStage, confessText: confess.text,
        formOk: form.ok, stonesSpent: stonesBeforeForm - s.stones, formStage: formStage,
        red: red ? { stage: red.stage, source: red.sourceV10Id } : null, supAfterForm,
        ldOk: ld.ok, hpSpent: hpBeforeLD - s.hp, bondStageName: bond.stageName, bondBroken: bond.broken,
        supPower: sup.power, supList: sup.list, v8Memory: v8 ? v8.memory.length : 0, v8Status: v8 ? v8.status : '',
        stories, allStoryLen: V10People.data.npcs.find(n => n.id === 'su_wanyue').romance.story.length
      };
    });
    assert(res.youngMeet.ok === false && /成年/.test(res.youngMeet.msg), '未成年玩家不可开启情缘（' + res.youngMeet.msg + '）');
    assert(res.nonRom.ok === false, '不可结缘人物无法进入情缘线');
    assert(res.gift.gifts >= 10 && res.gift.stage === 0 && res.gift.compat === 0 && res.gift.trust === 0 && res.gift.confessOk === false, '连送 12 个月礼物仍停在初遇，不能靠送礼攻略（' + res.gift.gifts + ' 次）');
    assert(res.meetOk && res.v8AfterMeet, '初遇写入 V8Bonds 人物记忆');
    assert(res.wrongAccepted === false && res.probeBlocked === false && res.probe === true, '试探选错会被拒且当月不可重试，选对进入下一阶段');
    assert(res.evDeed === 'sword' && res.journeyOk && res.trustOk && res.stageAfterTrust === 3, '完成专属事件获得事迹凭证，同行后进入信任阶段');
    assert(res.misStage === 4 && res.misLetterKind === 'misunderstand' && res.misTrust === 40, '信任后自动触发误解阶段（信任 45 → 40），并收到心结来信');
    assert(res.reconWrongAccepted === false && res.reconOk === true, '和解选错会掉信任，选对进入和解阶段');
    assert(res.confessEarly.ok === false && /信任/.test(res.confessEarly.msg), '未达择偶条件时告白被拒（' + res.confessEarly.msg + '）');
    assert(res.secludeOk && res.insightGain === 6, '共同闭关提升契合/信任并增加悟性（+6 面板三项合计）');
    assert(res.confessOk && res.confessStage === 6 && res.confessText.indexOf('剑誓告白') >= 0, '满足契合/信任/事迹后告白成功，展示专属告白剧情');
    assert(res.formOk && res.stonesSpent === 300 && res.formStage === 7 && res.red && res.red.stage === '道侣' && res.red.source === 'su_wanyue', '结缘扣除 300 灵石并同步 V9Crew 道侣册');
    assert(res.supAfterForm.power >= 0.05 && res.supAfterForm.list.some(t => t.indexOf('苏挽月') >= 0), '道侣提供真实助战加成（power=' + res.supAfterForm.power + '）');
    assert(res.ldOk && res.hpSpent === 15 && res.bondStageName === '生死相随' && res.bondBroken === false, '生死相随阶段达成并消耗气血 15');
    assert(res.supPower >= 0.06 && res.supList.some(t => t.indexOf('生死道侣') >= 0), '生死相随提供最高档助战与名分');
    assert(res.v8Memory >= 3 && res.allStoryLen === 9, 'V8Bonds 记录多段旧事，专属故事线完整 9 阶段');
  }

  console.log('\n[4] 主动来信、赠宝、共同闭关、吃醋、危难救援、决裂与重逢');
  {
    const res = await page.evaluate(() => {
      const s = __v10prep('v10-letters', { stones: 2000, hp: 100 });
      V10People.meetBond(s, 'bai_qingge');
      V10People.bondProbe(s, 'bai_qingge', 0);
      V10People.resolveEvent(s, 'ev_bai_qingge_1', 0);
      V10People.bondJourney(s, 'bai_qingge');
      const kinds = {};
      let totalLetters = 0, giftApplied = false, responsesOk = 0, secludeApplied = false, dangerApplied = false;
      for(let m = 121; m <= 175; m++){
        s.worldMonths = m;
        V10People.tick(s, m);
        const unread = s.v10People.letters.filter(l => !l.read);
        for(const l of unread){
          kinds[l.kind] = (kinds[l.kind] || 0) + 1;
          totalLetters++;
          const st0 = s.stones;
          const ins0 = __v10insight(s);
          const hp0 = s.hp;
          const cp0 = s.v10People.bonds.bai_qingge.compat;
          const tr0 = s.v10People.bonds.bai_qingge.trust;
          V10People.readLetter(s, l.id);
          if(l.kind === 'gift' && (s.stones > st0 || __v10insight(s) > ins0)) giftApplied = true;
          if(l.kind !== 'cross' && !l.done){
            const rp = V10People.respondLetter(s, l.id, true);
            if(rp.ok){
              responsesOk++;
              if(l.kind === 'seclude' && s.v10People.bonds.bai_qingge.trust > tr0) secludeApplied = true;
              if(l.kind === 'danger' && s.hp < hp0 && s.v10People.bonds.bai_qingge.trust > tr0) dangerApplied = true;
            }
          }
          if(l.kind === 'letter' && s.v10People.bonds.bai_qingge.compat > cp0) responsesOk++;
        }
      }
      // rescue both directions
      const r = __v10prep('v10-rescue', { stones: 2000, hp: 100 });
      V10People.meetBond(r, 'su_wanyue');
      V10People.bondProbe(r, 'su_wanyue', 0);
      V10People.resolveEvent(r, 'ev_su_wanyue_1', 0);
      V10People.bondJourney(r, 'su_wanyue');
      const hpA = r.hp, trustA = r.v10People.bonds.su_wanyue.trust, compatA = r.v10People.bonds.su_wanyue.compat;
      const rescuePlayer = V10People.bondRescue(r, 'su_wanyue');
      const afterPlayerRescue = { hp: r.hp, trust: r.v10People.bonds.su_wanyue.trust, compat: r.v10People.bonds.su_wanyue.compat };
      r.hp = 20;
      const rescueByNpc = V10People.bondRescue(r, 'su_wanyue');
      const afterNpcRescue = { hp: r.hp, trust: r.v10People.bonds.su_wanyue.trust };
      // auto rescue in tick
      const auto = __v10prep('v10-autorescue', { stones: 2000, hp: 20 });
      V10People.meetBond(auto, 'su_wanyue');
      V10People.bondProbe(auto, 'su_wanyue', 0);
      V10People.resolveEvent(auto, 'ev_su_wanyue_1', 0);
      V10People.bondJourney(auto, 'su_wanyue');
      auto.worldMonths = 121; V10People.tick(auto, 121);
      // jealousy + breakup + reunion
      const j = __v10prep('v10-jealous', { stones: 3000, hp: 100 });
      V10People.meetBond(j, 'su_wanyue');
      V10People.meetBond(j, 'luo_hongyi');
      ['su_wanyue', 'luo_hongyi'].forEach(id => {
        const b = j.v10People.bonds[id];
        b.stage = 7; b.compat = 72; b.trust = 72; b.flags.bonded = 1;
      });
      for(let m = 121; m <= 128; m++){ j.worldMonths = m; V10People.tick(j, m); j.v10People.letters.forEach(l => { if(!l.read) V10People.readLetter(j, l.id); }); }
      const jealous0 = j.v10People.bonds.su_wanyue.jealous;
      const stonesSoothe = j.stones;
      const soothe = V10People.bondSoothe(j, 'su_wanyue');
      const jealous1 = j.v10People.bonds.su_wanyue.jealous;
      let brokenAt = 0;
      for(let m = 129; m <= 190 && !brokenAt; m++){
        j.worldMonths = m; V10People.tick(j, m);
        j.v10People.letters.forEach(l => { if(!l.read) V10People.readLetter(j, l.id); });
        if(j.v10People.bonds.su_wanyue.broken) brokenAt = m;
      }
      let reunionLetter = null;
      for(let m = brokenAt + 1; m <= brokenAt + 6 && !reunionLetter; m++){
        j.worldMonths = m; V10People.tick(j, m);
        j.v10People.letters.forEach(l => { if(!l.read && l.kind !== 'reunion') V10People.readLetter(j, l.id); });
        reunionLetter = j.v10People.letters.find(l => l.from === 'su_wanyue' && l.kind === 'reunion' && !l.done) || null;
      }
      let reunionRes = null;
      if(reunionLetter){ reunionRes = V10People.respondLetter(j, reunionLetter.id, true); }
      const afterReunion = { broken: j.v10People.bonds.su_wanyue.broken, stage: j.v10People.bonds.su_wanyue.stage, trust: j.v10People.bonds.su_wanyue.trust };
      // explicit breakup/reunion
      const br = __v10prep('v10-breakup', { stones: 3000 });
      V10People.meetBond(br, 'su_wanyue');
      V10People.bondProbe(br, 'su_wanyue', 0);
      V10People.resolveEvent(br, 'ev_su_wanyue_1', 0);
      V10People.bondJourney(br, 'su_wanyue');
      V10People.bondTrust(br, 'su_wanyue');
      br.worldMonths = 121; V10People.tick(br, 121);
      V10People.bondReconcile(br, 'su_wanyue', 0);
      V10People.bondSeclude(br, 'su_wanyue');
      V10People.bondConfess(br, 'su_wanyue');
      V10People.bondForm(br, 'su_wanyue');
      const breakup = V10People.bondBreakup(br, 'su_wanyue', '理念不合');
      const reunionEarly = V10People.bondReunion(br, 'su_wanyue');
      br.worldMonths = 123; V10People.tick(br, 123);
      const reunion = V10People.bondReunion(br, 'su_wanyue');
      const afterExplicitReunion = { broken: br.v10People.bonds.su_wanyue.broken, stage: br.v10People.bonds.su_wanyue.stage };
      return {
        kinds, totalLetters, giftApplied, responsesOk, secludeApplied, dangerApplied,
        rescuePlayer: rescuePlayer.ok && rescuePlayer.direction === 'player' && r && true,
        rescuePlayerDelta: { hp: afterPlayerRescue.hp - hpA, trust: afterPlayerRescue.trust - trustA, compat: afterPlayerRescue.compat - compatA },
        rescueByNpc: rescueByNpc.ok && rescueByNpc.direction === 'npc', rescueNpcDelta: { hp: afterNpcRescue.hp - 20, trust: afterNpcRescue.trust - afterPlayerRescue.trust },
        autoHp: auto.hp,
        jealous0, sootheOk: soothe.ok, jealousDrop: jealous0 - jealous1, sootheStones: stonesSoothe - j.stones,
        brokenAt, reunionResponded: !!(reunionRes && reunionRes.ok), afterReunion,
        breakupOk: breakup.ok, reunionEarly: { ok: reunionEarly.ok, msg: reunionEarly.msg }, reunionOk: reunion.ok, afterExplicitReunion
      };
    });
    assert(res.totalLetters >= 3 && (res.kinds.gift || 0) >= 1 && Object.keys(res.kinds).length >= 2, 'NPC 主动来信并出现赠宝等多种类型（' + JSON.stringify(res.kinds) + '）');
    assert(res.giftApplied, '拆阅赠宝来信真实获得灵石/悟性');
    assert(res.responsesOk >= 2, '回应来信真实推进情缘（' + res.responsesOk + ' 次）');
    assert(res.secludeApplied || res.dangerApplied, '应邀共同闭关或危难赴援带来真实收益');
    assert(res.rescuePlayer && res.rescuePlayerDelta.hp === -10 && res.rescuePlayerDelta.trust === 12 && res.rescuePlayerDelta.compat === 8, '玩家救援 NPC：气血 -10、信任 +12、契合 +8');
    assert(res.rescueByNpc && res.rescueNpcDelta.hp === 25 && res.rescueNpcDelta.trust === 10, 'NPC 危难救援玩家：气血 +25、信任 +10');
    assert(res.autoHp > 20, '玩家气血过低时月度推进触发道侣自动救援（20 → ' + res.autoHp + '）');
    assert(res.jealous0 > 0 && res.sootheOk && res.jealousDrop === 25 && res.sootheStones === 10, '多位深交触发吃醋，安抚降低 25 点并耗 10 灵石');
    assert(res.brokenAt > 0 && res.reunionResponded && res.afterReunion.broken === 0 && res.afterReunion.stage >= 5, '醋意爆表自动决裂，冷静后收到重逢信并重归于好（第 ' + res.brokenAt + ' 月决裂）');
    assert(res.breakupOk && res.reunionEarly.ok === false && res.reunionOk && res.afterExplicitReunion.broken === 0 && res.afterExplicitReunion.stage === 5, '决裂有冷静期，重逢后回到和解阶段');
  }

  console.log('\n[5] 修仙家族：立族、祖地、家规、血脉继承、变异、培养、内争、联姻与传代');
  {
    const res = await page.evaluate(() => {
      const s = __v10prep('v10-family', { stones: 7000, realm: 3, rootId: 'heaven' });
      V10People.meetBond(s, 'su_wanyue');
      Object.assign(s.v10People.bonds.su_wanyue, { stage: 7, compat: 75, trust: 75 });
      s.v10People.bonds.su_wanyue.flags.bonded = 1;
      const under = JSON.parse(JSON.stringify(s));
      under.ageMonths = 17 * 12;
      const foundUnder = V10People.foundFamily(under, '苏氏', 'qiudao');
      const poor = JSON.parse(JSON.stringify(s));
      poor.stones = 100;
      const foundPoor = V10People.foundFamily(poor, '苏氏', 'qiudao');
      const found = V10People.foundFamily(s, '苏氏', 'zhongnuo');
      const st0 = V10People.familyStatus(s);
      const up = V10People.upgradeLand(s);
      const rule = V10People.setFamilyRule(s, 'qiudao');
      const st1 = V10People.familyStatus(s);
      const c1 = V10People.tryChild(s, 'su_wanyue');
      const c1dup = V10People.tryChild(s, 'su_wanyue');
      s.worldMonths = 121; V10People.tick(s, 121);
      const c2 = V10People.tryChild(s, 'su_wanyue');
      s.worldMonths = 122; V10People.tick(s, 122);
      const c3 = V10People.tryChild(s, 'su_wanyue');
      const gen2Count = s.v10People.family.members.filter(m => m.gen === 2).length;
      const child1 = c1.child;
      const inheritOk = !!child1 && !!child1.bloodline && !!child1.talent && !!child1.constitution && Array.isArray(child1.personality) && child1.personality.length >= 1 && child1.gen === 2 && child1.parents.indexOf('m_head') >= 0 && child1.parents.indexOf('m_sp_su_wanyue') >= 0;
      const inheritFromParents = child1 && (child1.bloodline === '凡尘血脉' || child1.bloodline === '太阴剑脉' || child1.mutation === 1);
      // mutation search across deterministic seeds
      let mutated = null;
      for(let k = 0; k < 16 && !mutated; k++){
        const ms = __v10prep('v10-mut-' + k, { stones: 3000, realm: 2 });
        V10People.meetBond(ms, 'su_wanyue');
        Object.assign(ms.v10People.bonds.su_wanyue, { stage: 7, compat: 70, trust: 70 });
        ms.v10People.bonds.su_wanyue.flags.bonded = 1;
        V10People.foundFamily(ms, '林氏', 'qiudao');
        for(let i = 0; i < 4 && !mutated; i++){
          ms.worldMonths = 120 + i;
          const r = V10People.tryChild(ms, 'su_wanyue');
          if(r.ok && r.mutation) mutated = r.child;
        }
      }
      // raise child1 to adult
      const power0 = child1.power, realm0 = child1.realm;
      let raiseOk = 0;
      for(let i = 0; i < 36; i++){
        s.worldMonths = 130 + i;
        const rr = V10People.raiseChild(s, child1.id, i % 4 === 0 ? '读书' : '修炼');
        if(rr.ok) raiseOk++;
      }
      const adult = { ageMonths: child1.ageMonths, role: child1.role, powerUp: child1.power > power0, realmUp: child1.realm > realm0 };
      const heirBad = V10People.setHeir(s, 'm_sp_su_wanyue');
      const heir = V10People.setHeir(s, child1.id);
      for(let i = 0; i < 7; i++){
        s.worldMonths = 170 + i;
        V10People.allocateResource(s, child1.id, i % 2 ? 'pill' : 'stones');
      }
      const tensionBefore = s.v10People.family.tension;
      s.worldMonths = 180; V10People.tick(s, 180);
      const stPending = V10People.familyStatus(s);
      const struggle = V10People.resolveStruggle(s, 0);
      const prestigeBeforeMarry = s.v10People.family.prestige;
      const marry = V10People.arrangeMarriage(s, child1.id);
      const stMarry = V10People.familyStatus(s);
      const tree = V10People.familyTree(s);
      const beforeNext = { gen: s.v10People.family.gen, head: s.v10People.family.head };
      const next = V10People.nextGeneration(s);
      const stNext = V10People.familyStatus(s);
      const oldHead = s.v10People.family.members.find(m => m.id === 'm_head');
      s.worldMonths = 260;
      const gen3 = V10People.tryChild(s);
      const treeAfter = V10People.familyTree(s);
      return {
        foundUnder: { ok: foundUnder.ok, msg: foundUnder.msg }, foundPoor: { ok: foundPoor.ok },
        found: { ok: found.ok, stonesSpent: 7000 - s.stones },
        st0: { founded: st0.founded, tier: st0.tier, land: st0.land, members: st0.members, spouseBlood: (s.v10People.family.members.find(m => m.id === 'm_sp_su_wanyue') || {}).bloodline },
        up: { ok: up.ok, land: s.v10People.family.land }, rule: { ok: rule.ok, rules: s.v10People.family.rules.slice() },
        st1: { tier: st1.tier, income: st1.income, ruleName: st1.ruleName },
        children: { c1: c1.ok, c1dup: c1dup.ok, c2: c2.ok, c3: c3.ok, count: gen2Count },
        inheritOk, inheritFromParents, mutated: mutated ? { name: mutated.name, bloodline: mutated.bloodline, talent: mutated.talent, constitution: mutated.constitution, mutation: mutated.mutation } : null,
        raise: { ok: raiseOk, adult }, heirBad: { ok: heirBad.ok, msg: heirBad.msg }, heir: { ok: heir.ok, msg: heir.msg },
        tensionBefore, pending: stPending.pendingStruggle, struggle: { ok: struggle.ok, tension: struggle.tension }, prestigeAfterStruggle: s.v10People.family.prestige,
        marry: { ok: marry.ok, prestigeGain: marry.prestigeGain, alliances: stMarry.alliances, spouse: child1.spouse },
        tree: { gens: tree.gens.length, head: tree.headId, hasMemberFields: tree.gens[0].members.every(m => m.bloodline && m.talent && m.constitution) },
        next: { ok: next.ok, gen: next.gen, head: next.head }, oldHeadRole: oldHead ? oldHead.role : '', gen3: { ok: gen3.ok, gen: gen3.child && gen3.child.gen, parents: gen3.child && gen3.child.parents.slice(), msg: gen3.msg }, child1Id: child1.id,
        finalTier: stNext.tier, finalGen: stNext.gen, finalHead: stNext.head, treeGens: treeAfter.gens.length,
        stTierAfter: stMarry.tier
      };
    });
    assert(res.foundUnder.ok === false && res.foundPoor.ok === false, '未成年或灵石不足不可立族');
    assert(res.found.ok && res.st0.founded && res.st0.tier === '寒门' && res.st0.land === 1 && res.st0.members === 2 && res.st0.spouseBlood === '太阴剑脉', '立族成功：祖地 Lv.1、道侣入谱并带入其血脉');
    assert(res.up.ok && res.up.land === 2 && res.rule.ok && res.rule.rules[0] === 'qiudao' && res.st1.ruleName === '求道' && res.st1.income > 0, '扩建祖地与改立家规生效，岁入可计算');
    assert(res.children.c1 && res.children.c1dup === false && res.children.c2 && res.children.c3 && res.children.count === 3, '可生养多名后代，同月有冷却');
    assert(res.inheritOk && res.inheritFromParents, '后代继承父母血脉/天赋/体质/性格与辈分');
    assert(res.mutated && res.mutated.mutation === 1, '后代可能出现血脉或体质变异（' + JSON.stringify(res.mutated) + '）');
    assert(res.raise.ok === 36 && res.raise.adult.ageMonths >= 216 && res.raise.adult.role === '成年族人' && res.raise.adult.powerUp && res.raise.adult.realmUp, '培养后代 36 次后成年，修为与境界提升');
    assert(res.heirBad.ok === false && res.heir.ok, '继承人只能从成年后辈中选定');
    assert(res.tensionBefore >= 40 && res.pending === true && res.struggle.ok && res.struggle.tension < res.tensionBefore, '资源分配积累矛盾触发家族内争，家主裁断后内争下降');
    assert(res.marry.ok && res.marry.alliances === 1 && res.marry.spouse && res.marry.spouse.indexOf('m_in_') === 0, '族人与外人联姻形成盟友并记入家族');
    assert(res.tree.gens >= 2 && res.tree.hasMemberFields, '可视化家族树数据包含世代与血脉/天赋/体质字段');
    assert(res.next.ok && res.next.gen === 2 && res.oldHeadRole === '太上家主', '传位给继承人后进入第 2 代，老家主退居太上家主');
    assert(res.gen3.ok && res.gen3.gen === 3 && res.gen3.parents.indexOf(res.child1Id) >= 0, '新家主与联姻配偶可继续生养第 3 代');
    assert(res.finalTier !== '寒门' && res.treeGens >= 3, '家族由寒门晋升（' + res.finalTier + '），家族树呈现 3 代传承');
  }

  console.log('\n[6] 师徒传承与兄弟情义：考验、出师、衣钵、护师、反目与出生入死');
  {
    const res = await page.evaluate(() => {
      const s = __v10prep('v10-master', { stones: 3000, realm: 5, layer: 2 });
      V10People.meetNpc(s, 'a_man');
      const cands = V10People.masterCandidates(s);
      const hasCand = cands.some(c => c.id === 'a_man');
      const trial = V10People.masterTrial(s, 'a_man');
      const vals = V10People.data.npcs.find(n => n.id === 'a_man').values;
      let wrongIdx = -1, rightIdx = -1;
      trial.options.forEach((o, i) => {
        const match = vals.some(v => o.t.indexOf('为' + v + '：') === 0);
        if(match && rightIdx < 0) rightIdx = i;
        if(!match && wrongIdx < 0) wrongIdx = i;
      });
      const stones0 = s.stones;
      const fail = V10People.resolveTrial(s, 'a_man', wrongIdx);
      const stonesAfterFail = s.stones;
      const pass = V10People.resolveTrial(s, 'a_man', rightIdx);
      const stonesAfterPass = s.stones;
      const d = pass.disciple;
      const discipleInit = { id:d.id, name:d.name, stage:d.stage, power:d.power };
      const crewDisc = s.v9Crew && s.v9Crew.disciples ? s.v9Crew.disciples.find(x => x.sourceV10Id === d.id) : null;
      const v8Teacher = s.v8Bonds && s.v8Bonds.people && s.v8Bonds.people.v10_a_man;
      const power0 = d.power;
      s.worldMonths = 121;
      const tr1 = V10People.trainDisciple(s, d.id, '实战');
      const stageAfterTrain = d.stage;
      const trainPower = tr1.disciple ? tr1.disciple.power : 0;
      const stonesBeforeGrad = s.stones;
      const grad = V10People.graduateDisciple(s, d.id);
      const gradStage = grad.disciple ? grad.disciple.stage : '';
      const gradStones = s.stones;
      const ins0 = __v10insight(s);
      const mantle = V10People.inheritMantle(s, d.id);
      const afterMantle = { mantle: s.v10People.master.mantle, flag: d.mantle, power: d.power, loyalty: d.loyalty, insightGain: __v10insight(s) - ins0 };

      // strong disciple protects low-realm player
      const p = __v10prep('v10-protect', { stones: 3000, realm: 0, layer: 1, hp: 100 });
      V10People.meetNpc(p, 'a_man');
      const trP = V10People.masterTrial(p, 'a_man');
      let rightP = 0;
      trP.options.forEach((o, i) => { if(vals.some(v => o.t.indexOf('为' + v + '：') === 0)) rightP = i; });
      const passP = V10People.resolveTrial(p, 'a_man', rightP);
      const dP = passP.disciple;
      p.worldMonths = 121; V10People.trainDisciple(p, dP.id, '实战');
      p.worldMonths = 122; V10People.trainDisciple(p, dP.id, '实战');
      const stronger = dP.power > V10People.playerPower(p) && dP.stage === '出师';
      const supP = V10People.support(p);
      p.hp = 20; p.worldMonths = 123;
      const tickChanged = V10People.tick(p, 123);
      const protectedRes = { hp: p.hp, strong: stronger, power: dP.power, playerPower: V10People.playerPower(p), sup: supP, tickChanged, hist: p.v10People.master.history.slice(-4).map(h => h.tag) };
      const fallout = V10People.discipleFallout(p, dP.id);
      const rivalAfterFallout = V10People.rivalList(p).map(r => r.npcId);
      const falloutStage = dP.stage;
      const reconcile = V10People.reconcileDisciple(p, dP.id);
      const afterReconcile = { stage: dP.stage, rivals: V10People.rivalList(p).length };

      // brotherhood
      const b = __v10prep('v10-brother', { stones: 2000, realm: 3, hp: 100 });
      V10People.meetNpc(b, 'tie_shan');
      V10People.meetNpc(b, 'a_man');
      const swearYoung = V10People.swearBrother(b, 'a_man');
      const swear = V10People.swearBrother(b, 'tie_shan');
      const stonesAfterSwear = b.stones;
      const feast = V10People.brotherFeast(b, 'tie_shan');
      const loyaltyAfterFeast = b.v10People.brothers[0].loyalty;
      const insB0 = __v10insight(b);
      const bt = V10People.brotherTrial(b, 'tie_shan');
      const afterTrial = { oath: b.v10People.brothers[0].oath, loyalty: b.v10People.brothers[0].loyalty, insightGain: __v10insight(b) - insB0 };
      const supB = V10People.support(b);
      b.hp = 25;
      b.v10People.brothers[0].trialAt = 120 - 5;
      b.worldMonths = 121;
      V10People.tick(b, 121);
      return {
        hasCand, trialQ: trial.question, fail: { ok: fail.ok, msg: fail.msg }, stonesAfterFail,
        pass: { ok: pass.ok, text: pass.text }, stonesSpent: stones0 - stonesAfterPass,
        disciple: discipleInit,
        crewSynced: !!crewDisc, v8Teacher: !!v8Teacher,
        train: { ok: tr1.ok, power0, power1: trainPower, stage: stageAfterTrain, strong: tr1.strong },
        grad: { ok: grad.ok, stage: gradStage, stonesGain: gradStones - stonesBeforeGrad },
        mantle: { ok: mantle.ok, after: afterMantle },
        protectedRes, fallout: { ok: fallout.ok, stage: falloutStage, rivalAfterFallout }, reconcile: { ok: reconcile.ok, after: afterReconcile },
        brother: {
          swearYoung: { ok: swearYoung.ok, msg: swearYoung.msg }, swear: { ok: swear.ok, cost: 2000 - stonesAfterSwear },
          feast: { ok: feast.ok, loyalty: loyaltyAfterFeast }, trial: { ok: bt.ok, after: afterTrial },
          sup: supB, hpAfterTick: b.hp, hist: b.v10People.history.slice(-4).map(h => h.tag)
        }
      };
    });
    assert(res.hasCand && res.trialQ.indexOf('求道') >= 0, '拜师候选与考验问题生成');
    assert(res.fail.ok === false && res.stonesAfterFail === 3000, '答错拜师考验被拒且不扣灵石');
    assert(res.pass.ok && res.stonesSpent === 50 && res.disciple.stage === '入门' && res.crewSynced && res.v8Teacher, '答对拜师成功，扣除拜师礼并同步 V9Crew / V8Bonds');
    assert(res.train.ok && res.train.power1 > res.train.power0 && res.train.stage === '成长', '指点弟子提升修为，弟子进入成长阶段');
    assert(res.grad.ok && res.grad.stage === '出师' && res.grad.stonesGain === 60, '弟子成长后可正式出师，回馈谢师礼 60 灵石');
    assert(res.mantle.ok && res.mantle.after.mantle === res.disciple.id && res.mantle.after.flag === 1 && res.mantle.after.insightGain === 9 && res.mantle.after.loyalty >= 70, '衣钵继承：指定传人、战力与悟性提升');
    assert(res.protectedRes.strong && res.protectedRes.hp > 20 && res.protectedRes.hist.indexOf('护师') >= 0, '弟子实力超过玩家，玩家落难时反过来护师（气血 20 → ' + res.protectedRes.hp + '）');
    assert(res.protectedRes.sup.power > 0 && res.protectedRes.sup.list.some(t => t.indexOf('高徒') >= 0), '高徒提供额外助战加成');
    assert(res.fallout.ok && res.fallout.stage === '反目' && res.fallout.rivalAfterFallout.indexOf('a_man') >= 0 && res.reconcile.ok && res.reconcile.after.stage === '成长' && res.reconcile.after.rivals === 0, '师徒可反目成仇，也可备礼和解');
    assert(res.brother.swearYoung.ok === false && res.brother.swear.ok && res.brother.swear.cost === 50, '未成年不可结拜，成年后可焚香结拜（50 灵石）', res.brother);
    assert(res.brother.feast.ok && res.brother.feast.loyalty === 80 && res.brother.trial.ok && res.brother.trial.after.oath === 1 && res.brother.trial.after.insightGain === 6, '设宴增忠诚，出生入死结为生死兄弟');
    assert(res.brother.sup.list.some(t => t.indexOf('生死兄弟') >= 0) && res.brother.hpAfterTick > 25 && res.brother.hist.indexOf('兄弟驰援') >= 0, '生死兄弟在玩家危难时驰援（气血 25 → ' + res.brother.hpAfterTick + '）');
  }

  console.log('\n[7] 宿敌针对与跨世情缘');
  {
    const res = await page.evaluate(() => {
      const s = __v10prep('v10-rivals', { stones: 2000, hp: 100, realm: 0 });
      const add = V10People.addRival(s, 'yan_luocha', '夺宝之仇');
      const v8Rival = s.v8Bonds && s.v8Bonds.people && s.v8Bonds.people.v10_yan_luocha;
      const def1 = V10People.recordDefeat(s, 'yan_luocha', '败于你手');
      const r1 = V10People.rivalList(s)[0];
      const scheme0 = s.stones;
      const scheme = V10People.rivalScheme(s, 'yan_luocha');
      const scheme2 = V10People.rivalScheme(s, 'yan_luocha');
      const rAfter = V10People.rivalList(s)[0];

      const A = __v10prep('v10-rival-growth', { stones: 1000 });
      V10People.addRival(A, 'yan_luocha', '旧怨');
      const B = __v10prep('v10-rival-growth', { stones: 1000 });
      V10People.addRival(B, 'yan_luocha', '旧怨');
      V10People.recordDefeat(B, 'yan_luocha', '败');
      V10People.recordDefeat(B, 'yan_luocha', '败');
      V10People.recordDefeat(B, 'yan_luocha', '败');
      const pA0 = V10People.rivalList(A)[0].power, pB0 = V10People.rivalList(B)[0].power;
      for(let m = 121; m <= 128; m++){
        A.worldMonths = m; B.worldMonths = m;
        V10People.tick(A, m); V10People.tick(B, m);
      }
      const pA1 = V10People.rivalList(A)[0].power, pB1 = V10People.rivalList(B)[0].power;

      // rival alliance
      const C = __v10prep('v10-rival-ally', { stones: 3000, hp: 100 });
      V10People.addRival(C, 'yan_luocha', '旧怨');
      V10People.addRival(C, 'chi_lian', '旧怨');
      let allyResult = null;
      for(let m = 120; m <= 150 && !allyResult; m++){
        C.worldMonths = m;
        const rr = V10People.rivalScheme(C, 'yan_luocha');
        if(rr.ok && rr.kind === 'ally') allyResult = rr;
      }
      const allied = V10People.rivalList(C).map(r => ({ id: r.npcId, allied: r.allied }));

      // duel lose / win
      const L = __v10prep('v10-duel-lose', { realm: 0, hp: 100 });
      V10People.addRival(L, 'yan_luocha', '旧怨');
      const lose = V10People.rivalDuel(L, 'yan_luocha', 'force');
      const W = __v10prep('v10-duel-win', { realm: 8, permaAtk: 100, hp: 100, stones: 1000 });
      V10People.addRival(W, 'yan_luocha', '旧怨');
      const stonesW = W.stones;
      const win = V10People.rivalDuel(W, 'yan_luocha', 'force');
      const rivalW = V10People.rivalList(W)[0];

      // talk & layout
      const T = __v10prep('v10-rival-talk', { stones: 1000 });
      V10People.addRival(T, 'yan_luocha', '旧怨');
      const talk = V10People.confrontRival(T, 'yan_luocha', 'talk');
      const L2 = __v10prep('v10-rival-layout', { stones: 1000 });
      V10People.addRival(L2, 'yan_luocha', '旧怨');
      const pL0 = V10People.rivalList(L2)[0].power;
      const layout = V10People.confrontRival(L2, 'yan_luocha', 'scheme');
      const pL1 = V10People.rivalList(L2)[0].power;

      // cross life
      const X = __v10prep('v10-cross', { age: 24, stones: 1000 });
      const list1 = V10People.crossList(X);
      const life1Avail = list1.filter(c => c.status === '可遇').length;
      const adv = V10People.advanceLife(X);
      const list2 = V10People.crossList(X);
      const avail = list2.filter(c => c.status === '可遇');
      const diffOk = avail.every(c => c.past.name !== c.present.name && c.past.role !== c.present.role);
      const pick = avail[0];
      const trig = V10People.triggerCross(X, pick.id);
      const stonesBeforeCross = X.stones;
      let last = null;
      for(let i = 0; i < 3; i++){ last = V10People.advanceCross(X, pick.id, 0); }
      const doneState = V10People.crossList(X).find(c => c.id === pick.id);
      const reinc = __v10prep('v10-reinc', { reinc: 1, age: 24 });
      const reincAvail = V10People.crossList(reinc).filter(c => c.status === '可遇').length;
      const reincLife = reinc.v10People.cross.lifeNo;
      const Y = __v10prep('v10-cross-next', { age: 24 });
      V10People.advanceLife(Y);
      Y.reincarnations = 1;
      Y.worldMonths = 121;
      V10People.tick(Y, 121);
      const afterReincTick = Y.v10People.cross.lifeNo;
      const young = __v10prep('v10-cross-young', { age: 17 });
      V10People.advanceLife(young);
      const youngPick = V10People.crossList(young).find(c => c.status === '可遇');
      const youngTrigger = V10People.triggerCross(young, youngPick ? youngPick.id : 'cross_sword');
      return {
        add: add.ok, v8Grudge: v8Rival ? v8Rival.grudges : 0, defeats: def1.rival.defeats, r1: { grudge: r1.grudge, status: r1.status },
        scheme: { ok: scheme.ok, kind: scheme.kind, losses: scheme.losses, stonesDrop: scheme0 - s.stones, hp: s.hp, schemes: rAfter.schemes, secondOk: scheme2.ok },
        growth: { A: pA1 - pA0, B: pB1 - pB0 },
        ally: { got: !!allyResult, allied },
        lose: { ok: lose.ok, won: lose.won, hp: L.hp }, win: { ok: win.ok, won: win.won, stonesGain: W.stones - stonesW, defeats: rivalW.defeats },
        talk: { ok: talk.ok, resolved: talk.resolved, rivals: V10People.rivalList(T).length },
        layout: { ok: layout.ok, powerDrop: pL0 - pL1 },
        cross: {
          count: list1.length, life1Avail, advOk: adv.ok, availCount: avail.length, diffOk,
          trigOk: trig.ok, last: last && { ok: last.ok, done: last.done, ending: last.ending, reward: last.reward },
          status: doneState.status, ending: doneState.ending, stonesGain: X.stones - stonesBeforeCross,
          reincLife, reincAvail, afterReincTick, youngBlocked: youngTrigger.ok === false
        }
      };
    });
    assert(res.add && res.v8Grudge >= 1 && res.defeats === 1 && res.r1.grudge >= 40 && res.r1.status === '卧薪尝胆', '结怨写入 V8Bonds 仇怨，失败被宿敌牢记（恨意 40、卧薪尝胆）');
    assert(res.scheme.ok && res.scheme.losses.length === 1 && res.scheme.secondOk === false && res.scheme.schemes === 1, '宿敌会主动出手抢夺机缘/伏击，并有冷却');
    assert(res.growth.B > res.growth.A + 3, '宿敌记住失败后针对玩家更快修炼（败 3 次增长 ' + res.growth.B.toFixed(1) + ' vs 败 0 次 ' + res.growth.A.toFixed(1) + '）');
    assert(res.ally.got && res.ally.allied.some(r => r.allied.length > 0), '宿敌会联合其他仇家');
    assert(res.lose.ok && res.lose.won === false && res.lose.hp === 80, '决斗失败会受伤');
    assert(res.win.ok && res.win.won === true && res.win.stonesGain > 0 && res.win.defeats === 1, '实力足够可击败宿敌并缴获战利品');
    assert(res.talk.ok && res.talk.resolved && res.talk.rivals === 0, '备礼谈判可化解旧怨');
    assert(res.layout.ok && res.layout.powerDrop === 6, '暗中布局削弱宿敌 6 点战力');
    assert(res.cross.count === 12 && res.cross.life1Avail === 0 && res.cross.advOk && res.cross.availCount >= 3 && res.cross.diffOk, '第一世无跨世因果；进入下一世后至少 3 位前世故人以不同身份现身');
    assert(res.cross.trigOk && res.cross.last && res.cross.last.done && res.cross.last.ending && res.cross.status === '圆满' && res.cross.stonesGain > 0, '跨世故事三幕推进至结局并发放真实奖励（' + (res.cross.ending || '') + '）');
    assert(res.cross.reincLife === 2 && res.cross.reincAvail >= 3 && res.cross.afterReincTick >= 3, '游戏轮回（reincarnations 变化）会自动开启下一世情缘');
    assert(res.cross.youngBlocked, '未成年不可续写跨世情缘');
  }

  console.log('\n[8] 面板交互、V9Crew 回归兼容与 0 pageerror');
  {
    await page.evaluate(() => {
      state.created = true; state.worldSeed = 'v10-ui'; state.worldMonths = 120; state.ageMonths = 24 * 12;
      state.stones = 4000; state.hp = 100; state.realm = 2; state.layer = 2; state.name = '界面测试';
      delete state.v10People; delete state.v9Crew; delete state.v8Bonds;
      V10People.ensure(state);
      V10People.openPanel();
    });
    await page.waitForTimeout(250);
    const ui1 = await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="people"]');
      return { exists: !!body, txt: body ? body.textContent : '', tabs: body ? body.querySelectorAll('[data-v10p="tab"]').length : 0, meetRandom: !!(body && body.querySelector('[data-v10p="meetRandom"]')) };
    });
    assert(ui1.exists && ui1.tabs === 6 && ui1.meetRandom && ui1.txt.indexOf('人物生态') >= 0 && ui1.txt.indexOf('人物志') >= 0, '人物生态面板可打开，含 6 个分页与偶遇入口');
    await page.click('#modalRoot [data-v10p="meetRandom"]');
    await page.waitForTimeout(250);
    const knownAfter = await page.evaluate(() => Object.keys(state.v10People.known).length);
    assert(knownAfter === 1, '点击「红尘偶遇一人」真实结识人物（已知 ' + knownAfter + '）');

    await page.click('#modalRoot [data-v10p="tab"][data-tab="bonds"]');
    await page.waitForTimeout(200);
    await page.evaluate(() => { const d = document.querySelector('#modalRoot details.v10-form'); if(d) d.open = true; });
    await page.waitForTimeout(120);
    const firstMeet = page.locator('#modalRoot [data-v10p="meetBond"]').first();
    await firstMeet.click();
    await page.waitForTimeout(250);
    const bondAfterMeet = await page.evaluate(() => {
      const ids = Object.keys(state.v10People.bonds);
      const id = ids[0];
      const def = V10People.data.npcs.find(n => n.id === id);
      return { id, count: ids.length, correct: def && def.romance ? def.romance.probe.options.find(o => o[1] === 1)[0] : '' };
    });
    assert(bondAfterMeet.count === 1, '情缘页点击初遇真实建立情缘（' + bondAfterMeet.id + '）');
    const probeBtn = page.locator('#modalRoot [data-v10p="probe"]', { hasText: bondAfterMeet.correct }).first();
    await probeBtn.click();
    await page.waitForTimeout(250);
    const probeState = await page.evaluate(id => {
      const b = state.v10People.bonds[id];
      return { stage: b.stage, compat: b.compat, trust: b.trust };
    }, bondAfterMeet.id);
    assert(probeState.stage === 1 && probeState.compat === 18 && probeState.trust === 10, '点击正确试探选项进入试探通过状态（契合 18 / 信任 10）');

    await page.click('#modalRoot [data-v10p="tab"][data-tab="family"]');
    await page.waitForTimeout(200);
    await page.fill('#v10FamilyName', '界面苏氏');
    await page.selectOption('#v10FamilyRule', 'qiudao');
    await page.click('#modalRoot [data-v10p="foundFamily"]');
    await page.waitForTimeout(250);
    const famUi = await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="people"]');
      return { founded: state.v10People.family.founded, name: state.v10People.family.name, txt: body ? body.textContent : '', tree: !!(body && body.querySelector('.v10-tree')) };
    });
    assert(famUi.founded === 1 && famUi.name === '界面苏氏' && famUi.tree && famUi.txt.indexOf('家族树') >= 0, '家族页填写族名与家规后立族，渲染可视化家族树');

    await page.click('#modalRoot [data-v10p="tab"][data-tab="master"]');
    await page.waitForTimeout(200);
    const masterTxt = await page.evaluate(() => (document.querySelector('#modalRoot .modal-body[data-v10panel="people"]') || {}).textContent || '');
    assert(masterTxt.indexOf('门下弟子') >= 0 && masterTxt.indexOf('结拜兄弟') >= 0, '师徒兄弟页包含弟子与结义模块');
    await page.click('#modalRoot [data-v10p="tab"][data-tab="rivals"]');
    await page.waitForTimeout(200);
    const rivalTxt = await page.evaluate(() => (document.querySelector('#modalRoot .modal-body[data-v10panel="people"]') || {}).textContent || '');
    assert(rivalTxt.indexOf('宿敌录') >= 0, '宿敌页渲染宿敌录');
    await page.click('#modalRoot [data-v10p="tab"][data-tab="cross"]');
    await page.waitForTimeout(200);
    await page.click('#modalRoot [data-v10p="nextLife"]');
    await page.waitForTimeout(250);
    const crossUi = await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="people"]');
      return { lifeNo: state.v10People.cross.lifeNo, avail: V10People.crossList(state).filter(c => c.status === '可遇').length, hasTrigger: !!(body && body.querySelector('[data-v10p="triggerCross"]')) };
    });
    assert(crossUi.lifeNo === 2 && crossUi.avail >= 3 && crossUi.hasTrigger, '跨世页可推演下一世并出现应缘按钮');

    await page.evaluate(() => { V9Crew.openPanel(); });
    await page.waitForTimeout(220);
    const crewEntry = await page.evaluate(() => !!document.querySelector('#modalRoot [data-v10open]'));
    assert(crewEntry, 'V9Crew 班底面板出现「人物生态」入口');
    await page.click('#modalRoot [data-v10open]');
    await page.waitForTimeout(250);
    const openedFromCrew = await page.evaluate(() => !!document.querySelector('#modalRoot .modal-body[data-v10panel="people"]'));
    assert(openedFromCrew, '从班底面板点击可进入人物生态面板');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(120);

    const reg = await page.evaluate(() => {
      const s = __v10prep('v9-reg', { stones: 5000, realm: 5, layer: 2 });
      delete s.v10People; delete s.v9Crew; delete s.v8Bonds;
      const c = V9Crew.ensure(s);
      const cands = V9Crew.candidates(s);
      const rec = V9Crew.recruit(s, cands[0].id);
      const total = c.reds.length + c.followers.length + c.disciples.length;
      const t1 = V9Crew.tick(s, 121);
      const v10Ticked = !!(s.v10People && s.v10People.lastTick === 121);
      const t2 = V9Crew.tick(s, 121);
      const html = V9Crew.panelHtml(s);
      const s2 = __v10prep('v9-confess', { stones: 5000, age: 24 });
      delete s2.v9Crew; delete s2.v10People; delete s2.v8Bonds;
      const c2 = V9Crew.ensure(s2);
      c2.reds.push({ id: 'red_t', name: '苏挽月', archetype: '剑仙', favor: 75, stage: '倾心', alive: true, giftAt: 0, talkAt: 0, trouble: '', memory: [] });
      const cf = V9Crew.confess(s2, 'red_t');
      const vb = s2.v10People && s2.v10People.bonds.su_wanyue;
      const trustBefore = vb ? vb.trust : 0;
      c2.reds[0].talkAt = 0;
      const talk = V9Crew.talk(s2, 'red_t');
      const trustAfter = vb ? vb.trust : 0;
      const sup = V9Crew.support(s2);
      return {
        cands: cands.length, recOk: rec.ok, total, t1, v10Ticked, t2, htmlHasRed: html.indexOf('红颜知己') >= 0, htmlHasV10: html.indexOf('data-v10open') >= 0,
        cfOk: cf.ok, cfStage: c2.reds[0].stage, v10Stage: vb ? vb.stage : 0, talkOk: talk.ok, trustUp: trustAfter > trustBefore, supPower: sup.power, supList: sup.list
      };
    });
    assert(reg.cands === 3 && reg.recOk && reg.total === 1 && reg.v10Ticked && reg.t2 === 0, '新版 V9Crew 原有招揽与月度幂等逻辑正常，并联动 V10 tick');
    assert(reg.htmlHasRed && reg.htmlHasV10, 'V9Crew 面板保留红颜卡片并追加 V10 入口');
    assert(reg.cfOk && reg.cfStage === '道侣' && reg.v10Stage >= 7, 'V9Crew 结为道侣会同步 V10 情缘至结缘阶段');
    assert(reg.talkOk && reg.trustUp && reg.supPower > 0 && reg.supList.some(t => t.indexOf('苏挽月') >= 0), 'V9Crew 对谈回流 V10 信任，V9Crew.support 合并情缘助战');
  }

  console.log('\n[9] 长程 600 月模拟：存档规模、上限与自主生态');
  {
    const res = await page.evaluate(() => {
      const s = __v10prep('long-600', { month: 1, stones: 5000, hp: 100, realm: 3, layer: 1 });
      V10People.meetBond(s, 'su_wanyue');
      for(let m = 1; m <= 600; m++){ s.worldMonths = m; V10People.tick(s, m); }
      const x = s.v10People;
      const npcs = Object.values(x.npcs);
      const tags = {};
      x.history.forEach(h => { tags[h.tag] = (tags[h.tag] || 0) + 1; });
      return {
        size: JSON.stringify(x).length, history: x.history.length, maxNpcHist: Math.max(0, ...npcs.map(d => (d.history || []).length)),
        npcHistSum: npcs.reduce((a, d) => a + (d.history || []).length, 0), dead: npcs.filter(d => d.alive === 0).length,
        letters: x.letters.length, known: Object.keys(x.known).length, eventsDone: Object.keys(x.eventsDone).length,
        lastTick: x.lastTick, pure: JSON.stringify(JSON.parse(JSON.stringify(x))) === JSON.stringify(x), tags
      };
    });
    assert(res.lastTick === 600 && res.pure && res.size < 120000, '600 月后状态完整、纯 JSON 且体积受控（' + res.size + ' 字节）');
    assert(res.history <= 80 && res.maxNpcHist <= 6 && res.npcHistSum <= 66 * 6, '全局历史 ≤80、单 NPC 经历 ≤6（全局 ' + res.history + ' / 合计 ' + res.npcHistSum + '）');
    assert(res.dead >= 1 && (res.tags['争斗'] || 0) + (res.tags['寻宝'] || 0) + (res.tags['叛逃'] || 0) + (res.tags['结盟'] || 0) > 0, '玩家不参与时 NPC 仍自行争斗/寻宝/叛逃/结盟并有人离世（离世 ' + res.dead + ' 人）');
  }

  assert(errors.length === 0, 'v10People 测试 0 pageerror', errors.slice(0, 4));
} finally {
  await game.close();
}

finish();
