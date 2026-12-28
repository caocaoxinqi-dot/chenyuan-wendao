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
function json(v){ return JSON.parse(JSON.stringify(v)); }

const OPPONENTS = [
  { name:'闻知白', school:'问心书院', belief:'话要先对得起自己，才配说给别人听。', interest:['duty','people'] },
  { name:'顾寒川', school:'青冥剑宗', belief:'路是走出来的，不是议出来的。', interest:['order','craft'] },
  { name:'苏问渠', school:'丹霞丹鼎阁', belief:'救一个人之前，先看他值不值得救。', interest:['life','craft'] },
  { name:'白鹿生', school:'山市散修', belief:'规矩是活人定的，活人不能被规矩逼死。', interest:['people','life'] },
  { name:'叶观澜', school:'山河书院', belief:'谁能承担后果，谁才有资格决定先后。', interest:['duty','order'] }
];
const TOPICS = [
  {
    id:'road', title:'一条路只能救一人，修路的人该不该先走', audience:{ name:'书院听众', care:['duty','people'] },
    positions:[
      { label:'修路人先走', school:'先己道', text:'先保住能把路修完的人。' },
      { label:'受困者先走', school:'济世道', text:'修路本就是为了让别人过得去。' },
      { label:'由众人共定', school:'公议道', text:'先后不该由一个人的善心决定。' }
    ],
    arguments:[
      { stance:0, label:'担路者先验路', claim:'修路人若先倒下，后面的人连选择都没有。', appeal:['craft','order'] },
      { stance:1, label:'先救眼前之人', claim:'一条路的道理，先要落在眼前这条命上。', appeal:['people','life'] },
      { stance:2, label:'把次序交给众人', claim:'把理由说在明处，才能让被留下的人服气。', appeal:['duty','people'] }
    ]
  },
  {
    id:'letter', title:'一封会害死人的信，该不该原样交给收信人', audience:{ name:'茶楼看客', care:['people','life'] },
    positions:[
      { label:'原样交出', school:'直道', text:'真相再重，也该由收信人自己接住。' },
      { label:'先压下信', school:'护生道', text:'活着比知道更重要。' },
      { label:'先查清来信的人', school:'审问之道', text:'信会害人，写信的人更该先被看清。' }
    ],
    arguments:[
      { stance:0, label:'真相不能被代管', claim:'替别人决定该知道什么，本身就是另一种伤害。', appeal:['duty','order'] },
      { stance:1, label:'先保住能活的人', claim:'迟来的真相若能换一条命，就该先换。', appeal:['life','people'] },
      { stance:2, label:'先追到写信的人', claim:'不查清来路，交与不交都可能落入同一个局。', appeal:['craft','order'] }
    ]
  },
  {
    id:'sect', title:'宗门与故人同时遇险，先救哪一边', audience:{ name:'山门弟子', care:['duty','order'] },
    positions:[
      { label:'先救宗门', school:'守序道', text:'宗门若散，山门外的人也会失去归处。' },
      { label:'先救故人', school:'重情道', text:'人情不是宗门账册上可以抹去的一笔。' },
      { label:'先问谁在呼救', school:'察实道', text:'先看清险情，再决定该把力气放在哪里。' }
    ],
    arguments:[
      { stance:0, label:'守住众人的屋檐', claim:'山门里不止一个人，先救能撑住屋檐的地方。', appeal:['order','duty'] },
      { stance:1, label:'先赴旧日之约', claim:'若连亲近之人都护不住，守住的规矩也会变冷。', appeal:['people','life'] },
      { stance:2, label:'先辨险从何来', claim:'呼救声有远近，先看清哪一边还有生路。', appeal:['craft','duty'] }
    ]
  },
  {
    id:'pill', title:'一枚只够救一人的丹药，该给最有用的还是最亲近的', audience:{ name:'药庐众人', care:['life','people'] },
    positions:[
      { label:'给最有用的', school:'用世道', text:'一枚丹能救更多人，就该先看它能救多少。' },
      { label:'给最亲近的', school:'亲亲道', text:'人不是算盘上的珠子，亲近本身就是理由。' },
      { label:'让两人自己谈', school:'共决道', text:'把代价说清，让将要活着的人自己定。' }
    ],
    arguments:[
      { stance:0, label:'先算能救多少人', claim:'药只有一枚，选择必须看它最后能托住几条命。', appeal:['order','craft'] },
      { stance:1, label:'先认眼前这双手', claim:'若把亲近也算成无用，救下的人会先失去心。', appeal:['people','life'] },
      { stance:2, label:'把选择摊在灯下', claim:'让两边都知道代价，才不会把恨留给一个沉默的人。', appeal:['duty','people'] }
    ]
  }
];

