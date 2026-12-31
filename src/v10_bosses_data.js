(function(root){
'use strict';
function B(id, name, title, realm, signature, mechanics, scout, extra){
  var row = Object.assign({
    id:id, name:name, title:title, realm:realm, signature:signature, mechanics:mechanics,
    hp:260 + realm * 105, atk:24 + realm * 8, def:10 + realm * 3.5, speed:14 + realm * 1.4,
    phases:[{ at:.64, name:'一转', atkMult:1.12, shieldPct:.08 }, { at:.3, name:'二转', atkMult:1.24, speedAdd:3 }],
    charge:{ name:'蓄势一击', mult:2.15, turns:1, breakAt:1 },
    weakpoint:{ kind:'破招后', turns:2, dmgMult:1.35 },
    summon:{ name:'随从', hpPct:.2, atkPct:.22, every:3, max:2 },
    reflect:{ pct:.16, turns:1, every:4 },
    domain:{ name:'镇压领域', turns:2, playerSpeed:-.18, healScale:.7, dodge:false, every:5 },
    rewind:{ once:true, trigger:0, restore:.42 },
    berserk:{ at:.28, atk:.38, speed:.22, once:1 },
    rules:{},
    scout:scout,
    reward:{ stones:0, insight:0 }
  }, extra || {});
  if(extra && extra.phases) row.phases = extra.phases;
  return row;
}

var bosses = [
  B('boss_01','赤霄剑傀','试剑台守灵',1,'剑意反震',
    ['multiPhase','charge','weakpoint','reflect'],
    { weakness:'蓄力时用破招打断，可令剑傀露出 2 回合弱点。', warning:'赤霄剑傀蓄势后会斩出贯穿一击。', counters:['break','defend','dodge'] },
    { charge:{ name:'赤霄断岳', mult:2.05, turns:1, breakAt:1 }, reflect:{ pct:.18, turns:1, every:3 }, rules:{ schoolEdge:'sword' } }),

  B('boss_02','玄甲犀王','荒原撞阵者',2,'冲撞击退',
    ['multiPhase','charge','weakpoint','summon'],
    { weakness:'冲撞前摇长达一回合，破招或闪避后可反打。', warning:'玄甲犀王低头刨蹄，下一击会撞飞前排。', counters:['dodge','break','counter'] },
    { charge:{ name:'裂地狂冲', mult:2.35, turns:2, breakAt:2 }, summon:{ name:'铁甲犀驹', hpPct:.22, atkPct:.2, every:4, max:1 }, weakpoint:{ kind:'闪避冲撞后', turns:2, dmgMult:1.45 }, rules:{ knockback:true } }),

  B('boss_03','青鸾丹后','百草谷叛师',2,'丹毒回流',
    ['multiPhase','summon','domain','berserk'],
    { weakness:'她的丹炉召唤物会为她回血；先清召唤物并集中破招。', warning:'丹后开炉时会种下延迟丹毒。', counters:['aoe','break','cleanse'] },
    { summon:{ name:'药人炉傀', hpPct:.24, atkPct:.14, every:3, max:2, healsBoss:.03 }, domain:{ name:'百草毒炉', turns:2, playerSpeed:-.12, healScale:.55, dodge:false, every:4 }, charge:{ name:'九转炸炉', mult:2.0, turns:1, breakAt:1 }, rules:{ poisonAura:1 } }),

  B('boss_04','血河老祖','冥河旧魔',3,'血海借命',
    ['multiPhase','charge','berserk','summon'],
    { weakness:'吸血需要打中活体；用护盾和减疗压低他的续航。', warning:'血河老祖召出血奴并准备血祭。', counters:['healBlock','shield','aoe'] },
    { charge:{ name:'血海无量', mult:2.45, turns:1, breakAt:1 }, summon:{ name:'血河奴', hpPct:.18, atkPct:.2, every:2, max:2, healsBoss:.025 }, berserk:{ at:.3, atk:.45, speed:.2, once:1 }, rules:{ lifesteal:.22 } }),

  B('boss_05','万符真人','朱砂观主',2,'符印回环',
    ['multiPhase','reflect','weakpoint','domain'],
    { weakness:'符阵反震只持续一回合，看到预警后改用破招或蓄力。', warning:'万符真人会在反震符阵亮起后反击。', counters:['defend','break','dispel'] },
    { reflect:{ pct:.32, turns:2, every:3 }, domain:{ name:'万符封灵', turns:2, playerSpeed:-.2, healScale:.72, dodge:true, every:4 }, charge:{ name:'太上符雨', mult:1.95, turns:1, breakAt:1 }, phases:[{ at:.62, name:'符海', atkMult:1.1 },{ at:.28, name:'敕令', atkMult:1.28, speedAdd:4 }], rules:{ cooldownTax:1 } }),

  B('boss_06','九宫阵灵','古阵中枢',3,'阵位挪移',
    ['multiPhase','domain','summon','weakpoint'],
    { weakness:'阵灵在变换阵位时防御归零；保留破招打断即可制造弱点。', warning:'阵位转移会展开两回合压制领域。', counters:['break','aoe','shield'] },
    { domain:{ name:'九宫绝域', turns:3, playerSpeed:-.25, healScale:.68, dodge:false, every:3 }, summon:{ name:'阵眼傀', hpPct:.24, atkPct:.16, every:3, max:3, shieldBoss:.02 }, charge:{ name:'九宫绞杀', mult:2.2, turns:2, breakAt:2 }, rules:{ damageScale:.9 } }),

  B('boss_07','噬月狼皇','北原妖主',3,'月蚀连扑',
    ['multiPhase','charge','summon','berserk'],
    { weakness:'狼皇残血会狂暴；留控制与破招，不要在它召狼时空过。', warning:'狼皇仰月长啸，下回合会连续扑击。', counters:['aoe','break','stun'] },
    { charge:{ name:'月蚀三连', mult:1.35, hits:3, turns:1, breakAt:1 }, summon:{ name:'月影狼', hpPct:.2, atkPct:.25, every:3, max:2 }, berserk:{ at:.32, atk:.5, speed:.35, once:1 }, phases:[{ at:.6, name:'血月', atkMult:1.15, speedAdd:3 },{ at:.25, name:'蚀月', atkMult:1.3, speedAdd:5 }], rules:{ multiAttack:true } }),

  B('boss_08','幽冥鬼母','黄泉渡船人',3,'魂灯借命',
    ['multiPhase','summon','rewind','domain'],
    { weakness:'鬼母第一次濒死会回溯魂灯；提前留爆发，别把关键技能交在灯灭前。', warning:'魂灯闪烁时，她会在濒死时回溯到四成气血。', counters:['burst','break','aoe'] },
    { rewind:{ once:true, trigger:0, restore:.44 }, summon:{ name:'引魂灯', hpPct:.2, atkPct:.18, every:3, max:2 }, domain:{ name:'忘川雾', turns:2, playerSpeed:-.16, healScale:.6, dodge:true, every:4 }, charge:{ name:'百鬼索命', mult:2.1, turns:1, breakAt:1 }, rules:{ spiritDrain:2 } }),

  B('boss_09','紫霄雷兽','云巅雷劫化身',4,'引雷蓄爆',
    ['multiPhase','charge','weakpoint','berserk'],
    { weakness:'雷兽每回合吸收雷伤；不要在引雷高时硬打，先破招泄雷。', warning:'雷兽开始吸雷，下一击会释放紫霄雷暴。', counters:['break','defend','dodge'] },
    { charge:{ name:'紫霄雷暴', mult:2.5, turns:1, breakAt:1 }, berserk:{ at:.35, atk:.42, speed:.35, once:1 }, phases:[{ at:.56, name:'雷云', atkMult:1.14, speedAdd:3 },{ at:.25, name:'雷劫', atkMult:1.32, speedAdd:5 }], rules:{ thunderAbsorb:true, reflectElement:'thunder' } }),

  B('boss_10','万毒蛛母','南疆瘴母',3,'毒巢生态',
    ['multiPhase','summon','domain','weakpoint'],
    { weakness:'蛛母靠小蛛叠毒，毒盾与范围技能能一次清巢。', warning:'蛛巢开启后，每回合都会孵化新毒蛛。', counters:['aoe','cleanse','shield'] },
    { summon:{ name:'碧毒幼蛛', hpPct:.16, atkPct:.16, every:2, max:3, poisonOnHit:1 }, domain:{ name:'万毒天幕', turns:3, playerSpeed:-.14, healScale:.5, dodge:false, every:3 }, charge:{ name:'毒潮喷吐', mult:1.9, turns:2, breakAt:2 }, weakpoint:{ kind:'清空蛛群后', turns:2, dmgMult:1.4 }, rules:{ poisonAura:2 } }),

  B('boss_11','时砂古树','岁月枯荣',4,'年轮回溯',
    ['multiPhase','rewind','domain','weakpoint'],
    { weakness:'古树回春会把伤势倒回；在其蓄力期打出破招可阻止回溯。', warning:'年轮倒转，古树准备把伤口拨回三成之前。', counters:['break','burst','healBlock'] },
    { rewind:{ once:true, trigger:.12, restore:.48 }, domain:{ name:'时滞林海', turns:3, playerSpeed:-.28, healScale:.7, dodge:false, every:3 }, charge:{ name:'万古年轮', mult:2.25, turns:1, breakAt:1 }, phases:[{ at:.52, name:'枯季', atkMult:1.12, speedAdd:2 },{ at:.22, name:'荣季', atkMult:1.26, speedAdd:5 }], rules:{ cooldownTax:1, extraEnemyTurnEvery:5 } }),

  B('boss_12','轮回镜主','因果旧影',4,'镜像因果',
    ['multiPhase','reflect','rewind','domain'],
    { weakness:'镜主复制你的增益并反震；先用转嫁/驱散，再破招打穿镜面。', warning:'镜面亮起时会复制你最近一次增益并反震。', counters:['dispel','break','shield'] },
    { reflect:{ pct:.28, turns:2, every:3 }, rewind:{ once:true, trigger:0, restore:.4 }, domain:{ name:'因果镜域', turns:2, playerSpeed:-.2, healScale:.65, dodge:true, every:4 }, charge:{ name:'镜花水月', mult:2.3, turns:1, breakAt:1 }, rules:{ copyBuff:true, karmaBalance:true } }),

  B('boss_13','熔核巨像','地火铸造神',4,'熔炉过载',
    ['multiPhase','charge','summon','berserk'],
    { weakness:'巨像过载会自伤并暴露核心；破招可让过载提前，别拖进狂暴。', warning:'炉心温度飙升，下一回合会喷发熔火。', counters:['break','defend','burst'] },
    { charge:{ name:'熔核喷发', mult:2.4, turns:1, breakAt:1 }, summon:{ name:'炉渣傀儡', hpPct:.25, atkPct:.18, every:3, max:2 }, berserk:{ at:.28, atk:.5, speed:.15, once:1 }, phases:[{ at:.6, name:'灼热', atkMult:1.15 },{ at:.28, name:'熔毁', atkMult:1.32 }], rules:{ recoil:.04, fireAura:1 } }),

  B('boss_14','无相佛影','空明幻境',4,'无相转念',
    ['multiPhase','domain','weakpoint','summon'],
    { weakness:'佛影会复制你的流派打出同系反制；更换技能序列并用破招。', warning:'佛影结印时，下一回合你的同系伤害会被削弱。', counters:['break','mixSchool','defend'] },
    { domain:{ name:'无相空域', turns:2, playerSpeed:-.18, healScale:.72, dodge:false, every:3 }, summon:{ name:'金身幻念', hpPct:.2, atkPct:.17, every:3, max:2 }, charge:{ name:'万法皆空', mult:2.2, turns:1, breakAt:1 }, phases:[{ at:.55, name:'空相', atkMult:1.1 },{ at:.25, name:'无相', atkMult:1.28, speedAdd:4 }], rules:{ schoolMirror:true } }),

  B('boss_15','鲲鹏吞海兽','星海巨影',5,'潮汐吞噬',
    ['multiPhase','charge','domain','rewind'],
    { weakness:'鲲鹏吞吐会清空你的灵力；在吸气回合防守，吐潮后破招。', warning:'巨兽吸气，下一回合会吞噬灵力并吐出潮汐。', counters:['defend','break','resource'] },
    { charge:{ name:'吞海一息', mult:2.55, turns:2, breakAt:2 }, domain:{ name:'归墟海眼', turns:3, playerSpeed:-.18, healScale:.65, dodge:false, every:4, mpDrain:4 }, rewind:{ once:true, trigger:0, restore:.38 }, phases:[{ at:.58, name:'潮起', atkMult:1.14, speedAdd:2 },{ at:.22, name:'吞海', atkMult:1.3 }], rules:{ mpDrain:4 } }),

  B('boss_16','虚空吞星者','星墟寂静',5,'引力坍缩',
    ['multiPhase','charge','summon','domain'],
    { weakness:'吞星者靠召唤星核维持引力场；清星核可破领域。', warning:'星核落地，下一回合引力坍缩。', counters:['aoe','break','shield'] },
    { charge:{ name:'引力坍缩', mult:2.35, turns:1, breakAt:1 }, summon:{ name:'暗星核', hpPct:.22, atkPct:.2, every:2, max:2, shieldBoss:.025 }, domain:{ name:'虚空引力', turns:2, playerSpeed:-.24, healScale:.65, dodge:true, every:4 }, phases:[{ at:.6, name:'吸积', atkMult:1.14 },{ at:.25, name:'坍缩', atkMult:1.3, speedAdd:4 }], rules:{ extraEnemyTurnEvery:4 } }),

  B('boss_17','太初帝尸','残诏守陵',5,'帝威镇压',
    ['multiPhase','domain','reflect','berserk'],
    { weakness:'帝尸残血后帝威会压制全部技能冷却；留一次驱散与爆发窗口。', warning:'帝尸睁眼，下一回合会镇压技能冷却并反击。', counters:['dispel','break','burst'] },
    { domain:{ name:'太初帝域', turns:3, playerSpeed:-.26, healScale:.55, dodge:false, every:3 }, reflect:{ pct:.32, turns:2, every:3 }, berserk:{ at:.25, atk:.48, speed:.28, once:1 }, charge:{ name:'帝诏灭世', mult:2.55, turns:2, breakAt:2 }, phases:[{ at:.62, name:'帝威', atkMult:1.15 },{ at:.26, name:'尸变', atkMult:1.35, speedAdd:5 }], rules:{ cooldownTax:2, shieldPerTurn:.04 } }),

  B('boss_18','混沌饕餮','吞噬诸界',5,'无底吞噬',
    ['multiPhase','summon','charge','berserk'],
    { weakness:'饕餮会吞掉召唤物回血；不要用召唤物喂它，集中破招。', warning:'饕餮张开巨口，下回合吞噬一切并回复气血。', counters:['break','healBlock','burst'] },
    { charge:{ name:'吞天噬地', mult:2.5, turns:1, breakAt:1 }, summon:{ name:'混沌兽影', hpPct:.24, atkPct:.26, every:3, max:2 }, berserk:{ at:.3, atk:.5, speed:.25, once:1 }, phases:[{ at:.55, name:'贪食', atkMult:1.16 },{ at:.25, name:'暴食', atkMult:1.32, speedAdd:4 }], rules:{ consumeSummon:true, lifesteal:.18 } }),

  B('boss_19','九尾天狐','青丘幻主',5,'魅惑镜影',
    ['multiPhase','summon','reflect','rewind'],
    { weakness:'狐影会反弹单体爆发；用范围技能清影，再破招打真身。', warning:'九影齐现，下一回合会反弹并召出替身。', counters:['aoe','break','dispel'] },
    { reflect:{ pct:.3, turns:2, every:3 }, rewind:{ once:true, trigger:0, restore:.4 }, summon:{ name:'魅影狐火', hpPct:.18, atkPct:.22, every:2, max:3 }, charge:{ name:'九尾天火', mult:2.35, turns:1, breakAt:1 }, phases:[{ at:.6, name:'狐火', atkMult:1.12, speedAdd:3 },{ at:.25, name:'天狐', atkMult:1.3, speedAdd:5 }], rules:{ dodge:.2, healScale:.8 } }),

  B('boss_20','剑冢万灵','万剑坟场',5,'剑灵轮转',
    ['multiPhase','summon','charge','reflect'],
    { weakness:'剑灵每三回合轮换反震属性；观察预警再决定普攻或破招。', warning:'剑冢鸣响，下一回合将召出七柄剑灵并反震。', counters:['break','aoe','burst'] },
    { summon:{ name:'残剑灵', hpPct:.17, atkPct:.18, every:2, max:4 }, reflect:{ pct:.24, turns:2, every:3 }, charge:{ name:'万剑归冢', mult:2.4, turns:2, breakAt:2 }, phases:[{ at:.6, name:'剑潮', atkMult:1.14 },{ at:.25, name:'剑冢', atkMult:1.3, speedAdd:4 }], rules:{ summonBoost:.2 } }),

  B('boss_21','天工机关城','移动壁垒',5,'炮台换型',
    ['multiPhase','summon','charge','domain'],
    { weakness:'机关城切换炮台时本体无防；破招和范围攻击可同时拆炮台。', warning:'机关城展开炮台，下一回合会以主炮与副炮齐射。', counters:['aoe','break','defend'] },
    { summon:{ name:'灵能炮台', hpPct:.2, atkPct:.22, every:2, max:3 }, charge:{ name:'天工齐射', mult:2.25, turns:1, breakAt:1, aoe:true }, domain:{ name:'钢铁壁垒', turns:2, playerSpeed:-.16, healScale:.7, dodge:false, every:3 }, phases:[{ at:.58, name:'重炮', atkMult:1.16 },{ at:.24, name:'自毁', atkMult:1.35, speedAdd:3 }], rules:{ reflectMelee:.12, shieldPerTurn:.03 } }),

  B('boss_22','星穹织命者','命线旁观者',6,'命线改道',
    ['multiPhase','domain','rewind','weakpoint'],
    { weakness:'织命者会把致命伤拨到另一条时间线；留破招与第二次爆发。', warning:'命线乱颤，下一回合会回溯伤势并改写你的技能冷却。', counters:['break','burst','dispel'] },
    { rewind:{ once:true, trigger:.08, restore:.52 }, domain:{ name:'命线罗网', turns:3, playerSpeed:-.25, healScale:.55, dodge:true, every:3 }, charge:{ name:'万线归一', mult:2.5, turns:2, breakAt:2 }, phases:[{ at:.63, name:'织线', atkMult:1.15 },{ at:.26, name:'断线', atkMult:1.34, speedAdd:5 }], rules:{ cooldownTax:1, fateShift:true } }),

  B('boss_23','混沌吞界兽','万界终末',6,'界域崩解',
    ['multiPhase','domain','charge','berserk'],
    { weakness:'吞界兽的领域会压缩治疗与速度；在其蓄力时破招，能把领域打出裂隙。', warning:'界壁开裂，下一回合崩解冲击将无视部分防御。', counters:['break','shield','burst'] },
    { domain:{ name:'崩界黑域', turns:3, playerSpeed:-.3, healScale:.5, dodge:false, every:3 }, charge:{ name:'界域崩解', mult:2.75, turns:2, breakAt:2, pierce:.4 }, berserk:{ at:.28, atk:.55, speed:.3, once:1 }, phases:[{ at:.68, name:'裂隙', atkMult:1.17 },{ at:.35, name:'崩坏', atkMult:1.32 },{ at:.14, name:'终末', atkMult:1.42, speedAdd:5 }], rules:{ trueDamage:.08 } }),

  B('boss_24','归墟钓客','黄泉彼岸',6,'垂钓因果',
    ['multiPhase','rewind','summon','reflect'],
    { weakness:'钓客会把你造成的伤害记成因果线；破招可剪断，别让反震叠满。', warning:'鱼线沉入水面，下一回合会召出业障并反震。', counters:['break','dispel','burst'] },
    { reflect:{ pct:.36, turns:2, every:3 }, rewind:{ once:true, trigger:0, restore:.45 }, summon:{ name:'业障鱼影', hpPct:.2, atkPct:.2, every:2, max:2, shieldBoss:.02 }, charge:{ name:'归墟一钓', mult:2.45, turns:1, breakAt:1 }, phases:[{ at:.58, name:'垂钓', atkMult:1.14, speedAdd:2 },{ at:.24, name:'收线', atkMult:1.34, speedAdd:5 }], rules:{ karmaBalance:true, counterPct:.18 } }),

  B('boss_25','不灭魔尊','旧纪魔劫',6,'魔劫重生',
    ['multiPhase','rewind','charge','berserk'],
    { weakness:'魔尊每阶段会重生一次；留蓄力与破招，在复生后虚弱期结束战斗。', warning:'魔血倒流，下一回合会带着魔劫重生并发动血祭。', counters:['break','healBlock','burst'] },
    { rewind:{ once:true, trigger:0, restore:.4 }, charge:{ name:'魔劫灭世', mult:2.65, turns:1, breakAt:1 }, berserk:{ at:.24, atk:.55, speed:.3, once:1 }, phases:[{ at:.68, name:'魔胎', atkMult:1.16 },{ at:.38, name:'魔劫', atkMult:1.3, speedAdd:3 },{ at:.15, name:'不灭', atkMult:1.42, speedAdd:5 }], rules:{ lifesteal:.24, trueDamage:.06 } }),

  B('boss_26','天道唱名者','问心天门',6,'问心三问',
    ['multiPhase','domain','summon','weakpoint'],
    { weakness:'唱名者每阶段会问心并封一个技能栏；用驱散和破招打断唱名。', warning:'天门唱名，下一回合会封禁你最常用的技能并镇压领域。', counters:['dispel','break','mixSchool'] },
    { domain:{ name:'问心天门', turns:3, playerSpeed:-.18, healScale:.58, dodge:false, every:3, sealSkill:true }, summon:{ name:'道心拷问影', hpPct:.22, atkPct:.16, every:3, max:2 }, charge:{ name:'天道问心', mult:2.3, turns:2, breakAt:2 }, phases:[{ at:.7, name:'一问', atkMult:1.1 },{ at:.44, name:'二问', atkMult:1.22, speedAdd:2 },{ at:.18, name:'三问', atkMult:1.38, speedAdd:4 }], rules:{ skillSeal:true } }),

  B('boss_27','大罗剑仙','剑道极巅',6,'一剑万法',
    ['multiPhase','charge','weakpoint','reflect'],
    { weakness:'剑仙的蓄势不可硬吃；破招成功会崩碎剑心并暴露三回合弱点。', warning:'剑心高悬，下一回合将斩出无相一剑。', counters:['break','dodge','counter'] },
    { charge:{ name:'大罗无相剑', mult:2.9, turns:1, breakAt:1, pierce:.5 }, weakpoint:{ kind:'破招后', turns:3, dmgMult:1.5 }, reflect:{ pct:.26, turns:1, every:3 }, phases:[{ at:.62, name:'剑仙', atkMult:1.16, speedAdd:3 },{ at:.27, name:'极巅', atkMult:1.36, speedAdd:6 }], rules:{ schoolMirror:true, trueDamage:.07 } }),

  B('boss_28','万法天劫','雷电之海',7,'雷海合围',
    ['multiPhase','charge','berserk','domain'],
    { weakness:'天劫会随回合变得更快；在雷海展开前破招，残血时留防御与丹药。', warning:'雷海合围，下一回合将降下连续三劫。', counters:['break','defend','shield'] },
    { charge:{ name:'三灾九劫', mult:1.35, hits:3, turns:2, breakAt:2 }, domain:{ name:'雷海天幕', turns:3, playerSpeed:-.24, healScale:.55, dodge:false, every:3 }, berserk:{ at:.32, atk:.55, speed:.4, once:1 }, phases:[{ at:.68, name:'风灾', atkMult:1.14 },{ at:.42, name:'火灾', atkMult:1.25, speedAdd:3 },{ at:.16, name:'雷灾', atkMult:1.4, speedAdd:6 }], rules:{ trueDamage:.08, extraEnemyTurnEvery:5 } }),

  B('boss_29','混元道祖','万道归元',7,'混元归一',
    ['multiPhase','rewind','reflect','charge'],
    { weakness:'道祖会把一次致命伤化为混元回响；留破招与末端爆发，避免被反震拖死。', warning:'万道归一，下一回合会反震、回溯并释放混元一击。', counters:['break','burst','shield'] },
    { rewind:{ once:true, trigger:0, restore:.46 }, reflect:{ pct:.34, turns:2, every:3 }, charge:{ name:'混元一击', mult:2.85, turns:2, breakAt:2 }, phases:[{ at:.7, name:'归一', atkMult:1.15 },{ at:.4, name:'化道', atkMult:1.3, speedAdd:3 },{ at:.15, name:'混元', atkMult:1.42, speedAdd:6 }], rules:{ lifesteal:.22, trueDamage:.08, cooldownTax:1 } }),

  B('boss_30','诸天终焉·无','榜外终局',8,'终焉回合',
    ['multiPhase','charge','summon','reflect','domain','rewind','berserk','weakpoint'],
    { weakness:'无没有固定弱点：每次蓄力破招都会撕开一条终焉裂隙；保留多流派爆发。', warning:'终焉钟响，无将同时蓄力、召唤并展开领域。', counters:['break','mixSchool','burst','defend'] },
    { charge:{ name:'诸天终焉', mult:3.05, turns:2, breakAt:2, pierce:.45 }, summon:{ name:'终焉残影', hpPct:.2, atkPct:.22, every:2, max:3, shieldBoss:.02 }, reflect:{ pct:.32, turns:2, every:3 }, domain:{ name:'无之空域', turns:3, playerSpeed:-.3, healScale:.45, dodge:true, every:3 }, rewind:{ once:true, trigger:0, restore:.5 }, berserk:{ at:.28, atk:.6, speed:.4, once:1 }, phases:[{ at:.75, name:'启', atkMult:1.12, speedAdd:2 },{ at:.5, name:'承', atkMult:1.24, speedAdd:3 },{ at:.25, name:'终', atkMult:1.36, speedAdd:5 },{ at:.1, name:'无', atkMult:1.48, speedAdd:7 }], rules:{ trueDamage:.1, extraEnemyTurnEvery:4, skillSeal:true, karmaBalance:true } })
];

bosses.forEach(function(b){
  b.phaseCount = b.phases.length + 1;
  b.scout = b.scout || {};
  b.mechanicText = b.title + '：' + b.signature + '。' + (b.scout.weakness || '');
});

root.V10BossesData = { version:'10.0.0', bosses:bosses };
})(typeof window !== 'undefined' ? window : globalThis);
