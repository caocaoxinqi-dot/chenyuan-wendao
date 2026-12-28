'use strict';
/* ==================== 静态设定 ==================== */
const SAVE_KEY = 'chenyuan_wendao_save_v1';
const REALMS = [
  {name:'炼气', base:55}, {name:'筑基', base:240}, {name:'金丹', base:820}, {name:'元婴', base:2500},
  {name:'化神', base:7600}, {name:'炼虚', base:23000}, {name:'合体', base:68000}, {name:'大乘', base:190000}, {name:'渡劫', base:520000},
  {name:'散仙', base:17045616, immortalTier:1, title:'霞举飞升，初脱凡胎'},
  {name:'真仙', base:81818957, immortalTier:1, title:'真元化仙，滴血重生'},
  {name:'天仙', base:392531210, immortalTier:1, title:'天仙逍遥，不沾因果'},
  {name:'玄仙', base:1884149810, immortalTier:1, title:'玄之又玄，众妙之门'},
  {name:'金仙', base:9043919090, immortalTier:1, title:'金性不朽，万劫不磨'},
  {name:'仙君', base:43410811640, immortalTier:1, title:'一方仙君，号令群仙'},
  {name:'仙王', base:208371895870, immortalTier:1, title:'仙王之尊，横压星域'},
  {name:'仙帝', base:1000185090000, immortalTier:1, title:'仙帝临世，万界共尊'},
  {name:'仙尊', base:4800891760000, immortalTier:1, title:'至尊无上，言出法随'},
  {name:'准圣', base:23044280450000, immortalTier:1, title:'半步圣位，斩却三尸'},
  {name:'圣人', base:110612546160000, immortalTier:1, title:'混元圣人，不死不灭'},
  {name:'大圣', base:530940222000000, immortalTier:1, title:'齐天大圣，再破苍穹'},
  {name:'道尊', base:2548513065600000, immortalTier:1, title:'三千道尊，执掌大道'},
  {name:'道祖', base:12232862715000000, immortalTier:1, title:'大道之祖，万法源头'},
  {name:'半步永恒', base:58717741030000000, immortalTier:1, title:'半步永恒，超脱时光'},
  {name:'永恒真仙', base:281845157010000000, immortalTier:1, title:'永恒自在，岁月难侵'}
];
const ORIGINS = [
  {id:'orphan',name:'山村孤儿',desc:'体魄坚韧，自幼识得百草',perk:'气血上限 +25、防御 +3',hp:25,atk:0,def:3,mp:0,crit:0,qi:1,stones:45,bag:{herb:5,healPill:2}},
  {id:'scholar',name:'书香门第',desc:'博览群书，悟性远超常人',perk:'修炼效率 +15%、灵石 +120',hp:0,atk:0,def:0,mp:10,crit:0,qi:1.15,stones:150,bag:{mpPill:2}},
  {id:'hunter',name:'山林猎户',desc:'弓马娴熟，临危不乱',perk:'攻击 +5、暴击率 +6%',hp:10,atk:5,def:1,mp:0,crit:.06,qi:1,stones:65,bag:{ore:3}},
  {id:'fallen',name:'没落仙族',desc:'祖上曾出过金丹真人',perk:'灵力上限 +30、初始丹药丰厚',hp:0,atk:2,def:0,mp:30,crit:.02,qi:1.05,stones:90,bag:{qiPill:4,foundationPill:1}}
];
const ROOTS = [
  {id:'heaven',name:'天灵根',grade:'上上签',qi:1.52,atk:1.12,color:'#9c712e',desc:'万中无一，灵气如百川归海'},
  {id:'thunder',name:'变异雷灵根',grade:'异灵根',qi:1.36,atk:1.2,color:'#654b85',desc:'攻伐凌厉，战斗中暴击率额外 +8%',crit:.08},
  {id:'dual',name:'玄水灵根',grade:'地灵根',qi:1.3,atk:1.03,color:'#346b78',desc:'灵力绵长，灵力上限 +25%',mpBonus:.25},
  {id:'woodfire',name:'木火相生',grade:'地灵根',qi:1.24,atk:1.06,color:'#397052',desc:'炼丹时有三成概率多得一炉',craftBonus:true},
  {id:'triple',name:'三灵根',grade:'真灵根',qi:1.16,atk:1.08,color:'#496958',desc:'五行渐全，根基稳健扎实'},
  {id:'chaos',name:'混沌灵根',grade:'传说',qi:1.43,atk:1.14,color:'#a33e2c',desc:'气息古朴，厚积薄发',crit:.04},
  {id:'mortal',name:'四灵根',grade:'凡灵根',qi:1.03,atk:1,color:'#6f695f',desc:'虽非绝顶，勤修亦可改命'}
];
const TECHNIQUES = {
  qingmu:{id:'qingmu',name:'青木引气诀',short:'青木诀',price:0,qi:1,atk:1.05,def:2,hp:10,crit:0,desc:'中正平和的基础吐纳法门，兼养气血。'},
  lieyan:{id:'lieyan',name:'赤炎焚天诀',short:'赤炎诀',price:180,qi:1.2,atk:1.2,def:0,hp:0,crit:.04,desc:'刚猛火属功法，修炼与攻击俱佳。'},
  xuanshui:{id:'xuanshui',name:'玄水化元经',short:'玄水经',price:260,qi:1.28,atk:1.05,def:9,hp:35,crit:0,desc:'如水绵长，守御能力出众。'},
  taixu:{id:'taixu',name:'太虚御剑典',short:'太虚剑典',price:680,qi:1.42,atk:1.38,def:3,hp:15,crit:.12,desc:'剑修无上传承，一剑破万法。'},
  wuxiang:{id:'wuxiang',name:'无相天魔策',short:'天魔策',price:1280,qi:1.75,atk:1.55,def:-5,hp:0,crit:.15,desc:'霸道速成魔典，修炼极快但防御有损。'}
};
const PILLS = {
  qiPill:{id:'qiPill',name:'聚气散',glyph:'气',price:20,desc:'立即增加 28% 当前层所需修为',use:'cult'},
  healPill:{id:'healPill',name:'回春丹',glyph:'春',price:16,desc:'恢复 48% 最大气血',use:'heal'},
  mpPill:{id:'mpPill',name:'养元丹',glyph:'元',price:18,desc:'恢复 65% 灵力，并补充 8 点精力',use:'mp'},
  foundationPill:{id:'foundationPill',name:'破境丹',glyph:'破',price:168,desc:'冲关时服用，突破成功率 +20%',use:'break'},
  bodyPill:{id:'bodyPill',name:'金髓丸',glyph:'髓',price:150,desc:'洗髓伐骨，永久攻击 +3、气血上限 +18',use:'body'}
};
const MATS = {
  herb:{name:'青灵草',glyph:'草',price:5}, blood:{name:'赤血芝',glyph:'芝',price:11}, jade:{name:'紫晶髓',glyph:'晶',price:22},
  core:{name:'妖丹',glyph:'丹',price:26}, ore:{name:'玄铁',glyph:'铁',price:7}
};
const EQUIP_TEMPLATES = {
  sword1:{id:'sword1',name:'青锋剑',slot:'weapon',glyph:'剑',price:85,atk:10,def:0,hp:0,crit:.02,desc:'攻击 +10，暴击 +2%'},
  sword2:{id:'sword2',name:'紫电飞剑',slot:'weapon',glyph:'霄',price:360,atk:34,def:0,hp:0,crit:.06,desc:'攻击 +34，暴击 +6%'},
  sword3:{id:'sword3',name:'斩星古剑',slot:'weapon',glyph:'星',price:1100,atk:88,def:4,hp:0,crit:.1,desc:'攻击 +88，防御 +4，暴击 +10%'},
  robe1:{id:'robe1',name:'流云道袍',slot:'robe',glyph:'衣',price:75,atk:0,def:7,hp:32,crit:0,desc:'防御 +7，气血上限 +32'},
  robe2:{id:'robe2',name:'玄冰法衣',slot:'robe',glyph:'玄',price:320,atk:0,def:22,hp:95,crit:0,desc:'防御 +22，气血上限 +95'},
  ring1:{id:'ring1',name:'纳灵古戒',slot:'accessory',glyph:'戒',price:210,atk:5,def:3,hp:15,crit:0,qiBonus:.12,mpBonus:.15,desc:'攻 +5 防 +3，修炼 +12%'}
};
const RECIPES = [
  {id:'qi',out:'qiPill',cost:{herb:2},hint:'最基础的精进丹药'},
  {id:'heal',out:'healPill',cost:{herb:1,blood:1},hint:'历练保命的常备丹药'},
  {id:'body',out:'bodyPill',cost:{blood:2,jade:1},hint:'永久夯实道基'},
  {id:'foundation',out:'foundationPill',cost:{blood:2,jade:1,core:1},hint:'大境界冲关的无价之宝'}
];
const MAPS = [
  {id:0,name:'青竹山',sub:'外门弟子最常行走之地',unlock:1,enemies:['山魈','青竹蛇','盗药贼'],drop:'herb',desc:'翠竹如海，常有妖物潜伏。'},
  {id:1,name:'迷雾沼泽',sub:'瘴气终年不散',unlock:4,enemies:['瘴气蟾','腐骨鳄','沼泽鬼修'],drop:'blood',desc:'灵草与凶险并存，小心脚下泥潭。'},
  {id:2,name:'赤霞谷',sub:'地火奔涌的灼热裂谷',unlock:10,enemies:['火鸦王','赤岩傀儡','烈焰蛛'],drop:'jade',desc:'赤霞如血，异兽占据矿脉。'},
  {id:3,name:'古剑冢',sub:'万剑归寂之地',unlock:19,enemies:['残剑灵','守墓石人','血衣剑煞'],drop:'ore',desc:'断剑呜咽，似有剑意长存。'},
  {id:4,name:'幽冥海',sub:'深海之下暗潮汹涌',unlock:28,enemies:['玄水蛟','幽冥夜叉','噬魂鲛'],drop:'core',desc:'一念之差，便是万劫不复。'},
  {id:5,name:'天外天',sub:'唯有化神大修才敢踏足',unlock:45,enemies:['星域荒兽','上古残魂','天外魔尊'],drop:'jade',desc:'法则混乱，危机与造化同源。'}
];
const FARM_TYPES = [
  {type:'herb',name:'青灵草',seconds:30,yield:[4,6],hint:'30 秒成熟 · 炼制聚气散'},
  {type:'blood',name:'赤血芝',seconds:55,yield:[3,5],hint:'55 秒成熟 · 炼制回春丹'},
  {type:'jade',name:'紫晶髓',seconds:90,yield:[2,3],hint:'90 秒成熟 · 珍稀炼丹材料'}
];
const SHOP_PILLS = ['qiPill','healPill','mpPill','foundationPill','bodyPill'];
const SHOP_EQUIPS = ['sword1','robe1','sword2','robe2','ring1','sword3'];
const SHOP_TECHS = ['lieyan','xuanshui','taixu','wuxiang'];
const NAVS = [
  {id:'cult',name:'修行',icon:'M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z'},
  {id:'travel',name:'历练',icon:'M4 20l5-9 3 4 4-8 4 13H4Zm10-14 1.5-2 1.5 2'},
  {id:'fate',name:'机缘',icon:'M12 3l2.5 5.4L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.6L12 3Z'},
  {id:'cave',name:'洞府',icon:'M4 20V10l8-6 8 6v10H4Zm5 0v-6h6v6'},
  {id:'bag',name:'行囊',icon:'M8 8V6a4 4 0 0 1 8 0v2m-9 0h10l2 12H5L7 8Z'}
];
const ACHIEVEMENTS = [
  {id:'enter',name:'初入仙途',desc:'完成第一次吐纳',check:s=>s.stats.cultivations>=1,reward:20},
  {id:'qi9',name:'炼气圆满',desc:'抵达炼气九层',check:s=>s.realm>0||s.layer>=9,reward:60},
  {id:'foundation',name:'筑基证道',desc:'踏入筑基境界',check:s=>s.realm>=1,reward:120},
  {id:'gold',name:'金丹一粒',desc:'踏入金丹境界',check:s=>s.realm>=2,reward:300},
  {id:'hunter10',name:'除魔卫道',desc:'累计击败 10 名敌人',check:s=>s.stats.kills>=10,reward:80},
  {id:'slayer50',name:'剑下无生',desc:'累计击败 50 名敌人',check:s=>s.stats.kills>=50,reward:300},
  {id:'fate10',name:'红尘历练',desc:'了结 10 段机缘',check:s=>s.stats.events>=10,reward:100},
  {id:'rich',name:'小有身家',desc:'持有灵石达到 1000',check:s=>s.stones>=1000,reward:50}
];
const QUOTES = ['大道三千，我只取一瓢饮。','心若冰清，天塌不惊。','一粒金丹吞入腹，始知我命不由天。','山水有相逢，仙缘自会来。','万般带不走，唯有业随身。','莫问前程几许，只顾风雨兼程。'];
const EVENTS = [
  {id:'sword',tag:'古物',title:'古潭剑鸣',text:'雨后山潭清澈见底，一柄锈剑斜插潭心。你靠近时，剑身忽然发出低低龙吟，潭水却无风自动。',choices:[
    {label:'入潭拔剑',detail:'消耗 10 点精力 · 高风险高回报',run:s=>{if(!spendEnergy(10))return '精力不足，未能下潭。';if(Math.random()<.55){giveItem('sword1');return '剑锈剥落，竟是一柄青锋剑！你已将它收入行囊。';}const d=Math.round(maxHp()*0.18);hurt(d);addQi(qiMax()*.2);return `潭底剑气割伤了经脉（气血 -${d}），却也让你领悟一丝剑意，修为有所精进。`;}},
    {label:'隔岸参悟剑意',detail:'稳妥获取修为',run:()=>{const q=qiMax()*.16;addQi(q);return `你静立三日观剑纹，心中豁然开朗，修为 +${fmt(q)}。`;}},
    {label:'收取潭边灵草',detail:'获得青灵草 ×3',run:()=>{bagAdd('herb',3);return '你不贪剑缘，在潭边采得青灵草 ×3，也算不虚此行。';}}
  ]},
  {id:'hermit',tag:'人物',title:'茅屋老者',text:'深山茅屋前坐着个打瞌睡的老者，身旁茶炉正沸。他自称贫道，却让你猜他鞋里藏了什么。',choices:[
    {label:'奉上一粒回春丹',detail:'消耗回春丹 ×1 · 结交前辈',need:s=>countBag('healPill')>0,run:s=>{removeBag('healPill',1);s.spiritBonus=(s.spiritBonus||0)+5;s.stones+=65;return '老者大笑：“有点意思。”临别赠你灵石 65，并指点了一处灵气节点。';}},
    {label:'替他添柴煮茶',detail:'消耗 5 精力 · 结一份善缘',run:s=>{if(!spendEnergy(5))return '精力不济，只好作别。';const q=qiMax()*.22;addQi(q);return `茶香入道，老者与你讲了一段讲道故事。修为 +${fmt(q)}。`;}},
    {label:'猜是半块灵石',detail:'碰碰运气',run:()=>{if(Math.random()<.5){state.stones+=45;return '老者脱鞋倒出灵石：“送你喝茶！”灵石 +45。';}state.stones=Math.max(0,state.stones-10);return '鞋里飞出一股怪味，老者笑你猜错，顺手拿走十枚灵石当茶钱。';}}
  ]},
  {id:'temple',tag:'古刹',title:'山雨野寺',text:'暴雨突至，你入荒寺避雨。佛像金身剥落，供桌下压着半卷泛黄手札，门外却传来脚步声。',choices:[
    {label:'参读手札，随后焚去',detail:'获取修为 · 不取俗物',run:()=>{const q=qiMax()*.25;addQi(q);return `残卷记载着古人突破心得，你读罢将其焚去，修为 +${fmt(q)}。`;}},
    {label:'搜寻寺中贡品',detail:'获得灵石，但可能受损',run:()=>{if(Math.random()<.65){state.stones+=55;return '佛像底座暗格藏着前人供奉，灵石 +55。';}hurt(Math.round(maxHp()*.14));bagAdd('blood',1);return '机关触发的弩箭擦伤了你，幸而暗格里还有一株赤血芝。';}}
  ]},
  {id:'beast',tag:'灵兽',title:'受伤的灵狐',text:'一只白狐被捕兽夹困住，后腿染血，见你靠近便龇牙警告，眼里却透着通灵哀求。',choices:[
    {label:'消耗 1 株青灵草为它疗伤',detail:'灵兽报恩 · 随机福报',need:s=>countBag('herb')>=1,run:()=>{if(countBag('herb')<1)return '你没有青灵草，白狐警惕地退后。';removeBag('herb',1);if(Math.random()<.5){giveItem('ring1');return '白狐衔来一枚古戒放在你脚边，转瞬没入山林。获得纳灵古戒！';}bagAdd('jade',2);state.stones+=30;return '白狐领你找到一处隐蔽矿脉，获紫晶髓 ×2、灵石 30。';}},
    {label:'赶走它，取下捕兽夹卖铁',detail:'获得玄铁 ×2',run:()=>{bagAdd('ore',2);return '你撬下玄铁夹，白狐一瘸一拐逃入林中。玄铁 +2。';}}
  ]},
  {id:'merchant',tag:'行商',title:'雾中商队',text:'一支没有脚印的商队停在雾里。掌柜脸色惨白，却指着车上货箱说：“只收现钱，便宜三成。”',choices:[
    {label:'花 40 灵石买下盲盒',detail:'灵石 -40 · 未知货物',cost:40,run:s=>{if(s.stones<40)return '灵石不够，商队渐行渐远。';s.stones-=40;const r=Math.random();if(r<.3){giveItem('sword2');return '箱中红光一闪，竟是紫电飞剑！' ;}if(r<.65){bagAdd('foundationPill',1);return '竟是一枚破境丹，此行血赚！';}bagAdd('jade',3);bagAdd('blood',3);return '货物还算实在：紫晶髓 ×3、赤血芝 ×3。';}},
    {label:'提醒他们灯笼灭了',detail:'不花灵石 · 洞察异常',run:s=>{const q=qiMax()*.18;addQi(q);return '掌柜猛然僵住，商队如纸灰般散去。你只觉神识清明，修为 +'+fmt(q)+'。';}}
  ]},
  {id:'cliff',tag:'遗迹',title:'断碑悟法',text:'万丈悬崖边立着半截无字碑。每到正午，碑面便映出先贤练拳残影，一连九式。',choices:[
    {label:'以灵石为引催动残碑',detail:'消耗灵石 25 · 参悟功法',run:s=>{if(s.stones<25)return '囊中灵石不足，残碑毫无反应。';s.stones-=25;const q=qiMax()*.35;addQi(q);state.permaAtk=(state.permaAtk||0)+2;return `碑中灵力灌体，修为 +${fmt(q)}，拳意淬体使攻击永久 +2！`;}},
    {label:'凭肉眼记下残影',detail:'稳妥收益 · 消耗 8 精力',run:s=>{if(!spendEnergy(8))return '你看得头昏眼花，精力不足。';addQi(qiMax()*.14);return '虽然只记下三式，也让你对灵力运转有了新体会。';}}
  ]},
  {id:'caravan',tag:'纷争',title:'镖车遇袭',text:'几名蒙面修士围住商队镖车。镖头浑身是伤，向你投来求助目光；山头另一侧却有熟悉的药材香气。',choices:[
    {label:'拔剑相助',detail:'消耗 10 精力 · 灵石与声望',run:s=>{if(!spendEnergy(10))return '你灵力不济，不敢贸然插手。';if(Math.random()<.72){s.stones+=75;bagAdd('blood',2);return '你震退歹人，镖头硬塞给你灵石 75 与赤血芝 ×2。';}hurt(Math.round(maxHp()*.2));s.stones+=35;return '混战艰难，你带伤护住镖车，镖头愧疚赠上灵石 35。';}},
    {label:'趁乱去采崖边灵药',detail:'材料收益 · 不问是非',run:()=>{bagAdd('herb',5);bagAdd('jade',1);return '你摘得青灵草 ×5、紫晶髓 ×1。远处的喊杀声渐渐停了。';}}
  ]},
  {id:'well',tag:'异象',title:'月井倒悬',text:'子夜时分，枯井里映出的不是月亮，而是一片倒悬的星空。井绳自己垂了下来，像有人在下面等你。',choices:[
    {label:'顺绳而下',detail:'高风险探索',run:s=>{if(Math.random()<.6){addQi(qiMax()*.5);bagAdd('core',2);return '井底是上古修士坐化洞府！你获妖丹 ×2，并炼化残存灵力，修为大涨。';}hurt(Math.round(maxHp()*.25));s.energy=Math.max(0,s.energy-15);return '井下阴气蚀骨！你拼尽灵力才爬出来，气血与精力大损。';}},
    {label:'投入三枚灵石许愿',detail:'灵石 -3',run:s=>{if(s.stones<3)return '连三枚灵石也舍不得，井中人笑了。';s.stones-=3;bagAdd('qiPill',2);return '井水泛起涟漪，托出两瓶东西——竟是聚气散 ×2。';}}
  ]}
];

/* ==================== 状态与工具 ==================== */
let state = null, currentTab = 'cult', caveTab = 'alchemy', bagFilter = 'all', selectedMap = 0;
let battle = null, battleTimer = null, autoTimer = null, actionLock = false, tribTimer = null;
let draft = null, settingsTab = false;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rnd = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmt = n => { n=Number(n)||0; const neg=n<0?'-':''; n=Math.abs(n); if(n>=1e16)return neg+(n/1e16).toFixed(2)+'京'; if(n>=1e12)return neg+(n/1e12).toFixed(2)+'兆'; n=Math.floor(n); if(n>=1e8)return neg+(n/1e8).toFixed(2)+'亿'; if(n>=1e4)return neg+(n/1e4).toFixed(n>=1e5?1:2)+'万'; return neg+n.toLocaleString('zh-CN'); };
const esc = v => String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const getRoot = id => ROOTS.find(r=>r.id===(id||state?.rootId))||ROOTS[6];
const getOrigin = id => ORIGINS.find(o=>o.id===(id||state?.originId))||ORIGINS[0];
function totalLevel(s=state){return s.realm*9+s.layer;}
function qiMax(s=state){return Math.round(REALMS[s.realm].base*Math.pow(1.42,s.layer-1));}
function maxHp(s=state){return stats(s).maxHp;}
function maxMp(s=state){return stats(s).maxMp;}
function createDefaultState(){
  return {version:1,created:false,name:'',originId:'orphan',rootId:'triple',realm:0,layer:1,qi:0,hp:100,mp:50,stones:45,energy:100,
    technique:'qingmu',techniques:['qingmu'],bag:{qiPill:2,healPill:3,mpPill:1,foundationPill:0,bodyPill:0,herb:3,blood:0,jade:0,core:0,ore:0},
    equips:{weapon:null,robe:null,accessory:null},bagEquips:[],permaAtk:0,permaHp:0,
    farms:FARM_TYPES.map(f=>({type:f.type,plantedAt:0,readyAt:0})),eventSlots:['sword','hermit','temple'],lastEventRefresh:0,
    logs:[],achievements:[],cultModeAuto:false,lastSaved:Date.now(),lastRefreshEnergy:Date.now(),
    stats:{cultivations:0,kills:0,battles:0,events:0,crafts:0,ascended:false}};
}
function safeMerge(base,saved){
  const out={...base,...saved};
  out.bag={...base.bag,...(saved.bag||{})};out.equips={...base.equips,...(saved.equips||{})};
  out.stats={...base.stats,...(saved.stats||{})};out.farms=Array.isArray(saved.farms)?saved.farms:base.farms;
  out.logs=Array.isArray(saved.logs)?saved.logs:[];out.techniques=Array.isArray(saved.techniques)?saved.techniques:['qingmu'];
  out.achievements=Array.isArray(saved.achievements)?saved.achievements:[];
  if(!TECHNIQUES[out.technique]||!out.techniques.includes(out.technique))out.technique='qingmu';
  out.realm=clamp(Number(out.realm)||0,0,REALMS.length-1);out.layer=clamp(Number(out.layer)||1,1,9);
  return out;
}
function loadState(){
  try{const raw=localStorage.getItem(SAVE_KEY);if(!raw)return createDefaultState();const s=safeMerge(createDefaultState(),JSON.parse(raw));
    const now=Date.now();const mins=Math.min(480,Math.max(0,(now-(s.lastSaved||now))/60000));
    s.energy=Math.min(100,s.energy+mins*3);
    if(s.created&&mins>=2){const gain=Math.round(mins*3.5*stats(s).qiMult);s.qi=Math.min(qiMax(s)*3,s.qi+gain);s._offline={mins:Math.floor(mins),gain};}
    s.lastSaved=now;return s;
  }catch(e){console.warn(e);return createDefaultState();}
}
function saveState(){try{state.lastSaved=Date.now();localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){console.warn('存档失败',e);}}
function stats(s=state){
  const root=getRoot(s.rootId), origin=getOrigin(s.originId), tech=TECHNIQUES[s.technique]||TECHNIQUES.qingmu;
  let atk=0,def=tech.def||0,hp=0,crit=.08+(origin.crit||0)+(root.crit||0)+(tech.crit||0),mpBonus=root.mpBonus||0,qiBonus=0;
  Object.values(s.equips).forEach(u=>{const it=s.bagEquips.find(x=>x.uid===u);if(!it)return;const t=EQUIP_TEMPLATES[it.itemId];atk+=t.atk||0;def+=t.def||0;hp+=t.hp||0;crit+=t.crit||0;mpBonus+=t.mpBonus||0;qiBonus+=t.qiBonus||0;});
  const L=totalLevel(s);
  const mhp=Math.round(90+L*22+origin.hp+(tech.hp||0)+hp+(s.permaHp||0));
  const mmp=Math.round((42+L*8+origin.mp)*(1+mpBonus));
  const attack=Math.round((13+L*4.2+origin.atk+(s.permaAtk||0)+atk)*tech.atk*root.atk);
  const defense=Math.max(0,Math.round(4+L*2.2+origin.def+def));
  return {maxHp:mhp,maxMp:mmp,atk:attack,def:defense,crit:Math.min(.65,crit),qiMult:root.qi*origin.qi*tech.qi*(1+qiBonus),power:Math.round(attack*2.5+defense*2+mhp*.35+mmp*.12)};
}
function bagAdd(id,n=1){state.bag[id]=(state.bag[id]||0)+n;}
function removeBag(id,n=1){if((state.bag[id]||0)<n)return false;state.bag[id]-=n;return true;}
function countBag(id){return state.bag[id]||0;}
function giveItem(itemId){state.bagEquips.push({uid:uid(),itemId});}
function ownsEquipTemplate(itemId){return state.bagEquips.some(x=>x.itemId===itemId);}
function addLog(text,type=''){state.logs.unshift({text,time:new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),type});state.logs=state.logs.slice(0,45);}
function hurt(amount){state.hp=Math.max(0,state.hp-Math.round(amount));}
function addQi(amount){const max=qiMax();state.qi=Math.min(max*4,state.qi+Math.round(amount));}
function spendEnergy(n){if(state.energy<n)return false;state.energy=Math.max(0,state.energy-n);return true;}
function formatCost(cost){return Object.entries(cost).map(([k,n])=>`${MATS[k].name}×${n}`).join(' · ');}
function canAffordCost(cost){return Object.entries(cost).every(([k,n])=>countBag(k)>=n);}
function realmTitle(s=state){return REALMS[s.realm].name+(s.realm===0||s.realm>=8?s.realm===0?s.layer+'层':s.layer+'层':s.layer+'层');}
function equipBonusText(t){return t.desc;}
function icon(path){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;}
function toast(msg){const box=$('#toastBox');const el=document.createElement('div');el.className='toast';el.textContent=msg;box.appendChild(el);setTimeout(()=>el.remove(),2900);}
function floatGain(text,x=innerWidth/2,y=innerHeight*.42){const el=document.createElement('div');el.className='float-gain';el.textContent=text;el.style.left=(x-25)+'px';el.style.top=y+'px';document.body.appendChild(el);setTimeout(()=>el.remove(),950);}
let audioCtx=null;
function sound(kind='tap'){
  if(!state?.soundOn)return;
  try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const now=audioCtx.currentTime;
    const notes=kind==='success'?[523,659,784]:kind==='hit'?[190]:kind==='break'?[392,523,659,1046]:[480];
    notes.forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=kind==='hit'?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,now+i*.09);g.gain.exponentialRampToValueAtTime(.055,now+i*.09+.015);g.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.18);o.connect(g);g.connect(audioCtx.destination);o.start(now+i*.09);o.stop(now+i*.09+.2);});
  }catch(e){}
}
function checkAchievements(){
  let got=0;ACHIEVEMENTS.forEach(a=>{if(!state.achievements.includes(a.id)&&a.check(state)){state.achievements.push(a.id);state.stones+=a.reward;got++;addLog(`达成成就「${a.name}」，奖励灵石 ${a.reward}。`);toast(`成就达成：${a.name} · 灵石 +${a.reward}`);}});if(got)sound('success');
}
function saveAndHeader(){checkAchievements();saveState();renderHeader();}