let draft = { id:'', stance:null, argument:null, evidence:'' };

function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  if(!s.v6Debate || typeof s.v6Debate !== 'object'){
    s.v6Debate = { school:'未定', insights:[], record:{ wins:0, losses:0, draws:0, total:0 }, activeDebate:null, history:[] };
  }
  const d = s.v6Debate;
  if(!d.school) d.school = '未定';
  if(!Array.isArray(d.insights)) d.insights = [];
  if(!d.record || typeof d.record !== 'object') d.record = { wins:0, losses:0, draws:0, total:0 };
  ['wins','losses','draws','total'].forEach(k => { if(typeof d.record[k] !== 'number') d.record[k] = 0; });
  if(!('activeDebate' in d)) d.activeDebate = null;
  if(!Array.isArray(d.history)) d.history = [];
  d.insights = d.insights.filter(x => x && typeof x === 'object').slice(0, 12);
  d.history = d.history.filter(x => x && typeof x === 'object').slice(0, 20);
  return d;
}

function evidenceFor(s, topic){
  const rows = [];
  const seen = {};
  const add = (id, kind, label, detail, truth, source) => {
    if(!id || seen[id] || rows.length >= 8) return;
    seen[id] = true;
    rows.push({ id, kind, label, detail, truth, source, fit:kind === 'relation' ? ['people'] : kind === 'art' ? ['craft'] : kind === 'choice' ? ['duty','experience'] : ['people','life'] });
  };
  const book = (s.mingTu && Array.isArray(s.mingTu.book)) ? s.mingTu.book.slice(-3).reverse() : [];
  book.forEach((b, i) => add('book_' + i, 'choice', '旧事 · ' + String(b.title || '一段亲历'), String(b.choice || b.summary || b.text || '你亲自走过的岔路').slice(0, 80), 0.93, '命途手札'));
  const causal = (s.v55Story && s.v55Story.causal) ? Object.keys(s.v55Story.causal).slice(-2).reverse() : [];
  causal.forEach((k, i) => {
    const c = s.v55Story.causal[k];
    if(c) add('causal_' + i, 'witness', '见闻 · ' + String(c.label || k), String(c.text || '').slice(0, 80), 0.9, '因果回响');
  });
  const npcs = (s.npcs || []).filter(n => n && n.alive && (n.storyKey || (n.favor || 0) >= 20)).slice(0, 2);
  npcs.forEach((n, i) => add('npc_' + n.id, 'relation', '故人 · ' + n.name, `${n.name}与你有过${Math.round(n.favor || 0)}分交情，也曾当面说过自己的难处。`, 0.86, '人间故人'));
  const arts = (s.techniques || []).slice(0, 2);
  arts.forEach((id, i) => {
    const def = (window.TECHNIQUES && TECHNIQUES[id]) || null;
    add('art_' + id, 'art', '功法 · ' + (def ? def.name : id), def ? def.desc || '你亲自练过这门功法，知道它何时能用，何时会反噬。' : '你亲自练过这门功法，知道它何时能用，何时会反噬。', 0.82, '功法理解');
  });
  if(rows.length < 3){
    const loc = (window.V3 && V3.getLoc && V3.getLoc(s.currentLoc)) || { name:'落脚之处' };
    add('place', 'witness', '亲历 · ' + loc.name, `你在${loc.name}住过一段日子，见过这里的人怎样在难处里做决定。`, 0.78, '脚下见闻');
  }
  rows.forEach(r => { if(!r.fit) r.fit = ['experience']; });
  return rows;
}

function start(s, opts){
  opts = opts || {};
  const d = ensure(s);
  if(!d) return { ok:false };
  if(d.activeDebate && !d.activeDebate.resolved) return { ok:true, active:true, resumed:true, debate:d.activeDebate };
  const now = nowMonth(s);
  const seed = seedOf(s) + '|debate|' + now + '|' + (opts.source || 'invite');
  const topic = pick(TOPICS, seed, 'topic');
  const opponent = pick(OPPONENTS, seed, 'opponent');
  const evidence = evidenceFor(s, topic);
  d.activeDebate = {
    id:'deb_' + hash(seed).toString(36), at:now, topic:json(topic), opponent:json(opponent),
    audience:{ name:topic.audience.name, care:topic.audience.care.slice(), mood:58 },
    evidence, rounds:[], currentRound:0, resolved:false, totalScore:0,
    result:'', text:'', gains:[], costs:[]
  };
  draft = { id:d.activeDebate.id, stance:null, argument:null, evidence:evidence[0] ? evidence[0].id : '' };
  return { ok:true, active:true, debate:d.activeDebate };
}

