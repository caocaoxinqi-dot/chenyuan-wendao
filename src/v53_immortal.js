(function(){
'use strict';
const IMMORTAL_REALMS_16 = ['散仙','真仙','天仙','玄仙','金仙','仙君','仙王','仙帝','仙尊','准圣','圣人','大圣','道尊','道祖','半步永恒','永恒真仙'];
const DEFS = [];
function reg(def){ DEFS.push(def); }
function T(s){ return s; }
function ensureV(s){
  if(window.V34Systems && window.V34Systems.ensureV34) return window.V34Systems.ensureV34(s);
  s.v34 = s.v34 || {};
  if(typeof s.v34.insight !== 'number') s.v34.insight = 5;
  return s.v34;
}
function qMax(){ try { return qiMax(); } catch(_){ return 1000; } }
function addWoundBridge(type, sev, why){
  try {
    const p = (state.v5plus || (state.v5plus = {}));
    p.combat = p.combat || {wounds:[]};
    p.combat.wounds = Array.isArray(p.combat.wounds) ? p.combat.wounds : [];
    const names = {meridian:'经脉伤', soul:'神魂伤', foundation: state.realm>=9?'道基裂纹':'道基伤'};
    p.combat.wounds.push({id:'wound_imm_'+Date.now()+'_'+Math.floor(Math.random()*1e5), type, name:names[type]||'道伤', severity:sev, desc:why||'仙界法则反噬留下的道基裂痕', lifePenaltyMonths:0, at:state.worldMonths||1});
    if(p.combat.wounds.length > 12) p.combat.wounds.splice(0, p.combat.wounds.length - 12);
  } catch(_){}
}
function ensureStoryNpcSafe(k){ try { if(window.V34Destiny) window.V34Destiny.ensureStoryNpc(k); } catch(_){} }
const CH = (label, sub, months, fn) => ({label, sub, months, fn});

reg({id:'imm_register_1', min:9, max:12, title:'仙籍玉牒 · 仙曹初录', stage:'飞升初登仙籍',
  text:()=>'飞升池的金光在你身上敛去时，两名仙曹仙吏已捧着碧玉册站在云台边缘。「下界飞升者，报上来历、道统与飞升劫数。凡尘因果未了者，需先刻入玉牒，日后功过并考。」\n\n玉牒空白处隐隐浮现你一路走来的旧影——凡间故人、未了恩怨、道心所向，在仙家慧眼下无所遁形。仙吏笔尖一顿：「初入仙籍者，可选领一枚闲云散牌自在修行，也可先入仙曹挂职换取仙晶俸禄。」',
  choices:[
    CH('领闲云仙牌，不受仙曹繁文缛节拘束', '自在修行 · 法则感悟 +6', 6, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+6; addQi(qMax()*0.35); return {text:'仙吏在你的玉牒上落下一枚云纹闲印。「既如此，仙域三十六重天，你自去闯罢。只是无仙职护佑，外出游历莫要强闯仙王领地。」', gains:['法则感悟 +6','灵气吸纳 +35%']}; }),
    CH('入仙曹挂职仙吏，从基层仙务积攒功德仙晶', '仙职起点 · 仙晶与仙籍功绩', 12, s=>{ const v=ensureV(s); earnStones(900); s.immortal=s.immortal||{}; s.immortal.office=Math.max(0,(s.immortal.office||0)+1); v.insight=(v.insight||0)+3; return {text:'你在仙曹外署领到了第一枚青色仙牌。整理卷宗虽繁琐，却让你借着仙籍玉牒看清了仙域三十六域的势力脉络与法则流向。', gains:['灵石 +900','仙职资历 +1','法则感悟 +3']}; }),
    CH('与仙曹老吏论道三招，求一枚优等仙籍批注', '锋芒初露 · 风险与机遇并存', 4, s=>{ const win=Math.random()<0.62; const v=ensureV(s); if(win){ earnStones(1500); v.insight=(v.insight||0)+9; return {text:'老吏原本想给下界新仙一个下马威，谁知三招过后，你借一缕初生的仙雷道意逼他连退三步。老吏抚掌大笑，亲手在你的玉牒上添了一笔「根骨上佳，可堪大用」。', gains:['仙晶 +1500','法则感悟 +9']}; } s.hp=Math.max(1,Math.round(stats().maxHp*0.7)); return {text:'仙雷道意被对方一缕仙罡稳稳接下，你被震退十余步。老吏并未责罚，只淡淡道：「下界飞升不易，心气先收一收。」', gains:['仙籍初记 · 气血略损']}; })
  ]});

reg({id:'imm_register_2', min:9, max:13, title:'接引殿前的旧神骨', stage:'飞升初登仙籍',
  text:()=>'接引仙殿的廊下，几名仙卫正围着一副残破的神骨低声议论——那是上一位从你们那方下界飞升的前辈留下的遗物。三千年过去，他的仙籍早已除名，唯有这根刻着下界山川纹路的指骨还摆在库房里无人认领。\n\n仙库执事看了你一眼：「同源下界的道息是瞒不了人的。你若愿意替他了结一桩未了的因果，这副神骨里的残存道纹便归你参悟。」',
  choices:[
    CH('接下他的因果，替他寻回下界血脉的传人', '承接前缘 · 善缘与道纹双修', 12, s=>{ const v=ensureV(s); s.karma=s.karma||{}; s.karma.good=(s.karma.good||0)+12; v.insight=(v.insight||0)+7; bagAdd('jade',3); return {text:'你顺着神骨里残留的一缕神念回溯因果，发现前辈当年在下界留下的血脉如今已开枝散叶。你在玉牒副页替他销去心结，神骨残纹随之化作点点金辉没入你的眉心。', gains:['善缘 +12','法则感悟 +7','紫晶髓 ×3']}; }),
    CH('只取神骨中的炼器仙材，不沾因果', '务实取材 · 神铁入囊', 3, s=>{ bagAdd('ore',8); earnStones(420); return {text:'你不沾他因果，只用仙火将指骨外层的神铁碎屑熔炼出来，卖给了仙域炼器坊。干干净净，各取所需。', gains:['玄铁仙材 ×8','灵石 +420']}; }),
    CH('为这位无名前辈立一块小小的长生牌位', '慎终追远 · 道心澄明', 4, s=>{ s.heartDemon=Math.max(0,(s.heartDemon||0)-10); s.daoHeart=s.daoHeart||{type:'仁义',score:0}; s.daoHeart.score=(s.daoHeart.score||0)+15; return {text:'牌位立起的刹那，仙殿外飘起一阵清雨。你想起凡间那些早已化作黄土的故人，忽然明白仙路漫漫，能被人记挂千年，本身就是一种不朽。', gains:['心魔 -10','道心 +15']}; })
  ]});

reg({id:'imm_register_3', min:9, max:12, title:'来路之疑', stage:'飞升初登仙籍',
  text:()=>'仙籍司的偏殿里，一位锦衣仙官慢条斯理地翻着你的玉牒：「炼气不过数百年便敢渡飞升大劫，身上还带着些许煞气。说吧，你是哪座魔宫安插进仙域的钉子？」\n\n殿门缓缓闭合，门外隐约传来仙阵锁定的嗡鸣。这是一场试探，还是真有人想拿新飞升者立功？',
  choices:[
    CH('敞开道海任其以照仙镜查验，身正不怕影斜', '坦荡自证 · 心魔尽去', 2, s=>{ s.heartDemon=Math.max(0,(s.heartDemon||0)-8); earnStones(200); return {text:'照仙镜清光落下，将你的道基照得通透无比。仙官收起镜子，神色缓和了几分，命人奉上茶点赔礼，又赏了一笔安家仙晶。', gains:['心魔 -8','灵石 +200']}; }),
    CH('不与他废话，祭出本命气息震开殿门离去', '强势破殿 · 凶名与自由', 3, s=>{ s.standing=s.standing||{}; s.standing.demonic=(s.standing.demonic||0)+8; const v=ensureV(s); v.insight=(v.insight||0)+4; return {text:'你一步踏出，飞升时淬炼的仙雷轰然炸响，偏殿大门轰然洞开！锦衣仙官脸色微变，终究没有下令阻拦——仙域强者为尊，他也不敢真把一名新晋仙人逼成死仇。', gains:['魔道凶名 +8','法则感悟 +4']}; }),
    CH('暗中记下殿中阵纹，反手记下他的把柄', '心机博弈 · 洞悉仙阵', 5, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+8; v.essence=(v.essence||0)+6; return {text:'你表面唯唯诺诺，神识却将偏殿里那座困仙阵的三十六处节点记得一清二楚，还顺手捕捉到仙官与下界势力私下传讯的残音。这枚把柄，日后自有用处。', gains:['法则感悟 +8','宝术精元 +6']}; })
  ]});