/* ==================== 框架渲染 ==================== */
function renderHeader(){
  $('#brandSub').textContent=state?.created?`${state.name} · ${getRoot().name} · 第${totalLevel()}周天`:'一卷凡尘，万古长生';
  if(!state?.created){$('#stoneVal').textContent='—';$('#energyVal').textContent='—';$('#powerVal').textContent='—';$('#hpMini').style.width='0';$('#mpMini').style.width='0';$('#hpMiniText').textContent='';$('#mpMiniText').textContent='';$('#soundBtn').innerHTML=soundIcon(false);return;}
  const st=stats();state.hp=clamp(state.hp,0,st.maxHp);state.mp=clamp(state.mp,0,st.maxMp);
  $('#stoneVal').textContent=fmt(state.stones);$('#energyVal').textContent=`${Math.floor(state.energy)}/100`;$('#powerVal').textContent=fmt(st.power);
  $('#hpMini').style.width=(state.hp/st.maxHp*100)+'%';$('#mpMini').style.width=(state.mp/st.maxMp*100)+'%';
  $('#hpMiniText').textContent=Math.ceil(state.hp);$('#mpMiniText').textContent=Math.ceil(state.mp);
  $('#soundBtn').innerHTML=soundIcon(state.soundOn!==false);$('#soundBtn').setAttribute('aria-pressed',String(state.soundOn!==false));
}
function soundIcon(on){return on?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m2-9a7.5 7.5 0 0 1 0 12"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 5 6m0-6-5 6"/></svg>';}
function renderNav(){
  $('#bottomNav').innerHTML=NAVS.map(n=>`<button class="nav-btn ${currentTab===n.id?'active':''}" data-nav="${n.id}" aria-current="${currentTab===n.id?'page':'false'}">${icon(n.icon)}<span>${n.name}</span></button>`).join('');
}
function renderGame(){
  renderHeader();renderNav();const main=$('#appMain');const prev=main.scrollTop;
  if(currentTab==='cult')main.innerHTML=renderCult();
  else if(currentTab==='travel')main.innerHTML=renderTravel();
  else if(currentTab==='fate')main.innerHTML=renderFate();
  else if(currentTab==='cave')main.innerHTML=renderCave();
  else main.innerHTML=renderBag();
  main.scrollTop=prev;
}
function renderCult(){
  const st=stats(),max=qiMax(),pct=Math.min(100,state.qi/max*100),root=getRoot(),tech=TECHNIQUES[state.technique];
  const canBreak=state.qi>=max;const ringR=91,circ=2*Math.PI*ringR,dash=circ*pct/100;
  const logs=state.logs.slice(0,3);
  return `<div class="tab-page">
    <section class="hero-card" aria-label="修行状态">
      <div class="hero-top"><div><div class="eyebrow">${esc(state.name)} · 道途第 ${totalLevel()} 周天</div><div class="realm-name">${REALMS[state.realm].name}<small>第 ${state.layer} 层</small></div></div><span class="root-tag">${esc(root.name)}</span></div>
      <div class="ring-wrap">
        <svg class="meridian-ring" viewBox="0 0 220 220" aria-hidden="true">
          <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d28c"/><stop offset="1" stop-color="#a83d2d"/></linearGradient></defs>
          <circle cx="110" cy="110" r="102" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="1" stroke-dasharray="2 6"/>
          <g class="ring-ring"><circle cx="110" cy="110" r="99" fill="none" stroke="rgba(198,160,91,.25)" stroke-width="1"/><circle cx="110" cy="11" r="3" fill="#c6a05b"/><circle cx="209" cy="110" r="2" fill="#c6a05b"/><circle cx="11" cy="110" r="2" fill="#c6a05b"/></g>
          <circle cx="110" cy="110" r="${ringR}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7"/>
          <circle id="qiRingCircle" cx="110" cy="110" r="${ringR}" fill="none" stroke="url(#ringGrad)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 110 110)" style="transition:stroke-dasharray .45s"/>
          <circle cx="110" cy="110" r="74" fill="rgba(255,255,255,.025)" stroke="rgba(198,160,91,.14)"/>
        </svg>
        <div class="ring-center"><div class="qi-num" id="qiNum">${fmt(state.qi)}</div><div class="qi-label" id="qiLabel">修为 / ${fmt(max)}</div></div>
      </div>
      <p class="hero-quote">“${QUOTES[(totalLevel()+state.stats.cultivations)%QUOTES.length]}”</p>
      <div class="progress-track"><div class="progress-fill" id="qiProgress" style="width:${pct}%"></div></div>
      <div class="progress-meta"><span id="qiPctText">周天圆满度 ${pct.toFixed(1)}%</span><span>修炼加成 ×${st.qiMult.toFixed(2)}</span></div>
      <div class="hero-actions">
        <button class="btn primary ${canBreak?'pulse':''}" data-act="cultivate" id="cultBtn">打坐吐纳</button>
        <button class="btn ghost-dark" data-act="openBreak" ${canBreak?'':'disabled'}>${state.layer===9?'渡劫破境':'冲击瓶颈'}</button>
      </div>
      <div class="cult-subrow">
        <button class="btn ghost-dark sm auto-toggle" data-act="toggleAuto" aria-pressed="${state.cultModeAuto}" id="autoBtn">${state.cultModeAuto?'自动吐纳 · 开启':'自动吐纳 · 关闭'}</button>
        <button class="btn ghost-dark sm" data-act="rest">静心调息</button>
      </div>
    </section>
    <div class="stat-grid">
      <div class="stat-cell"><strong>${st.atk}</strong><span>攻击</span></div><div class="stat-cell"><strong>${st.def}</strong><span>防御</span></div>
      <div class="stat-cell"><strong>${st.maxHp}</strong><span>气血上限</span></div><div class="stat-cell"><strong>${Math.round(st.crit*100)}%</strong><span>暴击</span></div>
    </div>
    <div class="section-head"><h2 class="section-title">主修功法</h2><button class="btn sm soft" data-act="goShopTech">换功法</button></div>
    <section class="card technique-card brackets"><div class="tech-emblem">${esc(tech.short)}</div><div class="item-main"><div class="item-name">${esc(tech.name)}</div><div class="item-desc">${esc(tech.desc)}</div><div class="small pine-text" style="margin-top:5px">修炼 ×${tech.qi} · 攻击加成 ×${tech.atk} · 防御 +${tech.def}</div></div></section>
    <div class="section-head"><h2 class="section-title">修行手札</h2><span class="section-note">近来前尘</span></div>
    ${logs.length?logs.map(l=>`<div class="log-paper"><time>${esc(l.time)}</time>${esc(l.text)}</div>`).join(''):'<div class="empty-state">手札尚是空白。每一次吐纳与奇遇，都会被记录在此。</div>'}
  </div>`;
}
function updateCultWidgets(){
  if(currentTab!=='cult'||!state.created)return;
  const max=qiMax(),pct=Math.min(100,state.qi/max*100),r=91,c=2*Math.PI*r;
  const n=$('#qiNum');if(n){n.textContent=fmt(state.qi);$('#qiLabel').textContent=`修为 / ${fmt(max)}`;$('#qiProgress').style.width=pct+'%';$('#qiPctText').textContent=`周天圆满度 ${pct.toFixed(1)}%`;$('#qiRingCircle').setAttribute('stroke-dasharray',`${c*pct/100} ${c}`);const b=$('[data-act="openBreak"]');if(b)b.disabled=state.qi<max;const cb=$('#cultBtn');if(cb)cb.classList.toggle('pulse',state.qi>=max);}
}
function renderTravel(){
  const cur=MAPS[selectedMap]||MAPS[0], unlocked=totalLevel()>=cur.unlock;
  return `<div class="tab-page">
    <div class="section-head"><h2 class="section-title">万里山河</h2><span class="section-note">探索一次消耗 10 精力</span></div>
    <div class="callout">外出历练可遇妖兽、寻灵药、得奇遇。战败只会损失少量灵石并退回洞府，不会删档。</div>
    <section class="card map-card brackets">
      <div class="map-banner ${unlocked?'':'locked'}"><div class="eyebrow">${unlocked?'此地灵气异动':'境界未至 · 禁制重重'}</div><h3>${esc(cur.name)}</h3></div>
      <div class="map-body"><p class="small muted">${esc(cur.desc)}</p><div class="enemy-tags">${cur.enemies.map(e=>`<span class="chip">${esc(e)}</span>`).join('')}<span class="chip gold">特产：${MATS[cur.drop].name}</span></div>
        <button class="btn primary block" data-act="explore" data-map="${cur.id}" ${!unlocked?'disabled':''}>${unlocked?'踏入历练 · 10 精力':`需达到第 ${cur.unlock} 周天`}</button>
      </div>
    </section>
    <div class="section-head"><h2 class="section-title">选择地域</h2><span class="section-note">${totalLevel()}/45 周天</span></div>
    <div class="row-list">${MAPS.map(m=>{const ok=totalLevel()>=m.unlock;return `<button class="map-choice ${selectedMap===m.id?'active':''} ${ok?'':'locked'}" data-act="selectMap" data-map="${m.id}"><div><div class="item-name">${esc(m.name)}</div><div class="item-desc">${ok?esc(m.sub):`解锁条件：第 ${m.unlock} 周天`}</div></div><span class="chip ${ok?'green':''}">${ok?'可前往':'未解锁'}</span></button>`;}).join('')}</div>
  </div>`;
}
function renderFate(){
  const valid=state.eventSlots.filter(Boolean),allDone=!valid.length;
  return `<div class="tab-page">
    <div class="section-head"><h2 class="section-title">红尘机缘</h2><span class="section-note">已了结 ${state.stats.events} 段因缘</span></div>
    <div class="callout">命里有时终须有。你的每一次取舍，都会改变道途走向；部分选项需要丹药或灵石。</div>
    ${state.eventSlots.map((id,idx)=>{
      if(!id)return `<div class="done-card"><div class="serif" style="font-size:18px;color:var(--color-text)">此段因缘已了</div><div class="tiny" style="margin-top:4px">前尘已记入修行手札</div></div><div style="height:9px"></div>`;
      const ev=EVENTS.find(e=>e.id===id)||EVENTS[0];
      return `<article class="card event-card"><div class="event-head"><h3>${esc(ev.title)}</h3><span class="chip red">${esc(ev.tag)}</span></div><div class="event-body"><p>${esc(ev.text)}</p>${ev.choices.map((c,ci)=>{const affordable=!c.cost||state.stones>=c.cost;return `<button class="choice-btn" data-act="chooseEvent" data-slot="${idx}" data-choice="${ci}" ${(!affordable||(c.need&&!c.need(state)))?'disabled':''}><span>${esc(c.label)}<small>${esc(c.detail)}</small></span><span class="choice-arrow">›</span></button>`;}).join('')}</div></article>`;
    }).join('')}
    <button class="btn ${allDone?'primary':'soft'} block" data-act="refreshEvents" style="margin-top:6px">${allDone?'再寻三段新机缘':'换一批天机'} · ${allDone&&Date.now()-state.lastEventRefresh>60000?0:8} 灵石</button>
    <p class="tiny muted" style="text-align:center;margin-top:7px">全部机缘了结后，距上次换签满一分钟可免费再寻</p>
  </div>`;
}
function renderCave(){
  return `<div class="tab-page">
    <div class="subtabs"><button class="${caveTab==='alchemy'?'active':''}" data-act="caveSub" data-sub="alchemy">丹房</button><button class="${caveTab==='farm'?'active':''}" data-act="caveSub" data-sub="farm">灵田</button><button class="${caveTab==='shop'?'active':''}" data-act="caveSub" data-sub="shop">坊市</button></div>
    ${caveTab==='alchemy'?renderAlchemy():caveTab==='farm'?renderFarm():renderShop()}
  </div>`;
}
function renderAlchemy(){
  const bonus=getRoot().craftBonus;
  return `<section class="card furnace-card brackets"><div class="eyebrow" style="color:var(--color-muted)">地火温养 · 一炉一乾坤</div>
    <svg class="furnace-svg" viewBox="0 0 130 118" aria-hidden="true"><path d="M49 92c-9-14 6-24 0-36 12 7 13 19 16 23-1-17 10-24 9-35 13 14 18 33 7 48" fill="rgba(170,59,43,.22)"/><path d="M36 48h58l9 17-7 29H34l-7-29Z" fill="#314b40"/><path d="M31 55h68M39 39h52l3 9H36Z" fill="#233b32"/><path d="M44 40c-5-15 9-16 5-29M65 40c7-14-5-22 2-33M86 40c-4-12 7-17 3-25" fill="none" stroke="#a78f68" stroke-width="3" stroke-linecap="round" opacity=".65"/><circle cx="65" cy="71" r="10" fill="none" stroke="#c6a05b" stroke-width="1.5"/><path d="M38 94h54" stroke="#233b32" stroke-width="7" stroke-linecap="round"/></svg>
    <h3 style="font-size:20px;margin-top:4px">青铜八卦炉</h3><p class="tiny muted">${bonus?'木火灵根庇佑：三成药率额外多出一炉':'火候得当，丹成自有天香'}</p></section>
  <div class="section-head"><h2 class="section-title">丹方</h2><span class="section-note">已炼丹 ${state.stats.crafts} 次</span></div>
  ${RECIPES.map(r=>{const p=PILLS[r.out];return `<div class="list-item"><div class="item-glyph">${p.glyph}</div><div class="item-main"><div class="item-name">${p.name}<span class="tiny muted"> · 持有 ${countBag(p.id)}</span></div><div class="item-desc">${r.hint} · ${p.desc}</div><div class="recipe-cost" style="justify-content:flex-start;margin-bottom:0">${Object.entries(r.cost).map(([k,n])=>`<span class="chip ${countBag(k)>=n?'green':''}">${MATS[k].name} ${countBag(k)}/${n}</span>`).join('')}</div></div><button class="btn sm ${canAffordCost(r.cost)?'ink':''}" data-act="craft" data-recipe="${r.id}" ${canAffordCost(r.cost)?'':'disabled'}>开炉</button></div>`;}).join('')}`;
}
function renderFarm(){
  return `<div class="callout">洞府灵田无需种子，布下聚灵阵即可持续催生。离线期间灵药同样会成熟。</div>
  <div class="farm-grid">${state.farms.map((f,i)=>{const t=FARM_TYPES.find(x=>x.type===f.type)||FARM_TYPES[0];const left=Math.max(0,Math.ceil((f.readyAt-Date.now())/1000));const planted=f.plantedAt>0;return `<div class="farm-plot"><div class="soil-icon" aria-hidden="true"></div><div class="item-main"><div class="item-name">第 ${i+1} 畦 · ${t.name}</div><div class="item-desc">${planted?(left>0?`约 <b data-farm-timer="${i}">${left}</b> 秒后成熟`:'灵药成熟，灵光四溢'):t.hint}</div></div>${!planted?`<button class="btn sm ink" data-act="plantFarm" data-plot="${i}">播种</button>`:left<=0?`<button class="btn sm primary" data-act="harvestFarm" data-plot="${i}">收取</button>`:`<span class="chip green">生长中</span>`}</div>`;}).join('')}</div>`;
}
function renderShop(){
  return `<div class="section-head"><h2 class="section-title">百宝坊市</h2><span class="section-note">童叟无欺 · 灵石结算</span></div>
  <h3 class="serif small muted" style="margin:8px 2px">丹药柜台</h3>
  ${SHOP_PILLS.map(id=>{const p=PILLS[id];return `<div class="list-item"><div class="item-glyph">${p.glyph}</div><div class="item-main"><div class="item-name">${p.name}<span class="tiny muted"> · 有 ${countBag(id)}</span></div><div class="item-desc">${p.desc}</div></div><button class="btn sm" data-act="buyPill" data-id="${id}" ${state.stones<p.price?'disabled':''}>${p.price} 灵石</button></div>`;}).join('')}
  <h3 class="serif small muted" style="margin:14px 2px 7px">法器兵刃</h3>
  ${SHOP_EQUIPS.map(id=>{const t=EQUIP_TEMPLATES[id],owned=ownsEquipTemplate(id);return `<div class="list-item"><div class="item-glyph">${t.glyph}</div><div class="item-main"><div class="item-name">${t.name}</div><div class="item-desc">${t.desc}</div></div><button class="btn sm" data-act="buyEquip" data-id="${id}" ${state.stones<t.price||owned?'disabled':''}>${owned?'已持有':t.price+' 灵石'}</button></div>`;}).join('')}
  <h3 class="serif small muted" style="margin:14px 2px 7px" id="shopTechs">功法传承</h3>
  ${SHOP_TECHS.map(id=>{const t=TECHNIQUES[id],owned=state.techniques.includes(id);return `<div class="list-item"><div class="item-glyph">${t.short.slice(0,1)}</div><div class="item-main"><div class="item-name">${t.name}</div><div class="item-desc">${t.desc}</div></div><button class="btn sm ${!owned?'primary':''}" data-act="${owned?'equipTech':'buyTech'}" data-id="${id}" ${!owned&&state.stones<t.price?'disabled':''}>${owned?'主修':t.price+' 灵石'}</button></div>`;}).join('')}`;
}
function renderBag(){
  const filters=[['all','全部'],['pill','丹药'],['equip','法器'],['mat','材料'],['log','手札与成就']];
  let content='';
  if(bagFilter==='all'||bagFilter==='pill'){
    content+=`<div class="section-head"><h2 class="section-title">丹药</h2><span class="section-note">点击即可服用</span></div>`;
    const pills=Object.keys(PILLS).filter(id=>countBag(id)>0);
    content+=pills.length?`<div class="row-list" style="margin-bottom:14px">${pills.map(id=>{const p=PILLS[id];return `<div class="list-item"><div class="item-glyph">${p.glyph}</div><div class="item-main"><div class="item-name">${p.name} ×${countBag(id)}</div><div class="item-desc">${p.desc}</div></div><button class="btn sm ink" data-act="usePill" data-id="${id}" ${p.use==='break'?'disabled':''}>${p.use==='break'?'破境时用':'服用'}</button></div>`;}).join('')}</div>`:'<div class="empty-state small">囊中空空，去丹房炼一炉丹吧。</div>';
  }
  if(bagFilter==='all'||bagFilter==='equip'){
    content+=`<div class="section-head"><h2 class="section-title">身上法器</h2><span class="section-note">点击卸下</span></div><div class="equip-grid">${['weapon','robe','accessory'].map((slot,i)=>{const u=state.equips[slot],it=state.bagEquips.find(x=>x.uid===u),t=it&&EQUIP_TEMPLATES[it.itemId];return `<button class="equip-slot" data-act="unequip" data-slot="${slot}" ${it?'':'disabled'}><b>${t?t.name:['兵刃','法衣','配饰'][i]}</b><span>${t?'已穿戴 · 点击卸下':'空槽位'}</span></button>`;}).join('')}</div>`;
    const eqs=state.bagEquips.filter(x=>!Object.values(state.equips).includes(x.uid));
    content+=eqs.length?`<div class="row-list" style="margin-top:9px">${eqs.map(it=>{const t=EQUIP_TEMPLATES[it.itemId];return `<div class="list-item"><div class="item-glyph">${t.glyph}</div><div class="item-main"><div class="item-name">${t.name}</div><div class="item-desc">${t.desc}</div></div><button class="btn sm ink" data-act="equipItem" data-uid="${it.uid}">穿戴</button></div>`;}).join('')}</div>`:`<div class="tiny muted" style="margin:9px 0 14px;text-align:center">包裹内暂无备用法器，历练与坊市均可获得。</div>`;
  }
  if(bagFilter==='all'||bagFilter==='mat'){
    content+=`<div class="section-head"><h2 class="section-title">天材地宝</h2><button class="btn sm soft" data-act="sellMats">出售全部材料</button></div><div class="row-list" style="margin-bottom:14px">${Object.entries(MATS).map(([id,m])=>`<div class="list-item"><div class="item-glyph">${m.glyph}</div><div class="item-main"><div class="item-name">${m.name} ×${countBag(id)}</div><div class="item-desc">坊市收购价 ${m.price} 灵石 / 份</div></div><button class="btn sm soft" data-act="sellOne" data-id="${id}" ${countBag(id)<1?'disabled':''}>卖 1 份</button></div>`).join('')}</div>`;
  }
  if(bagFilter==='all'||bagFilter==='log'){
    content+=`<div class="section-head"><h2 class="section-title">道途成就</h2><span class="section-note">${state.achievements.length}/${ACHIEVEMENTS.length}</span></div><div class="badge-wall">${ACHIEVEMENTS.map(a=>`<div class="badge-card ${state.achievements.includes(a.id)?'':'locked'}"><strong>${state.achievements.includes(a.id)?'「'+a.name+'」':a.name}</strong><span class="tiny muted">${a.desc} · 奖 ${a.reward}</span></div>`).join('')}</div>`;
    content+=`<div class="section-head"><h2 class="section-title">生平手札</h2><span class="section-note">最近 ${Math.min(30,state.logs.length)} 事</span></div>${state.logs.slice(0,30).map(l=>`<div class="log-paper"><time>${esc(l.time)}</time>${esc(l.text)}</div>`).join('')||'<div class="empty-state small">尚无记录。</div>'}`;
  }
  return `<div class="tab-page"><div class="scroll-strip">${filters.map(([id,n])=>`<button class="pill-tab ${bagFilter===id?'active':''}" data-act="bagFilter" data-filter="${id}">${n}</button>`).join('')}</div>${content}</div>`;
}

/* ==================== 核心玩法 ==================== */
function manualCultivate(ev){
  if(actionLock)return;actionLock=true;setTimeout(()=>actionLock=false,420);
  cultivateOnce(true,ev?.clientX,ev?.clientY);
}
function cultivateOnce(manual=false,x,y){
  const st=stats(),gain=Math.round((15+totalLevel()*2.6)*st.qiMult*(.88+Math.random()*.26));
  addQi(gain);state.stats.cultivations++;state.mp=Math.min(st.maxMp,state.mp+4);state.hp=Math.min(st.maxHp,state.hp+st.maxHp*.025);
  if(manual||state.stats.cultivations%5===0)sound('tap');
  if(manual){floatGain(`修为 +${fmt(gain)}`,x||innerWidth/2,y||innerHeight*.38);if(Math.random()<.07){const insight=Math.round(gain*1.5);addQi(insight);toast('心有所悟，灵光一闪！额外获得修为');}}
  saveAndHeader();updateCultWidgets();
}
function toggleAuto(){
  state.cultModeAuto=!state.cultModeAuto;
  if(autoTimer){clearInterval(autoTimer);autoTimer=null;}
  if(state.cultModeAuto){autoTimer=setInterval(()=>cultivateOnce(false),2300);toast('已开启自动吐纳，每隔数息自动运转周天');}
  else toast('已停止自动吐纳');
  saveAndHeader();renderGame();
}
function rest(){
  const st=stats(),needHp=st.maxHp-state.hp,needMp=st.maxMp-state.mp;
  if(needHp<1&&needMp<1){toast('气血灵力充盈，无需调息');return;}
  if(state.stones<5){toast('调息丹香需 5 灵石');return;}
  state.stones-=5;state.hp=st.maxHp;state.mp=st.maxMp;state.energy=Math.min(100,state.energy+10);
  addLog('焚香静坐调息，气血与灵力完全恢复。');saveAndHeader();sound('success');toast('气血、灵力尽复，精力 +10');renderGame();
}
function breakChance(usePill){
  const root=getRoot();let c=state.layer===9?.54:Math.max(.62,.9-state.layer*.018);
  c+=(root.id==='heaven'?.07:root.id==='chaos'?.04:root.id==='mortal'?-.04:0);
  if(usePill)c+=.2;return Math.min(.97,c);
}
function openBreakModal(){
  if(state.qi<qiMax()){toast('修为尚未圆满');return;}
  const info=breakInfoView();
  openModal(`<div class="modal-head"><h2>${info.title}</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body">
    <div class="card brackets"><div class="eyebrow" style="color:var(--color-muted)">天机推演</div><h3 style="font-size:23px;margin-top:4px">${REALMS[state.realm].name} ${state.layer} 层 → ${info.next}</h3><p class="small muted" style="margin-top:5px">${state.layer===9?'大境界破境需度三重雷劫，失败将损耗三成修为并受伤。':'小境界冲关失败仅损耗部分修为，可重整旗鼓再来。'}</p></div>
    <div class="toggle-row"><div><b>服用破境丹</b><div class="tiny muted">成功率 +20% · 现有 ${countBag('foundationPill')} 枚</div></div><button class="switch" id="pillSwitch" aria-pressed="false" aria-label="使用破境丹" ${countBag('foundationPill')?'':'disabled'}></button></div>
    <div style="display:flex;justify-content:space-between;padding:16px 2px 4px;align-items:baseline"><span>当前成功率</span><strong class="serif accent-text" id="breakChanceText" style="font-size:32px">${Math.round(breakChance(false)*100)}%</strong></div>
  </div><div class="modal-foot"><button class="btn primary block" id="confirmBreak">引动灵力 · 开始破境</button></div>`);
  let usePill=false;const sw=$('#pillSwitch');sw.onclick=()=>{usePill=!usePill;sw.setAttribute('aria-pressed',String(usePill));$('#breakChanceText').textContent=Math.round(breakChance(usePill)*100)+'%';};
  $('#confirmBreak').onclick=()=>startBreakthrough(usePill);
}
function breakInfoView(){return {title:state.layer===9?'大境天劫':'冲击瓶颈',next:state.layer===9?(state.realm<8?REALMS[state.realm+1].name+' 1 层':'白日飞升'):REALMS[state.realm].name+' '+(state.layer+1)+' 层'};}
function startBreakthrough(usePill){
  if(usePill)removeBag('foundationPill',1);
  const chance=breakChance(usePill),major=state.layer===9,steps=major?3:1;let stage=0;
  const modal=$('#modalRoot .modal-sheet');modal.querySelector('.modal-body').innerHTML=`<div style="text-align:center;padding:10px 0"><div class="eyebrow" style="color:var(--color-accent)">${major?'九霄雷云汇聚':'灵气冲脉开海'}</div><h3 class="serif" style="font-size:25px;margin-top:6px" id="tribTitle">静心凝神，摒除杂念</h3><div class="trib-steps" id="tribSteps">${Array.from({length:steps},(_,i)=>`<div class="trib-step ${i===0?'active':''}">${major?'第'+(i+1)+'重':'冲关'}</div>`).join('')}</div><p class="small muted" id="tribLog">灵力沿周天经脉奔涌，切勿心浮气躁……</p></div>`;
  modal.querySelector('.modal-foot').innerHTML='<button class="btn block" disabled>天道运行中，请稍候</button>';
  const success=Math.random()<chance;stage=0;
  function advance(){
    stage++;
    const stepsEl=modal.querySelectorAll('.trib-step');stepsEl.forEach((el,i)=>{el.className='trib-step '+(i<stage-1?'done':i===stage-1?'active':'')});
    const msgs=major?['第一道天雷落下，护体灵光大震！','第二道紫霄神雷淬炼道基，衣衫尽碎！','最后一道心魔劫至，守住本心！']:['真元冲击玄关，经脉微微发烫……'];
    if(stage<=steps){$('#tribTitle').textContent=major?`第 ${stage} 重雷劫降临`:'破境关键时刻';$('#tribLog').textContent=msgs[Math.min(stage-1,msgs.length-1)];sound('hit');tribTimer=setTimeout(advance,major?850:700);}
    else{
      tribTimer=null;stepsEl.forEach(el=>el.className='trib-step done');
      if(success){
        state.qi=0;
        if(state.layer<9){state.layer++;}else if(state.realm<8){state.realm++;state.layer=1;state.stats.ascended=false;}else{state.stats.ascended=true;state.layer=9;}
        const st=stats();state.hp=st.maxHp;state.mp=st.maxMp;state.energy=100;
        addLog(`渡劫功成！境界突破至${breakInfoTitleAfter()}，道基愈发稳固。`);sound('break');saveAndHeader();renderGame();
        openModal(`<div class="modal-body" style="text-align:center;padding-top:30px"><div class="intro-seal">破</div><div class="eyebrow" style="color:var(--color-accent)">天人合一 · 道基永固</div><h2 style="font-size:32px;margin-top:8px">${esc(breakInfoTitleAfter())}</h2><p class="muted small" style="margin:12px 0 24px">瓶颈已破，周身灵气灌体。<br>气血、灵力、精力已完全恢复。</p>${state.stats.ascended?'<div class="callout">你已登临渡劫之巅，可选择继续镇守人间、打磨圆满之境，亦可重开一世。</div>':''}<button class="btn primary block" data-close="1">稳固境界</button></div>`,true);
      }else{
        state.qi=Math.round(state.qi*(major?.7:.65));const loss=Math.round(stats().maxHp*(major?.28:.15));hurt(loss);if(state.hp<1)state.hp=1;
        addLog(`冲关失利，灵力反噬损伤气血 ${loss}，但道心仍在。`);saveAndHeader();renderGame();sound('hit');
        openModal(`<div class="modal-body" style="text-align:center;padding-top:28px"><div class="intro-seal" style="background:#695f52">劫</div><h2 style="font-size:27px">功亏一篑</h2><p class="small muted" style="margin:12px 0 22px">天劫散去，你强稳住翻腾的气血。<br>损失部分修为与 ${loss} 点气血，留得青山在，不怕没柴烧。</p><button class="btn primary block" data-close="1">回洞府疗伤</button></div>`,true);
      }
    }
  }
  tribTimer=setTimeout(advance,500);
}
function breakInfoTitleAfter(){return `${REALMS[state.realm].name} ${state.layer} 层`;}

/* ==================== 历练与战斗 ==================== */
function explore(mapId){
  const m=MAPS[mapId];if(totalLevel()<m.unlock){toast('境界不足，禁制挡住了去路');return;}
  if(state.energy<10){toast('精力不足，可先静心调息或稍候片刻');return;}
  state.energy-=10;state.stats.battles++;
  const roll=Math.random();
  if(roll<.68){startBattle(m);}
  else if(roll<.86){
    const n=rnd(3,6);bagAdd(m.drop,n);if(m.id===0)bagAdd('herb',2);addQi(qiMax()*.06);
    addLog(`在${m.name}避过妖兽耳目，采得${MATS[m.drop].name} ×${n}。`);sound('success');saveAndHeader();renderGame();
    openModal(`<div class="modal-head"><h2>野外收获</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="empty-state"><span class="big-glyph">得</span><h3 class="serif" style="font-size:22px">${esc(m.name)} · 寻药</h3><p class="small" style="margin-top:8px">你在一处背阴石缝找到成片灵药，采得 <b>${MATS[m.drop].name} ×${n}</b>，顺带参悟山中灵气，修为略有增长。</p></div></div><div class="modal-foot"><button class="btn primary block" data-close="1">收入囊中</button></div>`);
  }else{
    const stones=rnd(18,38)+m.id*15;state.stones+=stones;addLog(`在${m.name}遇到一位云游散修，相谈甚欢，获赠灵石 ${stones}。`);saveAndHeader();renderGame();
    openModal(`<div class="modal-head"><h2>途中巧遇</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="empty-state"><span class="big-glyph">缘</span><h3 class="serif" style="font-size:22px">${esc(m.name)} · 散修论道</h3><p class="small" style="margin:8px 0 0">你与一位云游散修煮酒论道，临别获赠盘缠 <b class="accent-text">灵石 ${stones}</b>。</p></div></div><div class="modal-foot"><button class="btn primary block" data-close="1">继续上路</button></div>`);
  }
  saveAndHeader();
}
function startBattle(m){
  const st=stats(),scale=1+mapScaleIndex(m.id),layerFactor=.85+Math.random()*.38;
  const name=m.enemies[rnd(0,m.enemies.length)];
  const ehp=Math.round((105+totalLevel()*20+m.id*55)*layerFactor*(1+state.realm*.12));
  battle={mapId:m.id,name,maxHp:ehp,hp:ehp,atk:Math.round(st.atk*(.72+scale*.05)),def:Math.round(st.def*(.58+m.id*.07)),logs:[{type:'sys',text:`你在${m.name}遭遇了「${name}」，对方拦住了去路！`}],over:null,defending:false,auto:false,reward:null};
  renderBattleModal();startBattleLoopIfNeeded();
}
function mapScaleIndex(id){return [0,.3,.8,1.5,2.3,3.4][id]||0;}
function renderBattleModal(){
  const st=stats();const b=battle;if(!b)return;
  const pct=Math.max(0,b.hp/b.maxHp*100);
  openModal(`<div class="modal-head"><h2>${b.over?'战斗结束':'狭路相逢'}</h2>${b.over?'<button class="icon-btn" data-act="closeBattle" aria-label="关闭">✕</button>':''}</div>
    <div class="modal-body">
      <div class="battle-arena"><div class="battle-enemy-head"><div><div class="eyebrow">第 ${MAPS[b.mapId].id+1} 域 · ${MAPS[b.mapId].name}</div><div class="enemy-title">${esc(b.name)}</div></div><span class="chip red">战力约 ${Math.round(b.atk*2.4+b.maxHp*.3)}</span></div>
        <div class="enemy-hp-bar"><i style="width:${pct}%"></i></div><div class="tiny" style="color:rgba(255,255,255,.72)">敌方气血 ${Math.max(0,Math.round(b.hp))} / ${b.maxHp}</div>
        <div class="battle-vs"><div><span>我方气血</span><strong>${Math.ceil(state.hp)} / ${st.maxHp}</strong></div><div style="color:var(--color-gold)">对阵</div><div style="text-align:right"><span>灵力 / 攻击</span><strong>${Math.ceil(state.mp)} / ${st.atk}</strong></div></div>
      </div>
      <div class="battle-log" id="battleLog">${b.logs.slice(-12).map(l=>`<p class="${l.type}">${esc(l.text)}</p>`).join('')}</div>
      <p class="tiny muted" style="margin:-2px 0 8px">提示：法术消耗 12 点灵力，守御可减伤并回复灵力。</p>
      ${b.over?`<div class="callout">${b.over==='win'?`斩妖除魔！战利品已收入囊中：灵石 +${b.reward.stones}、修为 +${fmt(b.reward.qi)}${b.reward.extra?'、'+b.reward.extra:''}`:b.over==='flee'?'你成功施展身法脱离战斗，未损分毫。':'你不敌对手，退回洞府调息。损失少量灵石，已保住性命。'}</div>`:''}
      ${!b.over?`<div class="battle-actions"><button class="btn ink" data-bact="attack">挥剑</button><button class="btn primary" data-bact="skill" title="消耗 12 点灵力">法术</button><button class="btn soft" data-bact="defend">守御</button><button class="btn" data-bact="heal">服丹(${countBag('healPill')})</button><button class="btn soft" data-bact="auto">${b.auto?'停止':'自动'}</button><button class="btn soft" data-bact="flee">遁走</button></div>`:`<button class="btn primary block" data-act="${b.over==='win'?'continueBattle':'closeBattle'}">${b.over==='win'?'乘胜追击 · 10 精力':b.over==='flee'?'返回山河':'疗伤回城'}</button>`}
    </div>`);
  const log=$('#battleLog');if(log)log.scrollTop=log.scrollHeight;
}
function openModal(html,center=false){if(!$('#modalRoot .modal-sheet'))$('#modalRoot').innerHTML=`<div class="modal-backdrop" role="presentation"><section class="modal-sheet ${center?'centered':''}" role="dialog" aria-modal="true">${html}</section></div>`;else{$('#modalRoot .modal-sheet').classList.toggle('centered',center);$('#modalRoot .modal-sheet').innerHTML=html;}const f=$('#modalRoot button:not([disabled])');if(f)setTimeout(()=>f.focus({preventScroll:true}),30);}
function closeModal(){if(tribTimer)return;$('#modalRoot').innerHTML='';}
function pushBattle(type,text){battle.logs.push({type,text});}
function startBattleLoopIfNeeded(){
  clearInterval(battleTimer);
  battleTimer=setInterval(()=>{if(!battle||!battle.auto||battle.over){clearInterval(battleTimer);return;}battleAction('attack',true);},1050);
}
function battleAction(act,isAuto=false){
  const b=battle;if(!b||b.over)return;
  const st=stats();b.defending=false;
  if(act==='flee'){
    b.auto=false;if(Math.random()<.72){pushBattle('sys',`你施展身法脱离战局，成功摆脱${b.name}。`);finishBattleOver('flee');}else{pushBattle('foe','去路被死死封住，遁走失败！');enemyTurn();}
  }else if(act==='heal'){
    if(countBag('healPill')<1){toast('没有回春丹了');return;}removeBag('healPill',1);const heal=Math.round(st.maxHp*.48);state.hp=Math.min(st.maxHp,state.hp+heal);pushBattle('me',`你服下回春丹，气血恢复 ${heal}。`);sound('success');enemyTurn();
  }else if(act==='defend'){
    b.defending=true;const mp=Math.round(st.maxMp*.15);state.mp=Math.min(st.maxMp,state.mp+mp);pushBattle('me',`你稳扎下盘运转护体罡气，灵力恢复 ${mp}。`);enemyTurn();
  }else{
    const skill=act==='skill';
    if(skill&&state.mp<12){if(isAuto){battleAction('attack',true);return;}toast('灵力不足，无法施法');return;}
    if(skill)state.mp-=12;
    const isCrit=Math.random()<st.crit+(skill?.05:0),mult=skill?1.78:1;
    const raw=(st.atk*mult*(.88+Math.random()*.26)-b.def*.55)*(isCrit?1.75:1);
    const dmg=Math.max(3,Math.round(raw));b.hp-=dmg;
    pushBattle('me',`${skill?'你掐诀祭出「'+TECHNIQUES[state.technique].short+'」灵剑诀':'你挥剑直取要害'}，${isCrit?'触发暴击！':''}造成 ${dmg} 点伤害。`);sound('hit');
    if(b.hp<=0){b.hp=0;winBattle();renderBattleModal();saveAndHeader();return;}
    enemyTurn();
  }
  if(battle&&battle.auto&&battleTimer===null)startBattleLoopIfNeeded();
  renderBattleModal();saveAndHeader();
}
function enemyTurn(){
  const b=battle;if(!b||b.over)return;
  let raw=Math.max(2,b.atk*(.85+Math.random()*.3)-stats().def*.48);if(b.defending){raw*=.42;b.defending=false;}
  const dmg=Math.round(raw);state.hp-=dmg;pushBattle('foe',`${b.name}发起猛攻，你受到 ${dmg} 点伤害。`);
  if(state.hp<=0){
    state.hp=0;const loss=Math.min(state.stones,Math.max(5,Math.round(state.stones*.08)));state.stones-=loss;
    state.hp=Math.round(stats().maxHp*.4);state.mp=Math.round(stats().maxMp*.4);b.over='lose';b.auto=false;
    pushBattle('sys',`你不慎落败，捏碎遁符逃回洞府。遗失灵石 ${loss}，已在洞府苏醒。`);
    addLog(`在${MAPS[b.mapId].name}败于${b.name}，损失灵石 ${loss}，保住性命。`);closeBattleLoop();
  }
}
function winBattle(){
  const b=battle,m=MAPS[b.mapId];b.over='win';b.auto=false;closeBattleLoop();
  const stones=rnd(22+m.id*12,46+m.id*22),qi=qiMax()*(.12+Math.random()*.08),dropN=rnd(1,3);
  bagAdd(m.drop,dropN);state.stones+=stones;addQi(qi);state.stats.kills++;
  let extra=`${MATS[m.drop].name} ×${dropN}`;
  if(Math.random()<.18){bagAdd('qiPill',1);extra+='、聚气散 ×1';}
  const equipDrops=['sword1','robe1','ring1','sword2','robe2','sword3'];if(Math.random()<.11){const id=equipDrops[Math.min(equipDrops.length-1,m.id+rnd(0,1))];giveItem(id);extra+=`、${EQUIP_TEMPLATES[id].name}！`;}
  b.reward={stones,qi,extra};pushBattle('sys',`你击败了${b.name}！灵石 +${stones}，材料与战利品已收好。`);addLog(`在${m.name}击败${b.name}，获灵石 ${stones} 与${extra}。`);
  sound('success');state.hp=Math.min(stats().maxHp,state.hp+stats().maxHp*.12);saveAndHeader();
}
function finishBattleOver(type){battle.over=type;battle.auto=false;closeBattleLoop();renderBattleModal();}
function closeBattleLoop(){clearInterval(battleTimer);battleTimer=null;}
function closeBattle(){if(!battle||!battle.over){toast('战斗中需先尝试遁走，或分出胜负');return;}closeBattleLoop();battle=null;$('#modalRoot').innerHTML='';saveAndHeader();renderGame();}

/* ==================== 机缘、洞府、背包操作 ==================== */
function chooseEvent(slot,choiceIndex){
  const id=state.eventSlots[slot];if(!id)return;const ev=EVENTS.find(e=>e.id===id);const c=ev?.choices[choiceIndex];if(!c)return;
  const result=c.run(state);state.eventSlots[slot]=null;state.stats.events++;addLog(`【${ev.title}】${result}`);saveAndHeader();sound('success');toast(result.length>26?result.slice(0,26)+'…':result);renderGame();
  setTimeout(()=>{if(currentTab==='fate')openResultNote(ev.title,result);},120);
}
function openResultNote(title,text){
  // 机缘结果直接在独立手卷弹窗展示，避免一闪而过的 toast 看不清
  openModal(`<div class="modal-head"><h2>${esc(title)} · 因果落定</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="card brackets"><p style="font-family:var(--font-display);font-size:16px;line-height:1.85">${esc(text)}</p></div><button class="btn primary block" data-close="1">记下这段因缘</button></div>`);
}
function refreshEvents(){
  const allDone=!state.eventSlots.some(Boolean),free=allDone&&Date.now()-state.lastEventRefresh>60000,cost=free?0:8;
  if(state.stones<cost){toast('灵石不足，无法卜算新机缘');return;}
  state.stones-=cost;state.lastEventRefresh=Date.now();
  const pool=[...EVENTS].sort(()=>Math.random()-.5);state.eventSlots=pool.slice(0,3).map(e=>e.id);saveAndHeader();sound('tap');renderGame();
}
function craft(id){
  const r=RECIPES.find(x=>x.id===id);if(!r||!canAffordCost(r.cost))return;
  Object.entries(r.cost).forEach(([k,n])=>removeBag(k,n));let n=1;if(getRoot().craftBonus&&Math.random()<.3)n=2;
  bagAdd(r.out,n);state.stats.crafts++;addLog(`丹炉火候纯青，炼成${PILLS[r.out].name} ×${n}。`);saveAndHeader();sound('success');toast(`丹成！${PILLS[r.out].name} +${n}`);renderGame();
}
function plantFarm(i){const f=state.farms[i],t=FARM_TYPES.find(x=>x.type===f.type);if(!f||f.plantedAt)return;f.plantedAt=Date.now();f.readyAt=f.plantedAt+t.seconds*1000;saveState();renderGame();toast(`已种下${t.name}`);}
function harvestFarm(i){const f=state.farms[i],t=FARM_TYPES.find(x=>x.type===f.type);if(!f||!f.plantedAt||Date.now()<f.readyAt)return;const n=rnd(t.yield[0],t.yield[1]);bagAdd(f.type,n);f.plantedAt=0;f.readyAt=0;addLog(`灵田丰收，收获${t.name} ×${n}。`);saveAndHeader();sound('success');toast(`收获 ${t.name} ×${n}`);renderGame();}
function buyPill(id){const p=PILLS[id];if(!p||state.stones<p.price)return;state.stones-=p.price;bagAdd(id,1);saveAndHeader();toast(`购得${p.name} ×1`);renderGame();}
function buyEquip(id){const t=EQUIP_TEMPLATES[id];if(!t||state.stones<t.price||ownsEquipTemplate(id))return;state.stones-=t.price;giveItem(id);addLog(`在坊市购入法器「${t.name}」，已收入行囊。`);saveAndHeader();sound('success');toast(`购得${t.name}`);renderGame();}
function buyTech(id){const t=TECHNIQUES[id];if(!t||state.techniques.includes(id)||state.stones<t.price)return;state.stones-=t.price;state.techniques.push(id);state.technique=id;addLog(`购得功法传承「${t.name}」，当即改换主修。`);saveAndHeader();sound('success');toast(`习得${t.name}`);renderGame();}
function equipTech(id){if(!state.techniques.includes(id))return;state.technique=id;saveAndHeader();sound('tap');toast(`已改主修《${TECHNIQUES[id].name}》`);renderGame();}
function usePill(id){
  const p=PILLS[id];if(!p||countBag(id)<1)return;const st=stats();
  if(p.use==='break'){toast('破境丹请在冲击瓶颈时服用');return;}
  if(p.use==='heal'&&state.hp>=st.maxHp-1){toast('气血充盈，留着保命用吧');return;}
  removeBag(id,1);
  if(p.use==='cult'){const g=qiMax()*.28;addQi(g);toast(`服用聚气散，修为 +${fmt(g)}`);}
  if(p.use==='heal'){const h=Math.round(st.maxHp*.48);state.hp=Math.min(st.maxHp,state.hp+h);toast(`气血恢复 ${h}`);}
  if(p.use==='mp'){state.mp=Math.min(st.maxMp,state.mp+st.maxMp*.65);state.energy=Math.min(100,state.energy+8);toast('灵力与精力得到补充');}
  if(p.use==='body'){state.permaAtk=(state.permaAtk||0)+3;state.permaHp=(state.permaHp||0)+18;state.hp+=18;addLog('服下一枚金髓丸洗髓伐骨，攻击永久 +3、气血上限 +18。');toast('洗髓成功，道基更进一分！');}
  sound('success');saveAndHeader();renderGame();
}
function equipItem(id){const it=state.bagEquips.find(x=>x.uid===id);if(!it)return;const t=EQUIP_TEMPLATES[it.itemId];state.equips[t.slot]=it.uid;saveAndHeader();renderGame();}
function unequip(slot){if(!state.equips[slot])return;state.equips[slot]=null;saveAndHeader();renderGame();}
function sellOne(id){if(countBag(id)<1)return;removeBag(id,1);state.stones+=MATS[id].price;saveAndHeader();renderGame();}
function sellMats(){
  let total=0;Object.entries(MATS).forEach(([id,m])=>{const n=countBag(id);total+=n*m.price;state.bag[id]=0;});
  if(!total){toast('背包里没有可出售的材料');return;}state.stones+=total;addLog(`将多余材料打包售予坊市，获得灵石 ${total}。`);saveAndHeader();toast(`材料售出，灵石 +${total}`);renderGame();
}

/* ==================== 创角、设置与存档 ==================== */
function randomRootDraft(){
  const pool=['heaven','thunder','dual','woodfire','triple','chaos','mortal'],weights=[4,11,15,15,22,4,29];
  const pick=()=>{let r=Math.random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return ROOTS.find(x=>x.id===pool[i]);}return ROOTS[6];};
  const arr=[];while(arr.length<3){const r=pick();if(!arr.some(x=>x.id===r.id))arr.push(r);}return arr;
}
function renderOnboarding(){
  if(!draft)draft={name:randomName(),originId:'orphan',roots:randomRootDraft(),rootId:null,rolls:2};
  const roots=draft.roots.map(r=>`<button class="root-option ${draft.rootId===r.id?'selected':''}" data-root="${r.id}"><span class="root-grade" style="color:${r.color}">${r.name}</span><span><b class="small">${r.grade} · 修炼 ×${r.qi}</b><span style="display:block;font-size:11px;color:var(--color-muted)">${r.desc}</span></span></button>`).join('');
  openModal(`<div class="modal-body" style="padding-top:22px">
    <div class="intro-hero"><div class="intro-seal">尘</div><h1>尘缘问道</h1><p>一卷凡尘 · 万古长生</p></div>
    <label class="field-label" for="playerName">你的道号</label><div class="name-row"><input class="text-input" id="playerName" maxlength="10" value="${esc(draft.name)}" placeholder="输入 1–10 个字"><button class="btn sm soft" id="randName">换名</button></div>
    <div class="field-label">出身来历</div><div class="origin-grid">${ORIGINS.map(o=>`<button class="select-card ${draft.originId===o.id?'selected':''}" data-origin="${o.id}"><strong>${o.name}</strong><span>${o.perk}</span></button>`).join('')}</div>
    <div class="inline-row" style="margin-top:14px;margin-bottom:7px"><span class="field-label" style="margin:0">天赐灵根</span><button class="btn sm soft" id="rerollRoots" ${draft.rolls<=0?'disabled':''}>测灵盘重测（余 ${draft.rolls} 次）</button></div>
    <div class="root-grid">${roots}</div>
    <div class="callout" style="margin-top:13px;margin-bottom:4px">竖屏单机文字修真 · 支持自动存档与离线修炼<br>建议先修炼攒满周天，再冲击瓶颈突破境界。</div>
  </div><div class="modal-foot"><button class="btn primary block" id="startGame" ${draft.rootId?'':'disabled'}>${draft.rootId?'踏入仙途 · 开始修行':'请先择一道灵根'}</button></div>`,false);$('#modalRoot .modal-sheet').classList.add('onboarding');
}
function randomName(){const a=['云','青','长','玄','清','照','问','临','知','扶','九','惊'],b=['澜','微','衍','尘','霄','月','岚','渊','雪','梧','真','川'];return a[rnd(0,a.length-1)]+b[rnd(0,b.length-1)]+(Math.random()<.4?a[rnd(0,a.length-1)]:'');}
function startNewGame(){
  const name=($('#playerName')?.value||draft.name).trim().slice(0,10);if(!name){toast('请给自己取一个道号');return;}if(!draft.rootId){toast('请先选择灵根');return;}
  state=createDefaultState();state.created=true;state.name=name;state.originId=draft.originId;state.rootId=draft.rootId;
  const o=getOrigin();state.stones=o.stones;Object.entries(o.bag).forEach(([k,n])=>bagAdd(k,n));
  const st=stats();state.hp=st.maxHp;state.mp=st.maxMp;state.soundOn=true;
  addLog(`生于${o.name}之身，测得${getRoot().name}，拜入修行之路，道号「${name}」。`);draft=null;
  $('#modalRoot').innerHTML='';currentTab='cult';saveAndHeader();renderGame();sound('break');
  toast('欢迎来到尘缘问道！先点「打坐吐纳」积攒修为');
  if(state._offline)delete state._offline;
}
function openSettings(){
  const s=state;
  openModal(`<div class="modal-head"><h2>设置与存档</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">
    <div class="toggle-row"><div><b>古风音效</b><div class="tiny muted">使用本地合成音效，无外部音频</div></div><button class="switch" id="soundSwitch" aria-pressed="${s.soundOn!==false}" aria-label="古风音效"></button></div>
    <div class="toggle-row"><div><b>自动吐纳</b><div class="tiny muted">每 2.3 秒修炼一次，切页仍会运行</div></div><button class="switch" id="autoSwitch" aria-pressed="${!!s.cultModeAuto}" aria-label="自动吐纳"></button></div>
    <div class="callout" style="margin-top:12px">游戏在每次操作后自动写入当前浏览器存档。离线再次打开时，最多结算 8 小时吐纳修为与精力恢复。清理浏览器数据可能使存档丢失，重要进度建议导出备份。</div>
    <div class="row-list">
      <button class="btn block" data-sact="manualSave">立即手动保存</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-sact="export">导出存档文件</button><button class="btn" data-sact="import">导入存档</button></div>
      <button class="btn soft block" data-sact="help">玩法与快捷键说明</button>
      <button class="btn block" style="color:var(--color-danger);border-color:rgba(170,45,37,.3)" data-sact="reset">重开一世（清除当前进度）</button>
    </div>
  </div>`);
  $('#soundSwitch').onclick=()=>{state.soundOn=!(state.soundOn!==false);$('#soundSwitch').setAttribute('aria-pressed',String(state.soundOn));saveAndHeader();if(state.soundOn)sound('success');};
  $('#autoSwitch').onclick=()=>{toggleAuto();$('#autoSwitch').setAttribute('aria-pressed',String(state.cultModeAuto));};
}
function openHelp(){
  openModal(`<div class="modal-head"><h2>修行指南</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body small" style="line-height:1.85">
    <p><b>1. 修行冲关</b><br>打坐吐纳攒满修为后，点「冲击瓶颈」或「渡劫破境」。破境丹可在洞府炼丹，提高成功率 20%。</p>
    <p style="margin-top:10px"><b>2. 历练与装备</b><br>历练消耗精力，精力会随时间自动恢复。战斗中法术伤害高但耗灵力，守御能减伤并回灵。获得的法器在行囊穿戴。</p>
    <p style="margin-top:10px"><b>3. 洞府经营</b><br>灵田种植材料，丹房炼制丹药，坊市购买功法、丹药与法器。出售材料能快速换取灵石。</p>
    <p style="margin-top:10px"><b>4. 桌面键盘</b><br>数字键 1–5 切换主菜单，空格键吐纳（弹窗打开时无效），Esc 关闭非战斗弹窗。</p>
    <button class="btn primary block" data-close="1" style="margin-top:16px">明白</button></div>`);
}
function confirmReset(){
  openModal(`<div class="modal-head"><h2>重开一世？</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout" style="border-color:var(--color-accent)">当前「${esc(state.name)}」的修为、法器与灵石都将被清除。此操作不可撤销，建议先导出存档。</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-close="1">取消</button><button class="btn primary" id="confirmResetBtn">确认重开</button></div></div>`,true);
  $('#confirmResetBtn').onclick=()=>{localStorage.removeItem(SAVE_KEY);clearInterval(autoTimer);autoTimer=null;closeBattleLoop();battle=null;draft=null;state=createDefaultState();$('#modalRoot').innerHTML='';renderHeader();renderNav();renderOnboarding();};
}
function exportSave(){
  saveState();const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=`尘缘问道_${state.name}_${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('存档文件已导出');
}

/* ==================== 事件绑定与计时器 ==================== */
$('#bottomNav').addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(!b||!state.created)return;currentTab=b.dataset.nav;sound('tap');renderGame();});
$('#appMain').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.act;
  if(a==='cultivate')manualCultivate(e);
  else if(a==='openBreak')openBreakModal();
  else if(a==='toggleAuto')toggleAuto();
  else if(a==='rest')rest();
  else if(a==='goShopTech'){currentTab='cave';caveTab='shop';renderGame();setTimeout(()=>$('#shopTechs')?.scrollIntoView({behavior:'smooth',block:'start'}),80);}
  else if(a==='selectMap'){selectedMap=Number(b.dataset.map);renderGame();}
  else if(a==='explore')explore(Number(b.dataset.map));
  else if(a==='chooseEvent')chooseEvent(Number(b.dataset.slot),Number(b.dataset.choice));
  else if(a==='refreshEvents')refreshEvents();
  else if(a==='caveSub'){caveTab=b.dataset.sub;renderGame();}
  else if(a==='craft')craft(b.dataset.recipe);
  else if(a==='plantFarm')plantFarm(Number(b.dataset.plot));
  else if(a==='harvestFarm')harvestFarm(Number(b.dataset.plot));
  else if(a==='buyPill')buyPill(b.dataset.id);
  else if(a==='buyEquip')buyEquip(b.dataset.id);
  else if(a==='buyTech')buyTech(b.dataset.id);
  else if(a==='equipTech')equipTech(b.dataset.id);
  else if(a==='usePill')usePill(b.dataset.id);
  else if(a==='equipItem')equipItem(b.dataset.uid);
  else if(a==='unequip')unequip(b.dataset.slot);
  else if(a==='sellOne')sellOne(b.dataset.id);
  else if(a==='sellMats')sellMats();
  else if(a==='bagFilter'){bagFilter=b.dataset.filter;renderGame();}
});
$('#modalRoot').addEventListener('click',e=>{
  if(e.target.classList.contains('modal-backdrop')&&!tribTimer&&state?.created&&!battle){closeModal();return;}
  const close=e.target.closest('[data-close]');if(close){if(battle&&!battle.over){closeBattle();return;}closeModal();renderGame();return;}
  const rootBtn=e.target.closest('[data-root]');if(rootBtn&&draft){draft.rootId=rootBtn.dataset.root;sound('tap');renderOnboarding();return;}
  const originBtn=e.target.closest('[data-origin]');if(originBtn&&draft){draft.originId=originBtn.dataset.origin;sound('tap');renderOnboarding();return;}
  const bact=e.target.closest('[data-bact]');if(bact){battleAction(bact.dataset.bact);return;}
  const act=e.target.closest('[data-act]');if(act){if(act.dataset.act==='closeBattle')closeBattle();else if(act.dataset.act==='continueBattle'){const mid=battle.mapId;closeBattle();explore(mid);}return;}
  const sact=e.target.closest('[data-sact]');if(sact){const k=sact.dataset.sact;if(k==='manualSave'){saveState();toast('进度已保存到此浏览器');}if(k==='export')exportSave();if(k==='import')$('#importFile').click();if(k==='help')openHelp();if(k==='reset')confirmReset();}
});
$('#modalRoot').addEventListener('click',e=>{
  if(e.target.id==='randName'&&draft){draft.name=randomName();renderOnboarding();}
  if(e.target.id==='rerollRoots'&&draft&&draft.rolls>0){draft.rolls--;draft.roots=randomRootDraft();draft.rootId=null;sound('tap');renderOnboarding();}
  if(e.target.id==='startGame')startNewGame();
});
$('#playerName')?.addEventListener('input',e=>{if(draft)draft.name=e.target.value;});
$('#modalRoot').addEventListener('input',e=>{if(e.target.id==='playerName'&&draft)draft.name=e.target.value;});
$('#soundBtn').addEventListener('click',()=>{state.soundOn=!(state.soundOn!==false);saveState();renderHeader();if(state.soundOn)sound('success');});
$('#settingsBtn').addEventListener('click',()=>{if(state.created)openSettings();else toast('请先完成创角进入游戏');});
$('#importFile').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const obj=JSON.parse(await file.text());if(!obj.created||typeof obj.name!=='string'||!obj.bag)throw new Error('bad');closeBattleLoop();battle=null;clearInterval(autoTimer);autoTimer=null;state=safeMerge(createDefaultState(),obj);if(state.cultModeAuto)autoTimer=setInterval(()=>cultivateOnce(false),2300);saveState();$('#modalRoot').innerHTML='';renderGame();toast('存档导入成功！');}
  catch(err){toast('存档文件格式不正确，导入失败');}e.target.value='';
});
document.addEventListener('keydown',e=>{
  if(!state?.created)return;
  if(e.key==='Escape'&&!tribTimer){if(battle){if(battle.over)closeBattle();}else{closeModal();renderGame();}return;}
  if($('#modalRoot').children.length)return;
  if(['1','2','3','4','5'].includes(e.key)){currentTab=NAVS[Number(e.key)-1].id;renderGame();}
  if(e.code==='Space'&&currentTab==='cult'){e.preventDefault();cultivateOnce(true);}
});
window.addEventListener('beforeunload',()=>{if(state?.created)saveState();});
setInterval(()=>{
  if(!state?.created)return;
  state.energy=Math.min(100,state.energy+.25);
  const en=$('#energyVal');if(en)en.textContent=`${Math.floor(state.energy)}/100`;
  if(currentTab==='cave'&&caveTab==='farm'&&!$('#modalRoot').children.length){
    state.farms.forEach((f,i)=>{const left=Math.max(0,Math.ceil((f.readyAt-Date.now())/1000)),el=$(`[data-farm-timer="${i}"]`);if(el)el.textContent=left;});
    // 有田地成熟或按钮状态变化时刷新一次灵田卡片
    const needRefresh=state.farms.some(f=>f.plantedAt&&f.readyAt-Date.now()<1000&&f.readyAt-Date.now()>-1500);if(needRefresh)renderGame();
  }
  if(Date.now()-state.lastSaved>15000)saveState();
},1000);

function toast(msg){const box=$('#toastBox');box.innerHTML='';const el=document.createElement('div');el.className='toast';el.textContent=msg;box.appendChild(el);setTimeout(()=>{if(el.parentNode)el.remove();},2700);}

/* ==================== V2 模块一：存档迁移、修炼曲线、主线、功法与装备 ==================== */
const RARITIES_V2={common:{name:'凡品',label:'凡',mult:1},spirit:{name:'灵品',label:'灵',mult:1.15},treasure:{name:'宝品',label:'宝',mult:1.32},immortal:{name:'仙品',label:'仙',mult:1.55}};
const AFFIX_POOL_V2=[
  {id:'atk',name:'锋芒',fmt:v=>'攻击 +'+v},{id:'def',name:'铁骨',fmt:v=>'防御 +'+v},{id:'hp',name:'生机',fmt:v=>'气血 +'+v},
  {id:'crit',name:'会心',fmt:v=>'暴击 +'+(v*100).toFixed(1)+'%'},{id:'lifesteal',name:'嗜血',fmt:v=>'吸血 +'+(v*100).toFixed(1)+'%'},
  {id:'qiGain',name:'聚灵',fmt:v=>'修炼 +'+(v*100).toFixed(0)+'%'}
];
const SETS_V2={
  qingmuSet:{name:'青木生息',two:'修炼效率 +12%，气血 +40',three:'战斗胜利额外回复 12% 气血'},
  thunderSet:{name:'紫霄雷霆',two:'攻击 +20，暴击 +4%',three:'每场战斗首次攻击必定暴击'},
  starSet:{name:'星辰道统',two:'攻击 +55，防御 +15',three:'神通伤害提升 20%'}
};
Object.assign(EQUIP_TEMPLATES.sword1,{setId:'qingmuSet'});
Object.assign(EQUIP_TEMPLATES.robe1,{setId:'qingmuSet'});
Object.assign(EQUIP_TEMPLATES.ring1,{setId:'qingmuSet'});
Object.assign(EQUIP_TEMPLATES.sword2,{setId:'thunderSet'});
Object.assign(EQUIP_TEMPLATES.robe2,{setId:'thunderSet'});
Object.assign(EQUIP_TEMPLATES.sword3,{setId:'starSet'});
EQUIP_TEMPLATES.ring2={id:'ring2',name:'雷鸣戒',slot:'accessory',glyph:'霆',price:420,atk:18,def:4,hp:20,crit:.04,setId:'thunderSet',desc:'攻击 +18，防御 +4，暴击 +4%'};
EQUIP_TEMPLATES.robe3={id:'robe3',name:'星河道袍',slot:'robe',glyph:'河',price:980,atk:8,def:42,hp:260,crit:.03,setId:'starSet',desc:'攻 +8 防 +42，气血 +260'};
EQUIP_TEMPLATES.pendant1={id:'pendant1',name:'星辰玉佩',slot:'accessory',glyph:'辰',price:1250,atk:32,def:12,hp:80,crit:.05,setId:'starSet',mpBonus:.2,desc:'攻 +32 防 +12，灵力与暴击提升'};
if(!SHOP_EQUIPS.includes('ring2'))SHOP_EQUIPS.push('ring2');

const SKILLS_V2={
  qingmu_heal:{id:'qingmu_heal',name:'青木回春',short:'回春',tech:'qingmu',level:1,cost:12,cd:1,mult:1.35,type:'heal',desc:'造成1.35倍伤害，恢复12%最大气血'},
  qingmu_bind:{id:'qingmu_bind',name:'枯荣缠缚',short:'缠缚',tech:'qingmu',level:3,cost:16,cd:3,mult:1.45,type:'stun',desc:'伤害并65%概率定身敌人一回合'},
  lieyan_burst:{id:'lieyan_burst',name:'赤炎焚心',short:'焚心',tech:'lieyan',level:1,cost:14,cd:1,mult:1.65,type:'burn',desc:'灼烧敌人3回合，持续损失气血'},
  lieyan_sea:{id:'lieyan_sea',name:'业火燎原',short:'燎原',tech:'lieyan',level:4,cost:22,cd:3,mult:2.25,type:'burn',desc:'大范围业火，高伤害并施加灼烧'},
  water_shield:{id:'water_shield',name:'玄水护体',short:'水盾',tech:'xuanshui',level:1,cost:12,cd:2,mult:1.2,type:'shield',desc:'造成伤害并凝聚自身防御2.5倍的护盾'},
  water_mirror:{id:'water_mirror',name:'沧澜反震',short:'反震',tech:'xuanshui',level:4,cost:20,cd:3,mult:1.8,type:'reflect',desc:'伤害并获得2回合反震，反弹35%伤害'},
  sword_combo:{id:'sword_combo',name:'太虚连斩',short:'连斩',tech:'taixu',level:1,cost:14,cd:1,mult:1.2,type:'combo',desc:'连斩两次，合计高伤并无视30%防御'},
  sword_void:{id:'sword_void',name:'一剑破虚',short:'破虚',tech:'taixu',level:4,cost:24,cd:3,mult:2.85,type:'pierce',desc:'无视60%防御的破虚一剑'},
  demon_drain:{id:'demon_drain',name:'天魔噬血',short:'噬血',tech:'wuxiang',level:1,cost:13,cd:1,mult:1.65,type:'drain',desc:'伤害并吸取伤害量35%的气血'},
  demon_field:{id:'demon_field',name:'无相魔域',short:'魔域',tech:'wuxiang',level:4,cost:24,cd:3,mult:2.5,type:'demon',desc:'魔域吞噬气血并削弱敌方攻击两回合'}
};
const LEGACY_TALENTS_V2={
  swordBone:{name:'天生剑骨',desc:'开局攻击 +15%、暴击 +5%'},
  danHeart:{name:'百草丹心',desc:'修炼效率 +15%、炼丹双炉概率 +25%'},
  chaosSeed:{name:'混沌道种',desc:'攻防与气血 +10%、修炼效率 +20%'}
};

function baseV2Fields(){return {
  version:2,cultSpeed:1,fontLarge:false,techLevels:{qingmu:1},unlockedSkills:['qingmu_heal'],equippedSkills:['qingmu_heal',null],
  claimedQuests:[],titles:['初入仙途'],activeTitle:'初入仙途',caveLevels:{formation:1,furnace:1,field:1},
  sect:null,sectName:'',customSect:false,sectContribution:0,sectMerit:0,sectPosition:0,sectTasks:0,lastTournament:0,lastNpcTeach:0,
  npcFavor:{elder:0,fox:0,merchant:0},reputation:{good:0,demon:0,merchant:0},karma:{good:0,demon:0,insight:0},flags:{},eventQueue:[],recentEvents:[],
  immortal:{unlocked:false,laws:{sword:0,body:0,void:0},office:0},endings:[],reincarnations:0,legacyTalent:null,daoRhythm:0
};}
function createDefaultState(){
  return {version:2,created:false,name:'',originId:'orphan',rootId:'triple',realm:0,layer:1,qi:0,hp:100,mp:50,stones:45,energy:100,
    technique:'qingmu',techniques:['qingmu'],bag:{qiPill:2,healPill:3,mpPill:1,foundationPill:0,bodyPill:0,herb:3,blood:0,jade:0,core:0,ore:0},
    equips:{weapon:null,robe:null,accessory:null},bagEquips:[],permaAtk:0,permaHp:0,
    farms:FARM_TYPES.map(f=>({type:f.type,plantedAt:0,readyAt:0})),eventSlots:['sword','hermit','temple'],lastEventRefresh:0,
    logs:[],achievements:[],cultModeAuto:false,lastSaved:Date.now(),lastRefreshEnergy:Date.now(),soundOn:true,
    stats:{cultivations:0,kills:0,battles:0,events:0,crafts:0,ascended:false,explores:0,bossKills:0,techUps:0,enhances:0,tournaments:0},
    ...baseV2Fields()};
}
function rollAffixesV2(itemId,rarity='common'){
  const t=EQUIP_TEMPLATES[itemId]||EQUIP_TEMPLATES.sword1, count={common:1,spirit:2,treasure:3,immortal:4}[rarity]||1;
  const pool=[...AFFIX_POOL_V2].sort(()=>Math.random()-.5).slice(0,count),scale=Math.max(.75,t.price/90)*(1+({common:0,spirit:.15,treasure:.35,immortal:.6}[rarity]||0));
  return pool.map(a=>{let v;if(a.id==='atk')v=Math.max(2,Math.round(rnd(4,9)*scale));if(a.id==='def')v=Math.max(1,Math.round(rnd(3,6)*scale));if(a.id==='hp')v=Math.max(8,Math.round(rnd(18,34)*scale));if(a.id==='crit')v=+(rnd(2,5)*.01*Math.min(2,scale)).toFixed(2);if(a.id==='lifesteal')v=+.03;if(a.id==='qiGain')v=+(rnd(3,7)*.01).toFixed(2);return{id:a.id,value:v};});
}
function normalizeEquipV2(it){
  if(!it||!Object.prototype.hasOwnProperty.call(EQUIP_TEMPLATES,it.itemId))return null;it.uid=it.uid||uid();it.rarity=RARITIES_V2[it.rarity]?it.rarity:'common';it.level=Math.max(0,Number(it.level)||0);
  if(!Array.isArray(it.affixes)||!it.affixes.length)it.affixes=rollAffixesV2(it.itemId,it.rarity);return it;
}
function makeEquipV2(itemId,rarity='common'){return normalizeEquipV2({uid:uid(),itemId,rarity,level:0,affixes:rollAffixesV2(itemId,rarity)});}
function safeMerge(base,saved){
  const out={...createDefaultState(),...(saved||{}),version:2};
  out.bag={...createDefaultState().bag,...(saved.bag||{})};out.equips={...createDefaultState().equips,...(saved.equips||{})};
  out.stats={...createDefaultState().stats,...(saved.stats||{})};out.caveLevels={...baseV2Fields().caveLevels,...(saved.caveLevels||{})};
  out.techLevels={...baseV2Fields().techLevels,...(saved.techLevels||{})};out.npcFavor={...baseV2Fields().npcFavor,...(saved.npcFavor||{})};
  out.reputation={...baseV2Fields().reputation,...(saved.reputation||{})};out.karma={...baseV2Fields().karma,...(saved.karma||{})};
  out.immortal={...baseV2Fields().immortal,...(saved.immortal||{}),laws:{...baseV2Fields().immortal.laws,...(saved.immortal?.laws||{})}};
  for(const k of ['claimedQuests','titles','unlockedSkills','equippedSkills','eventSlots','farms','logs','achievements','eventQueue','recentEvents','endings','techniques'])if(!Array.isArray(out[k]))out[k]=createDefaultState()[k];
  if(!out.equippedSkills.length)out.equippedSkills=['qingmu_heal',null];out.equippedSkills=out.equippedSkills.slice(0,2);while(out.equippedSkills.length<2)out.equippedSkills.push(null);
  out.bagEquips=(saved.bagEquips||[]).map(normalizeEquipV2).filter(Boolean);
  out.realm=clamp(Number(out.realm)||0,0,Math.max(8,REALMS.length-1));out.layer=clamp(Number(out.layer)||1,1,9);out.cultSpeed=[1,2,4].includes(Number(out.cultSpeed))?Number(out.cultSpeed):1;
  if(!TECHNIQUES[out.technique]||!out.techniques.includes(out.technique))out.technique='qingmu';
  out.stones=Math.max(0,Math.floor(Number(out.stones)||0));out.energy=clamp(Number(out.energy)||0,0,100);out.qi=clamp(Number(out.qi)||0,0,qiMax(out));
  Object.keys(createDefaultState().bag).forEach(k=>{out.bag[k]=Math.max(0,Math.floor(Number(out.bag[k])||0));});
  Object.keys(out.techLevels).forEach(k=>{if(!Object.prototype.hasOwnProperty.call(TECHNIQUES,k))delete out.techLevels[k];else out.techLevels[k]=Math.max(1,Math.min(999,Math.floor(Number(out.techLevels[k])||1)));});
  out.caveLevels.formation=clamp(Number(out.caveLevels.formation)||1,1,200);out.caveLevels.furnace=clamp(Number(out.caveLevels.furnace)||1,1,200);out.caveLevels.field=clamp(Number(out.caveLevels.field)||1,1,200);
  if(Array.isArray(out.unlockedSkills))out.unlockedSkills=out.unlockedSkills.filter(id=>Object.prototype.hasOwnProperty.call(SKILLS_V2,id));
  out.equippedSkills=out.equippedSkills.map(id=>id&&Object.prototype.hasOwnProperty.call(SKILLS_V2,id)?id:null);
  out.name=String(out.name||'').slice(0,10);
  if(out.immortal.unlocked)out.stats.ascended=true;
  return out;
}
let storageWarned=false;
function saveState(){
  try{state.lastSaved=Date.now();localStorage.setItem(SAVE_KEY,JSON.stringify(state));}
  catch(e){if(!storageWarned){storageWarned=true;toast('浏览器存储不可用，请到设置中导出存档备份');}console.warn('存档失败',e);}
}
function loadState(){
  try{const raw=localStorage.getItem(SAVE_KEY);if(!raw)return createDefaultState();const s=safeMerge(createDefaultState(),JSON.parse(raw)),now=Date.now();
    const mins=Math.min(480,Math.max(0,(now-(s.lastSaved||now))/60000));s.energy=Math.min(100,s.energy+mins*3);
    if(s.created&&mins>=2){const gain=Math.round(qiMax(s)*Math.min(1,mins*.012*stats(s).qiMult));s.qi=Math.min(qiMax(s),s.qi+gain);s._offline={mins:Math.floor(mins),gain};}
    s.lastSaved=now;return s;
  }catch(e){console.warn(e);return createDefaultState();}
}
function addQi(amount){state.qi=clamp(Math.round(state.qi+Math.max(0,amount)),0,qiMax());}
function earnStones(n){const v=Math.max(0,Math.round(n));state.stones+=v;state.stats.stonesEarned=(state.stats.stonesEarned||0)+v;return v;}
function totalLevel(s=state){return s.realm*9+s.layer;}
function qiMax(s=state){return Math.round(REALMS[s.realm].base*Math.pow(1.23,s.layer-1));}
function activeSets(s=state){
  const counts={};Object.values(s.equips).forEach(u=>{const it=s.bagEquips.find(x=>x.uid===u);if(!it)return;const set=EQUIP_TEMPLATES[it.itemId]?.setId;if(set)counts[set]=(counts[set]||0)+1;});return counts;
}
function activeSetEffects(s=state){const c=activeSets(s),set=c;return{qingmu:(c.qingmuSet||0)>=2,qingmu3:(c.qingmuSet||0)>=3,thunder:(c.thunderSet||0)>=2,thunder3:(c.thunderSet||0)>=3,star:(c.starSet||0)>=2,star3:(c.starSet||0)>=3};}
function stats(s=state){
  const root=getRoot(s.rootId),origin=getOrigin(s.originId),tech=TECHNIQUES[s.technique]||TECHNIQUES.qingmu,tLv=s.techLevels?.[s.technique]||1,tScale=1+(tLv-1)*.045;
  let atk=0,def=Math.round((tech.def||0)*tScale),hp=Math.round((tech.hp||0)*tScale),crit=.08+(origin.crit||0)+(root.crit||0)+(tech.crit||0),mpBonus=root.mpBonus||0,qiBonus=0,lifesteal=0;
  Object.values(s.equips).forEach(u=>{const it=s.bagEquips.find(x=>x.uid===u);if(!it)return;const t=EQUIP_TEMPLATES[it.itemId];if(!t)return;const mult=(RARITIES_V2[it.rarity]?.mult||1)*(1+it.level*.1);atk+=Math.round((t.atk||0)*mult);def+=Math.round((t.def||0)*mult);hp+=Math.round((t.hp||0)*mult);crit+=(t.crit||0)*mult;mpBonus+=t.mpBonus||0;qiBonus+=t.qiBonus||0;
    (it.affixes||[]).forEach(a=>{if(a.id==='atk')atk+=a.value;if(a.id==='def')def+=a.value;if(a.id==='hp')hp+=a.value;if(a.id==='crit')crit+=a.value;if(a.id==='lifesteal')lifesteal+=a.value;if(a.id==='qiGain')qiBonus+=a.value;});
  });
  const se=activeSetEffects(s);if(se.qingmu){qiBonus+=.12;hp+=40;}if(se.thunder){atk+=20;crit+=.04;}if(se.star){atk+=55;def+=15;}
  const L=totalLevel(s),cave=s.caveLevels||{formation:1,furnace:1,field:1},formationBonus=(cave.formation-1)*.07;
  let atkMult=(tech.atk*tScale)*(root.atk)*(1+(s.daoRhythm||0)*.003),hpMult=1,defMult=1,qiMult=root.qi*(origin.qi||1)*(tech.qi*tScale)*(1+qiBonus+formationBonus),extraCrit=0;
  if(s.legacyTalent==='swordBone'){atkMult+=.15;crit+=.05;}if(s.legacyTalent==='danHeart')qiMult+=.15;if(s.legacyTalent==='chaosSeed'){atkMult+=.1;defMult+=.1;hpMult+=.1;qiMult+=.2;}
  if(s.sect==='sword')atkMult+=.08;if(s.sect==='demon'){atkMult+=.1;hpMult-=.04;}if(s.sect==='wanderer')defMult+=.06;
  if(s.immortal?.unlocked){atkMult+=(s.immortal.laws.sword||0)*.035;defMult+=(s.immortal.laws.body||0)*.035;qiMult+=(s.immortal.laws.void||0)*.035;}
  const officeMult=1+(s.immortal?.office||0)*.06;atkMult*=officeMult;defMult*=officeMult;hpMult*=officeMult;
  atkMult+=Math.min(.08,(s.npcFavor?.fox||0)*.003);
  const mhp=Math.round((90+L*22+origin.hp+hp+(s.permaHp||0))*hpMult),mmp=Math.round((42+L*8+origin.mp)*(1+mpBonus)),attack=Math.max(1,Math.round(((13+L*4.2+origin.atk+(s.permaAtk||0)+atk)*atkMult))),defense=Math.max(0,Math.round((4+L*2.2+origin.def+def)*defMult));
  crit=Math.min(.75,crit+extraCrit);
  return {maxHp:mhp,maxMp:mmp,atk:attack,def:defense,crit,lifesteal:Math.min(.4,lifesteal),qiMult:qiMult*(1+(s.daoRhythm||0)*.005),power:Math.round(attack*2.6+defense*2.2+mhp*.35+mmp*.12)};
}

/* ---------- 修炼与批量闭关 ---------- */
function gainCultivationOnce(){
  const st=stats(),max=qiMax(),before=state.qi,pct=.078*st.qiMult*(.92+Math.random()*.16),gain=Math.max(1,Math.round(max*pct));
  state.qi=Math.min(max,state.qi+gain);state.stats.cultivations++;state.mp=Math.min(st.maxMp,state.mp+Math.round(st.maxMp*.08));state.hp=Math.min(st.maxHp,state.hp+Math.round(st.maxHp*.03));
  return state.qi-before||Math.max(0,before-max);
}
function cultivateOnce(manual=false,x,y){
  const gain=gainCultivationOnce();if(manual||state.stats.cultivations%6===0)sound('tap');
  if(manual){floatGain(`修为 +${fmt(gain)}`,x||innerWidth/2,y||innerHeight*.4);if(Math.random()<.06){const extra=Math.round(qiMax()*.06);addQi(extra);toast('灵光一闪，悟道加深！');}}
  saveAndHeader();updateCultWidgets();return gain;
}
function batchCultivate(mode='10'){
  const limit=mode==='full'?120:Math.max(1,Math.min(50,Number(mode)||10));let n=0;
  while(n<limit&&state.qi<qiMax()){gainCultivationOnce();n++;}
  if(!n){toast('当前修为已经圆满，可以冲击瓶颈');return 0;}
  addLog(`${mode==='full'?'闭关苦修直至圆满':'一次闭关十日'}，运转周天 ${n} 次，修为已达当前层 ${Math.floor(state.qi/qiMax()*100)}%。`);
  sound('success');saveAndHeader();renderGame();toast(n>=limit&&state.qi>=qiMax()?'修为圆满，可冲击瓶颈':`闭关完成，运转周天 ${n} 次`);return n;
}
function cycleCultSpeed(){const arr=[1,2,4],i=arr.indexOf(state.cultSpeed);state.cultSpeed=arr[(i+1)%arr.length];restartAutoTimer();saveAndHeader();renderGame();toast(`自动吐纳速度设为 ×${state.cultSpeed}`);}
function restartAutoTimer(){
  if(autoTimer){clearInterval(autoTimer);autoTimer=null;}
  if(state?.cultModeAuto)autoTimer=setInterval(()=>cultivateOnce(false),Math.max(650,Math.round(2300/(state.cultSpeed||1))));
}
function toggleAuto(){state.cultModeAuto=!state.cultModeAuto;restartAutoTimer();saveAndHeader();toast(state.cultModeAuto?`自动吐纳已开启（×${state.cultSpeed}）`:'自动吐纳已停止');renderGame();}
function breakChance(usePill){const root=getRoot();let c=state.layer===9?.64:Math.max(.74,.91-state.layer*.012);c+=(root.id==='heaven'?.06:root.id==='chaos'?.04:root.id==='mortal'?-.03:0);if(usePill)c+=.2;return Math.min(.98,c);}
function openBreakModal(){
  if(state.qi<qiMax()){toast('修为尚未圆满');return;}const info=breakInfoView();
  openModal(`<div class="modal-head"><h2>${info.title}</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body"><div class="card brackets"><div class="eyebrow" style="color:var(--color-muted)">天机推演</div><h3 style="font-size:22px;margin-top:4px">${REALMS[state.realm].name} ${state.layer} 层 → ${info.next}</h3><p class="small muted" style="margin-top:5px">${state.layer===9?'大境界破境需连续度过三重雷劫，失败保留七成修为。':'小境界冲关失败损耗三成半修为，可整备后再来。'}</p></div><div class="toggle-row"><div><b>服用破境丹</b><div class="tiny muted">成功率 +20% · 现有 ${countBag('foundationPill')} 枚</div></div><button class="switch" id="pillSwitch" aria-pressed="false" ${countBag('foundationPill')?'':'disabled'}></button></div><div class="inline-row" style="padding-top:14px"><span>当前成功率</span><strong class="serif accent-text" id="breakChanceText" style="font-size:32px">${Math.round(breakChance(false)*100)}%</strong></div></div><div class="modal-foot"><button class="btn primary block" id="confirmBreak">引动灵力 · 开始破境</button></div>`);
  let usePill=false;$('#pillSwitch').onclick=()=>{usePill=!usePill;$('#pillSwitch').setAttribute('aria-pressed',String(usePill));$('#breakChanceText').textContent=Math.round(breakChance(usePill)*100)+'%';};$('#confirmBreak').onclick=()=>startBreakthrough(usePill);
}
function triggerTribVisual(final=false){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const d=document.createElement('div');d.className='trib-lightning';d.innerHTML=`<svg viewBox="0 0 390 844" preserveAspectRatio="none"><path d="M${final?190:110} 0 L145 210 L205 250 L160 470 L230 610 L205 844" fill="none" stroke="#fff4c4" stroke-width="${final?13:8}" opacity=".95"/><path d="M${final?190:110} 0 L145 210 L205 250 L160 470 L230 610 L205 844" fill="none" stroke="#c6a05b" stroke-width="24" opacity=".35"/></svg>`;document.body.appendChild(d);const app=$('#appShell');app.classList.remove('shake-lite');void app.offsetWidth;app.classList.add('shake-lite');setTimeout(()=>d.remove(),650);
}
function startBreakthrough(usePill){
  if(usePill)removeBag('foundationPill',1);const chance=breakChance(usePill),major=state.layer===9,steps=major?3:1;let stage=0;const success=Math.random()<chance,modal=$('#modalRoot .modal-sheet');
  modal.querySelector('.modal-body').innerHTML=`<div style="text-align:center;padding:10px 0"><div class="eyebrow" style="color:var(--color-accent)">${major?'九霄雷云汇聚':'灵气冲脉开海'}</div><h3 class="serif" style="font-size:25px;margin-top:6px" id="tribTitle">静心凝神，摒除杂念</h3><div class="trib-steps" id="tribSteps">${Array.from({length:steps},(_,i)=>`<div class="trib-step ${i===0?'active':''}">${major?'第'+(i+1)+'重':'冲关'}</div>`).join('')}</div><p class="small muted" id="tribLog">灵力沿周天经脉奔涌……</p></div>`;modal.querySelector('.modal-foot').innerHTML='<button class="btn block" disabled>天道运行中，请稍候</button>';
  function advance(){stage++;modal.querySelectorAll('.trib-step').forEach((el,i)=>el.className='trib-step '+(i<stage-1?'done':i===stage-1?'active':''));triggerTribVisual(major&&stage===3);
    if(stage<=steps){$('#tribTitle').textContent=major?`第 ${stage} 重雷劫降临`:'破境关键时刻';$('#tribLog').textContent=(major?['天雷贯体，灵骨铮鸣！','紫霄神雷淬炼道基！','心魔劫至，守住本心！']:['真元冲击玄关……'])[Math.min(stage-1,major?2:0)];sound('hit');tribTimer=setTimeout(advance,major?700:600);}
    else{tribTimer=null;if(success){const afterName=state.layer<9?`${REALMS[state.realm].name} ${state.layer+1} 层`:state.realm<8?`${REALMS[state.realm+1].name} 1 层`:'渡劫圆满 · 白日飞升';state.qi=0;if(state.layer<9)state.layer++;else if(state.realm<8){state.realm++;state.layer=1;}else{unlockImmortal();state.stats.ascended=true;}
        const st=stats();state.hp=st.maxHp;state.mp=st.maxMp;state.energy=100;addLog(`渡劫功成！境界提升至${afterName}。`);sound('break');saveAndHeader();renderGame();openModal(`<div class="modal-body" style="text-align:center;padding-top:30px"><div class="intro-seal">破</div><div class="eyebrow" style="color:var(--color-accent)">天人合一 · 道基永固</div><h2 style="font-size:30px;margin-top:8px">${esc(afterName)}</h2><p class="muted small" style="margin:12px 0 24px">瓶颈已破，气血、灵力、精力已完全恢复。${state.immortal.unlocked&&state.realm===8&&state.layer===9?'<br>仙门已开，可在历练页踏足仙界。':''}</p><button class="btn primary block" data-close="1">稳固境界</button></div>`,true);
      }else{state.qi=Math.round(state.qi*(major?.7:.65));const loss=Math.round(stats().maxHp*(major?.22:.1));hurt(loss);if(state.hp<1)state.hp=1;addLog(`冲关失利，损失少量修为，气血受损 ${loss}。`);saveAndHeader();renderGame();openModal(`<div class="modal-body" style="text-align:center;padding-top:28px"><div class="intro-seal" style="background:#695f52">劫</div><h2 style="font-size:27px">功亏一篑</h2><p class="small muted" style="margin:12px 0 22px">你稳住翻腾的气血，保留了七成道基。<br>气血损失 ${loss}，可回洞府调息再来。</p><button class="btn primary block" data-close="1">回洞府疗伤</button></div>`,true);}}
  }tribTimer=setTimeout(advance,450);
}

