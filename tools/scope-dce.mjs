import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { minifyCode } from './minify.mjs';

const require = createRequire(import.meta.url);
const natives = process.binding('natives');
function loadNative(id) {
  const m = { exports: {} };
  new Function('exports', 'module', 'require', natives[id])(m.exports, m, require);
  return m.exports;
}
const acorn = loadNative('internal/deps/acorn/acorn/dist/acorn');

function collectPatternBindingNodes(pat, intoSet) {
  if (!pat) return;
  switch (pat.type) {
    case 'Identifier': intoSet.add(pat); break;
    case 'ObjectPattern':
      for (const p of pat.properties) {
        if (p.type === 'RestElement') collectPatternBindingNodes(p.argument, intoSet);
        else collectPatternBindingNodes(p.value, intoSet);
      }
      break;
    case 'ArrayPattern':
      for (const el of pat.elements) if (el) collectPatternBindingNodes(el, intoSet);
      break;
    case 'AssignmentPattern': collectPatternBindingNodes(pat.left, intoSet); break;
    case 'RestElement': collectPatternBindingNodes(pat.argument, intoSet); break;
  }
}

function isRefPosition(node, parent, bindingIds) {
  if (bindingIds.has(node)) return false;
  if (!parent) return true;
  if ((parent.type === 'MemberExpression' || parent.type === 'OptionalMemberExpression') && parent.property === node && !parent.computed) return false;
  if ((parent.type === 'Property' || parent.type === 'PropertyDefinition' || parent.type === 'MethodDefinition') && parent.key === node && !parent.computed) return false;
  if (parent.type === 'LabeledStatement' || parent.type === 'BreakStatement' || parent.type === 'ContinueStatement') return false;
  if (parent.type === 'MetaProperty') return false;
  if (parent.type === 'ImportSpecifier' || parent.type === 'ImportDefaultSpecifier' || parent.type === 'ImportNamespaceSpecifier' || parent.type === 'ExportSpecifier') return false;
  return true;
}

function isPureExpr(n) {
  if (!n) return true;
  switch (n.type) {
    case 'Literal':
    case 'Identifier': return true;
    case 'FunctionExpression':
    case 'ArrowFunctionExpression': return true;
    case 'ObjectExpression':
      return n.properties.every(p => p.type !== 'SpreadElement' && (!p.computed || isPureExpr(p.key)) && isPureExpr(p.value));
    case 'ArrayExpression':
      return n.elements.every(e => !e || (e.type !== 'SpreadElement' && isPureExpr(e)));
    case 'TemplateLiteral': return n.expressions.every(isPureExpr);
    case 'UnaryExpression': return n.operator !== 'delete' && isPureExpr(n.argument);
    case 'BinaryExpression':
    case 'LogicalExpression': return isPureExpr(n.left) && isPureExpr(n.right);
    case 'ConditionalExpression': return isPureExpr(n.test) && isPureExpr(n.consequent) && isPureExpr(n.alternate);
    case 'SequenceExpression': return n.expressions.every(isPureExpr);
    default: return false;
  }
}

function getIifeFn(st) {
  if (!st || st.type !== 'ExpressionStatement') return null;
  let e = st.expression;
  while (e && e.type === 'SequenceExpression') e = e.expressions[e.expressions.length - 1];
  if (e && e.type === 'CallExpression') {
    let c = e.callee;
    while (c && c.type === 'UnaryExpression' && ['!', 'void', '+', '-'].includes(c.operator)) c = c.argument;
    if (c && (c.type === 'FunctionExpression' || c.type === 'ArrowFunctionExpression') && c.body.type === 'BlockStatement') return c;
  }
  return null;
}