function invite(s){
  const d = ensure(s);
  if(!d) return null;
  return d;
}

function overlap(a, b){ return (a || []).filter(x => (b || []).indexOf(x) >= 0).length; }
function roundPrompt(debate, round){
  if(round === 0) return '先立住自己的立场，再把理由说给台下的人听。';
  if(round === 1) return '对手已经抓住你上一轮的说法，换一条证据或把原来的道理说深。';
  return '最后收束。台下的人要记住的是你能承担什么，不是声音有多大。';
}

function submit(s, payload){
  const d = ensure(s);
  if(!d || !d.activeDebate || d.activeDebate.resolved) return { ok:false, msg:'眼下没有正在进行的论剑。' };
  const debate = d.activeDebate;
  if(debate.currentRound >= 3) return { ok:false, msg:'这一场论剑已经说满三轮。' };
  payload = payload || {};
  const rawStance = payload.stance != null ? payload.stance : (draft.id === debate.id ? draft.stance : null);
  const rawArgument = payload.argument != null ? payload.argument : (draft.id === debate.id ? draft.argument : null);
  const stanceIdx = rawStance == null || rawStance === '' ? -1 : Math.round(num(rawStance, -1));
  const argIdx = rawArgument == null || rawArgument === '' ? -1 : Math.round(num(rawArgument, -1));
  const evidenceId = String(payload.evidence || (draft.id === debate.id ? draft.evidence : '') || '');
  const stance = debate.topic.positions[stanceIdx];
  const argument = debate.topic.arguments[argIdx];
  const evidence = debate.evidence.find(x => x.id === evidenceId);
  if(!stance) return { ok:false, msg:'先选定一个立场。' };
  if(!argument) return { ok:false, msg:'先选定一条论点。' };
  if(!evidence) return { ok:false, msg:'先从亲历里选一条证据。' };

  const previous = debate.rounds[debate.rounds.length - 1];
  const consistency = argument.stance === stanceIdx ? 1 : 0.28;
  const sameAsLast = previous && previous.stanceIdx === stanceIdx ? 0.08 : previous && previous.stanceIdx !== stanceIdx ? -0.04 : 0;
  const understanding = clamp(
    0.18 +
    overlap(argument.appeal, debate.audience.care) * 0.16 +
    overlap(argument.appeal, debate.opponent.interest) * 0.14 +
    overlap(evidence.fit, debate.audience.care) * 0.08 +
    overlap(evidence.fit, debate.opponent.interest) * 0.06,
    0, 1
  );
  const daoScore = num(s.daoHeart && s.daoHeart.score, 0);
  const dao = clamp(0.68 - num(s.heartDemon, 0) / 320 + daoScore / 220, 0.35, 0.9);
  const variation = (h01(seedOf(s), debate.id + '|' + debate.currentRound + '|' + stanceIdx + '|' + argIdx + '|' + evidence.id) - 0.5) * 0.1;
  const score = clamp(0.34 * consistency + 0.24 * evidence.truth + 0.18 * understanding + 0.16 * dao + 0.08 * (debate.audience.mood / 100) + sameAsLast + variation, 0, 1);
  const result = score >= 0.62 ? 'win' : score >= 0.47 ? 'draw' : 'loss';
  const score100 = Math.round(score * 100);
  const reaction = result === 'win'
    ? `台下先静了一瞬，随后有人把手中的茶盏放下。${debate.opponent.name}没有立刻反驳，只把「${argument.claim}」记在了纸上。`
    : result === 'draw'
      ? `${debate.opponent.name}听完，先指出你话里还缺的一步，又承认那条来自${evidence.source}的见闻确实能站住。台下低声议论起来。`
      : `${debate.opponent.name}追问得更紧，指出你的立场与这条证据之间还隔着一层没有说透。台下有人点头，也有人露出失望的神色。`;
  const row = {
    round:debate.currentRound + 1, prompt:roundPrompt(debate, debate.currentRound),
    stanceIdx, stanceLabel:stance.label, school:stance.school,
    argumentIdx:argIdx, argumentLabel:argument.label, argumentClaim:argument.claim,
    evidenceId:evidence.id, evidenceLabel:evidence.label, evidenceDetail:evidence.detail, evidenceSource:evidence.source,
    consistency:Math.round(consistency * 100), truth:Math.round(evidence.truth * 100), understanding:Math.round(understanding * 100), dao:Math.round(dao * 100),
    variation:Math.round(variation * 100), score:score100, result, opponentResponse:reaction
  };
  debate.rounds.push(row);
  debate.currentRound += 1;
  debate.totalScore += score;
  debate.audience.mood = clamp(debate.audience.mood + (result === 'win' ? 8 : result === 'draw' ? 1 : -6), 0, 100);
  draft.stance = null;
  draft.argument = null;
  if(debate.currentRound >= 3) finish(s, d, debate);
  return { ok:true, done:debate.currentRound >= 3, round:row, debate };
}

