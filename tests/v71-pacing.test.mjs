import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V71Pacing');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 分级篇幅、段落、选择数与微细节/环境占比');
  {
    const res = await page.evaluate(() => {
      const ranges = { minor:[20,45,2,2], normal:[50,90,2,3], important:[100,160,3,3], payoff:[120,180,3,3] };
      const chars = v => [...String(v == null ? '' : v)].length;
      const paras = v => String(v || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
      const micro = /(气味|声音|触感|光线|衣角|尘土|微风|寒风|细雨|大雪|浓雾|药香|血腥味|火光|雷声|风声|雨声)/g;
      const envRe = /(风|雨|雪|雾|山|河|天|夜|月|光|街|巷|城|殿|林|海|星|云|雷|院|屋|门|洞|崖|谷|田|路|石|井|桥|渡口|客栈|药铺|书肆|炉铺|广场|石阶|长廊|城头|山腹)/;
      const eventRe = /(你|他|她|我|人|执事|掌柜|宗主|守门|老人|少年|商队|车夫|豪绅|百姓|丹|灵石|剑|刀|杀|夺|抢|压|逼|选|得|失|付|换|守|退|追|逃|打|断|跪|死|笑|喝|问|答|要|求|救|带|拿|走|去|来|给|看|听|说|指|等|堵|围|拦|挡|押|收|卖|买|借|欠|还|错|怕|敢|肯|能|会|想|愿|却|但|只|先|再|或|让|把|被|到|向|往|进|出|已|正|将|停|裂|开|合|滚|落|烧|刻|响|传|流|漂|冲|丢|截|少|劈|闪|露|挂|亮|震|晃|照|映|吞|吐|悬|盘|伏|藏|聚|散|起|灭|生|长|熟|枯|病|伤|血|火|雷|药|毒|阵|符|宝|器|法|道|命|魂|骨|肉|心|手|眼|口|头|脚|身|木盆|欠条|货箱|铜铃|机关|脚步|井|灵草|雪莲|残页|星门|敲门|旧匣|脚印|焦土|新芽|金光|黑云|星核|机甲|令牌|骨牌|亡魂|旧债|有|无|空|满|半|剩)/;
      const banned = /【(?:发生了什么|为何轮到你|后果预告|前情)】|你选择了|命运的齿轮|事情逐渐明朗|这一刻|空气中弥漫着|眼中闪过一丝|嘴角勾起|心中暗道|与此同时|然而|只见|下一刻|不是[^。！？\n]{0,24}而是|这不仅是[^。！？\n]{0,30}更是|说不清道不明|新的线索指向下一处|目标伏诛\s*\/\s*事情办妥/;
      const all = V7Plot.ALL;
      const by = {};
      const out = { total:all.length, bad:[], banned:[], slash:[], microBad:[], envBad:[], resultBad:[], avg:0, tiers:{} };
      let totalChars = 0;
      for(const t of all){
        const lim = ranges[t.tier];
        const n = chars(t.text);
        const ps = paras(t.text);
        totalChars += n;
        by[t.tier] = by[t.tier] || { n:0, chars:0 };
        by[t.tier].n++; by[t.tier].chars += n;
        if(!lim || n < lim[0] || n > lim[1] || ps.length > lim[2] || t.choices.length < lim[3]) out.bad.push({ id:t.id, tier:t.tier, n, paras:ps.length, choices:t.choices.length });
        if(banned.test(t.text)) out.banned.push(t.id);
        if(/[\u4e00-\u9fff]{2,}\s*\/\s*[\u4e00-\u9fff]{2,}/.test(t.text) || /\s\/\s/.test(t.text)) out.slash.push(t.id);
        for(const p of ps){ const m = p.match(micro) || []; if(m.length > 1) out.microBad.push({ id:t.id, n:m.length }); }
        const sentences = t.text.split(/[。！？!?；;\n]+/).map(s => s.trim()).filter(Boolean);
        const envOnly = sentences.filter(s => envRe.test(s) && !eventRe.test(s));
        const ratio = envOnly.join('').length / Math.max(1, n);
        if(ratio > 0.2) out.envBad.push({ id:t.id, ratio:Number(ratio.toFixed(3)) });
      }
      for(const t of all){
        const s = JSON.parse(JSON.stringify(state));
        s.created = true; s.mortalV4 = true; s.worldSeed = 'result-' + t.id; s.worldMonths = 200; s.ageMonths = 300; s.realm = 6;
        delete s.v7Plot; delete s.v7Cosmos;
        const r = V7Plot.resolve(s, 'v7_plot_event', 0, { plotId:t.id });
        if(!r || chars(r.text) > 50) out.resultBad.push({ id:t.id, n:r ? chars(r.text) : -1 });
      }
      out.avg = totalChars / all.length;
      for(const k of Object.keys(ranges)) out.tiers[k] = { n:by[k].n, avg:by[k].chars / by[k].n };
      return out;
    });
    assert(res.bad.length === 0, `全部 ${res.total} 个模板按 tier 满足字数/段落/选择数硬规则`, res.bad.slice(0, 8));
    assert(res.banned.length === 0 && res.slash.length === 0, '模板无谜语、文艺腔、模板句与斜杠拼句', { banned:res.banned, slash:res.slash });
    assert(res.microBad.length === 0, '每段感官微细节不超过 1 处', res.microBad.slice(0, 8));
    assert(res.envBad.length === 0, '环境描写占比全部 ≤20%', res.envBad.slice(0, 8));
    assert(res.avg <= 90, `全部模板平均字数 ${res.avg.toFixed(1)} ≤ 90`);
    assert(res.tiers.minor.n >= 30 && res.tiers.payoff.n >= 12 && res.tiers.payoff.avg >= 120 && res.tiers.payoff.avg <= 180, '小事 ≥30、爽点 ≥12 且爽点均长在 120—180', res.tiers);
    assert(res.resultBad.length === 0, '单次剧情结果文本全部 ≤50 字', res.resultBad.slice(0, 8));
  }

  console.log('\n[2] pacing：连续两次非爽点后强制爽点、连续小事 ≤2、同型爽点不连发');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 200; s.ageMonths = 300;
        s.realm = 6; s.stones = 500; s.hp = 100; s.heartDemon = 0;
        s.karma = Object.assign({}, s.karma || {}, { insight:100 });
        delete s.v7Plot; delete s.v7Cosmos; delete s.v58Worlds;
        s.sect = 'wanderer'; s.flags = {};
        return s;
      };
      const nonPay = V7Plot.ALL.filter(t => t.tier !== 'payoff');
      const s1 = make('pacing-force');
      const p1 = V7Plot.ensure(s1);
      const r1 = V7Plot.resolve(s1, 'v7_plot_event', 0, { plotId:nonPay[0].id });
      const r2 = V7Plot.resolve(s1, 'v7_plot_event', 0, { plotId:nonPay[1].id });
      const afterTwo = p1.pacing.sincePayoff;
      const forced = V7Plot.pickFor(s1, 'force');

      const minors = V7Plot.ALL.filter(t => t.tier === 'minor' && V7Plot.available(s1, t));
      const s2 = make('pacing-minor');
      const p2 = V7Plot.ensure(s2);
      V7Plot.resolve(s2, 'v7_plot_event', 0, { plotId:minors[0].id });
      V7Plot.resolve(s2, 'v7_plot_event', 0, { plotId:minors[1].id });
      const afterMinors = V7Plot.pickFor(s2, 'after-minors');
      const minorRun = p2.history.slice(-2).filter(h => h.tier === 'minor').length;

      const pays = V7Plot.ALL.filter(t => t.tier === 'payoff' && t.payoffType);
      const s3 = make('pacing-type');
      V7Plot.ensure(s3);
      V7Plot.resolve(s3, 'v7_plot_event', 0, { plotId:pays[0].id });
      const afterPay = V7Plot.pickFor(s3, 'after-payoff');
      return {
        r1:!!(r1 && r1.text), r2:!!(r2 && r2.text), afterTwo, forcedTier:forced && forced.tier, forcedPayoff:forced && !!forced.payoffType,
        minorRun, afterMinorsTier:afterMinors && afterMinors.tier,
        lastType:pays[0].payoffType, afterPayTier:afterPay && afterPay.tier, afterPayType:afterPay && afterPay.payoffType
      };
    });
    assert(res.afterTwo === 2 && res.forcedTier === 'payoff' && res.forcedPayoff, '两次非爽点后 sincePayoff=2，下一次直接强制爽点');
    assert(res.minorRun === 2 && res.afterMinorsTier && res.afterMinorsTier !== 'minor', '连续两次小事后，第三次不再抽小事');
    assert(res.afterPayTier !== 'payoff' || res.afterPayType !== res.lastType, '大爽点后 1—2 次内不重复同一爽点类型');
  }

  console.log('\n[3] 连续 12 次推进：每 3 次至少 1 爽点、每 10 次至少 1 阶段大爽点');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'pacing-sequence'; s.worldMonths = 200; s.ageMonths = 300;
      s.realm = 6; s.stones = 500; s.hp = 100; s.heartDemon = 0;
      s.karma = Object.assign({}, s.karma || {}, { insight:100 });
      delete s.v7Plot; delete s.v7Cosmos; delete s.v58Worlds;
      s.sect = 'wanderer'; s.flags = {};
      const p = V7Plot.ensure(s);
      const seq = [];
      for(let i = 0; i < 12; i++){
        const t = V7Plot.pickFor(s, 'seq-' + i);
        if(!t) break;
        V7Plot.resolve(s, 'v7_plot_event', 0, { plotId:t.id });
        seq.push({ id:t.id, tier:t.tier, stage:!!t.stagePayoff });
        s.worldMonths++;
      }
      const hist = p.history.filter(h => h && h.tier);
      let everyThree = true;
      for(let i = 0; i + 2 < hist.length; i++){
        if(!hist.slice(i, i + 3).some(h => h.tier === 'payoff')) everyThree = false;
      }
      let minorRunMax = 0, run = 0;
      for(const h of hist){ if(h.tier === 'minor'){ run++; minorRunMax = Math.max(minorRunMax, run); } else run = 0; }
      const stage = hist.filter(h => h.stagePayoff).length;
      const payoff = hist.filter(h => h.tier === 'payoff').length;
      return { seq, hist:hist.map(h => ({ tier:h.tier, payoffType:h.payoffType, stage:!!h.stagePayoff })), everyThree, minorRunMax, stage, payoff, pacing:p.pacing };
    });
    assert(res.seq.length === 12, `12 次推进全部抽到模板（实际 ${res.seq.length} 次）`, res.seq);
    assert(res.everyThree, '任意连续 3 次推进中至少有 1 次爽点', res.hist);
    assert(res.minorRunMax <= 2, `连续小事最多 ${res.minorRunMax} 次（≤2）`);
    assert(res.payoff >= 4 && res.stage >= 1, `12 次内爽点 ${res.payoff} 次、阶段大爽点 ${res.stage} 次`);
    assert(res.pacing.sincePayoff <= 2 && res.pacing.payoffCount === res.payoff, 'pacing 状态与历史爽点计数同步');
  }

  assert(errors.length === 0, `v71 节奏 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
