(function(){
'use strict';
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function h01(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function arr(v){ return Array.isArray(v) ? v : []; }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function stateNow(s){ return s || (typeof state !== 'undefined' ? state : null); }
function found(s, key){ try { return !!(window.V6Discovery && V6Discovery.isFound(s, key)); } catch(_){ return false; } }
function worldIdOf(s){ try { if(window.V7Cosmos && s.v7Cosmos && s.v7Cosmos.currentWorldId) return s.v7Cosmos.currentWorldId; } catch(_){} return 'qingming'; }
function worldRes(id){
  const map = {
    qingming:['青冥剑髓','断锋寒铁'], yaogu:['妖血神晶','古林道果'], xingxu:['星髓神铁','陨星核'],
    huangquan:['黄泉幽晶','彼岸花种'], taichu:['太初帝血','残诏金简'], wugou:['菩提圣露','无垢莲籽'],
    jiashi:['寒晶装甲','机巧核心'], mofa:['魔晶','契约羊皮'], honghuang:['凶兽精血','补天石屑'],
    wudao:['龙纹铁骨','武道碑拓'], shikong:['时砂','逆命针'], haiyang:['深海明珠','龙涎香'], xuwang:['虚妄镜片','真我尘']
  };
  return map[id] || map.qingming;
}
function hype(s, kind, tier, text){ try { if(window.V9Hype && typeof V9Hype.onHype === 'function') V9Hype.onHype(s, kind, tier, text); } catch(_){} }
function addStones(s, n){ s.stones = Math.max(0, Math.round(num(s.stones, 0) + num(n, 0))); }
function bagAdd(s, k, n){
  const q = Math.max(0, Math.round(num(n, 0)));
  if(!q) return;
  s.bag = s.bag || {};
  s.bag[k] = Math.round(num(s.bag[k], 0) + q);
}
function politicsRep(s, delta, worldId){
  try {
    if(!window.V8Politics || !V8Politics.ensure) return;
    const p = V8Politics.ensure(s);
    const wid = worldId || worldIdOf(s);
    const w = p.worlds[wid] || p.worlds.qingming;
    const f = w && w.factions && w.factions[0];
    if(!f) return;
    f.reputation = clamp(Math.round(num(f.reputation, 0) + num(delta, 0)), -100, 100);
    f.relation = clamp(Math.round(num(f.relation, 0) + (num(delta, 0) > 0 ? 1 : -1)), -100, 100);
  } catch(_){}
}
function echo(s, key, label, text, months){ try { if(window.V6Discovery && V6Discovery.echo) V6Discovery.echo(s, key, label, text, months); } catch(_){} }
function grantFragment(s, count){ try { if(window.V7Dao && V7Dao.grantFragment) return V7Dao.grantFragment(s, worldIdOf(s), count || 1); } catch(_){} return 0; }
function grantMaterial(s, id, count){ try { if(window.V7Armory && V7Armory.grantMaterial) return V7Armory.grantMaterial(s, id, count || 1); } catch(_){} return 0; }
function grantRecipe(s, id){ try { if(window.V7Alchemy && V7Alchemy.grantRecipe) return V7Alchemy.grantRecipe(s, id); } catch(_){} return false; }
function combatSettle(s, result){ try { if(window.V8Combat && V8Combat.settle) return V8Combat.settle(s, result); } catch(_){} return null; }
function tradeAdjust(s, worldId, resource, stockDelta, demandDelta, source){ try { if(window.V8Trade && V8Trade.adjust) V8Trade.adjust(s, worldId, resource, stockDelta, demandDelta, source); } catch(_){} }
function syncCrewDisciple(s, d){ try { if(window.V9Crew && typeof V9Crew.onSectDisciple === 'function') return V9Crew.onSectDisciple(s, d); } catch(_){} return null; }

const RANKS = [
  { id:'chore', title:'杂役', realm:0, contribution:0, prestige:0, place:0, desc:'扫地挑水，先活下去。' },
  { id:'outer', title:'外门', realm:0, contribution:20, prestige:5, place:0, desc:'外门弟子，有资格参加宗门大比。' },
  { id:'inner', title:'内门', realm:1, contribution:60, prestige:15, place:0, desc:'内门弟子，可领宗门月俸。' },
  { id:'true', title:'真传', realm:2, contribution:140, prestige:30, place:3, desc:'真传弟子，宗门资源向你倾斜。' },
  { id:'personal', title:'亲传', realm:3, contribution:280, prestige:55, place:2, desc:'亲传弟子，长老亲自指点。' },
  { id:'peak', title:'峰主', realm:4, contribution:480, prestige:90, place:1, desc:'一峰之主，坐镇一方。' },
  { id:'elder', title:'长老', realm:5, contribution:760, prestige:140, place:1, desc:'宗门长老，执掌刑罚与资源。' },
  { id:'master', title:'掌门', realm:6, contribution:1100, prestige:220, place:1, desc:'掌门之位，号令全宗。' },
  { id:'unify', title:'一统诸天', realm:7, contribution:1600, prestige:360, place:1, desc:'一统诸天，万宗来朝。' }
];
const FACILITIES = [
  { id:'mine', name:'矿脉', desc:'每月产出灵石，可被敌宗袭击。', baseCost:40, output:'灵石' },
  { id:'alchemy', name:'丹房', desc:'每月炼出丹药，供弟子与战斗使用。', baseCost:50, output:'丹药' },
  { id:'field', name:'灵田', desc:'每月收成灵草，可换贡献与灵石。', baseCost:35, output:'灵草' },
  { id:'caravan', name:'商队', desc:'每月跑商赚灵石，并牵动诸天商路供需。', baseCost:60, output:'灵石 + 商路' },
  { id:'arena', name:'演武场', desc:'提升弟子成长与宗门声望。', baseCost:55, output:'声望 + 弟子成长' }
];
const QUALITIES = {
  tianjiao: { id:'tianjiao', name:'天骄', cost:80, loyalty:55, skill:35, growth:1.6, desc:'天骄弟子，成长极快，心气也高。' },
  fanjian: { id:'fanjian', name:'废柴', cost:12, loyalty:70, skill:8, growth:1.2, late:true, desc:'废柴弟子，前期平平，熬过六月一飞冲天。' },
  hongyan: { id:'hongyan', name:'红颜', cost:60, loyalty:75, skill:22, growth:1.25, desc:'红颜弟子，忠诚极高，助战与撑场都在行。' },
  normal: { id:'normal', name:'普通', cost:30, loyalty:50, skill:18, growth:1.0, desc:'普通弟子，踏实肯干。' }
};
const QUALITY_ALIAS = { '天骄':'tianjiao', '废柴':'fanjian', '红颜':'hongyan', '普通':'normal', tianjiao:'tianjiao', fanjian:'fanjian', hongyan:'hongyan', normal:'normal' };
const EXCHANGES = [
  { id:'fragment', name:'帝经残页', cost:80, desc:'以宗门贡献换一页帝经残页。' },
  { id:'material', name:'神兵器材', cost:60, desc:'换一份神兵器材（星髓或寒铁）。' },
  { id:'recipe', name:'丹方', cost:100, desc:'换一张回春丹方。' },
  { id:'stones', name:'灵石', cost:40, desc:'换 60 灵石。' }
];
const RIVAL_DEFS = [
  { id:'xuedao', name:'血刀门', power:90, grudge:2, territory:'血刀岭' },
  { id:'wandu', name:'万毒谷', power:150, grudge:1, territory:'万毒涧' },
  { id:'tiangang', name:'天罡宗', power:230, grudge:1, territory:'天罡峰' },
  { id:'xuanyin', name:'玄阴教', power:330, grudge:2, territory:'玄阴殿' },
  { id:'qingyun', name:'青云阁', power:460, grudge:0, territory:'青云台' }
];
const SURNAMES = ['顾','陆','沈','闻','苏','秦','叶','白','谢','萧','洛','程','许','林','贺','裴'];
const GIVEN = ['照夜','听雪','问川','枕流','归舟','长歌','无衣','鹿鸣','青鸾','星阑','照野','临渊','清和','知微','观澜','怀瑾'];
const TALENTS = ['剑骨','丹心','符脉','阵法','身法','器感','灵植','听风'];
const NPC_NAMES = ['血刀老祖','毒娘子','天罡真人','玄阴圣女','青云公子','赤焰长老','白骨夫人','铁剑客'];

function makeRival(s, def){
  const seed = seedOf(s);
  return {
    id:def.id, name:def.name, power:Math.round(def.power + h01(seed, 'v9sect-rival:' + def.id) * 30),
    relation:-10 - def.grudge * 5, grudge:def.grudge, alive:true, territory:def.territory, conqueredAt:0
  };
}
function nameFor(s, salt){
  const seed = seedOf(s);
  const used = {};
  arr(s.v9Sect && s.v9Sect.disciples).forEach(d => { if(d && d.name) used[d.name] = 1; });
  for(let i = 0; i < 24; i++){
    const key = 'v9sect-name:' + salt + ':' + i;
    const name = SURNAMES[hash(seed + '|' + key + '|s') % SURNAMES.length] + GIVEN[hash(seed + '|' + key + '|g') % GIVEN.length];
    if(!used[name]) return name;
  }
  return '无名弟子' + (hash(seed + '|' + salt) % 900 + 100);
}
function makeDisciple(s, qualityId, salt, extra){
  const q = QUALITIES[qualityId] || QUALITIES.normal;
  const seed = seedOf(s);
  const now = nowMonth(s);
  const d = {
    id:'d_' + (num(s.v9Sect && s.v9Sect.seq, 0) + 1) + '_' + (hash(seed + '|' + salt) % 9999),
    name:nameFor(s, salt), quality:q.id, qualityName:q.name,
    talent:TALENTS[hash(seed + '|talent|' + salt) % TALENTS.length],
    loyalty:clamp(Math.round(q.loyalty + (h01(seed, 'loyal|' + salt) * 16 - 8)), 0, 100),
    skill:clamp(Math.round(q.skill + (h01(seed, 'skill|' + salt) * 10 - 5)), 0, 100),
    realm:0, alive:true, role:'外门弟子', joinedAt:now, lastGrowAt:now, trouble:0, aid:0
  };
  if(extra) Object.assign(d, extra);
  return d;
}

function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v9Sect || typeof s.v9Sect !== 'object' || Array.isArray(s.v9Sect)) s.v9Sect = {};
  const x = s.v9Sect;
  const now = nowMonth(s);
  x.rank = clamp(Math.round(num(x.rank, 0)), 0, RANKS.length - 1);
  if(typeof x.title !== 'string' || !x.title) x.title = RANKS[x.rank].title;
  x.contribution = Math.max(0, Math.round(num(x.contribution, 0)));
  x.prestige = Math.max(0, Math.round(num(x.prestige, 0)));
  if(!Array.isArray(x.disciples)) x.disciples = [];
  x.disciples = x.disciples.filter(d => d && typeof d === 'object').slice(0, 12);
  x.disciples.forEach((d, i) => {
    if(typeof d.id !== 'string' || !d.id) d.id = 'd_' + i + '_' + (hash(seedOf(s) + '|d|' + i) % 999);
    if(typeof d.name !== 'string' || !d.name) d.name = '弟子' + (i + 1);
    if(!QUALITIES[d.quality]) d.quality = 'normal';
    d.qualityName = QUALITIES[d.quality].name;
    if(typeof d.talent !== 'string') d.talent = TALENTS[i % TALENTS.length];
    d.loyalty = clamp(Math.round(num(d.loyalty, 50)), 0, 100);
    d.skill = clamp(Math.round(num(d.skill, 10)), 0, 100);
    d.realm = clamp(Math.round(num(d.realm, 0)), 0, 8);
    d.alive = d.alive !== false;
    if(typeof d.role !== 'string') d.role = '外门弟子';
    d.joinedAt = Math.max(1, Math.round(num(d.joinedAt, now)));
    d.lastGrowAt = Math.max(0, Math.round(num(d.lastGrowAt, now)));
    d.trouble = Math.max(0, Math.round(num(d.trouble, 0)));
    d.aid = Math.max(0, Math.round(num(d.aid, 0)));
  });
  if(!x.facilities || typeof x.facilities !== 'object' || Array.isArray(x.facilities)) x.facilities = {};
  FACILITIES.forEach(f => {
    let row = x.facilities[f.id];
    if(!row || typeof row !== 'object' || Array.isArray(row)) row = x.facilities[f.id] = { id:f.id, name:f.name, lv:1, desc:f.desc };
    row.id = f.id; row.name = f.name; row.desc = f.desc;
    row.lv = clamp(Math.round(num(row.lv, 1)), 1, 5);
  });
  if(!('tournament' in x) || (x.tournament !== null && (typeof x.tournament !== 'object' || Array.isArray(x.tournament)))) x.tournament = null;
  if(x.tournament){
    const t = x.tournament;
    if(typeof t.id !== 'string') t.id = 'st_' + num(t.month, now);
    t.month = Math.max(1, Math.round(num(t.month, now)));
    t.deadline = Math.max(t.month, Math.round(num(t.deadline, t.month + 2)));
    if(['signup','knockout','final','done'].indexOf(t.stage) < 0) t.stage = 'signup';
    if(!Array.isArray(t.entrants)) t.entrants = [];
    if(!Array.isArray(t.rounds)) t.rounds = [];
    t.playerIn = !!t.playerIn;
    if(t.result && typeof t.result !== 'object') t.result = null;
  }
  if(!Array.isArray(x.wars)) x.wars = [];
  x.wars = x.wars.filter(w => w && typeof w === 'object').slice(-12);
  x.wars.forEach((w, i) => {
    if(typeof w.id !== 'string') w.id = 'war_' + i;
    if(typeof w.rivalId !== 'string') w.rivalId = '';
    if(typeof w.rivalName !== 'string') w.rivalName = '敌宗';
    if(['raid','challenge','revenge'].indexOf(w.kind) < 0) w.kind = 'raid';
    w.month = Math.max(1, Math.round(num(w.month, now)));
    w.deadline = Math.max(w.month, Math.round(num(w.deadline, w.month + 3)));
    if(['pending','won','lost'].indexOf(w.status) < 0) w.status = 'pending';
    if(typeof w.facilityId !== 'string') w.facilityId = 'mine';
    if(!Array.isArray(w.gains)) w.gains = [];
    if(!Array.isArray(w.costs)) w.costs = [];
    if(typeof w.text !== 'string') w.text = '';
  });
  if(!Array.isArray(x.rivals)) x.rivals = [];
  RIVAL_DEFS.forEach(def => {
    if(!x.rivals.some(r => r && r.id === def.id)) x.rivals.push(makeRival(s, def));
  });
  x.rivals = x.rivals.filter(r => r && typeof r === 'object').slice(0, 8);
  x.rivals.forEach(r => {
    if(typeof r.name !== 'string') r.name = r.id || '敌宗';
    r.power = Math.max(20, Math.round(num(r.power, 100)));
    r.relation = clamp(Math.round(num(r.relation, -10)), -100, 100);
    r.grudge = Math.max(0, Math.round(num(r.grudge, 0)));
    r.alive = r.alive !== false;
    if(typeof r.territory !== 'string') r.territory = '敌宗山门';
    r.conqueredAt = Math.max(0, Math.round(num(r.conqueredAt, 0)));
  });
  if(!Array.isArray(x.history)) x.history = [];
  x.history = x.history.filter(h => h && typeof h === 'object').slice(-40);
  x.seq = Math.max(0, Math.round(num(x.seq, 0)));
  x.lastTick = Math.round(num(x.lastTick, 0)) > 0 ? Math.round(num(x.lastTick, 0)) : now;
  x.bestPlace = clamp(Math.round(num(x.bestPlace, 0)), 0, 4);
  const defTourAt = Math.ceil((now + 1) / 12) * 12;
  x.tournamentAt = Math.round(num(x.tournamentAt, 0)) > 0 ? Math.round(num(x.tournamentAt, 0)) : defTourAt;
  x.destroyed = !!x.destroyed;
  if(x.revenge && (typeof x.revenge !== 'object' || Array.isArray(x.revenge))) x.revenge = null;
  if(x.revenge){
    if(typeof x.revenge.targetId !== 'string') x.revenge.targetId = '';
    if(typeof x.revenge.targetName !== 'string') x.revenge.targetName = '灭门仇敌';
    x.revenge.month = Math.max(1, Math.round(num(x.revenge.month, now)));
    if(['open','avenged'].indexOf(x.revenge.status) < 0) x.revenge.status = 'open';
  }
  x.lastExchangeAt = Math.max(0, Math.round(num(x.lastExchangeAt, 0)));
  x.lastResult = x.lastResult && typeof x.lastResult === 'object' ? x.lastResult : null;
  if(s.v6Sect && typeof s.v6Sect === 'object'){
    if(!x.sectId) x.sectId = s.v6Sect.sectId || (s.sect && s.sect !== 'wanderer' ? s.sect : 'sword');
    if(!x.v6Imported){
      x.v6Imported = true;
      const old = arr(s.v6Sect.disciples).filter(d => d && typeof d === 'object');
      if(!x.disciples.length && old.length){
        old.slice(0, 3).forEach((d, i) => {
          const q = d.relation === '亲传' ? 'tianjiao' : 'normal';
          const row = makeDisciple(s, q, 'v6_' + (d.id || i), {
            id:'v6_' + (d.id || i), name:String(d.name || ('旧徒' + (i + 1))),
            talent:String(d.talent || TALENTS[i % TALENTS.length]),
            loyalty:clamp(Math.round(num(d.loyalty, 50)), 0, 100),
            skill:clamp(Math.round(num(d.skill, 15)), 0, 100),
            alive:d.alive !== false, role:String(d.role || '外门弟子'), fromV6:true
          });
          x.disciples.push(row);
        });
      }
    }
  }
  return x;
}

function pushHist(s, x, row){
  x.history.unshift(Object.assign({ at:nowMonth(s) }, row));
  if(x.history.length > 40) x.history.length = 40;
}

function aidPower(s){
  const x = ensure(s);
  if(!x) return 0;
  const alive = x.disciples.filter(d => d.alive).slice().sort((a, b) => b.skill - a.skill || b.realm - a.realm).slice(0, 5);
  return alive.reduce((sum, d) => sum + Math.round(d.skill * (d.loyalty >= 60 ? 0.5 : 0.35) + d.realm * 8), 0);
}
function titlePowerBonus(s){
  try { if(window.V9Arena && typeof V9Arena.titleBonus === 'function') return num(V9Arena.titleBonus(s).power, 0); } catch(_){}
  return 0;
}
function playerPower(s){
  const x = ensure(s);
  if(!x) return 0;
  const arenaLv = x.facilities.arena ? x.facilities.arena.lv : 1;
  let base = (clamp(Math.round(num(s.realm, 0)), 0, 8) + 1) * 30 + clamp(Math.round(num(s.layer, 1)), 1, 9) * 4 +
    Math.min(40, Math.floor(num(s.stones, 0) / 40)) + aidPower(s) + arenaLv * 8;
  try { if(window.V8World && V8World.Build && V8World.Build.modifiers){ const m = V8World.Build.modifiers(s, 'battle'); if(m && m.power) base = base * m.power; } } catch(_){}
  return Math.round(base);
}
function conqueredCount(x){ return x.rivals.filter(r => !r.alive).length; }

function promoteCheck(s, x, next){
  const need = { realm:next.realm, contribution:next.contribution, prestige:next.prestige, place:next.place };
  const have = { realm:clamp(Math.round(num(s.realm, 0)), 0, 8), contribution:x.contribution, prestige:x.prestige, place:x.bestPlace, conquered:conqueredCount(x) };
  const lack = [];
  if(have.realm < need.realm) lack.push('境界需 ' + (need.realm + 1) + ' 阶（当前 ' + (have.realm + 1) + ' 阶）');
  if(have.contribution < need.contribution) lack.push('贡献需 ' + need.contribution + '（当前 ' + have.contribution + '）');
  if(have.prestige < need.prestige) lack.push('声望需 ' + need.prestige + '（当前 ' + have.prestige + '）');
  if(need.place > 0 && !(have.place > 0 && have.place <= need.place)) lack.push('宗门大比需' + (need.place === 1 ? '夺冠' : need.place === 2 ? '进入决赛' : '进入四强'));
  if(next.id === 'unify' && have.conquered < 3) lack.push('需吞并至少 3 个敌宗（当前 ' + have.conquered + '）');
  return { ok:lack.length === 0, lack, need, have };
}
function promote(s){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  if(x.destroyed) return { ok:false, msg:'宗门已灭，先复仇重立山门' };
  const next = RANKS[x.rank + 1];
  if(!next) return { ok:false, msg:'已是一统诸天，再无更高位' };
  const check = promoteCheck(s, x, next);
  if(!check.ok) return { ok:false, msg:'晋升' + next.title + '尚缺：' + check.lack.join('；'), lack:check.lack };
  const prev = RANKS[x.rank];
  x.rank += 1; x.title = next.title;
  const now = nowMonth(s);
  const gains = ['宗门地位：' + next.title], costs = [];
  const pGain = 5 + x.rank * 2;
  x.prestige = Math.min(999, x.prestige + pGain);
  gains.push('宗门声望 +' + pGain);
  if(x.rank === 3 || x.rank === 7){
    const n = grantFragment(s, 1);
    gains.push(n ? '帝经残页 +1' : '帝经残页（待诸天系统承接）');
  }
  politicsRep(s, 2 + x.rank, worldIdOf(s));
  hype(s, '装逼', x.rank >= 6 ? 'big' : 'small', '晋升' + next.title + '！');
  const text = '宗门大典上，你由' + prev.title + '晋为' + next.title + '。' + next.desc + '全场弟子齐声恭贺，宗门声望 +' + pGain + '！';
  pushHist(s, x, { kind:'promote', title:'晋升' + next.title, text, gains:gains.slice(), costs:costs.slice() });
  echo(s, 'v9_sect_promote_' + x.rank, '宗门晋升', '你晋为' + next.title + '，宗门声望与界域态度随之变化。', 4);
  return { ok:true, rank:x.rank, title:next.title, text, gains, costs };
}

function exchange(s, id){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const def = EXCHANGES.find(e => e.id === id);
  if(!def) return { ok:false, msg:'没有这项兑换' };
  if(x.contribution < def.cost) return { ok:false, msg:'宗门贡献不足（需 ' + def.cost + '，当前 ' + x.contribution + '）' };
  x.contribution -= def.cost;
  const gains = [], costs = ['宗门贡献 -' + def.cost];
  if(id === 'fragment'){
    const n = grantFragment(s, 1);
    gains.push(n ? '帝经残页 +1' : '帝经残页（待诸天系统承接）');
  } else if(id === 'material'){
    const mat = worldIdOf(s) === 'xingxu' ? 'star' : 'iron';
    const n = grantMaterial(s, mat, 1);
    gains.push(n ? '神兵器材 ' + mat + ' +1' : '神兵器材（待神兵系统承接）');
  } else if(id === 'recipe'){
    const ok = grantRecipe(s, 'heal');
    gains.push(ok ? '丹方：回春丹' : '丹方（待丹道系统承接）');
  } else if(id === 'stones'){
    addStones(s, 60);
    gains.push('灵石 +60');
  }
  x.lastExchangeAt = nowMonth(s);
  const text = '你以 ' + def.cost + ' 点宗门贡献换得' + def.name + '。';
  pushHist(s, x, { kind:'exchange', title:'贡献兑换 · ' + def.name, text, gains:gains.slice(), costs:costs.slice() });
  return { ok:true, text, gains, costs };
}

function makeEntrants(s, t, count){
  const seed = seedOf(s);
  const rows = [];
  for(let i = 0; i < count; i++){
    const key = 'entrant:' + t.id + ':' + i;
    rows.push({
      id:'e' + i,
      name:NPC_NAMES[(hash(seed + '|' + key + '|n') + i) % NPC_NAMES.length] + (i >= NPC_NAMES.length ? (i + 1) : ''),
      realm:clamp(Math.floor(h01(seed, key + '|realm') * 6), 0, 6),
      power:Math.round(80 + h01(seed, key + '|pow') * 180 + i * 8),
      isPlayer:false
    });
  }
  return rows;
}
function startTournament(s, now){
  const x = ensure(s);
  const t = {
    id:'st_' + now, season:Math.floor((now - 1) / 12) + 1, month:now, stage:'signup', deadline:now + 2,
    entrants:[], playerIn:false, rounds:[], result:null
  };
  t.entrants = makeEntrants(s, t, 7);
  x.tournament = t;
  pushHist(s, x, { kind:'tournament-start', title:'宗门大比开赛', text:'第 ' + t.season + ' 届宗门大比开赛，海选报名截止第 ' + t.deadline + ' 月。', gains:[], costs:[] });
  return t;
}
function simulateSectBracket(s, t, player){
  const seed = seedOf(s);
  const pool = arr(t.entrants).map(e => Object.assign({}, e));
  if(player) pool.push(player);
  let alive = pool.slice().sort((a, b) => h01(seed, 'sect-bracket:' + t.id + ':' + a.id) - h01(seed, 'sect-bracket:' + t.id + ':' + b.id));
  const rounds = [];
  const stageNames = ['淘汰赛', '半决赛', '决赛'];
  let playerOut = 0;
  for(let r = 0; r < 3; r++){
    const matches = [], winners = [];
    for(let i = 0; i < alive.length; i += 2){
      const a = alive[i], b = alive[i + 1];
      if(!b){ winners.push(a); continue; }
      const roll = h01(seed, 'sect-match:' + t.id + ':' + r + ':' + a.id + ':' + b.id);
      const pa = a.power * (0.75 + roll * 0.5);
      const pb = b.power * (0.75 + (1 - roll) * 0.5);
      const winner = pa >= pb ? a : b;
      const loser = winner === a ? b : a;
      matches.push({ a:a.id, aName:a.name, b:b.id, bName:b.name, winner:winner.id, winnerName:winner.name, upset:winner.power < loser.power });
      winners.push(winner);
      if(loser.isPlayer && !playerOut) playerOut = r + 1;
    }
    rounds.push({ round:r + 1, name:stageNames[r], matches });
    alive = winners;
  }
  const champion = alive[0] || null;
  if(champion && champion.isPlayer) playerOut = 0;
  return { rounds, champion, playerOut };
}
function closeTournamentNpc(s, t, now){
  const x = ensure(s);
  const sim = simulateSectBracket(s, t, null);
  t.stage = 'done';
  t.rounds = sim.rounds;
  t.result = {
    placement:0, upset:false, champion:sim.champion ? sim.champion.name : '',
    rounds:sim.rounds, gains:[], costs:[], text:'本届宗门大比落幕，' + (sim.champion ? sim.champion.name : '无名弟子') + '夺冠。'
  };
  x.lastResult = t.result;
  x.tournamentAt = t.month + 12;
  pushHist(s, x, { kind:'tournament-end', title:'宗门大比落幕', text:t.result.text, gains:[], costs:[] });
}
function tournamentInfo(s){
  const x = ensure(s);
  const now = nowMonth(s);
  const t = x.tournament;
  if(!t || t.stage === 'done'){
    return {
      active:false, stage:'idle', nextAt:x.tournamentAt, wait:Math.max(0, x.tournamentAt - now),
      bestPlace:x.bestPlace, lastResult:x.lastResult || null, canEnter:false, entrants:0, playerIn:false, rounds:[]
    };
  }
  return {
    active:true, id:t.id, season:t.season, month:t.month, stage:t.stage, deadline:t.deadline,
    wait:Math.max(0, t.deadline - now), entrants:arr(t.entrants).length, playerIn:!!t.playerIn,
    canEnter:t.stage === 'signup' && !t.playerIn, rounds:arr(t.rounds).slice(), result:t.result || null,
    bestPlace:x.bestPlace, lastResult:x.lastResult || null
  };
}
function enterTournament(s){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  if(x.destroyed) return { ok:false, msg:'宗门已灭，无法参加大比' };
  let t = x.tournament;
  if(!t || t.stage === 'done'){
    if(now < x.tournamentAt) return { ok:false, msg:'宗门大比尚未开赛（第 ' + x.tournamentAt + ' 月）' };
    t = startTournament(s, now);
  }
  if(t.stage !== 'signup') return { ok:false, msg:'本届大比报名已截止' };
  if(now > t.deadline){ closeTournamentNpc(s, t, now); return { ok:false, msg:'本届大比报名已截止' }; }
  if(t.playerIn) return { ok:false, msg:'你已经报名本届大比' };
  t.playerIn = true;
  const player = { id:'player', name:String(s.name || '你'), realm:clamp(Math.round(num(s.realm, 0)), 0, 8), power:playerPower(s), isPlayer:true };
  const sim = simulateSectBracket(s, t, player);
  const placement = sim.playerOut === 0 ? 1 : sim.playerOut === 1 ? 4 : sim.playerOut === 2 ? 3 : 2;
  const maxOppRealm = arr(t.entrants).reduce((m, e) => Math.max(m, num(e.realm, 0)), 0);
  const upset = placement === 1 && maxOppRealm > player.realm;
  const gains = [], costs = [];
  let text = '';
  if(placement === 1){
    const cGain = 60 + (upset ? 20 : 0), pGain = 30 + (upset ? 15 : 0), sGain = 80 + (upset ? 40 : 0);
    x.contribution += cGain; x.prestige += pGain; addStones(s, sGain);
    gains.push('宗门贡献 +' + cGain, '宗门声望 +' + pGain, '灵石 +' + sGain);
    bagAdd(s, 'qiPill', 2); gains.push('聚气散 ×2');
    x.bestPlace = 1;
    if(upset){
      gains.push('越级夺冠，当众打脸！');
      hype(s, '打脸', 'big', '越级夺冠！全场震惊！');
      text = '你以' + (player.realm + 1) + '阶修为越级夺冠！决赛对手比你高出一大截，却被你一拳轰下擂台！全场死寂，随后爆发出山呼海啸——「此子……恐怖如斯！」';
    } else {
      hype(s, '装逼', 'mid', '宗门大比夺冠！');
      text = '宗门大比决赛，你一路横推夺冠！掌门亲自赐下赏赐，全场弟子齐声高呼你的名字！';
    }
  } else if(placement === 2){
    x.contribution += 30; x.prestige += 12; addStones(s, 35);
    gains.push('宗门贡献 +30', '宗门声望 +12', '灵石 +35');
    if(!x.bestPlace || x.bestPlace > 2) x.bestPlace = 2;
    text = '宗门大比决赛惜败，屈居亚军。虽败犹荣，长老仍记下了你的名字。';
  } else if(placement === 3){
    x.contribution += 15; x.prestige += 5; addStones(s, 15);
    gains.push('宗门贡献 +15', '宗门声望 +5', '灵石 +15');
    if(!x.bestPlace || x.bestPlace > 3) x.bestPlace = 3;
    text = '宗门大比止步四强，你已崭露头角。';
  } else {
    x.contribution += 5; x.prestige += 1; addStones(s, 5);
    gains.push('宗门贡献 +5', '宗门声望 +1', '灵石 +5');
    if(!x.bestPlace) x.bestPlace = 4;
    text = '宗门大比首轮出局，但你在擂台上露了脸，得了一份安慰奖。';
  }
  t.stage = 'done';
  t.rounds = sim.rounds;
  t.result = {
    placement, upset, champion:sim.champion ? sim.champion.name : '', rounds:sim.rounds,
    gains:gains.slice(), costs:costs.slice(), text
  };
  x.lastResult = t.result;
  x.tournamentAt = t.month + 12;
  x.seq += 1;
  politicsRep(s, placement === 1 ? 4 : 1, worldIdOf(s));
  pushHist(s, x, { kind:'tournament', title:'宗门大比 · ' + (placement === 1 ? (upset ? '越级夺冠' : '夺冠') : placement === 2 ? '亚军' : placement === 3 ? '四强' : '首轮'), text, gains:gains.slice(), costs:costs.slice() });
  echo(s, 'v9_sect_tournament_' + t.id, '宗门大比落幕', text, 4);
  return { ok:true, placement, upset, champion:sim.champion ? { id:sim.champion.id, name:sim.champion.name } : null, rounds:sim.rounds, gains, costs, text, bestPlace:x.bestPlace };
}

function createWar(s, rival, kind, now){
  const x = ensure(s);
  const fac = FACILITIES[hash(seedOf(s) + '|war-fac|' + rival.id + ':' + now) % FACILITIES.length];
  const war = {
    id:'war_' + now + '_' + rival.id + '_' + (x.seq + 1), rivalId:rival.id, rivalName:rival.name, kind:kind || 'raid',
    month:now, deadline:now + 3, status:'pending', facilityId:fac.id, gains:[], costs:[],
    text:kind === 'revenge' ? (rival.name + '灭你山门，如今轮到你上门讨债！') : (kind === 'challenge' ? ('你带人踢馆' + rival.name + '，对方仓促应战！') : (rival.name + '上门踢馆，点名要你应战！'))
  };
  x.wars.push(war);
  if(x.wars.length > 12) x.wars.splice(0, x.wars.length - 12);
  x.seq += 1;
  return war;
}
function resolveWar(s, war, now, forced){
  const x = ensure(s);
  const rival = x.rivals.find(r => r.id === war.rivalId) || { id:war.rivalId, name:war.rivalName, power:120, alive:true, grudge:0, relation:-20 };
  const seed = seedOf(s);
  const roll = unit(seed, 'sect-war:' + war.id + ':' + war.month);
  const pPow = playerPower(s);
  const rPow = Math.max(30, num(rival.power, 100));
  const win = forced === 'lose' ? false : (forced === 'win' ? true : pPow * (0.9 + roll * 0.3) >= rPow);
  const gains = [], costs = [];
  const fac = x.facilities[war.facilityId] || x.facilities.mine;
  let text = '';
  if(win){
    rival.alive = false; rival.conqueredAt = now; rival.relation = -100; rival.grudge = 0;
    const stoneGain = 40 + Math.floor(rPow / 5);
    const pGain = 8 + Math.floor(rPow / 20);
    const cGain = 20 + Math.floor(rPow / 10);
    addStones(s, stoneGain); x.prestige += pGain; x.contribution += cGain;
    gains.push('吞并' + rival.name, '灵石 +' + stoneGain, '宗门声望 +' + pGain, '宗门贡献 +' + cGain);
    if(x.disciples.length < 12){
      const d = makeDisciple(s, rPow >= 200 ? 'tianjiao' : 'normal', 'annex_' + rival.id + '_' + now, {
        name:rival.name + '降徒', skill:clamp(20 + Math.floor(rPow / 10), 0, 100), loyalty:42, role:'新附弟子'
      });
      x.disciples.push(d);
      syncCrewDisciple(s, d);
      gains.push('收编弟子 ' + d.name);
    }
    if(fac && fac.lv < 5){ fac.lv += 1; gains.push('产业并入：' + fac.name + ' Lv.' + fac.lv); }
    const frag = grantFragment(s, 1);
    gains.push(frag ? '帝经残页 +1' : '功法残卷（待诸天系统承接）');
    if(war.kind === 'revenge' || (x.revenge && x.revenge.targetId === rival.id && x.revenge.status === 'open')){
      if(x.revenge){ x.revenge.status = 'avenged'; }
      x.destroyed = false;
      x.prestige += 20;
      gains.push('灭门之仇得报', '宗门声望 +20');
      hype(s, '打脸', 'big', '灭门复仇成功！' + rival.name + '灰飞烟灭！');
      text = '你踏平' + rival.name + '山门，昔日灭门之仇今日得报！' + rival.name + '跪地求饶也没用——全场围观修士倒吸凉气：「他居然真的做到了！」';
    } else {
      hype(s, '打脸', 'mid', '踢馆成功！吞并' + rival.name + '！');
      text = '你带人踏破' + rival.name + '山门，对方宗主当场认输！吞并其弟子、产业与功法，宗门声势大振！';
    }
    war.status = 'won';
    combatSettle(s, { win:true, id:'v9sect_' + war.id, name:rival.name, source:'sect' });
    politicsRep(s, 3 + Math.floor(rPow / 40), worldIdOf(s));
  } else {
    const pLoss = 5 + Math.floor(rPow / 50);
    const sLoss = 20 + Math.floor(rPow / 10);
    x.prestige = Math.max(0, x.prestige - pLoss);
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - sLoss));
    costs.push('宗门声望 -' + pLoss, '灵石 -' + sLoss);
    if(fac && fac.lv > 1){ fac.lv -= 1; costs.push('产业受损：' + fac.name + ' Lv.' + fac.lv); }
    rival.grudge = num(rival.grudge, 0) + 1;
    rival.relation = clamp(num(rival.relation, -10) - 5, -100, 100);
    gains.push('看清' + rival.name + '的路数');
    if(x.prestige <= 0 && x.rank >= 2 && !x.destroyed){
      x.destroyed = true;
      x.revenge = { targetId:rival.id, targetName:rival.name, month:now, status:'open' };
      x.rank = 0; x.title = RANKS[0].title;
      costs.push('宗门被灭', '复仇线开启：' + rival.name);
      text = rival.name + '攻破山门，宗门基业毁于一旦！你带着残部逃出，立誓他日踏平' + rival.name + '，血债血偿！';
      pushHist(s, x, { kind:'destroyed', title:'宗门被灭 · 复仇线开启', text, gains:gains.slice(), costs:costs.slice() });
    } else {
      text = rival.name + '技高一筹，你带伤退回山门。弟子折损、产业受损，这笔账记下了！';
    }
    war.status = 'lost';
    combatSettle(s, { win:false, id:'v9sect_' + war.id, name:rival.name, source:'sect' });
  }
  war.gains = gains.slice(); war.costs = costs.slice(); war.text = text; war.resolvedAt = now;
  pushHist(s, x, { kind:'war', title:(win ? '踢馆大胜 · ' : '护宗失利 · ') + rival.name, text, gains:gains.slice(), costs:costs.slice() });
  echo(s, 'v9_sect_war_' + war.id, '宗门战报', text, 4);
  return { ok:true, win, war, text, gains, costs };
}
function defend(s, rivalId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  if(x.destroyed) return { ok:false, msg:'宗门已灭，先向' + (x.revenge ? x.revenge.targetName : '仇敌') + '复仇' };
  let war = null;
  if(rivalId){
    war = x.wars.find(w => w.status === 'pending' && w.rivalId === rivalId);
    if(!war){
      const rival = x.rivals.find(r => r.id === rivalId);
      if(!rival) return { ok:false, msg:'没有这个敌宗' };
      if(!rival.alive) return { ok:false, msg:rival.name + '已被吞并' };
      war = createWar(s, rival, 'raid', now);
    }
  } else {
    war = x.wars.find(w => w.status === 'pending');
    if(!war){
      const rival = x.rivals.find(r => r.alive);
      if(!rival) return { ok:false, msg:'诸天敌宗已被扫平，无人敢来踢馆' };
      war = createWar(s, rival, 'raid', now);
    }
  }
  return resolveWar(s, war, now);
}
function attack(s, rivalId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const rival = x.rivals.find(r => r.id === rivalId);
  if(!rival) return { ok:false, msg:'没有这个敌宗' };
  if(!rival.alive) return { ok:false, msg:rival.name + '已被吞并' };
  if(x.wars.some(w => w.status === 'pending' && w.rivalId === rival.id)) return { ok:false, msg:rival.name + '已经上门叫阵，先应战' };
  const kind = x.revenge && x.revenge.targetId === rival.id && x.revenge.status === 'open' ? 'revenge' : 'challenge';
  const war = createWar(s, rival, kind, now);
  return resolveWar(s, war, now);
}