function finish(s, d, debate){
  const avg = debate.totalScore / 3;
  const wins = debate.rounds.filter(r => r.result === 'win').length;
  const losses = debate.rounds.filter(r => r.result === 'loss').length;
  const result = avg >= 0.61 || (avg >= 0.57 && wins > losses) ? 'win' : avg >= 0.46 ? 'draw' : 'loss';
  const at = nowMonth(s);
  if(window.V3 && typeof V3.advanceWorldTime === 'function') V3.advanceWorldTime(1, '道心论剑', { deferSave:true, checkLifespan:false });
  else s.worldMonths = at + 1;
  const gains = [], costs = ['历时 1 月'];
  if(result === 'win'){
    d.record.wins += 1;
    if(s.v34) s.v34.insight = Math.min(99, Math.round(num(s.v34.insight, 0) + 2));
    s.standing = s.standing || {};
    s.standing.righteous = Math.round(num(s.standing.righteous, 0) + 4);
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) - 1), 0, 100);
    gains.push('论道扬名', '悟性 +2', '心魔 -1');
    costs.push('对手记住你的锋芒');
  } else if(result === 'draw'){
    d.record.draws += 1;
    if(s.v34) s.v34.insight = Math.min(99, Math.round(num(s.v34.insight, 0) + 1));
    gains.push('悟性 +1', '留下一段可再谈的缘分');
    costs.push('没有定下新的道统');
  } else {
    d.record.losses += 1;
    if(s.v34) s.v34.insight = Math.min(99, Math.round(num(s.v34.insight, 0) + 1));
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 3), 0, 100);
    s.standing = s.standing || {};
    s.standing.righteous = Math.round(num(s.standing.righteous, 0) - 2);
    gains.push('失败留下新的思想岔路', '悟性 +1');
    costs.push('心魔 +3', '名望 -2', '对手记下这场胜负');
  }
  d.record.total += 1;
  const stanceCounts = {};
  debate.rounds.forEach(r => { stanceCounts[r.stanceIdx] = (stanceCounts[r.stanceIdx] || 0) + 1; });
  let bestStance = 0;
  Object.keys(stanceCounts).forEach(k => { if(stanceCounts[k] > (stanceCounts[bestStance] || 0)) bestStance = Number(k); });
  const school = debate.topic.positions[bestStance].school;
  if(result !== 'loss') d.school = school;
  const insightTitle = result === 'win' ? '立住一门说法' : result === 'draw' ? '看见分歧的缝' : '败后留下的问';
  const insightText = result === 'win'
    ? `在「${debate.topic.title}」上，你用${debate.rounds[debate.rounds.length - 1].evidenceLabel}把${school}说得让台下记住了。`
    : result === 'draw'
      ? `你与${debate.opponent.name}都没有说服所有人，却在争论里看见${school}还缺的一步。`
      : `${debate.opponent.name}在「${debate.topic.title}」上压住了你的说法。你输在还没有把代价说透，不在声音大小。`;
  d.insights.unshift({ id:'ins_' + hash(debate.id + '|insight').toString(36), title:insightTitle, text:insightText, at, source:debate.id, school });
  d.insights = d.insights.slice(0, 12);
  const text = result === 'win'
    ? `三轮过后，台下先有人起身向你行礼。${debate.opponent.name}收起纸笔，承认这一场你站得更稳；他也把今日的胜负记了下来。`
    : result === 'draw'
      ? `三轮说完，书院没有当场定下胜负。${debate.opponent.name}与你各自留下一条说法，台下的人带着不同的念头散去。`
      : `三轮说完，台下的掌声落在对手那边。你输了一场论剑，却把自己原先没有想透的缺口带回了夜里。`;
  debate.resolved = true;
  debate.result = result;
  debate.school = school;
  debate.text = text;
  debate.gains = gains.slice();
  debate.costs = costs.slice();
  debate.finishedAt = nowMonth(s);
  const summary = {
    id:debate.id, at, title:debate.topic.title, opponent:debate.opponent.name, result, school,
    score:Math.round(avg * 100), gains:gains.slice(), costs:costs.slice(), text,
    rounds:debate.rounds.map(r => ({ round:r.round, stance:r.stanceLabel, argument:r.argumentLabel, evidence:r.evidenceLabel, score:r.score, result:r.result, response:r.opponentResponse }))
  };
  d.history.unshift(summary);
  d.history = d.history.slice(0, 20);
  if(window.V6Discovery && V6Discovery.echo) V6Discovery.echo(s, 'v6_debate_' + debate.id, '论剑余音', text, 6);
  return { ok:true, done:true, result:summary, gains:gains.slice(), costs:costs.slice() };
}

