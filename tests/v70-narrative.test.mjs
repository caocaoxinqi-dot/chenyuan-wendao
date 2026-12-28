import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70Narrative');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  console.log('\n[1] 随机源与玩家可见文本不含元标签、硬模板句或斜杠拼句');
  {
    const files = ['src/v7_plot.js', 'src/v7_cosmos.js', 'src/v7_systems.js'];
    const randomHits = files.filter(file => /Math\.random|Date\.now/.test(fs.readFileSync(path.join(root, file), 'utf8')));
    assert(randomHits.length === 0, `v7 模块不使用 Math.random / Date.now 决定存档内容${randomHits.length ? '：' + randomHits.join(',') : ''}`);

    const res = await page.evaluate(() => {
      const banned = /【(?:发生了什么|为何轮到你|后果预告|前情)】|你选择了|命运的齿轮|事情逐渐明朗|这一刻|空气中弥漫着|眼中闪过一丝|嘴角勾起|心中暗道|与此同时|然而|只见|下一刻|说不清道不明|新的线索指向下一处/;
      const texts = V7Plot.ALL.map(t => ({ id:t.id, text:t.text }));
      for (const def of V7Cosmos.WORLDS) {
        texts.push({ id:'world:' + def.id + ':law', text:def.law });
        texts.push({ id:'world:' + def.id + ':suppress', text:def.suppress });
        texts.push({ id:'world:' + def.id + ':boost', text:def.boost });
        texts.push({ id:'world:' + def.id + ':exit', text:def.exitCost });
        def.events.forEach(ev => texts.push({ id:'world:' + def.id + ':' + ev.id, text:ev.desc }));
      }
      for (const key of ['worlds', 'dao', 'armory', 'cave', 'alchemy']) {
        const cfg = V6Narrative.DISCOVERY_EVENTS[key];
        texts.push({ id:'discovery:' + key, text:cfg.text(state) });
      }
      const bad = texts.filter(x => banned.test(x.text) || /\s\/\s/.test(x.text) || /\$\{|undefined|\bnull\b/.test(x.text));
      return { scanned:texts.length, bad };
    });
    assert(res.bad.length === 0, `扫描 ${res.scanned} 段玩家可见正文，元标签、硬模板句、占位符与斜杠拼句均为 0`, res.bad.slice(0, 8));
  }

  console.log('\n[2] 分级篇幅：小事 20—45、普通 50—90、重要 100—160、爽点 120—180，发现正文 100—160');
  {
    const res = await page.evaluate(() => {
      const ranges = { minor:[20,45], normal:[50,90], important:[100,160], payoff:[120,180] };
      const ordinary = V7Plot.ALL.map(t => ({ id:t.id, tier:t.tier, n:[...t.text].length }));
      const important = ['worlds', 'dao', 'armory', 'cave', 'alchemy'].map(key => {
        const cfg = V6Narrative.DISCOVERY_EVENTS[key];
        return { id:key, n:[...cfg.text(state)].length };
      });
      return {
        ordinaryMin:Math.min(...ordinary.map(x => x.n)),
        ordinaryMax:Math.max(...ordinary.map(x => x.n)),
        ordinaryOut:ordinary.filter(x => { const r = ranges[x.tier]; return !r || x.n < r[0] || x.n > r[1]; }),
        tiers:Object.fromEntries(Object.keys(ranges).map(k => [k, ordinary.filter(x => x.tier === k).length])),
        importantMin:Math.min(...important.map(x => x.n)),
        importantMax:Math.max(...important.map(x => x.n)),
        importantOut:important.filter(x => x.n < 100 || x.n > 160),
        important
      };
    });
    assert(res.ordinaryOut.length === 0 && res.ordinaryMin >= 20 && res.ordinaryMax <= 180, `全部模板 ${res.ordinaryMin}—${res.ordinaryMax} 字，均落在各自分级区间`, res.ordinaryOut);
    assert(res.tiers.minor >= 30 && res.tiers.payoff >= 12, `小事 ${res.tiers.minor} 个、爽点 ${res.tiers.payoff} 个，数量达标`, res.tiers);
    assert(res.importantOut.length === 0 && res.importantMin >= 100 && res.importantMax <= 160, `5 段界门/四系统发现正文 ${res.importantMin}—${res.importantMax} 字，均在 100—160 区间`, res.importantOut);
  }

  console.log('\n[3] 至少 60% 篇幅落在人物、目标、阻碍、转折与代价上');
  {
    const res = await page.evaluate(() => {
      const groups = {
        person:/人物|母亲|父亲|老人|少年|掌柜|执事|守门人|摆渡人|观星者|遗族|剑灵|使者|丹师|器灵|商队|宗门|妖族|帝庭/,
        place:/地点|镇|城|山|河|崖|洞|殿|界|台|塔|碑林|渡口|古林|星海|药铺|书肆|炉铺/,
        goal:/目标|要|想|求|寻|夺|救|换|查明|弄清|争|守|带走|留下/,
        obstacle:/阻碍|风险|代价|威胁|压|拦|堵|追|债|敌|伏|反噬|伤|失|不肯|不能|不许/,
        turn:/转折|却|忽然|忽然|可|但|反而|原来|竟|只剩|等到|直到|就在|已经/
      };
      let focused = 0;
      const thin = [];
      for (const t of V7Plot.ALL) {
        const text = t.text + ' ' + t.situation.map(x => x[0] + '：' + x[1]).join(' ');
        const hits = Object.keys(groups).filter(k => groups[k].test(text)).length;
        if (hits >= 3) focused++;
        else thin.push({ id:t.id, hits });
      }
      return { ratio:focused / V7Plot.ALL.length, focused, total:V7Plot.ALL.length, thin };
    });
    assert(res.ratio >= 0.6, `重点信息占比 ${(res.ratio * 100).toFixed(0)}%（${res.focused}/${res.total}，要求 ≥60%）`, res.thin.slice(0, 8));
  }

  console.log('\n[4] 感官微细节受控，诸天世界都有具体法则、势力、资源与事件');
  {
    const res = await page.evaluate(() => {
      const sensory = /(气味|声音|触感|光线|衣角|尘土|风|雨|雪|雾|香|响|光)/g;
      const counts = V7Plot.ALL.map(t => ({ id:t.id, n:(t.text.match(sensory) || []).length }));
      const max = Math.max(...counts.map(x => x.n));
      const avg = counts.reduce((n, x) => n + x.n, 0) / counts.length;
      const worlds = V7Cosmos.WORLDS;
      return {
        max, avg, over:counts.filter(x => x.n > 8),
        worldComplete:worlds.every(w => w.law && w.suppress && w.boost && w.factions.length && w.resources.length && w.events.length >= 2 && w.timeFlow > 0 && w.exitCost),
        worldSpecific:worlds.every(w => /法则|认|压制|灵力|血脉|时间|因果|力量|潮汐|契约|钢铁|引力|帝/.test(w.law + w.suppress + w.boost)),
        worldEvents:worlds.reduce((n, w) => n + w.events.length, 0),
        cosmosTemplates:V7Plot.COSMOS_TPL.length
      };
    });
    assert(res.over.length === 0 && res.max <= 8 && res.avg <= 3.5, `每段感官细节最多 ${res.max} 处、平均 ${res.avg.toFixed(1)} 处，未堆砌微细节`);
    assert(res.worldComplete && res.worldSpecific, '每个世界都写清独立法则、压制/增益、主导势力、特色资源、事件、时流与离开代价');
    assert(res.worldEvents >= 24 && res.cosmosTemplates >= 24, `世界事件 ${res.worldEvents} 个、诸天流模板 ${res.cosmosTemplates} 个，均达到诸天流规模`);
  }

  assert(errors.length === 0, `叙事风格 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
