/* 04 号内容库 · 世界本地生活/冲突、旧帝印渡口样本、一户人家生计、跨三界与死亡回顾
   纯数据，运行时由 v10_open_04_runtime.js 读取；不直接改游戏状态。 */
(function(){
'use strict';
window.V10Open04Extras = {
  "worlds": {
    "qingming": {
      "name": "青冥剑界",
      "type": "修仙",
      "law": "剑为骨，意斩界。剑意不足者拔剑即伤。",
      "life": "剑城脚行的挑剑人替剑修磨剑、送剑穗过活；一场雨能决定一柄剑会不会生锈。",
      "conflict": "问剑日发的磨剑石被人掺了沙，外乡剑修交石就被城卫扣下。",
      "custom": "借人剑穗要还双倍；当街拔剑先问对方师承。",
      "refusal": "剑城执事把这件事记在案上，往后入城盘查更严。",
      "approachBonus": {
        "strength": "青冥剑界认剑不认嘴：实力路线少耗一月，却会招来剑宗弟子围观。",
        "evidence": "剑城人认碑文与剑痕，证据路线更容易被采信。"
      },
      "places": {
        "home": "青冥剑城窄巷",
        "city": "青冥剑城",
        "wild": "断锋荒原",
        "sect": "万剑宗遗址",
        "market": "剑影黑市",
        "ferry": "青冥渡口",
        "clinic": "剑城药铺",
        "road": "断锋古道",
        "temple": "城隍小庙",
        "battlefield": "古剑战场",
        "abyss": "无底剑渊",
        "hidden": "剑心洞府",
        "inn": "剑城客栈",
        "mine": "断锋矿坑",
        "school": "剑城蒙馆"
      }
    },
    "yaogu": {
      "name": "万妖古界",
      "type": "妖族",
      "law": "血脉为尊，弱者只配做饵。",
      "life": "白鹿妖城外的猎户按季向妖庭交兽骨换平安，猎场里分不清谁是猎人谁是饵。",
      "conflict": "妖庭巡猎把猎户家的孩子扣作引兽的饵，要拿古林道果去换。",
      "custom": "妖城认血契也认灵草；空口求情不如先摆出能换命的东西。",
      "refusal": "妖庭巡猎把猎户家记作欠契，猎场边多了两道新栅栏。",
      "approachBonus": {
        "favor": "万妖古界重血契与面子：人情路线更容易让巡猎松口。",
        "strength": "在妖界亮出实力能压住小妖，却会让妖庭把你记作可猎之物。"
      },
      "places": {
        "home": "白鹿城脚屋",
        "city": "白鹿妖城",
        "wild": "古林猎场",
        "sect": "妖庭旧殿",
        "market": "兽骨黑市",
        "ferry": "古林渡口",
        "clinic": "妖城药棚",
        "road": "猎场小径",
        "temple": "旧妖祠",
        "battlefield": "百兽古战场",
        "abyss": "血藤深渊",
        "hidden": "白鹿洞府",
        "inn": "猎场窝棚",
        "mine": "妖晶浅坑",
        "school": "妖城蒙馆"
      }
    },
    "xingxu": {
      "name": "星墟残界",
      "type": "科技",
      "law": "引力错乱，星辰为薪。走错一步就坠入星海。",
      "life": "观星者营地的人靠给过路商队校星轨、卖星图糊口，星轨偏一格就是一条命。",
      "conflict": "观星台的星轨仪偏了一格，商队却催着今夜启程。",
      "custom": "营地里先看星图再谈价钱；欠星轨人情的人，下一程要替对方校一次表。",
      "refusal": "观星者把这次偏差记进旧账，商队绕开营地，营地的星图生意冷了下来。",
      "approachBonus": {
        "craft": "星墟残界认手艺：技艺路线校星仪更快，还能留下可复用的星图。",
        "trade": "星墟商队认实价：交易路线能换来通行与补给，但要先垫一笔。"
      },
      "places": {
        "home": "观星者营地棚屋",
        "city": "观星者营地",
        "wild": "陨星荒原",
        "sect": "星轨观测站",
        "market": "星骸黑市",
        "ferry": "星港渡口",
        "clinic": "营地医舱",
        "road": "陨星旧道",
        "temple": "天枢观星台",
        "battlefield": "星神古战场",
        "abyss": "引力深渊",
        "hidden": "星核洞府",
        "inn": "星港驿栈",
        "mine": "星骸矿坑",
        "school": "营地学棚"
      }
    },
    "huangquan": {
      "name": "幽冥黄泉界",
      "type": "诡秘",
      "law": "生死有账，渡口认约。借来的命要还。",
      "life": "黄泉鬼市的人用灵石换执念，活人摆渡要按旧约付船钱，少一文都过不了河。",
      "conflict": "无灯渡口扣下一名付不起船钱的活人，阴差要按旧约收他的魂。",
      "custom": "渡口只认旧约与押物；替人垫钱要当面写清还期，否则账会落到自己头上。",
      "refusal": "阴差把这件事记进渡簿，下次你过河要多查一遍名字。",
      "approachBonus": {
        "evidence": "黄泉认旧账与契纸：证据路线能翻出旧约漏洞。",
        "favor": "黄泉摆渡人重约：人情路线能换来宽限，但要把还期说清。"
      },
      "places": {
        "home": "黄泉鬼市纸屋",
        "city": "黄泉鬼市",
        "wild": "彼岸花原",
        "sect": "渡主旧祠",
        "market": "无灯黑市",
        "ferry": "奈何古渡",
        "clinic": "鬼市药铺",
        "road": "黄泉古道",
        "temple": "渡主旧祠",
        "battlefield": "阴兵古战场",
        "abyss": "忘川深渊",
        "hidden": "渡魂洞府",
        "inn": "无灯客栈",
        "mine": "幽晶浅坑",
        "school": "渡主旧学"
      }
    },
    "taichu": {
      "name": "太初帝界",
      "type": "神话",
      "law": "帝威如狱，一言成法。残诏仍在四方回荡。",
      "life": "帝城旧巷的人靠替守诏者抄录残诏、修补旧宫瓦片过活，一片碎诏能压塌半间屋。",
      "conflict": "一片残诏落在旧巷屋脊上，帝卫说屋主私藏帝诏，要收屋拿人。",
      "custom": "帝城人先看诏文落款再说话；没有落款的残诏，谁都能拿它压人。",
      "refusal": "帝卫把旧巷划进待查册，巷口多了两道岗哨。",
      "approachBonus": {
        "evidence": "太初帝界认诏文与落款：证据路线能拆穿假诏。",
        "favor": "帝城旧吏认人情：人情路线能找到肯作保的老吏，但要欠一笔。"
      },
      "places": {
        "home": "帝城旧巷",
        "city": "太初帝城",
        "wild": "残诏荒原",
        "sect": "帝庭旧宫",
        "market": "玉阶黑市",
        "ferry": "帝城渡口",
        "clinic": "帝城药庐",
        "road": "残诏古道",
        "temple": "太初帝台",
        "battlefield": "万仙古战场",
        "abyss": "帝陵深渊",
        "hidden": "帝诏洞府",
        "inn": "玉阶客栈",
        "mine": "旧宫石坑",
        "school": "帝城旧学"
      }
    },
    "wugou": {
      "name": "无垢佛界",
      "type": "神域",
      "law": "因果如镜，梵音度世。心尘未净者见沙。",
      "life": "莲城药堂的药师白天替僧人配素药，夜里偷偷给城外病人送药，戒律与病痛总在打架。",
      "conflict": "戒律堂封了夜门，城外病人却等不到天亮。",
      "custom": "莲城人先合掌再讲理；破戒送药的人要自己把因果写清。",
      "refusal": "戒律堂把夜门封得更早，城外病人多熬了一夜。",
      "approachBonus": {
        "craft": "无垢佛界认药性与诚心：技艺路线能配出更稳的方子。",
        "favor": "佛城认人情与经义：人情路线能请动守门僧，但要当面把话说透。"
      },
      "places": {
        "home": "莲城僧舍",
        "city": "无垢莲城",
        "wild": "梵音荒原",
        "sect": "古佛遗址",
        "market": "尘心黑市",
        "ferry": "莲城渡口",
        "clinic": "莲城药堂",
        "road": "梵音古道",
        "temple": "舍利佛塔",
        "battlefield": "护法古战场",
        "abyss": "无明深渊",
        "hidden": "莲池洞府",
        "inn": "莲城客舍",
        "mine": "莲池药圃",
        "school": "古佛经院"
      }
    },
    "jiashi": {
      "name": "机甲残界",
      "type": "科技机甲",
      "law": "钢铁为躯，算力为神。机甲只认编号。",
      "life": "铁壁据点的拾荒者靠拆废铁、补编号牌过活，编号对不上就会被巡逻机甲当成入侵者。",
      "conflict": "一个拾荒者捡到旧军团编号牌，巡逻机甲已经盯上他的棚屋。",
      "custom": "据点里编号大过人情；要改编号，得先找到敢动烙铁的人。",
      "refusal": "据点安检加了一轮夜查，拾荒者的棚屋被贴了封条。",
      "approachBonus": {
        "craft": "机甲残界认编号与手艺：技艺路线能改牌骗过扫描。",
        "trade": "据点黑市认硬通货：交易路线能买到临时通行，但要花一笔。"
      },
      "places": {
        "home": "据点铁皮屋",
        "city": "铁壁据点",
        "wild": "废铁荒原",
        "sect": "军团旧厂",
        "market": "黑匣黑市",
        "ferry": "铁壁装卸台",
        "clinic": "据点医疗舱",
        "road": "废铁旧道",
        "temple": "天轨信号塔",
        "battlefield": "钢骸古战场",
        "abyss": "熔炉深渊",
        "hidden": "零号机库",
        "inn": "黑匣旅舱",
        "mine": "熔炉排渣口",
        "school": "据点学棚"
      }
    },
    "mofa": {
      "name": "浮空魔法学院",
      "type": "魔法",
      "law": "言灵成律，契约高于血脉。许愿必付代价。",
      "life": "星塔浮城的学徒替书灵抄目录、送借书签换学费，借书逾期要拿记忆抵债。",
      "conflict": "一名学徒借的禁书逾期，书灵要收走他一段记忆。",
      "custom": "浮城先立契再开口；说出口的承诺会被书灵记下来。",
      "refusal": "书灵把逾期记进契约册，学徒的名字在借书廊里亮了三天。",
      "approachBonus": {
        "evidence": "魔法学院认书谜与目录：证据路线能找到借阅漏洞。",
        "craft": "浮城认咒式与抄录：技艺路线能当场把书修好抵债。"
      },
      "places": {
        "home": "浮城学徒舍",
        "city": "星塔浮城",
        "wild": "失控浮岛",
        "sect": "旧星塔遗址",
        "market": "禁书黑市",
        "ferry": "浮城飞毯码头",
        "clinic": "浮城药塔",
        "road": "浮岛栈道",
        "temple": "星轨观测台",
        "battlefield": "法师古战场",
        "abyss": "星渊",
        "hidden": "禁书洞府",
        "inn": "浮城旅塔",
        "mine": "浮城书库",
        "school": "星塔学院"
      }
    },
    "honghuang": {
      "name": "洪荒凶界",
      "type": "洪荒",
      "law": "力量即道理，凶兽不与人讲价。",
      "life": "补天遗城的人靠垒石墙、刻骨牌、守兽潮过活，兽群来前总有人不信骨牌。",
      "conflict": "骨牌裂了一道口，阿骨说兽潮将至，族人却嫌他吓人。",
      "custom": "遗城认石墙也认骨牌；要让人迁走，得先拿出看得见的兽迹。",
      "refusal": "遗城只加固了半段墙，兽潮来时西口被撞开。",
      "approachBonus": {
        "strength": "洪荒凶界认硬实力：实力路线能顶住兽群，但会受伤。",
        "evidence": "遗城认兽迹与骨牌：证据路线能说服更多人提前搬走。"
      },
      "places": {
        "home": "遗城石屋",
        "city": "补天遗城",
        "wild": "凶兽荒原",
        "sect": "补天旧坛",
        "market": "骨角黑市",
        "ferry": "遗城渡口",
        "clinic": "遗城药棚",
        "road": "荒原兽道",
        "temple": "补天祭坛",
        "battlefield": "凶神古战场",
        "abyss": "血煞深渊",
        "hidden": "补天洞府",
        "inn": "骨角窝棚",
        "mine": "补天石坑",
        "school": "遗城蒙馆"
      }
    },
    "wudao": {
      "name": "武道天阶",
      "type": "武道",
      "law": "拳脚即真理，天阶不认出身。登几阶，天下认几阶。",
      "life": "天阶武城的陪练靠替武修接拳、熬伤药过活，伤了筋骨就可能被武盟收回名帖。",
      "conflict": "一名陪练在试炼荒原伤了筋骨，武盟却要收走他的擂台名帖。",
      "custom": "武城认拳头也认伤药；替人接一场，就得把输赢写清楚。",
      "refusal": "武盟把陪练的名帖收了回去，武城伤药摊少了一个熟客。",
      "approachBonus": {
        "strength": "武道天阶认实力：实力路线能替他赢回名帖，但会结下擂台仇。",
        "favor": "武城认师承人情：人情路线能请老拳师作保，但要欠一顿酒。"
      },
      "places": {
        "home": "武城脚屋",
        "city": "天阶武城",
        "wild": "试炼荒原",
        "sect": "武盟旧馆",
        "market": "铁骨黑市",
        "ferry": "武城渡口",
        "clinic": "武城伤药堂",
        "road": "试炼石道",
        "temple": "千阶演武场",
        "battlefield": "拳宗古战场",
        "abyss": "断骨深渊",
        "hidden": "武圣洞府",
        "inn": "武城客栈",
        "mine": "铁骨矿坑",
        "school": "武盟旧馆"
      }
    },
    "shikong": {
      "name": "时之裂隙",
      "type": "时空",
      "law": "时间在此打结。走得越快，老得越慢。",
      "life": "时序驿站的住户替旅客看钟、记时，住一晚要付一天寿元作房钱，钟慢一刻就有人吃亏。",
      "conflict": "驿站钟慢了一刻，店家却按整晚多收了一名旅客一天寿元。",
      "custom": "时之裂隙认钟声与账本；说清一刻，比吵一天有用。",
      "refusal": "驿站把钟拨回旧例，旅客再问时，店家只说「时辰如此」。",
      "approachBonus": {
        "evidence": "时序驿站认账与钟声：证据路线能翻出多收的那一刻。",
        "trade": "时之裂隙认时砂：交易路线能抵掉房钱，但要拿真东西换。"
      },
      "places": {
        "home": "驿站夹屋",
        "city": "时序驿站",
        "wild": "错时荒原",
        "sect": "守时者旧塔",
        "market": "逆时黑市",
        "ferry": "时序渡口",
        "clinic": "驿站医庐",
        "road": "错时旧道",
        "temple": "守时者旧塔",
        "battlefield": "时战古战场",
        "abyss": "时间长河",
        "hidden": "刹那洞府",
        "inn": "时序驿站",
        "mine": "时砂浅坑",
        "school": "驿站学棚"
      }
    },
    "haiyang": {
      "name": "深海古殿",
      "type": "海洋神域",
      "law": "潮汐有信，深海无光。古殿认血不认人。",
      "life": "听潮海城的渔户靠赶潮出海、修船补网过活，退潮后的沉船里既有货也有鬼。",
      "conflict": "一艘渔船卡在沉船荒礁，船主想等退潮抢货，船上的伙计却听见水鬼敲船板。",
      "custom": "海城人先看潮汐再谈生意；借船要还船，欠潮要还潮。",
      "refusal": "海城把荒礁划成禁航，渔船被拖回港，船主背了一笔修船债。",
      "approachBonus": {
        "craft": "海城认修船手艺：技艺路线能把船补稳。",
        "evidence": "海城认潮汐与船契：证据路线能查清沉船归属，免去后患。"
      },
      "places": {
        "home": "海城渔屋",
        "city": "听潮海城",
        "wild": "沉船荒礁",
        "sect": "古殿旧祭坛",
        "market": "暗潮黑市",
        "ferry": "听潮码头",
        "clinic": "海城药铺",
        "road": "荒礁栈道",
        "temple": "古殿旧祭坛",
        "battlefield": "海神古战场",
        "abyss": "归墟深渊",
        "hidden": "龙宫洞府",
        "inn": "听潮酒肆",
        "mine": "海底沉货坑",
        "school": "海城渔学"
      }
    },
    "xuwang": {
      "name": "虚妄之镜",
      "type": "诡秘",
      "law": "镜中映出你想要的一生。待久难辨真假。",
      "life": "镜城的人出门要戴半张面具，倒影比行人还多；面具被扣下，就认不清哪个才是自己。",
      "conflict": "一名住户的面具被幻面贩子扣下，没有面具就出不了镜城。",
      "custom": "镜城人先照镜再说话；面具可以借，但借来的脸不能戴过夜。",
      "refusal": "镜城守门人把这件事记进镜册，出城盘查多问三句。",
      "approachBonus": {
        "evidence": "镜城认照镜验真：证据路线能当众照出假面。",
        "trade": "幻面黑市认价钱：交易路线能赎面具，但会被贩子记住。"
      },
      "places": {
        "home": "镜城窄屋",
        "city": "镜城",
        "wild": "碎镜荒原",
        "sect": "守镜人旧居",
        "market": "幻面黑市",
        "ferry": "镜城渡口",
        "clinic": "镜城药铺",
        "road": "碎镜旧道",
        "temple": "守镜人旧居",
        "battlefield": "镜战古战场",
        "abyss": "千镜深渊",
        "hidden": "本我洞府",
        "inn": "镜城客舍",
        "mine": "镜片浅坑",
        "school": "守镜人旧学"
      }
    }
  },
  "materials": [
    {
      "id": "c_world_qingming_life",
      "title": "磨剑石掺了沙",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "qingming",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "qingming"
        }
      ],
      "text": "问剑日清早，剑城磨剑铺的学徒阿砺捧着一筐磨剑石站在巷口。外乡剑修交石入城，城卫却把三个人的石筐踢翻，说石头里掺了沙，要扣人。\n\n阿砺认得这批石是他昨夜从剑影黑市进的货，铺主却让他别多嘴。他看见你腰间没有剑宗玉牌，才敢拦你半步：「你若不是剑宗的人，能不能帮我看看这沙是谁掺的？」",
      "speaker": "阿砺",
      "say": "石头是我买的，可我没掺沙。现在他们要把人扣到问剑日结束。",
      "causal": {
        "who": "磨剑铺学徒阿砺想洗清掺沙的嫌疑，把被扣的外乡剑修捞出来；城卫想抓个交代。",
        "whyNow": "问剑日开城在即，城卫要在今日交差，被扣的人撑不到明天。",
        "whyYou": "阿砺见你没有剑宗玉牌，不怕你偏袒城卫；你又在巷口看见了那筐石。",
        "nextStep": "若没人管，城卫会把三个外乡剑修押进剑城地牢，铺主会把阿砺推出去顶罪。",
        "time": "问剑日清早，开城前一个时辰",
        "spot": "market",
        "evidence": [
          "石筐底层的湿沙结块",
          "阿砺袖口沾着黑市特有的青灰"
        ],
        "refuse": "城卫把外乡剑修押走，磨剑铺被查封半日，剑城开始严查外乡人的石筐。"
      },
      "roles": [
        {
          "id": "ali",
          "name": "阿砺",
          "role": "磨剑铺学徒"
        },
        {
          "id": "qm_guard",
          "name": "剑城城卫",
          "role": "城卫"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你在剑城见过太多次问剑日的阵仗：城卫要的不是真相，是一个能在开城前交出去的交代。阿砺显然也想到了这一层，手指一直抠着筐沿。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "winter"
          },
          "body": "昨夜刚落过雪，石筐底结了一层薄冰。掺进去的湿沙冻成硬块，反而比平时更好辨认——这是城卫没料到的。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "qingming"
          },
          "body": "若在青冥剑界，剑城的规矩更硬：城卫要的是交代，剑宗弟子只认剑痕。石筐里的湿沙，在这里比别处更容易被当成罪证。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "蹲下把石筐底翻给城卫看，查沙从哪一层开始掺",
          "hint": "查石屑",
          "approach": "evidence",
          "outcome": "你把石筐倒扣在青石板上，湿沙只在最底一层结块，分明是装筐后有人掀开草垫倒进去的。阿砺想起昨夜黑市有人借他的草垫歇过脚，城卫的脸色变了。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "得罪黑市摊主"
          ],
          "months": 1,
          "factTypes": [
            "world.qingming.evidence"
          ],
          "followUp": {
            "id": "c_world_qingming_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "拿灵石去黑市换一筐好石，先让外乡人入城",
          "hint": "换石买安",
          "approach": "trade",
          "outcome": "你从黑市摊主手里换来一筐干净的磨剑石，摊主收钱时笑得很和气，转头却把掺沙的旧账记到了你名下。外乡剑修进了城，阿砺的嫌疑暂时没人提。",
          "fx": {
            "stones": -8
          },
          "costs": [
            "灵石 -8",
            "黑市记下你的脸"
          ],
          "months": 1,
          "factTypes": [
            "world.qingming.trade"
          ]
        },
        {
          "id": "ch2",
          "label": "当街拔剑磨一块石，让城卫自己看沙从哪来",
          "hint": "以剑验石",
          "approach": "strength",
          "outcome": "你把磨剑石按在剑脊上推了一寸，石面沙粒立刻划出三道白痕。围观剑修一片哗然，城卫不好再扣人，却把你的脸记进了问剑日的名单。",
          "fx": {
            "atk": 1
          },
          "costs": [
            "城卫记名"
          ],
          "months": 1,
          "factTypes": [
            "world.qingming.strength"
          ]
        },
        {
          "id": "ch3",
          "label": "把石筐放回原处，转身离开巷口",
          "hint": "不沾剑城事",
          "approach": "exit",
          "outcome": "你没有碰那筐石。走出巷口时，身后传来城卫踢翻石筐的声响，阿砺没有再喊你。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.qingming.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_yaogu_life",
      "title": "猎场的饵",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "yaogu",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "yaogu"
        }
      ],
      "text": "古林猎场边的栅栏上挂着一只小兽骨铃。猎户阿鹿攥着半袋古林道果，说妖庭巡猎扣了她弟弟，要拿道果去换，可道果只有半袋。\n\n她不敢进妖庭旧殿，只敢在猎场边等人。见你从白鹿妖城方向来，她压低声音：「巡猎说日落前不见整袋道果，就把人放进猎场当饵。」",
      "speaker": "阿鹿",
      "say": "我只有半袋。你要是有办法，我以后给你留最好的兽皮。",
      "causal": {
        "who": "猎户阿鹿想凑齐道果把弟弟从妖庭巡猎手里换回来；巡猎想拿活饵引兽群。",
        "whyNow": "日落前巡猎就要放人进猎场，天一亮猎场里全是兽群。",
        "whyYou": "阿鹿在猎场边拦下你，因为你身上没有妖庭血契的味道，也不是猎户。",
        "nextStep": "若没人帮，阿鹿会拿半袋道果硬闯旧殿，被巡猎连人一起扣下。",
        "time": "日落前两个时辰",
        "spot": "wild",
        "evidence": [
          "栅栏上的小兽骨铃",
          "阿鹿袋里只够半份的道果"
        ],
        "refuse": "阿鹿硬闯旧殿被扣，猎场边多了一名活饵，妖庭对猎户的契又加了一成。"
      },
      "roles": [
        {
          "id": "alu",
          "name": "阿鹿",
          "role": "古林猎户"
        },
        {
          "id": "yg_hunter",
          "name": "妖庭巡猎",
          "role": "巡猎队长"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你在妖界听过巡猎的规矩：他们要的从来不只是道果，还要猎户低头认一次契。阿鹿越急，巡猎越不会松口。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:favor"
          },
          "body": "你之前在妖界替人说过情，妖庭里有人记得你的名字。阿鹿听见巡猎低声提了一句「那个肯替人作保的」，眼里亮了一下。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "yaogu"
          },
          "body": "若在万妖古界，猎场的血契比律法更管用；妖庭巡猎只认能换命的东西，阿鹿家的兽皮和道果都得摆在明面上谈。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "拿半袋道果进旧殿，替阿鹿谈一张分期血契",
          "hint": "谈血契",
          "approach": "favor",
          "outcome": "你把半袋道果摆在旧殿石案上，提出余下的由阿鹿按季交兽骨抵。巡猎队长盯了你半晌，最终在契上按了爪印：人放了，阿鹿家往后三年要给妖庭留最好的兽皮。",
          "fx": {
            "good": 4
          },
          "costs": [
            "欠妖庭一份人情",
            "阿鹿家三年兽皮"
          ],
          "months": 1,
          "factTypes": [
            "world.yaogu.favor"
          ],
          "followUp": {
            "id": "c_world_yaogu_follow",
            "delayMonths": 3
          }
        },
        {
          "id": "ch1",
          "label": "顺着兽铃上的血迹找到猎场暗栅，先把人带走",
          "hint": "查暗栅",
          "approach": "evidence",
          "outcome": "骨铃上的血是旧兽血，不是人血。你顺着栅栏缝找到巡猎私设的暗栅，阿鹿的弟弟被关在里头，门闩上还留着新锯痕。你们趁巡猎换岗把人带了出来。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "妖庭会追查暗栅"
          ],
          "months": 1,
          "factTypes": [
            "world.yaogu.evidence"
          ]
        },
        {
          "id": "ch2",
          "label": "在猎场边点起兽骨火，把兽群引向巡猎的围栏",
          "hint": "以兽压人",
          "approach": "strength",
          "outcome": "兽骨火一起，古林深处传来兽群踏地的闷响。巡猎顾不得阿鹿的弟弟，先带人回防围栏。阿鹿趁乱把人领了出来，只是猎场栅栏被撞坏，妖庭迟早会查。",
          "fx": {
            "hp": -3,
            "atk": 1
          },
          "costs": [
            "气血 -3",
            "妖庭记下兽骨火"
          ],
          "months": 1,
          "factTypes": [
            "world.yaogu.strength"
          ]
        },
        {
          "id": "ch3",
          "label": "把半袋道果还给阿鹿，转身走出猎场",
          "hint": "不沾妖庭事",
          "approach": "exit",
          "outcome": "你没有接那半袋道果。走出猎场时，身后传来骨铃被扯下的声音，阿鹿没有追上来。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.yaogu.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_xingxu_life",
      "title": "偏了一格的星轨",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "xingxu",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "xingxu"
        }
      ],
      "text": "天枢观星台下，观星者阿星把星轨仪的外壳拆开一半。商队今夜要启程，星轨却偏了一格，按这条线走会擦着引力乱流过去。\n\n商队领队不信一个年轻观星者，催着收摊。阿星把校星尺递给你：「你碰过星髓，手上没星尘过敏。帮我扶一下尺，或者替我跟领队说一句都行。」",
      "speaker": "阿星",
      "say": "偏一格不是小事。他们只看见今晚的星亮，看不见乱流。",
      "causal": {
        "who": "观星者阿星想校正星轨仪，让商队避开引力乱流；商队领队怕误了货期，不肯等。",
        "whyNow": "商队今夜启程，星轨仪只剩半个时辰可校。",
        "whyYou": "阿星看见你手上没有星尘过敏的红痕，又不像商队的人。",
        "nextStep": "若没人帮，商队会按偏了的星轨启程，阿星会被营地里的人当成误事的学徒。",
        "time": "启程前半个时辰",
        "spot": "temple",
        "evidence": [
          "星轨仪刻度偏了半格",
          "商队货箱上的星尘封条还没干"
        ],
        "refuse": "商队连夜启程，三日后星港传来货船擦伤的消息，阿星被营地停了校星资格。"
      },
      "roles": [
        {
          "id": "axing",
          "name": "阿星",
          "role": "年轻观星者"
        },
        {
          "id": "xx_leader",
          "name": "商队领队",
          "role": "领队"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你见过星墟的乱流：它不响，只把船尾悄悄拉偏。商队领队不是不怕，是货期压得他不敢停。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "winter"
          },
          "body": "冬夜星图最清楚，也最冷。阿星的手指冻得发僵，校星尺上的刻度却比平日更亮。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "xingxu"
          },
          "body": "若在星墟残界，星轨偏一格就是一条命；观星台的人先看星图再听解释，商队的期限比谁的委屈都重。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "扶住校星尺，按星图把偏掉的一格校回来",
          "hint": "校星仪",
          "approach": "craft",
          "outcome": "你扶着尺，阿星一点点把星轨拨回原位。仪器合上时发出一声轻响，星图上的乱流线退到了航线之外。商队领队看了半晌，没再催。",
          "fx": {
            "insight": 2
          },
          "costs": [
            "耗去半夜"
          ],
          "months": 1,
          "factTypes": [
            "world.xingxu.craft"
          ]
        },
        {
          "id": "ch1",
          "label": "把乱流旧档翻给领队看，让他自己算这一趟值不值",
          "hint": "摊旧档",
          "approach": "evidence",
          "outcome": "你从营地旧档里翻出三年前同一星位的擦伤记录，领队一条条看完，脸色慢慢沉下来。他同意等到天亮，却把误期的账记在了观星台名下。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "观星台欠商队一次误期"
          ],
          "months": 1,
          "factTypes": [
            "world.xingxu.evidence"
          ],
          "followUp": {
            "id": "c_world_xingxu_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch2",
          "label": "拿星髓核去星骸黑市换一块现成校好的星盘",
          "hint": "换星盘",
          "approach": "trade",
          "outcome": "黑市摊主收下星髓核，递来一块旧星盘。星盘确实准，只是背面刻着别人的商号。阿星看了皱眉，商队领队倒很满意。",
          "fx": {
            "stones": -6
          },
          "costs": [
            "星髓核 -1",
            "星盘来路不明"
          ],
          "months": 1,
          "factTypes": [
            "world.xingxu.trade"
          ]
        },
        {
          "id": "ch3",
          "label": "把校星尺放回台上，离开观星台",
          "hint": "不沾星墟事",
          "approach": "exit",
          "outcome": "你没有接那把尺。走下观星台时，商队的驼铃已经响了起来。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.xingxu.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_huangquan_life",
      "title": "无灯渡口的船钱",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "huangquan",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "huangquan"
        }
      ],
      "text": "奈何古渡今天没点灯。一个活人乘客蹲在岸边，怀里抱着空钱袋，阴差把渡簿摊在船头，说旧约写得清楚：无钱不过河，欠账拿魂抵。\n\n摆渡人老渡把竹篙横在船头，没看阴差，倒先看了你一眼：「你是活人，身上又有渡口的旧气味。要不你来替我做个保？」",
      "speaker": "老渡",
      "say": "旧约只认押物和还期。空口说好话，阴差不会认。",
      "causal": {
        "who": "摆渡人老渡不想让阴差把活人拖下水；阴差按旧约要收魂抵船钱。",
        "whyNow": "河面起雾，雾散前阴差就要开船，过了雾就再没法改渡簿。",
        "whyYou": "老渡闻出你身上有渡口旧约的气味，知道你能在渡簿上作保。",
        "nextStep": "若没人作保，阴差会把乘客的魂记进渡簿，老渡这个月的船钱也要被扣。",
        "time": "河面起雾，雾散前一刻",
        "spot": "ferry",
        "evidence": [
          "渡簿上未干的墨迹",
          "乘客钱袋底只剩一枚生锈铜钱"
        ],
        "refuse": "阴差把乘客的魂记进渡簿，古渡的灯灭了一夜，活人乘客再不敢走这条水路。"
      },
      "roles": [
        {
          "id": "laodu",
          "name": "老渡",
          "role": "奈何古渡摆渡人"
        },
        {
          "id": "hq_ghost",
          "name": "阴差",
          "role": "渡口阴差"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道黄泉的渡簿从不写废话：押物、还期、作保人，少一样都不作数。老渡让你作保，是把半个身家押在你身上。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "seal.returned"
          },
          "body": "古渡的船头挂着一块旧匾，阴差看了一眼匾上的印，语气比方才缓了些：「既是渡口认下的人，那就听你说一句。」"
        },
        {
          "id": "v_world",
          "when": {
            "world": "huangquan"
          },
          "body": "若在幽冥黄泉界，渡口只认旧约与押物；替人垫船钱要当面写清还期，否则账会落到自己头上。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "替乘客垫上船钱，在渡簿上写清还期",
          "hint": "垫钱作保",
          "approach": "favor",
          "outcome": "你把灵石按在渡簿上，又请老渡写清还期。阴差收了押物，在渡簿上按了半个指印：人过去了，账记在你名下，下月十五前要见着。",
          "fx": {
            "stones": -5,
            "good": 3
          },
          "costs": [
            "灵石 -5",
            "下月要收账"
          ],
          "months": 1,
          "factTypes": [
            "world.huangquan.favor"
          ],
          "followUp": {
            "id": "c_world_huangquan_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "翻渡簿旧页，查这名乘客是否已在别处付过船钱",
          "hint": "查旧账",
          "approach": "evidence",
          "outcome": "渡簿旧页里夹着一张褪色的收据，三年前这名乘客的家人替他付过一次渡资，只是阴差换了班没对上。老渡把收据拍在船头，阴差沉默片刻，划掉了那条欠账。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "欠老渡一个人情"
          ],
          "months": 1,
          "factTypes": [
            "world.huangquan.evidence"
          ]
        },
        {
          "id": "ch2",
          "label": "接过竹篙，亲自把船撑过雾去",
          "hint": "撑船渡人",
          "approach": "strength",
          "outcome": "你接过竹篙，船底擦着忘川水声往雾里走。阴差在船头站了一路，没再提魂抵的事，只在靠岸时把一枚旧铜钱丢进你掌心：「这一趟，算你撑的。」",
          "fx": {
            "hp": -2,
            "insight": 1
          },
          "costs": [
            "气血 -2",
            "沾上忘川水气"
          ],
          "months": 1,
          "factTypes": [
            "world.huangquan.strength"
          ]
        },
        {
          "id": "ch3",
          "label": "把竹篙放回船头，退出渡口",
          "hint": "不沾黄泉账",
          "approach": "exit",
          "outcome": "你退后两步，把位置让给阴差。雾合上来时，船头的灯灭了一盏。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.huangquan.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_taichu_life",
      "title": "屋脊上的残诏",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "taichu",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "taichu"
        }
      ],
      "text": "太初帝城旧巷，一片残诏从半空落下来，正好压在阿诏家的屋脊上。帝卫已经堵了巷口，说私藏帝诏要收屋拿人。\n\n阿诏抱着孩子站在门内，不敢去碰那片诏。她看见你从巷外走来，急声说：「那片诏上没有落款，可帝卫说只要落在谁家屋顶就是谁的罪。」",
      "speaker": "阿诏",
      "say": "我们连诏上写的什么都不敢看。你识字吗？",
      "causal": {
        "who": "旧巷住户阿诏想保住屋子；帝卫想收屋交差，顺便找出残诏的来路。",
        "whyNow": "帝卫给了半个时辰搬东西，时辰一到就封屋。",
        "whyYou": "阿诏看见你从巷外进来，不像帝卫的人，又敢抬头看那片残诏。",
        "nextStep": "若没人管，帝卫会拆屋取诏，阿诏一家被赶去城外废坊。",
        "time": "半个时辰内",
        "spot": "home",
        "evidence": [
          "残诏边缘没有帝庭落款",
          "屋脊瓦片上有新踩的泥印"
        ],
        "refuse": "帝卫拆了半间屋取走残诏，阿诏一家搬去城外废坊，旧巷被封了三日。"
      },
      "roles": [
        {
          "id": "azhao",
          "name": "阿诏",
          "role": "旧巷住户"
        },
        {
          "id": "tc_guard",
          "name": "帝卫",
          "role": "守诏帝卫"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "帝城的规矩你听过：有落款的诏是律令，没落款的诏只是一张能压死人的旧纸。帝卫未必不知道，只是他们需要一个能交差的屋顶。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:evidence"
          },
          "body": "你之前在帝城查过残诏来路，帝卫里有人认得你的脸。领头的帝卫没有立刻拔刀，只把手按在诏角上等你开口。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "taichu"
          },
          "body": "若在太初帝界，残诏的落款比真伪更要紧；帝卫要的是能交差的诏文，旧巷的人只求屋檐别被拆。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "搬梯上屋，把残诏的落款处拓给巷里人看",
          "hint": "拓诏验款",
          "approach": "evidence",
          "outcome": "你踩着梯子把残诏翻过来，落款处只有半枚被水泡开的私印，分明是旧宫流出来的废纸。巷里人一片哗然，帝卫不好当众拆屋，只把残诏收走，临走记下了你的脸。",
          "fx": {
            "insight": 2
          },
          "costs": [
            "帝卫记下你的脸"
          ],
          "months": 1,
          "factTypes": [
            "world.taichu.evidence"
          ],
          "followUp": {
            "id": "c_world_taichu_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "去旧宫找守诏老吏作保，先把拆屋的事压下来",
          "hint": "请老吏作保",
          "approach": "favor",
          "outcome": "守诏老吏拄杖来到旧巷，看了一眼残诏便说是旧宫废纸，作保让阿诏一家留下。老吏走时低声说：「今日这个保，往后你要还我一次。」",
          "fx": {
            "good": 3
          },
          "costs": [
            "欠老吏一个人情"
          ],
          "months": 1,
          "factTypes": [
            "world.taichu.favor"
          ]
        },
        {
          "id": "ch2",
          "label": "把残诏揭下来扔进巷口火盆，让他们无诏可取",
          "hint": "烧诏了事",
          "approach": "strength",
          "outcome": "你一把揭下残诏丢进火盆，纸灰被风卷上屋脊。帝卫愣了一瞬，随即拔刀围上来。阿诏一家趁乱退回屋里，你肩头挨了一刀，帝卫也把这条巷子记成了抗诏之地。",
          "fx": {
            "hp": -4,
            "atk": 1
          },
          "costs": [
            "气血 -4",
            "帝卫通缉"
          ],
          "months": 1,
          "factTypes": [
            "world.taichu.strength"
          ]
        },
        {
          "id": "ch3",
          "label": "把巷口让开，退出旧巷",
          "hint": "不沾帝诏事",
          "approach": "exit",
          "outcome": "你退到巷外，没再看那片残诏。半个时辰后，旧巷传来拆瓦的声响。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.taichu.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_wugou_life",
      "title": "夜门前的药篮",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "wugou",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "wugou"
        }
      ],
      "text": "无垢莲城的夜门提前落了锁。药堂药师阿净提着药篮站在门内，篮里是给城外病人配的素药。守门僧说戒律不许夜出，阿净却说城外有人等不到天亮。\n\n她看见你从佛塔方向来，把药篮往身后藏了藏，又低声问：「你能替我走一趟吗？或者……帮我跟守门僧讲清，这药不是破戒。」",
      "speaker": "阿净",
      "say": "药是救人的，可戒律只看见我夜里出门。",
      "causal": {
        "who": "药师阿净想把药送出城；守门僧守着夜门戒律，不敢私自放行。",
        "whyNow": "城外病人今夜断药，天亮前不送去就撑不过去。",
        "whyYou": "阿净见你从佛塔方向来，身上没有戒律堂的香牌，又不像坏人。",
        "nextStep": "若没人帮，阿净会自己翻墙出城，被戒律堂记过，药也可能被扣下。",
        "time": "夜门落锁后，天亮前",
        "spot": "clinic",
        "evidence": [
          "药篮里还温着的药包",
          "城外病人托人带来的空药碗"
        ],
        "refuse": "阿净被戒律堂记过，药篮扣在门房，城外病人多熬了一夜。"
      },
      "roles": [
        {
          "id": "ajing",
          "name": "阿净",
          "role": "莲城药堂药师"
        },
        {
          "id": "wg_gate",
          "name": "守门僧",
          "role": "夜门守门僧"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道莲城的戒律不是坏心：夜门一开，香客与病人混在一起，出了事谁也担不起。守门僧要的不是道理，是一个能向戒律堂交代的说法。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "winter"
          },
          "body": "冬夜风硬，药篮里的热气在篮盖上凝成一层白雾。守门僧看了一眼那层雾，握着门闩的手松了松。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "wugou"
          },
          "body": "若在无垢佛界，戒律堂的夜门一关，城外病人就得熬到天亮；送药的人得先把因果写清。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "替阿净抄一卷药师愿文，请守门僧按旧例放行",
          "hint": "抄愿文",
          "approach": "favor",
          "outcome": "你在门房抄完愿文，写明药是施给城外病人、出了事由你与阿净同担。守门僧看完，把门闩抬起半尺：药篮过去了，你的名字也留在了戒律堂的愿文册上。",
          "fx": {
            "good": 3,
            "insight": 1
          },
          "costs": [
            "愿文册记名"
          ],
          "months": 1,
          "factTypes": [
            "world.wugou.favor"
          ],
          "followUp": {
            "id": "c_world_wugou_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "翻药方与戒律旧例，找出允许夜送疫药的条文",
          "hint": "查旧例",
          "approach": "evidence",
          "outcome": "药堂旧柜里压着一卷泛黄的戒律附例：疫病流行时，药师可持药堂印夜出，只需次日补录。你把附例摊在门房，守门僧合掌让了路。",
          "fx": {
            "insight": 2
          },
          "costs": [
            "欠药堂一次补录"
          ],
          "months": 1,
          "factTypes": [
            "world.wugou.evidence"
          ]
        },
        {
          "id": "ch2",
          "label": "配一味安神的素药，让守门僧先尝一口再开门",
          "hint": "以药取信",
          "approach": "craft",
          "outcome": "你借药堂的炉子配了一小碗安神素药，药香清而不腻。守门僧尝了一口，沉默片刻，亲手开了侧门。阿净提着药篮出去时，天边已经泛白。",
          "fx": {
            "good": 2
          },
          "costs": [
            "耗去半炉药材"
          ],
          "months": 1,
          "factTypes": [
            "world.wugou.craft"
          ]
        },
        {
          "id": "ch3",
          "label": "把路让开，转身离开夜门",
          "hint": "不沾戒律事",
          "approach": "exit",
          "outcome": "你没有接药篮。走出莲城夜门时，身后的门闩又落了回去。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.wugou.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_jiashi_life",
      "title": "编号牌",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "jiashi",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "jiashi"
        }
      ],
      "text": "铁壁据点的安检灯忽然转红。拾荒者阿零被两台巡逻机甲堵在棚屋门口，手里还攥着一枚旧军团编号牌——那是他从废铁堆里拆出来的，牌上的号码已经注销。\n\n阿零不敢把牌丢下，怕机甲把他当成偷牌的人。他看见你从废铁荒原方向回来，急声说：「帮我把牌上的号改掉，或者帮我跟据点说清楚都行。」",
      "speaker": "阿零",
      "say": "我只是想换几块灵石，没想偷军团的东西。",
      "causal": {
        "who": "拾荒者阿零想保住自己不被机甲带走；据点安检要按编号抓人。",
        "whyNow": "安检灯已红，机甲三十息内就会开火。",
        "whyYou": "阿零见你从荒原回来，身上没有军团编号，也没有据点安检的记名。",
        "nextStep": "若没人管，机甲会把阿零押进禁械区，编号牌被收走，棚屋被清空。",
        "time": "安检灯转红后三十息",
        "spot": "market",
        "evidence": [
          "编号牌背面有新撬痕",
          "棚屋地上散着刚拆下的废铁"
        ],
        "refuse": "机甲把阿零押走，棚屋被贴封条，据点夜查加严了一轮。"
      },
      "roles": [
        {
          "id": "aling",
          "name": "阿零",
          "role": "据点拾荒者"
        },
        {
          "id": "js_mech",
          "name": "巡逻机甲",
          "role": "巡逻机甲"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道据点的编号牌认的是登记，不是人。牌上的号注销了，就算阿零浑身是嘴也说不清。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:craft"
          },
          "body": "你之前帮据点改过一件旧机括，安检官认得你的手艺。红灯还亮着，但机甲没有立刻举枪。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "jiashi"
          },
          "body": "若在机甲残界，编号大过人情；巡逻机甲只认牌子，棚屋里的旧牌一旦对不上，就会被当成入侵者。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把编号牌按在烙铁上改掉末两位，再塞回废铁堆",
          "hint": "改编号",
          "approach": "craft",
          "outcome": "你把编号牌按在棚屋的烙铁上，末两位数字被改成废铁堆里另一批旧牌号。安检灯闪了两下，转回绿色。阿零瘫坐在地，手里只剩一层烫红的指印。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "烫伤手指",
            "据点会查这批旧牌"
          ],
          "months": 1,
          "factTypes": [
            "world.jiashi.craft"
          ],
          "followUp": {
            "id": "c_world_jiashi_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "去黑匣黑市买一枚合法旧牌，换下阿零手里的注销牌",
          "hint": "买旧牌",
          "approach": "trade",
          "outcome": "黑匣摊主收了你六枚灵石，递来一枚磨得发亮的旧牌。阿零把注销牌交出去时手还在抖。机甲扫过新牌，退了半步。",
          "fx": {
            "stones": -6
          },
          "costs": [
            "灵石 -6",
            "黑市记下这笔买卖"
          ],
          "months": 1,
          "factTypes": [
            "world.jiashi.trade"
          ]
        },
        {
          "id": "ch2",
          "label": "拆下棚屋门口那台旧机括的识别线圈，先让机甲瞎一阵",
          "hint": "拆识别圈",
          "approach": "strength",
          "outcome": "你拆下旧机括的识别线圈，往机甲脚边一扔。两台机甲同时转向线圈，阿零抱着牌从侧巷钻了出去。等机甲回神，棚屋门口只剩一截冒烟的铜线。",
          "fx": {
            "hp": -2
          },
          "costs": [
            "气血 -2",
            "据点记下破坏"
          ],
          "months": 1,
          "factTypes": [
            "world.jiashi.strength"
          ]
        },
        {
          "id": "ch3",
          "label": "退回废铁荒原，不碰据点的事",
          "hint": "不沾机甲事",
          "approach": "exit",
          "outcome": "你转身往荒原走。身后传来机甲开火的声响，你没有回头。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.jiashi.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_mofa_life",
      "title": "逾期的禁书",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "mofa",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "mofa"
        }
      ],
      "text": "星塔浮城的借书廊里，书灵把一本禁书推回学徒阿墨面前。书页已经逾期三日，按契约要收走他一段记忆。\n\n阿墨脸色发白，却说书不是他弄丢的——书页里夹着一张借阅签，签上的名字被墨涂掉了。他看见你从星轨观测台方向下来，低声说：「你能帮我答书谜吗？或者……帮我看看这张签。」",
      "speaker": "阿墨",
      "say": "我记得借书那天签上还有另一个名字。可书灵只认签，不认人。",
      "causal": {
        "who": "学徒阿墨想保住记忆并查清被涂掉的借阅人；书灵按契约要收记忆抵债。",
        "whyNow": "书灵已经翻开契约册，日落后就要执行。",
        "whyYou": "阿墨见你从观测台方向来，身上没有学院的借书印记，书灵不会防你。",
        "nextStep": "若没人管，书灵会收走阿墨一段记忆，涂掉的名字从此没人再查。",
        "time": "日落前一个时辰",
        "spot": "school",
        "evidence": [
          "借阅签上被涂掉的名字",
          "禁书扉页有新撕的目录角"
        ],
        "refuse": "书灵收走阿墨一段记忆，借书廊把逾期记录挂了出来，阿墨从此不记得自己借过那本书。"
      },
      "roles": [
        {
          "id": "amo",
          "name": "阿墨",
          "role": "浮城学徒"
        },
        {
          "id": "mf_spirit",
          "name": "书灵",
          "role": "借书廊书灵"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道星塔的契约从不写多余的字：逾期收记忆，书损补书，人逃则记名。书灵只是照章办事，真正该找的是涂掉名字的人。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "autumn"
          },
          "body": "秋夜的星塔浮城飘着旧纸味，书灵翻页时带起一阵细尘。它似乎也察觉借阅签上的墨迹不对，翻页的速度慢了下来。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "mofa"
          },
          "body": "若在浮空魔法学院，借书契约高于血脉；书灵要收的记忆说收就收，想赖账得先找到契约里的漏洞。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "翻禁书目录与借阅签，查被涂掉的名字原来是谁",
          "hint": "查借阅签",
          "approach": "evidence",
          "outcome": "你把借阅签对着灯看，涂墨下透出半个学院印记，正是借书廊管事自己的签。书灵翻到那一页，停住了。阿墨的记忆保住了，管事的名声却悬了起来。",
          "fx": {
            "insight": 2
          },
          "costs": [
            "得罪借书廊管事"
          ],
          "months": 1,
          "factTypes": [
            "world.mofa.evidence"
          ],
          "followUp": {
            "id": "c_world_mofa_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "按禁书扉页的目录角，替阿墨把书页补抄完整",
          "hint": "补抄书页",
          "approach": "craft",
          "outcome": "你借了书廊的纸笔，照着目录把撕掉的几页补抄完整。书灵逐页验过，认定书已无缺，只扣了阿墨一个月的借书额度。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "耗去半夜抄书"
          ],
          "months": 1,
          "factTypes": [
            "world.mofa.craft"
          ]
        },
        {
          "id": "ch2",
          "label": "拿灵石替阿墨垫付逾期罚金，先把记忆留住",
          "hint": "垫罚金",
          "approach": "trade",
          "outcome": "你把灵石放在契约册上，书灵数了两遍，合上册子。阿墨松了口气，却盯着那张借阅签没说话——被涂掉的名字还在。",
          "fx": {
            "stones": -7
          },
          "costs": [
            "灵石 -7"
          ],
          "months": 1,
          "factTypes": [
            "world.mofa.trade"
          ]
        },
        {
          "id": "ch3",
          "label": "把禁书推回书灵面前，转身离开借书廊",
          "hint": "不沾契约事",
          "approach": "exit",
          "outcome": "你没有碰那本书。走出借书廊时，身后传来书灵翻页的声音。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.mofa.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_honghuang_life",
      "title": "裂开的骨牌",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "honghuang",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "honghuang"
        }
      ],
      "text": "补天遗城西口的石墙上，阿骨把一枚裂开的骨牌举给族人看。骨牌上的兽纹断成两截，他说兽潮七日内会到，族人却嫌他吓人，只肯加固自家门前的半段墙。\n\n阿骨看见你从凶兽荒原回来，鞋底还沾着荒原的红土，便拦住你：「你去过荒原，你告诉他们，兽迹是不是真的。」",
      "speaker": "阿骨",
      "say": "骨牌裂了，兽迹是真的。可他们只信自己门前那半段墙。",
      "causal": {
        "who": "刻牌人阿骨想说服族人提前迁走或加固西墙；族人怕误了秋收，不肯动。",
        "whyNow": "骨牌裂纹只剩七日，兽群已在荒原深处集结。",
        "whyYou": "阿骨见你从荒原回来，鞋底有新鲜兽迹红土，族人会信亲眼见过的人。",
        "nextStep": "若没人帮，兽潮会从西口撞进来，族人只能各自逃命。",
        "time": "兽潮前七日",
        "spot": "city",
        "evidence": [
          "骨牌裂纹里的新兽血",
          "荒原红土上成片的蹄印"
        ],
        "refuse": "西墙只加固了半段，兽潮撞开缺口，补天遗城西口塌了三间石屋。"
      },
      "roles": [
        {
          "id": "agu",
          "name": "阿骨",
          "role": "补天遗城刻牌人"
        },
        {
          "id": "hh_elder",
          "name": "遗城族老",
          "role": "族老"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道洪荒凶界的兽潮从不跟人讲价：骨牌裂一道，荒原上的蹄印就密一层。族老不是不信，是秋收的粮还没入仓。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:strength"
          },
          "body": "你之前在荒原与凶兽交过手，身上带着兽血气味。族老看见你腰间的旧伤，终于肯让阿骨把话说完。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "honghuang"
          },
          "body": "若在洪荒凶界，兽潮不与人讲价；遗城的人信石墙也信骨牌，要劝人搬走，得先拿出看得见的兽迹。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "带族老去荒原边看蹄印，把兽群来的方向指清楚",
          "hint": "带看兽迹",
          "approach": "evidence",
          "outcome": "你带族老走到荒原边，红土上的蹄印一路压到西墙缺口。族老蹲下摸了摸土，脸色变了，当场让人把西墙的石头全搬出来。",
          "fx": {
            "good": 4
          },
          "costs": [
            "耗去半日脚程"
          ],
          "months": 1,
          "factTypes": [
            "world.honghuang.evidence"
          ],
          "followUp": {
            "id": "c_world_honghuang_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "劝阿骨先带老弱搬去补天旧坛，留下的人守西墙",
          "hint": "先迁老弱",
          "approach": "migrate",
          "outcome": "阿骨挨家挨户劝，先送走老人孩子，留下青壮守西墙。族人嘴上骂他多事，脚却都往旧坛方向去了。西口少了一半人，墙却修得比先前快。",
          "fx": {
            "good": 3
          },
          "costs": [
            "欠旧坛一份安顿"
          ],
          "months": 1,
          "factTypes": [
            "world.honghuang.migrate"
          ]
        },
        {
          "id": "ch2",
          "label": "搬起西墙角的补天残石，把缺口先堵上",
          "hint": "搬石堵口",
          "approach": "strength",
          "outcome": "你扛起那块最重的补天残石，一步步挪到西墙缺口。石头落地时震得墙灰直掉，阿骨愣了一瞬，随即招呼族人一起搬。西墙在天黑前合上了大半。",
          "fx": {
            "hp": -4
          },
          "costs": [
            "气血 -4",
            "筋骨酸痛"
          ],
          "months": 1,
          "factTypes": [
            "world.honghuang.strength"
          ]
        },
        {
          "id": "ch3",
          "label": "把荒原的消息带到为止，转身离开遗城",
          "hint": "不沾兽潮事",
          "approach": "exit",
          "outcome": "你把荒原所见说完就走了。七日后兽潮是否真来，你没有再打听。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.honghuang.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_wudao_life",
      "title": "被收走的名帖",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "wudao",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "wudao"
        }
      ],
      "text": "天阶武城的伤药堂里，陪练阿拳左手吊着布带。武盟执事把一张擂台名帖拍在桌上，说他伤后连输三场，按规矩收回名帖，往后不准再上试炼荒原。\n\n阿拳没去抢名帖，只看着自己缠布的手：「我替人接了三十场，赢了二十六场。那三场是替武盟少主挡的，现在倒成了我丢人的证据。」他抬头看你：「你能替我接一场吗？或者帮我把话说明白。」",
      "speaker": "阿拳",
      "say": "我不怕输，怕的是他们把我的名字抹了，还说是公平。",
      "causal": {
        "who": "陪练阿拳想保住擂台名帖；武盟执事要按规矩收帖立威。",
        "whyNow": "今日傍晚武盟要张贴新榜，名帖一收就再拿不回来。",
        "whyYou": "阿拳见你从试炼荒原方向来，手上没有武盟的弟子牌，执事不会防你。",
        "nextStep": "若没人管，阿拳的名帖会被贴上新榜除名，伤药堂也会少一个肯替人接拳的陪练。",
        "time": "傍晚贴榜前",
        "spot": "clinic",
        "evidence": [
          "名帖背面记着三十场战绩",
          "阿拳左手的旧伤是替人挡拳留下的"
        ],
        "refuse": "阿拳被除名，伤药堂贴出「不接外客」的条子，武城陪练行当人人自危。"
      },
      "roles": [
        {
          "id": "aquan",
          "name": "阿拳",
          "role": "武城陪练"
        },
        {
          "id": "wd_elder",
          "name": "武盟执事",
          "role": "武盟执事"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道武城的规矩：名帖只认战绩，不认替谁挡过拳。阿拳要保住名字，得拿出能堵住执事嘴的东西。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:favor"
          },
          "body": "你之前在武城替人作过保，执事认得你的名字。他把名帖按住没走，等你先开口。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "wudao"
          },
          "body": "若在武道天阶，擂台名帖就是脸面；伤药堂的老拳师肯作保，但伤后的名声得靠真拳打回来。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "翻名帖背面的战绩与替拳记录，把三场旧账摊给执事看",
          "hint": "查战绩",
          "approach": "evidence",
          "outcome": "名帖背面记着每一场替谁接拳，三场败绩旁边都写着「替少主挡拳」。围观武修越看越静，执事脸色一阵青一阵白，最终把名帖留在了桌上。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "得罪武盟少主"
          ],
          "months": 1,
          "factTypes": [
            "world.wudao.evidence"
          ],
          "followUp": {
            "id": "c_world_wudao_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "请伤药堂老拳师出面作保，替阿拳把伤后复榜说清",
          "hint": "请老拳师",
          "approach": "favor",
          "outcome": "老拳师拄着拐杖来到堂前，只说了一句「他替我接过三拳」，执事便不好再收帖。老拳师走时拍了拍你的肩：「武城的人情，一顿酒就能还。」",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠老拳师一顿酒"
          ],
          "months": 1,
          "factTypes": [
            "world.wudao.favor"
          ]
        },
        {
          "id": "ch2",
          "label": "替阿拳上擂台接一场，赢回他的名帖",
          "hint": "替他接拳",
          "approach": "strength",
          "outcome": "你替阿拳上了擂台，对手是武盟新收的弟子。三招过后你站稳了，对方自己退了一步。名帖保住了，武盟却把你的名字记进了下一轮擂台榜。",
          "fx": {
            "hp": -4,
            "atk": 1
          },
          "costs": [
            "气血 -4",
            "上擂台榜"
          ],
          "months": 1,
          "factTypes": [
            "world.wudao.strength"
          ]
        },
        {
          "id": "ch3",
          "label": "把名帖留在桌上，走出伤药堂",
          "hint": "不沾武盟事",
          "approach": "exit",
          "outcome": "你没有碰那张名帖。走出伤药堂时，身后传来执事贴榜的刷浆声。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.wudao.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_shikong_life",
      "title": "多收的一天",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "shikong",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "shikong"
        }
      ],
      "text": "时序驿站的柜台前，旅客阿时把房钱袋往桌上一倒。他原本只住一晚，店家却收了两天寿元，说驿站的钟慢了一刻，按旧例要补。\n\n阿时指着墙上的钟：「钟慢了，凭什么算我的？」店家不肯松口。阿时看见你从错时荒原方向来，知道你不是驿站的人，便低声说：「你能帮我看一眼那口钟吗？」",
      "speaker": "阿时",
      "say": "我不是付不起，是不想不明不白少活一天。",
      "causal": {
        "who": "旅客阿时想讨回多收的一天寿元；驿站店家按钟面收房钱，不肯认钟慢。",
        "whyNow": "驿站每日申时对一次账，过了申时这一笔就入了旧账。",
        "whyYou": "阿时见你从荒原方向来，不是驿站伙计，也不会替店家说话。",
        "nextStep": "若没人管，阿时会认下这笔账，驿站的钟照旧慢一刻。",
        "time": "申时对账前",
        "spot": "inn",
        "evidence": [
          "墙上铜钟的刻度比标准时慢一刻",
          "账本上今日多记了一笔房钱"
        ],
        "refuse": "阿时认下多收的一天寿元，驿站把「钟慢补钱」写进了新规。"
      },
      "roles": [
        {
          "id": "ashi",
          "name": "阿时",
          "role": "过路旅客"
        },
        {
          "id": "sk_keeper",
          "name": "驿站店家",
          "role": "时序驿站店家"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道时序驿站靠钟声吃饭：钟慢一刻，账就能多记一天。店家未必是坏心，只是旧例没人较真，就成了规矩。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:evidence"
          },
          "body": "你之前在驿站查过一笔旧账，店家见你进门，脸色先紧了一下，把账本往柜台里推了推。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "shikong"
          },
          "body": "若在时空残界，驿站按标准时记账；多记一天房钱，在别处是小事，在这里会让人误了下一程。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把铜钟与标准时对一遍，把多记的那一笔指给店家看",
          "hint": "对钟查账",
          "approach": "evidence",
          "outcome": "你借来驿站的标准沙漏，当着众人把铜钟对了一遍。钟面确实慢了一刻，账本上那笔多记的房钱也露了出来。店家退了寿元，脸色却不太好看。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "店家记下你的脸"
          ],
          "months": 1,
          "factTypes": [
            "world.shikong.evidence"
          ],
          "followUp": {
            "id": "c_world_shikong_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "拿一小撮时砂替阿时抵掉多收的那一天",
          "hint": "时砂抵账",
          "approach": "trade",
          "outcome": "你把一小撮时砂放在柜台上，店家拿镊子夹起看了看，点头把多记的那笔划掉。阿时松了口气，却问你：「这时砂，我以后怎么还你？」",
          "fx": {
            "stones": -4
          },
          "costs": [
            "灵石 -4",
            "阿时欠你一份情"
          ],
          "months": 1,
          "factTypes": [
            "world.shikong.trade"
          ]
        },
        {
          "id": "ch2",
          "label": "拨正铜钟的指针，让驿站按新刻度重新对账",
          "hint": "拨钟对时",
          "approach": "craft",
          "outcome": "你踩着凳子拨正铜钟指针，钟声在驿站里响了一下，比平日清亮。店家重新对账，把今日多收的房钱都退了出来，只是钟后的旧齿轮也松了。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "旧齿轮松动"
          ],
          "months": 1,
          "factTypes": [
            "world.shikong.craft"
          ]
        },
        {
          "id": "ch3",
          "label": "把房钱袋推回阿时手边，离开驿站",
          "hint": "不沾驿站账",
          "approach": "exit",
          "outcome": "你没有去看那口钟。走出驿站时，申时的钟声刚好响过。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.shikong.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_haiyang_life",
      "title": "卡在荒礁的渔船",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "haiyang",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "haiyang"
        }
      ],
      "text": "听潮海城的码头边，船主阿潮望着退潮后的荒礁直跺脚。他的渔船卡在沉船荒礁间，船底漏了水，伙计说船板下面一直有东西在敲。\n\n阿潮舍不得船舱里那批沉船货，想等下一次涨潮再拖。他看见你从古殿旧祭坛方向回来，便问：「你懂船吗？或者帮我看看，那敲船板的到底是什么？」",
      "speaker": "阿潮",
      "say": "货还能捞，可船要是沉了，一家人的饭碗就没了。",
      "causal": {
        "who": "船主阿潮想保住船和沉船货；伙计怕船底的东西是水鬼，想立刻弃船。",
        "whyNow": "下一次涨潮在明早，潮水一涨荒礁就会把船卡死。",
        "whyYou": "阿潮见你从旧祭坛方向回来，懂潮汐又不像海城税吏，愿意听你说一句。",
        "nextStep": "若没人管，阿潮会硬等涨潮，船底破口扩大，连人带货一起陷在荒礁里。",
        "time": "明早涨潮前",
        "spot": "wild",
        "evidence": [
          "船底破口边缘有新撬痕",
          "伙计听见的敲击声每隔一刻响一次"
        ],
        "refuse": "潮水涨起，渔船卡死在荒礁，阿潮欠下修船债，荒礁被划为禁航。"
      },
      "roles": [
        {
          "id": "achao",
          "name": "阿潮",
          "role": "听潮海城船主"
        },
        {
          "id": "hy_mate",
          "name": "阿潮的伙计",
          "role": "船上伙计"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道海城的潮水不等人：退潮时露出的荒礁，涨潮时就是一张合上的嘴。阿潮舍不得货，可船底那道口子拖不到明早。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "autumn"
          },
          "body": "秋潮比平日急，荒礁边的水线已经漫过船底第一道接缝。阿潮的伙计脸色越来越白，手里的木桨一直没放下。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "haiyang"
          },
          "body": "若在海洋残界，潮汐不等人；船底破口和沉船旧契都得赶在退潮前查清，否则连人带船都会被拖走。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "下水摸清船底破口，先替阿潮把漏处堵住",
          "hint": "下水堵漏",
          "approach": "craft",
          "outcome": "你潜入船底，发现破口是被沉船铁锚划开的，敲船板的声音只是松脱的锚链。你从船板下塞进一块旧布和木楔，破口暂时堵住了。阿潮咬咬牙，决定先把船拖回港。",
          "fx": {
            "hp": -3,
            "insight": 1
          },
          "costs": [
            "气血 -3"
          ],
          "months": 1,
          "factTypes": [
            "world.haiyang.craft"
          ],
          "followUp": {
            "id": "c_world_haiyang_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "查荒礁潮汐与沉船旧契，把船货的归属先说清",
          "hint": "查沉船契",
          "approach": "evidence",
          "outcome": "海城旧契里记着这艘沉船是无主货，捞起来也要先报港。阿潮听完，决定先把船拖回港再报货——货少赚些，人船都能保住。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "少赚一笔沉船货"
          ],
          "months": 1,
          "factTypes": [
            "world.haiyang.evidence"
          ]
        },
        {
          "id": "ch2",
          "label": "雇两条港边小船，趁退潮把渔船拖出荒礁",
          "hint": "雇船拖船",
          "approach": "trade",
          "outcome": "你拿灵石雇了两条小船，几根缆绳一起用力，把渔船从荒礁缝里拖了出来。船底还在漏水，但总算赶在涨潮前回了港。阿潮把船舱里最好的一坛酒塞给你。",
          "fx": {
            "stones": -6
          },
          "costs": [
            "灵石 -6"
          ],
          "months": 1,
          "factTypes": [
            "world.haiyang.trade"
          ]
        },
        {
          "id": "ch3",
          "label": "把潮汐说完就离开码头",
          "hint": "不沾海城事",
          "approach": "exit",
          "outcome": "你没有上船。走出码头时，潮水已经开始往回涨。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.haiyang.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_xuwang_life",
      "title": "被扣下的半张面具",
      "kind": "conflict",
      "tags": [
        "world",
        "local",
        "xuwang",
        "conflict"
      ],
      "requires": [
        {
          "type": "world",
          "id": "xuwang"
        }
      ],
      "text": "镜城出城的闸口前，住户阿镜被守门人拦下。她脸上的半张面具被幻面贩子扣了去，没有面具，守门人不认她的脸，也不让她出城。\n\n阿镜指着幻面黑市的方向：「那面具是我娘留下的旧物，贩子说拿十枚灵石才肯还。可我连出城做工都出不去。」她看见你从碎镜荒原方向来，低声问：「你能帮我把面具要回来吗？」",
      "speaker": "阿镜",
      "say": "镜城的人只认面具不认脸。面具没了，我连自己是谁都说不清。",
      "causal": {
        "who": "镜城住户阿镜想赎回被扣的旧面具；幻面贩子想拿面具换高价。",
        "whyNow": "今日是镜城出城做工登记的最后一日，错过就要等下月。",
        "whyYou": "阿镜见你从碎镜荒原回来，不是镜城守门人，也不像贩子的同伙。",
        "nextStep": "若没人管，阿镜会被记成无面人，困在镜城，旧面具也会被贩子转卖。",
        "time": "出城登记截止前",
        "spot": "market",
        "evidence": [
          "闸口登记册上阿镜的名字被划了红圈",
          "贩子摊上挂着半张旧面具"
        ],
        "refuse": "阿镜被记成无面人，困在镜城；幻面贩子把旧面具转卖给了外乡客。"
      },
      "roles": [
        {
          "id": "ajing2",
          "name": "阿镜",
          "role": "镜城住户"
        },
        {
          "id": "xw_peddler",
          "name": "幻面贩子",
          "role": "幻面黑市贩子"
        }
      ],
      "cooldown": 24,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道镜城的规矩：面具是脸，也是路引。贩子扣下面具，就是要逼阿镜拿高价来赎。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "winter"
          },
          "body": "冬日的镜城街面结着薄霜，闸口的倒影被踩得七零八落。阿镜说话时呼出白气，手里一直攥着登记用的旧木牌。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "xuwang"
          },
          "body": "若在虚妄残界，面具比脸更真；守镜人只认旧规矩，黑市贩子却只认谁先露怯。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "去黑市摊前当众照镜验真，让贩子自己露馅",
          "hint": "照镜验真",
          "approach": "evidence",
          "outcome": "你借来闸口的铜镜往摊前一照，贩子身后的倒影与面具上的纹路对不上——那面具果然是旧物，不是他说的新货。围观的人一多，贩子只好把面具还了回来。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "贩子记下你的脸"
          ],
          "months": 1,
          "factTypes": [
            "world.xuwang.evidence"
          ],
          "followUp": {
            "id": "c_world_xuwang_follow",
            "delayMonths": 2
          }
        },
        {
          "id": "ch1",
          "label": "拿灵石把面具赎回来，先让阿镜赶上出城登记",
          "hint": "赎面具",
          "approach": "trade",
          "outcome": "你把灵石放在摊上，贩子数了两遍，把半张旧面具推了过来。阿镜戴上面具，闸口的守门人看了她一眼，终于放行。",
          "fx": {
            "stones": -8
          },
          "costs": [
            "灵石 -8"
          ],
          "months": 1,
          "factTypes": [
            "world.xuwang.trade"
          ]
        },
        {
          "id": "ch2",
          "label": "照镜城的旧规矩，请守镜人出来验面具归属",
          "hint": "请守镜人",
          "approach": "favor",
          "outcome": "守镜人慢吞吞走到摊前，只看了一眼面具背面的刻痕，便说这是阿镜娘亲的旧物。贩子不敢再争，面具回到了阿镜手里。守镜人走时看了你一眼：「镜城的人情，要用真话还。」",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠守镜人一句真话"
          ],
          "months": 1,
          "factTypes": [
            "world.xuwang.favor"
          ]
        },
        {
          "id": "ch3",
          "label": "把路让开，离开镜城闸口",
          "hint": "不沾镜城事",
          "approach": "exit",
          "outcome": "你没有去黑市。走出闸口时，身后传来守门人划掉名字的声音。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "world.xuwang.left"
          ]
        }
      ]
    },
    {
      "id": "c_world_qingming_follow",
      "title": "磨剑铺的旧账",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "qingming",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "qingming"
        }
      ],
      "text": "几日后，剑城磨剑铺门口多了一块新木牌：问剑日石筐当众验沙。阿砺托人带来一句话，说城卫没再为难外乡剑修，只是黑市摊主逢人便说你多管闲事。",
      "causal": {
        "who": "青冥剑界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "qingming_local",
          "name": "青冥剑界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "qingming"
          },
          "body": "若在青冥剑界，磨剑铺的木牌和石筐就是本地人的脸面；余波不会闹大，但黑市摊主会记很久。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把木牌扶正，顺手替阿砺把门口的石筐摆齐。",
          "hint": "收下余波",
          "approach": "favor",
          "outcome": "阿砺把最好的磨石塞给你，说往后你磨剑不收钱。",
          "fx": {
            "good": 1
          },
          "costs": [
            "耗去半日帮工"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，转身走出剑城巷口。身后磨剑铺的石筐轻轻碰了一声，很快又静下来。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_yaogu_follow",
      "title": "猎场边的兽皮",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "yaogu",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "yaogu"
        }
      ],
      "text": "三日后，猎场边栅栏上多了一张晒好的兽皮，旁边压着一小袋道果。阿鹿没露面，只在兽皮背面用炭画了个歪歪扭扭的谢字。",
      "causal": {
        "who": "万妖古界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "yaogu_local",
          "name": "万妖古界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "yaogu"
          },
          "body": "若在万妖古界，兽皮与新骨铃就是猎场的回话；妖庭不再提这户人，栅栏边的血迹也会慢慢风干。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把兽皮收下，又往栅栏上系了一枚新骨铃。",
          "hint": "收下余波",
          "approach": "favor",
          "outcome": "阿鹿远远朝你挥手，没敢走近妖庭的巡猎道。",
          "fx": {
            "good": 1
          },
          "costs": [
            "收下兽皮欠下回礼"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，顺着猎场小径走远。身后栅栏边的兽铃轻轻晃了一下，渐渐没了声息。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_xingxu_follow",
      "title": "改期的商队",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "xingxu",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "xingxu"
        }
      ],
      "text": "两日后，商队从星港回来，货箱完好，领队托人送来一小袋星砂。观星台把新的星轨图挂了出来，阿星在角落写了个小小的「校」字。",
      "causal": {
        "who": "星墟残界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "xingxu_local",
          "name": "星墟残界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "xingxu"
          },
          "body": "若在星墟残界，星砂倒回旧罐，星图上的乱线才算归位；观星台的人会把这次误期记进下一趟星轨。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把星砂倒进观星台的旧罐，星图上的乱流线又淡了一分。",
          "hint": "收下余波",
          "approach": "evidence",
          "outcome": "阿星说往后你来看星图，不用排队。",
          "fx": {
            "good": 1
          },
          "costs": [
            "耗去半夜校星"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，踏着星港旧道离开。身后观星台的铜盘还在慢慢转，星砂落在台面上，没人去扫。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_huangquan_follow",
      "title": "渡簿上的还期",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "huangquan",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "huangquan"
        }
      ],
      "text": "两日后，渡口的雾散了。老渡托阴差带来一句话：那笔船钱已经有人替你还上，渡簿上的名字划掉了。古渡的灯重新亮起来。",
      "causal": {
        "who": "幽冥黄泉界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "huangquan_local",
          "name": "幽冥黄泉界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "huangquan"
          },
          "body": "若在幽冥黄泉界，灯芯拨亮就是还了旧账；渡簿上那一行还期，阴差不会再追着念。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把灯芯拨亮，记下这份不声不响的还账。",
          "hint": "收下余波",
          "approach": "favor",
          "outcome": "老渡说下次你过河，船钱减半。",
          "fx": {
            "good": 1
          },
          "costs": [
            "欠下渡口一炷香"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，沿着忘川岸边走开。身后渡口的灯影晃了晃，很快被雾吞没。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_taichu_follow",
      "title": "旧巷的新瓦",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "taichu",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "taichu"
        }
      ],
      "text": "两日后，旧巷屋脊换了新瓦，阿诏在门口晒了一筐干菜。帝卫没再来拆屋，只是巷口多了个不起眼的记号。",
      "causal": {
        "who": "太初帝界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "taichu_local",
          "name": "太初帝界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "taichu"
          },
          "body": "若在太初帝界，墙上的记号抹掉，旧巷的瓦片压紧，帝卫才不会再拿残诏说事。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把记号抹掉，顺手帮阿诏把瓦片压紧。",
          "hint": "收下余波",
          "approach": "favor",
          "outcome": "阿诏塞给你一包干菜，说旧巷的人记性好。",
          "fx": {
            "good": 1
          },
          "costs": [
            "替旧巷压瓦半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，穿过旧巷的瓦檐走远。身后帝城的风卷起一片碎瓦，轻轻落在石阶上。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_wugou_follow",
      "title": "城外的药香",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "wugou",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "wugou"
        }
      ],
      "text": "两日后，城外飘来药香，莲城药堂多了几个来道谢的农夫。戒律堂没再提夜门的事，只让阿净补录了药簿。",
      "causal": {
        "who": "无垢佛界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "wugou_local",
          "name": "无垢佛界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "wugou"
          },
          "body": "若在无垢佛界，药簿补全一页，守门僧的戒律与城外病人的夜路就都留了一线余地。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把药簿翻到最后一页，替阿净把缺的几笔补上。",
          "hint": "收下余波",
          "approach": "craft",
          "outcome": "阿净把一包新晒的莲心放在你手里。",
          "fx": {
            "good": 1
          },
          "costs": [
            "补录药簿耗去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，合掌一礼后走出莲城夜门。身后药香散在风里，门内的灯还亮着。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_jiashi_follow",
      "title": "据点的夜查",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "jiashi",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "jiashi"
        }
      ],
      "text": "两日后，据点夜查收紧，阿零的棚屋却换了新锁。安检官在门口贴了张旧牌号，没人再提那枚注销牌。",
      "causal": {
        "who": "机甲残界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "jiashi_local",
          "name": "机甲残界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "jiashi"
          },
          "body": "若在机甲残界，旧牌号记在心里，棚门扶正，巡逻机甲的扫描灯才不会再停在门口。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把旧牌号记在心里，顺手替阿零把棚门扶正。",
          "hint": "收下余波",
          "approach": "trade",
          "outcome": "阿零说往后废铁堆里有好货，先给你留。",
          "fx": {
            "good": 1
          },
          "costs": [
            "记牌号费去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，踩着废铁渣离开据点。身后棚门的铁片碰了一声，巡逻灯扫过空处。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_mofa_follow",
      "title": "借书廊的补页",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "mofa",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "mofa"
        }
      ],
      "text": "两日后，借书廊的目录补全了，阿墨的借书额度也恢复了。管事被调去抄目录，书灵翻页时不再盯着学徒看。",
      "causal": {
        "who": "浮空魔法学院的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "mofa_local",
          "name": "浮空魔法学院本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "mofa"
          },
          "body": "若在浮空魔法学院，补好的书页压平，书灵点一点书脊，借阅签上的逾期就销了一笔。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把补好的书页压平，书灵朝你点了点书脊。",
          "hint": "收下余波",
          "approach": "craft",
          "outcome": "阿墨把一张抄好的书签塞给你，说能抵一次逾期。",
          "fx": {
            "good": 1
          },
          "costs": [
            "压书页耗去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，沿着浮岛栈道走远。身后书廊的灯一盏盏暗下去，书页自己翻了一页。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_honghuang_follow",
      "title": "西口的新墙",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "honghuang",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "honghuang"
        }
      ],
      "text": "两日后，遗城西口的石墙合拢了。兽潮在第七日擦着墙根过去，没有撞开缺口。阿骨把裂开的骨牌挂在新墙上。",
      "causal": {
        "who": "洪荒凶界的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "honghuang_local",
          "name": "洪荒凶界本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "honghuang"
          },
          "body": "若在洪荒凶界，骨牌扶正，墙外兽群的蹄声远去，遗城的人才会相信这回真守住了。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把骨牌扶正，听见墙外兽群远去的蹄声。",
          "hint": "收下余波",
          "approach": "favor",
          "outcome": "阿骨说以后你进遗城，西口的人给你留灯。",
          "fx": {
            "good": 1
          },
          "costs": [
            "扶骨牌耗去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，沿着荒原兽道走远。身后遗城的骨牌在风里轻响，墙外再没有蹄声靠近。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_wudao_follow",
      "title": "新榜上的名字",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "wudao",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "wudao"
        }
      ],
      "text": "两日后，武盟新榜贴出来，阿拳的名字还在。执事把替拳记录抄了一份贴在旁边，武城陪练们看了很久。",
      "causal": {
        "who": "武道天阶的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "wudao_local",
          "name": "武道天阶本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "wudao"
          },
          "body": "若在武道天阶，榜角压平，伤药堂的闲话慢慢散了；阿拳的名帖还留在原处，等他自己去拿。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把榜角压平，没再多说什么。",
          "hint": "收下余波",
          "approach": "favor",
          "outcome": "阿拳把伤药堂的旧方子抄了一份给你。",
          "fx": {
            "good": 1
          },
          "costs": [
            "压榜角耗去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，走出伤药堂的门。身后榜角的纸被风掀起一角，又慢慢落回原处。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_shikong_follow",
      "title": "对过的钟",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "shikong",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "shikong"
        }
      ],
      "text": "两日后，驿站换了新刻度，申时钟声比从前准。阿时托人带来一小包时砂，说多收的那一天已经还回来了。",
      "causal": {
        "who": "时之裂隙的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "shikong_local",
          "name": "时之裂隙本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "shikong"
          },
          "body": "若在时空残界，时砂收好，驿站铜钟按新刻度走；多记的那一天，店家不会再向下一趟客人收。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把时砂收好，没去问店家脸色如何。",
          "hint": "收下余波",
          "approach": "craft",
          "outcome": "阿时说往后有时辰上的事，可以来找他。",
          "fx": {
            "good": 1
          },
          "costs": [
            "收时砂耗去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，顺着驿站外的旧道走远。身后铜钟按新刻度敲了一声，余音散在风里。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_haiyang_follow",
      "title": "回港的船",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "haiyang",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "haiyang"
        }
      ],
      "text": "两日后，阿潮的船修好回了港，船舱里那批沉船货报了港，换了一笔不多的赏钱。荒礁边多了两根新浮标。",
      "causal": {
        "who": "深海古殿的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "haiyang_local",
          "name": "深海古殿本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "haiyang"
          },
          "body": "若在海洋残界，浮标位置记下，缆绳系紧，阿潮的船下次退潮前能顺着标记回港。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把浮标的位置记下来，顺手替阿潮把缆绳系紧。",
          "hint": "收下余波",
          "approach": "craft",
          "outcome": "阿潮说往后你出海，他的船先载你。",
          "fx": {
            "good": 1
          },
          "costs": [
            "系缆绳耗去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，沿着码头木栈走远。身后缆绳轻轻绷了一下，潮水正慢慢退下去。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_world_xuwang_follow",
      "title": "闸口的新面",
      "kind": "consequence",
      "tags": [
        "world",
        "local",
        "follow",
        "xuwang",
        "consequence"
      ],
      "requires": [
        {
          "type": "world",
          "id": "xuwang"
        }
      ],
      "text": "两日后，阿镜戴着旧面具出了城，闸口登记册上她的名字重新写好。幻面黑市安静了几天，贩子换了摊位。",
      "causal": {
        "who": "虚妄之镜的本地人想把这件事的余波处理完。",
        "whyNow": "前事刚落定，余波还在眼前。",
        "whyYou": "你先前在这里出过面，对方记得你的做法。",
        "nextStep": "若不再理会，这件事会按本地的规矩慢慢沉下去。",
        "time": "前事后两三日",
        "spot": "city",
        "evidence": [
          "前事留下的旧物还在",
          "本地人说话时不再避着你"
        ],
        "refuse": "本地人自己把余波压下去，你与这里的缘分淡了一层。"
      },
      "roles": [
        {
          "id": "xuwang_local",
          "name": "虚妄之镜本地人",
          "role": "本地住户"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种余波不必闹大，只要有人肯把最后一步走完。"
        },
        {
          "id": "v_time",
          "when": {
            "monthMin": 24
          },
          "body": "几个月后再看，这件事已经成了本地人茶余饭后的一小段谈资，提起来时语气比当初松快。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "xuwang"
          },
          "body": "若在虚妄残界，旧面具背面的刻痕记下，镜城的闸口不再把阿镜当成无面人拦下。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "你把旧面具背面的刻痕记下，没再去黑市。",
          "hint": "收下余波",
          "approach": "evidence",
          "outcome": "阿镜说往后在镜城认面具，也认你这个人。",
          "fx": {
            "good": 1
          },
          "costs": [
            "记刻痕耗去半日"
          ],
          "months": 1
        },
        {
          "id": "ch1",
          "label": "把旧物留在原处，转身继续赶路",
          "hint": "不添新因",
          "approach": "exit",
          "outcome": "你没有多留，走出镜城闸口。身后守镜人的铜镜照了照空处，闸门缓缓合上。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    },
    {
      "id": "c_seal_ferry_start",
      "title": "旧帝印落到渡口",
      "kind": "conflict",
      "tags": [
        "sample",
        "seal",
        "ferry",
        "conflict"
      ],
      "requires": [
        {
          "type": "ageMin",
          "value": 72
        }
      ],
      "text": "连日大雨，上游冲下来一堆烂木与旧舱板，其中夹着一枚巴掌大的铜印。印面被水锈糊住，只露出半个「帝」字，边角还沾着河泥。\n\n渡口的人围了半圈，没人敢先伸手。老渡主蹲在船头看了一眼，说这东西像是旧朝漕运的封舱印，也可能只是哪个戏班子的道具。他抬头问你：「你要不要拿起来看看？不拿也行，等水退了它自己会沉回去。」",
      "speaker": "老渡主",
      "say": "东西落在我的渡口，我不拦你拿，也不替你担。拿了，就得想好往后怎么放。",
      "causal": {
        "who": "渡口老渡主不想替这枚来路不明的印担责；围观的人一半想捡漏，一半怕惹祸。",
        "whyNow": "雨停后河水正在退，半个时辰后铜印就会被淤泥埋回去。",
        "whyYou": "你恰好路过渡口，站在最外圈，既没伸手也没走开，老渡主便先问了你。",
        "nextStep": "若没人碰，铜印会随退水沉进淤泥；若被人拿走，渡口会多出许多打听它的人。",
        "time": "雨停后半个时辰",
        "spot": "ferry",
        "evidence": [
          "印面半露的「帝」字",
          "印侧被水泡开的旧漕运刻痕"
        ],
        "refuse": "铜印被退水埋回淤泥，渡口的人散了，只有老渡主在船头多看了那片水一会儿。"
      },
      "roles": [
        {
          "id": "ferry_elder",
          "name": "老渡主",
          "role": "渡口老渡主"
        },
        {
          "id": "ferry_crowd",
          "name": "渡口看客",
          "role": "渡口看客"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "诡秘"
          },
          "body": "这处渡口连着幽冥水路，铜印落在船板上的声音比别处沉。老渡主压低声音补了一句：「在黄泉边上，旧印不是印，是账。谁拿了，谁就得认账。」"
        },
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你见过不少旧朝物件，知道这种印若真是漕运封舱用的，只说明一批旧粮曾从这条河走过，并不能让谁坐上一把旧椅子。老渡主显然也这么想。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把铜印收进怀里，认下这份来历",
          "hint": "继承",
          "approach": "favor",
          "outcome": "你用袖口擦去河泥，把铜印贴身收好。老渡主看了你一眼，没拦，只把船篙往水里点了点：「拿了就别说自己不知道。」",
          "fx": {
            "insight": 1
          },
          "costs": [
            "旧朝余脉会循印找来"
          ],
          "months": 1,
          "factTypes": [
            "seal.inherited"
          ],
          "followUp": {
            "id": "c_seal_ferry_inherit",
            "delayMonths": 1
          }
        },
        {
          "id": "ch1",
          "label": "把铜印塞进船板暗格，装作没看见",
          "hint": "藏匿",
          "approach": "migrate",
          "outcome": "你趁人乱把铜印推进船板缝里，又踢了半块湿木盖住。老渡主看见了，没吭声，只把船往岸边靠了靠。",
          "fx": {},
          "costs": [
            "船板受潮，印记会淡"
          ],
          "months": 1,
          "factTypes": [
            "seal.hidden"
          ],
          "followUp": {
            "id": "c_seal_ferry_hidden",
            "delayMonths": 2
          }
        },
        {
          "id": "ch2",
          "label": "把铜印卖给渡口当铺的收货人",
          "hint": "卖掉",
          "approach": "trade",
          "outcome": "当铺收货人接过铜印，翻来覆去看了三遍，最后数出三十枚灵石推给你。他把印收进柜台时，手指在「帝」字上停了一下。",
          "fx": {
            "stones": 30
          },
          "costs": [
            "买家会记住你的脸"
          ],
          "months": 1,
          "factTypes": [
            "seal.sold"
          ],
          "followUp": {
            "id": "c_seal_ferry_buyer_hunted",
            "delayMonths": 2
          }
        },
        {
          "id": "ch3",
          "label": "把铜印交还渡口老渡主，换一句承诺",
          "hint": "交还",
          "approach": "favor",
          "outcome": "你把铜印放回老渡主手里。老渡主愣了一下，随即把印压在船头旧匾下，说：「渡口认这份情。往后我的船在，你的路就多一条。」",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠渡口一份人情"
          ],
          "months": 1,
          "factTypes": [
            "seal.returned"
          ],
          "followUp": {
            "id": "c_seal_ferry_returned",
            "delayMonths": 1
          }
        },
        {
          "id": "ch4",
          "label": "沿着印上的水锈去查上游沉船",
          "hint": "追查",
          "approach": "evidence",
          "outcome": "你顺着印侧的水锈和旧漕运刻痕往上游走，在回水湾找到半截沉船肋骨。船板上的封舱编号与铜印对得上，只是船早空了。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "耗时查访"
          ],
          "months": 1,
          "factTypes": [
            "seal.investigated"
          ],
          "followUp": {
            "id": "c_seal_ferry_trace",
            "delayMonths": 2
          }
        },
        {
          "id": "ch5",
          "label": "转身离开渡口，只当没看见",
          "hint": "离开",
          "approach": "exit",
          "outcome": "你没有伸手，也没有多问，转身沿河岸走了。身后人群还在议论，声音很快被水声盖过去。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "seal.left"
          ],
          "followUp": {
            "id": "c_seal_ferry_news",
            "delayMonths": 4,
            "mode": "heard"
          }
        }
      ]
    },
    {
      "id": "c_seal_ferry_inherit",
      "title": "怀里多了半枚旧印",
      "kind": "conflict",
      "tags": [
        "sample",
        "seal",
        "conflict"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "seal.inherited"
        }
      ],
      "text": "铜印在你怀里捂了三天，印面的水锈干了，露出「漕运封舱」四个小字，边角却被人新刻了一道细纹。第四天清早，两个穿旧朝皂靴的人守在渡口茶摊，不拔刀，只挨个问过路人有没有见过一枚铜印。\n\n老渡主托人带话：那两人是旧朝漕帮的后人，只想要回旧印去开一艘封存的旧粮船，没提过什么帝位。茶摊老板把抹布往肩上一搭，等你决定。",
      "speaker": "茶摊老板",
      "say": "他们只要印，不要命。可印在你身上，问到你头上就不好说了。",
      "causal": {
        "who": "旧朝漕帮后人想拿回铜印开旧粮船；茶摊老板不想渡口被翻个底朝天。",
        "whyNow": "两个漕帮后人已经问到渡口，下一家就是茶摊。",
        "whyYou": "老渡主看见你拿了印，托茶摊老板给你递话。",
        "nextStep": "若你不露面，漕帮后人和茶摊老板僵持下去；他们查不到印，会去当铺和船行翻旧账。",
        "time": "得印后第三日清早",
        "spot": "ferry",
        "evidence": [
          "印面「漕运封舱」四字",
          "新刻的细纹像后来补的记号"
        ],
        "refuse": "茶摊被翻查，渡口的人开始互相猜疑，旧印的事传到了镇上。"
      },
      "roles": [
        {
          "id": "cao_man",
          "name": "漕帮后人",
          "role": "旧朝漕帮后人"
        },
        {
          "id": "tea_boss",
          "name": "茶摊老板",
          "role": "渡口茶摊老板"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "修仙"
          },
          "body": "在修仙界，一枚旧朝铜印换不来什么仙缘，倒可能惹来剑城执事的盘问。茶摊老板把茶碗往你手边推了推：「他们查的是旧粮船，不是仙途。」"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "seal.investigated"
          },
          "body": "你先前查过上游沉船，知道那艘旧粮船早已空了。漕帮后人要找的，恐怕不是粮，是船底封着的旧账册。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把铜印还给漕帮后人，换他们不翻渡口的承诺",
          "hint": "还印换安",
          "approach": "favor",
          "outcome": "你把铜印放在茶桌上。漕帮后人验过印面，朝你抱了抱拳，当场把渡口茶摊的账结了。他们走时留下一句：「旧粮船开了，渡口不查。」",
          "fx": {
            "good": 3
          },
          "costs": [
            "旧印不再在你手里"
          ],
          "months": 1,
          "factTypes": [
            "seal.returned_by_inherit"
          ],
          "followUp": {
            "id": "c_seal_ferry_returned",
            "delayMonths": 1
          }
        },
        {
          "id": "ch1",
          "label": "把印上的新刻细纹拓下来，先问清是谁补的记号",
          "hint": "查细纹",
          "approach": "evidence",
          "outcome": "你把新刻细纹拓在茶摊的旧纸上，纹路与镇上刻字铺的刀法一模一样。漕帮后人看了拓片，脸色变了：有人比他们更早动过这枚印。他们没再逼你，转身去了刻字铺。",
          "fx": {
            "insight": 2
          },
          "costs": [
            "刻字铺会记恨"
          ],
          "months": 1,
          "factTypes": [
            "seal.traced_mark"
          ],
          "followUp": {
            "id": "c_seal_ferry_trace",
            "delayMonths": 2
          }
        },
        {
          "id": "ch2",
          "label": "用铜印在茶桌上敲出旧漕运的暗号，把漕帮后人镇住",
          "hint": "以印压人",
          "approach": "strength",
          "outcome": "你把铜印往桌上一按，照着印侧刻痕敲了三长两短。两个漕帮后人同时站直了，以为你是旧朝船行的人，收了手。茶摊安静下来，只有你掌心被铜印硌出一道红痕。",
          "fx": {
            "hp": -1
          },
          "costs": [
            "被当成旧朝的人"
          ],
          "months": 1,
          "factTypes": [
            "seal.claimed_old_identity"
          ]
        },
        {
          "id": "ch3",
          "label": "把铜印留在茶桌上，从后门离开渡口",
          "hint": "不沾旧印",
          "approach": "exit",
          "outcome": "你把铜印放在茶碗旁，从茶摊后门走了。后来那枚印归了谁，你没有回头问。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "seal.left"
          ]
        }
      ]
    },
    {
      "id": "c_seal_ferry_hidden",
      "title": "船板下的潮气",
      "kind": "clue",
      "tags": [
        "sample",
        "seal",
        "clue"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "seal.hidden"
        }
      ],
      "text": "两天后，渡口修船，老渡主的小孙子阿水在船板缝里摸到一块硬东西。他没敢声张，等船拖上岸才把你拉到一边，摊开手心：铜印被潮气泡得发绿，印面「帝」字却更清楚了。\n\n阿水说当铺收货人昨天来渡口转了一圈，问有没有人捡到旧铜。他仰头看你：「这东西放船上迟早被人翻出来。你要不要换个地方？」",
      "speaker": "阿水",
      "say": "我不怕它，可我怕我爷被问。",
      "causal": {
        "who": "老渡主的小孙子阿水怕爷爷被牵连，想把铜印挪走；当铺收货人已经开始打听。",
        "whyNow": "当铺收货人昨天来过渡口，修船时船板会被全部撬开。",
        "whyYou": "阿水摸到铜印时只想到你，因为那天藏印时你也在场。",
        "nextStep": "若不移走，修船匠会当众翻出铜印，老渡主脱不了干系。",
        "time": "修船当日下午",
        "spot": "ferry",
        "evidence": [
          "铜印上的绿锈与船板潮气",
          "当铺收货人留下的问话字条"
        ],
        "refuse": "修船匠当众翻出铜印，老渡主被叫去问话，渡口的人都知道船里藏过东西。"
      },
      "roles": [
        {
          "id": "ashui",
          "name": "阿水",
          "role": "老渡主的小孙子"
        },
        {
          "id": "pawn_buyer",
          "name": "收货人",
          "role": "渡口当铺收货人"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "诡秘"
          },
          "body": "在黄泉边，湿气重的东西留不住。阿水把铜印放在阳光下晒，印面却结出一层更深的绿，像是有水从印里往外渗。"
        },
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你见过不少旧物受潮的样子，知道这枚印再泡下去，字口会烂掉。阿水担心的不是印值多少钱，是爷爷会被镇上的人叫去问话。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把铜印取出擦干，连夜送去上游沉船处埋回原处",
          "hint": "挪走藏好",
          "approach": "migrate",
          "outcome": "你带着阿水把铜印送去上游回水湾，埋回沉船肋骨旁的淤泥里。回来时天刚亮，修船匠正好撬开船板，里面只剩一摊湿木屑。",
          "fx": {},
          "costs": [
            "夜里受了寒"
          ],
          "months": 1,
          "factTypes": [
            "seal.reburied"
          ]
        },
        {
          "id": "ch1",
          "label": "拿铜印去当铺问收货人，为何要翻渡口的船",
          "hint": "对质收货人",
          "approach": "evidence",
          "outcome": "你把铜印拍在当铺柜台上。收货人认出印，却没敢收，只低声说镇上有人出高价找它，他怕渡口被牵连。你逼他写下不再来渡口打听的字据。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "当铺记下你"
          ],
          "months": 1,
          "factTypes": [
            "seal.pawn_confronted"
          ]
        },
        {
          "id": "ch2",
          "label": "把铜印交给老渡主，让他自己决定怎么处置",
          "hint": "交还渡口",
          "approach": "favor",
          "outcome": "老渡主接过铜印，掂了掂，把它压在船头旧匾下。他说：「我活了这么大岁数，还护得住一枚旧印。」当铺收货人再来时，老渡主只让他看那块旧匾。",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠渡口一份人情"
          ],
          "months": 1,
          "factTypes": [
            "seal.returned"
          ],
          "followUp": {
            "id": "c_seal_ferry_returned",
            "delayMonths": 1
          }
        },
        {
          "id": "ch3",
          "label": "让阿水把铜印放回船板缝，装作没找到",
          "hint": "不沾旧印",
          "approach": "exit",
          "outcome": "阿水把铜印塞回船板缝，又压了半块湿木。修船匠下午撬开船板时，只看见一摊绿锈。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "seal.left"
          ]
        }
      ]
    },
    {
      "id": "c_seal_ferry_buyer_hunted",
      "title": "买主被追捕",
      "kind": "conflict",
      "tags": [
        "sample",
        "seal",
        "conflict"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "seal.sold"
        }
      ],
      "text": "两天后，渡口当铺门前围了一圈人。几个穿旧朝皂靴的人堵着铺门，说当铺私收旧朝封舱印，要把收货人带走问话。收货人站在柜台后，手里还攥着那枚铜印，脸色比印上的锈还青。\n\n他看见你从街口过来，急得声音都变了：「这印是你卖给我的！你只说一句是在河边捡的，行不行？」",
      "speaker": "收货人",
      "say": "我收旧货二十年，没见过卖主转身就不认的。",
      "causal": {
        "who": "当铺收货人想脱身，把铜印说成河边捡来的；旧朝皂靴要找印的下落。",
        "whyNow": "皂靴已经堵门，围观的人越聚越多，收货人撑不了多久。",
        "whyYou": "收货人记得卖印的人是你，当众喊住你，要你替他作证。",
        "nextStep": "若没人管，收货人会被带走，铜印被收走，当铺封门，镇上开始查旧货来源。",
        "time": "卖印后第二日午后",
        "spot": "market",
        "evidence": [
          "柜台上的铜印与卖契",
          "皂靴人腰间的旧漕运牌"
        ],
        "refuse": "收货人被带走，当铺封门，镇上开始查旧货来源，渡口的买卖冷了一阵。"
      },
      "roles": [
        {
          "id": "pawn_buyer",
          "name": "收货人",
          "role": "渡口当铺收货人"
        },
        {
          "id": "cao_boot",
          "name": "皂靴人",
          "role": "旧朝皂靴"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "修仙"
          },
          "body": "修仙界的街面上，旧朝皂靴不算什么大人物，可他们占着「旧漕运」三个字，镇上的人不愿沾。收货人急着把你拉进来，是因为卖契上写着你的手印。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "seal.traced_mark"
          },
          "body": "你先前查出印上有新刻细纹，此刻皂靴人腰间的牌上也有同样的刀法。他们找的未必是印，是那个补刻记号的人。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把卖契按在柜台上，先替收货人挡下「私收」的罪名",
          "hint": "认卖契",
          "approach": "evidence",
          "outcome": "你把卖契摊开，写明铜印是河边捡来的无主旧货，收货人按行价收的。皂靴人验过卖契，脸色缓了些，却把铜印和卖契一起收走，说要拿去对旧账。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "卖契被收走"
          ],
          "months": 1,
          "factTypes": [
            "seal.buyer_saved_evidence"
          ]
        },
        {
          "id": "ch1",
          "label": "把皂靴人引到渡口茶摊，替收货人把追捕引开",
          "hint": "引开追捕",
          "approach": "favor",
          "outcome": "你故意在茶摊提起上游沉船，皂靴人交换了一个眼色，跟着你出了街口。收货人趁乱把铜印藏进米缸，等皂靴人回来时，柜台已经空了。",
          "fx": {
            "good": 2
          },
          "costs": [
            "被皂靴人记住"
          ],
          "months": 1,
          "factTypes": [
            "seal.buyer_hidden"
          ]
        },
        {
          "id": "ch2",
          "label": "站到当铺门前，把皂靴人挡回去",
          "hint": "硬挡",
          "approach": "strength",
          "outcome": "你挡在当铺门前，皂靴人推了两下没推动，又见围观的人多了，只好撂下几句狠话退走。收货人保住柜台，却把一半货钱塞给你当赔礼。",
          "fx": {
            "hp": -2,
            "stones": 8
          },
          "costs": [
            "气血 -2",
            "皂靴人记仇"
          ],
          "months": 1,
          "factTypes": [
            "seal.buyer_defended"
          ]
        },
        {
          "id": "ch3",
          "label": "说清印已卖断，转身离开当铺门口",
          "hint": "不沾追捕",
          "approach": "exit",
          "outcome": "你只说了一句「卖断的货，归买主」，便转身走了。身后传来皂靴人拍柜台的声音，围观的人慢慢散了。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "seal.buyer_abandoned"
          ],
          "followUp": {
            "id": "c_seal_ferry_news",
            "delayMonths": 3,
            "mode": "heard"
          }
        }
      ]
    },
    {
      "id": "c_seal_ferry_returned",
      "title": "渡口多了块旧匾",
      "kind": "consequence",
      "tags": [
        "sample",
        "seal",
        "consequence"
      ],
      "requires": [
        {
          "anyFact": [
            "seal.returned",
            "seal.returned_by_inherit"
          ]
        }
      ],
      "text": "老渡主把铜印压在船头旧匾下，第二天就在渡口立了块新木牌：凡持旧匾渡口船票者，过河不查旧印。镇上的人来看热闹，税吏却带着账本来，说渡口私挂旧朝印，要收「护渡税」。\n\n老渡主没跟税吏吵，只把船篙往水里一插：「渡口认的是船，不是印。你要收税，先问问这条河答不答应。」",
      "speaker": "老渡主",
      "say": "印是死的，船是活的。我认下这枚印，是想让船好走，不是想替谁招祸。",
      "causal": {
        "who": "老渡主想借旧印护住渡口船户；税吏要按旧朝规矩收护渡税。",
        "whyNow": "税吏已经带着账本上门，今日不收就要上报镇上。",
        "whyYou": "老渡主把印压在匾下，镇上都以为你与渡口有旧，税吏便来找你问话。",
        "nextStep": "若没人帮，渡口要么交税，要么摘匾，船户的过河钱都要涨。",
        "time": "立匾后第三日",
        "spot": "ferry",
        "evidence": [
          "船头旧匾下的铜印",
          "税吏账本上新添的护渡税"
        ],
        "refuse": "渡口摘下旧匾，税吏按户收税，船户的过河钱涨了一成。"
      },
      "roles": [
        {
          "id": "ferry_elder",
          "name": "老渡主",
          "role": "渡口老渡主"
        },
        {
          "id": "tax_clerk",
          "name": "税吏",
          "role": "镇上税吏"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "修仙"
          },
          "body": "在修仙界，镇上税吏背后站着的是仙城坊司。老渡主挂旧匾，挂的不只是一枚印，是给渡口船户讨一个不被盘查的名分。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "seal.investigated"
          },
          "body": "你知道那枚印是漕运封舱印，不是什么帝位凭证。税吏口口声声说「旧朝规矩」，其实自己也没见过旧朝诏书。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "翻出旧漕运封舱印的来历，跟税吏把税目一条条对清",
          "hint": "对旧账",
          "approach": "evidence",
          "outcome": "你把印侧的漕运刻痕与镇上旧船册对了一遍：封舱印只管粮船封舱，不管渡口收税。税吏翻着账本说不出话，最后把护渡税改成了船户自愿捐。",
          "fx": {
            "insight": 1,
            "good": 2
          },
          "costs": [
            "税吏记下你"
          ],
          "months": 1,
          "factTypes": [
            "ferry.protected"
          ]
        },
        {
          "id": "ch1",
          "label": "请镇上商会出面作保，把渡口旧匾挂成船户公物",
          "hint": "请商会作保",
          "approach": "favor",
          "outcome": "商会会长来看过旧匾，当场在匾侧添了商会印记。旧匾成了船户公物，税吏再想收税就得先问商会。渡口的船照常过河，只是你欠了会长一个人情。",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠商会人情"
          ],
          "months": 1,
          "factTypes": [
            "ferry.protected"
          ]
        },
        {
          "id": "ch2",
          "label": "站到船头，替渡口把税吏拦在河岸上",
          "hint": "拦税吏",
          "approach": "strength",
          "outcome": "你站在船头没让路，税吏带来的两个差役也没敢下水。双方僵到天黑，税吏撂下一句「改日再算」走了。渡口暂时保住，只是镇上传出渡口抗税的闲话。",
          "fx": {
            "hp": -1
          },
          "costs": [
            "镇上闲话"
          ],
          "months": 1,
          "factTypes": [
            "ferry.defended"
          ]
        },
        {
          "id": "ch3",
          "label": "让老渡主自己摘匾，你退出渡口",
          "hint": "不沾渡口税",
          "approach": "exit",
          "outcome": "你退到岸上，没再接话。老渡主看了你一眼，慢慢把旧匾摘了下来。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "ferry.plaque_removed"
          ]
        }
      ]
    },
    {
      "id": "c_seal_ferry_trace",
      "title": "上游沉船",
      "kind": "clue",
      "tags": [
        "sample",
        "seal",
        "clue"
      ],
      "requires": [
        {
          "anyFact": [
            "seal.investigated",
            "seal.traced_mark"
          ]
        }
      ],
      "text": "你顺着水锈和封舱编号找到上游回水湾，半截沉船卡在淤泥里，船舱早被搬空，只剩一块压在舱底的铁牌。铁牌上刻着「漕运封舱」，旁边却有一行后来补的小字：此印只封粮，不封人。\n\n回水湾边还住着一户守船人，老两口守着半间破屋。老头说这船是三十年前运赈粮的，粮被上面截了，船沉在这里，后来就有人拿这枚印去骗船户。",
      "speaker": "守船老头",
      "say": "印是真的，事是假的。有人拿它封过粮船，也有人拿它吓过船户。",
      "causal": {
        "who": "守船老头想让人知道旧印只是封舱印，不是谁家的天命；上游有人还在拿旧印骗船户。",
        "whyNow": "这几日又有人来问旧印，守船老头怕再有人借它骗人。",
        "whyYou": "你沿着印上的水锈找到了这里，老头看出你不是来收印的。",
        "nextStep": "若没人说清，旧印会被继续当成吓人的凭证，上游船户还要被多收一层钱。",
        "time": "查访第三日",
        "spot": "wild",
        "evidence": [
          "舱底铁牌上的「只封粮，不封人」",
          "沉船肋骨上的旧赈粮编号"
        ],
        "refuse": "旧印的说法越传越玄，上游船户又被多收了一季「封舱钱」。"
      },
      "roles": [
        {
          "id": "boat_keeper",
          "name": "守船老头",
          "role": "回水湾守船人"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "诡秘"
          },
          "body": "回水湾的水是黑的，沉船里却透出一股旧粮味。守船老头说，黄泉边的旧物最会招人编故事，一枚封舱印也能被说成什么转世凭证。"
        },
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你知道旧朝粮船的事：赈粮被截，封舱印落在水里，后来谁捡到谁就拿它编故事。这枚印从来没让谁坐过帝位。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把「只封粮，不封人」拓成告示，贴到上游渡口",
          "hint": "拓告示",
          "approach": "evidence",
          "outcome": "你把铁牌上的字拓了几十份，沿河渡口各贴一张。船户围看半晌，有人当场把多收的封舱钱要了回来。旧印的来历说清了，上游骗钱的人没了由头。",
          "fx": {
            "good": 3,
            "insight": 1
          },
          "costs": [
            "贴告示费去两日"
          ],
          "months": 1,
          "factTypes": [
            "seal.truth_told"
          ]
        },
        {
          "id": "ch1",
          "label": "请守船老头带路，把沉船里的旧账册起出来交给镇上交差",
          "hint": "起旧账",
          "approach": "favor",
          "outcome": "你和老头从舱底起出半本泡烂的旧账册，送到镇上。镇公所的人翻了翻，把「封舱钱」的旧例撤了，又给了老头一袋米。",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠守船老头一份力"
          ],
          "months": 1,
          "factTypes": [
            "seal.ledger_found"
          ]
        },
        {
          "id": "ch2",
          "label": "按旧印的刻痕重刻一块说明木牌，立回水湾边",
          "hint": "立说明牌",
          "approach": "craft",
          "outcome": "你照铁牌刻了一块新木牌立在回水湾边，写明此印只封粮。来往船户歇脚时都能看见，守船老头每天擦一遍。",
          "fx": {
            "good": 1
          },
          "costs": [
            "刻牌花去半日"
          ],
          "months": 1,
          "factTypes": [
            "seal.truth_told"
          ]
        },
        {
          "id": "ch3",
          "label": "把铁牌放回舱底，离开回水湾",
          "hint": "不沾旧账",
          "approach": "exit",
          "outcome": "你没有带走铁牌。走出回水湾时，沉船在身后慢慢沉回水里。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "seal.left"
          ]
        }
      ]
    },
    {
      "id": "c_seal_ferry_news",
      "title": "渡口传来的消息",
      "kind": "rumor",
      "tags": [
        "sample",
        "seal",
        "rumor"
      ],
      "mode": "rumor",
      "requires": [
        {
          "anyFact": [
            "seal.left",
            "seal.buyer_abandoned"
          ]
        }
      ],
      "text": "你离开渡口几个月后，在别处的茶摊听见有人说起那条河：有人说当铺连夜关了门，收货人被旧朝皂靴带走问话；也有人说老渡主船头多了块旧匾，过河的人不再被盘查。还有人说那枚铜印早被水冲走了，谁也没再见过。\n\n说话的人只是路过，添油加醋，真假各半。你听得出，那些事都与你离开时的选择有关，但没有人来找你。",
      "speaker": "茶摊邻桌",
      "say": "听说啊，那渡口现在过河不查印了。也不知是谁先起的事。",
      "causal": {
        "who": "邻桌茶客只是转述消息；渡口的人各有各的下场，没有人主动来找你。",
        "whyNow": "几个月过去，消息才顺着商路传到这座茶摊。",
        "whyYou": "你恰好坐在邻桌，听见了渡口的名字。",
        "nextStep": "消息会继续往下传；你若回去，能看见渡口如今的样子；不回去，它也会照常过下去。",
        "time": "离开渡口数月后",
        "spot": "inn",
        "evidence": [
          "茶客话里前后对不上的细节",
          "茶桌上印着渡口旧商号的茶碗"
        ],
        "refuse": "你没有接话，消息在茶摊上散了，渡口继续过它自己的日子。"
      },
      "roles": [
        {
          "id": "tea_talker",
          "name": "邻桌茶客",
          "role": "过路茶客"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_fact",
          "when": {
            "fact": "seal.sold"
          },
          "body": "茶客压低声音补了一句：当铺那位收货人后来被家里人赎了出来，铺子没再开，铜印被镇公所收走，搁在旧仓库里落灰。"
        },
        {
          "id": "v_fact2",
          "when": {
            "fact": "seal.returned"
          },
          "body": "茶客说老渡主那块旧匾还挂着，船户过河不查旧印，镇上税吏来问过两次，后来也没再来。"
        },
        {
          "id": "v_world",
          "when": {
            "worldType": "诡秘"
          },
          "body": "在黄泉边的茶摊，说消息的人不敢直呼渡口的名字，只用筷子在桌上画了一道水纹。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "起身回渡口看一眼，确认那些消息是真是假",
          "hint": "回去看看",
          "approach": "migrate",
          "outcome": "你沿着河岸回到渡口。河还是那条河，渡口的人换了说法；你看见自己当初留下的那一步，如今落在别人日子里。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "多走几日路"
          ],
          "months": 2,
          "factTypes": [
            "seal.returned_to_check"
          ]
        },
        {
          "id": "ch1",
          "label": "把茶钱放下，继续赶自己的路",
          "hint": "听完就算",
          "approach": "exit",
          "outcome": "你放下茶钱，没有接话。走出茶摊时，那些消息还在身后继续传，与你无关。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "seal.news_ignored"
          ]
        }
      ]
    },
    {
      "id": "c_family_boat_start",
      "title": "陈家渡船的旧债",
      "kind": "conflict",
      "tags": [
        "sample",
        "family",
        "livelihood",
        "conflict"
      ],
      "requires": [
        {
          "type": "ageMin",
          "value": 60
        }
      ],
      "text": "青石镇外的渡口只有两条渡船。陈家那条旧船的船底裂了缝，修船行说欠的料钱该还了，不然就把船拖走。陈阿水前日撑船摔伤了腿，女儿陈小满把缆绳系在腰上，一个人撑不动船。\n\n对岸的赵三早想买这条船，今天又托人来压价。陈小满看见你等在渡口，抹了把汗：「客人要过河吗？我爹的船还能撑，就是慢些。」",
      "speaker": "陈小满",
      "say": "船在，渡口就还在。船没了，我们家就得搬走。",
      "causal": {
        "who": "陈小满想保住家里的渡船；修船行要收旧料钱，赵三想低价买船。",
        "whyNow": "修船行给了三日限期，今天已是第二日。",
        "whyYou": "你是等在渡口的过客，陈小满撑不动船，只能先问你。",
        "nextStep": "若没人帮，三日后修船行拖走旧船，陈家搬去城里做工，渡口只剩赵三一条船。",
        "time": "修船行限期的第二日",
        "spot": "ferry",
        "evidence": [
          "船底裂缝里塞着旧布",
          "修船行的欠料单按着红手印"
        ],
        "refuse": "三日后修船行拖走旧船，陈家搬去城里码头做工，渡口只剩赵三一条船。"
      },
      "roles": [
        {
          "id": "chen_xiaoman",
          "name": "陈小满",
          "role": "陈家渡船女儿"
        },
        {
          "id": "zhao_san",
          "name": "赵三",
          "role": "对岸渡船船主"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过许多渡口，知道一条渡船养的不只是一户人：船没了，过河的挑夫、卖菜的、赶考的书生都要多绕半日路。陈小满不说这些，只把缆绳攥得很紧。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "winter"
          },
          "body": "冬水浅，船底裂缝露得更清楚。陈小满的鞋面湿了半截，撑船的竹篙上结着薄冰。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "qingming"
          },
          "body": "若在青冥剑界，渡口人家靠船吃饭，船板裂口就是断了生计；镇上修船行认账也认人情。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "接过竹篙替陈家撑三天船，先把过河客留住",
          "hint": "帮着撑船",
          "approach": "favor",
          "outcome": "你接过竹篙，一天来回撑了十几趟。渡口的客认陈家这条船，赵三那边的船空了半天。陈小满把当天的船钱数了两遍，先凑出一小叠灵石。",
          "fx": {
            "good": 3
          },
          "costs": [
            "耗去三日力气"
          ],
          "months": 1,
          "factTypes": [
            "family.helped_boat"
          ],
          "followUp": {
            "id": "c_family_boat_week",
            "delayMonths": 1
          }
        },
        {
          "id": "ch1",
          "label": "翻出修船行旧账，替陈家把料钱一笔笔对清",
          "hint": "对旧账",
          "approach": "evidence",
          "outcome": "你借来修船行的旧账本，发现陈家去年已经付过一半料钱，收据被夹在旧账页里。修船行掌柜看了半晌，把欠单上的数改小了一半。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "修船行记下你"
          ],
          "months": 1,
          "factTypes": [
            "family.checked_debt"
          ],
          "followUp": {
            "id": "c_family_boat_debt",
            "delayMonths": 2
          }
        },
        {
          "id": "ch2",
          "label": "找镇上木匠赊一套船板，先把裂口补上",
          "hint": "赊板修船",
          "approach": "craft",
          "outcome": "你请镇上木匠来看船，木匠说裂口不深，换两块船板就能再撑两年。他肯赊板，但要在木匠铺的账上记你的名字。船补好时，陈小满第一次笑了。",
          "fx": {
            "stones": -4
          },
          "costs": [
            "灵石 -4",
            "欠木匠铺一笔"
          ],
          "months": 1,
          "factTypes": [
            "family.repaired_boat"
          ],
          "followUp": {
            "id": "c_family_boat_echo",
            "delayMonths": 36
          }
        },
        {
          "id": "ch3",
          "label": "劝陈家卖掉旧船，搬去城里码头做工",
          "hint": "卖船迁走",
          "approach": "migrate",
          "outcome": "你替陈家算了笔账：旧船修到底也是填不完的窟窿，城里码头虽苦，却不用再背料钱。陈小满沉默很久，最后点了头。赵三当天就牵走了船。",
          "fx": {
            "good": 1
          },
          "costs": [
            "陈家离开渡口"
          ],
          "months": 2,
          "factTypes": [
            "family.moved"
          ],
          "followUp": {
            "id": "c_family_boat_echo",
            "delayMonths": 36
          }
        },
        {
          "id": "ch4",
          "label": "不接这桩闲事，继续赶自己的路",
          "hint": "不沾他家事",
          "approach": "exit",
          "outcome": "你把船钱放在石阶上，没有接竹篙。走出渡口时，陈小满还在试着把船往岸边撑。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "family.left"
          ],
          "followUp": {
            "id": "c_family_boat_news",
            "delayMonths": 3,
            "mode": "heard"
          }
        }
      ]
    },
    {
      "id": "c_family_boat_week",
      "title": "渡口的三天",
      "kind": "conflict",
      "tags": [
        "sample",
        "family",
        "livelihood",
        "conflict"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "family.helped_boat"
        }
      ],
      "text": "你撑到第三天傍晚，修船行的人带着缆绳来了。陈小满把凑出来的灵石摊在石阶上，还差一小截。赵三站在对岸看热闹，说只要陈家点头，他愿意替陈家把料钱垫上，条件是渡口只留他一条船。\n\n陈阿水拄着拐杖从屋里出来，看了看女儿，又看了看你。",
      "speaker": "陈阿水",
      "say": "我这条腿不争气。可这船要是给了赵三，镇上人过河就得看他脸色。",
      "causal": {
        "who": "陈阿水想保住船又不愿欠赵三；修船行只认料钱；赵三想借垫钱吞并渡口。",
        "whyNow": "修船行的人已经来收船，今日不解决船就被拖走。",
        "whyYou": "这三天是你替陈家撑的船，修船行和赵三都以为你能替陈家拿主意。",
        "nextStep": "若没人拿主意，修船行拖船，赵三低价接手，渡口只剩一条船。",
        "time": "撑船第三日傍晚",
        "spot": "ferry",
        "evidence": [
          "石阶上还差一截的料钱",
          "赵三手里写好的买船契"
        ],
        "refuse": "修船行拖走旧船，赵三接下渡口，过河钱涨了两文。"
      },
      "roles": [
        {
          "id": "chen_ashui",
          "name": "陈阿水",
          "role": "陈家渡船船主"
        },
        {
          "id": "zhao_san",
          "name": "赵三",
          "role": "对岸渡船船主"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_fact",
          "when": {
            "fact": "family.checked_debt"
          },
          "body": "你先前对过修船行的旧账，知道料钱里有一半已经付过。修船行掌柜今天没敢把欠单举高，只站在人群后头看。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "winter"
          },
          "body": "河面起了薄雾，石阶上的灵石被风吹得发凉。陈阿水的拐杖在石板上点了两下，像是在给自己壮胆。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "qingming"
          },
          "body": "若在青冥剑界，修船行的料钱和渡口的排班都要摆在石阶上让众人看见，否则闲话会传得比船还快。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把修船行旧账摊在石阶上，当着众人把料钱算清",
          "hint": "当众算账",
          "approach": "evidence",
          "outcome": "你把旧账一页页摊开，修船行多算的那一半料钱在众人眼前露了出来。掌柜脸涨得通红，收了陈家凑出的那部分，把欠单撕了。",
          "fx": {
            "good": 2
          },
          "costs": [
            "修船行记恨"
          ],
          "months": 1,
          "factTypes": [
            "family.debt_cleared"
          ],
          "followUp": {
            "id": "c_family_boat_echo",
            "delayMonths": 36
          }
        },
        {
          "id": "ch1",
          "label": "把自己的灵石补上缺口，先把修船行打发走",
          "hint": "补上缺口",
          "approach": "trade",
          "outcome": "你把差的灵石补在石阶上，修船行的人数清后收了缆绳。陈阿水要给你写欠条，你没收。赵三在对岸站了一会儿，转身走了。",
          "fx": {
            "stones": -10,
            "good": 2
          },
          "costs": [
            "灵石 -10"
          ],
          "months": 1,
          "factTypes": [
            "family.debt_paid"
          ],
          "followUp": {
            "id": "c_family_boat_echo",
            "delayMonths": 36
          }
        },
        {
          "id": "ch2",
          "label": "当着两家的面，把渡口排班和船钱定个公道规矩",
          "hint": "定渡口规矩",
          "approach": "favor",
          "outcome": "你请镇上的老人来做见证，让陈家和赵三轮流撑船，船钱按趟算，谁也不许拦客。赵三起初不肯，听见围观的人都说公道，才勉强按了手印。",
          "fx": {
            "good": 3
          },
          "costs": [
            "欠镇上老人一份见证"
          ],
          "months": 1,
          "factTypes": [
            "family.ferry_pact"
          ],
          "followUp": {
            "id": "c_family_boat_echo",
            "delayMonths": 36
          }
        },
        {
          "id": "ch3",
          "label": "把石阶让开，让陈家自己跟修船行谈",
          "hint": "不替他家拿主意",
          "approach": "exit",
          "outcome": "你退到渡口外，没再插手。身后传来修船行拖船的号子声，陈小满没有喊你。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "family.left"
          ]
        }
      ]
    },
    {
      "id": "c_family_boat_debt",
      "title": "旧账本里的收据",
      "kind": "clue",
      "tags": [
        "sample",
        "family",
        "livelihood",
        "clue"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "family.checked_debt"
        }
      ],
      "text": "修船行的旧账本被你翻出一张收据，收据上写着陈家去年已付一半料钱，经手人却是赵三。陈小满拿着收据看了很久：赵三替她家垫过钱，却从没提过，只等着船被拖走时低价买下。\n\n赵三听说收据被翻出来，主动来到渡口，手里提着一壶酒，脸上看不出恼，只说想跟你把话讲开。",
      "speaker": "赵三",
      "say": "我垫钱是真，想买船也是真。渡口两条船抢客，谁也吃不饱，你说是这个理不是？",
      "causal": {
        "who": "赵三想用垫钱的人情逼陈家卖船；陈小满想弄清赵三到底图什么。",
        "whyNow": "收据已经露出来，赵三怕镇上人说他趁火打劫，先来堵你的嘴。",
        "whyYou": "收据是你翻出来的，赵三知道绕不过你。",
        "nextStep": "若没人把话挑明，赵三会拿垫钱的人情继续压价，陈家欠他的说不清。",
        "time": "翻出收据当日下午",
        "spot": "ferry",
        "evidence": [
          "收据上赵三的经手印",
          "赵三带来的那壶酒与买船契"
        ],
        "refuse": "赵三拿垫钱的人情继续压价，陈家欠他的说不清，渡口的气氛越来越僵。"
      },
      "roles": [
        {
          "id": "zhao_san",
          "name": "赵三",
          "role": "对岸渡船船主"
        },
        {
          "id": "chen_xiaoman",
          "name": "陈小满",
          "role": "陈家渡船女儿"
        }
      ],
      "cooldown": 12,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你见过不少渡口争船的旧事：垫钱的人未必是恶人，可人情一旦和船契缠在一起，账就再也算不清。赵三提酒来，是想把这件事从账本上挪到酒桌上。"
        },
        {
          "id": "v_world",
          "when": {
            "worldType": "修仙"
          },
          "body": "这处渡口虽在仙城地界，撑船的仍是凡人。赵三不懂什么仙缘，只懂两条船抢一条河的道理；可道理再大，也不能拿垫钱的人情压人。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把收据和买船契摆在一起，让赵三把垫钱与买船分开谈",
          "hint": "账契分开",
          "approach": "evidence",
          "outcome": "你把收据按在桌上，说垫的钱陈家认，买船的事另谈。赵三盯着收据看了半晌，终于把买船契收了回去：陈家还钱，船不卖。",
          "fx": {
            "good": 2
          },
          "costs": [
            "赵三不再垫钱"
          ],
          "months": 1,
          "factTypes": [
            "family.debt_split"
          ]
        },
        {
          "id": "ch1",
          "label": "请赵三喝下这壶酒，替两家定一个轮流撑船的章程",
          "hint": "酒桌定章",
          "approach": "favor",
          "outcome": "三碗酒下肚，赵三话多了起来。他说自己不是非要吞船，只是一个人撑两条船撑不过来。你们最后说定：两家轮流撑，客钱各记各的。",
          "fx": {
            "good": 3
          },
          "costs": [
            "欠赵三一顿酒"
          ],
          "months": 1,
          "factTypes": [
            "family.ferry_pact"
          ],
          "followUp": {
            "id": "c_family_boat_echo",
            "delayMonths": 36
          }
        },
        {
          "id": "ch2",
          "label": "把旧账本交给镇公所，让镇上按规矩评这份垫钱",
          "hint": "交镇公所",
          "approach": "trade",
          "outcome": "镇公所的老书吏翻完账本，判陈家按年还赵三垫的钱，不收利；渡口仍归陈家撑。赵三嘴上不服，到底按了手印。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "镇上记下陈家欠款"
          ],
          "months": 1,
          "factTypes": [
            "family.debt_split"
          ],
          "followUp": {
            "id": "c_family_boat_echo",
            "delayMonths": 36
          }
        },
        {
          "id": "ch3",
          "label": "把收据还给陈小满，退出这场谈账",
          "hint": "不替两家谈",
          "approach": "exit",
          "outcome": "你把收据放回陈小满手里，提着空茶碗走了。身后赵三还在说话，声音越来越低。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "family.left"
          ]
        }
      ]
    },
    {
      "id": "c_family_boat_echo",
      "title": "多年后的渡口",
      "kind": "consequence",
      "tags": [
        "sample",
        "family",
        "livelihood",
        "echo",
        "consequence"
      ],
      "requires": [
        {
          "anyFact": [
            "family.repaired_boat",
            "family.moved",
            "family.debt_cleared",
            "family.debt_paid",
            "family.ferry_pact",
            "family.debt_split"
          ]
        }
      ],
      "text": "几年过去，你又一次路过青石镇外的渡口。河岸边的石阶重新砌过，渡船换了一条新篷。陈小满已经能一个人撑船，船头挂着一块写着「陈」字的旧木牌。\n\n她看见你，先把船靠稳，才认出你来：「是你啊。我爹的腿好多了，现在在家补网。」她顿了顿，又说：「那年要不是有人搭了把手，这条船早没了。」",
      "speaker": "陈小满",
      "say": "船还在，渡口就还在。你这次过河，不收钱。",
      "causal": {
        "who": "陈小满想把这几年的日子说给你听；渡口的人还记着当年搭手的人。",
        "whyNow": "几年后你恰好又路过这个渡口。",
        "whyYou": "陈小满认出了你，不是听谁说的，是当年见过你。",
        "nextStep": "她只留你喝碗热茶，不打算再求你做什么。",
        "time": "几年后的一个午后",
        "spot": "ferry",
        "evidence": [
          "船头新漆的「陈」字木牌",
          "石阶上重新砌过的旧痕"
        ],
        "refuse": "你只喝了一碗茶便走了，渡口照常撑船，日子没有因为你停下的这一会儿改变什么。"
      },
      "roles": [
        {
          "id": "chen_xiaoman",
          "name": "陈小满",
          "role": "陈家渡船女儿"
        },
        {
          "id": "chen_ashui",
          "name": "陈阿水",
          "role": "陈家渡船船主"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_moved",
          "when": {
            "fact": "family.moved"
          },
          "body": "陈小满说那年卖了船搬去城里，在码头做了两年工，攒下钱又回来把船赎了回来。「城里码头累，可学会了记账。回来撑船，心里踏实。」"
        },
        {
          "id": "v_pact",
          "when": {
            "fact": "family.ferry_pact"
          },
          "body": "渡口如今两条船轮流撑，赵三那条船也换了新篷。陈小满说赵三前年病了，是他儿子在撑，两家不再为客源红脸。"
        },
        {
          "id": "v_world",
          "when": {
            "worldType": "修仙"
          },
          "body": "仙城地界变化快，渡口却还是老样子。陈小满说前阵子有修士要包船，她没答应——渡口是给镇上人过的，不是给谁包场的。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "接过茶碗，坐下来听陈小满讲这几年的日子",
          "hint": "叙旧",
          "approach": "favor",
          "outcome": "你坐在石阶上听她讲：哪年涨水，哪年添了篷，哪年赵三家的儿子也来帮忙撑船。茶不贵，话也不响，你却记住了这条船是怎么撑到今天的。",
          "fx": {
            "good": 2,
            "heart": -1
          },
          "costs": [
            "耗去半日听她讲完"
          ],
          "months": 1,
          "factTypes": [
            "family.reunion"
          ]
        },
        {
          "id": "ch1",
          "label": "把船钱压在碗底，不惊动她，继续赶路",
          "hint": "悄悄离开",
          "approach": "exit",
          "outcome": "你趁她转身收缆绳，把茶钱压在碗底，沿着河岸走了。身后传来竹篙点水的声音，不紧不慢。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "family.echo_left"
          ]
        }
      ]
    },
    {
      "id": "c_family_boat_news",
      "title": "青石镇的消息",
      "kind": "rumor",
      "tags": [
        "sample",
        "family",
        "livelihood",
        "rumor"
      ],
      "mode": "rumor",
      "requires": [
        {
          "type": "fact",
          "id": "family.left"
        }
      ],
      "text": "几个月后，你在别处的集市听见有人提起青石镇渡口：修船行到底把陈家的旧船拖走了，陈阿水一家搬去了城里码头；也有人说赵三接了渡口，过河钱涨了两文。说话的人并不认得陈家，只是当一桩闲话讲。\n\n你没有接话。那些事发生的时候，你已经不在渡口了。",
      "speaker": "集市茶客",
      "say": "听说那条渡船换了主，过河贵了。也不知那家人后来怎样。",
      "causal": {
        "who": "集市茶客只是闲话；陈家与赵三各过各的日子，没人来找你。",
        "whyNow": "几个月后消息才传到这座集市。",
        "whyYou": "你恰好在茶摊歇脚，听见了青石镇的名字。",
        "nextStep": "消息会慢慢沉下去；你回不回去，都不影响渡口已经换了主。",
        "time": "离开渡口数月后",
        "spot": "market",
        "evidence": [
          "茶客话里对不上的船钱数",
          "茶摊上印着青石镇旧号的粗碗"
        ],
        "refuse": "你没有接话，青石镇的消息在集市上散了。"
      },
      "roles": [
        {
          "id": "market_talker",
          "name": "集市茶客",
          "role": "过路茶客"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过的地方多了，知道这种闲话里真一半假一半：船可能真换了主，过河钱也未必涨了两文。只是那家人已经不在渡口了。"
        },
        {
          "id": "v_season",
          "when": {
            "season": "autumn"
          },
          "body": "秋集人多，茶摊上说话声杂。提青石镇的人说完就低头吃面，像是怕被人追问。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "qingming"
          },
          "body": "若在青冥剑界，茶摊上的消息沿着水路走；陈家的船去了哪个码头，船户们比镇上账本记得还清。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "放下茶钱，听完就算",
          "hint": "不回头",
          "approach": "exit",
          "outcome": "你没有追问，也没有动身。茶客很快换了话题，青石镇三个字混进集市的人声里。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "family.news_ignored"
          ]
        },
        {
          "id": "ch1",
          "label": "向茶客问清陈家搬去了哪个码头",
          "hint": "问一句",
          "approach": "evidence",
          "outcome": "茶客想了半天，只说听说在城东码头附近。你把地址记在心里，没有立刻动身。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "耗去半日问话"
          ],
          "months": 1,
          "factTypes": [
            "family.news_heard"
          ]
        }
      ]
    },
    {
      "id": "c_cross_three_start",
      "title": "修不好的三界航标",
      "kind": "commission",
      "tags": [
        "sample",
        "cross_world",
        "commission"
      ],
      "requires": [
        {
          "type": "ageMin",
          "value": 96
        }
      ],
      "text": "渡口边的老匠人秦伯守着一座半人高的旧航标。航标里的三枚刻度片都碎了，只剩三个空槽：一槽要青冥剑界的剑痕拓片，一槽要星墟残界的星轨刻度，一槽要机甲残界的旧编号牌。\n\n秦伯说这座航标早年能照见三界水路，如今只能当灯台用。他拍了拍空槽：「我老了，走不动三界。你要是有脚力，替我把三样东西凑齐，我教你点航标。」",
      "speaker": "秦伯",
      "say": "三样东西，三界各一样。凑不齐，航标就只是一盏普通灯。",
      "causal": {
        "who": "老匠人秦伯想修好三界航标，让渡口船户在界路错位时还能找到回家的水线；他没脚力再走三界。",
        "whyNow": "航标的最后一盏旧灯芯快烧尽了，秦伯想在灯灭前把空槽填上。",
        "whyYou": "你常在渡口来去，又肯听一个老匠人把话说完。",
        "nextStep": "若没人接，秦伯会把空槽用木片封死，航标从此只作普通灯台。",
        "time": "秦伯灯芯烧尽前的这个月",
        "spot": "ferry",
        "evidence": [
          "航标背面刻着三界水线",
          "三个空槽边缘留着不同材质的磨痕"
        ],
        "refuse": "秦伯用木片封死空槽，航标只作普通灯台，渡口船户再没人提三界水路。"
      },
      "roles": [
        {
          "id": "qin_bo",
          "name": "秦伯",
          "role": "渡口老匠人"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "修仙"
          },
          "body": "修仙界的渡口也有人走界路，只是多数人宁可绕远。秦伯说航标修好能省三天脚程，可三界的东西不是有钱就买得到。"
        },
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过不少界域，知道三界各有各的规矩：剑界认剑痕，星墟认星轨，机甲界认编号。秦伯要的不是值钱货，是能嵌进航标的东西。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "应下这桩托付，先去青冥剑界取剑痕拓片",
          "hint": "应下修标",
          "approach": "favor",
          "outcome": "秦伯把航标背面的三界水线拓了一份给你。你把拓片收进怀里，记住了三个空槽各自的形状。",
          "fx": {
            "good": 2
          },
          "costs": [
            "应下一桩托付"
          ],
          "months": 1,
          "factTypes": [
            "cross.accepted"
          ],
          "followUp": {
            "id": "c_cross_three_qingming",
            "delayMonths": 1
          }
        },
        {
          "id": "ch1",
          "label": "先问清航标要照哪条水路，再决定接不接",
          "hint": "问清水路",
          "approach": "evidence",
          "outcome": "秦伯指着航标背面的旧刻线说，照的是三界交界的回水线，不是谁家的仙路。你听完，觉得这桩事值得走一趟。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "耗去半日"
          ],
          "months": 1,
          "factTypes": [
            "cross.accepted"
          ],
          "followUp": {
            "id": "c_cross_three_qingming",
            "delayMonths": 1
          }
        },
        {
          "id": "ch2",
          "label": "把修航标的事记在心里，先继续赶自己的路",
          "hint": "暂不应下",
          "approach": "exit",
          "outcome": "你没有应下，也没把话说死。秦伯把拓片收回袖里，继续擦那盏旧灯。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "cross.declined"
          ]
        }
      ]
    },
    {
      "id": "c_cross_three_qingming",
      "title": "青冥剑界的剑痕拓片",
      "kind": "clue",
      "tags": [
        "sample",
        "cross_world",
        "qingming",
        "clue"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "cross.accepted"
        },
        {
          "type": "worldVisited",
          "id": "qingming"
        }
      ],
      "text": "你带着航标水线拓片来到青冥剑界。万剑宗遗址的半座试剑台上留着一道旧剑痕，正好与航标第一个空槽的弧度对得上。守遗址的老剑奴说，拓剑痕可以，但得先让他看你握得稳不稳剑。\n\n遗址外还有几个剑宗弟子在练剑，听见你要拓痕，抱着剑站在一旁看。",
      "speaker": "老剑奴",
      "say": "剑痕不是拓着好看的。握不稳剑的人，拓下来的只是一张墨纸。",
      "causal": {
        "who": "老剑奴想确认来拓痕的人不是附庸风雅的过客；剑宗弟子想看看外乡人凭什么动遗址的剑痕。",
        "whyNow": "试剑台石面近日又裂了一道缝，剑痕随时可能被雨水冲淡。",
        "whyYou": "你带着航标水线拓片来，老剑奴认得秦伯的手艺。",
        "nextStep": "若没人拓，雨水会顺着裂缝把剑痕冲淡，航标第一槽永远填不上。",
        "time": "到青冥剑界后的第一个晴日",
        "spot": "sect",
        "evidence": [
          "试剑台上的旧剑痕与航标空槽弧度相合",
          "石缝里新渗的雨水"
        ],
        "refuse": "雨水冲淡了剑痕，老剑奴把试剑台封了起来，航标第一槽空着。"
      },
      "roles": [
        {
          "id": "old_sword",
          "name": "老剑奴",
          "role": "万剑宗遗址守台人"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "world": "qingming"
          },
          "body": "青冥剑界的天光落在试剑台上，剑痕像一道没干的水。老剑奴把一块旧拓纸递给你，又指了指台边的青石：「先站上去，别急着伸手。」"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:evidence"
          },
          "body": "你先前在剑城查过磨剑石的事，剑宗里有人记得你办事讲证据。老剑奴听你说明来意，没再为难，只让你把拓纸铺平。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "站上试剑台稳住呼吸，按老剑奴的指点拓下剑痕",
          "hint": "拓剑痕",
          "approach": "craft",
          "outcome": "你按老剑奴的指点站定，把拓纸覆在剑痕上，墨色一寸寸吃进石纹。拓片揭下来时，剑痕的弧度与航标空槽严丝合缝。老剑奴点了点头。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "耗去半日"
          ],
          "months": 1,
          "factTypes": [
            "cross.qingming"
          ]
        },
        {
          "id": "ch1",
          "label": "先请老剑奴喝一壶酒，听他讲这道剑痕的来历",
          "hint": "问来历",
          "approach": "favor",
          "outcome": "一壶酒下去，老剑奴讲起当年试剑台上的旧事，顺手替你按住拓纸边角。拓片成了，他还把台边一块碎剑石塞给你作记号。",
          "fx": {
            "good": 2
          },
          "costs": [
            "一壶酒钱"
          ],
          "months": 1,
          "factTypes": [
            "cross.qingming"
          ]
        },
        {
          "id": "ch2",
          "label": "拿断锋寒铁去剑影黑市换一张现成拓片",
          "hint": "买拓片",
          "approach": "trade",
          "outcome": "黑市摊主收下寒铁，翻出一张旧拓片。拓痕确实对得上，只是纸角缺了一块。你补了半日墨，勉强能用。",
          "fx": {
            "stones": -6
          },
          "costs": [
            "断锋寒铁 -1"
          ],
          "months": 1,
          "factTypes": [
            "cross.qingming"
          ]
        },
        {
          "id": "ch3",
          "label": "把拓纸留在试剑台，转身离开遗址",
          "hint": "不取剑痕",
          "approach": "exit",
          "outcome": "你把拓纸压在台角，没有拓。走出遗址时，剑宗弟子的练剑声还在身后响着。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "cross.qingming_skipped"
          ]
        }
      ]
    },
    {
      "id": "c_cross_three_xingxu",
      "title": "星墟的星轨刻度",
      "kind": "clue",
      "tags": [
        "sample",
        "cross_world",
        "xingxu",
        "clue"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "cross.accepted"
        },
        {
          "type": "worldVisited",
          "id": "xingxu"
        }
      ],
      "text": "星墟残界的天枢观星台上，旧星轨仪的刻度盘缺了一角，缺口的弧度正好与航标第二槽相合。观星者阿星说，刻度盘不能硬撬，得先按当夜星位把仪器重新对准。\n\n今夜星轨正转到旧刻度上，错过就要再等一月。阿星把校星尺递给你，让你决定怎么取。",
      "speaker": "阿星",
      "say": "刻度能拓，但得先让星轨仪认你。它不认人，只认星位。",
      "causal": {
        "who": "观星者阿星想保住旧星轨仪，又愿意替修航标出一份力；星轨仪只认星位不认人。",
        "whyNow": "今夜星轨正转到旧刻度，错过要再等一月。",
        "whyYou": "你带着航标水线拓片来，阿星认出那是秦伯的手艺。",
        "nextStep": "若今夜不取，星轨仪会转回旧位，刻度缺口又要等下一月。",
        "time": "星轨转到旧刻度的今夜",
        "spot": "temple",
        "evidence": [
          "刻度盘缺口与航标第二槽相合",
          "星轨仪上的旧星位刻线"
        ],
        "refuse": "星轨转过旧位，刻度缺口没拓下来，航标第二槽还得再等一月。"
      },
      "roles": [
        {
          "id": "axing",
          "name": "阿星",
          "role": "观星者"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "world": "xingxu"
          },
          "body": "星墟的夜风带着星尘味，观星台上的刻度盘在星光下泛着冷光。阿星把星图摊在石台上，指着旧刻度说：「就是今夜。」"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:craft"
          },
          "body": "你之前在星墟校过星轨仪，阿星记得你的手稳。他把校星尺直接递到你手里，没再多问。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "扶稳校星尺，按星位把旧刻度拓在薄纸上",
          "hint": "校星拓刻",
          "approach": "craft",
          "outcome": "你扶稳尺，阿星报星位，薄纸覆上刻度盘。星轨转过旧位的那一刻，刻度完整地落在纸上，连缺口边缘的细纹都清清楚楚。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "耗去半夜"
          ],
          "months": 1,
          "factTypes": [
            "cross.xingxu"
          ]
        },
        {
          "id": "ch1",
          "label": "替阿星守一夜观星台，换他亲手拓下刻度",
          "hint": "守台换拓",
          "approach": "favor",
          "outcome": "你在观星台守了一夜，替阿星记下星位。天亮前他把拓好的刻度纸交给你，纸角还带着星尘的凉意。",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠阿星一夜人情"
          ],
          "months": 1,
          "factTypes": [
            "cross.xingxu"
          ]
        },
        {
          "id": "ch2",
          "label": "拿星髓神铁去星骸黑市换一块旧刻度片",
          "hint": "换刻度片",
          "approach": "trade",
          "outcome": "黑市摊主收下星髓神铁，从旧匣里翻出一块刻度片。刻度片有些磨损，但还嵌得进航标第二槽。",
          "fx": {
            "stones": -8
          },
          "costs": [
            "星髓神铁 -1"
          ],
          "months": 1,
          "factTypes": [
            "cross.xingxu"
          ]
        },
        {
          "id": "ch3",
          "label": "把校星尺放回石台，离开观星台",
          "hint": "不取刻度",
          "approach": "exit",
          "outcome": "你把尺放回原处，没有拓。走下观星台时，星轨仪还在慢慢转着。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "cross.xingxu_skipped"
          ]
        }
      ]
    },
    {
      "id": "c_cross_three_jiashi",
      "title": "机甲残界的旧编号牌",
      "kind": "clue",
      "tags": [
        "sample",
        "cross_world",
        "jiashi",
        "clue"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "cross.accepted"
        },
        {
          "type": "worldVisited",
          "id": "jiashi"
        }
      ],
      "text": "机甲残界的军团旧厂里，流水线还在慢慢转。航标第三槽要一枚旧编号牌，牌上的号码得是军团早年给航标工用的那批。旧厂的守卫机兵只认完整编号，不认人。\n\n拾荒者阿零说，旧厂库房里还压着一箱没发出去的旧牌，可门口那台机兵每隔一刻扫一次。他指了指库房侧窗：「你要是能进去，我替你望风。」",
      "speaker": "阿零",
      "say": "牌就在里头。机兵只认编号，不认好人坏人。",
      "causal": {
        "who": "拾荒者阿零想帮修航标，也怕机兵；旧厂机兵按旧编号守着库房。",
        "whyNow": "旧厂今晚换岗，换岗前机兵扫描最松。",
        "whyYou": "你带着航标水线拓片来，阿零知道你不是军团的人。",
        "nextStep": "若今晚不进库房，下一批旧牌会被当废铁熔掉，航标第三槽就空了。",
        "time": "旧厂换岗前的半个时辰",
        "spot": "sect",
        "evidence": [
          "库房里码着的旧编号牌",
          "机兵扫描灯每隔一刻转一次"
        ],
        "refuse": "旧牌被当废铁熔掉，航标第三槽空着，秦伯只能拿木片补上。"
      },
      "roles": [
        {
          "id": "aling",
          "name": "阿零",
          "role": "拾荒者"
        },
        {
          "id": "js_sentry",
          "name": "守卫机兵",
          "role": "旧厂守卫机兵"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "world": "jiashi"
          },
          "body": "机甲残界的铁锈味从旧厂里飘出来。阿零蹲在侧窗下，用粉笔在地上画了机兵扫描的间隔，正好够一个人进出。"
        },
        {
          "id": "v_fact",
          "when": {
            "fact": "content:approach:evidence"
          },
          "body": "你之前在据点查过编号牌的注销记录，知道旧厂库房里有一批没发出去的航标工牌。阿零听你说得清楚，主动去引开机兵。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "等扫描灯转过去，从侧窗翻进库房取一枚旧牌",
          "hint": "翻窗取牌",
          "approach": "evidence",
          "outcome": "你等扫描灯转过去，从侧窗翻进库房，在木箱最上层摸到一枚还没发出去的旧牌。牌上的号码正好是航标工那批。你退出来时，机兵刚好转过灯。",
          "fx": {
            "insight": 1
          },
          "costs": [
            "沾了一身机油"
          ],
          "months": 1,
          "factTypes": [
            "cross.jiashi"
          ]
        },
        {
          "id": "ch1",
          "label": "让阿零引开机兵，你从正门走进去取牌",
          "hint": "引开机兵",
          "approach": "favor",
          "outcome": "阿零故意在厂区另一头弄响铁皮，机兵转了头。你从正门走进库房，取牌、出门、回到侧巷，前后不过十息。阿零喘着气笑：「这活我熟。」",
          "fx": {
            "good": 2
          },
          "costs": [
            "欠阿零一次望风"
          ],
          "months": 1,
          "factTypes": [
            "cross.jiashi"
          ]
        },
        {
          "id": "ch2",
          "label": "拿寒晶装甲去黑匣黑市换一枚航标工旧牌",
          "hint": "买旧牌",
          "approach": "trade",
          "outcome": "黑匣摊主收了寒晶装甲，从柜台底下摸出一枚旧牌。牌面磨得发亮，号码倒还对得上。阿零看了一眼，说这枚比他预想的还合适。",
          "fx": {
            "stones": -7
          },
          "costs": [
            "寒晶装甲 -1"
          ],
          "months": 1,
          "factTypes": [
            "cross.jiashi"
          ]
        },
        {
          "id": "ch3",
          "label": "把侧窗掩好，退出军团旧厂",
          "hint": "不取旧牌",
          "approach": "exit",
          "outcome": "你没有进库房。阿零把粉笔印擦掉，旧厂里机兵的扫描灯还在慢慢转。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "cross.jiashi_skipped"
          ]
        }
      ]
    },
    {
      "id": "c_cross_three_finish",
      "title": "三界航标亮灯",
      "kind": "commission",
      "tags": [
        "sample",
        "cross_world",
        "commission"
      ],
      "requires": [
        {
          "type": "fact",
          "id": "cross.qingming"
        },
        {
          "type": "fact",
          "id": "cross.xingxu"
        },
        {
          "type": "fact",
          "id": "cross.jiashi"
        }
      ],
      "text": "你带着三样东西回到渡口。秦伯把剑痕拓片、星轨刻度和旧编号牌依次嵌进航标空槽，最后把灯芯点上。航标里传来三声轻响，灯光照在河面上，映出三条交错的水线。\n\n秦伯退后两步，看着航标亮起来，没有说「只有你能修好」之类的话，只把擦灯布递给你：「灯亮了。往后谁路过都能借这一点光，怎么用，你自己定。」",
      "speaker": "秦伯",
      "say": "灯亮了，就归渡口。你要拿去换钱、送人，还是留在这里，都由你。",
      "causal": {
        "who": "秦伯想看见航标亮起；渡口船户与过路人都能借这一点光。",
        "whyNow": "三样东西齐了，灯芯还能点最后一次。",
        "whyYou": "三界的东西是你一趟趟取回来的。",
        "nextStep": "航标亮起后，渡口会多一条夜间水线；你若想把光挪作他用，也有人愿意出价。",
        "time": "三样东西凑齐的当夜",
        "spot": "ferry",
        "evidence": [
          "航标三个空槽都已嵌满",
          "灯芯上跳动的三色火苗"
        ],
        "refuse": "秦伯把航标留在渡口，灯光照常亮起，只是没人记得是谁凑齐了三样东西。"
      },
      "roles": [
        {
          "id": "qin_bo",
          "name": "秦伯",
          "role": "渡口老匠人"
        }
      ],
      "cooldown": 0,
      "variants": [
        {
          "id": "v_world",
          "when": {
            "worldType": "修仙"
          },
          "body": "航标亮起时，青冥剑界方向的云层被照出一道细缝。秦伯说这条水线能照见三界渡口，却照不见什么仙门，借光的人得自己撑船。"
        },
        {
          "id": "v_age",
          "when": {
            "ageMin": 240
          },
          "body": "你走过三界，见过太多把好东西说成天命的人。此刻航标只是亮着，照见河面，照见渡船，没有别的意思。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "把航标留在渡口，教陈小满和船户怎么点灯护灯",
          "hint": "留在渡口",
          "approach": "favor",
          "outcome": "你把点灯护灯的法子教给渡口船户，秦伯在旁边补充。航标从此立在渡口，夜里过河的船能看见三条水线，船户们轮流添灯油。",
          "fx": {
            "good": 4
          },
          "costs": [
            "欠渡口一份看护"
          ],
          "months": 1,
          "factTypes": [
            "cross.completed",
            "cross.beacon_ferry"
          ]
        },
        {
          "id": "ch1",
          "label": "把航标图样抄给商会，换一笔修渡口的钱",
          "hint": "换修渡钱",
          "approach": "trade",
          "outcome": "商会看了航标图样，愿意出一笔灵石修渡口石阶，条件是航标图样归商会。秦伯没拦，只把灯芯添满：「图样归谁不要紧，灯得亮着。」",
          "fx": {
            "stones": 24,
            "good": 2
          },
          "costs": [
            "图样归商会"
          ],
          "months": 1,
          "factTypes": [
            "cross.completed",
            "cross.beacon_guild"
          ]
        },
        {
          "id": "ch2",
          "label": "把三界航标的事写成短记，贴在渡口茶摊",
          "hint": "写成短记",
          "approach": "evidence",
          "outcome": "你把三样东西的来历写成一张短记，贴在茶摊墙上。过路的人看完，有人问青冥剑界的路，有人问星墟的星轨，渡口比从前热闹了些。",
          "fx": {
            "insight": 2,
            "good": 2
          },
          "costs": [
            "耗去半日写字"
          ],
          "months": 1,
          "factTypes": [
            "cross.completed",
            "cross.beacon_notes"
          ]
        },
        {
          "id": "ch3",
          "label": "把灯吹灭，带着三样东西离开渡口",
          "hint": "不点这盏灯",
          "approach": "exit",
          "outcome": "你把三样东西从空槽里取出来，吹灭了灯。秦伯看着你，没说话，把擦灯布收了回去。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true,
          "factTypes": [
            "cross.abandoned"
          ]
        }
      ]
    },
    {
      "id": "c_death_review_plain",
      "title": "此生回顾",
      "kind": "consequence",
      "tags": [
        "death",
        "review",
        "consequence"
      ],
      "mode": "death",
      "requires": [],
      "cooldown": 0,
      "text": "你走到这一世的尽头。屋里很安静，窗外有风，远处有人家的灯还亮着。",
      "speaker": "",
      "say": "",
      "causal": {
        "who": "你自己在回望这一生；没有谁在等你交出什么。",
        "whyNow": "寿元走到尽头，往事一件件回到眼前。",
        "whyYou": "这是你走过的一生，只属于你。",
        "nextStep": "灯会有人添，路会有人走；你的名字留在认识你的人嘴里。",
        "time": "临终前",
        "spot": "home",
        "evidence": [
          "你记得的几场雨",
          "你帮过的人与帮过你的人"
        ],
        "refuse": "你安静地合上眼，世界照常转下去。"
      },
      "roles": [],
      "variants": [
        {
          "id": "v_shop",
          "when": {
            "fact": "life.shop_opened"
          },
          "body": "你想起自己曾守过一间铺子：开张那天手忙脚乱，后来也能把账算清，把熟客的名字记住。"
        },
        {
          "id": "v_spouse",
          "when": {
            "fact": "life.married"
          },
          "body": "你想起有个人曾与你同守一盏灯，日子有争吵也有热饭；这段缘分是你自己走出来的，不是谁写好的。"
        },
        {
          "id": "v_alone",
          "when": {
            "notFact": "life.married"
          },
          "body": "你想起自己多数时候是一个人走：一个人赶路，一个人吃饭，也一个人在雨里替陌生人搭过一把手。"
        },
        {
          "id": "v_seal",
          "when": {
            "fact": "seal.left"
          },
          "body": "你想起某一年在渡口看见一枚旧铜印，你没有伸手。后来它归了谁，你只在茶摊上听过几句消息。"
        },
        {
          "id": "v_family",
          "when": {
            "fact": "family.reunion"
          },
          "body": "你想起青石镇渡口那条旧船，想起陈小满递来的那碗热茶。那户人家的日子还在过，与你有没有天命无关。"
        },
        {
          "id": "v_world",
          "when": {
            "world": "qingming"
          },
          "body": "若在青冥剑界，窗外或许会传来磨剑声；你这一生没有剑宗玉牌，也没有谁替你立传，只有记得你的人偶尔提起。"
        }
      ],
      "choices": [
        {
          "id": "ch0",
          "label": "合上眼，把这一世轻轻放下",
          "hint": "落幕",
          "approach": "exit",
          "outcome": "你合上眼。窗外的风停了，远处那盏灯还亮着。",
          "fx": {},
          "costs": [],
          "months": 0,
          "exit": true
        }
      ]
    }
  ]
};
})();