function tick(){ return 0; }

function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'debate')) return '';
  const d = ensure(s);
  let body = '';
  if(d.activeDebate){
    const debate = d.activeDebate;
    const roundsHtml = debate.rounds.length ? '<details class="v6-debate-review" open><summary>已说 ' + debate.rounds.length + ' 轮 · 回看论点与证据</summary>' + debate.rounds.map(r => '<div class="v6-debate-round ' + r.result + '"><div><b>第 ' + r.round + ' 轮 · ' + esc(r.stanceLabel) + '</b><span>' + esc(r.result === 'win' ? '占上风' : r.result === 'draw' ? '相持' : '落下风') + ' · ' + r.score + ' 分</span></div><small>' + esc(r.argumentLabel) + ' · ' + esc(r.evidenceLabel) + '</small><p>' + esc(r.opponentResponse) + '</p></div>').join('') + '</details>' : '';
    if(debate.resolved){
      body = '<div class="v6-debate-result ' + debate.result + '"><div class="v6-kicker">论剑已散 · ' + (debate.result === 'win' ? '胜' : debate.result === 'draw' ? '和' : '负') + '</div><h3>' + esc(debate.topic.title) + '</h3><p class="v6-prose-sm">' + esc(debate.text) + '</p><div class="v6-stat-line"><span>道统 ' + esc(debate.school) + '</span><span>均分 ' + Math.round(debate.totalScore / 3 * 100) + '</span><span>听众心绪 ' + debate.audience.mood + '</span></div><div class="v6-result-box"><b>所得</b><p>' + esc((debate.gains || []).join('，')) + '</p><b>所失</b><p>' + esc((debate.costs || []).join('，')) + '</p></div>' + roundsHtml + '<button type="button" class="v6-btn primary" data-v6deb="again">再赴一场论剑</button></div>';
    } else {
      if(draft.id !== debate.id){ draft = { id:debate.id, stance:null, argument:null, evidence:debate.evidence[0] ? debate.evidence[0].id : '' }; }
      const positions = debate.topic.positions.map((p, i) => '<button type="button" class="v6-debate-choice ' + (draft.stance === i ? 'on ' : '') + '" data-v6deb="pick" data-field="stance" data-idx="' + i + '"><b>' + esc(p.label) + '</b><small>' + esc(p.text) + '</small></button>').join('');
      const argumentsHtml = debate.topic.arguments.map((a, i) => '<button type="button" class="v6-debate-choice ' + (draft.argument === i ? 'on ' : '') + '" data-v6deb="pick" data-field="argument" data-idx="' + i + '"><b>' + esc(a.label) + '</b><small>' + esc(a.claim) + '</small></button>').join('');
      const evidenceHtml = debate.evidence.map(e => '<button type="button" class="v6-debate-choice ' + (draft.evidence === e.id ? 'on ' : '') + '" data-v6deb="pick" data-field="evidence" data-id="' + esc(e.id) + '"><b>' + esc(e.label) + '</b><small>' + esc(e.detail) + ' · 来自' + esc(e.source) + '</small></button>').join('');
      const canSubmit = draft.stance !== null && draft.argument !== null && !!draft.evidence;
      body = '<div class="v6-debate-active"><div class="v6-kicker">第 ' + (debate.currentRound + 1) + ' / 3 轮 · 对手 ' + esc(debate.opponent.name) + ' · ' + esc(debate.opponent.school) + '</div><h3>' + esc(debate.topic.title) + '</h3><p class="v6-prose-sm">' + esc(roundPrompt(debate, debate.currentRound)) + '</p><div class="v6-debate-people"><div><b>听众 · ' + esc(debate.audience.name) + '</b><span>心绪 ' + debate.audience.mood + '</span></div><div><b>对手信念</b><span>' + esc(debate.opponent.belief) + '</span></div></div>' +
        '<div class="v6-section-head"><b>你的立场</b><span>立场与论点一致时，话才站得住</span></div><div class="v6-debate-options">' + positions + '</div>' +
        '<div class="v6-section-head"><b>你的论点</b><span>注意论点背后的立场</span></div><div class="v6-debate-options">' + argumentsHtml + '</div>' +
        '<div class="v6-section-head"><b>真实经历作证</b><span>只用这一世真正走过的路</span></div><div class="v6-debate-options">' + evidenceHtml + '</div>' +
        '<button type="button" class="v6-btn primary block" data-v6deb="submit" ' + (canSubmit ? '' : 'disabled') + '>说这一轮</button>' + roundsHtml + '</div>';
    }
  } else {
    const insights = d.insights.length ? d.insights.slice(0, 5).map(i => '<div class="v6-insight"><b>' + esc(i.title) + '</b><span>' + esc(i.school) + ' · 第 ' + esc(i.at) + ' 月</span><small>' + esc(i.text) + '</small></div>').join('') : '<div class="v6-empty">还没有在公开场合立过自己的说法。</div>';
    body = '<div class="v6-debate-home"><div class="v6-kicker">道心论剑 · 百家争鸣</div><p class="v6-prose-sm">论剑不比气血，也不看境界高低。三轮里，你要选立场、论点与这一世真实经历过的证据；台下的人会听，对手也会追问。</p><div class="v6-stat-line"><span>道统 ' + esc(d.school) + '</span><span>胜 ' + d.record.wins + '</span><span>和 ' + d.record.draws + '</span><span>负 ' + d.record.losses + '</span></div><button type="button" class="v6-btn primary" data-v6deb="start">赴一场公开论剑</button><div class="v6-section-head"><b>思想所得</b><span>最多 12 条</span></div>' + insights + '</div>';
  }
  const history = d.history.length ? '<div class="v6-history-list">' + d.history.slice(0, 6).map(h => '<div class="v6-history-row"><div><b>' + esc(h.title) + ' · ' + esc(h.result === 'win' ? '胜' : h.result === 'draw' ? '和' : '负') + '</b><span>第 ' + esc(h.at) + ' 月 · ' + esc(h.score) + ' 分</span></div><small>' + esc(h.opponent + ' · ' + (h.gains || []).join('，')) + '</small></div>').join('') + '</div>' : '<div class="v6-empty">还没有论剑记录。</div>';
  return '<section id="v6DebatePanel" class="v6-panel v6-debate-panel">' + body + '<div class="v6-section-head"><b>论剑旧录</b><span>只留结果与三轮摘要</span></div>' + history + '</section>';
}

