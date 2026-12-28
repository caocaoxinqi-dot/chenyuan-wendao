<style id="v33SagaStyles">
.v33-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:4px;background:var(--color-surface-2);border-radius:9px;margin-bottom:12px}
.v33-tabs button{border:0;background:transparent;min-height:40px;border-radius:6px;font-weight:600;color:var(--color-muted);font-size:12px}
.v33-tabs button.active{background:var(--color-surface);color:var(--color-accent);box-shadow:0 2px 6px rgba(40,30,20,.08)}
.v33-novel{max-height:56dvh;overflow-y:auto;padding:16px 15px;background:linear-gradient(180deg,#fcf9f1,#f5eee0);border:1px solid rgba(198,160,91,.4);border-radius:6px 16px 6px 14px;font-family:var(--font-display);line-height:1.95;font-size:14.5px;color:#2d2822}
.v33-novel h3{font-size:19px;text-align:center;letter-spacing:.12em;margin-bottom:4px;color:#85291e}
.v33-novel .sub{text-align:center;font-size:12px;color:#6c655b;margin-bottom:14px}
.v33-novel p{margin:0 0 11px;text-indent:2em}
.v33-novel .poem{text-align:center;text-indent:0;color:#365347;background:rgba(54,83,71,.06);padding:10px 8px;border-radius:6px;margin:12px 0 16px;font-size:13.5px}
.v33-poster-wrap{text-align:center;background:#e8e0d0;border-radius:10px;padding:10px}
.v33-poster-wrap img,.v33-poster-wrap canvas{width:100%;max-width:360px;border-radius:6px;box-shadow:0 8px 24px rgba(30,24,16,.22);display:block;margin:0 auto}
.v33-field{width:100%;padding:9px 10px;border:1px solid var(--color-line-strong);border-radius:7px;background:#fffdf8;font-size:13px;margin-top:5px;color:var(--color-text)}
.v33-share-copy{white-space:pre-wrap;background:#fffdf8;border:1px dashed var(--color-line-strong);border-radius:8px;padding:12px;font-size:12.5px;line-height:1.75}
</style>
<script data-v3-module="v33_saga.js">
(function(){
'use strict';
const V3=window.V3;
const escH=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DEFAULT_LINK='https://chenyuan-wendao-888.surge.sh';
function loadSagaCfg(){
  const pub=(typeof window!=='undefined'&&window.CY_AUTHOR_CONFIG&&typeof window.CY_AUTHOR_CONFIG==='object')?window.CY_AUTHOR_CONFIG:{};
  let local={};try{const raw=localStorage.getItem('chenyuan_saga_config');local=raw?JSON.parse(raw):{};}catch(_){}
  const out=Object.assign({},pub);
  for(const k of ['gameUrl','authorName','wechatId','qrImage','thanksNote']){if(typeof local[k]==='string'&&local[k])out[k]=local[k];}
  if(Array.isArray(local.patrons)&&local.patrons.length)out.patrons=local.patrons;
  return out;
}
function saveSagaCfg(c){try{localStorage.setItem('chenyuan_saga_config',JSON.stringify(c));}catch(_){}}
let sagaCfg=Object.assign({gameUrl:DEFAULT_LINK,authorName:'',wechatId:'',qrImage:'',thanksNote:'',patrons:[]},loadSagaCfg());

function realmFull(s=state){if(V3.eternal)return V3.eternal.fullRealmLabel(s);return `${REALMS[clamp(s.realm,0,REALMS.length-1)].name} 第 ${s.layer} 层`;}
function safeLocName(id){try{return V3.getLoc(id)?.name||'山河之间';}catch(_){return '山河之间';}}
function getOriginNameSafe(s){
  try{const o=(V3.data?.ORIGINS_V3||[]).concat(V3.data?.LEGACY_ORIGINS_V3||[]).find(x=>x.id===s.originId);if(o)return o.name;}catch(_){}
  const m={farm:'农家子',prince:'落魄皇族',demonOut:'魔门弃徒',yaoling:'妖族幼崽',reborn:'转世大能',servant:'宗门杂役',merchant:'商贾之子',orphan:'山村孤儿',scholar:'书香门第',hunter:'山林猎户',fallen:'没落仙族'};
  return m[s.originId]||'平凡出身';
}
function getRootNameSafe(s){try{return getRoot(s.rootId).name;}catch(_){return '三灵根';}}
function techNameSafe(s){try{return TECHNIQUES[s.technique]?.name||'青木诀';}catch(_){return '青木诀';}}
function cnYear(n){const nums=['零','一','二','三','四','五','六','七','八','九','十'];if(n<=10)return nums[n]||String(n);if(n<20)return '十'+(nums[n%10]||'');if(n<100)return nums[Math.floor(n/10)]+'十'+(n%10?nums[n%10]:'');return String(n);}
function partnerList(s){return (s.partners||[]).map(id=>V3.getNpc(id)).filter(Boolean);}
function discipleList(s){return (s.disciples||[]).map(id=>V3.getNpc(id)).filter(Boolean);}

function buildPoem(s){
  const dh=s.daoHeart?.type||'';
  if(dh==='杀伐果断'||(s.karma?.demon||0)>(s.karma?.good||0)+12)return '一剑霜寒十四州，半生血雨洗吴钩。\n世人皆道长生冷，我自从容踏骷髅。';
  if(dh==='厚德载物'||(s.karma?.good||0)>12)return '青衫济世过千峰，不羡金丹不羡松。\n若问长生何所似，人间一碗热汤浓。';
  if(partnerList(s).length)return '仗剑千山云作伴，归来一诺月为盟。\n长生若是无知己，不抵灯下两心明。';
  if((s.realm||0)>=9)return '破碎虚空见本真，仙山万仞一微尘。\n蓦然回首红尘处，灯火阑珊是故人。';
  return '一芥凡胎叩碧霄，青灯古卷伴长宵。\n莫道仙途多寂寥，心有山河自逍遥。';
}
function buildTitleName(s){
  if((s.eternalEra||1)>1)return `${s.name}真君纪传 · 第${cnYear(s.eternalEra)}纪元卷`;
  if((s.realm||0)>=15)return `《万界仙尊录》· ${s.name}正传`;
  if((s.realm||0)>=9)return `《白日飞升传》· ${s.name}仙游记`;
  if((s.realm||0)>=4)return `《一剑破苍穹》· ${s.name}修真传`;
  if((s.realm||0)>=2)return `《金丹问道录》· ${s.name}江湖行`;
  return `《凡人觅仙踪》· ${s.name}传`;
}

function generateNovel(s=state){
  const origin=getOriginNameSafe(s),root=getRootNameSafe(s),age=Math.floor((s.ageMonths||216)/12);
  const ps=partnerList(s),ds=discipleList(s),deeds=(s.lifeDeeds||[]).slice();
  const locNow=safeLocName(s.currentLoc);
  const st=stats(s),blessedNpcs=(s.npcs||[]).filter(n=>n.immortalBlessed&&n.alive);
  const poems=buildPoem(s),lines=[];
  lines.push(buildTitleName(s));
  lines.push(`—— 记录「${s.name}」的真实修仙人生 · 天元 ${Math.floor((s.worldMonths||1)/12)+1} 年 ——\n`);
  lines.push('【定场诗】\n'+poems+'\n');

  const originStories={
    farm:`天元历纪，山河辽阔。${s.name}生于乡野农家，自幼看惯了春种秋收、日出而作。村里人常说这孩子命里带着一股犟劲——别人下地累了便歇，他却在田埂上数着夜空里的星星，想着山那边究竟是什么模样。十七岁那年，青溪村外山神庙的残破瓦檐下，半卷被虫蛀过的无名功法，改变了${s.name}一生的轨迹。`,
    prince:`前朝宫阙一朝倾覆，满城烽烟里，年少的${s.name}从洛京的断壁残垣间逃出生天。昔日锦衣玉食的王孙，如今衣袍染尘、举目无亲。怀里的半方私印早已被体温捂热，有人劝他东山再起，有人劝他隐姓埋名。可${s.name}抬头望向城外剑光如虹的仙山，忽然觉得：相比起那把龙椅，长生大道才是一场更远的局。`,
    demonOut:`幽冥魔宫的雪，下了七天七夜都没有停。当长老们逼着${s.name}交出那半部《无相天魔策》换取苟活时，这个平日里沉默寡言的魔门弟子没有跪。他擦掉嘴角血迹，转身走进了漫天风雪。从此正邪两道都少了一个听话的棋子，人间却多了一个身怀禁法、独行其道的狠角色。`,
    yaoling:`南疆万妖古林的瘴气深处，一声婴儿的啼哭惊动了整片山林。${s.name}生来便带着妖族血脉，耳后的暗纹在月光下若隐若现。人族嫌其非我族类，妖庭又嫌其身有杂血。十六岁那年，${s.name}离开了那片既熟悉又陌生的密林——“既然两边都不容我，那这世间规矩，由我自己来立。”`,
    reborn:`雷霆撕裂苍穹的那一夜，威震一方的渡劫大能终究倒在了最后一道紫霄神雷之下。再睁眼时，漫天雷光化作产房窗外的细雨——大能残魂携一世记忆，重生于凡胎之中。${s.name}看着镜中稚嫩的脸庞，淡淡一笑：“上一世我输在天劫，这一世……天道且等着。”`,
    servant:`在仙门挑了三年的水、劈了三年的柴，外门弟子们提起${s.name}，总说那是个老实肯干、连灵根都算不得上佳的杂役。可没人知道，每天夜里众人睡熟后，柴房角落里总有一个瘦削身影借着月光打坐，把丹房废弃的药渣一点点嚼碎咽下，揣摩药性。天道酬勤这四个字，${s.name}信。`,
    merchant:`商贾之家最懂算账，${s.name}自小便跟着父亲走南闯北，算盘珠子拨得噼啪响。可某一天商队在荒山里偶遇修士斗法，飞剑穿云、排山倒海的画面彻底砸碎了这个富家子弟的三观。回到家后，${s.name}把算盘一推，带着家底拜别父亲：“爹，您教我钱能生钱；我想去试试，命能不能生出更长的命。”`,
    orphan:`青山村的雨总是下得很细。${s.name}是个吃百家饭长大的孤儿，七岁就会背着竹篓翻两座山采草药，换回半碗糙米和一件补丁摞补丁的旧衣裳。村里老秀才教他写自己的名字时，他用树枝在泥地上写了三遍。那天晚上他梦见自己踩着云彩飞过了最高的山头，醒来时枕头湿了一角，嘴角却是翘着的。`,
    scholar:`书房里的墨香，是${s.name}童年最深的记忆。出身书香门第的孩子，本该走科举入仕、封妻荫子的路。可他在父亲珍藏的古籍夹层里，翻到一张前朝修士留下的手抄《黄庭残注》。满纸玄言旁人看来如天书，他却在灯下连读七遍，读到窗外天光泛白时，忽然觉得四肢百骸里有一股暖流随文字游走。`,
    hunter:`老林子的雪能埋到膝盖深。${s.name}跟着爹进山打猎，十岁便能辨认三十七种兽踪，拉得开八十斤的硬弓。十六岁那年冬天，他在雪谷里撞见一头吊睛白额虎妖，死里逃生后跌进一处隐秘山洞——洞壁刻着古老的行气图，石案上摆着一枚干涸的丹丸。他对着石壁磕了三个头，把一身的山野胆气带进了修仙界。`,
    fallen:`祠堂里的牌位落满了灰。祖上曾是出过金丹真人的修仙世家，传到${s.name}这一辈时，却连府里的灵田都被旁支瓜分殆尽。旁人对这落魄子弟百般冷眼，只有老管家偷偷塞给他一把祖宅地窖的铜钥匙。地窖里没有金山银山，只有一箱蒙尘的旧丹书和一块裂了纹的传承玉佩。`,
    destiny:`如果说每个人出生时命格簿上都写好了字，${s.name}的那一页起初几乎是空白的。没有显赫家世，也没有天降异象，只有一颗比常人更执拗的心。直到某日天机星盘轻轻一颤，一缕说不清道不明的机缘落在了他身上——命运的笔，从那一刻起交到了他自己手里。`
  };
  const introCore=originStories[s.originId]||`${s.name}生于微末，幼时并无通天彻地的异象，亦无惊天动地的家世。天地如炉，众生如芥，他只是尘世间最普通的一个凡人，却在机缘巧合之下测得了【${root}】，从此知道这世上还有长生二字。`;
  lines.push('第一卷 · 凡人窥天');
  lines.push(`　　${introCore}`);
  lines.push(`　　测灵那天，测灵石亮起的是【${root}】的光芒。有人羡慕，有人摇头，而${s.name}自己只是把掌心攥紧，在心里默默记住那一刻的心跳。凭着不跟人争强斗狠却也绝不服输的韧劲，${s.name}在「${locNow}」一带渐渐站稳了脚跟。`);
  lines.push(`　　如今回望，从第一次引气入体的生涩，到如今举手投足引动天地灵机（修为已达【${realmFull(s)}】，共历 ${totalLevel(s)} 周天，综合战力达 ${fmt(st.power)}），中间隔着的是数不清的晨昏寒暑、无数次灵光一闪与生死一线。所修主功法为「${techNameSafe(s)}」，至今已运转至第 ${(s.techLevels&&s.techLevels[s.technique])||1} 重境界，灵气入体时周身经脉如江河奔涌。\n`);

  lines.push('第二卷 · 红尘羁绊');
  if(ps.length){
    const p=ps[0];
    lines.push(`　　世人修仙多求斩断尘缘，${s.name}却偏偏在这座孤独的长生桥上，牵住了一只不肯松开的手。道侣【${p.name}】（性格${p.personality||'温婉'}）的出现，让漫天星辰与无上大道都有了具体的温度。旁人只知你剑锋凌厉，唯有${p.name}见过你闭关时紧蹙的眉头、也见过你在灯下小憩时的安稳睡颜。`);
    if(ps.length>1)lines.push(`　　缘分深厚时，${ps.slice(1).map(x=>'「'+x.name+'」').join('、')}亦先后走入你的生命，红尘纷扰里，彼此成了最坚实的依靠。`);
  }else{
    const highFavor=(s.npcs||[]).filter(n=>n.alive&&(n.favor||0)>=35).slice(0,3);
    if(highFavor.length)lines.push(`　　虽尚未与谁结为道侣，但漫漫仙途上并不全是孤身一人——${highFavor.map(n=>'「'+n.name+'」').join('、')}等知己好友，曾在风雨路上与你把酒言欢、在你遇险时出手相助。${s.name}常说，朋友如酒，越陈越香。`);
    else lines.push(`　　${s.name}独自行走了许久。没有人嘘寒问暖的寒夜里，山巅的风雪就是故知；无人共饮的长亭外，满天星斗便作酒杯。${s.name}也不觉苦，只把这无边的清净炼作心底最深的一道剑意。`);
  }
  if(ds.length){
    lines.push(`　　江湖上提起${s.name}，还有一桩津津乐道的事——座下桃李。${ds.slice(0,4).map(n=>`弟子「${n.name}」（性格${n.personality||'勤勉'}，现为${REALMS[clamp(n.realmIdx,0,REALMS.length-1)].name}${n.layer||1}层）`).join('、')}皆得其真传。${s.name}教徒向来严厉又护短：传功时半点不含糊，谁若敢欺负门下弟子，${s.name}必提剑登门讨个公道。`);
  }else{
    lines.push(`　　有人劝${s.name}广收门徒、开宗立派，也好让衣钵流传万古。${s.name}却只是笑笑：“缘分未到。若有一日遇见真正合眼缘的孩子，我自会把手里的东西一样一样教给他，而不是为了虚名收一堆门人。”`);
  }
  if(blessedNpcs.length){
    lines.push(`　　${s.name}最被人传颂的，是那份不让故人凋零的深情。他曾以自身本源与无数天材地宝，为${blessedNpcs.slice(0,4).map(n=>'「'+n.name+'」').join('、')}点化了长生道种——「我一个人长生不算本事，我要我爱的人都陪我一起长生」。自此仙途再远，回头时灯火依旧。`);
  }
  lines.push('');

  lines.push('第三卷 · 仗剑与人间');
  const good=s.karma?.good||0,demon=s.karma?.demon||0;
  const align=demon>good+8?'行事亦正亦邪、锋芒凌厉，正道提起你既忌惮三分又不敢轻易招惹，魔道见你也要称一声“狠角色”':good>demon+5?'心怀悲悯、古道热肠，行走江湖时总见不得弱者受欺，受过你恩惠的人遍布街巷山野':'行事随心、恩怨分明，不刻意沽名钓誉，也不屑于滥杀无辜，江湖人提起你大多道一声“洒脱”';
  lines.push(`　　这世上的修士，有的为名，有的为利，${s.name}的脾气却是${align}。`);
  lines.push(`　　修行至今，共历经大小战斗 ${s.stats?.battles||0} 场、斩妖伏魔 ${s.stats?.kills||0} 次，参与机缘奇遇 ${s.stats?.events||0} 桩，亲手开炉炼丹 ${s.stats?.crafts||0} 次，积攒身家灵石约 ${fmt(s.stones)} 枚。正道声望 ${s.standing?.righteous||0}，散修口碑 ${s.standing?.wanderer||0}，魔道凶名 ${s.standing?.demonic||0}。这一串串数字背后，是别人熬不起的岁月与狠劲。`);
  const seen=new Set(),uniqueDeeds=deeds.filter(d=>{const k=d.text.slice(0,16);if(seen.has(k))return false;seen.add(k);return true;});
  if(uniqueDeeds.length){
    lines.push('　　若单拎出几桩真正刻在岁月里的旧事来讲，江湖上的说书人怕是要连讲三天三夜：');
    uniqueDeeds.slice(0,8).forEach((d,i)=>{const yr=Math.max(1,Math.floor((d.month||1)/12)+1);lines.push(`　　第${cnYear(Math.min(10,i+1))}桩，天元 ${yr} 年前后——${d.text}。`);});
  }else{
    lines.push(`　　岁月于${s.name}而言像是一条安静流淌的河。没有轰动天下的大劫，也没有尸山血海的恶名，多数时候只是洞府中一炉清香、山巅上一轮明月，和一日一日不曾懈怠的吐纳。可谁又能说，把平凡日子过到极致，不是一种大道？`);
  }
  lines.push('');

  lines.push('第四卷 · 道心与归宿');
  const dh=s.daoHeart?.type||'未定';
  const dhDesc={'太上忘情':'冷眼观红尘来去，不为外物所役','逍遥自在':'天地为席，风月佐酒，行止皆由我心','杀伐果断':'恩怨不过一剑，阻我道者皆斩','厚德载物':'腹有山海、心怀苍生，以厚德承载大道'}[dh]||'不立门户之见，只顺着自己的心意往前走';
  lines.push(`　　修士修道，到了深处拼的从来不是灵石和法宝，而是道心。${s.name}走的是「${dh}」——${dhDesc}。心魔来时，也曾化作至亲的哭诉、化作长生不死的诱惑、化作内心深处最隐秘的恐惧；而每一次，${s.name}都没有逃避。`);
  if((s.eternalMarks||0)>0){
    lines.push(`　　直到渡过第 ${s.eternalEra||1} 纪元的永恒破界大劫，${s.name}体内已凝聚了 ${s.eternalMarks} 枚【永恒道印】。天地纪元更迭、星辰明灭往复，世间王朝换了千百回，唯有「${s.name}」这个名字，在九天之上如恒星般亘古不灭。`);
  }else if((s.realm||0)>=9){
    lines.push(`　　当日在九天雷海之下，金光冲霄、仙音缥缈，${s.name}在万众仰望中白日飞升，一举踏入【${REALMS[s.realm].name}】之境。世人以为这便是仙道的尽头，${s.name}立于云端俯瞰人间却只是淡然一笑：“上面还有更高的天，而我才刚刚出发。”`);
  }else{
    lines.push(`　　此刻的${s.name}（寿元 ${age} 岁），依然在这条看不到尽头的仙路上稳步前行。前方还有化神雷劫、炼虚天渊、合体星门，还有白日飞升后那浩瀚无垠的仙界云海……路还很长，而${s.name}最不缺的就是走下去的勇气。`);
  }
  lines.push('');

  lines.push('第五卷 · 仙路无疆，山河故人');
  lines.push(`　　若问${s.name}如今最常去的地方是哪里，答案既不是仙山之巅，也不是藏宝古洞，而是${locNow}那家临街的小酒馆。要一壶温好的竹叶青，一碟盐水花生，听南来北往的修士说一段最新的江湖传闻：哪家仙门新收了一个百年不遇的天才，哪处海域又有上古洞府出世，谁家的长老闭关两百年终于踏出了那一步。`);
  lines.push(`　　修士的岁数一长，记性就成了最折磨人的东西。好在${s.name}一直把重要的事情记在心里的册子上：最初落脚时的那盏油灯，第一次领到宗门月供时的欢喜，第一次受伤后躺在洞府里看了一夜星空的滋味，还有每一个曾对他好过、也曾与他刀剑相向的人的名字。`);
  const aliveFriends=(s.npcs||[]).filter(n=>n.alive).slice(0,6);
  if(aliveFriends.length){
    lines.push(`　　时至今日，这方天地间与${s.name}有过交集的修士仍历历可数：${aliveFriends.map(n=>`「${n.name}」（${n.personality||'性情中人'}，${n.alive?REALMS[clamp(n.realmIdx||0,0,REALMS.length-1)].name+(n.layer||1)+'层':'已故'}）`).join('、')}。有的人还在原来的山头喝酒论剑，有的人已经远赴重洋闯出了自己的一片天地。江湖代有人才出，而老人们围炉煮茶时，总爱把${s.name}当年初入世的旧事翻出来当下酒菜。`);
  }
  if(ps.length){
    const p=ps[0];
    lines.push(`　　道侣${p.name}常笑${s.name}是个闲不住的人：明明已经不用为几枚灵石奔波，却总爱去市井巷陌里逛一逛。她（他）不知道的是，${s.name}贪恋的从来不是那口人间烟火，而是每次推开家门、回头便能看见一盏为自己留着的灯。仙道漫漫十万年，若无人分享，看了再多的绝顶云海也只是孤独。`);
  }
  const craftCnt=s.stats?.crafts||0,evtCnt=s.stats?.events||0;
  lines.push(`　　回首这一路走来的痕迹：亲手了结过 ${evtCnt} 段红尘际遇，炼过 ${craftCnt} 炉丹药，洞府里的灵田与丹炉换了一茬又一茬。也曾有过命悬一线的危局——受伤最重的一次，几乎连站起来的力气都没有，可最后还是挺过来了。修仙界从不缺天才，缺的是跌倒了十次还能站起来第十一次的人。`);
  const lateDeeds=deeds.slice(-4);
  if(lateDeeds.length){
    lines.push('　　近来江湖上关于你的新谈资，更是添油加醋传得有鼻子有眼：');
    lateDeeds.forEach(d=>{lines.push(`　　有人说，天元 ${Math.max(1,Math.floor((d.month||1)/12)+1)} 年那桩事，远比传闻更曲折——${d.text}。说书先生讲到此处总要一拍醒木：“列位，这便是咱们这位真人的脾性！”`);});
  }
  if((s.realm||0)>=9){
    lines.push(`　　至于仙界之上又是何等光景？${s.name}如今比谁都清楚。散仙、真仙、天仙、玄仙、金仙……一重山有一重山的风景，一重天有一重天的雷劫。当年以为飞升就是终点的人，到了上面才知道天地原来没有盖子。而${s.name}握了握手中的剑，笑意温和：“那便一层一层走上去。反正往后岁月无尽，我们慢慢来。”`);
  }else{
    lines.push(`　　有人问他：“你拼死拼活求长生，到底图个啥？”${s.name}想了想，很认真地回答：“图以后遇见想帮的人，我有本事帮；图我想去的地方，我随时能去；图三千年后回头看今天，我还能跟身边人笑着说一句——当年那场雨，咱俩还一起淋过呢。”`);
  }
  lines.push('\n（卷末评曰）\n　　列位看官，世人皆道修仙苦，却不知这修仙二字，修到极处不过是把“我想要怎样活”写成天地也无法更改的规矩。至于「'+s.name+'」往后还要掀起怎样的风浪、看遍怎样的山海——\n　　且听下回分解。');
  return {title:buildTitleName(s),poem:poems,text:lines.join('\n')};
}

function generateShareCopy(s=state){
  const loc=safeLocName(s.currentLoc),ps=partnerList(s),ds=discipleList(s),good=s.karma?.good||0,demon=s.karma?.demon||0;
  const tagLine=demon>good+10?'亦正亦邪，谁敢挡我路便一剑斩之':good>demon+5?'心怀苍生，但行好事不问前程':'行止由心，天地为席不问仙凡';
  return [
    `【我在文字修仙里活成了「${s.name}」】`,
    `开局只是${getOriginNameSafe(s)}（${getRootNameSafe(s)}），如今已是【${realmFull(s)}】！`,
    `📍 身在：${loc}　🕰 年纪：${Math.floor((s.ageMonths||216)/12)} 岁${(s.immortalLife===true||s.realm>=9)?'（寿元自在）':''}`,
    `❤️ 道侣：${ps.length?ps.map(n=>n.name).join('、'):'暂无（山巅清风为伴）'}　👨‍👩‍👧 弟子：${ds.length} 人`,
    `⚔️ 标签：${tagLine}`,'',`定场诗：`,buildPoem(s),'',
    '这个游戏没有强制主线，可以种田炼丹、自由跑商、结交道侣、闯仙界，而且永不过期能一直玩下去！',
    sagaCfg.gameUrl?`👉 直接点开就能玩：${sagaCfg.gameUrl}`:'👉 有兴趣的道友私我，发你直接打开的链接！'
  ].join('\n');
}

function drawRoundRect(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function wrapLines(ctx,text,maxW){
  const out=[];let line='';
  for(const ch of String(text)){
    if(ch==='\n'){out.push(line);line='';continue;}
    if(ctx.measureText(line+ch).width>maxW){out.push(line);line=ch;}else line+=ch;
  }
  if(line)out.push(line);return out;
}
function drawScrollPoster(s=state){
  const canvas=document.createElement('canvas');
  const W=900,H=1660;canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f7f1e3');bg.addColorStop(.5,'#f2ead8');bg.addColorStop(1,'#ebe0c9');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(90,70,40,.04)';for(let i=0;i<2200;i++)ctx.fillRect((i*97)%W,(i*53)%H,2,1);
  ctx.fillStyle='rgba(54,83,71,.08)';
  ctx.beginPath();ctx.moveTo(0,260);ctx.lineTo(170,120);ctx.lineTo(300,210);ctx.lineTo(480,80);ctx.lineTo(650,190);ctx.lineTo(790,110);ctx.lineTo(900,220);ctx.lineTo(900,340);ctx.lineTo(0,340);ctx.fill();
  ctx.fillStyle='rgba(170,59,43,.06)';ctx.beginPath();ctx.arc(760,175,78,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(130,95,45,.45)';ctx.lineWidth=3;ctx.strokeRect(30,30,W-60,H-60);
  ctx.strokeStyle='rgba(130,95,45,.25)';ctx.lineWidth=1;ctx.strokeRect(40,40,W-80,H-80);
  drawRoundRect(ctx,680,75,92,92,10);ctx.fillStyle='#aa3b2b';ctx.fill();
  ctx.strokeStyle='rgba(255,248,235,.6)';ctx.lineWidth=2;ctx.strokeRect(688,83,76,76);
  ctx.fillStyle='#fff8eb';ctx.font='bold 44px serif';ctx.textAlign='center';ctx.fillText('道',726,134);
  ctx.textAlign='left';ctx.fillStyle='#365347';ctx.font='bold 24px sans-serif';ctx.fillText('尘 缘 问 道 · 此 生 卷',80,105);
  ctx.fillStyle='#26231f';ctx.font='bold 66px serif';ctx.fillText(s.name.slice(0,6),80,188);
  ctx.font='26px serif';ctx.fillStyle='#6c655b';ctx.fillText(`出身：${getOriginNameSafe(s)} ｜ 灵根：${getRootNameSafe(s)}`,80,232);
  drawRoundRect(ctx,72,270,756,165,12);ctx.fillStyle='rgba(54,83,71,.07)';ctx.fill();ctx.strokeStyle='rgba(54,83,71,.2)';ctx.stroke();
  ctx.fillStyle='#365347';ctx.font='26px serif';ctx.textAlign='center';
  const pl=buildPoem(s).split('\n');ctx.fillText(pl[0]||'',450,326);ctx.fillText(pl[1]||'',450,372);
  drawRoundRect(ctx,72,458,756,126,10);ctx.fillStyle='#1d3029';ctx.fill();
  ctx.textAlign='left';ctx.fillStyle='#c6a05b';ctx.font='20px sans-serif';ctx.fillText('当前境界 · 大道之争未止步',104,498);
  ctx.fillStyle='#fff6e3';ctx.font='bold 36px serif';ctx.fillText(realmFull(s),104,552);
  ctx.textAlign='right';ctx.font='22px sans-serif';ctx.fillStyle='rgba(255,246,227,.75)';ctx.fillText(`战力 ${fmt(stats(s).power)}`,796,552);
  const cells=[['年纪',Math.floor((s.ageMonths||216)/12)+' 岁'],['灵石',fmt(s.stones)],['正道声望',String(s.standing?.righteous||0)],['道心',s.daoHeart?.type||'未定']];
  cells.forEach((c,i)=>{
    const x=72+i*192;
    drawRoundRect(ctx,x,606,180,96,8);ctx.fillStyle='rgba(255,252,245,.7)';ctx.fill();ctx.strokeStyle='rgba(62,50,35,.16)';ctx.stroke();
    ctx.textAlign='center';ctx.fillStyle='#6c655b';ctx.font='19px sans-serif';ctx.fillText(c[0],x+90,640);
    ctx.fillStyle='#26231f';ctx.font='bold 25px serif';ctx.fillText(String(c[1]).slice(0,6),x+90,680);
  });
  ctx.textAlign='left';ctx.fillStyle='#85291e';ctx.font='bold 26px serif';ctx.fillText('◆ 红尘羁绊',76,748);
  const ps=partnerList(s).map(n=>n.name).join('、')||'独行山水',ds=discipleList(s).map(n=>n.name).join('、')||'尚未收徒';
  ctx.fillStyle='#26231f';ctx.font='23px serif';ctx.fillText(`道侣：${ps}`.slice(0,28),76,788);ctx.fillText(`弟子：${ds}`.slice(0,28),76,826);
  ctx.fillStyle='#85291e';ctx.font='bold 26px serif';ctx.fillText('◆ 人生印记',76,888);
  const deeds=(s.lifeDeeds||[]).slice(0,5);ctx.font='22px serif';
  if(!deeds.length){
    ctx.fillStyle='#4e483f';wrapLines(ctx,`${s.name}尚在书写这一生的篇章。山河辽阔，天地未老，每一段奇遇都在路上。`,700).forEach((l,i)=>ctx.fillText(l,100,934+i*36));
  }else{
    deeds.forEach((d,i)=>{
    const y=934+i*86;
      ctx.fillStyle='#aa3b2b';ctx.beginPath();ctx.arc(86,y-7,5,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#6c655b';ctx.font='18px sans-serif';ctx.fillText(`天元 ${Math.floor((d.month||1)/12)+1} 年`,108,y);
      ctx.fillStyle='#26231f';ctx.font='21px serif';wrapLines(ctx,d.text,690).slice(0,2).forEach((l,j)=>ctx.fillText(l,108,y+28+j*26));
    });
  }
  const footY=1390;
  ctx.strokeStyle='rgba(62,50,35,.2)';ctx.beginPath();ctx.moveTo(76,footY-24);ctx.lineTo(824,footY-24);ctx.stroke();
  ctx.textAlign='left';ctx.fillStyle='#365347';ctx.font='bold 24px sans-serif';ctx.fillText('「无主线自由修真 · 可一直玩下去的江湖」',76,footY+12);
  ctx.fillStyle='#6c655b';ctx.font='20px sans-serif';ctx.fillText(sagaCfg.gameUrl?sagaCfg.gameUrl.slice(0,36):'《尘缘问道》网页直接打开即玩 · 离线也可修行',76,footY+46);
  return canvas;
}
function drawPosterWithQr(s,cb){
  const canvas=drawScrollPoster(s);
  if(!sagaCfg.qrImage){cb(canvas.toDataURL('image/png'));return;}
  const img=new Image();
  if(/^https?:/i.test(sagaCfg.qrImage))img.crossOrigin='anonymous';
  img.onload=()=>{
    try{
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(700,1448,118,118);
      ctx.drawImage(img,704,1452,110,110);
      cb(canvas.toDataURL('image/png'));
    }catch(_){cb(canvas.toDataURL('image/png'));}
  };
  img.onerror=()=>cb(canvas.toDataURL('image/png'));
  img.src=sagaCfg.qrImage;
}

let currentNovelText='';
function openSagaNovelModal(tab='novel'){
  const s=state;if(!s||!s.created){toast('请先踏入仙途，再来书写人生');return;}
  const novel=generateNovel(s);currentNovelText=novel.text;
  const bodyLines=novel.text.split('\n').slice(3);
  let htmlBody='';
  bodyLines.forEach(l=>{
    if(!l.trim())return;
    if(l==='【定场诗】')htmlBody+=`<div class="poem">${poemsHtml(novel.poem)}</div>`;
    else if(novel.poem.split('\n').includes(l.trim()))htmlBody+='';
    else if(/^第[一二三四五六七八九十]+卷/.test(l)||l==='（卷末评曰）')htmlBody+=`<div style="font-weight:700;font-size:16px;color:#85291e;margin:16px 0 8px;border-bottom:1px solid rgba(170,59,43,.2);padding-bottom:4px">${escH(l)}</div>`;
    else htmlBody+=`<p>${escH(l)}</p>`;
  });
  const html=`<div class="modal-head"><div><h2>此生如书 · 我的一生修仙传</h2><div class="v31-msub">全部由你真实存档生成 · 复制发出去就是一部小说</div></div><button class="icon-btn v31-modal-x" data-close="1" aria-label="关闭">✕</button></div>
    <div class="modal-body">
      <div class="v33-tabs"><button class="${tab==='novel'?'active':''}" data-v33saga="tab" data-t="novel">📖 章回体正传</button><button class="${tab==='poster'?'active':''}" data-v33saga="tab" data-t="poster">🖼 人生卷轴海报</button><button class="${tab==='share'?'active':''}" data-v33saga="tab" data-t="share">🍵 结缘与分享</button></div>
      ${tab==='novel'?`
        <div class="v33-novel"><h3>${escH(novel.title)}</h3><div class="sub">记「${escH(s.name)}」真人真事 · 约 ${novel.text.length} 字</div>${htmlBody}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button class="btn soft block" data-v33saga="copyNovel">复制全文去粘贴</button><button class="btn primary block" data-v33saga="downloadNovel">下载小说 .txt</button></div>
        <p class="tiny muted" style="margin-top:8px">小提示：复制全文后可以直接粘贴到小说平台、贴吧、小红书或群聊里分享你的修仙人生。</p>
      `:''}
      ${tab==='poster'?`
        <div class="v33-poster-wrap" id="v33PosterBox"></div>
        <button class="btn primary block" style="margin-top:10px" data-v33saga="savePoster">保存海报图片到相册</button>
        <button class="btn soft block" style="margin-top:8px" data-v33saga="copyPosterLink">${sagaCfg.gameUrl?'复制海报配套分享文案':'还没设置你的游戏网址？点我去填'}</button>
      `:''}
      ${tab==='share'?`
        <div class="card brackets" style="padding:12px">
          <div style="font-weight:700;font-size:14px;margin-bottom:4px">分享推荐文案（复制即可发圈）</div>
          <div class="v33-share-copy" style="margin-top:6px">${escH(generateShareCopy(s))}</div>
          <button class="btn ink block" style="margin-top:10px" data-v33saga="copyShare">一键复制分享文案</button>
        </div>
        <div class="card brackets" style="padding:12px">
          <div style="font-weight:700;font-size:14px;margin-bottom:6px">🔗 你的游戏网址（让别人点开即玩）</div>
          <p class="tiny muted">填上你部署好的网址（如 https://xxx.com），之后海报和分享文案里都会自动带上，别人点开就直接玩你的游戏。</p>
          <input class="v33-field" id="v33GameUrlInput" placeholder="https://你的游戏链接.com" value="${escH(sagaCfg.gameUrl)}">
          <button class="btn soft block" style="margin-top:8px" data-v33saga="saveUrl">保存游戏网址</button>
        </div>
        <div class="card brackets" style="padding:12px">
          <div style="font-weight:700;font-size:14px;margin-bottom:4px">🍵 结个善缘 · 玩家赞赏设置</div>
          <p class="tiny muted" style="line-height:1.6">不会强弹广告、不卡任何玩法。只在玩家突破大境界开心时、或主动点开时出现。填上你的微信/支付宝收款码图片链接即可收款（微信内可直接长按识别）。</p>
          <label class="tiny muted">收款码图片链接（支持 https:// 图床链接或本地图片路径）</label>
          <input class="v33-field" id="v33QrInput" placeholder="例如 https://你的图床.com/shoukuan.png" value="${escH(sagaCfg.qrImage)}">
          ${sagaCfg.qrImage?`<div style="text-align:center;margin-top:8px"><img src="${escH(sagaCfg.qrImage)}" alt="当前收款码预览" style="width:140px;height:140px;object-fit:contain;background:#fff;border:1px solid var(--color-line);border-radius:8px"></div>`:''}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
            <label class="btn soft sm" style="text-align:center;cursor:pointer;margin:0">📷 选择收款码图片<input type="file" id="v33QrFile" accept="image/*" style="display:none"></label>
            <button class="btn ink sm" style="margin:0" data-v33saga="exportAuthorConfig">下载配置文件</button>
          </div>
          <p class="tiny muted" style="margin-top:6px;line-height:1.6"><b>让全部玩家都看到你的赞赏码：</b>选好收款码图片后点「下载配置文件」，把下载的 <code>author-config.js</code> 放到游戏文件夹覆盖同名文件，一起上传到网页托管即可（无需装任何工具）。</p>
          <label class="tiny muted" style="margin-top:8px;display:block">你的微信号（可选，玩家也可加你交流）</label>
          <input class="v33-field" id="v33WechatInput" placeholder="你的微信号" value="${escH(sagaCfg.wechatId)}">
          <label class="tiny muted" style="margin-top:8px;display:block">你的署名 / 道号（显示在赞赏页作者处）</label>
          <input class="v33-field" id="v33AuthorInput" placeholder="游戏作者" value="${escH(sagaCfg.authorName)}">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
            <button class="btn ink" data-v33saga="saveRewardCfg">保存赞赏设置</button>
            <button class="btn primary" data-v33saga="openRewardPage">预览我的赞赏页</button>
          </div>
        </div>
      `:''}
    </div>`;
  openModal(html,false);
  if(tab==='poster')setTimeout(()=>{
    drawPosterWithQr(s,dataUrl=>{
      const box=$('#v33PosterBox');if(!box)return;
      box.innerHTML=`<img id="v33PosterImg" src="${dataUrl}" alt="我这一生修仙卷轴海报">`;
      window.__v33PosterUrl=dataUrl;
    });
  },50);
}
function poemsHtml(p){return String(p).split('\n').map(escH).join('<br>');}

function openRewardPage(){
  const pub=(typeof window!=='undefined'&&window.CY_AUTHOR_CONFIG&&typeof window.CY_AUTHOR_CONFIG==='object')?window.CY_AUTHOR_CONFIG:{};
  if(Array.isArray(pub.patrons))sagaCfg.patrons=pub.patrons;
  if(typeof pub.thanksNote==='string'&&pub.thanksNote)sagaCfg.thanksNote=pub.thanksNote;
  const hasQr=!!sagaCfg.qrImage,hasWx=!!sagaCfg.wechatId;
  const patrons=Array.isArray(sagaCfg.patrons)?sagaCfg.patrons.filter(Boolean).slice(0,40):[];
  const html=`<div class="modal-head"><div><h2>🍵 结个善缘 · 请作者喝杯茶</h2><div class="v31-msub">这个游戏完全免费、无内购、不设卡关</div></div><button class="icon-btn v31-modal-x" data-close="1">✕</button></div>
    <div class="modal-body">
      <section class="v33-eternal-banner" style="text-align:center"><div class="eyebrow" style="color:rgba(247,238,215,.75)">山河有尽头 · 故事无止境</div><h3>「愿你的仙途，永远有下一章」</h3>
        <p class="tiny" style="color:rgba(247,238,215,.82);margin-top:8px;line-height:1.85;text-align:left">${sagaCfg.authorName?escH(sagaCfg.authorName)+' 敬上 · ':''}这个游戏是在业余时间慢慢写出来的。没有广告轰炸，也没有“不充钱就卡关”。如果你觉得它陪你度过了一段开心的时光，愿意让它继续更新下去，可以随缘请作者喝杯茶——多少都是心意，不点也永远能完整游玩。</p>
      </section>
      <div class="card brackets" style="padding:12px;margin-bottom:10px;background:linear-gradient(135deg,#fbf6ea,#f5ecdc)">
        <div style="font-weight:700;font-size:13px;color:#85291e;margin-bottom:8px">随缘心意参考（纯属自愿 · 金额自定）</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:12px">
          <div style="background:#fffdf8;border:1px solid var(--color-line);border-radius:7px;padding:8px"><b>🍵 一盏清茶 · 6.6</b><div class="tiny muted" style="margin-top:3px">今晚码字有点甜</div></div>
          <div style="background:#fffdf8;border:1px solid var(--color-line);border-radius:7px;padding:8px"><b>🍶 一壶好酒 · 18</b><div class="tiny muted" style="margin-top:3px">敬这江湖遇见你</div></div>
          <div style="background:#fffdf8;border:1px solid var(--color-line);border-radius:7px;padding:8px"><b>🪔 一炉沉香 · 36</b><div class="tiny muted" style="margin-top:3px">催更一个新故事</div></div>
          <div style="background:#fffdf8;border:1px solid var(--color-line);border-radius:7px;padding:8px"><b>🏮 仙缘护道 · 66</b><div class="tiny muted" style="margin-top:3px">助你登上善缘榜首</div></div>
        </div>
        <p class="tiny muted" style="margin:7px 0 0">微信/支付宝扫码后金额由你随心填写；备注「道号+心意」可上善缘榜。</p>
      </div>
      ${hasQr?`<div class="card brackets" style="text-align:center;padding:16px"><div class="tiny muted" style="margin-bottom:10px">长按下方二维码图片 · 识别后即可随缘赞赏</div><img src="${escH(sagaCfg.qrImage)}" alt="作者赞赏收款码" style="width:220px;height:220px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--color-line)" onerror="this.style.display='none'"></div>`:''}
      ${hasWx?`<div class="card brackets" style="text-align:center;padding:14px"><div class="small muted">也可以加作者微信交流剧情或随缘支持：</div><div class="serif accent-text" style="font-size:20px;font-weight:700;margin:6px 0 10px">${escH(sagaCfg.wechatId)}</div><button class="btn soft block" data-v33saga="copyWechat">复制微信号</button></div>`:''}
      ${!hasQr&&!hasWx?`<div class="empty-state small" style="padding:22px 14px">作者还没有填写赞赏码。<br>如果你是游戏作者：请去「我这一生 → 结缘与分享」里选择你的收款码图片，再点「下载配置文件」发布即可。</div>`:''}
      ${sagaCfg.thanksNote?`<div class="callout" style="margin-top:12px;font-size:12.5px">「${escH(sagaCfg.thanksNote)}」</div>`:''}
      ${patrons.length?`<div class="card brackets" style="padding:12px;margin-top:12px"><div class="item-name" style="font-size:13.5px;margin-bottom:6px">🏮 善缘留名榜（感谢每一位愿意支持的人）</div><div style="display:flex;flex-wrap:wrap;gap:6px">${patrons.map(p=>`<span class="chip gold">${escH(String(p))}</span>`).join('')}</div></div>`:''}
      <button class="btn primary block" style="margin-top:12px" data-close="1">心意领了 · 继续修行我的大道</button>
      <div style="text-align:center;margin-top:10px"><button class="btn sm soft" data-v33saga="openShareTab">顺便把我的修仙人生分享给朋友</button></div>
    </div>`;
  openModal(html,false);
}

function compressQrFile(file,cb){
  const reader=new FileReader();
  reader.onload=()=>{
    const img=new Image();
    img.onload=()=>{
      try{
        const size=360,c=document.createElement('canvas');c.width=size;c.height=size;
        const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);
        const s=Math.min(img.width,img.height),sx=(img.width-s)/2,sy=(img.height-s)/2;
        ctx.drawImage(img,sx,sy,s,s,8,8,size-16,size-16);
        cb(c.toDataURL('image/jpeg',.92));
      }catch(_){cb(String(reader.result||''));}
    };
    img.onerror=()=>cb(String(reader.result||''));
    img.src=String(reader.result||'');
  };
  reader.readAsDataURL(file);
}

function exportAuthorConfigFile(){
  // 先收集当前表单里填写的最新内容，作者不用先点“保存”也能直接导出
  const v=id=>{const el=document.getElementById(id);return el?String(el.value||'').trim():'';};
  const merged=Object.assign({},sagaCfg,{
    gameUrl:v('v33GameUrlInput')||sagaCfg.gameUrl,
    qrImage:v('v33QrInput')||sagaCfg.qrImage,
    wechatId:v('v33WechatInput'),
    authorName:v('v33AuthorInput')
  });
  sagaCfg=merged;saveSagaCfg(sagaCfg);
  const pub={
    gameUrl:merged.gameUrl||'',
    authorName:merged.authorName||'',
    wechatId:merged.wechatId||'',
    qrImage:merged.qrImage||'',
    thanksNote:merged.thanksNote||'愿以文字为舟，渡你我一段仙途。感谢每一位愿意停留下来的朋友。',
    patrons:Array.isArray(merged.patrons)?merged.patrons:[]
  };
  const txt='// 尘缘问道 · 作者公开赞赏配置（由游戏内导出，覆盖根目录同名文件后随游戏一起发布）\nwindow.CY_AUTHOR_CONFIG = '+JSON.stringify(pub,null,2)+';\n';
  try{
    const blob=new Blob([txt],{type:'application/javascript;charset=utf-8'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='author-config.js';
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
    toast('已下载 author-config.js！把它替换游戏目录里的同名文件再上传即可');
  }catch(_){toast('当前浏览器不支持直接下载，请手动编辑 author-config.js');}
}

function copyTextSafe(text,okMsg){
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(()=>toast(okMsg||'已复制')).catch(()=>fallbackCopy(text,okMsg));
  else fallbackCopy(text,okMsg);
}
function fallbackCopy(text,okMsg){
  try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast(okMsg||'已复制');}
  catch(_){toast('当前浏览器限制自动复制，请长按文本手动复制');}
}

const _openSettingsSaga33=openSettings;
openSettings=function(){
  const r=_openSettingsSaga33();
  try{
    const mb=document.querySelector('#modalRoot .modal-body');
    if(mb&&!mb.querySelector('.v33-saga-entry')){
      const box=document.createElement('div');
      box.className='v33-saga-entry card brackets';box.style.cssText='padding:11px;margin-top:10px;background:linear-gradient(100deg,rgba(170,59,43,.06),var(--color-surface));';
      box.innerHTML=`<div style="font-weight:700;font-size:13px;color:#85291e;margin-bottom:6px">✦ 我这一生 · 小说与海报</div>
        <p class="tiny muted" style="margin-bottom:8px">把这一生的真实经历写成修仙小说、生成专属人生海报，分享给朋友。</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn sm ink" data-v33saga="openModal" data-t="novel">我的人生小说</button><button class="btn sm primary" data-v33saga="openModal" data-t="poster">人生海报</button></div>
        <button class="btn sm soft block" style="margin-top:8px" data-v33saga="openRewardPage">🍵 结缘赞赏设置 / 请作者喝茶</button>`;
      const anchor=mb.querySelector('.v32-set-box')||mb.querySelector('.row-list');
      if(anchor)anchor.parentNode.insertBefore(box,anchor);else mb.appendChild(box);
    }
  }catch(_){}
  return r;
};
window.openSettings=openSettings;V3.openSettings=openSettings;

// 「道心与人生」子页属于闭包私有函数，在 renderGame 渲染完成后安全注入小说入口卡片
const _renderGameSaga33=renderGame;
renderGame=function(){
  const r=_renderGameSaga33();
  try{
    if(state&&state.created&&(V3.uiState||{}).cultView==='heart'){
      const main=document.getElementById('appMain');
      if(main&&!main.querySelector('.v33-saga-heart-card')){
        const card=document.createElement('section');
        card.className='card brackets v33-saga-heart-card';
        card.style.cssText='background:linear-gradient(105deg,rgba(170,59,43,.06),var(--color-surface));margin-bottom:10px';
        card.innerHTML=`<div class="inline-row"><div><div class="item-name" style="font-size:15px">📖 我这一生 · 写成书与画</div><div class="tiny muted" style="margin-top:3px">你的真实经历已写成 ${generateNovel(state).text.length} 字修仙小说</div></div><button class="btn sm primary" data-v33saga="openModal" data-t="novel">查看</button></div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:10px"><button class="btn sm soft" data-v33saga="openModal" data-t="novel">小说全文</button><button class="btn sm soft" data-v33saga="openModal" data-t="poster">海报长卷</button><button class="btn sm soft" data-v33saga="openRewardPage">请作者喝茶</button></div>`;
        main.appendChild(card);
      }
    }
  }catch(_){}
  return r;
};
window.renderGame=renderGame;

if(V3.v32&&!V3.v32.FEATURE_INDEX_32.some(f=>f.id==='my_novel')){
  V3.v32.FEATURE_INDEX_32.splice(6,0,{id:'my_novel',name:'我这一生小说',sub:'章回体真人真事修仙传 · 一键分享',keys:'xiaoshuo zizhuan shengpingshu 小说 传记 自传 人生故事 分享',group:'修行',glyph:'书',go:()=>{closeModal();openSagaNovelModal('novel');}});
  V3.v32.FEATURE_INDEX_32.splice(7,0,{id:'my_poster',name:'人生卷轴海报',sub:'国风修仙人物长图 · 保存分享',keys:'haibao zhoujuan tupian 海报 图片 长图 卷轴 分享',group:'修行',glyph:'卷',go:()=>{closeModal();openSagaNovelModal('poster');}});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-v33saga]');if(!b||b.disabled)return;
  const a=b.dataset.v33saga,t=b.dataset.t;
  if(a==='openModal')openSagaNovelModal(t||'novel');
  else if(a==='tab')openSagaNovelModal(t);
  else if(a==='openRewardPage')openRewardPage();
  else if(a==='openShareTab')openSagaNovelModal('share');
  else if(a==='copyNovel')copyTextSafe(currentNovelText,`已复制 ${currentNovelText.length} 字小说全文，快去粘贴分享吧！`);
  else if(a==='downloadNovel'){
    try{
      const blob=new Blob(['\ufeff'+currentNovelText],{type:'text/plain;charset=utf-8'});
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=`${state.name}修仙传_${new Date().toISOString().slice(0,10)}.txt`;
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),2000);toast('小说已下载！');
    }catch(_){copyTextSafe(currentNovelText,'下载受限，已改为复制全文');}
  }
  else if(a==='savePoster'){
    drawPosterWithQr(state,dataUrl=>{
      try{const link=document.createElement('a');link.href=dataUrl;link.download=`尘缘问道_${state.name}_人生卷.png`;document.body.appendChild(link);link.click();link.remove();toast('海报图片已保存！');}
      catch(_){toast('长按上方图片即可保存到相册');}
    });
  }
  else if(a==='saveUrl'){sagaCfg.gameUrl=String($('#v33GameUrlInput')?.value||'').trim();saveSagaCfg(sagaCfg);toast('游戏网址已保存');openSagaNovelModal('share');}
  else if(a==='copyShare')copyTextSafe(generateShareCopy(),'分享文案已复制，去朋友圈/微信群粘贴吧！');
  else if(a==='copyPosterLink'){if(!sagaCfg.gameUrl){openSagaNovelModal('share');}else copyTextSafe(generateShareCopy(),'已复制海报配套文案，保存海报后一起发出去更吸引人！');}
  else if(a==='saveRewardCfg'){
    sagaCfg.qrImage=String($('#v33QrInput')?.value||'').trim();
    sagaCfg.wechatId=String($('#v33WechatInput')?.value||'').trim();
    sagaCfg.authorName=String($('#v33AuthorInput')?.value||'').trim();
    saveSagaCfg(sagaCfg);toast('赞赏设置已保存（提示：若要所有玩家都看到，请写进 src/v33_saga.js 的默认配置后重新发布）');
    openSagaNovelModal('share');
  }
  else if(a==='exportAuthorConfig')exportAuthorConfigFile();
  else if(a==='copyWechat')copyTextSafe(sagaCfg.wechatId,'微信号已复制');
});

document.addEventListener('change',e=>{
  if(e.target&&e.target.id==='v33QrFile'&&e.target.files&&e.target.files[0]){
    compressQrFile(e.target.files[0],dataUrl=>{
      sagaCfg.qrImage=dataUrl;
      const inp=document.getElementById('v33QrInput');if(inp)inp.value=dataUrl;
      toast('收款码已嵌入（无需图床！）现在点「下载配置文件」即可让所有玩家看到');
    });
  }
});

// 不做打断游戏的强制弹窗；赞赏入口放在突破成功页与主界面卡片中，由玩家主动选择
function maybeShowCelebration(){return false;}
window.V33Saga={generateNovel,generateShareCopy,drawScrollPoster,openSagaNovelModal,openRewardPage,maybeShowCelebration,getConfig:()=>({...sagaCfg}),setConfig:c=>{sagaCfg=Object.assign(sagaCfg,c);saveSagaCfg(sagaCfg);}};
if(V3.v32){const sf=V3.v32.FEATURE_INDEX_32.find(f=>f.id==='saga');if(sf)sf.go=()=>{closeModal();openSagaNovelModal('novel');};}
})();
</script>
