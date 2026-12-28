import fs from 'node:fs';
import { acorn, parse, refsIn, collectPattern, analyzeFreeBindings } from './ast-utils.mjs';
import { minifyCode } from './minify.mjs';

export function pruneCore(code, extSources = [], options = {}) {
  const ast = parse(code);
  const freeAssigned = new Set();
  for (const src of extSources) {
    if (!src) continue;
    try { for (const nm of analyzeFreeBindings(src).assigned) freeAssigned.add(nm); } catch (_) {}
  }
  const units = [];
  const defs = new Map();
  const overriddenBare = new Set();

  // Find names that external scripts unconditionally overwrite with `name = function...` or `name = (..)=>...` without reading old `name`.
  for (const src of extSources) {
    if (!src) continue;
    let eAst;
    try { eAst = parse(src); } catch (_) { continue; }
    const visit = (node, scopeDepth) => {
      if (!node || typeof node.type !== 'string') return;
      if (node.type === 'ExpressionStatement' && node.expression.type === 'AssignmentExpression' && node.expression.operator === '=' && node.expression.left.type === 'Identifier') {
        const rhs = node.expression.right;
        const isFn = rhs.type === 'FunctionExpression' || rhs.type === 'ArrowFunctionExpression';
        if (isFn) {
          const r = refsIn(rhs);
          if (!r.has(node.expression.left.name)) overriddenBare.add(node.expression.left.name);
        }
      }
      if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') {
        visit(node.body, scopeDepth + 1);
        return;
      }
      for (const k of Object.keys(node)) {
        if (k === 'start' || k === 'end' || k === 'loc') continue;
        const v = node[k];
        if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') visit(c, scopeDepth); }
        else if (v && typeof v === 'object' && typeof v.type === 'string') { visit(v, scopeDepth); }
      }
    };
    for (const st of eAst.body) visit(st, 0);
  }

  function addDef(name, unit) {
    if (!defs.has(name)) defs.set(name, []);
    defs.get(name).push(unit);
  }

  let tailStart = code.length;
  for (let i = 0; i < ast.body.length; i++) {
    const st = ast.body[i];
    const raw = code.slice(st.start, st.end);
    const flat = raw.replace(/\s+/g, '');

    if (st.type === 'ExpressionStatement' && st.expression.type === 'AssignmentExpression' && st.expression.left.type === 'Identifier') {
      const name = st.expression.left.name;
      const u = { idx: units.length, kind: 'assign', name, node: st, refs: refsIn(st), start: st.start, end: st.end, drop: false, shadowed: false, flat };
      units.push(u); addDef(name, u);
      continue;
    }
    if (st.type === 'FunctionDeclaration' && st.id) {
      let src = code.slice(st.start, st.end);
      let refNode = st;
      if (st.id.name === 'renderGame') {
        src = 'function renderGame(){ if(typeof window.__cyRenderDispatch==="function") return window.__cyRenderDispatch(); }';
        refNode = parse(src).body[0];
      } else if (st.id.name === 'breakChance' || st.id.name === 'openBreakModal' || st.id.name === 'startBreakthrough') {
        src = st.id.name === 'breakChance' ? 'function breakChance(){return 0.7;}' : 'function ' + st.id.name + '(){}';
        refNode = parse(src).body[0];
      }
      const u = { idx: units.length, kind: 'fn', name: st.id.name, node: st, refs: refsIn(refNode), start: st.start, end: st.end, drop: false, shadowed: false, flat, customSrc: src };
      units.push(u); addDef(st.id.name, u);
      continue;
    }
    if (st.type === 'VariableDeclaration') {
      for (const d of st.declarations) {
        const names = [...collectPattern(d.id)];
        const pseudo = { type: 'VariableDeclaration', kind: st.kind, declarations: [d] };
        const slice = `${st.kind} ${code.slice(d.start, d.end)};`;
        const u = { idx: units.length, kind: 'var', names, node: pseudo, refs: refsIn(pseudo), start: d.start, end: d.end, drop: false, shadowed: false, flat, customSrc: slice };
        units.push(u);
        for (const nm of names) addDef(nm, u);
      }
      continue;
    }

    const u = { idx: units.length, kind: 'side', node: st, refs: refsIn(st), start: st.start, end: st.end, drop: false, shadowed: false, flat };
    units.push(u);
  }

  for (const [, list] of defs) {
    const fns = list.filter(u => u.kind === 'fn');
    for (let i = 0; i < fns.length - 1; i++) fns[i].shadowed = true;
  }

  for (const u of units) {
    const src = code.slice(u.start, u.end).replace(/\s+/g, ' ');
    if (u.kind === 'fn' && ['renderCult', 'renderCave', 'renderTravel', 'renderFate', 'renderShop', 'renderBag', 'renderSect', 'renderAlchemy', 'renderFarm', 'renderQuestCard'].includes(u.name)) u.drop = true;
    if (/^function\s+(initPWA|renderOnboarding)\b/.test(src)) u.drop = true;
    if (u.kind === 'var' && (u.names.includes('initPWA') || u.names.includes('renderOnboarding'))) u.drop = true;
    if (u.flat.includes('startNewGame=function') || u.flat.includes('_originalStartNewGameV2')) u.drop = true;
    if (u.flat.startsWith('EXTRA_EVENTS_V2.push') || u.flat.startsWith('QUEST_NODES_V2.forEach')) u.drop = true;
    if (u.flat.includes("closest('[data-v2]')") || u.flat.includes('closest("[data-v2]")')) u.drop = true;
    if (u.flat.includes('state.eventSlots.map(id=>EVENTS')) u.drop = true;
    if (u.node.type === 'ExpressionStatement' && u.kind === 'side') {
      const prefixes = [
        "$('#appMain').addEventListener('click'", "$('#modalRoot').addEventListener('click'", "$('#modalRoot').addEventListener('input'",
        "$('#importFile').addEventListener('change'", "document.addEventListener('keydown'", "$('#bottomNav').addEventListener('click'",
        "setInterval(", "renderHeader();renderNav()", "$('#soundBtn').addEventListener", "$('#settingsBtn').addEventListener",
        "$('#playerName')", "document.addEventListener('change'", "document.addEventListener('beforeinstallprompt'"
      ];
      if (prefixes.some(p => src.replace(/\s+/g, '').startsWith(p.replace(/\s+/g, '')))) u.drop = true;
      if (src.includes('loadState()') && src.startsWith('state=loadState')) {
        tailStart = Math.min(tailStart, u.idx);
      }
    }
    if (u.node.type === 'IfStatement') {
      if (src.includes('!state.created') && src.includes('empty-state')) u.drop = true;
      if (src.includes('cultModeAuto')) u.drop = true;
    }
  }
  for (let i = 0; i < units.length; i++) if (i >= tailStart) units[i].drop = true;

  const extRefs = new Set();
  for (const src of extSources) {
    if (!src) continue;
    try {
      const eAst = parse(src);
      for (const st of eAst.body) for (const nm of refsIn(st)) extRefs.add(nm);
    } catch (e) {
      for (const m of src.matchAll(/\b[A-Za-z_$][\w$]*\b/g)) extRefs.add(m[0]);
    }
  }
  for (const nm of ['performImport', 'mergeV32Fields', 'openFeatureHub32', 'initPWA', 'renderOnboarding', 'startNewGame', 'closeBattle', 'renderGame', 'state', 'saveState', 'breakChance', 'openBreakModal', 'startBreakthrough', 'evaluateEndings', 'reincarnate', ...(options.extraSeeds || [])]) extRefs.add(nm);
  for (const nm of freeAssigned) extRefs.add(nm);

  const live = new Set();
  const queue = [];
  function keepUnit(u) {
    if (!u || u.drop || u.shadowed || live.has(u.idx)) return;
    live.add(u.idx);
    for (const r of u.refs) queue.push(r);
  }

  for (const u of units) {
    if (u.drop || u.shadowed) continue;
    if (u.kind === 'side') keepUnit(u);
    else if (u.kind === 'assign') {
      // Keep non-function side-effect assignments (e.g. data tweaks), let function reassignments participate in last-def wins
      if (!u.flat.startsWith(u.name + '=function') && !u.flat.includes('=>' + '{')) keepUnit(u);
    }
  }
  for (const nm of extRefs) {
    const list = defs.get(nm);
    if (list && list.length) {
      for (let i = list.length - 1; i >= 0; i--) {
        const cand = list[i];
        if (!cand.drop && !cand.shadowed) { keepUnit(cand); break; }
      }
    } else if (overriddenBare.has(nm)) {
      // handled by global var declarations below
    }
  }

  while (queue.length) {
    const nm = queue.pop();
    const list = defs.get(nm);
    if (!list || !list.length) continue;
    for (let i = list.length - 1; i >= 0; i--) {
      const cand = list[i];
      if (!cand.drop && !cand.shadowed) { keepUnit(cand); break; }
    }
  }

  const kept = units.filter(u => live.has(u.idx)).sort((a, b) => a.start - b.start || a.idx - b.idx);
  const parts = kept.map(u => u.customSrc || code.slice(u.start, u.end));
  parts.push('state = loadState(); state.soundOn = state.soundOn !== false;');
  let out = parts.join('\n') + '\n';
  const outAst = parse(out);
  const declaredTop = new Set();
  for (const st of outAst.body) {
    if (st.type === 'FunctionDeclaration' && st.id) declaredTop.add(st.id.name);
    if (st.type === 'ClassDeclaration' && st.id) declaredTop.add(st.id.name);
    if (st.type === 'VariableDeclaration') for (const d of st.declarations) for (const nm of collectPattern(d.id)) declaredTop.add(nm);
  }
  const extraDecls = [...freeAssigned].filter(nm => !declaredTop.has(nm) && /^[A-Za-z_$][\w$]*$/.test(nm));
  if (extraDecls.length) out += extraDecls.map(nm => `var ${nm};`).join('\n') + '\n';
  new Function(out);
  const min = minifyCode(out, 'core_pruned.js');
  return { code: out, min, keptCount: kept.length, totalUnits: units.length, keptNames: kept.flatMap(u => u.names || [u.name || u.kind]) };
}
