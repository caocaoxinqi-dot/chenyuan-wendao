(function(){
'use strict';
const V3 = window.V3 = window.V3 || {};
const D = window.V34Destiny || V3.destiny;
if(!D) return;

const ECHO_KINDS = {
  evil_story:{ group:'evil', title:'茶肆醒木 · 前世魔名' },
  evil_sword:{ group:'evil', title:'见你道骨便拔剑' },
  evil_elder:{ group:'evil', title:'镇魔旧人的惊疑' },
  evil_auction:{ group:'evil', title:'鬼市惊现前世遗兵' },
  evil_stele:{ group:'evil', title:'镇魔碑前照影' },
  good_story:{ group:'good', title:'说书人讲的前朝义士' },
  good_clan:{ group:'good', title:'丹道世家的后人登门' },
  good_book:{ group:'good', title:'书肆里的前世丹经' },
  good_shrine:{ group:'good', title:'小村祠堂的长生牌位' },
  good_reborn:{ group:'good', title:'似曾相识的眼睛' },
  relic_sword:{ group:'relic', title:'旧物重逢 · 前世佩剑' },
  relic_jade:{ group:'relic', title:'旧物重逢 · 半块玉佩' },
  relic_tablet:{ group:'relic', title:'旧物重逢 · 山神庙题字' },
  relic_letter:{ group:'relic', title:'旧物重逢 · 泛黄的手札' }
};

function makePastEcho(kind, snap, id){
  snap = snap || {};
  const pName = snap.name || '无名客';
  const title = snap.title || '旧世游侠';
  const locName = snap.locName || '青溪城';
  const bookTitle = snap.bookTitle || '《青囊丹道手札》';
  const weapon = snap.weapon || '一柄旧青锋剑';
  const family = (snap.family || pName.slice(0,1) || '陈');
  const who = '「' + pName + '」（人称' + title + '）';
  let text = '', choices = [];
  const opt = (label, sub, out) => ({ label, sub, months:1, next:null, run(){
    return typeof out === 'function' ? out() : out;
  }});

  if(kind === 'evil_story'){
    text = '你走进城中最大的茶肆歇脚，二楼正坐着个拍醒木的说书先生。\n\n只听「啪」地一声脆响，满座茶客屏息凝神——那先生讲的竟是上一世你的故事：「话说当年那位魔头 ' + who + '，在 ' + locName + ' 掀起滔天血浪，剑下亡魂无数！最后正道十八宗联手，才将其镇压在那荒山之下……」\n\n邻桌的刀客狠狠啐了一口：「这等恶徒，转世投胎也该打进畜生道！」你端着茶盏的手停在半空，指节微微发白。';
    choices = [
      opt('丢锭银子给说书人：「先生，后来呢？可听说他为何入魔？」', '以旁观客之心 · 探听前世传闻', {text:'说书人收了银子，压低声音：「听老辈人讲，他起初也是为了护一城人才入了魔道，只是后来杀红了眼……唉，造化弄人呐。」\n\n你在满堂唾骂声中坐了很久。上一世的影子，原来在世人嘴里还有另一番模样。', gains:['善缘 +3','心魔 -3'], reward:{good:3}, extraHeart:-3}),
      opt('放下茶盏转身离去，不让旁人看清你的脸', '隐忍 · 记在心里', {text:'你压低头上的斗笠，悄无声声地融进人潮。那些传说追不上你的脚步，但你已经记住了「说书先生」这张嘴。', gains:['心境沉淀 · 修为微增'], extraQi:0.08}),
      opt('冷笑一声，在茶肆墙上题一句「是非由我定，不由史书写」', '狂傲 · 震慑茶肆', {text:'墨迹未干，满座哗然。有几道惊疑的目光落在你背影上，你看也未看，推门走进长街。', gains:['威势初显 · 魔道名望 +3'], rightHeart:3, runInner:()=>{ state.standing.demonic=(state.standing.demonic||0)+3; return 0; }})
    ];
  } else if(kind === 'evil_sword'){
    text = '街角酒旗下一阵香风掠过——你正与一位卖剑老翁攀谈，对面忽然传来一声清越的剑鸣！\n\n一名背着青铜古剑的年轻女冠死死盯着你的脸，脸色煞白，拔剑直指你的眉心，剑尖却抖得厉害：「这张脸……这副道骨的气机……师父临终前给我看过画像！你……你是三百年前被镇压的那个魔头！」\n\n四下行人惊恐散开。你这才想起，前世你的道基曾被刻入正道缉魔玉册，转世轮回，道骨的本源气息竟瞒不过这把开过光的古剑。';
    choices = [
      opt('两指夹住剑尖，平和地看着她：「前世因果已随那一剑断了，姑娘请回。」', '化解 · 以道心渡人', ()=>{ addQi(Math.round(qiMax()*0.2)); return {text:'你的指节稳稳夹住古剑，任她如何催动真元也纹丝不动。姑娘怔在原地，你轻轻一弹剑脊，柔声道：「回去告诉你师父，前世欠下的债，我会用这一世的方式还。」\n\n女冠收剑入鞘，深深看了你一眼，转身御剑而去。', gains:['化解一场前世仇怨','修为 +20%'], extraHeart:-5}; }),
      opt('拔剑迎战！看看三百年后的正道剑修有多少长进', '交锋 · 一战立威', ()=>{ state.standing.demonic=(state.standing.demonic||0)+6; return {text:'长街剑气纵横三十丈，女冠连退十七步，虎口崩裂，终是被你一剑拍飞佩剑。她跌坐在青石板上，看你的眼神从仇恨变成了恐惧。\n\n「这个人……比传说中更像当年的魔头……」人群里有人颤声低语。', gains:['剑道磨砺 · 修为 +15%','前世凶名暗起'], extraQi:0.15}; }),
      opt('夺过古剑随手扔进河里，扬长而去', '霸道 · 不留后患', ()=>{ bagAdd('ore',2); return {text:'她眼睁睁看着师门传承古剑落入浊流，急得快哭出来。你捞都不捞，只淡淡道：「剑太利，容易伤到自己。」', gains:['古剑残材炼出玄铁 ×2'], bag:{ore:2}}; })
    ];
  } else if(kind === 'evil_elder'){
    text = locName + ' 的城门口忽然封道了。一位须发皆白的老者拄着盘龙拐杖，在八名带甲修士的簇拥下缓缓走来。\n\n他与你擦肩而过的刹那，脚步猛地一顿——那双浑浊的眼睛骤然瞪大，死死钉在你的侧脸上，拐杖重重一顿，声音沙哑得发颤：「像……太像了……你们，去查查这个人的来历！」\n\n你认得他。前世你正是被他和另外几位老家伙联手困在万剑诛魔阵里的。';
    choices = [
      opt('主动停下脚步，朝他行一个凡间晚辈礼：「老前辈，借过。」', '礼数周全 · 让他疑神疑鬼', {text:'老者死死盯了你半晌，忽然长出一口气，摆了摆手：「……罢了，是我老了，眼花看错了。年轻人，以后少往城外荒山走。」\n\n他走远了，你嘴角的笑意才慢慢敛去。这一世，还不是跟他们照面的时候。', gains:['避开猜忌 · 心魔 -2'], extraHeart:-2}),
      opt('故意朝他微微一笑，传音入密：「三百年不见，你的头发又白了。」', '惊心动魄 · 猫戏老鼠', {text:'老者瞳孔骤缩，如遭雷击般僵立在原地，脸色由白转青，一口鲜血涌到喉咙又被他硬生生咽了回去。你掸了掸衣袖，施施然走过城门。', gains:['心境畅快 · 修为 +10%'], extraQi:0.1, extraHeart:2})
    ];
  } else if(kind === 'evil_auction'){
    text = '黑市的地下拍卖场里，灯光昏红。台上红布揭开，呈上来的竟是一柄缠绕着暗红锈迹的长刀——刀柄末端那道你亲手刻下的痕迹，你死也不会认错！\n\n那是你前世被镇压时掉落在荒谷的本命兵器。\n\n主持拍卖的蒙面人敲着木槌：「三百年前大魔头的遗物，刀里还封着一缕上古煞气。底价八百灵石，有敢接的吗？」满场修士纷纷后退，唯恐沾了魔头因果。';
    choices = [
      opt('举牌加价，把这柄失落的旧刀买回自己手里', '认主旧兵 · 得前世遗兵', ()=>{ const cost = Math.min(state.stones, 800); state.stones -= cost; bagAdd('ore', 6); vInc('essence', 10); return {text:'无人敢跟你竞价。你将旧刀握在掌心的刹那，暗红锈迹寸寸剥落，露出里面与你不分彼此的本源煞气——它认得你的神魂。\n\n你将刀熔入自身气血，前世刀道重新苏醒。', gains:['前世刀意归体 · 精元 +10','玄铁 ×6'], reward:{qiPct:0.2}}; }),
      opt('用一个小包裹换掉拍卖行的号牌，匿名拍下', '隐秘收藏 · 稳妥', ()=>{ const cost = Math.min(state.stones, 500); state.stones -= cost; vInc('insight', 8); return {text:'你把拍来的旧刀封进铅盒沉进自家院里的枯井，留待日后慢慢炼化其中煞气，并从中悟到了几分前世刀法。', gains:['法则感悟 +8']}; }),
      opt('起身拍拍屁股走人——前世之物，与我何干', '斩断执念 · 道心轻松', {text:'连看都懒得再看一眼。旧刀也好，魔头也罢，这一世你只想走自己的路。', gains:['心魔 -6'], extraHeart:-6})
    ];
  } else if(kind === 'evil_stele'){
    text = '城外官道旁的松林里，立着一块三丈高的青石「镇魔碑」。碑顶朱砂写的，正是你前世的名字；碑文密密麻麻刻着你前世所谓「十大罪状」——某年某月焚毁某宗、某年某月夺某人之宝。\n\n碑前香火不断，有背着锄头的村民路过，朝碑文吐口水咒骂；也有衣着华贵的宗门弟子到此拜碑，以示正道初心。\n\n你站在碑前，指尖拂过其中一个被刻错的地名——那处根本不是你的罪状，史书写错了。';
    choices = [
      opt('借着夜雨洗去碑上半个错字，再留下一道无人能懂的指印', '拨乱反正 · 孤傲', {text:'雨水冲刷青石，那一处颠倒黑白的记载被你的指力抹平。你转身走入雨中，从此这世间多了一桩「镇魔碑异变」的悬案。', gains:['道心 +10','心魔 -4'], reward:{daoHeart:10}, extraHeart:-4}),
      opt('对着碑石叩拜一次，祭奠那个曾经为守护而战却走岔路的自己', '自我和解 · 破除心魔', {text:'一拜之后，前世残留在你血脉里最后一丝怨戾之气烟消云散。前世就是前世，不必背着一座碑走完今生的路。', gains:['心魔 -18','悟性提升'], extraHeart:-18, runInner:()=>{ vInc('insight',6); return 0; }})
    ];
  } else if(kind === 'good_story'){
    text = '茶肆里的说书先生一拍醒木，满场喝彩：「各位看官！今日讲的是一百年前咱们这一域的大善人——' + who + ' 的传奇！」\n\n先生讲得眉飞色舞：他如何在瘟疫里散尽家财施药救人，如何在魔修屠城时独守城门三天三夜，临终前又把一身功法刻在石碑上赠予天下寒门修士！\n\n邻座一位白发老者抹着泪对你念叨：「那可是活菩萨转世的人物哟！我爹小时候就是吃了他施的粥才活下来的！」你捏着茶碗，听着别人嘴里的自己，耳根竟有些发热。';
    choices = [
      opt('微笑着听完这一折书，临走前替说书人添一盏茶钱', '春风化雨 · 善缘增长', {text:'你把几枚灵石压在茶盏底下，迎着夕阳走出茶肆。前世的善意像一粒种子，早在你自己都忘了的地方长成了大树，而今生走在这条树荫下的你，心里满是安宁。', gains:['善缘 +12','心魔 -8'], reward:{good:12}, extraHeart:-8}),
      opt('去先生说的「义士祠」走一走，看看百年后的人间模样', '循迹访旧 · 悟生死之道', {text:'义士祠里没有金碧辉煌，只有百姓自发供奉的五谷和清水。你在祠前站了一个下午，对「长生」二字有了新的领悟。', gains:['法则感悟 +8','寿元福泽微增'], lifeYearsNow:2, runInner:()=>{ vInc('insight',8); return 0; }})
    ];
  } else if(kind === 'good_clan'){
    text = '你刚在客栈住下，掌柜就亲自上楼敲门：「客官，楼下有位姓 ' + family + ' 的年轻丹师，非说与您有渊源，捧着祖传丹方求见。」\n\n下楼后，那少年一见你腰间挂着的一件寻常旧饰（或是你身上隐约的血脉气息），扑通一声就跪了下来，眼眶通红：\n「您……您跟我家祠堂画像上的师祖长得一模一样！我祖上是丹道世家，第一代祖师正是 ' + pName + '！祖师留下遗训，说后世若遇与他气息相似之人，全家当以祖宗之礼相待！」';
    choices = [
      opt('扶起少年，认下这份缘分，替他指点三招丹道火候', '传承再续 · 丹方与宝术精进', ()=>{ vInc('insight', 10); bagAdd('healPill', 3); bagAdd('qiPill', 3); return {text:'你随手画出一张丹方草图，点破了他们家族百年来一直未解的一处火候关隘。少年捧着纸手抖得厉害，连声道谢。临别时，硬把家族秘藏的丹药塞了你一包袱。', gains:['回春丹 ×3','聚气散 ×3','法则感悟 +10']}; }),
      opt('只与他结个忘年交，不传身份，只赠一笔开启家族丹铺的银钱', '财法兼施 · 结善缘', ()=>{ state.stones=Math.max(0,(state.stones||0)-150); state.karma.good=(state.karma.good||0)+15; return {text:'少年不要施舍，你便折算成一笔入股银钱，入了他新开的丹铺一成股。日后你在各地城镇买药，都比别人便宜两分。', gains:['善缘 +15','丹道世家交好'], reward:{good:15}}; })
    ];
  } else if(kind === 'good_book'){
    text = '书肆最显眼的架子上，摆着一册装订古朴的线装书——' + bookTitle + '。作者落款赫然是你前世用过的名号「' + pName + '」！\n\n几个十五六岁的小丹童正凑在书架边，一边翻页一边争论：「这方子里为什么朱砂要后下？老师让我们背了三年，可怎么配药力都不对！」\n\n你拿过来随手翻了翻——那一页明明有半句口诀，刊印时被书商漏掉了。';
    choices = [
      opt('蹲下来给这几个小丹童亲手改一版批注本', '授人以渔 · 丹道薪火', ()=>{ bagAdd('herb',8); vInc('insight',9); return {text:'半个时辰后，小丹童们拿着你改过的丹方跑去药铺抓药，当晚上就熬出了一锅药效翻倍的丹液。他们追出门时，只看见你提着一盏灯笼远去的背影。', gains:['青灵草 ×8','法则感悟 +9']}; }),
      opt('把这本书连买十册，送给本地刚开的善堂药庐', '布施良方 · 福泽一方', ()=>{ state.stones=Math.max(0,(state.stones||0)-100); state.karma.good=(state.karma.good||0)+14; return {text:'十册丹书送进药庐那天，老郎中摩挲着封面，对着你的背影连连作揖。前世的心血，这一世继续救人。', gains:['善缘 +14'], reward:{good:14}}; })
    ];
  } else if(kind === 'good_shrine'){
    text = '误入群山间的一座小村落时，天已擦黑。村长见你通身气派像是过路的仙人，连忙把你请进村里祠堂吃茶。\n\n祠堂正中央除了村祖牌位，竟还供着一块小小的楠木长生牌，上书：「恩公 ' + pName + ' 之位」。\n\n村长擦着牌位说：「百年前咱们村闹饥荒，是这位路过的大人留下半袋仙米救了全村。如今村里老人去世前，还嘱咐儿孙要给恩公留一盏灯呢。」';
    choices = [
      opt('接过那碗热腾腾的粗茶，替村民们治好田里的虫害', '回报旧恩 · 山村温情', {text:'你往田里撒了一把灵光，翌日虫害尽除。全村老小非要留你吃顿杀猪饭，那晚你喝的是糙米酿的浊酒，却比仙酿还醉人。', gains:['心魔 -10','善缘 +12'], reward:{good:12}, extraHeart:-10}),
      opt('在祠堂梁上悄悄藏下一袋疗疾草药再离开', '不留姓名 · 暗中济世', {text:'你悄悄来、悄悄走。第二日村长在祠堂梁上发现药包时，全村的鞭炮声传到了三十里外的山道上。', gains:['心魔 -6','善缘 +8'], reward:{good:8}, extraHeart:-6})
    ];
  } else if(kind === 'good_reborn'){
    text = '巷口桥边，一个扎着双丫髻的小丫头抱着一束野花跌撞着跑过来，正好撞在你的腿边。\n\n她仰起脸看你，小嘴微张，手里那束野花掉在了青石板上。过了好一会儿，她忽然甜甜地喊了一声：「先生，我们是不是在哪里见过？你笑起来，跟我梦里一个总给我糖吃的大哥哥一模一样……」\n\n你算了一算年月——当年那个拉着你衣角不肯放的孩子，前世若还活着，如今也该是百岁老人了。';
    choices = [
      opt('蹲下替她捡起野花，把腰间一颗灵果送给她', '善待善缘 · 因果相续', ()=>{ bagAdd('blood', 1); state.karma.good=(state.karma.good||0)+10; return {text:'小丫头抱着灵果笑得眉眼弯弯，蹦蹦跳跳地跑了。大道三千，原来轮回尽头重逢时，不必互道姓名，也是一个温柔的好结局。', gains:['善缘 +10','赤血芝 ×1'], reward:{good:10}, bag:{blood:1}}; }),
      opt('摸摸她的头，轻声祝她这一生平安喜乐', '温柔祝福 · 道心圆满', {text:'小女孩似懂非懂地点点头，把最漂亮的一朵小黄花插在了你的衣襟上。', gains:['心魔 -10'], extraHeart:-10})
    ];
  } else if(kind === 'relic_sword'){
    text = '鬼市最深处，一个裹着破斗篷的摊主拦住你，神秘兮兮地从怀里摸出一个油布包：「客官，我看你是有缘人。这东西我压了十年不敢出手，今天便宜给你。」\n\n油布一打开，你瞳孔微缩——' + weapon + '！\n\n剑鞘上的云纹已经磨损，但剑柄末端那道极细的划痕，分明是你前世某个雪夜练剑时，不小心磕在石阶上留下的！';
    choices = [
      opt('用灵石把剑赎回来，重新温养这柄陪伴过自己的老朋友', '故剑情深 · 宝术精元与修为', ()=>{ const c=Math.min(state.stones||0, 260); state.stones-=c; vInc('essence', 14); addQi(Math.round(qiMax()*0.25)); return {text:'旧剑归主的那一晚，剑身发出一声低低的龙吟，像是在委屈地诉说分开后的岁月。你将剑中的残存剑意尽数吸收，剑道造诣更上一层。', gains:['宝术精元 +14','修为 +25%']}; }),
      opt('把剑留在身边作为警醒，不去动里面的残魂', '戒骄戒躁 · 清心', {text:'你把旧剑挂在了书房墙上，每日抬头看见，便想起前世走过的路、犯过的错。', gains:['心魔 -8'], extraHeart:-8})
    ];
  } else if(kind === 'relic_jade'){
    text = '典当行的老朝奉眯眼看了你半天，忽然从柜台底下摸出半块残缺的玉佩：「公子身上有一股贵气，可认得此物？这是多年前一位奇人当在我们这里的死当。他说总有一天，会有一个眼睛很像他的人来取。」\n\n那半块玉佩上的云雷纹，正是你前世家族或故交信物的另一半！你伸手将玉佩拿在手里，断口处的纹路与自己的掌温竟隐隐相合。';
    choices = [
      opt('付清当年当银，赎回首块玉佩（灵石 120）', '赎回信物 · 获取尘封印记', ()=>{ const c=Math.min(state.stones||0,120); state.stones-=c; vInc('insight', 10); return {text:'玉佩入手微凉，里面封存的一缕神念轻轻触了你一下便消散了——那是前世留给今生自己的一句提醒。', gains:['法则感悟 +10']}; }),
      opt('取出笔墨在当票背面画下玉佩拓印，留给研究古玉的收藏商', '卖个信息 · 赚灵石', ()=>{ earnStones(220); return {text:'你转手把这条古玉线索卖给了城中古董商，净赚一笔灵石。', gains:['灵石 +220']}; })
    ];
  } else if(kind === 'relic_tablet'){
    text = '山神庙扩建翻新，工匠从地基下挖出一方青石碑。庙祝连忙把你这位气度不凡的贵客请去看碑：「仙长您给掌掌眼，这上面写的是什么？」\n\n碑文笔走龙蛇，气象万千——那分明是你前世的手笔！当年你在此地避雨，酒酣耳热时题下的「天地生吾辈，岂为蓬蒿人」十个字，被当地人郑重刻在了碑上。';
    choices = [
      opt('出资 80 灵石给庙祝，替这方碑修一座碑亭', '护持墨宝 · 善缘增长', ()=>{ state.stones=Math.max(0,(state.stones||0)-80); state.karma.good=(state.karma.good||0)+10; const v=vInc('insight',8); return {text:'石碑被郑重供进碑亭，庙祝给你在功德簿第一页添了一笔。重读自己百年前写下的狂句，你会心一笑。', gains:['法则感悟 +8','善缘 +10'], reward:{good:10}}; }),
      opt('默默用手抚过那十个字，在碑前站到天黑', '与前世对话 · 心境提升', {text:'字迹与记忆重叠的刹那，你对人生起落的感悟又深了一层。', gains:['心魔 -12'], extraHeart:-12})
    ];
  } else {
    text = '一位衣着朴素的陌生中年人敲开你的门，手里捧着一封泛黄的信笺：「先祖临终前交代，若后世有仙长来到此地并问起旧事，便将此信转交。信上的收信人姓名虽被墨迹糊了，但我看着仙长，就觉得这信该归您。」\n\n你展开信纸，纸上的字迹力透纸背，一笔一画全是你前世留给某位挚友的托付与账目！';
    choices = [
      opt('照信中所托，替前世把这份未了的心意送到故人后人手里', '了却宿愿 · 因果圆满', {text:'你跑了一趟远路，把信物和灵石送到故人后人的宅院里。那一刻，你眉心一热，前世缠绕的最后一丝亏欠感彻底消散了。', gains:['心魔 -15','法则感悟 +12'], extraHeart:-15, runInner:()=>{ vInc('insight',12); return 0; }}),
      opt('将信物里的灵石支取一部分留作盘缠，其余封还给送信人', '坦荡处之 · 灵石与善缘两得', ()=>{ earnStones(180); return {text:'你只取了区区路费，余下的连同族谱抄本一起交还给对方。送信人千恩万谢，直说遇到了活神仙。', gains:['灵石 +180','善缘 +5'], reward:{good:5}}; })
    ];
  }
  for(const c of choices){
    if(c.runInner){
      const baseFn = c.run;
      c.run = () => { const r = baseFn(); c.runInner(); return r; };
      delete c.runInner;
    }
  }
  return {
    id, title: ECHO_KINDS[kind] ? ECHO_KINDS[kind].title : '前世回响',
    tag: '前世回响', pastEcho: true, text, choices
  };
}
function vInc(key, n){
  if(window.V34Systems && window.V34Systems.ensureV34){
    const v = window.V34Systems.ensureV34(state);
    v[key] = (v[key] || 0) + n;
  } else {
    state.v34 = state.v34 || {}; state.v34[key] = (state.v34[key] || 0) + n;
  }
  return 0;
}

function wrapChoicesReplay(sc, meta){
  sc._replay = meta;
  return sc;
}

D.registerSceneFactory('pastEcho', meta => {
  const sc = makePastEcho(meta.echoKind || meta.pastKind || 'relic_jade', meta.lifeSnap || {}, meta.id);
  return wrapChoicesReplay(sc, meta);
});

function maybePastEcho(st){
  st = st || state;
  if(!st || !st.mingTu || !st.mingTu.freeMode) return null;
  const p = st.v5plus;
  const lives = (p && p.meta && Array.isArray(p.meta.pastLives)) ? p.meta.pastLives : [];
  if(!lives.length) return null;
  const m = D.ensureMingTu(st);
  m.pastEchoCount = m.pastEchoCount || 0;
  m.usedPastEchoKinds = Array.isArray(m.usedPastEchoKinds) ? m.usedPastEchoKinds : [];
  if(m.pastEchoCount >= 12) return null;
  const folds = (m.book || []).length;
  if(folds < m.pastEchoCount * 2) return null;

  const hasEvil = lives.some(l => l.moral === 'evil' || l.suppressed);
  const hasGood = lives.some(l => l.moral === 'good' || (l.alchemy || 0) >= 5);
  let kindsPool = Object.keys(ECHO_KINDS);
  if(hasEvil && hasGood){
    // 轮换阵营，使恶世与丹道/善行前世的痕迹交错出现
    const preferEvil = (m.pastEchoCount % 2 === 0);
    kindsPool = Object.keys(ECHO_KINDS).filter(k => {
      const g = ECHO_KINDS[k].group;
      return preferEvil ? (g === 'evil' || g === 'relic') : (g === 'good' || g === 'relic');
    });
  } else if(hasEvil){
    kindsPool = Object.keys(ECHO_KINDS).filter(k => ECHO_KINDS[k].group !== 'good');
  } else if(hasGood){
    kindsPool = Object.keys(ECHO_KINDS).filter(k => ECHO_KINDS[k].group !== 'evil');
  }
  let avail = kindsPool.filter(k => !m.usedPastEchoKinds.includes(k));
  if(!avail.length){
    m.usedPastEchoKinds = [];
    avail = kindsPool.slice();
  }
  const kind = avail[0];
  // 轮换选用前世档案：优先选最匹配该 kind 的近期前世，让多世痕迹都能被提及
  let snap = lives[m.pastEchoCount % lives.length];
  const grp = ECHO_KINDS[kind].group;
  const match = lives.filter(l => grp === 'evil' ? (l.moral === 'evil' || l.suppressed) : grp === 'good' ? (l.moral === 'good' || (l.alchemy||0) >= 5) : true);
  if(match.length) snap = match[Math.floor(m.pastEchoCount / Math.max(1, avail.length + 1)) % match.length] || match[0];

  m.pastEchoCount++;
  m.usedPastEchoKinds.push(kind);
  const id = 'gen_pe_' + kind + '_' + (st.worldMonths || 1) + '_' + m.pastEchoCount + '_' + Math.floor(Math.random() * 100000);
  const meta = {kind:'pastEcho', echoKind:kind, kindOfEcho:kind, pastKind:kind, id, lifeSnap:{name:snap.name, title:snap.title, locName:snap.locName, bookTitle:snap.bookTitle, weapon:snap.weapon, family:snap.family}};
  // 注意 _replay.kind 必须用于工厂查找；kind 字段保留为 'pastEcho'，模板类型存 echoType
  const echoKind = kind;
  const replayMeta = {kind:'pastEcho', echoKind, id, lifeSnap:meta.lifeSnap};
  const sc = makePastEcho(echoKind, replayMeta.lifeSnap, id);
  sc._replay = replayMeta;
  D.registerSceneFactory('pastEcho', mm => {
    const s2 = makePastEcho(mm.echoKind || mm.pastKind || mm.kindType || 'relic_jade', mm.lifeSnap || {}, mm.id);
    s2._replay = mm;
    return s2;
  });
  D.materializeGeneralScene(sc);
  return id;
}

/* ==================== 晚入局（30 / 50 岁） ==================== */
function applyLateStart(st, age){
  st = st || state;
  age = Number(age) === 50 ? 50 : 30;
  st.ageMonths = age * 12;
  st.unlock40 = {};
  const late = age === 50
    ? ['explore','travel','market','people','identity','bounty','rep','sect','abode','alchemy','ming']
    : ['explore','travel','market','people','identity','bounty','customCraft'];
  late.forEach(id => { st.unlock40[id] = {at:st.worldMonths||1, age, via:'半生江湖历练结下的缘分'}; });
  if(window.V55Story){
    window.V55Story.unlockTab(st,'cult','半生里早已学会吐纳');
    window.V55Story.unlockTab(st,'bag','半生行囊里留着旧物');
    window.V55Story.unlockTab(st,'renjian','半生江湖结下的人间因缘');
  }
  const m = D.ensureMingTu(st);
  m.freeMode = true; m.introSeen = true; m.lateStart = true; m.introId = null;
  st.immortalLife = false;
  const v = window.V34Systems ? window.V34Systems.ensureV34(st) : (st.v34 || {insight:0});
  if(age === 30){
    st.realm = 0; st.layer = 5;
    st.stones = (st.stones || 0) + 300;
    if(!Array.isArray(st.techniques)) st.techniques = ['qingmu'];
    if(!st.techniques.includes('qingmu')) st.techniques.push('qingmu');
    if(!st.techniques.includes('taixu')) st.techniques.push('taixu');
    st.technique = 'taixu';
    st.techLevels = st.techLevels || {}; st.techLevels.taixu = Math.max(2, st.techLevels.taixu || 2);
    v.insight = (v.insight || 0) + 10;
  } else {
    st.realm = 1; st.layer = 2;
    st.stones = (st.stones || 0) + 900;
    if(!Array.isArray(st.techniques)) st.techniques = ['qingmu'];
    if(!st.techniques.includes('taixu')) st.techniques.push('taixu');
    st.technique = 'taixu';
    v.insight = (v.insight || 0) + 20;
    if(typeof addEquipDrop === 'function'){
      try { addEquipDrop('sword2', 'spirit'); } catch(_){}
    }
  }
  try { if(window.V34Systems) window.V34Systems.ensureV34(st); } catch(_){}

  const lin = D.ensureStoryNpc('lin', {bio:'青竹山下来的女剑修，数年前与你在青石城萍水相逢，一路共过几次患难，已是能托付后背的老友。'});
  lin.favor = 48; lin.compat = Math.max(lin.compat || 55, 62);
  if(!lin.bio.some(b => /十余年|多年/.test(b))) lin.bio.push('十年前的灯会上，你与她因一柄被地痞争抢的长剑不打不相识。这些年来虽未时时相见，每逢年关她总会托人捎来一罐青竹山的新茶。');

  st.npcs = st.npcs || [];
  let rival = st.npcs.find(n => n.id === 'npc_late_rival');
  if(!rival){
    rival = {
      id:'npc_late_rival', name:'厉寒山', storyKey:null, gender:'男', personality:'阴鸷执拗',
      ageMonths:(age + 2) * 12, lifespan:180, layer:age === 30 ? 6 : 3, realmIdx:age === 30 ? 0 : 1,
      faction:'wanderer', favor:-55, grudgesPlayer:true, alive:true, status:'活跃', met:true,
      location:st.currentLoc || 'qingshi',
      bio:['十年前在落霞岭，你与厉寒山为争夺一株百年赤血芝大打出手。你夺了灵药，他被打落山崖断了左臂，从此发誓此生与你不死不休。'],
      likes:[], grudges:[], bonds:[], memories:[{month:st.worldMonths || 1, text:'落霞岭结怨，十年不死不休'}]
    };
    st.npcs.push(rival);
  }
  st.npcsMet = st.npcsMet || {}; st.npcsMet[rival.id] = st.worldMonths || 1;
  st.flags = st.flags || {}; st.flags.lateEnmity = '厉寒山';

  const id = 'late_start_' + age;
  const text = age === 30
    ? '30 岁。\n\n你不是初出茅庐的愣头青了。十四年的江湖行走，把当年那个连灵石都数不明白的少年磨成了如今的样子——你主修《太虚引气诀》，炼气五层的修为在散修里不算顶尖，却足够在这世道里稳稳站住脚；怀里揣着三百来块攒下的灵石，腰间挂着一柄用惯了的旧剑。\n\n这十多年，也不是没有故事。\n\n你在青竹山下救过林晚照一回，从此那个冷冰冰的女剑修每年冬天都会给你捎来新茶；十年前你在落霞岭夺了厉寒山的赤血芝，他断了一臂，放话此生必要杀你雪耻——上个月，他的眼线已经在城门口打听过你的行踪。\n\n人生已走过小半，往后的路往哪儿走，你比谁都清楚该自己拿主意。'
    : '50 岁。\n\n鬓角已经有了第一根白发，眼神却比二十岁时更深沉。三十四年的风风雨雨，你在生死边缘走过不下十遭，终是筑下了道基，踏入了筑基二层，灵石攒下了近九百枚，腰间佩剑也换成了温润有灵的法器。\n\n江湖上提起你的名号，有人竖大拇指，也有人咬牙。林晚照与你相识快二十年了，前几天刚托人送来一封信，说想和你去城南喝一碗热黄酒；而厉寒山——那个被你断送了一条手臂的疯子——如今已是炼气三层的老怪物，前两天有人看见他在黑市买了一柄淬毒的匕首。\n\n寿元于筑基修士而言尚有两百余载，可你比谁都明白，凡人的大限从来都不只是写在命盘上的数字。';

  const sc = {
    id, title:'晚入局 · ' + age + ' 岁的江湖', tag:'半生前史 · 自由入世',
    text, next:null, lateStart:true,
    choices:[
      {label:'带上剑先去厉寒山落脚的地界，探一探那段十年旧怨', sub:'旧仇寻踪 · 得线索与灵石', months:2, next:null,
        run(){ v.stonesBonus=0; st.stones=(st.stones||0)+80; rival.favor=Math.min(100,(rival.favor||0)+5); return {text:'你在城南的破赌场里找到了厉寒山的手下。话没说三句便动了手，你三两招放翻两条大汉，从他们嘴里问出了厉寒山藏在城西废窑的消息，还搜出了八十块灵石。\n\n废窑那边的人似乎早有防备——这笔旧账，迟早要当面算。', gains:['灵石 +80','查明厉寒山下落']}; }},
      {label:'备一壶好酒和一份点心，去赴林晚照的那顿酒', sub:'旧友把酒 · 好感与江湖近况', months:1, next:null,
        run(){ lin.favor=Math.min(100,(lin.favor||0)+12); v.insight=(v.insight||0)+4; return {text:'林晚照还是不太爱笑，可接过你递去的桂花酿时，眼尾分明弯了一下。\n\n她跟你说了这些年江湖上的变化：哪家剑宗又出了个绝世天才、城外古秘境何时开启、还有今年源石坊里切出了几块天价神源。酒过三巡，她轻声说：“你这人变了不少，比当年沉稳多了。”', gains:['林晚照好感 +12','法则感悟 +4']}; }},
      {label:'先把江湖恩怨放一放，回屋闭门打磨修为', sub:'静心闭关 · 修为精进、心魔平息', months:3, next:null,
        run(){ addQi(Math.round(qiMax()*0.55)); st.heartDemon=Math.max(0,(st.heartDemon||0)-6); return {text:'你将门外诸事一概推掉，静心吐纳了三个月。旧功法的每一处关隘都在你心间过了一遍，筑基/炼气的根基愈发扎实。', gains:['修为 +55%','心魔 -6']}; }}
    ],
    _replay:{kind:'lateStart', id, age}
  };
  D.registerSceneFactory('lateStart', meta => {
    // 重建时不覆盖外部已设 active，直接返回同 id 场景对象
    return buildLateStartOnlyScene(meta.age, meta.id);
  });
  D.materializeGeneralScene(sc);
  st.mingTu.active = id;
  st.mingTu.lastResult = null;
  st.mingTu.queue = [];
  return {ok:true, id, age};
}
function buildLateStartOnlyScene(age, id){
  age = Number(age) === 50 ? 50 : 30;
  id = id || ('late_start_' + age);
  return {
    id, title:'晚入局 · ' + age + ' 岁的江湖', tag:'半生前史 · 自由入世',
    text:age + ' 岁的江湖，早已不是你初来时模样。前史已刻在骨血里，往后的路仍由你一步步走出来。',
    choices:[
      {label:'去城里走走，看看今日的行情与机缘', sub:'自由探索 · 灵石入账', months:1, next:null,
        run(){ earnStones(60); return {text:'长街热闹如常，你凭着半生眼力挑到两件便宜的好药材，转手赚了些灵石。', gains:['灵石 +60']}; }},
      {label:'寻静室吐纳半日，稳固修为', sub:'修行 · 修为提升', months:2, next:null,
        run(){ addQi(Math.round(qiMax()*0.4)); return {text:'真元在经脉里转了几个周天，修为稳步增长。', gains:['修为提升']}; }}
    ],
    _replay:{kind:'lateStart', id, age}
  };
}

/* ==================== 「陪他走完这一生」5 段专属小折 ==================== */
const FAREWELL_STEPS = [
  {title:'陪他走完这一生 · 故地重游', tag:'送终小折 · 一',
   text:n=>'你推开院门时，' + n.name + ' 正坐在竹椅上晒太阳。你蹲下身替他拢了拢膝上的薄毯，说：「前日我梦见咱们头一回见面的地方了。我带你去看看吧。」\n\n老人家愣了很久，眼里慢慢亮起一点久违的光，像个孩子一样连声说好。他这一生走过许多路，最后最想再走一遍的，还是最早遇见你、或者最早看见这个世界的那个地方。',
   choices:n=>[
     {label:'替他雇一辆最稳当的青篷马车，铺上厚软褥子慢慢走', sub:'舒适稳妥 · 沿途陪他看风景', months:2, subDetail:'雇车慢行', run:()=>({text:'马车走得不快。你们穿过熟悉的官道与小镇，他给路人让道时还念叨着当年的规矩。每到一处有记忆的地方，他都会指着窗外讲一小段往事，声音不大，但你都听清了。', gains:['旅途温馨 · 心魔 -4'], extraHeart:-4})},
     {label:'不坐车，陪他一步一步慢慢走，累了就在茶棚歇脚', sub:'并肩慢行 · 说尽当年事', months:2, subDetail:'并肩步行', run:()=>({text:'你们走得很慢，一天只走十几里。茶棚的老茶壶、田埂上的野花、傍晚归巢的乌鸦——他把看到的一切都指给你看，仿佛要把这世界最后仔仔细细看一遍。', gains:['道心 +5','心魔 -5'], extraHeart:-5, reward:{daoHeart:5}})}
   ]},
  {title:'陪他走完这一生 · 一件亲手做的旧礼', tag:'送终小折 · 二',
   text:n=>'回程的第二天，' + n.name + ' 把你叫到跟前，从枕头底下摸出一个磨得发亮的小木盒。\n\n里面是他这些年零零碎碎攒下舍不得用的东西：一小截红绳、几颗没送出去的话梅核、一张泛黄当票——上面密密麻麻写着当年你们一起经历过的小事。\n「也没啥好东西给你了，」他笑得有些不好意思，「就想着再给你做点什么。」',
   choices:n=>[
     {label:'拉着他一起做一把木簪/木剑，就刻你们两个人的名字', sub:'共同刻字 · 留作信物', months:2, subDetail:'共同刻下的木簪', run:()=>({text:'他的手已经不太稳了，刻刀好几次都握不住，你就握着他的手，一老一少两双手一起往下刻。木屑落了一桌子，最后刻出来的两个字歪歪扭扭，却被你们两个人对着笑了半天。', gains:['专属回忆加深','心魔 -4'], extraHeart:-4})},
     {label:'帮他泡一壶年轻时常喝的老茶，听他把木盒里的旧物一件件讲完', sub:'一件一物 · 皆是过往', months:2, subDetail:'老茶与旧物故事', run:()=>({text:'他拿着那截红绳说，那是你们某次去灯桥时买的；又拿起当票说，那年他病了你把唯一的盘缠都当了给他买药……他讲完一件就停一停，像是在心里把每一件小事再活一遍。', gains:['心魔 -5','善缘 +3'], extraHeart:-5, reward:{good:3}})}
   ]},
  {title:'陪他走完这一生 · 故友茶叙', tag:'送终小折 · 三',
   text:n=>'你们商量着，在他还能起坐的日子里，把还能见着面的老朋友都请到院子里来热闹一回。\n\n那天院里支起一张大圆桌，来了些白发苍苍的老面孔，也有人没能来——只托人捎来一封信、一双布鞋。桌上没有山珍海味，只有家常的热菜热汤，热气腾腾地往上冒。',
   choices:n=>[
     {label:'给没到场的故人位子上也摆一双碗筷，敬所有先走了一步的老友', sub:'举杯怀远 · 坦然面对离别', months:2, subDetail:'多摆的那副碗筷', run:()=>({text:n.name + ' 颤巍巍地端起酒杯，朝着空位子敬了一下，轻声说了句：「老哥几个，我先来陪你们了，你们慢点走，别催我。」\n\n满桌人眼圈都红了，却又一起笑了起来。'})},
     {label:'让儿孙小辈们都坐下，听他讲讲小时候那些犯傻的趣事', sub:'儿孙绕膝 · 笑声满堂', months:2, subDetail:'满屋子的笑声', run:()=>({text:'他最爱听小辈们笑。讲到兴起处，他拍着桌子直乐，仿佛一下子年轻了五十岁。小孙子缠着他再讲一遍，他也不嫌烦，讲得眉飞色舞。那一刻你觉得，这样的一生，真好。'})}
   ]},
  {title:'陪他走完这一生 · 未说完的遗憾', tag:'送终小折 · 四',
   text:n=>'热闹散去后的夜里，' + n.name + ' 拉着你的手，久久没有松开。\n\n「还有一件事，藏在我心里大半辈子了。」他的声音很轻，有些发颤。\n\n原来，在他心里一直有一个没来得及道别的人、一个当年没来得及兑现的承诺，或者一句当年没说出口的「对不起」。他怕到了那边，连解释的机会都没有。',
   choices:n=>[
     {label:'二话不说，立刻替他跑这一趟腿，把信物与话带到', sub:'千里践诺 · 了却生前憾', months:1, subDetail:'替他跑完的最后一趟腿', run:()=>{ state.stones=Math.max(0,(state.stones||0)-30); return {text:'你连夜动身，赶在天亮前把话和东西带到了那人面前。对方沉默良久，托你带回一句口信：「让他安心去吧，我从未怪过他。」\n\n你回到床边复述这句话时，他紧绷了一辈子的肩膀终于松了下来。'}; }},
     {label:'搬把椅子坐在床边：「不用跑远路，你把想说的话原原本本告诉我，我替你先收着。」', sub:'静静倾听 · 把遗憾放在光里', months:1, subDetail:'那一夜的长谈', run:()=>({text:'他说了很久很久，说到后来声音低得像耳语。你没有打断他，也没有评判谁对谁错，只是握着他的手听着。\n\n天快亮时，他叹了口气：「说出来，就不堵得慌了。」'})}
   ]},
  {title:'陪他走完这一生 · 最后三日的灯', tag:'送终小折 · 终',
   text:n=>'第三天傍晚，窗外的天格外干净，晚霞烧得像要滴下来。\n\n' + n.name + ' 今天的精神反而好了些，让把窗户打开，他想看一会儿外头的天。屋里只点了一盏灯，火苗稳稳的。你知道，分别就在今晚了。他没有哭，只是看着你，像是在看你脸上的每一道纹路。',
   choices:n=>[
     {label:'点亮那盏初识时的灯，给他念一段你们这一生里最平常的一天', sub:'灯火长明 · 温柔送别', months:1, subDetail:'灯下念完了那封旧信', run:()=>{ const res = completeCompanionFarewell(n); return {text:res.text, gains:res.gains, lifeYearsNow:0, good:20}; }},
     {label:'替他拢好被角，握着他的手守到天明：「别怕，我在呢。」', sub:'相守至终 · 安然入眠', months:1, subDetail:'握着的手直到天亮才凉', run:()=>{ const res = completeCompanionFarewell(n); return {text:res.text, gains:res.gains, lifeYearsNow:0, good:20}; }},
     {label:'笑着对他挥挥手：「这辈子辛苦啦，下辈子咱们还做故人。」', sub:'笑谈来生 · 洒脱作别', months:1, subDetail:'「下辈子还做故人」', run:()=>{ const res = completeCompanionFarewell(n); return {text:res.text, gains:res.gains, lifeYearsNow:0, good:20}; }}
   ]}
];

function startCompanionFarewell(npcId){
  if(!state || !state.created) return {ok:false, text:'请先踏入人生'};
  const n = V3.getNpc(npcId) || (state.npcs || []).find(x => x.id === npcId);
  if(!n || !n.alive) return {ok:false, text:'这位故人已不在人世'};
  const p = (state.v5plus || (state.v5plus = {}));
  p.npc = p.npc || {farewells:{}, extended:{}, inherited:{}, deaths:[], betrayals:[]};
  p.npc.farewellJourney = p.npc.farewellJourney || null;
  if(p.npc.farewellJourney && p.npc.farewellJourney.npcId !== n.id) return {ok:false, text:'你正陪伴另一位故人走完最后一程'};
  if(n.immortalBlessed && n.blessAddedYears >= 0 && !n.companionStarted){
    n.lifespan = Math.min(n.lifespan || 150, Math.max(n.ageMonths/12 + 0.5, 100));
  }
  const journey = {npcId:n.id, step:0, total:5, memories:[], startedAt:stMonth()};
  p.npc.farewellJourney = journey;
  n.companionStarted = true;

  const m = D.ensureMingTu(state);
  m.freeMode = true;
  const ids = [];
  const scenes = [];
  for(let i=0;i<5;i++){
    const id = 'gen_fw_' + n.id + '_' + i;
    const def = FAREWELL_STEPS[i];
    const nextId = i < 4 ? ('gen_fw_' + n.id + '_' + (i+1)) : null;
    const chs = def.choices(n).map((c, ci) => ({
      label:c.label, sub:c.sub, months:c.months, next:nextId,
      run(){
        try { n.ageMonths = Math.min(n.ageMonths || 0, Math.floor((n.lifespan || 120)*12) - 2); } catch(_){}
        const jj = (state.v5plus && state.v5plus.npc && state.v5plus.npc.farewellJourney) || journey;
        jj.memories.push(c.subDetail || c.sub || labelShort(c.label));
        jj.step = i + 1;
        const out = c.run();
        if(out && out.text && i < 4){
          out.text = out.text + '\n\n（' + n.name + ' 握住你的手，轻声说：「能走到今天，有你陪着，我知足了。」）';
        }
        return out;
      }
    }));
    const sc = {id, title:def.title, tag:def.tag, text:def.text(n), choices:chs, farewellStep:i, farewellNpc:n.id, _replay:{kind:'farewellCh', id, npcId:n.id, step:i, nextId}};
    D.registerSceneFactory('farewellCh', meta => {
      const npc = V3.getNpc(meta.npcId) || {id:meta.npcId, name:'故人'};
      const d2 = FAREWELL_STEPS[meta.step] || FAREWELL_STEPS[0];
      const nid = meta.nextId || null;
      return {
        id:meta.id, title:d2.title, tag:d2.tag, text: typeof d2.text === 'function' ? d2.text(npc) : String(d2.text),
        choices:d2.choices(npc).map(c => ({
          label:c.label, sub:c.sub, months:c.months, next:nid,
          run(){
            const jj = (state.v5plus && state.v5plus.npc && state.v5plus.npc.farewellJourney) || journey;
            jj.memories.push(c.subDetail || c.sub || labelShort(c.label));
            jj.step = meta.step + 1;
            const out = c.run();
            if(out && out.text && meta.step < 4) out.text = out.text + '\n\n（' + npc.name + ' 握着你的手，轻声说：「有你陪着，我知足了。」）';
            return out;
          }
        })),
        farewellStep:meta.step, _replay:meta
      };
    });
    scenes.push(sc);
  }
  for(const sc of scenes) D.materializeGeneralScene(sc);
  m.active = ids[0] || scenes[0].id;
  m.queue = [];
  m.lastResult = null;
  m._justNavigatedTo = m.active;
  if(state.mortalV4){
    try { closeModal(); } catch(_){}
    currentTab = 'mingtu';
    if(typeof window.__v4RestoreRender === 'function') window.__v4RestoreRender();
    renderGame();
  } else {
    currentTab = 'mingtu';
    try { closeModal(); renderGame(); } catch(_){}
  }
  try { saveState(); } catch(_){}
  return {ok:true, npcId:n.id, active:m.active, text:'你与' + n.name + ' 开始了最后一段相伴旅程（共 5 段专属小折）。'};
}
function labelShort(s){ return String(s || '').slice(0, 14); }
function stMonth(){ return state.worldMonths || 1; }

function completeCompanionFarewell(n){
  const p = ensurePBridge(state);
  const j = (p.npc && p.npc.farewellJourney) || {memories:[]};
  const memories = (j.memories || []).slice(0, 5);
  try { V3.markNpcDead(n.id, '在故人的陪伴与道别中安然寿终', true); } catch(_){ n.alive = false; n.status = '坐化'; }
  n.alive = false; n.status = '坐化';
  n.deathMonth = stMonth();
  n.immortalBlessed = false;
  p.npc.farewellJourney = null;
  p.npc.farewells = p.npc.farewells || {};
  p.npc.farewells[n.id] = stMonth();
  p.npc.companionFarewells = p.npc.companionFarewells || {};
  const detailText = '你们一起经历了：' + (memories.length ? memories.join('；') : '故地重游与灯下夜话') + '。';
  const memText = '最后这段日子，你没有去求仙药，也没有试图强行把TA留在人世间。' + detailText + '\n\n' + n.name + ' 离开的时候很安详。最后一刻，TA 是笑着的，手一直搭在你的手背上。你把那盏灯一直点到了天明。后来每到那个时节，你总会想起那晚的风，和那杯凉透了的茶。';
  p.npc.companionFarewells[n.id] = {name:n.name, steps:5, at:stMonth(), choices:memories, text:memText};
  p.npc.relics = p.npc.relics || {};
  p.npc.relics[n.id] = {id:'relic_companion_' + n.id, name:'同心手札 · ' + n.name, desc:'你们在最后一段相伴岁月里共同写下的手札。扉页是TA的字迹，最后一页是你的。翻开它时，仍能闻到那晚的灯油香。', stones:380, bag:{jade:4, blood:2}, ins:8, life:8, good:20, atk:12, hp:60, companion:true};
  state.karma = state.karma || {good:0};
  state.karma.good = (state.karma.good||0) + 20;
  state.heartDemon = Math.max(0, (state.heartDemon||0) - 15);
  if(window.V34Systems){
    const v = window.V34Systems.ensureV34(state);
    v.insight = (v.insight||0) + 4;
  }
  D.pushBookEntry(state, {type:'farewell', title:'灯下送别 · ' + n.name, choice:'顺其自然，陪TA走完这一生', text:memText, summary:'陪故人走完最后一程，收获独一无二的同心手札'});
  return {
    text: n.name + ' 在你的陪伴下安静闭上了眼睛。\n\n' + memText + '\n\n你收下TA留给你的唯一遗物——【同心手札】（可在「行囊」或「红尘人际 · 遗物」中传承，比普通遗物珍贵得多）。',
    gains:['获得独一无二遗物：同心手札','善缘 +20','心魔 -15','法则感悟 +4','命途评分大幅加分']
  };
}
function ensurePBridge(s){
  const p = s.v5plus || (s.v5plus = {});
  p.npc = p.npc || {farewells:{}, extended:{}, inherited:{}, deaths:[], betrayals:[], relics:{}};
  p.npc.farewells = p.npc.farewells || {};
  p.npc.relics = p.npc.relics || {};
  return p;
}

window.V53World = { ECHO_KINDS, makePastEcho, maybePastEcho, applyLateStart, startCompanionFarewell, completeCompanionFarewell };
})();
