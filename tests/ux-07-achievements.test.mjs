import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { assert, finish } = makeReporter('UX07Achievements');
const shotsDir = path.join(root, 'reports', 'ux', '07-achievements');
fs.mkdirSync(shotsDir, { recursive: true });

console.log('\n[0] 静态门禁：新增文件、IIFE、CYUX 扩展、无副作用/无外部依赖');
{
  const jsPath = path.join(root, 'src/v10_ux_achievements.js');
  const cssPath = path.join(root, 'src/styles/ux-achievements.css');
  const docPath = path.join(root, 'docs/ux/07-achievements.md');
  assert(fs.existsSync(jsPath), '新增 src/v10_ux_achievements.js');
  assert(fs.existsSync(cssPath), '新增 src/styles/ux-achievements.css');
  assert(fs.existsSync(docPath), '交接文档 docs/ux/07-achievements.md 存在');
  const js = fs.readFileSync(jsPath, 'utf8');
  const css = fs.readFileSync(cssPath, 'utf8');
  const code = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert(/^\(function\(\)\{/.test(js.trim()) && /\}\)\(\);\s*$/.test(js.trim()), '模块使用 IIFE 封装');
  assert(/window\.CYUX\s*=\s*window\.CYUX\s*\|\|\s*\{\};/.test(code), '按 window.CYUX = window.CYUX || {} 扩展');
  assert(/window\.CYUX\.achievements\s*=\s*Object\.assign/.test(code) && !/window\.CYUX\s*=\s*\{/.test(code), '不覆盖其他 CYUX 模块');
  const forbidden = [
    ['setInterval', /\bsetInterval\s*\(/],
    ['setTimeout', /\bsetTimeout\s*\(/],
    ['Math.random', /\bMath\s*\.\s*random\s*\(/],
    ['Date.now', /\bDate\s*\.\s*now\s*\(/],
    ['checkAchievements call', /\bcheckAchievements\s*\(/],
    ['claim call', /\bclaim\s*\(/],
    ['tx call', /\btx\s*\(/],
    ['reward call', /\breward\s*\(/],
    ['cost call', /\bcost\s*\(/],
    ['innerHTML', /\binnerHTML\b/],
    ['fetch', /\bfetch\s*\(/],
    ['XMLHttpRequest', /\bXMLHttpRequest\b/],
    ['document.write', /\bdocument\s*\.\s*write\s*\(/]
  ];
  const hits = forbidden.filter(([, re]) => re.test(code)).map(([name]) => name);
  assert(hits.length === 0, '模块无定时器/发奖/校验调用/网络/DOM 写操作', hits);
  const listenerCalls = (code.match(/\.addEventListener\s*\(/g) || []).length;
  assert(listenerCalls === 2 && /__cyuxAchSpaceBound/.test(code) && /'keydown'/.test(code) && /'keyup'/.test(code), '仅 1 组带幂等守卫的 Space keydown/keyup 委托（补偿 V4 全局 Space 拦截）', listenerCalls);
  assert(!/https?:\/\//.test(code) && !/https?:\/\//.test(css) && !/@import/.test(css) && !/url\s*\(/.test(css), 'JS/CSS 无外部资源依赖（离线可用）');
  assert(/\.cyux-ach/.test(css) && /:focus-visible/.test(css) && /@media\s*\(max-width:520px\)/.test(css) && /prefers-reduced-motion/.test(css), 'CSS 含焦点样式、小屏断点与减少动态');
  assert(/html\[data-v10-theme="star"\]/.test(css) && /html\[data-v10-theme="crimson"\]/.test(css) && /var\(--v10-/.test(css), 'CSS 使用 V10 主题变量并兼容三主题');
  assert(!/每日任务|红点/.test(code) && !/领取/.test(code.replace(/无需领取/g, '')), '不包含每日任务/红点/领取逻辑');
}

const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;

try {
  await startFresh(page);
  await page.addStyleTag({ path: path.join(root, 'src/styles/ux-achievements.css') });
  const hasModule = await page.evaluate(() => !!(window.CYUX && window.CYUX.achievements && typeof window.CYUX.achievements.panel === 'function'));
  if(!hasModule) await page.addScriptTag({ path: path.join(root, 'src/v10_ux_achievements.js') });
  const moduleSource = hasModule ? 'built-index.html' : 'src/v10_ux_achievements.js (injected fixture)';
  console.log('  模块来源:', moduleSource);

  await page.evaluate(() => {
    window.__ux07 = (function(){
      function esc(v){
        return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
          return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
        });
      }
      function panelWrap(kind, sub, inner){
        return '<div class="modal-head v10-panel-head"><div class="v10-panel-title-wrap"><h2>成就图鉴</h2>' +
          (sub ? '<div class="v10-panel-sub">' + esc(sub) + '</div>' : '') +
          '</div><button type="button" class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
          '<div class="modal-body v10-panel" data-v10panel="' + esc(kind) + '">' + inner + '</div>';
      }
      const h = { esc:esc, panelWrap:panelWrap };
      const base = JSON.parse(JSON.stringify(state));
      function clone(v){ return JSON.parse(JSON.stringify(v)); }
      function fresh(){ return clone(base); }
      function render(s){ return window.CYUX.achievements.panel(s, h); }
      function cleanupOverlays(){
        try { if(window.V10UI && typeof V10UI.dismissCurtain === 'function') V10UI.dismissCurtain(); } catch(_){}
        try { const c = document.querySelector('.v10-curtain'); if(c) c.remove(); } catch(_){}
        try { document.documentElement.classList.remove('v10-curtain-on'); } catch(_){}
        try { const tb = document.getElementById('toastBox'); if(tb) tb.innerHTML = ''; } catch(_){}
      }
      function show(html){
        cleanupOverlays();
        if(typeof window.openModal === 'function') window.openModal(html, false);
        else document.getElementById('modalRoot').innerHTML = '<div class="modal-backdrop"><section class="modal-sheet" role="dialog" aria-modal="true">' + html + '</section></div>';
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        if(sheet) sheet.classList.add('v10-modal');
        return html;
      }
      function open(s){ return show(render(s)); }
      function close(){ try { if(typeof window.closeModal === 'function') window.closeModal(); } catch(_){} }
      function seedGroup(s, groupId, count, at){
        const C = window.V10Core;
        const c = C.ensure(s);
        const items = C.achievementList(s, { all:true }).filter(function(x){ return x.group === groupId; }).slice(0, count);
        items.forEach(function(item){
          c.achievements[item.id] = { at:Math.max(1, Math.round(typeof at === 'function' ? at(item) : at)), group:item.group };
        });
        return items.length;
      }
      function seedFirst(s, count, at){
        const C = window.V10Core;
        const c = C.ensure(s);
        const list = C.achievementList(s, { all:true });
        const seen = {};
        let n = 0;
        list.forEach(function(item){
          const idx = seen[item.group] || 0;
          seen[item.group] = idx + 1;
          if(idx < count){
            c.achievements[item.id] = { at:Math.max(1, Math.round(typeof at === 'function' ? at(item, idx) : at)), group:item.group };
            n++;
          }
        });
        return n;
      }
      function seedAll(s, at){
        const C = window.V10Core;
        const c = C.ensure(s);
        const list = C.achievementList(s, { all:true });
        list.forEach(function(item){
          c.achievements[item.id] = { at:Math.max(1, Math.round(typeof at === 'function' ? at(item) : at)), group:item.group };
        });
        return list.length;
      }
      function setStoryTarget(s, target){
        const C = window.V10Core;
        if(window.V9Hype && typeof V9Hype.ensure === 'function'){ try { V9Hype.ensure(s); } catch(_){} }
        s.v9Hype = s.v9Hype && typeof s.v9Hype === 'object' ? s.v9Hype : {};
        const g = C.achievementGroups(s).find(function(x){ return x.id === 'story'; });
        const cur = g ? Number(g.value) || 0 : 0;
        const need = target - cur;
        s.v9Hype.value = Math.max(0, (Number(s.v9Hype.value) || 0) + need * 50);
        const after = C.achievementGroups(s).find(function(x){ return x.id === 'story'; });
        return after ? after.value : -1;
      }
      return {
        esc:esc, panelWrap:panelWrap, h:h, clone:clone, fresh:fresh, render:render, show:show, open:open, close:close,
        cleanupOverlays:cleanupOverlays,
        seedGroup:seedGroup, seedFirst:seedFirst, seedAll:seedAll, setStoryTarget:setStoryTarget
      };
    })();
  });

  console.log('\n[1] 0 条记录：空状态、真实 0/200、近期目标、无泄露、无副作用');
  {
    const res = await page.evaluate(() => {
      const s = __ux07.fresh();
      s.v10Core.achievements = {};
      V10Core.ensure(s);
      state = s;
      const before = JSON.stringify(s);
      const snapBefore = {
        achievements:JSON.stringify(s.v10Core.achievements),
        stones:s.stones, logs:s.v10Core.logs.length, tx:s.v10Core.tx.length, claims:Object.keys(s.v10Core.claims).length
      };
      const spies = { check:0, claim:0, tx:0, reward:0, cost:0, log:0 };
      const orig = { checkAchievements:V10Core.checkAchievements, claim:V10Core.claim, tx:V10Core.tx, reward:V10Core.reward, cost:V10Core.cost, log:V10Core.log };
      V10Core.checkAchievements = function(){ spies.check++; return orig.checkAchievements.apply(this, arguments); };
      V10Core.claim = function(){ spies.claim++; return orig.claim.apply(this, arguments); };
      V10Core.tx = function(){ spies.tx++; return orig.tx.apply(this, arguments); };
      V10Core.reward = function(){ spies.reward++; return orig.reward.apply(this, arguments); };
      V10Core.cost = function(){ spies.cost++; return orig.cost.apply(this, arguments); };
      V10Core.log = function(){ spies.log++; return orig.log.apply(this, arguments); };
      let html1 = '', html2 = '', html3 = '', err = null;
      try {
        html1 = __ux07.render(s);
        html2 = __ux07.render(s);
        html3 = __ux07.render(s);
      } catch(e){ err = String(e && e.stack || e); }
      V10Core.checkAchievements = orig.checkAchievements;
      V10Core.claim = orig.claim;
      V10Core.tx = orig.tx;
      V10Core.reward = orig.reward;
      V10Core.cost = orig.cost;
      V10Core.log = orig.log;
      const after = JSON.stringify(s);
      const all = V10Core.achievementList(s, { all:true });
      const hiddenLocked = all.filter(function(x){ return x.hidden && !x.unlocked; });
      const leaks = hiddenLocked.filter(function(x){ return html1.indexOf(x.title) >= 0 || html1.indexOf(x.condition) >= 0; }).map(function(x){ return x.id; });
      return {
        err:err,
        html:html1,
        same:html1 === html2 && html2 === html3,
        pure:before === after,
        spies:spies,
        snapBefore:snapBefore,
        snapAfter:{
          achievements:JSON.stringify(s.v10Core.achievements),
          stones:s.stones, logs:s.v10Core.logs.length, tx:s.v10Core.tx.length, claims:Object.keys(s.v10Core.claims).length
        },
        leaks:leaks,
        counts:{
          total:all.length,
          unlocked:all.filter(function(x){ return x.unlocked; }).length,
          hiddenLocked:hiddenLocked.length,
          details:(html1.match(/<details\b/g) || []).length,
          items:(html1.match(/data-cyux-state=/g) || []).length,
          buttons:(html1.match(/<button\b(?![^>]*data-close="1")/g) || []).length,
          placeholders:(html1.match(/data-cyux-state="hidden"/g) || []).length
        }
      };
    });
    assert(!res.err, '0 条记录渲染无异常', res.err);
    assert(res.same && res.pure, '重复渲染 HTML 完全一致，state 全量 JSON 不变');
    assert(res.spies.check === 0 && res.spies.claim === 0 && res.spies.tx === 0 && res.spies.reward === 0 && res.spies.cost === 0 && res.spies.log === 0, '打开图鉴不调用校验/发奖/结算/日志', res.spies);
    assert(JSON.stringify(res.snapAfter) === JSON.stringify(res.snapBefore), '成就、资源、日志、账本、领取记录前后一致', { before:res.snapBefore, after:res.snapAfter });
    assert(res.counts.total === 200 && res.counts.unlocked === 0 && res.counts.hiddenLocked === 20, '真实 0/200 记录、20 项隐藏未解锁', res.counts);
    assert(res.counts.details === 10 && res.counts.items === 200 && res.counts.placeholders === 20 && res.counts.buttons === 0, '十卷折叠、200 项可查看、20 个隐藏占位、无按钮', res.counts);
    assert(res.html.includes('成就会随经历自动记录，无需领取。'), '开头显示“成就会随经历自动记录，无需领取。”');
    assert(/class="cyux-ach-count"><b>0<\/b><span>\/ 200<\/span>/.test(res.html) && res.html.includes('尚无达成记录'), '显示真实 0/200 总进度与空记录状态');
    assert(res.html.includes('再过 2 个月') && res.html.includes('当前第 1 月 / 目标第 3 月'), '0 条记录时给出由实际月份算出的近期目标（再过 2 个月）');
    assert(res.leaks.length === 0, '0 条记录时不泄露任何未解锁隐藏名/条件', res.leaks);
    assert(!/每日任务/.test(res.html) && !res.html.replace(/无需领取/g, '').includes('领取') && !/data-v10ui="(claim|reward|draw|task)/i.test(res.html), '无每日任务、领取按钮或领奖入口');
    assert(!/\stitle=/.test(res.html), '面板不输出 title tooltip 属性，避免隐藏信息从 tooltip 泄露');
    await page.evaluate(() => {
      const s = __ux07.fresh();
      s.v10Core.achievements = {};
      V10Core.ensure(s);
      state = s;
      __ux07.open(s);
    });
    await page.waitForTimeout(320);
    await page.screenshot({ path: path.join(shotsDir, '01-empty-top.png') });
    await page.evaluate(() => __ux07.close());
  }

  console.log('\n[2] 普通进度：真实进度、同月达成、实际月份动态计算');
  {
    const res = await page.evaluate(() => {
      const s = __ux07.fresh();
      s.worldMonths = 4;
      V10Core.ensure(s);
      const beforeCount = V10Core.achievementList(s, { all:true }).filter(function(x){ return x.unlocked; }).length;
      V10Core.checkAchievements(s);
      const list = V10Core.achievementList(s, { all:true });
      const unlocked = list.filter(function(x){ return x.unlocked; });
      const life02 = list.find(function(x){ return x.id === 'life_02'; });
      const html = __ux07.render(s);
      const s5 = JSON.parse(JSON.stringify(s));
      s5.worldMonths = 5;
      const html5 = __ux07.render(s5);
      const fresh = __ux07.fresh();
      const htmlFresh = __ux07.render(fresh);
      const rec = (htmlFresh.match(/cyux-ach-block cyux-ach-recent[\s\S]*?<\/section>/) || [''])[0];
      return {
        beforeCount:beforeCount,
        unlockedCount:unlocked.length,
        life02At:life02 && life02.unlockedAt,
        life02Unlocked:!!(life02 && life02.unlocked),
        html:html,
        html5:html5,
        hasGoal:html.includes('半载风雨') && html.includes('再过 2 个月') && html.includes('当前第 4 月 / 目标第 6 月'),
        hasGoal5:html5.includes('再过 1 个月') && html5.includes('当前第 5 月 / 目标第 6 月'),
        hasRecentSingle:html.includes('第 4 月达成') && html.includes('更早的达成记录可在下方十卷查看。'),
        freshRecent:rec,
        freshTie:rec.includes('第 1 月 · 同月达成 4 项') && rec.includes('同月达成'),
        numbered:/\b(1\.|2\.|3\.)\s*[\u4e00-\u9fa5]/.test(rec)
      };
    });
    assert(res.beforeCount === 4 && res.unlockedCount === 5 && res.life02Unlocked && res.life02At === 4, '普通进度：第 4 月真实解锁 5 项（出生纪念 4 项，第 4 月新解锁 life_02 1 项）', { before:res.beforeCount, unlocked:res.unlockedCount, at:res.life02At });
    assert(res.html.includes('<b>5</b><span>/ 200</span>') && res.html.includes('总进度 2.5%'), '总进度与真实记录一致（5/200，2.5%）');
    assert(res.hasGoal, '下个目标按实际月份计算：半载风雨，再过 2 个月（第 4 月 → 第 6 月）');
    assert(res.hasGoal5, '同一记录改为第 5 月时下个目标动态变为“再过 1 个月”，未写死');
    assert(res.hasRecentSingle, '最近达成显示第 4 月单月达成，并提示更早记录在十卷');
    assert(res.freshTie && !res.numbered, '同月解锁 10 项只显示“同月达成”，不虚构顺序', res.freshRecent.slice(0, 220));
  }

  console.log('\n[3] 某卷只剩隐藏项 / 全部只剩隐藏项：不泄露隐藏名、条件、阈值');
  {
    const res = await page.evaluate(() => {
      const one = __ux07.fresh();
      one.v10Core.achievements = {};
      V10Core.ensure(one);
      __ux07.seedGroup(one, 'battle', 18, 30);
      __ux07.seedGroup(one, 'life', 2, 20);
      const coreBattle = V10Core.achievementGroups(one).find(function(g){ return g.id === 'battle'; });
      const htmlOne = __ux07.render(one);
      const battleDetails = (htmlOne.match(/<details[^>]*data-cyux-group="battle"[\s\S]*?<\/details>/) || [''])[0];
      const goalOne = (htmlOne.match(/cyux-ach-block cyux-ach-goal[\s\S]*?<\/section>/) || [''])[0];
      const battleHidden = V10Core.achievementList(one, { all:true }).filter(function(x){ return x.group === 'battle' && x.hidden; });

      const allHidden = __ux07.fresh();
      allHidden.v10Core.achievements = {};
      V10Core.ensure(allHidden);
      const seeded = __ux07.seedFirst(allHidden, 18, 30);
      const htmlAll = __ux07.render(allHidden);
      const allList = V10Core.achievementList(allHidden, { all:true });
      const hiddenLocked = allList.filter(function(x){ return x.hidden && !x.unlocked; });
      const leaks = hiddenLocked.filter(function(x){ return htmlAll.indexOf(x.title) >= 0 || htmlAll.indexOf(x.condition) >= 0; }).map(function(x){ return x.id; });
      const perGroupLeaks = [];
      const attrLeaks = [];
      const detailsRe = /<details[^>]*data-cyux-group="([^"]+)"[\s\S]*?<\/details>/g;
      let m;
      while((m = detailsRe.exec(htmlAll))){
        const gid = m[1];
        const sec = m[0];
        hiddenLocked.filter(function(x){ return x.group === gid; }).forEach(function(x){
          if(sec.indexOf(String(x.threshold)) >= 0) perGroupLeaks.push(gid + ':' + x.id + ':threshold');
          if(sec.indexOf(x.title) >= 0) perGroupLeaks.push(gid + ':' + x.id + ':title');
          if(sec.indexOf(x.condition) >= 0) perGroupLeaks.push(gid + ':' + x.id + ':condition');
          const attrRe = /(?:aria-label|aria-valuemax|aria-valuenow|title|data-[a-z-]+)="([^"]*)"/g;
          let a;
          while((a = attrRe.exec(sec))){
            if(a[1].indexOf(x.title) >= 0 || a[1].indexOf(x.condition) >= 0) attrLeaks.push(gid + ':' + x.id + ':' + a[0]);
          }
        });
      }
      const goalAll = (htmlAll.match(/cyux-ach-block cyux-ach-goal[\s\S]*?<\/section>/) || [''])[0];
      const summariesHidden = (htmlAll.match(/cyux-ach-gsum-next">还有隐藏成就待发现</g) || []).length;
      return {
        coreBattleNextHidden:!!(coreBattle && coreBattle.next && coreBattle.next.hidden),
        coreBattleNextTitle:coreBattle && coreBattle.next ? coreBattle.next.title : '',
        oneSummaryHidden:/cyux-ach-gsum-next">还有隐藏成就待发现</.test(battleDetails),
        oneBattleCount:battleDetails.includes('<em>18/20</em>'),
        oneBattleLeaks:battleHidden.filter(function(x){ return battleDetails.indexOf(x.title) >= 0 || battleDetails.indexOf(x.condition) >= 0 || battleDetails.indexOf(String(x.threshold)) >= 0; }).map(function(x){ return x.id; }),
        onePlaceholders:(battleDetails.match(/data-cyux-state="hidden"/g) || []).length,
        oneGoalNotBattleHidden:goalOne.indexOf(coreBattle.next.title) < 0,
        oneGoalText:(goalOne.match(/cyux-ach-goal-main">([^<]*)</) || [])[1],
        seeded:seeded,
        allProgress:htmlAll.includes('<b>180</b><span>/ 200</span>') && htmlAll.includes('总进度 90%'),
        leaks:leaks,
        perGroupLeaks:perGroupLeaks,
        attrLeaks:attrLeaks,
        summariesHidden:summariesHidden,
        goalHidden:goalAll.includes('还有隐藏成就待发现'),
        goalHiddenOnly:!goalAll.includes('全部圆满'),
        placeholdersAll:(htmlAll.match(/data-cyux-state="hidden"/g) || []).length,
        barsAll:(htmlAll.match(/cyux-ach-ibar/g) || []).length,
        noDone:!htmlAll.includes('此卷已圆满') && !htmlAll.includes('全部圆满')
      };
    });
    assert(res.coreBattleNextHidden && res.coreBattleNextTitle.length > 0, '核心 achievementGroups().next 在该状态确实指向隐藏项（旧逻辑会泄露）');
    assert(res.oneSummaryHidden && res.oneBattleCount && res.onePlaceholders === 2, '某卷只剩隐藏项：显示 18/20 与“还有隐藏成就待发现”，2 个占位', res);
    assert(res.oneBattleLeaks.length === 0, '该卷 DOM 不含未解锁隐藏名、条件、阈值', res.oneBattleLeaks);
    assert(res.oneGoalNotBattleHidden && !/万劫不磨|战道极巅|战斗达到 900|战斗达到 1200/.test(JSON.stringify(res.oneGoalText)), '推荐不指向隐藏项，改推非隐藏目标', res.oneGoalText);
    assert(res.seeded === 180 && res.allProgress, '全部只剩隐藏项：180/200（90%）真实进度');
    assert(res.leaks.length === 0 && res.perGroupLeaks.length === 0 && res.attrLeaks.length === 0, '全部只剩隐藏项时全 DOM/ARIA/tooltip/属性均不泄露隐藏名、条件、阈值', { leaks:res.leaks, group:res.perGroupLeaks, attr:res.attrLeaks });
    assert(res.summariesHidden === 10 && res.goalHidden && res.goalHiddenOnly, '十卷与推荐均写“还有隐藏成就待发现”，不误报全部圆满', { summaries:res.summariesHidden, goalHidden:res.goalHidden });
    assert(res.placeholdersAll === 20 && res.barsAll === 0, '隐藏占位无进度条/阈值暗示（20 个占位、0 个进度条）', { placeholders:res.placeholdersAll, bars:res.barsAll });
    assert(res.noDone, '未圆满时不会出现“此卷已圆满/全部圆满”');
    await page.evaluate(() => {
      const s = __ux07.fresh();
      s.v10Core.achievements = {};
      V10Core.ensure(s);
      __ux07.seedGroup(s, 'battle', 18, 30);
      __ux07.seedGroup(s, 'life', 2, 20);
      state = s;
      __ux07.open(s);
      const d = document.querySelector('#modalRoot [data-cyux-group="battle"]');
      if(d) d.open = true;
    });
    await page.waitForTimeout(320);
    await page.evaluate(() => {
      const d = document.querySelector('#modalRoot [data-cyux-group="battle"]');
      if(d) d.scrollIntoView({ block:'start' });
    });
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(shotsDir, '02-hidden-only.png') });
    await page.evaluate(() => {
      const d = document.querySelector('#modalRoot [data-cyux-group="battle"]');
      const ph = d ? d.querySelector('[data-cyux-state="hidden"]') : null;
      if(ph) ph.scrollIntoView({ block:'center' });
    });
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(shotsDir, '02-hidden-placeholders.png') });
    await page.evaluate(() => __ux07.close());
  }

  console.log('\n[4] 整卷圆满、刚解锁隐藏项：已达成隐藏项正常展示，剩余隐藏仍保密');
  {
    const res = await page.evaluate(() => {
      const life = __ux07.fresh();
      life.worldMonths = 6000;
      V10Core.ensure(life);
      V10Core.checkAchievements(life);
      const lifeList = V10Core.achievementList(life, { all:true });
      const lifeItems = lifeList.filter(function(x){ return x.group === 'life'; });
      const lifeUnlockedHidden = lifeItems.filter(function(x){ return x.hidden && x.unlocked; });
      const htmlLife = __ux07.render(life);
      const lifeDetails = (htmlLife.match(/<details[^>]*data-cyux-group="life"[\s\S]*?<\/details>/) || [''])[0];
      const lifeLockedHiddenOther = lifeList.filter(function(x){ return x.hidden && !x.unlocked; });

      const story = __ux07.fresh();
      story.worldMonths = 50;
      V10Core.ensure(story);
      const storyValue = __ux07.setStoryTarget(story, 780);
      V10Core.checkAchievements(story);
      const storyList = V10Core.achievementList(story, { all:true });
      const story19 = storyList.find(function(x){ return x.id === 'story_19'; });
      const story20 = storyList.find(function(x){ return x.id === 'story_20'; });
      const htmlStory = __ux07.render(story);
      const storyDetails = (htmlStory.match(/<details[^>]*data-cyux-group="story"[\s\S]*?<\/details>/) || [''])[0];
      const recentStory = (htmlStory.match(/cyux-ach-block cyux-ach-recent[\s\S]*?<\/section>/) || [''])[0];
      const otherHiddenLocked = storyList.filter(function(x){ return x.hidden && !x.unlocked && x.group !== 'story'; });
      return {
        lifeUnlockedCount:lifeItems.filter(function(x){ return x.unlocked; }).length,
        lifeHiddenTitles:lifeUnlockedHidden.map(function(x){ return x.title; }),
        lifeSummaryDone:/cyux-ach-gsum-next">此卷已圆满</.test(lifeDetails),
        lifeCount20:lifeDetails.includes('<em>20/20</em>'),
        lifeHiddenShown:lifeUnlockedHidden.every(function(x){ return lifeDetails.includes(x.title) && lifeDetails.includes(x.condition); }),
        lifeOtherLeaks:lifeLockedHiddenOther.filter(function(x){ return htmlLife.indexOf(x.title) >= 0 || htmlLife.indexOf(x.condition) >= 0; }).map(function(x){ return x.id; }),
        lifeRecent:htmlLife.includes('第 6000 月 · 同月达成 19 项'),
        storyValue:storyValue,
        story19Unlocked:!!(story19 && story19.unlocked),
        story19Title:story19 && story19.title,
        story19Condition:story19 && story19.condition,
        story19At:story19 && story19.unlockedAt,
        story20Unlocked:!!(story20 && story20.unlocked),
        story20Title:story20 && story20.title,
        story20Condition:story20 && story20.condition,
        storyCount:storyDetails.includes('<em>19/20</em>'),
        storySummaryHidden:/cyux-ach-gsum-next">还有隐藏成就待发现</.test(storyDetails),
        storyUnlockedHiddenShown:storyDetails.includes(story19.title) && storyDetails.includes(story19.condition) && storyDetails.includes('第 50 月达成'),
        storyPlaceholders:(storyDetails.match(/data-cyux-state="hidden"/g) || []).length,
        storyLeaksLocked:storyDetails.indexOf(story20.title) >= 0 || storyDetails.indexOf(story20.condition) >= 0 || storyDetails.indexOf('1000') >= 0,
        storyRecentShown:recentStory.includes(story19.title) && recentStory.includes('同月达成') && recentStory.indexOf('？？？') < 0,
        storyFormulaShown:storyDetails.includes('不是选择次数') && storyDetails.includes('故事综合值'),
        otherLeaks:otherHiddenLocked.filter(function(x){ return htmlStory.indexOf(x.title) >= 0 || htmlStory.indexOf(x.condition) >= 0; }).map(function(x){ return x.id; })
      };
    });
    assert(res.lifeUnlockedCount === 20 && res.lifeSummaryDone && res.lifeCount20, '整卷圆满：岁月 20/20 且显示“此卷已圆满”', { count:res.lifeUnlockedCount, done:res.lifeSummaryDone });
    assert(res.lifeHiddenShown && res.lifeOtherLeaks.length === 0, '整卷圆满的隐藏项正常展示标题/条件，其他卷未解锁隐藏项仍保密', { titles:res.lifeHiddenTitles, leaks:res.lifeOtherLeaks });
    assert(res.lifeRecent, '整卷同月解锁 19 项显示“第 6000 月 · 同月达成 19 项”');
    assert(res.storyValue === 780 && res.story19Unlocked && res.story19At === 50 && !res.story20Unlocked, '刚解锁隐藏项：story_19 在第 50 月解锁，story_20 仍未解锁', { value:res.storyValue, at:res.story19At });
    assert(res.storyCount && res.storySummaryHidden && res.storyPlaceholders === 1, '该卷 19/20，仍显示“还有隐藏成就待发现”与 1 个占位', { count:res.storyCount, hidden:res.storySummaryHidden, placeholders:res.storyPlaceholders });
    assert(res.storyUnlockedHiddenShown && res.storyRecentShown, '已达成隐藏项在详情与最近达成中正常展示，无问号', { title:res.story19Title, condition:res.story19Condition });
    assert(!res.storyLeaksLocked, '剩余未解锁隐藏项名称/条件/阈值不泄露', { title:res.story20Title, condition:res.story20Condition });
    assert(res.storyFormulaShown, '故事卷说明综合值来源，不误报为选择次数');
    assert(res.otherLeaks.length === 0, '其他卷未解锁隐藏项不泄露', res.otherLeaks);
  }

  console.log('\n[5] 全部完成：200/200、十卷圆满、全部隐藏项正常展示');
  {
    const res = await page.evaluate(() => {
      const s = __ux07.fresh();
      s.v10Core.achievements = {};
      V10Core.ensure(s);
      const seeded = __ux07.seedAll(s, function(item){ return 20 + item.index; });
      const html = __ux07.render(s);
      const all = V10Core.achievementList(s, { all:true });
      const hidden = all.filter(function(x){ return x.hidden; });
      const recent = (html.match(/cyux-ach-block cyux-ach-recent[\s\S]*?<\/section>/) || [''])[0];
      const goal = (html.match(/cyux-ach-block cyux-ach-goal[\s\S]*?<\/section>/) || [''])[0];
      const summariesDone = (html.match(/cyux-ach-gsum-next">此卷已圆满</g) || []).length;
      return {
        seeded:seeded,
        total200:html.includes('<b>200</b><span>/ 200</span>') && html.includes('总进度 100%') && html.includes('十卷全部圆满'),
        goalDone:goal.includes('全部圆满') && goal.includes('十卷 200 项成就已全部达成'),
        noHiddenRemain:!html.includes('还有隐藏成就待发现'),
        summariesDone:summariesDone,
        allHiddenShown:hidden.every(function(x){ return html.includes(x.title) && html.includes(x.condition); }),
        hiddenCount:hidden.length,
        placeholders:(html.match(/data-cyux-state="hidden"/g) || []).length,
        unlockedItems:(html.match(/data-cyux-state="unlocked"/g) || []).length,
        recentTie:recent.includes('第 39 月 · 同月达成 10 项'),
        recentHasHidden:hidden.filter(function(x){ return x.index === 19; }).every(function(x){ return recent.includes(x.title); }),
        recentNoMask:recent.indexOf('？？？') < 0,
        completeGroupsText:html.includes('10/10 卷已圆满')
      };
    });
    assert(res.seeded === 200 && res.total200, '全部完成：真实 200/200、100%、十卷全部圆满', res);
    assert(res.goalDone && res.noHiddenRemain && res.summariesDone === 10 && res.completeGroupsText, '下个目标显示“全部圆满”，十卷均“此卷已圆满”，不再提示隐藏待发现');
    assert(res.hiddenCount === 20 && res.allHiddenShown && res.placeholders === 0 && res.unlockedItems === 200, '全部隐藏项达成后正常展示，200 项均已解锁、0 个占位');
    assert(res.recentTie && res.recentHasHidden && res.recentNoMask, '同月达成的 10 项隐藏成就并列展示，无问号、无虚构顺序');
    await page.evaluate(() => {
      const s = __ux07.fresh();
      s.v10Core.achievements = {};
      V10Core.ensure(s);
      __ux07.seedAll(s, function(item){ return 20 + item.index; });
      state = s;
      __ux07.open(s);
    });
    await page.waitForTimeout(320);
    await page.screenshot({ path: path.join(shotsDir, '03-all-complete.png') });
    await page.evaluate(() => __ux07.close());
  }

  console.log('\n[6] 读档与转世：读取当前存档、无缓存串档、跨世保留成就');
  {
    const res = await page.evaluate(async () => {
      const C = V10Core;
      const slotId = 'ux07_slot_a';
      try { if(V10Wire && V10Wire.save && V10Wire.save.remove) V10Wire.save.remove(slotId); } catch(_){}
      const a = __ux07.fresh();
      a.worldMonths = 4;
      C.ensure(a);
      C.checkAchievements(a);
      const aCount = C.achievementList(a, { all:true }).filter(function(x){ return x.unlocked; }).length;
      const htmlA1 = __ux07.render(a);
      const saveRes = V10Wire.save.save(a, 'UX07-普通进度', slotId);

      const b = __ux07.fresh();
      b.v10Core.achievements = {};
      C.ensure(b);
      __ux07.seedAll(b, function(item){ return 20 + item.index; });
      const htmlB = __ux07.render(b);
      const htmlA2 = __ux07.render(a);

      state = b;
      try { renderGame(); } catch(_){}
      let loadRes = null;
      try { loadRes = V10Wire.save.load(slotId); } catch(err){ loadRes = { ok:false, msg:String(err && err.message || err) }; }
      await new Promise(function(resolve){ setTimeout(resolve, 160); });
      const loaded = state;
      const loadedCount = loaded && loaded.v10Core ? C.achievementList(loaded, { all:true }).filter(function(x){ return x.unlocked; }).length : -1;
      const htmlLoaded = loaded ? __ux07.render(loaded) : '';
      try { if(V10Wire && V10Wire.save && V10Wire.save.remove) V10Wire.save.remove(slotId); } catch(_){}

      const r = __ux07.fresh();
      r.worldMonths = 50;
      C.ensure(r);
      __ux07.setStoryTarget(r, 780);
      C.checkAchievements(r);
      const beforeList = C.achievementList(r, { all:true });
      const beforeAchievements = JSON.stringify(r.v10Core.achievements);
      const beforeHidden = beforeList.find(function(x){ return x.id === 'story_19'; });
      const beforeCount = beforeList.filter(function(x){ return x.unlocked; }).length;
      const htmlBefore = __ux07.render(r);
      state = r;
      r.ageMonths = 7200;
      r.realm = 6;
      r.layer = 4;
      r.hp = 0;
      r.mortalDead = true;
      let reincErr = null;
      try {
        V34Systems.reincarnateV4({ name:'再世道人', rootId:r.rootId, talentId:(r.talentsV5 && r.talentsV5[0]) || undefined });
      } catch(err){ reincErr = String(err && err.message || err); }
      const after = state;
      const afterCore = after && after.v10Core ? C.ensure(after) : null;
      const afterList = after ? C.achievementList(after, { all:true }) : [];
      const afterCount = afterList.filter(function(x){ return x.unlocked; }).length;
      const afterHidden = afterList.find(function(x){ return x.id === 'story_19'; });
      const htmlAfter = after ? __ux07.render(after) : '';
      const beforeSnapshot = JSON.stringify(afterCore ? afterCore.achievements : {});
      __ux07.render(after);
      const afterSnapshot = JSON.stringify(afterCore ? afterCore.achievements : {});
      return {
        aCount:aCount,
        saveOk:!!(saveRes && saveRes.ok),
        bAll:htmlB.includes('<b>200</b><span>/ 200</span>') && htmlB.includes('全部圆满'),
        noCache:htmlA1 === htmlA2 && !htmlA1.includes('全部圆满'),
        loadOk:!!(loadRes && loadRes.ok),
        loadMsg:loadRes && (loadRes.msg || loadRes.text),
        loadedCount:loadedCount,
        loadedHtml:htmlLoaded.includes('<b>5</b><span>/ 200</span>') && htmlLoaded.includes('半载风雨') && htmlLoaded.includes('再过 2 个月') && !htmlLoaded.includes('全部圆满'),
        reincErr:reincErr,
        reincCreated:!!(after && after.created) && after.ageMonths === 0 && !after.mortalDead,
        beforeCount:beforeCount,
        beforeHiddenUnlocked:!!(beforeHidden && beforeHidden.unlocked),
        beforeHiddenTitle:beforeHidden && beforeHidden.title,
        beforeHtmlHasHidden:htmlBefore.includes(beforeHidden.title),
        afterCount:afterCount,
        afterHiddenUnlocked:!!(afterHidden && afterHidden.unlocked),
        afterHiddenAt:afterHidden && afterHidden.unlockedAt,
        afterHtmlHasHidden:htmlAfter.includes(beforeHidden.title),
        afterProgressHasCount:htmlAfter.includes('<b>' + afterCount + '</b><span>/ 200</span>'),
        preserved:afterSnapshot === beforeSnapshot,
        afterLeaks:afterList.filter(function(x){ return x.hidden && !x.unlocked; }).filter(function(x){ return htmlAfter.indexOf(x.title) >= 0 || htmlAfter.indexOf(x.condition) >= 0; }).map(function(x){ return x.id; })
      };
    });
    assert(res.saveOk && res.aCount === 5, '读档前：真实存档写入成功（5 项成就）', res);
    assert(res.bAll && res.noCache, '同一模块连续渲染不同状态无缓存串档，面板严格读取传入状态');
    assert(res.loadOk && res.loadedCount === 5 && res.loadedHtml, '真实读档后恢复 5/200 与第 4 月目标，不沿用 200 完成态', { ok:res.loadOk, count:res.loadedCount, msg:res.loadMsg });
    assert(!res.reincErr && res.reincCreated, '真实转世流程成功：新人生 0 岁、未死亡', res.reincErr);
    assert(res.beforeHiddenUnlocked && res.beforeHtmlHasHidden && res.afterHiddenUnlocked && res.afterHiddenAt === 50, '转世前已解锁隐藏项，转世后同一记录（第 50 月）仍保留', { before:res.beforeHiddenTitle, at:res.afterHiddenAt });
    assert(res.afterCount >= res.beforeCount && res.afterProgressHasCount && res.afterHtmlHasHidden, '转世后真实总进度与已达成隐藏项正常展示', { before:res.beforeCount, after:res.afterCount });
    assert(res.preserved, '转世后打开图鉴不改变成就记录');
    assert(res.afterLeaks.length === 0, '转世后未解锁隐藏项仍不泄露', res.afterLeaks);
  }

  console.log('\n[7] 三主题：底色/文字/横幅随主题真实变化，三主题截图');
  {
    const res = await page.evaluate(() => {
      const s = __ux07.fresh();
      s.worldMonths = 4;
      V10Core.ensure(s);
      V10Core.checkAchievements(s);
      state = s;
      const out = {};
      function rgbOf(v){
        const m = String(v).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
      }
      function lumOf(rgb){
        const c = rgb.map(function(v){ v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      }
      function ratio(fg, bg){
        const a = rgbOf(fg), b = rgbOf(bg);
        if(!a || !b) return null;
        const la = lumOf(a), lb = lumOf(b);
        return Math.round((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05) * 100) / 100;
      }
      function pair(fgSel, bgSel){
        const fgEl = document.querySelector(fgSel), bgEl = document.querySelector(bgSel);
        if(!fgEl || !bgEl) return null;
        return ratio(getComputedStyle(fgEl).color, getComputedStyle(bgEl).backgroundColor);
      }
      ['ink', 'star', 'crimson'].forEach(function(theme){
        V10UI.applyTheme(theme, state, true);
        __ux07.open(s);
        const pick = function(sel){
          const el = document.querySelector(sel);
          if(!el) return null;
          const cs = getComputedStyle(el);
          return { color:cs.color, bg:cs.backgroundColor, bgImage:cs.backgroundImage, border:cs.borderColor };
        };
        out[theme] = {
          attr:document.documentElement.getAttribute('data-v10-theme'),
          hero:pick('.cyux-ach-hero'),
          block:pick('.cyux-ach-block'),
          goal:pick('.cyux-ach-goal-card'),
          itemLocked:pick('.cyux-ach-item.is-locked'),
          itemOn:pick('.cyux-ach-item.is-unlocked'),
          summary:pick('.cyux-ach-group summary'),
          body:pick('#modalRoot .modal-body'),
          contrast:{
            blockTitle:pair('.cyux-ach-block-head h3', '.cyux-ach-block'),
            goalMain:pair('.cyux-ach-goal-main', '.cyux-ach-goal-card'),
            goalSource:pair('.cyux-ach-source', '.cyux-ach-goal-card'),
            lockedTitle:pair('.cyux-ach-item.is-locked .cyux-ach-item-head b', '.cyux-ach-item.is-locked'),
            lockedCond:pair('.cyux-ach-item.is-locked .cyux-ach-cond', '.cyux-ach-item.is-locked'),
            lockedProgress:pair('.cyux-ach-item.is-locked .cyux-ach-progress', '.cyux-ach-item.is-locked'),
            summaryNext:pair('.cyux-ach-gsum-next', '.cyux-ach-group'),
            metric:pair('.cyux-ach-metric', '.cyux-ach-group'),
            unlockedTitle:pair('.cyux-ach-item.is-unlocked .cyux-ach-item-head b', '.cyux-ach-block')
          }
        };
        __ux07.close();
      });
      return out;
    });
    assert(res.ink.attr === 'ink' && res.star.attr === 'star' && res.crimson.attr === 'crimson', '三主题切换写入 html[data-v10-theme]');
    assert(res.ink.block.bg !== res.star.block.bg && res.star.block.bg !== res.crimson.block.bg && res.ink.block.bg !== res.crimson.block.bg, '三主题下面板底色真实不同', { ink:res.ink.block.bg, star:res.star.block.bg, crimson:res.crimson.block.bg });
    assert(res.ink.block.color !== res.star.block.color && res.star.block.color !== res.crimson.block.color && res.ink.block.color !== res.crimson.block.color, '三主题下面板文字色真实不同', { ink:res.ink.block.color, star:res.star.block.color, crimson:res.crimson.block.color });
    assert(res.ink.hero.bgImage !== res.star.hero.bgImage && res.star.hero.bgImage !== res.crimson.hero.bgImage && res.ink.hero.bgImage !== res.crimson.hero.bgImage, '三主题下总进度横幅使用各自主题渐变', { ink:res.ink.hero.bgImage, star:res.star.hero.bgImage, crimson:res.crimson.hero.bgImage });
    assert(res.ink.goal.bg !== res.star.goal.bg && res.star.goal.bg !== res.crimson.goal.bg && res.ink.itemOn.border !== res.star.itemOn.border, '目标卡与已达成卡片颜色随主题变化');
    const contrastFailures = [];
    for(const theme of ['ink', 'star', 'crimson']){
      const c = res[theme].contrast || {};
      Object.keys(c).forEach(function(key){
        if(!(c[key] >= 4.5)) contrastFailures.push(theme + '.' + key + '=' + c[key]);
      });
    }
    assert(contrastFailures.length === 0, '三主题主要文字/来源/进度对比度均 ≥ 4.5', contrastFailures);
    for(const theme of ['ink', 'star', 'crimson']){
      await page.evaluate((theme) => {
        const s = __ux07.fresh();
        s.worldMonths = 4;
        V10Core.ensure(s);
        V10Core.checkAchievements(s);
        state = s;
        V10UI.applyTheme(theme, state, true);
        __ux07.open(s);
      }, theme);
      await page.waitForTimeout(320);
      await page.screenshot({ path: path.join(shotsDir, 'theme-' + theme + '.png') });
      await page.evaluate(() => __ux07.close());
    }
  }

  console.log('\n[8] 320px 小屏长文本：不溢出、正确换行、h.esc 转义 XSS');
  {
    await page.setViewportSize({ width:320, height:640 });
    const res = await page.evaluate(() => {
      const origList = V10Core.achievementList;
      const origGroups = V10Core.achievementGroups;
      const longTitle = '超长成就名称测试'.repeat(8) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      const xss = '<img src=x onerror="window.__ux07Xss=1">';
      const s = __ux07.fresh();
      s.worldMonths = 4;
      V10Core.ensure(s);
      V10Core.checkAchievements(s);
      const patchedList = function(st, opts){
        return origList.call(V10Core, st, opts).map(function(x){
          if(x.id === 'life_02') return Object.assign({}, x, { title:xss + longTitle, condition:'条件说明'.repeat(20) + longTitle });
          if(x.id === 'battle_01') return Object.assign({}, x, { title:'未解锁的长标题'.repeat(10) + longTitle, condition:'未解锁的长条件'.repeat(12) + longTitle });
          return x;
        });
      };
      const patchedGroups = function(st){
        return origGroups.call(V10Core, st).map(function(g){
          if(g.id === 'battle') return Object.assign({}, g, { label:'战斗超长卷名测试'.repeat(4) });
          return g;
        });
      };
      V10Core.achievementList = patchedList;
      V10Core.achievementGroups = patchedGroups;
      let html = '';
      try { html = __ux07.render(s); }
      finally {
        V10Core.achievementList = origList;
        V10Core.achievementGroups = origGroups;
      }
      __ux07.show(html);
      const panelEl = document.querySelector('#modalRoot .cyux-ach');
      const bodyEl = document.querySelector('#modalRoot .modal-body');
      const overflowing = [];
      if(panelEl){
        panelEl.querySelectorAll('*').forEach(function(el){
          const r = el.getBoundingClientRect();
          if(r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1)) overflowing.push(String(el.className || el.tagName).slice(0, 48));
        });
      }
      const longEl = panelEl ? Array.from(panelEl.querySelectorAll('.cyux-ach-item-head b, .cyux-ach-cond')).find(function(el){
        return (el.textContent || '').indexOf('超长成就名称测试') >= 0;
      }) : null;
      const longRect = longEl ? longEl.getBoundingClientRect() : null;
      const lockedLongEl = panelEl ? Array.from(panelEl.querySelectorAll('.cyux-ach-item-head b, .cyux-ach-cond')).find(function(el){
        return (el.textContent || '').indexOf('未解锁的长标题') >= 0;
      }) : null;
      const lockedLongRect = lockedLongEl ? lockedLongEl.getBoundingClientRect() : null;
      return {
        escaped:html.indexOf('&lt;img src=x onerror=&quot;') >= 0 && html.indexOf('<img src=x') < 0,
        xss:!!window.__ux07Xss,
        imgCount:panelEl ? panelEl.querySelectorAll('img').length : -1,
        docScroll:document.documentElement.scrollWidth,
        innerWidth:window.innerWidth,
        bodyScroll:bodyEl ? bodyEl.scrollWidth : 0,
        bodyClient:bodyEl ? bodyEl.clientWidth : 0,
        panelScroll:panelEl ? panelEl.scrollWidth : 0,
        panelClient:panelEl ? panelEl.clientWidth : 0,
        overflowing:overflowing.slice(0, 12),
        longRect:longRect ? { w:Math.round(longRect.width), h:Math.round(longRect.height), right:Math.round(longRect.right) } : null,
        lockedLongRect:lockedLongRect ? { w:Math.round(lockedLongRect.width), h:Math.round(lockedLongRect.height), right:Math.round(lockedLongRect.right) } : null,
        textPresent:panelEl ? panelEl.innerText.indexOf('超长成就名称测试') >= 0 : false,
        groups:(html.match(/<details\b/g) || []).length
      };
    });
    assert(res.escaped && !res.xss && res.imgCount === 0, '动态标题/条件经 h.esc 转义，XSS 未执行、无 img 注入', { escaped:res.escaped, xss:res.xss, imgCount:res.imgCount });
    assert(res.docScroll <= res.innerWidth && res.bodyScroll <= res.bodyClient + 1 && res.panelScroll <= res.panelClient + 1, '320px 小屏无横向滚动溢出', { doc:[res.docScroll, res.innerWidth], body:[res.bodyScroll, res.bodyClient], panel:[res.panelScroll, res.panelClient] });
    assert(res.overflowing.length === 0, '面板内无元素超出视口', res.overflowing);
    assert(res.longRect && res.longRect.h > 30 && res.longRect.right <= 321, '已解锁长标题在 320px 下正常换行且不越界', res.longRect);
    assert(res.lockedLongRect && res.lockedLongRect.h > 30 && res.lockedLongRect.right <= 321, '未解锁长条件在 320px 下正常换行且不越界', res.lockedLongRect);
    assert(res.textPresent && res.groups === 10, '长文本内容可见且十卷结构完整');
    await page.evaluate(() => {
      const d = document.querySelector('#modalRoot [data-cyux-group="battle"]');
      if(d) d.open = true;
      const t = Array.from(document.querySelectorAll('#modalRoot .cyux-ach-item.is-unlocked b')).find(function(el){ return (el.textContent || '').indexOf('超长成就名称测试') >= 0; });
      if(t) t.scrollIntoView({ block:'start' });
    });
    await page.waitForTimeout(160);
    await page.screenshot({ path: path.join(shotsDir, 'small-longtext.png') });
    await page.evaluate(() => __ux07.close());
    await page.setViewportSize({ width:390, height:844 });
  }

  console.log('\n[9] 键盘操作：Tab 聚焦、Enter/Space 折叠、10 卷 200 项可展开查看');
  {
    await page.evaluate(() => {
      const s = __ux07.fresh();
      s.worldMonths = 4;
      V10Core.ensure(s);
      V10Core.checkAchievements(s);
      state = s;
      V10UI.applyTheme('ink', state, true);
      __ux07.open(s);
    });
    await page.waitForTimeout(90);
    const start = await page.evaluate(() => ({
      active:document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.tagName),
      details:document.querySelectorAll('#modalRoot details.cyux-ach-group').length,
      summaries:document.querySelectorAll('#modalRoot details.cyux-ach-group summary').length,
      items:document.querySelectorAll('#modalRoot [data-cyux-state]').length,
      buttons:document.querySelectorAll('#modalRoot .cyux-ach button').length
    }));
    assert(start.details === 10 && start.summaries === 10 && start.items === 200 && start.buttons === 0, '面板含 10 个可折叠分组、200 项、无按钮', start);
    await page.keyboard.press('Tab');
    const focus1 = await page.evaluate(() => {
      const s = document.querySelector('#modalRoot details.cyux-ach-group summary');
      return { isSummary:document.activeElement === s, tag:document.activeElement && document.activeElement.tagName };
    });
    assert(focus1.isSummary, 'Tab 可将焦点移到首个分组标题（原生 summary 可聚焦）', focus1);
    const open0 = await page.evaluate(() => document.querySelectorAll('#modalRoot details.cyux-ach-group')[0].open);
    await page.keyboard.press('Enter');
    const afterEnter = await page.evaluate(() => {
      const d = document.querySelectorAll('#modalRoot details.cyux-ach-group')[0];
      const s = d.querySelector('summary');
      const cs = getComputedStyle(s);
      return { open:d.open, focusVisible:s.matches(':focus-visible'), outlineStyle:cs.outlineStyle, outlineWidth:cs.outlineWidth };
    });
    assert(afterEnter.open !== open0, 'Enter 可切换分组折叠状态', { before:open0, after:afterEnter.open });
    assert(afterEnter.focusVisible && afterEnter.outlineStyle !== 'none' && afterEnter.outlineWidth !== '0px', '键盘焦点有可见轮廓（:focus-visible）', afterEnter);
    await page.keyboard.press('Space');
    const afterSpace = await page.evaluate(() => document.querySelectorAll('#modalRoot details.cyux-ach-group')[0].open);
    assert(afterSpace === open0, 'Space 可再次切换分组折叠状态', { expected:open0, actual:afterSpace });
    await page.keyboard.press('Tab');
    const focus2 = await page.evaluate(() => {
      const summaries = Array.from(document.querySelectorAll('#modalRoot details.cyux-ach-group summary'));
      return summaries.indexOf(document.activeElement);
    });
    assert(focus2 === 1, 'Tab 继续移动到第二卷分组标题', focus2);
    for(let i = 1; i < 10; i++){
      const isOpen = await page.evaluate((i) => document.querySelectorAll('#modalRoot details.cyux-ach-group')[i].open, i);
      if(!isOpen) await page.keyboard.press('Enter');
      if(i < 9) await page.keyboard.press('Tab');
    }
    const allOpen = await page.evaluate(() => {
      const details = Array.from(document.querySelectorAll('#modalRoot details.cyux-ach-group'));
      const items = Array.from(document.querySelectorAll('#modalRoot [data-cyux-state]'));
      return {
        openCount:details.filter(function(d){ return d.open; }).length,
        visibleItems:items.filter(function(el){ const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).length,
        placeholders:document.querySelectorAll('#modalRoot [data-cyux-state="hidden"]').length,
        unlocked:document.querySelectorAll('#modalRoot [data-cyux-state="unlocked"]').length
      };
    });
    assert(allOpen.openCount === 10 && allOpen.visibleItems === 200 && allOpen.placeholders === 20 && allOpen.unlocked === 5, '键盘逐卷展开后 10 卷全开、200 项全部可见可查看', allOpen);
    await page.evaluate(() => {
      const summaries = Array.from(document.querySelectorAll('#modalRoot details.cyux-ach-group summary'));
      if(summaries[0]) summaries[0].scrollIntoView({ block:'start' });
      if(summaries[0]) summaries[0].focus();
    });
    await page.waitForTimeout(160);
    await page.screenshot({ path: path.join(shotsDir, 'keyboard-open.png') });
    await page.evaluate(() => __ux07.close());
  }

  console.log('\n[10] 运行期无页面错误');
  assert(errors.length === 0, '浏览器运行期间无 pageerror', errors.slice(0, 8));
} finally {
  try { await page.evaluate(() => __ux07.close()); } catch(_){}
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
}

finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
