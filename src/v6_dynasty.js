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
function pick(list, seed, key){ return list[Math.floor(h01(seed, key) * list.length) % list.length]; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function currentGen(s){ return Math.max(1, Math.round(num(s && s.generation, 1))); }
function json(v){ return JSON.parse(JSON.stringify(v)); }

const SURNAMES = ['顾','陆','沈','闻','苏','秦','叶','白','谢','萧','洛','程','许','林','贺','裴'];
const GIVEN = ['照夜','听雪','问川','枕流','归舟','长歌','无衣','鹿鸣','青鸾','星阑','照野','临渊','清和','知微','观澜','怀瑾'];
const TRAITS = ['守诺','惜物','护短','耐苦','好问','记仇','敢断','念旧'];
const HOUSES = ['青瓦旧宅','临河药铺','祖传木匣','旧年田契','半册家谱','灶下铜锁','山脚桑田'];
const OBLIGATIONS = ['旧宅修缮','祖坟祭扫','故交药债','族中孤幼','欠下的人情','未还的借据'];
const HEIRLOOMS = [
  { id:'old_seal', name:'旧铜印', desc:'印面磨得发亮，盖在契纸上仍能认出一半旧姓。', effect:'家族交涉时多一分底气' },
  { id:'ink_ledger', name:'墨线账册', desc:'每一页都记着谁欠过这个家一顿饭、一条路或一条命。', effect:'能看清一笔旧债的来路' },
  { id:'jade_comb', name:'青玉断梳', desc:'梳齿缺了一角，缺口里藏着旧年离别时留下的一点朱砂。', effect:'家书与旧物更容易被认出' },
  { id:'iron_key', name:'铁钥', desc:'钥匙没有配锁，握久了却会记起一间旧屋的门槛。', effect:'衰落时仍能保住一处落脚地' },
  { id:'cloth_banner', name:'旧布家旗', desc:'旗角的线已经散开，仍有人认得上面那一道针脚。', effect:'家族声望受损时减缓一分' }
];

function nameFor(seed, key){
  const surname = SURNAMES[hash(seed + '|surname|' + key) % SURNAMES.length];
  const given = GIVEN[hash(seed + '|given|' + key) % GIVEN.length];
  return surname + given;
}
function houseName(s, seed){
  const surname = String((s && s.name) || '尘').trim().slice(0, 1) || '尘';
  return surname + '氏';
}
function headId(s){
  const gen = currentGen(s);
  return 'head_' + gen + '_' + (hash(seedOf(s) + '|head|' + gen).toString(36).slice(0, 5));
}
function makeMember(s, id, name, relation, generation, opts){
  opts = opts || {};
  return {
    id, name, relation, generation:Math.max(0, Math.round(num(generation, currentGen(s)))),
    parentId:opts.parentId || '', alive:opts.alive !== false, role:opts.role || relation,
    ageMonths:Math.max(0, Math.round(num(opts.ageMonths, generation < currentGen(s) ? 55 * 12 : 18 * 12))),
    traits:(opts.traits || []).slice(0, 3), note:String(opts.note || ''), npcId:opts.npcId || ''
  };
}

function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  const seed = seedOf(s);
  const gen = currentGen(s);
  if(!s.v6Dynasty || typeof s.v6Dynasty !== 'object'){
    const traitRows = [];
    for(let i = 0; i < 3; i++){ const t = pick(TRAITS, seed, 'dyn-trait|' + i); if(traitRows.indexOf(t) < 0) traitRows.push(t); }
    const heirlooms = [];
    const hCount = 1 + (hash(seed + '|dyn-heirloom-count') % 2);
    for(let i = 0; i < hCount; i++){
      const def = pick(HEIRLOOMS, seed, 'dyn-heirloom|' + i);
      if(heirlooms.some(x => x.id === def.id)) continue;
      heirlooms.push({ id:def.id, name:def.name, desc:def.desc, effect:def.effect, status:'held', since:nowMonth(s) });
    }
    const obligations = [];
    const oCount = 1 + (hash(seed + '|dyn-ob-count') % 2);
    for(let i = 0; i < oCount; i++){
      const title = pick(OBLIGATIONS, seed, 'dyn-ob|' + i);
      obligations.push({
        id:'ob_' + hash(seed + '|ob-id|' + i).toString(36),
        title, desc:'旧账已经送到门前，拖得越久，知道的人越多。',
        dueAt:nowMonth(s) + 6 + (hash(seed + '|ob-due|' + i) % 18),
        status:'open', cost:12 + (hash(seed + '|ob-cost|' + i) % 18)
      });
    }
    s.v6Dynasty = {
      house:houseName(s, seed), members:[], traits:traitRows, heirlooms, prestige:8 + (hash(seed + '|dyn-prestige') % 8),
      obligations, heir:'', history:[]
    };
  }
  const x = s.v6Dynasty;
  if(!x.house) x.house = houseName(s, seed);
  if(!Array.isArray(x.members)) x.members = [];
  if(!Array.isArray(x.traits)) x.traits = [];
  if(!Array.isArray(x.heirlooms)) x.heirlooms = [];
  if(!Array.isArray(x.obligations)) x.obligations = [];
  if(!Array.isArray(x.history)) x.history = [];
  if(typeof x.prestige !== 'number' || !Number.isFinite(x.prestige)) x.prestige = 8;

  const ensureMember = row => {
    if(!row || !row.id) return;
    if(!x.members.some(m => m.id === row.id)) x.members.push(row);
  };
  const oldAncestry = Array.isArray(s.ancestry) ? s.ancestry.slice(-2) : [];
  oldAncestry.forEach((row, i) => {
    if(!row || !row.name) return;
    const ag = Math.max(0, gen - oldAncestry.length + i);
    ensureMember(makeMember(s, 'anc_' + ag + '_' + (hash(String(row.name) + i).toString(36).slice(0, 4)), row.name, i === oldAncestry.length - 1 ? '父辈' : '祖辈', ag, { alive:false, role:'先代', note:row.label || '旧谱所载' }));
  });
  if(gen > 1) ensureMember(makeMember(s, 'anc_' + (gen - 1), nameFor(seed, 'ancestor'), '父辈', gen - 1, { alive:false, role:'先代', note:'家谱里留下的上一代名字' }));
  const hid = headId(s);
  ensureMember(makeMember(s, hid, String(s.name || nameFor(seed, 'head')), '当代家主', gen, { alive:true, role:'家主', ageMonths:num(s.ageMonths, 0), traits:x.traits.slice(0, 2), note:'正在续写这一代家谱的人' }));
  (Array.isArray(s.partners) ? s.partners : []).slice(0, 3).forEach((id, i) => {
    const npc = (Array.isArray(s.npcs) ? s.npcs : []).find(n => n && n.id === id);
    if(npc) ensureMember(makeMember(s, 'kin_partner_' + npc.id, npc.name, '道侣', gen, { alive:npc.alive !== false, role:'同谱人', ageMonths:npc.ageMonths, npcId:npc.id, note:'与你共同承担家门冷暖的人' }));
  });
  (Array.isArray(s.disciples) ? s.disciples : []).slice(0, 4).forEach(id => {
    const npc = (Array.isArray(s.npcs) ? s.npcs : []).find(n => n && n.id === id);
    if(npc) ensureMember(makeMember(s, 'kin_disciple_' + npc.id, npc.name, '弟子', gen, { alive:npc.alive !== false, role:'门内后辈', ageMonths:npc.ageMonths, npcId:npc.id, note:'虽非血亲，已写入家谱旁支' }));
  });
  let heir = x.members.find(m => m && m.id === x.heir && m.alive);
  if(!heir){
    heir = x.members.find(m => m && m.alive && m.generation === gen + 1 && m.id.indexOf('heir_') === 0);
  }
  if(!heir){
    heir = makeMember(s, 'heir_' + gen, nameFor(seed, 'heir|' + gen), '候选继承人', gen + 1, {
      alive:true, role:'后辈', ageMonths:0, traits:x.traits.slice(0, 1), note:'尚未经历风霜，却已被写进家谱的下一行'
    });
    x.members.push(heir);
  }
  x.heir = heir.id;
  x.members = x.members.filter(m => m && typeof m === 'object' && m.id && Number.isFinite(Number(m.generation)));
  x.members.forEach(m => {
    m.generation = Math.max(0, Math.round(Number(m.generation) || gen));
    m.alive = m.alive !== false;
    if(!Array.isArray(m.traits)) m.traits = [];
  });
  const minGen = Math.max(0, gen - 1);
  x.members = x.members.filter(m => m.generation >= minGen && m.generation <= gen + 1).slice(-24);
  if(!x.members.some(m => m.id === hid)) x.members.push(makeMember(s, hid, String(s.name || '无名'), '当代家主', gen, { alive:true, role:'家主' }));
  if(!x.members.some(m => m.id === x.heir && m.alive)) x.heir = (x.members.find(m => m.alive && m.generation === gen + 1) || x.members.find(m => m.alive && m.id !== hid) || { id:'' }).id;
  x.traits = x.traits.filter(Boolean).slice(0, 5);
  x.heirlooms = x.heirlooms.filter(h => h && h.id).slice(0, 8);
  x.obligations = x.obligations.filter(o => o && o.id).slice(0, 8);
  x.history = x.history.filter(h => h && typeof h === 'object').slice(0, 30);
  x.prestige = clamp(Math.round(num(x.prestige, 8)), 0, 100);
  return x;
}

