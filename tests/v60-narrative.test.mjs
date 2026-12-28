import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Narrative');
const game = await openGame();
const { page, errors, root } = game;

const BANNED = ['你选择了', '命运的齿轮', '与此同时', '然而', '只见', '下一刻', '空气中弥漫着', '嘴角勾起', '事情逐渐明朗', '新的线索指向下一处', '说不清道不明'];

try {
  await startFresh(page);

  console.log('\n[1] 36 段 storylet、六类早期故事与 18 条回响');
  {
    const res = await page.evaluate(() => {
      const cats = {};
      for(const st of V6Narrative.EARLY_STORYLETS) cats[st.category] = (cats[st.category] || 0) + 1;
      const causal = new Set();
      for(const st of V6Narrative.STORYLETS){
        for(const c of st.choices) causal.add(c.causal && c.causal.key);
      }
      const echoKeys = Object.keys(V6Narrative.ECHOES);
      return {
        early:V6Narrative.earlyCount, total:V6Narrative.totalCount, echo:V6Narrative.echoCount,
        cats, missing:echoKeys.filter(k => !causal.has(k)),
        threeChoices:V6Narrative.STORYLETS.every(st => st.choices.length === 3),
        echoWindow:V6Narrative.STORYLETS.every(st => st.choices.every(c => c.causal && c.causal.echo >= 3 && c.causal.echo <= 8)),
        hasCausalText:V6Narrative.STORYLETS.every(st => st.choices.every(c => c.causal && c.causal.key && c.causal.label && c.causal.text)),
        echoShape:echoKeys.every(k => { const e = V6Narrative.ECHOES[k]; return e && e.title && e.resolve && e.avoid && e.text; })
      };
    });
    assert(res.early >= 18 && res.total >= 36 && res.echo >= 18, `早期 ${res.early} 段、总计 ${res.total} 段、长期回响 ${res.echo} 条达到下限`);
    assert(Object.keys(res.cats).length === 6 && Object.values(res.cats).every(n => n >= 3), '六类早期故事齐全且每类至少三段', res.cats);
    assert(res.missing.length === 0 && res.echoShape, '每条长期回响都对应真实选择因果，且具备标题、接住与避开两条走向', res.missing);
    assert(res.threeChoices && res.echoWindow && res.hasCausalText, '每个 storylet 有三条选择，选择均写因果并排在 3—8 月回响窗口内');
  }

  console.log('\n[2] 多 lifeSeed 扫描：字数、占位符、模板句、斜杠拼句与具体细节');
  {
    const res = await page.evaluate((banned) => {
      const seeds = ['v60-scan-a', 'v60-scan-b', 'v60-scan-c', 'v60-scan-d', 'v60-scan-e', 'v60-scan-f'];
      const A = /推|拉|握|抱|翻|摸|捡|拾|拖|搬|系|解|割|递|接|按|收|藏|塞|挂|敲|点|吹|熄|盖|追|跑|走|站|坐|蹲|退|躲|抬|举|打开|合上|写下|抄|问|说|答|喊|叫|看|望|盯|听|闻|喝|吃|买|卖|换|还|欠|救|抢|守|等|找|查|数|画|刻|铸|烧|煮|煎|缝|织|编|削|挖|种|砍|背|扶|骑|渡|进|出|回|起|落|停|转|伸|缩|抓|捏|捻|拍|踢|踩|踏|跨|靠|躺|睡|醒|哭|笑|咳/;
      const O = /木匣|铜扣|铜钱|铜片|木牌|纸|信|账|契|印|石|剑|刀|绳|袋|布|灯|碗|茶|药|书|图|册|笔|墨|锁|钥匙|钟|船|车|桥|井|门|窗|灶|桌|床|衣|鞋|草鞋|篓|筐|秤|盐|米|粮|柴|火|灰|雪|雨|风|雾|河|水|鱼|鸟|兽|狗|马|骡|树|竹|草|花|酒|肉|饼|油|蜡|线|针|斧|网|竿|篙|铃|牌|碑|塔|庙|寺|楼|亭|台|阶|廊|墙|瓦|梁|柱|檐|院|巷|街|铺|坊|窑|矿|田|林|山|谷|洞|泉|潭|湖|海|江|溪|沟|渠|堤|渡|关|驿|城|镇|村/;
      const P = /镇|村|山|河|桥|渡口|客栈|药铺|书院|城门|矿道|织坊|茶棚|寺|驿|井|巷|院|屋|堂|楼|市|坊|田|林|泽|岭|谷|关|城|县|州|街|路|道|廊|室|殿|阁|亭|台|庙|观|宫|铺|窑|矿|滩|岸|港|渡|卡|营|寨|坞|庄|园|场|仓|库|房|棚|灶|炕|檐|墙|门|窗|池|塘|渠|堤|坡|崖|峰|洞|沟|原|野/;
      const S = /说|问|答|喊|叫|道：|低声|开口|回话|嘱咐|吩咐|骂|笑|哭|念|告诉|劝|答应|拒绝|沉默|不语|「|」/;
      const bad = [];
      const lengths = [];
      const thin = [];
      const optionIssues = [];
      let minOption = 1e9;
      for(const st of V6Narrative.STORYLETS){
        for(const seed of seeds){
          const s = JSON.parse(JSON.stringify(state));
          V6Origin.beginLife(s, { seed, generation:1, force:true });
          const text = String(st.text(s));
          const len = [...text].length;
          lengths.push(len);
          if(len < 120 || len > 260) bad.push(st.id + ':length:' + len);
          if(/\$\{|undefined|\bnull\b/.test(text)) bad.push(st.id + ':placeholder');
          for(const b of banned) if(text.includes(b)) bad.push(st.id + ':banned:' + b);
          if(/\s\/\s/.test(text)) bad.push(st.id + ':slash');
          const dims = [A, O, P, S].filter(re => re.test(text)).length;
          if(dims < 2) thin.push(st.id + ':' + dims);
        }
        for(const c of st.choices){
          const label = String(c.label || '');
          const sub = String(c.sub || '');
          const body = String(typeof c.text === 'function' ? c.text(state) : (c.text || ''));
          minOption = Math.min(minOption, [...body].length);
          if(!label || !/得：/.test(sub) || !/失：/.test(sub)) optionIssues.push(st.id + ':sub');
          if([...body].length < 45) optionIssues.push(st.id + ':short:' + [...body].length);
          if(/\$\{|undefined|\bnull\b/.test(body)) optionIssues.push(st.id + ':placeholder');
          for(const b of banned) if(body.includes(b)) optionIssues.push(st.id + ':banned:' + b);
          if(/\s\/\s/.test(body)) optionIssues.push(st.id + ':slash');
        }
      }
      return {
        min:Math.min(...lengths), max:Math.max(...lengths), bad, thin, optionIssues, minOption,
        samples:lengths.length
      };
    }, BANNED);
    assert(res.bad.length === 0, `多 lifeSeed 下 36 段主正文均在 120—260 字，且无占位符、模板句或斜杠拼句（${res.min}—${res.max} 字）`, res.bad.slice(0, 8));
    assert(res.thin.length === 0, '每段主正文至少具备动作、物件、地点或对白中的两类具体细节', res.thin.slice(0, 8));
    assert(res.optionIssues.length === 0, `每条选择都写明所得与所失，结果正文具体且无占位符（最短 ${res.minOption} 字）`, res.optionIssues.slice(0, 8));
  }

  console.log('\n[3] 同一 lifeSeed 可复现，不同 lifeSeed 不落入同一开场');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      V6Origin.beginLife(s, { seed:'narr-seed-a', generation:1, force:true });
      const d = V6Origin.defsOf(s);
      const a1 = V6Narrative.pickEarlyIds('narr-seed-a', 1, d.firstArc.id, d.opening.id);
      const a2 = V6Narrative.pickEarlyIds('narr-seed-a', 1, d.firstArc.id, d.opening.id);
      const byId = {}; V6Narrative.STORYLETS.forEach(st => { byId[st.id] = st; });
      const cats = id => (byId[id] && byId[id].category) || '';
      let distinctCat = 0, diffSeeds = 0;
      const seen = {};
      for(let i = 0; i < 40; i++){
        const seed = 'narr-mix-' + i;
        const s2 = JSON.parse(JSON.stringify(base));
        V6Origin.beginLife(s2, { seed, generation:1, force:true });
        const d2 = V6Origin.defsOf(s2);
        const ids = V6Narrative.pickEarlyIds(seed, 1, d2.firstArc.id, d2.opening.id);
        if(new Set(ids.map(cats)).size === 3) distinctCat++;
        const sig = ids.join(',');
        if(seen[sig] && seen[sig] !== seed) diffSeeds++;
        else if(!seen[sig]) seen[sig] = seed;
      }
      // 同一出生地、不同 lifeSeed 的结构差异
      const pair = (() => {
        const map = {};
        for(let i = 0; i < 400; i++){
          const seed = 'narr-pair-' + i;
          const s2 = JSON.parse(JSON.stringify(base));
          V6Origin.beginLife(s2, { seed, generation:1, force:true });
          const d2 = V6Origin.defsOf(s2);
          const ids = V6Narrative.pickEarlyIds(seed, 1, d2.firstArc.id, d2.opening.id);
          if(map[d2.region.id] && map[d2.region.id].ids.join(',') !== ids.join(',')) return { region:d2.region.id, a:map[d2.region.id].ids, b:ids };
          if(!map[d2.region.id]) map[d2.region.id] = { ids };
        }
        return null;
      })();
      return { same:a1.join(',') === a2.join(','), distinctCat, diffSeeds, pair };
    });
    assert(res.same, '同一 lifeSeed、世代与命途轴得到相同的前三折排期');
    assert(res.distinctCat === 40, '40 个 lifeSeed 的前三折都来自三个不同早期类别', res.distinctCat);
    assert(res.pair, '同一出生地可找到前三折结构不同的两个 lifeSeed', res.pair);
  }

  console.log('\n[4] 选择留下持久因果，并在 3—8 月内排入可识别的回响场景');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 10; s.ageMonths = 24;
      s.v55Story = V55Story.ensureStory(s);
      s.v55Story.pending = [];
      s.v55Story.scheduled = [];
      s.v55Story.causal = {};
      s.v55Story.echoed = {};
      const st = V6Narrative.STORYLETS.find(x => x.id === 'v6_early_home_fever');
      const c = st.choices[0];
      const key = c.causal.key;
      const r1 = V6Narrative.applyChoice(s, st, c, { id:'narr-echo-1' });
      const causal = s.v55Story.causal[key];
      const rows = s.v55Story.scheduled.filter(x => x.eventId === 'v55_causal_echo' && x.meta && x.meta.causalKey === key);
      const wait = rows[0] ? rows[0].atMonth - 10 : -1;
      const r2 = V6Narrative.applyChoice(s, st, c, { id:'narr-echo-2' });
      const rows2 = s.v55Story.scheduled.filter(x => x.eventId === 'v55_causal_echo' && x.meta && x.meta.causalKey === key);
      let scene = null, same = false, run = null, sceneMatches = false;
      if(rows[0]){
        const original = state;
        state = s;
        s.worldMonths = rows[0].atMonth;
        s.ageMonths = Math.max(24, (rows[0].atMonth - 10) + 24);
        V55Story.tick(s, s.worldMonths);
        const sid = V55Story.nextScene(s);
        scene = V34Destiny.currentScene();
        if(scene && scene._replay){
          const a = V6Narrative.buildScene(s, scene._replay, V55Story.EVENTS['v55_causal_echo']);
          const b = V6Narrative.buildScene(s, scene._replay, V55Story.EVENTS['v55_causal_echo']);
          same = !!(a && b && a.text === b.text && a.id === b.id);
          const def = V6Narrative.ECHOES[key];
          const expect = typeof def.text === 'function' ? def.text(s, causal) : def.text;
          sceneMatches = scene.text === expect;
          run = scene.choices[0].run();
        }
        state = original;
      }
      return {
        r1Text:!!(r1 && r1.text), r1Gains:(r1 && r1.gains || []).length,
        causal:!!(causal && causal.label && causal.text), wait,
        single:rows.length === 1 && rows2.length === 1,
        scene:scene && { id:scene.id, title:scene.title, text:scene.text, choices:(scene.choices || []).map(x => x.label) },
        def:V6Narrative.ECHOES[key],
        same, run, sceneMatches
      };
    });
    assert(res.r1Text && res.r1Gains > 0 && res.causal, '选择结果写入持久因果与所得');
    assert(res.wait >= 3 && res.wait <= 8, `回响排期落在 3—8 月窗口内：${res.wait} 月`);
    assert(res.single, '同一因果重复应用不会重复排期');
    assert(res.scene && res.scene.title === res.def.title && res.sceneMatches, '回响场景可构建且正文与回响定义一致', res.scene);
    assert(res.scene && res.scene.choices && res.scene.choices.length === 2 && res.scene.choices[0] === res.def.resolve && res.scene.choices[1] === res.def.avoid, '回响场景提供接住与避开两条可识别走向', res.scene);
    assert(res.same && res.run && res.run.text && res.run.gains && res.run.gains.length > 0, '回响场景重复构建幂等，落定后产生结果与所得');
  }

  console.log('\n[5] 星门只作为稀有异兆，不再是每世固定开场');
  {
    const res = await page.evaluate(() => {
      let star = 0, total = 800;
      for(let i = 0; i < total; i++){
        const o = V6Origin.previewOrigin(state, 'v60-gate-' + i, 1);
        const text = V6Origin.originText(o);
        if(text.includes('北天忽有一线银光')) star++;
      }
      const gate = V6Origin.OMENS.find(o => o.id === 'stargate');
      const sum = V6Origin.OMENS.reduce((a, o) => a + o.weight, 0);
      const births = [];
      for(const seed of ['v60-birth-a', 'v60-birth-b', 'v60-birth-c']){
        const s = JSON.parse(JSON.stringify(state));
        V6Origin.beginLife(s, { seed, generation:1, force:true });
        const sc = V6Origin.buildBirthScene(s, { id:'b', eventId:'v55_birth' });
        births.push(sc ? String(sc.text) : '');
      }
      return {
        star, total, weight:gate && gate.weight, sum, omens:V6Origin.OMENS.length,
        fixedAll:births.every(t => t.includes('北天忽有一线银光')),
        fixedAny:births.some(t => t.includes('北天忽有一线银光'))
      };
    });
    assert(res.omens >= 8 && res.weight && res.weight < res.sum * 0.05, `星门是 ${res.omens} 种异兆中的稀有项（权重 ${res.weight}/${res.sum}）`);
    assert(res.star > 0 && res.star <= res.total * 0.1, `800 个 lifeSeed 中星门仅出现 ${res.star} 次`);
    assert(!res.fixedAll && !res.fixedAny, '固定星门句不再出现在每一世出生正文');
  }

  console.log('\n[6] 叙事与开局模块不使用即时随机或当前时间');
  {
    const narr = fs.readFileSync(path.join(root, 'src/v6_narrative.js'), 'utf8');
    const origin = fs.readFileSync(path.join(root, 'src/v6_origin.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(narr), 'v6_narrative.js 不使用 Math.random、Date.now 或 new Date');
    assert(!/Math\.random|Date\.now|new Date/.test(origin), 'v6_origin.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `叙事专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
