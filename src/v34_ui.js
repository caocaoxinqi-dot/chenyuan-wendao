(function(){
'use strict';
const V3 = window.V3 = window.V3 || {};
const D = window.V34Destiny || V3.destiny;
const S = window.V34Systems || V3.v4;
if(!D || !S) return;
const E = s => (typeof esc === 'function' ? esc(s) : String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
const F = n => (typeof fmt === 'function' ? fmt(Math.round(n)) : String(Math.round(n||0)));
/* ==================== 一、书卷视觉 CSS ==================== */
const css = [
'body.v4-on{--bg:#f5f2ea;--card:#fffdf9;--ink:#2b2620;--muted:#857b6e;--line:#e7e0d2;--verm:#a83a2c;--pine:#3e6b58;background:var(--bg)!important;color:var(--ink)!important;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans SC",sans-serif;}',
'body.v4-on .v4-serif,.v4-serif{font-family:"Songti SC","STSong","Noto Serif SC","SimSun",serif;}',
'body.v4-on .app-shell{background:#f5f2ea!important;}',
'body.v4-on .topbar{background:rgba(245,242,234,.96)!important;border-bottom:1px solid var(--line)!important;backdrop-filter:blur(10px);box-shadow:none!important;color:var(--ink)!important;}',
'body.v4-on .seal{background:var(--verm)!important;color:#fff8ee!important;border-radius:8px!important;font-family:"Songti SC","STSong","SimSun",serif!important;box-shadow:none!important;}',
'body.v4-on .brand-title{font-family:"Songti SC","STSong","Noto Serif SC","SimSun",serif!important;color:var(--ink)!important;letter-spacing:2px;}',
'body.v4-on .brand-sub{color:var(--muted)!important;font-size:11px!important;}',
'body.v4-on .icon-btn{color:var(--ink)!important;background:transparent!important;border-color:transparent!important;}',
'body.v4-on #statusRibbon,body.v4-on .v321-update-banner,body.v4-on .v32-nav-assist,body.v4-on .v33-quick-grid,body.v4-on .v3-free-card,body.v4-on #freePathCard,body.v4-on .v33-saga-heart-card,body.v4-on .v33-saga-entry,body.v4-on .v32-hub-sec-lbl,body.v4-on .subtabs.v32-sub3,body.v4-on .subtabs.v32-sub4,body.v4-on .v32-simple-toggle{display:none!important;}',
'body.v4-on .app-main{background:var(--bg)!important;padding:14px 14px 92px!important;max-width:640px!important;margin:0 auto!important;}',
'body.v4-on .bottom-nav{background:rgba(250,248,243,.98)!important;border-top:1px solid #e5ddcd!important;box-shadow:0 -3px 16px rgba(60,45,25,.06)!important;max-width:640px;left:50%;transform:translateX(-50%);width:100%;display:grid!important;padding:5px 6px calc(6px + env(safe-area-inset-bottom))!important;gap:2px;}',
'body.v4-on .nav-btn{color:#8c8273!important;background:transparent!important;font-size:12px!important;font-weight:600!important;letter-spacing:.5px!important;gap:1px!important;padding:3px 0!important;border-radius:10px!important;min-height:54px!important;-webkit-font-smoothing:antialiased;}',
'body.v4-on .nav-btn.active{color:var(--verm)!important;font-weight:700!important;background:rgba(168,58,44,.055)!important;}',
'body.v4-on .nav-btn.active::after,body.v4-on .nav-btn.active::before{display:none!important;content:none!important;}',
'body.v4-on .nav-v4-glyph{display:block;font-family:"Songti SC","STSong","SimSun",serif;font-size:19px;line-height:22px;font-weight:700;}',
'body.v4-on .modal-backdrop{background:rgba(38,32,24,.46)!important;backdrop-filter:blur(2px);}',
'body.v4-on .modal-sheet,body.v4-on .modal-sheet.centered,body.v4-on .modal-sheet.onboarding{background:#fbf9f4!important;color:var(--ink)!important;border:1px solid var(--line)!important;border-radius:18px!important;box-shadow:0 20px 50px rgba(30,24,16,.18)!important;}',
'body.v4-on .modal-sheet.onboarding{max-height:92vh;}',
'body.v4-on .modal-head{border-bottom:1px solid var(--line)!important;background:transparent!important;padding:16px 18px 12px!important;}',
'body.v4-on .modal-head h2{font-family:"Songti SC","STSong","Noto Serif SC","SimSun",serif!important;color:var(--ink)!important;font-size:19px!important;letter-spacing:1px;}',
'body.v4-on .modal-body{padding:14px 16px 18px!important;color:var(--ink)!important;}',
'body.v4-on .modal-foot{border-top:1px solid var(--line)!important;background:#fbf9f4!important;padding:12px 16px calc(14px + env(safe-area-inset-bottom))!important;}',
'body.v4-on .btn{background:#f3efe6!important;color:var(--ink)!important;border:1px solid var(--line)!important;border-radius:11px!important;box-shadow:none!important;min-height:44px!important;font-size:14px!important;}',
'body.v4-on .btn.soft{background:#f1ece1!important;color:#4f463b!important;}',
'body.v4-on .btn.ink{background:#3d372f!important;color:#fbf8f1!important;border-color:#3d372f!important;}',
'body.v4-on .btn.primary{background:var(--verm)!important;color:#fff9f0!important;border-color:var(--verm)!important;}',
'body.v4-on .btn:disabled{opacity:.45!important;}',
'body.v4-on .text-input{background:#fffdf9!important;border:1px solid #ddd3c3!important;color:var(--ink)!important;border-radius:10px!important;}',
'body.v4-on .select-card{background:#fffdf9!important;border:1px solid var(--line)!important;color:var(--ink)!important;}',
'body.v4-on .select-card strong{color:var(--ink)!important;}body.v4-on .select-card span{color:#857b6e!important;}',
'body.v4-on .select-card.selected{border-color:var(--verm)!important;background:#fdf3f0!important;}',
'body.v4-on .field-label{color:#5b5348!important;font-weight:600!important;}',
'body.v4-on .callout{background:#f3efe6!important;border-color:var(--line)!important;color:#4d453b!important;border-radius:10px!important;}',
'body.v4-on .card{background:var(--card)!important;border:1px solid var(--line)!important;box-shadow:none!important;color:var(--ink)!important;border-radius:14px!important;}',
'body.v4-on .muted{color:var(--muted)!important;}body.v4-on .tiny{font-size:11.5px!important;}',
'body.v4-on .toast{background:#2f2a24!important;color:#faf6ee!important;border-radius:22px!important;}',
'body.v4-on .empty-state{color:var(--ink)!important;}body.v4-on .serif{color:var(--ink)!important;}',
'.v4-life-card{background:linear-gradient(135deg,#fffdf8,#f9f5ec);border:1px solid #e7e0d2;border-radius:14px;padding:10px 13px;margin-bottom:12px;box-shadow:0 2px 8px rgba(75,58,32,.03);}',
'.v4-life-card.compact-card{padding:8px 12px;margin-bottom:10px;}',
'.v4-life-card.compact-card .v4-life-track{margin:6px 0 0;height:5px;}',
'.v4-life-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12px;color:#6f6558;font-weight:600;}',
'.v4-life-num{font-family:"Songti SC","STSong","SimSun",serif;font-size:15px;font-weight:700;color:#2b2620;}',
'.v4-life-track{height:7px;background:#ebe4d6;border-radius:99px;overflow:hidden;margin:9px 0 7px;}',
'.v4-life-fill{height:100%;border-radius:99px;transition:width .5s ease;background:linear-gradient(90deg,#4b826d,#6da286);}',
'.v4-life-fill.warn{background:linear-gradient(90deg,#c98a2e,#e2a84c);}.v4-life-fill.danger{background:linear-gradient(90deg,#9c271c,#c83a2c);animation:v4Pulse 1.2s infinite;}',
'@keyframes v4Pulse{0%,100%{opacity:1}50%{opacity:.55}}',
'.v4-life-bot{display:flex;justify-content:space-between;font-size:11.5px;color:#857b6e;flex-wrap:wrap;gap:4px;}',
'.v4-scroll-tag{display:inline-block;font-size:11px;color:#a83a2c;background:#f8eae6;border:1px solid #ecd0c8;padding:2px 9px;border-radius:99px;letter-spacing:1px;font-weight:600;}',
'.v4-scroll-title{font-family:"Songti SC","STSong","Noto Serif SC","Source Han Serif SC","SimSun",serif;font-size:22px;font-weight:700;letter-spacing:1px;line-height:1.35;margin:9px 0 6px;color:#241f19;-webkit-font-smoothing:antialiased;}',
'.v4-scroll-meta{font-size:11.5px;color:#948978;display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #ebe4d6;padding-bottom:8px;margin-bottom:12px;}',
'.v4-prose{font-family:"Noto Serif SC","Source Han Serif SC","Source Han Serif CN","Songti SC","STSong","SimSun",serif;font-size:15.8px;font-weight:500;line-height:1.86;color:#262019;letter-spacing:.2px;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;}',
'.v4-prose p{margin:0 0 11px;}.v4-prose p:last-child{margin-bottom:0;}',
'.v4-prose-sm{font-family:"Songti SC","STSong","SimSun",serif;font-size:14.5px;line-height:1.85;color:#3d362e;}',
'.v4-choice-wrap{scroll-margin-bottom:24px;}',
'.v4-choice{display:block;width:100%;text-align:left;background:#fffdf9;border:1px solid #dfd5c3;border-radius:12px;padding:11px 13px;margin-bottom:8px;cursor:pointer;color:#2b2620;transition:background .15s,transform .1s;box-shadow:0 1px 3px rgba(80,60,30,.03);}',
'.v4-choice:hover{border-color:#c9b393;background:#fffcf5;}',
'.v4-choice:active{transform:scale(.988);background:#f9f4e8;}',
'.v4-choice.primary-choice{border-color:#d9b2a7;background:linear-gradient(100deg,#fffdf9,#fdf7f3);}',
'.v4-choice-top{display:flex;align-items:flex-start;gap:9px;}',
'.v4-choice-dot{flex:0 0 19px;height:19px;border-radius:50%;border:1.5px solid #c5b8a5;margin-top:2px;display:flex;align-items:center;justify-content:center;font-size:11px;color:#a83a2c;font-family:serif;font-weight:700;}',
'.v4-choice.primary-choice .v4-choice-dot{border-color:#a83a2c;background:#a83a2c;color:#fff;}',
'.v4-choice-label{font-size:14.5px;font-weight:600;line-height:1.5;color:#2a241d;flex:1;}',
'.v4-choice-sub{margin:4px 0 0 28px;font-size:11.5px;color:#8d816f;line-height:1.4;}',
'.v4-jump-choices{position:fixed;right:14px;bottom:calc(82px + env(safe-area-inset-bottom));z-index:14;background:linear-gradient(135deg,#b34233,#962d20);color:#fffaf0;border:1px solid rgba(255,235,210,.35);border-radius:99px;padding:10px 16px;font-size:13px;font-weight:700;box-shadow:0 6px 20px rgba(168,58,44,.34);letter-spacing:.6px;display:none;cursor:pointer;animation:v4FloatIn .25s ease-out;}',
'@keyframes v4FloatIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}',
'.v4-result-dock{position:sticky;bottom:-14px;z-index:8;background:linear-gradient(180deg,rgba(245,242,234,0),#f5f2ea 22%);padding:12px 0 14px;margin:4px -2px 0;display:flex;flex-direction:column;gap:7px;}',
'.v4-unlock-card{background:linear-gradient(135deg,#fdf6e3,#f8e8c4);border:1.5px solid #d8ae57;border-radius:15px;padding:14px 15px;margin:14px 0;box-shadow:0 4px 16px rgba(190,142,45,.12);}',
'.v4-unlock-head{font-size:12px;color:#8a621c;font-weight:700;letter-spacing:1px;}',
'.v4-unlock-name{font-family:"Songti SC","STSong","SimSun",serif;font-size:21px;font-weight:700;color:#5b3f0d;margin:5px 0 3px;}',
'.v4-unlock-via{font-size:12.5px;color:#846532;line-height:1.6;}',
'.v4-chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0;}',
'.v4-chip{display:inline-flex;align-items:center;padding:4px 10px;border-radius:99px;background:#efece4;color:#4c4439;font-size:12px;line-height:1.4;}',
'.v4-chip.gold{background:#f6e8c7;color:#7b5618;border:1px solid #e8ce8e;}.v4-chip.green{background:#e6f1ec;color:#336751;border:1px solid #cde4d7;}.v4-chip.red{background:#fae9e5;color:#a33023;border:1px solid #f1c8bf;}',
'.v4-mini-card{background:#fffdf9;border:1px solid #e7e0d2;border-radius:14px;padding:14px;margin-bottom:12px;}',
'.v4-mini-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;}',
'.v4-mini-title{font-family:"Songti SC","STSong","SimSun",serif;font-size:16.5px;font-weight:700;color:#2b251e;}',
'.v4-tiny{font-size:12px;line-height:1.65;}.v4-muted,.v4-page .muted{color:#857b6e;}',
'.v4-clue-box{background:rgba(255,253,249,.65);border:1px dashed #d9cfbe;border-radius:12px;padding:12px 13px;margin-bottom:9px;}',
'.v4-clue-title{font-size:13px;font-weight:600;color:#6d6354;display:flex;justify-content:space-between;align-items:center;}',
'.v4-clue-text{font-family:"Songti SC","STSong","SimSun",serif;font-size:13.5px;line-height:1.75;color:#8b8070;margin-top:5px;}',
'.v4-dots{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0 4px;}',
'.v4-dots i{width:8px;height:8px;border-radius:50%;background:#e6dfd1;display:block;}.v4-dots i.on{background:#a83a2c;}',
'.v4-qi-card{background:linear-gradient(160deg,#fffdf9,#f7f1e5);border:1px solid #e7e0d2;border-radius:16px;padding:16px;margin-bottom:12px;}',
'.v4-realm-big{font-family:"Songti SC","STSong","SimSun",serif;font-size:26px;font-weight:700;color:#262019;}',
'.v4-bar{height:8px;background:#ece5d8;border-radius:99px;overflow:hidden;}.v4-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#3d6f5c,#5b967d);transition:width .35s;}',
'.v4-mode-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0;}',
'.v4-mode-card{border:1px solid #e2d9c8;background:#fffdf9;border-radius:12px;padding:10px 7px;text-align:center;cursor:pointer;}',
'.v4-mode-card.active{border-color:#a83a2c;background:#fcf0eb;}',
'.v4-mode-card b{display:block;font-size:13.5px;font-family:"Songti SC","STSong","SimSun",serif;color:#2d261f;}',
'.v4-mode-card small{display:block;font-size:10.5px;color:#918675;margin-top:4px;line-height:1.4;}',
'.v4-mode-card.active b{color:#a83a2c;}',
'.v4-stat-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 12px;background:#fffdf9;border:1px solid #e7e0d2;border-radius:12px;padding:10px 4px;text-align:center;}',
'.v4-stat-strip b{display:block;font-size:15px;color:#2c261f;font-family:serif;}.v4-stat-strip span{display:block;font-size:10.5px;color:#857b6e;margin-top:2px;}',
'.v4-hub-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;}',
'.v4-hub-card{background:#fffdf9;border:1px solid #e5dccb;border-radius:15px;padding:13px;text-align:left;cursor:pointer;position:relative;color:#2b2620;}',
'.v4-hub-glyph{width:34px;height:34px;border-radius:10px;background:#f3eee4;color:#8c3327;font-family:"Songti SC","STSong","SimSun",serif;font-size:19px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-bottom:9px;}',
'.v4-hub-name{font-size:15px;font-weight:700;color:#2a241d;font-family:"Songti SC","STSong","SimSun",serif;}',
'.v4-hub-sub{font-size:11px;color:#958a79;margin-top:4px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
'.v4-hub-badge{position:absolute;top:11px;right:11px;background:#a83a2c;color:#fff;border-radius:99px;font-size:10px;padding:1px 7px;font-weight:700;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
'.v4-hub-badge.gold{background:#c38b2a;}',
'.v4-cat-title{font-family:"Songti SC","STSong","SimSun",serif;font-size:15px;font-weight:700;color:#6d6253;margin:14px 2px 9px;letter-spacing:2px;display:flex;align-items:center;gap:8px;}',
'.v4-cat-title::after{content:"";flex:1;height:1px;background:#e7e0d2;}',
'.v4-list-item{display:flex;align-items:flex-start;gap:10px;background:#fffdf9;border:1px solid #e7e0d2;border-radius:13px;padding:12px;margin-bottom:9px;}',
'.v4-glyph{width:38px;height:38px;flex:0 0 38px;border-radius:10px;background:#f3eee5;color:#8d3529;font-family:"Songti SC","STSong","SimSun",serif;font-size:19px;display:flex;align-items:center;justify-content:center;font-weight:700;}',
'.v4-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;}',
'.v4-sm-btn{font-size:12px;padding:6px 11px;border-radius:9px;background:#f2ede3;border:1px solid #e2d8c6;color:#3d352c;min-height:34px;cursor:pointer;}',
'.v4-sm-btn.primary{background:#a83a2c;color:#fff8ee;border-color:#a83a2c;}.v4-sm-btn.ink{background:#3b352d;color:#fff8ee;border-color:#3b352d;}',
'.v4-sm-btn:disabled{opacity:.42;}',
'.v4-callout{background:#f4f0e7;border:1px solid #e6dece;border-radius:12px;padding:11px 12px;font-size:13px;line-height:1.75;color:#4f473c;margin-bottom:10px;}',
'.v4-feedback-note{background:#f3efe4;border-left:3px solid #c29848;border-radius:8px;padding:9px 11px;font-size:13px;color:#5d4b2b;margin-top:10px;line-height:1.7;}',
'.v4-result-banner{border-radius:12px;padding:12px 13px;margin-bottom:12px;font-family:"Songti SC","STSong","SimSun",serif;font-size:17px;}',
'.v4-result-banner.good{background:#edf4ef;border:1px solid #cbe2d4;color:#2d6049;}.v4-result-banner.bad{background:#faeeeb;border:1px solid #efc7bf;color:#9b2c20;}',
'.v4-feedback-box{background:#fffaf0;border:1px solid #e6c77f;border-radius:14px;padding:13px 14px;margin-bottom:13px;}',
'.v4-feedback-box b{display:block;font-family:"Songti SC","STSong","SimSun",serif;font-size:15.5px;color:#7b5316;margin-bottom:6px;}',
'.v4-feedback-box p{margin:0 0 6px;font-size:13.5px;line-height:1.8;color:#3c3328;font-family:"Songti SC","STSong","SimSun",serif;}',
'.v4-feedback-box p:last-child{margin-bottom:0;}',
'.v4-stack{display:flex;flex-direction:column;gap:8px;}',
'.v4-heat-btn{display:flex;align-items:center;gap:12px;width:100%;padding:12px 13px;background:#fffdf9;border:1px solid #e2d9c8;border-radius:12px;cursor:pointer;color:#2b2620;text-align:left;}',
'.v4-heat-btn b{display:block;font-size:14.5px;font-family:"Songti SC","STSong","SimSun",serif;}.v4-heat-btn small{display:block;font-size:11.5px;color:#8d8272;margin-top:2px;}',
'.v4-heat-dot{width:12px;height:12px;border-radius:50%;flex:0 0 12px;}',
'.v4-glyph-mini{width:28px;height:28px;border-radius:8px;background:#f3eee4;display:flex;align-items:center;justify-content:center;font-family:serif;color:#a83a2c;font-weight:700;flex:0 0 28px;}',
'.v4-furnace-visual{height:130px;background:radial-gradient(circle at 50% 70%,rgba(218,108,40,.22),transparent 65%);position:relative;border-radius:14px;}',
'.v4-pot{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);width:84px;height:58px;background:linear-gradient(180deg,#4e4a43,#2b2824);border-radius:14px 14px 30px 30px;border:2px solid #1d1b18;}',
'.v4-pot-lid{position:absolute;top:-12px;left:12px;right:12px;height:12px;background:#3a3630;border-radius:8px 8px 2px 2px;}',
'.v4-pot-body{text-align:center;color:#cbb994;font-family:"Songti SC",serif;font-size:22px;line-height:50px;font-weight:700;}',
'.v4-flame{position:absolute;bottom:6px;width:16px;height:28px;background:linear-gradient(180deg,#ffd166,#e25822);border-radius:50% 50% 20% 20%;animation:v4Flame .5s infinite alternate;opacity:.85;}',
'.v4-flame.f1{left:calc(50% - 30px);}.v4-flame.f2{left:calc(50% - 8px);height:36px;animation-delay:.2s}.v4-flame.f3{left:calc(50% + 14px);animation-delay:.35s}',
'.v4-furnace-visual.s1 .v4-flame{height:34px}.v4-furnace-visual.s2 .v4-flame{height:42px}',
'@keyframes v4Flame{from{transform:scaleY(.85) translateY(2px)}to{transform:scaleY(1.18) translateY(-3px)}}',
'.v4-trib-sky{width:110px;height:110px;margin:12px auto;position:relative;display:flex;align-items:center;justify-content:center;}',
'.v4-trib-ring{position:absolute;inset:0;border-radius:50%;border:3px dashed rgba(168,58,44,.4);animation:v4Spin 5s linear infinite;}',
'.v4-trib-seal{width:66px;height:66px;border-radius:50%;background:#2d2620;color:#f4d7a6;display:flex;align-items:center;justify-content:center;font-size:30px;font-family:"Songti SC",serif;font-weight:700;}',
'@keyframes v4Spin{to{transform:rotate(360deg)}}',
'.v4-trib-dots{display:flex;justify-content:center;gap:7px;margin-top:8px;}.v4-trib-dots i{width:26px;height:4px;border-radius:4px;background:#e6decf;}.v4-trib-dots i.on{background:#a83a2c;}',
'.v4-fight-lbl{display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;margin-bottom:5px;}',
'.v4-warn-red{font-style:normal;color:#b82d20;font-size:11px;}',
'.v4-fight-log{background:#f4f0e8;border-radius:11px;padding:10px 12px;font-size:13px;line-height:1.75;color:#4a4237;margin-top:12px;max-height:210px;overflow-y:auto;}',
'.v4-npc-card{background:#fffdf9;border:1px solid #e5dccb;border-radius:14px;padding:13px;margin-bottom:10px;}',
'.v4-bar-sm{height:4px;background:#eee7db;border-radius:9px;overflow:hidden;flex:1;}.v4-bar-sm i{display:block;height:100%;background:#b85748;border-radius:9px;}',
'.v4-table{width:100%;border-collapse:collapse;font-size:12.5px;}',
'.v4-table th{text-align:left;font-weight:600;color:#857a6a;padding:7px 4px;border-bottom:1px solid #e7e0d2;font-size:11.5px;}',
'.v4-table td{padding:9px 4px;border-bottom:1px solid #f0ebe1;vertical-align:middle;}',
'.v4-legacy-banner{background:linear-gradient(135deg,#fdf6e8,#f7ecd4);border:1px solid #e3c789;border-radius:14px;padding:13px 14px;margin-bottom:12px;font-size:13px;line-height:1.75;color:#5e4823;}',
'.v4-filter-pills{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;scrollbar-width:none;}',
'.v4-filter-pills button{white-space:nowrap;font-size:12px;padding:6px 12px;border-radius:99px;border:1px solid #e7e0d2;background:#fffdf9;color:#6e6455;}',
'.v4-filter-pills button.active{background:#2f2922;color:#fbf7ee;border-color:#2f2922;}',
'body.v4-on .modal-sheet .card{background:#fffdf9!important;color:#2b2620!important;}',
'body.v4-on .modal-sheet .card p{color:#3b332a!important;}'
].join('\n');
const v53ExtraCss = [
'body.v4-on .app-main{padding:8px 16px 108px!important;}',
'.v53-goal-bar{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;margin-bottom:8px;border-radius:10px;border:1px solid #e3d9c8;background:#efeae0;color:#5c5040;font-size:11.5px;line-height:1.3;cursor:pointer;text-align:left;font-family:inherit;}',
'.v53-goal-bar:hover{background:#e8e1d4;}',
'.v53-goal-bar .v53-goal-left{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
'.v53-goal-bar .v53-goal-right{flex:none;color:#7b6d5a;font-size:11px;white-space:nowrap;}',
'body.v4-on .v4-scroll-title{font-size:23px!important;line-height:1.32!important;margin:4px 0 4px!important;}',
'body.v4-on .v4-prose{font-size:16px!important;line-height:1.75!important;}',
'body.v4-on .v4-prose p{margin-bottom:8px!important;}',
'body.v4-on .v4-choice{padding:10px 12px!important;margin-bottom:7px!important;border-radius:11px!important;}',
'body.v4-on .v4-choice:last-child{margin-bottom:2px!important;}',
'body.v4-on .v4-choice-label{font-size:15.5px!important;line-height:1.48!important;}',
'body.v4-on .v4-choice-sub{margin:4px 0 0 34px!important;font-size:12.5px!important;line-height:1.45!important;}',
'body.v4-on .v4-choice-dot{width:24px;height:24px;flex-basis:24px;font-size:12px;margin-top:1px;}',
'@media(max-width:720px){',
'body.v4-on .app-main{padding-top:4px!important;}',
'body.v4-on .v6-page-head{margin:0 2px 2px!important;}',
'body.v4-on .v6-kicker{line-height:1.25!important;}',
'body.v4-on .v6-scene-title{font-size:22px!important;line-height:1.25!important;margin:0!important;}',
'body.v4-on .v6-scene-card{padding:6px 12px 5px!important;margin-bottom:4px!important;}',
'body.v4-on .v6-change-box{margin-top:5px!important;padding:4px 9px!important;}',
'body.v4-on .v6-change-label{margin-bottom:3px!important;}',
'body.v4-on .v6-change-list{gap:5px!important;}',
'body.v4-on .v6-change-list span{font-size:11.5px!important;line-height:1.35!important;padding:2px 7px!important;}',
'body.v4-on .v6-choice-card{padding:5px 8px 4px!important;margin-bottom:6px!important;}',
'body.v4-on .v6-choice-head{margin-bottom:3px!important;line-height:1.2!important;}',
'body.v4-on .v4-choice{padding:7px 10px!important;margin-bottom:5px!important;}',
'body.v4-on .v4-choice-label{line-height:1.42!important;}',
'body.v4-on .v4-choice-sub{margin-top:2px!important;line-height:1.4!important;}',
'body.v4-on .v4-prose{line-height:1.72!important;}',
'}',
'.v53-locked-life{background:#f4efe6;border:1px dashed #d9cfbe;border-radius:10px;padding:8px 10px;margin-top:8px;}',
'.v53-locked-life summary{cursor:pointer;font-size:12.5px;font-weight:600;color:#857b6e;}',
'.v53-locked-list{margin-top:6px;display:grid;gap:4px;font-size:11.5px;color:#8d8272;line-height:1.5;}',
'.v53-bottom-fold{border:1px solid #e7e0d2;border-radius:12px;background:rgba(255,253,249,.7);padding:4px 10px 8px;}',
'.v53-bottom-fold summary{padding:5px 0!important;}',
'.v53-bottom-fold[open] summary{margin-bottom:6px;}',
'.v53-bottom-fold .v5plus-ember{margin-top:4px;}'
];
const stEl = document.createElement('style');
stEl.id = 'v34BookStyles';
stEl.textContent = css + '\n' + v53ExtraCss.join('\n');
document.head.appendChild(stEl);
/* ==================== 二、状态与页面渲染 ==================== */
let currentPanelV4 = null;
let renFilterV4 = 'all';
let peopleFilterV4 = 'all';
let openFeatureFeedbackV4 = null;
let legacyPromptOpen = false;
let lastMortalDeadPrompt = 0;
function isV4(){ return !!(state && state.created && state.mortalV4); }
function hasRenjian(){ return !!(window.V55Story && state && window.V55Story.tabUnlocked(state,'renjian')); }
function activeNavTabs(){
  const tabs = [{id:'mingtu', name:'命途', glyph:'命'}];
  if(!window.V55Story || window.V55Story.tabUnlocked(state,'cult')) tabs.push({id:'cult', name:'修行', glyph:'道'});
  if(hasRenjian()) tabs.push({id:'renjian', name:'人间', glyph:'尘'});
  if(!window.V55Story || window.V55Story.tabUnlocked(state,'bag')) tabs.push({id:'bag', name:'行囊', glyph:'囊'});
  return tabs;
}
function lifeBarHtml(compact){
  const eternal = D.isEternalLife(state);
  const ageText = window.V55Story ? window.V55Story.ageLabel(state) : (D.ageYears(state) + ' 岁');
  const max = Math.round(D.lifeMaxYears(state));
  const rem = D.effectiveRemainYears(state);
  const ratio = eternal ? 100 : Math.max(0, Math.min(100, (rem / Math.max(1,max)) * 100));
  const cls = eternal ? '' : rem < 5 ? 'danger' : rem < 15 ? 'warn' : '';
  const gen = (state.generation||1) > 1 ? ` · 第 ${state.generation} 代` : (state.reincarnations ? ` · 第 ${state.reincarnations+1} 世` : '');
  const loc = V3.getLoc(state.currentLoc)?.name || '江湖';
  const dateStr = (typeof V3.worldDateLabel === 'function') ? V3.worldDateLabel(state.worldMonths||1) : '';
  const remText = eternal ? '寿元自在 · 超脱劫期' : (state.realm||0) >= 9 ? ('纪元劫期 ' + ((rem < 1 && rem > 0) ? rem.toFixed(1) : Math.round(rem)) + ' 年') : `余寿 ${(rem < 1 && rem > 0) ? rem.toFixed(1) : (Math.round(rem*10)/10)} 年`;
  return `<div class="v4-life-card ${compact?'compact-card':''}">
    <div class="v4-life-top"><span>${E(state.name)} · ${E(loc)}${gen}</span><span>${dateStr ? E(dateStr) : ''}</span></div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:5px;gap:8px;flex-wrap:wrap">
      <div class="v4-life-num">${compact?`年岁 ${ageText} / ${eternal?'∞':max} 岁`:`年岁 ${ageText} · 寿元上限 ${eternal?'∞':max} 岁`}</div>
      <div style="font-size:${rem<5?'15':'13'}px;font-weight:${rem<15?700:600};color:${eternal?'#3e6b58':rem<5?'#b02b1e':rem<15?'#b7791e':'#7a6f60'}">${remText}</div>
    </div>
    ${!eternal && rem < 15 ? `<div style="font-size:11.5px;color:#a62f22;margin-top:3px;font-weight:600">⚠ ${rem<3?'大限将至！去「延寿秘录」或「修行」破境求一线生机':'寿元渐少，多留意延寿奇缘与境界突破'}</div>`:''}
    <div class="v4-life-track"><div class="v4-life-fill ${cls}" style="width:${ratio}%"></div></div>
    ${compact?'':`<div class="v4-life-bot"><span>灵石 <b>${F(state.stones)}</b> · 心魔 <b>${state.heartDemon||0}</b></span><span>${E(realmTitle(state))}${state.lifespanBonusYears?` · 天材延寿 +${state.lifespanBonusYears}年`:''}</span></div>`}
  </div>`;
}
function proseHtml(text){
  return String(text||'').split(/\n+/).filter(Boolean).map(p=>`<p>${E(p)}</p>`).join('');
}
function choiceMonthsText(m){
  if(m === undefined || m === null || isNaN(Number(m))) return '';
  return String(Number(m)) + ' 个月';
}
function choiceMetaHtml(c){
  const sub = String(c.sub || '').trim();
  const chips = [];
  const gainList = [];
  const costList = [];
  const restList = [];
  let timeText = '';
  if(sub){
    for(const segRaw of sub.split('·')){
      const seg = segRaw.trim();
      if(!seg) continue;
      const gm = seg.match(/^(?:得|获得|收益)[：:]?\s*(.+)$/);
      const cm = seg.match(/^(?:失|代价|损失)[：:]?\s*(.+)$/);
      const cmAlt = seg.match(/^(?:错过)(.+)$/);
      const tm = seg.match(/(\d+\s*(?:个)?月)$/) || seg.match(/^(历时|耗时)\s*(.+)$/);
      if(gm){ gainList.push(gm[1].trim()); continue; }
      if(cm){ costList.push(cm[1].trim()); continue; }
      if(cmAlt){ costList.push(seg); continue; }
      if(tm){ if(!timeText) timeText = (tm[1] || tm[2] || seg).trim(); continue; }
      restList.push(seg);
    }
  }
  if(Array.isArray(c.gainsPre)) gainList.unshift.apply(gainList, c.gainsPre);
  if(Array.isArray(c.costsPre)) costList.unshift.apply(costList, c.costsPre);
  if(gainList.length) chips.push('<span class="v4-choice-chip gain">得 ' + E(gainList.join(' · ')) + '</span>');
  if(costList.length) chips.push('<span class="v4-choice-chip cost">失 ' + E(costList.join(' · ')) + '</span>');
  if(timeText){
    chips.push('<span class="v4-choice-chip time">' + E(timeText) + '</span>');
  } else if(!/历时|耗时|半月|一月|一年|\d+\s*(?:个)?月|岁|载|旬|日/.test(sub) && c.months !== undefined && c.months !== null && !isNaN(Number(c.months)) && Number(c.months) > 0){
    chips.push('<span class="v4-choice-chip time">' + E(choiceMonthsText(c.months)) + '</span>');
  }
  let html = '';
  if(chips.length) html += '<div class="v4-choice-meta">' + chips.join('') + '</div>';
  if(restList.length) html += '<div class="v4-choice-sub-full">' + E(restList.join(' · ')) + '</div>';
  return html;
}
function nextPlaceText(res){
  if(!res || !res.nextId) return '';
  try {
    const SC = (window.V34Destiny && window.V34Destiny.SCENES) || (V3.destiny && V3.destiny.SCENES);
    const sc = SC && SC[res.nextId];
    if(sc && sc.title) return sc.title;
  } catch(_) {}
  return '';
}
function goalBarHtml(){
  const label = '四时 · ' + ((window.V54World && window.V54World.seasonText(state)) || '风调雨顺');
  const right = '山河历览 ›';
  const SHORT = {firstChoice:'做出首次抉择', firstEcho:'记下一段因果回响', firstAwaken:'觉醒首个天赋分支', firstMastery:'练成一门二阶百艺', firstOmen:'亲历一次命火异象', firstBreak:'完成一次破境'};
  let done = 0, nextLabel = '冲击更高境界';
  if(window.V5Guide){
    try {
      if(window.V5Guide.tick) window.V5Guide.tick(state);
      const g = window.V5Guide.ensure(state);
      const steps = window.V5Guide.STEPS || [];
      done = steps.filter(st => (window.V5Guide.stepDone ? window.V5Guide.stepDone(state, st.id) : (g.steps && g.steps[st.id]))).length;
      const nxt = steps.find(st => !(window.V5Guide.stepDone ? window.V5Guide.stepDone(state, st.id) : (g.steps && g.steps[st.id])));
      if(nxt) nextLabel = SHORT[nxt.id] || nxt.title;
    } catch(_){}
  }
  const eternal = D.isEternalLife(state);
  const rem = D.effectiveRemainYears(state);
  const lifeTxt = eternal ? '寿元自在' : (state.realm||0) >= 9 ? ('纪元劫期 ' + Math.round(rem) + ' 年') : ('余寿 ' + (Math.round(rem*10)/10) + ' 年');
  return '<button type="button" class="v53-goal-bar" data-v4="openGoalDrawer" aria-label="查看四时历法与山河历览"><span class="v53-goal-left">' + E(label) + '</span><span class="v53-goal-right">' + E(lifeTxt + ' · ' + right) + '</span></button>';
}
function cy01Vm(res){
  try {
    if(window.CYOpen && window.CYOpen.settlement && typeof window.CYOpen.settlement.viewOfResult === 'function'){
      const vm = window.CYOpen.settlement.viewOfResult(res);
      if(vm) return vm;
    }
  } catch(_){}
  const raw = Array.isArray(res.gains) ? res.gains : [];
  const gains = [], costs = [];
  raw.forEach(g => {
    const t = String(g || '');
    if(!t) return;
    if(/^(代价|失去|失：|心魔\s*\+|气血\s*-|灵石\s*-|寿元\s*-)/.test(t)) costs.push(t); else gains.push(t);
  });
  return {
    version:0, legacy:true, title:res.title||'', choice:res.choice||'',
    summary:'历时 ' + (res.months||0) + ' 月' + (gains.length ? ' · 当时所得 ' + gains.join('、') : '') + (costs.length ? ' · 当时代价 ' + costs.join('、') : ''),
    gains, costs, direct:{ entries:[], gains:[], costs:[] }, period:{ entries:[], gains:[], costs:[] },
    penalties:[], months:res.months||0, elapsedMonths:res.months||0, requestedMonths:res.months||0,
    ageMonthsDelta:0, unlockedNow:res.unlockedNow||[], offers:res.offers||[], commitments:res.commitments||[], dangers:res.dangers||[],
    nextId:res.nextId||null, passAway:!!res.passAway, death:!!res.passAway, toBreakBtn:!!res.toBreakBtn
  };
}
function cy01EntryText(e){
  if(!e) return '';
  if(e.text) return String(e.text);
  if(e.label && e.delta !== undefined){
    const d = Number(e.delta) || 0;
    if(e.key === 'ageMonths') return d > 0 ? '寿元 -' + Math.abs(d) + ' 月' : '寿元 +' + Math.abs(d) + ' 月';
    return String(e.label) + ' ' + (d > 0 ? '+' : '') + d + (e.unit ? ' ' + e.unit : '');
  }
  return String(e.label || e.key || '');
}
function cy01LedgerRow(e){
  const cls = e && e.kind === 'cost' ? 'cost' : (e && e.kind === 'gain' ? 'gain' : '');
  return '<div class="cy01-ledger-row"><span>' + E(e && e.label ? e.label : '变动') + '</span><span class="' + cls + '">' + E(cy01EntryText(e)) + '</span></div>';
}
function cy01PenaltyRow(p){
  const parts = [];
  const a = p.actual || {};
  const req = p.requested || {};
  if(Number(a.stones || 0) > 0 || Number(req.stones || 0) > 0) parts.push('灵石 -' + Number(a.stones || 0) + (Number(req.stones || 0) > Number(a.stones || 0) ? '（应扣 ' + Number(req.stones || 0) + '，余额不足）' : ''));
  if(Number(a.heart || 0) > 0 || Number(req.heart || 0) > 0) parts.push('心魔 +' + Number(a.heart || 0));
  if(Number(a.rep || 0) !== 0 || Number(req.rep || 0) !== 0) parts.push('声望 ' + (Number(a.rep || 0) > 0 ? '+' : '') + Number(a.rep || 0));
  return '<div class="cy01-ledger-row"><span>' + E((p.action === 'abandoned' || p.action === 'abandon' ? '放弃已接委托' : '已接委托超时') + ' · ' + (p.title || '未名之约')) + '</span><span class="cost">' + E(parts.join(' · ') || '无资源可扣') + '</span></div>';
}
function cy01GainTexts(vm, res){
  const out = [];
  const push = t => { const s = String(t || '').trim(); if(s && !out.includes(s)) out.push(s); };
  const narrative = Array.isArray(res && res.narrativeGains) ? res.narrativeGains : [];
  narrative.forEach(g => { const t = String(g || ''); if(t && !/^(代价|失去|失：|心魔\s*\+|气血\s*-|灵石\s*-|寿元\s*-)/.test(t)) push(t); });
  const directGains = (vm.direct && Array.isArray(vm.direct.gains)) ? vm.direct.gains : [];
  directGains.forEach(e => push(cy01EntryText(e)));
  if(!directGains.length && Array.isArray(vm.gains)) vm.gains.forEach(g => push(g));
  return out;
}
function cy01CostTexts(vm, res){
  const out = [];
  const push = t => { const s = String(t || '').trim(); if(s && !out.includes(s)) out.push(s); };
  const narrative = Array.isArray(res && res.narrativeGains) ? res.narrativeGains : [];
  narrative.forEach(g => { const t = String(g || ''); if(/^(代价|失去|失：|心魔\s*\+|气血\s*-|灵石\s*-|寿元\s*-)/.test(t)) push(t); });
  const directCosts = (vm.direct && Array.isArray(vm.direct.costs)) ? vm.direct.costs : [];
  directCosts.forEach(e => push(cy01EntryText(e)));
  if(!directCosts.length && Array.isArray(vm.costs)) vm.costs.forEach(g => push(g));
  const penalties = Array.isArray(vm.penalties) ? vm.penalties : [];
  penalties.forEach(p => push(p.text || ('承诺违约 · ' + (p.title || '未名之约'))));
  return out;
}
function cy01SummaryHtml(vm, res){
  const months = Number(vm.legacy ? ((vm.months !== undefined ? vm.months : (res && res.months)) || 0) : (vm.elapsedMonths !== undefined ? vm.elapsedMonths : (vm.months || 0)));
  const dur = months > 0 ? choiceMonthsText(months) : '事发即落';
  const gains = cy01GainTexts(vm, res);
  const costs = cy01CostTexts(vm, res);
  const place = nextPlaceText(res) || nextPlaceText({ nextId:vm.nextId });
  const line = (k, v) => '<div class="v4-result-line"><span class="k">' + k + '</span><span class="v">' + E(v) + '</span></div>';
  return '<section class="v6-change-box v4-result-summary cy01-summary" data-cy01-summary="1" aria-label="结算摘要">' +
    '<span class="v6-change-label cy01-summary-label">结算摘要</span>' +
    line('所做', (res && res.choice) || vm.choice || (res && res.title) || vm.title || '') +
    line('历时', dur) +
    line('所得', gains.length ? gains.join('、') : '岁月无声，此行无外物落袋') +
    (costs.length ? line('代价', costs.join('、')) : '') +
    (place ? line('新去处', place) : '') +
  '</section>';
}
function cy01AftermathHtml(vm, res){
  const blocks = [];
  const dangers = Array.isArray(vm.dangers) ? vm.dangers : [];
  if(dangers.length){
    blocks.push('<div class="cy01-block warn" data-cy01-danger="1"><div class="cy01-block-head"><span>当前危险</span></div>' + dangers.map(d => '<div class="cy01-danger">' + E(d.text || '') + '</div>').join('') + '</div>');
  }
  const unlocked = Array.isArray(vm.unlockedNow) ? vm.unlockedNow : [];
  if(unlocked.length){
    const cards = unlocked.map(u => '<div class="v4-unlock-card" data-feature-unlock="' + E(u.id) + '" style="padding:9px 11px;margin:6px 0"><div class="v4-unlock-head">人间缘起 · 首次触及</div><div class="v4-unlock-name" style="font-size:15px">' + E(u.name) + '</div><div class="v4-tiny muted" style="margin-top:2px;line-height:1.5">缘起：' + E(u.via || '命途经历') + '</div><button class="btn block" style="margin-top:5px;min-height:34px;font-size:12px;background:#fffaf0!important;border-color:#d9b76d!important;color:#6d4c12!important" data-v4="openFeature" data-fid="' + E(u.id) + '">前往体验 ›</button></div>').join('');
    blocks.push('<div class="cy01-block" data-cy01-unlocks="1"><div class="cy01-block-head"><span>解锁</span><span>' + unlocked.length + ' 项</span></div>' + cards + '</div>');
  }
  const offers = Array.isArray(vm.offers) ? vm.offers : (Array.isArray(res.offers) ? res.offers : []);
  if(offers.length){
    const html = offers.map(o => {
      const oid = 'chain:' + (o.id || '');
      const title = o.title || '未名之约';
      const reward = o.rewardHint || '事件链收束奖励';
      const risk = o.riskText || (o.terms ? ('接受后超时：灵石 -' + (o.terms.expired && o.terms.expired.stones || 15)) : '接受后逾期或放弃将按约定扣款');
      const due = o.dueAt ? ('第 ' + o.dueAt + ' 月到期 · 还剩 ' + Math.max(0, Number(o.monthsLeft !== undefined ? o.monthsLeft : (o.dueAt - (state.worldMonths || 1)))) + ' 月') : '';
      return '<div class="cy01-offer" data-cy01-offer="' + E(o.id || '') + '">' +
        '<div class="cy01-offer-title">' + E(title) + '</div>' +
        '<div class="cy01-offer-meta">世界递来的机缘 · 尚未接受（不扣任何资源）' + (due ? ' · ' + E(due) : '') + '<br>若接受可得：' + E(reward) + '</div>' +
        '<div class="cy01-offer-risk">' + E(risk) + '</div>' +
        '<div class="cy01-offer-actions">' +
          '<button type="button" class="cy01-btn primary" data-cyoffer="accept" data-id="' + E(oid) + '">接受这条线（已知期限与风险）</button>' +
          '<button type="button" class="cy01-btn" data-cyoffer="decline" data-id="' + E(oid) + '">暂不理会（不扣资源）</button>' +
        '</div></div>';
    }).join('');
    blocks.push('<div class="cy01-block" data-cy01-offers="1"><div class="cy01-block-head"><span>新的世界机缘</span><span>未接受前不扣款</span></div>' + html + '</div>');
  }
  const commitments = Array.isArray(vm.commitments) ? vm.commitments : [];
  if(commitments.length){
    const html = commitments.map(c => '<div class="cy01-offer"><div class="cy01-offer-title">' + E(c.title || '已接委托') + '</div><div class="cy01-offer-meta">第 ' + Number(c.dueAt || 0) + ' 月到期 · 还剩 ' + Math.max(0, Number(c.monthsLeft || 0)) + ' 月</div><div class="cy01-offer-risk">' + E(c.riskText || '逾期将按约定扣款') + '</div></div>').join('');
    blocks.push('<div class="cy01-block" data-cy01-commitments="1"><div class="cy01-block-head"><span>已接承诺</span><span>' + commitments.length + ' 条</span></div>' + html + '</div>');
  }
  return blocks.length ? '<div class="cy01-aftermath">' + blocks.join('') + '</div>' : '';
}
function cy01LedgerHtml(vm){
  const rows = [];
  const timeText = vm.legacy ? ('旧版记录 · 记载历时 ' + Number(vm.months || 0) + ' 月') : (vm.passAway ? '此生落幕（未跨月）' : '实际流逝 ' + Number(vm.elapsedMonths || 0) + ' 月' + (Number(vm.requestedMonths || 0) !== Number(vm.elapsedMonths || 0) ? '（原定 ' + Number(vm.requestedMonths || 0) + ' 月）' : '')) + (Number(vm.ageMonthsDelta || 0) ? ' · 月龄变化 ' + Number(vm.ageMonthsDelta) + ' 月' : '');
  rows.push('<div class="cy01-ledger-group"><b>时间</b><div class="cy01-ledger-row"><span>岁月结算</span><span>' + E(timeText) + '</span></div></div>');
  const directGains = (vm.direct && vm.direct.gains) || [];
  const directCosts = (vm.direct && vm.direct.costs) || [];
  if(directGains.length) rows.push('<div class="cy01-ledger-group"><b>直接收益</b>' + directGains.map(cy01LedgerRow).join('') + '</div>');
  if(directCosts.length) rows.push('<div class="cy01-ledger-group"><b>明确代价</b>' + directCosts.map(cy01LedgerRow).join('') + '</div>');
  const penalties = Array.isArray(vm.penalties) ? vm.penalties : [];
  if(penalties.length) rows.push('<div class="cy01-ledger-group"><b>承诺违约扣款</b>' + penalties.map(cy01PenaltyRow).join('') + '</div>');
  const periodGains = (vm.period && vm.period.gains) || [];
  const periodCosts = (vm.period && vm.period.costs) || [];
  if(periodGains.length || periodCosts.length) rows.push('<div class="cy01-ledger-group"><b>同期世界变化</b>' + periodGains.concat(periodCosts).map(cy01LedgerRow).join('') + '</div>');
  if(!directGains.length && !directCosts.length && !penalties.length && !periodGains.length && !periodCosts.length){
    rows.push('<div class="cy01-ledger-note">' + (vm.legacy ? '旧版结果仅保留当时摘要，未留下逐项账目。' : '此折没有可核对资源差额。') + '</div>');
  } else {
    rows.push('<div class="cy01-ledger-note">直接项取自选择前后的真实差额；期间项取自时钟推进，并已把已接委托的超时/放弃扣款单列。余额不足时按实际扣除记账。</div>');
  }
  return '<details class="cy01-ledger" data-cy01-ledger="1"><summary>细账 · 逐项核对（' + (directGains.length + directCosts.length + penalties.length + periodGains.length + periodCosts.length) + ' 项）</summary><div class="cy01-ledger-body">' + rows.join('') + '</div></details>';
}
function renderMingTuPage(){
  const mt = D.ensureMingTu(state);
  const res = mt.lastResult;
  let completed = 0;
  try {
    if(window.V34Destiny && typeof window.V34Destiny.sceneCount === 'function'){
      const n = window.V34Destiny.sceneCount(state);
      if(Number.isFinite(n) && n >= 0) completed = n;
    } else if(Array.isArray(mt.book)){
      completed = mt.book.filter(b => (b && b.type) === 'scene').length;
    }
  } catch(_) {}
  const sceneSeq = String(completed + 1);
  const bookHtml = (mt.book||[]).length ? '<details class="v4-mini-card" style="margin-top:8px;padding:8px 10px"><summary class="v4-book-summary">命途手札 · 共 ' + mt.book.length + ' 条记录</summary><div style="margin-top:8px">' + mt.book.slice(0,12).map(b=>'<div class="v4-book-entry"><div class="t">' + (window.V55Story ? window.V55Story.ageLabel({ageMonths:b.ageMonths !== undefined ? b.ageMonths : (b.age||0)*12}) + ' · ' : (b.age?b.age+' 岁 · ':'')) + E(b.title||'') + '</div><div class="c">「' + E((b.choice||'').slice(0,34)) + '」</div><div class="s">' + E(b.summary||(b.text||'').slice(0,40)) + '</div></div>').join('') + '</div></details>' : '';
  const sagaHtml = (window.V57Saga ? V57Saga.mingtuHtml(state) : '') + (window.V7Plot ? V7Plot.mingtuHtml(state) : '');
  const changeHtml = rows => rows && rows.length ? '<section class="v6-change-box" aria-label="本段关键变化"><div class="v6-change-label">本段关键变化</div><div class="v6-change-list">' + rows.map(row => '<span>' + E(row) + '</span>').join('') + '</div></section>' : '';
  if(res){
    const vm = cy01Vm(res);
    const canFree = !(res.passAway || vm.passAway || state.mortalDead);
    return '<div class="v4-page cy01-result-page" data-page="mingtu-result" data-cy01-result="' + E(vm.settlementId || (vm.legacy ? 'legacy' : 'current')) + '">' +
      goalBarHtml() +
      '<div class="v6-page-head"><div class="v4-scene-kicker">' + (completed ? '<span class="v4-scene-seq">第 ' + E(String(completed)) + ' 折</span>' : '') + '<span>此折落幕</span></div><h1 class="v6-scene-title v4-scroll-title">' + E(res.title) + '</h1></div>' +
      '<article class="v6-scene-card cy01-result-card">' +
        cy01SummaryHtml(vm, res) +
        cy01AftermathHtml(vm, res) +
        '<div class="v4-prose">' + proseHtml(res.text) + '</div>' +
        cy01LedgerHtml(vm) +
        '<div class="v6-result-actions v4-result-actions cy01-result-actions">' +
          (res.toBreakBtn || vm.toBreakBtn ? '<button class="btn ink block" data-v4="goBreakNow">前往修行冲击瓶颈</button>' : '') +
          '<button class="btn primary block continue" data-v4="continueLife">' + ((res.passAway || vm.passAway) ? '此生落幕 · 薪火相续' : '继续这段人生 ›') + '</button>' +
          (canFree ? '<button class="btn soft block" data-v4="returnFree">返回自由行动</button>' : '') +
        '</div>' +
      '</article>' +
      bookHtml + sagaHtml +
    '</div>';
        '</div>' +
      '</article>' +
      bookHtml + sagaHtml +
    '</div>';
  }
  const sc = D.currentScene();
  if(!sc) return goalBarHtml() + '<div class="v4-mini-card">命途迷雾暂起，请稍候再试。</div>';
  const opts = (sc.choices||[]).filter(c=>!c.when || c.when(state));
  const sceneChanges = (sc.changes || []).map(row => typeof row === 'string' ? row : (row && row.value ? (row.label ? row.label + '：' + row.value : row.value) : ''));
  return '<div class="v4-page" data-page="mingtu">' +
    goalBarHtml() +
    '<div class="v6-page-head"><div class="v4-scene-kicker">' + (sceneSeq ? '<span class="v4-scene-seq">第 ' + E(sceneSeq) + ' 折</span>' : '') + '<span>' + E(sc.tag||'红尘命途') + '</span></div><h1 class="v6-scene-title v4-scroll-title">' + E(sc.title) + '</h1></div>' +
    '<article class="v6-scene-card">' +
      '<div class="v4-prose">' + proseHtml(typeof sc.text==='function' ? sc.text(state) : sc.text) + '</div>' +
      changeHtml(sceneChanges) +
    '</article>' +
    '<article class="v6-choice-card v4-choice-wrap" id="v4ChoiceBox">' +
      '<div class="v6-choice-head"><b>你要怎么做？</b><span>每一步都会留下后果</span></div>' +
      opts.map((c,i)=>{
        const ok = !c.canRun || c.canRun(state);
        const reason = (!ok && c.canRunNote) ? ' · ' + E(c.canRunNote) : '';
        const metaHtml = choiceMetaHtml(c);
        const noteHtml = reason ? '<div class="v4-choice-note">条件尚不足' + (c.canRunNote ? '：' + E(c.canRunNote) : '') + '</div>' : '';
        return '<button class="v4-choice" data-v4="chooseScene" data-idx="' + i + '" ' + (ok?'':'disabled') + '>' +
          '<div class="v4-choice-top"><span class="v4-choice-dot">' + (['一','二','三','四'][i]||(i+1)) + '</span><div class="v4-choice-label">' + E(c.label) + '</div></div>' +
          metaHtml + noteHtml +
        '</button>';
      }).join('') +
    '</article>' +
    '<button class="v4-jump-choices" id="v4JumpChoices" data-v4="jumpChoices" style="display:none">岔路在前 · 点此抉择 ↓</button>' +
    bookHtml + sagaHtml +
  '</div>';
}
function renderCultV4(){
  const v = S.ensureV34(state);
  const max = qiMax(), pct = Math.min(100, state.qi / max * 100);
  const mode = S.CULT_MODES[v.mode] || S.CULT_MODES.gentle;
  const canBreak = state.qi >= max;
  const star = S.starNow(state);
  const fb = state._lastCultFeedback;
  return `<div class="v4-page" data-page="cult">
    ${lifeBarHtml(true)}
    ${window.__v5TalentStrip ? window.__v5TalentStrip() : ''}
    <section class="v4-qi-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <div class="v4-tiny muted">${E(getRoot().name)} · 功法《${E(TECHNIQUES[state.technique]?.name||'青木引气诀')}》</div>
          <div class="v4-realm-big">${E(realmTitle(state))}</div>
          <div class="v4-tiny muted" style="margin-top:3px">星象「${E(star.name)}」 · 修炼加成 ${(star.cult*100).toFixed(0)}%</div>
        </div>
        <div style="text-align:right"><div style="font-size:22px;font-family:serif;font-weight:700;color:${canBreak?'#a83a2c':'#3e6b58'}">${pct.toFixed(1)}%</div><div class="v4-tiny muted">当前层灵气</div></div>
      </div>
      <div class="v4-bar" style="margin-top:12px"><i style="width:${pct}%"></i></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:#8d8170;margin-top:5px"><span>灵气 ${F(state.qi)} / ${F(max)}</span><span>${canBreak?'灵气已圆满 · 可以冲关！':'修满当前层即可冲击下一层'}</span></div>
    </section>
    <div class="v4-mini-card">
      <div class="v4-mini-head"><div class="v4-mini-title">修行之法</div><span class="v4-tiny muted">每一次吐纳都在消耗寿元</span></div>
      <div class="v4-mode-grid">
        ${Object.values(S.CULT_MODES).map(m=>`<div class="v4-mode-card ${m.id===mode.id?'active':''}" data-v4="setCultMode" data-mode="${m.id}"><b>${m.name}</b><small>${m.months===0.5?'半月':m.months===1?'一月':'一月半'} · ${m.id==='gentle'?'稳健养元':m.id==='surge'?'勇猛易伤':'降魔增悟'}</small></div>`).join('')}
      </div>
      <div class="v4-tiny muted" style="line-height:1.65;margin:4px 0 12px">${mode.desc}。悟性越高，破境时的底气越足。</div>
      ${fb ? `<div class="v4-feedback-box"><b>本次修行 · 历时 ${fb.months} 月</b><p>${E(fb.text)}</p><p style="color:#857b6e;font-size:12px">修为 +${F(fb.gain)}${fb.notes&&fb.notes.length?' · '+E(fb.notes.join('，')):''}</p></div>`:''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
        <button class="btn primary" data-v4="cultStep">${mode.name}</button>
        <button class="btn ${canBreak?'primary':'ink'}" data-v4="openBreakV4" style="${canBreak?'min-height:48px;font-weight:700;box-shadow:0 4px 14px rgba(168,58,44,.25)':''}">${state.layer===9?'渡劫破境':'冲击瓶颈'}${canBreak?' ✦':''}</button>
      </div>
      <div class="v4-row" style="margin-top:9px">
        <button class="v4-sm-btn" data-v4="retreatMonths" data-m="6">闭关半年</button>
        <button class="v4-sm-btn" data-v4="retreatMonths" data-m="12">闭关一年</button>
        <button class="v4-sm-btn" data-v4="retreatMonths" data-m="36">闭关三年</button>
        <button class="v4-sm-btn" data-v4="healCult" style="margin-left:auto">调息疗伤（1月）</button>
      </div>
    </div>
    <div class="v4-stat-strip">
      <div><b>${v.injuries||0}</b><span>经脉暗伤</span></div>
      <div><b>${v.insight||0}</b><span>悟性</span></div>
      <div><b>${state.heartDemon||0}</b><span>心魔值</span></div>
      <div><b>+${Math.min(24,Math.round((v.insight||0)*0.4))}%</b><span>悟性破境加成</span></div>
    </div>
    ${((v.injuries||0)>0 || state.heartDemon>15)?`<div class="v4-tiny muted" style="margin:-4px 2px 12px;line-height:1.6">提示：暗伤与心魔会降低破境成功率——「调息疗伤」与「坐忘悟道」可化解。</div>`:''}
    <div class="v4-mini-card">
      <div class="v4-mini-head"><div class="v4-mini-title">已学功法</div><span class="v4-tiny muted">切换主修改变灵气属性</span></div>
      ${(state.techniques||['qingmu']).map(tid=>{const t=TECHNIQUES[tid]; if(!t)return ''; return `<div class="v4-row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid #f1ece3"><div><b style="font-size:13.5px">${E(t.name)}</b> <span class="v4-tiny muted">修炼×${t.qi} 攻×${t.atk}</span></div>${state.technique===tid?'<span class="v4-chip green" style="margin:0">主修中</span>':`<button class="v4-sm-btn" data-v4="switchTech" data-id="${tid}">改修</button>`}</div>`;}).join('')}
    </div>
    ${state.flags?.knowBurnLife ? `<div class="v4-mini-card" style="border-color:#d5b8c9;background:#fcf7fa">
      <div class="v4-mini-head"><div class="v4-mini-title" style="color:#7a2d57">禁术 · 噬元燃寿诀</div><span class="v4-chip red" style="margin:0">逆天而行</span></div>
      <p class="v4-tiny" style="color:#65485b;line-height:1.75">燃烧 5 年阳寿换取磅礴魔功真元：修为暴涨 88%、永久攻击 +12，但心魔 +14。寿元将尽时慎用！</p>
      <button class="btn block" data-v4="burnLifeArt" style="background:#4b1f39!important;color:#fcebf5!important;border-color:#4b1f39!important">燃寿 5 年 · 强行吞噬修为</button>
    </div>`:''}
    ${D.isUnlocked('ming') ? `<div class="v4-mini-card"><div class="v4-mini-head"><div class="v4-mini-title">命盘星象与运势</div><button class="v4-sm-btn" data-v4="openFeature" data-fid="ming">查看命盘 ›</button></div><div class="v4-tiny muted">${E(star.name)}当值：${E(star.desc)}</div></div>`:''}
  </div>`;
}
function featureBadge(fid){
  if(window.__v5FeatureBadge){ try{ const b = window.__v5FeatureBadge(fid); if(b) return b; }catch(_){} }
  const v = state.v34 || {};
  switch(fid){
    case 'alchemy': return (v.alchemyCount||0)>0 ? `已炼丹 ${v.alchemyCount}` : '';
    case 'farm': {
      const plots = v.plots||[]; let ready = 0;
      plots.forEach(p=>{ const pr = S.plotProgress(p); if(pr && pr.ready) ready++; });
      return ready>0 ? `${ready} 畦可收` : '';
    }
    case 'bounty': return (v.activeBounties||[]).length ? `${v.activeBounties.length} 单在手` : '';
    case 'people': {
      let w = 0;
      (state.npcs||[]).forEach(n=>{ if(n.alive && S.getWishFor(n) && ((state.partners||[]).includes(n.id)||(state.disciples||[]).includes(n.id)||n.storyKey||(n.favor||0)>=25)) w++; });
      return w>0 ? `${w} 人心愿` : '';
    }
    case 'market': return v.tradeLv ? `Lv.${v.tradeLv}` : '';
    case 'exploreSecret': return countBag('lifePill')>0 ? `延寿丹 ${countBag('lifePill')}` : '';
    default: return '';
  }
}
function renderRenjianV4(){
  const defs = D.FEATURE_DEFS.filter(f=>{
    if(!D.isUnlocked(f.id)) return false;
    if(f.id === 'forbidden') return !!(window.V6Discovery && V6Discovery.isFound(state, 'dungeon'));
    return true;
  });
  const locked = [];
  const cats = ['行旅','洞府','百艺','百业','人情','修行'];
  let groupsHtml = '';
  cats.forEach(cat=>{
    const list = defs.filter(f=>f.cat===cat);
    if(!list.length) return;
    groupsHtml += `<div class="v4-cat-title">${E(cat)}</div><div class="v4-hub-grid">${list.map(f=>{
      const u = (state.unlock40[f.id]||{});
      const badge = featureBadge(f.id);
      const discoveredDungeon = f.id === 'forbidden' && window.V6Discovery && V6Discovery.isFound(state,'dungeon');
      const shownName = discoveredDungeon ? '万象秘境' : f.name;
      const shownGlyph = discoveredDungeon ? '境' : f.glyph;
      const shownVia = discoveredDungeon ? '第一次踏进活地宫' : (u.via||'自由入世');
      return `<button class="v4-hub-card" data-v4="openFeature" data-fid="${f.id}" data-feature-card="${f.id}">
        ${badge?`<span class="v4-hub-badge ${/心愿|可收/.test(badge)?'':'gold'}">${E(badge)}</span>`:''}
        <div class="v4-hub-glyph">${E(shownGlyph)}</div>
        <div class="v4-hub-name">${E(shownName)}</div>
        <div class="v4-hub-sub">缘起：${E(shownVia)}</div>
      </button>`;
    }).join('')}</div>`;
  });
  return `<div class="v4-page" data-page="renjian">
    ${lifeBarHtml(true)}
    ${groupsHtml}
  </div>`;
}
function renderBagV4(){
  const v = S.ensureV34(state);
  const pills = Object.keys(PILLS).filter(id=>countBag(id)>0);
  const mats = Object.keys(MATS).filter(id=>countBag(id)>0);
  const eqs = state.bagEquips||[];
  const slotName = {weapon:'兵刃',robe:'法衣',accessory:'配饰'};
  return `<div class="v4-page" data-page="bag">
    ${lifeBarHtml(true)}
    <div class="v4-stat-strip" style="margin-bottom:14px">
      <div><b>${F(state.stones)}</b><span>灵石</span></div>
      <div><b>${F(stats().power)}</b><span>战力</span></div>
      <div><b>${stats().atk}</b><span>攻击</span></div>
      <div><b>${stats().maxHp}</b><span>气血上限</span></div>
    </div>
    <div class="v4-mini-card" style="background:linear-gradient(120deg,#fffaf0,#f7efe0);border-color:#e5cfa0">
      <div class="v4-mini-head"><div class="v4-mini-title">📖 我这一生 · 真人真事写成书</div></div>
      <p class="v4-tiny" style="color:#75623f;line-height:1.7;margin-bottom:10px">你走过的每一段剧情、爱过的每一个人、渡过的每一次劫，都已写成一部属于你的修仙小说。</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="btn soft" data-v4="sagaNovel">阅读小说正传</button>
        <button class="btn soft" data-v4="sagaPoster">人生长卷海报</button>
      </div>
      <button class="btn primary block" style="margin-top:8px;width:100%" data-v4="sagaReward">🍵 若合你心意，请作者喝杯茶</button>
    </div>
    <div class="v4-cat-title">丹药囊</div>
    ${pills.length ? pills.map(id=>{const p=PILLS[id];return `<div class="v4-list-item"><div class="v4-glyph">${E(p.glyph)}</div><div style="flex:1;min-width:0"><b style="font-size:14.5px">${E(p.name)} ×${countBag(id)}</b><div class="v4-tiny muted" style="margin-top:3px">${E(p.desc)}</div></div>${p.use==='break'?'<span class="v4-tiny muted" style="align-self:center">破境时用</span>':`<button class="v4-sm-btn ink" data-v4="usePillBag" data-id="${id}">服用</button>`}</div>`;}).join('') : `<div class="v4-callout">丹药囊空空如也${D.isUnlocked('alchemy')?'，去「人间 → 丹房炼丹」自己开炉吧':'，跟随命途的故事寻得丹方吧'}。</div>`}
    ${(state.lifePills||0)>0?`<div class="v4-list-item" style="border-color:#d9b468;background:#fff9ea"><div class="v4-glyph" style="color:#8a5d12">胚</div><div style="flex:1"><b>延寿丹胚 ×${state.lifePills}</b><div class="v4-tiny muted">奇遇所得的灵药半成品，可直接炼化成延寿丹服用</div></div><button class="v4-sm-btn primary" data-v4="refineLifeEmbryo">炼化服用</button></div>`:''}
    <div class="v4-cat-title">身上法器与备用</div>
    <div class="v4-mini-card">
      ${['weapon','robe','accessory'].map(slot=>{
        const u = (state.equips||{})[slot], it = eqs.find(x=>x.uid===u), t = it && EQUIP_TEMPLATES[it.itemId];
        return `<div class="v4-row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid #f2ede3"><span class="v4-tiny muted">${slotName[slot]}</span><span style="font-size:13px;font-weight:600">${t?E(t.name):'空'}</span>${it?`<button class="v4-sm-btn" data-v4="unequipBag" data-slot="${slot}">卸下</button>`:''}</div>`;
      }).join('')}
      ${eqs.filter(x=>!Object.values(state.equips||{}).includes(x.uid)).map(it=>{const t=EQUIP_TEMPLATES[it.itemId]; if(!t)return ''; return `<div class="v4-row" style="justify-content:space-between;padding:8px 0"><div><b style="font-size:13.5px">${E(t.name)}</b><div class="v4-tiny muted">${E(t.desc)}</div></div><button class="v4-sm-btn primary" data-v4="equipBag" data-uid="${it.uid}">穿戴</button></div>`;}).join('')}
    </div>
    <div class="v4-cat-title">天材地宝</div>
    <div class="v4-mini-card">
      ${mats.length ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${mats.map(id=>`<div class="v4-row" style="background:#f7f3ea;padding:8px 10px;border-radius:9px;justify-content:space-between"><span style="font-size:13px">${E(MATS[id].name)}</span><b style="font-family:serif;color:#8b3a2d">×${countBag(id)}</b></div>`).join('')}</div>`:'<div class="v4-tiny muted">背包里还没有采集到灵材。</div>'}
    </div>
    <div class="v4-mini-card">
      <div class="v4-mini-head"><div class="v4-mini-title">人生与设置</div></div>
      <div class="v4-row"><button class="v4-sm-btn" data-v4="openSettingsV4">设置 / 存档备份</button><button class="v4-sm-btn" data-v4="newLifeConfirm">另开新人生</button><button class="v4-sm-btn" data-v4="sagaShare">复制分享文案</button></div>
    </div>
  </div>`;
}
/* ==================== 三、框架渲染接管 ==================== */
const _renderHeaderOrigV4 = window.renderHeader;
const _renderGameOrigV4 = window.renderGame;
const _renderNavOrigV4 = window.renderNav;
function renderGameV4Core(){
  if(!state || !state.created || !state.mortalV4){
    document.body.classList.remove('v4-on');
    return _renderGameOrigV4 ? _renderGameOrigV4() : undefined;
  }
  document.body.classList.add('v4-on');
  document.body.classList.remove('v321-prestart');
  S.ensureV34(state);
  window.renderHeader();
  window.renderNav();
  const main = document.getElementById('appMain');
  if(!main) return;
  if(currentTab === 'cult') main.innerHTML = renderCultV4();
  else if(currentTab === 'renjian' && hasRenjian()) main.innerHTML = renderRenjianV4();
  else if(currentTab === 'bag') main.innerHTML = renderBagV4();
  else { currentTab = 'mingtu'; main.innerHTML = renderMingTuPage(); }
  try { sessionStorage.setItem('cy_v4_tab', currentTab); } catch(_){}
  setTimeout(()=>{
    if(!isV4()) return;
    document.querySelectorAll('#appMain > .v33-quick-grid, #appMain > .v3-free-card, #appMain > .v33-saga-heart-card, #appMain .v32-nav-assist, #appMain .v32-fold-btn, #appMain .v32-expand-btn').forEach(el=>el.remove());
  }, 60);
  setupChoiceJump();
  if(state.mortalDead && !window.__v4DeathModalOpen && Date.now() - lastMortalDeadPrompt > 2500){
    lastMortalDeadPrompt = Date.now();
    setTimeout(()=>{ if(state && state.mortalDead && isV4()) V3.openV4DeathModal(); }, 60);
  }
  return main;
}
let _choiceObserverV4 = null;
function setupChoiceJump(){
  const main = document.getElementById('appMain');
  const box = document.getElementById('v4ChoiceBox');
  const btn = document.getElementById('v4JumpChoices');
  if(_choiceObserverV4){ try{ _choiceObserverV4.disconnect(); }catch(_){} _choiceObserverV4 = null; }
  if(!main || !box || !btn) return;
  const check = ()=>{
    if(!document.body.contains(box) || !document.body.contains(btn)){ main.removeEventListener('scroll', check); return; }
    const br = box.getBoundingClientRect(), mr = main.getBoundingClientRect();
    // 选项框顶部尚未进入「底部栏上方 160px」安全区时，显示引导签
    btn.style.display = br.top > (mr.bottom - 120) ? 'block' : 'none';
  };
  main.addEventListener('scroll', check, {passive:true});
  window.addEventListener('resize', check, {passive:true, once:true});
  check();
  setTimeout(check, 50);
  setTimeout(check, 160);
}
window.__v4RestoreRender = function(){
  window.__v4RenderCore = renderGameV4Core;
  window.renderGame = renderGameV4Core;
  try { renderGame = window.renderGame; } catch(_){}
};
window.__v4RestoreRender();
// 拦截旧版「功能大全」「旧页跳转」「旧炼丹/闭关」入口，保证玩法只随剧情解锁
function openHubBlockedInV4(){
  if(!isV4()) return false;
  toast(hasRenjian() ? '人间百艺已随因缘展开，请从底栏「人间」进入' : '人间百艺尚未结缘，先把眼前这段命途走下去');
  return true;
}
try {
  const prevHub = window.openFeatureHub32;
  window.openFeatureHub32 = function(){ if(openHubBlockedInV4()) return; return prevHub ? prevHub.apply(this, arguments) : undefined; };
  window.openV31Hub = window.openFeatureHub32;
  if(window.V3 && V3.v32) V3.v32.openFeatureHub32 = window.openFeatureHub32;
  if(window.V3) V3.openV31Hub = window.openFeatureHub32;
  try { openFeatureHub32 = window.openFeatureHub32; } catch(_){}
  try { openV31Hub = window.openFeatureHub32; } catch(_){}
} catch(_){}
if(window.V3 && V3.v32 && typeof V3.v32.runFeature32 === 'function'){
  V3.v32.runFeature32 = function(){
    if(isV4()){ openHubBlockedInV4(); return false; }
    return window.__v32RunFeatureOrig ? window.__v32RunFeatureOrig.apply(this, arguments) : false;
  };
}
document.addEventListener('click', function(ev){
  if(!isV4()) return;
  const t = ev.target;
  if(!t || !t.closest) return;
  const bad = t.closest('[data-v32="openHub32"], [data-v32="runFeature"], [data-v31="openHub"], [data-nav]');
  if(!bad) return;
  if(bad.dataset.nav){
    const nt = bad.dataset.nav;
    if(!activeNavTabs().some(t => t.id === nt)){
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      return;
    }
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    try { sessionStorage.setItem('cy_v4_tab', nt); } catch(_){}
    currentTab = nt;
    if(isV4()){ try { window.__v4RestoreRender(); } catch(_){} }
    renderGame();
    return;
  }
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  openHubBlockedInV4();
}, true);
window.renderHeader = function(){
  if(!isV4()){
    try { _renderHeaderOrigV4 && _renderHeaderOrigV4(); } catch(_){}
    return;
  }
  const st = stats();
  state.hp = Math.max(0, Math.min(st.maxHp, state.hp)); state.mp = Math.max(0, Math.min(st.maxMp, state.mp));
  const bs = document.getElementById('brandSub');
  if(bs) bs.textContent = state.name + ' · ' + realmTitle(state) + ' · 余寿 ' + (D.isEternalLife(state)?'∞':(Math.floor(D.effectiveRemainYears(state)*10)/10)+'年');
  const sw = document.getElementById('stoneVal'); if(sw) sw.textContent = F(state.stones);
  const ew = document.getElementById('energyVal'); if(ew) ew.textContent = Math.floor(state.energy||100)+'/100';
  const pw = document.getElementById('powerVal'); if(pw) pw.textContent = F(st.power);
  const hpw = document.getElementById('hpMini'); if(hpw) hpw.style.width = (state.hp/st.maxHp*100)+'%';
  const mpw = document.getElementById('mpMini'); if(mpw) mpw.style.width = (state.mp/st.maxMp*100)+'%';
  const sbt = document.getElementById('soundBtn'); if(sbt && typeof soundIcon === 'function') sbt.innerHTML = soundIcon(state.soundOn!==false);
};
window.renderNav = function(){
  if(!isV4()){ try{ _renderNavOrigV4 && _renderNavOrigV4(); }catch(_){} return; }
  const nav = document.getElementById('bottomNav'); if(!nav) return;
  const tabs = activeNavTabs();
  const ids = tabs.map(t=>t.id);
  if(!ids.includes(currentTab)) currentTab = 'mingtu';
  nav.innerHTML = tabs.map(t=>'<button class="nav-btn '+(currentTab===t.id?'active':'')+'" data-nav="'+t.id+'" aria-current="'+(currentTab===t.id?'page':'false')+'"><span class="nav-v4-glyph">'+t.glyph+'</span><span>'+t.name+'</span></button>').join('');
  nav.style.gridTemplateColumns = 'repeat(' + tabs.length + ',1fr)';
};
try { renderHeader = window.renderHeader; renderNav = window.renderNav; } catch(_){}
V3.openLifespanModal = function(){ if(V3.openV4DeathModal) V3.openV4DeathModal(); };
window.openLifespanModal = V3.openLifespanModal;
function feedbackHtmlBox(){
  const fb = openFeatureFeedbackV4;
  if(!fb) return '';
  const goBtn = fb.readyNow ? '<button class="btn primary block" style="margin-top:10px;width:100%;min-height:44px" data-v4="goMingTuNow">立即去「命途」做这段抉择 ›</button>' : '';
  return '<div class="v4-feedback-box"><b>' + E(fb.title||'此行回响') + '</b>' + proseHtml(fb.text) + goBtn + '</div>';
}
function openBreakModalV4(){
  if(state.qi < qiMax()){ toast('灵气尚未圆满，继续吐纳积攒修为吧'); return; }
  const v = S.ensureV34(state), major = state.layer === 9;
  const nextName = major ? REALMS[Math.min(REALMS.length-1, state.realm+1)].name + ' 1 层' : REALMS[state.realm].name + (state.layer+1) + ' 层';
  const plans = [
    {id:'steady', title:'稳扎道基', tag:'成功率 +6% · 成功后寿元上限 +3 年', risk:'耗时小境 3 月 / 大境 8 月，道基扎实不易留下暗伤'},
    {id:'pill', title:'借丹冲关', tag:'成功率 +22% · 消耗破境丹 ×1', risk:'现有破境丹 ' + countBag('foundationPill') + ' 枚（丹胚可代）· 耗时小境 2 月 / 大境 6 月'},
    {id:'burnLife', title:'燃寿强破', tag:'成功率 +36% · 额外烧去 12% 剩余寿元', risk:'极其凶险！若冲关失败后寿元见底，将当场坐化！', danger:true}
  ];
  openModal('<div class="modal-head"><h2>' + (major?'渡劫破境':'冲击瓶颈') + ' · 抉择破境之策</h2><button class="icon-btn" data-close="1">✕</button></div>' +
    '<div class="modal-body">' +
      '<div class="v4-callout">当前境界：<b>' + E(realmTitle(state)) + '</b> → 目标：<b>' + E(nextName) + '</b><br>悟性加成 +' + (Math.round((v.insight||0)*0.4*10)/10) + '% · 暗伤惩罚 -' + ((v.injuries||0)*2.5) + '%' + (state._tribBonus?' · 奇遇加护 +'+Math.round(state._tribBonus*100)+'%':'') + (major?'<br><b>大境界天劫</b>：九霄雷云汇聚，失败折损较大，建议备足寿元或丹药！':'') + '</div>' +
      '<div class="v4-stack">' + plans.map(p=>{
        const info = S.breakPlanInfo(p.id);
        const disabled = p.id==='pill' && countBag('foundationPill')<1 && (state.lifePills||0)<1;
        return '<div class="v4-mini-card" style="margin-bottom:0;' + (p.danger?'border-color:#e5c3bd;background:#fff8f6;':'') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><b class="v4-serif" style="font-size:17px;color:' + (p.danger?'#a32c20':'#2c251d') + '">' + p.title + '</b><span style="font-family:serif;font-size:23px;font-weight:700;color:' + (p.danger?'#a32c20':'#3d6f5c') + '">' + Math.round(info.chance*100) + '%</span></div>' +
          '<div class="v4-tiny" style="color:#7b5e3b;margin:3px 0;font-weight:600">' + E(p.tag) + '</div>' +
          '<div class="v4-tiny muted" style="line-height:1.6">' + E(p.risk) + '<br>破境耗时：' + info.months + ' 个月寿元' + (p.id==='burnLife'?'（另加燃寿）':'') + '</div>' +
          '<button class="btn ' + (p.danger?'':'primary') + ' block" style="margin-top:10px;width:100%;' + (p.danger?'background:#8f2b22!important;border-color:#8f2b22!important;color:#fff!important;':'') + '" data-v4="doBreak" data-plan="' + p.id + '" ' + (disabled?'disabled':'') + '>' + (disabled?'缺少破境丹':p.title+' · 开始冲关') + '</button></div>';
      }).join('') + '</div></div>', true);
}
function openFeatureV4(fid, keepFeedback){
  currentPanelV4 = fid;
  if(!keepFeedback) openFeatureFeedbackV4 = null;
  S.ensureV34(state);
  const def = D.FEATURE_DEFS.find(f=>f.id===fid);
  if(isV4() && def && !D.isUnlocked(fid, state)){ toast('「' + def.name + '」尚未结缘，先在命途里走到它面前'); return; }
  let body = '';
  try { body = renderFeatureBody(fid); } catch(e){ console.error(e); body = '<div class="v4-callout">此处机缘暂时云雾缭绕，请稍后再试。</div>'; }
  openModal('<div class="modal-head"><h2>' + E(def.glyph) + ' · ' + E(def.name) + '</h2><button class="icon-btn" data-close="1" aria-label="返回人间">✕</button></div>' +
    '<div class="modal-body" data-panel="' + fid + '">' + feedbackHtmlBox() +
      '<div class="v4-tiny muted" style="margin-bottom:10px">缘起：' + E((state.unlock40[fid]||{}).via||'自由入世') + ' · ' + (D.isEternalLife(state)?'寿元自在':((state.realm||0)>=9?'纪元劫期 ':'余寿 ') + (Math.round(D.effectiveRemainYears(state)*10)/10)+' 年') + '</div>' + body +
    '</div><div class="modal-foot"><button class="btn block" data-close="1">收起此卷 · 返回</button></div>', false);
  try { window.renderHeader(); } catch(_){}
  if(state.mortalDead) closeModal();
}
function renderFeatureBody(fid){
  if(window.__v5RenderFeatureBody){ try{ const h = window.__v5RenderFeatureBody(fid); if(h) return h; }catch(e){ console.warn('v5 panel', e); } }
  const v = S.ensureV34(state);
  switch(fid){
    case 'travel': {
      if(window.V54World){ window.V54World.openV54Panel('atlas'); return ''; }
      break;
    }
    case 'explore': {
      const loc = V3.getLoc(state.currentLoc)||{name:'青溪城',danger:1,desc:''};
      const prep = v.battlePrep || {mainArt:'', offhand:'', elixir:''};
      const mainNames = {'':'无（纯靠临场）', sword:'御剑宝术 · 剑意 +2', body:'圣体拳意 · 气血战意 +3', devour:'吞灵诀 · 掠夺印记 +2', array:'符阵手札 · 自带符阵 1 重'};
      const offNames = {'':'赤手空拳', qingfeng:'青锋剑 · 攻击 +8%', xuanwu:'玄武盾 · 开局减伤盾', danding:'宝鼎护符 · 每击回血 3%'};
      const elNames = {'':'不服秘药', qiPill:'聚灵丹引 · 回满灵力', healPill:'回春丹引 · 回合回血', blood:'赤血芝药引 · 攻击 +12%（心魔+3）'};
      return '<div class="v4-mini-card"><div class="v4-mini-title">身在 ' + E(loc.name) + '</div><div class="v4-tiny muted" style="margin-top:4px">此地凶险度 ' + (loc.danger||1) + ' 级 · ' + E(loc.desc||'山川风物，自有人间故事。') + '</div>' +
        '<div class="v4-stack" style="margin-top:12px">' +
          '<button class="v4-heat-btn" data-v4="expAct" data-act="gather"><span class="v4-glyph-mini">采</span><span style="flex:1;text-align:left"><b>入山采药寻矿（1 月）</b><small>收获青灵草/赤血芝/玄铁，偶有意外之财</small></span></button>' +
          '<button class="v4-heat-btn" data-v4="expAct" data-act="visit"><span class="v4-glyph-mini">茶</span><span style="flex:1;text-align:left"><b>茶肆寻访奇闻（10 灵石 · 1 月）</b><small>结识江湖朋友，或引出新的命途故事</small></span></button>' +
          '<button class="v4-heat-btn" data-v4="expAct" data-act="hunt"><span class="v4-glyph-mini">斗</span><span style="flex:1;text-align:left"><b>深入险地猎妖（流派策略战）</b><small>战意、剑意、印记、符阵四种「势」由天赋与布势决定</small></span></button>' +
          '<button class="v4-heat-btn" data-v4="bossTrial" style="border-color:#d5b17b;background:#fff8eb"><span class="v4-glyph-mini" style="background:#f3e2c2">煞</span><span style="flex:1;text-align:left"><b>三阶段太古魔神试炼（Boss 战）</b><small>体验破招窗口、流派克制与阶段转换</small></span></button>' +
        '</div></div>' +
        '<div class="v4-mini-card"><div class="v4-mini-head" style="margin-bottom:4px"><div class="v4-mini-title">战前布势 · 宝术与神兵丹引</div><span class="v4-tiny muted">点击切换</span></div>' +
          '<div class="v4-tiny muted" style="margin-bottom:8px;line-height:1.6">开战后不可更换。流派由你的天赋自动感应，也可点下方按钮指定演练流派。</div>' +
          '<div class="v4-stack">' +
            '<button class="v4-heat-btn" data-v4="cyclePrep" data-kind="mainArt"><span class="v4-glyph-mini">主</span><span style="flex:1;text-align:left"><b>本命宝术：' + E(mainNames[prep.mainArt] || mainNames['']) + '</b><small>点击换一件主手宝术 ›</small></span></button>' +
            '<button class="v4-heat-btn" data-v4="cyclePrep" data-kind="offhand"><span class="v4-glyph-mini">副</span><span style="flex:1;text-align:left"><b>随身兵甲：' + E(offNames[prep.offhand] || offNames['']) + '</b><small>点击换一件副手神兵 ›</small></span></button>' +
            '<button class="v4-heat-btn" data-v4="cyclePrep" data-kind="elixir"><span class="v4-glyph-mini">引</span><span style="flex:1;text-align:left"><b>秘药丹引：' + E(elNames[prep.elixir] || elNames['']) + '</b><small>点击换一份秘药丹引 ›</small></span></button>' +
          '</div>' +
          '<div class="v4-row" style="margin-top:8px;gap:5px">' + [['auto','随天赋'],['body','圣体'],['devour','吞噬'],['sword','剑修'],['array','道术']].map(x=>'<button class="v4-sm-btn ' + ((v.battleStyle||'auto')===x[0]?'primary':'') + '" data-v4="pickBattleStyle" data-style="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
        '</div>' +
        '<button class="btn soft block" data-v4="openFeature" data-fid="travel">打开「山河舆图」前往其他城池 ›</button>';
    }
    case 'travel': {
      const locs = V3.data && V3.data.LOCATIONS_V3 ? V3.data.LOCATIONS_V3 : [];
      const cur = V3.getLoc(state.currentLoc);
      return '<div class="v4-callout">远行最昂贵的代价是寿元：跨州赶路往往需要数月到一年光阴。越凶险的地方，越藏着未解的奇遇。</div>' +
        '<div class="v4-tiny muted" style="margin-bottom:8px">当前所在：' + E(cur?cur.name:'') + '</div>' +
        (locs.slice(0,45).map(l=>{
          let months = 3;
          try{ const r = V3.routeInfo(state.currentLoc, l.id); if(r) months = r.months; }catch(_){}
          return '<div class="v4-list-item" style="align-items:center"><div style="flex:1"><b style="font-size:14px">' + E(l.name) + '</b>' + (l.id===state.currentLoc?' <span class="v4-chip green" style="margin:0;padding:1px 7px">在此</span>':'') + '<div class="v4-tiny muted">凶险 ' + (l.danger||1) + ' · 路途约 ' + months + ' 月</div></div>' + (l.id!==state.currentLoc?'<button class="v4-sm-btn primary" data-v4="travelGoV4" data-loc="' + E(l.id) + '">启程</button>':'') + '</div>';
        }).join('') || '<div class="v4-callout">舆图正在绘制中……可先通过「命途」远行。</div>');
    }
    case 'alchemy': {
      const upCost = Math.round(110 * Math.pow(v.furnaceLv, 1.5));
      return '<div class="v4-mini-card"><div class="v4-row" style="justify-content:space-between"><div><div class="v4-mini-title">青铜八卦炉 · Lv.' + v.furnaceLv + '</div><div class="v4-tiny muted">累计开炉 ' + (v.alchemyCount||0) + ' 次 · 丹纹极品 ' + (v.topPills||0) + ' 炉 · 火候心得 +' + (v.alchBonus||0) + '</div></div><button class="v4-sm-btn ink" data-v4="upgradeFurnace" ' + (v.furnaceLv>=10?'disabled':'') + '>升级（' + upCost + ' 灵石）</button></div></div>' +
        ((state.lifePills||0)>0?'<div class="v4-callout">你有 ' + state.lifePills + ' 枚延寿丹胚！可直接炼化延寿。 <button class="v4-sm-btn primary" data-v4="refineLifeEmbryo" style="margin-left:6px">炼化 1 枚延寿</button></div>':'') +
        S.RECIPES_V4.map(r=>{
          const can = S.canRefineRecipe(r);
          const costStr = Object.entries(r.cost).map(([k,n])=>MATS[k].name + ' ' + countBag(k) + '/' + n).join(' · ');
          return '<div class="v4-npc-card"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:15.5px" class="v4-serif">' + E(PILLS[r.out].name) + '</b><span class="v4-chip ' + (r.life?'gold':'green') + '" style="margin:0">成丹 ×' + r.n + ' 起</span></div>' +
            '<div class="v4-tiny" style="margin:6px 0;color:' + (can.ok?'#4d6b5b':'#b04134') + ';font-weight:600">' + E(costStr) + '</div>' +
            '<div class="v4-tiny muted" style="line-height:1.6">' + E(r.hint) + '</div>' +
            '<div class="v4-row" style="margin-top:9px;justify-content:space-between"><span class="v4-tiny muted">耗 1 月寿元 + 三候火候</span><button class="v4-sm-btn ' + (can.ok?'primary':'') + '" data-v4="alchStart" data-id="' + r.id + '" ' + (can.ok?'':'disabled') + '>' + (can.ok?'开炉炼丹':'材料不足') + '</button></div></div>';
        }).join('');
    }
    case 'customCraft': {
      const tv = v.talismans||{heart:0,qi:0};
      return '<div class="v4-callout">匠人手中无闲物。画符与炼器虽不直接提升境界，却能护住道心、永久提升修炼速度与战力。</div>' +
        '<div class="v4-npc-card"><b>镇心清灵符</b><div class="v4-tiny" style="color:#7c5b2b;margin:4px 0">玄铁 1 + 灵石 10 · 历时 1 月</div><div class="v4-tiny muted">护住神魂灵台（现有 ' + (tv.heart||0) + ' 张）</div><div class="v4-row" style="margin-top:8px"><button class="v4-sm-btn primary" data-v4="craftV4" data-kind="talismanHeart" data-mode="safe">朱砂稳画（88% 成符）</button><button class="v4-sm-btn ink" data-v4="craftV4" data-kind="talismanHeart" data-mode="bold">一气呵成</button></div></div>' +
        '<div class="v4-npc-card"><b>聚灵纳气符</b><div class="v4-tiny" style="color:#7c5b2b;margin:4px 0">青灵草 2 + 灵石 15 · 历时 1 月</div><div class="v4-tiny muted">每张使修炼速度 +10%（当前 ' + (tv.qi||0) + '/3 张生效）</div><button class="v4-sm-btn primary" data-v4="craftV4" data-kind="talismanQi" data-mode="safe" style="margin-top:8px">开坛画聚灵符</button></div>' +
        '<div class="v4-npc-card"><b>百炼玄铁剑胚</b><div class="v4-tiny" style="color:#7c5b2b;margin:4px 0">玄铁 4 · 历时 1 月</div><div class="v4-tiny muted">亲手锻打兵刃，永久提升攻击（额外攻击 +' + (state.permaAtk||0) + '）</div><div class="v4-row" style="margin-top:8px"><button class="v4-sm-btn" data-v4="craftV4" data-kind="temper" data-mode="safe">稳锤细锻（+9 攻）</button><button class="v4-sm-btn primary" data-v4="craftV4" data-kind="temper" data-mode="bold">千锤猛火（+14~24 攻）</button></div></div>';
    }
    case 'farm': {
      return '<div class="v4-callout">灵田讲究天时月令，不看现实秒表——修炼、剧情或出门历练推进岁月时，灵药都在悄悄生长。</div>' +
        v.plots.map((p,i)=>{
          const pr = S.plotProgress(p);
          if(!p.crop) return '<div class="v4-npc-card"><b>第 ' + (i+1) + ' 畦灵田 · 空</b><div class="v4-tiny muted" style="margin:5px 0 8px">择一种灵药播下（播种耗时半月）：</div><div class="v4-row">' + S.CROPS.map(c=>'<button class="v4-sm-btn" data-v4="plantCrop" data-slot="' + i + '" data-crop="' + c.id + '" ' + (state.stones<c.seedCost?'disabled':'') + '>种' + c.name + '（' + c.seedCost + '石/' + c.months + '月）</button>').join('') + '</div></div>';
          const crop = S.CROPS.find(c=>c.id===p.crop);
          return '<div class="v4-npc-card" style="' + (pr.ready?'border-color:#9bc6ae;background:#f6fbf8;':'') + '"><div class="v4-row" style="justify-content:space-between"><b>' + E(crop.name) + '</b><span class="v4-chip ' + (pr.ready?'green':'') + '" style="margin:0">' + (pr.ready?'已成熟可收':'生长 '+pr.pct+'%') + '</span></div>' +
            '<div class="v4-bar" style="margin:8px 0"><i style="width:' + pr.pct + '%"></i></div>' +
            '<div class="v4-tiny muted">' + (pr.ready?'药香扑鼻，正是采摘好时候！':'还需约 ' + pr.left + ' 个月自然成熟（已细心照料 ' + p.tended + ' 次）') + '</div>' +
            '<div class="v4-row" style="margin-top:9px">' + (pr.ready?'<button class="v4-sm-btn primary" data-v4="harvestCrop" data-slot="' + i + '">收获灵药（半月）</button>':'<button class="v4-sm-btn" data-v4="tendCrop" data-slot="' + i + '">除草浇灌（1 月 · 加速增产）</button>') + '</div></div>';
        }).join('');
    }
    case 'garden': {
      return '<div class="v4-callout">这里种的不是用来卖钱的凡草，而是与你一同呼吸的「灵植」。花开一次需要数月甚至一年守候，也正因如此，岁月才有了盼头。</div>' +
        v.garden.map((g,i)=>{
          if(!g) return '<div class="v4-npc-card"><b>园圃第 ' + (i+1) + ' 席</b><div class="v4-row" style="margin-top:8px">' + S.GARDEN_PLANTS.map(p=>'<button class="v4-sm-btn" data-v4="plantGarden" data-slot="' + i + '" data-pid="' + p.id + '" ' + (state.stones<p.cost?'disabled':'') + '>' + p.name + '（' + p.cost + '石）</button>').join('') + '</div></div>';
          const def = S.GARDEN_PLANTS.find(x=>x.id===g.id);
          const cycles = Math.floor(((state.worldMonths||1) - g.plantedAt) / def.cycle);
          const ready = cycles > (g.harvests||0);
          return '<div class="v4-npc-card"><div class="v4-row" style="justify-content:space-between"><b>' + E(def.name) + '</b><span class="v4-chip ' + (ready?'green':'') + '" style="margin:0">' + (ready?'可以采撷':'生长期') + '</span></div><div class="v4-tiny muted" style="margin:5px 0">' + E(def.desc) + ' · 周期 ' + def.cycle + ' 个月（已采 ' + (g.harvests||0) + ' 次）</div><button class="v4-sm-btn ' + (ready?'primary':'') + '" data-v4="tendGarden" data-slot="' + i + '" ' + (ready?'':'disabled') + '>' + (ready?'采撷 / 赏花悟道':'尚未成熟') + '</button></div>';
        }).join('');
    }
    case 'pet': {
      const bond = Math.min(100, Math.round((v.petBond||0)/2));
      return '<div class="v4-mini-card" style="background:linear-gradient(135deg,#fffdf9,#f8f4ea)"><div style="display:flex;gap:14px;align-items:center">' +
        '<div style="width:64px;height:64px;border-radius:50%;background:#fff;border:2px solid #e4d5b8;display:flex;align-items:center;justify-content:center;font-size:34px">🦊</div>' +
        '<div style="flex:1"><div class="v4-mini-title">灵狐 · 阿白 <span class="v4-chip gold" style="margin:0 0 0 4px">Lv.' + (v.petLevel||1) + '</span></div><div class="v4-tiny muted" style="margin-top:4px">羁绊 ' + (v.petBond||0) + '/200 · 累计为你寻回 ' + (v.petFinds||0) + ' 次宝贝</div>' +
        '<div class="v4-bar" style="margin-top:7px"><i style="width:' + bond + '%"></i></div></div></div></div>' +
        '<div class="v4-stack">' +
        '<button class="v4-heat-btn" data-v4="petAct" data-act="feed"><span class="v4-glyph-mini">食</span><span style="flex:1;text-align:left"><b>喂食灵草肉糜</b><small>耗青灵草×1（无则花15灵石）· 羁绊 +7</small></span></button>' +
        '<button class="v4-heat-btn" data-v4="petAct" data-act="play"><span class="v4-glyph-mini">戏</span><span style="flex:1;text-align:left"><b>陪阿白玩耍（半月）</b><small>羁绊 +5 · 看看你们之间发生的温柔小事</small></span></button>' +
        '<button class="v4-heat-btn" data-v4="petAct" data-act="train"><span class="v4-glyph-mini">练</span><span style="flex:1;text-align:left"><b>训练寻宝本领（1 月）</b><small>提升阿白品阶，寻宝时能带回更好的灵材</small></span></button>' +
        '<button class="v4-heat-btn" data-v4="petAct" data-act="treasure"><span class="v4-glyph-mini">宝</span><span style="flex:1;text-align:left"><b>阿白外出寻宝（2 月）</b><small>带回赤血芝、紫晶髓、妖丹……运气爆棚时还能叼回延寿仙桃（+3 年寿元）！</small></span></button></div>';
    }
    case 'market': {
      const goods = S.TRADE_GOODS;
      const whCost = S.warehouseUpgradeCost();
      const tdata = S.tradeOrdersFor(state.currentLoc);
      const orderCard = (o, isMine) => '<div class="v4-npc-card" style="margin-bottom:8px;padding:10px 11px">' +
        '<div class="v4-row" style="justify-content:space-between;gap:6px"><span class="v4-chip gold" style="margin:0;font-size:10.5px">' + E(o.issuer) + '</span><span class="v4-tiny" style="color:#a83a2c;font-weight:700">赏 ' + o.reward + ' 石</span></div>' +
        '<div style="font-size:13px;font-weight:600;margin-top:5px;line-height:1.5">' + E(o.flavor || ('送' + o.goodName + '×' + o.count + '到' + o.targetName)) + '</div>' +
        (isMine ? '<div class="v4-tiny muted" style="margin-top:4px">剩余 ' + Math.max(0, o.deadlineMonth - (state.worldMonths||1)) + ' 月 · 持有 ' + (o.have||0) + '/' + o.count + (o.here ? ' · 就在本地可交付' : ' · 需送往 ' + E(o.targetName)) + '</div>' : '<div class="v4-tiny muted" style="margin-top:4px">期限三月 · 送达 ' + E(o.targetName) + ' 验收</div>') +
        '<div style="margin-top:7px">' + (isMine
          ? (o.here ? '<button class="v4-sm-btn primary" data-v4="deliverTradeOrder" data-id="' + E(o.id) + '">交付订单（赏 ' + o.reward + ' 石）</button>' : '<span class="v4-tiny muted">去「山河舆图」赶路送达</span>')
          : '<button class="v4-sm-btn primary" data-v4="acceptTradeOrder" data-id="' + E(o.id) + '">接下订单</button>') + '</div></div>';
      return '<div class="v4-callout">同城柜台含铺租与商税，原地倒手必亏；只有城池缺货紧缺时才溢价收购。赚钱靠产地价差、跨城脚程与限时采购订单。</div>' +
        '<div class="v4-mini-card"><div class="v4-row" style="justify-content:space-between"><div><b>货箱 ' + S.goodsCount(v) + ' / ' + v.warehouseCap + '</b><div class="v4-tiny muted">跑商 Lv.' + (v.tradeLv||1) + ' · 累计盈亏 ' + ((v.tradeProfit||0)>=0?'+':'') + (v.tradeProfit||0) + ' 灵石</div></div><button class="v4-sm-btn" data-v4="upgradeWh">扩容 +货箱（' + whCost.cost + ' 石）</button></div></div>' +
        '<div class="v4-mini-card" style="overflow-x:auto"><table class="v4-table"><thead><tr><th>货品 · 行情</th><th>买/卖</th><th>货箱</th><th>操作</th></tr></thead><tbody>' +
        goods.map(g=>{
          const q = S.marketQuote(g.id), own = v.goods[g.id]||0;
          const tag = q.scarce ? '<span style="color:#b83324;font-size:10px;font-weight:700">紧缺溢价</span>' : q.originLow ? '<span style="color:#38735c;font-size:10px">产地低价</span>' : '<span style="color:#9b907f;font-size:10px">平季</span>';
          return '<tr><td><b>' + g.name + '</b><br>' + tag + '</td><td><span style="color:#9c4b2b">' + q.buy + '</span> / <span style="color:#38735c">' + q.sell + '</span></td><td>' + own + '</td>' +
          '<td><div class="v4-row" style="gap:4px"><button class="v4-sm-btn" data-v4="goodsBuy" data-id="' + g.id + '" data-n="1" ' + (state.stones<q.buy?'disabled':'') + '>买1</button><button class="v4-sm-btn" data-v4="goodsBuy" data-id="' + g.id + '" data-n="10" ' + (state.stones<q.buy*10?'disabled':'') + '>买10</button><button class="v4-sm-btn primary" data-v4="goodsSell" data-id="' + g.id + '" data-n="' + Math.max(1,own) + '" ' + (own<=0?'disabled':'') + '>全卖</button></div></td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="v4-mini-card"><div class="v4-mini-head"><div class="v4-mini-title">限时采购订单</div><button class="v4-sm-btn" data-v4="refreshOrders">换一批</button></div>' +
          '<div class="v4-tiny muted" style="margin-bottom:8px">宗门丹房、天骄榜与凡间王朝悬赏求购。同时最多承接 3 单，过期作废。</div>' +
          (tdata.mine.length ? '<div class="v4-tiny" style="font-weight:700;margin:4px 0 6px;color:#6d4c12">我已承接（' + tdata.mine.length + '/3）</div>' + tdata.mine.map(o=>orderCard(o,true)).join('') : '') +
          '<div class="v4-tiny" style="font-weight:700;margin:8px 0 6px;color:#5d5346">悬赏榜（可接）</div>' +
          (tdata.board.length ? tdata.board.map(o=>orderCard(o,false)).join('') : '<div class="v4-tiny muted">榜单已空，点「换一批」看看新榜。</div>') +
        '</div>' +
        '<button class="btn soft block" style="margin-top:8px" data-v4="openFeature" data-fid="travel">打开山河舆图去外地高价抛售 / 送货 ›</button>';
    }
    case 'bounty': {
      const list = S.refreshBounties(false);
      const myPower = stats().power;
      return '<div class="v4-cat-title" style="margin-top:0">我揭下的悬赏（' + v.activeBounties.length + '/2）</div>' +
        (v.activeBounties.length ? v.activeBounties.map(b=>'<div class="v4-npc-card" style="border-color:#d6a298"><div class="v4-row" style="justify-content:space-between"><b class="v4-serif" style="font-size:15.5px">' + E(b.t) + '</b><span class="v4-chip gold" style="margin:0">赏格 ' + b.reward + ' 石</span></div>' +
          '<div class="v4-tiny muted" style="margin:5px 0">' + E(b.detail) + '</div>' +
          '<div class="v4-tiny" style="color:#6b5a43">危险度 ' + b.danger + ' · 推荐战力 ' + b.minPower + '（你 ' + myPower + '）</div>' +
          '<div class="v4-row" style="margin-top:9px"><button class="v4-sm-btn" data-v4="doBounty" data-id="' + b.id + '" data-tac="ambush">设伏夜袭</button><button class="v4-sm-btn primary" data-v4="doBounty" data-id="' + b.id + '" data-tac="frontal">正面强攻(+20%赏)</button><button class="v4-sm-btn" data-v4="doBounty" data-id="' + b.id + '" data-tac="bribe">重金谋略</button></div>' +
          '<div style="margin-top:6px"><button class="v4-sm-btn" data-v4="abandonBounty" data-id="' + b.id + '" style="font-size:11px">放弃此悬赏</button></div></div>').join('') : '<div class="v4-tiny muted" style="margin-bottom:10px">手上暂无悬赏令，到下面揭一张吧。</div>') +
        '<div class="v4-cat-title">悬红堂新榜 <button class="v4-sm-btn" data-v4="refreshBounty" style="margin-left:auto;font-size:11px">刷新榜单</button></div>' +
        list.map(b=>'<div class="v4-npc-card"><div class="v4-row" style="justify-content:space-between"><b style="font-size:15px">' + E(b.t) + '</b><span class="v4-chip red" style="margin:0">' + E(b.kind) + ' · 赏 ' + b.reward + ' 石</span></div>' +
          '<div class="v4-tiny muted" style="margin:5px 0">' + E(b.detail) + '</div>' +
          '<div class="v4-row" style="justify-content:space-between"><span class="v4-tiny muted">危险度 ' + b.danger + ' · 荐战力 ' + b.minPower + ' · 掉落 ' + (MATS[b.drop]?MATS[b.drop].name:'') + '</span><button class="v4-sm-btn ink" data-v4="acceptBounty" data-id="' + b.id + '">揭榜</button></div></div>').join('') +
        '<div class="v4-tiny muted">已完成悬赏 ' + (v.bountyDone||0) + ' 单。正面强攻耗时 1.5 月赏金 +20%；重金谋略只需半月且安全；重伤失败将额外躺床养伤 2 个月！</div>';
    }
    case 'people': {
      const relFilter = peopleFilterV4;
      let ns = (state.npcs||[]).filter(n=>n.alive && (n.met || n.storyKey || (n.favor||0)>=15 || (state.partners||[]).includes(n.id) || (state.disciples||[]).includes(n.id)));
      if(relFilter==='partner') ns = ns.filter(n=>(state.partners||[]).includes(n.id));
      else if(relFilter==='disciple') ns = ns.filter(n=>(state.disciples||[]).includes(n.id));
      else if(relFilter==='story') ns = ns.filter(n=>!!n.storyKey);
      else if(relFilter==='near') ns = ns.filter(n=>n.location === state.currentLoc);
      ns = ns.slice().sort((a,b)=>{
        const aw = S.getWishFor(a)?1:0, bw = S.getWishFor(b)?1:0;
        if(aw!==bw) return bw-aw;
        return (b.favor||0)-(a.favor||0);
      }).slice(0, 20);
      return '<div class="v4-filter-pills">' +
        [['all','全部故人'],['partner','道侣'],['disciple','弟子'],['story','剧情知己'],['near','同城之人']].map(([k,n])=>'<button class="' + (relFilter===k?'active':'') + '" data-v4="peopleFilter" data-f="' + k + '">' + n + '</button>').join('') + '</div>' +
      (ns.length ? ns.map(n=>{
        const isP = (state.partners||[]).includes(n.id), isD = (state.disciples||[]).includes(n.id);
        const rem = S.npcRemainYears(n), ny = Math.floor((n.ageMonths||240)/12);
        const rel = isP?'道侣':isD?'弟子':(n.storyKey?'命途故人':n.personality);
        const w = S.getWishFor(n);
        const showWish = w && (isP || isD || n.storyKey || (n.favor||0)>=20);
        return '<div class="v4-npc-card">' +
          '<div class="v4-row" style="justify-content:space-between"><div><b class="v4-serif" style="font-size:16px">' + E(n.name) + '</b> <span class="v4-chip ' + (isP?'red':isD?'green':'') + '" style="margin:0 0 0 4px">' + E(rel) + '</span></div><span class="v4-tiny ' + (rem!==Infinity && rem<15?'':'muted') + '" style="' + (rem!==Infinity&&rem<15?'color:#b53022;font-weight:700':'') + '">' + ny + ' 岁 · 余寿 ' + (rem===Infinity?'长生':Math.round(rem)+' 年') + '</span></div>' +
          '<div class="v4-row" style="margin-top:7px;align-items:center;flex-wrap:nowrap"><span class="v4-tiny muted">好感 ' + Math.round(n.favor||0) + '</span><div class="v4-bar-sm"><i style="width:' + Math.max(0,Math.min(100,n.favor||0)) + '%"></i></div><span class="v4-tiny muted">契合 ' + Math.round(n.compat||0) + '</span></div>' +
          (rem!==Infinity && rem<15 ? '<div class="v4-tiny" style="color:#a63527;margin-top:5px">⚠ ' + E(n.name) + '寿元将尽，尘世相聚的日子不多了……</div>' : '') +
          (showWish ? '<div style="background:#f8f3e6;border-radius:9px;padding:8px 10px;margin-top:9px"><div style="font-size:12px;font-weight:700;color:#855e21">✦ 心愿：' + E(w.title) + '</div><div class="v4-tiny muted" style="margin-top:2px">' + E(w.text) + '</div><div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><span class="v4-tiny" style="color:#7c6440">' + E(S.wishProgressText(w)) + '</span><button class="v4-sm-btn ' + (S.canDoWish(w)?'primary':'') + '" data-v4="completeWish" data-id="' + n.id + '" ' + (S.canDoWish(w)?'':'disabled') + '>帮他了愿</button></div></div>' : '') +
          '<div class="v4-row" style="margin-top:9px">' +
            '<button class="v4-sm-btn" data-v4="npcDo" data-id="' + n.id + '" data-act="talk">叙话(半月)</button>' +
            '<button class="v4-sm-btn" data-v4="npcDo" data-id="' + n.id + '" data-act="giftStones" ' + (state.stones<20?'disabled':'') + '>赠厚礼</button>' +
            '<button class="v4-sm-btn" data-v4="npcDo" data-id="' + n.id + '" data-act="giftPill" ' + (countBag('qiPill')<1?'disabled':'') + '>赠丹</button>' +
            (isP?'<button class="v4-sm-btn primary" data-v4="npcDo" data-id="' + n.id + '" data-act="dual">双修(1月)</button>':'') +
            (isD?'<button class="v4-sm-btn primary" data-v4="npcDo" data-id="' + n.id + '" data-act="teach">传功(1月)</button>':'') +
          '</div>' +
          (!isP && !isD ? '<div class="v4-row" style="margin-top:6px"><button class="v4-sm-btn" data-v4="npcDo" data-id="' + n.id + '" data-act="partner" ' + ((n.favor||0)<50?'disabled':'') + '>结为道侣' + ((n.favor||0)<50?'(需好感50)':'') + '</button><button class="v4-sm-btn" data-v4="npcDo" data-id="' + n.id + '" data-act="disciple" ' + ((n.favor||0)<15?'disabled':'') + '>收为弟子</button></div>' : '') +
        '</div>';
      }).join('') : '<div class="v4-callout">这一栏暂时还没有人。去「命途」经历故事，或去「山野历练 → 茶肆寻访」结识新的朋友吧。</div>');
    }
    case 'identity': {
      return '<div class="v4-callout">修仙不一定非要做高高在上的仙人。择一门人间行当安身立命，赚的是灵石，修的是心境——行医济世甚至有机会碰上延寿仙缘！</div>' +
        S.JOBS_V4.map(j=>'<div class="v4-npc-card" style="' + (v.job===j.id?'border-color:#a83a2c;background:#fffaf7;':'') + '">' +
          '<div class="v4-row" style="justify-content:space-between"><b class="v4-serif" style="font-size:15.5px">' + E(j.icon) + ' · ' + E(j.name) + '</b>' + (v.job===j.id?'<span class="v4-chip green" style="margin:0">当前身份 Lv.'+(v.jobRank||1)+'</span>':'<button class="v4-sm-btn" data-v4="chooseJob" data-id="'+j.id+'">入行此业</button>') + '</div>' +
          '<div class="v4-tiny muted" style="margin-top:5px">' + E(j.desc) + ' · 月俸约 ' + j.pay + ' 灵石起</div>' +
          (v.job===j.id?'<div class="v4-row" style="margin-top:9px"><button class="v4-sm-btn primary" data-v4="workJob" data-m="3">执业 3 个月</button><button class="v4-sm-btn" data-v4="workJob" data-m="12">执业 1 年</button></div>':'') + '</div>').join('');
    }
    case 'sect': {
      const sectName = {sword:'青冥剑宗', alchemy:'丹霞丹鼎阁', demon:'幽冥魔宫'};
      if(!state.sect || state.sect==='wanderer'){
        return '<div class="v4-callout">背靠大树好乘凉。拜入宗门后可领宗门贡献、听长老讲道、用贡献兑换破境丹与无上剑典——但宗门规矩多，任务也会占去你的寿元。</div>' +
          [['sword','青冥剑宗','剑修正统 · 攻伐第一，后山藏有《太虚御剑典》'],['alchemy','丹霞丹鼎阁','丹道圣地 · 丹炉灵气充沛，最宜求长生药'],['demon','幽冥魔宫','魔道巨擘 · 功法霸道速成，行事百无禁忌']].map(([id,n,d])=>'<div class="v4-npc-card"><b class="v4-serif" style="font-size:16px">' + n + '</b><div class="v4-tiny muted" style="margin:4px 0 9px">' + d + ' · 山门考核历时 3 月</div><button class="v4-sm-btn primary" data-v4="joinSect" data-id="' + id + '">拜入' + n + '</button></div>').join('');
      }
      return '<div class="v4-mini-card"><div class="v4-mini-title">' + (sectName[state.sect]||'宗门') + ' · 弟子玉牌</div><div class="v4-tiny muted" style="margin-top:4px">宗门贡献：<b>' + (state.sectMerit||0) + '</b> 点</div></div>' +
        '<div class="v4-cat-title" style="margin-top:4px">领取差事</div>' +
        S.SECT_TASKS.map(t=>'<div class="v4-npc-card"><b>' + E(t.name) + '（' + t.months + ' 月）</b><div class="v4-tiny muted" style="margin:4px 0">' + E(t.desc) + '</div><button class="v4-sm-btn primary" data-v4="sectTask" data-id="' + t.id + '">领命执行</button></div>').join('') +
        '<div class="v4-cat-title">贡献兑换</div>' +
        '<div class="v4-row"><button class="v4-sm-btn" data-v4="sectEx" data-what="pill" ' + ((state.sectMerit||0)<40?'disabled':'') + '>破境丹×1（40贡献）</button><button class="v4-sm-btn" data-v4="sectEx" data-what="tech" ' + ((state.sectMerit||0)<90?'disabled':'') + '>《太虚御剑典》（90贡献）</button><button class="v4-sm-btn" data-v4="sectEx" data-what="stone" ' + ((state.sectMerit||0)<25?'disabled':'') + '>灵石70（25贡献）</button></div>';
    }
    case 'ming': {
      const star = S.starNow(state), vb = v.fortuneBuff;
      const activeB = vb && vb.untilMonth > (state.worldMonths||1) ? vb : null;
      const shift = v.starShift && v.starShift.untilMonth > (state.worldMonths||1);
      return '<div class="v4-mini-card" style="background:linear-gradient(140deg,#2f2a3d,#4a3f59);border:none">' +
        '<div style="font-size:12px;color:#d7c5ea">今夜值年星宿 · ' + (shift?'（燃寿改命星轨）':'') + '</div>' +
        '<div class="v4-serif" style="font-size:24px;font-weight:700;margin:6px 0;color:#fff6de">' + E(star.name) + '</div>' +
        '<div style="font-size:13px;line-height:1.8;color:#ece4f7">' + E(star.desc) + '</div>' +
        (activeB?'<div style="margin-top:8px;padding:6px 10px;background:rgba(255,215,130,.15);border-radius:8px;font-size:12px;color:#ffe2a1">✦ 当前运势加持：' + E(activeB.name) + '</div>':'') + '</div>' +
      '<div class="v4-row" style="margin-bottom:12px"><button class="btn primary" style="flex:1" data-v4="drawFortune">灵石求签 · ' + (star.id==='tianji'?10:20) + ' 石</button></div>' +
      '<div class="v4-mini-card" style="border-color:#e4b9b0;background:#fff8f6"><div class="v4-mini-title" style="color:#9c2f22">燃寿改命 · 逆转星盘</div>' +
        '<p class="v4-tiny" style="color:#6f4c45;line-height:1.8;margin:6px 0 10px">运不好？可以拿命换！献出 <b>2 年阳寿</b>献祭星斗，强行把未来 12 个月的值年星宿拨成你选的那一颗，并附赠「逆天改命」大吉运势！</p>' +
        '<div class="v4-row">' + S.STARS.map(s=>'<button class="v4-sm-btn" data-v4="burnFate" data-star="' + s.id + '">' + E(s.name.slice(0,2)) + '</button>').join('') + '</div></div>';
    }
    case 'abode': {
      const aliveFriends = (state.npcs||[]).filter(n=>n.alive && (n.met||n.storyKey||(n.favor||0)>=20)).slice(0,8);
      return '<div class="v4-mini-card"><div class="v4-mini-title">' + (state.homeOwned?'🏠 '+E(state.homeOwned.name):'你尚无一处固定的家') + '</div>' +
        '<div class="v4-tiny muted" style="margin:4px 0 10px">' + (state.homeOwned?E(state.homeOwned.desc) + '（修炼灵气 +' + Math.round(state.homeOwned.qiBonus*100) + '%）':'购置一处雅居，打坐修炼有灵气加成，更能邀故人回家吃饭、听雨忘忧。') + '</div>' +
        (state.homeOwned?'<button class="btn soft block" data-v4="homeRelax" data-id="">烹茶听雨 · 山居半日闲（0.5 月，全恢复+疗愈）</button>':'') + '</div>' +
      (state.homeOwned && aliveFriends.length?'<div class="v4-cat-title">邀故人回家小聚（历时 1 月 · 好感+14）</div><div class="v4-row" style="margin-bottom:12px">' + aliveFriends.map(n=>'<button class="v4-sm-btn" data-v4="homeRelax" data-id="' + n.id + '">' + E(n.name) + '</button>').join('') + '</div>':'') +
      '<div class="v4-cat-title">置办宅院</div>' +
      S.HOMES_V4.map(h=>'<div class="v4-npc-card"><div class="v4-row" style="justify-content:space-between"><b style="font-size:15px">' + E(h.name) + '</b><span class="v4-chip gold" style="margin:0">' + h.price + ' 灵石</span></div><div class="v4-tiny muted" style="margin:5px 0 9px">' + E(h.desc) + ' · 修炼灵气 +' + Math.round(h.qiBonus*100) + '%</div><button class="v4-sm-btn primary" data-v4="buyHome" data-id="' + h.id + '" ' + (state.stones<h.price?'disabled':'') + '>' + (state.homeOwned&&state.homeOwned.id===h.id?'已是此宅主人':'买下此宅') + '</button></div>').join('');
    }
    case 'rep': {
      const s = state.standing || {};
      return '<div class="v4-mini-card"><div class="v4-tiny muted">正道名望 <b>' + (s.righteous||0) + '</b> · 魔道凶名 <b>' + (s.demonic||0) + '</b> · 恶行暴露度 <b>' + (s.demonExposure||0) + '</b></div></div>' +
        [['good','开仓施粥 · 救济灾民','花费 40 灵石 · 历时 1 月','正道名望 +14、善缘 +6、魔道暴露度 -8。百姓会记住你的好。'],['low','易容敛迹 · 淡出江湖','不耗灵石 · 历时 1 月','暴露度 -22，部分仇家放下仇恨，心魔 -6。想要洗白自己选这条。'],['raid','黑吃黑 · 夜劫不义富商','历时 1 月 · 暴得灵石','灵石与妖丹立得，但魔道凶名 +22、心魔 +16，结下生死仇家！']].map(([k,t,c,d])=>'<div class="v4-npc-card"><b>' + t + '</b><div class="v4-tiny" style="color:#856127;margin:4px 0">' + c + '</div><div class="v4-tiny muted">' + d + '</div><button class="v4-sm-btn ' + (k==='raid'?'ink':'primary') + '" data-v4="repAct" data-act="' + k + '" style="margin-top:8px">照此行事</button></div>').join('');
    }
    case 'exploreSecret': {
      const used = v.lifePillUsed||0;
      const nextBonus = used===0?8:used<=2?5:used<=4?3:2;
      const r = S.RECIPES_V4.find(x=>x.id==='life'), can = S.canRefineRecipe(r);
      const costStr = Object.entries(r.cost).map(([k,n])=>MATS[k].name + ' ' + countBag(k) + '/' + n).join(' · ');
      return '<div class="v4-mini-card" style="background:linear-gradient(135deg,#fff9e8,#f8ecc8);border-color:#e1c273">' +
        '<div class="v4-mini-title" style="color:#6f4d10">延寿丹 · 夺天地造化</div>' +
        '<div class="v4-tiny" style="color:#7a5c20;margin:5px 0">你已服用 ' + used + ' 枚延寿丹，下一枚可延寿上限 <b>+' + nextBonus + ' 年</b>（服用越多药效越缓，但永不失效）。背包现有延寿丹 <b>' + countBag('lifePill') + '</b> 枚。</div>' +
        '<button class="btn primary block" data-v4="useLifePillNow" ' + (countBag('lifePill')<1?'disabled':'') + ' style="margin-top:8px">即刻服下一枚延寿丹</button></div>' +
      ((state.lifePills||0)>0?'<div class="v4-npc-card"><b>延寿丹胚 ×' + state.lifePills + '</b><div class="v4-tiny muted" style="margin:4px 0">可省去炉火直接炼化入腹（同样按递增递减规律延寿）。</div><button class="v4-sm-btn primary" data-v4="refineLifeEmbryo">炼化 1 枚延寿丹胚</button></div>':'') +
      '<div class="v4-npc-card"><b class="v4-serif" style="font-size:15.5px">亲手炼制延寿丹</b>' +
        '<div class="v4-tiny" style="color:' + (can.ok?'#3f6d54':'#ad382b') + ';margin:6px 0">' + E(costStr) + '</div>' +
        '<div class="v4-tiny muted">' + E(r.hint) + '</div>' +
        '<button class="btn primary block" style="margin-top:10px" data-v4="alchStart" data-id="life" ' + (can.ok?'':'disabled') + '>' + (can.ok?'开炉炼延寿丹（耗 1 月寿元）':'延寿主材不足 · 可通过灵田、寻宝、跑商收集') + '</button></div>' +
      '<div class="v4-callout">延寿只是争命的手段之一——真正根治寿元瓶颈的方法，是「突破境界」！每突破一层境界，基础寿元都会提升；飞升仙界后更得天地同寿。</div>';
    }
    default: return '<div class="v4-callout">此处功能正在整理书卷……</div>';
  }
}
function openStoryFeedback(title, text){
  openModal('<div class="modal-head"><h2>' + E(title) + '</h2></div><div class="modal-body"><div class="v4-mini-card" style="background:#fbf8f0">' + proseHtml(text) + '</div></div><div class="modal-foot"><button class="btn primary block" data-close="1">记下了 ›</button></div>', false);
}
V3.openV4DeathModal = function(){
  if(!state || !state.mortalV4) return;
  if(document.getElementById('v4DeathModalOpen')) return;
  const age = D.ageYears(state);
  const book = state.mingTu?.book || [];
  const unlocks = Object.keys(state.unlock40||{}).length;
  const partners = (state.partners||[]).map(id=>(state.npcs||[]).find(n=>n.id===id)).filter(n=>n&&n.alive);
  const disciples = (state.disciples||[]).map(id=>(state.npcs||[]).find(n=>n.id===id)).filter(n=>n&&n.alive);
  const heirs = [...partners.map(n=>({n,rel:'道侣'})), ...disciples.map(n=>({n,rel:'弟子'}))];
  const childName = (state.name||'尘').slice(0,1) + '念尘';
  openModal('<div class="modal-head"><h2>此生落幕 · 尘缘归土</h2></div><div class="modal-body" id="v4DeathModalOpen">' +
    '<div style="text-align:center;padding:8px 0 16px;border-bottom:1px solid #e7e0d2;margin-bottom:14px">' +
      '<div style="width:58px;height:58px;border-radius:50%;background:#2f2922;color:#f4d7a6;font-family:serif;font-size:28px;display:flex;align-items:center;justify-content:center;margin:0 auto 10px">终</div>' +
      '<div class="v4-serif" style="font-size:23px;font-weight:700">' + E(state.name) + ' · 享年 ' + age + ' 岁</div>' +
      '<div class="v4-tiny muted" style="margin-top:4px">修至【' + E(realmTitle(state)) + '】· 一生共 ' + book.length + ' 段因缘 · 点亮 ' + unlocks + '/' + D.FEATURE_DEFS.length + ' 门人间百艺</div></div>' +
    '<p class="v4-prose-sm" style="color:#5a5044;margin-bottom:14px">大限一到，任你是王侯将相还是绝世天才，都逃不过这一抔黄土。你闭上了眼睛，但你的故事，以及你在人间留下的牵挂与产业，并未终结。</p>' +
    '<div class="v4-mini-card" style="border-color:#d9be7c;background:#fffcf4">' +
      '<div class="v4-mini-title" style="color:#7c5614">一、薪火传承（推荐 · 世界延续，玩法全保留）</div>' +
      '<div class="v4-tiny" style="color:#7a6747;line-height:1.75;margin:6px 0 10px">选择一位在世的亲人或传人接过你的人生。<b>当前世界时间、所有已解锁的人间玩法、房产灵田、历史手札都会完整保留！</b></div>' +
      heirs.map(h=>'<button class="v4-choice" data-v4="heirGo" data-key="' + h.n.id + '" style="margin-bottom:8px;padding:11px"><div class="v4-choice-label" style="font-size:14.5px">' + E(h.n.name) + '（' + h.rel + ' · ' + Math.floor((h.n.ageMonths||240)/12) + ' 岁）</div></button>').join('') +
      '<div class="v4-row" style="margin-top:6px;flex-wrap:nowrap"><input class="text-input" id="v4ChildNameInput" value="' + E(childName) + '" maxlength="10" style="flex:1;min-height:42px;padding:8px 10px;min-width:0" aria-label="血脉后裔名字">' +
      '<button class="btn primary" data-v4="heirChild" style="min-height:42px;flex:0 0 auto">血脉后裔继承</button></div></div>' +
    '<div class="v4-mini-card"><div class="v4-mini-title">二、转世重修（重入轮回，宿慧相随）</div>' +
      '<div class="v4-tiny muted" style="line-height:1.75;margin:6px 0 10px">洗尽铅华重入红尘。<b>世界时间与故人依旧存在</b>；保留前世苦学的手艺类解锁（炼丹、炼器、跑商、舆图、灵田、灵植、延寿秘录）与先天寿元底蕴（前世越强加得越多，最高 +50 年）和悟性！社交与灵宠缘分则需在这一世重新结下。</div>' +
      '<div class="v4-row" style="flex-wrap:nowrap"><input class="text-input" id="v4ReincName" value="' + E(state.name) + '" maxlength="10" style="flex:1;min-height:42px;padding:8px 10px;min-width:0" aria-label="转世道号">' +
      '<button class="btn ink" data-v4="reincV4Go" style="min-height:42px;flex:0 0 auto">转世重修 ›</button></div></div>' +
    '<div style="text-align:center;margin-top:8px"><button class="btn soft" style="width:100%" data-v4="sagaPoster">🖼 在落幕前，生成本世人生海报留念</button></div></div>', true);
};
function openSettingsV4(){
  openModal('<div class="modal-head"><h2>设置与存档</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">' +
    '<div class="v4-mini-card"><div class="v4-row" style="justify-content:space-between"><b>古风音效</b><button class="btn sm" data-v4="toggleSound">' + (state.soundOn!==false?'已开启 · 点击关闭':'已关闭 · 点击开启') + '</button></div>' +
    '<div class="v4-tiny muted" style="margin-top:10px;line-height:1.7">玩法自由开放 · 寿元真实有限。在下方可开启「沉浸阅读」，隐藏目标与手札挂件，只留书卷与岔路。</div></div>' +
    '<div class="v4-stack"><button class="btn block" data-v4="manualSaveV4">立即手动保存存档</button>' +
    '<button class="btn primary block" data-v5qr="send">扫码转移本世（离线二维码）</button><button class="btn block" data-v5qr="recv">扫码接收存档</button>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-v4="exportSaveV4">导出存档备份</button><button class="btn" data-v4="importSaveV4">导入存档</button></div>' +
    '<button class="btn block" data-v4="newLifeConfirm">开启全新人生（旧档自动备份）</button></div></div>', false);
}
window.__v4OpenSettings = openSettingsV4;
const _openSettingsBeforeV4 = window.openSettings;
window.openSettings = function(){
  if(isV4()) return openSettingsV4();
  return _openSettingsBeforeV4 ? _openSettingsBeforeV4() : undefined;
};
try { openSettings = window.openSettings; V3.openSettings = window.openSettings; } catch(_){}
function openMigrationPrompt(){
  if(legacyPromptOpen || !state || !state.created || state.mortalV4) return;
  legacyPromptOpen = true;
  openModal('<div class="modal-head"><h2>4.0 · 红尘命途改版开启</h2></div><div class="modal-body">' +
    '<div class="v4-legacy-banner">欢迎回到《尘缘问道》！这次大改版把游戏改成了「剧情驱动命途人生」：<br>· 二十二门人间玩法自由开放，想去哪就去哪<br>· <b>寿元恢复真实有限</b>，大限将至时可传承子嗣或转世重修<br>· 炼丹火候、灵宠寻宝、故人心愿等全部玩法深度重做</div>' +
    '<p class="v4-tiny" style="line-height:1.8;color:#5d5347;margin-bottom:12px">检测到你这里有一份之前的人生「' + E(state.name) + '」（当前 ' + E(realmTitle(state)) + '）。你想怎样体验新版？</p>' +
    '<div class="v4-stack">' +
      '<button class="btn primary block" data-v4="migContinue" style="min-height:54px">以此身继续命途（推荐保留修为）<br><small style="font-weight:400;font-size:11px;opacity:.9">转为寿元有限，自由探索模式，人间玩法全部开放</small></button>' +
      '<button class="btn block" data-v4="migFresh" style="min-height:54px">自由探索模式 · 从头体验新人生（旧档自动备份）<br><small style="font-weight:400;font-size:11px;color:#857b6e">落地就在人间自由探索，二十二门玩法随心体验</small></button>' +
    '</div></div>', true);
}
function openNewLifeConfirmV4(){
  if(window.__v5OpenNewLife){ window.__v5OpenNewLife(); return; }
  if(!state || !state.created) return;
  openModal('<div class="modal-head"><h2>开启新的人生？</h2><button class="icon-btn" data-close="1">✕</button></div>' +
    '<div class="modal-body"><div class="v4-callout">当前角色「' + E(state.name) + '」（' + E(realmTitle(state)) + '）的进度将自动备份到浏览器。<br>新角色将落地人间自由入世，走出一条只属于你自己的路。</div></div>' +
    '<div class="modal-foot"><div style="display:grid;grid-template-columns:1fr 1.5fr;gap:8px"><button class="btn" data-close="1">再想想</button><button class="btn primary" data-v4="doFreshLife">确认开启新人生</button></div></div>', true);
}
window.startNewGame = function(){
  let d = null;
  try { d = draft; } catch(_){}
  const name = ((document.getElementById('playerName')||{}).value || (d&&d.name) || '云归').trim().slice(0,10) || '云归';
  S.startFreshCharacter({name, originId:d?.originId||'farm', rootId:d?.rootId||'triple'});
};
try { startNewGame = window.startNewGame; } catch(_){}

document.addEventListener('click', function(ev){
  const t = ev.target;
  if(!t || !t.closest) return;
  if(t.closest('#startGame')){
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    window.startNewGame();
    return;
  }
  if(t.closest('#randNameV4')){
    ev.preventDefault(); ev.stopPropagation();
    const inp = document.getElementById('playerName'); if(inp) inp.value = randomName();
    return;
  }
  const b = t.closest('[data-v4]');
  if(!b || b.disabled || !document.body.contains(b)) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const a = b.dataset.v4;
  const currentOpenFeature = () => document.querySelector('#modalRoot [data-panel]')?.dataset.panel || null;
  const runAndRefresh = (fn) => {
    const r = fn();
    if(!r || r.ok === false) return r;
    if(state.mortalDead){ closeModal(); window.__v4RestoreRender(); renderGame(); return r; }
    openFeatureFeedbackV4 = {title:r.title || '因缘际会', text:r.text || '', readyNow:!!r.readyNow};
    const p = currentOpenFeature();
    if(p) openFeatureV4(p, true);
    else { window.__v4RestoreRender(); renderGame(); }
    return r;
  };
  switch(a){
    case 'chooseScene': {
      if(state.mingTu && state.mingTu.lastResult){
        renderGame();
        return;
      }
      if(b.dataset.busy === '1') break;
      if(window.CYOpen && window.CYOpen.settlement && typeof window.CYOpen.settlement.inAction === 'function' && window.CYOpen.settlement.inAction(state)){
        toast('上一次选择还在结算中，请稍候。');
        break;
      }
      b.dataset.busy = '1'; b.disabled = true;
      const r = D.chooseCurrentBranch(Number(b.dataset.idx)||0);
      if(r && r.ok){
        b.disabled = true;
        if(r.passAway || state.mortalDead){ renderGame(); return; }
        const last = state.mingTu && state.mingTu.lastResult;
        if(last && last.toBreakBtn === undefined){
          const probe = last.narrativeGains || last.gains || [];
          last.toBreakBtn = probe.some(g=>/速去|立刻|破境/.test(String(g))) && String(last.text||'').includes('破境');
        }
        sound('success');
        renderGame();
        const main = document.getElementById('appMain'); if(main) main.scrollTop = 0;
      } else {
        b.dataset.busy = ''; b.disabled = false;
        toast(r?.text || '当前条件不足，选另一条路吧');
      }
      break;
    }
    case 'continueLife': {
      if(b.dataset.busy === '1') break;
      if(window.CYOpen && window.CYOpen.settlement && typeof window.CYOpen.settlement.inAction === 'function' && window.CYOpen.settlement.inAction(state)){
        toast('结算尚未完成，请稍候。');
        break;
      }
      if(state.mortalDead){ V3.openV4DeathModal(); break; }
      b.dataset.busy = '1'; b.disabled = true;
      state.mingTu.lastResult = null;
      let waitedMonths = 0;
      try { if(window.V55Story && typeof V55Story.waitNext === 'function') waitedMonths = V55Story.waitNext(state); } catch(_){}
      try { if(window.V8Chains && typeof V8Chains.flush === 'function') V8Chains.flush(state); } catch(_){}
      D.currentScene();
      saveState(); window.__v4RestoreRender(); renderGame();
      if(waitedMonths > 0){ try { toast('岁月流转 ' + waitedMonths + ' 个月，四时照常更替'); } catch(_){} }
      const main = document.getElementById('appMain'); if(main){ main.scrollTop = 0; main.scrollTo?.(0,0); }
      window.scrollTo(0,0);
      break;
    }
    case 'returnFree': {
      if(b.dataset.busy === '1') break;
      if(window.CYOpen && window.CYOpen.settlement && typeof window.CYOpen.settlement.inAction === 'function' && window.CYOpen.settlement.inAction(state)){
        toast('结算尚未完成，请稍候。');
        break;
      }
      if(state.mortalDead){ V3.openV4DeathModal(); break; }
      b.dataset.busy = '1'; b.disabled = true;
      state.mingTu.lastResult = null;
      try { if(window.V8Chains && typeof V8Chains.flush === 'function') V8Chains.flush(state); } catch(_){}
      D.currentScene();
      saveState(); window.__v4RestoreRender(); renderGame();
      const main = document.getElementById('appMain'); if(main){ main.scrollTop = 0; main.scrollTo?.(0,0); }
      window.scrollTo(0,0);
      break;
    }
    case 'jumpChoices': {
      const box = document.getElementById('v4ChoiceBox');
      if(box) box.scrollIntoView({behavior:'smooth', block:'start'});
      const btn = document.getElementById('v4JumpChoices'); if(btn) btn.style.display = 'none';
      break;
    }
    case 'goBreakNow': { closeModal(); window.__v4RestoreRender(); currentTab = 'cult'; renderGame(); openBreakModalV4(); break; }
    case 'goRenjian': { closeModal(); window.__v4RestoreRender(); currentTab = hasRenjian() ? 'renjian' : 'mingtu'; renderGame(); break; }
    case 'goMingTuNow': { closeModal(); openFeatureFeedbackV4 = null; window.__v4RestoreRender(); currentTab = 'mingtu'; renderGame(); const m = document.getElementById('appMain'); if(m) m.scrollTop = 0; window.scrollTo(0,0); break; }
    case 'openFeature': {
      const fid = b.dataset.fid;
      openFeatureV4(fid, false);
      break;
    }
    case 'showLockedHint': {
      const f = D.FEATURE_DEFS.find(x=>x.id===b.dataset.fid);
      if(f) openModal('<div class="modal-head"><h2>🔒 尚未结缘的玩法</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body"><div class="v4-clue-text" style="font-size:16px">“' + E(f.clue) + '”</div><div class="v4-callout" style="margin-top:14px">' + E(f.unlockHint||'在命途剧情中探索更多分支，或到「山野历练 · 茶肆寻访」碰碰运气。') + '</div><div class="v4-tiny muted">不会直接告诉你标准答案——不同的岔路，本来就藏着不同的惊喜。</div></div><div class="modal-foot"><button class="btn primary block" data-close="1">原来如此</button></div>', true);
      break;
    }
    case 'setCultMode': state.v34.mode = b.dataset.mode; saveState(); renderGame(); break;
    case 'cultStep': { const r = S.cultivateStep(state.v34.mode); if(r && r.ok){ state._lastCultFeedback = r; renderGame(); } break; }
    case 'retreatMonths': { const r = S.closedRetreat(Number(b.dataset.m)||6); if(r) openStoryFeedback(r.died?'寿尽于洞府':'闭关出关 · 人间已换', r.text); renderGame(); break; }
    case 'healCult': { const r = S.healCultivation(); if(r){ state._lastCultFeedback = {months:1, text:r.text, gain:0}; renderGame(); } break; }
    case 'burnLifeArt': { const r = S.burnLifeArt(); if(r){ state._lastCultFeedback = {months:0, text:r.text, gain:0}; renderGame(); } break; }
    case 'openBreakV4': openBreakModalV4(); break;
    case 'doBreak': { const plan = b.dataset.plan; S.v4PerformBreak(plan).then(()=>{ if(isV4()) renderGame(); }); break; }
    case 'switchTech': if(typeof equipTech==='function') equipTech(b.dataset.id); renderGame(); break;
    case 'backFromLegacy': window.__v4RestoreRender(); currentTab = hasRenjian() ? 'renjian' : 'mingtu'; renderGame(); break;
    case 'noop': break;
    case 'expAct': runAndRefresh(()=>S.exploreLocal(b.dataset.act)); break;
    case 'travelGoV4': {
      const locId = b.dataset.loc;
      const r = V3.travelTo(locId, {force:true, roadEvent:false, quiet:true, riskConfirmed:true, deferSave:true});
      if(r && r.ok){
        closeModal(); window.__v4RestoreRender(); currentTab = hasRenjian()?'renjian':'mingtu'; renderGame();
        const brief = r.worldSummary && r.worldSummary.events && r.worldSummary.events.length && window.V55Clock ? ' · ' + V55Clock.summaryText(r.worldSummary).slice(0, 72) : '';
        toast('已抵达 ' + (V3.getLoc(locId)?.name||'目的地') + brief);
      }
      break;
    }
    case 'alchStart': { const r = S.startAlchemy(b.dataset.id); if(r && r.died) closeModal(); break; }
    case 'alchPick': S.alchemyPick(b.dataset.heat); break;
    case 'alchAgain': S.startAlchemy(b.dataset.id); break;
    case 'upgradeFurnace': S.upgradeFurnace(); openFeatureV4('alchemy', true); break;
    case 'plantCrop': S.plantCrop(Number(b.dataset.slot), b.dataset.crop); openFeatureV4('farm', true); break;
    case 'tendCrop': S.tendCrop(Number(b.dataset.slot)); openFeatureV4('farm', true); break;
    case 'harvestCrop': S.harvestCrop(Number(b.dataset.slot)); openFeatureV4('farm', true); break;
    case 'plantGarden': S.plantGarden(Number(b.dataset.slot), b.dataset.pid); openFeatureV4('garden', true); break;
    case 'tendGarden': runAndRefresh(()=>S.tendGarden(Number(b.dataset.slot))); break;
    case 'petAct': runAndRefresh(()=>S.petInteract(b.dataset.act)); break;
    case 'craftV4': runAndRefresh(()=>S.craftV4(b.dataset.kind, b.dataset.mode)); break;
    case 'goodsBuy': S.goodsBuy(b.dataset.id, Number(b.dataset.n)); openFeatureV4('market', true); break;
    case 'goodsSell': S.goodsSell(b.dataset.id, Number(b.dataset.n)); openFeatureV4('market', true); break;
    case 'upgradeWh': S.upgradeWarehouse(); openFeatureV4('market', true); break;
    case 'acceptTradeOrder': { const r = S.acceptTradeOrder(b.dataset.id); openFeatureFeedbackV4 = r && r.ok ? {title:'订单已接', text:r.text} : null; if(!r || !r.ok) toast((r&&r.text)||'无法接单'); openFeatureV4('market', true); break; }
    case 'deliverTradeOrder': { const r = S.deliverTradeOrder(b.dataset.id); if(r && r.ok) openFeatureFeedbackV4 = {title:'交付完成', text:r.text}; else toast((r&&r.text)||'无法交付'); openFeatureV4('market', true); break; }
    case 'refreshOrders': S.refreshTradeOrders(true); openFeatureV4('market', true); break;
    case 'cyclePrep': {
      const v = S.ensureV34(state);
      const kind = b.dataset.kind;
      const opts = kind==='mainArt' ? ['', 'sword', 'body', 'devour', 'array'] : kind==='offhand' ? ['', 'qingfeng', 'xuanwu', 'danding'] : ['', 'qiPill', 'healPill', 'blood'];
      if(!v.battlePrep) v.battlePrep = {mainArt:'', offhand:'', elixir:''};
      const i = opts.indexOf(v.battlePrep[kind] || '');
      v.battlePrep[kind] = opts[(i + 1) % opts.length];
      saveState(); openFeatureV4('explore', true); break;
    }
    case 'pickBattleStyle': {
      const v = S.ensureV34(state);
      v.battleStyle = b.dataset.style === 'auto' ? '' : b.dataset.style;
      saveState(); openFeatureV4('explore', true); break;
    }
    case 'bossTrial': { closeModal(); S.startHuntFight(1, {boss:true, enemyName:'三阶段太古魔神', powerMul:1.6}); break; }
    case 'openGoalDrawer':
      if(window.V54World) window.V54World.openV54Panel('calendar');
      break;
    case 'refreshBounty': S.refreshBounties(true); saveState(); openFeatureV4('bounty', true); break;
    case 'acceptBounty': S.acceptBounty(b.dataset.id); openFeatureV4('bounty', true); break;
    case 'abandonBounty': S.abandonBounty(b.dataset.id); openFeatureV4('bounty', true); break;
    case 'doBounty': runAndRefresh(()=>S.executeBounty(b.dataset.id, b.dataset.tac)); break;
    case 'peopleFilter': peopleFilterV4 = b.dataset.f; openFeatureV4('people', true); break;
    case 'completeWish': runAndRefresh(()=>S.completeWish(b.dataset.id)); break;
    case 'npcDo': runAndRefresh(()=>S.peopleAction(b.dataset.id, b.dataset.act)); break;
    case 'chooseJob': S.chooseJob(b.dataset.id); openFeatureV4('identity', true); break;
    case 'workJob': runAndRefresh(()=>S.workJob(Number(b.dataset.m)||3)); break;
    case 'joinSect': runAndRefresh(()=>S.joinSectV4(b.dataset.id)); break;
    case 'sectTask': runAndRefresh(()=>S.sectTask(b.dataset.id)); break;
    case 'sectEx': S.sectExchange(b.dataset.what); openFeatureV4('sect', true); break;
    case 'drawFortune': {
      const r = S.drawFortune();
      if(r && r.ok){ const f = r.fortune; openFeatureFeedbackV4 = {title:'灵签 · 【' + f.lv + '】', text:'「' + f.poem + '」\n\n' + f.tip}; openFeatureV4('ming', true); }
      break;
    }
    case 'burnFate': runAndRefresh(()=>S.burnLifeFate(b.dataset.star)); break;
    case 'buyHome': runAndRefresh(()=>S.buyHomeV4(b.dataset.id)); break;
    case 'homeRelax': runAndRefresh(()=>S.homeRelax(b.dataset.id || null)); break;
    case 'repAct': runAndRefresh(()=>S.repAction(b.dataset.act)); break;
    case 'useLifePillNow': { const p = currentOpenFeature(); const r = S.useLifePill(); if(r && r.ok){ if(p) openFeatureV4(p, true); else { window.__v4RestoreRender(); renderGame(); } } break; }
    case 'refineLifeEmbryo': {
      if((state.lifePills||0)<1){ toast('没有延寿丹胚'); break; }
      const p = currentOpenFeature();
      bagAdd('lifePill', 1); state.lifePills--;
      S.useLifePill();
      if(p) openFeatureV4(p, true);
      else { window.__v4RestoreRender(); renderGame(); }
      break;
    }
    case 'usePillBag': if(typeof usePill==='function') usePill(b.dataset.id); window.__v4RestoreRender(); renderGame(); break;
    case 'equipBag': if(typeof equipItem==='function') equipItem(b.dataset.uid); window.__v4RestoreRender(); renderGame(); break;
    case 'unequipBag': if(typeof unequip==='function') unequip(b.dataset.slot); window.__v4RestoreRender(); renderGame(); break;
    case 'sagaNovel': closeModal(); setTimeout(()=>{ if(window.V33Saga) V33Saga.openSagaNovelModal('novel'); }, 10); break;
    case 'sagaPoster': closeModal(); setTimeout(()=>{ if(window.V33Saga) V33Saga.openSagaNovelModal('poster'); }, 10); break;
    case 'sagaReward': closeModal(); setTimeout(()=>{ if(window.V33Saga) V33Saga.openRewardPage(); }, 10); break;
    case 'sagaShare': if(window.V33Saga){ try{ navigator.clipboard?.writeText(V33Saga.generateShareCopy()); toast('分享文案已复制，快去分享吧！'); }catch(_){} } break;
    case 'openSettingsV4': openSettingsV4(); break;
    case 'toggleSound': state.soundOn = !(state.soundOn!==false); saveState(); openSettingsV4(); break;
    case 'toggleMortal': {
      if(state.mortalV4){ S.toggleMortalMode(false); }
      else { state.mortalV4 = true; state.immortalLife = false; S.ensureV34(state); currentTab='mingtu'; saveState(); }
      closeModal(); window.__v4RestoreRender(); renderGame(); break;
    }
    case 'manualSaveV4': saveState(); toast('已手动保存到本地存档'); break;
    case 'exportSaveV4': {
      try{
        const blob = new Blob([JSON.stringify(state)], {type:'application/json'});
        const u = URL.createObjectURL(blob), aEl = document.createElement('a');
        aEl.href = u; aEl.download = '尘缘问道_' + state.name + '_备份.json'; document.body.appendChild(aEl); aEl.click(); aEl.remove();
        setTimeout(()=>URL.revokeObjectURL(u), 2000); toast('存档已导出');
      }catch(e){ toast('导出受限'); }
      break;
    }
    case 'importSaveV4': { const inp = document.getElementById('importFile'); if(inp) inp.click(); break; }
    case 'newLifeConfirm': closeModal(); openNewLifeConfirmV4(); break;
    case 'doFreshLife': {
      const nm = state.name, rt = state.rootId, og = state.originId;
      closeModal();
      S.startFreshCharacter({name:nm, originId:og, rootId:rt});
      window.__v4RestoreRender(); renderGame();
      break;
    }
    case 'heirGo': { const r = S.continueLegacy(b.dataset.key, {}); if(r && r.ok === false) toast(r.text || '这位继承人无法继承'); break; }
    case 'heirChild': { const nm = document.getElementById('v4ChildNameInput')?.value || ''; S.continueLegacy('child', {name:nm}); break; }
    case 'reincV4Go': { const nm = document.getElementById('v4ReincName')?.value || state.name; if(window.V5Rebirth && V5Rebirth.openModal) V5Rebirth.openModal(nm); else S.reincarnateV4({name:nm, rootId:state.rootId}); break; }
    case 'migContinue': legacyPromptOpen = false; closeModal(); S.migrateLegacy('story'); window.__v4RestoreRender(); renderGame(); break;
    case 'migFresh': { legacyPromptOpen = false; closeModal(); S.migrateLegacy('fresh'); window.__v4RestoreRender(); renderGame(); break; }
  }
}, true);
document.addEventListener('click', function(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-cyoffer]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(el.dataset.busy === '1') return;
  const S = window.CYOpen && window.CYOpen.settlement;
  if(!S || typeof S.act !== 'function') return;
  el.dataset.busy = '1'; el.disabled = true;
  const action = el.dataset.cyoffer;
  const r = S.act(state, el.dataset.id, action, { source:'result' });
  if(r && r.ok){
    try { toast(action === 'accept' ? '已接受这条线：请留意期限与违约风险。' : '已放下这条未接的机缘，不扣资源。'); } catch(_){}
    try { if(typeof saveState === 'function') saveState(); } catch(_){}
    const body = document.querySelector('#modalRoot .modal-body[data-v8panel="objectives"]');
    if(body && window.V8Objectives && typeof V8Objectives.panelHtml === 'function'){
      try {
        const html = V8Objectives.panelHtml(state);
        if(html) body.innerHTML = html; else closeModal();
      } catch(_){}
    }
    try { if(typeof renderGame === 'function') renderGame(); } catch(_){}
    const main = document.getElementById('appMain'); if(main) main.scrollTop = 0;
  } else {
    el.disabled = false; el.dataset.busy = '';
    try { toast((r && r.reason) || '这一步没有生效'); } catch(_){}
  }
}, true);
document.addEventListener('click', function(ev){
  const b = ev.target && ev.target.closest ? ev.target.closest('[data-v4act]') : null;
  if(!b || b.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const act = b.dataset.v4act;
  if(act === 'alchPick'){
    const r = S.alchemyPick(b.dataset.heat);
    if(r && r.ok && r.exploded !== undefined && state.mortalDead){ closeModal(); window.__v4RestoreRender(); renderGame(); }
  } else if(act === 'alchAgain'){
    S.startAlchemy(b.dataset.id || 'qi');
  } else if(act === 'huntMove'){
    S.huntMove(b.dataset.move);
    try { window.renderHeader(); } catch(_){}
  }
}, true);
window.addEventListener('keydown', function(e){
  if(!isV4()) return;
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target && e.target.tagName || '').toUpperCase();
  if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
  if(e.key === 'Escape'){
    const mr = document.getElementById('modalRoot');
    if(mr && mr.children.length && !mr.querySelector('#v4TribTitle') && !document.querySelector('#modalRoot .v4-trib-sky')){
      if(!document.getElementById('v4DeathModalOpen')){
        e.preventDefault(); e.stopImmediatePropagation();
        if(typeof tribTimer !== 'undefined' && tribTimer) return;
        closeModal(); window.__v4RestoreRender(); renderGame();
      } else { e.preventDefault(); e.stopImmediatePropagation(); }
    }
    return;
  }
  if(e.key === '5'){ e.preventDefault(); e.stopImmediatePropagation(); return; }
  if(['1','2','3','4'].includes(e.key)){
    e.preventDefault(); e.stopImmediatePropagation();
    if(document.getElementById('modalRoot')?.children.length) return;
    const tabs = activeNavTabs();
    if(tabs[+e.key-1]){ currentTab = tabs[+e.key-1].id; window.__v4RestoreRender(); renderGame(); }
    return;
  }
  if(e.key === '/' || e.key === '`' || e.key === '~'){
    e.preventDefault(); e.stopImmediatePropagation();
    openHubBlockedInV4();
    return;
  }
  if(e.code === 'Space'){
    e.preventDefault(); e.stopImmediatePropagation();
    if(document.getElementById('modalRoot')?.children.length || state.mortalDead) return;
    if(!activeNavTabs().some(t => t.id === 'cult')){ toast('修行尚未在命途里开启'); return; }
    if(currentTab !== 'cult'){ currentTab = 'cult'; window.__v4RestoreRender(); renderGame(); return; }
    const r = S.cultivateStep(state.v34?.mode || 'gentle');
    if(r && r.ok){ state._lastCultFeedback = r; window.__v4RestoreRender(); renderGame(); }
  }
}, true);
const _impV4 = document.getElementById('importFile');
if(_impV4){
  _impV4.addEventListener('change', ()=>{
    setTimeout(()=>{
      try{
        if(state && state.created && !state.mortalV4){ window.__v4RestoreRender(); renderGame(); }
        else if(isV4()){ window.__v4RestoreRender(); renderGame(); }
      }catch(_){}
    }, 450);
  });
}
document.addEventListener('click', function(ev){
  if(ev.target && ev.target.closest && ev.target.closest('[data-close]')){
    setTimeout(()=>{ if(isV4()){ window.__v4RestoreRender(); renderGame(); } }, 25);
  }
}, true);
window.addEventListener('load', ()=>{
  setTimeout(()=>{
    try{
      if(isV4()){
        if(document.querySelector('#modalRoot .modal-sheet')) return;
        window.__v4RestoreRender();
        state.cultModeAuto = false;
        currentTab = 'mingtu';
        renderGame();
      } else if(state && state.created && !state.mortalV4){
        renderGame(); openMigrationPrompt();
      } else if(state && !state.created && !document.querySelector('#modalRoot .modal-sheet')){
        (window.renderOnboarding && window.renderOnboarding());
      }
    }catch(e){ console.warn('v4 load init', e); }
  }, 160);
});
if(window.__cyWrapCloseModal) window.__cyWrapCloseModal();
setTimeout(()=>{
  try{
    if(isV4()){
      if(document.querySelector('#modalRoot .modal-sheet')) return;
      state.cultModeAuto = false;
      if(['mingtu','cult','renjian','bag'].indexOf(currentTab)<0) currentTab = 'mingtu';
      window.__v4RestoreRender(); renderGame();
    }else if(state && state.created && !state.mortalV4){
      renderGame(); openMigrationPrompt();
    }else if(state && !state.created && !document.querySelector('#modalRoot .modal-sheet')){
      (window.renderOnboarding && window.renderOnboarding());
    }
  }catch(e){ console.warn('v4 init render', e); }
}, 40);
V3.v4ui = { openFeature: openFeatureV4, openBreakModal: openBreakModalV4, openSettings: openSettingsV4, render: ()=>window.renderGame() };
})();