reg({id:'imm_exam_1', min:10, max:15, title:'仙曹考功 · 百年大比', stage:'仙职考核',
  text:()=>'仙域三百六十年一度的「考功典」在太微垣开考。万千仙官齐聚白玉广场，考官悬起三面古镜：一考仙力精纯、二考断案明断、三考于幻境之中护住一城生灵不被妖魔侵扰。\n\n榜首之位，据说由一位玄仙后期的老牌仙正亲自坐镇。你若能在这场大比中崭露头角，仙职与仙域资源都将唾手可得。',
  choices:[
    CH('稳扎稳打，先求三面古镜皆入上乘', '稳健应试 · 稳步升迁', 18, s=>{ const ok=Math.random()<0.78; s.immortal=s.immortal||{}; if(ok){ s.immortal.office=(s.immortal.office||0)+2; earnStones(2400); return {text:'三面古镜皆亮青辉！你在幻境中以最稳妥的法子护住了满城生灵，考官点评「道心扎实，堪当大任」，连升两级仙职，仙俸也水涨船高。', gains:['仙职 +2','灵石 +2400']}; } earnStones(600); return {text:'镜光最终停在中游，虽未能名列前茅，也得了百枚仙晶的考功赏格。', gains:['灵石 +600']}; }),
    CH('在幻境一关中逆势独行，单剑直取妖魔本源', '剑走偏锋 · 博取头名', 14, s=>{ const ok=Math.random()<0.5; s.immortal=s.immortal||{}; const v=ensureV(s); if(ok){ s.immortal.office=(s.immortal.office||0)+4; v.insight=(v.insight||0)+12; earnStones(4800); return {text:'你竟在幻境中一剑斩碎妖魔母巢，提前终结了整场劫数！古镜金光大作，考功榜首的名字赫然刻下你的道号——满场仙官哗然！', gains:['仙职 +4','法则感悟 +12','灵石 +4800']}; } s.hp=Math.max(1,Math.round(stats().maxHp*0.55)); addWoundBridge('meridian',1,'考功幻境反噬'); return {text:'妖魔本源远超预估，你在幻境中被魔火灼伤经脉，黯然退出大比。仙曹医官替你服了丹药，嘱你静养经脉。', gains:['冲榜受挫 · 添一处经脉伤']}; }),
    CH('不赴考，暗中替同僚修补玉简换人情', '经营人脉 · 结交仙官', 10, s=>{ ensureStoryNpcSafe('lin'); (s.npcs||[]).forEach(n=>{ if(n.alive) n.favor=Math.min(100,(n.favor||0)+2); }); earnStones(800); const v=ensureV(s); v.insight=(v.insight||0)+5; return {text:'考功典上人声鼎沸，你在偏廊替几位不慎损毁考卷的仙官修复了玉简。日后仙域官场上，多的是肯替你递一句话的同僚。', gains:['灵石 +800','众仙好感微升','法则感悟 +5']}; })
  ]});

