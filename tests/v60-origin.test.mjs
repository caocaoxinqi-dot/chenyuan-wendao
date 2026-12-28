import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Origin');
const game = await openGame();
const { page, errors, root } = game;

try {
  console.log('\n[1] 创角页无出生地选择，新局从 0 岁开始');
  {
    const ui = await page.evaluate(() => {
      const text = document.querySelector('#modalRoot .modal-sheet')?.innerText || '';
      return {
        text,
        originControls: document.querySelectorAll('[data-v5="pickOrigin"], [data-v5="pickRegion"], [data-v5="randomOrigin"], [data-v5="pickStartAge"]').length,
        hasBirthCopy: /出生地|选择出生|随机出生|重选出生|地区选择/.test(text)
      };
    });
    assert(ui.originControls === 0, '创角页不存在出生地、地区、随机出生、年龄选择控件');
    assert(!ui.hasBirthCopy, '创角页不显示出生地或地区选择说明');
    assert(ui.text.includes('天赐灵根') && ui.text.includes('先天命格'), '创角页仍保留灵根与先天命格');
  }
  await startFresh(page);
  {
    const newborn = await page.evaluate(() => ({
      ageMonths: state.ageMonths,
      navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
      life: JSON.parse(JSON.stringify(state.v6Life || null)),
      origin: JSON.parse(JSON.stringify(state.v55Story?.origin || null))
    }));
    assert(newborn.ageMonths === 0, `新局固定为 0 月龄：${newborn.ageMonths}`);
    assert(newborn.navs.join(',') === 'mingtu', `初始仅开放命途页签：${newborn.navs.join(',')}`);
    assert(newborn.life && newborn.life.seed && newborn.life.generation === 1 && newborn.life.profileVersion === 1, '新局写入固定 v6Life.seed / generation / profileVersion');
    assert(newborn.origin && newborn.origin.profile && newborn.origin.lifeSeed === newborn.life.seed, '出生档案由 v6Life 推导，而非旧 originId 重抽');
  }

  console.log('\n[2] 六轴组合、同种子复现、不同 lifeSeed 不同命');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const clean = () => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = 'same-world';
        s.reincarnations = 0;
        s.created = true;
        delete s.v6Life;
        return s;
      };
      const a = clean(), b = clean(), c = clean();
      V6Origin.beginLife(a, { seed:'life-origin-a', generation:1, force:true });
      V6Origin.beginLife(b, { seed:'life-origin-a', generation:1, force:true });
      V6Origin.beginLife(c, { seed:'life-origin-b', generation:1, force:true });
      const same = JSON.stringify(a.v6Life) === JSON.stringify(b.v6Life);
      const different = V6Origin.profileKey(a.v6Life.profile) !== V6Origin.profileKey(c.v6Life.profile);
      const preview = V6Origin.previewOrigin(c, 'life-preview-only', 1);
      const previewKept = c.v6Life.seed === 'life-origin-b';
      const again = V6Origin.beginLife(a, { seed:'must-not-overwrite', generation:9, force:false });
      const noOverwrite = again.seed === 'life-origin-a' && again.generation === 1;
      const keys = Object.keys(a.v6Life).sort().join(',');
      const profileKeys = Object.keys(a.v6Life.profile).sort().join(',');
      const counts = {
        regions:V6Origin.REGIONS.length, families:V6Origin.FAMILIES.length, circumstances:V6Origin.CIRCUMSTANCES.length,
        openings:V6Origin.OPENINGS.length, scenes:V6Origin.SCENES.length, omens:V6Origin.OMENS.length, arcs:V6Origin.FIRST_ARCS.length
      };
      let pair = null;
      const seen = {};
      for(let i = 0; i < 500 && !pair; i++){
        const seed = 'same-region-' + i;
        const p = V6Origin.profileFor(seed, 1);
        const sig = V6Origin.profileKey(p);
        if(seen[p.region] && seen[p.region].sig !== sig) pair = { a:seen[p.region], b:{ seed, sig, region:p.region } };
        else if(!seen[p.region]) seen[p.region] = { seed, sig, region:p.region };
      }
      const seed1 = V6Origin.newLifeSeed(c), seed2 = V6Origin.newLifeSeed(c);
      const axisShape = {
        family:V6Origin.FAMILIES.every(x => x.goal && x.resource && x.pressure && x.birth),
        circumstance:V6Origin.CIRCUMSTANCES.every(x => x.goal && x.resource && x.cost),
        opening:V6Origin.OPENINGS.every(x => x.goal && x.obstacle && x.turn && x.cost),
        omen:V6Origin.OMENS.every(x => x.effect),
        arc:V6Origin.FIRST_ARCS.every(x => x.goal && x.conflict && x.stake && x.ally && x.rival)
      };
      return { same, different, preview:!!preview, previewKept, noOverwrite, keys, profileKeys, counts, pair, seedDistinct:seed1 !== seed2, axisShape };
    });
    assert(res.counts.regions >= 12 && res.counts.families >= 12 && res.counts.circumstances >= 12 && res.counts.openings >= 12 && res.counts.scenes >= 8 && res.counts.omens >= 8 && res.counts.arcs >= 6, '六轴数量达到 12/12/12/12/8/8/6 下限', res.counts);
    assert(Object.values(res.axisShape).every(Boolean), '每个轴都携带目标、资源、压力、代价或冲突字段，不只是改名', res.axisShape);
    assert(res.same && res.different && res.preview && res.previewKept, '同 seed 可复现，不同 lifeSeed 组合不同，预览不会覆盖当前人生');
    assert(res.noOverwrite && res.seedDistinct, '已有 v6Life 不被重抽，新人生种子使用外部熵入口');
    assert(res.keys === 'generation,profile,profileVersion,seed' && res.profileKeys === 'circumstance,family,firstArc,omen,opening,region,scene', `v6Life 为纯 JSON 固定字段：${res.keys}`);
    assert(!!res.pair, '同一世界种子与轮回次数下，可找到同出生地但不同人生组合的两个 lifeSeed', res.pair);
  }

  console.log('\n[3] 0 岁感官叙事、星门稀有且非固定句');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      let starSeeds = 0, nonStar = null;
      for(let i = 0; i < 600; i++){
        const seed = 'origin-text-' + i;
        const origin = V6Origin.previewOrigin(base, seed, 1);
        const text = V6Origin.originText(origin);
        if(text.includes('北天忽有一线银光')) starSeeds++;
        else if(!nonStar) nonStar = { seed, text, origin };
      }
      const d = V6Origin.defsOf(base);
      const stargate = V6Origin.OMENS.find(x => x.id === 'stargate');
      const first = V6Origin.previewOrigin(base, nonStar.seed, 1);
      const text = V6Origin.originText(first);
      return {
        starSeeds, ratio:starSeeds / 600, nonStar:text,
        hasSensory:nonStar.text.includes('响') && nonStar.text.includes('气') && nonStar.text.includes('暖') && nonStar.text.includes('窗'),
        noAdultAnalysis:!/命运|系统|世界格局|气运之子/.test(nonStar.text),
        stargateWeight:stargate && stargate.weight,
        totalWeight:V6Origin.OMENS.reduce((n, x) => n + x.weight, 0),
        hasLandmark:nonStar.text.includes(V6Origin.REGIONS.find(x => x.id === first.regionId).landmark)
      };
    });
    assert(res.starSeeds > 0 && res.ratio < 0.05, `星门只作为稀有异兆出现：${res.starSeeds}/600 (${(res.ratio * 100).toFixed(1)}%)`);
    assert(res.hasSensory && res.noAdultAnalysis && res.hasLandmark, '0 岁开局先写声音、气味、触感、屋内物件与地标，不用成人视角分析命运');
  }

  console.log('\n[4] 同一出生地的两个 lifeSeed，前三折结构至少三项不同');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const findPair = () => {
        const seen = {};
        for(let i = 0; i < 800; i++){
          const seed = 'early-pair-' + i;
          const p = V6Origin.profileFor(seed, 1);
          const sig = V6Origin.profileKey(p);
          if(seen[p.region] && seen[p.region].sig !== sig) return { a:seen[p.region], b:{ seed, sig, region:p.region } };
          if(!seen[p.region]) seen[p.region] = { seed, sig, region:p.region };
        }
        return null;
      };
      const pair = findPair();
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = 'early-world'; s.created = true; s.reincarnations = 0;
        V6Origin.beginLife(s, { seed, generation:1, force:true });
        const ids = V6Origin.earlyStoryletIds(s);
        const rows = ids.map(id => V6Narrative.STORYLETS.find(x => x.id === id));
        return {
          seed, ids,
          categories:rows.map(x => x.category),
          titles:rows.map(x => x.title),
          choices:rows.map(x => x.choices.map(c => c.label)),
          causals:rows.map(x => x.choices.map(c => c.causal && c.causal.key)),
          texts:rows.map(x => x.text(s))
        };
      };
      const a = make(pair.a.seed), b = make(pair.b.seed);
      const dimensions = {
        ids:JSON.stringify(a.ids) !== JSON.stringify(b.ids),
        categories:JSON.stringify(a.categories) !== JSON.stringify(b.categories),
        choices:JSON.stringify(a.choices) !== JSON.stringify(b.choices),
        causals:JSON.stringify(a.causals) !== JSON.stringify(b.causals),
        texts:JSON.stringify(a.texts) !== JSON.stringify(b.texts)
      };
      const distinctCategories = new Set(a.categories).size === 3 && new Set(b.categories).size === 3;
      return { pair, a, b, dimensions, changed:Object.values(dimensions).filter(Boolean).length, distinctCategories };
    });
    assert(res.pair && res.a.ids.length === 3 && res.distinctCategories, '前三折来自三个不同早期类别', { pair:res.pair, catsA:res.a.categories, catsB:res.b.categories });
    assert(res.changed >= 3, `同出生地不同 lifeSeed 的前三折在 ${res.changed}/5 个结构维度上不同`, res.dimensions);
  }

  console.log('\n[5] 出生选择写因果与回响，旧档当前人生不被改写');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.v55Story = { seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, seq:0 };
      const before = s.worldMonths || 1;
      const out = V6Origin.resolveBirthChoice(s, 0);
      const causalKeys = Object.keys(s.v55Story.causal || {});
      const echo = (s.v55Story.scheduled || []).find(x => x.eventId === 'v55_causal_echo');
      const old = JSON.parse(JSON.stringify(state));
      old.originId = 'legacy-home'; old.worldSeed = 'legacy-world'; old.ageMonths = 600;
      delete old.v6Life;
      const snapshot = JSON.stringify({ originId:old.originId, worldSeed:old.worldSeed, ageMonths:old.ageMonths });
      const legacyOrigin = V55Story.generateOrigin(old, { seed:old.worldSeed });
      const untouched = snapshot === JSON.stringify({ originId:old.originId, worldSeed:old.worldSeed, ageMonths:old.ageMonths }) && !old.v6Life;
      return {
        text:out.text, gains:out.gains, causalKeys, echoMonth:echo ? echo.atMonth - before : -1,
        legacyUntouched:untouched, legacyHasProfile:!!(legacyOrigin && legacyOrigin.profile), legacyOriginId:legacyOrigin && legacyOrigin.originId
      };
    });
    assert(res.causalKeys.length === 1 && res.gains.some(x => x.includes('因果：')), '出生选择写入持久因果与结果所得', res.gains);
    assert(res.echoMonth >= 4 && res.echoMonth <= 8, `出生选择在 3—8 个事件窗口内排入回响：${res.echoMonth} 月`);
    assert(res.legacyUntouched && !res.legacyHasProfile && res.legacyOriginId === 'legacy-home', '旧档无 v6Life 时不自动重写当前人生，旧 originId 与世界种子原样保留');
  }

  {
    const src = fs.readFileSync(path.join(root, 'src/v6_origin.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v6_origin.js 不使用 Math.random、Date.now 或 new Date');
  }
  assert(errors.length === 0, `开局专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