/* ---------- 5章40节主线 ---------- */
const QUEST_CHAPTERS_V2=[
  {name:'第一章 · 凡尘入道',intro:'从山野凡人踏上仙途，识灵气、知百草、铸道基。'},
  {name:'第二章 · 筑基游历',intro:'离开青竹山，在红尘与秘境中闯出名声。'},
  {name:'第三章 · 金丹扬名',intro:'一粒金丹吞入腹，宗门与天下开始正视你的名字。'},
  {name:'第四章 · 化神问道',intro:'参悟天地法则，准备迎接炼虚与更高的天关。'},
  {name:'第五章 · 渡劫飞升',intro:'斩断凡尘羁绊，渡过九霄雷劫，或另辟属于自己的道统。'}
];
const QUEST_NODES_V2=[
  [['初次吐纳','cultivations',3,'完成 3 次吐纳','cult'],['灵台初开','level',2,'达到炼气二层','cult'],['初试锋芒','kills',2,'击败 2 名敌人','travel'],['山中有缘','events',1,'了结 1 段红尘机缘','fate'],['淬炼气血','level',3,'达到炼气三层','cult'],['第一炉丹','crafts',1,'炼丹 1 次','cave_alchemy'],['聚灵成阵','caveLv',4,'洞府三建筑等级总和达到 4','cave_alchemy'],['炼气登堂','realm',2,'突破至筑基境界','cult']],
  [['筑基行走','level',12,'达到筑基三层','travel'],['山野除魔','kills',12,'累计击败 12 名敌人','travel'],['红尘多事','events',5,'累计了结 5 段机缘','fate'],['丹香初盛','crafts',5,'累计炼丹 5 次','cave_alchemy'],['博采众长','techs',2,'拥有 2 本功法','cave_shop'],['披坚执锐','equips',3,'拥有 3 件法器','bag'],['一粒金丹','realm',3,'突破至金丹境界','cult'],['秘境镇妖','bosses',1,'击败 1 位地图首领','travel']],
  [['金丹遨游','level',22,'达到金丹四层','travel'],['剑下无名','kills',25,'累计击败 25 名敌人','travel'],['阅尽百态','events',12,'累计了结 12 段机缘','fate'],['炉火纯青','crafts',12,'累计炼丹 12 次','cave_alchemy'],['洞府初成','caveLv',9,'洞府三建筑等级总和达到 9','cave_alchemy'],['宗门新贵','sectMerit',40,'累计宗门功绩达到 40（先加入宗门）','cave_sect'],['元婴出窍','realm',4,'突破至元婴境界','cult'],['首领克星','bosses',3,'累计击败 3 位首领','travel']],
  [['化神在望','level',38,'达到第 38 周天','travel'],['百战余生','kills',50,'累计击败 50 名敌人','travel'],['因果缠身','events',25,'累计了结 25 段机缘','fate'],['九重传承','techLv',10,'所有功法重数总和达到 10','cult'],['洞天福地','caveLv',14,'洞府三建筑等级总和达到 14','cave_alchemy'],['威震一方','bosses',6,'累计击败 6 位首领','travel'],['炼虚合道','realm',6,'突破至炼虚境界','cult'],['仙魔试炼','events',40,'累计了结 40 段机缘','fate']],
  [['大乘之门','level',54,'达到第 54 周天','cult'],['镇域天尊','bosses',10,'累计击败 10 位首领','travel'],['半步登仙','level',63,'达到第 63 周天','cult'],['万法归宗','techLv',18,'功法重数总和达到 18','cult'],['大乘圆满','realm',8,'踏入大乘境界','cult'],['九重天劫','realm',9,'踏入渡劫境界','cult'],['天门洞开','immortal',1,'渡劫飞升并解锁仙界','travel'],['万法定道','laws',6,'三种仙界法则等级总和达到 6','immortal']]
];
const QUESTS_V2=[];
QUEST_NODES_V2.forEach((nodes,ci)=>nodes.forEach((n,ni)=>QUESTS_V2.push({id:`q_${ci}_${ni}`,chapter:ci,node:ni,title:n[0],type:n[1],target:n[2],desc:n[3],go:n[4],stones:45*(ci+1)*(ni+1),qiPct:.18+ci*.03,titleReward:ni===7?['筑基真人','金丹上人','元婴真君','化神大修','渡劫天尊'][ci]:null})));
function questValue(type,s=state){
  switch(type){case'cultivations':return s.stats.cultivations||0;case'level':return totalLevel(s);case'realm':return s.realm+1;case'kills':return s.stats.kills||0;case'events':return s.stats.events||0;case'crafts':return s.stats.crafts||0;case'explores':return s.stats.explores||0;case'techs':return s.techniques.length;case'equips':return s.bagEquips.length;case'caveLv':return Object.values(s.caveLevels).reduce((a,b)=>a+b,0);case'sectMerit':return s.sectMerit||0;case'bosses':return s.stats.bossKills||0;case'techLv':return Object.values(s.techLevels).reduce((a,b)=>a+b,0);case'immortal':return s.immortal?.unlocked?1:0;case'laws':return Object.values(s.immortal?.laws||{}).reduce((a,b)=>a+b,0);default:return 0;}
}
function currentQuest(){return QUESTS_V2.find(q=>!state.claimedQuests.includes(q.id))||null;}
function questProgress(q){const v=questValue(q.type);return{value:v,target:q.target,done:v>=q.target,pct:Math.min(100,v/q.target*100)};}
function claimQuest(){
  const q=currentQuest();if(!q)return false;const p=questProgress(q);if(!p.done){toast(`目标尚未完成：${q.desc}`);return false;}
  state.claimedQuests.push(q.id);earnStones(q.stones);addQi(qiMax()*q.qiPct);
  let extra='';if(q.titleReward&&!state.titles.includes(q.titleReward)){state.titles.push(q.titleReward);state.activeTitle=q.titleReward;extra+=`、称号「${q.titleReward}」`;}
  if(q.node===7){const drops=[['sword2','spirit'],['ring2','spirit'],['robe3','treasure'],['sword3','treasure'],['pendant1','immortal']],d=drops[q.chapter];addEquipDrop(d[0],d[1]);extra+=`、${EQUIP_TEMPLATES[d[0]].name}`;}
  addLog(`完成主线「${q.title}」，获得灵石 ${q.stones}、修为与阶段奖励${extra}。`);sound('success');saveAndHeader();renderGame();toast(`主线完成：灵石 +${q.stones}${extra?'，另有珍稀奖励':''}`);return true;
}
function goQuest(q){if(!q)return;if(q.go==='cult'){currentTab='cult';closeModal();renderGame();}else if(q.go==='travel'){currentTab='travel';closeModal();renderGame();}else if(q.go==='fate'){currentTab='fate';closeModal();renderGame();}else if(q.go==='bag'){currentTab='bag';closeModal();renderGame();}else if(q.go==='immortal'){openImmortalModal();}else if(q.go.startsWith('cave_')){currentTab='cave';caveTab=q.go.slice(5);closeModal();renderGame();}}
function renderQuestCard(){
  const q=currentQuest();if(!q)return `<div class="quest-card"><div class="quest-kicker"><span>主线终章</span><span>四十节圆满</span></div><div class="quest-name">凡尘因果已书尽</div><div class="small muted">可继续挑战仙界、收集全部六种证道结局，或开启传承轮回。</div><div class="cult-tools"><button class="btn sm primary" data-v2="immortal">前往仙界</button><button class="btn sm" data-v2="story">回顾主线</button></div></div>`;
  const p=questProgress(q),ch=QUEST_CHAPTERS_V2[q.chapter];
  return `<div class="quest-card"><div class="quest-kicker"><span>${esc(ch.name)} · ${q.node+1}/8</span><button class="btn sm soft" style="min-height:44px;padding:6px 10px;font-size:12px" data-v2="story">全部主线</button></div><div class="quest-name">${esc(q.title)}</div><div class="tiny muted">${esc(q.desc)}</div><div class="quest-bar"><i style="width:${p.pct}%"></i></div><div class="inline-row"><span class="tiny muted">进度 ${Math.min(p.value,p.target)}/${p.target} · 奖灵石 ${q.stones}</span><button class="btn sm ${p.done?'primary':'soft'}" data-v2="${p.done?'claimQuest':'goQuest'}">${p.done?'领取奖励':'立即前往'}</button></div></div>`;
}
function openStoryModal(){
  openModal(`<div class="modal-head"><h2>五章道途 · 主线手卷</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">${QUEST_CHAPTERS_V2.map((c,ci)=>{const qs=QUESTS_V2.filter(q=>q.chapter===ci),done=qs.filter(q=>state.claimedQuests.includes(q.id)).length;return `<div class="card ${done===8?'brackets':''}" style="opacity:${ci>0&&!qs.some(q=>state.claimedQuests.includes(q.id))&&QUESTS_V2[ci*8-1]&&!state.claimedQuests.includes(QUESTS_V2[ci*8-1].id)?.5:1}"><div class="inline-row"><b class="serif" style="font-size:16px">${esc(c.name)}</b><span class="chip ${done===8?'green':''}">${done}/8</span></div><p class="tiny muted" style="margin:4px 0 8px">${esc(c.intro)}</p>${qs.map(q=>{const claimed=state.claimedQuests.includes(q.id),p=questProgress(q),isCur=q===currentQuest();return `<div class="inline-row" style="padding:5px 0;border-top:1px dashed var(--color-line);align-items:flex-start"><div style="flex:1;min-width:0"><b class="small" style="color:${isCur?'var(--color-accent)':'inherit'}">${isCur?'▶ ':''}${esc(q.title)}</b><div class="tiny muted">${esc(q.desc)} · ${Math.min(p.value,p.target)}/${p.target}</div></div>${claimed?'<span class="chip green">已领</span>':isCur&&p.done?'<button class="btn sm primary" data-v2="claimQuest">领取</button>':isCur?`<button class="btn sm soft" data-v2="goQuest">前往</button>`:'<span class="tiny muted">未至</span>'}</div>`;}).join('')}</div>`;}).join('')}</div>`);
}