function pushHistory(x, row){
  x.history.unshift(Object.assign({ at:row.at || 0 }, row));
  x.history = x.history.slice(0, 30);
}
function currentHead(s){
  const x = ensure(s);
  if(!x) return null;
  return x.members.find(m => m.id === headId(s)) || x.members.find(m => m.role === '家主') || null;
}
function heirMember(s){
  const x = ensure(s);
  if(!x) return null;
  return x.members.find(m => m.id === x.heir) || x.members.find(m => m.alive && m.generation === currentGen(s) + 1) || null;
}

function chooseHeir(s, id){
  const x = ensure(s);
  if(!x) return { ok:false, msg:'家谱尚未展开。' };
  const row = x.members.find(m => m.id === id && m.alive);
  if(!row) return { ok:false, msg:'这位家人已经不在谱中。' };
  if(row.id === headId(s)) return { ok:false, msg:'当代家主不能把自己列为继承人。' };
  if(row.generation > currentGen(s) + 1) return { ok:false, msg:'只能从近三代中选定继承人。' };
  x.heir = row.id;
  pushHistory(x, { at:nowMonth(s), kind:'heir', title:'立下继承人', text:`${row.name}的名字被移到家主名册右侧，族中有人松了口气，也有人开始掂量这份分量。` });
  return { ok:true, heir:row };
}

