import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { assert, finish } = makeReporter('V10Stage8');
const files = fs.readdirSync(path.join(root, 'src')).filter(name => /^v10_.*\.js$/.test(name)).sort();
const source = files.map(name => fs.readFileSync(path.join(root, 'src', name), 'utf8')).join('\n');

console.log('\n[1] 阶段八静态补充扫描');
{
  const emptyCatch = source.match(/catch\s*\([^)]*\)\s*\{\s*\}/g) || [];
  const nonFiniteLiteral = source.match(/\b(?:NaN|Infinity)\b/g) || [];
  const randomOrClock = files.filter(name => {
    const code = fs.readFileSync(path.join(root, 'src', name), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    return /\bMath\s*\.\s*random\s*\(/.test(code) || /\bDate\s*\.\s*now\s*\(/.test(code);
  });
  assert(nonFiniteLiteral.length === 0, `V10 源码没有 NaN/Infinity 字面量：${nonFiniteLiteral.length} 处`);
  assert(randomOrClock.length === 0, 'V10 源码不使用 Math.random / Date.now 决定存档内容', randomOrClock);
  assert(emptyCatch.length <= 186, `V10 全量整合后空 catch 基线预算（≤ 186，不新增）：当前 ${emptyCatch.length} 处`);
  console.log('  空 catch 统计:', emptyCatch.length, '处；V10 文件数:', files.length);
}

const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;
try {
  await startFresh(page);

  console.log('\n[2] 死亡后公共入口与 V10 模块写操作统一门禁');
  {
    const res = await page.evaluate(() => {
      const C = V10Core, W = V10Wire;
      state.created = true;
      state.mortalV4 = true;
      state.worldSeed = 'v10-stage8';
      state.name = '阶段八道人';
      state.worldMonths = 120;
      state.ageMonths = 360;
      state.realm = 6;
      state.layer = 3;
      state.stones = 100000;
      state.insight = 20;
      state.qi = 0;
      state.lifespanBonusYears = 50000;
      state.bag = Object.assign({}, state.bag || {}, { healPill:5, lingcao:10 });
      C.ensure(state);
      V10Combat.ensure(state);
      V10Sect.ensure(state);
      V10War.ensure(state);
      V10Story.ensure(state);
      V10People.ensure(state);
      V10Explore.ensure(state);
      V10Craft.ensure(state);
      V10Economy.ensure(state);
      V10Estate.ensure(state);
      V10Sect.createSect(state, {
        name:'阶段八问道宗', title:'开山祖师', badge:'道', motto:'大道同行',
        technique:'万象归元经', alignment:'neutral', site:'qingfeng',
        recruitStandard:'balanced', route:'comprehensive'
      }, { free:true });
      const sx = V10Sect.ensure(state);
      sx.resources.supplies = 100;
      sx.resources.influence = 20;
      C.ensureModules(state);
      const auditBefore = C.audit(state);
      const beforeStones = state.stones;
      const beforeTx = state.v10Core.tx.length;

      state.mortalDead = true;
      const frozen = JSON.stringify(state);
      const blocked = {
        combatStart: V10Combat.start(state, { bossId:'boss_01' }),
        combatQuick: V10Combat.quickResolve(state, { bossId:'boss_01' }),
        sectRecruit: V10Sect.recruit(state, {}),
        warStart: V10War.startWar(state, { targetId:'missing' }),
        link: W.runLink(state, 'missing'),
        entries: W.entries(state).length,
        links: W.availableLinks(state).length,
        coreOpen: C.open('V10Combat', state),
        coreVisible: C.visible('V10Combat', state),
        combatVisible: V10Combat.visible(state),
        combatHtml: V10Combat.panelHtml(state),
        combatClick: V10Combat.handleClick({ target:null }),
        sectClick: V10Sect.handleClick({ target:null }),
        warClick: V10War.handleClick({ target:null }),
        storyBreak: V10Story.breakDao(state),
        peopleMeet: V10People.meetNpc(state, {}),
        exploreTravel: V10Explore.travelTo(state, {}),
        craftBrew: V10Craft.brew(state, {}),
        economyBuy: V10Economy.buy(state, {}),
        estateBuild: V10Estate.build(state, {}),
        storyVisible: V10Story.visible(state),
        storyHtml: V10Story.panelHtml(state),
        peopleVisible: V10People.visible(state),
        exploreVisible: V10Explore.visible(state),
        craftVisible: V10Craft.visible(state),
        economyVisible: V10Economy.visible(state),
        estateVisible: V10Estate.visible(state),
        coreTick: C.tickModules(state, state.worldMonths + 1),
        wireTick: W.tickAll(state, state.worldMonths + 1),
        unchanged: JSON.stringify(state) === frozen
      };

      state.mortalDead = false;
      const badTx = C.tx(state, { stones:Number.NaN }, { reason:'阶段八非有限数' });
      const badInfinity = C.tx(state, { bag:{ lingcao:Number.POSITIVE_INFINITY } }, { reason:'阶段八非有限数' });
      const auditAfter = C.audit(state);
      return {
        guards:[
          !!V10Combat.start.__v10DeadGuard,
          !!V10Sect.recruit.__v10DeadGuard,
          !!V10War.startWar.__v10DeadGuard,
          !!V10Story.breakDao.__v10DeadGuard,
          !!V10People.meetNpc.__v10DeadGuard,
          !!V10Explore.travelTo.__v10DeadGuard,
          !!V10Craft.brew.__v10DeadGuard,
          !!V10Economy.buy.__v10DeadGuard,
          !!V10Estate.build.__v10DeadGuard
        ],
        auditBeforeOk:auditBefore.ok,
        blocked,
        badTx,
        badInfinity,
        stonesUnchanged:state.stones === beforeStones,
        txUnchanged:state.v10Core.tx.length === beforeTx,
        auditAfterOk:auditAfter.ok,
        auditAfterIssues:auditAfter.issues.slice(0, 5)
      };
    });

    assert(res.guards.every(Boolean), 'V10 全部已交付模块公共写方法已安装统一死亡门禁', res.guards);
    assert(res.auditBeforeOk, '阶段八基线状态通过 V10Core.audit');
    assert(res.blocked.combatStart && res.blocked.combatStart.dead && res.blocked.combatQuick && res.blocked.combatQuick.dead, '死亡后无法启动或速战战斗', res.blocked);
    assert(res.blocked.sectRecruit && res.blocked.sectRecruit.dead && res.blocked.warStart && res.blocked.warStart.dead, '死亡后无法招徒或开战', res.blocked);
    assert(res.blocked.link && res.blocked.link.dead && res.blocked.entries === 0 && res.blocked.links === 0, '死亡后诸天入口与跨系统联动全部关闭', res.blocked);
    assert(res.blocked.coreOpen === false && res.blocked.coreVisible === false && res.blocked.combatVisible === false && res.blocked.combatHtml === '', '死亡后 V10 面板不可见、不可打开且不返回 HTML', res.blocked);
    assert(res.blocked.combatClick === false && res.blocked.sectClick === false && res.blocked.warClick === false, '死亡后残留的 V10 按钮点击不执行操作', res.blocked);
    assert(
      [res.blocked.storyBreak, res.blocked.peopleMeet, res.blocked.exploreTravel, res.blocked.craftBrew, res.blocked.economyBuy, res.blocked.estateBuild]
        .every(x => x && x.dead === true && x.ok === false),
      '死亡后新增模块的写操作全部拒绝', res.blocked
    );
    assert(
      [res.blocked.storyVisible, res.blocked.peopleVisible, res.blocked.exploreVisible, res.blocked.craftVisible, res.blocked.economyVisible, res.blocked.estateVisible]
        .every(x => x === false) && res.blocked.storyHtml === '',
      '死亡后新增模块入口与面板全部关闭', res.blocked
    );
    assert(res.blocked.coreTick === 0 && res.blocked.wireTick === 0 && res.blocked.unchanged, '死亡后 V10 月度推进不结算，阻断调用不改存档', res.blocked);
    assert(res.badTx && res.badTx.ok === false && res.badInfinity && res.badInfinity.ok === false, 'V10Core.tx 对 NaN / Infinity 整笔拒绝', { badTx:res.badTx, badInfinity:res.badInfinity });
    assert(res.stonesUnchanged && res.txUnchanged && res.auditAfterOk, '非法数值未污染灵石、流水或状态审计', res.auditAfterIssues);
    assert(errors.length === 0, '阶段八运行期 0 pageerror', errors);
  }
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
}

finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
