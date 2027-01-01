(function(){
'use strict';
const V3 = window.V3;
const D = window.V34Destiny || V3.destiny;
const S = window.V34Systems || V3.v4;
const STAGE_ORDER = ['age','seasons','estates','market','npc','story','death'];
const stageHooks = {};
const DOMAINS = ['story','world','npc','combat'];

function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h,16777619) >>> 0; }
  return (h || 1) >>> 0;
}
function clamp(n,a,b){ return Math.max(a,Math.min(b,n)); }
function pickWeighted(list, rng, weightOf){
  let total = 0;
  const rows = [];
  for(const item of list){
    const w = Math.max(0.001, Number(weightOf ? weightOf(item) : (item.weight || 1)) || 0);
    total += w;
    rows.push({item,w});
  }
  let roll = rng() * total;
  for(const row of rows){
    roll -= row.w;
    if(roll <= 0) return row.item;
  }
  return rows.length ? rows[rows.length-1].item : null;
}

function ensureClock(s){
  if(!s.clock || typeof s.clock !== 'object') s.clock = {};
  const c = s.clock;
  const seed = String(s.worldSeed || 'seed');
  if(c.seed !== seed){
    c.seed = seed;
    c.rng = {};
  }
  if(!c.rng || typeof c.rng !== 'object') c.rng = {};
  for(const domain of DOMAINS){
    if(typeof c.rng[domain] !== 'number') c.rng[domain] = hash(seed + '#' + domain);
  }
  if(typeof c.frac !== 'number') c.frac = 0;
  if(!Array.isArray(c.stageTrace)) c.stageTrace = [];
  if(!c.notified || typeof c.notified !== 'object') c.notified = {};
  return c;
}
function rand(s, domain){
  const c = ensureClock(s);
  const key = DOMAINS.indexOf(domain) >= 0 ? domain : 'world';
  let a = c.rng[key] | 0;
  a = (a + 0x6D2B79F5) | 0;
  c.rng[key] = a >>> 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function reseedStory(s, salt){
  const c = ensureClock(s);
  c.rng.story = hash(String(s.worldSeed || 'seed') + '#story#' + String(salt || ''));
  c.rng.npc = hash(String(s.worldSeed || 'seed') + '#npc#' + String(salt || ''));
}
function nextId(s, prefix){
  const c = ensureClock(s);
  c.seq = (c.seq || 0) + 1;
  return String(prefix || 'id') + '_' + c.seq;
}
V3.v55Rand = function(domain, s){ return rand(s || state, domain || 'world'); };
V3.v55Id = function(prefix, s){ return nextId(s || state, prefix); };

function registerStage(stage, fn, id){
  if(STAGE_ORDER.indexOf(stage) < 0 || typeof fn !== 'function') return false;
  const list = stageHooks[stage] || (stageHooks[stage] = []);
  const key = id || fn.name || String(list.length);
  if(list.some(x => x.id === key)) return false;
  list.push({id:key, fn});
  return true;
}
function runStage(stage, ctx){
  const list = stageHooks[stage] || [];
  for(const hook of list.slice()){
    try { hook.fn(ctx); } catch(err){ try { console.warn('[V55Clock]', stage, hook.id, err); } catch(_){} }
  }
}
function note(ctx, text){
  text = String(text || '').trim();
  if(text && ctx.out.summary.indexOf(text) < 0) ctx.out.summary.push(text);
}
function addEvent(ctx, kind, text, extra){
  if(!text) return;
  const row = Object.assign({month:ctx.s.worldMonths,kind:kind,text:String(text).slice(0,180)}, extra || {});
  ctx.out.events.push(row);
  note(ctx, row.text);
}

function ensureTabs(s){
  if(!s.v55Tabs || typeof s.v55Tabs !== 'object') s.v55Tabs = {mingtu:true};
  if(!s.v55Tabs.mingtu) s.v55Tabs.mingtu = {at:s.worldMonths||1,age:Math.floor((s.ageMonths||0)/12),via:'命途本卷'};
  return s.v55Tabs;
}
function unlockTab(s, id, via){
  if(['mingtu','cult','renjian','bag'].indexOf(id) < 0) return false;
  const tabs = ensureTabs(s);
  if(tabs[id]) return false;
  tabs[id] = {at:s.worldMonths||1, age:Math.floor((s.ageMonths||0)/12), ageMonths:s.ageMonths||0, via:via || '命途经历'};
  return true;
}
function tabUnlocked(s, id){
  if(!s || !s.created) return false;
  if(id === 'mingtu') return true;
  if(s.v55Tabs && s.v55Tabs[id]) return true;
  if(!s.v55Story && s.unlock40 && Object.keys(s.unlock40).length){
    if(id === 'cult' || id === 'bag' || id === 'renjian') return true;
  }
  if(id === 'renjian' && s.unlock40 && Object.keys(s.unlock40).length) return true;
  return false;
}
function ageLabel(s){
  const m = Math.max(0, Math.round(Number(s && s.ageMonths) || 0));
  if(m < 24) return m + ' 个月';
  const y = Math.floor(m / 12), r = m % 12;
  return y + ' 岁' + (r ? ' ' + r + ' 个月' : '');
}

/* ==================== 二、数据驱动剧情 ==================== */
const FAMILIES = [
  {id:'lantern',name:'灯铺人家',text:'家里守着一间小灯铺，父亲糊灯，母亲替邻里缝补冬衣。夜里总有一盏灯留到最后。',
    match:/(城|京|都|商|贾)/, season:{winter:4,autumn:2}},
  {id:'herb',name:'药农人家',text:'屋后有三畦药圃，祖父认得山里的每一种草，也记得每一种草不能乱吃。',
    match:/(药|丹|草|林)/, season:{spring:4,summer:2}},
  {id:'ferry',name:'渡口船家',text:'一家人靠一条旧乌篷船摆渡，河水涨落比历书还准。',
    match:/(水|江|河|海|港|渡)/, season:{summer:4,spring:2}},
  {id:'smith',name:'炉匠人家',text:'炉火从清晨烧到夜里，父亲的手臂上总留着细小的铁屑烫痕。',
    match:/(宗|皇|山|铁|剑)/, season:{winter:2,autumn:3}},
  {id:'scribe',name:'账房人家',text:'父亲替商行记账，油灯下算盘声很轻，母亲却总能从账缝里听出人情冷暖。',
    match:/(书|学|城|官)/, season:{winter:3,autumn:2}},
  {id:'wander',name:'行商人家',text:'家里总有一只没拆完的货箱。母亲记得每座城的口音，也记得哪条路雨天不能走。',
    match:/(商|贾|原|荒)/, season:{autumn:3,summer:2}},
  {id:'fisher',name:'江畔渔家',text:'一条旧渔船泊在芦苇荡边，父亲撒网，母亲补网，船头总晾着半船星子。',
    match:/(水|江|河|海|港|渡|渔)/, season:{summer:3,spring:2}},
  {id:'herder',name:'草场牧户',text:'家里养着十几头羊，草场从坡脚一直铺到云边，牧笛声就是全村的时辰。',
    match:/(原|荒|山|牧)/, season:{spring:3,autumn:2}},
  {id:'miner',name:'矿工人家',text:'父亲在矿洞里敲了半辈子石头，家里每盏灯都带着一点矿石的凉意。',
    match:/(矿|铁|石|山|宗)/, season:{winter:3,autumn:2}},
  {id:'storyteller',name:'说书人家',text:'父亲在茶肆说书，一块醒木拍遍古今兴亡，母亲总说他把日子都讲给了别人听。',
    match:/(书|学|城|官|京)/, season:{winter:2,autumn:2}}
];
const CIRCUMSTANCES = [
  {id:'clear',text:'这一年风调雨顺，家里虽不富裕，米缸却始终见底不空。'},
  {id:'tight',text:'这一年收成紧，家里把一枚铜钱掰成两半花，仍执意给你留了一身干净襁褓。'},
  {id:'guest',text:'你出生那夜正有远客借宿，客人留下一个名字和一句含糊的祝愿。'},
  {id:'festival',text:'你出生时正赶上镇上灯会，鼓声隔着两条街传进产房。'},
  {id:'debt',text:'家里欠着药铺一笔旧账，账本压在柜底，父母却仍把第一碗米汤喂给了你。'},
  {id:'feud',text:'两家为一道田埂结了十几年的旧怨，你出生那天，对方竟也送来了一篮鸡蛋。'},
  {id:'temple',text:'你出生前母亲去山神庙求过签，庙祝说这孩子命里带着一段远路。'},
  {id:'flood',text:'那年河水漫过堤岸，家里把仅有的木盆系在你身下，才熬过了那场大水。'}
];
const OPENINGS = [
  {id:'rain',text:'窗外雨声细密，屋里的人说话都压低了声音。'},
  {id:'bell',text:'远处钟声敲过三下，檐下风铃跟着轻轻一响。'},
  {id:'market',text:'天还没亮，街口已有推车声和卖早点的吆喝。'},
  {id:'quiet',text:'院里的老树落下一片叶子，正贴在窗纸上。'},
  {id:'fire',text:'远处不知谁家放了一挂鞭炮，红纸屑被风卷着贴在门框上。'},
  {id:'snow',text:'窗外落了那年冬天的第一场雪，檐角很快积起一线白。'},
  {id:'thunder',text:'半夜滚过一阵闷雷，雨点紧跟着砸在瓦上。'},
  {id:'lotus',text:'荷塘里的蛙声一阵接一阵，月亮正落在窗棂上。'}
];
function originInfo(s){
  const list = (V3.data && V3.data.ORIGINS_V3) || [];
  return list.find(o => o.id === s.originId) || {id:s.originId || 'farm', name:'凡尘人家', desc:''};
}
function generateOrigin(s, opts){
  opts = opts || {};
  if(window.V6Origin && window.V6Origin.hasLife && window.V6Origin.hasLife(s)){
    const life = s.v6Life;
    if(opts.seed && String(opts.seed) !== String(life.seed) && window.V6Origin.previewOrigin){
      const preview = window.V6Origin.previewOrigin(s, opts.seed, life.generation || 1);
      if(preview) return preview;
    }
    const lifeOrigin = window.V6Origin.buildOrigin(s);
    if(lifeOrigin) return lifeOrigin;
  }
  const info = originInfo(s);
  const seed = opts.seed || s.worldSeed || 'seed';
  const rng = opts.seed
    ? (function(){ let a = hash(seed + '|' + (s.originId||'farm') + '|' + (s.worldMonths||1)); return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })()
    : function(){ return rand(s,'story'); };
  let seasonId = 'spring';
  try { if(window.V54World && window.V54World.seasonOf) seasonId = window.V54World.seasonOf(s).id; } catch(_){}
  const blob = String(info.id||'') + ' ' + String(info.name||'') + ' ' + String(info.desc||'');
  const family = pickWeighted(FAMILIES, rng, f => 2 + (f.match && f.match.test(blob) ? 7 : 0) + (f.season && f.season[seasonId] ? f.season[seasonId] : 0));
  const circumstance = pickWeighted(CIRCUMSTANCES, rng, c => 1);
  const opening = pickWeighted(OPENINGS, rng, o => 1);
  return {
    id: family.id + '_' + circumstance.id + '_' + opening.id,
    familyId: family.id, familyName: family.name, familyText: family.text,
    circumstanceId: circumstance.id, circumstanceText: circumstance.text,
    openingId: opening.id, openingText: opening.text,
    originId: info.id, originName: info.name || '凡尘人家',
    season: seasonId, worldSeed: String(seed)
  };
}
function causal(s, key){ return s.v55Story && s.v55Story.causal ? s.v55Story.causal[key] || null : null; }
function setCausal(s, key, label, text, source){
  if(!key) return null;
  s.v55Story = s.v55Story || {};
  s.v55Story.causal = s.v55Story.causal || {};
  const row = {key,label:label||key,text:text||'',month:s.worldMonths||1,ageMonths:s.ageMonths||0,source:source||''};
  s.v55Story.causal[key] = row;
  s.v55Story.lastCausal = key;
  try { if(window.V57Fate) V57Fate.place(s, key, row.label); } catch(_){}
  return row;
}
function originText(origin){
  if(!origin) return '';
  if(origin.profile && window.V6Origin && window.V6Origin.originText) return window.V6Origin.originText(origin);
  const seasonName = ({spring:'春',summer:'夏',autumn:'秋',winter:'冬'})[origin.season] || '春';
  return `${origin.openingText}你降生在${origin.originName}的一户${origin.familyName}。${origin.familyText}${origin.circumstanceText}这是${seasonName}季，屋外只有寻常的风声，家里人把你裹进襁褓，轮流守到天亮。`;
}
function rivalEventTarget(s, kind){
  try { return window.V58Rivals && V58Rivals.eventRival ? V58Rivals.eventRival(s, kind) : null; } catch(_){ return null; }
}
function rivalAct(s, kind, action){
  const row = rivalEventTarget(s, kind);
  if(!row || !window.V58Rivals || !V58Rivals.eventChoice){
    return { ok:false, text:'这道天骄战书已经散在风里。', gains:[] };
  }
  return V58Rivals.eventChoice(s, row.id, action);
}

const EVENTS = {
  v55_birth: {
    id:'v55_birth', title:'初到人间', tag:'幼年 · 出生', pool:false, ageMin:0, ageMax:24,
    text(s, meta){ return originText((s.v55Story||{}).origin); },
    choices:[
      {label:'抓住母亲的衣襟，听灯芯噼啪响着睡去', sub:'记住一点暖 · 历时 12 月', months:12,
        text:'你没有哭太久，手指攥住母亲衣襟的一角。灯芯轻轻爆了一声，屋里的人终于笑起来。\n\n一年过去，你学会了扶墙走路，也总爱朝那盏留到最后的灯伸手。后来你才知道，灯下等过你的人，会把这份暖记一辈子。',
        gains:['记住灯下的一点暖'], causal:{key:'kept_ember',label:'记得灯下那点暖',text:'出生那夜，你攥着母亲衣襟睡去，从此对灯下等候的人格外心软。'},
        schedule:(s)=>nextChildhood(s,'v55_birth',12)},
      {label:'被窗外雨声惊哭，父亲抱你到檐下听雨', sub:'记住雨声 · 历时 12 月', months:12,
        text:'雨点砸在瓦上，你哭了一阵，父亲把你抱到檐下，低声数着屋檐的水滴。数到第四十九滴，你竟慢慢安静下来。\n\n一年后，每逢下雨你都要趴在窗边看很久，像在等一个还没走远的人。',
        gains:['记住檐下雨声'], causal:{key:'listened_rain',label:'记得檐下雨声',text:'你出生时听了很久的雨，后来总能在别人沉默时听见没说出口的话。'},
        schedule:(s)=>nextChildhood(s,'v55_birth',12)},
      {label:'伸手去够床头那枚旧铜钱，不肯松开', sub:'抓住旧物 · 历时 12 月', months:12,
        text:'那枚铜钱被你的小手攥得发烫。母亲笑着把它系在红绳上，挂在你腕间；铜钱背面有一道极浅的星纹，夜里会泛一点冷光。\n\n一年过去，铜钱边缘已被你摸得发亮。',
        gains:['旧铜钱系上红绳'], causal:{key:'touched_coin',label:'攥住过一枚旧铜钱',text:'你出生时攥住一枚旧铜钱，家里后来总说你对旧物和旧账格外敏感。'},
        bag:{jade:1}, schedule:(s)=>nextChildhood(s,'v55_birth',12)}
    ]
  },
  v55_zhuazhou: {
    id:'v55_zhuazhou', title:'周岁抓周', tag:'幼年 · 抓周', pool:false, child:true, childWeight:40, ageMin:8, ageMax:60,
    text(s){ return `红布一掀，算盘、药杵、木剑、残书排成一排。亲戚冷笑：抓个废物出来看看？你小手一拍，四样东西同时“嗡”地一震！叮！天命抓周，全场安静！`; },
    choices:[
      {label:'抓起算盘！当场算哭他们', sub:'得：跑商机缘 + 木匣 · 失：别的先不碰 · 24 月', months:24,
        text:'你一把抓住算盘，珠子噼啪乱响。外祖当场拍桌：这孩子天生会算账！叮！市井跑商，认主！',
        gains:['结缘：市井跑商'], unlock:[{id:'market',via:'周岁抓周，抓住外祖留下的旧算盘'}], tabs:[{id:'bag',via:'抓周礼收下第一只小木匣'}],
        schedule:(s)=>nextChildhood(s,'v55_zhuazhou',24)},
      {label:'抱住药杵！一闻就会炼丹', sub:'得：丹道机缘 + 木匣 · 失：别的先不碰 · 24 月', months:24,
        text:'你抱住药杵就不撒手，还咧嘴笑。祖父愣住：这娃闻得出药性！叮！丹房炼丹，认主！',
        gains:['结缘：丹房炼丹'], unlock:[{id:'alchemy',via:'周岁抓周，抱住祖父的小药杵'}], tabs:[{id:'bag',via:'抓周礼收下第一只小木匣'}],
        schedule:(s)=>nextChildhood(s,'v55_zhuazhou',24)},
      {label:'拖起木剑！往门外冲', sub:'得：山野机缘 + 木匣 · 失：别的先不碰 · 24 月', months:24,
        text:'你拖起木剑就往门外冲，门槛都绊不住。父亲大笑：好苗子，天生要闯山外！叮！山野历练，认主！',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'周岁抓周，拖着木剑走到门口'}], tabs:[{id:'bag',via:'抓周礼收下第一只小木匣'}],
        schedule:(s)=>nextChildhood(s,'v55_zhuazhou',24)}
    ]
  },
  v55_qimeng: {
    id:'v55_qimeng', title:'开蒙识字', tag:'幼年 · 开蒙', pool:false, child:true, childWeight:32, ageMin:24, ageMax:96,
    text(s){ return `先生把木牌拍在你掌心：能引气，才准修行。你刚闭眼，木牌“叮”地亮起星纹，屋里灵气倒灌！先生手一抖：这孩子的气，压不住！`; },
    choices:[
      {label:'跟着先生念！当场引气入体', sub:'得：修行开启 + 命盘 · 失：慢慢磨 · 24 月', months:24,
        text:'你念错两次，第三次灵气轰地冲进丹田。先生瞪大眼：成了！叮！修行开启，天命命盘认主！',
        gains:['开启：修行'], unlock:[{id:'ming',via:'开蒙那年，先生教你数息观命'}], tabs:[{id:'cult',via:'开蒙那年，第一次听懂吐纳口诀'}],
        schedule:(s)=>nextChildhood(s,'v55_qimeng',24)},
      {label:'蹲下看蚂蚁！先偷学灵草', sub:'得：修行开启 + 园圃 · 失：慢慢磨 · 24 月', months:24,
        text:'你盯着蚂蚁搬药种，忽然指着墙根喊：灵草在发光！先生凑近一看，真有药苗破土。叮！灵植园圃，认主！',
        gains:['开启：修行'], unlock:[{id:'garden',via:'开蒙那年，蹲在院里看蚂蚁搬家'}], tabs:[{id:'cult',via:'开蒙那年，第一次听懂吐纳口诀'}],
        schedule:(s)=>nextChildhood(s,'v55_qimeng',24)},
      {label:'追货郎问路！我要去山外', sub:'得：修行开启 + 远行 · 失：慢慢磨 · 24 月', months:24,
        text:'你追着货郎问山外有什么，回头就把路线记牢。先生笑骂：人小，心倒野！叮！远行路引，认主！',
        gains:['开启：修行'], unlock:[{id:'travel',via:'开蒙那年，追着货郎问山外的路'}], tabs:[{id:'cult',via:'开蒙那年，第一次听懂吐纳口诀'}],
        schedule:(s)=>nextChildhood(s,'v55_qimeng',24)}
    ]
  },
  v55_first_out: {
    id:'v55_first_out', title:'第一次出门', tag:'幼年 · 出门', pool:false, child:true, childWeight:34, ageMin:48, ageMax:144,
    text(s){ return `门一推开，街上锣鼓炸响！卖灯老汉高举琉璃灯，灯里竟映出城外宝光。送镖马车轰隆碾过，车辕旗号写着镇远镖局。你脚一迈：今天，必须闯出点名堂！`; },
    choices:[
      {label:'跟爹去集市！一眼看穿缺斤少两', sub:'得：红尘人情 + 回响 · 失：先花半年 · 6 月', months:6,
        text:'你到集市就指着秤砣喊：底下有泥！摊主当场傻眼。老奶奶塞糖给你：这孩子眼毒！叮！红尘人情，认主！',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'第一次出门，在集市帮人捡回萝卜'}],
        causal:{key:'first_out_market',label:'集市里的一颗糖',text:'第一次出门那年，你在集市帮一位老奶奶捡回萝卜，第一次知道善意会被人记住。'},
        schedule:[{eventId:'v55_causal_echo',inMonths:12,key:'echo_market',meta:{causalKey:'first_out_market'}}]},
      {label:'顺溪上山！捡走发光宝贝', sub:'得：山野奇遇 + 回响 · 失：先花半年 · 6 月', months:6,
        text:'你沿溪冲到山脚，石缝里星屑一闪。你一把揣进兜里：这宝贝归我了！叮！山野奇遇，到手！',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'第一次出门，沿溪走到山脚'}],
        causal:{key:'first_out_stream',label:'溪边那块小兽石',text:'第一次出门那年，你独自沿溪走到山脚，记住水流的方向，也第一次尝到走远的滋味。'},
        schedule:[{eventId:'v55_causal_echo',inMonths:12,key:'echo_stream',meta:{causalKey:'first_out_stream'}}]},
      {label:'追渡船！问清海眼在哪', sub:'得：山河舆图 + 回响 · 失：先花半年 · 6 月', months:6,
        text:'你追着渡船问尽头，船夫被问笑了：小娃，你心比船大！叮！山河舆图，认主！',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'第一次出门，在渡口记住一条远路'}],
        causal:{key:'first_out_ferry',label:'渡口那条远路',text:'第一次出门那年，你在渡口看船走远，从此对地图和远方的路格外在意。'},
        schedule:[{eventId:'v55_causal_echo',inMonths:12,key:'echo_ferry',meta:{causalKey:'first_out_ferry'}}]}
    ]
  },
  v55_home_lamp: {
    id:'v55_home_lamp', title:'灯下家屋', tag:'幼年 · 家屋', pool:false, child:true, childWeight:24, ageMin:6, ageMax:72,
    text(s){ return `灯铺里，一盏旧灯“啪”地自己亮了！父亲削竹篾的手一顿，母亲抬头看你。灯纸上的山河图竟浮出金光。父亲把一叠灯纸拍在你面前：今天，挑一件干！`; },
    choices:[
      {label:'提笔写“春”和“安”！灯纸当场发光', sub:'得：炼器画符 · 失：慢慢练 · 24 月', months:24,
        text:'你歪歪扭扭写下两个字，灯纸“叮”地亮透整间屋。母亲惊呼：我儿写的字能点灯！叮！炼器画符，认主！',
        gains:['结缘：炼器画符'], unlock:[{id:'customCraft',via:'灯下替父亲糊灯，认得第一张灯纸'}], schedule:(s)=>nextChildhood(s,'v55_home_lamp',24)},
      {label:'捡灯芯！顺手救活快死的灵草', sub:'得：灵植园圃 · 失：慢慢练 · 24 月', months:24,
        text:'你捡完灯芯，又给窗台药苗浇了半勺水。枯叶“唰”地返青！母亲愣住：这娃会养灵草！叮！灵植园圃，认主！',
        gains:['结缘：灵植园圃'], unlock:[{id:'garden',via:'灯下帮母亲照看窗台药苗'}], schedule:(s)=>nextChildhood(s,'v55_home_lamp',24)},
      {label:'趴窗听雨！偷听墙外秘密', sub:'得：耳力觉醒 · 失：慢慢练 · 24 月', months:24,
        text:'雨声里，你听见墙外有人压低嗓子说宝贝。你眯起眼：这事，我记下了。叮！耳力觉醒！',
        gains:['平缓无事的一夜'], causal:{key:'counted_rain',label:'窗边听过的雨',text:'幼年时，你常趴在窗边听雨，没有人催你说话。'}, schedule:(s)=>nextChildhood(s,'v55_home_lamp',24)}
    ]
  },
  v55_neighbor_kid: {
    id:'v55_neighbor_kid', title:'巷口玩伴', tag:'幼年 · 玩伴', pool:false, child:true, childWeight:24, ageMin:6, ageMax:96,
    text(s){ return `巷口，一个破袖小子正分麦芽糖。糖纸被风卷到你脚边，他抬头一笑，眼里亮得像刀：我叫阿满，将来要当镖师，走遍九域！你把糖一推：行，今天先收你当小弟！`; },
    choices:[
      {label:'分糖给他！当场收个小弟', sub:'得：红尘人情 · 失：慢慢相处 · 24 月', months:24,
        text:'你把糖掰成四份，阿满瞪大眼：你这人，够意思！叮！第一个小弟，到手！',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'巷口分糖，记住第一个玩伴的名字'}], schedule:(s)=>nextChildhood(s,'v55_neighbor_kid',24)},
      {label:'翻墙！看看后面藏着什么宝', sub:'得：山野奇遇 · 失：裤脚沾土 · 24 月', months:24,
        text:'你翻上矮墙，草里露出一截刻古字的断碑。阿满托你一把：这宝贝，算咱俩的！叮！山野奇遇，到手！',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'跟着巷口玩伴翻墙，第一次走进后山'}], schedule:(s)=>nextChildhood(s,'v55_neighbor_kid',24)},
      {label:'不跟！先看他能跑多远', sub:'得：心性 +1 · 失：慢慢相处 · 24 月', months:24,
        text:'你站在原地没动。阿满跑远又折回来冲你挥手：你这人，沉得住气！叮！心性 +1。',
        gains:['平缓无事的一月'], causal:{key:'watched_from_wall',label:'站在墙根的那半步',text:'幼年时，你看着玩伴跑远，没有立刻追上去。'}, schedule:(s)=>nextChildhood(s,'v55_neighbor_kid',24)}
    ]
  },
  v55_herb_garden: {
    id:'v55_herb_garden', title:'院角药圃', tag:'幼年 · 药圃', pool:false, child:true, childWeight:22, ageMin:18, ageMax:108,
    text(s){ return `院角药圃突然“嗡”地一震！一株紫叶草自己抖落露水，叶脉银光乱窜。祖父手里的草掉了：灵药认主？今天不认药，只准你挑一件干！`; },
    choices:[
      {label:'徒手拔草！把三畦药苗全救活', sub:'得：灵植园圃 · 失：慢慢照看 · 24 月', months:24,
        text:'你一把拽净杂草，三畦药苗“唰”地挺直。祖父瞪眼：这娃手上有灵！叮！灵植园圃，认主！',
        gains:['结缘：灵植园圃'], unlock:[{id:'garden',via:'院角药圃，替祖父拔第一把草'}], schedule:(s)=>nextChildhood(s,'v55_herb_garden',24)},
      {label:'偷尝红果！苦得吐舌也不松口', sub:'得：丹道药性 · 失：慢慢认药 · 24 月', months:24,
        text:'你咬一口红果，苦得脸都皱了，却硬咽下去。祖父大笑：够狠！这药性你记住了！叮！丹道药性，到手！',
        gains:['结缘：丹房炼丹'], unlock:[{id:'alchemy',via:'院角药圃，尝出第一味药性'}], schedule:(s)=>nextChildhood(s,'v55_herb_garden',24)},
      {label:'蹲着看蚂蚁！看出它们搬的是宝', sub:'得：灵植机缘 · 失：慢慢照看 · 24 月', months:24,
        text:'蚂蚁抬着的不是草籽，是一粒发光药种！你伸手一接：叮！灵植机缘，到手！',
        gains:['平缓无事的一月'], schedule:(s)=>nextChildhood(s,'v55_herb_garden',24)}
    ]
  },
  v55_lantern_walk: {
    id:'v55_lantern_walk', title:'灯会走散', tag:'幼年 · 灯会', pool:false, child:true,
    childWeight(s){ const o=(s.v55Story||{}).origin||{}; return (o.familyId==='lantern'||o.circumstanceId==='festival'||o.openingId==='fire'||o.familyId==='storyteller') ? 34 : 8; },
    ageMin:12, ageMax:66, seasons:['autumn','winter'],
    text(s){ return `灯会人潮一挤，兔子灯晃得眼花，大人的衣角没了！百盏花灯连成光河，锣鼓震得耳朵发麻。你攥紧小拳头：慌什么？今天自己杀出去！`; },
    choices:[
      {label:'抓住摊主！三句话问清回家路', sub:'得：红尘人情 · 失：慢慢找路 · 18 月', months:18,
        text:'你抓住摊主衣角，指东问西，三句话就问清回巷路线。摊主竖起大拇指：这娃，脑子真快！叮！红尘人情，认主！',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'灯会走散，抓住摊主衣角问回原路'}],
        causal:{key:'lantern_ask',label:'灯会问过的路',text:'幼年灯会走散那夜，你抓住摊主的衣角问清了回巷的路。',echo:16}, schedule:(s)=>nextChildhood(s,'v55_lantern_walk',18)},
      {label:'站原地数灯！等到大人回来', sub:'得：心性 +1 · 失：慢慢等 · 18 月', months:18,
        text:'你蹲在石阶上数灯，数到第三十七盏，大人终于冲来。你没哭，只抬手：我就知道你会回来。叮！心性 +1。',
        gains:['平缓无事的一夜'], causal:{key:'lantern_wait',label:'数过三十七盏灯',text:'幼年灯会走散，你没有乱跑，蹲在原地数到第三十七盏灯。',echo:20},
        schedule:(s)=>nextChildhood(s,'v55_lantern_walk',18)},
      {label:'追最亮的灯！一路冲出镇', sub:'得：山野历练 · 失：慢慢找路 · 18 月', months:18,
        text:'你追着最亮的灯冲到镇边，把出镇官道记了个死。大人找到你时，你咧嘴一笑：这条路，我认下了！叮！山野历练，到手！',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'灯会走散，追着灯影走到镇子边缘'}], schedule:(s)=>nextChildhood(s,'v55_lantern_walk',18)}
    ]
  },
  v55_sick_night: {
    id:'v55_sick_night', title:'幼年病夜', tag:'幼年 · 病夜', pool:false, child:true, childWeight:14,
    ageMin:6, ageMax:84, omens:['plague','snow','drought'],
    text(s){ return `半夜高烧，窗外风声像鬼叫。郎中刚进门，药箱铜扣“叮”地一亮：丹鼎阁炉纹！他盯着你：这娃的脉，不一般。药还没煎，你先撑住！`; },
    choices:[
      {label:'一口闷苦药！当场记下药性', sub:'得：丹道药性 · 失：慢慢养病 · 18 月', months:18,
        text:'你捏着鼻子一口闷完，苦得直翻白眼，却指着药渣一样样报出名字。郎中惊了：这记性，天生学药！叮！丹房炼丹，认主！',
        gains:['结缘：丹房炼丹'], unlock:[{id:'alchemy',via:'幼年病夜，喝完药认下第一味药'}], schedule:(s)=>nextChildhood(s,'v55_sick_night',18)},
      {label:'趴爹背上！连夜冲去看郎中', sub:'得：山河舆图 · 失：慢慢养病 · 18 月', months:18,
        text:'父亲背着你冲进夜路，远处城楼灯火一闪。你死死记住方向：山外还有城！叮！山河舆图，到手！',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'幼年病夜，父亲背你走过镇外的夜路'}], schedule:(s)=>nextChildhood(s,'v55_sick_night',18)},
      {label:'咬住被角！一声不哭', sub:'得：心性 +1 · 失：慢慢养病 · 18 月', months:18,
        text:'你咬住被角硬扛到天亮，烧退了，手心全是汗。母亲红着眼：这孩子，骨头真硬！叮！心性 +1。',
        gains:['平缓无事的一月'], causal:{key:'fever_night',label:'没哭出声的病夜',text:'幼年那场病夜，你咬着被角没有哭出声，从此对疼多了一分忍耐。',echo:24},
        schedule:(s)=>nextChildhood(s,'v55_sick_night',18)}
    ]
  },
  v55_elder_tale: {
    id:'v55_elder_tale', title:'村口讲古', tag:'幼年 · 讲古', pool:false, child:true, childWeight:14, ageMin:18, ageMax:90,
    text(s){ return `老槐树下，说书人醒木一拍：古剑冢断剑争主，归墟海眼吞船无数！满场倒吸凉气。老人忽然盯住你：小家伙，你信哪个？你一抬下巴：我全都要！`; },
    choices:[
      {label:'我信古剑冢！断剑都归我', sub:'得：古剑冢线索 · 失：慢慢找路 · 18 月', months:18,
        text:'老人大笑，在地上划出方位：月圆往北，听见剑鸣就是你的机缘！叮！古剑冢线索，到手！',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'村口讲古，记住古剑冢的断剑'}],
        causal:{key:'heard_sword_tomb',label:'听过古剑冢的传说',text:'幼年在村口听老人讲古剑冢，万柄断剑在月下齐鸣。',echo:30}, schedule:(s)=>nextChildhood(s,'v55_elder_tale',18)},
      {label:'我信归墟！海那边我也去', sub:'得：归墟远路 · 失：慢慢找路 · 18 月', months:18,
        text:'老人摸出一枚海贝拍在你掌心：敢想海眼的人，不多。叮！归墟远路，认主！',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'村口讲古，记住归墟海眼的远路'}], schedule:(s)=>nextChildhood(s,'v55_elder_tale',18)},
      {label:'后来呢？故事里的人赢没赢', sub:'得：心性 +1 · 失：慢慢听 · 18 月', months:18,
        text:'老人笑得胡子直抖：后来？后来就看谁敢接着往下写！你点头：那我来写。叮！心性 +1。',
        gains:['平缓无事的一月'], causal:{key:'asked_story_end',label:'问过故事里的后来',text:'幼年在村口问老人，故事里的人后来怎么样了。',echo:28},
        schedule:(s)=>nextChildhood(s,'v55_elder_tale',18)}
    ]
  },
  v55_causal_echo: {
    id:'v55_causal_echo', title:'旧事有了回音', tag:'回响 · 幼年', pool:false, repeatable:true, ageMin:12, ageMax:900,
    when(s, meta){ return !!(meta && meta.causalKey && causal(s, meta.causalKey)); },
    text(s, meta){
      const c = causal(s, meta && meta.causalKey) || {label:'旧事',text:''};
      return `${c.text}\n\n你已长高了一截。这日黄昏，有人在门外唤住你，把当年那桩小事一字一句说了出来。${c.label}，这段旧账今日忽然有了回音。对方说，眼下正有一件难处，思来想去，只信得过你。`;
    },
    choices:[
      {label:'把当年的事说清楚，再帮这一次', sub:'旧因结果 · 结缘人情', months:2,
        text:'你没有把旧事说得多重，只认真把眼前的忙帮完。对方听完愣了一下，随即笑了：“原来是你。”\n\n这段旧事没有变成负担，反而成了你与人相处的第一条经验。',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'旧事回响，第一次被人认出当年的善意'}], npc:{key:'zhou',delta:5},
        schedule:(s,meta)=>[{eventId:'v55_old_acquaintance',inMonths:12,key:'acq:'+(meta&&meta.causalKey||'echo'),meta:{causalKey:meta&&meta.causalKey||''}}]},
      {label:'先问清缘由，再决定帮不帮', sub:'谨慎回应 · 留下判断', months:2,
        text:'你听完来龙去脉，才伸手相助。对方没有怪你多问，反倒把其中关节讲得清清楚楚。\n\n你记住了：心软不等于糊涂。',
        gains:['道心更稳'], causal:{key:'asked_first',label:'先问清再伸手',text:'旧事回响时，你先问清缘由再相助，从此更懂得分寸。'}}
    ]
  },
  v55_market_day: {
    id:'v55_market_day', title:'集市里的一杆秤', tag:'人间 · 市井', pool:true, ageMin:72, ageMax:900,
    when(s){ return tabUnlocked(s,'renjian'); },
    weight(s){ let w = 10; if(D.isUnlocked('market',s)) w += 10; if(window.V54World && window.V54World.seasonOf(s).id === 'autumn') w += 4; return w; },
    text(s){ const loc = (V3.getLoc(s.currentLoc)||{}).name || '城里'; return `${loc}的早市刚开，一位卖药的老汉正和收账的伙计争一杆秤。围观的人越来越多，却没人肯先开口。你走过摊前，恰好看见秤砣底下粘着一小块湿泥，泥里嵌着半枚星纹钱。老汉的袖子磨得发白，伙计腰间的算盘却敲得飞快。`; },
    choices:[
      {label:'把秤砣上的湿泥指给众人看', sub:'讲清道理 · 得人情', months:1,
        text:'你把湿泥轻轻刮下来放在掌心，半枚星纹钱在日头下亮了一下。老汉怔了怔，随即重新称了一遍，笑着向伙计赔礼。围观的人散了，早市又响起吆喝。\n\n老汉硬塞给你一包草药，说以后路过摊前不必客气。',
        gains:['结识一位卖药老汉'], npc:{key:'zhou',delta:4}, bag:{herb:2}},
      {label:'不掺和争执，只把地上的秤砣捡起来放回摊上', sub:'安静做事 · 不结怨', months:1,
        text:'你弯腰捡起秤砣，放回秤盘边。争执的两个人同时住了口，各自退了一步。\n\n没有人知道你是谁，但早市很快恢复了原来的声音。', gains:['心境平和']}
    ]
  },
  v55_rain_guest: {
    id:'v55_rain_guest', title:'雨夜借檐', tag:'人间 · 来客', pool:true, ageMin:72, ageMax:900,
    when(s){ return !!(D.isUnlocked('explore',s) || D.isUnlocked('abode',s)); },
    weight(s){ let w = 9; if(window.V54World){ const se = window.V54World.seasonOf(s).id; if(se === 'spring' || se === 'summer') w += 4; } return w; },
    text(s){ const n = (s.npcs||[]).find(x=>x.alive && (x.storyKey==='zhou' || x.storyKey==='lin')) || null; return `雨来得急，一位赶路人站在檐下拧衣袖，斗笠压得很低，露出的半张脸被雨水冲得发白。${n?`你认出那是${n.name}。`:'你从没见过这张脸。'}他怀里紧紧抱着一只上了锁的木匣，匣缝里透出一点微光。门内正好有一盏灯，檐下却只容得下一个人。远处雷声滚过屋脊。`; },
    choices:[
      {label:'让出半边屋檐，再递一碗热水', sub:'留客一宿 · 好感', months:1,
        text:'热水递过去时，对方的手已经冻得发红。你们没有说太多话，只听着雨从瓦上落到石阶。\n\n雨停后，对方郑重道了谢，把木匣往怀里紧了紧，说日后若再见，一定还这一碗热水。',
        gains:['结下一段善缘'], npc:{key:'zhou',delta:6}, causal:{key:'shared_eaves',label:'雨夜让出的半边屋檐',text:'你在雨夜给陌生人让出半边屋檐，后来这段善意又回到了你身边。'}},
      {label:'把门关好，只在门内留一盏灯', sub:'各自安稳 · 不打扰', months:1,
        text:'灯留在门内，雨声留在门外。第二天清早，檐下已经空了，只在石阶上留下几枚湿脚印。\n\n你推门时，天正好放晴。', gains:['一夜安稳']}
    ]
  },
  v55_old_letter: {
    id:'v55_old_letter', title:'箱底旧信', tag:'人间 · 旧物', pool:true, ageMin:72, ageMax:900,
    when(s){ return !!(causal(s,'kept_ember') || causal(s,'listened_rain') || causal(s,'touched_coin')); },
    weight(s){ return 12; },
    text(s){
      const c = causal(s,'kept_ember') || causal(s,'listened_rain') || causal(s,'touched_coin');
      return `${c.text}\n\n家里翻出一只旧箱，箱底压着一封没有寄出的信。信封上的字被潮气晕开，只认得出一个姓；火漆印里却藏着一枚极小的星门纹。箱子的钥匙，一直系在你小时候戴过的那根红绳上。`;
    },
    choices:[
      {label:'把信读完，再按信里的地址去问一问', sub:'替旧人走一趟 · 结缘远行', months:3,
        text:'信里没有惊天秘密，只记着一个人多年未说出口的挂念，和一句“若你见到星门，替我看一眼”。你按地址找到那户人家，把信交到一双发抖的手里。\n\n回来的路上，你第一次明白，有些旧物不是用来换钱的。',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'旧信归人，第一次按地址走出远门'}]},
      {label:'把信重新收好，等家里长辈回来再问', sub:'尊重旧事 · 不擅自打开', months:1,
        text:'你把信放回箱底，没有追问。晚饭时，长辈看见你腕上的红绳，沉默了一会儿，才说那是很多年前留下的。\n\n有些事不必一次问完。', gains:['家人更信任你']}
    ]
  },
  v55_friend_call: {
    id:'v55_friend_call', title:'故人托人带话', tag:'人间 · 故人', pool:true, ageMin:96, ageMax:1200,
    when(s){ return (s.npcs||[]).some(n=>n && n.alive && n.met && (n.favor||0) >= 20); },
    weight(s){ return 14; },
    text(s){ const n = (s.npcs||[]).find(n=>n && n.alive && n.met && (n.favor||0) >= 20) || {name:'一位故人'}; return `${n.name}托人带来一句话：近日要出一趟远门，若你愿意，可在城门口见一面。来人说，这趟路不好走，${n.name}却执意要去，说有些事再拖就来不及了。你们曾有过一段同行或相助的经历，${n.name}没有忘记。`; },
    choices:[
      {label:'去城门口送一程', sub:'故人相送 · 好感', months:2,
        text(s){ const n = (s.npcs||[]).find(n=>n && n.alive && n.met && (n.favor||0) >= 20) || {name:'那位故人'}; return `你在城门口见到${n.name}。对方没有多说客套，只把路上要用的干粮分了你一半，又把最近的见闻讲给你听。城楼上的旗被风吹得猎猎作响。\n\n分别时，你们都没有回头。`; }, gains:['故人情谊更深'], npc:{key:'zhou',delta:8}},
      {label:'托来人带一句“路上保重”，自己留在原处', sub:'各自前行 · 不误己事', months:1,
        text:'来人把话原样带到，临走前回头看了你一眼。你没有追出去，只把手里的事做完。\n\n夜里风从窗缝进来，你忽然想起那位故人的口音。', gains:['守住自己的节奏']}
    ]
  },
  v55_season_festival: {
    id:'v55_season_festival', title:'四时小集', tag:'人间 · 四时', pool:true, ageMin:60, ageMax:1200,
    when(){ return true; }, weight(s){
      let w = 8;
      if(window.V54World){ const om = window.V54World.omenFor(s).id; if(om === 'bumper' || om === 'spiritTide') w += 5; if(om === 'plague' || om === 'snow') w -= 2; }
      return Math.max(2,w);
    },
    text(s){
      let se = '春', om = '风调雨顺';
      try { if(window.V54World){ se = window.V54World.seasonOf(s).name; om = window.V54World.omenFor(s).name; } } catch(_){}
      return `${se}日的小集比往常热闹，卖种子的、修农具的、替人写家书的都来了。${om}之年，人人脸上都带着一点盼头。集尾还有个从外州来的货郎，摊上摆着几枚刻着星纹的旧铜片。你正好有空，手里也攥着几枚铜钱。`;
    },
    choices:[
      {label:'买一包种子，回去试着种下', sub:'结缘灵田 · 等一场收成', months:2,
        text:'你把种子包好，回家后翻出一小块向阳的土。土很硬，你挖了很久，才把第一粒种子放进去。\n\n你不知道它会不会发芽，但每天路过都会看一眼。',
        gains:['结缘：灵田四时'], unlock:[{id:'farm',via:'四时小集买下一包种子，亲手翻土'}], bag:{herb:2}},
      {label:'什么也不买，只沿着小集走一圈', sub:'看人间烟火 · 平缓无事', months:1,
        text:'你从集市这头走到那头，听了三句闲话，闻了两次新蒸的饼香。回家时两手空空，心里却不觉得空。\n\n有些月份本就该这样慢慢过去。', gains:['平缓无事的一月']}
    ]
  },
  v55_omen_forecast: {
    id:'v55_omen_forecast', title:'天时预告', tag:'人间 · 天时', pool:true, ageMin:72, ageMax:1200, weight:11,
    when(s){ return tabUnlocked(s,'renjian'); },
    text(s){
      let next = '风调雨顺';
      try { if(window.V54World){ const f = V54World.forecast3(s); const row = f[1] || f[0]; next = row && row.omen ? row.omen.name : next; } } catch(_){}
      return `老农抬头看了看天色，又翻了翻历书：“下一季怕是要走「${next}」的运数。”镇上的人半信半疑，各自打起了算盘：有人连夜修仓，有人往药铺跑，也有人只当是一句闲话。你恰好在场，手边也有一点余钱和余力。`;
    },
    choices:[
      {label:'按预告提前囤下药材与粮食', sub:'结缘市井 · 未雨绸缪', months:1,
        text:'你把该买的都买了。等到下一季天色果然变了，别人手忙脚乱时，你家里还有余粮。',
        gains:['结缘：市井跑商'], unlock:[{id:'market',via:'天时预告，按季候提前囤下货物'}], bag:{herb:2}, stones:20},
      {label:'把消息挨家挨户告诉邻里', sub:'结缘人情 · 提醒众人', months:1,
        text:'有人谢你，也有人笑你多事。可等天色真的变了，那些笑过的人还是先来敲了你家的门。',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'天时预告，把季候消息告诉了邻里'}], npc:{key:'zhou',delta:4}},
      {label:'只把历书上的话记在心里', sub:'平缓无事 · 静观天时', months:1,
        text:'你把那一页历书折了个角，没有多说。天时自有它的走法，你只管看清。', gains:['心境平和']}
    ]
  },
  v55_plague_herb: {
    id:'v55_plague_herb', title:'疫病求药', tag:'人间 · 疫病', pool:true, ageMin:72, ageMax:1200, omens:['plague'], weight:20,
    when(s){ return tabUnlocked(s,'renjian') || D.isUnlocked('alchemy',s) || D.isUnlocked('people',s); },
    text(s){ return `疫气漫进了城，药铺门口排起长队，赤血芝的价钱一日三涨。巷口有人抱着孩子蹲在墙根，手里只剩半袋碎灵石，孩子咳得肩膀一耸一耸。城门口贴了丹鼎阁的告示，说凡能辨认药性者，皆可入铺帮工。你恰好认得几味药，也恰好还有力气跑一趟。`; },
    choices:[
      {label:'去药铺帮工，替人分拣药材', sub:'结缘丹道 · 识得药性', months:2,
        text:'你在药铺里站了整整两个月，从认药、称药到看火候，手上添了细小的烫痕，也记住了每一味药的脾气。',
        gains:['结缘：丹房炼丹'], unlock:[{id:'alchemy',via:'疫病求药，在药铺帮工分拣药材'}], bag:{healPill:2}},
      {label:'背上药箱，挨家挨户送药', sub:'结缘人情 · 留下回响', months:2,
        text:'你走过一条条巷子，把药送到一扇扇门口。有人记不住你的名字，却记住了那个背药箱的身影。',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'疫病求药，背药箱挨家挨户送药'}], npc:{key:'zhou',delta:5},
        causal:{key:'plague_runner',label:'疫年背过的药箱',text:'疫年那两个月，你背着药箱走过一条条巷子，把药送到一扇扇门口。',echo:18}},
      {label:'紧闭家门，等这一季过去', sub:'各自安稳 · 不涉险', months:1,
        text:'你把门闩插紧，每天只从窗缝里看外面的动静。疫气终会过去，你只是不想把命押在别人身上。', gains:['一夜安稳']}
    ]
  },
  v55_spirit_tide: {
    id:'v55_spirit_tide', title:'灵潮夜', tag:'人间 · 灵潮', pool:true, ageMin:72, ageMax:1200, omens:['spiritTide'], weight:20,
    text(s){ return `夜里星河低垂，灵气像潮水一样漫过山石，连枯木都抽出一线新绿。山间处处有微光浮动，虫鸣都停了，只有灵气撞在石壁上发出细碎的清响。远处山脊上，一道银蓝色的光柱直冲天穹，像有谁在云端推开了一扇门。这样的夜晚，修士若只当寻常睡过去，未免可惜。`; },
    choices:[
      {label:'趁灵潮静坐吐纳，把这一夜记进呼吸里', sub:'结缘修行 · 灵潮入体', months:1,
        text:'你静坐到天明，只觉得气息比往日顺畅了许多，连经脉里都像淌过一条微凉的河。天亮时，衣角上凝了一层薄薄的露水。',
        gains:['灵潮入体'], causal:{key:'tide_breath',label:'灵潮夜里坐过的一夜',text:'灵潮夜里，你静坐吐纳到天明，把那一夜的灵气记进了呼吸里。',echo:20}},
      {label:'叫醒邻里，一起上山收那些发光的灵草', sub:'结缘园圃 · 众人同收', months:1,
        text:'山路上很快亮起一串火把。有人采药，有人提灯，也有人只是跟着看热闹。这一夜，整座村子都记得。',
        gains:['结缘：灵植园圃'], unlock:[{id:'garden',via:'灵潮夜，叫醒邻里一同上山收灵草'}], bag:{herb:3}, npc:{key:'zhou',delta:4}},
      {label:'守着灯看一夜，什么也不做', sub:'平缓无事 · 看灵潮', months:1,
        text:'你坐在窗前看了一夜。灵潮来了又退，像一场没人讲完的故事。天亮时，你只觉得心里很静。', gains:['心境平和']}
    ]
  },
  v55_snow_guest: {
    id:'v55_snow_guest', title:'雪夜借檐', tag:'人间 · 雪夜', pool:true, ageMin:72, ageMax:1200, omens:['snow'], weight:18,
    when(s){ return tabUnlocked(s,'renjian') || D.isUnlocked('explore',s); },
    text(s){ return `大雪封了路，檐下蜷着一个人，身上落满雪，怀里还护着一只旧包袱。他抬头看你时，嘴唇已经冻得发白，包袱角却露出一截刻着梵文的铜牌。这条巷子里，只有你的门内还亮着灯。风雪把他的脚印埋了一半，像随时会把人吞掉。`; },
    choices:[
      {label:'把门打开，让他进来烤火', sub:'结缘人情 · 留下回响', months:1,
        text:'那人烤了半夜火，才把包袱打开——里面是一叠被雪水浸湿的旧信，还有半卷残破的舆图。他说等雪停了，要送到很远的地方去。',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'雪夜借檐，把冻僵的过路人让进屋里'}], npc:{key:'zhou',delta:6},
        causal:{key:'snow_guest',label:'雪夜让进门的过客',text:'大雪封路那夜，你把一个素不相识的人让进屋里烤火，他怀里护着一叠旧信。',echo:18}},
      {label:'盛一碗热汤递出去，把门掩上', sub:'各自安稳 · 一碗热汤', months:1,
        text:'热汤递出去时，那双手抖得厉害。对方没有多说什么，只深深看了你一眼，把碗捧得很紧。', gains:['心境平和'], bag:{healPill:1}},
      {label:'把门关紧，只在门内留一盏灯', sub:'平缓无事 · 一夜安稳', months:1,
        text:'灯留在门内，雪落在门外。第二天清早，檐下已经空了，只在雪上留下两行脚印。', gains:['一夜安稳']}
    ]
  },
  v55_drought_well: {
    id:'v55_drought_well', title:'旱年挖井', tag:'人间 · 旱年', pool:true, ageMin:72, ageMax:1200, omens:['drought'], weight:18,
    text(s){ return `河床裂开细纹，药田的土泛了白，挑水的人排到了日落。村口那口老井，只剩井底一点浑水，木桶放下去要等很久才听见一声闷响。老人们蹲在井边叹气，说这口井是先祖照着地脉挖的，再往下三尺，兴许还压着一条水脉。总得有人先拿起锄头。`; },
    choices:[
      {label:'带着几个人往深处再挖三尺', sub:'结缘灵田 · 亲手挖出井水', months:2,
        text:'第三天傍晚，锄头碰到了湿土。清亮的井水涌上来时，围着井口的人先是安静了一瞬，随即爆出一阵欢呼。井壁的湿泥里，还嵌着一块温润的青色石头。',
        gains:['结缘：灵田四时'], unlock:[{id:'farm',via:'旱年挖井，亲手挖出第一口井水'}], causal:{key:'dug_well',label:'旱年挖出的那口井',text:'旱年那回，你带着人往深处挖了三尺，终于挖出了井水。',echo:24}},
      {label:'挑着水桶，先去浇邻家快枯的药苗', sub:'结缘园圃 · 分水与人', months:1,
        text:'邻家的老人接过水桶，手一直在抖。那一季药苗只活了一半，可每到收成，他总要往你门口放一把新采的草。',
        gains:['结缘：灵植园圃'], unlock:[{id:'garden',via:'旱年挑水，先浇邻家快枯的药苗'}], npc:{key:'zhou',delta:4}},
      {label:'守在屋里，等天自己下雨', sub:'平缓无事 · 静待天时', months:1,
        text:'你每天抬头看天。云来了又散，雨始终没有落下来。日子还得照过。', gains:['心境平和']}
    ]
  },
  v55_caravan_road: {
    id:'v55_caravan_road', title:'商队缺个带路的', tag:'行旅 · 商道', pool:true, ageMin:72, ageMax:1200, regions:['mortal','west','beiyuan'], weight:15,
    text(s){ const loc=(V3.getLoc(s.currentLoc)||{}).name||'官道'; return `${loc}外的岔口停着一支商队，领队正对着地图发愁：前面有条近路，要穿过一片旧战场；绕远的官道多走三天，车队里却还有伤员。车辕上插着镇远镖局的旗，旗角被风扯得笔直。商队里有人认出了你，说你是本地人，想听听你的主意。`; },
    choices:[
      {label:'带他们走官道，宁可慢一点', sub:'结缘市井 · 稳妥带路', months:2,
        text:'多走了三天，但车队一个人也没少。领队结账时多给了一份干粮钱，说下次还找你。',
        gains:['结缘：市井跑商'], unlock:[{id:'market',via:'商队缺带路人，你带他们稳妥走完官道'}], stones:30},
      {label:'只送到前面的岔口，剩下的路他们自己走', sub:'结缘远行 · 记得路', months:1,
        text:'你在岔口停下，把近路的坑洼一一说清。领队抱拳道谢，塞给你一张画着周边城镇的旧舆图。',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'商队问路，你在岔口换来一张旧舆图'}]},
      {label:'不接这趟差事，继续走自己的路', sub:'平缓无事 · 各走各路', months:1,
        text:'你摆了摆手，继续往前走。身后传来车马启动的声音，很快被风吹散了。', gains:['守住自己的节奏']}
    ]
  },
  v55_sea_storm: {
    id:'v55_sea_storm', title:'风暴前的海港', tag:'行旅 · 海港', pool:true, ageMin:72, ageMax:1200, regions:['eastsea'], weight:17,
    text(s){ return `听澜港的风里带着咸腥的潮气，老船夫抬头看云：“今夜有风暴，归墟那边的水又要不安分了。”码头上的人正忙着收帆，桅杆被风压得吱呀作响，海天交界处已压下一线墨色的云墙。有人说风暴过后，滩涂上会冲上来些不该属于人间的旧东西。风暴来之前，总得有人搭把手。`; },
    choices:[
      {label:'帮船家一起收帆、把船拖进内港', sub:'结缘远行 · 出海的门路', months:2,
        text:'风暴过后，老船夫拍着你的肩说：“你这人稳当。以后想出海，报我的名字就行。”',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'风暴前的海港，帮老船夫收帆护船'}], bag:{herb:2}},
      {label:'坐在酒肆里，听人讲归墟海眼的旧事', sub:'结缘山野 · 记住归墟', months:1,
        text:'有人说海眼底下压着一座古城，也有人说那里什么也没有。你把这些话一一记下，心里有了一个想去看看的念头。',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'风暴前的海港，在酒肆听归墟旧事'}], causal:{key:'guixu_tale',label:'听过的归墟旧事',text:'风暴前的海港酒肆里，你听人讲了归墟海眼下的古城。',echo:24}},
      {label:'回屋关窗，等风暴过去', sub:'平缓无事 · 听风一夜', months:1,
        text:'风暴拍了一夜窗。你坐在灯下，听见远处的浪声像有人在推一扇很重的门。', gains:['一夜安稳']}
    ]
  },
  v55_herb_cliff: {
    id:'v55_herb_cliff', title:'崖边灵草', tag:'行旅 · 深山', pool:true, ageMin:72, ageMax:1200, regions:['qinghuang','nanjiang'], weight:15,
    text(s){ return `山道尽头是一面陡崖，崖缝里长着一株叶子泛银光的灵草，根须上还挂着露水，露珠里映着一线极淡的星芒。崖下雾气很重，看不清底，只有风从深处卷上来，带着潮湿的腥味。同行的人都说不值得冒险，可你已经认出了那株草的名字——玉髓芝，丹鼎阁悬赏百枚灵石也未必买得到。`; },
    choices:[
      {label:'系好绳索，慢慢下去把草采上来', sub:'结缘园圃 · 亲手采药', months:1,
        text:'绳子勒得手心发疼。你把灵草连根带土放进布袋，爬上来时腿还在抖，可袋子里的银光一直没有暗下去。',
        gains:['结缘：灵植园圃'], unlock:[{id:'garden',via:'崖边灵草，系绳下崖亲手采药'}], bag:{herb:4}},
      {label:'记住位置，回头带懂药的人一起来', sub:'结缘丹道 · 留下坐标', months:1,
        text:'你在崖边的石头上刻了个记号。后来有人照着这个记号，采到了这辈子第一株灵草。',
        gains:['结缘：丹房炼丹'], unlock:[{id:'alchemy',via:'崖边灵草，记住位置带人同采'}], causal:{key:'cliff_herb',label:'崖边记下的灵草',text:'你在崖边记住了那株泛银光的灵草，也记住了它生长的位置。',echo:20}},
      {label:'看一眼就回头，不值得拿命去换', sub:'平缓无事 · 知止', months:1,
        text:'你站了一会儿，转身往回走。山风从崖下吹上来，带着一点清苦的药香。', gains:['守住自己的节奏']}
    ]
  },
  v55_ice_lantern: {
    id:'v55_ice_lantern', title:'冰灯与寒渊', tag:'行旅 · 北原', pool:true, ageMin:72, ageMax:1200, regions:['beiyuan'], weight:16,
    text(s){ return `玄冰城的冬夜，家家把冰灯挂在门口，灯火透过冰层，照得整条街像一条银河。一位猎户指着北方说，寒渊底下沉睡着冰凰，每逢极光起时，冰层下会传出凤鸣。你裹紧了衣裳，呼出的白气在灯下散开，忽然觉得这北原的冷里，藏着点什么。`; },
    choices:[
      {label:'跟着猎户去城外看冰灯与雪原', sub:'结缘山野 · 记住北原', months:2,
        text:'雪原上的冰灯一直亮到天边。猎户教你辨认雪地上的脚印，也告诉你哪片冰面不能踩。',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'北原冬夜，跟着猎户去看雪原冰灯'}], npc:{key:'zhou',delta:4}},
      {label:'向老人打听寒渊冰凰的传说', sub:'结缘远行 · 记住寒渊', months:1,
        text:'老人说，见过冰凰的人都没有回来，可每年冬天，还是有人往北边走。你把寒渊的位置记在了心里。',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'北原冬夜，向老人打听寒渊冰凰的传说'}]},
      {label:'围着炉火喝完一壶热酒', sub:'平缓无事 · 围炉', months:1,
        text:'酒很烈，火很暖。窗外的雪落了一夜，你睡得比往日都沉。', gains:['一夜安稳']}
    ]
  },
  v55_buddha_riddle: {
    id:'v55_buddha_riddle', title:'小雷音的哑谜', tag:'行旅 · 西域', pool:true, ageMin:72, ageMax:1200, regions:['west'], weight:16,
    text(s){ return `小雷音寺的钟声在沙海里传得很远，金色梵文沿着寺墙一圈圈亮起又暗下。一位老僧在寺门前扫沙，见你走近，只问了一句：“风把沙吹来，又吹走，沙可曾动过心？”寺门内外人来人往，老僧偏偏只问了你。`; },
    choices:[
      {label:'答：“沙没动，是风动了。”', sub:'结缘人情 · 老僧点头', months:1,
        text:'老僧笑而不语，递给你一碗凉茶。茶里没有茶味，却让你一路上都记得那个午后。',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'小雷音寺前答出老僧的哑谜'}], npc:{key:'zhou',delta:3}},
      {label:'不答，只在寺外听了一整天经', sub:'结缘修行 · 记住梵音', months:2,
        text:'经声像潮水一样起落。你听不懂每一个字，可离开的时候，心里那些乱糟糟的念头竟安静了许多。',
        gains:['心境平和'], causal:{key:'heard_sutra',label:'小雷音寺外听过的经',text:'你在小雷音寺外听了一整天经，梵音像潮水一样起落。',echo:24}},
      {label:'合掌一礼，转身继续赶路', sub:'平缓无事 · 各走各路', months:1,
        text:'老僧继续扫沙。你走出很远再回头，寺门前的沙已经平了。', gains:['守住自己的节奏']}
    ]
  },
  v55_underworld_ferry: {
    id:'v55_underworld_ferry', title:'黄泉渡口', tag:'行旅 · 幽冥', pool:true, ageMin:72, ageMax:1200, regions:['youming'], weight:16, realmMin:1,
    text(s){ return `血河裂隙旁有一条没有名字的河，河面浮着一层幽绿的火，渡口停着一只纸船。摆渡人戴着斗笠，看不清脸：“过河的人，都得留下点什么。”两岸的芦苇都朝着河心弯，像在听谁说话。你站在渡口时，纸船自己靠了岸。`; },
    choices:[
      {label:'替摆渡人撑一程船，不要报酬', sub:'结缘远行 · 渡口旧约', months:2,
        text:'竹篙点在水面上，没有声音。摆渡人一路上都没说话，靠岸时却把一枚刻着水纹的旧铜牌塞进你手里。',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'黄泉渡口，替摆渡人撑了一程纸船'}], causal:{key:'ferry_oath',label:'替摆渡人撑过的船',text:'你在幽冥渡口替摆渡人撑了一程纸船，得了一枚水纹旧铜牌。',echo:24}},
      {label:'问摆渡人，河对岸是什么', sub:'结缘山野 · 记住对岸', months:1,
        text:'摆渡人抬了抬斗笠：“对岸什么都有，就是没有回头路。”你把这句话记了很久。',
        gains:['结缘：山野历练'], unlock:[{id:'explore',via:'幽冥渡口，问过摆渡人对岸是什么'}]},
      {label:'不上船，转身回到有灯火的地方', sub:'平缓无事 · 回到人间', months:1,
        text:'你转身往回走。身后的河水平静得像什么也没发生过。', gains:['心境平和']}
    ]
  },
  v55_star_ruin: {
    id:'v55_star_ruin', title:'星墟残碑', tag:'行旅 · 天外', pool:true, ageMin:72, ageMax:1200, regions:['tianwai','immortal'], weight:18, realmMin:3,
    text(s){ return `破碎的星辰大陆悬浮在云海之上，一块半埋的残碑立在乱石间，碑上的骨文在星辉里明明灭灭。四下没有风，碎石却绕着残碑缓缓打转，像一群不肯散去的萤火。你能感觉到，那碑上的纹路正随着你的呼吸一明一暗。`; },
    choices:[
      {label:'把碑上的骨文一笔笔拓下来', sub:'结缘宝术 · 参悟骨文', months:2,
        text:'拓到第三遍时，那些纹路忽然在你脑海里连成了一条完整的脉络。你闭眼再睁开，看见的世界已不太一样。',
        gains:['结缘：骨文宝术'], unlock:[{id:'baoshu',via:'星墟残碑，拓下第一枚骨文'}], bag:{jade:2}},
      {label:'只取一块星石，其余原样不动', sub:'结缘远行 · 星石为证', months:1,
        text:'星石很凉，握久了却微微发暖。你把它收好，回头时残碑已经隐进了星雾里。',
        gains:['结缘：山河舆图'], unlock:[{id:'travel',via:'星墟残碑，取走一块星石作为路标'}], stones:60},
      {label:'不碰残碑，绕开它继续走', sub:'平缓无事 · 不惹因果', months:1,
        text:'你绕开了那块碑。走出很远，身后仍有一点微光，像谁在看着你。', gains:['守住自己的节奏']}
    ]
  },
  v55_rival_duel: {
    id:'v55_rival_duel', title:'擂台约战', tag:'人间 · 擂台', pool:true, ageMin:96, ageMax:1200, weight:14, realmMin:1,
    when(s){ return !!rivalEventTarget(s,'duel') && (D.isUnlocked('rep',s) || D.isUnlocked('sect',s) || D.isUnlocked('ming',s) || D.isUnlocked('market',s)); },
    text(s){
      const row = rivalEventTarget(s,'duel');
      if(!row) return '城中擂台贴出一张新榜，指名要与你切磋。台下的人围了三层，榜纸被风吹得啪啪作响。';
      return `万族天骄台的铜钟连响九下，石阶两侧的火盆一路亮到云里。${row.name}站在台心，${row.move}的劲风把战旗压得猎猎作响。台下有人念出他的出身：${row.origin}；也有人低声说，此人${row.speech}。他把一封战书推到你面前：“今日不为旧怨，只问同代之中，谁先登顶。”`;
    },
    choices:[
      {label:'上台应战，把这一场打干净', sub:'结缘名望 · 一战成名', months:1,
        run(s){ return rivalAct(s,'duel','duel'); },
        unlock:[{id:'rep',via:'擂台约战，应战并赢下这一场'}]},
      {label:'不上台，只在台下看完整场比试', sub:'结缘山野 · 看招学招', months:1,
        run(s){ return rivalAct(s,'duel','watch'); },
        unlock:[{id:'explore',via:'擂台约战，在台下看完整场比试'}]},
      {label:'让人带话：今日不比，改日再说', sub:'平缓无事 · 不争一日', months:1,
        run(s){ return rivalAct(s,'duel','declineDuel'); },
        gains:['守住自己的节奏']}
    ]
  },
  v55_rival_plea: {
    id:'v55_rival_plea', title:'天骄求助', tag:'人间 · 天骄', pool:true, ageMin:144, ageMax:1200, weight:12,
    when(s){ return !!rivalEventTarget(s,'plea'); },
    text(s){
      const row = rivalEventTarget(s,'plea');
      if(!row) return '一封带着旧盟纹样的求助信送到你手里，纸角被雨水打湿。';
      return `雨脚扫过万族天骄台的青石阶，${row.name}独自坐在断旗下面，脚边摆着一只裂开的药匣。${row.origin}那边出了乱子，${row.weakness}也被人拿来做了文章；对方听见你的脚步，把匣盖推开：“这里面的东西一露，我在${row.faction}就再站不住。你替我走一趟，往后我欠你一条命。”`;
    },
    choices:[
      {label:'把药匣接过来，替对方走这一趟', sub:'结为盟友 · 历时 1 月', months:1,
        run(s){ return rivalAct(s,'plea','help'); }},
      {label:'不接药匣，先把局中的利害拆开', sub:'悟性 +1 · 历时 1 月', months:1,
        run(s){ return rivalAct(s,'plea','advise'); }},
      {label:'把匣盖按回去，今日不趟这潭水', sub:'关系转冷 · 历时 1 月', months:1,
        run(s){ return rivalAct(s,'plea','refuse'); }}
    ]
  },
  v55_rival_feud: {
    id:'v55_rival_feud', title:'旧盟生隙', tag:'人间 · 天骄', pool:true, ageMin:180, ageMax:1200, weight:9,
    when(s){ return !!rivalEventTarget(s,'feud'); },
    text(s){
      const row = rivalEventTarget(s,'feud');
      if(!row) return '旧盟信物被人放回石桌，盟约上的朱砂已经褪色。';
      return `旧盟信物被放在万族天骄台的石桌上，${row.name}按着那枚刻着${row.faction}纹样的令牌，指节发白。近来关于${row.name}的风声越来越紧，${row.weakness}也被人拿来做了文章，${row.move}的锋芒让同代许多人睡不安稳。台下人声渐起，对方抬眼看你：“今日把话说清，你我究竟是并肩，还是各走各路？”`;
    },
    choices:[
      {label:'把旧盟信物推回去，把误会当面说开', sub:'关系回暖 · 历时 1 月', months:1,
        run(s){ return rivalAct(s,'feud','reconcile'); }},
      {label:'当众割断袍角，恩义就此两清', sub:'反目成仇 · 心魔 +2', months:1,
        run(s){ return rivalAct(s,'feud','break'); }},
      {label:'约到战台，以这一战胜负定去留', sub:'同代争锋 · 历时 1 月', months:1,
        run(s){ return rivalAct(s,'feud','duel'); }}
    ]
  },
  v55_old_acquaintance: {
    id:'v55_old_acquaintance', title:'故人寻来', tag:'回响 · 故人', pool:false, repeatable:true, ageMin:24, ageMax:1200,
    when(s, meta){ return !!(meta && meta.causalKey && causal(s, meta.causalKey)); },
    text(s, meta){
      const c = causal(s, meta && meta.causalKey) || {label:'旧事',text:''};
      return `${c.text}\n\n门外有人敲了三下，报出的名字你竟还记得。当年那件小事，对方一直没忘，如今特意寻来，只为当面还你一份人情。来人衣着已与当年大不相同，身后还跟着两个捧礼的随从。`;
    },
    choices:[
      {label:'收下这份心意，与对方结一段长久的交情', sub:'结缘人情 · 故人常在', months:1,
        text:'你们在灯下坐了很久，把当年的事从头说了一遍。临走时对方说：“以后有事，捎个话就行。”',
        gains:['结缘：红尘人际'], unlock:[{id:'people',via:'故人寻来，收下当年的人情'}], npc:{key:'zhou',delta:8}, bag:{healPill:1}},
      {label:'摆手说当年只是顺手，不必放在心上', sub:'心境平和 · 不欠不念', months:1,
        text:'对方怔了怔，随即笑了：“你倒是一点没变。”临走时还是把带来的那包东西留在了门口。', gains:['心境平和'], npc:{key:'zhou',delta:3}, bag:{herb:2}}
    ]
  }
};