/* ---------- 功法重数与神通槽 ---------- */
function unlockedTechSkillsNow(){return Object.values(SKILLS_V2).filter(s=>state.techniques.includes(s.tech)&&(state.techLevels[s.tech]||1)>=s.level).map(s=>s.id);}
function unlockTechSkills(techId){
  let fresh=0;Object.values(SKILLS_V2).filter(s=>s.tech===techId&&(state.techLevels[techId]||1)>=s.level).forEach(s=>{if(!state.unlockedSkills.includes(s.id)){state.unlockedSkills.push(s.id);fresh++;}if(!state.equippedSkills.includes(s.id)){const empty=state.equippedSkills.indexOf(null);if(empty>=0)state.equippedSkills[empty]=s.id;}});
  return fresh;
}
function upgradeTechnique(id){
  if(!state.techniques.includes(id)||!TECHNIQUES[id])return false;const lv=state.techLevels[id]||1;if(lv>=9){toast('此功法已臻第九重圆满');return false;}
  const costStone=Math.round(55*lv*lv*(id==='qingmu'?1:1.2)),costQi=qiMax()*.22;if(state.stones<costStone||state.qi<costQi){toast(`升重需灵石 ${costStone}、当前修为 22%`);return false;}
  state.stones-=costStone;state.qi=Math.round(state.qi-costQi);state.techLevels[id]=lv+1;state.stats.techUps=(state.stats.techUps||0)+1;unlockTechSkills(id);addLog(`《${TECHNIQUES[id].name}》晋升第 ${lv+1} 重，威能与灵韵更进一层。`);sound('success');saveAndHeader();renderGame();toast(`功法升至 ${lv+1} 重${lv+1>=3?'，检查是否解锁新神通':''}`);return true;
}
function equipSkill(id,slot){
  slot=Number(slot);if(![0,1].includes(slot)||!state.unlockedSkills.includes(id)||!SKILLS_V2[id])return false;
  const old=state.equippedSkills.indexOf(id);if(old>=0&&old!==slot){state.equippedSkills[old]=state.equippedSkills[slot]||null;}state.equippedSkills[slot]=id;saveAndHeader();renderGame();toast(`神通「${SKILLS_V2[id].short}」已放入第 ${slot+1} 神通槽`);return true;
}
function openSkillsModal(){
  const un=unlockedTechSkillsNow();state.unlockedSkills=[...new Set([...state.unlockedSkills,...un])];
  openModal(`<div class="modal-head"><h2>神通配置 · 双神通槽</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">第 1、2 神通槽各放一门神通。点击技能旁「放入槽位」切换；功法每升数重会解锁更强神通。</div><div class="equip-grid" style="grid-template-columns:1fr 1fr;margin-bottom:12px">${[0,1].map(i=>{const id=state.equippedSkills[i],s=SKILLS_V2[id];return `<div class="equip-slot"><span>第 ${i+1} 神通槽</span><b>${s?s.name:'空槽位'}</b><span>${s?s.cost+'灵力 · 冷却'+s.cd+'回合':'去下方选择神通'}</span></div>`;}).join('')}</div>${un.map(id=>{const s=SKILLS_V2[id];return `<div class="list-item" style="margin-bottom:7px"><div class="item-glyph">${s.short.slice(0,1)}</div><div class="item-main"><div class="item-name">${s.name}</div><div class="item-desc">${s.desc} · 耗灵${s.cost} · 冷却${s.cd}回合</div></div><div style="display:flex;flex-direction:column;gap:4px"><button class="btn sm ${state.equippedSkills[0]===id?'soft':'ink'}" data-v2="pickSkill" data-slot="0" data-id="${id}">放槽1</button><button class="btn sm soft" data-v2="pickSkill" data-slot="1" data-id="${id}">放槽2</button></div></div>`;}).join('')}</div><div class="modal-foot"><button class="btn primary block" data-close="1">完成配置</button></div>`);
}
function equipTech(id){if(!state.techniques.includes(id))return;state.technique=id;state.techLevels[id]=state.techLevels[id]||1;unlockTechSkills(id);saveAndHeader();sound('tap');toast(`已主修《${TECHNIQUES[id].name}》第 ${state.techLevels[id]} 重`);renderGame();}
function buyTech(id){const t=TECHNIQUES[id],price=shopPrice(t?.price||0);if(!t||state.techniques.includes(id)||state.stones<price)return;state.stones-=price;state.techniques.push(id);state.techLevels[id]=1;state.technique=id;unlockTechSkills(id);addLog(`购得功法传承「${t.name}」，已改换主修。`);saveAndHeader();sound('success');toast(`习得${t.name}`);renderGame();}