reg({id:'imm_exam_2', min:10, max:15, title:'仙俸差事 · 药园与星砂', stage:'仙职考核',
  text:()=>'仙官署贴出两份肥瘦不一的差事：\n一是去九天药园替一位脾气古怪的药仙看守千年仙芝，差事清闲但油水难捞；\n二是押运三百车太虚星砂穿越虚空乱流，酬劳是药园的三倍，只是近来乱流里常有星盗出没。',
  choices:[
    CH('去九天药园看守仙芝，顺带学几手仙植培育术', '清闲差事 · 仙药入囊、道基温润', 15, s=>{ bagAdd('herb',16); bagAdd('blood',6); s.hp=Math.min(stats().maxHp, s.hp+Math.round(stats().maxHp*0.3)); const v=ensureV(s); v.insight=(v.insight||0)+6; return {text:'药仙果然嘴硬心软。你替他挡了几次偷嘴的灵鹤，老头子一高兴，扔给你一篓仙芝边角料，还随口点拨了你几句「木德养气」的法门。', gains:['青灵草 ×16','赤血芝 ×6','法则感悟 +6','气血恢复']}; }),
    CH('接下押运星砂的镖单，星盗来了正好练剑', '凶险厚赏 · 高额仙晶与磨砺', 18, s=>{ const ok=Math.random()<0.68; const v=ensureV(s); if(ok){ earnStones(5200); bagAdd('core',8); v.essence=(v.essence||0)+12; return {text:'虚空乱流中三波星盗轮番劫道，皆被你的剑光劈退！货主验货无误，双倍结清了赏金，还附赠八枚星核妖丹。', gains:['灵石 +5200','妖丹 ×8','宝术精元 +12']}; } s.hp=Math.max(1,Math.round(stats().maxHp*0.45)); s.stones=Math.max(0,s.stones-300); return {text:'星盗首领是老牌天仙，硬拼之下你只保住了七成星砂。虽然仙曹免了你的赔偿，人却也重伤了一场。', gains:['押运遇袭 · 气血大损']}; }),
    CH('把差事转手包给相熟的仙商，自己抽两成佣金', '居中调度 · 省心获利', 6, s=>{ earnStones(1100); return {text:'你居中牵线，把差事分包给擅长走星路的商会，既不沾杀劫，也稳稳落袋千余灵石。', gains:['灵石 +1100']}; })
  ]});

reg({id:'imm_exam_3', min:11, max:16, title:'琼林仙宴的座次', stage:'仙职考核',
  text:()=>'一位司天星君大宴群仙，你的请柬被随意放在最末席。酒过三巡，邻席一位出身仙王家族的年轻仙君端着酒杯踱过来，言语间尽是「下界飞升者终究根基浅薄」的揶揄。\n\n满桌仙官都停了筷子，笑吟吟地看着你如何应对。',
  choices:[
    CH('举杯一笑置之，顺着他话头反夸一句仙王家教好', '以柔克刚 · 不露锋芒', 3, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+4; s.heartDemon=Math.max(0,(s.heartDemon||0)-4); return {text:'你一句「仙王治下确实教化有方，连仙君品酒都这么有规矩」，四两拨千斤，反倒逗得主桌几位老仙君笑出了声。那年轻仙君脸色涨红，讪讪退走。', gains:['法则感悟 +4','心魔 -4']}; }),
    CH('当场以杯中仙酒为引，与他比拼酒中剑意', '文斗显圣 · 名动仙宴', 4, s=>{ const ok=Math.random()<0.65; const v=ensureV(s); if(ok){ earnStones(1800); v.insight=(v.insight||0)+10; return {text:'你指尖轻弹，杯中仙酿化作一条三尺长的酒龙绕梁三匝，最终凝成一枚古朴的「剑」字。满座叫好，主位星君亲自走下来向你敬酒！', gains:['法则感悟 +10','灵石 +1800']}; } return {text:'酒龙成形一半便散了，你拱手认输，引来一阵哄笑，好在星君替你在主桌上留了个话头。', gains:['仙宴小挫']}; }),
    CH('提前离席，去后山摘星台独自看云', '不恋浮华 · 参悟虚空法则', 8, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+12; s.mp=stats().maxMp; return {text:'仙宴的丝竹声渐渐远了。摘星台上云海翻涌，你静坐一夜，看亿万星辰在虚空中明灭，对空间法则的理解悄然深了一层。', gains:['法则感悟 +12','灵力充盈']}; })
  ]});

reg({id:'imm_law_1', min:12, max:19, title:'三千法则河 · 执钓者', stage:'法则参悟',
  text:()=>'仙域深处的「法则长河」每隔五百年开闸一次。亿万道则化作金色的游鱼在河水里穿梭，无数仙王、仙君在河岸盘膝，各显神通垂钓道则。\n\n你的法力还够你在河中待上七日。河心有一尾紫金古鱼，道韵之强几乎让周围虚空塌陷——那是一条完整的大道碎片！',
  choices:[
    CH('不贪大，稳稳钓一尾契合自身道途的法则游鱼', '固本培元 · 稳固大道根基', 24, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+16; s.immortal=s.immortal||{}; s.immortal.laws=s.immortal.laws||{}; const keys=['sword','body','void']; const k=keys[Math.floor(Math.random()*3)]; s.immortal.laws[k]=(s.immortal.laws[k]||0)+1; return {text:'七日将尽时，一尾与你气息相和的游鱼跃出水面，化作一道温和道纹烙入元神。它不算最耀眼，却严丝合缝地嵌进了你既有的大道骨架。', gains:['法则感悟 +16','法则等级 +1']}; }),
    CH('倾尽仙元，强钓河心那尾紫金古鱼！', '豪赌大道 · 成则一步登天', 30, s=>{ const ok=Math.random()<0.45; const v=ensureV(s); if(ok){ v.insight=(v.insight||0)+40; s.immortal=s.immortal||{}; s.immortal.laws=s.immortal.laws||{}; s.immortal.laws.sword=(s.immortal.laws.sword||0)+2; s.immortal.laws.void=(s.immortal.laws.void||0)+1; return {text:'你燃烧三成仙元，钓竿寸寸崩裂又寸寸重聚——紫金古鱼终被拉上河岸，化作浩瀚大道轰入识海！你的法则感悟迎来了翻天覆地的暴涨！', gains:['法则感悟 +40','剑/虚空法则大幅提升']}; } s.hp=Math.max(1,Math.round(stats().maxHp*0.4)); addWoundBridge('foundation',1,'大道反噬'); return {text:'紫金古鱼猛然摆尾，道则反噬如天雷贯顶！你被掀飞出河岸，元神一阵剧痛，道基浮现细微裂痕。', gains:['强钓失败 · 添一处道基伤']}; }),
    CH('不下竿，只在岸边观摩诸天仙王如何炼化法则', '博采众长 · 参悟法则奥妙', 18, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+22; v.essence=(v.essence||0)+8; return {text:'你看遍了三十六位仙王炼化法则的手法——有人以力破之，有人以情入之，有人以身化之。博观而约取，你走出河岸时，眼中的天地已和来时不同。', gains:['法则感悟 +22','宝术精元 +8']}; })
  ]});

