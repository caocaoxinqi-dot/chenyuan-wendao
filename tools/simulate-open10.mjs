/*
 * 10 号总控 · 长局模拟器（真实页面 + 真实引擎）
 *
 * 每个种子：
 *   - 以真实点击 #startGame 打开新档，再用 startFreshCharacter(seed) 固定种子开档（0 岁、自由人生）；
 *   - 第一世逐月 V55Clock.advance(s, 1) 直到自然死亡或 MONTHS 月（默认 1200 月 = 100 年）；
 *   - 转世一次，第二世同样跑到自然死亡或 MONTHS 月；
 *   - 再转世一次，第三世跑 24 月（验证可重复转世）；
 *   - 每 300 月做一次真实存档 → 等待主存落盘 → V5Save.init() 连续恢复两次 → ensureAll 两次；
 *   - 记录：卡死/空转、时钟偏差、资产异常、outbox 重复事实 id、存档大小、耗时。
 *
 * 用法：
 *   node tools/simulate-open10.mjs
 *   OPEN10_SEEDS=2 OPEN10_WORKERS=2 OPEN10_MONTHS=120 node tools/simulate-open10.mjs
 *
 * 产出：reports/open-10/long-run.json、sim-worker-*.json、sim-worker-*-errors.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), '..');
const OUT_DIR = path.join(ROOT, 'reports', 'open-10');
fs.mkdirSync(OUT_DIR, { recursive: true });

const TOTAL = Math.max(1, Number(process.env.OPEN10_SEEDS) || 100);
const MONTHS = Math.max(12, Number(process.env.OPEN10_MONTHS) || 1200);
const WORKERS = Math.max(1, Math.min(TOTAL, Number(process.env.OPEN10_WORKERS) || 8));
const WORKER_INDEX = process.env.OPEN10_WORKER === undefined ? -1 : Number(process.env.OPEN10_WORKER);
const ORIGINS = ['farm', 'merchant', 'prince', 'yaoling', 'hunter', 'scholar'];

function seedConfig(index) {
  const seed = 'open10-sim-' + String(index + 1).padStart(3, '0');
  return { index, seed, lifeSeed: seed, originId: ORIGINS[index % ORIGINS.length], name: '长局' + String(index + 1).padStart(3, '0'), monthsCap: MONTHS };
}

if (WORKER_INDEX < 0) {
  await master();
} else {
  await worker();
}

async function master() {
  const started = Date.now();
  console.log(`[open-10 sim] seeds=${TOTAL} months=${MONTHS} workers=${WORKERS}`);
  const codes = await Promise.all(Array.from({ length: WORKERS }, (_, w) => new Promise((resolve) => {
    const child = spawn(process.execPath, [SELF], {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, OPEN10_WORKER: String(w), OPEN10_WORKERS: String(WORKERS), OPEN10_SEEDS: String(TOTAL), OPEN10_MONTHS: String(MONTHS) }
    });
    child.on('exit', (code) => resolve({ w, code }));
    child.on('error', (err) => { console.error('[open-10 sim] worker spawn error', w, err && err.message); resolve({ w, code: -1 }); });
  })));

  const rows = [];
  const pageErrors = [];
  const workerReport = [];
  for (const c of codes) {
    const file = path.join(OUT_DIR, 'sim-worker-' + c.w + '.json');
    workerReport.push({ worker: c.w, exit: c.code, rows: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).length : 0 });
    if (fs.existsSync(file)) rows.push(...JSON.parse(fs.readFileSync(file, 'utf8')));
    const errFile = path.join(OUT_DIR, 'sim-worker-' + c.w + '-errors.json');
    if (fs.existsSync(errFile)) pageErrors.push(...JSON.parse(fs.readFileSync(errFile, 'utf8')));
  }
  rows.sort((a, b) => a.index - b.index);

  const lives = [];
  rows.forEach((row) => (row.generations || []).forEach((g) => lives.push({ seed: row.seed, ...g })));
  const allLoadChecks = [];
  rows.forEach((row) => {
    (row.generations || []).forEach((g) => (g.loadChecks || []).forEach((c) => allLoadChecks.push({ seed: row.seed, gen: g.label, ...c })));
    (row.reincarnations || []).forEach((r) => (r.loadChecks || []).forEach((c) => allLoadChecks.push({ seed: row.seed, gen: 'reinc-' + r.after, ...c })));
  });

  const assetKinds = ['stones', 'heartDemon', 'hp', 'qi', 'ageMonths', 'hp-over-max'];
  const summary = {
    generatedAt: new Date().toISOString(),
    baseline: 'b46980eddf0d47f183e3c4bd6200b5acc3097326',
    seeds: TOTAL, monthsCap: MONTHS, workers: WORKERS, elapsedMs: Date.now() - started,
    rows: rows.length,
    errorSeeds: rows.filter((r) => r.error).map((r) => ({ seed: r.seed, error: String(r.error).slice(0, 300) })),
    advanceThrowSeeds: rows.filter((r) => (r.generations || []).some((g) => g.throw)).map((r) => r.seed),
    deadlockSeeds: lives.filter((g) => g.maxStall >= 3).map((g) => ({ seed: g.seed, gen: g.label, maxStall: g.maxStall })),
    stallSeeds: lives.filter((g) => g.maxStall > 0).length,
    zeroElapsedMonths: lives.reduce((n, g) => n + (g.zeroElapsed || 0), 0),
    clockDriftSeeds: lives.filter((g) => !g.clockDrift || g.clockDrift.world !== 0 || g.clockDrift.age !== 0)
      .map((g) => ({ seed: g.seed, gen: g.label, drift: g.clockDrift })),
    assetAnomalySeeds: lives.filter((g) => (g.anomalies || []).some((a) => assetKinds.some((k) => a.indexOf(k) === 0)))
      .map((g) => ({ seed: g.seed, gen: g.label, anomalies: g.anomalies })),
    duplicateFactSeeds: lives.filter((g) => g.factAudit && g.factAudit.dupCount > 0)
      .map((g) => ({ seed: g.seed, gen: g.label, dup: g.factAudit.dup })),
    loadChecks: { total: allLoadChecks.length, failed: allLoadChecks.filter((c) => !c.ok) },
    generations: {
      totalLives: lives.length,
      died: lives.filter((g) => g.died).length,
      reachedCap: lives.filter((g) => !g.died && g.months >= MONTHS).length,
      seedsWithThreeGenerations: rows.filter((r) => (r.generations || []).length >= 3).length,
      reincarnationOk: rows.filter((r) => (r.reincarnations || []).length >= 2 && r.reincarnations[0].ok && r.reincarnations[1].ok).length
    },
    totals: {
      months: lives.reduce((n, g) => n + (g.months || 0), 0),
      advanceMs: lives.reduce((n, g) => n + (g.ms || 0), 0),
      maxStateBytes: lives.reduce((n, g) => Math.max(n, g.sizeMax || 0, g.sizeEnd || 0), 0),
      maxSeedMs: Math.max(0, ...rows.map((r) => r.totalMs || 0)),
      meanSeedMs: rows.length ? Math.round(rows.reduce((n, r) => n + (r.totalMs || 0), 0) / rows.length) : 0,
      p95SeedMs: (() => { const a = rows.map((r) => r.totalMs || 0).sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * 0.95))] : 0; })()
    },
    pageErrors,
    workers: workerReport
  };
  const hardFailures = summary.errorSeeds.length + summary.advanceThrowSeeds.length + summary.deadlockSeeds.length
    + summary.clockDriftSeeds.length + summary.assetAnomalySeeds.length + summary.duplicateFactSeeds.length
    + summary.loadChecks.failed.length + Math.max(0, summary.generations.seedsWithThreeGenerations - summary.generations.reincarnationOk)
    + Math.max(0, TOTAL - summary.rows);
  summary.hardFailures = hardFailures;
  summary.verdict = hardFailures === 0 ? 'pass' : 'fail';

  fs.writeFileSync(path.join(OUT_DIR, 'long-run.json'), JSON.stringify({ summary, rows }, null, 1));
  console.log('[open-10 sim] verdict=' + summary.verdict + ' hardFailures=' + hardFailures);
  console.log(JSON.stringify({
    seeds: summary.rows, elapsedMs: summary.elapsedMs, months: summary.totals.months,
    maxStateBytes: summary.totals.maxStateBytes, meanSeedMs: summary.totals.meanSeedMs, p95SeedMs: summary.totals.p95SeedMs,
    generations: summary.generations, loadChecks: summary.loadChecks.total + '/' + summary.loadChecks.failed.length + ' failed',
    deadlockSeeds: summary.deadlockSeeds.length, assetAnomalySeeds: summary.assetAnomalySeeds.length,
    duplicateFactSeeds: summary.duplicateFactSeeds.length, clockDriftSeeds: summary.clockDriftSeeds.length,
    errorSeeds: summary.errorSeeds.length, pageErrors: summary.pageErrors.length
  }));
  process.exit(hardFailures === 0 ? 0 : 1);
}

async function worker() {
  const { openGame, startFresh } = await import('../tests/v60-helpers.mjs');
  const w = WORKER_INDEX;
  const outFile = path.join(OUT_DIR, 'sim-worker-' + w + '.json');
  const errFile = path.join(OUT_DIR, 'sim-worker-' + w + '-errors.json');
  const done = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : [];
  const doneSet = new Set(done.map((r) => r && r.index));
  const mine = [];
  for (let i = w; i < TOTAL; i += WORKERS) if (!doneSet.has(i)) mine.push(i);
  if (!mine.length) { console.log(`[w${w}] all ${TOTAL} seeds already done, skip`); process.exit(0); }
  const rows = done.slice();
  const game = await openGame({ viewport: { width: 390, height: 844 } });
  const { page, errors } = game;
  try {
    await startFresh(page);
    await page.waitForTimeout(200);
    for (const i of mine) {
      const cfg = seedConfig(i);
      let row;
      try {
        row = await page.evaluate(runSeedInPage, cfg);
      } catch (err) {
        row = { index: i, seed: cfg.seed, originId: cfg.originId, error: 'evaluate: ' + String(err && err.message || err), generations: [], reincarnations: [], totalMs: 0, totalMonths: 0 };
      }
      rows.push(row);
      rows.sort((a, b) => a.index - b.index);
      fs.writeFileSync(outFile, JSON.stringify(rows));
      console.log(`[w${w}] ${i + 1}/${TOTAL} ${cfg.seed} months=${row.totalMonths} died=${(row.generations || []).filter((g) => g.died).length} ms=${row.totalMs}${row.error ? ' ERROR' : ''}`);
      if (row.error) console.log('   -> ' + String(row.error).slice(0, 400));
    }
  } catch (err) {
    console.error('[w' + w + '] worker fatal', err && err.stack || err);
  } finally {
    fs.writeFileSync(errFile, JSON.stringify(errors.slice(0, 50)));
    try { await game.close(); } catch (_) {}
    process.exit(0);
  }
}

/* 该函数被序列化进真实页面执行，不能引用 Node 侧变量。 */
async function runSeedInPage(cfg) {
  const out = {
    index: cfg.index, seed: cfg.seed, originId: cfg.originId, name: cfg.name,
    generations: [], reincarnations: [], error: null, totalMs: 0, totalMonths: 0, deaths: 0
  };
  const t0 = performance.now();
  const view = (st) => ({
    wm: st.worldMonths, age: st.ageMonths, stones: st.stones, heart: st.heartDemon, hp: st.hp, qi: st.qi,
    reinc: st.reincarnations || 0,
    mode: st.v10Story && st.v10Story.mode,
    saga: st.v10Story && st.v10Story.saga && st.v10Story.saga.status,
    lifeId: st.v10Story && st.v10Story.lifeId
  });
  function factAudit(st) {
    let outboxes = 0, facts = 0;
    const dup = [];
    Object.keys(st).forEach(function (k) {
      const v = st[k];
      if (!v || typeof v !== 'object' || Array.isArray(v)) return;
      if (Array.isArray(v.outbox)) {
        outboxes++;
        const ids = {};
        for (let j = 0; j < v.outbox.length; j++) {
          const f = v.outbox[j];
          if (!f || !f.id) continue;
          facts++;
          if (ids[f.id]) dup.push(k + ':' + f.id);
          ids[f.id] = true;
        }
      }
    });
    return { outboxes: outboxes, facts: facts, dup: dup.slice(0, 8), dupCount: dup.length };
  }
  async function loadCheck(tag) {
    const res = { tag: tag, ok: false };
    try {
      const before = view(state);
      res.saveReturned = saveState();
      if (window.V5Save && typeof V5Save.flush === 'function') await V5Save.flush();
      else await new Promise(function(resolve){ setTimeout(resolve, 120); });
      const raw = localStorage.getItem(SAVE_KEY);
      const restored1 = window.V5Save && typeof V5Save.init === 'function' ? await V5Save.init() : false;
      const l1 = state;
      const restored2 = window.V5Save && typeof V5Save.init === 'function' ? await V5Save.init() : false;
      const l2 = state;
      res.bytes = raw ? raw.length : 0;
      res.restored = [!!restored1, !!restored2];
      res.storage = window.V5Save && typeof V5Save.status === 'function' ? V5Save.status() : null;
      res.sameTwice = JSON.stringify(view(l1)) === JSON.stringify(view(l2));
      res.kept = JSON.stringify(view(l1)) === JSON.stringify(before);
      res.reload = view(l2);
      state = l2;
      V10Wire.ensureAll(state);
      const j1 = JSON.stringify(state);
      V10Wire.ensureAll(state);
      const j2 = JSON.stringify(state);
      res.ensureIdempotent = j1 === j2;
      res.ok = res.sameTwice && res.kept && res.ensureIdempotent;
    } catch (err) {
      res.error = String(err && err.stack || err);
    }
    return res;
  }
  async function runLife(label, maxMonths) {
    let s = state;
    const wm0 = s.worldMonths, age0 = s.ageMonths;
    const life = {
      label: label, startWm: wm0, startAge: age0, startStones: s.stones, startReinc: s.reincarnations || 0,
      startMode: s.v10Story && s.v10Story.mode, startSaga: s.v10Story && s.v10Story.saga && s.v10Story.saga.status,
      months: 0, advanced: 0, died: false, minStones: s.stones, maxStones: s.stones,
      maxStall: 0, zeroElapsed: 0, anomalies: [], loadChecks: [],
      sizeStart: 0, sizeEnd: 0, sizeMax: 0, ms: 0, throw: null
    };
    try { life.sizeStart = JSON.stringify(s).length; life.sizeMax = life.sizeStart; } catch (_) {}
    const anomalySet = {};
    const note = (kind, detail) => {
      if (anomalySet[kind]) return;
      anomalySet[kind] = true;
      if (life.anomalies.length < 12) life.anomalies.push(kind + (detail ? ':' + String(detail).slice(0, 60) : ''));
    };
    let stall = 0;
    const lf0 = performance.now();
    for (let i = 0; i < maxMonths && !s.mortalDead; i++) {
      const wmBefore = s.worldMonths;
      let r = null;
      try {
        r = V55Clock.advance(s, 1, '长局模拟');
      } catch (err) {
        life.throw = String(err && err.stack || err);
        break;
      }
      const elapsed = (r && Number(r.elapsedMonths)) || 0;
      life.advanced += elapsed;
      life.months++;
      if (s.worldMonths === wmBefore) { stall++; if (stall > life.maxStall) life.maxStall = stall; } else stall = 0;
      if (!elapsed) life.zeroElapsed++;
      if (typeof s.stones !== 'number' || !isFinite(s.stones) || s.stones < 0) note('stones', s.stones);
      if (typeof s.heartDemon !== 'number' || !isFinite(s.heartDemon) || s.heartDemon < 0) note('heartDemon', s.heartDemon);
      if (typeof s.hp !== 'number' || !isFinite(s.hp) || s.hp < 0) note('hp', s.hp);
      if (typeof s.qi !== 'number' || !isFinite(s.qi) || s.qi < 0) note('qi', s.qi);
      if (typeof s.ageMonths !== 'number' || !isFinite(s.ageMonths)) note('ageMonths', s.ageMonths);
      if (s.stones < life.minStones) life.minStones = s.stones;
      if (s.stones > life.maxStones) life.maxStones = s.stones;
      if ((i + 1) % 300 === 0) {
        let size = 0;
        try { size = JSON.stringify(s).length; } catch (_) {}
        if (size > life.sizeMax) life.sizeMax = size;
        life.loadChecks.push(await loadCheck('m' + (i + 1)));
        s = state;
      }
    }
    life.died = !!s.mortalDead;
    life.endWm = s.worldMonths; life.endAge = s.ageMonths; life.endStones = s.stones;
    life.endReinc = s.reincarnations || 0;
    life.endMode = s.v10Story && s.v10Story.mode;
    life.endSaga = s.v10Story && s.v10Story.saga && s.v10Story.saga.status;
    life.clockDrift = { world: s.worldMonths - wm0 - life.advanced, age: s.ageMonths - age0 - life.advanced };
    try {
      if (typeof stats === 'function') {
        const st = stats(s);
        if (typeof s.hp === 'number' && isFinite(s.hp) && s.hp > st.maxHp + 1) note('hp-over-max', s.hp + '/' + st.maxHp);
      }
    } catch (_) {}
    life.loadChecks.push(await loadCheck('end'));
    s = state;
    life.endWmAfterLoad = s.worldMonths; life.endAgeAfterLoad = s.ageMonths;
    try { life.sizeEnd = JSON.stringify(s).length; if (life.sizeEnd > life.sizeMax) life.sizeMax = life.sizeEnd; } catch (_) {}
    life.factAudit = factAudit(s);
    life.ms = Math.round(performance.now() - lf0);
    return life;
  }
  try {
    try { V10Story.setPendingLife(''); } catch (_) {}
    V34Systems.startFreshCharacter({ name: cfg.name, originId: cfg.originId, rootId: 'triple', seed: cfg.seed, lifeSeed: cfg.lifeSeed });
    out.initial = view(state);

    async function reincarnate(label, nextName) {
      const before = view(state);
      const rec = { after: label, ok: false, before: before };
      try {
        const r = V34Systems.reincarnateV4({ name: nextName, startAge: 0 });
        const after = view(state);
        rec.resultOk = !!(r && r.ok !== false);
        rec.after = after;
        rec.ageReset = after.age === 0;
        rec.reincDelta = after.reinc - before.reinc;
        rec.worldKept = after.wm >= before.wm;
        rec.stayedFree = after.mode === 'free' && after.saga === 'unbound' && after.lifeId === '';
        rec.loadChecks = [await loadCheck('reinc-' + label)];
        rec.ok = rec.resultOk && rec.ageReset && rec.reincDelta === 1 && rec.worldKept && rec.stayedFree && rec.loadChecks.every((c) => c.ok);
      } catch (err) {
        rec.error = String(err && err.stack || err);
      }
      out.reincarnations.push(rec);
      return rec;
    }

    const g1 = await runLife('一世', cfg.monthsCap);
    out.generations.push(g1);
    out.totalMonths += g1.months;
    if (g1.died) out.deaths++;
    const r1 = await reincarnate('一世', cfg.name + '二');
    if (r1.ok) {
      const g2 = await runLife('二世', cfg.monthsCap);
      out.generations.push(g2);
      out.totalMonths += g2.months;
      if (g2.died) out.deaths++;
      const r2 = await reincarnate('二世', cfg.name + '三');
      if (r2.ok) {
        const g3 = await runLife('三世', 24);
        out.generations.push(g3);
        out.totalMonths += g3.months;
        if (g3.died) out.deaths++;
      }
    }
    out.final = view(state);
  } catch (err) {
    out.error = String(err && err.stack || err);
  }
  out.totalMs = Math.round(performance.now() - t0);
  return out;
}