function ctxOf(s, age, month){
  const m = month || s.worldMonths || 1;
  let season = '', omen = '', region = '', terrain = '';
  try { if(window.V54World){ season = window.V54World.seasonOf(s, m).id; omen = window.V54World.omenFor(s, m).id; } } catch(_){}
  try { const loc = V3.getLoc(s.currentLoc) || {}; region = loc.region || ''; terrain = loc.terrain || ''; } catch(_){}
  return {season, omen, region, terrain, age: age === undefined ? (s.ageMonths || 0) : age, month: m, realm: s.realm || 0};
}
function contextOk(s, ev, ctx){
  if(ev.seasons && ev.seasons.indexOf(ctx.season) < 0) return false;
  if(ev.omens && ev.omens.indexOf(ctx.omen) < 0) return false;
  if(ev.regions && ev.regions.indexOf(ctx.region) < 0) return false;
  if(ev.terrains && ev.terrains.indexOf(ctx.terrain) < 0) return false;
  if(ev.realmMin !== undefined && ctx.realm < ev.realmMin) return false;
  if(ev.realmMax !== undefined && ctx.realm > ev.realmMax) return false;
  if(ev.requires && !ev.requires.every(id => D.isUnlocked(id, s))) return false;
  if(ev.requiresAny && !ev.requiresAny.some(id => D.isUnlocked(id, s))) return false;
  if(ev.causal && !ev.causal.every(k => causal(s, k))) return false;
  if(ev.notCausal && ev.notCausal.some(k => causal(s, k))) return false;
  return true;
}
function nextChildhood(s, fromId, months){
  const st = ensureStory(s);
  if(fromId === 'v55_first_out') return [];
  const spent = Math.max(0, Number(months) || 0);
  const ageAfter = (s.ageMonths || 0) + spent;
  const gap = rand(s, 'story') < 0.5 ? 0 : 6 + Math.floor(rand(s, 'story') * 7);
  if(ageAfter + gap >= 96) return [];
  const now = s.worldMonths || 1;
  const options = [];
  for(const id of Object.keys(EVENTS)){
    const ev = EVENTS[id];
    if(!ev || !ev.child || id === fromId || id.indexOf('v6_') === 0) continue;
    if(st.seen[id] || st.scheduled.some(x => x.eventId === id && !x.fired)) continue;
    if(ev.when && !ev.when(s, {child:true})) continue;
    const extra = Math.max(0, (ev.ageMin || 0) - ageAfter);
    const wait = spent + Math.max(gap, extra);
    const targetAge = ageAfter + wait;
    if(targetAge >= 96 || targetAge > (ev.ageMax || 999999)) continue;
    if(!contextOk(s, ev, ctxOf(s, targetAge, now + wait))) continue;
    options.push({ id, wait, weight: Math.max(1, typeof ev.childWeight === 'function' ? ev.childWeight(s) : (ev.childWeight || 10)) });
  }
  if(!options.length) return [];
  const quiet = rand(s, 'story') < 0.18;
  const picked = quiet ? null : pickWeighted(options, () => rand(s, 'story'), o => o.weight);
  if(picked) return [{ eventId: picked.id, inMonths: picked.wait, key: 'child:' + picked.id + ':' + (now + picked.wait) }];
  const firstOutFree = !st.seen.v55_first_out && !st.scheduled.some(x => x.eventId === 'v55_first_out' && !x.fired);
  if(!Object.keys(s.unlock40 || {}).length && firstOutFree && ageAfter + gap >= 48){
    const wait = spent + gap;
    const ev = EVENTS.v55_first_out;
    if(ev && contextOk(s, ev, ctxOf(s, ageAfter + gap, now + wait))){
      return [{ eventId: 'v55_first_out', inMonths: wait, key: 'child:v55_first_out:' + (now + wait) }];
    }
  }
  return [];
}