reg({id:'imm_law_2', min:12, max:20, title:'旧功法与仙道的冲突', stage:'法则参悟',
  text:()=>'飞升之后，你凡间主修的根本功法渐渐显露瓶颈：下界灵气法则与仙域仙气法则迥异，每次运转周天，经脉里都有两股道意在互相撕扯。\n\n仙域藏经阁的执事给了你两条路：废去旧功重修仙经，或是冒险以自身为炉，熔铸出一门独属于你的仙凡合道之法。',
  choices:[
    CH('改修仙界正统仙经，稳妥过渡', '稳妥易辙 · 仙力精纯', 36, s=>{ addQi(qMax()*0.8); const v=ensureV(s); v.insight=(v.insight||0)+8; v.injuries=Math.max(0,(v.injuries||0)-2); return {text:'你花去三十六年打磨新经，虽舍弃了部分旧功法的诡异妙用，但仙力运转再无滞涩，根基如白玉浇筑。', gains:['修为 +80%','法则感悟 +8','暗伤消退']}; }),
    CH('熔旧铸新！以自身道基为炉，创自己的道', '自创法途 · 大风险大造化', 42, s=>{ const ok=Math.random()<0.58; const v=ensureV(s); if(ok){ v.insight=(v.insight||0)+30; v.essence=(v.essence||0)+20; return {text:'第七十九次道冲几乎震碎你的元神，但在最后一刻，两股法则终于在你掌心相融——一缕从未在仙域出现过的全新道韵冉冉升起！', gains:['自创道韵 · 法则感悟 +30','宝术精元 +20']}; } s.hp=Math.max(1,Math.round(stats().maxHp*0.35)); addWoundBridge('soul',2,'功法冲突'); return {text:'两股法则相冲失控，你的神魂遭受重创，只得退回旧功法门慢慢调养。', gains:['创法受挫 · 添神魂伤']}; }),
    CH('保留旧功外壳，只借仙经补足其三处关隘', '折中修补 · 收益稳当', 20, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+14; addQi(qMax()*0.5); return {text:'不求全改，只取仙经中精妙的运气关隘补足旧法，你的道途反而走出了一条顺滑的小径。', gains:['法则感悟 +14','修为 +50%']}; })
  ]});

reg({id:'imm_law_3', min:13, max:20, title:'无字古碑前的论道台', stage:'法则参悟',
  text:()=>'太初废墟出土了一块无字道碑，碑身无纹，却能让靠近者看见自身大道的倒影。数位仙域天骄已在碑前立下论道台，连胜三场者可得入碑参悟一炷香的资格。\n\n你抵达时，台上正是一位连败十九人的白衣仙王。',
  choices:[
    CH('登台与白衣仙王辩一辩「大道是否有情」', '论道交锋 · 顿悟与碰撞', 15, s=>{ const ok=Math.random()<0.55; const v=ensureV(s); if(ok){ v.insight=(v.insight||0)+28; earnStones(3000); return {text:'白衣仙王主张「大道至公，太上忘情」，你以凡间所见生老病死、聚散悲欢作答——「若道无情，何来众生借道而生？」白衣仙王沉默良久，起身相让！', gains:['论道胜出 · 法则感悟 +28','灵石 +3000']}; } v.insight=(v.insight||0)+10; return {text:'白衣仙王一句「众生借道而生，亦如草木借春而发，春岂因草木而喜？」问得你哑口无言，但你心中也埋下了一颗思辨的种子。', gains:['论道惜败 · 法则感悟 +10']}; }),
    CH('不登论道台，绕到碑阴独自体悟碑身道压', '独辟蹊径 · 体悟道压', 20, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+20; s.mp=stats().maxMp; return {text:'碑阴无人争抢，你顶着如山岳般的道压盘膝而坐，汗水浸透道袍。压力越大，你体内的法力凝练得越是晶莹剔透。', gains:['法则感悟 +20','仙元凝练']}; }),
    CH('在论道台外摆个茶摊，赚天骄们的仙晶', '红尘本色 · 稳赚灵石', 8, s=>{ earnStones(3600); return {text:'台上打得热闹，台下天骄们的随从们渴得冒烟。你一壶「悟道的凡间粗茶」卖出了仙酿的价，赚得盆满钵满。', gains:['灵石 +3600']}; })
  ]});

reg({id:'imm_war_1', min:15, max:22, title:'仙域边境烽火', stage:'仙域争锋',
  text:()=>'急报传遍三十六仙域：北溟界外，异族古魔撕开了两处天壁，三座仙关一夜沦陷！仙盟连下十二道征调令，征召玄仙以上修士北上御敌。\n\n营帐之中，主帅（一位断了一臂的古仙王）指着沙盘：「左翼缺一名敢死突围的先锋，右翼缺一名坐镇军阵、保全粮草的宗师。你选哪一处？」',
  choices:[
    CH('率三百仙骑为先锋，夜袭古魔粮道', '悍勇破阵 · 大功与高伤险', 24, s=>{ const ok=Math.random()<0.62; const v=ensureV(s); if(ok){ earnStones(12000); s.standing=s.standing||{}; s.standing.righteous=(s.standing.righteous||0)+30; s.immortal=s.immortal||{}; s.immortal.office=(s.immortal.office||0)+5; v.insight=(v.insight||0)+25; return {text:'你率三百铁骑化作一道金红流星直插魔营腹地，焚毁古魔血河大阵！仙盟论功行赏，你的名字被刻在镇北功勋碑的第七行。', gains:['灵石 +12000','正道名望 +30','仙职 +5','法则感悟 +25']}; } s.hp=Math.max(1,Math.round(stats().maxHp*0.25)); addWoundBridge('foundation',2,'北溟血战'); return {text:'突围成功时，三百仙骑只剩二十七骑归来。你抱着一位旧部后人的尸骨站了一夜，周身道骨裂开数道细纹。', gains:['惨胜突围 · 重伤与道基伤']}; }),
    CH('坐镇右翼军阵，以符阵机关护住仙军粮道', '运筹布阵 · 稳健厚积', 20, s=>{ const v=ensureV(s); earnStones(6500); v.insight=(v.insight||0)+22; s.immortal=s.immortal||{}; s.immortal.office=(s.immortal.office||0)+2; v.essence=(v.essence||0)+18; return {text:'你布下九重颠倒乾坤符阵，七次瓦解古魔夜袭，仙军粮道固若金汤。主帅亲自举杯敬你：「有你在阵后，老夫敢把后背交出来。」', gains:['灵石 +6500','法则感悟 +22','宝术精元 +18','仙职 +2']}; }),
    CH('婉拒征调，趁仙域后方空虚游走于古遗迹', '独善其身 · 遗迹寻宝', 16, s=>{ const ok=Math.random()<0.55; if(ok){ earnStones(8800); bagAdd('jade',12); return {text:'你在古仙遗迹深处找到了一座未被开启的藏宝阁，满载而归。只是听闻边境又折损了数万仙军时，你饮酒的动作微微一顿。', gains:['灵石 +8800','紫晶髓 ×12']}; } s.heartDemon=Math.min(100,(s.heartDemon||0)+8); return {text:'遗迹早已被前人扫空，你还触动了残留的禁制，白白耗费了十余载光阴。', gains:['遗迹扑空','心魔 +8']}; })
  ]});