function payObligation(s, id){
  const x = ensure(s);
  if(!x) return { ok:false };
  const ob = x.obligations.find(o => o.id === id && o.status === 'open');
  if(!ob) return { ok:false, msg:'这笔旧账已经不在原处。' };
  if(num(s.stones, 0) < ob.cost) return { ok:false, msg:`还清「${ob.title}」需要 ${ob.cost} 枚灵石。` };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - ob.cost));
  ob.status = 'paid';
  ob.paidAt = nowMonth(s);
  x.prestige = clamp(x.prestige + 2, 0, 100);
  pushHistory(x, { at:nowMonth(s), kind:'obligation', title:'还清旧账', text:`${ob.title}在门前画了押。灵石少了${ob.cost}枚，族中说话时却终于不必先看别人的脸色。` });
  return { ok:true, text:`你拿出${ob.cost}枚灵石，把「${ob.title}」的旧账一笔勾清。账面轻了，灵石袋也空了。` };
}
function deferObligation(s, id){
  const x = ensure(s);
  if(!x) return { ok:false };
  const ob = x.obligations.find(o => o.id === id && o.status === 'open');
  if(!ob) return { ok:false, msg:'这笔旧账已经不在原处。' };
  ob.dueAt = num(ob.dueAt, nowMonth(s)) + 6;
  x.prestige = clamp(x.prestige - 2, 0, 100);
  pushHistory(x, { at:nowMonth(s), kind:'obligation-defer', title:'旧账延期', text:`${ob.title}被拖到六个月后。来人收了字据，却把不满带回了族中。` });
  return { ok:true, text:`你把「${ob.title}」往后推了六个月，暂时腾出手来，却让族中声望又薄了一分。` };
}
function holdRite(s){
  const x = ensure(s);
  if(!x) return { ok:false };
  if(num(s.stones, 0) < 12) return { ok:false, msg:'祭祖修谱需要 12 枚灵石。' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - 12));
  if(window.V3 && typeof V3.advanceWorldTime === 'function') V3.advanceWorldTime(1, '祭祖修谱', { deferSave:true, checkLifespan:false });
  else s.worldMonths = nowMonth(s) + 1;
  x.prestige = clamp(x.prestige + 3, 0, 100);
  s.heartDemon = clamp(num(s.heartDemon, 0) - 1, 0, 100);
  pushHistory(x, { at:nowMonth(s), kind:'rite', title:'祭祖修谱', text:`香火在旧铜盆里烧到半夜，几房人把近年的名字逐一补进谱里。花了十二枚灵石，也花去一个月。` });
  return { ok:true, text:'你摆了香案，把这一年的旧事添进家谱。祖先的名字仍在纸上，活着的人却已经各自走远。' };
}

