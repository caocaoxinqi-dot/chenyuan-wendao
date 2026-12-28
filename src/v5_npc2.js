(function(){
'use strict';
const K = window.V5Kernel;
const D = window.V34Destiny || (window.V3 && V3.destiny);
const V5 = window.V5Plus;
if(!D || !V5) return;

const BONDS = [
  {a:'zhou', b:'lin', type:'师徒旧谊', conflict:false, text:'周青囊早年替林晚照看过剑伤，两人不常来往，却彼此敬重。'},
  {a:'zhou', b:'demon', type:'丹毒旧怨', conflict:true, text:'夜红绡曾求丹被拒，扬言要烧了周青囊的丹炉。'},
  {a:'lin', b:'demon', type:'宿敌', conflict:true, text:'正魔两道，剑与血，注定要在某条山道上重逢。'},
  {a:'han', b:'kid', type:'护持', conflict:false, text:'韩铁山把小石头当自家子侄看待，常塞给他几块碎银。'},
  {a:'fox', b:'blind', type:'灵缘', conflict:false, text:'陈半瞎替阿白算过一卦，说它命里有一场大劫，也有一位贵人。'},
  {a:'blind', b:'zhou', type:'旧交', conflict:false, text:'一个算命，一个炼丹，都信“命里有时终须有”。'},
  {a:'han', b:'lin', type:'同道', conflict:false, text:'韩铁山押镖路过青竹山，林晚照曾替他挡过一回劫道的。'},
  {a:'kid', b:'zhou', type:'忘年', conflict:false, text:'小石头常去周青囊的丹炉边添柴，换一颗糖豆。'},
  {a:'demon', b:'han', type:'仇怨', conflict:true, text:'夜红绡劫过镇远镖局的镖，韩铁山记这笔账记了很多年。'}
];
const HEIRS = {
  zhou:{name:'周小满', bio:'周青囊的关门弟子，脾气比师父还倔，守着那口旧丹炉。'},
  lin:{name:'林晚晴', bio:'林晚照的族妹，剑穗上同样挂着一盏小琉璃灯。'},
  blind:{name:'陈小瞎', bio:'陈半瞎捡回来的小徒弟，学算卦前先学会了贫嘴。'},
  han:{name:'韩小虎', bio:'韩铁山的儿子，一心想把镇远镖局的旗再立起来。'},
  fox:{name:'阿灰', bio:'阿白在山里带大的小狐，见了人先躲，见了你却不躲。'},
  kid:{name:'石头', bio:'小石头在雪夜里捡回来的孩子，名字是照着师父的旧名起的。'},
  demon:{name:'夜青', bio:'夜红绡的义妹，红衣如血，性子比姐姐还烈。'}
};
const SIDE_QUESTS = {
  zhou:{title:'丹炉余火', intro:'周青囊说，他年轻时炼丢过一味药引「九转还阳草」，这些年一直记挂着。',
    options:[
      {label:'陪他进山寻药', sub:'耗时 2 月 · 灵石 -30', run(){ return {text:'你们翻过三道山梁，终于在一处背阴崖壁上找到了那株九转还阳草。周青囊捧着草药，像捧着失散多年的孩子，当场开炉炼了一枚延寿丹塞给你。', gains:['周青囊好感 +20','悟性 +2','延寿丹 ×1'], reward:{stones:-30, bag:{lifePill:1}, npcFavor:{zhou:20}}, insight:2}; }},
      {label:'替他整理旧丹方', sub:'耗时 1 月', run(){ return {text:'你把周青囊散落一地的旧丹方一张张誊抄、编号、补全。老头嘴上嫌你字丑，夜里却偷偷把你的抄本压在了枕头底下。', gains:['周青囊好感 +12','悟性 +3'], reward:{npcFavor:{zhou:12}}, insight:3}; }},
      {label:'劝他放下旧事', sub:'心魔 -4', run(){ return {text:'你替周青囊续上一盏茶，说有些药引错过了就是错过了。老头沉默半晌，把手里那页残方投进了炉火。', gains:['周青囊好感 +6','心魔 -4'], reward:{npcFavor:{zhou:6}, heartDemon:-4}}; }}
    ]},
  lin:{title:'剑穗灯影', intro:'林晚照剑穗上的琉璃灯里，封着她师父留下的一缕剑意。灯芯近日忽明忽暗。',
    options:[
      {label:'与她比剑一场', sub:'以剑证道', run(){ return {text:'你们在青竹山巅对了一百二十剑，最后一剑同时收势。林晚照收剑入鞘，眼里第一次有了笑意：「你的剑，比上次快了一分。」', gains:['林晚照好感 +15','永久攻击 +4'], reward:{npcFavor:{lin:15}, permaAtk:4}}; }},
      {label:'陪她添灯油、守一夜', sub:'耗时 1 月 · 心魔 -5', run(){ return {text:'你们并肩坐在廊下，看着灯芯一点点稳住。天快亮时林晚照轻声说，师父走的那年，也是这样的雨。', gains:['林晚照好感 +12','心魔 -5'], reward:{npcFavor:{lin:12}, heartDemon:-5}}; }},
      {label:'请她教你一式剑', sub:'悟性 +2', run(){ return {text:'林晚照折下一根竹枝，手把手教你挑、抹、刺。她说剑招是死的，握剑的那口气才是活的。', gains:['林晚照好感 +8','悟性 +2'], reward:{npcFavor:{lin:8}}, insight:2}; }}
    ]},
  blind:{title:'半瞎的最后一卦', intro:'陈半瞎说，他这一生只算错过一卦——那一卦，算的是他自己的命。',
    options:[
      {label:'替他把那一卦算完', sub:'耗时 1 月 · 悟性 +4', run(){ return {text:'你照着陈半瞎教的法子起卦、排盘、解爻。算到最后一爻时，老瞎子忽然笑了：「原来如此，原来如此。」', gains:['陈半瞎好感 +16','悟性 +4'], reward:{npcFavor:{blind:16}}, insight:4}; }},
      {label:'请他为你卜一卦', sub:'灵石 -50', run(){ return {text:'陈半瞎捏着铜钱摇了六次，盯着卦象看了很久，只说了一句：「你命里有一场回响，别躲。」', gains:['陈半瞎好感 +8','悟性 +2'], reward:{stones:-50, npcFavor:{blind:8}}, insight:2}; }},
      {label:'陪他喝一壶酒', sub:'心魔 -3', run(){ return {text:'两人就着一碟花生米喝到后半夜。陈半瞎讲起他年轻时替仙人批命的事，讲着讲着自己先睡着了。', gains:['陈半瞎好感 +10','心魔 -3'], reward:{npcFavor:{blind:10}, heartDemon:-3}}; }}
    ]},
  han:{title:'镇远镖旗', intro:'韩铁山的镖局最近丢了一趟镖，旗子也被人摘了，整日闷在院子里喝闷酒。',
    options:[
      {label:'帮他把镖劫回来', sub:'耗时 2 月', run(){ return {text:'你循着车辙追出三百里，在一处废弃驿站堵住了劫镖的人。镖车回来了，韩铁山亲手把镇远镖旗重新挂上了门楣。', gains:['韩铁山好感 +18','灵石 +120'], reward:{stones:120, npcFavor:{han:18}}}; }},
      {label:'替他写一封赔礼信', sub:'悟性 +1', run(){ return {text:'你替韩铁山写了一封不卑不亢的赔礼信，把丢镖的过错与补救之法写得清清楚楚。货主看完，竟又续了三年的契。', gains:['韩铁山好感 +10','悟性 +1'], reward:{npcFavor:{han:10}}, insight:1}; }},
      {label:'劝他解散镖局', sub:'心魔 -2', run(){ return {text:'你劝韩铁山，人比镖重要。他沉默了很久，把酒碗往桌上一顿：「等这趟走完，我就金盆洗手。」', gains:['韩铁山好感 +4','心魔 -2'], reward:{npcFavor:{han:4}, heartDemon:-2}}; }}
    ]},
  fox:{title:'青溪旧债', intro:'阿白衔着一枚灵果蹲在你窗前，尾巴轻轻扫着窗棂。它说，欠你的那条命，一直记着。',
    options:[
      {label:'收下它衔来的灵果', sub:'灵草 ×3', run(){ return {text:'你接过灵果，阿白眯起眼睛蹭了蹭你的手背。山里的生灵不懂客套，只知道把最好的东西留给救过它的人。', gains:['阿白好感 +10','灵草 ×3'], reward:{npcFavor:{fox:10}, bag:{herb:3}}}; }},
      {label:'放它回山', sub:'善缘 +6', run(){ return {text:'你摸了摸阿白的头，让它回青溪去。它回头看了你三次，最后化作一道白影钻进了雾里。', gains:['阿白好感 +15','善缘 +6'], reward:{npcFavor:{fox:15}, good:6}}; }},
      {label:'邀它同行一段路', sub:'结伴 12 个月', run(){ setCompanion(npcByKey('fox'), 12); return {text:'阿白跳上你的肩头，尾巴一卷，就这么赖着不走了。有它在旁，山道上的风声都轻快了几分。', gains:['阿白好感 +12','结伴同行 12 个月'], reward:{npcFavor:{fox:12}}}; }}
    ]},
  kid:{title:'小石头的木剑', intro:'小石头攥着那把歪歪扭扭的木剑站在门口，憋了半天才问：「我能……拜你为师吗？」',
    options:[
      {label:'正式收他为徒', sub:'师徒名分', run(){ state.disciples = state.disciples || []; const n = npcByKey('kid'); if(n && !state.disciples.includes(n.id)) state.disciples.push(n.id); return {text:'你接过那杯拜师茶，一饮而尽。小石头磕了三个响头，额头都磕红了，抬头时眼睛亮得吓人。', gains:['小石头好感 +20','悟性 +2','收为弟子'], reward:{npcFavor:{kid:20}}, insight:2}; }},
      {label:'教他一招保命的剑', sub:'永久攻击 +2', run(){ return {text:'你握住他的手腕，带着他走了一遍最基础的撩剑。小石头练了整整一下午，虎口磨破了也不肯停。', gains:['小石头好感 +12','永久攻击 +2'], reward:{npcFavor:{kid:12}, permaAtk:2}}; }},
      {label:'送他一把真正的剑', sub:'灵石 -80', run(){ return {text:'你在镇上铁匠铺挑了一把分量最轻的短剑。小石头抱着剑匣，一路上都没舍得撒手。', gains:['小石头好感 +16','灵石 -80'], reward:{stones:-80, npcFavor:{kid:16}}}; }}
    ]},
  demon:{title:'幽冥请帖', intro:'夜红绡托人送来一张烫金请帖，邀你赴幽冥魔宫的夜宴。帖角还画着一抹漫不经心的血痕。',
    options:[
      {label:'赴约', sub:'心魔 +3', run(){ return {text:'魔宫的夜宴上，夜红绡亲自为你斟了一杯酒：「正道那些老古板，可不会像这样待你。」酒过三巡，她顺手推来一袋灵石，说是见面礼。', gains:['夜红绡好感 +14','灵石 +100','心魔 +3'], reward:{stones:100, npcFavor:{demon:14}, heartDemon:3}}; }},
      {label:'回一封婉拒的信', sub:'善缘 +3', run(){ return {text:'你提笔回了一封不卑不亢的信，谢过她的酒，也谢过她的请。夜红绡收到后只回了两个字：「无趣。」', gains:['夜红绡好感 -4','善缘 +3'], reward:{npcFavor:{demon:-4}, good:3}}; }},
      {label:'把请帖烧了', sub:'心魔 -4', run(){ return {text:'请帖在烛火里卷成一团灰。你看着那点火星熄灭，心里某些蠢蠢欲动的东西也跟着凉了下去。', gains:['夜红绡好感 -10','心魔 -4'], reward:{npcFavor:{demon:-10}, heartDemon:-4}}; }}
    ]}
};

function ensureNpc2(s){
  s = s || state;
  const p = V5.ensureP(s);
  const n = p.npc = p.npc || {};
  n.proactive = n.proactive || {lastMonth:0, count:0, pending:null, history:[]};
  n.proactive.history = Array.isArray(n.proactive.history) ? n.proactive.history : [];
  n.companion = n.companion || null;
  n.sideQuests = n.sideQuests || {};
  n.wishes = n.wishes || {};
  n.heirs = n.heirs || {};
  n.log = Array.isArray(n.log) ? n.log : [];
  return n;
}
function npcByKey(key){
  return (state.npcs || []).find(n => n.storyKey === key || n.id === 'npc_story_' + key) || null;
}
function npcByAny(idOrKey){
  return (state.npcs || []).find(n => n.id === idOrKey || n.storyKey === idOrKey) || null;
}
function logRelation(n, delta, text){
  if(!n) return;
  const p = ensureNpc2();
  p.log.unshift({month:state.worldMonths || 1, npcId:n.id, name:n.name, delta:delta || 0, text:text || ''});
  p.log = p.log.slice(0, 60);
  try { if(V5.npcMemoryAdd) V5.npcMemoryAdd(n, text || ('关系变化 ' + (delta >= 0 ? '+' : '') + delta), delta || 0); } catch(_){}
}
function setCompanion(n, months){
  if(!n) return;
  const p = ensureNpc2();
  p.companion = {npcId:n.id, name:n.name, since:state.worldMonths || 1, untilMonth:(state.worldMonths || 1) + (months || 12)};
  logRelation(n, 6, `与你结伴同行 ${months || 12} 个月`);
  try { D.pushBookEntry(state, {type:'npc', title:'故人同行 · ' + n.name, choice:`邀${n.name}同行一段路`, text:`你与${n.name}结伴上路。有人同行时，连赶路都不那么寂寞了。`, summary:`同行 ${months || 12} 个月`}); } catch(_){}
}
function seasonName(s){
  if(window.V54World && s) return window.V54World.seasonOf(s).full;
  const m = (s.worldMonths || 1) % 12;
  return m < 3 ? '初春' : m < 6 ? '盛夏' : m < 9 ? '金秋' : '寒冬';
}
function pickProactiveNpc(){
  const list = (state.npcs || []).filter(n => n.alive && (n.storyKey || (n.favor || 0) >= 15 || (state.partners || []).includes(n.id) || (state.disciples || []).includes(n.id)));
  if(!list.length) return null;
  list.sort((a,b) => (b.favor || 0) - (a.favor || 0));
  const top = list.slice(0, Math.min(5, list.length));
  const roll = (window.V55Clock && typeof V55Clock.rand === 'function') ? V55Clock.rand(state, 'npc') : 0.5;
  return top[Math.floor(roll * top.length) % top.length];
}
const NPC_VOICE = {
  zhou:{letter:'药炉上煨着一炉雪梨，火候我盯着，你只管来喝。', visit:'周青囊提着旧药篓站在门外，药香先他一步进了院子。', plea:'周青囊遣小徒弟来传话，说炉里出了岔子，这味药非得你来搭把手。', invite:'周青囊托人捎来一张写在药方背面的短笺，请你去看一炉新火。'},
  lin:{letter:'剑穗上的灯还亮着。你近来可好？', visit:'林晚照立在门外，剑穗上的小琉璃灯被风吹得打转，她只说：“顺路。”', plea:'林晚照托人带来半截断剑，只附了一句：“有事，来一趟。”', invite:'林晚照托人传话，说青竹山巅的雪化了，剑该磨一磨了。'},
  han:{letter:'老韩我押镖路过此地，想起你，先捎一坛酒来！', visit:'韩铁山一脚踏进门，酒坛往桌上一顿：“兄弟，久不见，喝！”', plea:'韩铁山遣人捎话，说镖局这回碰上硬茬子，想请你出山。', invite:'韩铁山托人带信，说镇远镖局新开了一条线，头一趟想请你同行。'},
  demon:{letter:'信纸上只有一行朱砂字：“夜长，想找个人说话。”', visit:'夜红绡倚在门边，指尖绕着一缕血色丝线，笑得漫不经心：“不请我进去？”', plea:'夜红绡托人送来一枚染血的玉扣，附言：“来一趟，算我欠你。”', invite:'夜红绡送来一张烫金请帖，帖角画着一抹漫不经心的血痕。'},
  kid:{letter:'信纸是皱的，字歪歪扭扭：“师父，我练会那招了，你什么时候来看？”', visit:'小石头攥着木剑站在门口，憋了半天才说：“我路过，真的只是路过。”', plea:'小石头托人带话，声音闷闷的：“师父，我好像闯祸了。”', invite:'小石头托人送来一片树叶，叶背上刻着歪歪扭扭三个字：“来看我。”'},
  blind:{letter:'信上写着半句卦辞，后半句被墨团盖住了，旁边批注：“猜猜？”', visit:'陈半瞎拄着竹杖摸进门，先叹气后大笑：“我算着你今日有客，果然是我。”', plea:'陈半瞎托人传话：“老瞎子摊上点事，你来，不来我也不怪你。”', invite:'陈半瞎托人带话，说城隍庙口新摆了个卦摊，非要你去拆他的台。'}
};
function npcVoiceText(n, type, fallback){
  const voice = n && n.storyKey ? NPC_VOICE[n.storyKey] : null;
  return (voice && voice[type]) || fallback;
}
function buildProactivePending(n){
  const p = ensureNpc2();
  const wm = state.worldMonths || 1;
  const r = (window.V55Clock && typeof V55Clock.rand === 'function') ? V55Clock.rand(state, 'npc') : 0.5;
  let type = 'letter';
  if((n.favor || 0) >= 45 && r < 0.4) type = 'invite';
  else if((n.favor || 0) >= 25 && r < 0.65) type = 'visit';
  else if(r < 0.82) type = 'letter';
  else type = 'plea';
  const generic = {
    letter:`一封带着墨香的信送到你手上，落款是「${n.name}」。信里说，近来时常想起当年同路的日子，问你如今可还安好。`,
    visit:`${n.name}忽然登门，手里提着一坛酒，说路过此地，怎么也得见你一面。`,
    plea:`${n.name}遣人来求助：遇上了一点麻烦，思来想去，能开口的也只有你。`,
    invite:`${seasonName(state)}正好，${n.name}托人捎来口信，邀你同游旧地，说有些话想当面讲。`
  };
  const lead = {letter:'故人来信 · ', visit:'故人来访 · ', plea:'故人求助 · ', invite:'故人邀约 · '};
  let text = npcVoiceText(n, type, generic[type]);
  try {
    if(n && n.v58Rival && window.V58Rivals && V58Rivals.npcVoice){
      const rivalText = V58Rivals.npcVoice(state, n, type);
      if(rivalText) text = rivalText;
    }
  } catch(_){}
  const id = (window.V55Clock && typeof V55Clock.nextId === 'function') ? V55Clock.nextId(state, 'npc') : ('npc' + wm + '_' + (p.proactive.count || 0));
  return {id, npcId:n.id, name:n.name, type, at:wm, title:lead[type] + n.name, text};
}
function scheduleProactive(force){
  const p = ensureNpc2();
  if(p.proactive.pending && !force) return p.proactive.pending;
  const n = pickProactiveNpc();
  if(!n) return null;
  p.proactive.pending = buildProactivePending(n);
  p.proactive.lastMonth = state.worldMonths || 1;
  p.proactive.count = (p.proactive.count || 0) + 1;
  return p.proactive.pending;
}
function buildNpcEventScene(pending){
  const pend = pending || ensureNpc2().proactive.pending;
  if(!pend) return null;
  const id = 'v5_npc_evt_' + pend.id;
  const n = npcByAny(pend.npcId);
  const name = (n && n.name) || pend.name || '故人';
  const resolve = option => resolveNpcEvent(option);
  let choices;
  if(pend.type === 'letter'){
    choices = [
      {label:'提笔回一封长信', sub:'耗时 1 月 · 好感 +8 · 悟性 +1', run(){ return resolve('reply'); }},
      {label:'备一份薄礼，托人捎去', sub:'灵石 -40 · 好感 +15', run(){ return resolve('gift'); }},
      {label:'把信收进匣中，暂且不回', sub:'心事难平 · 心魔 +2', run(){ return resolve('ignore'); }}
    ];
  }else if(pend.type === 'visit'){
    choices = [
      {label:'设宴款待，秉烛夜谈', sub:'灵石 -30 · 好感 +10 · 悟性 +1', run(){ return resolve('feast'); }},
      {label:'邀TA同行一段路', sub:'结伴 12 个月', run(){ return resolve('walk'); }},
      {label:'婉言谢客，改日再叙', sub:'好感 -5', run(){ return resolve('decline'); }}
    ];
  }else if(pend.type === 'plea'){
    choices = [
      {label:'出手相助，把麻烦揽下来', sub:'耗时 2 月 · 好感 +20 · 善缘 +8', run(){ return resolve('help'); }},
      {label:'量力而行，替TA指一条路', sub:'好感 +6 · 悟性 +1', run(){ return resolve('advise'); }},
      {label:'婉拒：这一回实在爱莫能助', sub:'好感 -15', run(){ return resolve('refuse'); }}
    ];
  }else{
    choices = [
      {label:'应邀赴约', sub:'耗时 1 月 · 好感 +12 · 悟性 +2', run(){ return resolve('accept'); }},
      {label:'带一份礼物赴约', sub:'灵石 -50 · 好感 +18', run(){ return resolve('giftGo'); }},
      {label:'推辞：近日实在脱不开身', sub:'好感 -3', run(){ return resolve('decline'); }}
    ];
  }
  return {id, title:pend.title, tag:'故人 · 主动来寻', artKey:'npc', text:pend.text + `\n\n——这是「${name}」主动找上门来的一次际遇。关系不是等来的，它会在某个季节自己敲响你的门。`, choices, repeatable:true, _replay:{kind:'v5NpcEvent', eventId:pend.id, id}};
}
function materializeNpcEvent(){
  const p = ensureNpc2();
  if(!p.proactive.pending) return null;
  const sc = buildNpcEventScene(p.proactive.pending);
  if(!sc) return null;
  D.materializeGeneralScene(sc);
  return sc.id;
}
function resolveNpcEvent(option){
  const p = ensureNpc2();
  const pend = p.proactive.pending;
  if(!pend) return {text:'门前空无一人，只有风把落叶卷过台阶。', gains:[]};
  const n = npcByAny(pend.npcId);
  const name = (n && n.name) || pend.name || '故人';
  let text = '', favor = 0, stones = 0, insight = 0, heart = 0, good = 0, companion = false;
  const type = pend.type;
  if(type === 'letter'){
    if(option === 'reply'){ favor = 8; insight = 1; text = `你在灯下铺开信纸，把这一年的风霜与近况一一写进去。写到天亮时，纸短情长，竟写了满满三页。\n\n信使带走信时，你忽然想起很多年前，你们也是这样隔着千山万水互通消息的。`; }
    else if(option === 'gift'){ favor = 15; stones = -40; text = `你挑了一份不算贵重却合对方心意的薄礼，连同回信一起托人捎去。${name}收到后，回了一句「你还是老样子」。`; }
    else { heart = 2; favor = 0; text = `你把信折好，收进木匣最底层。有些话，隔得太久，反而不知从何说起。`; }
  }else if(type === 'visit'){
    if(option === 'feast'){ favor = 10; stones = -30; insight = 1; text = `你备了几样小菜、一坛好酒，与${name}从黄昏喝到月上中天。酒过三巡，说的都是些不值钱的旧事，却比什么修行都让人心里熨帖。`; }
    else if(option === 'walk'){ favor = 12; companion = true; text = `你问${name}要不要一起走一段路。对方挑了挑眉，把行囊往肩上一甩：「走就走，正好看看你这些年长进没有。」`; }
    else { favor = -5; text = `你推说近日有事，改日再叙。${name}站在门口笑了笑，把酒坛又提了回去。门关上之后，院子忽然安静得有些过分。`; }
  }else if(type === 'plea'){
    if(option === 'help'){ favor = 20; good = 8; text = `你把事情揽了下来，前后奔走两月，终于把${name}的麻烦彻底了结。对方要谢你，你只摆摆手：「当年你也帮过我。」`; }
    else if(option === 'advise'){ favor = 6; insight = 1; text = `你没有直接出手，而是替${name}把利害一条条摊开，指出了一条更稳妥的路。对方听完沉默片刻，郑重向你一揖。`; }
    else { favor = -15; text = `你婉言谢绝。${name}的脸色一点点沉下去，最后只说了一句「打扰了」，转身走进暮色里。`; }
  }else{
    if(option === 'accept'){ favor = 12; insight = 2; text = `你如约而至。${seasonName(state)}的旧地草木葳蕤，${name}已经等在那里。两人并肩走了一程，说些不着边际的话，却都觉得心里松快了许多。`; }
    else if(option === 'giftGo'){ favor = 18; stones = -50; text = `你带了一份礼物赴约。${name}嘴上嫌你见外，接过礼物时眼角的笑却藏不住。`; }
    else { favor = -3; text = `你托人带话推辞了邀约。${name}听完只回了句「无妨」，可那天的风，似乎比往常冷了一些。`; }
  }
  if(favor >= 0 && n && n.storyKey){
    const VOICE_CLOSE = {
      zhou:'周青囊把药炉的盖子一掀，药香漫了半间屋子：“记着，人情跟药一样，火候到了才见效。”',
      lin:'林晚照收了剑穗上的灯，声音很轻：“下次别让我等。”',
      han:'韩铁山仰头把酒喝干，碗底朝下一亮：“这才叫交情！”',
      demon:'夜红绡指尖的血线绕了一圈，笑意浅浅：“你比那些正道的老古板有趣多了。”',
      kid:'小石头把木剑抱得紧紧的，认真道：“师父，我以后一定比你厉害。”',
      blind:'陈半瞎掐着指头算了算，嘿嘿一笑：“这一卦，老瞎子算准了。”'
    };
    let close = VOICE_CLOSE[n.storyKey];
    try {
      if(!close && n.v58Rival && window.V58Rivals && V58Rivals.npcClose){
        close = V58Rivals.npcClose(state, n, option);
      }
    } catch(_){}
    if(close) text += '\n\n' + close;
  }
  if(n){
    n.favor = Math.max(-100, Math.min(100, (n.favor || 0) + favor));
    logRelation(n, favor, ({letter:'来信', visit:'来访', plea:'求助', invite:'邀约'})[type] + '：' + (option === 'help' ? '出手相助' : option === 'walk' ? '结伴同行' : option === 'decline' || option === 'refuse' || option === 'ignore' ? '未能回应' : '予以回应'));
    try {
      if(n.v58Rival && window.V58Rivals && V58Rivals.onNpcResolve){
        V58Rivals.onNpcResolve(state, n.v58Rival, type, option, favor);
      }
    } catch(_){}
  }
  if(stones) state.stones = Math.max(0, (state.stones || 0) + stones);
  if(insight){ state.v34 = (window.V34Systems ? V34Systems.ensureV34(state) : state.v34 || {}); state.v34.insight = Math.min(60, (state.v34.insight || 0) + insight); }
  if(heart) state.heartDemon = Math.max(0, Math.min(100, (state.heartDemon || 0) + heart));
  if(good){ state.karma = state.karma || {good:0, insight:0}; state.karma.good = (state.karma.good || 0) + good; }
  if(companion && n) setCompanion(n, 12);
  p.proactive.history.unshift({id:pend.id, npcId:pend.npcId, name, type, option, at:pend.at, resolvedAt:state.worldMonths || 1});
  p.proactive.history = p.proactive.history.slice(0, 20);
  p.proactive.pending = null;
  const gains = [];
  if(favor) gains.push(`${name}好感 ${favor > 0 ? '+' : ''}${favor}`);
  if(stones) gains.push(`灵石 ${stones}`);
  if(insight) gains.push(`悟性 +${insight}`);
  if(heart) gains.push(`心魔 ${heart > 0 ? '+' : ''}${heart}`);
  if(good) gains.push(`善缘 +${good}`);
  if(companion) gains.push('结伴同行 12 个月');
  try { D.pushBookEntry(state, {type:'npc', title:pend.title, choice:gains.join(' · ') || '回应故人', text, summary:'故人主动来寻', gains}); } catch(_){}
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  return {text, gains};
}
function proactiveTick(){
  if(!state || !state.created) return;
  const p = ensureNpc2();
  const wm = state.worldMonths || 1;
  if(p.companion){
    if(wm > p.companion.untilMonth){
      const n = (state.npcs || []).find(x => x.id === p.companion.npcId);
      if(n) logRelation(n, 0, '同行一程，各自上路');
      try { D.pushBookEntry(state, {type:'npc', title:'同行一程 · ' + p.companion.name, choice:'到了分别的路口', text:`你与${p.companion.name}在岔路口道别。这一段路走完，各自又要回到自己的道上去。`, summary:'结伴同行结束'}); } catch(_){}
      p.companion = null;
    }else if(wm > p.companion.since && wm % 12 === 0){
      state.v34 = (window.V34Systems ? V34Systems.ensureV34(state) : state.v34 || {});
      state.v34.insight = Math.min(60, (state.v34.insight || 0) + 1);
    }
  }
  for(const n of (state.npcs || [])){
    if(!n || n.alive) continue;
    if(n.storyKey && !p.wishes[n.id]){
      const relic = V5.npcRelicFor ? V5.npcRelicFor(n) : null;
      if(relic){
        p.wishes[n.id] = {text:`${n.name}的遗愿：把「${relic.name}」的故事传下去，别让它随人一起埋进土里。`, done:false, at:wm};
      }
    }
    if(n.storyKey && !p.heirs[n.id] && !(state.npcs || []).some(x => x.storyKey === n.storyKey + '_heir')){
      const heir = HEIRS[n.storyKey];
      if(heir){
        const h = {
          id:'npc_heir_' + n.storyKey, storyKey:n.storyKey + '_heir', name:heir.name, gender:'—', personality:'承故人之风',
          likes:[], faction:n.faction || 'wanderer', location:n.location || 'qingshi', realmIdx:0, layer:1,
          ageMonths:18 * 12, lifespan:100, favor:15, compat:50, hpState:'安好', alive:true, status:'活跃',
          bio:[heir.bio], memories:[{month:wm, text:`作为${n.name}的后人，与你相识`}], sharedExp:0, mortal:true, grudgesPlayer:false
        };
        state.npcs.push(h);
        p.heirs[n.id] = h.id;
        try { D.pushBookEntry(state, {type:'npc', title:'故人之后 · ' + heir.name, choice:`${n.name}的后人仍在人间`, text:heir.bio, summary:'故人之后登场'}); } catch(_){}
      }
    }
  }
  if(!p.proactive.pending && wm - (p.proactive.lastMonth || 0) >= 30){
    scheduleProactive();
  }
}
function startSideQuest(key){
  const n = npcByKey(key);
  const def = SIDE_QUESTS[key] || (n ? {title:'故人旧事 · ' + n.name, intro:`${n.name}与你之间，还有一些没说完的旧事。`, options:[
    {label:'陪TA把旧事说完', sub:'好感 +10 · 悟性 +1', run(){ return {text:`你与${n.name}坐在檐下，把那些没说完的话慢慢说完了。`, gains:[`${n.name}好感 +10`, '悟性 +1'], reward:{npcFavor:{[key]:10}}, insight:1}; }},
    {label:'把这段旧事记进手札', sub:'心魔 -3', run(){ return {text:`你提笔记下这段旧事，写到一半忽然笑了。`, gains:['心魔 -3'], reward:{heartDemon:-3}}; }}
  ]} : null);
  if(!def){ try { if(typeof toast === 'function') toast('这位故人还没有专属支线'); } catch(_){} return; }
  const p = ensureNpc2();
  const done = !!p.sideQuests[key];
  const choicesHtml = done ? '<div class="v5plus-muted">这条专属支线已经走完。故人的故事，已经写进了你的手札。</div>' :
    def.options.map((o, i) => `<button class="v5npc-choice" data-v5npc="sidePick" data-key="${key}" data-i="${i}"><b>${o.label}</b><small>${o.sub || ''}</small></button>`).join('');
  openV5ModalSafe(def.title, `<div class="v5plus-card"><div class="v5plus-card-head"><b>${def.title}</b><span class="v5plus-tag gold">故人专属支线</span></div><div class="v5plus-result-text">${def.intro}</div></div>${choicesHtml}`, '<button class="v5plus-btn block" data-close="1">收起</button>', false);
}
function openV5ModalSafe(title, body, foot, center){
  try { if(window.openV5Modal) return window.openV5Modal(title, body, foot, center); } catch(_){}
  try { openModal(`<div class="modal-head"><h2>${title}</h2></div><div class="modal-body">${body}</div><div class="modal-foot">${foot || ''}</div>`, !!center); } catch(_){}
}
function resolveSideQuest(key, idx){
  const n = npcByKey(key);
  const def = SIDE_QUESTS[key];
  if(!def || !def.options[idx]) return;
  const p = ensureNpc2();
  if(p.sideQuests[key]){ try { if(typeof toast === 'function') toast('这条支线已经走完了'); } catch(_){} return; }
  const out = def.options[idx].run() || {text:'', gains:[]};
  const gains = (out.gains || []).slice();
  if(out.reward){
    const rw = out.reward;
    if(rw.stones){ state.stones = Math.max(0, (state.stones || 0) + rw.stones); }
    if(rw.bag){ for(const [k,v] of Object.entries(rw.bag)){ try { bagAdd(k, v); } catch(_){} } }
    if(rw.permaAtk){ state.permaAtk = (state.permaAtk || 0) + rw.permaAtk; }
    if(rw.good){ state.karma = state.karma || {good:0, insight:0}; state.karma.good = (state.karma.good || 0) + rw.good; }
    if(rw.heartDemon){ state.heartDemon = Math.max(0, Math.min(100, (state.heartDemon || 0) + rw.heartDemon)); }
    if(rw.npcFavor){ for(const [k, v] of Object.entries(rw.npcFavor)){ const t = npcByKey(k) || npcByAny(k); if(t){ t.favor = Math.max(-100, Math.min(100, (t.favor || 0) + v)); logRelation(t, v, '专属支线 · ' + def.title); } } }
  }
  if(out.insight){ state.v34 = (window.V34Systems ? V34Systems.ensureV34(state) : state.v34 || {}); state.v34.insight = Math.min(60, (state.v34.insight || 0) + out.insight); }
  p.sideQuests[key] = {at:state.worldMonths || 1, title:def.title};
  if(n) logRelation(n, 0, '完成了专属支线「' + def.title + '」');
  try { D.pushBookEntry(state, {type:'npc', title:'故人支线 · ' + def.title, choice:def.options[idx].label, text:out.text, summary:'专属支线完成', gains}); } catch(_){}
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  try { if(typeof showResultModal === 'function' && window.V5Plus) V5Plus; } catch(_){}
  try { if(typeof showResultModal === 'function') showResultModal({text:out.text, gains}, {backFeature:'people'}); else openV5ModalSafe(def.title, `<div class="v5plus-result-text">${out.text}</div>`, '<button class="v5plus-btn block" data-close="1">收起</button>', false); } catch(_){}
}
function completeWish(npcId){
  const p = ensureNpc2();
  const w = p.wishes[npcId];
  if(!w || w.done) return;
  const n = (state.npcs || []).find(x => x.id === npcId);
  w.done = true;
  state.karma = state.karma || {good:0, insight:0};
  state.karma.good = (state.karma.good || 0) + 8;
  state.v34 = (window.V34Systems ? V34Systems.ensureV34(state) : state.v34 || {});
  state.v34.insight = Math.min(60, (state.v34.insight || 0) + 2);
  try { D.pushBookEntry(state, {type:'npc', title:'遗愿已了 · ' + ((n && n.name) || '故人'), choice:w.text, text:'你替故人走完了最后一段牵挂。风吹过坟头的草，像是有人在轻轻应了一声。', summary:'完成故人遗愿，善缘 +8，悟性 +2'}); } catch(_){}
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  try { if(typeof toast === 'function') toast('故人遗愿已了：善缘 +8，悟性 +2'); } catch(_){}
}
function inviteCompanion(npcId){
  const n = (state.npcs || []).find(x => x.id === npcId);
  if(!n || !n.alive){ try { if(typeof toast === 'function') toast('故人已不在人世'); } catch(_){} return; }
  setCompanion(n, 12);
  try { if(typeof saveState === 'function') saveState(); } catch(_){}
  try { if(typeof toast === 'function') toast(`已邀${n.name}同行 12 个月`); } catch(_){}
  try { if(typeof V3 !== 'undefined' && V3.v4ui && V3.v4ui.openFeature){ closeModal(); V3.v4ui.openFeature('people'); } } catch(_){}
}
function npc2PanelHtml(){
  if(!state || !state.created) return '';
  const p = ensureNpc2();
  const bonds = BONDS.map(b => {
    const na = npcByKey(b.a), nb = npcByKey(b.b);
    if(!na || !nb) return '';
    return `<div class="v5npc-bond ${b.conflict ? 'conflict' : ''}"><b>${na.name} ${b.conflict ? '⚔' : '—'} ${nb.name}</b><span>${b.type}</span><small>${b.text}</small></div>`;
  }).filter(Boolean).join('');
  const questRows = Object.keys(SIDE_QUESTS).map(key => {
    const n = npcByKey(key);
    if(!n) return '';
    const done = !!p.sideQuests[key];
    return `<div class="v5npc-row"><div><b>${SIDE_QUESTS[key].title}</b><small>${n.name} · ${done ? '已完成' : '专属支线'}</small></div><button class="v5plus-btn ${done ? '' : 'primary'} sm" data-v5npc="sideQuest" data-key="${key}">${done ? '回看' : '前往'}</button></div>`;
  }).filter(Boolean).join('');
  const wishRows = Object.keys(p.wishes).map(id => {
    const w = p.wishes[id]; const n = (state.npcs || []).find(x => x.id === id);
    if(!w || w.done) return '';
    return `<div class="v5npc-row"><div><b>遗愿 · ${(n && n.name) || '故人'}</b><small>${w.text}</small></div><button class="v5plus-btn primary sm" data-v5npc="wish" data-id="${id}">完成遗愿</button></div>`;
  }).filter(Boolean).join('');
  const heirRows = Object.keys(p.heirs).map(id => {
    const h = (state.npcs || []).find(x => x.id === p.heirs[id]);
    if(!h) return '';
    return `<div class="v5npc-row"><div><b>故人之后 · ${h.name}</b><small>${(h.bio && h.bio[0]) || ''}</small></div><button class="v5plus-btn sm" data-v5npc="invite" data-id="${h.id}">邀TA同行</button></div>`;
  }).filter(Boolean).join('');
  const comp = p.companion ? `<div class="v5npc-companion">同行中：<b>${p.companion.name}</b> · 至第 ${p.companion.untilMonth} 月</div>` : '';
  const pending = p.proactive.pending ? `<div class="v5npc-pending">有一封来自<b>${p.proactive.pending.name}</b>的${({letter:'来信',visit:'来访',plea:'求助',invite:'邀约'})[p.proactive.pending.type]}正等着你，回到命途即可回应。</div>` : '';
  const logs = (p.log || []).slice(0, 10).map(l => `<div class="v5npc-log"><span>第 ${l.month} 月</span><b>${l.name}</b><em>${l.delta > 0 ? '+' : ''}${l.delta || ''}</em><small>${l.text}</small></div>`).join('');
  const history = (p.proactive.history || []).slice(0, 6).map(h => `<div class="v5npc-log"><span>第 ${h.at} 月</span><b>${h.name}</b><small>${({letter:'来信',visit:'来访',plea:'求助',invite:'邀约'})[h.type]} · 已回应</small></div>`).join('');
  return `<div class="v5plus-card" id="v5Npc2Panel">
    <div class="v5plus-card-head"><b>故人 2.0 · 主动来寻与人间羁绊</b><span class="v5plus-tag gold">已主动来寻 ${p.proactive.count || 0} 次</span></div>
    ${comp}${pending}
    <div class="v5plus-muted">主动事件约每 30 个月一次（来信、来访、求助、邀约），按好感、季节与境界排期；每 10 年至少 2 次。邀故人同行 12 个月，每月同行可得悟性。</div>
    ${bonds ? `<div class="v5npc-sub"><b>关系网 · 羁绊与冲突</b>${bonds}</div>` : ''}
    ${questRows ? `<div class="v5npc-sub"><b>故人专属支线</b>${questRows}</div>` : ''}
    ${(wishRows || heirRows) ? `<div class="v5npc-sub"><b>遗愿与后人</b>${wishRows}${heirRows}</div>` : ''}
    ${(history || logs) ? `<div class="v5npc-sub"><b>关系变化回看</b>${history}${logs}</div>` : ''}
  </div>`;
}
function injectNpc2Panel(){
  try {
    const body = document.querySelector('#modalRoot .modal-body');
    if(!body || body.dataset.panel !== 'people') return;
    if(body.querySelector('#v5Npc2Panel')) return;
    body.insertAdjacentHTML('beforeend', npc2PanelHtml());
    ensureStyles();
  } catch(_){}
}
function ensureStyles(){
  if(document.getElementById('v5Npc2Styles')) return;
  const st = document.createElement('style');
  st.id = 'v5Npc2Styles';
  st.textContent = [
    '.v5npc-sub{margin-top:9px;padding-top:8px;border-top:1px dashed #e3d8c2;display:grid;gap:5px;font-size:11.5px;color:#5a5044;}',
    '.v5npc-sub>b{font-size:12px;color:#4a4033;}',
    '.v5npc-bond{border-radius:9px;background:#f7f3ea;padding:6px 8px;display:grid;gap:2px;}.v5npc-bond.conflict{background:#fbefec;}',
    '.v5npc-bond b{font-size:12px;color:#3b3328;}.v5npc-bond span{font-size:10.5px;color:#8a6a2f;}.v5npc-bond small{font-size:10.5px;color:#7d715e;line-height:1.5;}',
    '.v5npc-row{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:5px 7px;border-radius:9px;background:#fbf8f1;border:1px solid #efe6d5;}.v5npc-row div{min-width:0;}.v5npc-row b{display:block;font-size:12px;color:#3b3328;}.v5npc-row small{display:block;font-size:10.5px;color:#7d715e;line-height:1.45;}',
    '.v5npc-companion,.v5npc-pending{border-radius:9px;padding:6px 8px;margin-bottom:6px;font-size:11.5px;background:#eef4ea;color:#3f5c46;}.v5npc-pending{background:#fff6e4;color:#6f5320;}',
    '.v5npc-log{display:flex;gap:6px;flex-wrap:wrap;font-size:10.5px;color:#7d715e;padding:2px 0;}.v5npc-log b{color:#4a4033;}.v5npc-log em{font-style:normal;color:#4f8a63;}.v5npc-log small{flex-basis:100%;color:#8b7d67;}',
    '.v5npc-choice{display:block;width:100%;text-align:left;border:1px solid #e2d8c6;background:#fbf8f1;border-radius:11px;padding:9px 11px;margin:6px 0;color:#3b3328;}.v5npc-choice b{display:block;font-size:13px;}.v5npc-choice small{display:block;font-size:10.5px;color:#8a7f6e;margin-top:2px;}'
  ].join('\n');
  document.head.appendChild(st);
}
function handleClick(ev){
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-v5npc]') : null;
  if(!btn) return;
  const act = btn.dataset.v5npc;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(act === 'sideQuest') startSideQuest(btn.dataset.key);
  else if(act === 'sidePick') resolveSideQuest(btn.dataset.key, Number(btn.dataset.i) || 0);
  else if(act === 'wish') completeWish(btn.dataset.id);
  else if(act === 'invite') inviteCompanion(btn.dataset.id);
}
function registerHooks(){
  if(K && K.registerClick) K.registerClick(handleClick);
  else document.addEventListener('click', handleClick, true);
  if(K){
    K.on('timeAdvance', function(){ try { proactiveTick(); } catch(_){} });
    K.on('worldAdvance', function(){ try { proactiveTick(); } catch(_){} });
    K.on('sceneResolve', function(){
      try {
        if(!state || !state.created || !state.mortalV4) return;
        const p = ensureNpc2();
        if(!p.proactive.pending) return;
        const m = D.ensureMingTu(state);
        const act = m.active;
        const sc = act && act !== '__general_event__' ? D.SCENES[act] : null;
        const interrupt = !act || act === '__general_event__' || (sc && m.seen[act] && !sc.urgent && !sc.repeatable && m.lastResult && m.lastResult.nextId !== act);
        if(interrupt && !(window.V5Echo && V5Echo.pendingDueEcho(state))) materializeNpcEvent();
      } catch(_){}
    });
    K.on('modalReady', function(){ try { injectNpc2Panel(); } catch(_){} });
    K.on('render', function(){ try { setTimeout(function(){ ensureStyles(); }, 0); } catch(_){} });
  }
}
try { D.registerSceneFactory('v5NpcEvent', meta => buildNpcEventScene(meta)); } catch(_){}
ensureStyles();
registerHooks();

window.V5Npc2 = {
  BONDS, HEIRS, SIDE_QUESTS,
  ensure: ensureNpc2, proactiveTick, scheduleProactive, buildNpcEventScene, materializeNpcEvent, resolveNpcEvent,
  startSideQuest, resolveSideQuest, completeWish, inviteCompanion, setCompanion,
  panelHtml: npc2PanelHtml
};
})();