reg({id:'imm_war_2', min:15, max:23, title:'仙盟征伐令下的暗棋', stage:'仙域争锋',
  text:()=>'征伐大战落幕后，仙盟内部却暗流汹涌：鹰派主张乘胜追击杀入北溟腹地，鸽派主张休养生息。两派使者先后登门，都捧着厚礼请你这位仙域新贵表态。\n\n看似站队便能平步青云，可无论哪一派落败，站错队的人都将被清算。',
  choices:[
    CH('两边礼物都不收，上书只谈民生与战后重建', '超然局外 · 德望与法则兼得', 12, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+14; s.karma=s.karma||{}; s.karma.good=(s.karma.good||0)+20; return {text:'你把两封烫金拜帖都退了回去，只递上一份《战后北溟民生十策》。三月后鹰派鸽派偃旗息鼓，而你的奏章却被仙帝朱批嘉奖。', gains:['法则感悟 +14','善缘 +20']}; }),
    CH('押注鹰派，随军开拓新仙域疆域', '激进扩张 · 瓜分新域资源', 28, s=>{ const ok=Math.random()<0.52; const v=ensureV(s); if(ok){ earnStones(20000); v.essence=(v.essence||0)+40; s.immortal=s.immortal||{}; s.immortal.laws=s.immortal.laws||{}; s.immortal.laws.body=(s.immortal.laws.body||0)+2; return {text:'鹰派赌赢了！大军一举荡平北溟外围魔土，你作为功臣分到一整座富含神矿的新开仙域星陆！', gains:['灵石 +20000','宝术精元 +40','体之法则 +2']}; } s.stones=Math.max(0,s.stones-5000); v.injuries=(v.injuries||0)+3; s.hp=Math.max(1,Math.round(stats().maxHp*0.3)); return {text:'鹰派远征陷入泥潭，粮草不济被迫撤军。你麾下仙军损失惨重，也被上官申饬，被罚没半数俸禄。', gains:['站队受挫 · 灵石罚没、伤势加重']}; }),
    CH('将两派密会的消息匿名卖给星海市集的情报商', '左右逢源 · 风险暗涌', 10, s=>{ earnStones(14000); s.flags=s.flags||{}; s.flags.immSecretBroker=(s.flags.immSecretBroker||0)+1; return {text:'你赚了一大笔情报钱，但隐约察觉，有一双藏在更高处的眼睛，似乎正顺着这笔交易追查卖家。', gains:['灵石 +14000','埋下暗线']}; })
  ]});

reg({id:'imm_war_3', min:16, max:24, title:'仙王座前的招揽', stage:'仙域争锋',
  text:()=>'九霄仙王的云辇停在你洞府上空，三十二匹白玉麒麟踏云低吟。仙王身边的总管仙君亲手递来一枚紫金令牌：「我家仙王赏识你的道骨，聘你入府做首席供奉。年俸十万仙晶，极品洞府一座——只是日后仙王与人争斗时，你的剑得第一个出鞘。」\n\n做仙王的利剑，能换来滔天的资源；但从此，你的道途也将与仙王的荣辱死死绑在一起。',
  choices:[
    CH('婉拒供奉之位，与仙王只结朋友、不结主从', '保持自由 · 道心不受缚', 6, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+15; s.heartDemon=Math.max(0,(s.heartDemon||0)-6); return {text:'仙王听完你的回话，非但没有动怒，反而隔着珠帘大笑三声：「不愿做别人手里的剑，才配做自己的道祖。这坛仙王醉，当交个朋友！」', gains:['法则感悟 +15','心魔 -6']}; }),
    CH('接下紫金令牌，借仙王府资源冲击更高境界', '借势登天 · 海量资源与束缚', 48, s=>{ earnStones(100000); addQi(qMax()*0.95); const v=ensureV(s); v.insight=(v.insight||0)+20; s.flags=s.flags||{}; s.flags.xianwangRetainer=true; s.heartDemon=Math.min(100,(s.heartDemon||0)+8); return {text:'入府四十八年，极品仙脉任意汲取，你的修为与法则感悟突飞猛进。只是在替仙王挡下第三次刺杀后，你看着剑上的仙血，久久无言。', gains:['灵石 +100000','修为大涨','法则感悟 +20','心魔 +8']}; }),
    CH('提出代管仙王府一座藏经阁，只要典籍不要军职', '折中交易 · 博览仙典', 30, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+34; s.immortal=s.immortal||{}; s.immortal.laws=s.immortal.laws||{}; s.immortal.laws.void=(s.immortal.laws.void||0)+2; return {text:'仙王准了！三十载岁月里，你把仙王府藏经阁三万卷古籍读了个遍，出关时连走路的步子都带着道韵。', gains:['法则感悟 +34','虚空法则 +2']}; })
  ]});

