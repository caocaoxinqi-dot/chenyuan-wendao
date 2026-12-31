/* V10 剧情革命 · 人生剧本 / 结局 / 真相 / 蝴蝶效应 独立数据 */
(function(){
'use strict';
const D = window.V10Data = window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[] };
D.meta = { version:'10.0.0', name:'尘缘问道 · 剧情革命', styles:['热血','悬疑','悲壮','温情','幽默'] };

/* ==================== 重大人生结局（32） ==================== */
D.endings.push(
  {id:'end_du_duan_wan_gu', name:'独断万古', grade:'传说', style:'热血', truth:'truth_04', cond:'以绝对之力横压诸天，万道退避',
    text:'你踏碎最后一座仙门，抬手按住翻涌的万道。从此诸天再无人敢称尊，也再无人与你并肩。史书写下「独断万古」四字时，你正独自坐在最高的雪线上，听万界风声渐渐安静。'},
  {id:'end_yi_shen_he_dao', name:'以身合道', grade:'传说', style:'悲壮', truth:'truth_02', cond:'散去肉身，与天地法则相合',
    text:'你解开最后一层肉身束缚，让神魂一寸寸融进天地脉络。山川从此有了你的呼吸，河流记得你的名字，却再没有人能指着某个人说：那就是你。合道那日，人间落了三天细雨。'},
  {id:'end_ju_shi_jie_di', name:'举世皆敌', grade:'史诗', style:'悲壮', truth:'truth_01', cond:'诸天仙门、魔道与旧识同时举旗相向',
    text:'仙门、魔道、旧友与新仇在同一夜举起了旗。你站在断崖上数着四面八方的火光，忽然笑出声来。举世皆敌并不可怕，可怕的是你终于明白，他们怕的从来不是你，而是你身后那条没人走过的路。'},
  {id:'end_fan_ren_zhong_lao', name:'凡人终老', grade:'平凡', style:'温情', truth:'truth_06', cond:'未登绝顶，却把一生过得踏实',
    text:'你没有飞升，也没有留下震古烁今的道统。你在小镇开了一间铺子，娶妻生子，看过几十场春秋。临终前孙儿问你后不后悔，你望着檐下那盏旧灯，说：能把一辈子过成自己的，已经很难了。'},
  {id:'end_mo_zhu_jiang_shi', name:'魔主降世', grade:'传说', style:'热血', truth:'truth_04', cond:'以魔道登临绝顶，万魔俯首',
    text:'血月压城，万魔跪伏。你踩着旧日仙门的断碑走上高台，没有一句多余的话。正道骂你、惧你、又不得不承认，从今往后，魔道也有了规矩——而你，就是那条规矩。'},
  {id:'end_ni_fa_tian_dao', name:'逆伐天道', grade:'传说', style:'热血', truth:'truth_07', cond:'向高悬众生的天道举刀',
    text:'你终于看清那道高悬众生的枷锁，于是提刀向上。天雷、劫火、万道法则一齐压下，你没有退。刀锋触及天幕的那一刻，旧世界裂开一道缝，缝里第一次漏进了不属于安排的光。'},
  {id:'end_xian_di_gui_lai', name:'仙帝归来', grade:'传说', style:'热血', truth:'truth_02', cond:'仙帝转世重登帝位',
    text:'帝座空悬百年，终于在某个雪夜等回了它的旧主。你拂去座上的尘，旧部跪了满殿。可你第一句话问的不是诸天，而是当年那盏替你守过夜的灯，如今还亮不亮。'},
  {id:'end_wan_gu_gu_xing', name:'万古孤星', grade:'史诗', style:'悲壮', truth:'truth_03', cond:'独行到底，身边再无故人',
    text:'你走得太快，也太远。同行的人一个个停在不同的年纪，最后只剩你的名字还悬在星图上。后来有人仰望那颗最亮的孤星，说它照过万古，却不知它也曾想停下来，等一等谁。'},
  {id:'end_sheng_ti_zhen_shi', name:'圣体镇世', grade:'传说', style:'热血', truth:'truth_04', cond:'荒古圣体大成，以气血镇压乱世',
    text:'金色气血冲开云层，你以肉身接住坠落的星辰，把它们按回该在的位置。诸天称你为镇世圣体，只有你自己知道，这具身体从出生起就在倒计时，你只是把剩下的每一天都活得够重。'},
  {id:'end_hei_an_yong_ye', name:'黑暗永夜', grade:'传说', style:'悲壮', truth:'truth_04', cond:'拥抱黑暗本源，令永夜降临',
    text:'你吞下最后一缕黑暗本源，天空从此不再天亮。永夜并不安静，无数影子在你的意志下重新排列。你坐在黑暗最深处，听见旧日光明圣庭的钟声在很远的地方碎掉。'},
  {id:'end_mu_hou_zhi_qi', name:'幕后执棋', grade:'史诗', style:'悬疑', truth:'truth_05', cond:'以众生为子，赢下万古棋局',
    text:'最后一枚棋子落下，棋盘上所有名字都按你写好的顺序退场。你没有登台，也没有称尊，只在幕后收起袖中的棋谱。世人以为是天命如此，只有你知道，天命那页纸是你亲手换的。'},
  {id:'end_jian_kai_tian_men', name:'剑开天门', grade:'传说', style:'热血', truth:'truth_02', cond:'一剑劈开紧闭的仙界之门',
    text:'天门紧闭千年，你拔剑时没有多说一个字。剑光过后，门上多了一道再也合不拢的缝。后来无数修士沿着那道缝飞升，有人记得你的名字，有人只记得那一剑很亮。'},
  {id:'end_dan_ding_chang_sheng', name:'丹鼎长生', grade:'史诗', style:'温情', truth:'truth_06', cond:'以一炉丹火续下万世生机',
    text:'你守着一口旧丹炉过了大半生，炉火从青丝烧到白发。临终前最后一炉丹成，药香飘出十里，救下了半城将死之人。你没有长生，却把长生分给了很多素不相识的人。'},
  {id:'end_yao_zu_gong_zhu', name:'妖族共主', grade:'史诗', style:'热血', truth:'truth_06', cond:'令万妖归心，为人妖两族立约',
    text:'万妖原上，百族旗幡第一次同时朝一个方向低垂。你站在旧妖皇的断角旁，没有自称皇，只立下三条人妖互不相犯的约。有人不服，你便打到他们服；有人愿信，你便替他们守到底。'},
  {id:'end_long_gui_cang_hai', name:'龙归沧海', grade:'史诗', style:'悲壮', truth:'truth_04', cond:'龙族遗脉重归四海',
    text:'你化出真身落入东海，干涸百年的龙宫重新亮起避水珠。四海潮汐随你的呼吸起落，旧日屠龙者的后人跪在岸边不敢抬头。你只留下一句话：海记得每一滴血，也记得每一份恩。'},
  {id:'end_ru_dao_ji_shi', name:'儒道济世', grade:'史诗', style:'温情', truth:'truth_06', cond:'以浩然正气立言立心，济世安民',
    text:'你没有开宗立派，只在乱世里办了几十所义学。你的字被刻在城门口，你的话被挑夫和孩子念在嘴边。浩然正气不是杀人的刀，却让许多举刀的人在落刀前犹豫了一瞬。'},
  {id:'end_san_xiu_zi_zai', name:'散修自在', grade:'史诗', style:'幽默', truth:'truth_06', cond:'不拜山门，不欠人情，逍遥到底',
    text:'你一辈子没拜过山门，也没欠过谁一条命。有人问你修为几何，你掏出酒壶晃了晃，说够用就行。后来江湖上流传着一个没有画像的散修，据说他路过的地方，连收保护费的都要绕道。'},
  {id:'end_qi_ling_yong_heng', name:'器灵永恒', grade:'史诗', style:'悲壮', truth:'truth_05', cond:'器灵归位，与神兵同寿',
    text:'你回到那口铸了千年的剑里，剑身映出的人影渐渐淡去。旧主握着剑哭了一夜，第二日仍提剑上了战场。器灵不会老，也不会死，只会一遍遍记得每一任握剑的人，记得他们掌心的温度。'},
  {id:'end_zhen_suo_zhu_tian', name:'阵锁诸天', grade:'传说', style:'悬疑', truth:'truth_05', cond:'以诸天为阵，锁住破界之门',
    text:'你把自己刻进最后一座阵眼，星图在头顶缓缓合拢。从此诸天之间的裂缝被一道道阵纹缝住，再没有天外之物能随意进来，也再没有谁能轻易出去。你成了门，也成了锁。'},
  {id:'end_tian_ji_jin_xie', name:'天机尽泄', grade:'史诗', style:'悬疑', truth:'truth_01', cond:'将天道隐秘尽数公之于众',
    text:'你把窥见的天机写成三千张纸，撒进每一座城。有人当疯话，有人当神谕，更多的人开始抬头看天，第一次怀疑那东西到底配不配被称作天。天机泄尽之后，天道再也没有从前那么稳了。'},
  {id:'end_you_ming_zhu_zai', name:'幽冥主宰', grade:'传说', style:'悬疑', truth:'truth_03', cond:'执掌幽冥，重定生死秩序',
    text:'你坐在忘川尽头的旧位上，翻开那本缺页的生死簿。无数魂魄在阶下等你落笔，你没有急着勾画，只先添了一条新规：来者不问前世善恶，先问今生可曾后悔。幽冥从此有了不一样的风。'},
  {id:'end_kui_lei_ren_jian', name:'傀儡人间', grade:'史诗', style:'悬疑', truth:'truth_05', cond:'以千丝牵动红尘，令众生各安其位',
    text:'你站在城楼最高处，指间千丝细得看不见。城中每个人都在过自己的日子，哭也好笑也好，都以为那是自己的选择。只有你知道，有些相遇与别离，是你提前排好的。风起时，你悄悄松开了几根线。'},
  {id:'end_du_gu_yi_xian', name:'毒骨医仙', grade:'史诗', style:'温情', truth:'truth_06', cond:'以毒入医，以毒骨救苍生',
    text:'世人称你毒骨，因为你碰过的药一半能杀人；也唤你医仙，因为你救过的人比药王谷百年加起来还多。你死后，药谷后山多了一块无字碑，碑前常年摆着两种草：一种剧毒，一种回春。'},
  {id:'end_zhe_xian_gui_wei', name:'谪仙归位', grade:'史诗', style:'悲壮', truth:'truth_02', cond:'重登仙位，复归上界',
    text:'接引仙光落下时，你在人间站了很久。仙位还是旧的，仙殿还是冷的，只有袖中那点人间烟火气怎么也散不掉。你最终踏光而去，却在南天门外回头看了一眼，像在看一间再也回不去的旧屋。'},
  {id:'end_lun_hui_bai_du', name:'轮回摆渡', grade:'传说', style:'温情', truth:'truth_03', cond:'守在忘川，渡尽不肯散的魂',
    text:'你撑着一叶旧舟，在忘川上来回渡了不知多少年。有人问你为何不投胎，你说总得有人记得他们来过。后来河上起雾，雾里传来很多声谢谢，你撑着篙，第一次觉得这条河也没那么冷。'},
  {id:'end_qi_gai_tian_zi', name:'乞丐天子', grade:'史诗', style:'热血', truth:'truth_06', cond:'起于草莽，终为万民立命',
    text:'你从破庙的草堆里走出来，一路走到金銮殿上。龙椅很硬，不如当年的草堆暖和。你登基第一道旨意是开仓，第二道是免掉穷苦人家的旧债。史官说这是天命所归，街边的乞儿说，那是我们的人。'},
  {id:'end_jian_nu_shi_zhu', name:'剑奴弑主', grade:'史诗', style:'悲壮', truth:'truth_05', cond:'挣脱锁链，向旧主举剑',
    text:'你替那个人磨了二十年剑，也替他背了二十年罪。剑锋转过来的那一夜，他脸上没有惊讶，只说了一句「你终于敢了」。你没有回答，收剑入鞘，走进了从没属于自己的夜色里。'},
  {id:'end_da_dao_gui_yi', name:'大道归一', grade:'传说', style:'悲壮', truth:'truth_07', cond:'万法归于一念，重立天地秩序',
    text:'你走过仙、魔、妖、儒、幽冥，最后把万法都放回原处，只留下一念清明。天地在你身后重新排布，旧的规矩像旧衣一样落下。你没有成为新的天，只让天从此不再是一个人说了算。'},
  {id:'end_wan_jie_huang_hun', name:'万界黄昏', grade:'传说', style:'悲壮', truth:'truth_01', cond:'诸天走到尽头，旧世界在黄昏里落幕',
    text:'最后一颗星辰熄下去时，你站在界海尽头，身后是无数已经安静的世界。没有谁来送行，也没有谁能真正送行。你抬手关上了最后一扇界门，让万界在黄昏里体面地睡去，然后把钥匙抛进了黑暗。'},
  {id:'end_hong_chen_wen_xin', name:'红尘问心', grade:'史诗', style:'温情', truth:'truth_06', cond:'历尽悲欢，仍守住最初那点本心',
    text:'你见过仙门倾覆，也见过凡人灯火。走到最后，你没有选最耀眼的那条路，只选了夜里能睡得着的那条。有人笑你傻，你也不辩。红尘万丈，能问心无愧地走完一遭，本就是极难的道行。'},
  {id:'end_po_ju_zhe', name:'破局者', grade:'神话', style:'悬疑', truth:'truth_07', hidden:true, cond:'集齐七枚真相碎片，跳出万古剧本',
    text:'七枚真相在你掌心合成一枚旧钥匙。你终于看清：所谓天道、轮回、诸天与万古棋局，不过是一张写了太久的剧本。你没有照着最后一页演下去，而是抬手把那一页撕了。剧本外的风灌进来，带着从未闻过的味道。'},
  {id:'end_mie_shi_mo_zun', name:'灭世魔尊', grade:'传说', style:'悲壮', truth:'truth_01', cond:'以毁灭回应世间一切不公',
    text:'你烧尽仙门，也烧尽旧规，最后连自己也一并点了。火光里没有人欢呼，也没有人敢哭。后来焦土上长出新芽，新芽并不记得你，只知道这片土地曾经被一场很烈的火翻过一遍。'}
);

/* ==================== 七枚真相碎片 ==================== */
D.truths.push(
  {id:'truth_01', order:1, name:'天道非天', hint:'天穹之上，或许并没有一位真正的「天」。',
    text:'你在天道骗局的残卷里看见一行旧字：所谓天道，并非自然生成，而是前代仙人合炼的一座巨大阵盘。它按既定条文运转，收割香火、气运与寿元，维持一个早已无人记得的最初目的。'},
  {id:'truth_02', order:2, name:'仙帝为囚', hint:'坐得最高的那个人，未必最自由。',
    text:'仙帝之位并非荣耀，而是看守。每一位登顶者都要在帝座上替阵盘镇住万界裂缝，直到道骨被磨尽，再由下一位接替。所谓仙帝归来，不过是换了一任更清醒的囚徒。'},
  {id:'truth_03', order:3, name:'轮回为炉', hint:'忘川河水流向哪里，魂魄又去了何处？',
    text:'轮回不是慈悲的归途，而是一座温养道果的炉。每一世悲欢离合都会炼出一缕最纯的执念，被阵盘悄然收走。修行者以为在求长生，其实一直在替炉添柴。'},
  {id:'truth_04', order:4, name:'诸天是墓', hint:'十三界与万千星辰，为何像被谁摆好的陪葬？',
    text:'诸天并非无垠，而是一位远古存在死后的墓室。星辰是长明灯，界域是墓砖，万族生灵是墓中生生不息的苔。那位存在的残念偶尔醒来，便成了世人敬畏的「天意」。'},
  {id:'truth_05', order:5, name:'执棋之人', hint:'每一场巧合背后，都有一只看不见的手。',
    text:'最早发现真相的并非你，而是一群不愿入墓的人。他们自毁姓名，藏在幕后拨动气运、挑起仙魔大战、扶持凡人逆袭，只为逼出一个能撕掉剧本的变数。你走的每一步，都有他们落子的回声。'},
  {id:'truth_06', order:6, name:'蝴蝶改命', hint:'微小善意与恶意，会在百年后长成参天因果。',
    text:'剧本只写大势，不写每一片落叶。你幼年救下的一个人、放走的一个敌人、赠出的一卷功法，都可能长出剧本之外的枝节。所谓命数，从来不是一条线，而是无数条互相纠缠的河。'},
  {id:'truth_07', order:7, name:'破局之问', hint:'若天地是一张写好的纸，谁有资格落最后一笔？',
    text:'七枚碎片合在一起，指向同一个问题：当你看清所有安排，是照着最后一页走下去，还是亲手撕掉它？前代破局者都停在了这一问前。而你的答案，将决定这张剧本还能不能继续写下去。'}
);
D.ultimateTruth = '万古并非牢不可破。天道是阵，轮回是炉，诸天是墓，幕后有人执棋，可执棋者也怕一件事——棋子忽然自己睁开了眼。当七枚真相归一，剧本的最后一页便只剩一片空白。你没有照着任何人的安排落笔，而是写下自己的名字。从这一刻起，所谓天命，只是你走过的路留下的注脚。';

/* ==================== 蝴蝶效应库 ==================== */
D.butterflies.push(
  {id:'bf_saved_child', title:'幼年救下的孩子', kind:'person', style:'温情', delayMonths:1440, crossLife:true,
    text:'一百二十年后的雪夜，一名披帝袍的年轻人独自来到你旧居门前。他眉心有一点旧疤，正是当年你背去药铺的那个孩子。他抬手替你拂去门环上的雪：「当年那碗药钱，我替你还了一辈子。如今换我来还你。」',
    choices:[
      {label:'认下这段旧因果', hint:'不挟恩，只叙旧', outcome:'你把他让进门，烧了一壶旧茶。他讲起自己如何从药铺学徒走到帝座，讲到一半忽然停住，说这世上最暖的仍是你背他走过的那条雪路。', fx:{heart:-3,insight:2}, flags:{bf_child_emperor:true}, worldFlags:{emperorAlly:true}, truth:'truth_06'},
      {label:'请他护佑一方故土', hint:'以恩换一方太平', outcome:'他没有推辞，只在你旧居周围画下一道帝纹。此后百年，乱兵与妖魔都绕开这座小镇，镇口老槐上多了一枚谁也认不得的帝印。', fx:{heart:-1,stones:120}, flags:{bf_child_emperor:true}, worldFlags:{homelandWard:true}},
      {label:'与他并肩再战一场', hint:'恩情化为同道', outcome:'你提起旧剑，他展开帝袍，两人踏着雪光出了门。那一夜之后，诸天记住了两个名字：一个坐在帝座上，一个站在帝座旁，谁也没跪谁。', fx:{atk:12,heart:-2}, flags:{bf_child_emperor:true}, worldFlags:{emperorAlly:true}}
    ]},
  {id:'bf_spared_enemy', title:'放走的敌人', kind:'enemy', style:'悲壮', delayMonths:1200, crossLife:true,
    text:'一百年后，当年被你放走的灰衣人带着三千黑甲围住旧宅。他鬓角全白，眼神却比当年更冷：「你当年说恩怨到此为止。我记了一百年，越想越觉得，只有把你的门也踏平，才算真的到此为止。」',
    choices:[
      {label:'提剑迎战，了结百年旧账', hint:'不再留情', outcome:'你在断墙前与他交手三百合，最终一剑穿透他的肩胛。他跪在雪里大笑，说这一百年他其实只练会了一件事：怎么输得体面。', fx:{hp:-12,atk:8,heart:2}, flags:{bf_enemy_ended:true}, worldFlags:{enemyReturned:true}},
      {label:'以旧约质问他当年的命', hint:'诛心', outcome:'你只问了一句：「当年你身后那三百人，是谁替你埋的？」他脸色骤变，黑甲军阵中起了骚动。那一夜围宅之兵散了大半，他独自站在门外，没再下令。', fx:{heart:-1,insight:2}, flags:{bf_enemy_broken:true}, worldFlags:{enemyReturned:true}},
      {label:'退走保全旧宅的人', hint:'舍宅保人', outcome:'你带着宅中老小从后山撤走，把空宅留给滔天恨意。他烧了房子，却在灰烬里翻出一坛当年你留下的伤药，抱着坛子在废墟里坐到天亮。', fx:{heart:2,stones:-40}, flags:{bf_enemy_hollow:true}, worldFlags:{enemyReturned:true}}
    ]},
  {id:'bf_gifted_manual', title:'随手赠出的功法', kind:'era', style:'热血', delayMonths:240, crossLife:true,
    text:'二十年后，九城十三州忽然兴起一门新道统。街头孩童都会念那半卷吐纳诀的开篇，连最偏远的矿镇都立起了刻着你当年字迹的石碑。开宗的那位杂役弟子在碑前说：传法的人没留姓名，只留了一句「能练就别停」。',
    choices:[
      {label:'欣慰地看着它开枝散叶', hint:'不取分毫', outcome:'你没有现身，只在人群外站了半日。回程时有个扎总角的小童追上来，塞给你一颗麦芽糖，说是先生交代要谢那位「没留名的前辈」。', fx:{heart:-2,good:15}, flags:{bf_era_founded:true}, worldFlags:{eraFounded:true}, truth:'truth_06'},
      {label:'暗中扶持新道统', hint:'添一把火', outcome:'你托商队送去三箱灵石与一册补全的残篇，却不肯署名。新道统因此熬过了最难的十年，后来门人遍天下，仍不知道那位「无名客」究竟是谁。', fx:{stones:-80,good:10,insight:2}, flags:{bf_era_founded:true}, worldFlags:{eraFounded:true}},
      {label:'出面收回道统正统', hint:'立威', outcome:'你走上开宗大典的高台，亮出原篇。满场先惊后服，新宗主当场把掌门印捧还。道统归了你，可台下那些曾把功法当命的人，看你的眼神多了一层怕。', fx:{stones:90,heart:2,good:-5}, flags:{bf_era_claimed:true}, worldFlags:{eraFounded:true}}
    ]},
  {id:'bf_old_debt', title:'还清的旧账', kind:'person', style:'温情', delayMonths:120, crossLife:false,
    text:'十年后，当铺少东家已经成了两淮商会的会长。他带着一本发黄的旧账本登门，翻到最后一页，上面是你当年一笔一划写下的还款日期。「家父临终说，这世上肯把旧账还清的人不多了。今日我不是来讨债的，是来还人情的。」',
    choices:[
      {label:'收下他送来的商路契', hint:'善缘结果', outcome:'他没有多说什么，只把三城通商的契书推到你面前。契书末尾盖着两淮商会的印，旁边添了一行小字：旧账已清，新谊长存。', fx:{stones:90,good:8}, flags:{bf_debt_repaid:true}},
      {label:'只请他吃一顿便饭', hint:'不取厚礼', outcome:'你们在旧铺里吃了一顿粗茶淡饭，谁也没提灵石。临走时他留下一句：往后你若有货要运，两淮商会的车马随你调遣。', fx:{heart:-2,good:12}, flags:{bf_debt_repaid:true}, worldFlags:{tradeAlly:true}},
      {label:'请他替穷苦人立一条规矩', hint:'把善缘传下去', outcome:'他沉默片刻，当场写下新规：凡欠债者遇灾病，可延期三年，不得逼卖儿女。新规贴出那日，两淮商会门前挤满了看热闹的人。', fx:{good:18,heart:-1}, flags:{bf_debt_repaid:true}, worldFlags:{mercyRule:true}}
    ]},
  {id:'bf_rain_kindness', title:'暴雨里帮过的老婆婆', kind:'person', style:'温情', delayMonths:180, crossLife:false,
    text:'十五年后，边关来了一队风尘仆仆的骑兵。为首的年轻守将翻身下马，从怀里取出一只补过三次的旧米袋：「祖母走前一直念叨，那年暴雨里要不是有个孩子先替她抢收，她连冬天都熬不过。她让我把这条命带来的福气，分你一半。」',
    choices:[
      {label:'收下这份边关的谢意', hint:'善有回响', outcome:'守将留下十车军粮与一枚边关令符。此后你在边关行走，只要亮出令符，再蛮横的关卡也会让出一条路。', fx:{stones:60,good:10}, flags:{bf_rain_repaid:true}, worldFlags:{borderAlly:true}},
      {label:'只问他边关可还缺什么', hint:'把善意再传一程', outcome:'守将愣了一下，说缺冬衣与伤药。你把自己能拿出的都给了他，他红着眼眶行了个军礼，说这一趟没白来。', fx:{stones:-30,good:20}, flags:{bf_rain_repaid:true}, worldFlags:{borderAlly:true}},
      {label:'让他把米袋留在旧祠堂', hint:'纪念旧人', outcome:'那只旧米袋被供在镇口祠堂里，旁边添了一块小木牌，写着「暴雨抢收，一饭之恩」。后来镇上孩子路过，总会听老人讲起那年雨声。', fx:{heart:-3,good:8}, flags:{bf_rain_repaid:true}}
    ]},
  {id:'bf_letter_secret', title:'拆开的旧信', kind:'legacy', style:'悬疑', delayMonths:96, crossLife:false,
    text:'八年后，那封旧信里提到的名字忽然出现在一桩灭门案的卷宗上。当年你拆开信时只当是一段旧情，如今才知信里夹着一份未送出的证词。衙门的人找上门来，问你当年究竟看见了什么。',
    choices:[
      {label:'把信交给衙门作证', hint:'让真相见光', outcome:'证词呈上公堂，旧案翻了。被判罪的那户人家跪在堂外磕头，主审官却在退堂后悄悄对你说：这案子背后的人，你我都惹不起。', fx:{good:12,heart:1}, flags:{bf_letter_testified:true}, truth:'truth_01'},
      {label:'烧掉旧信，不惹旧案', hint:'自保', outcome:'你把信纸放进灯焰，看着那个名字卷成黑灰。案子最终不了了之，可此后每逢雨夜，你总听见有人在门外轻轻问：信呢？', fx:{heart:2,stones:-10}, flags:{bf_letter_burned:true}},
      {label:'循着信里的线索私查', hint:'追根', outcome:'你顺着信末那枚模糊的印记查到一座荒废的驿站，在墙缝里找到半本名册。名册第一页被撕去了，只剩一个墨迹未干的「天」字。', fx:{insight:3,hp:-4}, flags:{bf_letter_probed:true}, truth:'truth_01'}
    ]},
  {id:'bf_merchant_road', title:'商路上的善缘', kind:'era', style:'幽默', delayMonths:72, crossLife:false,
    text:'六年后，当年那支押空车的商队成了皇商，领队老头坐着八抬大轿堵在你门口，非要拉你入股。他说当年你替他查旧契，害他得罪了本地商会，却也让他在京城押对了一趟要命的货。「这买卖，算你三成。」',
    choices:[
      {label:'欣然入股，跟着发财', hint:'商路开花', outcome:'你签了契，账本上的数字从此像滚雪球。老头每次见你都要念叨：早知道当年该分你五成，省得你现在比我还像东家。', fx:{stones:120}, flags:{bf_road_rich:true}, worldFlags:{tradeAlly:true}},
      {label:'不入股，只讨一桩差事', hint:'替旧商队留条后路', outcome:'你只要了商队每年替边镇运一趟平价粮的承诺。老头骂你傻，却把这条写进了皇商契书最显眼的位置。', fx:{stones:30,good:14}, flags:{bf_road_rule:true}, worldFlags:{tradeAlly:true}},
      {label:'把旧契旧事编成商训', hint:'留名', outcome:'老头把你当年查账的法子刻在商会门口，取名「空车训」。后来皇商弟子入门第一课，就是听先生讲那辆停在城门外三日的空车。', fx:{insight:2,stones:50}, flags:{bf_road_legend:true}}
    ]},
  {id:'bf_river_rescue', title:'逆流救下的人', kind:'person', style:'热血', delayMonths:150, crossLife:false,
    text:'十二年后，一名独臂剑修踏进你的院子，把一柄断剑插在石桌上。你认出他是当年上游洪水里被救出的少年。「我后来拜入剑宗，做了三州斩妖使。今日来，不是报恩，是有人要动你，我先来替你挡第一剑。」',
    choices:[
      {label:'与他并肩，先问来敌', hint:'迎敌', outcome:'他告诉你来的是北境妖帅的先锋。你们在镇外河口守了三日，斩妖七十二头。战后他把断剑留给你，说下次再见，或许就该换你救他了。', fx:{atk:6,heart:-2}, flags:{bf_river_ally:true}, worldFlags:{riverGuard:true}},
      {label:'劝他先回边关，不必为我涉险', hint:'不连累', outcome:'他沉默良久，最终收剑离去，却在镇外留下十二道剑痕。妖物闯镇那夜，剑痕齐齐亮起，把整座镇子护在中间。', fx:{good:10,heart:-1}, flags:{bf_river_ally:true}, worldFlags:{riverGuard:true}},
      {label:'请他收下你的一件旧物', hint:'两清', outcome:'你把当年救他时划破的旧蓑衣交给他。他接过去，郑重叠好收入怀中，说这样也好，往后谁再问起，他就说救命恩人是个连名字都不肯留的怪人。', fx:{heart:-3,insight:1}, flags:{bf_river_ally:true}}
    ]},
  {id:'bf_spared_beast', title:'放过的小兽', kind:'person', style:'温情', delayMonths:120, crossLife:false,
    text:'十年后，山林里来了群不伤人的白额狼。为首的母狼左耳缺了一角，正是当年你解开兽夹放走的那只小兽。它叼着一株百年灵草放在你门槛上，狼群在院外伏了半夜，像在守一场很旧的约。',
    choices:[
      {label:'收下灵草，记下这份兽情', hint:'善缘', outcome:'灵草入药，药香三日不散。此后你进山采药，总有一双绿眼睛在远处跟着，替你赶走更凶的东西。', fx:{insight:2,heart:-2}, flags:{bf_beast_friend:true}, worldFlags:{beastAlly:true}},
      {label:'替狼群在山上立一块界碑', hint:'护它们一世', outcome:'你在山界立了块无字碑，刻上爪印。猎户见了绕道，狼群从此有了安稳的栖处。母狼临走时在你脚边蹭了一下，像说了句谢谢。', fx:{good:14}, flags:{bf_beast_friend:true}, worldFlags:{beastAlly:true}},
      {label:'取灵草入药，却把狼群赶远', hint:'人兽殊途', outcome:'你收了灵草，也点了一把驱兽的艾草。狼群在坡上望了你很久才散去，那株灵草后来救了你的命，你却总记得那双绿眼睛。', fx:{insight:3,heart:1}, flags:{bf_beast_apart:true}}
    ]},
  {id:'bf_freed_prisoner', title:'放出的囚徒', kind:'enemy', style:'悬疑', delayMonths:720, crossLife:true,
    text:'六十年后，一座新起的魔城悬赏你的头颅。城主戴着半张铁面，声音沙哑：「当年你放我出牢时说我还有救。我信了你六十年，可这世道没给我第二条路。今日请你来，只想问一句——当年那句话，你后悔没有？」',
    choices:[
      {label:'不后悔，但今日不会再放', hint:'了断', outcome:'你拔剑，他摘下面具。那一战打了三天三夜，魔城塌了半边。最后他躺在地上，望着天说：至少你当年没骗我。', fx:{hp:-15,heart:2,atk:10}, flags:{bf_prisoner_ended:true}, worldFlags:{darkCity:true}},
      {label:'告诉他路还来得及换', hint:'再劝一次', outcome:'你只把当年那半块干粮放在桌上。他盯着干粮看了很久，忽然把悬赏令撕了。魔城没有散，但从那日起，城里多了一条不杀降者的规矩。', fx:{good:12,heart:-1}, flags:{bf_prisoner_changed:true}, worldFlags:{darkCity:true}},
      {label:'转身离去，任他自择', hint:'不背负', outcome:'你没有回答，走出魔城时身后没有追兵。后来听说城主把那半张铁面摘了，没人知道他去了哪里，只知道悬赏令上的名字被换成了别人的。', fx:{heart:1,insight:2}, flags:{bf_prisoner_free:true}, worldFlags:{darkCity:true}}
    ]},
  {id:'bf_secret_kept', title:'守住的秘密', kind:'legacy', style:'悬疑', delayMonths:84, crossLife:false,
    text:'七年后，当年被你替人瞒下的秘密还是漏了风声。旧主的后人循线找到你，身后跟着两名宗门执事。他们没有拔剑，只把一只封着蜡的匣子放在桌上：「我们只想知道，当年你为何肯替一个死人守口如瓶。」',
    choices:[
      {label:'说出当年实情', hint:'卸下旧担', outcome:'你把旧事原原本本讲了一遍。执事们听完沉默良久，最终收起匣子离开。旧主后人临出门前回头说：原来他最后那几年，不是一个人。', fx:{heart:-2,insight:2}, flags:{bf_secret_told:true}},
      {label:'继续守口，只还匣子', hint:'守信到底', outcome:'你把匣子推回去，一个字也没说。他们盯了你半晌，终究没有逼问。后来那匣子被供进祠堂，再没人打开过。', fx:{heart:-1,good:8}, flags:{bf_secret_kept:true}},
      {label:'以秘密换一个承诺', hint:'交换', outcome:'你答应开口，条件是旧主后人不得追究当年受牵连的旧仆。他们答应了。你讲完旧事，心里那块压了多年的石头终于挪开一角。', fx:{good:10,stones:40}, flags:{bf_secret_traded:true}}
    ]},
  {id:'bf_broken_promise', title:'违背的诺言', kind:'legacy', style:'悲壮', delayMonths:108, crossLife:true,
    text:'九年后，你当年许下却没做到的承诺化成了报应。那个等了你九年的女子已病入膏肓，托人带来一支旧木簪：「我不怪你，只是想问问，你当年说会回来，是不是真心的？」',
    choices:[
      {label:'赶去见她最后一面', hint:'不避旧债', outcome:'你连夜赶路，鞋底磨穿。她见到你时已经说不出话，只把木簪放进你掌心，笑了一下。那一笑让你在后来的很多年里都不敢再轻易许诺。', fx:{heart:3,insight:2}, flags:{bf_promise_kept:true}},
      {label:'托人送去灵药与书信', hint:'尽力补过', outcome:'灵药续了她半年性命。她回信只写了四个字：我信你了。你把信纸折好收在怀里，往后再没让任何人空等过。', fx:{stones:-60,heart:1,good:8}, flags:{bf_promise_mended:true}},
      {label:'把木簪留在旧路口', hint:'转身', outcome:'你没有去。木簪被你留在当年分别的旧路口，风吹雨打，渐渐陷进泥里。此后你每听见有人许愿，都会下意识别过脸去。', fx:{heart:3}, flags:{bf_promise_broken:true}}
    ]},
  {id:'bf_taught_beggar', title:'教给乞儿的一式', kind:'era', style:'幽默', delayMonths:200, crossLife:false,
    text:'十六年后，江湖上出了个专偷贪官的怪侠，轻功路数古怪，自称跟一个「蹲在墙根啃冷馍的先生」学的一式。官府贴出的画像上，那怪侠怀里总揣着半块冷馍，逢人便说这招叫「不饿就行」。',
    choices:[
      {label:'认下这个便宜的徒弟', hint:'认个热闹', outcome:'你在酒楼里认下他，他当场磕了三个响头，又顺手顺走了邻桌恶霸的钱袋。你哭笑不得，却也没让他还回去。', fx:{stones:60,heart:-2,good:8}, flags:{bf_beggar_disciple:true}, worldFlags:{folkHero:true}},
      {label:'再教他一式保命的', hint:'添点本事', outcome:'你教了他一式最不起眼的卸力法。他学得极快，临走时把偷来的半袋灵石硬塞给你，说是学费。你收下后转手分给了巷口的乞儿。', fx:{good:14,insight:2}, flags:{bf_beggar_disciple:true}, worldFlags:{folkHero:true}},
      {label:'装作不认识，任他闹去', hint:'不沾因果', outcome:'你低头喝茶，听满堂茶客讲那怪侠如何把贪官吊在城楼上。讲到精彩处，你也跟着笑了一声。', fx:{heart:-1}, flags:{bf_beggar_legend:true}}
    ]},
  {id:'bf_planted_tree', title:'种下的旧树', kind:'legacy', style:'温情', delayMonths:360, crossLife:true,
    text:'三十年后，你当年随手种在破庙前的那棵小树已经长成半城荫。树下聚了茶摊、书肆与说书人，渐渐成了一条新街。有人在树干上刻了你的名字，也有人刻了另一个名字——那是当年替你浇水的人。',
    choices:[
      {label:'在树下坐一整个下午', hint:'听人间声响', outcome:'你听卖茶阿婆讲了一下午的家长里短，也听孩童念了半篇新写的赋。临走时你在树干上添了一行小字：树是大家的，别砍。', fx:{heart:-3,good:10}, flags:{bf_tree_kept:true}},
      {label:'出钱把树边修成义学', hint:'荫及后人', outcome:'义学落成那日，树下挤满了来念书的孩子。教书先生坚持要在门匾上写你的名字，你摆摆手，只让他写「半城荫」三字。', fx:{stones:-70,good:20}, flags:{bf_tree_school:true}, worldFlags:{halfCityShade:true}},
      {label:'折一枝新枝，带往下个地方', hint:'把旧荫带走', outcome:'你把新枝插进包袱，继续赶路。后来那枝树苗在别处生根，又长成一棵半城荫。世人只道此树有灵，不知它认得同一双手。', fx:{insight:2,heart:-1}, flags:{bf_tree_carried:true}}
    ]},
  {id:'bf_sword_left', title:'留在石缝里的剑', kind:'legacy', style:'热血', delayMonths:600, crossLife:true,
    text:'五十年后，一个少年从石缝里拔出了你当年随手留下的旧剑。剑身锈迹落尽，露出你刻在剑脊上的半句剑诀。少年凭这一剑破了山门大比，如今背着剑走了三千里路，只为找到刻字的人。',
    choices:[
      {label:'把后半句剑诀补给他', hint:'成全后来者', outcome:'你把后半句念给他听，少年当场在石壁上试了一剑，石屑纷飞如雪。他跪下要拜师，你只让他把剑练好，别辜负石缝里那五十年的锈。', fx:{good:12,insight:3}, flags:{bf_sword_heir:true}, worldFlags:{swordLine:true}},
      {label:'与他试一剑，看他配不配', hint:'考校', outcome:'你随手折了根树枝，与他对了三剑。第三剑落下，少年的剑脱手飞出，他却不恼，爬起来捡剑再拜。你终于点头，把剑诀补全了半句。', fx:{atk:8,heart:-1}, flags:{bf_sword_heir:true}, worldFlags:{swordLine:true}},
      {label:'让他把剑留回石缝', hint:'不续旧缘', outcome:'少年不解，却还是照做了。旧剑重新卡进石缝，锈迹慢慢爬回剑脊。你转身离开时想，有些东西留在原处，或许比传下去更好。', fx:{heart:1,insight:1}, flags:{bf_sword_left:true}}
    ]},
  {id:'bf_planted_poison', title:'种下的毒草', kind:'enemy', style:'悲壮', delayMonths:480, crossLife:false,
    text:'四十年后，你当年随手种在药圃边的一株毒草蔓延成灾。整座山谷的灵植都被它绞杀，谷中修士死的死逃的逃。一个满身毒疮的老者拄着拐站在你面前：「你可知这草叫什么？它叫『无心』——种它的人，从来不想后果。」',
    choices:[
      {label:'亲手入谷清毒', hint:'自食其果', outcome:'你在毒谷里烧了七天七夜，毒烟熏得你双目流泪。草根终于清尽时，你咳出一口黑血，却也听见山谷重新有了鸟叫。', fx:{hp:-18,heart:-2,good:10}, flags:{bf_poison_cleared:true}},
      {label:'寻解药救谷中幸存者', hint:'补过', outcome:'你翻遍旧药典，以毒攻毒配出解方，救回了十余名被困的修士。他们不知毒草是你种的，只把你当救命恩人，你受着这份谢，心里却沉甸甸的。', fx:{stones:-60,good:14,heart:1}, flags:{bf_poison_mended:true}},
      {label:'留下毒草，任它自成一方', hint:'顺其自然', outcome:'你没有清谷，反而在谷口立了块碑：入者自负。后来毒谷成了禁地，也成了某些走投无路之人的藏身处。', fx:{heart:2,insight:2}, flags:{bf_poison_kept:true}}
    ]},
  {id:'bf_saved_rival', title:'救下的宿敌', kind:'enemy', style:'热血', delayMonths:360, crossLife:false,
    text:'三十年后，当年被你从山洪里拖出来的宿敌已是北境第一刀客。他把刀横在膝上，看着你：「我恨了你半辈子，也欠了你半辈子。今日我把刀放这儿，你若有难，我替你出一次刀；出完这一刀，恩怨两清。」',
    choices:[
      {label:'收下这一刀之约', hint:'留作后用', outcome:'你把刀推回去，说等你真需要时再来取。他哼了一声，提刀走了，却把一枚刀穗留在桌上。后来那枚刀穗替你挡过一次暗杀。', fx:{atk:8,heart:-1}, flags:{bf_rival_oath:true}},
      {label:'现在就把恩怨两清', hint:'不欠', outcome:'你让他当场还了这一刀，去替你斩了城外盘踞多年的山匪。刀落之后，他头也不回地走了。你站在匪寨前，忽然觉得肩上的旧账轻了许多。', fx:{good:10,stones:50}, flags:{bf_rival_cleared:true}},
      {label:'告诉他当年救你并非为了今日', hint:'不挟恩', outcome:'他怔了很久，忽然大笑起来，笑完把刀收回鞘里：「行，那这刀不算还恩，算我乐意。」此后北境多了一个常来你院子喝酒的刀客。', fx:{heart:-3,good:8}, flags:{bf_rival_friend:true}, worldFlags:{northBladeAlly:true}}
    ]},
  {id:'bf_written_letter', title:'写下的那封信', kind:'legacy', style:'悬疑', delayMonths:300, crossLife:true,
    text:'二十五年前你随手写下的那封信，兜兜转转落到了一位史官手里。信里不过几句家常，却恰好记下了当年一场被官方抹去的旧事。如今史官找上门来，捧着那封发黄的信纸，问你愿不愿意把剩下的话补完。',
    choices:[
      {label:'把剩下的旧事讲给史官', hint:'留给后世', outcome:'史官在你院里坐了三天，记满了两册竹简。临别时他说：史书不一定是真的，但您这几页，我尽量一字不改。', fx:{insight:3,good:8}, flags:{bf_letter_history:true}, truth:'truth_01'},
      {label:'只肯补一句，其余让他自己查', hint:'留白', outcome:'你提笔在信末添了一句：此事非天意，乃人祸。史官盯着那行字看了半晌，郑重收好，像收起一块烧红的炭。', fx:{insight:2,heart:-1}, flags:{bf_letter_history:true}, truth:'truth_01'},
      {label:'把信讨回来烧掉', hint:'封口', outcome:'史官不肯给，你便用一册更珍贵的孤本换回了信。信纸烧尽时，你听见史官在门外叹了一声，那声叹息后来常常出现在你梦里。', fx:{heart:2,stones:-40}, flags:{bf_letter_burned2:true}}
    ]},
  {id:'bf_sealed_demon', title:'封印的魔物', kind:'enemy', style:'悲壮', delayMonths:1440, crossLife:true,
    text:'一百二十年后，当年被你以半条命封在枯井下的魔物破封而出。它没有立刻屠城，而是先寻到了你的转世之身，伏在窗外轻声问：「你封印我的时候说，一百年后若我还想杀人，便来找你。如今我来了，你还拦不拦？」',
    choices:[
      {label:'再封它一次，哪怕耗尽此身', hint:'守约', outcome:'你以这一世的修为重布旧阵，魔物在阵中嘶吼，却始终没有对你下死手。阵成那刻，它忽然笑了：「你还是老样子，一点没变。」', fx:{hp:-20,heart:-2,insight:2}, flags:{bf_demon_sealed:true}, truth:'truth_04'},
      {label:'问它这一百年可想明白了什么', hint:'以理相待', outcome:'魔物沉默很久，说它想明白了一件事：当年那些人该死，可城里那些孩子不该。它转身走了，没有屠城，只带走了一口旧井。', fx:{good:15,insight:3}, flags:{bf_demon_talked:true}, truth:'truth_04'},
      {label:'与它同归于尽', hint:'了断', outcome:'你抱着魔物一起坠入枯井，井底阵纹大亮。多年后有人从井口路过，还能听见里面隐约传来两个声音，一个在骂，一个在笑。', fx:{hp:-25,heart:2,atk:10}, flags:{bf_demon_ended:true}, worldFlags:{wellQuiet:true}}
    ]}
);

/* ==================== 24 种特殊人生剧本 ==================== */
D.lives.push(
  {id:'xian_di_zhuan_shi', name:'仙帝转世', epithet:'帝魂蒙尘，再问长生', style:'悲壮', difficulty:'困难',
    tags:['帝魂','旧部','仙庭宿敌'], sagaId:'saga_xian_di',
    opening:'你降生那夜，接生婆看见屋梁上盘着一圈淡淡的帝纹。你哭不出声，识海深处却有一道苍老的声音在数：第九世了，这一次别再输。',
    ability:{id:'di_huo', name:'帝火余烬', desc:'前世帝火未熄：悟性 +2、心魔 -2，每年自悟一段帝经残意，破境更稳。', mods:{insight:2, heart:-2, stonesPerYear:18, insightPerYear:1, breakBonus:0.06}},
    growth:[
      {ageYears:6, name:'蒙尘', desc:'帝魂初醒，你开始梦见一座空荡荡的帝座。', fx:{insight:2}},
      {ageYears:16, name:'识火', desc:'识海帝火可短暂外放，寻常幻术近不了身。', fx:{atk:6, heart:-2}},
      {ageYears:30, name:'燃魂', desc:'前世残念与今生道心合流，帝火不再灼心。', fx:{insight:3, lifespan:15}},
      {ageYears:60, name:'归位', desc:'帝威自生，诸天旧部开始循着火光寻来。', fx:{atk:12, lifespan:20}}
    ],
    nemesis:{name:'玄澈', title:'天枢仙君', desc:'当年亲手将你打落凡尘的仙庭第一人，如今也在寻你的转世。', lines:['帝座空了一百年，我替你守得够久了。','你若真想回来，就先赢过我这一剑。']},
    endings:['end_xian_di_gui_lai','end_du_duan_wan_gu','end_yi_shen_he_dao'],
    truthHint:'帝座之上，或许从来不是自由。'},
  {id:'tian_sheng_fei_ti', name:'天生废体', epithet:'百脉尽断，偏要问天', style:'热血', difficulty:'极难',
    tags:['废体','逆袭','药毒炼体'], sagaId:'saga_fei_ti',
    opening:'你出生时灵根尽断，连镇上的老郎中都说这孩子养不大。可你偏在第三日夜里睁开了眼，抓住母亲的手指，力气大得吓人。',
    ability:{id:'bai_mai_gui_xu', name:'百脉归墟', desc:'灵脉虽断，药毒皆可化力：气血 +6、心魔 +1，破境受阻时仍能硬闯，岁末悟性自增。', mods:{hp:6, heart:1, insightPerYear:1, stonesPerYear:10}},
    growth:[
      {ageYears:7, name:'试药', desc:'你以凡骨试百草，识得药性与毒性的分界。', fx:{hp:8, insight:1}},
      {ageYears:17, name:'毒骨', desc:'断脉中生出毒茧，寻常修士一掌打不穿你的胸口。', fx:{atk:8, hp:6}},
      {ageYears:32, name:'归墟', desc:'百脉尽断之处，反成了容纳万法的空谷。', fx:{insight:3, atk:10}},
      {ageYears:55, name:'问天', desc:'废体成道，你终于有资格站到当年嘲笑你的人面前。', fx:{atk:14, lifespan:18}}
    ],
    nemesis:{name:'柳含章', title:'青云宗首座', desc:'当年断言你此生无缘修行的宗门首座，最怕被人证明他看错了人。', lines:['废体就是废体，别拿命去赌一个笑话。','你竟真走到了这里……那便更留你不得。']},
    endings:['end_ni_fa_tian_dao','end_da_dao_gui_yi','end_fan_ren_zhong_lao'],
    truthHint:'若命由天定，废体为何还能走到这里？'},
  {id:'mie_zu_yi_gu', name:'灭族遗孤', epithet:'血夜余烬，藏刀于身', style:'悲壮', difficulty:'困难',
    tags:['血仇','旧仆','灭族令'], sagaId:'saga_mie_zu',
    opening:'那一夜火光把半个天照红，你被母亲塞进尸堆下的暗格。她在合上木板前只说了一句：活着，别急着报仇。',
    ability:{id:'xue_qi_can_hen', name:'血契残痕', desc:'血脉记得仇人的气机：气血 +4、攻击 +4，对宿敌与仇敌造成额外压制，心魔难消。', mods:{hp:4, atk:4, heart:2, stonesPerYear:8}},
    growth:[
      {ageYears:6, name:'藏锋', desc:'你在尸堆与柴房之间学会屏息，也学会记住每一张脸。', fx:{insight:1, hp:4}},
      {ageYears:15, name:'旧仆', desc:'老仆教你第一式刀法，刀柄上还留着族中旧纹。', fx:{atk:8}},
      {ageYears:28, name:'寻令', desc:'你查到灭族令上的朱印，来自一座正道仙门。', fx:{atk:10, insight:2}},
      {ageYears:50, name:'血偿', desc:'你不再被仇恨牵着走，刀却比从前更快。', fx:{atk:14, heart:-2}}
    ],
    nemesis:{name:'顾长夜', title:'玄天宗执法长老', desc:'当年带队执行灭族令的人，如今高居仙门执法堂。', lines:['斩草要除根，当年是我心软了。','你身上有那股血味……你姓什么？']},
    endings:['end_ju_shi_jie_di','end_du_duan_wan_gu','end_hong_chen_wen_xin'],
    truthHint:'一道灭族令，为何能同时盖着仙门与仙庭的印？'},
  {id:'mo_dao_sheng_zi', name:'魔道圣子', epithet:'魔种在骨，问心于血', style:'热血', difficulty:'困难',
    tags:['魔宫','吞魔功','仙魔之争'], sagaId:'saga_mo_dao',
    opening:'你降生在魔宫血池旁，池中万魔低伏。大长老把一枚漆黑魔种按进你眉心，说：从今日起，你要么成魔主，要么成魔粮。',
    ability:{id:'tun_tian_mo_gong', name:'吞天魔功', desc:'魔功护体：攻击 +6、气血 +4，心魔增长更快却可化为战力，岁末灵石自来。', mods:{atk:6, hp:4, heart:3, stonesPerYear:22}},
    growth:[
      {ageYears:6, name:'魔种', desc:'魔种在丹田生根，你开始听得见血池底下的低语。', fx:{atk:4}},
      {ageYears:16, name:'吞煞', desc:'你吞下一缕魔煞，经脉被撕开又重塑。', fx:{atk:8, hp:6}},
      {ageYears:30, name:'问心', desc:'魔宫试炼逼你直面本心，你第一次分清了魔与恶。', fx:{insight:3, heart:-3}},
      {ageYears:58, name:'圣魔', desc:'魔道走到极处，你反而看见了与仙道相同的尽头。', fx:{atk:15, lifespan:20}}
    ],
    nemesis:{name:'夜无咎', title:'魔宫大长老', desc:'将魔种按进你眉心的人，也从没打算让你活着坐上魔主之位。', lines:['魔种是我给的，什么时候收回来，也由我说了算。','你竟把魔功练成了这般模样……倒真像当年的宫主。']},
    endings:['end_mo_zhu_jiang_shi','end_mie_shi_mo_zun','end_ni_fa_tian_dao'],
    truthHint:'仙与魔都在这座天地里争渡，谁在岸上收网？'},
  {id:'fan_ren_ni_xi', name:'凡人逆袭', epithet:'无根无骨，偏要登天', style:'热血', difficulty:'普通',
    tags:['退婚','凡骨','天骄台'], sagaId:'saga_fan_ren',
    opening:'测灵盘在你掌心暗了三次，围观的人笑散了半条街。你攥着那块冰凉的石头站在人群里，听见未婚妻家派来的管事清了清嗓子。',
    ability:{id:'fan_xin_bu_mie', name:'凡心不灭', desc:'没有灵根，却有死磕到底的心气：全属性小幅成长，每年自悟一点修行门道，善缘更易积累。', mods:{hp:3, atk:3, insight:1, insightPerYear:1, good:6}},
    growth:[
      {ageYears:7, name:'凡骨', desc:'你替人放牛砍柴，却把每一本捡到的破书都翻烂。', fx:{insight:1}},
      {ageYears:16, name:'退婚', desc:'一纸退婚书贴上门，你把它折好收进怀里。', fx:{heart:-2, atk:5}},
      {ageYears:28, name:'残卷', desc:'后山捡到的半卷吐纳法，被你硬生生练出了门道。', fx:{insight:2, hp:6}},
      {ageYears:50, name:'登天', desc:'当年笑你的人开始改口，你却只记得那碗冷掉的粥。', fx:{atk:12, lifespan:15}}
    ],
    nemesis:{name:'谢景行', title:'临川世家少主', desc:'当年亲自送来退婚书的世家天骄，最不愿看见凡骨站到他头上。', lines:['凡人就该守着凡人的本分。','你走到这里，靠的不过是运气……可运气总有用完的一天。']},
    endings:['end_du_duan_wan_gu','end_hong_chen_wen_xin','end_ni_fa_tian_dao'],
    truthHint:'凡骨能逆天，是否说明所谓命格本就是人写上去的？'},
  {id:'qi_yun_zhi_zi', name:'气运之子', epithet:'逢凶化吉，天意垂青', style:'幽默', difficulty:'简单',
    tags:['气运','福缘','夺运'], sagaId:'saga_qi_yun',
    opening:'你出生那日，久旱的镇子下了场透雨，枯井冒泉，连隔壁难产的母牛都顺顺利利下了双胎。庙祝说这孩子命里带福，只有你自己知道，你只是刚好在正确的时候打了个喷嚏。',
    ability:{id:'fu_yuan_shen_hou', name:'福缘深厚', desc:'气运加身：灵石岁入 +30、善缘 +8，绝境中更容易撞见隐藏转机，但会被有心人窥伺。', mods:{stonesPerYear:30, good:8, insight:1, stones:20}},
    growth:[
      {ageYears:6, name:'捡宝', desc:'你摔进山沟，怀里正好压着一枚前人遗落的储物袋。', fx:{stones:30}},
      {ageYears:16, name:'夺运', desc:'你第一次察觉，好运并非没有代价。', fx:{insight:2}},
      {ageYears:30, name:'承福', desc:'你把一部分气运分给旁人，福缘反而更厚。', fx:{good:10, lifespan:12}},
      {ageYears:55, name:'知命', desc:'你终于看清气运背后那只收网的手。', fx:{insight:4, heart:-2}}
    ],
    nemesis:{name:'白无相', title:'夺运道人', desc:'专门猎取气运之子的道人，笑得越和气，下手越狠。', lines:['小友福缘深厚，不如分我一半？','你跑什么？我又不吃人，只借你的运数用用。']},
    endings:['end_da_dao_gui_yi','end_yi_shen_he_dao','end_tian_ji_jin_xie'],
    truthHint:'气运为何能被人夺走？它原本属于谁？'},
  {id:'tian_sha_gu_xing', name:'天煞孤星', epithet:'克亲克友，独照长夜', style:'悲壮', difficulty:'极难',
    tags:['孤星','煞气','弑师'], sagaId:'saga_gu_xing',
    opening:'你满月那夜，家中老狗无故哀鸣而死，祖父连夜请来游方道人。道人只看了一眼襁褓便摇头：天煞孤星，留在家中是害人，带出去是害己。',
    ability:{id:'sha_qi_hu_ji', name:'煞气护体', desc:'孤煞缠身：攻击 +8、气血 +4，独行时更强，但旁人好感难聚、心魔难平。', mods:{atk:8, hp:4, heart:3, good:-6}},
    growth:[
      {ageYears:6, name:'逐村', desc:'你被送到村外破庙，独自学会生火与辨认兽踪。', fx:{hp:4}},
      {ageYears:15, name:'煞刃', desc:'煞气凝成薄刃，夜里连野狗都不敢近身。', fx:{atk:8}},
      {ageYears:28, name:'孤师', desc:'唯一肯收你的师父，却在你最信任他时露了底。', fx:{heart:2, atk:8}},
      {ageYears:55, name:'照夜', desc:'你不再怕孤星之名，反而学会与它同坐。', fx:{atk:12, insight:2}}
    ],
    nemesis:{name:'清虚真人', title:'授业恩师', desc:'把你从破庙领上山的人，也是把你推向劫火的人。', lines:['孤星入命，本就该替人挡劫。','为师养你十年，用你一次，不算过分吧？']},
    endings:['end_wan_gu_gu_xing','end_ju_shi_jie_di','end_du_duan_wan_gu'],
    truthHint:'天煞孤星的命格，究竟是谁替谁写下的挡劫签？'},
  {id:'huang_gu_sheng_ti', name:'荒古圣体', epithet:'气血如炉，短命镇世', style:'热血', difficulty:'困难',
    tags:['圣体','短命','诸天围杀'], sagaId:'saga_sheng_ti',
    opening:'你出生时屋瓦被一层淡金色气血掀开，十里外的圣地长老连夜赶来。他抱着你看了又看，叹道：荒古圣体，万载难出，可惜这世道容不下圣体长大。',
    ability:{id:'qi_xue_ru_lu', name:'气血如炉', desc:'圣体初成：气血 +12、攻击 +8，但寿元被圣体燃烧，岁末需以气血补漏。', mods:{hp:12, atk:8, lifespan:-6, insightPerYear:1}},
    growth:[
      {ageYears:6, name:'异象', desc:'你一拳打裂村口石碑，气血在皮肤下如金浆流动。', fx:{atk:6, hp:6}},
      {ageYears:16, name:'诅咒', desc:'圣体越强，寿元越短，你开始寻续命之法。', fx:{hp:8, lifespan:8}},
      {ageYears:30, name:'破咒', desc:'你以气血冲开圣体枷锁，第一次把命握回手里。', fx:{atk:10, lifespan:12}},
      {ageYears:58, name:'镇世', desc:'金色苦海铺开，你终于有力量替这世道挡一挡。', fx:{atk:16, hp:10}}
    ],
    nemesis:{name:'苍梧', title:'圣殿大祭司', desc:'嘴上尊圣体为祥瑞，暗地里却以圣体精血续自己寿数。', lines:['圣体生来便是为圣殿添灯油的。','你竟想挣脱圣殿的规矩？那便由我亲手熄了你这盏灯。']},
    endings:['end_sheng_ti_zhen_shi','end_du_duan_wan_gu','end_yi_shen_he_dao'],
    truthHint:'圣体为何短命？是天道妒才，还是有人抽走了灯油？'},
  {id:'hei_an_zhi_zun', name:'黑暗至尊', epithet:'生于暗渊，俯瞰光明', style:'悲壮', difficulty:'困难',
    tags:['黑暗','永夜','圣庭'], sagaId:'saga_hei_an',
    opening:'你降生在黑暗禁区的枯井里，井口唯一一线天光在你睁眼时熄了。禁区深处传来铁链拖地的声响，像有什么东西在黑暗里朝你跪下。',
    ability:{id:'an_yuan_bu_mie', name:'暗渊不灭', desc:'黑暗本源护体：气血 +10、攻击 +6，心魔 +4，濒死时暗渊会替你留一口气。', mods:{hp:10, atk:6, heart:4, stonesPerYear:16}},
    growth:[
      {ageYears:6, name:'噬暗', desc:'你能吞下黑暗里的低语，把它们编成自己的影子。', fx:{hp:6, atk:4}},
      {ageYears:16, name:'旧王', desc:'你在禁区深处见到上一任黑暗之主留下的半截王座。', fx:{atk:8, heart:2}},
      {ageYears:30, name:'破暗', desc:'你第一次走到阳光下，发现自己并不怕它。', fx:{insight:2, heart:-2}},
      {ageYears:58, name:'永夜', desc:'黑暗不再催你毁灭，而是等你决定要不要天亮。', fx:{atk:15, hp:8}}
    ],
    nemesis:{name:'曦和', title:'光明圣庭圣女', desc:'背负圣庭千年荣光，认定黑暗必须被彻底净化。', lines:['黑暗里生出的东西，天生就该被烧干净。','你身上没有半点光……可为什么，你没有我想的那样恶？']},
    endings:['end_hei_an_yong_ye','end_mo_zhu_jiang_shi','end_ni_fa_tian_dao'],
    truthHint:'光明与黑暗的界线，是谁画下的？'},
  {id:'mu_hou_hei_shou', name:'幕后黑手', epithet:'不登台，只落子', style:'悬疑', difficulty:'困难',
    tags:['布局','傀儡','天机阁'], sagaId:'saga_mu_hou',
    opening:'你出生在一个连地图都懒得标注的小村，接生婆说你哭声太小，将来怕是成不了大事。她不知道，你三岁那年就已经学会用一块糖让两个货郎替你去探山路。',
    ability:{id:'zhi_qi_zhi_yan', name:'执棋之眼', desc:'擅观人心与暗线：悟性 +3，隐藏条件更容易被你看见，蝴蝶效应来得更早，但明面上的名望难攒。', mods:{insight:3, heart:-1, stonesPerYear:24, good:-3}},
    growth:[
      {ageYears:7, name:'落子', desc:'你用半块饼换来一个乞儿替你盯梢，第一次尝到布局的滋味。', fx:{insight:2}},
      {ageYears:17, name:'布线', desc:'你在三座城各留了一条暗线，彼此不知道对方存在。', fx:{stones:30, insight:2}},
      {ageYears:32, name:'执棋', desc:'你终于坐到了棋桌旁，看清对面那只手。', fx:{insight:4, atk:6}},
      {ageYears:58, name:'收局', desc:'满盘棋子各归其位，你只差最后一步。', fx:{insight:4, lifespan:16}}
    ],
    nemesis:{name:'司命', title:'天机阁主', desc:'同样藏在幕后的人，只是他替天执棋，你替自己执棋。', lines:['你以为你在布局？这棋盘本就是我的。','有意思，棋子居然开始看棋谱了。']},
    endings:['end_mu_hou_zhi_qi','end_tian_ji_jin_xie','end_ni_fa_tian_dao'],
    truthHint:'棋盘之外，是否还有一双看棋的眼睛？'},
  {id:'jian_tai_jiang_shi', name:'剑胎降世', epithet:'生而为剑，问锋于天', style:'热血', difficulty:'普通',
    tags:['剑胎','剑冢','弑师'], sagaId:'saga_jian_tai',
    opening:'你出生时没有哭，产房里却响起一声清越剑鸣。接生婆吓得打翻了铜盆，只见你掌心浮着一道细如发丝的剑纹。',
    ability:{id:'xian_tian_jian_tai', name:'先天剑胎', desc:'剑胎天成：攻击 +10、破境更利，剑道抉择常有隐藏解法，但锋芒太盛易招妒恨。', mods:{atk:10, insight:1, breakBonus:0.05, good:-2}},
    growth:[
      {ageYears:6, name:'认剑', desc:'你随手折下的竹枝，能把院中青石劈出半寸剑痕。', fx:{atk:5}},
      {ageYears:15, name:'剑冢', desc:'剑冢万剑齐鸣，有一柄断剑自己飞进了你手里。', fx:{atk:9}},
      {ageYears:29, name:'问锋', desc:'你开始明白，剑太快未必是好事。', fx:{insight:2, atk:8}},
      {ageYears:55, name:'开天', desc:'剑胎与道心合一，你终于知道这一剑该朝哪里劈。', fx:{atk:16, lifespan:12}}
    ],
    nemesis:{name:'燕无归', title:'剑冢守墓人', desc:'守了剑冢三百年的老人，最恨有人把剑当成自己的东西。', lines:['剑是凶器，不是给你扬名的玩意儿。','你手里的剑在哭，你听不见吗？']},
    endings:['end_jian_kai_tian_men','end_wan_gu_gu_xing','end_jian_nu_shi_zhu'],
    truthHint:'剑胎降世，究竟是天生，还是有人把剑魂塞进了轮回？'},
  {id:'dan_ding_qi_tu', name:'丹鼎弃徒', epithet:'裂炉不弃，丹火重燃', style:'温情', difficulty:'普通',
    tags:['丹道','弃徒','毒医'], sagaId:'saga_dan_ding',
    opening:'你被逐出丹宗那日，师父把一只裂了口的旧丹炉扔出门外，说你这辈子炼不出三品以上的丹。你抱着裂炉在雨里站了半宿，炉膛里竟自己亮起一点火星。',
    ability:{id:'bu_mie_dan_huo', name:'不灭丹火', desc:'丹火认主：气血 +4、心魔 -2，岁末可炼出一炉养身药，丹毒与伤势恢复更快。', mods:{hp:4, heart:-2, insightPerYear:1, stonesPerYear:20}},
    growth:[
      {ageYears:7, name:'拾药', desc:'你在药铺后巷认药，能闭眼分出三十种草性。', fx:{insight:2}},
      {ageYears:16, name:'裂炉', desc:'裂炉反而透气，你炼出了第一炉没人见过的丹。', fx:{hp:6, insight:1}},
      {ageYears:30, name:'毒丹', desc:'你以毒草入丹，救回了一个被药王谷判了死期的人。', fx:{insight:3, good:8}},
      {ageYears:55, name:'丹心', desc:'丹火不再只是火，成了你与人间的牵连。', fx:{lifespan:18, hp:8}}
    ],
    nemesis:{name:'苏九鼎', title:'丹宗宗主', desc:'当年把你逐出山门的人，如今最怕你的丹方传遍天下。', lines:['丹道讲究正统，你那口裂炉炼出来的东西，也配叫丹？','你这丹方……是从哪里偷来的？']},
    endings:['end_dan_ding_chang_sheng','end_du_gu_yi_xian','end_hong_chen_wen_xin'],
    truthHint:'丹炉能续人命，却为何续不了这天地逐渐冷掉的灵气？'},
  {id:'yao_zu_xue_mai', name:'妖族血脉', epithet:'半人半妖，两族不容', style:'悲壮', difficulty:'困难',
    tags:['半妖','妖域','猎妖司'], sagaId:'saga_yao_zu',
    opening:'你七岁那年发了一场高热，额角生出两枚小小的青鳞。村人举着火把围住院子，母亲把你从后窗推出去，说往北走，别回头。',
    ability:{id:'wan_shou_ting_ling', name:'万兽听令', desc:'妖血觉醒：气血 +6、攻击 +4，野兽与灵宠亲近，山林中直觉敏锐，但人族城镇多有排斥。', mods:{hp:6, atk:4, good:-4, insight:1}},
    growth:[
      {ageYears:7, name:'青鳞', desc:'你躲进北山，第一次听懂了狼群的低语。', fx:{hp:4}},
      {ageYears:16, name:'归域', desc:'妖域使者认出你的血脉，把你带进万妖原。', fx:{atk:7, hp:4}},
      {ageYears:30, name:'两难', desc:'人族的恩与妖族的血同时压在你肩上。', fx:{insight:2, heart:1}},
      {ageYears:58, name:'共主', desc:'你终于有资格替两族画一条都能走的界线。', fx:{atk:12, lifespan:15}}
    ],
    nemesis:{name:'陆沉', title:'猎妖司指挥使', desc:'追猎半妖二十年，手上沾过太多不该沾的血。', lines:['半妖就是半妖，留着迟早成祸。','你护着人族的时候，可想过妖族怎么看你？']},
    endings:['end_yao_zu_gong_zhu','end_ju_shi_jie_di','end_hong_chen_wen_xin'],
    truthHint:'人妖本同源，是谁先把界线刻进了骨头里？'},
  {id:'long_zu_yi_mai', name:'龙族遗脉', epithet:'角隐于额，血归于海', style:'悲壮', difficulty:'困难',
    tags:['龙血','屠龙侯','四海'], sagaId:'saga_long_zu',
    opening:'你出生时额角有两道浅浅的凸起，稳婆以为是胎记。只有父亲在灯下看了很久，第二天便把家搬到了离海最近的小镇。',
    ability:{id:'zhen_long_xue_mai', name:'真龙血脉', desc:'龙血护身：气血 +14、寿元 +10，海中与水域行动如履平地，但龙血气味会引来屠龙者。', mods:{hp:14, lifespan:10, atk:4, heart:1}},
    growth:[
      {ageYears:7, name:'显角', desc:'你落水不沉，额角在月下隐隐发亮。', fx:{hp:6}},
      {ageYears:16, name:'抽血', desc:'屠龙侯的人找上门，抽走了你半碗龙血。', fx:{hp:6, atk:5, heart:2}},
      {ageYears:31, name:'龙宫', desc:'你在东海深处找到龙族旧宫，听见祖龙残魂。', fx:{atk:8, lifespan:10}},
      {ageYears:58, name:'归海', desc:'四海潮汐开始随你的呼吸起落。', fx:{hp:10, atk:10}}
    ],
    nemesis:{name:'姜屠', title:'屠龙侯', desc:'世代以猎龙为业的侯爷，龙血是他延寿与权势的根。', lines:['龙血入药，可延寿三十年。你该庆幸自己还活着。','四海无龙久矣——今日便由本侯补上这一笔。']},
    endings:['end_long_gui_cang_hai','end_du_duan_wan_gu','end_sheng_ti_zhen_shi'],
    truthHint:'龙族为何绝迹？是屠龙者太强，还是四海之下藏着别的东西？'},
  {id:'han_men_shu_sheng', name:'寒门书生', epithet:'一纸文章，可问苍生', style:'温情', difficulty:'普通',
    tags:['儒道','寒门','朝堂'], sagaId:'saga_ru_dao',
    opening:'你出生那年家里穷得只剩一摞旧书。父亲把书垫在你摇篮底下，说：家里没什么能传给你的，就传你几个字。',
    ability:{id:'hao_ran_zheng_qi', name:'浩然正气', desc:'读书养气：心魔 -3、悟性 +2，善缘更易积累，面对威压与幻术时道心更稳。', mods:{heart:-3, insight:2, good:8, stonesPerYear:12}},
    growth:[
      {ageYears:7, name:'夜读', desc:'你借月光读完了半部残经，字句在识海里自己排成行。', fx:{insight:2}},
      {ageYears:16, name:'入道', desc:'你第一次写出让恶霸当场色变的文章。', fx:{insight:2, heart:-1}},
      {ageYears:30, name:'论战', desc:'朝堂之上，你以一字压住满殿喧哗。', fx:{insight:3, good:8}},
      {ageYears:55, name:'济世', desc:'你的字被刻进城门，也刻进了很多人的心里。', fx:{lifespan:14, good:10}}
    ],
    nemesis:{name:'孔墨', title:'当朝太傅', desc:'把持文脉与科举的巨儒，最恨寒门子弟不按他的文章说话。', lines:['寒门子弟，读两本书便敢议天下？','你这篇文章……若是老夫写的，该多好。']},
    endings:['end_ru_dao_ji_shi','end_hong_chen_wen_xin','end_yi_shen_he_dao'],
    truthHint:'圣人言天道，可圣人自己见过天吗？'},
  {id:'du_ming_san_xiu', name:'赌命散修', epithet:'无门无派，命押桌上', style:'幽默', difficulty:'普通',
    tags:['散修','赌坊','独行'], sagaId:'saga_du_ming',
    opening:'你出生在赌坊后院的柴房里，母亲生你前还替人押了最后一把大小。你落地时骰盅刚好揭开，满堂哄笑里有人说了句：这小子命硬，一出生就替我们赢了钱。',
    ability:{id:'du_ming_gu_zhu', name:'赌命孤注', desc:'散修野路子：灵石 +25、悟性 +1，绝境中常能搏出意外转机，但心魔与风险也更高。', mods:{stones:25, insight:1, heart:1, atk:4}},
    growth:[
      {ageYears:7, name:'押注', desc:'你替赌坊跑腿，学会了看人脸色也学会了看骰子。', fx:{insight:1, stones:15}},
      {ageYears:16, name:'残图', desc:'你押上全部身家，赢来半张藏宝残图。', fx:{stones:20, atk:4}},
      {ageYears:30, name:'独行', desc:'无门无派的你，终于有了让大宗门忌惮的本钱。', fx:{atk:8, insight:2}},
      {ageYears:55, name:'自在', desc:'你不再赌命，因为命已经握在自己手里。', fx:{lifespan:14, atk:8}}
    ],
    nemesis:{name:'钱无算', title:'万宝楼少主', desc:'开遍诸城的赌坊少主，认定散修的命都是可以标价的筹码。', lines:['散修的命最便宜，也最好赢。','你赢了我三局……第四局，我押你的命。']},
    endings:['end_san_xiu_zi_zai','end_ju_shi_jie_di','end_ni_fa_tian_dao'],
    truthHint:'赌桌上输赢有数，那命数是谁在坐庄？'},
  {id:'qi_ling_zhuan_sheng', name:'器灵转生', epithet:'剑魂入世，问谁是主', style:'悲壮', difficulty:'困难',
    tags:['器灵','铸剑','旧主'], sagaId:'saga_qi_ling',
    opening:'你记得自己曾是一柄剑。铸剑的火、饮过的血、握过你的手，都比这一世的襁褓更清楚。直到有人把你抱起来，你才第一次听见自己的心跳。',
    ability:{id:'bai_qi_tong_ling', name:'百器通灵', desc:'器灵转生：攻击 +8、悟性 +1，天下兵刃皆愿与你亲近，但旧主执念常扰心神。', mods:{atk:8, insight:1, heart:1, stonesPerYear:14}},
    growth:[
      {ageYears:7, name:'识铁', desc:'你摸一摸农具，就知道它锻过几次火。', fx:{atk:4}},
      {ageYears:16, name:'寻体', desc:'你找到前世那柄断剑的剑柄，掌心传来熟悉的颤。', fx:{atk:8, heart:1}},
      {ageYears:30, name:'问主', desc:'旧主的执念找上门来，要你重新归鞘。', fx:{insight:3, heart:-1}},
      {ageYears:55, name:'自由', desc:'你终于分清了「被握住」与「被珍惜」。', fx:{atk:14, lifespan:12}}
    ],
    nemesis:{name:'欧冶寒', title:'铸剑山庄庄主', desc:'追捕逃逸器灵三十年的铸剑师，认为器灵生来就该属于剑炉。', lines:['器灵就该在剑里，跑出来成何体统？','你既是剑，便该认一个主人。我来替你选。']},
    endings:['end_qi_ling_yong_heng','end_jian_kai_tian_men','end_jian_nu_shi_zhu'],
    truthHint:'器灵有了人心，那人心又是谁铸出来的？'},
  {id:'zhen_dao_qiu_tu', name:'阵道囚徒', epithet:'身是阵眼，心是破口', style:'悬疑', difficulty:'困难',
    tags:['阵道','囚阵','天阵宗'], sagaId:'saga_zhen_dao',
    opening:'你出生在一座不知名的大阵里。母亲临盆那夜阵纹大亮，整座山腹的灵石都在为你让路。接生婆说你是阵眼里生出来的孩子，这辈子都走不出这座阵。',
    ability:{id:'zhen_yan_tian_cheng', name:'阵眼天成', desc:'生而为阵眼：悟性 +3、气血 +4，困阵与防御手段信手拈来，但心魔随阵势反噬。', mods:{insight:3, hp:4, heart:1, stonesPerYear:16}},
    growth:[
      {ageYears:7, name:'识纹', desc:'你闭着眼也能画出屋梁上的旧阵纹。', fx:{insight:2}},
      {ageYears:16, name:'破阵', desc:'你第一次走出山腹大阵，回头看见阵纹如潮退去。', fx:{insight:2, hp:5}},
      {ageYears:31, name:'阵狱', desc:'你被天阵宗关进阵狱，却在狱中把万阵读了个遍。', fx:{insight:4, atk:6}},
      {ageYears:58, name:'锁天', desc:'你抬手便能布下一座笼罩半城的阵。', fx:{insight:3, lifespan:12}}
    ],
    nemesis:{name:'公输寂', title:'天阵宗宗主', desc:'布下囚阵困你半生的人，坚信阵道就该由天阵宗独占。', lines:['阵眼里生出来的东西，也该一辈子留在阵里。','你竟把阵狱当成了书房……倒是我小瞧了你。']},
    endings:['end_zhen_suo_zhu_tian','end_yi_shen_he_dao','end_mu_hou_zhi_qi'],
    truthHint:'天地会不会也是一座大阵？阵眼又在哪里？'},
  {id:'tian_ji_mang_zhe', name:'天机盲者', epithet:'目不能视，心可见命', style:'悬疑', difficulty:'困难',
    tags:['盲眼','天机','天道骗局'], sagaId:'saga_tian_ji',
    opening:'你生来没有瞳仁，接生婆说这孩子看不见人世。可你三岁那年指着门外说：今天来提亲的那个人，袖子里藏着刀。果然被你说中了。',
    ability:{id:'xin_yan_guan_ming', name:'心眼观命', desc:'心眼通明：悟性 +4、心魔 -1，更容易看见隐藏条件与因果线，但天机反噬会折损气血。', mods:{insight:4, heart:-1, hp:-2, stonesPerYear:14}},
    growth:[
      {ageYears:7, name:'心眼', desc:'你在黑暗里看见无数细线，每一根都连着一个人的明天。', fx:{insight:2}},
      {ageYears:16, name:'窥线', desc:'你第一次看见自己的命线，上面竟有别人落笔的痕迹。', fx:{insight:3, heart:1}},
      {ageYears:30, name:'泄机', desc:'你忍不住把看见的天机告诉了一个不该知道的人。', fx:{insight:2, hp:-4}},
      {ageYears:58, name:'问天', desc:'你终于摸到了那张写满安排的纸。', fx:{insight:5, lifespan:10}}
    ],
    nemesis:{name:'无妄', title:'天机阁首座', desc:'掌天机阁百年，最忌有人看见他看不见的东西。', lines:['盲人该安分守己，看得太多，眼珠子会保不住。','你看见了什么？说一半，留一半，我饶你不死。']},
    endings:['end_tian_ji_jin_xie','end_po_ju_zhe','end_yi_shen_he_dao'],
    truthHint:'命线是天生，还是有人一根根牵上去的？'},
  {id:'you_ming_yin_lu', name:'幽冥引路人', epithet:'一盏引魂灯，半本生死簿', style:'悬疑', difficulty:'困难',
    tags:['幽冥','阴阳眼','生死簿'], sagaId:'saga_you_ming',
    opening:'你出生那夜，家里点的长明灯自己转成了青色。接生婆吓得夺门而出，只有隔壁赶尸的老头站在门口，说：又来了一个能看见路的。',
    ability:{id:'yin_yang_tong_you', name:'阴阳通幽', desc:'阴阳眼通：心魔 -2、悟性 +2，可与亡魂交易，濒死时更容易被幽冥放回，但活人阳气偏弱。', mods:{heart:-2, insight:2, hp:-3, stonesPerYear:18}},
    growth:[
      {ageYears:7, name:'见魂', desc:'你替村口溺死的孩子指了回家的路。', fx:{insight:2}},
      {ageYears:16, name:'引路', desc:'你接过老赶尸人的引魂灯，开始渡亡魂过境。', fx:{insight:2, heart:-1}},
      {ageYears:30, name:'残页', desc:'你在幽冥旧司翻到半页生死簿，上面有你自己的名字。', fx:{insight:3, hp:4}},
      {ageYears:58, name:'掌灯', desc:'幽冥的风开始听你的号令。', fx:{lifespan:16, atk:8}}
    ],
    nemesis:{name:'崔珏', title:'幽冥判官', desc:'执笔断魂的旧判官，绝不允许活人插手生死簿。', lines:['阳寿未尽？我看未必。我说尽了，便尽了。','你改了生死簿，可知改一个字要拿什么来填？']},
    endings:['end_you_ming_zhu_zai','end_lun_hui_bai_du','end_mo_zhu_jiang_shi'],
    truthHint:'生死簿上的名字，为何会被反复涂改？'},
  {id:'kui_lei_shi', name:'傀儡师', epithet:'千丝在手，不敢牵故人', style:'悬疑', difficulty:'困难',
    tags:['傀儡','旧爱','千丝'], sagaId:'saga_kui_lei',
    opening:'你出生在傀儡门后山的小木屋里，满屋木偶在你哭第一声时齐齐转头。师父把一截细如发丝的天蚕丝系在你腕上，说：牵得动别人，未必牵得动自己。',
    ability:{id:'qian_si_fu_ming', name:'千丝缚命', desc:'千丝护身：攻击 +5、悟性 +2，可替死一次，但心魔随牵丝反噬，难以全然信任旁人。', mods:{atk:5, insight:2, heart:2, hp:4}},
    growth:[
      {ageYears:7, name:'木偶', desc:'你刻的第一个木偶会替你端水，只是端得不太稳。', fx:{insight:1}},
      {ageYears:16, name:'禁术', desc:'你第一次看见师父以活人炼傀，腕上的丝忽然发冷。', fx:{atk:6, heart:2}},
      {ageYears:30, name:'旧爱', desc:'旧爱被人炼成傀送来，你必须在丝线与她之间做选择。', fx:{insight:3, heart:-1}},
      {ageYears:55, name:'放线', desc:'你终于学会松开手里的丝，让木偶自己走一步。', fx:{insight:3, atk:10}}
    ],
    nemesis:{name:'机关老人', title:'傀儡门主', desc:'创立以人炼傀禁术的师祖，认为人心也不过是一根更细的丝。', lines:['人心易变，不如木心听话。','你腕上的丝是我系的，你逃不出我的指间。']},
    endings:['end_kui_lei_ren_jian','end_mu_hou_zhi_qi','end_wan_gu_gu_xing'],
    truthHint:'若众生都被看不见的丝牵着，那执丝的手在哪？'},
  {id:'du_gu_yi_xian', name:'毒骨医仙', epithet:'一手毒草，一手回春', style:'温情', difficulty:'普通',
    tags:['毒体','药王谷','瘟疫'], sagaId:'saga_du_gu',
    opening:'你出生时满身青紫，药王谷的稳婆吓得后退三步。你母亲却把你抱紧，说：毒不毒的不打紧，能活下来就好。',
    ability:{id:'wan_du_bu_qin', name:'万毒不侵', desc:'毒体天成：心魔 -2、气血 +5，百毒不侵且疗伤更快，但被正统丹师视作异类。', mods:{heart:-2, hp:5, insight:1, good:4}},
    growth:[
      {ageYears:7, name:'试毒', desc:'你误食毒果却只是睡了一觉，醒来觉得身子更轻。', fx:{hp:5}},
      {ageYears:16, name:'以毒救人', desc:'你以毒草退了一名老妇的高热，第一次听见有人叫你小大夫。', fx:{good:8, insight:2}},
      {ageYears:30, name:'瘟疫', desc:'瘟疫蔓延三城，你背着药篓独自走进疫区。', fx:{good:12, insight:2, hp:4}},
      {ageYears:55, name:'医心', desc:'毒骨与医心终于不再相争。', fx:{lifespan:16, good:10}}
    ],
    nemesis:{name:'华无咎', title:'药王谷谷主', desc:'执掌天下药典的谷主，容不下一个毒体女子坏药王谷的规矩。', lines:['毒体不配行医，你救的人早晚会变成祸。','你这方子……以毒攻毒，简直离经叛道！']},
    endings:['end_du_gu_yi_xian','end_dan_ding_chang_sheng','end_hong_chen_wen_xin'],
    truthHint:'药能救人，可天地间那股越来越淡的灵气，谁来救？'},
  {id:'zhe_xian_gui_wei', name:'谪仙归位', epithet:'自云端跌落，在人间学做人', style:'悲壮', difficulty:'普通',
    tags:['谪仙','仙骨','归位'], sagaId:'saga_zhe_xian',
    opening:'你出生那夜，一颗流星坠进产房后的老井。你身上带着一块温热的仙骨碎片，哭起来却和寻常婴儿没有两样。',
    ability:{id:'zhe_xian_can_hui', name:'谪仙残辉', desc:'仙骨残辉：悟性 +3、寿元 +8，破境更稳，但上界气息会引来追索者。', mods:{insight:3, lifespan:8, breakBonus:0.04, stonesPerYear:16}},
    growth:[
      {ageYears:7, name:'坠尘', desc:'你总梦见自己站在很高的地方，脚下是望不到底的云。', fx:{insight:2}},
      {ageYears:16, name:'封骨', desc:'仙骨被一道旧印封住，你开始学着用凡人的方式走路。', fx:{hp:5, insight:1}},
      {ageYears:30, name:'冷暖', desc:'你在人间吃过苦，也受过一饭之恩，仙心第一次有了温度。', fx:{good:10, heart:-2}},
      {ageYears:55, name:'归位', desc:'上界仙光来接你，你却在门前停了一停。', fx:{insight:3, lifespan:15}}
    ],
    nemesis:{name:'凌霄', title:'上界天使', desc:'奉命下界收回谪仙残魂，视人间情义为拖累。', lines:['仙凡有别，你眷恋这泥地，只会脏了仙骨。','归位吧，人间不值得你回头。']},
    endings:['end_zhe_xian_gui_wei','end_yi_shen_he_dao','end_hong_chen_wen_xin'],
    truthHint:'上界为何急着收回谪仙？仙殿里到底藏着什么？'},
  {id:'lun_hui_bai_du', name:'轮回摆渡人', epithet:'忘川一叶舟，渡尽不肯散的魂', style:'温情', difficulty:'困难',
    tags:['忘川','摆渡','轮回真相'], sagaId:'saga_lun_hui',
    opening:'你出生在忘川河畔的一座破亭里，睁眼时看见河面漂着无数盏将熄未熄的灯。撑船的老人把竹篙递给你，说：这一趟，该你撑了。',
    ability:{id:'wang_chuan_bai_du', name:'忘川摆渡', desc:'摆渡人传承：悟性 +3、心魔 -2，前世残忆更容易留存，真相碎片收集更快，但阳世牵挂偏薄。', mods:{insight:3, heart:-2, hp:-2, good:6, insightPerYear:1}},
    growth:[
      {ageYears:7, name:'见灯', desc:'你能看见每个人身上那盏灯的明暗。', fx:{insight:2}},
      {ageYears:16, name:'撑篙', desc:'你第一次独自撑船渡魂，听见他们讲各自放不下的人。', fx:{good:8, insight:1}},
      {ageYears:30, name:'识炉', desc:'你发现忘川下游的水纹，像极了一座巨大丹炉的炉壁。', fx:{insight:3, heart:1}},
      {ageYears:58, name:'逆流', desc:'你调转船头，第一次朝忘川上游撑去。', fx:{insight:4, lifespan:12}}
    ],
    nemesis:{name:'无渡', title:'忘川河神', desc:'守了忘川千年的河神，不许任何摆渡人追问河流尽头。', lines:['摆渡便摆渡，问那么多做什么？','河的下游不是你该去的地方。']},
    endings:['end_lun_hui_bai_du','end_po_ju_zhe','end_ni_fa_tian_dao'],
    truthHint:'忘川流向下游，魂魄被送去了哪里？'}
);

/* 既有 v7 剧情模板与蝴蝶效应映射 */
D.plotButterflies = {
  'p_child_fever:0':{id:'bf_saved_child', delayMonths:1440},
  'p_old_enemy:2':{id:'bf_spared_enemy', delayMonths:1200},
  'p_child_words:0':{id:'bf_gifted_manual', delayMonths:240},
  'p_youth_debt:0':{id:'bf_old_debt', delayMonths:120},
  'p_teen_rain:1':{id:'bf_rain_kindness', delayMonths:180},
  'p_teen_letter:2':{id:'bf_letter_secret', delayMonths:96},
  'p_adult_trade:0':{id:'bf_merchant_road', delayMonths:72},
  'p_adult_omen:0':{id:'bf_river_rescue', delayMonths:150}
};
})();
