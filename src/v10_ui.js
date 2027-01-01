(function(){
'use strict';
const VERSION = '10.0.0';
const PREFS_KEY = 'cy_v10_ui_prefs';
const THEME_FALLBACK = [
  { id:'ink', name:'水墨青山', desc:'浅色宣纸、青绿山水、墨色文字', color:'#f2efe5' },
  { id:'star', name:'玄夜星河', desc:'深蓝夜幕、星辰、金色纹饰', color:'#08111f' },
  { id:'crimson', name:'魔道赤月', desc:'暗黑岩石、深红月色、暗金纹理', color:'#130b0d' }
];
const AVATAR_STAGES = [
  { id:'infant', name:'婴幼', glyph:'婴', desc:'襁褓初啼，灵根未显。' },
  { id:'child', name:'少年', glyph:'童', desc:'总角闻道，初识天地。' },
  { id:'youth', name:'青年', glyph:'少', desc:'意气风发，剑指长生。' },
  { id:'adult', name:'中年', glyph:'壮', desc:'道心沉稳，一方砥柱。' },
  { id:'elder', name:'老年', glyph:'老', desc:'鹤发苍颜，阅尽沧桑。' },
  { id:'rejuvenated', name:'返老还童', glyph:'返', desc:'大道回春，白发转青，韶华重归。' },
  { id:'ascended', name:'飞升仙人', glyph:'仙', desc:'霞举飞升，超脱凡尘。' }
];
const AVATAR_PALETTES = {
  ink: { robeA:'#3f7c69', robeB:'#173f37', trim:'#c39a52', skin:'#f0d5b6', hair:'#1d2521', auraIn:'#f1deae', auraOut:'#2f6a5b', sword:'#dbe8e3', demonA:'#5a2030', demonB:'#1c0c12', halo:'#e0bf78', ribbon:'#e9d8b0' },
  star: { robeA:'#31548a', robeB:'#0c1a33', trim:'#d8b25e', skin:'#efd5ba', hair:'#0a1122', auraIn:'#f1d38a', auraOut:'#3f6db0', sword:'#e8f1ff', demonA:'#49203f', demonB:'#140a1c', halo:'#e9c77c', ribbon:'#cdd9f2' },
  crimson: { robeA:'#7d2c31', robeB:'#2a0d13', trim:'#c79a4c', skin:'#ead0b4', hair:'#120a0c', auraIn:'#e58a6a', auraOut:'#7a1f2a', sword:'#f0dcd0', demonA:'#8e1f2a', demonB:'#22070c', halo:'#d8a45a', ribbon:'#e3b9a6' }
};
const CURTAIN_DEFS = {
  breakthrough: { glyph:'破', title:'境界突破', line:'气海开阖，道基更进一重。' },
  tribulation: { glyph:'劫', title:'雷劫加身', line:'九霄雷落，渡过便是新天。' },
  artifact: { glyph:'兵', title:'神兵出世', line:'炉火纯青，锋芒自鸣。' },
  talent: { glyph:'赋', title:'天赋觉醒', line:'命格星盘，又亮起一颗星。' },
  secret: { glyph:'境', title:'秘境洞开', line:'云雾深处，别有洞天。' },
  boss: { glyph:'战', title:'强敌伏诛', line:'一剑既出，山河俱静。' },
  sect: { glyph:'宗', title:'山门晋升', line:'钟鸣九响，宗门气象一新。' },
  partner: { glyph:'缘', title:'红尘结缘', line:'自此仙途有你，风雨同舟。' },
  family: { glyph:'家', title:'家族肇建', line:'一脉薪火，自此开枝散叶。' },
  ascension: { glyph:'飞', title:'霞举飞升', line:'凡尘已远，仙路在脚下展开。' },
  emperor: { glyph:'帝', title:'仙帝临世', line:'万界俯首，日月同辉。' },
  reincarnation: { glyph:'轮', title:'再入轮回', line:'前尘入梦，来世再问长生。' },
  death: { glyph:'终', title:'此生落幕', line:'尘归尘，土归土，故事仍在流传。' }
};
const PANEL_TITLES = {
  overview:'玩法总览', batch:'闭关过月', batchResult:'闭关小结', achievements:'成就图鉴',
  links:'机缘详情', ledger:'资源账本', timeline:'人生时间轴', codex:'修仙百科',
  saves:'多存档槽', diagnostics:'诊断与修复', appearance:'法相与外观'
};

let pendingDifficulty = '';
let pendingStartApply = false;
let injectTimer = null;
let curtainTimer = null;
let activePanel = null;
let pendingDeleteId = '';
let audioCtx = null;
let uiReady = false;
let lastToastAt = 0;
let lastFocus = null;
const foldOpen = Object.create(null);
const seen = { ready:false, realm:-1, layer:0, sectCreated:false, sectRank:0, dead:false, reinc:0, crew:0, secret:0, forge:0, talents:0, ascended:false };
const fx = { canvas:null, ctx:null, raf:0, particles:[], seed:'', w:0, h:0, last:0, running:false, color:'#e7c97a' };

function stateNow(){ try { return typeof state !== 'undefined' ? state : (window.state || null); } catch(_) { return window.state || null; } }
function core(){ return window.V10Core || null; }
function wire(){ return window.V10Wire || null; }
function ux(){ return window.CYUX && typeof window.CYUX === 'object' ? window.CYUX : null; }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]; }); }
function num(v, fallback){ const n = Number(v); return Number.isFinite(n) ? n : (fallback === undefined ? 0 : fallback); }
function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
function round(v, fallback){ return Math.round(num(v, fallback)); }
function arr(v){ return Array.isArray(v) ? v : []; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function fmtNum(v){
  const n = num(v, 0);
  if(Math.abs(n) >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
  if(Math.abs(n) >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  return String(Math.round(n));
}
function toastSafe(text){ try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 90)); } catch(_){} }
function saveSafe(){ try { if(typeof saveState === 'function') saveState(); } catch(_){} }
function renderSafe(){ try { if(typeof window.renderGame === 'function') window.renderGame(); } catch(err){ pushErr(err, 'ui-render'); } }
function pushErr(err, where){ try { if(core()) core().pushError(stateNow(), err, where); } catch(_){} }
function ageLabel(s){
  try { if(window.V55Story && typeof V55Story.ageLabel === 'function') return V55Story.ageLabel(s); } catch(_){}
  return Math.floor(num(s.ageMonths, 0) / 12) + ' 岁';
}
function realmName(s){
  try { if(typeof realmTitle === 'function') return realmTitle(s); } catch(_){}
  try { if(typeof REALMS !== 'undefined' && REALMS[s.realm]) return REALMS[s.realm].name + ' ' + num(s.layer, 1) + ' 层'; } catch(_){}
  return '炼气 ' + num(s.layer, 1) + ' 层';
}
function locName(s){
  try { const l = window.V3 && V3.getLoc ? V3.getLoc(s.currentLoc) : null; if(l && l.name) return l.name; } catch(_){}
  return '山野';
}
function dateLabel(s){
  try { if(window.V3 && typeof V3.worldDateLabel === 'function') return V3.worldDateLabel(Math.max(1, num(s.worldMonths, 1))); } catch(_){}
  return '第 ' + Math.max(1, num(s.worldMonths, 1)) + ' 月';
}
function seasonText(s){
  try { if(window.V54World && typeof V54World.seasonText === 'function') return V54World.seasonText(s); } catch(_){}
  return '四时流转';
}
function qiMaxSafe(s){
  try { if(typeof qiMax === 'function') return Math.max(1, qiMax(s)); } catch(_){}
  try { if(typeof REALMS !== 'undefined' && REALMS[s.realm]) return Math.max(1, Math.round(REALMS[s.realm].base * Math.pow(1.23, num(s.layer, 1) - 1))); } catch(_){}
  return Math.max(1, num(s.qi, 1));
}
function statsSafe(s){
  try { if(typeof stats === 'function') return stats(s); } catch(_){}
  return { power:0, maxHp:1, maxMp:1 };
}
function remainYears(s){
  try { if(window.V34Destiny && typeof V34Destiny.effectiveRemainYears === 'function') return num(V34Destiny.effectiveRemainYears(s), 0); } catch(_){}
  return 99;
}
function readPrefs(){
  try { const raw = localStorage.getItem(PREFS_KEY); const p = raw ? JSON.parse(raw) : {}; return p && typeof p === 'object' ? p : {}; } catch(_){ return {}; }
}
function writePrefs(patch){
  try { const p = Object.assign(readPrefs(), obj(patch)); localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch(_){}
}
function themeDefs(){ const C = core(); return C && Array.isArray(C.THEMES) && C.THEMES.length ? C.THEMES : THEME_FALLBACK; }
function themeId(s){
  if(s && s.created && core()){ try { return core().ensure(s).settings.theme || 'ink'; } catch(_){} }
  const p = readPrefs();
  return p.theme && themeDefs().some(function(t){ return t.id === p.theme; }) ? p.theme : 'ink';
}
function settingsOf(s){
  if(s && s.created && core()){ try { return core().ensure(s).settings; } catch(_){} }
  const p = readPrefs();
  return { theme:p.theme || 'ink', difficulty:p.difficulty || 'niting', pace:'normal', textSpeed:'normal', lowFx:false, fxEnabled:p.fx !== false, audio:p.audio !== false, volume:num(p.volume, 0.55), autoPause:true, autoEquip:true, onboarding:true };
}
function fxEnabled(s){
  try { if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false; } catch(_){}
  const st = settingsOf(s);
  return !!(st.fxEnabled && !st.lowFx);
}

/* ==================== 主题 ==================== */
function applyTheme(id, s, persist){
  const defs = themeDefs();
  const def = defs.find(function(t){ return t.id === id; }) || defs[0] || THEME_FALLBACK[0];
  document.documentElement.setAttribute('data-v10-theme', def.id);
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute('content', def.color || '#f2efe5');
  document.body.classList.remove('v10-theme-ink', 'v10-theme-star', 'v10-theme-crimson');
  document.body.classList.add('v10-theme-' + def.id);
  const btn = document.getElementById('themeBtn');
  if(btn){
    btn.setAttribute('data-theme', def.id);
    btn.setAttribute('aria-label', '切换主题，当前' + def.name);
    btn.setAttribute('title', '主题 · ' + def.name);
    const glyph = btn.querySelector('.v10-theme-glyph');
    if(glyph) glyph.textContent = def.id === 'star' ? '星' : def.id === 'crimson' ? '月' : '墨';
  }
  if(persist){
    if(s && s.created && core()){ try { core().applySettings(s, { theme:def.id }); } catch(_){} }
    writePrefs({ theme:def.id });
  }
  updateFxMode(s);
  updateAtmosphere(s);
  return def;
}
function cycleTheme(){
  const s = stateNow();
  const defs = themeDefs();
  const cur = themeId(s);
  const idx = Math.max(0, defs.findIndex(function(t){ return t.id === cur; }));
  const next = defs[(idx + 1) % defs.length];
  applyTheme(next.id, s, true);
  if(s && s.created){ saveSafe(); refreshSettingsBlocks(); refreshActivePanel(); }
  toastSafe('已换主题 · ' + next.name);
  playSound('tap');
}
function updateFxMode(s){
  const on = fxEnabled(s);
  document.documentElement.classList.toggle('v10-fx-off', !on);
  document.body.classList.toggle('v10-fx-off', !on);
  if(!on) stopFxLoop(); else updateFxLoop();
}

/* ==================== 动态场景 ==================== */
function cloudSvg(){
  return '<svg viewBox="0 0 900 160" preserveAspectRatio="none"><path d="M0 98 Q70 60 140 90 Q190 44 270 80 Q330 52 390 88 Q450 40 530 82 Q600 48 670 88 Q740 56 810 90 Q860 68 900 98 V160 H0 Z" fill="currentColor"/></svg>';
}
function mountSvg(layer){
  const paths = [
    'M0 244 L90 150 L160 206 L250 110 L340 200 L420 150 L520 232 L640 128 L740 205 L850 140 L960 220 L1080 150 L1200 240 V320 H0 Z',
    'M0 270 Q110 190 200 236 T380 186 Q480 120 570 226 T780 190 Q900 150 1020 228 T1200 206 V320 H0 Z',
    'M0 298 Q150 242 280 280 T560 252 Q720 220 860 274 T1200 262 V320 H0 Z'
  ];
  return '<svg viewBox="0 0 1200 320" preserveAspectRatio="none"><path d="' + paths[layer] + '" fill="currentColor"/></svg>';
}
function ensureAtmosphere(){
  if(document.getElementById('v10Atmosphere')) return;
  const el = document.createElement('div');
  el.id = 'v10Atmosphere';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="v10-sky"></div><div class="v10-stars"></div><div class="v10-sun"></div><div class="v10-moon"></div>' +
    '<div class="v10-cloudband v10-cloud-a">' + cloudSvg() + '</div>' +
    '<div class="v10-cloudband v10-cloud-b">' + cloudSvg() + '</div>' +
    '<div class="v10-cloudband v10-cloud-c">' + cloudSvg() + '</div>' +
    '<div class="v10-range v10-range-far">' + mountSvg(0) + '</div>' +
    '<div class="v10-range v10-range-mid">' + mountSvg(1) + '</div>' +
    '<div class="v10-range v10-range-near">' + mountSvg(2) + '</div>' +
    '<div class="v10-weather" id="v10Weather"></div>' +
    '<canvas id="v10FxCanvas" class="v10-fx-canvas"></canvas>' +
    '<div class="v10-vignette"></div>';
  document.body.insertBefore(el, document.body.firstChild);
  fx.canvas = document.getElementById('v10FxCanvas');
  fx.ctx = fx.canvas ? fx.canvas.getContext('2d') : null;
  window.addEventListener('resize', function(){ resizeCanvas(); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden) stopFxLoop(); else if(fxEnabled(stateNow())) updateFxLoop(); });
}
function hashUnit(text){
  let h = 2166136261;
  const str = String(text || '');
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 2246822507);
  h ^= h >>> 13; h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function resizeCanvas(){
  if(!fx.canvas) return;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const w = Math.max(1, window.innerWidth || 390);
  const h = Math.max(1, window.innerHeight || 844);
  if(fx.w === w && fx.h === h) return;
  fx.w = w; fx.h = h;
  fx.canvas.width = Math.round(w * dpr);
  fx.canvas.height = Math.round(h * dpr);
  if(fx.ctx) fx.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function stopFxLoop(){
  fx.running = false;
  if(fx.raf){ try { cancelAnimationFrame(fx.raf); } catch(_){} fx.raf = 0; }
}
function updateFxLoop(){
  if(!fxEnabled(stateNow()) || !fx.canvas || !fx.ctx) { stopFxLoop(); return; }
  resizeCanvas();
  if(fx.running) return;
  fx.running = true;
  try { fx.raf = requestAnimationFrame(fxTick); } catch(_){ fx.running = false; }
}
function seedParticles(seed, count){
  fx.particles = [];
  fx.seed = seed;
  try { fx.color = getComputedStyle(document.documentElement).getPropertyValue('--v10-mote').trim() || '#e7c97a'; } catch(_){ fx.color = '#e7c97a'; }
  for(let i = 0; i < count; i++){
    fx.particles.push({
      x: hashUnit(seed + '|px|' + i), y: hashUnit(seed + '|py|' + i),
      r: 0.8 + hashUnit(seed + '|pr|' + i) * 2.2,
      vx: (hashUnit(seed + '|vx|' + i) - 0.35) * 0.010,
      vy: -(0.004 + hashUnit(seed + '|vy|' + i) * 0.012),
      a: 0.25 + hashUnit(seed + '|pa|' + i) * 0.5,
      tw: 0.6 + hashUnit(seed + '|pt|' + i) * 1.8,
      ph: hashUnit(seed + '|ph|' + i) * 6.283
    });
  }
}
function fxTick(ts){
  if(!fx.running) return;
  if(!fxEnabled(stateNow()) || document.hidden){ stopFxLoop(); return; }
  if(ts - fx.last < 42){ fx.raf = requestAnimationFrame(fxTick); return; }
  fx.last = ts;
  const ctx = fx.ctx;
  const w = fx.w, h = fx.h;
  if(ctx){
    ctx.clearRect(0, 0, w, h);
    const t = ts / 1000;
    for(let i = 0; i < fx.particles.length; i++){
      const p = fx.particles[i];
      p.x += p.vx * 0.4; p.y += p.vy * 0.4;
      if(p.y < -0.05) { p.y = 1.05; p.x = hashUnit(fx.seed + '|rx|' + i + '|' + Math.round(t)); }
      if(p.x < -0.05) p.x = 1.05; else if(p.x > 1.05) p.x = -0.05;
      const alpha = p.a * (0.45 + 0.55 * Math.sin(t * p.tw + p.ph));
      if(alpha <= 0.02) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fx.color;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  fx.raf = requestAnimationFrame(fxTick);
}
function seasonOfMonth(month){
  const m = Math.max(1, Math.floor(num(month, 1)));
  return ['spring', 'summer', 'autumn', 'winter'][Math.floor(((m - 1) % 12) / 3)];
}
function weatherOf(s, month, season){
  let omen = '';
  try { if(window.V54World && typeof V54World.omenFor === 'function'){ const om = V54World.omenFor(s, month); omen = om && om.id || ''; } } catch(_){}
  const r = hashUnit(String(s.worldSeed || 'cy') + '|v10weather|' + month);
  if(omen === 'snow') return season === 'winter' ? 'snow' : 'rain';
  if(omen === 'spiritTide') return 'motes';
  if(omen === 'plague') return 'fog';
  if(omen === 'drought') return 'clear';
  if(omen === 'bumper') return season === 'spring' ? 'petals' : season === 'autumn' ? 'leaves' : season === 'winter' ? 'snow' : 'clear';
  if(season === 'spring') return r < 0.3 ? 'petals' : r < 0.42 ? 'rain' : 'clear';
  if(season === 'summer') return r < 0.22 ? 'rain' : 'clear';
  if(season === 'autumn') return r < 0.28 ? 'leaves' : r < 0.38 ? 'rain' : 'clear';
  return r < 0.42 ? 'snow' : 'clear';
}
function renderWeatherDom(weather, seed){
  const box = document.getElementById('v10Weather');
  if(!box) return;
  if(['rain', 'snow', 'petals', 'leaves'].indexOf(weather) < 0){ box.innerHTML = ''; return; }
  const cls = weather === 'rain' ? 'v10-rain' : weather === 'snow' ? 'v10-snow' : weather === 'petals' ? 'v10-petals' : 'v10-leaves';
  const count = weather === 'rain' ? 26 : weather === 'snow' ? 20 : 16;
  let html = '';
  for(let i = 0; i < count; i++){
    const left = (hashUnit(seed + '|w|' + weather + '|x|' + i) * 100).toFixed(1);
    const delay = (hashUnit(seed + '|w|' + weather + '|d|' + i) * 8).toFixed(2);
    const dur = (weather === 'rain' ? 1.4 : 7) + hashUnit(seed + '|w|' + weather + '|t|' + i) * (weather === 'rain' ? 1.2 : 7);
    const size = 0.7 + hashUnit(seed + '|w|' + weather + '|s|' + i) * 0.9;
    html += '<span class="v10-drop ' + cls + '" style="left:' + left + '%;animation-delay:-' + delay + 's;animation-duration:' + dur.toFixed(2) + 's;--v10-wsize:' + size.toFixed(2) + '"></span>';
  }
  box.innerHTML = html;
}
function updateAtmosphere(s){
  const el = document.getElementById('v10Atmosphere');
  if(!el) return;
  if(!s || !s.created){
    el.setAttribute('data-season', 'spring');
    el.setAttribute('data-day', 'day');
    el.setAttribute('data-weather', 'clear');
    renderWeatherDom('clear', 'pre');
    return;
  }
  const month = Math.max(1, Math.floor(num(s.worldMonths, 1)));
  const season = seasonOfMonth(month);
  const dayKeys = ['dawn', 'day', 'dusk', 'night'];
  const day = dayKeys[Math.floor(hashUnit(String(s.worldSeed || 'cy') + '|v10day|' + month) * 4) % 4];
  const weather = weatherOf(s, month, season);
  el.setAttribute('data-season', season);
  el.setAttribute('data-day', day);
  el.setAttribute('data-weather', weather);
  renderWeatherDom(weather, String(s.worldSeed || 'cy') + '|' + month);
  if(fxEnabled(s)){
    const count = (window.innerWidth || 390) < 520 ? 14 : 26;
    const seed = String(s.worldSeed || 'cy') + '|' + month + '|' + (weather === 'motes' ? 'tide' : season);
    if(fx.seed !== seed || fx.particles.length !== count) seedParticles(seed, count);
    updateFxLoop();
  } else {
    stopFxLoop();
  }
}

/* ==================== 原创合成音效 ==================== */
function playSound(kind){
  const s = stateNow();
  const st = settingsOf(s);
  if(!st.audio) return;
  if(s && typeof s.soundOn === 'boolean' && !s.soundOn) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if(!AC) return;
  try {
    if(!audioCtx) audioCtx = new AC();
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime;
    const notes = kind === 'success' ? [[660, 0], [880, 0.08]] : kind === 'break' ? [[146, 0], [220, 0.05], [440, 0.12]] : [[520, 0]];
    notes.forEach(function(pair){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'break' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(pair[0], t + pair[1]);
      if(kind === 'tap') osc.frequency.exponentialRampToValueAtTime(380, t + 0.09);
      const vol = clamp(num(st.volume, 0.55), 0, 1) * 0.085;
      gain.gain.setValueAtTime(0.0001, t + pair[1]);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + pair[1] + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + pair[1] + (kind === 'break' ? 0.55 : 0.22));
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t + pair[1]);
      osc.stop(t + pair[1] + (kind === 'break' ? 0.6 : 0.26));
    });
  } catch(_){}
}

/* ==================== 角色法相 ==================== */
function avatarStage(s, force){
  if(force && AVATAR_STAGES.some(function(x){ return x.id === force; })) return force;
  const age = num(s.ageMonths, 0) / 12;
  const realm = num(s.realm, 0);
  if(realm >= 9) return 'ascended';
  if(age >= 62 && realm >= 5) return 'rejuvenated';
  if(age < 3) return 'infant';
  if(age < 13) return 'child';
  if(age < 26) return 'youth';
  if(age < 58) return 'adult';
  return 'elder';
}
function avatarTraits(s){
  const tech = String(s.technique || '');
  const techniques = arr(s.techniques).map(String);
  const demon = num(s.heartDemon, 0) >= 45 || tech === 'wuxiang' || techniques.indexOf('wuxiang') >= 0 || s.sect === 'demon' || num(s.v34 && s.v34.forbiddenLv, 0) > 0;
  const sword = tech === 'taixu' || techniques.indexOf('taixu') >= 0 || s.sect === 'sword' || arr(s.titles).some(function(t){ return /剑/.test(String(t)); });
  const realm = num(s.realm, 0);
  const immortal = realm >= 9 || !!(s.immortal && s.immortal.unlocked);
  return { demon, sword, immortal, realm, emperor: realm >= 16 };
}
function avatarSvg(s, opts){
  opts = opts || {};
  const uid = String(opts.uid || 'v10av');
  const C = core();
  const c = s && s.created && C ? C.ensure(s) : null;
  const ap = c && c.ui && c.ui.appearance ? c.ui.appearance : { aura:true, orbit:true, dharma:true, particles:true, silhouette:true };
  const stage = avatarStage(s, opts.stage);
  const info = AVATAR_STAGES.find(function(x){ return x.id === stage; }) || AVATAR_STAGES[0];
  const theme = themeId(s);
  const base = AVATAR_PALETTES[theme] || AVATAR_PALETTES.ink;
  const traits = avatarTraits(s || {});
  const robeA = traits.demon ? base.demonA : (traits.immortal ? base.trim : base.robeA);
  const robeB = traits.demon ? base.demonB : base.robeB;
  const hair = stage === 'rejuvenated' ? '#e9e7df' : stage === 'elder' ? '#d8d4c8' : base.hair;
  const skin = base.skin, trim = base.trim, halo = base.halo;
  const ageYears = num(s.ageMonths, 0) / 12;
  const beard = stage === 'adult' ? ageYears >= 42 : stage === 'elder';
  const out = [];
  out.push('<svg class="v10-avatar v10-stage-' + stage + (traits.demon ? ' v10-is-demon' : '') + (traits.sword ? ' v10-is-sword' : '') + '" viewBox="0 0 220 260" role="img" aria-label="' + esc((s && s.name ? s.name : '修士') + '法相 · ' + info.name) + '">');
  out.push('<defs>');
  out.push('<radialGradient id="' + uid + '-aura" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="' + base.auraIn + '" stop-opacity=".5"/><stop offset="62%" stop-color="' + base.auraOut + '" stop-opacity=".2"/><stop offset="100%" stop-color="' + base.auraOut + '" stop-opacity="0"/></radialGradient>');
  out.push('<linearGradient id="' + uid + '-robe" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0%" stop-color="' + robeA + '"/><stop offset="100%" stop-color="' + robeB + '"/></linearGradient>');
  out.push('<linearGradient id="' + uid + '-trim" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + halo + '"/><stop offset="100%" stop-color="' + trim + '"/></linearGradient>');
  out.push('<linearGradient id="' + uid + '-ribbon" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="' + base.ribbon + '" stop-opacity=".15"/><stop offset="50%" stop-color="' + base.ribbon + '" stop-opacity=".75"/><stop offset="100%" stop-color="' + base.ribbon + '" stop-opacity=".1"/></linearGradient>');
  out.push('</defs>');
  if(ap.aura !== false) out.push('<circle class="v10-aura v10-breathe" cx="110" cy="132" r="104" fill="url(#' + uid + '-aura)"/>');
  if(ap.dharma !== false){
    out.push('<g class="v10-dharma">');
    out.push('<circle cx="110" cy="128" r="86" fill="none" stroke="' + (traits.demon ? base.demonA : trim) + '" stroke-width="1.2" stroke-opacity=".55" stroke-dasharray="2 7"/>');
    out.push('<circle cx="110" cy="128" r="70" fill="none" stroke="' + (traits.demon ? base.demonA : trim) + '" stroke-width=".8" stroke-opacity=".3"/>');
    for(let i = 0; i < 8; i++){
      const ang = i * Math.PI / 4;
      const px = (110 + Math.cos(ang) * 78).toFixed(1), py = (128 + Math.sin(ang) * 78).toFixed(1);
      out.push('<circle cx="' + px + '" cy="' + py + '" r="2.6" fill="' + (traits.demon ? base.demonA : trim) + '" opacity=".7"/>');
    }
    if(traits.demon){
      out.push('<path d="M110 34 L126 62 L158 48 L146 82 L186 90 L150 108 L182 136 L144 134 L154 172 L124 148 L110 186 L96 148 L66 172 L76 134 L38 136 L70 108 L34 90 L74 82 L62 48 L94 62 Z" fill="none" stroke="' + base.demonA + '" stroke-width="1.4" opacity=".55"/>');
      out.push('<ellipse cx="110" cy="120" rx="21" ry="12" fill="none" stroke="' + base.demonA + '" stroke-width="1.6" opacity=".75"/><circle cx="110" cy="120" r="4.6" fill="' + base.demonA + '" opacity=".9"/>');
    } else if(traits.immortal){
      for(let i = 0; i < 10; i++){
        out.push('<path d="M110 40 Q122 60 110 76 Q98 60 110 40 Z" fill="' + halo + '" opacity=".42" transform="rotate(' + (i * 36) + ' 110 128)"/>');
      }
    } else if(traits.sword){
      for(let i = 0; i < 3; i++){
        out.push('<path d="M110 36 L114 52 L110 70 L106 52 Z" fill="' + base.sword + '" opacity=".7" transform="rotate(' + (i * 120 + 40) + ' 110 128)"/>');
      }
    } else {
      out.push('<path d="M110 58 A70 70 0 0 1 180 128" fill="none" stroke="' + trim + '" stroke-width="1.6" opacity=".42"/><path d="M110 198 A70 70 0 0 1 40 128" fill="none" stroke="' + trim + '" stroke-width="1.6" opacity=".42"/>');
      out.push('<circle cx="110" cy="128" r="52" fill="none" stroke="' + trim + '" stroke-width=".8" opacity=".25"/>');
    }
    out.push('</g>');
  }
  if(stage === 'ascended'){
    out.push('<g class="v10-float">');
    out.push('<path d="M22 182 Q60 150 74 178 Q56 168 40 192 Z" fill="url(#' + uid + '-ribbon)" opacity=".7"/><path d="M198 182 Q160 150 146 178 Q164 168 180 192 Z" fill="url(#' + uid + '-ribbon)" opacity=".7"/>');
    out.push('<g opacity=".85">');
    for(let i = 0; i < 7; i++){
      out.push('<path d="M110 214 Q128 224 110 244 Q92 224 110 214 Z" fill="' + halo + '" opacity=".4" transform="rotate(' + (i * 51) + ' 110 232)"/>');
    }
    out.push('</g>');
    out.push('<ellipse cx="110" cy="236" rx="44" ry="8" fill="' + halo + '" opacity=".25"/>');
    out.push(avatarBody('ascended', robeA, robeB, hair, skin, trim, beard, base, uid));
    out.push('<circle cx="110" cy="80" r="34" fill="none" stroke="' + halo + '" stroke-width="2" opacity=".75"/><circle cx="110" cy="80" r="40" fill="none" stroke="' + halo + '" stroke-width=".8" opacity=".45" stroke-dasharray="1 6"/>');
    out.push('</g>');
  } else {
    if(stage === 'rejuvenated'){
      out.push('<path d="M76 176 Q66 200 78 238" fill="none" stroke="url(#' + uid + '-ribbon)" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="M144 176 Q154 200 142 238" fill="none" stroke="url(#' + uid + '-ribbon)" stroke-width="7" stroke-linecap="round" opacity=".55"/>');
    }
    out.push(avatarBody(stage, robeA, robeB, hair, skin, trim, beard, base, uid));
  }
  if(ap.orbit !== false){
    out.push('<g class="v10-orbit">');
    if(traits.demon){
      out.push('<circle cx="110" cy="24" r="6" fill="' + base.demonA + '" opacity=".85"/><circle cx="196" cy="132" r="4.5" fill="' + base.demonA + '" opacity=".7"/><circle cx="34" cy="160" r="4" fill="' + base.demonA + '" opacity=".6"/>');
    } else {
      const blade = traits.sword || traits.immortal || traits.realm >= 2;
      if(blade){
        out.push('<g transform="rotate(18 110 130)"><path d="M110 16 L114 40 L110 70 L106 40 Z" fill="' + base.sword + '" stroke="' + trim + '" stroke-width=".8"/><rect x="103" y="70" width="14" height="3.2" rx="1.4" fill="' + trim + '"/></g>');
        out.push('<g transform="rotate(140 110 130)"><path d="M110 18 L113 40 L110 64 L107 40 Z" fill="' + base.sword + '" stroke="' + trim + '" stroke-width=".8"/><rect x="104" y="64" width="12" height="3" rx="1.4" fill="' + trim + '"/></g>');
        out.push('<g transform="rotate(262 110 130)"><path d="M110 20 L113 40 L110 62 L107 40 Z" fill="' + base.sword + '" stroke="' + trim + '" stroke-width=".8"/><rect x="104" y="62" width="12" height="3" rx="1.4" fill="' + trim + '"/></g>');
      } else {
        out.push('<circle cx="110" cy="26" r="4" fill="' + halo + '" opacity=".85"/><circle cx="194" cy="140" r="3" fill="' + halo + '" opacity=".7"/><circle cx="36" cy="110" r="2.6" fill="' + halo + '" opacity=".65"/>');
      }
    }
    out.push('</g>');
  }
  if(ap.particles !== false){
    for(let i = 0; i < 6; i++){
      const px = (40 + hashUnit(String(s && s.worldSeed || 'cy') + '|spx|' + i) * 140).toFixed(1);
      const py = (36 + hashUnit(String(s && s.worldSeed || 'cy') + '|spy|' + i) * 150).toFixed(1);
      out.push('<circle class="v10-spark" cx="' + px + '" cy="' + py + '" r="' + (1 + (i % 3) * 0.6).toFixed(1) + '" fill="' + (traits.demon ? base.demonA : halo) + '" style="animation-delay:-' + (i * 0.55).toFixed(2) + 's"/>');
    }
  }
  out.push('</svg>');
  return out.join('');
}
function avatarBody(stage, robeA, robeB, hair, skin, trim, beard, base, uid){
  const robe = 'url(#' + (uid || 'v10av') + '-robe)';
  const grad = robeA && robeB ? 'fill="' + robe + '"' : 'fill="' + robeA + '"';
  const parts = [];
  const head = function(cx, cy, r, hairStyle, opts){
    opts = opts || {};
    const g = [];
    g.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + skin + '"/>');
    g.push('<path d="M' + (cx - r) + ' ' + (cy - 2) + ' Q' + (cx - r + 2) + ' ' + (cy - r - 6) + ' ' + cx + ' ' + (cy - r - 6) + ' Q' + (cx + r - 2) + ' ' + (cy - r - 6) + ' ' + (cx + r) + ' ' + (cy - 2) + ' Q' + (cx + r - 6) + ' ' + (cy - r * 0.5) + ' ' + cx + ' ' + (cy - r * 0.45) + ' Q' + (cx - r + 6) + ' ' + (cy - r * 0.5) + ' ' + (cx - r) + ' ' + (cy - 2) + ' Z" fill="' + hair + '"/>');
    if(hairStyle === 'buns'){ g.push('<circle cx="' + (cx - r + 1) + '" cy="' + (cy - r - 2) + '" r="7" fill="' + hair + '"/><circle cx="' + (cx + r - 1) + '" cy="' + (cy - r - 2) + '" r="7" fill="' + hair + '"/>'); }
    if(hairStyle === 'topknot' || hairStyle === 'crown'){ g.push('<circle cx="' + cx + '" cy="' + (cy - r - 8) + '" r="8.5" fill="' + hair + '"/><rect x="' + (cx - 9) + '" y="' + (cy - r - 12) + '" width="18" height="4" rx="2" fill="' + trim + '"/>'); }
    if(hairStyle === 'crown'){ g.push('<path d="M' + (cx - 11) + ' ' + (cy - r - 9) + ' L' + (cx - 7) + ' ' + (cy - r - 22) + ' L' + cx + ' ' + (cy - r - 13) + ' L' + (cx + 7) + ' ' + (cy - r - 22) + ' L' + (cx + 11) + ' ' + (cy - r - 9) + ' Z" fill="' + trim + '"/>'); }
    if(hairStyle === 'white'){ g.push('<path d="M' + (cx - r) + ' ' + (cy - 4) + ' Q' + (cx - r - 10) + ' ' + (cy + r * 1.9) + ' ' + (cx - r + 2) + ' ' + (cy + r * 2.5) + ' L' + (cx - r + 8) + ' ' + (cy + 4) + ' Z" fill="' + hair + '"/><path d="M' + (cx + r) + ' ' + (cy - 4) + ' Q' + (cx + r + 10) + ' ' + (cy + r * 1.9) + ' ' + (cx + r - 2) + ' ' + (cy + r * 2.5) + ' L' + (cx + r - 8) + ' ' + (cy + 4) + ' Z" fill="' + hair + '"/>'); }
    if(hairStyle === 'elder'){ g.push('<path d="M' + (cx - r + 2) + ' ' + (cy - 8) + ' Q' + cx + ' ' + (cy - r - 12) + ' ' + (cx + r - 2) + ' ' + (cy - 8) + '" fill="none" stroke="' + hair + '" stroke-width="6" stroke-linecap="round"/>'); }
    g.push('<path d="M' + (cx - 9) + ' ' + (cy - 1) + ' Q' + (cx - 5) + ' ' + (cy + 2) + ' ' + (cx - 1) + ' ' + (cy - 1) + '" fill="none" stroke="#3a2a20" stroke-width="1.5" stroke-linecap="round"/>');
    g.push('<path d="M' + (cx + 1) + ' ' + (cy - 1) + ' Q' + (cx + 5) + ' ' + (cy + 2) + ' ' + (cx + 9) + ' ' + (cy - 1) + '" fill="none" stroke="#3a2a20" stroke-width="1.5" stroke-linecap="round"/>');
    g.push('<path d="M' + (cx - 3) + ' ' + (cy + 8) + ' Q' + cx + ' ' + (cy + 11) + ' ' + (cx + 3) + ' ' + (cy + 8) + '" fill="none" stroke="#9a4a3e" stroke-width="1.3" stroke-linecap="round"/>');
    if(opts.beard){
      g.push('<path d="M' + (cx - r + 5) + ' ' + (cy + r - 6) + ' Q' + (cx - r + 2) + ' ' + (cy + r + 26) + ' ' + cx + ' ' + (cy + r + 40) + ' Q' + (cx + r - 2) + ' ' + (cy + r + 26) + ' ' + (cx + r - 5) + ' ' + (cy + r - 6) + ' Q' + cx + ' ' + (cy + r + 2) + ' ' + (cx - r + 5) + ' ' + (cy + r - 6) + ' Z" fill="' + hair + '" opacity=".9"/>');
    }
    return g.join('');
  };
  if(stage === 'infant'){
    parts.push('<ellipse cx="110" cy="232" rx="50" ry="11" fill="' + trim + '" opacity=".35"/>');
    parts.push('<path d="M78 230 Q66 202 84 184 Q110 170 136 184 Q154 202 142 230 Q110 242 78 230 Z" ' + grad + '/>');
    parts.push('<path d="M84 206 Q110 218 136 206" fill="none" stroke="' + trim + '" stroke-width="2" opacity=".75"/><path d="M92 188 Q110 196 128 188" fill="none" stroke="' + trim + '" stroke-width="1.4" opacity=".55"/>');
    parts.push(head(110, 162, 23, 'tuft'));
    parts.push('<circle cx="110" cy="137" r="5" fill="' + hair + '"/>');
  } else if(stage === 'child'){
    parts.push('<path d="M82 234 Q74 202 88 180 Q110 168 132 180 Q146 202 138 234 Q110 244 82 234 Z" ' + grad + '/>');
    parts.push('<path d="M98 182 L110 200 L122 182" fill="none" stroke="' + trim + '" stroke-width="2.4"/>');
    parts.push('<rect x="92" y="204" width="36" height="6" rx="3" fill="' + trim + '"/>');
    parts.push(head(110, 150, 21, 'buns'));
  } else if(stage === 'youth'){
    parts.push('<path d="M82 238 Q72 200 82 154 Q92 132 110 128 Q128 132 138 154 Q148 200 138 238 Z" ' + grad + '/>');
    parts.push('<path d="M84 156 Q64 178 74 208 Q84 202 88 184 Z" fill="' + robeB + '" opacity=".85"/><path d="M136 156 Q156 178 146 208 Q136 202 132 184 Z" fill="' + robeB + '" opacity=".85"/>');
    parts.push('<path d="M99 132 L110 154 L121 132" fill="none" stroke="' + trim + '" stroke-width="2.6"/><rect x="88" y="180" width="44" height="8" rx="3" fill="' + trim + '"/><path d="M110 188 L110 212" stroke="' + trim + '" stroke-width="2"/><circle cx="110" cy="216" r="4.5" fill="' + trim + '"/>');
    parts.push(head(110, 104, 20, 'topknot'));
    if(base && base.sword) parts.push('<g opacity=".8"><path d="M148 78 L160 66" stroke="' + base.sword + '" stroke-width="2.4" stroke-linecap="round"/><path d="M143 73 L153 83" stroke="' + trim + '" stroke-width="2.4"/></g>');
  } else if(stage === 'adult'){
    parts.push('<path d="M72 238 Q62 196 74 144 Q86 118 110 114 Q134 118 146 144 Q158 196 148 238 Z" ' + grad + '/>');
    parts.push('<path d="M74 146 Q50 176 62 214 Q76 204 82 180 Z" fill="' + robeB + '" opacity=".85"/><path d="M146 146 Q170 176 158 214 Q144 204 138 180 Z" fill="' + robeB + '" opacity=".85"/>');
    parts.push('<path d="M96 120 L110 148 L124 120" fill="none" stroke="' + trim + '" stroke-width="3"/><rect x="82" y="174" width="56" height="9" rx="3" fill="' + trim + '"/><path d="M110 183 L110 212" stroke="' + trim + '" stroke-width="2.2"/><circle cx="110" cy="216" r="5" fill="' + trim + '"/><path d="M110 221 L106 234 M110 221 L114 234" stroke="' + trim + '" stroke-width="1.4"/>');
    parts.push(head(110, 92, 21, 'crown', { beard: beard }));
  } else if(stage === 'elder'){
    parts.push('<path d="M80 238 Q64 202 78 160 Q90 138 112 134 Q132 136 144 154 Q156 198 142 238 Z" ' + grad + '/>');
    parts.push('<path d="M82 158 Q60 182 70 214 Q82 206 88 186 Z" fill="' + robeB + '" opacity=".85"/>');
    parts.push('<path d="M98 140 L112 162 L126 140" fill="none" stroke="' + trim + '" stroke-width="2.6"/><rect x="86" y="184" width="50" height="8" rx="3" fill="' + trim + '"/>');
    parts.push('<line x1="162" y1="120" x2="168" y2="238" stroke="#6b4a2b" stroke-width="4.5" stroke-linecap="round"/><circle cx="162" cy="114" r="8" fill="' + trim + '" opacity=".9"/><path d="M156 104 Q162 92 168 104" fill="none" stroke="' + trim + '" stroke-width="2.4"/>');
    parts.push(head(114, 108, 20, 'elder', { beard: true }));
  } else if(stage === 'rejuvenated'){
    parts.push('<path d="M82 238 Q72 200 82 154 Q92 132 110 128 Q128 132 138 154 Q148 200 138 238 Z" ' + grad + '/>');
    parts.push('<path d="M84 156 Q64 178 74 208 Q84 202 88 184 Z" fill="' + robeB + '" opacity=".85"/><path d="M136 156 Q156 178 146 208 Q136 202 132 184 Z" fill="' + robeB + '" opacity=".85"/>');
    parts.push('<path d="M98 132 L110 154 L122 132" fill="none" stroke="' + trim + '" stroke-width="2.8"/><rect x="86" y="178" width="48" height="9" rx="3" fill="' + trim + '"/><path d="M110 187 Q122 206 112 226 Q104 208 110 187 Z" fill="' + trim + '" opacity=".8"/>');
    parts.push(head(110, 104, 20, 'white'));
    parts.push('<circle cx="110" cy="92" r="26" fill="none" stroke="' + trim + '" stroke-width="1.2" opacity=".55" stroke-dasharray="2 5"/>');
  } else if(stage === 'ascended'){
    parts.push('<path d="M70 234 Q58 194 72 140 Q86 112 110 108 Q134 112 148 140 Q162 194 150 234 Z" ' + grad + '/>');
    parts.push('<path d="M72 142 Q44 176 58 220 Q74 208 80 182 Z" fill="' + base.ribbon + '" opacity=".45"/><path d="M148 142 Q176 176 162 220 Q146 208 140 182 Z" fill="' + base.ribbon + '" opacity=".45"/>');
    parts.push('<path d="M94 114 L110 146 L126 114" fill="none" stroke="' + trim + '" stroke-width="3.2"/><rect x="80" y="172" width="60" height="9" rx="3" fill="' + trim + '"/><circle cx="110" cy="196" r="8" fill="none" stroke="' + trim + '" stroke-width="2"/><path d="M110 204 L110 224" stroke="' + trim + '" stroke-width="2"/>');
    parts.push(head(110, 84, 19, 'crown'));
  }
  return parts.join('');
}
function avatarLabel(s, force){
  const stage = avatarStage(s, force);
  const info = AVATAR_STAGES.find(function(x){ return x.id === stage; }) || AVATAR_STAGES[0];
  const traits = avatarTraits(s || {});
  const tags = [];
  if(traits.immortal) tags.push('仙气');
  if(traits.demon) tags.push('魔气');
  if(traits.sword) tags.push('剑意');
  if(traits.emperor) tags.push('帝威');
  return { stage, name:info.name, glyph:info.glyph, desc:info.desc, tags };
}
function collectStage(s){
  if(!s || !s.created || !core()) return;
  if(window.__v54Importing || s._v34Importing) return;
  try {
    const c = core().ensure(s);
    const ap = c.ui.appearance;
    if(!ap.collected || typeof ap.collected !== 'object') ap.collected = {};
    const stage = avatarStage(s);
    if(!ap.collected[stage]){
      ap.collected[stage] = Math.max(1, round(s.worldMonths, 1));
      core().log(s, 'appearance', '法相外观收录：' + avatarLabel(s).name, stage);
    }
  } catch(_){}
}

/* ==================== 首页总览与快捷坞 ==================== */
function titleOf(s, c){
  const ap = c && c.ui && c.ui.appearance ? c.ui.appearance : {};
  if(ap.title) return String(ap.title);
  const titles = arr(s.titles).filter(Boolean);
  return titles.length ? String(titles[titles.length - 1]) : '';
}
function currentSceneInfo(s){
  try {
    if(s.mingTu && s.mingTu.lastResult && s.mingTu.lastResult.title) return { title:String(s.mingTu.lastResult.title).slice(0, 28), done:true };
    const sc = window.V34Destiny && typeof V34Destiny.currentScene === 'function' ? V34Destiny.currentScene() : null;
    if(sc && sc.title) return { title:String(sc.title).slice(0, 28), done:false };
  } catch(_){}
  return { title:'风平浪静', done:false };
}
function guideText(s){
  try {
    const C = core();
    if(C && s && s.created && C.ensure(s).settings.onboarding === false) return '';
    const G = ux() && ux().guide;
    if(!G || typeof G.text !== 'function') return '';
    const text = G.text(s);
    return typeof text === 'string' ? text.trim().slice(0, 140) : '';
  } catch(_){ return ''; }
}
function advice(s){
  const guided = guideText(s);
  if(guided) return guided;
  if(s.mortalDead) return '此生已落幕，薪火与轮回仍在等你。';
  const hasResult = !!(s.mingTu && s.mingTu.lastResult);
  if(!hasResult){
    const bookCount = arr(s.mingTu && s.mingTu.book).length;
    return bookCount ? '读完本折，按自己的心性落笔；下一步由你决定。' : '此刻先读眼前故事，下一步选一条符合心性的路。';
  }
  const qmax = qiMaxSafe(s), qi = num(s.qi, 0);
  if(qi >= qmax) return '灵气已圆满，可前往修行冲关破境。';
  const heart = num(s.heartDemon, 0);
  if(heart >= 45) return '心魔偏重，宜静心调息或坐忘悟道。';
  const rem = remainYears(s);
  if(rem > 0 && rem < 3) return '余寿不足三年，尽快破境或寻延寿机缘。';
  if(qi / qmax > 0.7) return '灵气将满，可继续吐纳，或打开闭关过月。';
  return '先看本折的实际变化，再继续这段人生。';
}
function uxHelper(s){
  return Object.freeze({
    esc:esc,
    fmtNum:fmtNum,
    qiMax:qiMaxSafe,
    remainYears:remainYears,
    realmName:realmName,
    ageLabel:ageLabel,
    locName:locName,
    dateLabel:dateLabel,
    panelWrap:function(kind, sub, inner){ return panelWrap(kind, sub, inner); }
  });
}
function difficultyName(s){
  try { const C = core(); if(C){ const p = C.difficultyParams(s); if(p && p.name) return p.name; } } catch(_){}
  return '逆天修仙';
}
function entryButtonHtml(r){
  return '<button type="button" class="v10-entry" data-v10ui="entry" data-id="' + esc(r.id) + '"><b>' + esc(r.label) + '</b><span>' + esc(r.group || '') + '</span>' + (r.desc ? '<em>' + esc(String(r.desc).slice(0, 30)) + '</em>' : '') + '</button>';
}
function deckHtml(s){
  const C = core();
  if(!C) return '';
  const c = C.ensure(s);
  const lbl = avatarLabel(s);
  const title = titleOf(s, c);
  const stats = statsSafe(s);
  const qmax = qiMaxSafe(s), qi = num(s.qi, 0), pct = clamp(qi / qmax * 100, 0, 100);
  const rem = remainYears(s);
  const unlocked = Object.keys(c.achievements || {}).length;
  let links = [], modCount = 0;
  try { if(wire()) links = wire().availableLinks(s); } catch(_){ void 0; }
  try { modCount = C.modules(false, s).length; } catch(_){}
  const collected = Object.keys(obj(c.ui.appearance.collected)).length;
  const remTxt = rem >= 90 ? '寿元绵长' : '余寿 ' + Math.max(0, Math.round(rem * 10) / 10) + ' 年';
  const tagsHtml = lbl.tags.map(function(t){ return '<i>' + esc(t) + '</i>'; }).join('');
  return '<section id="v10HomeDeck" class="v10-deck" aria-label="此世总览">' +
    '<div class="v10-hero">' +
      '<div class="v10-hero-main">' +
        '<div class="v10-kicker"><span>此世档案</span><span class="v10-diff-chip">' + esc(difficultyName(s)) + '</span></div>' +
        '<h2 class="v10-hero-name">' + esc(s.name || '无名修士') + (title ? '<small class="v10-title-chip">' + esc(title) + '</small>' : '') + '</h2>' +
        '<div class="v10-hero-realm">' + esc(realmName(s)) + '</div>' +
        '<div class="v10-hero-meta"><span>' + esc(locName(s)) + '</span><span>' + esc(ageLabel(s)) + '</span><span>' + esc(remTxt) + '</span></div>' +
        '<div class="v10-qi-line"><div class="v10-qi-bar"><i style="width:' + pct.toFixed(1) + '%"></i></div><span>灵气 ' + pct.toFixed(0) + '%</span></div>' +
        '<div class="v10-power-row"><span>战力 <b>' + esc(fmtNum(stats.power)) + '</b></span><span>灵石 <b>' + esc(fmtNum(s.stones)) + '</b></span><span>心魔 <b>' + esc(num(s.heartDemon, 0)) + '</b></span><span>成就 <b>' + unlocked + '/200</b></span></div>' +
      '</div>' +
      '<div class="v10-avatar-wrap">' + avatarSvg(s) + '<div class="v10-avatar-tag"><b>' + esc(lbl.name) + '</b>' + tagsHtml + '</div></div>' +
    '</div>' +
    '<div class="v10-ribbon">' +
      '<div><b>' + esc(dateLabel(s)) + '</b><span>世界时序</span></div>' +
      '<div><b>' + modCount + '</b><span>已见洞天</span></div>' +
      '<div><b>' + links.length + '</b><span>可用联动</span></div>' +
      '<div><b>' + collected + '/7</b><span>法相收藏</span></div>' +
    '</div>' +
  '</section>';
}
function nowbarHtml(s){
  if(!core()) return '';
  return '<section id="v10NowBar" class="v10-nowbar" aria-label="命途提示">' +
    '<button type="button" class="v10-nowbar-main" data-v10ui="overview">' +
      '<span class="v10-nowbar-meta">' + esc(ageLabel(s)) + ' · ' + esc(locName(s)) + ' · ' + esc(dateLabel(s)) + '</span>' +
      '<span class="v10-nowbar-hint">' + esc(advice(s)) + '</span>' +
    '</button>' +
  '</section>';
}
function fallbackActionsHtml(s){
  return '<section id="v10Dock" class="v10-dock v10-dock-inline" role="toolbar" aria-label="常用操作">' +
    '<div class="v10-actions-head"><b>常用操作</b><span>不打断眼前故事</span></div>' +
    '<div class="v10-inline-action-grid">' +
      '<button type="button" class="v10-dock-btn v10-dock-main" data-v10ui="cultivate"><span>吐纳</span><small>积攒修为</small></button>' +
      '<button type="button" class="v10-dock-btn" data-v10ui="openPanel" data-panel="batch"><span>闭关过月</span><small>推进岁月</small></button>' +
      '<button type="button" class="v10-dock-btn" data-v10ui="openPanel" data-panel="overview"><span>玩法总览</span><small>查看去处</small></button>' +
      '<button type="button" class="v10-dock-btn" data-v10ui="openPanel" data-panel="links"><span>机缘详情</span><small>联动因果</small></button>' +
      '<button type="button" class="v10-dock-btn" data-v10ui="openPanel" data-panel="achievements"><span>成就图鉴</span><small>此世足迹</small></button>' +
    '</div>' +
  '</section>';
}
function ensureDock(host){
  if(host) return host.querySelector('#v10Dock');
  return document.getElementById('v10Dock');
}
function renderActions(s, host){
  if(!host) return;
  let html = '';
  const A = ux() && ux().actions;
  if(A && typeof A.html === 'function'){
    try {
      const out = A.html(s, uxHelper(s));
      if(typeof out === 'string' && out.trim()) html = out;
    } catch(err){ pushErr(err, 'ux-actions-html'); }
  }
  if(!html) html = fallbackActionsHtml(s);
  host.innerHTML = html;
  const docks = host.querySelectorAll('#v10Dock');
  for(let i = 1; i < docks.length; i++){ if(docks[i].parentNode) docks[i].parentNode.removeChild(docks[i]); }
  if(!host.querySelector('#v10Dock')) host.innerHTML = fallbackActionsHtml(s);
}
function syncActions(s, host){
  try {
    if(host && !host.querySelector('#v10Dock')) renderActions(s, host);
  } catch(err){ pushErr(err, 'ux-actions'); }
  const A = ux() && ux().actions;
  if(A && typeof A.sync === 'function'){
    try { A.sync(s); } catch(err){ pushErr(err, 'ux-actions-sync'); }
  }
}
function updateDock(s){
  const shell = document.getElementById('appShell');
  const stray = shell && shell.querySelector(':scope > #v10Dock');
  if(stray && stray.parentNode) stray.parentNode.removeChild(stray);
  document.body.classList.toggle('v10-ingame', !!(s && s.created && !s.mortalDead));
}
function updateTopbarSub(s){
  const bs = document.getElementById('brandSub');
  if(!bs) return;
  if(!s || !s.created){ bs.textContent = '一卷凡尘，万古长生'; return; }
  bs.textContent = String(s.name || '无名修士') + ' · ' + realmName(s);
  bs.setAttribute('title', bs.textContent);
  bs.style.whiteSpace = 'nowrap';
  bs.style.overflow = 'hidden';
  bs.style.textOverflow = 'ellipsis';
}
function makeEl(tag, cls, id){
  const el = document.createElement(tag);
  if(cls) el.className = cls;
  if(id) el.id = id;
  return el;
}
function createFold(id, title, desc, cls, contentHtml){
  const fold = makeEl('details', 'v10-fold ' + (cls || ''), id);
  fold.setAttribute('data-v10fold', id);
  if(foldOpen[id] === true) fold.open = true;
  fold.innerHTML = '<summary><b>' + esc(title) + '</b><span>' + esc(desc || '展开查看') + '</span></summary><div class="v10-fold-body">' + (contentHtml || '') + '</div>';
  return fold;
}
function statusCardHtml(s){
  const C = core();
  if(!C) return '';
  const c = C.ensure(s);
  const st = statsSafe(s);
  const qmax = qiMaxSafe(s), qi = num(s.qi, 0), pct = clamp(qi / qmax * 100, 0, 100);
  const rem = remainYears(s);
  const title = titleOf(s, c);
  const collected = Object.keys(obj(c.ui.appearance.collected)).length;
  return '<section class="v10-status-card" aria-label="角色状态">' +
    '<div class="v10-status-head"><span>角色状态</span><em>' + esc(difficultyName(s)) + '</em></div>' +
    '<div class="v10-status-name">' + esc(s.name || '无名修士') + (title ? '<small>' + esc(title) + '</small>' : '') + '</div>' +
    '<div class="v10-status-meta">' + esc(realmName(s)) + ' · ' + esc(ageLabel(s)) + ' · ' + esc(locName(s)) + '</div>' +
    '<div class="v10-status-line"><span>灵气</span><div class="v10-status-bar"><i style="width:' + pct.toFixed(1) + '%"></i></div><b>' + pct.toFixed(0) + '%</b></div>' +
    '<div class="v10-status-grid">' +
      '<div><b>' + esc(fmtNum(st.power)) + '</b><span>战力</span></div>' +
      '<div><b>' + esc(fmtNum(s.stones)) + '</b><span>灵石</span></div>' +
      '<div><b>' + esc(num(s.heartDemon, 0)) + '</b><span>心魔</span></div>' +
      '<div><b>' + (rem >= 90 ? '绵长' : esc(Math.max(0, Math.round(rem * 10) / 10))) + '</b><span>余寿</span></div>' +
      '<div><b>' + collected + '/7</b><span>法相</span></div>' +
      '<div><b>' + esc(dateLabel(s)) + '</b><span>时序</span></div>' +
    '</div>' +
  '</section>';
}
function avatarFoldHtml(s){
  const lbl = avatarLabel(s);
  return '<div class="v10-avatar-fold">' +
    '<div class="v10-avatar-preview">' + avatarSvg(s, { uid:'v10foldav' }) + '</div>' +
    '<div class="v10-avatar-copy"><b>' + esc(lbl.name) + '</b><p>' + esc(lbl.desc) + '</p>' +
      '<div class="v10-avatar-tags">' + (lbl.tags.length ? lbl.tags.map(function(t){ return '<i>' + esc(t) + '</i>'; }).join('') : '<i>凡尘之躯</i>') + '</div>' +
      '<button type="button" class="v10-btn sm" data-v10ui="appearance">打开法相与外观</button></div>' +
  '</div>';
}
function focusDescriptor(el, holder){
  if(!el || !holder || !holder.contains(el)) return null;
  if(el.id) return { id:el.id };
  const attrs = ['data-v4', 'data-v4act', 'data-v10ui', 'data-panel', 'data-id', 'data-idx', 'data-mode'];
  const pairs = attrs.map(function(name){ return [name, el.getAttribute(name)]; }).filter(function(pair){ return pair[1] !== null; });
  if(pairs.length) return { pairs:pairs };
  const fold = el.closest('[data-v10fold]');
  if(fold && el.tagName === 'SUMMARY') return { fold:fold.id, summary:true };
  return null;
}
function restoreFocus(desc, holder){
  if(!desc || !holder) return;
  let el = null;
  if(desc.id) el = document.getElementById(desc.id);
  else if(desc.fold) el = holder.querySelector('[data-v10fold="' + cssEscape(desc.fold) + '"] > summary');
  else if(desc.pairs){
    const first = desc.pairs[0];
    const nodes = holder.querySelectorAll('[' + first[0] + '="' + cssEscape(first[1]) + '"]');
    for(let i = 0; i < nodes.length; i++){
      if(desc.pairs.every(function(pair){ return nodes[i].getAttribute(pair[0]) === pair[1]; })){ el = nodes[i]; break; }
    }
  }
  if(el && holder.contains(el)){ try { el.focus({ preventScroll:true }); } catch(_){ try { el.focus(); } catch(__){} } }
}
function cssEscape(value){
  try { if(window.CSS && typeof CSS.escape === 'function') return CSS.escape(String(value)); } catch(_){}
  return String(value).replace(/["\\]/g, '\\$&');
}
function restoreHomeDom(holder){
  const shell = holder.querySelector('[data-v10ux-shell="1"]');
  if(!shell) return false;
  const originals = Array.prototype.slice.call(holder.querySelectorAll('[data-v10ux-origin="1"]'));
  const frag = document.createDocumentFragment();
  originals.forEach(function(node){ frag.appendChild(node); });
  while(holder.firstChild) holder.removeChild(holder.firstChild);
  holder.appendChild(frag);
  originals.forEach(function(node){ node.removeAttribute('data-v10ux-origin'); });
  holder.removeAttribute('data-v10ux-signature');
  return true;
}
function hashText(text){
  let hash = 2166136261;
  for(let i = 0; i < text.length; i++){
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36) + '-' + text.length.toString(36);
}
function pageSignature(s, holder){
  const C = core();
  const c = C ? C.ensure(s) : null;
  const r = s.mingTu && s.mingTu.lastResult;
  const U = ux();
  const book = arr(s.mingTu && s.mingTu.book);
  const lastBook = book[0] || null;
  const appearance = c && c.ui && c.ui.appearance ? c.ui.appearance : {};
  const snapshot = [
    holder.getAttribute('data-page') || '',
    s.name || '', s.currentLoc || '', num(s.worldMonths, 0), num(s.ageMonths, 0),
    num(s.qi, 0), num(s.realm, 0), num(s.layer, 0), num(s.stones, 0),
    num(s.heartDemon, 0), num(s.goodDeeds, 0), !!s.mortalDead,
    realmName(s), ageLabel(s), locName(s), dateLabel(s), fmtNum(statsSafe(s).power),
    titleOf(s, c), avatarLabel(s).stage, Object.keys(obj(appearance.collected)).sort().join(','),
    c && c.settings ? c.settings.onboarding !== false : true,
    r ? [r.title || '', r.choice || '', String(r.text || ''), arr(r.gains), arr(r.unlockedNow).map(function(u){ return [u.id || '', u.name || '', u.via || '']; }), num(r.months, 0), !!r.passAway, !!r.toBreakBtn] : null,
    book.length, lastBook ? [lastBook.title || '', lastBook.choice || '', lastBook.summary || ''] : null,
    guideText(s), U ? Object.keys(U).sort().join(',') : ''
  ];
  let raw = '';
  try { raw = JSON.stringify(snapshot); } catch(_){ raw = snapshot.map(String).join('|'); }
  return hashText(raw);
}
function buildHomeLayout(holder, s, isResult){
  const originals = Array.prototype.slice.call(holder.children).filter(function(node){ return node.nodeType === 1; });
  originals.forEach(function(node){ node.setAttribute('data-v10ux-origin', '1'); });
  const pick = function(sel){ return originals.find(function(node){ return node.matches && node.matches(sel); }) || null; };
  const goalBar = pick('.v53-goal-bar');
  const head = pick('.v6-page-head');
  const scene = pick('.v6-scene-card');
  const choice = pick('#v4ChoiceBox');
  const jump = pick('#v4JumpChoices');
  const book = pick('details.v4-mini-card');
  const used = new Set([goalBar, head, scene, choice, jump, book].filter(Boolean));
  const sagaNodes = originals.filter(function(node){ return !used.has(node); });

  const shell = makeEl('div', 'v10-home-layout' + (isResult ? ' v10-home-result' : ''), 'v10HomeLayout');
  shell.setAttribute('data-v10ux-shell', '1');
  const primary = makeEl('div', 'v10-home-main');
  const aside = makeEl('aside', 'v10-home-aside');
  aside.setAttribute('aria-label', '角色状态与次要资料');
  shell.appendChild(primary);
  shell.appendChild(aside);

  const nowbar = document.createElement('div');
  nowbar.innerHTML = nowbarHtml(s);
  if(nowbar.firstElementChild) primary.appendChild(nowbar.firstElementChild);
  if(head) primary.appendChild(head);
  if(scene){
    if(isResult){
      scene.classList.add('v10-result-scene');
      let change = scene.querySelector('.v6-change-box');
      const actions = scene.querySelector('.v6-result-actions, .v4-result-actions');
      if(!change){
        change = makeEl('section', 'v6-change-box v10-result-nochange');
        change.innerHTML = '<div class="v6-change-label">本折变化</div><div class="v6-change-list"><span>此折无数值变化，但命途已向前</span></div>';
      }
      scene.insertBefore(change, scene.firstChild);
      if(actions) scene.insertBefore(actions, change.nextSibling);
    }
    primary.appendChild(scene);
  }
  if(!isResult && choice){
    const guide = makeEl('section', 'v10-choice-guide');
    guide.innerHTML = '<b>如何选择</b><p>先读完正文，再选最像你的一步。每个选择都会留下后果，条件不足的选项会标明原因。</p>';
    primary.appendChild(guide);
    primary.appendChild(choice);
  }
  if(!isResult && jump) primary.appendChild(jump);

  const status = document.createElement('div');
  status.innerHTML = statusCardHtml(s);
  if(status.firstElementChild) aside.appendChild(status.firstElementChild);

  const actionHost = makeEl('div', 'v10-actions-mount', 'v10ActionsMount');
  actionHost.setAttribute('data-v10ux-owned', '1');
  aside.appendChild(actionHost);

  const secondary = makeEl('div', 'v10-secondary');
  secondary.setAttribute('data-v10ux-owned', '1');
  if(goalBar){
    const extraFold = createFold('v10TravelFold', '山河历法', '时序与旅程入口', 'v10-fold-extra', '');
    extraFold.querySelector('.v10-fold-body').appendChild(goalBar);
    secondary.appendChild(extraFold);
  }
  if(book){
    book.id = 'v10JournalFold';
    book.setAttribute('data-v10fold', 'v10JournalFold');
    book.classList.add('v10-fold', 'v10-fold-journal');
    book.open = foldOpen.v10JournalFold === true;
    secondary.appendChild(book);
  }
  if(sagaNodes.length){
    const sagaFold = createFold('v10SagaFold', '人生剧本', '已发生的支线与传奇', 'v10-fold-saga', '');
    const body = sagaFold.querySelector('.v10-fold-body');
    sagaNodes.forEach(function(node){ body.appendChild(node); });
    secondary.appendChild(sagaFold);
  }
  const profile = createFold('v10ProfileFold', '角色与详细属性', '境界、寿元、资源与法相收藏', 'v10-fold-profile', deckHtml(s));
  secondary.appendChild(profile);
  secondary.appendChild(createFold('v10AvatarFold', '法相', avatarLabel(s).name + ' · 展开查看', 'v10-fold-avatar', avatarFoldHtml(s)));
  aside.appendChild(secondary);

  holder.appendChild(shell);
  syncActions(s, actionHost);
  return shell;
}
function injectPage(){
  const s = stateNow();
  const main = document.getElementById('appMain');
  if(!main) return;
  const top = main.scrollTop;
  const winTop = window.scrollY || 0;
  const active = focusDescriptor(document.activeElement, main) || lastFocus;
  updateDock(s);
  if(!s || !s.created){
    document.body.classList.remove('v10-ux-home', 'v10-ux-result');
    if(top) main.scrollTop = top;
    return;
  }
  updateTopbarSub(s);
  const holder = main.querySelector('[data-page="mingtu"]') || main.querySelector('[data-page="mingtu-result"]');
  if(!holder){
    document.body.classList.remove('v10-ux-home', 'v10-ux-result');
    syncActions(s, null);
    if(top) main.scrollTop = top;
    return;
  }
  const isResult = holder.getAttribute('data-page') === 'mingtu-result';
  document.body.classList.add('v10-ux-home');
  document.body.classList.toggle('v10-ux-result', isResult);
  if(s.mortalDead){
    syncActions(s, null);
    if(top) main.scrollTop = top;
    return;
  }
  const signature = pageSignature(s, holder);
  if(holder.getAttribute('data-v10ux-signature') === signature && holder.querySelector('[data-v10ux-shell="1"]')){
    syncActions(s, holder.querySelector('#v10ActionsMount'));
    if(top) main.scrollTop = top;
    return;
  }
  holder.querySelectorAll('[data-v10fold]').forEach(function(node){
    if(node.id) foldOpen[node.id] = !!node.open;
  });
  restoreHomeDom(holder);
  try {
    buildHomeLayout(holder, s, isResult);
    if(holder.querySelector('[data-v10ux-shell="1"]')) holder.setAttribute('data-v10ux-signature', signature);
  } catch(err){ pushErr(err, 'ui-home-layout'); }
  restoreFocus(active, holder);
  if(top) main.scrollTop = top;
  if(winTop) window.scrollTo(0, winTop);
}
function scheduleInject(){
  if(injectTimer) clearTimeout(injectTimer);
  injectTimer = setTimeout(function(){ injectTimer = null; injectPage(); }, 45);
}
function recordRecent(c, kind, id, label){
  if(!c || !c.ui || !id) return;
  c.ui.recent = arr(c.ui.recent).filter(function(r){ return r && !(r.id === id && r.kind === kind); });
  c.ui.recent.unshift({ id:String(id), label:String(label || id).slice(0, 24), kind:kind, at:Math.max(1, round(stateNow() && stateNow().worldMonths, 1)) });
  c.ui.recent = c.ui.recent.slice(0, 8);
}

/* ==================== 公共面板 ==================== */
function panelHead(kind, sub){
  return '<div class="modal-head v10-panel-head"><div class="v10-panel-title-wrap"><h2>' + esc(PANEL_TITLES[kind] || '诸天') + '</h2>' + (sub ? '<div class="v10-panel-sub">' + esc(sub) + '</div>' : '') + '</div><button type="button" class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>';
}
function panelWrap(kind, sub, inner){
  return panelHead(kind, sub) + '<div class="modal-body v10-panel" data-v10panel="' + kind + '">' + inner + '</div>';
}
function panelHtml(kind, s, opts){
  opts = opts || {};
  const U = ux();
  const helper = uxHelper(s);
  try {
    let html = '';
    if(kind === 'overview' && U && U.directory && typeof U.directory.overview === 'function') html = U.directory.overview(s, helper);
    else if(kind === 'links' && U && U.directory && typeof U.directory.links === 'function') html = U.directory.links(s, helper);
    else if(kind === 'batch' && U && U.time && typeof U.time.batch === 'function') html = U.time.batch(s, helper);
    else if(kind === 'batchResult' && U && U.time && typeof U.time.result === 'function') html = U.time.result(s, opts.result || opts, helper);
    else if(kind === 'achievements' && U && U.achievements && typeof U.achievements.panel === 'function') html = U.achievements.panel(s, helper);
    if(typeof html === 'string' && html.trim()) return html;
  } catch(err){ pushErr(err, 'ux-panel:' + kind); }
  if(kind === 'overview') return overviewPanel(s);
  if(kind === 'batch') return batchPanel(s);
  if(kind === 'batchResult') return batchResultPanel(s, opts);
  if(kind === 'achievements') return achievementsPanel(s);
  if(kind === 'links') return linksPanel(s);
  if(kind === 'ledger') return ledgerPanel(s);
  if(kind === 'timeline') return timelinePanel(s);
  if(kind === 'codex') return codexPanel(s);
  if(kind === 'saves') return savesPanel(s);
  if(kind === 'diagnostics') return diagnosticsPanel(s);
  if(kind === 'appearance') return appearancePanel(s, opts);
  return '';
}
function showPanel(kind, opts, keepScroll){
  const s = stateNow();
  if(!s || !s.created){ toastSafe('请先踏入命途'); return false; }
  opts = opts || {};
  let scroll = 0;
  if(keepScroll){ const b = document.querySelector('#modalRoot .modal-body'); if(b) scroll = b.scrollTop; }
  let html = '';
  try { html = panelHtml(kind, s, opts); } catch(err){ pushErr(err, 'ui-panel:' + kind); toastSafe('面板暂时无法打开'); return false; }
  if(!html) return false;
  activePanel = { kind:kind, opts:opts };
  try {
    if(typeof window.openModal !== 'function') return false;
    window.openModal(html, false);
  } catch(err){ pushErr(err, 'ui-open:' + kind); return false; }
  const sheet = document.querySelector('#modalRoot .modal-sheet');
  if(sheet) sheet.classList.add('v10-modal');
  if(scroll){ const b = document.querySelector('#modalRoot .modal-body'); if(b) b.scrollTop = scroll; }
  return true;
}
function refreshActivePanel(){
  if(!activePanel) return;
  if(!document.querySelector('#modalRoot .modal-body[data-v10panel]')) return;
  showPanel(activePanel.kind, activePanel.opts, true);
}

function overviewPanel(s){
  const C = core();
  const c = C.ensure(s);
  const st = c.settings;
  let rows = [], avail = [];
  try { if(wire()){ rows = wire().entries(s); avail = wire().availableLinks(s); } } catch(_){}
  const groups = {};
  rows.forEach(function(r){ const g = r.group || '其他'; (groups[g] = groups[g] || []).push(r); });
  const order = ['命途', '修行', '人间', '百艺', '天下', '诸天', '其他'];
  const keys = order.filter(function(k){ return groups[k]; }).concat(Object.keys(groups).filter(function(k){ return order.indexOf(k) < 0; }));
  const entriesHtml = keys.length ? keys.map(function(k){
    return '<div class="v10-group"><div class="v10-group-title"><span>' + esc(k) + '</span><i>' + groups[k].length + '</i></div><div class="v10-entry-grid">' + groups[k].map(entryButtonHtml).join('') + '</div></div>';
  }).join('') : '<div class="v10-empty">还没有新的洞天显化。继续命途，奇遇会带你去更远的地方。</div>';
  const availHtml = avail.length ? avail.slice(0, 8).map(function(l){
    return '<div class="v10-link-row"><div class="v10-link-copy"><b>' + esc(l.name) + '</b><span class="v10-link-flow">' + esc(l.from) + ' → ' + esc(l.to) + '</span><em>' + esc(l.desc || '') + '</em></div><button type="button" class="v10-btn sm" data-v10ui="linkRun" data-id="' + esc(l.id) + '">促成</button></div>';
  }).join('') : '<div class="v10-empty">眼下没有可触发的联动。多经历一些事，机缘自然会连成线。</div>';
  const recent = arr(c.ui.recent).filter(function(r){ return r && r.id; }).slice(0, 6);
  const recentHtml = recent.length ? '<div class="v10-recent">' + recent.map(function(r){
    return r.kind === 'panel'
      ? '<button type="button" class="v10-recent-chip" data-v10ui="openPanel" data-panel="' + esc(r.id) + '">' + esc(r.label) + '</button>'
      : '<button type="button" class="v10-recent-chip" data-v10ui="entry" data-id="' + esc(r.id) + '">' + esc(r.label) + '</button>';
  }).join('') + '</div>' : '';
  const quick = [
    ['achievements', '成就图鉴', '200 项追求'],
    ['codex', '修仙百科', '属性与成长建议'],
    ['ledger', '资源账本', '来源与撤销'],
    ['timeline', '人生时间轴', '大事记与统计'],
    ['appearance', '法相与外观', '七重人生形态'],
    ['saves', '多存档槽', '备份与导入导出'],
    ['batch', '闭关过月', '1 月到 10 年'],
    ['diagnostics', '诊断与修复', '完整性与错误']
  ].map(function(q){ return '<button type="button" class="v10-quick" data-v10ui="openPanel" data-panel="' + q[0] + '"><b>' + q[1] + '</b><span>' + q[2] + '</span></button>'; }).join('');
  return panelWrap('overview',
    String(s.name || '无名修士') + ' · ' + realmName(s) + ' · ' + locName(s),
    '<div class="v10-ov-hero">' +
      '<div class="v10-ov-id"><div class="v10-ov-name">' + esc(s.name || '无名修士') + '</div><div class="v10-ov-line">' + esc(realmName(s)) + ' · ' + esc(ageLabel(s)) + ' · ' + esc(seasonText(s)) + '</div>' +
      '<div class="v10-ov-line">难度「' + esc(difficultyName(s)) + '」 · ' + esc(advice(s)) + '</div></div>' +
      '<div class="v10-ov-actions"><button type="button" class="v10-btn primary sm" data-v10ui="cultivate">吐纳修炼</button><button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="batch">闭关过月</button></div>' +
    '</div>' +
    recentHtml +
    '<div class="v10-section-title"><b>已见洞天</b><span>' + rows.length + ' 个真实入口</span></div>' + entriesHtml +
    '<div class="v10-section-title"><b>机缘关联</b><span>可触发 ' + avail.length + ' 条 · 累计促成 ' + num(c.counters.links, 0) + ' 次</span></div>' + availHtml +
    (avail.length ? '<button type="button" class="v10-btn block ghost" data-v10ui="openPanel" data-panel="links">查看机缘详情（' + (wire() && wire().links ? wire().links.length : 0) + ' 条）</button>' : '') +
    '<div class="v10-section-title"><b>常用功能</b><span>只显示当前可用的真实功能</span></div><div class="v10-quick-grid">' + quick + '</div>');
}
function batchPanel(s){
  const qmax = qiMaxSafe(s), qi = num(s.qi, 0), pct = clamp(qi / qmax * 100, 0, 100);
  const rem = remainYears(s);
  const modes = [
    ['1', '1 个月'], ['12', '1 年'], ['36', '3 年'], ['120', '10 年'], ['full', '至灵气圆满'], ['break', '至突破']
  ];
  const btns = modes.map(function(m){
    return '<button type="button" class="v10-batch-btn' + (m[0] === 'full' || m[0] === 'break' ? ' v10-batch-wide' : '') + '" data-v10ui="batchRun" data-mode="' + m[0] + '">' + m[1] + '</button>';
  }).join('');
  return panelWrap('batch', '闭关多年，只在重要处停笔',
    '<div class="v10-batch-now"><div><b>当前灵气</b><span>' + esc(fmtNum(qi)) + ' / ' + esc(fmtNum(qmax)) + '（' + pct.toFixed(0) + '%）</span></div><div><b>余寿</b><span>' + (rem >= 90 ? '寿元绵长' : Math.max(0, Math.round(rem * 10) / 10) + ' 年') + '</span></div><div><b>当前境界</b><span>' + esc(realmName(s)) + '</span></div></div>' +
    '<div class="v10-batch-grid">' + btns + '</div>' +
    '<div class="v10-callout"><b>何时会自动停下</b><p>推进途中遇到死亡、灵气圆满、境界变化、心魔高涨、余寿不足三年，或新的剧情岔路待选时，会立刻停下并把普通收益合并成一张小结。重大选择仍留给你亲自落笔。</p></div>' +
    '<div class="v10-tip">每次批量最多推进 120 个月，避免长时间卡顿；停下后可再次推进。</div>');
}
function batchResultPanel(s, r){
  r = r || {};
  const before = r.before || {}, after = r.after || {};
  const diffs = [];
  function addDiff(label, a, b, fmt){
    const d = num(b, 0) - num(a, 0);
    if(!d) return;
    diffs.push('<div><b>' + (d > 0 ? '+' : '') + esc(fmt ? fmt(d) : fmtNum(d)) + '</b><span>' + label + '</span></div>');
  }
  addDiff('灵石', before.stones, after.stones);
  addDiff('修为', before.qi, after.qi);
  addDiff('悟性', before.insight, after.insight);
  addDiff('心魔', before.heart, after.heart);
  addDiff('年岁（月）', before.ageMonths, after.ageMonths);
  if(before.realm !== after.realm || before.layer !== after.layer){
    diffs.push('<div><b>' + esc(String(after.realmName || '')) + '</b><span>境界变化</span></div>');
  }
  if(num(after.links, 0) > num(before.links, 0)) diffs.push('<div><b>+' + (num(after.links, 0) - num(before.links, 0)) + '</b><span>联动</span></div>');
  const lines = arr(r.lines).slice(0, 8);
  const reason = r.reason || '已按计划推进完毕。';
  return panelWrap('batchResult', '历经 ' + num(r.months, 0) + ' 个月',
    '<div class="v10-result-hero"><div class="v10-result-glyph">岁</div><div><b>' + num(r.months, 0) + ' 个月</b><span>' + esc(reason) + '</span></div></div>' +
    (diffs.length ? '<div class="v10-result-diff">' + diffs.join('') + '</div>' : '<div class="v10-empty">这一段岁月平静无波，四时照常流转。</div>') +
    (lines.length ? '<div class="v10-result-lines"><b>岁月留痕</b>' + lines.map(function(t){ return '<p>' + esc(String(t).slice(0, 120)) + '</p>'; }).join('') + '</div>' : '') +
    '<div class="v10-panel-actions">' +
      (r.stop === 'story' ? '<button type="button" class="v10-btn primary block" data-v10ui="gotoMingtu">前往命途 · 落笔抉择</button>' : '') +
      '<button type="button" class="v10-btn block" data-v10ui="openPanel" data-panel="batch">继续推进</button>' +
      '<div class="v10-row-2"><button type="button" class="v10-btn" data-v10ui="openPanel" data-panel="ledger">查看账本</button><button type="button" class="v10-btn" data-v10ui="openPanel" data-panel="timeline">时间轴</button></div>' +
    '</div>');
}
function achievementsPanel(s){
  const C = core();
  const groups = C.achievementGroups(s);
  const list = C.achievementList(s);
  const unlocked = list.filter(function(x){ return x.unlocked; }).length;
  const body = groups.map(function(g, gi){
    const items = list.filter(function(x){ return x.group === g.id; });
    const next = g.next ? '下一目标：' + g.next.title + '（' + g.next.condition + '）' : '此卷已圆满';
    return '<details class="v10-ach-group"' + (gi === 0 ? ' open' : '') + '><summary><b>' + esc(g.label) + '</b><span>' + g.unlocked + '/' + g.total + '</span><em>' + esc(next) + '</em></summary>' +
      '<div class="v10-ach-grid">' + items.map(function(item){
        const hidden = item.hidden && !item.unlocked;
        return '<div class="v10-ach' + (item.unlocked ? ' on' : '') + (hidden ? ' hidden' : '') + '"><b>' + esc(hidden ? '？？？' : item.title) + '</b><span>' + esc(item.unlocked ? '第 ' + item.unlockedAt + ' 月解锁' : hidden ? '隐藏成就 · 达成后显化' : item.condition) + '</span></div>';
      }).join('') + '</div></details>';
  }).join('');
  return panelWrap('achievements', '十卷 · ' + list.length + ' 项 · 已解锁 ' + unlocked,
    '<div class="v10-ach-head"><div class="v10-ach-count"><b>' + unlocked + '</b><span>/ ' + list.length + '</span></div><div class="v10-ach-bar"><i style="width:' + (list.length ? (unlocked / list.length * 100).toFixed(1) : 0) + '%"></i></div></div>' +
    '<div class="v10-ach-note">每卷 20 项，末两项为隐藏成就。成就随真实经历自动解锁，无需手动领取。</div>' + body);
}
function linkStatusOf(spec, s, c, availIds){
  if(availIds[spec.id]) return 'ready';
  const month = Math.max(1, round(s.worldMonths, 1));
  const key = spec.period === 'once' ? spec.id : spec.id + ':' + month;
  if(c.linkRuns && Object.prototype.hasOwnProperty.call(c.linkRuns, key)) return 'done';
  return 'locked';
}
function linksPanel(s){
  const C = core();
  const c = C.ensure(s);
  const W = wire();
  const all = W && W.links ? W.links : [];
  const avail = W && W.availableLinks ? W.availableLinks(s) : [];
  const availIds = {};
  avail.forEach(function(l){ availIds[l.id] = true; });
  const logs = arr(c.linkLogs).slice(-10).reverse();
  const ready = avail.map(function(l){
    return '<div class="v10-link-row ready"><div class="v10-link-copy"><b>' + esc(l.name) + '</b><span class="v10-link-flow">' + esc(l.from) + ' → ' + esc(l.to) + '</span><em>' + esc(l.desc || '') + '</em></div><button type="button" class="v10-btn sm primary" data-v10ui="linkRun" data-id="' + esc(l.id) + '">促成</button></div>';
  }).join('');
  const allHtml = all.map(function(spec){
    const st = linkStatusOf(spec, s, c, availIds);
    return '<div class="v10-link-row ' + st + '"><div class="v10-link-copy"><b>' + esc(spec.name) + '</b><span class="v10-link-flow">' + esc(spec.from) + ' → ' + esc(spec.to) + '</span><em>' + esc(spec.desc || '') + '</em></div>' +
      (st === 'ready' ? '<button type="button" class="v10-btn sm" data-v10ui="linkRun" data-id="' + esc(spec.id) + '">促成</button>' : '<span class="v10-link-state">' + (st === 'done' ? '本月已触发' : '条件未满足') + '</span>') + '</div>';
  }).join('');
  const logHtml = logs.length ? '<div class="v10-link-logs">' + logs.map(function(l){ return '<div><time>第 ' + num(l.at, 1) + ' 月</time><b>' + esc(l.name || '') + '</b><span>' + esc(String(l.text || '').slice(0, 60)) + '</span></div>'; }).join('') + '</div>' : '<div class="v10-empty">还没有促成过联动。去「玩法总览」看看可用入口。</div>';
  return panelWrap('links', '规则 ' + all.length + ' 条 · 累计促成 ' + num(c.counters.links, 0) + ' 次',
    '<div class="v10-section-title"><b>此刻可促成</b><span>' + avail.length + ' 条</span></div>' + (ready || '<div class="v10-empty">暂时没有满足条件的联动。</div>') +
    '<div class="v10-section-title"><b>最近促成</b><span>真实数据变化</span></div>' + logHtml +
    '<details class="v10-link-all"><summary>全部机缘规则（' + all.length + ' 条）</summary>' + allHtml + '</details>');
}
const RES_LABELS = { stones:'灵石', qi:'修为', insight:'悟性', heartDemon:'心魔', hp:'气血', mp:'灵力', energy:'精力', lifespanBonusYears:'寿元', bag:'物品' };
function deltaText(deltas){
  deltas = obj(deltas);
  const parts = [];
  Object.keys(RES_LABELS).forEach(function(k){
    if(k === 'bag') return;
    const v = num(deltas[k], 0);
    if(v) parts.push(RES_LABELS[k] + ' ' + (v > 0 ? '+' : '') + fmtNum(v));
  });
  if(deltas.bag && typeof deltas.bag === 'object'){
    const keys = Object.keys(deltas.bag);
    const total = keys.reduce(function(n, k){ return n + num(deltas.bag[k], 0); }, 0);
    if(total) parts.push('物品 ' + (total > 0 ? '+' : '') + total + '（' + keys.length + ' 种）');
  }
  return parts.join('，') || '无数值变化';
}
function ledgerPanel(s){
  const C = core();
  const c = C.ensure(s);
  const sources = c.sources || {};
  const srcHtml = Object.keys(sources).filter(function(k){ return num(sources[k] && (sources[k].in || sources[k].out || sources[k].delta), 0); }).map(function(k){
    const row = sources[k] || {};
    return '<div class="v10-ledger-src"><b>' + esc(RES_LABELS[k] || k) + '</b><span>入 ' + esc(fmtNum(row.in)) + '</span><span>出 ' + esc(fmtNum(row.out)) + '</span><i class="' + (num(row.delta, 0) >= 0 ? 'up' : 'down') + '">净 ' + (num(row.delta, 0) > 0 ? '+' : '') + esc(fmtNum(row.delta)) + '</i></div>';
  }).join('') || '<div class="v10-empty">还没有经过统一结算的资源记录。通过联动、奖励与代价结算后，这里会记下每一笔来源。</div>';
  const tx = arr(c.tx).slice(-24).reverse();
  const txHtml = tx.map(function(row){
    return '<div class="v10-tx"><div class="v10-tx-top"><b>' + esc(row.reason || '结算') + '</b><time>第 ' + num(row.at, 1) + ' 月 · ' + esc(row.source || 'v10') + '</time></div>' +
      '<div class="v10-tx-mid"><span>' + esc(deltaText(row.deltas)) + '</span>' +
      (!row.undone ? '<button type="button" class="v10-btn sm ghost" data-v10ui="undoTx" data-id="' + esc(row.id) + '">撤销</button>' : '<em>已撤销</em>') + '</div></div>';
  }).join('') || '<div class="v10-empty">账本还是空的。</div>';
  return panelWrap('ledger', '资源来源可查，误操作可撤销',
    '<div class="v10-section-title"><b>资源总览</b><span>统一结算累计</span></div><div class="v10-ledger-srcs">' + srcHtml + '</div>' +
    '<div class="v10-section-title"><b>最近结算</b><span>最多显示 24 笔</span></div><div class="v10-tx-list">' + txHtml + '</div>');
}
function timelinePanel(s){
  const C = core();
  const c = C.ensure(s);
  const rows = [];
  const kindLabel = { link:'联动', achievement:'成就', undo:'撤销', appearance:'外观', note:'记事', world:'世界', story:'剧情', battle:'战斗', craft:'百艺', sect:'宗门', economy:'商路' };
  arr(c.logs).forEach(function(l){ rows.push({ at:num(l.at, 0), kind:l.kind || 'note', text:String(l.text || '') }); });
  arr(s.chronicle).forEach(function(x){ if(x && x.text) rows.push({ at:num(x.month, 0), kind:'world', text:String(x.text) }); });
  arr(s.mingTu && s.mingTu.book).forEach(function(b){
    if(!b) return;
    const at = num(b.month, 0) || Math.round(num(b.ageMonths, 0) / 12);
    rows.push({ at:at, kind:'story', text:(b.title ? '【' + b.title + '】' : '') + '择「' + String(b.choice || '').slice(0, 22) + '」' + (b.summary ? ' · ' + String(b.summary).slice(0, 30) : '') });
  });
  rows.sort(function(a, b){ return (b.at || 0) - (a.at || 0); });
  const top = rows.slice(0, 48);
  const timeline = top.length ? '<div class="v10-timeline">' + top.map(function(r){
    return '<div class="v10-tl-row"><span class="v10-tl-dot v10-tl-' + esc(r.kind) + '"></span><div class="v10-tl-copy"><div><b>' + esc(kindLabel[r.kind] || '记事') + '</b><time>' + (r.at ? '第 ' + r.at + ' 月' : '序章') + '</time></div><p>' + esc(r.text.slice(0, 120)) + '</p></div></div>';
  }).join('') + '</div>' : '<div class="v10-empty">故事刚落笔，时间轴还是空白。</div>';
  const achCount = Object.keys(c.achievements || {}).length;
  return panelWrap('timeline', '此生大事记与生涯统计',
    '<div class="v10-life-stats">' +
      '<div><b>' + esc(fmtNum(num(s.worldMonths, 1))) + '</b><span>世界月数</span></div>' +
      '<div><b>' + esc(ageLabel(s)) + '</b><span>此世年岁</span></div>' +
      '<div><b>' + esc(num(s.reincarnations, 0)) + '</b><span>转世次数</span></div>' +
      '<div><b>' + esc(num(s.generation, 1)) + '</b><span>家族世代</span></div>' +
      '<div><b>' + achCount + '</b><span>已解锁成就</span></div>' +
      '<div><b>' + esc(num(c.counters.links, 0)) + '</b><span>促成联动</span></div>' +
    '</div>' + timeline);
}
function codexPanel(s){
  const advices = [];
  advices.push(advice(s));
  if(num(s.heartDemon, 0) >= 30) advices.push('心魔会拖累破境：修行页「坐忘悟道」可降心魔并积悟性，经脉暗伤则用「调息疗伤」。');
  if(num(s.stones, 0) < 30) advices.push('灵石吃紧时，可先做人间百艺、跑商或接受宗门/拍卖相关机缘，别急着硬闯高危险地。');
  if(arr(s.bag).length && Object.keys(obj(s.bag)).length > 3) advices.push('行囊材料渐多，可到人间百艺看看炼丹、炼器或出售，把材料变成实力。');
  if(num(s.realm, 0) === 0 && num(s.ageMonths, 0) < 12) advices.push('刚入世不必着急，先认识一两位重要的人、经历第一段奇遇，路会自己展开。');
  let realmLadder = '';
  try {
    if(typeof REALMS !== 'undefined' && Array.isArray(REALMS)){
      realmLadder = REALMS.slice(0, 9).map(function(r, i){ return '<span><i>' + (i + 1) + '</i>' + esc(r.name) + '</span>'; }).join('');
      realmLadder += '<em>之上另有 ' + Math.max(0, REALMS.length - 9) + ' 重仙人境界</em>';
    }
  } catch(_){}
  const sections = [
    ['境界与寿元', '炼气、筑基、金丹……直至渡劫，每一大境分九层。修为修满当前层即可冲关；第九层大境需渡雷劫，成则破境，败则损修为。寿元真实有限，余寿不足时先去破境或寻找延寿机缘。'],
    ['修炼与心魔', '吐纳消耗时间换取修为，心魔过高会拖累破境。悟性、星象与天气都会影响效率。闭关过月遇到破境、死亡风险、心魔高涨或新剧情时会自动停下。'],
    ['灵石与百艺', '灵石是修仙界的通货，炼丹、炼器、灵田、洞府、跑商与拍卖都能生财。所有经由统一结算的资源都会记入资源账本，并支持撤销最近一笔。'],
    ['宗门与战争', '建立山门后可以收徒、建设、外交与征战。宗门强盛会改变商路与市场价格，弟子也能随你出征；跨世之后，旧日山门仍可能留下回响。'],
    ['人物与家族', '道侣、弟子、追随者与家族血脉会主动带来剧情、助力战斗与传承产业。关系是长期经营，不是一次性数值。'],
    ['秘境与诸天', '山河之外还有界域与秘境。探索所得的材料能用来炼制神兵，神兵会改变战斗技能；特殊体质与功法也会影响你能走多远。'],
    ['难度与节奏', '「逍遥人生」资源更丰、失败更轻；「逆天修仙」是标准平衡；「大道争锋」资源稀缺、敌人更强、代价更重。难度与节奏可随时在设置中更改。'],
    ['存档安全', '游戏自动保存，并在重大操作前备份。设置里可管理 6 个手动存档槽、导入导出、完整性检查与异常修复；读档失败时原存档不会被覆盖。']
  ];
  return panelWrap('codex', '属性解释 · 成长建议 · 玩法百科',
    '<div class="v10-codex-advice"><b>给你的成长建议</b>' + advices.map(function(t){ return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
    (realmLadder ? '<div class="v10-section-title"><b>境界阶梯</b><span>凡人九境与仙人之上</span></div><div class="v10-realm-ladder">' + realmLadder + '</div>' : '') +
    '<div class="v10-section-title"><b>属性速查</b><span>看懂每一个数字</span></div>' +
    '<div class="v10-glossary">' +
      '<div><b>气血</b><span>受伤会降低，归零则身死道消。可通过疗伤、丹药与修炼恢复。</span></div>' +
      '<div><b>灵力</b><span>施展神通与战斗消耗的资源，休息与修炼可回复。</span></div>' +
      '<div><b>精力</b><span>探索与劳作的体力，会随时间缓慢恢复。</span></div>' +
      '<div><b>悟性</b><span>影响破境底气与参悟功法的收获。</span></div>' +
      '<div><b>心魔</b><span>过高会拖累修行与破境，静心与善缘可化解。</span></div>' +
      '<div><b>战力</b><span>由攻击、防御、气血与灵力综合得出的直观强度。</span></div>' +
    '</div>' +
    '<div class="v10-section-title"><b>玩法百科</b><span>点开细读</span></div>' +
    sections.map(function(sec){ return '<details class="v10-codex-item"><summary>' + esc(sec[0]) + '</summary><p>' + esc(sec[1]) + '</p></details>'; }).join(''));
}
function savesPanel(s){
  const W = wire();
  const C = core();
  const c = C.ensure(s);
  let slots = [], pre = null;
  try { if(W && W.save){ slots = W.save.list(); pre = W.save.latestBefore(); } } catch(_){}
  const slotHtml = slots.length ? slots.map(function(row){
    const del = pendingDeleteId === row.id;
    return '<div class="v10-save-row"><div class="v10-save-copy"><b>' + esc(row.label) + '</b><span>第 ' + num(row.month, 1) + ' 月 · v' + esc(row.version || '10.0.0') + ' · ' + Math.max(1, Math.round(num(row.bytes, 0) / 1024)) + ' KB</span></div>' +
      '<div class="v10-save-actions"><button type="button" class="v10-btn sm" data-v10ui="loadSlot" data-id="' + esc(row.id) + '">读取</button>' +
      '<button type="button" class="v10-btn sm ghost' + (del ? ' danger' : '') + '" data-v10ui="deleteSlot" data-id="' + esc(row.id) + '">' + (del ? '确认删除' : '删除') + '</button></div></div>';
  }).join('') : '<div class="v10-empty">还没有手动存档槽。点「保存到新槽位」可保留此刻的人生快照。</div>';
  return panelWrap('saves', '自动存档之外，另有 6 个手动槽位',
    '<div class="v10-save-now"><div><b>当前人生</b><span>' + esc(s.name || '无名修士') + ' · ' + esc(realmName(s)) + ' · 第 ' + Math.max(1, round(s.worldMonths, 1)) + ' 月</span></div>' +
      '<div class="v10-save-now-btns"><button type="button" class="v10-btn sm primary" data-v10ui="saveSlot">保存到新槽位</button><button type="button" class="v10-btn sm" data-v10ui="saveNow">立即保存</button></div></div>' +
    (pre ? '<div class="v10-tip">最近一次重大操作前备份：「' + esc(pre.label || '备份') + '」 · 第 ' + num(pre.month, 1) + ' 月</div>' : '') +
    '<div class="v10-section-title"><b>手动存档槽</b><span>' + slots.length + ' / 6</span></div><div class="v10-save-list">' + slotHtml + '</div>' +
    '<div class="v10-section-title"><b>导入导出与校验</b><span>旧档迁移失败不会清空原档</span></div>' +
    '<div class="v10-row-2"><button type="button" class="v10-btn" data-sact="export">导出存档备份</button><button type="button" class="v10-btn" data-sact="import">导入存档</button></div>' +
    '<div class="v10-row-2" style="margin-top:8px"><button type="button" class="v10-btn" data-v10ui="integrity">完整性检查</button><button type="button" class="v10-btn" data-v10ui="repair">修复异常数据</button></div>' +
    '<div class="v10-tip">自动存档次数：' + num(c.counters.saves, 0) + ' · 当前状态版本：' + esc(c.version || VERSION) + '</div>');
}
function diagnosticsPanel(s){
  const C = core();
  const W = wire();
  const d = C.diagnostics(s);
  let integrity = { ok:true, issues:[] };
  try { if(W && W.save) integrity = W.save.integrity(s); } catch(_){}
  const errs = arr(d.runtimeErrors).concat(arr(d.stateErrors)).slice(-8).reverse();
  const errHtml = errs.length ? errs.map(function(e){ return '<div class="v10-err"><b>' + esc(e.where || 'runtime') + '</b><span>' + esc(String(e.message || '').slice(0, 120)) + '</span><time>' + (num(e.at, 0) ? '第 ' + num(e.at, 0) + ' 月' : '') + '</time></div>'; }).join('') : '<div class="v10-empty">没有捕获到异常。</div>';
  const mods = arr(d.modules).map(function(m){ return '<span>' + esc(m) + '</span>'; }).join('');
  return panelWrap('diagnostics', '版本 ' + esc(d.version || VERSION) + ' · 数据完整性与错误捕获',
    '<div class="v10-diag-grid">' +
      '<div class="' + (integrity.ok ? 'ok' : 'bad') + '"><b>' + (integrity.ok ? '通过' : integrity.issues.length + ' 项异常') + '</b><span>完整性检查</span></div>' +
      '<div><b>' + num(d.repaired, 0) + '</b><span>累计修复数值</span></div>' +
      '<div><b>' + (num(d.lastAudit, 0) || '—') + '</b><span>最近审计月份</span></div>' +
      '<div><b>' + arr(d.modules).length + '</b><span>已注册模块</span></div>' +
    '</div>' +
    (integrity.issues && integrity.issues.length ? '<div class="v10-callout bad"><b>发现的问题</b><p>' + integrity.issues.slice(0, 8).map(esc).join('；') + '</p></div>' : '') +
    '<div class="v10-section-title"><b>已注册模块</b><span>只列出真实加载的接口</span></div><div class="v10-mod-chips">' + (mods || '<span>暂无</span>') + '</div>' +
    '<div class="v10-section-title"><b>最近异常</b><span>捕获后不会中断游戏</span></div>' + errHtml +
    '<div class="v10-row-2" style="margin-top:10px"><button type="button" class="v10-btn" data-v10ui="integrity">重新检查</button><button type="button" class="v10-btn primary" data-v10ui="repair">修复数值异常</button></div>');
}
function appearancePanel(s, opts){
  opts = opts || {};
  const C = core();
  const c = C.ensure(s);
  const ap = c.ui.appearance;
  const realStage = avatarStage(s);
  const preview = opts.stage && (ap.collected || {})[opts.stage] ? opts.stage : realStage;
  const lbl = avatarLabel(s, preview);
  const collected = obj(ap.collected);
  const cards = AVATAR_STAGES.map(function(st){
    const has = !!collected[st.id] || st.id === realStage;
    return '<button type="button" class="v10-stage-card' + (has ? ' on' : '') + (st.id === preview ? ' active' : '') + '" data-v10ui="apPreview" data-stage="' + st.id + '"' + (has ? '' : ' disabled') + '><b>' + esc(st.glyph) + '</b><span>' + esc(st.name) + '</span>' + (has ? '' : '<em>未历</em>') + '</button>';
  }).join('');
  const toggles = [
    ['aura', '境界光环', '角色周身灵气光晕'],
    ['orbit', '法宝环绕', '飞剑、灵珠或魔气绕身'],
    ['dharma', '背后法相', '与境界、流派对应的法相轮'],
    ['particles', '灵光粒子', '法相周围的星屑灵光'],
    ['silhouette', '人形轮廓', '保留角色剪影层次']
  ].map(function(t){
    const on = ap[t[0]] !== false;
    return '<div class="v10-set-row"><div><b>' + t[1] + '</b><span>' + t[2] + '</span></div><button type="button" class="v10-switch' + (on ? ' on' : '') + '" data-v10ui="apToggle" data-key="' + t[0] + '" aria-pressed="' + on + '" aria-label="' + t[1] + '"><span class="v10-switch-knob"></span></button></div>';
  }).join('');
  const titles = arr(s.titles).filter(Boolean).slice(0, 10);
  const titleBtns = '<button type="button" class="v10-title-btn' + (!ap.title ? ' on' : '') + '" data-v10ui="apTitle" data-title="">不佩戴称号</button>' +
    titles.map(function(t){ return '<button type="button" class="v10-title-btn' + (ap.title === t ? ' on' : '') + '" data-v10ui="apTitle" data-title="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
  return panelWrap('appearance', '法相随年龄、境界、流派、心性与宗门而变',
    '<div class="v10-ap-preview"><div class="v10-ap-art">' + avatarSvg(s, { uid:'v10ap', stage:preview }) + '</div>' +
      '<div class="v10-ap-info"><div class="v10-kicker">' + esc(lbl.name) + (preview !== realStage ? ' · 收藏预览' : ' · 当前法相') + '</div><h3>' + esc(s.name || '无名修士') + '</h3><p>' + esc(lbl.desc) + '</p>' +
      '<div class="v10-ap-tags">' + (lbl.tags.length ? lbl.tags.map(function(t){ return '<i>' + esc(t) + '</i>'; }).join('') : '<i>凡尘之躯</i>') + '</div></div></div>' +
    '<div class="v10-section-title"><b>外观收藏</b><span>' + Object.keys(collected).length + ' / 7</span></div>' +
    '<div class="v10-stage-grid">' + cards + '</div>' +
    '<div class="v10-section-title"><b>法相细节</b><span>低性能设备可全部关闭</span></div><div class="v10-set-rows">' + toggles + '</div>' +
    '<div class="v10-section-title"><b>称号</b><span>佩戴后显示在首页</span></div><div class="v10-title-list">' + titleBtns + '</div>');
}

/* ==================== 设置与新手难度 ==================== */
function nearestVolume(v){
  const list = [0, 0.3, 0.55, 0.85];
  let best = list[0], gap = 9;
  list.forEach(function(x){ const d = Math.abs(x - num(v, 0.55)); if(d < gap){ gap = d; best = x; } });
  return best;
}
function segButtons(key, defs, cur){
  return '<div class="v10-seg" role="group">' + defs.map(function(d){
    const on = String(d.id) === String(cur);
    return '<button type="button" class="v10-seg-btn' + (on ? ' on' : '') + '" data-v10ui="set" data-key="' + key + '" data-val="' + esc(d.id) + '" aria-pressed="' + on + '">' + esc(d.name) + '</button>';
  }).join('') + '</div>';
}
function swRow(key, label, desc, on){
  return '<div class="v10-set-row"><div><b>' + label + '</b><span>' + desc + '</span></div><button type="button" class="v10-switch' + (on ? ' on' : '') + '" data-v10ui="toggle" data-key="' + key + '" aria-pressed="' + !!on + '" aria-label="' + label + '"><span class="v10-switch-knob"></span></button></div>';
}
function settingsBlockHtml(s){
  const C = core();
  const c = C.ensure(s);
  const st = c.settings;
  const themeOpts = themeDefs().map(function(t){ return { id:t.id, name:t.name }; });
  const diffOpts = (C.DIFFICULTIES || []).map(function(d){ return { id:d.id, name:d.name }; });
  const paceOpts = (C.PACE || []).map(function(d){ return { id:d.id, name:d.name }; });
  const speedOpts = (C.TEXT_SPEED || []).map(function(d){ return { id:d.id, name:d.name }; });
  const volOpts = [{ id:'0', name:'静音' }, { id:'0.3', name:'轻' }, { id:'0.55', name:'中' }, { id:'0.85', name:'响' }];
  const diffDef = C.difficultyDef(st.difficulty);
  return '<div class="v10-set-block" data-v10settings="1">' +
    '<div class="v10-set-head"><b>仙途绘卷 · V10 体验</b><span>主题、难度与节奏</span></div>' +
    '<div class="v10-set-label">主题</div>' + segButtons('theme', themeOpts, st.theme) +
    '<div class="v10-set-label">难度</div>' + segButtons('difficulty', diffOpts, st.difficulty) +
    '<p class="v10-set-desc">' + esc(diffDef.desc) + '</p>' +
    '<div class="v10-set-label">推进节奏</div>' + segButtons('pace', paceOpts, st.pace) +
    '<div class="v10-set-label">文字速度</div>' + segButtons('textSpeed', speedOpts, st.textSpeed) +
    '<div class="v10-set-label">音效音量</div>' + segButtons('volume', volOpts, String(nearestVolume(st.volume))) +
    '<div class="v10-set-rows">' +
      swRow('lowFx', '低特效模式', '关闭大部分动效，适合低性能设备', st.lowFx) +
      swRow('fxEnabled', '动态场景', '云雾、雨雪、星河与灵气粒子', st.fxEnabled && !st.lowFx) +
      swRow('audio', '合成音效', '原创即时合成，无外部音频资源', st.audio) +
      swRow('autoPause', '推进自动暂停', '遇破境、剧情、心魔与死亡风险时停下', st.autoPause) +
      swRow('autoEquip', '自动装备', '获得更强装备时提示或自动替换', st.autoEquip) +
      swRow('onboarding', '新手引导', '在命途与玩法总览里显示当前行动提示', st.onboarding) +
    '</div>' +
    '<div class="v10-set-more">' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="overview">玩法总览</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="achievements">成就图鉴</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="links">机缘详情</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="saves">多存档槽</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="ledger">资源账本</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="timeline">人生时间轴</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="codex">修仙百科</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="appearance">法相与外观</button>' +
      '<button type="button" class="v10-btn sm" data-v10ui="openPanel" data-panel="diagnostics">诊断与修复</button>' +
    '</div>' +
  '</div>';
}
function injectSettings(){
  try {
    const s = stateNow();
    if(!s || !s.created || !core()) return;
    if(document.getElementById('startGame')) return;
    const body = document.querySelector('#modalRoot .modal-body');
    if(!body || body.getAttribute('data-v10panel')) return;
    if(body.querySelector('[data-v10settings]')) return;
    body.insertAdjacentHTML('afterbegin', settingsBlockHtml(s));
    const sheet = body.closest('.modal-sheet');
    if(sheet) sheet.classList.add('v10-modal');
  } catch(err){ pushErr(err, 'ui-settings'); }
}
function refreshSettingsBlocks(){
  try {
    const s = stateNow();
    if(!s || !s.created || !core()) return;
    const blocks = document.querySelectorAll('[data-v10settings]');
    for(let i = 0; i < blocks.length; i++){
      const holder = document.createElement('div');
      holder.innerHTML = settingsBlockHtml(s);
      const next = holder.firstElementChild;
      if(next && blocks[i].parentNode) blocks[i].parentNode.replaceChild(next, blocks[i]);
    }
  } catch(_){}
}
function wrapSettings(){
  try {
    const orig = window.openSettings;
    if(typeof orig !== 'function' || orig.__v10Wrapped) return;
    const wrapped = function(){
      const r = orig.apply(this, arguments);
      setTimeout(injectSettings, 0);
      setTimeout(injectSettings, 60);
      return r;
    };
    wrapped.__v10Wrapped = true;
    window.openSettings = wrapped;
    try { openSettings = wrapped; } catch(_){}
    try { if(window.V3) V3.openSettings = wrapped; } catch(_){}
  } catch(_){}
}
function pickOnboardDifficulty(val){
  const C = core();
  if(!C || !(C.DIFFICULTIES || []).some(function(d){ return d.id === val; })) return;
  pendingDifficulty = val;
  writePrefs({ difficulty:val });
  const def = C.difficultyDef(val);
  const btns = document.querySelectorAll('[data-v10ui="pickDifficulty"]');
  for(let i = 0; i < btns.length; i++){
    const on = btns[i].getAttribute('data-val') === val;
    btns[i].classList.toggle('on', on);
    btns[i].setAttribute('aria-pressed', String(on));
  }
  const desc = document.getElementById('v10OnboardDesc');
  if(desc) desc.textContent = def.desc;
  playSound('tap');
}
function injectOnboarding(){
  try {
    const s = stateNow();
    if(s && s.created) return;
    const start = document.getElementById('startGame');
    if(!start) return;
    if(document.querySelector('[data-v10diff]')) return;
    const C = core();
    if(!C) return;
    const sheet = start.closest('.modal-sheet');
    if(!sheet) return;
    const foot = start.closest('.modal-foot');
    const cur = pendingDifficulty || readPrefs().difficulty || 'niting';
    pendingDifficulty = cur;
    const defs = C.DIFFICULTIES || [];
    const def = defs.find(function(d){ return d.id === cur; }) || defs[1] || defs[0];
    if(!def) return;
    const html = '<div class="v10-onboard" data-v10diff="1"><div class="v10-onboard-head"><b>此世难度</b><span>入世后可在设置中更改</span></div>' +
      '<div class="v10-seg v10-seg-onboard" role="group" aria-label="选择难度">' + defs.map(function(d){
        const on = d.id === def.id;
        return '<button type="button" class="v10-seg-btn' + (on ? ' on' : '') + '" data-v10ui="pickDifficulty" data-val="' + esc(d.id) + '" aria-pressed="' + on + '">' + esc(d.name) + '</button>';
      }).join('') + '</div><p class="v10-onboard-desc" id="v10OnboardDesc">' + esc(def.desc) + '</p></div>';
    if(foot) foot.insertAdjacentHTML('beforebegin', html); else sheet.insertAdjacentHTML('beforeend', html);
  } catch(err){ pushErr(err, 'ui-onboard'); }
}

/* ==================== 设置应用 ==================== */
function afterSettingChange(s, key){
  try { if(core()) core().emit(s, 'settings:changed', { key:key }, { source:'v10ui', log:false }); } catch(_){}
  saveSafe();
  updateFxMode(s);
  updateAtmosphere(s);
  refreshSettingsBlocks();
  if(activePanel && document.querySelector('#modalRoot .modal-body[data-v10panel]')){
    if(activePanel.kind === 'overview' || activePanel.kind === 'appearance' || activePanel.kind === 'batch') refreshActivePanel();
  }
  scheduleInject();
}
function setToggle(key){
  const s = stateNow();
  if(!s || !s.created || !core()) return;
  const C = core();
  const st = C.ensure(s).settings;
  const patch = {};
  if(key === 'lowFx'){
    const next = !st.lowFx;
    patch.lowFx = next;
    if(!next) patch.fxEnabled = true;
  } else if(key === 'fxEnabled'){
    const next = !(st.fxEnabled && !st.lowFx);
    patch.fxEnabled = next;
    if(next) patch.lowFx = false;
  } else if(['audio', 'autoPause', 'autoEquip', 'onboarding'].indexOf(key) >= 0){
    patch[key] = !st[key];
  } else return;
  C.applySettings(s, patch);
  playSound('tap');
  toastSafe((key === 'lowFx' ? '低特效模式' : key === 'fxEnabled' ? '动态场景' : key === 'audio' ? '音效' : key === 'autoPause' ? '推进自动暂停' : key === 'autoEquip' ? '自动装备' : '引导') + (patch[key] ? '已开启' : '已关闭'));
  afterSettingChange(s, key);
}
function setOption(key, val){
  const s = stateNow();
  if(!s || !s.created || !core()) return;
  const C = core();
  if(key === 'theme'){ applyTheme(val, s, true); afterSettingChange(s, key); return; }
  if(key === 'difficulty'){
    if(!(C.DIFFICULTIES || []).some(function(d){ return d.id === val; })) return;
    C.applySettings(s, { difficulty:val });
    try { C.log(s, 'note', '此世难度改为「' + C.difficultyDef(val).name + '」'); } catch(_){}
    toastSafe('难度已改为 · ' + C.difficultyDef(val).name);
  } else if(key === 'pace'){
    if(!(C.PACE || []).some(function(d){ return d.id === val; })) return;
    C.applySettings(s, { pace:val });
    toastSafe('推进节奏 · ' + C.paceDef(val).name);
  } else if(key === 'textSpeed'){
    if(!(C.TEXT_SPEED || []).some(function(d){ return d.id === val; })) return;
    C.applySettings(s, { textSpeed:val });
    toastSafe('文字速度 · ' + C.textSpeedDef(val).name);
  } else if(key === 'volume'){
    C.applySettings(s, { volume:clamp(num(val, 0.55), 0, 1) });
    playSound('tap');
  } else return;
  playSound('tap');
  afterSettingChange(s, key);
}

/* ==================== 行动：修炼、批量、联动、外观、存档 ==================== */
function checkAchievementsToast(s){
  try {
    const C = core();
    if(!C || !s) return [];
    if(window.__v54Importing || s._v34Importing) return [];
    const unlocked = C.checkAchievements(s);
    if(unlocked.length){
      const last = unlocked[unlocked.length - 1];
      toastSafe('成就解锁 · ' + last.title + (unlocked.length > 1 ? ' 等 ' + unlocked.length + ' 项' : ''));
    }
    return unlocked;
  } catch(_){ return []; }
}
function doCultivate(){
  const s = stateNow();
  if(!s || !s.created){ toastSafe('请先踏入命途'); return; }
  if(s.mortalDead){ toastSafe('此生已落幕，无法继续修炼'); return; }
  const S = window.V34Systems;
  if(!S || typeof S.cultivateStep !== 'function'){ toastSafe('修行系统尚未就绪'); return; }
  const mode = (s.v34 && s.v34.mode) || 'gentle';
  let res = null;
  try { res = S.cultivateStep(mode); } catch(err){ pushErr(err, 'ui-cultivate'); toastSafe('这次吐纳未能完成'); return; }
  if(!res || res.ok === false){ toastSafe((res && res.msg) || '此刻无法修炼'); return; }
  playSound('tap');
  toastSafe('修为 +' + fmtNum(res.gain) + (res.full ? ' · 灵气已圆满' : '') + (res.notes && res.notes.length ? ' · ' + String(res.notes[0]).slice(0, 24) : ''));
  saveSafe();
  checkAchievementsToast(s);
  renderSafe();
  setTimeout(injectPage, 30);
  if(activePanel && activePanel.kind === 'overview') refreshActivePanel();
}
function batchSnap(s){
  const C = core();
  return {
    stones:num(s.stones, 0), qi:num(s.qi, 0), insight:num(s.insight, 0), heart:num(s.heartDemon, 0),
    ageMonths:num(s.ageMonths, 0), realm:num(s.realm, 0), layer:num(s.layer, 0),
    links:num(C && C.ensure(s).counters.links, 0)
  };
}
function runBatch(mode){
  const s = stateNow();
  if(!s || !s.created){ toastSafe('请先踏入命途'); return null; }
  if(s.mortalDead){ toastSafe('此生已落幕，无法继续闭关'); return null; }
  const C = core();
  const V3x = window.V3;
  if(!C || !V3x || typeof V3x.advanceWorldTime !== 'function'){ toastSafe('世界时钟尚未就绪'); return null; }
  const goal = mode === 'full' || mode === 'break';
  const plan = goal ? 120 : Math.max(1, Math.min(120, parseInt(mode, 10) || 1));
  const stopFull = goal;
  const autoPause = C.ensure(s).settings.autoPause !== false;
  const start = batchSnap(s);
  const startRealm = num(s.realm, 0), startLayer = num(s.layer, 0);
  const startActive = s.mingTu ? s.mingTu.active : null;
  const startPending = arr(s.v55Story && s.v55Story.pending).length;
  const lines = [];
  let done = 0, stop = 'done', reason = '已按计划推进完毕。';
  for(let i = 0; i < plan; i++){
    let out = null;
    try { out = V3x.advanceWorldTime(1, '闭关推进', { deferSave:true }); }
    catch(err){ pushErr(err, 'ui-batch'); reason = '推进途中出现异常，已安全停下。'; stop = 'error'; break; }
    done++;
    if(out && Array.isArray(out.summary)){
      out.summary.forEach(function(t){ if(t && lines.length < 12 && lines.indexOf(String(t)) < 0) lines.push(String(t)); });
    }
    if(s.mortalDead){ stop = 'death'; reason = '此生在这一段岁月中落幕，轮回将启。'; break; }
    if(num(s.realm, 0) !== startRealm || num(s.layer, 0) !== startLayer){ stop = 'break'; reason = '境界发生变化，自动停下。'; break; }
    if(stopFull && num(s.qi, 0) >= qiMaxSafe(s)){ stop = 'full'; reason = '灵气已圆满，可前往修行冲关破境。'; break; }
    if(autoPause){
      const pend = arr(s.v55Story && s.v55Story.pending).length;
      const act = s.mingTu ? s.mingTu.active : null;
      if((act && act !== startActive) || pend > startPending){ stop = 'story'; reason = '新的剧情岔路出现，自动停下等你抉择。'; break; }
      if(num(s.heartDemon, 0) >= 60){ stop = 'heart'; reason = '心魔高涨，自动停下。'; break; }
      const rem = remainYears(s);
      if(rem > 0 && rem < 3){ stop = 'lifespan'; reason = '余寿不足三年，自动停下。'; break; }
    }
  }
  const end = batchSnap(s);
  try { C.ensure(s).ticks.lastResult = done; } catch(_){}
  saveSafe();
  renderSafe();
  setTimeout(injectPage, 30);
  checkAchievementsToast(s);
  const result = {
    months:done, stop:stop, reason:reason, before:start, lines:lines,
    after:Object.assign({}, end, { realmName:realmName(s), realm:num(s.realm, 0), layer:num(s.layer, 0) })
  };
  if(done > 0) playSound(stop === 'break' || stop === 'full' ? 'break' : 'success');
  if(stop === 'death'){
    try { if(typeof V3x.openV4DeathModal === 'function'){ V3x.openV4DeathModal(); return result; } } catch(_){}
  }
  showPanel('batchResult', result);
  return result;
}
function gotoMingtu(){
  dismissCurtain();
  try { if(typeof closeModal === 'function') closeModal(); } catch(_){}
  try { currentTab = 'mingtu'; } catch(_){}
  renderSafe();
  setTimeout(injectPage, 40);
}
function doLinkRun(id){
  const s = stateNow();
  const W = wire();
  if(!s || !s.created || !W || typeof W.runLink !== 'function') return;
  if(s.mortalDead){ toastSafe('此生已落幕，请先转世或传承。'); return; }
  let res = null;
  try { res = W.runLink(s, id); } catch(err){ pushErr(err, 'ui-link'); toastSafe('这条联动暂时无法促成'); return; }
  if(res && res.ok){
    saveSafe();
    checkAchievementsToast(s);
    playSound('success');
    injectPage();
    if(activePanel && document.querySelector('#modalRoot .modal-body[data-v10panel]')) refreshActivePanel();
  } else if(res && res.msg){ toastSafe(res.msg); }
}
function openEntry(id){
  const s = stateNow();
  const W = wire();
  const C = core();
  if(!s || !s.created || !W || !C) return;
  if(s.mortalDead){ toastSafe('此生已落幕，请先转世或传承。'); return; }
  let row = null;
  try { row = (W.entries(s) || []).find(function(r){ return r.id === id || r.api === id || r.key === id; }) || null; } catch(_){}
  let ok = false;
  try { ok = !!W.openEntry(s, id); } catch(err){ pushErr(err, 'ui-entry'); }
  if(!ok){ toastSafe('此间洞天尚未显化'); return; }
  try {
    recordRecent(C.ensure(s), 'entry', id, row ? row.label : '洞天');
    saveSafe();
  } catch(_){}
  playSound('tap');
  scheduleInject();
}
function doUndo(id){
  const s = stateNow();
  const C = core();
  if(!s || !s.created || !C) return;
  if(s.mortalDead){ toastSafe('此生已落幕，请先转世或传承。'); return; }
  let res = null;
  try { res = C.undo(s, id); } catch(err){ pushErr(err, 'ui-undo'); res = { ok:false, msg:'撤销失败' }; }
  toastSafe(res && res.ok ? (res.text || '已撤销') : (res && res.msg) || '这笔结算无法撤销');
  if(res && res.ok){ saveSafe(); playSound('tap'); refreshActivePanel(); injectPage(); }
}
function toggleAppearance(key){
  const s = stateNow();
  const C = core();
  if(!s || !s.created || !C) return;
  if(s.mortalDead) return;
  if(['aura', 'orbit', 'dharma', 'particles', 'silhouette'].indexOf(key) < 0) return;
  const ap = C.ensure(s).ui.appearance;
  ap[key] = !(ap[key] !== false);
  saveSafe();
  playSound('tap');
  refreshActivePanel();
  scheduleInject();
}
function setAppearanceTitle(title){
  const s = stateNow();
  const C = core();
  if(!s || !s.created || !C) return;
  const ap = C.ensure(s).ui.appearance;
  ap.title = String(title || '').slice(0, 24);
  saveSafe();
  toastSafe(ap.title ? '已佩戴称号 · ' + ap.title : '已收起称号');
  refreshActivePanel();
  scheduleInject();
}
function doSaveSlot(){
  const s = stateNow();
  const W = wire();
  if(!s || !s.created || !W || !W.save) return;
  let res = null;
  try { res = W.save.save(s); } catch(err){ pushErr(err, 'ui-save'); res = { ok:false, msg:'保存失败' }; }
  toastSafe(res && res.ok ? (res.text || '已保存到存档槽') : (res && res.msg) || '保存失败');
  if(res && res.ok){
    try { core().ensure(s).counters.saves++; } catch(_){}
    playSound('success');
    saveSafe();
    refreshActivePanel();
  }
}
function doLoadSlot(id){
  const W = wire();
  if(!W || !W.save) return;
  let res = null;
  try { res = W.save.load(id); } catch(err){ pushErr(err, 'ui-load'); res = { ok:false, msg:'读档失败，原存档保留' }; }
  toastSafe(res && res.ok ? (res.text || '已读取存档槽') : (res && res.msg) || '读档失败，原存档保留');
  if(res && res.ok){
    try { if(typeof closeModal === 'function') closeModal(); } catch(_){}
    pendingStartApply = false;
    seen.ready = false;
    const s2 = stateNow();
    applyTheme(themeId(s2), s2, false);
    renderSafe();
    setTimeout(onRender, 60);
  }
}
function doDeleteSlot(id){
  const W = wire();
  if(!W || !W.save) return;
  if(pendingDeleteId !== id){ pendingDeleteId = id; refreshActivePanel(); return; }
  let res = null;
  try { res = W.save.remove(id); } catch(err){ res = { ok:false, msg:'删除失败' }; }
  pendingDeleteId = '';
  toastSafe(res && res.ok ? (res.text || '已删除存档槽') : (res && res.msg) || '删除失败');
  refreshActivePanel();
}
function doSaveNow(){
  const s = stateNow();
  if(!s || !s.created) return;
  try { if(window.V5Save && typeof V5Save.saveNow === 'function') V5Save.saveNow(); else saveSafe(); } catch(_){ saveSafe(); }
  try { core().ensure(s).counters.saves++; } catch(_){}
  toastSafe('已保存当前人生');
  playSound('tap');
  refreshActivePanel();
}
function doIntegrity(){
  const s = stateNow();
  const W = wire();
  if(!s || !s.created || !W || !W.save) return;
  let res = null;
  try { res = W.save.integrity(s); } catch(err){ res = { ok:false, issues:[String(err && err.message || err)] }; }
  if(res && res.ok) toastSafe('存档完整，未发现异常');
  else toastSafe('发现 ' + arr(res && res.issues).length + ' 项异常，可点「修复异常数据」');
  refreshActivePanel();
}
function doRepair(){
  const s = stateNow();
  const C = core();
  if(!s || !s.created || !C) return;
  let res = null;
  try { res = C.repair(s); } catch(err){ res = { ok:false, repaired:0 }; }
  saveSafe();
  toastSafe(res && res.ok ? '已修复 ' + num(res.repaired, 0) + ' 项数值异常' : '修复未能完成');
  refreshActivePanel();
}

/* ==================== 重大事件演出 ==================== */
function dismissCurtain(){
  if(curtainTimer){ clearTimeout(curtainTimer); curtainTimer = null; }
  const el = document.getElementById('v10Curtain');
  if(el && el.parentNode) el.parentNode.removeChild(el);
  document.documentElement.classList.remove('v10-curtain-on');
}
function showCurtain(kind, data){
  const s = stateNow();
  if(!s || !s.created) return false;
  const def = CURTAIN_DEFS[kind] || CURTAIN_DEFS.breakthrough;
  if(!fxEnabled(s)){ if(data && data.title) toastSafe(data.title); return false; }
  dismissCurtain();
  const el = document.createElement('div');
  el.id = 'v10Curtain';
  el.className = 'v10-curtain';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  const title = String((data && data.title) || def.title);
  const line = String((data && data.line) || def.line);
  const glyph = String((data && data.glyph) || def.glyph);
  el.innerHTML = '<div class="v10-curtain-bg"></div><div class="v10-curtain-ring"></div><div class="v10-curtain-glyph">' + esc(glyph) + '</div><div class="v10-curtain-copy"><b>' + esc(title) + '</b><span>' + esc(line) + '</span></div><button type="button" class="v10-curtain-skip" data-v10ui="fxSkip">跳过</button>';
  document.body.appendChild(el);
  document.documentElement.classList.add('v10-curtain-on');
  curtainTimer = setTimeout(dismissCurtain, 2400);
  return true;
}
function detectMajor(s){
  const C = core();
  if(!C) return;
  const crew = arr(s.v9Crew && s.v9Crew.reds).length + arr(s.v9Crew && s.v9Crew.followers).length + arr(s.v9Crew && s.v9Crew.disciples).length;
  const cur = {
    realm:num(s.realm, 0), layer:num(s.layer, 0),
    sectCreated:!!(s.v10Sect && s.v10Sect.created), sectRank:num(s.v10Sect && s.v10Sect.rank, 0),
    dead:!!s.mortalDead, reinc:num(s.reincarnations, 0), crew:crew,
    secret:arr(s.v9Secret && s.v9Secret.history).length,
    forge:num(s.v7Armory && s.v7Armory.forgeStage, 0),
    talents:arr(s.talentsV5).length,
    ascended:num(s.realm, 0) >= 9 || !!(s.immortal && s.immortal.unlocked)
  };
  if(!seen.ready){ Object.assign(seen, cur); seen.ready = true; return; }
  let kind = '';
  if(cur.dead && !seen.dead) kind = 'death';
  else if(cur.reinc > seen.reinc) kind = 'reincarnation';
  else if(cur.ascended && !seen.ascended) kind = cur.realm >= 16 ? 'emperor' : 'ascension';
  else if(cur.realm > seen.realm) kind = cur.realm >= 8 ? 'tribulation' : 'breakthrough';
  else if(cur.sectCreated && !seen.sectCreated) kind = 'sect';
  else if(cur.sectRank > seen.sectRank && cur.sectRank > 0) kind = 'sect';
  else if(cur.forge > seen.forge) kind = 'artifact';
  else if(cur.secret > seen.secret) kind = 'secret';
  else if(cur.crew > seen.crew) kind = 'partner';
  else if(cur.talents > seen.talents) kind = 'talent';
  Object.assign(seen, cur);
  if(kind) showCurtain(kind);
}

/* ==================== 事件与启动 ==================== */
const HANDLED_ACTS = ['themeCycle', 'set', 'toggle', 'pickDifficulty', 'openPanel', 'overview', 'batch', 'appearance', 'achievements', 'links', 'ledger', 'timeline', 'codex', 'saves', 'diagnostics', 'cultivate', 'batchRun', 'gotoMingtu', 'linkRun', 'entry', 'undoTx', 'apToggle', 'apTitle', 'apPreview', 'saveSlot', 'loadSlot', 'deleteSlot', 'saveNow', 'integrity', 'repair', 'fxSkip'];
function handleAction(act, el){
  switch(act){
    case 'themeCycle': cycleTheme(); break;
    case 'set': setOption(el.getAttribute('data-key'), el.getAttribute('data-val')); break;
    case 'toggle': setToggle(el.getAttribute('data-key')); break;
    case 'pickDifficulty': pickOnboardDifficulty(el.getAttribute('data-val')); break;
    case 'overview': case 'batch': case 'appearance': case 'achievements': case 'links': case 'ledger': case 'timeline': case 'codex': case 'saves': case 'diagnostics':
      playSound('tap'); showPanel(act, {}); break;
    case 'openPanel': playSound('tap'); showPanel(el.getAttribute('data-panel'), {}); break;
    case 'cultivate': doCultivate(); break;
    case 'batchRun': runBatch(el.getAttribute('data-mode')); break;
    case 'gotoMingtu': gotoMingtu(); break;
    case 'linkRun': doLinkRun(el.getAttribute('data-id')); break;
    case 'entry': openEntry(el.getAttribute('data-id')); break;
    case 'undoTx': doUndo(el.getAttribute('data-id')); break;
    case 'apToggle': toggleAppearance(el.getAttribute('data-key')); break;
    case 'apTitle': setAppearanceTitle(el.getAttribute('data-title') || ''); break;
    case 'apPreview':
      if(activePanel && activePanel.kind === 'appearance'){
        activePanel.opts = Object.assign({}, activePanel.opts, { stage:el.getAttribute('data-stage') });
        showPanel('appearance', activePanel.opts, true);
      }
      break;
    case 'saveSlot': doSaveSlot(); break;
    case 'loadSlot': doLoadSlot(el.getAttribute('data-id')); break;
    case 'deleteSlot': doDeleteSlot(el.getAttribute('data-id')); break;
    case 'saveNow': doSaveNow(); break;
    case 'integrity': doIntegrity(); break;
    case 'repair': doRepair(); break;
    case 'fxSkip': dismissCurtain(); break;
  }
}
function onDocClick(ev){
  const t = ev.target;
  if(!t || !t.closest) return;
  const main = document.getElementById('appMain');
  if(main && document.activeElement && main.contains(document.activeElement)) lastFocus = focusDescriptor(document.activeElement, main);
  const foldSummary = t.closest('.v10-fold > summary');
  if(foldSummary && foldSummary.parentNode && foldSummary.parentNode.id) foldOpen[foldSummary.parentNode.id] = !foldSummary.parentNode.open;
  const startEl = t.closest('#startGame');
  if(startEl){
    pendingStartApply = true;
    const cur = pendingDifficulty || readPrefs().difficulty || 'niting';
    pendingDifficulty = cur;
    writePrefs({ difficulty:cur });
  }
  const el = t.closest('[data-v10ui]');
  if(!el || el.disabled) return;
  const act = el.getAttribute('data-v10ui') || '';
  if(HANDLED_ACTS.indexOf(act) < 0) return;
  ev.preventDefault();
  ev.stopPropagation();
  if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
  try { handleAction(act, el); } catch(err){ pushErr(err, 'ui-click:' + act); }
}
function onFocusIn(ev){
  const main = document.getElementById('appMain');
  if(!main || !ev.target || !main.contains(ev.target)) return;
  lastFocus = focusDescriptor(ev.target, main);
}
function installTopbar(){
  const bar = document.querySelector('.topbar');
  if(!bar) return;
  let btn = document.getElementById('themeBtn');
  if(!btn){
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'themeBtn';
    btn.className = 'icon-btn v10-theme-btn';
    btn.innerHTML = '<span class="v10-theme-glyph" aria-hidden="true">墨</span>';
    const sb = document.getElementById('soundBtn');
    if(sb && sb.parentNode) sb.parentNode.insertBefore(btn, sb); else bar.appendChild(btn);
  }
  btn.setAttribute('data-v10ui', 'themeCycle');
  btn.setAttribute('type', 'button');
}
function onModalReady(){
  try { injectOnboarding(); } catch(_){}
}
function wrapOnboardingModal(){
  if(typeof window.openModal !== 'function' || window.openModal.__v10OnboardWrapped) return;
  const orig = window.openModal;
  const wrapped = function(html, center){
    const oldSheet = document.querySelector('#modalRoot .modal-sheet');
    const oldBody = oldSheet && oldSheet.querySelector('.modal-body');
    const wasOnboarding = !!(oldSheet && oldSheet.classList.contains('onboarding'));
    const oldScroll = wasOnboarding && oldBody ? oldBody.scrollTop : 0;
    const result = orig.apply(this, arguments);
    try {
      const s = stateNow();
      if(!(s && s.created) && document.getElementById('startGame')){
        injectOnboarding();
        if(oldScroll > 0){
          const body = document.querySelector('#modalRoot .modal-body');
          if(body) body.scrollTop = oldScroll;
        }
      }
    } catch(_){}
    return result;
  };
  wrapped.__v10OnboardWrapped = true;
  wrapped.__v5KernelWrapped = orig.__v5KernelWrapped === true;
  window.openModal = wrapped;
  try { openModal = wrapped; } catch(_){}
}
function onRender(){
  try {
    const s = stateNow();
    if(!s || !s.created){
      seen.ready = false;
      updateDock(null);
      document.body.classList.remove('v10-ux-home', 'v10-ux-result');
      applyTheme(themeId(null), null, false);
      updateAtmosphere(null);
      return;
    }
    const C = core();
    if(!C) return;
    const c = C.ensure(s);
    if(pendingStartApply){
      pendingStartApply = false;
      try {
        C.applySettings(s, { difficulty:pendingDifficulty || readPrefs().difficulty || 'niting' });
        C.log(s, 'note', '此世难度：' + difficultyName(s));
        saveSafe();
      } catch(_){}
    }
    if(c.settings.theme !== document.documentElement.getAttribute('data-v10-theme')) applyTheme(c.settings.theme, s, false);
    collectStage(s);
    updateFxMode(s);
    updateAtmosphere(s);
    updateDock(s);
    updateTopbarSub(s);
    checkAchievementsToast(s);
    detectMajor(s);
    injectPage();
    scheduleInject();
  } catch(err){ pushErr(err, 'ui-render-hook'); }
}
function boot(){
  try { ensureAtmosphere(); } catch(_){}
  try { installTopbar(); } catch(_){}
  wrapOnboardingModal();
  wrapSettings();
  document.addEventListener('click', onDocClick, true);
  document.addEventListener('focusin', onFocusIn, true);
  try {
    if(window.V5Kernel && typeof V5Kernel.on === 'function'){
      V5Kernel.on('render', onRender);
      V5Kernel.on('renderRestore', onRender);
      V5Kernel.on('modalReady', onModalReady);
    }
  } catch(_){}
  try { applyTheme(themeId(stateNow()), stateNow(), false); } catch(_){}
  setTimeout(function(){ try { injectSettings(); injectOnboarding(); onRender(); } catch(_){} }, 0);
  setTimeout(function(){ try { injectSettings(); injectOnboarding(); onRender(); } catch(_){} }, 170);
  setInterval(function(){
    try {
      if(document.hidden) return;
      const s = stateNow();
      if(s && s.created) updateAtmosphere(s);
    } catch(_){}
  }, 60000);
  uiReady = true;
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V10UI = {
  version:VERSION,
  refresh:onRender,
  injectPage:injectPage,
  avatarSvg:avatarSvg,
  avatarStage:avatarStage,
  avatarLabel:avatarLabel,
  showCurtain:showCurtain,
  dismissCurtain:dismissCurtain,
  showPanel:showPanel,
  playSound:playSound,
  applyTheme:applyTheme,
  openOverview:function(){ return showPanel('overview', {}); },
  batch:runBatch,
  linkFeedback:function(){ try { playSound('success'); } catch(_){} }
};
})();
