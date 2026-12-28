(function () {
  'use strict';
  const K = window.V5Kernel;
  const D = window.V34Destiny;
  const S = window.V34Systems;
  const V3 = window.V3;
  if (!K || !D || !S) return;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function num(v, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? n : (fallback || 0);
  }
  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }
  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }
  function importing(s) {
    return !!(window.__v54Importing || window.__v4Importing || (s && s._v34Importing));
  }
  function monthOf(s) {
    return Math.max(1, Math.floor(num(s && s.worldMonths, 1)));
  }
  function hash01(s, key) {
    const str = String((s && s.worldSeed) || 'cy') + '|v54|' + String(key);
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 16;
    h = Math.imul(h, 2246822507);
    h ^= h >>> 13;
    h = Math.imul(h, 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function pick(arr, s, key) {
    return arr[Math.floor(hash01(s, key) * arr.length) % arr.length];
  }
  function safeSave() {
    try { saveState(); } catch (_) {}
  }
  function locations() {
    return (V3.data && V3.data.LOCATIONS_V3) || [];
  }
  function locName(id) {
    const loc = V3.getLoc && V3.getLoc(id);
    return loc ? loc.name : (id || '山野');
  }
  function locIdList(citiesOnly) {
    const list = locations().filter(l => !citiesOnly || l.terrain === 'city' || l.type === 'city');
    return (list.length ? list : locations()).map(l => l.id);
  }
  function normalizeNpcArrays(s) {
    for (const n of ((s && s.npcs) || [])) {
      if (!n) continue;
      if (!Array.isArray(n.bonds)) n.bonds = [];
      if (!Array.isArray(n.grudges)) n.grudges = [];
      if (!Array.isArray(n.bio)) n.bio = [];
      if (!Array.isArray(n.memories)) n.memories = [];
    }
  }

  if (V3 && typeof V3.ecologyTick === 'function' && !V3.ecologyTick.__v54EcoWrapped) {
    const origEco = V3.ecologyTick;
    const wrappedEco = function (s) {
      normalizeNpcArrays(s);
      return origEco.apply(this, arguments);
    };
    wrappedEco.__v54EcoWrapped = true;
    V3.ecologyTick = wrappedEco;
  }

  function P(s) {
    s = s || state;
    if (!s || !s.created) return null;
    const v = s.v54 = s.v54 || {};
    v.version = 54;
    v.seasons = v.seasons || {};
    v.seasons.forecast = v.seasons.forecast || {};
    v.seasons.calendar = v.seasons.calendar || {};
    v.timeline = v.timeline || {};
    v.timeline.events = Array.isArray(v.timeline.events) ? v.timeline.events : [];
    v.timeline.hearsay = Array.isArray(v.timeline.hearsay) ? v.timeline.hearsay : [];
    v.timeline.told = Array.isArray(v.timeline.told) ? v.timeline.told : [];
    v.timeline.generatedUntil = num(v.timeline.generatedUntil, 0);
    v.rumors = v.rumors || {};
    v.rumors.items = Array.isArray(v.rumors.items) ? v.rumors.items : [];
    v.rumors.genBuckets = v.rumors.genBuckets || {};
    v.leisure = v.leisure || {};
    v.leisure.counts = v.leisure.counts || {};
    v.leisure.mood = num(v.leisure.mood, 0);
    v.leisure.idleMonths = num(v.leisure.idleMonths, 0);
    v.leisure.log = Array.isArray(v.leisure.log) ? v.leisure.log : [];
    v.leisure.journal = Array.isArray(v.leisure.journal) ? v.leisure.journal : [];
    v.relics = v.relics || {};
    v.relics.items = v.relics.items || {};
    v.relics.chain = Array.isArray(v.relics.chain) ? v.relics.chain : [];
    v.relics.lifeIndex = Math.max(1, Math.floor(num(v.relics.lifeIndex, 1)));
    v.companions = v.companions || {};
    v.companions.active = Array.isArray(v.companions.active) ? v.companions.active : [];
    v.companions.log = v.companions.log || {};
    v.scout = v.scout || {};
    v.retreat = v.retreat || { count: 0, scars: [] };
    v.retreat.scars = Array.isArray(v.retreat.scars) ? v.retreat.scars : [];
    v.retreat.count = num(v.retreat.count, 0);
    return v;
  }

  const SEASONS = [
    { id: 'spring', name: '春', full: '孟春', glyph: '春', tint: '#4f7f5a', herb: 0.76, blood: 0.92, ore: 1.04, jade: 1.06, core: 1.05, farm: 1.18, travel: 0.92, cult: 1.05,
      desc: '草木抽芽，药草丰茂，行路轻快。',
      prose: '春风拂过山道，新芽在石缝里舒展，药香比往日更清。',
      short: '窗外春风正暖，檐角新芽初绽。' },
    { id: 'summer', name: '夏', full: '仲夏', glyph: '夏', tint: '#a86d28', herb: 0.94, blood: 1.1, ore: 1.06, jade: 0.96, core: 0.98, farm: 1.02, travel: 1.04, cult: 1.14,
      desc: '暑气蒸腾，丹火与修炼俱旺，灵田需勤灌。',
      prose: '夏日昼长，山间热气未散，洞府里的灵气也跟着活跃起来。',
      short: '蝉声压过松风，丹炉里的火比往常更旺。' },
    { id: 'autumn', name: '秋', full: '孟秋', glyph: '秋', tint: '#a0522d', herb: 0.88, blood: 0.84, ore: 1.02, jade: 1.1, core: 1.12, farm: 1.24, travel: 1, cult: 1.02,
      desc: '果实与药材成熟，商路最旺，寒意初生。',
      prose: '秋霜染黄了山脊，药农忙着采收，官道上车马比往日密了些。',
      short: '秋露微凉，远山的红叶落了一地。' },
    { id: 'winter', name: '冬', full: '仲冬', glyph: '冬', tint: '#486c8e', herb: 1.28, blood: 1.24, ore: 1.06, jade: 1.02, core: 1.08, farm: 0.68, travel: 1.32, cult: 1.18,
      desc: '雪封山道，药价抬升，闭关最宜养性。',
      prose: '雪压竹梢，炉火噼啪作响，远处的商队把行程又延了半月。',
      short: '北风卷着细雪敲窗，围炉闭关正当时。' }
  ];
  const OMENS = {
    clear: { id: 'clear', name: '风调雨顺', glyph: '宁', desc: '四时安稳，市价平顺，宜修行与远行。', price: 1, farm: 1, travel: 1, cult: 1,
      prose: '天光清澈，云不遮月，连山里的灵兽都安静了几分。' },
    bumper: { id: 'bumper', name: '丰年', glyph: '丰', desc: '灵药与灵田大熟，药价略降，收成 +35%。', price: 0.88, farm: 1.35, travel: 0.96, cult: 1.02,
      prose: '连场透雨之后，山谷里处处是饱满的灵草香，药铺门口排起了长队。' },
    plague: { id: 'plague', name: '疫病', glyph: '疫', desc: '疫气蔓延，药草紧缺涨价，赶路 +25%，闭关效率降低。', price: 1.34, herb: 1.22, blood: 1.26, farm: 0.84, travel: 1.25, cult: 0.88,
      prose: '几座城镇闭了市门，药铺的赤血芝被抢购一空，路上行人皆以布覆面。' },
    snow: { id: 'snow', name: '大雪', glyph: '雪', desc: '大雪封山，赶路耗时 +45%，灵田减产，闭关反而更静。', price: 1.16, farm: 0.62, travel: 1.45, cult: 1.12,
      prose: '一夜之间山道尽白，驿卒把封路木牌插在了岔口，洞府里却格外清净。' },
    drought: { id: 'drought', name: '亢旱', glyph: '旱', desc: '灵泉渐涸，灵田收成减半，药价抬升。', price: 1.22, farm: 0.58, travel: 1.08, cult: 0.96,
      prose: '河床裂开细纹，药田的土泛了白，挑水的人排到了日落。' },
    spiritTide: { id: 'spiritTide', name: '灵潮', glyph: '潮', desc: '天地灵气涨潮，闭关效率 +30%，灵田略旺。', price: 0.98, farm: 1.1, travel: 0.95, cult: 1.3,
      prose: '夜里星河低垂，灵气像潮水一样漫过山石，连枯木都抽出一线新绿。' }
  };

  function seasonBucket(month) {
    const m = Math.max(1, Math.floor(num(month, 1)));
    return Math.floor((m - 1) / 3);
  }
  function seasonOf(s, monthArg) {
    const m = monthArg === undefined ? monthOf(s || state) : Math.max(1, Math.floor(num(monthArg, 1)));
    return SEASONS[Math.floor(((m - 1) % 12) / 3)];
  }
  function omenFor(s, monthArg) {
    s = s || state;
    const m = monthArg === undefined ? monthOf(s) : Math.max(1, Math.floor(num(monthArg, 1)));
    const bucket = seasonBucket(m);
    const v = s && s.v54;
    if (v && v.seasons) {
      if (v.seasons.muted) return OMENS.clear;
      if (v.defaultOmen && !v.seasons.forecast[String(bucket)] && OMENS[v.defaultOmen]) return OMENS[v.defaultOmen];
      const cached = v.seasons.forecast[String(bucket)];
      if (cached) {
        const id = typeof cached === 'string' ? cached : cached.id;
        if (OMENS[id]) return OMENS[id];
      }
    }
    const r = hash01(s, 'omen:' + bucket);
    const id = r < 0.32 ? 'clear' : r < 0.48 ? 'bumper' : r < 0.62 ? 'plague' : r < 0.76 ? 'snow' : r < 0.88 ? 'drought' : 'spiritTide';
    return OMENS[id];
  }
  function seasonText(s, monthArg) {
    return seasonOf(s, monthArg).name + ' · ' + omenFor(s, monthArg).name;
  }
  function weatherMods(s, kind, monthArg) {
    s = s || state;
    const se = seasonOf(s, monthArg);
    const om = omenFor(s, monthArg);
    const mul = num(se[kind], 1) * num(om[kind], 1);
    return clamp(mul, 0.4, 2);
  }
  function marketWeatherMul(s, goodId, locId, monthArg) {
    s = s || state;
    const m = monthArg === undefined ? monthOf(s) : Math.max(1, Math.floor(num(monthArg, 1)));
    const se = seasonOf(s, m);
    const om = omenFor(s, m);
    let mul = num(se[goodId], 1) * num(om.price, 1) * num(om[goodId], 1);
    const loc = locId && V3.getLoc ? V3.getLoc(locId) : null;
    if (loc && loc.terrain === 'ice') mul *= 1.04;
    return clamp(mul, 0.5, 2.2);
  }
  function forecast3(s) {
    s = s || state;
    const m = monthOf(s);
    const rows = [];
    for (let i = 0; i < 4; i++) {
      const month = m + i;
      rows.push({
        bucket: seasonBucket(month),
        month,
        from: month,
        to: month,
        season: seasonOf(s, month),
        omen: omenFor(s, month),
        current: i === 0,
        label: i === 0 ? '本月' : ('未来第 ' + i + ' 月')
      });
    }
    return rows;
  }
  function recordSeasonProgress(s) {
    const v = P(s);
    if (!v) return null;
    const m = monthOf(s);
    const b = seasonBucket(m);
    const se = seasonOf(s, m);
    const om = omenFor(s, m);
    const key = String(b);
    const entry = v.seasons.calendar[key] || (v.seasons.calendar[key] = {});
    if (!entry.done) {
      entry.done = true;
      entry.season = se.id;
      entry.omen = om.id;
      entry.month = m;
      if (s === state && s.created && !s.mortalDead && !importing(s)) {
        try {
          D.pushBookEntry(s, {
            type: 'season',
            title: '四时 · ' + se.full + ' · ' + om.name,
            choice: '天时物候',
            text: se.prose + '\n\n' + om.prose,
            summary: '时令流转：' + se.name + ' · ' + om.name
          });
        } catch (_) {}
      }
    }
    return { season: se, omen: om, bucket: b };
  }

  const LIFE_NODES = [
    { id: 'master', label: '拜师入门', text: (n, d) => `${n}背上行囊去了${d}，拜入一位隐世前辈门下，从此潜心修行，已有数月未下山。` },
    { id: 'family', label: '成家立业', text: (n, d) => `${n}在${d}置下一处小院，与一位性情相投的人结伴度日，院里渐渐有了烟火气。` },
    { id: 'far', label: '远行游历', text: (n, d) => `${n}忽然辞别旧居，独自往${d}方向去了。有人见过TA在渡口买舟，行色匆匆却眼神清亮。` },
    { id: 'retreat', label: '闭关潜修', text: (n, d) => `${n}封了${d}外一处洞府的门窗，说是要静悟一门旧功课，邻里已有些日子没见TA出门。` },
    { id: 'market', label: '开店立业', text: (n, d) => `${n}在${d}盘下一间小铺面，挂了新招牌，来往客商都说主人家待人爽利。` },
    { id: 'sect', label: '执掌事务', text: (n, d) => `${n}因一桩旧功绩被推为${d}一处分舵主事，昔日散漫的性子也沉稳了许多。` },
    { id: 'harm', label: '遇袭负伤', text: (n, d) => `${n}在${d}外道上撞上旧仇，虽勉强脱身，却落下了一段不好对人提起的伤势。` },
    { id: 'ink', label: '托信远方', text: (n, d) => `${n}托北去的商队捎出一封薄信，落款是${d}。信中只说山河尚好，勿念。` }
  ];
  const HEARSAY_SOURCES = ['茶肆里歇脚的行商', '押镖路过的镖师', '从邻城赶来的老药农', '庙会上摆摊的说书人', '驿站换马的驿卒', '云游至此的散修'];
  let ticking = false;

  function generateTimelineUpTo(s, targetMonth) {
    const v = P(s);
    if (!v) return [];
    normalizeNpcArrays(s);
    const tl = v.timeline;
    const target = Math.max(1, Math.floor(num(targetMonth, monthOf(s))));
    const start = Math.max(1, tl.generatedUntil + 1);
    const npcs = (s.npcs || []).filter(n => n && n.alive !== false && (n.id || n.storyKey) && n.name);
    const locIds = locIdList(false);
    const added = [];
    if (npcs.length) {
      for (let m = start; m <= target; m++) {
        for (const npc of npcs) {
          const key = String(npc.storyKey || npc.id);
          const interval = 6 + Math.floor(hash01(s, 'iv:' + key) * 8);
          const offset = Math.floor(hash01(s, 'off:' + key) * interval);
          if ((m + offset) % interval !== 0) continue;
          const seedKey = 'node:' + m + ':' + key;
          const node = LIFE_NODES[Math.floor(hash01(s, seedKey + ':kind') * LIFE_NODES.length) % LIFE_NODES.length];
          const destId = locIds[Math.floor(hash01(s, seedKey + ':dest') * locIds.length) % locIds.length];
          const destName = locName(destId);
          const rawBody = node.text(npc.name, destName);
          const body = window.V56Bible && V56Bible.npcText
            ? V56Bible.npcText(s, rawBody, destId, destName)
            : rawBody;
          const ev = {
            id: 'tl_' + m + '_' + key + '_' + node.id,
            month: m,
            npcId: npc.id,
            npcName: npc.name,
            storyKey: npc.storyKey || '',
            node: node.id,
            label: node.label,
            text: body,
            locId: destId,
            locName: destName,
            source: 'world_autonomy',
            playerTriggered: false
          };
          tl.events.push(ev);
          added.push(ev);
          npc.v54Life = npc.v54Life || {};
          npc.v54Life[node.id] = m;
          npc.bio.push(`第 ${m} 月 · ${node.label}：${destName}`);
          if (npc.bio.length > 40) npc.bio.splice(0, npc.bio.length - 40);
          npc.memories.push({ month: m, text: `你后来才听说：${body}` });
          if (npc.memories.length > 36) npc.memories.splice(0, npc.memories.length - 36);
          if (node.id === 'far' || node.id === 'sect' || node.id === 'retreat' || node.id === 'market') npc.location = destId;
          if (node.id === 'harm') npc.hpState = '带伤';
          if (node.id === 'market' || node.id === 'family') npc.hpState = '安好';
          const delay = 1 + Math.floor(hash01(s, seedKey + ':delay') * 4);
          const source = HEARSAY_SOURCES[Math.floor(hash01(s, seedKey + ':src') * HEARSAY_SOURCES.length) % HEARSAY_SOURCES.length];
          tl.hearsay.push({
            id: 'hs_' + ev.id,
            eventId: ev.id,
            npcId: npc.id,
            npcName: npc.name,
            label: node.label,
            at: m + delay,
            eventMonth: m,
            delayMonths: delay,
            source,
            text: body
          });
        }
      }
    }
    tl.generatedUntil = Math.max(tl.generatedUntil, target);
    if (tl.events.length > 800) tl.events.splice(0, tl.events.length - 800);
    if (tl.hearsay.length > 360) tl.hearsay = tl.hearsay.slice(-360);
    deliverDueHearsay(s, monthOf(s));
    return added;
  }
  function deliverDueHearsay(s, month) {
    const v = P(s);
    if (!v) return 0;
    const tl = v.timeline;
    const due = tl.hearsay.filter(h => h && !h.told && h.at <= month).sort((a, b) => a.at - b.at);
    let count = 0;
    for (const h of due) {
      h.told = true;
      const rec = Object.assign({ deliveredAt: month }, h);
      tl.told.push(rec);
      count++;
      if (s === state && s.created && !importing(s) && (s.ageMonths || 0) >= 72) {
        try {
          D.pushBookEntry(s, {
            type: 'hearsay',
            title: '故人消息 · ' + h.npcName,
            choice: h.label + '（听闻于' + h.source + '）',
            text: `${h.source}歇脚时提起了${h.npcName}：「${h.text}」\n\n这桩事约在故事历第 ${h.eventMonth} 月发生，时隔 ${h.delayMonths} 个月才辗转传到你耳中。`,
            summary: `${h.source}提及${h.npcName}：${h.label}（第 ${h.eventMonth} 月之事）`
          });
        } catch (_) {}
      }
    }
    if (due.length) tl.hearsay = tl.hearsay.filter(h => !h.told);
    if (tl.told.length > 220) tl.told.splice(0, tl.told.length - 220);
    return count;
  }
  function tickWorldAutonomy(s) {
    s = s || state;
    const v = P(s);
    if (!v || ticking) return v;
    ticking = true;
    try {
      normalizeNpcArrays(s);
      ensureCompanions(s);
      generateTimelineUpTo(s, monthOf(s));
      deliverDueHearsay(s, monthOf(s));
      recordSeasonProgress(s);
      refreshRumors(s, monthOf(s));
    } finally {
      ticking = false;
    }
    return v;
  }
  function npcTimelineFor(s, npcId) {
    const v = P(s);
    if (!v) return [];
    return v.timeline.events.filter(e => e.npcId === npcId || e.storyKey === npcId).sort((a, b) => a.month - b.month);
  }
  function hearsayQueue(s) {
    const v = P(s);
    if (!v) return [];
    return v.timeline.hearsay.filter(h => !h.told);
  }

  const RUMOR_SOURCES = [
    { id: 'teahouse', name: '茶肆 · 说书人', short: '茶肆', cost: 35, lead: 3, desc: '茶客三言两语拼出的缺货风声，消息最灵，价钱也最轻。' },
    { id: 'caravan', name: '商队 · 老掌柜', short: '商队', cost: 65, lead: 4, desc: '跑长途的掌柜按货单算缺货，一开口就是压箱底的行情。' },
    { id: 'escort', name: '镖局 · 总镖头', short: '镖局', cost: 95, lead: 5, desc: '镖师走遍险寨关卡，军需与药草的动向瞒不过他们的眼。' }
  ];
  const RUMOR_GOODS = ['blood', 'herb', 'jade', 'core', 'ore'];
  function rumorCityIds() {
    const ids = locIdList(true);
    return ids.length ? ids : locIdList(false);
  }
  function refreshRumors(s, monthArg) {
    s = s || state;
    const v = P(s);
    if (!v) return [];
    const m = monthArg === undefined ? monthOf(s) : Math.floor(num(monthArg, monthOf(s)));
    const items = v.rumors.items;
    for (const it of items) {
      if (!it.expired && ((it.bought && m > it.effectUntil) || (!it.bought && m >= it.buyDeadline))) {
        it.expired = true;
      }
      if (it.used) it.expired = true;
    }
    const b = seasonBucket(Math.max(1, m));
    const bKey = String(b);
    const startMonth = b * 3 + 1;
    if (!v.rumors.genBuckets[bKey]) {
      v.rumors.genBuckets[bKey] = true;
      const cities = rumorCityIds();
      const usedPairs = {};
      for (let i = 0; i < RUMOR_SOURCES.length; i++) {
        const src = RUMOR_SOURCES[i];
        const seedBase = 'rumor:' + bKey + ':' + src.id;
        let goodId = RUMOR_GOODS[Math.floor(hash01(s, seedBase + ':g') * RUMOR_GOODS.length) % RUMOR_GOODS.length];
        let locId = cities[Math.floor(hash01(s, seedBase + ':l') * cities.length) % cities.length];
        for (let guard = 0; guard < 8 && usedPairs[goodId + '@' + locId]; guard++) {
          goodId = RUMOR_GOODS[(RUMOR_GOODS.indexOf(goodId) + 1) % RUMOR_GOODS.length];
          if (guard % 2) locId = cities[(cities.indexOf(locId) + 1) % cities.length];
        }
        usedPairs[goodId + '@' + locId] = true;
        const gDef = (S.TRADE_GOODS || []).find(g => g.id === goodId) || { name: goodId };
        const at = startMonth + src.lead;
        const effectUntil = at + 2;
        const wave = +(0.42 + Math.floor(hash01(s, seedBase + ':wave') * 12) * 0.01).toFixed(2);
        items.push({
          id: 'rum_' + bKey + '_' + src.id,
          sourceId: src.id,
          sourceName: src.name,
          cost: src.cost,
          leadMonths: src.lead,
          goodId,
          goodName: gDef.name,
          locId,
          locName: locName(locId),
          wave,
          at,
          effectUntil,
          buyDeadline: at,
          expireAt: effectUntil,
          bought: false,
          used: false,
          expired: false,
          buyMonth: null,
          title: src.short + '密报：第 ' + at + ' 月' + locName(locId) + '缺' + gDef.name,
          text: `「${locName(locId)}的${gDef.name}库存撑不过${src.lead}个月，第 ${at} 至 ${effectUntil} 月间货到那边必能卖个好价钱。」${src.name}压低声音道。`
        });
      }
      while (items.length > 27) {
        const idx = items.findIndex(it => it.expired && !it.bought);
        items.splice(idx >= 0 ? idx : 0, 1);
      }
    }
    return items;
  }
  function rumorPriceMul(s, goodId, locId, monthArg) {
    s = s || state;
    const v = s && s.v54;
    if (!v || !v.rumors || !Array.isArray(v.rumors.items)) return 1;
    const m = monthArg === undefined ? monthOf(s) : Math.max(1, Math.floor(num(monthArg, 1)));
    let mul = 1;
    for (const it of v.rumors.items) {
      if (!it || !it.bought || it.used || it.expired) continue;
      if (it.goodId !== goodId || it.locId !== locId) continue;
      if (m >= it.at && m <= it.effectUntil) mul *= (1 + num(it.wave, 0.4));
    }
    return +mul.toFixed(4);
  }
  function rumorProfitEstimate(s, it) {
    s = s || state;
    const cities = rumorCityIds().filter(id => id !== it.locId);
    const pools = cities.length ? cities : locIdList(false).filter(id => id !== it.locId);
    let bestCity = pools[0] || s.currentLoc;
    let buyPrice = Infinity;
    for (const cid of pools) {
      const q = S.marketQuote(it.goodId, cid);
      if (q.buy < buyPrice) { buyPrice = q.buy; bestCity = cid; }
    }
    const destNow = S.marketQuote(it.goodId, it.locId);
    const rmul = 1 + it.wave;
    const futureSell = Math.round(destNow.sell * (marketWeatherMul(s, it.goodId, it.locId, it.at) / Math.max(0.1, marketWeatherMul(s, it.goodId, it.locId, monthOf(s)))) * rmul);
    const unitProfit = futureSell - buyPrice;
    return {
      buyCity: bestCity,
      buyCityName: locName(bestCity),
      buyPrice,
      sellPrice: futureSell,
      unitProfit,
      margin: buyPrice > 0 ? +(unitProfit / buyPrice).toFixed(2) : 0,
      at: it.at,
      effectUntil: it.effectUntil
    };
  }
  function buyRumor(id) {
    const s = state;
    const v = P(s);
    if (!v) return { ok: false, text: '尚未入世' };
    refreshRumors(s, monthOf(s));
    const m = monthOf(s);
    const it = v.rumors.items.find(x => x.id === id);
    if (!it || it.bought || it.expired || m >= it.buyDeadline) {
      return { ok: false, text: '这条消息已经过期作废或已被人买走' };
    }
    if (num(s.stones, 0) < it.cost) return { ok: false, text: '灵石不足，打探这条消息需 ' + it.cost + ' 灵石' };
    s.stones -= it.cost;
    it.bought = true;
    it.buyMonth = m;
    const est = rumorProfitEstimate(s, it);
    const text = `你花 ${it.cost} 灵石买下消息：第 ${it.at} 至 ${it.effectUntil} 月，${it.locName}紧缺${it.goodName}。可先从${est.buyCityName}约 ${est.buyPrice} 灵石/件吃进，再运去${it.locName}出手。`;
    safeSave();
    return { ok: true, text, rumor: it, estimate: est };
  }

  const LEISURE = [
    { id: 'opera', name: '听一出折子戏', place: '茶肆戏台', mood: 2, text: '台上的悲欢离合一折接一折，你端着温茶，忽然觉得自己的执念也没那么紧了。' },
    { id: 'sunHerb', name: '檐下晒药', place: '洞府檐下', mood: 2, text: '把半筐青灵草摊在竹匾里，晒到叶脉发脆。你没有盘算它们能卖多少灵石，只记得日光很暖。' },
    { id: 'boilTea', name: '煮一壶山泉茶', place: '溪畔石台', mood: 3, text: '水沸三滚，茶香散开。你听完了一整壶水从响到静，什么也没想。' },
    { id: 'writeLetter', name: '替不识字的老人写信', place: '青石城邮亭', mood: 3, text: '老人絮絮说了半晌，你一字一句替他落笔。信寄出时，他往你手里塞了两颗话梅。' },
    { id: 'petFox', name: '逗一逗灵宠', place: '庭院', mood: 3, text: '阿白追着一片落叶绕了七圈，最后把叶子叼到你膝上，尾巴摇得像一小簇火。' },
    { id: 'clouds', name: '看半日云起云落', place: '山崖', mood: 2, text: '云从谷底漫上来，又慢慢散开。你数了数山脊上的松树，数到第十七棵便忘了。' },
    { id: 'kite', name: '放一只纸鸢', place: '城外草坡', mood: 2, text: '纸鸢飞得不高，线却攥得很稳。有小孩跑过来笑，你也跟着笑了一声。' },
    { id: 'broom', name: '扫一扫门前落叶', place: '小院', mood: 1, text: '扫帚划过青石，沙沙作响。扫完又落了几片，你索性把扫帚靠在墙边，坐下发呆。' },
    { id: 'lantern', name: '糊一盏旧灯笼', place: '灯下', mood: 2, text: '竹骨有些歪，纸也皱，点上烛后光却柔得刚好。你把它挂在门檐，没打算拿去换钱。' },
    { id: 'mend', name: '补一件穿旧的长衫', place: '窗下', mood: 2, text: '针脚不如从前细了，可袖口磨白的地方补上以后，竟比新衣更合身。' },
    { id: 'hum', name: '听街巷里的叫卖声', place: '长街', mood: 2, text: '卖糖人、卖草鞋、磨剪子吆喝着从门前过去，人间热闹得刚刚好，与你无关也很好。' },
    { id: 'rain', name: '听一场夜雨', place: '窗前', mood: 3, text: '雨点打在瓦上，屋角的铜铃偶尔轻响。你没点灯，任由夜色把白日的念头一点点泡软。' },
    { id: 'feedBirds', name: '喂一捧谷粒给山雀', place: '竹林', mood: 2, text: '几只山雀在篱笆上犹疑了许久，终于扑下来啄食。你屏住呼吸，怕惊了它们。' },
    { id: 'chess', name: '与老人下一盘不算输赢的棋', place: '桥头茶摊', mood: 2, text: '棋子落了三十余手，谁也没记点数。收摊时老人说：「下回还来？」你点头应了。' },
    { id: 'bathe', name: '烧一桶热水慢慢沐浴', place: '小院', mood: 2, text: '热气熏得窗纸发白，你卸下剑与布囊，连今日是第几日都暂且放下了。' },
    { id: 'walk', name: '沿河慢慢走一趟', place: '河堤', mood: 2, text: '不赶路，也不寻宝。走到水拐弯的地方折返，鞋底沾了些湿泥，心里却轻了。' },
    { id: 'sweet', name: '买一块街角的桂花糕', place: '西市', mood: 2, text: '糕是温的，甜得克制。你站在摊边吃完，把油纸折好收进袖里，像收着一小片秋日。' },
    { id: 'readOld', name: '翻一页从前写坏的字帖', place: '书案', mood: 2, text: '年轻时嫌这笔太钝，如今再看，反倒觉出那股不肯服输的劲儿。你笑了一下，把纸压平。' },
    { id: 'watchForge', name: '看铁匠铺里火星四溅', place: '打铁巷', mood: 2, text: '锤声一下一下落着，火星短促地亮起又熄灭。炉边的人递来一碗凉茶，你接过来道了谢。' },
    { id: 'dryClothes', name: '趁晴把被褥晒一晒', place: '院子里', mood: 2, text: '暮色收被时，被面上带着一点太阳烘过的味道。这一夜睡得格外沉。' },
    { id: 'countStars', name: '数一数河汉里的星', place: '屋顶', mood: 3, text: '数到一半困了，索性仰着身子睡过去。半夜被露气冻醒，却一点也不懊恼。' },
    { id: 'waterTree', name: '给门前那棵老树浇半桶水', place: '门前', mood: 2, text: '树皮粗粝，水渗得很慢。你蹲着看它慢慢喝完，仿佛自己也跟着缓过来一口气。' },
    { id: 'listenChild', name: '听两个孩子争辩月亮会不会跟人走', place: '巷口', mood: 3, text: '他们争得面红耳赤，谁也说服不了谁。你走过时，其中一个跑来问你，你说：「你们说得都有理。」' },
    { id: 'foldBoat', name: '折一只小纸船放进溪里', place: '青溪', mood: 2, text: '纸船打了个旋，顺着水流晃晃悠悠远了。你没有替它许愿，只看它漂过石桥。' }
  ];
  const IDLE_LEISURE = {
    id: 'idle',
    name: '什么都不做',
    place: '窗边日影',
    mood: 5,
    months: 1,
    text: '你把这一整个月都留给了自己。不设目标，不问收获，只是看日影从东墙挪到西墙，看窗纸由亮转暗。\n\n月初时还有些坐不住，到了月中，连「该做点什么」的念头都淡了。一个月后推门出去，山风扑面，心口像被清水洗过一遍。'
  };
  function doLeisure(id, idleFlag) {
    const s = state;
    const v = P(s);
    if (!v) return { ok: false, text: '尚未入世' };
    if (s.mortalDead) return { ok: false, text: '此生已落幕，留待下一世再闲坐' };
    const isIdle = !!idleFlag || id === 'idle';
    const def = isIdle ? IDLE_LEISURE : (LEISURE.find(x => x.id === id) || LEISURE[0]);
    const months = isIdle ? 1 : 0.5;
    const stonesBefore = s.stones;
    const bagBefore = clone(s.bag || {});
    const qiBefore = s.qi;
    const hpBefore = s.hp;
    const mpBefore = s.mp;
    const heartBefore = s.heartDemon;
    const v34 = S.ensureV34(s);
    const goodsBefore = clone(v34.goods || {});
    const goodsCostBefore = clone(v34.goodsCost || {});
    const eventsBefore = s.stats ? s.stats.events : 0;
    const statsBefore = clone(s.stats || {});
    const seenBefore = clone(s.mingTu ? (s.mingTu.seen || {}) : {});
    const unlockBefore = clone(s.unlock40 || {});
    const activeBefore = s.mingTu ? s.mingTu.active : null;
    const bookBefore = clone(s.mingTu ? (s.mingTu.book || []) : []);
    const queueBefore = clone(s.mingTu ? (s.mingTu.queue || []) : []);
    const feedBefore = clone(s.mingTu ? (s.mingTu.unlockedFeed || []) : []);
    const lastResBefore = s.mingTu && s.mingTu.lastResult !== undefined ? clone(s.mingTu.lastResult) : null;
    const guideBefore = s.v5guide !== undefined ? clone(s.v5guide) : null;
    const plusBefore = s.v5plus !== undefined ? clone(s.v5plus) : null;
    const chronBefore = Array.isArray(s.chronicle) ? clone(s.chronicle) : null;
    try {
      S.spendMonths(months, '留白日 · ' + def.name, { skipCheck: true });
    } catch (_) {}
    s.stones = stonesBefore;
    s.bag = bagBefore;
    s.qi = qiBefore;
    s.hp = hpBefore;
    s.mp = mpBefore;
    s.heartDemon = heartBefore;
    v34.goods = goodsBefore;
    v34.goodsCost = goodsCostBefore;
    if (s.stats) s.stats = Object.assign(statsBefore, { events: eventsBefore });
    if (s.mingTu) {
      s.mingTu.seen = seenBefore;
      s.mingTu.active = activeBefore;
      s.mingTu.book = bookBefore;
      s.mingTu.queue = queueBefore;
      s.mingTu.unlockedFeed = feedBefore;
      s.mingTu.lastResult = lastResBefore;
    }
    s.unlock40 = unlockBefore;
    if (guideBefore !== null) s.v5guide = guideBefore;
    if (plusBefore !== null) s.v5plus = plusBefore;
    if (chronBefore !== null) s.chronicle = chronBefore;
    v.leisure.counts[def.id] = (v.leisure.counts[def.id] || 0) + 1;
    if (isIdle) v.leisure.idleMonths += 1;
    v.leisure.mood = (v.leisure.mood || 0) + def.mood;
    s.heartDemon = Math.max(0, num(s.heartDemon, 0) - (isIdle ? 5 : 1));
    const seasonal = seasonText(s);
    const text = def.text + '\n\n（窗外正是「' + seasonal + '」的光景，这一段清闲没有换取任何灵石、货物或修为，只换来一点心境。）';
    v.leisure.lastText = text;
    v.leisure.lastName = def.name;
    v.leisure.log.push({ id: def.id, name: def.name, month: monthOf(s), mood: def.mood, idle: isIdle });
    if (v.leisure.log.length > 60) v.leisure.log.shift();
    v.leisure.journal.push({ id: def.id, name: def.name, month: monthOf(s), text, mood: def.mood, idle: isIdle });
    if (v.leisure.journal.length > 100) v.leisure.journal.shift();
    safeSave();
    return { ok: true, id: def.id, name: def.name, text, idle: isIdle, months, mood: def.mood, moodTotal: v.leisure.mood, gains: [] };
  }

  const RELIC_DEFS = [
    { id: 'bronze_fish', name: '青铜鱼符', glyph: '鱼', origin: '苍梧古墓 · 故人雨夜所赠', person: '林晚照',
      bio: '半枚青铜铸成的鱼符，背面刻着守陵一脉的暗纹。它本该在苍梧城的小宅里搁一辈子，却在某个雨夜被你带上了路。',
      scenes: [
        '第一世：你把它系在腰间穿过青石城的雨巷，鱼符撞着门环叮的一响，像有人在身后轻轻唤你的乳名。',
        '第二世：它躺在药铺的账台上，老掌柜认出背面暗纹，替你免了三副药钱，只低声问了一句「故人还安好」。',
        '第三世：你在旧宅梁缝里又摸到它，铜绿比记忆中更深，当年陪你避雨的人，名字已只写在手札的折角里。' ] },
    { id: 'sutra_page', name: '帝经残页', glyph: '经', origin: '古帝陵寝 · 青铜巨棺残角', person: '周青囊',
      bio: '一页薄如蝉翼的兽皮，边角焦黄，字迹却像刚落笔。丹师周青囊曾借它对照过炉火里的三候变化。',
      scenes: [
        '第一世：你借火光看懂了「万法归一」的半句开篇，指腹被兽皮边缘割出一道细口，疼得吸气却舍不得放下。',
        '第二世：周青囊把它压在丹炉旁镇火，笑说经文不急着参，先替他把这一炉将凝未凝的丹看住。',
        '第三世：残页被夹进传家手札，你翻到那一页时，纸上只剩一句被后世描过千百遍、几乎模糊的旧句。' ] },
    { id: 'white_fox_bell', name: '白狐旧铃', glyph: '铃', origin: '青溪捕兽夹旁 · 阿白颈间', person: '阿白',
      bio: '一枚磨得发亮的铜铃，系在阿白幼时颈上。铃声极轻，只在它愿意靠近你时才肯响一声。',
      scenes: [
        '第一世：你替它拆开捕兽夹，它挣脱前回头望了一眼，颈下铃舌轻轻晃了晃，声音细得像一声叹。',
        '第二世：雪夜里铃声先在门外响起，阿白叼着一只冻僵的灵雀回来，塞进你被窝，尾巴得意地翘着。',
        '第三世：旧铃被挂在门楣上，风过时仍会轻响。你一时想不起是哪一世替它系上的，却总在听见时放慢脚步。' ] },
    { id: 'stone_bone', name: '祭灵潭骨片', glyph: '骨', origin: '血月祭灵潭底 · 石村旧祭', person: '韩铁山',
      bio: '从祭灵潭底带上来的一截兽骨，骨上天然生着闪电般的纹络，触之微凉。',
      scenes: [
        '第一世：血月夜里你攥着它潜出水面，潭外喊杀声还没散，掌心骨片却先亮起了一线纹光。',
        '第二世：韩铁山替你把它镶进镖旗杆顶，拍着你肩膀说这东西压得住黑风岭的煞气，走镖带着安心。',
        '第三世：骨片供在旧祠堂角落，来上香的孩子问它为何微凉，守祠老人只说那是有人替我们挡过劫。' ] },
    { id: 'tea_letter', name: '同心手札', glyph: '札', origin: '灯下送别 · 故人共书', person: '故人',
      bio: '扉页是故人的字迹，最后一页是你的。纸间留着一点灯油香，翻慢些能闻到那年夜里的温度。',
      scenes: [
        '第一世：你把最后一盏灯点到天明，在末页写下「下辈子还做故人」，墨迹未干便被窗外雨打湿了一角。',
        '第二世：手札被赠给远行的弟子，他在渡口翻开，只见扉页那句「别怕，我在呢」，看了很久才上船。',
        '第三世：它成了族里传下来的旧册，有人在第一页空白处补了一行小字：「这一世，我们也遇见过。」' ] }
  ];
  const LIFE_FRAMES = ['初世缘起', '再世重逢', '三世旧证'];
  function findRelicDef(idOrDef) {
    if (idOrDef && typeof idOrDef === 'object') return idOrDef;
    return RELIC_DEFS.find(d => d.id === idOrDef) || RELIC_DEFS[0];
  }
  function ensureRelics(s) {
    s = s || state;
    const v = P(s);
    if (!v) return null;
    const r = v.relics;
    if (!r.seeded) {
      r.seeded = true;
      const life = r.lifeIndex || 1;
      for (const def of RELIC_DEFS) {
        if (r.items[def.id]) continue;
        r.items[def.id] = {
          id: def.id,
          name: def.name,
          glyph: def.glyph,
          origin: def.origin,
          person: def.person,
          holder: s.name || '无名氏',
          life,
          generation: life,
          at: monthOf(s),
          gifted: false,
          giftedTo: '',
          showcases: 0,
          history: [{ kind: '持有', life, generation: life, month: monthOf(s), holder: s.name, text: def.scenes[life - 1] }]
        };
        r.chain.push({
          kind: '得物', life, generation: life, month: monthOf(s),
          from: def.origin, to: s.name || '无名氏', relic: def.name,
          text: `第 ${life} 世 · ${s.name || '无名氏'}于「${def.origin}」得「${def.name}」，与${def.person}结缘。`
        });
      }
    }
    return r;
  }
  function relicText(s, defOrId, lifeArg) {
    const def = findRelicDef(defOrId);
    const r = s && s.v54 && s.v54.relics;
    const item = r && r.items && r.items[def.id];
    const life = Math.max(1, Math.min(def.scenes.length, Math.floor(num(lifeArg, num(item && (item.life || item.generation), num(r && r.lifeIndex, 1))))));
    return def.scenes[life - 1];
  }
  function advanceRelicsLife(targetState, snapshot, prevHolderName, targetName) {
    if (!targetState || !snapshot) return null;
    ensureRelics(targetState);
    const tv = targetState.v54.relics;
    const nextLife = (snapshot.lifeIndex || 1) + 1;
    tv.lifeIndex = nextLife;
    tv.seeded = true;
    for (const def of RELIC_DEFS) {
      const oldItem = snapshot.items[def.id];
      if (!oldItem) continue;
      const item = clone(oldItem);
      item.history = Array.isArray(item.history) ? item.history : [];
      item.life = nextLife;
      item.generation = nextLife;
      item.holder = targetName || targetState.name || '无名氏';
      const line = relicText(targetState, def, nextLife);
      item.history.push({ kind: '传后', life: nextLife, generation: nextLife, month: monthOf(targetState), holder: item.holder, text: line });
      tv.items[def.id] = item;
      tv.chain.push({
        kind: '传后', life: nextLife, generation: nextLife, month: monthOf(targetState),
        from: prevHolderName || oldItem.holder || '前世', to: item.holder, relic: def.name,
        text: `${prevHolderName || oldItem.holder || '前世'}传予${item.holder}：${line}`
      });
    }
    tv.chain = tv.chain.slice(-140);
    if (!importing(targetState)) {
      try {
        D.pushBookEntry(targetState, {
          type: 'relic_inherit',
          title: '传家手札 · 第 ' + nextLife + ' 世传承',
          choice: '旧物随魂入新世',
          text: tv.chain.slice(-5).map(c => c.text).join('\n'),
          summary: `五件旧物传至第 ${nextLife} 世，继承链可在传家手札回看`
        });
      } catch (_) {}
    }
    return tv.chain;
  }
  function relicInherit(fromState, toState) {
    if (toState && typeof toState === 'object' && toState !== fromState) {
      const rFrom = ensureRelics(fromState);
      if (!rFrom) return { ok: false, text: '前档无手札' };
      const prevHolder = fromState.name || '前世';
      const snap = clone(rFrom);
      snap.lifeIndex = rFrom.lifeIndex || 1;
      if (toState.v54 && toState.v54.relics && !toState.v54.relics.seeded) {
        toState.v54.relics = clone(snap);
      } else {
        const tv = P(toState).relics;
        toState.v54.relics = Object.assign(clone(snap), { lifeIndex: Math.max(snap.lifeIndex, tv.lifeIndex || 1) });
      }
      const chain = advanceRelicsLife(toState, snap, prevHolder, toState.name);
      safeSave();
      return { ok: true, lifeIndex: toState.v54.relics.lifeIndex, generation: toState.v54.relics.lifeIndex, chain };
    }
    const s = fromState || state;
    const v = P(s);
    if (!v) return { ok: false, text: '尚未入世' };
    const r = ensureRelics(s);
    const snap = clone(r);
    const prevHolder = s.name || '故人';
    const name = typeof toState === 'string' && toState.trim() ? toState.trim() : (s.name || '后世');
    s.v54.relics = clone(r);
    const chain = advanceRelicsLife(s, snap, prevHolder, name);
    safeSave();
    return { ok: true, lifeIndex: s.v54.relics.lifeIndex, generation: s.v54.relics.lifeIndex, chain };
  }
  function relicGift(id, person) {
    const s = state;
    const r = ensureRelics(s);
    if (!r) return { ok: false, text: '尚未入世' };
    const def = findRelicDef(id);
    const item = r.items[id];
    if (!def || !item) return { ok: false, text: '没有这件旧物' };
    let targetName = String(person == null ? '' : person).trim().slice(0, 12);
    let targetNpc = null;
    const npcs = s.npcs || [];
    targetNpc = npcs.find(n => n && (n.id === targetName || n.storyKey === targetName || n.name === targetName)) || null;
    if (targetNpc) targetName = targetNpc.name;
    if (!targetName) return { ok: false, text: '先写下要赠予的人' };
    item.gifted = true;
    item.giftedTo = targetName;
    item.history.push({
      kind: '赠予', life: item.life, generation: item.generation, month: monthOf(s),
      holder: s.name, to: targetName,
      text: `${s.name || '你'}在第 ${item.life} 世将「${def.name}」赠予${targetName}，手札中留下一枚拓印与往来始末。`
    });
    const rec = {
      kind: '赠予', life: item.life, generation: item.generation, month: monthOf(s),
      from: s.name || '你', to: targetName, relic: def.name,
      text: `${s.name || '你'}将「${def.name}」赠予${targetName}。${targetName}收物时说起了当年${def.person}的旧事，一物又牵出一段人情。`
    };
    r.chain.push(rec);
    if (targetNpc) {
      targetNpc.favor = clamp(num(targetNpc.favor, 0) + 4, -100, 100);
      targetNpc.bio = targetNpc.bio || [];
      targetNpc.bio.push(`获赠旧物「${def.name}」（第 ${item.life} 世流转而来）`);
    }
    try {
      D.pushBookEntry(s, { type: 'relic', title: '旧物赠人 · ' + def.name, choice: '赠予 ' + targetName, text: rec.text, summary: '物证流转：' + def.name });
    } catch (_) {}
    safeSave();
    return { ok: true, text: rec.text, item, relic: def, record: rec };
  }
  function presentRelic(id, choiceIndex) {
    const s = state;
    const r = ensureRelics(s);
    if (!r) return { ok: false, text: '尚未入世' };
    const def = findRelicDef(id);
    const item = r.items[def.id];
    if (!def || !item) return { ok: false, text: '手札里没有这件旧物' };
    if (choiceIndex === undefined || choiceIndex === null) {
      const html = '<div class="modal-head"><h2>物证亮出 · ' + esc(def.name) + '</h2><button class="icon-btn" data-close="1" aria-label="返回">✕</button></div>' +
        '<div class="modal-body">' +
          '<div class="v54-card"><div class="v54-head"><b>第 ' + item.life + ' 世 · ' + esc(LIFE_FRAMES[clamp(item.life - 1, 0, 2)]) + '</b><span>关联：' + esc(def.person) + '</span></div>' +
          '<div class="v54-prose">' + esc(relicText(s, def, item.life)) + '</div></div>' +
          '<div class="v54-prose" style="margin:4px 2px 10px">此刻你身在「' + esc(locName(s.currentLoc)) + '」，四时「' + esc(seasonText(s)) + '」。亮出这件旧物，并非为了索要什么，只是让它在这一折里替你作个见证。</div>' +
          '<button type="button" class="v54-go" data-v54="presentChoice" data-id="' + esc(def.id) + '" data-choice="0">当众亮出 · 以此物证一段旧缘</button>' +
          '<button type="button" class="v54-go" data-v54="presentChoice" data-id="' + esc(def.id) + '" data-choice="1" style="background:#5d4b36;border-color:#5d4b36">私下托付 · 把来历讲给身边人听</button>' +
        '</div>' +
        '<div class="modal-foot"><button class="btn block" data-close="1">暂且收起</button></div>';
      openModal(html, false);
      return { ok: true, modal: true, id: def.id };
    }
    const ch = Number(choiceIndex) ? 1 : 0;
    const life = clamp(num(item.life || item.generation, r.lifeIndex || 1), 1, 3);
    const loc = locName(s.currentLoc);
    const seText = seasonText(s);
    const branchFrames = [
      [
        `你把鱼符般的旧物「${def.name}」轻轻搁在众人眼前，没有解释来历，只任铜色上的划痕说话。`,
        `你解开布包，把「${def.name}」放在两人之间的茶桌上，茶香混着旧物的气味慢慢散开。`
      ],
      [
        `这一世再见「${def.name}」，你当众把它举到灯下——那些旧暗纹与裂痕，连你自己都快认不全了。`,
        `灯下重逢旧物，你把「${def.name}」递给身边人摩挲，指尖停在第二世留下的磨痕上。`
      ],
      [
        `三世流转的「${def.name}」再次亮相时，周围的人只当它是件古物，唯有你知道每一道包浆的来处。`,
        `你把手札与「${def.name}」一并取出，声音很淡，像讲别人的一生：这是第三世回到我手里的旧物。`
      ]
    ];
    const branchOutro = [
      [
        `在${loc}的${seText}里，有人伸手想接，又收回了手，最后只郑重朝你点了点头。此物今日不作买卖，只作证见。`,
        `在${loc}的${seText}里，你听的人忽然红了眼眶——原来有些名字隔了一世，仍有人替你记着。`
      ],
      [
        `以${def.person}当年留下的话为引，你在${loc}的${seText}里认下了这桩旧缘，来往客人看向你时，目光里多了几分敬意。`,
        `你借着${loc}的${seText}把来龙去脉讲完，身边人沉默良久，替你把手札的折角轻轻抚平。`
      ],
      [
        `三世因果在这一折里有了落点：${loc}的${seText}仿佛仍是当年光景，只是听故事的人换了一茬又一茬。`,
        `讲到${def.person}的名字时，窗外${seText}的风正好吹过纸页。你合上这一页，决定下一世仍把它带在身边。`
      ]
    ];
    const text = relicText(s, def, life) + '\n\n' + branchFrames[life - 1][ch] + '\n\n' + branchOutro[life - 1][ch];
    const title = '物证亮出 · ' + def.name;
    item.showcases = (item.showcases || 0) + 1;
    item.history.push({ kind: '亮出', life, generation: life, month: monthOf(s), holder: s.name || '你', choiceIndex: ch, text });
    const rec = { kind: '亮出', life, generation: life, month: monthOf(s), from: s.name || '你', to: loc, relic: def.name, choiceIndex: ch, text };
    r.chain.push(rec);
    r.lastShowcase = { relicId: def.id, life, generation: life, choiceIndex: ch, month: monthOf(s), locId: s.currentLoc, text };
    try {
      D.pushBookEntry(s, { type: 'relic_show', title, choice: ch === 0 ? '当众亮出证缘' : '私下托付来历', text, summary: `第 ${life} 世于${loc}亮出旧物` });
    } catch (_) {}
    safeSave();
    return { ok: true, title, text, generation: life, life, choiceIndex: ch, relic: def, item };
  }

  let relicSnapshot = null;
  K.on('beforeLifecycle', function (ctx) {
    if (!ctx || ctx.kind !== 'reincarnateV4' || !ctx.oldState) return;
    const r = ensureRelics(ctx.oldState);
    if (r) {
      relicSnapshot = clone(r);
      relicSnapshot.lastHolderName = ctx.oldState.name || '前世';
    }
  });
  K.on('afterLifecycle', function (ctx, result) {
    if (!ctx || ctx.kind !== 'reincarnateV4' || !relicSnapshot) return;
    const newS = state;
    if (!newS || !newS.created) return;
    const targetName = newS.name;
    newS.v54 = newS.v54 || {};
    newS.v54.relics = clone(relicSnapshot);
    advanceRelicsLife(newS, relicSnapshot, relicSnapshot.lastHolderName, targetName);
    relicSnapshot = null;
    safeSave();
  });

  const COMPANION_DEFS = {
    lin: { name: '林晚照', role: '剑修助斩', glyph: '剑', unlockFavor: 20, coef: 0.38, comboCoef: 0.85,
      passive: '剑意共鸣：你的剑招伤害 +12%',
      active: '合击 · 青灯剑影：凌厉剑气重创敌手并叠加破防',
      passiveLog: '林晚照剑穗上的琉璃灯微晃，剑意与你的呼吸合在一处（攻击伤害 +12%）。' },
    zhou: { name: '周青囊', role: '丹师护盾', glyph: '丹', unlockFavor: 20, coef: 0.12, comboCoef: 0.2,
      passive: '护炉丹罩：每回合减伤 15%，丹雾小护盾护身',
      active: '合击 · 青囊护丹：为你疗愈气血并立起护体丹罩',
      passiveLog: '周青囊指尖弹出一粒丹砂化雾，在周身凝成薄薄丹罩（受伤 -15%）。' },
    han: { name: '韩铁山', role: '镖师破阵', glyph: '镖', unlockFavor: 20, coef: 0.32, comboCoef: 0.72,
      passive: '横练护道：受伤 -8%，出手替你震松敌方护甲',
      active: '合击 · 镇远裂山锤：重锤震裂外甲，大幅削弱敌方防御',
      passiveLog: '韩铁山横刀立马般站在你侧前半步，横练架势稳稳护住侧翼（受伤 -8%）。' },
    fox: { name: '阿白', role: '灵宠扰敌', glyph: '狐', unlockFavor: 20, coef: 0.26, comboCoef: 0.62,
      passive: '白狐扰影：敌方蓄势时被狐火惊扰，大概率打断蓄势',
      active: '合击 · 狐影撕咬：灵巧突袭伤及要害，并替你回复灵力',
      passiveLog: '阿白化作一道白影绕敌游走，爪尖狐火明灭，专挑对方换气时捣乱。' },
    blind: { name: '陈半瞎', role: '卜命卸煞', glyph: '卦', unlockFavor: 20, coef: 0.18, comboCoef: 0.48,
      passive: '半瞎卸煞：卦象卸去杀气，受伤 -10%',
      active: '合击 · 卜命一卦：点破破招窗口，削去敌方护盾并涨破防',
      passiveLog: '陈半瞎眯眼掐了半句卦辞，笑说替你卸去了三分煞气（受伤 -10%）。' },
    kid: { name: '小石头', role: '弟子护主', glyph: '徒', unlockFavor: 20, coef: 0.2, comboCoef: 0.5,
      passive: '小石头递药：每隔一回合悄悄递来伤药，替你回复气血',
      active: '合击 · 师徒并肩：小石头壮着胆子补上一剑，并为你包扎伤口',
      passiveLog: '小石头攥紧木剑守在你身侧，小声说：「师父，我帮你看着后面！」' }
  };
  const COMPANION_ORDER = ['lin', 'zhou', 'han', 'fox', 'blind', 'kid'];
  function companionLogEntry(v, key, favor) {
    if (!v.companions.log[key]) {
      v.companions.log[key] = { joinedAt: 0, battles: 0, contributions: 0, totalDmg: 0, healTotal: 0, bondChanges: [] };
    }
    const l = v.companions.log[key];
    if (!l.bondChanges) l.bondChanges = [];
    if (l.contributions === undefined) l.contributions = 0;
    if (l.totalDmg === undefined) l.totalDmg = 0;
    if (l.favorStart === undefined && favor !== undefined) l.favorStart = favor;
    return l;
  }
  function findCompanionNpc(s, key) {
    return (s.npcs || []).find(n => n && (n.storyKey === key || n.id === 'npc_story_' + key)) || null;
  }
  function ensureCompanions(s) {
    s = s || state;
    if (!s || !s.npcs) return null;
    normalizeNpcArrays(s);
    const presets = D.STORY_NPC_PRESETS || {};
    for (const key of COMPANION_ORDER) {
      let npc = findCompanionNpc(s, key);
      if (!npc && s === state && typeof D.ensureStoryNpc === 'function') {
        try { npc = D.ensureStoryNpc(key); } catch (_) {}
      }
      if (!npc) {
        const p = presets[key] || { name: COMPANION_DEFS[key].name };
        npc = {
          id: 'npc_story_' + key, storyKey: key, name: p.name || COMPANION_DEFS[key].name,
          gender: p.gender || '男', personality: p.personality || '温和',
          likes: p.likes || ['清茶'], faction: p.faction || 'wanderer',
          location: s.currentLoc || 'qingshi', realmIdx: p.realmIdx || 0, layer: p.layer || 1,
          ageMonths: (p.ageYears || 20) * 12, favor: p.favor !== undefined ? Math.max(20, p.favor) : 20,
          hpState: '安好', alive: true, status: '活跃', bio: p.bio ? [p.bio] : [],
          memories: [{ month: monthOf(s), text: '与君相逢于江湖' }], bonds: [], grudges: []
        };
        s.npcs.push(npc);
      }
      if (npc.alive === undefined) npc.alive = true;
      if (npc.favor === undefined) npc.favor = 20;
    }
    const v = P(s);
    if (v && !v.companions.seeded) {
      v.companions.seeded = true;
      const active = [];
      for (const key of COMPANION_ORDER) {
        const npc = findCompanionNpc(s, key);
        companionLogEntry(v, key, npc && npc.favor);
        if (npc && npc.alive !== false && num(npc.favor, 0) >= COMPANION_DEFS[key].unlockFavor && active.length < 4) active.push(key);
      }
      v.companions.active = active;
    } else if (v) {
      for (const key of COMPANION_ORDER) {
        const npc = findCompanionNpc(s, key);
        companionLogEntry(v, key, npc && npc.favor);
      }
    }
    return v && v.companions;
  }
  function companionList(s) {
    s = s || state;
    const out = [];
    for (const key of COMPANION_ORDER) {
      const npc = findCompanionNpc(s, key);
      if (!npc || npc.alive === false) continue;
      const favor = num(npc.favor, 0);
      if (favor >= COMPANION_DEFS[key].unlockFavor) out.push({ key, npc, def: COMPANION_DEFS[key], favor });
    }
    return out;
  }
  function activeCompanions(s) {
    s = s || state;
    const v = s && s.v54;
    if (!v || !v.companions) return [];
    const active = v.companions.active || [];
    return companionList(s).filter(c => active.indexOf(c.key) >= 0).slice(0, 4);
  }
  function toggleCompanion(key) {
    const s = state;
    const v = P(s);
    if (!v) return { ok: false, text: '尚未入世' };
    ensureCompanions(s);
    const idx = v.companions.active.indexOf(key);
    const def = COMPANION_DEFS[key];
    if (!def) return { ok: false, text: '无此人' };
    if (idx >= 0) {
      v.companions.active.splice(idx, 1);
      safeSave();
      return { ok: true, text: def.name + '暂且留在后方照应。' };
    }
    const c = companionList(s).find(x => x.key === key);
    if (!c) return { ok: false, text: '这位故人尚未与你结下足够羁绊（需好感 20）' };
    if (v.companions.active.length >= 4) return { ok: false, text: '同行最多 4 位，先请一位暂歇再换人' };
    v.companions.active.push(key);
    safeSave();
    return { ok: true, text: c.def.name + '与你并肩上场：' + c.def.role + '。' };
  }

  function dealCompanionDmg(f, dmg) {
    const amount = Math.max(1, Math.round(dmg));
    if (f.__v5Enhanced && window.V5Plus && typeof window.V5Plus.dealBossDamage === 'function') {
      window.V5Plus.dealBossDamage(f, amount, 'other');
    } else {
      f.hp = Math.max(0, f.hp - amount);
    }
    f.v54CompanionDmg = (f.v54CompanionDmg || 0) + amount;
    return amount;
  }
  function pushFightLine(f, line) {
    f.log = f.log || [];
    f.companionLog = f.companionLog || [];
    f.log.push(line);
    f.companionLog.push(line);
  }
  function recordCompanionStat(v, key, dmg, heal) {
    const l = companionLogEntry(v, key);
    l.contributions = (l.contributions || 0) + 1;
    if (dmg) l.totalDmg = (l.totalDmg || 0) + dmg;
    if (heal) l.healTotal = (l.healTotal || 0) + heal;
  }
  function initFightCompanions(f, actives) {
    if (!f || f.v54CompInit) return;
    f.v54CompInit = true;
    f.v54Companions = actives.map(c => ({ key: c.key, name: c.def.name, role: c.def.role, favor: c.favor }));
    f.companions = f.v54Companions.map(c => ({ key: c.key, name: c.name, role: c.role, favor: c.favor }));
    f.companionLog = f.companionLog || [];
    f.companionStats = f.companionStats || {};
    f.v54Round = 0;
    f.v54CompanionDmg = 0;
    f.v54BondSettled = false;
    const v = P(state);
    for (const c of actives) {
      f.companionStats[c.key] = { name: c.def.name, actions: 0, dmg: 0, heal: 0, passive: 0 };
      pushFightLine(f, '【被动 · ' + c.def.name + '】' + c.def.passiveLog);
      if (v) recordCompanionStat(v, c.key, 0, 0);
    }
  }
  function applyPassives(f) {
    f.v54DmgMul = 1;
    f.v54GuardMul = 1;
    const st = stats();
    for (const c of f.v54Companions || []) {
      const cs = f.companionStats && f.companionStats[c.key];
      if (cs) cs.passive++;
      if (c.key === 'lin') f.v54DmgMul *= 1.12;
      if (c.key === 'zhou') {
        f.v54GuardMul *= 0.85;
        f.shield = Math.max(f.shield || 0, 0.15);
      }
      if (c.key === 'han') {
        f.v54GuardMul *= 0.92;
        f.def = Math.max(0, num(f.def, 0) - 1);
      }
      if (c.key === 'blind') f.v54GuardMul *= 0.9;
      if (c.key === 'fox' && (f.charging || (f.intent && f.intent.move === 'heavy'))) {
        f.charging = false;
        if (cs) cs.actions++;
        pushFightLine(f, '【被动触发 · 阿白】狐火忽地窜上对方腕脉，硬生生惊散了它的蓄势猛击！');
      }
      if (c.key === 'kid' && f.v54Round % 2 === 0) {
        const heal = Math.min(st.maxHp - state.hp, Math.max(3, Math.round(st.maxHp * 0.04)));
        if (heal > 0) {
          state.hp += heal;
          if (cs) { cs.heal = (cs.heal || 0) + heal; cs.actions++; }
          const v = P(state);
          if (v) recordCompanionStat(v, 'kid', 0, heal);
          pushFightLine(f, '【被动触发 · 小石头】小石头趁隙把一包伤药塞进你掌心，你气血回复 ' + heal + ' 点。');
        }
      }
    }
  }
  function applyCompanionsTurn(f, isCombo) {
    const st = stats();
    const v = P(state);
    const mult = f.v54DmgMul || 1;
    for (const c of f.v54Companions || []) {
      if (f.hp <= 0) break;
      const def = COMPANION_DEFS[c.key];
      if (!def) continue;
      const cs = f.companionStats && f.companionStats[c.key];
      let dmg = 0, heal = 0, detail = '';
      if (!isCombo) {
        dmg = Math.max(3, Math.round(st.atk * def.coef * mult));
        if (c.key === 'lin') detail = `${c.name}剑光如练，贴着你的刃口递出一剑，协助斩出 ${dmg} 点伤害。`;
        if (c.key === 'zhou') {
          heal = Math.min(st.maxHp - state.hp, Math.max(4, Math.round(st.maxHp * 0.04)));
          if (heal > 0) state.hp += heal;
          f.shield = Math.max(f.shield || 0, 0.18);
          detail = `${c.name}以药雾护住你的心脉，为你回气 ${heal} 点并递出一记丹火，造成 ${dmg} 点伤害。`;
        }
        if (c.key === 'han') {
          f.def = Math.max(0, num(f.def, 0) - 2);
          detail = `${c.name}抡刀直砸对方肩甲，削去一层皮甲（敌防 -2）并造成 ${dmg} 点伤害。`;
        }
        if (c.key === 'fox') {
          state.mp = Math.min(st.maxMp, num(state.mp, 0) + Math.max(2, Math.round(st.maxMp * 0.03)));
          detail = `${c.name}化作白影掠过敌侧，狐火炸开溅出 ${dmg} 点伤害，顺带替你夺回一口灵力。`;
        }
        if (c.key === 'blind') {
          if (f.bossShield) f.bossShield = Math.max(0, f.bossShield - Math.round(f.maxHp * 0.02));
          detail = `${c.name}拐杖轻点地面，恰好敲在对方换气节点上，卸去其两分力道并震出 ${dmg} 点伤害。`;
        }
        if (c.key === 'kid') {
          heal = Math.min(st.maxHp - state.hp, Math.max(2, Math.round(st.maxHp * 0.015)));
          if (heal > 0) state.hp += heal;
          detail = `${c.name}紧握木剑刺中对方膝弯外侧，贡献 ${dmg} 点伤害，还回头替你掸去肩上尘土（气血 +${heal}）。`;
        }
      } else {
        dmg = Math.max(8, Math.round(st.atk * def.comboCoef * mult));
        if (c.key === 'lin') {
          f.breakMeter = Math.min(4, (f.breakMeter || 0) + 1);
          detail = `${c.name}剑穗琉璃灯骤然大亮，一道青白剑气贯穿战局，斩出 ${dmg} 点伤害并添一格破防！`;
        }
        if (c.key === 'zhou') {
          heal = Math.min(st.maxHp - state.hp, Math.max(12, Math.round(st.maxHp * 0.12)));
          state.hp += heal;
          f.shield = Math.max(f.shield || 0, 0.35);
          detail = `${c.name}洒出三枚护心丹化开暖雾，你回复气血 ${heal} 点、护体灵盾升至 35%，丹火余波伤敌 ${dmg} 点。`;
        }
        if (c.key === 'han') {
          f.def = Math.max(0, Math.round(num(f.def, 0) * 0.82) - 3);
          detail = `${c.name}暴喝一声抡锤裂地，「镇远裂山锤」砸碎对方外甲（防御削至 ${f.def}）并轰出 ${dmg} 点伤害！`;
        }
        if (c.key === 'fox') {
          const mpBack = Math.round(st.maxMp * 0.1);
          state.mp = Math.min(st.maxMp, num(state.mp, 0) + mpBack);
          detail = `${c.name}九道狐火残影齐扑对方双目，撕咬出 ${dmg} 点伤害，狐灵反哺让你灵力 +${mpBack}！`;
        }
        if (c.key === 'blind') {
          f.charging = false;
          f.breakMeter = Math.min(4, (f.breakMeter || 0) + 2);
          f.def = Math.max(0, num(f.def, 0) - 3);
          detail = `${c.name}铜钱脱手落入对方气海方位，「卜命一卦」点破破招窗口（破防 +2、敌防 -3），咒力震伤 ${dmg} 点！`;
        }
        if (c.key === 'kid') {
          heal = Math.min(st.maxHp - state.hp, Math.max(10, Math.round(st.maxHp * 0.09)));
          state.hp += heal;
          detail = `${c.name}红着眼喊了声「不许欺负我师父」，扑上去木剑连刺（${dmg} 点伤害）并替你包扎（气血 +${heal}）！`;
        }
      }
      if (dmg > 0) dealCompanionDmg(f, dmg);
      if (cs) {
        cs.actions++;
        cs.dmg += dmg;
        cs.heal += heal;
      }
      if (v) recordCompanionStat(v, c.key, dmg, heal);
      pushFightLine(f, (isCombo ? '【合击 · ' : '【同行 · ') + c.name + (isCombo ? '】' : '】') + detail);
    }
  }
  function finishCompanionWin(f) {
    f.hp = Math.max(0, f.hp);
    if (f.__v5Enhanced && window.V5Plus && typeof window.V5Plus.finishHuntWin === 'function') {
      const r = window.V5Plus.finishHuntWin(f);
      return r || { ok: true, over: f.over || 'win' };
    }
    f.hp = 1;
    const r = S.huntMoveRaw('strike');
    return r || { ok: true, over: f.over || 'win' };
  }
  function runEngineStrike(f) {
    if (f.__v5Enhanced && window.V5Plus && typeof window.V5Plus.v5HuntMove === 'function') return window.V5Plus.v5HuntMove('strike');
    return S.huntMoveRaw('strike');
  }
  function beforeHuntMove(move, fight) {
    const f = fight || window.__v4Fight;
    if (!f) return move === 'companion' ? { handled: true, result: { ok: false, text: '当前不在战斗中' } } : undefined;
    if (f.over) {
      settleCompanions(f);
      return { handled: true, result: { ok: false, over: f.over } };
    }
    if (!f.v54CompInit) {
      const actives = activeCompanions(state);
      if (actives.length) initFightCompanions(f, actives);
    }
    const hasComp = f.v54Companions && f.v54Companions.length;
    if (!hasComp) {
      if (move === 'companion') return { handled: true, result: { ok: false, text: '尚未邀同行故人上场' } };
      return undefined;
    }
    f.v54Round = (f.v54Round || 0) + 1;
    applyPassives(f);
    if (move === 'companion') {
      applyCompanionsTurn(f, true);
      const res = f.hp <= 0 ? finishCompanionWin(f) : runEngineStrike(f);
      if (f.over) settleCompanions(f);
      return { handled: true, result: res || { ok: true, over: f.over } };
    }
    applyCompanionsTurn(f, false);
    if (f.hp <= 0) {
      const res = finishCompanionWin(f);
      if (f.over) settleCompanions(f);
      return { handled: true, result: res || { ok: true, over: 'win' } };
    }
    return undefined;
  }
  function settleCompanions(f) {
    if (!f || f.v54BondSettled) return f && f.v54BondResult;
    const snapshot = f.v54Companions || (f.companions ? f.companions.map(c => ({ key: c.key, name: c.name })) : []);
    if (!snapshot.length) return null;
    f.v54BondSettled = true;
    const outcome = f.over || 'ongoing';
    const delta = outcome === 'win' ? 3 : outcome === 'retreat' ? -1 : 2;
    const outcomeLabel = outcome === 'win' ? '并肩取胜' : outcome === 'retreat' ? '同你一道收手撤身' : '与你共经一场恶战';
    const changes = [];
    const v = P(state);
    for (const c of snapshot) {
      const npc = findCompanionNpc(state, c.key);
      const before = npc ? num(npc.favor, 0) : num(c.favor, 0);
      const after = clamp(before + delta, -100, 100);
      if (npc) {
        npc.favor = after;
        npc.memories = npc.memories || [];
        npc.memories.push({ month: monthOf(state), text: `${locName(state.currentLoc)}外一战，${outcomeLabel}（好感 ${before} → ${after}）` });
      }
      const line = `【战后羁绊 · ${c.name || COMPANION_DEFS[c.key]?.name || c.key}】${outcomeLabel}，好感 ${before} → ${after}（${delta > 0 ? '+' : ''}${delta}）。`;
      pushFightLine(f, line);
      if (v) {
        const l = companionLogEntry(v, c.key, before);
        l.battles = (l.battles || 0) + 1;
        l.bondChanges.push({ month: monthOf(state), enemy: f.name, outcome, delta, before, after });
        if (npc && npc.favor >= 60 && !l.vengeance) {
          l.vengeance = true;
          const vText = `那日你在${locName(state.currentLoc)}外与${f.name}相斗，${npc.name}始终半步不退地护在你身前。事后TA拔剑在石上刻下一道痕：「往后谁敢伤你，先过我这关。」从此护短之约已成，纵是刀山火海TA也会替你讨回公道。`;
          l.vengeanceScene = { title: '护短之约 · ' + npc.name, text: vText, at: monthOf(state) };
          npc.bio = npc.bio || [];
          npc.bio.push('护短之约：' + npc.name + '誓死护你周全');
          pushFightLine(f, '【护短之约 · ' + npc.name + '】' + npc.name + '当众立誓护你，专属护短折已开启。');
          try {
            D.pushBookEntry(state, { type: 'companion', title: '护短之约 · ' + npc.name, choice: '关系至深处，自有护短复仇', text: vText, summary: npc.name + '解锁护短复仇之约（好感 ' + npc.favor + '）' });
          } catch (_) {}
        }
      }
      changes.push({ key: c.key, name: c.name || (npc && npc.name), before, after, delta });
    }
    f.v54BondResult = { outcome, changes, companionLog: (f.companionLog || []).slice() };
    safeSave();
    return f.v54BondResult;
  }

  function scoutEnemy(fightOrNull) {
    const f = (fightOrNull && typeof fightOrNull.hp === 'number') ? fightOrNull : window.__v4Fight;
    const v = P(state);
    if (!f || !v) return null;
    const stonesBefore = state.stones;
    try { S.spendMonths(0.5, '战前侦查', { skipCheck: true }); } catch (_) {}
    state.stones = stonesBefore;
    const m = monthOf(state);
    const elements = ['木', '火', '金', '水', '土'];
    const resist = elements[Math.floor(hash01(state, 'scout:' + f.name) * elements.length) % elements.length];
    const windowTurn = Math.max(1, (num(f.turn, 0) || 1) + (f.charging ? 0 : 1));
    const winText = f.phaseWindow && f.phaseWindow.turnsLeft
      ? '当前正处于破招窗口，剩余 ' + f.phaseWindow.turnsLeft + ' 回合'
      : '预计第 ' + windowTurn + ' 回合前后出现破招窗口（敌方换气蓄势时可打断破盾）';
    const drop = f.boss ? '灵石、妖丹×2、玄铁×2、紫晶髓×2与本源精血' : '灵石、妖丹×2、玄铁×2' + (f.essencePool ? '及骨文精元' : '');
    const intent = f.intent ? (f.intent.name || f.intent.label || f.intent.desc || f.intent.move || '试探来袭') : (f.charging ? '蓄势猛击即将爆发' : '试探来袭');
    const hp = Math.max(0, Math.ceil(num(f.hp, 0)));
    const info = {
      enemy: f.name || '未知强敌', at: m, cost: 0.5, costMonths: 0.5,
      resist, resistText: '畏' + resist + '系', window: winText, windowTurn,
      drop, intent: String(intent), hp, maxHp: Math.ceil(num(f.maxHp, f.hp)), atk: num(f.atk, 1), def: num(f.def, 0),
      note: `探得【${f.name}】气血 ${hp}/${Math.ceil(num(f.maxHp, f.hp))}、攻 ${num(f.atk, 1)}、防 ${num(f.def, 0)}；抗性：畏${resist}系；${winText}；掉落线索：${drop}；敌方下一步意图：${intent}。`
    };
    v.scout[f.name] = info;
    f.scouted = info;
    pushFightLine(f, '【侦查】' + info.note);
    safeSave();
    return info;
  }
  function retreatBattle(fightOrNull) {
    const f = (fightOrNull && typeof fightOrNull.hp === 'number') ? fightOrNull : window.__v4Fight;
    const v = P(state);
    if (!v || !f || f.over) return { ok: false, text: '此刻无法收手撤身' };
    const s = state;
    const v34 = S.ensureV34(s);
    const st = stats();
    const oldHp = s.hp;
    const loss = Math.max(8, Math.round(st.maxHp * (0.14 + Math.random() * 0.08)));
    s.hp = Math.max(1, oldHp - loss);
    const hurt = oldHp - s.hp;
    f.over = 'retreat';
    s.standing = s.standing || {};
    s.standing.wanderer = clamp(num(s.standing.wanderer, 0) - 5, -100, 100);
    if (typeof s.reputation === 'number') s.reputation -= 5;
    else if (s.reputation && typeof s.reputation === 'object') {
      s.reputation.merchant = num(s.reputation.merchant, 0) - 5;
      s.reputation.good = num(s.reputation.good, 0) - 5;
    }
    v34.injuries = Math.min(12, num(v34.injuries, 0) + 1);
    v.retreat.count += 1;
    v.retreat.last = monthOf(s);
    const wid = 'w_ret_' + v.retreat.count + '_' + v.retreat.last;
    const scar = {
      id: 'scar_' + v.retreat.count + '_' + v.retreat.last,
      name: '撤身旧创 · ' + (f.name || '强敌'),
      at: monthOf(s), wound: hurt, hpLoss: loss, rep: -5,
      text: `你从${f.name}爪下收手撤身，护住了一条性命，却震伤经脉（气血损失 ${hurt}，留下 1 重经脉伤），江湖与市井也传开了几分「临阵收手」的议论（声望 -5）。`
    };
    v.retreat.scars.push(scar);
    if (v.retreat.scars.length > 24) v.retreat.scars.shift();
    if (window.V5Plus && typeof window.V5Plus.ensureP === 'function') {
      const p = window.V5Plus.ensureP(s);
      p.combat = p.combat || {};
      p.combat.wounds = Array.isArray(p.combat.wounds) ? p.combat.wounds : [];
      p.combat.wounds.push({
        id: wid, type: 'meridian', severity: 1, name: '撤身旧创',
        desc: '撤身遁走时强逆真气震伤手厥阴经，阴雨天隐隐作痛，闭关吐纳亦受影响。',
        lifePenaltyMonths: 0, at: monthOf(s), source: (f.name || '强敌') + ' · 收手撤身'
      });
    }
    const stonesBefore = s.stones;
    try { S.spendMonths(1, '带伤撤身', { skipCheck: true }); } catch (_) {}
    s.stones = stonesBefore;
    pushFightLine(f, '【收手撤身】你借烟尘遁符抽身而退，未曾恋战。' + scar.text);
    try {
      D.pushBookEntry(s, { type: 'retreat', title: '收手 · 撤身保命', choice: '从' + f.name + '手下撤退', text: scar.text, summary: '气血 -' + hurt + '，声望 -5，留经脉道伤' });
    } catch (_) {}
    settleCompanions(f);
    const sceneId = 'gen_v54_retreat_' + v.retreat.count + '_' + monthOf(s);
    const enemyName = f.name || '那强敌';
    const gen = {
      id: sceneId, title: '撤身之后 · 旧创与风声', tag: '收手余波',
      text: `你扶着山道旁的青石喘息，身后已听不到${enemyName}的追声。刚才收手那一瞬并不光彩，却让你活了下来。\n\n只是胸口那阵闷痛提醒着你：强行逆气撤身，经脉里已留下了一道旧创；渡口茶棚里，也有人把你的退让说成了笑话。`,
      choices: [
        { label: '寻一处清净药庐，老老实实养这道经脉伤', sub: '疗伤 · 耗时 1 月 · 气血回升、心魔稍减', months: 1,
          run() {
            s.hp = Math.min(st.maxHp, s.hp + Math.round(st.maxHp * 0.12));
            s.heartDemon = Math.max(0, num(s.heartDemon, 0) - 3);
            return { text: '你关了药庐的门，用药汤慢慢温养经脉。气血虽只回来一截，心里的那口郁气却散了不少。', gains: ['养伤回气', '心魔 -3'] };
          }, next: null },
        { label: '不去争辩风声，把撤身时的破绽拆开重练', sub: '复盘 · 耗时 1 月 · 悟性与洞察小进', months: 1,
          run() {
            v34.insight = Math.min(60, num(v34.insight, 0) + 2);
            return { text: '你把与' + enemyName + '交手的每一招在沙地上画了一遍又一遍。活下来不丢人，下一次要知道从哪里赢回来。', gains: ['悟性 +2'] };
          }, next: null },
        { label: '带伤上路，先回城里安顿再说', sub: '赶路 · 耗时 0.5 月 · 不做额外停留', months: 0.5,
          run() {
            return { text: '你把衣襟拢紧遮住伤口，趁天色未晚进了城。门关上的那一刻，紧绷了半日的肩背终于松了下来。', gains: [] };
          }, next: null }
      ]
    };
    try { D.materializeGeneralScene(gen); } catch (_) {}
    if (!window.__v53SimSilent) {
      try { closeModal(); } catch (_) {}
      try { renderGame(); } catch (_) {}
    } else {
      safeSave();
    }
    safeSave();
    return { ok: true, scar, hurt, hp: s.hp, sceneId, scene: gen };
  }

  const TABS = [
    ['calendar', '四时历法'], ['atlas', '山河舆图'], ['rumors', '江湖传闻'], ['npc', '故人年表'],
    ['leisure', '留白日'], ['relics', '传家手札'], ['companions', '同行羁绊']
  ];
  const ATLAS_IDS = ['xuanbing', 'xingxu', 'leiyin', 'taiyi', 'zhulin', 'tianshu', 'huangsha', 'luojing', 'qingshi', 'tinglan', 'yaoting', 'huangquan'];
  const labelOffsets = [[0, -13], [0, 23], [-12, -15], [12, 25], [-12, 25], [12, -15], [0, -24], [0, 33]];
  const routeOffsets = [[0, -5], [0, 12], [0, -16], [0, 22], [-18, -7], [18, -7], [-18, 10], [18, 10], [0, -28], [0, 30], [-30, 0], [30, 0]];
  function boxesOverlap(a, b, pad) {
    return !(a.x2 + pad < b.x1 || b.x2 + pad < a.x1 || a.y2 + pad < b.y1 || b.y2 + pad < a.y1);
  }
  function placeLabel(cx, cy, w, h, placed) {
    return placeLabelWithOffsets(cx, cy, w, h, placed, labelOffsets);
  }
  function placeRouteLabel(cx, cy, w, h, placed) {
    return placeLabelWithOffsets(cx, cy, w, h, placed, routeOffsets);
  }
  function placeLabelWithOffsets(cx, cy, w, h, placed, offsets) {
    let chosen = null;
    for (const off of offsets) {
      const x = cx + off[0];
      const y = cy + off[1];
      const box = { x1: x - w / 2, x2: x + w / 2, y1: y - h + 2, y2: y + 2 };
      if (box.x1 < 5 || box.x2 > 355 || box.y1 < 6 || box.y2 > 216) continue;
      if (!placed.some(p => boxesOverlap(box, p, 1.5))) {
        chosen = { x, y, box };
        break;
      }
    }
    if (!chosen) {
      const x = clamp(cx, 34, 326);
      const y = cy - 14;
      chosen = { x, y, box: { x1: x - w / 2, x2: x + w / 2, y1: y - h + 2, y2: y + 2 } };
    }
    placed.push(chosen.box);
    return chosen;
  }
  function travelEstimate(s, fromId, toId) {
    s = s || state;
    if (!s || !V3.routeInfo) return 1;
    const from = fromId || s.currentLoc;
    if (!toId || from === toId) return 0;
    let base = 2;
    try {
      const r = V3.routeInfo(from, toId, s);
      if (r && r.months) base = num(r.months, 2);
    } catch (_) {}
    const mul = window.V57Fate && V57Fate.travelMul ? V57Fate.travelMul(s) : 1;
    return Math.max(1, Math.round(base * weatherMods(s, 'travel') * mul));
  }
  function routeQuote(s, fromId, toId) {
    const goods = S.TRADE_GOODS || [];
    let best = null;
    for (const g of goods) {
      const qHere = S.marketQuote(g.id, fromId);
      const qThere = S.marketQuote(g.id, toId);
      const profit = qThere.sell - qHere.buy;
      if (!best || profit > best.profit) best = { good: g, buyPrice: qHere.buy, sellPrice: qThere.sell, profit, scarce: qThere.scarce, originLow: qThere.originLow };
    }
    return best || { good: { id: 'herb', name: '灵药' }, buyPrice: 0, sellPrice: 0, profit: 0, scarce: false, originLow: false };
  }
  function atlasCities(s) {
    s = s || state;
    const all = locations();
    const picked = [];
    const curLoc = (V3.getLoc && V3.getLoc(s.currentLoc)) || all.find(x => x.id === s.currentLoc);
    if (curLoc) picked.push(curLoc);
    for (const id of ATLAS_IDS) {
      if (picked.length >= 12) break;
      const l = all.find(x => x.id === id);
      if (l && !picked.some(p => p.id === l.id)) picked.push(l);
    }
    if (picked.length < 10) {
      for (const l of all) {
        if (picked.length >= 12) break;
        if (l.x != null && l.y != null && !picked.some(p => p.id === l.id)) picked.push(l);
      }
    }
    return picked;
  }
  function renderAtlasHtml(s) {
    const v = P(s);
    const curId = s.currentLoc;
    const cities = atlasCities(s);
    const coords = {};
    for (const c of cities) {
      coords[c.id] = { x: Math.round(20 + num(c.x, 50) * 3.4), y: Math.round(22 + num(c.y, 50) * 2.1) };
    }
    if (!coords[curId]) coords[curId] = { x: 180, y: 112 };
    const placed = [
      { x1: 4, y1: 4, x2: 112, y2: 23 },
      { x1: 4, y1: 205, x2: 300, y2: 221 }
    ];
    for (const c of cities) {
      const p = coords[c.id];
      placed.push({ x1: p.x - 10, y1: p.y - 10, x2: p.x + 10, y2: p.y + 10 });
    }
    const cityLabels = {};
    for (const c of cities) {
      const p = coords[c.id];
      const text = c.id === curId ? ('你在此 · ' + c.name.slice(0, 4)) : c.name;
      cityLabels[c.id] = { text, pos: placeLabel(p.x, p.y, text.length * 9.5 + 4, 12, placed) };
    }
    let bestRoute = null;
    const routeLines = [];
    const routeLabels = [];
    const cityNodes = [];
    const curP = coords[curId];
    const labelCandidates = [0.32, 0.44, 0.56, 0.68, 0.24, 0.76, 0.38, 0.62];
    const routeBoxes = [];
    for (const c of cities) {
      const p = coords[c.id];
      const isCur = c.id === curId;
      const rq = isCur ? null : routeQuote(s, curId, c.id);
      const months = isCur ? 0 : travelEstimate(s, curId, c.id);
      const goodsHere = (S.TRADE_GOODS || []).map(g => S.marketQuote(g.id, c.id));
      const hasOrigin = isCur ? false : goodsHere.some(q => q.originLow);
      const hasScarce = goodsHere.some(q => q.scarce);
      const profit = rq ? rq.profit : 0;
      if (!isCur && (!bestRoute || profit > bestRoute.profit)) bestRoute = { loc: c, profit, months, good: rq.good };
      if (!isCur) {
        routeLines.push(`<line x1="${curP.x}" y1="${curP.y}" x2="${p.x}" y2="${p.y}" class="v54-route" />`);
        const label = '净' + (profit > 0 ? '+' : '') + String(profit) + '·' + String(months) + '月';
        const lw = label.length * 7.2 + 4;
        const dx = p.x - curP.x, dy = p.y - curP.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist, ny = dx / dist;
        const side = dy >= 0 ? -1 : 1;
        let lp = null;
        for (const t of labelCandidates) {
          for (const off of [7, -7, 13, -13]) {
            const x = clamp(curP.x + dx * t + nx * side * off, 5 + lw / 2, 355 - lw / 2);
            const y = clamp(curP.y + dy * t + ny * side * off, 30, 202);
            const box = { x1: x - lw / 2, x2: x + lw / 2, y1: y - 9, y2: y + 2 };
            if (placed.some(q => boxesOverlap(box, q, 1)) || routeBoxes.some(q => boxesOverlap(box, q, 1))) continue;
            lp = { x, y, box };
            break;
          }
          if (lp) break;
        }
        if (!lp) {
          const x = clamp(curP.x + dx * 0.56, 5 + lw / 2, 355 - lw / 2);
          const y = clamp(curP.y + dy * 0.56 + side * 9, 30, 202);
          lp = { x, y, box: { x1: x - lw / 2, x2: x + lw / 2, y1: y - 9, y2: y + 2 } };
        }
        routeBoxes.push(lp.box);
        routeLabels.push(`<text x="${lp.x.toFixed(1)}" y="${lp.y.toFixed(1)}" text-anchor="middle" class="v54-route-label">${esc(label)}</text>`);
      }
      cityNodes.push(`<g class="v54-city ${isCur ? 'cur' : ''}" data-v54="atlasGo" data-loc="${esc(c.id)}" data-profit="${profit}" data-months="${months}" data-good="${rq ? esc(rq.good.id) : ''}" data-buy="${rq ? rq.buyPrice : 0}" data-sell="${rq ? rq.sellPrice : 0}" data-origin="${hasOrigin ? 1 : 0}" data-scarce="${hasScarce ? 1 : 0}" tabindex="0" role="button" aria-label="${esc(c.name)}">` +
        `<title>${esc(c.name)}｜${isCur ? '你当前所在' : `点城直接出发：预估净利 ${profit > 0 ? '+' : ''}${profit} 灵石（${esc(rq.good.name)}），耗时寿元约 ${months} 月`}${hasOrigin ? '｜产地低价' : ''}${hasScarce ? '｜当地紧缺' : ''}</title>` +
        (hasOrigin ? `<circle cx="${p.x}" cy="${p.y}" r="8.5" class="v54-origin-ring" />` : '') +
        (isCur ? `<circle cx="${p.x}" cy="${p.y}" r="11" class="v54-you-ring" />` : '') +
        `<circle cx="${p.x}" cy="${p.y}" r="${isCur ? 6.5 : 5}" class="v54-node ${hasScarce ? 'scarce' : ''}" />` +
        (hasOrigin ? `<text x="${p.x + 9}" y="${p.y - 6}" class="v54-origin-badge">产</text>` : '') +
        (hasScarce ? `<circle cx="${p.x - 7}" cy="${p.y - 5}" r="2.6" class="v54-scarce-dot" />` : '') +
        `<circle cx="${p.x}" cy="${p.y}" r="13" fill="transparent" />` +
        `<text x="${cityLabels[c.id].pos.x.toFixed(1)}" y="${cityLabels[c.id].pos.y.toFixed(1)}" text-anchor="middle" class="v54-city-label">${esc(cityLabels[c.id].text)}</text>` +
      `</g>`);
    }
    const selLoc = (v.atlasSelected && V3.getLoc(v.atlasSelected)) ? V3.getLoc(v.atlasSelected) : V3.getLoc(curId);
    const qGrid = (S.TRADE_GOODS || []).map(g => {
      const q = S.marketQuote(g.id, selLoc.id);
      return `<div class="v54-qcell"><b>${esc(g.name)}</b><span>买${q.buy}/卖${q.sell}</span>${q.originLow ? '<br><em style="color:#2f6f5d">产地</em>' : (q.scarce ? '<br><em>紧缺</em>' : '')}</div>`;
    }).join('');
    const bestBtn = bestRoute
      ? `<button type="button" class="v54-go" data-v54="travel" data-loc="${esc(bestRoute.loc.id)}" style="margin-top:7px;min-height:34px;font-size:12px">前往最佳商路：${esc(bestRoute.loc.name)} · 净利 +${Math.max(0, bestRoute.profit)} · 耗时 ${bestRoute.months} 月寿</button>`
      : '';
    return `<div class="v54-card" style="padding:10px 11px;margin-bottom:8px">
      <div class="v54-head" style="margin-bottom:6px"><b>山河舆图 · 九州商路</b><span>${esc(seasonText(s))} · 赶路 ×${weatherMods(s, 'travel').toFixed(2)}</span></div>
      <div class="v54-map-wrap">
        <svg viewBox="0 0 360 224" class="v54-map" id="v54Map" data-zoom="1" preserveAspectRatio="xMidYMid meet">
          <defs><linearGradient id="v54bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#edf3ec"/><stop offset="1" stop-color="#f8f1e3"/></linearGradient></defs>
          <rect x="0" y="0" width="360" height="224" fill="url(#v54bg)"/>
          <path d="M8 162 Q70 126 128 146 T238 112 T352 138" fill="none" stroke="#dde6d8" stroke-width="10" stroke-linecap="round"/>
          <path d="M34 62 Q102 38 170 76 T312 50" fill="none" stroke="#ebe2ce" stroke-width="7" stroke-linecap="round"/>
          <text x="12" y="18" class="v54-map-title">九州山河简图</text>
          <g id="v54MapViewport">${routeLines.join('')}${routeLabels.join('')}${cityNodes.join('')}</g>
          <text x="10" y="217" class="v54-map-legend">金圈：你所在 · 绿圈：产地 · 红点：紧缺 · 连线：净利/寿元月</text>
        </svg>
      </div>
      <div class="v54-map-tools">
        <span>点任意城池立即启程（耗时寿元已含天时）</span>
        <span><button type="button" class="v54-sm" data-v54="zoom" data-d="-1" aria-label="缩小地图">－</button> <button type="button" class="v54-sm" data-v54="zoom" data-d="1" aria-label="放大地图">＋</button></span>
      </div>
      <div class="v54-city-info" style="margin-top:5px;padding-top:5px">
        <div style="font-size:11.5px;color:#5a5044"><b>${esc(selLoc.name)}</b> 当前城行情（点击地图其他城市直接出发）</div>
        <div class="v54-qgrid">${qGrid}</div>
        ${bestBtn}
      </div>
    </div>`;
  }
  function renderCalendarHtml(s) {
    const rows = forecast3(s).map(r => `<div class="v54-frow ${r.current ? 'cur' : ''}">
      <span class="v54-season" style="color:${r.season.tint}">${r.season.glyph}</span>
      <div><b>${r.label}（第 ${r.month} 月）· ${esc(r.season.full)} · ${esc(r.omen.name)}</b><small>${esc(r.omen.desc)}</small></div>
    </div>`).join('');
    const se = seasonOf(s);
    const om = omenFor(s);
    return `<div class="v54-card">
      <div class="v54-head"><b>四时历法 · ${esc(seasonText(s))}</b><span>故事历第 ${monthOf(s)} 月</span></div>
      <div class="v54-prose">${esc(se.prose)}\n\n${esc(om.prose)}</div>
      <div class="v54-effects">
        <span>药草价天时 ×${marketWeatherMul(s, 'herb', s.currentLoc).toFixed(2)}</span>
        <span>灵田收成 ×${weatherMods(s, 'farm').toFixed(2)}</span>
        <span>赶路耗时 ×${weatherMods(s, 'travel').toFixed(2)}</span>
        <span>闭关效率 ×${weatherMods(s, 'cult').toFixed(2)}</span>
      </div>
    </div>
    <div class="v54-card"><div class="v54-head"><b>本月与未来三月天时预告</b><span>可提前备货与安排闭关</span></div>${rows}</div>
    <div class="v54-card"><div class="v54-prose">跨季时同一货物价格随四时与物候真实变动；换季与抉择都会把时令写进命途手札。想歇一口气时，可去「留白日」。</div>
      <button type="button" class="v54-go" data-v54="open" data-tab="leisure">去留白日 ›</button></div>`;
  }
  function renderRumorsHtml(s) {
    const v = P(s);
    const m = monthOf(s);
    const items = v.rumors.items.slice();
    const active = items.filter(it => !it.expired).sort((a, b) => (b.bought ? 1 : 0) - (a.bought ? 1 : 0));
    const expired = items.filter(it => it.expired).slice(-6).reverse();
    const card = it => {
      const est = rumorProfitEstimate(s, it);
      const status = it.expired ? '<span class="v54-tag-exp">过期作废</span>'
        : it.bought ? `<span class="v54-green">已打探 · 第 ${it.at}–${it.effectUntil} 月兑现涨价 +${Math.round(it.wave * 100)}%</span>`
        : `<button type="button" class="v54-sm primary" data-v54="buyRumor" data-id="${esc(it.id)}">打探（${it.cost} 灵石）</button>`;
      return `<div class="v54-item" style="${it.expired ? 'opacity:.65' : ''}">
        <div class="v54-item-head"><b>${esc(it.sourceName)} · ${esc(it.goodName)}</b><span>第 ${it.at}–${it.effectUntil} 月生效</span></div>
        <div class="v54-prose">${esc(it.text)}</div>
        <div class="v54-tiny" style="margin-top:4px">同源预估：于${esc(est.buyCityName)}现买约 ${est.buyPrice} 灵石/件 → 第 ${it.at} 月运到${esc(it.locName)}预计卖约 ${est.sellPrice}，单件净利约 +${est.unitProfit}（须在第 ${it.buyDeadline} 月前低价吃进或提前备好，过期作废）</div>
        <div class="v54-item-foot"><span>${it.bought && !it.expired && m < it.at ? '现在囤货正当其时' : (it.expired ? '消息时效已过' : '窗口仅三月，逾期不候')}</span>${status}</div>
      </div>`;
    };
    return `<div class="v54-card"><div class="v54-head"><b>江湖传闻网 · 信息差生意</b><span>茶肆 / 商队 / 镖局 · 纯本地</span></div>
      <div class="v54-prose">三种渠道各卖带时效的紧缺情报。买下后趁低价在产地或邻城囤货，等生效窗口开启后运到目标城高价出手；消息在窗口外绝不提前涨价，过期即作废。</div>
    </div>
    <div class="v54-card"><div class="v54-head"><b>当前传闻与已掌握情报</b><span>${active.length} 条有效</span></div>${active.map(card).join('') || '<div class="v54-tiny">暂无风声。</div>'}</div>
    ${expired.length ? `<div class="v54-card"><div class="v54-head"><b>已作废传闻</b><span>仅供回看</span></div>${expired.map(card).join('')}</div>` : ''}`;
  }
  function renderNpcTimelineHtml(s) {
    const v = P(s);
    const told = v.timeline.told.slice(-12).reverse();
    const events = v.timeline.events.slice(-12).reverse();
    const npcs = (s.npcs || []).filter(n => n && n.alive !== false && n.name).slice(0, 10);
    return `<div class="v54-card"><div class="v54-head"><b>故人年表 · 世界自主运转</b><span>已推演至第 ${v.timeline.generatedUntil} 月</span></div>
      <div class="v54-prose">你不在场时，故人照样拜师、成家、远行、闭关、开店或遇袭。事情发生后迟 1–4 个月才经旁人传进你的耳朵，原文与听闻月份都会记进手札。</div></div>
    <div class="v54-card"><div class="v54-head"><b>经旁人口中追述的消息</b><span>已听闻 ${v.timeline.told.length} 则</span></div>
      ${told.map(h => `<div class="v54-log"><b>第 ${h.deliveredAt} 月听闻 · ${esc(h.npcName)} · ${esc(h.label)}</b><div>来源：${esc(h.source)}｜约在 ${h.eventMonth} 月发生（时隔 ${h.delayMonths} 个月）</div><div>${esc(h.text)}</div></div>`).join('') || '<div class="v54-tiny">第一批远方消息正在路上，过一两个月自会有人说起。</div>'}
    </div>
    <div class="v54-card"><div class="v54-head"><b>部分故人近况（非玩家节点）</b><span>名册 ${npcs.length} 人</span></div>
      ${npcs.map(n => { const list = npcTimelineFor(s, n.id); return `<div class="v54-item"><div class="v54-item-head"><b>${esc(n.name)}</b><span>${esc(n.hpState || '安好')} · 好感 ${num(n.favor, 0)}</span></div><div class="v54-tiny">${list.length ? list.slice(-3).map(e => `第 ${e.month} 月 · ${esc(e.label)}（${esc(e.locName)}）`).join('；') : '尚未有传出的大事'}</div></div>`; }).join('')}
      ${events.length ? `<div class="v54-tiny" style="margin-top:6px">最近一条世界节点：第 ${events[0].month} 月 · ${esc(events[0].npcName)} ${esc(events[0].label)}</div>` : ''}
    </div>`;
  }
  function renderLeisureHtml(s) {
    const v = P(s);
    const total = Object.values(v.leisure.counts).reduce((a, b) => a + num(b, 0), 0);
    return `<div class="v54-card">
      <div class="v54-head"><b>留白日 · 无目标松弛</b><span>心境 +${v.leisure.mood} · 留白 ${total} 次</span></div>
      <div class="v54-prose">这些慢折没有灵石、货物或修为收益，不进目标条、不推动任务进度，只是让你在山河之间喘一口气。</div>
      <button type="button" class="v54-go" data-v54="leisure" data-idle="1">什么都不做 · 消磨一月换心境（心境 +5，心魔 -5）</button>
    </div>
    ${v.leisure.lastText ? `<div class="v54-card"><div class="v54-head"><b>${esc(v.leisure.lastName || '留白短折')}</b><span>上一折</span></div><div class="v54-prose">${esc(v.leisure.lastText)}</div></div>` : ''}
    <div class="v54-card"><div class="v54-head"><b>二十四件闲事</b><span>每件约半月 · 0 收益</span></div><div class="v54-leisure-grid">
      ${LEISURE.map(l => `<button type="button" class="v54-leisure" data-v54="leisure" data-id="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(l.place)} · 心境+${l.mood} · 已 ${v.leisure.counts[l.id] || 0} 次</small></button>`).join('')}
    </div></div>`;
  }
  function renderRelicsHtml(s) {
    const r = ensureRelics(s);
    const cards = RELIC_DEFS.map(def => {
      const item = r.items[def.id];
      if (!item) return '';
      return `<div class="v54-card">
        <div class="v54-item-head"><b>${esc(def.glyph)} · ${esc(def.name)}</b><span>第 ${item.life} 世 · ${esc(item.holder)}</span></div>
        <div class="v54-tiny" style="margin:3px 0">来历：${esc(def.origin)} · 关联人物：${esc(def.person)}</div>
        <div class="v54-prose">${esc(def.bio)}</div>
        <div class="v54-log" style="margin-top:4px"><b>第 ${item.life} 世差分文本</b><div>${esc(relicText(s, def, item.life))}</div></div>
        <details style="margin-top:5px;font-size:11px;color:#6d6253"><summary style="cursor:pointer">此物履历（${item.history.length} 笔${item.gifted ? ' · 已赠 ' + esc(item.giftedTo) : ''}）</summary>
          ${item.history.slice(-8).map(h => `<div style="padding:3px 0;border-top:1px dashed #eee4d4">${esc(h.kind || '持有')} · 第 ${h.life || h.generation} 世：${esc(h.text || '')}</div>`).join('')}
        </details>
        <div class="v54-row"><input class="v54-input" id="v54Gift_${esc(def.id)}" placeholder="输入受赠人道号" maxlength="10"><button type="button" class="v54-sm primary" data-v54="giftRelic" data-id="${esc(def.id)}">赠人</button></div>
        <div class="v54-row"><button type="button" class="v54-sm" data-v54="presentRelic" data-id="${esc(def.id)}">在特定折里亮出此物 ›</button></div>
      </div>`;
    }).join('');
    return `<div class="v54-card"><div class="v54-head"><b>物证与传家手札</b><span>第 ${r.lifeIndex} 世 · 继承链 ${r.chain.length} 笔</span></div>
      <div class="v54-prose">旧物带来历与关联人物，可赠人、可随轮回传后、也可在特定折里亮出。同一旧物在每一世写下不同文字，转世时自动写入继承链。</div></div>
    ${cards}
    <div class="v54-card"><div class="v54-head"><b>继承与流转链（图鉴回看）</b><span>最近 ${Math.min(30, r.chain.length)} 笔</span></div>
      ${r.chain.slice(-30).reverse().map(c => `<div class="v54-log"><b>第 ${c.life || c.generation || 1} 世 · ${esc(c.kind)} · ${esc(c.relic)}</b><div>${esc(c.text)}</div></div>`).join('')}
    </div>`;
  }
  function renderCompanionsHtml(s) {
    const v = P(s);
    const act = activeCompanions(s).map(c => c.key);
    const cards = COMPANION_ORDER.map(key => {
      const def = COMPANION_DEFS[key];
      const npc = findCompanionNpc(s, key);
      const favor = npc ? num(npc.favor, 0) : 0;
      const l = v.companions.log[key] || { battles: 0, contributions: 0, totalDmg: 0, bondChanges: [] };
      const on = act.indexOf(key) >= 0;
      const lastBond = l.bondChanges && l.bondChanges.length ? l.bondChanges[l.bondChanges.length - 1] : null;
      return `<div class="v54-item">
        <div class="v54-item-head"><b>${esc(def.glyph)} · ${esc(def.name)} · ${esc(def.role)}</b><span>好感 ${favor} · ${on ? '同行中' : '待命'}</span></div>
        <div class="v54-tiny">被动：${esc(def.passive)}<br>合击：${esc(def.active)}</div>
        <div class="v54-item-foot"><span>并肩 ${l.battles || 0} 战 · 日志贡献 ${l.contributions || 0} 次 · 累计伤害 ${l.totalDmg || 0}${l.vengeance ? ' · 护短之约已解锁' : ''}${lastBond ? ` · 上场好感 ${lastBond.before}→${lastBond.after}` : ''}</span>
          <button type="button" class="v54-sm ${on ? '' : 'primary'}" data-v54="toggleCompanion" data-key="${key}">${on ? '请暂歇' : '邀同行'}</button></div>
      </div>`;
    }).join('');
    return `<div class="v54-card"><div class="v54-head"><b>同行羁绊上场</b><span>最多 4 位同行（当前 ${act.length}/4）</span></div>
      <div class="v54-prose">好感达 20 的故人可被邀为同行（最多 4 位同时上场）。每位都带专属被动与合击技，每回合留下独立战斗日志与贡献统计；战后好感随并肩结果变化，好感达 60 解锁护短复仇折。</div></div>
    <div class="v54-card">${cards}</div>
    <div class="v54-card"><div class="v54-head"><b>战前侦查与收手记录</b><span>撤身 ${v.retreat.count} 次</span></div>
      <div class="v54-prose">战斗中可点「战前侦查（0.5 月）」查看敌方抗性、破招窗口与掉落；「收手 / 撤身」可立即保命离开，但会损失气血、声望 -5 并留下真实经脉道伤与后续剧情折。</div>
      ${v.retreat.scars.slice(-4).reverse().map(sc => `<div class="v54-log"><b>${esc(sc.name)}（第 ${sc.at} 月）</b><div>${esc(sc.text)}</div></div>`).join('') || '<div class="v54-tiny">尚未留下撤身旧创。</div>'}
    </div>`;
  }
  function openV54Panel(tab) {
    const s = state;
    if (!s || !s.created) return null;
    tickWorldAutonomy(s);
    const key = TABS.some(t => t[0] === tab) ? tab : 'calendar';
    ensureRelics(s);
    ensureCompanions(s);
    const titleMap = { calendar: '四时历法', atlas: '山河舆图', rumors: '江湖传闻', npc: '故人年表', leisure: '留白日', relics: '传家手札', companions: '同行羁绊' };
    const bodyMap = {
      calendar: renderCalendarHtml, atlas: renderAtlasHtml, rumors: renderRumorsHtml, npc: renderNpcTimelineHtml,
      leisure: renderLeisureHtml, relics: renderRelicsHtml, companions: renderCompanionsHtml
    };
    const tabsHtml = '<div class="v54-tabs">' + TABS.map(([id, label]) => `<button type="button" class="v54-tab ${id === key ? 'on' : ''}" data-v54="tab" data-tab="${id}">${label}</button>`).join('') + '</div>';
    const html = `<div class="modal-head"><h2>山河历览 · ${titleMap[key]}</h2><button class="icon-btn" data-close="1" aria-label="返回">✕</button></div>` +
      `<div class="modal-body" id="v54PanelBody" data-active-tab="${key}">${tabsHtml}${bodyMap[key](s)}</div>`;
    openModal(html, false);
    return { tab: key };
  }
  function renderV54CurrentTab(tab) {
    return openV54Panel(tab || 'calendar');
  }
  function atlasTravel(locId) {
    const s = state;
    const v = P(s);
    if (!v || !locId) return { ok: false, reason: 'noLoc' };
    if (locId === s.currentLoc) {
      v.atlasSelected = locId;
      return { ok: false, reason: 'sameLoc', locId, months: 0 };
    }
    const from = s.currentLoc;
    const months = travelEstimate(s, from, locId);
    const beforeMonth = monthOf(s);
    const res = V3.travelTo ? V3.travelTo(locId, {
      force: true, quiet: true, roadEvent: false, noAmbush: true, weatherFree: true,
      monthsOverride: months, skipTimeAdvance: true, deferSave: true
    }) : { ok: false };
    if (res && res.ok === false) return { ok: false, reason: res.reason || 'travelFailed', months };
    try { S.spendMonths(months, '山河舆图远行'); } catch (_) {}
    const span = s.clock && s.clock.lastSummary;
    v.atlasSelected = locId;
    safeSave();
    try { closeModal(); } catch (_) {}
    if (!window.__v53SimSilent) {
      try { renderGame(); } catch (_) {}
      if (typeof toast === 'function') {
        const brief = span && span.events && span.events.length && window.V55Clock ? ' · ' + V55Clock.summaryText(span).slice(0, 72) : '';
        toast(`历时 ${months} 个月（寿元）抵达${locName(locId)}${brief}`);
      }
    }
    return { ok: true, from, locId, months, beforeMonth, afterMonth: monthOf(s) };
  }
  function refreshFightModal() {
    const f = window.__v4Fight;
    if (!f || window.__v53SimSilent) return;
    try {
      if (f.__v5Enhanced && window.V5Plus && typeof window.V5Plus.renderFightV5 === 'function') window.V5Plus.renderFightV5();
      else if (typeof S.renderHuntModal === 'function') S.renderHuntModal();
    } catch (_) {}
  }

  document.addEventListener('click', function (ev) {
    const t = ev.target;
    if (!t || !t.closest) return;
    const el = t.closest('[data-v54]');
    if (!el || el.disabled) return;
    ev.preventDefault();
    ev.stopPropagation();
    ev.stopImmediatePropagation();
    const act = el.dataset.v54;
    const d = el.dataset;
    if (act === 'open' || act === 'tab') { openV54Panel(d.tab); return; }
    if (act === 'zoom') {
      const map = document.getElementById('v54Map');
      const vp = document.getElementById('v54MapViewport');
      if (map && vp) {
        const z = clamp(num(map.dataset.zoom, 1) + num(d.d, 0) * 0.2, 1, 2.2);
        map.dataset.zoom = String(z);
        vp.setAttribute('transform', `translate(180 112) scale(${z.toFixed(2)}) translate(-180 -112)`);
      }
      return;
    }
    if (act === 'atlasGo') {
      if (d.loc === state.currentLoc) {
        const v = P(state);
        if (v) v.atlasSelected = d.loc;
        if (typeof toast === 'function') toast('你已身处' + locName(d.loc));
        openV54Panel('atlas');
        return;
      }
      atlasTravel(d.loc);
      return;
    }
    if (act === 'travel') {
      const r = atlasTravel(d.loc);
      if (!r.ok && r.reason === 'sameLoc') {
        openV54Panel('atlas');
        if (typeof toast === 'function') toast('你已身处' + locName(d.loc));
      } else if (!r.ok && typeof toast === 'function') toast('此路暂不可行');
      return;
    }
    if (act === 'buyRumor') {
      const r = buyRumor(d.id);
      if (typeof toast === 'function') toast(r.text);
      openV54Panel('rumors');
      return;
    }
    if (act === 'leisure') {
      const r = doLeisure(d.id, d.idle === '1');
      if (typeof toast === 'function') toast(r.ok ? (r.idle ? '一月留白已过：心境 +5，心魔 -5' : `${r.name} · 心境 +${r.mood}（0 收益，未推动目标）`) : (r.text || '暂不可行'));
      openV54Panel('leisure');
      return;
    }
    if (act === 'giftRelic') {
      const input = document.getElementById('v54Gift_' + d.id);
      const r = relicGift(d.id, input && input.value);
      if (typeof toast === 'function') toast(r.text || (r.ok ? '已赠予' : '无法赠予'));
      openV54Panel('relics');
      return;
    }
    if (act === 'presentRelic') { presentRelic(d.id); return; }
    if (act === 'presentChoice') {
      const r = presentRelic(d.id, Number(d.choice) ? 1 : 0);
      if (r && r.ok) {
        openModal(`<div class="modal-head"><h2>${esc(r.title)}</h2><button class="icon-btn" data-close="1" aria-label="返回">✕</button></div><div class="modal-body"><div class="v54-card"><div class="v54-prose">${esc(r.text)}</div></div></div><div class="modal-foot"><button class="btn block" data-v54="open" data-tab="relics">回到传家手札</button></div>`, false);
      }
      return;
    }
    if (act === 'toggleCompanion') {
      const r = toggleCompanion(d.key);
      if (typeof toast === 'function') toast(r.text || '');
      openV54Panel('companions');
      return;
    }
    if (act === 'scoutNow') {
      const info = scoutEnemy(window.__v4Fight);
      if (typeof toast === 'function') toast(info ? info.note : '此刻无法侦查');
      refreshFightModal();
      return;
    }
    if (act === 'retreatNow') {
      const r = retreatBattle(window.__v4Fight);
      if (typeof toast === 'function') toast(r.ok ? `已收手撤身：气血 -${r.hurt}，声望 -5，留下一道经脉旧创` : (r.text || '此刻无法撤身'));
      return;
    }
    if (act === 'huntMove') {
      S.huntMove(d.move || 'companion');
      return;
    }
  }, true);
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const t = ev.target;
    if (!t || !t.closest) return;
    const g = t.closest('[data-v54="atlasGo"]');
    if (g) { ev.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });

  K.on('timeAdvance', function () {
    if (state && state.created && !importing(state)) tickWorldAutonomy(state);
  });
  K.on('worldAdvance', function () {
    if (state && state.created && !importing(state)) tickWorldAutonomy(state);
  });
  K.on('render', function () {
    if (state && state.created && state.mortalV4 && !importing(state)) tickWorldAutonomy(state);
    const f = window.__v4Fight;
    if (f && f.over) settleCompanions(f);
  });
  K.on('choice', function () {
    const m = state && state.mingTu;
    const lr = m && m.lastResult;
    if (lr && typeof lr.text === 'string' && lr.text.indexOf('【时令') < 0) {
      lr.text += `\n\n【时令 · ${seasonText(state)}】${omenFor(state).prose}`;
    }
  });
  K.on('modal', function () {
    const f = window.__v4Fight;
    if (f && f.over) settleCompanions(f);
  });
  K.on('huntStart', function (res) {
    if (res && res.ok && window.__v4Fight) {
      initFightCompanions(window.__v4Fight, activeCompanions(state));
      refreshFightModal();
    }
  });
  if (!window.__v54UnifiedMoveHook) {
    K.on('huntMovePre', function (move) {
      const pre = beforeHuntMove(move, window.__v4Fight);
      return pre && pre.handled ? pre.result : undefined;
    });
  }

  window.V54World = {
    P, SEASONS, OMENS, seasonOf, omenFor, seasonText, forecast3, weatherMods, marketWeatherMul, seasonBucket,
    generateTimelineUpTo, tickWorldAutonomy, recordSeasonProgress, npcTimelineFor, hearsayQueue, deliverDueHearsay,
    refreshRumors, buyRumor, rumorPriceMul, rumorProfitEstimate, RUMOR_SOURCES,
    LEISURE, IDLE_LEISURE, doLeisure,
    RELIC_DEFS, ensureRelics, relicText, relicGift, relicInherit, presentRelic, inheritRelics: relicInherit,
    COMPANION_DEFS, ensureCompanions, companionList, activeCompanions, toggleCompanion, beforeHuntMove, settleCompanions,
    scoutEnemy, retreatBattle, travelEstimate, atlasTravel, openV54Panel, renderV54Panel: renderV54CurrentTab
  };
})();