function isFreeLife(s){
  try {
    if(s && s.v10Story && typeof s.v10Story === 'object' && s.v10Story.mode) return s.v10Story.mode === 'free';
    if(s && s.__open03Mode) return s.__open03Mode === 'free';
    return false;
  } catch(_){ return false; }
}
function legacyMode(s){ return !isFreeLife(s); }
function autoQueueRow(s, row){
  if(!row) return false;
  const meta = row.meta || {};
  if(row.eventId === 'v55_birth' || meta.forced) return true;
  if(row.eventId === 'v10_story_event' && meta.v10Kind === 'butterfly') return true;
  if(row.eventId === 'v55_causal_echo' && meta.causalKey) return true;
  const v = s && s.v10Story && typeof s.v10Story === 'object' ? s.v10Story : null;
  if(v && v.mode === 'legacy'){
    if(v.saga && (v.saga.status === 'active' || v.saga.status === 'unbound')) return true;
    if(v.saga && v.saga.status === 'done' && row.eventId === 'v10_story_event') return true;
    return false;
  }
  if(v && v.mode === 'free') return false;
  if(s && s.__open03Mode === 'free') return false;
  return true;
}
function allowQueuedInFree(s, spec){
  if(!spec) return false;
  const meta = spec.meta || {};
  if(spec.eventId === 'v55_birth') return true;
  if(meta.forced) return true;
  if(spec.eventId === 'v10_story_event' && meta.v10Kind === 'butterfly') return true;
  return false;
}
function routeSchedule(s, spec){
  if(!spec || !spec.eventId || !EVENTS[spec.eventId]) return { mode:'drop', row:null };
  const v = s && s.v10Story && typeof s.v10Story === 'object' ? s.v10Story : null;
  const free = v ? v.mode === 'free' : (s && s.__open03Mode === 'free');
  const meta = spec.meta || {};
  const dropInFree = String(spec.eventId).indexOf('v6_early_') === 0 || spec.eventId === 'v7_plot_event' || spec.eventId === 'v8_bond_echo';
  if(free && !meta.forced && spec.eventId !== 'v55_birth' && !(spec.eventId === 'v10_story_event' && meta.v10Kind === 'butterfly') && !(spec.eventId === 'v55_causal_echo' && meta.causalKey) && dropInFree) return { mode:'drop', row:null };
  return autoQueueRow(s, {eventId:spec.eventId, meta:meta}) ? { mode:'queue', row:null } : { mode:'offer', row:null };
}
function offeredKeyOf(row){
  if(!row) return '';
  const meta = row.meta || {};
  if(meta.causalKey) return row.eventId + ':' + meta.causalKey;
  if(meta.v10Kind === 'saga') return 'v10saga:' + (meta.sagaId||'') + ':' + (meta.stageId||'');
  if(meta.v10Kind === 'event') return 'v10event:' + (meta.eventId||'') + ':' + (meta.v10EventId||'');
  return row.eventId + ':' + (row.id || '');
}
function deferRow(s, row, now){
  if(!row) return null;
  const st = ensureStory(s);
  const dv = s && s.v10Story && typeof s.v10Story === 'object' ? s.v10Story : null;
  const dfree = dv ? dv.mode === 'free' : (s && s.__open03Mode === 'free');
  const dmeta = row.meta || {};
  if(dfree && !dmeta.forced && (String(row.eventId).indexOf('v6_early_') === 0 || row.eventId === 'v7_plot_event' || row.eventId === 'v8_bond_echo' || row.eventId === 'v55_causal_echo' || row.eventId === 'v55_old_acquaintance')) return null;
  const ev = EVENTS[row.eventId];
  const meta = row.meta || {};
  if(ev && st.seen[seenKey(ev, meta)]) return null;
  const key = offeredKeyOf(row);
  const existing = st.offered.find(o => o && o.key === key);
  if(existing) return existing;
  const item = {
    id: row.id || key, key, eventId: row.eventId,
    atMonth: row.atMonth || now, meta: JSON.parse(JSON.stringify(meta || {})),
    createdAt: row.createdAt || now, offeredAt: now
  };
  st.offered.push(item);
  if(st.offered.length > 24) st.offered = st.offered.slice(-24);
  return item;
}
function forceOffer(s, spec){
  spec = spec || {};
  if(!spec.eventId || !EVENTS[spec.eventId]) return null;
  const st = ensureStory(s);
  const atMonth = Math.max(s.worldMonths || 1, Math.round(Number(spec.atMonth) || ((s.worldMonths||1) + Math.max(0, Number(spec.inMonths)||0))));
  const key = spec.key || (spec.eventId + '@' + atMonth);
  return deferRow(s, { id:key, eventId:spec.eventId, atMonth, meta:spec.meta || {}, createdAt:s.worldMonths || 1 }, s.worldMonths || 1);
}
function ensureStory(s){
  if(!s.v55Story || typeof s.v55Story !== 'object') s.v55Story = {};
  const st = s.v55Story;
  st.version = 1;
  if(!st.seen || typeof st.seen !== 'object') st.seen = {};
  if(!st.fired || typeof st.fired !== 'object') st.fired = {};
  if(!Array.isArray(st.scheduled)) st.scheduled = [];
  if(!Array.isArray(st.pending)) st.pending = [];
  if(!Array.isArray(st.offered)) st.offered = [];
  if(!Array.isArray(st.echoes)) st.echoes = [];
  if(!st.causal || typeof st.causal !== 'object') st.causal = {};
  if(!st.echoed || typeof st.echoed !== 'object') st.echoed = {};
  if(typeof st.seq !== 'number') st.seq = 0;
  if(!st.origin) st.origin = generateOrigin(s);
  return st;
}
function eventAvailableAt(s, ev, age, month, meta){
  if(!ev || !ev.id) return false;
  const st = ensureStory(s);
  if(st.seen[seenKey(ev, meta)]) return false;
  if(age < (ev.ageMin || 0) || age > (ev.ageMax || 999999)) return false;
  if(!contextOk(s, ev, ctxOf(s, age, month))) return false;
  if(ev.when && !ev.when(s, meta)) return false;
  return true;
}
function seenKey(ev, meta){
  return ev && ev.repeatable ? ev.id + ':' + ((meta && meta.causalKey) || '') : (ev && ev.id);
}
function eventAvailable(s, ev, meta){
  return eventAvailableAt(s, ev, s.ageMonths || 0, s.worldMonths || 1, meta);
}
function schedule(s, spec){
  spec = spec || {};
  const st = ensureStory(s);
  if(!spec.eventId || !EVENTS[spec.eventId]) return null;
  const atMonth = Math.max(s.worldMonths || 1, Math.round(Number(spec.atMonth) || ((s.worldMonths||1) + Math.max(0, Number(spec.inMonths)||0))));
  const key = spec.key || (spec.eventId + '@' + atMonth);
  const route = routeSchedule(s, spec);
  if(route.mode === 'drop') return null;
  if(route.mode === 'offer') return deferRow(s, {id:key,eventId:spec.eventId,atMonth,meta:spec.meta||{},createdAt:s.worldMonths||1}, s.worldMonths || 1);
  if(st.fired[key]) return null;
  if(st.scheduled.some(x => x.id === key && !x.fired)) return null;
  const row = {id:key,eventId:spec.eventId,atMonth,meta:spec.meta||{},createdAt:s.worldMonths||1};
  st.scheduled.push(row);
  st.scheduled.sort((a,b)=>a.atMonth-b.atMonth || String(a.id).localeCompare(String(b.id)));
  return row;
}
function chooseFutureEvent(s, atAge, atMonth){
  const st = ensureStory(s);
  const age = atAge === undefined ? (s.ageMonths || 0) : atAge;
  const month = atMonth === undefined ? (s.worldMonths || 1) : atMonth;
  const pool = Object.keys(EVENTS).map(k=>EVENTS[k]).filter(ev => ev.pool && eventAvailableAt(s,ev,age,month));
  if(!pool.length) return null;
  return pickWeighted(pool, function(){ return rand(s,'story'); }, ev => {
    let w = typeof ev.weight === 'function' ? ev.weight(s) : (ev.weight || 8);
    const season = window.V54World ? window.V54World.seasonOf(s, month).id : '';
    if(ev.id === 'v55_rain_guest' && (season === 'spring' || season === 'summer')) w += 3;
    if(ev.id === 'v55_season_festival') w += 2;
    return Math.max(1,w);
  });
}
function ensureFuture(s, delay){
  const st = ensureStory(s);
  if(isFreeLife(s)) return null;
  if(s && s.v10Story && s.v10Story.mode === 'legacy' && s.v10Story.saga && s.v10Story.saga.status === 'paused') return null;
  if((s.ageMonths||0) < 72){
    if(st.scheduled.some(x => !x.fired) || st.pending.length) return null;
    const rows = nextChildhood(s, '', 0);
    return rows && rows.length ? schedule(s, rows[0]) : null;
  }
  if(st.scheduled.some(x => !x.fired)) return null;
  if(st.pending.length) return null;
  const wait = delay || (3 + Math.floor(rand(s,'story') * 5));
  const atMonth = (s.worldMonths||1) + wait;
  const ev = chooseFutureEvent(s, (s.ageMonths||0) + wait, atMonth);
  if(!ev) return null;
  return schedule(s,{eventId:ev.id,atMonth,key:ev.id + '@' + atMonth,meta:{}});
}
function tick(s, month, ctx){
  const st = ensureStory(s);
  const now = Math.max(1, Math.round(Number(month) || s.worldMonths || 1));
  const freeLifeTick = isFreeLife(s);
  if(freeLifeTick && st.pending.length){
    st.pending = st.pending.filter(id => {
      const row = st.scheduled.find(x => x.id === id);
      return !!(row && allowQueuedInFree(s, row));
    });
  }
  try { if(window.V57Saga){ V57Saga.ensure(s); V57Saga.arm(s, now); } } catch(_){}
  const due = st.scheduled.filter(x => !x.fired && x.atMonth <= now).sort((a,b)=>a.atMonth-b.atMonth || String(a.id).localeCompare(String(b.id)));
  for(const row of due){
    const ev = EVENTS[row.eventId];
    const queuedOk = freeLifeTick ? allowQueuedInFree(s, row) : autoQueueRow(s, row);
    if(!queuedOk){
      row.fired = now;
      st.fired[row.id] = now;
      if(ev && eventAvailable(s, ev, row.meta)) deferRow(s, row, now);
      st.echoes.unshift({id:row.id,eventId:row.eventId,month:now,status:'offered',title:ev?ev.title:'旧事'});
      continue;
    }
    row.fired = now;
    st.fired[row.id] = now;
    if(!ev || !eventAvailable(s,ev,row.meta)){
      st.echoes.unshift({id:row.id,eventId:row.eventId,month:now,status:'skipped',title:ev?ev.title:'未成之事'});
      continue;
    }
    try {
      if(window.V57Fate && (ev.id === 'v55_causal_echo' || ev.id === 'v55_old_acquaintance') && row.meta && row.meta.causalKey){
        V57Fate.light(s, row.meta.causalKey, now);
      }
    } catch(_){}
    if(st.pending.indexOf(row.id) < 0) st.pending.push(row.id);
    st.echoes.unshift({id:row.id,eventId:row.eventId,month:now,status:'due',title:ev.title});
    if(ctx) addEvent(ctx,'story','命途排期：' + ev.title,{eventId:ev.id});
  }
  if(st.echoes.length > 120) st.echoes.length = 120;
  if(st.scheduled.filter(x=>!x.fired).length > 24) st.scheduled = st.scheduled.filter(x=>!x.fired).slice(0,24);
  ensureFuture(s);
  return due.length;
}
function nextScene(s){
  const st = ensureStory(s);
  while(st.pending.length){
    const sid = st.pending.shift();
    const row = st.scheduled.find(x => x.id === sid);
    if(!row) continue;
    const ev = EVENTS[row.eventId];
    if(!ev || st.seen[seenKey(ev, row.meta)]) continue;
    st.seq = (st.seq || 0) + 1;
    const id = 'v55_' + ev.id + '_' + st.seq;
    const meta = {kind:'v55Story', id, eventId:ev.id, scheduleId:row.id, causalKey:(row.meta||{}).causalKey || ''};
    const sc = buildScene(meta);
    D.materializeGeneralScene(sc);
    return id;
  }
  return null;
}
function waitNext(s){
  const st = ensureStory(s);
  if(isFreeLife(s)) return 0;
  if(s && s.v10Story && s.v10Story.mode === 'legacy' && s.v10Story.saga && s.v10Story.saga.status === 'paused') return 0;
  let total = 0;
  for(let guard = 0; guard < 24 && !st.pending.length && !s.mortalDead && (s.ageMonths||0) < 72; guard++){
    const now = s.worldMonths || 1;
    const next = st.scheduled.filter(x => !x.fired).sort((a,b)=>a.atMonth-b.atMonth || String(a.id).localeCompare(String(b.id)))[0];
    if(next && next.atMonth <= now){ tick(s, now); continue; }
    const delta = next ? Math.min(24, Math.max(1, next.atMonth - now)) : 3;
    const out = typeof V3.advanceWorldTime === 'function'
      ? V3.advanceWorldTime(delta, '岁月流转', {deferSave:true, checkLifespan:false})
      : advance(s, delta, '岁月流转');
    const got = Number(out && out.elapsedMonths) || 0;
    total += got;
    if(!got) break;
  }
  return total;
}
function resolveChoice(s, eventId, idx, meta){
  const ev = EVENTS[eventId];
  if(!ev) return {text:'这段旧事已经散在风里。',gains:[]};
  const choice = (ev.choices||[])[idx];
  if(!choice) return {text:'此刻没有这条岔路。',gains:[]};
  const st = ensureStory(s);
  const gains = [];
  let dynamic = null;
  if(typeof choice.run === 'function'){
    try { dynamic = choice.run(s, meta); } catch(_){ dynamic = null; }
  }
  if(dynamic && Array.isArray(dynamic.gains)){
    for(const g of dynamic.gains) if(g && gains.indexOf(g) < 0) gains.push(g);
  }
  if(choice.unlock){
    for(const u of choice.unlock){
      if(D.unlockFeature(u.id, u.via)) gains.push('结缘：' + ((D.FEATURE_DEFS.find(f=>f.id===u.id)||{}).name || u.id));
    }
  }
  if(choice.tabs){
    for(const t of choice.tabs){
      if(unlockTab(s,t.id,t.via)) gains.push('开启：' + ({cult:'修行',renjian:'人间',bag:'行囊'})[t.id]);
    }
  }
  if(choice.causal){
    setCausal(s,choice.causal.key,choice.causal.label,choice.causal.text,eventId);
    if(choice.causal.label) gains.push('因果：' + choice.causal.label);
    if(choice.causal.echo && !st.echoed[choice.causal.key]){
      const wait = Math.max(6, Number(choice.causal.echo) || 16);
      const row = schedule(s,{eventId:'v55_causal_echo',inMonths:wait,key:'echo:' + choice.causal.key,meta:{causalKey:choice.causal.key}});
      if(row){ st.echoed[choice.causal.key] = s.worldMonths || 1; gains.push('排期：旧事有了回音'); }
    }
  }
  if(choice.npc && choice.npc.key){
    try {
      const n = D.ensureStoryNpc(choice.npc.key);
      const before = n.favor || 0;
      n.favor = clamp(before + (Number(choice.npc.delta)||0), -100, 100);
      if(n.favor !== before) gains.push(n.name + '好感 ' + (n.favor>before?'+':'') + (n.favor-before));
    } catch(_){}
  }
  if(choice.rumor){
    try {
      const r = V3.generateRumor(s,{rng:()=>rand(s,'story'),source:choice.rumor.source||'命途传闻',title:choice.rumor.title,kind:choice.rumor.kind,lifespan:choice.rumor.lifespan||24,credibility:'多方印证'});
      gains.push('传闻：' + r.title);
    } catch(_){}
  }
  if(choice.stones){
    try { if(choice.stones>0) earnStones(choice.stones); else s.stones=Math.max(0,(s.stones||0)+choice.stones); } catch(_){}
    gains.push('灵石 ' + (choice.stones>0?'+':'') + choice.stones);
  }
  if(choice.bag){
    for(const k of Object.keys(choice.bag)){
      try { bagAdd(k, choice.bag[k]); } catch(_){ s.bag = s.bag||{}; s.bag[k]=(s.bag[k]||0)+choice.bag[k]; }
    }
  }
  const hasSchedule = typeof choice.schedule === 'function';
  const rows = hasSchedule ? choice.schedule(s,meta) : (choice.schedule || []);
  for(const row of rows){
    schedule(s,row);
    if(row.eventId && EVENTS[row.eventId]) gains.push('排期：' + EVENTS[row.eventId].title);
  }
  st.seen[seenKey(ev, meta)] = s.worldMonths || 1;
  st.lastEvent = eventId;
  let text = dynamic && typeof dynamic === 'object' && dynamic.text
    ? String(dynamic.text)
    : (typeof choice.text === 'function' ? choice.text(s,meta) : String(choice.text || ''));
  if(Array.isArray(choice.gains)) for(const g of choice.gains) if(gains.indexOf(g)<0) gains.push(g);
  try {
    if(window.V57Saga && typeof V57Saga.resolve === 'function'){
      const extra = V57Saga.resolve(s, eventId, idx, meta);
      if(extra){
        if(extra.text) text = text ? (text + '\n\n' + extra.text) : extra.text;
        if(Array.isArray(extra.gains)) for(const g of extra.gains) if(gains.indexOf(g) < 0) gains.push(g);
      }
    }
  } catch(_){}
  if(!hasSchedule) ensureFuture(s);
  return {text, gains};
}
function buildScene(meta){
  const s = state;
  const ev = EVENTS[meta && meta.eventId];
  if(!ev) return {id:meta.id,title:'旧事已远',tag:'命途回响',text:'这一页已经翻过去了。',choices:[{label:'继续向前',months:0,run(){return {text:'你收起旧事，继续走路。',gains:[]};},next:null}]};
  if(window.V6Origin && ev.id === 'v55_birth'){
    const v6Birth = window.V6Origin.buildBirthScene(s, meta);
    if(v6Birth) return v6Birth;
  }
  if(window.V6Narrative){
    try {
      const v6Scene = window.V6Narrative.buildScene(s, meta, ev);
      if(v6Scene) return v6Scene;
    } catch(_){}
  }
  const rawText = typeof ev.text === 'function' ? ev.text(s, meta) : ev.text;
  const text = window.V56Bible && V56Bible.sceneText ? V56Bible.sceneText(s, rawText) : rawText;
  const choices = ev.choices.map((c, idx) => ({
    label:c.label, sub:c.sub, months:c.months,
    run(){ return resolveChoice(s, ev.id, idx, meta); }, next:null
  }));
  return {id:meta.id,title:ev.title,tag:ev.tag,text,choices,_replay:meta,storyEvent:ev.id};
}
D.registerSceneFactory('v55Story', meta => buildScene(meta));