/* ---------- 装备词条、强化、重铸、分解 ---------- */
function affixText(a){const def=AFFIX_POOL_V2.find(x=>x.id===a.id);return def?def.fmt(a.value):'';}
function addEquipDrop(itemId,rarity='common'){const it=makeEquipV2(itemId,rarity);state.bagEquips.push(it);return it;}
function equipItem(id){const it=state.bagEquips.find(x=>x.uid===id);if(!it)return;const t=EQUIP_TEMPLATES[it.itemId];state.equips[t.slot]=it.uid;saveAndHeader();renderGame();}
function unequip(slot){if(!state.equips[slot])return;state.equips[slot]=null;saveAndHeader();renderGame();}
function enhanceCost(it){const base=EQUIP_TEMPLATES[it.itemId].price;return{stones:Math.round(base*(it.level+1)*.28),ore:2+it.level};}
function enhanceEquip(uidStr){
  const it=state.bagEquips.find(x=>x.uid===uidStr);if(!it)return false;if(it.level>=10){toast('法器强化已达 +10 上限');return false;}const c=enhanceCost(it);if(state.stones<c.stones||countBag('ore')<c.ore){toast(`强化需灵石 ${c.stones}、玄铁 ×${c.ore}`);return false;}
  state.stones-=c.stones;removeBag('ore',c.ore);it.level++;state.stats.enhances=(state.stats.enhances||0)+1;addLog(`将「${EQUIP_TEMPLATES[it.itemId].name}」强化至 +${it.level}。`);saveAndHeader();sound('success');toast(`强化成功 +${it.level}`);renderGame();return true;
}
function reforgeEquip(uidStr){
  const it=state.bagEquips.find(x=>x.uid===uidStr);if(!it)return false;const idx={common:0,spirit:1,treasure:2,immortal:3}[it.rarity]||0,cost=60*(idx+1);if(state.stones<cost||countBag('jade')<1){toast(`重铸需灵石 ${cost}、紫晶髓 ×1`);return false;}
  state.stones-=cost;removeBag('jade',1);it.affixes=rollAffixesV2(it.itemId,it.rarity);saveAndHeader();sound('success');toast('词条已重铸，气运焕然一新');renderGame();return true;
}
function disassembleEquip(uidStr){
  const it=state.bagEquips.find(x=>x.uid===uidStr);if(!it)return false;if(Object.values(state.equips).includes(uidStr)){toast('请先卸下身上穿戴的法器再分解');return false;}
  const idx={common:0,spirit:1,treasure:2,immortal:3}[it.rarity]||0,ore=2+idx*2+Math.floor(it.level/2),stones=Math.round(EQUIP_TEMPLATES[it.itemId].price*.2);state.bagEquips=state.bagEquips.filter(x=>x.uid!==uidStr);bagAdd('ore',ore);earnStones(stones);saveAndHeader();renderGame();toast(`分解得玄铁 ×${ore}、灵石 ${stones}`);return true;
}
function equipCardSummary(it){
  const t=EQUIP_TEMPLATES[it.itemId],r=RARITIES_V2[it.rarity]||RARITIES_V2.common;return `<div class="item-name"><span class="rarity-tag rarity-${it.rarity}">${r.name}</span>${t.name}<span class="tiny gold"> +${it.level}</span></div><div class="item-desc">${t.desc}${t.setId?' · 套装「'+SETS_V2[t.setId].name+'」':''}</div><div class="affix-list">${it.affixes.map(a=>`<span class="affix-pill">${affixText(a)}</span>`).join('')}</div>`;
}
function openEquipDetail(uidStr){
  const it=state.bagEquips.find(x=>x.uid===uidStr);if(!it)return;const equipped=Object.values(state.equips).includes(uidStr),t=EQUIP_TEMPLATES[it.itemId],c=enhanceCost(it);
  openModal(`<div class="modal-head"><h2>法器鉴赏</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="card brackets" style="text-align:center;padding:20px"><div class="intro-seal" style="background:var(--color-pine)">${t.glyph}</div><h3 style="font-size:23px">${t.name} +${it.level}</h3><div style="margin:5px 0"><span class="rarity-tag rarity-${it.rarity}">${RARITIES_V2[it.rarity].name}</span><span class="chip">${t.slot==='weapon'?'兵刃':t.slot==='robe'?'法衣':'配饰'}</span></div><p class="small muted">${t.desc}</p><div class="divider"></div><h4 class="serif" style="margin-bottom:7px">附加词条</h4>${it.affixes.map(a=>`<p class="small pine-text">${affixText(a)}</p>`).join('')}${t.setId?`<div class="callout" style="margin-top:12px;text-align:left"><b>${SETS_V2[t.setId].name}</b><br>2件：${SETS_V2[t.setId].two}<br>3件：${SETS_V2[t.setId].three}</div>`:''}</div><div class="row-list"><button class="btn primary block" data-v2="enhanceEquip" data-uid="${it.uid}" ${it.level>=10?'disabled':''}>强化至 +${Math.min(10,it.level+1)}（灵石 ${c.stones} · 玄铁 ${c.ore}）</button><button class="btn block" data-v2="reforgeEquip" data-uid="${it.uid}">重铸词条（灵石 + 紫晶髓×1）</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-v2="${equipped?'unequipDetail':'equipDetail'}" data-slot="${t.slot}" data-uid="${it.uid}">${equipped?'卸下穿戴':'立即穿戴'}</button><button class="btn soft" data-v2="disassembleEquip" data-uid="${it.uid}" ${equipped?'disabled':''}>分解回收</button></div></div></div>`);
}


function usePill(id){const p=PILLS[id];if(!p||countBag(id)<1)return;const st=stats();if(p.use==='break'){toast('破境丹请在冲击瓶颈时服用');return;}if(p.use==='heal'&&state.hp>=st.maxHp-1){toast('气血充盈，无需服丹');return;}if(p.use==='cult'&&state.qi>=qiMax()){toast('当前修为已满，请先突破瓶颈');return;}const before=state.qi;removeBag(id,1);if(p.use==='cult'){addQi(qiMax()*.28);toast(`服用聚气散，实际修为 +${fmt(state.qi-before)}`);}if(p.use==='heal'){const h=Math.round(st.maxHp*.48);state.hp=Math.min(st.maxHp,state.hp+h);toast(`气血恢复 ${h}`);}if(p.use==='mp'){state.mp=Math.min(st.maxMp,state.mp+st.maxMp*.65);state.energy=Math.min(100,state.energy+8);toast('灵力与精力得到补充');}if(p.use==='body'){state.permaAtk=(state.permaAtk||0)+3;state.permaHp=(state.permaHp||0)+18;state.hp=Math.min(st.maxHp+18,state.hp+18);addLog('服用金髓丸洗髓伐骨，攻击永久 +3、气血上限 +18。');toast('洗髓成功，道基更进一分');}sound('success');saveAndHeader();renderGame();}


/* ==================== V2 模块二：独立战斗、局部刷新与五栏界面 ==================== */
const ENEMY_PROFILES_V2=[
  {hp:105,atk:13,def:3,skill:'断木重击'},{hp:260,atk:25,def:10,skill:'瘴气蚀骨'},{hp:680,atk:52,def:22,skill:'赤岩崩裂'},
  {hp:1350,atk:98,def:38,skill:'古剑贯心'},{hp:2500,atk:162,def:62,skill:'幽海噬魂'},{hp:4600,atk:265,def:95,skill:'天外陨星'},
  {hp:7800,atk:410,def:145,skill:'天河倾覆'},{hp:13000,atk:620,def:210,skill:'混沌归墟'}
];
const ROLES_V2=[['剑客','物理'], ['坦克','守御'], ['刺客','迅捷'], ['法师','灵术']];
function isMapUnlocked(m){return m.immortal?!!state.immortal?.unlocked:totalLevel()>=m.unlock;}
function computeEnemyIntent(b){
  if(b.enemyStun>0)return 'stun';if(b.charging)return 'burst';if(b.round%3===2)return 'charge';if((b.role==='法师'||b.isBoss)&&b.round%2===0)return 'spell';return 'attack';
}
function intentInfo(b){
  if(b.enemyStun>0)return {cls:'',text:`敌方被定身，本回合无法行动`};
  if(b.intent==='burst')return {cls:'burst',text:`危险预警：敌方即将释放「${b.skillName}」重击！使用神通破招或用守御减伤`};
  if(b.intent==='charge')return {cls:'charge',text:`敌方正在蓄势「${b.skillName}」，下回合将爆发重击 · 神通可破招`};
  if(b.intent==='spell')return {cls:'',text:`敌方准备施展灵术「${b.skillName}」，伤害略高于普攻`};
  return {cls:'',text:'敌方意图：普通攻击'};
}
function startBattle(m,opts={}){
  const prof=ENEMY_PROFILES_V2[m.id]||ENEMY_PROFILES_V2[0],boss=!!opts.boss,idx=Math.max(0,m.enemies.indexOf(opts.name)),name=opts.name||m.enemies[rnd(0,m.enemies.length)];
  const role=opts.role||(boss?'妖王':ROLES_V2[rnd(0,ROLES_V2.length-1)][0]),hpMult=boss?2.65:({坦克:1.3,刺客:.85}[role]||1),atkMult=boss?1.2:({刺客:1.18,坦克:.88}[role]||1),defMult=boss?1.2:(role==='坦克'?1.3:1);
  const ehp=Math.round(prof.hp*hpMult*(.94+Math.random()*.12));
  battle={mapId:m.id,name,isBoss:boss,role,skillName:boss?prof.skill+'·灭':prof.skill,maxHp:ehp,hp:ehp,atk:Math.round((prof.atk+idx*1.5)*atkMult),def:Math.round(prof.def*defMult),round:1,charging:false,intent:'attack',enemyStun:0,burn:0,burnDmg:0,weaken:0,shield:0,playerShield:0,reflectTurns:0,cds:{},logs:[{type:'sys',text:`你在${m.name}遭遇了${boss?'首领':'「'+name+'」'}（${role}），战斗开始！`}],renderedCount:0,over:null,auto:false,reward:null,firstStrike:true};
  battle.intent=computeEnemyIntent(battle);renderBattleModal();startBattleLoopIfNeeded();
}
function startBossFight(mapId){const m=MAPS[mapId];if(!isMapUnlocked(m)){toast('尚未满足前往条件');return;}if(state.energy<18){toast('挑战首领需 18 点精力');return;}state.energy-=18;state.stats.battles++;state.stats.explores=(state.stats.explores||0)+1;startBattle(m,{boss:true,name:m.enemies[m.enemies.length-1]+'王'});}
function explore(mapId){
  const m=MAPS[mapId];if(!m||!isMapUnlocked(m)){toast('境界或仙界门槛未到，禁制挡住了去路');return;}const cost=state.sect==='wanderer'?9:10;if(state.energy<cost){toast(`精力不足，探索需 ${cost} 精力，可调息或稍候`);return;}
  state.energy-=cost;state.stats.battles++;state.stats.explores=(state.stats.explores||0)+1;const roll=Math.random();
  if(roll<.66){startBattle(m);return;}
  if(roll<.86){const n=rnd(3,6)+(state.caveLevels.field-1>>1);bagAdd(m.drop,n);if(m.id===0)bagAdd('herb',2);addQi(qiMax()*.07);earnStones(rnd(8,18));addLog(`在${m.name}寻得${MATS[m.drop].name} ×${n}，修为亦有小进。`);saveAndHeader();renderGame();sound('success');openResultNote(`${m.name} · 寻药`, `你在一处背阴石缝找到灵药，采得 ${MATS[m.drop].name} ×${n}，并拾得些许散碎灵石。`);return;}
  const stones=rnd(22,45)+m.id*18;earnStones(stones);addQi(qiMax()*.05);addLog(`在${m.name}与云游散修论道，获赠灵石 ${stones}。`);saveAndHeader();renderGame();openResultNote(`${m.name} · 散修论道`,`你与一位云游散修煮酒论道，临别获赠盘缠灵石 ${stones}。`);
}
function renderBattleModal(){
  if(!battle)return;openModal(`<div class="modal-head"><h2 id="battleTitle">狭路相逢</h2><span id="battleCloseSlot"></span></div><div class="modal-body">
    <div class="battle-arena"><div class="battle-enemy-head"><div><div class="eyebrow" id="enemySub"></div><div class="enemy-title" id="enemyName"></div></div><span class="chip red" id="enemyRole"></span></div>
      <div class="enemy-hp-bar"><i id="enemyHpFill"></i></div><div class="tiny" id="enemyHpText" style="color:rgba(255,255,255,.78)"></div>
      <div class="intent-banner" id="intentBanner"></div><div class="battle-status" id="battleStatus"></div>
      <div class="battle-vs"><div><span>我方气血</span><strong id="myHpBattle"></strong></div><div style="color:var(--color-gold)">第 <b id="battleRound"></b> 合</div><div style="text-align:right"><span>灵力 / 护盾</span><strong id="myMpBattle"></strong></div></div></div>
    <div class="battle-log" id="battleLog"></div><div id="battleResultBox"></div><div class="battle-actions battle-actions-v2" id="battleActions"></div>
  </div>`);if(battle){battle.renderedCount=0;syncBattleDOM();}
}
function usableSkillsInBattle(){return (state.equippedSkills||[]).filter(id=>id&&SKILLS_V2[id]);}
function syncBattleDOM(){
  const b=battle;if(!b||!$('#battleLog')){if(b)renderBattleModal();return;}const st=stats(),pct=Math.max(0,b.hp/b.maxHp*100),ii=intentInfo(b);
  $('#battleTitle').textContent=b.over?'战斗结束':b.isBoss?'首领讨伐':'狭路相逢';$('#battleCloseSlot').innerHTML=b.over?'<button class="icon-btn" data-act="closeBattle" aria-label="关闭">✕</button>':'';
  $('#enemySub').textContent=`${MAPS[b.mapId].name} · 第 ${b.round} 回合`;$('#enemyName').textContent=b.name;$('#enemyRole').textContent=`${b.role} · 攻${b.atk} 防${b.def}`;
  $('#enemyHpFill').style.width=pct+'%';$('#enemyHpText').textContent=`敌方气血 ${Math.max(0,Math.round(b.hp))} / ${b.maxHp}`;$('#intentBanner').className='intent-banner '+ii.cls;$('#intentBanner').textContent=ii.text;
  $('#battleStatus').innerHTML=[b.burn>0?`灼烧 ${b.burn} 回合`:'',b.enemyStun>0?`定身 ${b.enemyStun}`:'',b.weaken>0?`攻击削弱`:'',b.playerShield>0?`我方护盾 ${b.playerShield}`:'',b.reflectTurns>0?`反震 ${b.reflectTurns}回合`:''].filter(Boolean).map(x=>`<span>${x}</span>`).join('');
  $('#myHpBattle').textContent=`${Math.ceil(state.hp)} / ${st.maxHp}`;$('#myMpBattle').textContent=`${Math.ceil(state.mp)} / ${b.playerShield}`;$('#battleRound').textContent=b.round;
  const log=$('#battleLog');for(let i=b.renderedCount;i<b.logs.length;i++){const l=b.logs[i],p=document.createElement('p');p.className=l.type;p.textContent=l.text;log.appendChild(p);}b.renderedCount=b.logs.length;while(log.children.length>45)log.removeChild(log.firstChild);log.scrollTop=log.scrollHeight;
  const rb=$('#battleResultBox');rb.innerHTML=b.over?`<div class="callout">${b.over==='win'?`斩妖除魔！战利品已收入囊中：灵石 +${b.reward.stones}、修为提升${b.reward.extra?'、'+b.reward.extra:''}`:b.over==='flee'?'你成功施展身法脱离战斗，未损分毫。':'你不敌对手，退回洞府调息。损失少量灵石，已保住性命。'}</div>`:'';
  if(b.over){$('#battleActions').innerHTML=`<button class="btn primary block" style="grid-column:1/-1" data-act="${b.over==='win'?'continueBattle':'closeBattle'}">${b.over==='win'?'乘胜追击 · '+(state.sect==='wanderer'?9:10)+'精力':b.over==='flee'?'返回山河':'疗伤回城'}</button>`;return;}
  const skillBtns=usableSkillsInBattle().map(id=>{const s=SKILLS_V2[id],cd=b.cds[id]||0,disabled=cd>0||state.mp<s.cost;return `<button class="btn ink skill-btn" data-bact="skill:${id}" ${disabled?'disabled':''}><span>${s.short}</span><small>${cd>0?'冷却'+cd:state.mp<s.cost?'灵力不足':s.cost+'灵力'}</small></button>`;}).join('');
  $('#battleActions').innerHTML=`<button class="btn ink skill-btn" data-bact="attack"><span>御剑普攻</span><small>触发功法普攻特性</small></button>${skillBtns}<button class="btn soft skill-btn" data-bact="defend"><span>守御</span><small>减伤+护盾+回灵</small></button><button class="btn skill-btn" data-bact="heal" ${countBag('healPill')<1?'disabled':''}><span>回春丹</span><small>剩 ${countBag('healPill')}</small></button><button class="btn soft skill-btn" data-bact="auto"><span>${b.auto?'停止自动':'自动战斗'}</span><small>智能选招</small></button><button class="btn soft skill-btn" data-bact="flee"><span>遁走</span><small>脱离战斗</small></button>`;
}
function floatDmg(text,enemy=true){if(state.noDamageNumbers)return;const box=$('.battle-arena');if(!box)return;const r=box.getBoundingClientRect(),d=document.createElement('div');d.className='float-dmg';d.style.color=enemy?'#b33325':'#fff3d6';d.style.left=(r.left+(enemy?r.width*.55:r.width*.2))+'px';d.style.top=(r.top+r.height*.35)+'px';d.textContent=text;document.body.appendChild(d);setTimeout(()=>d.remove(),850);}
function pushBattle(type,text){if(battle)battle.logs.push({type,text});}
function dealDamageToEnemy(mult,ignoreDef=0,label='攻击',isSkill=false){
  const b=battle,st=stats(),se=activeSetEffects();let crit=Math.random()<(b.firstStrike&&se.thunder3?.99:st.crit);b.firstStrike=false;
  let effectiveDef=b.def*(1-ignoreDef),dmg=Math.max(3,Math.round((st.atk*mult*(.9+Math.random()*.2)-effectiveDef*.55)*(crit?1.75:1)));if(isSkill&&se.star3)dmg=Math.round(dmg*1.2);
  b.hp-=dmg;let extra='';const tech=state.technique;
  if(!isSkill&&tech==='qingmu'){const heal=Math.round(st.maxHp*.03);state.hp=Math.min(st.maxHp,state.hp+heal);extra=`并恢复 ${heal} 气血`;}
  if(!isSkill&&tech==='taixu'&&Math.random()<.28){const second=Math.max(2,Math.round(dmg*.5));b.hp-=second;extra=`触发剑意连斩，追加 ${second} 伤害`;}
  const steal=st.lifesteal;if(steal>0){const h=Math.round(dmg*steal);state.hp=Math.min(st.maxHp,state.hp+h);}
  pushBattle('me',`${label}${crit?'暴击':''}造成 ${dmg} 点伤害${extra?'，'+extra:''}。`);floatDmg('-'+dmg,true);sound('hit');return dmg;
}
function performSkill(skillId){
  const b=battle,s=SKILLS_V2[skillId];if(!b||b.over||!s)return false;if(!state.equippedSkills.includes(skillId)){toast('该神通未放入神通槽');return false;}
  if((b.cds[skillId]||0)>0){toast('神通尚在调息冷却');return false;}if(state.mp<s.cost){toast('灵力不足，无法施展神通');return false;}
  state.mp-=s.cost;b.cds[skillId]=s.cd;let label=`施展神通「${s.name}」`;
  if((b.intent==='burst'||b.intent==='charge')&&b.enemyStun<=0){const rate=b.intent==='burst'?.66+stats().crit*.4:1;if(Math.random()<rate){b.charging=false;b.enemyStun=1;b.intent='stun';pushBattle('sys',`破招成功！你的神通打断了「${b.skillName}」，敌方本回合无法行动！`);label+='（破招）';}else pushBattle('sys',`破招差了一线，敌方的攻势仍然压了下来！`);}
  if(s.type==='combo'){dealDamageToEnemy(s.mult,.3,'第一式',true);if(b.hp>0)dealDamageToEnemy(s.mult,.3,'第二式',true);}else dealDamageToEnemy(s.mult,s.type==='pierce'?.6:0,label,true);
  
  if(s.type==='heal'){const h=Math.round(stats().maxHp*.12);state.hp=Math.min(stats().maxHp,state.hp+h);pushBattle('me',`青木生气入体，恢复气血 ${h}。`);}
  if(s.type==='stun'&&b.hp>0&&Math.random()<.65){b.enemyStun=Math.max(1,b.enemyStun);pushBattle('me','灵藤缠住敌手，目标被定身！');}
  if(s.type==='burn'&&b.hp>0){b.burn=3;b.burnDmg=Math.round(stats().atk*.28);pushBattle('me',`烈焰灼烧经脉，将持续 3 回合受到伤害。`);}
  if(s.type==='shield'){b.playerShield+=Math.round(stats().def*2.5);pushBattle('me',`玄水凝成护盾，护盾值 +${Math.round(stats().def*2.5)}。`);}
  if(s.type==='reflect'){b.reflectTurns=2;pushBattle('me','沧澜镜影已开启，两回合内反弹部分伤害。');}
  if(s.type==='drain'||s.type==='demon'){const h=Math.round(stats().maxHp*(s.type==='drain'?.07:.09));state.hp=Math.min(stats().maxHp,state.hp+h);if(b.hp>0&&s.type==='demon'){b.weaken=2;state.karma.demon+=2;pushBattle('me',`魔域侵蚀，恢复气血 ${h}，敌方攻击被削弱两回合。`);}else pushBattle('me',`吸取敌人精血，恢复气血 ${h}。`);}
  finishPlayerTurn(skillId);return true;
}
function castSkill(skillId){if(!battle||battle.over)return false;const ok=performSkill(skillId);if(battle){syncBattleDOM();saveAndHeader();}return ok;}
function performAttack(){
  const b=battle;if(!b||b.over)return;dealDamageToEnemy(1,0,'挥剑直取要害');finishPlayerTurn(null);
}
function performDefend(){
  const b=battle,st=stats();b.shieldStance=true;b.playerShield+=Math.round(st.def*2);state.mp=Math.min(st.maxMp,state.mp+Math.round(st.maxMp*.18));pushBattle('me',`你运转护体罡气，灵力回复，凝成 ${Math.round(st.def*2)} 点护盾并大幅减伤。`);finishPlayerTurn(null);
}
function finishPlayerTurn(usedSkillId){
  const b=battle;if(!b||b.over)return;
  if(b.burn>0){b.hp-=b.burnDmg;b.burn--;pushBattle('sys',`灼烧发作，敌人损失 ${b.burnDmg} 点气血。`);if(b.hp<=0){b.hp=0;winBattle();return;}}
  resolveEnemyTurn(usedSkillId);
}
function resolveEnemyTurn(usedSkillId){
  const b=battle;if(!b||b.over)return;const st=stats();let dealt=0;
  if(b.enemyStun>0){b.enemyStun--;pushBattle('sys',`${b.name}被定身束缚，本回合未能出手。`);}
  else if(b.intent==='charge'){b.charging=true;pushBattle('foe',`${b.name}引动天地灵气，正在蓄力「${b.skillName}」！`);}
  else{let mult=b.intent==='burst'?1.85:b.intent==='spell'?1.28:1;let atk=b.atk*(b.weaken>0?.78:1);let raw=Math.max(2,atk*mult*(.9+Math.random()*.2)-st.def*.46);if(b.shieldStance){raw*=.38;b.shieldStance=false;}raw=Math.round(raw);
    if(b.playerShield>0){const absorbed=Math.min(b.playerShield,raw);b.playerShield-=absorbed;raw-=absorbed;if(absorbed>0)pushBattle('me',`护盾抵消了 ${absorbed} 点伤害。`);}
    dealt=raw;state.hp-=dealt;pushBattle('foe',`${b.name}${b.intent==='burst'?'爆发重击「'+b.skillName+'」':b.intent==='spell'?'施展灵术':'发起攻击'}，你受到 ${dealt} 点伤害。`);floatDmg('-'+dealt,false);
    if(b.reflectTurns>0){const ref=Math.round(dealt*.35);b.hp-=ref;pushBattle('me',`沧澜反震对敌人造成 ${ref} 伤害。`);}
    if(b.intent==='burst')b.charging=false;
  }
  b.reflectTurns=Math.max(0,b.reflectTurns-1);b.weaken=Math.max(0,b.weaken-1);
  Object.keys(b.cds).forEach(k=>{if(k!==usedSkillId&&b.cds[k]>0)b.cds[k]--;});
  if(b.hp<=0){b.hp=0;winBattle();return;}
  if(state.hp<=0){
    state.hp=0;const loss=Math.min(state.stones,Math.max(5,Math.round(state.stones*.06)));state.stones-=loss;state.hp=Math.round(stats().maxHp*.42);state.mp=Math.round(stats().maxMp*.42);b.over='lose';b.auto=false;pushBattle('sys',`你不慎落败，捏碎遁符逃回洞府。遗失灵石 ${loss}，已在洞府苏醒。`);addLog(`在${MAPS[b.mapId].name}败于${b.name}，损失灵石 ${loss}。`);closeBattleLoop();return;
  }
  b.round++;b.intent=computeEnemyIntent(b);
}
function battleAction(act,isAuto=false){
  const b=battle;if(!b||b.over)return;
  if(act==='auto'){b.auto=!b.auto;if(b.auto)startBattleLoopIfNeeded();else closeBattleLoop();syncBattleDOM();return;}
  b.auto=isAuto?b.auto:b.auto;
  if(act==='flee'){if(Math.random()<.74){b.over='flee';b.auto=false;pushBattle('sys',`你施展身法脱离战局，成功摆脱${b.name}。`);closeBattleLoop();}else{pushBattle('foe','去路被封，遁走失败！');resolveEnemyTurn(null);}}
  else if(act==='heal'){if(countBag('healPill')<1){toast('没有回春丹了');return;}removeBag('healPill',1);const h=Math.round(stats().maxHp*.48);state.hp=Math.min(stats().maxHp,state.hp+h);pushBattle('me',`服下回春丹，气血恢复 ${h}。`);finishPlayerTurn(null);}
  else if(act==='defend')performDefend();
  else if(act.startsWith('skill:')){const id=act.slice(6);if(!castSkill(id))return;}
  else performAttack();
  syncBattleDOM();saveAndHeader();
}
function startBattleLoopIfNeeded(){
  closeBattleLoop();battleTimer=setInterval(()=>{if(!battle||!battle.auto||battle.over){closeBattleLoop();return;}if(state.hp<stats().maxHp*.28&&countBag('healPill')>0){battleAction('heal',true);return;}const skill=usableSkillsInBattle().find(id=>(battle.cds[id]||0)===0&&state.mp>=SKILLS_V2[id].cost);if(skill)castSkill(skill);else battleAction('attack',true);},850);
}
function closeBattleLoop(){if(battleTimer){clearInterval(battleTimer);battleTimer=null;}}
function winBattle(){
  const b=battle,m=MAPS[b.mapId];b.over='win';b.auto=false;closeBattleLoop();const mult=b.isBoss?3:1,stones=Math.round((38+m.id*28)*mult),qiPct=b.isBoss?.34:.16,dropN=rnd(2,4)*mult;
  bagAdd(m.drop,dropN);earnStones(stones);addQi(qiMax()*qiPct);state.stats.kills++;if(b.isBoss)state.stats.bossKills=(state.stats.bossKills||0)+1;
  let extra=`${MATS[m.drop].name} ×${dropN}`;if(Math.random()<.2){bagAdd('qiPill',1);extra+='、聚气散 ×1';}
  const dropPool=[['sword1','robe1','ring1'],['sword1','robe1','ring1'],['sword2','ring2'],['robe2','sword2'],['sword3','robe3','pendant1'],['sword3','robe3','pendant1'],['sword3','pendant1'],['sword3','robe3']][m.id]||['sword1'];
  if(b.isBoss||Math.random()<(state.npcFavor.fox>=8?.24:.15)){const rarity=b.isBoss?(m.id>=4?'immortal':'treasure'):(m.id>=3?'spirit':'common'),it=addEquipDrop(dropPool[rnd(0,dropPool.length-1)],rarity);extra+=`、${RARITIES_V2[rarity].name}·${EQUIP_TEMPLATES[it.itemId].name}`;}
  if(activeSetEffects().qingmu3)state.hp=Math.min(stats().maxHp,state.hp+Math.round(stats().maxHp*.12));
  b.reward={stones,qi:qiPct,extra};pushBattle('sys',`你击败了${b.name}！灵石 +${stones}，${extra} 已收入囊中。`);addLog(`在${m.name}${b.isBoss?'讨伐首领':'击败'}${b.name}，获灵石 ${stones} 与${extra}。`);sound('success');state.hp=Math.min(stats().maxHp,state.hp+stats().maxHp*.08);saveAndHeader();
}
function closeBattle(){if(!battle)return;if(!battle.over){toast('战斗中需先遁走或分出胜负');return;}closeBattleLoop();battle=null;$('#modalRoot').innerHTML='';saveAndHeader();renderGame();}