function tick(s, month){
  const x = ensure(s);
  if(!x) return 0;
  const now = Math.max(1, Math.round(num(month, nowMonth(s))));
  if(x.history[0] && x.history[0].kind === 'tick' && x.history[0].at === now) return 0;
  if(now % 12 !== 0) return 0;
  const seed = seedOf(s) + '|dynasty|' + now;
  const roll = h01(seed, 'event');
  let text = '';
  let title = '';
  let gains = [];
  let costs = [];
  if(roll < 0.34){
    const gen = currentGen(s);
    const child = makeMember(s, 'child_' + gen + '_' + (hash(seed + '|child').toString(36).slice(0, 5)), nameFor(seed, 'child'), '新添后辈', gen + 1, { alive:true, role:'后辈', ageMonths:0, traits:x.traits.slice(0, 1), note:'出生在家族最忙的一年' });
    x.members.push(child);
    x.members = x.members.filter(m => m.generation >= Math.max(0, gen - 1) && m.generation <= gen + 1).slice(-24);
    x.prestige = clamp(x.prestige + 2, 0, 100);
    x.obligations.push({ id:'ob_' + hash(seed + '|child-ob').toString(36), title:'抚育新丁', desc:'孩子出生后，家里多了一张要吃饭的嘴。', dueAt:now + 18, status:'open', cost:10 + (hash(seed + '|child-cost') % 10) });
    title = '新丁入谱'; text = `${child.name}在雨夜出生，族里添了一盏灯，也添了一份十八个月内要还的抚养账。`; gains.push('家族声望 +2'); costs.push('新增抚养责任');
  } else if(roll < 0.62){
    x.prestige = clamp(x.prestige - 3, 0, 100);
    const ob = pick(OBLIGATIONS, seed, 'dispute-ob');
    x.obligations.push({ id:'ob_' + hash(seed + '|dispute').toString(36), title:ob, desc:'一场旧账争执把旁支推到了门外。', dueAt:now + 12, status:'open', cost:16 + (hash(seed + '|dispute-cost') % 12) });
    title = '分家争执'; text = `两房人为「${ob}」在堂屋里争到半夜。有人收拾了箱笼搬出去，家谱没有撕破，门却从此分成两扇。`; gains.push('各房暂时分开'); costs.push('家族声望 -3', '新增分家旧账');
  } else if(roll < 0.83){
    const held = x.heirlooms.find(h => h.status === 'held');
    if(held){
      held.status = 'lost';
      held.lostAt = now;
      title = '祖产失落'; text = `${held.name}在一场夜雨里被人从库房取走。族中只找回半枚脚印，旧物上的名字却再也认不回原主。`; gains.push('记住偷取者的来路'); costs.push(`${held.name}遗失`, '家族声望 -2');
      x.prestige = clamp(x.prestige - 2, 0, 100);
    } else {
      x.prestige = clamp(x.prestige - 2, 0, 100);
      title = '旧宅失修'; text = '一场连雨泡塌了旧宅的半面墙。族人各自拿出一点木料，仍没能补上缺下的那一角。'; gains.push('族中共同守住旧屋'); costs.push('家族声望 -2');
    }
  } else {
    x.prestige = clamp(x.prestige + 4, 0, 100);
    s.stones = Math.max(0, Math.round(num(s.stones, 0) + 8));
    title = '族中扬名'; text = '一位在外行医的族人托人带回八枚灵石和一块写着旧姓的木牌。族中把这件小事说了很久，像在黑暗里摸到一根还热的线。'; gains.push('家族声望 +4', '灵石 +8'); costs.push('欠下一位族人的回礼');
  }
  pushHistory(x, { at:now, kind:'tick', title, text, gains:gains.slice(), costs:costs.slice() });
  if(window.V6Discovery && V6Discovery.echo) V6Discovery.echo(s, 'v6_dynasty_' + now, title, text, 4);
  return 1;
}