function resetLife(s, opts){
  opts = opts || {};
  ensureClock(s);
  const salt = String(opts.salt || ((s.reincarnations||0) + '|' + (s.worldMonths||1)));
  reseedStory(s, salt);
  s.v55Tabs = {mingtu:{at:s.worldMonths||1,age:Math.floor((s.ageMonths||0)/12),via:'命途本卷'}};
  s.v55Story = {
    version:1, startedAt:s.worldMonths||1, ageStart:opts.age||0,
    seen:{}, fired:{}, scheduled:[], pending:[], offered:[], echoes:[], causal:{},
    seq:0, origin:null, lastCausal:null, reincarnated:!!opts.reincarnated
  };
  const hasV6Life = !!(window.V6Origin && window.V6Origin.hasLife && window.V6Origin.hasLife(s));
  s.v55Story.origin = generateOrigin(s, hasV6Life ? {} : {seed:opts.seed || s.worldSeed});
  try { if(window.V57Fate) delete s.v55Fate; } catch(_){}
  if((Number(opts.age)||0) === 0){
    schedule(s,{eventId:'v55_birth',atMonth:s.worldMonths||1,key:'birth'});
    tick(s,s.worldMonths||1);
  } else if(Number(opts.age) >= 16){
    unlockTab(s,'cult','少年时自行摸索吐纳');
    unlockTab(s,'bag','出门时收好随身行囊');
  }
  try { if(window.V57Fate) V57Fate.ensure(s); } catch(_){}
  try { if(window.V57Saga) V57Saga.ensure(s); } catch(_){}
  try { if(window.V6Origin) V6Origin.onLifeReset(s, opts); } catch(_){}
  return s.v55Story;
}
function startLife(s, opts){
  resetLife(s, opts);
  const id = nextScene(s);
  return {ok:true, storyId:id, origin:s.v55Story.origin};
}
function summaryText(result){
  if(!result) return '';
  const lines = [];
  if(result.summary && result.summary.length) lines.push(...result.summary.slice(0,8));
  else if(result.elapsedMonths) lines.push('这 ' + result.elapsedMonths + ' 个月里，四时照常流转，没有额外的事找上门。');
  return lines.join('；');
}