/* ==================== 界面渲染覆盖 ==================== */
function renderCult(){
  const st=stats(),max=qiMax(),pct=Math.min(100,state.qi/max*100),root=getRoot(),tech=TECHNIQUES[state.technique],tLv=state.techLevels[state.technique]||1,canBreak=state.qi>=max,ringR=91,circ=2*Math.PI*ringR,dash=circ*pct/100;
  const upCost=Math.round(55*tLv*tLv*(state.technique==='qingmu'?1:1.2));
  return `<div class="tab-page"><section class="hero-card"><div class="hero-top"><div><div class="eyebrow">${esc(state.name)} · ${esc(state.activeTitle||state.titles?.[0]||'求道者')}</div><div class="realm-name">${REALMS[state.realm].name}<small>第 ${state.layer} 层</small></div></div><span class="root-tag">${esc(root.name)}</span></div>
    <div class="ring-wrap"><svg class="meridian-ring" viewBox="0 0 220 220" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d28c"/><stop offset="1" stop-color="#a83d2d"/></linearGradient></defs><circle cx="110" cy="110" r="102" fill="none" stroke="rgba(255,255,255,.08)" stroke-dasharray="2 6"/><g class="ring-ring"><circle cx="110" cy="110" r="99" fill="none" stroke="rgba(198,160,91,.25)"/><circle cx="110" cy="11" r="3" fill="#c6a05b"/><circle cx="209" cy="110" r="2" fill="#c6a05b"/></g><circle cx="110" cy="110" r="${ringR}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7"/><circle id="qiRingCircle" cx="110" cy="110" r="${ringR}" fill="none" stroke="url(#ringGrad)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 110 110)"/><circle cx="110" cy="110" r="74" fill="rgba(255,255,255,.025)" stroke="rgba(198,160,91,.14)"/></svg><div class="ring-center"><div class="qi-num" id="qiNum">${fmt(state.qi)}</div><div class="qi-label" id="qiLabel">修为 / ${fmt(max)}</div></div></div>
    <p class="hero-quote">“${QUOTES[(totalLevel()+state.stats.cultivations)%QUOTES.length]}”</p><div class="progress-track"><div class="progress-fill" id="qiProgress" style="width:${pct}%"></div></div><div class="progress-meta"><span id="qiPctText">周天圆满度 ${pct.toFixed(1)}%</span><span>修炼加成 ×${st.qiMult.toFixed(2)}</span></div>
    <div class="hero-actions"><button class="btn primary" data-act="cultivate">打坐吐纳</button><button class="btn ghost-dark" data-act="openBreak" ${canBreak?'':'disabled'}>${state.layer===9?'渡劫破境':'冲击瓶颈'}</button></div>
    <div class="batch-grid"><button class="btn ghost-dark" data-v2="batch10">闭关 ×10</button><button class="btn ghost-dark" data-v2="batchFull">修至圆满</button><button class="btn ghost-dark" data-act="rest">调息</button></div>
    <div class="cult-tools"><button class="btn ghost-dark sm auto-toggle" data-act="toggleAuto" aria-pressed="${state.cultModeAuto}">${state.cultModeAuto?'自动吐纳 · 开':'自动吐纳 · 关'}</button><button class="btn ghost-dark sm" data-v2="cycleSpeed">吐纳速度 ×${state.cultSpeed}</button></div></section>
    ${renderQuestCard()}
    <div class="stat-grid"><div class="stat-cell"><strong>${st.atk}</strong><span>攻击</span></div><div class="stat-cell"><strong>${st.def}</strong><span>防御</span></div><div class="stat-cell"><strong>${st.maxHp}</strong><span>气血</span></div><div class="stat-cell"><strong>${Math.round(st.crit*100)}%</strong><span>暴击</span></div></div>
    <div class="section-head"><h2 class="section-title">功法与神通</h2><button class="btn sm soft" data-v2="skills">神通配置</button></div>
    <div class="card brackets"><label class="tiny muted" for="techSelect">当前主修功法</label><select id="techSelect" class="text-input" style="margin:4px 0 10px" data-v2-change="selectTech">${state.techniques.map(id=>`<option value="${id}" ${id===state.technique?'selected':''}>${TECHNIQUES[id].name} · 第${state.techLevels[id]||1}重</option>`).join('')}</select><div class="item-name">${tech.name}<span class="tech-level">第 ${tLv} 重</span></div><div class="item-desc">${tech.desc}</div><div class="small pine-text" style="margin:6px 0 10px">重数加成：修炼与攻击再增 ${Math.round((1+(tLv-1)*.045-1)*100)}%</div><div class="cult-tools" style="margin-top:0"><button class="btn sm ink" data-v2="upgradeTech" data-id="${state.technique}" ${tLv>=9?'disabled':''}>升重（灵石${upCost}）</button><button class="btn sm soft" data-v2="skills">配置神通</button></div><div class="skill-chips">${state.equippedSkills.map((id,i)=>id?`<button class="skill-chip active" data-v2="skills" title="${esc(SKILLS_V2[id].desc)}">${i+1}号 · ${SKILLS_V2[id].short}</button>`:`<button class="skill-chip" data-v2="skills">+ 空神通槽</button>`).join('')}</div></div>
    ${state.legacyTalent?`<div class="callout">轮回先天天赋：<b>${LEGACY_TALENTS_V2[state.legacyTalent].name}</b>（第 ${state.reincarnations+1} 世）· 道韵 ${state.daoRhythm}</div>`:''}
    <div class="section-head"><h2 class="section-title">修行手札</h2><span class="section-note">近来前尘</span></div>${state.logs.slice(0,3).map(l=>`<div class="log-paper"><time>${esc(l.time)}</time>${esc(l.text)}</div>`).join('')||'<div class="empty-state small">手札尚是空白。</div>'}</div>`;
}
function updateCultWidgets(){
  if(currentTab!=='cult'||!state.created)return;const max=qiMax(),pct=Math.min(100,state.qi/max*100),r=91,c=2*Math.PI*r,n=$('#qiNum');
  if(n){n.textContent=fmt(state.qi);$('#qiLabel').textContent=`修为 / ${fmt(max)}`;$('#qiProgress').style.width=pct+'%';$('#qiPctText').textContent=`周天圆满度 ${pct.toFixed(1)}%`;$('#qiRingCircle').setAttribute('stroke-dasharray',`${c*pct/100} ${c}`);const b=$('[data-act="openBreak"]');if(b)b.disabled=state.qi<max;}
}
function renderTravel(){
  const cur=MAPS[selectedMap]||MAPS[0],ok=isMapUnlocked(cur),energyCost=state.sect==='wanderer'?9:10;
  return `<div class="tab-page">${state.immortal?.unlocked?`<div class="install-banner"><span>仙门已开 · 法则感悟与仙职晋升已开启</span><button class="btn sm primary" data-v2="immortal">仙界面板</button></div>`:''}<div class="section-head"><h2 class="section-title">万里山河</h2><span class="section-note">探索 ${energyCost} 精力 · 首领 18 精力</span></div>
  <section class="card map-card brackets"><div class="map-banner ${ok?'':'locked'}"><div class="eyebrow">${ok?'灵气汇聚 · 杀机暗藏':'禁制笼罩 · 尚未解锁'}</div><h3>${esc(cur.name)}</h3></div><div class="map-body"><p class="small muted">${esc(cur.desc)}</p><div class="enemy-tags">${cur.enemies.map(e=>`<span class="chip">${esc(e)}</span>`).join('')}<span class="chip gold">特产 ${MATS[cur.drop].name}</span></div><div style="display:grid;grid-template-columns:1.2fr 1fr;gap:7px"><button class="btn primary" data-act="explore" data-map="${cur.id}" ${!ok?'disabled':''}>探索历练</button><button class="btn ink" data-v2="bossFight" data-map="${cur.id}" ${!ok?'disabled':''}>挑战首领</button></div></div></section>
  <div class="section-head"><h2 class="section-title">选择地域</h2><span class="section-note">第 ${totalLevel()} 周天</span></div><div class="row-list">${MAPS.map(m=>{const can=isMapUnlocked(m),req=m.immortal?'需白日飞升解锁仙界':`需第 ${m.unlock} 周天`;return `<button class="map-choice ${selectedMap===m.id?'active':''} ${can?'':'locked'}" data-act="selectMap" data-map="${m.id}"><div><div class="item-name">${esc(m.name)}${m.immortal?'<span class="chip red" style="margin-left:4px">仙界</span>':''}</div><div class="item-desc">${can?esc(m.sub):req}</div></div><span class="chip ${can?'green':''}">${can?'可前往':'未解锁'}</span></button>`;}).join('')}</div></div>`;
}
function renderFate(){
  const allDone=!state.eventSlots.some(Boolean),k=state.karma;const flagLabels={swordMaster:'古剑传人',demonFavored:'魔门关注',righteousStar:'正道新星',foxFriend:'灵狐之友',merchantAlly:'商道盟友',healerName:'仁医之名',relicKey:'古府钥匙',pestsSolved:'丹道新星',starChosen:'星命之人'};
  return `<div class="tab-page"><div class="section-head"><h2 class="section-title">红尘机缘</h2><span class="section-note">已了结 ${state.stats.events} 段</span></div><div class="karma-grid"><div class="karma-cell"><strong class="pine-text">${k.good}</strong><span>正道善缘</span></div><div class="karma-cell"><strong class="accent-text">${k.demon}</strong><span>魔心业障</span></div><div class="karma-cell"><strong class="gold">${k.insight}</strong><span>悟性洞察</span></div></div>
  ${Object.keys(flagLabels).some(f=>state.flags[f])?`<div class="card" style="padding:10px"><div class="tiny muted">因果印记</div><div class="enemy-tags">${Object.keys(flagLabels).filter(f=>state.flags[f]).map(f=>`<span class="chip red">${flagLabels[f]}</span>`).join('')}</div></div>`:''}
  ${state.eventSlots.map((id,idx)=>{if(!id)return `<div class="done-card"><div class="serif" style="font-size:17px;color:var(--color-text)">此段因缘已了</div><div class="tiny">前尘已记入修行手札</div></div><div style="height:8px"></div>`;const ev=EVENTS.find(e=>e.id===id);if(!ev)return '';return `<article class="card event-card"><div class="event-head"><h3>${esc(ev.title)}${ev.chainStage?`<span class="chain-badge">第${ev.chainStage}折</span>`:''}</h3><span class="chip red">${esc(ev.tag)}</span></div><div class="event-body"><p>${esc(ev.text)}</p>${ev.choices.map((c,ci)=>{const ok=(!c.cost||state.stones>=c.cost)&&(!c.need||c.need(state));return `<button class="choice-btn" data-act="chooseEvent" data-slot="${idx}" data-choice="${ci}" ${ok?'':'disabled'}><span>${esc(c.label)}<small>${esc(c.detail)}</small></span><span class="choice-arrow">›</span></button>`;}).join('')}</div></article>`;}).join('')}
  <button class="btn ${allDone?'primary':'soft'} block" data-act="refreshEvents">${allDone?'再寻三段新机缘':'换一批天机'} · ${allDone&&Date.now()-state.lastEventRefresh>60000?0:8} 灵石</button></div>`;
}
function renderCave(){return `<div class="tab-page"><div class="cave-upgrades">${[['formation','聚灵阵','修炼 +'+(state.caveLevels.formation-1)*7+'%'],['furnace','炼丹炉','双丹率 '+Math.round(furnaceDoubleChance()*100)+'%'],['field','灵田','周期 -'+Math.round((1-fieldSpeedFactor())*100)+'%']].map(([k,n,s])=>`<div class="cave-up-card"><b>${n}</b><span>Lv.${state.caveLevels[k]}<br>${s}</span><button class="btn sm ${state.caveLevels[k]<10?'soft':''}" style="width:100%;padding:5px 3px" data-v2="upgradeCave" data-key="${k}" ${state.caveLevels[k]>=10?'disabled':''}>${state.caveLevels[k]>=10?'满级':'升级'}</button></div>`).join('')}</div><div class="subtabs four"><button class="${caveTab==='alchemy'?'active':''}" data-act="caveSub" data-sub="alchemy">丹房</button><button class="${caveTab==='farm'?'active':''}" data-act="caveSub" data-sub="farm">灵田</button><button class="${caveTab==='shop'?'active':''}" data-act="caveSub" data-sub="shop">坊市</button><button class="${caveTab==='sect'?'active':''}" data-act="caveSub" data-sub="sect">宗门</button></div>${caveTab==='alchemy'?renderAlchemy():caveTab==='farm'?renderFarm():caveTab==='shop'?renderShop():renderSect()}</div>`;}
function furnaceDoubleChance(){return Math.min(.9,(state.caveLevels.furnace-1)*.09+(getRoot().craftBonus?.3:0)+(state.legacyTalent==='danHeart'?.25:0)+(state.sect==='alchemy'?.15:0));}
function craft(id){const r=RECIPES.find(x=>x.id===id);if(!r||!canAffordCost(r.cost))return;Object.entries(r.cost).forEach(([k,n])=>removeBag(k,n));const n=1+(Math.random()<furnaceDoubleChance()?1:0);bagAdd(r.out,n);state.stats.crafts++;addLog(`丹成 ${PILLS[r.out].name} ×${n}，炉温正好。`);saveAndHeader();sound('success');toast(`丹成！${PILLS[r.out].name} ×${n}`);renderGame();}
function renderAlchemy(){return `<section class="card furnace-card"><div class="eyebrow" style="color:var(--color-muted)">地火温养 · 丹炉 Lv.${state.caveLevels.furnace}</div><svg class="furnace-svg" viewBox="0 0 130 118"><path d="M49 92c-9-14 6-24 0-36 12 7 13 19 16 23-1-17 10-24 9-35 13 14 18 33 7 48" fill="rgba(170,59,43,.28)"/><path d="M36 48h58l9 17-7 29H34l-7-29Z" fill="#314b40"/><path d="M31 55h68M39 39h52l3 9H36Z" fill="#233b32"/><path d="M44 40c-5-15 9-16 5-29M65 40c7-14-5-22 2-33" fill="none" stroke="#a78f68" stroke-width="3" stroke-linecap="round"/></svg><h3 style="font-size:20px">青铜八卦炉</h3><p class="tiny muted">当前一炉双丹概率 ${Math.round(furnaceDoubleChance()*100)}%，升级丹炉可继续提升</p></section>${RECIPES.map(r=>{const p=PILLS[r.out];return `<div class="list-item"><div class="item-glyph">${p.glyph}</div><div class="item-main"><div class="item-name">${p.name} · 持有 ${countBag(p.id)}</div><div class="item-desc">${r.hint} · ${p.desc}</div><div class="recipe-cost" style="justify-content:flex-start;margin-bottom:0">${Object.entries(r.cost).map(([k,n])=>`<span class="chip ${countBag(k)>=n?'green':''}">${MATS[k].name} ${countBag(k)}/${n}</span>`).join('')}</div></div><button class="btn sm ${canAffordCost(r.cost)?'ink':''}" data-act="craft" data-recipe="${r.id}" ${canAffordCost(r.cost)?'':'disabled'}>开炉</button></div>`;}).join('')}`;}
function fieldSpeedFactor(){return 1/(1+(state.caveLevels.field-1)*.16+(state.sect==='alchemy'?.1:0));}
function farmDurationSeconds(type){const t=FARM_TYPES.find(x=>x.type===type)||FARM_TYPES[0];return Math.max(8,Math.round(t.seconds*fieldSpeedFactor()));}
function plantFarm(i){const f=state.farms[i];if(!f||f.plantedAt)return;f.plantedAt=Date.now();f.readyAt=f.plantedAt+farmDurationSeconds(f.type)*1000;saveState();renderGame();toast(`已播下灵种，约 ${farmDurationSeconds(f.type)} 秒成熟`);}
function harvestFarm(i){const f=state.farms[i],t=FARM_TYPES.find(x=>x.type===f.type);if(!f||!f.plantedAt||Date.now()<f.readyAt)return;const n=rnd(t.yield[0],t.yield[1])+Math.floor((state.caveLevels.field-1)/2);bagAdd(f.type,n);f.plantedAt=0;f.readyAt=0;addLog(`灵田丰收，收获${t.name} ×${n}。`);saveAndHeader();sound('success');toast(`收获 ${t.name} ×${n}`);renderGame();}
function renderFarm(){return `<div class="callout">灵田 Lv.${state.caveLevels.field}：生长速度提升 ${Math.round((1/fieldSpeedFactor()-1)*100)}%，高等级还能增加每次收成。</div><div class="farm-grid">${state.farms.map((f,i)=>{const t=FARM_TYPES.find(x=>x.type===f.type)||FARM_TYPES[0],left=Math.max(0,Math.ceil((f.readyAt-Date.now())/1000)),planted=f.plantedAt>0;return `<div class="farm-plot"><div class="soil-icon"></div><div class="item-main"><div class="item-name">第 ${i+1} 畦 · ${t.name}</div><div class="item-desc">${planted?(left>0?`约 <b data-farm-timer="${i}">${left}</b> 秒成熟`:'灵药成熟，灵光四溢'):`成熟周期 ${farmDurationSeconds(f.type)} 秒`}</div></div>${!planted?`<button class="btn sm ink" data-act="plantFarm" data-plot="${i}">播种</button>`:left<=0?`<button class="btn sm primary" data-act="harvestFarm" data-plot="${i}">收取</button>`:'<span class="chip green">生长中</span>'}</div>`;}).join('')}</div>`;}
function shopPrice(base){const favorDisc=Math.min(.12,Math.max(0,state.npcFavor.merchant-5)*.01),merchDisc=Math.min(.08,(state.reputation.merchant||0)*.004),sectDisc=state.sect==='wanderer'?.05:0;return Math.max(1,Math.round(base*(1-favorDisc-merchDisc-sectDisc)));}
function renderShop(){const disc=Math.round((1-shopPrice(100)/100)*100);return `<div class="section-head"><h2 class="section-title">百宝坊市</h2><span class="chip ${disc?'green':''}">${disc?'当前折扣 '+disc+'%':'童叟无欺'}</span></div><p class="tiny muted" style="margin:-4px 2px 8px">雾市掌柜好感与声望、散修盟身份均可提供折扣。</p><h3 class="serif small muted" style="margin:8px 2px">丹药柜台</h3>${SHOP_PILLS.map(id=>{const p=PILLS[id],pr=shopPrice(p.price);return `<div class="list-item"><div class="item-glyph">${p.glyph}</div><div class="item-main"><div class="item-name">${p.name}<span class="tiny muted"> · 有 ${countBag(id)}</span></div><div class="item-desc">${p.desc}</div></div><button class="btn sm" data-act="buyPill" data-id="${id}" ${state.stones<pr?'disabled':''}>${pr} 灵石</button></div>`;}).join('')}<h3 class="serif small muted" style="margin:14px 2px 7px">法器兵刃</h3>${SHOP_EQUIPS.map(id=>{const t=EQUIP_TEMPLATES[id],owned=ownsEquipTemplate(id),pr=shopPrice(t.price);return `<div class="list-item"><div class="item-glyph">${t.glyph}</div><div class="item-main"><div class="item-name">${t.name}</div><div class="item-desc">${t.desc}${t.setId?' · '+SETS_V2[t.setId].name:''}</div></div><button class="btn sm" data-act="buyEquip" data-id="${id}" ${state.stones<pr||owned?'disabled':''}>${owned?'已持有':pr+' 灵石'}</button></div>`;}).join('')}<h3 class="serif small muted" style="margin:14px 2px 7px" id="shopTechs">功法传承</h3>${SHOP_TECHS.map(id=>{const t=TECHNIQUES[id],owned=state.techniques.includes(id),pr=shopPrice(t.price);return `<div class="list-item"><div class="item-glyph">${t.short.slice(0,1)}</div><div class="item-main"><div class="item-name">${t.name}</div><div class="item-desc">${t.desc}</div></div><button class="btn sm ${!owned?'primary':''}" data-act="${owned?'equipTech':'buyTech'}" data-id="${id}" ${!owned&&state.stones<pr?'disabled':''}>${owned?'主修':pr+' 灵石'}</button></div>`;}).join('')}`;}
function buyPill(id){const p=PILLS[id],pr=p?shopPrice(p.price):0;if(!p||state.stones<pr)return;state.stones-=pr;bagAdd(id,1);saveAndHeader();toast(`购得${p.name} ×1`);renderGame();}
function buyEquip(id){const t=EQUIP_TEMPLATES[id];if(!t)return;const pr=shopPrice(t.price);if(state.stones<pr||ownsEquipTemplate(id))return;state.stones-=pr;addEquipDrop(id,'common');addLog(`在坊市购入法器「${t.name}」。`);saveAndHeader();sound('success');toast(`购得${t.name}，可到行囊查看词条`);renderGame();}
function renderBag(){
  const filters=[['all','全部'],['pill','丹药'],['equip','法器'],['mat','材料'],['log','手札']];let html='';
  if(bagFilter==='all'||bagFilter==='pill'){const pills=Object.keys(PILLS).filter(id=>countBag(id)>0);html+=`<div class="section-head"><h2 class="section-title">丹药</h2><span class="section-note">即点即用</span></div>${pills.length?pills.map(id=>{const p=PILLS[id];return `<div class="list-item"><div class="item-glyph">${p.glyph}</div><div class="item-main"><div class="item-name">${p.name} ×${countBag(id)}</div><div class="item-desc">${p.desc}</div></div><button class="btn sm ink" data-act="usePill" data-id="${id}" ${p.use==='break'?'disabled':''}>${p.use==='break'?'冲关时用':'服用'}</button></div>`;}).join(''):'<div class="empty-state small">暂无丹药。</div>'}`;}
  if(bagFilter==='all'||bagFilter==='equip'){
    const ac=activeSets();html+=`<div class="section-head"><h2 class="section-title">身上法器</h2><span class="section-note">点击鉴赏词条</span></div><div class="equip-grid">${['weapon','robe','accessory'].map((slot,i)=>{const u=state.equips[slot],it=state.bagEquips.find(x=>x.uid===u),t=it&&EQUIP_TEMPLATES[it.itemId];return `<button class="equip-slot" data-v2="${it?'openEquip':'noop'}" data-uid="${it?it.uid:''}"><b>${t?t.name:['兵刃','法衣','配饰'][i]}</b><span>${t?RARITIES_V2[it.rarity].name+' +'+it.level:'空槽位'}</span></button>`;}).join('')}</div>`;
    const activeSetKeys=Object.keys(ac).filter(k=>ac[k]>=2);if(activeSetKeys.length)html+=`<div class="callout" style="margin-top:8px">已激活套装：${activeSetKeys.map(k=>`${SETS_V2[k].name}（${ac[k]}件）`).join('、')}</div>`;
    const eqs=state.bagEquips.filter(x=>!Object.values(state.equips).includes(x.uid));html+=eqs.length?`<div class="row-list" style="margin-top:9px">${eqs.map(it=>`<div class="list-item"><div class="item-glyph">${EQUIP_TEMPLATES[it.itemId].glyph}</div><div class="item-main">${equipCardSummary(it)}</div><button class="btn sm ink" data-v2="openEquip" data-uid="${it.uid}">详情</button></div>`).join('')}</div>`:'<div class="tiny muted" style="text-align:center;padding:12px">包裹内暂无备用法器。强化与分解可在「详情」中操作。</div>';
  }
  if(bagFilter==='all'||bagFilter==='mat')html+=`<div class="section-head"><h2 class="section-title">天材地宝</h2><button class="btn sm soft" data-act="sellMats">售出全部</button></div>${Object.entries(MATS).map(([id,m])=>`<div class="list-item"><div class="item-glyph">${m.glyph}</div><div class="item-main"><div class="item-name">${m.name} ×${countBag(id)}</div><div class="item-desc">本轮收购价 ${materialSellPrice(id)} 灵石/份</div></div><button class="btn sm soft" data-act="sellOne" data-id="${id}" ${countBag(id)<1?'disabled':''}>卖1份</button></div>`).join('')}`;
  if(bagFilter==='all'||bagFilter==='log')html+=`<div class="section-head"><h2 class="section-title">道途成就</h2><span class="section-note">${state.achievements.length}/${ACHIEVEMENTS.length}</span></div><div class="badge-wall">${ACHIEVEMENTS.map(a=>`<div class="badge-card ${state.achievements.includes(a.id)?'':'locked'}"><strong>${state.achievements.includes(a.id)?'「'+a.name+'」':a.name}</strong><span class="tiny muted">${a.desc} · 奖 ${a.reward}</span></div>`).join('')}</div><div class="section-head"><h2 class="section-title">生平手札</h2><span class="section-note">最近记录</span></div>${state.logs.slice(0,30).map(l=>`<div class="log-paper"><time>${esc(l.time)}</time>${esc(l.text)}</div>`).join('')}`;
  return `<div class="tab-page"><div class="scroll-strip">${filters.map(([id,n])=>`<button class="pill-tab ${bagFilter===id?'active':''}" data-act="bagFilter" data-filter="${id}">${n}</button>`).join('')}</div>${html}</div>`;
}
function sellOne(id){if(countBag(id)<1)return;removeBag(id,1);earnStones(materialSellPrice(id));saveAndHeader();renderGame();}
function sellMats(){let total=0;Object.keys(MATS).forEach(id=>{total+=countBag(id)*materialSellPrice(id);state.bag[id]=0;});if(!total){toast('背包里没有可出售的材料');return;}earnStones(total);addLog(`售出材料，获得灵石 ${total}。`);saveAndHeader();toast(`材料售出，灵石 +${total}`);renderGame();}


/* ==================== V2 模块三A：宗门、洞府经济与因果机缘池 ==================== */
const SECTS_V2={
  sword:{id:'sword',name:'太一剑宗',short:'剑宗',desc:'攻伐第一，门人多剑修。宗门加成：攻击 +8%，高重功法升重更顺畅。',color:'#7c2f25'},
  alchemy:{id:'alchemy',name:'丹鼎阁',short:'丹阁',desc:'富甲一方，擅长草木炼丹。宗门加成：修炼 +5%，双丹率与灵田速度提升。',color:'#38624b'},
  wanderer:{id:'wanderer',name:'散修盟',short:'散修',desc:'自由自在，消息灵通。宗门加成：防御 +6%，历练精力 -1、坊市再享 5% 折扣。',color:'#4f5f72'},
  demon:{id:'demon',name:'幽冥魔宫',short:'魔宫',desc:'行事狠绝，以力证道。宗门加成：攻击 +10%、气血上限 -4%，宗门任务增长魔心。',color:'#5e385c'}
};
const SECT_POS_V2=['外门弟子','内门弟子','核心真传','长老','太上长老'],SECT_THRESH_V2=[0,30,90,180,300];
function getSectName(){return state.customSect&&state.sectName?state.sectName:(SECTS_V2[state.sect]?.name||'散修');}
function joinSect(id){
  if(!SECTS_V2[id]||state.sect){toast(state.sect?'你已经有宗门归属了':'未知宗门');return false;}if(totalLevel()<3){toast('达到炼气三层后方可拜入宗门');return false;}
  state.sect=id;state.customSect=false;state.sectPosition=0;state.sectContribution=20;state.sectMerit=20;addLog(`拜入${SECTS_V2[id].name}，成为一名外门弟子，获赠入门贡献 20。`);sound('success');saveAndHeader();renderGame();toast(`已拜入${SECTS_V2[id].name}`);return true;
}
function doSectTask(){
  if(!state.sect){toast('请先加入宗门');return false;}if(!spendEnergy(12)){toast('执行宗门任务需 12 点精力');return false;}
  const merit=rnd(15,23)+(state.sectPosition*2);state.sectContribution+=merit;state.sectMerit+=merit;state.sectTasks=(state.sectTasks||0)+1;earnStones(rnd(25,50)+state.sectPosition*15);addQi(qiMax()*.12);
  if(state.sect==='demon')state.karma.demon+=2;else state.karma.good+=1;addLog(`完成宗门委托，宗门贡献 +${merit}，累计功绩 ${state.sectMerit}。`);saveAndHeader();renderGame();toast(`任务完成：贡献 +${merit}`);return true;
}
function promoteSect(){
  if(!state.sect){toast('尚未加入宗门');return false;}const next=state.sectPosition+1;if(next>=SECT_POS_V2.length){toast('已至宗门最高职位');return false;}const need=SECT_THRESH_V2[next];
  if(state.sectMerit<need){toast(`晋升需累计功绩 ${need}（当前 ${state.sectMerit}）`);return false;}state.sectPosition=next;const title=`${getSectName()}${SECT_POS_V2[next]}`;if(!state.titles.includes(title))state.titles.push(title);state.activeTitle=title;state.permaAtk=(state.permaAtk||0)+5*next;addLog(`宗门晋升成功，晋为${SECT_POS_V2[next]}，攻击永久 +${5*next}。`);sound('success');saveAndHeader();renderGame();toast(`恭喜晋升：${SECT_POS_V2[next]}`);return true;
}
function exchangeSect(kind){
  if(!state.sect)return false;const costs={pill:18,tech:35,equip:48},cost=costs[kind];if(!cost||state.sectContribution<cost){toast(`宗门贡献不足（需要 ${cost}）`);return false;}
  state.sectContribution-=cost;if(kind==='pill'){bagAdd('foundationPill',1);toast('兑换破境丹 ×1');}if(kind==='tech'){const can=state.techniques.filter(id=>(state.techLevels[id]||1)<9);if(!can.length){state.sectContribution+=cost;toast('所有功法已满重，贡献已退回');return false;}const id=can[rnd(0,can.length-1)];state.techLevels[id]++;unlockTechSkills(id);toast(`藏经长老指点：《${TECHNIQUES[id].short}》提升一重`);}if(kind==='equip'){const pool=['sword2','robe2','ring2','sword3','robe3','pendant1'],id=pool[rnd(0,pool.length-1)];addEquipDrop(id,state.sectPosition>=2?'treasure':'spirit');toast('领取宗门宝库法器一件，已放入行囊');}
  saveAndHeader();renderGame();return true;
}
function runTournament(){
  if(!state.sect)return;const cd=10*60*1000,left=Math.max(0,state.lastTournament+cd-Date.now());if(left>0){toast(`宗门大比筹备中，约 ${Math.ceil(left/60000)} 分钟后开始`);return;}
  state.lastTournament=Date.now();const base=stats().power;let wins=0;const reports=[];
  for(let i=0;i<3;i++){const rival=base*(.72+i*.22)*(1+(state.sectPosition*.08)),score=base*(.88+Math.random()*.3)*(1+(Object.values(state.techLevels).reduce((a,b)=>a+b,0)/state.techniques.length-1)*.05);const win=score>rival;if(win)wins++;reports.push(`第 ${i+1} 场：你的战力发挥 ${Math.round(score)} 对阵对手 ${Math.round(rival)} —— ${win?'胜':'惜败'}`);}
  const merit=wins*25+10,con=wins*22+12;state.sectMerit+=merit;state.sectContribution+=con;state.stats.tournaments=(state.stats.tournaments||0)+1;earnStones(wins*70+40);if(wins===3&&!state.titles.includes('大比魁首')){state.titles.push('大比魁首');state.activeTitle='大比魁首';}
  addLog(`参加宗门大比取得 ${wins} 胜，宗门功绩 +${merit}。`);sound('success');saveAndHeader();renderGame();openModal(`<div class="modal-head"><h2>宗门大比 · 战报</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="empty-state"><span class="big-glyph">${wins===3?'魁':'武'}</span><h3 class="serif" style="font-size:24px">三场 ${wins} 胜 ${3-wins} 负</h3><p class="small" style="margin-top:6px">获得宗门贡献 ${con}、累计功绩 ${merit} 及灵石奖励</p></div>${reports.map(r=>`<div class="log-paper">${esc(r)}</div>`).join('')}<button class="btn primary block" data-close="1" style="margin-top:14px">收下奖励</button></div>`);
}
function openOwnSectModal(){
  openModal(`<div class="modal-head"><h2>开山立派</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">自立山门需消耗 3000 灵石建造基业，并将退出当前宗门。这是你达成「开宗祖师」结局的必要条件。</div><label class="field-label" for="ownSectName">山门名号</label><input class="text-input" id="ownSectName" maxlength="10" placeholder="例如：青云剑派"><button class="btn primary block" id="confirmOwnSect" style="margin-top:16px">立下山门（灵石 3000）</button></div>`);
  $('#confirmOwnSect').onclick=()=>{const name=($('#ownSectName').value||'').trim().slice(0,10);if(name.length<2){toast('山门名号至少两个字');return;}if(state.stones<3000){toast('灵石不足 3000');return;}state.stones-=3000;state.sect='custom';state.sectName=name;state.customSect=true;state.sectPosition=Math.max(1,state.sectPosition);state.sectMerit+=80;addLog(`开山立派，建立「${name}」，自立山门！`);saveAndHeader();renderGame();openModal(`<div class="modal-body" style="text-align:center;padding-top:30px"><div class="intro-seal">宗</div><h2 style="font-size:28px">${esc(name)}</h2><p class="small muted" style="margin:10px 0 22px">山门落成，开坛收徒。你的名字开始被一方修士传颂。</p><button class="btn primary block" data-close="1">出任掌门</button></div>`,true);};
}
function openHermitTeach(){
  const left=state.lastNpcTeach+20*60*1000-Date.now();if(left>0){toast(`玄阳老道正在云游，约 ${Math.ceil(left/60000)} 分钟后回来`);return;}if((state.npcFavor.elder||0)<8){toast('需要玄阳老道好感达到 8（可通过茅屋老者事件提升）');return;}
  state.lastNpcTeach=Date.now();addQi(qiMax()*.65);state.karma.insight+=2;addLog('听玄阳老道讲道半日，心有所悟，悟性 +2。');sound('success');saveAndHeader();renderGame();toast('讲道听完：修为大涨，悟性 +2');
}
function renderSect(){
  const favor=state.npcFavor,elderF=favor.elder||0,foxF=favor.fox||0,merF=favor.merchant||0;
  const npcBlock=`<div class="section-head"><h2 class="section-title">红尘知交</h2><span class="section-note">好感带来持续回报</span></div><div class="row-list" style="margin-bottom:14px"><div class="card" style="margin:0"><div class="item-name">玄阳老道 · 好感 ${elderF}</div><div class="npc-heart"><i style="width:${Math.min(100,elderF*5)}%"></i></div><div class="tiny muted">好感 8 解锁定时讲道（当前悟性 +${state.karma.insight}）</div><button class="btn sm soft" style="margin-top:7px" data-v2="hermitTeach" ${elderF<8?'disabled':''}>请老道讲道</button></div><div class="card" style="margin:0"><div class="item-name">灵狐阿白 · 好感 ${foxF}</div><div class="npc-heart"><i style="width:${Math.min(100,foxF*5)}%"></i></div><div class="tiny muted">好感加成：暴击提升 ${(Math.min(.08,foxF*.003)*100).toFixed(1)}%，8 点起提高历练法器掉落</div></div><div class="card" style="margin:0"><div class="item-name">雾市掌柜 · 好感 ${merF}</div><div class="npc-heart"><i style="width:${Math.min(100,merF*5)}%"></i></div><div class="tiny muted">与掌柜交情深厚，坊市购物当前总折扣 ${Math.round((1-shopPrice(100)/100)*100)}%</div></div></div>`;
  if(!state.sect)return `${npcBlock}<div class="section-head"><h2 class="section-title">择一宗门</h2><span class="section-note">炼气三层可拜师</span></div>${Object.values(SECTS_V2).map(s=>`<div class="list-item"><div class="item-glyph" style="color:${s.color}">${s.short.slice(0,1)}</div><div class="item-main"><div class="item-name">${s.name}</div><div class="item-desc">${s.desc}</div></div><button class="btn sm ink" data-v2="joinSect" data-id="${s.id}" ${totalLevel()<3?'disabled':''}>${totalLevel()<3?'未达境界':'拜师'}</button></div>`).join('')}<button class="btn soft block" data-v2="ownSect">自立山门（灵石 3000）</button>`;
  const nextTh=SECT_THRESH_V2[state.sectPosition+1];return `<section class="sect-hero"><div class="eyebrow">${state.customSect?'开山掌门':'宗门身份'} · ${SECT_POS_V2[state.sectPosition]}</div><h3>${esc(getSectName())}</h3><div class="tiny" style="color:rgba(255,255,255,.72);margin-top:5px">宗门贡献 ${state.sectContribution} · 累计功绩 ${state.sectMerit} · 已完成任务 ${state.sectTasks||0} 次</div></section>
  <div class="row-list" style="margin-bottom:10px"><button class="btn primary block" data-v2="sectTask">外出办宗门委托 · 12 精力</button><button class="btn ink block" data-v2="promoteSect" ${nextTh===undefined||state.sectMerit<nextTh?'disabled':''}>${nextTh===undefined?'已至最高职位':`晋升下一职（需功绩 ${nextTh}）`}</button><button class="btn block" data-v2="tournament">参加宗门大比 · 三场连战</button></div>
  <div class="section-head"><h2 class="section-title">宗门宝库</h2><span class="section-note">消耗宗门贡献</span></div><div class="row-list" style="margin-bottom:10px"><div class="list-item"><div class="item-main"><div class="item-name">破境丹 ×1</div><div class="item-desc">渡劫冲关专用</div></div><button class="btn sm soft" data-v2="sectExchange" data-kind="pill">18 贡献</button></div><div class="list-item"><div class="item-main"><div class="item-name">长老指点功法</div><div class="item-desc">随机一门未满重功法直接升一重</div></div><button class="btn sm soft" data-v2="sectExchange" data-kind="tech">35 贡献</button></div><div class="list-item"><div class="item-main"><div class="item-name">宝库法器匣</div><div class="item-desc">随机开出一件高阶词条法器</div></div><button class="btn sm soft" data-v2="sectExchange" data-kind="equip">48 贡献</button></div></div>
  ${npcBlock}<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sm soft" data-v2="ownSect">自立山门</button><button class="btn sm soft" data-v2="leaveSect">脱离当前宗门</button></div>`;
}

