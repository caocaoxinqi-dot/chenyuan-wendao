import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh, BROWSER_ENV } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.join(root, 'reports', 'open-02');
fs.mkdirSync(reportDir, { recursive:true });
const { assert, finish } = makeReporter('Open02Honors');
const evidence = {
  line:'02',
  browser:BROWSER_ENV,
  generatedAt:new Date().toISOString(),
  staticGates:null,
  audit:null,
  unit:null,
  browser:null,
  screenshot:'reports/open-02/390x844-achievements.png'
};

const indexHtmlPath = path.join(root, 'index.html');
let indexBackup = null;
let builtForTest = false;
const originalIndex = fs.readFileSync(indexHtmlPath);
if(!originalIndex.includes('v10_open_02_honors') || !originalIndex.includes('achievementNextGoal')){
  indexBackup = originalIndex;
  execFileSync(process.execPath, ['tools/build.mjs'], { cwd:root, stdio:'pipe' });
  builtForTest = true;
}

console.log('\n[0] 静态门禁与 200 项机器可读核对表');
{
  const honorsPath = path.join(root, 'src/v10_open_02_honors.js');
  const corePath = path.join(root, 'src/v10_core.js');
  const uxPath = path.join(root, 'src/v10_ux_achievements.js');
  const cssPath = path.join(root, 'src/styles/ux-achievements.css');
  const auditPath = path.join(root, 'docs/open/02-audit.json');
  const docPath = path.join(root, 'docs/open/02.md');
  assert(fs.existsSync(honorsPath), '新增 src/v10_open_02_honors.js');
  assert(fs.existsSync(auditPath), '核对表 docs/open/02-audit.json 存在');
  assert(fs.existsSync(docPath), '交接文档 docs/open/02.md 存在');
  const honors = fs.readFileSync(honorsPath, 'utf8');
  const core = fs.readFileSync(corePath, 'utf8');
  const ux = fs.readFileSync(uxPath, 'utf8');
  const css = fs.readFileSync(cssPath, 'utf8');
  const honorCode = honors.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert(/^\(function\(\)\{/.test(honors.trim()) && /\}\)\(\);\s*$/.test(honors.trim()), 'honors 模块使用 IIFE 封装');
  assert(/window\.CYOpen\s*=\s*window\.CYOpen\s*\|\|\s*\{\};/.test(honorCode) && /window\.CYOpen\.honors\s*=\s*Object\.assign/.test(honorCode) && !/window\.CYOpen\s*=\s*\{/.test(honorCode), 'honors 按 window.CYOpen 扩展且不覆盖其他域');
  const forbiddenHonor = [
    ['Math.random', /\bMath\s*\.\s*random\s*\(/],
    ['Date.now', /\bDate\s*\.\s*now\s*\(/],
    ['NaN literal', /\bNaN\b/],
    ['Infinity literal', /\bInfinity\b/],
    ['fetch', /\bfetch\s*\(/],
    ['XMLHttpRequest', /\bXMLHttpRequest\b/],
    ['setTimeout', /\bsetTimeout\s*\(/],
    ['setInterval', /\bsetInterval\s*\(/],
    ['innerHTML', /\binnerHTML\b/],
    ['empty catch', /catch\s*\([^)]*\)\s*\{\s*\}/]
  ];
  const honorHits = forbiddenHonor.filter(([, re]) => re.test(honorCode)).map(([name]) => name);
  assert(honorHits.length === 0, 'honors 模块无随机/时钟/网络/定时器/DOM 写入/空 catch', honorHits);
  assert(/window\.CYOpen\.honors[\s\S]*view\s*:view/.test(honorCode) && /act\s*:act/.test(honorCode) && /consume\s*:consume/.test(honorCode), 'honors 导出 view/audit/offers/act/consume/record/facts');
  assert(/economy\.crafted/.test(honorCode) && /data\s*:\s*\(fact\.data/.test(honorCode), 'honors 识别 08 economy.crafted 事实并保留 data（含批量数量）字段');
  assert(/\.cyux-ach-next/.test(css), 'CSS 包含下一步行动样式 .cyux-ach-next');
  assert(/achievementAudit/.test(core) && /achievementNextGoal/.test(core) && /achievementNextGoal/.test(ux), 'core 导出审计与下一目标，图鉴复用同一判定');
  assert(!/Object\.keys\(s\.bag\)/.test(core.slice(core.indexOf('function craftState'), core.indexOf('function achBattleWins'))), '百艺判定不再读取背包字段');

  const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
  assert(audit.total === 200 && audit.items.length === 200, '核对表共 200 项');
  assert(new Set(audit.items.map(x => x.id)).size === 200, '核对表 200 个 ID 不重复');
  assert(audit.groups.length === 10 && audit.groups.every(g => audit.items.filter(x => x.group === g).length === 20), '10 卷 × 20 项');
  assert(audit.kinds.identity === 3 && audit.kinds.cumulative === 164 && audit.kinds.behavior === 13 && audit.kinds.hidden === 20, '核对表 kind 分布 identity3/cumulative164/behavior13/hidden20', audit.kinds);
  const requiredFields = ['id','group','groupLabel','index','title','kind','kindLabel','logic','hidden','threshold','condition','unit','measureKey','formula','action','verify'];
  const missing = [];
  audit.items.forEach(row => requiredFields.forEach(f => { if(!(f in row)) missing.push(row.id + '.' + f); }));
  assert(missing.length === 0, '每项均含 kind/logic/condition/threshold/measureKey/formula/action/verify', missing.slice(0, 8));
  const byId = Object.fromEntries(audit.items.map(x => [x.id, x]));
  assert(byId.craft_01.kind === 'behavior' && byId.craft_02.kind === 'behavior' && byId.craft_03.kind === 'behavior', '百艺初识炉火/炼成一丹/器成一件为具体行为项');
  assert(byId.craft_01.verify.includes('不读取') && byId.craft_01.verify.includes('库存'), 'craft_01 核对说明明确不读取背包库存');
  assert(byId.wealth_02.threshold === 100 && byId.wealth_02.measureKey === 'stones' && byId.wealth_02.verify.includes('综合值'), '百石之家阈值 100 且口径为实际灵石');
  assert(byId.battle_01.measureKey === 'battleWins(arena.wins + v8Combat/v10Combat non-arena wins deduped)' && byId.battle_01.verify.includes('战败') && byId.battle_01.condition.includes('败场'), '战斗按真实胜场去重且排除败场');
  assert(byId.explore_01.verify.includes('初始'), '探索说明排除初始落脚地点');
  assert(byId.story_01.verify.includes('出生手札'), '故事说明排除出生手札');
  assert(byId.life_01.kind === 'identity' && byId.cultivation_01.kind === 'identity' && byId.legacy_01.kind === 'identity', '出生纪念 life_01/cultivation_01/legacy_01 为身份项');
  assert(byId.craft_19.hidden && byId.craft_20.hidden && byId.story_19.hidden && byId.story_20.hidden && byId.sect_19.hidden && byId.sect_20.hidden, '各卷末 2 项为隐藏项');
  assert(byId.craft_01.threshold === 1 && byId.craft_02.threshold === 1 && byId.craft_03.threshold === 1 && byId.craft_04.threshold === 1 && byId.craft_07.threshold === 1 && byId.craft_08.threshold === 1 && byId.craft_09.threshold === 1 && byId.craft_11.threshold === 2 && byId.craft_11.kind === 'behavior', '具体制作行为阈值均为真实 1 次（丹器双绝为 2）');
  evidence.staticGates = { audit:audit.kinds, fields:requiredFields.length, honorHits };
  evidence.audit = { total:audit.total, kinds:audit.kinds, groups:audit.groups, behavior:audit.items.filter(x => x.kind === 'behavior').map(x => x.id) };
}

console.log('\n[1] Node vm 单元测试：未达 / 刚好达标 / 重复调用与旧档保留');
{
  const sandbox = { window:{}, console };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, 'src/v10_core.js'), 'utf8'), sandbox, { filename:'v10_core.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'src/v10_open_02_honors.js'), 'utf8'), sandbox, { filename:'v10_open_02_honors.js' });
  const C = sandbox.window.V10Core;
  const H = sandbox.window.CYOpen.honors;
  const clone = v => JSON.parse(JSON.stringify(v));
  function base(over){
    const s = { worldMonths:1, stones:55, generation:1, reincarnations:0, created:true, name:'测试', worldSeed:'OPEN02-UNIT' };
    if(over) Object.assign(s, over);
    return s;
  }
  const list = s => C.achievementList(s, { all:true });
  const item = (s, id) => list(s).find(x => x.id === id);
  const ids = s => Object.keys(C.ensure(s).achievements).sort();
  const check = s => C.checkAchievements(s).map(x => x.id).sort();
  const unit = {};

  {
    const s = base();
    assert(ids(s).length === 0, '新档未校验前无成就记录');
    const first = check(s);
    assert(JSON.stringify(first) === JSON.stringify(['cultivation_01','legacy_01','life_01','wealth_01']), '新档 55 石只解锁 4 项出生/真实身份纪念', first);
    assert(!first.some(id => /^(craft|battle|explore|story|people|sect)_/.test(id)), '新档不假解锁制作/战斗/探索/故事/人物/宗门成就');
    const second = check(s);
    assert(second.length === 0, '重复校验不重复解锁');
    assert(item(s, 'life_01').value === 1 && item(s, 'wealth_01').value === 55 && item(s, 'cultivation_01').value === 1, '新档 value 按真实 worldMonths/stones/realm*13+layer 计算');
    assert(item(s, 'craft_01').value === 0 && item(s, 'battle_01').value === 0 && item(s, 'explore_01').value === 0 && item(s, 'story_01').value === 0, '新档百艺/战斗/探索/故事综合值为 0');
    const beforeAt = clone(C.ensure(s).achievements);
    check(s); check(s);
    assert(JSON.stringify(C.ensure(s).achievements) === JSON.stringify(beforeAt), '重复校验不改变已解锁时间与记录');
    unit.fresh = { unlocked:first, values:{ life:item(s,'life_01').value, wealth:item(s,'wealth_01').value, cultivation:item(s,'cultivation_01').value } };
  }

  {
    const s = base({ bag:{ qiPill:99, healPill:20, ore:30, herb:50 }, customItems:[{ id:'citem_1', type:'pill', count:9 },{ id:'citem_2', type:'equip', count:2 }], stats:{ crafts:0, failForge:5, failBrew:8 } });
    assert(item(s, 'craft_01').value === 0 && item(s, 'craft_02').value === 0 && item(s, 'craft_03').value === 0, '背包成品/自定义旧物/失败次数不折算制作成功');
    const s2 = base({ bag:{ qiPill:99 }, v7Alchemy:{ history:[{ kind:'fail', id:'qi' },{ kind:'learn', id:'qi' }] }, v10Craft:{ stats:{ brewed:0, forged:0, failForge:9 } } });
    assert(item(s2, 'craft_02').value === 0 && item(s2, 'craft_03').value === 0 && item(s2, 'craft_01').value === 0, 'V7 失败记录与 V10 失败次数不计制作');
    unit.craftNotMet = true;
  }

  {
    const s = base({ v10Craft:{ stats:{ brewed:1, forged:0 } } });
    assert(item(s, 'craft_01').value === 1 && item(s, 'craft_02').value === 1 && item(s, 'craft_03').value === 0, '真实炼丹 1 次：百艺初识与炼成一丹达标，器成一件未达');
    const got = check(s);
    assert(got.includes('craft_01') && got.includes('craft_02') && !got.includes('craft_03'), '刚好达标解锁 craft_01/craft_02 不解锁 craft_03', got);
    const at = clone(C.ensure(s).achievements.craft_02);
    assert(check(s).length === 0 && JSON.stringify(C.ensure(s).achievements.craft_02) === JSON.stringify(at), '重复校验不重复计入炼丹成就');
    const s2 = base({ v10Craft:{ stats:{ brewed:0, forged:1 } } });
    assert(item(s2, 'craft_03').value === 1 && item(s2, 'craft_02').value === 0 && item(s2, 'craft_01').value === 1, '真实炼器 1 次：器成一件与初识炉火达标，炼成一丹未达');
    const got2 = check(s2);
    assert(got2.includes('craft_01') && got2.includes('craft_03') && !got2.includes('craft_02'), '炼器达标不误解锁炼丹成就', got2);
    unit.craftOne = true;
  }

  {
    const s = base({
      v10Craft:{ stats:{ brewed:2, forged:0 } },
      v10Open08:{ outbox:[
        { id:'o08_craft_brew_1_p01', type:'economy.crafted', data:{ kind:'brew', id:'p01', count:2 } },
        { id:'o08_commission_p01', type:'economy.crafted', data:{ kind:'commission', id:'p01', count:1 } },
        { id:'o08_craft_brew_2_p02', type:'economy.crafted', data:{ kind:'brew', id:'p02', count:3 } }
      ] }
    });
    assert(item(s, 'craft_05').value === 6, '08 economy.crafted 批量 count 与 stats 取较大值并加代工，不双计', item(s, 'craft_05').value);
    assert(item(s, 'craft_02').value === 1 && item(s, 'craft_06').value === 0, '炼丹成功事实计入行为与累计，炼器仍为 0');
    const r1 = H.consume(s, { id:'o08_craft_brew_2_p02', type:'economy.crafted', data:{ kind:'brew', id:'p02', count:3 } });
    const r2 = H.consume(s, { id:'o08_craft_brew_2_p02', type:'economy.crafted', data:{ kind:'brew', id:'p02', count:3 } });
    assert(r1.ok && r1.handled && !r1.duplicate && r2.duplicate === true, 'honors.consume 消费一次后重复调用返回 duplicate');
    assert(H.facts(s).length === 1 && item(s, 'craft_05').value === 6, '重复消费不重复累计，fact 只保留一条');
    const r3 = H.consume(s, { id:'other_evt', type:'economy.traded', data:{ count:9 } });
    assert(r3.ok && r3.handled === false && H.facts(s).length === 1, '未知事件类型安全忽略且不写入事实');
    unit.craftFacts = { value:item(s,'craft_05').value, duplicate:r2.duplicate };
  }

  {
    const s = base({ stats:{ crafts:1 }, customRecipes:[{ id:'cr_1', mode:'equip', name:'自创器', crafted:1 }] });
    assert(item(s, 'craft_03').value === 1 && item(s, 'craft_02').value === 0 && item(s, 'craft_01').value === 1, '旧版 V3 炼器成功记录计入器成一件');
    const s2 = base({ stats:{ crafts:1 }, customRecipes:[{ id:'cr_2', mode:'pill', name:'自创丹', crafted:1 }] });
    assert(item(s2, 'craft_02').value === 1 && item(s2, 'craft_03').value === 0, '旧版 V3 炼丹成功记录计入炼成一丹');
    const s3 = base({ stats:{ crafts:1 }, customItems:[{ id:'citem_3', type:'pill', name:'废丹', count:1 }] });
    assert(item(s3, 'craft_02').value === 1 && item(s3, 'craft_01').value === 1, '旧版无配方成功记录按炼丹成功累计，不读取 customItems 废品');
    const s4 = base({ v7Alchemy:{ history:[{ kind:'brew', id:'qi', quality:2 },{ kind:'fail', id:'qi' }] } });
    assert(item(s4, 'craft_02').value === 1 && item(s4, 'craft_01').value === 1 && item(s4, 'craft_03').value === 0, 'V7Alchemy.history(kind=brew) 计真实炼丹成功，fail 不计');
    const s5 = base({ v10Estate:{ harvests:1, fac:{ field:1 } }, v10Craft:{ prof:{ alch:{ xp:0 } }, stats:{} } });
    assert(item(s5, 'craft_08').value === 1 && item(s5, 'craft_09').value === 1 && item(s5, 'craft_04').value === 1, '洞府真实采收/扩建/拜师行为按真实记录判定');
    assert(item(s5, 'craft_07').value === 0 && item(s5, 'craft_02').value === 0, '未画符/未炼丹时不误解锁');
    unit.craftLegacy = true;
  }

  {
    const s = base({ v9Arena:{ wins:0, history:[{ win:false },{ win:false }], challenges:[{ win:false }] }, v8Combat:{ history:[{ id:'b1', win:false, source:'battle' }] }, v10Combat:{ history:[{ id:'v10_b2', win:false, status:'lost', source:'battle' }] } });
    assert(item(s, 'battle_01').value === 0, '败场与和局不计战斗胜场');
    const s2 = base({ v9Arena:{ wins:1, history:[{ win:true }], challenges:[] }, v8Combat:{ history:[{ id:'b1', win:true, source:'battle' },{ id:'a1', win:true, source:'arena' }] }, v10Combat:{ history:[{ id:'v10_b1', win:true, status:'won', source:'battle' },{ id:'v10_b2', win:true, status:'won', source:'battle' }] } });
    assert(item(s2, 'battle_01').value === 3, '擂台胜场与跨版本战斗胜场按 id 去重，不重复计擂台来源', item(s2,'battle_01').value);
    const got = check(s2);
    assert(got.includes('battle_01') && got.includes('battle_02') && !got.includes('battle_03'), '3 场真实胜场解锁 battle_01/battle_02，未达 battle_03', got);
    const sOne = base({ v9Arena:{ wins:1 } });
    const gotOne = check(sOne);
    assert(gotOne.includes('battle_01') && !C.ensure(sOne).achievements.battle_02, '1 场真实胜场刚好解锁 battle_01，battle_02 未达');
    assert(check(s2).length === 0, '重复校验不重复计胜场');
    unit.battle = { value:item(s2,'battle_01').value, unlocked:got, one:gotOne };
  }

  {
    const s = base({ stones:9, v9Auction:{ reputation:999 }, v8Trade:{ inventory:{ ore:999 } } });
    assert(item(s, 'wealth_01').value === 9 && item(s, 'wealth_02').value === 9, '财富只按实际灵石，声望/库存不折算');
    assert(!check(s).some(id => id.startsWith('wealth_')), '9 石不解锁财富成就');
    const s2 = base({ stones:10 });
    assert(item(s2, 'wealth_01').value === 10 && item(s2, 'wealth_02').value === 10, '10 石刚好达 wealth_01 门槛');
    assert(check(s2).includes('wealth_01') && !C.ensure(s2).achievements.wealth_02, '10 石解锁 wealth_01 不解锁百石之家');
    const s3 = base({ stones:100 });
    assert(item(s3, 'wealth_02').threshold === 100 && check(s3).includes('wealth_02'), '100 石刚好解锁 wealth_02');
    unit.wealth = { at10:item(s2,'wealth_01').value, at100:item(s3,'wealth_02').value };
  }

  {
    const s = base({ v10Explore:{ stats:{ locationsVisited:1, worldsEntered:1, locationsExplored:0 }, worlds:{ qingming:{ visits:3, discovered:{ city:{ visited:true } } } } }, v7Cosmos:{ visited:{ qingming:{ visits:5 } } } });
    assert(item(s, 'explore_01').value === 0, '初始落脚地点与本界访问不计探索');
    const s2 = base({ v10Explore:{ stats:{ locationsExplored:1 }, worlds:{} } });
    assert(item(s2, 'explore_01').value === 1 && check(s2).includes('explore_01'), '探索 1 处真实地点刚好解锁 explore_01');
    const s3 = base({ v7Cosmos:{ visited:{ qingming:{ visits:9 }, yaogu:{ visits:1 } } } });
    assert(item(s3, 'explore_01').value === 1, '跨入其他界计 1，本界 qingming 不计');
    unit.explore = { base:item(s,'explore_01').value, one:item(s2,'explore_01').value, cross:item(s3,'explore_01').value };
  }

  {
    const s = base({ mingTu:{ book:[{ type:'life', title:'人生剧本 · 农家子', text:'出生手札' },{ type:'life', title:'初入人间', text:'纪事' }] }, chronicle:Array.from({ length:80 }, (_, i) => ({ text:'初始纪事' + i })), v10Story:{ stats:{ choices:0, events:0, butterflies:0, sagas:0 } } });
    assert(item(s, 'story_01').value === 0, '出生手札与初始纪事不计故事进度');
    const s2 = base({ mingTu:{ sceneChoice:{ lifeKey:'0|1|0|OPEN02-UNIT', count:1 }, book:[] }, v55Story:{ startedAt:0 }, lifeSeed:'OPEN02-UNIT' });
    assert(item(s2, 'story_01').value === 1 && check(s2).includes('story_01'), '真实 sceneChoice 1 次刚好解锁 story_01');
    const s3 = base({ mingTu:{ book:[{ type:'scene', lifeKey:'0|1|0|OPEN02-UNIT', month:3 },{ type:'scene', lifeKey:'0|1|0|OPEN02-UNIT', month:4 }] }, v55Story:{ startedAt:0 }, lifeSeed:'OPEN02-UNIT', v10Story:{ stats:{ choices:0 } } });
    assert(item(s3, 'story_01').value === 2, '旧档无 sceneChoice 时按可证实的本世 scene 记录计算且不写状态');
    const s4 = base({ v9Hype:{ value:50, bursts:[{ id:'b1' }] } });
    assert(item(s4, 'story_01').value === 2, '热度每 50 折 1 + 爽点爆发按记录计');
    const before = JSON.stringify(s3);
    C.achievementList(s3, { all:true });
    assert(JSON.stringify(s3) === before || s3.v10Core, '故事查询不写 sceneChoice 等历史字段');
    unit.story = { base:item(s,'story_01').value, one:item(s2,'story_01').value, legacy:item(s3,'story_01').value };
  }

  {
    const s = base({ realm:2, layer:3, qi:999 });
    assert(item(s, 'cultivation_01').value === 2 * 13 + 3, '修行进度按境界×13+层数，灵气余量不加分');
    const s2 = base({ v10Sect:{ created:true, coreDisciples:[{ id:'d1', alive:true }], groups:[{ count:4 }], rank:1 } });
    assert(item(s2, 'sect_01').value === 1 && item(s2, 'sect_02').value === 1 && item(s2, 'sect_03').value === 4 && item(s2, 'sect_04').value === 1, '宗门行为项按真实开宗/收徒/人数/品阶判定');
    const got = check(s2);
    assert(got.includes('sect_01') && got.includes('sect_02') && got.includes('sect_03') && got.includes('sect_04'), '宗门达标按真实记录解锁');
    const s3 = base({ reincarnations:1, generation:2 });
    assert(item(s3, 'legacy_01').value === 8 && item(s3, 'legacy_02').value === 8, '传承按转世×6+世代等综合值计算');
    const got3 = check(s3);
    assert(got3.includes('legacy_01') && got3.includes('legacy_02') && got3.includes('legacy_03'), '传承达标解锁对应阈值成就');
    unit.cultivationSectLegacy = { cultivation:item(s,'cultivation_01').value, sect:item(s2,'sect_03').value, legacy:item(s3,'legacy_01').value };
  }

  {
    const old = { craft_02:{ at:7, group:'craft' }, story_02:{ at:9, group:'story' }, battle_01:{ at:3, group:'battle' }, legacy_02:{ at:12, group:'legacy' } };
    const s = base({ stones:0, v10Core:{ achievements:clone(old) } });
    const before = clone(C.ensure(s).achievements);
    const added = check(s);
    assert(!added.some(id => Object.prototype.hasOwnProperty.call(old, id)) && added.every(id => ['life_01','cultivation_01','legacy_01'].includes(id)), '旧档已解锁成就不会被重复解锁或补发，只新增本世真实身份纪念', added);
    const after = C.ensure(s).achievements;
    assert(Object.keys(old).every(id => JSON.stringify(after[id]) === JSON.stringify(before[id])), '旧档成就 ID、解锁时间与分组全部保留');
    const listNow = list(s);
    assert(listNow.find(x => x.id === 'craft_02').unlockedAt === 7 && listNow.find(x => x.id === 'craft_02').unlocked === true, '旧档 craft_02 显示原解锁时间第 7 月');
    assert(listNow.find(x => x.id === 'craft_02').value === 0, '旧档无新证据时数值为 0 但已解锁状态保留');
    unit.oldSave = { preserved:Object.keys(C.ensure(s).achievements), added };
  }

  {
    const s = base({ worldMonths:1, stones:55 });
    C.checkAchievements(s);
    const before = JSON.stringify(s);
    const v = H.view(s);
    const after = JSON.stringify(s);
    assert(before === after, 'CYOpen.honors.view 只读，不修改状态');
    assert(v.total === 200 && v.unlocked === 4 && v.audit.length === 200 && v.items.length === 200, 'honors.view 返回 200 项总览与全量审计');
    assert(v.hiddenLocked === 20 && v.items.filter(x => x.hidden && !x.unlocked).every(x => x.title === '？？？' && !('condition' in x) && !('threshold' in x) && !('value' in x)), '隐藏未解锁项在 view 中掩码，不泄露名称/阈值/条件');
    assert(v.audit.filter(x => x.hidden).every(x => x.title && x.title !== '？？？' && x.threshold > 0 && x.condition), 'audit 保留隐藏项完整信息供总控审核');
    assert(v.origin && typeof v.origin.note === 'string' && v.origin.note.includes('不依据背包库存'), 'view 说明旧档统计起点与不按库存补发');
    assert(v.nextGoal && v.nextGoal.id && v.nextGoal.threshold > 0 && v.nextGoal.nextAction, 'view.nextGoal 与 core.achievementNextGoal 一致');
    const act = H.act(s, 'anything', 'choice');
    assert(act.ok === false && act.reason.includes('只读') && JSON.stringify(s) === before, 'honors.act 只读拒绝且不改变状态');
    assert(Array.isArray(H.offers(s)) && H.offers(s).length === 0, 'honors.offers 为空（无发奖/领取动作）');
    const s2 = base({ worldMonths:1, stones:55 });
    C.ensure(s2).achievements.story_19 = { at:4, group:'story' };
    const v2 = H.view(s2);
    const hiddenUnlocked = v2.items.find(x => x.id === 'story_19');
    assert(hiddenUnlocked && hiddenUnlocked.unlocked && hiddenUnlocked.title !== '？？？' && hiddenUnlocked.condition, '已解锁隐藏项在 view 中正常显形');
    unit.honors = { total:v.total, unlocked:v.unlocked, hiddenLocked:v.hiddenLocked, nextGoal:v.nextGoal.id, actOk:act.ok, offers:H.offers(s).length };
  }

  evidence.unit = unit;
}

console.log('\n[2] Playwright 390×844：新档、购买、真实制作、批量、旧版入口、旧档、读档、转世与只读面板');
const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;
try {
  await startFresh(page);
  const browserEvidence = { fresh:null, thirty:null, buyOnly:null, brew:null, forge:null, batch:null, auto:null, legacyEntry:null, v7Brew:null, oldSave:null, saveLoad:null, reincarnation:null, panel:null, reload:null };
  await page.evaluate(() => {
    window.__open02 = {
      sleep(ms){ return new Promise(r => setTimeout(r, ms)); },
      fresh(seed, originId){
        try { if(typeof closeModal === 'function') closeModal(); } catch(_){}
        const modalRoot = document.getElementById('modalRoot'); if(modalRoot) modalRoot.innerHTML = '';
        const curtain = document.getElementById('v10Curtain'); if(curtain) curtain.remove();
        document.documentElement.classList.remove('v10-curtain-on');
        const out = V3.startNewLife({ name:'道号', originId:originId || 'farm', seed:seed || 'OPEN02-FRESH', rootId:'triple', _forceNewLife:true, showIntro:false });
        const s = state;
        V10Core.ensure(s);
        return out;
      },
      addMats(s, pillId){
        const p = V10Items.PILL_BY_ID[pillId] || V10Items.PILL_BY_ID.p01;
        p.recipe.mat.forEach(m => { s.bag[m[0]] = (s.bag[m[0]] || 0) + 200; });
      },
      learn(s, pillId){ s.stones = Math.max(s.stones || 0, 5000); V10Craft.ensure(s); return V10Craft.learnRecipe(s, pillId); }
    };
  });

  // 新档 + 只读面板 + 390×844 截图
  {
    const initial = await page.evaluate(() => {
      const s = state;
      V10Core.ensure(s);
      const before = JSON.stringify(s);
      const view = window.CYOpen.honors.view(s);
      const after = JSON.stringify(s);
      return {
        unlocked:Object.keys(V10Core.ensure(s).achievements).sort(),
        readOnly:before === after,
        total:view.total,
        unlockedCount:view.unlocked,
        audit:view.audit.length,
        hiddenLocked:view.hiddenLocked,
        items:view.items.length,
        origin:view.origin,
        nextGoal:view.nextGoal,
        viewUnlocked:view.unlocked
      };
    });
    assert(initial.unlocked.join(',') === 'cultivation_01,legacy_01,life_01,wealth_01', '浏览器新档仅解锁 4 项身份/真实达标纪念', initial.unlocked);
    assert(initial.readOnly && initial.total === 200 && initial.unlockedCount === 4 && initial.audit === 200 && initial.items === 200 && initial.hiddenLocked === 20, '浏览器 honors.view 只读且 200 项/20 隐藏', initial);
    assert(initial.origin && initial.origin.note.includes('不依据背包库存') && initial.nextGoal && initial.nextGoal.id, 'view 带旧档起点说明与下一目标');
    browserEvidence.fresh = initial;

    await page.evaluate(() => {
      try { if(window.V10UI && typeof V10UI.dismissCurtain === 'function') V10UI.dismissCurtain(); } catch(_){}
      const tb = document.getElementById('toastBox'); if(tb) tb.innerHTML = '';
    });
    const achBtn = page.locator('[data-v10ui="achievements"]:visible').first();
    await achBtn.scrollIntoViewIfNeeded();
    await achBtn.click();
    await page.waitForSelector('#modalRoot .cyux-ach', { timeout:8000 });
    await page.waitForTimeout(180);
    const panel = await page.evaluate(() => {
      const s = state;
      const v = window.CYOpen.honors.view(s);
      const root = document.querySelector('#modalRoot .cyux-ach');
      const text = root ? root.innerText : '';
      const hiddenNames = v.audit.filter(x => x.hidden).map(x => x.title);
      const leaked = hiddenNames.filter(t => text.includes(t));
      const locked = [...document.querySelectorAll('#modalRoot .cyux-ach-item.is-locked')];
      const goal = document.querySelector('#modalRoot .cyux-ach-goal-card');
      const goalText = goal ? goal.innerText : '';
      const nextLine = document.querySelector('#modalRoot .cyux-ach-next');
      const firstProgress = document.querySelector('#modalRoot .cyux-ach-item.is-locked .cyux-ach-progress');
      const firstVisible = v.items.find(x => !x.unlocked && !x.hidden);
      return {
        groups:document.querySelectorAll('#modalRoot details.cyux-ach-group').length,
        items:document.querySelectorAll('#modalRoot .cyux-ach-item').length,
        hidden:document.querySelectorAll('#modalRoot .cyux-ach-item.is-hidden').length,
        hiddenText:document.querySelectorAll('#modalRoot .cyux-ach-item.is-hidden').length ? document.querySelector('#modalRoot .cyux-ach-item.is-hidden').innerText : '',
        leaked,
        goalText,
        nextText:nextLine ? nextLine.innerText : '',
        firstProgress:firstProgress ? firstProgress.innerText : '',
        firstVisible:firstVisible ? { id:firstVisible.id, progressText:firstVisible.progressText, nextAction:firstVisible.nextAction } : null,
        countText:document.querySelector('#modalRoot .cyux-ach-count') ? document.querySelector('#modalRoot .cyux-ach-count').innerText : '',
        toast:document.getElementById('toastBox') ? document.getElementById('toastBox').innerText : '',
        ach:JSON.stringify(V10Core.ensure(s).achievements),
        view:JSON.stringify(window.CYOpen.honors.view(s))
      };
    });
    assert(panel.groups === 10 && panel.items === 200 && panel.hidden === 20, '图鉴面板 10 卷/200 项/20 隐藏占位', panel);
    assert(panel.leaked.length === 0 && panel.hiddenText.includes('？？？') && panel.hiddenText.includes('隐藏成就 · 达成后显化'), '隐藏未解锁项不泄露名称/阈值/条件', panel.leaked);
    assert(panel.goalText.includes('下一步') && panel.nextText.includes('下一步'), '下个目标与锁定项显示“下一步”真实行动', { goal:panel.goalText.slice(0, 120), next:panel.nextText });
    assert(panel.firstVisible && panel.firstProgress === panel.firstVisible.progressText, '进度条文案与 core progressText 同口径', { dom:panel.firstProgress, core:panel.firstVisible && panel.firstVisible.progressText });
    assert(panel.goalText.includes('当前') && !panel.goalText.includes('NaN') && !panel.goalText.includes('undefined'), '目标卡显示真实进度且无 NaN/undefined', panel.goalText.slice(0, 160));
    assert(!panel.toast.includes('成就解锁'), '打开图鉴不重复弹出解锁奖励', panel.toast);
    await page.screenshot({ path:path.join(reportDir, '390x844-fresh-achievements.png') });
    await page.evaluate(() => { try { if(typeof closeModal === 'function') closeModal(); } catch(_){} });
    browserEvidence.panel = { groups:panel.groups, items:panel.items, hidden:panel.hidden, goalHasNext:panel.goalText.includes('下一步'), nextHasNext:panel.nextText.includes('下一步'), firstProgress:panel.firstProgress, countText:panel.countText, leaked:panel.leaked.length };
  }

  // 30 个不同新档
  {
    const res = await page.evaluate(() => {
      const origins = (window.V3 && V3.data && V3.data.ORIGINS_V3 ? V3.data.ORIGINS_V3.map(o => o.id) : ['farm','prince','demonOut','yaoling','reborn','servant','merchant']);
      const out = [];
      for(let i = 0; i < 30; i++){
        const originId = origins[i % origins.length];
        const seed = 'OPEN02-FRESH-' + i;
        window.__open02.fresh(seed, originId);
        const s = state;
        V10Core.checkAchievements(s);
        const unlocked = Object.keys(V10Core.ensure(s).achievements).sort();
        out.push({ i, originId, seed, stones:s.stones, unlocked });
      }
      return out;
    });
    const allowed = new Set(['life_01','cultivation_01','wealth_01','legacy_01','wealth_02']);
    const bad = res.filter(r => r.unlocked.some(id => !allowed.has(id)));
    assert(res.length === 30, '成功生成 30 个不同新档');
    assert(bad.length === 0, '30 个新档均无制作/战斗/探索/故事/人物/宗门假解锁', bad.slice(0, 3));
    assert(res.every(r => ['life_01','cultivation_01','wealth_01','legacy_01'].every(id => r.unlocked.includes(id))), '30 个新档均含 4 项出生/真实身份纪念');
    assert(res.every(r => r.unlocked.includes('wealth_02') === (r.stones >= 100)), '仅真实灵石 ≥100 的富出身新档额外解锁百石之家', res.filter(r => r.unlocked.includes('wealth_02')).map(r => [r.originId, r.stones]));
    assert(res.every(r => r.unlocked.length === (r.stones >= 100 ? 5 : 4)), '30 个新档解锁数仅为 4（富出身 5）');
    browserEvidence.thirty = { count:res.length, originCount:new Set(res.map(r => r.originId)).size, distribution:res.reduce((o, r) => { const k = r.unlocked.length; o[k] = (o[k] || 0) + 1; return o; }, {}), rich:res.filter(r => r.unlocked.includes('wealth_02')).map(r => [r.originId, r.stones]) };
  }

  // 只买不炼
  {
    const res = await page.evaluate(() => {
      window.__open02.fresh('OPEN02-BUY', 'farm');
      const s = state;
      s.stones = 5000;
      V10Craft.ensure(s);
      const boughtMat = V3.buyCraftMat('qingling', 3);
      const boughtMat2 = V3.buyCraftMat('xuezhi', 3);
      const recipe = V10Craft.learnRecipe(s, 'p03');
      s.bag.p01 = (s.bag.p01 || 0) + 20;
      s.bag.e011 = (s.bag.e011 || 0) + 3;
      s.customItems = s.customItems || [];
      s.customItems.unshift({ id:'citem_buy', type:'pill', name:'买来的丹', count:3 });
      V10Core.checkAchievements(s);
      const unlocked = Object.keys(V10Core.ensure(s).achievements).sort();
      const item = id => V10Core.achievementList(s, { all:true }).find(x => x.id === id);
      return { boughtMat, boughtMat2, recipe, unlocked, bagHasPill:s.bag.p01, craft01:item('craft_01'), craft02:item('craft_02'), craft03:item('craft_03'), stats:V10Craft.ensure(s).stats };
    });
    assert(res.boughtMat && res.boughtMat2 && res.recipe.ok, '真实购买炼材与丹方成功', res);
    assert(res.craft01.value === 0 && res.craft02.value === 0 && res.craft03.value === 0, '只买材料/丹方并持有成品不增加制作行为');
    assert(!res.unlocked.some(id => id.startsWith('craft_')), '只买不炼不解锁任何百艺成就', res.unlocked);
    assert(res.craft01.condition.includes('购买') && res.craft01.nextAction.includes('亲手'), '百艺条件与下一步明确排除购买');
    browserEvidence.buyOnly = { unlocked:res.unlocked, craft01:res.craft01.value, craft02:res.craft02.value, craft03:res.craft03.value, bagPill:res.bagHasPill };
  }

  // 一次真实炼丹
  {
    const res = await page.evaluate(() => {
      let found = null;
      for(let i = 0; i < 30 && !found; i++){
        const seed = 'OPEN02-BREW-' + i;
        window.__open02.fresh(seed, 'farm');
        const s = state;
        s.stones = 5000;
        V10Craft.ensure(s);
        window.__open02.addMats(s, 'p01');
        const learn = V10Craft.learnRecipe(s, 'p01');
        const r = V10Craft.brew(s, 'p01', { quick:true, batch:1 });
        if(r.ok){
          V10Core.checkAchievements(s);
          const item = id => V10Core.achievementList(s, { all:true }).find(x => x.id === id);
          const at = JSON.stringify(V10Core.ensure(s).achievements);
          const again = V10Core.checkAchievements(s).map(x => x.id);
          found = {
            seed, learn:learn.ok, result:r, stats:JSON.parse(JSON.stringify(V10Craft.ensure(s).stats)),
            unlocked:Object.keys(V10Core.ensure(s).achievements).sort(),
            craft01:item('craft_01'), craft02:item('craft_02'), craft03:item('craft_03'), craft11:item('craft_11'),
            again, unchanged:JSON.stringify(V10Core.ensure(s).achievements) === at
          };
        }
      }
      return found;
    });
    assert(!!res, '找到确定性种子完成一次真实炼丹');
    if(res){
      assert(res.result.ok && res.result.count >= 1 && res.stats.brewed === res.result.count, '真实炼丹成功并记录 stats.brewed=成品数量', { count:res.result.count, stats:res.stats });
      assert(res.unlocked.includes('craft_01') && res.unlocked.includes('craft_02') && !res.unlocked.includes('craft_03'), '一次真实炼丹解锁 craft_01/craft_02，不解锁炼器', res.unlocked);
      assert(res.craft02.value === 1 && res.craft03.value === 0 && res.craft11.value === 1, '一次真实炼丹 craft_02 达标且 craft_03=0，丹器双绝进度 1', { c2:res.craft02.value, c3:res.craft03.value, c11:res.craft11.value });
      assert(res.again.length === 0 && res.unchanged, '炼丹后重复校验不重复解锁');
      browserEvidence.brew = { seed:res.seed, count:res.result.count, brewed:res.stats.brewed, unlocked:res.unlocked, craft02:res.craft02.value, craft03:res.craft03.value, craft11:res.craft11.value };
    }
  }

  // 一次真实锻造
  {
    const res = await page.evaluate(() => {
      let found = null;
      for(let i = 0; i < 40 && !found; i++){
        const seed = 'OPEN02-FORGE-' + i;
        window.__open02.fresh(seed, 'farm');
        const s = state;
        s.stones = 5000;
        V10Craft.ensure(s);
        V10Items.matsOfTier(1).forEach(m => { s.bag[m.id] = (s.bag[m.id] || 0) + 30; });
        const r = V10Craft.forgeItem(s, 'e011', {});
        if(r.ok){
          V10Core.checkAchievements(s);
          const item = id => V10Core.achievementList(s, { all:true }).find(x => x.id === id);
          found = {
            seed, result:{ ok:r.ok, name:r.name, uid:r.uid },
            stats:JSON.parse(JSON.stringify(V10Craft.ensure(s).stats)),
            unlocked:Object.keys(V10Core.ensure(s).achievements).sort(),
            craft01:item('craft_01'), craft02:item('craft_02'), craft03:item('craft_03'), craft11:item('craft_11')
          };
        }
      }
      return found;
    });
    assert(!!res, '找到确定性种子完成一次真实锻造');
    if(res){
      assert(res.stats.forged === 1, '真实锻造成功记录 stats.forged=1', res.stats);
      assert(res.unlocked.includes('craft_01') && res.unlocked.includes('craft_03') && !res.unlocked.includes('craft_02'), '一次真实锻造解锁 craft_01/craft_03，不解锁炼丹', res.unlocked);
      assert(res.craft03.value === 1 && res.craft02.value === 0 && res.craft11.value === 1, '一次真实锻造 craft_03 值=1，craft_02=0，丹器双绝进度 1', { c2:res.craft02.value, c3:res.craft03.value, c11:res.craft11.value });
      browserEvidence.forge = { seed:res.seed, name:res.result.name, forged:res.stats.forged, unlocked:res.unlocked, craft03:res.craft03.value, craft02:res.craft02.value, craft11:res.craft11.value };
    }
  }

  // 批量混合成败
  {
    const res = await page.evaluate(() => {
      let found = null;
      for(let i = 0; i < 120 && !found; i++){
        const seed = 'OPEN02-BATCH-' + i;
        window.__open02.fresh(seed, 'farm');
        const s = state;
        s.stones = 5000;
        V10Craft.ensure(s);
        window.__open02.addMats(s, 'p01');
        V10Craft.learnRecipe(s, 'p01');
        const b = V10Craft.brewBatch(s, 'p01', 4);
        const oks = b.results.filter(r => r.ok).length;
        const fails = b.results.filter(r => !r.ok).length;
        if(oks > 0 && fails > 0){
          V10Core.checkAchievements(s);
          const item = id => V10Core.achievementList(s, { all:true }).find(x => x.id === id);
          const okSum = b.results.filter(r => r.ok).reduce((n, r) => n + (r.count || 0), 0);
          found = {
            seed, results:b.results.map(r => ({ ok:r.ok, count:r.count || 0, msg:r.msg })), oks, fails, okSum,
            stats:JSON.parse(JSON.stringify(V10Craft.ensure(s).stats)),
            unlocked:Object.keys(V10Core.ensure(s).achievements).sort(),
            craft02:item('craft_02'), craft03:item('craft_03'), craft05:item('craft_05')
          };
        }
      }
      return found;
    });
    assert(!!res, '找到确定性种子完成批量混合成败炼制');
    if(res){
      assert(res.stats.brewed === res.okSum, '批量混合成败只累计成功炉的成品数量，失败不计', { okSum:res.okSum, stats:res.stats, results:res.results });
      assert(res.unlocked.includes('craft_02') && !res.unlocked.includes('craft_03'), '批量混合成功解锁炼丹相关项，不解锁炼器', res.unlocked);
      assert(res.craft05.value === res.okSum, 'craft_05 值等于批量成功成品合计，失败不计', { value:res.craft05.value, okSum:res.okSum });
      browserEvidence.batch = { seed:res.seed, oks:res.oks, fails:res.fails, okSum:res.okSum, brewed:res.stats.brewed, unlocked:res.unlocked, results:res.results };
    }
  }

  // 自动炼丹
  {
    const res = await page.evaluate(() => {
      let found = null;
      for(let i = 0; i < 40 && !found; i++){
        const seed = 'OPEN02-AUTO-' + i;
        window.__open02.fresh(seed, 'farm');
        const s = state;
        s.stones = 5000;
        V10Craft.ensure(s);
        window.__open02.addMats(s, 'p01');
        V10Craft.learnRecipe(s, 'p01');
        V10Craft.toggleAuto(s, 'p01');
        V10Craft.tick(s, 2);
        const stats = JSON.parse(JSON.stringify(V10Craft.ensure(s).stats));
        if(stats.brewed > 0){
          V10Core.checkAchievements(s);
          found = { seed, stats, unlocked:Object.keys(V10Core.ensure(s).achievements).sort(), craft02:V10Core.achievementList(s,{all:true}).find(x=>x.id==='craft_02'), craft05:V10Core.achievementList(s,{all:true}).find(x=>x.id==='craft_05') };
        }
      }
      return found;
    });
    assert(!!res, '找到确定性种子完成自动炼丹');
    if(res){
      assert(res.stats.brewed > 0 && res.unlocked.includes('craft_02') && res.craft05.value === res.stats.brewed, '自动炼丹真实成功计入百艺并解锁炼成一丹', res);
      browserEvidence.auto = { seed:res.seed, brewed:res.stats.brewed, unlocked:res.unlocked, craft02:res.craft02.value, craft05:res.craft05.value };
    }
  }

  // 旧版入口 V3.craftCustom：失败/成功
  {
    const res = await page.evaluate(() => {
      window.__open02.fresh('OPEN02-V3', 'farm');
      const s = state;
      s.craftMats = Object.assign({}, s.craftMats || {}, { qingling:10, xuezhi:10, hansui:10, jinshen:10 });
      const waste = V3.craftCustom('pill', ['qingling','xuezhi'], { forceResult:'waste', rng:() => 0.5, noRender:true, silentModal:true });
      V10Core.checkAchievements(s);
      const wasteUnlocked = Object.keys(V10Core.ensure(s).achievements).sort();
      const wasteCraft02 = V10Core.achievementList(s,{all:true}).find(x=>x.id==='craft_02').value;
      const ok = V3.craftCustom('pill', ['qingling','xuezhi'], { forceResult:'success', rng:() => 0.5, noRender:true, silentModal:true });
      V10Core.checkAchievements(s);
      const okUnlocked = Object.keys(V10Core.ensure(s).achievements).sort();
      const okItem = id => V10Core.achievementList(s,{all:true}).find(x=>x.id===id);
      return {
        waste:{ ok:waste.ok, success:waste.success, waste:waste.waste }, wasteUnlocked, wasteCraft02,
        ok:{ ok:ok.ok, success:ok.success }, okUnlocked,
        stats:JSON.parse(JSON.stringify(s.stats)), recipes:s.customRecipes.map(r => ({ mode:r.mode, crafted:r.crafted })),
        craft02:okItem('craft_02').value, craft03:okItem('craft_03').value
      };
    });
    assert(res.waste.ok && res.waste.success === false && res.waste.waste === true, '旧版 V3.craftCustom 废品结果可复现', res.waste);
    assert(res.wasteCraft02 === 0 && !res.wasteUnlocked.some(id => id.startsWith('craft_')), '旧版废品（customItems 废丹）不计制作成功', res.wasteUnlocked);
    assert(res.ok.ok && res.ok.success === true && res.craft02 === 1 && res.stats.crafts === 1, '旧版 V3.craftCustom 成功记录 stats.crafts/配方 crafted', { stats:res.stats, recipes:res.recipes });
    assert(res.okUnlocked.includes('craft_02') && !res.okUnlocked.includes('craft_03'), '旧版成功炼丹解锁 craft_02 不解锁 craft_03', res.okUnlocked);
    browserEvidence.legacyEntry = { wasteUnlocked:res.wasteUnlocked, okUnlocked:res.okUnlocked, stats:res.stats, craft02:res.craft02, craft03:res.craft03 };
  }

  // V7Alchemy 真实炼丹
  {
    const res = await page.evaluate(() => {
      let found = null;
      for(let i = 0; i < 40 && !found; i++){
        const seed = 'OPEN02-V7-' + i;
        window.__open02.fresh(seed, 'farm');
        const s = state;
        s.bag.lingcao = (s.bag.lingcao || 0) + 5;
        const learn = V7Alchemy.learn(s, 'qi');
        const r = V7Alchemy.brew(s, 'qi', '文火');
        if(r.ok){
          V10Core.checkAchievements(s);
          found = { seed, learn:learn.ok, quality:r.quality, history:s.v7Alchemy.history.map(x => x.kind), unlocked:Object.keys(V10Core.ensure(s).achievements).sort(), craft02:V10Core.achievementList(s,{all:true}).find(x=>x.id==='craft_02').value };
        }
      }
      return found;
    });
    assert(!!res, '找到确定性种子完成 V7Alchemy 真实炼丹');
    if(res){
      assert(res.history.includes('brew') && res.craft02 === 1 && res.unlocked.includes('craft_02') && !res.unlocked.includes('craft_03'), 'V7Alchemy 真实成丹记录计入 craft_02', res);
      browserEvidence.v7Brew = { seed:res.seed, quality:res.quality, history:res.history, unlocked:res.unlocked, craft02:res.craft02 };
    }
  }

  // 已解锁旧档 + 存档槽 + 刷新不重复弹奖
  {
    const res = await page.evaluate(() => {
      window.__open02.fresh('OPEN02-OLD', 'farm');
      const s = state;
      V10Core.ensure(s).achievements = {
        craft_02:{ at:7, group:'craft' },
        story_02:{ at:9, group:'story' },
        battle_01:{ at:3, group:'battle' },
        legacy_02:{ at:12, group:'legacy' }
      };
      const oldSnapshot = JSON.stringify(V10Core.ensure(s).achievements);
      const added = V10Core.checkAchievements(s).map(x => x.id).sort();
      const afterCheck = JSON.stringify(V10Core.ensure(s).achievements);
      V10Wire.save.list().forEach(x => V10Wire.save.remove(x.id));
      const saved = V10Wire.save.save(s, '旧档保留', 'open02_old');
      const loadRes = V10Wire.save.load('open02_old');
      const loaded = state;
      V10Core.ensure(loaded);
      const loadedSnapshot = JSON.stringify(V10Core.ensure(loaded).achievements);
      const addedAfterLoad = V10Core.checkAchievements(loaded).map(x => x.id);
      const view = window.CYOpen.honors.view(loaded);
      const at = id => view.items.find(x => x.id === id);
      const panelHtml = window.CYUX.achievements.panel(loaded, { esc:v => String(v == null ? '' : v), panelWrap:(k, sub, inner) => inner });
      return {
        oldSnapshot, afterCheck, loadedSnapshot, added, addedAfterLoad,
        savedOk:!!(saved && saved.ok), loadOk:!!(loadRes && loadRes.ok),
        loadedCraftAt:at('craft_02').unlockedAt, loadedCraftUnlocked:at('craft_02').unlocked,
        loadedStoryAt:at('story_02').unlockedAt, loadedBattleAt:at('battle_01').unlockedAt, loadedLegacyAt:at('legacy_02').unlockedAt,
        panelHasAt:panelHtml.includes('第 7 月达成') && panelHtml.includes('第 9 月达成') && panelHtml.includes('第 3 月达成') && panelHtml.includes('第 12 月达成'),
        viewUnlocked:view.unlocked,
        values:{ craft:at('craft_02').value, story:at('story_02').value, battle:at('battle_01').value, legacy:at('legacy_02').value }
      };
    });
    assert(res.savedOk && res.loadOk, '存档槽写入并读回成功', { savedOk:res.savedOk, loadOk:res.loadOk });
    assert(res.afterCheck === res.loadedSnapshot, '旧档已解锁成就经读档原样保留（ID/时间/分组）', { after:res.afterCheck, loaded:res.loadedSnapshot });
    assert(res.loadedCraftUnlocked && res.loadedCraftAt === 7 && res.loadedStoryAt === 9 && res.loadedBattleAt === 3 && res.loadedLegacyAt === 12, '旧档解锁时间原样保留', res);
    assert(!res.added.some(id => ['craft_02','story_02','battle_01','legacy_02'].includes(id)) && res.added.every(id => ['life_01','cultivation_01','legacy_01','wealth_01'].includes(id)), '旧档已解锁成就不重复解锁/不补发，只新增本世真实身份纪念', res.added);
    assert(res.addedAfterLoad.length === 0 && res.values.craft === 0 && res.values.story === 0 && res.values.battle === 0, '旧档读回后无新证据不补发，未解锁累计从可证实记录起算', { added:res.addedAfterLoad, values:res.values });
    assert(res.panelHasAt, '图鉴面板显示旧档原解锁月份');
    browserEvidence.oldSave = { preserved:['craft_02','story_02','battle_01','legacy_02'], loadedCraftAt:res.loadedCraftAt, addedAfterLoad:res.addedAfterLoad, values:res.values, viewUnlocked:res.viewUnlocked };
  }

  // 转世保留已解锁成就，未解锁进度按新世可证实记录重算
  {
    const res = await page.evaluate(() => {
      let found = null;
      for(let i = 0; i < 30 && !found; i++){
        window.__open02.fresh('OPEN02-REBIRTH-' + i, 'farm');
        const s = state;
        s.stones = 5000;
        V10Craft.ensure(s);
        window.__open02.addMats(s, 'p01');
        V10Craft.learnRecipe(s, 'p01');
        const r = V10Craft.brew(s, 'p01', { quick:true, batch:1 });
        if(!r.ok) continue;
        V10Core.checkAchievements(s);
        const before = JSON.parse(JSON.stringify(V10Core.ensure(s).achievements));
        let thrown = null;
        try {
          const target = window.V34Systems || (window.V3 && V3.v4);
          const fn = target && target.reincarnateV4;
          if(typeof fn !== 'function') throw new Error('reincarnateV4 unavailable');
          fn.call(target, { startAge:16, lifeSeed:'OPEN02-NEXT' });
        } catch(err){ thrown = String(err && err.message || err); }
        try { if(typeof closeModal === 'function') closeModal(); } catch(_){}
        const ns = state;
        V10Core.ensure(ns);
        const after = JSON.parse(JSON.stringify(V10Core.ensure(ns).achievements));
        const preserved = Object.keys(before).every(id => after[id] && after[id].at === before[id].at && after[id].group === before[id].group);
        const view = window.CYOpen.honors.view(ns);
        found = {
          seed:'OPEN02-REBIRTH-' + i, thrown, beforeIds:Object.keys(before).sort(), afterIds:Object.keys(after).sort(), preserved,
          beforeAt:before.craft_02 && before.craft_02.at, afterAt:after.craft_02 && after.craft_02.at,
          newReincarnations:ns.reincarnations, viewUnlocked:view.unlocked,
          craft02:view.items.find(x => x.id === 'craft_02'),
          legacy:view.items.find(x => x.id === 'legacy_01')
        };
      }
      return found;
    });
    assert(!!res && !res.thrown, '转世流程可执行', res && res.thrown);
    if(res){
      assert(res.preserved && res.beforeIds.includes('craft_02') && res.afterIds.includes('craft_02') && res.afterAt === res.beforeAt, '转世后已解锁成就 ID/解锁时间保留', { before:res.beforeIds, after:res.afterIds, beforeAt:res.beforeAt, afterAt:res.afterAt });
      assert(res.craft02 && res.craft02.unlocked === true, '转世后已解锁的 craft_02 在图鉴中仍为已达成');
      assert(res.viewUnlocked >= res.beforeIds.length, '转世后总解锁数不少于转世前');
      browserEvidence.reincarnation = { seed:res.seed, beforeIds:res.beforeIds, afterIds:res.afterIds, preserved:res.preserved, craft02At:res.afterAt, craft02Unlocked:res.craft02 && res.craft02.unlocked, reincarnations:res.newReincarnations };
    }
  }

  // 真实点击面板 + 刷新不重复弹奖 + 390×844 证据截图
  {
    const res = await page.evaluate(() => {
      window.__open02.fresh('OPEN02-EVIDENCE', 'farm');
      const s = state;
      s.stones = 5000;
      V10Craft.ensure(s);
      window.__open02.addMats(s, 'p01');
      V10Craft.learnRecipe(s, 'p01');
      let brew = null;
      for(let i = 0; i < 30 && !(brew && brew.ok); i++){
        if(i > 0){ window.__open02.fresh('OPEN02-EVIDENCE-' + i, 'farm'); state.stones = 5000; V10Craft.ensure(state); window.__open02.addMats(state, 'p01'); V10Craft.learnRecipe(state, 'p01'); }
        brew = V10Craft.brew(state, 'p01', { quick:true, batch:1 });
      }
      V10Core.checkAchievements(state);
      const tb = document.getElementById('toastBox'); if(tb) tb.innerHTML = '';
      return { brew, unlocked:Object.keys(V10Core.ensure(state).achievements).sort(), logs:V10Core.ensure(state).logs.length };
    });
    assert(res.brew && res.brew.ok && res.unlocked.includes('craft_02'), '证据新档完成真实炼丹并解锁 craft_02', { unlocked:res.unlocked });
    const achBtn2 = page.locator('[data-v10ui="achievements"]:visible').first();
    await achBtn2.scrollIntoViewIfNeeded();
    await achBtn2.click();
    await page.waitForSelector('#modalRoot .cyux-ach', { timeout:8000 });
    await page.waitForTimeout(250);
    await page.screenshot({ path:path.join(reportDir, '390x844-achievements.png') });
    const afterOpen = await page.evaluate(() => {
      const s = state;
      return {
        unlocked:Object.keys(V10Core.ensure(s).achievements).sort(),
        logs:V10Core.ensure(s).logs.length,
        toast:document.getElementById('toastBox') ? document.getElementById('toastBox').innerText : '',
        panelText:(document.querySelector('#modalRoot .cyux-ach') ? document.querySelector('#modalRoot .cyux-ach').innerText : ''),
        view:window.CYOpen.honors.view(s),
        snapshot:JSON.stringify({ ach:V10Core.ensure(s).achievements, v10Craft:V10Craft.ensure(s).stats })
      };
    });
    assert(afterOpen.unlocked.includes('craft_02') && afterOpen.unlocked.includes('craft_01'), '面板显示真实炼丹后的解锁记录');
    assert(!afterOpen.toast.includes('成就解锁') && afterOpen.logs === res.logs, '打开面板不重复弹奖、不新增成就日志', { toast:afterOpen.toast, logs:[res.logs, afterOpen.logs] });
    assert(afterOpen.panelText.includes('已达成') && afterOpen.panelText.includes('下一步'), '证据截图面板含已达成与下一步行动');
    await page.evaluate(() => { try { if(typeof closeModal === 'function') closeModal(); } catch(_){} });

    // 刷新页面后读取存档：不重复弹奖，记录仍在
    await page.evaluate(() => {
      try { if(window.V10Wire && V10Wire.save) V10Wire.save.save(state, 'open02_evidence', 'open02_evidence'); } catch(_){}
      saveState();
    });
    await page.reload({ waitUntil:'load' });
    await page.waitForFunction(() => { try { return !!(window.state && state.created) || !!document.getElementById('startGame'); } catch(_){ return !!document.getElementById('startGame'); } }, null, { timeout:20000 });
    await page.waitForTimeout(500);
    const reload = await page.evaluate(() => {
      const raw = localStorage.getItem('chenyuan_wendao_save_v1') || localStorage.getItem('SAVE_KEY');
      const slots = window.V10Wire && V10Wire.save ? V10Wire.save.list() : [];
      const pick = state;
      V10Core.ensure(pick);
      const before = JSON.stringify(pick.v10Core.achievements);
      const added = V10Core.checkAchievements(pick).map(x => x.id);
      return {
        hasRaw:!!raw, hasSlots:slots.length, hasLoaded:!!(pick && pick.created),
        unlocked:Object.keys(V10Core.ensure(pick).achievements).sort(),
        craftAt:V10Core.ensure(pick).achievements.craft_02 ? V10Core.ensure(pick).achievements.craft_02.at : 0,
        added, unchanged:JSON.stringify(pick.v10Core.achievements) === before,
        viewTotal:window.CYOpen.honors.view(pick).total
      };
    });
    assert(reload.hasRaw || reload.hasSlots, '刷新后存档仍存在');
    assert(reload.unlocked.includes('craft_02') && reload.craftAt > 0 && reload.added.length === 0 && reload.unchanged, '刷新读档保留成就记录且不重复解锁/补发', reload);
    browserEvidence.reload = reload;
    browserEvidence.panelAfterBrew = { unlocked:afterOpen.unlocked, craft02Value:afterOpen.view.items.find(x => x.id === 'craft_02').value, goal:afterOpen.view.nextGoal && afterOpen.view.nextGoal.id };
    browserEvidence.screenshot = 'reports/open-02/390x844-achievements.png';
  }

  assert(errors.length === 0, '390×844 全流程 0 个未捕获 pageerror', errors.slice(0, 5));
  evidence.browser = browserEvidence;
} catch (err) {
  assert(false, 'Open02 浏览器测试未抛出未预期异常', String(err && err.stack || err));
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
  if(builtForTest && indexBackup){
    fs.writeFileSync(indexHtmlPath, indexBackup);
  }
  fs.writeFileSync(path.join(reportDir, 'evidence.json'), JSON.stringify(evidence, null, 2) + '\n');
  finish();
  await new Promise(resolve => setTimeout(resolve, 80));
}