/* ==================== 三、统一月推进管线 ==================== */
function ensureWorldExports(){
  if(V3.evolveFactionsOnce || !V3.worldMonthSystems) return;
}
registerStage('age', function(ctx){
  const s = ctx.s;
  s.worldMonths = (s.worldMonths || 1) + 1;
  s.ageMonths = Math.round((s.ageMonths || 0) + (Number(s.rules && s.rules.lifespanFlow) || 1));
  try {
    if(s.mortalV4 && window.V34Systems && typeof window.V34Systems.woundSummary === 'function'){
      const ws = window.V34Systems.woundSummary(s);
      if(ws && ws.soulHeartRate > 0) s.heartDemon = Math.min(100, (s.heartDemon || 0) + ws.soulHeartRate);
    }
  } catch(_){}
  try {
    if(window.V54World && window.V54World.omenFor){
      const om = window.V54World.omenFor(s);
      if(om.id === 'plague' && (s.ageMonths || 0) >= 144) s.heartDemon = Math.min(100, (s.heartDemon || 0) + 0.5);
      if(om.id === 'spiritTide' && typeof qiMax === 'function') s.qi = Math.min(qiMax(), (s.qi || 0) + qiMax() * 0.02);
    }
  } catch(_){}
  ctx.month = s.worldMonths;
  ctx.out.toMonth = s.worldMonths;
  ctx.out.ageToMonths = s.ageMonths;
}, 'base-age');