function refresh(s){
  const el = document.getElementById('v6DebatePanel');
  if(!el) return;
  const modalBody = el.closest('.modal-body');
  const top = modalBody ? modalBody.scrollTop : 0;
  el.outerHTML = panelHtml(s);
  if(modalBody) modalBody.scrollTop = top;
}
function openPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'debate')) return false;
  ensure(s); V6Discovery.markIntroduced(s, 'debate');
  if(window.openModal) openModal('<div class="modal-head"><h2>道心论剑 · 百家争鸣</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v6-modal-body">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起论剑</button></div>');
  return true;
}

function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v6deb]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = typeof state !== 'undefined' ? state : null;
  if(!s) return;
  const d = ensure(s);
  const actName = el.dataset.v6deb;
  if(actName === 'start' || actName === 'again'){ start(s, { source:'panel' }); }
  else if(actName === 'pick'){
    const field = el.dataset.field;
    if(field === 'stance') draft.stance = Number(el.dataset.idx);
    else if(field === 'argument') draft.argument = Number(el.dataset.idx);
    else if(field === 'evidence') draft.evidence = el.dataset.id || '';
    refresh(s);
    return;
  } else if(actName === 'submit'){
    submit(s, draft);
  }
  if(window.saveState) saveState();
  refresh(s);
  if(window.__v6AfterAction) window.__v6AfterAction();
}

function boot(){ document.addEventListener('click', handleClick, true); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V6Debate = {
  version:'7.0.0', TOPICS, OPPONENTS, ensure, invite, start, submit, tick, panelHtml, openPanel
};
})();
