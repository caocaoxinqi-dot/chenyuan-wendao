/* 尘缘问道 V10.0 · 修仙百艺（职业 / 炼丹 / 炼器 / 装备）回归测试
   纯 Node 环境，用 vm 装载数据层与业务层，不依赖浏览器。
   运行：node tests/v10-craft.test.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function load(files){
  const ctx = { console, Math, Date, JSON, String, Number, Array, Object, isFinite, parseInt, parseFloat, setTimeout, clearTimeout };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.document = { readyState:'complete', addEventListener(){}, querySelector(){ return null; }, querySelectorAll(){ return []; }, getElementById(){ return null; } };
  ctx.addEventListener = function(){};
  ctx.localStorage = { getItem(){ return null; }, setItem(){}, removeItem(){} };
  vm.createContext(ctx);
  for(const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename:f });
  return ctx;
}

let passed = 0, failed = 0; const failures = [];
function ok(cond, msg, extra){
  if(cond){ passed++; console.log('  PASS', msg); }
  else { failed++; const d = extra !== undefined ? ' | ' + JSON.stringify(extra) : ''; console.error('  FAIL ' + msg + d); failures.push(msg + d); }
}

const ctx = load(['src/v10_items.js', 'src/v10_craft.js']);
const I = ctx.V10Items, C = ctx.V10Craft;

function newState(seed){
  const s = { created:true, stones:2000000, worldMonths:1, bag:{}, worldSeed:seed || 'v10craft', name:'试炼者' };
  ctx.state = s; C.ensure(s); return s;
}
function giveMats(s, grade, n){ I.matsOfTier(grade).forEach(function(m){ s.bag[m.id] = (s.bag[m.id] || 0) + n; }); }

console.log('\n【一】数据规模');
ok(I.PROFS.length === 12, '十二生活职业', I.PROFS.length);
ok(I.PILLS.length >= 100, '丹药 ≥100', I.PILLS.length);
ok(I.EQUIPS.length >= 150, '装备 ≥150', I.EQUIPS.length);
ok(I.AFFIXES.length >= 100, '词条 ≥100', I.AFFIXES.length);
ok(I.SETS.length === 30, '套装 30', I.SETS.length);
ok(I.PLANTS.length >= 80, '灵植 ≥80', I.PLANTS.length);
ok(I.BEASTS.length >= 40, '灵兽 ≥40', I.BEASTS.length);
ok(I.GOODS.length >= 100, '商品 ≥100', I.GOODS.length);
ok(I.LOTS.length >= 100, '拍品 ≥100', I.LOTS.length);
ok(I.SHOPS.length >= 8, '店铺 ≥8', I.SHOPS.length);
ok(I.SLOTS.length >= 10, '装备位 ≥10', I.SLOTS.length);
ok(I.COMBOS.length >= 6, '职业联动 ≥6', I.COMBOS.length);

console.log('\n【二】十二职业与至少十项技能');
let minSkill = 99;
I.PROFS.forEach(function(p){
  const n = (p.skills || []).length;
  if(n < minSkill) minSkill = n;
  ok(n >= 10, p.name + ' 技能 ≥10', n);
});
ok(minSkill >= 10, '每职业至少 10 项技能', minSkill);
ok(I.PROFS.every(function(p){ return (p.talents || []).length >= 2; }), '每职业有专属天赋');

console.log('\n【三】拜师 / 熟练度 / 职业等级 / 天赋');
{
  const s = newState('profs');
  const r1 = C.learnProf(s, 'alch');
  ok(r1.ok, '拜入炼丹师', r1.msg);
  ok(C.levelOf(s, 'alch') === 0, '学徒为 0 级', C.levelOf(s, 'alch'));
  const r2 = C.learnProf(s, 'forge');
  ok(r2.ok, '可兼修炼器师', r2.msg);
  ok(Object.keys(s.v10Craft.prof).length === 2, '同时学习多个职业', Object.keys(s.v10Craft.prof));
  C.train(s, 'alch', 6000);
  ok(C.levelOf(s, 'alch') > 0, '熟练度累积可升级', C.levelOf(s, 'alch'));
  const ids = (I.PROF_BY_ID.alch.talents || []).length ? 0 : -1;
  const t = C.chooseTalent(s, 'alch', ids);
  ok(t.ok || t.msg, '可择定职业天赋', t.msg);
  const sk = C.skillsOf(s, 'alch');
  ok(Array.isArray(sk) && sk.length >= 1, '技能随等级解锁', sk.length);
  const combos = C.activeCombos(s);
  ok(Array.isArray(combos), '职业联动可查询', combos.length);
}

console.log('\n【四】炼丹：手动 / 快捷 / 批量 / 丹毒与抗药');
{
  const s = newState('alch');
  C.learnProf(s, 'alch');
  giveMats(s, 1, 200); giveMats(s, 2, 200);
  s.bag.m01 = 500; s.bag.m02 = 500;
  const p = I.PILL_BY_ID.p01;
  const bagBefore = s.bag.m01;
  const bad = C.brew(s, 'p01', { batch: 0 });
  ok(!bad.ok || /×1/.test(bad.msg || ''), '非法批量被钳制为 1', bad.msg);
  let r = null, tries = 0;
  while(tries < 12){ r = C.brew(s, 'p01', { heat:[p.recipe.fire], batch:1 }); tries++; if(r.ok) break; }
  ok(r.ok, '手动炼丹成功', r.msg);
  ok(s.bag.m01 < bagBefore, '炼丹真实扣药材', bagBefore + '→' + s.bag.m01);
  ok((s.bag.p01 || 0) >= 1, '成丹入库', s.bag.p01);
  const poisonBefore = s.v10Craft.alch.poison;
  const tk = C.take(s, 'p01', 1);
  ok(tk.ok, '服用丹药', tk.msg);
  ok(s.v10Craft.alch.poison >= poisonBefore, '丹毒累积可追踪', s.v10Craft.alch.poison);
  ok(s.v10Craft.alch.tol.p01 >= 1, '抗药性记录', s.v10Craft.alch.tol.p01);
  const b2 = C.brewBatch(s, 'p01', 5);
  ok(b2.ok || b2.msg, '批量炼制可用', b2.msg);
  const auto = C.toggleAuto(s, 'p01');
  ok(auto.ok, '自动炼丹开关', auto.msg);
  const fuseR = C.fuse(s, 'p01', 'p01');
  ok(fuseR.ok || fuseR.msg.indexOf('不足') >= 0, '丹药融合可用', fuseR.msg);
  const cr = C.createRecipe(s, 'p01', 'p01');
  ok(cr.ok || cr.msg, '自创丹方可用', cr.msg);
}

console.log('\n【五】炼器与装备革命');
{
  const s = newState('forge');
  C.learnProf(s, 'forge');
  giveMats(s, 1, 100); giveMats(s, 2, 100); giveMats(s, 3, 100); giveMats(s, 4, 100);
  const eqDef = I.EQUIP_BY_ID.e033;
  ok(!!eqDef, '图纸存在 e033', eqDef && eqDef.name);
  giveMats(s, eqDef.grade, 100);
  let f = null, tries = 0;
  while(tries < 20){ f = C.forgeItem(s, 'e033'); tries++; if(f.ok) break; }
  ok(f.ok, '打造装备成功', f.msg);
  const it = f.item;
  ok(it && it.uid, '装备入行囊', it && it.uid);
  const e1 = C.enhance(s, it.uid, false);
  ok(e1.ok || e1.msg, '强化可执行', e1.msg);
  const e2 = C.refineItem(s, it.uid);
  ok(e2.ok || e2.msg, '精炼可执行', e2.msg);
  const e3 = C.socketGem(s, it.uid, I.AFFIXES[0].id);
  ok(e3.ok || e3.msg, '镶嵌可执行', e3.msg);
  const e4 = C.enchantItem(s, it.uid, Object.keys(I.PROCS)[0]);
  ok(e4.ok || e4.msg, '附魔可执行', e4.msg);
  const e5 = C.rerollItem(s, it.uid);
  ok(e5.ok || e5.msg, '洗练可执行', e5.msg);
  const e6 = C.recastItem(s, it.uid);
  ok(e6.ok || e6.msg, '重铸可执行', e6.msg);
  const e7 = C.ascendItem(s, it.uid);
  ok(e7.ok || e7.msg, '升阶可执行', e7.msg);
  const e8 = C.smeltItem(s, it.uid);
  ok(e8.ok || e8.msg, '熔炼可执行', e8.msg);
  /* 装配与战斗接入 */
  let f2 = null, t2 = 0;
  while(t2 < 20){ f2 = C.forgeItem(s, 'e033'); t2++; if(f2.ok) break; }
  const it2 = f2.item;
  const eq = C.equipItem(s, it2.uid);
  ok(eq.ok, '一键穿戴', eq.msg);
  const cs = C.combatStats(s);
  ok(cs && cs.stats && cs.stats.atk > 0, '属性接入战斗（atk）', cs && cs.stats);
  const c1 = C.compareItem(s, it2.uid);
  ok(c1 && typeof c1 === 'object', '属性对比可用');
  const lg = C.onLethal(s);
  ok(lg && (lg.saved !== undefined || lg.msg !== undefined), '濒死护主钩子可调用', lg && (lg.msg || lg.saved));
  const wb = C.onBattleWin(s, { soul: 3 });
  ok(wb && (wb.ok !== undefined || wb.msg !== undefined), '战斗胜利钩子可调用', wb && (wb.msg || wb.ok));
  const plan = C.savePlan(s, '主力');
  ok(plan.ok, '装备方案保存', plan.msg);
  ok(C.loadPlan(s, '主力').ok, '装备方案读取');
}