registerStage('seasons', function(ctx){
  const s = ctx.s;
  if(!window.V54World) return;
  const bucket = window.V54World.seasonBucket(s.worldMonths);
  const prev = ctx.clock.lastSeasonBucket;
  if(typeof window.V54World.recordSeasonProgress === 'function'){
    const r = window.V54World.recordSeasonProgress(s);
    if(prev !== bucket && r) addEvent(ctx,'season','四时入 ' + r.season.name + ' · ' + r.omen.name);
  }
  ctx.clock.lastSeasonBucket = bucket;
}, 'v54-season');

registerStage('estates', function(ctx){
  const s = ctx.s, v = s.v34 || {};
  if(Array.isArray(v.plots)){
    v.plots.forEach((p,i)=>{
      if(!p || !p.crop) return;
      const planted = Number(p.plantedAt)||0, dur = Math.max(1, Number(p.duration)||1);
      if((s.worldMonths - planted) < dur) return;
      const key = 'plot:' + i + ':' + planted + ':' + p.crop;
      if(ctx.clock.notified[key]) return;
      ctx.clock.notified[key] = s.worldMonths;
      addEvent(ctx,'estate','灵田第 ' + (i+1) + ' 畦的' + (p.crop==='herb'?'灵草':p.crop==='blood'?'赤血芝':'作物') + '已经成熟');
    });
  }
  if(Array.isArray(v.garden)){
    v.garden.forEach((g,i)=>{
      if(!g || !g.plantedAt) return;
      const key = 'garden:' + i + ':' + g.plantedAt + ':' + (g.plantId||'');
      if(ctx.clock.notified[key]) return;
      const dur = Math.max(1, Number(g.duration)||3);
      if((s.worldMonths - g.plantedAt) < dur) return;
      ctx.clock.notified[key] = s.worldMonths;
      addEvent(ctx,'estate','园圃第 ' + (i+1) + ' 株灵植已经长成');
    });
  }
}, 'v34-estates');