reg({id:'imm_friend_1', min:18, max:24, title:'千年后 · 故人飞升重逢', stage:'纪元旧友',
  text:()=>'仙域万年一遇的「迎仙大典」上，一道熟悉的身影从飞升池里踉跄走出——竟是当年凡间与你一同喝过酒、看过月亮的旧友！TA 的白发在雷劫里落尽，可抬头看向你的眼神，还是千年前那个意气风发的少年模样。\n\nTA 抓住你的袖子，又哭又笑：「我就知道……我就知道你还在这上面！」而远处星空的边缘，纪元终结前特有的血色星环已悄然浮现。',
  choices:[
    CH('放下仙域万事，陪他回飞升池畔把当年那壶酒喝完', '故人重逢 · 洗涤仙心', 12, s=>{ const v=ensureV(s); s.heartDemon=Math.max(0,(s.heartDemon||0)-25); v.insight=(v.insight||0)+20; s.daoHeart=s.daoHeart||{type:'本心',score:0}; s.daoHeart.score=(s.daoHeart.score||0)+30; return {text:'你们从深夜喝到黎明。他讲凡间后来的事：青石城的桥重修了三次，当年你们救过的小狐狸已经成了狐族的祖奶，还有谁谁的墓前的树长得遮了天。\n\n你忽然发现，困在仙域高处几万年的那颗冰冷道心，重新热了起来。', gains:['心魔 -25','法则感悟 +20','道心 +30']}; }),
    CH('赠他一滴仙髓本源，助他迅速稳固飞升根基', '提携旧友 · 本源护道', 18, s=>{ bagAdd('blood',10); earnStones(3000); s.immortal=s.immortal||{}; s.immortal.laws=s.immortal.laws||{}; s.immortal.laws.body=(s.immortal.laws.body||0)+1; return {text:'你引来九霄仙露替他伐毛洗髓。旧友修为一日千里，紧紧握住你的手说：「下一个纪元，换我护着你。」', gains:['体之法则 +1','赤血芝 ×10','灵石 +3000']}; }),
    CH('带他登上仙域最高处，看一眼这纪元将尽的盛景', '纪元观星 · 天道感悟', 20, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+36; return {text:'你们并肩坐在太虚之巅，看下方万千星辰逐一亮起血色光晕。旧友轻声问：「纪元灭了，还会再来吗？」你答：「会。就像我们当年在凡间，也总以为春天不会再来了。」', gains:['纪元道悟 · 法则感悟 +36']}; })
  ]});

reg({id:'imm_friend_2', min:17, max:24, title:'凡间后裔的家书', stage:'纪元旧友',
  text:()=>'下界仙使穿越三十三重天，恭恭敬敬呈上一只褪色的凡木匣子。里面没有灵丹妙药，只有一册厚厚的族谱，和一封字迹歪歪扭扭的家书。\n\n是你留在凡间的那一脉后人写来的。如今他们家族已在凡间繁衍了数十代，出过宰辅、出过丹圣，也出过庸碌的农夫。族谱第一页，还端端正正写着你的名字，后面注了四个字——「我家始祖」。',
  choices:[
    CH('提笔给凡间族中写一封回信，只写四个字：平安就好', '纸短情长 · 道心归宿', 6, s=>{ s.karma=s.karma||{}; s.karma.good=(s.karma.good||0)+25; s.heartDemon=Math.max(0,(s.heartDemon||0)-15); const v=ensureV(s); v.insight=(v.insight||0)+15; return {text:'仙使带着你的朱笔书信破空而去。三个月后，你收到回信：凡间那一夜下起了大雪，阖族上下把那张写着「平安就好」的宣纸供在了祠堂最显眼的地方。', gains:['善缘 +25','心魔 -15','法则感悟 +15']}; }),
    CH('赐下一部改良过的凡间基础功法与灵谷种子', '泽被后人 · 香火绵延', 24, s=>{ bagAdd('herb',20); s.karma=s.karma||{}; s.karma.good=(s.karma.good||0)+30; const v=ensureV(s); v.insight=(v.insight||0)+18; return {text:'你删去了功法里所有急功近利的杀伐法门，只留下温养气血、延年益寿的平和路子，连同三百枚抗寒灵谷种子一起投下凡间。百年后，那一脉凡人寿数皆比旁人绵长。', gains:['善缘 +30','泽被后人','法则感悟 +18']}; }),
    CH('斩断玉册上多余的牵挂：仙人不问凡尘事', '太上忘情 · 法则精进但心魔暗生', 18, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+28; s.heartDemon=Math.min(100,(s.heartDemon||0)+10); return {text:'你将木匣收进储物戒指最深处。当你转头看向道碑时，那些字变得格外清晰——可夜里打坐时，你总听见很远的地方有小孩在背族谱。', gains:['法则感悟 +28','心魔 +10']}; })
  ]});

reg({id:'imm_friend_3', min:18, max:24, title:'纪元末 · 看群星坠落', stage:'纪元旧友',
  text:()=>'天穹边缘的血色星环已化作横贯仙域的银河裂隙。仙域古老预言正在应验：这一纪元走到了尽头，旧法则将崩解，新纪元将在旧纪元的灰烬里重开。\n\n几位相熟的老仙友邀你登上观星古台，桌上摆着最后一坛太古仙酿。「别急着闭关躲劫了，」他们朝你招手，「来，陪我们看完这最后一场星星雨。」',
  choices:[
    CH('坐上古台，与诸友共饮，在星落声里畅谈各自的来生', '笑看纪元 · 参透成住坏空', 24, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+45; s.heartDemon=Math.max(0,(s.heartDemon||0)-30); return {text:'你们喝光了那坛仙酿。有人想看下一纪元做一株草木，有人说还要做人间的酒楼掌柜。星光落在你们脸上，你忽然参透了「成、住、坏、空」四字真言中最深的一层。', gains:['法则感悟 +45','心魔 -30']}; }),
    CH('借纪元交替时法则最松动的刹那，攫取一丝永恒道意', '火中取栗 · 直指永恒', 36, s=>{ const ok=Math.random()<0.52; const v=ensureV(s); if(ok){ v.insight=(v.insight||0)+60; s.immortal=s.immortal||{}; s.immortal.laws=s.immortal.laws||{}; s.immortal.laws.void=(s.immortal.laws.void||0)+3; return {text:'群星坠落的轰鸣声中，你伸手探入法则裂缝，攥住了一缕永恒不灭的紫金道意！天地间为你响起无声的道鸣。', gains:['永恒道意 · 法则感悟 +60','虚空法则 +3']}; } addWoundBridge('foundation',2,'纪元法则撕扯'); s.hp=Math.max(1,Math.round(stats().maxHp*0.4)); return {text:'纪元崩解的力量岂是此刻的你能够握住？你的手臂被法则乱流绞得粉碎又重组，剧痛让你不得不抽身退避。', gains:['攫取失败 · 道基重创']}; }),
    CH('把这一纪元见过的山川与人情写成一部书记下来', '以文载道 · 为纪元留名', 30, s=>{ s.flags=s.flags||{}; s.flags.immortalBook=(s.flags.immortalBook||0)+1; const v=ensureV(s); v.insight=(v.insight||0)+32; earnStones(15000); return {text:'新纪元开启后，无数初生仙灵在古籍阁里读到了你写的这本书——书名叫《上一纪元的人间》。仙域所有书肆都在争相传抄。', gains:['著作传世 · 法则感悟 +32','灵石 +15000']}; })
  ]});