/* ---------- 洞府升级与浮动经济 ---------- */
function upgradeCostV2(key){const lv=state.caveLevels[key]||1;return{stones:45*lv*lv+(key==='furnace'?15:0),jade:lv>=3?lv-2:0};}
function upgradeCave(key){
  if(!state.caveLevels[key]||state.caveLevels[key]>=10)return false;const c=upgradeCostV2(key);if(state.stones<c.stones||countBag('jade')<c.jade){toast(`升级需灵石 ${c.stones}${c.jade?'、紫晶髓 ×'+c.jade:''}`);return false;}
  state.stones-=c.stones;if(c.jade)removeBag('jade',c.jade);state.caveLevels[key]++;addLog(`${{formation:'聚灵阵',furnace:'炼丹炉',field:'灵田'}[key]}升级至 Lv.${state.caveLevels[key]}。`);sound('success');saveAndHeader();renderGame();toast('洞府建筑升级成功');return true;
}
function materialSellPrice(id,hourOverride){
  const keys=Object.keys(MATS),idx=Math.max(0,keys.indexOf(id)),h=hourOverride??Math.floor(Date.now()/3600000),wave=Math.sin(h*.91+idx*1.73)*.5+.5,factor=.84+wave*.4;return Math.max(1,Math.round(MATS[id].price*factor));
}

/* ---------- 因果标签、事件扩容与连锁 ---------- */
function applyEffectV2(e={}){
  if(e.stoneCost){if(state.stones<e.stoneCost)return '你的灵石不够，只能作罢。';state.stones-=e.stoneCost;}
  if(e.stones)earnStones(e.stones);if(e.qi)addQi(qiMax()*e.qi);if(e.energy)state.energy=clamp(state.energy+e.energy,0,100);if(e.hpLoss)hurt(Math.max(1,Math.round(stats().maxHp*e.hpLoss)));if(e.heal){const st=stats();state.hp=Math.min(st.maxHp,state.hp+Math.round(st.maxHp*e.heal));}
  if(e.bag)Object.entries(e.bag).forEach(([k,n])=>bagAdd(k,n));if(e.good)state.karma.good+=e.good;if(e.demon)state.karma.demon+=e.demon;if(e.insight)state.karma.insight+=e.insight;
  if(e.favor)Object.entries(e.favor).forEach(([k,n])=>state.npcFavor[k]=Math.max(0,(state.npcFavor[k]||0)+n));if(e.flag)state.flags[e.flag]=e.flagVal??true;if(e.title&&!state.titles.includes(e.title))state.titles.push(e.title);
  return e.text||'因果已记在手札之中。';
}
function choiceV2(label,detail,effect,next=null,need=null){return{label,detail,next,need,run:()=>applyEffectV2(effect)};}
const EXTRA_EVENTS_V2=[
  ['雨夜借伞','市井','骤雨倾盆，你在青石桥头遇见卖伞老妪，她只剩一把旧竹伞，身后却站着个淋得发抖的孩子。',choiceV2('把伞让给孩子','善缘 +2 · 获得凡人感激',{good:2,favor:{merchant:1},text:'老妪记下了你的模样，后来她逢人便赞你是活菩萨。'}),choiceV2('花灵石买两把伞','灵石 -6 · 三人同路',{stoneCost:6,good:1,qi:.08,text:'你买下两把伞，三人共伞而行。聊起前朝旧事，你对俗世因果多了一分通透。'}),choiceV2('独自踏入雨中','灵力运转驱寒 · 悟性 +1',{qi:.12,insight:1,text:'雨点打在身上被你以灵力蒸散，你反而在雨声里悟出几分节律。'})],
  ['古桥说书','市井','茶楼先生说书到紧要处忽然停住，桌上摆着个空茶碗。满堂茶客都望着刚进门、衣着最干净的你。',choiceV2('打赏五枚灵石听结局','灵石 -5 · 可能大有收获',{stoneCost:5,insight:2,bag:{jade:1},text:'说书人深深看你一眼，讲的竟是古代剑仙秘辛！散场后他在茶碗底给你压了一粒紫晶髓。'}),choiceV2('只搬凳旁听','悟性 +1 · 修为增长',{qi:.1,insight:1,text:'你将前朝故事与自身修行对照，颇有心得。'})],
  ['棋摊残局','风雅','柳树下摆着一盘无人解开的棋局，黑子只差一手便满盘皆输。摊主说，破局者可见山后真景。',choiceV2('凝神细算半日','悟性 +3 · 消耗少量精力',{qi:.14,insight:3,energy:-5,text:'你落下一子，满盘劫争豁然开朗。摊主惊叹一声，化作白鹤飞入云中。'}),choiceV2('拂乱棋盘再问','魔心 +2 · 获得灵石',{demon:2,stones:35,text:'你不按常理出牌，摊主哈哈大笑，说已百年无人敢掀他的棋桌，赏你灵石 35。'})],
  ['迷路的纸鹤','奇闻','一只黄纸折成的鹤停在你肩头，嘴上衔着歪歪扭扭的字条：“救我主人，速来！”',choiceV2('跟随纸鹤救人','消耗精力 · 正道声望',{qi:.2,good:2,bag:{blood:2},text:'你随纸鹤找到被困山坳的年轻修士。他父亲是城中丹商，临别送你赤血芝 ×2。',favor:{merchant:3}}),choiceV2('将纸鹤收起研究','悟性 +2 · 获得符材',{insight:2,bag:{ore:2},text:'纸鹤折法暗藏阵纹，你拆解研究后另有所得。'})],
  ['古井茶香','奇遇','一口废井旁放着套干净茶具，壶里茶汤温热，像是刚有人离去。茶香入鼻，灵台竟清明三分。',choiceV2('品茶打坐','修为增长 · 灵力充盈',{qi:.3,teaMp:true,text:'茶汤入腹化作暖流，你在此地结结实实打坐了一周天。'}),choiceV2('将茶洒入井中','正道 +1 · 灵草奖励',{good:1,bag:{herb:4},text:'井水忽然翻滚，浮出四株沾满灵气的青灵草，算是对你的谢礼。'})],
  ['无灯画舫','夜游','江上画舫张灯结彩却没有半点人声，船头挂着木牌：“上有美酒，只度有缘。”',choiceV2('踏水登舟','冒险 · 可能得佳酿',{qi:.28,bag:{jade:1},text:'舟上并无妖邪，只是一位坐化前辈留下的残念。你饮下酒壶里最后一滴灵酿，获益匪浅。'}),choiceV2('在岸边以灵力传音','稳妥 · 修为增长',{qi:.15,good:1,text:'你隔江念了一段超度经文，画舫灯火依次亮起又熄灭，残魂得脱，你也得一分功德。'})],
  ['荒村瘟疫','救助','途经荒村，村民高热不退。药铺掌柜说需要青灵草，若你肯出手，全村愿凑出谢礼。',choiceV2('赠出青灵草救人','青灵草 ×3 · 正道与声望',{bag:{herb:-3},good:4,stones:50,favor:{elder:2},text:'青灵草熬成汤药救醒村民，乡亲们凑来灵石 50 谢你。'},null,s=>countBag('herb')>=3),choiceV2('留下一张药方离开','悟性 +1',{insight:1,text:'你记下此地草药特征并留下药方，虽未必周全，也算尽了一份心。'})],
  ['月下抚琴','奇遇','竹林深处传来琴声，曲中既有杀伐又有叹息。弹琴者背影孤寂，面前摆着两坛酒。',choiceV2('以剑鸣和一曲','悟性 +3 · 剑意淬体',{insight:3,qi:.2,text:'琴剑相和，你胸中郁气一扫而空，对灵力御使更加圆熟。'}),choiceV2('饮一坛酒听一曲','恢复气血 · 结交朋友',{heal:.3,favor:{elder:3},text:'酒酣耳热，对方摘下斗笠——竟是云游在外的玄阳老道，他对你颇为欣赏。'})],
  ['天外陨铁','材料','昨夜星光落地，砸出一个小坑。坑底躺着一块犹带余温的暗金陨铁，四周草木皆伏。',choiceV2('收入行囊带回家炼器','玄铁与紫晶髓',{bag:{ore:5,jade:2},text:'陨铁极沉，你费了不小力气才搬走，收获玄铁 ×5、紫晶髓 ×2。'}),choiceV2('就地盘膝炼化星辰气','修为 +20% · 悟性 +1',{qi:.2,insight:1,text:'你没有急着挖宝，而是先吸纳星铁逸散的星辰灵力，根基愈加扎实。'})],
  ['山门测心','问心','一位游方禅师拦住你，不问你境界，只问：“若长生需舍尽亲缘，你可愿？”',choiceV2('“我所求长生，是不留遗憾”','正道 +2 · 悟性 +2',{good:2,insight:2,text:'禅师点头：“有执而不执迷，倒是难得。”赠你一枚护身木符化作灵力。',bag:{qiPill:1}}),choiceV2('“大道独行，有何不可”','魔心 +2 · 修为增长',{demon:2,qi:.22,text:'禅师叹了句“也是一条绝路”，便转身离去。你虽答得冷硬，道心却异常坚定。'})],
  ['丹炉异火','炼丹','山中废弃丹房还有火星未熄，炉火是罕见的青色。你若投入灵石助燃，或可收服一缕丹火。',choiceV2('投入灵石温养丹火','灵石 -30 · 炼丹材料丰厚',{stoneCost:30,bag:{blood:3,jade:2},insight:1,text:'丹火认你灵力为引，吐出一炉前人封存的半成品灵液，凝成珍稀药材。'}),choiceV2('用青灵草引火安全熄灭','稳妥材料',{bag:{herb:2,blood:2},text:'你以草木压制火势，顺便取走丹房架上未受损的灵草。'})],
  ['商会押注','坊市','斗兽场外挂着赔率牌，一只初出茅庐的赤焰猴对战成名已久的铁背狼。众人都在押铁背狼。',choiceV2('押赤焰猴爆冷 · 灵石40','高赔率 · 凭眼力',{stoneCost:40,stones:110,flag:'merchantBold',text:'赤焰猴竟在绝境中悟出火遁，一口咬翻铁背狼！你赢回灵石 110！'},null,s=>state.stones>=40),choiceV2('押铁背狼稳赢 · 灵石20','低风险 · 小有赚头',{stoneCost:20,stones:32,text:'铁背狼稳扎稳打拿下比赛，你小赚十余枚灵石。'},null,s=>state.stones>=20)],
  ['梦中白玉京','梦境','午睡片刻，你竟梦见云端白玉京，殿中仙人向你招手，门匾上写着“入门需付梦中之物”。',choiceV2('把烦恼与恐惧留在门外','道心清明 · 恢复全部灵力',{heal:.25,qi:.2,insight:2,text:'你放下心中包袱跨进天门，梦境虽醒，灵台却前所未有的澄澈。'}),choiceV2('拔剑强行闯入','魔心 +2 · 高收益',{demon:2,qi:.38,bag:{jade:2},text:'剑光劈碎梦境，你虽惊醒后头痛欲裂，枕畔却多了梦里见到的两颗晶石。'})],
  ['桃花债','恩怨','一位红衣女修拦住去路，说你三年前在青竹山吃了她一串灵桃，今日连本带利要还。',choiceV2('赔她两瓶聚气散','消耗聚气散 ×2 · 化敌为友',{bag:{qiPill:-2},favor:{merchant:2},good:1,stones:30,text:'她本只是试试你品性，收下丹药后又退回一瓶，硬塞给你灵石 30 当见面礼。'},null,s=>countBag('qiPill')>=2),choiceV2('塞给她十枚灵石了结','灵石 -10',{stoneCost:10,good:1,text:'她掂了掂钱袋，笑着让开道路。'})],
  ['石刻丹经','传承','残破石壁上刻着密密麻麻的古篆，雨水冲刷后显出一行：“水火相济，丹乃成精。”',choiceV2('临摹参研三日','悟性 +4 · 炼丹收益',{insight:4,bag:{blood:2,jade:1},text:'你将古篆丹理记入识海，日后开炉时只觉得心神格外通透。'}),choiceV2('拓下卖予坊市','灵石 +70',{stones:70,text:'你将拓片卖给收藏古文字的行商，换了灵石 70。'})],
  ['雪夜破庙','救助','雪夜破庙里挤着十几个逃难凡人。神像后藏着个受伤的修士，正用警惕的目光盯着你。',choiceV2('拿出回春丹救他','回春丹 ×1 · 善缘深厚',{bag:{healPill:-1},good:3,favor:{elder:4},qi:.18,text:'伤者服下丹药保住性命，郑重记下你的恩情，传你一段静气功法口诀。'},null,s=>countBag('healPill')>=1),choiceV2('给凡人分发干粮','灵石 -8 · 正道 +2',{stoneCost:8,good:2,text:'你买来热粥与棉衣，破庙里的雪夜不再那么冷了。'})],
  ['灵泉争夺','争斗','一眼新冒出的灵泉引得几伙散修对峙。双方见你气宇不凡，都想拉你入伙。',choiceV2('出面调停按比例分配','正道 +3 · 势力交情',{good:3,reputation:{good:2},stones:35,text:'你一番有理有据的调停让双方心服口服，临走各赠你一份谢礼。'}),choiceV2('趁他们争吵独占泉眼','魔心 +4 · 修为大涨',{demon:4,qi:.4,text:'你出手雷霆万钧，独自占住泉眼修炼到灵力耗尽，虽落下凶名，收获却极丰。'})],
  ['老槐树仙','精怪','村口千年老槐树一夜开花，树洞里传出苍老声音，说想借你的一缕灵气重塑树心。',choiceV2('输一缕灵力助它化形','消耗修为 · 收获木灵精华',{qi:-0,good:2,favor:{fox:3},bag:{jade:2},text:'你输送灵力后损耗些许元气（气血 -5%），老槐树精赠你两枚凝聚百年的木灵晶。',hpLoss:.05}),choiceV2('剪下低垂的槐花枝','材料收益',{bag:{herb:3},text:'老槐树轻轻摇了摇枝条，像是默许。你取了带露槐枝。'})]
];
// 追加 8 条精编市井/山海事件，凑足非重复独立池
EXTRA_EVENTS_V2.push(
  ['海市蜃楼','奇景','大漠尽头出现从未见过的仙城，商队都说那是海市蜃楼，只有你看见城墙上飘着真实的灵幡。',choiceV2('御风追向灵幡','高修为 · 或有灵石',{qi:.34,stones:35,text:'你追到沙海深处，仙城消散了，地上却留着一群迁徙灵鸟遗落的灵羽珠。'}),choiceV2('原地刻画灵幡纹路','悟性 +3',{insight:3,qi:.1,text:'你默画灵幡上的古符文，心有所悟。'})],
  ['负剑孩童','传承','一个放牛娃背着把比自己还高的木剑拦住你，非要跟你比试，输了才肯说出村口有宝贝。',choiceV2('认真指点他三招','正道 +2 · 收获线索',{good:2,insight:2,bag:{jade:1},text:'孩童输得心服口服，领你挖出了他爷爷藏在竹林里的玉髓。'}),choiceV2('给他一枚灵石买剑穗','小额花费 · 善缘',{stoneCost:3,good:1,qi:.12,text:'孩童得了新剑穗欢天喜地，告诉你一处山间灵气特别浓的打坐点。'})],
  ['古树蝉蜕','灵物','蝉鸣震天的古林中，你在一截雷击木上发现一枚晶莹剔透的玉蝉蜕。',choiceV2('直接服下炼化','气血与修为增长',{qi:.28,heal:.3,text:'玉蝉蜕入口即化，肺腑中的浊气被一扫而空。'}),choiceV2('卖给过路丹师','灵石 +55 · 好感',{stones:55,favor:{merchant:2},text:'丹师识货，出高价买下，并邀你有空去坊市喝茶。'})],
  ['夜渡忘川','险地','一叶无人小舟停在黑水河上，船头点着青灯。对岸隐约传来仙乐，似乎就在等你上船。',choiceV2('跳上小舟渡河','生死有命 · 极高回报',{qi:.42,insight:3,hpLoss:.12,text:'河心阴风几乎掀翻小舟，你以灵力护住船灯硬撑到对岸，灵力在极限中暴涨！'}),choiceV2('拾起船边漂流木','安全材料',{bag:{ore:3,herb:2},text:'你不贪仙乐，只在浅滩捞起几样被河水冲来的矿材。'})],
  ['铸剑山庄','工匠','欧冶后人开的铸剑铺招徕外客试锤，说只要连续落锤百次节奏不乱，便赠一块寒铁。',choiceV2('凝神锻打百锤','消耗精力 · 玄铁与悟性',{bag:{ore:5},insight:2,text:'百锤之后手臂酸胀，你对力量的掌控却精微了许多，获赠寒铁。'}),choiceV2('买下一块边角料','灵石 -15 · 玄铁×3',{stoneCost:15,bag:{ore:3},text:'边角料成色尚佳，带回洞府炼器正合用。'})],
  ['星夜观棋','天机','两位看不清面容的老者坐在山顶下棋子，每落一子，山间云雾便随之聚散。',choiceV2('坐下看至天明','悟性 +5 · 小损耗',{insight:5,qi:.18,hpLoss:.05,text:'你只看懂其中三手棋，醒来时天光已亮，但天地灵气运行规律在你眼中清晰了许多。'}),choiceV2('悄悄退下山去','平安无事',{text:'君子不立危墙之下，你放轻脚步退走，两位老者似乎笑了一声。'})],
  ['信鸽传书','人情','一只染血的信鸽落在你脚边，腿上绑着求援信，落款却是百里外一个小宗门。',choiceV2('带上信物前去驰援','灵石奖励 · 正道声望',{stones:65,good:3,bag:{blood:2},text:'你御剑赶到吓退来犯散修，小宗门掌门亲自出来道谢，奉上车马灵石。'}),choiceV2('把信鸽交给附近驿点','稳妥正道 +1',{good:1,qi:.08,text:'驿点修士接手求援信，赠你一瓶灵茶谢你奔走。'})],
  ['酒旗招妖','诙谐','路边酒旗无风自动，店里那只说人话的狸猫掌柜非说你面相富贵，要把店抵给你。',choiceV2('花灵石盘下店三天','灵石 -25 · 随机大赚',{stoneCost:25,stones:75,bag:{qiPill:2},favor:{merchant:3},text:'你接手小酒馆三天，灵酒卖得极好，到期交还时狸猫笑眯眯给你分红！'},null,s=>state.stones>=25),choiceV2('请狸猫喝一壶酒','坊市人脉',{stones:12,favor:{merchant:4},text:'狸猫喝得胡子翘起来，送你一张坊市熟客木牌，掌柜们对你更热络了。'})
]
);

const CHAIN_BLUEPRINTS_V2=[
  {key:'sword',tag:'古剑',titles:['锈剑认主','仇家追至','剑冢真相'],texts:['古潭那柄青锋剑深夜忽然自行出鞘，剑柄浮现“玄阳”二字，指向百里外一座废弃剑庐。','你刚抵达剑庐，三名黑衣剑修便封住门窗，称此剑是他们失踪师门的镇派之物，要你立即交剑。','剑庐地窖开启，里面没有灵丹妙药，只有上百柄折断的剑和一块刻满名字的碑。剑灵求你为死者正名。'],a:['按剑柄指引寻访剑庐','拔剑护卫身后碑冢','答应剑灵护佑亡魂碑'],b:['封印剑灵力再探剑庐','以利诱之换取剑谱','取走地窖最好的残剑'],flag:'swordMaster'},
  {key:'fox',tag:'灵兽',titles:['狐丘求援','九尾秘窟','山神之契'],texts:['曾受你恩惠的灵狐阿白慌慌张张跑来，狐丘的幼崽全被一伙炼妖师掳走了。','炼妖师密窟藏在瀑布之后，阿白闻到了幼崽的气息，但门口有两名金丹守卫轮值。','密窟最深处锁着一尊幼年九尾天狐，炼妖师真正想炼的是它的九尾内丹。'],a:['让阿白领路暗中寻踪','声东击西引开守卫','解开九尾封印共同御敌'],b:['用灵石向眼线买情报','从通风裂隙强行突入','与炼妖师交易分利'],flag:'foxFriend'},
  {key:'pill',tag:'丹道',titles:['丹会请柬','丹方疑云','一品丹成'],texts:['百药城广发英雄帖举办十年丹会，一名落败丹师塞给你一张烫金请柬，说有人要借丹会害人。','你在药材仓库发现几味被调换的毒草，若有人服下参赛丹药，必当场经脉尽毁。','丹会主事请你临时登台补救。全场的目光都集中在你这尊从未见过的青铜炉上。'],a:['收下请柬暗访主事人','当众揭露调换药材之人','以稳妥古方登台炼制'],b:['暗中收集毒草做证据','将计就计换掉对手的料','投入稀有紫晶髓博高品'],flag:'pestsSolved'},
  {key:'sea',tag:'沧海',titles:['海边古尸','沉船宝图','龙宫遗府'],texts:['潮水退去后，海滩上坐着一具抱剑的古尸，肉身不腐，怀里紧抱半张海图。','海图指向暗礁密布的黑沙海域，一艘神秘楼船正在招募熟悉水性的修士同行。','海底大门轰然洞开，龙宫遗府里同时出现了疗伤圣药与镇守遗府的上古傀儡。'],a:['厚葬古尸再行查看','匿名登船探查底细','先取圣药救治海中生灵'],b:['取走古尸佩剑速离','以剑挟持船老大问宝','绕过圣药直取宝库核心'],flag:'relicKey'},
  {key:'heart',tag:'问心',titles:['心魔入梦','七情幻境','斩我见我'],texts:['连续几夜，你都梦见自己站在一条分岔路口，一边通向长生仙座，一边是人间烟火。','梦中熟悉的亲友向你哭诉，质问你修仙之后为何抛弃他们。你若心软，灵台便会被灰雾侵蚀。','灰雾散去，路尽头站着一个与你一模一样的人，他手里握着你的所有欲望与不甘。'],a:['承认执念而不被其驱使','拥抱人间记忆守住本心','与另一个自己和解'],b:['挥剑斩碎所有幻影','借心魔幻境磨砺剑意','强行吞纳心魔壮大法力'],flag:'heartFree'},
  {key:'demon',tag:'魔道',titles:['魔宫密令','血月祭坛','正魔抉择'],texts:['一枚黑铁令箭射入你的窗台，幽冥魔宫邀你前往血月山，许以高层客卿之位。','血月山祭坛上关押着数十名被掳修士，魔宫长老要你亲手以他们精血开启传送阵。','传送阵后并非魔宫宝库，而是一位被正魔两道共同封印的远古剑魔残魂。'],a:['假意赴约探查魔宫虚实','虚与委蛇拖延开启祭坛','反戈一击救出被囚修士'],b:['接下令箭正式加入魔宫外堂','注入灵力加速血祭','释放剑魔换取传承'],flag:'demonFavored'},
  {key:'trade',tag:'商道',titles:['万货行亏空','商路截杀','金算盘归属'],texts:['雾市掌柜找到你，万货行有一批贵重灵货在途中失踪，若不找回，三十名伙计都要被卖为奴抵债。','你沿商路追查至黑风岭，发现劫货的不是山贼，而是万货行自己的大掌柜与外人做局。','人证物证俱在，万货行东家决定把行内信物“金算盘”交给有功之人掌管一年。'],a:['安抚掌柜先查货物去向','设局引出幕后大掌柜','建议公平重审旧账'],b:['投资灵石换取线索','武力拿下黑风岭赃物','接受金算盘代为经营'],flag:'merchantAlly'},
  {key:'tower',tag:'镇妖',titles:['镇妖塔裂','塔内七层','塔灵之托'],texts:['城郊镇妖塔顶层夜放红光，守塔弟子惊慌来报：塔身封印出现了一道发丝细的裂缝。','你入塔协助巡查，第一层到第六层妖物躁动异常，像是受到某位塔中大妖召唤。','第七层没有凶兽，只有一位替天下挡过劫的古老器灵，它维持封印的灵力即将枯竭。'],a:['相助守塔弟子稳固外围','逐层安抚受惊灵兽','将自身灵力注入阵眼'],b:['用灵石雇佣帮手守塔','击杀躁动妖物换取妖丹','问器灵索要镇塔秘宝'],flag:'righteousStar'},
  {key:'star',tag:'星命',titles:['星坠荒原','观星古台','天命非命'],texts:['一颗流星坠入西北荒原，钦天监密信称此星关系天下百年气数，请附近修士前往看护。','荒原古台上刻满了未来百年的灾荒与大战预言，最后一句却被血涂抹。','预言碑后走出一名老星官，他告诉你：所谓天命，不过是世人多次选择叠加的结果。'],a:['护持流星碎片不受哄抢','独自登古台细辨碑文','毁掉预言碑破除宿命枷锁'],b:['私藏一块星核碎片','按碑中指引提前布局','请老星官为你改命'],flag:'starChosen'},
  {key:'plague',tag:'仁心',titles:['灵稻枯病','药王谷疫','一念苍生'],texts:['山下百里灵稻一夜枯黄，粮商却在趁机囤积居奇。农户求你这位仙师给条活路。','你查到枯病根源是一种扩散极快的灵瘟，药王谷收藏的解毒古方也只差最后三味药。','配出解药时恰逢敌方势力封锁谷口，他们愿出十倍价钱买断药方，让别处继续染病。'],a:['带头分发存粮稳住民心','冒险入瘴林采集药引','拒绝利诱公开解方救人'],b:['花灵石从粮商手里买粮','独闯封锁线运送药材','将药方高价卖予大商会'],flag:'healerName'}
];
const LEGACY_CHAIN_TEXT_POOLS={
  sword:[
    {a:'剑脊上的旧纹在掌心微微发亮，你顺着那点寒意追出城门，剑庐的飞檐已隐在暮色里。',b:'你按住躁动的剑灵，把锋芒收进袖中，转而向黑市买下一份剑庐旧档。'},
    {a:'你在剑庐梁柱间找到半页被香灰掩住的谱录，墨迹虽残，仍能辨出玄阳一脉的起手式。',b:'你以灵力震开地窖暗门，寒铁与旧剑撞出一声闷响，先一步抢进最深处。'},
    {a:'地窖百剑齐鸣，你把碑上的名字一一描红，剑灵在识海里轻轻应了一声。',b:'你握住地窖最深处的残剑，锋刃割破掌心，也把一段未了的剑债系在了自己命上。'}
  ],
  fox:[
    {a:'阿白的爪印在泥地上断断续续，你循着那点银白灵气摸到了狐丘外沿。',b:'你在雾市茶楼放下灵石，眼线把炼妖师的车辙与换岗时辰一并写在了纸上。'},
    {a:'瀑布声掩住了脚步，你借山风引开守卫，看见石窟里挤着几只发抖的幼狐。',b:'你从通风裂隙强行突入，碎石与妖火擦过肩头，总算抢在守卫合围前闯进内窟。'},
    {a:'九尾虚影在石窟里缓缓展开，幼狐把额头抵在你手背上，像是把一族的性命都交了过来。',b:'你与炼妖师隔桌谈成一笔冷冰冰的买卖，银货两清时，阿白在洞口看了你很久。'}
  ],
  pill:[
    {a:'请柬夹层里的暗纹指向百药城后巷，你在一间药庐里见到了咳血的落败丹师。',b:'你假意应下主事的条件，把一枚留影石藏进袖口，先把来往账目摸清。'},
    {a:'药材仓里几味毒草被调换过，你把证据收好，又在人群里找到了那个手抖的学徒。',b:'你顺着对手的炉灰查到换料之人，趁夜色把另一包药粉放回了他的案头。'},
    {a:'青铜炉中丹香渐起，你守住最寻常的三味主药，开炉时九枚丹丸圆润无瑕。',b:'紫晶髓落入炉心，紫火冲上屋梁，你以灵力硬压住翻涌的药性，终于凝出一炉奇丹。'}
  ],
  sea:[
    {a:'你替抱剑古尸堆起石冢，海风翻开半张海图，背面露出一行被盐霜盖住的小字。',b:'你取下古尸佩剑，阴寒剑意顺着手臂直冲心脉，却也把海图上的暗礁照得清清楚楚。'},
    {a:'你换了身灰布衣登上楼船，替水手补好两张破帆，船老大酒后吐出了黑沙海域的航路。',b:'你拔剑抵住船老大后腰，逼他交出压舱底的航线图，满船人看你的眼神都变了。'},
    {a:'你先取碧心圣草救治殿外海兽，鳞片在潮水里铺出一条平安退路。',b:'你绕过沉睡傀儡直取宝库核心，龙珠到手时整座海底宫殿都响起了轰鸣。'}
  ],
  heart:[
    {a:'你承认自己想要长生，也承认自己舍不得人间灯火，灰雾在坦白声里退了一寸。',b:'你挥剑斩碎长生仙座与旧日幻影，剑光冷得像雪，心底却空了一块。'},
    {a:'你替梦里的亲人拢好鬓发，把葱花面与漏雨屋檐都记在心里，幻境渐渐化成暖光。',b:'你任由七情灰雾钻入经脉，再一寸寸炼化，醒来时吐出一口黑血，眼底却更亮。'},
    {a:'你与另一个自己并肩坐在青石上，把害怕平庸、害怕被遗忘的话都说尽。',b:'你张开双臂吞下所有不甘与野心，狂暴力量在丹田炸开，七日七夜才勉强驯服。'}
  ],
  demon:[
    {a:'你接过魔宫外堂的骷髅腰牌，堂中森严规矩与赤裸弱肉强食都看得分明。',b:'你收下黑铁令箭，指尖血滴进令符，掌心多了一道洗不掉的暗红印记。'},
    {a:'你指出祭坛咒文里一处长老都未察觉的错误，硬把三日之限争到了手。',b:'你把灵力灌进血月祭坛，锁链震动，血光冲霄，长老抚掌大笑。'},
    {a:'你在最后一刻逆转阵纹，把血祭之力尽数引向押阵魔修，囚笼锁链寸寸崩断。',b:'你释放封印中的远古剑魔，苍白的骨手扣住手腕，狞笑声几乎震碎识海。'}
  ],
  trade:[
    {a:'你先替三十名伙结算清工钱，又买来热汤饭，一个小伙计把码头夜船的秘密说给了你。',b:'你掷出一袋灵石做投名状，商路眼线很快把黑风岭仓库的布防图摆上桌。'},
    {a:'你放出万货行急寻新货源的风声，三日后大掌柜果然带着人前来验货。',b:'你提剑闯进黑风岭分舵，刀光剑影半个时辰，提着染血锦盒走出大门。'},
    {a:'你把总账、口供与赃物摆在正堂逐条算清，被卖抵债的伙计们终于站直了腰。',b:'你接过金算盘，冰冷的算珠声清脆悦耳，从这一刻起万货行的商路换了主人。'}
  ],
  tower:[
    {a:'你与守塔弟子分守四角，以灵力填补阵纹缺口，虎口震裂也没有退半步。',b:'你在城中重赏召集好手，灵石砸下去，镇妖塔外围的红光终于被压住。'},
    {a:'你发现妖物并非狂暴，而是恐惧，便收起杀气，用温和灵力安抚躁动的兽群。',b:'你提剑杀入躁动妖群，妖丹滚落囊中，塔内却有一股气息随着杀戮愈发兴奋。'},
    {a:'你把灵力注入阵眼，古老器灵在识海里叹息，像是终于等到了一个愿意听它说完的人。',b:'你向器灵索要镇塔秘宝，小印落入掌心时，塔底深处也有一双眼睛望了过来。'}
  ],
  star:[
    {a:'你护住星核碎片，把趁夜哄抢的蒙面客一一逼退，钦天监的老星官对你另眼相看。',b:'你藏起一块星核碎片，冰凉触感贴着掌心，身后预言碑上的血痕却更红了。'},
    {a:'你在观星古台推演到天亮，露水打湿衣衫，终于读懂碑文中被涂改的那一层含义。',b:'你按碑上预言提前买下灵泉与符纸，半年后灵脉潮汐爆发，满城都在打听你的来历。'},
    {a:'你一锤一锤砸裂预言碑，碎石落地时胸口涌起前所未有的痛快。',b:'老星官把一缕星力点入你眉心，改命有得也有失，你只觉灵台清明又沉重。'}
  ],
  plague:[
    {a:'你打开城中粮仓，按人头发放灵谷，又在村口支起热锅，慌乱的人心渐渐安定。',b:'你用高价从粮商手里买下灵米，虽没压住涨价，至少解了山下千户的燃眉之急。'},
    {a:'你服下解毒丹钻进瘴林，两天两夜后带着三株碧心火莲走出林子。',b:'你提枪挑翻封锁线的守将，护着药材马车冲出箭雨，背后衣衫已被血浸透。'},
    {a:'你当众烧掉专利契约，把解方一字一句念给百姓誊抄。',b:'你与商会签下血契，换来的灵石堆满库房，远处付不起药钱的村落却仍有哭声。'}
  ]
};
function legacyChainResultText(key,stage,bold){
  const pool=LEGACY_CHAIN_TEXT_POOLS[key]||[];
  const row=pool[stage]||{};
  return (bold?row.b:row.a)||'这一程的风声渐渐落定，你把手札合上，记下了今日付出的代价与得到的回应。';
}
function initV2Content(){
  if(initV2Content.done)return;initV2Content.done=true;
  // 为初始8个事件补充因果和NPC好感
  const meta={hermit:[[ {favor:{elder:4},good:1},{favor:{elder:2},insight:1},{favor:{elder:-1}} ]],beast:[{favor:{fox:6},good:1},{favor:{fox:-4},demon:2}],merchant:[{favor:{merchant:3},reputation:{merchant:2}},{insight:2,favor:{merchant:1}},{stones:0}],temple:[{good:1,insight:1},{demon:1}]};
  EVENTS.forEach(ev=>{ev.choices.forEach((c,ci)=>{if(c._v2Wrapped)return;c._v2Wrapped=true;const orig=c.run;const mm=ev.id==='hermit'?[{favor:{elder:4},good:1},{favor:{elder:2},insight:1},{favor:{elder:-1}}]:ev.id==='beast'?[{favor:{fox:6},good:1},{favor:{fox:-4},demon:2}]:ev.id==='merchant'?[{favor:{merchant:4},reputation:{merchant:3}},{insight:2,favor:{merchant:1}},{favor:{merchant:-1}}]:ev.id==='temple'?[{good:1,insight:1},{demon:1}]:null;c.run=s=>{const text=orig(s);if(mm&&mm[ci]&&!/不足|没有|不够|作别/.test(text)){const m=mm[ci];if(m.good)state.karma.good+=m.good;if(m.demon)state.karma.demon+=m.demon;if(m.insight)state.karma.insight+=m.insight;if(m.favor)Object.entries(m.favor).forEach(([k,v])=>state.npcFavor[k]=Math.max(0,(state.npcFavor[k]||0)+v));if(m.reputation)Object.entries(m.reputation).forEach(([k,v])=>state.reputation[k]=(state.reputation[k]||0)+v);}return text;};});});
  EXTRA_EVENTS_V2.forEach(row=>{EVENTS.push({id:'ex_'+EVENTS.length,tag:row[1],title:row[0],text:row[2],choices:row.slice(3)});});
  CHAIN_BLUEPRINTS_V2.forEach((b,bi)=>{
    for(let s=0;s<3;s++){
      const id=`chain_${b.key}_${s+1}`,next=s<2?`chain_${b.key}_${s+2}`:null;
      const cA=b.a[s],cB=b.b[s],tier=s+1;
      const effA={qi:.14*tier,stones:25*bBiScale(bi,tier),good:2,insight:s===2?2:1,flag:s===2?b.flag:null,flagVal:true,text:legacyChainResultText(b.key,s,false)};
      const effB={qi:.22*tier,stones:40*bBiScale(bi,tier),demon:b.key==='demon'?3:1,insight:1,hpLoss:s===1?.05:0,bag:s===2?{jade:2}:{blood:1},flag:s===2?b.flag:null,flagVal:true,text:legacyChainResultText(b.key,s,true)};
      const detailsA=['稳妥应对，善缘与悟性提升','步步为营，化解危机','守住本心，因果圆满'][s],detailsB=['另辟蹊径，收益更高但增魔心','行险一搏，损失少量气血换利益','夺取实利，留下杀伐因果'][s];
      EVENTS.push({id,tag:b.tag,title:b.titles[s],chainStage:tier,text:b.texts[s],choices:[choiceV2(cA,detailsA,effA,next),choiceV2(cB,detailsB,effB,next)]});
    }
  });
}
function bBiScale(bi,tier){return 2+bi*.45+tier*.6;}
function resolveEventChoice(slot,choiceIndex,showPopup=true){
  const id=state.eventSlots[slot],ev=EVENTS.find(e=>e.id===id),c=ev?.choices[choiceIndex];if(!ev||!c)return null;
  if(c.cost&&state.stones<c.cost){toast('灵石不足');return null;}if(c.need&&!c.need(state)){toast('当前条件不满足此选项');return null;}
  const result=c.run(state);state.stats.events++;state.recentEvents.unshift(id);state.recentEvents=state.recentEvents.slice(0,18);
  const nextId=c.next&&EVENTS.some(e=>e.id===c.next)?c.next:null;
  if(nextId){state.eventSlots[slot]=nextId;}else{state.eventSlots[slot]=null;if(state.eventQueue.length)state.eventSlots[slot]=state.eventQueue.shift();}
  addLog(`【${ev.title}】${result}`);saveAndHeader();sound('success');renderGame();if(showPopup)openResultNote(`${ev.title} · 因果落定`,result+(nextId?'\n\n（新的线索已经出现，后续机缘已接续到当前卡位。）':''));return result;
}
function chooseEvent(slot,choiceIndex){resolveEventChoice(slot,choiceIndex,true);}
function openResultNote(title,text){
  const lines=String(text).split('\n');openModal(`<div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="card brackets">${lines.map(t=>`<p style="font-family:var(--font-display);font-size:15px;line-height:1.85;margin-bottom:6px">${esc(t)}</p>`).join('')}</div><button class="btn primary block" data-close="1">记下这段因缘</button></div>`);
}
function refreshEvents(){
  const allDone=!state.eventSlots.some(Boolean),free=allDone&&Date.now()-state.lastEventRefresh>60000,cost=free?0:8;if(state.stones<cost){toast('灵石不足，无法卜算新天机');return;}
  state.stones-=cost;state.lastEventRefresh=Date.now();const active=new Set(state.eventSlots.filter(Boolean)),recent=new Set(state.recentEvents||[]);
  let pool=EVENTS.filter(e=>!active.has(e.id)&&!recent.has(e.id));if(pool.length<3)pool=EVENTS.filter(e=>!active.has(e.id));pool.sort(()=>Math.random()-.5);state.eventSlots=pool.slice(0,3).map(e=>e.id);while(state.eventSlots.length<3)state.eventSlots.push(null);
  saveAndHeader();sound('tap');renderGame();
}