registerStage('market', function(ctx){
  const s = ctx.s, rng = function(){ return rand(s,'world'); };
  s.rumors = Array.isArray(s.rumors) ? s.rumors : [];
  for(const r of s.rumors){
    if(r.status !== 'active') continue;
    if(r.expireAt <= s.worldMonths){
      r.status = 'expired'; r.tracked = false; r.expireReason = '时限已过';
      addEvent(ctx,'rumor','传闻「' + r.title + '」已过时限');
    }else if(r.expireAt - s.worldMonths <= 12 && rng() < 0.035 * (Number(s.rules && s.rules.conflictRate)||1)){
      const others = (s.npcs||[]).filter(n=>n.alive);
      r.status = 'claimed'; r.tracked = false; r.claimedBy = others.length ? others[Math.floor(rng()*others.length)%others.length].name : '一位神秘剑修';
      addEvent(ctx,'rumor','传闻「' + r.title + '」被' + r.claimedBy + '先一步得了手');
    }
  }
  const active = () => (s.rumors||[]).filter(r=>r.status==='active').length;
  if(V3.generateRumor && (active() < 7 || rng() < 0.3)) V3.generateRumor(s,{rng,source:'江湖演化'});
  if(V3.generateRumor && active() < 4) V3.generateRumor(s,{rng,source:'江湖演化'});
  if(window.V54World && window.V54World.refreshRumors) window.V54World.refreshRumors(s,s.worldMonths);
  if(typeof V3.evolveFactionsOnce === 'function' && s.worldMonths % 6 === 0){
    const before = (s.chronicle||[]).length;
    const evOut = {};
    try { V3.evolveFactionsOnce(s,rng,evOut,s.worldMonths % 12 === 0); } catch(_){}
    if((s.chronicle||[]).length > before && s.chronicle[0]) addEvent(ctx,'world',s.chronicle[0].text);
  }
  if(s.dynastyWar && s.worldMonths > (Number(s.dynastyWarUntil)||0)){
    s.dynastyWar = false;
    if(V3.addChronicle) V3.addChronicle('大胤王朝与交战势力暂罢刀兵，边境互市重新开放。','王朝休兵');
  }
  if(typeof V3.ecologyTick === 'function'){
    try { const died = V3.ecologyTick(s,1,rng,ctx.opts||{}); if(died) addEvent(ctx,'world','有 ' + died + ' 位旧识的名字从人间名册上淡去'); } catch(_){}
  }
  if(typeof V3.applyIdentityPeriodicRewards === 'function'){ try { V3.applyIdentityPeriodicRewards(s,1,ctx.requested||1); } catch(_){} }
}, 'v3-market');

