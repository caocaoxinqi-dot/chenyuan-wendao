(function(){
'use strict';
const V55Story = window.V55Story;

function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function pickBy(seed, key, list){ return list[Math.floor(unit(seed, key) * list.length) % list.length]; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

const REGIONS = [
  {id:'qingshi', name:'青石镇', place:'青石镇', terrain:'河谷', sound:'石磨在隔壁转得很慢', smell:'灶膛里新柴带着潮气', landmark:'镇口那棵系满红绳的老槐'},
  {id:'linhe', name:'临河渡', place:'临河渡', terrain:'水岸', sound:'船板一下一下碰着木桩', smell:'河泥和鱼篓的腥气从门缝钻进来', landmark:'渡口那盏终夜不灭的旧风灯'},
  {id:'heishan', name:'黑山坳', place:'黑山坳', terrain:'山坳', sound:'风穿过松针像细碎的雨', smell:'松脂与冷土混在一起', landmark:'半山腰那块被雷劈开的青石'},
  {id:'luoyan', name:'落雁关', place:'落雁关', terrain:'边关', sound:'城头号角隔着土墙传来', smell:'马料和铁锈沾在风里', landmark:'关门外一道被车辙磨亮的石坡'},
  {id:'wudong', name:'雾洞寨', place:'雾洞寨', terrain:'山寨', sound:'木楼底下有人踩着石阶上下', smell:'湿苔和晒干的药草一同发苦', landmark:'寨门内那面裂了缝的铜鼓'},
  {id:'baiyan', name:'白盐滩', place:'白盐滩', terrain:'盐滩', sound:'盐车碾过碎石一路吱呀', smell:'咸风晒得人舌根发紧', landmark:'滩边一排用旧船板搭起的棚屋'},
  {id:'qinghe', name:'清河集', place:'清河集', terrain:'集市', sound:'早市木门一扇接一扇推开', smell:'热汤、草鞋和牲口的气味挤在巷口', landmark:'石桥头那间门板掉了一角的茶铺'},
  {id:'zhulin', name:'竹溪坞', place:'竹溪坞', terrain:'竹坞', sound:'竹叶上的水珠滴进石槽', smell:'新剖竹篾带着清苦的汁气', landmark:'屋后那条只容一人走的竹桥'},
  {id:'chishui', name:'赤水驿', place:'赤水驿', terrain:'驿道', sound:'驿马在槽边甩着铃铛', smell:'尘土被日头烤得发暖', landmark:'官道旁那块刻着旧里程的石碑'},
  {id:'yunmeng', name:'云梦泽', place:'云梦泽', terrain:'泽畔', sound:'芦苇深处有不知名的水鸟低鸣', smell:'水草和腐叶在雾气里发酵', landmark:'泽边那座只剩半边屋顶的渔棚'},
  {id:'xuepo', name:'雪坡村', place:'雪坡村', terrain:'雪原', sound:'檐下冰凌断了一截，落在雪里没有回声', smell:'松木炭火和冻肉的味道贴着门帘', landmark:'村口那口冒着白气的温泉井'},
  {id:'gucheng', name:'古陈城', place:'古陈城', terrain:'旧城', sound:'更夫拖着长音从巷子尽头走过', smell:'旧书、灯油和雨后青砖的味道叠在一起', landmark:'南巷尽头一扇钉着铜钉的黑漆门'}
];

const FAMILIES = [
  {id:'lantern', name:'灯铺人家', work:'父亲糊灯，母亲替邻里缝冬衣', object:'一盏总留到最后的旧纱灯', goal:'把欠灯纸铺的账还清', resource:'半筐灯芯', pressure:'灯油涨了价，铺里不敢多点一盏', birth:'你被一双沾着浆糊的手托在灯下，耳边是竹篾轻响。', daily:'你常趴在柜台边看父亲把一张薄纸糊成圆月。'},
  {id:'herb', name:'药农人家', work:'祖父母守三畦药圃，父亲替镇上的药铺送草', object:'一只缺口的青瓷药臼', goal:'凑够今冬买药种的钱', resource:'一包晒干的青灵草', pressure:'一场倒春寒冻坏了半畦药苗', birth:'母亲身上有晒过草药的苦香，床头放着捣了一半的药臼。', daily:'你学会用舌尖分辨甜草根和苦草根。'},
  {id:'ferry', name:'渡口船家', work:'一家人靠一条旧乌篷船摆渡', object:'船头那根磨得发亮的竹篙', goal:'在汛期前修好船底', resource:'半罐桐油', pressure:'上游有人要截断旧渡口', birth:'船篷外水声拍着木舷，祖母把襁褓系在旧铜扣旁。', daily:'你听着竹篙点水的声音学会辨认河道的深浅。'},
  {id:'smith', name:'炉匠人家', work:'父亲打铁，母亲替人修农具', object:'一把缺了角的铁钳', goal:'打出一件能镇住铺面的活计', resource:'两块粗玄铁', pressure:'镇上来了新铁行，旧炉子的火快断了', birth:'炉膛里的余火映红窗纸，铁锤停在砧板上等你睡熟。', daily:'你常蹲在炉边看火星落进灰里。'},
  {id:'scribe', name:'账房人家', work:'父亲替商行记账，母亲替人写家书', object:'一把缺珠的算盘', goal:'查清一笔被涂改的旧账', resource:'半瓶墨和几张旧纸', pressure:'商行掌柜要父亲替一笔坏账认错', birth:'油灯下算盘珠子轻轻碰撞，父亲把一纸契书压在你枕边。', daily:'你先认得账本上的数目，后来才写自己的名字。'},
  {id:'caravan', name:'行商人家', work:'父母跟着商队走南闯北', object:'一只没有拆完的货箱', goal:'赶在封路前把货送到下一城', resource:'一小袋碎灵石', pressure:'货箱里少了一味客人托付的药材', birth:'屋里堆着没拆完的货箱，母亲把你放在最软的一只包袱上。', daily:'你闻着不同地方带回来的尘土味，记住许多陌生的地名。'},
  {id:'fisher', name:'江畔渔家', work:'父亲撒网，母亲补网，奶奶晒鱼干', object:'一张补了七次的旧渔网', goal:'赶在潮水变向之前修好船桨', resource:'两尾风干的银鱼', pressure:'水里近来总有渔网扯不上来的重物', birth:'窗外芦苇沙沙响，父亲把刚补好的网晾在你头顶的竹竿上。', daily:'你看着水光从船篷缝里一晃一晃地挪到脚边。'},
  {id:'herder', name:'草场牧户', work:'家里养着十几头羊，母亲会用羊毛换盐', object:'一只声音发闷的旧牧铃', goal:'把走散的领头羊找回来', resource:'一小卷羊毛绳', pressure:'草场边界新立了别人的木桩', birth:'毡帐外羊铃零零散散地响，祖母用羊毛毡把你裹紧。', daily:'你听见牧铃便知道哪只羊离群了。'},
  {id:'miner', name:'矿工人家', work:'父亲下矿，母亲替矿上筛碎石', object:'一盏罩着铁丝的矿灯', goal:'在矿道塌方前攒够搬家的钱', resource:'一块带凉意的青矿石', pressure:'矿主压着三个月的工钱不发', birth:'父亲刚从矿上回来，衣袖里还带着石粉的凉气，他不敢伸手抱你。', daily:'你熟悉矿灯里那一点摇晃的黄光。'},
  {id:'storyteller', name:'说书人家', work:'父亲在茶肆说书，母亲替人抄话本', object:'一块被手心磨圆的醒木', goal:'把一段没人肯信的旧事讲给满堂听', resource:'半册缺页话本', pressure:'茶肆老板要父亲改掉一段得罪人的故事', birth:'醒木在桌上轻轻一响，父亲压低嗓子讲到你降生这一夜。', daily:'你听着满堂喝彩和喝倒彩，慢慢学会分辨哪句话是真。'},
  {id:'weaver', name:'织坊人家', work:'母亲织布，父亲替染坊挑水', object:'一架缺了半根梭子的旧织机', goal:'在入秋前交出一匹不漏线的布', resource:'两尺靛蓝粗布', pressure:'染坊欠着工钱，还嫌布匹颜色不匀', birth:'织机吱呀一声停了，母亲把刚裁下的软布垫在你身下。', daily:'你看着线团在梭子之间来回，听母亲数着经纬。'},
  {id:'tea', name:'茶棚人家', work:'一家人守着官道边的茶棚，迎来送往', object:'一只磕掉口沿的粗陶壶', goal:'弄清连日来哪位客人总在半夜出城', resource:'一包陈茶', pressure:'有人在茶棚里留下了一只不肯认领的匣子', birth:'茶炉咕嘟作响，母亲抱着你从一群赶路人的低声议论中穿过。', daily:'你从客人留下的鞋泥和口音里猜他们从哪里来。'},
  {id:'hunter', name:'猎户人家', work:'父亲设套，母亲鞣皮，家里不养闲人', object:'一把系着红布条的旧猎刀', goal:'找到咬伤猎犬的那头灰兽', resource:'一小瓶伤药', pressure:'山里的兽群这些天往村边挪了半里', birth:'门后挂着风干的兽皮，父亲把沾雪的猎刀放到你够不着的高处。', daily:'你学会看雪地上的脚印，也学会听见林子先安静下来。'},
  {id:'teacher', name:'蒙馆人家', work:'父亲教蒙童识字，母亲替人誊写信件', object:'一只装着半截粉笔的木匣', goal:'让蒙馆撑过这个没有束脩的月', resource:'三张写了字的旧纸', pressure:'县里要收回蒙馆那间漏雨的屋子', birth:'屋里传来蒙童拖长调子的读书声，父亲把你抱到窗边晒了一会儿太阳。', daily:'你把旧纸上的墨字当成画，一笔一笔描在桌面上。'}
];

const CIRCUMSTANCES = [
  {id:'clear', name:'米缸尚满', text:'这一季田里收成稳，灶上能见着白米。', resource:'两斗新米', cost:'家里被邻里盯上了这份宽裕', goal:'守住这份不声张的安稳'},
  {id:'tight', name:'青黄不接', text:'旧粮吃到见底，母亲把一枚铜钱掰成两半花。', resource:'半袋粗粮', cost:'你从小便知道家里每一口吃食都记在账上', goal:'替家里省出一笔过冬钱'},
  {id:'guest', name:'远客借宿', text:'你出生那夜有陌生客人借宿，临走留下一个旧布包。', resource:'一只封着蜡的布包', cost:'客人说三年后会回来取，家里人不敢打开', goal:'弄清布包里究竟装着什么'},
  {id:'festival', name:'灯会喧闹', text:'你出生时正赶上镇上的灯会，鼓声穿过两条街。', resource:'一只纸扎小灯', cost:'热闹散后，家里多欠了一笔灯油钱', goal:'在下一场灯会前还清欠账'},
  {id:'debt', name:'旧账压柜', text:'柜底压着一张药铺的欠条，父亲每晚都要摸一摸柜门。', resource:'半瓶止咳药', cost:'讨账的人已经来过两回', goal:'在入冬前还清旧账'},
  {id:'feud', name:'两家旧怨', text:'两家为一道田埂争了十几年，你降生时对方却送来一篮鸡蛋。', resource:'一篮还温着的鸡蛋', cost:'这份示好让族里人起了疑心', goal:'查清对方为何忽然低头'},
  {id:'temple', name:'山庙旧签', text:'母亲临盆前去山庙求过签，庙祝把签文折得很小，不让她当场看。', resource:'一枚褪色的平安符', cost:'签文背面写着一个你不该去的地名', goal:'长大以后亲自去问清那支签'},
  {id:'flood', name:'大水漫堤', text:'河水漫过堤岸，家里把你放进木盆，才熬过那一夜。', resource:'一只修补过的木盆', cost:'大水冲走了半间柴房，也留下一身怕水的毛病', goal:'弄明白堤上那道新裂口是谁挖开的'},
  {id:'fire', name:'邻巷失火', text:'隔墙那场火把半边天映红，父亲抱着你跑到井边，天亮才敢回家。', resource:'一只被烟熏黑的铁盒', cost:'母亲的手背留下了一道疤', goal:'查清火是从谁家柴垛先起的'},
  {id:'snow', name:'大雪封门', text:'大雪把门槛埋了半尺，接生婆在屋里守了两天两夜。', resource:'一坛腌菜', cost:'家里错过了年前最后一场集市', goal:'在雪化前找到进山的路'},
  {id:'wanderer', name:'游方郎中', text:'一位游方郎中在檐下避雨，顺手替母亲接了生，却不肯收诊金。', resource:'一张写着药方的黄纸', cost:'郎中留下话，说你的脉象日后会招来麻烦', goal:'弄懂黄纸最后那味药'},
  {id:'tax', name:'催租上门', text:'你还没睁稳眼，门外就有人拍着门板催租。', resource:'一只藏起来的钱袋', cost:'父亲为了拖延租期，答应了替人跑一趟远路', goal:'等父亲平安回来'},
  {id:'omen', name:'古井夜响', text:'村口古井半夜响了三声，像有东西在井底敲石壁。', resource:'一块从井边捡回的湿青石', cost:'族里老人不许任何人再靠近那口井', goal:'弄明白井底究竟有什么'},
  {id:'quiet', name:'无声清晨', text:'你出生那天清晨格外安静，连平日最吵的狗都没有叫。', resource:'一束晒干的艾草', cost:'家里人总觉得这份安静不像吉兆', goal:'找出狗不叫的原因'}
];

const OPENINGS = [
  {id:'hold', structure:'先失去一件熟悉物件，再被家人重新抱起', goal:'留住身边最暖的那双手', obstacle:'家里正忙着应付眼前的急事', turn:'一件旧物在混乱中裂开', cost:'家人分给你的注意力被急事夺走', verb:'攥住衣襟', detail:'你听见母亲一遍遍数着屋里的东西，最后少了一件常用的器具。'},
  {id:'sound', structure:'先听见争执，再被一个陌生人安抚', goal:'弄清门外争执的人在找什么', obstacle:'屋里没有人愿意把话说全', turn:'争执声忽然停在门槛外', cost:'家人替你应下了一个含糊的承诺', verb:'侧耳去听', detail:'门外的脚步声来回走了三趟，每次都停在同一个地方。'},
  {id:'gift', structure:'一件不该出现的礼物被送进家门', goal:'守住这份来路不明的礼物', obstacle:'家里有人坚持要把东西退回去', turn:'送礼的人没有留下姓名', cost:'收下礼物便欠下了一笔说不清的人情', verb:'抓住布角', detail:'那只包袱放在灶台边，谁也没有先伸手去解。'},
  {id:'errand', structure:'一场急事把大人全都叫走', goal:'在大人回来前弄懂发生了什么', obstacle:'屋里只剩年迈的亲人看着你', turn:'有人从后窗递进来一句口信', cost:'大人错过了你出生后的第一个清晨', verb:'望着门缝', detail:'门板开合了三次，每一次都带进来不同的脚步声。'},
  {id:'secret', structure:'家人藏起一件东西，却让你看见了边角', goal:'知道那件东西为何不能见光', obstacle:'所有大人都在你面前闭口不谈', turn:'藏东西的人发现你正睁着眼', cost:'你太早被卷进了大人的秘密', verb:'盯住柜缝', detail:'柜门合上前，你看见一截褪色的红绳从里面垂下来。'},
  {id:'debt', structure:'讨账的人先到，接生的人后到', goal:'让家里撑过这一天', obstacle:'能拿出去换钱的东西已经不多', turn:'讨账的人看见襁褓后忽然改了期限', cost:'家里因此答应了一个更难的差事', verb:'握紧小拳', detail:'算盘声停了一阵，讨账的人低头看了你很久。'},
  {id:'weather', structure:'一场风雨把所有人困在同一间屋里', goal:'听清风雨里那点不寻常的动静', obstacle:'雨声和争吵声盖住了外头的脚步', turn:'屋后传来一声不属于风雨的撞击', cost:'家里的屋顶漏了，粮食受了潮', verb:'朝窗纸伸手', detail:'雨水沿着窗纸往下爬，把外头的人影拖成一条细线。'},
  {id:'visitor', structure:'一个不该在此时出现的人敲了门', goal:'记住来人的样子', obstacle:'来人只肯站在檐下，不肯进屋', turn:'来人放下一句话便转身离开', cost:'那句话让家里整夜没有熄灯', verb:'睁大眼睛', detail:'檐下的影子很长，鞋底沾着不属于本地的黄泥。'},
  {id:'animal', structure:'一只动物先发现了异常，大人随后才反应过来', goal:'看清那只动物在怕什么', obstacle:'没有人把它的叫声当回事', turn:'它咬住一件衣服往门外拖', cost:'那件衣服被撕坏，家里因此起了争执', verb:'跟着转头', detail:'它先是低声呜咽，随后用爪子一遍遍刨着门槛。'},
  {id:'market', structure:'热闹的市声里混进一句不该被听见的话', goal:'分辨那句话是谁说的', obstacle:'叫卖声把每个字都切得零零碎碎', turn:'说话的人忽然收了声', cost:'家里因为停下来听而错过了一桩买卖', verb:'循声望去', detail:'竹筐碰在一起的响声里，有个声音把同一个地名念了两遍。'},
  {id:'night', structure:'半夜灯火忽然亮起，所有人以为天已经亮了', goal:'知道是谁在半夜点灯', obstacle:'点灯的人不肯说是为了等谁', turn:'灯芯烧出一截异样的颜色', cost:'那一夜之后家里多了一笔灯油开销', verb:'盯着火光', detail:'灯影在墙上晃了很久，照出一只没有落锁的箱子。'},
  {id:'choice', structure:'两件同样要紧的事同时找上门，家里只能先顾一件', goal:'知道被放下的那件事后来怎样了', obstacle:'大人没有余力同时顾全两边', turn:'被放下的那件事在夜里自己找回来', cost:'家里从此欠下另一边一份人情', verb:'伸手碰了碰空处', detail:'母亲抱着你走到门口又停下，最终转身去了另一边。'}
];

const SCENES = [
  {id:'courtyard', name:'院里老树', sound:'院角老树被风推得沙沙响，枝影在窗纸上慢慢晃。', smell:'灶间飘来米汤的甜气，夹着一点潮木味。', touch:'襁褓晒过太阳，贴着脸颊暖而软。', sight:'窗纸外有一线天光，屋檐下挂着新编的草绳。'},
  {id:'room', name:'低矮厢房', sound:'梁上偶尔落下一粒灰，屋里的人说话都放得很轻。', smell:'旧被褥和灯油的味道挤在一起。', touch:'母亲的手掌托着后颈，指腹有细小的裂口。', sight:'床头摆着一只缺口的陶碗，碗沿还冒着热气。'},
  {id:'boat', name:'乌篷船舱', sound:'水一下一下拍着船帮，竹篙在舱外轻轻磕碰。', smell:'湿木、鱼腥和河草的气味混在一处。', touch:'船身轻晃，像一只慢慢摇着的摇篮。', sight:'篷缝漏进来一条亮水光，照着舱底的旧铜扣。'},
  {id:'shop', name:'铺面后屋', sound:'前头有人翻动货筐，门板被风顶得轻响。', smell:'草纸、浆糊和热汤的味道叠在门帘后。', touch:'柜台边垂下的布角蹭过你的手背。', sight:'货架最高处放着一只不许小孩碰的木匣。'},
  {id:'hill', name:'山脚土屋', sound:'风从松林里下来，吹得屋檐下的柴枝互相碰撞。', smell:'湿苔和柴火烟混成一股冷味。', touch:'炕席有些扎手，襁褓却裹得很紧。', sight:'门外一条石阶一直通向看不见顶的山路。'},
  {id:'pass', name:'关城土屋', sound:'远处号角拖着长音，城门开合时传来沉闷的木头声。', smell:'尘土、马料和铁器被日头晒热。', touch:'风吹过窗缝，襁褓外沿有一点凉。', sight:'墙上挂着一张卷起一角的旧地图。'},
  {id:'stockade', name:'木楼火塘', sound:'楼下有人踩过木梯，火塘里的柴轻轻爆了一声。', smell:'烟熏的腊肉和苦药草一起悬在梁上。', touch:'背篓里的毡子又厚又暖。', sight:'火塘边摆着一只刻满旧痕的竹筒。'},
  {id:'salt', name:'盐棚草席', sound:'远处盐车碾过碎石，棚顶草席被风掀得扑扑响。', smell:'咸风从门缝钻进来，舌尖都发干。', touch:'草席下垫着粗布，背上微微发痒。', sight:'门边立着半袋粗盐和一把断了齿的木耙。'},
  {id:'inn', name:'驿道客屋', sound:'隔壁有人卸下行囊，杯盏在桌上碰出清脆一声。', smell:'陈茶和尘土的味道混着夜里的凉气。', touch:'厚被压得人动不了，只露一张脸在外头。', sight:'窗下摆着一只贴了封条的旧箱。'},
  {id:'snow', name:'雪夜毡帐', sound:'雪压弯了帐杆，远处有羊铃断断续续地响。', smell:'松炭和奶皮子的暖味贴在鼻尖。', touch:'羊毛毡有些刺痒，却把冷风挡在外头。', sight:'帐帘缝里能看见一小块蓝得发亮的天。'}
];

const OMENS = [
  {id:'none', name:'无兆', weight:24, text:'窗外只有寻常的风声，没人提起什么异样。', effect:'家中把这一夜当作普通日子'},
  {id:'rain', name:'檐雨忽止', weight:12, text:'檐雨落了一夜，天快亮时忽然停了，院里的水洼还在轻轻发颤。', effect:'有人把门开了一条缝，说这是远方要来客的兆头'},
  {id:'dog', name:'群犬望月', weight:11, text:'村里几条狗同时朝后山叫，叫声却在半途齐齐收住。', effect:'父亲把门闩重新推紧，整夜没有睡实'},
  {id:'lamp', name:'灯芯结花', weight:11, text:'灯芯烧出一朵小小的白花，火苗朝没有风的方向偏了一下。', effect:'母亲把灯挪近襁褓，又很快挪开'},
  {id:'bell', name:'远寺钟声', weight:10, text:'山那边传来一声很远的钟响，数到三下便断了。', effect:'祖母摸了摸你的额头，说听见钟声的人要记住回家的路'},
  {id:'snow', name:'六月飞雪', weight:7, text:'门外忽然飘下几片薄雪，落在石阶上就化成了水。', effect:'家里人把这场雪当成不祥，谁也没有声张'},
  {id:'bird', name:'白鸟撞窗', weight:8, text:'一只白鸟撞在窗纸上，扑腾两下又飞进了灰蒙蒙的天里。', effect:'窗纸留下一个很小的洞，正对着你睡的地方'},
  {id:'well', name:'古井起雾', weight:8, text:'村口古井冒出一线白雾，雾贴着地面走到门前才散。', effect:'族里的老人连夜去井边压了一块青石'},
  {id:'star', name:'孤星坠檐', weight:6, text:'天边一颗孤星亮了一下，像从极高处落到了屋檐后面。', effect:'父亲在院里站了很久，回来时鞋上全是露水'},
  {id:'stargate', name:'星门一瞬', weight:1, text:'北天忽有一线银光横过夜空，像一座极远的门开了一瞬，很快又合上。', effect:'大人们只当是流萤，谁也没想到这一眼会被记进命里'}
];

const FIRST_ARCS = [
  {id:'stranger', name:'门外的陌生人', goal:'弄清门外来客究竟要找谁', conflict:'来客只肯对襁褓里的你说话，家里人却坚持把他赶走', stake:'一桩关于你身世的旧事', ally:'护着你的年长亲人', rival:'鞋底沾着黄泥的来客', seed:'门外响起三下很轻的敲门声。'},
  {id:'debt', name:'一纸旧账', goal:'把压在柜底的旧账翻出来看清', conflict:'讨账的人改口要带走家里最值钱的东西', stake:'家里仅剩的一件传家物', ally:'肯替你作保的邻里', rival:'拿着旧契的账房', seed:'柜底那张旧契被翻出来，落款处空着一个名字。'},
  {id:'illness', name:'一场无名热', goal:'找出让家里人心慌的病因', conflict:'镇上的大夫说法各不相同，药铺却只肯卖最贵的药', stake:'亲人的性命与家中积蓄', ally:'认得山草药的长辈', rival:'坐地起价的药铺伙计', seed:'屋里有人夜里发起热来，额头烫得像刚出炉的陶碗。'},
  {id:'flood', name:'堤上新裂口', goal:'查清堤岸上那道新裂口是谁挖的', conflict:'村里人急着堵水，没有人愿意听一个孩子看见的事', stake:'整个村子的田地和屋子', ally:'愿意跟你去看堤岸的同伴', rival:'不肯承认夜里出过门的人', seed:'大人们天不亮就扛着木桩往河边跑。'},
  {id:'secret', name:'柜中旧物', goal:'知道柜里那件旧物为什么不能见光', conflict:'家里人把钥匙藏了起来，却有人夜里来翻柜子', stake:'一段被故意抹掉的家族往事', ally:'偷偷把钥匙留给你的老人', rival:'夜里翻柜子的黑影', seed:'柜门上的铜锁夜里响了两声，第二天却没有人承认动过它。'},
  {id:'animal', name:'伤人的灰兽', goal:'找到咬伤猎犬的灰兽', conflict:'村里人主张封山，家里却有人在夜里偷偷给山边留食', stake:'山里与村子之间那条旧约', ally:'那条带伤仍认得路的猎犬', rival:'主张封山的猎户头领', seed:'猎犬拖着伤腿回来，嘴里死死咬着一截灰色皮毛。'},
  {id:'market', name:'账本上的空行', goal:'弄明白账本里为什么多出一行空白', conflict:'掌柜说那是旧例，父亲却不肯在那行下面画押', stake:'父亲在商行里的清白与饭碗', ally:'愿意替你抄下账目的母亲', rival:'不肯让外人看账的掌柜', seed:'账本摊在灯下，最末一行空着，却已经按了半个红指印。'},
  {id:'sect', name:'山门来帖', goal:'弄清那张没有署名的山门来帖是真是假', conflict:'有人催家里尽早把孩子送走，另一些人却说来帖会招祸', stake:'你未来要走的路', ally:'曾在外头走过远路的亲戚', rival:'带着同样来帖的邻村人家', seed:'门槛下压着一张红纸帖，纸上只写了一个日子和一座山名。'}
];

const BY_ID = {};
[['region', REGIONS], ['family', FAMILIES], ['circumstance', CIRCUMSTANCES], ['opening', OPENINGS], ['scene', SCENES], ['omen', OMENS], ['firstArc', FIRST_ARCS]].forEach(([axis, list]) => {
  BY_ID[axis] = {};
  list.forEach(row => { BY_ID[axis][row.id] = row; });
});

function def(axis, id, fallback){ return (BY_ID[axis] && BY_ID[axis][id]) || (BY_ID[axis] && BY_ID[axis][fallback]) || null; }

function profileFor(seed, generation){
  const gen = Math.max(1, Math.round(Number(generation) || 1));
  const key = String(seed) + '|' + gen;
  const profile = {
    region: pickBy(key, 'region', REGIONS).id,
    family: pickBy(key, 'family', FAMILIES).id,
    circumstance: pickBy(key, 'circumstance', CIRCUMSTANCES).id,
    opening: pickBy(key, 'opening', OPENINGS).id,
    scene: pickBy(key, 'scene', SCENES).id,
    firstArc: pickBy(key, 'firstArc', FIRST_ARCS).id
  };
  let total = 0;
  OMENS.forEach(o => { total += o.weight; });
  let roll = unit(key, 'omen') * total;
  let omen = OMENS[0];
  for(const row of OMENS){
    roll -= row.weight;
    if(roll <= 0){ omen = row; break; }
  }
  profile.omen = omen.id;
  return profile;
}

function newLifeSeed(s){
  try {
    const buf = new Uint32Array(4);
    if(window.crypto && window.crypto.getRandomValues){
      window.crypto.getRandomValues(buf);
      return Array.from(buf).map(n => n.toString(36).padStart(7, '0')).join('');
    }
  } catch(_){}
  const counter = (window.__v6LifeCounter = (window.__v6LifeCounter || 0) + 1);
  return 'life-' + hash(String((s && s.worldSeed) || 'seed') + '|' + String((s && s.worldMonths) || 1) + '|' + counter).toString(36);
}

function beginLife(s, opts){
  opts = opts || {};
  if(!s) return null;
  if(!opts.force && s.v6Life && typeof s.v6Life === 'object') return s.v6Life;
  const generation = Math.max(1, Math.round(Number(opts.generation) || (s.reincarnations || 0) + 1));
  const seed = String(opts.seed || opts.lifeSeed || newLifeSeed(s)).slice(0, 80);
  const profile = profileFor(seed, generation);
  s.v6Life = { seed, generation, profileVersion: 1, profile };
  return s.v6Life;
}

function ensure(s){ return s && s.v6Life && typeof s.v6Life === 'object' ? s.v6Life : null; }

function defsOf(s){
  const life = ensure(s);
  if(!life || !life.profile) return null;
  const p = life.profile;
  return {
    region:def('region', p.region, 'qingshi'), family:def('family', p.family, 'lantern'),
    circumstance:def('circumstance', p.circumstance, 'clear'), opening:def('opening', p.opening, 'hold'),
    scene:def('scene', p.scene, 'courtyard'), omen:def('omen', p.omen, 'none'), firstArc:def('firstArc', p.firstArc, 'stranger')
  };
}

function profileKey(profile){
  return ['region','family','circumstance','opening','scene','omen','firstArc'].map(k => profile && profile[k] || '').join('_');
}

function originFromLife(s, life){
  if(!life || !life.profile) return null;
  const p = life.profile;
  const region = def('region', p.region, 'qingshi');
  const family = def('family', p.family, 'lantern');
  const circumstance = def('circumstance', p.circumstance, 'clear');
  const opening = def('opening', p.opening, 'hold');
  const scene = def('scene', p.scene, 'courtyard');
  const omen = def('omen', p.omen, 'none');
  const firstArc = def('firstArc', p.firstArc, 'stranger');
  if(!region || !family || !circumstance || !opening || !scene || !omen || !firstArc) return null;
  return {
    id:'v6_' + profileKey(p),
    originId:region.id, originName:region.name,
    regionId:region.id, regionName:region.name, regionTerrain:region.terrain,
    familyId:family.id, familyName:family.name, familyText:family.work + '。',
    circumstanceId:circumstance.id, circumstanceText:circumstance.text,
    openingId:opening.id, openingText:opening.detail,
    sceneId:scene.id, sceneName:scene.name,
    omenId:omen.id, omenName:omen.name,
    firstArcId:firstArc.id, firstArcName:firstArc.name,
    profile:Object.assign({}, p), lifeSeed:life.seed, generation:life.generation,
    season:'spring', worldSeed:String(s.worldSeed || '')
  };
}

function buildOrigin(s){
  return originFromLife(s, ensure(s));
}

function previewOrigin(s, seed, generation){
  const gen = Math.max(1, Math.round(Number(generation) || 1));
  const value = String(seed == null ? '' : seed).slice(0, 80);
  if(!value) return null;
  return originFromLife(s, {seed:value, generation:gen, profileVersion:1, profile:profileFor(value, gen)});
}

function originText(origin){
  if(!origin) return '';
  if(origin.profile){
    const p = origin.profile;
    const region = def('region', p.region, 'qingshi');
    const family = def('family', p.family, 'lantern');
    const circ = def('circumstance', p.circumstance, 'clear');
    const opening = def('opening', p.opening, 'hold');
    const scene = def('scene', p.scene, 'courtyard');
    const omen = def('omen', p.omen, 'none');
    const arc = def('firstArc', p.firstArc, 'stranger');
    return `${scene.sound}${scene.smell}${scene.touch}${scene.sight}一双温热的手把你托在怀里。${family.birth}${circ.birth || circ.text}${omen && omen.id !== 'none' ? omen.text : ''}${opening.detail}满月后，你总朝${region.landmark}张望。${arc.seed}`;
  }
  if(!origin.familyId) return origin.openingText || '';
  const seasonName = ({spring:'春',summer:'夏',autumn:'秋',winter:'冬'})[origin.season] || '春';
  return `${origin.openingText || ''}你降生在${origin.originName || '凡尘'}的一户${origin.familyName || '普通人家'}。${origin.familyText || ''}${origin.circumstanceText || ''}这是${seasonName}季，屋外只有寻常的风声，家里人把你裹进襁褓，轮流守到天亮。`;
}

function earlyStoryletIds(s){
  const d = defsOf(s);
  const life = ensure(s);
  if(!d || !life || !window.V6Narrative) return [];
  return window.V6Narrative.pickEarlyIds(life.seed, life.generation, d.firstArc.id, d.opening.id);
}

function onLifeReset(s, opts){
  opts = opts || {};
  if(!s || !ensure(s) || (Number(opts.age) || 0) !== 0) return;
  if(!V55Story || !V55Story.schedule) return;
  const ids = earlyStoryletIds(s);
  const base = s.worldMonths || 1;
  const slots = [36, 60, 84];
  ids.forEach((id, idx) => {
    const def = window.V6Narrative.STORYLETS.find(st => st.id === id) || {};
    const targetAge = Math.max(slots[idx] || 36, Number(def.ageMin) || 0);
    const safeAge = Math.min(targetAge, Number(def.ageMax) || targetAge);
    V55Story.schedule(s, {
      eventId:id, atMonth:base + safeAge, key:'v6_early_' + (idx + 1) + ':' + id
    });
  });
}

function birthChoices(s){
  const d = defsOf(s);
  if(!d) return [];
  const life = ensure(s);
  const arc = d.firstArc;
  const family = d.family;
  const omen = d.omen;
  return [
    {
      label:`循着${family.object}的声音，把手伸向身边的人`,
      sub:`记住${family.name}的一点暖 · 代价：错过屋里另一件急事 · 历时 12 月`,
      months:12,
      text:`你攥住母亲衣角，${family.object}就在枕边轻轻碰响。${family.birth}灶间的急事催了两次，母亲没有起身。\n\n一年后，你学会扶着墙走到门边，仍会在听见那件旧物响动时回头。${d.region.landmark}的影子落在门槛上，家里人开始叫你的小名。`,
      gains:['记住家中旧物的声音', `与${family.name}的牵绊 +1`, '代价：错过屋里另一件急事']
    },
    {
      label:`朝${d.region.landmark}的方向挣动，想看清门外`,
      sub:`得到一条关于${arc.name}的线索 · 代价：受一点风寒 · 历时 12 月`,
      months:12,
      text:`你朝窗纸透进来的那线光挣动，眼睛一直盯着${d.region.landmark}的方向。${d.scene.sound}父亲把窗推开一条缝，好让你看见外头。\n\n那一眼让你记住了一个陌生人的背影。夜里你发起低热，母亲抱了你半宿。退热后，你总爱朝门外张望，像在等谁回来。`,
      gains:[`线索：${arc.name}`, '观察力 +1', '代价：幼时体弱']
    },
    {
      label:`在${omen.id === 'none' ? '满屋低语' : omen.name}里哭出声，让全家都围过来`,
      sub:`让${family.name}记住这一夜 · 代价：欠下一份人情 · 历时 12 月`,
      months:12,
      text:`你忽然哭出声，屋里的低语一下子停了。${omen.id === 'none' ? '母亲把你抱到灯下，父亲去关紧门闩。' : omen.text}家里人围到榻前，谁也没有再提方才的争执。\n\n满月时，邻里送来一篮吃食，说那夜听见你的哭声便知道这家有后。母亲收下东西，也收下了日后要还的人情。`,
      gains:['家中关系更紧', '邻里记住你的名字', '代价：欠下一份人情']
    }
  ];
}

function resolveBirthChoice(s, idx){
  const choices = birthChoices(s);
  const c = choices[idx] || choices[0];
  const d = defsOf(s);
  const st = V55Story.ensureStory(s);
  st.seen.v55_birth = s.worldMonths || 1;
  st.lastEvent = 'v55_birth';
  const key = 'v6_birth_' + (d.firstArc.id) + '_' + idx;
  const label = idx === 0 ? '记住家中旧物的声音' : idx === 1 ? '记住门外陌生人的背影' : '让全家记住这一夜';
  const text = idx === 0
    ? `你记住了${d.family.object}碰响的声音，也记住了${d.family.name}里总有人肯为你停下手里的活。`
    : idx === 1
      ? `你记住了${d.region.landmark}前那个陌生背影，后来每逢门外有脚步，你都会先抬头。`
      : `你让${d.family.name}和邻里都记住了这一夜，也替家里留下了一笔日后要还的人情。`;
  try { V55Story.setCausal(s, key, label, text, 'v55_birth'); } catch(_){}
  try {
    if(!st.echoed[key]){
      V55Story.schedule(s, {eventId:'v55_causal_echo', inMonths:4 + (idx * 2), key:'echo:' + key, meta:{causalKey:key}});
      st.echoed[key] = s.worldMonths || 1;
    }
  } catch(_){}
  if(idx === 0){
    s.heartDemon = Math.max(0, (s.heartDemon || 0) - 1);
  } else if(idx === 1){
    s.hp = Math.max(1, (s.hp || 1) - 2);
    s.bag = s.bag || {};
    s.bag.herb = (s.bag.herb || 0) + 1;
  } else {
    s.heartDemon = Math.min(100, (s.heartDemon || 0) + 1);
    s.stones = Math.max(0, (s.stones || 0) + 6);
  }
  try {
    if(V55Story.nextChildhood){
      const rows = V55Story.nextChildhood(s, 'v55_birth', 12) || [];
      rows.forEach(row => V55Story.schedule(s, row));
    }
  } catch(_){}
  return {text:c.text, gains:c.gains.concat(['因果：' + label])};
}

function buildBirthScene(s, meta){
  if(!ensure(s)) return null;
  const origin = (s.v55Story && s.v55Story.origin && s.v55Story.origin.profile) ? s.v55Story.origin : buildOrigin(s);
  const choices = birthChoices(s).map((c, idx) => ({
    label:c.label, sub:c.sub, months:c.months,
    run(){ return resolveBirthChoice(s, idx); },
    next:null
  }));
  return {
    id:meta.id, title:'初到人间', tag:'幼年 · 出生', text:originText(origin), choices,
    next:null, _replay:meta, storyEvent:'v55_birth', changes:[
      {label:'出身', value:defsOf(s).family.name + ' · ' + defsOf(s).region.name},
      {label:'眼前', value:defsOf(s).firstArc.name}
    ]
  };
}

if(V55Story && V55Story.EVENTS && V55Story.EVENTS.v55_birth){
  V55Story.EVENTS.v55_birth.choices = [0,1,2].map(idx => ({
    label:'循着屋里的动静', sub:'留下第一段记忆', months:12,
    run(s){ return resolveBirthChoice(s, idx); }
  }));
}

window.V6Origin = {
  version:'7.0.0', REGIONS, FAMILIES, CIRCUMSTANCES, OPENINGS, SCENES, OMENS, FIRST_ARCS,
  profileFor, profileKey, newLifeSeed, beginLife, ensure, hasLife(s){ return !!ensure(s); },
  defsOf, buildOrigin, previewOrigin, originText, earlyStoryletIds, onLifeReset, birthChoices, resolveBirthChoice, buildBirthScene
};
})();