function snapshotForSuccession(s){
  const x = ensure(s);
  if(!x) return null;
  const heir = heirMember(s);
  return json({
    house:x.house, members:x.members, traits:x.traits, heirlooms:x.heirlooms, prestige:x.prestige,
    obligations:x.obligations, heir:x.heir, history:x.history,
    fromName:String(s.name || ''), fromGen:currentGen(s), heirId:heir ? heir.id : '', heirName:heir ? heir.name : ''
  });
}

function afterSuccession(s, snapshot, opts){
  opts = opts || {};
  if(!s || !snapshot) return ensure(s);
  s.v6Dynasty = json(snapshot);
  const x = ensure(s);
  const gen = currentGen(s);
  const previous = x.members.find(m => m.name === snapshot.fromName && m.generation === snapshot.fromGen);
  if(previous){ previous.alive = false; previous.role = '先代'; previous.note = '在旧年冬天把家门交到后人手里'; }
  const newHead = makeMember(s, headId(s), String(s.name || opts.name || snapshot.heirName || '无名'), '当代家主', gen, { alive:true, role:'家主', ageMonths:0, traits:x.traits.slice(0, 2), note:'在旧宅门前接过家谱的下一代' });
  x.members = x.members.filter(m => m.id !== newHead.id).concat([newHead]);
  const nextHeir = makeMember(s, 'heir_' + gen, nameFor(seedOf(s), 'heir|' + gen), '候选继承人', gen + 1, { alive:true, role:'后辈', ageMonths:0, traits:x.traits.slice(0, 1), note:'家谱上刚写下的下一行' });
  x.members = x.members.filter(m => m.id !== nextHeir.id).concat([nextHeir]);
  x.heir = nextHeir.id;
  x.members = x.members.filter(m => m.generation >= Math.max(0, gen - 1) && m.generation <= gen + 1).slice(-24);
  x.prestige = clamp(x.prestige - 2, 0, 100);
  s.stones = Math.max(0, Math.round(num(s.stones, 0) + Math.min(40, 10 + Math.floor(x.prestige / 4))));
  x.obligations.push({ id:'ob_' + hash(seedOf(s) + '|succession|' + gen).toString(36), title:'承继家业', desc:'接过旧宅、旧债和一张尚未写完的家谱。', dueAt:nowMonth(s) + 18, status:'open', cost:14 });
  pushHistory(x, { at:nowMonth(s), kind:'succession', title:'薪火接棒', text:`${newHead.name}从先辈手中接过家门。旧宅仍在，祖产少了一分，族中的旧债也一并落到新家主肩上。`, gains:['承继家族名望', '获得少量家产'], costs:['承担一笔旧债', '家族声望 -2'] });
  if(window.V55Story && V55Story.setCausal) V55Story.setCausal(s, 'v6_family_succession_' + gen, '接过家门', '你在襁褓里听见旧宅门轴响了一声，家里人把一枚旧铜扣放在枕边。', 'v6dynasty');
  return x;
}