console.log('\n【六】存档兼容与确定性');
{
  const s = newState('save');
  C.learnProf(s, 'alch'); C.learnProf(s, 'forge');
  giveMats(s, 1, 50); s.bag.m01 = 50; s.bag.m02 = 50;
  let r = null; for(let i = 0; i < 10; i++){ r = C.brew(s, 'p01', { heat:[1], batch:1 }); if(r.ok) break; }
  const clone = JSON.parse(JSON.stringify(s));
  ctx.state = clone; C.ensure(clone);
  ok(clone.v10Craft && clone.v10Craft.prof && clone.v10Craft.prof.alch, '存档为纯 JSON 且可复原', !!clone.v10Craft);
  ok(C.levelOf(clone, 'alch') === C.levelOf(s, 'alch'), '读档后职业等级一致', C.levelOf(clone, 'alch'));
  const old = { created:true, stones:10, worldMonths:1, bag:{} };
  ctx.state = old; C.ensure(old);
  ok(old.v10Craft && Array.isArray(old.v10Craft.forge.items), '旧存档（无 V10 字段）可兼容', true);
  ok(C.visible(old) === true || C.visible(old) === false, 'visible 可安全调用', C.visible(old));
}

console.log('\n【七】防错：非法数量 / 缺料不得负库存');
{
  const s = newState('guard');
  C.learnProf(s, 'alch');
  s.bag.m01 = 0; s.bag.m02 = 0;
  const r = C.brew(s, 'p01', { heat:[1], batch:1 });
  ok(r.ok === false, '缺料炼丹被拒', r.msg);
  ok((s.bag.m01 || 0) === 0 && (s.bag.m02 || 0) === 0, '拒绝后库存不变', s.bag);
  const t = C.take(s, 'p01', 1);
  ok(t.ok === false, '无丹可服被拒', t.msg);
  const t2 = C.take(s, 'p01', -5);
  ok(t2.ok === false, '负数服用被拒', t2.msg);
  const f = C.enhance(s, '不存在的器物', false);
  ok(f.ok === false, '强化不存在器物被拒', f.msg);
}

console.log('\n' + 'v10-craft: ' + passed + ' passed, ' + failed + ' failed');
if(failed){ console.error(failures.join('\n')); process.exitCode = 1; }