reg({id:'imm_market_1', min:9, max:24, title:'九霄仙市 · 奇货可居', stage:'仙域万象',
  text:()=>'九霄仙市的浮空商船今日靠港，甲板上摆满了来自诸天万界的稀罕玩意儿。一枚被封在琥珀里的「雷音仙虫」标价八千仙晶，摊主赌咒发誓说它能听出任何仙药的火候；角落里还有个衣衫褴褛的老道在卖一叠发黄的符纸，只收一百灵石。',
  choices:[
    CH('买下雷音仙虫，回头卖给炼丹大宗', '仙市倒买倒卖 · 赚取仙晶', 5, s=>{ if(s.stones<8000) return {text:'摸遍全身储物袋，灵石竟凑不够八千，只得讪讪离开摊位。', gains:['灵石不足']}; s.stones-=8000; const profit=Math.random()<0.65?15000:6800; earnStones(profit); return {text:'仙虫入药典礼上大放异彩，被丹鼎阁长老高价买走。', gains:[`转手获利入账 ${profit} 灵石`]}; }),
    CH('花一百灵石买下老道那叠发黄符纸', '捡漏 · 古仙残符', 3, s=>{ if(s.stones>=100) s.stones-=100; const v=ensureV(s); v.insight=(v.insight||0)+11; bagAdd('ore',4); return {text:'符纸无火自燃，里面封存的上古符道笔意尽数涌入你的识海——那老道早已不在摊前，只留下一枚护身玉符。', gains:['法则感悟 +11','古仙护身符意','玄铁 ×4']}; }),
    CH('只逛不买，去仙市说书阁听一局诸天趣闻', '增长见闻 · 心魔舒缓', 4, s=>{ s.heartDemon=Math.max(0,(s.heartDemon||0)-7); const v=ensureV(s); v.insight=(v.insight||0)+6; return {text:'说书仙人口若悬河，从龙族太子的婚事讲到某位道祖年轻时的糗事，听得满阁哄堂大笑。紧绷了百年的道心松快了不少。', gains:['心魔 -7','法则感悟 +6']}; })
  ]});

reg({id:'imm_wine_1', min:9, max:24, title:'仙酿易道', stage:'仙域万象',
  text:()=>'云游仙翁提着一葫芦「九转青冥酿」拦住你的去路，非说你的酒缘极佳。他要拿三杯仙酿，换你一个「最想寻到的道」。\n\n「想清楚再答，」老仙翁眯着眼笑，「仙酿醉人，说出去的答案，天道可听着呢。」',
  choices:[
    CH('答：「求一段无拘无束、随心而行的自由」', '自在道心 · 身法与法则感悟', 6, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+13; s.mp=stats().maxMp; s.flags=s.flags||{}; s.flags.freedomDao=(s.flags.freedomDao||0)+1; return {text:'老仙翁抚掌：「好！不求长生不死，先求自在无边！」三杯仙酿入腹，你只觉得四肢百骸轻飘飘的，连飞行遁术都快了三分。', gains:['法则感悟 +13','仙元恢复']}; }),
    CH('答：「求有朝一日，把凡间牵挂之人都护在羽翼之下」', '守护道心 · 气血与善缘', 6, s=>{ s.permaHp=(s.permaHp||0)+40; s.karma=s.karma||{}; s.karma.good=(s.karma.good||0)+10; const v=ensureV(s); v.insight=(v.insight||0)+10; return {text:'老仙翁深深看了你一眼：「有牵挂的仙，比无心的仙走得更稳。」三杯酒化作温热血气，融进你的脏腑。', gains:['气血上限 +40','善缘 +10','法则感悟 +10']}; }),
    CH('反拿起葫芦给自己满上一杯：「先喝了这杯再说！」', '洒脱不羁 · 随机造化', 4, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+9; addQi(qMax()*0.45); s.heartDemon=Math.max(0,(s.heartDemon||0)-5); return {text:'老仙翁愣了一下，随即笑得胡子直抖：「妙哉，少废话多喝酒，这才对脾气！」', gains:['法则感悟 +9','修为 +45%','心魔 -5']}; })
  ]});

reg({id:'imm_cave_1', min:9, max:24, title:'洞天借火', stage:'仙域万象',
  text:()=>'你的炼丹炉在炼制一炉「九转太虚丹」时火候差了最后一线，遍寻仙域，唯有「赤阳洞天」里的地心祖火能点得着。\n\n赤阳洞天的守炉仙君板着脸：「借火可以。要么替我看守丹炉六十年，要么留下一味珍稀灵材作抵押。」',
  choices:[
    CH('留下随身灵草作押，即刻借火成丹', '投本成丹 · 炼出顶级仙丹', 12, s=>{ bagAdd('healPill',5); bagAdd('qiPill',8); s.stats=s.stats||{}; s.stats.crafts=(s.stats.crafts||0)+1; const v=ensureV(s); v.alchemyCount=(v.alchemyCount||0)+1; return {text:'地心祖火轰然腾起，九道丹纹在炉盖开启时冲霄而起！一炉九转太虚丹，颗颗皆是仙品！', gains:['回春丹 ×5','聚气散 ×8','炼丹造诣提升']}; }),
    CH('替他看守六十年丹炉，换取长期自由使用地火的资格', '以工换道 · 精通火道法则', 60, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+19; v.alchBonus=(v.alchBonus||0)+0.12; bagAdd('herb',24); return {text:'六十年炉火不熄，你把地心祖火的脾性摸得一清二楚。守炉仙君退休前，把整座赤阳洞天的火令交到了你手里。', gains:['火道法则精深 · 感悟 +19','炼丹成功率提升 12%','青灵草 ×24']}; }),
    CH('不借了，回洞府用心火慢慢温养', '稳守自身 · 修心静气', 16, s=>{ addQi(qMax()*0.3); s.heartDemon=Math.max(0,(s.heartDemon||0)-5); return {text:'心火虽缓，却最合自身道韵。炉中药力虽未大成，倒意外多了一分清心寡欲的奇效。', gains:['修为 +30%','心魔 -5']}; })
  ]});

