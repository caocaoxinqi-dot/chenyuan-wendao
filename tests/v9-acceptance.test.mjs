import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { assert, finish } = makeReporter('V9Acceptance');
const game = await openGame();
const { page, errors } = game;

const STATE_KEYS = ['v9Hype', 'v9Fate', 'v9Sect', 'v9Auction', 'v9Arena', 'v9Crew', 'v9Secret'];
const MODULES = ['V9Hype', 'V9Fate', 'V9Sect', 'V9Auction', 'V9Arena', 'V9Crew', 'V9Secret'];
const SOURCE_FILES = [
  'v9_hype.js', 'v9_fate.js', 'v9_sect.js', 'v9_auction.js', 'v9_arena.js',
  'v9_crew.js', 'v9_secret.js', 'v9_wire.js', 'v9_ui.js'
];
const RANDOM_SCAN_FILES = SOURCE_FILES.concat(['v7_plot.js', 'v8_world.js']);

async function runBlock(fn, verify){
  try {
    const res = await page.evaluate(fn);
    verify(res);
  } catch (err) {
    assert(false, '验收区块执行未抛错', String(err && err.stack || err));
  }
}

const missingSources = SOURCE_FILES.filter(f => !fs.existsSync(path.join(root, 'src', f)));
assert(missingSources.length === 0, '九个 v9 源码模块均已落地', missingSources);
const forbiddenRandom = [];
for (const file of RANDOM_SCAN_FILES) {
  const full = path.join(root, 'src', file);
  if(!fs.existsSync(full)) continue;
  const code = fs.readFileSync(full, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
  if(/\bMath\s*\.\s*random\s*\(/.test(code) || /\bDate\s*\.\s*now\s*\(/.test(code)){
    forbiddenRandom.push(file);
  }
}
assert(forbiddenRandom.length === 0, 'v7_plot / v8_world 与 v9 源码没有用 Math.random / Date.now 决定存档内容', forbiddenRandom);

try {
  await startFresh(page);

  await page.evaluate(() => {
    const clone = v => JSON.parse(JSON.stringify(v));
    function walkEntities(v, out, depth, seen){
      depth = depth || 0;
      if(depth > 6 || v == null) return;
      if(Array.isArray(v)){
        for(const item of v){
          if(item && typeof item === 'object' && !Array.isArray(item) && (item.id != null || item.name != null)){
            const key = String(item.id == null ? item.name : item.id) + '|' + String(item.name || '');
            if(!seen.has(key)){ seen.add(key); out.push(item); }
          }
          walkEntities(item, out, depth + 1, seen);
        }
        return;
      }
      if(typeof v !== 'object') return;
      if(v.id != null || v.name != null){
        const key = String(v.id == null ? v.name : v.id) + '|' + String(v.name || '');
        if(!seen.has(key)){ seen.add(key); out.push(v); }
      }
      for(const key of Object.keys(v)) walkEntities(v[key], out, depth + 1, seen);
    }
    window.__v9q = {
      clone,
      pure(v){ return v != null && JSON.stringify(JSON.parse(JSON.stringify(v))) === JSON.stringify(v); },
      ok(r){ return r === true || (r != null && r.ok !== false); },
      entities(v){ const out = []; walkEntities(v, out, 0, new Set()); return out; },
      diff(a, b){ return JSON.stringify(a) !== JSON.stringify(b); },
      modulePick(s){
        const out = {};
        ['v9Hype', 'v9Fate', 'v9Sect', 'v9Auction', 'v9Arena', 'v9Crew', 'v9Secret'].forEach(k => { out[k] = s[k]; });
        return out;
      },
      numericGain(before, after){
        if(Number(after.stones || 0) > Number(before.stones || 0)) return true;
        if(Number(after.insight || 0) > Number(before.insight || 0)) return true;
        if(JSON.stringify(after.bag || {}) !== JSON.stringify(before.bag || {})) return true;
        if(JSON.stringify(after.karma || {}) !== JSON.stringify(before.karma || {})) return true;
        const numericSum = v => {
          let n = 0;
          if(v && typeof v === 'object' && !Array.isArray(v)){
            for(const k of Object.keys(v)){
              if(['history', 'seq', 'lastTick', 'lastSignMonth', 'lastHypeAt', 'shop', 'appraisal'].includes(k)) continue;
              if(typeof v[k] === 'number' && Number.isFinite(v[k])) n += Math.max(0, v[k]);
              else if(v[k] && typeof v[k] === 'object' && !Array.isArray(v[k])) n += numericSum(v[k]);
            }
          }
          return n;
        };
        return numericSum(after) > numericSum(before);
      }
    };

    window.__v9Base = clone(state);
    window.__v9prep = function(seed){
      const s = clone(window.__v9Base);
      s.created = true;
      s.mortalV4 = true;
      s.worldSeed = seed || 'v9-accept';
      if(s.v6Life && typeof s.v6Life === 'object') s.v6Life.seed = s.worldSeed;
      else s.v6Life = { seed:s.worldSeed };
      s.worldMonths = 120;
      s.ageMonths = 360;
      s.realm = 16;
      s.layer = 6;
      s.hp = 100;
      s.heartDemon = 0;
      s.stones = 1000000;
      s.insight = 200;
      s.lifespanBonusYears = 0;
      s.karma = Object.assign({}, s.karma || {}, { insight:200, good:20 });
      s.bag = Object.assign({}, s.bag || {}, {
        lingcao:30, xuelian:15, chixue:15, puti:15, herb:20, healPill:5, pojiePill:3, qiPill:3
      });
      s.flags = Object.assign({}, s.flags || {}, { metLin:true, goodDeeds:10 });
      s.sect = 'qingming';
      s.titles = ['一剑问心'];
      s.npcs = [
        { id:'n_lin', name:'林晚照', storyKey:'lin', met:true, favor:40, alive:true, faction:'青冥剑宗', status:'同门' },
        { id:'n_zhou', name:'周沉', storyKey:'zhou', met:true, favor:30, alive:true, faction:'散修', status:'故人' }
      ];
      s.v55Story = Object.assign({}, s.v55Story || {}, {
        seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, echoed:{}, seq:0,
        sagaLog:{ acts:[{ id:'v9-accept-act', act:0, at:120 }], endings:[] }
      });
      s.v6Discovery = {
        found: {
          worlds:{ at:120 }, dao:{ at:120 }, armory:{ at:120 }, cave:{ at:120 }, alchemy:{ at:120 },
          auction:{ at:120 }, sect:{ at:120 }, debate:{ at:120 }, dungeon:{ at:120 }, dynasty:{ at:120 }
        },
        introduced:{}
      };
      s.v6Auction = Object.assign({}, s.v6Auction || {}, {
        nextAt:121, lots:[], bidders:[], reputation:50, history:[{ at:120, lotId:'old', text:'旧拍落槌' }]
      });
      ['v9Hype','v9Fate','v9Sect','v9Auction','v9Arena','v9Crew','v9Secret'].forEach(k => delete s[k]);
      try { if(window.V7Plot) V7Plot.ensure(s); } catch(_){}
      try { if(window.V7Cosmos) V7Cosmos.ensure(s); } catch(_){}
      try { if(window.V7Dao) V7Dao.ensure(s); } catch(_){}
      try { if(window.V7Armory) V7Armory.ensure(s); } catch(_){}
      try { if(window.V7Cave) V7Cave.ensure(s); } catch(_){}
      try { if(window.V7Alchemy) V7Alchemy.ensure(s); } catch(_){}
      try { if(window.V6Sect) V6Sect.ensure(s); } catch(_){}
      try { if(window.V6Auction) V6Auction.ensure(s); } catch(_){}
      try { if(window.V8World) V8World.ensureAll(s); } catch(_){}
      try { if(window.V9Wire) V9Wire.ensureAll(s); } catch(_){}
      return s;
    };
  });

  console.log('\n[1] 文风爽文化、114 模板、标签/禁用词/结果播报与节奏');
  await runBlock(() => {
    const all = V7Plot.ALL;
    const tags = ['打脸','装逼','暴富','越级','收服','震惊','奇遇','捡漏','红颜','小弟'];
    const banned = /你选择了|命运的齿轮|岁月静好|冥冥之中|说不清的情绪|不知为何|忽然觉得|这一刻|与此同时|然而|只见|下一刻|空气中弥漫着|眼中闪过一丝|嘴角勾起|心中暗道/;
    const badHype = [], badBanned = [], badResult = [], resultErrors = [];
    for(const t of all){
      const raw = String(t.hype || (Array.isArray(t.hypes) ? t.hypes.join('|') : t.hypes) || '');
      if(!tags.some(tag => raw.includes(tag))) badHype.push(t.id);
      const copy = [t.title, t.text, t.desc].concat((t.choices || []).map(c => c && [c.label || c.text || '', c.sub || '', c.result || ''].join(' '))).join('\n');
      if(banned.test(copy)) badBanned.push(t.id);
      try {
        const s = window.__v9prep('style-result-' + t.id);
        delete s.v7Plot;
        delete s.v7Cosmos;
        const r = V7Plot.resolve(s, 'v7_plot_event', 0, { plotId:t.id });
        const rendered = r ? JSON.stringify(r) : '';
        if(!r || !/震惊值|叮[！!]/.test(rendered)) badResult.push(t.id);
      } catch (err) {
        resultErrors.push({ id:t.id, msg:String(err && err.message || err) });
      }
    }
    const base = () => {
      const s = window.__v9prep('style-pacing');
      delete s.v7Plot;
      delete s.v7Cosmos;
      s.sect = 'wanderer';
      s.flags = {};
      return s;
    };
    const s1 = base();
    const p1 = V7Plot.ensure(s1);
    const nonPay = all.filter(t => t.tier !== 'payoff' && V7Plot.available(s1, t));
    V7Plot.resolve(s1, 'v7_plot_event', 0, { plotId:nonPay[0].id });
    V7Plot.resolve(s1, 'v7_plot_event', 0, { plotId:nonPay[1].id });
    const forced = V7Plot.pickFor(s1, 'qa-force');
    const s2 = base();
    V7Plot.ensure(s2);
    const minors = all.filter(t => t.tier === 'minor' && V7Plot.available(s2, t));
    V7Plot.resolve(s2, 'v7_plot_event', 0, { plotId:minors[0].id });
    V7Plot.resolve(s2, 'v7_plot_event', 0, { plotId:minors[1].id });
    const afterMinors = V7Plot.pickFor(s2, 'qa-minors');
    const s3 = base();
    V7Plot.ensure(s3);
    const pays = all.filter(t => t.tier === 'payoff' && t.payoffType && V7Plot.available(s3, t));
    V7Plot.resolve(s3, 'v7_plot_event', 0, { plotId:pays[0].id });
    const afterPay = V7Plot.pickFor(s3, 'qa-payoff');
    const s4 = base();
    const p4 = V7Plot.ensure(s4);
    let picked = 0;
    for(let i = 0; i < 12; i++){
      const t = V7Plot.pickFor(s4, 'qa-seq-' + i);
      if(!t) break;
      V7Plot.resolve(s4, 'v7_plot_event', 0, { plotId:t.id });
      picked++;
      s4.worldMonths++;
    }
    const hist = (p4.history || []).filter(h => h && h.tier);
    let everyThree = true;
    for(let i = 0; i + 2 < hist.length; i++){
      if(!hist.slice(i, i + 3).some(h => h.tier === 'payoff')) everyThree = false;
    }
    let minorMax = 0, run = 0;
    for(const h of hist){
      if(h.tier === 'minor'){ run++; minorMax = Math.max(minorMax, run); } else run = 0;
    }
    return {
      total:all.length, badHype, badBanned, badResult, resultErrors,
      twoForced:{ since:p1.pacing && p1.pacing.sincePayoff, tier:forced && forced.tier, payoff:!!(forced && forced.payoffType) },
      minorTier:afterMinors && afterMinors.tier,
      afterPay:{ tier:afterPay && afterPay.tier, payoffType:afterPay && afterPay.payoffType, last:pays[0].payoffType },
      seq:{ picked, everyThree, minorMax, stage:hist.filter(h => h.stagePayoff).length, payoff:hist.filter(h => h.tier === 'payoff').length }
    };
  }, r => {
    assert(r.total === 114, 'V7Plot.ALL 仍为 114 个模板', r.total);
    assert(r.badHype.length === 0, '每个模板至少带一个合法 hype 标签', r.badHype.slice(0, 10));
    assert(r.badBanned.length === 0, '模板与选项没有文艺腔禁用词', r.badBanned.slice(0, 10));
    assert(r.resultErrors.length === 0 && r.badResult.length === 0, '114 个模板结果均含「震惊值 +N」或「叮！」播报', { errors:r.resultErrors.slice(0, 3), bad:r.badResult.slice(0, 10) });
    assert(r.twoForced.since === 2 && r.twoForced.tier === 'payoff' && r.twoForced.payoff, '连续两次非爽点后下一次强制爽点', r.twoForced);
    assert(r.minorTier !== 'minor', '连续两次小事后第三次不再抽小事', r.minorTier);
    assert(r.afterPay.tier !== 'payoff' || r.afterPay.payoffType !== r.afterPay.last, '同型爽点不连发', r.afterPay);
    assert(r.seq.picked === 12 && r.seq.everyThree && r.seq.minorMax <= 2 && r.seq.stage >= 1, '12 次推进满足每 3 次至少 1 爽点、小事≤2、阶段大爽已出现', r.seq);
  });

  console.log('\n[2] 六系统 + 爽点状态：纯 JSON、旧档惰性补齐、数组上限、tick 幂等');
  await runBlock(() => {
    const stateKeys = ['v9Hype', 'v9Fate', 'v9Sect', 'v9Auction', 'v9Arena', 'v9Crew', 'v9Secret'];
    const moduleKeys = ['V9Hype', 'V9Fate', 'V9Sect', 'V9Auction', 'V9Arena', 'V9Crew', 'V9Secret'];
    const fresh = window.__v9q.clone(window.__v9Base);
    fresh.created = true;
    V9Wire.ensureAll(fresh);
    const present = stateKeys.map(k => !!fresh[k] && typeof fresh[k] === 'object' && !Array.isArray(fresh[k]));
    const pure = stateKeys.every(k => window.__v9q.pure(fresh[k]));
    const versions = moduleKeys.map(k => window[k] && window[k].version);
    const old = window.__v9q.clone(fresh);
    stateKeys.forEach(k => delete old[k]);
    const keepBefore = JSON.stringify({
      stones:old.stones, age:old.ageMonths, seed:old.worldSeed, bag:old.bag, karma:old.karma,
      v7Plot:old.v7Plot, v8Combat:old.v8Combat
    });
    V9Wire.ensureAll(old);
    const keepAfter = JSON.stringify({
      stones:old.stones, age:old.ageMonths, seed:old.worldSeed, bag:old.bag, karma:old.karma,
      v7Plot:old.v7Plot, v8Combat:old.v8Combat
    });
    const recreated = stateKeys.every(k => old[k] && window.__v9q.pure(old[k]));

    const capState = window.__v9prep('v9-cap');
    function collectArrays(value, prefix, out, depth){
      if(depth > 3 || !value || typeof value !== 'object') return;
      if(Array.isArray(value)) return;
      for(const key of Object.keys(value)){
        const cur = value[key];
        const next = prefix + '.' + key;
        if(Array.isArray(cur)) out.push({ path:next, sample:cur.length ? cur[0] : null });
        else if(cur && typeof cur === 'object') collectArrays(cur, next, out, depth + 1);
      }
    }
    const paths = [];
    stateKeys.forEach(k => collectArrays(capState[k], k, paths, 0));
    for(const row of paths){
      const parts = row.path.split('.');
      let holder = capState;
      for(let i = 0; i < parts.length - 1; i++) holder = holder[parts[i]];
      const leaf = parts[parts.length - 1];
      const sample = row.sample;
      holder[leaf] = Array.from({ length:400 }, (_, i) => {
        if(typeof sample === 'string') return sample + i;
        if(sample && typeof sample === 'object' && !Array.isArray(sample)) return Object.assign(window.__v9q.clone(sample), { id:String((sample.id || 'qa') + i) });
        return { id:'qa' + i, at:1 };
      });
    }
    V9Wire.ensureAll(capState);
    function arrayLens(value, out, depth){
      if(depth > 5 || !value || typeof value !== 'object') return;
      if(Array.isArray(value)){ out.push(value.length); return; }
      for(const key of Object.keys(value)) arrayLens(value[key], out, depth + 1);
    }
    const lens = [];
    stateKeys.forEach(k => arrayLens(capState[k], lens, 0));
    const maxArray = lens.length ? Math.max(...lens) : 0;

    const tickState = window.__v9prep('v9-tick-idem');
    tickState.worldMonths = 120;
    V9Wire.tickAll(tickState, 121);
    const snap1 = JSON.stringify(window.__v9q.modulePick(tickState));
    const second = V9Wire.tickAll(tickState, 121);
    const snap2 = JSON.stringify(window.__v9q.modulePick(tickState));
    return {
      present, pure, versions, recreated, unchanged:keepBefore === keepAfter,
      arrayCount:paths.length, maxArray, tickSecond:second, tickSame:snap1 === snap2,
      version:window.CY_VERSION, build:window.CY_BUILD
    };
  }, r => {
    assert(r.version === '10.1.0' && r.build === 'chenyuan-v101-10.1.0', '版本与构建标识同步到 10.1.0 / chenyuan-v101-10.1.0', { version:r.version, build:r.build });
    assert(r.versions.every(v => v === '9.0.0'), '七个 v9 模块 API 版本均为 9.0.0', r.versions);
    assert(r.present.every(Boolean) && r.pure, 'ensureAll 后七个状态均为独立纯 JSON 对像', { present:r.present, pure:r.pure });
    assert(r.recreated && r.unchanged, '删除 v9 字段的旧档可惰性补齐，且不改写灵石/年龄/旧系统', { recreated:r.recreated, unchanged:r.unchanged });
    assert(r.arrayCount > 0 && r.maxArray <= 200, `所有状态数组有上限（膨胀 400 后最大长度 ${r.maxArray}）`, r.arrayCount);
    assert(r.tickSecond === 0 && r.tickSame, '同一月份重复 tickAll 幂等，不重复结算', { ret:r.tickSecond, same:r.tickSame });
  });

  console.log('\n[3] 核心流程：天命 / 宗门 / 拍卖 / 天骄榜 / 班底 / 秘境');
  await runBlock(() => {
    function fateFlow(){
      const s = window.__v9prep('v9-core-fate');
      const f = V9Fate.ensure(s);
      const b0 = window.__v9q.clone({ stones:s.stones, bag:s.bag, insight:s.insight, fate:f });
      const sign = V9Fate.sign(s);
      const signChanged = window.__v9q.diff(b0, { stones:s.stones, bag:s.bag, insight:s.insight, fate:f });
      const signReward = window.__v9q.numericGain(b0, { stones:s.stones, bag:s.bag, insight:s.insight, fate:f }) || !!(sign && ((sign.gains && sign.gains.length) || sign.text));
      const points0 = Number(f.points || 0);
      f.points = Math.max(points0, 5000);
      const beforeDraw = { points:Number(f.points || 0), drawCount:Number(f.drawCount || 0), pity:Number(f.pity || 0) };
      const draw = V9Fate.draw(s, 1);
      const drawRes = {
        ok:window.__v9q.ok(draw),
        costOrCount:Number(f.points || 0) < beforeDraw.points || Number(f.drawCount || 0) > beforeDraw.drawCount || Number(f.pity || 0) !== beforeDraw.pity,
        text:!!(draw && (draw.text || draw.name || (draw.gains && draw.gains.length) || draw.item))
      };
      let buy = null, buyDeduct = false;
      f.points = 10000;
      const shop = window.__v9q.entities(V9Fate.shopList(s));
      for(const item of shop){
        if(!item || item.id == null) continue;
        const p0 = Number(f.points || 0);
        const r = V9Fate.buy(s, item.id);
        if(window.__v9q.ok(r)){
          buy = r;
          buyDeduct = Number(f.points || 0) < p0;
          break;
        }
      }
      return {
        signOk:window.__v9q.ok(sign), signChanged, signReward,
        drawOk:drawRes.ok, drawCostOrCount:drawRes.costOrCount, drawText:drawRes.text,
        shopCount:shop.length, buyOk:!!buy, buyDeduct
      };
    }

    function sectFlow(){
      const s = window.__v9prep('v9-core-sect');
      const st = V9Sect.ensure(s);
      s.realm = 30; s.layer = 9;
      st.contribution = 1000000; st.prestige = 1000000;
      st.bestPlace = 1;
      if(s.v6Sect){
        s.v6Sect.contribution = Math.max(1000000, Number(s.v6Sect.contribution || 0));
        s.v6Sect.prestige = Math.max(1000000, Number(s.v6Sect.prestige || 0));
        s.v6Sect.tournamentRank = 1;
      }
      const rank0 = JSON.stringify({ rank:st.rank, title:st.title });
      const promote = V9Sect.promote(s);
      const promoted = window.__v9q.ok(promote) && JSON.stringify({ rank:st.rank, title:st.title }) !== rank0;

      const ts = window.__v9prep('v9-core-sect-tour');
      V9Sect.ensure(ts);
      let tournament = null, tournamentChanged = false;
      for(let m = 121; m <= 168 && !tournament; m++){
        ts.worldMonths = m;
        V9Sect.tick(ts, m);
        const before = JSON.stringify({ t:ts.v9Sect.tournament, rank:ts.v9Sect.rank, prestige:ts.v9Sect.prestige, contribution:ts.v9Sect.contribution, history:ts.v9Sect.history, stones:ts.stones, bag:ts.bag });
        const r = V9Sect.enterTournament(ts);
        if(window.__v9q.ok(r)){
          const after = JSON.stringify({ t:ts.v9Sect.tournament, rank:ts.v9Sect.rank, prestige:ts.v9Sect.prestige, contribution:ts.v9Sect.contribution, history:ts.v9Sect.history, stones:ts.stones, bag:ts.bag });
          if(before !== after){ tournament = r; tournamentChanged = true; }
        }
      }

      const ds = window.__v9prep('v9-core-sect-defend');
      const d = V9Sect.ensure(ds);
      let defend = null, defendChanged = false;
      for(let m = 121; m <= 168 && !defend; m++){
        ds.worldMonths = m;
        V9Sect.tick(ds, m);
        const rival = (d.rivals || []).find(x => x && x.id);
        if(!rival) continue;
        const before = JSON.stringify(ds.v9Sect);
        const r = V9Sect.defend(ds, rival.id);
        if(window.__v9q.ok(r) && before !== JSON.stringify(ds.v9Sect)){ defend = r; defendChanged = true; }
      }
      if(!defend){
        d.rivals.push({ id:'qa_rival', name:'试剑宗', power:1, strength:1, hp:10, rank:1 });
        const before = JSON.stringify(ds.v9Sect);
        const r = V9Sect.defend(ds, 'qa_rival');
        defend = window.__v9q.ok(r) ? r : null;
        defendChanged = !!defend && before !== JSON.stringify(ds.v9Sect);
      }

      const recruitOpts = [
        { id:'qa_disciple', name:'试炼天骄', kind:'天骄', talent:'天骄', cost:0, price:0 },
        { name:'试炼天骄', talent:'天骄' }, '天骄', undefined
      ];
      let recruit = null, recruitState = null;
      for(const opt of recruitOpts){
        const cs = window.__v9prep('v9-core-sect-recruit');
        const cst = V9Sect.ensure(cs);
        cs.stones = 1000000;
        const n0 = (cst.disciples || []).length;
        const r = V9Sect.recruit(cs, opt);
        if(window.__v9q.ok(r) && (cst.disciples || []).length > n0){
          recruit = r; recruitState = cs; break;
        }
      }
      let growth = false;
      if(recruitState){
        const growthOf = s => (s.v9Sect.disciples || []).map(x => Number(x.skill || 0) + ':' + Number(x.realm || 0));
        const beforePower = growthOf(recruitState);
        recruitState.worldMonths += 1;
        V9Sect.tick(recruitState, recruitState.worldMonths);
        const afterPower = growthOf(recruitState);
        growth = JSON.stringify(afterPower) !== JSON.stringify(beforePower);
      }

      const facilityIds = [];
      const fs0 = window.__v9prep('v9-core-sect-fac');
      const fst0 = V9Sect.ensure(fs0);
      Object.keys(fst0.facilities || {}).forEach(k => facilityIds.push(k));
      ['mine','danfang','lingtian','trade','arena','矿脉','丹房','灵田','商队','演武场'].forEach(k => {
        if(!facilityIds.includes(k)) facilityIds.push(k);
      });
      let upgrade = null, upgradeChanged = false, upgradePaid = false;
      for(const id of facilityIds){
        const us = window.__v9prep('v9-core-sect-upgrade-' + id);
        const ust = V9Sect.ensure(us);
        us.stones = 1000000; ust.contribution = 1000000; ust.prestige = 1000000;
        const beforeFac = JSON.stringify(ust.facilities);
        const beforeRes = JSON.stringify({ stones:us.stones, contribution:ust.contribution, bag:us.bag });
        const r = V9Sect.upgradeFacility(us, id);
        if(window.__v9q.ok(r) && beforeFac !== JSON.stringify(ust.facilities)){
          upgrade = r;
          upgradeChanged = true;
          upgradePaid = beforeRes !== JSON.stringify({ stones:us.stones, contribution:ust.contribution, bag:us.bag });
          break;
        }
      }
      return {
        promote:window.__v9q.ok(promote), promoted,
        tournament:!!tournament, tournamentChanged,
        defend:!!defend, defendChanged,
        recruit:!!recruit, growth,
        upgrade:!!upgrade, upgradeChanged, upgradePaid
      };
    }

    function auctionFlow(){
      function lotsOf(s){
        return window.__v9q.entities(V9Auction.lotList(s)).filter(x => x && x.id != null);
      }
      function seedAuction(seed, month){
        const s = window.__v9prep(seed);
        s.worldMonths = month || 120;
        const a = V9Auction.ensure(s);
        a.invites = 9;
        a.reputation = 60;
        a.luck = 50;
        s.stones = 1000000;
        V9Auction.tick(s, s.worldMonths);
        if(!a.active || !a.lots.length) V9Auction.enter(s, 'normal');
        return { s, a, lots:lotsOf(s) };
      }
      function priceOf(lot){
        return Math.max(1, Number(lot.currentBid || lot.price || lot.current || 10));
      }

      let bidOk = false, bidChanged = false, bidDebug = null;
      const bs = seedAuction('v9-core-auction-bid', 120);
      if(bs.lots.length){
        const lot = bs.lots[0];
        const amount = priceOf(lot) * 2 + 100;
        const before = JSON.stringify({ bids:bs.a.bids, lots:bs.a.lots, stones:bs.s.stones });
        const r = V9Auction.bid(bs.s, lot.id, amount);
        bidOk = window.__v9q.ok(r);
        bidChanged = before !== JSON.stringify({ bids:bs.a.bids, lots:bs.a.lots, stones:bs.s.stones });
        bidDebug = r;
      }

      let appraiseOk = false, appraiseChanged = false;
      let bargainOk = false, bargainPaid = false, bargainGain = false, bargainDebug = null;
      for(let seedNo = 0; seedNo < 24 && !bargainOk; seedNo++){
        const as = seedAuction('v9-bargain-' + seedNo, 120);
        if(!as.lots.length) continue;
        for(const lot of as.lots){
          const beforeApp = JSON.stringify({ appraisal:as.a.appraisal, lots:as.a.lots, stones:as.s.stones, insight:as.s.insight, history:as.a.history });
          const ar = V9Auction.appraise(as.s, lot.id);
          if(window.__v9q.ok(ar)){
            appraiseOk = true;
            appraiseChanged = beforeApp !== JSON.stringify({ appraisal:as.a.appraisal, lots:as.a.lots, stones:as.s.stones, insight:as.s.insight, history:as.a.history });
          }
          if(!window.__v9q.ok(ar) || ar.quality !== 'hidden') continue;
          const p0 = Number(as.s.stones || 0);
          const luck0 = Number(as.a.luck || 0), rep0 = Number(as.a.reputation || 0);
          const relic0 = JSON.stringify({ bag:as.s.bag, armory:as.s.v7Armory, dao:as.s.v7Dao, insight:as.s.insight });
          const br = V9Auction.buyout(as.s, lot.id);
          if(window.__v9q.ok(br)){
            bargainOk = true;
            bargainPaid = Number(as.s.stones || 0) < p0;
            bargainGain = Number(as.a.luck || 0) > luck0 || Number(as.a.reputation || 0) > rep0 ||
              relic0 !== JSON.stringify({ bag:as.s.bag, armory:as.s.v7Armory, dao:as.s.v7Dao, insight:as.s.insight });
            bargainDebug = { quality:ar.quality, value:ar.value, price:br.price, paid:br.ok, win:br.win, text:br.text };
            break;
          }
        }
      }

      let finaleOk = false, finaleChanged = false, finaleState = null;
      for(let seedNo = 0; seedNo < 8 && !finaleOk; seedNo++){
        const fs = seedAuction('v9-finale-' + seedNo, 120);
        if(!fs.lots.length) continue;
        const listedText = JSON.stringify(fs.lots) + ' ' + V9Auction.panelHtml(fs.s);
        if(!/压轴|finale|featured|highlight|headline|压箱/i.test(listedText)) continue;
        const lot = fs.lots.find(x => x.finale === true || /压轴|finale|featured|highlight|headline|压箱/i.test(JSON.stringify(x))) || fs.lots[fs.lots.length - 1];
        const before = JSON.stringify({ lots:fs.a.lots, bids:fs.a.bids, stones:fs.s.stones, history:fs.a.history });
        const br = V9Auction.buyout(fs.s, lot.id);
        const rr = window.__v9q.ok(br) ? br : V9Auction.bid(fs.s, lot.id, priceOf(lot) * 3 + 1000);
        if(window.__v9q.ok(rr) && before !== JSON.stringify({ lots:fs.a.lots, bids:fs.a.bids, stones:fs.s.stones, history:fs.a.history })){
          finaleOk = true; finaleChanged = true; finaleState = fs.s;
        }
      }

      let ambushOk = false, ambushChanged = false, ambushDebug = null;
      const markedStates = [];
      if(finaleState) markedStates.push(window.__v9q.clone(finaleState));
      for(let seedNo = 0; seedNo < 12; seedNo++){
        const ss = seedAuction('v9-ambush-' + seedNo, 120);
        const heavy = ss.lots.find(x => x.finale === true || /压轴|finale|帝经|神兵|仙丹|传承/i.test(JSON.stringify(x))) || ss.lots[ss.lots.length - 1];
        if(heavy && !ss.a.marked) V9Auction.buyout(ss.s, heavy.id);
        markedStates.push(ss.s);
      }
      for(const s of markedStates){
        if(!s || !s.v9Auction || !s.v9Auction.marked || s.v9Auction.marked.resolved) continue;
        const before = JSON.stringify({ stones:s.stones, hp:s.hp, combat:s.v8Combat || {}, rep:s.v9Auction.reputation });
        const r = V9Auction.ambush(s);
        const after = JSON.stringify({ stones:s.stones, hp:s.hp, combat:s.v8Combat || {}, rep:s.v9Auction.reputation });
        const changed = before !== after || !!r.win;
        ambushOk = window.__v9q.ok(r) && /截杀/.test(String(r.text || '')) && changed;
        ambushChanged = ambushOk;
        ambushDebug = { win:r.win, gains:r.gains, costs:r.costs, text:r.text };
        if(ambushOk) break;
      }
      return {
        bidOk, bidChanged, bidDebug,
        appraiseOk, appraiseChanged,
        bargainOk, bargainPaid, bargainGain, bargainDebug,
        finaleOk, finaleChanged,
        ambushOk, ambushChanged, ambushDebug
      };
    }

    function arenaFlow(){
      function boardTargets(s){
        const b = V9Arena.board(s);
        const rows = b && Array.isArray(b.total) ? b.total : window.__v9q.entities(b);
        return rows.filter(x => x && x.id != null && !x.isPlayer && x.canChallenge !== false &&
          !/^me$|^player$|^你$/i.test(String(x.id)) && x.me !== true && x.name !== '你');
      }
      let challengeOk = false, challengeEffect = false, challengeDebug = null;
      for(let seedNo = 0; seedNo < 12 && !challengeOk; seedNo++){
        const s = window.__v9prep('v9-arena-challenge-' + seedNo);
        const a = V9Arena.ensure(s);
        s.realm = 30; s.layer = 9;
        const targets = boardTargets(s);
        for(const target of targets.slice(0, 4)){
          const before = JSON.stringify({ wins:a.wins, losses:a.losses, rank:a.rank, points:a.points, history:a.history, challenges:a.challenges });
          const r = V9Arena.challenge(s, target.id);
          if(window.__v9q.ok(r) && before !== JSON.stringify({ wins:a.wins, losses:a.losses, rank:a.rank, points:a.points, history:a.history, challenges:a.challenges })){
            challengeOk = true; challengeEffect = true; challengeDebug = r; break;
          }
        }
      }

      let tournamentOk = false, tournamentEffect = false, tournamentDebug = null;
      for(let seedNo = 0; seedNo < 8 && !tournamentOk; seedNo++){
        const s = window.__v9prep('v9-arena-tour-' + seedNo);
        const a = V9Arena.ensure(s);
        s.realm = 30; s.layer = 9;
        s.worldMonths = 123;
        V9Arena.tick(s, 123);
        const before = JSON.stringify({ rank:a.rank, points:a.points, wins:a.wins, losses:a.losses, season:a.season, history:a.history, challenges:a.challenges, bets:a.bets });
        const r = V9Arena.enterTournament(s);
        if(window.__v9q.ok(r) && before !== JSON.stringify({ rank:a.rank, points:a.points, wins:a.wins, losses:a.losses, season:a.season, history:a.history, challenges:a.challenges, bets:a.bets })){
          tournamentOk = true; tournamentEffect = true;
          tournamentDebug = { placement:r.placement, champion:r.champion && r.champion.name, text:r.text };
          break;
        }
      }

      let betOk = false, betEffect = false;
      for(let seedNo = 0; seedNo < 10 && !betOk; seedNo++){
        const s = window.__v9prep('v9-arena-bet-' + seedNo);
        const a = V9Arena.ensure(s);
        s.stones = 1000000;
        const target = boardTargets(s)[0];
        if(!target) continue;
        const before = JSON.stringify({ stones:s.stones, bets:a.bets, points:a.points, history:a.history });
        const r = V9Arena.bet(s, { kind:'duel', targetId:target.id, amount:1000 });
        const after = JSON.stringify({ stones:s.stones, bets:a.bets, points:a.points, history:a.history });
        if(window.__v9q.ok(r) && before !== after){ betOk = true; betEffect = true; break; }
      }

      let rewardOk = false, rewardEffect = false;
      const rs = window.__v9prep('v9-arena-reward');
      const ra = V9Arena.ensure(rs);
      ra.rank = 1; ra.points = 99999; ra.season = 1;
      for(let m = 121; m <= 132 && !rewardOk; m++){
        const s0 = Number(rs.stones || 0), p0 = Number(ra.points || 0);
        rs.worldMonths = m;
        V9Arena.tick(rs, m);
        if(Number(rs.stones || 0) > s0 && Number(ra.points || 0) > p0 && ra.lastReward && ra.lastReward.at === m){
          rewardOk = true; rewardEffect = true;
        }
      }
      return {
        challengeOk, challengeEffect, challengeDebug,
        tournamentOk, tournamentEffect, tournamentDebug,
        betOk, betEffect,
        rewardOk, rewardEffect
      };
    }

    function crewFlow(){
      const s = window.__v9prep('v9-core-crew');
      const c = V9Crew.ensure(s);
      c.reds.push({ id:'red_qa', name:'苏挽月', archetype:'剑仙', favor:10, stage:'相识', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      const stones0 = s.stones, favor0 = c.reds[0].favor;
      const gift = V9Crew.gift(s, 'red_qa');
      const favorOk = window.__v9q.ok(gift) && c.reds[0].favor > favor0 && s.stones < stones0;

      let recruit = null, recruitCount = 0;
      const cands = V9Crew.candidates(s);
      for(const cand of cands.slice(0, 3)){
        const before = c.reds.length + c.followers.length + c.disciples.length;
        const r = V9Crew.recruit(s, cand.id);
        if(window.__v9q.ok(r) && before < c.reds.length + c.followers.length + c.disciples.length){
          recruit = r; recruitCount++; break;
        }
      }

      withTrouble: {
        c.reds[0].trouble = '被欺';
        const hp0 = s.hp, f0 = c.reds[0].favor;
        const rescue = V9Crew.rescue(s, 'red_qa');
        const ok = window.__v9q.ok(rescue) && c.reds[0].trouble === '' && c.reds[0].favor > f0 && s.hp < hp0;
        var rescueOk = ok;
      }

      c.reds.push({ id:'red_qa2', name:'洛红衣', archetype:'魔女', favor:80, stage:'倾心', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      c.reds[0].favor = Math.max(80, c.reds[0].favor);
      c.reds[0].stage = '倾心';
      const j0 = Number(c.jealousy || 0);
      s.worldMonths += 1;
      V9Crew.tick(s, s.worldMonths);
      const jealousOk = Number(c.jealousy || 0) > j0;
      return { favorOk, recruitOk:!!recruit, recruitCount, rescueOk, jealousOk };
    }

    function secretFlow(){
      const s = window.__v9prep('v9-core-secret');
      const sec = V9Secret.ensure(s);
      s.worldMonths = 120;
      V9Secret.tick(s, 120);
      const opened = V9Secret.openList(s);
      const openOk = opened.length > 0 && opened[0].id && opened[0].type && opened[0].rule && opened[0].closeAt > opened[0].openAt;
      let enterOk = false, exploreOk = false, seizeOk = false, inheritOk = false, rankOk = false;
      if(opened.length){
        const en = V9Secret.enter(s, opened[0].id);
        enterOk = window.__v9q.ok(en) && !!sec.run;
        const ex = V9Secret.explore(s);
        exploreOk = window.__v9q.ok(ex) && Number(sec.run && sec.run.depth || 0) >= 1;
        if(sec.run){
          sec.run.rival = { id:'riv_qa', name:'厉寒山', power:3 };
          const hp0 = s.hp, relics0 = sec.relics.length;
          const sz = V9Secret.seize(s);
          seizeOk = window.__v9q.ok(sz) && (sec.relics.length > relics0 || s.hp < hp0 || sec.run.rival === null);
          sec.run.coreFound = true;
          const ins0 = Number(s.insight || 0);
          const inh = V9Secret.inherit(s);
          inheritOk = window.__v9q.ok(inh) && Number(s.insight || 0) > ins0 && sec.relics.some(x => /传承/.test(String(x.type || x.name || '')));
        }
        const rk = V9Secret.rank(s);
        rankOk = rk && Number(rk.score || 0) > 0 && Array.isArray(rk.top) && rk.top.some(x => x && x.me);
      }
      return { openOk, enterOk, exploreOk, seizeOk, inheritOk, rankOk };
    }

    return { fate:fateFlow(), sect:sectFlow(), auction:auctionFlow(), arena:arenaFlow(), crew:crewFlow(), secret:secretFlow() };
  }, r => {
    assert(r.fate.signOk && r.fate.signChanged && r.fate.signReward, '天命签到成功并产生真实资源/连签收益', r.fate);
    assert(r.fate.drawOk && r.fate.drawCostOrCount && r.fate.drawText, '天命抽奖可执行，扣点或累计保底并产出结果', r.fate);
    assert(r.fate.shopCount > 0 && r.fate.buyOk && r.fate.buyDeduct, '天命商城可兑换且真实扣除天命点', r.fate);
    assert(r.sect.promote && r.sect.promoted, '宗门晋升成功且职级/称号发生变化', r.sect);
    assert(r.sect.tournament && r.sect.tournamentChanged, '宗门大比可报名/推进并改变状态', r.sect);
    assert(r.sect.defend && r.sect.defendChanged, '宗门踢馆/护宗可结算并改变战争/资源状态', r.sect);
    assert(r.sect.recruit && r.sect.growth, '宗门可收徒且弟子月度成长生效', r.sect);
    assert(r.sect.upgrade && r.sect.upgradeChanged && r.sect.upgradePaid, '宗门产业可升级并支付真实成本', r.sect);
    assert(r.auction.bidOk && r.auction.bidChanged, '拍卖竞价成功且记录领先者/报价变化', r.auction);
    assert(r.auction.appraiseOk && r.auction.appraiseChanged, '拍卖鉴宝真实改变鉴定/估值/成本', r.auction);
    assert(r.auction.bargainOk && r.auction.bargainPaid && r.auction.bargainGain, '拍卖捡漏可低价拿下真品并产生收益', r.auction);
    assert(r.auction.finaleOk && r.auction.finaleChanged, '压轴拍品存在并可竞价/一口价拿下', r.auction);
    assert(r.auction.ambushOk && r.auction.ambushChanged, '拍下重宝后的截杀/伏杀结算接入战斗并产生代价', r.auction);
    assert(r.arena.challengeOk && r.arena.challengeEffect, '天骄榜越级挑战可结算并改变战绩/排名', r.arena);
    assert(r.arena.tournamentOk && r.arena.tournamentEffect, '诸天擂台可进行并改变赛季/战绩/奖励', r.arena);
    assert(r.arena.betOk && r.arena.betEffect, '擂台赌斗可下注并产生资金/赌注变化', r.arena);
    assert(r.arena.rewardOk && r.arena.rewardEffect, '天骄榜排名月度奖励可实际发放', r.arena);
    assert(r.crew.favorOk, '红颜送礼提升好感并扣除灵石', r.crew);
    assert(r.crew.recruitOk && r.crew.recruitCount === 1, '班底可收服候选并写入对应名单', r.crew);
    assert(r.crew.rescueOk, '红颜/班底受欺时可救场，清除麻烦并支付气血代价', r.crew);
    assert(r.crew.jealousOk, '多位红颜倾心后月度吃醋值真实上升', r.crew);
    assert(r.secret.openOk, '秘境按时开启，含类型/规则/危险/截止月', r.secret);
    assert(r.secret.enterOk && r.secret.exploreOk, '秘境可进入并探索，进度真实推进', r.secret);
    assert(r.secret.seizeOk, '秘境夺宝遭遇对手可结算，得宝或付出气血代价', r.secret);
    assert(r.secret.inheritOk, '秘境核心传承可得宝物并提升悟性', r.secret);
    assert(r.secret.rankOk, '秘境排名含积分与玩家名次', r.secret);
  });

  console.log('\n[4] 至少 8 条真实可跑的跨系统联动');
  await runBlock(() => {
    const out = {};
    function chain(name, fn){
      try { out[name] = !!fn(); } catch (_) { out[name] = false; }
    }
    function auctionOf(seed){
      const s = window.__v9prep(seed);
      const a = V9Auction.ensure(s);
      a.invites = 9; a.reputation = 60; a.luck = 50;
      s.stones = 1000000;
      V9Auction.enter(s, 'normal');
      return { s, a, lots:window.__v9q.entities(V9Auction.lotList(s)) };
    }
    chain('hype_to_fate', () => {
      const s = window.__v9prep('v9-chain-hype-fate');
      const h = V9Hype.ensure(s), f = V9Fate.ensure(s);
      const p0 = Number(f.points || 0), v0 = Number(h.value || 0);
      V9Hype.onHype(s, '打脸', 'minor', '验收打脸一');
      const p1 = Number(f.points || 0);
      V9Hype.onHype(s, '打脸', 'minor', '验收打脸二');
      V9Hype.onHype(s, '打脸', 'minor', '验收打脸三');
      const titles = V9Fate.titles(s);
      return p1 > p0 && Number(f.points || 0) > p1 && Number(h.value || 0) > v0 && titles.indexOf('青冥第一狠人') >= 0;
    });
    chain('fate_shop_to_dao', () => {
      const s = window.__v9prep('v9-chain-fate-dao');
      const f = V9Fate.ensure(s);
      const dao = V7Dao.ensure(s);
      f.points = 1000;
      const frag0 = JSON.stringify(dao.fragments || {});
      const bag0 = Number((s.bag || {}).dijingFragment || 0);
      const r = V9Fate.buy(s, 'dijing_fragment');
      return window.__v9q.ok(r) && JSON.stringify(dao.fragments || {}) !== frag0 && Number((s.bag || {}).dijingFragment || 0) > bag0;
    });
    chain('fate_shop_to_armory', () => {
      const s = window.__v9prep('v9-chain-fate-armory');
      const f = V9Fate.ensure(s);
      const arm = V7Armory.ensure(s);
      f.points = 1000;
      const before = Number((arm.materials || {}).star || 0);
      const r = V9Fate.buy(s, 'shenbing_blueprint');
      return window.__v9q.ok(r) && Number((arm.materials || {}).star || 0) > before;
    });
    chain('fate_shop_to_sect', () => {
      const s = window.__v9prep('v9-chain-fate-sect');
      const f = V9Fate.ensure(s), st = V9Sect.ensure(s);
      f.points = 1000;
      const c0 = Number(st.contribution || 0);
      const r = V9Fate.buy(s, 'sect_contribution');
      return window.__v9q.ok(r) && Number(st.contribution || 0) > c0;
    });
    chain('sect_industry_to_trade', () => {
      const s = window.__v9prep('v9-chain-sect-trade');
      V9Sect.ensure(s);
      const tr = V8Trade.ensure(s);
      const before = JSON.stringify({ worlds:tr.worlds, history:tr.history });
      s.worldMonths += 1;
      V9Sect.tick(s, s.worldMonths);
      return before !== JSON.stringify({ worlds:tr.worlds, history:tr.history });
    });
    chain('sect_disciples_to_combat', () => {
      const s = window.__v9prep('v9-chain-sect-combat');
      const st = V9Sect.ensure(s);
      V9Arena.ensure(s);
      s.stones = 1000000;
      const aid0 = V9Sect.aidPower(s), pow0 = V9Arena.playerPower(s);
      const r = V9Sect.recruit(s, { quality:'tianjiao' });
      return window.__v9q.ok(r) && V9Sect.aidPower(s) > aid0 && V9Arena.playerPower(s) > pow0 && st.disciples.length > 0;
    });
    chain('sect_exchange_to_dao', () => {
      const s = window.__v9prep('v9-chain-sect-dao');
      const st = V9Sect.ensure(s), dao = V7Dao.ensure(s);
      st.contribution = 1000;
      const before = JSON.stringify(dao.fragments || {});
      const r = V9Sect.exchange(s, 'fragment');
      return window.__v9q.ok(r) && JSON.stringify(dao.fragments || {}) !== before && st.contribution < 1000;
    });
    chain('sect_exchange_to_armory', () => {
      const s = window.__v9prep('v9-chain-sect-armory');
      const st = V9Sect.ensure(s), arm = V7Armory.ensure(s);
      st.contribution = 1000;
      const before = JSON.stringify(arm.materials || {});
      const r = V9Sect.exchange(s, 'material');
      return window.__v9q.ok(r) && JSON.stringify(arm.materials || {}) !== before;
    });
    chain('auction_buy_to_dao', () => {
      for(let i = 0; i < 16; i++){
        const { s, lots } = auctionOf('v9-chain-auction-dao-' + i);
        const dao = V7Dao.ensure(s);
        const lot = lots.find(x => (x.kind === 'book' || x.kind === 'map') && x.status === 'open');
        if(!lot) continue;
        const before = JSON.stringify(dao.fragments || {});
        const r = V9Auction.buyout(s, lot.id);
        if(window.__v9q.ok(r) && JSON.stringify(dao.fragments || {}) !== before) return true;
      }
      return false;
    });
    chain('auction_buy_to_armory', () => {
      for(let i = 0; i < 16; i++){
        const { s, lots } = auctionOf('v9-chain-auction-armory-' + i);
        const arm = V7Armory.ensure(s);
        const lot = lots.find(x => (x.kind === 'weapon' || x.kind === 'ore') && x.status === 'open');
        if(!lot) continue;
        const before = JSON.stringify(arm.materials || {});
        const r = V9Auction.buyout(s, lot.id);
        if(window.__v9q.ok(r) && JSON.stringify(arm.materials || {}) !== before) return true;
      }
      return false;
    });
    chain('auction_buy_to_trade', () => {
      const { s, lots } = auctionOf('v9-chain-auction-trade');
      const tr = V8Trade.ensure(s);
      const lot = lots.find(x => x.status === 'open');
      if(!lot) return false;
      const before = JSON.stringify({ worlds:tr.worlds, history:tr.history });
      const r = V9Auction.buyout(s, lot.id);
      return window.__v9q.ok(r) && before !== JSON.stringify({ worlds:tr.worlds, history:tr.history });
    });
    chain('auction_black_to_wanted', () => {
      const s = window.__v9prep('v9-chain-auction-wanted');
      V9Auction.ensure(s);
      s.stones = 1000000;
      const p = V8Politics.ensure(s);
      const wid = (s.v7Cosmos && s.v7Cosmos.currentWorldId) || 'qingming';
      const w = p.worlds[wid] || p.worlds.qingming;
      const f0 = w && w.factions && w.factions[0];
      if(!f0) return false;
      const bm = V9Auction.blackMarket(s);
      const lot = bm.lots.find(x => Number(x.risk) > 0 && !x.sold);
      if(!lot) return false;
      const wanted0 = Number(f0.wanted || 0);
      const r = V9Auction.buyBlack(s, lot.id);
      return window.__v9q.ok(r) && Number(f0.wanted || 0) > wanted0;
    });
    chain('auction_ambush_to_combat', () => {
      for(let i = 0; i < 8; i++){
        const { s, a, lots } = auctionOf('v9-chain-auction-ambush-' + i);
        const fin = lots.find(x => x.finale === true);
        if(!fin) continue;
        V9Auction.buyout(s, fin.id);
        if(!a.marked || a.marked.resolved) continue;
        const before = JSON.stringify(s.v8Combat || {});
        const r = V9Auction.ambush(s);
        if(window.__v9q.ok(r) && before !== JSON.stringify(s.v8Combat || {})) return true;
      }
      return false;
    });
    chain('arena_to_politics', () => {
      for(let i = 0; i < 30; i++){
        const s = window.__v9prep('v9-chain-arena-politics-' + i);
        V9Arena.ensure(s);
        s.realm = 30; s.layer = 9;
        const p = V8Politics.ensure(s);
        const target = V9Arena.board(s).total.find(x => x && !x.isPlayer && x.canChallenge !== false);
        if(!target) continue;
        const before = JSON.stringify(p.worlds);
        const r = V9Arena.challenge(s, target.id);
        if(window.__v9q.ok(r) && r.win && before !== JSON.stringify(p.worlds)) return true;
      }
      return false;
    });
    chain('arena_title_to_build', () => {
      const s = window.__v9prep('v9-chain-arena-build');
      const a = V9Arena.ensure(s);
      V8World.ensureAll(s);
      const before = V8Build.modifiers(s, 'battle');
      a.rank = 1;
      V9Arena.board(s);
      const bonus = V9Arena.titleBonus(s);
      const after = V8Build.modifiers(s, 'battle');
      return Number(bonus.power || 0) > 0 &&
        (Number(after.power || 0) > Number(before.power || 0) || Number(after.guard || 0) > Number(before.guard || 0));
    });
    chain('arena_title_to_auction_price', () => {
      const s = window.__v9prep('v9-chain-arena-price');
      const a = V9Arena.ensure(s);
      const auc = V9Auction.ensure(s);
      auc.tier = 0; auc.reputation = 60; auc.invites = 9;
      s.stones = 1000000;
      V9Auction.enter(s, 'normal');
      const lot0 = window.__v9q.entities(V9Auction.lotList(s)).find(x => x.status === 'open');
      if(!lot0) return false;
      const price0 = Number(lot0.buyout || 0);
      a.rank = 1;
      V9Arena.board(s);
      const bonus = V9Arena.titleBonus(s);
      const lot1 = window.__v9q.entities(V9Auction.lotList(s)).find(x => x.id === lot0.id);
      return Number(bonus.price || 0) > 0 && Number(lot1 && lot1.buyout || 0) > 0 && Number(lot1.buyout) < price0;
    });
    chain('crew_to_combat', () => {
      const s = window.__v9prep('v9-chain-crew-combat');
      const c = V9Crew.ensure(s);
      const base = V8Build.modifiers(s, 'battle');
      c.reds.push({ id:'red_dp', name:'白清歌', archetype:'丹师', favor:90, stage:'道侣', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      c.followers.push({ id:'fol_f', name:'陈小刀', origin:'散修', specialty:'战斗', loyalty:80, power:8, level:5, alive:true, status:'在侧', trouble:'' });
      const after = V8Build.modifiers(s, 'battle');
      return Number(after.power || 0) > Number(base.power || 0) && Number(after.guard || 0) >= 0;
    });
    chain('crew_to_hype', () => {
      const s = window.__v9prep('v9-chain-crew-hype');
      const c = V9Crew.ensure(s);
      V9Hype.ensure(s);
      const v0 = V9Hype.value(s);
      c.reds.push({ id:'red_h', name:'林晚照', archetype:'剑仙', favor:75, stage:'倾心', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      s.stones = 1000000;
      const r = V9Crew.confess(s, 'red_h');
      return window.__v9q.ok(r) && V9Hype.value(s) > v0;
    });
    chain('crew_to_bonds', () => {
      const s = window.__v9prep('v9-chain-crew-bonds');
      const c = V9Crew.ensure(s);
      c.reds.push({ id:'red_b', name:'验收红颜·云若', archetype:'剑仙', favor:50, stage:'好感', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      s.stones = 1000000;
      const before = JSON.stringify(V8Bonds.list(s));
      const r = V9Crew.gift(s, 'red_b');
      const after = V8Bonds.list(s);
      return window.__v9q.ok(r) && JSON.stringify(after) !== before && after.some(x => x && x.name === '验收红颜·云若');
    });
    chain('secret_to_armory', () => {
      const s = window.__v9prep('v9-chain-secret-armory');
      const sec = V9Secret.ensure(s), arm = V7Armory.ensure(s);
      sec.relics.push({ id:'rl_ore', name:'神兵胚', type:'神兵胚', value:40, at:120, used:false });
      const before = Number((arm.materials || {}).star || 0);
      const r = V9Secret.useRelic(s, 'rl_ore');
      return window.__v9q.ok(r) && Number((arm.materials || {}).star || 0) > before;
    });
    chain('secret_to_dao', () => {
      const s = window.__v9prep('v9-chain-secret-dao');
      const sec = V9Secret.ensure(s), dao = V7Dao.ensure(s);
      sec.relics.push({ id:'rl_frag', name:'帝经残页', type:'帝经残页', value:20, at:120, used:false });
      const before = JSON.stringify(dao.fragments || {});
      const r = V9Secret.useRelic(s, 'rl_frag');
      return window.__v9q.ok(r) && JSON.stringify(dao.fragments || {}) !== before;
    });
    chain('secret_to_alchemy', () => {
      for(let i = 0; i < 20; i++){
        const s = window.__v9prep('v9-chain-secret-alchemy-' + i);
        const sec = V9Secret.ensure(s);
        sec.relics.push({ id:'rl_herb', name:'仙草', type:'仙草', value:20, at:120, used:false });
        s.bag = s.bag || {}; s.bag.lingcao = 0;
        const r = V9Secret.useRelic(s, 'rl_herb');
        if(!window.__v9q.ok(r) || Number(s.bag.lingcao || 0) < 2) continue;
        V7Alchemy.ensure(s);
        V7Alchemy.learn(s, 'qi');
        const pill0 = Number(s.bag.qiPill || 0);
        const brew = V7Alchemy.brew(s, 'qi', '文火');
        if(window.__v9q.ok(brew) && Number(s.bag.qiPill || 0) > pill0) return true;
      }
      return false;
    });
    chain('fate_title_to_build', () => {
      const s = window.__v9prep('v9-chain-fate-title-build');
      V9Hype.ensure(s); V9Fate.ensure(s);
      s.v9Hype.titles = []; s.v9Fate.titles = [];
      V8World.ensureAll(s);
      const before = V8Build.modifiers(s, 'battle');
      s.v9Fate.titles = ['青冥第一狠人'];
      const after = V8Build.modifiers(s, 'battle');
      return Number(after.power || 0) > Number(before.power || 0);
    });
    chain('fate_title_to_cultivation', () => {
      const savedState = state;
      const s = window.__v9prep('v9-chain-fate-title-cultivation');
      V9Hype.ensure(s); V9Fate.ensure(s);
      s.v9Hype.titles = []; s.v9Fate.titles = [];
      try {
        state = s;
        const base = V34Systems.gainForOnce('gentle');
        s.v9Fate.titles = ['青冥第一狠人'];
        const boosted = V34Systems.gainForOnce('gentle');
        return Number(boosted) > Number(base);
      } finally {
        state = savedState;
      }
    });
    chain('crew_trade_title_stack', () => {
      const s = window.__v9prep('v9-chain-crew-trade-title');
      const c = V9Crew.ensure(s);
      c.followers.push({ id:'fol_trade', name:'钱多多', origin:'散修', specialty:'经商', loyalty:100, power:2, level:10, alive:true, status:'在侧', trouble:'' });
      V9Hype.ensure(s); V9Fate.ensure(s);
      s.v9Hype.titles = []; s.v9Fate.titles = [];
      V8World.ensureAll(s);
      const crewOnly = Number(V8Build.modifiers(s, 'trade').profit || 1);
      s.v9Hype.titles = ['拍卖会鬼见愁'];
      const stacked = Number(V8Build.modifiers(s, 'trade').profit || 1);
      return crewOnly > 1 && stacked > crewOnly;
    });
    chain('sect_disciples_to_crew_slots', () => {
      const s = window.__v9prep('v9-chain-sect-crew-slots');
      const c = V9Crew.ensure(s);
      V9Sect.ensure(s);
      for(let i = 0; i < 8; i++){
        c.disciples.push({ id:'own_' + i, name:'亲传' + i, talent:'天骄', loyalty:60, power:1, stage:'入门', alive:true, trouble:'' });
      }
      s.stones = 1000000;
      const r = V9Sect.recruit(s, { quality:'tianjiao' });
      V9Crew.tick(s, s.worldMonths + 1);
      const own = c.disciples.length;
      const imported = c.sectDisciples.filter(d => d && d.sourceSectId).length;
      return window.__v9q.ok(r) && own === 8 && imported >= 1;
    });
    return out;
  }, r => {
    const passed = Object.keys(r).filter(k => r[k]);
    assert(passed.length >= 8, `真实跨系统联动通过 ${passed.length}/${Object.keys(r).length} 条`, r);
    assert(r.crew_to_combat, '红颜/追随者助战真实进入 V8Build.modifiers 战斗数值', r.crew_to_combat);
    assert(r.arena_to_politics && r.arena_title_to_build, '天骄榜真实回响界域政治与 V8Build 构筑', { politics:r.arena_to_politics, build:r.arena_title_to_build });
    assert(r.secret_to_armory && r.secret_to_alchemy, '秘境宝物可真实回流神兵与丹道', { armory:r.secret_to_armory, alchemy:r.secret_to_alchemy });
    assert(r.fate_title_to_build && r.fate_title_to_cultivation && r.crew_trade_title_stack, '天命称号真实进入战斗、修炼与商路收益', { build:r.fate_title_to_build, cultivation:r.fate_title_to_cultivation, trade:r.crew_trade_title_stack });
    assert(r.sect_disciples_to_crew_slots, '宗门弟子同步班底不会挤占个人徒弟席位', r.sect_disciples_to_crew_slots);
  });

  console.log('\n[5] 确定性：同 seed + 同状态 + 同选择两次一致');
  await runBlock(() => {
    const checks = {};
    function pair(name, seed, act){
      const run = () => {
        const s = window.__v9prep(seed);
        const result = act(s);
        return { s, result };
      };
      const a = run(), b = run();
      checks[name] = {
        sameState:JSON.stringify(window.__v9q.modulePick(a.s)) === JSON.stringify(window.__v9q.modulePick(b.s)),
        sameResources:JSON.stringify({ stones:a.s.stones, bag:a.s.bag, hp:a.s.hp, insight:a.s.insight, karma:a.s.karma }) ===
          JSON.stringify({ stones:b.s.stones, bag:b.s.bag, hp:b.s.hp, insight:b.s.insight, karma:b.s.karma }),
        sameResult:JSON.stringify(a.result) === JSON.stringify(b.result)
      };
    }
    pair('hype', 'det-hype', s => { V9Hype.ensure(s); return V9Hype.onHype(s, '打脸', '中', '同选择'); });
    pair('fate', 'det-fate', s => {
      const f = V9Fate.ensure(s); s.worldMonths = 120; f.points = 500;
      return { sign:V9Fate.sign(s), draw:V9Fate.draw(s, 1) };
    });
    pair('sect', 'det-sect', s => {
      const st = V9Sect.ensure(s); s.realm = 30; s.layer = 9; st.contribution = 1000000; st.prestige = 1000000; return V9Sect.promote(s);
    });
    pair('auction', 'det-auction', s => {
      const a = V9Auction.ensure(s); a.invites = 9; a.reputation = 60; a.luck = 50; s.stones = 1000000;
      V9Auction.enter(s, 'normal');
      const lot = V9Auction.lotList(s)[0];
      return lot ? V9Auction.bid(s, lot.id, Number(lot.currentBid || 10) + Number(lot.step || 10)) : null;
    });
    pair('arena', 'det-arena', s => {
      V9Arena.ensure(s); s.realm = 30; s.layer = 9;
      const target = V9Arena.board(s).total.find(x => x && x.id != null && !x.isPlayer && x.canChallenge !== false);
      return target ? V9Arena.challenge(s, target.id) : null;
    });
    pair('crew', 'det-crew', s => {
      const c = V9Crew.ensure(s);
      c.reds.push({ id:'red_det', name:'苏挽月', archetype:'剑仙', favor:10, stage:'相识', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
      return V9Crew.gift(s, 'red_det');
    });
    pair('secret', 'det-secret', s => {
      V9Secret.ensure(s); s.worldMonths = 120; V9Secret.tick(s, 120);
      const realm = V9Secret.openList(s)[0];
      if(!realm) return null;
      const enter = V9Secret.enter(s, realm.id);
      if(!window.__v9q.ok(enter)) return enter;
      return { enter, explore:V9Secret.explore(s) };
    });
    return checks;
  }, r => {
    for(const name of Object.keys(r)){
      assert(r[name].sameState && r[name].sameResources && r[name].sameResult, `${name} 同 seed 同状态同选择两次结果完全一致`, r[name]);
    }
  });

  console.log('\n[6] 390×844 UI：首屏选择、无溢出、无新底栏、无固定篇章；1440×900 居中');
  await runBlock(() => {
    state = window.__v9q.clone(window.__v9Base);
    currentTab = 'mingtu';
    closeModal();
    renderGame();
    if(window.V9UI) V9UI.injectPage();
    const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    const initial = {
      age:Number(state.ageMonths || 0),
      navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
      choices:choices.length,
      lastTop:choices.length ? Math.round(Math.max(...choices.map(x => x.getBoundingClientRect().top))) : -1,
      overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
      fixed:/本世篇章|篇章卷宗|终卷|待启|第 \d+ 幕\s*\/\s*共 \d+ 幕/.test(document.getElementById('appMain')?.innerText || '')
    };

    state = window.__v9prep('v9-ui-rich');
    state.v9Crew.reds.push({ id:'red_ui', name:'苏挽月', archetype:'剑仙', favor:40, stage:'好感', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
    currentTab = 'mingtu';
    closeModal();
    renderGame();
    if(window.V8UI) V8UI.injectPage();
    if(window.V9UI) V9UI.injectPage();
    const strip = document.getElementById('v9EntryStrip');
    const entryButtons = strip ? [...strip.querySelectorAll('[data-v9open]')] : [];
    const preparedChoices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    const main = document.getElementById('appMain');
    main.scrollTop = 160;
    const scroll0 = main.scrollTop;
    if(window.V9UI) V9UI.injectPage();
    const scroll1 = main.scrollTop;
    const entryNow = [...document.querySelectorAll('#v9EntryStrip [data-v9open]')];
    const prep = {
      entries:entryButtons.map(x => x.dataset.v9open),
      entryMin:entryNow.length ? Math.round(Math.min(...entryNow.map(x => x.getBoundingClientRect().height))) : -1,
      choices:preparedChoices.length,
      lastTop:preparedChoices.length ? Math.round(Math.max(...preparedChoices.map(x => x.getBoundingClientRect().top))) : -1,
      overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
      navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
      scrollOk:scroll0 === scroll1
    };

    const panels = {};
    const keys = window.V9UI && V9UI.entryRows ? V9UI.entryRows(state).map(x => x[0]) : [];
    for(const key of keys){
      closeModal();
      const opened = V9UI.openEntry(key);
      const body = document.querySelector('#modalRoot .modal-body[data-v9panel]');
      const actionBtns = body ? [...body.querySelectorAll('.v8-btn,.v9-actions button')] : [];
      panels[key] = {
        opened:!!opened,
        body:!!body,
        len:body ? body.innerHTML.length : 0,
        over:body ? body.scrollWidth > body.clientWidth + 1 : false,
        minBtn:actionBtns.length ? Math.round(Math.min(...actionBtns.map(x => x.getBoundingClientRect().height))) : 44
      };
    }
    closeModal();
    return { initial, prep, keys, panels };
  }, r => {
    assert(r.initial.age === 0 && r.initial.navs.join(',') === 'mingtu', '仍从 0 岁开局且底栏没有新增页签', r.initial);
    assert(r.initial.choices >= 2 && r.initial.lastTop >= 0 && r.initial.lastTop < 844, '390×844 新开局主要选择首屏可见', r.initial);
    assert(!r.initial.overflow && !r.initial.fixed, '新开局无横向溢出、无固定篇章目录', r.initial);
    assert(['fate','sect','auction','arena','crew','secret'].every(k => r.prep.entries.includes(k)), '六系统入口均出现在命途页条', r.prep.entries);
    assert(r.prep.entryMin >= 44, '命途页 v9 入口按钮高度 ≥44px', r.prep.entryMin);
    assert(r.prep.choices >= 2 && r.prep.lastTop >= 0 && r.prep.lastTop < 844, '准备态注入入口后主要选择仍在首屏', r.prep);
    assert(!r.prep.overflow && r.prep.navs.join(',') === 'mingtu' && r.prep.scrollOk, '准备态无横向溢出、底栏不变、注入后滚动位置保持', r.prep);
    const panelOk = r.keys.length >= 6 && r.keys.every(k => r.panels[k] && r.panels[k].opened && r.panels[k].body && r.panels[k].len > 0 && !r.panels[k].over);
    assert(panelOk, '六系统与爽点面板均可打开、有真实内容且不横向溢出', r.panels);
    assert(r.keys.every(k => r.panels[k].minBtn >= 44), '面板内关键按钮高度均 ≥44px', r.panels);
  });

  await page.setViewportSize({ width:1440, height:900 });
  await runBlock(() => {
    state = window.__v9prep('v9-ui-desktop');
    state.v9Crew.reds.push({ id:'red_desk', name:'苏挽月', archetype:'剑仙', favor:40, stage:'好感', alive:true, giftAt:0, talkAt:0, trouble:'', memory:[] });
    currentTab = 'mingtu';
    closeModal();
    renderGame();
    if(window.V8UI) V8UI.injectPage();
    if(window.V9UI) V9UI.injectPage();
    const rows = window.V9UI && V9UI.entryRows ? V9UI.entryRows(state) : [];
    const key = rows.length ? rows[0][0] : '';
    const opened = key ? V9UI.openEntry(key) : false;
    const sheet = document.querySelector('#modalRoot .modal-sheet');
    const rect = sheet ? sheet.getBoundingClientRect() : null;
    return {
      opened, key,
      centered:!!rect && Math.abs((rect.left + rect.right) / 2 - innerWidth / 2) <= 4,
      width:rect ? Math.round(rect.width) : -1,
      overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth
    };
  }, r => {
    assert(r.opened && r.key, '桌面端 v9 入口可打开', r.key);
    assert(r.centered && r.width > 0 && r.width <= 720, `1440×900 面板居中且宽度 ≤720px（${r.width}px）`, r);
    assert(!r.overflow, '1440×900 无横向溢出', r.overflow);
  });

  assert(errors.length === 0, '验收测试全程 0 pageerror', errors.slice(0, 5));
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
}

for(const rel of ['tests/v80-world.test.mjs', 'tests/v80-ui.test.mjs']){
  let run = spawnSync(process.execPath, [rel], {
    cwd:root, encoding:'utf8', timeout:240000, windowsHide:true,
    maxBuffer:16 * 1024 * 1024
  });
  let retried = false;
  if(run.status !== 0 && rel.endsWith('v80-world.test.mjs')){
    const first = run;
    run = spawnSync(process.execPath, [rel], {
      cwd:root, encoding:'utf8', timeout:240000, windowsHide:true,
      maxBuffer:16 * 1024 * 1024
    });
    retried = true;
    if(run.status !== 0){ run.stderr = String(first.stderr || '') + '\n--- retry ---\n' + String(run.stderr || ''); }
  }
  const ok = run.status === 0;
  assert(ok, `旧测试不回归：${path.basename(rel)}${retried ? '（首轮抖动后重试）' : ''}`, {
    status:run.status, signal:run.signal, error:run.error && String(run.error),
    stderr:run.stderr ? String(run.stderr).slice(-1200) : ''
  });
}

finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
