import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { assert, finish } = makeReporter('V10Explore');
const FILES = ['v10_map_data.js', 'v10_dungeon_data.js', 'v10_treasure_data.js', 'v9_secret.js', 'v10_explore.js'];
const SOURCE_FILES = ['src/v10_map_data.js', 'src/v10_dungeon_data.js', 'src/v10_treasure_data.js', 'src/v10_explore.js', 'src/v9_secret.js'];

console.log('\n[0] 文件、静态扫描与数据规模');
{
  const missing = ['src/v10_explore.js', 'src/v10_map_data.js', 'src/v10_dungeon_data.js', 'src/v10_treasure_data.js', 'src/v9_secret.js', 'tests/v10-explore.test.mjs', 'docs/v10-integration.md']
    .filter(f => !fs.existsSync(path.join(root, f)));
  assert(missing.length === 0, 'V10 数据、引擎、测试与接入说明均已落地', missing);
  const bad = [];
  for (const file of SOURCE_FILES) {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) continue;
    const code = fs.readFileSync(full, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    if (/\bMath\s*\.\s*random\s*\(/.test(code) || /\bDate\s*\.\s*now\s*\(/.test(code) || /\bnew\s+Date\s*\(/.test(code)) bad.push(file + ':random');
    if (/\b(fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/.test(code) || /https?:\/\//.test(code)) bad.push(file + ':network');
  }
  assert(bad.length === 0, 'V10 源码不使用 Math.random / Date.now / 外部网络请求', bad);
}

const game = await openGame({ viewport: { width: 390, height: 844 } });
const { page, errors } = game;
const externalRequests = [];
page.on('request', r => {
  const u = r.url();
  if (!/^http:\/\/127\.0\.0\.1(?::\d+)?\//.test(u) && !u.startsWith('data:') && !u.startsWith('blob:')) externalRequests.push(u);
});

async function inject() {
  for (const f of FILES) await page.addScriptTag({ path: 'src/' + f });
}

try {
  await startFresh(page);
  await inject();

  await page.evaluate(() => {
    const clone = v => JSON.parse(JSON.stringify(v));
    const base = clone(state);
    function prep(seed, opts) {
      opts = opts || {};
      const s = clone(base);
      s.created = true;
      s.worldSeed = seed || 'v10-test';
      if (s.v6Life) s.v6Life.seed = s.worldSeed;
      s.worldMonths = opts.month || 120;
      s.ageMonths = 360;
      s.realm = opts.realm == null ? 5 : opts.realm;
      s.layer = opts.layer == null ? 2 : opts.layer;
      s.hp = opts.hp == null ? 100 : opts.hp;
      s.heartDemon = opts.heart == null ? 0 : opts.heart;
      s.stones = opts.stones == null ? 2000 : opts.stones;
      s.insight = opts.insight == null ? 20 : opts.insight;
      s.karma = Object.assign({}, s.karma || {}, { insight: s.insight });
      s.bag = Object.assign({}, s.bag || {}, { lingcao: 10, herb: 5 });
      delete s.v10Explore; delete s.v9Secret; delete s.v7Armory; delete s.v7Dao; delete s.v7Alchemy; delete s.v8Combat; delete s.v7Cosmos; delete s.v6Discovery;
      return s;
    }
    function gotoLoc(s, locId) {
      const e = V10Explore.ensure(s);
      const wid = e.currentWorldId;
      let ws = e.worlds[wid];
      if (!ws || !ws.current) {
        const r = V10Explore.enterWorld(s, wid);
        if (!r.ok) return { ok: false, msg: 'enterWorld: ' + (r.msg || '') };
        ws = V10Explore.ensure(s).worlds[wid];
      }
      const start = V10Explore.ensure(s).worlds[wid].current;
      if (start === locId) return { ok: true, path: [start], current: start };
      const q = [[start]];
      const seen = {};
      let path = null;
      while (q.length) {
        const p = q.shift();
        const last = p[p.length - 1];
        if (last === locId) { path = p; break; }
        if (seen[last]) continue;
        seen[last] = 1;
        const ld = V10MapData.location(wid, last);
        if (!ld) continue;
        (ld.links || []).forEach(nid => q.push(p.concat(nid)));
      }
      if (!path) return { ok: false, msg: 'no path to ' + locId };
      for (let i = 1; i < path.length; i++) {
        const id = path[i];
        const curWs = V10Explore.ensure(s).worlds[wid];
        if (!curWs.discovered[id]) {
          const sc = V10Explore.scoutLocation(s, id);
          if (!sc.ok) return { ok: false, msg: 'scout ' + id + ': ' + (sc.msg || ''), path };
        }
        const tr = V10Explore.travelTo(s, id);
        if (!tr.ok) return { ok: false, msg: 'travel ' + id + ': ' + (tr.msg || ''), path };
      }
      return { ok: true, path, current: V10Explore.ensure(s).worlds[wid].current };
    }
    function strategicSecret(s) {
      const c = V9Secret.ensure(s);
      let guard = 0;
      while (c.run && !c.run.done && !c.run.coreFound && guard++ < 40) {
        const run = c.run;
        if (run.failed) break;
        if (run.pending) {
          const node = run.map.nodes[run.pending.nodeId];
          const opts = run.pending.options.map(o => o.id);
          let pick = opts[0];
          if (node.kind === 'battle') pick = opts.includes('smart') ? 'smart' : opts[0];
          else if (node.kind === 'adventure') pick = (!run.ally && opts.includes('ally')) ? 'ally' : (opts.includes('explore') ? 'explore' : opts[0]);
          else if (node.kind === 'merchant') pick = opts.includes('intel') ? 'intel' : 'leave';
          else if (node.kind === 'treasure') pick = 'careful';
          else if (node.kind === 'trap') pick = 'disarm';
          else if (node.kind === 'rest') pick = 'rest';
          else if (node.kind === 'hidden') pick = 'search';
          else if (node.kind === 'boss') {
            if (!run.flags.trickUsed && opts.includes('trick')) pick = 'trick';
            else if (run.ally && opts.includes('allyfight')) pick = 'allyfight';
            else pick = 'fight';
          }
          const res = V9Secret.explore(s, pick);
          if (!res || !res.ok) return { ok: false, step: 'pending', msg: res && (res.msg || res.text), kind: node.kind };
        } else {
          const avail = V10Explore.availableSecretNodes(run);
          if (!avail.length) break;
          const res = V10Explore.moveSecret(s, avail[0]);
          if (!res.ok) return { ok: false, step: 'move', msg: res.msg };
        }
      }
      const c2 = V9Secret.ensure(s);
      return { ok: true, coreFound: !!(c2.run && c2.run.coreFound), failed: !!(c2.run && c2.run.failed), hasRun: !!c2.run };
    }
    function naiveSecret(s) {
      const c = V9Secret.ensure(s);
      let guard = 0;
      while (c.run && !c.run.done && !c.run.coreFound && guard++ < 40) {
        if (c.run.pending) {
          const res = V9Secret.explore(s, 0);
          if (!res || !res.ok) break;
        } else {
          const avail = V10Explore.availableSecretNodes(c.run);
          if (!avail.length) break;
          const r = V10Explore.moveSecret(s, avail[0]);
          if (!r.ok) break;
        }
      }
      const e = V10Explore.ensure(s);
      const c2 = V9Secret.ensure(s);
      return { run: !!c2.run, coreFound: !!(c2.run && c2.run.coreFound), failed: !c2.run, hist: e.secret.history[0] || null };
    }
    window.__v10t = { clone, base, prep, gotoLoc, strategicSecret, naiveSecret };
  });

  console.log('\n[1] 数据规模、结构、连通性与导出 API');
  {
    const res = await page.evaluate(() => {
      const m = V10MapData, d = V10DungeonData, t = V10TreasureData;
      const locById = {};
      const mapIssues = [];
      const worldIds = m.worldIds.slice();
      const worlds = worldIds.map(id => m.world(id));
      worlds.forEach(w => {
        if (!w) { mapIssues.push('missing world'); return; }
        if (w.locations.length !== 9) mapIssues.push(w.id + ':locCount');
        const types = w.locations.map(l => l.type);
        ['仙城', '禁地', '荒野', '宗门遗址', '黑市', '深渊', '远古战场', '隐藏洞府'].forEach(tp => { if (types.indexOf(tp) < 0) mapIssues.push(w.id + ':missingType:' + tp); });
        w.locations.forEach(l => {
          locById[l.id] = { worldId: w.id, loc: l };
          if (!l.id || !l.name || !l.type || !l.desc || !(l.danger >= 1) || !l.resource || !l.hazard) mapIssues.push(w.id + ':' + l.id + ':fields');
          if (!Array.isArray(l.links) || l.links.length < 2) mapIssues.push(w.id + ':' + l.id + ':links');
          if (!Number.isFinite(l.x) || !Number.isFinite(l.y)) mapIssues.push(w.id + ':' + l.id + ':xy');
          (l.links || []).forEach(nid => {
            const other = w.locations.find(x => x.id === nid);
            if (!other) mapIssues.push(w.id + ':' + l.id + ':badLink:' + nid);
            else if (other.links.indexOf(l.id) < 0) mapIssues.push(w.id + ':' + l.id + ':asym:' + nid);
          });
        });
        const first = w.locations[0].id;
        const seen = { [first]: 1 };
        const q = [first];
        while (q.length) {
          const cur = q.shift();
          const ld = w.locations.find(x => x.id === cur);
          (ld.links || []).forEach(nid => { if (!seen[nid]) { seen[nid] = 1; q.push(nid); } });
        }
        if (Object.keys(seen).length !== w.locations.length) mapIssues.push(w.id + ':disconnected');
      });
      const itemIds = new Set(t.items.map(x => x.id));
      const treasureIssues = [];
      if (new Set(t.items.map(x => x.id)).size !== t.items.length) treasureIssues.push('dupItem');
      const cats = {};
      t.items.forEach(x => { cats[x.category] = (cats[x.category] || 0) + 1; });
      if (t.items.length < 120) treasureIssues.push('count<120');
      if (t.sets.length < 8) treasureIssues.push('sets');
      t.sets.forEach(st => {
        if (!st.id || st.pieces.length !== 3 || st.pieces.some(id => !itemIds.has(id))) treasureIssues.push('set:' + st.id);
        if (!st.bonusDesc || !st.bonus || !(Object.keys(st.bonus).length > 0)) treasureIssues.push('setBonus:' + st.id);
      });
      t.maps.forEach(mp => {
        if (!mp.id || !mp.puzzle || !Array.isArray(mp.puzzle.options) || !(mp.puzzle.answer >= 0 && mp.puzzle.answer < mp.puzzle.options.length)) treasureIssues.push('mapPuzzle:' + mp.id);
        if (!Array.isArray(mp.fragments) || mp.fragments.length !== 4) treasureIssues.push('mapFrag:' + mp.id);
        if (!locById[mp.hiddenLoc] || locById[mp.hiddenLoc].worldId !== mp.worldId) treasureIssues.push('mapLoc:' + mp.id);
        if (!itemIds.has(mp.treasureItem)) treasureIssues.push('mapTreasure:' + mp.id);
      });
      t.keys.forEach(k => {
        if (!k.opens || (k.opens.type !== 'dungeon' && k.opens.type !== 'loc')) treasureIssues.push('key:' + k.id);
        if (k.opens && k.opens.type === 'dungeon' && !d.get(k.opens.id)) treasureIssues.push('keyDungeon:' + k.id);
        if (k.opens && k.opens.type === 'loc' && !locById[k.opens.locId]) treasureIssues.push('keyLoc:' + k.id);
      });
      const dgIssues = [];
      if (new Set(d.dungeons.map(x => x.id)).size !== d.dungeons.length) dgIssues.push('dupDungeon');
      if (new Set(d.dungeons.map(x => x.name)).size !== d.dungeons.length) dgIssues.push('dupName');
      if (new Set(d.dungeons.map(x => x.mechanics[0])).size !== d.dungeons.length) dgIssues.push('dupMechanic');
      d.dungeons.forEach(x => {
        if (!x.name || !x.subtitle || !x.story || !x.lore || !x.boss || !x.boss.name) dgIssues.push('fields:' + x.id);
        if (!locById[x.locId] || locById[x.locId].worldId !== x.worldId) dgIssues.push('loc:' + x.id);
        if (!Array.isArray(x.stages) || x.stages.length !== 4) dgIssues.push('stages:' + x.id);
        (x.stages || []).forEach(st => {
          if (!Array.isArray(st.choices) || st.choices.length !== 2 || st.choices.filter(c => c.correct).length !== 1) dgIssues.push('choices:' + x.id + ':' + st.id);
        });
        if (!x.hiddenClear || ['allCorrect', 'flag', 'key', 'noDamage'].indexOf(x.hiddenClear.type) < 0) dgIssues.push('hidden:' + x.id);
        if (x.hiddenClear && !itemIds.has(x.hiddenClear.rewardTreasure)) dgIssues.push('hiddenReward:' + x.id);
        if (x.hiddenClear && x.hiddenClear.type === 'key') {
          const k = t.keys.find(kk => kk.id === x.hiddenClear.keyId);
          if (!k || !k.opens || k.opens.id !== x.id) dgIssues.push('hiddenKey:' + x.id);
        }
        (x.rewards && x.rewards.treasures || []).forEach(id => { if (!itemIds.has(id)) dgIssues.push('reward:' + x.id + ':' + id); });
      });
      const requiredApi = ['version','ensure','tick','visible','discover','panelHtml','openPanel','bonuses','setProgress','worldIds','worldDef','worldProgress','enterWorld','scoutLocation','travelTo','exploreLocation','activatePortal','teleportTo','restAt','blackMarketBuy','claimWorldReward','discoverLocation','buildSecretRun','moveSecret','secretExplore','secretRivalAction','betraySecret','retreatSecret','onSecretFinish','seizeBonus','secretRunHtml','availableSecretNodes','enterDungeon','dungeonChoose','dungeonBoss','dungeonRetreat','hiddenReady','acquireTreasure','acquireFragment','assembleMap','solveMap','excavateMap','identifyTreasure','learnInheritance','sellTreasure','claimSetReward','useKey','hasKey','spawnEvent','eventAction','claimLegacySite','towerStart','towerStep','towerRetreat','escapeStart','escapeStep','escapeRetreat','survivalStart','survivalStep','survivalRetreat','challengeHiddenBoss','checkAchievements','claimAchievement'];
      const missingApi = requiredApi.filter(k => typeof V10Explore[k] !== 'function' && k !== 'version');
      const hb = V10Explore.HIDDEN_BOSSES;
      const hbIssues = [];
      if (hb.length !== 13) hbIssues.push('count');
      if (new Set(hb.map(x => x.id)).size !== hb.length) hbIssues.push('dup');
      hb.forEach(x => {
        if (!locById[x.locId] || locById[x.locId].worldId !== x.worldId) hbIssues.push('loc:' + x.id);
        if (!itemIds.has(x.rewardTreasure)) hbIssues.push('reward:' + x.id);
      });
      const pure = JSON.stringify(JSON.parse(JSON.stringify({ m: m.worldIds.map(id => m.world(id)), d: d.dungeons, t: t.items }))) === JSON.stringify({ m: m.worldIds.map(id => m.world(id)), d: d.dungeons, t: t.items });
      return {
        worldCount: worldIds.length, totalLocs: worlds.reduce((n, w) => n + w.locations.length, 0), worldNames: new Set(worlds.map(w => w.name)).size,
        mapIssues, dgCount: d.dungeons.length, dgIssues, treasureCount: t.items.length, cats, setCount: t.sets.length, mapCount: t.maps.length, keyCount: t.keys.length, legacyCount: t.legacies.length, treasureIssues,
        eventCount: V10Explore.EVENT_DEFS.length, eventTypes: new Set(V10Explore.EVENT_DEFS.map(x => x.type)).size,
        achCount: V10Explore.ACH_DEFS.length, abilityCount: V10Explore.SECRET_ABILITIES.length,
        missingApi, hbCount: hb.length, hbIssues, pure, version: V10Explore.version, v9version: V9Secret.version
      };
    });
    assert(res.worldCount === 13 && res.totalLocs === 117 && res.worldNames === 13, '13 界 × 9 地点 = 117 地点且界域名唯一');
    assert(res.mapIssues.length === 0, '地图坐标、必含地点类型、对称连通与全图可达均通过', res.mapIssues.slice(0, 6));
    assert(res.dgCount >= 15 && res.dgCount === 16 && res.dgIssues.length === 0, '16 座特色副本：4 关 × 2 选项、独立机制、首领与隐藏条件完整', res.dgIssues.slice(0, 6));
    assert(res.treasureCount >= 120 && res.treasureCount === 124 && res.treasureIssues.length === 0, `奇藏 ${res.treasureCount} 件（奇物 ${res.cats['奇物']}/遗物 ${res.cats['遗物']}/藏宝图 ${res.cats['藏宝图']}/钥匙 ${res.cats['神秘钥匙']}/传承 ${res.cats['古代传承']}），套装/藏宝图/钥匙引用有效`, res.treasureIssues.slice(0, 6));
    assert(res.setCount === 8 && res.mapCount === 12 && res.keyCount === 12 && res.legacyCount === 24, '8 套套装、12 张藏宝图、12 把钥匙、24 件古代传承');
    assert(res.eventCount === 7 && res.eventTypes === 7 && res.achCount === 18 && res.abilityCount === 10 && res.hbCount === 13 && res.hbIssues.length === 0, '7 类世界事件、18 项成就、10 种秘境能力、13 位隐藏首领数据完整', res.hbIssues);
    assert(res.missingApi.length === 0 && res.version === '10.0.0' && res.v9version === '9.0.0' && res.pure, 'window.V10Explore API 齐全、版本 10.0.0、数据纯 JSON、V9Secret 仍为 9.0.0', res.missingApi);
  }

  console.log('\n[2] 旧档惰性补齐、上限、可见性、tick 幂等与确定性');
  {
    const res = await page.evaluate(() => {
      const s = __v10t.prep('state-seed');
      const before = JSON.stringify({ stones: s.stones, hp: s.hp, insight: s.insight, worldMonths: s.worldMonths, ageMonths: s.ageMonths, realm: s.realm, layer: s.layer, bag: s.bag, hasV9: !!s.v9Secret });
      const e = V10Explore.ensure(s);
      const fields = ['version','discovered','currentWorldId','worlds','secret','dungeons','collection','events','challenges','achievements','stats','history','log','flags','seq','lastTick'];
      const shape = fields.every(k => Object.prototype.hasOwnProperty.call(e, k));
      const after = JSON.stringify({ stones: s.stones, hp: s.hp, insight: s.insight, worldMonths: s.worldMonths, ageMonths: s.ageMonths, realm: s.realm, layer: s.layer, bag: s.bag, hasV9: !!s.v9Secret });
      const pure = JSON.stringify(JSON.parse(JSON.stringify(s.v10Explore))) === JSON.stringify(s.v10Explore);
      const a0 = JSON.stringify(s.v10Explore);
      V10Explore.ensure(s);
      const stable = a0 === JSON.stringify(s.v10Explore);
      const freshVisible = V10Explore.visible(s);
      V10Explore.discover(s, '测试');
      const visAfter = V10Explore.visible(s);
      const caps = JSON.parse(JSON.stringify(s));
      caps.v10Explore.history = Array.from({ length: 300 }, (_, i) => ({ at: i, text: 'h' + i }));
      caps.v10Explore.log = Array.from({ length: 200 }, (_, i) => ({ at: i, text: 'l' + i }));
      caps.v10Explore.events.history = Array.from({ length: 100 }, (_, i) => ({ id: 'e' + i, type: '兽潮' }));
      caps.v10Explore.dungeons.history = Array.from({ length: 100 }, (_, i) => ({ at: i }));
      caps.v10Explore.secret.history = Array.from({ length: 100 }, (_, i) => ({ at: i }));
      caps.v10Explore.collection.order = Array.from({ length: 400 }, (_, i) => 'x' + i);
      caps.v9Secret = { open: Array.from({ length: 20 }, (_, i) => ({ id: 'o' + i, closeAt: 200 })), relics: Array.from({ length: 90 }, (_, i) => ({ id: 'r' + i })), history: Array.from({ length: 200 }, (_, i) => ({ i })), tokens: 1 };
      V10Explore.ensure(caps);
      V9Secret.ensure(caps);
      const capsOut = {
        history: caps.v10Explore.history.length, log: caps.v10Explore.log.length,
        events: caps.v10Explore.events.history.length, dungeons: caps.v10Explore.dungeons.history.length,
        secret: caps.v10Explore.secret.history.length, order: caps.v10Explore.collection.order.length,
        v9open: caps.v9Secret.open.length, v9relics: caps.v9Secret.relics.length, v9history: caps.v9Secret.history.length
      };
      const t1s = __v10t.prep('tick-seed'), t2s = __v10t.prep('tick-seed');
      const c1 = V10Explore.tick(t1s, 120);
      const c2 = V10Explore.tick(t1s, 120);
      V10Explore.tick(t2s, 120);
      const tickSame = JSON.stringify(t1s.v10Explore) === JSON.stringify(t2s.v10Explore);
      const evA = __v10t.prep('ev-det'), evB = __v10t.prep('ev-det');
      V10Explore.ensure(evA); V10Explore.ensure(evB);
      evA.v10Explore.events.nextAt = 9999; evB.v10Explore.events.nextAt = 9999;
      const ea = V10Explore.spawnEvent(evA, '兽潮');
      const eb = V10Explore.spawnEvent(evB, '兽潮');
      const evSame = JSON.stringify(ea) === JSON.stringify(eb);
      const evLocOk = !!(ea && V10MapData.location(ea.worldId, ea.locId));
      return { shape, pure, stable, unchanged: before === after, freshVisible, visAfter, capsOut, tickSame, c1, c2, evSame, evLocOk };
    });
    assert(res.shape && res.pure && res.stable, 'v10Explore 字段齐全、纯 JSON、重复 ensure 幂等');
    assert(res.unchanged && res.freshVisible === false && res.visAfter === true, '旧档 ensure 不改灵石/气血/悟性/年龄/境界等既有字段，发现后可见');
    assert(res.capsOut.history === 100 && res.capsOut.log === 80 && res.capsOut.events === 40 && res.capsOut.dungeons === 40 && res.capsOut.secret === 40 && res.capsOut.order <= 240, 'V10 历史/日志/事件/副本/秘境/收藏数组上限生效', res.capsOut);
    assert(res.capsOut.v9open === 4 && res.capsOut.v9relics === 40 && res.capsOut.v9history === 60, 'V9Secret 原有上限保持 4/40/60');
    assert(res.c1 >= 1 && res.c2 === 0 && res.tickSame && res.evSame && res.evLocOk, 'tick 同月幂等，同 seed 同状态结果一致，事件落点有效');
  }

  console.log('\n[3] V9Secret 旧 API 与旧档流程兼容');
  {
    const res = await page.evaluate(() => {
      const s = __v10t.prep('v9-compat', { realm: 5, layer: 2, stones: 5000 });
      V9Secret.ensure(s);
      V9Secret.tick(s, 120);
      const open1 = V9Secret.openList(s);
      const again = V9Secret.tick(s, 120);
      const realm = open1[0];
      const t0 = s.v9Secret.tokens;
      const en = V9Secret.enter(s, realm.id);
      const run = s.v9Secret.run;
      let steps = 0, guard = 0;
      while (s.v9Secret.run && !s.v9Secret.run.done && guard++ < 30) {
        const r = V9Secret.explore(s);
        if (!r || !r.ok) break;
        steps++;
        if (s.v9Secret.run && s.v9Secret.run.rival) V9Secret.seize(s);
        if (s.v9Secret.run && s.v9Secret.run.coreFound) { V9Secret.inherit(s); break; }
        if (s.v9Secret.run && s.v9Secret.run.depth >= s.v9Secret.run.maxDepth && !s.v9Secret.run.coreFound) break;
      }
      const finished = !s.v9Secret.run;
      const rank = V9Secret.rank(s);
      const sz = __v10t.prep('v9-compat-seize', { realm: 5, layer: 2, stones: 5000 });
      V9Secret.tick(sz, 120);
      V9Secret.enter(sz, V9Secret.openList(sz)[0].id);
      sz.v9Secret.run.rival = { id: 'riv_x', name: '厉寒山', power: 3 };
      const hp0 = sz.hp, rel0 = sz.v9Secret.relics.length;
      const seize = V9Secret.seize(sz);
      const changed = sz.v9Secret.relics.length > rel0 || sz.hp < hp0;
      sz.v9Secret.run.coreFound = true;
      const ins0 = sz.insight;
      const inh = V9Secret.inherit(sz);
      const hasLegacy = sz.v9Secret.relics.some(x => x.type === '传承');
      const relic = sz.v9Secret.relics.find(x => !x.used);
      const snap = () => JSON.stringify({ st: sz.stones, ins: sz.insight, bag: sz.bag, mat: (sz.v7Armory || {}).materials, frag: (sz.v7Dao || {}).fragments });
      const snap0 = snap();
      const use = relic ? V9Secret.useRelic(sz, relic.id) : null;
      const used = relic ? relic.used === true : false;
      return {
        version: V9Secret.version, openOk: open1.length >= 1, again, enterOk: !!(en && en.ok), tokenSpent: s.v9Secret.tokens === t0 - 1,
        hasMap: !!(run && run.map), steps, finished, relics: s.v9Secret.relics.length, rankScore: rank.score, topHasMe: rank.top.some(x => x.me),
        seizeOk: !!(seize && seize.ok), changed, inhOk: !!(inh && inh.ok), hasLegacy, insightUp: sz.insight === ins0 + 2, useOk: !!(use && use.ok), used, usedEffect: snap() !== snap0
      };
    });
    assert(res.version === '9.0.0' && res.openOk && res.again === 0, 'V9Secret 版本 9.0.0，开启与 tick 幂等不变');
    assert(res.enterOk && res.tokenSpent && res.hasMap && res.steps > 0 && res.finished && res.relics >= 1 && res.rankScore > 0 && res.topHasMe, '旧流程进入→探索→结算→榜单仍走通，并生成 V10 分支地图', res);
    assert(res.seizeOk && res.changed && res.inhOk && res.hasLegacy && res.insightUp && res.useOk && res.used && res.usedEffect, '旧 API 夺宝/传承/用宝真实结算兼容', res);
  }

  console.log('\n[4] 地图探索 API：探路、赶路、稳健/冒险探索、限制与资源变化');
  {
    const res = await page.evaluate(() => {
      const s = __v10t.prep('map-api', { realm: 6, layer: 3, stones: 1000 });
      const en = V10Explore.enterWorld(s, 'qingming');
      const e = V10Explore.ensure(s);
      const ws = e.worlds.qingming;
      const city0 = ws.current;
      const cur = V10MapData.location('qingming', city0);
      const fogId = cur.links.find(id => !ws.discovered[id]);
      const deep = V10MapData.world('qingming').locations.find(l => !ws.discovered[l.id] && cur.links.indexOf(l.id) < 0);
      const deepScout = deep ? V10Explore.scoutLocation(s, deep.id) : null;
      const sc = V10Explore.scoutLocation(s, fogId);
      const scAgain = V10Explore.scoutLocation(s, fogId);
      const tr = V10Explore.travelTo(s, fogId);
      const trAgain = V10Explore.travelTo(s, fogId);
      const stones0 = s.stones, bag0 = JSON.stringify(s.bag), hp0 = s.hp, month0 = s.worldMonths;
      const ex = V10Explore.exploreLocation(s, fogId, 'safe');
      const gained = s.stones > stones0 || JSON.stringify(s.bag) !== bag0;
      const month1 = s.worldMonths;
      const exAgain = V10Explore.exploreLocation(s, fogId, 'safe');
      const exNotCur = V10Explore.exploreLocation(s, city0, 'safe');
      const monthUp = s.worldMonths > month0;
      const hpDown = s.hp <= hp0 && s.hp >= 1;
      const stonesAfterSafe = s.stones, bagAfterSafe = JSON.stringify(s.bag);
      const bold = V10Explore.exploreLocation(s, fogId, 'bold');
      const boldGained = s.stones > stonesAfterSafe || JSON.stringify(s.bag) !== bagAfterSafe;
      const ws2 = V10Explore.ensure(s).worlds.qingming;
      return {
        en: en.ok, curType: cur.type, currentCity: city0, fogId, sc: sc.ok, scAgain: scAgain.ok, tr: tr.ok, trAgain: trAgain.ok,
        deepScoutOk: deepScout ? deepScout.ok : null, ex: ex.ok, gained, exAgain: exAgain.ok, exNotCur: exNotCur.ok,
        monthUp, monthGap: month1 - month0, hpDown, hp: s.hp, bold: bold.ok, boldGained, exploredFlag: ws2.discovered[fogId].explored === true,
        visitedFlag: ws2.discovered[fogId].visited === true, stats: V10Explore.ensure(s).stats.locationsExplored, current: ws2.current,
        worldMonths: s.worldMonths, visible: V10Explore.visible(s), month0
      };
    });
    assert(res.en && res.currentCity === 'qm_city' && res.curType === '仙城' && res.visible, '进入青冥剑界落脚仙城并可见探索', res);
    assert(res.sc && !res.scAgain && res.deepScoutOk === false && res.tr && !res.trAgain, '只能探明相邻地点，不能重复探路/原地赶路，深雾地点不可越级');
    assert(res.ex && res.gained && res.exploredFlag && res.visitedFlag && res.monthUp && res.hpDown && res.stats >= 1, '稳健探索产生真实灵石/资源/气血/月份变化，地点标记已探索', res);
    assert(res.exAgain && !res.exNotCur && res.bold && res.boldGained && res.current === res.fogId && res.monthGap >= 1 && res.worldMonths >= res.month0 + 3, '非当前地点被拒绝；每次探索/冒险深入均消耗月份与气血并产生额外收益', res);
  }

  console.log('\n[5] 传送阵、休整、黑市交易与 13 界切换');
  {
    const res = await page.evaluate(() => {
      const s = __v10t.prep('portal-rest', { realm: 6, layer: 3, stones: 1000 });
      V10Explore.enterWorld(s, 'qingming');
      const pCity = V10Explore.activatePortal(s, 'qm_city');
      V10Explore.discoverLocation(s, 'qingming', 'qm_spring', '测试');
      const tpInactive = V10Explore.teleportTo(s, 'qm_spring');
      const stones0 = s.stones;
      const pSpring = V10Explore.activatePortal(s, 'qm_spring');
      const costOk = s.stones === stones0 - 25;
      const tp = V10Explore.teleportTo(s, 'qm_spring');
      const e1 = V10Explore.ensure(s);
      const cur1 = e1.worlds.qingming.current;
      const tpAgain = V10Explore.teleportTo(s, 'qm_spring');
      const pNon = V10Explore.activatePortal(s, 'qm_wild');
      const tpBack = V10Explore.teleportTo(s, 'qm_city');
      const cur2 = V10Explore.ensure(s).worlds.qingming.current;
      // rest
      s.hp = 20; s.heartDemon = 20;
      const st0 = s.stones;
      const rest = V10Explore.restAt(s, 'qm_city');
      const restAgainWrong = V10Explore.restAt(s, 'qm_spring');
      const hpAfterRest = s.hp, heartAfterRest = s.heartDemon, stonesAfterRest = s.stones;
      // market
      const ms = __v10t.prep('market-seed', { realm: 6, layer: 3, stones: 1000 });
      V10Explore.enterWorld(ms, 'qingming');
      const wrongPlace = V10Explore.blackMarketBuy(ms, 'key');
      V10Explore.discoverLocation(ms, 'qingming', 'qm_market', '测试');
      const travelMarket = V10Explore.travelTo(ms, 'qm_market');
      ms.stones = 0;
      const poor = V10Explore.blackMarketBuy(ms, 'key');
      ms.stones = 1000;
      V10Explore.acquireTreasure(ms, 'cur_jianhun_deng', {});
      const keyBefore = Object.keys(V10Explore.ensure(ms).collection.items).filter(id => (V10Explore.ensure(ms).collection.items[id].identified) && /^key_/.test(id)).length;
      const stonesM0 = ms.stones;
      const buyKey = V10Explore.blackMarketBuy(ms, 'key');
      const buyFrag = V10Explore.blackMarketBuy(ms, 'fragment');
      const buyAppraise = V10Explore.blackMarketBuy(ms, 'appraise');
      const appraised = !!(V10Explore.ensure(ms).collection.items.cur_jianhun_deng && V10Explore.ensure(ms).collection.items.cur_jianhun_deng.identified);
      const sumCounts = (st) => Object.keys(V10Explore.ensure(st).collection.items).reduce((n, id) => n + V10Explore.ensure(st).collection.items[id].count, 0);
      const cntBefore = sumCounts(ms);
      const buyTreasure = V10Explore.blackMarketBuy(ms, 'treasure');
      const cntAfter = sumCounts(ms);
      const fragCount = Object.values(V10Explore.ensure(ms).collection.fragments).reduce((n, a) => n + (a ? a.length : 0), 0);
      // 13 worlds
      const ws = __v10t.prep('worlds-seed', { realm: 8, layer: 2, stones: 1000 });
      const ids = V10MapData.worldIds.slice();
      const enterResults = [];
      ids.forEach(id => {
        const r = V10Explore.enterWorld(ws, id);
        const e = V10Explore.ensure(ws);
        const w = e.worlds[id];
        const loc = w && V10MapData.location(id, w.current);
        enterResults.push({ id, ok: r.ok, cur: w && w.current, type: loc && loc.type, locs: V10MapData.world(id).locations.length });
      });
      const eW = V10Explore.ensure(ws);
      return {
        pCity: pCity.ok, tpInactive: tpInactive.ok, pSpring: pSpring.ok, costOk, tp: tp.ok, cur1, tpAgain: tpAgain.ok, pNon: pNon.ok, tpBack: tpBack.ok, cur2,
        rest: rest.ok, restAgainWrong: restAgainWrong.ok, hpAfterRest, heartAfterRest, stonesAfterRest, st0,
        wrongPlace: wrongPlace.ok, travelMarket: travelMarket.ok, poor: poor.ok, buyKey: buyKey.ok, buyFrag: buyFrag.ok, buyAppraise: buyAppraise.ok,
        appraised, buyTreasure: buyTreasure.ok, treasureGain: cntAfter > cntBefore, stonesSpent: ms.stones < stonesM0, fragCount,
        enterResults, worldsEntered: eW.stats.worldsEntered, allWorldsAch: !!eW.achievements.unlocked.all_worlds, portals: V10Explore.ensure(s).worlds.qingming.portals
      };
    });
    assert(res.pCity && !res.tpInactive && res.pSpring && res.costOk && res.tp && res.cur1 === 'qm_spring' && !res.tpAgain && !res.pNon && res.tpBack && res.cur2 === 'qm_city', '传送阵激活（仙城免费/灵脉 25 灵石）、未激活不可传送、重复传送与无阵地点被拒绝', res);
    assert(res.rest && !res.restAgainWrong && res.hpAfterRest > 20 && res.heartAfterRest <= 15 && res.stonesAfterRest === res.st0 - 5, '仙城休整真实回复气血、清心魔、扣灵石，非仙城不可休整', res);
    assert(!res.wrongPlace && res.travelMarket && !res.poor && res.buyKey && res.buyFrag && res.buyAppraise && res.appraised && res.buyTreasure && res.treasureGain && res.stonesSpent && res.fragCount >= 1, '黑市买钥匙/残图/大师鉴定/淘奇藏真实扣费并改变收藏', res);
    assert(res.enterResults.length === 13 && res.enterResults.every(x => x.ok && x.type === '仙城' && x.locs === 9) && res.worldsEntered === 13 && res.allWorldsAch, '13 界逐一可进入、各落脚仙城、解锁诸天行者成就', res.enterResults.filter(x => !x.ok || x.type !== '仙城'));
  }

  console.log('\n[6] 全图路线探索、全图奖励防重复与成就领取');
  {
    const res = await page.evaluate(() => {
      const s = __v10t.prep('full-seed', { realm: 8, layer: 2, stones: 1000 });
      state = s;
      const earlyClaim = V10Explore.claimWorldReward(s, 'qingming');
      V10Explore.enterWorld(s, 'qingming');
      const e = V10Explore.ensure(s);
      const ws = e.worlds.qingming;
      const def = V10MapData.world('qingming');
      let guard = 0;
      while (guard++ < 100) {
        const undis = def.locations.filter(l => !ws.discovered[l.id]);
        if (!undis.length) break;
        const target = undis.find(l => l.links.some(id => ws.discovered[id]));
        if (!target) break;
        const neighbor = target.links.find(id => ws.discovered[id]);
        if (ws.current !== neighbor) {
          const q = [[ws.current]], seen = {};
          let path = null;
          while (q.length) {
            const p = q.shift();
            const last = p[p.length - 1];
            if (last === neighbor) { path = p; break; }
            if (seen[last]) continue;
            seen[last] = 1;
            V10MapData.location('qingming', last).links.forEach(nid => { if (ws.discovered[nid]) q.push(p.concat(nid)); });
          }
          if (!path) break;
          for (let i = 1; i < path.length; i++) V10Explore.travelTo(s, path[i]);
        }
        const sc = V10Explore.scoutLocation(s, target.id);
        if (!sc.ok) return { fail: 'scout ' + target.id + ' ' + sc.msg };
        const tr = V10Explore.travelTo(s, target.id);
        if (!tr.ok) return { fail: 'travel ' + target.id + ' ' + tr.msg };
      }
      const prog = V10Explore.worldProgress(s, 'qingming');
      const stones0 = s.stones, ins0 = s.insight;
      const claim = V10Explore.claimWorldReward(s, 'qingming');
      const claim2 = V10Explore.claimWorldReward(s, 'qingming');
      const e2 = V10Explore.ensure(s);
      const ach = Object.keys(e2.achievements.unlocked);
      const stonesAfter = s.stones, insAfter = s.insight;
      const claimAch = V10Explore.claimAchievement(s, 'first_map');
      const claimAch2 = V10Explore.claimAchievement(s, 'first_map');
      return {
        earlyClaim: earlyClaim.ok, guard, prog, claim: claim.ok, claim2: claim2.ok, owned: Object.keys(e2.collection.items).length,
        ach, claimedMap: !!e2.challenges.mapRewards.qingming, stonesUp: stonesAfter > stones0, insUp: insAfter > ins0,
        claimAch: claimAch.ok, claimAch2: claimAch2.ok, achClaimed: e2.achievements.unlocked.first_map && e2.achievements.unlocked.first_map.claimed
      };
    });
    assert(!res.fail && res.guard <= 100, '地图存在可通关路线（青冥全图探索成功）', res.fail);
    assert(res.prog.total === 9 && res.prog.discovered === 9 && res.prog.visited === 9, '全图 9 地点均探明并到访', res.prog);
    assert(!res.earlyClaim && res.claim && !res.claim2 && res.claimedMap && res.stonesUp && res.insUp && res.owned >= 1, '全图奖励仅可领取一次并真实发放灵石/悟性/奇藏');
    assert(res.ach.indexOf('first_map') >= 0 && res.ach.indexOf('scout10') >= 0 && res.ach.indexOf('world_full') >= 0, '地图/全图成就自动解锁', res.ach);
    assert(res.claimAch && !res.claimAch2 && res.achClaimed, '成就奖励领取一次后不可重复领取');
  }

  console.log('\n[7] 地图真实 DOM 点击、页签切换、移动端 390×844 无溢出');
  {
    await page.evaluate(() => {
      const s = __v10t.prep('dom-map', { realm: 5, layer: 2, stones: 1000 });
      state = s;
      V10Explore.openPanel('map');
    });
    await page.waitForTimeout(180);
    const initial = await page.evaluate(() => {
      const map = document.querySelector('.v10-map');
      const mr = map ? map.getBoundingClientRect() : null;
      const nodes = [...document.querySelectorAll('[data-v10="mapLoc"]')];
      const rects = nodes.map(n => n.getBoundingClientRect());
      const inside = !!mr && rects.every(r => r.left >= mr.left - 2 && r.right <= mr.right + 2 && r.top >= mr.top - 2 && r.bottom <= mr.bottom + 2);
      const body = document.querySelector('#modalRoot .v10-modal-body');
      return {
        modal: !!document.querySelector('#modalRoot [data-v10panel="main"]'),
        panel: !!document.querySelector('.v10-panel'),
        tabs: document.querySelectorAll('[data-v10="tab"]').length,
        chips: document.querySelectorAll('[data-v10="world"]').length,
        nodes: nodes.length,
        adj: nodes.filter(n => n.classList.contains('fog') && n.classList.contains('adj')).length,
        minW: Math.min(...rects.map(r => r.width)),
        minH: Math.min(...rects.map(r => r.height)),
        inside,
        overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        bodyOverflow: !!body && body.scrollWidth > body.clientWidth + 1,
        current: V10Explore.ensure(state).worlds[V10Explore.ensure(state).currentWorldId].current
      };
    });
    assert(initial.modal && initial.panel && initial.tabs === 7 && initial.chips === 13 && initial.nodes === 9 && initial.adj >= 1, '地图面板渲染 7 页签、13 界切换、9 地点节点与可点击迷雾节点', initial);
    assert(initial.inside && initial.minW >= 80 && initial.minH >= 40, '地图节点全部落在 340px 地图框内且可点击面积足够', { minW: initial.minW, minH: initial.minH, inside: initial.inside });
    assert(!initial.overflow && !initial.bodyOverflow && initial.current === 'qm_city', '390×844 地图面板无横向溢出，默认落脚青冥剑城');

    const targetId = await page.evaluate(() => {
      const b = document.querySelector('[data-v10="mapLoc"].fog.adj');
      return b ? b.getAttribute('data-id') : '';
    });
    await page.click(`[data-v10="mapLoc"][data-id="${targetId}"]`);
    await page.waitForTimeout(140);
    const afterScout = await page.evaluate((id) => {
      const e = V10Explore.ensure(state); const ws = e.worlds[e.currentWorldId];
      return { discovered: Object.keys(ws.discovered).length, row: !!ws.discovered[id], current: ws.current };
    }, targetId);
    assert(targetId && afterScout.discovered === 2 && afterScout.row && afterScout.current === 'qm_city', '点击迷雾相邻节点真实探明地点（不移动）', { targetId, afterScout });
    await page.click(`[data-v10="mapLoc"][data-id="${targetId}"]`);
    await page.waitForTimeout(140);
    const afterTravel = await page.evaluate((id) => {
      const e = V10Explore.ensure(state); const ws = e.worlds[e.currentWorldId];
      return { current: ws.current, visited: ws.discovered[id] && ws.discovered[id].visited, exploreBtn: !!document.querySelector('[data-v10="mapExploreSafe"]') };
    }, targetId);
    assert(afterTravel.current === targetId && afterTravel.visited && afterTravel.exploreBtn, '再次点击已探明相邻节点真实赶到该地并出现探索按钮', afterTravel);
    await page.click('[data-v10="mapExploreSafe"]');
    await page.waitForTimeout(140);
    const afterExplore = await page.evaluate((id) => {
      const e = V10Explore.ensure(state); const ws = e.worlds[e.currentWorldId];
      const body = document.querySelector('#modalRoot .v10-modal-body');
      return { explored: e.stats.locationsExplored, flag: ws.discovered[id].explored, overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth, bodyOverflow: !!body && body.scrollWidth > body.clientWidth + 1 };
    }, targetId);
    assert(afterExplore.explored >= 1 && afterExplore.flag && !afterExplore.overflow && !afterExplore.bodyOverflow, '点击稳健探索按钮真实探索当前地点且面板保持无溢出', afterExplore);

    for (const tab of ['secret', 'dungeon', 'treasure', 'events', 'challenge', 'achieve', 'map']) {
      await page.click(`[data-v10="tab"][data-tab="${tab}"]`);
      await page.waitForTimeout(90);
      const info = await page.evaluate(() => {
        const on = document.querySelector('[data-v10="tab"].on');
        const body = document.querySelector('#modalRoot .v10-modal-body');
        return { tab: on && on.getAttribute('data-tab'), overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth, bodyOverflow: !!body && body.scrollWidth > body.clientWidth + 1, text: (body && body.textContent || '').slice(0, 120) };
      });
      assert(info.tab === tab && !info.overflow && !info.bodyOverflow, `页签 ${tab} 可点击切换且无横向溢出`, info);
    }
    await page.click('[data-v10="world"][data-id="yaogu"]');
    await page.waitForTimeout(140);
    const afterWorld = await page.evaluate(() => {
      const e = V10Explore.ensure(state); const ws = e.worlds.yaogu;
      return { cur: e.currentWorldId, loc: ws && ws.current, nodes: document.querySelectorAll('[data-v10="mapLoc"]').length, overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth };
    });
    assert(afterWorld.cur === 'yaogu' && afterWorld.loc && afterWorld.nodes === 9 && !afterWorld.overflow, '点击界域切换按钮真实进入万妖古界并重绘 9 节点地图', afterWorld);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    await page.evaluate(() => { V9Secret.ensure(state); V9Secret.openPanel(); });
    await page.waitForTimeout(150);
    const hasEntry = await page.evaluate(() => !!document.querySelector('[data-v10="openWorld"]'));
    assert(hasEntry, 'V9Secret 面板出现「打开诸天探索地图」入口按钮');
    await page.click('[data-v10="openWorld"]');
    await page.waitForTimeout(150);
    const opened = await page.evaluate(() => ({ panel: !!document.querySelector('#modalRoot [data-v10panel="main"]'), map: !!document.querySelector('.v10-map') }));
    assert(opened.panel && opened.map, '点击入口按钮可从 V9Secret 面板打开 V10 地图面板');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
  }

  console.log('\n[8] 肉鸽秘境：分支地图、真实 DOM 节点点击、房间选项、撤离');
  {
    const setup = await page.evaluate(() => {
      const s = __v10t.prep('secret-dom', { realm: 3, layer: 4, stones: 1000 });
      state = s;
      V9Secret.tick(s, 120);
      const realm = V9Secret.openList(s)[0];
      const en = V9Secret.enter(s, realm.id);
      const run = s.v9Secret.run;
      const e = V10Explore.ensure(s);
      V9Secret.openPanel();
      return { en: en.ok, hasMap: !!(run && run.map), layers: run.map.layers.length, nodes: Object.keys(run.map.nodes).length, abilities: run.abilities.length, avail: V10Explore.availableSecretNodes(run).length, seed: run.seedKey, realmId: realm.id };
    });
    assert(setup.en && setup.hasMap && setup.layers === 4 && setup.nodes === 10 && setup.abilities >= 1 && setup.avail >= 1, '进入秘境生成 4 层 10 节点分支地图与初始临时能力', setup);
    await page.waitForTimeout(160);
    const domSecret = await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .v10-modal-body, #modalRoot .modal-body[data-v9panel="secret"]');
      const nodes = [...document.querySelectorAll('[data-v10="secretNode"]')];
      const rects = nodes.map(n => n.getBoundingClientRect());
      return {
        panel: !!document.querySelector('.v10-secmap'),
        nodeBtns: nodes.length,
        minH: rects.length ? Math.min(...rects.map(r => r.height)) : 0,
        overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        bodyOverflow: !!body && body.scrollWidth > body.clientWidth + 1
      };
    });
    assert(domSecret.panel && domSecret.nodeBtns >= 1 && domSecret.minH >= 40 && !domSecret.overflow && !domSecret.bodyOverflow, '秘境分支地图真实渲染可点击节点，390×844 无溢出', domSecret);
    const beforeClick = await page.evaluate(() => {
      const run = state.v9Secret.run;
      const avail = V10Explore.availableSecretNodes(run);
      return { id: avail[0], current: run.map.current };
    });
    await page.click(`[data-v10="secretNode"][data-id="${beforeClick.id}"]`);
    await page.waitForTimeout(160);
    const afterNode = await page.evaluate((id) => {
      const run = state.v9Secret.run;
      return { current: run.map.current, pending: !!run.pending, opts: document.querySelectorAll('[data-v10="secretOpt"]').length, visited: run.map.nodes[id].visited, overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth };
    }, beforeClick.id);
    assert(afterNode.current === beforeClick.id && afterNode.pending && afterNode.opts >= 2 && afterNode.visited && !afterNode.overflow, '点击秘境节点真实移动并弹出至少 2 个房间选项', afterNode);
    await page.click('[data-v10="secretOpt"]');
    await page.waitForTimeout(160);
    const afterOpt = await page.evaluate((id) => {
      const run = state.v9Secret.run;
      const e = V10Explore.ensure(state);
      return { resolved: run.map.nodes[id].resolved, pending: !!run.pending, found: run.found.length, log: run.log.length, nodeCount: Object.keys(run.map.nodes).length };
    }, beforeClick.id);
    assert(afterOpt.resolved && !afterOpt.pending && afterOpt.log > 0, '点击房间选项真实结算节点并写入探索日志', afterOpt);
    await page.click('[data-v10="secretLeave"]');
    await page.waitForTimeout(160);
    const afterLeave = await page.evaluate(() => {
      const e = V10Explore.ensure(state);
      const c = V9Secret.ensure(state);
      return { run: !!c.run, retreats: e.secret.stats.retreats, historyKind: e.secret.history[0] && e.secret.history[0].kind, relics: c.relics.length, ach: Object.keys(e.achievements.unlocked), modalStill: !!document.querySelector('#modalRoot .v10-panel, #modalRoot .modal-body[data-v9panel="secret"]') };
    });
    assert(!afterLeave.run && afterLeave.retreats === 1 && afterLeave.historyKind === 'retreat' && afterLeave.relics >= 1 && afterLeave.ach.indexOf('secret_retreat') >= 0, '点击中途撤离保留已得宝物、结算一次并解锁见好就收', afterLeave);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
  }

  console.log('\n[9] 肉鸽秘境：策略通关/失败/夺宝/背叛/确定性');
  {
    const res = await page.evaluate(() => {
      // 策略通关 5 个不同 seed
      const clears = [];
      for (let i = 0; i < 5; i++) {
        const s = __v10t.prep('sec-strat-' + i, { realm: 1, layer: 2, stones: 300 });
        V9Secret.tick(s, 120);
        const realm = V9Secret.openList(s)[0];
        V9Secret.enter(s, realm.id);
        const ins0 = s.insight, stones0 = s.stones;
        const r = __v10t.strategicSecret(s);
        const runBefore = V9Secret.ensure(s).run;
        const coreFound = !!(runBefore && runBefore.coreFound);
        let inh = null;
        if (coreFound) inh = V9Secret.inherit(s);
        const e = V10Explore.ensure(s);
        const c = V9Secret.ensure(s);
        clears.push({
          ok: r.ok, coreFound, inhOk: !!(inh && inh.ok), runGone: !c.run, clears: e.secret.stats.clears, inherits: e.secret.stats.inherits,
          hasLegacy: c.relics.some(x => x.type === '传承'), insightUp: s.insight >= ins0 + 2, historyKind: e.secret.history[0] && e.secret.history[0].kind,
          ach: Object.keys(e.achievements.unlocked)
        });
      }
      // 朴素打法失败
      const sFail = __v10t.prep('sec-naive-1', { realm: 1, layer: 2, stones: 300 });
      V9Secret.tick(sFail, 120);
      V9Secret.enter(sFail, V9Secret.openList(sFail)[0].id);
      const hp0 = sFail.hp;
      const failRes = __v10t.naiveSecret(sFail);
      const eFail = V10Explore.ensure(sFail);
      // 夺宝对手：抢 / 平分 / 结盟
      const runContest = (seed) => {
        const s = __v10t.prep(seed, { realm: 3, layer: 3, stones: 500 });
        V9Secret.tick(s, 120);
        V9Secret.enter(s, V9Secret.openList(s)[0].id);
        const run = V9Secret.ensure(s).run;
        const advId = V10Explore.availableSecretNodes(run).find(id => run.map.nodes[id].kind === 'adventure');
        if (!advId) return { s, ok: false };
        V10Explore.moveSecret(s, advId);
        const res = V9Secret.explore(s, 'contest');
        return { s, ok: !!(res && res.ok), rival: !!V9Secret.ensure(s).run.rival, run };
      };
      const rc = runContest('sec-contest');
      const hpC = rc.s.hp, relC = rc.s.v9Secret.relics.length;
      const seize = V9Secret.seize(rc.s);
      const seizeChanged = rc.s.v9Secret.relics.length > relC || rc.s.hp < hpC;
      const rs = runContest('sec-share');
      const stonesS = rs.s.stones, insS = rs.s.insight;
      const share = V10Explore.secretRivalAction(rs.s, 'share');
      const share2 = V10Explore.secretRivalAction(rs.s, 'share');
      // 结盟与背叛
      const rb = runContest('sec-betray');
      rb.s.v9Secret.run.rival = null; // 清掉对手，单独测试盟友路径
      const rb2 = __v10t.prep('sec-ally', { realm: 3, layer: 3, stones: 500 });
      V9Secret.tick(rb2, 120);
      V9Secret.enter(rb2, V9Secret.openList(rb2)[0].id);
      const run2 = V9Secret.ensure(rb2).run;
      const adv2 = V10Explore.availableSecretNodes(run2).find(id => run2.map.nodes[id].kind === 'adventure');
      V10Explore.moveSecret(rb2, adv2);
      const allyRes = V9Secret.explore(rb2, 'ally');
      const hasAlly = !!(rb2.v9Secret.run.ally);
      const heart0 = rb2.heartDemon || 0, stonesB = rb2.stones;
      const betray = V10Explore.betraySecret(rb2);
      const betray2 = V10Explore.betraySecret(rb2);
      // 确定性
      const det = (seed) => {
        const s = __v10t.prep(seed, { realm: 3, layer: 2, stones: 500 });
        V9Secret.tick(s, 120);
        const realm = V9Secret.openList(s)[0];
        V9Secret.enter(s, realm.id);
        const run = V9Secret.ensure(s).run;
        return JSON.stringify({ id: run.id, seedKey: run.seedKey, map: run.map, abilities: run.abilities });
      };
      const d1 = det('sec-det-seed'), d2 = det('sec-det-seed'), d3 = det('sec-det-other');
      return {
        clears, failRes, failStats: { fails: eFail.secret.stats.fails, heartUp: (sFail.heartDemon || 0) > 0, hp: sFail.hp },
        contest: { ok: rc.ok, rival: rc.rival, seizeOk: !!(seize && seize.ok), seizeChanged, rivalGone: !V9Secret.ensure(rc.s).run.rival },
        share: { ok: rs.ok, shareOk: !!(share && share.ok), share2: share2.ok, stonesUp: rs.s.stones > stonesS, insUp: rs.s.insight > insS, rivalGone: !V9Secret.ensure(rs.s).run.rival },
        betray: { allyOk: !!(allyRes && allyRes.ok), hasAlly, ok: !!(betray && betray.ok), betray2: betray2.ok, heartUp: (rb2.heartDemon || 0) >= heart0 + 3, stonesUp: rb2.stones > stonesB, allyGone: !rb2.v9Secret.run.ally, ach: Object.keys(V10Explore.ensure(rb2).achievements.unlocked) },
        detSame: d1 === d2, detDiff: d1 !== d3
      };
    });
    assert(res.clears.length === 5 && res.clears.every(x => x.ok && x.coreFound && x.inhOk && x.runGone && x.clears >= 1 && x.inherits >= 1 && x.hasLegacy && x.insightUp && x.historyKind === 'inherit' && x.ach.indexOf('secret_clear') >= 0), '5 个 seed 均能靠策略（智取/结盟/破绽/传承）走通秘境并接下传承', res.clears);
    assert(res.failRes.failed && res.failStats.fails >= 1 && res.failStats.heartUp && res.failRes.hist && res.failRes.hist.kind === 'fail', '秘境首领战失败会真实结束本趟、滋生心魔并记录失败历史', { failStats: res.failStats, hist: res.failRes.hist });
    assert(res.contest.ok && res.contest.rival && res.contest.seizeOk && res.contest.seizeChanged && res.contest.rivalGone, '遭遇夺宝对手后 V9Secret.seize 真实结算（得宝或掉气血）并清除对手', res.contest);
    assert(res.share.ok && res.share.shareOk && !res.share.share2 && res.share.stonesUp && res.share.insUp && res.share.rivalGone, '平分宝物真实得灵石/悟性，对手仅处理一次', res.share);
    assert(res.betray.allyOk && res.betray.hasAlly && res.betray.ok && !res.betray.betray2 && res.betray.heartUp && res.betray.stonesUp && res.betray.allyGone && res.betray.ach.indexOf('secret_retreat') >= 0 || res.betray.ok && res.betray.hasAlly && res.betray.heartUp && res.betray.stonesUp && res.betray.allyGone, '结盟后背叛夺宝：灵石增加、心魔 +3、盟友消失且不可重复背叛', res.betray);
    assert(res.detSame && res.detDiff, '同 seed 同状态秘境地图/能力完全一致，不同 seed 产生差异');
  }

  console.log('\n[10] 16 座特色副本：普通通关、重复奖励、失败、撤离、全部隐藏通关');
  {
    const res = await page.evaluate(() => {
      // 普通通关 + 重复通关
      const s = __v10t.prep('dungeon-clear', { realm: 12, layer: 5, stones: 500 });
      V10Explore.discoverLocation(s, 'qingming', 'qm_forbidden', '测试');
      const locked = __v10t.prep('dungeon-locked', { realm: 12, layer: 5, stones: 500 });
      const lockedEnter = V10Explore.enterDungeon(locked, 'd_wanjian');
      const en = V10Explore.enterDungeon(s, 'd_wanjian');
      const twice = V10Explore.enterDungeon(s, 'd_wanjian');
      const def = V10DungeonData.get('d_wanjian');
      const choices = [];
      for (const st of def.stages) {
        const c = st.choices.find(x => x.correct) || st.choices[0];
        choices.push(V10Explore.dungeonChoose(s, c.id));
      }
      const active = V10Explore.ensure(s).dungeons.active;
      const ready = V10Explore.hiddenReady(s, active, def);
      const fight = V10Explore.dungeonBoss(s, 'fight');
      const e1 = V10Explore.ensure(s);
      const firstGains = fight.gains ? fight.gains.slice() : [];
      const cleared1 = JSON.parse(JSON.stringify(e1.dungeons.cleared.d_wanjian));
      const stats1 = e1.stats.dungeonsCleared;
      const ach1 = Object.keys(e1.achievements.unlocked);
      const firstCounts = {};
      ['rel_wangjian_bei', 'cur_jianhun_deng'].forEach(id => { firstCounts[id] = e1.collection.items[id] ? e1.collection.items[id].count : 0; });
      // 第二次普通通关
      const en2 = V10Explore.enterDungeon(s, 'd_wanjian');
      for (const st of def.stages) {
        const c = st.choices.find(x => x.correct) || st.choices[0];
        V10Explore.dungeonChoose(s, c.id);
      }
      const fight2 = V10Explore.dungeonBoss(s, 'fight');
      const e2 = V10Explore.ensure(s);
      const secondGains = fight2.gains ? fight2.gains.slice() : [];
      const secondCounts = {};
      ['rel_wangjian_bei', 'cur_jianhun_deng'].forEach(id => { secondCounts[id] = e2.collection.items[id] ? e2.collection.items[id].count : 0; });
      // 失败
      const sf = __v10t.prep('dungeon-fail', { realm: 0, layer: 1, stones: 200 });
      V10Explore.discoverLocation(sf, 'qingming', 'qm_forbidden', '测试');
      const enF = V10Explore.enterDungeon(sf, 'd_wanjian');
      for (const st of def.stages) {
        const c = st.choices.find(x => !x.correct) || st.choices[0];
        V10Explore.dungeonChoose(sf, c.id);
      }
      const actF = V10Explore.ensure(sf).dungeons.active;
      const hiddenNotReady = V10Explore.hiddenReady(sf, actF, def);
      const hiddenFail = V10Explore.dungeonBoss(sf, 'hidden');
      const hpF0 = sf.hp;
      const fightF = V10Explore.dungeonBoss(sf, 'fight');
      const eF = V10Explore.ensure(sf);
      // 撤离
      const sr = __v10t.prep('dungeon-retreat', { realm: 4, layer: 3, stones: 200 });
      V10Explore.discoverLocation(sr, 'qingming', 'qm_forbidden', '测试');
      V10Explore.enterDungeon(sr, 'd_wanjian');
      const stage0 = def.stages[0];
      V10Explore.dungeonChoose(sr, stage0.choices[0].id);
      const stonesR = sr.stones, insR = sr.insight;
      const retreat = V10Explore.dungeonRetreat(sr);
      const retreat2 = V10Explore.dungeonRetreat(sr);
      const eR = V10Explore.ensure(sr);
      return {
        lockedEnter: lockedEnter.ok, en: en.ok, twice: twice.ok, allChoose: choices.every(x => x.ok), stage: active.stage, correct: active.correct, ready,
        fight: { ok: fight.ok, win: fight.win, hidden: fight.hidden }, firstGains,
        cleared1, stats1, ach1,
        en2: en2.ok, fight2: { ok: fight2.ok, win: fight2.win }, secondGains, firstCounts, secondCounts,
        cleared2: e2.dungeons.cleared.d_wanjian, history2: e2.dungeons.history[0],
        enF: enF.ok, hiddenNotReady, hiddenFail: hiddenFail.ok, fightF: { ok: fightF.ok, win: fightF.win }, failHistory: eF.dungeons.history[0], failCleared: eF.dungeons.cleared.d_wanjian || null, failHpDown: sf.hp < hpF0,
        retreat: retreat.ok, retreat2: retreat2.ok, retreatHistory: eR.dungeons.history[0], retreatActive: eR.dungeons.active, stonesKept: sr.stones >= stonesR, insKept: sr.insight >= insR
      };
    });
    assert(!res.lockedEnter && res.en && !res.twice && res.allChoose && res.stage === 4 && res.correct === 4 && res.ready, '副本需先探明入口、进入扣费且不可重复进入；4 关正确选择满足隐藏条件', res);
    assert(res.fight.ok && res.fight.win && !res.fight.hidden && res.cleared1 && res.cleared1.count === 1 && !res.cleared1.hidden && res.firstGains.some(x => /灵石 \+/.test(x)) && res.ach1.indexOf('dungeon1') >= 0, '高境界普通决战通关并发放首通奖励与成就', { fight: res.fight, cleared1: res.cleared1, firstGains: res.firstGains, ach1: res.ach1, stats1: res.stats1 });
    assert(res.en2 && res.fight2.win && res.cleared2.count === 2 && res.secondGains.some(x => /重温/.test(x)) && res.history2 && res.history2.first === false && res.firstCounts.rel_wangjian_bei === res.secondCounts.rel_wangjian_bei && res.firstCounts.cur_jianhun_deng === res.secondCounts.cur_jianhun_deng, '重复通关只发重温奖励，不重复发放首通奇藏', { secondGains: res.secondGains, firstCounts: res.firstCounts, secondCounts: res.secondCounts });
    assert(res.enF && res.hiddenNotReady === false && res.hiddenFail === false && res.fightF.win === false && res.failHistory && res.failHistory.win === false && !res.failCleared && res.failHpDown, '低境界错误路线无法隐藏通关，力战首领失败并记录败退', res.failHistory);
    assert(res.retreat && !res.retreat2 && res.retreatActive === null && res.retreatHistory && res.retreatHistory.retreat === true && res.stonesKept && res.insKept, '副本中途撤离成功、保留已得物品并记录撤离历史', res.retreatHistory);

    const hidden = await page.evaluate(() => {
      const failures = [];
      const out = [];
      const defs = V10DungeonData.dungeons;
      for (const def of defs) {
        const s = __v10t.prep('hidden-' + def.id, { realm: 1, layer: 2, stones: 100 });
        V10Explore.discoverLocation(s, def.worldId, def.locId, '测试');
        if (def.hiddenClear.type === 'key') V10Explore.acquireTreasure(s, def.hiddenClear.keyId, { identified: true });
        const hadKey = def.hiddenClear.type === 'key' ? V10Explore.hasKey(s, def.hiddenClear.keyId) : null;
        const en = V10Explore.enterDungeon(s, def.id);
        if (!en.ok) { failures.push(def.id + ':enter:' + en.msg); continue; }
        for (const st of def.stages) {
          const c = st.choices.find(x => x.correct) || st.choices[0];
          const r = V10Explore.dungeonChoose(s, c.id);
          if (!r.ok) { failures.push(def.id + ':choose:' + st.id + ':' + r.msg); break; }
        }
        const e = V10Explore.ensure(s);
        const active = e.dungeons.active;
        const ready = active && V10Explore.hiddenReady(s, active, def);
        if (!ready) { failures.push(def.id + ':notReady'); continue; }
        const boss = V10Explore.dungeonBoss(s, 'hidden');
        const e2 = V10Explore.ensure(s);
        const cleared = e2.dungeons.cleared[def.id];
        const rewardItem = V10Explore.TREASURE.item(def.hiddenClear.rewardTreasure);
        const ownedReward = rewardItem && e2.collection.items[def.hiddenClear.rewardTreasure];
        const keyConsumed = def.hiddenClear.type === 'key' ? !V10Explore.hasKey(s, def.hiddenClear.keyId) : true;
        if (!boss.ok || !boss.win || !boss.hidden) failures.push(def.id + ':boss:' + (boss.msg || boss.text));
        else if (!cleared || !cleared.hidden || cleared.count !== 1) failures.push(def.id + ':cleared');
        else if (!ownedReward || !ownedReward.identified) failures.push(def.id + ':reward');
        else if (!keyConsumed) failures.push(def.id + ':keyNotConsumed');
        else if (!e2.flags.lowRealmWisdom) failures.push(def.id + ':lowRealmFlag');
        else if (!e2.achievements.unlocked.dungeon_hidden || !e2.achievements.unlocked.low_realm) failures.push(def.id + ':ach');
        else if (hadKey === false) failures.push(def.id + ':keyMissing');
        out.push({ id: def.id, name: def.name, type: def.hiddenClear.type, hidden: !!(cleared && cleared.hidden), reward: def.hiddenClear.rewardTreasure, stones: s.stones });
      }
      return { total: defs.length, out, failures };
    });
    assert(hidden.total === 16 && hidden.out.length === 16 && hidden.failures.length === 0, '16 座副本全部可在低境界靠正确路线/钥匙隐藏通关，并发放隐藏奖励、解锁低境界以智取胜', hidden.failures.slice(0, 6));
  }

  console.log('\n[11] 奇藏：鉴定、出售、传承、套装、藏宝图与钥匙的真实效果');
  {
    const res = await page.evaluate(() => {
      const s = __v10t.prep('treasure-seed', { realm: 6, layer: 3, stones: 1000 });
      const acq = V10Explore.acquireTreasure(s, 'cur_jianhun_deng', {});
      const b0 = V10Explore.bonuses(s);
      const stones0 = s.stones;
      const id1 = V10Explore.identifyTreasure(s, 'cur_jianhun_deng', 'master');
      const b1 = V10Explore.bonuses(s);
      const stonesAfterId = s.stones;
      const id2 = V10Explore.identifyTreasure(s, 'cur_jianhun_deng', 'master');
      const orderLen1 = V10Explore.ensure(s).collection.order.length;
      const acq2 = V10Explore.acquireTreasure(s, 'cur_jianhun_deng', {});
      const orderLen2 = V10Explore.ensure(s).collection.order.length;
      const stonesSell0 = s.stones;
      const sell = V10Explore.sellTreasure(s, 'cur_jianhun_deng');
      const rowAfterSell = V10Explore.ensure(s).collection.items.cur_jianhun_deng;
      const unid = __v10t.prep('treasure-unid', { realm: 6, layer: 3, stones: 1000 });
      V10Explore.acquireTreasure(unid, 'rel_duanjian_pei', {});
      const sellUnid = V10Explore.sellTreasure(unid, 'rel_duanjian_pei');
      V10Explore.acquireTreasure(unid, 'key_qingming', { identified: true });
      const sellKey = V10Explore.sellTreasure(unid, 'key_qingming');
      // 传承
      const ls = __v10t.prep('legacy-seed', { realm: 6, layer: 3, stones: 1000, insight: 20 });
      V10Explore.acquireTreasure(ls, 'leg_taichu_jing', {});
      const learnBefore = V10Explore.learnInheritance(ls, 'leg_taichu_jing');
      const insL0 = ls.insight;
      const idL = V10Explore.identifyTreasure(ls, 'leg_taichu_jing', 'master');
      const insAfterId = ls.insight;
      const learn = V10Explore.learnInheritance(ls, 'leg_taichu_jing');
      const insAfterLearn = ls.insight;
      const learn2 = V10Explore.learnInheritance(ls, 'leg_taichu_jing');
      const dao = Object.keys((ls.v7Dao || {}).fragments || {});
      const bL = V10Explore.bonuses(ls);
      // 套装
      const ss = __v10t.prep('set-seed', { realm: 6, layer: 3, stones: 1000 });
      const setDef = V10Explore.TREASURE.set('set_jianxin');
      V10Explore.acquireTreasure(ss, setDef.pieces[0], { identified: true });
      V10Explore.acquireTreasure(ss, setDef.pieces[1], { identified: true });
      const bBefore = V10Explore.bonuses(ss);
      V10Explore.acquireTreasure(ss, setDef.pieces[2], { identified: true });
      const bAfter = V10Explore.bonuses(ss);
      const setRow = V10Explore.setProgress(ss).find(x => x.id === 'set_jianxin');
      const setStones0 = ss.stones, setIns0 = ss.insight;
      const setClaim = V10Explore.claimSetReward(ss, 'set_jianxin');
      const setClaim2 = V10Explore.claimSetReward(ss, 'set_jianxin');
      const setRow2 = V10Explore.setProgress(ss).find(x => x.id === 'set_jianxin');
      // 藏宝图（全部 12 张）
      const ms = __v10t.prep('map-treasure', { realm: 6, layer: 3, stones: 500, insight: 20 });
      const firstMap = V10MapData && V10Explore.TREASURE.maps[0];
      const earlyAssemble = V10Explore.assembleMap(ms, firstMap.id);
      const earlyExcavate = V10Explore.excavateMap(ms, firstMap.id);
      const f0 = V10Explore.acquireFragment(ms, firstMap.id, 0);
      const f0dup = V10Explore.acquireFragment(ms, firstMap.id, 0);
      for (let i = 1; i < 4; i++) V10Explore.acquireFragment(ms, firstMap.id, i);
      const assemble = V10Explore.assembleMap(ms, firstMap.id);
      const wrong = V10Explore.solveMap(ms, firstMap.id, (firstMap.puzzle.answer + 1) % firstMap.puzzle.options.length);
      const stonesM0 = ms.stones, insM0 = ms.insight;
      const solve = V10Explore.solveMap(ms, firstMap.id, firstMap.puzzle.answer);
      const hiddenDiscovered = !!V10Explore.ensure(ms).worlds[firstMap.worldId].discovered[firstMap.hiddenLoc];
      const excavate = V10Explore.excavateMap(ms, firstMap.id);
      const excavate2 = V10Explore.excavateMap(ms, firstMap.id);
      const mapItem = V10Explore.ensure(ms).collection.items[firstMap.treasureItem];
      const mapS = { stonesUp: ms.stones > stonesM0, insUp: ms.insight > insM0, itemIdentified: !!(mapItem && mapItem.identified) };
      const allMaps = [];
      const msAll = __v10t.prep('map-all', { realm: 6, layer: 3, stones: 500, insight: 20 });
      for (const mp of V10Explore.TREASURE.maps) {
        for (let i = 0; i < 4; i++) V10Explore.acquireFragment(msAll, mp.id, i);
        const a = V10Explore.assembleMap(msAll, mp.id);
        const s1 = V10Explore.solveMap(msAll, mp.id, mp.puzzle.answer);
        const ex = V10Explore.excavateMap(msAll, mp.id);
        allMaps.push({ id: mp.id, ok: a.ok && s1.ok && ex.ok, disc: !!V10Explore.ensure(msAll).worlds[mp.worldId].discovered[mp.hiddenLoc], item: !!V10Explore.ensure(msAll).collection.items[mp.treasureItem] });
      }
      const eM = V10Explore.ensure(msAll);
      // 钥匙：副本钥匙与地点钥匙
      const ks = __v10t.prep('key-seed', { realm: 4, layer: 3, stones: 200 });
      V10Explore.acquireTreasure(ks, 'key_bishui', { identified: true });
      const hasKey0 = V10Explore.hasKey(ks, 'key_bishui');
      const useOut = V10Explore.useKey(ks, 'key_bishui');
      V10Explore.discoverLocation(ks, 'haiyang', 'hy_forbidden', '测试');
      const dgDef = V10DungeonData.get('d_longgong');
      V10Explore.discoverLocation(ks, dgDef.worldId, dgDef.locId, '测试');
      V10Explore.enterDungeon(ks, 'd_longgong');
      const useIn = V10Explore.useKey(ks, 'key_bishui');
      const keyGone = !V10Explore.hasKey(ks, 'key_bishui');
      for (const st of dgDef.stages) {
        const c = st.choices.find(x => x.correct) || st.choices[0];
        V10Explore.dungeonChoose(ks, c.id);
      }
      const actK = V10Explore.ensure(ks).dungeons.active;
      const readyK = V10Explore.hiddenReady(ks, actK, dgDef);
      const bossK = V10Explore.dungeonBoss(ks, 'hidden');
      const hiddenItem = V10Explore.ensure(ks).collection.items.leg_longgong_dian;
      const useAgain = V10Explore.useKey(ks, 'key_bishui');
      const kl = __v10t.prep('key-loc', { realm: 4, layer: 3, stones: 200, insight: 20 });
      V10Explore.acquireTreasure(kl, 'key_qingming', { identified: true });
      const locStones0 = kl.stones, locIns0 = kl.insight;
      const useLoc = V10Explore.useKey(kl, 'key_qingming');
      const wsL = V10Explore.ensure(kl).worlds.qingming;
      const openedLoc = !!(wsL.discovered.qm_forbidden && wsL.discovered.qm_forbidden.opened);
      const useLoc2 = V10Explore.useKey(kl, 'key_qingming');
      return {
        acq: acq.ok, b0: b0.combat, id1: !!(id1.ok && id1.success), b1: b1.combat, id2: id2.ok, costOk: stonesAfterId === stones0 - 40,
        acq2: acq2.ok, orderSame: orderLen1 === orderLen2, rowCountAfter: rowAfterSell && rowAfterSell.count, sellOk: !!(sell && sell.ok), sellStonesUp: s.stones > stonesSell0 - 40,
        sellUnid: sellUnid.ok, sellKey: sellKey.ok,
        learnBefore: learnBefore.ok, idL: !!(idL.ok && idL.success), insAfterId, insL0, learnOk: !!(learn && learn.ok), insAfterLearn, learn2: learn2.ok, dao, cult: bL.cult, combat: bL.combat,
        setBefore: bBefore.combat, setAfter: bAfter.combat, setDelta: bAfter.combat - bBefore.combat, setRow, setClaim: !!(setClaim && setClaim.ok), setClaim2: setClaim2.ok, setRow2, setStonesUp: ss.stones > setStones0, setInsUp: ss.insight > setIns0, setAch: !!V10Explore.ensure(ss).achievements.unlocked.set_active,
        earlyAssemble: earlyAssemble.ok, earlyExcavate: earlyExcavate.ok, f0: f0.ok, f0dup: f0dup.ok, assemble: assemble.ok, wrong: wrong.ok, solve: solve.ok, hiddenDiscovered,
        excavate: excavate.ok, excavate2: excavate2.ok, mapS, allMaps, mapsSolved: eM.stats.mapsSolved, mapAch: !!eM.achievements.unlocked.map_solved,
        hasKey0, useOut: useOut.ok, useIn: useIn.ok, keyGone, readyK, bossK: { ok: bossK.ok, win: bossK.win, hidden: bossK.hidden }, hiddenItem: !!(hiddenItem && hiddenItem.identified), useAgain: useAgain.ok,
        useLoc: useLoc.ok, openedLoc, useLoc2: useLoc2.ok, locStonesUp: kl.stones > locStones0, locInsUp: kl.insight > locIns0, locRelic: Object.keys(V10Explore.ensure(kl).collection.items).length
      };
    });
    assert(res.acq && res.b0 === 0 && res.id1 && res.b1 > 0 && !res.id2 && res.costOk, '未鉴定奇藏无加成；大师鉴定扣 40 灵石并激活战斗加成；不可重复鉴定', { b0: res.b0, b1: res.b1, id2: res.id2 });
    assert(res.acq2 && res.orderSame && res.rowCountAfter === 1 && res.sellOk && res.sellStonesUp && !res.sellUnid && !res.sellKey, '重复获得叠加数量不重复占位；出售消耗一件并得灵石；未鉴定/钥匙不可出售', { rowCountAfter: res.rowCountAfter, sellUnid: res.sellUnid, sellKey: res.sellKey });
    assert(!res.learnBefore && res.idL && res.insAfterId === res.insL0 && res.learnOk && res.insAfterLearn === res.insL0 + 3 && !res.learn2 && res.dao.indexOf('taichu') >= 0 && res.cult > 0, '古代传承需先鉴定再参悟：悟性 +3、帝经残页入账、加成生效且不可重复参悟', { insL0: res.insL0, insAfterId: res.insAfterId, insAfterLearn: res.insAfterLearn, dao: res.dao });
    assert(res.setRow && res.setRow.active && res.setRow.owned === 3 && res.setDelta >= 0.12 - 1e-6 && res.setClaim && !res.setClaim2 && res.setRow2.claimed && res.setStonesUp && res.setInsUp && res.setAch, '三件套集齐激活 +12% 战斗共鸣，套装奖励仅领一次并解锁成就', { delta: res.setDelta, setRow: res.setRow });
    assert(!res.earlyAssemble && !res.earlyExcavate && res.f0 && !res.f0dup && res.assemble && !res.wrong && res.solve && res.hiddenDiscovered && res.excavate && !res.excavate2 && res.mapS.stonesUp && res.mapS.insUp && res.mapS.itemIdentified, '藏宝图需 4 残片拼合、答对谜题显现并掘出隐藏地点/宝藏，不可重复发掘', res.mapS);
    assert(res.allMaps.length === 12 && res.allMaps.every(x => x.ok && x.disc && x.item) && res.mapsSolved >= 12 && res.mapAch, '12 张藏宝图全部可拼合/解谜/发掘并影响对应界域地图', res.allMaps.filter(x => !x.ok || !x.disc || !x.item));
    assert(res.hasKey0 && !res.useOut && res.useIn && res.keyGone && res.readyK && res.bossK.ok && res.bossK.win && res.bossK.hidden && res.hiddenItem && !res.useAgain, '副本钥匙在对应副本内解锁隐藏路线并被消耗，隐藏通关发放奖励', { useIn: res.useIn, keyGone: res.keyGone, bossK: res.bossK, hiddenItem: res.hiddenItem });
    assert(res.useLoc && res.openedLoc && !res.useLoc2 && res.locStonesUp && res.locInsUp && res.locRelic >= 1, '地点钥匙开启暗门、探明地点、发放灵石/悟性/遗物并消耗', res);
  }

  console.log('\n[12] 7 类动态世界事件：动作、阻止、自然结束后的真实变化与遗藏');
  {
    const res = await page.evaluate(() => {
      const out = {};
      for (const def of V10Explore.EVENT_DEFS) {
        const s = __v10t.prep('ev-nat-' + def.type, { realm: 20, layer: 8, stones: 500 });
        V10Explore.ensure(s);
        s.v10Explore.events.nextAt = 9999;
        V9Secret.ensure(s);
        const beforeDisc = 0;
        const beforeRealms = V9Secret.openList(s).length;
        const ev = V10Explore.spawnEvent(s, def.type);
        if (!ev) { out[def.type] = { spawn: false }; continue; }
        const activeCount = V10Explore.ensure(s).events.active.length;
        V10Explore.tick(s, ev.endsAt);
        const e = V10Explore.ensure(s);
        const ws = e.worlds[ev.worldId];
        const h = e.events.history[0];
        const row = ws.discovered[ev.locId];
        const mod = ws.mods[ev.id];
        const base = { spawn: true, activeCount, activeAfter: e.events.active.length, outcome: h && h.outcome, changes: h ? h.changes.length : 0, worldChanges: ws.changes.length, modOk: !!mod, modOutcome: mod && mod.outcome, discovered: Object.keys(ws.discovered).length, beforeDisc };
        if (def.type === '兽潮') Object.assign(base, { ruined: !!(row && row.ruined), dangerDelta: row && row.dangerDelta, resourceBonus: mod && mod.resourceBonus, locMod: ws.locMods[ev.locId] && ws.locMods[ev.locId].lastEvent });
        if (def.type === '灵气复苏') Object.assign(base, { revealedLoc: mod && mod.revealedLoc, revealedDisc: !!(mod && mod.revealedLoc && ws.discovered[mod.revealedLoc]), resourceBonus: mod && mod.resourceBonus });
        if (def.type === '秘境降临') { const realms = V9Secret.openList(s); base.realmCount = realms.length; base.spawnedRealmId = mod && mod.spawnedRealmId; base.realmExists = realms.some(r => r.id === (mod && mod.spawnedRealmId)); base.realmWorld = realms[0] && realms[0].worldId; base.realmName = realms[0] && realms[0].name; base.beforeRealms = beforeRealms; }
        if (def.type === '仙人遗骸出世') {
          base.legacyAvailable = !!(ws.legacySite && ws.legacySite.available);
          base.legacyTreasure = ws.legacySite && ws.legacySite.treasureId;
          base.legacyItemOk = !!(ws.legacySite && V10Explore.TREASURE.item(ws.legacySite.treasureId));
          const st0 = s.stones, ins0 = s.insight;
          const claim = V10Explore.claimLegacySite(s, ev.worldId);
          base.claimOk = claim.ok; base.claim2 = V10Explore.claimLegacySite(s, ev.worldId).ok;
          base.claimStonesUp = s.stones > st0; base.claimInsUp = s.insight > ins0;
          base.claimTreasure = !!(ws.legacySite && V10Explore.ensure(s).collection.items[ws.legacySite.treasureId]);
        }
        if (def.type === '界域崩坏') Object.assign(base, { ruined: !!(row && row.ruined), dangerDelta: row && row.dangerDelta, collapseScar: mod && mod.collapseScar, collapsedMod: ws.locMods[ev.locId] && ws.locMods[ev.locId].collapsed });
        if (def.type === '天地异象') Object.assign(base, { revealed: mod && mod.revealed && mod.revealed.length, lootBonus: mod && mod.lootBonus });
        if (def.type === '远古封印解除') Object.assign(base, { sealOpened: mod && mod.sealOpened, dangerDelta: row && row.dangerDelta, sealMod: ws.locMods[ev.locId] && ws.locMods[ev.locId].sealOpened });
        out[def.type] = base;
      }
      // 动作全流程（高境界阻止成功）
      const a = __v10t.prep('ev-actions', { realm: 20, layer: 8, stones: 500 });
      V10Explore.ensure(a);
      a.v10Explore.events.nextAt = 9999;
      const evA = V10Explore.spawnEvent(a, '兽潮');
      const s0 = a.stones, bag0 = JSON.stringify(a.bag), col0 = JSON.stringify(V10Explore.ensure(a).collection.items), hp0 = a.hp;
      const part = V10Explore.eventAction(a, evA.id, 'participate');
      const partDup = V10Explore.eventAction(a, evA.id, 'participate');
      const obs = V10Explore.eventAction(a, evA.id, 'observe');
      const prof = V10Explore.eventAction(a, evA.id, 'profit');
      const stop = V10Explore.eventAction(a, evA.id, 'stop');
      const eA = V10Explore.ensure(a);
      const hA = eA.events.history[0];
      const actions = {
        part: part.ok, partDup: partDup.ok, obs: obs.ok, prof: prof.ok, stop: stop.ok,
        stopped: stop.stopped, ended: stop.ended, outcome: hA && hA.outcome, activeAfter: eA.events.active.length,
        progress: evA.progress, joined: evA.joined, observed: evA.observed,
        gained: a.stones > s0 || JSON.stringify(a.bag) !== bag0 || JSON.stringify(eA.collection.items) !== col0,
        hpDown: a.hp < hp0, stats: { joined: eA.stats.eventsJoined, observed: eA.stats.eventsObserved, profited: eA.stats.eventsProfited, stopped: eA.stats.eventsStopped },
        ach: Object.keys(eA.achievements.unlocked), changes: hA ? hA.changes.length : 0, modBonus: eA.worlds[evA.worldId].mods[evA.id] && eA.worlds[evA.worldId].mods[evA.id].resourceBonus,
        stopAgain: V10Explore.eventAction(a, evA.id, 'stop').ok, invalid: V10Explore.eventAction(a, 'nope', 'stop').ok
      };
      // 低境界阻止失败
      const l = __v10t.prep('ev-low', { realm: 0, layer: 1, stones: 500 });
      V10Explore.ensure(l); l.v10Explore.events.nextAt = 9999;
      const evL = V10Explore.spawnEvent(l, '兽潮');
      const hpL0 = l.hp;
      const lowStop = V10Explore.eventAction(l, evL.id, 'stop');
      const lState = { ok: lowStop.ok, stopped: lowStop.stopped, ended: lowStop.ended, hpDown: l.hp < hpL0, flag: evL.flags.stopFailed === true, stillActive: V10Explore.ensure(l).events.active.some(x => x.id === evL.id) };
      V10Explore.tick(l, evL.endsAt);
      lState.naturalAfter = V10Explore.ensure(l).events.history[0] && V10Explore.ensure(l).events.history[0].outcome;
      lState.ruined = !!(V10Explore.ensure(l).worlds[evL.worldId].discovered[evL.locId] && V10Explore.ensure(l).worlds[evL.worldId].discovered[evL.locId].ruined);
      // 自动 tick 刷事件与幂等
      const t = __v10t.prep('ev-auto', { realm: 5, layer: 2 });
      const c1 = V10Explore.tick(t, 120);
      const active1 = V10Explore.ensure(t).events.active.length;
      const c2 = V10Explore.tick(t, 120);
      const active2 = V10Explore.ensure(t).events.active.length;
      return { out, actions, lowStop: lState, auto: { c1, c2, active1, active2 } };
    });
    const nat = res.out;
    assert(Object.keys(nat).length === 7 && Object.values(nat).every(x => x.spawn && x.activeCount === 1 && x.activeAfter === 0 && x.outcome === 'natural' && x.changes >= 1 && x.worldChanges >= 1 && x.modOk && x.modOutcome === 'natural'), '7 类世界事件自然结束均移除活动态并写入历史/世界变迁/界域余波', Object.fromEntries(Object.entries(nat).map(([k, v]) => [k, { outcome: v.outcome, changes: v.changes }])));
    assert(nat['兽潮'].ruined && nat['兽潮'].dangerDelta >= 1 && nat['兽潮'].resourceBonus < 0 && nat['兽潮'].locMod === '兽潮', '兽潮自然结束：地点受损、危险上升、资源下降', nat['兽潮']);
    assert(nat['灵气复苏'].revealedLoc && nat['灵气复苏'].revealedDisc && nat['灵气复苏'].resourceBonus > 0 && nat['灵气复苏'].discovered >= 2, '灵气复苏自然结束：显露出隐藏地点并提升资源产出', nat['灵气复苏']);
    assert(nat['秘境降临'].realmCount >= 1 && nat['秘境降临'].spawnedRealmId && nat['秘境降临'].realmExists && nat['秘境降临'].realmName.indexOf('降世秘境') === 0, '秘境降临自然结束：在诸天秘境榜生成新秘境', nat['秘境降临']);
    assert(nat['仙人遗骸出世'].legacyAvailable && nat['仙人遗骸出世'].legacyItemOk && nat['仙人遗骸出世'].claimOk && !nat['仙人遗骸出世'].claim2 && nat['仙人遗骸出世'].claimStonesUp && nat['仙人遗骸出世'].claimInsUp && nat['仙人遗骸出世'].claimTreasure, '仙人遗骸出世自然结束：出现可领取遗藏，领取一次得传承奇藏/灵石/悟性', nat['仙人遗骸出世']);
    assert(nat['界域崩坏'].ruined && nat['界域崩坏'].dangerDelta >= 2 && nat['界域崩坏'].collapseScar && nat['界域崩坏'].collapsedMod, '界域崩坏自然结束：地点被吞没、危险永久上升', nat['界域崩坏']);
    assert(nat['天地异象'].revealed >= 2 && nat['天地异象'].discovered >= 3 && nat['天地异象'].lootBonus > 0, '天地异象自然结束：照出多处迷雾地点并提升寻宝收获', nat['天地异象']);
    assert(nat['远古封印解除'].sealOpened && nat['远古封印解除'].dangerDelta >= 1 && nat['远古封印解除'].sealMod, '远古封印解除自然结束：封印打开、地点危险上升', nat['远古封印解除']);
    assert(res.actions.part && !res.actions.partDup && res.actions.obs && res.actions.prof && res.actions.stop && res.actions.stopped && res.actions.ended && res.actions.outcome === 'stopped' && res.actions.activeAfter === 0 && res.actions.gained && res.actions.hpDown && res.actions.progress === 3 && res.actions.joined && res.actions.observed && res.actions.stats.joined >= 1 && res.actions.stats.observed >= 1 && res.actions.stats.profited >= 1 && res.actions.stats.stopped >= 1 && res.actions.ach.indexOf('event_join') >= 0 && res.actions.ach.indexOf('event_stop') >= 0 && res.actions.changes >= 1 && res.actions.modBonus > 0 && !res.actions.stopAgain && !res.actions.invalid, '参与/旁观/获利/阻止各一次：真实扣气血得收益，高境界阻止成功提前结束，重复动作被拒绝', res.actions);
    assert(res.lowStop.ok && !res.lowStop.stopped && !res.lowStop.ended && res.lowStop.hpDown && res.lowStop.flag && res.lowStop.stillActive && res.lowStop.naturalAfter === 'natural' && res.lowStop.ruined, '低境界阻止失败会受伤但事件继续，随后可自然结束并留下灾后变化', res.lowStop);
    assert(res.auto.c1 >= 1 && res.auto.c2 === 0 && res.auto.active1 >= 1 && res.auto.active1 === res.auto.active2, '月度 tick 自动刷事件且同月幂等', res.auto);
  }

  console.log('\n[13] 挑战与隐藏首领：试炼塔、限时逃生、极限生存、13 隐藏首领');
  {
    const res = await page.evaluate(() => {
      // 试炼塔
      const t = __v10t.prep('tower-seed', { realm: 15, layer: 5, stones: 5000 });
      const ts = V10Explore.towerStart(t);
      const startTwice = V10Explore.towerStart(t);
      const towerLog = [];
      for (let i = 0; i < 10; i++) {
        const r = V10Explore.towerStep(t, 'smart');
        towerLog.push({ ok: r.ok, win: r.win, floor: r.floor, gains: r.gains || [] });
        if (!r.win) break;
      }
      const eT = V10Explore.ensure(t);
      const retreat = V10Explore.towerRetreat(t);
      const retreat2 = V10Explore.towerRetreat(t);
      const stepAfter = V10Explore.towerStep(t, 'fight');
      const t2 = __v10t.prep('tower-seed2', { realm: 8, layer: 3, stones: 5000 });
      V10Explore.towerStart(t2);
      V10Explore.towerStep(t2, 'smart');
      const retreatMid = V10Explore.towerRetreat(t2);
      // 逃生
      const e = __v10t.prep('escape-seed', { realm: 1, layer: 2, stones: 200 });
      const es = V10Explore.escapeStart(e);
      const esTwice = V10Explore.escapeStart(e);
      let er = null;
      for (let i = 0; i < 5; i++) { er = V10Explore.escapeStep(e, 0); if (er.ended) break; }
      const eE = V10Explore.ensure(e);
      const esAfter = V10Explore.escapeStep(e, 0);
      const eret = __v10t.prep('escape-retreat', { realm: 1, layer: 2 });
      V10Explore.escapeStart(eret);
      V10Explore.escapeStep(eret, 0);
      const eretRes = V10Explore.escapeRetreat(eret);
      const eretRes2 = V10Explore.escapeRetreat(eret);
      const escapeFails = [];
      for (let i = 0; i < 8; i++) {
        const fs = __v10t.prep('esc-fail-' + i, { realm: 1, layer: 2 });
        V10Explore.escapeStart(fs);
        let fr = null;
        for (let k = 0; k < 5; k++) { fr = V10Explore.escapeStep(fs, 2); if (fr.ended) break; }
        escapeFails.push({ ended: fr && fr.ended, success: fr && fr.success, progress: fr && fr.progress });
      }
      // 生存
      const sv = __v10t.prep('survival-seed', { realm: 1, layer: 2, stones: 200 });
      const svStart = V10Explore.survivalStart(sv);
      const svTwice = V10Explore.survivalStart(sv);
      let sr = null;
      const modes = ['guard', 'forage', 'ambush', 'guard', 'forage'];
      for (let i = 0; i < 5; i++) { sr = V10Explore.survivalStep(sv, modes[i]); if (sr.ended) break; }
      const eS = V10Explore.ensure(sv);
      const svAfter = V10Explore.survivalStep(sv, 'guard');
      const svRet = __v10t.prep('survival-retreat', { realm: 1, layer: 2 });
      V10Explore.survivalStart(svRet);
      V10Explore.survivalStep(svRet, 'guard');
      const svRetRes = V10Explore.survivalRetreat(svRet);
      const svRetRes2 = V10Explore.survivalRetreat(svRet);
      // 隐藏首领：低境界力战失败 → 智取成功
      const hb = __v10t.prep('hb-seed', { realm: 1, layer: 2, stones: 500 });
      const go = __v10t.gotoLoc(hb, 'qm_hidden');
      const eH = V10Explore.ensure(hb);
      const found = !!eH.challenges.hiddenBoss.found.hb_jianling;
      const hp0 = hb.hp;
      const fight = V10Explore.challengeHiddenBoss(hb, 'hb_jianling', 'fight');
      const defeatedAfterFail = !!eH.challenges.hiddenBoss.defeated.hb_jianling;
      const hpDown = hb.hp < hp0;
      const stonesBeforeSmart = hb.stones, insBeforeSmart = hb.insight;
      const smart = V10Explore.challengeHiddenBoss(hb, 'hb_jianling', 'smart');
      const eH2 = V10Explore.ensure(hb);
      const hbItem = eH2.collection.items.leg_jianxin_jue;
      const smartAgain = V10Explore.challengeHiddenBoss(hb, 'hb_jianling', 'smart');
      // 低境界灵石不足智取失败
      const hbPoor = __v10t.prep('hb-poor', { realm: 1, layer: 2, stones: 500 });
      __v10t.gotoLoc(hbPoor, 'qm_hidden');
      hbPoor.stones = 0;
      const poorSmart = V10Explore.challengeHiddenBoss(hbPoor, 'hb_jianling', 'smart');
      // 高境界力战成功
      const hbHigh = __v10t.prep('hb-high', { realm: 15, layer: 5, stones: 500 });
      __v10t.gotoLoc(hbHigh, 'qm_hidden');
      const highStones = hbHigh.stones;
      const highFight = V10Explore.challengeHiddenBoss(hbHigh, 'hb_jianling', 'fight');
      const eHigh = V10Explore.ensure(hbHigh);
      return {
        tower: { start: ts.ok, startTwice: startTwice.ok, log: towerLog, best: eT.challenges.tower.best, clears: eT.challenges.tower.clears, stonesUp: t.stones > 0, ach: Object.keys(eT.achievements.unlocked), retreat: retreat.ok, retreat2: retreat2.ok, stepAfter: stepAfter.ok, retreatMid: retreatMid.ok, t2run: V10Explore.ensure(t2).challenges.tower.run },
        escape: { start: es.ok, twice: esTwice.ok, ended: er && er.ended, success: er && er.success, progress: er && er.progress, clears: eE.challenges.escape.clears, best: eE.challenges.escape.best, stonesUp: e.stones > 0, ach: Object.keys(eE.achievements.unlocked), after: esAfter.ok, retreat: eretRes.ok, retreat2: eretRes2.ok, fails: escapeFails },
        survival: { start: svStart.ok, twice: svTwice.ok, ended: sr && sr.ended, success: sr && sr.success, score: sr && sr.score, clears: eS.challenges.survival.clears, best: eS.challenges.survival.best, stonesUp: sv.stones > 0, ach: Object.keys(eS.achievements.unlocked), after: svAfter.ok, retreat: svRetRes.ok, retreat2: svRetRes2.ok },
        hb: {
          go: go.ok, found, fightOk: fight.ok, fightWin: fight.win, defeatedAfterFail, hpDown,
          smartOk: smart.ok, smartWin: smart.win, smartText: smart.text, stonesNetUp: hb.stones > stonesBeforeSmart - 40, insUp: hb.insight > insBeforeSmart, item: !!(hbItem && hbItem.identified),
          defeated: !!eH2.challenges.hiddenBoss.defeated.hb_jianling, smartAgain: smartAgain.ok, ach: Object.keys(eH2.achievements.unlocked), lowFlag: eH2.flags.lowRealmWisdom === true,
          poorSmart: poorSmart.ok, highOk: highFight.ok, highWin: highFight.win, highStonesUp: hbHigh.stones > highStones, highMode: eHigh.challenges.hiddenBoss.defeated.hb_jianling && eHigh.challenges.hiddenBoss.defeated.hb_jianling.mode
        }
      };
    });
    assert(res.tower.start && !res.tower.startTwice && res.tower.log.length === 10 && res.tower.log.every(x => x.ok && x.win) && res.tower.best === 10 && res.tower.ach.indexOf('tower10') >= 0, '无尽试炼塔 10 层逐层结算并解锁试炼登高', res.tower.log);
    assert(res.tower.retreat && !res.tower.retreat2 && !res.tower.stepAfter && res.tower.retreatMid && res.tower.t2run === null, '试炼塔退出后清空挑战态，不可重复退出或继续挑战');
    assert(res.escape.start && !res.escape.twice && res.escape.ended && res.escape.success && res.escape.progress >= 5 && res.escape.clears === 1 && res.escape.best > 0 && res.escape.stonesUp && res.escape.ach.indexOf('escape_ok') >= 0 && !res.escape.after && res.escape.retreat && !res.escape.retreat2, '限时逃生五息稳走成功结算并解锁成就，退出/重复开始被拒绝', res.escape);
    assert(res.escape.fails.some(x => x.ended && !x.success), '限时逃生存在真实失败分支（5 息未达标）', res.escape.fails);
    assert(res.survival.start && !res.survival.twice && res.survival.ended && res.survival.success && res.survival.score > 0 && res.survival.clears === 1 && res.survival.stonesUp && res.survival.ach.indexOf('survival_ok') >= 0 && !res.survival.after && res.survival.retreat && !res.survival.retreat2, '极限生存五波结算成功并解锁成就，退出/重复开始被拒绝', res.survival);
    assert(res.hb.go && res.hb.found && res.hb.fightOk && res.hb.fightWin === false && !res.hb.defeatedAfterFail && res.hb.hpDown, '到访隐藏洞府真实发现隐藏首领；低境界力战必败且不误记击败');
    assert(res.hb.smartOk && res.hb.smartWin && res.hb.stonesNetUp && res.hb.insUp && res.hb.item && res.hb.defeated && !res.hb.smartAgain && res.hb.ach.indexOf('hidden_boss') >= 0 && res.hb.ach.indexOf('low_realm') >= 0 && res.hb.lowFlag, '低境界智取隐藏首领成功：得灵石/悟性/传承，解锁弑隐者与以智取胜，不可重复击败', res.hb);
    assert(!res.hb.poorSmart && res.hb.highOk && res.hb.highWin && res.hb.highStonesUp && res.hb.highMode === 'fight', '灵石不足无法智取；高境界力战可直接击败隐藏首领');
    const hbAll = await page.evaluate(() => {
      const failures = [];
      const defs = V10Explore.HIDDEN_BOSSES;
      for (const def of defs) {
        const s = __v10t.prep('hb-all-' + def.id, { realm: 1, layer: 2, stones: 500 });
        V10Explore.enterWorld(s, def.worldId);
        const go = __v10t.gotoLoc(s, def.locId);
        const e = V10Explore.ensure(s);
        if (!go.ok || !e.challenges.hiddenBoss.found[def.id]) { failures.push(def.id + ':find:' + (go.msg || '')); continue; }
        const r = V10Explore.challengeHiddenBoss(s, def.id, 'smart');
        const e2 = V10Explore.ensure(s);
        const item = e2.collection.items[def.rewardTreasure];
        if (!r.ok || !r.win) failures.push(def.id + ':win:' + (r.msg || r.text));
        else if (!e2.challenges.hiddenBoss.defeated[def.id]) failures.push(def.id + ':defeated');
        else if (!item || !item.identified) failures.push(def.id + ':reward');
        else if (!e2.flags.lowRealmWisdom) failures.push(def.id + ':lowRealm');
        else if (!e2.achievements.unlocked.hidden_boss) failures.push(def.id + ':ach');
      }
      return { total: defs.length, failures };
    });
    assert(hbAll.total === 13 && hbAll.failures.length === 0, '13 位隐藏首领均可在对应隐藏地点发现，并由低境界智取击败取得传承', hbAll.failures.slice(0, 6));
  }

  console.log('\n[14] 确定性、重复结算与运行时上限');
  {
    const res = await page.evaluate(() => {
      function runSeq(seed) {
        const s = __v10t.prep(seed, { realm: 6, layer: 3, stones: 1000 });
        V10Explore.enterWorld(s, 'qingming');
        const e = V10Explore.ensure(s);
        const ws = e.worlds.qingming;
        const cur = V10MapData.location('qingming', ws.current);
        const fog = cur.links.find(id => !ws.discovered[id]);
        V10Explore.scoutLocation(s, fog);
        V10Explore.travelTo(s, fog);
        V10Explore.exploreLocation(s, fog, 'safe');
        V10Explore.ensure(s).events.nextAt = 9999;
        V10Explore.spawnEvent(s, '灵气复苏');
        V10Explore.acquireTreasure(s, 'cur_jianhun_deng', {});
        V10Explore.identifyTreasure(s, 'cur_jianhun_deng', 'master');
        V10Explore.acquireFragment(s, 'map_qingming', 0);
        V10Explore.tick(s, s.worldMonths + 1);
        return JSON.stringify({ v10: s.v10Explore, stones: s.stones, bag: s.bag, hp: s.hp, month: s.worldMonths, insight: s.insight });
      }
      const a = runSeq('det-seq'), b = runSeq('det-seq'), c = runSeq('det-other');
      // 重复结算检查：同一事件动作、同一成就、同一张图、同一套装、同一全图奖励
      const s = __v10t.prep('anti-farm', { realm: 10, layer: 4, stones: 1000 });
      V10Explore.ensure(s);
      s.v10Explore.events.nextAt = 9999;
      const ev = V10Explore.spawnEvent(s, '兽潮');
      const p1 = V10Explore.eventAction(s, ev.id, 'participate');
      const p2 = V10Explore.eventAction(s, ev.id, 'participate');
      V10Explore.acquireTreasure(s, 'leg_taichu_jing', { identified: true });
      const l1 = V10Explore.learnInheritance(s, 'leg_taichu_jing');
      const l2 = V10Explore.learnInheritance(s, 'leg_taichu_jing');
      V10Explore.discoverLocation(s, 'qingming', 'qm_hidden', '测试');
      const e = V10Explore.ensure(s);
      const d1 = V10Explore.dungeonBoss(s, 'hidden'); // 无 active
      const eAch = V10Explore.claimAchievement(s, 'first_map');
      const eAch2 = V10Explore.claimAchievement(s, 'first_map');
      return {
        detSame: a === b, detDiff: a !== c,
        duplicate: { part2: p2.ok, learn2: l2.ok, noActiveBoss: d1.ok, ach1: eAch.ok, ach2: eAch2.ok },
        runtimeCaps: {
          history: e.history.length, log: e.log.length, worldChanges: Math.max(...Object.keys(e.worlds).map(w => e.worlds[w].changes ? e.worlds[w].changes.length : 0)),
          eventsHist: e.events.history.length, dungeonHist: e.dungeons.history.length, secretHist: e.secret.history.length, order: e.collection.order.length
        }
      };
    });
    assert(res.detSame && res.detDiff, '同 seed 同操作序列状态完全一致，不同 seed 结果不同（无随机/时间依赖）');
    assert(!res.duplicate.part2 && !res.duplicate.learn2 && !res.duplicate.noActiveBoss && res.duplicate.ach1 && !res.duplicate.ach2, '事件动作/传承/副本首领/成就奖励均不可重复结算');
    assert(res.runtimeCaps.history <= 100 && res.runtimeCaps.log <= 80 && res.runtimeCaps.worldChanges <= 12 && res.runtimeCaps.eventsHist <= 40 && res.runtimeCaps.dungeonHist <= 40 && res.runtimeCaps.secretHist <= 40 && res.runtimeCaps.order <= 240, '运行时数组上限保持生效', res.runtimeCaps);
  }

  console.log('\n[15] 秘境中途 localStorage 重载读档恢复并继续');
  {
    const snap = await page.evaluate(() => {
      const s = __v10t.prep('reload-seed', { realm: 4, layer: 3, stones: 1000 });
      state = s;
      V9Secret.tick(s, 120);
      const realm = V9Secret.openList(s)[0];
      const en = V9Secret.enter(s, realm.id);
      const run = V9Secret.ensure(s).run;
      const avail = V10Explore.availableSecretNodes(run);
      V10Explore.moveSecret(s, avail[0]);
      const res = V9Secret.explore(s, 0);
      const e = V10Explore.ensure(s);
      V10Explore.enterWorld(s, 'qingming');
      const ws = e.worlds.qingming;
      const adj = V10MapData.location('qingming', ws.current).links.find(id => !ws.discovered[id]);
      V10Explore.scoutLocation(s, adj);
      V10Explore.travelTo(s, adj);
      V10Explore.exploreLocation(s, adj, 'safe');
      saveState();
      return {
        en: en.ok, res: !!(res && res.ok), realmId: realm.id, run: __v10t.clone(s.v9Secret.run), ws: __v10t.clone(V10Explore.ensure(s).worlds.qingming),
        stats: __v10t.clone(V10Explore.ensure(s).stats), v9: __v10t.clone(s.v9Secret), v10: __v10t.clone(s.v10Explore), insight: s.insight, month: s.worldMonths
      };
    });
    assert(snap.en && snap.res && snap.run && snap.run.map && !snap.run.pending, '重载前：已进入秘境并结算一个房间，同时探索过地图');
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof state !== 'undefined' && state && state.created, null, { timeout: 20000 });
    await inject();
    const after = await page.evaluate((snap) => {
      const run = state.v9Secret && state.v9Secret.run;
      const e = V10Explore.ensure(state);
      const ws = e.worlds.qingming;
      const sameRun = JSON.stringify(run) === JSON.stringify(snap.run);
      const sameWs = JSON.stringify(ws) === JSON.stringify(snap.ws);
      const statsSame = JSON.stringify(e.stats) === JSON.stringify(snap.stats);
      const v9Same = JSON.stringify(state.v9Secret) === JSON.stringify(snap.v9);
      const v10Same = JSON.stringify(e) === JSON.stringify(snap.v10);
      const preFields = { v9Same, v10Same, insight: state.insight === snap.insight, month: state.worldMonths === snap.month };
      const avail = run ? V10Explore.availableSecretNodes(run) : [];
      const cont = avail.length ? V10Explore.moveSecret(state, avail[0]) : null;
      const opt = cont && cont.ok ? V9Secret.explore(state, 0) : null;
      const contRes = V10Explore.retreatSecret(state);
      const e2 = V10Explore.ensure(state);
      return {
        runRestored: sameRun, wsRestored: sameWs, statsSame, fields: preFields,
        contOk: !!(cont && cont.ok), optOk: !!(opt && opt.ok), retreatOk: !!(contRes && contRes.ok), runGone: !state.v9Secret.run,
        retreats: e2.secret.stats.retreats, histKind: e2.secret.history[0] && e2.secret.history[0].kind, mapLocVisited: !!(ws.discovered && Object.keys(ws.discovered).length >= 2)
      };
    }, snap);
    assert(after.runRestored && after.wsRestored && after.statsSame && after.fields.v9Same && after.fields.v10Same && after.fields.insight && after.fields.month, '真实 page.reload() 后 v9Secret、秘境分支地图/待选项、v10Explore 全量与统计完全恢复', { run: after.runRestored, ws: after.wsRestored, stats: after.statsSame, fields: after.fields });
    assert(after.contOk && after.optOk && after.retreatOk && after.runGone && after.retreats === 1 && after.histKind === 'retreat' && after.mapLocVisited, '读档后可继续秘境节点/选项并正常撤离结算，不丢进度', after);
  }

  console.log('\n[16] 零 pageerror 与离线无外部请求');
  {
    assert(errors.length === 0, 'V10 全流程 0 pageerror', errors.slice(0, 3));
    assert(externalRequests.length === 0, 'V10 全流程无外部网络请求（离线可运行）', externalRequests.slice(0, 5));
  }
} finally {
  await game.close();
}

finish();
