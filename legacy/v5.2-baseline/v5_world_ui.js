<script data-v3-module="v5_world_ui.js">
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const D = window.V34Destiny || V3.destiny;
const S = window.V34Systems || V3.v4;
const T = window.V5Talents;
const ST = window.V5Story;
if(!D || !S) return;

const E = s => (typeof esc === 'function' ? esc(s) : String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
const F = n => (typeof fmt === 'function' ? fmt(Math.round(n)) : String(Math.round(n||0)));
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const clampN = (n,a,b) => Math.max(a, Math.min(b, n));
function vv(){ return S.ensureV34(state); }
function alive(){ return !!(state && state.created && !state.mortalDead); }
function prose(text){ return String(text||'').split(/\n+/).filter(Boolean).map(p=>'<p>'+E(p)+'</p>').join(''); }

/* ==================== 一、注入样式 ==================== */
const css = [
'html,body{height:100%!important;width:100%!important;overflow:hidden!important;overscroll-behavior:none!important;}',
'body{position:fixed!important;inset:0!important;}',
'.app-shell{height:100vh!important;height:100dvh!important;max-height:100dvh!important;}',
'.modal-backdrop{overflow:hidden!important;}',
'.v5-banner{position:relative;overflow:hidden;border-radius:16px;padding:13px 15px 12px;margin-bottom:12px;background:linear-gradient(135deg,#1b2133 0%,#2a2540 46%,#3a2a2a 100%);color:#f4ead6;box-shadow:0 6px 22px rgba(28,25,45,.24);}',
'.v5-banner::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 84% 16%,rgba(255,214,140,.34),transparent 42%),radial-gradient(circle at 10% 96%,rgba(120,170,255,.18),transparent 48%);pointer-events:none;}',
'.v5-banner-sky{position:absolute;inset:0;pointer-events:none;overflow:hidden;}',
'.v5-banner-sky i{position:absolute;width:2px;height:2px;border-radius:50%;background:#ffe9b8;opacity:.85;box-shadow:0 0 6px rgba(255,225,160,.8);}',
'.v5-banner-body{position:relative;z-index:1;}',
'.v5-banner-eyebrow{font-size:10px;letter-spacing:3px;color:#e2c58d;opacity:.95;}',
'.v5-banner-title{font-family:"Songti SC","STSong","Noto Serif SC","SimSun",serif;font-size:20px;font-weight:700;letter-spacing:1.5px;margin:5px 0 7px;color:#fff6e2;}',
'.v5-banner-meta{display:flex;flex-wrap:wrap;gap:5px 7px;font-size:11px;color:#e6d7bb;}',
'.v5-banner-meta span{background:rgba(255,245,220,.09);border:1px solid rgba(255,235,200,.16);padding:2px 8px;border-radius:99px;}',
'.v5-tstrip{background:#fffdf9;border:1px solid #e7e0d2;border-radius:14px;padding:10px 12px;margin-bottom:12px;}',
'.v5-tstrip-head{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;color:#6d6253;font-weight:700;margin-bottom:7px;gap:8px;}',
'.v5-tstrip-more{font-weight:400;color:#968a78;font-size:10.5px;}',
'.v5-tstrip-row{display:flex;gap:7px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;}',
'.v5-tstrip-row::-webkit-scrollbar{display:none;}',
'.v5-tchip{flex:0 0 auto;display:flex;align-items:center;gap:6px;border:1px solid;border-radius:12px;padding:5px 10px 5px 6px;min-width:112px;max-width:170px;}',
'.v5-tchip-g{width:26px;height:26px;flex:0 0 26px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:"Songti SC","STSong",serif;font-size:15px;font-weight:700;background:rgba(255,255,255,.55);}',
'.v5-tchip b{display:block;font-size:11.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:104px;}',
'.v5-tchip small{display:block;font-size:9.5px;opacity:.85;white-space:nowrap;}',
'.v5-ob-hero{text-align:center;margin-bottom:10px;}',
'.v5-ob-seal{width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#a83a2c,#7c2418);color:#fff4e2;font-family:"Songti SC","STSong",serif;font-size:23px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 8px;box-shadow:0 6px 16px rgba(168,58,44,.3);}',
'.v5-ob-title{font-family:"Songti SC","STSong","Noto Serif SC","SimSun",serif;font-size:27px;letter-spacing:5px;margin:0;color:#2b2620;}',
'.v5-ob-sub{font-size:11px;color:#8b6b43;letter-spacing:2px;margin-top:4px;}',
'.v5-ob-sec{font-family:"Songti SC","STSong",serif;font-size:14px;font-weight:700;color:#5b5145;margin:14px 2px 7px;display:flex;align-items:center;justify-content:space-between;gap:8px;}',
'.v5-ob-sec small{font-weight:400;font-size:10.5px;color:#958a78;}',
'.v5-ob-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;}',
'.v5-random-loc-btn{border:1px solid #c9b38c;background:#f6ecd9;color:#7a3b24;border-radius:999px;padding:4px 11px;font-size:12px;font-weight:600;cursor:pointer;}',
'.v5-loc-box{margin-top:8px;border:1px solid #e2d8c5;border-radius:12px;background:#f8f4ea;overflow:hidden;}',
'.v5-loc-box-head{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-bottom:1px solid #ebe2d0;}',
'.v5-loc-box-head b{font-size:12.5px;color:#4c4135;}',
'.v5-loc-box-head small{font-size:10.5px;color:#8d8271;}',
'.v5-loc-scroll{max-height:236px;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px;overscroll-behavior:contain;}',
'.v5-ob-card{display:block;width:100%;text-align:left;background:#fffdf9;border:1.5px solid #e2d8c6;border-radius:12px;padding:9px 10px;cursor:pointer;color:#2b2620;min-width:0;box-sizing:border-box;}',
'.v5-ob-card strong{display:block;font-family:"Songti SC","STSong",serif;font-size:13.5px;color:#2b2620;line-height:1.35;}',
'.v5-ob-card span{display:block;font-size:10px;color:#857b6e;line-height:1.5;margin-top:2px;}',
'.v5-ob-card.selected{border-color:#a83a2c;background:#fdf3f0;box-shadow:0 0 0 2px rgba(168,58,44,.12);}',
'.v5-ob-card.wide{grid-column:1/-1;}',
'.v5-ob-talent{display:block;width:100%;text-align:left;border-radius:14px;padding:10px 11px;margin-bottom:8px;cursor:pointer;border:1.5px solid #ddd3c3;background:#fffdf9;color:#2b2620;box-sizing:border-box;}',
'.v5-ob-talent.selected{box-shadow:0 0 0 2px rgba(168,58,44,.2);}',
'.v5-ob-talent-top{display:flex;align-items:center;gap:8px;}',
'.v5-ob-talent-glyph{width:32px;height:32px;flex:0 0 32px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-family:"Songti SC","STSong",serif;font-size:18px;font-weight:700;}',
'.v5-ob-talent-name{font-family:"Songti SC","STSong",serif;font-size:15px;font-weight:700;flex:1;line-height:1.3;min-width:0;}',
'.v5-ob-talent-tier{font-size:10px;padding:2px 8px;border-radius:99px;border:1px solid;white-space:nowrap;}',
'.v5-ob-talent-desc{font-size:11.5px;line-height:1.65;color:#6d6354;margin-top:6px;}',
'.v5-ob-talent-pass{font-size:10.5px;color:#8a6a2b;margin-top:4px;line-height:1.5;}',
'.v5-ob-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
'.v5-ob-foot{display:flex;flex-direction:column;gap:7px;margin-top:4px;}',
'.v5-panel{overflow-x:hidden;}',
'.v5-card{background:#fffdf9;border:1px solid #e7e0d2;border-radius:14px;padding:12px 13px 11px;margin-bottom:11px;}',
'.v5-card-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;}',
'.v5-card-title{font-family:"Songti SC","STSong",serif;font-size:15.5px;font-weight:700;color:#2b251e;}',
'.v5-pill{display:inline-flex;align-items:center;padding:2px 8px;border-radius:99px;font-size:10.5px;background:#f3eee4;color:#6d6253;border:1px solid #e4dac8;white-space:nowrap;}',
'.v5-pill.gold{background:#fbf1d6;color:#7b5618;border-color:#e8ce8e;}',
'.v5-pill.red{background:#fae9e5;color:#a33023;border-color:#f1c8bf;}',
'.v5-pill.green{background:#e6f1ec;color:#336751;border-color:#cde4d7;}',
'.v5-bar{height:7px;background:#ece5d8;border-radius:99px;overflow:hidden;margin:7px 0 4px;}',
'.v5-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#8a6a2b,#c9a24a);}',
'.v5-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid #e2d8c6;background:#f4efe5;color:#3d352c;border-radius:10px;padding:7px 10px;font-size:12px;cursor:pointer;min-height:36px;line-height:1.35;text-align:center;box-sizing:border-box;}',
'.v5-btn.primary{background:#a83a2c;border-color:#a83a2c;color:#fff8ee;}',
'.v5-btn.ink{background:#3b352d;border-color:#3b352d;color:#fff8ee;}',
'.v5-btn.gold{background:linear-gradient(135deg,#b8862c,#8d5f16);border-color:#8d5f16;color:#fff8e6;}',
'.v5-btn.block{display:flex;width:100%;}',
'.v5-btn:disabled{opacity:.42;}',
'.v5-btn.sm{min-height:30px;padding:4px 9px;font-size:11px;border-radius:9px;}',
'.v5-btn-row{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px;}',
'.v5-muted{font-size:11.5px;color:#8a7f6e;line-height:1.68;}',
'.v5-art-item{display:flex;gap:9px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #f0ebe1;}',
'.v5-art-item:last-child{border-bottom:0;}',
'.v5-art-glyph{width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:linear-gradient(135deg,#f7efdc,#efdfbe);color:#7b5618;font-family:"Songti SC","STSong",serif;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center;}',
'.v5-art-name{font-size:13px;font-weight:700;color:#2b251e;line-height:1.5;}',
'.v5-art-meta{font-size:10.5px;color:#8a7f6e;margin-top:2px;line-height:1.6;}',
'.v5-result{background:linear-gradient(160deg,#fbf6ea,#f7eeda);border:1px solid #e4cf9c;border-radius:14px;padding:11px 12px;margin-bottom:11px;}',
'.v5-result-title{font-family:"Songti SC","STSong",serif;font-size:14px;font-weight:700;color:#6b4a14;margin-bottom:5px;}',
'.v5-result-text{font-family:"Noto Serif SC","Songti SC","STSong",serif;font-size:13px;line-height:1.8;color:#3b3327;}',
'.v5-result-text p{margin:0 0 8px;}.v5-result-text p:last-child{margin-bottom:0;}',
'.v5-result-gains{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;}',
'.v5-result-gains span{font-size:10.5px;padding:2px 8px;border-radius:99px;background:#fff8e8;border:1px solid #e6d3a5;color:#7a5a1c;}',
'.v5-region-head{margin:13px 2px 7px;padding-bottom:5px;border-bottom:1px solid #e7e0d2;}',
'.v5-region-head b{font-family:"Songti SC","STSong",serif;font-size:14.5px;color:#5b5145;letter-spacing:1px;}',
'.v5-region-head small{display:block;font-size:10.5px;color:#948978;margin-top:2px;line-height:1.5;}',
'.v5-loc{display:flex;gap:9px;align-items:center;background:#fffdf9;border:1px solid #e7e0d2;border-radius:12px;padding:9px 10px;margin-bottom:8px;}',
'.v5-loc.is-here{border-color:#bcd6c8;background:#f7fbf8;}',
'.v5-loc-main{flex:1;min-width:0;}',
'.v5-loc-main b{font-size:13px;color:#2b251e;}',
'.v5-loc-meta{font-size:10px;color:#9a7b3c;margin-top:2px;}',
'.v5-loc-desc{font-size:10.5px;color:#8a7f6e;line-height:1.55;margin-top:2px;}',
'.v5-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;vertical-align:1px;}'
].join('\n');
if(!document.getElementById('v5WorldStyles')){
  const st = document.createElement('style');
  st.id = 'v5WorldStyles';
  st.textContent = css;
  document.head.appendChild(st);
}

/* ==================== 二、新世界舆图：五域十三地 ==================== */
const V5_REGIONS = [
  {id:'dahuang', name:'八域大荒', desc:'大荒八域，凶兽横行；骨文、宝术与原始遗种遍布群山。', tone:'#5a4632'},
  {id:'sanqian', name:'三千道州', desc:'道州三千，天骄并起；圣地、神城与帝经残页争夺不休。', tone:'#3e5a6b'},
  {id:'beidou', name:'北斗星域', desc:'九龙拉棺横渡星海，北斗五洲埋着古皇与太古王族的秘密。', tone:'#4a3f70'},
  {id:'forbidden', name:'生命禁区', desc:'连大帝都不愿轻入的绝地，灰雾噬寿，深处却藏不死神药。', tone:'#5d3a4a'},
  {id:'xianyu', name:'仙域古路', desc:'仙古战场与仙庭残迹悬于九天，通往仙路的尽头。', tone:'#7a5a2c'}
];
const V5_LOCATIONS = [
  {id:'shicun', name:'石村', region:'dahuang', x:12, y:22, danger:2, terrain:'plain', faction:'none', mapId:0, drop:'herb', enemies:['裂山兽','独角火犀','铁鳞蟒'], features:['hermit'], desc:'大荒边缘的小村，村口雷击木祭灵庇佑着一方水土。'},
  {id:'butiange', name:'补天阁遗址', region:'dahuang', x:20, y:32, danger:4, terrain:'mountain', faction:'sword', mapId:2, drop:'jade', enemies:['守阁傀儡','试炼石人','盗经者'], features:['sect','ruin'], desc:'大荒八大圣地之一，残破古阁中藏着原始宝术与补天传承。'},
  {id:'huanggu_jindi', name:'荒古禁地', region:'dahuang', x:7, y:11, danger:10, terrain:'miasma', faction:'none', mapId:5, drop:'jade', enemies:['禁地阴灵','岁月古兽','噬寿魔藤'], features:['ruin','rift'], desc:'大荒最凶险的生命禁区，灰雾噬人寿元，深处藏不死神药。'},
  {id:'shencheng', name:'源石神城', region:'sanqian', x:42, y:36, danger:4, terrain:'city', faction:'wanderer', mapId:1, drop:'jade', enemies:['赌石客','黑市打手','源术师'], features:['market','auction','tavern'], desc:'三千道州最大的源石交易之城，一刀穷一刀富。'},
  {id:'tianjiao_tai', name:'天骄战台', region:'sanqian', x:52, y:28, danger:6, terrain:'city', faction:'sword', mapId:2, drop:'core', enemies:['道州天骄','圣地传人','擂台守将'], features:['tavern','auction'], desc:'群雄逐鹿的天骄金榜战台，胜者名动三千道州。'},
  {id:'shengya', name:'圣崖', region:'sanqian', x:57, y:41, danger:7, terrain:'mountain', faction:'buddha', mapId:4, drop:'jade', enemies:['圣崖石灵','古佛残念','护道者'], features:['ruin'], desc:'悬于云端的一座圣崖，崖壁上刻着半部帝经。'},
  {id:'beidou_cheng', name:'北斗古城', region:'beidou', x:71, y:26, danger:5, terrain:'city', faction:'wanderer', mapId:1, drop:'jade', enemies:['古城守卫','星域盗修','棺中阴灵'], features:['tavern','market','auction'], desc:'北斗星域的古老城池，传闻九龙拉棺曾在此地停下。'},
  {id:'xinghe_gulu', name:'星河古路', region:'beidou', x:80, y:15, danger:7, terrain:'void', faction:'none', mapId:5, drop:'jade', enemies:['星空巨兽','古路残魂','星舟守卫'], features:['void','ruin'], desc:'横贯星空的古老道路，沿途尽是破碎的星辰与上古遗迹。'},
  {id:'taigu_wangting', name:'太古王庭', region:'beidou', x:88, y:31, danger:9, terrain:'void', faction:'demonRace', mapId:4, drop:'core', enemies:['太古王族','王庭亲卫','古皇残影'], features:['ruin'], desc:'沉眠于星域深处的太古王族陵寝，王血未冷。'},
  {id:'taichu_gukuang', name:'太初古矿', region:'forbidden', x:8, y:47, danger:10, terrain:'miasma', faction:'none', mapId:5, drop:'jade', enemies:['禁区古兽','噬源阴灵','岁月守卫'], features:['miasma','ruin'], desc:'连大帝都不愿轻入的生命禁区，源气与诅咒并存。'},
  {id:'taichu_gumu', name:'太初古木', region:'forbidden', x:16, y:56, danger:8, terrain:'forest', faction:'none', mapId:3, drop:'herb', enemies:['古木灵','守林凶兽','迷雾魅影'], features:['hermit','ruin'], desc:'一株不知生长了多少纪元的古木，年轮间刻满岁月大道。'},
  {id:'xiangu_zhanchang', name:'仙古战场', region:'xianyu', x:66, y:53, danger:8, terrain:'volcano', faction:'none', mapId:5, drop:'core', enemies:['仙古战魂','残破战将','焚天火灵'], features:['ruin'], desc:'仙古大战遗落的战场，残兵断戟间仍有战意冲霄。'},
  {id:'xianting_yiji', name:'仙庭遗迹', region:'xianyu', x:90, y:52, danger:9, terrain:'void', faction:'none', mapId:5, drop:'jade', enemies:['仙庭守卫','堕仙残念','天庭石傀'], features:['void','immortal'], desc:'九天之上的仙庭残迹，通往仙路的尽头。'}
];
function ensureV5WorldData(){
  const d = V3.data; if(!d) return;
  d.REGIONS_V3 = d.REGIONS_V3 || [];
  d.LOCATIONS_V3 = d.LOCATIONS_V3 || [];
  V5_REGIONS.forEach(r=>{ if(!d.REGIONS_V3.some(x=>x.id===r.id)) d.REGIONS_V3.push(r); });
  V5_LOCATIONS.forEach(l=>{ if(!d.LOCATIONS_V3.some(x=>x.id===l.id)) d.LOCATIONS_V3.push(l); });
  // 读档发生在 v5 地点注册之前：mergeV3Fields 会把未知的新地点重置回青石城，这里从原始存档恢复一次
  try {
    if(state && state.created && typeof SAVE_KEY !== 'undefined'){
      const raw = localStorage.getItem(SAVE_KEY);
      if(raw){
        const saved = JSON.parse(raw);
        if(saved && V5_LOCATIONS.some(l=>l.id===saved.currentLoc) && state.currentLoc !== saved.currentLoc && V3.getLoc(saved.currentLoc)){
          state.currentLoc = saved.currentLoc;
          if(saved.lastExploreLocId === saved.currentLoc) state.lastExploreLocId = saved.currentLoc;
          if(saved.selectedLocId === saved.currentLoc) state.selectedLocId = saved.currentLoc;
        }
        if(saved && V5_LOCATIONS.some(l=>l.id===saved.homeLoc) && state.homeLoc !== saved.homeLoc && V3.getLoc(saved.homeLoc)){
          state.homeLoc = saved.homeLoc;
        }
      }
    }
  } catch(_){}
}
ensureV5WorldData();

function stableLocHash(str){
  let h = 2166136261;
  const text = String(str || '');
  for(let i=0;i<text.length;i++){ h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function buildLocationOrigin(loc){
  const h = stableLocHash(loc.id);
  const danger = Math.max(1, Math.min(10, Number(loc.danger) || 1));
  const region = ((V3.data && V3.data.REGIONS_V3) || []).find(r => r.id === loc.region) || {name:'红尘'};
  const qi = 1 + ((h % 9) / 100);
  const hp = 8 + danger * 3 + (h % 9);
  const atk = 1 + Math.floor(danger / 3) + (h % 3);
  const def = 1 + Math.floor((11 - danger) / 4);
  const mp = 4 + Math.floor(danger / 2) + (h % 5);
  const crit = Number((0.01 + ((h % 5) * 0.01)).toFixed(2));
  const stones = 30 + danger * 12 + (h % 31);
  const drop = loc.drop || 'herb';
  const bag = {healPill:1 + Math.floor(danger / 4), qiPill:1};
  if(drop === 'jade') bag.jade = 1 + Math.floor(danger / 5);
  else if(drop === 'blood') bag.blood = 1 + Math.floor(danger / 4);
  else if(drop === 'core') bag.core = 1 + Math.floor(danger / 4);
  else if(drop === 'ore') bag.ore = 2 + Math.floor(danger / 3);
  else bag.herb = 3 + Math.floor(danger / 2);
  const standing = {};
  if(loc.faction && loc.faction !== 'none') standing[loc.faction] = 5 + Math.floor(danger / 2);
  if(loc.region === 'forbidden' || loc.region === 'youming') standing.demonic = 4;
  const featureText = (loc.features || []).map(f => ({
    tavern:'酒肆消息', market:'坊市交易', auction:'拍卖行', sect:'宗门山门',
    ruin:'古遗迹', hermit:'隐居之地', hunt:'猎妖场', dynasty:'王朝势力',
    void:'虚空秘境', immortal:'仙路遗迹', alchemy:'丹道传承', sword:'剑道传承',
    miasma:'瘴气迷雾', rift:'空间裂隙', volcano:'地火熔岩', snow:'雪域冰川',
    forest:'原始森林', desert:'黄沙大漠', swamp:'沼泽毒潭', peak:'绝顶孤峰'
  }[f] || f)).slice(0,3).join('、');
  const cleanFeatures = (loc.features || []).map(f => ({
    tavern:'酒肆', market:'坊市', auction:'拍卖行', sect:'宗门', ruin:'古遗迹',
    hermit:'隐士', hunt:'猎场', dynasty:'王城', void:'秘境', immortal:'仙迹',
    alchemy:'丹道', sword:'剑道', miasma:'迷雾', rift:'裂隙'
  }[f] || null)).filter(Boolean).slice(0,2).join('、');
  return {
    id:'loc_' + loc.id,
    name:loc.name,
    desc:'生于' + region.name + '的' + loc.name + '：' + loc.desc,
    perk:'生于' + region.name + ' · 灵石 +' + stones + ' · 气血 +' + hp + (cleanFeatures ? ' · ' + cleanFeatures : ''),
    hp, atk, def, mp, crit, qi, stones, bag,
    startLoc:loc.id, homeLoc:loc.id, age:16 + (h % 6),
    standing, factionRel:Object.assign({}, standing), startIdentities:[],
    locOrigin:true, region:loc.region, danger,
    eventTitle:loc.name + '的第一缕晨光',
    eventText:'你睁开眼时，' + loc.name + '的风正从窗外吹进来。' + loc.desc + ' 这里离你未来要走的山河很近，也离那些尚未发生的因果很近。' + (featureText ? '附近有' + featureText + '，你想先去哪里看看？' : '今天先往哪条路走，都由你自己定。')
  };
}
function ensureLocationOrigins(){
  const d = V3.data;
  if(!d) return;
  const locations = d.LOCATIONS_V3 || [];
  const origins = d.ORIGINS_V3 || (d.ORIGINS_V3 = []);
  const all = d.ALL_ORIGINS_V3 || (d.ALL_ORIGINS_V3 = origins.slice());
  locations.forEach(loc => {
    const id = 'loc_' + loc.id;
    if(origins.some(o => o.id === id)) return;
    const origin = buildLocationOrigin(loc);
    origins.push(origin);
    all.push(origin);
  });
  if(typeof ORIGINS !== 'undefined' && Array.isArray(ORIGINS)){
    ORIGINS.splice(0, ORIGINS.length, ...all);
  }
}
ensureLocationOrigins();

/* ==================== 三、世界横幅 & 本命天赋条 ==================== */
function worldBanner(){
  if(!state || !state.created) return '';
  const loc = V3.getLoc(state.currentLoc) || {name:'青石城', region:'mortal'};
  const reg = ((V3.data && V3.data.REGIONS_V3) || []).find(r=>r.id===loc.region) || {name:'红尘人间'};
  let realm = '';
  try { realm = realmTitle(state); } catch(_){}
  const eternal = D.isEternalLife(state);
  const rem = eternal ? '∞' : (Math.round(D.effectiveRemainYears(state)*10)/10) + ' 年';
  const fold = (state.mingTu && state.mingTu.book ? state.mingTu.book.length : 0) + 1;
  return '<div class="v5-banner">' +
    '<div class="v5-banner-sky"><i style="top:14%;left:12%"></i><i style="top:28%;left:34%"></i><i style="top:10%;left:56%"></i><i style="top:42%;left:78%"></i><i style="top:66%;left:22%"></i><i style="top:74%;left:64%"></i><i style="top:20%;left:90%"></i></div>' +
    '<div class="v5-banner-body">' +
      '<div class="v5-banner-eyebrow">荒 古 纪 元 · 红 尘 问 道</div>' +
      '<div class="v5-banner-title">' + E(reg.name) + ' · ' + E(loc.name) + '</div>' +
      '<div class="v5-banner-meta"><span>' + E(realm) + '</span><span>余寿 ' + E(rem) + '</span><span>第 ' + fold + ' 折</span></div>' +
    '</div></div>';
}
window.__v5WorldBanner = worldBanner;

function talentStrip(){
  if(!state || !state.created || !T) return '';
  const list = T.ownedList(state);
  if(!list.length) return '';
  const chips = list.map(id=>{
    const t = T.T_MAP[id]; if(!t) return '';
    const tier = T.TIERS[t.tier] || T.TIERS['凡'];
    const m = T.masteryEntry(state, id);
    return '<div class="v5-tchip" style="background:' + tier.bg + ';border-color:' + tier.border + ';color:' + tier.color + '">' +
      '<span class="v5-tchip-g">' + E(t.glyph) + '</span>' +
      '<span><b>' + E(t.name) + '</b><small>' + E(t.tier) + '品 · 熟练 Lv.' + (m.lv||1) + '</small></span></div>';
  }).join('');
  return '<div class="v5-tstrip"><div class="v5-tstrip-head"><span>本命天赋 · 先天命格</span><span class="v5-tstrip-more">' + list.length + ' 枚 · 破境与历练可养熟练</span></div><div class="v5-tstrip-row">' + chips + '</div></div>';
}
window.__v5TalentStrip = talentStrip;

/* ==================== 四、天命重开：统一创角 / 重开人生 ==================== */
const INTRO_META = [
  {id:'v5_intro_dahuang', sub:'大荒八域 · 骨文凶兽', desc:'血月之夜兽潮撞开石村木栅。祭灵潭古碑、祖器铜鼎与受伤幼兽，皆在一念之间。'},
  {id:'v5_intro_guzhou', sub:'帝坟探秘 · 帝经源石', desc:'大雨冲垮古墓外墙，三丈青铜棺静卧地宫，七盏青铜灯与九龙古路等你抉择。'},
  {id:'v5_intro_yuankuang', sub:'源矿深处 · 源石赌切', desc:'矿道塌方把你困在源矿深处，黑暗里一块会呼吸的源石正在发光。'},
  {id:'v5_intro_star', sub:'星空古路 · 帝经宝术', desc:'你在悬浮的星墟孤岛上醒来，无字天碑前有古仙残念正等你开口。'},
  {id:'intro_rain', sub:'经典序章 · 红尘旧事', desc:'还是那场漏雨的大雨，山神庙里的丹炉、骡车与白发老头，等你重新选择。'}
];
const PASS_LABEL = {hp:'气血上限', atk:'攻击', def:'防御', critBonus:'暴击', dodgeBonus:'闪避', breakBonus:'破境', qiBonus:'修炼', insightGain:'悟性', lifeYears:'寿元', huntDmg:'斗妖伤害', dmgTaken:'受伤', lifesteal:'吸血', curseResist:'诅咒抗性', sourceBonus:'切源', tradeBonus:'商道', alchBonus:'炼丹', alchSafe:'防炸炉', alchYield:'成丹', farm:'灵田', injuryRate:'暗伤', djGain:'帝经'};
function passText(pass){
  return Object.keys(pass||{}).map(k=>{
    const val = pass[k], label = PASS_LABEL[k] || k;
    if(k==='lifeYears') return label + (val>=0?' +':' ') + val + ' 年';
    if(k==='huntDmg'||k==='dmgTaken'||k==='injuryRate'||k==='insightGain'||k==='alchYield'||k==='farm'||k==='djGain') return label + ' ×' + val;
    if(k==='qiBonus'||k==='breakBonus'||k==='critBonus'||k==='dodgeBonus'||k==='curseResist'||k==='sourceBonus'||k==='tradeBonus'||k==='alchSafe'||k==='lifesteal') return label + ' +' + Math.round(val*100) + '%';
    return label + ' +' + val;
  }).join(' · ');
}
let v5Draft = null;
let v5OnboardMode = 'new';
function v5EnsureDraft(){
  if(!v5Draft){
    v5Draft = {
      name: (typeof randomName === 'function' ? randomName() : '云归'),
      originId: 'farm', rootId: 'triple', introId: 'v5_intro_dahuang',
      talentOptions: T ? T.rollTalents(3, {guaranteeGood:true}) : [],
      selectedTalent: null, rerollsLeft: 3
    };
    if(v5Draft.talentOptions.length) v5Draft.selectedTalent = v5Draft.talentOptions[0].id;
  }
  if(!v5Draft.talentOptions || !v5Draft.talentOptions.length){
    v5Draft.talentOptions = T ? T.rollTalents(3, {guaranteeGood:true}) : [];
    if(v5Draft.talentOptions.length) v5Draft.selectedTalent = v5Draft.talentOptions[0].id;
  }
  return v5Draft;
}
function syncDraftName(){
  const inp = document.getElementById('playerName');
  if(inp && v5Draft) v5Draft.name = String(inp.value||'').slice(0,10);
}
function hasV5Backup(){
  try { return !!localStorage.getItem('cy_v5_last_backup'); } catch(_){ return false; }
}
function renderOnboardingV5(keepScroll){
  const d = v5EnsureDraft();
  const isFresh = v5OnboardMode === 'fresh' && state && state.created;
  const origins = (V3.data && V3.data.ORIGINS_V3) || (typeof ORIGINS !== 'undefined' ? ORIGINS : []);
  const roots = (typeof ROOTS !== 'undefined' ? ROOTS : []).filter(r=>['heaven','thunder','dual','woodfire','triple','chaos','mortal'].indexOf(r.id) >= 0);
  const introIds = INTRO_META.map(m=>m.id).filter(id=>D.SCENES[id]);
  let oldSheet = null, oldScroll = 0;
  if(keepScroll){ oldSheet = document.querySelector('#modalRoot .modal-sheet'); oldScroll = oldSheet ? oldSheet.scrollTop : 0; }

  const classicOriginHtml = origins.filter(o => String(o.id).indexOf('loc_') !== 0).map(o =>
    '<button type="button" class="v5-ob-card ' + (d.originId===o.id?'selected':'') + '" data-v5="pickOrigin" data-id="' + E(o.id) + '"><strong>' + E(o.name) + '</strong><span>' + E(o.perk || o.desc || '') + '</span></button>'
  ).join('');
  const locOriginHtml = origins.filter(o => String(o.id).indexOf('loc_') === 0).map(o =>
    '<button type="button" class="v5-ob-card ' + (d.originId===o.id?'selected':'') + '" data-v5="pickOrigin" data-id="' + E(o.id) + '"><strong>' + E(o.name) + '</strong><span>' + E(o.perk || o.desc || '') + '</span></button>'
  ).join('');
  const rootHtml = roots.map(r =>
    '<button type="button" class="v5-ob-card ' + (d.rootId===r.id?'selected':'') + '" data-v5="pickRoot" data-id="' + E(r.id) + '"><strong>' + E(r.name) + '</strong><span>' + E(r.grade || '') + ' · ' + E(r.desc || '') + '</span></button>'
  ).join('');
  const introHtml = INTRO_META.filter(m=>introIds.indexOf(m.id)>=0).map(m=>{
    const sc = D.SCENES[m.id] || {};
    return '<button type="button" class="v5-ob-card wide ' + (d.introId===m.id?'selected':'') + '" data-v5="pickIntro" data-id="' + E(m.id) + '"><strong>' + E(sc.title || m.id) + '</strong><span>' + E(m.sub) + ' · ' + E(m.desc) + '</span></button>';
  }).join('');
  const talentHtml = (d.talentOptions||[]).map(t=>{
    const tier = (T && T.TIERS[t.tier]) || {color:'#6d6457', bg:'#f8f5ee', border:'#cfc5b5'};
    return '<button type="button" class="v5-ob-talent ' + (d.selectedTalent===t.id?'selected':'') + '" data-v5="pickTalent" data-id="' + E(t.id) + '" style="' + (d.selectedTalent===t.id?'border-color:' + tier.border + ';background:' + tier.bg + ';':'') + '">' +
      '<div class="v5-ob-talent-top"><span class="v5-ob-talent-glyph" style="background:' + tier.bg + ';border:1px solid ' + tier.border + ';color:' + tier.color + '">' + E(t.glyph) + '</span>' +
      '<span class="v5-ob-talent-name">' + E(t.name) + '</span>' +
      '<span class="v5-ob-talent-tier" style="color:' + tier.color + ';border-color:' + tier.border + ';background:rgba(255,255,255,.5)">' + E(t.tier) + '品 · ' + E(tier.label||'') + '</span></div>' +
      '<div class="v5-ob-talent-desc">' + E(t.desc) + '</div>' +
      '<div class="v5-ob-talent-pass">' + E(passText(t.pass)) + '</div></button>';
  }).join('');

  const freshNote = isFresh
    ? '<div class="v4-callout" style="line-height:1.75;margin-bottom:8px">当前人生「' + E(state.name) + '」（' + E((()=>{try{return realmTitle(state);}catch(_){return '';}})()) + '）将自动备份到浏览器，随后开启一段全新的命途。<b>出身、灵根、序章与先天天赋都可重新选择。</b></div>'
    : '<div class="v4-callout" style="line-height:1.75;margin-bottom:8px">这一世，<b>寿元是有限的</b>。22 门人间百艺不会开局全开——炼丹、灵宠、跑商、帝经、源石、神兵……都要你在<b>剧情岔路</b>中亲自撞见、亲自选择。你选的路，决定你能看到怎样的世界。</div>';

  const backupBtn = isFresh && hasV5Backup()
    ? '<button type="button" class="v5-btn" data-v5="restoreBackup" style="width:100%">↩ 恢复上一世备份</button>'
    : '';
  const cancelBtn = isFresh
    ? '<button type="button" class="v5-btn" data-v5="cancelOnboard" style="width:100%">再想想 · 回到当前人生</button>'
    : '';

  const html =
    '<div class="modal-body" style="padding-top:18px">' +
      '<div class="v5-ob-hero"><div class="v5-ob-seal">命</div><h1 class="v5-ob-title">尘缘问道</h1><div class="v5-ob-sub">5.2 红尘命途 · 寿元有尽，命途自择</div></div>' +
      freshNote +
      '<label class="field-label" for="playerName">你的道号</label>' +
      '<div class="name-row"><input class="text-input" id="playerName" maxlength="10" value="' + E(d.name||'云归') + '" placeholder="输入 1–10 个字" autocomplete="off"><button class="btn sm soft" id="randNameV5" type="button" data-v5="randName">换名</button></div>' +
      '<div class="v5-ob-sec"><span>出身来历</span><button type="button" class="v5-random-loc-btn" data-v5="randomOrigin">🎲 随机出生地</button></div>' +
      '<div class="v5-ob-grid">' + classicOriginHtml + '</div>' +
      '<div class="v5-loc-box"><div class="v5-loc-box-head"><b>天下地名册 · 37 处山河任择一地降生</b><small>滚动挑选，或点上方「随机出生地」</small></div><div class="v5-loc-scroll"><div class="v5-ob-grid">' + locOriginHtml + '</div></div></div>' +
      '<div class="v5-ob-sec"><span>天赐灵根</span><small>决定修炼速度与根基</small></div>' +
      '<div class="v5-ob-grid">' + rootHtml + '</div>' +
      '<div class="v5-ob-sec"><span>命途起点 · 序章</span><small>不同序章，不同第一扇门</small></div>' +
      '<div class="v5-ob-grid">' + introHtml + '</div>' +
      '<div class="v5-ob-sec"><span>先天命格 · 三选一</span><small>仙 · 帝 · 圣 · 王 · 灵 · 凡</small></div>' +
      '<div>' + (talentHtml || '<div class="v4-callout">天赋星盘暂未显化，请稍后再试。</div>') + '</div>' +
      '<div class="v5-ob-actions" style="margin-top:2px">' +
        '<button type="button" class="v5-btn" data-v5="rerollTalent" ' + (d.rerollsLeft<=0?'disabled':'') + '>' + (d.rerollsLeft>0 ? '重刷天赋 · 余 ' + d.rerollsLeft + ' 次' : '天赋已定 · 不可再刷') + '</button>' +
        '<button type="button" class="v5-btn ink" data-v5="randomAll">天命随机 · 随缘开局</button>' +
      '</div>' +
    '</div>' +
    '<div class="modal-foot"><div class="v5-ob-foot">' +
      '<button type="button" class="btn primary block" id="startGame" style="min-height:50px;font-size:16px;letter-spacing:2px">踏入命途 · 开启这一世</button>' +
      backupBtn + cancelBtn +
    '</div></div>';

  openModal(html, true);
  const sheet = document.querySelector('#modalRoot .modal-sheet');
  if(sheet){
    sheet.classList.add('onboarding');
    if(keepScroll && oldScroll) sheet.scrollTop = oldScroll;
  }
}
window.renderOnboardingV4 = function(){ v5OnboardMode = (state && state.created) ? 'fresh' : 'new'; renderOnboardingV5(); };
window.renderOnboarding = function(){ return window.renderOnboardingV4(); };
try { renderOnboarding = window.renderOnboarding; } catch(_){}

function startV5NewLife(opts){
  opts = opts || {};
  const name = String(opts.name || '云归').trim().slice(0,10) || '云归';
  const originId = ((V3.data && V3.data.ORIGINS_V3) || []).some(o=>o.id===opts.originId) ? opts.originId : 'farm';
  const rootId = (typeof ROOTS !== 'undefined' && ROOTS.some(r=>r.id===opts.rootId)) ? opts.rootId : 'triple';
  const introId = D.SCENES[opts.introId] ? opts.introId : 'v5_intro_dahuang';
  const talentId = (opts.talentId && T && T.T_MAP[opts.talentId]) ? opts.talentId : null;
  if(opts.backup && state && state.created){
    try { if(window.V321 && window.V321.writeCurrentBackup) window.V321.writeCurrentBackup(); } catch(_){}
    try { localStorage.setItem('cy_v5_last_backup', JSON.stringify(state)); } catch(_){}
    try { localStorage.setItem('cy_v5_backup_at', String(Date.now())); } catch(_){}
  }
  try { if(typeof autoTimer !== 'undefined' && autoTimer){ clearInterval(autoTimer); autoTimer = null; } } catch(_){}
  try { if(typeof battleTimer !== 'undefined' && battleTimer){ clearInterval(battleTimer); battleTimer = null; } } catch(_){}
  try { battle = null; } catch(_){}
  try { if(typeof tribTimer !== 'undefined' && tribTimer){ clearTimeout(tribTimer); tribTimer = null; } } catch(_){}
  window.__v4Alch = null; window.__v4Fight = null; window.__v4DeathModalOpen = false;
  S.startFreshCharacter({name:name, originId:originId, rootId:rootId});
  S.resetForNewLifeFlags();
  state.mortalV4 = true; state.immortalLife = false; state.mortalDead = false; state._deathRecorded = false; state.v4DoomGraceMonths = 0;
  state.currentTabLock = true;
  const m = D.ensureMingTu(state);
  m.introId = introId; m.active = introId; m.seen = {}; m.lastResult = null; m.queue = []; m.fracMonths = 0;
  m._justNavigatedTo = null; m._forcePickV5 = false;
  if(state.v34) state.v34.introId = introId;
  state.talentsV5 = []; state.talentMastery = {}; state.talentBook = [];
  if(talentId && T) T.grantTalent(state, talentId, '先天命格');
  currentTab = 'mingtu';
  try { if(typeof ui !== 'undefined'){ ui.cultView = 'main'; ui.travelView = 'map'; } } catch(_){}
  try { closeModal(); } catch(_){}
  const mr = document.getElementById('modalRoot'); if(mr) mr.innerHTML = '';
  try { saveAndHeader(); } catch(_){}
  window.__v4RestoreRender();
  try { renderGame(); } catch(_){}
  try { sound('break'); } catch(_){}
  const tname = (talentId && T && T.T_MAP[talentId]) ? T.T_MAP[talentId].name : '凡骨微光';
  try { toast('命途已启 · 先天命格「' + tname + '」'); } catch(_){}
}
function startFromOnboard(){
  const d = v5EnsureDraft();
  syncDraftName();
  const isFresh = v5OnboardMode === 'fresh' && state && state.created;
  startV5NewLife({name:d.name, originId:d.originId, rootId:d.rootId, introId:d.introId, talentId:d.selectedTalent, backup:isFresh});
  v5Draft = null; v5OnboardMode = 'new';
}
window.startNewGame = function(){ startFromOnboard(); };
try { startNewGame = window.startNewGame; } catch(_){}

window.__v5OpenNewLife = function(){
  v5OnboardMode = 'fresh';
  v5Draft = null;
  renderOnboardingV5();
};
function restoreV5Backup(){
  try {
    const raw = localStorage.getItem('cy_v5_last_backup');
    if(!raw){ toast('没有可恢复的备份'); return; }
    const obj = JSON.parse(raw);
    if(!obj || !obj.created){ toast('备份内容无效'); return; }
    state = obj;
    state.mortalV4 = true;
    state.immortalLife = state.immortalLife === true;
    state.mortalDead = !!state.mortalDead;
    S.ensureV34(state);
    saveState();
    v5Draft = null; v5OnboardMode = 'new';
    try { closeModal(); } catch(_){}
    window.__v4RestoreRender(); renderGame();
    toast('已恢复上一世备份');
  } catch(e){ toast('备份已损坏，无法恢复'); }
}

/* ==================== 五、六个新玩法面板 ==================== */
let v5Feedback = null;
function feedbackBox(fid){
  if(!v5Feedback || v5Feedback.fid !== fid) return '';
  const gains = (v5Feedback.gains||[]).filter(Boolean);
  return '<div class="v5-result"><div class="v5-result-title">' + E(v5Feedback.title) + '</div><div class="v5-result-text">' + prose(v5Feedback.text) + '</div>' +
    (gains.length ? '<div class="v5-result-gains">' + gains.map(g=>'<span>' + E(g) + '</span>').join('') + '</div>' : '') + '</div>';
}
function finishAction(fid, res){
  if(state && state.mortalDead){
    v5Feedback = null;
    try { closeModal(); } catch(_){}
    window.__v4RestoreRender(); try { renderGame(); } catch(_){}
    return;
  }
  if(res && res.ok !== false && res.text) v5Feedback = {fid:fid, title:res.title || '机缘落定', text:res.text, gains:res.gains || []};
  if(res && res.ok === false && res.text){ try { toast(res.text); } catch(_){} }
  try { saveState(); } catch(_){}
  if(V3.v4ui && V3.v4ui.openFeature) V3.v4ui.openFeature(fid, true);
}

/* ---------- 5.1 骨文宝术 ---------- */
function panelBaoshu(){
  const v = vv();
  v.arts = Array.isArray(v.arts) ? v.arts : [];
  v.essence = v.essence || 0;
  const book = S.ART_BOOK_V5 || [];
  const arts = v.arts.slice().sort((a,b)=>((b.star||1)*10+(b.lv||1))-((a.star||1)*10+(a.lv||1)));
  const known = {}; arts.forEach(a=>known[a.id] = true);
  const missing = book.filter(b=>!known[b.id]);
  const listHtml = arts.length ? arts.map(a=>{
    const lv = a.lv || 1;
    const upCost = 60 * lv, essCost = Math.max(1, Math.floor(lv * 1.2));
    const def = book.find(b=>b.id===a.id) || {};
    const canUp = lv < 9;
    return '<div class="v5-art-item"><div class="v5-art-glyph">' + E((a.short || a.name || '术').slice(0,1)) + '</div>' +
      '<div style="flex:1;min-width:0"><div class="v5-art-name">' + E(a.name) + ' <span class="v5-pill gold">' + '★'.repeat(Math.min(5, a.star||3)) + '</span> <span class="v5-pill">Lv.' + lv + '</span></div>' +
      '<div class="v5-art-meta">威力 ' + (a.power||18) + ' · 破甲 ' + Math.round((a.pierce||0.3)*100) + '%' + (a.lifesteal ? ' · 吸血 ' + Math.round(a.lifesteal*100) + '%' : '') + '<br>' + E(def.bonus || '') + (a.via ? ' · 缘起：' + E(a.via) : '') + '</div>' +
      (canUp ? '<div class="v5-btn-row"><button class="v5-btn sm primary" data-v5act="artUp" data-id="' + E(a.id) + '">精进 · ' + essCost + ' 精元 + ' + upCost + ' 灵石 · 1 月</button></div>' : '<div class="v5-muted" style="margin-top:4px">已臻化境</div>') +
      '</div></div>';
  }).join('') : '<div class="v5-muted">尚未参悟任何骨文宝术。可花灵石在静室临摹基础骨文，或去大荒凶兽剧情中夺取原始符文。</div>';
  return '<div class="v5-panel">' +
    '<div class="v5-card"><div class="v5-card-head"><div class="v5-card-title">骨文宝术 · 原始真解</div><span class="v5-pill gold">宝术精元 ' + v.essence + '</span></div>' +
    '<div class="v5-muted">凶兽骨上天然生有神秘纹络，参悟后可于斗妖时催动「骨文宝术」造成大额破甲伤害。已悟 ' + arts.length + '/' + book.length + ' 种' + (missing.length ? '，尚缺：' + missing.map(b=>E(b.name)).join('、') : '，八术俱全') + '。</div>' +
    '<div class="v5-btn-row">' +
      '<button class="v5-btn primary" data-v5act="artStudy" data-mode="daily" ' + (state.stones<100?'disabled':'') + '>参悟基础骨文 · 100 灵石 · 1 月</button>' +
      '<button class="v5-btn gold" data-v5act="artStudy" data-mode="deep" ' + (state.stones<260?'disabled':'') + '>闭目观碑 · 260 灵石 · 3 月</button>' +
    '</div></div>' +
    '<div class="v5-card">' + listHtml + '</div>' +
    '<div class="v5-card"><div class="v5-card-title" style="margin-bottom:5px">如何精进</div><div class="v5-muted">· 斗妖时使用骨文宝术，有概率额外窥见原始骨文（宝术精元 +1）。<br>· 禁区探秘与天骄战榜也会产出宝术精元。<br>· 精进消耗宝术精元与灵石，永久提升宝术威力与攻击。</div></div>' +
    '</div>';
}
function actArtStudy(deep){
  if(!alive()) return;
  const v = vv();
  const cost = deep ? 260 : 100, months = deep ? 3 : 1;
  if(state.stones < cost){ toast('灵石不足'); return; }
  state.stones -= cost;
  if(!S.spendMonths(months, deep ? '闭目观碑参悟骨文' : '静室参悟骨文')){ finishAction('baoshu', {ok:false}); return; }
  v.arts = Array.isArray(v.arts) ? v.arts : [];
  v.essence = v.essence || 0;
  const book = S.ART_BOOK_V5 || [];
  const gains = [];
  const times = deep ? 2 : 1;
  for(let i=0;i<times;i++){
    const unowned = book.filter(b=>!v.arts.some(a=>a.id===b.id));
    let pick;
    if(unowned.length && Math.random() < (deep ? 0.72 : 0.55)) pick = unowned[Math.floor(Math.random()*unowned.length)];
    else pick = book[Math.floor(Math.random()*book.length)];
    const r = S.learnArt(pick.id, deep ? '闭目观碑' : '静室参悟');
    v.essence = (v.essence||0) + 1;
    if(r && r.newArt) gains.push('悟得「' + pick.name + '」');
    else if(r && r.levelUp) gains.push('「' + pick.name + '」精进至 Lv.' + r.lv);
    else gains.push('「' + pick.name + '」符文加深');
  }
  gains.push('宝术精元 +' + times);
  finishAction('baoshu', {ok:true, title: deep ? '闭目观碑 · 古意入怀' : '静室参悟 · 骨文生辉',
    text: deep ? '你闭关三月，将识海沉入那片无边无际的骨文碑林。古碑上的纹络如星辰流转，一道又一道太古凶兽的虚影在意识深处仰天长啸。\n\n出关时，你指尖仍残留着淡淡的金色余晖，掌心骨文比先前明亮了数倍。' : '你在静室中焚起一炉安神香，以朱砂临摹兽骨拓片上的每一道纹络。\n\n一月过去，那些原本晦涩如天书的骨文渐渐在脑海里活了过来，化作一道道可随心意催动的原始符文。',
    gains:gains});
}
function actArtUp(artId){
  if(!alive()) return;
  const r = S.upgradeArt(artId);
  if(r && r.ok) finishAction('baoshu', {ok:true, title:r.title || '骨文宝术进阶', text:r.text || '', gains:['永久攻击 +8']});
}

/* ---------- 5.2 禁区探秘 ---------- */
function panelForbidden(){
  const v = vv();
  v.forbiddenLv = v.forbiddenLv || 1;
  v.forbiddenExp = v.forbiddenExp || 0;
  const curseM = Math.round(state.curseLifeMonths || 0);
  const stall = Math.round(((v.curse && v.curse.stall) || 0) * 100);
  const need = v.forbiddenLv * 100;
  const resist = T ? Math.round(T.curseResist(state) * 100) : 0;
  return '<div class="v5-panel">' +
    '<div class="v5-card"><div class="v5-card-head"><div class="v5-card-title">禁区探秘 · 生死之间</div><span class="v5-pill ' + (curseM>0?'red':'green') + '">' + (curseM>0 ? '岁月诅咒 ' + curseM + ' 月' : '身无诅咒') + '</span></div>' +
    '<div class="v5-muted">禁区等级 <b>Lv.' + v.forbiddenLv + '</b> · 经验 ' + v.forbiddenExp + '/' + need + ' · 诅咒抗性 ' + resist + '%' + (stall ? ' · 当前修炼减速 ' + stall + '%' : '') + '</div>' +
    '<div class="v5-bar"><i style="width:' + Math.min(100, v.forbiddenExp/need*100) + '%"></i></div>' +
    '<div class="v5-btn-row">' +
      '<button class="v5-btn primary" data-v5act="forbExplore" data-tier="outer">探索禁区外围 · 1 月</button>' +
      '<button class="v5-btn gold" data-v5act="forbExplore" data-tier="inner">深入禁区 · 3 月 · 凶险</button>' +
      '<button class="v5-btn" data-v5act="forbPurify" ' + (state.stones<120 || curseM<=0 ? 'disabled' : '') + '>净化诅咒 · 120 灵石 · 1 月</button>' +
    '</div></div>' +
    '<div class="v5-card"><div class="v5-card-title" style="margin-bottom:5px">禁区法则</div><div class="v5-muted">· <b>外围</b>：稳定获得灵石、灵材与宝术精元，小概率染上岁月诅咒（折损寿元、拖慢修炼）。<br>· <b>深入</b>：收益数倍，但可能遭遇禁区阴灵（进入斗妖），并大概率被灰雾侵蚀寿元。<br>· 诅咒可在此面板以 120 灵石 + 1 月净化；抗性来自天赋与修为。<br>· 禁区等级越高，每次探索获得的经验与收益越多。</div></div>' +
    '</div>';
}
function actForbExplore(tier){
  if(!alive()) return;
  const v = vv(); v.forbiddenLv = v.forbiddenLv || 1; v.forbiddenExp = v.forbiddenExp || 0;
  const deep = tier === 'inner';
  const months = deep ? 3 : 1;
  if(!S.spendMonths(months, deep ? '深入生命禁区' : '探索禁区外围')){ finishAction('forbidden', {ok:false}); return; }
  if(deep && Math.random() < 0.32){
    const f = S.startHuntFight(null, {enemyName:'禁区阴灵', powerMul:1.3, drainLife:2, rewardMul:1.7, essencePool:3, curseChance:0.25, banner:'灰雾翻涌，一道浑身缠满锁链的禁区阴灵从枯骨堆里缓缓站起……'});
    if(f && f.ok) return;
  }
  const gains = [];
  const resist = T ? T.curseResist(state) : 0;
  const stones = deep ? rnd(130, 290) : rnd(35, 90);
  state.stones += stones; gains.push('灵石 +' + stones);
  const ess = deep ? rnd(2,4) : 1;
  v.essence = (v.essence||0) + ess; gains.push('宝术精元 +' + ess);
  const exp = deep ? rnd(28, 44) : rnd(11, 19);
  v.forbiddenExp += exp;
  try { bagAdd('jade', deep ? 2 : 1); } catch(_){}
  gains.push('紫晶髓 ×' + (deep ? 2 : 1));
  if(deep && Math.random() < 0.28){
    const y = rnd(2,5);
    state.lifespanBonusYears = (state.lifespanBonusYears||0) + y;
    gains.push('不死神药残根 · 寿元上限 +' + y + ' 年');
  }
  let curseText = '';
  if(Math.random() < (deep ? 0.42 : 0.16) * (1 - resist)){
    const cm = deep ? rnd(12, 24) : rnd(6, 12);
    if(ST && ST.applyCurse) ST.applyCurse(cm, deep ? '禁区深处灰雾' : '禁区外围阴风');
    else state.curseLifeMonths = (state.curseLifeMonths||0) + cm;
    curseText = '\n\n【岁月诅咒】离开禁区时，你才发现皮肤下多了几道灰黑色的细线——灰雾正在无声吞噬你的寿元（寿元上限 -' + cm + ' 个月，修炼速度受损）。回到城镇后可在「禁区探秘」中净化。';
    gains.push('岁月诅咒 · 折寿 ' + cm + ' 月');
  }
  let lvText = '';
  while(v.forbiddenExp >= v.forbiddenLv * 100 && v.forbiddenLv < 9){
    v.forbiddenExp -= v.forbiddenLv * 100;
    v.forbiddenLv += 1;
    v.insight = Math.min(60, (v.insight||0) + 1);
    lvText += '\n\n你在生死边缘反复淬炼，对禁区法则的领悟更进一步——禁区等级提升至 Lv.' + v.forbiddenLv + '，悟性 +1！';
    gains.push('禁区等级 Lv.' + v.forbiddenLv);
  }
  finishAction('forbidden', {ok:true, title: deep ? '深入禁区 · 九死一生' : '禁区外围 · 采得灵材',
    text: (deep ? '你屏息踏入灰雾最浓的禁区深处。脚下的枯骨一踩就碎，远处的雾中似乎有某种庞大而古老的存在缓缓翻了个身。\n\n你在断崖下找到一株流转着微弱金光的灵药残根，又在古兽骸骨旁捡到几枚晶亮的紫晶髓。' : '你在禁区外围的灰雾边缘小心穿行，避开那些会吞人寿元的雾团，在乱石与枯骨之间采得几株灵药与晶石。\n\n这里步步杀机，却也是离「长生」最近的地方。') + curseText + lvText,
    gains:gains});
}
function actForbPurify(){
  if(!alive()) return;
  const v = vv();
  if(!(state.curseLifeMonths > 0)){ toast('你身上并没有岁月诅咒'); return; }
  if(state.stones < 120){ toast('净化诅咒需 120 灵石'); return; }
  state.stones -= 120;
  if(!S.spendMonths(1, '净化岁月诅咒')){ finishAction('forbidden', {ok:false}); return; }
  state.curseLifeMonths = 0; v.curse = {months:0, stall:0};
  state.flags = state.flags || {}; state.flags.lifeCurse = false;
  finishAction('forbidden', {ok:true, title:'净化诅咒 · 浊气尽散',
    text:'你花重金请来一位精通岁月之道的老人，在院中布下十二盏青灯。灯火燃起的刹那，你皮肤下那些灰黑色的细线像活物一样扭动起来，被一点一点逼出体外，在灯焰中烧成飞灰。\n\n最后一丝诅咒散尽，你长长吐出一口浊气，只觉浑身轻快，连呼吸都变得顺畅起来。',
    gains:['岁月诅咒已净化','灵石 -120']});
}

/* ---------- 5.3 帝经参悟 ---------- */
function panelDj(){
  const v = vv();
  v.djLv = v.djLv || 1; v.djExp = v.djExp || 0;
  const need = v.djLv * 100;
  const insight = v.insight || 0;
  return '<div class="v5-panel">' +
    '<div class="v5-card"><div class="v5-card-head"><div class="v5-card-title">帝经参悟 · 万法归一</div><span class="v5-pill gold">帝经 Lv.' + v.djLv + '</span></div>' +
    '<div class="v5-muted">参悟进度 ' + v.djExp + '/' + need + ' · 悟性 ' + insight + ' · 每级帝经令修炼速度 +3%（最高 +30%）、破境成功率 +1.2%。</div>' +
    '<div class="v5-bar"><i style="width:' + Math.min(100, v.djExp/need*100) + '%"></i></div>' +
    '<div class="v5-btn-row">' +
      '<button class="v5-btn primary" data-v5act="djStudy" data-mode="daily" ' + (state.stones<60?'disabled':'') + '>参悟帝经 · 60 灵石 · 1 月</button>' +
      '<button class="v5-btn gold" data-v5act="djStudy" data-mode="seclude" ' + (state.stones<150?'disabled':'') + '>闭关参悟 · 150 灵石 · 3 月</button>' +
    '</div></div>' +
    '<div class="v5-card"><div class="v5-card-title" style="margin-bottom:5px">帝经残页</div><div class="v5-muted">「一页残经可压塌山河。」你手中的帝经虽只有寥寥数页，却字字珠玑。每参悟一次都会累积感悟，感悟圆满则帝经等级提升，同时反哺悟性与修为。<br><br>拥有「天生至尊骨」等天赋者，参悟帝经如鱼得水。</div></div>' +
    '</div>';
}
function actDjStudy(mode){
  if(!alive()) return;
  const daily = mode !== 'seclude';
  const cost = daily ? 60 : 150, months = daily ? 1 : 3;
  if(state.stones < cost){ toast('灵石不足'); return; }
  state.stones -= cost;
  if(!S.spendMonths(months, '参悟帝经')){ finishAction('dj', {ok:false}); return; }
  const v = vv(); v.djLv = v.djLv || 1; v.djExp = v.djExp || 0;
  const g = T ? Math.max(1, T.mult(state, 'djGain')) : 1;
  const gain = Math.round((daily ? rnd(12,20) : rnd(34,52)) * g);
  v.djExp += gain;
  const gains = ['帝经感悟 +' + gain];
  let upText = '';
  while(v.djExp >= v.djLv * 100 && v.djLv < 9){
    v.djExp -= v.djLv * 100; v.djLv++;
    v.insight = Math.min(60, (v.insight||0) + 2);
    gains.push('帝经 Lv.' + v.djLv, '悟性 +2');
    upText += '\n\n帝经上的古字在你识海中轰然炸开，化作一片金色道则。你的帝经造诣突破至 Lv.' + v.djLv + '，悟性 +2！';
  }
  try { if(typeof addQi === 'function'){ addQi(Math.round(qiMax()*0.08)); gains.push('修为略增'); } } catch(_){}
  finishAction('dj', {ok:true, title: daily ? '帝经参悟 · 道韵自生' : '闭关参悟 · 古经共鸣',
    text: (daily ? '你展开那几页薄如蝉翼的帝经残页，就着油灯逐字逐句地咀嚼。那些古字仿佛有自己的生命，每一笔转折都暗合天地至理，看得久了，连呼吸都不自觉地跟着经文起伏。\n\n一月之后合上经卷，你只觉得灵台清明，许多往日想不通的修行关窍忽然豁然开朗。' : '你闭门三月，不闻窗外风雨。帝经残页摊在膝上，金色的古字一个接一个从纸面浮起，环绕着你缓缓旋转。\n\n某一刻，你听见识海深处传来一声洪钟大吕般的道音，仿佛有一尊大帝隔着万古岁月，轻轻为你指点了一句。') + upText,
    gains:gains});
}

/* ---------- 5.4 源石赌切 ---------- */
function panelSource(){
  const v = vv();
  v.sourceStudy = v.sourceStudy || 0; v.sourceWins = v.sourceWins || 0; v.sourceLosses = v.sourceLosses || 0;
  const bonusVal = T ? T.val(state, 'sourceBonus') : 0;
  const bonus = Math.round(bonusVal * 100);
  const eye = !!(T && T.hasTag(state, 'eye'));
  const winChance = Math.min(0.85, 0.36 + bonusVal * 0.5);
  return '<div class="v5-panel">' +
    '<div class="v5-card"><div class="v5-card-head"><div class="v5-card-title">源石赌切 · 一刀穷一刀富</div><span class="v5-pill ' + (eye?'gold':'') + '">' + (eye ? '瞳术鉴源 +' + bonus + '%' : '源术造诣 ' + v.sourceStudy) + '</span></div>' +
    '<div class="v5-muted">源石造诣 <b>' + v.sourceStudy + '</b> · 切涨 ' + v.sourceWins + ' 次 / 切垮 ' + v.sourceLosses + ' 次 · 当前切涨概率约 ' + Math.round(winChance*100) + '%' + (eye ? '（瞳术加成已计入）' : '') + '。每次切石耗时 1 月。</div>' +
    '<div class="v5-btn-row">' +
      '<button class="v5-btn" data-v5act="srcCut" data-cost="50" ' + (state.stones<50?'disabled':'') + '>切 50 灵石源石</button>' +
      '<button class="v5-btn primary" data-v5act="srcCut" data-cost="120" ' + (state.stones<120?'disabled':'') + '>切 120 灵石源石</button>' +
      '<button class="v5-btn gold" data-v5act="srcCut" data-cost="300" ' + (state.stones<300?'disabled':'') + '>切 300 灵石源石</button>' +
    '</div>' +
    '<div class="v5-btn-row"><button class="v5-btn" data-v5act="srcStudy" ' + (state.stones<80?'disabled':'') + '>研读《源天书》· 80 灵石 · 1 月 · 源术 +3</button></div>' +
    '</div>' +
    '<div class="v5-card"><div class="v5-card-title" style="margin-bottom:5px">解石心得</div><div class="v5-muted">石皮之下可能是价值连城的神源，也可能是一文不值的废石。拥有「重瞳」「源天神眼」等瞳术的天赋，切涨概率与收益都会大幅提升；研读源天书可稳定提高源术造诣，也会让跑商议价更占便宜。</div></div>' +
    '</div>';
}
function actSrcCut(cost){
  if(!alive()) return;
  const v = vv();
  if(state.stones < cost){ toast('灵石不足'); return; }
  state.stones -= cost;
  if(!S.spendMonths(1, '源石赌切')){ finishAction('sourceGamble', {ok:false}); return; }
  const bonusVal = T ? T.val(state, 'sourceBonus') : 0;
  const winChance = Math.min(0.85, 0.36 + bonusVal * 0.5);
  const roll = Math.random();
  let payout = 0, kind = 'empty';
  if(roll < winChance * 0.22){ kind = 'myth'; payout = Math.round(cost * (3.2 + Math.random()*2.6)); v.sourceWins = (v.sourceWins||0)+1; v.essence = (v.essence||0)+1; }
  else if(roll < winChance){ kind = 'win'; payout = Math.round(cost * (1.25 + Math.random()*0.95)); v.sourceWins = (v.sourceWins||0)+1; }
  else { kind = 'empty'; payout = Math.round(cost * (0.06 + Math.random()*0.18)); v.sourceLosses = (v.sourceLosses||0)+1; }
  state.stones += payout;
  const studyGain = kind === 'myth' ? 2 : 1;
  v.sourceStudy = (v.sourceStudy||0) + studyGain;
  const texts = {
    myth: '一刀落下，石皮如花瓣般层层剥开，一抹刺目的金霞从石心迸射而出，照得整个解石坊一片通明！围观的人群齐声惊呼——「神源！是神源！」\n\n石心之中，一团拳头大小、流转着金色霞光的源液静静悬浮，其中竟还封着一缕精纯的天地本源。',
    win: '你屏息凝神，照着石皮上那几道若有若无的纹路落刀。石屑簌簌落下，一抹温润的玉色渐渐显露出来——虽然算不上绝世神源，却也是成色极佳的灵源。\n\n坊主凑过来看了看，连连点头：「小兄弟好眼力！」',
    empty: '你围着这块源石转了三圈，越看越觉得石皮下的纹路像是藏着什么。可一刀切开，里面却是灰扑扑的废石，只值几个碎钱。\n\n周围传来几声叹息。赌石一道，十赌九空，你摇摇头，把这当作交学费。'
  };
  const net = payout - cost;
  finishAction('sourceGamble', {ok:true, title: kind==='myth' ? '一刀惊世 · 神源现世' : kind==='win' ? '切涨 · 灵源入手' : '切垮 · 一刀空欢喜',
    text: texts[kind] + '\n\n你花 ' + cost + ' 灵石买下的源石，最终回收了 ' + payout + ' 灵石。',
    gains:['灵石 ' + (net>=0?'+':'') + net + '（回收 ' + payout + '）', '源术造诣 +' + studyGain, kind==='myth' ? '宝术精元 +1' : '']});
}
function actSrcStudy(){
  if(!alive()) return;
  const v = vv();
  if(state.stones < 80){ toast('灵石不足'); return; }
  state.stones -= 80;
  if(!S.spendMonths(1, '研读源天书')){ finishAction('sourceGamble', {ok:false}); return; }
  v.sourceStudy = (v.sourceStudy||0) + 3;
  finishAction('sourceGamble', {ok:true, title:'研读《源天书》· 眼力渐长',
    text:'你从神城旧书摊上淘来一册残缺的《源天书》，纸页泛黄，边角都被虫蛀了。书中讲的是如何从石皮纹路、山势走向、天地源气的变化中，推断石中是否孕育神源。\n\n一月苦读，你再看那些灰扑扑的源石，竟隐约能分辨出几分门道来。',
    gains:['源术造诣 +3', '灵石 -80']});
}

/* ---------- 5.5 极道神兵 ---------- */
const V5_WEAPONS = [
  {id:'taihuang', name:'太皇剑', glyph:'剑', desc:'太皇经所载极道帝兵，一剑斩落星辰。', atk:34},
  {id:'hundun', name:'混沌钟', glyph:'钟', desc:'钟声一响，万法成空。攻守兼备的极道古兵。', atk:22, hp:150},
  {id:'zhenlong', name:'真龙战戟', glyph:'戟', desc:'以真龙骨血浇铸，越战越勇，煞气护体。', atk:28, lifeYears:12}
];
function panelDivine(){
  const v = vv();
  v.weaponLv = v.weaponLv || 0; v.weaponExp = v.weaponExp || 0; v.weaponAtk = v.weaponAtk || 0;
  const w = v.weaponId ? V5_WEAPONS.find(x=>x.id===v.weaponId) : null;
  if(!w){
    return '<div class="v5-panel">' +
      '<div class="v5-card"><div class="v5-card-head"><div class="v5-card-title">极道神兵 · 铸兵神火</div><span class="v5-pill">尚未铸兵</span></div>' +
      '<div class="v5-muted">以星辰神铁为骨、大帝鲜血淬火，铸一件伴随一生的本命极道器。选择你的神兵形制（200 灵石 · 2 月）：</div>' +
      '<div class="v5-btn-row">' + V5_WEAPONS.map(x=>'<button class="v5-btn ' + (state.stones<200?'':'primary') + '" data-v5act="dwForge" data-id="' + x.id + '" ' + (state.stones<200?'disabled':'') + '>' + x.glyph + ' · ' + x.name + '（攻 +' + x.atk + (x.hp?' · 气血 +'+x.hp:'') + (x.lifeYears?' · 寿元 +'+x.lifeYears+' 年':'') + '）</button>').join('') + '</div>' +
      '<div class="v5-muted" style="margin-top:8px">' + V5_WEAPONS.map(x=>'<b>' + x.name + '</b>：' + x.desc).join('<br>') + '</div></div>' +
      '</div>';
  }
  const need = v.weaponLv * 60;
  return '<div class="v5-panel">' +
    '<div class="v5-card"><div class="v5-card-head"><div class="v5-card-title">' + E(w.name) + ' · 本命极道器</div><span class="v5-pill gold">Lv.' + v.weaponLv + '</span></div>' +
    '<div class="v5-muted">' + E(w.desc) + '<br>温养进度 ' + v.weaponExp + '/' + need + ' · 累计永久攻击 +' + (v.weaponAtk||0) + '</div>' +
    '<div class="v5-bar"><i style="width:' + Math.min(100, v.weaponExp/need*100) + '%"></i></div>' +
    '<div class="v5-btn-row">' +
      '<button class="v5-btn primary" data-v5act="dwTemper" ' + (state.stones<80 || v.weaponLv>=9?'disabled':'') + '>' + (v.weaponLv>=9?'神兵已臻极道':'温养神兵 · 80 灵石 · 1 月') + '</button>' +
      '<button class="v5-btn gold" data-v5act="dwInfuse" ' + ((v.essence||0)<2 || v.weaponLv>=9?'disabled':'') + '>注入宝术精元 ×2 · 1 月 · 大幅温养</button>' +
    '</div></div>' +
    '<div class="v5-card"><div class="v5-card-title" style="margin-bottom:5px">极道之路</div><div class="v5-muted">· 温养神兵消耗灵石与光阴，进度圆满即升一阶，永久攻击随之增长。<br>· 注入宝术精元可令神兵进境一日千里。<br>· 神兵等级上限 Lv.9，与你的道途一同成长。</div></div>' +
    '</div>';
}
function actDwForge(id){
  if(!alive()) return;
  const v = vv();
  if(v.weaponId){ toast('本命神兵已铸，无需再铸'); return; }
  const w = V5_WEAPONS.find(x=>x.id===id); if(!w) return;
  if(state.stones < 200){ toast('铸兵需 200 灵石'); return; }
  state.stones -= 200;
  if(!S.spendMonths(2, '点燃铸兵神火')){ finishAction('divineWeapon', {ok:false}); return; }
  v.weaponId = w.id; v.weaponLv = 1; v.weaponExp = 0; v.weaponAtk = w.atk;
  state.permaAtk = (state.permaAtk||0) + w.atk;
  const gains = ['本命神兵「' + w.name + '」铸成', '永久攻击 +' + w.atk];
  if(w.hp){ state.permaHp = (state.permaHp||0) + w.hp; gains.push('气血上限 +' + w.hp); }
  if(w.lifeYears){ state.lifespanBonusYears = (state.lifespanBonusYears||0) + w.lifeYears; gains.push('寿元上限 +' + w.lifeYears + ' 年'); }
  finishAction('divineWeapon', {ok:true, title:'铸兵神火 · 极道初成',
    text:'你花重金购来一块星辰神铁，又在铸兵谷借来一缕不灭神火。神铁在火中烧了整整两个月，由黑转红、由红转金，最后化作一汪流转着星光的铁水。\n\n你咬破指尖，将一滴精血滴入铁水之中。刹那间炉火冲天而起，一柄' + w.name + '在火光中缓缓成型，器成之时，隐隐有龙吟凤鸣响彻山谷！',
    gains:gains});
}
function actDwTemper(){
  if(!alive()) return;
  const v = vv();
  if(!v.weaponId){ toast('尚未铸造本命神兵'); return; }
  if(state.stones < 80){ toast('温养神兵需 80 灵石'); return; }
  if((v.weaponLv||1) >= 9){ toast('神兵已臻极道，无需再温养'); return; }
  state.stones -= 80;
  if(!S.spendMonths(1, '温养极道神兵')){ finishAction('divineWeapon', {ok:false}); return; }
  v.weaponLv = v.weaponLv || 1; v.weaponExp = v.weaponExp || 0; v.weaponAtk = v.weaponAtk || 0;
  v.weaponExp += rnd(14, 22);
  const gains = [];
  let upText = '';
  while(v.weaponExp >= v.weaponLv * 60 && v.weaponLv < 9){
    v.weaponExp -= v.weaponLv * 60;
    v.weaponLv += 1;
    const inc = rnd(5, 9);
    v.weaponAtk += inc; state.permaAtk = (state.permaAtk||0) + inc;
    gains.push('神兵 Lv.' + v.weaponLv, '永久攻击 +' + inc);
    upText += '\n\n神兵在掌心轻轻震颤，器身上浮现出更多繁复的极道帝纹——它进阶到了 Lv.' + v.weaponLv + '，永久攻击 +' + inc + '！';
  }
  if(!gains.length) gains.push('神兵温养进度 +');
  finishAction('divineWeapon', {ok:true, title:'温养神兵 · 器灵渐醒',
    text:'你盘坐在洞府静室中，将本命神兵横于膝上，以自身真元与心血一寸一寸地温养器身。神兵像是感应到了主人的心意，发出一声清越的轻鸣，器身上的帝纹也明亮了一分。' + upText,
    gains:gains});
}
function actDwInfuse(){
  if(!alive()) return;
  const v = vv();
  if(!v.weaponId){ toast('尚未铸造本命神兵'); return; }
  if((v.essence||0) < 2){ toast('宝术精元不足（需 2）'); return; }
  if((v.weaponLv||1) >= 9){ toast('神兵已臻极道'); return; }
  v.essence -= 2;
  if(!S.spendMonths(1, '以宝术精元淬炼神兵')){ finishAction('divineWeapon', {ok:false}); return; }
  v.weaponLv = v.weaponLv || 1; v.weaponExp = v.weaponExp || 0; v.weaponAtk = v.weaponAtk || 0;
  v.weaponExp += 40;
  const gains = ['宝术精元 -2'];
  let upText = '';
  while(v.weaponExp >= v.weaponLv * 60 && v.weaponLv < 9){
    v.weaponExp -= v.weaponLv * 60;
    v.weaponLv += 1;
    const inc = rnd(6, 10);
    v.weaponAtk += inc; state.permaAtk = (state.permaAtk||0) + inc;
    gains.push('神兵 Lv.' + v.weaponLv, '永久攻击 +' + inc);
    upText += '\n\n两枚宝术精元在器身中轰然炸开，化作滚滚太古符文洪流！神兵发出一声震耳欲聋的长鸣，进阶至 Lv.' + v.weaponLv + '，永久攻击 +' + inc + '！';
  }
  finishAction('divineWeapon', {ok:true, title:'精元淬兵 · 帝纹重光',
    text:'你将两枚宝术精元按入神兵器身，精纯的原始符文之力顺着兵刃的纹路奔涌而上。整柄神兵亮起刺目的光华，仿佛有一尊太古凶兽在器身中苏醒。' + upText,
    gains:gains});
}

/* ---------- 5.6 天骄战榜 ---------- */
const BOARD_RANKS = ['未入榜','榜末新秀','百强人杰','三十六强','十八天骄','九强圣地传人','四强少年至尊','榜眼','状元天骄','少年大帝'];
function panelBoard(){
  const v = vv();
  v.geniusRank = v.geniusRank || 0; v.geniusFame = v.geniusFame || 0;
  v.geniusWins = v.geniusWins || 0; v.geniusLosses = v.geniusLosses || 0;
  const rank = Math.min(9, v.geniusRank);
  const top = rank >= 9;
  return '<div class="v5-panel">' +
    '<div class="v5-card"><div class="v5-card-head"><div class="v5-card-title">天骄战榜 · 三千道州</div><span class="v5-pill gold">' + E(BOARD_RANKS[rank]) + '</span></div>' +
    '<div class="v5-muted">当前名次 <b>' + E(BOARD_RANKS[rank]) + '</b> · 名望 ' + v.geniusFame + ' · 战绩 ' + v.geniusWins + ' 胜 ' + v.geniusLosses + ' 负</div>' +
    '<div class="v5-bar"><i style="width:' + Math.round(rank/9*100) + '%"></i></div>' +
    '<div class="v5-btn-row">' +
      '<button class="v5-btn primary" data-v5act="gbChallenge" ' + (top?'disabled':'') + '>' + (top ? '已登顶天骄榜首' : '挑战天骄 · 1 月') + '</button>' +
      '<button class="v5-btn" data-v5act="gbWatch">观战悟道 · 1 月</button>' +
    '</div></div>' +
    '<div class="v5-card"><div class="v5-card-title" style="margin-bottom:5px">金榜题名</div><div class="v5-muted">· <b>挑战天骄</b>：依境界、战力与天赋随机匹配对手，胜则名次上升、获灵石与宝术精元，败则受伤。<br>· <b>观战悟道</b>：观摩天骄交锋，增长悟性与修为。<br>· 榜上名次越高，挑战奖励越丰厚。</div></div>' +
    '</div>';
}
function actGbChallenge(){
  if(!alive()) return;
  const v = vv();
  v.geniusRank = v.geniusRank || 0;
  if(v.geniusRank >= 9){ toast('你已登顶天骄榜首，无人敢战'); return; }
  if(!S.spendMonths(1, '天骄战台争锋')){ finishAction('geniusBoard', {ok:false}); return; }
  const my = state.realm*9 + state.layer + Math.round((T ? T.val(state,'atk') : 0)/8) + rnd(0,8);
  const opp = 4 + v.geniusRank*5 + rnd(0,8);
  const wins = my >= opp;
  const gains = [];
  if(wins){
    v.geniusWins = (v.geniusWins||0) + 1;
    v.geniusRank = Math.min(9, v.geniusRank + 1);
    v.geniusFame = (v.geniusFame||0) + 8 + v.geniusRank*4;
    const stones = 60 + v.geniusRank*45;
    state.stones += stones;
    v.essence = (v.essence||0) + 1;
    gains.push('灵石 +' + stones, '名望 +' + (8 + v.geniusRank*4), '宝术精元 +1', '晋入「' + BOARD_RANKS[v.geniusRank] + '」');
    finishAction('geniusBoard', {ok:true, title:'天骄战台 · 一战成名',
      text:'战台四周旌旗猎猎，观战的道州修士足有数万。你的对手是上一位守擂天骄，一出手便是压箱底的绝学，灵光几乎照亮了半边天幕。\n\n你沉住气，在漫天杀招中寻到那一线破绽——剑光一闪，胜负已分！台下先是死一般的寂静，随即爆发出山呼海啸般的喝彩。金榜之上，你的名字又向上跃了数位。',
      gains:gains});
  }else{
    v.geniusLosses = (v.geniusLosses||0) + 1;
    state.hp = Math.max(1, Math.round((state.hp||1)*0.5));
    gains.push('气血受损', '名望未增');
    finishAction('geniusBoard', {ok:true, title:'天骄战台 · 技不如人',
      text:'对手的攻势比想象中更加凌厉。你拼尽全力拆解了数十招，终究还是被一道凌厉的宝术震下战台，胸口一阵气血翻涌。\n\n台下没有嘲笑，只有几声惋惜的叹息。你抹去嘴角的血迹，抬头望向金榜——总有一天，你的名字会刻在最上面。',
      gains:gains});
  }
}
function actGbWatch(){
  if(!alive()) return;
  if(!S.spendMonths(1, '观战悟道')){ finishAction('geniusBoard', {ok:false}); return; }
  const v = vv();
  const ins = rnd(1,2);
  v.insight = Math.min(60, (v.insight||0) + ins);
  try { if(typeof addQi === 'function') addQi(Math.round(qiMax()*0.1)); } catch(_){}
  finishAction('geniusBoard', {ok:true, title:'观战悟道 · 他山之石',
    text:'你挤在战台外围的人群中，看两位圣地传人你来我往地斗法。他们的招式固然精妙，但真正让你入迷的，是每一次变招之间对时机与气机的把握。\n\n一月下来，你脑子里反复回放着那些精彩交锋，许多平日里苦思不得其解的修行疑难，竟在不知不觉间松动了几分。',
    gains:['悟性 +' + ins, '修为略增']});
}

/* ---------- 5.7 山河舆图（新世界版） ---------- */
function panelTravel(){
  const regs = (V3.data && V3.data.REGIONS_V3) || [];
  const locs = (V3.data && V3.data.LOCATIONS_V3) || [];
  const cur = V3.getLoc(state.currentLoc);
  const curReg = cur ? cur.region : '';
  const ordered = regs.slice().sort((a,b)=>(a.id===curReg?-1:0)-(b.id===curReg?-1:0));
  let html = '<div class="v5-panel"><div class="v4-callout">远行最昂贵的代价是寿元：跨州赶路往往需要数月到一年光阴。越凶险的地方，越藏着未解的奇遇。新域五处——大荒、道州、北斗、禁区、仙域，皆可前往。</div>' +
    '<div class="v5-muted" style="margin-bottom:6px">当前所在：<b>' + E(cur ? cur.name : '') + '</b> · 余寿 ' + (D.isEternalLife(state) ? '∞' : (Math.round(D.effectiveRemainYears(state)*10)/10) + ' 年') + '</div>';
  ordered.forEach(reg=>{
    const list = locs.filter(l=>l.region===reg.id);
    if(!list.length) return;
    html += '<div class="v5-region-head"><b>' + E(reg.name) + '</b><small>' + E(reg.desc||'') + '</small></div>';
    list.forEach(l=>{
      let months = 3;
      try { const r = V3.routeInfo(state.currentLoc, l.id); if(r) months = r.months; } catch(_){}
      const danger = l.danger || 1;
      const stars = Math.min(5, Math.ceil(danger/2));
      const here = l.id === state.currentLoc;
      html += '<div class="v5-loc ' + (here?'is-here':'') + '"><div class="v5-loc-main"><b>' + E(l.name) + '</b>' + (here ? ' <span class="v5-pill green" style="margin-left:5px">在此</span>' : '') +
        '<div class="v5-loc-meta">凶险 ' + '★'.repeat(stars) + '☆'.repeat(5-stars) + '（' + danger + '/10） · 路途约 ' + months + ' 月</div>' +
        '<div class="v5-loc-desc">' + E(l.desc||'') + '</div></div>' +
        (here ? '' : '<button class="v5-btn sm primary" data-v5act="travelGo" data-loc="' + E(l.id) + '">启程</button>') + '</div>';
    });
  });
  html += '</div>';
  return html;
}
function actTravelGo(locId){
  if(!alive()) return;
  const to = V3.getLoc(locId); if(!to) return;
  let months = 3;
  try { const r = V3.routeInfo(state.currentLoc, locId); if(r) months = r.months; } catch(_){}
  const r = V3.travelTo(locId, {force:true, roadEvent:false, quiet:true, riskConfirmed:true, deferSave:true});
  if(r && r.ok){
    try { D.checkV4Lifespan(false); } catch(_){}
    try { saveState(); } catch(_){}
    if(state.mortalDead){ try { closeModal(); } catch(_){} window.__v4RestoreRender(); try { renderGame(); } catch(_){} return; }
    try { closeModal(); } catch(_){}
    window.__v4RestoreRender(); try { renderGame(); } catch(_){}
    try { toast('已抵达 ' + to.name + '（历时约 ' + months + ' 月）'); } catch(_){}
  } else {
    try { toast((r && r.reason) || '此行受阻'); } catch(_){}
  }
}

/* ---------- 5.8 面板路由与角标 ---------- */
window.__v5RenderFeatureBody = function(fid){
  const panels = {baoshu:panelBaoshu, forbidden:panelForbidden, dj:panelDj, sourceGamble:panelSource, divineWeapon:panelDivine, geniusBoard:panelBoard, travel:panelTravel};
  const fn = panels[fid];
  if(!fn) return null;
  return feedbackBox(fid) + fn();
};
window.__v5FeatureBadge = function(fid){
  const v = (state && state.v34) || {};
  switch(fid){
    case 'baoshu': return v.essence ? '精元 ' + v.essence : '';
    case 'forbidden': {
      const m = Math.round(state.curseLifeMonths||0);
      if(m > 0) return '诅咒 ' + (Math.round(m/12*10)/10) + ' 年';
      return v.forbiddenLv ? 'Lv.' + v.forbiddenLv : '';
    }
    case 'dj': return 'Lv.' + (v.djLv || 1);
    case 'sourceGamble': return v.sourceStudy ? '源术 ' + v.sourceStudy : '';
    case 'divineWeapon': return v.weaponLv ? '神兵 Lv.' + v.weaponLv : '';
    case 'geniusBoard': return v.geniusRank ? BOARD_RANKS[Math.min(9, v.geniusRank)] : '';
    default: return '';
  }
};

/* ==================== 六、交互事件 ==================== */
document.addEventListener('click', function(ev){
  const t = ev.target;
  if(!t || !t.closest) return;
  const b = t.closest('[data-v5],[data-v5act]');
  if(!b || b.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const d = b.dataset;
  if(d.v5){
    const act = d.v5;
    if(act === 'pickOrigin'){ syncDraftName(); v5Draft.originId = d.id; renderOnboardingV5(true); }
    else if(act === 'pickRoot'){ syncDraftName(); v5Draft.rootId = d.id; renderOnboardingV5(true); }
    else if(act === 'pickIntro'){ syncDraftName(); v5Draft.introId = d.id; renderOnboardingV5(true); }
    else if(act === 'pickTalent'){ syncDraftName(); v5Draft.selectedTalent = d.id; renderOnboardingV5(true); }
    else if(act === 'rerollTalent'){
      syncDraftName();
      if(v5Draft.rerollsLeft <= 0){ toast('免费重刷次数已用尽'); return; }
      v5Draft.rerollsLeft -= 1;
      v5Draft.talentOptions = T ? T.rollTalents(3, {guaranteeGood:true}) : [];
      v5Draft.selectedTalent = v5Draft.talentOptions.length ? v5Draft.talentOptions[0].id : null;
      renderOnboardingV5(true);
    }
    else if(act === 'randName'){
      syncDraftName();
      v5Draft.name = (typeof randomName === 'function' ? randomName() : ('云归' + rnd(10,99)));
      const inp = document.getElementById('playerName'); if(inp) inp.value = v5Draft.name;
    }
    else if(act === 'randomOrigin'){
      syncDraftName();
      const locOrigins = ((V3.data && V3.data.ORIGINS_V3) || []).filter(o => String(o.id).indexOf('loc_') === 0);
      if(locOrigins.length){
        const pool = locOrigins.filter(o => o.id !== v5Draft.originId);
        const pick = (pool.length ? pool : locOrigins)[rnd(0, (pool.length ? pool.length : locOrigins.length) - 1)];
        v5Draft.originId = pick.id;
      }
      renderOnboardingV5(true);
      const sel = document.querySelector('[data-v5="pickOrigin"].selected[data-id^="loc_"]');
      const box = document.querySelector('.v5-loc-scroll');
      if(sel && box){
        const sr = sel.getBoundingClientRect(), br = box.getBoundingClientRect();
        if(sr.top < br.top || sr.bottom > br.bottom) box.scrollTop += (sr.top - br.top) - (br.height - sr.height) / 2;
      }
    }
    else if(act === 'randomAll'){
      syncDraftName();
      const origins = (V3.data && V3.data.ORIGINS_V3) || [];
      const roots = (typeof ROOTS !== 'undefined' ? ROOTS : []);
      const intros = INTRO_META.map(m=>m.id).filter(id=>D.SCENES[id]);
      if(origins.length) v5Draft.originId = origins[rnd(0, origins.length-1)].id;
      if(roots.length) v5Draft.rootId = roots[rnd(0, roots.length-1)].id;
      if(intros.length) v5Draft.introId = intros[rnd(0, intros.length-1)];
      if(T){ v5Draft.talentOptions = T.rollTalents(3, {guaranteeGood:true}); v5Draft.selectedTalent = v5Draft.talentOptions[0] ? v5Draft.talentOptions[0].id : null; }
      v5Draft.name = (typeof randomName === 'function' ? randomName() : '云归');
      renderOnboardingV5(true);
    }
    else if(act === 'restoreBackup'){ restoreV5Backup(); }
    else if(act === 'cancelOnboard'){
      v5Draft = null; v5OnboardMode = 'new';
      try { closeModal(); } catch(_){}
      if(state && state.created){ window.__v4RestoreRender(); try { renderGame(); } catch(_){} }
    }
    else if(act === 'openNewLifeFromDeath'){ window.__v5OpenNewLife(); }
    return;
  }
  const act = d.v5act;
  if(act === 'travelGo'){ actTravelGo(d.loc); }
  else if(act === 'artStudy'){ actArtStudy(d.mode === 'deep'); }
  else if(act === 'artUp'){ actArtUp(d.id); }
  else if(act === 'forbExplore'){ actForbExplore(d.tier); }
  else if(act === 'forbPurify'){ actForbPurify(); }
  else if(act === 'djStudy'){ actDjStudy(d.mode); }
  else if(act === 'srcCut'){ actSrcCut(Number(d.cost)||50); }
  else if(act === 'srcStudy'){ actSrcStudy(); }
  else if(act === 'dwForge'){ actDwForge(d.id); }
  else if(act === 'dwTemper'){ actDwTemper(); }
  else if(act === 'dwInfuse'){ actDwInfuse(); }
  else if(act === 'gbChallenge'){ actGbChallenge(); }
  else if(act === 'gbWatch'){ actGbWatch(); }
}, true);

/* 旧入口兜底：清空档 / 旧版「重开新人生」一律走新天命盘 */
document.addEventListener('click', function(ev){
  const t = ev.target;
  if(!t || !t.closest) return;
  const oldReset = t.closest('[data-sact="reset"],[data-v3="openNewGameSetup"]');
  if(!oldReset) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(state && state.created){ window.__v5OpenNewLife(); }
  else { v5OnboardMode = 'new'; renderOnboardingV5(); }
}, true);

/* ==================== 七、寿尽弹窗加入「彻底重开人生」 ==================== */
const _origOpenDeathV5 = V3.openV4DeathModal;
if(typeof _origOpenDeathV5 === 'function'){
  V3.openV4DeathModal = function(){
    if(!state || !state.mortalV4) return;
    if(document.getElementById('v4DeathModalOpen')) return;
    _origOpenDeathV5.apply(this, arguments);
    const body = document.getElementById('v4DeathModalOpen');
    if(body && !body.querySelector('[data-v5="openNewLifeFromDeath"]')){
      const box = document.createElement('div');
      box.style.cssText = 'margin-top:12px;padding-top:12px;border-top:1px dashed #e2d7c5;';
      box.innerHTML = '<button class="btn block" type="button" data-v5="openNewLifeFromDeath" style="min-height:48px;font-size:14px">✦ 彻底重开人生 · 重选出身 / 灵根 / 序章 / 天赋</button>' +
        '<div class="v4-tiny muted" style="text-align:center;margin-top:6px">旧档会自动备份，新一世从你选定的荒古序章开始</div>';
      body.appendChild(box);
    }
  };
  try { window.openV4DeathModal = V3.openV4DeathModal; } catch(_){}
}

})();
</script>
