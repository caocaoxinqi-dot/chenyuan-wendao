(function(root){
'use strict';
function dmg(p, opts){ return Object.assign({ t:'damage', p:p, hits:1, scale:'atk' }, opts || {}); }
function st(who, id, turns, opts){ return Object.assign({ t:'status', who:who, id:id, turns:turns }, opts || {}); }
function mark(who, key, amount, max, opts){ return Object.assign({ t:'mark', who:who, key:key, amount:amount, max:max == null ? 99 : max }, opts || {}); }
function heal(pct, opts){ return Object.assign({ t:'heal', pct:pct, flat:0 }, opts || {}); }
function shield(pct, opts){ return Object.assign({ t:'shield', pct:pct, defPct:0 }, opts || {}); }
function res(who, mp, spirit, opts){ return Object.assign({ t:'resource', who:who, mp:mp || 0, spirit:spirit || 0 }, opts || {}); }
function sp(kind, opts){ return Object.assign({ t:'special', kind:kind }, opts || {}); }
function S(id, school, name, tier, mp, spirit, cd, desc, ops, tags){
  var list = tags ? tags.slice() : [];
  if(list.indexOf(school) < 0) list.push(school);
  var ult = list.indexOf('ultimate') >= 0;
  return { id:id, school:school, name:name, tier:tier, mp:mp, spirit:spirit, cd:cd, desc:desc, ops:ops, tags:list, ultimate:ult };
}

var schools = [
  { id:'sword', name:'剑修', title:'一剑破万法', color:'#3d6684', mechanic:'剑意', mechanicDesc:'出剑积攒剑意；剑意提高暴击、破招与终结伤害，终极神通可一次耗尽。', passive:'每层剑意使剑系伤害 +5%，暴击 +1.5%；上限 8 层。' },
  { id:'body', name:'体修', title:'肉身即法宝', color:'#8b5c35', mechanic:'淬体', mechanicDesc:'淬体层数强化防御、护盾和受击减伤；气血越低，体修反击越重。', passive:'每层淬体使防御 +4%、护盾 +5%；上限 10 层。' },
  { id:'demon', name:'魔修', title:'心火照血海', color:'#8a3543', mechanic:'魔化', mechanicDesc:'以气血、心魔与受创换取爆发、吸血和恐惧；魔化越深伤害越高，但承伤也更高。', passive:'每层魔化使伤害 +6%、吸血 +2%，同时承伤 +2%；上限 10 层。' },
  { id:'alchemy', name:'丹修', title:'一炉定生死', color:'#b26a39', mechanic:'丹元', mechanicDesc:'战斗中积攒丹元，可代替背包丹药驱动治疗、解毒与爆发；每场总治疗仍受上限约束。', passive:'每层丹元使丹药效果 +4%，并可在施法时替代 1 枚丹药；上限 8 层。' },
  { id:'talisman', name:'符修', title:'朱砂写天机', color:'#a94e35', mechanic:'符印', mechanicDesc:'在敌人身上叠符印，符印提高所受符伤并可被引爆、封灵或转为护盾。', passive:'每层符印使目标受到的符系伤害 +6%；上限 9 层。' },
  { id:'formation', name:'阵修', title:'方寸困诸天', color:'#4e7252', mechanic:'阵枢', mechanicDesc:'布下阵枢后获得持续阵势；阵枢可叠成护盾、反震、领域或转化为终结攻击。', passive:'每层阵枢使防御 +3%、灵力恢复 +1；上限 8 层。' },
  { id:'beast', name:'御兽', title:'万灵皆同袍', color:'#6f7035', mechanic:'兽契', mechanicDesc:'兽契代表灵兽默契与可召唤次数；灵兽会在回合末协击，也可被献契强化。', passive:'每层兽契使灵兽伤害 +7%；上限 6 层。' },
  { id:'ghost', name:'鬼修', title:'黄泉借一线', color:'#665579', mechanic:'魂火', mechanicDesc:'魂火强化无视防御的魂伤、摄魂与还魂；可消耗魂火治疗或召唤鬼仆，但每场还魂仅一次。', passive:'每层魂火使魂伤 +6%并令敌方神识恢复 -1；上限 9 层。' },
  { id:'thunder', name:'雷修', title:'一念引九霄', color:'#5d5b9a', mechanic:'引雷', mechanicDesc:'在敌我之间积累引雷层数；雷系技能可消耗层数追加连锁、麻痹与爆发。', passive:'每层引雷使雷伤 +5%；敌方引雷还会降低其速度 2%。' },
  { id:'poison', name:'毒修', title:'百草皆可杀', color:'#4f7650', mechanic:'蚀毒', mechanicDesc:'叠毒、腐蚀并压制回复；毒层会持续掉血，也可被引爆为即时伤害。', passive:'每层蚀毒回合末造成来源攻击 7% 的伤害；上限 15 层。' },
  { id:'time', name:'时间道', title:'一瞬藏万古', color:'#55708b', mechanic:'时砂', mechanicDesc:'积攒时砂以加速、减冷却、抢出额外行动或回溯伤势；每场回溯次数有限。', passive:'每层时砂使速度 +2%；消耗时砂可缩短冷却。' },
  { id:'karma', name:'因果道', title:'种因必得果', color:'#8b7048', mechanic:'因果', mechanicDesc:'记录敌我因果债，令伤害、治疗、反噬和终结技彼此换算；债务在回合末部分结转。', passive:'因果债提高天罚伤害与善果治疗，但过度举债会被反噬。' }
];

var skills = [
  // ── 剑修 ─────────────────────────────────────────────
  S('sword_01','sword','试锋',1,4,0,0,'一剑试敌门户，造成剑伤并积 1 层剑意。',[dmg(1.08),mark('self','swordIntent',1,8)],['starter']),
  S('sword_02','sword','回风掠影',1,7,0,1,'迅疾两剑，每剑 62% 攻击并各积 1 层剑意。',[dmg(.62,{hits:2,markOnHit:1})]),
  S('sword_03','sword','剑心通明',1,8,0,2,'明心照剑，2 回合内暴击 +20%，剑意 +2。',[mark('self','swordIntent',2,8),st('self','critUp',2,{mod:'critPct',value:.2})]),
  S('sword_04','sword','破云式',1,10,0,1,'45% 破甲的一击，每层剑意额外增伤。',[dmg(1.28,{pierce:.45,markBonus:{key:'swordIntent',per:.025,max:.2}})]),
  S('sword_05','sword','守剑式',1,6,0,2,'横剑守中，获得护盾并在本回合进入反击姿态。',[shield(.12,{defPct:.8}),sp('counter',{turns:1})]),
  S('sword_06','sword','万剑归宗',2,14,0,2,'剑光覆盖全场并波及召唤物，命中两次且各积剑意。',[dmg(.72,{hits:2,aoe:true,markOnHit:1})]),
  S('sword_07','sword','一线天',2,12,0,2,'70% 无视防御的集中斩；目标气血低于 30% 时伤害 +50%。',[dmg(1.35,{ignoreDef:.7,execute:.5,executeAt:.3})]),
  S('sword_08','sword','剑域',2,15,0,3,'展开剑域：3 回合速度 +20%，暴击 +15%，并积 2 层剑意。',[mark('self','swordIntent',2,8),st('self','swordDomain',3,{mod:'critPct',value:.15}),st('self','haste',3,{mod:'speedPct',value:.2})]),
  S('sword_09','sword','无相剑心',3,12,8,3,'清除自身异常，立即刷新基础剑技冷却，且本回合必定暴击。',[sp('cleanse',{count:3}),sp('cooldown',{scope:'school',school:'sword',amount:2}),st('self','sureCrit',1)]),
  S('sword_10','sword','太上忘情剑',4,24,28,4,'耗尽剑意斩出终极一剑；每层剑意追加威力，目标濒死时追加处决。',[dmg(2.25,{consumeMark:{key:'swordIntent',per:.11,pure:true},execute:.65,executeAt:.35,pierce:.25,ultimate:true})],['ultimate']),

  // ── 体修 ─────────────────────────────────────────────
  S('body_01','body','锻骨拳',1,0,0,0,'以筋骨发力，伤害按防御与攻击混合计算，并积 1 层淬体。',[dmg(1.05,{scale:'defAtk',markOnHit:1}),mark('self','temper',1,10)]),
  S('body_02','body','铁布衫',1,3,0,2,'按防御凝成护盾，并获得 2 回合减伤。',[shield(.08,{defPct:1.35}),st('self','ironBody',2,{mod:'damageTakenPct',value:-.18})]),
  S('body_03','body','气血搬运',1,0,0,2,'运转气血回复 18% 气血并清 1 个持续伤害；计入每场治疗上限。',[heal(.18,{cleanseDot:1})]),
  S('body_04','body','崩山靠',1,1,0,1,'撞破护盾并造成破招伤害，对护盾目标伤害翻倍。',[dmg(1.12,{scale:'def',breakPower:1.5,shieldBonus:1,markOnHit:1})]),
  S('body_05','body','龟息',1,0,2,2,'屏息沉气，回复 12 灵力与 8 神识，防御 +20% 持续 2 回合。',[res('self',12,8),st('self','defUp',2,{mod:'defPct',value:.2})]),
  S('body_06','body','百炼成钢',2,6,0,2,'淬体 +3，并获得 2 回合反伤；反伤按防御计算。',[mark('self','temper',3,10),st('self','thorns',2,{value:.35})]),
  S('body_07','body','血战八方',2,5,0,2,'横扫全体，自身气血越低伤害越高，并积淬体。',[dmg(.92,{aoe:true,missing:.45,markOnHit:1}),mark('self','temper',1,10)]),
  S('body_08','body','金刚不坏',2,8,0,3,'2 回合内减伤 35%，每层淬体额外提高护盾。',[shield(.06,{defPct:.6,perMark:{key:'temper',amount:.035,max:.3}}),st('self','vajra',2,{mod:'damageTakenPct',value:-.35})]),
  S('body_09','body','燃血锻体',3,0,0,3,'燃烧 8% 当前气血换取 3 回合攻击 +25% 与 2 层淬体；不会直接致死。',[sp('selfCost',{pct:.08,minKeep:1}),mark('self','temper',2,10),st('self','burnBlood',3,{mod:'atkPct',value:.25})]),
  S('body_10','body','法天象地',4,18,30,4,'耗尽淬体化身法相：攻击与防御随层数提升，并震伤全体、击破护盾。',[dmg(1.75,{aoe:true,scale:'defAtk',consumeMark:{key:'temper',per:.08,pure:true},breakPower:2,ultimate:true}),st('self','giant',3,{mod:'damageDonePct',value:.2})],['ultimate']),

  // ── 魔修 ─────────────────────────────────────────────
  S('demon_01','demon','魔息斩',1,4,0,0,'魔息侵体，造成伤害并吸取其中 14% 气血，积 1 层魔化。',[dmg(1.1,{lifestealPct:.14,markOnHit:1}),mark('self','demonize',1,10)]),
  S('demon_02','demon','血祭',1,0,0,2,'献祭 6% 当前气血，2 回合攻击 +28% 并积 2 层魔化。',[sp('selfCost',{pct:.06,minKeep:1}),mark('self','demonize',2,10),st('self','bloodRite',2,{mod:'atkPct',value:.28})]),
  S('demon_03','demon','摄魂嚎',1,5,5,2,'魔音震慑：目标攻击 -18%、速度 -15%，持续 2 回合并积魔化。',[st('enemy','fear',2,{mod:'atkPct',value:-.18}),st('enemy','fearSlow',2,{mod:'speedPct',value:-.15}),mark('self','demonize',1,10)]),
  S('demon_04','demon','噬灵爪',1,0,0,1,'撕开灵力脉络，造成伤害并夺取目标 8 灵力。',[dmg(1.0),sp('stealResource',{mp:8,spirit:3}),mark('self','demonize',1,10)]),
  S('demon_05','demon','魔焰灼心',1,7,0,2,'种下 3 回合魔焰，并立即造成魔伤。',[dmg(.9,{vsStatus:{id:'demonBurn',mult:1.3}}),st('enemy','demonBurn',3,{dot:.12,source:'atk'})]),
  S('demon_06','demon','血海翻涌',2,10,0,2,'血浪席卷全体，吸血 20%，但自损 3% 当前气血。',[dmg(.98,{aoe:true,lifestealPct:.2}),sp('selfCost',{pct:.03,minKeep:1})]),
  S('demon_07','demon','入魔',2,6,8,3,'魔化 +4，3 回合攻击 +20%、承伤 +12%；心魔越重威力越高。',[mark('self','demonize',4,10),st('self','demonForm',3,{mod:'atkPct',value:.2}),st('self','demonFormPain',3,{mod:'damageTakenPct',value:.12})]),
  S('demon_08','demon','魔影替身',2,9,0,3,'制造魔影，进入闪避与反击姿态，并使目标速度下降。',[sp('evade',{turns:1,value:.5}),sp('counter',{turns:1,scale:.75}),st('enemy','shadowSlow',2,{mod:'speedPct',value:-.2})]),
  S('demon_09','demon','万魔噬天',3,14,10,3,'魔化越高，多段噬咬越痛，并种下 2 回合流血。',[dmg(.62,{hits:3,bonusMark:{key:'demonize',per:.04,max:.4}}),st('enemy','bleed',2,{dot:.1,source:'atk'})]),
  S('demon_10','demon','天魔降世',4,22,30,4,'耗尽魔化，造成巨额伤害并吸取 25% 气血；若未能击杀，自身心魔上涨。',[dmg(2.35,{consumeMark:{key:'demonize',per:.09,pure:true},lifestealPct:.25,ultimate:true}),sp('heartRisk',{amount:2})],['ultimate']),

  // ── 丹修 ─────────────────────────────────────────────
  S('alchemy_01','alchemy','药石掌',1,3,0,0,'药力透掌伤敌，同时积 1 层丹元。',[dmg(1.02,{markOnHit:1}),mark('self','pillAura',1,8)]),
  S('alchemy_02','alchemy','急救丹',1,0,0,1,'消耗 1 层丹元或 1 枚回春丹，回复 22% 气血。',[sp('alchemyConsume',{amount:1,pillKey:'healPill'}),heal(.22)]),
  S('alchemy_03','alchemy','丹火灼',1,6,0,1,'以丹火灼烧，造成伤害并施加 3 回合灼烧。',[dmg(.96),st('enemy','burn',3,{dot:.11,source:'atk'})]),
  S('alchemy_04','alchemy','醒神香',1,4,0,2,'药香通窍：清除 2 个异常，回复 10 神识并积 1 层丹元。',[sp('cleanse',{count:2}),res('self',0,10),mark('self','pillAura',1,8)]),
  S('alchemy_05','alchemy','固元散',1,5,0,2,'药膜附体，获得护盾与 2 回合防御 +18%。',[shield(.14),st('self','pillDef',2,{mod:'defPct',value:.18}),mark('self','pillAura',1,8)]),
  S('alchemy_06','alchemy','爆丹',2,4,0,1,'引爆 1 层丹元追加火焰伤害，并施加破甲。',[dmg(1.15,{consumeMark:{key:'pillAura',per:.07,pure:false}}),st('enemy','sunder',2,{mod:'defPct',value:-.22})]),
  S('alchemy_07','alchemy','归元丹',2,8,0,3,'按已损气血回复 15% 至 28% 气血，计入治疗上限。',[heal(.15,{missingPct:.28,capShare:.32})]),
  S('alchemy_08','alchemy','药人炼体',2,8,0,3,'消耗 2 层丹元，3 回合攻击 +24%、防御 +20%。',[sp('alchemyConsume',{amount:2,pillKey:'healPill'}),st('self','pillFury',3,{mod:'atkPct',value:.24}),st('self','pillSkin',3,{mod:'defPct',value:.2})]),
  S('alchemy_09','alchemy','百草回春阵',3,10,0,3,'种下 3 回合回春，立即清 2 个异常并回复 10% 气血。',[heal(.1,{cleanse:2}),st('self','regen',3,{dot:-.09,source:'maxHp'})]),
  S('alchemy_10','alchemy','太乙九转丹',4,20,28,4,'耗尽丹元：强效治疗与解毒，并获得攻击、减伤与护盾；治疗受本场总上限约束。',[sp('alchemyConsume',{amount:3,pillKey:'healPill',relaxed:true}),heal(.28,{cleanse:4,capShare:.42}),shield(.18),st('self','nineTurn',3,{mod:'damageDonePct',value:.18}),st('self','nineGuard',3,{mod:'damageTakenPct',value:-.18}),dmg(.9,{ultimate:true})],['ultimate']),

  // ── 符修 ─────────────────────────────────────────────
  S('talisman_01','talisman','火符',1,4,0,0,'掷出火符造成伤害，并在目标身上添 1 层符印。',[dmg(1.05),mark('enemy','seal',1,9)]),
  S('talisman_02','talisman','雷符',1,6,0,1,'符雷炸响造成伤害，若目标已有符印则追加 1 回合定身。',[dmg(.95,{markBonus:{key:'seal',per:.035,max:.28}}),sp('conditionalStun',{mark:'seal',min:2,turns:1}),mark('enemy','seal',1,9)]),
  S('talisman_03','talisman','护身符',1,5,0,2,'灵符护身，获得护盾与一次符印反震。',[shield(.14),st('self','sealWard',2,{value:.25}),mark('enemy','seal',1,9)]),
  S('talisman_04','talisman','定身符',1,7,3,2,'定住目标 1 回合；对符印目标不检查抗性。',[sp('stun',{turns:1,mark:'seal',min:1}),mark('enemy','seal',1,9)]),
  S('talisman_05','talisman','连环符',2,6,0,1,'两张符箓连击，每张都添 1 层符印。',[dmg(.64,{hits:2,markOnHit:1}),mark('enemy','seal',1,9)]),
  S('talisman_06','talisman','破甲符',2,7,0,2,'削去目标 25% 防御并添 2 层符印。',[dmg(.82),st('enemy','sealBreak',2,{mod:'defPct',value:-.25}),mark('enemy','seal',2,9)]),
  S('talisman_07','talisman','封灵符',2,5,6,2,'封住灵脉，夺取 12 灵力与 5 神识，添 1 层符印。',[sp('stealResource',{mp:12,spirit:5}),mark('enemy','seal',1,9)]),
  S('talisman_08','talisman','符阵引爆',2,8,0,3,'立即引爆全部符印，每层转为 8% 攻击的必中符伤并清空。',[sp('detonate',{key:'seal',per:.08,min:1})]),
  S('talisman_09','talisman','万符护体',3,10,8,3,'符纸成墙：获得护盾、2 回合反震，并将 2 层符印转为额外护盾。',[shield(.16),st('self','talismanReflect',2,{value:.3}),sp('detonateWard',{key:'seal',per:.035,max:.25})]),
  S('talisman_10','talisman','太上敕令',4,22,30,4,'敕令引爆敌身全部符印，追加 1 回合定身与全体符雨；无符印时基础威力降低。',[sp('stun',{turns:1,mark:'seal',min:1}),dmg(1.75,{aoe:true,consumeMark:{key:'seal',per:.13,min:.45,ultimate:true}}),mark('enemy','seal',1,9)],['ultimate']),

  // ── 阵修 ─────────────────────────────────────────────
  S('formation_01','formation','聚灵阵',1,0,0,1,'布下聚灵阵，回复 10 灵力并积 1 层阵枢。',[res('self',10,0),mark('self','formation',1,8)]),
  S('formation_02','formation','困阵',1,5,0,2,'阵纹锁足，目标速度 -24% 持续 2 回合，并积 1 层阵枢。',[st('enemy','arraySlow',2,{mod:'speedPct',value:-.24}),mark('self','formation',1,8)]),
  S('formation_03','formation','护山阵',1,6,0,2,'叠起护山阵，护盾随现有阵枢增厚。',[shield(.11,{perMark:{key:'formation',amount:.025,max:.25}}),mark('self','formation',1,8)]),
  S('formation_04','formation','杀阵',1,8,0,1,'阵刃绞杀全体，阵枢越高伤害越高。',[dmg(.86,{aoe:true,bonusMark:{key:'formation',per:.035,max:.3}}),mark('self','formation',1,8)]),
  S('formation_05','formation','迷踪阵',1,6,0,3,'借阵位挪移，获得一次闪避并回复 6 神识。',[sp('evade',{turns:1,value:.4}),res('self',0,6),mark('self','formation',1,8)]),
  S('formation_06','formation','反震阵',2,8,0,3,'2 回合内受击反震并减伤 15%。',[st('self','arrayThorns',2,{value:.38}),st('self','arrayGuard',2,{mod:'damageTakenPct',value:-.15}),mark('self','formation',1,8)]),
  S('formation_07','formation','五行阵',2,10,0,3,'五行轮转：2 回合攻击、防御、速度各 +12%，并积 1 层阵枢。',[st('self','fiveAtk',2,{mod:'atkPct',value:.12}),st('self','fiveDef',2,{mod:'defPct',value:.12}),st('self','fiveSpd',2,{mod:'speedPct',value:.12}),mark('self','formation',1,8)]),
  S('formation_08','formation','叠阵',2,7,0,2,'消耗 2 层阵枢立刻再布一重护盾并刷新本流派基础阵法冷却。',[sp('consumeMark',{key:'formation',amount:2}),shield(.14,{perMark:{key:'formation',amount:.025,max:.2}}),sp('cooldown',{scope:'school',school:'formation',amount:1})]),
  S('formation_09','formation','周天阵',3,10,8,3,'周天流转：3 回合速度 +25%，所有技能冷却立即 -1，并积 2 层阵枢。',[st('self','arrayHaste',3,{mod:'speedPct',value:.25}),sp('cooldown',{scope:'all',amount:1}),mark('self','formation',2,8)]),
  S('formation_10','formation','诛仙剑阵',4,22,30,4,'耗尽阵枢化四柄阵剑连斩全体，并展开 2 回合剑域压制。',[dmg(.7,{hits:4,aoe:true,consumeMark:{key:'formation',per:.09,pure:true}}),st('enemy','arrayDomain',2,{mod:'damageTakenPct',value:.15}),st('self','arrayDomain',2,{mod:'speedPct',value:.15})],['ultimate']),

  // ── 御兽 ─────────────────────────────────────────────
  S('beast_01','beast','灵犬扑',1,3,0,0,'灵犬扑咬并积 1 层兽契，回合末会协同攻击。',[dmg(1.0,{markOnHit:1}),mark('self','beastBond',1,6)]),
  S('beast_02','beast','群兽咬',1,5,0,1,'两只灵兽各咬一口，产生两段伤害。',[dmg(.62,{hits:2}),mark('self','beastBond',1,6)]),
  S('beast_03','beast','护主',1,5,0,2,'灵兽挡在主身前，护盾随兽契增加。',[shield(.13,{perMark:{key:'beastBond',amount:.03,max:.3}}),st('self','beastGuard',2,{mod:'damageTakenPct',value:-.12})]),
  S('beast_04','beast','鹰眼',1,4,0,2,'灵鹰标记猎物弱点，2 回合内目标承伤 +18%，并积兽契。',[st('enemy','beastMark',2,{mod:'damageTakenPct',value:.18}),mark('self','beastBond',1,6)]),
  S('beast_05','beast','灵兽赐福',1,5,0,2,'灵兽舐伤，回复 14% 气血并给自身 2 回合速度 +15%。',[heal(.14),st('self','beastHaste',2,{mod:'speedPct',value:.15})]),
  S('beast_06','beast','熊罴撞',2,7,0,2,'巨力冲撞，造成伤害并有兽契时震晕 1 回合。',[dmg(1.2,{bonusMark:{key:'beastBond',per:.04,max:.25}}),sp('conditionalStun',{mark:'beastBond',min:2,turns:1})]),
  S('beast_07','beast','万兽奔腾',2,11,0,2,'兽群践踏全体，积 2 层兽契。',[dmg(.82,{aoe:true}),mark('self','beastBond',2,6)]),
  S('beast_08','beast','契约强化',2,8,0,3,'消耗 2 层兽契，3 回合攻击 +22%，本场灵兽协击伤害 +30%。',[sp('consumeMark',{key:'beastBond',amount:2}),st('self','beastFury',3,{mod:'atkPct',value:.22}),mark('self','beastPower',3,9)]),
  S('beast_09','beast','兽语同心',3,8,6,3,'与灵兽同心，2 回合吸血 +16%，并立即触发一次协击。',[st('self','packBond',2,{lifesteal:.16}),sp('companionStrike',{mult:.55})]),
  S('beast_10','beast','万灵听令',4,20,28,4,'耗尽兽契召来万象兽影：全体多段伤害、回复并给自身增益。',[sp('summon',{name:'万象兽影',hp:.25,atk:.35,turns:3,consumeMark:'beastBond'}),dmg(1.2,{aoe:true,consumeMark:{key:'beastBond',per:.1,pure:true},ultimate:true}),heal(.12),st('self','beastLord',3,{mod:'damageDonePct',value:.2})],['ultimate']),

  // ── 鬼修 ─────────────────────────────────────────────
  S('ghost_01','ghost','幽爪',1,4,2,0,'魂爪无视 50% 防御，造成神识相关伤害并积 1 层魂火。',[dmg(1.02,{scale:'spirit',ignoreDef:.5}),mark('self','soulFire',1,9)]),
  S('ghost_02','ghost','缠魂',1,6,0,1,'阴魂缠身，施加 3 回合魂蚀并积魂火。',[st('enemy','soulRot',3,{dot:.1,source:'atk'}),mark('self','soulFire',1,9)]),
  S('ghost_03','ghost','鬼盾',1,4,3,2,'以魂火凝盾，回复少量神识并积 1 层魂火。',[shield(.13),res('self',0,6),mark('self','soulFire',1,9)]),
  S('ghost_04','ghost','摄魄',1,0,4,2,'夺取目标 10 灵力与 8 神识，并积 2 层魂火。',[sp('stealResource',{mp:10,spirit:8}),mark('self','soulFire',2,9)]),
  S('ghost_05','ghost','鬼影',1,7,0,3,'化作鬼影闪避下一次攻击，并获得 1 回合反击。',[sp('evade',{turns:1,value:.45}),sp('counter',{turns:1,scale:.7})]),
  S('ghost_06','ghost','百鬼夜行',2,10,6,2,'百鬼扑向全体，魂火越高威力越大，并积 1 层魂火。',[dmg(.82,{aoe:true,bonusMark:{key:'soulFire',per:.035,max:.3}}),mark('self','soulFire',1,9)]),
  S('ghost_07','ghost','黄泉渡',2,7,0,2,'消耗 1 层魂火，在伤害与治疗间平衡：伤敌并按已损气血回复。',[dmg(1.05,{consumeMark:{key:'soulFire',per:.04,pure:false},ignoreDef:.3}),heal(.08,{missingPct:.18})]),
  S('ghost_08','ghost','怨灵诅咒',2,8,5,2,'怨灵附身：目标防御 -20%、承伤 +10%，持续 2 回合。',[st('enemy','curseDef',2,{mod:'defPct',value:-.2}),st('enemy','curseVuln',2,{mod:'damageTakenPct',value:.1}),mark('self','soulFire',1,9)]),
  S('ghost_09','ghost','借尸还魂',3,6,10,4,'每场一次：气血归零前预留还魂，回复 28% 气血并清除异常。',[sp('wardRevive',{pct:.28,oncePerBattle:true}),sp('cleanse',{count:3})]),
  S('ghost_10','ghost','幽冥鬼帝',4,20,32,4,'耗尽魂火召出鬼帝：高额无视防御伤害、1 回合恐惧，并留下鬼仆协战。',[dmg(2.05,{scale:'spirit',ignoreDef:.65,consumeMark:{key:'soulFire',per:.09,pure:true},ultimate:true}),sp('stun',{turns:1}),sp('summon',{name:'幽冥鬼仆',hp:.2,atk:.3,turns:2})],['ultimate']),

  // ── 雷修 ─────────────────────────────────────────────
  S('thunder_01','thunder','引雷诀',1,4,0,0,'引雷入体伤敌，并在目标与自身各积 1 层引雷。',[dmg(1.04),mark('enemy','conduct',1,8),mark('self','thunderCharge',1,10)]),
  S('thunder_02','thunder','电光步',1,5,0,2,'电光闪身，速度 +22% 持续 2 回合并获得一次闪避。',[st('self','lightningStep',2,{mod:'speedPct',value:.22}),sp('evade',{turns:1,value:.35})]),
  S('thunder_03','thunder','掌心雷',1,6,0,1,'近身炸雷，目标每层引雷额外增伤，并积 1 层自身雷势。',[dmg(1.1,{bonusEnemyMark:{key:'conduct',per:.045,max:.35},markOnHit:1}),mark('self','thunderCharge',1,10)]),
  S('thunder_04','thunder','雷盾',1,7,0,2,'雷网成盾，2 回合内反震雷伤并抵御异常。',[shield(.14),st('self','thunderWard',2,{value:.25}),st('self','thunderClean',2,{dotResist:.25})]),
  S('thunder_05','thunder','连锁闪电',2,11,0,2,'闪电在全体间跳跃，并把引雷传给所有召唤物与目标。',[dmg(.8,{aoe:true,markOnHit:1}),mark('enemy','conduct',1,8)]),
  S('thunder_06','thunder','麻痹指',2,7,0,2,'点中雷脉造成伤害；目标有引雷时定身 1 回合。',[dmg(.92,{bonusEnemyMark:{key:'conduct',per:.04,max:.25}}),sp('conditionalStun',{enemyMark:'conduct',min:1,turns:1})]),
  S('thunder_07','thunder','天鼓',2,8,0,3,'擂动雷鼓，3 回合暴击 +18%、速度 +16%，并积 2 层雷势。',[st('self','thunderDrum',3,{mod:'critPct',value:.18}),st('self','thunderDrumSpd',3,{mod:'speedPct',value:.16}),mark('self','thunderCharge',2,10)]),
  S('thunder_08','thunder','引雷淬体',2,4,0,2,'消耗 2 层雷势，回复 14 灵力与 8 神识，并让本场雷伤 +16%。',[sp('consumeMark',{key:'thunderCharge',amount:2}),res('self',14,8),mark('self','thunderBody',2,6)]),
  S('thunder_09','thunder','九霄落雷',3,14,8,3,'九道落雷分三段劈下，每段都消耗目标引雷追加伤害。',[dmg(.7,{hits:3,bonusEnemyMark:{key:'conduct',per:.03,max:.3},aoe:true})]),
  S('thunder_10','thunder','紫霄神雷',4,23,30,4,'耗尽雷势与目标引雷，降下紫霄神雷：巨额全体雷伤并定身 1 回合。',[dmg(2.15,{aoe:true,consumeMark:{key:'thunderCharge',per:.07,pure:true},consumeEnemyMark:{key:'conduct',per:.08},ultimate:true}),sp('stun',{turns:1})],['ultimate']),

  // ── 毒修 ─────────────────────────────────────────────
  S('poison_01','poison','毒牙',1,3,0,0,'淬毒獠牙，造成伤害并施加 2 层蚀毒。',[dmg(.95),st('enemy','poison',2,{dot:.065,source:'atk'})]),
  S('poison_02','poison','瘴气',1,6,0,2,'毒瘴弥漫全场，对全体施加 2 层蚀毒。',[dmg(.55,{aoe:true}),st('enemy','poison',2,{dot:.055,source:'atk',aoe:true})]),
  S('poison_03','poison','蚀骨',1,5,0,1,'毒蚀骨络：防御 -20% 持续 2 回合，并添 1 层毒。',[dmg(.82),st('enemy','boneRot',2,{mod:'defPct',value:-.2}),st('enemy','poison',1,{dot:.06,source:'atk'})]),
  S('poison_04','poison','毒盾',1,5,0,2,'孢子毒盾护体，受击时向攻击者回敬 1 层毒。',[shield(.13),st('self','sporeShield',2,{value:.2,retaliatePoison:1})]),
  S('poison_05','poison','万毒手',1,9,0,2,'抓向毒层，引爆一半蚀毒追加即时毒伤。',[sp('detonate',{key:'poison',per:.055,ratio:.5,min:1})]),
  S('poison_06','poison','腐心散',2,8,0,2,'毒粉腐心，施加 3 层蚀毒并压制目标 2 回合治疗。',[dmg(.7),st('enemy','poison',3,{dot:.06,source:'atk'}),st('enemy','healBlock',2,{healScale:.35})]),
  S('poison_07','poison','毒爆',2,7,0,3,'引爆全部蚀毒，对全体造成即时毒伤并灼伤。',[sp('detonate',{key:'poison',per:.07,aoe:true,clear:true})]),
  S('poison_08','poison','以毒攻毒',2,6,0,3,'清除自身 3 个异常，每清一个将 1 层蚀毒回敬目标。',[sp('cleanse',{count:3}),sp('purifyToPoison',{per:.05})]),
  S('poison_09','poison','毒域',3,10,6,3,'展开 3 回合毒域：敌方每回合自动叠毒，玩家毒系伤害 +18%。',[st('self','poisonDomain',3,{mod:'damageDonePct',value:.18}),st('enemy','poisonField',3,{dot:.04,source:'atk',key:'poison'})]),
  S('poison_10','poison','万毒归宗',4,21,28,4,'引爆全部蚀毒并令其无法被净化；目标气血低于 25% 时处决。',[sp('detonate',{key:'poison',per:.095,clear:true,lockHeal:2}),dmg(1.35,{execute:.8,executeAt:.25,ultimate:true})],['ultimate']),

  // ── 时间道 ───────────────────────────────────────────
  S('time_01','time','刹那斩',1,4,0,0,'抢在刹那之前出剑，造成伤害并积 1 层时砂。',[dmg(1.05),mark('self','timeSand',1,8)]),
  S('time_02','time','迟滞',1,5,0,2,'拖慢目标时间，速度 -25% 持续 2 回合，并积时砂。',[st('enemy','timeSlow',2,{mod:'speedPct',value:-.25}),mark('self','timeSand',1,8)]),
  S('time_03','time','回春回溯',1,6,0,3,'把三息前的伤势拉回，回复 14% 气血并计入治疗上限。',[heal(.14,{rewind:true})]),
  S('time_04','time','时之盾',1,6,0,2,'把伤害推迟到时间夹缝，获得护盾并减伤 10%。',[shield(.15),st('self','timeGuard',1,{mod:'damageTakenPct',value:-.1}),mark('self','timeSand',1,8)]),
  S('time_05','time','加速',1,7,0,2,'拨快自身时序：2 回合速度 +20%，本流派冷却 -1。',[st('self','timeHaste',2,{mod:'speedPct',value:.2}),sp('cooldown',{scope:'school',school:'time',amount:1}),mark('self','timeSand',1,8)]),
  S('time_06','time','偷时',2,9,8,3,'偷取一段行动：回复 10 灵力、8 神识，并获得一次额外行动。',[res('self',10,8),sp('extraTurn',{oncePerBattle:true}),mark('self','timeSand',1,8)]),
  S('time_07','time','时滞陷阱',2,8,0,2,'留下延时陷阱，1 回合后爆发 18% 已造成伤害的时伤，并减速目标。',[sp('delayedDamage',{delay:1,pct:.18,min:.6}),st('enemy','trapSlow',2,{mod:'speedPct',value:-.18})]),
  S('time_08','time','逆转伤势',2,8,10,3,'消耗 1 层时砂清除 3 个异常并回复 12% 气血。',[sp('consumeMark',{key:'timeSand',amount:1,optional:true}),sp('cleanse',{count:3}),heal(.12)]),
  S('time_09','time','时间领域',3,12,8,3,'展开 3 回合时间领域：敌方速度 -20%，己方全技能冷却立即 -1。',[st('enemy','timeDomainSlow',3,{mod:'speedPct',value:-.2}),sp('cooldown',{scope:'all',amount:1}),mark('self','timeSand',2,8)]),
  S('time_10','time','万古一瞬',4,22,32,4,'耗尽时砂：全体三段时伤、定身 1 回合、刷新冷却，并偷得一次额外行动。',[sp('consumeMark',{key:'timeSand',amount:99}),dmg(.82,{hits:3,aoe:true,consumeMark:{key:'timeSand',per:.09,pure:true},ultimate:true}),sp('stun',{turns:1}),sp('cooldown',{scope:'all',amount:3}),sp('extraTurn',{oncePerBattle:true})],['ultimate']),

  // ── 因果道 ───────────────────────────────────────────
  S('karma_01','karma','因果刺',1,4,0,0,'刺中因果线，造成伤害并在目标身上结 1 层因果债。',[dmg(1.04),mark('enemy','karmaDebt',1,10)]),
  S('karma_02','karma','善果',1,5,0,2,'结下善因，回复 13% 气血并给自己 1 层善果。',[heal(.13),mark('self','goodKarma',1,8)]),
  S('karma_03','karma','业火焚',1,6,0,1,'点燃业火，伤害随目标因果债提高，并施加 2 回合业火。',[dmg(.9,{bonusEnemyMark:{key:'karmaDebt',per:.04,max:.32}}),st('enemy','karmaBurn',2,{dot:.085,source:'atk'})]),
  S('karma_04','karma','因果盾',1,6,0,2,'以自身善果与敌债凝盾，因果越重护盾越厚。',[shield(.12,{perMark:{key:'goodKarma',amount:.028,max:.24}}),dmg(.45,{bonusEnemyMark:{key:'karmaDebt',per:.025,max:.2}})]),
  S('karma_05','karma','转嫁',1,8,0,3,'消耗 2 层因果债，将本回合受击的一部分转嫁给目标。',[sp('consumeEnemyMark',{key:'karmaDebt',amount:2}),st('self','karmaShift',1,{value:.35})]),
  S('karma_06','karma','天罚',2,10,0,2,'引天罚落雷，按目标因果债倍率增伤；债务 ≥3 时定身 1 回合。',[dmg(1.24,{bonusEnemyMark:{key:'karmaDebt',per:.07,max:.55}}),sp('conditionalStun',{enemyMark:'karmaDebt',min:3,turns:1})]),
  S('karma_07','karma','镜花水月',2,7,5,3,'映照对手，复制其一项增益到自己身上，并获得一次闪避。',[sp('copyBuff',{turns:2}),sp('evade',{turns:1,value:.35})]),
  S('karma_08','karma','缘法夺运',2,6,6,2,'夺取目标 1 层临时增益转化为自身 10 灵力与 6 神识。',[sp('stealBuff',{resourceMp:10,resourceSpirit:6}),mark('self','goodKarma',1,8)]),
  S('karma_09','karma','善恶有报',3,10,6,3,'衡量双方气血差：伤敌并回复自身，弱势时治疗与伤害均提高。',[sp('balanceStrike',{base:.85,bonus:.55,maxBonus:.5}),mark('enemy','karmaDebt',1,10)]),
  S('karma_10','karma','天道轮回',4,22,32,4,'耗尽敌我因果：巨额伤害、按债回复并终局处决；过度举债会反噬少量气血。',[dmg(1.9,{consumeEnemyMark:{key:'karmaDebt',per:.12,pure:true},execute:.7,executeAt:.3,ultimate:true}),heal(.12,{perEnemyMark:{key:'karmaDebt',amount:.025,max:.18}}),sp('selfCost',{pct:.03,minKeep:1})],['ultimate'])
];

root.V10SkillsData = { version:'10.0.0', schools:schools, skills:skills };
})(typeof window !== 'undefined' ? window : globalThis);