function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'dynasty')) return '';
  const x = ensure(s);
  const gen = currentGen(s);
  const heir = heirMember(s);
  const generations = Array.from(new Set(x.members.map(m => m.generation))).sort((a, b) => b - a);
  const memberRows = generations.map(g => {
    const rows = x.members.filter(m => m.generation === g);
    return '<details class="v6-family-gen" open><summary>第 ' + esc(g + 1) + ' 代 · ' + (g === gen ? '当代' : g > gen ? '后辈' : '先代') + '<span>' + rows.length + ' 人</span></summary><div class="v6-family-members">' +
      rows.map(m => '<div class="v6-family-member ' + (m.alive ? '' : 'dead') + '"><div><b>' + esc(m.name) + '</b><span>' + esc(m.relation) + (m.id === x.heir ? ' · 继承人' : '') + '</span></div><small>' + esc(m.note || (m.alive ? '仍在谱中' : '已入先代')) + '</small>' +
        (m.alive && m.id !== headId(s) ? '<button type="button" class="v6-chip-btn" data-v6dyn="heir" data-id="' + esc(m.id) + '">立为继承人</button>' : '') + '</div>').join('') +
      '</div></details>';
  }).join('');
  const heirlooms = x.heirlooms.length ? x.heirlooms.map(h => '<div class="v6-heirloom ' + (h.status === 'held' ? '' : 'lost') + '"><b>' + esc(h.name) + '</b><span>' + (h.status === 'held' ? '祖产仍在' : '已失落') + '</span><small>' + esc(h.desc) + '</small><em>' + esc(h.effect) + '</em></div>').join('') : '<div class="v6-empty">祖产已经散尽，只剩家谱上的名字。</div>';
  const obligations = x.obligations.filter(o => o.status === 'open').length ? x.obligations.filter(o => o.status === 'open').map(o => '<div class="v6-obligation"><div><b>' + esc(o.title) + '</b><span>第 ' + esc(o.dueAt) + ' 月到期 · ' + esc(o.cost) + ' 灵石</span></div><small>' + esc(o.desc) + '</small><div class="v6-choice-grid"><button type="button" class="v6-choice-btn" data-v6dyn="pay" data-id="' + esc(o.id) + '"><b>还清旧账</b><small>得：声望 +2 · 失：' + esc(o.cost) + ' 灵石</small></button><button type="button" class="v6-choice-btn" data-v6dyn="defer" data-id="' + esc(o.id) + '"><b>再拖半年</b><small>得：暂缓压力 · 失：声望 -2</small></button></div></div>').join('') : '<div class="v6-empty">门前暂时没有催账的人。</div>';
  const history = x.history.length ? '<div class="v6-history-list">' + x.history.slice(0, 6).map(h => '<div class="v6-history-row"><div><b>' + esc(h.title) + '</b><span>第 ' + esc(h.at) + ' 月</span></div><small>' + esc(h.text || '') + '</small></div>').join('') + '</div>' : '<div class="v6-empty">家谱还没有落笔。</div>';
  return '<section id="v6DynastyPanel" class="v6-panel v6-dynasty-panel">' +
    '<div class="v6-kicker">血脉世家 · 家谱长卷</div><div class="v6-stat-line"><span>' + esc(x.house) + '</span><span>声望 ' + esc(x.prestige) + '</span><span>当代第 ' + esc(gen + 1) + ' 代</span><span>继承人 ' + esc(heir ? heir.name : '未定') + '</span></div>' +
    '<div class="v6-dynasty-actions"><button type="button" class="v6-btn primary" data-v6dyn="rite">祭祖修谱 · 12 灵石 · 1 月</button><span>得：声望 +3、心魔 -1</span></div>' +
    '<div class="v6-section-head"><b>家谱长卷</b><span>只留近三代有效成员</span></div>' + (memberRows || '<div class="v6-empty">家谱暂空。</div>') +
    '<div class="v6-section-head"><b>血脉特质</b><span>' + esc(x.traits.join(' · ') || '尚未显化') + '</span></div>' +
    '<div class="v6-section-head"><b>祖产与家训</b><span>每件祖产都带着责任</span></div><div class="v6-heirloom-grid">' + heirlooms + '</div>' +
    '<div class="v6-section-head"><b>未清恩债</b><span>拖得越久越难还</span></div>' + obligations +
    '<div class="v6-section-head"><b>家门近事</b><span>最多 30 条</span></div>' + history + '</section>';
}