function recruit(s, opt){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  if(x.destroyed) return { ok:false, msg:'宗门已灭，无山门可收徒' };
  if(x.disciples.length >= 12) return { ok:false, msg:'弟子已满 12 人，先遣散或等其出师' };
  let qid = 'normal';
  if(typeof opt === 'string') qid = QUALITY_ALIAS[opt] || 'normal';
  else if(opt && typeof opt === 'object') qid = QUALITY_ALIAS[opt.quality || opt.type] || 'normal';
  const q = QUALITIES[qid] || QUALITIES.normal;
  if(num(s.stones, 0) < q.cost) return { ok:false, msg:'灵石不足（招收' + q.name + '弟子需 ' + q.cost + '）' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - q.cost));
  x.seq += 1;
  const d = makeDisciple(s, q.id, 'recruit_' + x.seq + '_' + nowMonth(s));
  x.disciples.push(d);
  syncCrewDisciple(s, d);
  const gains = ['新弟子：' + d.name + '（' + q.name + '）'], costs = ['灵石 -' + q.cost];
  const text = '你收下' + q.name + '弟子' + d.name + '，天赋「' + d.talent + '」。' + q.desc;
  pushHist(s, x, { kind:'recruit', title:'收徒 · ' + d.name, text, gains:gains.slice(), costs:costs.slice(), disciple:d.id });
  hype(s, '收服', q.id === 'tianjiao' ? 'mid' : 'small', '收徒成功：' + d.name + '！');
  return { ok:true, disciple:d, text, gains, costs };
}
function upgradeFacility(s, id){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const def = FACILITIES.find(f => f.id === id);
  const row = x.facilities[id];
  if(!def || !row) return { ok:false, msg:'没有这处产业' };
  if(row.lv >= 5) return { ok:false, msg:def.name + '已升至满级' };
  const costStones = def.baseCost * row.lv;
  const costContrib = 10 * row.lv;
  if(num(s.stones, 0) < costStones) return { ok:false, msg:'灵石不足（需 ' + costStones + '）' };
  if(x.contribution < costContrib) return { ok:false, msg:'宗门贡献不足（需 ' + costContrib + '）' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - costStones));
  x.contribution -= costContrib;
  row.lv += 1;
  const gains = ['产业升级：' + def.name + ' Lv.' + row.lv], costs = ['灵石 -' + costStones, '宗门贡献 -' + costContrib];
  const text = def.name + '扩建至 Lv.' + row.lv + '，每月产出提升。';
  pushHist(s, x, { kind:'facility', title:'产业升级 · ' + def.name, text, gains:gains.slice(), costs:costs.slice() });
  return { ok:true, lv:row.lv, text, gains, costs };
}