export function analyzeModule(code, mi = 0) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
  const scopes = [];
  const bindingIds = new Set();
  const defs = []; // all declarations (local & program)
  const nodeScope = new Map();
  const nodeFnDepth = new Map();

  function newScope(parent, kind, node) {
    const s = {
      id: mi + '_' + scopes.length, parent, kind, node,
      byName: new Map(),
      nearestFn() { let cur = this; while (cur && cur.kind !== 'function' && cur.kind !== 'program') cur = cur.parent; return cur || this; }
    };
    scopes.push(s);
    return s;
  }
  const programScope = newScope(null, 'program', ast);

  // Units: top-level statements + inner statements of top-level IIFEs (so we can delete dead inner fns inside IIFEs too!)
  const units = [];
  function addUnit(node, kind) {
    const u = { key: `m${mi}u${units.length}`, mi, node, kind, start: node.start, end: node.end, refs: [], defIds: [], pure: false };
    units.push(u);
    return u;
  }
  const unitListByStmt = new Map(); // stmt node -> unit object
  for (const st of ast.body) {
    unitListByStmt.set(st, addUnit(st, 'top'));
    const fn = getIifeFn(st);
    if (fn) for (const inner of fn.body.body) unitListByStmt.set(inner, addUnit(inner, 'iife'));
  }

  function unitFor(node) {
    let cur = node;
    while (cur) {
      if (unitListByStmt.has(cur)) return unitListByStmt.get(cur);
      cur = parentOf.get(cur);
    }
    // position fallback
    let best = null;
    for (const u of units) if (node.start >= u.start && node.end <= u.end) { if (!best || (u.end - u.start) < (best.end - best.start)) best = u; }
    return best;
  }
  const parentOf = new Map();

  function declareIds(pat, targetScope, kind, stmtNode, declNode, initNode) {
    const ids = new Set();
    collectPatternBindingNodes(pat, ids);
    ids.forEach(n => bindingIds.add(n));
    const groupId = `g${defs.length}`;
    const created = [];
    for (const idNode of ids) {
      const d = {
        id: defs.length, name: idNode.name, scope: targetScope, kind,
        stmtNode, declNode, initNode, groupId,
        pure: kind === 'function' || kind === 'param' || kind === 'fnexpr_self' ? true : (kind === 'class' ? true : isPureExpr(initNode)),
        topLevel: targetScope.kind === 'program',
        mi, localUnit: null, refs: []
      };
      if (!targetScope.byName.has(d.name)) targetScope.byName.set(d.name, []);
      targetScope.byName.get(d.name).push(d);
      defs.push(d);
      created.push(d);
    }
    // Associate decl statement unit with all created defs of this declarator
    const u = unitListByStmt.get(stmtNode) || unitFor(stmtNode);
    for (const d of created) { d.localUnit = u; if (u) u.defIds.push(d.id); }
    return created;
  }

  function walkPatternRefs(pat, scope, parent, fnDepth) {
    if (!pat) return;
    parentOf.set(pat, parent); nodeScope.set(pat, scope); nodeFnDepth.set(pat, fnDepth);
    if (pat.type === 'Identifier') return;
    if (pat.type === 'AssignmentPattern') {
      walkPatternRefs(pat.left, scope, pat, fnDepth);
      walkAST(pat.right, scope, pat, fnDepth);
    } else if (pat.type === 'ObjectPattern') {
      for (const p of pat.properties) {
        if (p.type === 'RestElement') walkPatternRefs(p.argument, scope, p, fnDepth);
        else {
          parentOf.set(p, pat); nodeScope.set(p, scope);
          if (p.computed) walkAST(p.key, scope, p, fnDepth);
          walkPatternRefs(p.value, scope, p, fnDepth);
        }
      }
    } else if (pat.type === 'ArrayPattern') {
      for (const el of pat.elements) if (el) walkPatternRefs(el.type === 'RestElement' ? el.argument : el, scope, pat, fnDepth);
    } else if (pat.type === 'RestElement') walkPatternRefs(pat.argument, scope, pat, fnDepth);
  }

  function walkAST(node, scope, parent, fnDepth) {
    if (!node || typeof node.type !== 'string') return;
    parentOf.set(node, parent); nodeScope.set(node, scope); nodeFnDepth.set(node, fnDepth);

    if (node.type === 'Program') { for (const st of node.body) walkAST(st, scope, node, 0); return; }
    if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') {
      if (node.type === 'FunctionDeclaration' && node.id) declareIds(node.id, scope.nearestFn(), 'function', node, node, null);
      const fs = newScope(scope, 'function', node);
      if (node.id && node.type !== 'FunctionDeclaration') {
        bindingIds.add(node.id);
        const d = { id: defs.length, name: node.id.name, scope: fs, kind: 'fnexpr_self', stmtNode: node, declNode: node, initNode: null, pure: true, topLevel: false, mi, localUnit: unitFor(node), refs: [], internalSelf: true };
        fs.byName.set(node.id.name, [d]); defs.push(d);
      }
      for (const p of node.params) declareIds(p, fs, 'param', node, p, null);
      for (const p of node.params) walkPatternRefs(p, fs, node, fnDepth + 1);
      walkAST(node.body, fs, node, fnDepth + 1);
      return;
    }
    if (node.type === 'VariableDeclaration') {
      for (const d of node.declarations) {
        const ts = node.kind === 'var' ? scope.nearestFn() : scope;
        declareIds(d.id, ts, node.kind, node, d, d.init);
      }
      for (const d of node.declarations) {
        walkPatternRefs(d.id, scope, node, fnDepth);
        if (d.init) walkAST(d.init, scope, d, fnDepth);
      }
      return;
    }
    if (node.type === 'BlockStatement') {
      const bs = newScope(scope, 'block', node);
      for (const st of node.body) walkAST(st, bs, node, fnDepth);
      return;
    }
    if (node.type === 'CatchClause') {
      const cs = newScope(scope, 'block', node);
      declareIds(node.param, cs, 'param', node.param, node.param, null);
      walkPatternRefs(node.param, cs, node, fnDepth);
      walkAST(node.body, cs, node, fnDepth);
      return;
    }
    if (node.type === 'ForStatement' || node.type === 'ForInStatement' || node.type === 'ForOfStatement') {
      const ls = newScope(scope, 'block', node);
      for (const k of ['init', 'left']) {
        const v = node[k];
        if (v && v.type === 'VariableDeclaration' && v.kind !== 'var') for (const d of v.declarations) declareIds(d.id, ls, v.kind, v, d, d.init);
      }
      for (const k of ['init', 'left', 'right', 'test', 'update', 'body']) if (node[k]) walkAST(node[k], ls, node, fnDepth);
      return;
    }
    if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
      if (node.id) declareIds(node.id, scope, 'class', node, node, null);
      const cs = newScope(scope, 'block', node);
      if (node.id) {
        bindingIds.add(node.id);
        const d = { id: defs.length, name: node.id.name, scope: cs, kind: 'fnexpr_self', stmtNode: node, declNode: node, initNode: null, pure: true, topLevel: false, mi, localUnit: unitFor(node), refs: [], internalSelf: true };
        cs.byName.set(node.id.name, [d]); defs.push(d);
      }
      if (node.superClass) walkAST(node.superClass, cs, node, fnDepth);
      if (node.body) for (const el of node.body.body) {
        parentOf.set(el, node.body); nodeScope.set(el, cs);
        if (el.computed && el.key) walkAST(el.key, cs, el, fnDepth);
        if (el.value) walkAST(el.value, cs, el, fnDepth);
      }
      return;
    }
    for (const k of Object.keys(node)) {
      if (k === 'type' || k === 'start' || k === 'end' || k.startsWith('_')) continue;
      const v = node[k];
      if (Array.isArray(v)) {
        for (const it of v) if (it && typeof it.type === 'string') walkAST(it, scope, node, fnDepth);
      } else if (v && typeof v.type === 'string') walkAST(v, scope, node, fnDepth);
    }
  }
  walkAST(ast, programScope, null, 0);

  // Collect reads & writes generically using parentOf and bindingIds
  const refs = [], writes = [];
  function collectAll(node, parent) {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'Identifier') {
      if (!isRefPosition(node, parent, bindingIds)) return;
      const isWriteOnly = parent && parent.type === 'AssignmentExpression' && parent.left === node;
      const sc = nodeScope.get(node) || programScope;
      if (!isWriteOnly) refs.push({ name: node.name, scope: sc, pos: node.start, fnDepth: nodeFnDepth.get(node) || 0, unit: unitFor(node), node });
      return;
    }
    if (node.type === 'AssignmentExpression') {
      collectAll(node.right, node);
      handleAssignTarget(node.left, node);
      return;
    }
    if (node.type === 'UpdateExpression') {
      if (node.argument.type === 'Identifier') {
        const sc = nodeScope.get(node.argument) || programScope;
        const u = unitFor(node);
        refs.push({ name: node.argument.name, scope: sc, pos: node.argument.start, fnDepth: nodeFnDepth.get(node) || 0, unit: u, node: node.argument });
        writes.push({ name: node.argument.name, scope: sc, pos: node.argument.start, unit: u, node: node.argument, rhs: null });
      } else collectAll(node.argument, node);
      return;
    }
    for (const k of Object.keys(node)) {
      if (k === 'type' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if (Array.isArray(v)) { for (const it of v) if (it && typeof it.type === 'string') collectAll(it, node); }
      else if (v && typeof v.type === 'string') collectAll(v, node);
    }
  }
  function handleAssignTarget(pat, parent) {
    if (!pat) return;
    if (pat.type === 'Identifier') {
      const sc = nodeScope.get(pat) || programScope;
      writes.push({ name: pat.name, scope: sc, pos: pat.start, unit: unitFor(pat), node: pat, rhs: parent.right, assignNode: parent });
      return;
    }
    if (pat.type === 'ObjectPattern') { for (const p of pat.properties) handleAssignTarget(p.type === 'RestElement' ? p.argument : p.value, p); return; }
    if (pat.type === 'ArrayPattern') { for (const el of pat.elements) if (el) handleAssignTarget(el.type === 'RestElement' ? el.argument : el, el); return; }
    if (pat.type === 'AssignmentPattern') { collectAll(pat.right, pat); handleAssignTarget(pat.left, parent); return; }
    if (pat.type === 'RestElement') { handleAssignTarget(pat.argument, parent); return; }
    collectAll(pat, parent);
  }
  collectAll(ast, null);

  // Purity of units: unit is pure iff (1) it is a declaration whose every declarator is pure and every name is removable, or function decl
  for (const u of units) {
    const st = u.node;
    if (st.type === 'FunctionDeclaration') u.pure = true;
    else if (st.type === 'ClassDeclaration') u.pure = !st.superClass;
    else if (st.type === 'VariableDeclaration') u.pure = st.declarations.every(d => isPureExpr(d.init));
  }

  // String literals
  const strings = [];
  (function scan(n) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Literal' && typeof n.value === 'string') strings.push(n.value);
    for (const k of Object.keys(n)) {
      if (k === 'type' || k === 'start' || k === 'end') continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach(x => { if (x && typeof x.type === 'string') scan(x); });
      else if (v && typeof v.type === 'string') scan(v);
    }
  })(ast);

  return { ast, code, mi, programScope, scopes, defs, units, unitListByStmt, refs, writes, strings, parentOf, nodeScope, unitFor };
}

