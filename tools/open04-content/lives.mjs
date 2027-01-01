export default {
  lives: [
    {
      id: 'xian_di_zhuan_shi', name: '仙帝转世', epithet: '帝火蒙尘，再问人间', style: '悲壮', difficulty: '困难',
      tags: ['帝魂', '旧部', '仙庭', '转世'], sagaId: 'saga_xian_di',
      opening: '你出生在腊月最冷的一夜，屋里只有半盏油灯。你没有哭，只睁眼望着梁上被火光映出的旧影，像在认一座早已不属于你的宫殿。灯芯爆了一下，你才发出第一声啼哭。',
      ability: { id: 'di_huo', name: '帝火余烬', desc: '识海深处留着一星前世帝火：悟性 +2、心魔 -2，每年自悟一段帝经残意，破境更稳，旧部供奉也会在岁末悄然送到。', mods: { insight: 2, heart: -2, stonesPerYear: 18, insightPerYear: 1, breakBonus: 0.06 } },
      growth: [
        { ageYears: 6, name: '蒙尘', desc: '你总梦见一座空殿：玉阶生尘，殿门半掩，有个模糊的身影背对你坐着。醒来后，你比同龄孩子更早学会看人眉宇间的惧色。', fx: { insight: 2 } },
        { ageYears: 16, name: '识火', desc: '识海里的火苗能离体三息，灼退寻常幻术；每次动用后，眉间都会多一道压不住的戾气。', fx: { atk: 6, heart: -2 } },
        { ageYears: 30, name: '燃魂', desc: '前世残念与今生道心终于合流，帝火不再灼心，反而开始替你续上被旧伤截断的寿数。', fx: { insight: 3, lifespan: 15 } },
        { ageYears: 60, name: '归位', desc: '你不再刻意收束气息，帝威自生；散落诸天的旧部循着那点火光，一个个找到了门前。', fx: { atk: 12, lifespan: 20 } }
      ],
      nemesis: {
        name: '玄澈', title: '天枢仙君',
        desc: '当年在天阶尽头一剑斩断你帝途的人。他守了空悬的帝座百年，比谁都清楚那位置底下压着什么，所以也比谁都怕你回来。',
        lines: ['帝座空了一百年，我替你守得够久了。', '你若真打算回来，先别急着谢我——赢过我这一剑再说。', '当年那一剑，我斩的不是你，是你身后那条会把所有人拖下去的路。']
      },
      endings: ['end_xian_di_gui_lai', 'end_du_duan_wan_gu', 'end_yi_shen_he_dao'],
      truthHint: '坐得最高的位置，也许只是替别人看守的牢笼。'
    },
    {
      id: 'tian_sheng_fei_ti', name: '天生废体', epithet: '百脉俱断，药毒为骨', style: '热血', difficulty: '极难',
      tags: ['废体', '药毒', '炼体', '逆袭'], sagaId: 'saga_fei_ti',
      opening: '你出生时没有灵根，稳婆把襁褓递出去，屋里静得能听见灶膛里柴火塌下去的声音。父亲连夜去镇上请郎中，回来时药箱上还沾着雨，你却已经自己翻了个身。',
      ability: { id: 'bai_mai_gui_xu', name: '百脉归墟', desc: '灵脉虽断，百草与药毒却能在你骨血里化力：气血 +6、心魔 +1，破境受阻也能硬闯，每年自悟一分药性，岁末靠替人辨药攒下些灵石。', mods: { hp: 6, heart: 1, insightPerYear: 1, stonesPerYear: 10 } },
      growth: [
        { ageYears: 7, name: '试药', desc: '你替药铺尝新采的草根，舌头麻过三回，慢慢分清了哪一味救命、哪一味要命。', fx: { hp: 8, insight: 1 } },
        { ageYears: 17, name: '毒骨', desc: '断脉之间结出一层青黑的毒茧，寻常修士一掌拍下来，反倒被震得掌心发麻。', fx: { atk: 8, hp: 6 } },
        { ageYears: 32, name: '归墟', desc: '百脉尽断的地方成了一处空谷，旁人练不进去的药力与煞气，在你体内反而各归其位。', fx: { insight: 3, atk: 10 } },
        { ageYears: 55, name: '问天', desc: '你站在宗门最高的石阶上，风把旧衣吹得猎猎作响。当年断言你活不过十岁的人，如今隔着人群向你低头。', fx: { atk: 14, lifespan: 18 } }
      ],
      nemesis: {
        name: '柳含章', title: '青云宗首座',
        desc: '当年在测灵台前断言你此生无缘修行的宗门首座。他一生看人极准，偏偏在你身上看走了眼，所以最怕你站到高处。',
        lines: ['废体就是废体，别拿命去赌一个笑话。', '你竟真走到了这里……那便更不能留你。', '不是我容不下你，是这世道的规矩容不下一个例外。']
      },
      endings: ['end_ni_fa_tian_dao', 'end_da_dao_gui_yi', 'end_fan_ren_zhong_lao'],
      truthHint: '若命格真是天定，断脉之身为何还能走到这里？'
    },
    {
      id: 'mie_zu_yi_gu', name: '灭族遗孤', epithet: '血夜藏锋，余烬问仇', style: '悲壮', difficulty: '困难',
      tags: ['血仇', '旧仆', '灭族令', '隐姓'], sagaId: 'saga_mie_zu',
      opening: '那一夜火从祠堂烧到后院，你被塞进柴房最底层的暗格。木板合上之前，母亲把一枚带血的铜扣塞进你手心，嘴唇动了动，没让你听见声音。',
      ability: { id: 'xue_qi_can_hen', name: '血契残痕', desc: '血脉里留着灭门夜的气息：气血 +4、攻击 +4，对仇敌与宿敌出手更狠；旧仆暗中接济，岁末有些灵石入账，只是心魔难消。', mods: { hp: 4, atk: 4, heart: 2, stonesPerYear: 8 } },
      growth: [
        { ageYears: 6, name: '藏锋', desc: '你学会了在柴堆里屏住呼吸，也学会了把每一张路过的脸记在心里。', fx: { insight: 1, hp: 4 } },
        { ageYears: 15, name: '旧仆', desc: '老仆在后山教你第一式刀法，刀柄缠布下露出半道旧族纹，他说等你练熟了再给你看全貌。', fx: { atk: 8 } },
        { ageYears: 28, name: '寻令', desc: '你顺着当年那枚朱印一路查下去，发现盖印的竟是一座香火极盛的正道仙门。', fx: { atk: 10, insight: 2 } },
        { ageYears: 50, name: '血偿', desc: '仇恨不再拽着你的手腕，刀却比从前更快；你终于分得清何时该出刀，何时该收鞘。', fx: { atk: 14, heart: -2 } }
      ],
      nemesis: {
        name: '顾长夜', title: '玄天宗执法长老',
        desc: '当年带队踏进你家祠堂、亲手落下灭族令的人。如今他坐在执法堂最高的位子上，最怕有人提起那夜的火光。',
        lines: ['斩草要除根，当年是我心软了。', '你身上那股血味……你姓什么？', '别怪我，令不是我下的，我只是照章办事。']
      },
      endings: ['end_ju_shi_jie_di', 'end_du_duan_wan_gu', 'end_hong_chen_wen_xin'],
      truthHint: '一道灭族令上，为何同时盖着仙门与仙庭两枚印？'
    },
    {
      id: 'mo_dao_sheng_zi', name: '魔道圣子', epithet: '魔种入骨，问心于刃', style: '热血', difficulty: '困难',
      tags: ['魔宫', '吞魔功', '魔种', '仙魔之争'], sagaId: 'saga_mo_dao',
      opening: '你降生在魔宫最深处的血池旁，池水黏稠，冒着细小的泡。大长老用两指把一枚冰凉的魔种按进你眉心，没有多说，只让旁边掌灯的人把灯芯剪亮些。',
      ability: { id: 'tun_tian_mo_gong', name: '吞天魔功', desc: '吞天魔功在经脉里扎了根：攻击 +6、气血 +4，心魔涨得比旁人快，却能化作实打实的战力；魔宫例钱岁末自来。', mods: { atk: 6, hp: 4, heart: 3, stonesPerYear: 22 } },
      growth: [
        { ageYears: 6, name: '魔种', desc: '魔种在丹田悄悄生了根，夜里你开始听得见血池底下那些含糊的低语。', fx: { atk: 4 } },
        { ageYears: 16, name: '吞煞', desc: '你硬吞下一缕魔煞，经脉被撕开又重接，痛得整夜咬着木枕，却觉出体内多了一股狠劲。', fx: { atk: 8, hp: 6 } },
        { ageYears: 30, name: '问心', desc: '魔宫试炼把你逼到镜前，你第一次看清自己心里那团火：它烧的是规矩，不是无辜人。', fx: { insight: 3, heart: -3 } },
        { ageYears: 58, name: '圣魔', desc: '魔道走到极处，你抬头望见与仙道相同的尽头，忽然明白两条路原来都通向同一个问题。', fx: { atk: 15, lifespan: 20 } }
      ],
      nemesis: {
        name: '夜无咎', title: '魔宫大长老',
        desc: '把魔种按进你眉心的人。他扶过三任宫主，也亲手送走过其中两位，从没打算让你安稳坐上那张椅子。',
        lines: ['魔种是我给的，什么时候收回来，也由我说了算。', '你竟把魔功练成了这般模样……倒真像当年的宫主。', '别急着谢我。先想想，你坐上去之后，还听不听我的话。']
      },
      endings: ['end_mo_zhu_jiang_shi', 'end_mie_shi_mo_zun', 'end_ni_fa_tian_dao'],
      truthHint: '仙与魔都在这片天地里争渡，谁在岸上收网？'
    },
    {
      id: 'fan_ren_ni_xi', name: '凡人逆袭', epithet: '无根凡骨，偏要登天', style: '热血', difficulty: '普通',
      tags: ['凡骨', '退婚', '天骄台', '死磕'], sagaId: 'saga_fan_ren',
      opening: '测灵盘在你掌心连暗三次，围观的人笑着散开，半条街又恢复了叫卖声。你攥着那块冰凉的石头还没动，人群外有个穿绸衣的管事咳了一声，手里捏着一封折得齐整的红帖。',
      ability: { id: 'fan_xin_bu_mie', name: '凡心不灭', desc: '没有灵根，只有一股不肯认输的心气：气血 +3、攻击 +3、悟性 +1，每年自悟一点修行门道，待人实在，善缘也攒得快。', mods: { hp: 3, atk: 3, insight: 1, insightPerYear: 1, good: 6 } },
      growth: [
        { ageYears: 7, name: '凡骨', desc: '你替人放牛砍柴，捡到半本缺页的旧书也当宝贝，夜里就着灶火一页页翻到卷边。', fx: { insight: 1 } },
        { ageYears: 16, name: '退婚', desc: '红帖被原样退回来那天，你没吵也没闹，只把它折好收进怀里，转身去后山多劈了一担柴。', fx: { heart: -2, atk: 5 } },
        { ageYears: 28, name: '残卷', desc: '后山捡到的半卷吐纳法缺了大半口诀，你靠着一遍遍试错，硬是把气息理顺了。', fx: { insight: 2, hp: 6 } },
        { ageYears: 50, name: '登天', desc: '当年笑过你的人开始改口，你却没怎么放在心上；你只记得许多年前那碗冷掉的粥，和递粥人手上的裂口。', fx: { atk: 12, lifespan: 15 } }
      ],
      nemesis: {
        name: '谢景行', title: '临川世家少主',
        desc: '当年亲自把退婚帖送到你家门口的天骄。他生来顺遂，最不能接受一个凡骨走到他前头，那等于否定了他的整条路。',
        lines: ['凡人就该守着凡人的本分。', '你走到这里，靠的不过是运气……可运气总有用完的一天。', '退婚帖的事，我可以当没发生过。你回来，还来得及。']
      },
      endings: ['end_du_duan_wan_gu', 'end_hong_chen_wen_xin', 'end_ni_fa_tian_dao'],
      truthHint: '凡骨若能登天，所谓命格又是谁提前写好的？'
    },
    {
      id: 'qi_yun_zhi_zi', name: '气运之子', epithet: '福缘随身，福祸同根', style: '幽默', difficulty: '简单',
      tags: ['气运', '福缘', '夺运', '反噬'], sagaId: 'saga_qi_yun',
      opening: '你落地那天，镇上旱了三个月的井忽然冒了水，隔壁难产的母牛也顺顺当当下了双胎。庙祝抱着你连说带福，你却在襁褓里打了个响亮的喷嚏，把供桌上的香灰吹了一脸。',
      ability: { id: 'fu_yuan_shen_hou', name: '福缘深厚', desc: '福缘厚得藏不住：开局灵石 +20、岁末常有意外进项，善缘 +8、悟性 +1；只是好运太显眼，容易被有心人盯上。', mods: { stonesPerYear: 30, good: 8, insight: 1, stones: 20 } },
      growth: [
        { ageYears: 6, name: '捡宝', desc: '你追野兔摔进山沟，爬起来时怀里正好压着一只鼓囊囊的旧储物袋，袋口还挂着半截断绳。', fx: { stones: 30 } },
        { ageYears: 16, name: '夺运', desc: '你第一次发觉，每一次逢凶化吉之后，身边总有什么东西悄悄少了一点。', fx: { insight: 2 } },
        { ageYears: 30, name: '承福', desc: '你试着把到手的好处分给旁人，没想到兜了一圈，自己的路反而越走越宽。', fx: { good: 10, lifespan: 12 } },
        { ageYears: 55, name: '知命', desc: '你终于看清好运背后那只收网的手：它给的每一份甜头，都记在同一个账本上。', fx: { insight: 4, heart: -2 } }
      ],
      nemesis: {
        name: '白无相', title: '夺运道人',
        desc: '专挑气运之子下手的道人，总是一脸和气。他袖里藏着七枚铜钱，每收走一份好运，就多一枚新的。',
        lines: ['小友福缘深厚，不如分我一半？', '你跑什么？我又不吃人，只借你的运数用用。', '别心疼，你这种人我见得多了——运气用完那天，你连哭都找不着调。']
      },
      endings: ['end_da_dao_gui_yi', 'end_yi_shen_he_dao', 'end_tian_ji_jin_xie'],
      truthHint: '气运若能被人夺走，它原本究竟记在谁的名下？'
    },
    {
      id: 'tian_sha_gu_xing', name: '天煞孤星', epithet: '孤星入命，独照长夜', style: '悲壮', difficulty: '极难',
      tags: ['孤星', '煞气', '弑师', '独行'], sagaId: 'saga_gu_xing',
      opening: '你满月那夜，院里的老黄狗忽然伏在门槛上哀鸣，怎么唤都不肯进屋。天亮前，祖父抱着你敲开了游方道人的门，道人只看了一眼襁褓，就从怀里摸出三枚铜钱摆在门槛外，没肯接你们进屋。',
      ability: { id: 'sha_qi_hu_ji', name: '煞气护体', desc: '孤煞缠身，独行时最利：攻击 +8、气血 +4，可心魔也重，旁人靠近你总觉得后背发凉，好感难攒。', mods: { atk: 8, hp: 4, heart: 3, good: -6 } },
      growth: [
        { ageYears: 6, name: '逐村', desc: '你被送到村外的破庙里住下，自己学会生火、辨兽踪，也学会一个人挨过长夜。', fx: { hp: 4 } },
        { ageYears: 15, name: '煞刃', desc: '煞气在你掌心凝成一层薄刃，夜里野狗走到十步外就夹着尾巴绕开。', fx: { atk: 8 } },
        { ageYears: 28, name: '孤师', desc: '唯一肯收你为徒的人，在你把后背交给他之后，终于露出了藏在袖里的那道劫符。', fx: { heart: 2, atk: 8 } },
        { ageYears: 55, name: '照夜', desc: '你不再躲着孤星这个名头，夜里坐在山巅，由着煞气在身侧铺开，像陪一位沉默的旧友。', fx: { atk: 12, insight: 2 } }
      ],
      nemesis: {
        name: '清虚真人', title: '授业恩师',
        desc: '把你从破庙领上山的人，教你识字、练气、认穴。他养你十年，从一开始就打算用你挡一次劫。',
        lines: ['孤星入命，本就该替人挡劫。', '为师养你十年，用你一次，不算过分吧？', '别用那种眼神看我。若换作你坐在我的位置，你也会这么选。']
      },
      endings: ['end_wan_gu_gu_xing', 'end_ju_shi_jie_di', 'end_du_duan_wan_gu'],
      truthHint: '所谓孤星命格，会不会是有人提前写好的挡劫签？'
    },
    {
      id: 'huang_gu_sheng_ti', name: '荒古圣体', epithet: '气血如炉，燃命镇世', style: '热血', difficulty: '困难',
      tags: ['圣体', '短命', '诸天围杀', '燃命'], sagaId: 'saga_sheng_ti',
      opening: '你出生那夜，屋顶的瓦片被一层淡金色气浪掀开半角，寒气灌进来，屋里却不冷。十里外圣地的长老连夜赶来，抱着你看了很久，第一句话是问稳婆：这孩子的娘还撑得住吗？',
      ability: { id: 'qi_xue_ru_lu', name: '气血如炉', desc: '圣体初成，气血如炉：气血 +12、攻击 +8，可寿元被炉火提前烧去一截，每年自悟一分炼体真意。', mods: { hp: 12, atk: 8, lifespan: -6, insightPerYear: 1 } },
      growth: [
        { ageYears: 6, name: '异象', desc: '你一拳砸在村口石碑上，碑面裂开细纹，皮肤下的气血像金浆一样缓缓流过。', fx: { atk: 6, hp: 6 } },
        { ageYears: 16, name: '诅咒', desc: '圣体每强一分，寿元就短一分。你开始翻医书、访旧庙，想给自己多争几年。', fx: { hp: 8, lifespan: 8 } },
        { ageYears: 30, name: '破咒', desc: '你以一身气血硬冲圣体枷锁，冲开那道口子时，第一次觉得命是攥在自己手里的。', fx: { atk: 10, lifespan: 12 } },
        { ageYears: 58, name: '镇世', desc: '金色气血铺成一片苦海，你终于有力气站到人前，替这世道挡一挡砸下来的东西。', fx: { atk: 16, hp: 10 } }
      ],
      nemesis: {
        name: '苍梧', title: '圣殿大祭司',
        desc: '嘴上尊圣体为祥瑞的人。他每年从圣殿地库取走一小瓶金色精血，瓶上贴的签子写着你的名字。',
        lines: ['圣体生来便是为圣殿添灯油的。', '你竟想挣脱圣殿的规矩？那便由我亲手熄了你这盏灯。', '别恨我。这盏灯若灭在别人手里，还不如灭在我手里干净。']
      },
      endings: ['end_sheng_ti_zhen_shi', 'end_du_duan_wan_gu', 'end_yi_shen_he_dao'],
      truthHint: '圣体为何生来短命？是天妒英才，还是有人在暗处抽灯油？'
    },
    {
      id: 'hei_an_zhi_zun', name: '黑暗至尊', epithet: '生于暗渊，以暗问光', style: '悲壮', difficulty: '困难',
      tags: ['黑暗', '永夜', '圣庭', '暗渊'], sagaId: 'saga_hei_an',
      opening: '你降生在禁区深处的一口枯井里，井壁长满冷滑的黑苔。接生的人没敢点灯，你睁眼时，井口唯一那线天光正好被云吞没，黑暗里传来铁链拖地的轻响，像有什么东西正朝这边俯身。',
      ability: { id: 'an_yuan_bu_mie', name: '暗渊不灭', desc: '暗渊本源护体：气血 +10、攻击 +6，心魔 +4；濒死时暗渊会替你留一口气，禁区里的旧物也会在岁末化作灵石。', mods: { hp: 10, atk: 6, heart: 4, stonesPerYear: 16 } },
      growth: [
        { ageYears: 6, name: '噬暗', desc: '你把黑暗里那些细碎的低语吞下去，它们慢慢安静下来，成了贴在你脚边的影子。', fx: { hp: 6, atk: 4 } },
        { ageYears: 16, name: '旧王', desc: '你在禁区最深处摸到半截断座，扶手上有前人留下的指痕，比你的手掌大了一圈。', fx: { atk: 8, heart: 2 } },
        { ageYears: 30, name: '破暗', desc: '你第一次走出禁区，站在正午的日头下，皮肤有些发烫，心里却出奇地平静。', fx: { insight: 2, heart: -2 } },
        { ageYears: 58, name: '永夜', desc: '黑暗不再催你毁掉什么，只是安静地等你开口，决定这片天要不要亮。', fx: { atk: 15, hp: 8 } }
      ],
      nemesis: {
        name: '曦和', title: '光明圣庭圣女',
        desc: '背负圣庭千年荣光长大的圣女。她自幼被教导黑暗必须被烧尽，所以第一次在你眼里看见迟疑时，比看见刀剑更慌。',
        lines: ['黑暗里生出的东西，天生就该被烧干净。', '你身上没有半点光……可为什么，你没有我想的那样恶？', '别逼我动手。我若真把你烧了，这世上就没人告诉我，我烧的到底对不对。']
      },
      endings: ['end_hei_an_yong_ye', 'end_mo_zhu_jiang_shi', 'end_ni_fa_tian_dao'],
      truthHint: '光明与黑暗的界线，是谁最早画下的？'
    },
    {
      id: 'mu_hou_hei_shou', name: '幕后黑手', epithet: '身居幕后，落子无声', style: '悬疑', difficulty: '困难',
      tags: ['布局', '暗线', '天机阁', '执棋'], sagaId: 'saga_mu_hou',
      opening: '你出生在一座连地图都懒得标注的小村，接生婆嫌你哭声太轻，说将来怕是镇不住场子。她没留意，你五岁那年已经懂得用半块麦芽糖，让走街的货郎替你看清后山有几条路。',
      ability: { id: 'zhi_qi_zhi_yan', name: '执棋之眼', desc: '执棋之眼最擅看人心与暗线：悟性 +3、心魔 -1，隐藏条件更容易被你瞧见，蝴蝶效应来得更早；暗线经营岁末有灵石入账，只是明面上的名望难攒。', mods: { insight: 3, heart: -1, stonesPerYear: 24, good: -3 } },
      growth: [
        { ageYears: 7, name: '落子', desc: '你用半块饼请巷口的乞儿替你盯了一个下午的梢，回来时把听到的话一条条排好，第一次尝到落子的滋味。', fx: { insight: 2 } },
        { ageYears: 17, name: '布线', desc: '你在三座城各留了一条暗线，三个人互不知情，只认各自手里的半枚木牌。', fx: { stones: 30, insight: 2 } },
        { ageYears: 32, name: '执棋', desc: '你终于从看棋的人变成下棋的人，也第一次看清对面那只手落子的习惯。', fx: { insight: 4, atk: 6 } },
        { ageYears: 58, name: '收局', desc: '满盘棋子各归其位，灯下只剩最后一格空着，你捏着棋子，迟迟没有落下。', fx: { insight: 4, lifespan: 16 } }
      ],
      nemesis: {
        name: '司命', title: '天机阁主',
        desc: '同样藏在幕后的人。他替天机阁执棋百年，笃信所有棋子都该按谱走，而你偏偏自己改了行棋的顺序。',
        lines: ['你以为你在布局？这棋盘本就是我的。', '有意思，棋子居然开始看棋谱了。', '不过别高兴太早。看谱的人，往往比落子的人先死。']
      },
      endings: ['end_mu_hou_zhi_qi', 'end_tian_ji_jin_xie', 'end_ni_fa_tian_dao'],
      truthHint: '棋盘之外，会不会还有一双眼睛在看你落子？'
    },
    {
      id: 'jian_tai_jiang_shi', name: '剑胎降世', epithet: '生而为剑，问锋于心', style: '热血', difficulty: '普通',
      tags: ['剑胎', '剑冢', '问锋', '弑师'], sagaId: 'saga_jian_tai',
      opening: '你出生时没有哭，产房外却传来一声清越的剑鸣，惊得院里打水的铜桶咣当落地。母亲低头看见你掌心浮着一道细如发丝的纹路，顺着掌纹绕了半圈。',
      ability: { id: 'xian_tian_jian_tai', name: '先天剑胎', desc: '先天剑胎天成：攻击 +10、悟性 +1，破境更利，剑道抉择常有隐藏解法；只是锋芒太露，容易招来妒恨。', mods: { atk: 10, insight: 1, breakBonus: 0.05, good: -2 } },
      growth: [
        { ageYears: 6, name: '认剑', desc: '你随手折了根竹枝在院里乱挥，收手时才发现青石上多了半寸深的剑痕。', fx: { atk: 5 } },
        { ageYears: 15, name: '剑冢', desc: '你踏进剑冢时万剑齐鸣，其中一柄断剑挣开石座，自己飞进了你手里。', fx: { atk: 9 } },
        { ageYears: 29, name: '问锋', desc: '你渐渐明白，剑太快未必是好事；有些时候，收住半寸比递出整剑更难。', fx: { insight: 2, atk: 8 } },
        { ageYears: 55, name: '开天', desc: '剑胎与道心终于合在一处，你不再问这一剑够不够快，只问它该朝哪里落。', fx: { atk: 16, lifespan: 12 } }
      ],
      nemesis: {
        name: '燕无归', title: '剑冢守墓人',
        desc: '守了剑冢三百年的老人。在他眼里，剑是凶器，不是给人扬名的器物，所以最恨有人把剑当成自己的东西。',
        lines: ['剑是凶器，不是给你扬名的玩意儿。', '你手里的剑在哭，你听不见吗？', '若你执意带它下山，就先让我看看，你配不配握住它。']
      },
      endings: ['end_jian_kai_tian_men', 'end_wan_gu_gu_xing', 'end_jian_nu_shi_zhu'],
      truthHint: '剑胎降世，是天生的剑心，还是有人把剑魂塞进了轮回？'
    },
    {
      id: 'dan_ding_qi_tu', name: '丹鼎弃徒', epithet: '炉裂火未熄，弃徒问丹心', style: '温情', difficulty: '普通',
      tags: ['丹道', '弃徒', '裂炉', '毒医'], sagaId: 'saga_dan_ding',
      opening: '你被逐出丹宗那日，师父把一只裂了口的旧丹炉丢在门外，泥地上砸出一声闷响。雨下到后半夜，你抱着炉子在檐下缩成一团，忽然听见炉膛里啪地响了一声，亮起一点豆大的火星。',
      ability: { id: 'bu_mie_dan_huo', name: '不灭丹火', desc: '裂炉认主，丹火不灭：气血 +4、心魔 -2，每年自悟一分丹理，岁末能炼出一炉养身药换些灵石，丹毒与伤势也恢复得更快。', mods: { hp: 4, heart: -2, insightPerYear: 1, stonesPerYear: 20 } },
      growth: [
        { ageYears: 7, name: '拾药', desc: '你在药铺后巷替人分拣药渣，闭着眼也能靠气味分出三十种草性。', fx: { insight: 2 } },
        { ageYears: 16, name: '裂炉', desc: '裂了口的炉子反而透气，你守着火候熬了整夜，炼出第一炉旁人没见过的丹。', fx: { hp: 6, insight: 1 } },
        { ageYears: 30, name: '毒丹', desc: '你以毒草入丹，把一名被药王谷判了死期的病人从鬼门关前拉了回来。', fx: { insight: 3, good: 8 } },
        { ageYears: 55, name: '丹心', desc: '丹火不再只是炉里的火，它成了你与这人间最实在的一点牵连。', fx: { lifespan: 18, hp: 8 } }
      ],
      nemesis: {
        name: '苏九鼎', title: '丹宗宗主',
        desc: '当年把你逐出山门的人。他守着丹宗千年正统，最怕的不是你的丹方，而是世人发现正统之外也能救命。',
        lines: ['丹道讲究正统，你那口裂炉炼出来的东西，也配叫丹？', '你这丹方……是从哪里偷来的？', '把炉子留下，我可以当没看见你。若带出去，就别怪宗规无情。']
      },
      endings: ['end_dan_ding_chang_sheng', 'end_du_gu_yi_xian', 'end_hong_chen_wen_xin'],
      truthHint: '丹炉能续人命，却为何续不了这天地间越来越淡的灵气？'
    },
    {
      id: 'yao_zu_xue_mai', name: '妖族血脉', epithet: '额生青鳞，两族不容', style: '悲壮', difficulty: '困难',
      tags: ['半妖', '妖域', '猎妖司', '青鳞'], sagaId: 'saga_yao_zu',
      opening: '你七岁那年发了场高热，退烧后额角多了两枚青鳞，在灯下泛着冷光。夜里院门被火把照得通亮，母亲没哭，只把你从后窗推出去，往北指了指，又塞给你一块还温着的干粮。',
      ability: { id: 'wan_shou_ting_ling', name: '万兽听令', desc: '妖血觉醒：气血 +6、攻击 +4、悟性 +1，走兽与灵宠对你天然亲近，山林里直觉极准；只是人族城镇多有排斥，善缘难攒。', mods: { hp: 6, atk: 4, good: -4, insight: 1 } },
      growth: [
        { ageYears: 7, name: '青鳞', desc: '你躲进北山那片松林，第一次听懂了狼群在月下互相招呼的低语。', fx: { hp: 4 } },
        { ageYears: 16, name: '归域', desc: '妖域使者在你额前嗅了嗅，认出那两枚青鳞的来历，把你带进了万妖原。', fx: { atk: 7, hp: 4 } },
        { ageYears: 30, name: '两难', desc: '人族给过你一碗热汤，妖族记得你额上的青鳞，两边的恩与血同时压在你肩上。', fx: { insight: 2, heart: 1 } },
        { ageYears: 58, name: '共主', desc: '你终于有资格站在两族中间，替他们画一条谁都能走的界线。', fx: { atk: 12, lifespan: 15 } }
      ],
      nemesis: {
        name: '陆沉', title: '猎妖司指挥使',
        desc: '追猎半妖二十年的指挥使。他的刀下没有无辜，只有该杀与不该杀，直到他发现自己追的那只半妖救过人。',
        lines: ['半妖就是半妖，留着迟早成祸。', '你护着人族的时候，可想过妖族怎么看你？', '我见过太多像你这样的东西。别逼我把你也归到该杀的那一类。']
      },
      endings: ['end_yao_zu_gong_zhu', 'end_ju_shi_jie_di', 'end_hong_chen_wen_xin'],
      truthHint: '人妖本出同源，是谁先把界线刻进了骨头里？'
    },
    {
      id: 'long_zu_yi_mai', name: '龙族遗脉', epithet: '角隐于额，潮问四海', style: '悲壮', difficulty: '困难',
      tags: ['龙血', '屠龙侯', '四海', '龙宫'], sagaId: 'saga_long_zu',
      opening: '你出生时额角有两道浅浅的凸起，稳婆说像一对没长开的胎记。父亲没接话，只在灯下看了你很久，第二天便收拾了全部家当，把家搬到了离海最近的那座小镇。',
      ability: { id: 'zhen_long_xue_mai', name: '真龙血脉', desc: '真龙血脉护身：气血 +14、寿元 +10、攻击 +4，入水如履平地；可龙血的气味也最容易引来屠龙者，心魔 +1。', mods: { hp: 14, lifespan: 10, atk: 4, heart: 1 } },
      growth: [
        { ageYears: 7, name: '显角', desc: '你失足掉进河里却没有下沉，月下浮出水面时，额角两点凸起隐隐发亮。', fx: { hp: 6 } },
        { ageYears: 16, name: '抽血', desc: '屠龙侯的人堵住了巷口，按着你抽走半碗血，临走前还舀了一瓢河水冲净了地上的痕迹。', fx: { hp: 6, atk: 5, heart: 2 } },
        { ageYears: 31, name: '龙宫', desc: '你在东海深处找到龙族旧宫，珊瑚盖住了半座殿门，门后有一缕残魂轻轻唤你。', fx: { atk: 8, lifespan: 10 } },
        { ageYears: 58, name: '归海', desc: '你站在礁石上吐纳，四海潮汐竟开始跟着你的呼吸一起一落。', fx: { hp: 10, atk: 10 } }
      ],
      nemesis: {
        name: '姜屠', title: '屠龙侯',
        desc: '世代以猎龙为业的侯爷。龙血是他延寿与权势的根，所以他比任何人都盼着你长大。',
        lines: ['龙血入药，可延寿三十年。你该庆幸自己还活着。', '四海无龙久矣——今日便由本侯补上这一笔。', '别用那种眼神看我。你爹当年也是这么看我的，后来他连看我的力气都没了。']
      },
      endings: ['end_long_gui_cang_hai', 'end_du_duan_wan_gu', 'end_sheng_ti_zhen_shi'],
      truthHint: '四海再无龙影，是屠龙者太狠，还是海底压着别的秘密？'
    },
    {
      id: 'han_men_shu_sheng', name: '寒门书生', epithet: '一纸文章，敢问苍生', style: '温情', difficulty: '普通',
      tags: ['儒道', '寒门', '朝堂', '浩然气'], sagaId: 'saga_ru_dao',
      opening: '你出生那年，家里最值钱的东西是一摞被虫蛀了角的旧书。父亲把书垫在摇篮底下，怕你受凉，也怕它们受潮；母亲笑他拿字当棉被，他搓着手说：家里就这点东西，先垫着吧。',
      ability: { id: 'hao_ran_zheng_qi', name: '浩然正气', desc: '读书养气：心魔 -3、悟性 +2，善缘 +8，岁末靠替人代笔与讲学得些灵石；面对威压与幻术时，道心比常人稳。', mods: { heart: -3, insight: 2, good: 8, stonesPerYear: 12 } },
      growth: [
        { ageYears: 7, name: '夜读', desc: '你借着窗缝漏进来的月光读完了半部残经，合上书时，那些字句竟在脑子里自己排成了行。', fx: { insight: 2 } },
        { ageYears: 16, name: '入道', desc: '你替邻家写了一纸诉状，贴到祠堂门口，那个平日横行的恶霸看完，脸色当场变了。', fx: { insight: 2, heart: -1 } },
        { ageYears: 30, name: '论战', desc: '朝堂论辩那天，你只改了一个字，满殿的喧哗便慢慢静了下来。', fx: { insight: 3, good: 8 } },
        { ageYears: 55, name: '济世', desc: '你的字被刻上城门，也被许多不识字的人记在心里，一传就是许多年。', fx: { lifespan: 14, good: 10 } }
      ],
      nemesis: {
        name: '孔墨', title: '当朝太傅',
        desc: '把持文脉与科举几十年的巨儒。他门生满朝，最不能容忍一个寒门子弟不按他的文章说话。',
        lines: ['寒门子弟，读两本书便敢议天下？', '你这篇文章……若是老夫写的，该多好。', '年轻人，文章写得再好，也要看是谁替你递上去。']
      },
      endings: ['end_ru_dao_ji_shi', 'end_hong_chen_wen_xin', 'end_yi_shen_he_dao'],
      truthHint: '圣贤把天道写进书里，可他们自己真见过天吗？'
    },
    {
      id: 'du_ming_san_xiu', name: '赌命散修', epithet: '无门无派，命押己手', style: '幽默', difficulty: '普通',
      tags: ['散修', '赌坊', '独行', '野路子'], sagaId: 'saga_du_ming',
      opening: '你出生在赌坊后院的柴房里，隔壁骰盅摇得正响。接生的人手忙脚乱，你落地时隔壁刚好揭盅，一阵哄笑穿墙过来，有人拍着桌子说：这小子赶着来听响呢。',
      ability: { id: 'du_ming_gu_zhu', name: '赌命孤注', desc: '散修野路子：开局灵石 +25、悟性 +1、攻击 +4，绝境里常能搏出意外转机；只是心魔 +1，风险也比旁人高。', mods: { stones: 25, insight: 1, heart: 1, atk: 4 } },
      growth: [
        { ageYears: 7, name: '押注', desc: '你替赌坊端茶跑腿，学会了看人脸色，也学会了听骰子在盅里转几圈。', fx: { insight: 1, stones: 15 } },
        { ageYears: 16, name: '残图', desc: '你押上全部身家赢回半张藏宝残图，图角焦黑，只看得清半条山道。', fx: { stones: 20, atk: 4 } },
        { ageYears: 30, name: '独行', desc: '无门无派的你，终于攒下一点让大宗门不敢小看你的本钱。', fx: { atk: 8, insight: 2 } },
        { ageYears: 55, name: '自在', desc: '你不再拿命去赌，因为命已经稳稳握在自己手里，输赢都认。', fx: { lifespan: 14, atk: 8 } }
      ],
      nemesis: {
        name: '钱无算', title: '万宝楼少主',
        desc: '开遍诸城的万宝楼少主，笑呵呵地把散修的命标上价码。他输过三局，第四局便想直接押你的命。',
        lines: ['散修的命最便宜，也最好赢。', '你赢了我三局……第四局，我押你的命。', '别急着走啊，桌上的筹码还没算清呢。']
      },
      endings: ['end_san_xiu_zi_zai', 'end_ju_shi_jie_di', 'end_ni_fa_tian_dao'],
      truthHint: '赌桌输赢尚且有数，命数这一局又是谁在坐庄？'
    },
    {
      id: 'qi_ling_zhuan_sheng', name: '器灵转生', epithet: '剑魂入世，不认旧主', style: '悲壮', difficulty: '困难',
      tags: ['器灵', '铸剑', '旧主', '剑魂'], sagaId: 'saga_qi_ling',
      opening: '你记得自己曾是一柄剑。铸炉里的火、剑脊上的血、握过你的那只手，都比这一世的襁褓更清楚。直到有人把你抱起来，粗糙的指腹擦过你脸颊，你才第一次听见自己的心跳。',
      ability: { id: 'bai_qi_tong_ling', name: '百器通灵', desc: '器灵转生：攻击 +8、悟性 +1，天下兵刃都愿意与你亲近，岁末有识货人送来灵石；只是旧主的执念常来扰你心神，心魔 +1。', mods: { atk: 8, insight: 1, heart: 1, stonesPerYear: 14 } },
      growth: [
        { ageYears: 7, name: '识铁', desc: '你伸手摸一摸邻家的农具，就知道它回炉过几次、缺了哪一道火候。', fx: { atk: 4 } },
        { ageYears: 16, name: '寻体', desc: '你在一间旧铁铺的角落找到前世那柄断剑的剑柄，握上去时，掌心传来熟悉的轻颤。', fx: { atk: 8, heart: 1 } },
        { ageYears: 30, name: '问主', desc: '旧主的一缕执念寻到你面前，什么也没说，只把手按在剑柄的位置，等你重新归鞘。', fx: { insight: 3, heart: -1 } },
        { ageYears: 55, name: '自由', desc: '你终于分清了什么是被人握住、什么是被人珍惜，也第一次自己决定剑锋朝哪边。', fx: { atk: 14, lifespan: 12 } }
      ],
      nemesis: {
        name: '欧冶寒', title: '铸剑山庄庄主',
        desc: '追捕逃逸器灵三十年的铸剑师。在他看来，器灵生来就该属于剑炉，有了人心便是坏了规矩。',
        lines: ['器灵就该在剑里，跑出来成何体统？', '你既是剑，便该认一个主人。我来替你选。', '别怪我追你。若天下器灵都像你这般乱跑，谁还肯好好铸剑？']
      },
      endings: ['end_qi_ling_yong_heng', 'end_jian_kai_tian_men', 'end_jian_nu_shi_zhu'],
      truthHint: '器灵生出了人心，可这颗心又是谁一锤锤铸成的？'
    },
    {
      id: 'zhen_dao_qiu_tu', name: '阵道囚徒', epithet: '身是阵眼，心作破口', style: '悬疑', difficulty: '困难',
      tags: ['阵道', '囚阵', '天阵宗', '阵眼'], sagaId: 'saga_zhen_dao',
      opening: '你出生在一座没有名字的大阵里。母亲临盆那夜，山腹里的阵纹一条接一条亮起，灵石像退潮一样往两边让开。接生婆把你递出去时手还在抖，说这孩子是从阵眼里掉出来的，怕是这辈子走不出这座山。',
      ability: { id: 'zhen_yan_tian_cheng', name: '阵眼天成', desc: '生而为阵眼：悟性 +3、气血 +4，困阵与防御手段信手拈来，岁末有阵材进项；只是阵势反噬时会牵动心魔，心魔 +1。', mods: { insight: 3, hp: 4, heart: 1, stonesPerYear: 16 } },
      growth: [
        { ageYears: 7, name: '识纹', desc: '你闭着眼也能把屋梁上那些旧阵纹一笔不差地画出来。', fx: { insight: 2 } },
        { ageYears: 16, name: '破阵', desc: '你第一次独自走出山腹大阵，回头时看见身后的阵纹像潮水一样慢慢退去。', fx: { insight: 2, hp: 5 } },
        { ageYears: 31, name: '阵狱', desc: '你被天阵宗关进阵狱，却把那座囚笼当成了书房，把里头的阵纹读了个遍。', fx: { insight: 4, atk: 6 } },
        { ageYears: 58, name: '锁天', desc: '你抬手便能落下一座罩住半城的阵，收势时连风都得绕着你走。', fx: { insight: 3, lifespan: 12 } }
      ],
      nemesis: {
        name: '公输寂', title: '天阵宗宗主',
        desc: '布下囚阵困住你半生的人。他认定阵道该由天阵宗独占，而阵眼里生出来的孩子，更该一辈子留在阵里。',
        lines: ['阵眼里生出来的东西，也该一辈子留在阵里。', '你竟把阵狱当成了书房……倒是我小瞧了你。', '出来也好。让我看看，没了阵眼这座山，还压不压得住你。']
      },
      endings: ['end_zhen_suo_zhu_tian', 'end_yi_shen_he_dao', 'end_mu_hou_zhi_qi'],
      truthHint: '天地会不会也是一座大阵？阵眼又藏在谁身上？'
    },
    {
      id: 'tian_ji_mang_zhe', name: '天机盲者', epithet: '目不见物，心可见命', style: '悬疑', difficulty: '困难',
      tags: ['盲眼', '天机', '命线', '天道骗局'], sagaId: 'saga_tian_ji',
      opening: '你生来没有瞳仁，眼眶里一片安静的白。接生婆叹说这孩子看不见人世，可你三岁那年忽然指着院门外，说那个来送喜帖的人袖口里有铁腥味。家人半信半疑地拦住来人，果然从他袖里搜出一把短刀。',
      ability: { id: 'xin_yan_guan_ming', name: '心眼观命', desc: '心眼通明：悟性 +4、心魔 -1，更容易看见隐藏条件与因果线，岁末有慕名者送来灵石；只是窥探天机反噬气血，气血 -2。', mods: { insight: 4, heart: -1, hp: -2, stonesPerYear: 14 } },
      growth: [
        { ageYears: 7, name: '心眼', desc: '你在黑暗里看见无数细线，每一根都轻轻牵在一个人的明天上。', fx: { insight: 2 } },
        { ageYears: 16, name: '窥线', desc: '你第一次摸到自己的命线，指腹下竟有旁人落笔时留下的压痕。', fx: { insight: 3, heart: 1 } },
        { ageYears: 30, name: '泄机', desc: '你没忍住，把看见的一段天机告诉了一个不该知道的人，当夜便咳了半宿。', fx: { insight: 2, hp: -4 } },
        { ageYears: 58, name: '问天', desc: '你顺着千万根命线往上摸，终于摸到那张写满安排的纸，纸边已经卷了毛。', fx: { insight: 5, lifespan: 10 } }
      ],
      nemesis: {
        name: '无妄', title: '天机阁首座',
        desc: '掌天机阁百年的首座。他看得见天下人的命数，唯独看不见自己头顶那根线，所以最忌有人看见他看不见的东西。',
        lines: ['盲人该安分守己，看得太多，眼珠子会保不住。', '你看见了什么？说一半，留一半，我饶你不死。', '别装糊涂。你指得出旁人袖里的刀，就指得出我袖里藏着什么。']
      },
      endings: ['end_tian_ji_jin_xie', 'end_po_ju_zhe', 'end_yi_shen_he_dao'],
      truthHint: '那些命线是天生长成，还是有人一根根牵到人身上的？'
    },
    {
      id: 'you_ming_yin_lu', name: '幽冥引路人', epithet: '一盏引魂灯，半页生死簿', style: '悬疑', difficulty: '困难',
      tags: ['幽冥', '阴阳眼', '引魂灯', '生死簿'], sagaId: 'saga_you_ming',
      opening: '你出生那夜，堂屋里的长明灯无风自转，火苗变成了幽幽的青色。接生婆连盆都没端稳就冲出了门，只有隔壁替人赶尸的老头站在檐下，朝屋里看了一眼，说：又来一个认得路的。',
      ability: { id: 'yin_yang_tong_you', name: '阴阳通幽', desc: '阴阳眼通：心魔 -2、悟性 +2，可与亡魂做交易，濒死时更容易被幽冥放回；只是活人阳气偏弱，气血 -3，岁末常有托付换来的灵石。', mods: { heart: -2, insight: 2, hp: -3, stonesPerYear: 18 } },
      growth: [
        { ageYears: 7, name: '见魂', desc: '你在河边看见一个湿淋淋的小小身影，替他指了指回家该拐的那条巷子。', fx: { insight: 2 } },
        { ageYears: 16, name: '引路', desc: '你接过老赶尸人的引魂灯，第一次独自提着它，把一队亡魂送过了山口。', fx: { insight: 2, heart: -1 } },
        { ageYears: 30, name: '残页', desc: '你在幽冥旧司的废纸堆里翻到半页生死簿，最末一行写着你的名字，墨迹还没干。', fx: { insight: 3, hp: 4 } },
        { ageYears: 58, name: '掌灯', desc: '你站在忘川边提灯一照，幽冥的风便顺着你的意思改了方向。', fx: { lifespan: 16, atk: 8 } }
      ],
      nemesis: {
        name: '崔珏', title: '幽冥判官',
        desc: '执笔断魂的旧判官。他把生死簿上的每一笔都看作铁律，绝不允许活人插手，更不许有人看见他改过的那几页。',
        lines: ['阳寿未尽？我看未必。我说尽了，便尽了。', '你改了生死簿，可知改一个字要拿什么来填？', '提好你的灯，走好你的路。再往前一步，就别怪我不讲旧例。']
      },
      endings: ['end_you_ming_zhu_zai', 'end_lun_hui_bai_du', 'end_mo_zhu_jiang_shi'],
      truthHint: '生死簿上的名字，为什么总有人一遍遍涂改？'
    },
    {
      id: 'kui_lei_shi', name: '傀儡师', epithet: '千丝在手，不敢牵心', style: '悬疑', difficulty: '困难',
      tags: ['傀儡', '千丝', '木偶', '禁术'], sagaId: 'saga_kui_lei',
      opening: '你出生在傀儡门后山的一间木屋里，满墙木偶在你哭出第一声时齐齐转过头来。师父没有哄你，只把一截细如发丝的天蚕丝系在你腕上，说：先学着别被它牵着走。',
      ability: { id: 'qian_si_fu_ming', name: '千丝缚命', desc: '千丝护身：攻击 +5、悟性 +2、气血 +4，危急时可替死一次；只是牵丝必反噬，心魔 +2，也难全然信任旁人。', mods: { atk: 5, insight: 2, heart: 2, hp: 4 } },
      growth: [
        { ageYears: 7, name: '木偶', desc: '你刻的第一个木偶能替你端水，只是走三步洒半步，你跟在后面擦了一下午地。', fx: { insight: 1 } },
        { ageYears: 16, name: '禁术', desc: '你推开后山石室的门，第一次看见师父以活人炼傀，腕上的丝忽然凉得像冰。', fx: { atk: 6, heart: 2 } },
        { ageYears: 30, name: '旧爱', desc: '那个你曾称作旧爱的人被人炼成傀送到门前，丝线牵在她腕上，也像牵在你心口。', fx: { insight: 3, heart: -1 } },
        { ageYears: 55, name: '放线', desc: '你终于学会松开手里的丝，看着木偶自己迈出一步，摇晃，却没有倒。', fx: { insight: 3, atk: 10 } }
      ],
      nemesis: {
        name: '机关老人', title: '傀儡门主',
        desc: '创立以活人炼傀禁术的师祖。他相信人心易变，不如木心听话，所以把每一个徒弟都当成尚未上线的材料。',
        lines: ['人心易变，不如木心听话。', '你腕上的丝是我系的，你逃不出我的指间。', '松开手试试？我倒想看看，没了线的木偶能走几步。']
      },
      endings: ['end_kui_lei_ren_jian', 'end_mu_hou_zhi_qi', 'end_wan_gu_gu_xing'],
      truthHint: '若众生都被看不见的丝牵着，那执丝的手在哪里？'
    },
    {
      id: 'du_gu_yi_xian', name: '毒骨医仙', epithet: '毒骨入世，回春在手', style: '温情', difficulty: '普通',
      tags: ['毒体', '药王谷', '瘟疫', '医心'], sagaId: 'saga_du_gu',
      opening: '你出生时浑身青紫，哭声细得像猫。药王谷来的稳婆连退三步，手在围裙上擦个不停。母亲把你抱进怀里，低头贴了贴你的额头，说：青一点怕什么，能喘气就行。',
      ability: { id: 'wan_du_bu_qin', name: '万毒不侵', desc: '毒体天成：心魔 -2、气血 +5、悟性 +1，百毒不侵、疗伤更快，待人实在善缘 +4；只是正统丹师大多把你视作异类。', mods: { heart: -2, hp: 5, insight: 1, good: 4 } },
      growth: [
        { ageYears: 7, name: '试毒', desc: '你误食了山坡上的紫果，昏睡了一觉，醒来除了舌尖发麻，竟觉得身子轻快了些。', fx: { hp: 5 } },
        { ageYears: 16, name: '以毒救人', desc: '你以毒草退了一名老妇的高热，她拉着你的手直道谢，你第一次听人叫你小大夫。', fx: { good: 8, insight: 2 } },
        { ageYears: 30, name: '瘟疫', desc: '瘟疫蔓延三城，旁人往外逃，你背着药篓独自往里走，挨家挨户记下病症。', fx: { good: 12, insight: 2, hp: 4 } },
        { ageYears: 55, name: '医心', desc: '毒骨与医心终于不再相争，你开方时手很稳，心里也前所未有地安静。', fx: { lifespan: 16, good: 10 } }
      ],
      nemesis: {
        name: '华无咎', title: '药王谷谷主',
        desc: '执掌天下药典的谷主。他容得下平庸的医者，容不下一个毒体女子坏药王谷的规矩，更容不下她的方子比药典还灵。',
        lines: ['毒体不配行医，你救的人早晚会变成祸。', '你这方子……以毒攻毒，简直离经叛道！', '药典上没写的东西，就是错的。你若不服，便别怪谷规无情。']
      },
      endings: ['end_du_gu_yi_xian', 'end_dan_ding_chang_sheng', 'end_hong_chen_wen_xin'],
      truthHint: '药能救人，可这天地间越来越淡的灵气，又该由谁来救？'
    },
    {
      id: 'zhe_xian_gui_wei', name: '谪仙归位', epithet: '自云端坠落，在人间学做人', style: '悲壮', difficulty: '普通',
      tags: ['谪仙', '仙骨', '人间', '归位'], sagaId: 'saga_zhe_xian',
      opening: '你出生那夜，一颗流星落在产房后的老井里，井水沸了半宿才安静下来。你襁褓里贴着一块温热的仙骨碎片，哭起来却和镇上别的婴儿没什么两样，饿了也一样扯着嗓子喊。',
      ability: { id: 'zhe_xian_can_hui', name: '谪仙残辉', desc: '仙骨残辉：悟性 +3、寿元 +8，破境更稳，岁末有识货人供奉灵石；只是上界气息会引来追索者，藏不住太久。', mods: { insight: 3, lifespan: 8, breakBonus: 0.04, stonesPerYear: 16 } },
      growth: [
        { ageYears: 7, name: '坠尘', desc: '你总梦见自己站在很高的地方，脚下是望不到底的云，风一吹，衣角空荡荡的。', fx: { insight: 2 } },
        { ageYears: 16, name: '封骨', desc: '仙骨被一道旧印封住，你收起了与生俱来的轻身法，学着像凡人一样一步步走路。', fx: { hp: 5, insight: 1 } },
        { ageYears: 30, name: '冷暖', desc: '你在人间挨过饿，也受过陌生人的一饭之恩，那颗原本冷清的仙心第一次有了温度。', fx: { good: 10, heart: -2 } },
        { ageYears: 55, name: '归位', desc: '上界的仙光落到门前，你却在门槛前停了一停，回头看了一眼灶上还温着的粥。', fx: { insight: 3, lifespan: 15 } }
      ],
      nemesis: {
        name: '凌霄', title: '上界天使',
        desc: '奉命下界收回谪仙残魂的天使。他在上界见惯了离合，认定人间情义只是拖累，所以最不耐烦你回头。',
        lines: ['仙凡有别，你眷恋这泥地，只会脏了仙骨。', '归位吧，人间不值得你回头。', '你在下面待得太久了，久到连自己是谁都快忘了。']
      },
      endings: ['end_zhe_xian_gui_wei', 'end_yi_shen_he_dao', 'end_hong_chen_wen_xin'],
      truthHint: '上界为何急着收回谪仙，仙殿深处到底压着什么？'
    },
    {
      id: 'lun_hui_bai_du', name: '轮回摆渡人', epithet: '忘川一叶舟，渡不肯散的魂', style: '温情', difficulty: '困难',
      tags: ['忘川', '摆渡', '引魂', '轮回真相'], sagaId: 'saga_lun_hui',
      opening: '你出生在忘川河畔的一座破亭里，睁眼时，河面上漂着无数盏将熄未熄的灯。撑船的老人把一根磨得发亮的竹篙放在你手边，自己坐回亭柱下，说：我撑不动了，这一趟你试试。',
      ability: { id: 'wang_chuan_bai_du', name: '忘川摆渡', desc: '摆渡人传承：悟性 +3、心魔 -2，每年自悟一分因果，真相碎片更容易被你留住，待人温和善缘 +6；只是阳世牵挂偏薄，气血 -2。', mods: { insight: 3, heart: -2, hp: -2, good: 6, insightPerYear: 1 } },
      growth: [
        { ageYears: 7, name: '见灯', desc: '你能看见每个人肩头那盏灯的明暗，也看得出谁那盏灯快被风吹灭。', fx: { insight: 2 } },
        { ageYears: 16, name: '撑篙', desc: '你第一次独自撑船渡魂，一路听他们讲各自放不下的人，靠岸时竟有些舍不得。', fx: { good: 8, insight: 1 } },
        { ageYears: 30, name: '识炉', desc: '你顺着下游水纹看了很久，越看越觉得那弧线像极了一座巨大丹炉的炉壁。', fx: { insight: 3, heart: 1 } },
        { ageYears: 58, name: '逆流', desc: '你调转船头，把竹篙深深插进河底，第一次朝忘川上游撑去。', fx: { insight: 4, lifespan: 12 } }
      ],
      nemesis: {
        name: '无渡', title: '忘川河神',
        desc: '守了忘川千年的河神。他任由摆渡人来来去去，却绝不许任何人的竹篙探向河流尽头，更不许谁追问那些灯的去处。',
        lines: ['摆渡便摆渡，问那么多做什么？', '河的下游不是你该去的地方。', '把船撑回去。今日我当你没来过，明日也别再问。']
      },
      endings: ['end_lun_hui_bai_du', 'end_po_ju_zhe', 'end_ni_fa_tian_dao'],
      truthHint: '忘川流向下游，那些魂魄究竟被送去了哪里？'
    }
  ],

  endings: [
    {
      id: 'end_du_duan_wan_gu', name: '独断万古', grade: '传说', style: '热血', truth: 'truth_04', cond: '以绝对之力横压诸天，万道退避',
      text: '最后一座仙门在你脚下碎成石屑，你抬手按住翻涌的万道，四周忽然静得只剩风声。\n\n从此诸天再无人敢与你并肩，也再无人敢站在你前头。史官提笔写下「独断万古」那日，你独自坐在最高的雪线上，听万界风声一点点低下去。'
    },
    {
      id: 'end_yi_shen_he_dao', name: '以身合道', grade: '传说', style: '悲壮', truth: 'truth_02', cond: '散去肉身，与天地法则相合',
      text: '你解开最后一层肉身束缚，让神魂顺着山川脉络一寸寸铺开。合道那日，人间落了三天细雨，河面起了薄雾，岸边有人抬头，却说不清自己在看什么。\n\n从此山川记得你的呼吸，却再没有人能指着某个人说：那就是你。'
    },
    {
      id: 'end_ju_shi_jie_di', name: '举世皆敌', grade: '史诗', style: '悲壮', truth: 'truth_01', cond: '诸天仙门、魔道与旧识同时举旗相向',
      text: '仙门、魔道、旧友与新仇在同一夜举起了旗，火光从四面山头一路烧到断崖下。你站在崖边数着那些旗帜，忽然笑出声来。\n\n你终于明白，他们怕的从来不是你这个人，而是你身后那条没人走过、却已经有人开始跟着走的路。'
    },
    {
      id: 'end_fan_ren_zhong_lao', name: '凡人终老', grade: '平凡', style: '温情', truth: 'truth_06', cond: '未登绝顶，却把一生过得踏实',
      text: '你没有飞升，也没有留下震古烁今的道统。你只是把日子一天天过完：春种秋收，替邻家修过门板，在雪夜给过路的陌生人留过半盏灯。\n\n临终时窗外下着雨，你听着檐水滴答，忽然觉得这一生虽平常，却没有一天是替别人活的。'
    },
    {
      id: 'end_mo_zhu_jiang_shi', name: '魔主降世', grade: '传说', style: '热血', truth: 'truth_04', cond: '以魔道登临绝顶，万魔俯首',
      text: '血月压城那夜，万魔跪伏在旧仙门的断碑前，没有一个人敢抬头。你踩着碎石走上高台，只说了一句：从今往后，魔道也得有规矩。\n\n正道骂你、惧你，却不得不承认，那条规矩从此由你来写。'
    },
    {
      id: 'end_ni_fa_tian_dao', name: '逆伐天道', grade: '传说', style: '热血', truth: 'truth_07', cond: '向高悬众生的天道举刀',
      text: '你终于看清那道悬在众生头顶的枷锁，于是提刀向上。天雷、劫火、万道法则一齐压下，你的鞋底在石阶上磨出两道深痕，却没有退。\n\n刀锋触及天幕的那一刻，旧世界裂开一道细缝，缝里第一次漏进了不属于安排的光。'
    },
    {
      id: 'end_xian_di_gui_lai', name: '仙帝归来', grade: '传说', style: '热血', truth: 'truth_02', cond: '仙帝转世重登帝位',
      text: '帝座空悬百年，终于在某个雪夜等回了它的旧主。你拂去座上的尘，殿外旧部跪了满满一阶，谁也没敢先出声。\n\n可你开口问的第一件事，不是诸天，也不是旧账，而是当年那盏替你守过夜的灯，如今还亮不亮。'
    },
    {
      id: 'end_wan_gu_gu_xing', name: '万古孤星', grade: '史诗', style: '悲壮', truth: 'truth_03', cond: '独行到底，身边再无故人',
      text: '你走得太快，也太远，同行的人一个个停在了不同的年纪。最后只剩你的名字还悬在星图上，亮得有些孤单。\n\n后来有人仰望那颗孤星，说它照过万古，却不知道它也曾想过停下来，等一等谁。'
    },
    {
      id: 'end_sheng_ti_zhen_shi', name: '圣体镇世', grade: '传说', style: '热血', truth: 'truth_04', cond: '荒古圣体大成，以气血镇压乱世',
      text: '金色气血冲开云层，你以肉身接住坠落的星辰，把它们一颗颗按回该在的位置。诸天称你为镇世圣体，声浪高得能掀翻屋顶。\n\n只有你自己知道，这具身体从出生起就在倒数，你只是把剩下的每一天，都活得足够重。'
    },
    {
      id: 'end_hei_an_yong_ye', name: '黑暗永夜', grade: '传说', style: '悲壮', truth: 'truth_04', cond: '拥抱黑暗本源，令永夜降临',
      text: '你吞下最后一缕黑暗本源，天空从此没有再亮过。永夜并不安静，无数影子在你的意志下重新排好队，连风声都压得极低。\n\n你坐在黑暗最深处，听见旧日光明圣庭的钟声在很远的地方，一声接一声碎掉。'
    },
    {
      id: 'end_mu_hou_zhi_qi', name: '幕后执棋', grade: '史诗', style: '悬疑', truth: 'truth_05', cond: '以众生为子，赢下万古棋局',
      text: '最后一枚棋子落下，棋盘上所有名字都按你写好的顺序退场。你没有登台，也没有称尊，只在幕后把袖中的棋谱慢慢合上。\n\n世人以为是天命如此，只有你知道，天命那一页纸，是你亲手换掉的。'
    },
    {
      id: 'end_jian_kai_tian_men', name: '剑开天门', grade: '传说', style: '热血', truth: 'truth_02', cond: '一剑劈开紧闭的仙界之门',
      text: '天门紧闭千年，你拔剑时没有多说一个字。剑光过后，厚重的门板上多了一道再也合不拢的缝，风从缝里灌下来，带着陌生气息。\n\n后来无数修士沿着那道缝飞升，有人记得你的名字，有人只记得那一剑很亮。'
    },
    {
      id: 'end_dan_ding_chang_sheng', name: '丹鼎长生', grade: '史诗', style: '温情', truth: 'truth_06', cond: '以一炉丹火续下万世生机',
      text: '你守着丹火过了一生，最后一炉丹成时，药香漫出十里，半城将死之人缓过了那口气。你没有长生，却把长生分给了许多素不相识的人。\n\n后来炉火冷了，炉底还留着一点温热的灰，有人路过时总会放下一把新柴。'
    },
    {
      id: 'end_yao_zu_gong_zhu', name: '妖族共主', grade: '史诗', style: '热血', truth: 'truth_06', cond: '令万妖归心，为人妖两族立约',
      text: '万妖原上，百族旗幡第一次同时朝一个方向低垂。你站在旧妖皇的断角旁，没有自称皇，只立下三条人妖互不相犯的约。\n\n有人不服，你便打到他们肯坐下来听；有人愿信，你便替他们守到底。'
    },
    {
      id: 'end_long_gui_cang_hai', name: '龙归沧海', grade: '史诗', style: '悲壮', truth: 'truth_04', cond: '龙族遗脉重归四海',
      text: '你化出真身落入东海，干涸百年的龙宫重新亮起避水珠，光顺着珊瑚一路铺到宫门。四海潮汐随你的呼吸起落，旧日屠龙者的后人跪在岸边，久久不敢抬头。\n\n你只留下一句话：海记得每一滴血，也记得每一份恩。'
    },
    {
      id: 'end_ru_dao_ji_shi', name: '儒道济世', grade: '史诗', style: '温情', truth: 'truth_06', cond: '以浩然正气立言立心，济世安民',
      text: '你没有开宗立派，只在乱世里办了几十所义学，把一张张旧桌搬进漏雨的祠堂。你的字被刻在城门口，你的话被挑夫和孩子念在嘴边。\n\n浩然正气不是杀人的刀，却让许多举刀的人在落刀前，犹豫了那么一瞬。'
    },
    {
      id: 'end_san_xiu_zi_zai', name: '散修自在', grade: '史诗', style: '幽默', truth: 'truth_06', cond: '不拜山门，不欠人情，逍遥到底',
      text: '你一辈子没拜过山门，也没欠过谁一条命。有人问你修为几何，你掏出酒壶晃了晃，说够用就行。\n\n后来江湖上流传着一个没有画像的散修，据说他路过的地方，连收保护费的都要提前绕道。'
    },
    {
      id: 'end_qi_ling_yong_heng', name: '器灵永恒', grade: '史诗', style: '悲壮', truth: 'truth_05', cond: '器灵归位，与神兵同寿',
      text: '你回到那口铸了千年的剑里，剑身映出的人影渐渐淡去。旧主握着剑在灯下坐了一夜，第二日仍提剑上了战场。\n\n器灵不会老，也不会死，只会一遍遍记得每一任握剑的人，记得他们掌心的温度。'
    },
    {
      id: 'end_zhen_suo_zhu_tian', name: '阵锁诸天', grade: '传说', style: '悬疑', truth: 'truth_05', cond: '以诸天为阵，锁住破界之门',
      text: '你把自己刻进最后一座阵眼，星图在头顶缓缓合拢。从此诸天之间的裂缝被一道道阵纹缝住，再没有天外之物能随意进来，也再没有谁能轻易出去。\n\n你成了门，也成了锁，听着门外的风一年年过去。'
    },
    {
      id: 'end_tian_ji_jin_xie', name: '天机尽泄', grade: '史诗', style: '悬疑', truth: 'truth_01', cond: '将天道隐秘尽数公之于众',
      text: '你把窥见的天机写成三千张纸，撒进每一座城。有人当疯话拿去垫桌脚，有人当神谕供在案头，更多的人开始抬头看天，第一次怀疑那东西到底配不配被称作天。\n\n天机泄尽之后，天道再也没有从前那么稳了。'
    },
    {
      id: 'end_you_ming_zhu_zai', name: '幽冥主宰', grade: '传说', style: '悬疑', truth: 'truth_03', cond: '执掌幽冥，重定生死秩序',
      text: '你坐在忘川尽头的旧位上，翻开那本缺了页的生死簿。无数魂魄在阶下等你落笔，你没有急着勾画，只先添了一条新规：来者不问前世善恶，先问今生可曾后悔。\n\n幽冥的风从那天起换了方向。'
    },
    {
      id: 'end_kui_lei_ren_jian', name: '傀儡人间', grade: '史诗', style: '悬疑', truth: 'truth_05', cond: '以千丝牵动红尘，令众生各安其位',
      text: '你站在城楼最高处，指间的千丝细得几乎看不见。城中每个人都在过自己的日子，哭也好笑也好，都以为那是自己的选择。\n\n只有你知道，有些相遇与别离是你提前排好的。风起时，你悄悄松开了几根线。'
    },
    {
      id: 'end_du_gu_yi_xian', name: '毒骨医仙', grade: '史诗', style: '温情', truth: 'truth_06', cond: '以毒入医，以毒骨救苍生',
      text: '世人称你毒骨，因为你碰过的药一半能杀人；也唤你医仙，因为你救过的人比药王谷百年加起来还多。\n\n你走后，药谷后山多了一块无字碑，碑前常年摆着两种草：一种剧毒，一种回春。'
    },
    {
      id: 'end_zhe_xian_gui_wei', name: '谪仙归位', grade: '史诗', style: '悲壮', truth: 'truth_02', cond: '重登仙位，复归上界',
      text: '接引仙光落下时，你在人间站了很久，鞋边还沾着菜园的泥。仙位还是旧的，仙殿还是冷的，只有袖中那点人间烟火气怎么也散不掉。\n\n你最终踏光而去，却在南天门外回头看了一眼，像在看一间再也回不去的旧屋。'
    },
    {
      id: 'end_lun_hui_bai_du', name: '轮回摆渡', grade: '传说', style: '温情', truth: 'truth_03', cond: '守在忘川，渡尽不肯散的魂',
      text: '你撑着一叶旧舟，在忘川上来回渡了不知多少年。有人问你为何不投胎，你说总得有人记得他们来过。\n\n后来河上起雾，雾里传来很多声谢谢，你撑着篙，第一次觉得这条河也没那么冷。'
    },
    {
      id: 'end_qi_gai_tian_zi', name: '乞丐天子', grade: '史诗', style: '热血', truth: 'truth_06', cond: '起于草莽，终为万民立命',
      text: '你从破庙的草堆里走出来，一路走到金銮殿上。龙椅很硬，不如当年的草堆暖和。你登基第一道旨意是开仓，第二道是免掉穷苦人家的旧债。\n\n史官说这是天命所归，街边的乞儿说，那是我们的人。'
    },
    {
      id: 'end_jian_nu_shi_zhu', name: '剑奴弑主', grade: '史诗', style: '悲壮', truth: 'truth_05', cond: '挣脱锁链，向旧主举剑',
      text: '你替那个人磨了二十年剑，也替他背了二十年罪。剑锋转过来的那一夜，他脸上没有惊讶，只说了一句「你终于敢了」。\n\n你没有回答，收剑入鞘，走进从没属于自己的夜色里，脚步比哪一次都稳。'
    },
    {
      id: 'end_da_dao_gui_yi', name: '大道归一', grade: '传说', style: '悲壮', truth: 'truth_07', cond: '万法归于一念，重立天地秩序',
      text: '你走过仙、魔、妖、儒、幽冥，最后把万法都放回原处，只留下一念清明。天地在你身后重新排布，旧规矩像旧衣一样一件件落下。\n\n你没有成为新的天，只让天从此不再由一个人说了算。'
    },
    {
      id: 'end_wan_jie_huang_hun', name: '万界黄昏', grade: '传说', style: '悲壮', truth: 'truth_01', cond: '诸天走到尽头，旧世界在黄昏里落幕',
      text: '最后一颗星辰熄下去时，你站在界海尽头，身后是无数已经安静下来的世界。没有谁来送行，也没有谁真能送行。\n\n你抬手关上最后一扇界门，让万界在黄昏里体面地睡去，然后把钥匙抛进了黑暗。'
    },
    {
      id: 'end_hong_chen_wen_xin', name: '红尘问心', grade: '史诗', style: '温情', truth: 'truth_06', cond: '历尽悲欢，仍守住最初那点本心',
      text: '你见过仙门倾覆，也见过凡人灯火。走到最后，你没有选最耀眼的那条路，只选了夜里能睡得着的那条。\n\n有人笑你傻，你也不辩。红尘万丈，能问心无愧地走完一遭，本就是极难的道行。'
    },
    {
      id: 'end_po_ju_zhe', name: '破局者', grade: '神话', style: '悬疑', truth: 'truth_07', hidden: true, cond: '集齐七枚真相碎片，跳出万古剧本',
      text: '七枚真相在你掌心合成一枚旧钥匙。你终于看清：所谓天道、轮回、诸天与万古棋局，不过是一张写了太久的剧本。\n\n你没有照着最后一页演下去，而是抬手把那一页撕了。剧本外的风灌进来，带着从未闻过的味道。'
    },
    {
      id: 'end_mie_shi_mo_zun', name: '灭世魔尊', grade: '传说', style: '悲壮', truth: 'truth_01', cond: '以毁灭回应世间一切不公',
      text: '你烧尽仙门，也烧尽旧规，最后连自己也一并点了。火光里没有人欢呼，也没有人敢哭，只剩火星顺着风飘过焦黑的田埂。\n\n后来焦土上长出新芽，新芽并不记得你，只知道这片土地曾被一场很烈的火翻过一遍。'
    }
  ],

  truths: [
    {
      id: 'truth_01', order: 1, name: '天道非天',
      hint: '天穹之上，也许并没有谁在看着人间。',
      text: '你在天道骗局的残卷里看见一行旧字：所谓天道，并非自然生成，而是前代仙人合炼的一座巨大阵盘。\n\n它按既定条文运转，收割香火、气运与寿元，维持一个早已无人记得的最初目的。阵盘还在转，只是再没人说得清，最初按下开关的人究竟想守住什么。'
    },
    {
      id: 'truth_02', order: 2, name: '仙帝为囚',
      hint: '坐得最高的那个人，也许从未走出过殿门。',
      text: '仙帝之位并非荣耀，而是一份看守的差事。每一位登顶者都要在帝座上替阵盘镇住万界裂缝，直到道骨被磨尽，再由下一位接替。\n\n所谓仙帝归来，不过是换了一任更清醒的囚徒。殿门外的雪落了多少年，没有人认真数过。'
    },
    {
      id: 'truth_03', order: 3, name: '轮回为炉',
      hint: '忘川的水一直往下流，下游却从没有人回来。',
      text: '轮回不是慈悲的归途，而是一座温养道果的炉。每一世悲欢离合都会炼出一缕最纯的执念，被阵盘悄然收走。\n\n修行者以为自己是在求长生，其实一直在替炉添柴。偶尔有魂魄在岸边停下，像是想起了什么，又很快被水声推着往前走。'
    },
    {
      id: 'truth_04', order: 4, name: '诸天是墓',
      hint: '十三界与万千星辰，摆得太整齐，像有人提前量过尺寸。',
      text: '诸天并非无垠，而是一位远古存在死后的墓室。星辰是长明灯，界域是墓砖，万族生灵是墓中生生不息的苔。\n\n那位存在的残念偶尔醒来，便成了世人敬畏的「天意」。没有人知道这座墓究竟埋了多久，也没有人敢问，墓门为什么还留着一道缝。'
    },
    {
      id: 'truth_05', order: 5, name: '执棋之人',
      hint: '每一场恰到好处的巧合，背后都有人提前挪过棋子。',
      text: '最早发现真相的并非你，而是一群不愿入墓的人。他们自毁姓名，藏在幕后拨动气运、挑起仙魔大战、扶持凡人逆袭，只为逼出一个能撕掉剧本的变数。\n\n你走的每一步，都有他们落子的回声。只是回声太齐，反而让人分不清，究竟是谁在借谁的手落子。'
    },
    {
      id: 'truth_06', order: 6, name: '蝴蝶改命',
      hint: '你随手种下的因，也许要过一百年才结果。',
      text: '剧本只写大势，不写每一片落叶。你幼年救下的一个人、放走的一个敌人、赠出的一卷功法，都可能长出剧本之外的枝节。\n\n所谓命数，从来不是一条线，而是无数条互相纠缠的河。你在岸边丢下的一颗石子，也许正在很远的下游，替谁挡开一场浪。'
    },
    {
      id: 'truth_07', order: 7, name: '破局之问',
      hint: '若天地是一张写好的纸，最后一笔该由谁来落？',
      text: '七枚碎片合在一起，指向同一个问题：当你看清所有安排，是照着最后一页走下去，还是亲手撕掉它？\n\n前代破局者都停在了这一问前。而你的答案，将决定这张剧本还能不能继续写下去。'
    }
  ],

  butterflies: [
    {
      id: 'bf_saved_child', title: '幼年救下的孩子', kind: 'person', style: '温情', delayMonths: 1440, crossLife: true,
      text: '一百二十年后的雪夜，一名披着帝袍的年轻人独自走到你旧居门前，肩上落满了雪。他眉心有一道旧疤，正是当年你背去药铺的那个孩子。他没有叩门，只抬手替你拂去门环上的积雪，低声说：「当年那碗药钱，我替你还了一辈子。如今换我来还你。」',
      choices: [
        { label: '让他进门，温一壶旧茶', hint: '只叙旧，不提恩', outcome: '你侧身让他进门，烧了一壶旧茶。他讲起自己如何从药铺学徒一步步走到帝座，讲到一半忽然停住，说这世上最暖的仍是当年你背他走过的那条雪路。', fx: { heart: -3, insight: 2 }, flags: { bf_child_emperor: true }, worldFlags: { emperorAlly: true }, truth: 'truth_06' },
        { label: '托他照看旧镇风雪', hint: '讨一方太平', outcome: '他没有推辞，只在你旧居四周画下一道帝纹。此后百年，乱兵与妖魔都绕开这座小镇，镇口老槐上多了一枚谁也认不得的印记。', fx: { heart: -1, stones: 120 }, flags: { bf_child_emperor: true }, worldFlags: { homelandWard: true } },
        { label: '提剑与他再走一程', hint: '并肩同道', outcome: '你拎起旧剑，他抖开帝袍，两个人踩着积雪走进夜色。那一夜之后，诸天记住了两个名字：一个坐在帝座上，一个立在帝座旁，谁也没向谁弯膝。', fx: { atk: 12, heart: -2 }, flags: { bf_child_emperor: true }, worldFlags: { emperorAlly: true } }
      ]
    },
    {
      id: 'bf_spared_enemy', title: '放走的敌人', kind: 'enemy', style: '悲壮', delayMonths: 1200, crossLife: true,
      text: '一百年后，当年被你放走的灰衣人带着三千黑甲围住旧宅。他鬓角全白，眼神却比当年更冷，勒马停在门前时，甲叶上还滴着夜露：「你当年说恩怨到此为止。我记了一百年，越想越觉得，只有把你这扇门也踏平，才算真的到此为止。」',
      choices: [
        { label: '横剑断墙前，了结旧账', hint: '今日断恩仇', outcome: '你在断墙前与他拆了三百招，最后一剑贴着他的肩胛掠过，钉住了他的披风。他跪在雪里大笑，说这一百年他只练成了一件事：怎么输得像个样子。', fx: { hp: -12, atk: 8, heart: 2 }, flags: { bf_enemy_ended: true }, worldFlags: { enemyReturned: true } },
        { label: '拿出旧约问他当年旧事', hint: '旧约问心', outcome: '你展开当年那纸旧约，只问一句：「你身后那三百人，是谁替你埋的？」他脸色骤变，黑甲阵中起了骚动。那一夜围宅之兵散了大半，他独自立在门外，始终没再抬手。', fx: { heart: -1, insight: 2 }, flags: { bf_enemy_broken: true }, worldFlags: { enemyReturned: true } },
        { label: '带人从后山撤走', hint: '留人弃空宅', outcome: '你领着宅中老小从后山小路撤走，把空宅留给那场恨意。他一把火烧了屋子，却在灰烬里翻出一坛你当年留下的伤药，抱着坛子坐到天亮，火星落了一肩。', fx: { heart: 2, stones: -40 }, flags: { bf_enemy_hollow: true }, worldFlags: { enemyReturned: true } }
      ]
    },
    {
      id: 'bf_gifted_manual', title: '随手赠出的功法', kind: 'era', style: '热血', delayMonths: 240, crossLife: true,
      text: '二十年后，九城十三州忽然兴起一门新道统。街头孩童都会念那半卷吐纳诀的开篇，连最偏远的矿镇都立起了刻着你当年字迹的石碑。开宗的那位杂役弟子站在碑前，对满场来客说：传法的人没留姓名，只留了一句「能练就别停」。',
      choices: [
        { label: '站在人群外看它开枝散叶', hint: '只在外围看', outcome: '你没有上前，只在人群外站了半日，听那半卷口诀被孩童念得七零八落。回程时一个扎总角的小童追上来，塞给你一颗麦芽糖，说是先生交代要谢那位没留名的前辈。', fx: { heart: -2, good: 15 }, flags: { bf_era_founded: true }, worldFlags: { eraFounded: true }, truth: 'truth_06' },
        { label: '托商队送去灵石与残篇', hint: '暗中添火', outcome: '你托相熟的商队送去三箱灵石与一册补全的残篇，落款处空着。新道统靠着这批东西熬过了最难的十年，后来门人遍天下，仍不知道那位无名客是谁。', fx: { stones: -80, good: 10, insight: 2 }, flags: { bf_era_founded: true }, worldFlags: { eraFounded: true } },
        { label: '走上高台亮出原篇', hint: '立威收印', outcome: '你一步步走上开宗大典的高台，亮出原篇。满场先静后服，新宗主亲手把掌门印捧还。道统归到了你名下，可台下那些曾把口诀当命的人，再抬头时眼里多了一层怕。', fx: { stones: 90, heart: 2, good: -5 }, flags: { bf_era_claimed: true }, worldFlags: { eraFounded: true } }
      ]
    },
    {
      id: 'bf_old_debt', title: '还清的旧账', kind: 'person', style: '温情', delayMonths: 120, crossLife: false,
      text: '十年后，当年当铺的少东家已经成了两淮商会的会长。他带着一本发黄的旧账本登门，翻到最后一页，上面是你当年一笔一划写下的还款日期。他合上账本说：「家父临终前念叨，这世上肯把旧账还清的人不多了。今日我不是来讨债的，是来还人情的。」',
      choices: [
        { label: '接过三城通商的契书', hint: '受他一份谢礼', outcome: '他没有多话，只把三城通商的契书推到你手边。契书末尾盖着两淮商会的大印，印旁添了一行小字：旧账已清，新谊长存。', fx: { stones: 90, good: 8 }, flags: { bf_debt_repaid: true } },
        { label: '留他吃一顿粗茶淡饭', hint: '粗饭抵厚礼', outcome: '你们在檐下的小桌边吃了一顿粗茶淡饭，谁也没提灵石。临走时他站在巷口说：往后你若有货要运，两淮商会的车马随你调遣。', fx: { heart: -2, good: 12 }, flags: { bf_debt_repaid: true }, worldFlags: { tradeAlly: true } },
        { label: '劝他添一条宽债新规', hint: '让善缘落到旁人', outcome: '他捏着笔想了片刻，当场添了一条新规：凡欠债者遇灾病，可延期三年，不得逼人卖儿卖女。新规贴出那天，两淮商会门前围了半条街的人。', fx: { good: 18, heart: -1 }, flags: { bf_debt_repaid: true }, worldFlags: { mercyRule: true } }
      ]
    },
    {
      id: 'bf_rain_kindness', title: '暴雨里帮过的老婆婆', kind: 'person', style: '温情', delayMonths: 180, crossLife: false,
      text: '十五年后，边关来了一队风尘仆仆的骑兵。为首的年轻守将翻身下马，从怀里取出一只补过三次的旧米袋，袋口还系着当年的红绳：「祖母走前一直念叨，那年暴雨里要不是有个孩子先替她抢收，她连冬天都熬不过。她让我把这条命带来的福气，分你一半。」',
      choices: [
        { label: '接过军粮与边关令符', hint: '收下旧日回响', outcome: '守将留下十车军粮和一枚边关令符。此后你在边关行走，只要把令符往桌上一放，再蛮横的关卡也会默默让出一条道。', fx: { stones: 60, good: 10 }, flags: { bf_rain_repaid: true }, worldFlags: { borderAlly: true } },
        { label: '问他边关还缺什么', hint: '把谢意再递一程', outcome: '守将愣了一下，说缺冬衣和伤药。你把自己能凑出的都塞进军车，他红着眼眶行了个军礼，说这一趟没白跑。', fx: { stones: -30, good: 20 }, flags: { bf_rain_repaid: true }, worldFlags: { borderAlly: true } },
        { label: '把旧米袋供进镇口祠堂', hint: '留个念想给镇子', outcome: '那只旧米袋被供进镇口祠堂，旁边添了一块小木牌，写着「暴雨抢收，一饭之恩」。后来镇上孩子路过，总会被老人拉着讲起那年的雨声。', fx: { heart: -3, good: 8 }, flags: { bf_rain_repaid: true } }
      ]
    },
    {
      id: 'bf_letter_secret', title: '拆开的旧信', kind: 'legacy', style: '悬疑', delayMonths: 96, crossLife: false,
      text: '八年后，那封旧信里提到的名字忽然出现在一桩灭门案的卷宗上。当年你拆开信时只当是一段旧事，如今才知信纸夹层里藏着一份没送出去的证词。衙门的人循着线找来，问你当年究竟看见了什么。',
      choices: [
        { label: '将旧信与证词呈上公堂', hint: '把旧案翻过来', outcome: '证词呈上公堂，旧案终于翻了。被判罪的那户人家跪在堂外不住磕头，主审官却在退堂后拉住你的袖子，低声说：这案子背后的人，你我都惹不起。', fx: { good: 12, heart: 1 }, flags: { bf_letter_testified: true }, truth: 'truth_01' },
        { label: '就灯烧信，不碰旧案', hint: '自保封口', outcome: '你把信纸凑到灯焰上，看着那个名字一点点卷成黑灰。案子最终不了了之，只是此后每逢雨夜，你总觉得门外有人轻轻问了一句：信呢？', fx: { heart: 2, stones: -10 }, flags: { bf_letter_burned: true } },
        { label: '顺着印记独查荒驿', hint: '追根查底', outcome: '你顺着信末那枚模糊的印记找到一座荒废驿站，在墙缝里摸出半本受潮的名册。第一页被人撕走了，只剩页脚一个墨迹未干的「天」字。', fx: { insight: 3, hp: -4 }, flags: { bf_letter_probed: true }, truth: 'truth_01' }
      ]
    },
    {
      id: 'bf_merchant_road', title: '商路上的善缘', kind: 'era', style: '幽默', delayMonths: 72, crossLife: false,
      text: '六年后，当年那支押空车的商队成了皇商，领队老头坐着八抬大轿堵在你门口，非要拉你入股。他拍着轿杠说：当年你替他查旧契，害他得罪了本地商会，却也让他在京城押对了一趟要命的货。「这买卖，算你三成。」',
      choices: [
        { label: '签字入股，跟着分账', hint: '跟着商队分账', outcome: '你提笔签了契，账本上的进项从此一年比一年厚。老头每回见你都拍大腿念叨：早知道当年该分你五成，省得如今你比我还像东家。', fx: { stones: 120 }, flags: { bf_road_rich: true }, worldFlags: { tradeAlly: true } },
        { label: '推掉股份，只讨一趟差事', hint: '替旧商队留后路', outcome: '你推了股份，只要商队每年替边镇运一趟平价粮。老头骂你傻，却还是把这一条写进皇商契书最显眼的位置。', fx: { stones: 30, good: 14 }, flags: { bf_road_rule: true }, worldFlags: { tradeAlly: true } },
        { label: '让老头把旧事刻成商训', hint: '留名商训', outcome: '老头把你当年查账的法子刻在商会照壁上，取名「空车训」。后来皇商弟子入门第一课，就是听先生讲那辆在城门外停了三天的空车。', fx: { insight: 2, stones: 50 }, flags: { bf_road_legend: true } }
      ]
    },
    {
      id: 'bf_river_rescue', title: '逆流救下的人', kind: 'person', style: '热血', delayMonths: 150, crossLife: false,
      text: '十二年后，一名独臂剑修踏进你的院子，把一柄断剑插在石桌上，震得茶碗跳了一下。你认出他是当年上游洪水里被救出的少年。「我后来拜入剑宗，做了三州斩妖使。今日来不是报恩，是有人要动你，我先来替你挡第一剑。」',
      choices: [
        { label: '按住断剑，问清来敌', hint: '问清敌踪再出手', outcome: '他说来的是北境妖帅的先锋。你们在镇外河口守了三日，斩妖七十二头，河水都被染成暗红。战后他把断剑留在石桌上，说下次再见，或许就该换你救他了。', fx: { atk: 6, heart: -2 }, flags: { bf_river_ally: true }, worldFlags: { riverGuard: true } },
        { label: '劝他收剑回边关去', hint: '不把旧恩拖下水', outcome: '他沉默良久，最终收剑离去，只在镇外留下十二道浅浅的剑痕。妖物闯镇那夜，十二道剑痕齐齐亮起，把整座镇子圈在了里面。', fx: { good: 10, heart: -1 }, flags: { bf_river_ally: true }, worldFlags: { riverGuard: true } },
        { label: '递给他一件当年旧物', hint: '把恩情折成旧物', outcome: '你翻出当年救他时划破的旧蓑衣递过去。他双手接过，郑重叠好收进怀里，说这样也好，往后谁问起，他就说救命恩人是个连名字都不肯留的怪人。', fx: { heart: -3, insight: 1 }, flags: { bf_river_ally: true } }
      ]
    },
    {
      id: 'bf_spared_beast', title: '放过的小兽', kind: 'person', style: '温情', delayMonths: 120, crossLife: false,
      text: '十年后，山林里多了一群不伤人的白额狼。为首的母狼左耳缺了一角，正是当年你解开兽夹放走的那只小兽。它叼着一株百年灵草放在你门槛上，狼群在院外伏了半夜，绿眼睛在暗处一明一灭，像在守一场很旧的约。',
      choices: [
        { label: '收下门槛上的灵草', hint: '记一份兽情', outcome: '灵草入药，药香在屋里飘了三日。此后你进山采药，总有一双绿眼睛在远处不远不近地跟着，替你撵走更凶的东西。', fx: { insight: 2, heart: -2 }, flags: { bf_beast_friend: true }, worldFlags: { beastAlly: true } },
        { label: '立一块界碑护住狼群', hint: '替狼群圈块安稳地', outcome: '你在山界立了块刻着爪印的无字碑。猎户见了绕道走，狼群从此有了安稳的栖处。母狼离开时在你脚边轻轻蹭了一下，像说了句谢谢。', fx: { good: 14 }, flags: { bf_beast_friend: true }, worldFlags: { beastAlly: true } },
        { label: '留下灵草，点艾草赶走狼群', hint: '收了药便断念想', outcome: '你收下灵草，转头点起一把驱兽的艾草。狼群在坡上望了你很久才慢慢散去，那株灵草后来救了你的命，你却总想起那双绿眼睛。', fx: { insight: 3, heart: 1 }, flags: { bf_beast_apart: true } }
      ]
    },
    {
      id: 'bf_freed_prisoner', title: '放出的囚徒', kind: 'enemy', style: '悬疑', delayMonths: 720, crossLife: true,
      text: '六十年后，一座新起的魔城悬赏你的头颅。城主戴着半张铁面，坐在旧牢改建的大殿里，声音沙哑：「当年你放我出牢时说我还有救。我信了你六十年，可这世道没给我第二条路。今日请你来，只想问一句——当年那句话，你后悔没有？」',
      choices: [
        { label: '拔剑了断，不再放他', hint: '今日不再放行', outcome: '你拔剑出鞘，他摘下面具。那一战打了三天三夜，魔城塌了半边城墙。最后他躺在碎石里望着天，说：至少你当年没骗我。', fx: { hp: -15, heart: 2, atk: 10 }, flags: { bf_prisoner_ended: true }, worldFlags: { darkCity: true } },
        { label: '把半块干粮推到他面前', hint: '拿旧干粮再劝一回', outcome: '你把当年那半块干粮推到他面前。他盯着它看了很久，忽然伸手撕了悬赏令。魔城没有散，可从那天起，城里多了一条不杀降者的规矩。', fx: { good: 12, heart: -1 }, flags: { bf_prisoner_changed: true }, worldFlags: { darkCity: true } },
        { label: '转身出城，任他自己选', hint: '不替他背答案', outcome: '你没有回答，转身走出魔城，身后始终没有追兵。后来听说城主摘了那半张铁面，没人知道他去了哪里，只知道悬赏令上的名字换成了旁人。', fx: { heart: 1, insight: 2 }, flags: { bf_prisoner_free: true }, worldFlags: { darkCity: true } }
      ]
    },
    {
      id: 'bf_secret_kept', title: '守住的秘密', kind: 'legacy', style: '悬疑', delayMonths: 84, crossLife: false,
      text: '七年后，当年被你替人瞒下的秘密还是漏了风声。旧主的后人循线找到你，身后跟着两名宗门执事。他们没有拔剑，只把一只封着蜡的旧匣子放在桌上：「我们只想知道，当年你为何肯替一个死人守口如瓶。」',
      choices: [
        { label: '把当年旧事原原本本讲出', hint: '把担子放下来', outcome: '你把当年的旧事原原本本讲了一遍。两名执事听完沉默良久，收起匣子起身离开。旧主后人走到门口又回头，说：原来他最后那几年，不是一个人。', fx: { heart: -2, insight: 2 }, flags: { bf_secret_told: true } },
        { label: '把匣子推回去，一字不提', hint: '守到最后一句', outcome: '你把匣子原样推回去，一个字也没多说。他们盯了你半晌，终究没有逼问。后来那只匣子被供进祠堂，再没有人打开过。', fx: { heart: -1, good: 8 }, flags: { bf_secret_kept: true } },
        { label: '拿秘密换一个承诺', hint: '用旧事换承诺', outcome: '你答应开口，条件是旧主后人不再追究当年受牵连的旧仆。他们点头应下。你讲完旧事，胸口那块压了多年的石头终于挪开一角。', fx: { good: 10, stones: 40 }, flags: { bf_secret_traded: true } }
      ]
    },
    {
      id: 'bf_broken_promise', title: '违背的诺言', kind: 'legacy', style: '悲壮', delayMonths: 108, crossLife: true,
      text: '九年后，你当年许下却没做到的承诺终于有了回音。那个等了你九年的人已经病重，托人捎来一支旧木簪，簪头磨得发亮：「我不怪你，只想在走之前问一句——你当年说会回来，是不是真心的？」',
      choices: [
        { label: '赶去旧屋见最后一面', hint: '赶去把话听完', outcome: '你连夜赶路，鞋底磨穿。那人见到你时已经说不出话，只把木簪放进你掌心，轻轻笑了一下。那一笑让你在后来的许多年里，都不敢再轻易许诺。', fx: { heart: 3, insight: 2 }, flags: { bf_promise_kept: true } },
        { label: '托快马捎去灵药与信', hint: '迟来的药也送', outcome: '灵药续了那人半年性命。回信只有短短四个字：我信你了。你把信纸折好贴身收着，往后再没让任何人空等过。', fx: { stones: -60, heart: 1, good: 8 }, flags: { bf_promise_mended: true } },
        { label: '将木簪埋在分别的旧路口', hint: '不回头地走开', outcome: '你没有去，只把木簪留在当年分别的旧路口。风吹雨打，簪子渐渐陷进泥里。此后每逢听见有人许愿，你都会下意识别过脸去。', fx: { heart: 3 }, flags: { bf_promise_broken: true } }
      ]
    },
    {
      id: 'bf_taught_beggar', title: '教给乞儿的一式', kind: 'era', style: '幽默', delayMonths: 200, crossLife: false,
      text: '十六年后，江湖上出了个专偷贪官的怪侠，轻功路数古怪，自称跟一个「蹲在墙根啃冷馍的先生」学的一式。官府贴出的画像上，他怀里总揣着半块冷馍，逢人便说这招叫「不饿就行」。',
      choices: [
        { label: '在酒楼里认下这个徒弟', hint: '凑个热闹认徒弟', outcome: '你在酒楼里认下他，他当场磕了三个响头，起身时顺手摸走了邻桌恶霸的钱袋。你哭笑不得，到底没让他还回去。', fx: { stones: 60, heart: -2, good: 8 }, flags: { bf_beggar_disciple: true }, worldFlags: { folkHero: true } },
        { label: '教他一式保命的', hint: '多教一式保命法', outcome: '你教了他一式最不起眼的卸力法。他学得极快，临走把偷来的半袋灵石硬塞给你当学费。你收下后，转手分给了巷口的乞儿。', fx: { good: 14, insight: 2 }, flags: { bf_beggar_disciple: true }, worldFlags: { folkHero: true } },
        { label: '低头喝茶，装作不认识', hint: '只听热闹不沾身', outcome: '你低头喝茶，听满堂茶客讲那怪侠如何把贪官吊在城楼上。讲到精彩处，你也跟着笑了一声，杯盖轻轻碰了碰碗沿。', fx: { heart: -1 }, flags: { bf_beggar_legend: true } }
      ]
    },
    {
      id: 'bf_planted_tree', title: '种下的旧树', kind: 'legacy', style: '温情', delayMonths: 360, crossLife: true,
      text: '三十年后，你当年随手种在破庙前的那棵小树，已经长成能遮半条街的浓荫。树下聚起茶摊、书肆和说书人，慢慢成了一条新街。有人在树干上刻了你的名字，也有人刻了另一个名字——那是当年替你浇水的人。',
      choices: [
        { label: '搬条凳子坐一整个下午', hint: '坐树下听一下午', outcome: '你听卖茶阿婆讲了一下午家长里短，又听孩童念了半篇新写的赋。临走时你在树干上添了一行小字：树是大家的，别砍。', fx: { heart: -3, good: 10 }, flags: { bf_tree_kept: true } },
        { label: '掏钱在树边盖起义学', hint: '把树荫分给孩子', outcome: '义学落成那天，树下挤满了来念书的孩子。教书先生坚持在门匾上题你的名字，你摆摆手，只让他写「半城荫」三个字。', fx: { stones: -70, good: 20 }, flags: { bf_tree_school: true }, worldFlags: { halfCityShade: true } },
        { label: '折一枝新枝插进包袱', hint: '带着树荫去别处', outcome: '你折下一枝新枝插进包袱，继续赶路。后来那枝树苗在别处生了根，又长成一棵遮街的大树。世人只道此树有灵，不知道它认得同一双手。', fx: { insight: 2, heart: -1 }, flags: { bf_tree_carried: true } }
      ]
    },
    {
      id: 'bf_sword_left', title: '留在石缝里的剑', kind: 'legacy', style: '热血', delayMonths: 600, crossLife: true,
      text: '五十年后，一个少年从石缝里拔出了你当年随手留下的旧剑。剑身锈迹落尽，露出你刻在剑脊上的半句剑诀。少年凭这一剑破了山门大比，如今背着剑走了三千里路，只想见一见刻字的人。',
      choices: [
        { label: '念出后半句剑诀给他听', hint: '把后半句交出去', outcome: '你把后半句剑诀念给他听，少年当场在石壁上试了一剑，石屑纷飞如雪。他跪下要拜师，你只让他把剑练好，别辜负石缝里那五十年的锈。', fx: { good: 12, insight: 3 }, flags: { bf_sword_heir: true }, worldFlags: { swordLine: true } },
        { label: '折根树枝试他一剑', hint: '折枝试他三剑', outcome: '你从路边折了根树枝，与他在院中对拆三剑。第三剑落下，少年的剑脱手飞出，他却不恼，爬起身捡剑再拜。你终于点头，把剑诀补全了半句。', fx: { atk: 8, heart: -1 }, flags: { bf_sword_heir: true }, worldFlags: { swordLine: true } },
        { label: '叫少年把剑插回石缝', hint: '让旧剑留在原处', outcome: '少年不解，却还是照做了。旧剑重新卡进石缝，锈迹慢慢爬回剑脊。你转身离开时想，有些东西留在原处，或许比传到谁手里更长久。', fx: { heart: 1, insight: 1 }, flags: { bf_sword_left: true } }
      ]
    },
    {
      id: 'bf_planted_poison', title: '种下的毒草', kind: 'enemy', style: '悲壮', delayMonths: 480, crossLife: false,
      text: '四十年后，你当年随手种在药圃边的一株毒草蔓延成灾。整座山谷的灵植都被它绞杀，谷中修士死的死、逃的逃。一个满身毒疮的老者拄着拐站在你面前，声音嘶哑：「你可知这草叫什么？它叫『无心』——种它的人，从来不想后果。」',
      choices: [
        { label: '入谷亲手清毒', hint: '自己种下自己清', outcome: '你在毒谷里烧了七天七夜，毒烟熏得双眼通红。草根终于清尽时，你咳出一口黑血，却听见山谷深处重新有了鸟叫。', fx: { hp: -18, heart: -2, good: 10 }, flags: { bf_poison_cleared: true } },
        { label: '翻药典配解方救幸存者', hint: '把谷里的人背出来', outcome: '你翻遍旧药典，以毒攻毒配出解方，从谷里背出十余名被困的修士。他们不知毒草是你种的，只把你当救命恩人，你受着这份谢，心里却沉得厉害。', fx: { stones: -60, good: 14, heart: 1 }, flags: { bf_poison_mended: true } },
        { label: '封了谷口，任毒草自成一方', hint: '立碑写明入者自负', outcome: '你没有清谷，只在谷口立了一块石碑，刻着四个字：入者自负。后来毒谷成了禁地，也成了不少走投无路之人的藏身处。', fx: { heart: 2, insight: 2 }, flags: { bf_poison_kept: true } }
      ]
    },
    {
      id: 'bf_saved_rival', title: '救下的宿敌', kind: 'enemy', style: '热血', delayMonths: 360, crossLife: false,
      text: '三十年后，当年被你从山洪里拖出来的宿敌，已是北境第一刀客。他把刀横在膝上，看了你很久才开口：「我恨了你半辈子，也欠了你半辈子。今日我把刀放这儿，你若有难，我替你出一次刀；出完这一刀，恩怨两清。」',
      choices: [
        { label: '把这一刀之约收下', hint: '把刀约留到以后', outcome: '你把刀推回去，说等真需要时再来取。他哼了一声提刀离开，却把一枚旧刀穗留在桌上。后来那枚刀穗替你挡过一次暗杀。', fx: { atk: 8, heart: -1 }, flags: { bf_rival_oath: true } },
        { label: '请他当场还了这一刀', hint: '当场把账结清', outcome: '你请他当场还了这一刀，去斩了城外盘踞多年的山匪。刀落之后，他头也不回地走进风里。你站在匪寨前，忽然觉得肩上的旧账轻了许多。', fx: { good: 10, stones: 50 }, flags: { bf_rival_cleared: true } },
        { label: '把当年救人的话说明白', hint: '救你原不为今日', outcome: '他怔了很久，忽然仰头大笑，笑完把刀收回鞘里：「行，那这一刀不算还恩，算我乐意。」此后北境多了一个常来你院里讨酒喝的刀客。', fx: { heart: -3, good: 8 }, flags: { bf_rival_friend: true }, worldFlags: { northBladeAlly: true } }
      ]
    },
    {
      id: 'bf_written_letter', title: '写下的那封信', kind: 'legacy', style: '悬疑', delayMonths: 300, crossLife: true,
      text: '二十五年前你随手写下的那封信，兜兜转转落到一位史官手里。信里不过几句家常，却恰好记下了当年一场被官方抹去的旧事。如今史官捧着发黄的信纸站在你门前，问你愿不愿意把剩下的话补完。',
      choices: [
        { label: '把余下的旧事讲给史官', hint: '把旧事留给后世', outcome: '史官在你院里坐了三天，记满两册竹简，墨迹还没干透。临别时他收好笔说：史书不一定是真的，但您这几页，我尽量一字不改。', fx: { insight: 3, good: 8 }, flags: { bf_letter_history: true }, truth: 'truth_01' },
        { label: '提笔补一句，其余让他自己查', hint: '只添一句，其余留白', outcome: '你提笔在信末添了一句：此事非天意，乃人祸。史官盯着那行字看了半晌，才郑重收进袖中，像收起一块还烫手的炭。', fx: { insight: 2, heart: -1 }, flags: { bf_letter_history: true }, truth: 'truth_01' },
        { label: '拿孤本换回旧信烧掉', hint: '把旧信封进火里', outcome: '史官不肯给，你便拿一册更珍贵的孤本换回了信。信纸烧尽时，你听见门外传来一声长叹，那声叹息后来常常落进你梦里。', fx: { heart: 2, stones: -40 }, flags: { bf_letter_burned2: true } }
      ]
    },
    {
      id: 'bf_sealed_demon', title: '封印的魔物', kind: 'enemy', style: '悲壮', delayMonths: 1440, crossLife: true,
      text: '一百二十年后，当年被你以半条命封在枯井下的魔物破封而出。它没有立刻屠城，而是循着旧气息寻到你的转世之身，伏在窗外轻声问：「你封印我时说，一百年后若我还想杀人，便来找你。如今我来了，你还拦不拦？」',
      choices: [
        { label: '耗尽此身再封它一次', hint: '守一百年前的约', outcome: '你以这一世的修为重布旧阵，魔物在阵中嘶吼，却始终没对你下死手。阵成那一刻，它忽然笑了：「你还是老样子，一点没变。」', fx: { hp: -20, heart: -2, insight: 2 }, flags: { bf_demon_sealed: true }, truth: 'truth_04' },
        { label: '问它这一百年想明白了什么', hint: '把话摊开慢慢问', outcome: '魔物沉默了很久，说它想明白了一件事：当年那些人该死，可城里那些孩子不该。它转身走了，没有屠城，只带走了一口旧井。', fx: { good: 15, insight: 3 }, flags: { bf_demon_talked: true }, truth: 'truth_04' },
        { label: '抱住它一起坠入枯井', hint: '抱着它一起坠井', outcome: '你抱住魔物一起坠入枯井，井底阵纹骤然亮起。多年后有人从井口路过，还能听见底下隐约传来两个声音，一个在骂，一个在笑。', fx: { hp: -25, heart: 2, atk: 10 }, flags: { bf_demon_ended: true }, worldFlags: { wellQuiet: true } }
      ]
    }
  ],

  ultimateTruth: '万古并非牢不可破。天道是一座阵，轮回是一座炉，诸天是一座墓，幕后有人执棋；可执棋者最怕的，是棋子忽然自己睁开了眼。当七枚真相归一，剧本的最后一页只剩一片空白。你没有照着任何人的安排落笔，而是写下自己的名字——从这一刻起，所谓天命，不过是你走过的路留下的注脚。',

  plotButterflies: {
    'p_child_fever:0': { id: 'bf_saved_child', delayMonths: 1440 },
    'p_old_enemy:2': { id: 'bf_spared_enemy', delayMonths: 1200 },
    'p_child_words:0': { id: 'bf_gifted_manual', delayMonths: 240 },
    'p_youth_debt:0': { id: 'bf_old_debt', delayMonths: 120 },
    'p_teen_rain:1': { id: 'bf_rain_kindness', delayMonths: 180 },
    'p_teen_letter:2': { id: 'bf_letter_secret', delayMonths: 96 },
    'p_adult_trade:0': { id: 'bf_merchant_road', delayMonths: 72 },
    'p_adult_omen:0': { id: 'bf_river_rescue', delayMonths: 150 }
  }
};
