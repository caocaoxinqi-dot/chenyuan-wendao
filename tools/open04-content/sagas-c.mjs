/* 04 内容库剧情线蓝图 C：经典通用线（25—32） */
export default [
  {
    id: 'saga_tui_hun', name: '退婚逆袭', style: '热血', prefix: 'th',
    summary: '临川长街一纸婚书被当众撕碎，半块旧玉牵出两家旧约与萧家借矿起家的暗账。你从废矿剑冢到城头合玉，要讨的从来不止一句道歉，而是被世家写死的“不配”二字。',
    cast: [{ name: '萧玉衡', role: '临川萧家天骄' }, { name: '林晚照', role: '退婚女子' }],
    tags: ['主线', '临川', '退婚', '世家'],
    stages: [
      {
        title: '长街碎婚书', kind: 'origin', tags: ['主线', '临川', '退婚'],
        text: '临川长街的日头正毒，萧家天骄萧玉衡当众抖开一纸婚书，念到一半便撕成两半，纸片落在你脚边。\n\n「灵根平平，担不起萧家的门楣。」他甩下这句话便转身，衣摆上的云纹在日光里晃了一下。人群里有人笑，也有人认出你，悄悄往后退了半步。\n\n街角茶棚下，林晚照没有跟着笑。她攥着袖口，目光落在你脚边那半张婚书上，像在看一件早就料到的事。',
        speaker: '萧玉衡', say: '婚书作废。从今往后，萧家与你再无干系。',
        who: '萧玉衡要当众把婚约撕干净，替萧家撇清这门亲事；林晚照站在人群外，想看清萧家到底还留了几分体面。',
        whyNow: '临川今日大集，各路人都在长街；萧家选在正午当众退婚，是要让满城人都做个见证。',
        whyYou: '婚书上的名字是你，纸片落在你脚边；林晚照认得你，也认得那半张婚书上的萧家印。',
        nextStep: '萧玉衡会带人回祠堂改族谱；若没人拦，这桩退婚明日就会传遍临川，连你家旧交都要避嫌。',
        time: '临川大集正午', spot: 'city',
        evidence: ['撕成两半的婚书，一半落在你脚边', '萧玉衡袖口新绣的萧家云纹', '林晚照袖中露出的半块旧玉'],
        refuse: '你转身走开后，萧家管事当街记下你的名字；三日内临川城没有一家商号敢雇你做工。',
        roles: [
          { id: 'xiao_yuheng', name: '萧玉衡', role: '临川萧家天骄' },
          { id: 'lin_wanzhao', name: '林晚照', role: '退婚女子' },
          { id: 'xiao_guanshi', name: '萧家管事', role: '随行管事' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '在修仙界，世家结亲先看灵根再看门第。萧玉衡当街退婚，不只是悔约，也是算准了你家这些年没人修出个名堂。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你见过不少世家的排场，知道当众撕婚书不是少年意气，是做给临川所有想攀萧家的人看的：萧家的门槛，说翻就翻。' }
        ],
        choices: [
          { label: '弯腰拾起半张婚书，折好收进怀里', hint: '留作凭据', approach: 'evidence', outcome: '你把半张婚书压在衣襟里，抬头看了萧玉衡一眼；他脚步顿了顿，甩袖走得更快。', fx: { insight: 1, heart: -1 }, costs: ['心气难平'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把碎纸片扬回他脚下，当街立下三年之约', hint: '硬气立约', approach: 'strength', outcome: '碎纸被风卷到萧玉衡鞋面上；他脸色铁青，放话三年内不许任何宗门收你。', fx: { heart: 2, atk: 1 }, costs: ['萧家放话封路'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '低头绕过人群，把那半张纸留在风里', hint: '不接这桩婚', approach: 'exit', outcome: '你没有捡那半张婚书，顺着人缝走出长街；身后的笑声渐渐被叫卖声盖过去。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '茶棚半玉', kind: 'clue', tags: ['主线', '旧玉', '林晚照'],
        text: '雨停后的茶棚只剩两张桌子，林晚照把半块旧玉推到你面前，玉面有一道旧裂，像被人从中间掰开过。\n\n「当年两家定亲，信物是一对旧玉。」她说另一半收在萧家祠堂，这些年谁也没敢动。她也是被萧家退过婚的人，只是她的婚书连撕都没人当街撕。\n\n她看着你：「城外废矿有个独眼老人，认得这玉上的纹。你若想把这事了结，今晚就能去找他。」',
        speaker: '林晚照', say: '这半块玉我留了多年。另一半在萧家祠堂，你若想要个说法，先从玉开始。',
        who: '林晚照想借这半块旧玉把当年被萧家退婚的旧账翻出来；萧家祠堂则想把另一半玉和旧事一起压住。',
        whyNow: '萧家刚在长街退婚，全城都在议论；林晚照选在这时把旧玉拿出来，是因为再拖下去，知情人只会更少。',
        whyYou: '林晚照在茶棚看见你收下了那半张婚书，也知道你是这桩退婚里另一个被推出来的人。',
        nextStep: '林晚照会先去城外废矿打听独眼老人的下落；若你不接，她就自己带着半玉去，多半连矿口都进不去。',
        time: '退婚当日雨后午后', spot: 'inn',
        evidence: ['半块旧玉上的旧裂与萧家云纹', '林晚照袖口磨白的退婚文书角', '茶棚桌上被水渍洇开的废矿旧图'],
        refuse: '林晚照把旧玉收回袖中，独自去了城外废矿，在矿口被巡矿的萧家弟子拦了回去；这半块玉从此再没人提起。',
        roles: [
          { id: 'lin_wanzhao', name: '林晚照', role: '退婚女子' },
          { id: 'duyan_laoren', name: '独眼老人', role: '废矿守矿人' },
          { id: 'xiao_xunkuang', name: '萧家巡矿弟子', role: '巡矿弟子' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'huangquan' }, body: '黄泉界的旧玉沾了阴气，落在掌心比别处凉。玉面那道旧裂里浮出一线水痕，指向萧家祠堂后墙的一口枯井。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你怀里还留着半张婚书，纸背的萧家印与玉上的旧纹对得上；林晚照看了一眼，终于肯把当年定亲的细节说全。' }
        ],
        choices: [
          { label: '收好半块旧玉，趁夜去城外废矿寻独眼老人', hint: '夜寻守矿人', approach: 'migrate', outcome: '你在废矿深处找到独眼老人，他接过旧玉看了半晌，说这是百年前一位散修大能的信物。', fx: { insight: 2 }, costs: ['夜路崎岖'], months: 1, factTypes: ['content:approach:migrate'] },
          { label: '拿旧玉给城东掌柜掌眼，换一句萧家祠堂的实话', hint: '以玉问底', approach: 'trade', outcome: '掌柜把玉凑近灯看了又看，压低声音说萧家那半块早被族长换了灵矿，如今供在宝库里。', fx: { insight: 2, stones: 6 }, costs: ['欠掌柜一个人情'], months: 1, factTypes: ['content:approach:trade'] },
          { label: '把旧玉推回林晚照手边，起身离开茶棚', hint: '不接旧约', approach: 'exit', outcome: '你没有碰那半块玉，起身走出茶棚；林晚照坐在原处，把玉慢慢收回袖中。', fx: {}, costs: [], months: 0 },
          { label: '把旧玉贴在眉心，循着玉中微光感应另一半', hint: '以玉引玉', approach: 'craft', outcome: '玉中微光指向城南萧家方向，隐约还传来一声极轻的剑鸣；你顺着感应摸到了祠堂后墙的旧阵纹。', fx: { insight: 3, heart: 1 }, costs: ['识海微震'], months: 1, hidden: true }
        ]
      },
      {
        title: '废矿剑冢', kind: 'conflict', tags: ['主线', '废矿', '剑冢'],
        text: '废矿的巷道越走越窄，独眼老人提着矿灯走在前面，灯影照出石壁上密密麻麻的剑痕。\n\n尽头是一处塌了半边的剑冢，断剑插在碎石里，锈得看不出刃口。老人说，这里埋的都是不肯认命的散修之剑，当年也有人被大宗门退过婚。\n\n「剑认心气，不认门第。」他把矿灯往石台上一放，「旧玉在你身上，能不能引出一柄，看你自己的。」',
        speaker: '独眼老人', say: '这些剑的主人生前都不肯低头。你若有那股气，就伸手试试。',
        who: '独眼老人守着废矿里的旧剑冢，想等一个肯替散修争口气的人；萧家巡矿弟子则在矿口盯着，不让外人带走一柄剑。',
        whyNow: '萧家最近加派了巡矿弟子，废矿眼看要被封；老人若再等不到合适的人，剑冢里的剑只能跟着矿洞一起埋掉。',
        whyYou: '你带着那半块旧玉进了矿洞，玉上的旧纹与剑冢石台的纹路对得上，老人才肯把灯往深处提。',
        nextStep: '老人会把引剑的口诀交给你；若你退走，他会把矿灯熄灭，等下一批巡矿弟子来封洞口。',
        time: '入夜后一个时辰', spot: 'mine',
        evidence: ['石壁上层层叠叠的旧剑痕', '独眼老人腰间的半截断剑鞘', '旧玉靠近石台时微微发热'],
        refuse: '你离开后，萧家巡矿弟子封了废矿口；独眼老人被赶出矿洞，剑冢里的断剑再没人提起。',
        roles: [
          { id: 'duyan_laoren', name: '独眼老人', role: '废矿守矿人' },
          { id: 'xiao_xunkuang', name: '萧家巡矿弟子', role: '巡矿弟子' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'xingxu' }, body: '星墟残界的废矿里埋的是坠星铁，剑冢的断剑在星辉下泛着冷蓝；老人说这里的剑不认血脉，只认谁肯在引力乱流里站稳。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你见过不少所谓认主，知道剑冢里的剑认的不是灵根高低，而是握剑的人肯不肯替自己出头。老人显然也看透了这一点。' },
          { id: 'v_fact', when: { fact: 'content:approach:craft' }, body: '你掌心有常年握剑磨出的茧，石台上的旧纹碰到你的手，剑冢深处先响了一声极轻的剑鸣。' }
        ],
        choices: [
          { label: '以旧玉贴上石台，引出剑冢里最旧的那柄短剑', hint: '以玉引剑', approach: 'craft', outcome: '石台纹路亮了一瞬，一柄锈迹斑斑的短剑自己飞出，稳稳落在你掌心，剑柄还带着旧矿的凉意。', fx: { atk: 4, insight: 1 }, costs: ['气血 -2'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '先听独眼老人讲完剑冢旧事，再决定伸不伸手', hint: '问剑旧事', approach: 'favor', outcome: '老人讲起当年一位被退婚的散修如何一剑劈开世家牌匾，讲完把引剑口诀念给你听，语气比方才松快许多。', fx: { insight: 2, heart: 1 }, costs: ['欠老人一坛酒'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '在剑冢口放下旧玉，转身退出废矿', hint: '不沾剑冢', approach: 'exit', outcome: '你把旧玉放回石阶，转身往外走；老人没拦，只把矿灯拨亮，照着满洞断剑。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '矿场账房', kind: 'commission', tags: ['主线', '灵矿', '克扣'],
        text: '萧家灵矿的账房设在半坡木楼里，管事把三年的分成账往桌上一推，算盘珠子拨得噼啪响。\n\n「萧家少爷交代了，退婚之后，你家的灵矿分成自然也没了。」他抬起眼皮看你，「这三年，一文都不会补。」\n\n栅栏外站着几十个矿工，工钱也被拖了两个月。管事把一张按了萧家印的息事文书推到你面前，旁边放着一小袋灵石。',
        speaker: '矿场管事', say: '退婚是萧家少爷的意思，克扣是族里的规矩。你要闹，先看看栅栏外头站着谁的人。',
        who: '矿场管事替萧家压下三年的灵矿分成，还想逼你按手印认下这笔账；栅栏外的矿工等着工钱开锅。',
        whyNow: '萧家祭祖在即，族里要清账；管事必须在今日把分成账和息事文书都做平，好赶在族老查账前交上去。',
        whyYou: '账房门口只认持婚书的人；你手里有半张婚书，又是被退婚的当事人，管事才把你放进木楼说话。',
        nextStep: '若没人追究，管事会把息事文书送回萧家，矿工两个月的工钱也会被算成“旧账已清”。',
        time: '祭祖前三日午后', spot: 'mine',
        evidence: ['账桌上摊开的三年分成账', '息事文书上未干的萧家印泥', '栅栏外矿工手里攥着的工钱条'],
        refuse: '管事把息事文书收进匣子，矿工被护卫赶散；三日后萧家祭祖，灵矿分成的事再没人敢提。',
        roles: [
          { id: 'kuang_guan', name: '矿场管事', role: '矿场管事' },
          { id: 'kuang_laozhou', name: '老周', role: '灵矿矿工' },
          { id: 'xiao_zhangfang', name: '萧家账房', role: '账房先生' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的灵矿分成写在契上，管事敢赖账，是因为萧家有筑基长老坐镇；矿工们连一张护身符都买不起，更别说请人写状纸。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你算过这笔账：三年分成够买一柄好剑，也够看清萧家到底怕什么。管事把息事文书推过来时，你注意到他袖口沾着新印泥。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有半张婚书，纸背的萧家印与账桌上的分成契一对，连编号都连着；管事显然没料到你还留着这东西。', choices: { '0': { label: '把婚书与分成契并排拍在账桌上，一条条对萧家借矿起家的旧账', outcome: '两份旧契的编号首尾相接，管事越听脸色越白，最后只能让人把拖欠的分成补了出来。' } } }
        ],
        choices: [
          { label: '把半张婚书拍在账桌上，一条条对萧家借矿起家的旧账', hint: '对账讨分成', approach: 'evidence', outcome: '你把婚书与旧账一条条念出来，管事冷汗顺着鬓角往下淌，最终只能签字补发三年的分成。', fx: { stones: 30, insight: 2 }, costs: ['与萧家彻底撕破脸'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '抄下克扣工钱的暗账，送到城中茶肆说书人手里', hint: '借舆论讨账', approach: 'favor', outcome: '暗账抄本在茶肆传了一圈，半日之内满城都在议论萧家；族老怕事情闹大，只好开仓补发工钱。', fx: { good: 8, insight: 1 }, costs: ['被萧家记恨'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把账本合上，转身走出矿场账房', hint: '不讨这笔账', approach: 'exit', outcome: '你没有碰那袋灵石，转身走下木楼；身后管事把算盘一拨，矿工们被护卫赶出了栅栏。', fx: {}, costs: [], months: 0 },
          { label: '带人夜里摸进账房，想把克扣的账本抢出来', hint: '夜闯账房', approach: 'strength', outcome: '你带人刚翻进木楼，管事早有防备，火把一亮护卫便围了上来；你被按在账桌上，账本也被当场烧了。', fx: { hp: -5, heart: -1 }, costs: ['气血 -5', '被萧家扣下把柄'], months: 1, fail: true, factTypes: ['content:approach:strength'] }
        ]
      },
      {
        title: '宝库暗格', kind: 'consequence', tags: ['主线', '萧家宝库', '旧玉'],
        text: '萧家祭祖那夜，宝库外的回廊只留了两盏灯。你顺着旧玉的微光摸上第三层，暗格藏在供桌后的砖缝里，缝口还留着新抹的灰。\n\n暗格打开，另一半旧玉躺在锦垫上，旁边压着一本薄册。两半玉一合，玉面浮出一行极小的字：散修盟旧址，藏剑三千里。\n\n楼下传来守库老人提灯巡夜的脚步声，灯火一格一格往楼上挪。',
        speaker: '守库老人', say: '楼上谁在？供桌后的灯怎么灭了？',
        who: '萧家把另一半旧玉和禁药账册锁在宝库第三层；林晚照想趁祭祖夜把玉取出来，守库老人只想平安交差。',
        whyNow: '祭祖夜守卫换班，宝库只留一个老人巡夜；过了今夜，萧家会加派供奉轮守，再想上楼就难了。',
        whyYou: '林晚照在墙外接应，只有你能顺着旧玉微光找到暗格；守库老人眼神不好，听见动静也只当是风。',
        nextStep: '若没人动手，祭祖结束后萧家会把旧玉送去族老院，禁药账册也会被销毁。',
        time: '萧家祭祖夜三更', spot: 'hidden',
        evidence: ['供桌后砖缝里新抹的灰', '暗格锦垫上的另一半旧玉', '薄册封皮上“禁药”二字的朱印'],
        refuse: '你空手退出后，守库老人把暗格重新封死；三日后旧玉被送进族老院，矿场克扣的旧账也彻底没了对证。',
        roles: [
          { id: 'shouku_laoren', name: '守库老人', role: '萧家守库人' },
          { id: 'lin_wanzhao', name: '林晚照', role: '退婚女子' },
          { id: 'xiao_yuheng', name: '萧玉衡', role: '临川萧家天骄' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'huangquan' }, body: '黄泉界的宝库暗格里压着半张旧契，两半玉合上时，玉面浮出的字多了一行：“欠债者入渡簿”。守库老人的灯在门外停了一停。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有萧家克扣矿工的账目，翻开暗格里的薄册一对，禁药支出与矿场暗账的笔迹一模一样，连经手人的私印都没换。' },
          { id: 'v_state', when: { ageMin: 300 }, body: '你走过不少世家的宝库，知道第三层暗格放的多半不是最值钱的东西，而是见不得光的把柄。守库老人巡到二楼时，你先把手伸向了薄册。' }
        ],
        choices: [
          { label: '取走另一半旧玉，把暗格照原样合回去', hint: '悄取旧玉', approach: 'craft', outcome: '两半旧玉在掌心合拢，玉面浮出散修盟旧址的小字；你把暗格恢复原样，退进楼梯阴影里。', fx: { insight: 2, atk: 1 }, costs: ['惊动守库人'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把暗格里那本禁药账册也一起带走', hint: '取账留证', approach: 'evidence', outcome: '账册上记着萧家用禁药控制矿工的旧事，纸页比旧玉还凉；你把两样东西一起塞进怀里。', fx: { insight: 3, heart: 1 }, costs: ['怀里多了一本烫手账'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '听见回廊脚步，把暗格按回原位，空手退出去', hint: '不惊动萧家', approach: 'exit', outcome: '你退回假山后，看着守库老人提着灯走上三楼；暗格里的旧玉还在原处，像什么都没发生。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '城头合玉', kind: 'rumor', tags: ['主线', '城头', '对质'],
        text: '临川城头风大，萧玉衡带着族中供奉站在垛口，城下聚了半城看热闹的人。他看见你手里的旧玉，脸色变了几变。\n\n「你倒真把那半块找出来了。」他往前半步，供奉的威压跟着压下来，城下有人低呼着退开。\n\n两半旧玉在你掌心轻轻发烫，玉面旧纹一圈圈亮起来，像在等一个当众合拢的时机。',
        speaker: '萧玉衡', say: '旧玉合上也改不了什么。萧家的门楣，不是一块玉说了算的。',
        who: '萧玉衡想在城头把旧玉夺回去，保住萧家的脸面；城下看客等着看这场退婚之后的第二场热闹。',
        whyNow: '萧家祭祖刚过，族老都在等宝库的消息；萧玉衡约你三日后城头见面，是要在族老面前把这事压下去。',
        whyYou: '你手里有另一半旧玉，人又站在城头；萧玉衡认定你不敢当众把事情闹大。',
        nextStep: '若你退走，萧家供奉会当场扣下旧玉；城下的看客散场后，退婚的事就会被写成你纠缠不休。',
        time: '三日之约正午', spot: 'city',
        evidence: ['城下越聚越多的看客', '萧玉衡袖口换新的金线云纹', '供奉腰间刻着萧家印的令牌'],
        refuse: '你转身下城后，萧玉衡当众宣布旧玉已归萧家；城下看客散尽，林晚照在半路拦住你，脸色很不好看。',
        roles: [
          { id: 'xiao_yuheng', name: '萧玉衡', role: '临川萧家天骄' },
          { id: 'xiao_gongfeng', name: '萧家供奉', role: '萧家供奉' },
          { id: 'lin_wanzhao', name: '林晚照', role: '退婚女子' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '城头供奉的威压压下来，普通看客早退了三丈，只有几个散修还站在风里。他们看的是玉，也是萧家敢不敢当众认下借玉起家的旧账。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你怀里还揣着萧家禁药账册的抄本，城下人群里正好有几个被克扣过工钱的矿工；你只要把账册举起来，萧玉衡的话就没人肯信。' }
        ],
        choices: [
          { label: '把两半旧玉当众合上，让玉光照出散修盟旧纹', hint: '合玉正名', approach: 'evidence', outcome: '两半旧玉在城头合拢，玉光冲天；城下众人看清玉上的散修盟旧纹，萧家借玉起家的旧事再也瞒不住。', fx: { insight: 3, good: 8 }, costs: ['与萧家再无转圜'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '拔剑指向萧玉衡，约他城头一战', hint: '拔剑应战', approach: 'strength', outcome: '萧玉衡咬牙拔剑，三招之内被你挑飞佩剑；剑尖停在他喉前半寸，城下静得只剩风声。', fx: { atk: 7, hp: -3 }, costs: ['气血 -3', '与萧家结死仇'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把旧玉收进袖中，转身走下城头', hint: '不争城头', approach: 'exit', outcome: '你转身走下石阶，城下人群让开一条道；萧玉衡在城头喊了一声，你没有回头。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '城头风止', kind: 'consequence', tags: ['主线', '旧婚', '抉择'],
        text: '城头只剩风卷旗角的声音，萧玉衡站在退路前没有走。他说当年退婚是族中长老拿灵矿分成逼的，话说到一半，自己先住了口。\n\n林晚照从石阶另一头走上来，怀里抱着那半块旧玉，停在几步外没有靠近。城下看客还没散尽，仰头望着垛口。\n\n萧玉衡低声问：「旧约到此为止，还是接着往下算？」',
        speaker: '林晚照', say: '玉合上了，话也该说清了。无论你怎么选，我都不拦。',
        who: '萧玉衡想把当年退婚的实情说开，保住最后一点体面；林晚照把选择交回你手里，只等一个了断。',
        whyNow: '城头对质刚过，城下看客还没散；萧家族老在等消息，再拖下去，萧玉衡连开口的机会都没有。',
        whyYou: '两半旧玉在你手里，旧约怎么算、散修盟旧址怎么处置，都绕不过你。',
        nextStep: '若你不表态，萧家供奉会护着萧玉衡下城；林晚照会带着旧玉离开临川，这段旧婚再没人提。',
        time: '城头对质后的黄昏', spot: 'city',
        evidence: ['城下尚未散尽的看客', '萧玉衡袖口被剑风划开的口子', '林晚照怀里的旧玉锦盒'],
        refuse: '你收剑下城后，萧家当夜把旧玉的事压了下去；林晚照独自离开临川，临行前只托人捎来一句“旧约两清”。',
        roles: [
          { id: 'xiao_yuheng', name: '萧玉衡', role: '临川萧家天骄' },
          { id: 'lin_wanzhao', name: '林晚照', role: '退婚女子' },
          { id: 'xiao_gongfeng', name: '萧家供奉', role: '萧家供奉' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'qingming' }, body: '青冥剑界城头悬着历代剑修留下的试剑石，风一过便有细碎剑鸣。萧玉衡站在石旁，脸色比方才更白，像是终于明白这桩婚事不是他一个人说了算。' },
          { id: 'v_fact', when: { fact: 'content:approach:favor' }, body: '你在矿场替矿工讨过工钱，城下人群里有几张熟脸，正仰头看着垛口；萧玉衡也看见了，握剑的手慢慢松开。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你早已不是听几句软话就会心软的年纪。萧玉衡说族中相逼时，你先看见他袖口新换的金线，那是萧家嫡系才有的绣法。' }
        ],
        choices: [
          { label: '把合好的旧玉还给林晚照，转身去旧盟址立起散修盟', hint: '归还旧玉', approach: 'favor', outcome: '林晚照接过旧玉笑着点头；你走下城头，在城南旧盟址挂起木牌，专收被世家退婚弃养的年轻人。', fx: { good: 10, atk: 4, heart: -1 }, costs: ['与萧家旧约两清', '从此扛起一摊人事'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '拔剑挑落萧玉衡的佩剑，逼他当众把退婚实情说清', hint: '当众问清', approach: 'strength', outcome: '剑尖停在喉前半寸，萧玉衡当众说出族老授意退婚、借玉起家的旧事；城下哗然，你收剑入鞘，决定顺着这条线往上问。', fx: { atk: 8, heart: 1, good: 4 }, costs: ['与萧家结下死仇'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '收剑入鞘，把旧玉留在垛口，转身离开临川城', hint: '抽身而去', approach: 'exit', outcome: '你没再听萧玉衡后面的话，顺着城墙台阶走下去；城头风把旧玉吹得轻轻一响，像替这段旧婚画了个句号。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_du_duan_wan_gu', title: '散修盟主', text: '你在临川旧盟址挂起散修盟的木牌，专收被世家退婚弃养的年轻人。当年被撕碎的那半张婚书，被你裱在盟门口的木框里，谁进门都能看见。' },
      { endingId: 'end_ni_fa_tian_dao', title: '旧约问天', text: '两半旧玉当众合拢，萧家借玉起家的旧账再也捂不住。你没有停在城头，而是顺着玉上的旧纹一路往上查，去问那些替世家写命格的人：凭什么一句“不配”，就能定人一生。' },
      { endingId: 'end_hong_chen_wen_xin', title: '城头风散', text: '旧玉合上又分开，退婚的事像一阵风吹过临川。你没收萧家的补偿，也没再回头；后来城头换了新旗，路过的人只记得那日风很大，有个年轻人走得很稳。' }
    ],
    failEnding: { endingId: 'end_fan_ren_zhong_lao', title: '半纸旧约', text: '你在矿场那一步走错，被萧家扣住把柄，三年分成一文没拿到，临川也没人敢雇你。后来你靠替人抄账搬货糊口，那半张婚书压在箱底，再没拿出来。' }
  },
  {
    id: 'saga_zong_men', name: '宗门覆灭', style: '悲壮', prefix: 'zm',
    summary: '诸宗联军一夜踏平山门，大师兄断后，你带着半卷残谱与残破掌门令从火里逃出。古钟、裂缝与一纸会审供状压下来，幸存的人要在废墟上决定：守钟、讨债，还是把火种分出去。',
    cast: [{ name: '顾长风', role: '大师兄' }, { name: '柳长老', role: '传功长老' }],
    tags: ['主线', '山门', '灭门', '古钟'],
    stages: [
      {
        title: '火夜山门', kind: 'origin', tags: ['主线', '山门', '灭门'],
        text: '半夜里，外门杂役房的窗纸先被火光照红，接着是钟楼塌下来的闷响。山道上插满诸宗联军的旗号，火光里人影来回跑动。\n\n大师兄顾长风提着断刀站在院门口，半边袖子已经烧焦。他把最小的几个弟子往你这边一推：「后山竹林有条暗沟，带他们从那儿走。」\n\n藏经阁的梁柱正在往下掉火，柳长老的影子在火光里晃了一下，又被人群挡住。',
        speaker: '顾长风', say: '后山竹林有条暗沟，带小的们从那儿走。别回头，也别等我。',
        who: '顾长风要拖住攻上山门的诸宗联军，给师弟师妹留一条后路；联军要抢的是藏经阁与禁地里的东西。',
        whyNow: '联军破开护山阵眼才半炷香，火还没烧到藏经阁；再晚一步，后山暗沟也会被堵死。',
        whyYou: '你住在外门杂役房，离后山最近；顾长风把最小的几个弟子推给你，是因为你认得竹林里的路。',
        nextStep: '顾长风会带剩下的人守住院门；若没人带走孩子，他们只能往火里跑。',
        time: '山门失火当夜三更', spot: 'sect',
        evidence: ['山道上插着的诸宗联军旗号', '顾长风手里卷了刃的断刀', '藏经阁方向往下掉的带火梁木'],
        refuse: '你独自翻墙离开后，顾长风带着几个弟子退进火里；天亮时山门只剩焦黑的石阶，幸存的孩子四散下了山。',
        roles: [
          { id: 'gu_changfeng', name: '顾长风', role: '大师兄' },
          { id: 'liu_zhanglao', name: '柳长老', role: '传功长老' },
          { id: 'lianjun_qishou', name: '联军旗手', role: '诸宗联军旗手' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界诸宗联军破山门前，先断的是护山阵眼；山门钟楼那声闷响，就是阵眼被凿穿的回音。顾长风显然听出来了。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你认得联军旗号上的三宗印记，知道他们不是来寻仇，是来搬东西的；藏经阁与禁地，才是他们今夜真正要进的地方。' }
        ],
        choices: [
          { label: '背起最小的师弟，跟着人群往后山竹林跑', hint: '护人先走', approach: 'favor', outcome: '你背着孩子钻进竹林暗沟，身后传来断刀撞铁的声音；你没有回头，直到天亮才发现后背全是冷汗。', fx: { good: 6, hp: -2 }, costs: ['气血 -2'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '逆着人流冲进藏经阁，抢出半卷宗门残谱', hint: '抢救残谱', approach: 'evidence', outcome: '火舌已经舔上梁柱，你从供架底层抢出半卷残谱，衣袖烧掉一大块，纸页却只焦了边角。', fx: { insight: 2, hp: -3 }, costs: ['气血 -3', '衣袖烧毁'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '趁浓烟翻出后墙，独自离开山门', hint: '独自脱身', approach: 'exit', outcome: '你翻过墙头，山门在身后塌了一角；你沿着山道往下走，没有回头。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '破窑残令', kind: 'clue', tags: ['主线', '残谱', '掌门令'],
        text: '竹林深处的破窑被雨气压低了烟味，十几个幸存的弟子挤在干草上，谁也没说话。\n\n柳长老靠着窑壁，半边衣襟被血浸透。他把一枚残破的掌门令塞进你手里，手指抖得厉害：「宗门没了，可残谱不能断。」\n\n窑外传来搜山的脚步声，火把的光从竹缝里一扫而过。柳长老看着你，等你拿主意。',
        speaker: '柳长老', say: '掌门令不值钱了，可残谱上的东西还值。你拿着，别让它在窑里断了。',
        who: '柳长老要把掌门令与残谱托付出去；联军搜山队正在竹林里逐窑清查，想把余孽和残谱一起搜出来。',
        whyNow: '搜山队已经搜到后山第二道坡，火把光扫过窑口；柳长老伤重，撑不过下一次换药。',
        whyYou: '柳长老看见你怀里护着的残谱或背回来的孩子，知道你是山门里还站得住的人。',
        nextStep: '若没人接令，柳长老会把残谱塞进灶灰里烧掉；幸存的弟子天亮后只能各自逃命。',
        time: '山门失火次日雨夜', spot: 'hidden',
        evidence: ['柳长老递出的残破掌门令', '窑口被雨打湿的草鞋印', '残谱封皮上尚未烧尽的宗门朱印'],
        refuse: '你离开后，搜山队顺着草鞋印摸到破窑；柳长老被押下山，残谱在窑火里烧成半卷黑灰。',
        roles: [
          { id: 'liu_zhanglao', name: '柳长老', role: '传功长老' },
          { id: 'xiaoshitou', name: '小石头', role: '幸存弟子' },
          { id: 'soushan_dui', name: '联军搜山队', role: '搜山队' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'huangquan' }, body: '破窑外飘着黄泉的湿雾，搜山队的脚步声像隔着一层水。柳长老说黄泉边上死人名要有人记，否则渡簿上就永远是孤魂。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你见过宗门覆灭后的残局，知道先清点人、再谈报仇；柳长老把掌门令递过来时，你先数了一遍窑里还能站起来的弟子。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你抢出的残谱边角还带着藏经阁的朱印，柳长老翻了两页，忽然压低声音说，残谱后半卷记的是镇魔阵的阵眼。' }
        ],
        choices: [
          { label: '接过掌门令，把幸存弟子的名字一个个点清', hint: '承下掌门令', approach: 'favor', outcome: '你接过掌门令，挨个念出名字；念到最后一个，破窑里只剩低低的哭声，却没人再发抖。', fx: { good: 6, insight: 1 }, costs: ['肩上多了一群人的命'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '撕下衣摆替柳长老裹伤，问清联军到底要什么', hint: '裹伤问因', approach: 'evidence', outcome: '你替柳长老扎住伤口，他缓过气来，说联军真正想要的是禁地里那口古钟，不是残谱。', fx: { good: 5, insight: 2 }, costs: ['耽搁半个时辰'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把掌门令放回柳长老手边，趁夜下山离开', hint: '不接掌门令', approach: 'exit', outcome: '你走出破窑，竹林里全是雨声；柳长老没有喊你，只把掌门令攥得更紧。', fx: {}, costs: [], months: 0 },
          { label: '照残谱上的旧阵纹，在窑口摆石封住入口', hint: '布阵藏窑', approach: 'craft', outcome: '你在窑口摆下几块石头，搜山队从外头走过，像没看见这处破窑；你也趁机认全了残谱上的阵眼图。', fx: { insight: 3, hp: -2 }, costs: ['气血 -2'], months: 1, hidden: true, req: { flag: 'zm_b' } }
        ]
      },
      {
        title: '禁地铜钟', kind: 'conflict', tags: ['主线', '古钟', '禁地'],
        text: '山门废墟还冒着余烟，禁地的石门被凿开半扇。你顺着残谱上的路线摸进去，看见那口青铜古钟立在石台上，钟身刻满镇魔铭文。\n\n钟座下压着一道暗红裂缝，随着外头凿击声一下一下往外渗光。几个联军匠人正换着锤子凿钟座，嘴里念着「炉眼就差这一处」。\n\n你贴着断梁，手里只有残谱和半截掌门令。',
        speaker: '联军首领', say: '再加把劲，钟座一开，炉眼就齐了。外头的人守好，别让山门余孽摸进来。',
        who: '联军首领要凿开古钟，拿钟下裂缝做所谓的炉眼；守在山门里的残存弟子只盼古钟别再出事。',
        whyNow: '联军已经凿了三天，钟座裂了一道口；今夜换班前再不拦，古钟就会被拖出禁地。',
        whyYou: '你认得残谱上的禁地路线，又避开了山道上的岗哨；联军匠人背对着石门，没发现有人进来。',
        nextStep: '联军会把古钟拖去山外熔炉；钟下裂缝一旦完全张开，整座后山都会被暗红气息吞掉。',
        time: '山门失火第三日黄昏', spot: 'sect',
        evidence: ['钟座下新凿出的裂纹', '联军匠人手里的凿锤与阵图', '残谱上被朱笔圈出的镇魔阵眼'],
        refuse: '你没有出手，联军当夜把古钟拖下山；后山裂缝在三天后崩开，半座山门废墟陷进暗红雾气里。',
        roles: [
          { id: 'lianjun_shouling', name: '联军首领', role: '诸宗联军首领' },
          { id: 'zaozhong_jiang', name: '凿钟匠', role: '联军匠人' },
          { id: 'liu_zhanglao', name: '柳长老', role: '传功长老' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '诡秘' }, body: '诡秘界的裂缝里渗出的不是魔气，是带铁锈味的水；钟身铭文被水汽一浸，亮起的纹路反而更清楚，像在指给你看阵眼的位置。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你从残谱上认出了镇魔阵的阵眼图，知道这口钟不能挪，只能镇；联军匠人凿的每一锤，都落在阵眼最脆的地方。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你走过不少宗门废墟，知道禁地里的东西被联军盯上，多半不是因为它邪，是因为它能换钱；这口钟显然挡了谁的财路。' }
        ],
        choices: [
          { label: '按残谱法诀拍在钟身，把暗红裂缝重新镇住', hint: '以诀镇钟', approach: 'craft', outcome: '古钟嗡鸣一声，裂缝慢慢合拢；联军匠人听见钟声，丢下锤子朝禁地跑来。', fx: { insight: 2, hp: -3 }, costs: ['气血 -3', '惊动联军'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '以掌门令挪开钟座暗扣，把古钟推入后山暗河', hint: '藏钟入河', approach: 'migrate', outcome: '古钟顺着暗河滑进山腹，联军挖了三天只挖出一堆碎石；掌门令却在石台上裂了一角。', fx: { good: 8, insight: 1 }, costs: ['掌门令裂了一角'], months: 1, factTypes: ['content:approach:migrate'] },
          { label: '把残谱按回怀里，退进断梁后的阴影里', hint: '暂不插手', approach: 'exit', outcome: '你看着联军把钟座凿开一道口子，悄悄退出禁地；身后传来钟身裂开的脆响。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '溪边断刀', kind: 'commission', tags: ['主线', '顾长风', '后山'],
        text: '后山溪水被血染红了一线，顾长风靠在溪边大石上，半边身子都是血，断刀插在泥里。他听见脚步声，费力地抬起头。\n\n「别哭。」他扯了扯嘴角，「宗门弟子流血不流泪。你过来，我教你认这刀上的纹。」\n\n溪对岸的竹林里，搜山队的铜锣声时远时近。他腰间的伤药袋已经空了，断刀柄上缠着半截烧焦的布条。',
        speaker: '顾长风', say: '别哭，宗门弟子流血不流泪。你过来，我教你认这刀上的纹。',
        who: '顾长风拖着伤体躲在溪边，想把断刀上的联军印记交代给你；搜山队正沿着溪谷往这边搜。',
        whyNow: '搜山队的铜锣声已经过了两道坡，最多半个时辰就会搜到溪边；顾长风流血太多，撑不了太久。',
        whyYou: '顾长风听见你的脚步声才抬头；你是山门里他认得出的人，也是他此刻唯一能托付的人。',
        nextStep: '若没人管，搜山队会把顾长风押去联军大营；断刀上的联军印记也会跟着落进别人手里。',
        time: '山门失火第四日清晨', spot: 'wild',
        evidence: ['顾长风断刀上的联军印记', '溪边石头上的暗红血迹', '对岸竹林里时远时近的铜锣声'],
        refuse: '你离开后，搜山队顺着血迹找到溪边；顾长风被押下山，断刀被当成邪宗器物扔进了熔炉。',
        roles: [
          { id: 'gu_changfeng', name: '顾长风', role: '大师兄' },
          { id: 'soushan_dui', name: '联军搜山队', role: '搜山队' },
          { id: 'liu_zhanglao', name: '柳长老', role: '传功长老' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'qingming' }, body: '青冥剑界后山的溪水偶尔会冲下断剑，顾长风那把断刀上的缺口，正是被一柄飞剑从侧面削出来的；他说联军里至少有一名剑修。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你见过不少宗门弟子重伤后的样子，顾长风的眼神不像认命，更像在拖时间等人；他攥着刀柄的手一直没松。' },
          { id: 'v_fact', when: { fact: 'content:approach:craft' }, body: '你从残谱上学过几手止血的法诀，顾长风看了一眼你掌心的印诀，终于肯把后背靠回石头上，让你近身。' }
        ],
        choices: [
          { label: '把柳长老留下的伤药全倒在顾长风伤口上', hint: '先救师兄', approach: 'craft', outcome: '伤药止住血，顾长风缓过一口气，把断刀上的联军印记指给你看，说这是熔炉营的记号。', fx: { good: 8, hp: -2 }, costs: ['伤药用尽'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把残谱摊在溪边石上，与顾长风一起认阵眼', hint: '对谱认阵', approach: 'evidence', outcome: '顾长风翻到其中一页忽然停住，说这不是普通法诀，是镇魔阵的阵眼图，阵眼就在山门禁地。', fx: { insight: 3 }, costs: ['耗去半日'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把干粮放在他手边，转身沿溪水往下走', hint: '不拖累彼此', approach: 'exit', outcome: '你没有多留，把干粮放在石头上便沿溪往下走；顾长风没留你，只把断刀往泥里按了按。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '废墟会审', kind: 'consequence', tags: ['主线', '会审', '联军'],
        text: '山门废墟被清出一块空地，诸宗联军摆下会审的案桌，围观散修挤在断墙外。案桌后坐着三宗执事，联军首领站在阶前。\n\n「交出古钟与残谱，其余人按邪宗余孽论处。」他声音不大，却让断墙外的议论一下静了。\n\n顾长风撑着伤体走上台，把你挡在身后。案桌一角压着一叠抄好的供状，只等你画押。',
        speaker: '联军首领', say: '古钟和残谱交出来，剩下的人可以下山；不交，就按邪宗余孽办。',
        who: '联军首领要在会审上逼幸存弟子交出古钟与残谱，给灭门找个名正言顺的说法；顾长风想替你挡下这一遭。',
        whyNow: '三宗执事都在场，围观散修越聚越多；联军要在天黑前把供状画押，免得夜长梦多。',
        whyYou: '你是山门里还站得住的弟子，残谱在你怀里；联军首领点名叫你出来说话。',
        nextStep: '若无人翻案，供状会连夜送回诸宗；山门余孽的名分一坐实，幸存弟子往后走到哪里都要被追拿。',
        time: '山门失火第五日午后', spot: 'sect',
        evidence: ['案桌上摊开的空白供状', '联军首领腰间挂着的熔炉营令牌', '断墙外散修手里传看的残谱抄页'],
        refuse: '你没有出声，供状被当场画了押；顾长风被押去熔炉营，山门废墟被联军一把火烧成了白地。',
        roles: [
          { id: 'lianjun_shouling', name: '联军首领', role: '诸宗联军首领' },
          { id: 'gu_changfeng', name: '顾长风', role: '大师兄' },
          { id: 'san_zong_zhishi', name: '三宗执事', role: '会审执事' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的诸宗会审讲究一个名分，围观散修越多，联军越不敢当场见血；首领把供状摊在案上，就是要让散修看见“邪宗余孽”四个字。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你数过联军案桌后的旗号，三宗只来了两宗，第三宗只派了个记账的；这说明他们内部还没谈拢，会审未必铁板一块。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你怀里有残谱，也见过禁地钟座下的裂缝；只要把裂缝与炉眼的事说出去，围观散修立刻会明白联军到底想干什么。' }
        ],
        choices: [
          { label: '把残谱抄本撒给围观散修，让众人自己看宗门守的是什么', hint: '公开残谱', approach: 'evidence', outcome: '抄本在散修手里传开，众人这才知道宗门守的是镇魔古钟而非邪物；案桌后的执事脸色变了。', fx: { good: 10, insight: 2 }, costs: ['残谱抄本散尽'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '指着禁地裂缝，当众揭穿联军想拿古钟开炉的图谋', hint: '当众揭底', approach: 'favor', outcome: '你把钟座裂缝与炉眼的事喊了出来，围观人群一阵骚动；联军首领不得不暂缓动手，先回头压场。', fx: { good: 12, insight: 1, heart: -1 }, costs: ['联军记下你的脸'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '退到人群后面，带着残谱悄悄离开废墟', hint: '不搅会审', approach: 'exit', outcome: '你退到断墙外，顺着山路离开废墟；身后传来案桌被拍响的声音，会审还在继续。', fx: {}, costs: [], months: 0 },
          { label: '带幸存弟子连夜突围，让顾长风断后', hint: '连夜突围', approach: 'strength', outcome: '你们从后山缺口冲出包围，联军法印从背后砸来；顾长风把你推出去，自己被震落山崖。', fx: { hp: -6, heart: 2, good: 4 }, costs: ['气血 -6', '顾长风坠崖'], months: 1, fail: true, factTypes: ['content:approach:strength'] }
        ]
      },
      {
        title: '荒草石碑', kind: 'rumor', tags: ['主线', '石碑', '重建'],
        text: '火后的山门只剩半截石阶，你在瓦砾里翻出半块没烧裂的宗门石碑，碑面三个字被烟熏得发黑，还能认出来。\n\n幸存的弟子围在旁边，有人抱着残谱，有人拎着从火里抢出的铁锅。柳长老靠在断柱上，等你开口。\n\n「碑还在，名字就还能刻上去。」他说，「至于往后怎么走，你定。」',
        speaker: '柳长老', say: '碑还在，名字就还能刻上去。往后怎么走，你定，我们跟着。',
        who: '柳长老与幸存弟子想给死难的同门留个名字，也想给活下来的人找个去处；附近散修在看山门还有没有重开的可能。',
        whyNow: '联军撤走已半月，废墟还没被清理；再拖下去，石碑会被附近宗门当石料拉走。',
        whyYou: '石碑是你从瓦砾里翻出来的，弟子们围着你；柳长老伤重，已经撑不起这摊事。',
        nextStep: '若没人管，石碑会被拉走垫路，幸存弟子各自下山；山门从此只剩一个地名。',
        time: '山门失火后半月黄昏', spot: 'sect',
        evidence: ['瓦砾里翻出的半块宗门石碑', '弟子们从火里抢出的半卷残谱', '断柱上新刻的一排死难弟子名字'],
        refuse: '你转身下山后，石碑被附近宗门拉去垫了山道；幸存弟子各奔东西，山门旧址只剩一片荒草。',
        roles: [
          { id: 'liu_zhanglao', name: '柳长老', role: '传功长老' },
          { id: 'xiaoshitou', name: '小石头', role: '幸存弟子' },
          { id: 'gu_changfeng', name: '顾长风', role: '大师兄' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'huangquan' }, body: '黄泉界收魂人站在废墟外，说死难弟子的名字若没人刻下，渡簿上就永远是孤魂；柳长老听见了，把半块石碑往你脚边推了推。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有联军凿钟的证据，把拓片压在碑下，后人挖出来就能看懂这场灭门；柳长老说，这比在碑上刻一百句控诉都管用。' },
          { id: 'v_state', when: { ageMin: 300 }, body: '你见过不少宗门旧址最后都长满荒草，知道重建山门最难的不是砖瓦，是还有人肯回来；你数了数围在碑边的弟子，心里有了底。' }
        ],
        choices: [
          { label: '把石碑重新立在废墟中央，带弟子一砖一瓦重修山门', hint: '重立山门', approach: 'craft', outcome: '新山门很小，匾上却仍写着原来的三个字；路过的散修看了一眼，有人默默放下半袋干粮。', fx: { good: 10, insight: 1, lifespan: 6 }, costs: ['耗去三年积蓄'], months: 2, factTypes: ['content:approach:craft'] },
          { label: '以宗门旧名联络散修，请他们轮流守钟', hint: '联络散修', approach: 'favor', outcome: '十几个散修答应轮值，裂缝旁从此多了一间草棚；柳长老说，山门没了，守钟的人还在。', fx: { good: 12, insight: 2 }, costs: ['欠下散修人情'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把石碑留在原处，把残谱分给弟子后独自下山', hint: '分谱下山', approach: 'exit', outcome: '你给每个弟子分了几页残谱，背着自己的那卷走下石阶；身后没人拦你，只有风声。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '十年碑前', kind: 'consequence', tags: ['主线', '重聚', '山门'],
        text: '十年后的山门旧址长满荒草，石碑前的石阶被踩出一条新路。顾长风没死，断了一条腿，拄着拐站在碑前。\n\n陆续有人从山道上来，背着行囊，有的已经认不出模样。山门下方停着一队仪仗，联军使者捧着和书等在阶下。\n\n顾长风回头看见你，把拐杖往地上顿了顿：「你回来得正好。这道坎，咱们一起迈。」',
        speaker: '顾长风', say: '你回来得正好。联军的人就在阶下，这道坎，咱们一起迈。',
        who: '顾长风与回来的旧部想给山门讨一个说法；联军使者带着和书，想用一纸文书把当年的事揭过去。',
        whyNow: '十年之约到期，散在各地的弟子陆续回来；联军怕他们聚拢，抢在前头送来和书。',
        whyYou: '你是当年带着残谱走出山门的人，回来的弟子都认得你；顾长风也一直把碑前的位子留给你。',
        nextStep: '若你不接，联军使者的和书会摆在碑前；弟子们要么散去，要么各自去找联军讨债。',
        time: '十年后秋日正午', spot: 'sect',
        evidence: ['碑前踩出的新路', '顾长风断腿上的旧夹板', '联军使者手里未拆封的和书'],
        refuse: '你没有开口，弟子们在碑前站了半日便散了；联军使者留下和书，山门旧址重新被荒草盖住。',
        roles: [
          { id: 'gu_changfeng', name: '顾长风', role: '大师兄' },
          { id: 'lianjun_shizhe', name: '联军使者', role: '诸宗联军使者' },
          { id: 'liu_zhanglao', name: '柳长老', role: '传功长老' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的宗门重立，最看重碑上的传承名分；联军使者敢来递和书，是算准了你们缺一个被诸宗承认的名头。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你把当年联军凿钟的拓片压在碑下，回来的弟子挖出来传看，有人当场红了眼；联军使者站在阶下，手里的和书忽然显得很轻。' },
          { id: 'v_state', when: { ageMin: 360 }, body: '你走过这些年，早明白血债讨不尽，可规矩能立住；顾长风把拐杖顿在地上时，你已经想好了山门往后该怎么开门。' }
        ],
        choices: [
          { label: '重开山门，只守古钟不争霸，把灭门旧事刻在碑背', hint: '守钟立规', approach: 'favor', outcome: '你重开山门，定下只守钟不争霸的规矩；碑背刻满死难弟子的名字，联军使者收起和书退下了山。', fx: { good: 14, insight: 2, lifespan: 8 }, costs: ['放下讨债的念头'], months: 2, factTypes: ['content:approach:favor'] },
          { label: '收下和书，带旧部杀回联军山门讨当年那笔血债', hint: '血债血偿', approach: 'strength', outcome: '你带旧部与散修盟杀回联军山门，那一夜血债血偿；山门重新立起时，诸宗再没人敢轻言灭门。', fx: { atk: 10, hp: -6, heart: 2, good: 4 }, costs: ['气血 -6', '背负血债'], months: 2, factTypes: ['content:approach:strength'] },
          { label: '把古钟沉入镇魔裂缝最深处，带弟子去南境归隐', hint: '沉钟归隐', approach: 'exit', outcome: '古钟沉入裂缝最深处，你带着弟子去了南境小镇；废墟上只留一块石碑，背面刻着所有死难弟子的名字。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_ju_shi_jie_di', title: '余烬重燃', text: '你在废墟上重开山门，规矩只有一条：只守古钟，不争诸宗长短。灭门那夜的旧事被刻在石碑背面，来拜山的人先看见碑正面的三个字，再绕到背面看完那些名字。' },
      { endingId: 'end_mo_zhu_jiang_shi', title: '血火新宗', text: '你带着旧部踏平了联军山门，回来又把山门规矩重新立了一遍。诸宗背后叫你魔头，你却只立了一条铁律：山门里的人，谁也不能再被当成可以随手灭掉的余孽。' },
      { endingId: 'end_hong_chen_wen_xin', title: '石碑长草', text: '你没有重建山门，只把古钟沉入裂缝，带着弟子归隐南境。多年后有人路过废墟，看见石碑背面密密麻麻刻着名字，像一片不会说话的星。' }
    ],
    failEnding: { endingId: 'end_wan_gu_gu_xing', title: '山门无人', text: '突围那夜，顾长风把最后一道法印挡在身后，坠下了山崖。你抱着半卷残谱走了三天三夜，后来在边镇教孩子们认字，再没跟人提过山门两个字。' }
  },
  {
    id: 'saga_duo_she', name: '夺舍反杀', style: '悬疑', prefix: 'ds',
    summary: '一场大病醒来，识海里多了一个自称玄冥宗老祖的声音。他催你养气血、等月圆，你却顺着他神魂上的裂痕摸进旧记忆，发现所谓夺舍背后，还站着一只按炉胚记账的手。',
    cast: [{ name: '玄冥子', role: '夺舍老魔' }, { name: '小竹', role: '药童' }],
    tags: ['主线', '识海', '夺舍', '天枢'],
    stages: [
      {
        title: '病醒识海', kind: 'origin', tags: ['主线', '识海', '大病'],
        text: '高烧退了三天，你睁眼时窗外正下雨，屋里一股药渣味。小竹趴在床边打盹，药碗还温在炉上。\n\n识海深处却有个苍老的声音先开了口，说自己是玄冥宗的老祖，神魂受了伤，借你这处地方歇一歇。\n\n「小子，把身子让给老夫。」那声音带着笑意，「你那些仇家，老夫替你杀干净。」',
        speaker: '玄冥子', say: '小子，把身子让给老夫。你仇家那么多，老夫替你杀干净。',
        who: '玄冥子想借你病后神魂虚弱占住识海主位；小竹只想让你把药喝完，别再烧起来。',
        whyNow: '你大病初愈，神魂还虚；老魔说月圆之前是夺舍最好的时机，越早稳住你越好。',
        whyYou: '你高烧时神魂门户大开，老魔的一缕残魂正好落进识海；他一开口就叫出你的名字，显然已经摸过你的底。',
        nextStep: '老魔会催你多晒太阳、多吃饭，把气血养足；若你不理他，他会趁你夜里睡沉时试探主位。',
        time: '大病初愈的雨夜', spot: 'home',
        evidence: ['识海里多出的苍老声音', '药碗边压着的一张安神方', '小竹袖口沾着的药渣'],
        refuse: '你蒙头睡去后，老魔在识海里安静了半夜；第二天你起身时，右手有一瞬不听使唤，像被谁先试了试。',
        roles: [
          { id: 'xuanmingzi', name: '玄冥子', role: '夺舍老魔' },
          { id: 'xiaozhu', name: '小竹', role: '药童' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'huangquan' }, body: '黄泉界阴气重，老魔在识海里格外清醒，还认得出窗外鬼市的打更声；他说这地方养魂，比寻常人间更适合他养伤。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你大病过几场，知道人在高烧后听见的声音未必是鬼，也可能是神魂里的旧伤在说话；可这个声音能叫出你的名字。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你以前翻过玄冥宗旧事，记得这个宗门百年前就断了传承，哪来的老祖？你顺着话头问他宗门旧事，他答得滴水不漏。' }
        ],
        choices: [
          { label: '缩在床角装作害怕，一句句套他的话', hint: '示弱套话', approach: 'evidence', outcome: '你缩着肩膀发抖，老魔得意起来，说自己神魂受过重创，只差一具好身子便能重临人间。', fx: { insight: 2, heart: 1 }, costs: ['识海隐隐作痛'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '闭眼沉入识海，当场与老魔争夺主位', hint: '硬顶夺位', approach: 'strength', outcome: '你与老魔的神魂撞在一起，被震得眼前发黑，却也摸清了他胸口有一道旧裂痕。', fx: { hp: -3, insight: 2 }, costs: ['气血 -3'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '端起药碗一口喝干，蒙头睡去，暂不回应识海', hint: '先养身子', approach: 'exit', outcome: '你喝完药便睡，老魔在识海里骂了半天，骂累了声音低下去；这一夜竟真的安静了。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '子时裂痕', kind: 'clue', tags: ['主线', '识海', '裂痕'],
        text: '子时过后，小竹趴在药炉边睡着了，炉火把她的影子映在墙上。你闭眼沉入识海，看见老魔的神魂悬在半空。\n\n他神魂并不完整，胸口有一道发光的裂痕，一明一暗，像被什么东西从外头劈过。裂痕每闪一下，你的太阳穴就跟着跳一下。\n\n识海边缘还浮着几片不属于你的记忆碎片，拼不成整幅画面，只看得见一角棋盘。',
        speaker: '小竹', say: '药在炉上温着，你夜里要是再发抖，就喊我一声。',
        who: '玄冥子想藏住神魂上的裂痕，稳住你让他养伤；小竹守夜，只想让你安稳睡到天亮。',
        whyNow: '子时阴气最重，老魔神魂上的裂痕露了出来；他怕你看出深浅，故意把话说得轻描淡写。',
        whyYou: '你病中神魂不稳，反而能沉进识海看见老魔的真形；他神魂上的裂痕，只有你能靠近。',
        nextStep: '老魔会催你早点睡，别在识海里乱走；若你碰那道裂痕，他会立刻缩回去。',
        time: '子时前后', spot: 'home',
        evidence: ['老魔神魂胸口一明一暗的裂痕', '识海边缘浮着的棋盘碎片', '药炉边小竹压着的安神方'],
        refuse: '你退出识海后，老魔把裂痕藏得更深；第二天你再看，识海里只剩一片黑雾，什么也摸不到。',
        roles: [
          { id: 'xuanmingzi', name: '玄冥子', role: '夺舍老魔' },
          { id: 'xiaozhu', name: '小竹', role: '药童' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '诡秘' }, body: '诡秘界夜里阴气重，老魔的裂痕里渗出一点冷光，像有人在另一头点灯；你盯着那点光看久了，竟听见极轻的落子声。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你之前套出过老魔的来历，知道玄冥宗老祖不该认得“天外棋局”四个字；可裂痕里浮出的棋盘纹路，偏偏像他见过无数次。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你已过了会为怪梦惊叫的年纪，先数清他神魂上有几道裂痕，再看裂痕边缘残留的旧印；那印不像玄冥宗的。' }
        ],
        choices: [
          { label: '以神念轻轻碰一下那道裂痕，试他深浅', hint: '试探裂痕', approach: 'evidence', outcome: '你以神念轻触裂痕，老魔惨叫一声，神魂淡了一分；你立刻收回神念，装作什么都没发生。', fx: { insight: 3, heart: 1 }, costs: ['识海受震'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '假意答应让身，先向他讨一套保命功法', hint: '以让换法', approach: 'trade', outcome: '老魔为了稳住你，真念了一段玄冥宗吐纳诀；你照着练了半夜，气息稳了不少。', fx: { insight: 1, atk: 3 }, costs: ['欠下口头承诺'], months: 1, factTypes: ['content:approach:trade'] },
          { label: '把识海的事压下，先替小竹把药炉看住', hint: '暂不深探', approach: 'exit', outcome: '你睁开眼，把药炉的火拨小；老魔在识海里冷笑一声，没再出声。', fx: {}, costs: [], months: 0 },
          { label: '顺着裂痕摸进老魔记忆深处', hint: '窥探旧忆', approach: 'craft', outcome: '你悄悄顺着裂痕潜入老魔记忆，看见一座悬在天外的棋局，棋盘上摆满诸天宗门的名字。', fx: { insight: 4, heart: 1 }, costs: ['神魂耗损'], months: 1, hidden: true }
        ]
      },
      {
        title: '月圆前夜', kind: 'conflict', tags: ['主线', '月圆', '布置'],
        text: '离月圆还有三日，老魔在识海里一日比一日精神，催你白日多晒太阳，夜里早些安歇。\n\n小竹端来的药里多了一味安神草，她说你这两天脸色白得厉害。窗外月亮已经圆了大半，夜里能听见更夫敲梆子的声音。\n\n老魔又开口了，说月圆那夜阴气最盛，让你把气血养足，到时候少受些罪。',
        speaker: '玄冥子', say: '月圆那夜阴气最盛，你把气血养足，老夫夺舍时也能少受些罪。',
        who: '玄冥子要在月圆夜夺舍，催你把气血养到最足；小竹想让你把药喝稳，别在月圆前倒下。',
        whyNow: '月圆只剩三日，老魔的神魂一天比一天凝实；错过这次，他还要再等一个月。',
        whyYou: '老魔只能借你的身子说话，他的布置全绕不开你；小竹也把安神药交到你手里。',
        nextStep: '月圆前夜，老魔会先试探你的神魂门户；若你毫无防备，他会直接在主位落爪。',
        time: '月圆前三日傍晚', spot: 'home',
        evidence: ['窗外圆了大半的月亮', '药碗里多出的一味安神草', '识海里越来越清晰的老魔声音'],
        refuse: '你没有布置，也没折腾自己；月圆一天天近了，老魔在识海里笑得很轻，夜里开始试着挪动你的手指。',
        roles: [
          { id: 'xuanmingzi', name: '玄冥子', role: '夺舍老魔' },
          { id: 'xiaozhu', name: '小竹', role: '药童' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'qingming' }, body: '青冥剑界月圆时万剑齐鸣，剑意能压识海；老魔挑这个日子夺舍，分明是算准了剑意最乱、人心最浮的时辰。' },
          { id: 'v_fact', when: { fact: 'content:approach:craft' }, body: '你懂些药理，知道冷水伤肺、饿腹伤气，装病拖月圆是拿命换时辰；小竹也看出你在折腾自己，把药碗往你手里又塞了塞。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你活到这把年纪，知道越是有人催你“养好身子”，越要留一手；老魔催得越急，说明他比你更怕错过月圆。' }
        ],
        choices: [
          { label: '夜里冲冷水、白日少吃饭，把自己折腾得虚弱', hint: '自损拖月', approach: 'migrate', outcome: '月圆前你病得下不了床，老魔气得在识海里直骂，却拿你这副虚弱身子没办法。', fx: { hp: -5, insight: 2 }, costs: ['气血 -5'], months: 1, factTypes: ['content:approach:migrate'] },
          { label: '假意答应让身，暗中在识海四周埋下三道神念暗扣', hint: '识海设伏', approach: 'craft', outcome: '三道暗扣藏进识海褶皱里，只等老魔夺舍时一头撞进来；他还在催你喝药，丝毫没察觉。', fx: { insight: 2, hp: -2 }, costs: ['气血 -2'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把老魔的话当耳旁风，照常喝药歇息', hint: '不布不避', approach: 'exit', outcome: '你没有布置，也没折腾自己；月圆一天天近了，老魔在识海里笑得很轻。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '月圆夺舍', kind: 'commission', tags: ['主线', '月圆', '夺舍'],
        text: '十五夜，月光从窗缝照进来，在地上铺了一道白。识海忽然翻起黑浪，老魔的神魂在你识海中央凝成一只黑爪。\n\n「等了百年，总算等到一具能扛住月圆的身子。」他的声音不再苍老，反而带着压不住的急，「交出来吧。」\n\n药炉边的油灯晃了一下，门外传来小竹轻轻走动的声音。',
        speaker: '玄冥子', say: '等了百年，总算等到一具能扛住月圆的身子。交出来吧。',
        who: '玄冥子要在月圆夜夺舍主位；小竹守在门外，只当你是旧病复发。',
        whyNow: '月圆当空，阴气最盛，老魔神魂凝到最实；再等半个时辰，月过中天，他的力气就要散了。',
        whyYou: '这具身子是你的，识海主位只认你；老魔再凶，也得先压过你的神魂才能落爪。',
        nextStep: '若你压不住，老魔会先占了你的嘴和手；天亮前，他会用你的脸去给小竹开门。',
        time: '月圆午夜', spot: 'home',
        evidence: ['窗缝里照进来的白月光', '识海中央凝成黑爪的老魔神魂', '门外小竹轻轻走动的脚步声'],
        refuse: '你没有守住主位，黑爪按住了你的神魂核心；门外小竹敲了两下门，屋里却传出一声她从未听过的笑。',
        roles: [
          { id: 'xuanmingzi', name: '玄冥子', role: '夺舍老魔' },
          { id: 'xiaozhu', name: '小竹', role: '药童' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '诡秘' }, body: '诡秘界的月圆带着潮气，老魔的黑爪比平日更凝实，连窗外的狗都不叫了；屋里只有药炉里炭火轻轻爆了一声。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你曾在识海里和那道裂痕打过照面，知道老魔神魂不完整，硬拼不如引他撞空；可此刻黑爪压下来，容不得你多想。' },
          { id: 'v_fact', when: { fact: 'content:approach:craft' }, body: '你早早在识海四周埋了暗扣，老魔的黑爪刚探进来就碰到一根细线；他顿了一下，似乎察觉到了什么。' }
        ],
        choices: [
          { label: '佯装不敌后退，引老魔撞进识海暗扣', hint: '诱敌入扣', approach: 'craft', outcome: '你故意退开半步，老魔大喜扑来，一头撞进三道暗扣；暗扣收紧，把他的神魂钉在半空，黑爪寸寸崩散。', fx: { insight: 3, atk: 4, heart: 1 }, costs: ['识海震荡'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '不退反进，以神念直刺他胸口那道裂痕', hint: '硬刺裂痕', approach: 'strength', outcome: '你不退反进，神念直刺老魔胸口裂痕；他惨叫着缩回识海深处，你也吐出一口血。', fx: { hp: -6, insight: 2, atk: 3 }, costs: ['气血 -6'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '收拢神念退到识海最深处，只守灵台不反击', hint: '退守灵台', approach: 'exit', outcome: '你把神念缩成一团守住灵台，任黑爪在外头抓挠；月一点点偏西，老魔的力气也跟着散了。', fx: {}, costs: [], months: 0 },
          { label: '放开半边识海，想把老魔引进来再合围', hint: '放海诱敌', approach: 'evidence', outcome: '你松开半边识海，老魔大喜扑入，却顺着缺口钻进了主位；你拼着最后力气锁住残角，眼睁睁看着自己的手抬起来朝门外伸去。', fx: { hp: -8, heart: 2 }, costs: ['气血 -8', '识海失守'], months: 1, fail: true, factTypes: ['content:approach:evidence'] }
        ]
      },
      {
        title: '钉魂问旧', kind: 'consequence', tags: ['主线', '识海', '老魔记忆'],
        text: '识海里，老魔的神魂被神念钉在半空，胸口裂痕一明一暗。他挣了几下没挣开，终于露出惧色。\n\n「别动手。」他喘着气，「当年我也是被人按进这枚印记里，逼着去找躯壳的。你不想知道是谁动的手？」\n\n小竹在门外敲了两下，问你要不要添热水。识海里的黑浪慢慢退下去，露出老魔记忆边缘的一角旧棋盘。',
        speaker: '玄冥子', say: '别动手。当年我也是被人按进这枚印记里，逼着去找躯壳的。',
        who: '玄冥子想用秘密换一条命；你识海里的裂痕连着一段旧记忆，也连着玄冥宗百年前的旧事。',
        whyNow: '老魔被暗扣钉住，神魂撑不了多久；他若不赶紧说出幕后之人，等神魂散了就再没筹码。',
        whyYou: '暗扣是你布的，神念是你的；老魔的命此刻捏在你手里，他只能对你开口。',
        nextStep: '老魔会把百年前的事一段段讲出来；若你不听，他会把那段记忆死死封住。',
        time: '月圆过后的清晨', spot: 'home',
        evidence: ['被神念钉在半空的老魔神魂', '老魔记忆边缘的旧棋盘纹路', '小竹放在门边的热水壶'],
        refuse: '你没有听完，老魔把那段记忆缩回裂痕深处；此后识海里只剩沉默，偶尔才有一声冷笑。',
        roles: [
          { id: 'xuanmingzi', name: '玄冥子', role: '夺舍老魔' },
          { id: 'xiaozhu', name: '小竹', role: '药童' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'xingxu' }, body: '星墟残界的人认得“炉胚”这个词，老魔说的天外来客，八成是从星墟坠下来的；他记忆里那只手背上，还沾着一点星尘。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你窥过他记忆的一角，那座天外棋局的棋盘纹路，与玄冥宗旧祭坛一模一样；老魔见你问得准，脸色更难看了。' }
        ],
        choices: [
          { label: '收起神念，听他把百年前的事讲完', hint: '听其旧事', approach: 'favor', outcome: '老魔说自己是玄冥宗守碑人，被一位天外来客按进神魂印记，逼他寻找合适躯壳；说到最后，声音低了下去。', fx: { insight: 3, heart: 1 }, costs: ['给他留了一口气'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '不管他说什么，直接搜他的记忆找幕后之人', hint: '强行搜魂', approach: 'evidence', outcome: '你在他的记忆里看见一只从云端伸下的手，掌心刻着一枚天枢印记；老魔疼得神魂发颤，却不敢再瞒。', fx: { insight: 4, heart: 1 }, costs: ['神魂疲惫'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '不再听他辩解，转身退出识海', hint: '不闻旧事', approach: 'exit', outcome: '你睁开眼，老魔的声音被隔在识海深处；屋里只剩小竹摇扇子的轻响。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '荒山祭坛', kind: 'rumor', tags: ['主线', '祭坛', '天枢'],
        text: '玄冥宗旧址在半山腰，野草没过石阶，祭坛上的纹路却新得发亮，像前不久有人来描过。\n\n坛面刻着与老魔神魂印记相同的纹路，边角还压着几枚干涸的灯盏。小竹蹲下去擦开苔藓，看见坛侧一行极小的字：第九具炉胚。\n\n「前面还有八具？」她抬头看你，手里还攥着擦苔的帕子。',
        speaker: '小竹', say: '这字是谁刻的？第九具……前面还有八具？',
        who: '玄冥子想让你找到祭坛，断掉天枢留在他神魂里的线；小竹只想弄清这祭坛到底害过多少人。',
        whyNow: '祭坛上的纹路还新，说明天枢的人最近来过；再不处置，下一个被按进印记的炉胚很快会出现。',
        whyYou: '你从老魔记忆里认得天枢印记，又带着他这枚活印记；祭坛只对认得纹路的人显出字迹。',
        nextStep: '若你离开，天枢的人会回来续上祭坛的阵纹；老魔神魂里的线也会重新收紧。',
        time: '月圆后第三日黄昏', spot: 'temple',
        evidence: ['祭坛上新描的纹路', '坛侧“第九具炉胚”的小字', '几枚干涸的灯盏'],
        refuse: '你带着小竹下山后，祭坛上的纹路在夜里自己亮了一遍；老魔在识海里闷哼一声，像被人隔着很远拽了一下。',
        roles: [
          { id: 'xiaozhu', name: '小竹', role: '药童' },
          { id: 'xuanmingzi', name: '玄冥子', role: '夺舍老魔' },
          { id: 'shoutan_daoren', name: '守坛老道', role: '旧宗守坛人' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界里，批量养夺舍炉胚是禁术，敢在旧宗祭坛上动手的，背后一定有比宗门更大的靠山；守坛老道躲在树后，连头都不敢露。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有老魔记忆里的天枢印记拓样，与祭坛上的纹路一对，连刻痕深浅都一样；小竹看了一眼，手里的帕子掉在了地上。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你走过不少旧宗遗址，知道祭坛上最怕的不是旧，是新描的纹；这地方有人定期维护，说明背后的人还没收手。' }
        ],
        choices: [
          { label: '以神念震碎祭坛，断掉天枢印记的线', hint: '震碎祭坛', approach: 'strength', outcome: '祭坛碎成几块，天枢印记闪了一下便灭了；老魔在识海里长出一口气，说那根线终于断了。', fx: { insight: 2, heart: 1 }, costs: ['气血 -3'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把祭坛上的纹路拓在布上，带回城里查来路', hint: '拓纹留证', approach: 'evidence', outcome: '拓片上的纹路与老魔神魂印记分毫不差，连小竹都看得发冷；你决定顺着纹路去查天枢的落脚处。', fx: { insight: 3 }, costs: ['拓布被血浸透'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把祭坛留在原地，拉着小竹下山', hint: '不碰祭坛', approach: 'exit', outcome: '你们没碰祭坛，走下石阶时，坛上的纹路在暮色里亮了一下又暗下去。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '残灯问主', kind: 'consequence', tags: ['主线', '抉择', '识海'],
        text: '祭坛的碎石还散在坡上，风从山口灌下来。小竹抱着药箱站在远处没过来，只低头踢着脚边的石子。\n\n识海里的老魔只剩一盏残灯似的神魂，声音轻得几乎听不见：「小子，你打算怎么处置我？」\n\n远处山道上，几个穿灰袍的人正朝祭坛方向张望，像是在等这边出结果。',
        speaker: '小竹', say: '风大了，你站了这么久，先回去喝口热的吧。',
        who: '玄冥子只剩一缕残魂，想赌你心软或贪他修为；小竹等着你一起下山，灰袍人则在远处观望。',
        whyNow: '祭坛已毁，老魔神魂撑不过今夜；灰袍人远远看着，是想确认炉胚有没有脱手。',
        whyYou: '老魔的神魂在你识海里，炼、放、封都只在你一念之间；小竹也只肯听你一句话。',
        nextStep: '若你不处置，老魔的残魂会慢慢散在识海里；灰袍人会把消息带回天枢，换一笔赏钱。',
        time: '祭坛碎裂后的傍晚', spot: 'temple',
        evidence: ['坡上散落的祭坛碎石', '识海里微弱如残灯的老魔神魂', '山道上朝这边张望的灰袍人'],
        refuse: '你没有动老魔，也没理会灰袍人；下山的路上，老魔的残魂在识海里一点点暗下去，最后只剩一声叹息。',
        roles: [
          { id: 'xuanmingzi', name: '玄冥子', role: '夺舍老魔' },
          { id: 'xiaozhu', name: '小竹', role: '药童' },
          { id: 'huipao_ren', name: '灰袍人', role: '天枢眼线' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'xingxu' }, body: '星墟残界的灰袍人腰间挂着观星者的旧牌，他们看你的眼神不像看敌人，更像在估一件货；老魔在识海里低声说，这些人他认得。' },
          { id: 'v_fact', when: { fact: 'content:approach:favor' }, body: '你听老魔讲过百年前的事，知道他也是被逼的；他此刻只剩残灯似的神魂，望着你时，眼里没有先前的凶气。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你见过太多夺舍害人的旧事，知道留一缕残魂在手边最危险；可老魔的记忆里还有天枢的线索，杀与留都得算清楚。' }
        ],
        choices: [
          { label: '以神念彻底炼化老魔，取其记忆与修为', hint: '炼化老魔', approach: 'strength', outcome: '你以神念炼化老魔，玄冥宗百年记忆尽归你手；他最后叫了一声，声音便散在识海里。', fx: { atk: 8, insight: 3, heart: 1 }, costs: ['识海留下老魔残念'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '撕开祭坛旧阵，把老魔残魂送进轮回', hint: '放魂入轮', approach: 'favor', outcome: '你以神念撕开祭坛旧阵，把老魔残魂送进轮回；他临走前笑了一声，说小子你比老夫当年心软。', fx: { good: 10, heart: -1, insight: 2 }, costs: ['放弃百年修为'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把老魔的神魂封在识海角落，不炼化也不放走', hint: '封魂一角', approach: 'exit', outcome: '你以神念在识海角落画了一圈封纹，老魔在里面安静下来；你转身走向小竹，没再回头。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_wan_jie_huang_hun', title: '万界黄昏', text: '你炼化了老魔，也接过了他记忆里那条没走完的路。顺着天枢祭坛一路查到诸天尽头，那里没有端坐的仙人，只有一扇正在缓缓合拢的旧门，门缝里漏出万界沉入黄昏的余晖。' },
      { endingId: 'end_da_dao_gui_yi', title: '魂归大道', text: '你放走了老魔最后一缕残魂，也拆了祭坛旧阵。此后识海清明如镜，杂念过而不留，你终于走出一条不必借别人躯壳、也不许别人借你躯壳的道。' },
      { endingId: 'end_mu_hou_zhi_qi', title: '识海执棋', text: '你既没炼化老魔，也没放他走，只把那段记忆留在识海一角。往后的夜里，你偶尔借他旧世的眼去看天枢留下的棋局，也让他看看你这一世怎么落子。' }
    ],
    failEnding: { endingId: 'end_wan_gu_gu_xing', title: '魂灯易主', text: '月圆那夜，老魔的黑爪按住了你的神魂主位，识海一寸寸暗下去。你拼着最后一点清明缩进残角，听见自己的声音隔着水面朝小竹说了一句“药凉了”，而小竹真的端着药碗走了过来。' }
  },
  {
    id: 'saga_xian_mo', name: '仙魔大战', style: '热血', prefix: 'xm',
    summary: '仙盟与魔庭在落星原对峙三年，两边都在征兵，两边都在死人。你从新兵营走到阵前，却发现粮道与粮仓同夜起火，所谓正邪大战背后，另有一只手在往炉里添柴。',
    cast: [{ name: '云阙', role: '仙盟盟主' }, { name: '血罗', role: '魔庭统帅' }],
    tags: ['主线', '落星原', '仙魔', '阵盘'],
    stages: [
      {
        title: '临河镇征兵', kind: 'origin', tags: ['主线', '征兵', '临河镇'],
        text: '仙盟与魔庭在落星原对峙三年，两边都在征兵。临河镇分到两个名额，镇正把征兵令拍在桌上，墨迹还没干。\n\n「仙盟那边管饭，魔庭那边不问出身。」他指了指两枚不同颜色的木牌，「你挑一个，今儿就得走。」\n\n镇口已经停了两辆接兵的车，一辆插着仙盟白旗，一辆插着魔庭黑旗。车上的人都不说话，只朝这边看。',
        speaker: '镇正', say: '仙盟管饭，魔庭不问出身。你挑一个，今儿就得走。',
        who: '镇正要凑齐临河镇的两个征兵名额，好向两边交差；仙盟与魔庭的接兵人各自等着把人带走。',
        whyNow: '落星原前线昨夜又打了一场，两边都在补兵；镇正手里的征兵令压了三天，今日必须送出去。',
        whyYou: '征兵名册上写着你的名字；镇正把两枚木牌推到你面前，只等你伸手。',
        nextStep: '若你不选，镇正会按旧例替你画押，把你分去仙盟；两辆接兵车入夜前就会离镇。',
        time: '征兵令下达当日上午', spot: 'city',
        evidence: ['桌上两枚不同颜色的征兵木牌', '镇口两辆接兵车上的白旗与黑旗', '名册上未干的名字与手印'],
        refuse: '你趁乱躲进山里后，镇正把你的名字报成逃籍；三日后仙盟的告示贴到镇口，凡见你者都可扭送军营。',
        roles: [
          { id: 'zhenzheng', name: '镇正', role: '临河镇镇正' },
          { id: 'xianmeng_jiebing', name: '仙盟接兵人', role: '仙盟接兵人' },
          { id: 'mo_jiebing', name: '魔庭接兵人', role: '魔庭接兵人' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界打仗，凡人先填阵线，仙门弟子在后头压阵，这是落星原三年没变的规矩；镇正桌上那两枚木牌，就是凡人的卖身契。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你见过前几批被征走的人，回来的没几个，镇正桌上的名册却一年比一年厚；这一回轮到你，他连头都没抬。' }
        ],
        choices: [
          { label: '在仙盟那栏按了手印，领下安家粮', hint: '投仙盟', approach: 'favor', outcome: '你走进仙盟新兵营，领到一柄制式铁剑；营里老兵说，活过三场冲锋才算真的兵。', fx: { atk: 2, stones: 10 }, costs: ['签下三年兵契'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '撕了征兵令，连夜翻山去投魔庭', hint: '投魔庭', approach: 'strength', outcome: '魔庭大营不问出身，只问你敢不敢杀人；你在血旗前领了一柄弯刀，当晚就被编进先锋队。', fx: { atk: 4, heart: 1 }, costs: ['背上逃籍的名声'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把征兵令折好压在镇正桌上，连夜躲进深山', hint: '避战入山', approach: 'exit', outcome: '你躲进深山老林，山外战火却一天天逼近；粮价涨了三倍，连野果都被逃难的人摘光了。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '落星原冲锋', kind: 'clue', tags: ['主线', '冲锋', '落星原'],
        text: '号角响过三遍，落星原的雾被法术掀开。你握着制式铁剑站在第二排，前面的人已经开始往前冲。\n\n仙盟法剑与魔庭血刃撞在一起，天边被法术映得忽明忽暗。左边的新兵刚迈出两步就倒了下去，右边的人还在往前挤。\n\n对面阵中一面血旗被风吹得猎猎响，旗下一名魔庭将领正抬手下令。',
        speaker: '云阙', say: '阵线往后退一步，后头就是粮道。谁都不许退。',
        who: '云阙要守住仙盟阵线，不让魔庭先锋压过来；魔庭先锋要撕开缺口，直扑后阵粮道。',
        whyNow: '这是落星原入秋后第一场正面冲锋，两边都想抢在入冬前打出个结果。',
        whyYou: '你被编在第二排，离阵线只隔三个人；号角一响，退和进都容不得你多想。',
        nextStep: '若阵线被冲散，魔庭先锋会顺着缺口烧粮道；你所在的小队也会被冲得七零八落。',
        time: '入秋第一场冲锋', spot: 'battlefield',
        evidence: ['对面阵中猎猎作响的血旗', '身边新兵掉落的制式铁剑', '天边被法术映得忽明忽暗的云'],
        refuse: '你退到后阵后，阵线还是被压回来半里；当晚清点人数，你所在的小队只剩三个人。',
        roles: [
          { id: 'yunque', name: '云阙', role: '仙盟盟主' },
          { id: 'xueluo', name: '血罗', role: '魔庭统帅' },
          { id: 'tongxiang_xinbing', name: '阿石', role: '同乡新兵' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'honghuang' }, body: '洪荒凶界的战场不讲究阵型，谁的骨头硬谁站得住；落星原的军阵在这儿反成了累赘，前排的新兵一冲就散。' },
          { id: 'v_fact', when: { fact: 'content:approach:favor' }, body: '你在仙盟营里分过口粮给同乡，此刻阿石一直跟在你半步之内；你喊他往左，他没有犹豫。' }
        ],
        choices: [
          { label: '咬紧牙关守在阵线最前面，把冲上来的血刃顶回去', hint: '死守阵线', approach: 'strength', outcome: '你死守阵线，铁剑砍卷了刃也不退；战后清点人数，你所在的小队只剩三个人。', fx: { hp: -5, atk: 4, heart: 1 }, costs: ['气血 -5'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '趁烟尘乱，把压在旗杆下的敌兵拖出来放走', hint: '乱中留人', approach: 'favor', outcome: '那魔庭少年愣愣看你一眼，捂着伤口退进烟尘；临走前他朝你比了个奇怪的手势。', fx: { good: 6, hp: -2 }, costs: ['气血 -2', '私放敌兵'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '跟着溃兵往后阵退，先保住自己的命', hint: '随溃兵退', approach: 'exit', outcome: '你退到后阵，被督战队一鞭子抽了回去；那天你学会了一件事：战场上退比进更难。', fx: {}, costs: [], months: 0 },
          { label: '按新兵营学的合击阵式喊住同伴，硬顶魔庭先锋', hint: '合击破锋', approach: 'craft', outcome: '几名同伴被你喊住，勉强排成合击阵，把魔庭先锋顶了回去；远处云阙看见了这面旗号。', fx: { atk: 4, insight: 2 }, costs: ['气血 -3'], months: 1, hidden: true }
        ]
      },
      {
        title: '后坡战俘营', kind: 'conflict', tags: ['主线', '战俘营', '伤兵'],
        text: '战俘营扎在落星原后坡，木栅被血水泡得发黑。营里关着仙魔两边的伤兵，药箱见了底，粮袋也只剩薄薄一层。\n\n两边的人隔着木栅互相骂，骂着骂着又一起咳血。一个魔庭老兵靠着栅栏，手里攥着半块硬饼，半天没咬下去。\n\n辎重营的管事从坡上走过，看都没往这边看一眼。',
        speaker: '魔庭老兵', say: '我同乡在仙盟那边种田，我在魔庭这边扛刀，你说这仗打给谁看？',
        who: '战俘营里的仙魔伤兵都想活下去，却连药和粮都不够；辎重营管事只肯按名册发东西，不管营里死多少人。',
        whyNow: '入秋后伤兵一天比一天多，辎重营的药材却迟迟不拨；再拖两日，营里就要开始抬死人。',
        whyYou: '你被调来看守战俘营，手里有营门钥匙，也能在辎重营那边说上话；两边伤兵都看着你。',
        nextStep: '若没人管，辎重营会把剩下的药留给仙盟自己人；魔庭伤兵会被挪去前阵当挡箭的。',
        time: '冲锋次日后晌', spot: 'battlefield',
        evidence: ['木栅上发黑的血渍', '魔庭老兵手里攥了半天的硬饼', '辎重营名册上被划掉的药材条目'],
        refuse: '你锁上营门后，当夜营里死了三个伤兵；第二天辎重营来人把他们抬走，连名字都没记。',
        roles: [
          { id: 'mo_laobing', name: '魔庭老兵', role: '战俘营老兵' },
          { id: 'xianmeng_shangbing', name: '仙盟伤兵', role: '仙盟伤兵' },
          { id: 'zizhong_guanshi', name: '辎重营管事', role: '辎重营管事' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的伤兵营按宗门分帐，仙盟和魔庭的人从不睡同一排；你偏偏把他们分在一处，两边骂了半宿，反倒有人先递了口水。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你见过两边的军粮，仙盟的是灵米，魔庭的是杂粮，种粮的人却都在给上头卖命；魔庭老兵那句话，你在镇正桌上也听过差不多的。' }
        ],
        choices: [
          { label: '把自己的口粮掰开，隔着木栅分给两边伤兵', hint: '分粮稳营', approach: 'favor', outcome: '两边伤兵都愣了一下，那天夜里骂声小了很多，有人把自己的草席往中间挪了挪。', fx: { good: 8, hp: -2 }, costs: ['口粮减半'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '跑去辎重营求药被赶出来，干脆拿军饷换伤药', hint: '以饷换药', approach: 'trade', outcome: '管事把你推出帐外，你转身把军饷全换成了伤药，分给两边伤兵，药箱总算不再见底。', fx: { stones: -15, good: 6 }, costs: ['灵石 -15'], months: 1, factTypes: ['content:approach:trade'] },
          { label: '把营门锁好，坐在栅栏外装没听见', hint: '不揽营中事', approach: 'exit', outcome: '营里骂声与咳声一直响到后半夜，你把耳朵捂住，望着落星原方向的黑云。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '粮道夜火', kind: 'commission', tags: ['主线', '粮道', '夜火'],
        text: '落星原北面的粮道烧了一整夜，火油味顺着风飘进两军大营。天亮时，仙盟说是魔庭奸细放的火，魔庭说是仙盟栽赃，两边都在连夜点兵。\n\n云阙在帐前下令，谁再提查证军法处置；血罗那边也传来消息，说魔庭的粮仓同夜起了火。\n\n一个仙盟辎重兵蹲在灰烬里，从车辙旁捡起半截没烧完的黑布条，悄悄攥进了手心。',
        speaker: '云阙', say: '粮道被烧，必是魔庭奸细。谁再提查证，军法处置。',
        who: '云阙要借粮道被烧坐实魔庭奸细的罪名；血罗也在查自家粮仓的火，两边都不肯先低头。',
        whyNow: '粮道一断，仙盟大军撑不过半月；云阙要在军心散掉前把罪名扣死，魔庭也想抢在断粮前动手。',
        whyYou: '你昨夜在粮道附近巡过岗，看见过不该出现在那里的车辙；辎重兵也只肯把黑布条给你看。',
        nextStep: '若没人追查，两军会在三日内再打一场；粮道与粮仓的火，就永远记在对方头上。',
        time: '粮道起火次日清晨', spot: 'road',
        evidence: ['粮道灰烬里半截没烧完的黑布条', '车辙旁不属于两军的车钉印', '辎重兵攥紧的手心'],
        refuse: '你没有声张，当夜两军各自点兵；三日后落星原又打了一场，粮道的事再没人提。',
        roles: [
          { id: 'yunque', name: '云阙', role: '仙盟盟主' },
          { id: 'xueluo', name: '血罗', role: '魔庭统帅' },
          { id: 'zizhong_bing', name: '辎重兵', role: '仙盟辎重兵' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'qingming' }, body: '青冥剑界夜里常有人御剑巡粮道，黑衣人能一夜烧掉两边粮仓，说明他们熟悉剑光换班的空隙；你昨夜巡岗时，确实看见剑光灭了一瞬。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你在战俘营听魔庭老兵说过，魔庭粮草只够半月，血罗其实也不想打；这场火更像是有人嫌火烧得不够旺。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你从辎重兵手里看过那半截黑布条，布纹与两军军服都不一样，却和你在战俘营见过的黑衣料子对得上。' }
        ],
        choices: [
          { label: '把两边粮仓同夜起火的事写成告示，当众捅出去', hint: '当众揭疑', approach: 'evidence', outcome: '你当众说两边粮仓同夜起火，定有第三只手；云阙脸色沉下来，血罗的使者在帐外听见了。', fx: { insight: 3, good: 6 }, costs: ['被仙盟记作动摇军心'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '带小队沿车辙追到落星原外山谷，查黑衣人的营地', hint: '循迹追查', approach: 'strength', outcome: '你们追到山谷，看见黑衣人营地里堆着仙魔两边的军服，连旗号都备了两套。', fx: { atk: 4, insight: 2, hp: -2 }, costs: ['气血 -2'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把粮道的事压在心底，回营收拾行囊准备脱身', hint: '不沾粮道案', approach: 'exit', outcome: '你回营把行囊打好，没等天亮，落星原方向已经燃起冲天大火。', fx: {}, costs: [], months: 0 },
          { label: '拉上同乡趁夜逃出军营，想赶在开战前回镇', hint: '连夜逃营', approach: 'migrate', outcome: '你们刚翻过第一道山梁，就被仙魔两边的游哨同时截住，当成奸细关了三天；逃回镇子时，战火已经烧到了镇口。', fx: { hp: -4, heart: 1 }, costs: ['被两边通缉', '落星原战事烧到镇口'], months: 1, fail: true, factTypes: ['content:approach:migrate'] }
        ]
      },
      {
        title: '阵前旧鼓', kind: 'consequence', tags: ['主线', '阵前', '统帅'],
        text: '两军退到三里地外，阵前只留下一面旧鼓。云阙与血罗各带两名亲卫站在鼓两侧，中间隔着被踩烂的草皮。\n\n你被督战官推到鼓前传话，抬头时看见两位统帅眼里都带着掩不住的疲惫。云阙的袖口沾着药味，血罗的护腕裂了一道口。\n\n风把鼓面上的灰吹起来，谁也没有先开口。',
        speaker: '血罗', say: '打了三年，死的人够填满一条河了。你们仙盟到底想要什么？',
        who: '云阙与血罗都想在下一场大战前摸清对方的底；两边的兵已经拖不起，统帅却谁也不敢先退。',
        whyNow: '粮道被烧后，两军粮草都撑不了太久；再打一场，谁先断粮谁先垮。',
        whyYou: '你昨夜在粮道附近巡过岗，督战官把你推出来传话；两位统帅都看见了你，也看见你手里攥着的东西。',
        nextStep: '若没人把话挑明，两位统帅会各自回营下令强攻；落星原上的死人还会再多一层。',
        time: '两军对峙第三日正午', spot: 'battlefield',
        evidence: ['鼓面上被风吹起的灰', '云阙袖口沾着的药味', '血罗护腕上裂开的口子'],
        refuse: '你退回后阵后，鼓声在身后响了一下又停了；当夜两军各自拔营，战事又拖了下去。',
        roles: [
          { id: 'yunque', name: '云阙', role: '仙盟盟主' },
          { id: 'xueluo', name: '血罗', role: '魔庭统帅' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '诡秘' }, body: '诡秘界的三里地阵前飘着薄雾，雾里站着的两位统帅，影子都比平日短了一截；你听见雾中还有极轻的翻页声。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你在战俘营见过两边伤兵的血，知道再打下去，先死的永远是扛刀种田的人；云阙和血罗显然也明白，只是没人肯先开口。' }
        ],
        choices: [
          { label: '把两边粮仓同夜起火、黑衣营地的事当面说给两位统帅', hint: '当面说破', approach: 'evidence', outcome: '云阙与血罗同时沉默；血罗先骂了一句，云阙把佩剑按回鞘里，问你手里还有没有别的证据。', fx: { insight: 4, good: 10 }, costs: ['把两边都得罪了一遍'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '替两边伤兵向两位统帅请一条停战收尸的约定', hint: '请停战收尸', approach: 'favor', outcome: '你请求停战半日收殓阵亡者；云阙与血罗对望一眼，竟同时点了头，各自退后三里。', fx: { good: 12, heart: -1 }, costs: ['欠下两边各一个人情'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把传话的差事交回给督战官，转身退回后阵', hint: '不接传话', approach: 'exit', outcome: '你退回后阵，鼓声在你身后响了一下，又停了；两军阵前重新安静下来。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '山谷阵盘', kind: 'rumor', tags: ['主线', '阵盘', '黑衣人'],
        text: '落星原外的山谷里藏着黑衣人的营地，帐中摆着一座巨大阵盘，盘面随着天穹微光缓缓转动。\n\n阵盘上浮着两军死者的血气，一缕一缕往天上抽。盘旁立着一块石碑，刻着两行字：天枢收网，第九炉。\n\n帐外堆着两套军服，一套仙盟，一套魔庭，针脚却一模一样。',
        speaker: '血罗', say: '老子砍了半辈子人，头一回知道血气还能这么收。',
        who: '黑衣人替天枢看守阵盘，把两军死者的血气抽向天穹；云阙与血罗想弄清这阵盘到底是谁的手笔。',
        whyNow: '阵盘上的血气已经积了三年，收网就在这几日；黑衣人正在往盘心添最后几枚玉牌。',
        whyYou: '你顺着车辙追到山谷，又认得两军军服的差别；云阙与血罗都肯听你把话说完。',
        nextStep: '若没人打断，阵盘会把落星原上下一场大战的血气一起收走；天枢的人也会顺势收网。',
        time: '两军停战当日深夜', spot: 'wild',
        evidence: ['阵盘上缓缓流转的血气', '石碑上“天枢收网，第九炉”的字样', '帐外针脚相同的两套军服'],
        refuse: '你退出山谷后，阵盘在夜里转满了一圈；第二日两军阵前同时响起闷雷，死了的人比前几次加起来还多。',
        roles: [
          { id: 'yunque', name: '云阙', role: '仙盟盟主' },
          { id: 'xueluo', name: '血罗', role: '魔庭统帅' },
          { id: 'heiyi_toumu', name: '黑衣头目', role: '黑衣人首领' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'xingxu' }, body: '星墟残界的人认得这种阵盘，它抽的不是灵气，是活人的血气，在星墟叫“收网盘”；盘心坐着的黑衣人，腰牌上刻着天枢纹样。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你拓过阵盘纹路，知道主纹连着天穹深处一枚天枢印记；砸盘只能断一时，顺着主纹往上摸才能找到收网的人。' },
          { id: 'v_state', when: { ageMin: 300 }, body: '你见过不少借正邪之争发财的门道，眼前这座阵盘不过是做得最大的一桩；碑上“第九炉”三个字，说明前头还有八座。' }
        ],
        choices: [
          { label: '举剑劈向阵盘，把收网纹路砍断', hint: '举剑断盘', approach: 'strength', outcome: '阵盘裂开一道缝，血气倒灌回落星原；两军阵前同时听见一声巨响，帐外黑衣人四散奔逃。', fx: { hp: -6, atk: 6, insight: 1 }, costs: ['气血 -6'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把阵盘上的收网纹路拓下来，连夜送回两军大营', hint: '拓纹示众', approach: 'evidence', outcome: '云阙与血罗看完拓纹，同时下令收兵；两军各自退后二十里，帐中第一次摆上了同一张桌子。', fx: { good: 10, insight: 3 }, costs: ['拓片分作两份，谁都不肯先交底'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把阵盘的位置记在心里，悄悄退出山谷', hint: '不惊动黑衣人', approach: 'exit', outcome: '你退回落星原，身后阵盘还在转，血气顺着夜风往天上去；你攥紧了袖中的拓片。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '焦土休战书', kind: 'consequence', tags: ['主线', '休战', '落星原'],
        text: '落星原上的火终于灭了。云阙与血罗隔着焦土签下休战书，文书压在断碑上，各按了一枚手印。\n\n两边的兵放下兵器，有人哭，有人笑，更多人只是坐在烧黑的草坡上发呆。血罗把弯刀插进土里，刀柄还在轻轻晃。\n\n「休战书签了。」他抬头看你，「可天上那只手还在，你打算怎么办？」',
        speaker: '血罗', say: '休战书签了。可天上那只手还在，你打算怎么办？',
        who: '云阙与血罗想守住这份刚签下的休战书，让两边的兵活着回去；天枢那只手还在天上，等着下一炉。',
        whyNow: '休战书墨迹未干，两军都怕对方先反悔；天枢若再挑事，落星原这场仗随时会重新烧起来。',
        whyYou: '阵盘是你发现的，拓纹也是你送回来的；两军统帅都认你这份人情，也都等你先开口。',
        nextStep: '若没人去管天上那只手，休战书撑不过一个冬天；下一炉开火，落星原还要再死一遍人。',
        time: '休战书签下当夜', spot: 'battlefield',
        evidence: ['断碑上按了两枚手印的休战书', '血罗插在土里的弯刀', '焦土缝隙里刚冒头的一点草芽'],
        refuse: '你转身离开后，休战书被收进仙盟大营；落星原上的草没长出来，两军各自退回旧营，谁也没再提阵盘。',
        roles: [
          { id: 'yunque', name: '云阙', role: '仙盟盟主' },
          { id: 'xueluo', name: '血罗', role: '魔庭统帅' },
          { id: 'heiyi_toumu', name: '黑衣头目', role: '黑衣人首领' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的两军休战，最怕没有见证；落星原上只剩焦土，云阙与血罗各留了一半亲卫，算是给这份休战书做个活见证。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你怀里还留着阵盘拓纹，云阙与血罗都看过；此刻他们看你，不像看一个小卒，倒像等你说出下一步该往哪走。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你从临河镇征兵令一路走到这里，见过两边的人怎么死；休战书上的两枚手印，比任何军令都重。' }
        ],
        choices: [
          { label: '留在两军交界处，守着休战书立起界碑', hint: '守约立碑', approach: 'favor', outcome: '你在交界处立起界碑，后来落星原长出了草，两边的孩子在同一片草坡上放风筝。', fx: { good: 12, atk: 4, lifespan: 8 }, costs: ['留在焦土上耗去数年'], months: 2, factTypes: ['content:approach:favor'] },
          { label: '收拢两军残部，顺着阵盘纹路反攻天枢', hint: '反攻天枢', approach: 'strength', outcome: '你带着仙魔两军残部杀向天枢，那一战烧红了半边天；天枢退走，落星原从此再没长出一棵完整的树。', fx: { atk: 10, hp: -8, heart: 2 }, costs: ['气血 -8', '焦土再难生草'], months: 2, factTypes: ['content:approach:strength'] },
          { label: '脱下军甲，把休战书副本收进怀里，独自走回落星原外', hint: '卸甲离场', approach: 'exit', outcome: '你脱下军甲，沿着烧焦的古道往外走；镇正已经死了，征兵令被雨泡烂在墙上，你把它撕下来卷进灶膛。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_sheng_ti_zhen_shi', title: '休战镇世', text: '你留在落星原，守着那份按了两枚手印的休战书。界碑立起来那年春天，焦土里先冒出了草芽；又过几年，仙魔两边的孩子已经会在同一片草坡上放风筝，没人再提当年的血。' },
      { endingId: 'end_mie_shi_mo_zun', title: '焚天之战', text: '你带着仙魔两军的残部一路杀上天枢，把落星原烧成了焦土。诸天叫你灭世魔尊，却很少有人知道，你烧掉的是那座抽了三年血气的阵盘。' },
      { endingId: 'end_wan_jie_huang_hun', title: '万界余烬', text: '你最终没有留在落星原。阵盘裂开以后，抽了三年的血气倒灌回诸天，旧秩序塌了一角；黄昏里你走在离去的古道上，回头看见天穹深处那扇旧门缓缓打开，门缝里漏出万界将熄的余烬。' }
    ],
    failEnding: { endingId: 'end_ju_shi_jie_di', title: '逃兵无归', text: '逃出军营那夜，你被两边的游哨同时当成奸细，关了三天才脱身。等赶回临河镇，战火已经烧到镇口；仙盟和魔庭的通缉令并排贴在城墙上，你只好往荒山深处走，再没听过落星原的消息。' }
  },
  {
    id: 'saga_shi_zun', name: '师尊背叛', style: '悲壮', prefix: 'sz',
    summary: '雪夜里把你捡回山门的师尊，在宗门大典上废你修为、逐你出门，又亲手按在你后心抽走剑骨。你从雪地里爬起来，顺着后山养骨鼎里七个名字，一步步问回那句“为什么”。',
    cast: [{ name: '玄鹤真人', role: '授业师尊' }, { name: '阿宁', role: '小师妹' }],
    tags: ['主线', '山门', '剑骨', '背叛'],
    stages: [
      {
        title: '雪夜拾徒', kind: 'origin', tags: ['主线', '雪夜', '拜师'],
        text: '山门外的雪没到膝盖，玄鹤真人把冻僵的你从雪窝里抱起来，带回山上。炭盆烧了一夜，他替你暖手，又递来一柄小木剑。\n\n「骨头生得好，心也要定。」他摸了摸你的头顶，「从今日起，你随我练剑。」\n\n廊下有个扎双髻的小女孩探头看了你一眼，又缩了回去。山门的钟在雪里响了一声，很闷。',
        speaker: '玄鹤真人', say: '骨头生得好，心也要定。从今日起，你随我练剑。',
        who: '玄鹤真人把你捡回山门，要亲自教你剑法；廊下的小师妹阿宁好奇新来的同门，又不敢靠前。',
        whyNow: '山门三年没收新弟子，玄鹤真人偏在雪夜把你抱回来；他看你的眼神，像在看一块等了很久的料。',
        whyYou: '你冻僵在雪窝里，是他亲手抱回来的；山门里除了他，没人知道你的来历。',
        nextStep: '玄鹤真人会把你安排在他院边住下；若你不接这份恩，他也会让人把你送去外门。',
        time: '雪夜三更', spot: 'sect',
        evidence: ['炭盆边烘干的小木剑', '玄鹤真人袖口沾着的雪水', '廊下探头又缩回去的小师妹'],
        refuse: '你谢过师尊后只肯留在外门劈柴挑水；玄鹤真人没说什么，只在雪停后让人把内门的名册合上了。',
        roles: [
          { id: 'xuanhe_zhenren', name: '玄鹤真人', role: '授业师尊' },
          { id: 'aning', name: '阿宁', role: '小师妹' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界收徒先看根骨，玄鹤真人挑中你，山门里不少人背后议论这孩子的骨头生得巧；可没人敢当面问他为什么破例。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你后来才明白，雪夜里被捡回来的孩子，命是别人给的，路得自己走；玄鹤真人教你认字时，总先把你的手翻过来看掌纹。' }
        ],
        choices: [
          { label: '每日替师尊扫院煮茶，把这份恩情记在心里', hint: '尽心侍奉', approach: 'favor', outcome: '你扫了三年院子，茶温得刚好；师尊逢人便夸你孝顺，山门里的人都当你是他最看重的弟子。', fx: { good: 5, heart: 1 }, costs: ['欠下师恩'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把被捡回来的日子刻在剑柄上，苦练剑法', hint: '刻柄苦练', approach: 'craft', outcome: '剑柄被刻得坑坑洼洼，你的剑法却在山门同辈里再没输过；师尊看了，只淡淡点头。', fx: { atk: 4, insight: 1 }, costs: ['虎口裂了又合'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把暖手炉推回去，独自走回外门柴房', hint: '只做外门', approach: 'exit', outcome: '你把暖手炉放回炭盆边，转身回了柴房；雪落了一夜，你听着山门的钟声睡了过去。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '灯下木剑', kind: 'clue', tags: ['主线', '阿宁', '养骨散'],
        text: '后山练剑场的灯还亮着，阿宁蹲在石阶上削一柄断掉的木剑，削一下停一下。\n\n「你觉不觉得，师尊看你的眼神不像看徒弟，倒像在看一件东西。」她没抬头，刀刃在木头上刮出一道白痕，「我前些日子夜里看见他往后山禁地送药，药箱里装的是养骨散。」\n\n风把灯焰吹歪，石阶下滚着几片削下来的木屑。',
        speaker: '阿宁', say: '你觉不觉得，师尊看你的眼神不像看徒弟，倒像在看一件东西。',
        who: '阿宁想把夜里看见的事告诉你，又怕自己看错；玄鹤真人夜里往后山禁地送药，不想让任何人知道。',
        whyNow: '后山禁地最近加了一道锁，玄鹤真人每晚都亲自去送药；阿宁撞见过两次，心里一直不安。',
        whyYou: '阿宁是山门里唯一肯陪你练剑的人；她手里削着木剑，正犹豫要不要把话说透。',
        nextStep: '若你劝她别多想，阿宁会把话咽回去；禁地里的药鼎，也会照旧在夜里冒着热气。',
        time: '练剑场夜课后', spot: 'sect',
        evidence: ['阿宁手里削了一半的断木剑', '药箱缝隙里漏出的养骨散气味', '后山禁地新换的铁锁'],
        refuse: '你让阿宁别胡思乱想后，她低头把木剑削完，再没提过禁地的事；山门里只剩练剑声。',
        roles: [
          { id: 'aning', name: '阿宁', role: '小师妹' },
          { id: 'xuanhe_zhenren', name: '玄鹤真人', role: '授业师尊' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'wugou' }, body: '无垢佛界的养骨药要供在莲池边，山门后山那口鼎却压着符纸；阿宁说正经养骨不必夜里偷偷送，更不必换新锁。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你留意过师尊药箱上的旧印，那印不是山门的，是后山禁地的；阿宁听你一说，手里的刀停在木头上没再动。' }
        ],
        choices: [
          { label: '拿过小刀，熬夜替阿宁削一柄新木剑', hint: '削剑同门', approach: 'craft', outcome: '你在剑柄上刻了一只歪歪扭扭的鹤，阿宁笑得直不起腰，却一直把木剑带在身边。', fx: { good: 5, heart: 1 }, costs: ['熬了一夜'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把心里的疑惑告诉阿宁，问她看见了什么', hint: '问清所见', approach: 'evidence', outcome: '阿宁压低声音说，她曾看见师尊把一包养骨散倒进药鼎，鼎里泡着一截发光的骨头；说完她自己先打了个寒颤。', fx: { insight: 2, heart: 1 }, costs: ['把话说破了一半'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '劝阿宁别胡思乱想，转身回去练剑', hint: '不疑师尊', approach: 'exit', outcome: '你说师尊不是那样的人，阿宁张了张嘴，最终没再说什么；练剑场上只剩木剑碰石阶的轻响。', fx: {}, costs: [], months: 0 },
          { label: '夜里跟阿宁摸到后山禁地窗外看一眼', hint: '夜探禁地', approach: 'migrate', outcome: '你和阿宁摸到禁地窗外，看见师尊正把一包养骨散倒进药鼎；鼎里泡着一截发光的骨头，像一柄缩小的剑。', fx: { insight: 3, heart: 1 }, costs: ['气血 -2'], months: 1, hidden: true }
        ]
      },
      {
        title: '大殿废修', kind: 'conflict', tags: ['主线', '大典', '逐出山门'],
        text: '大殿里站满同门，香炉的烟直直往上飘。玄鹤真人立在阶上，当众宣布你心性浮躁，不配承他衣钵。\n\n「今日废去修为，逐出山门，谁也不许求情。」他声音平平，袖口却微微发抖。\n\n阿宁站在人群最后，脸色发白。殿门外的雪光映进来，把阶前照得一片冷白。',
        speaker: '玄鹤真人', say: '你心性浮躁，不配承我衣钵。今日废去修为，逐出山门，谁也不许求情。',
        who: '玄鹤真人要在宗门大典上当众废你修为、逐你出山门；阿宁站在人群后，想拦又不敢拦。',
        whyNow: '大典各宗都有人来观礼，玄鹤真人选在这时宣判，是要让满门和外人一起做个见证。',
        whyYou: '你是他亲传弟子，站在殿前最显眼的位置；他念出你的名字时，殿里没有一个人意外。',
        nextStep: '若你认下罪名，当夜就会被押出山门；若你辩驳，他会让人抬出早就备好的“证据”。',
        time: '宗门大典正午', spot: 'sect',
        evidence: ['阶前未化的积雪', '玄鹤真人袖口微微发抖的手', '殿侧师兄脚边备好的药箱'],
        refuse: '你低头认罪后，修为被废去一半，当夜被押出山门；阿宁追到山道口，只看见雪地上两行脚印。',
        roles: [
          { id: 'xuanhe_zhenren', name: '玄鹤真人', role: '授业师尊' },
          { id: 'aning', name: '阿宁', role: '小师妹' },
          { id: 'jiexing_shixiong', name: '执戒师兄', role: '执戒师兄' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界废修为、逐出山门是大事，殿上长老却没一个人开口问一句为什么；他们看你的眼神，像在看一件已经定好去处的旧物。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你在山门待了这些年，知道大典上的宣判从来不是临时起意，是早就算好的；玄鹤真人念到“逐出山门”四个字时，连停顿都没有。' }
        ],
        choices: [
          { label: '跪在殿前，问师尊为什么', hint: '跪问缘由', approach: 'favor', outcome: '你跪在殿前问为什么；玄鹤真人别开脸，说你偷学禁术、证据确凿。你看着那张脸，忽然觉得很陌生。', fx: { heart: 1, insight: 1 }, costs: ['当众受辱'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '当场辩驳，要他拿出所谓偷学禁术的证据', hint: '当众要证', approach: 'evidence', outcome: '他让人抬出一只药箱，箱里果然有你的名字；你认出来，那是师尊自己的药箱，箱角还刻着他的私印。', fx: { insight: 2, heart: 1 }, costs: ['被师兄按住'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '站直身子，朝殿上拱了拱手，转身走出山门', hint: '不跪自走', approach: 'exit', outcome: '你走出山门，身后传来一声冷哼；山道上的雪被风卷起来，很快盖住了你的脚印。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '三里亭雪地', kind: 'commission', tags: ['主线', '抽骨', '雪地'],
        text: '山门外三里亭的雪地被踩得乱七八糟，几名师兄堵住去路。玄鹤真人从后面慢慢走来，掌心贴在你后心。\n\n「别怪为师。」他声音很低，「你师弟生来缺一截剑骨，只有你的能补。」\n\n亭柱上挂着半截旧灯笼，风一吹就撞在木柱上。阿宁站在山道拐角，被两名师兄拦着，挣不过来。',
        speaker: '玄鹤真人', say: '别怪为师。你师弟生来缺一截剑骨，只有你的能补。',
        who: '玄鹤真人要抽走你的剑骨去补师弟；几名师兄堵住去路，阿宁被拦在山道拐角。',
        whyNow: '你被逐出山门，正好落单；玄鹤真人算准了这时候动手，山门里没人会看见。',
        whyYou: '你的剑骨长成正好，人又被堵在三里亭；玄鹤真人的掌心已经贴上了你的后心。',
        nextStep: '若你不挣，剑骨会被当场抽走；师弟的养骨鼎里，又会多一截新鲜的骨头。',
        time: '逐出山门当夜', spot: 'wild',
        evidence: ['亭柱上撞得直响的旧灯笼', '玄鹤真人掌心透出的凉意', '山道拐角被拦住的身影'],
        refuse: '你转身冲下雪坡后，师兄们追了两步就停住；玄鹤真人的声音从身后传来，说跑得了今天跑不了明天。',
        roles: [
          { id: 'xuanhe_zhenren', name: '玄鹤真人', role: '授业师尊' },
          { id: 'jiexing_shixiong', name: '执戒师兄', role: '执戒师兄' },
          { id: 'aning', name: '阿宁', role: '小师妹' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'huangquan' }, body: '黄泉界的雪地里埋不住血味，你后心的血渗进雪水，引来几只嗅味的乌鸦；玄鹤真人皱了皱眉，手上的力道却没松。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你早看见过禁地药鼎里的养骨散，此刻师尊掌心贴上来，你立刻明白他要做什么；师兄们腰间的药箱还冒着热气。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你已不是当年雪窝里那个冻僵的孩子，后心被按住的瞬间，你先摸清了四周有几个人、退路在哪；可玄鹤真人的手比你想的更稳。' }
        ],
        choices: [
          { label: '拼死挣扎，咬住师尊的手背不松口', hint: '拼死护骨', approach: 'strength', outcome: '你拼命挣扎，剑骨被强行抽出一半，疼得眼前发黑；你咬破了师尊的手背，才被一掌拍晕。', fx: { hp: -8, atk: 2, heart: 2 }, costs: ['气血 -8', '剑骨半损'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '死死记住殿柱后师弟的脸，把今日一笔笔记下', hint: '记下此账', approach: 'evidence', outcome: '你透过血雾看见师弟低着头不敢看你，也看清了师尊袖口那枚养骨鼎的印记；那张脸被你刻进了骨头里。', fx: { heart: 2, insight: 2 }, costs: ['剑骨被抽走'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '在师兄围上来之前转身往山下跑', hint: '脱身下山', approach: 'exit', outcome: '你转身冲下雪坡，师兄们追了两步就停下；玄鹤真人的声音从身后传来，你一路没敢回头。', fx: {}, costs: [], months: 0 },
          { label: '放弃抵抗，装作昏死，任他们抽走剑骨', hint: '装昏避祸', approach: 'favor', outcome: '你松开手装昏，任他们抽走剑骨；他们走后你在雪地里躺了半夜，自己爬起来时，后心空了一块，再也听不见剑鸣。', fx: { hp: -8, heart: 1 }, costs: ['剑骨尽失', '气血 -8'], months: 1, fail: true, factTypes: ['content:approach:favor'] }
        ]
      },
      {
        title: '雪窝药包', kind: 'consequence', tags: ['主线', '雪地', '阿宁'],
        text: '天快亮时，你从雪窝里撑起身，后心空得发疼。山道那头传来踩雪的脚步声，阿宁抱着一个药包跑过来，头发上全是雪。\n\n「药你拿着，别回山门。」她把药包塞进你怀里，又摸出半块干粮，「他们已经在清点你的东西了。」\n\n远处山门方向亮着灯，隐约有人声顺着风飘下来。',
        speaker: '阿宁', say: '药你拿着，别回山门。他们已经在清点你的东西了。',
        who: '阿宁想把伤药和干粮送到你手里，催你赶紧离开；山门里玄鹤真人正在清点你的旧物，怕留下把柄。',
        whyNow: '天亮后山门会派人下山搜你；阿宁趁换岗前偷跑出来，药包还带着她怀里的温度。',
        whyYou: '阿宁是山门里唯一肯追出来的人；她只认你，也只信你。',
        nextStep: '若你收下药就走，阿宁会赶在天亮前回山门；若你追问，她会把知道的全说出来。',
        time: '被逐次日拂晓', spot: 'wild',
        evidence: ['阿宁头发上未化的雪', '药包里多塞的一小包干粮', '山门方向亮着的灯'],
        refuse: '你把药包推回去后，阿宁红着眼眶跑回山道；山门方向传来钟声，她再没出来过。',
        roles: [
          { id: 'aning', name: '阿宁', role: '小师妹' },
          { id: 'xuanhe_zhenren', name: '玄鹤真人', role: '授业师尊' },
          { id: 'shoushan_shixiong', name: '守山师兄', role: '守山师兄' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '诡秘' }, body: '诡秘界的雪夜有东西顺着血腥味跟来，阿宁往雪地里撒了一把药粉，才把那点动静压下去；她脸色发白，说山门后山最近总不干净。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有师尊药箱上的旧印拓样，阿宁看了一眼就白了脸，说那是禁地养骨鼎的编号；她终于肯把师弟的来历说出来。' }
        ],
        choices: [
          { label: '接过伤药，向阿宁问清师弟到底是谁', hint: '问清师弟', approach: 'evidence', outcome: '阿宁说师弟是玄鹤真人从外头抱回来的孩子，天生剑骨残缺，这些年一直用养骨散养着，只等你的剑骨长成。', fx: { insight: 3, heart: 1 }, costs: ['阿宁暴露了行踪'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把伤药推回去，让阿宁赶紧回山门别被看见', hint: '护她回去', approach: 'favor', outcome: '阿宁红着眼眶把药塞回你怀里，转身跑了两步又回头，把半块干粮也扔了过来。', fx: { good: 6, heart: 1 }, costs: ['欠阿宁一份情'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '裹紧破衣，独自沿着雪道往山外走', hint: '独自离山', approach: 'exit', outcome: '你没有等阿宁追来，踩着积雪往山下走；身后山门的钟声响了一下，很快被风吹散。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '禁地养骨鼎', kind: 'rumor', tags: ['主线', '禁地', '养骨鼎'],
        text: '后山禁地的石屋没有窗，只有一道铁栅。你在坡下蹲了三个月，终于等到守鼎人换班。\n\n石屋里摆着一口半人高的药鼎，鼎底压着七块小木牌，每块牌上刻着一个名字。鼎里的药汤泛着微光，泡着一截发白的剑骨。\n\n墙角还堆着几件旧弟子服，领口都被剪开过，像是从什么人身上直接扒下来的。',
        speaker: '阿宁', say: '鼎底刻着名字，七个……你是第八个。',
        who: '玄鹤真人要守住养骨鼎里的秘密，等你的剑骨长成；阿宁跟到禁地外，想把鼎底的名字看清楚。',
        whyNow: '守鼎人换班的空档只有一炷香；玄鹤真人今夜下山赴宴，石屋外只留一道铁栅。',
        whyYou: '你在坡下蹲了三个月，摸清了换班时辰；阿宁认得鼎底那些名字，也认得那几件旧弟子服。',
        nextStep: '若你不进石屋，守鼎人回来会把鼎里的剑骨取走；七个名字会像从前一样，被当成失踪弟子记进山门簿子。',
        time: '后山禁地深夜', spot: 'hidden',
        evidence: ['鼎底七块刻着名字的小木牌', '墙角被剪开领口的旧弟子服', '铁栅上还带着余温的锁头'],
        refuse: '你退回坡下后，守鼎人回来重新锁了石屋；第二日山门簿子上又添了一行“下山未归”。',
        roles: [
          { id: 'aning', name: '阿宁', role: '小师妹' },
          { id: 'shouding_ren', name: '守鼎人', role: '禁地守鼎人' },
          { id: 'xuanhe_zhenren', name: '玄鹤真人', role: '授业师尊' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'taichu' }, body: '太初帝界的人把剑骨叫“帝骨”，可帝庭旧例里从没有拿活弟子骨头去补人的说法；鼎底那七块木牌，倒像七道被压下去的旧案。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你在禁地外蹲了这些日子，早摸清守鼎人每夜子时换班，也看清鼎底刻着七个名字；阿宁数名字时，手一直在抖。' },
          { id: 'v_fact', when: { fact: 'content:approach:craft' }, body: '你懂些药理，闻出鼎里的药汤不只是养骨散，还掺了镇魂草；泡在里头的剑骨不会自己长回去，只会被慢慢养熟。' }
        ],
        choices: [
          { label: '在雪地里挖七个坑，把七具骸骨一一收殓', hint: '收殓旧骨', approach: 'favor', outcome: '你在雪地里挖了七个坑，把骸骨一一埋好；每埋一个，你心里的火就冷一分，也硬一分。', fx: { good: 8, heart: 1, insight: 1 }, costs: ['耗去半月'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '砸开养骨鼎，把自己的剑骨捞出来按回后心', hint: '夺回剑骨', approach: 'strength', outcome: '你砸开鼎盖，把自己的剑骨捞出来按回后心；骨头归位那一刻疼得你几乎跪倒，却也重新听见了剑鸣。', fx: { hp: -6, atk: 6, insight: 1 }, costs: ['气血 -6'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把铁栅按回原样，悄悄退下山去', hint: '不取鼎中物', approach: 'exit', outcome: '你退回坡下，石屋里的药味顺着风飘出来；你攥了攥拳头，转身往山外走。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '雪阶问师', kind: 'consequence', tags: ['主线', '山门', '问师'],
        text: '山门大殿前的雪扫得很干净，玄鹤真人负手立在阶上。师弟躲在殿柱后，阿宁被两名师兄拦在阶下。\n\n你踩着石阶往上走，怀里揣着养骨账册，后心那块空过的地方隐隐发烫。玄鹤真人看着你，眼神比雪还冷。\n\n「你回来做什么？」他说，「山门已经没你的位置了。」',
        speaker: '玄鹤真人', say: '你回来做什么？山门已经没你的位置了。',
        who: '玄鹤真人要守住养骨鼎的秘密与师尊的名分；阿宁被拦在阶下，只盼你把这笔账问清楚。',
        whyNow: '养骨鼎已经空了，鼎底七个名字也被人看见；玄鹤真人必须在长老们开口前把你赶下山。',
        whyYou: '你带着养骨账册与失而复得的剑骨回到山门，满门弟子都认得你；师弟躲在柱后不敢出来。',
        nextStep: '若你转身离开，玄鹤真人会把养骨鼎的事推给失踪弟子；山门簿子上，你会被写成叛师之人。',
        time: '雪停后的正午', spot: 'sect',
        evidence: ['殿柱后露出半张脸的师弟', '阿宁被师兄拦住的阶下', '怀里养骨账册露出的朱印'],
        refuse: '你转身走出山门后，阿宁在雪地里追了几步；玄鹤真人当夜封了禁地，养骨鼎的事再没人提起。',
        roles: [
          { id: 'xuanhe_zhenren', name: '玄鹤真人', role: '授业师尊' },
          { id: 'aning', name: '阿宁', role: '小师妹' },
          { id: 'shidi', name: '师弟', role: '玄鹤真人亲传弟子' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界最重师徒名分，殿前问师是大事；玄鹤真人敢站在阶上等你，是算准了没人敢在众目睽睽下翻师尊的旧账。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里的养骨账册记着七个弟子的名字与私印，阿宁在阶下朝你点了点头；殿里几个长老已经伸长了脖子。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你从雪地里爬出来这些年，早不是只会跪着问为什么的弟子；玄鹤真人袖口那枚养骨鼎的印记，此刻在雪光里看得清清楚楚。' }
        ],
        choices: [
          { label: '拔剑指向玄鹤真人，把当年那一剑还回去', hint: '拔剑还师', approach: 'strength', outcome: '你拔剑指向师尊，他惨笑一声说早知有今日；那一剑落下时，你没有闭眼，殿前的雪被风吹散。', fx: { atk: 8, heart: 2 }, costs: ['与师门恩断义绝', '背上弑师之名'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把养骨账册摔在殿前石阶上，让满门弟子传阅', hint: '账册问罪', approach: 'evidence', outcome: '账册在弟子手里传了一圈，满门死寂；玄鹤真人脸色灰败，被长老们当场拿下，山门从此散了。', fx: { good: 12, insight: 3, heart: -1 }, costs: ['山门散了'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把账册放在阶前，把师尊当年给的旧剑也放下，转身离开', hint: '断恩而去', approach: 'exit', outcome: '你转身走出山门，阿宁追出来在雪地里喊了你一声；你没有回头，雪落在旧剑上很快就白了。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_jian_nu_shi_zhu', title: '雪阶还剑', text: '你曾在雪夜里被那个人抱回山门，也曾在雪地里被他抽走剑骨。剑锋转过来的那一刻，玄鹤真人没有躲，只低声说了一句“你终于敢了”；山门的大雪落了一夜，把阶前的血盖得干干净净。' },
      { endingId: 'end_wan_gu_gu_xing', title: '雪地孤剑', text: '你带着剑骨与账册回到山门，把养骨鼎的事一条条摊开。山门散了，玄鹤真人也倒了，你抱着自己的剑骨站在雪地里，忽然发现再也没有人需要你叫师尊；后来你只信自己手里的剑，一路问到天穹之上。' },
      { endingId: 'end_ni_fa_tian_dao', title: '问师问天', text: '你把账册和旧剑一起留在阶前，走出山门时雪还在下。后来你一路往北，逢人便问：把弟子当骨材、把师徒当买卖的人，究竟是谁定的规矩。问得多了，你成了那柄没有鞘的剑。' }
    ],
    failEnding: { endingId: 'end_fan_ren_zhong_lao', title: '雪地无声', text: '你在雪地里装昏躲过一劫，剑骨却被抽得干干净净，再也接不回去。后来你在山外小镇替人磨刀修犁，每到初雪，总梦见有人站在雪地里喊你回家，回头却只有一片白。' }
  },
  {
    id: 'saga_tian_dao', name: '天道骗局', style: '悬疑', prefix: 'td',
    summary: '渡劫时雷云背后有人翻名册，一枚刻着寿数的玉牌随之送到手上。你顺着玉牌刻度一路摸到天穹阵盘，才发现所谓天道，不过是一座替人收网的旧账。',
    cast: [{ name: '天枢使', role: '仙庭使者' }, { name: '阿问', role: '同路人' }],
    tags: ['主线', '真相', '天枢', '玉牌'],
    stages: [
      {
        title: '雷云翻册', kind: 'origin', tags: ['主线', '渡劫', '天劫'],
        text: '第九道天雷悬在头顶迟迟不落，雷云被风掀开一角。你抬头，看见云后站着个白袍人影，手里握着一卷名册，正低头翻页。\n\n他翻到某一页，停住了，嘴唇动了动，像在念你的名字。雷声压着云层滚过去，那道雷却还是没落。\n\n山下的观劫散修都仰着头，谁也没看见云后那道人影。',
        speaker: '天劫人影', say: '（云层后翻页声一停，有个声音轻轻念出你的名字。）',
        who: '云后白袍人要核对渡劫者的名字与寿数，再决定第九道雷怎么落；山下散修只当今日雷云古怪。',
        whyNow: '第九道雷迟迟不落，云后的人影翻名册翻到你的名字；这是渡劫最后一步，也最容易被看清。',
        whyYou: '你正站在劫云底下，抬头就能看见云缝；旁人都低着头护住气海，只有你盯着雷云看。',
        nextStep: '若你什么都不做，人影会合上名册，第九道雷照常落下；你渡劫成功，也把名字留在了那本册子上。',
        time: '金丹劫第九雷前', spot: 'wild',
        evidence: ['云缝里翻动的名册页角', '迟迟不落的第九道天雷', '白袍人影腰间露出的一角令牌'],
        refuse: '你硬扛完天雷后，人影合上名册消失在云里；你渡劫成功，却总觉得后颈被人轻轻按了一下。',
        roles: [
          { id: 'tianjie_renying', name: '天劫人影', role: '雷云后的白袍人' },
          { id: 'guanjie_sanxiu', name: '观劫散修', role: '山下散修' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界渡劫从来只看雷劫轻重，没人说过雷云后头还会有人翻名册；山下几个散修还在赌你能扛几道雷。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你见过不少渡劫失败的修士，他们临死前都盯着天上看，像在找什么；此刻你才明白，他们找的也许就是这卷名册。' }
        ],
        choices: [
          { label: '迎着雷云大喊一声，问天道为何要核你的名字', hint: '迎雷问名', approach: 'evidence', outcome: '雷声震耳，那人影像没听见，翻过名册便消失在云里；第九道雷这才落下，你记住了他腰间那角令牌。', fx: { heart: 1, insight: 2 }, costs: ['心神震荡'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '压下惊骇，咬牙硬扛完第九道天雷', hint: '硬扛天劫', approach: 'strength', outcome: '天雷劈下，你后背衣袍被冷汗浸透；识海里却多了一页名册的影子，上面你的名字后面跟着一串数字。', fx: { hp: -4, insight: 1 }, costs: ['气血 -4'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '散去半数修为提前收功，避开这道天雷', hint: '收功避劫', approach: 'exit', outcome: '你收功落地，雷云在头顶散开，那道人影也跟着云散了；你捡回一条命，只把名册的事压进心底。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '茶肆玉牌', kind: 'clue', tags: ['主线', '玉牌', '天枢使'],
        text: '茶肆临窗的位子，一名白袍人把一枚玉牌推到你面前。他说你是渡劫有功之人，天枢特赐此牌。\n\n玉牌入手微凉，背面刻着你的名字与寿数。你翻过来，看见侧面还有一道极细的刻度，像量尺上的记号。\n\n白袍人端起茶盏，笑意不变：「玉牌记名，也记寿。收好了，往后自有好处。」',
        speaker: '天枢使', say: '玉牌记名，也记寿。收好了，往后自有好处。',
        who: '天枢使要借赐牌把你的名字与寿数正式记进天枢名下；茶肆掌柜认得那身白袍，连茶钱都不敢收。',
        whyNow: '你刚渡完劫，气息未稳，正是赐牌记名的最好时机；天枢使算准了你不会当众翻脸。',
        whyYou: '玉牌背面刻着你的名字；天枢使找上茶肆，是因为你渡劫时抬头看了云后那一眼。',
        nextStep: '若你收下玉牌，天枢使会回去复命；三日后牌侧刻度就会开始自己转动。',
        time: '渡劫后第三日午后', spot: 'inn',
        evidence: ['玉牌侧面极细的刻度与“待收”二字', '白袍人腰间与云后相同的令牌纹样', '掌柜藏在柜台后的手'],
        refuse: '你把玉牌推回去后，天枢使收起牌子走了；三日后你气海莫名空了一分，像有什么东西隔着很远被抽走。',
        roles: [
          { id: 'tianshushi', name: '天枢使', role: '仙庭使者' },
          { id: 'chasi_zhanggui', name: '茶肆掌柜', role: '茶肆掌柜' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'taichu' }, body: '太初帝界也发过类似的“帝诏玉牌”，只是那边牌背刻的是功勋，这边刻的是寿数；茶肆掌柜见过旧朝牌子，眼神一直往牌背瞟。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你渡劫时看清了人影翻名册的动作，此刻天枢使翻玉牌的手势与那人一模一样；连翻页前先捻一下指尖的习惯都没变。' }
        ],
        choices: [
          { label: '把玉牌翻来覆去地看，查侧面那行细刻度', hint: '细查刻度', approach: 'evidence', outcome: '你发现玉牌侧面刻着一行极细的刻度，像量尺上的记号，刻度旁还刻着“待收”二字；天枢使的笑僵了一瞬。', fx: { insight: 3, heart: 1 }, costs: ['被天枢使多看了一眼'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '笑着谢恩收下玉牌，等使者走后用布裹了三层', hint: '收牌藏锋', approach: 'favor', outcome: '你收下玉牌，天枢使满意地走了；你把牌子裹好塞进箱底，心里却记住了他端茶时顿了一下的手。', fx: { heart: -1, insight: 1 }, costs: ['收下不明之物'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把玉牌推回桌面，起身离开茶肆', hint: '不接玉牌', approach: 'exit', outcome: '你走出茶肆，白袍人没有拦，只把那枚玉牌收回袖中，在窗边坐了很久。', fx: {}, costs: [], months: 0 },
          { label: '故意说出雷云背后人影腰间的令牌纹样，试探天枢使', hint: '出言试探', approach: 'craft', outcome: '天枢使端茶的手顿了一下，茶水洒出半滴；他很快恢复笑容，却把玉牌又往你面前推了推。', fx: { insight: 4, heart: 1 }, costs: ['被天枢记住'], months: 1, hidden: true }
        ]
      },
      {
        title: '野摊三牌', kind: 'conflict', tags: ['主线', '阿问', '刻度'],
        text: '官道边的野茶摊，一个背着旧书箱的年轻人把三枚玉牌并排摆在桌上，牌背朝上，每一枚都刻着“待收”。\n\n他自称阿问，说自己也在查天道玉牌的事。三枚牌样式各不相同，侧面却都有一道细刻度，刻度转过的位置却不一样。\n\n「三枚牌，三个地方，刻度转的时辰都跟灵脉枯掉的那天对得上。」他抬眼看你，「你身上是不是也有一枚？」',
        speaker: '阿问', say: '三枚牌，三个地方，刻度转的时辰都跟灵脉枯掉的那天对得上。',
        who: '阿问想找人一起查清玉牌与灵脉枯竭的关系；天枢的人正在沿途收牌，不想让散修凑齐三枚对照。',
        whyNow: '阿问一路查了三个月，刚凑齐三枚不同样式的玉牌；他听说你渡劫时云后有异，特意在官道边等你。',
        whyYou: '你身上带着天枢使赐的玉牌，阿问一眼就看出你气海里有牌侧刻度留下的凉意。',
        nextStep: '若你不理他，阿问会独自带着三枚牌去下一座灵脉旧址；天枢的人已经盯上了他的书箱。',
        time: '渡劫后半月正午', spot: 'road',
        evidence: ['三枚牌背都刻着“待收”的玉牌', '阿问书箱里夹着的灵脉旧图', '茶摊老翁往这边瞟的眼神'],
        refuse: '你离开茶摊后，阿问独自上路；三日后官道边传来消息，说有个背书箱的年轻人在灵脉旧址被人打晕，三枚玉牌不见了。',
        roles: [
          { id: 'awen', name: '阿问', role: '同路人' },
          { id: 'chatan_laoweng', name: '茶摊老翁', role: '野茶摊老翁' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'mofa' }, body: '浮空魔法学院的学徒也戴类似刻度的书签，只是那边的刻度用来记借书日期，这边的刻度记的是寿数；阿问说学院里丢过一整排书签。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你查过玉牌侧面的细刻度，知道那东西每转一格，牌主就少一分气息；阿问听完，把三枚玉牌往你这边推了推。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你走过不少地方，知道灵脉枯竭从来不是一朝一夕；阿问说三座灵脉枯掉的日子相隔不到十天，这不像天灾，更像有人按时收租。' }
        ],
        choices: [
          { label: '把阿问的三枚玉牌与自己那枚并排对照刻度', hint: '并牌对照', approach: 'evidence', outcome: '四枚玉牌的刻度连成一条线，指向天穹中央；阿问说这不是赐福，是记账。', fx: { insight: 3, good: 4 }, costs: ['被阿问知道了你也有牌'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '先试探阿问是不是天枢的人，故意说错几个地名', hint: '出言试探', approach: 'favor', outcome: '阿问一一替你纠正，还笑你路痴；你放下大半戒心，把茶摊上听来的事也说给他听。', fx: { insight: 2, heart: 1 }, costs: ['多耽搁半日'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把玉牌收进袖中，起身离开茶摊', hint: '不结同路', approach: 'exit', outcome: '你走出茶摊，阿问在身后喊了一句“三天后我还在这儿”，你没应声。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '夜半转格', kind: 'commission', tags: ['主线', '反噬', '刻度'],
        text: '半夜箱底传来细响，你挑灯打开，玉牌背面的刻度比睡前挪了一格。\n\n你抬手时气海跟着空了一分，像有人隔着很远从你身上舀走一勺水。窗外月色很淡，院墙外传来一声极轻的翻页声。\n\n阿问的声音从门口传来，他不知什么时候跟到了这里：「刻度在走，说明那边正在收。再不处置，你连名字都归它管。」',
        speaker: '阿问', say: '刻度在走，说明那边正在收。再不处置，你连名字都归它管。',
        who: '天枢使在暗处收网，玉牌每转一格就抽走你一分气息；阿问想赶在刻度转满前把牌处置掉。',
        whyNow: '子时刚过，玉牌刻度自己转了一格；离下一格只剩半夜，再拖下去气息就收不回来。',
        whyYou: '玉牌在你箱底，刻度只有你能看见；阿问查过玉牌来路，知道半夜是收网最紧的时候。',
        nextStep: '若你不处置，天亮前刻度还会再转一格；天枢使会来收牌，也会顺手把你的名字写进名册正页。',
        time: '收到玉牌后第七夜子时', spot: 'inn',
        evidence: ['玉牌背面自己挪动的一格刻度', '气海莫名空出的一分', '院墙外极轻的翻页声'],
        refuse: '你把玉牌锁回箱底后，天亮时刻度又转了一格；你气海又空一分，连抬手都觉得沉。',
        roles: [
          { id: 'awen', name: '阿问', role: '同路人' },
          { id: 'tianshushi', name: '天枢使', role: '仙庭使者' },
          { id: 'kezhan_huoji', name: '客栈伙计', role: '客栈伙计' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '诡秘' }, body: '诡秘界的玉牌夜里会吸潮，牌面结出细小的水珠，刻度却干得发亮；阿问说这种牌在诡秘界叫“寿签”，戴久了人会忘了自己几岁。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你早就看出侧面刻度像量尺，此刻它自己转了一格，你立刻明白每转一格对应什么；阿问已经把封符和黄纸都摊在了桌上。' },
          { id: 'v_state', when: { ageMin: 300 }, body: '你活了这些年，见过太多“赐福”最后都变成账本；玉牌在桌上轻轻震了一下，你反倒冷静下来，先看阿问手里有什么。' }
        ],
        choices: [
          { label: '举锤砸碎玉牌，把那缕黑气放出去', hint: '砸牌断吸', approach: 'strength', outcome: '玉牌碎成几片，一缕黑气散进夜色；你胸口闷了一下，气息却不再外泄。', fx: { hp: -3, insight: 2, heart: -1 }, costs: ['气血 -3'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '画三道封符把玉牌裹住，再顺着刻度反查阵盘位置', hint: '封牌反查', approach: 'evidence', outcome: '封符压住刻度，你以神念顺着刻度往里探，看见一座悬在天穹中央的巨大阵盘，盘上摆满玉牌。', fx: { insight: 4, hp: -2 }, costs: ['气血 -2', '封符只能撑三个月'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把玉牌锁进铁匣，埋到院角老树下', hint: '埋牌避收', approach: 'exit', outcome: '你连夜挖坑把铁匣埋好，回屋时听见院墙外有脚步声停了停，又走远了。', fx: {}, costs: [], months: 0 },
          { label: '收下天枢使递来的新玉牌，把名字正式写进天枢名册', hint: '入册换安', approach: 'trade', outcome: '你接过新玉牌，名册上你的名字亮了一下；从此你能替天枢看管那些不肯入账的人，却再也不敢抬头看雷云。', fx: { insight: 2, heart: 2 }, costs: ['入天枢名册', '寿数归人管'], months: 1, fail: true, factTypes: ['content:approach:trade'] }
        ]
      },
      {
        title: '云后阵盘', kind: 'consequence', tags: ['主线', '阵盘', '天穹'],
        text: '云层后头藏着一座巨大的阵盘，盘面像一口倒扣的锅，白袍人坐在盘心，把一叠玉牌一枚枚按进凹槽。\n\n每按下一枚，盘下就有一线微光顺着云缝落向人间。阵盘底座刻着三个字：第九炉。\n\n阿问在云层外布遮蔽符，符纸被云气吹得哗哗响。白袍人背对着云梯，还没发现有人上来。',
        speaker: '白袍人', say: '名字写上来，寿数摆上去，盘才转得动。你也该懂这个理。',
        who: '白袍人替天枢看守阵盘，把十三界修士的寿数收进盘里；阿问想找到阵盘底座，看清这到底是谁的手笔。',
        whyNow: '阵盘上的玉牌已经摆满大半，收网就在这几日；白袍人正在往空槽里添新牌。',
        whyYou: '你顺着玉牌刻度摸到云层边缘，阿问的遮蔽符刚好压住云气；白袍人背对着云梯，没发现有人。',
        nextStep: '若你退走，白袍人会把最后几枚牌摆完；收网日一到，盘下十三界的修士都会少一截寿数。',
        time: '顺刻度上云后的深夜', spot: 'hidden',
        evidence: ['阵盘底座“第九炉”三个刻字', '白袍人手里一叠刻着名字的玉牌', '云层外阿问被吹得哗哗响的遮蔽符'],
        refuse: '你退出云层后，阵盘在头顶转了一整夜；第二日人间几座城的井水同时变凉，没人知道为什么。',
        roles: [
          { id: 'baipao_ren', name: '白袍人', role: '阵盘守盘人' },
          { id: 'awen', name: '阿问', role: '同路人' },
          { id: 'tianshushi', name: '天枢使', role: '仙庭使者' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'xingxu' }, body: '星墟残界的观星者见过类似的东西，他们管它叫“收网盘”，说盘心坐的人从来不是仙人；阿问的遮蔽符在星风里亮得格外清楚。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你顺着玉牌刻度探过这里，知道阵盘主纹连着下方十三界的灵脉；动一枚牌，下面就有人少一口灵气。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你见过不少装神弄鬼的把戏，知道越是说得玄乎的东西，底下越是一笔明账；阵盘凹槽里那些玉牌，就是账页。' }
        ],
        choices: [
          { label: '趁白袍人转身，从阵盘边缘摸走一叠玉牌', hint: '摸走玉牌', approach: 'migrate', outcome: '你摸走一叠玉牌，每枚背面都刻着不同修士的名字与寿数；白袍人回过身时，只看见盘边空了一角。', fx: { insight: 3, hp: -2 }, costs: ['气血 -2'], months: 1, factTypes: ['content:approach:migrate'] },
          { label: '让阿问在云层外布遮蔽符，自己摸进阵盘中心看底座', hint: '潜近底座', approach: 'craft', outcome: '阿问的遮蔽符稳住云气，你看见阵盘底座上刻着“第九炉”三个字；字缝里还嵌着半枚旧天枢印。', fx: { insight: 4, heart: 1 }, costs: ['阿问耗去大半符纸'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把云气拨回原样，拉着阿问退出天穹边缘', hint: '不惊守盘人', approach: 'exit', outcome: '你们顺着云梯退下，阵盘还在头顶慢慢转，玉牌碰撞的声音像雨点。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '金线垂天', kind: 'rumor', tags: ['主线', '收网', '主牌'],
        text: '阵盘突然亮起，天穹上垂下无数金线，每根线头都系着一枚玉牌。\n\n白袍人从盘心站起来，拍了拍身边空着的主位：「收网日到了。主位还空着，你既然来了，就坐上去吧。」\n\n阿问从云层外冲进来，一把抓住你的袖子。金线在你们头顶轻轻晃动，像一场倒着下的雨。',
        speaker: '白袍人', say: '收网日到了。主位还空着，你既然来了，就坐上去吧。',
        who: '白袍人要赶在收网日把最后一枚主牌按进盘心；阿问想拦住你，不让你被阵盘认成主牌。',
        whyNow: '金线已经垂下，十三界的玉牌都在等主牌落位；错过今夜，阵盘就要再等一个甲子。',
        whyYou: '你身上带着玉牌刻度的凉意，又摸到过阵盘边缘；白袍人认定你是最合适的主牌。',
        nextStep: '若你不打断，白袍人会把主位按在你身上；金线一收，你的寿数就会分给十三界。',
        time: '收网日当夜', spot: 'abyss',
        evidence: ['天穹上垂下的无数金线', '阵盘中央空着的主位', '阿问攥住你袖子的手'],
        refuse: '你退出云层后，金线在头顶收了半宿；第二日天穹恢复原样，只是人间又多了几座枯掉的灵脉。',
        roles: [
          { id: 'baipao_ren', name: '白袍人', role: '阵盘守盘人' },
          { id: 'awen', name: '阿问', role: '同路人' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的人最信天劫，此刻金线垂下来，许多人第一反应不是逃，是跪下磕头；阿问骂了一句，把袖子攥得更紧。' },
          { id: 'v_state', when: { ageMin: 300 }, body: '你活得够久，见过太多“天意”最后都变成某个人手里的账本，眼前这阵盘不过是做得更大些；白袍人眼里的光，不像神，像账房见了现银。' }
        ],
        choices: [
          { label: '把摸来的玉牌朝天穹撒出去，挥剑砸碎大半', hint: '撒牌碎线', approach: 'strength', outcome: '玉牌碎成一片白光，金线乱成一团；下方诸城许多修士同时觉得胸口一松，白袍人的脸终于沉了。', fx: { hp: -6, atk: 6, good: 10, insight: 1 }, costs: ['气血 -6'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '以神念把阵盘纹路与“第九炉”三字投映到十三界天空', hint: '投映真相', approach: 'evidence', outcome: '无数人抬头，第一次看见所谓天道的真面目；云层里传来此起彼伏的惊呼，白袍人伸手来遮你的神念。', fx: { good: 12, insight: 4, heart: -1 }, costs: ['神念透支'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '趁金线乱起，顺着云梯独自退回人间', hint: '独退人间', approach: 'exit', outcome: '你落回地面时，天穹上的金线还在亮；街上有人抬头看了一眼，又低头赶路。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '盘心落子', kind: 'consequence', tags: ['主线', '阵盘', '抉择'],
        text: '阵盘在金线上空缓缓旋转，白袍人退到盘心，身形与盘上纹路慢慢重合。阿问从云层外冲进来，拉住你的袖子。\n\n「砸了它，还是改了它？」他喘着气，「你拿个主意，我陪你。」\n\n金线一根根绷紧，盘下十三界的灯火像被一只手轻轻按住。',
        speaker: '阿问', say: '砸了它，还是改了它？你拿个主意，我陪你。',
        who: '白袍人退回盘心，要与阵盘合为一体；阿问等你决定这座阵盘怎么处置。',
        whyNow: '金线已经绷紧，收网随时开始；盘心主位空着，谁先动手，谁就能定阵盘往后的规矩。',
        whyYou: '你一路追到盘心，手里有真相、有拓纹，也有摸来的玉牌；阿问只肯听你的主意。',
        nextStep: '若你不动手，阵盘会自己合拢；金线收尽之后，十三界的名字都会归到盘上。',
        time: '收网日午夜前', spot: 'abyss',
        evidence: ['盘心与白袍人重合的身影', '绷紧到发颤的金线', '阿问手里捏着的最后一张遮蔽符'],
        refuse: '你转身退出阵盘后，金线在身后合拢；你回到人间，听见街边有人低声说，今年的井水怎么又凉了一分。',
        roles: [
          { id: 'baipao_ren', name: '白袍人', role: '阵盘守盘人' },
          { id: 'awen', name: '阿问', role: '同路人' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'qingming' }, body: '青冥剑界的天幕被剑光劈开过许多回，此刻金线却把剑光都压了回去；阿问说这阵盘不怕剑，怕的是有人把它的账页念给天下听。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你拓过阵盘纹路，也看过盘心主位；主位不是坐人的，是放主牌的。阿问听你说完，把遮蔽符往盘心一按，替你挡住了一线金芒。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你活到今日，早不信什么“天意不可违”；盘心那道主纹刻得再深，也是人手刻的，既然是人刻的，就能改。' }
        ],
        choices: [
          { label: '把阵盘真相写成三千张纸，撒向十三界诸城', hint: '撒纸泄机', approach: 'evidence', outcome: '你以神念把阵盘纹路与收网真相写成三千张纸撒向十三界；有人当疯话，有人当神谕，更多人开始抬头看天。', fx: { good: 12, insight: 4 }, costs: ['天机尽泄，诸界大乱'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '提剑朝阵盘中央杀去，把白袍人逼出来', hint: '提剑逆伐', approach: 'strength', outcome: '你提剑杀向盘心，白袍人褪去人形，露出阵盘本身；那一剑劈下去，天穹裂开一道缝，缝里漏进不属于安排的光。', fx: { atk: 10, hp: -6, heart: 1 }, costs: ['气血 -6', '天穹裂缝难合'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '收剑后退，把阵盘留给十三界的人自己决定', hint: '留盘共议', approach: 'exit', outcome: '你退出云层，把阵盘的位置传给了沿途遇到的第一批修士；后来听说十三界各派了人上去，争了半年才把盘心封住。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_tian_ji_jin_xie', title: '天机尽泄', text: '你把阵盘上的名字、刻度与收网纹路写成三千张纸，撒向十三界诸城。有人当疯话，有人当神谕；等第一枚玉牌当众碎掉，世人终于开始抬头，看的却不再是天。' },
      { endingId: 'end_ni_fa_tian_dao', title: '逆伐天道', text: '你提剑杀进阵盘中央，白袍人的身形散成盘上纹路。那一剑劈开了天穹，旧世界裂开一道缝，缝里漏进来的光没有名字，也不在任何人的名册上。' },
      { endingId: 'end_da_dao_gui_yi', title: '阵归天地', text: '你没能毁掉阵盘，也没把它据为己有，只把阵盘的位置与主纹刻法留给了十三界。后来各派凑了人上去，争了半年，终于把主纹改成共管；从此天不再是一个人说了算，而是无数人一起抬头看着的规矩。' }
    ],
    failEnding: { endingId: 'end_wan_jie_huang_hun', title: '收网之鱼', text: '收网日那天，你接过新玉牌，名字被按进阵盘主位。金线一根根垂下来，把你的寿数分给十三界；天穹重新合拢，诸天照旧运转，只有你袖中那枚玉牌偶尔轻轻响一声。' }
  },
  {
    id: 'saga_zhu_tian', name: '诸天围杀', style: '热血', prefix: 'zt',
    summary: '你替小城讨回被仙门吞掉的灵脉，转头就上了诸天必杀榜。十二路追兵、石桥冷箭与诸天盟的铜镜一路压来，你才发现榜上的名字，不过是替上面清理不肯入账的人。',
    cast: [{ name: '太一', role: '诸天盟主' }, { name: '阿青', role: '旧友' }],
    tags: ['主线', '必杀榜', '诸天盟', '小城'],
    stages: [
      {
        title: '城门必杀榜', kind: 'origin', tags: ['主线', '必杀榜', '小城'],
        text: '清早的城门洞挤满人，新贴的诸天必杀榜前围了三层。榜首画着你的脸，底下写着赏金，连说书先生都凑在人群里念。\n\n你替小城讨回被仙门吞掉的灵脉才三天，榜文就贴到了城门口。人群里有人偷偷看你，又赶紧挪开眼。\n\n一个守桥的年轻人从桥头走过来，把斗笠往你头上一扣：「榜上那画像得不像你。趁他们还没认出来，先跟我走。」',
        speaker: '阿青', say: '榜上那画像得不像你。趁他们还没认出来，先跟我走。',
        who: '诸天盟要把必杀榜上的你拿下，杀鸡儆猴；守桥的阿青见过小城灵脉被抽干的样子，想先把你藏起来。',
        whyNow: '榜文刚贴出半个时辰，赏金又高，城门口已经有人往这边张望；再站下去就会被认出来。',
        whyYou: '榜首画的是你的脸；阿青守桥多年，认得小城里每个替灵脉说过话的人。',
        nextStep: '若你不走，赏金猎人会在午前围上来；诸天盟的探子也会顺着榜前人群找到你。',
        time: '榜文贴出当日上午', spot: 'city',
        evidence: ['榜文上你的画像与高得离谱的赏金', '榜文落款处诸天盟的暗印', '阿青扣过来的旧斗笠'],
        refuse: '你压低斗笠挤出人群后，榜前很快有人喊出你的名字；三日内城门口多了两道岗哨，进出都要对画像。',
        roles: [
          { id: 'aqing', name: '阿青', role: '守桥后生' },
          { id: 'bangqian_kanke', name: '榜前看客', role: '城门看客' },
          { id: 'taiyi', name: '太一', role: '诸天盟主' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的必杀榜由诸天盟发，榜文落款处盖着一枚铜印，仙门弟子见了都得让三分；城门洞的看客不敢高声念，只敢用眼角瞟。' },
          { id: 'v_known', when: { knownActor: 'aqing' }, body: '守桥的阿青是你早年的旧识，他看了一眼榜文上的画像，二话没说就把桥洞的钥匙塞给你；他说桥下暗渠能绕过城门岗哨。' },
          { id: 'v_age', when: { ageMin: 180 }, body: '你替小城讨灵脉时就想过分险，只是没想到诸天盟的榜文来得这样快；赏金写得越高，越说明他们怕有人跟着学。' }
        ],
        choices: [
          { label: '伸手撕下榜文，当街放话让人来取', hint: '撕榜放话', approach: 'strength', outcome: '榜文被你撕成两半，围观的人静了一瞬，很快有人低声叫好，也有人悄悄退开去报信。', fx: { heart: 1, atk: 2 }, costs: ['行踪彻底暴露'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '跟着守桥的阿青钻进桥洞，先避开榜前眼线', hint: '桥洞避锋', approach: 'favor', outcome: '阿青把桥洞里的旧草席铺开，自己坐到桥头替你望风，把两拨探子都指去了反方向。', fx: { good: 4, heart: 1 }, costs: ['欠阿青一份人情'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把斗笠压低，转身混进早市的人流', hint: '混入早市', approach: 'exit', outcome: '你挤出城门洞，榜文上的赏金在身后被人念了一遍又一遍；早市的人流把你带出了两条街。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '山口十二路', kind: 'clue', tags: ['主线', '围杀', '山口'],
        text: '山道口的火把连成半圈，十二路追兵把山口堵得严实。火光照在石壁上，人影一层叠一层。\n\n阿青不知从哪儿摸来两柄短刀，把其中一柄抛给你：「山路我熟，硬冲也能冲出去，就是得挂点彩。」\n\n山外传来车驾停下的声音，一个不急不缓的嗓音隔着火把传进来：「榜上的人从没活过三个月。你若肯束手，我给你留个全尸。」',
        speaker: '太一', say: '榜上的人从没活过三个月。你若肯束手，我给你留个全尸。',
        who: '太一要拿你立诸天必杀榜的威，十二路追兵堵住山口；阿青熟悉山路，想帮你从合围里撕开一条口。',
        whyNow: '十二路追兵连夜封山，天亮前就会收拢包围；太一亲自压阵，是不想让你活着走出这座山。',
        whyYou: '你从城门一路退到山口，阿青在半路接应；追兵头目认得你的脸，也认得阿青手里的短刀。',
        nextStep: '若你冲不出去，追兵会把你押去诸天盟外坛；阿青也会被当成同党一并拿下。',
        time: '被围当夜三更', spot: 'wild',
        evidence: ['山口连成半圈的十二路火把', '山外停着的太一车驾', '阿青抛过来的短刀'],
        refuse: '你没有接刀，退进山腹旧矿道后，十二路追兵在洞口搜了三遍；阿青独自杀出山口，肩上添了一道口子。',
        roles: [
          { id: 'aqing', name: '阿青', role: '守桥后生' },
          { id: 'taiyi', name: '太一', role: '诸天盟主' },
          { id: 'zhuibing_toumu', name: '追兵头目', role: '诸天盟追兵头目' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'wudao' }, body: '武道天阶的追兵不讲究合围，他们更愿意一个一个上来试拳，山口反而留了条缝；阿青说这种时候别恋战，打退三个就往外跑。' },
          { id: 'v_fact', when: { fact: 'content:approach:strength' }, body: '你撕榜时露过一手，追兵头目不敢逼得太紧，把两路人马留在山外接应；阿青看准了这点，短刀在掌心转了一圈。' },
          { id: 'v_state', when: { knownActor: 'aqing' }, body: '旧识阿青知道你在山里的旧路，短刀递过来时低声说了句“往左，第三个岔口”；那是你当年躲债常走的路。' }
        ],
        choices: [
          { label: '接过短刀，与阿青背靠背往山口外杀', hint: '并肩突围', approach: 'strength', outcome: '两柄刀一左一右，硬是从十二路人马里撕开一条血路；阿青肩上添了一道口子，还在笑。', fx: { atk: 6, hp: -4, good: 4 }, costs: ['气血 -4', '阿青受伤'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '让阿青往旧城方向先走，自己朝反方向引开追兵', hint: '分头引敌', approach: 'favor', outcome: '你朝密林冲出去，大半追兵果然调头追你；阿青骂了一声，还是按你说的往旧城去了。', fx: { hp: -5, heart: 1, good: 4 }, costs: ['气血 -5', '与阿青走散'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把短刀插回地上，独自钻进山腹旧矿道', hint: '矿道藏身', approach: 'exit', outcome: '你摸进旧矿道，追兵在洞口来回搜了三遍；火把光从石缝里漏进来，又慢慢退了出去。', fx: {}, costs: [], months: 0 },
          { label: '把榜文暗印凑近火把，照着印纹反查盟内布防', hint: '暗印显图', approach: 'evidence', outcome: '暗印遇热显出一张简略的围杀图，连十二路追兵换班的时辰都标在上头；阿青看得直咂舌。', fx: { insight: 4, heart: 1 }, costs: ['榜文烧掉一角'], months: 1, hidden: true }
        ]
      },
      {
        title: '干井旧城', kind: 'conflict', tags: ['主线', '旧城', '灵脉'],
        text: '旧城的井台围着一圈干裂的泥，井绳垂下去半天听不见水声。街两边门板关得严实，只有几双眼睛从门缝里看。\n\n阿青蹲在井沿上，拿短刀敲了敲裂开的青石：「井都干了，他们怕的不是仙门，是怕你走了以后没人替他们挨刀。」\n\n灵脉旧址在城西，远远能看见一枚黑钉嵌在地脉眼上。风一过，整条街都是土腥味。',
        speaker: '阿青', say: '井都干了，他们怕的不是仙门，是怕你走了以后没人替他们挨刀。',
        who: '旧城百姓不敢开门，却都盼着井里再有水；仙门收脉管事在灵脉旧址留着镇脉钉，怕有人把灵脉放回来。',
        whyNow: '仙门收脉已满三个月，井水干到见底；再拖一个月，城里连喝的水都没有了。',
        whyYou: '你替旧城讨过灵脉，城里人认得你的脸；阿青蹲在井沿上，正等你拿个主意。',
        nextStep: '若没人管，仙门会把镇脉钉再往下压三尺；旧城的人要么逃荒，要么被收进仙门矿场做工。',
        time: '逃回旧城次日傍晚', spot: 'city',
        evidence: ['井台上一圈干裂的泥', '城西地脉眼上的黑钉', '门缝后一双双不敢出声的眼睛'],
        refuse: '你压低斗笠离开后，旧城又干了一个月；井台边开始有人收拾包袱，门板一扇扇落了锁。',
        roles: [
          { id: 'aqing', name: '阿青', role: '守桥后生' },
          { id: 'laojinghu', name: '老井户', role: '旧城井户' },
          { id: 'shoumai_guanshi', name: '收脉管事', role: '仙门收脉管事' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'huangquan' }, body: '黄泉界的旧城井底连着地下暗河，灵脉被抽走后，井里只剩一层黑水；老井户说黑水底下还有鱼，说明地脉没死透。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有从榜文暗印上拓下的围杀图，图上标着灵脉旧址的守卫换班，正好趁空档进去。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你走过不少被抽干灵脉的城，知道百姓不开门不是薄情，是怕仙门秋后算账；要让他们开门，得先让井里见水。' }
        ],
        choices: [
          { label: '带城里青壮下井淘泥，再照着旧阵图布聚灵小阵', hint: '淘井布阵', approach: 'craft', outcome: '井水重新冒出来那日，街上第一扇门吱呀一声开了；有人端出一碗热汤，放在井台边。', fx: { good: 10, insight: 1, hp: -3 }, costs: ['气血 -3', '耗去数日'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '摸去灵脉旧址，查仙门留下的镇脉钉', hint: '查镇脉钉', approach: 'evidence', outcome: '你在灵脉旧址找到一枚镇脉钉，钉上刻着诸天盟的印记，也刻着灵脉被抽走的年数。', fx: { insight: 3, heart: 1 }, costs: ['被巡脉弟子发现'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把斗笠压低，趁夜穿过旧城离开', hint: '趁夜离城', approach: 'exit', outcome: '你从城墙缺口翻出去，身后旧城的井台还亮着一盏没油的灯。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '石桥冷箭', kind: 'commission', tags: ['主线', '石桥', '挡箭'],
        text: '城外石桥只剩半截桥栏，追兵的火把在桥头排开。暗处弓弦一响，阿青从侧面扑过来，短刀落在青石板上。\n\n「走！」他捂着肩，血从指缝里往外渗，「桥下有条暗渠，别回头！」\n\n桥头追兵已经围上来，放冷箭的刺客还躲在桥墩后头，箭囊里露出半截羽尾。',
        speaker: '阿青', say: '走！桥下有条暗渠，别回头！',
        who: '追兵要在石桥把你截住，放箭的刺客躲在桥墩后；阿青替你挡了一箭，催你从桥下暗渠走。',
        whyNow: '追兵从山口一路追到石桥，火把已经封住桥头；再拖半刻，暗渠口也会被堵上。',
        whyYou: '阿青替你挡箭时，把桥下暗渠的出口记在你手心里；追兵要抓的人是你。',
        nextStep: '若你留在桥头，追兵会把你和阿青一起拿下；放箭的刺客也会趁乱再补一箭。',
        time: '石桥被截的深夜', spot: 'road',
        evidence: ['阿青肩上渗血的箭伤', '桥墩后露出的半截箭羽', '桥下暗渠口新撬开的石板'],
        refuse: '你独自退走后，桥头的火把围成一圈；第二日传来消息，说守桥的后生被押去了诸天盟。',
        roles: [
          { id: 'aqing', name: '阿青', role: '守桥后生' },
          { id: 'cike', name: '放箭刺客', role: '诸天盟刺客' },
          { id: 'zhuibing_toumu', name: '追兵头目', role: '诸天盟追兵头目' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的冷箭多淬了破灵散，阿青中箭那半边身子很快就麻了，握不住刀；桥头追兵显然算准了这一步。' },
          { id: 'v_state', when: { knownActor: 'aqing' }, body: '旧识阿青替你挡箭时骂了一句“早知道当年就不该认识你”，手上却没松开刀柄；他比谁都清楚桥下暗渠的出口。' },
          { id: 'v_fact', when: { fact: 'content:approach:favor' }, body: '阿青一路替你望风，早就把桥下暗渠的出口记熟了；他倒下前先把你往桥栏缺口推了一把。' }
        ],
        choices: [
          { label: '一手扶住阿青，一手提刀杀回桥头', hint: '扶友杀回', approach: 'strength', outcome: '你把放冷箭的刺客劈下石桥，追兵退了一射之地；阿青靠在你肩上笑，说这趟不亏。', fx: { hp: -6, atk: 6, good: 6 }, costs: ['气血 -6'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '撕衣摆替阿青裹住伤口，背他退进桥下暗渠', hint: '裹伤退渠', approach: 'craft', outcome: '你背着阿青钻进暗渠，追兵在桥上搜了半夜，只找到一只落下的短刀；阿青的呼吸总算稳下来。', fx: { good: 8, heart: 1, hp: -3 }, costs: ['气血 -3', '短刀遗失'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '松开手，趁追兵围向桥头时从桥尾滑下河岸', hint: '独自脱身', approach: 'exit', outcome: '你顺着河岸滑进芦苇丛，回头时桥头的火把已经围成一圈，阿青的骂声被风吹散。', fx: {}, costs: [], months: 0 },
          { label: '把阿青推进桥洞，自己朝大路反方向跑，想把追兵引开', hint: '引兵入山', approach: 'migrate', outcome: '追兵果然朝你追来，你一路跑进荒山，箭伤和刀伤一起发作；等阿青带着人找到你时，你只剩一口气，手里还攥着半截断箭。', fx: { hp: -8, heart: 2, good: 4 }, costs: ['气血 -8', '重伤难愈'], months: 1, fail: true, factTypes: ['content:approach:migrate'] }
        ]
      },
      {
        title: '外坛铜镜', kind: 'consequence', tags: ['主线', '诸天盟', '铜镜'],
        text: '诸天盟外坛的殿门虚掩，正中供着一面一人高的铜镜。镜面上浮着十道细线，每道线尽头都连着一枚玉牌。\n\n镜中十道命线明灭不一，最亮的那根正连着你。坛中执事背对着殿门添香，嘴里低声念着榜上的名字。\n\n太一的声音从镜后传来，不急不缓：「榜不是我想立的。上面的名字要清账，我不过是个落笔的人。」',
        speaker: '太一', say: '榜不是我想立的。上面的名字要清账，我不过是个落笔的人。',
        who: '太一替上面维护必杀榜与铜镜，把不肯入账的修士列进命线；坛中执事只负责添香记名。',
        whyNow: '必杀榜上的十个人已经去了大半，只剩你还在外面；太一要在下一批名字写上榜前，把铜镜里的命线收干净。',
        whyYou: '你顺着榜文暗印摸进外坛，镜中命线最亮的一根连着你；太一知道你会来。',
        nextStep: '若你不碰铜镜，太一会把镜中命线收紧；三日内你的名字就会从榜上挪进另一本册子。',
        time: '潜入外坛的当夜', spot: 'temple',
        evidence: ['镜中连着你名字的最亮命线', '坛中执事手里未燃尽的香', '铜镜背面刻着的天枢纹样'],
        refuse: '你退出外坛后，铜镜里的命线暗了一格；三日后榜上又添了三个名字，都是曾替小城说过话的人。',
        roles: [
          { id: 'taiyi', name: '太一', role: '诸天盟主' },
          { id: 'tanzhong_zhishi', name: '坛中执事', role: '外坛执事' },
          { id: 'aqing', name: '阿青', role: '守桥后生' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'taichu' }, body: '太初帝界的铜镜多用来照诏文真伪，诸天盟这面镜子却照人命线；镜框上还刻着天枢旧纹，坛中执事添香的手一直没停。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你早从榜文暗印看出围杀图，此刻镜中十道命线的排布，与图上十二路追兵的站位一一对应；太一显然把你也算进了图里。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你见过不少替人落笔的账房，知道“上面的意思”这五个字最能压死人；太一站在镜后说这话时，眼睛却一直盯着你的手。' }
        ],
        choices: [
          { label: '举刀劈向铜镜，把镜中命线砍断', hint: '劈镜断线', approach: 'strength', outcome: '镜面裂开蛛网般的纹路，必杀榜上的名字一个个暗下去；坛外传来追兵混乱的脚步声。', fx: { hp: -4, atk: 6, insight: 1 }, costs: ['气血 -4'], months: 1, factTypes: ['content:approach:strength'] },
          { label: '把镜中命线图拓下来，顺着线头查玉牌来历', hint: '拓图查线', approach: 'evidence', outcome: '拓图上的线全部汇向天枢方向；原来所谓必杀榜，只是替人清理不肯入账的修士。', fx: { insight: 4, heart: 1 }, costs: ['拓布被镜光灼穿两角'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '把坛门重新掩上，退出外坛', hint: '不碰铜镜', approach: 'exit', outcome: '你退回长街，外坛里铜镜的光从门缝漏出来，像一只没合上的眼。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '正殿残棋', kind: 'rumor', tags: ['主线', '太一', '棋局'],
        text: '诸天盟正殿空得只剩一张棋桌，太一坐在北首，指间夹着一枚黑子。棋盘上已经落了半局残棋，黑子处处受制。\n\n「棋盘上这半局，是我跟上面下了十年的。」他把黑子轻轻搁在棋盘边，「你若能接着下完，榜就撤。」\n\n殿门外，十二路追兵头目按刀而立，谁也没敢进来。',
        speaker: '太一', say: '棋盘上这半局，是我跟上面下了十年的。你若能接着下完，榜就撤。',
        who: '太一用半局残棋试探你，也试探自己还能不能从上面的账里脱身；追兵头目守在殿外，只等太一摔杯为号。',
        whyNow: '铜镜被劈或被拓，太一已经压不住上面的人；他必须在今夜做个了断，要么收榜，要么收你的命。',
        whyYou: '你带着拓图或铜镜碎片来到正殿；太一认定你是唯一能接这半局棋的人。',
        nextStep: '若你不接，太一会把黑子落回棋盘，追兵头目会带人进来；必杀榜也会照旧挂下去。',
        time: '正殿约见当夜', spot: 'sect',
        evidence: ['棋盘上黑子处处受制的半局残棋', '太一搁在棋盘边的黑子', '殿门外按刀而立的追兵头目'],
        refuse: '你退出正殿后，太一把黑子落回棋盘；三日后必杀榜换了新纸，榜首还是你的名字。',
        roles: [
          { id: 'taiyi', name: '太一', role: '诸天盟主' },
          { id: 'zhuibing_toumu', name: '追兵头目', role: '诸天盟追兵头目' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的盟主殿讲究气派，太一却把正殿清空只摆棋桌，说明这局棋他早就想找人接着下；殿外追兵连大气都不敢出。' },
          { id: 'v_fact', when: { fact: 'content:approach:craft' }, body: '你懂些棋理，看得出太一那半局残棋不是他下的，黑子处处受制，像被人按着手落子；他执黑的手背上还有旧戒尺印。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你从城门榜文一路走到正殿，早看明白太一不是真正的对手；他肯摆棋，是想借你的手把上面那盘局搅乱。' }
        ],
        choices: [
          { label: '不碰棋子，把拓下来的命线图拍在棋盘上', hint: '拍图掀局', approach: 'evidence', outcome: '拓图压在残棋上，太一捏着黑子的手停在半空；他沉默半晌，问你到底想怎样。', fx: { insight: 3, good: 6 }, costs: ['太一不再留手'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '坐下接过后手，与太一把这半局残棋下完', hint: '对弈残局', approach: 'craft', outcome: '棋到中盘，你弃了大片棋子，只留一枚孤子直插他腹地；太一沉默良久，投子认输。', fx: { insight: 4, heart: -1 }, costs: ['耗去一夜'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把棋桌推开，转身走出正殿', hint: '不接残局', approach: 'exit', outcome: '你走出殿门，身后棋子落回棋盒的声音响了一下；十二路追兵让开一条道。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '外坛火灭', kind: 'consequence', tags: ['主线', '抉择', '榜'],
        text: '外坛的火已经灭了，铜镜碎片散在阶前。阿青拄着刀从偏殿走过来，肩膀上的伤还没好透。\n\n「铜镜碎了，榜还在人心里。」他往阶上一坐，「你说吧，下一步往哪走？」\n\n坛外长街上，旧城的几个青壮探头探脑地往里看，手里攥着扁担和柴刀。',
        speaker: '阿青', say: '铜镜碎了，榜还在人心里。你说吧，下一步往哪走？',
        who: '阿青与旧城青壮等你拿主意，是重立新榜、杀上诸天盟总部，还是就此散去；诸天盟残部则在殿后观望。',
        whyNow: '外坛刚破，诸天盟还没缓过神；旧城青壮也赶到了，若今日不立个规矩，明日榜上还会添新名字。',
        whyYou: '铜镜是你劈的或拓的，旧城的人认你；阿青把刀拄在阶前，只等你一句话。',
        nextStep: '若你转身离开，诸天盟残部会重新挂起必杀榜；旧城青壮也会被当成闹事的人赶回去。',
        time: '外坛破后次日清晨', spot: 'temple',
        evidence: ['阶前碎成几块的铜镜', '阿青肩上未拆的旧布条', '坛外攥着扁担的旧城青壮'],
        refuse: '你走出外坛后，诸天盟残部重新挂起必杀榜；旧城青壮被赶了回去，阿青在阶前坐到天黑。',
        roles: [
          { id: 'aqing', name: '阿青', role: '守桥后生' },
          { id: 'taiyi', name: '太一', role: '诸天盟主' },
          { id: 'jiucheng_qingzhuang', name: '旧城青壮', role: '旧城百姓' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'qingming' }, body: '青冥剑界的长街两侧悬着试剑石，旧城青壮手里的柴刀在剑光下显得很轻；阿青说这一架打完，得让榜上的规矩换个写法。' },
          { id: 'v_fact', when: { fact: 'content:approach:favor' }, body: '旧城的井重新出了水，青壮们记得你的情，才肯提着扁担赶来；阿青朝他们点了点头，示意先别乱动。' },
          { id: 'v_state', when: { knownActor: 'aqing' }, body: '旧识阿青把刀拄在阶前，等你拿主意；他说守桥这些年看惯了榜文换纸，换的只是名字，规矩从来没变过。' }
        ],
        choices: [
          { label: '把必杀榜改成护民榜，重立诸天盟的规矩', hint: '改榜立规', approach: 'favor', outcome: '你重立一榜，把榜上名字换成那些吞灵脉、卖活人的仙门；诸天再没人敢轻易替上面清理不肯入账的人。', fx: { atk: 6, insight: 3, good: 10 }, costs: ['与诸天仙门为敌'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '带着阿青和旧城青壮，一路杀上诸天盟总部', hint: '杀上总部', approach: 'strength', outcome: '那一战之后，诸天仙门视你为头号大敌，小城百姓却偷偷给你立了长生牌。', fx: { atk: 10, hp: -8, heart: 2, good: 6 }, costs: ['气血 -8', '举世皆敌'], months: 2, factTypes: ['content:approach:strength'] },
          { label: '收刀入鞘，把铜镜碎片留在阶前，转身走出外坛', hint: '抽身离坛', approach: 'exit', outcome: '你走出诸天盟外坛，阿青跟在后面问你真就这么走了；你说镜碎了，榜上的名字迟早有人接着划。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_du_duan_wan_gu', title: '护民新榜', text: '你把必杀榜翻过来，在背面重写了一份护民榜，头一条就是吞灵脉者上榜。诸天仙门恨得咬牙，却没人敢先动手；小城那口重新出水的井边，有人悄悄刻了你的名字。' },
      { endingId: 'end_ju_shi_jie_di', title: '诸天公敌', text: '你带着阿青一路杀上诸天盟总部，诸天仙门联名把你列作头号大敌。小城的百姓不敢明着帮你，只在井边偷偷立了一块长生牌；牌前香火一直没断，也没人敢去拆。' },
      { endingId: 'end_da_dao_gui_yi', title: '账散诸天', text: '你最终没有坐上诸天盟的位子，只把坛里那本收网账册抄了百份散出去。账目见了光，必杀榜上的名字再没那么好使；十三界第一次学着自己看账，也第一次学会问一句“凭什么”。' }
    ],
    failEnding: { endingId: 'end_wan_gu_gu_xing', title: '石桥孤魂', text: '石桥那夜，阿青活了下来，你却没能走出那座山。后来阿青每年都会在桥头坐上一夜，摆两碗凉茶，一碗自己喝，一碗放到天亮；有人问起，他只说等一个老朋友。' }
  },
  {
    id: 'saga_bu_yi', name: '布衣天子', style: '温情', prefix: 'by',
    summary: '破庙草堆里长大的乞儿，跟着陈九学会看人心。旱年粮仓堆满掺沙的陈米，县官赵德加征粮税，你从敲碗讨饭一路走到金銮殿前，要把一路所见念给殿上听。',
    cast: [{ name: '陈九', role: '老乞丐' }, { name: '赵德', role: '县官' }],
    tags: ['主线', '旱灾', '县衙', '布衣'],
    stages: [
      {
        title: '庙后草堆', kind: 'origin', tags: ['主线', '破庙', '乞儿'],
        text: '城隍庙后的草堆被雨打湿了一半，陈九把破棉袄裹在你身上，蹲在旁边听你哭。听了半晌，他咧嘴笑了。\n\n「嗓门这么亮，饿不死。」他把你往怀里拢了拢，「先学会看人，再学会讨饭。」\n\n庙里老和尚正在扫院子，扫帚划过青砖，一下一下。廊下晾着半碗稀粥，热气早散了。',
        speaker: '陈九', say: '嗓门这么亮，饿不死。先学会看人，再学会讨饭。',
        who: '陈九把你从破庙草堆里捡回来，要教你讨饭活命的本事；庙里老和尚守着半碗稀粥，也在看这孩子能不能养住。',
        whyNow: '秋雨连着下了三天，庙里施粥的锅见了底；再不想办法，草堆里的小孩撑不过这个冬天。',
        whyYou: '你是陈九在草堆里捡到的孩子，庙里庙外只有他和老和尚肯多看你一眼。',
        nextStep: '陈九会带你上街认门道；若你不跟他走，老和尚也只能把你送去镇上的善堂。',
        time: '秋雨初停的清晨', spot: 'temple',
        evidence: ['草堆上湿了一半的破棉袄', '廊下晾着的半碗稀粥', '老和尚扫过青砖的竹帚'],
        refuse: '你独自离开破庙后，陈九在庙门口站了半日；老和尚把稀粥倒回锅里，庙里再没人提草堆里的孩子。',
        roles: [
          { id: 'chenjiu', name: '陈九', role: '老乞丐' },
          { id: 'laoheshang', name: '老和尚', role: '城隍庙老僧' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'qingming' }, body: '青冥剑界的仙城脚下也有讨饭的，只是仙城施粥要验户牌，乞儿们连城门都进不去；陈九说破庙这半碗粥，比仙城的灵米还实在。' },
          { id: 'v_state', when: { ageMin: 144 }, body: '你成了半大少年，陈九开始把街面上的门道一样样交给你：哪家施粥，哪家放狗，哪家后门能讨到半块饼。' }
        ],
        choices: [
          { label: '跟着陈九挨家讨饭，学怎么看出谁家肯开门', hint: '学讨饭门道', approach: 'favor', outcome: '你学会了看烟囱、看米缸、看门槛上的鞋印；陈九说讨饭也是门学问，先看人，再开口。', fx: { good: 4, insight: 1 }, costs: ['跟着挨冻受饿'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '替庙里老和尚扫院子，换一碗稀粥和几个字', hint: '扫院换粥', approach: 'trade', outcome: '老和尚教你认了几个字，说认得字，往后讨饭也能少受点骗；粥虽然稀，却是热的。', fx: { insight: 2, stones: 2 }, costs: ['欠老和尚一份香火情'], months: 1, factTypes: ['content:approach:trade'] },
          { label: '趁天晴独自离开破庙，往县城方向走', hint: '独自离庙', approach: 'exit', outcome: '你走出破庙，陈九在身后喊了一声；见你没回头，他也就没再追。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '粮仓告示', kind: 'clue', tags: ['主线', '粮仓', '加征'],
        text: '县衙粮仓的墙头晒着新谷，门口却贴着加征三成粮税的告示。镇口有人抱着孩子蹲在树下，牙行的人来回踱步。\n\n陈九挤到告示前看了半晌，回头低声说：「仓里要真有粮，赵德不会急着加税。今晚得有人去看看。」\n\n粮仓后墙有一道矮门，门边堆着新换的草垫，草垫缝里漏出几粒发黄的米。',
        speaker: '赵德', say: '旱年加征三成，已是本官体恤。交不上，就按旧例抵人。',
        who: '县官赵德要借旱年加征粮税，把穷人家最后一点口粮逼出来；陈九想弄清粮仓里到底有没有粮。',
        whyNow: '旱情已经压了两个月，镇上开始有人卖儿卖女；粮税告示一贴，牙行的人当天就进了镇。',
        whyYou: '你跟着陈九讨饭，认得镇上每一条巷子；粮仓后墙的矮门，只有乞儿们知道怎么钻。',
        nextStep: '若没人去看，赵德会把征来的粮转卖给粮商；镇上交不上税的人家，孩子会被牙行带走抵账。',
        time: '粮税告示贴出当日傍晚', spot: 'city',
        evidence: ['粮仓墙头晒着的新谷', '告示上“加征三成”的朱印', '矮门草垫缝里漏出的发黄米粒'],
        refuse: '你没有去粮仓，当夜牙行就带走了镇口两户人家的孩子；陈九蹲在庙门口，半宿没说话。',
        roles: [
          { id: 'zhaode', name: '赵德', role: '县官' },
          { id: 'chenjiu', name: '陈九', role: '老乞丐' },
          { id: 'liangcang_shuli', name: '粮仓书吏', role: '粮仓书吏' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的县衙上头还有仙城坊司，赵德敢把官粮转卖，是因为坊司里有人分账；粮仓书吏袖口露出的玉牌，不是县衙的东西。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你夜里看过粮仓，知道仓里的陈米掺了多少沙；此刻赵德在告示上写“体恤百姓”，陈九往地上啐了一口。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你讨饭这些年，见过太多“加征”的告示；每贴一张，镇上就多几家锁门，牙行就多几辆空车。' }
        ],
        choices: [
          { label: '带着十几个乞儿坐到县衙门口敲碗', hint: '聚众敲碗', approach: 'favor', outcome: '碗声连成一片，赵德派人来赶，围观百姓却越聚越多；书吏只好先把告示卷了回去。', fx: { good: 6, heart: 1 }, costs: ['被衙役记了脸'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '夜里翻墙摸进粮仓，看看仓里到底堆的是什么', hint: '夜探粮仓', approach: 'evidence', outcome: '仓里堆的根本不是新粮，而是掺了沙的陈米；好粮早被赵德转卖给了粮商，账册就压在米袋底下。', fx: { insight: 3, heart: 1 }, costs: ['气血 -2'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '背着陈九往邻县走，先离开旱区', hint: '背九离旱', approach: 'exit', outcome: '你背着陈九往邻县走，一路上都是逃荒的人；陈九趴在你背上说，你走得再远，这世道也还是这样。', fx: {}, costs: [], months: 0 },
          { label: '借着月光把赵德转卖官粮的暗账抄在破布上', hint: '抄录暗账', approach: 'craft', outcome: '你抄下赵德的名字与粮商分成，又把账本按原样放回；怀里多了一块写满小字的破布。', fx: { insight: 4, heart: 1 }, costs: ['破布藏在怀里不敢丢'], months: 1, hidden: true }
        ]
      },
      {
        title: '水门暗渠', kind: 'conflict', tags: ['主线', '灾民', '城门'],
        text: '城门口挤满拖家带口的灾民，城门栓落了一半，城头的弓箭手已经搭箭。人群里有孩子哭，也有人拿石头去砸门板。\n\n陈九从人缝里挤到你身边，一把按住你抬起来的手：「别砸门。砸开了，箭就真落下来了。得让他们自己把门打开。」\n\n城墙根的水门暗渠被淤泥堵了半截，渠口铁栅锈得只剩两根。守城队正站在城头上，手一直按在刀柄上。',
        speaker: '陈九', say: '别砸门。砸开了，箭就真落下来了。得让他们自己把门打开。',
        who: '城外的灾民要进城讨一口活路，赵德下令关城门；守城队正夹在中间，既怕灾民冲进来，也怕箭一落事情闹大。',
        whyNow: '邻县灾民已经涌到城下，城门关了大半日；天快黑了，城下再挤一夜就要出人命。',
        whyYou: '你在城下讨过饭，认得水门暗渠的走向；陈九按住你的手，是要你别把事情做绝。',
        nextStep: '若没人开口，守城队正会按赵德的令放箭；城下的灾民也会拼死撞门。',
        time: '灾民围城当日黄昏', spot: 'city',
        evidence: ['城头上已经搭箭的弓手', '城墙根被淤泥堵了半截的水门暗渠', '人群里抱着孩子蹲着的妇人'],
        refuse: '你拉着陈九退开后，城头箭还是落了下来；城下哭喊声一片，城门到半夜才开了一条缝。',
        roles: [
          { id: 'chenjiu', name: '陈九', role: '老乞丐' },
          { id: 'shoucheng_duizheng', name: '守城队正', role: '守城队正' },
          { id: 'zaimin_lingtou', name: '灾民领头人', role: '灾民领头人' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'wudao' }, body: '武道天阶的城门由武盟把守，赵德那点衙役根本不够看；可武盟的人只认名帖，不认灾民，城头连个肯听人说话的人都没有。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你夜里探过粮仓，知道仓里堆着掺沙的陈米；此刻守城队正喊着“城中无粮”，你差点把这话喊回去。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你见过旱年逃荒的阵仗，知道人群一急就容易出人命；先稳住领头的，再谈开城门，才不至于让箭落到孩子头上。' }
        ],
        choices: [
          { label: '站到城下朝城头喊话，问仓里有粮为何不开门', hint: '喊城问粮', approach: 'favor', outcome: '城头士兵面面相觑，弓箭慢慢垂了下去；队正犹豫半晌，让人把城门开了一条缝。', fx: { good: 8, heart: 1 }, costs: ['被赵德记恨'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '带灾民从水门暗渠摸进城，直奔粮仓', hint: '暗渠引路', approach: 'migrate', outcome: '你带着灾民从暗渠摸进城，等赵德的人发现时，粮仓门口已经围满了人，守仓衙役拦不住。', fx: { good: 10, insight: 1, hp: -3 }, costs: ['气血 -3'], months: 1, factTypes: ['content:approach:migrate'] },
          { label: '退到人群后面，拉着陈九离开城门口', hint: '不沾围城', approach: 'exit', outcome: '你带着陈九挤出人群，身后城门被撞得咚咚响；箭始终没落下来，可门也没开。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '堂前旧契', kind: 'commission', tags: ['主线', '县衙', '旧契'],
        text: '县衙堂前的鼓被敲得震天响，赵德端坐堂上，惊堂木一拍：「刁民聚众，按律当杖。」\n\n陈九从人群里挤出来，怀里揣着一张发黄的旧契，一直走到堂前才停下：「赵大人，这张旧契上按着你的手印，要不要我当众念一念？」\n\n赵德的手停在惊堂木上，脸色一点点沉下去。堂外围观的人越挤越多，衙役的棍子横在门口。',
        speaker: '陈九', say: '赵大人，这张旧契上按着你的手印，要不要我当众念一念？',
        who: '赵德要拿聚众闹事的罪名压下灾民；陈九怀里那张旧契，记着赵德当年进京赶考的盘缠来历。',
        whyNow: '灾民已经闯进县衙，堂外围满百姓；赵德若不立刻压住，开仓的事就瞒不住了。',
        whyYou: '你带着灾民来到堂前，陈九肯把旧契拿出来；赵德也认出了你，知道你手里不止这一张纸。',
        nextStep: '若没人把旧契念出来，赵德会当场杖责带头的灾民；开仓放粮的事也会被压成一场闹剧。',
        time: '灾民闯衙当日上午', spot: 'city',
        evidence: ['陈九手里发黄的旧契', '赵德按在惊堂木上不动的手', '堂外越挤越多的围观百姓'],
        refuse: '你退到石阶下后，惊堂木又响了一声；陈九独自站在堂前，被衙役按着肩膀押去了后堂。',
        roles: [
          { id: 'zhaode', name: '赵德', role: '县官' },
          { id: 'chenjiu', name: '陈九', role: '老乞丐' },
          { id: 'yayi', name: '堂上衙役', role: '县衙衙役' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'taichu' }, body: '太初帝界的县衙把旧契当诏文看，赵德再横，也不敢当众撕一张按了手印的契；堂上衙役的棍子已经慢慢收了回去。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有从粮仓抄出的暗账，赵德在堂上每说一句“体恤”，你就多一分底气；陈九念旧契的声音也越来越响。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你讨饭这些年，认得县衙堂上每一张脸；赵德手按惊堂木时，你先看见他袖口沾着的新印泥，那是刚签过卖粮契的痕迹。' }
        ],
        choices: [
          { label: '接过旧契，当着满堂衙役大声念出来', hint: '当堂念契', approach: 'evidence', outcome: '旧契上写着赵德当年中举的盘缠是全县乞儿凑的；满堂衙役面面相觑，赵德脸色白得像纸。', fx: { good: 10, insight: 2, heart: -1 }, costs: ['赵德恨你入骨'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '抓起一把掺沙的陈米撒在堂前，让外面百姓看', hint: '撒米示众', approach: 'favor', outcome: '堂外围观百姓一片哗然，赵德拍案而起却压不住满街骂声，只好先签了开仓令。', fx: { good: 8, heart: 1 }, costs: ['开仓令只够撑十天'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把灾民拦在堂外，自己退到石阶下', hint: '不搅堂审', approach: 'exit', outcome: '你退到石阶下，堂里惊堂木又响了一声；陈九独自站在堂前，腰板挺得很直。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '仪仗临门', kind: 'consequence', tags: ['主线', '按察使', '通缉'],
        text: '府城的仪仗停在县衙门前，按察使带着一队兵丁下马。他先不问粮仓，只让衙役把几个带头的灾民押出来。\n\n「聚众开仓，按律就是妖言惑众。」按察使扫了一眼人群，「带头的先押起来，其余人散了。」\n\n赵德站在按察使身后，垂着手，嘴角却有一点藏不住的松快。陈九被衙役拦在外圈，朝你摇了摇头。',
        speaker: '按察使', say: '聚众开仓，按律就是妖言惑众。带头的先押起来，其余人散了。',
        who: '按察使要先把带头的人押走，把事压下去；赵德想借按察使的手把开仓的账全推到你头上。',
        whyNow: '开仓放粮惊动了府城，按察使当日到县；若让他把带头的灾民押走，粮仓的事就再没人敢提。',
        whyYou: '你是带灾民闯衙的人，暗账或旧契在你手里；按察使的人已经记住了你的脸。',
        nextStep: '若没人把暗账递上去，带头的灾民会被押去府城；赵德会趁机把开仓的事写成你煽动刁民。',
        time: '按察使到县当日下午', spot: 'city',
        evidence: ['县衙门前府城的仪仗', '被衙役押出来的几个灾民', '赵德垂在身侧微微发颤的手'],
        refuse: '你带着陈九退出前街后，带头灾民被押去了府城；赵德当夜在县衙摆了酒，粮仓的账重新封了箱。',
        roles: [
          { id: 'ancha_shi', name: '按察使', role: '府城按察使' },
          { id: 'zhaode', name: '赵德', role: '县官' },
          { id: 'chenjiu', name: '陈九', role: '老乞丐' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的按察使背后是仙城坊司，赵德能压住奏折，靠的就是坊司里那点香火情；按察使腰牌上的府城印记，也带着仙城坊司的边纹。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有赵德转卖官粮的暗账，按察使刚下马，你就看清他腰牌上的府城印记，知道这东西递对了人；陈九也在人群里朝你点头。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你讨饭这些年，见过府城来的官，知道他们未必向着百姓，却最怕案子压不住；按察使下马先看围观人数，说明他心里也在掂量。' }
        ],
        choices: [
          { label: '把赵德转卖官粮的暗账递到按察使马前', hint: '递账揭贪', approach: 'evidence', outcome: '按察使翻了两页，脸色越来越沉，当场命人把赵德押了下去；几个灾民也被放了出来。', fx: { insight: 3, good: 8 }, costs: ['暗账交了出去，手里再无凭据'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '站在按察使马前，把粮仓掺沙的事从头到尾说一遍', hint: '当街理论', approach: 'favor', outcome: '围观百姓跟着喊，按察使骑虎难下，只好先放了人，却把案子压着不报。', fx: { good: 8, heart: 1, hp: -2 }, costs: ['气血 -2', '按察使记下你'], months: 1, factTypes: ['content:approach:favor'] },
          { label: '把陈九拉到人群后头，悄悄退出县衙前街', hint: '退出前街', approach: 'exit', outcome: '你带着陈九拐进小巷，身后按察使的兵丁开始驱散人群；被抓的灾民被押着往府城方向走。', fx: {}, costs: [], months: 0 },
          { label: '带几个年轻乞儿夜里摸进临时牢棚，把被抓的灾民劫出来', hint: '夜劫牢棚', approach: 'strength', outcome: '你们砸开牢棚放走了人，却被巡夜兵丁撞个正着；按察使大怒，贴出告示要拿你，赵德趁机把开仓的账全推到你头上。', fx: { atk: 4, heart: 1, hp: -4 }, costs: ['被按察使通缉', '连累陈九躲藏'], months: 1, fail: true, factTypes: ['content:approach:strength'] }
        ]
      },
      {
        title: '驿站压折', kind: 'rumor', tags: ['主线', '奏折', '进京'],
        text: '府城驿站的告示栏贴了三个月，赵德的案子一直写着“待查”。陈九打听到，奏折进京后就没再出来。\n\n「赵德在京城有靠山，可京城也不是他一个人的。」他蹲在驿站墙根下，把手里的干饼掰成两半，大的那半递给你，「折子递不上去，那就让人自己走上去。路远，得早点动身。」\n\n驿站驿丞正在门口打瞌睡，桌角压着一封没寄出的公文。',
        speaker: '陈九', say: '折子递不上去，那就让人自己走上去。路远，得早点动身。',
        who: '陈九想让你把案子递到京城，别再等府城回音；驿丞只求多一事不如少一事，桌角的公文已经压了半月。',
        whyNow: '案子在府城压了三个月，赵德在京城的人把旱灾奏折都压在了案底；再等下去，开仓的事就凉了。',
        whyYou: '你手里有旧契与暗账，又是全县乞儿都认得的人；陈九说这趟路，只有你走得动。',
        nextStep: '若没人进京，赵德会官复原职；带头开仓的灾民会在府城大牢里过完这个冬天。',
        time: '案子压下三个月后的清晨', spot: 'road',
        evidence: ['告示栏上写了三个月的“待查”', '驿站桌角压了半月的公文', '陈九掰开的两半干饼'],
        refuse: '你把旧契交给驿丞后留在县里，奏折又被压了三个月；赵德重新坐回县衙，告示栏上的“待查”换成了“查无实据”。',
        roles: [
          { id: 'chenjiu', name: '陈九', role: '老乞丐' },
          { id: 'lao_yushi', name: '老御史', role: '都察院御史' },
          { id: 'yizhan_yicheng', name: '驿丞', role: '驿站驿丞' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { world: 'taichu' }, body: '太初帝界的京城认诏文不认人，没有落款的奏折递进去，连御案都上不了；陈九说那就让百姓的万民书按满手印，比落款还重。' },
          { id: 'v_fact', when: { fact: 'content:approach:evidence' }, body: '你手里有赵德暗账的抄本，陈九说都察院的老御史当年受过乞儿一顿饭的恩，最恨贪官拿灾民抵账；这人情还能用一次。' },
          { id: 'v_state', when: { ageMin: 180 }, body: '你走过旱区一路，见过逃荒的人怎么倒在山道上；陈九把干饼递过来时，你知道这趟进京不只是为了一县之事。' }
        ],
        choices: [
          { label: '揣着旧契与暗账，一路讨饭进京告御状', hint: '讨饭进京', approach: 'migrate', outcome: '你走了四个月，鞋底磨穿三双；到京城时怀里那卷旧契被汗浸得发软，字还认得清。', fx: { good: 6, hp: -4, insight: 1 }, costs: ['气血 -4'], months: 2, factTypes: ['content:approach:migrate'] },
          { label: '在进京路上联络各地灾民，把赵德的事一路讲过去', hint: '沿路聚民', approach: 'favor', outcome: '到京城时，你身后已经跟了三百多个要讨说法的百姓；城门口的守军都看直了眼。', fx: { good: 10, heart: -1, insight: 1 }, costs: ['队伍越大越难藏'], months: 2, factTypes: ['content:approach:favor'] },
          { label: '把旧契与暗账交给驿丞，托他递去府城，自己留在县里', hint: '托付驿丞', approach: 'exit', outcome: '你把东西交出去，回到县里照旧帮人挑水；驿丞后来捎来一句话，说折子又压下了。', fx: {}, costs: [], months: 0 }
        ]
      },
      {
        title: '金阶万民书', kind: 'consequence', tags: ['主线', '京城', '万民书'],
        text: '金銮殿外的石阶被日头晒得发白，你穿着补丁旧衣跪在阶下，怀里那卷万民书被汗浸透。\n\n陈九站在人群里朝你点了点头，老御史在殿上替你递了折子。殿前侍卫按刀立着，目光一直落在你怀里那卷东西上。\n\n「殿上认不认，是他们的脸面；咱们把话说到这儿，是咱们的骨气。」陈九的声音从人群里传过来。',
        speaker: '陈九', say: '殿上认不认，是他们的脸面；咱们把话说到这儿，是咱们的骨气。',
        who: '老御史在殿上替你递了折子，殿上还没人开口；陈九与沿途灾民站在阶下，等你把万民书念出来。',
        whyNow: '万民书已经递到殿前，殿上今日必须给个说法；再拖下去，折子又会被压回案底。',
        whyYou: '你从破庙一路走到金銮殿前，万民书在你怀里；陈九与老御史都只认你开口。',
        nextStep: '若你不念，殿上会以“布衣闹殿”把万民书退回；赵德一党也会趁机反咬一口。',
        time: '进京第四个月清晨', spot: 'city',
        evidence: ['怀里被汗浸透的万民书', '老御史递进殿去的折子', '陈九在人群里朝你点的那一下头'],
        refuse: '你没有开口，万民书被侍卫收走；殿上传来“退回原籍”四个字，陈九在人群里慢慢蹲了下去。',
        roles: [
          { id: 'chenjiu', name: '陈九', role: '老乞丐' },
          { id: 'lao_yushi', name: '老御史', role: '都察院御史' },
          { id: 'dianqian_shiwei', name: '殿前侍卫', role: '殿前侍卫' }
        ],
        requires: [], excludes: [], cooldown: 6,
        variants: [
          { id: 'v_world', when: { worldType: '修仙' }, body: '修仙界的金銮殿后头还坐着仙城来的使者，殿上开口前先看了使者一眼；老御史把折子往前推了推，手指微微发白。' },
          { id: 'v_fact', when: { fact: 'content:approach:favor' }, body: '你沿路聚来的三百多个灾民站在殿外广场上，没人喊叫，只齐刷刷跪着；殿前侍卫的手一直没离开刀柄。' },
          { id: 'v_state', when: { ageMin: 240 }, body: '你从草堆一路跪到这里，见过太多人在权势面前低头；陈九说骨气这东西，跪着也能有。' }
        ],
        choices: [
          { label: '把万民书举过头顶，一条条念出旱灾与粮仓的实情', hint: '举书陈情', approach: 'evidence', outcome: '殿上终于有人开口：传旨，开仓、免债、查赵德一党；石阶下的百姓跪成一片。', fx: { good: 14, insight: 3, heart: -1 }, costs: ['从此被推到风口浪尖'], months: 1, factTypes: ['content:approach:evidence'] },
          { label: '婉拒官职，只求回乡办义学教穷孩子识字', hint: '求办义学', approach: 'craft', outcome: '你什么官都没要，只求在乡里办义学；后来义学里走出的孩子，有的做了官，有的回来接着教书。', fx: { good: 12, insight: 2, lifespan: 8 }, costs: ['留在乡里，不再问朝堂事'], months: 1, factTypes: ['content:approach:craft'] },
          { label: '把万民书交给老御史，转身走下石阶，带陈九回破庙', hint: '转身回庙', approach: 'exit', outcome: '你没留在京城，带着陈九回到破庙；你把破庙修了修，门口挂上一块旧木牌：有饭同吃。', fx: {}, costs: [], months: 0 }
        ]
      }
    ],
    endings: [
      { endingId: 'end_qi_gai_tian_zi', title: '布衣天子', text: '你从破庙草堆一路走到金銮殿前，把万民书举过头顶，一条条念出旱灾、粮仓与旧契的实情。旨意当天下来，开仓、免债、查赵德一党；史书上记了你一个“布衣天子”的名号，街边的乞儿却说，你本来就是他们里头的人。' },
      { endingId: 'end_ru_dao_ji_shi', title: '义学灯明', text: '你没要官印，也没留在京城，只求回乡办一间义学。第一年只有七个孩子，后来有的做了官，有的回来接着教书；破庙门口那盏灯，总亮到很晚，路过的人都知道里头有人在认字。' },
      { endingId: 'end_hong_chen_wen_xin', title: '有饭同吃', text: '你把万民书留在京城，带着陈九回到破庙，把漏雨的屋顶补好，门口挂上一块旧木牌，写着“有饭同吃”。来吃饭的人越来越多，破庙渐渐成了半条街最热闹的地方，谁家有难处都愿意来这儿说一声。' }
    ],
    failEnding: { endingId: 'end_fan_ren_zhong_lao', title: '通缉布衣', text: '你带人劫了牢棚，按察使的告示贴满城门，只好带着陈九躲进深山。多年后旱灾过去，你回到镇上，街口敲碗的孩子换了新面孔，没人认得出当年那个带头敲碗的乞儿。' }
  }
];
