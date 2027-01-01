export default [
{
  id:'ev_life_xian_di', lifeId:'xian_di_zhuan_shi', title:'壁中余烬', style:'悲壮', tier:'important', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','仙庭','旧物'],
  text:'雨把破庙的墙泡松了，半面旧画从灰皮里鼓出来：画上高台空悬，阶下跪满披甲仙官。\n\n你刚在香炉边坐下，炉里那点冷灰忽然自己亮了，暗红余烬一跳一跳，照出画角一行被灰盖住的小字。\n\n守庙的阿邙从神龛后探出头，压低声音说，天亮泥瓦匠就要来铲墙，这画留不住一夜。',
  speaker:'阿邙', say:'这画怕火，也认火。你一来，它就亮了。',
  who:'守庙老头阿邙想弄清壁画夹层里藏着什么，又不敢自己点灯；壁中余烬想借你的手把被灰盖住的字照出来。',
  whyNow:'今夜庙墙被雨水泡松，灰皮剥落，天亮泥瓦匠就要来铲平整面墙，画角的字和墙里的东西都会被埋进泥灰。',
  whyYou:'你只是进庙避雨，余烬却在你靠近时自己亮了，阿邙认定这火认你，把半截铁凿塞到你手里。',
  nextStep:'若没人管，天亮泥瓦匠铲平壁画，余烬熄灭，阿邙抱着半块灰皮坐在庙门口，什么也留不下。',
  time:'雨夜，铲墙前一夜', spot:'temple',
  evidence:['壁画帝座下的灰比别处新，像被人特意盖过','香炉里没有香，余烬却发着暗红的光'],
  refuse:'天亮后壁画被铲平，阿邙抱着半块灰皮坐在庙门口，帝火余烬彻底冷了下去。',
  roles:[{id:'amang', name:'阿邙', role:'守庙老头'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{world:'qingming'}, body:'青冥剑界的破庙常有剑修歇脚，壁画上的帝座被人用剑尖划过，旧字旁多了一道新剑痕；余烬爆响时，剑城巡夜人正提灯往庙里来。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，阿邙会把凿墙的铁凿交给你，让你自己决定先拓字还是先撬墙角；壁画夹层里的灰更厚，撬开时会有暗红粉末烫手。' }
  ],
  choices:[
    { label:'用余烬照开画角浮灰，把古字拓下来', hint:'拓字留证', approach:'evidence', outcome:'浮灰一照就卷起，露出八个古字：帝座非座，锁也。拓纸背面也透出暗红纹路，像有什么东西隔着墙按了一下。', fx:{insight:2,heart:1}, costs:['心口发闷'], flags:{wall_lock:true} },
    { label:'把松动的灰皮整片揭下，夹进油布收好', hint:'揭皮护画', approach:'craft', outcome:'灰皮整片落到油布上，画中帝座缺了一角，露出墙里嵌着的一枚旧铜钉。阿邙说这钉不能拔，拔了墙会塌。', fx:{insight:1,stones:8}, costs:['壁画残缺'] },
    { label:'吹灭香炉余烬，退出破庙去檐下躲雨', hint:'不沾旧壁', approach:'exit', outcome:'余烬暗下去，画角的字也隐回灰里。你站在檐下听雨，庙里再没亮过。', fx:{}, costs:[], months:0 },
    { label:'把余烬按在墙上，以火写一句「锁亦可开」', hint:'以火问壁', approach:'craft', outcome:'余烬在墙上烧出五个新字，整面壁画震了一下，墙根滚出一枚生锈旧钥。', fx:{insight:3,atk:3}, costs:['眉心灼痛'], flags:{wall_key:true}, hidden:true }
  ]
},
{
  id:'ev_life_fei_ti', lifeId:'tian_sheng_fei_ti', title:'紫叶试毒', style:'温情', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','药庐','试草'],
  text:'药庐后堂只剩半盏灯。学徒阿芷把一株紫叶草推到你面前，又抬起手腕，红疹已经爬过袖口。\n\n她白天替柳婆婆试新采的草，起初只是发痒，入夜后整条手臂都烫了起来。\n\n外间门板响了一声，你借宿的铺盖还没铺开，阿芷已经把药杵攥得发白。',
  speaker:'阿芷', say:'别告诉柳婆婆……她知道了，会把新草全锁起来。',
  who:'学徒阿芷想弄清紫叶草的毒走哪条经，好配出解药；药婆柳氏想保住药庐名声，不肯让试药的事传出后堂。',
  whyNow:'红疹已爬到阿芷手肘，子时前配不出解药，她就得硬熬，明早药庐还要开门应诊。',
  whyYou:'你借宿在药庐外间，听见阿芷压着声翻药屉；你天生脉息残缺，寻常毒理在你身上反应得比旁人清楚。',
  nextStep:'若没人帮，阿芷会灌一碗甘草汤把毒硬压下去，毒虽压住却会落下手抖的毛病，柳氏也会收走新草。',
  time:'入夜到子时前', spot:'clinic',
  evidence:['紫叶草叶背有一圈细白绒毛，断口渗着青汁','阿芷腕上的红疹沿着脉线往上爬，指节已经发僵'],
  refuse:'阿芷灌下甘草汤压住毒，手腕却落下抖病；柳氏把紫叶草锁进药柜，再不许学徒碰新草。',
  roles:[{id:'azhi', name:'阿芷', role:'药庐学徒'}, {id:'liupo', name:'柳氏', role:'药庐药婆'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的药庐常拿灵草试毒，阿芷中的是紫叶草的灵毒，红疹里透出一点青光；寻常甘草压不住，反而会把毒逼进心脉。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，柳氏会把你当成年客人，肯把药柜最底层的旧药典搬出来给你翻；阿芷也会把最后半碗解药先留给你尝。' }
  ],
  choices:[
    { label:'含一片紫叶草，用残缺脉息辨出毒性走向', hint:'以身试毒', approach:'craft', outcome:'舌尖麻了一瞬，你顺着残缺脉息摸清毒往肝经走，配出半碗解药。阿芷喝下后红疹退到腕下，手也不抖了。', fx:{insight:2,hp:-2}, costs:['气血 -2','舌根发麻'], flags:{tested_herb:true} },
    { label:'翻出旧药典，查紫叶草与甘草的相克页', hint:'查典配伍', approach:'evidence', outcome:'旧药典夹页写着紫叶草畏甘草，你按方熬汤，阿芷喝下后吐出一口黑水，手臂上的烫意慢慢退了。', fx:{insight:1,good:4}, costs:['熬去半夜'] },
    { label:'把紫叶草夹回书里，退回外间睡下', hint:'不碰试药', approach:'exit', outcome:'你把紫叶草放回药屉，合上外间门板。后半夜听见阿芷轻轻抽气，天亮时她腕上已经缠了布。', fx:{}, costs:[], months:0 },
    { label:'把紫叶草捣碎敷在自己残缺的脉门上', hint:'毒入断脉', approach:'craft', outcome:'毒力顺着断脉走了一遭，疼得你冒汗，脉门上却结出一层薄药茧，寻常毒再也近不了身。', fx:{insight:2,hp:2}, costs:['痛得一夜未眠'], flags:{herb_armor:true}, hidden:true }
  ]
},
{
  id:'ev_life_mie_zu', lifeId:'mie_zu_yi_gu', title:'焦旗炭字', style:'悲壮', tier:'important', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','旧宅','族旗'],
  text:'官道边的沈家旧宅只剩半圈断墙，风从烧黑的梁架间穿过去，把压在墙根的半面旧旗吹翻了一角。\n\n旗角露出一个被血浸透的「沈」字，旁边还有一行孩童用炭写的歪字：等我回来。\n\n守废墟的周伯蹲在土坡上抽旱烟，拾荒的小石头正把断墙下的铜扣往兜里塞。',
  speaker:'周伯', say:'明日工兵就来推墙了。这旗……怕是过不了今晚。',
  who:'守废墟的老卒周伯想保住半面族旗不被拾荒人拿去换钱；拾荒孩子小石头想翻出废墟里的铜铁换口粮。',
  whyNow:'官道要拓宽，明日清晨工兵就来推平断墙，废墟里的东西过了今夜就再也找不回来。',
  whyYou:'你路过废墟避风，周伯看你肯停下来听他说完，不像来捡便宜的人；小石头也正蹲在断墙下朝你招手。',
  nextStep:'若没人管，工兵明早推平断墙，残旗卷进泥里，小石头只捡走几块锈铁，炭字也会被碾没。',
  time:'黄昏到推墙前一夜', spot:'wild',
  evidence:['残旗旗角露出半个血浸的「沈」字','断墙下有一行孩童用炭写的歪字，笔画还新'],
  refuse:'推土声在黎明响起，断墙塌成一片土坡，残旗埋进泥里，周伯蹲在路边抽了一早的旱烟。',
  roles:[{id:'zhoubo', name:'周伯', role:'守废墟的老卒'}, {id:'xiaoshitou', name:'小石头', role:'拾荒孩子'}],
  requires:[], excludes:[], cooldown:20,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的沈家旧宅地基被人刻过镇魂纹，推墙的工兵一铲下去，土里翻出淡淡青光，残旗上的血字反而更清楚。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，周伯会把半截断刀和一小包炭条交给你，托你把炭字拓下来；小石头也会把捡到的铜扣先递给你看。' }
  ],
  choices:[
    { label:'把残旗铺平，用炭条拓下旗角血字和孩童炭字', hint:'拓旗留证', approach:'evidence', outcome:'拓纸吃进血字，显出「沈」字下半截被烧掉的笔画；炭字旁还拓出一个小小的名字，像写的人怕自己忘。', fx:{insight:2,heart:1}, costs:['沾了满手冷灰'], flags:{found_oldname:true} },
    { label:'把残旗折好贴身收起，再帮周伯清点断墙下的旧物', hint:'收旗清物', approach:'favor', outcome:'你收起残旗，又从灰里翻出半本族谱和一枚铜扣，周伯把族谱最后一页被涂掉的名字指给你看。', fx:{good:5,insight:1}, costs:['欠周伯一顿酒'], flags:{took_banner:true} },
    { label:'拍掉手上的炭灰，绕过断墙走上官道', hint:'不沾旧宅', approach:'exit', outcome:'你拍掉炭灰绕过断墙。风把残旗吹得贴在泥里，周伯没有留你，小石头还在墙根翻找。', fx:{}, costs:[], months:0 },
    { label:'把残旗重新插上断墙最高处，朝废墟磕三个头', hint:'立旗明志', approach:'strength', outcome:'残旗在断墙上立住，风一过竟猎猎作响。你磕完头起身，觉得胸口那点郁气散开，废墟里的灰像轻了一层。', fx:{heart:2,atk:2}, costs:['膝盖沾泥'], hidden:true }
  ]
},
{
  id:'ev_life_mo_dao', lifeId:'mo_dao_sheng_zi', title:'池面浮名', style:'热血', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','魔宫','血池'],
  text:'魔宫偏殿积着半指灰，你推门进去时，殿中央的血池正缓缓翻涌。\n\n池底浮起一张模糊的脸，嘴唇开合，像在念谁的名字。你听清了，那是你未入魔前的本名。\n\n守池的乌伯站在殿门口，手里的铜盏停在半空，没敢往里走。',
  speaker:'乌伯', say:'这池子从不叫人真名，除非它想跟你谈条件。',
  who:'池中旧影想让你听见一句警告，别让魔种替你选；守池人乌伯想弄清池底封着的旧主残念为何今夜开口。',
  whyNow:'血池水位一夜涨了三寸，池壁封纹开始渗红，天亮前若不压住，残念会顺着水汽散出殿外。',
  whyYou:'你误入偏殿，池面浮起的脸竟叫出你未入魔前的本名，乌伯认定你不是普通过客。',
  nextStep:'若没人管，池中残念会在天亮前散去，魔种会趁你心神不稳替你挑一条最省力的路，乌伯也会封死殿门。',
  time:'子时到天亮前', spot:'abyss',
  evidence:['池面浮起的脸嘴唇开合，念的正是你旧名','池壁封纹渗出一线暗红水痕，水汽带着铁腥味'],
  refuse:'池面在黎明前平静下去，乌伯用铁链锁死殿门，你走出魔宫时心里像少了半句没听完的话。',
  roles:[{id:'wubo', name:'乌伯', role:'守池老仆'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'魔法'}, body:'魔法学院地下的血池连着旧禁书库，池面浮字带着古咒的卷舌音；若你按咒语回应，池水会短暂凝成一面可照见前尘的镜子。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，乌伯不再拦你近池，反而递来一只盛血的铜盏；池底残念会多告诉你半句魔种与旧名之间的契约。' }
  ],
  choices:[
    { label:'把手伸进血池，任池水漫过指节', hint:'以身探池', approach:'strength', outcome:'池水冷得像铁，那张脸在你掌心映了一瞬便散。你收回手，掌纹里多出一道暗红细线，像被谁系了根线。', fx:{insight:1,atk:2,hp:-2}, costs:['气血 -2','掌心留痕'], flags:{touched_pool:true} },
    { label:'俯身问池中旧影：你想说什么', hint:'听它开口', approach:'evidence', outcome:'水底传来极轻的一句：别让魔种替你选。话音落下，池面平了，乌伯在殿门口松了口气。', fx:{insight:2,heart:1}, costs:['欠乌伯一个解释'] },
    { label:'转身退出偏殿，不碰池水', hint:'不沾魔池', approach:'exit', outcome:'你退出殿门，身后血池哗啦响了一声，像有什么东西沉回水底。乌伯没拦你，只把殿门掩上。', fx:{}, costs:[], months:0 },
    { label:'催动魔功，把池中那张脸按回池底', hint:'以魔压念', approach:'strength', outcome:'魔功压向池面，那张脸沉下去前朝你笑了一下。池水彻底安静，乌伯说往后殿里能睡个整觉。', fx:{atk:3,insight:1}, costs:['耗去三成魔息'], flags:{pool_quiet:true}, hidden:true }
  ]
},
{
  id:'ev_life_fan_ren', lifeId:'fan_ren_ni_xi', title:'沙坑绊脚', style:'幽默', tier:'normal', cat:'人生', age:[0,999999],
  kind:'conflict', tags:['人生','武馆','陪练'],
  text:'武馆试艺场围了半圈人，馆主铁臂陈把一副旧护具塞进你怀里，说临时搭把手，输了不怪你。\n\n场中胖少爷钱多福一边挥拳一边嚷：凡人就该乖乖挨打！你被他一拳打得后退两步，脚下却踩到了他松开的鞋带。\n\n台下几家武行的管事正嗑着瓜子看热闹，馆主的脸色已经不太好看。',
  speaker:'钱多福', say:'凡人就该乖乖挨打！看拳！',
  who:'胖少爷钱多福想在馆主面前赢一场露脸；馆主铁臂陈想借陪练压压他的骄气，又不好自己下场。',
  whyNow:'今日是武馆收徒试艺的最后一场，台下坐着几家武行的管事，钱多福再闹下去，馆主的面子就挂不住。',
  whyYou:'你站在场边看热闹，馆主见你下盘稳、不像武馆弟子，顺手把护具塞到你怀里。',
  nextStep:'若没人接场，馆主只能亲自下场，钱多福会记恨武馆，试艺也会草草收场。',
  time:'午后试艺最后一场', spot:'city',
  evidence:['钱多福的鞋带松了半截，拖在沙地上','馆主手里的护具还带着汗，显然是临时找出来的'],
  refuse:'馆主亲自下场把钱多福摔进沙坑，钱家当场翻脸，试艺散了场，武馆招牌被泼了一盆茶。',
  roles:[{id:'qianduofu', name:'钱多福', role:'富家胖少爷'}, {id:'chenguanzhu', name:'铁臂陈', role:'武馆馆主'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'武道'}, body:'武道天阶的武馆试艺要立生死状，钱多福虽胖却练过硬功，挨你一击只会晃半步；台下管事们看的是你敢不敢接，而不是输赢。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，馆主会把护具换成真皮甲，还会低声告诉你钱多福左脚旧伤没好；钱多福也会收起玩笑，认真摆出架势。' }
  ],
  choices:[
    { label:'硬接钱多福三拳，再贴身上前顶他一肘', hint:'硬接还手', approach:'strength', outcome:'你吃了三拳，第四下贴进他怀里一顶，钱多福蹲在沙地上半天没起来，馆主憋笑憋得直咳嗽。', fx:{atk:2,hp:-3}, costs:['气血 -3','挨了三拳'] },
    { label:'顺着他的力道侧身一绊，让他自己栽进沙坑', hint:'借力一绊', approach:'craft', outcome:'你脚下轻轻一勾，钱多福一头栽进沙坑，爬起来时嘴里全是沙，馆主笑得直拍大腿。', fx:{insight:1,good:3}, costs:['被钱少爷瞪了一眼'], flags:{tripped_youngmaster:true} },
    { label:'把护具放回架子上，退到人群后面', hint:'不掺和', approach:'exit', outcome:'你把护具搁回木架，退到人群后面。钱多福在场上骂了两句，馆主黑着脸自己下了场。', fx:{}, costs:[], months:0 },
    { label:'趁乱把他两只鞋带悄悄系成死结', hint:'暗系鞋带', approach:'craft', outcome:'钱多福一迈步又摔了个嘴啃泥，满馆笑成一片。馆主当场免了你今晚的酒钱，钱少爷却记住了你的脸。', fx:{good:5,insight:1}, costs:['被钱家记名'], flags:{laughing_dojo:true}, hidden:true }
  ]
},
{
  id:'ev_life_qi_yun', lifeId:'qi_yun_zhi_zi', title:'飞骰入掌', style:'幽默', tier:'minor', cat:'人生', age:[0,999999],
  kind:'encounter', tags:['人生','赌坊','好运'],
  text:'你只是路过赌坊门口，里头忽然飞出一枚骰子，不偏不倚落进你手心。\n\n庄家钱三追出来，看见骰子朝上的点数，脸都绿了——你还没押注，就替庄家开出了个通杀。\n\n门槛边蹲着的乞儿阿豆吸了吸鼻子，小声说这骰子刚才还在庄家袖子里发亮。',
  speaker:'钱三', say:'这位客官，骰子还我，咱们有话好说。',
  who:'庄家钱三想把这枚闯祸的骰子收回去、把通杀的钱压下来；门口乞儿阿豆只想讨口热饭。',
  whyNow:'赌坊里刚开了通杀，满堂赌客正盯着庄家赔钱，骰子落在你手里，所有人都看见你没押注。',
  whyYou:'骰子偏偏滚到你脚边，庄家追出来时你正站在最显眼的位置，想装没看见都难。',
  nextStep:'若你不接茬，庄家会把骰子说成你偷换的，叫看场的把你围在门口，阿豆也会被顺手赶走。',
  time:'午后赌坊开盅时', spot:'market',
  evidence:['骰子朝上那面正是通杀的点数','庄家袖口沾着没擦净的朱砂，显然刚从账台后跑出来'],
  refuse:'庄家把骰子夺回去，反口说你是同伙，赌客们哄散，你在门口站了半天才脱身，阿豆也空着手走了。',
  roles:[{id:'qiansan', name:'钱三', role:'赌坊庄家'}, {id:'adou', name:'阿豆', role:'门口乞儿'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'星墟赌坊的骰子嵌着星砂计数，飞出时在半空拖出一线亮光，围观的人早把光纹录进了验账仪，庄家赖不掉。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，钱三会把你当成常客，赔笑请你进内堂喝茶，还主动提出把这枚骰子折成灵石送你，只求你别说出去。' }
  ],
  choices:[
    { label:'把骰子抛回给庄家，顺手替他把散落的筹码拢齐', hint:'还骰平事', approach:'trade', outcome:'钱三接住骰子松了口气，塞给你一小袋灵石；阿豆在门边看得直咽口水，你分了他两枚。', fx:{stones:10,good:3}, costs:['钱三欠你一个人情'] },
    { label:'把骰子扣在桌上，替庄家把通杀的账算清', hint:'当众清账', approach:'favor', outcome:'你按骰面把输赢一笔笔报出来，赌客们没占到便宜也没闹起来。钱三塞给你谢礼，客客气气送你出门。', fx:{stones:8,insight:1}, costs:['被赌客记住脸'], flags:{lucky_gambler:true} },
    { label:'把骰子搁在门槛上，转身走开', hint:'不沾赌坊', approach:'exit', outcome:'你把骰子放在门槛上就走了。身后钱三追着喊了两声，见你没回头，只好回去应付满堂赌客。', fx:{}, costs:[], months:0 },
    { label:'把骰子揣进怀里，留作压胜的护身符', hint:'收骰护身', approach:'favor', outcome:'骰子贴着胸口微微发烫，此后你每次遇险，它都会在兜里轻轻滚一下，像在提醒你哪边有路。', fx:{insight:2,lifespan:1}, costs:['欠赌坊一个说法'], flags:{lucky_dice:true}, hidden:true }
  ]
},
{
  id:'ev_life_gu_xing', lifeId:'tian_sha_gu_xing', title:'狼眼对灯', style:'悲壮', tier:'normal', cat:'人生', age:[0,999999],
  kind:'conflict', tags:['人生','荒庙','孤灯'],
  text:'暴雨把你困在荒庙里，供桌上只有一盏快熄的旧灯，灯油薄得照不见墙。\n\n庙门外忽然亮起三对绿眼，野狼踩着泥水围上来，躲在供桌后的货郎老崔腿一软，盐担翻在地上。\n\n你伸手去护灯，灯芯却忽然自己爆了个灯花，焰心泛出一点青。',
  speaker:'老崔', say:'灯……灯自己亮了！壮士，这可怎么好？',
  who:'货郎老崔想活到天亮，把一担盐送过山；荒庙旧灯想借你身上的煞气把狼群逼退。',
  whyNow:'狼群已经围住庙门，灯油只够烧半炷香，老崔腿软得走不动，庙门被撞得直掉木屑。',
  whyYou:'你进庙避雨，身上那股煞气让灯芯自己爆了灯花，狼群忽然停下脚步，老崔便把最后半包硫磺塞给你。',
  nextStep:'若没人镇住局面，野狼会趁灯灭扑进庙里，老崔的盐担会洒在门槛上，荒庙只剩一地狼爪印。',
  time:'暴雨夜，灯油将尽', spot:'temple',
  evidence:['庙门外的泥地上有三对新鲜狼爪印','灯芯无风自亮，焰心泛着一点青'],
  refuse:'灯在半夜烧尽，狼群扑翻盐担，老崔抱着空扁担缩在供桌下，天亮后才被过路人救起。',
  roles:[{id:'laocui', name:'老崔', role:'躲雨的货郎'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'妖族'}, body:'万妖古界的野狼认得煞气也认血脉；它们退开不是因为怕火，而是把你当成山君一类的东西，领头那只甚至伏下了前爪。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，老崔会把盐担里防身的火折子和半包硫磺递给你，庙后墙角还堆着一捆干柴，你能把火圈撑到天亮。' }
  ],
  choices:[
    { label:'把灯举高，借煞气与野狼对峙', hint:'举灯逼退', approach:'strength', outcome:'灯光照出你身上的煞气，野狼低呜着退了两步，最终夹着尾巴散进雨里。老崔瘫坐在供桌旁直念佛。', fx:{atk:2,heart:1}, costs:['耗去三分煞气'], flags:{kept_lamp:true} },
    { label:'把灯油泼在庙门内侧，点火守住门口', hint:'泼油守门', approach:'craft', outcome:'火苗顺着门槛窜起来，野狼吓得四散。你和老崔坐在火圈里守到天亮，灯却烧得只剩个空盏。', fx:{good:4,insight:1}, costs:['灯油烧尽','熏得流泪'] },
    { label:'把干粮扔出门外，自己缩到供桌后', hint:'舍食退狼', approach:'exit', outcome:'野狼叼走干粮，庙里安静下来。你靠着墙坐了一夜，那盏灯一直没灭，老崔却吓得没合眼。', fx:{}, costs:[], months:0 },
    { label:'把身上煞气引到灯芯上，让灯火变成幽蓝', hint:'引煞入灯', approach:'craft', outcome:'灯芯忽然变成幽蓝色，庙外野狼齐齐伏下身子，像在朝那盏灯行礼，老崔看得嘴都合不上。', fx:{atk:2,insight:2}, costs:['煞气反噬，手背发冷'], flags:{ghost_lamp:true}, hidden:true }
  ]
},
{
  id:'ev_life_sheng_ti', lifeId:'huang_gu_sheng_ti', title:'金盘三碗', style:'悲壮', tier:'important', cat:'人生', age:[0,999999],
  kind:'conflict', tags:['人生','圣殿','取血'],
  text:'圣殿偏殿的窗纸透进黄昏的光，执事褚平端着金盘进来，盘上三只玉碗摆得整整齐齐。\n\n他说今日取血两碗，用于长明灯，语气平得像在念账。你瞥见他袖口沾着一点没擦净的金红血迹，不是你的。\n\n殿门外，小药童阿洛抱着一摞空灯盏，偷偷朝你摇了摇头。',
  speaker:'褚平', say:'今日取血两碗，点长明灯。伸手吧。',
  who:'圣殿执事褚平想按时取够两碗圣血交差；小药童阿洛怕长明灯再灭，自己会被罚去守冷殿。',
  whyNow:'长明灯今夜子时要添血，灯油已经见底，褚平带着金盘堵在偏殿门口，不容你拖到明日。',
  whyYou:'你血脉里带着圣体气息，一进殿门就被验血石照了出来，褚平认定你就是今日该取血的人。',
  nextStep:'若没人拦，褚平会按旧例取满两碗，阿洛端走血碗，长明灯会亮，但你会在床上躺上半个月。',
  time:'黄昏，长明灯添血前', spot:'temple',
  evidence:['褚平袖口沾着一点没擦净的金红血迹','金盘边沿刻着上一任圣体的编号，已经磨得发亮'],
  refuse:'你被取走两碗血，长明灯亮了一夜，阿洛端走血碗时不敢抬头，圣殿的旧例照旧记了一笔。',
  roles:[{id:'chuping', name:'褚平', role:'圣殿执事'}, {id:'aluo', name:'阿洛', role:'殿里药童'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的圣殿把取血叫「供灯」，血要供在佛前受戒；褚平身上带着戒律堂的香牌，若你当众问起旧例，他不能含糊。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，气血更厚，褚平会改口说只取一碗，却把第二只玉碗藏在托盘下；阿洛偷偷朝你摇头，让你别信。' }
  ],
  choices:[
    { label:'抬手掀翻金盘，把玉碗扫到阶下', hint:'当场拒绝', approach:'strength', outcome:'玉碗碎了一地，褚平脸色铁青，指着你半天说不出话，摔门而去；阿洛吓得躲在柱子后面。', fx:{atk:2,good:2}, costs:['得罪圣殿执事'], flags:{refused_blood:true} },
    { label:'假意让执事取半碗，暗中滴入备好的兽血', hint:'以兽血换', approach:'craft', outcome:'你趁褚平低头封碗，把袖里藏着的兽血滴了进去。长明灯当夜忽明忽暗，圣殿乱成一团，没人再来找你取血。', fx:{insight:2,good:3}, costs:['兽血来路不明','圣殿起疑'], flags:{swapped_blood:true} },
    { label:'把袖子放下，退到殿外任执事去寻别人', hint:'不接这盘', approach:'exit', outcome:'你退到殿外石阶上，褚平在门里骂了两句便去别处寻人。长明灯后来怎么亮的，你没再打听。', fx:{}, costs:[], months:0 },
    { label:'以气血震碎金盘，让执事自己看退不退', hint:'气血震盘', approach:'strength', outcome:'金色气血自你掌心涌出，金盘当场炸裂。褚平被震得连退三步，再不敢提取血二字，阿洛偷偷把地上的碎玉扫进袖里。', fx:{atk:3,hp:-2}, costs:['气血 -2','震伤经脉'], flags:{shengti_might:true}, hidden:true }
  ]
},
{
  id:'ev_life_hei_an', lifeId:'hei_an_zhi_zun', title:'枯井数声', style:'悬疑', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','枯井','低语'],
  text:'三更时分，巷尾枯井深处传来数数的声音，从一数到九十九，停了一拍。\n\n井口忽然有人轻声问：第一百个，是你吗？提灯的更夫老梁站在巷口，灯罩抖得直响，不敢往前。\n\n你走近时，井壁上的旧刻痕在灯下排成一列，密密麻麻，正好九十九道。',
  speaker:'老梁', say:'别过去……上回井壁多刻痕，巷里就丢了一个人。',
  who:'井底低语想数满一百个名字；守井的更夫老梁想弄清井里到底有什么，又不敢靠近。',
  whyNow:'今夜正好数到九十九，井口的铁链自己松了一圈，老梁听见声音，提着灯站在巷口不敢过来。',
  whyYou:'你路过井边，低语忽然停了一拍，改口问你是不是第一百个，老梁立刻把灯往你手里一塞。',
  nextStep:'若没人答话，低语会数到一百，井壁会多出一道刻痕；老梁说上一回井壁多刻痕时，巷里丢了一个人。',
  time:'三更，数到九十九时', spot:'abyss',
  evidence:['井壁内侧排着九十九道旧刻痕','井口铁链自己松了半圈，链环上凝着水珠'],
  refuse:'低语数完一百，井壁多出一道新刻痕，老梁把井口封死，巷里从此夜里没人敢走。',
  roles:[{id:'laoliang', name:'老梁', role:'巷里更夫'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的枯井连着旧渡簿，数数的声音不是鬼，是渡簿在点欠账的名；你答错一句，名字就会被写进井壁。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老梁会把井边的旧麻绳递给你，井底低语会改口叫你「熟人」，还愿意多说半句关于第一百零一个的事。' }
  ],
  choices:[
    { label:'对着井口答：我是第一百零一个', hint:'改口报数', approach:'evidence', outcome:'低语停了片刻，随后井底传来一声笑：有意思。第二天井壁上多了一道新刻痕，刻的却不是你。', fx:{insight:2,heart:1}, costs:['被井底记住'], flags:{answered_abyss:true} },
    { label:'把被子蒙过头，不理它，熬到天亮', hint:'蒙头不答', approach:'craft', outcome:'低语数了一夜，天亮才散。你起身时枕边多了一枚冰凉的黑石子，摸上去像刚从井水里捞出来。', fx:{insight:1,heart:-1}, costs:['一夜没睡'] },
    { label:'朝井里扔块石头，打断数声就走', hint:'投石断声', approach:'exit', outcome:'石头落下去很久才传来回声，低语被打断了。井底安静得有些过分，老梁把灯吹灭，拉你快步出了巷子。', fx:{}, costs:[], months:0 },
    { label:'顺着低语一起数到一百', hint:'接数到底', approach:'evidence', outcome:'你跟着数到一百，井底亮起一点幽光，像一只睁开的眼睛。它说：记住，第一百个不是你。', fx:{insight:3}, costs:['心里发寒'], flags:{abyss_counted:true}, hidden:true }
  ]
},
{
  id:'ev_life_mu_hou', lifeId:'mu_hou_hei_shou', title:'醒木换剑', style:'幽默', tier:'normal', cat:'人生', age:[0,999999],
  kind:'encounter', tags:['人生','茶馆','说书'],
  text:'茶馆里两个说书先生为一位剑仙吵得面红耳赤，一个说凭本事，一个说靠运气，茶碗都凉了。\n\n你嗑着瓜子听了一会儿，忍不住插了一句：都不是，是有人提前把对手的剑换了。\n\n满堂茶客齐刷刷看过来，瘦先生举着醒木愣在半空，胖先生手里的瓜子撒了一桌。',
  speaker:'瘦先生', say:'胡说！剑仙当年三剑定胜负，满城人都看见了！',
  who:'两位说书先生想抢今晚的满堂彩，谁也不服谁；茶馆掌柜想借这场争吵多卖几壶茶。',
  whyNow:'今晚城南富户包了半座茶馆听新段子，两位先生再吵下去就要冷场，掌柜正急着找台阶。',
  whyYou:'你坐在角落嗑瓜子，一句「换剑」把两位先生都说愣了，满堂茶客齐刷刷看向你。',
  nextStep:'若没人接话，两位先生会不欢而散，富户退茶钱，掌柜只能把新段子留到明天。',
  time:'傍晚茶馆换场时', spot:'inn',
  evidence:['两位先生面前的茶碗都凉了，醒木却还攥在手里','邻桌茶客押了赌注，赌谁先被请下台'],
  refuse:'两位先生各自下台，富户扫兴而去，茶馆冷了一晚，换剑的传闻却不知被谁记在了账本背面。',
  roles:[{id:'shouxiansheng', name:'瘦先生', role:'说书先生'}, {id:'pangxiansheng', name:'胖先生', role:'说书先生'}, {id:'zhanggui', name:'老掌柜', role:'茶馆掌柜'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的茶馆里，剑仙旧事牵涉剑宗脸面，说书先生不敢乱编；你若把换剑说透，剑宗巡街弟子很快会来问话。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，掌柜会请你坐到前排，还让伙计添一碟瓜子；两位先生也会放下火气，等你把话讲圆。' }
  ],
  choices:[
    { label:'把换剑的细节再添两笔，替瘦先生圆场', hint:'添笔圆场', approach:'favor', outcome:'你随口补了换剑的时辰与手法，瘦先生一拍醒木接住话头，满堂喝彩，掌柜免了你的茶钱。', fx:{good:4,insight:1}, costs:['被胖先生记恨'], flags:{rumor_sown:true} },
    { label:'把换剑的破绽说给胖先生听，让他自己改段子', hint:'递破绽', approach:'evidence', outcome:'胖先生听完眼睛发亮，当场把段子改成「断剑记」，富户听得拍案，赏了你们三人一锭银子。', fx:{stones:12,insight:1}, costs:['欠胖先生一顿酒'] },
    { label:'丢下两枚铜钱，起身离开茶馆', hint:'说完就走', approach:'exit', outcome:'你丢下两枚铜钱出了茶馆，身后两位先生还在吵，只是声音都小了些，像怕再把人招回来。', fx:{}, costs:[], months:0 },
    { label:'请两位先生喝一壶茶，把换剑故事讲到城外去', hint:'买茶传话', approach:'craft', outcome:'瘦先生收了茶钱，把故事讲到了三座城。半个月后，那位剑仙亲自来茶馆打听是谁先说的。', fx:{good:6,insight:2}, costs:['一壶好茶钱'], flags:{story_spread:true}, hidden:true }
  ]
},
{
  id:'ev_life_jian_tai', lifeId:'jian_tai_jiang_shi', title:'荒丘断鸣', style:'热血', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','剑冢','旧剑'],
  text:'荒丘上插着几十柄锈剑，剑柄朝着同一个方向，像一片没人收的麦田。\n\n你刚走近，其中一柄断剑忽然轻轻震鸣，剑身抖落一层红锈，像在唤你。\n\n守冢的铁伯从土坡后站起来，手里攥着半截剑鞘，说矿镇的推土车明早就要来平丘取铁。',
  speaker:'铁伯', say:'别碰，那柄剑认人。它今夜响，是在挑主。',
  who:'守冢人铁伯想保住荒丘不被推平；断剑里残留的剑意想找一个能承住它的人。',
  whyNow:'荒丘要被矿镇推平取铁，明早推土车就到，铁伯守了半辈子的剑冢保不住了。',
  whyYou:'你刚踏上荒丘，那柄断剑就震鸣不止，铁伯拦你不住，只好让你自己看。',
  nextStep:'若没人管，明早推土车会把锈剑连同断剑一起熔成铁水，铁伯会被矿镇赶走，断剑里的剑鸣也再不会响。',
  time:'黄昏，推土车前一夜', spot:'battlefield',
  evidence:['断剑剑柄缠布下露出半行刻字','荒丘边停着矿镇的推土车，车辙压倒了半片荒草'],
  refuse:'推土车在黎明碾过荒丘，锈剑装了两大车，铁伯坐在土坡上，手里只剩半截断剑鞘。',
  roles:[{id:'tiebo', name:'铁伯', role:'守冢老人'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{world:'qingming'}, body:'青冥剑界的荒丘是旧剑冢，断剑自鸣会引来剑城巡夜剑修；他们若看见你握剑，会按剑城规矩问你师承。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，铁伯会告诉你断剑的旧主当年输在哪一招；你握剑时，剑柄上的半行字会多亮一分。' }
  ],
  choices:[
    { label:'伸手握住断剑，承下那声剑鸣', hint:'握剑承鸣', approach:'strength', outcome:'断剑入手，剑鸣骤停。剑柄上浮出半行小字：等我很久了。铁伯在身后低低叹了一声。', fx:{atk:3,insight:1}, costs:['剑意冲脉'], flags:{answered_sword:true} },
    { label:'朝荒丘行一礼，向铁伯问这些剑的来历', hint:'行礼问剑', approach:'favor', outcome:'风停了一瞬，断剑缓缓落回原处。铁伯给你讲了半夜旧事，临走时把一块磨剑石塞进你手里。', fx:{good:3,insight:1}, costs:['耗去半日'] },
    { label:'绕过荒丘，走大路离开', hint:'不扰剑冢', approach:'exit', outcome:'你绕到官道上，身后传来极轻的一声剑鸣，像在送客。铁伯没有喊你，只把荒草重新拢了拢。', fx:{}, costs:[], months:0 },
    { label:'摊开掌心剑纹，与断剑遥遥相和', hint:'以纹应剑', approach:'craft', outcome:'剑纹与断剑同时亮起，荒丘上几十柄锈剑齐齐震鸣，像在迎一位归人；铁伯看得眼眶发红。', fx:{atk:4,insight:2}, costs:['气血翻涌'], flags:{sword_chorus:true}, hidden:true }
  ]
},
{
  id:'ev_life_dan_ding', lifeId:'dan_ding_qi_tu', title:'陈米入丹', style:'温情', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','丹炉','陈米'],
  text:'药庐灶间只剩裂炉里一点火星，柳婆婆把最后一把陈米推到你面前，说今晚只有这些了。\n\n巷口的阿禾带着两个更小的孩子蹲在门边，眼睛盯着米袋，谁也没出声。\n\n你看着裂炉缝里那点暗红，忽然想试试，能不能把米香也炼进丹里。',
  speaker:'柳婆婆', say:'炼不成也别勉强，熬锅稀粥，孩子们也能垫垫肚子。',
  who:'药婆柳婆婆想让巷口几个孩子今晚有口热食；裂炉里的旧火想再试一次成丹。',
  whyNow:'米缸见了底，阿禾带着两个更小的孩子蹲在门边，天黑前再不生火，今晚就得饿着。',
  whyYou:'你正好在药庐帮工，柳婆婆见你盯着裂炉看了半天，便把最后一把陈米推到你手边。',
  nextStep:'若没人试，柳婆婆会把陈米熬成稀粥，丹炉彻底熄火，她以后再也不提炼米丹的事。',
  time:'黄昏，灶火将熄', spot:'clinic',
  evidence:['裂炉缝里只剩一点暗红火星','米袋底刮得出声，确实只剩一把陈米'],
  refuse:'柳婆婆把陈米熬成稀粥，几个孩子分着喝了，裂炉冷透，阿禾临走时回头看了炉子一眼。',
  roles:[{id:'liupo', name:'柳婆婆', role:'药庐药婆'}, {id:'ahe', name:'阿禾', role:'巷口孩子'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的丹炉讲究灵火，裂炉虽破却能聚火；你炼出的丹会带一丝烟火气，修士看不上，凡人吃了却格外养人。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，柳婆婆会把炉边那本缺页的丹谱交给你，阿禾也会自告奋勇替你拉风箱，火候能比平日稳上许多。' }
  ],
  choices:[
    { label:'以陈米入炉，试着炼一炉辟谷丹', hint:'以米试丹', approach:'craft', outcome:'炉盖揭开，竟真成了三枚带米香的丹丸。柳婆婆尝了一颗，笑得眼睛都眯了，阿禾攥着剩下两枚不肯撒手。', fx:{insight:2,good:4}, costs:['耗去一把陈米'] },
    { label:'把陈米熬成稀粥，先分给巷口孩子', hint:'熬粥分食', approach:'favor', outcome:'你支起小锅熬了一锅稀粥，阿禾和两个孩子捧着碗喝得头也不抬，柳婆婆说这才像话。', fx:{good:6,heart:1}, costs:['没炼成丹'] },
    { label:'把米放回灶台，说自己不会炼', hint:'不碰裂炉', approach:'exit', outcome:'你把陈米放回灶台，退到门边。柳婆婆自己生火熬了粥，炉里的火星在天黑前熄了。', fx:{}, costs:[], months:0 },
    { label:'以泥灰补小裂缝，再在丹面刻上米纹', hint:'补炉刻纹', approach:'craft', outcome:'三枚丹丸表面浮出细细的米穗纹，火候稳得出奇。柳婆婆看了半天，说你这孩子炼的不是丹，是念想。', fx:{insight:3,good:3}, costs:['补炉费了半宿'], flags:{mended_furnace:true, rice_pill:true}, hidden:true }
  ]
},
{
  id:'ev_life_yao_zu', lifeId:'yao_zu_xue_mai', title:'北山伤狼', style:'温情', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','北山','狼群'],
  text:'雪后你在北山洞口避风，洞外雪地忽然多了几串爪印，三只野狼从松林里绕出来，却没有扑上来。\n\n头狼左耳多了一道新伤，血冻成暗红冰碴。它低头把一只野兔推到洞口，又朝山外低呜了一声。\n\n你身上那点青鳞暖意让狼群停住了脚步，头狼歪着头看你，像在等你开口。',
  speaker:'', say:'',
  who:'头狼灰耳想让你替它看看耳后的伤，也想警告你山外有猎妖司的人；猎妖司探子赵七正循着狼迹往山上摸。',
  whyNow:'猎妖司的旗号已经扎到山脚，灰耳耳后的弩箭断在肉里，狼群再拖下去就会被循着血腥找到洞口。',
  whyYou:'你身上带着青鳞气息，狼群闻见后没有扑上来，灰耳反而把猎物推到你脚边，朝你低下了头。',
  nextStep:'若没人管，灰耳会带伤引开猎妖司，狼群四散，山洞口会被钉上猎妖司的木牌。',
  time:'雪后傍晚', spot:'wild',
  evidence:['头狼左耳有一道新弩伤，血冻成暗红冰碴','山脚官道上插着猎妖司的旗号，旗角还沾着新泥'],
  refuse:'灰耳带着狼群连夜迁走，雪地上留了一串带血的爪印，山洞口第二天钉上了猎妖司的木牌。',
  roles:[{id:'huier', name:'灰耳', role:'北山头狼'}, {id:'zhaoqi', name:'赵七', role:'猎妖司探子'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'妖族'}, body:'万妖古界的北山归妖庭巡猎管，狼群颈上都有旧血契；灰耳向你低头，是把你当成了能替它们作保的血脉。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能看清灰耳耳后的弩箭断在肉里，狼群会主动让开洞口，让你替它取箭。' }
  ],
  choices:[
    { label:'替灰耳清理耳后伤口，把断箭拔出来', hint:'拔箭疗伤', approach:'favor', outcome:'你替灰耳清掉冻血，拔出半截弩箭。它舒服地眯起眼，狼群围着你趴了一圈，像在守夜。', fx:{good:4,insight:1}, costs:['手上沾了狼血'] },
    { label:'顺着狼群指的方向，摸到山外看动静', hint:'探山外路', approach:'evidence', outcome:'狼群带你绕到山脊背面，你看见猎妖司的旗号正在山下扎营，营边还拴着三条猎犬。', fx:{insight:2}, costs:['被探子远远瞥见'], flags:{saw_hunters:true} },
    { label:'把野兔留在洞口，自己绕道下山', hint:'不沾狼群', approach:'exit', outcome:'你把野兔放回雪地，退着离开洞口。灰耳低呜了一声，没有追来，狼群很快隐进林子。', fx:{}, costs:[], months:0 },
    { label:'亮出青鳞，与灰耳再结一次旧契', hint:'以鳞结契', approach:'favor', outcome:'青鳞亮起，灰耳额心也浮出青光。你能清楚感觉到它的念头：山外有人，别去。它还把一只小狼崽推到你面前。', fx:{heart:2,insight:2}, costs:['青鳞发烫'], flags:{wolf_pact:true}, hidden:true }
  ]
},
{
  id:'ev_life_long_zu', lifeId:'long_zu_yi_mai', title:'海眼敲钟', style:'悲壮', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','东海','海眼'],
  text:'你借宿东海渔村，夜里被海底传来的闷响惊醒，不像风浪，倒像很远的地方有人在敲钟。\n\n村里的老潮伯蹲在礁石上抽烟，说海眼又开始漏了，今夜潮位比往常高了两尺。\n\n你站上礁石时，海底的钟声忽然停了一拍，像认出了你身上那点龙族血脉。',
  speaker:'老潮伯', say:'海眼一漏，潮声就像敲钟。三十年前也这样，后来淹了半条滩。',
  who:'渔村老人老潮伯想赶在涨潮前把堤坝再垒高，也想弄清海眼为什么又响；海底龙柱的残魂在等一个带龙息的人。',
  whyNow:'今夜潮位比往常高了两尺，海眼裂缝正在冒暗红水汽，天亮前不压住，渔村低处的人家会被淹。',
  whyYou:'你路过渔村借宿，站在礁石上时，海底的钟声忽然停了一拍，老潮伯见你脸色不对，把压舱的旧铁链拖了出来。',
  nextStep:'若没人管，潮水会漫过旧滩，老潮伯只能带着村民往山上搬，海眼裂缝会被沙石彻底堵死。',
  time:'涨潮前的夜里', spot:'wild',
  evidence:['海面漂着一层暗红水汽，闻着有铁锈味','礁石缝里的旧钟绳自己晃了一下，铃舌却早锈住了'],
  refuse:'潮水漫过旧滩，渔村低处的三间屋进了水，老潮伯带人往山上搬，海眼的事再没人敢提。',
  roles:[{id:'laochaobo', name:'老潮伯', role:'渔村老人'}, {id:'axi', name:'阿汐', role:'渔村孩子'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'海洋神域'}, body:'深海古殿的海眼是旧龙宫的水门，潮声其实是门后的守门钟；你亮出龙息，门缝里会浮出半截龙柱的纹路。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老潮伯会把村里压舱的旧铁链交给你，阿汐也敢提灯跟你到礁石边，潮声里能听出更清楚的敲击节拍。' }
  ],
  choices:[
    { label:'潜入海底，去看海眼裂缝的真相', hint:'下海探眼', approach:'evidence', outcome:'你潜到海底，看见裂缝正往外冒暗红水汽，旁边压着半截断裂龙柱，柱上刻纹还在微微发亮。', fx:{insight:2,hp:-2}, costs:['气血 -2','憋气过久'], flags:{saw_sea_eye:true} },
    { label:'先帮渔村搬石头加固堤坝', hint:'垒堤护村', approach:'favor', outcome:'你帮村里搬了一夜石头，堤坝加高了三尺。第二天潮水果然漫过旧滩，却没进一户人家。', fx:{good:6,hp:-2}, costs:['肩背酸痛'] },
    { label:'把窗关紧，装作没听见潮声', hint:'不碰海眼', approach:'exit', outcome:'你关上窗，潮声在夜里响了一整宿。天亮时渔村门口积了一层海水，老潮伯坐在堤上发愁。', fx:{}, costs:[], months:0 },
    { label:'站上礁石，以龙息引动龙柱残纹', hint:'龙息应柱', approach:'craft', outcome:'你的龙角与海底龙柱同时亮起，潮声骤停半刻。你听见祖龙残魂极轻的一句：海眼，交给你了。', fx:{insight:3,atk:2}, costs:['龙息耗去大半'], flags:{sea_eye_marked:true}, hidden:true }
  ]
},
{
  id:'ev_life_ru_dao', lifeId:'han_men_shu_sheng', title:'残经暖纸', style:'温情', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','书院','残经'],
  text:'书院熄灯后，你借着窗外月光整理待卖的旧书，一册残经从书堆里滑出来，页角还带着火燎痕。\n\n翻到「为生民立命」五字时，纸面忽然透出一线暖光，连模糊的笔迹都清楚了几分。\n\n同窗阿砚凑过来看，待卖书的单子就压在桌角，明早清点的人就会来搬。',
  speaker:'阿砚', say:'这纸怎么自己发热？山长要是看见，兴许就不卖了。',
  who:'同窗阿砚想弄明白残经为什么会发光；老山长陆夫子想保住这册残经，又怕坏书院清点的规矩。',
  whyNow:'书院明日要清点旧书，缺页残卷都要拉去镇上换纸钱，这册残经已经在待卖堆里。',
  whyYou:'你借宿书院，夜里帮阿砚收拾旧书，残经正好落在你手边，暖光只在你翻页时亮。',
  nextStep:'若没人管，明早残经会被捆进废纸车，阿砚会被山长叫去抄书抵账，那五个字再没人读到。',
  time:'熄灯后到清点前夜', spot:'school',
  evidence:['残经页角有被火燎过的旧痕，字却清楚','待卖书堆上压着一张明早清点的单子'],
  refuse:'清点照常进行，残经被捆上废纸车，阿砚追到门口也没敢拦，山长把书院的旧规矩又念了一遍。',
  roles:[{id:'ayan', name:'阿砚', role:'书院同窗'}, {id:'lufuzi', name:'陆夫子', role:'书院老山长'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的书院供着文脉碑，残经上的暖光其实是浩然气；你若把五字抄正，碑林里会有一块旧碑轻轻回响。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，陆夫子会披衣来查夜，见你在读残经，便把书库钥匙交给你，让你自己决定留书还是交账。' }
  ],
  choices:[
    { label:'提笔把五字抄十遍，在空白处写下疑问', hint:'抄经问疑', approach:'craft', outcome:'抄到第七遍时，笔尖压得桌面微微一沉，墨迹透出暖光。你在页边写下：圣人立命，可圣人的命谁立？纸页轻轻响了一声。', fx:{insight:2,heart:1}, costs:['手腕发酸'], flags:{asked_sage:true} },
    { label:'把残经拿给阿砚一起读，替他讲透这五字', hint:'共读传意', approach:'favor', outcome:'阿砚凑过来，两人就着月光读了一夜。天亮时他揉着眼睛说，这书怎么越读越暖，待卖单上的名字也漏了这册。', fx:{good:4,insight:1}, costs:['一夜没睡'] },
    { label:'把残经合上，放回待卖堆', hint:'不沾旧经', approach:'exit', outcome:'你把残经放回书堆，暖光立刻暗了下去。阿砚看了你一眼，没说什么，抱着废纸单走了。', fx:{}, costs:[], months:0 },
    { label:'把这一页抄给书院所有寒门弟子', hint:'抄页分送', approach:'favor', outcome:'第二天，十几个寒门弟子都收到了抄页，朗朗书声从东厢传到西厢，陆夫子站在廊下听了很久。', fx:{good:7,insight:2}, costs:['抄了一整夜'], flags:{lamps_passed:true}, hidden:true }
  ]
},
{
  id:'ev_life_du_ming', lifeId:'du_ming_san_xiu', title:'骰盅听点', style:'幽默', tier:'normal', cat:'人生', age:[0,999999],
  kind:'conflict', tags:['人生','赌坊','残局'],
  text:'小赌坊里正吵得不可开交，铁匠铺少东家石大勇把最后一把工钱全押了，输了却不肯认，说骰子有问题。\n\n庄家瘦猴咬定骰子没毛病，袖口却鼓着一块。两个看场的已经绕到石大勇身后。\n\n你扫了一眼骰盅，心里已经把点数数清了，嘴角没忍住动了一下。',
  speaker:'石大勇', say:'这骰子有问题！最后一把不算！',
  who:'铁匠铺少东家石大勇输红了眼想讨回本钱；庄家瘦猴咬定骰子没问题，其实袖里藏着灌铅骰子；老赌客常叔只想看热闹。',
  whyNow:'石大勇把最后一把工钱全押上了，庄家已经叫来两个看场的，再闹下去就要动手。',
  whyYou:'你站在赌桌边看了两眼，骰盅还没揭你就轻轻笑了一声，庄家怕你看穿，先把话头递到你面前。',
  nextStep:'若没人开口，石大勇会被看场的拖出去，欠条按上手印，铁匠铺这个月工钱都发不出。',
  time:'傍晚，最后一把开盅前', spot:'market',
  evidence:['骰盅底沿有一圈细得几乎看不见的缝','石大勇押的碎灵石还带着铁匠铺的炉灰'],
  refuse:'石大勇被看场的拖出去按了欠条，瘦猴把骰盅收进柜台，赌坊里再没人敢押最后一把。',
  roles:[{id:'shidayong', name:'石大勇', role:'铁匠铺少东家'}, {id:'shouhou', name:'瘦猴', role:'赌坊庄家'}, {id:'changshu', name:'常叔', role:'老赌客'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'星墟的赌坊用星砂骰，点数会映在验账灯上；你只消报出灯上暗纹，庄家便没法赖，看场的也不敢在灯下动手。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，常叔会主动把座位让给你，瘦猴也会收起看场的，改口请你上桌「评个理」。' }
  ],
  choices:[
    { label:'当众报出骰盅里的点数', hint:'报点揭盅', approach:'evidence', outcome:'你报出点数，骰盅揭开，分毫不差。满堂安静一瞬，随后有人拍桌叫好，瘦猴的脸白了。', fx:{insight:2,good:3}, costs:['被庄家记恨'] },
    { label:'替石大勇垫一半钱，把欠条先撕了', hint:'垫钱平账', approach:'favor', outcome:'你把碎灵石拍在桌上，石大勇红着眼朝你道谢。后来你才知道他是城南铁匠铺的少东家，铺里给你留了一把好刀。', fx:{stones:-8,good:5}, costs:['灵石 -8','欠条记你名下'] },
    { label:'把茶钱搁在桌上，转身出赌坊', hint:'不沾赌局', approach:'exit', outcome:'你转身出了赌坊，身后传来骰盅砸桌的声响。石大勇后来怎样，你没再回头打听。', fx:{}, costs:[], months:0 },
    { label:'趁乱把灌铅骰子全赢过来，当众砸开', hint:'赢骰砸假', approach:'trade', outcome:'你连赢七把，把瘦猴的假骰子全赢了过来，当众砸开，里面滚出铅粒。围观的人拍手叫好，瘦猴脸都绿了。', fx:{stones:15,good:4}, costs:['赌坊从此不欢迎你'], flags:{exposed_dice:true}, hidden:true }
  ]
},
{
  id:'ev_life_qi_ling', lifeId:'qi_ling_zhuan_sheng', title:'断刀藏纹', style:'悲壮', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','铁铺','断刀'],
  text:'雨夜你进铁铺躲雨，炉边搁着一柄断刀，刀身裂纹里嵌着极细的剑纹，像有人把星光敲进了铁里。\n\n你伸手一摸，识海里忽然响起一声极轻的剑鸣，像在唤旧友。\n\n铁匠老鲁手背烫起了一串泡，说这刀烧了三炉都接不上，刀主今夜就要来取。',
  speaker:'老鲁', say:'这刀我接了三天，火一烧，纹路就自己往回收。',
  who:'刀主蒙面客想把断刀接回原样，不愿说刀的来历；铁匠老鲁怕砸了招牌，更怕刀纹里的东西。',
  whyNow:'刀主给了三日工期，今夜是最后期限，老鲁烧了三炉都接不上，刀身裂纹反而越烧越亮。',
  whyYou:'你进铺子躲雨，伸手一摸断刀，识海里就响起一声极轻的剑鸣，老鲁立刻把位置让给你。',
  nextStep:'若没人管，老鲁会硬把刀焊上交差，刀纹断成两截，刀主取刀时会发现刀里的旧念已经散了。',
  time:'雨夜，交刀前一夜', spot:'city',
  evidence:['刀身裂纹里嵌着极细的剑纹，像铸进去的','炉边摆着两截烧废的焊条，老鲁手背烫起了泡'],
  refuse:'老鲁把刀硬焊上，刀主取刀时什么也没说，付了工钱就走；老鲁从此不再接断刀活。',
  roles:[{id:'laolu', name:'老鲁', role:'铁铺铁匠'}, {id:'mengmiant', name:'蒙面刀主', role:'送刀客人'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{world:'qingming'}, body:'青冥剑界的铁铺认剑纹，刀身裂纹里的纹路像剑宗旧印；你若在铺里接刀，巡街剑修会循着剑鸣过来看一眼。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老鲁会把压箱底的寒铁夹片拿出来，刀主也会摘下兜帽，让你看清他眉骨上那道旧剑伤。' }
  ],
  choices:[
    { label:'把断刀重新接好，让剑纹重新连成一线', hint:'接刀续纹', approach:'craft', outcome:'你花了半夜把断刀接好，刀身剑纹连成一线。刀主取刀时多给了一倍工钱，老鲁把招牌擦得锃亮。', fx:{stones:12,insight:1}, costs:['熬了半夜眼'] },
    { label:'问刀主这刀从哪来，再拓下刀纹', hint:'问源拓纹', approach:'evidence', outcome:'刀主说是在旧战场捡的，那里还埋着许多无人认领的断兵。你拓下刀纹，发现与铸剑山庄旧印一模一样，只少最末一道火纹。', fx:{insight:2}, costs:['刀主起了戒心'], flags:{learned_old_field:true} },
    { label:'把刀放回炉边，说自己不懂接刀', hint:'不碰断刀', approach:'exit', outcome:'你把断刀放回炉边，退到檐下。老鲁叹了口气，自己添了一炉火，刀鸣在雨里慢慢弱下去。', fx:{}, costs:[], months:0 },
    { label:'以自身器灵气息唤醒断刀旧念', hint:'器灵唤念', approach:'craft', outcome:'断刀在你手里轻轻一震，传出一句很淡的念头：旧主已去，剑也该歇了。刀身裂纹自己合拢，剑鸣归于平静。', fx:{insight:3,heart:1}, costs:['识海发空'], flags:{old_sword_rested:true}, hidden:true }
  ]
},
{
  id:'ev_life_zhen_dao', lifeId:'zhen_dao_qiu_tu', title:'墙砖薄片', style:'悬疑', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','阵狱','残图'],
  text:'阵狱墙角有块砖比别处松，你扫到那里时，砖缝里透出一股凉意。\n\n抠开砖后，半张刻满阵纹的薄石片贴在墙心里，边缘留着前人指甲磨出的血痕。\n\n杂役阿棋提着水桶站在三步外，看见石片，脸色一下子变了。',
  speaker:'阿棋', say:'别出声，那是主阵外围的泄压纹。今夜换阵眼，墙一封就再取不出来了。',
  who:'阵狱杂役阿棋想弄明白主阵底下压着什么；守狱阵师想掩盖三十年前旧阵师失踪的事。',
  whyNow:'今夜阵狱要换阵眼，石砖会被封死，石片若不取走，天亮后就会被新阵纹盖住。',
  whyYou:'你被派来清扫墙角，手指摸到砖缝里的凉意，阿棋见你停手，才压低声音让你抠开看看。',
  nextStep:'若没人管，换阵后石砖封死，阿棋会被调去守外门，旧阵师留下的线索再没人知道。',
  time:'换阵前夜，巡夜前', spot:'abyss',
  evidence:['石片边缘留着前人指甲磨出的血痕','墙角砖缝比别处松，砖面有被反复抠过的划痕'],
  refuse:'换阵照常进行，石砖被新泥封死，阿棋调去外门，阵狱里再没人提三十年前失踪的老阵师。',
  roles:[{id:'aqi', name:'阿棋', role:'阵狱杂役'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'魔法'}, body:'魔法学院的阵狱地下刻着古咒回路，石片上的阵纹与禁书库封页同源；你若把阵纹拓进识海，会被巡夜傀儡记下魔力波动。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，阿棋会把巡夜的时辰表分你一半，你还能摸到石片背面刻着的半行小字。' }
  ],
  choices:[
    { label:'把石片上的阵纹拓进识海', hint:'拓纹入识', approach:'evidence', outcome:'石片上的阵纹是主阵外围的泄压纹。你记下走向，心里对主阵多了几分底，阿棋也松了口气。', fx:{insight:2}, costs:['识海发胀'] },
    { label:'把石片递给阿棋，听他讲旧事', hint:'交片问旧', approach:'favor', outcome:'阿棋摸着刻痕，声音发颤：这是三十年前一个老阵师留下的，他说主阵底下还有一层。阿棋把知道的都告诉了你。', fx:{insight:2,good:3}, costs:['欠阿棋一个承诺'], flags:{learned_under_layer:true} },
    { label:'把石片塞回墙缝，抹平灰', hint:'藏回原处', approach:'exit', outcome:'你把石片按原样塞回墙缝，连灰都抹平了。日后若有人来查，什么也找不到，阿棋看了你一眼没作声。', fx:{}, costs:[], months:0 },
    { label:'以阵眼之力顺着石片感应主阵底层', hint:'顺纹探底', approach:'craft', outcome:'石片在掌心发烫，你顺着阵纹摸到主阵下方，那里竟还有一座被压住的旧阵，阵心锁着一枚断齿的铜钥。', fx:{insight:3,atk:1}, costs:['掌心烫出红印'], flags:{felt_under_array:true}, hidden:true }
  ]
},
{
  id:'ev_life_tian_ji', lifeId:'tian_ji_mang_zhe', title:'茶棚看线', style:'悬疑', tier:'normal', cat:'人生', age:[0,999999],
  kind:'conflict', tags:['人生','茶棚','观线'],
  text:'你在茶棚歇脚，邻桌两个商人压低声音商量怎么吞掉合伙人的货，货单在桌下压着一角。\n\n你闭着眼看了一会儿，忽然开口：你们头顶的线，一根往牢里去了。\n\n年轻的那个手一抖，茶碗盖磕在桌上。年长的按住他，回头朝你打量。',
  speaker:'胡掌柜', say:'小兄弟，方才那话是什么意思？',
  who:'胡掌柜与吴二想吞掉合伙人的货，又怕事情败露；茶棚老板老孙不想自己的棚子被官差翻查。',
  whyNow:'货船今晚靠岸，两人约了牙人在茶棚碰头，过了今晚货就转手，官差再查也来不及。',
  whyYou:'你坐在邻桌，闭着眼却把两人的盘算说了个正着，胡掌柜以为你听见了什么，先按住吴二，回头找你搭话。',
  nextStep:'若没人点破，两人今晚把货转走，合伙人会因亏空被债主逼上门，茶棚也会被官差翻个底朝天。',
  time:'午后，货船靠岸前', spot:'inn',
  evidence:['两人桌下压着一张货单，边角印着合伙人的商号','吴二袖口沾着船舱特有的桐油'],
  refuse:'两人当晚把货转走，合伙人第二日被债主堵门，茶棚被官差翻查，老孙的茶碗碎了两只。',
  roles:[{id:'huzhanggui', name:'胡掌柜', role:'年长商人'}, {id:'wuer', name:'吴二', role:'年轻商人'}, {id:'laosun', name:'老孙', role:'茶棚老板'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的茶棚里，商人头顶的线连着渡簿，货单上写的不是货，是抵给阴差的船钱；你若顺着线看，会看见更深的收网纹。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能看清年长商人头顶那根线分出三股，一股连牢狱，一股连城外破庙，还有一股细线缠在茶棚老板老孙的手腕上。' }
  ],
  choices:[
    { label:'把线的走向用茶水画在桌上', hint:'画线指路', approach:'evidence', outcome:'你在桌上画出一条歪线，指向城外破庙。胡掌柜盯了半天，忽然起身追了出去，吴二抓起货单跟在后头。', fx:{insight:2}, costs:['被吴二记住脸'] },
    { label:'低声劝胡掌柜把货单退回，别拖老孙下水', hint:'劝退止损', approach:'favor', outcome:'胡掌柜脸色变了几变，最终把货单撕了半张。老孙端茶过来时手不抖了，偷偷给你添了一碟花生。', fx:{good:4,insight:1}, costs:['得罪吴二'] },
    { label:'低头把茶喝完，不再多嘴', hint:'不惹祸事', approach:'exit', outcome:'你低头把茶喝完，那两人结账走了。后来听说他们半路翻了车，货全掉进河里，老孙的茶棚倒是没事。', fx:{}, costs:[], months:0 },
    { label:'顺着那根线看见更远处的收网纹', hint:'追线看网', approach:'evidence', outcome:'线的尽头连着一枚极小的玉牌纹路。你记住了那个纹样，心里第一次对所谓天命起了疑。', fx:{insight:3}, costs:['头疼了半日'], flags:{saw_net:true}, hidden:true }
  ]
},
{
  id:'ev_life_you_ming', lifeId:'you_ming_yin_lu', title:'纸船小魂', style:'温情', tier:'normal', cat:'人生', age:[0,999999],
  kind:'encounter', tags:['人生','忘川','渡魂'],
  text:'黄昏的忘川河堤上蹲着一个湿漉漉的小魂，手里攥着一只纸船，船底已经浸透。\n\n它抬头看你，声音细细的：我娘说纸船放到河里就能回家，可我的船总也漂不远。\n\n补网的老舟子何伯坐在船头，朝你摇了摇头，说雾快起了，暗流会把船卷回来。',
  speaker:'小魂阿团', say:'摆渡哥哥，我的船为什么总漂不远？',
  who:'小魂阿团想把纸船送到下游，回到娘身边；老舟子何伯怕小魂在河堤上哭散了魂，又不知怎么帮它。',
  whyNow:'河面起雾，雾一起，忘川暗流就会把纸船卷回来，小魂的魂气已经淡得透光。',
  whyYou:'你走到河堤边，小魂抬头看你，把你当成能撑船的人；何伯也正为这只纸船发愁。',
  nextStep:'若没人管，雾起后纸船会被暗流打翻，小魂的魂气散在河堤上，何伯只能收走它剩下的半只纸船。',
  time:'黄昏起雾前', spot:'ferry',
  evidence:['纸船船角折得歪歪扭扭，船底已经浸透','小魂脚边有一串湿脚印，走到河堤就断了'],
  refuse:'雾起后纸船被暗流卷翻，小魂蹲在河堤上慢慢变淡，何伯把半只纸船压在船板下，念了半宿渡文。',
  roles:[{id:'atuan', name:'阿团', role:'河堤小魂'}, {id:'hebo', name:'何伯', role:'补网老舟子'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉的忘川河堤上，小魂不能离水太远；你若把纸船放进忘川，得先向河神讨一句渡约，否则船会被暗流送回来。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，何伯会把旧舟的撑杆借给你，小魂也会想起更多家里的事，能说清它娘住在哪一段河岸。' }
  ],
  choices:[
    { label:'替它把纸船重新折紧，再放进河里', hint:'折船送渡', approach:'craft', outcome:'你把船角折得更紧实，纸船顺着水漂出去很远。小魂眼睛亮了起来，朝你挥挥手，自己跟着纸船走了。', fx:{good:5,heart:1}, costs:['湿了半截袖子'] },
    { label:'撑起旧舟，带它回人间河岸看一眼', hint:'撑舟送望', approach:'favor', outcome:'你撑着何伯的旧舟带它回了人间河岸。它趴在船头看了很久自家的灯，才小声说：可以走了。', fx:{good:5,heart:1}, costs:['欠何伯半船灯油'], flags:{ferried_child:true} },
    { label:'把纸船放回堤上，转身离开河岸', hint:'不渡孤魂', approach:'exit', outcome:'你把纸船放回它手边，退上石阶。雾很快漫上来，河堤上只剩一点模糊的水光，何伯叹了口气。', fx:{}, costs:[], months:0 },
    { label:'以引魂灯照出它娘此刻的模样', hint:'照灯见亲', approach:'craft', outcome:'灯面映出一个妇人正把一只纸船放进河里。小魂看着看着笑了，身影慢慢化成一点暖光，落在灯芯上。', fx:{heart:2,insight:2}, costs:['灯油短了一截'], flags:{child_at_peace:true}, hidden:true }
  ]
},
{
  id:'ev_life_kui_lei', lifeId:'kui_lei_shi', title:'木偶抱衣', style:'悬疑', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','木偶','夜行'],
  text:'半夜你被极轻的脚步声惊醒，睁眼看见阿木踮着脚往门外走，怀里抱着你的旧外衣。\n\n它走得很慢，木脚踩在地上几乎没有声音，经过门槛时还回头看了你一眼，像怕吵醒你。\n\n院墙塌了半边，北风正往屋里灌，老木匠鲁伯的修理箱就放在门边。',
  speaker:'', say:'',
  who:'木偶阿木想替你挡住夜里的风，却怕吵醒你；老木匠鲁伯担心阿木的木心受潮裂开，想把阿木收回铺里修。',
  whyNow:'今夜起了北风，院墙塌了半边，阿木胸口那颗木心在夜里咔咔作响，鲁伯明日一早就要来取回它。',
  whyYou:'你借宿在鲁伯院里，阿木半夜抱着你的旧外衣出门，正好被你看见。',
  nextStep:'若没人管，阿木会在院里站到天亮，木心受潮裂开，鲁伯只能把它拆成木料修门板。',
  time:'北风夜，半夜到天亮前', spot:'home',
  evidence:['阿木脚底沾着院里的湿泥，走路却没声音','你的旧外衣少了最上面那件，门闩被人从外头轻轻拨开'],
  refuse:'天亮后鲁伯把阿木抱回铺子拆开，木心裂了一道缝，院里石凳上留着一件叠好的旧外衣。',
  roles:[{id:'amu', name:'阿木', role:'老木匠做的木偶'}, {id:'lubo', name:'鲁伯', role:'老木匠'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'魔法'}, body:'魔法学院附近的木偶用魔丝牵动，阿木胸口的木心其实是半枚旧魔核；你若以魔力探它，会看见它一直在重复「挡风」这个念头。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能听见阿木胸口木心发出极轻的咔咔声，也能在门后发现鲁伯留下的修理工具与一张字条。' }
  ],
  choices:[
    { label:'装睡不动，看阿木要去哪里', hint:'装睡旁观', approach:'evidence', outcome:'阿木走到院中，把旧外衣披在石凳上，又搬了块石头压住衣角，像在替你挡风。', fx:{insight:1,heart:1}, costs:['吹了半宿冷风'], flags:{amu_cares:true} },
    { label:'起身叫住阿木，接过它怀里的外衣', hint:'叫住接衣', approach:'favor', outcome:'阿木僵在原地，木手还抱着外衣。你走过去接过衣服，它胸口那颗木心轻轻亮了一下，才慢慢转身回屋。', fx:{heart:1,good:2}, costs:['欠阿木一句谢'], flags:{amu_coat:true} },
    { label:'翻个身把被子拉紧，装作没看见', hint:'不惊木偶', approach:'exit', outcome:'你翻过身，脚步声在门口停了很久才远。天亮时旧外衣叠得整整齐齐放在你枕边，阿木靠在门边不动了。', fx:{}, costs:[], months:0 },
    { label:'以腕丝探向阿木胸口，听木心里的念头', hint:'探丝听心', approach:'craft', outcome:'你顺着丝线探过去，听见木心里极轻的一声：冷。你这才发现它一直在替你挡夜里的风，木心已经冻得发白。', fx:{heart:2,insight:2}, costs:['腕丝冻僵'], flags:{amu_heart_heard:true}, hidden:true }
  ]
},
{
  id:'ev_life_du_gu', lifeId:'du_gu_yi_xian', title:'毒草陈艾', style:'温情', tier:'important', cat:'人生', age:[0,999999],
  kind:'conflict', tags:['人生','疫区','药锅'],
  text:'疫区棚子里的药锅见了底，七个孩子还躺在草席上高热不退。\n\n你翻遍药篓，只剩半株毒草和一把陈艾，锅底刮下来的药渣已经发黑。\n\n帮忙的阿苓守在锅边，最小的孩子烧得直说胡话，棚外的大人都围着不敢进来。',
  speaker:'阿苓', say:'锅底刮不出药了，还有七个孩子没退热。那半株毒草……没人敢碰。',
  who:'阿苓想保住疫区七个孩子，药锅却见了底；疫区里的大人都不敢碰那半株毒草，怕吃死人。',
  whyNow:'入夜后高热会再起，七个孩子里最小的已经烧得说胡话，天亮前再退不了热就撑不住。',
  whyYou:'你送药进疫区，阿苓见你翻药篓的样子像懂药，便把最后半株毒草和一把陈艾递到你面前。',
  nextStep:'若没人配药，阿苓会冒险熬一锅陈艾水给孩子灌下去，热退不下来，疫区的人会把药锅砸了赶她走。',
  time:'入夜到天亮前', spot:'clinic',
  evidence:['药锅底只剩一层焦黑药渣','七个孩子额上敷的湿布都烫手，最小那个在说胡话'],
  refuse:'阿苓熬了陈艾水，七个孩子热度只退了一点，天亮时疫区里传出哭声，药锅被砸了半口。',
  roles:[{id:'aling', name:'阿苓', role:'疫区帮忙的姑娘'}],
  requires:[], excludes:[], cooldown:20,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的疫区缺的是净水，毒草外敷不入口就不算破戒；守门僧若看见你把药分给孩子，会睁一只眼闭一只眼。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你翻药篓时还能找出一小把干姜与半块陈皮，配药余地更大，阿苓也肯替你去邻铺借秤。' }
  ],
  choices:[
    { label:'以毒草配陈艾熬一锅，自己先尝一口', hint:'先尝后分', approach:'craft', outcome:'药汤乌黑发苦，你喝下第一口，确认毒性可控才分给孩子。七个孩子陆续退了热，你守在锅边直到最后一个小声喊饿。', fx:{good:6,hp:-2,insight:1}, costs:['气血 -2','舌根发苦'], flags:{plague_lore:true} },
    { label:'把毒草先在自己身上试一遍，再交给阿苓分', hint:'试毒配药', approach:'favor', outcome:'你确认毒性可控才让阿苓分给孩子。药效慢些却稳妥，七个孩子都熬了过来，阿苓把你的法子记在了药方背面。', fx:{good:6,insight:1}, costs:['试药伤胃','欠阿苓一顿饭'] },
    { label:'把药篓留在门口，退出疫区', hint:'不接药锅', approach:'exit', outcome:'你把药篓搁在门槛边退了出去，身后传来阿苓搅药的声音。后来你听说七个孩子熬了过来，只是没人知道药是谁配的。', fx:{}, costs:[], months:0 },
    { label:'把毒草碾碎，敷在孩子们的涌泉穴上', hint:'外敷退热', approach:'craft', outcome:'毒草外敷退热更快，七个孩子一夜之间都退了烧。阿苓说姐姐你连草根都会救人，把剩下的毒草根小心收好。', fx:{good:7,insight:2}, costs:['碾药磨破指头'], flags:{plague_lore:true}, hidden:true }
  ]
},
{
  id:'ev_life_zhe_xian', lifeId:'zhe_xian_gui_wei', title:'落星旧井', style:'悲壮', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','旧井','星屑'],
  text:'村外旧井相传落过流星，井口早被荒草盖住，你拨开草时，井底竟亮着一点细碎星光。\n\n你俯身去看，星光里映出一座悬在云端的冷清仙殿，殿门半掩，像在等谁推开。\n\n看井的秦婆婆提着灯赶来，说这井三十年没亮过，今夜仙门巡使正好路过村口。',
  speaker:'秦婆婆', say:'这井三十年没亮过了，你一来它就亮。天亮前巡使要是看见，整口井都保不住。',
  who:'看井的秦婆婆怕井里星光招来仙门的人，又想知道井底到底封着什么；挑水的后生阿石想打水，却被星光吓得不敢靠近。',
  whyNow:'今夜仙门巡使会路过村口查探灵光，井底星屑亮得压不住，天亮前不处理，整口井都会被仙门封走。',
  whyYou:'你刚走到井边，星屑就自己浮起来，秦婆婆认定这光跟你有关，阿石也把水桶递给你。',
  nextStep:'若没人管，仙门巡使天亮会封井取光，秦婆婆被赶出井屋，阿石家连饮水都断了。',
  time:'星现到天亮前', spot:'wild',
  evidence:['井底星光映出一座悬在云端的冷清仙殿','井沿石缝里嵌着几粒细碎银白屑，像流星烧剩的渣'],
  refuse:'天亮时仙门巡使封了井口，秦婆婆搬去村尾，井底星光被收进一只玉匣带走了。',
  roles:[{id:'qinpo', name:'秦婆婆', role:'看井老妇'}, {id:'ashi', name:'阿石', role:'挑水后生'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的旧井连着仙门废阵，星屑是阵盘漏下的碎光；你若捧起星屑，仙骨碎片会自己发烫，引来巡使的罗盘轻响。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，秦婆婆会把井屋的旧灯借给你，井底星屑会多映出一段画面：许多发光碎片被锁在同一座阵盘上。' }
  ],
  choices:[
    { label:'把星屑捧起来，任它融进掌心', hint:'捧光入体', approach:'craft', outcome:'星屑落在掌心凉丝丝的，很快融进皮肤。你胸口那块仙骨碎片暖了一下，井底的仙殿倒影清晰了一瞬。', fx:{insight:2,heart:1}, costs:['胸口发烫'] },
    { label:'朝井底喊一声，听它有没有回应', hint:'喊井问声', approach:'favor', outcome:'井底回声荡了很久，最后传来一声很轻的叹息，像有人在很远的地方应了你。秦婆婆攥紧了衣角。', fx:{insight:2}, costs:['被村里人议论'] },
    { label:'搬块石头把井口盖住，转身走开', hint:'盖井避光', approach:'exit', outcome:'你把井口盖好，又压了几块砖。仙殿的倒影消失了，秦婆婆松了口气，你心里却像少了点什么。', fx:{}, costs:[], months:0 },
    { label:'以仙骨碎片与星屑共鸣', hint:'骨光相应', approach:'craft', outcome:'碎片与星屑同时亮起，仙殿门后的画面清晰了一瞬：许多发光的碎片被锁在同一座阵盘上，阵盘边刻着七枚玉牌位。', fx:{insight:3,atk:1}, costs:['仙骨刺痛'], flags:{saw_xian_prison:true}, hidden:true }
  ]
},
{
  id:'ev_life_lun_hui', lifeId:'lun_hui_bai_du', title:'无名旧灯', style:'温情', tier:'normal', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','忘川','旧灯'],
  text:'忘川岸边漂来一盏没有名字的旧灯，灯芯快灭了，灯罩上却刻着一行极小的字：若有人拾到，请替我照一照回家的路。\n\n今夜忘川水涨，旧灯在漩涡边打转，灯油却不见少。\n\n补网的何伯从船头抬起头，说这灯年年有人放，没人敢捡。',
  speaker:'何伯', say:'这灯又漂回来了，年年都有人放，没人敢捡。',
  who:'放灯的人想借一盏灯照出归路；老舟子何伯想知道灯是谁放的，又怕旧灯把河里的东西招上岸。',
  whyNow:'今夜忘川水涨，旧灯若被暗流卷进漩涡就会沉底，灯芯只剩最后一点亮。',
  whyYou:'你蹲在岸边看灯，旧灯漂到脚边就不动了，何伯见你伸手，便没再拦。',
  nextStep:'若没人管，旧灯沉进漩涡，灯上的字被水泡化，何伯会在岸边多摆一副空碗筷。',
  time:'忘川水涨的傍晚', spot:'ferry',
  evidence:['灯罩上的字刻得很浅，像用发簪一点点划出来的','灯芯只剩豆大一点亮，灯油却不见少'],
  refuse:'旧灯被暗流卷沉，何伯在岸边坐到天黑，渡口的人都说那盏灯再没浮上来过。',
  roles:[{id:'hebo', name:'何伯', role:'补网老舟子'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉渡口认旧约，旧灯是前人留在忘川的引路灯；你若提灯沿河走，河面会浮出一条淡淡的水线，水线尽头通向下游旧渡口。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，何伯会把补网时记的旧账本翻给你看，账本上的笔迹与灯罩刻字有七分像。' }
  ],
  choices:[
    { label:'提灯沿河照一段，替它把归路照出来', hint:'提灯照路', approach:'craft', outcome:'灯光照到第三里，河面浮出一条淡淡的归路。旧灯自己漂走了，灯芯却比方才亮了些，何伯在岸上拱了拱手。', fx:{good:4,insight:1}, costs:['被河风吹得发冷'] },
    { label:'把灯放在破亭檐下，替它遮一夜风', hint:'亭下护灯', approach:'favor', outcome:'旧灯在亭檐下亮了一夜。第二天你去看，灯已经不见了，亭柱上多了一道浅浅的刻痕，像有人来道过谢。', fx:{heart:1,good:3}, costs:['欠亭主一盏灯油'] },
    { label:'把旧灯推回河心，任它自己漂', hint:'不拾旧灯', approach:'exit', outcome:'你把灯推回河里，退上石阶。旧灯在漩涡边转了两圈，慢慢沉了下去，何伯低头补起了渔网。', fx:{}, costs:[], months:0 },
    { label:'拆开灯罩夹层，看里面藏着什么', hint:'拆罩查纸', approach:'evidence', outcome:'灯罩夹层里藏着一小片旧纸，上面画着忘川下游的暗流走向，落款笔迹与何伯账本一模一样，像前人留下的路标。', fx:{insight:3}, costs:['灯罩碎了一角'], flags:{river_map:true, old_ferryman_lamp:true}, hidden:true }
  ]
},
{
  id:'ev_g01', title:'井边陶罐', style:'温情', tier:'normal', cat:'人间', age:[36,999999],
  kind:'clue', tags:['人间','荒村','水井'],
  text:'荒村里只剩一口还冒水的井，井边排着七八个破陶罐，罐底都压着字条。\n\n你拿起一只看，字条上写着：后来的人，替我们把水喝完。\n\n天色将晚，逃难的周婶牵着小豆走到井边，小豆嘴唇干得起皮，井水却正一点点变浑。',
  speaker:'周婶', say:'这罐底的字，是前面走的人留的？水怎么浑了……',
  who:'逃难妇人周婶想带小豆在天黑前赶到南边大路，又怕小豆喝了浑井水生病；井边陶罐是前人留给后来者的念想。',
  whyNow:'天色将晚，井水被上游泥沙冲浑，周婶要在天黑前带小豆上路，过了今夜荒村就再没干净水。',
  whyYou:'你路过荒村讨水，周婶见你认得路，小豆也把一只破陶罐推到你面前，眼巴巴看着你。',
  nextStep:'若没人管，周婶会舀半罐浑水带小豆上路，天黑前在岔路口迷了路，井边的陶罐也会被风吹倒两只。',
  time:'黄昏，天黑前一个时辰', spot:'road',
  evidence:['七八个破陶罐罐底都压着字条，墨迹被水汽晕开','井沿新踩的泥印一直延伸到南边官道'],
  refuse:'周婶舀了半罐浑水带小豆上路，天黑前在岔路口迷了路，井边的陶罐被风吹倒了两只。',
  roles:[{id:'zhoushen', name:'周婶', role:'逃难妇人'}, {id:'xiaodou', name:'小豆', role:'周婶的孩子'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的荒村井底压着一条断灵脉，水虽清却带寒气；你若替周婶把水烧开，她会告诉你南边大路上有仙门设的粥棚。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，你能一眼看出井水是上游泥沙冲浑的，等一刻就会清；周婶也会把怀里的干饼分你半块。' }
  ],
  choices:[
    { label:'把每个陶罐都打满水，用石头压住罐口', hint:'打水满罐', approach:'craft', outcome:'你把陶罐一个个灌满，又用石头压住罐口。周婶和小豆喝足了水，后来的人看见满罐清水，都朝井边拱了拱手。', fx:{good:6,insight:1}, costs:['打水累出汗'] },
    { label:'以石子在井沿刻下指向南边大路的箭头', hint:'刻痕指路', approach:'evidence', outcome:'你在井沿刻了一道指向南边大路的箭头，又把字条重新压好。周婶看清方向，带着小豆顺路走了，后来不少逃难人都说那道刻痕救了命。', fx:{good:5,insight:1}, costs:['石子磨破指头'], butterfly:'bf_rain_kindness' },
    { label:'舀一瓢水解渴，喝完就走', hint:'不沾荒村', approach:'exit', outcome:'你舀水喝了解渴，沿官道继续赶路。走出半里，回头看见周婶正蹲在井边发愁。', fx:{}, costs:[], months:0 },
    { label:'留下一袋干粮，用油纸盖在陶罐旁', hint:'留粮济人', approach:'favor', outcome:'你把干粮分装在陶罐旁，用油纸盖严。走出荒村时，你听见身后传来小豆的笑声，周婶在井边喊了声谢谢。', fx:{good:6,stones:-4}, costs:['干粮 -1 袋'], hidden:true }
  ]
},
{
  id:'ev_g02', title:'半枚旧玉', style:'悬疑', tier:'normal', cat:'人间', age:[24,999999],
  kind:'clue', tags:['人间','茶馆','旧账'],
  text:'老茶馆打烊前，老板老钱翻出一本发黄的旧账，纸页一碰就掉渣。\n\n他指着其中一页说：三十年前有个客人欠了二钱茶钱，留下半枚玉佩说日后必来赎，可人一直没来。\n\n半枚玉佩压在账页上，背面刻着一个极小的「沈」字，灯下泛着一点冷光。',
  speaker:'老钱', say:'这页账挂了三十年，今天翻出来，也不知该不该销。',
  who:'茶馆老板老钱想把这页挂了三十年的旧账销掉；半枚玉佩的原主后人想赎回去，却没人知道是谁。',
  whyNow:'茶馆明日要翻修账房，旧账本要当废纸卖掉，老钱今晚翻到这一页，拿不定主意。',
  whyYou:'你坐到最后一位客人，老钱把账本推到你面前，问你要不要看看这半枚玉。',
  nextStep:'若没人管，明早旧账本被卖去纸坊，半枚玉佩会被老钱塞进抽屉最深处，那页账永远销不掉。',
  time:'打烊后，翻修前一夜', spot:'inn',
  evidence:['账页上写着「欠茶钱二钱，押玉半枚」','半枚玉佩背面刻着一个极小的「沈」字'],
  refuse:'旧账本被卖去纸坊，半枚玉佩锁进抽屉，老钱再没提过这页账，茶馆翻修后换了新账房。',
  roles:[{id:'laoqian', name:'老钱', role:'茶馆老板'}, {id:'gubo', name:'顾伯', role:'邻桌老茶客'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的茶馆旧账里夹着一张灵契，半枚玉佩是旧族信物；你若买下玉佩，玉面会在灯下浮出一线灵光。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，老钱会放心让你把账页抄走，邻桌的顾伯也肯说出三十年前沈家血夜的事。' }
  ],
  choices:[
    { label:'买下那半枚玉佩，替旧账添个去处', hint:'买玉收账', approach:'trade', outcome:'玉佩入手微凉，背面刻着一个极小的「沈」字。老钱把账页折好递给你，说这玉看着不像凡品。', fx:{stones:-12,insight:1}, costs:['灵石 -12','旧账挂你名下'], flags:{old_jade:true} },
    { label:'把旧账页抄一份，查日期与落款', hint:'抄页查旧', approach:'evidence', outcome:'你抄下账页上的日期与名字，发现那天正好是沈家血夜后的第七日，落款旁还画着一枚没写完的剑纹。顾伯盯着那剑纹，端茶的手停在半空。', fx:{insight:2}, costs:['耗去半宿'], butterfly:'bf_letter_secret' },
    { label:'把账本合上，起身离开茶馆', hint:'不翻旧账', approach:'exit', outcome:'你把账本合上，推门出了茶馆。老钱叹了口气，把半枚玉佩又压回账页底下。', fx:{}, costs:[], months:0 },
    { label:'替那位客人把二钱茶钱还上，再借玉佩一看', hint:'还钱借玉', approach:'favor', outcome:'老钱收了钱，在账本上画了个圈，说这页账今天总算能翻过去了。玉佩递到你手里，内侧刻着一道极浅的门纹。', fx:{stones:-2,good:4,insight:1}, costs:['二钱茶钱'], hidden:true }
  ]
},
{
  id:'ev_g03', title:'雨夜叩门', style:'悬疑', tier:'normal', cat:'人间', age:[24,999999],
  kind:'encounter', tags:['人间','雨夜','借宿'],
  text:'半夜有人敲了三下门，停一停，又敲了三下，声音不轻不重，像在数着拍子。\n\n你从门缝看出去，门外石阶上只有一只湿透的布鞋，雨水顺着门槛往里渗。\n\n远处巷口，更夫老陈的灯笼晃了一下，却没有走近。',
  speaker:'门外的声音', say:'能借个屋檐吗……我已经走不动了。',
  who:'湿透的孩子阿芽抱着猫想找个屋檐躲雨，又怕被赶走；巷里更夫老陈不想半夜多事，远远看着没过来。',
  whyNow:'暴雨下了半夜，巷口水沟涨满，阿芽的布鞋掉在门外，再找不到落脚处，猫也会冻坏。',
  whyYou:'敲门声正好敲在你借宿的屋门上，你从门缝看见布鞋，阿芽听见门后有动静，小声问能不能借屋檐。',
  nextStep:'若没人管，阿芽会在石阶上缩到天亮，猫冻得叫不出声，更夫老陈天亮才把人领去破庙。',
  time:'暴雨夜，三更后', spot:'home',
  evidence:['门外石阶上有一只湿透的布鞋，鞋尖朝着门','门缝下渗进一小片雨水，混着猫爪印'],
  refuse:'敲门声响到后半夜才停，天亮你开门，布鞋不见了，石阶上只留下一小片湿漉漉的猫爪印。',
  roles:[{id:'aya', name:'阿芽', role:'湿透的孩子'}, {id:'laochen', name:'老陈', role:'巷口更夫'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的雨夜，湿透的孩子身上带着忘川水气；你若开门，会看见他怀里的猫没有影子，门神纸却自己卷了角。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，更夫老陈会提着灯走近，告诉你这孩子是渡口撑船人家的，昨夜船翻了，大人还没找着。' }
  ],
  choices:[
    { label:'开门把孩子和猫让进屋，先烧一碗热水', hint:'开门收留', approach:'favor', outcome:'门外石阶上坐着个浑身湿透的孩子，怀里抱着一只更小的猫。你把他让进屋，他捧着碗暖了半天，才小声说敲错了门。', fx:{good:8,heart:1}, costs:['半夜折腾'], butterfly:'bf_saved_child', flags:{took_in_child:true} },
    { label:'隔着门问清来历，再决定开不开', hint:'隔门问话', approach:'evidence', outcome:'门外半晌没声，只有布鞋在雨里挪了一下。一个怯生生的声音说：能借个屋檐吗？你听出孩子声音发抖，把门闩松了。', fx:{insight:1,good:4}, costs:['耗了半个时辰'] },
    { label:'把门闩紧，回屋不再理会', hint:'不理会', approach:'exit', outcome:'敲门声响到后半夜才停。第二天早上你开门，布鞋不见了，石阶上留下一小片湿漉漉的猫爪印。', fx:{}, costs:[], months:0 },
    { label:'把干粮放在门槛外，门闩留一道缝', hint:'留食留缝', approach:'craft', outcome:'你把半块饼放在门槛外，又把门闩留了一道缝。天亮时饼不见了，门槛上多了一朵沾露的小野花。', fx:{good:8,heart:1}, costs:['半块干粮'], hidden:true }
  ]
},
{
  id:'ev_g04', title:'街口擂台', style:'热血', tier:'normal', cat:'江湖', age:[96,999999],
  kind:'conflict', tags:['江湖','擂台','刀客'],
  text:'街口支起一座简陋擂台，摆擂的刀客石敢已经连胜九场，正把第十个挑战者的刀踩在脚下。\n\n被踩刀的年轻人阿青涨红了脸，那柄刀的刀鞘上刻着一个「青」字，已经裂了缝。\n\n围观的人围了半条街，管事老赵敲着铜锣喊第十场，却没一个敢再上去。',
  speaker:'石敢', say:'还有哪位上来？没胆的就别挡道。',
  who:'摆擂刀客石敢想赢满十场拿悬赏；被踩刀的年轻人阿青想保住师父留下的刀；擂台管事老赵怕闹出人命。',
  whyNow:'石敢已经连胜九场，第十场再赢，悬赏就归他，阿青的刀也会被他当场折断。',
  whyYou:'你站在台下最前面，石敢踩刀时朝你这边看了一眼，管事老赵顺势把铜锣往你面前一递。',
  nextStep:'若没人上台，石敢第十场赢下悬赏，阿青的刀被折断，擂台草草收场。',
  time:'午后，第十场开擂前', spot:'city',
  evidence:['石敢左肋收刀总慢半拍','阿青的刀鞘上刻着「青」字，已经被踩裂'],
  refuse:'石敢赢下第十场，阿青的刀被折成两截，管事老赵赔了药钱，街口擂台天黑前就拆了。',
  roles:[{id:'shigan', name:'石敢', role:'摆擂刀客'}, {id:'aqing', name:'阿青', role:'被踩刀的年轻人'}, {id:'laozhao', name:'老赵', role:'擂台管事'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'武道'}, body:'武道天阶的擂台讲规矩，签过生死状才准上；石敢的刀法刚猛，却怕拖久，越往后气息越沉。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，管事老赵会把押注的赔率报给你，台下的看客也认出你是练家子，纷纷让出上台的路。' }
  ],
  choices:[
    { label:'跳上台与石敢对刀，硬碰硬拿下第十场', hint:'上台对刀', approach:'strength', outcome:'你与石敢对了七招，第八招贴着他的刀背欺身而入，一掌拍在他手腕上。刀当啷落地，满街叫好。', fx:{atk:3,hp:-2,good:3}, costs:['气血 -2','手臂震麻'], flags:{beat_blade:true} },
    { label:'在台下指出石敢左肋收刀慢半拍', hint:'点破破绽', approach:'evidence', outcome:'你开口点出他左肋收刀慢半拍，石敢愣了一下，随即大笑，朝你抱拳认输，说这擂不用再摆了。', fx:{insight:2,good:4}, costs:['被石敢记住'] },
    { label:'挤出人群离开街口，不碰这场擂', hint:'不惹是非', approach:'exit', outcome:'你挤出人群，身后传来石敢的喝声和刀风。阿青的刀后来断没断，你没回头看。', fx:{}, costs:[], months:0 },
    { label:'上台只守不攻，磨到他自己踩空', hint:'守擂磨力', approach:'strength', outcome:'你上台只守不攻，硬接了石敢三十招。他越打越急，第三十一招时自己踩空跌下了台，阿青的刀保住了。', fx:{atk:2,insight:2}, costs:['挨了三十招，浑身青紫'], flags:{patient_blade:true}, hidden:true }
  ]
},
{
  id:'ev_g05', title:'河湾钓竿', style:'幽默', tier:'minor', cat:'机缘', age:[0,999999],
  kind:'encounter', tags:['机缘','河湾','钓翁'],
  text:'河湾边坐着个钓翁，鱼篓里一条鱼也没有，他却哼着小曲十分自在。\n\n你路过时，他忽然把鱼竿往你手里一塞：帮我拿一会儿，我去解个手。\n\n岸边石头上还蹲着个瘦小的乞儿小豆子，眼巴巴盯着空鱼篓，肚子叫得比河水还响。',
  speaker:'老鱼头', say:'帮我拿一会儿，我去解个手！',
  who:'钓翁老鱼头想试新配的鱼饵，又坐不住；岸边乞儿小豆子饿得直盯鱼篓。',
  whyNow:'老鱼头憋了半天，鱼竿刚有动静他就要走开，河里鱼群正趁着午后游到浅湾。',
  whyYou:'你路过河湾，老鱼头一把把竿塞进你手里，不等你答话就钻进了芦苇丛。',
  nextStep:'若没人接竿，鱼竿会被拖进河里，老鱼头回来只能对着空竿骂娘，小豆子也讨不到鱼。',
  time:'午后鱼群靠岸时', spot:'wild',
  evidence:['鱼篓里空空的，篓底却铺着新采的香草','浮漂动了两下，又稳稳沉下去'],
  refuse:'鱼竿被大鱼拖进河里，老鱼头回来跺脚骂了半天，小豆子空着手走了，河湾里只剩一圈水纹。',
  roles:[{id:'laoyutou', name:'老鱼头', role:'河湾钓翁'}, {id:'xiaodouzi', name:'小豆子', role:'岸边乞儿'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的河湾里有灵鱼，浮漂一沉就是一道青光；你若钓上来，老鱼头会告诉你这河连着上游灵泉。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，小豆子会凑过来替你看着鱼篓，老鱼头回来时也会把新配的鱼饵方子分你一半。' }
  ],
  choices:[
    { label:'稳住鱼竿，顺着浮漂的劲把大鱼拉上来', hint:'稳竿起鱼', approach:'craft', outcome:'你刚接过竿，浮漂猛地一沉。你手忙脚乱拉起一条三斤重的大鲤鱼，老鱼头回来乐得直拍腿。', fx:{stones:6,good:3}, costs:['手腕拉酸'] },
    { label:'教小豆子挂饵看漂，再把鱼分他一半', hint:'教钓分鱼', approach:'favor', outcome:'你教小豆子怎么挂饵看漂，又把钓上来的鱼分他一半。老鱼头回来笑骂你败家，却坐下来教你认鱼窝。', fx:{good:5,insight:1}, costs:['少赚半篓鱼'], butterfly:'bf_taught_beggar' },
    { label:'把鱼竿放回原处，转身就走', hint:'不接鱼竿', approach:'exit', outcome:'你刚放下鱼竿，浮漂就动了。你走出几步，听见身后老鱼头喊：鱼跑了，你小子赔我！', fx:{}, costs:[], months:0 },
    { label:'往河里撒一把米，替老鱼头把鱼群引来', hint:'撒米聚鱼', approach:'craft', outcome:'老鱼头回来见水面泛着米花，笑骂你败家，却坐下来和你一起钓了一下午，鱼篓装了大半。', fx:{good:4,insight:2}, costs:['耗去一把米'], hidden:true }
  ]
},
{
  id:'ev_g06', title:'佛腹铁匣', style:'悲壮', tier:'normal', cat:'秘境', age:[60,999999],
  kind:'clue', tags:['秘境','废庙','石佛'],
  text:'废庙里的石佛裂成两半，佛腹中露出一只铁匣，匣面没有锁孔，只刻着一行字：取匣者，先留一物。\n\n守庙的石伯说，这匣子他看了半辈子，没人敢动，山下收旧的人却已经打听过两回。\n\n昨夜山雨冲塌了庙墙，铁匣边缘还挂着新泥，佛座前却有一小片干地。',
  speaker:'石伯', say:'取匣者，先留一物。你要留什么，自己想清楚。',
  who:'守庙老头石伯想看看匣里到底有什么，又怕坏了佛前规矩；山下收旧人想连夜来撬铁匣换钱。',
  whyNow:'昨夜山雨冲塌了庙墙，石佛裂缝被水泡开，铁匣露了出来，山下收旧人已经听说，天亮前就会来撬。',
  whyYou:'你进废庙避雨，石伯见你盯着铁匣看了半晌，却没伸手，便把庙门掩上，让你自己拿主意。',
  nextStep:'若没人管，收旧人连夜撬走铁匣，残经被当废铁卖掉，石伯拦不住，只能蹲在佛前守三天。',
  time:'雨停后到天亮前', spot:'temple',
  evidence:['铁匣表面没有锁孔，只刻着一行小字','石佛裂缝里渗着新水，佛座前却有一小片干地'],
  refuse:'收旧人连夜撬走铁匣，残经被撕去包了铁器，石伯蹲在佛前守了三天，庙里再没人来过。',
  roles:[{id:'shibo', name:'石伯', role:'守庙老头'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的废庙石佛受过戒，铁匣上刻的是「舍一物，得一经」；你若留下物件，匣盖会先响一声木鱼。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，石伯会把供桌下压着的旧锤借给你，庙后还会传来云游僧慧空的脚步，提醒你匣里旧物可能带着因果。' }
  ],
  choices:[
    { label:'把旧外衣叠好留在佛前', hint:'留衣取匣', approach:'favor', outcome:'你把外衣叠好放在佛前，铁匣应声而开，里面是半卷残经和几块碎灵石，石伯双手合十念了句佛号。', fx:{insight:1,stones:8}, costs:['旧外衣 -1'], flags:{opened_box:true} },
    { label:'留下一枚铜钱，撬开匣盖凹槽', hint:'留钱开匣', approach:'craft', outcome:'铜钱落进匣盖凹槽，铁匣缓缓弹开。里面除了一卷残经，还有一张写着旧地名的纸条。', fx:{insight:2,stones:4}, costs:['铜钱一枚'] },
    { label:'把铁匣推回佛腹，搬石头挡住裂缝', hint:'不取旧匣', approach:'exit', outcome:'你把铁匣推回佛腹，又搬了块石头挡住裂缝。走出庙门时，你觉得脚步轻了些，石伯在身后松了口气。', fx:{}, costs:[], months:0 },
    { label:'留下一缕头发，看铁匣如何回应', hint:'留发试匣', approach:'craft', outcome:'发丝落入匣中，铁匣里忽然亮起一点微光。残经首页浮出一行字：后来者，记得回头看看。', fx:{insight:3,heart:1}, costs:['少了一缕头发'], flags:{buddha_hair:true}, hidden:true }
  ]
},
{
  id:'ev_g07', title:'乌篷夜渡', style:'悬疑', tier:'normal', cat:'人间', age:[48,999999],
  kind:'clue', tags:['人间','渡口','夜船'],
  text:'深夜渡口只剩一条乌篷船，船夫戴着斗笠看不清脸，只说去对岸要收三倍船钱。\n\n你上船后才发现，船尾还坐着个不声不响的灰衣人，袖口沾着一点新鲜泥土。\n\n船到河心要经过深水湾，船夫把桨压得很轻，眼睛却一直往船尾瞟。',
  speaker:'船夫老笠', say:'过河三倍船钱，夜里水急，不等人。',
  who:'船夫老笠想多赚三倍船钱，又不想惹上灰衣人；灰衣人想趁夜把一包东西沉进河心。',
  whyNow:'船到河心就要经过深水湾，灰衣人只付到河心的船钱，天亮前他必须把东西脱手。',
  whyYou:'你是渡口最后一位客人，船夫见你独身，正好让你与灰衣人同船，好互相看着。',
  nextStep:'若没人留意，灰衣人会在河心沉包，船夫收钱闭嘴，渡口下游会漂起不该漂的东西。',
  time:'深夜，河心深水湾前', spot:'ferry',
  evidence:['灰衣人袖口沾着一点新鲜泥土','船底舱板缝里卡着半片湿纸角'],
  refuse:'船靠对岸，灰衣人先下船没入夜色，船夫收了三倍船钱，天亮后下游漂起一只空布包。',
  roles:[{id:'laoli', name:'老笠', role:'乌篷船夫'}, {id:'huiyike', name:'灰衣客', role:'同船乘客'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉渡口的夜船不点灯，船尾灰衣人其实是在押渡簿的阴差；你若多问一句，船夫会紧张得连桨都握不稳。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能看出灰衣人的布包渗着水，船夫也会低声提醒你：到了河心，别回头看。' }
  ],
  choices:[
    { label:'与灰衣人搭话，套他袖口泥土的来路', hint:'搭话探底', approach:'evidence', outcome:'灰衣人只说自己是赶路的，却下意识把袖口往里缩。你注意到那泥土发黑，像刚从坟地挖出来。', fx:{insight:2}, costs:['被灰衣人提防'] },
    { label:'假装睡着，暗中记住他扔包的位置', hint:'装睡记位', approach:'favor', outcome:'船到河心，灰衣人悄悄往水里扔了一只小布包。你记住了落水的位置，也记住了他左手缺了一截指节。', fx:{insight:2}, costs:['憋着没动'], flags:{saw_bundle:true} },
    { label:'让船夫靠岸，自己下船', hint:'半路下船', approach:'exit', outcome:'你扔下船钱上了岸。船夫在身后喊：客官，这河上夜里可不只有我一条船。你没回头。', fx:{}, costs:[], months:0 },
    { label:'趁灰衣人不备把布包捞上来', hint:'捞包查册', approach:'evidence', outcome:'你摸黑把布包捞上船，里面是一本记满名字的旧册子，每个名字旁都画着一个小小的渡口记号。灰衣人回头看了一眼，没有作声。', fx:{insight:3}, costs:['湿了半身'], flags:{got_old_ledger:true}, hidden:true }
  ]
},
{
  id:'ev_g08', title:'山道粗茶', style:'温情', tier:'minor', cat:'人间', age:[0,999999],
  kind:'encounter', tags:['人间','茶棚','救人'],
  text:'山道茶棚搭在河湾旁，只卖一种粗茶，三枚铜钱一碗。阿婆见你满身风尘，舀茶时多添了半勺茶叶，又往碗边放了一小碟炒豆。\n\n雨忽然大起来，河湾水漫过石阶，一个撑伞的小童脚下一滑，顺着河堤滑进了急流。\n\n阿婆丢了茶勺就往河边跑，茶棚里几个避雨的脚夫也站了起来。',
  speaker:'陶婆', say:'阿满——谁会水！快拉住他！',
  who:'茶棚阿婆陶婆想救回落水的小童阿满；脚夫老郑怕水急不敢下去，只想着喊人。',
  whyNow:'暴雨把河湾水位抬到石阶，阿满滑进急流，转眼被冲出两丈远，再往下就是乱石滩。',
  whyYou:'你正坐在茶棚檐下喝茶，阿婆跑过你身边时抓住你的袖子，脚夫老郑也把撑船用的竹篙递了过来。',
  nextStep:'若没人下水，阿满会被冲到乱石滩，阿婆的茶棚也会被水泡塌半边，脚夫们只能干看着。',
  time:'午后暴雨，河水漫阶时', spot:'road',
  evidence:['河湾水已经漫过第三级石阶','阿满的油纸伞卡在石缝里，伞柄还系着红绳'],
  refuse:'阿满被冲到乱石滩才被捞起，摔断了腿，陶婆关了茶棚三天，河湾边从此立了块「水急莫近」的木牌。',
  roles:[{id:'taopo', name:'陶婆', role:'茶棚阿婆'}, {id:'aman', name:'阿满', role:'落水小童'}, {id:'laozheng', name:'老郑', role:'避雨脚夫'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的河湾水里有灵鱼搅流，看着浅，水下却暗劲极大；你若用灵力托住阿满，茶棚阿婆会认出你是修士，把压箱底的旧茶碗拿出来谢你。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，脚夫老郑会和你一起下水，从下游两处截住阿满，救人的把握大得多。' }
  ],
  choices:[
    { label:'冲下河堤，在急流里把阿满截住', hint:'下河救人', approach:'strength', outcome:'你蹚进急流，在乱石滩前一把抓住阿满的后领，把他托上岸。阿婆抱着孩子直哭，脚夫们齐声叫好。', fx:{good:8,hp:-2}, costs:['气血 -2','浑身湿透'], butterfly:'bf_river_rescue' },
    { label:'解下茶棚的晾衣绳，甩过去让阿满抓住', hint:'甩绳拉人', approach:'craft', outcome:'你解下晾衣绳甩进水里，阿满抓住了绳头。你和脚夫一起把绳子往回拉，孩子被一点点拖回石阶。', fx:{insight:2,good:6}, costs:['绳子勒红手掌'] },
    { label:'放下茶碗，退到茶棚里侧避雨', hint:'不涉急流', approach:'exit', outcome:'你退到茶棚里侧，阿婆的哭声和脚夫的喊声混在雨里。后来阿满被下游的渔人捞起，摔伤了腿。', fx:{}, costs:[], months:0 },
    { label:'把茶棚的长竹竿横过去，架成一道拦索', hint:'竹竿拦流', approach:'craft', outcome:'你把长竹竿横在石阶前，脚夫又递来一根，两根竿子架成拦索。阿满被水冲到竿前停住，自己抱住了竹竿。', fx:{insight:3,good:6}, costs:['竹竿折了一根'], hidden:true }
  ]
},
{
  id:'ev_g09', title:'馒头滚地', style:'幽默', tier:'normal', cat:'人间', age:[60,999999],
  kind:'conflict', tags:['人间','集市','后生'],
  text:'集市上有人喊抓贼，一个瘦小后生抱着布包在人群里乱窜，一头撞进你怀里。\n\n布包散开，里面滚出来的不是银子，而是十几个白面馒头，沾了一地灰。\n\n馒头摊主王胖子气喘吁吁追上来，指着后生喊：抓住他，别让他跑了！',
  speaker:'王胖子', say:'抓住他！我的馒头！一个子儿都没给！',
  who:'瘦小后生阿六想给三天没吃东西的妹妹偷几个馒头；馒头摊主王胖子想抓贼立威，又怕闹大了影响生意。',
  whyNow:'集市人多，王胖子已经喊来巡街的，阿六撞进你怀里跑不掉，再拖下去就要被送官。',
  whyYou:'阿六正好撞在你身上，布包散了一地，王胖子以为你是同伙，先把你拦住了。',
  nextStep:'若没人管，阿六会被巡街的带走，王胖子的馒头钱也讨不回来，他妹妹在家等到天黑。',
  time:'早市正热闹时', spot:'market',
  evidence:['布包里滚出来的全是白面馒头，一个没少','阿六的鞋底磨穿了，脚趾冻得发紫'],
  refuse:'阿六被巡街的带走，王胖子追回半包馒头，他妹妹第二天被人发现蜷在破庙里睡着了。',
  roles:[{id:'aliu', name:'阿六', role:'偷馒头的后生'}, {id:'wangpangzi', name:'王胖子', role:'馒头摊主'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的集市里偷馒头按窃案论，巡街的会先扣人再查来历；你若替阿六付钱，王胖子反倒不好意思收。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，王胖子会把你当成能评理的人，让你说个数；阿六也敢抬头把家里的难处说出来。' }
  ],
  choices:[
    { label:'替阿六把馒头钱付给摊主', hint:'付钱平事', approach:'trade', outcome:'你侧身挡住王胖子，说馒头钱我来付。阿六愣愣看着你，把怀里两个馒头塞给你就跑了。', fx:{stones:-6,good:6}, costs:['灵石 -6'], flags:{fed_thief:true} },
    { label:'教阿六帮摊主搬货抵账，把妹妹的事说清', hint:'教他抵账', approach:'favor', outcome:'你让阿六把馒头摆回摊上，又替他跟王胖子说好搬三天货抵账。王胖子看他瘦得可怜，最后只让他把馒头钱干活抵了。', fx:{good:5,insight:1}, costs:['替阿六作保'], butterfly:'bf_taught_beggar' },
    { label:'把布包踢回阿六脚边，退到人群外', hint:'不沾窃案', approach:'exit', outcome:'你退到人群外，巡街的很快把阿六带走了。王胖子蹲在地上捡馒头，嘴里骂骂咧咧。', fx:{}, costs:[], months:0 },
    { label:'悄悄把一枚灵石放进阿六的布包', hint:'暗塞灵石', approach:'favor', outcome:'阿六跑远后才发现布包里多了枚灵石。多年后你路过此地，总有人往你桌上多放一笼馒头。', fx:{good:8,stones:-5}, costs:['灵石 -5'], flags:{bread_return:true}, hidden:true }
  ]
},
{
  id:'ev_g10', title:'断桥残碑', style:'悲壮', tier:'normal', cat:'因果回响', age:[120,999999],
  kind:'clue', tags:['因果回响','断桥','残碑'],
  text:'你路过一座断桥，桥头石碑刻着百年前一场大水的旧事，字迹被风雨磨得发浅。\n\n雨落在残碑上，把碑上最后一个名字冲得格外清晰——那名字竟与你祖上同姓。\n\n修桥的老石匠蹲在碑旁，说新桥明日动工，工头要拿这碑填桥墩。',
  speaker:'老石匠', say:'这碑上的名字，镇上没人敢念全。明日工头就要推它下河了。',
  who:'修桥老石匠想保住残碑不被新桥工事推掉；过路挑夫老吴想弄清碑上那个被雨冲清的名字是谁。',
  whyNow:'新桥明日动工，工头要把断桥残碑推下河，雨再下半夜，碑上字迹就要被冲花。',
  whyYou:'你避雨站在碑前，雨正好把最后一个名字冲清，老石匠见你盯得出神，便把拓碑的旧纸递给你。',
  nextStep:'若没人管，明早工头推碑下河，名字被水冲散，老石匠守了半辈子的旧事再没人记得。',
  time:'雨夜，新桥动工前一夜', spot:'road',
  evidence:['碑上最后一个名字被雨冲得格外清晰，与你祖上同姓','碑座下压着一枚生了绿锈的旧铜钱'],
  refuse:'工头推碑下河，残碑沉进桥底淤泥，老石匠在岸边坐到雨停，挑夫老吴再没提过这事。',
  roles:[{id:'laoshijiang', name:'老石匠', role:'修桥石匠'}, {id:'laowu', name:'老吴', role:'过路挑夫'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的断桥碑是旧渡的记名碑，碑上名字被雨冲清不是巧合，是水在点人；你若拓碑，纸面会自己浮出一行水痕。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老石匠会告诉你碑文里没写完的半句话，挑夫老吴也肯替你拦住过路的工头。' }
  ],
  choices:[
    { label:'把碑文拓下，顺着旧地名去查', hint:'拓碑查旧', approach:'evidence', outcome:'你查到那个旧地名如今是一处荒废的河神庙，庙里供着一尊没有脸的石像，像前摆着一枚与碑座同款的铜钱。', fx:{insight:3}, costs:['淋湿半身','跑了三十里路'], butterfly:'bf_old_debt', flags:{bridge_rubbing:true} },
    { label:'在桥头添一炷香，替旧事尽一份心', hint:'添香敬旧', approach:'favor', outcome:'香烟顺着雨丝往上飘。你起身时，发现碑座下压着一枚生了绿锈的旧铜钱，老石匠说这是前人留的香火钱。', fx:{heart:1,good:3}, costs:['香烛钱'] },
    { label:'撑伞走过断桥，不再回头', hint:'不沾旧事', approach:'exit', outcome:'你撑伞走过断桥，身后雨点敲着残碑。第二天新桥动工，碑果然被推下了河。', fx:{}, costs:[], months:0 },
    { label:'把铜钱按回碑座，细看碑背的刻纹', hint:'按钱看纹', approach:'craft', outcome:'铜钱嵌进碑座凹槽，碑背浮出一行浅刻：水退之后，桥下三丈有人留门。老石匠说这行字他守了半辈子也没看懂。', fx:{insight:3}, costs:['耗去半夜'], hidden:true }
  ]
},
{
  id:'ev_g11', title:'猎户虎皮', style:'温情', tier:'normal', cat:'人间', age:[24,999999],
  kind:'clue', tags:['人间','山屋','白额虎'],
  text:'暴雨把你困在山腰一户猎户家。猎户娘子阿桑给你煮了姜汤，墙上挂着一张虎皮。\n\n她说当家的前年进山追一只白额虎，再没回来，这皮是他打下的最后一只。\n\n灶台边少了一双小鞋，阿桑抹了把眼睛，说女儿阿果昨日偷偷进后山找爹，到现在还没回。',
  speaker:'阿桑', say:'雨这么大，后山的溪水怕是涨了……阿果还没回来。',
  who:'猎户娘子阿桑想找回进后山的小女儿阿果，也想知道当家的下落；小阿果想找到爹，却被雨困在后山石缝里。',
  whyNow:'暴雨下了一夜，后山溪水涨了，阿果昨日进山至今没回，再等下去山路就要被水冲断。',
  whyYou:'你借宿在她家，阿桑见你一身风尘不像寻常路人，犹豫再三才把女儿的事说出口。',
  nextStep:'若没人管，阿桑会在天亮前独自进山，滑进涨水的溪沟，阿果也会在后山冻上一夜。',
  time:'暴雨夜，天亮前', spot:'home',
  evidence:['墙上虎皮额顶有一道白纹，正是白额虎','门后少了一双小鞋，蓑衣也不见了'],
  refuse:'天亮后阿桑独自进山，滑进涨水的溪沟，被邻山猎户救起；阿果在后山石缝里冻了一夜才被找到。',
  roles:[{id:'asang', name:'阿桑', role:'猎户娘子'}, {id:'aguo', name:'阿果', role:'阿桑的女儿'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'妖族'}, body:'万妖古界的后山归妖庭猎场管，白额虎是巡猎走失的灵兽；你若进山寻人，虎踪会引你避开猎场栅栏，也会招来巡猎的哨声。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，阿桑会把当家留下的旧猎刀交给你，还告诉你后山石缝的位置与白额虎常走的兽道。' }
  ],
  choices:[
    { label:'披上蓑衣进后山，把阿果找回来', hint:'进山寻女', approach:'strength', outcome:'你在后山石缝里找到阿果，她抱着半截猎刀躲雨，脚踝扭伤。你把她背回来，阿桑抱着女儿哭了很久。', fx:{good:8,hp:-3}, costs:['气血 -3','淋透一身'], butterfly:'bf_saved_child' },
    { label:'问清白额虎的旧事，记下后山路径', hint:'问清旧路', approach:'evidence', outcome:'阿桑说那年山里来了只白额虎，当家的追进后山就没回来，连尸骨都没找到；她指着后山一处石缝，说阿果多半往那边去了。', fx:{insight:2}, costs:['雨夜费口舌'], flags:{know_white_tiger:true} },
    { label:'喝完姜汤，趁雨小赶路', hint:'不涉后山', approach:'exit', outcome:'你喝完姜汤，趁雨小出了门。走出很远，阿桑还站在门口朝你挥手，山屋里那盏灯一直亮着。', fx:{}, costs:[], months:0 },
    { label:'帮阿桑修补漏雨的屋顶，把灶火护住', hint:'补屋护火', approach:'craft', outcome:'你冒雨爬上屋顶补了半宿，下来时浑身湿透。阿桑把家里最后半坛酒温了给你驱寒，说天亮她自己去后山。', fx:{good:4,insight:1}, costs:['累得直不起腰'], hidden:true }
  ]
},
{
  id:'ev_g12', title:'虫蛀星图', style:'悬疑', tier:'normal', cat:'机缘', age:[72,999999],
  kind:'clue', tags:['机缘','书肆','星图'],
  text:'旧书肆角落里堆着一摞被虫蛀过的残卷，掌柜老冯说论斤卖，挑好了称重。\n\n你随手翻开最上面一册，夹页里掉出半张画着古怪星图的薄纸，墨迹遇光微微发蓝。\n\n掌柜看了一眼那张纸，伸手又缩回去，脸上的笑僵了一瞬。',
  speaker:'老冯', say:'论斤卖，挑好了称重。那夹页里的东西……不算钱。',
  who:'书肆掌柜老冯想清掉积压的残卷；前些天拿书抵茶钱的白袍人想找回夹在书里的星图。',
  whyNow:'书肆明日要搬去新址，这摞残卷今晚就要当废纸称走，星图夹在里头没人发现。',
  whyYou:'你随手翻开最上面一册，夹页里掉出半张薄纸，掌柜老冯看了一眼，脸色微微变了。',
  nextStep:'若没人管，残卷会被当废纸拉走，星图随纸浆化掉，白袍人回来找时只能扑空。',
  time:'傍晚，书肆搬屋前一夜', spot:'market',
  evidence:['夹页里的薄纸画着古怪星图，墨迹遇光微微发蓝','掌柜袖口沾着新墨，像刚把什么书页重新粘过'],
  refuse:'残卷被当废纸拉走，星图随纸浆化掉，白袍人后来在书肆门口站了半日，一句话没说就走了。',
  roles:[{id:'laofeng', name:'老冯', role:'书肆掌柜'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的旧书肆常有仙门弟子抵账的残卷，星图上的星位与天枢阵盘暗合；你若买下残卷，纸页会透出一点灵光。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，掌柜老冯会压低声音告诉你白袍人的模样，还肯让你进后间翻剩下的半摞残卷。' }
  ],
  choices:[
    { label:'把整摞残卷买下，回去慢慢拼', hint:'整摞买下', approach:'trade', outcome:'你把残卷搬回去翻了三天，拼出半篇残缺的吐纳法，还有几页看不懂的星图，星位与那半张薄纸正好接上。', fx:{stones:-10,insight:2}, costs:['灵石 -10','翻了三天纸灰'], flags:{bought_scrolls:true} },
    { label:'只买夹着星图的那一册，替掌柜清个零头', hint:'单买一册', approach:'favor', outcome:'掌柜笑你眼尖，收了五枚铜钱，又低声说这书是前些天一个白袍人拿来抵茶钱的，让他赶紧烧了。那册残卷里藏着一段关于天枢旧阵的零碎记载。', fx:{stones:-5,insight:2}, costs:['铜钱五枚'], flags:{white_robe_traced:true} },
    { label:'把星图塞回书页，转身离开书肆', hint:'不碰残卷', approach:'exit', outcome:'你把薄纸塞回原处，放下书册出了门。掌柜在身后喊了一声论斤便宜，你没回头。', fx:{}, costs:[], months:0 },
    { label:'照着星图在夜里观星，找到那颗不动的暗星', hint:'照图观星', approach:'craft', outcome:'你按星图找到天穹中央一颗不动的暗星，那位置竟与天枢阵盘所在重合，星图边角还浮出一行小字。', fx:{insight:3}, costs:['吹了半夜冷风'], flags:{saw_dark_star:true}, hidden:true }
  ]
},
{
  id:'ev_g13', title:'独眼木匣', style:'热血', tier:'normal', cat:'江湖', age:[120,999999],
  kind:'conflict', tags:['江湖','矿镇','黑市'],
  text:'矿镇黑市口，一个独眼汉子正被三四个打手围住。他怀里死死护着一只木匣，嘴角淌血，却一步不退。\n\n木匣角上沾着黑矿泥，匣缝里露出账页纸角，打手腰上都挂着矿主的铜牌。\n\n独眼汉子抬眼看见你腰间没有矿主的牌子，朝你使了个眼色。',
  speaker:'刀疤刘', say:'把匣子交出来，矿主说了，账本留下，人可以走。',
  who:'独眼汉子老奎想保住矿工们的工钱账，不让矿主的人抢走；打手头目刀疤刘奉命抢回账本。',
  whyNow:'矿主今晚就要把账本烧掉，明日发工钱时死无对证，老奎被堵在黑市口，已经挨了两拳。',
  whyYou:'你正好在黑市口看矿灯，老奎被围在中间，抬眼看见你腰间没有矿主的牌子，朝你使了个眼色。',
  nextStep:'若没人管，老奎会被打手拖进巷子，木匣被抢走烧掉，矿工们明日的工钱一个子儿也拿不到。',
  time:'入夜，黑市收摊前', spot:'market',
  evidence:['木匣角上沾着黑矿泥，匣缝里露出账页纸角','打手腰上都挂着矿主的铜牌，牌面刻着「护矿」'],
  refuse:'老奎被打手拖进巷子，木匣被抢走烧掉，矿工们明日围在矿主门前，工钱还是没发下来。',
  roles:[{id:'laokui', name:'老奎', role:'独眼矿工'}, {id:'daobaliu', name:'刀疤刘', role:'矿主打手头目'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'矿镇的黑市归机甲据点管，打手腰上的铜牌其实是编号牌；你若护住老奎，巡逻机甲会按编号记录你的介入。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老奎会趁乱把木匣塞进你怀里，让你替他往矿工棚那边送，他自己留下挡住打手。' }
  ],
  choices:[
    { label:'上前替老奎挡下打手', hint:'挡拳护人', approach:'strength', outcome:'你三拳两脚撂倒两个打手，剩下的见势不妙跑了。老奎把木匣递给你，说里面是矿工们的工钱账。', fx:{atk:3,hp:-2,good:4}, costs:['气血 -2','被矿主记名'], flags:{saved_oneye:true} },
    { label:'陪老奎绕过三条街，把账本送到矿工代表手里', hint:'送账到底', approach:'favor', outcome:'你陪他绕过三条街，把账本交到矿工代表手里。第二天矿镇停工，矿主不得不补发了欠薪。', fx:{good:8,insight:2}, costs:['被矿主悬赏'], butterfly:'bf_merchant_road' },
    { label:'绕开黑市口，从侧巷走', hint:'不惹矿主', approach:'exit', outcome:'你绕进侧巷，身后传来木匣砸地的闷响。第二天矿镇照常开工，只是矿工棚那边静得出奇。', fx:{}, costs:[], months:0 },
    { label:'趁乱看清木匣里到底装着什么', hint:'看清匣底', approach:'evidence', outcome:'你瞥见木匣里除了账本，还有几块成色极好的灵矿石，难怪打手眼红。老奎低声说矿石是矿工凑的盘缠。', fx:{insight:3}, costs:['被老奎提防'], hidden:true }
  ]
},
{
  id:'ev_g14', title:'瀑下听剑', style:'热血', tier:'normal', cat:'机缘', age:[144,999999],
  kind:'clue', tags:['机缘','秋山','剑客'],
  text:'秋山深处传来一阵清越剑鸣，你循声走去，看见一名白发剑客正在瀑布下练剑。\n\n每一剑都恰好斩断一片落叶，却不让叶子沾水，剑风把瀑边水雾推开半尺。\n\n剑客没有回头，只把一片断成两半的落叶拂到你脚边，山道旁一个樵夫远远站着不敢靠近。',
  speaker:'白发剑客', say:'剑快不快不要紧，先问问你的心静不静。',
  who:'白发剑客秋山客在等一个能静下心看剑的人；山脚樵夫老秦想赶在封山前捡够柴，又怕剑风伤着。',
  whyNow:'秋山明日封山，瀑布水势要落，剑客只在此地停留今日一天，入夜便走。',
  whyYou:'你循剑鸣走到瀑布边，剑客没回头，却把一片被斩断的落叶拂到你脚边，樵夫老秦朝你摆了摆手。',
  nextStep:'若没人看，剑客入夜收剑离去，樵夫老秦仍不敢靠近瀑布，那片剑意随水散了。',
  time:'秋日午后到日落', spot:'wild',
  evidence:['瀑布边的落叶都断成两半，断面齐整','剑客脚下青石被剑气划出细密白痕'],
  refuse:'剑客入夜收剑离去，瀑布边只剩一地碎叶，樵夫老秦后来再去捡柴，说那处石头冷得反常。',
  roles:[{id:'qiushanke', name:'秋山客', role:'白发剑客'}, {id:'laoqin', name:'老秦', role:'山脚樵夫'}],
  requires:[], excludes:[], cooldown:20,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的秋山有剑意留痕，白发剑客其实是隐居的剑宗旧人；你若在瀑边练到日落，剑气会引动山间灵息。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能看清剑客每一剑的呼吸起落，樵夫老秦也会悄悄告诉你，这位剑客每年只来秋山三日。' }
  ],
  choices:[
    { label:'站在瀑边记下他的呼吸与出剑节奏', hint:'观剑记息', approach:'craft', outcome:'你看了整整一个时辰，把剑客的呼吸节奏记在心里。临走时，他朝你这边点了点头。', fx:{insight:2,atk:1}, costs:['站到腿麻'] },
    { label:'上前请教剑法，问他剑意从何而来', hint:'开口问剑', approach:'evidence', outcome:'剑客没有回头，只说了一句：剑快不快不要紧，先问问你的心静不静。你记下这句话，他也没再赶你。', fx:{insight:2,heart:1}, costs:['被剑气逼退半步'], flags:{asked_sword_sage:true} },
    { label:'转身下山，不扰他练剑', hint:'不扰清修', approach:'exit', outcome:'你转身沿山道下去，身后剑鸣清越。走到半山，剑声忽然停了，像在送客。', fx:{}, costs:[], months:0 },
    { label:'在瀑布边坐下，照着劈叶练到日落', hint:'劈叶练剑', approach:'craft', outcome:'你在瀑布边坐了一下午，从劈叶到劈水，最后竟真劈断了一片顺流而下的落叶，剑客笑了一声：还不算太迟。', fx:{atk:3,insight:2}, costs:['手被剑气震麻'], flags:{leaf_cut:true}, hidden:true }
  ]
},
{
  id:'ev_g15', title:'黄豆仙丹', style:'幽默', tier:'minor', cat:'人间', age:[72,999999],
  kind:'conflict', tags:['人间','闹市','骗局'],
  text:'闹市里围了一圈人，中间一个道士举着葫芦叫卖仙丹，说吃一颗能增十年寿元。\n\n你闻到葫芦里飘出来的味道，分明是炒黄豆混了点甘草。\n\n人群里，老孙头攥着钱袋正要掏钱，那是他攒了半年的药钱。',
  speaker:'道士玄真子', say:'一粒增寿十年，两粒延年益寿，童叟无欺！',
  who:'道士玄真子想靠炒黄豆丸赚一笔盘缠；老人老孙头攥着半年药钱正要买，乞儿小满在人群外看热闹。',
  whyNow:'老孙头已经掏出钱袋，道士手快，再迟一步药钱就换成一捧黄豆丸。',
  whyYou:'你正好路过，闻到葫芦里飘出的炒黄豆味，忍不住停下脚步，老孙头回头问你这丹值不值。',
  nextStep:'若没人点破，老孙头半年药钱换十颗黄豆丸，回家发现上当，道士早已卷摊出城。',
  time:'午后闹市最热闹时', spot:'market',
  evidence:['葫芦口沾着一点黄豆皮，香味像刚出锅的炒货','道士鞋底沾着城西粮铺的谷壳'],
  refuse:'老孙头把药钱全买了黄豆丸，回家煮了一锅，第二天在街口坐了半天，道士早没了影。',
  roles:[{id:'xuanzhenzi', name:'玄真子', role:'卖丹道士'}, {id:'laosuntou', name:'老孙头', role:'掏钱的老人'}, {id:'xiaoman', name:'小满', role:'街口乞儿'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界里假丹骗凡人要受仙城执事查办，道士没有仙籍，最怕巡街的修士；你若当众揭穿，他跑得比谁都快。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老孙头会把你当懂行的人，先把钱袋按住；乞儿小满也肯替你作证，说这葫芦昨天还在粮铺装黄豆。' }
  ],
  choices:[
    { label:'捏碎一颗「仙丹」闻味，当众说出炒黄豆三字', hint:'捏丹揭假', approach:'evidence', outcome:'你捏碎一颗仙丹闻了闻，说出炒黄豆三字。围观的人哄笑散了，道士恨恨瞪你一眼，收摊跑了。', fx:{insight:2,good:4}, costs:['被道士记恨'] },
    { label:'跟道士合伙改卖热豆浆，让街口乞儿帮着吆喝', hint:'改行卖浆', approach:'favor', outcome:'道士听愣了，真支起热豆浆摊子，生意竟比仙丹还好。他逢人便说你是他半个军师，小满也跟着学了一段吆喝，讨到半碟花生。', fx:{stones:8,good:5,insight:1}, costs:['分了道士一半摊子'], butterfly:'bf_taught_beggar' },
    { label:'摇摇头走开，不管这桩闲事', hint:'不拆骗局', approach:'exit', outcome:'你摇摇头走开，身后道士还在吆喝。第二天老孙头提着一篮鸡蛋从你身边走过，嘴里念叨着仙丹不灵。', fx:{}, costs:[], months:0 },
    { label:'问清黄豆哪来的，顺藤摸到粮铺', hint:'追豆问源', approach:'evidence', outcome:'道士被你问得下不来台，老实交代是从城西粮铺进的货。你笑着走了，他从此改行卖起了真炒货。', fx:{insight:3}, costs:['被道士央求别说出去'], hidden:true }
  ]
},
{
  id:'ev_g16', title:'荒原破驿', style:'悲壮', tier:'normal', cat:'人间', age:[120,999999],
  kind:'clue', tags:['人间','荒原','旧驿'],
  text:'荒原上只有一座破驿站，驿卒早已跑光，只剩一个瘸腿老汉守着半口锅。\n\n他说这里三个月没来过活人了，你是第一个肯停下来喝水的。\n\n驿站后墙被风沙吹塌一角，墙根露出半截铁皮货箱，沙子正往缝里灌。',
  speaker:'瘸腿老汉', say:'三个月没来过活人了，你是第一个肯停下来喝水的。',
  who:'瘸腿老汉想守住驿站，等一个还记得旧商道的人；三十年前失踪商队的后人想找回货箱。',
  whyNow:'荒原风沙把驿站后墙吹塌了一角，埋在墙下的旧货箱露了角，入夜风沙再起就会把它重新埋死。',
  whyYou:'你路过荒原，只有这座驿站还冒着热气，老汉见你肯停下来，便把灶上最后一碗热汤端给你。',
  nextStep:'若没人管，风沙会把后墙埋平，旧货箱和商队失踪的线索一起沉进沙里，老汉也会断了最后一口锅。',
  time:'黄昏，风沙再起前', spot:'road',
  evidence:['驿站后墙根露出一角铁皮货箱，沙子正往缝里灌','灶上只剩半口锅，锅底温着一点热水'],
  refuse:'风沙埋平后墙，旧货箱沉进沙里，老汉把驿站门板卸下来挡风，再没人听他讲旧商道。',
  roles:[{id:'laoyizu', name:'瘸腿老汉', role:'荒原驿卒'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'星墟荒原的破驿是旧商路补给点，后墙埋着商队的货箱；你若翻出路线册，星图上会标出一条早已废弃的航道。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老汉会告诉你三十年前商队失踪那一夜的风向，还肯把灶边唯一的铁锹借给你挖沙。' }
  ],
  choices:[
    { label:'留下些干粮和药，帮老汉把灶火续上', hint:'留粮续火', approach:'favor', outcome:'老汉接过干粮，手抖得厉害。他非要把灶上最后一碗热汤端给你，说喝了再走。', fx:{good:5,stones:-4}, costs:['干粮 -1 袋'] },
    { label:'顺着驿站后的旧车辙去查商队失踪的旧事', hint:'循辙挖箱', approach:'evidence', outcome:'你在驿站后墙下挖出一只半埋的货箱，箱里除了碎灵石，还有一本记着商队路线的旧册。', fx:{insight:3,stones:10}, costs:['挖得满手沙'], butterfly:'bf_merchant_road' },
    { label:'喝完水就走，不碰荒原旧事', hint:'不沾旧驿', approach:'exit', outcome:'你喝完水，把碗放回灶边就走了。风沙在身后卷起来，老汉的驿站慢慢缩成一个黑点。', fx:{}, costs:[], months:0 },
    { label:'替老汉把驿站漏风的窗补好', hint:'补窗挡风', approach:'craft', outcome:'你劈了几块木板钉住窗洞，屋里顿时暖和不少。老汉坐在灶边，嘴里一直念叨好人，把旧商道的故事讲到了后半夜。', fx:{good:4,insight:2}, costs:['手上扎了木刺'], flags:{heard_old_road:true}, hidden:true }
  ]
},
{
  id:'ev_g17', title:'井中倒殿', style:'悬疑', tier:'normal', cat:'秘境', age:[96,999999],
  kind:'clue', tags:['秘境','古井','倒影'],
  text:'村口古井据说不许夜里照井。你路过时忍不住探头看了一眼，井水里映出的不是月亮。\n\n那是一座倒悬的黑色大殿，檐角朝下，殿门半开，像沉在井底的一口钟。\n\n守井的老井头提着灯追过来，喊你别再往下看。',
  speaker:'老井头', say:'夜里别照井，井里映的不是月亮。',
  who:'守井人老井头想拦住外人夜里照井；井中倒殿里的白袍人想在名册上添一个名字。',
  whyNow:'今夜月正圆，井面亮得像镜子，老井头听见井里传来翻纸声，赶来时你已经站在井边。',
  whyYou:'你路过村口，忍不住探头看了一眼，井水里映出的不是月亮，而是一座倒悬的黑色大殿，老井头在身后喊了一声。',
  nextStep:'若没人管，天亮前井面会照满月光，白袍人会在名册上写完一笔，村里又要少一个名字。',
  time:'月圆夜，子时前后', spot:'city',
  evidence:['井水里映出一座倒悬的黑色大殿，檐角朝下','井沿湿了一圈，水珠却是往井里滚的'],
  refuse:'天亮前井面照满月光，老井头在井口贴了三道符，村里隔天果然走失了一个晚归的货郎。',
  roles:[{id:'laojingtou', name:'老井头', role:'守井人'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的古井映的是旧渡名册，白袍人是收名的阴吏；你若往井里扔铜钱，涟漪会组成一个「收」字。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老井头会把井绳交给你，让你看清井底大殿门前站着的白袍人影，他手里正翻着一本名册。' }
  ],
  choices:[
    { label:'再仔细看一眼，记住殿前白袍人的模样', hint:'细看殿前', approach:'evidence', outcome:'大殿门口似乎站着一道人影，白袍玉册，正低头往名册上写什么。你眨了下眼，井面恢复了平静。', fx:{insight:2}, costs:['眼睛发涩'], flags:{saw_inverted_hall:true} },
    { label:'往井里扔一枚铜钱，看涟漪怎么应', hint:'投钱问井', approach:'craft', outcome:'铜钱落水没有声音，井面荡开的涟漪竟组成一个模糊的「收」字，很快又散了。老井头脸色发白。', fx:{insight:2}, costs:['铜钱一枚'] },
    { label:'用石板把井口盖住，绕路走', hint:'盖井不照', approach:'exit', outcome:'石板压上去时，井底传来一声极轻的叹息。你退后两步，决定以后绕路走。', fx:{}, costs:[], months:0 },
    { label:'把井里映出的白袍人画下来', hint:'画袍留样', approach:'craft', outcome:'你画下那人的袍角纹样，发现与天枢玉牌上的纹路一模一样，袍角还绣着半枚被磨掉的玉牌位。', fx:{insight:3}, costs:['画废三张纸'], flags:{drew_white_robe:true}, hidden:true }
  ]
},
{
  id:'ev_g18', title:'榜下哭生', style:'温情', tier:'normal', cat:'人间', age:[120,999999],
  kind:'encounter', tags:['人间','仙门','落榜'],
  text:'仙门收徒放榜，榜下有个后生蹲在墙根哭，他考了三次都没过。\n\n旁边人笑他痴心妄想，他抹了把眼泪，又把手里皱巴巴的剑谱翻开。\n\n卖面老汉周伯在街对面支着摊子，看了他半天，叹了口气。',
  speaker:'阿书', say:'第三次了……是不是我真的没这个命？',
  who:'落榜后生阿书想再试一次仙门，却连盘缠都快花光；卖面老汉周伯心疼他，却帮不上忙。',
  whyNow:'仙门收徒榜已放，旁人都散了，阿书再蹲下去就要错过下山最后一班车，连剑谱也会被当废纸卖掉。',
  whyYou:'你路过榜下，阿书抬头看见你，把皱巴巴的剑谱往你面前递了递，像想让人看一眼。',
  nextStep:'若没人管，阿书会把剑谱卖了换盘缠回乡，从此不再提修行，卖面老汉周伯也少了个每日来喝汤的熟客。',
  time:'放榜后，日头偏西', spot:'city',
  evidence:['榜上最后一行墨迹未干，没有阿书的名字','他手里的剑谱卷了边，页角被翻得发毛'],
  refuse:'阿书把剑谱卖了换盘缠，第二天背着包袱离开镇子，卖面老汉周伯在摊前多摆了一副空碗。',
  roles:[{id:'ashu', name:'阿书', role:'落榜后生'}, {id:'zhoubo', name:'周伯', role:'卖面老汉'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的仙门收徒看根骨也看心性，阿书三次落榜其实是卡在引气一关；你若指点他，他能当场摸到门道。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，卖面老汉周伯会告诉你阿书家里还有个生病的娘，阿书也会把三次落榜的经过说给你听。' }
  ],
  choices:[
    { label:'蹲下来指点他两招，改掉握剑的毛病', hint:'改握剑姿', approach:'craft', outcome:'你接过剑谱，替他改了三处握剑的姿势。阿书试了一遍，眼睛一下子亮了，剑尖第一次稳稳停住。', fx:{good:4,insight:2}, costs:['蹲得膝盖发酸'] },
    { label:'把自己用过的旧剑谱送给他', hint:'赠谱指路', approach:'favor', outcome:'阿书捧着旧剑谱，连鞠了三个躬。你告诉他修行不只有仙门一条路，他愣了许久，把皱剑谱和旧剑谱一起收进怀里。', fx:{good:6,insight:1}, costs:['旧剑谱 -1'], butterfly:'bf_gifted_manual', flags:{comforted_boy:true} },
    { label:'摇摇头走开，不沾这桩心事', hint:'不劝不问', approach:'exit', outcome:'你摇摇头走开，身后阿书还蹲在墙根。傍晚卖面老汉周伯来收摊，说他只喝了一碗汤就走了。', fx:{}, costs:[], months:0 },
    { label:'写一封荐书，替他引荐给散修盟', hint:'写书荐人', approach:'favor', outcome:'你暗中替他写了封荐书给散修盟。阿书拿着荐书找到了门路，多年后成了散修里有名的剑客，逢人便说当年有人在榜下请他吃过一碗面。', fx:{good:7,insight:2}, costs:['欠散修盟一个人情'], flags:{recommended_boy:true}, hidden:true }
  ]
},
{
  id:'ev_g19', title:'黑风寨口', style:'热血', tier:'normal', cat:'江湖', age:[96,999999],
  kind:'conflict', tags:['江湖','山贼','寨口'],
  text:'你路过黑风岭，被一伙山贼拦下。寨门后晾着一排空米袋，补丁摞着补丁。\n\n寨主是个独臂大汉，看了你两眼，忽然说：留下买路钱，或者替我做一件事。\n\n喽啰小六握着刀站在一旁，肚子饿得直叫，被寨主瞪了一眼才缩回去。',
  speaker:'雷豹', say:'留下买路钱，或者替我做一件事。',
  who:'独臂寨主雷豹想讨回山下镇子里正吞掉的过冬粮；里正钱老爷想赖账，料定山贼不敢下山。',
  whyNow:'入冬前最后一批粮被里正扣了，寨中老小撑不到下雪，雷豹自己下山会中埋伏，只能托生面孔去。',
  whyYou:'你路过黑风岭，被喽啰拦下，雷豹见你面生又不像镇里的人，便给了你两条路。',
  nextStep:'若没人管，寨中老小断粮，雷豹会带人硬闯镇子，里正趁机报官，黑风岭和镇子都要见血。',
  time:'入冬前，午后', spot:'wild',
  evidence:['寨门后晾着一排空米袋，补丁摞着补丁','喽啰腰牌背面刻着「黑风」二字，边角磨得发亮'],
  refuse:'寨中老小断了粮，雷豹带人夜闯镇子，里正报官，黑风岭被封了山，镇口也多了一道关卡。',
  roles:[{id:'leibao', name:'雷豹', role:'黑风岭独臂寨主'}, {id:'xiaoliu', name:'小六', role:'寨中喽啰'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'武道'}, body:'武道天阶的黑风岭讲拳头也讲义气，雷豹的独臂刀法极硬；你若动手，他会打到尽兴才肯听你说话。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，喽啰小六会偷偷告诉你里正把粮囤在祠堂后院，雷豹也肯把寨里的旧令牌借你当凭证。' }
  ],
  choices:[
    { label:'冲上前把拦路的喽啰打退', hint:'硬闯寨口', approach:'strength', outcome:'你三拳两脚放倒几个喽啰，雷豹亲自下场。打了二十招，他忽然收手大笑：好身手，上山喝酒！', fx:{atk:3,hp:-2,good:2}, costs:['气血 -2','挨了二十招'] },
    { label:'答应寨主，去镇子里正家讨回冬粮', hint:'应下讨粮', approach:'favor', outcome:'你找到里正，把寨中老小的过冬粮一袋袋搬了出来。里正气得跳脚，却不敢拦你。', fx:{good:8,insight:1}, costs:['被里正记恨'], butterfly:'bf_rain_kindness', flags:{bandit_errand:true} },
    { label:'留下买路钱，雷豹挥手放行', hint:'破财过路', approach:'exit', outcome:'你留下些灵石，雷豹挥手放行。走过山道时，你回头看见寨门口的空米袋还在风里晃。', fx:{}, costs:[], months:0 },
    { label:'问清里正吞粮的凭据，替寨主写状纸', hint:'写状告官', approach:'trade', outcome:'你把里正吞粮的账目一条条写清，托人递到县衙。县里派人来查，里正连夜把粮吐了出来，雷豹把独臂一拱，认你是寨里的恩人。', fx:{insight:3,good:6}, costs:['欠县衙书吏一坛酒'], hidden:true }
  ]
},
{
  id:'ev_g20', title:'缺页药方', style:'温情', tier:'normal', cat:'人间', age:[60,999999],
  kind:'conflict', tags:['人间','药铺','夜诊'],
  text:'夜里药铺还亮着灯，老郎中柳大夫正对着一本缺页药典发愁。\n\n他说有个穷人家的孩子得了怪病，方子里缺一味药，他翻遍药柜也没找着。\n\n孩子娘阿秀抱着孩子坐在门边，额上的湿布换了两盆水，还是烫手。',
  speaker:'柳大夫', say:'方子缺一味药，药柜翻遍了也没有。孩子烧得等不到天亮。',
  who:'老郎中柳大夫想配齐方子救孩子；孩子娘阿秀怕孩子撑不过今夜，又拿不出更多药钱。',
  whyNow:'孩子高热不退，方子里缺的那味药只剩最后半夜可寻，天亮前配不齐就危险了。',
  whyYou:'你路过药铺讨水，柳大夫见你认得药柜，便把缺页药典推到你面前。',
  nextStep:'若没人管，柳大夫只能用替代药顶着，药性不足，孩子天亮前热退不下来，阿秀会抱着孩子去镇上求神。',
  time:'入夜到天亮前', spot:'clinic',
  evidence:['药典缺页处正好断在方子最后一味药','孩子额上的湿布换了两盆水还是烫的'],
  refuse:'柳大夫用替代药顶着，孩子天亮前热没退，阿秀抱着孩子去镇上求神，药铺门口坐了一早。',
  roles:[{id:'liudafu', name:'柳大夫', role:'药铺老郎中'}, {id:'axiu', name:'阿秀', role:'抱孩子的妇人'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的药铺讲究药性与戒律，缺的那味药在城郊药圃；你若去采，守圃僧会先问你是不是为了救人。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，柳大夫会把药柜最底层的旧药屉钥匙给你，阿秀也肯说出孩子发病前吃过什么。' }
  ],
  choices:[
    { label:'翻药柜最底层，辨认那包发黑的陈药', hint:'翻柜辨药', approach:'evidence', outcome:'你在最底层药屉里翻出一包发黑的陈药，正是方子里缺的那一味。柳大夫一拍大腿：放了十年，倒把药性藏住了！', fx:{insight:2,good:5}, costs:['沾了满手药灰'] },
    { label:'留下来替老郎中守夜熬药', hint:'守夜熬药', approach:'favor', outcome:'你守了一夜药炉，天亮时孩子终于退了热。柳大夫说什么也要把半本药典送给你，阿秀抱着孩子连声道谢。', fx:{good:8,insight:2}, costs:['一夜没合眼'], butterfly:'bf_old_debt' },
    { label:'把水喝完，放下碗离开药铺', hint:'不沾病家', approach:'exit', outcome:'你放下碗出了药铺，身后柳大夫还在翻那本缺页药典。第二天药铺门上挂了歇诊的牌子。', fx:{}, costs:[], months:0 },
    { label:'摸黑上山，替他把缺的那味药采回来', hint:'摸黑采药', approach:'favor', outcome:'你摸黑上山，在背阴崖边找到那味药。回来时天刚亮，孩子已经烧得说胡话，药煎下去，傍晚才退了热。', fx:{good:6,hp:-2}, costs:['气血 -2','跑了一夜山路'], flags:{gathered_herb:true}, hidden:true }
  ]
},
{
  id:'ev_g21', title:'雪岭红布', style:'悬疑', tier:'normal', cat:'秘境', age:[120,999999],
  kind:'clue', tags:['秘境','雪岭','脚印'],
  text:'雪岭上有一串新鲜脚印，只有去没有回，走到半山腰忽然断了。\n\n脚印旁插着一根木棍，棍上系着半截红布条，布角被风撕开一道新口子。\n\n雪面下隐约露出一点竹篾色，像有人把药篓埋在了雪里。',
  speaker:'', say:'',
  who:'采药人老许想赶在大雪封山前采到雪参，却冻僵在雪窝里；山下药农阿青等他送药回去。',
  whyNow:'大雪午后就要封山，老许只剩一口气，雪窝再埋半个时辰人就找不到了。',
  whyYou:'你路过雪岭，脚印旁的半截红布条在风里直晃，像有人特意留的记号。',
  nextStep:'若没人管，大雪封山，老许会冻死在雪窝里，药农阿青等不到药，山下的病人也断了药。',
  time:'大雪封山前的上午', spot:'wild',
  evidence:['雪岭上的脚印只有去没有回，走到半山腰忽然断了','木棍上系着半截红布条，布角还带着新撕的口子'],
  refuse:'大雪封了山，老许的脚印被雪抹平，药农阿青带人找了三天，只找回一只空药篓。',
  roles:[{id:'laoxu', name:'老许', role:'采药人'}, {id:'aqing', name:'阿青', role:'山下药农'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的雪岭有雪灵出没，脚印消失处其实是雪灵设的障眼法；你若循红布条走，雪面会浮出一线微光指路。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能看出红布条是药农系来记岔路的，木棍旁还有被雪盖住的药篓印。' }
  ],
  choices:[
    { label:'顺着红布条往雪窝深处找', hint:'循布寻人', approach:'favor', outcome:'你在雪窝里找到个冻僵的采药人，还有一口气。你把他背下山，灌了半壶热酒才救回来。', fx:{good:7,hp:-3}, costs:['气血 -3','冻得手指发麻'], flags:{saved_herbalist:true} },
    { label:'在附近搜一搜，看有没有留下的东西', hint:'搜雪查物', approach:'evidence', outcome:'你在雪堆下摸到一只药篓，里面装着几株罕见的雪参，还有一张画着山路的旧图。', fx:{insight:2,stones:6}, costs:['手冻得通红'] },
    { label:'把红布条系回原处，绕路下山', hint:'不追雪岭', approach:'exit', outcome:'你在木棍旁又添了一块石头，转身下了山。后来再有人路过雪岭，便知道这条岔路有人走过。', fx:{}, costs:[], months:0 },
    { label:'循着脚印消失处的雪面细看', hint:'细看雪面', approach:'evidence', outcome:'你发现脚印不是断了，而是被人用松枝扫掉了。扫痕通向一处被雪盖住的石洞，洞口压着半块药农的腰牌。', fx:{insight:3}, costs:['手冻僵了'], flags:{snow_cave:true}, hidden:true }
  ]
},
{
  id:'ev_g22', title:'赌坊断手', style:'热血', tier:'normal', cat:'江湖', age:[120,999999],
  kind:'conflict', tags:['江湖','赌坊','恩怨'],
  text:'赌坊里有人出千被抓，庄家黑爷要剁他一只手。\n\n那人跪在地上磕头，说家里还有老娘要养，袖口滚出两枚灌铅骰子。围观的人却只当看戏，没一个开口。\n\n案上搁着一把剁骨刀，刀刃磨得发亮。',
  speaker:'陈三', say:'黑爷饶命！我娘还病在床上，我再也不敢了！',
  who:'赌徒陈三想保住一只手回去养娘；庄家黑爷想立威，不许人坏了赌坊规矩。',
  whyNow:'黑爷已经让打手把刀架在案上，围观的越来越多，再拖一刻，刀就落下了。',
  whyYou:'你站在人群最前面，黑爷见你面生，冷冷问你是不是想替这赌徒出头。',
  nextStep:'若没人管，陈三的手会被剁下，黑爷借机立威，围观的人散了，赌坊里再没人敢欠账。',
  time:'傍晚，赌坊清账时', spot:'market',
  evidence:['陈三袖口滚出两枚灌铅骰子，已经滚到案脚','赌坊案上搁着一把剁骨刀，刀刃磨得发亮'],
  refuse:'陈三的手被剁在案上，黑爷让人把他拖出去，围观的人散了，赌坊门口挂起一块新木牌。',
  roles:[{id:'chensan', name:'陈三', role:'出千赌徒'}, {id:'heiye', name:'黑爷', role:'赌坊庄家'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'星墟赌坊的规矩由据点律条管，黑爷再横也不敢当众剁手；你若喊来巡逻机兵，他只能按律条罚钱放人。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，赌坊里有人认出你是练家子，黑爷会给你几分面子，让陈三自己说怎么赔。' }
  ],
  choices:[
    { label:'替陈三还清赌债，把这事压下来', hint:'替还赌债', approach:'trade', outcome:'你把身上的灵石拍在桌上。黑爷数了数，挥手让人放了陈三。陈三朝你磕了个头，转身跑了。', fx:{stones:-15,good:6}, costs:['灵石 -15'], butterfly:'bf_spared_enemy' },
    { label:'当众揭穿庄家也出千，把水搅浑', hint:'揭庄出千', approach:'evidence', outcome:'你指出骰盅里的暗扣，围观的人哗然。黑爷脸色铁青，只好放了人，还赔了你一笔封口费。', fx:{insight:2,stones:8,good:4}, costs:['被黑爷记恨'] },
    { label:'退出人群，不沾赌坊恩怨', hint:'不替出头', approach:'exit', outcome:'你退出人群，身后传来刀落在案上的闷响和陈三的惨叫。赌坊门口的人很快散了。', fx:{}, costs:[], months:0 },
    { label:'替陈三接下三招，硬把人保下来', hint:'接招保人', approach:'strength', outcome:'你跟赌坊打手过了三招，硬生生把人保了下来。黑爷冷哼一声，说今天算你狠，陈三蹲在巷口喘着气说再也不赌了。', fx:{atk:3,hp:-2,good:5}, costs:['气血 -2','挨了三招'], flags:{beat_gamblers:true}, hidden:true }
  ]
},
{
  id:'ev_g23', title:'崖壁青铜', style:'悬疑', tier:'important', cat:'秘境', age:[144,999999],
  kind:'clue', tags:['秘境','古棺','螺旋纹'],
  text:'山洪冲开一处崖壁，露出半口嵌在石中的青铜古棺。\n\n棺盖上没有铭文，只刻着一圈又一圈向内收拢的螺旋纹，像一只闭着的眼睛。\n\n巡山猎户老岩拦在崖口不让人靠近，镇上的风水先生莫先生却盯着那圈纹路看了很久。',
  speaker:'莫先生', say:'这棺不像墓，倒像镇着什么东西。今夜盗墓的怕是要来。',
  who:'风水先生莫先生想弄清青铜古棺镇着什么，又怕惊动它；巡山猎户老岩怕古棺露出来招来盗墓的。',
  whyNow:'山洪把崖壁冲开，古棺露在外头，镇上盗墓人已经听说，今晚就要摸上来撬棺。',
  whyYou:'你进山避雨撞见崖壁开口，老岩拦住你不让靠近，莫先生却让你自己看那圈螺旋纹。',
  nextStep:'若没人管，盗墓人今晚撬棺，青铜棺盖一开，地脉震动，山下的溪水会倒灌进镇子。',
  time:'山洪退后到入夜前', spot:'abyss',
  evidence:['棺盖螺旋纹一圈圈向内收拢，中心刻着一只闭眼','崖壁石缝里渗出的水带着青铜锈色'],
  refuse:'盗墓人当晚撬开棺盖，地脉一震，山下溪水倒灌，镇里淹了半条街，莫先生连夜封了崖口。',
  roles:[{id:'laoyan', name:'老岩', role:'巡山猎户'}, {id:'moxiansheng', name:'莫先生', role:'风水先生'}],
  requires:[], excludes:[], cooldown:24,
  variants:[
    { id:'v_world', when:{worldType:'魔法'}, body:'魔法学院后山的青铜棺是旧封印，螺旋纹其实是魔力回路；你若拓纹，纸面会自己浮出封阵的缺口。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，莫先生会把罗盘借给你，老岩也会告诉你山洪冲开的崖口还有一处侧缝可走。' }
  ],
  choices:[
    { label:'把螺旋纹拓下来', hint:'拓纹留样', approach:'evidence', outcome:'拓到最中心时，纸上竟渗出一点暗红，像棺里有什么东西隔着石头按了一下。', fx:{insight:2,heart:-1}, costs:['心里发毛'], flags:{coffin_rubbing:true} },
    { label:'搬石头把崖壁重新堵上', hint:'堵崖封口', approach:'favor', outcome:'你搬了十几块大石堵住崖口，又用泥浆抹严。做完这些，你才发现自己后背全湿透了，老岩连声道谢。', fx:{good:4,hp:-2}, costs:['累得直不起腰'] },
    { label:'在崖壁前摆一炷香就走', hint:'上香不碰', approach:'exit', outcome:'香烟没有往上飘，反而贴着崖壁往石缝里钻。你退后几步，觉得这口棺不该被惊动，转身下了山。', fx:{}, costs:[], months:0 },
    { label:'顺着螺旋纹摸清古棺的阵眼', hint:'顺纹摸眼', approach:'craft', outcome:'你发现螺旋纹每一圈都对应一处地脉节点，这口棺不像墓，倒像一枚镇住地脉的钉子，阵眼就在闭眼纹正中。', fx:{insight:3}, costs:['指尖被石纹割破'], flags:{coffin_seal:true}, hidden:true }
  ]
},
{
  id:'ev_g24', title:'茶肆吹妖', style:'幽默', tier:'minor', cat:'人间', age:[48,999999],
  kind:'encounter', tags:['人间','茶肆','说书'],
  text:'茶肆里说书先生钱先生一拍醒木，正讲到「白衣剑仙三剑斩妖王」，底下听众齐声叫好。\n\n你听了几句，发现他讲的正是你上个月路过随手斩的一头小妖，连时辰地点都没错。\n\n赏钱盘递到你面前，门口蹲着的小乞儿阿狗也伸长了脖子等你给钱。',
  speaker:'钱先生', say:'那一剑下去，妖王血溅三尺，天都红了半边！',
  who:'说书先生钱先生想把今晚的段子讲圆，好多讨几个赏钱；门口乞儿阿狗想听个热闹，顺便讨口茶喝。',
  whyNow:'今晚茶肆满座，钱先生正讲到兴头上，赏钱盘已经递到你面前，你要是当场拆台，他下不来台。',
  whyYou:'你坐在第一排，听到他把一头半人高的小妖吹成妖王，忍不住笑出了声，钱先生立刻朝你拱手。',
  nextStep:'若没人接话，钱先生会把故事越吹越离谱，赏钱赚满，但满座茶客回家都以为山里真出了妖王。',
  time:'晚间茶肆满座时', spot:'inn',
  evidence:['先生讲的时辰地点与你上月路过的一模一样','赏钱盘里已经堆了半盘铜钱，钱先生越讲越起劲'],
  refuse:'钱先生把三剑吹成三百剑，满座听得入神，第二天镇上茶馆都在传山里出了妖王，猎户不敢上山。',
  roles:[{id:'qianxiansheng', name:'钱先生', role:'茶肆说书先生'}, {id:'agou', name:'阿狗', role:'门口小乞儿'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的茶肆里乱传妖王会惊动仙门巡查，钱先生若被查，轻则罚钱重则封摊；你若帮他把话圆回来，他反倒感激。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，钱先生会请你上台说两句，茶客们也乐意多打赏，门口的阿狗还能分到半碟花生。' }
  ],
  choices:[
    { label:'丢两枚铜钱，听他把牛吹完', hint:'听吹给赏', approach:'favor', outcome:'先生越讲越离谱，把三剑讲成三百剑，把小妖讲成妖王。你嗑着瓜子，笑得差点呛到。', fx:{stones:-2,heart:1}, costs:['两枚铜钱'] },
    { label:'把真事添油加醋讲给先生，教门口乞儿学一段', hint:'供稿分成', approach:'craft', outcome:'先生听完眼睛发亮，当晚就把故事改成了新段子，还分了你三成茶钱。阿狗也跟着学了一段，讨到半碟热茶泡饭。', fx:{stones:10,good:3}, costs:['把故事卖断了'], butterfly:'bf_taught_beggar' },
    { label:'放下茶钱，起身离开茶肆', hint:'不拆台', approach:'exit', outcome:'你放下茶钱出了茶肆，身后醒木又响了一声。钱先生继续讲他的妖王，声音比方才更响。', fx:{}, costs:[], months:0 },
    { label:'低声纠正他一句，把妖王说回半人高的小妖', hint:'低声纠偏', approach:'evidence', outcome:'满堂茶客齐刷刷看你，钱先生愣了一下，把醒木一拍：这位客官懂行！他当场改口，赏钱反倒更多了。', fx:{insight:2,good:4}, costs:['被茶客围观'], hidden:true }
  ]
},
{
  id:'ev_g25', title:'古钟自鸣', style:'悲壮', tier:'normal', cat:'因果回响', age:[96,999999],
  kind:'clue', tags:['因果回响','山寺','古钟'],
  text:'山寺古钟百年未响，你路过时它忽然自己响了一声，钟声沉得压住半山风声。\n\n守寺老僧慧明从禅房出来，朝你合掌：钟认有缘人，施主可愿替它续一炷香？\n\n小沙弥阿净抱着一捆柴站在廊下，眼睛直往钟座下那圈镇纹瞟。',
  speaker:'慧明', say:'钟认有缘人，施主可愿替它续一炷香？',
  who:'守寺老僧慧明想弄清古钟为何百年后又响；后山被镇的山魈余息正趁夜松动。',
  whyNow:'今夜山风大作，钟声自己响了一声，钟座铜炉里的香灰无风自散，老僧知道镇物松了。',
  whyYou:'你路过山寺避风，古钟在你跨进山门时自己响了一声，老僧慧明合掌迎出来。',
  nextStep:'若没人管，钟声再响三次，后山封印松动，山魈余息会趁夜溜出来，山下的村子先遭殃。',
  time:'入夜，山风大作时', spot:'temple',
  evidence:['古钟钟身落满灰，钟口却有一圈新擦痕','钟座铜炉里的香灰无风自散'],
  refuse:'夜里钟声响了三次，后山黑影一闪而没，山下村子里丢了两只羊，老僧封了山门。',
  roles:[{id:'huiming', name:'慧明', role:'守寺老僧'}, {id:'ajing', name:'阿净', role:'小沙弥'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的山寺古钟受过香火，钟声能镇山魈；你若续香，钟腹会回响一声极轻的梵音。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老僧慧明会把钟槌交给你，小沙弥阿净也会告诉你后山石缝昨夜冒过黑气。' }
  ],
  choices:[
    { label:'留下来守一夜钟，替老僧盯着后山动静', hint:'守夜护钟', approach:'favor', outcome:'半夜山风大作，钟声自己响了三次。你推窗看去，后山黑影一闪而没，钟座下的铜炉却自己亮了。', fx:{good:5,heart:1}, costs:['一夜没睡'], butterfly:'bf_sealed_demon' },
    { label:'问老僧古钟为何百年不响', hint:'问钟旧事', approach:'evidence', outcome:'老僧说百年前钟声能镇山魈，后来山魈被封，钟便不响了。如今再响，怕是山魈又有动静。', fx:{insight:2}, costs:['老僧叹气'], flags:{know_bell_ghost:true} },
    { label:'添半盏灯油，退到偏殿歇脚', hint:'不碰古钟', approach:'exit', outcome:'你退到偏殿，钟声在后半夜又响了一次。天亮时老僧说后山丢了两只羊，山门已经封了。', fx:{}, costs:[], months:0 },
    { label:'伸手摸摸钟身，探钟腹里的回响', hint:'摸钟探响', approach:'craft', outcome:'钟身冰凉，掌心却传来一阵细微震颤，像有东西在钟腹里轻轻回响，钟沿的刻纹微微发亮。', fx:{insight:3}, costs:['掌心冻得发麻'], hidden:true }
  ]
},
{
  id:'ev_g26', title:'崖边紫花', style:'温情', tier:'normal', cat:'机缘', age:[72,999999],
  kind:'encounter', tags:['机缘','药谷','采药'],
  text:'药谷小径边躺着个摔伤的采药童，药篓滚出老远，里面的药草撒了一地。\n\n他咬着嘴唇不哭，只是盯着崖边一株还挂着的紫花，花瓣已经微微收拢。\n\n你蹲下时，他小声说那株花是给师父治病的引药。',
  speaker:'阿竹', say:'那株紫花……是给师父治病的。日头落山就合瓣了。',
  who:'采药童阿竹想采到崖边紫花给被毒蛇咬伤的师父；老药师苏伯在家等药，毒气已快攻心。',
  whyNow:'师父被毒蛇咬伤，缺一味引药，日头一落山崖边紫花就会合瓣，药性大减。',
  whyYou:'你路过药谷，阿竹摔在路边，药篓滚到你脚边，他咬着嘴唇抬头看你。',
  nextStep:'若没人管，阿竹会拖着伤脚自己爬崖，滑下石坡，紫花合瓣，苏伯的毒也拖过最佳时辰。',
  time:'日落前一个时辰', spot:'wild',
  evidence:['药篓里药草撒了一地，独缺一味紫花引药','崖边那株紫花花瓣已经微微收拢'],
  refuse:'阿竹拖着伤脚爬崖滑下石坡，紫花合了瓣，苏伯的毒拖过时辰，药谷里多了一副空药碗。',
  roles:[{id:'azhu', name:'阿竹', role:'采药童'}, {id:'subo', name:'苏伯', role:'药谷老药师'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的药谷紫花带灵气，入夜会闭合；你若攀崖采下，花根还连着一小段灵脉，苏伯的毒能退得更快。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能看出阿竹脚踝只是扭伤没断骨，谷里苏伯也会托人捎话来，说还撑得住半个时辰。' }
  ],
  choices:[
    { label:'攀上崖壁，替他把那株紫花连根采下', hint:'攀崖采花', approach:'craft', outcome:'你攀上崖壁把紫花连根挖下，递到阿竹手里。他眼睛一下子红了，说这是给师父治病的。', fx:{good:6,insight:1,hp:-1}, costs:['气血 -1','手被石棱划破'], flags:{helped_herb_boy:true} },
    { label:'先替他捡回药草，再包扎脚踝', hint:'拾药包脚', approach:'favor', outcome:'你把药草一株株拾回篓里，又替他包扎了脚踝。阿竹小声说了句谢谢，拄着木棍慢慢站起来。', fx:{good:5,insight:1}, costs:['撕了半截衣摆'], butterfly:'bf_saved_child' },
    { label:'把药篓扶正，绕过小径离开药谷', hint:'不沾药谷', approach:'exit', outcome:'你把药篓扶正，绕过小径走了。回头时阿竹正扶着石壁往崖边挪，药草又撒了一地。', fx:{}, costs:[], months:0 },
    { label:'问他师父的病症，看自己行囊里有没有引药', hint:'问病寻药', approach:'favor', outcome:'阿竹说师父采药时被毒蛇咬了，谷里缺一味引药。你想起自己行囊里正好有一株，便跟着他进了药谷。', fx:{good:7,insight:2}, costs:['行囊少了一株药'], hidden:true }
  ]
},
{
  id:'ev_g27', title:'义庄薄棺', style:'悬疑', tier:'normal', cat:'秘境', age:[96,999999],
  kind:'clue', tags:['秘境','义庄','夜宿'],
  text:'赶路晚了，你只能在义庄借宿。守庄老头老福给你腾了门边一张草铺，又递来半盏油灯。\n\n半夜棺材板轻轻响了一声，又响了一声，像有人在里面用指甲慢慢刮。\n\n同屋借宿的脚夫阿贵已经坐起来摸鞋，嘴里念叨着要连夜走山路。',
  speaker:'老福', say:'别怕，义庄里的响动十回有九回是野物，剩下一回……我也没敢看。',
  who:'守庄老头老福想弄清哪口棺材在响，又怕真闹出东西；借宿脚夫阿贵想连夜走，又舍不得外面的雨。',
  whyNow:'今夜雨大，义庄里住了好几个赶路人，棺材声越来越响，再闹下去有人要连夜冒雨走山路。',
  whyYou:'你借宿在义庄门边，老福见你神色镇定，便把油灯递给你，让你帮着照一眼。',
  nextStep:'若没人管，阿贵会带人连夜冒雨走山路，摔进沟里；老福也会把最响的那口薄棺用钉子钉死。',
  time:'雨夜，三更后', spot:'temple',
  evidence:['最里面那口薄棺的盖子被顶开一条细缝','棺底压着一卷受潮的旧符，符角露在外头'],
  refuse:'阿贵带人连夜冒雨走山路，摔进沟里；老福把最响的那口薄棺钉死，旧符也被钉子扎破。',
  roles:[{id:'laofu', name:'老福', role:'义庄守庄老头'}, {id:'agui', name:'阿贵', role:'借宿脚夫'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的义庄停的都是无主魂，棺响不是诈尸，是有魂在敲棺要引路；你若点灯照棺，灯焰会往最里面那口偏。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老福会把义庄后门的钥匙给你，阿贵也敢跟你一起掀开最里面那口薄棺。' }
  ],
  choices:[
    { label:'点上油灯，挨个查看棺材', hint:'点灯查棺', approach:'evidence', outcome:'你点着油灯挨个照过去，发现最里面那口薄棺的盖子被顶开了一条缝，里面滚出一只吓得发抖的野猫。', fx:{insight:2,heart:1}, costs:['沾了一手灰'] },
    { label:'朝棺材拱手说一声借宿', hint:'拱手借宿', approach:'favor', outcome:'你朝棺材拱了拱手，说来借个地方，无意惊扰。响动竟真的停了，老福和衣躺下，一夜无事。', fx:{heart:1,good:2}, costs:['一夜浅眠'] },
    { label:'抱紧包裹坐到天亮，不碰棺材', hint:'不碰棺材', approach:'exit', outcome:'你抱着包裹坐到天亮，棺材响了一夜，却什么也没出来。天亮时你发现棺底压着一卷旧符。', fx:{}, costs:[], months:0 },
    { label:'掀开最响的那口薄棺', hint:'开棺查物', approach:'craft', outcome:'棺里没有尸骨，只有一只刻着阵纹的旧木匣，匣里放着一枚生锈的钥匙和半张地图。', fx:{insight:3}, costs:['惊出一身冷汗'], flags:{found_old_key:true}, hidden:true }
  ]
},
{
  id:'ev_g28', title:'三日炉火', style:'热血', tier:'normal', cat:'江湖', age:[96,999999],
  kind:'conflict', tags:['江湖','铁铺','铸剑'],
  text:'镇上铁匠铺的炉火三天没熄，老铁匠秦铁山说要打一柄能传家的好剑，可每次淬火剑身都裂。\n\n炉边堆着三柄裂剑，裂口都在同一处。\n\n他抬头看见你，把锤子往你手里一塞：你来试试。',
  speaker:'秦铁山', say:'你来试试！我这把老骨头抡不动了。',
  who:'老铁匠秦铁山想打成一柄能传家的好剑；他儿子在城里做了账房，不愿接手铁铺。',
  whyNow:'炉火已经烧了三天三夜，铁料只剩最后一块，再淬裂一次，秦铁山就彻底死心了。',
  whyYou:'你路过铁铺避雨，秦铁山抬头看见你，把锤子往你手里一塞，不等你推辞。',
  nextStep:'若没人帮，最后一块铁料也会淬裂，秦铁山熄了炉火，把铁铺盘给过路的行商，传家剑再也打不出来。',
  time:'雨夜，最后一炉火', spot:'city',
  evidence:['炉边堆着三柄淬裂的剑坯，裂口都在同一处','铁料断面发暗，掺着不少脆铁'],
  refuse:'最后一块铁料淬裂，秦铁山熄了炉火，把铁铺盘给行商，墙上挂着的旧剑谱也蒙了灰。',
  roles:[{id:'qintieshan', name:'秦铁山', role:'老铁匠'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'星墟铁铺用星砂炉温控，剑坯裂纹是炉温升得太急；你若替他稳住火候，老铁匠会把铺里最好的矿石送你。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，秦铁山会告诉你他年轻时在剑城学过三年铸剑，还把压箱底的旧剑谱翻出来给你看。' }
  ],
  choices:[
    { label:'在剑脊刻一道镇纹，再替他把剑淬火', hint:'刻纹镇剑', approach:'craft', outcome:'你在剑脊刻下三道细纹，剑身受力均匀，再没裂过。秦铁山非要把这柄剑送给你，说你比他儿子懂铁。', fx:{atk:2,insight:1}, costs:['手指磨出血泡'], butterfly:'bf_sword_left', flags:{good_blade:true} },
    { label:'先看他的铁料有什么问题', hint:'查料辨脆', approach:'evidence', outcome:'你翻了翻铁料，发现里面掺了太多脆铁。秦铁山一拍脑门，说难怪每次都裂，转身去翻好料。', fx:{insight:2}, costs:['沾了满手铁灰'] },
    { label:'把锤子放回砧上，退到檐下躲雨', hint:'不接锤子', approach:'exit', outcome:'你把锤子放回砧上。秦铁山叹了口气，自己抡起锤，炉火在天黑前慢慢暗了下去。', fx:{}, costs:[], months:0 },
    { label:'接过锤子，替他掌锤淬火', hint:'掌锤淬火', approach:'craft', outcome:'你抡锤的节奏稳得出奇，淬火时水温拿捏得刚好。剑身出水的瞬间发出一声清鸣，秦铁山看直了眼。', fx:{atk:3,insight:1}, costs:['手臂震得发麻'], hidden:true }
  ]
},
{
  id:'ev_g29', title:'兔子纸灯', style:'温情', tier:'normal', cat:'人间', age:[48,999999],
  kind:'encounter', tags:['人间','灯会','卖灯'],
  text:'渡口小镇办灯会，河面漂满纸灯。一个卖灯的小姑娘拉住你的衣角，把最后一盏兔子灯举到你面前。\n\n她说这灯再卖不掉，她娘今晚的药钱就不够了。\n\n兔子灯纸面糊得仔细，灯脚还沾着新竹屑，小姑娘围裙兜里的铜钱碰得直响，却离药钱还差一截。',
  speaker:'阿灯', say:'哥哥，最后一盏兔子灯，没人买……我娘今晚的药钱还差一点。',
  who:'卖灯姑娘阿灯想把最后一盏兔子灯卖掉凑娘药钱；灯会管事老秦怕她挡在渡口影响行人。',
  whyNow:'灯会快散场了，阿灯手里还剩最后一盏兔子灯，药铺陈郎中等着收药钱，过了今晚药就断。',
  whyYou:'你正站在渡口看河灯，阿灯跑过来拉住你的衣角，把兔子灯举到你面前。',
  nextStep:'若没人管，灯会散场，阿灯提着兔子灯蹲在石阶上哭，药铺陈郎中关了门，她娘今夜只能硬熬。',
  time:'灯会散场前', spot:'ferry',
  evidence:['兔子灯纸面糊得仔细，灯脚还沾着新竹屑','阿灯围裙兜里揣着几张皱巴巴的铜钱，离药钱还差一截'],
  refuse:'灯会散场，阿灯提着兔子灯蹲在石阶上哭，陈郎中关了药铺门，她娘夜里咳了一整宿。',
  roles:[{id:'adeng', name:'阿灯', role:'卖灯小姑娘'}, {id:'chenlangzhong', name:'陈郎中', role:'渡口药铺郎中'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界渡口的灯会用的是引路纸灯，兔子灯里点着灵火；你若买下，阿灯会告诉你灯会管事克扣了半条街的摊位钱。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，陈郎中会认出你，主动说药钱可以缓到明天；阿灯也肯把剩下的纸灯交给你帮着卖。' }
  ],
  choices:[
    { label:'把兔子灯买下，再把灯钱补足给她', hint:'买灯添钱', approach:'trade', outcome:'阿灯把灯递给你，笑得眼睛弯弯。你提着兔子灯走在人群里，觉得这灯比什么法宝都亮。', fx:{stones:-8,good:6}, costs:['灵石 -8'], butterfly:'bf_rain_kindness', flags:{helped_lamp_girl:true} },
    { label:'替她扯开嗓子吆喝，把剩下的灯全卖掉', hint:'吆喝卖灯', approach:'favor', outcome:'你编了个灯里藏着好运的故事，不到半个时辰，灯全卖光了。阿灯攥着铜钱直朝你鞠躬。', fx:{good:7,insight:1}, costs:['喊哑嗓子'] },
    { label:'摆摆手走开，继续看河灯', hint:'不买灯', approach:'exit', outcome:'你摆摆手走开，阿灯举着兔子灯站在原地。灯会散场时，那盏灯还亮在渡口石阶上。', fx:{}, costs:[], months:0 },
    { label:'问清她娘的病，写条子让她去找陈郎中', hint:'写条求医', approach:'favor', outcome:'陈郎中看了纸条，只收了半价药钱，还把剩下的药渣包好让她带回去。阿灯把兔子灯挂在你手腕上，说这盏送你。', fx:{good:6,insight:2}, costs:['欠陈郎中一个人情'], flags:{helped_lamp_girl:true}, hidden:true }
  ]
},
{
  id:'ev_g30', title:'紫瘴人影', style:'悬疑', tier:'normal', cat:'秘境', age:[144,999999],
  kind:'clue', tags:['秘境','雨林','毒瘴'],
  text:'雨林深处起了淡紫色毒瘴，你远远看见瘴气里站着一个人影，正朝你招手。\n\n可你记得进林前听老猎户岩叔说过，这片林子从没有人住。\n\n毒瘴正慢慢往林外飘，岩叔在身后喊你停步，把一块蒙口布巾扔了过来。',
  speaker:'岩叔', say:'别过去！那林子里没人住，招手的不一定是人。',
  who:'林子边的老猎户岩叔想弄清香瘴里招手的东西是什么，又不敢进瘴；瘴里的旧衣原主想引后来者找到药瓶。',
  whyNow:'毒瘴正往林子外飘，半个时辰后就会漫过猎户棚，林外的路也会被封死。',
  whyYou:'你进林采路，远远看见瘴气里有人影招手，岩叔在身后喊你停步，把蒙口布巾扔给你。',
  nextStep:'若没人管，毒瘴漫过猎户棚，岩叔只能带着人退到山外，瘴里的人影和挂在树上的旧衣再没人看清。',
  time:'午后，毒瘴外扩时', spot:'wild',
  evidence:['淡紫色毒瘴里站着一个人影，正朝林外招手','进林前猎户说过，这片林子从没有人住'],
  refuse:'毒瘴漫过猎户棚，岩叔带着人退到山外，瘴里的人影散了，树上只留下一件被瘴气蚀烂的旧衣。',
  roles:[{id:'yanshu', name:'岩叔', role:'老猎户'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'妖族'}, body:'万妖古界的雨林毒瘴是妖植吐息，瘴里的人影其实是诱饵；你若蒙口进去，会看见旧衣下压着一小瓶解毒露。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，岩叔会告诉你林子北面有条兽道可绕到瘴气上游，还会把火折子分你一半。' }
  ],
  choices:[
    { label:'以布巾蒙口，屏息进瘴看个明白', hint:'蒙口探瘴', approach:'evidence', outcome:'你屏息走进毒瘴，发现那人影只是一件挂在树上的旧衣，衣兜里塞着一只小药瓶。', fx:{insight:2,hp:-1}, costs:['气血 -1','喉咙发痒'] },
    { label:'在毒瘴外生火，用浓烟把瘴气逼退', hint:'生烟驱瘴', approach:'craft', outcome:'你捡湿柴生烟，浓烟把毒瘴逼退了一截。瘴气散开处露出一条被人踩过的小径。', fx:{insight:2,good:3}, costs:['呛得直咳嗽'], flags:{found_forest_path:true} },
    { label:'绕开毒瘴，走林外大路', hint:'不沾毒瘴', approach:'exit', outcome:'你绕了半里路，再回头看时，那人影已经不见了，原地只剩一截枯木。', fx:{}, costs:[], months:0 },
    { label:'朝人影喊一声，看它怎么回应', hint:'喊声试影', approach:'evidence', outcome:'人影不答，反而慢慢朝你走来。你后退两步，它便停在毒瘴边缘，抬起的手指指向林外，像在给你指一条生路。', fx:{insight:3}, costs:['心跳如鼓'], hidden:true }
  ]
},
{
  id:'ev_g31', title:'游方义诊', style:'温情', tier:'normal', cat:'人间', age:[120,999999],
  kind:'encounter', tags:['人间','义诊','游方郎中'],
  text:'镇上来了位游方郎中沈郎中，摆摊义诊三天，分文不取。\n\n第四天他收拾药箱要走，药摊前却还排着十几个人，其中几个是隔壁村赶了半夜路来的。\n\n老何抱着发烧的孩子排在最后，孩子的脸烧得通红。',
  speaker:'沈郎中', say:'我只有一双手，实在看不过来了。',
  who:'游方郎中沈郎中被困在义诊摊前走不了，又急着赶去下个镇；隔壁村的老何带着发烧的孩子赶了半夜路，怕轮不上。',
  whyNow:'沈郎中第四天收拾药箱要走，药摊前还排着十几个人，隔壁村赶夜路来的几家再等就撑不住。',
  whyYou:'你路过镇上，见队伍里有人摇摇欲坠，沈郎中抬头看见你，问你愿不愿意搭把手。',
  nextStep:'若没人帮，沈郎中只能收摊赶路，排队的人白等三天，隔壁村发烧的孩子会拖成大病。',
  time:'第四日午后，收摊前', spot:'city',
  evidence:['药摊前排队的人从街口排到树下，几个孩子脸烧得通红','沈郎中的药箱搭扣已经扣了一半，又被他自己打开'],
  refuse:'沈郎中收摊赶路，排队的人散在街口，隔壁村的孩子拖成大病，后来再没人见他来这个镇义诊。',
  roles:[{id:'shenlangzhong', name:'沈郎中', role:'游方郎中'}, {id:'laohe', name:'老何', role:'隔壁村病人家属'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的义诊受戒律约束，沈郎中不能收钱也不能拒诊；你若替他登记分诊，他会按佛前规矩把药方一一记清。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，沈郎中会把药摊的账本交给你，老何也肯帮着照看排队的病人，镇上药铺还愿意借出半间檐廊。' }
  ],
  choices:[
    { label:'替他给排队的人登记分诊，先看急症', hint:'登记分诊', approach:'craft', outcome:'你按病情轻重排了号，先看急症再看慢病。一天下来，十几个人都看上了，老何的孩子也退了热。', fx:{insight:2,good:6}, costs:['写废半刀纸'] },
    { label:'跟着沈郎中走一段，替他背药箱认草药', hint:'背箱随行', approach:'favor', outcome:'你跟着沈郎中走了三个镇子，替他背药箱、认草药。临别时他把一本手抄药方塞给了你，说往后遇上急病，别只会站着看。', fx:{good:8,insight:3}, costs:['走了三个镇子'], butterfly:'bf_old_debt' },
    { label:'帮不上忙，挤出人群离开', hint:'不沾义诊', approach:'exit', outcome:'你挤出人群，身后沈郎中还在低头把脉。第二天药摊空了，街上有人说他连夜赶去了下个镇。', fx:{}, costs:[], months:0 },
    { label:'自掏腰包替郎中包下客栈，再借辆牛车', hint:'包店借车', approach:'favor', outcome:'你替沈郎中包了镇上客栈，又去邻村借了辆牛车。沈郎中看了看你，笑着把药箱重新打开，多留了一天。', fx:{stones:-12,good:8,insight:1}, costs:['灵石 -12'], hidden:true }
  ]
},
{
  id:'ev_g32', title:'塔顶遗匣', style:'悲壮', tier:'normal', cat:'秘境', age:[120,999999],
  kind:'clue', tags:['秘境','古塔','遗书'],
  text:'荒废古塔的第七层供着一只落满灰尘的木匣，匣里是一封没有寄出的遗书。\n\n写信的人说自己守了这座塔三十年，终究没等到要等的人，只在落款处留下「守塔人」三字。\n\n塔顶昨夜塌了一角，风从破口灌进来，木匣在供桌上轻轻晃。',
  speaker:'信上字迹', say:'若有人见字，替我送到青石渡，不必等我。',
  who:'守塔人留下遗书想托后来者把话带到青石渡；山下邮驿老卒老宋怕这封旧信牵出三十年前的旧账。',
  whyNow:'古塔年久失修，今夜大风过后塔顶又塌了一角，木匣若再没人取，明日就会被瓦砾埋住。',
  whyYou:'你避风爬上古塔第七层，木匣就在供桌上，匣盖被风掀开一角，露出泛黄信纸。',
  nextStep:'若没人管，塔顶再塌，木匣埋进瓦砾，遗书里的旧地名和收信人再没人知道，守塔人的话永远送不到。',
  time:'大风夜，塔顶塌角后', spot:'temple',
  evidence:['木匣上落满灰，匣口却有新撬过的痕迹','信纸折痕深旧，落款处只写「守塔人」三字'],
  refuse:'塔顶在夜里塌下半边，木匣埋进瓦砾，老宋来看了一眼，叹口气把碎瓦往旁边挪了挪。',
  roles:[{id:'laosong', name:'老宋', role:'山下邮驿老卒'}],
  requires:[], excludes:[], cooldown:20,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的古塔是旧邮驿，遗书里提到的地名其实是渡口旧名；你若把信送到，收信人会在渡簿上留一笔回音。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老宋会告诉你青石渡三十年前确实住着一户姓沈的人家，塔里夹层还有一本守塔人的手札。' }
  ],
  choices:[
    { label:'把遗书收好，按信上的旧地名去找收信人', hint:'送信寻人', approach:'favor', outcome:'你按信上的旧地名一路打听，找到一个已经白发苍苍的老人。老人接过信，手抖得几乎拿不住。', fx:{good:7,insight:2}, costs:['跑了三天路'], butterfly:'bf_written_letter' },
    { label:'在塔下替守塔人立一块小碑，许下守塔的诺', hint:'立碑许诺', approach:'craft', outcome:'你刻了块无字小碑立在塔下，许下替他守塔的诺，可当夜你还是下了山。风把碑前的野花吹走了，那诺言从此悬在半空。', fx:{good:2,heart:-1}, costs:['诺言没守住'], butterfly:'bf_broken_promise' },
    { label:'把木匣擦净放回，在塔里点一盏灯', hint:'不取旧匣', approach:'exit', outcome:'你把木匣擦净放回原处，又在塔里点了一盏灯。风吹进来，灯焰晃了晃，像有人轻轻应了一声。', fx:{}, costs:[], months:0 },
    { label:'在塔顶夹层搜一搜，看有没有别的旧物', hint:'搜塔查札', approach:'evidence', outcome:'你在塔顶夹层里找到一本手札，里面记着当年守塔人见过的天象异动，还有一句没写完的托付。', fx:{insight:3}, costs:['吃了满嘴塔灰'], hidden:true }
  ]
},
{
  id:'ev_g33', title:'油布残卷', style:'悬疑', tier:'normal', cat:'机缘', age:[96,999999],
  kind:'clue', tags:['机缘','黑市','残卷'],
  text:'黑市角落有人拿油布裹着半卷旧书叫卖，说是在古墓里摸出来的，开价不低。\n\n你翻开一角，看见纸上画着与你梦中旧阵纹相似的线条，墨迹在灯下微微发亮。\n\n卖家阿鼠把油布又掀开一半，催你快点拿主意，黑市管事老麻在远处朝这边瞟了一眼。',
  speaker:'阿鼠', say:'古墓里摸出来的，识货的才懂，不二价。',
  who:'黑市卖家阿鼠想把这卷来路不明的旧书高价出手；黑市管事老麻怕惹来查黑市的官差。',
  whyNow:'今夜黑市要换地方，阿鼠急着出货，再卖不掉这卷书就要被管事收走抵摊位钱。',
  whyYou:'你路过摊前翻开一角，纸上的线条与你梦里见过的旧阵纹相似，阿鼠立刻把油布掀开一半。',
  nextStep:'若没人买，阿鼠会把残卷当废纸抵给管事，残卷被拆去包货，纸上的阵纹再也拼不齐。',
  time:'入夜，黑市换场前', spot:'market',
  evidence:['油布里的残卷纸页发脆，边缘沾着墓土','纸上线条在灯下微微发亮，像阵图的一角'],
  refuse:'阿鼠把残卷抵给管事包了货，阵纹被撕成几片，后来黑市换了地方，再没人见过那半卷书。',
  roles:[{id:'ashu2', name:'阿鼠', role:'黑市卖家'}, {id:'laoma', name:'老麻', role:'黑市管事'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'星墟黑市的残卷其实是旧观测台的阵图抄本，纸面在扫描灯下会显出隐藏刻度；卖家不懂，只想换几块星髓。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，黑市管事老麻会认出你懂行，肯让你先验货再谈价，阿鼠也不敢乱开价。' }
  ],
  choices:[
    { label:'买下残卷，回去慢慢拼', hint:'买卷收图', approach:'trade', outcome:'残卷入手，纸页间的线条在灯下微微发亮。你越看越觉得这不是寻常功法，倒像一段被撕开的阵图。', fx:{stones:-15,insight:2}, costs:['灵石 -15'], flags:{bought_dark_scroll:true} },
    { label:'挑出残卷里的虫蛀破洞，把价砍掉一半', hint:'挑洞砍价', approach:'evidence', outcome:'你挑出残卷里几处虫蛀的破洞，把价砍掉一半。阿鼠骂骂咧咧，最后还是卖了。', fx:{stones:-7,insight:1}, costs:['灵石 -7'] },
    { label:'把残卷还回去，转身离开黑市', hint:'不买残卷', approach:'exit', outcome:'你把残卷放回油布上，转身离开。阿鼠在身后骂了一句穷鬼，又去招呼别的客人。', fx:{}, costs:[], months:0 },
    { label:'趁卖家不注意，把残卷里的阵纹默记下来', hint:'默记阵纹', approach:'craft', outcome:'你翻了几页，把阵纹走向默记在心，然后把残卷还了回去。阿鼠还以为你没看懂。', fx:{insight:3}, costs:['耗去半宿记性'], flags:{memorized_scroll:true}, hidden:true }
  ]
},
{
  id:'ev_g34', title:'供果狸窝', style:'幽默', tier:'minor', cat:'人间', age:[48,999999],
  kind:'encounter', tags:['人间','山神庙','果子狸'],
  text:'山脚有座山神庙，香火冷清，供桌上却摆着新鲜的野果。\n\n守庙老头老葛说山神嘴刁，只吃供果不吃香火，每年还得换不同口味。\n\n你凑近一看，每颗野果都被啃去半边，庙梁上还沾着几根灰褐色兽毛。',
  speaker:'老葛', say:'山神嘴刁，只吃供果不吃香火，今年爱吃甜的。',
  who:'守庙老头老葛想留住山神显灵的体面，好让香客多来；一只肥果子狸半夜偷吃供果。',
  whyNow:'明日是山神诞，镇上人要来上香，供桌若再被偷空，老葛的谎就圆不住了。',
  whyYou:'你路过山神庙避雨，老葛正对着一盘被啃过的野果发愁，见你进来便拉着你评理。',
  nextStep:'若没人管，老葛会连夜去镇上赊一篮新果，明日供桌照样被偷空，香客们看了笑话，再没人来上香。',
  time:'山神诞前一夜', spot:'temple',
  evidence:['供桌上的野果每颗都被啃去半边，牙印细碎','庙梁上沾着几根灰褐色兽毛'],
  refuse:'老葛赊来新果，第二日供桌又被啃空，香客们笑着散了，庙里香火比从前更冷清。',
  roles:[{id:'laoge', name:'老葛', role:'守庙老头'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'妖族'}, body:'万妖古界的山神庙供的其实是小妖，偷果的果子狸是山神的报信兽；你若捉住它又放走，老葛会得一句真话。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，老葛会把庙后柴房让给你守夜，还肯把攒下的半包糖炒栗子拿出来当诱饵。' }
  ],
  choices:[
    { label:'买一包糖炒栗子供上，躲在后殿守夜', hint:'供栗守夜', approach:'craft', outcome:'第二天供桌上的栗子真少了一半。老葛一本正经地说：看吧，山神爱吃甜的。你憋着笑没拆穿。', fx:{insight:1,good:3}, costs:['半宿没睡'] },
    { label:'帮老葛把庙宇打扫干净', hint:'扫庙净桌', approach:'favor', outcome:'你把庙里庙外扫得干干净净，供桌也擦得发亮。老葛高兴，硬塞给你两个野果，说山神准会夸你勤快。', fx:{good:4}, costs:['沾了一身灰'] },
    { label:'上完香就走，不管供果的事', hint:'不掺和', approach:'exit', outcome:'你上完香出了庙门，身后老葛还在对着供桌叹气。夜里供桌又被啃了个精光。', fx:{}, costs:[], months:0 },
    { label:'跟着果子狸摸到它的窝', hint:'跟狸寻窝', approach:'evidence', outcome:'你跟着肥果子狸摸到庙后石洞，窝里除了野果，还有一枚不知从哪个香客身上掉下来的旧玉佩。老葛拍腿大笑：怪不得山神挑口味，原来养了只馋狸。', fx:{insight:3,stones:6}, costs:['蹲了半夜'], flags:{met_shrine_raccoon:true, raccoon_treasure:true}, hidden:true }
  ]
},
{
  id:'ev_g35', title:'戈壁水囊', style:'温情', tier:'normal', cat:'商路', age:[120,999999],
  kind:'encounter', tags:['商路','戈壁','商队'],
  text:'商队在戈壁扎营，领队老周把水囊分给众人，自己只留了半囊。\n\n他说跑商三十年，见过沙暴吞人，也见过一夜暴富，可最记挂的还是家里那盏灯。\n\n年轻伙计小贺第一次跑商，抱着水囊不敢多喝，眼睛一直往沙梁那边瞟。',
  speaker:'老周', say:'跑商三十年，最记挂的还是家里那盏灯。',
  who:'商队领队老周想把这趟货平安带出戈壁，又挂念家里；年轻伙计小贺第一次跑商，心里发慌。',
  whyNow:'商队明早要过流沙区，水囊只够两天，夜里沙梁上已有人影晃动，老周把水分完，自己只留半囊。',
  whyYou:'你借商队的火堆歇脚，老周递给你半囊水，小贺也凑过来问你戈壁夜路怎么走。',
  nextStep:'若没人守夜，沙匪会半夜摸走货箱和水囊，商队困在戈壁，老周这趟货赔个精光。',
  time:'戈壁扎营后到半夜', spot:'road',
  evidence:['水囊只剩三只，老周那只只装了半囊','沙梁远处有火光一闪一闪，像有人跟着'],
  refuse:'半夜沙匪摸走两箱货和一只水囊，商队天亮才发现，老周蹲在沙地上抽了半宿旱烟。',
  roles:[{id:'laozhou', name:'老周', role:'商队领队'}, {id:'xiaohe', name:'小贺', role:'年轻伙计'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'科技'}, body:'星墟商队的骆驼换成了沙行车，水囊是循环水罐；老周仍习惯留半罐，说跑商的人不能把命全交给机器。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老周会告诉你流沙区的方位与夜间风向，小贺也肯把守夜的班分你一半。' }
  ],
  choices:[
    { label:'把自己的水分老周一半', hint:'分水与周', approach:'favor', outcome:'老周推辞不过，接过去喝了一小口。夜里他坐到你旁边，讲起自己第一次跑商时差点渴死在戈壁的事。', fx:{good:4,heart:1}, costs:['自己少喝半囊'] },
    { label:'替他检查车轴货绳，再帮着守下半夜的岗', hint:'检车守夜', approach:'craft', outcome:'你检完车轴又守到天亮，远远看见沙梁上有人影晃动，喊醒商队赶走了想摸货的沙匪。老周非要分你一份货钱。', fx:{insight:2,good:6,stones:8}, costs:['一夜没睡','满手油泥'], butterfly:'bf_merchant_road' },
    { label:'把水囊还回去，自己先睡下', hint:'不掺和', approach:'exit', outcome:'你合上眼，半夜被沙梁上的动静惊醒。天亮时商队少了两箱货，老周蹲在沙地上直叹气。', fx:{}, costs:[], months:0 },
    { label:'问老周戈壁上哪条路最险', hint:'问路记险', approach:'evidence', outcome:'老周说往西三十里有片流沙，白天看着像平地，夜里却会吞车。你默默记下方位，小贺也把水囊递给你看。', fx:{insight:3}, costs:['记了半宿路'], hidden:true }
  ]
},
{
  id:'ev_g36', title:'百丈紫芝', style:'悲壮', tier:'normal', cat:'机缘', age:[120,999999],
  kind:'conflict', tags:['机缘','崖壁','灵芝'],
  text:'百丈崖壁半腰长着一株紫纹灵芝，崖下已经围了几个采药人，谁也不敢先上。\n\n一个瘦小后生咬着牙往崖上爬，爬到一半脚下一滑，碎石顺着崖壁滚下来。\n\n老采药人老柴在崖下急得直跺脚，灵芝边沿已经开始发亮，像在吸正午的日头。',
  speaker:'老柴', say:'别逞强！那石头是活的，踩不得！',
  who:'采药后生阿峰想采到崖腰紫纹灵芝给病重的娘换药钱；老采药人老柴想拦他，又怕灵芝被旁人抢走。',
  whyNow:'崖腰的紫纹灵芝只有今日正午前药性最足，午后就会枯边；阿峰爬到一半，脚下活石已经松动。',
  whyYou:'你路过崖下，阿峰脚下一滑，老柴一把没拉住，正看见你腰间挂着绳子。',
  nextStep:'若没人管，阿峰从崖腰滑下来摔断腿，灵芝被旁人趁乱采走，老柴也赔不起阿峰的药钱。',
  time:'正午前，灵芝药性最足时', spot:'wild',
  evidence:['崖腰紫纹灵芝边沿已经开始发亮，像在吸日头','阿峰脚下那块石头有一半悬空，缝里直掉碎土'],
  refuse:'阿峰从崖腰滑下来摔断腿，灵芝被旁人趁乱采走，老柴背着他下山时，阿峰手里还攥着半截草绳。',
  roles:[{id:'afeng', name:'阿峰', role:'采药后生'}, {id:'laochai', name:'老柴', role:'老采药人'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的紫纹灵芝有灵纹护体，凡手难摘；你若用灵力稳住崖壁，灵芝的药性还能多留半日。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老柴会告诉你崖壁左侧有一道旧绳痕可落脚，阿峰也会听见你的喊声，肯停下等你。' }
  ],
  choices:[
    { label:'甩出绳索，套住阿峰的手腕', hint:'甩绳救人', approach:'strength', outcome:'你眼疾手快甩出腰间绳索，绳头堪堪缠住阿峰手腕。他吊在半空吓得脸色发白，被你一点点拉了上来。', fx:{good:7,hp:-1}, costs:['手臂拉伤'], flags:{saved_climber:true} },
    { label:'劝阿峰别拿命换一株药，先退下来', hint:'劝退给药', approach:'favor', outcome:'阿峰从崖上退下来，蹲在地上喘了半天。他说家里实在缺钱，你叹了口气，把身上的碎灵石分了他一半，又答应替他向老柴借药。', fx:{good:8,stones:-6}, costs:['灵石 -6'], butterfly:'bf_saved_child' },
    { label:'往后退两步，不接这桩险事', hint:'不涉险崖', approach:'exit', outcome:'你往后退了两步，崖下传来一声惊呼。阿峰滑到半腰抓住藤蔓，灵芝却掉进了崖缝。', fx:{}, costs:[], months:0 },
    { label:'大声提醒他左脚有块活石', hint:'喊话指石', approach:'evidence', outcome:'阿峰听了你的话，左脚往旁边挪了半尺，果然踩到实石。他回头朝你感激地看了一眼。', fx:{insight:3,good:2}, costs:['喊哑嗓子'], hidden:true }
  ]
},
{
  id:'ev_g37', title:'荒宅灯油', style:'悬疑', tier:'normal', cat:'人间', age:[72,999999],
  kind:'clue', tags:['人间','荒宅','借宿'],
  text:'荒路尽头有座大宅，门虚掩着，院里却干干净净，像有人常住。\n\n你敲门无人应，推门进去，堂上点着一盏刚添过油的灯，灯芯还是新的。\n\n廊下传来缓慢的脚步声，一个瞎眼老仆拄着竹杖摸出来，以为你是来看宅的买主。',
  speaker:'福伯', say:'主人早死了三十年，这灯是我每天来点的。',
  who:'瞎眼老仆福伯想每天替死去的主人点一盏灯，又怕外人知道宅里早没了主人；过路商人想低价买下这座无主宅院。',
  whyNow:'今夜有牙人带买主来看宅子，福伯若拦不住，宅里的旧物和井沿的秘密都会被翻出来。',
  whyYou:'你推门进去时，堂上灯刚添过油，福伯从廊下摸出来，以为你是来看宅的买主。',
  nextStep:'若没人管，牙人明早带人清宅，福伯被赶出去，堂上的灯灭了，井沿刻字也会被新主人铲平。',
  time:'入夜，牙人看宅前', spot:'home',
  evidence:['堂上灯盏刚添过油，灯芯还是新的','院里扫得干干净净，台阶却没有新脚印'],
  refuse:'牙人带人清宅，福伯被赶出门，堂上的灯灭了，井沿的字被新主人铲平。',
  roles:[{id:'fubo', name:'福伯', role:'瞎眼老仆'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的荒宅里，堂上那盏灯是引魂灯，福伯点的不是油，是旧约；你若问起井沿，他会先问你怕不怕夜里有人回来。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，福伯会请你进书房避雨，还肯把宅主留下的半本日记拿给你看。' }
  ],
  choices:[
    { label:'帮福伯扫院子，答应替他瞒住井沿的字', hint:'扫院守秘', approach:'favor', outcome:'你扫到井边，看见井沿刻着一行小字：灯在人在。福伯站在廊下朝你点头，说主人早死了三十年，这灯是他每天来点的，求你别说出去。', fx:{good:4,heart:1,insight:1}, costs:['扫了半宿院子'], butterfly:'bf_secret_kept', flags:{met_blind_servant:true} },
    { label:'四处看看宅子里有什么旧物', hint:'查宅翻旧', approach:'evidence', outcome:'你在书房找到半本日记，记着宅子主人当年曾见过一道白袍人影从井中升起。', fx:{insight:2}, costs:['翻了满手灰'] },
    { label:'退出宅门，另寻别处过夜', hint:'不扰荒宅', approach:'exit', outcome:'你退出宅门，把门虚掩回原样。走出一段路回头，堂上的灯还亮在窗纸上。', fx:{}, costs:[], months:0 },
    { label:'留一张字条借宿，自己在厢房歇下', hint:'留条借宿', approach:'craft', outcome:'第二天醒来，堂上灯还亮着，桌上多了一碗热粥。福伯不知何时来过，又悄无声息走了。', fx:{good:2,heart:1}, costs:['欠一碗粥'], hidden:true }
  ]
},
{
  id:'ev_g38', title:'铁索断板', style:'热血', tier:'normal', cat:'江湖', age:[144,999999],
  kind:'conflict', tags:['江湖','铁索桥','山匪'],
  text:'寒江上只有一座铁索桥，桥板年久失修，中间缺了三块。\n\n对岸一队被山匪追赶的百姓正朝桥边跑来，匪首在后面叫嚣要砍断铁索。\n\n你正走在桥中段，挑担汉子老韩把怀里的孩子往你这边一递，喊你搭把手。',
  speaker:'孟三', say:'砍断铁索，看他们往哪跑！',
  who:'山匪匪首孟三想截住对岸百姓抢财物；挑担汉子老韩带着一家老小逃命，只想过了铁索桥。',
  whyNow:'百姓已经跑到桥头，匪首的人正举刀要砍铁索，桥板还缺着三块，再慢一步就断了路。',
  whyYou:'你正走在铁索桥中段，百姓朝你这边跑来，老韩把怀里孩子往你这边一递，喊你搭把手。',
  nextStep:'若没人管，铁索被砍断，百姓困在桥头被山匪截住，财物被抢，老韩一家也保不住。',
  time:'傍晚，追兵逼近桥头时', spot:'wild',
  evidence:['桥板中间缺了三块，铁索上的锈屑直往下掉','对岸百姓身后扬起一片尘土，匪首的刀已经举起来'],
  refuse:'铁索被砍断，百姓困在桥头被山匪截住，财物被抢，老韩抱着孩子蹲在江边，眼睁睁看着桥板落水。',
  roles:[{id:'mengsan', name:'孟三', role:'山匪匪首'}, {id:'laohan', name:'老韩', role:'逃命挑夫'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'武道'}, body:'武道天阶的寒江铁索桥是旧镖路，山匪也懂规矩；你若守在桥头亮出架势，匪首会先掂量你的斤两。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，你能看清桥头还有几块松动的厚木板可拆，老韩也会招呼青壮帮你拦人。' }
  ],
  choices:[
    { label:'拆下桥头厚木板，先补上缺口', hint:'拆板补桥', approach:'craft', outcome:'你把桥头几块厚木板拆下来补在缺口处，又用铁索缠紧。百姓一个接一个跑过了桥。', fx:{insight:2,good:6}, costs:['手被铁索磨破'] },
    { label:'守在桥头，挡住追来的山匪', hint:'守桥挡匪', approach:'strength', outcome:'你守在桥头，一连打退七八个山匪。匪首见讨不到便宜，骂骂咧咧带人撤了。', fx:{atk:3,hp:-3,good:4}, costs:['气血 -3','挨了几刀'], flags:{held_bridge:true} },
    { label:'快步过桥，离开寒江边', hint:'不涉江桥', approach:'exit', outcome:'你快步过了桥，身后传来铁索断裂的巨响。对岸的哭喊声被江风卷走了。', fx:{}, costs:[], months:0 },
    { label:'踏索过桥，把匪首的刀夺下来', hint:'踏索夺刀', approach:'strength', outcome:'你踏索而过，三招夺下匪首的刀，又把他扔回桥头。山匪们见头领被擒，一哄而散。', fx:{atk:4,insight:1,good:5}, costs:['踩空一次，膝盖撞青'], flags:{bridge_hero:true}, hidden:true }
  ]
},
{
  id:'ev_g39', title:'墙缝旧方', style:'温情', tier:'normal', cat:'人间', age:[72,999999],
  kind:'clue', tags:['人间','药庐','旧方'],
  text:'药庐后墙塌了一角，露出夹在墙里的一只小陶罐，罐口封着蜡。\n\n罐里塞着一卷油纸包着的旧方，落款处没有名字，只画了一朵小小的火焰。\n\n药庐掌柜阿桂蹲在墙边发愁，工头催着明早重砌后墙，墙里的东西今晚就得清走。',
  speaker:'阿桂', say:'墙里怎么还藏着东西？这方子连个落款都没有。',
  who:'药庐掌柜阿桂想弄清旧方能不能用，又怕吃出毛病砸了药庐招牌；镇上老郎中孙先生想找回师门失传的野路子方。',
  whyNow:'药庐后墙明日就要重砌，陶罐已经露出来，工头催着把墙里的杂物清走。',
  whyYou:'你路过药庐帮阿桂搬砖，陶罐从墙缝里滚出来，油纸包着的旧方正好落你脚边。',
  nextStep:'若没人管，旧方被当废纸扔进灰堆，明早砌墙时压进砖里，孙先生找了半辈子的方子再没下落。',
  time:'傍晚，重砌后墙前', spot:'clinic',
  evidence:['油纸包着的旧方落款没名字，只画了一朵小火焰','陶罐口封着蜡，蜡上印着半个模糊的药杵纹'],
  refuse:'旧方被工头当废纸扔进灰堆，阿桂重砌了后墙，孙先生后来听说这事，在药庐门口站了半天。',
  roles:[{id:'agui', name:'阿桂', role:'药庐掌柜'}, {id:'sunxiansheng', name:'孙先生', role:'镇上老郎中'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的药庐旧方常带野路子丹火，方上小火焰其实是丹火印记；你若试配，药性比寻常方子猛三分。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，孙先生会告诉你这火焰记号像他师门失传的野路子，阿桂也肯把药庐后灶借你煎药。' }
  ],
  choices:[
    { label:'把旧方抄一份留在药庐，在墙砖刻明来历', hint:'抄方刻墙', approach:'favor', outcome:'你在墙砖上刻了几行小字，写明旧方发现之处，又把抄本留给阿桂。阿桂说日后重砌墙也留着这块砖，孙先生听说后托人送来一包药草谢你。', fx:{good:5,insight:2}, costs:['刻字磨破指尖'], butterfly:'bf_old_debt' },
    { label:'照着旧方配一副药，自己先尝', hint:'照方试药', approach:'craft', outcome:'你抓了药自己先尝，味道虽苦，喝下后却觉得胸中积郁散了不少。这方子对心口旧伤很有效。', fx:{insight:2,hp:2}, costs:['苦得舌头发麻'] },
    { label:'把旧方放回陶罐，交给工头处置', hint:'不碰旧方', approach:'exit', outcome:'你把旧方放回陶罐，工头随手扔进灰堆。药庐后墙当天砌好，墙上什么痕迹也没留。', fx:{}, costs:[], months:0 },
    { label:'把旧方拿给镇上郎中孙先生辨认', hint:'拿方认师', approach:'evidence', outcome:'孙先生看了半天，说这方子的配伍不像正统丹道，倒像一位走野路子的高人留下的，还肯出钱买下抄本。', fx:{insight:3,stones:8}, costs:['欠孙先生一个人情'], hidden:true }
  ]
},
{
  id:'ev_g40', title:'河面灯市', style:'悬疑', tier:'normal', cat:'市井', age:[120,999999],
  kind:'clue', tags:['市井','鬼市','河灯'],
  text:'子时三刻，河面忽然浮起一排灯笼，灯下人影绰绰，叫卖声细细碎碎。\n\n有卖旧兵器的，有卖不知名骨头的，还有一个摊子只摆着一只空碗，碗底刻着一圈极细的旧纹。\n\n戴面具的瘦摊主站在碗后，朝你招了招手。',
  speaker:'面具瘦子', say:'这碗叫盛愿碗，放进去什么，它就替你记住什么。',
  who:'面具摊主阿愿想收一个真心愿放进空碗；旧兵器摊主老铁想脱手一柄来路不明的旧短刀。',
  whyNow:'子时一过河雾就散，灯市会沉回水里，空碗摊和旧兵器摊都要收摊，过了今夜再找不到。',
  whyYou:'你夜里路过河渡，河面忽然浮起灯笼，你正好站在空碗摊前，面具摊主先朝你招了招手。',
  nextStep:'若没人管，河雾散尽，灯市沉回水底，空碗里的愿和旧兵器摊的旧刀都跟着沉下去。',
  time:'子时三刻，河雾将散', spot:'ferry',
  evidence:['一排灯笼浮在河面，灯下人影脚不沾水','空碗摊的碗底刻着一圈极细的旧纹'],
  refuse:'河雾散尽，灯市沉回水底，你站在渡口石阶上，手里只剩一盏不知从哪捡来的湿纸灯。',
  roles:[{id:'ayuan', name:'阿愿', role:'空碗摊主'}, {id:'laotie', name:'老铁', role:'旧兵器摊主'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉河面的灯市做的是活人生意，空碗盛的是愿，旧兵器摊卖的是死人陪葬；你若往空碗放铜钱，碗底会浮出水痕。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，面具摊主阿愿会揭下面具一角，让你看清他下巴上的旧疤，还肯把空碗的来历说给你听。' }
  ],
  choices:[
    { label:'去空碗摊前问问这只碗的来历', hint:'问碗来历', approach:'evidence', outcome:'摊主是个戴面具的瘦子，说这碗叫盛愿碗，放进去什么，它就替你记住什么。', fx:{insight:2}, costs:['被面具盯得发毛'], flags:{met_wish_bowl:true} },
    { label:'在旧兵器摊淘一件趁手的', hint:'淘旧兵器', approach:'trade', outcome:'你挑了一柄旧短刀，刀鞘磨得发亮，刀身却一点锈也没有。摊主收了钱便隐进雾里，你眼角还瞥见隔壁摊摆着半本阵图残卷，只肯换物不肯收灵石。', fx:{atk:2,stones:-8}, costs:['灵石 -8'], flags:{saw_array_stall:true} },
    { label:'沿着石阶退回岸上，不逛灯市', hint:'不逛鬼市', approach:'exit', outcome:'你退回岸上，河面的灯笼慢慢漂远。天亮后再看，河面干干净净，像什么都没出现过。', fx:{}, costs:[], months:0 },
    { label:'往空碗里放一枚铜钱', hint:'投钱试碗', approach:'craft', outcome:'铜钱落进碗里没有声音，碗底却慢慢浮出一行水痕：你忘了的，我都替你记着。', fx:{insight:3}, costs:['铜钱一枚'], flags:{fed_wish_bowl:true}, hidden:true }
  ]
},
{
  id:'ev_g41', title:'沙埋锈戟', style:'悲壮', tier:'normal', cat:'因果回响', age:[144,999999],
  kind:'clue', tags:['因果回响','古战场','白骨'],
  text:'风沙吹开一片旧战场，露出半截锈戟与几根白骨。\n\n远处牧人老巴图赶着羊群绕道走，说这里夜里常能听见金铁交鸣，羊都不肯往那边去。\n\n同路的货郎阿吉盯着那半截锈戟，眼睛已经挪不开。',
  speaker:'老巴图', say:'夜里常能听见金铁交鸣，羊都不肯往那边走。',
  who:'牧人老巴图想把露出的白骨埋好，免得夜里不安生；货郎阿吉想捡锈戟去镇上换铁钱。',
  whyNow:'风沙把旧战场吹开，白骨和锈戟露在外头，今夜风一停，下一场沙就会把它们重新埋死。',
  whyYou:'你跟着牧群绕路，正好看见沙里露出的锈戟，老巴图勒住羊，问你是不是也听见了风声里的铁响。',
  nextStep:'若没人管，货郎阿吉会拔走锈戟换钱，白骨被风沙重新埋死，夜里金铁声更响，牧人再不敢走这条道。',
  time:'黄昏风停前', spot:'battlefield',
  evidence:['沙里露出半截锈戟，戟杆上刻着模糊军号','牧人赶着羊群绕道走，说这里夜里常能听见金铁交鸣'],
  refuse:'货郎阿吉拔走锈戟换了几枚铜钱，白骨被风沙重新埋死，夜里金铁声更响，牧人再不敢走这条道。',
  roles:[{id:'labatu', name:'老巴图', role:'牧羊人'}, {id:'aji2', name:'阿吉', role:'同路货郎'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'洪荒'}, body:'洪荒凶界的古战场埋着旧巫兵，锈戟上的军号其实是镇魂咒；你若收拢白骨，风里会传来一声极轻的谢。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老巴图会告诉你三十年前这里打过一场没记入官册的仗，货郎阿吉也肯帮你把白骨搬到背风处。' }
  ],
  choices:[
    { label:'把白骨收拢掩埋，插根木棍作记', hint:'收骨掩埋', approach:'favor', outcome:'你挖了个浅坑把白骨埋好，又插了根木棍作记。风停了一瞬，远处似乎传来一声极轻的谢。', fx:{good:5,heart:1}, costs:['挖得满手沙'] },
    { label:'捡起锈戟看看，擦去锈迹', hint:'拾戟擦锈', approach:'trade', outcome:'锈戟入手沉重，戟杆上刻着一个模糊的军号。你擦去锈迹，发现戟刃竟还透着一点寒光。', fx:{atk:2,insight:1}, costs:['掌心被锈刺破'] },
    { label:'跟着牧群绕道走开', hint:'不拾旧骨', approach:'exit', outcome:'你跟着羊群绕开旧战场。夜里风沙又起，那半截锈戟和白骨被重新埋进了沙里。', fx:{}, costs:[], months:0 },
    { label:'顺着军号查这支部队的旧事', hint:'查号问旧', approach:'evidence', outcome:'你查到这支军队当年是奉命来镇压一座古墓的，结果全军覆没，军报上却只写了「遇匪」。', fx:{insight:3}, costs:['跑了两个镇子'], hidden:true }
  ]
},
{
  id:'ev_g42', title:'酒楼歪诗', style:'幽默', tier:'minor', cat:'人间', age:[96,999999],
  kind:'encounter', tags:['人间','酒楼','斗诗'],
  text:'酒楼里两位秀才斗诗，一个写「黄河之水天上来」，另一个立刻接「我家的酒更开怀」，满堂笑倒。\n\n掌柜钱掌柜一拍柜台，说谁能接一句压住场子，今晚酒钱全免。\n\n跑堂的阿福把免酒钱的木牌往你桌上一放，满堂客人都朝你这边看。',
  speaker:'钱掌柜', say:'谁接一句压住场子，今晚酒钱全免！',
  who:'两位秀才想争个高下，谁也不肯先停；掌柜钱掌柜想借斗诗把酒楼气氛炒热，好卖酒。',
  whyNow:'两位秀才已经斗到第三轮，满堂客人起哄，掌柜把免酒钱的彩头都喊出来了，再没人接场就要冷掉。',
  whyYou:'你坐在靠窗的位子吃菜，跑堂阿福把免酒钱的木牌往你桌上一放，满堂都朝你看。',
  nextStep:'若没人接场，两位秀才越斗越离谱，满堂客人笑完散了，掌柜的彩头也收不回去。',
  time:'晚间酒楼最热闹时', spot:'inn',
  evidence:['两位秀才面前铺着七八张写废的诗笺','掌柜把「酒钱全免」的木牌已经挂到了梁下'],
  refuse:'两位秀才斗到无话可接，满堂哄散，掌柜收不回彩头，把免酒钱的木牌摘下来当了柴烧。',
  roles:[{id:'qianzhanggui2', name:'钱掌柜', role:'酒楼掌柜'}, {id:'afu', name:'阿福', role:'酒楼跑堂'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的酒楼里斗诗常带灵气，好句能让杯中美酒自己起纹；你若认真对一句，满堂修士都会多看你两眼。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，掌柜会亲自来添酒，两位秀才也肯把诗笺递给你看，请你做个评判。' }
  ],
  choices:[
    { label:'随口接一句打油诗，替掌柜把场子圆回来', hint:'接诗圆场', approach:'craft', outcome:'你接了一句「莫笑粗人不会吟，三碗下肚也能文」。满堂哄笑，掌柜真免了你的酒钱。', fx:{good:3,heart:1}, costs:['被秀才瞪了一眼'] },
    { label:'请两位秀才一起喝酒，别斗了', hint:'请酒劝和', approach:'favor', outcome:'两位秀才被你拉着一人一碗酒，喝着喝着竟成了朋友，后来还合开了一间小书院。跑堂阿福也跟着蹭了一顿饱饭，还学了两句诗。', fx:{good:6,stones:-6}, costs:['灵石 -6'], butterfly:'bf_taught_beggar' },
    { label:'埋头吃菜，不接这个茬', hint:'只看不接', approach:'exit', outcome:'你埋头吃菜，听两位秀才越斗越离谱。结账时掌柜笑着说，你这看客倒是沉得住气。', fx:{}, costs:[], months:0 },
    { label:'认真对一句正经诗，压住满堂', hint:'正诗压场', approach:'craft', outcome:'你沉吟片刻，对了一句颇有意境的。满堂静了一静，随后响起稀稀拉拉的掌声，两位秀才同时搁下了笔。', fx:{insight:2,good:4}, costs:['绞尽脑汁'], hidden:true }
  ]
},
{
  id:'ev_g43', title:'山洪断索', style:'热血', tier:'normal', cat:'人间', age:[120,999999],
  kind:'conflict', tags:['人间','山洪','断桥'],
  text:'暴雨引发山洪，石桥被冲断一半，对岸还有十几个没来得及过河的村民。\n\n洪水还在涨，断桥边只剩一根摇摇欲坠的旧索，索股已经断了一股。\n\n村长老秦一把拉住你，把旧索头塞进你手里，对岸的阿兰抱着孩子朝这边喊。',
  speaker:'老秦', say:'洪水还在涨！对岸还有十几口人过不来！',
  who:'村长老秦想在对岸洪水漫上来前把十几个村民接过来；对岸阿兰抱着孩子，只盼有人拉一把。',
  whyNow:'暴雨引发山洪，石桥被冲断一半，对岸还有十几个没来得及过河的村民，洪水还在涨，断桥边只剩一根旧索。',
  whyYou:'你正好赶到断桥边，老秦一把拉住你，把旧索头塞进你手里，阿兰抱着孩子在对岸喊。',
  nextStep:'若没人管，旧索被洪水冲断，对岸村民被逼上高坡，洪水漫过石桥，老秦只能眼睁睁看着。',
  time:'暴雨午后，洪水上涨时', spot:'wild',
  evidence:['断桥边只剩一根旧索，索股已经断了一股','对岸村民挤在桥头，脚下水已经漫过石阶'],
  refuse:'旧索被洪水冲断，对岸村民被逼上高坡，洪水漫过石桥，老秦蹲在岸边喊哑了嗓子。',
  roles:[{id:'laoqin2', name:'老秦', role:'村长'}, {id:'alan', name:'阿兰', role:'对岸村民'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的山洪里裹着上游灵脉碎屑，水势比寻常更急；你若以灵力震开巨石，改道的水会冲进荒地，桥边水位能降下来。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老秦会招呼村里的青壮听你调遣，阿兰也会把怀里的孩子交给旁边人，腾出手来帮忙拉索。' }
  ],
  choices:[
    { label:'系上旧索，一次次蹚水拉人过河', hint:'蹚水拉人', approach:'strength', outcome:'你把旧索系在腰上，一次次蹚着洪水把人拉过来。最后一趟时旧索断了一股，你硬是把最后两个孩子推上了岸。', fx:{good:9,hp:-4}, costs:['气血 -4','旧索勒进腰肉'], flags:{saved_bridge_folk:true} },
    { label:'带人砍树搭临时木桥', hint:'砍树搭桥', approach:'craft', outcome:'你招呼青壮砍来几棵大树，横在断桥缺口上，又用藤条绑紧。村民们踩着木桥一个个过了河。', fx:{insight:2,good:7}, costs:['手心磨出血泡'] },
    { label:'退回高坡，不涉洪水', hint:'不涉山洪', approach:'exit', outcome:'你退回高坡，身后旧索在洪水里绷得笔直。对岸的人被水逼上了山梁，天亮才绕路下来。', fx:{}, costs:[], months:0 },
    { label:'爬上上游崖壁，以灵力震开堵塞河道的巨石', hint:'震石改道', approach:'strength', outcome:'你爬上上游崖壁，以灵力震开堵住河道的巨石。洪水改道冲进荒地，断桥边的水位慢慢降了。', fx:{atk:2,insight:2,good:6}, costs:['灵力耗去大半'], flags:{cleared_flood:true}, hidden:true }
  ]
},
{
  id:'ev_g44', title:'石洞残棋', style:'悬疑', tier:'normal', cat:'秘境', age:[120,999999],
  kind:'clue', tags:['秘境','石棋','星图'],
  text:'山洞深处摆着一副石棋，棋盘落满灰尘，黑白子却摆成半局未竟之棋。\n\n棋旁石壁刻着一行字：后来者，落一子，看一局。\n\n迷路的采药人阿鹤蹲在棋盘边，见你进来便挪了挪位置，让你看那行刻字。',
  speaker:'阿鹤', say:'这棋我看了半宿，越看越觉得不是棋。',
  who:'迷路采药人阿鹤想弄明白石棋为何摆成半局，又不敢乱动；洞中棋局本身在等后来者落子。',
  whyNow:'山洞被雨水泡松，洞顶开始掉碎石，再拖下去棋盘会被落石埋住，半局棋再也看不全。',
  whyYou:'你进洞避雨，阿鹤正蹲在棋盘边，见你进来便挪了挪位置，让你看那行刻字。',
  nextStep:'若没人管，洞顶落石埋住棋盘，那半局棋和洞壁的星图再没人看见，阿鹤也只能空手出洞。',
  time:'雨夜，洞顶落石前', spot:'abyss',
  evidence:['棋盘落满灰尘，黑白子却摆成半局未竟之棋','棋旁石壁刻着一行字：后来者，落一子，看一局'],
  refuse:'洞顶落石埋住棋盘，阿鹤空手出洞，后来再有人路过，只看见一堆碎石堵住洞口。',
  roles:[{id:'ahe2', name:'阿鹤', role:'迷路采药人'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'魔法'}, body:'魔法学院后山的石洞棋局是旧星阵的推演盘，落子会引动洞顶星石发亮；你若落子，洞壁会映出流动的星位。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，阿鹤会把洞壁刻字的拓片给你看，还告诉你洞顶落石的规律，能多撑半个时辰。' }
  ],
  choices:[
    { label:'在棋盘上落下一枚白子', hint:'落子看局', approach:'craft', outcome:'白子落下，洞壁忽然浮现出一幅流动的星图，棋局竟与天穹星位一一对应。', fx:{insight:2}, costs:['指尖沾了满手灰'], flags:{played_stone_go:true} },
    { label:'不落子，只把棋局走势记下来', hint:'记局看势', approach:'evidence', outcome:'你把棋局走势记在心里，越看越觉得这不是棋，而是一场早已写好的围杀。', fx:{insight:2}, costs:['看了半宿眼酸'], flags:{saw_go_siege:true} },
    { label:'退到洞口避雨，不碰棋盘', hint:'不碰棋局', approach:'exit', outcome:'你退到洞口，洞顶碎石又落了几块，正砸在棋盘边角。阿鹤叹了口气，跟着你出了洞。', fx:{}, costs:[], months:0 },
    { label:'把棋盘上的棋子全部抹乱', hint:'抹棋破局', approach:'strength', outcome:'你伸手一抹，满盘棋子哗啦乱滚。洞壁那行字闪了一下，变成：有意思，你不想照着下？', fx:{insight:3,heart:1}, costs:['石桌冰得刺骨'], flags:{broke_go_board:true}, hidden:true }
  ]
},
{
  id:'ev_g45', title:'虎头旧鞋', style:'温情', tier:'normal', cat:'人间', age:[72,999999],
  kind:'clue', tags:['人间','渡口','寻亲'],
  text:'渡口有个老婆婆逢人就问有没有见过她孙女，说孙女三年前坐船去对岸买药，再没回来。\n\n她手里攥着一只磨得发亮的旧虎头鞋，鞋底却干净得像天天擦。\n\n老船夫陈伯在船头听见「三年前」三个字，握桨的手紧了一下。',
  speaker:'老婆婆', say:'你见过我家囡囡吗？三年前坐船去对岸买药，再没回来……',
  who:'老婆婆想找到三年前去对岸买药再没回来的孙女；老船夫陈伯记得当年翻船的事，却怕说错话让老人更伤心。',
  whyNow:'渡口明日要拆旧码头，来往船客再不会在这儿停，老婆婆再不问清，就再没机会打听到孙女的下落。',
  whyYou:'你站在渡口等船，老婆婆把虎头鞋举到你面前，老船夫陈伯在船头朝你使了个眼色。',
  nextStep:'若没人管，旧码头明日拆掉，老婆婆抱着虎头鞋坐在石阶上，船客散尽，孙女的消息再也接不上。',
  time:'傍晚，拆码头前一日', spot:'ferry',
  evidence:['虎头鞋鞋面磨得发亮，鞋底却干净得像天天擦','老船夫陈伯听见「三年前」三个字，握桨的手紧了一下'],
  refuse:'旧码头拆掉，老婆婆抱着虎头鞋坐在石阶上，陈伯撑船离开时没敢回头，孙女的消息从此断了线。',
  roles:[{id:'laopo2', name:'老婆婆', role:'寻孙女的老妇'}, {id:'chenbo', name:'陈伯', role:'渡口老船夫'}, {id:'ashun', name:'阿顺', role:'对岸药铺伙计'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉渡口的老婆婆问的是活人，可虎头鞋上沾着忘川水气；你若帮她打听，船夫会告诉你三年前翻船那夜渡簿上少记了一个名字。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，陈伯会告诉你当年船翻后有个人被上游的游方郎中捞起，老婆婆也会把孙女的小名说给你听。' }
  ],
  choices:[
    { label:'帮她向船夫陈伯打听三年前的翻船', hint:'问船查旧', approach:'evidence', outcome:'陈伯想了半天，说三年前确实有个小姑娘坐过他的船，回来时遇上暴雨，船翻了，人却被人救走了。', fx:{insight:2}, costs:['被老婆婆攥住袖子'], flags:{heard_granddaughter:true} },
    { label:'把虎头鞋描下来，画成寻人告示四处张贴', hint:'描鞋贴告', approach:'craft', outcome:'你画了十几张寻人告示贴在渡口和镇口，老婆婆守着告示看了半天，把虎头鞋仔细收进怀里，朝你连声道谢。', fx:{good:5,insight:1}, costs:['耗去半日纸墨'], butterfly:'bf_saved_child' },
    { label:'借口船来了，快步上船离开', hint:'不沾寻亲', approach:'exit', outcome:'你快步上了船，回头看时老婆婆还在问下一个船客。江风把她的声音吹得很散。', fx:{}, costs:[], months:0 },
    { label:'过河去对岸药铺，顺着三年前的买药线索查', hint:'过河查铺', approach:'favor', outcome:'你过了河，在对岸药铺问到三年前确实有个小姑娘来抓过药，后来被一位游方郎中收作学徒带走了。药铺伙计阿顺还记得她左眉有颗小痣。', fx:{insight:3,good:4}, costs:['来回两趟船钱'], butterfly:'bf_rain_kindness', hidden:true }
  ]
},
{
  id:'ev_g46', title:'焦架白书', style:'悬疑', tier:'normal', cat:'秘境', age:[144,999999],
  kind:'clue', tags:['秘境','古寺','白书'],
  text:'古寺藏经阁失火后重建，老住持弘远让你帮忙整理残卷。\n\n你在焦黑的经架底层翻出一册没有被烧到的薄书，封面没有字，翻开却是满页空白。\n\n小沙弥阿明凑过来看了一眼，说清点入册的废纸今晚就要拉去后院烧掉。',
  speaker:'弘远', say:'这书在寺里传了七代，从没人看懂过。',
  who:'老住持弘远想弄清这本空白薄书里藏着什么；火后重建的经阁要清点旧物，管事僧想把它当废纸烧掉。',
  whyNow:'经阁明日要清点入册，废纸堆今晚就要拉去后院烧掉，薄书若混进去就没了。',
  whyYou:'你帮老住持整理焦黑经架，薄书正好从底层掉出来，老住持见你翻开，便让你自己看。',
  nextStep:'若没人管，薄书被混进废纸堆烧掉，七代没人看懂的书化成灰，弘远也只能念一声佛号。',
  time:'失火重建后的傍晚', spot:'temple',
  evidence:['薄书封面没有字，纸页却一点没被火烧到','焦黑经架底层留着一圈干爽的印子，正好是书的大小'],
  refuse:'薄书混进废纸堆烧掉，弘远在灰堆边站了很久，后来再没提过这本七代传下来的空白书。',
  roles:[{id:'hongyuan', name:'弘远', role:'古寺老住持'}, {id:'aming', name:'阿明', role:'小沙弥'}],
  requires:[], excludes:[], cooldown:20,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的藏经阁失火是旧因果，薄书遇月光会浮出银色小字；你若把它交给住持，他会按寺规封存，不让人再碰。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，弘远会把经阁后门的钥匙给你，小沙弥阿明也肯替你在门口望风，让你多试几种显字法子。' }
  ],
  choices:[
    { label:'把薄书对着月光照', hint:'照月显字', approach:'evidence', outcome:'月光透过纸背，空白页上浮出密密麻麻的银色小字，记载着一段被抹去的旧史。', fx:{insight:2}, costs:['举书举得手酸'], flags:{read_blank_book:true} },
    { label:'用茶水润湿书页', hint:'润茶显墨', approach:'craft', outcome:'茶水洇开处浮出几行淡墨：天枢立阵，诸天为炉。字迹很快又隐了回去。', fx:{insight:2}, costs:['泼了半盏茶'] },
    { label:'把薄书交给老住持，不再多看', hint:'交书不究', approach:'exit', outcome:'老住持接过薄书，手微微发抖，说这书在寺里传了七代，从没人看懂过。他把书锁进了佛龛。', fx:{}, costs:[], months:0 },
    { label:'把薄书贴身收好，夜里看它有什么动静', hint:'贴身观察', approach:'craft', outcome:'你把薄书贴身收好。夜里它偶尔会微微发热，像里面藏着什么活物，书脊缝里还渗出一线银光。', fx:{insight:3}, costs:['夜里没睡踏实'], flags:{kept_blank_book:true}, hidden:true }
  ]
},
{
  id:'ev_g47', title:'干井老村', style:'悲壮', tier:'normal', cat:'人间', age:[96,999999],
  kind:'clue', tags:['人间','荒村','老井'],
  text:'你路过一个只剩老人的荒村，村口老井已经干了三年。\n\n拄拐的阿公说井干那年，村里年轻人全走了，只剩他们几个走不动的守着。\n\n邻村明早要派车来接老人去养老，阿婆蹲在井台边，摸着干裂的井绳不说话。',
  speaker:'阿公', say:'井干了三年，年轻人全走了，只剩我们几个走不动的守着。',
  who:'村里阿公想再看老井出一回水，好让离村的年轻人回来看看；阿婆想有人把井台修整好，别让孩子们回来连水都喝不上。',
  whyNow:'邻村要来人接老人们去养老，明早车就来，老井若再不出水，荒村就真的散了。',
  whyYou:'你路过荒村讨水，阿公把空木桶递给你，阿婆指了指井底，说底下泉眼许是堵了。',
  nextStep:'若没人管，明早邻村的车把老人接走，荒村彻底空了，老井被风沙填平，再没人记得这里曾有水。',
  time:'黄昏，邻村接人前一夜', spot:'wild',
  evidence:['井绳磨得发亮，桶底却干得裂了缝','井底泉眼位置压着一块青石板，像被人有意盖上'],
  refuse:'明早邻村的车把老人接走，荒村彻底空了，老井被风沙填平，再没人记得这里曾有水。',
  roles:[{id:'agong', name:'阿公', role:'荒村老人'}, {id:'apo2', name:'阿婆', role:'拄拐老妇'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的荒村老井连着地下灵泉，井底青石板刻着旧镇纹；你若凿深两尺，泉水会带着淡淡灵气冒出来。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，阿公会告诉你井底青石板是当年村里人逃荒时盖上的，阿婆也肯把家里最后一碗存水端给你。' }
  ],
  choices:[
    { label:'顺着井壁下到井底，清开堵塞的泉眼', hint:'下井清泉', approach:'craft', outcome:'你下到井底，清开堵塞的泉眼，又凿深了两尺。傍晚时分，井底终于渗出清水。', fx:{good:7,hp:-2}, costs:['气血 -2','井底寒气刺骨'], flags:{reopened_well:true} },
    { label:'帮老人换新井绳，在井边种一棵耐旱小树', hint:'换绳种树', approach:'favor', outcome:'你从镇上买来新井绳与木桶，替村里修整井台，又在井边种下一棵耐旱小树。老人们围着你直道谢。', fx:{good:6,insight:1,stones:-6}, costs:['灵石 -6'], butterfly:'bf_planted_tree' },
    { label:'陪老人吃顿饭就走', hint:'不修旧井', approach:'exit', outcome:'老人们把家里最好的腊肉都端了出来。饭桌上没人说话，却比什么都暖。你走时，井口还是干的。', fx:{}, costs:[], months:0 },
    { label:'在井沿刻下求水的旧法', hint:'刻法留井', approach:'craft', outcome:'你把古法找水的口诀刻在井沿。后来村里真有个后生照着试了试，井水竟又冒了出来。', fx:{insight:3,good:6}, costs:['刻字磨破指尖'], hidden:true }
  ]
},
{
  id:'ev_g48', title:'速成指南', style:'幽默', tier:'minor', cat:'市井', age:[60,999999],
  kind:'encounter', tags:['市井','夜市','旧书'],
  text:'夜市书摊上摆着一本《仙帝速成指南》，封面印着大大的「三日筑基，七日飞升」。\n\n摊主孙二见你看得入神，悄悄凑过来说：诚心要，给你打个折。\n\n你低头翻了翻，发现摊主脚边还压着一摞卷边旧册，最上面一本写着《天道真相》。',
  speaker:'孙二', say:'诚心要，给你打个折。',
  who:'书摊摊主孙二想把这本压箱底的破书卖出去；破落书生写过一本没人买的《天道真相》，想让人知道书里不是胡话。',
  whyNow:'夜市收摊早，孙二今晚再卖不掉这本笑话书，就要拿它垫桌脚，书里夹着的手绘丹方也会被压烂。',
  whyYou:'你站在摊前翻了两页，孙二见你看得入神，凑过来压低声音给你打折。',
  nextStep:'若没人买，书被拿去垫桌脚，夹页丹方压烂，破落书生的《天道真相》更没人记得。',
  time:'夜市将散时', spot:'market',
  evidence:['封面印着「三日筑基，七日飞升」，墨色却新得反常','摊主脚边压着一摞卷边旧册，最上面一本写着《天道真相》'],
  refuse:'书被拿去垫桌脚，夹页丹方压烂，破落书生后来在夜市站了几晚，再没人买他的书。',
  roles:[{id:'suner', name:'孙二', role:'夜市书摊摊主'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的夜市里这种速成书不少，孙二的书却是从破落书生手里收来的；你若真翻出夹页丹方，上面的配伍倒有几分门道。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，孙二会主动把垫桌脚的那摞旧册也搬出来，让你自己翻，说反正也卖不出去。' }
  ],
  choices:[
    { label:'花两文钱买下当笑话看', hint:'买书看笑', approach:'trade', outcome:'你翻了两页，发现里面全是拼凑的废话，只有夹页里一张手绘丹方还算有点意思。', fx:{stones:-2,insight:1}, costs:['两文钱'] },
    { label:'跟摊主聊这书哪来的，追问那位书生', hint:'追问书源', approach:'evidence', outcome:'孙二说是从一个破落书生手里收来的，那书生还写过一本《天道真相》，可惜没人买。你顺着话头问到了书生的住处。', fx:{insight:2}, costs:['听了一肚子苦水'], flags:{heard_truth_book:true} },
    { label:'把书放回摊上，笑着走开', hint:'不买笑书', approach:'exit', outcome:'你把书放回摊上走了。孙二在身后喊了两声，见你没回头，又低头去招呼别的客人。', fx:{}, costs:[], months:0 },
    { label:'提笔把书名改成《仙帝避坑指南》', hint:'改书换名', approach:'craft', outcome:'你提笔把书名一改，第二天书摊前围满了人，书居然卖断了货。孙二分了你一半钱，还把那本《天道真相》塞给你当添头。', fx:{stones:8,insight:2}, costs:['被书生知道后骂了一顿'], hidden:true }
  ]
},
{
  id:'ev_g49', title:'倒扣铜钟', style:'悲壮', tier:'normal', cat:'因果回响', age:[120,999999],
  kind:'clue', tags:['因果回响','古刹','铜钟'],
  text:'你路过一座半塌的古刹，殿里没有佛像，只有一口倒扣的铜钟。\n\n你走近时，钟下忽然传来极轻的抓挠声，像有什么东西被困在里面，每隔一会儿响三下。\n\n游方僧了尘从断墙后转出来，说这钟不是用来敲的，是拿来扣东西的。',
  speaker:'了尘', say:'这钟不是用来敲的，是拿来扣东西的。',
  who:'游方僧了尘想确认铜钟下的封印是否松动；避雨的樵夫大壮想躲雨，被钟下声响吓得不敢进殿。',
  whyNow:'今夜大雨冲塌了殿角，铜钟被水泡得挪了位，钟沿的符钉松了两枚，钟下抓挠声越来越急。',
  whyYou:'你进古刹避雨，伸手靠近铜钟时，钟下的抓挠声忽然停了，了尘抬眼看你，让你别急着掀。',
  nextStep:'若没人管，钟沿符钉松脱，铜钟被顶开一条缝，钟下困着的东西会趁雨夜溜出去，山下的村子先出事。',
  time:'暴雨夜，殿角塌后', spot:'temple',
  evidence:['铜钟钟沿刻着一圈镇纹，纹路里嵌着几枚发黑的符钉','钟下抓挠声每隔一会儿响三下，像在试探'],
  refuse:'夜里铜钟被顶开一条缝，山下的村子丢了三只鸡，了尘把符钉按回去两枚，却压不住剩下的松动。',
  roles:[{id:'liaochen', name:'了尘', role:'游方僧'}, {id:'dazhuang', name:'大壮', role:'避雨樵夫'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的古刹铜钟扣的是旧渡逃出来的魂，钟下抓挠声是在讨路引；你若按紧符钉，钟声会自己响一声，像在道谢。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，了尘会把松动的符钉指给你看，樵夫大壮也敢帮着搬开压在钟边的断梁。' }
  ],
  choices:[
    { label:'把铜钟掀开，看底下到底有什么', hint:'掀钟看底', approach:'strength', outcome:'铜钟掀开，底下只有一只破旧的蒲团和半卷烧焦的经书。抓挠声原来是风吹经页，大壮松了口气。', fx:{insight:1,heart:1}, costs:['闪了腰'] },
    { label:'绕着铜钟走一圈，看钟沿的镇纹', hint:'绕钟看纹', approach:'evidence', outcome:'你发现钟沿刻着一圈镇纹，纹路里嵌着几枚已经发黑的符钉。这钟是拿来镇东西的。', fx:{insight:2}, costs:['沾了满手钟锈'], flags:{saw_bell_seal:true} },
    { label:'退到殿外檐下避雨，不碰铜钟', hint:'不碰铜钟', approach:'exit', outcome:'你退到檐下，钟下的抓挠声断断续续响了一夜。天亮雨停，声音才慢慢没了。', fx:{}, costs:[], months:0 },
    { label:'把松动的符钉一一按回原位', hint:'按钉封钟', approach:'craft', outcome:'你把松动的符钉一一按回原位。铜钟震了一下，钟下彻底安静了，了尘合掌念了声佛。', fx:{insight:3,heart:1}, costs:['掌心压出红痕'], flags:{fixed_bell_seal:true}, hidden:true }
  ]
},
{
  id:'ev_g50', title:'半袋过河', style:'热血', tier:'normal', cat:'人间', age:[96,999999],
  kind:'conflict', tags:['人间','渡河','粮袋'],
  text:'河边一个瘦小后生正背着半袋粮食往对岸蹚，水已经没过腰。\n\n岸上有人喊他别过去，他却咬着牙一步步往前挪，说对岸妹妹还等着下锅。\n\n河心有一道深沟，水面在那里打着旋，老渡头陈公急得直跺脚。',
  speaker:'阿麦', say:'我妹妹一天没吃东西了，我得过去！',
  who:'瘦小后生阿麦想把半袋粮送到对岸给妹妹下锅；岸边老渡头陈公怕他淹着，又拦不住。',
  whyNow:'上游刚下过雨，河水还在涨，阿麦已经蹚到河心，水没到腰，再往前一步就是深沟。',
  whyYou:'你正好在河边歇脚，阿麦从你身边蹚下去，老渡头陈公急得拉你，让你帮着喊人。',
  nextStep:'若没人管，阿麦会被水冲进深沟，粮袋泡烂，对岸妹妹等到天黑也等不到哥哥。',
  time:'雨后河水上涨时', spot:'wild',
  evidence:['阿麦背的半袋粮已经浸了水，越背越沉','河心有一道深沟，水面在那里打着旋'],
  refuse:'阿麦被水冲进深沟，幸好抓住下游柳根爬上岸，粮袋却被冲走了，他妹妹在门口坐到天黑。',
  roles:[{id:'amai', name:'阿麦', role:'送粮后生'}, {id:'chengong', name:'陈公', role:'老渡头'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的河水里有暗流灵脉，看着平缓，河心却吸力极大；你若用灵力托住阿麦，老渡头陈公会认出你不是凡人。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老渡头陈公会解下岸边的小渡船，让你撑过去接人，阿麦也肯听你劝先停一停。' }
  ],
  choices:[
    { label:'下水帮他把粮袋扛过去', hint:'下水扛粮', approach:'strength', outcome:'你接过粮袋扛在肩上，拉着阿麦一步步蹚过河。到岸时他手都冻紫了，还一个劲儿朝你道谢。', fx:{good:7,hp:-2}, costs:['气血 -2','冻得直哆嗦'], butterfly:'bf_saved_child' },
    { label:'掏出几枚灵石，请老渡头撑船接他过去', hint:'请船接人', approach:'trade', outcome:'老渡头陈公收了灵石，撑船把阿麦连人带粮接过河。阿麦在船上朝你挥手，粮袋保住了。', fx:{stones:-6,good:5}, costs:['灵石 -6'] },
    { label:'站在岸上喊了两声，转身走开', hint:'不涉深水', approach:'exit', outcome:'你在岸上喊了两声别过去，阿麦却没停。你走出半里，听见身后有人落水的声响。', fx:{}, costs:[], months:0 },
    { label:'找根长竹竿递给他撑着', hint:'递竿撑水', approach:'craft', outcome:'阿麦抓着竹竿稳住身子，慢慢过了河。回头时他朝你鞠了一躬，差点又滑进水里。', fx:{insight:2,good:4}, costs:['竹竿被水冲弯'], hidden:true }
  ]
},
{
  id:'ev_g51', title:'雪夜破庙', style:'温情', tier:'normal', cat:'人间', age:[48,999999],
  kind:'encounter', tags:['人间','暴雪','破庙'],
  text:'大雪封山，你躲进一座破庙，庙里已经挤了五六个赶路人。\n\n有人生了一堆火，大家围坐烤干粮，谁也不认识谁，却把最靠火的位置让给了带孩子的妇人阿雪。\n\n老货郎钱叔把最后半捆湿柴往火里推了推，庙门缝还在往里灌雪。',
  speaker:'阿雪', say:'孩子冻得直抖，这火……够不够烧到天亮？',
  who:'抱孩子的妇人阿雪怕孩子冻坏，想把火堆守到天亮；赶路的老货郎钱叔怕柴不够，又不好意思先开口。',
  whyNow:'雪越下越大，庙门缝往里灌风，火堆只剩半捆湿柴，半夜要是灭了，孩子撑不住。',
  whyYou:'你进庙避雪，阿雪往旁边挪了挪，把孩子往火边抱紧，钱叔把最后半捆柴往火里推了推。',
  nextStep:'若没人管，火堆半夜灭掉，孩子冻得发起高热，阿雪只能抱着孩子冒雪下山找药。',
  time:'大雪夜，火堆将熄时', spot:'temple',
  evidence:['庙门缝往里灌雪，火堆只剩半捆湿柴','带孩子的妇人把最靠火的位置让给旁人，自己坐在风口'],
  refuse:'火堆半夜灭了，孩子冻得发起高热，阿雪抱着孩子冒雪下山，天亮才摸到山脚药铺。',
  roles:[{id:'axue', name:'阿雪', role:'带孩子的妇人'}, {id:'qianshu', name:'钱叔', role:'赶路货郎'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的破庙梁上挂着旧符，火堆烧旺时符纸会轻轻发亮；你若守夜添柴，庙里的寒气会被逼退大半。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，钱叔会把担子里最后一点炭块拿出来，阿雪也肯把孩子交给你抱一会儿，自己去门口堵风。' }
  ],
  choices:[
    { label:'把自己的干粮分给妇人和孩子', hint:'分食暖人', approach:'favor', outcome:'妇人连声道谢，怀里的孩子睁着大眼睛看你。你摆摆手，往火堆里添了根柴。', fx:{good:5,heart:1}, costs:['干粮 -1 袋'] },
    { label:'替大家守上半夜的火，把湿柴烤干', hint:'守夜添柴', approach:'craft', outcome:'你守到后半夜，添了三次柴，把湿柴都烤干了。天亮时雪停了，满庙人各自赶路，有人回头朝你挥了挥手。', fx:{good:6,insight:1}, costs:['一夜没睡'], butterfly:'bf_rain_kindness' },
    { label:'裹紧衣服靠着墙，自己先睡', hint:'不揽闲事', approach:'exit', outcome:'你靠着墙睡下，半夜被冻醒一回，火堆只剩一点红。孩子咳了几声，阿雪抱着他轻轻哄。', fx:{}, costs:[], months:0 },
    { label:'用雪和枯枝把庙门缝隙堵严实', hint:'堵缝挡雪', approach:'craft', outcome:'你用雪和枯枝把门缝堵严实，庙里顿时暖和不少。大家都说你这人细心，阿雪把孩子往火边挪了挪。', fx:{insight:3,good:4}, costs:['冻僵了双手'], hidden:true }
  ]
},
{
  id:'ev_g52', title:'三只烧鸡', style:'幽默', tier:'minor', cat:'人间', age:[48,999999],
  kind:'encounter', tags:['人间','山寺','借宿'],
  text:'山寺客房紧张，知客僧慧安把你和一位胖商人安排在同一间。\n\n胖商人一进门就掏出三只烧鸡，油纸包摊在桌上，说施主有缘，一起吃。\n\n慧安站在门口念了声佛号，眼睛往烧鸡上瞟了一眼，又赶紧移开。',
  speaker:'胡胖子', say:'施主有缘，一起吃！',
  who:'胖商人胡胖子想找人一起分烧鸡解闷；知客僧慧安怕鸡油污了禅房，又不好赶香客。',
  whyNow:'山寺只剩这一间客房，烧鸡还热着，慧安站在门口念了声佛号，胡胖子已经把油纸包摊开。',
  whyYou:'你被安排与胡胖子同屋，他把油纸包往桌上一放，三只烧鸡的香味立刻塞满屋子。',
  nextStep:'若没人管，慧安会硬着头皮把烧鸡收走，胡胖子半夜饿得睡不着，第二天到处说山寺待客寒酸。',
  time:'入夜，山寺熄灯前', spot:'temple',
  evidence:['三只烧鸡还冒着热气，油纸包上印着山下酒楼的戳','知客僧站在门口，眼睛直往烧鸡上瞟又赶紧移开'],
  refuse:'慧安硬着头皮把烧鸡收走，胡胖子半夜饿得睡不着，第二天在山门嚷嚷山寺待客寒酸。',
  roles:[{id:'hupangzi', name:'胡胖子', role:'绸缎商人'}, {id:'huian', name:'慧安', role:'知客僧'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的山寺戒荤，知客僧若看见烧鸡要按戒律罚香火钱；你若帮胡胖子把鸡包好藏进包袱，慧安只当没看见。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，胡胖子会把你当懂行的生意人，边吃边聊绸缎行情，还肯把山下白袍集市的怪事说给你听。' }
  ],
  choices:[
    { label:'与他一起吃烧鸡，听他讲走南闯北的见闻', hint:'同吃听谈', approach:'favor', outcome:'你们一边啃鸡一边聊，胡胖子说他是卖绸缎的，走南闯北什么稀奇事都见过，还压低声音讲起荒原上一夜冒出来的白袍集市。', fx:{good:4,insight:1,heart:1}, costs:['沾了一手油'], flags:{heard_white_market:true} },
    { label:'把烧鸡重新包好，劝他夜里少吃油腻', hint:'包鸡劝少', approach:'craft', outcome:'胡胖子愣了一下，随即哈哈大笑，说你这人比我娘还啰嗦，却真把剩下两只鸡收了起来，留到明早分给知客僧。', fx:{good:3,insight:1}, costs:['被笑啰嗦'] },
    { label:'婉拒好意，自己啃干粮', hint:'不沾荤腥', approach:'exit', outcome:'胡胖子也不勉强，自己吃了一只，把另外两只包好放回包袱。第二天早上，你枕边多了只油纸包。', fx:{}, costs:[], months:0 },
    { label:'拿两枚铜钱向他买下半只烧鸡，分给知客僧', hint:'买鸡分僧', approach:'trade', outcome:'胡胖子收了钱，笑得直拍肚子。慧安捧着半只烧鸡直念罪过，转身把鸡供在偏殿，又偷偷给你添了一壶热茶。', fx:{stones:-2,good:5,insight:1}, costs:['两枚铜钱'], hidden:true }
  ]
},
{
  id:'ev_g53', title:'功德碑背', style:'悬疑', tier:'normal', cat:'人间', age:[72,999999],
  kind:'clue', tags:['人间','石碑','旧棺'],
  text:'镇口新立了一块功德碑，碑上刻着捐资修桥的乡绅名字。\n\n你蹲下系鞋带时，发现碑座背面还有一行更浅的小字，像是刻完后又被人匆匆磨过。\n\n镇里老人老槐爷站在旁边咳了一声，修桥工头周大正催人往碑座边和水泥。',
  speaker:'老槐爷', say:'这碑上的名字，刻的是捐钱的，背面那些字……没人敢认。',
  who:'镇里老人老槐爷知道碑座背面刻过什么，却不敢明说；修桥工头周大怕旧事被翻出来耽误新桥工事。',
  whyNow:'新桥明日要合龙，碑座要被砌进桥头石台里，背面那行小字一旦封死就再也看不见。',
  whyYou:'你路过镇口看新碑，蹲下系鞋带时看见了碑座背面的浅字，老槐爷在旁边咳了一声。',
  nextStep:'若没人管，明早碑座砌进石台，背面的浅字被水泥封死，桥下旧棺的事再没人提，老槐爷也把话咽回肚里。',
  time:'新桥合龙前一日', spot:'city',
  evidence:['碑座背面有一行更浅的小字，像刻完后又被人匆匆磨过','新桥桥墩旁的水面比别处浑，像底下压着什么东西'],
  refuse:'明早碑座砌进石台，背面的字被水泥封死，桥下旧棺的事再没人提，老槐爷也把话咽回肚里。',
  roles:[{id:'laohuaiye', name:'老槐爷', role:'镇里老人'}, {id:'zhouda', name:'周大', role:'修桥工头'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的镇口功德碑记的是阳间善名，碑座背面的浅字却是旧棺的镇文；你若在桥下看见青石棺盖，棺上的阵纹会与碑背浅字对上。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老槐爷会把你拉到背风处，告诉你修桥时挖出过一口很沉的旧棺，工头周大让人又埋回去了。' }
  ],
  choices:[
    { label:'蹲下来辨认碑座背面的浅字', hint:'辨碑浅字', approach:'evidence', outcome:'你借着日光斜看，认出半句：桥下三丈，旧棺勿动。老槐爷在旁边低声说，这字是当年乡绅让人磨的。', fx:{insight:2}, costs:['蹲得膝盖发酸'], flags:{read_stele:true} },
    { label:'把碑上捐资人的名字记下来，再向老槐爷打听', hint:'记名问旧', approach:'favor', outcome:'你发现捐资最多的那位乡绅，名字与三十年前一桩旧案的苦主同名；老槐爷说桥底下以前是乱葬岗，修桥时挖出过一口很沉的旧棺。', fx:{insight:2,good:2}, costs:['被工头周大瞪了一眼'], butterfly:'bf_letter_secret' },
    { label:'不理会，转身进镇喝茶', hint:'不究旧碑', approach:'exit', outcome:'你进镇喝了碗茶，把这事抛在脑后。可出镇时，你还是忍不住朝桥下看了一眼。', fx:{}, costs:[], months:0 },
    { label:'去桥下看看水底有什么', hint:'下桥看棺', approach:'evidence', outcome:'桥下河水清浅，你果然看见桥墩旁露出一角青石棺盖，上面刻着与碑座浅字相同的阵纹。', fx:{insight:3}, costs:['裤脚湿透'], flags:{saw_bridge_coffin:true}, hidden:true }
  ]
},
{
  id:'ev_g54', title:'赊药书生', style:'温情', tier:'normal', cat:'人间', age:[60,999999],
  kind:'conflict', tags:['人间','药铺','赊账'],
  text:'药铺门口吵了起来，一个穷书生拿着药方要赊账，掌柜不肯，说他已经赊了三回。\n\n书生急得脸通红，说母亲还等着药救命，账本上他的名字后面已经画了三个圈。\n\n围观的人越来越多，掌柜赵掌柜见你面生，拉着你评理。',
  speaker:'赵掌柜', say:'已经赊了三回，这回不能再赊了！',
  who:'穷书生沈青想赊一剂救命药给母亲；药铺掌柜赵掌柜怕赊账收不回，坏了铺里规矩。',
  whyNow:'沈青母亲病重，方子已经抓了一半，掌柜扣着最后两味药不肯给，围观的街坊越来越多。',
  whyYou:'你路过药铺门口，沈青急得直作揖，赵掌柜见你面生，拉着你评理。',
  nextStep:'若没人管，沈青空手回家，母亲拖过今夜，赵掌柜的账上又多一笔坏账，药铺从此见穷人就关门。',
  time:'午后，药铺门口争执时', spot:'city',
  evidence:['药方上两味贵药还没抓，纸角被汗浸湿','账本上沈青的名字后面画了三个圈，都是旧赊'],
  refuse:'沈青空手回家，母亲拖过今夜，赵掌柜的账上又多一笔坏账，药铺从此见穷人就关门。',
  roles:[{id:'shenqing', name:'沈青', role:'穷书生'}, {id:'zhaozhanggui', name:'赵掌柜', role:'药铺掌柜'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'神域'}, body:'无垢佛界的药铺受戒律约束不能见死不救，赵掌柜怕的是戒律堂查账；你若替沈青作保，他只能赊药。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，赵掌柜会翻出账本给你看，沈青也肯说出自己抄书能挣几个钱，只是要等月底。' }
  ],
  choices:[
    { label:'替书生把药钱付了', hint:'付钱抓药', approach:'trade', outcome:'书生愣了一下，朝你深深作揖，问恩公高姓大名。你摆摆手，让他赶紧抓药回去。', fx:{stones:-10,good:7}, costs:['灵石 -10'], flags:{paid_medicine:true} },
    { label:'替书生说情，再引荐他去药庐抄方抵账', hint:'说情荐工', approach:'favor', outcome:'赵掌柜叹了口气，说看在你的面子上再赊一回；沈青后来真去药庐抄了三个月药方，不仅还清了药钱，还学会了不少药理。', fx:{good:7,insight:1}, costs:['欠赵掌柜一个人情'], butterfly:'bf_old_debt' },
    { label:'摇摇头走开，不掺和赊账的事', hint:'不沾赊账', approach:'exit', outcome:'你摇摇头走开，身后沈青还在作揖。赵掌柜把药方往柜台上一拍，转身进了后堂。', fx:{}, costs:[], months:0 },
    { label:'看看药方有没有能省钱的替药', hint:'换药省钱', approach:'evidence', outcome:'你替他把方子里两味贵药换成药性相近的便宜药，药钱省了一大半。沈青听得连连点头，赵掌柜也松了口。', fx:{insight:3,good:4}, costs:['药性稍慢，得多煎半个时辰'], hidden:true }
  ]
},
{
  id:'ev_g55', title:'流星白纹', style:'悲壮', tier:'normal', cat:'机缘', age:[96,999999],
  kind:'clue', tags:['机缘','星落','白纹'],
  text:'半夜你被天边一道亮光惊醒，一颗流星拖着长尾坠向北方。\n\n紧接着，北方天际浮起一圈极淡的白纹，像有人在天幕上按了一下，久久不散。\n\n借宿邻屋的观星人阿衡抱着星盘出来，盯着那道白纹，脸色一点点沉下去。',
  speaker:'阿衡', say:'那不是流星，是天幕上的阵纹被触动了。',
  who:'观星人阿衡想弄清流星坠落处有什么，又怕北方白纹是阵盘在收人；你被亮光惊醒，正站在院中。',
  whyNow:'流星刚落，北方白纹还没散，天亮前坠落处的银白碎片会被露水浸没，白纹也会消尽。',
  whyYou:'你半夜站在院中看天，阿衡抱着星盘从邻屋出来，见你也在看北方，便把指星尺递给你。',
  nextStep:'若没人赶去，坠落处的碎片被露水浸没，白纹散去，阿衡说这阵纹又要等下一次流星才能看见。',
  time:'半夜到天亮前', spot:'wild',
  evidence:['北方天际浮着一圈极淡的白纹，像有人在天幕上按了一下','院中水缸映着那道白纹，纹路与玉牌边缘相似'],
  refuse:'天亮前白纹散尽，坠落处的碎片被露水浸没，阿衡的星盘上只多了一道查不清的浅痕。',
  roles:[{id:'aheng', name:'阿衡', role:'观星人'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的流星多是阵盘漏下的碎片，北方白纹与天枢阵纹同源；你若赶去坠落处，坑底碎片还会带着温热灵光。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，阿衡会把星盘借你比对白纹，还告诉你北方三十里外有一处旧观星台可抄近路。' }
  ],
  choices:[
    { label:'朝流星坠落的方向赶去', hint:'循光赶坑', approach:'favor', outcome:'你赶到时只看见一个焦黑的大坑，坑底嵌着一块温热的银白碎片。阿衡跟在后头喘着气，说这碎片还带着阵纹。', fx:{insight:2,stones:6}, costs:['跑了一夜路'], flags:{got_star_shard:true} },
    { label:'把天幕上的白纹画下来', hint:'画纹留样', approach:'craft', outcome:'白纹的形状与你见过的天枢玉牌纹路一模一样。你心里那点疑惑又深了一层，阿衡盯着画纸直皱眉。', fx:{insight:2}, costs:['仰得脖子发酸'] },
    { label:'在院中静坐到天亮，只看不动', hint:'只看不动', approach:'exit', outcome:'天亮前，白纹慢慢散了。你数了数天上的星星，觉得有一颗的位置好像挪了半分。', fx:{}, costs:[], months:0 },
    { label:'捡起坑底碎片，照向天幕', hint:'举片照天', approach:'craft', outcome:'碎片映出一角天穹，你看见一座巨大阵盘正缓缓转动，盘上摆满玉牌。', fx:{insight:3}, costs:['碎片烫得掌心发红'], flags:{saw_array_pan:true}, hidden:true }
  ]
},
{
  id:'ev_g56', title:'傩面救场', style:'幽默', tier:'minor', cat:'人间', age:[36,999999],
  kind:'encounter', tags:['人间','傩戏','救场'],
  text:'村里办傩戏驱邪，演山神的阿牛临时闹肚子，捂着肚子蹲在后台站不起来。\n\n班主老傩急得团团转，看见你路过，一把把面具扣在你脸上：后生，救个场，管饭！\n\n台下坐满全村人，锣鼓已经敲过三通，几个孩子趴在台边等着看山神。',
  speaker:'老傩', say:'后生，救个场，管饭！',
  who:'傩戏班主老傩想让今晚的傩戏照常开演，不然村里人要退钱；演山神的阿牛闹肚子站不起来，村里孩子阿花等着看戏。',
  whyNow:'锣鼓已经敲过三通，台下坐满全村人，山神再不上场，戏就要砸，班主的面子也挂不住。',
  whyYou:'你路过村口看热闹，老傩一把把傩面扣在你脸上，锣鼓点正好催到上场。',
  nextStep:'若没人救场，老傩只能自己套上面具硬跳，腰伤发作摔在台上，戏草草收场，村里人扫兴而归。',
  time:'黄昏，傩戏开锣时', spot:'wild',
  evidence:['傩面内侧还沾着汗，面具带子断了一截','阿牛捂着肚子蹲在后台，脸都白了'],
  refuse:'老傩自己套上面具硬跳，腰伤发作摔在台上，戏草草收场，村里人扫兴而归。',
  roles:[{id:'laonuo', name:'老傩', role:'傩戏班主'}, {id:'aniu', name:'阿牛', role:'演山神的后生'}, {id:'ahua', name:'阿花', role:'台下孩子'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界乡间的傩戏面具刻过旧镇纹，戴上后能看见旁人看不见的山间灵气；你若照着锣鼓跳，面具会微微发烫。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，老傩会把后台的旧戏词本塞给你，阿花也肯在台下给你提词，孩子们会跟着你起哄。' }
  ],
  choices:[
    { label:'戴上傩面，教台下孩子跟着跳一段', hint:'戴面教跳', approach:'craft', outcome:'你戴着傩面跟着锣鼓跳，又朝台下招手让阿花和几个孩子跟着学。孩子们跳得歪歪扭扭，台下笑成一片，老傩说你这跳法虽不标准，倒有股子热闹劲。', fx:{good:5,insight:1}, costs:['跳得满头汗'], butterfly:'bf_taught_beggar' },
    { label:'把傩面还回去，推荐旁边看热闹的胖小子', hint:'荐人救场', approach:'favor', outcome:'你指了指旁边看热闹的胖小子，胖小子一听能管饭，乐得直蹦。老傩只好抓了他上台，台下笑成一片。', fx:{good:3,heart:1}, costs:['被老傩瞪了一眼'] },
    { label:'把面具塞回班主手里，挤出人群', hint:'不救场', approach:'exit', outcome:'你挤出人群，身后锣鼓声乱了一拍。老傩硬着头皮自己上台，台下响起几声倒彩。', fx:{}, costs:[], months:0 },
    { label:'把山神斩妖改成山神讲道理的新词演出来', hint:'改词演旧', approach:'craft', outcome:'你临时改了几句词，把山神斩妖演成山神跟妖怪讲道理。满村人看得又笑又愣，老傩说这段词能传下去。', fx:{insight:3,good:5}, costs:['差点忘词'], hidden:true }
  ]
},
{
  id:'ev_g57', title:'寒潭锈剑', style:'热血', tier:'normal', cat:'机缘', age:[120,999999],
  kind:'clue', tags:['机缘','寒潭','古剑'],
  text:'寒潭边插着一柄锈剑，剑身大半没在水里，潭水常年结着薄冰。\n\n路过的人都说这剑有主，可谁也没见过来取的人。\n\n路过的年轻剑客阿洛握着剑柄较劲，连拔三次纹丝不动，守潭人老寒在边上添柴取暖。',
  speaker:'老寒', say:'这剑有主，可谁也没见过来取的人。',
  who:'守潭人老寒想弄明白寒潭古剑为何百年不锈；路过的年轻剑客阿洛想拔剑，却连拔三次纹丝不动。',
  whyNow:'寒潭今夜结厚冰，冰面一合，剑身就会被封在冰下，再想拔就得等到来年开春。',
  whyYou:'你路过寒潭，阿洛正握着剑柄较劲，老寒见你站在潭边看了半天，问你要不要也试试。',
  nextStep:'若没人管，夜里寒潭冻实，锈剑被封进冰层，阿洛跺了跺脚走了，老寒在潭边添了把柴，说开春再等有缘人。',
  time:'入冬最冷的黄昏', spot:'wild',
  evidence:['锈剑剑身大半没在水里，潭水却常年结着薄冰','剑旁青石上刻着两行字，字迹被冰水浸得发白'],
  refuse:'夜里寒潭冻实，锈剑被封进冰层，阿洛跺了跺脚走了，老寒在潭边添了把柴，说开春再等有缘人。',
  roles:[{id:'laohan2', name:'老寒', role:'守潭人'}, {id:'aluo2', name:'阿洛', role:'年轻剑客'}],
  requires:[], excludes:[], cooldown:18,
  variants:[
    { id:'v_world', when:{world:'qingming'}, body:'青冥剑界的寒潭古剑是旧剑宗留下的试心剑，剑上锈迹遇剑气会退；你若拔剑，潭边会响起一声极轻的剑鸣。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老寒会告诉你这剑每年只在最冷的几天露出水面，阿洛也肯把剑旁石刻上的字指给你看。' }
  ],
  choices:[
    { label:'替剑理掉缠在剑柄上的水草，再握剑一试', hint:'清水握剑', approach:'craft', outcome:'你把缠在剑柄上的水草一根根理掉，又用布把剑身擦了一遍。剑柄上露出一个被磨平的名字，你握住剑柄一拔，锈剑纹丝不动，潭水却荡开一圈涟漪。', fx:{insight:2,atk:1}, costs:['手冻得通红'], butterfly:'bf_sword_left' },
    { label:'先看剑旁青石上的刻字', hint:'看石刻字', approach:'evidence', outcome:'剑旁青石上刻着两行字：心静则剑出，心贪则剑沉。阿洛念了一遍，脸有点红。', fx:{insight:2}, costs:['冻得直搓手'], flags:{read_sword_rock:true} },
    { label:'把手拢进袖子，离开寒潭', hint:'不碰古剑', approach:'exit', outcome:'你拢着袖子离开寒潭，身后阿洛又试了一回，剑身还是没动。夜里潭面结了厚冰。', fx:{}, costs:[], months:0 },
    { label:'坐在潭边调息片刻，待心静再拔剑', hint:'调息再拔', approach:'craft', outcome:'你闭眼调息，待心气平了再伸手。这一回剑身只轻轻震了一下，便顺着你的力道滑出水面。', fx:{atk:3,insight:2,hp:-2}, costs:['寒气入体'], flags:{drew_cold_sword:true}, hidden:true }
  ]
},
{
  id:'ev_g58', title:'坟间纸灯', style:'悲壮', tier:'normal', cat:'因果回响', age:[120,999999],
  kind:'clue', tags:['因果回响','乱葬岗','纸灯'],
  text:'夜里路过乱葬岗，看见远处有一点灯火在坟包间缓缓移动。\n\n走近才发现是个瘦弱女孩，提着一盏快灭的纸灯，正一座座坟前放野花。\n\n她说这些坟里埋的都是没人认领的人，风一大，灯罩就破了一角。',
  speaker:'阿萤', say:'这些坟里埋的都是没人认领的人，爷爷说不能没人记得。',
  who:'瘦弱女孩阿萤想替乱葬岗里没人认领的亡者放完野花；守坟老人阿七腿脚不好，只能看着孙女夜里独自上坟。',
  whyNow:'今夜风大，阿萤的纸灯快被吹灭，坟间野花还剩最后十几座没放完，灯一灭她就得摸黑下山。',
  whyYou:'你路过乱葬岗，阿萤提着灯从坟间站起来，见你停下脚步，把手里最后一朵野花递向你。',
  nextStep:'若没人管，纸灯被风吹灭，阿萤摸黑下山摔在沟边，剩下的坟前没有花，守坟老人阿七第二天拄着拐来补放。',
  time:'夜里风大，灯将灭时', spot:'battlefield',
  evidence:['坟包间散着刚放的野花，花瓣还带着露水','纸灯灯罩破了一角，火苗被风吹得东倒西歪'],
  refuse:'纸灯被风吹灭，阿萤摸黑下山摔在沟边，剩下的坟前没有花，守坟老人阿七第二天拄着拐来补放。',
  roles:[{id:'aying', name:'阿萤', role:'守坟人的孙女'}, {id:'aqi2', name:'阿七', role:'守坟老人'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉边的乱葬岗连着旧渡口，阿萤的纸灯是引魂灯；你若帮她护灯，灯焰会自己稳住，坟间浮起几点淡青磷火。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，守坟老人阿七会告诉你这些坟里埋的是三十年前一场水灾的遇难者，阿萤也肯把野花分你一半。' }
  ],
  choices:[
    { label:'在坟边栽一棵小柏树，替她护住纸灯', hint:'栽树护灯', approach:'craft', outcome:'你在坟边栽下一棵小柏树，又用外衣替她挡住夜风，纸灯亮了不少。女孩说这些坟里埋的都是没人认领的人，她爷爷守了一辈子。', fx:{good:6,insight:1}, costs:['外衣被火星烫了个洞'], butterfly:'bf_planted_tree' },
    { label:'问她为何深夜来此，听她讲完', hint:'问因听故', approach:'favor', outcome:'女孩说她是守坟人的孙女，爷爷腿脚不好，临老交代他守了一辈子的人，不能没人记得。', fx:{heart:1,insight:1}, costs:['陪她站了半夜'], flags:{met_grave_girl:true} },
    { label:'绕开坟地，快步走下山路', hint:'不沾坟地', approach:'exit', outcome:'你绕开坟地快步下山，回头看时那点纸灯光还在坟间晃。风一大，光忽然灭了。', fx:{}, costs:[], months:0 },
    { label:'陪她一起把剩下的花放完', hint:'陪放余花', approach:'favor', outcome:'你陪她走完最后几座坟。她临走时把一朵小白花别在你衣襟上，说这样他们就知道你也是好人。', fx:{good:5,heart:2}, costs:['走了半夜坟路'], hidden:true }
  ]
},
{
  id:'ev_g59', title:'船底新土', style:'悬疑', tier:'normal', cat:'秘境', age:[96,999999],
  kind:'clue', tags:['秘境','渡口','换船'],
  text:'渡口船夫说今日水急不渡，却有个戴斗笠的人愿免费捎你过河。\n\n上船后你发现船底铺着一层新土，土里半埋着一枚带血的铜扣。\n\n岸上的老船夫老篙朝你使了个眼色，斗笠客已经撑开船篙，催你坐稳。',
  speaker:'斗笠客', say:'水急不渡，我正好顺路，捎你一程，不要钱。',
  who:'斗笠客阿九想尽快把船撑到对岸，不让船底的新土被人翻看；渡口船夫老篙觉得这人来路不对，又不敢明拦。',
  whyNow:'渡口原船夫说水急不渡，斗笠客却急着开船，船一离岸，船底的新土和带血铜扣就会被水冲散。',
  whyYou:'你站在渡口等船，斗笠客主动招呼你上船，老篙在岸上朝你使了个眼色，你却已经看见船底的土。',
  nextStep:'若没人管，斗笠客把船撑到对岸就走，船底新土和带血铜扣被水冲散，昨夜翻船的事再也查不清。',
  time:'水急封渡的午后', spot:'ferry',
  evidence:['船底铺着一层新土，土里半埋着一枚带血的铜扣','斗笠客握篙的手背上有一道新鲜划伤'],
  refuse:'斗笠客把船撑到对岸独自离开，船底新土被水冲散，老篙后来在渡口说昨夜翻船的人没捞上来。',
  roles:[{id:'ajiu', name:'阿九', role:'斗笠船客'}, {id:'laogao', name:'老篙', role:'渡口老船夫'}],
  requires:[], excludes:[], cooldown:16,
  variants:[
    { id:'v_world', when:{worldType:'诡秘'}, body:'黄泉渡口免费捎客的船最可疑，船底新土压着的是旧渡的买命钱；你若捡起铜扣，会看见背面刻着「沈」字。' },
    { id:'v_state', when:{ageMin:180}, body:'若你已过十五岁，老篙会低声告诉你昨夜确实有人自己撑船翻了，斗笠客的斗笠下左耳缺了一小块。' }
  ],
  choices:[
    { label:'悄悄把铜扣捡起来', hint:'拾扣留证', approach:'evidence', outcome:'铜扣背面刻着一个「沈」字。你把铜扣收进袖里，假装什么都没看见，斗笠客回头时你已经坐直了身子。', fx:{insight:2}, costs:['心跳得厉害'], flags:{got_bloody_button:true} },
    { label:'记下斗笠下的半张脸，任他把船撑走', hint:'记脸放行', approach:'favor', outcome:'你瞥见船夫左耳缺了一小块，像旧伤，却没有声张。多年后你在通缉令上又看见了那张脸，悬赏旁边写着「放走之人」。', fx:{insight:2}, costs:['被斗笠客察觉'], butterfly:'bf_spared_enemy' },
    { label:'让船夫靠岸，自己下船', hint:'不坐怪船', approach:'exit', outcome:'斗笠客没有强留，只在你下船时低声说：客官命大。你回头时，船已经漂远了。', fx:{}, costs:[], months:0 },
    { label:'问斗笠客船底的新土哪来的', hint:'问土探底', approach:'evidence', outcome:'斗笠客沉默片刻，说昨夜有个客人非要自己撑船，结果船翻了，人没捞上来。他说这话时，手里的篙没停。', fx:{insight:3}, costs:['被斗笠客提防'], hidden:true }
  ]
},
{
  id:'ev_g60', title:'除夕豆花', style:'温情', tier:'normal', cat:'人间', age:[0,999999],
  kind:'encounter', tags:['人间','除夕','豆腐坊'],
  text:'除夕夜，你路过一间还亮着灯的豆腐坊，门口两盏旧灯笼有一盏快灭了。\n\n老板娘独自带着两个孩子守岁，见你路过，热情地舀了一碗热豆花，说出门在外，吃口热的再走。\n\n两个孩子大毛、二丫围在桌边好奇地看你，案板上还摆着两双没动过的筷子。',
  speaker:'阿豆娘', say:'出门在外，吃口热的再走。',
  who:'豆腐坊老板娘阿豆娘想让两个孩子过个热闹除夕，又舍不得关门歇业；两个孩子大毛、二丫盼着有人一起守岁。',
  whyNow:'除夕夜街上没人，豆腐坊只剩最后半锅豆花，两个孩子守着冷清的铺子，眼看就要睡着。',
  whyYou:'你路过豆腐坊，老板娘见你孤身赶路，热情舀了一碗热豆花，两个孩子立刻围了上来。',
  nextStep:'若没人管，两个孩子守到半夜趴在桌上睡着，老板娘熄了灯，豆腐坊门口那盏旧灯笼在风里晃了一夜。',
  time:'除夕夜，守岁前', spot:'city',
  evidence:['豆腐坊门口挂着两盏旧灯笼，其中一盏灯芯快灭了','案板上摆着两双没动过的筷子，显然在等人'],
  refuse:'两个孩子守到半夜趴在桌上睡着，老板娘熄了灯，豆腐坊门口那盏旧灯笼在风里晃了一夜。',
  roles:[{id:'adouniang', name:'阿豆娘', role:'豆腐坊老板娘'}, {id:'damao', name:'大毛', role:'阿豆娘的孩子'}, {id:'erya', name:'二丫', role:'阿豆娘的孩子'}],
  requires:[], excludes:[], cooldown:14,
  variants:[
    { id:'v_world', when:{worldType:'修仙'}, body:'修仙界的除夕夜街上有人放灵灯，豆腐坊门口那棵枯树苗被灵灯照得发亮；你若把树苗栽好，来年春天它会开出一树白花。' },
    { id:'v_state', when:{ageMin:144}, body:'若你已过十二岁，大毛和二丫会拉着你去看他们攒的纸灯，老板娘也肯把最后一锅豆花全端出来，请你帮着守岁。' }
  ],
  choices:[
    { label:'坐下来吃碗热豆花，给两个孩子讲路上的见闻', hint:'吃花讲故事', approach:'favor', outcome:'豆花很烫，两个孩子围在桌边好奇地看你。你给每个孩子讲了半段路上的见闻，屋里笑声不断。', fx:{good:5,heart:1}, costs:['吃了半碗烫豆花'] },
    { label:'把门口那棵冻僵的小树苗栽好，再挂高灯笼', hint:'栽树挂灯', approach:'craft', outcome:'你把冻僵的小树苗栽到门边，又把灯笼挂到门楣最高处，红光一下照出老远。老板娘说今年守岁，总算有人帮着添灯了。', fx:{good:6,insight:1}, costs:['冻得手指发红'], butterfly:'bf_planted_tree' },
    { label:'喝完豆花道声谢，继续赶路', hint:'不扰守岁', approach:'exit', outcome:'你喝完豆花道了谢，继续赶路。回头看时，豆腐坊的灯还亮着，两个孩子趴在桌边数灯花。', fx:{}, costs:[], months:0 },
    { label:'借纸笔画一盏兔子灯，替两个孩子添点年味', hint:'画灯添岁', approach:'favor', outcome:'你照着记忆画了只歪歪扭扭的兔子，孩子们却喜欢得不行，举着灯在院里跑了一圈又一圈。老板娘把剩下的豆花全盛给你，说这年过得热闹。', fx:{good:7,heart:2}, costs:['画废两张红纸'], butterfly:'bf_rain_kindness', hidden:true }
  ]
}
];