export function eliminateScopeDce(filePaths, options = {}) {
  const modules = filePaths.map((f, i) => analyzeModule(fs.readFileSync(f, 'utf8'), i));
  const globalDefsByName = new Map(); // name -> def[]
  for (const m of modules) {
    for (const d of m.defs) {
      if (d.internalSelf) continue;
      if (d.scope.kind === 'program') {
        if (!globalDefsByName.has(d.name)) globalDefsByName.set(d.name, []);
        globalDefsByName.get(d.name).push(d);
      }
    }
  }

  function isLocalScope(scope) { return scope && scope.kind !== 'program'; }
  function lookupLocalScope(name, scope) {
    let s = scope;
    while (s && s.kind !== 'program') {
      const list = s.byName.get(name);
      if (list && list.some(d => !d.internalSelf)) return { scope: s, defs: list.filter(d => !d.internalSelf) };
      s = s.parent;
    }
    return null;
  }

  // Group local writes by their lexical target scope object: find innermost scope in scope chain that binds name
  const writesByScopeName = new Map(); // scope.id + ':' + name -> [{mi, pos, unit, rhs}]
  for (const m of modules) {
    for (const w of m.writes) {
      w.mi = m.mi;
      let s = w.scope, foundScope = null;
      while (s) {
        if (s.byName.has(w.name) && s.byName.get(w.name).some(d => !d.internalSelf)) { foundScope = s; break; }
        s = s.parent;
      }
      // If foundScope is program, it is a global write (shared across modules); if null, also global (undeclared global write)
      if (!foundScope || foundScope.kind === 'program') {
        const k = 'global:' + w.name;
        if (!writesByScopeName.has(k)) writesByScopeName.set(k, []);
        writesByScopeName.get(k).push(w);
      } else {
        const k = 'local:' + foundScope.id + ':' + w.name;
        if (!writesByScopeName.has(k)) writesByScopeName.set(k, []);
        writesByScopeName.get(k).push(w);
      }
    }
  }

  // Build timelines per (scope, name) where program scope is shared across modules via 'global'
  const timelineCache = new Map();
  function getTimeline(key, name, defsList, writesList) {
    if (timelineCache.has(key)) return timelineCache.get(key);
    const evs = [];
    const seenDef = new Set();
    for (const d of defsList) {
      if (d.internalSelf || seenDef.has(d)) continue;
      seenDef.add(d);
      evs.push({ gPos: d.mi * 1e9 + d.stmtNode.start, type: 'def', def: d });
    }
    for (const w of (writesList || [])) {
      evs.push({ gPos: (w.mi || 0) * 1e9 + w.pos, type: 'write', write: w });
    }
    evs.sort((a, b) => a.gPos - b.gPos);
    timelineCache.set(key, evs);
    return evs;
  }

  function resolveTargets(name, scope, refMi, refPos, deferred) {
    const localInfo = lookupLocalScope(name, scope);
    let evs;
    if (localInfo) {
      const sc = localInfo.scope;
      evs = getTimeline('local:' + sc.id + ':' + name, name, localInfo.defs, writesByScopeName.get('local:' + sc.id + ':' + name) || []);
    } else {
      const defs = globalDefsByName.get(name) || [];
      const ws = writesByScopeName.get('global:' + name) || [];
      evs = getTimeline('global:' + name, name, defs, ws);
    }
    if (!evs.length) return []; // external global (window built-in or runtime global)
    const gPos = refMi * 1e9 + refPos;
    const targetUnitKeys = new Set();
    const addDef = d => { if (d.localUnit) targetUnitKeys.add(d.localUnit.key); };
    const addWrite = w => {
      if (w.unit) targetUnitKeys.add(w.unit.key);
      else {
        // write belongs to unit containing it (already set in analyzeModule via unitFor, fallback find by module unit range)
      }
    };
    if (!deferred) {
      let lastImm = null;
      for (const e of evs) { if (e.gPos <= gPos) lastImm = e; else break; }
      if (lastImm) {
        if (lastImm.type === 'def') addDef(lastImm.def);
        else addWrite(lastImm.write);
      } else {
        // Hoisted function declaration
        const fn = evs.find(e => e.type === 'def' && e.def.kind === 'function');
        if (fn) addDef(fn.def);
      }
    } else {
      // Deferred call: resolve at latest point in script.
      // Find last event overall: if last is a def, it wins (later function declarations override earlier assignments in sloppy/script hoisting at parse time, and runtime order means last text event wins).
      // However if last event is a `write` (assignment), it might be conditional! Keep last def AND last write.
      const lastDef = [...evs].reverse().find(e => e.type === 'def');
      if (lastDef) addDef(lastDef.def);
      const lastWrite = [...evs].reverse().find(e => e.type === 'write');
      if (lastWrite && (!lastDef || lastWrite.gPos > lastDef.gPos)) addWrite(lastWrite.write);
    }
    return [...targetUnitKeys];
  }

  // Build adjacency: unit.key -> Set(unit.key)
  const adj = new Map();
  function addEdge(fromKey, toKey) {
    if (!fromKey || !toKey || fromKey === toKey) return;
    if (!adj.has(fromKey)) adj.set(fromKey, new Set());
    adj.get(fromKey).add(toKey);
  }

  for (const m of modules) {
    // Precompute intervals of nested functions inside each IIFE to tell immediate vs deferred inside IIFE bodies
    const nestedFnRanges = [];
    for (const sc of m.scopes) {
      if (sc.kind !== 'function') continue;
      // Is this scope's function the top-level IIFE function itself?
      const isTopIifeFn = m.units.some(u => u.kind === 'top' && u.node.type === 'ExpressionStatement' && (sc.node.parent || true) && u.start <= sc.node.start && sc.node.end <= u.end && m.parentOf.get(sc.node) && m.parentOf.get(sc.node).type === 'CallExpression' && m.parentOf.get(m.parentOf.get(sc.node)) && m.unitListByStmt.get(m.parentOf.get(m.parentOf.get(sc.node)))?.kind === 'top');
      if (!isTopIifeFn) nestedFnRanges.push({ start: sc.node.body.start, end: sc.node.body.end });
    }
    // Also method bodies in class/object expressions are deferred
    for (const u of m.units) {
      for (const r of m.refs) {
        if (r.unit !== u) continue;
        let deferred = false;
        for (const fr of nestedFnRanges) if (r.pos >= fr.start && r.pos <= fr.end) { deferred = true; break; }
        // If r.pos is inside a function expression that is an init of some variable (e.g. `const f = () => ...`), also deferred
        if (!deferred && r.fnDepth > 0) {
          // check if enclosing functions include non-top-IIFE ones (arrow callbacks in immediate .forEach execute immediately, so be conservative: treat callbacks as deferred only for overriding functions that change later!)
          deferred = false; // keep immediate unless inside a named function declaration scope
          for (const sc of m.scopes) {
            if (sc.kind !== 'function') continue;
            if (sc.node.type === 'FunctionDeclaration' && r.pos > sc.node.body.start && r.pos < sc.node.body.end) { deferred = true; break; }
          }
        }
        // Additionally: if reference targets a name that is NEVER reassigned/overridden after refPos (and not already overridden before refPos),
        // immediate vs deferred makes no difference! Handle this optimization inside resolveTargets via `onlyOneDef`.
        const targets = resolveTargets(r.name, r.scope, m.mi, r.pos, deferred);
        for (const tk of targets) addEdge(u.key, tk);
        // If target name has multiple defs/writes and we resolved immediate at top-level, ALSO keep any def that a call from inside a nested function could hit later
        // (Only if the ref itself is inside an immediate unit, and we already handled immediate. For safety with wrappers inside functions, deferred branch above handles FunctionDeclaration bodies.)
      }
    }
  }

  // String mentions protection: protect functions whose names appear anywhere in string literals (onclick="fn()" etc.)
  const stringTokens = new Set();
  for (const m of modules) for (const s of m.strings) {
    for (const tok of s.matchAll(/[A-Za-z_$][\w$]{3,}/g)) stringTokens.add(tok[0]);
  }

  // Units that can be deleted when not live:
  // kind 'top': pure top-level statement (function decl, class decl without super, or var/let/const all of whose inits are pure)
  // kind 'iife': inner statement of top-level IIFE that is pure FunctionDeclaration / pure VariableDeclaration
  const unitPure = new Map();
  const allUnits = [];
  for (const m of modules) {
    for (const u of m.units) {
      allUnits.push(u);
      if (u.kind === 'top') unitPure.set(u.key, u.pure);
      else if (u.kind === 'iife') {
        const st = u.node;
        const ok = st.type === 'FunctionDeclaration' || (st.type === 'VariableDeclaration' && st.declarations.every(d => isPureExpr(d.init)));
        unitPure.set(u.key, ok);
      }
    }
  }

  const seeds = new Set();
  for (const u of allUnits) {
    if (!unitPure.get(u.key)) seeds.add(u.key);
  }
  for (const [name, list] of globalDefsByName) {
    if (!stringTokens.has(name)) continue;
    for (const d of list) if (d.kind === 'function' && d.localUnit) seeds.add(d.localUnit.key);
  }

  const live = new Set(seeds), q = [...seeds];
  while (q.length) {
    const c = q.pop();
    const nx = adj.get(c);
    if (nx) for (const t of nx) if (!live.has(t)) { live.add(t); q.push(t); }
  }

  const results = modules.map(m => {
    // Collect units to delete; never delete an outer unit if an inner unit inside it is also being deleted (we only delete top-level or direct IIFE body statements, never overlapping)
    const toDelete = [];
    for (const u of m.units) {
      if (!unitPure.get(u.key) || live.has(u.key)) continue;
      toDelete.push(u);
    }
    // Filter overlaps: if a 'top' unit is being deleted, skip its inner 'iife' units (already deleted with parent)
    const kept = toDelete.filter(u => !toDelete.some(o => o !== u && o.kind === 'top' && u.kind === 'iife' && u.start >= o.start && u.end <= o.end));
    const edits = [];
    for (const u of kept) {
      let start = u.node.start, end = u.node.end;
      while (end < m.code.length && (m.code[end] === ' ' || m.code[end] === '\t')) end++;
      if (m.code[end] === ';') end++;
      while (end < m.code.length && (m.code[end] === ' ' || m.code[end] === '\t')) end++;
      if (m.code[end] === '\r') end++;
      if (m.code[end] === '\n') end++;
      while (start > 0 && (m.code[start - 1] === ' ' || m.code[start - 1] === '\t')) start--;
      const label = u.node.type === 'FunctionDeclaration' ? u.node.id.name :
        u.node.type === 'VariableDeclaration' ? u.node.declarations.map(d => (d.id.type === 'Identifier' ? d.id.name : '{pat}')).join(',') : u.node.type;
      edits.push({ start, end, label, kind: u.kind });
    }
    edits.sort((a, b) => b.start - a.start);
    let out = m.code;
    for (const ed of edits) out = out.slice(0, ed.start) + out.slice(ed.end);
    new vm.Script(out, { filename: m.f });
    return { file: filePaths[m.mi], code: out, removed: edits.map(e => e.label).reverse(), minBefore: 0, minAfter: 0 };
  });
  return { results };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const list = [
    'src/base/core_v1.js', 'src/base/v3_data.js', 'src/base/v3_core.js', 'src/base/v3_map.js', 'src/base/v3_social.js',
    'src/base/v3_craft.js', 'src/base/v3_ui_boot.js',
    'src/v321_polish.js', 'src/v33_eternal.js', 'src/v33_saga.js', 'src/v34_destiny.js', 'src/v34_systems.js',
    'src/v5_talents.js', 'src/v5_story.js', 'src/v34_ui.js', 'src/v5_world_ui.js', 'src/v5_kernel.js',
    'src/v5_chronicle.js', 'src/v5_guidance.js', 'src/v5_npc2.js', 'src/v5_rebirth.js', 'src/v5_save_manager.js'
  ];
  const res = eliminateScopeDce(list.map(f => path.resolve(f)));
  let tot = 0;
  for (const r of res.results) {
    const min = minifyCode(r.code, r.file);
    tot += Buffer.byteLength(min);
    console.log(path.basename(r.file).padEnd(22), 'min', String(Buffer.byteLength(min)).padStart(7), 'removed', String(r.removed.length).padStart(3), r.removed.slice(0, 10).join(','));
  }
  console.log('TOTAL min JS:', tot);
}
