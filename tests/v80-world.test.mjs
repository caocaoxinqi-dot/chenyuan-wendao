import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V80World');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  await page.evaluate(() => {
    window.num = window.num || function(v, d) { const n = Number(v); return Number.isFinite(n) ? n : (d === undefined ? 0 : d); };
    window.arr = window.arr || function(v) { return Array.isArray(v) ? v : []; };
    window.__v80Base = JSON.parse(JSON.stringify(state));
    window.__v80Prep = function(seed, rich) {
      const s = JSON.parse(JSON.stringify(window.__v80Base));
      s.created = true;
      s.mortalV4 = true;
      s.worldSeed = seed || 'v80-seed';
      s.v6Life = Object.assign({}, s.v6Life || {}, { seed: seed || 'v80-seed' });
      s.worldMonths = 120;
      s.ageMonths = 360;
      s.realm = 8;
      s.layer = 3;
      s.hp = 100;
      s.heartDemon = 6;
      s.stones = 1200;
      s.lifespanBonusYears = 0;
      s.reincarnations = 1;
      s.karma = Object.assign({}, s.karma || {}, { insight: 60, good: 5 });
      s.insight = 60;
      s.bag = Object.assign({}, s.bag || {}, { lingcao: 12, xuelian: 6, chixue: 4, puti: 4, herb: 8, healPill: 2, pojiePill: 1, yanshouPill: 2 });
      s.flags = Object.assign({}, s.flags || {}, { metLin: true, goodDeeds: 5 });
      s.titles = ['一剑问心'];
      s.sect = 'qingming';
      s.npcs = [
        { id: 'n_lin', name: '林晚照', storyKey: 'lin', met: true, favor: 25, alive: true, faction: '青冥剑宗', status: '同门' },
        { id: 'n_zhou', name: '周沉', storyKey: 'zhou', met: true, favor: 20, alive: true, faction: '散修', status: '故人' },
        { id: 'n_unk', name: '无名过客', storyKey: 'han', met: false, favor: 20, alive: true }
      ];
      s.v55Story = s.v55Story || {};
      s.v55Story.seen = {};
      s.v55Story.fired = {};
      s.v55Story.scheduled = [];
      s.v55Story.pending = [];
      s.v55Story.echoes = [];
      s.v55Story.causal = {};
      s.v55Story.echoed = {};
      s.v55Story.seq = 0;
      s.v55Story.sagaLog = { acts: [{ id: 'legacy-act', act: 0, at: 100 }], endings: [] };
      s.v6Discovery = {
        found: {
          worlds: { at: 110 }, dao: { at: 110 }, armory: { at: 110 }, cave: { at: 110 }, alchemy: { at: 110 },
          auction: { at: 110 }, sect: { at: 110 }, debate: { at: 110 }, dungeon: { at: 110 }, dynasty: { at: 110 }
        },
        introduced: {}
      };
      s.v6Auction = { nextAt: 138, lots: [], bidders: [], reputation: 12, history: [{ at: 110, lotId: 'old', text: '旧拍落槌' }] };
      if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
      delete s.v7Plot; delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy;
      delete s.v58Worlds; delete s.v58Rivals; delete s.v58Aspect;
      delete s.v8Chains; delete s.v8Objectives; delete s.v8Politics; delete s.v8Trade; delete s.v8Build; delete s.v8Combat;
      delete s.v8Bonds; delete s.v8Legacy; delete s.v8Codex; delete s.v8Flow;
      if (rich !== false) {
        const p = V7Plot.ensure(s);
        p.nextCheckAt = 1;
        const w = V7Cosmos.ensure(s);
        w.unlocked = true;
        w.visited.qingming = { firstAt: 100, lastAt: 115, visits: 2, identity: '青冥客卿', reputation: 12, resources: { '青冥剑髓': 1 }, law: '剑', wanted: 1, priceMod: 1, climate: '剑意春涧' };
        w.visited.xingxu = { firstAt: 105, lastAt: 118, visits: 1, identity: '观星客', reputation: 2, resources: { '星髓神铁': 1 }, law: '星', wanted: 0, priceMod: 1, climate: '星尘寒夜' };
        w.currentWorldId = 'qingming';
        w.routes = ['qingming', 'xingxu'];
        w.active = null;
        V7Dao.learn(s, 'xingchen');
        V7Dao.branch(s, 'xingchen', '引星');
        for (let i = 0; i < 10 && !(V7Dao.ensure(s).scriptures.xingchen || {}).power; i++) V7Dao.insight(s, 'xingchen');
        for (let i = 0; i < 30 && num(V7Armory.ensure(s).forgeStage, 0) < 1; i++) {
          V7Armory.grantMaterial(s, 'star', 1);
          V7Armory.forge(s, 'sword', 'star');
        }
        if (num(V7Armory.ensure(s).forgeStage, 0) >= 1) V7Armory.temper(s);
        V7Cave.noteWorld(s, 'qingming');
        if (!V7Cave.ensure(s).worldId) V7Cave.open(s, 'qingming');
        V7Cave.plant(s, 0, 'lingcao');
        V7Cave.plant(s, 1, 'xuelian');
        V7Cave.tame(s, 'fox');
        V7Cave.recruit(s, 'zhou');
        V7Cave.build(s, 'huhun');
        V7Cave.upgradeVein(s);
        for (const id of ['qi', 'heal', 'pojie', 'yanshou']) V7Alchemy.learn(s, id);
      }
      V8World.ensureAll(s);
      return s;
    };
  });

  console.log('\n[1] 版本、十项独立状态、纯 JSON 与旧档惰性补齐');
  {
    const res = await page.evaluate(() => {
      const keys = ['v8Chains', 'v8Objectives', 'v8Politics', 'v8Trade', 'v8Build', 'v8Combat', 'v8Bonds', 'v8Legacy', 'v8Codex', 'v8Flow'];
      const s = window.__v80Prep('v80-state');
      const exists = keys.map(k => !!s[k]);
      const pure = keys.every(k => JSON.stringify(JSON.parse(JSON.stringify(s[k]))) === JSON.stringify(s[k]));
      const old = JSON.parse(JSON.stringify(s));
      keys.forEach(k => { delete old[k]; });
      old.stones = 777; old.ageMonths = 0;
      const before = JSON.stringify({ stones: old.stones, age: old.ageMonths, saga: old.v55Story.sagaLog });
      const out = V8World.ensureAll(old);
      const after = JSON.stringify({ stones: old.stones, age: old.ageMonths, saga: old.v55Story.sagaLog });
      const caps = JSON.parse(JSON.stringify(s));
      caps.v8Chains.history = Array.from({ length: 120 }, (_, i) => ({ id: 'h' + i }));
      caps.v8Chains.active = Array.from({ length: 8 }, (_, i) => ({ id: 'a' + i, status: 'active', stage: 1, totalStages: 3, folds: [], tags: [] }));
      caps.v8Politics.history = Array.from({ length: 300 }, (_, i) => ({ i }));
      caps.v8Trade.history = Array.from({ length: 200 }, (_, i) => ({ i }));
      caps.v8Trade.contracts = Array.from({ length: 30 }, (_, i) => ({ id: 'c' + i, status: 'transit' }));
      caps.v8Combat.history = Array.from({ length: 100 }, (_, i) => ({ i }));
      caps.v8Bonds.history = Array.from({ length: 200 }, (_, i) => ({ i }));
      caps.v8Legacy.history = Array.from({ length: 50 }, (_, i) => ({ i }));
      caps.v8Codex.history = Array.from({ length: 200 }, (_, i) => ({ i }));
      caps.v8Flow.trace = Array.from({ length: 300 }, (_, i) => ({ i }));
      V8World.ensureAll(caps);
      return {
        version: window.CY_VERSION, build: window.CY_BUILD, apiVersion: V8World.version,
        exists, pure, unchanged: before === after,
        recreated: !!out && keys.every(k => !!out[k]),
        caps: {
          chainHistory: caps.v8Chains.history.length, chainActive: caps.v8Chains.active.length,
          politicsHistory: caps.v8Politics.history.length, tradeHistory: caps.v8Trade.history.length,
          contracts: caps.v8Trade.contracts.length, combatHistory: caps.v8Combat.history.length,
          bondsHistory: caps.v8Bonds.history.length, legacyHistory: caps.v8Legacy.history.length,
          codexHistory: caps.v8Codex.history.length, flowTrace: caps.v8Flow.trace.length
        }
      };
    });
    assert(res.version === '10.0.0' && res.build === 'chenyuan-v100-10.0.0' && res.apiVersion === '8.0.0', '版本同步到 10.0.0 / chenyuan-v100-10.0.0，V8 API 仍为 8.0.0');
    assert(res.exists.every(Boolean) && res.recreated, '十项状态都是独立状态，旧档可惰性补齐');
    assert(res.pure && res.unchanged, '十项状态纯 JSON，旧档补齐不改动灵石/年龄/旧 sagaLog');
    assert(res.caps.chainHistory === 40 && res.caps.chainActive === 3 && res.caps.politicsHistory === 80 && res.caps.tradeHistory === 60 && res.caps.contracts === 12, '事件链/政治/商路历史与数组有上限');
    assert(res.caps.combatHistory === 30 && res.caps.bondsHistory === 60 && res.caps.legacyHistory === 12 && res.caps.codexHistory === 80 && res.caps.flowTrace === 100, '战斗/人物/轮回/图鉴/闭环历史有上限');
  }

  console.log('\n[8] 人物关系网：只展示认识的人、记忆、3—8 月回响与死亡保护');
  {
    const res = await page.evaluate(() => {
      const fresh = JSON.parse(JSON.stringify(window.__v80Base));
      V8World.ensureAll(fresh);
      const emptyOk = V8Bonds.list(fresh).length === 0;
      const s = window.__v80Prep('v80-bond');
      const list = V8Bonds.list(s);
      const names = list.map(p => p.name);
      const knownOk = names.indexOf('林晚照') >= 0 && names.indexOf('周沉') >= 0 && names.indexOf('无名过客') < 0;
      const fieldOk = list.length > 0 && list.every(p => typeof p.faction === 'string' && p.relation === p.relationScore && typeof p.favors === 'number' && typeof p.grudges === 'number' && Array.isArray(p.memory) && typeof p.alive === 'boolean' && typeof p.lastSeen === 'number' && typeof p.status === 'string');
      const before = list.length;
      const p = V8Bonds.remember(s, '无名过客', '他替你传了一句话。', '恩情', 4);
      const memoryOk = !!p && V8Bonds.list(s).length === before + 1 && p.favors >= 1 && p.memory.some(m => /传了一句话/.test(m.text)) && p.echo && p.echo.at === 124 && p.echo.scheduled === true;
      const sc = V6Narrative.buildScene(s, { id: 'v80echo', eventId: 'v8_bond_echo', personId: p.id, echoText: '旧事有了回响', tag: '恩情' }, null);
      const sceneOk = !!sc && sc.title.indexOf(p.name) >= 0 && sc.choices.length === 2;
      const relBefore = p.relationScore, favBefore = p.favors;
      const sr = sc.choices[0].run();
      const echoOk = sr.gains.some(x => /灵石 \+6/.test(x)) && p.relationScore === relBefore + 3 && p.favors === favBefore + 1 && p.echo.fired === true;
      const s2 = window.__v80Prep('v80-bond-life');
      let lifeOk = false;
      for (let m = 121; m <= 300 && !lifeOk; m++) {
        V8Bonds.tick(s2, m);
        lifeOk = V8Bonds.list(s2).some(x => x.memory.some(k => /^(突破|受伤|成家|升迁|离山|寻仇|来投)$/.test(k.tag)));
      }
      const s3 = window.__v80Prep('v80-bond-dead');
      const dead = V8Bonds.list(s3)[0];
      dead.alive = false;
      const deadAgain = V8Bonds.remember(s3, dead.name, '旧事又被提起。', '恩情', 0);
      const deadEcho = !!deadAgain && deadAgain.echo && deadAgain.echo.at - 120 >= 3 && deadAgain.echo.at - 120 <= 8;
      const deadOk = dead.alive === false && deadAgain === dead && V8Bonds.panelHtml(s3).indexOf('已故') >= 0 && deadEcho;
      return { emptyOk, knownOk, fieldOk, memoryOk, sceneOk, echoOk, lifeOk, deadOk };
    });
    assert(res.emptyOk && res.knownOk && res.fieldOk, '人物网只列已经认识的人，七个字段与 relation 别名齐全');
    assert(res.memoryOk && res.sceneOk && res.echoOk, '记忆入档、回响场景两种选择并真实回款与涨欠情');
    assert(res.lifeOk, '月度人物会经历突破/受伤/成家/升迁/离山/寻仇/来投');
    assert(res.deadOk, '已故人物仍标记已故，面板可见且回响间隔在 3—8 月');
  }

  console.log('\n[7] 战斗 4.0：侦察、五系统动作、构筑差异、结算去重与失败恢复');
  {
    const res = await page.evaluate(() => {
      const s = window.__v80Prep('v80-combat');
      const mk = hp => ({ name: '试剑石傀', hp: hp || 999, maxHp: 999, atk: 30, def: 10, intent: 'charge', charging: true, round: 1, logs: [], log: [] });
      const b = mk(999);
      const r = V8Combat.recon(s, b);
      const reconOk = !!r && r.actions.length === 5 && !!r.world && !!r.dao && !!r.armory && !!r.alchemy && !!r.cave && !!r.build && r.target.breakWindow === true;
      const html = V8Combat.actionsHtml(s, b);
      const htmlOk = ['world', 'dao', 'armory', 'alchemy', 'cave'].every(id => html.indexOf('data-v8combat="' + id + '"') >= 0);
      s.bag.healPill = 2; s.bag.lingcao = 5;
      const run = (id, setup, check) => { s.hp = 100; s.heartDemon = 6; const bb = mk(999); if (setup) setup(bb); const before = { hp:s.hp, heart:s.heartDemon, grass:s.bag.lingcao, heat:num(V7Armory.ensure(s).heat, 0), pill:s.bag.healPill, poison:num(V7Alchemy.ensure(s).tolerance['丹毒'], 0) }; const r = V8Combat.perform(s, bb, id); return { r, bb, ok: check ? check(r, before) : true }; };
      const w = run('world', null, (r, b0) => r.ok && r.damage > 0 && r.costs.indexOf('气血 -3') >= 0 && s.hp <= b0.hp - 3 && s.heartDemon === b0.heart + 1);
      const worldOk = w.ok;
      const d = run('dao', null, (r) => r.ok && r.damage > 0);
      const daoOk = d.ok;
      const a = run('armory', null, (r, b0) => r.ok && r.damage > 0 && r.costs.indexOf('气血 -4') >= 0 && s.hp < b0.hp && num(V7Armory.ensure(s).heat, 0) === b0.heat + 1);
      const armOk = a.ok;
      s.hp = 40;
      const al = run('alchemy', null, (r, b0) => r.ok && r.damage > 0 && s.bag.healPill === b0.pill - 1 && num(V7Alchemy.ensure(s).tolerance['丹毒'], 0) === b0.poison + 1 && s.hp > 40);
      const alOk = al.ok;
      const cv = run('cave', null, (r, b0) => r.ok && r.damage > 0 && s.bag.lingcao === b0.grass - 1);
      const caveOk = cv.ok;
      s.hp = 100; s.heartDemon = 6;
      const cv2 = V8Combat.perform(s, cv.bb, 'cave');
      const sims = V8Combat.simulate(s, { bossHp: 420, bossAtk: 36, bossDef: 18 });
      const simOk = sims.length === 8 && new Set(sims.map(x => x.dealt)).size > 1 && new Set(sims.map(x => x.score)).size > 1;
      const s2 = window.__v80Prep('v80-combat-settle');
      s2.stones = 200;
      const st0 = s2.stones;
      const r1 = V8Combat.settle(s2, { win: true, id: 'v80_win_1', name: '试剑石傀' });
      const r2 = V8Combat.settle(s2, { win: true, id: 'v80_win_1', name: '试剑石傀' });
      const winOk = r1.ok && r2.ok === false && r2.duplicate === true && s2.stones === st0 + 10 && s2.v8Combat.history.length === 1;
      const h0 = s2.heartDemon, hpL = s2.hp;
      const r3 = V8Combat.settle(s2, { win: false, id: 'v80_lose_1', name: '试剑石傀' });
      const loseOk = r3.ok && s2.heartDemon === Math.min(100, h0 + 2) && s2.hp === Math.max(1, hpL - 4) && s2.v8Combat.injuredUntil === s2.worldMonths + 2;
      const s3 = window.__v80Prep('v80-combat-kill');
      s3.stones = 200;
      const b3 = mk(5);
      b3.def = 0;
      const hist0 = s3.v8Combat.history.length;
      const kill = V8Combat.perform(s3, b3, 'armory');
      const killOk = kill.ok && b3.over === 'win' && kill.settled === true && s3.v8Combat.history.length === hist0 + 1 && !!s3.v8Combat.settled[b3.v8BattleId];
      const kill2 = V8Combat.perform(s3, b3, 'armory');
      return { reconOk, htmlOk, worldOk, daoOk, armOk, alOk, caveOk, caveOnce: !cv2.ok, simOk, winOk, loseOk, killOk, noDouble: kill2.ok === false };
    });
    assert(res.reconOk && res.htmlOk, '战前侦察覆盖六系统，五系统动作都可点');
    assert(res.worldOk && res.daoOk && res.armOk && res.alOk && res.caveOk && res.caveOnce, '界域/帝经/神兵/服丹/灵宠均造成伤害并支付真实代价');
    assert(res.simOk, '8 种构筑在同一 Boss 模拟中产生可测伤害/生存差异');
    assert(res.winOk && res.loseOk && res.killOk && res.noDouble, '胜利去重、战败可恢复，实战击杀真实回流且不重复结算');
  }

  console.log('\n[6] 诸天构筑：8 种构筑、自动评分、共鸣、确认与转构筑代价');
  {
    const res = await page.evaluate(() => {
      const s = window.__v80Prep('v80-build');
      const b = V8Build.ensure(s);
      const count = V8Build.BUILDS.length;
      const ids = V8Build.BUILDS.map(x => x.id);
      const uniq = new Set(ids).size === count;
      const namesOk = V8Build.BUILDS.every(x => x.id && x.name && x.tag && x.desc && x.move);
      const scores = V8Build.scores(s);
      const scoreOk = ids.every(id => typeof scores[id] === 'number') && ids.some(id => scores[id] > 0);
      const beforeSys = V8Build.modifiers(s, 'system');
      const noDisc = beforeSys.forge === 1 && beforeSys.brew === 1 && beforeSys.cave === 1 && beforeSys.insight === 1;
      const cur = b.active, st0 = s.stones, hd0 = s.heartDemon;
      const adopt = V8Build.switchBuild(s, cur);
      const adoptOk = adopt.ok && V8Build.ensure(s).engaged === true && s.stones === st0 && s.heartDemon === hd0 && V8Build.ensure(s).history.length === 0;
      const afterSys = V8Build.modifiers(s, 'system');
      const discOn = afterSys.forge < 1 || afterSys.brew < 1 || afterSys.cave < 1 || afterSys.insight < 1;
      const s2 = window.__v80Prep('v80-build-switch');
      s2.v8Build.engaged = true;
      s2.stones = 500; s2.karma.insight = 10; s2.insight = 10;
      const b2 = V8Build.ensure(s2);
      const from = b2.active, other = ids.find(id => id !== from);
      const m0 = s2.worldMonths, h2 = s2.heartDemon;
      const sw = V8Build.switchBuild(s2, other);
      const swOk = sw.ok && s2.stones === 470 && s2.heartDemon === Math.min(100, h2 + 2) && s2.karma.insight === 9 && s2.worldMonths === m0 + 1 && b2.active === other;
      const again = V8Build.switchBuild(s2, from);
      const s3 = window.__v80Prep('v80-build-res');
      const b3 = V8Build.ensure(s3);
      const html = V8Build.panelHtml(s3);
      const resOk = b3.resonance.length > 0 && V8Build.nextHint(s3).length > 0 && /当前构筑/.test(html) && /已激活共鸣/.test(html) && /构筑倾向/.test(html);
      return { count, uniq, namesOk, scoreOk, noDisc, adoptOk, discOn, swOk, cooldown: again.ok === false, resOk };
    });
    assert(res.count === 8 && res.uniq && res.namesOk && res.scoreOk, '8 种构筑标签与真实自动评分');
    assert(res.noDisc && res.adoptOk && res.discOn, '确认构筑前不打折；确认后经营/战斗折扣才生效');
    assert(res.swOk && res.cooldown, '转构筑扣 30 灵石/2 心魔/1 悟性并耗时一月，同月不可再转');
    assert(res.resOk, '共鸣盘显示当前构筑、已激活共鸣与下一阶提示');
  }

  console.log('\n[5] 诸天商路：供需价差、买卖、仓容、押货/保险/绕税/囤货与落槌余波');
  {
    const res = await page.evaluate(() => {
      const s = window.__v80Prep('v80-trade');
      const t = V8Trade.ensure(s);
      const known = Object.keys(t.known).sort().join(',');
      const res0 = V7Cosmos.world('qingming').resources[0];
      const q0 = V8Trade.quote(s, 'qingming', res0);
      const shapeOk = q0.low > 0 && q0.high > q0.low && q0.buy > q0.sell && q0.stock >= 0 && q0.demand >= 0 && q0.riskBand > 0 && !!q0.politics;
      const hi0 = q0.high;
      V8Trade.adjust(s, 'qingming', res0, -5, 5, '测试');
      const q1 = V8Trade.quote(s, 'qingming', res0);
      const supplyOk = q1.high > hi0;
      s.stones = 1000; t.inventory = {}; t.warehouse = 12;
      const stock0 = t.worlds.qingming.stock[res0];
      const buy = V8Trade.buy(s, 'qingming', res0, 1);
      const buyOk = buy.ok && t.inventory[res0] === 1 && s.stones === 1000 - buy.total && t.worlds.qingming.stock[res0] === stock0 - 1;
      const afterBuy = s.stones;
      const sell = V8Trade.sell(s, 'qingming', res0, 1);
      const sellOk = sell.ok && !t.inventory[res0] && s.stones === afterBuy + sell.total;
      const cap = JSON.parse(JSON.stringify(s));
      const tc = V8Trade.ensure(cap);
      tc.inventory = {}; tc.inventory[res0] = 12; tc.warehouse = 12; cap.stones = 1000;
      const capRes = V8Trade.buy(cap, 'qingming', res0, 1);
      const capOk = capRes.ok === false && /仓容/.test(capRes.msg || '');
      const mk = () => {
        const p = window.__v80Prep('v80-trade-plan');
        const tp = V8Trade.ensure(p);
        tp.inventory = {}; tp.inventory[res0] = 4; tp.warehouse = 12; p.stones = 1000;
        return p;
      };
      const p0 = mk(), p1 = mk(), p2 = mk(), p3 = mk(), p4 = mk();
      const basePlan = V8Trade.plan(p0, { from: 'qingming', to: 'xingxu', resource: res0, qty: 1 });
      const guardPlan = V8Trade.plan(p2, { from: 'qingming', to: 'xingxu', resource: res0, qty: 1, guard: true });
      const insurePlan = V8Trade.plan(p3, { from: 'qingming', to: 'xingxu', resource: res0, qty: 1, insurance: true });
      const smugPlan = V8Trade.plan(p4, { from: 'qingming', to: 'xingxu', resource: res0, qty: 1, smuggle: true });
      const hoardPlan = V8Trade.plan(p1, { from: 'qingming', to: 'xingxu', resource: res0, qty: 1, hoard: true });
      const planOk = basePlan.ok && guardPlan.ok && insurePlan.ok && smugPlan.ok && hoardPlan.ok && guardPlan.risk < basePlan.risk && smugPlan.risk > basePlan.risk && guardPlan.contract.guard && insurePlan.contract.insurance && smugPlan.contract.smuggle && hoardPlan.contract.hoard;
      const tickState = JSON.parse(JSON.stringify(p2));
      const tt = V8Trade.ensure(tickState);
      tt.contracts[0].arriveAt = 121;
      const stonesBefore = tickState.stones;
      V8Trade.tick(tickState, 121);
      const last = tt.history[tt.history.length - 1];
      const tickOk = tt.contracts.length === 0 && ['arrived', 'robbed', 'hoard', 'seized'].indexOf(last.kind) >= 0 &&
        (last.kind === 'arrived' ? last.net > 0 : last.kind === 'robbed' ? last.lost >= 1 : last.kind === 'seized' ? tickState.stones === stonesBefore - 15 : true);
      const twin = JSON.parse(JSON.stringify(p2));
      V8Trade.ensure(twin).contracts[0].arriveAt = 121;
      V8Trade.tick(twin, 121);
      const detOk = JSON.stringify(V8Trade.ensure(twin).history.slice(-1)) === JSON.stringify(tt.history.slice(-1));
      const echo = window.__v80Prep('v80-trade-echo');
      const te = V8Trade.ensure(echo);
      const h0 = te.history.length;
      V8Trade.onAuctionSettle(echo, { ok: true, result: { won: [{ id: 'lot' }] } });
      V8Trade.onSectResolve(echo, { ok: true, gains: ['矿利'] });
      const echoOk = V8Trade.ensure(echo).history.length >= h0 + 2 && V8Trade.ensure(echo).history.some(x => x.source === '拍卖') && V8Trade.ensure(echo).history.some(x => x.source === '宗门');
      const mid = V7Cosmos.priceOf(s, 'qingming', res0);
      const q2 = V8Trade.quote(s, 'qingming', res0);
      return { known, shapeOk, supplyOk, buyOk, sellOk, capOk, planOk, tickOk, detOk, echoOk, priceHookOk: Math.abs(mid - Math.round((q2.low + q2.high) / 2)) <= 1 };
    });
    assert(res.known === 'qingming,xingxu', '已知商路来自真实到访过的界域');
    assert(res.shapeOk && res.supplyOk, '报价含区间/买卖价/库存/需求/风险，供需变化会推高行情');
    assert(res.buyOk && res.sellOk && res.capOk, '买卖真实扣加灵石、改库存，仓容满时拒绝进货');
    assert(res.planOk && res.tickOk && res.detOk, '押货/投保/绕税/囤货有风险差异，抵达按 seed 确定性结算');
    assert(res.echoOk && res.priceHookOk, '拍卖与宗门落槌改变供需，V7 原价格入口接入新报价');
  }

  console.log('\n[4] 界域政治：13 界势力字段、月度行动、声望/通缉改价与通行');
  {
    const res = await page.evaluate(() => {
      const s = window.__v80Prep('v80-pol');
      const p = V8Politics.ensure(s);
      const worlds = Object.keys(p.worlds).length;
      const factions = Object.keys(p.worlds).reduce((n, k) => n + p.worlds[k].factions.length, 0);
      const fieldOk = Object.keys(p.worlds).every(k => {
        const f = p.worlds[k].factions;
        return f.length >= 2 && f.length <= 3 && f.every(x => typeof x.relation === 'number' && typeof x.reputation === 'number' && typeof x.wanted === 'number' && typeof x.identity === 'string' && typeof x.grudge === 'number' && typeof x.ally === 'number');
      });
      const cosmos = V7Cosmos.WORLDS;
      const worldLaws = cosmos.length === 13 && cosmos.reduce((n, w) => n + w.events.length, 0) === 26 && cosmos.every(w => !!w.law);
      V8Politics.tick(s, 121);
      const tickOk = Object.keys(p.worlds).every(k => p.worlds[k].lastActionAt === 121 && p.worlds[k].factions.some(f => f.lastActionAt === 121 && !!f.monthlyAction));
      const f = p.worlds.qingming.factions;
      f.forEach(x => { x.reputation = 20; x.wanted = 0; x.relation = 10; });
      const cheap = V8Politics.priceFactor(s, 'qingming');
      const qCheap = V8Trade.quote(s, 'qingming', V7Cosmos.world('qingming').resources[0]);
      f.forEach(x => { x.reputation = -20; x.wanted = 5; x.relation = -10; });
      const dear = V8Politics.priceFactor(s, 'qingming');
      const qDear = V8Trade.quote(s, 'qingming', V7Cosmos.world('qingming').resources[0]);
      const priceOk = dear > cheap && qDear.buy > qCheap.buy;
      const g7 = JSON.parse(JSON.stringify(s));
      V8Politics.ensure(g7).worlds.qingming.factions.forEach(x => { x.wanted = 7; });
      const gate7 = V8Politics.entryGate(g7, 'qingming');
      const g4 = JSON.parse(JSON.stringify(s));
      V8Politics.ensure(g4).worlds.qingming.factions.forEach(x => { x.wanted = 4; x.relation = 0; x.reputation = 0; });
      g4.stones = 100; g4.hp = 100;
      const gate4 = V8Politics.entryGate(g4, 'qingming');
      const gateOk = gate7.ok === false && gate4.ok === true && gate4.costs.some(x => /盘查/.test(x)) && g4.stones === 88 && g4.hp === 97;
      const ex = JSON.parse(JSON.stringify(s));
      V8Politics.ensure(ex).worlds.qingming.factions.forEach(x => { x.wanted = 4; });
      ex.stones = 200; ex.hp = 100;
      const exit = V8Politics.exitCost(ex, 'qingming');
      const exitOk = exit.length > 0 && ex.stones < 200 && ex.hp === 97;
      const h = JSON.parse(JSON.stringify(s));
      Object.keys(V8Politics.ensure(h).worlds).forEach(k => {
        const w = V8Politics.ensure(h).worlds[k];
        w.factions.forEach(x => { x.grudge = 0; x.wanted = 0; x.relation = 0; x.reputation = 0; });
      });
      h.v7Cosmos.visited.qingming = { identity: '外来者', reputation: 0, wanted: 0 };
      V8Politics.onChoice(h, 'qingming', 1, { ok: true, gains: [] });
      const ph = V8Politics.ensure(h);
      const spreadOk = ph.history.some(x => x.action === '敌意传播') && Object.keys(ph.worlds).some(k => k !== 'qingming' && ph.worlds[k].factions.some(x => x.grudge > 0));
      const help = JSON.parse(JSON.stringify(s));
      V8Politics.ensure(help).worlds.qingming.factions.forEach(x => { x.relation = 12; x.reputation = 10; x.wanted = 2; });
      V8Politics.ensure(help).worlds.qingming.lastHelpAt = 0;
      help.stones = 100; help.heartDemon = 5;
      const h1 = V8Politics.help(help, 'qingming');
      const h2 = V8Politics.help(help, 'qingming');
      const helpOk = h1.ok && help.stones === 110 && help.heartDemon === 4 && V8Politics.ensure(help).worlds.qingming.factions.some(x => x.wanted === 1) && h2.ok === false;
      const o1 = window.__v80Prep('v80-pol-order');
      const ow1 = V7Cosmos.ensure(o1);
      ow1.active = null; ow1.unlocked = true; ow1.currentWorldId = '';
      V8Politics.ensure(o1).worlds.xingxu.factions.forEach(x => { x.reputation = 0; x.relation = 0; x.wanted = 0; });
      V7Cosmos.startJourney(o1, 'xingxu');
      const order1 = V7Cosmos.ensure(o1).active.events.join(',');
      const o2 = window.__v80Prep('v80-pol-order');
      const ow2 = V7Cosmos.ensure(o2);
      ow2.active = null; ow2.unlocked = true; ow2.currentWorldId = '';
      V8Politics.ensure(o2).worlds.xingxu.factions.forEach(x => { x.reputation = 12; x.relation = 12; x.wanted = 0; });
      V7Cosmos.startJourney(o2, 'xingxu');
      const order2 = V7Cosmos.ensure(o2).active.events.join(',');
      return { worlds, factions, fieldOk, worldLaws, tickOk, priceOk, gateOk, exitOk, spreadOk, helpOk, eventOrderOk: !!order1 && !!order2 && order1 !== order2, polDebug: { order1, order2, help: h1, spreadHistory: ph.history.filter(x => /敌意传播/.test(x.text || '')), grudgeWorlds: Object.keys(ph.worlds).filter(k => k !== 'qingming' && ph.worlds[k].factions.some(x => x.grudge > 0)) } };
    });
    assert(res.worlds === 13 && res.factions >= 26 && res.fieldOk, '13 界各有 2—3 势力，七个势力字段齐全');
    assert(res.worldLaws && res.tickOk, '保留 13 世界/26 事件/13 法则，月度政治行动真实推进');
    assert(res.priceOk && res.gateOk && res.exitOk, '声望/通缉改变报价、入界盘查与离界追索');
    assert(res.spreadOk && res.helpOk && res.eventOrderOk, '仇怨跨世界传播，高声望可求助并改变事件顺序', res.polDebug);
  }

  console.log('\n[3] 命途目标板：最多 3 张真实卡，完成/暂缓/放弃均可结算');
  {
    const res = await page.evaluate(() => {
      const s = window.__v80Prep('v80-obj');
      const chain = V8Chains.build(s, true);
      const p = V7Plot.ensure(s);
      p.threads = [{ id: 'th1', kind: 'chance', label: '旧事将回响', dueAt: 122 }];
      p.arcs = [{ id: 'arc1', kind: '旧事', title: '旧线收束', dueAt: 124, goal: '收束旧线' }];
      s.v7Cosmos.market = { ready: true, worldId: 'qingming', resource: '青冥剑髓', price: 88, month: 120, bonus: 12 };
      const list = V8Objectives.list(s, { limit: 3 });
      const shapeOk = list.length > 0 && list.length <= 3 && list.every(x => x.id && x.title && x.now && x.months >= 1 && x.reward && x.cost && x.system && x.actions.join(',') === 'complete,defer,abandon');
      const html = V8Objectives.panelHtml(s);
      const htmlOk = !!html && html.indexOf('完成') >= 0 && html.indexOf('暂缓') >= 0 && html.indexOf('放弃') >= 0 && html.indexOf(chain.title) >= 0;
      const firstId = list[0].id;
      const defer = V8Objectives.act(s, firstId, 'defer');
      const deferOk = defer.ok && V8Objectives.ensure(s).deferred.some(x => x.id === firstId) && !V8Objectives.list(s, { limit: 3 }).some(x => x.id === firstId);
      s.worldMonths += 3;
      const backOk = V8Objectives.list(s, { limit: 3 }).some(x => x.id === firstId);
      const t = window.__v80Prep('v80-obj-thread');
      V7Plot.ensure(t).threads = [{ id: 'th2', kind: 'chance', label: '灵草机缘', dueAt: 122 }];
      V8World.ensureAll(t);
      const hb = num(t.bag.herb, 0);
      const tc = V8Objectives.act(t, 'thread:th2', 'complete');
      const threadOk = tc.ok && num(t.bag.herb, 0) === hb + 1 && !arr(V7Plot.ensure(t).threads).some(x => x.id === 'th2');
      const u = window.__v80Prep('v80-obj-arc');
      V7Plot.ensure(u).arcs = [{ id: 'arc2', kind: '旧事', title: '旧线收束', dueAt: 124, goal: '收束旧线' }];
      const us = u.stones, ui = num(u.karma.insight, 0);
      const ua = V8Objectives.act(u, 'arc:arc2', 'complete');
      const arcOk = ua.ok && u.stones === us + 8 && num(u.karma.insight, 0) === ui + 1;
      const v = window.__v80Prep('v80-obj-abandon');
      V7Plot.ensure(v).threads = [{ id: 'th3', kind: 'debt', label: '旧账上门', dueAt: 122 }];
      const vs = v.stones, vh = v.heartDemon;
      const va = V8Objectives.act(v, 'thread:th3', 'abandon');
      const abandonOk = va.ok && v.stones === vs - 10 && v.heartDemon === Math.min(100, vh + 2);
      const fresh = JSON.parse(JSON.stringify(window.__v80Base));
      V8World.ensureAll(fresh);
      const emptyOk = V8Objectives.list(fresh, { limit: 3 }).length === 0 && V8Objectives.panelHtml(fresh) === '' && V8Objectives.openPanel(fresh) === false;
      return { shapeOk, htmlOk, deferOk, backOk, threadOk, arcOk, abandonOk, emptyOk };
    });
    assert(res.shapeOk && res.htmlOk, '目标板最多 3 张真实卡，字段齐全且面板含完成/暂缓/放弃');
    assert(res.deferOk && res.backOk, '暂缓两月后机会/危机会回到目标板');
    assert(res.threadOk && res.arcOk, '完成剧情钩子/旧线会真实给资源与道痕并移出目标板');
    assert(res.abandonOk && res.emptyOk, '放弃扣 10 灵石与 2 心魔；没有真实候选时不渲染空卡');
  }

  console.log('\n[2] 动态事件链：3—5 折、五分支、超时/放弃真实结算、可复现');
  {
    const res = await page.evaluate(() => {
      const a = window.__v80Prep('v80-chain-seed');
      const b = JSON.parse(JSON.stringify(a));
      const ca = V8Chains.build(a, true);
      const cb = V8Chains.build(b, true);
      const pick = c => JSON.stringify({ id: c.id, title: c.title, total: c.totalStages, due: c.dueAt, folds: c.folds, current: c.current });
      const same = pick(ca) === pick(cb);
      const shapeOk = ca.totalStages >= 3 && ca.totalStages <= 5 && ca.folds.length === ca.totalStages && !!ca.current.goal && !!ca.current.cost && ca.dueAt > 120;
      const branchesOk = ca.current.branches.join(',') === 'upgrade,counter,betray,pivot,converge';
      const upBefore = { stones: a.stones, heart: a.heartDemon };
      const up = V8Chains.choose(a, ca.id, 'upgrade');
      const upOk = up.ok && !up.done && a.stones === upBefore.stones - 8 && a.heartDemon === upBefore.heart + 1 && ca.stage === 2;
      const done = V8Chains.choose(a, ca.id, 'converge');
      const doneOk = done.ok && done.done && !a.v8Chains.active.some(x => x.id === ca.id) && a.v8Chains.history.length === 1 && done.gains.some(x => /灵石/.test(x));

      const c = window.__v80Prep('v80-chain-expire');
      const cexp = V8Chains.build(c, true);
      cexp.dueAt = 120;
      const cs0 = { stones: c.stones, heart: c.heartDemon };
      V8Chains.tick(c, 120);
      const expOk = !c.v8Chains.active.some(x => x.id === cexp.id) && c.v8Chains.history.some(h => h.action === 'expired') && c.stones === Math.max(0, cs0.stones - 15) && c.heartDemon === Math.min(100, cs0.heart + 2);
      const d = window.__v80Prep('v80-chain-abandon');
      const dab = V8Chains.build(d, true);
      const ds0 = { stones: d.stones, heart: d.heartDemon };
      const ab = V8Objectives.act(d, 'chain:' + dab.id, 'abandon');
      const abOk = ab.ok && !d.v8Chains.active.some(x => x.id === dab.id) && d.stones === Math.max(0, ds0.stones - 20) && d.heartDemon === Math.min(100, ds0.heart + 3) && d.v8Chains.history.some(h => h.action === 'abandoned');
      const e = window.__v80Prep('v80-chain-betray');
      const ec = V8Chains.build(e, true);
      const es = e.stones;
      const bet = V8Chains.choose(e, ec.id, 'betray');
      const betrayOk = bet.ok && e.stones === es + 12 && bet.gains.some(x => /灵石/.test(x));
      const f = window.__v80Prep('v80-chain-pivot');
      const fc = V8Chains.build(f, true);
      f.bag.lingcao = 0;
      const fs = f.stones;
      const piv = V8Chains.choose(f, fc.id, 'pivot');
      const pivotOk = piv.ok && f.stones === fs - 8 && (f.bag.lingcao || 0) >= 1;
      const g = window.__v80Prep('v80-chain-hook');
      const p = V7Plot.ensure(g);
      p.arcs = [{ id: 'hook_arc', kind: '旧敌', title: '旧敌追索', dueAt: 126, goal: '挡住追兵' }];
      const before = g.v8Chains.active.length;
      V8World.onPlotResolved(g, (V7Plot.ALL[0] || {}).id || 'plot', 0, ['灵石 +5'], ['心魔 +1']);
      return { same, shapeOk, branchesOk, upOk, doneOk, expOk, abOk, betrayOk, pivotOk, hookOk: g.v8Chains.active.length > before };
    });
    assert(res.same && res.shapeOk && res.branchesOk, '同 seed 同状态生成一致的 3—5 折链，含完整五分支');
    assert(res.upOk && res.doneOk && res.expOk && res.abOk, '升级/收束/超时/放弃都真实结算资源、心魔并写历史');
    assert(res.betrayOk && res.pivotOk && res.hookOk, '背叛/转线有代价与所得，剧情落定可接成新链');
  }

  console.log('\n[9] 轮回账本：善恶、名声、遗产与来世真实扣代价');
  {
    const res = await page.evaluate(() => {
      const s = window.__v80Prep('v80-legacy');
      V7Plot.ensure(s).threads = [{ id: 'lore1', kind: 'debt', label: '未还旧账', dueAt: 126 }];
      const ledger = V8Legacy.ledger(s);
      const ledgerOk = Array.isArray(ledger.scriptures) && ledger.scriptures.indexOf('xingchen') >= 0 &&
        num(ledger.weapon.stage, 0) >= 1 && num(ledger.cave.spiritVein, 0) >= 1 &&
        arr(ledger.alchemy.recipes).length >= 4 && ledger.reputation.qingming === 12 &&
        arr(ledger.bonds).length > 0 && arr(ledger.achievements).indexOf('一剑问心') >= 0 && ledger.maxAchievement === '一剑问心';
      const opts = V8Legacy.options(s);
      const optOk = ['old_relic', 'fragment', 'dao_scar', 'karma_thread', 'enemy'].every(id => opts.some(o => o.id === id && o.available));
      const tooMany = V8Legacy.select(s, ['old_relic', 'enemy', 'dao_scar']);
      const sel = V8Legacy.select(s, ['old_relic', 'enemy']);
      return { ledgerOk, optOk, tooManyOk: !tooMany.ok, selectOk: sel.ok && sel.selected.join(',') === 'old_relic,enemy' };
    });
    assert(res.ledgerOk && res.optOk, '账本记录帝经、神兵、洞天、丹方、声望、人物与成就，并给出五类真实遗产');
    assert(res.tooManyOk && res.selectOk, '最多选两件遗产，选择结果可复核');
  }

  {
    const res = await page.evaluate(() => {
      const reset = src => {
        const n = JSON.parse(JSON.stringify(src));
        n.ageMonths = 0; n.worldMonths = 1; n.stones = 100; n.heartDemon = 0;
        n.karma.insight = 5; n.insight = 5; n.lifespanBonusYears = 10; n.reincarnations = 3;
        n.npcs = [];
        if (n.flags) { delete n.flags.metLin; delete n.flags.metZhou; delete n.flags.metHan; }
        ['v7Plot', 'v7Cosmos', 'v7Dao', 'v7Armory', 'v7Cave', 'v7Alchemy', 'v8Legacy', 'v8Bonds', 'v8Politics', 'v8Codex', 'v8Flow'].forEach(k => delete n[k]);
        V8World.ensureAll(n);
        return n;
      };
      const s = window.__v80Prep('v80-legacy-apply');
      V7Plot.ensure(s).threads = [{ id: 'lb1', kind: 'debt', label: '未还旧账', dueAt: 126 }];
      V8Legacy.ledger(s);
      const sel = V8Legacy.select(s, ['old_relic', 'enemy']);
      const oldLedger = JSON.parse(JSON.stringify(s.v8Legacy.ledger));
      const oldLegacy = JSON.parse(JSON.stringify(s.v8Legacy));
      const nl = reset(s);
      const app = V8Legacy.apply(nl, sel.selected, oldLedger, oldLegacy);
      const qf = nl.v8Politics.worlds.qingming.factions[0];
      let repOk = false;
      Object.keys(nl.v8Politics.worlds).forEach(wid => nl.v8Politics.worlds[wid].factions.forEach(f => { if (f.reputation >= 3) repOk = true; }));
      const enemyOk = qf.wanted >= 1 && qf.grudge >= 3 && repOk;
      const appOk = app.ok && nl.ageMonths === 0 && nl.v8Legacy.history.length === 1 &&
        nl.v8Legacy.inherited.join(',') === 'old_relic,enemy' && nl.stones === 90 && nl.heartDemon === 5 && enemyOk;
      return { appOk, inherited: nl.v8Legacy.inherited, stones: nl.stones, heart: nl.heartDemon, wanted: qf.wanted, grudge: qf.grudge, repOk };
    });
    assert(res.appOk, '选旧物与仇敌：0 岁落地、扣 10 灵石与 5 心魔、通缉/仇怨与前世声望落位', res);
  }

  {
    const res = await page.evaluate(() => {
      const reset = src => {
        const n = JSON.parse(JSON.stringify(src));
        n.ageMonths = 0; n.worldMonths = 1; n.stones = 100; n.heartDemon = 0;
        n.karma.insight = 5; n.insight = 5; n.lifespanBonusYears = 10; n.reincarnations = 3;
        n.npcs = [];
        if (n.flags) { delete n.flags.metLin; delete n.flags.metZhou; delete n.flags.metHan; }
        ['v7Plot', 'v7Cosmos', 'v7Dao', 'v7Armory', 'v7Cave', 'v7Alchemy', 'v8Legacy', 'v8Bonds', 'v8Politics', 'v8Codex', 'v8Flow'].forEach(k => delete n[k]);
        V8World.ensureAll(n);
        return n;
      };
      const s = window.__v80Prep('v80-legacy-apply-b');
      V7Plot.ensure(s).threads = [{ id: 'lb2', kind: 'debt', label: '未还旧账', dueAt: 126 }];
      V8Legacy.ledger(s);
      const sel = V8Legacy.select(s, ['fragment', 'karma_thread']);
      const oldLedger = JSON.parse(JSON.stringify(s.v8Legacy.ledger));
      const oldLegacy = JSON.parse(JSON.stringify(s.v8Legacy));
      const nl = reset(s);
      const app = V8Legacy.apply(nl, sel.selected, oldLedger, oldLegacy);
      const past = V8Bonds.list(nl).filter(p => p.faction === '跨世旧识');
      const echoOk = past.length > 0 && past.every(p => p.echo && p.echo.at - nl.worldMonths >= 3 && p.echo.at - nl.worldMonths <= 8);
      const appOk = app.ok && nl.stones === 100 && nl.karma.insight === 4 && nl.insight === 4 && nl.lifespanBonusYears === 8 && echoOk;
      const ga = window.__v80Prep('v80-weight');
      ga.v8Legacy.history = [{ good: 30, evil: 0 }];
      const gb = JSON.parse(JSON.stringify(ga));
      gb.v8Legacy.history = [{ good: 0, evil: 30 }];
      const chance = V7Plot.ALL.find(t => t.cat === '机缘');
      const foe = V7Plot.ALL.find(t => t.cat === '旧敌');
      const disaster = V7Plot.ALL.find(t => t.cat === '天灾');
      const weightOk = !!chance && !!foe && !!disaster && V7Plot.weightOf(ga, chance) > V7Plot.weightOf(gb, chance) &&
        V7Plot.weightOf(gb, foe) > V7Plot.weightOf(ga, foe) && V7Plot.weightOf(gb, disaster) > V7Plot.weightOf(ga, disaster);
      const tradeOk = V8Legacy.tradeMod(ga) < 1 && V8Legacy.tradeMod(gb) > 1;
      return { appOk, stones: nl.stones, insight: nl.karma.insight, life: nl.lifespanBonusYears, past: past.length, echoOk, weightOk, tradeOk };
    });
    assert(res.appOk, '残经+因果：灵石不变、悟性 -1、寿元 -2，旧识带跨世回响进入人物网', res);
    assert(res.weightOk && res.tradeOk, '前世善恶心境会改变机缘/旧敌/天灾权重，并真实影响来世商价');
  }

  console.log('\n[10] 诸天图鉴：只记亲历，可搜索/筛选/看关联，旧档迁移不泄露未发现');
  {
    const res = await page.evaluate(() => {
      const fresh = JSON.parse(JSON.stringify(window.__v80Base));
      V8World.ensureAll(fresh);
      const emptyOk = V8Codex.catalog(fresh).length === 0 && V8Codex.panelHtml(fresh) === '' && V8Codex.openPanel(fresh) === false;
      const s = window.__v80Prep('v80-codex', true);
      delete s.v8Codex;
      V8World.ensureAll(s);
      const cat = V8Codex.catalog(s);
      const keys = cat.map(x => x.key);
      const hasOk = ['world:qingming', 'law:qingming', 'scripture:xingchen', 'art:xingchen', 'world:xingxu'].every(k => keys.indexOf(k) >= 0) &&
        keys.some(k => k.indexOf('person:') === 0);
      const leakOk = !keys.some(k => /huangquan|changsheng|wuliang/.test(k));
      const html = V8Codex.panelHtml(s);
      const htmlOk = html.indexOf('诸天图鉴') >= 0 && html.indexOf('id="v8CodexSearch"') >= 0 && html.indexOf('v8-chip') >= 0 &&
        !/未解锁|敬请期待|幽冥黄泉界/.test(html);
      const qing = V8Codex.search(s, '青冥');
      const worlds = V8Codex.search(s, '', { type: 'world' });
      const dao = V8Codex.search(s, '', { system: 'dao' });
      const rel = V8Codex.relations(s, 'world:qingming').map(x => x.key);
      const searchOk = qing.length > 0 && qing.every(x => String(x.name + x.desc + x.source).indexOf('青冥') >= 0) &&
        worlds.length === 2 && dao.length > 0 && rel.indexOf('law:qingming') >= 0;
      const prog = V8Codex.progress(s);
      const progOk = prog.found === cat.length && prog.total > prog.found;
      const old = window.__v80Prep('v80-codex-old', true);
      delete old.v8Codex;
      V8World.ensureAll(old);
      const oc = V8Codex.catalog(old);
      const oldOk = oc.length > 0 && JSON.stringify(JSON.parse(JSON.stringify(old.v8Codex))) === JSON.stringify(old.v8Codex);
      return { emptyOk, hasOk, leakOk, htmlOk, searchOk, progOk, oldOk, found: prog.found, total: prog.total, codexDebug: { keys, bad: keys.filter(k => /huangquan|changsheng|wuliang/.test(k)) } };
    });
    assert(res.emptyOk, '无发现时图鉴不渲染空卡，也不打开空面板');
    assert(res.hasOk && res.leakOk, '图鉴只收亲历的世界/法则/帝经/神通/人物，未踏足的界域绝不泄露', res.codexDebug);
    assert(res.htmlOk && res.searchOk && res.progOk, '图鉴含搜索、类型/体系筛选、条目关联与真实进度');
    assert(res.oldOk, '旧档首次补齐后图鉴可迁入现有经历且保持纯 JSON');
  }

  console.log('\n[11] 首小时五步闭环与九条跨系统大循环都能真实走通');
  {
    const res = await page.evaluate(() => {
      const s = window.__v80Prep('v80-flow');
      delete s.v8Flow; delete s.v8Codex;
      V8World.ensureAll(s);
      V8Codex.sync(s);
      const c = V7Cave.ensure(s);
      c.plots.forEach(p => { if (p && p.plantId) p.plantedAt = s.worldMonths - 12; });
      const nx = V8Flow.next(s);
      const harvestId = nx.find(x => x.id.indexOf('cave-harvest') === 0);
      const nextOk = nx.length > 0 && nx.length <= 3 && !!harvestId;
      const fr = V8Flow.run(s, harvestId ? harvestId.id : 'cave-harvest');
      const f = s.v8Flow;
      const steps = ['discover', 'choice', 'cost', 'reward', 'echo'].map(k => f.steps[k].length);
      const closeOk = fr.ok && f.closed === true && f.firstLoopDone === true && f.completions >= 1 && steps.every(n => n > 0);
      const after = V8Flow.next(s).map(x => x.id);
      const goneOk = after.indexOf('cave-harvest') < 0;
      return { nextOk, closeOk, goneOk, steps, first: nx.map(x => x.id), after, msg: fr.msg || '' };
    });
    assert(res.nextOk, '下一步最多三张，洞天成熟时优先给出可做的收获动作', res);
    assert(res.closeOk, '一次收获串起 发现→选择→代价→回报→回响 五步并计入闭环', res);
    assert(res.goneOk, '做完的动作立刻从下一件里消失', res);
  }

  {
    const res = await page.evaluate(() => {
      const ids = ['world_armory', 'world_dao', 'world_cave', 'world_alchemy', 'cave_alchemy', 'cave_armory', 'alchemy_break', 'dao_armory_reverse', 'auction_sect_supply'];
      const c = window.__v80Prep('v80-cross');
      const listed = V8Cross.chains.map(x => x.id).join(',') === ids.join(',');
      const out = {};
      ids.forEach((id, i) => {
        c.worldMonths = 120 + i * 2;
        c.bag = Object.assign({}, c.bag, { lingcao: 12, healPill: 2, pojiePill: 2, yanshouPill: 2 });
        if (id === 'cave_alchemy') V7Cave.ensure(c).plots.forEach(p => { if (p && p.plantId) p.plantedAt = c.worldMonths - 12; });
        const r = V8Cross.run(c, id, { force: true });
        out[id] = { ok: !!r.ok, gains: (r.gains || []).length, msg: r.msg || '' };
      });
      const allOk = ids.every(id => out[id].ok && out[id].gains > 0);
      const seenAll = V8Cross.list(c).every(x => x.seen);
      const d = window.__v80Prep('v80-cross-dupe');
      d.worldMonths = 120;
      const d1 = V8Cross.run(d, 'world_armory', { force: true });
      const d2 = V8Cross.run(d, 'world_armory');
      const dedupeOk = d1.ok && !d2.ok;
      const a = window.__v80Prep('v80-cross-same'); a.worldMonths = 120;
      const b = JSON.parse(JSON.stringify(a));
      const ra = V8Cross.run(a, 'world_armory', { force: true });
      const rb = V8Cross.run(b, 'world_armory', { force: true });
      const sameOk = JSON.stringify(ra) === JSON.stringify(rb) && JSON.stringify(a.v7Armory) === JSON.stringify(b.v7Armory);
      return { listed, allOk, seenAll, dedupeOk, sameOk, out };
    });
    assert(res.listed && res.allOk && res.seenAll, '九条跨系统链全部真实走通并产出所得、留下已走记录', res.out);
    assert(res.dedupeOk, '同一月重复走同一条链会被拒绝');
    assert(res.sameOk, '同 seed 同状态同选择下，跨链结果与神兵状态完全可复现');
  }

  assert(errors.length === 0, 'v8 世界测试 0 pageerror', errors.slice(0, 3));
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
}
finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