reg({id:'imm_star_1', min:9, max:24, title:'星海漂流的无名残卷', stage:'仙域万象',
  text:()=>'你御剑横渡一片荒凉星海时，前方陨石带里忽然亮起一团幽幽蓝光——那是一具盘膝坐在虚空中的古仙遗骸，骸骨身前悬浮着半卷残破的玉书，周围布有自行运转的星辰杀阵。\n\n玉书上隐约可见《太乙…逍遥…》四个上古篆字。',
  choices:[
    CH('破开星辰杀阵，取走半卷玉书', '破阵取宝 · 凶险与传承', 16, s=>{ const ok=Math.random()<0.6; const v=ensureV(s); if(ok){ v.insight=(v.insight||0)+24; v.essence=(v.essence||0)+20; return {text:'你借五行相生之理连破七重杀阵，取下玉书！书中所载的逍遥御星诀，让你对星力运用的理解一日千里。', gains:['法则感悟 +24','宝术精元 +20']}; } s.hp=Math.max(1,Math.round(stats().maxHp*0.55)); addWoundBridge('soul',1,'星阵震神'); return {text:'杀阵在最后一重突然变幻成失传的古阵，你被一道星芒贯穿神魂，只得负伤撤出。', gains:['破阵受伤 · 神魂受损']}; }),
    CH('先将遗骸收敛，立冢安葬后再在墓前参悟玉书', '敬先求道 · 心安理得', 22, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+20; s.karma=s.karma||{}; s.karma.good=(s.karma.good||0)+15; earnStones(2200); return {text:'你在陨石深处为古仙垒起一座星冢。冢成之时，一缕温和残念自虚空传来向你道谢，星辰杀阵竟自动散开了一条生路。', gains:['法则感悟 +20','善缘 +15','灵石 +2200']}; }),
    CH('连同陨石一起炼成一件护身星甲', '炼化陨石 · 坚固体魄', 14, s=>{ bagAdd('ore',30); s.permaHp=(s.permaHp||0)+80; return {text:'古仙骸骨与陨石本是一体炼化多年的星精，你将其炼入血肉，体魄强度大增。', gains:['气血上限 +80','玄铁仙材 ×30']}; })
  ]});

reg({id:'imm_ash_1', min:9, max:24, title:'劫灰余温', stage:'仙域万象',
  text:()=>'上一纪元大劫过去不知多少万年，焦土荒原上的劫灰仍未散尽。你途经此地时，发现灰烬里埋着半截未燃尽的木鱼——每逢月圆之夜，这半截木鱼还会自己发出一声极轻的「笃」。\n\n当地的小沙弥正在一处处翻找劫灰，说是想凑齐一尊完整的佛像。',
  choices:[
    CH('用仙力替小沙弥吹开方圆十里的劫灰，帮他寻像', '渡人一念 · 道心共鸣', 10, s=>{ s.karma=s.karma||{}; s.karma.good=(s.karma.good||0)+18; s.heartDemon=Math.max(0,(s.heartDemon||0)-12); const v=ensureV(s); v.insight=(v.insight||0)+14; return {text:'小沙弥把捡齐的佛像供在破庙残台上，回头把唯一一颗糖塞给了你。那一刻你掌心里全是甜的。', gains:['善缘 +18','心魔 -12','法则感悟 +14']}; }),
    CH('参悟木鱼里的「劫火不灭」余韵', '绝境悟道 · 火之法则', 18, s=>{ const v=ensureV(s); v.insight=(v.insight||0)+21; s.immortal=s.immortal||{}; s.immortal.laws=s.immortal.laws||{}; s.immortal.laws.body=(s.immortal.laws.body||0)+1; return {text:'大劫烧尽了万物，却烧不灭木鱼里的一声执念。你领悟到道基若在绝境中坚守不灭，肉身与元神亦能随之涅槃。', gains:['法则感悟 +21','体之法则 +1']}; }),
    CH('把劫灰里淘出的几块雷劫晶石卖给仙材铺', '拾荒致富 · 仙晶入账', 8, s=>{ earnStones(4200); return {text:'雷劫晶石是炼制雷系仙器的上佳材料，你淘出的十几块黑石头卖了四千多灵石。', gains:['灵石 +4200']}; })
  ]});

const D = window.V34Destiny || (window.V3 && window.V3.destiny);
const IMMORTAL_SCENES = {};
if(D){
  for(const def of DEFS){
    const sc = {
      id:def.id, title:def.title, tag:'仙界 · ' + def.stage, immortalOnly:true, repeatable:true, next:null,
      when:s => (s.realm||0) >= def.min && (s.realm||0) <= def.max,
      text: def.text,
      choices: def.choices.map(c => ({
        label:c.label, sub:c.sub, months:c.months, next:null,
        run:s => { const r = c.fn(s); r.text = r.text || ''; return r; }
      }))
    };
    IMMORTAL_SCENES[def.id] = sc;
    D.SCENES[def.id] = sc;
  }
}

function pickId(s){
  s = s || state;
  if((s.realm||0) < 9) return null;
  const m = D.ensureMingTu(s);
  m.immSeen = m.immSeen || {};
  const realm = s.realm || 9;
  const avail = DEFS.filter(d => realm >= d.min && realm <= d.max);
  let pool = avail.filter(d => !m.immSeen[d.id] && !m.seen[d.id]);
  if(!pool.length) pool = avail.filter(d => !m.immSeen[d.id]);
  if(!pool.length) { m.immSeen = {}; pool = avail.slice(); }
  const chosen = pool[Math.floor(Math.random() * pool.length)] || avail[0] || DEFS[0];
  m.immSeen[chosen.id] = s.worldMonths || 1;
  m.seen[chosen.id] = s.worldMonths || 1;
  return chosen.id;
}

window.V53Immortal = { IMMORTAL_REALMS_16, DEFS, IMMORTAL_SCENES, pickId };
})();
