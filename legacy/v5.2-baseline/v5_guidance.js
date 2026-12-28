<script data-v3-module="v5_guidance.js">
(function(){
'use strict';
const K = window.V5Kernel;
const STEPS = [
  {id:'firstChoice', title:'做出第一个命途抉择', hint:'命途页的每一个岔路，都会改写你往后的人生。', go:'mingtu'},
  {id:'firstEcho', title:'记下第一段因果回响', hint:'救过谁、得罪谁、拿了什么，20–40 个月后会回来找你。', go:'echo'},
  {id:'firstAwaken', title:'觉醒首个天赋分支', hint:'天赋不是静态加成：圣体大成、另类成道、吞噬蜕变，各有代价与专属岔路。', go:'talent'},
  {id:'firstMastery', title:'把一门人间百艺练到第二阶', hint:'22 门玩法各有入门、精通、宗师三阶，阶阶解锁新行动。', go:'renjian'},
  {id:'firstOmen', title:'亲历第一次命火异象', hint:'寿元不是倒计时。命火将衰时，旧友、宗门与心魔都会来叩门。', go:'lifespan'},
  {id:'firstBreak', title:'完成第一次破境', hint:'境界提升会抬高寿元上限，但每一次延寿的收益都会递减。', go:'cult'}
];
const INTRO_CARDS = {
  echo: {title:'因果回响 · 说明', body:'你刚才的选择已经写进命途。等 20–40 个月，报恩、寻仇、旧物反噬或故人重逢会优先排进回响折。可在「命途 → 因果回响」查看每一段未了之因。'},
  talent: {title:'天赋 Build · 说明', body:'天赋会随熟练度成长并觉醒分支。相生词条会叠加增益，相斥词条会互相牵制；后天洗练能提升加成，但会增长心魔。可在「命途 → 天赋」查看。'},
  mastery: {title:'三阶玩法 · 说明', body:'每门人间玩法分入门、精通、宗师三阶，晋阶会解锁新行动与随机事件。灵田 → 炼丹 → 跑商 → 宗门 → 天骄榜还能串成产出链。'},
  omen: {title:'命火异象 · 说明', body:'寿元临近大限时会触发异象：旧友先逝、宗门换代、心魔诱你夺舍。延寿四法需逐步解锁，且收益随次数递减。可在「命途 → 命火年轮」查看。'},
  break: {title:'破境 · 说明', body:'每次破境都会提升境界与寿元上限，但境界越高，同样的延寿手段收益越低。破境也可能引来渡劫演出与道伤。'},
  guide: {title:'初入红尘 · 说明', body:'这是一条可跳过的 6 步任务线：首次选择 → 回响预告 → 天赋觉醒 → 首门三阶 → 命火异象 → 首次破境。每一步都附「前往」按钮，跳过不会卡住任何进度。'}
};
const GOALS = [
  {id:'g_book', title:'在命途手札留下 3 折故事', desc:'去命途页做出 3 次抉择。', check:s => ((s.mingTu && s.mingTu.book) || []).length >= 3, reward:{stones:80, insight:4}},
  {id:'g_break', title:'破境一次，踏入新境界', desc:'在修炼页积累修为并完成破境。', check:s => (s.realm || 0) >= 1, reward:{stones:120, insight:6}},
  {id:'g_talent', title:'拥有 2 个天赋并提升任一熟练', desc:'可通过剧情、奇遇或天赋面板获得天赋。', check:s => (s.talentsV5 || []).length >= 2 || Object.values(s.talentMastery || {}).some(m => m && (m.lv || 1) >= 2), reward:{stones:100, insight:5}},
  {id:'g_mastery', title:'完成 3 次人间百艺行动', desc:'在人间页任意已解锁玩法里行动 3 次。', check:s => masteryUseCount(s) >= 3, reward:{stones:90, insight:4}},
  {id:'g_npc', title:'与一位故人好感达到 30', desc:'在人间 → 故人里叙旧、送礼或完成心愿。', check:s => (s.npcs || []).some(n => n.alive && (n.favor || 0) >= 30), reward:{stones:100, insight:5}},
  {id:'g_echo', title:'了结一段因果回响', desc:'回响到期后会排进命途，做出选择即可了结。', check:s => { const p = ensureGuide(s); return (p.echoes || []).some(e => e.status === 'resolved'); }, reward:{stones:150, insight:8}}
];

function ensureGuide(s){
  s = s || state;
  const p = (window.V5Plus && V5Plus.ensureP) ? V5Plus.ensureP(s) : (s.v5plus = s.v5plus || {});
  const g = p.guide = p.guide || {};
  g.version = 2;
  g.steps = g.steps || {};
  g.cards = g.cards || {};
  g.skipped = !!g.skipped;
  g.dismissed = !!g.dismissed;
  if(g.legacy === undefined) g.legacy = !!(s.worldMonths > 36 || (s.ageMonths || 0) > 18 * 12 + 24);
  if(g.goal === undefined) g.goal = null;
  if(g.goalDone === undefined) g.goalDone = false;
  return g;
}
function masteryUseCount(s){
  const p = (window.V5Plus && V5Plus.ensureP) ? V5Plus.ensureP(s) : (s.v5plus || {});
  const m = p.mastery || {};
  let total = 0;
  Object.keys(m).forEach(k => { const rec = m[k]; if(rec) total += (rec.uses || 0) + (rec.count || 0); });
  return total;
}
function stepDone(s, id){
  const g = ensureGuide(s);
  if(g.steps[id]) return true;
  if(id === 'firstChoice') return ((s.mingTu && s.mingTu.book) || []).length >= 1;
  if(id === 'firstEcho') return ((s.v5plus && s.v5plus.echoes) || []).length >= 1;
  if(id === 'firstAwaken') return !!(s.talentBuild && Object.keys(s.talentBuild).length);
  if(id === 'firstMastery'){
    const p = (window.V5Plus && V5Plus.ensureP) ? V5Plus.ensureP(s) : (s.v5plus || {});
    return Object.keys(p.mastery || {}).some(k => { const r = p.mastery[k]; return r && ((r.xp || 0) >= 3 || (r.lv || 1) >= 2); });
  }
  if(id === 'firstOmen'){ const p = (window.V5Plus && V5Plus.ensureP) ? V5Plus.ensureP(s) : (s.v5plus || {}); return !!(p.life && p.life.omens && Object.keys(p.life.omens).length); }
  if(id === 'firstBreak') return (s.realm || 0) >= 1;
  return false;
}
function tick(s){
  s = s || state;
  if(!s || !s.created) return null;
  const g = ensureGuide(s);
  let changed = false;
  for(const st of STEPS){
    if(!g.steps[st.id] && stepDone(s, st.id)){
      g.steps[st.id] = {at:s.worldMonths || 1, age:Math.floor((s.ageMonths || 0) / 12)};
      changed = true;
    }
  }
  const goal = ensureGoal(s);
  if(goal && !g.goalDone && goal.check(s)){
    g.goalDone = true;
    g.doneGoals = g.doneGoals || {};
    g.doneGoals[goal.id] = true;
    const reward = goal.reward || {};
    if(reward.stones && typeof earnStones === 'function'){ try { earnStones(reward.stones); } catch(_){} }
    if(reward.insight && typeof addInsight === 'function'){ try { addInsight(reward.insight); } catch(_){} }
    try {
      if(typeof D !== 'undefined' && D.pushBookEntry) D.pushBookEntry(s, {type:'guide', title:'本世目标达成 · ' + goal.title, choice:'命途指引', text:'你完成了这一世的一个小目标，命途回赠了一份奖励。', summary:'命途指引目标达成'});
    } catch(_){}
    try { if(typeof toast === 'function') toast('本世目标达成：' + goal.title + '，获得奖励'); } catch(_){}
    changed = true;
  }
  return changed;
}
function ensureGoal(s){
  const g = ensureGuide(s);
  g.doneGoals = g.doneGoals || {};
  if(g.goal && g.goal.id && GOALS.some(x => x.id === g.goal.id)) return GOALS.find(x => x.id === g.goal.id);
  const pick = GOALS.find(x => !g.doneGoals[x.id]) || GOALS[GOALS.length - 1];
  g.goal = {id:pick.id, at:s.worldMonths || 1};
  g.goalDone = false;
  return pick;
}
function currentGoal(s){
  const g = ensureGuide(s);
  const goal = ensureGoal(s);
  return {goal, done:!!g.goalDone};
}
function rotateGoal(){
  const g = ensureGuide(state);
  if(g.goal && g.goal.id){ g.doneGoals = g.doneGoals || {}; g.doneGoals[g.goal.id] = true; }
  g.goal = null;
  g.goalDone = false;
  ensureGoal(state);
  try { saveState(); } catch(_){}
  renderGuideUi();
}
function unseenCard(s){
  const g = ensureGuide(s);
  if(g.skipped || g.dismissed || g.legacy) return null;
  for(const kind of ['guide','echo','talent','mastery','omen','break']){
    if(!g.cards[kind]){
      let visible = kind === 'guide';
      if(kind === 'echo') visible = !!g.steps.firstEcho;
      if(kind === 'talent') visible = !!g.steps.firstAwaken;
      if(kind === 'mastery') visible = !!g.steps.firstMastery;
      if(kind === 'omen') visible = !!g.steps.firstOmen;
      if(kind === 'break') visible = !!g.steps.firstBreak;
      if(visible) return kind;
    }
  }
  return null;
}
function dismissCard(kind){
  const g = ensureGuide(state);
  g.cards[kind || 'guide'] = true;
  try { saveState(); } catch(_){}
  renderGuideUi();
}
function skipGuide(){
  const g = ensureGuide(state);
  g.skipped = true;
  g.skippedAt = state.worldMonths || 1;
  try { saveState(); } catch(_){}
  try { if(typeof toast === 'function') toast('已跳过命途指引，可随时重新开启'); } catch(_){}
  renderGuideUi();
}
function resumeGuide(){
  const g = ensureGuide(state);
  g.skipped = false;
  g.dismissed = false;
  try { saveState(); } catch(_){}
  renderGuideUi();
}
function guideStepAction(step){
  try {
    if(step === 'echo'){ if(window.V5Plus) V5Plus.openEchoPanel(); return; }
    if(step === 'talent'){ if(window.V5Plus) V5Plus.openTalentPanel(); return; }
    if(step === 'lifespan'){ if(window.V5Plus) V5Plus.openLifespanPanel(); return; }
    if(step === 'renjian'){ try { closeModal(); } catch(_){} currentTab = 'renjian'; try { renderGame(); } catch(_){} return; }
    if(step === 'cult'){ try { closeModal(); } catch(_){} currentTab = 'cult'; try { renderGame(); } catch(_){} return; }
    try { closeModal(); } catch(_){} currentTab = 'mingtu'; try { renderGame(); } catch(_){}
  } catch(_){}
}
function goalAction(){
  const {goal} = currentGoal(state);
  if(!goal) return;
  if(goal.id === 'g_break'){ try { closeModal(); } catch(_){} currentTab = 'cult'; renderGame(); return; }
  if(goal.id === 'g_mastery'){ try { closeModal(); } catch(_){} currentTab = 'renjian'; renderGame(); return; }
  if(goal.id === 'g_npc'){ try { closeModal(); } catch(_){} currentTab = 'renjian'; renderGame(); return; }
  if(goal.id === 'g_echo'){ if(window.V5Plus) V5Plus.openEchoPanel(); return; }
  if(goal.id === 'g_talent'){ if(window.V5Plus) V5Plus.openTalentPanel(); return; }
  try { closeModal(); } catch(_){} currentTab = 'mingtu'; renderGame();
}
function guidePanelHtml(){
  if(!state || !state.created) return '';
  const g = ensureGuide(state);
  if(g.skipped){
    return `<div class="v5guide-card skipped" id="v5GuidePanel"><div class="v5guide-head"><b>初入红尘 · 命途指引</b><span class="v5guide-muted">已跳过</span><button class="v5guide-link" data-v5guide="resume">重新开启</button></div></div>`;
  }
  const done = STEPS.filter(st => g.steps[st.id]).length;
  const pct = Math.round(done / STEPS.length * 100);
  const rows = STEPS.map(st => {
    const ok = !!g.steps[st.id];
    return `<div class="v5guide-step ${ok ? 'done' : ''}"><i>${ok ? '✓' : '○'}</i><div><b>${st.title}</b><small>${st.hint}</small></div>${ok ? '' : `<button class="v5guide-go" data-v5guide="step" data-step="${st.go}">前往</button>`}</div>`;
  }).join('');
  const {goal, done:goalDone} = currentGoal(state);
  const goalHtml = goal ? `<div class="v5guide-goal ${goalDone ? 'done' : ''}"><span>本世目标</span><b>${goal.title}</b><small>${goalDone ? '已完成，奖励已入囊中' : goal.desc + '（奖励：灵石 ' + (goal.reward.stones || 0) + ' · 悟性 ' + (goal.reward.insight || 0) + '）'}</small>${goalDone ? '<button class="v5guide-go" data-v5guide="rotateGoal">换一个目标</button>' : '<button class="v5guide-go" data-v5guide="goal">前往</button>'}</div>` : '';
  const card = unseenCard(state);
  const cardHtml = card ? `<div class="v5guide-intro" data-kind="${card}"><div class="v5guide-intro-head"><b>${INTRO_CARDS[card].title}</b><button class="v5guide-link" data-v5guide="dismissCard" data-kind="${card}">知道了</button></div><p>${INTRO_CARDS[card].body}</p></div>` : '';
  return `<div class="v5guide-card" id="v5GuidePanel">
    <div class="v5guide-head"><b>初入红尘 · 命途指引</b><span class="v5guide-muted">${done}/${STEPS.length} · ${pct}%</span><button class="v5guide-link" data-v5guide="skip">跳过</button></div>
    <div class="v5guide-progress"><i style="width:${pct}%"></i></div>
    ${cardHtml}
    <div class="v5guide-steps">${rows}</div>
    ${goalHtml}
  </div>`;
}
function renderGuideUi(){
  try {
    if(typeof injectAfterRender === 'function') injectAfterRender();
    const old = document.getElementById('v5GuidePanel');
    const main = document.getElementById('appMain');
    const pageEl = main && main.querySelector('[data-page]');
    if(!pageEl || !state || !state.created) return;
    const page = pageEl.dataset.page;
    if(page !== 'mingtu' && page !== 'mingtu-result'){ if(old) old.remove(); return; }
    const html = guidePanelHtml();
    if(!html) return;
    if(old){ old.outerHTML = html; return; }
    const anchor = document.getElementById('v5plusMingtuTools') || pageEl.querySelector('.v4-life-card');
    if(anchor) anchor.insertAdjacentHTML('beforebegin', html);
    else pageEl.insertAdjacentHTML('afterbegin', html);
  } catch(_){}
}
function ensureStyles(){
  if(document.getElementById('v5GuideStyles')) return;
  const st = document.createElement('style');
  st.id = 'v5GuideStyles';
  st.textContent = [
    '.v5guide-card{background:#fbf8f1;border:1px solid #e3d8c2;border-radius:14px;padding:11px 12px;margin:0 0 10px;font-size:12.5px;color:#4a4033;line-height:1.6;}',
    '.v5guide-card.skipped{padding:8px 12px;}',
    '.v5guide-head{display:flex;align-items:center;gap:8px;}',
    '.v5guide-head b{font-size:13.5px;color:#3d3225;flex:1;}',
    '.v5guide-muted{color:#8b7d67;font-size:11px;}',
    '.v5guide-link{border:0;background:none;color:#8a6a2f;font-size:11.5px;text-decoration:underline;padding:2px 4px;}',
    '.v5guide-progress{height:5px;border-radius:4px;background:#eee4d2;margin:7px 0 9px;overflow:hidden;}',
    '.v5guide-progress i{display:block;height:100%;background:linear-gradient(90deg,#c9a25a,#7d9b76);border-radius:4px;}',
    '.v5guide-steps{display:grid;gap:5px;}',
    '.v5guide-step{display:flex;align-items:flex-start;gap:7px;padding:5px 7px;border-radius:9px;background:#fffdf8;border:1px solid #efe6d5;}',
    '.v5guide-step.done{opacity:.62;}',
    '.v5guide-step i{font-style:normal;font-weight:700;color:#9a834f;width:14px;flex:0 0 auto;}',
    '.v5guide-step.done i{color:#4f8a63;}',
    '.v5guide-step div{flex:1;min-width:0;}',
    '.v5guide-step b{display:block;font-size:12.5px;color:#3d3225;}',
    '.v5guide-step small{display:block;font-size:11px;color:#8b7d67;line-height:1.55;}',
    '.v5guide-go{flex:0 0 auto;border:1px solid #d9c7a2;background:#fff7e8;color:#7a5a22;border-radius:8px;padding:3px 9px;font-size:11px;align-self:center;}',
    '.v5guide-goal{margin-top:8px;padding:8px 9px;border-radius:10px;background:#f3efe2;border:1px dashed #d8c9a8;}',
    '.v5guide-goal span{display:inline-block;font-size:10.5px;color:#8a6a2f;letter-spacing:.08em;margin-right:6px;}',
    '.v5guide-goal b{font-size:12.5px;color:#3d3225;}',
    '.v5guide-goal small{display:block;font-size:11px;color:#7d715e;line-height:1.55;margin-top:2px;}',
    '.v5guide-goal.done{background:#eef4ea;border-color:#bcd2b3;}',
    '.v5guide-intro{margin:7px 0 8px;padding:9px 10px;border-radius:10px;background:#fff8e8;border:1px solid #e6d3a6;}',
    '.v5guide-intro-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
    '.v5guide-intro-head b{font-size:12.5px;color:#6f5320;}',
    '.v5guide-intro p{margin:4px 0 0;font-size:11.5px;color:#6c5f4b;line-height:1.65;}'
  ].join('\n');
  document.head.appendChild(st);
}
function handleClick(ev){
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-v5guide]') : null;
  if(!btn) return;
  const act = btn.dataset.v5guide;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(act === 'skip') skipGuide();
  else if(act === 'resume') resumeGuide();
  else if(act === 'step') guideStepAction(btn.dataset.step);
  else if(act === 'goal') goalAction();
  else if(act === 'rotateGoal') rotateGoal();
  else if(act === 'dismissCard') dismissCard(btn.dataset.kind);
}
function registerHooks(){
  if(K && K.registerClick) K.registerClick(handleClick);
  else document.addEventListener('click', handleClick, true);
  if(K){
    K.on('choice', function(){ try { tick(); } catch(_){} });
    K.on('timeAdvance', function(){ try { tick(); } catch(_){} });
    K.on('worldAdvance', function(){ try { tick(); } catch(_){} });
    K.on('breakDone', function(){ try { tick(); } catch(_){} });
    K.on('render', function(){ try { setTimeout(renderGuideUi, 0); } catch(_){} });
    K.on('renderRestore', function(){ try { setTimeout(renderGuideUi, 0); } catch(_){} });
  }
}
ensureStyles();
registerHooks();
setTimeout(function(){ try { tick(); renderGuideUi(); } catch(_){} }, 80);

window.V5Guide = {
  STEPS, GOALS, INTRO_CARDS,
  ensure: ensureGuide, tick, currentGoal, stepDone,
  panelHtml: guidePanelHtml, render: renderGuideUi,
  skip: skipGuide, resume: resumeGuide, dismissCard, rotateGoal
};
})();
</script>
