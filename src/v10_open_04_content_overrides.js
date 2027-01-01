/* 04 号内容库 · 其他部门文字的展示层覆盖映射与接入函数
   说明：旧测试与旧档仍依赖原始数据/导出函数里的旧文案（例如 V55 幼年事件、V6Origin.originText、
   V7Plot.resolve 的返回文本），因此本文件不改任何原始数据或导出函数返回值，只在玩家可见的
   场景构建、面板 HTML、toast 文案上做展示层覆盖。所有映射均为纯数据/纯函数，可序列化、可审计。 */
(function(){
'use strict';
const CYOpen = window.CYOpen = window.CYOpen || {};
const O = CYOpen.overrides = CYOpen.overrides || {};

const BANNED_PATTERNS = [
  /叮(?=[！!地])/g, /震惊全场/g, /全场震惊/g, /直接拿捏/g, /倒吸一口凉气/g, /倒吸凉气/g,
  /恐怖如斯/g, /此子/g, /众人皆惊/g, /不敢相信自己的眼睛/g
];
const PHRASE_MAP = [
  ['叮！', ''],
  ['恐怖如斯', '深不可测'],
  ['此子', '这人'],
  ['众人皆惊', '众人侧目'],
  ['不敢相信自己的眼睛', '一时看呆了'],
  ['倒吸一口凉气', '屏住呼吸'],
  ['倒吸凉气', '屏住呼吸'],
  ['直接拿捏', '稳稳握住'],
  ['震惊全场', '满座皆惊'],
  ['叮！爽点到账。', '事情就此落定。'],
  ['叮！好处到手。', '好处落进手里。'],
  ['叮！重宝主动飞来。', '重宝主动落进你手中。'],
  ['你反手打脸！', '你反手接住这一招。'],
  ['对面脸都绿了。', '对方脸色沉了下来。'],
  ['他脸都绿了。', '他脸色沉了下来。'],
  ['全场瞬间死寂。', '四下安静了一瞬。'],
  ['围观的人全傻了。', '围观的人一时没回过神。'],
  ['他当场改口。', '他随即改了口。'],
  ['看客齐齐后退。', '看客不自觉退了半步。'],
  ['这波直接拿捏。', '局面被你稳稳握住。'],
  ['你当场加码！', '你当场添了筹码。'],
  ['底牌当场拍碎。', '对方的底牌被当场揭开。'],
  ['叮！好处到手。', '好处落进手里。'],
  ['对方只能认栽。', '对方只得认下。'],
  ['没人敢再小看你。', '再没人敢轻视你。'],
  ['长老当场改口。', '长老随即改了口。'],
  ['天骄脸色惨白。', '那位天骄脸色发白。'],
  ['看客纷纷让路。', '看客纷纷让开半步。'],
  ['底牌当场碾碎。', '对方的底牌被当场破去。'],
  ['围观者齐齐后退。', '围观的人齐齐退开。'],
  ['对方脸色惨白。', '对方脸色发白。'],
  ['全场没人敢出声。', '四下没人先开口。'],
  ['这一波，脸打得太响。', '这一回，对方失了先手。'],
  ['天骄双膝砸地。', '那位天骄撑不住跪倒。'],
  ['重宝自己飞进怀里。', '重宝竟自己落到你手中。'],
  ['这一战，你彻底立威。', '这一战之后，你站稳了脚跟。'],
  ['从此没人敢小看你。', '往后再没人敢轻视你。'],
  ['他一口气没接上来。', '他一时说不出话。'],
  ['满场都在喊你的名字。', '满场都在念你的名字。'],
  ['你抬手就是帝经。', '你抬手翻出压箱底的本事。'],
  ['对方底牌当场炸碎。', '对方的底牌当场被破。'],
  ['叮！重宝主动飞来。', '重宝主动落进你手中。'],
  ['仇家跪地认栽。', '仇家低头认了栽。'],
  ['围观者集体失声。', '围观的人一时噤声。'],
  ['这一战，你名动诸天。', '这一战之后，你的名字传遍四方。'],
  ['看客齐齐低头。', '看客纷纷低下头。'],
  ['重宝自己认你为主。', '重宝认了你作主。'],
  ['仇家连头都不敢抬。', '仇家连头也不敢抬。'],
  ['你一脚踩碎旧规矩。', '你亲手破了那条旧规矩。'],
  ['满城都在传你的名字。', '满城都在传你的事。'],
  ['这一界，从此你说了算。', '这一界，从此多了一分你的分量。'],
  ['对方连报复都不敢想。', '对方不敢再提报复。'],
  ['机缘自己撞进你怀里。', '机缘恰好落到你面前。'],
  ['全场只剩倒吸凉气。', '四下只剩压低的呼吸声。'],
  ['，当场打脸！', '，当众翻盘。'],
  ['，反手装一波！', '，稳住局面。'],
  ['，直接拿捏！', '，握住主动。'],
  ['，全场震惊！', '，满座无声。'],
  ['当场打脸', '当众翻盘'],
  ['装到全场跪', '气势压场'],
  ['越级碾压', '越阶取胜'],
  ['全场震惊', '满座无声'],
  ['当场收服', '当场服众'],
  ['机缘送上门', '机缘巧合'],
  ['白菜价捡漏', '低价得手'],
  ['红颜倾心', '红颜相惜'],
  ['小弟纳头便拜', '有人投奔'],
  ['一夜暴富', '一朝得财']
];

function cleanText(input){
  let text = String(input == null ? '' : input);
  if(!text) return '';
  for(const pair of PHRASE_MAP){
    if(text.indexOf(pair[0]) >= 0) text = text.split(pair[0]).join(pair[1]);
  }
  for(const re of BANNED_PATTERNS) text = text.replace(re, '');
  text = text.replace(/^\s*[，、。；：]\s*/g, '').replace(/[ \t]{2,}/g, ' ');
  return text;
}
function cleanGains(list){
  if(!Array.isArray(list)) return [];
  const out = [];
  for(const raw of list){
    let g = String(raw == null ? '' : raw);
    g = g.replace(/^叮！/, '');
    if(g === '机缘认主') g = '记住家中旧物';
    else if(g === '线索到手') g = '记住门外来客';
    else if(g === '全家偏爱') g = '让全家记住这一夜';
    g = cleanText(g);
    if(g && out.indexOf(g) < 0) out.push(g);
  }
  return out;
}
function cleanHtml(html){
  let text = String(html == null ? '' : html);
  if(!text) return '';
  for(const pair of PHRASE_MAP){
    if(text.indexOf(pair[0]) >= 0) text = text.split(pair[0]).join(pair[1]);
  }
  for(const re of BANNED_PATTERNS) text = text.replace(re, '');
  return text;
}
function cleanResultText(text){
  let out = cleanText(text);
  out = out.replace(/震惊值\s*\+(\d+)/g, '名声 +$1');
  return out;
}
O.cleanText = cleanText;
O.cleanGains = cleanGains;
O.cleanHtml = cleanHtml;
O.cleanResultText = cleanResultText;
O.phraseMap = PHRASE_MAP.map(p => ({ from:p[0], to:p[1] }));
O.bannedPatterns = ['叮！', '震惊全场', '直接拿捏', '全场震惊', '倒吸一口凉气', '恐怖如斯', '此子', '众人皆惊', '不敢相信自己的眼睛'];

/* ==================== 一、幼年出生与 9 个早期事件的干净展示文案 ==================== */
const EARLY = O.early = {};

EARLY.v55_birth = {
  title:'初到人间', tag:'幼年 · 出生',
  text(s){
    const defs = (window.V6Origin && window.V6Origin.defsOf) ? window.V6Origin.defsOf(s) : null;
    if(!defs){
      const origin = s && s.v55Story && s.v55Story.origin;
      if(origin && origin.openingText) return cleanText(origin.openingText + (origin.familyText || '') + (origin.circumstanceText || ''));
      return '屋外只有寻常的风声。你在一间亮着灯的屋子里睁开眼，家里人为你裹紧襁褓，轮流守到天亮。';
    }
    const region = defs.region, family = defs.family, circ = defs.circumstance, omen = defs.omen;
    const omenLine = omen && omen.id !== 'none' ? ('这一夜' + omen.name + '。') : '';
    const p1 = region.name + '，' + family.name + '。' + family.birth + circ.name + '，' + circ.text + omenLine;
    const p2 = family.object + '放在枕边，' + family.goal + '是家里眼下最要紧的事。';
    return cleanText(p1 + '\n\n' + p2);
  },
  choices:[
    { label:'攥住枕边旧物，听清屋里动静', sub:'得：旧物记忆 · 12 月',
      outcome(defs){
        const f = (defs && defs.family) || { name:'这户人家', object:'旧物' };
        return '你的小手攥住' + f.object + '，指节攥得发白。母亲把你抱近灯下看了许久，屋里人说话的声音都放轻了。往后一年，你总爱朝那件旧物伸手。';
      } },
    { label:'睁眼望向门外，记住脚步', sub:'得：门外来客 · 失：幼时体弱 · 12 月',
      outcome(defs){
        const r = (defs && defs.region) || { landmark:'门外' };
        return '你睁着眼望向' + r.landmark + '的方向，门外的脚步声来来回回，最后停在檐下。那一夜你发了点热，第二天退烧后，仍记得那串脚步的轻重。';
      } },
    { label:'哭出声，让全家围到襁褓边', sub:'得：全家记挂 · 失：欠一份人情 · 12 月',
      outcome(defs){
        const f = (defs && defs.family) || { name:'家里人' };
        return '你哭了一声，整间屋子立刻静下来，' + f.name + '的人都围到襁褓边。有人递热水，有人去关窗，谁也没有再争吵。满月时邻里送来吃食，也记住了你的名字。';
      } }
  ]
};

EARLY.v55_zhuazhou = {
  title:'周岁抓周', tag:'幼年 · 抓周',
  text:'红布在桌上一铺，算盘、药杵、木剑、残书排成一排。亲戚围了半圈，有人笑着说要看这孩子将来靠什么吃饭。母亲把你放在桌边，指尖在你背上轻轻点了一下。',
  choices:[
    { label:'伸手抓起算盘，拨响第一颗珠子', sub:'得：结缘市井跑商 · 24 月',
      outcome:'你把算盘抱进怀里，珠子被小手拨得噼啪响。外祖看了半晌，笑着把旧算盘上的灰擦净，说往后算账的活计可以慢慢教你。' },
    { label:'抱住药杵，凑到鼻尖闻了闻', sub:'得：结缘丹房炼丹 · 24 月',
      outcome:'你抱着药杵不撒手，还凑近闻了闻。祖父把药杵上的苦味指给你认，说等你再大些，可以进丹房看火。' },
    { label:'拖起木剑，朝门槛外走', sub:'得：结缘山野历练 · 24 月',
      outcome:'你拖着木剑往门外走，被门槛绊了一下又自己爬起来。父亲在身后笑，说这孩子脚底闲不住，往后怕是要常往山外跑。' }
  ]
};

EARLY.v55_qimeng = {
  title:'开蒙识字', tag:'幼年 · 开蒙',
  text:'蒙馆的木牌发到手里，先生让你跟着念第一句吐纳口诀。屋里安静下来，窗外有风翻动书页。你照着念了两遍，胸口忽然有一点温热，像有什么东西慢慢醒过来。',
  choices:[
    { label:'跟着先生念完口诀，试着引气入体', sub:'得：开启修行 · 24 月',
      outcome:'你念错两次，第三遍终于把气息接上。先生让你把手按在木牌上，温热的感觉得以留在掌心。从这天起，你开始学着数息。' },
    { label:'蹲到墙根看蚂蚁，顺手认一认药苗', sub:'得：开启修行与园圃 · 24 月',
      outcome:'你盯着蚂蚁搬药种看了半日，又在墙根认出两株刚冒头的药苗。先生没有催你回去，只说认得草木的人，往后学东西会慢一些，也更稳。' },
    { label:'追着货郎问路，把山外的地名记下', sub:'得：开启修行与远行 · 24 月',
      outcome:'你追着货郎问了一路，把几个山外的地名记在心里。先生听你背完，笑着摇头，说人还小，心已经先走出镇子了。' }
  ]
};

EARLY.v55_first_out = {
  title:'第一次出门', tag:'幼年 · 出门',
  text:'门一推开，街上的声音一齐涌过来。卖灯的老汉把琉璃灯举高，灯影里晃着来往的人；送镖的马车从巷口碾过，车辕上的旗号被风吹得直响。你站在门槛边，第一次觉得镇子比想象中大。',
  choices:[
    { label:'跟着爹去集市，看人怎么称秤算账', sub:'得：结缘红尘人际 · 6 月',
      outcome:'你在集市里看了一上午称秤算账，帮一位老奶奶捡回滚落的萝卜。她把一颗麦芽糖塞进你手里，说往后路过摊前，记得停下来打声招呼。' },
    { label:'沿溪水往山脚走，看看水从哪里来', sub:'得：结缘山野历练 · 6 月',
      outcome:'你顺着溪水一直走到山脚，在石缝里看见一枚被水磨亮的小兽石。回家时天快黑了，你把石头藏在兜里，也记住了水流的方向。' },
    { label:'到渡口看船，问清这条河通向哪里', sub:'得：结缘山河舆图 · 6 月',
      outcome:'你在渡口站到船走远，问清了这条河往下游经过哪些地方。船夫被问笑了，说小娃心比船大，随后还是把沿岸的地名数给你听。' }
  ]
};

EARLY.v55_home_lamp = {
  title:'灯下家屋', tag:'幼年 · 家屋',
  text:'铺子里的灯一盏盏亮起来，父亲坐在案边削竹篾，母亲把糊好的灯纸摊在桌上晾着。角落那盏旧灯忽明忽暗，灯纸上的山河纹被火光映得清楚。父亲把一叠新灯纸推到你面前，问你想试哪一样。',
  choices:[
    { label:'提起笔在灯纸上写下两个字', sub:'得：结缘炼器画符 · 24 月',
      outcome:'你歪歪扭扭写下两个字，墨迹晕开了一点。母亲把灯纸举到光下看，说笔画虽乱，倒把灯影衬得比方才亮。父亲便教你怎样握笔，才不让灯纸破。' },
    { label:'捡起掉在地上的灯芯，给窗台药苗浇水', sub:'得：结缘灵植园圃 · 24 月',
      outcome:'你把灯芯一根根捡好，又给窗台那株打蔫的药苗浇了半勺水。第二天清早，枯叶竟慢慢舒展开来。母亲看了看你，说这院里的草木往后可以交给你照看。' },
    { label:'趴在窗边听雨，把墙外的动静记下', sub:'得：留下窗边听雨的记忆 · 24 月',
      outcome:'雨点敲在瓦上，你趴在窗边听了很久。墙外有人压低声音说话，听不清内容，只记得其中夹着一个陌生的地名。你把这件事放在心里，没有声张。' }
  ]
};

EARLY.v55_neighbor_kid = {
  title:'巷口玩伴', tag:'幼年 · 玩伴',
  text:'巷口的石阶上，一个穿旧衣的孩子正把麦芽糖掰成小块。糖纸被风卷到你脚边，他抬头冲你笑，说自己叫阿满，往后想跟着镖队走远路。巷子尽头传来大人的喊声，天边正压着一层薄云。',
  choices:[
    { label:'把糖掰开分他一半，记下他的名字', sub:'得：结缘红尘人际 · 24 月',
      outcome:'你把糖掰成两半，把大的那半递过去。阿满愣了一下，随即笑得更开，说往后巷子里有人找你麻烦，可以来喊他。' },
    { label:'踩上矮墙，看看墙后藏着什么', sub:'得：结缘山野历练 · 24 月',
      outcome:'你翻上矮墙，看见草里露出一截刻着古字的断碑。阿满在下面托了你一把，说这地方他来过几回，往后可以一起往后山走。' },
    { label:'留在原地，看阿满能跑多远', sub:'得：留下心性记忆 · 24 月',
      outcome:'你站在墙根没有动。阿满跑出一段路，又回头朝你挥手。你看着他跑远，忽然明白有些人天生爱往前冲，而你可以先看清路再走。' }
  ]
};

EARLY.v55_herb_garden = {
  title:'院角药圃', tag:'幼年 · 药圃',
  text:'院角的药圃刚浇过水，泥土发着潮气。祖父蹲在三畦药苗之间，把一株紫叶草上的露水轻轻抖落。叶脉在日头下泛着一点银光，旁边的杂草已经冒了头。祖父抬头看你，问要不要搭把手。',
  choices:[
    { label:'蹲下拔草，把三畦药苗一株株理顺', sub:'得：结缘灵植园圃 · 24 月',
      outcome:'你把杂草一株株拔净，又按祖父说的把挤在一起的药苗分开。三畦药圃很快清爽起来，祖父摸了摸你的手，说往后这片药圃可以放心交给你一半。' },
    { label:'摘一颗红果放进嘴里尝药性', sub:'得：结缘丹房炼丹 · 24 月',
      outcome:'你咬了一口红果，苦得皱起脸，却还是咽了下去。祖父笑着递来一碗清水，说能把苦味记住的人，往后认药会很快。' },
    { label:'蹲在畦边看蚂蚁搬东西', sub:'得：留下药圃里的观察 · 24 月',
      outcome:'你蹲在畦边看蚂蚁搬东西，发现它们抬着的不是草籽，而是一粒发亮的药种。你把它放回土里，祖父在旁看着，没有出声。' }
  ]
};

EARLY.v55_lantern_walk = {
  title:'灯会走散', tag:'幼年 · 灯会',
  text:'灯会上人潮一挤，兔子灯晃得人眼花，牵着你的大人转眼就不见了。百盏花灯连成一条光河，锣鼓声从街那头滚过来。你站在人群边上，手里还攥着半截灯绳，四周全是陌生的衣角。',
  choices:[
    { label:'拉住摊主的衣角，问清回巷的路', sub:'得：结缘红尘人际 · 18 月',
      outcome:'你抓住摊主的衣角，一句句问清了回巷的路。摊主把摊位交给伙计照看，替你指了三次方向，末了还塞给你一只小纸灯，说拿着它不容易再走散。' },
    { label:'蹲在石阶上数灯，等大人回来找', sub:'得：留下数灯的记忆 · 18 月',
      outcome:'你蹲在石阶上数灯，数到第三十七盏时，大人终于从人群里挤过来。你没有哭，只把灯绳递过去，说下次走慢一点。' },
    { label:'追着最亮的那盏灯，一直走到镇边', sub:'得：结缘山野历练 · 18 月',
      outcome:'你追着最亮的灯走到镇边，把出镇的官道记了个大概。大人找到你时，你正蹲在路边看车辙，抬头笑着说这条路自己认下了。' }
  ]
};

EARLY.v55_sick_night = {
  title:'幼年病夜', tag:'幼年 · 病夜',
  text:'半夜发起高热，窗外的风声一阵紧过一阵。郎中提着药箱进门，先摸了摸你的额头，又让你伸出舌头看。药还在炉上煎着，屋里只点了一盏灯，母亲守在床边，手心一直是凉的。',
  choices:[
    { label:'捏着鼻子把药喝完，记住药渣的味道', sub:'得：结缘丹房炼丹 · 18 月',
      outcome:'你捏着鼻子把药喝完，苦得直皱眉，却指着碗底的药渣一样样报出名字。郎中愣了一下，笑着说你记性好，往后可以学着认药。' },
    { label:'趴在父亲背上，连夜赶去看郎中', sub:'得：结缘山河舆图 · 18 月',
      outcome:'父亲背着你走进夜路，远处的城楼灯火一闪一闪。你趴在他背上，把沿路的方向和那点灯火都记在心里，想着山外原来还有城。' },
    { label:'咬住被角忍到天亮，不出声', sub:'得：留下病夜的记忆 · 18 月',
      outcome:'你咬住被角忍到天亮，烧慢慢退了下去，手心全是汗。母亲红着眼替你换衣裳，你只说没事。往后再遇见疼，你便多了一分忍耐。' }
  ]
};

EARLY.v55_elder_tale = {
  title:'村口讲古', tag:'幼年 · 讲古',
  text:'老槐树下，说书人把醒木一拍，讲起古剑冢万剑齐鸣，又讲归墟海眼吞船无数。满场听客听得入神，有人小声议论，也有人摇头不信。老人忽然看向你，问这两个故事里，你更愿意信哪一个。',
  choices:[
    { label:'说信古剑冢，向老人问清方位', sub:'得：结缘山野历练 · 18 月',
      outcome:'你说自己信古剑冢。老人笑着在地上划出方位，说月圆往北走，若听见剑鸣，便是机缘到了。你把方位记下，也记住了他眼里的那点郑重。' },
    { label:'说信归墟海眼，讨一枚海贝作念想', sub:'得：结缘山河舆图 · 18 月',
      outcome:'你说自己信归墟海眼。老人从袖里摸出一枚海贝拍在你掌心，说敢想海眼的人不多，往后要走远路，先记得回头看看来处。' },
    { label:'问老人，故事里的人后来赢没赢', sub:'得：留下听古的记忆 · 18 月',
      outcome:'你问故事里的人后来赢没赢。老人笑得胡子直抖，说后来如何，要看谁敢接着往下写。你点头，把这句话记在心里。' }
  ]
};

O.earlyIds = Object.keys(EARLY);

/* ==================== 二、V7 命途模板的展示层清洗映射 ==================== */
O.v7 = {
  cleanTitle(title){
    let t = cleanText(title || '');
    t = t.replace(/[，,]\s*$/, '').replace(/[！!]{2,}$/g, '！');
    if(!/[。！？]$/.test(t)) t += '。';
    return t;
  },
  cleanChoice(label){
    let t = cleanText(label || '');
    t = t.replace(/[，,]\s*$/, '').replace(/[！!]{2,}$/g, '。');
    if(!/[。！？]$/.test(t)) t += '。';
    return t;
  },
  cleanBody(text){ return cleanText(text || ''); },
  cleanResult(text){ return cleanResultText(text || ''); },
  mapRows(){
    const out = [];
    const list = (window.V7Plot && Array.isArray(window.V7Plot.ALL)) ? window.V7Plot.ALL : [];
    for(const t of list){
      out.push({
        id:t.id, title:t.title, rawTitle:t.title,
        displayTitle:this.cleanTitle(t.title),
        rawChoices:(t.choices || []).map(c => c.label),
        displayChoices:(t.choices || []).map(c => this.cleanChoice(c.label)),
        tier:t.tier, cat:t.cat
      });
    }
    return out;
  }
};

/* ==================== 三、覆盖映射清单（供 docs / 校验脚本读取） ==================== */
O.mappingRows = function(){
  const rows = [];
  for(const id of O.earlyIds){
    rows.push({
      id, source:'src/v55_clock_story.js' + (id === 'v55_birth' ? ' + src/v6_origin.js' : ''),
      trigger:id === 'v55_birth' ? 'V6Origin.buildBirthScene / V55Story.EVENTS.v55_birth' : 'V55Story.EVENTS.' + id + ' / V6Narrative.buildScene',
      issue:'系统提示音、夸张打脸词与短句口号', destination:'CYOpen.overrides.early.' + id + '（展示层干净文案，保留原事件效果与旧数据）',
      status:'active'
    });
  }
  const v7List = (window.V7Plot && Array.isArray(window.V7Plot.ALL)) ? window.V7Plot.ALL : [];
  for(const t of v7List){
    rows.push({
      id:'v7:' + t.id, source:'src/v7_plot.js', trigger:'V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml',
      issue:'模板句库含系统提示音与夸张打脸尾句', destination:'CYOpen.overrides.v7 清洗映射（标题/正文/选项/结果展示层）',
      status:'active'
    });
  }
  rows.push({ id:'v6_origin:originText', source:'src/v6_origin.js', trigger:'V6Origin.buildBirthScene', issue:'出生正文含系统提示音与觉醒口号', destination:'CYOpen.overrides.early.v55_birth.text（原 originText 保留兼容旧测试）', status:'active' });
  rows.push({ id:'v9:hype-panel', source:'src/v9_hype.js', trigger:'V9Hype.panelHtml', issue:'面板历史文案可能带旧提示音', destination:'CYOpen.overrides.cleanHtml（保留震惊值等玩法标签）', status:'active' });
  rows.push({ id:'v9:fate-panel', source:'src/v9_fate.js', trigger:'V9Fate.panelHtml', issue:'天命记录含系统提示音', destination:'CYOpen.overrides.cleanHtml（保留签到/转盘/商城标签）', status:'active' });
  rows.push({ id:'v9:sect-arena-auction-toast', source:'src/v9_sect.js / src/v9_arena.js / src/v9_auction.js', trigger:'window.toast / 面板 HTML', issue:'越级播报与身份曝光文案含夸张词', destination:'CYOpen.overrides.cleanHtml / cleanResultText（导出函数返回值保留兼容旧测试）', status:'active' });
  rows.push({ id:'v6:narrative-echo', source:'src/v6_narrative.js', trigger:'V6Narrative.buildScene', issue:'“叮嘱”为普通词，非系统提示音', destination:'保留原文', status:'kept' });
  rows.push({ id:'v10:people-onomatopoeia', source:'src/v10_people_data.js', trigger:'V10People 事件', issue:'“叮叮当当/叮当作响”为拟声词，非系统提示音', destination:'保留原文', status:'kept' });
  return rows;
};

/* ==================== 四、展示层接入函数 ==================== */
function wrapOnce(obj, key, wrapper){
  if(!obj || typeof obj[key] !== 'function' || obj[key].__cyOpenWrapped) return false;
  const orig = obj[key];
  const wrapped = wrapper(orig);
  try { Object.defineProperty(wrapped, '__cyOpenWrapped', { value:true }); } catch(_){ wrapped.__cyOpenWrapped = true; }
  obj[key] = wrapped;
  return true;
}

O.installHooks = function(runtime){
  const installed = [];
  const hooks = O.hooks = O.hooks || {};

  if(window.V6Origin && typeof V6Origin.buildBirthScene === 'function'){
    if(wrapOnce(V6Origin, 'buildBirthScene', function(orig){
      return function(s, meta){
        const sc = orig.apply(this, arguments);
        if(!sc) return sc;
        const defs = (window.V6Origin && V6Origin.defsOf) ? V6Origin.defsOf(s) : null;
        const clean = EARLY.v55_birth;
        const choices = (sc.choices || []).map((c, idx) => {
          const spec = clean.choices[idx] || clean.choices[0];
          return {
            label:spec.label, sub:spec.sub, months:c.months,
            run(){
              const raw = c.run ? c.run(s) : (window.V6Origin ? V6Origin.resolveBirthChoice(s, idx) : { text:'', gains:[] });
              const res = (raw && typeof raw === 'object') ? raw : { text:String(raw || ''), gains:[] };
              const outcome = typeof spec.outcome === 'function' ? spec.outcome(defs) : spec.outcome;
              return { text:outcome, gains:cleanGains(res.gains) };
            },
            next:null
          };
        });
        return Object.assign({}, sc, { title:clean.title, tag:clean.tag, text:clean.text(s), choices, storyEvent:'v55_birth' });
      };
    })) installed.push('V6Origin.buildBirthScene');
  }

  if(window.V6Narrative && typeof V6Narrative.buildScene === 'function'){
    if(wrapOnce(V6Narrative, 'buildScene', function(orig){
      return function(s, meta, ev){
        if(meta && meta.kind === 'v55Story' && meta.eventId && EARLY[meta.eventId] && meta.eventId !== 'v55_birth'){
          const spec = EARLY[meta.eventId];
          const eventDef = window.V55Story && V55Story.EVENTS ? V55Story.EVENTS[meta.eventId] : ev;
          const rawChoices = (eventDef && eventDef.choices) || [];
          const choices = rawChoices.map((c, idx) => {
            const cs = spec.choices[idx] || spec.choices[0];
            return {
              label:cs.label, sub:cs.sub, months:c.months,
              run(){
                const raw = window.V55Story && V55Story.resolveChoice
                  ? V55Story.resolveChoice(s, meta.eventId, idx, meta)
                  : { text:'', gains:[] };
                const res = (raw && typeof raw === 'object') ? raw : { text:String(raw || ''), gains:[] };
                const outcome = typeof cs.outcome === 'function' ? cs.outcome(s) : cs.outcome;
                return { text:outcome, gains:cleanGains(res.gains) };
              },
              next:null
            };
          });
          const text = typeof spec.text === 'function' ? spec.text(s) : spec.text;
          return { id:meta.id, title:spec.title, tag:spec.tag, text:cleanText(text), choices, storyEvent:meta.eventId, _replay:meta };
        }
        if(meta && meta.eventId === 'v7_plot_event' && window.V7Plot && typeof V7Plot.sceneFor === 'function'){
          let raw = null;
          try { raw = V7Plot.sceneFor(s, meta); } catch(_){ raw = null; }
          if(raw){
            const title = O.v7.cleanTitle(raw.title);
            const text = O.v7.cleanBody(raw.text);
            const choices = (raw.choices || []).map((c, idx) => ({
              label:O.v7.cleanChoice(c.label), sub:c.sub, months:c.months,
              run(){
                const res = c.run ? c.run(s, meta) : { text:'', gains:[] };
                const out = (res && typeof res === 'object') ? res : { text:String(res || ''), gains:[] };
                return Object.assign({}, out, { text:O.v7.cleanResult(out.text) });
              },
              next:null
            }));
            return Object.assign({}, raw, { title, text, choices, situationHtml:raw.situationHtml ? cleanHtml(raw.situationHtml) : raw.situationHtml });
          }
        }
        return orig.apply(this, arguments);
      };
    })) installed.push('V6Narrative.buildScene');
  }

  if(window.V7Plot && typeof V7Plot.mingtuHtml === 'function'){
    if(wrapOnce(V7Plot, 'mingtuHtml', function(orig){
      return function(){ return cleanHtml(orig.apply(this, arguments)); };
    })) installed.push('V7Plot.mingtuHtml');
  }
  if(window.V9Fate && typeof V9Fate.panelHtml === 'function'){
    if(wrapOnce(V9Fate, 'panelHtml', function(orig){
      return function(){ return cleanHtml(orig.apply(this, arguments)); };
    })) installed.push('V9Fate.panelHtml');
  }
  if(window.V9Hype && typeof V9Hype.panelHtml === 'function'){
    if(wrapOnce(V9Hype, 'panelHtml', function(orig){
      return function(){ return cleanHtml(orig.apply(this, arguments)); };
    })) installed.push('V9Hype.panelHtml');
  }
  if(window.V9Auction && typeof V9Auction.panelHtml === 'function'){
    if(wrapOnce(V9Auction, 'panelHtml', function(orig){
      return function(){ return cleanHtml(orig.apply(this, arguments)); };
    })) installed.push('V9Auction.panelHtml');
  }
  if(window.V9Sect && typeof V9Sect.panelHtml === 'function'){
    if(wrapOnce(V9Sect, 'panelHtml', function(orig){
      return function(){ return cleanHtml(orig.apply(this, arguments)); };
    })) installed.push('V9Sect.panelHtml');
  }
  if(window.V9Arena && typeof V9Arena.panelHtml === 'function'){
    if(wrapOnce(V9Arena, 'panelHtml', function(orig){
      return function(){ return cleanHtml(orig.apply(this, arguments)); };
    })) installed.push('V9Arena.panelHtml');
  }
  if(typeof window.toast === 'function'){
    if(wrapOnce(window, 'toast', function(orig){
      return function(msg){
        if(typeof msg === 'string') msg = cleanText(msg);
        return orig.apply(this, arguments);
      };
    })) installed.push('window.toast');
  }
  hooks.installed = installed;
  return installed;
};
})();
