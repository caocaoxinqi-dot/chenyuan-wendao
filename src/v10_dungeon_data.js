(function(){
'use strict';
const DUNGEONS = [
  {
    id:'d_wanjian', name:'万剑神冢', subtitle:'剑主埋骨，万剑守陵', glyph:'剑', worldId:'qingming', locId:'qm_forbidden',
    danger:4, realm:2, mechanics:['剑阵排序','万剑归宗'],
    story:'上古剑主坐化前把毕生佩剑尽数葬入神冢。千年后剑冢重开，剑灵只认懂剑序的人。',
    lore:'冢中四阵：问剑、听剑、断剑、归剑。阵眼按「先问心，再听锋，后断执，终归鞘」排列，错一步便被万剑穿心。',
    stages:[
      { id:'s1', name:'问剑台', mechanic:'剑阵排序', mechanicDesc:'四座剑碑依次亮起，第一座刻着「问心」。',
        text:'剑碑林立，碑上剑痕如新。你先站到哪一座碑前？',
        choices:[
          { id:'a', label:'站到「问心」碑前', hint:'先问己心，再问剑锋', result:'剑碑轻鸣，万剑垂首，剑意入体。', correct:true, effects:{ insight:1, stones:15 } },
          { id:'b', label:'直接拔碑顶古剑', hint:'先拿剑再说', result:'古剑反震，剑气割开肩头。', effects:{ hp:-6, heart:1 } }
        ] },
      { id:'s2', name:'听剑廊', mechanic:'剑阵排序', mechanicDesc:'廊中万剑低鸣，只有一柄在唤你的名字。',
        text:'剑鸣如潮，你闭眼去听那柄与你共鸣的剑。',
        choices:[
          { id:'a', label:'循着最轻的剑鸣走', hint:'听锋而不逐响', result:'你握住那柄轻鸣之剑，剑身温顺如旧友。', correct:true, effects:{ insight:1, flag:'wanjian_listen' } },
          { id:'b', label:'追逐最响的那柄剑', hint:'声势最大最像宝器', result:'巨响炸开，你被声浪震得气血翻涌。', effects:{ hp:-5 } }
        ] },
      { id:'s3', name:'断剑池', mechanic:'剑阵排序', mechanicDesc:'池中浮着你的执念，需以剑意斩断。',
        text:'池水映出你握剑的手，也映出你舍不得放下的旧物。',
        choices:[
          { id:'a', label:'挥剑斩断水中旧影', hint:'断执方能容万剑', result:'水面裂开，执念化作一缕剑光没入眉心。', correct:true, effects:{ insight:1, heart:-1 } },
          { id:'b', label:'伸手捞起旧影', hint:'那是我的东西', result:'旧影缠上手腕，心魔趁虚而入。', effects:{ heart:2 } }
        ] },
      { id:'s4', name:'归剑台', mechanic:'剑阵排序', mechanicDesc:'万剑归鞘，最后一拜决定剑冢是否认主。',
        text:'万剑悬空，剑尖齐齐指向你。归鞘或强取，只在一念。',
        choices:[
          { id:'a', label:'以剑礼归鞘', hint:'终归鞘，剑心自成', result:'万剑齐鸣后归鞘，神冢认可了你的剑序。', correct:true, effects:{ insight:1, flag:'wanjian_order' } },
          { id:'b', label:'强收万剑入囊', hint:'全带走', result:'剑鞘炸裂，你被反噬得气血大损。', effects:{ hp:-7, heart:1 } }
        ] }
    ],
    boss:{ id:'b_wanjian', name:'万剑冢主', desc:'由万柄断剑拼成的剑灵，剑意如潮。', mechanic:'万剑归宗', mechanicDesc:'剑序全对时，万剑会为你让开一线。' },
    hiddenClear:{ type:'allCorrect', flag:'wanjian_order', desc:'四阵全按「问心、听锋、断执、归鞘」走完，在归剑台以剑礼收官，万剑自动归鞘，无需与冢主死战。', hint:'每一阵都选顺应剑序的那一项。', rewardTreasure:'leg_wangu_jianpu' },
    rewards:{ stones:120, insight:3, treasures:['rel_wangjian_bei','cur_jianhun_deng'], materials:['iron','star'], herbs:['xuelian'] },
    repeatReward:{ stones:35, insight:1 }
  },
  {
    id:'d_lunhui', name:'轮回古塔', subtitle:'六道轮转，前尘照影', glyph:'轮', worldId:'huangquan', locId:'hq_sect',
    danger:4, realm:2, mechanics:['轮回记忆','六道轮转'],
    story:'渡主旧祠下压着一座七层古塔，每一层都是一世轮回。塔灵要你记起自己是谁。',
    lore:'塔中轮回镜会抹去记忆。只有牢牢记住本名、不贪来世富贵的人，才能在顶层走出轮回。',
    stages:[
      { id:'s1', name:'初世门', mechanic:'轮回记忆', mechanicDesc:'门后传来婴儿啼哭，你仿佛刚投胎。',
        text:'塔门开启，你忽然忘了自己为何而来，只记得手里攥着一枚旧铜钱。',
        choices:[
          { id:'a', label:'握紧铜钱默念本名', hint:'先记住自己是谁', result:'铜钱发烫，记忆回笼，你迈过初世门。', correct:true, effects:{ insight:1, stones:12 } },
          { id:'b', label:'把铜钱扔进门内', hint:'身外之物', result:'铜钱落地，你被轮回风卷得头晕目眩。', effects:{ heart:1, hp:-4 } }
        ] },
      { id:'s2', name:'轮回台', mechanic:'轮回记忆', mechanicDesc:'台上映出你前世富贵与今世微末。',
        text:'轮回台问：可愿舍今世记忆，换来世富贵？',
        choices:[
          { id:'a', label:'记起前世姓名', hint:'前世今生皆是我', result:'你唤出前世真名，轮回台轰然一震，暗记下你的道心。', correct:true, effects:{ flag:'lunhui_remember', insight:1, hidden:true } },
          { id:'b', label:'点头换来世富贵', hint:'下辈子投个好胎', result:'幻象入脑，你沉迷片刻，醒来心魔滋生。', effects:{ heart:2, stones:20 } }
        ] },
      { id:'s3', name:'六道廊', mechanic:'六道轮转', mechanicDesc:'六扇门后是天道、人道、修罗道……你只能走一扇。',
        text:'六道门同时打开，门内都有人在喊你的名字。',
        choices:[
          { id:'a', label:'走回人道旧门', hint:'不贪天道修罗道', result:'你从人道门走出，脚下影子稳如磐石。', correct:true, effects:{ insight:1, heart:-1 } },
          { id:'b', label:'踏进天道金门', hint:'一步登天', result:'金门后空无一物，你被光刃割伤。', effects:{ hp:-6 } }
        ] },
      { id:'s4', name:'忘川井', mechanic:'六道轮转', mechanicDesc:'井水能洗净记忆，也能洗净轮回印。',
        text:'井口浮着前世的自己，他伸手要拉你留下。',
        choices:[
          { id:'a', label:'与前世击掌后转身', hint:'记得，但不回头', result:'前世化作流光融入你眉心，轮回印松动。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'跳进井里追前世', hint:'回去看看', result:'井水刺骨，你被轮回气绞得气血翻腾。', effects:{ hp:-7, heart:1 } }
        ] }
    ],
    boss:{ id:'b_lunhui', name:'轮回塔灵', desc:'六道轮盘所化塔灵，每回合换一种面孔。', mechanic:'六道轮转', mechanicDesc:'若在轮回台记起前世，塔灵会认你为旧主。' },
    hiddenClear:{ type:'flag', flag:'lunhui_remember', desc:'在轮回台选择「记起前世姓名」，顶层塔灵会认出旧主，开启轮回通道直接通关。', hint:'轮回台前别贪来世富贵。', rewardTreasure:'leg_lunhui_quan' },
    rewards:{ stones:110, insight:4, treasures:['rel_huangquan_deng','cur_wangchuan_zhou'], materials:['jade'], herbs:['chixue'] },
    repeatReward:{ stones:30, insight:1 }
  },
  {
    id:'d_zangxian', name:'葬仙禁地', subtitle:'仙骸镇棺，帝诏封陵', glyph:'葬', worldId:'taichu', locId:'tc_forbidden',
    danger:5, realm:3, mechanics:['仙棺封印','帝威压'],
    story:'太初帝庭把陨落仙人的尸骸封在九口仙棺里。棺阵松动，守棺残阵仍在按帝诏点名。',
    lore:'九棺按「天、地、玄、黄、宇、宙、洪、荒、帝」排列，帝棺居中。只有按诏文顺序落印，才能封住仙骸。',
    stages:[
      { id:'s1', name:'棺阵外', mechanic:'仙棺封印', mechanicDesc:'九口石棺围成一圈，棺盖刻着不同帝诏。',
        text:'第一口棺上刻着「天地玄黄」，你手中只有一枚镇棺印。',
        choices:[
          { id:'a', label:'从「天」棺开始依次落印', hint:'按诏文顺序', result:'帝诏亮起，第一口棺安静下去。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'先开正中的帝棺', hint:'最好的东西肯定在中间', result:'帝棺喷出尸气，你被冲得连退数步。', effects:{ hp:-7, heart:1 } }
        ] },
      { id:'s2', name:'帝威阶', mechanic:'帝威压', mechanicDesc:'石阶上残诏压顶，跪者生，立者伤。',
        text:'残诏悬在头顶，守棺残阵冷冷看着你。',
        choices:[
          { id:'a', label:'站着读完残诏再走', hint:'读懂了诏文，帝威自散', result:'你读出诏中缺字，帝威如潮水退去。', correct:true, effects:{ insight:1, stones:15 } },
          { id:'b', label:'跪着爬过石阶', hint:'保命要紧', result:'你爬过石阶，膝盖生疼，心气也矮了半截。', effects:{ hp:-4, heart:1 } }
        ] },
      { id:'s3', name:'仙骸廊', mechanic:'仙棺封印', mechanicDesc:'仙骸的手指在棺缝里轻轻敲击，像在数数。',
        text:'你听清它敲的是「三长两短」，对应廊中五盏魂灯。',
        choices:[
          { id:'a', label:'按三长两短点亮魂灯', hint:'顺着仙骸的节奏', result:'五灯齐亮，仙骸安静下来，廊中落下仙光。', correct:true, effects:{ insight:1, flag:'zangxian_lamp' } },
          { id:'b', label:'一口气吹灭所有魂灯', hint:'黑灯瞎火好摸宝', result:'黑暗里仙骸暴起，你挨了一爪。', effects:{ hp:-8 } }
        ] },
      { id:'s4', name:'帝棺前', mechanic:'仙棺封印', mechanicDesc:'帝棺上缺一枚印，印文正是「封」。',
        text:'你手中的镇棺印只差最后一按。',
        choices:[
          { id:'a', label:'以「封」字印合棺', hint:'封棺而非开棺', result:'帝棺合拢，仙骸彻底沉寂，禁地认可了你的封印。', correct:true, effects:{ insight:1, flag:'zangxian_sealed' } },
          { id:'b', label:'撬开帝棺看看', hint:'仙帝陪葬必有大宝', result:'棺盖弹开，仙光如刀，你被割得满身是血。', effects:{ hp:-9, heart:1 } }
        ] }
    ],
    boss:{ id:'b_zangxian', name:'守棺仙骸', desc:'被帝诏锁了万年的仙骸，见活人就抓。', mechanic:'仙棺封印', mechanicDesc:'若四棺归位，仙骸会把你当成新的守棺人。' },
    hiddenClear:{ type:'allCorrect', flag:'zangxian_sealed', desc:'四阵全按诏文与仙骸节奏完成封印，帝棺合拢后仙骸认你为守棺人，直接开启仙藏。', hint:'封棺不撬棺，顺序不能乱。', rewardTreasure:'leg_taichu_jing' },
    rewards:{ stones:150, insight:5, treasures:['rel_diyu_gui','cur_diyin'], materials:['star','jade'], herbs:['xuelian','chixue'] },
    repeatReward:{ stones:40, insight:2 }
  },
  {
    id:'d_longgong', name:'上古龙宫', subtitle:'潮落龙眠，珠归旧位', glyph:'龙', worldId:'haiyang', locId:'hy_hidden',
    danger:4, realm:2, mechanics:['潮汐水位','龙珠归位'],
    story:'上古龙宫沉在归墟之侧，潮汐每退一次才露出一角。龙珠失位，守宫龙灵因此狂躁。',
    lore:'龙宫三门随潮位开合：低潮走龙门，平潮走水廊，高潮走贝道。归位龙珠需避水珠钥，否则水压会把人挤扁。',
    stages:[
      { id:'s1', name:'潮门', mechanic:'潮汐水位', mechanicDesc:'三门随潮位升降，此刻潮线刻在门柱上。',
        text:'门柱水痕显示：潮水正在退去，龙门露出水面。',
        choices:[
          { id:'a', label:'趁退潮走龙门', hint:'低潮走龙门', result:'你踏着湿滑龙阶入宫，水压大减。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'逆着潮水走贝道', hint:'贝道看上去更近', result:'潮水倒灌，你被拍在宫墙上。', effects:{ hp:-6 } }
        ] },
      { id:'s2', name:'水廊', mechanic:'潮汐水位', mechanicDesc:'水廊半淹，壁上潮纹指出下一个平潮点。',
        text:'平潮只维持片刻，水廊尽头亮着一枚龙珠虚影。',
        choices:[
          { id:'a', label:'等平潮再穿水廊', hint:'平潮走水廊', result:'你踩着平潮穿过水廊，衣角都没湿。', correct:true, effects:{ insight:1, stones:15 } },
          { id:'b', label:'直接潜水冲过去', hint:'憋口气就行', result:'水压骤增，你憋得眼前发黑。', effects:{ hp:-7 } }
        ] },
      { id:'s3', name:'龙珠台', mechanic:'龙珠归位', mechanicDesc:'台上四个珠位，龙珠缺了一颗。',
        text:'珠位旁刻着「东、南、西、北」，龙珠虚影指向正北。',
        choices:[
          { id:'a', label:'把龙珠虚影引向正北', hint:'北位空着', result:'龙珠虚影归位，台面亮起柔和龙光。', correct:true, effects:{ insight:1, flag:'longgong_pearl' } },
          { id:'b', label:'把龙珠按进东位', hint:'东为上首', result:'龙珠炸出一圈水刃，割伤你的手臂。', effects:{ hp:-6 } }
        ] },
      { id:'s4', name:'龙眠殿', mechanic:'龙珠归位', mechanicDesc:'守宫龙灵盘在殿柱上，鼻息带潮。',
        text:'龙灵半睁着眼，殿中水压已到胸口。',
        choices:[
          { id:'a', label:'以避水诀缓步退出殿外', hint:'不惊龙灵', result:'你退出龙眠殿，龙灵重新闭眼，龙宫认可了你的克制。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'伸手去摸龙灵逆鳞', hint:'逆鳞最值钱', result:'龙灵暴怒，一尾把你抽飞。', effects:{ hp:-9, heart:1 } }
        ] }
    ],
    boss:{ id:'b_longgong', name:'守宫龙灵', desc:'龙宫最后一条古龙的残灵，鳞下藏着整座宝库。', mechanic:'龙珠归位', mechanicDesc:'带避水珠钥可在龙珠台直接归位龙珠，龙灵会放行。' },
    hiddenClear:{ type:'key', keyId:'key_bishui', desc:'持有「避水珠钥」时，可在龙眠殿前直接归位龙珠，避水而行，不用与龙灵死战。', hint:'先在别处找到避水珠钥。', rewardTreasure:'leg_longgong_dian' },
    rewards:{ stones:130, insight:4, treasures:['rel_longzhu_sui','cur_longxian_xiang'], materials:['star','jade'], herbs:['xuelian'] },
    repeatReward:{ stones:35, insight:1 }
  },
  {
    id:'d_xuechi', name:'天魔血池', subtitle:'血池照影，魔念噬心', glyph:'血', worldId:'yaogu', locId:'yg_abyss',
    danger:5, realm:3, mechanics:['血池献祭','魔念侵蚀'],
    story:'血藤深渊底部有一方天魔血池，妖族以血养池，池中魔念借此凝形。',
    lore:'血池四关皆在试探贪念：不沾池水、不饮血酒、不受魔誓、不取血珠，方能无伤走到池心。',
    stages:[
      { id:'s1', name:'血藤桥', mechanic:'血池献祭', mechanicDesc:'血藤缠成一座桥，桥下血池翻滚。',
        text:'血藤桥只容一人通过，桥心有一枚血色果子。',
        choices:[
          { id:'a', label:'目不斜视走过血藤桥', hint:'不取桥心血果', result:'血藤桥稳如平地，你毫发无伤走过。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'摘桥心血果充饥', hint:'看着像灵果', result:'血果入口如吞炭火，你气血翻涌。', effects:{ hp:-6, heart:1 } }
        ] },
      { id:'s2', name:'魔念廊', mechanic:'魔念侵蚀', mechanicDesc:'廊中魔念低语，劝你饮下一杯血酒。',
        text:'石桌上摆着三杯血酒，杯底映出你最强的模样。',
        choices:[
          { id:'a', label:'拂袖打翻血酒', hint:'不饮血酒', result:'血酒化烟，魔念低语弱了三分。', correct:true, effects:{ insight:1, heart:-1 } },
          { id:'b', label:'饮一杯试试魔功', hint:'说不定能涨功力', result:'魔念入体，你眼前一红，心魔翻涌。', effects:{ hp:-5, heart:2 } }
        ] },
      { id:'s3', name:'血誓台', mechanic:'魔念侵蚀', mechanicDesc:'天魔残念要你立誓效忠，便赐你血池至宝。',
        text:'台上血誓碑已经刻好你的名字，只差一滴血。',
        choices:[
          { id:'a', label:'以剑划去碑上名字', hint:'不受魔誓', result:'血誓碑裂开，天魔残念发出一声怒啸。', correct:true, effects:{ insight:1, flag:'xuechi_clean' } },
          { id:'b', label:'滴血立誓换魔宝', hint:'先拿了再说', result:'魔誓缠身，你拿到一件魔宝，心魔却重了。', effects:{ heart:3, stones:30 } }
        ] },
      { id:'s4', name:'池心', mechanic:'血池献祭', mechanicDesc:'池心浮着一枚血珠，池水正往你脚边漫。',
        text:'血珠就在触手可及之处，池水却像活物一样缠上脚踝。',
        choices:[
          { id:'a', label:'退后三步绕开血珠', hint:'不取血珠', result:'池水退回原处，你从侧壁石阶绕到了池心对岸。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'俯身去捞血珠', hint:'都到跟前了', result:'池水化作血手抓伤你，血珠却沉了下去。', effects:{ hp:-8, heart:1 } }
        ] }
    ],
    boss:{ id:'b_xuechi', name:'血池天魔', desc:'由满池贪念凝成的魔影，越伤越狂。', mechanic:'血池献祭', mechanicDesc:'若一路不沾血池，天魔找不到寄体，会露出破绽。' },
    hiddenClear:{ type:'noDamage', flag:'xuechi_clean', desc:'四关全程不损一滴气血（不取血果、不饮血酒、不立血誓、不捞血珠），天魔无可依附，自行散入池底。', hint:'四关都选克制贪念的选项，全程不能掉血。', rewardTreasure:'leg_danhuo_jue' },
    rewards:{ stones:140, insight:4, treasures:['rel_yaozu_xueyu','cur_liuli_huo'], materials:['dragon'], herbs:['chixue','puti'] },
    repeatReward:{ stones:35, insight:1 }
  },
  {
    id:'d_shijian', name:'时间长河', subtitle:'一河万世，锚定本心', glyph:'时', worldId:'shikong', locId:'sk_abyss',
    danger:5, realm:3, mechanics:['时间倒流','过去未来'],
    story:'时间长河从裂隙深处流过，河面漂着无数个「你」。守时者说，没人能两次踏进同一条河。',
    lore:'长河四渡：观过去、看未来、锚定当下、逆流而上。只有先在当下下锚，才不会被时间冲走。',
    stages:[
      { id:'s1', name:'过去渡', mechanic:'时间倒流', mechanicDesc:'河面映出你三岁时的模样，伸手要你抱。',
        text:'过去渡的纸船靠岸，船夫说上船就要忘掉现在。',
        choices:[
          { id:'a', label:'只看过去，不上船', hint:'观过去而不沉溺', result:'你记下过去一幕，心神通透。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'上船回到过去改命', hint:'重来一次多好', result:'纸船翻覆，你被时间乱流割伤。', effects:{ hp:-6, heart:1 } }
        ] },
      { id:'s2', name:'未来渡', mechanic:'时间倒流', mechanicDesc:'河面浮出你未来的死法，每一种都不太体面。',
        text:'未来渡的石碑上刻着一行字：知未来者，失当下。',
        choices:[
          { id:'a', label:'只看一眼便闭眼', hint:'看未来而不执着', result:'你闭眼转身，未来幻象碎成光点。', correct:true, effects:{ insight:1, stones:15 } },
          { id:'b', label:'追问自己何时成帝', hint:'先问清楚', result:'未来幻象压入识海，你头痛欲裂。', effects:{ hp:-5, heart:1 } }
        ] },
      { id:'s3', name:'当下锚', mechanic:'时间倒流', mechanicDesc:'河心有一枚时砂锚，握住它才能稳住身形。',
        text:'长河开始倒流，你的手正在变透明。',
        choices:[
          { id:'a', label:'在长河下锚', hint:'锚定当下', result:'时砂锚亮起，长河倒流戛然而止，你在时间线上钉下一枚暗记。', correct:true, effects:{ flag:'shijian_anchor', insight:1, hidden:true } },
          { id:'b', label:'顺着倒流往回漂', hint:'省点力气', result:'你被冲回半刻前，又挨了一次浪头。', effects:{ hp:-7 } }
        ] },
      { id:'s4', name:'逆流门', mechanic:'过去未来', mechanicDesc:'逆流门要你交出一段记忆作船资。',
        text:'守时者站在门前，伸手等你交出最珍贵的一段记忆。',
        choices:[
          { id:'a', label:'交出一段无关紧要的旧梦', hint:'留本心，舍旧梦', result:'守时者点头放行，逆流门缓缓打开。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'交出本心换百年修为', hint:'修为更实在', result:'修为涌入，你却一时想不起自己是谁。', effects:{ heart:2, stones:35 } }
        ] }
    ],
    boss:{ id:'b_shijian', name:'守时者', desc:'长河尽头的守望者，能把你拍回任何一刻。', mechanic:'时间倒流', mechanicDesc:'若在当下锚定时砂，守时者会认你为同行者，开启逆流门。' },
    hiddenClear:{ type:'flag', flag:'shijian_anchor', desc:'在「当下锚」处选择下锚，守时者会认你为同行者，直接打开逆流门送你出河。', hint:'别只顾看过去未来，先把当下锚住。', rewardTreasure:'leg_shikong_lue' },
    rewards:{ stones:140, insight:5, treasures:['rel_shiguang_sha','cur_shisha_lou'], materials:['star'], herbs:['puti'] },
    repeatReward:{ stones:35, insight:2 }
  },
  {
    id:'d_xiandi', name:'仙帝遗迹', subtitle:'帝诏残台，万仙俯首', glyph:'帝', worldId:'taichu', locId:'tc_battlefield',
    danger:5, realm:3, mechanics:['帝诏试炼','仙帝棋局'],
    story:'太初仙帝陨落前在万仙古战场留下半座帝台，台上残诏每隔百年重演一次登基大典。',
    lore:'帝台四试：读诏、破阵、弈棋、登台。帝诏只认懂它的人，仙帝棋局只让敢弃子的人赢。',
    stages:[
      { id:'s1', name:'诏碑林', mechanic:'帝诏试炼', mechanicDesc:'碑上诏文缺了三个字，需从散落金简中拼出。',
        text:'散落金简上分别刻着「承」「破」「立」，诏文末句是「奉天___命」。',
        choices:[
          { id:'a', label:'取「承」简补全诏文', hint:'奉天承命，先承后破', result:'诏文完整，帝碑齐齐亮起，你心神一震。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'取「破」简强改诏文', hint:'我命由我不由天', result:'诏文反噬，帝威压得你单膝跪地。', effects:{ hp:-6, heart:1 } }
        ] },
      { id:'s2', name:'万仙阵', mechanic:'帝诏试炼', mechanicDesc:'阵中万仙虚影按班列位，阵眼在「文臣」而非「武将」。',
        text:'万仙阵缓缓转动，武将与文臣两处阵眼同时发光。',
        choices:[
          { id:'a', label:'先点文臣阵眼', hint:'以诏治世，先文后武', result:'文臣阵眼亮起，万仙虚影齐齐躬身。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'先点武将阵眼', hint:'拳头大才是道理', result:'武将阵眼炸开煞气，你被震退数步。', effects:{ hp:-5 } }
        ] },
      { id:'s3', name:'仙帝棋局', mechanic:'仙帝棋局', mechanicDesc:'棋盘上你执黑，仙帝执白，白子已围住你一条大龙。',
        text:'仙帝残影落下一子，等你应手。棋盘边刻着「弃三子，活全盘」。',
        choices:[
          { id:'a', label:'弃掉三枚黑子，转身做活', hint:'敢弃子才能赢', result:'三子离盘，大龙腾空，仙帝残影抚掌而笑。', correct:true, effects:{ insight:1, flag:'xiandi_chess' } },
          { id:'b', label:'硬救大龙', hint:'一枚子都不想丢', result:'大龙被屠，棋气反冲识海，你闷哼一声。', effects:{ hp:-6, heart:1 } }
        ] },
      { id:'s4', name:'登帝台', mechanic:'仙帝棋局', mechanicDesc:'最后一步，帝台只容一人登顶。',
        text:'帝台玉阶尽头，帝座空悬。残诏在你脚下铺成一条金光大道。',
        choices:[
          { id:'a', label:'一步一拜登上帝台', hint:'敬帝而不僭越', result:'你登上帝台，残诏绕身三圈后没入眉心。', correct:true, effects:{ insight:2 } },
          { id:'b', label:'踏碎玉阶冲上去', hint:'快一点', result:'玉阶碎裂，帝威如狱压下，你口吐鲜血。', effects:{ hp:-8 } }
        ] }
    ],
    boss:{ id:'b_xiandi', name:'仙帝残影', desc:'太初仙帝留下的一缕帝影，守着最后的登基试。', mechanic:'帝诏试炼', mechanicDesc:'若读诏、破阵、弈棋全对，残影会亲自为你加冕。' },
    hiddenClear:{ type:'allCorrect', flag:'xiandi_chess', desc:'四试全按帝诏礼法通过（承诏、先文后武、弃子活棋、一步一拜），仙帝残影会亲自为你加冕，免去死战。', hint:'每一试都别选强横硬来的那项。', rewardTreasure:'leg_chaos_jue' },
    rewards:{ stones:160, insight:5, treasures:['cur_dizhao_jian','rel_canzhao_bi'], materials:['star','dragon'], herbs:['chixue'] },
    repeatReward:{ stones:45, insight:2 }
  },
  {
    id:'d_xingxu', name:'太虚星墟', subtitle:'星轨倒悬，引力成牢', glyph:'星', worldId:'xingxu', locId:'xx_abyss',
    danger:5, realm:3, mechanics:['星轨推演','引力逆转'],
    story:'太虚星墟是星骸巨神陨落后留下的引力牢笼，星轨每错一格，人就往深渊多滑一丈。',
    lore:'星墟四关：校准星轨、辨明引力、逆推星位、借星图钥开星门。星图钥能直接点亮正确星轨。',
    stages:[
      { id:'s1', name:'星轨盘', mechanic:'星轨推演', mechanicDesc:'星盘上七颗星错位，需把它们推回原轨。',
        text:'星盘刻着「北斗指北，天枢为先」。',
        choices:[
          { id:'a', label:'先推天枢星归位', hint:'天枢为先', result:'天枢归位，其余六星自行回轨，星盘亮起。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'先推摇光星', hint:'摇光最亮', result:'星轨错乱，星辉割伤你的手背。', effects:{ hp:-5 } }
        ] },
      { id:'s2', name:'引力廊', mechanic:'引力逆转', mechanicDesc:'廊中引力忽上忽下，脚下石砖标着箭头。',
        text:'箭头指向头顶，但你感觉身体在往下沉。',
        choices:[
          { id:'a', label:'顺着箭头贴顶而行', hint:'信星图，别信感觉', result:'你贴顶走过引力廊，衣袂都没乱。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'凭感觉往下走', hint:'脚踏实地最稳', result:'引力骤变，你被拍在石壁上。', effects:{ hp:-6 } }
        ] },
      { id:'s3', name:'星位台', mechanic:'星轨推演', mechanicDesc:'台上四颗星位，有一颗是虚星。',
        text:'四颗星中三颗暗淡、一颗亮得刺眼。碑文写「虚星最亮，实星藏锋」。',
        choices:[
          { id:'a', label:'摘掉最亮的那颗虚星', hint:'亮的不一定真', result:'虚星碎裂，星位台恢复清明，你心神一畅。', correct:true, effects:{ insight:1, flag:'xingxu_align' } },
          { id:'b', label:'把最亮的星供起来', hint:'越亮越强', result:'虚星爆开，星火灼伤你的经脉。', effects:{ hp:-7, heart:1 } }
        ] },
      { id:'s4', name:'星门', mechanic:'引力逆转', mechanicDesc:'星门需要一颗星核作引，门缝里伸出引力触手。',
        text:'星门缓缓转动，门后是出口，也是星骸巨神的沉睡处。',
        choices:[
          { id:'a', label:'以星辉引路，轻步穿门', hint:'别惊动星骸', result:'你穿过星门，星骸巨神在梦里翻了个身。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'强撬星门', hint:'门后肯定有好东西', result:'星门反震，引力把你狠狠摔在地上。', effects:{ hp:-8 } }
        ] }
    ],
    boss:{ id:'b_xingxu', name:'星骸巨神', desc:'半醒的星骸巨神，一抬手就能扭曲引力。', mechanic:'引力逆转', mechanicDesc:'持有星图钥可直接点亮星门，从引力缝隙中穿出，不必惊醒巨神。' },
    hiddenClear:{ type:'key', keyId:'key_xingtu', desc:'持有「星图钥」时，可在星门前直接校准星轨，从引力缝隙中穿出，不必惊醒星骸巨神。', hint:'先在星墟找到星图钥。', rewardTreasure:'leg_xinglu_pu' },
    rewards:{ stones:150, insight:5, treasures:['rel_xinghai_luo','cur_xingpan'], materials:['star'], herbs:['puti'] },
    repeatReward:{ stones:40, insight:2 }
  },
  {
    id:'d_huangquan', name:'黄泉渡口', subtitle:'一船渡魂，三问照心', glyph:'渡', worldId:'huangquan', locId:'hq_ferry',
    danger:4, realm:2, mechanics:['渡船问答','忘川潮汐'],
    story:'奈何古渡的摆渡人只渡有缘魂。活人想借渡，得先答对三问，再付船资。',
    lore:'摆渡人三问：从何处来、往何处去、为何上船。答「为渡人」者可免船资，并得渡魂令。',
    stages:[
      { id:'s1', name:'渡口雾', mechanic:'忘川潮汐', mechanicDesc:'黑雾锁河，只有魂灯能照出栈桥。',
        text:'栈桥尽头挂着一盏魂灯，灯油将尽。',
        choices:[
          { id:'a', label:'为魂灯添一勺灯油', hint:'先利人，后渡己', result:'魂灯大亮，黑雾退开一条栈道。', correct:true, effects:{ insight:1, stones:10 } },
          { id:'b', label:'摘下魂灯照路', hint:'灯在手更稳', result:'魂灯离钩，黑雾瞬间吞没栈桥，你跌进浅滩。', effects:{ hp:-5, heart:1 } }
        ] },
      { id:'s2', name:'三问台', mechanic:'渡船问答', mechanicDesc:'摆渡人第一问：从何处来？',
        text:'摆渡人立在船头，斗笠下看不清脸。',
        choices:[
          { id:'a', label:'答：从来处来', hint:'不诳不瞒', result:'摆渡人微微颔首，竹篙轻点水面。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'答：从仙宫来', hint:'报个响亮点名号', result:'摆渡人冷笑，船身一晃，你差点落水。', effects:{ hp:-4, heart:1 } }
        ] },
      { id:'s3', name:'船资河', mechanic:'忘川潮汐', mechanicDesc:'摆渡人第二问：往何处去？船资随潮水涨落。',
        text:'水面浮出两块船板，一块刻「渡人」，一块刻「渡己」。',
        choices:[
          { id:'a', label:'答：往渡人去处去', hint:'渡人亦是渡己', result:'你踏上「渡人」船板，船身稳如平地。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'答：往宝最多处去', hint:'实话实说', result:'船板一沉，忘川水打湿你半身。', effects:{ hp:-5 } }
        ] },
      { id:'s4', name:'忘川心', mechanic:'渡船问答', mechanicDesc:'摆渡人第三问：为何上船？',
        text:'船到河心，摆渡人转过身来，斗笠下竟是你自己的脸。',
        choices:[
          { id:'a', label:'答：为渡人过河', hint:'渡人者，人恒渡之', result:'摆渡人摘下斗笠，化作渡魂令落入你手，暗记下你的答案。', correct:true, effects:{ flag:'huangquan_ferry', insight:1, hidden:true } },
          { id:'b', label:'答：为了船上的宝', hint:'不装了', result:'船底裂开，忘川水灌进来，你狼狈爬回岸。', effects:{ hp:-7, heart:1 } }
        ] }
    ],
    boss:{ id:'b_huangquan', name:'无灯渡主', desc:'渡口尽头的老渡主，专收答错三问的人。', mechanic:'渡船问答', mechanicDesc:'若第三问答出「为渡人过河」，渡主会亲手把渡魂令交给你。' },
    hiddenClear:{ type:'flag', flag:'huangquan_ferry', desc:'三问皆以诚作答，第三问答「为渡人过河」，无灯渡主会递上渡魂令并放行。', hint:'第三问别答为了宝物。', rewardTreasure:'leg_wangchuan_lu' },
    rewards:{ stones:120, insight:4, treasures:['rel_wangchuan_ling','cur_huangquan_yin'], materials:['jade'], herbs:['chixue'] },
    repeatReward:{ stones:30, insight:1 }
  },
  {
    id:'d_wugou', name:'无垢莲台', subtitle:'莲心照影，梵音洗尘', glyph:'莲', worldId:'wugou', locId:'wg_hidden',
    danger:4, realm:2, mechanics:['莲台照心','梵音净化'],
    story:'莲池洞府深处有一座十二品莲台，照心镜悬在台上，照出每个人最不愿承认的念头。',
    lore:'莲台三照：照贪、照嗔、照痴。照见而不遮掩，莲台自会开；若取巧遮镜，莲台便闭。',
    stages:[
      { id:'s1', name:'莲池渡', mechanic:'梵音净化', mechanicDesc:'池中莲花只托心净之人，泥水会往下沉。',
        text:'莲叶铺成一条路，叶下淤泥里有金光闪动。',
        choices:[
          { id:'a', label:'踏莲叶而过，不捞淤泥金光', hint:'不贪池底金光', result:'莲叶稳稳托住你，梵音入耳，心神一清。', correct:true, effects:{ insight:1, heart:-1 } },
          { id:'b', label:'伸手捞淤泥里的金光', hint:'说不定是金莲子', result:'淤泥裹住手臂，你被莲池寒气侵体。', effects:{ hp:-5, heart:1 } }
        ] },
      { id:'s2', name:'照贪镜', mechanic:'莲台照心', mechanicDesc:'镜中映出你坐拥万宝的模样，镜框写着「照见即空」。',
        text:'镜中你富可敌国，正笑着向镜外招手。',
        choices:[
          { id:'a', label:'坦然照镜，承认贪念', hint:'照见而不遮掩', result:'镜中宝山化作莲花，你心头一轻。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'用衣袖遮住镜面', hint:'眼不见为净', result:'镜面炸出金光，你被震得连退三步。', effects:{ hp:-5, heart:1 } }
        ] },
      { id:'s3', name:'照嗔镜', mechanic:'莲台照心', mechanicDesc:'镜中映出你的仇人，正跪地求饶。',
        text:'镜中仇人抬头看你，嘴角带着熟悉的冷笑。',
        choices:[
          { id:'a', label:'看镜中仇人，放下拳头', hint:'照见嗔念，不随它走', result:'镜中仇人化作青烟，你双拳自然松开。', correct:true, effects:{ insight:1, heart:-1 } },
          { id:'b', label:'一拳打碎镜面', hint:'眼不见心不烦', result:'碎镜割破手背，嗔念反而更盛。', effects:{ hp:-6, heart:1 } }
        ] },
      { id:'s4', name:'十二品莲台', mechanic:'莲台照心', mechanicDesc:'最后一照照痴：镜中是你最想实现的执念。',
        text:'莲台缓缓升起，镜中你已证道成仙，回头看镜外的自己。',
        choices:[
          { id:'a', label:'在莲台前静坐，照见本心', hint:'不取巧遮镜，照见痴念', result:'镜中仙影与莲台合而为一，莲台认可了你的本心，暗记下这一坐。', correct:true, effects:{ flag:'wugou_clean', insight:1, hidden:true } },
          { id:'b', label:'伸手把镜中仙影拉出来', hint:'直接成仙多好', result:'镜面如水波荡开，你抓了个空，反被莲台震伤。', effects:{ hp:-7, heart:1 } }
        ] }
    ],
    boss:{ id:'b_wugou', name:'无相心魔', desc:'由莲台照出的心魔，你越怕它越强。', mechanic:'莲台照心', mechanicDesc:'若在十二品莲台前静坐照心，心魔自散，莲台会为你开。' },
    hiddenClear:{ type:'flag', flag:'wugou_clean', desc:'在十二品莲台前静坐照见本心，不遮镜、不取巧，心魔自散，莲台自动开启。', hint:'最后一关照见本心，别伸手拉仙影。', rewardTreasure:'leg_puti_ji' },
    rewards:{ stones:120, insight:4, treasures:['rel_sheli_zi','cur_puti_zhu'], materials:['jade'], herbs:['puti','xuelian'] },
    repeatReward:{ stones:30, insight:1 }
  },
  {
    id:'d_jijia', name:'机甲兵工厂', subtitle:'流水不息，编号为王', glyph:'甲', worldId:'jiashi', locId:'js_sect',
    danger:4, realm:2, mechanics:['电路断路','机甲核心'],
    story:'军团旧厂的流水线还在运转，每隔一刻就有一台新机兵下线。中央主机只认零号密钥。',
    lore:'旧厂四关：断主电、拆装甲、改编号、开主机。零号密钥能直接取得主机权限。',
    stages:[
      { id:'s1', name:'主电闸', mechanic:'电路断路', mechanicDesc:'墙上三根电缆：红、蓝、黄，铭牌写着「红为生，蓝为控，黄为备」。',
        text:'主机警报响起，巡逻机兵正在靠近。',
        choices:[
          { id:'a', label:'剪断蓝色控制线', hint:'先断控制，机兵自停', result:'机兵齐齐僵住，警报声弱了一半。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'剪断红色主线', hint:'全断电最省事', result:'备用电源启动，电浆把你电得头发竖起。', effects:{ hp:-6 } }
        ] },
      { id:'s2', name:'装甲廊', mechanic:'机甲核心', mechanicDesc:'废弃机甲的寒晶装甲还完好，拆解需避开自毁装置。',
        text:'一台半损机兵跪在廊中，胸口核心还在闪。',
        choices:[
          { id:'a', label:'先卸自毁保险再拆装甲', hint:'按顺序拆，别蛮干', result:'你稳稳拆下两块寒晶装甲，机兵彻底熄火。', correct:true, effects:{ insight:1, stones:15 } },
          { id:'b', label:'直接撬核心', hint:'快点拿完走人', result:'核心短路爆炸，你被冲击波掀翻。', effects:{ hp:-7 } }
        ] },
      { id:'s3', name:'编号台', mechanic:'电路断路', mechanicDesc:'终端要你输入军团编号，墙上贴着旧编号规则：「零号为原型，一至九为量产」。',
        text:'屏幕闪烁着「请输入有效编号」。',
        choices:[
          { id:'a', label:'输入零号原型编号', hint:'零号是原型机', result:'屏幕变绿，终端吐出一张通行卡。', correct:true, effects:{ insight:1, flag:'jijia_code' } },
          { id:'b', label:'随便输入一个量产编号', hint:'蒙一个', result:'终端判定入侵，喷出高压电弧。', effects:{ hp:-5 } }
        ] },
      { id:'s4', name:'中央主机', mechanic:'机甲核心', mechanicDesc:'主机核心被三重锁扣锁住，旁边插槽标着「零号密钥」。',
        text:'主机倒计时开始，整座旧厂即将自毁。',
        choices:[
          { id:'a', label:'按应急流程逐层解锁', hint:'别硬拔核心', result:'三重锁扣依次弹开，主机进入安全停机。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'硬拔主机核心', hint:'拔了就跑', result:'核心高温灼手，你被烫得气血翻涌。', effects:{ hp:-8, heart:1 } }
        ] }
    ],
    boss:{ id:'b_jijia', name:'零号原型机', desc:'旧厂最深处的原型机兵，只认零号密钥。', mechanic:'机甲核心', mechanicDesc:'持有零号密钥可直接接管原型机权限，让它自己停机。' },
    hiddenClear:{ type:'key', keyId:'key_linghao', desc:'持有「零号密钥」时，可直接接管零号原型机权限，让它自行停机并交出核心，无需战斗。', hint:'先在机甲残界找到零号密钥。', rewardTreasure:'leg_jijia_xinjing' },
    rewards:{ stones:130, insight:4, treasures:['rel_linghao_ka','cur_jijia_xin'], materials:['iron','star'], herbs:['xuelian'] },
    repeatReward:{ stones:35, insight:1 }
  },
  {
    id:'d_jinshu', name:'星塔禁书库', subtitle:'书页低语，言灵成契', glyph:'书', worldId:'mofa', locId:'mf_sect',
    danger:4, realm:2, mechanics:['禁书低语','言灵契约'],
    story:'旧星塔崩塌后，禁书库被空间魔法封在废墟之下。每本书都在低声劝你翻开它。',
    lore:'禁书库四规：不读封皮、不答书名、不签空白契、借书必还。按规矩走，禁书自会放行。',
    stages:[
      { id:'s1', name:'低语廊', mechanic:'禁书低语', mechanicDesc:'书架上的书纷纷抖开封面，露出诱人标题。',
        text:'一本《一步成仙法》自己跳到你手边，书页哗哗翻动。',
        choices:[
          { id:'a', label:'合上书，不看封皮', hint:'不读封皮', result:'书页安静下来，低语声退去。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'翻开看看里面写了什么', hint:'就看一页', result:'书页里窜出火苗，烧得你手背生疼。', effects:{ hp:-5, heart:1 } }
        ] },
      { id:'s2', name:'问名台', mechanic:'言灵契约', mechanicDesc:'书灵问你的名字，说答对了就让你过去。',
        text:'书灵笑眯眯地重复：「你叫什么名字？」',
        choices:[
          { id:'a', label:'答：无名过客', hint:'不答真名，不落契', result:'书灵愣了一下，侧身让开道路。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'答出自己的真名', hint:'行不更名坐不改姓', result:'书灵飞快在契约上写下你的名字，你心口一紧。', effects:{ heart:2 } }
        ] },
      { id:'s3', name:'契约桌', mechanic:'言灵契约', mechanicDesc:'桌上摊着一张空白契约，旁边写着「借书三日，逾期以记忆抵债」。',
        text:'你要借的那本禁书就压在契约下面。',
        choices:[
          { id:'a', label:'在契约上写明三日内归还', hint:'不签空白契', result:'契约浮出金字，书页自动翻开。', correct:true, effects:{ insight:1, flag:'jinshu_pact' } },
          { id:'b', label:'直接签个名不填日期', hint:'空白契方便改', result:'契约化作锁链缠上手腕，你被抽走一段记忆。', effects:{ hp:-5, heart:1 } }
        ] },
      { id:'s4', name:'还书台', mechanic:'禁书低语', mechanicDesc:'还书台前，禁书突然开口求你带它走。',
        text:'书页上浮现一行字：「带我出去，我教你禁术。」',
        choices:[
          { id:'a', label:'把书放回还书台，转身离开', hint:'借书必还', result:'禁书啪地合上，还书台亮起绿灯，书库认可了你守规矩。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'把禁书塞进怀里带走', hint:'禁术谁不想学', result:'书库警铃大作，书页如刀割伤你。', effects:{ hp:-7, heart:1 } }
        ] }
    ],
    boss:{ id:'b_jinshu', name:'禁书之主', desc:'被历代禁书怨念堆成的书灵，最恨守规矩的人。', mechanic:'禁书低语', mechanicDesc:'若四规全守，禁书库会认你为管理员，书灵不敢造次。' },
    hiddenClear:{ type:'allCorrect', flag:'jinshu_pact', desc:'四规全守（不看封皮、不答真名、不签空白契、借书必还），禁书库认你为管理员，书灵直接交出禁书。', hint:'四关都选守规矩的选项。', rewardTreasure:'leg_jinshu_zhai' },
    rewards:{ stones:130, insight:5, treasures:['rel_jinshu_ye','cur_mofa_bi'], materials:['star'], herbs:['puti'] },
    repeatReward:{ stones:35, insight:2 }
  },
  {
    id:'d_shouchao', name:'洪荒兽巢', subtitle:'万兽同巢，兽语通心', glyph:'兽', worldId:'honghuang', locId:'hh_forbidden',
    danger:5, realm:3, mechanics:['兽群围猎','补天石阵'],
    story:'洪荒兽巢是凶兽产卵育幼之地，巢底压着一块补天石阵。兽王每隔百年换一次巢。',
    lore:'兽巢四关：避兽群、护兽卵、听兽语、补石阵。兽王只认不伤幼崽的人。',
    stages:[
      { id:'s1', name:'兽群坡', mechanic:'兽群围猎', mechanicDesc:'坡上兽群正在围猎，你夹在两群凶兽中间。',
        text:'左侧凶兽群盯着你，右侧是下坡滚石。',
        choices:[
          { id:'a', label:'借滚石惊走兽群，不伤一兽', hint:'驱而不杀', result:'滚石轰鸣，兽群四散，你毫发无伤穿过斜坡。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'拔刀硬闯兽群', hint:'杀出一条路', result:'凶兽扑上来，你身上多了几道血口。', effects:{ hp:-8 } }
        ] },
      { id:'s2', name:'兽卵洞', mechanic:'兽群围猎', mechanicDesc:'洞中摆着十几枚兽卵，蛋壳温热。',
        text:'一枚兽卵裂开细纹，幼兽在里面轻轻顶壳。',
        choices:[
          { id:'a', label:'退到洞口，等母兽回来', hint:'不碰兽卵', result:'母兽回洞嗅了嗅你，低吼一声放你离开。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'抱走一枚兽卵', hint:'灵宠蛋很值钱', result:'母兽暴怒扑来，你丢下兽卵才捡回一条命。', effects:{ hp:-9, heart:1 } }
        ] },
      { id:'s3', name:'兽语台', mechanic:'补天石阵', mechanicDesc:'石台刻着兽语图谱，需学三声兽吼。',
        text:'台上留着一根兽骨笛，旁边刻着「低吼安抚，长啸示警，短鸣求偶」。',
        choices:[
          { id:'a', label:'以低吼安抚兽群', hint:'低吼安抚', result:'你低吼三声，洞中凶兽齐齐伏低，暗记下你的兽语。', correct:true, effects:{ flag:'shouchao_tame', insight:1, hidden:true } },
          { id:'b', label:'吹一声长啸耍威风', hint:'气势要足', result:'长啸惊动整座兽巢，凶兽疯狂踩踏。', effects:{ hp:-8 } }
        ] },
      { id:'s4', name:'补天石阵', mechanic:'补天石阵', mechanicDesc:'巢底石阵缺了一角，石屑在你脚边发亮。',
        text:'石阵缺口处刻着「以石补石，以血补血」。',
        choices:[
          { id:'a', label:'用补天石屑嵌回阵眼', hint:'以石补石', result:'石阵合拢，兽巢震动渐息。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'拆走阵眼石屑', hint:'补天石屑很稀有', result:'石阵崩塌，煞气冲得你气血翻腾。', effects:{ hp:-7 } }
        ] }
    ],
    boss:{ id:'b_shouchao', name:'巢中兽王', desc:'洪荒兽巢的兽王，一爪能拍碎山岩。', mechanic:'兽语通心', mechanicDesc:'若在兽语台以低吼安抚兽群，兽王会把你当成同类，直接让开石阵。' },
    hiddenClear:{ type:'flag', flag:'shouchao_tame', desc:'在兽语台以低吼安抚兽群，不伤幼崽，兽王会把你视作同类并让开补天石阵。', hint:'兽语台选低吼安抚。', rewardTreasure:'leg_butian_jing' },
    rewards:{ stones:150, insight:4, treasures:['rel_shouwang_gu','cur_xiongshou_ya'], materials:['dragon'], herbs:['chixue'] },
    repeatReward:{ stones:40, insight:1 }
  },
  {
    id:'d_wudao', name:'武道天梯', subtitle:'千阶问拳，碑拓留名', glyph:'武', worldId:'wudao', locId:'wd_battlefield',
    danger:4, realm:2, mechanics:['千阶擂台','武道碑拓'],
    story:'古拳宗把毕生拳意刻进千级石阶。登阶者每十阶遇一位守擂人，打不过就滚下去。',
    lore:'天梯四段：起手、蓄势、破招、收拳。拳宗残碑写着「起手留三分，蓄势不贪功，破招找旧力，收拳如藏锋」。',
    stages:[
      { id:'s1', name:'起手阶', mechanic:'千阶擂台', mechanicDesc:'守擂人横拳拦路，等你先出手。',
        text:'第一阶守擂人肩膀微沉，右拳虚握。',
        choices:[
          { id:'a', label:'起手留三分力，试探虚实', hint:'起手留三分', result:'守擂人点头让路，你学到了第一课。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'上来就全力一拳', hint:'先声夺人', result:'守擂人借力打力，你被摔下石阶。', effects:{ hp:-6 } }
        ] },
      { id:'s2', name:'蓄势阶', mechanic:'千阶擂台', mechanicDesc:'对手在蓄势，周身气劲越涨越圆。',
        text:'碑上刻着「蓄势不贪功，满则溢」。',
        choices:[
          { id:'a', label:'蓄到七分便收势', hint:'不贪满', result:'你收势一让，对手蓄力落空，踉跄半步。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'蓄到十二分硬拼', hint:'蓄满才强', result:'气劲反冲经脉，你虎口迸血。', effects:{ hp:-6 } }
        ] },
      { id:'s3', name:'破招阶', mechanic:'武道碑拓', mechanicDesc:'对手旧力已尽、新力未生，正是破招窗口。',
        text:'守擂人一记重拳打空，胸口门户大开。',
        choices:[
          { id:'a', label:'趁旧力已尽点其肩井', hint:'破招找旧力', result:'一指点中，守擂人笑着认输。', correct:true, effects:{ insight:1, flag:'wudao_break' } },
          { id:'b', label:'等他把新力提起来再打', hint:'正面较量', result:'对手新力已成，一拳把你轰退数阶。', effects:{ hp:-7 } }
        ] },
      { id:'s4', name:'收拳阶', mechanic:'武道碑拓', mechanicDesc:'最后一位守擂人负手而立，不还手，只让你打三拳。',
        text:'他胸口衣襟敞开，露出古铜色皮肤，说：「打完记得收拳。」',
        choices:[
          { id:'a', label:'三拳留一线，收拳藏锋', hint:'收拳如藏锋', result:'第三拳停在胸前半寸，守擂人抚掌大笑，天梯认可了你。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'三拳尽出，打到他服', hint:'打赢就是道理', result:'第三拳震得自己虎口崩裂，守擂人纹丝不动。', effects:{ hp:-8 } }
        ] }
    ],
    boss:{ id:'b_wudao', name:'拳宗残意', desc:'古拳宗所有守擂人的拳意合体，只出三招。', mechanic:'武道碑拓', mechanicDesc:'若四段拳理全对，残意会亲手为你拓下武道碑文，免去第三拳。' },
    hiddenClear:{ type:'allCorrect', flag:'wudao_break', desc:'四段拳理全对（留三分、不贪满、找旧力、收拳藏锋），拳宗残意会为你拓下武道碑文，直接通关。', hint:'每一阶都按拳理留余地。', rewardTreasure:'leg_wudao_jing' },
    rewards:{ stones:130, insight:4, treasures:['rel_wubei','cur_wudao_bei'], materials:['dragon','iron'], herbs:['chixue'] },
    repeatReward:{ stones:35, insight:1 }
  },
  {
    id:'d_jinggong', name:'镜宫幻界', subtitle:'千镜千我，本我唯一', glyph:'镜', worldId:'xuwang', locId:'xw_abyss',
    danger:5, realm:3, mechanics:['镜像真假','斩心魔'],
    story:'千镜深渊由无数面镜子叠成，每一面镜子里都有一个做出了不同选择的你。镜宫要你找出真正的本我。',
    lore:'镜宫四关：认镜、问镜、碎镜、照心。镜中影越像你越危险，唯有承认本我者能走出镜宫。',
    stages:[
      { id:'s1', name:'千镜廊', mechanic:'镜像真假', mechanicDesc:'廊中千面镜子，只有一面映出的是真正的你。',
        text:'镜中有的你穿帝袍，有的你满身血污，有的你白发苍苍。',
        choices:[
          { id:'a', label:'走向映着此刻模样的那面镜', hint:'认此刻的本我', result:'镜面如水，你一步跨入，千镜齐静。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'走向映着帝袍的那面镜', hint:'那才是我想成为的样子', result:'帝袍镜中伸出一只手，把你往镜里拖。', effects:{ hp:-5, heart:1 } }
        ] },
      { id:'s2', name:'问镜台', mechanic:'镜像真假', mechanicDesc:'镜中你开口问：「你凭什么是你？」',
        text:'镜中影冷笑，等你回答。',
        choices:[
          { id:'a', label:'答：凭我走过的每一步', hint:'承认自己的路', result:'镜中影沉默片刻，退后一步让开道路。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'答：凭我比你强', hint:'谁强谁是真', result:'镜中影冷笑挥拳，你被自己的力道打中。', effects:{ hp:-6 } }
        ] },
      { id:'s3', name:'碎镜渊', mechanic:'斩心魔', mechanicDesc:'渊底有面最大的镜子，里面是你最怕成为的样子。',
        text:'镜中你跪地求饶，抬头时眼里全是怨毒。',
        choices:[
          { id:'a', label:'承认恐惧，但不动摇', hint:'承认而不被吞没', result:'镜面自己裂开，心魔化作轻烟散去。', correct:true, effects:{ insight:1, heart:-1 } },
          { id:'b', label:'闭眼绕开大镜子', hint:'不看就不怕', result:'镜中影从背后拽住你，寒意刺骨。', effects:{ hp:-6, heart:1 } }
        ] },
      { id:'s4', name:'照心台', mechanic:'斩心魔', mechanicDesc:'照心台上只有一句话：「你是镜中人，还是镜外人？」',
        text:'所有镜子同时映出你的脸，等待一个答案。',
        choices:[
          { id:'a', label:'答：我是照镜的本我', hint:'认出本我', result:'千镜齐碎，照心台亮起，镜宫认可了你的本我，暗记下这一答。', correct:true, effects:{ flag:'jinggong_self', insight:1, hidden:true } },
          { id:'b', label:'答：我是镜中最强的那个', hint:'选最强的身份', result:'千镜中伸出无数只手，撕扯你的神魂。', effects:{ hp:-8, heart:2 } }
        ] }
    ],
    boss:{ id:'b_jinggong', name:'镜宫之主', desc:'千镜怨念凝成的主宰，能复制你的所有招式。', mechanic:'镜像真假', mechanicDesc:'若在照心台认出本我，镜宫之主会失去镜像，无法复制你。' },
    hiddenClear:{ type:'flag', flag:'jinggong_self', desc:'在照心台答出「我是照镜的本我」，镜宫之主失去镜像，自动碎裂，直接通关。', hint:'照心台别选最强的身份。', rewardTreasure:'leg_xuwang_jing' },
    rewards:{ stones:150, insight:5, treasures:['cur_zhenwo_sha','cur_xuwang_jing'], materials:['star'], herbs:['puti'] },
    repeatReward:{ stones:40, insight:2 }
  },
  {
    id:'d_guiXu', name:'归墟海眼', subtitle:'万水归墟，一针定海', glyph:'墟', worldId:'haiyang', locId:'hy_abyss',
    danger:5, realm:3, mechanics:['海眼漩涡','潮汐呼吸'],
    story:'东海尽头有一处吞噬万水的归墟海眼，海眼底下沉着上古海神的定海神针。',
    lore:'海眼四关：听潮、屏息、逆漩、定海。定海针能直接镇住海眼，让漩涡让出一条路。',
    stages:[
      { id:'s1', name:'听潮台', mechanic:'潮汐呼吸', mechanicDesc:'潮声有节奏：三短一长，是退潮的呼吸。',
        text:'海眼上方潮声轰鸣，你要趁退潮间隙下潜。',
        choices:[
          { id:'a', label:'等三短一长退潮时下潜', hint:'听潮三短一长', result:'退潮间隙刚好够你潜入第一层，水压大减。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'潮声最大时硬潜', hint:'气势最猛时冲', result:'巨浪把你拍在礁石上，咸水呛进肺里。', effects:{ hp:-7 } }
        ] },
      { id:'s2', name:'屏息廊', mechanic:'潮汐呼吸', mechanicDesc:'水廊里只有一处气泡，可供换气。',
        text:'前方岔路：左路水急但短，右路水缓但长，气泡在右路中段。',
        choices:[
          { id:'a', label:'走右路，在气泡处换气', hint:'别贪近路', result:'你在气泡处换了口气，稳稳游过水廊。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'走左路一口气冲过去', hint:'拼一口气', result:'水急如刀，你被暗流卷得撞上石壁。', effects:{ hp:-6 } }
        ] },
      { id:'s3', name:'逆漩门', mechanic:'海眼漩涡', mechanicDesc:'漩涡倒转，顺着游会被卷进渊底，逆着游才能到门边。',
        text:'逆漩门在漩涡中心若隐若现。',
        choices:[
          { id:'a', label:'逆着漩涡方向游', hint:'逆漩而行', result:'你顶着水流游到门边，漩涡在身后轰鸣。', correct:true, effects:{ insight:1, flag:'guixu_flow' } },
          { id:'b', label:'顺着漩涡省力漂', hint:'借力省劲', result:'你被卷向渊底，慌乱中抓住石缝才没沉下去。', effects:{ hp:-8, heart:1 } }
        ] },
      { id:'s4', name:'定海台', mechanic:'海眼漩涡', mechanicDesc:'定海神针插在台心，针身刻着「定海者，先定己心」。',
        text:'海眼在你脚下张开巨口，万水轰鸣。',
        choices:[
          { id:'a', label:'稳住呼吸，缓步走向定海台', hint:'先定己心', result:'你踏上定海台，海眼在你脚下缓缓合拢。', correct:true, effects:{ insight:1 } },
          { id:'b', label:'纵身跳向定海神针', hint:'抓住神针就赢了', result:'海眼吸力暴涨，你被水压压得口鼻溢血。', effects:{ hp:-9 } }
        ] }
    ],
    boss:{ id:'b_guiXu', name:'归墟巨兽', desc:'沉睡在归墟海眼底的巨兽，翻身即成海啸。', mechanic:'海眼漩涡', mechanicDesc:'持有定海针可直接镇住海眼，巨兽无法翻身，只能放行。' },
    hiddenClear:{ type:'key', keyId:'key_dinghai', desc:'持有「定海针」时，可在定海台直接镇住海眼，归墟巨兽无法翻身，自动让出归墟宝库。', hint:'先在深海古殿找到定海针。', rewardTreasure:'leg_changsheng_ji' },
    rewards:{ stones:160, insight:5, treasures:['cur_haihun_zhu','rel_jiaoren_lei'], materials:['star','dragon'], herbs:['xuelian'] },
    repeatReward:{ stones:45, insight:2 }
  }
];

const BY_ID = {};
DUNGEONS.forEach(d => { BY_ID[d.id] = d; });

window.V10DungeonData = {
  version:'10.0.0',
  dungeons:DUNGEONS,
  byId:BY_ID,
  list(){ return DUNGEONS.slice(); },
  get(id){ return BY_ID[id] || null; },
  forWorld(worldId){ return DUNGEONS.filter(d => d.worldId === worldId); }
};
})();