/* ==================== V2 模块三B：仙界、结局轮回、设置与 PWA ==================== */
const LAW_DEFS_V2={sword:{name:'剑道法则',desc:'每级提升攻击 3.5%'},body:{name:'不灭法则',desc:'每级提升防御 3.5%'},void:{name:'虚空法则',desc:'每级提升修炼效率 3.5%'}};
const OFFICE_DEFS_V2=['散仙','天仙','金仙','仙君','仙帝'],OFFICE_REQ_V2=[0,4,10,18,28];
const ENDINGS_V2=[
  {id:'ascended',name:'白日飞仙',desc:'渡过最终天劫，踏入渡劫圆满并开启仙界。',check:s=>!!s.immortal.unlocked},
  {id:'swordImmortal',name:'剑仙',desc:'《太虚御剑典》达到第5重，累计击败100名敌人。',check:s=>(s.techLevels.taixu||0)>=5&&s.stats.kills>=100},
  {id:'pillSaint',name:'丹圣',desc:'累计炼丹60次，炼丹炉等级达到Lv.5。',check:s=>s.stats.crafts>=60&&s.caveLevels.furnace>=5},
  {id:'demonLord',name:'魔祖',desc:'魔心业障达到30，且《无相天魔策》达到第4重。',check:s=>s.karma.demon>=30&&(s.techLevels.wuxiang||0)>=4},
  {id:'freeWanderer',name:'逍遥散仙',desc:'了结50段机缘，三位红尘知交好感之和达到25。',check:s=>s.stats.events>=50&&Object.values(s.npcFavor).reduce((a,b)=>a+b,0)>=25},
  {id:'sectFounder',name:'开宗祖师',desc:'自立山门并拥有山门名号，累计宗门/山门功绩达到150。',check:s=>!!s.customSect&&s.sectMerit>=150}
];
function unlockImmortal(){if(state.realm>=8&&state.layer>=9){state.immortal.unlocked=true;state.stats.ascended=true;if(!state.titles.includes('白日飞仙')){state.titles.push('白日飞仙');state.activeTitle='白日飞仙';}saveState();return true;}return false;}
function lawUpgradeCost(key){const lv=state.immortal.laws[key]||0;return{stones:500*(lv+1),qiPct:.2};}
function upgradeLaw(key){
  if(!state.immortal.unlocked){toast('先白日飞升开启仙界法则');return false;}if(!LAW_DEFS_V2[key])return false;const lv=state.immortal.laws[key]||0;if(lv>=20){toast('此法则已参悟圆满');return false;}const c=lawUpgradeCost(key);
  if(state.stones<c.stones||state.qi<qiMax()*c.qiPct){toast(`参悟需灵石 ${c.stones} 与当前修为 ${Math.round(c.qiPct*100)}%`);return false;}
  state.stones-=c.stones;state.qi=Math.round(state.qi-qiMax()*c.qiPct);state.immortal.laws[key]=lv+1;addLog(`参悟${LAW_DEFS_V2[key].name}，法则等级升至 ${lv+1}。`);sound('success');saveAndHeader();renderGame();toast(`${LAW_DEFS_V2[key].name}提升至 ${lv+1} 级`);return true;
}
function lawTotal(){return Object.values(state.immortal.laws).reduce((a,b)=>a+b,0);}
function promoteImmortalOffice(){
  if(!state.immortal.unlocked)return false;const next=state.immortal.office+1;if(next>=OFFICE_DEFS_V2.length){toast('你已登临仙帝之位');return false;}const req=OFFICE_REQ_V2[next];if(lawTotal()<req){toast(`晋升${OFFICE_DEFS_V2[next]}需法则总等级 ${req}（当前 ${lawTotal()}）`);return false;}
  state.immortal.office=next;const title='仙界·'+OFFICE_DEFS_V2[next];if(!state.titles.includes(title))state.titles.push(title);state.activeTitle=title;addLog(`仙界敕封下达，晋升仙职「${OFFICE_DEFS_V2[next]}」。`);sound('break');saveAndHeader();renderGame();toast(`仙职晋升：${OFFICE_DEFS_V2[next]}`);return true;
}
function evaluateEndings(){
  const fresh=[];ENDINGS_V2.forEach(e=>{if(!state.endings.includes(e.id)&&e.check(state)){state.endings.push(e.id);state.daoRhythm+=5;fresh.push(e.id);earnStones(300);if(!state.titles.includes(e.name))state.titles.push(e.name);}});
  if(fresh.length){addLog(`证道成功！达成结局「${fresh.map(id=>ENDINGS_V2.find(e=>e.id===id).name).join('、')}」，永久道韵 +${fresh.length*5}。`);sound('break');}saveAndHeader();renderGame();return fresh;
}
function openImmortalModal(){
  if(!state.immortal.unlocked){toast('渡劫圆满后方可进入仙界');return;}const sum=lawTotal(),nextOffice=OFFICE_DEFS_V2[state.immortal.office+1],nextReq=OFFICE_REQ_V2[state.immortal.office+1];
  openModal(`<div class="modal-head"><h2>仙界 · 法则与仙职</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><section class="sect-hero"><div class="eyebrow">仙界仙职 · 永久全局加成</div><h3>${OFFICE_DEFS_V2[state.immortal.office]}</h3><div class="tiny" style="color:rgba(255,255,255,.75);margin-top:5px">法则总等级 ${sum} · 仙职属性加成 +${state.immortal.office*6}% · 道韵 ${state.daoRhythm}</div></section>
  <div class="section-head"><h2 class="section-title">三大法则</h2><span class="section-note">参悟消耗当前修为20%</span></div>${Object.entries(LAW_DEFS_V2).map(([k,d])=>{const lv=state.immortal.laws[k],c=lawUpgradeCost(k);return `<div class="list-item"><div class="item-glyph">${d.name.slice(0,1)}</div><div class="item-main"><div class="item-name">${d.name} · Lv.${lv}</div><div class="item-desc">${d.desc} · 升级耗灵石 ${c.stones}</div></div><button class="btn sm ink" data-v2="upgradeLaw" data-key="${k}" ${lv>=20?'disabled':''}>${lv>=20?'圆满':'参悟'}</button></div>`;}).join('')}
  <div class="card brackets" style="margin-top:10px"><div class="item-name">仙职晋升：${OFFICE_DEFS_V2[state.immortal.office]} → ${nextOffice||'已至绝顶'}</div><div class="item-desc">${nextOffice?`需法则总等级 ${nextReq}（当前 ${sum}），晋升后攻防与生命额外提升。`:'已登仙界之巅。'}</div><button class="btn sm primary" style="margin-top:9px" data-v2="promoteOffice" ${!nextOffice?'disabled':''}>领取仙界敕封</button></div>
  <div class="cult-tools"><button class="btn ink" data-v2="endings">证道结局（${state.endings.length}/6）</button><button class="btn soft" data-v2="reincarnation">传承轮回</button></div></div>`);
}
function openEndingsModal(){
  evaluateEndings();openModal(`<div class="modal-head"><h2>六道证果 · 多结局</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout">每种结局首次达成都会永久增加 <b>5 点道韵</b>（提升攻击与修炼效率），并可跨越轮回保留。全部六证是长线收藏目标。</div>${ENDINGS_V2.map(e=>`<div class="ending-card ${state.endings.includes(e.id)?'unlocked':''}"><div class="inline-row"><b class="serif" style="font-size:17px">${e.name}</b><span class="chip ${state.endings.includes(e.id)?'red':''}">${state.endings.includes(e.id)?'已证道':'未达成'}</span></div><div class="small muted" style="margin-top:4px">${e.desc}</div></div>`).join('')}<div class="cult-tools"><button class="btn primary" data-v2="evaluateEndings">重新评定</button><button class="btn" data-v2="reincarnation">开启传承轮回</button></div></div>`);
}
function openReincarnationModal(){
  openModal(`<div class="modal-head"><h2>传承轮回 · 再活一世</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="callout" style="border-color:var(--color-accent)">这是自愿开启的多周目，不会要求你重打。今生境界、丹药与法器将重归凡尘；<b>已解锁结局、道韵、称号、成就与先天天赋传承保留</b>，并获得基础轮回道韵 +10（仙界飞升后 +20）。</div>
  <label class="field-label">择一门先天天赋</label><div class="root-grid">${Object.entries(LEGACY_TALENTS_V2).map(([id,t],i)=>`<label class="select-card" style="display:block;min-height:0"><input type="radio" name="legacyTalent" value="${id}" ${i===0?'checked':''} style="accent-color:var(--color-accent);margin-right:6px"><b class="serif">${t.name}</b><span>${t.desc}</span></label>`).join('')}</div>
  <label class="field-label" for="reincRoot">来世灵根</label><select id="reincRoot" class="text-input">${ROOTS.map(r=>`<option value="${r.id}" ${r.id===state.rootId?'selected':''}>${r.name} · 修炼×${r.qi}</option>`).join('')}</select>
  <label class="field-label" for="reincName">来世道号</label><input class="text-input" id="reincName" maxlength="10" value="${esc(state.name)}">
  <button class="btn primary block" style="margin-top:16px" data-v2="confirmReincarnate">斩断今生 · 携道韵转世</button></div>`);
}
function reincarnate(talentId,rootId,name){
  if(!LEGACY_TALENTS_V2[talentId]||!ROOTS.some(r=>r.id===rootId)||!name)return false;
  const prev=state,keep={endings:[...prev.endings],achievements:[...prev.achievements],titles:[...new Set([...prev.titles,'轮回者'])],daoRhythm:(prev.daoRhythm||0)+(prev.immortal?.unlocked?20:10),reincarnations:(prev.reincarnations||0)+1,talent:talentId,fontLarge:prev.fontLarge,soundOn:prev.soundOn,originId:prev.originId};
  const fresh=createDefaultState();fresh.created=true;fresh.name=String(name).trim().slice(0,10)||prev.name;fresh.rootId=rootId;fresh.originId=keep.originId;fresh.endings=keep.endings;fresh.achievements=keep.achievements;fresh.titles=keep.titles;fresh.activeTitle='轮回者';fresh.daoRhythm=keep.daoRhythm;fresh.reincarnations=keep.reincarnations;fresh.legacyTalent=keep.talent;fresh.fontLarge=keep.fontLarge;fresh.soundOn=keep.soundOn;
  const o=getOrigin(fresh.originId);fresh.stones=o.stones+60*keep.reincarnations;Object.entries(o.bag).forEach(([k,n])=>fresh.bag[k]=(fresh.bag[k]||0)+n);fresh.logs=[{time:new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),text:`携前世道韵与「${LEGACY_TALENTS_V2[talentId].name}」重生为${getRoot(rootId).name}，开启第 ${keep.reincarnations+1} 世。`}];
  state=fresh;const st=stats();state.hp=st.maxHp;state.mp=st.maxMp;clearInterval(autoTimer);autoTimer=null;closeBattleLoop();battle=null;state.cultModeAuto=false;$('#modalRoot').innerHTML='';currentTab='cult';applyPreferences();saveAndHeader();renderGame();sound('break');toast(`第 ${state.reincarnations+1} 世开启，天赋「${LEGACY_TALENTS_V2[talentId].name}」已生效`);return true;
}

/* ---------- 设置、字号、安装引导与 PWA ---------- */
let deferredInstallPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstallPrompt=e;});
function applyPreferences(){document.documentElement.classList.toggle('font-large',!!state?.fontLarge);}
function toggleFontLarge(){state.fontLarge=!state.fontLarge;applyPreferences();saveAndHeader();openSettings();}
function toggleDamageNumbers(){state.noDamageNumbers=!state.noDamageNumbers;saveState();openSettings();}
function openHelp(){
  openModal(`<div class="modal-head"><h2>修行指南 · 2.0</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body small" style="line-height:1.85">
  <p><b>1. 修炼与闭关</b><br>吐纳按当前层修为上限比例增长，小层倍率平滑。修满后用「修至圆满」与「冲击瓶颈」衔接；自动吐纳支持 ×1/×2/×4。</p>
  <p style="margin-top:9px"><b>2. 战斗策略</b><br>敌人属性由地图模板独立决定。敌人大招分「蓄势→爆发」两步，爆发回合用神功可破招；守御能叠护盾减伤。回春丹不占太多优势时可保命。</p>
  <p style="margin-top:9px"><b>3. 神通与装备</b><br>功法升重解锁神通，最多装备两门神通进战斗。行囊详情里可强化、重铸词条、分解重复装备；凑齐同套装 2/3 件有额外效果。</p>
  <p style="margin-top:9px"><b>4. 宗门、主线与飞升</b><br>修行页顶部有 5 章 40 节主线。洞府第四栏可拜入四宗门、做任务换宝库奖励。渡劫圆满后仙界开启，可收集 6 种证道结局并自愿传承轮回。</p>
  <p style="margin-top:9px"><b>5. 快捷键</b><br>数字键 1–5 切换底部栏目，空格吐纳，Esc 关闭非战斗弹窗。</p><button class="btn primary block" data-close="1" style="margin-top:14px">明白</button></div>`);
}
function openSettings(){
  openModal(`<div class="modal-head"><h2>设置与存档 · 2.0</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">
  <div class="toggle-row"><div><b>古风音效</b><div class="tiny muted">本地合成，不加载外部音频</div></div><button class="switch" id="soundSwitch" aria-pressed="${state.soundOn!==false}"></button></div>
  <div class="toggle-row"><div><b>自动吐纳</b><div class="tiny muted">当前速度 ×${state.cultSpeed}，可在修行页调速</div></div><button class="switch" id="autoSwitch" aria-pressed="${!!state.cultModeAuto}"></button></div>
  <div class="toggle-row"><div><b>大字阅读模式</b><div class="tiny muted">放大正文与说明文字，适合手机长辈或夜间阅读</div></div><button class="switch" id="fontSwitch" aria-pressed="${!!state.fontLarge}"></button></div>
  <div class="toggle-row"><div><b>战斗伤害飘字</b><div class="tiny muted">关闭可减少连续自动战斗的视觉干扰</div></div><button class="switch" id="dmgSwitch" aria-pressed="${!state.noDamageNumbers}"></button></div>
  <div class="callout" style="margin-top:12px">已启用 V2 存档迁移（版本 2）。每次操作自动保存，离线最多结算 8 小时收益。重要存档建议定期导出文件；导入前会核对格式，不会静默清空旧档。</div>
  <button class="btn ink block" data-v2="installApp" style="margin-bottom:9px">安装到手机主屏幕 / 离线部署说明</button>
  <div class="row-list"><button class="btn block" data-sact="manualSave">立即手动保存</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-sact="export">导出存档文件</button><button class="btn" data-sact="import">导入存档</button></div><button class="btn soft block" data-sact="help">玩法说明</button><button class="btn block" style="color:var(--color-danger)" data-sact="reset">重开一世</button></div></div>`);
  $('#soundSwitch').onclick=()=>{state.soundOn=!(state.soundOn!==false);$('#soundSwitch').setAttribute('aria-pressed',String(state.soundOn));saveAndHeader();if(state.soundOn)sound('success');};
  $('#autoSwitch').onclick=()=>{toggleAuto();$('#autoSwitch').setAttribute('aria-pressed',String(state.cultModeAuto));};
  $('#fontSwitch').onclick=toggleFontLarge;$('#dmgSwitch').onclick=toggleDamageNumbers;
}
function makeIconDataURL(size){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.fillStyle='#aa3b2b';g.fillRect(0,0,size,size);g.strokeStyle='rgba(255,248,235,.55)';g.lineWidth=size*.03;g.strokeRect(size*.09,size*.09,size*.82,size*.82);g.fillStyle='#fff8eb';g.font=`bold ${size*.62}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('道',size/2,size*.54);return c.toDataURL('image/png');
}
async function installPWAFlow(){
  if(deferredInstallPrompt){deferredInstallPrompt.prompt();const choice=await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;toast(choice.outcome==='accepted'?'已开始安装到设备':'已取消安装');return;}
  const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone;
  openModal(`<div class="modal-head"><h2>安装与手机桌面</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">${standalone?'<div class="callout">当前已经是以独立应用模式运行。</div>':''}<div class="card brackets"><h3 class="serif">iPhone / iPad</h3><p class="small muted">用手机 Safari 打开部署后的 HTTPS 地址 → 点底部「分享」→「添加到主屏幕」。</p></div><div class="card brackets"><h3 class="serif">安卓手机 / 微信外浏览器</h3><p class="small muted">用 Chrome 或系统浏览器打开 HTTPS 地址 → 浏览器菜单 →「添加到主屏幕」或「安装应用」。</p></div><div class="callout">本交付附带完整 PWA 压缩包（含 sw.js、Manifest 与图标）。将整个压缩包解压后上传到同一目录，即可通过 Service Worker 离线启动。在线预览页若未托管附属文件，游戏核心仍可离线游玩，存档存于当前浏览器。</div><button class="btn primary block" data-close="1">明白</button></div>`);
}
function initPWA(){
  try{
    const link=document.getElementById('pwaManifest');if(link){const icon192=makeIconDataURL(192),icon512=makeIconDataURL(512),m={name:'尘缘问道 · 文字修真',short_name:'尘缘问道',start_url:location.href.split('?')[0].split('#')[0],display:'standalone',background_color:'#f3ede1',theme_color:'#f3ede1',icons:[{src:icon192,sizes:'192x192',type:'image/png'},{src:icon512,sizes:'512x512',type:'image/png'}]};link.href='data:application/manifest+json;charset=utf-8,'+encodeURIComponent(JSON.stringify(m));const apple=document.getElementById('appleIcon');if(apple)apple.href=icon192;}
  }catch(e){console.warn('内联Manifest生成失败',e);}
  if(/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator){fetch('./sw.js',{method:'HEAD'}).then(r=>{if(r.ok)return navigator.serviceWorker.register('./sw.js');}).catch(()=>{});}
}

const _originalStartNewGameV2=startNewGame;
startNewGame=function(){
  _originalStartNewGameV2();if(state.created){state.techLevels={qingmu:1};state.unlockedSkills=['qingmu_heal'];state.equippedSkills=['qingmu_heal',null];if(state.originId==='scholar')state.karma.insight+=8;applyPreferences();saveAndHeader();renderGame();}
};

/* 全量初始化与事件绑定 */
initV2Content();
MAPS.push({id:6,name:'天河战场',sub:'仙界天河之畔，仙魔交战古域',unlock:999,immortal:true,enemies:['天河仙灵','星舟残魂','堕天仙将'],drop:'jade',desc:'法则紊乱的仙古战场，唯有渡劫飞升者可入。'},
  {id:7,name:'混沌魔渊',sub:'仙界尽头的法则归墟',unlock:999,immortal:true,enemies:['混沌古兽','噬道魔影','归墟主宰'],drop:'core',desc:'连仙君都不敢久留之地，藏着证道极致的机缘。'});


document.addEventListener('click',e=>{
  const b=e.target.closest('[data-v2]');if(!b||b.disabled)return;const a=b.dataset.v2,d=b.dataset;
  if(a==='batch10')batchCultivate(10);else if(a==='batchFull')batchCultivate('full');else if(a==='cycleSpeed')cycleCultSpeed();
  else if(a==='claimQuest'){claimQuest();if($('#modalRoot').children.length&&!b.closest('#appMain'))openStoryModal();}
  else if(a==='goQuest')goQuest(currentQuest());else if(a==='story')openStoryModal();else if(a==='skills')openSkillsModal();
  else if(a==='pickSkill'){if(equipSkill(d.id,Number(d.slot)))openSkillsModal();}else if(a==='upgradeTech')upgradeTechnique(d.id);
  else if(a==='openEquip'&&d.uid)openEquipDetail(d.uid);
  else if(a==='enhanceEquip'){if(enhanceEquip(d.uid))openEquipDetail(d.uid);}
  else if(a==='reforgeEquip'){if(reforgeEquip(d.uid))openEquipDetail(d.uid);}
  else if(a==='disassembleEquip'){if(disassembleEquip(d.uid))closeModal();}
  else if(a==='equipDetail'){equipItem(d.uid);closeModal();}else if(a==='unequipDetail'){unequip(d.slot);closeModal();}
  else if(a==='bossFight')startBossFight(Number(d.map));else if(a==='upgradeCave')upgradeCave(d.key);
  else if(a==='joinSect')joinSect(d.id);else if(a==='sectTask')doSectTask();else if(a==='promoteSect')promoteSect();else if(a==='tournament')runTournament();else if(a==='sectExchange')exchangeSect(d.kind);
  else if(a==='ownSect')openOwnSectModal();else if(a==='leaveSect'){state.sect=null;state.customSect=false;state.sectContribution=0;saveAndHeader();renderGame();toast('已脱离宗门，恢复自由身');}
  else if(a==='hermitTeach')openHermitTeach();else if(a==='immortal')openImmortalModal();else if(a==='upgradeLaw'){if(upgradeLaw(d.key))openImmortalModal();}
  else if(a==='promoteOffice'){if(promoteImmortalOffice())openImmortalModal();}else if(a==='endings')openEndingsModal();
  else if(a==='evaluateEndings'){const n=evaluateEndings();openEndingsModal();toast(n.length?`新解锁 ${n.length} 个结局！`:'暂无新结局，继续打磨道途');}
  else if(a==='reincarnation')openReincarnationModal();
  else if(a==='confirmReincarnate'){const t=document.querySelector('input[name="legacyTalent"]:checked')?.value,r=$('#reincRoot')?.value,n=$('#reincName')?.value;if(!confirm('确认开启轮回？当前境界、行囊与装备将重新开始，道韵和结局保留。'))return;reincarnate(t,r,n);}
  else if(a==='installApp')installPWAFlow();
});
document.addEventListener('change',e=>{if(e.target.dataset.v2Change==='selectTech')equipTech(e.target.value);});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state?.created)saveState();});
$('#importFile').addEventListener('change',()=>setTimeout(()=>{applyPreferences();restartAutoTimer();renderGame();},300));
setTimeout(()=>{if(state){state.eventSlots=state.eventSlots.map(id=>EVENTS.some(e=>e.id===id)?id:null);if(!state.eventSlots.some(Boolean))state.eventSlots=EVENTS.slice(0,3).map(e=>e.id);}initPWA();applyPreferences();restartAutoTimer();},0);


/* 启动 */
state=loadState();state.soundOn=state.soundOn!==false;
if(state.cultModeAuto)autoTimer=setInterval(()=>cultivateOnce(false),2300);
renderHeader();renderNav();
if(!state.created){$('#appMain').innerHTML='<div class="empty-state" style="margin-top:40px"><span class="big-glyph">道</span><h2 class="serif">一卷凡尘，等你落笔</h2><p class="small">正在展开命格册页……</p></div>';renderOnboarding();}
else{
  renderGame();
  if(state._offline){const o=state._offline;delete state._offline;addLog(`闭关离线 ${o.mins} 分钟，自动吐纳积攒修为 ${fmt(o.gain)}。`);saveAndHeader();setTimeout(()=>openModal(`<div class="modal-body" style="text-align:center;padding-top:28px"><div class="eyebrow" style="color:var(--color-accent)">闭关结算</div><h2 style="font-size:27px;margin:6px 0 10px">山中无甲子</h2><p class="small muted">离线 ${o.mins} 分钟内，你的角色持续自行吐纳。<br>累计获得修为 <b class="accent-text">${fmt(o.gain)}</b>，精力已恢复。</p><button class="btn primary block" data-close="1" style="margin-top:22px">出关</button></div>`,true),300);}
}