function refresh(s){
  const el = document.getElementById('v6DynastyPanel');
  if(!el) return;
  const modalBody = el.closest('.modal-body');
  const top = modalBody ? modalBody.scrollTop : 0;
  el.outerHTML = panelHtml(s);
  if(modalBody) modalBody.scrollTop = top;
}
function openPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'dynasty')) return false;
  ensure(s); V6Discovery.markIntroduced(s, 'dynasty');
  if(window.openModal) openModal('<div class="modal-head"><h2>血脉世家 · 家谱长卷</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v6-modal-body">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起家谱</button></div>');
  return true;
}

function injectDeathPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'dynasty')) return;
  const body = document.getElementById('v4DeathModalOpen');
  if(!body || body.querySelector('#v6DynastyDeath')) return;
  const heir = heirMember(s);
  if(!heir) return;
  const box = document.createElement('div');
  box.id = 'v6DynastyDeath';
  box.className = 'v6-death-dynasty';
  box.innerHTML = '<div class="v6-kicker">血脉世家 · 家谱仍在</div><p><b>' + esc(heir.name) + '</b>已被写在继承人一栏。让后人从襁褓接棒，家谱、祖产与旧债会一起延续；也可以从下方选择转世重修。</p><button type="button" class="btn primary block" data-v6dyn="succeed" data-id="' + esc(heir.id) + '" style="min-height:48px">让 ' + esc(heir.name) + ' 接棒 · 从 0 岁续写家谱</button><small>得：承继家名与少量家产 · 失：接过旧债，家族声望 -2</small>';
  const firstCard = body.querySelector('.v4-mini-card');
  if(firstCard) body.insertBefore(box, firstCard); else body.appendChild(box);
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v6dyn]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = typeof state !== 'undefined' ? state : null;
  if(!s) return;
  const act = el.dataset.v6dyn;
  if(act === 'succeed'){
    const x = ensure(s);
    const heir = x.members.find(m => m.id === el.dataset.id && m.alive) || heirMember(s);
    if(!heir){ if(window.toast) toast('家谱里没有可接棒的继承人'); return; }
    if(window.V34Systems && V34Systems.continueLegacy){
      const r = V34Systems.continueLegacy('child', { name:heir.name, v6HeirId:heir.id });
      if(r && r.ok === false && window.toast) toast(r.text || '继承人暂时无法接棒');
    }
    return;
  }
  if(act === 'heir') chooseHeir(s, el.dataset.id);
  else if(act === 'pay') payObligation(s, el.dataset.id);
  else if(act === 'defer') deferObligation(s, el.dataset.id);
  else if(act === 'rite') holdRite(s);
  if(window.saveState) saveState();
  refresh(s);
  if(window.__v6AfterAction) window.__v6AfterAction();
}

function boot(){
  document.addEventListener('click', handleClick, true);
  const original = window.V3 && V3.openV4DeathModal;
  if(typeof original === 'function' && !original.__v6DynastyWrapped){
    const wrapped = function(){
      const r = original.apply(this, arguments);
      try { injectDeathPanel(); } catch(_){}
      return r;
    };
    wrapped.__v6DynastyWrapped = true;
    V3.openV4DeathModal = wrapped;
    try { window.openV4DeathModal = wrapped; } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V6Dynasty = {
  version:'7.0.0', TRAITS, HOUSES, HEIRLOOMS, OBLIGATIONS, ensure, tick, chooseHeir, payObligation, deferObligation, holdRite,
  snapshotForSuccession, afterSuccession, panelHtml, openPanel, injectDeathPanel, heirMember, currentHead
};
})();