function monthlyStep(s, x, month){
  const seed = seedOf(s);
  if(x.destroyed){
    return;
  }
  const fac = x.facilities;
  const mineLv = fac.mine ? fac.mine.lv : 1;
  const fieldLv = fac.field ? fac.field.lv : 1;
  const alchemyLv = fac.alchemy ? fac.alchemy.lv : 1;
  const caravanLv = fac.caravan ? fac.caravan.lv : 1;
  const arenaLv = fac.arena ? fac.arena.lv : 1;
  addStones(s, 4 * mineLv + 3 * caravanLv);
  bagAdd(s, 'lingcao', fieldLv);
  bagAdd(s, 'qiPill', Math.max(1, Math.floor(alchemyLv / 2)));
  x.prestige += Math.max(1, Math.floor(arenaLv / 2));
  x.contribution += 2 + Math.floor(x.rank / 2) + (arenaLv >= 3 ? 1 : 0);
  if(caravanLv > 0){
    const wid = worldIdOf(s);
    const res = worldRes(wid)[0];
    tradeAdjust(s, wid, res, 1, -1, '宗门商队');
  }
  x.disciples.forEach(d => {
    if(!d.alive) return;
    const q = QUALITIES[d.quality] || QUALITIES.normal;
    let growth = (1 + q.growth * 0.6) * (1 + arenaLv * 0.15) * (d.loyalty >= 60 ? 1.15 : 1);
    if(q.late && month - num(d.joinedAt, month) >= 6) growth *= 1.8;
    d.skill = clamp(Math.round(d.skill + growth), 0, 100);
    d.loyalty = clamp(d.loyalty + (d.loyalty < 60 ? 1 : 0) - (d.trouble > 0 ? 1 : 0), 0, 100);
    d.lastGrowAt = month;
    const nextRealmNeed = (d.realm + 1) * 18;
    if(d.realm < 8 && d.skill >= nextRealmNeed){
      d.realm += 1;
      x.contribution += 2;
      pushHist(s, x, { kind:'disciple-break', title:'弟子突破 · ' + d.name, text:d.name + '在演武场突破至第 ' + (d.realm + 1) + ' 阶，宗门贡献 +2。', gains:['弟子突破'], costs:[], disciple:d.id });
    }
    if(unit(seed, 'trouble:' + d.id + ':' + month) < 0.04 && d.loyalty < 70){
      d.trouble += 1; d.loyalty = clamp(d.loyalty - 5, 0, 100);
      x.prestige = Math.max(0, x.prestige - 1);
      pushHist(s, x, { kind:'disciple-trouble', title:'弟子惹事 · ' + d.name, text:d.name + '在外与人争执，宗门声望 -1，忠诚 -5。', gains:[], costs:['宗门声望 -1'], disciple:d.id });
    }
  });
  if(x.disciples.length < 12 && unit(seed, 'join:' + month) < 0.06){
    const d = makeDisciple(s, unit(seed, 'join-q:' + month) < 0.3 ? 'fanjian' : 'normal', 'join_' + month, { loyalty:45, skill:10, role:'投奔弟子' });
    x.disciples.push(d);
    pushHist(s, x, { kind:'disciple-join', title:'弟子来投 · ' + d.name, text:d.name + '慕名来投，愿入山门修行。', gains:['新弟子：' + d.name], costs:[], disciple:d.id });
  }
  x.rivals.forEach(r => {
    if(!r.alive) return;
    if(x.wars.some(w => w.status === 'pending' && w.rivalId === r.id)) return;
    if(unit(seed, 'raid:' + r.id + ':' + month) < 0.05 + r.grudge * 0.01){
      const war = createWar(s, r, 'raid', month);
      pushHist(s, x, { kind:'war-start', title:'敌宗踢馆 · ' + r.name, text:war.text, gains:[], costs:[] });
    }
  });
  x.wars.forEach(w => {
    if(w.status === 'pending' && month > w.deadline){
      const res = resolveWar(s, w, month, 'lose');
      if(res && res.ok){ /* history already pushed */ }
    }
  });
  if(!x.tournament || x.tournament.stage === 'done'){
    if(month >= x.tournamentAt) startTournament(s, month);
  } else if(x.tournament.stage === 'signup' && month > x.tournament.deadline){
    closeTournamentNpc(s, x.tournament, month);
  }
}
function tick(s, now){
  const x = ensure(s);
  if(!x) return 0;
  const m = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(x.lastTick >= m) return 0;
  if(!hasSect(s, x)){
    x.lastTick = m;
    return 0;
  }
  let changed = 0;
  const start = Math.max(x.lastTick + 1, m - 23);
  for(let month = start; month <= m; month++){
    monthlyStep(s, x, month);
    changed++;
  }
  x.lastTick = m;
  return changed;
}
function onPlotResolved(s, tplId, idx, gains, costs){
  if(!s || !s.created) return;
  const x = ensure(s);
  if(!hasSect(s, x)) return;
  const g = arr(gains).length;
  x.contribution += 2 + g;
  if(g) x.prestige += 1;
}
function onArenaWin(s, info){
  if(!s || !s.created) return;
  const x = ensure(s);
  if(!x || x.destroyed || !hasSect(s, x)) return;
  x.contribution += info && info.overlevel ? 6 : 3;
  x.prestige += info && info.overlevel ? 3 : 1;
}