registerStage('npc', function(ctx){
  const s = ctx.s;
  if(!window.V54World || !window.V54World.tickWorldAutonomy) return;
  const beforeTold = s.v54 && s.v54.timeline && Array.isArray(s.v54.timeline.told) ? s.v54.timeline.told.length : 0;
  const beforeEv = s.v54 && s.v54.timeline && Array.isArray(s.v54.timeline.events) ? s.v54.timeline.events.length : 0;
  try { window.V54World.tickWorldAutonomy(s); } catch(_){}
  const tl = s.v54 && s.v54.timeline;
  if(tl && Array.isArray(tl.events) && tl.events.length > beforeEv){
    const e = tl.events[tl.events.length-1];
    addEvent(ctx,'npc','故人年表：' + (e.npcName||'一位故人') + ' · ' + (e.label||'近况有变'));
  }
  if(tl && Array.isArray(tl.told) && tl.told.length > beforeTold){
    const h = tl.told[tl.told.length-1];
    addEvent(ctx,'npc','听闻：' + (h.npcName||'故人') + ' · ' + (h.label||'消息传来'));
  }
}, 'v54-npc');

registerStage('story', function(ctx){
  tick(ctx.s,ctx.s.worldMonths,ctx);
}, 'v55-story');

registerStage('death', function(ctx){
  if(ctx.s.mortalV4 && D.checkV4Lifespan && D.checkV4Lifespan(false)){
    ctx.out.death = true;
    addEvent(ctx,'death','寿元已尽，此生在这一月落幕');
  }
}, 'v4-death');

function advance(s, months, reason, opts){
  opts = opts || {};
  ensureClock(s);
  const c = s.clock;
  const requested = Math.max(0, Number(months) || 0);
  const accumulated = (Number(c.frac)||0) + requested;
  let whole = Math.floor(accumulated + 1e-6);
  c.frac = Math.max(0, +(accumulated - whole).toFixed(4));
  if(s.mingTu) s.mingTu.fracMonths = c.frac;
  const out = {
    ok:true, reason:reason||'岁月流转', requestedMonths:+requested.toFixed(4), elapsedMonths:0, fracMonths:c.frac,
    fromMonth:s.worldMonths||1, toMonth:s.worldMonths||1, ageFromMonths:s.ageMonths||0, ageToMonths:s.ageMonths||0,
    summary:[], events:[], fired:[], chronicle:[], death:false
  };
  if(!whole){
    out.summary.push('不足一月的光阴先记在历册里，尚未跨月。');
    c.lastSummary = out;
    return out;
  }
  const startIds = new Set((s.chronicle||[]).map(x=>x.id));
  const maxMonths = 1200;
  whole = Math.min(whole, maxMonths);
  for(let i=0;i<whole && !s.mortalDead;i++){
    const before = {
      world:s.worldMonths||1, age:s.ageMonths||0,
      told:s.v54 && s.v54.timeline && s.v54.timeline.told ? s.v54.timeline.told.length : 0
    };
    const ctx = {s, clock:c, opts, out, month:s.worldMonths||1, requested:requested};
    for(const stage of STAGE_ORDER){
      runStage(stage, ctx);
      c.stageTrace.push(stage);
      if(c.stageTrace.length > 80) c.stageTrace.splice(0,c.stageTrace.length-80);
      if(s.mortalDead) break;
    }
    out.elapsedMonths++;
    out.toMonth = s.worldMonths||1;
    out.ageToMonths = s.ageMonths||0;
    if(before.world === (s.worldMonths||1)) break;
  }
  const firedNow = (s.v55Story && Array.isArray(s.v55Story.echoes)) ? s.v55Story.echoes.filter(e=>e.month > (out.fromMonth||0) && e.month <= (out.toMonth||0)) : [];
  out.fired = firedNow.map(e=>({eventId:e.eventId,title:e.title,month:e.month,status:e.status}));
  out.chronicle = (s.chronicle||[]).filter(x=>!startIds.has(x.id)).map(x=>({month:x.month,category:x.category,text:x.text}));
  out.death = !!s.mortalDead;
  if(!out.summary.length) out.summary.push('这 ' + out.elapsedMonths + ' 个月里，四时照常流转，没有额外的事找上门。');
  if(out.death) out.summary.push('此生在这一月落幕。');
  c.lastSummary = out;
  return out;
}

/* ==================== 四、挂到旧入口，保留原 API ==================== */
const V55Clock = {
  version:'7.0.0',
  stageOrder:STAGE_ORDER.slice(),
  registerStage,
  ensureClock,
  rand,
  nextId,
  advance,
  summaryText,
  stages:stageHooks
};
window.V55Clock = V55Clock;

const V55Story = {
  version:'7.0.0',
  EVENTS, FAMILIES,
  ensureStory, generateOrigin, resetLife, startLife, schedule, tick, nextScene, waitNext, resolveChoice, buildScene,
  routeSchedule, deferRow, forceOffer, isFreeLife, legacyMode, autoQueueRow,
  offered(s){ return ensureStory(s).offered; },
  nextChildhood,
  ctxOf, contextOk,
  causal, setCausal, eventAvailable, eventAvailableAt, chooseFutureEvent,
  tabUnlocked, unlockTab, ensureTabs,
  ageLabel, summaryText,
  noteFeatureUnlocked(s, id, via){
    if(!s || !s.created) return;
    const def = D.FEATURE_DEFS.find(f=>f.id===id);
    unlockTab(s,'renjian', via || ('因「' + (def?def.name:id) + '」结缘'));
  },
  state(s){ return ensureStory(s || state); }
};
window.V55Story = V55Story;

const legacyPassMonths = D.passMonths;
D.passMonths = function(months, reason){
  if(state && state.created && typeof V3.advanceWorldTime === 'function') return V3.advanceWorldTime(months, reason, {});
  return legacyPassMonths ? legacyPassMonths.apply(this, arguments) : null;
};
const legacyAdvance = V3.advanceWorldTime;
V3.advanceWorldTime = function(months, reason, opts){
  opts = opts || {};
  if(!state || !state.created) return legacyAdvance ? legacyAdvance.apply(this, arguments) : {months:0};
  const r = advance(state, months, reason, opts);
  if(opts.checkLifespan !== false && D.checkV4Lifespan) D.checkV4Lifespan(false);
  try { V3.checkIdentities && V3.checkIdentities(); } catch(_){}
  if(window.V5Kernel && V5Kernel.emit){ try { V5Kernel.emit('timeAdvance'); V5Kernel.emit('worldAdvance'); } catch(_){} }
  if(!opts.deferSave){ try { saveState(); } catch(_){} }
  return r;
};
try { window.advanceWorldTime = V3.advanceWorldTime; advanceWorldTime = V3.advanceWorldTime; } catch(_){}

const oldSmart = window.V5Story && window.V5Story.pickSmartContinuation;
if(window.V5Story && typeof oldSmart === 'function'){
  window.V5Story.pickSmartContinuation = function(s){
    const scheduled = nextScene(s);
    if(scheduled) return scheduled;
    return null;
  };
}
})();