function hasSect(s, x){
  if(!s || !s.created) return false;
  if(s.sect && s.sect !== 'wanderer') return true;
  if(s.v6Sect && (s.v6Sect.sectId || arr(s.v6Sect.disciples).length || num(s.v6Sect.monthlyPlan && s.v6Sect.monthlyPlan.reputation, 0))) return true;
  if(num(s.sectMerit, 0) > 0 || found(s, 'sect')) return true;
  return !!(x && (num(x.rank, 0) > 0 || num(x.contribution, 0) > 0 || num(x.prestige, 0) > 0 || arr(x.disciples).length || arr(x.wars).length || arr(x.history).length));
}

function visible(s){
  s = stateNow(s);
  return hasSect(s, s && s.v9Sect);
}

function bar(cur, need){
  const pct = need > 0 ? Math.min(100, Math.round(cur / need * 100)) : 100;
  return '<div class="v8-meta">进度 ' + Math.min(cur, need) + ' / ' + need + '（' + pct + '%）</div>';
}
function panelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const x = ensure(s);
  const E = esc;
  const now = nowMonth(s);
  const next = RANKS[x.rank + 1];
  const check = next ? promoteCheck(s, x, next) : null;
  const rankCard = '<div class="v8-card"><div class="v8-card-head"><b>宗门地位 · ' + E(x.title) + '</b><span>第 ' + (x.rank + 1) + ' / ' + RANKS.length + ' 阶</span></div>' +
    '<div class="v8-tags"><span class="v8-tag">贡献 ' + x.contribution + '</span><span class="v8-tag">声望 ' + x.prestige + '</span><span class="v8-tag">大比最佳 ' + (x.bestPlace ? (x.bestPlace === 1 ? '冠军' : x.bestPlace === 2 ? '亚军' : x.bestPlace === 3 ? '四强' : '参与') : '未参赛') + '</span><span class="v8-tag">战力 ' + playerPower(s) + '</span></div>' +
    (x.destroyed ? '<div class="v8-note">宗门已被灭门。复仇目标：' + E(x.revenge ? x.revenge.targetName : '未知') + '（' + (x.revenge && x.revenge.status === 'avenged' ? '已复仇' : '未复仇') + '）</div>' :
      next ? '<div class="v8-note">下一阶：<b>' + E(next.title) + '</b> · ' + E(next.desc) + '</div>' +
        '<div class="v8-row"><b>境界</b><span>' + (num(s.realm, 0) + 1) + ' / ' + (next.realm + 1) + ' 阶</span></div>' + bar(num(s.realm, 0), next.realm) +
        '<div class="v8-row"><b>贡献</b><span>' + x.contribution + ' / ' + next.contribution + '</span></div>' + bar(x.contribution, next.contribution) +
        '<div class="v8-row"><b>声望</b><span>' + x.prestige + ' / ' + next.prestige + '</span></div>' + bar(x.prestige, next.prestige) +
        (next.place > 0 ? '<div class="v8-row"><b>大比名次</b><span>' + (next.place === 1 ? '需夺冠' : next.place === 2 ? '需进决赛' : '需进四强') + '</span></div>' : '') +
        (next.id === 'unify' ? '<div class="v8-row"><b>吞并敌宗</b><span>' + conqueredCount(x) + ' / 3</span></div>' : '') +
        '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v9sect="promote"' + (check && check.ok ? '' : ' disabled') + '>' + (check && check.ok ? '晋升' + E(next.title) : '晋升条件未满') + '</button></div>' +
        (check && !check.ok ? '<div class="v8-meta">' + E(check.lack.join('；')) + '</div>' : '') :
      '<div class="v8-note">你已一统诸天，万宗来朝！</div>') +
    '</div>';
  const ti = tournamentInfo(s);
  const tCard = '<div class="v8-card"><div class="v8-card-head"><b>宗门大比</b><span>' + (ti.active ? '第 ' + ti.season + ' 届 · ' + (ti.stage === 'signup' ? '报名中' : ti.stage) : '下一届第 ' + ti.nextAt + ' 月') + '</span></div>' +
    (ti.active ? '<div class="v8-note">报名截止第 ' + ti.deadline + ' 月（还有 ' + ti.wait + ' 月）· 参赛 ' + ti.entrants + ' 人。淘汰赛 → 半决赛 → 决赛，越级夺冠当众打脸！</div>' +
      (ti.canEnter ? '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v9sect="enterTournament">报名参赛</button></div>' : '<div class="v8-meta">' + (ti.playerIn ? '你已报名，本届大比已落幕。' : '本届报名已截止。') + '</div>') :
      '<div class="v8-note">距下一届宗门大比还有 ' + ti.wait + ' 月。每 12 月一届，夺冠可晋升真传以上。</div>') +
    (ti.lastResult ? '<div class="v8-note">上届结果：' + E(ti.lastResult.text || '') + '</div>' : '') +
    '</div>';
  const aliveRivals = x.rivals.filter(r => r.alive);
  const pendingWars = x.wars.filter(w => w.status === 'pending');
  const warHtml = pendingWars.map(w => '<div class="v8-row"><b>' + E(w.rivalName) + ' 踢馆</b><span>' + E(w.text) + '<button type="button" class="v8-inline-btn" data-v9sect="defend" data-rival="' + E(w.rivalId) + '">应战</button></span></div>').join('');
  const rivalHtml = x.rivals.map(r => '<div class="v8-row"><b>' + E(r.name) + (r.alive ? '' : '（已吞并）') + '</b><span>战力 ' + r.power + ' · 怨气 ' + r.grudge + (r.alive ? ' <button type="button" class="v8-inline-btn" data-v9sect="attack" data-rival="' + E(r.id) + '">踢馆</button>' : '') + '</span></div>').join('');
  const rivalCard = '<div class="v8-card"><div class="v8-card-head"><b>敌宗与踢馆</b><span>存活 ' + aliveRivals.length + ' / ' + x.rivals.length + '</span></div>' +
    (x.revenge && x.revenge.status === 'open' ? '<div class="v8-note">复仇线：踏平' + E(x.revenge.targetName) + '，为被灭宗门讨回血债！</div>' : '') +
    (warHtml || '<div class="v8-note">眼下没有敌宗上门。胜则吞并弟子、产业与功法；败则掉声望、失产业。</div>') + rivalHtml + '</div>';
  const alive = x.disciples.filter(d => d.alive);
  const discHtml = x.disciples.map(d => '<div class="v8-row"><b>' + E(d.name) + ' · ' + E(d.qualityName) + '</b><span>' + (d.alive ? '忠诚 ' + d.loyalty + ' · 修为 ' + d.skill + ' · 第 ' + (d.realm + 1) + ' 阶' : '已离山') + '</span></div>').join('');
  const recruitBtns = Object.keys(QUALITIES).map(k => {
    const q = QUALITIES[k];
    return '<button type="button" class="v8-btn" data-v9sect="recruit" data-quality="' + k + '"' + (x.disciples.length >= 12 || num(s.stones, 0) < q.cost ? ' disabled' : '') + '>招' + E(q.name) + '（' + q.cost + ' 石）</button>';
  }).join('');
  const discCard = '<div class="v8-card"><div class="v8-card-head"><b>弟子 · ' + alive.length + ' / ' + x.disciples.length + '</b><span>助战战力 ' + aidPower(s) + '</span></div>' +
    '<div class="v8-note">弟子按月修炼、突破、惹事、来投，并在踢馆与大比中助战。</div>' +
    (discHtml || '<div class="v8-empty">山门还没有弟子，先收一名徒弟。</div>') +
    '<div class="v8-actions">' + recruitBtns + '</div></div>';
  const facHtml = FACILITIES.map(f => {
    const row = x.facilities[f.id];
    const costS = f.baseCost * row.lv, costC = 10 * row.lv;
    return '<div class="v8-row"><b>' + E(f.name) + ' Lv.' + row.lv + '</b><span>' + E(f.output) + ' · 升级需 ' + costS + ' 石 + ' + costC + ' 贡献 <button type="button" class="v8-inline-btn" data-v9sect="upgrade" data-id="' + f.id + '"' + (row.lv >= 5 ? ' disabled' : '') + '>' + (row.lv >= 5 ? '满级' : '升级') + '</button></span></div>';
  }).join('');
  const facCard = '<div class="v8-card"><div class="v8-card-head"><b>宗门产业</b><span>每月产出 · 可被袭击</span></div>' + facHtml + '</div>';
  const exHtml = EXCHANGES.map(e => '<button type="button" class="v8-btn" data-v9sect="exchange" data-id="' + e.id + '"' + (x.contribution < e.cost ? ' disabled' : '') + '>' + E(e.name) + '（' + e.cost + ' 贡献）</button>').join('');
  const exCard = '<div class="v8-card"><div class="v8-card-head"><b>贡献兑换</b><span>宗门贡献 → 帝经 / 神兵 / 丹方</span></div><div class="v8-note">贡献可换帝经残页、神兵器材、丹方与灵石，直接接入诸天系统。</div><div class="v8-actions">' + exHtml + '</div></div>';
  const histHtml = x.history.slice(0, 6).map(h => '<div class="v8-row"><b>' + E(h.title) + '</b><span>第 ' + h.at + ' 月 · ' + E(h.text || '') + '</span></div>').join('');
  const histCard = '<div class="v8-card"><div class="v8-card-head"><b>宗门近事</b><span>最多 40 条</span></div>' + (histHtml || '<div class="v8-empty">山门初立，还没有留下大事。</div>') + '</div>';
  return '<section id="v9SectPanel" class="v8-panel" data-v9panel="sect">' + rankCard + tCard + rivalCard + discCard + facCard + exCard + histCard + '</section>';
}
function refresh(s){
  const body = document.querySelector('#modalRoot .modal-body[data-v9panel="sect"]');
  if(!body) return;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
}
function openPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  ensure(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>宗门崛起 · 山门霸业</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v9panel="sect">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起宗门</button></div>', false);
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v9sect]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = stateNow();
  if(!s) return;
  const act = el.getAttribute('data-v9sect');
  let res = null;
  if(act === 'promote') res = promote(s);
  else if(act === 'enterTournament') res = enterTournament(s);
  else if(act === 'defend') res = defend(s, el.getAttribute('data-rival') || '');
  else if(act === 'attack') res = attack(s, el.getAttribute('data-rival') || '');
  else if(act === 'recruit') res = recruit(s, { quality:el.getAttribute('data-quality') || 'normal' });
  else if(act === 'upgrade') res = upgradeFacility(s, el.getAttribute('data-id') || '');
  else if(act === 'exchange') res = exchange(s, el.getAttribute('data-id') || '');
  if(res && typeof window.toast === 'function'){ try { window.toast(res.ok ? (res.text || '已办妥') : (res.msg || '未能办成')); } catch(_){} }
  try { if(window.saveState) saveState(); } catch(_){}
  refresh(s);
  try { if(window.__v6AfterAction) window.__v6AfterAction(); } catch(_){}
}
function boot(){ document.addEventListener('click', handleClick, true); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V9Sect = {
  version:'9.0.0', RANKS, FACILITIES, QUALITIES, EXCHANGES,
  ensure, tick, visible, promote, promoteCheck, tournamentInfo, enterTournament,
  defend, attack, recruit, upgradeFacility, exchange, aidPower, playerPower,
  onPlotResolved, onArenaWin, panelHtml, openPanel
};
})();
