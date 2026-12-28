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

function collectPatternIds(pat, out = []) {
  if (!pat) return out;
  if (pat.type === 'Identifier') out.push(pat.name);
  else if (pat.type === 'ObjectPattern') for (const p of pat.properties) collectPatternIds(p.type === 'RestElement' ? p.argument : p.value, out);
  else if (pat.type === 'ArrayPattern') for (const el of pat.elements) if (el) collectPatternIds(el, out);
  else if (pat.type === 'AssignmentPattern') collectPatternIds(pat.left, out);
  else if (pat.type === 'RestElement') collectPatternIds(pat.argument, out);
  return out;
}

function isRefId(node, parent) {
  if (!parent) return true;
  switch (parent.type) {
    case 'MemberExpression':
    case 'OptionalMemberExpression': return !(parent.property === node && !parent.computed);
    case 'Property':
    case 'PropertyDefinition':
    case 'MethodDefinition':
      if (parent.key === node && !parent.computed) return false;
      return true;
    case 'VariableDeclarator': return parent.id !== node;
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression': return parent.id !== node;
    case 'ClassDeclaration':
    case 'ClassExpression': return parent.id !== node;
    case 'LabeledStatement':
    case 'BreakStatement':
    case 'ContinueStatement':
    case 'MetaProperty': return false;
    case 'CatchClause': return parent.param !== node;
    case 'AssignmentPattern': return parent.left !== node;
    case 'ImportSpecifier':
    case 'ImportDefaultSpecifier':
    case 'ImportNamespaceSpecifier':
    case 'ExportSpecifier': return false;
    default: return true;
  }
}

function isPureInit(n) {
  if (!n) return true;
  switch (n.type) {
    case 'Literal':
    case 'Identifier': return true;
    case 'FunctionExpression':
    case 'ArrowFunctionExpression': return true;
    case 'ObjectExpression':
      return n.properties.every(p => p.type !== 'SpreadElement' && (!p.computed || isPureInit(p.key)) && isPureInit(p.value));
    case 'ArrayExpression':
      return n.elements.every(e => !e || (e.type !== 'SpreadElement' && isPureInit(e)));
    case 'TemplateLiteral': return n.expressions.every(isPureInit);
    case 'UnaryExpression': return n.operator !== 'delete' && isPureInit(n.argument);
    case 'BinaryExpression':
    case 'LogicalExpression': return isPureInit(n.left) && isPureInit(n.right);
    case 'ConditionalExpression': return isPureInit(n.test) && isPureInit(n.consequent) && isPureInit(n.alternate);
    case 'SequenceExpression': return n.expressions.every(isPureInit);
    default: return false;
  }
}

function getTopIifeFn(st) {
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

export function eliminate(files, options = {}) {
  const protectStrings = options.protectStrings !== false;
  const mods = files.map(f => ({
    f,
    code: fs.readFileSync(f, 'utf8'),
    ast: acorn.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest' })
  }));

  const entities = []; // top-level declarations: {uid, mi, stmt, node, decl, name, names, kind, pure, refs:Set, local:boolean}
  let uidCounter = 0;
  for (let mi = 0; mi < mods.length; mi++) {
    const m = mods[mi];
    for (const st of m.ast.body) {
      if (st.type === 'FunctionDeclaration' && st.id) {
        entities.push({ uid: uidCounter++, mi, stmt: st, node: st, name: st.id.name, kind: 'function', pure: true, refs: new Set() });
      } else if (st.type === 'ClassDeclaration' && st.id) {
        const pure = !st.superClass && st.body.body.every(x => !x.computed && !(x.value && x.value.body && x.value.body.body.some(el => el.type === 'StaticBlock')));
        entities.push({ uid: uidCounter++, mi, stmt: st, node: st, name: st.id.name, kind: 'class', pure, refs: new Set() });
      } else if (st.type === 'VariableDeclaration') {
        for (const d of st.declarations) {
          const ids = collectPatternIds(d.id, []);
          if (ids.length === 1 && d.id.type === 'Identifier') {
            entities.push({ uid: uidCounter++, mi, stmt: st, node: d, decl: d, name: ids[0], kind: st.kind, pure: isPureInit(d.init), refs: new Set() });
          } else if (ids.length) {
            entities.push({ uid: uidCounter++, mi, stmt: st, node: d, decl: d, name: '__pattern_' + uidCounter, names: ids, kind: st.kind, pure: isPureInit(d.init), refs: new Set() });
          }
        }
      }
    }
  }

  const nonTopOwners = []; // non-pure top-level statements: {ukey, mi, node, start, end, refs:Set}
  const unitByEntityUid = new Map();
  const unitMeta = new Map(); // ukey -> {pure, ent|owner}
  const stmtEnts = new Map(); // stmt -> entities[]
  for (const e of entities) {
    if (!stmtEnts.has(e.stmt)) stmtEnts.set(e.stmt, []);
    stmtEnts.get(e.stmt).push(e);
  }
  for (const e of entities) {
    e.ukey = 'e' + e.uid;
    unitByEntityUid.set(e.uid, e.ukey);
    unitMeta.set(e.ukey, { pure: e.pure, ent: e });
  }

  // Local scope chain tracks ONLY non-program bindings (function params/locals, block let/const).
  // Program-level declarations in <script> live in the global environment for our purposes.
  const globalDefs = new Map(); // name -> entity[]
  function addGlobalDef(name, ent) {
    if (!globalDefs.has(name)) globalDefs.set(name, []);
    globalDefs.get(name).push(ent);
  }
  for (const e of entities) {
    if (e.names) for (const n of e.names) addGlobalDef(n, e);
    else addGlobalDef(e.name, e);
  }

  const writes = []; // {name, mi, pos, execNow, conditional, owner, rhs, entOrOwner}
  const globalRefs = []; // {name, mi, pos, execNow, ownerUkey}
  const stringNames = new Set();

  for (let mi = 0; mi < mods.length; mi++) {
    const m = mods[mi];
    const programScopeSet = new Set(); // used ONLY to know lexical declarations in same module? No: var/function share global. Only block/function scope matters.

    function isLocal(nm, scopeChain) {
      for (let i = 0; i < scopeChain.length; i++) if (scopeChain[i].has(nm)) return true;
      return false;
    }

    function walk(node, scopeChain, ownerUkey, execNow, parent) {
      if (!node || typeof node.type !== 'string') return;
      if (node.type === 'Literal' && typeof node.value === 'string' && protectStrings) {
        for (const tok of node.value.matchAll(/[A-Za-z_$][\w$]{3,}/g)) stringNames.add(tok[0]);
      }

      const isFn = node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression';
      if (isFn) {
        const fscope = new Set();
        if (node.type !== 'FunctionDeclaration' && node.id) fscope.add(node.id.name);
        for (const p of node.params) collectPatternIds(p, []).forEach(n => fscope.add(n));
        const ns = [...scopeChain, fscope];
        // param defaults
        for (const p of node.params) walkParamInner(p, ns, ownerUkey, false, node);
        if (node.type === 'FunctionDeclaration' && node.id) {
          // Already registered as entity if top-level; nested function declaration is local to enclosing scopeChain
          if (parent && parent.type !== 'Program') scopeChain[scopeChain.length - 1].add(node.id.name);
        }
        walk(node.body, ns, ownerUkey, false, node);
        return;
      }
      if (node.type === 'VariableDeclaration') {
        if (node.kind !== 'var') {
          for (const d of node.declarations) collectPatternIds(d.id, []).forEach(n => scopeChain[scopeChain.length - 1].add(n));
        } else if (scopeChain.length) {
          for (const d of node.declarations) collectPatternIds(d.id, []).forEach(n => scopeChain[0].add(n));
        }
        // walk declarators with pattern handling (avoid pattern Identifier being counted as ref)
        for (const d of node.declarations) {
          walkPatNonBind(d.id, scopeChain, ownerUkey, execNow, d);
          // A variable initializer runs immediately when the declaration statement runs
          if (d.init) walk(d.init, scopeChain, ownerUkey, execNow, d);
        }
        return;
      }
      if (node.type === 'BlockStatement') {
        const bscope = new Set();
        const ns = [...scopeChain, bscope];
        for (const st of node.body) walk(st, ns, ownerUkey, execNow, node);
        return;
      }
      if (node.type === 'CatchClause') {
        const cs = new Set();
        collectPatternIds(node.param, []).forEach(n => cs.add(n));
        walkParamInner(node.param, [...scopeChain, cs], ownerUkey, false, node);
        walk(node.body, [...scopeChain, cs], ownerUkey, false, node);
        return;
      }
      if (node.type === 'ForStatement' || node.type === 'ForInStatement' || node.type === 'ForOfStatement') {
        const ls = new Set();
        const ns = [...scopeChain, ls];
        for (const part of ['init', 'left']) {
          const v = node[part];
          if (v && v.type === 'VariableDeclaration') for (const d of v.declarations) collectPatternIds(d.id, []).forEach(n => ls.add(n));
        }
        for (const k of ['init', 'left', 'right', 'test', 'update', 'body']) if (node[k]) walk(node[k], ns, ownerUkey, false, node);
        return;
      }
      if (node.type === 'IfStatement' || node.type === 'SwitchStatement' || node.type === 'ConditionalExpression' || node.type === 'LogicalExpression') {
        for (const k of Object.keys(node)) {
          if (k === 'type' || k === 'start' || k === 'end') continue;
          const v = node[k];
          if (Array.isArray(v)) { for (const it of v) { if (it && typeof it.type === 'string') walk(it, scopeChain, ownerUkey, k === 'test' ? execNow : false, node); } }
          else if (v && typeof v.type === 'string') { walk(v, scopeChain, ownerUkey, k === 'test' ? execNow : false, node); }
        }
        return;
      }
      if (node.type === 'TryStatement' || node.type === 'WhileStatement' || node.type === 'DoWhileStatement' || node.type === 'WithStatement') {
        for (const k of Object.keys(node)) {
          if (k === 'type' || k === 'start' || k === 'end') continue;
          const v = node[k];
          if (Array.isArray(v)) { for (const it of v) { if (it && typeof it.type === 'string') walk(it, scopeChain, ownerUkey, false, node); } }
          else if (v && typeof v.type === 'string') { walk(v, scopeChain, ownerUkey, false, node); }
        }
        return;
      }
      if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
        if (node.id && parent && parent.type !== 'Program') scopeChain[scopeChain.length - 1].add(node.id.name);
        const cs = new Set();
        if (node.id) cs.add(node.id.name);
        const ns = [...scopeChain, cs];
        if (node.superClass) walk(node.superClass, ns, ownerUkey, execNow, node);
        if (node.body) for (const el of node.body.body) {
          if (el.computed && el.key) walk(el.key, ns, ownerUkey, execNow, el);
          if (el.value) walk(el.value, ns, ownerUkey, false, el);
        }
        return;
      }
      if (node.type === 'AssignmentExpression') {
        walk(node.right, scopeChain, ownerUkey, false, node);
        if (node.left.type === 'Identifier') {
          const nm = node.left.name;
          if (!isLocal(nm, scopeChain)) {
            writes.push({ name: nm, mi, pos: node.left.start, execNow, ownerUkey, rhs: node.right });
          }
        } else {
          walkAssignPat(node.left, scopeChain, ownerUkey);
        }
        return;
      }
      if (node.type === 'UpdateExpression' || (node.type === 'AssignmentPattern' && false)) {
        if (node.argument && node.argument.type === 'Identifier') {
          const nm = node.argument.name;
          if (!isLocal(nm, scopeChain)) {
            globalRefs.push({ name: nm, mi, pos: node.start, execNow, ownerUkey });
            writes.push({ name: nm, mi, pos: node.start, execNow: false, ownerUkey, rhs: null });
          }
        } else if (node.argument) walk(node.argument, scopeChain, ownerUkey, false, node);
        return;
      }
      if (node.type === 'Identifier') {
        if (!isRefId(node, parent)) return;
        const nm = node.name;
        if (!isLocal(nm, scopeChain)) {
          globalRefs.push({ name: nm, mi, pos: node.start, execNow, ownerUkey });
        }
        return;
      }
      const childExec = (node.type === 'CallExpression' || node.type === 'NewExpression' || node.type === 'MemberExpression' || node.type === 'ExpressionStatement')
        ? execNow
        : (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression' ? false : execNow);
      for (const k of Object.keys(node)) {
        if (k === 'type' || k === 'start' || k === 'end') continue;
        const v = node[k];
        if (Array.isArray(v)) {
          for (const it of v) {
            if (it && typeof it.type === 'string') walk(it, scopeChain, ownerUkey, childExec, node);
          }
        } else if (v && typeof v.type === 'string') {
          walk(v, scopeChain, ownerUkey, childExec, node);
        }
      }
    }

    function walkParamInner(p, scopeChain, ownerUkey, execNow, parent) {
      if (!p) return;
      if (p.type === 'AssignmentPattern') {
        walk(p.right, scopeChain, ownerUkey, false, p);
        walkParamInner(p.left, scopeChain, ownerUkey, false, p);
      } else if (p.type === 'ObjectPattern') {
        for (const pr of p.properties) {
          if (pr.type === 'Property') {
            if (pr.computed) walk(pr.key, scopeChain, ownerUkey, false, pr);
            walkParamInner(pr.value, scopeChain, ownerUkey, false, pr);
          } else walkParamInner(pr.argument, scopeChain, ownerUkey, false, pr);
        }
      } else if (p.type === 'ArrayPattern') {
        for (const el of p.elements) if (el) walkParamInner(el, scopeChain, ownerUkey, false, p);
      } else if (p.type === 'RestElement') walkParamInner(p.argument, scopeChain, ownerUkey, false, p);
    }
    function walkPatNonBind(p, scopeChain, ownerUkey, execNow, parent) {
      walkParamInner(p, scopeChain, ownerUkey, execNow, parent);
    }
    function walkAssignPat(p, scopeChain, ownerUkey) {
      if (!p) return;
      if (p.type === 'Identifier') {
        if (!isLocal(p.name, scopeChain)) writes.push({ name: p.name, mi, pos: p.start, execNow: false, ownerUkey, rhs: null });
      } else if (p.type === 'MemberExpression') walk(p, scopeChain, ownerUkey, false, null);
      else if (p.type === 'ObjectPattern') for (const pr of p.properties) walkAssignPat(pr.type === 'RestElement' ? pr.argument : pr.value, scopeChain, ownerUkey);
      else if (p.type === 'ArrayPattern') for (const el of p.elements) if (el) walkAssignPat(el, scopeChain, ownerUkey);
      else if (p.type === 'AssignmentPattern') { walk(p.right, scopeChain, ownerUkey, false, p); walkAssignPat(p.left, scopeChain, ownerUkey); }
      else if (p.type === 'RestElement') walkAssignPat(p.argument, scopeChain, ownerUkey);
    }

    for (const st of m.ast.body) {
      const ownerEnt = entities.find(e => e.mi === mi && e.stmt === st && !e.decl) || entities.find(e => e.mi === mi && e.decl && e.stmt === st);
      if (st.type === 'FunctionDeclaration') {
        const ent = entities.find(e => e.mi === mi && e.node === st);
        walk(st, [], ent.ukey, true, m.ast);
      } else if (st.type === 'VariableDeclaration') {
        // Each declarator's init is walked with that entity's ukey; side-effectful non-pure statements still belong to a statement-level unit
        for (const d of st.declarations) {
          const ent = entities.find(e => e.mi === mi && e.decl === d);
          const uk = ent.ukey;
          walkPatNonBind(d.id, [], uk, true, d);
          if (d.init) walk(d.init, [], uk, !ent.pure, d);
        }
        // If statement is not pure, add a statement owner for side effects (like var a = f()) referencing globals
        if (!st.declarations.every(d => {
          const ent = entities.find(e => e.mi === mi && e.decl === d);
          return ent && ent.pure;
        })) {
          // non-pure statement already has ukeys from its declarators? Make statement unit too
          const fake = { ukey: 's' + mi + '_' + st.start, mi, start: st.start, end: st.end, node: st };
          nonTopOwners.push(fake);
          unitMeta.set(fake.ukey, { pure: false, owner: fake });
          // re-walk non-pure inits into fake owner so side-effect calls pull dependencies
          for (const d of st.declarations) {
            const ent = entities.find(e => e.mi === mi && e.decl === d);
            if (ent && !ent.pure && d.init) walk(d.init, [], fake.ukey, false, d);
          }
        }
      } else if (st.type === 'ClassDeclaration') {
        const ent = entities.find(e => e.mi === mi && e.node === st);
        walk(st, [], ent.ukey, true, m.ast);
      } else {
        const fake = { ukey: 's' + mi + '_' + st.start, mi, start: st.start, end: st.end, node: st };
        nonTopOwners.push(fake);
        unitMeta.set(fake.ukey, { pure: false, owner: fake });
        // If this is a top-level IIFE, its direct body statements execute immediately
        const fn = getTopIifeFn(st);
        if (fn) {
          // walk IIFE function normally with execNow=true for its body statements (walk treats FunctionExpression body execNow=false by default, so walk body manually)
          const fscope = new Set();
          for (const p of fn.params) collectPatternIds(p, []).forEach(n => fscope.add(n));
          const ns = [fscope];
          for (const p of fn.params) walkParamInner(p, ns, fake.ukey, false, fn);
          for (const inner of fn.body.body) walk(inner, ns, fake.ukey, true, fn.body);
          // Also walk any non-IIFE args if present (rare)
          for (const arg of st.expression.arguments || []) if (arg !== fn) walk(arg, [], fake.ukey, true, st.expression);
        } else {
          walk(st, [], fake.ukey, true, m.ast);
        }
      }
    }
  }

  // Also mark entities referenced via identifier names appearing inside strings if protectStrings
  // Build global timelines
  const timelines = new Map(); // name -> [{gPos, kind:'def'|'write', ent|write}]
  for (const [name, list] of globalDefs) {
    if (!timelines.has(name)) timelines.set(name, []);
    for (const e of list) timelines.get(name).push({ gPos: e.mi * 1e9 + e.stmt.start, kind: 'def', ent: e, defKind: e.kind });
  }
  for (const w of writes) {
    if (!timelines.has(w.name)) timelines.set(w.name, []);
    timelines.get(w.name).push({ gPos: w.mi * 1e9 + w.pos, kind: 'write', write: w });
  }
  for (const [, evs] of timelines) evs.sort((a, b) => a.gPos - b.gPos);

  // Mark overwritten function declarations: if two function declarations in the same script share a name,
  // and NO reference's resolveName points to the earlier one (neither immediate nor deferred), the earlier one is dead.
  // Also handle top-level assignments `fn = function(){...}` in non-pure units: if a later unconditional assignment overwrites fn,
  // earlier function declaration is only needed if something references fn before that assignment (e.g. top-level IIFE before assignment, or inside that later function's init).
  const shadowedEnts = new Set();
  for (const [name, list] of globalDefs) {
    if (list.length < 2) continue;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (e.kind !== 'function') continue;
      // Check timeline events between this def and the next def for any reference pointing at this def's unit
      const nextDefPos = list[i + 1] ? list[i + 1].mi * 1e9 + list[i + 1].stmt.start : Infinity;
      // Also check writes to this name between them
      const evs = timelines.get(name) || [];
      const laterOverride = evs.find(ev => ev.gPos > e.mi * 1e9 + e.stmt.start && ev.gPos < nextDefPos && ev.kind === 'write' && ev.write.execNow && ev.write.rhs && (ev.write.rhs.type === 'FunctionExpression' || ev.write.rhs.type === 'ArrowFunctionExpression'));
      const cutoffPos = laterOverride ? laterOverride.gPos : nextDefPos;
      // Is this entity referenced by any globalRef?
      let referenced = false;
      for (const r of globalRefs) {
        if (r.name !== name) continue;
        const rPos = r.mi * 1e9 + r.pos;
        // Reference resolves to this def only if rPos is in [thisDefStart, nextDefPos) for immediate refs;
        // deferred refs inside functions declared BEFORE this def's execution could execute after -> resolveName handles it via lastDef.
        // Safer check: ask resolveName for every ref position and see if it yields e.ukey
        const targets = resolveName(name, r.mi, r.pos);
        if (targets.includes(e.ukey)) { referenced = true; break; }
      }
      if (!referenced) shadowedEnts.add(e.ukey);
      else if (e.ukey !== undefined) {
        // Even if referenced, if cutoffPos < Infinity and no ref falls before cutoffPos for immediate and deferred resolves to later:
        // resolveName already accounts for this, so 'referenced' true means at least one ref genuinely resolves to it.
      }
    }
  }

  function targetsForEvent(e) {
    const out = [];
    if (e.kind === 'def' && e.ent) out.push(e.ent.ukey);
    else if (e.kind === 'write') {
      if (e.write.ownerUkey) out.push(e.write.ownerUkey);
    }
    return out;
  }

  function resolveName(name, refMi, refPos) {
    const evs = timelines.get(name);
    if (!evs || !evs.length) return [];
    const gPos = refMi * 1e9 + refPos;
    const out = new Set();
    let lastImm = null;
    for (const e of evs) { if (e.gPos <= gPos) lastImm = e; else break; }
    // Always add what a reference AT this site would see immediately (this covers calls inside functions if called right now, plus hoisting)
    if (lastImm) for (const t of targetsForEvent(lastImm)) out.add(t);
    else {
      const fn = evs.find(e => e.kind === 'def' && e.defKind === 'function');
      if (fn) for (const t of targetsForEvent(fn)) out.add(t);
    }
    return [...out];
  }

  function resolveDeferredName(name) {
    // For a reference inside a function body: resolve to final override + last unconditional def (in case override write is conditional)
    const evs = timelines.get(name);
    if (!evs || !evs.length) return [];
    const out = new Set();
    const lastDef = [...evs].reverse().find(e => e.kind === 'def');
    if (lastDef) for (const t of targetsForEvent(lastDef)) out.add(t);
    const lastUncondWrite = [...evs].reverse().find(e => e.kind === 'write' && e.write.execNow);
    if (lastUncondWrite) for (const t of targetsForEvent(lastUncondWrite)) out.add(t);
    const lastFnWrite = [...evs].reverse().find(e => e.kind === 'write' && e.write.rhs && (e.write.rhs.type === 'FunctionExpression' || e.write.rhs.type === 'ArrowFunctionExpression'));
    if (lastFnWrite) for (const t of targetsForEvent(lastFnWrite)) out.add(t);
    return [...out];
  }

  const adj = new Map();
  function addEdge(from, to) {
    if (!from || !to || from === to) return;
    if (!adj.has(from)) adj.set(from, new Set());
    adj.get(from).add(to);
  }

  for (const r of globalRefs) {
    if (!r.ownerUkey) continue;
    if (r.execNow) {
      for (const t of resolveName(r.name, r.mi, r.pos)) addEdge(r.ownerUkey, t);
    } else {
      for (const t of resolveDeferredName(r.name)) addEdge(r.ownerUkey, t);
      // Also if this ref is inside a function that is declared before an override and called during init before override,
      // we already pull immediate refs at call sites; adding immediate targets here would revive old defs inside wrapper closures.
      // Exception: wrappers like `const _orig = renderGame; renderGame = function(){ _orig() }` are in IIFE const (deferred=false) -> handled by resolveName.
    }
  }
  // For shadowed/overridden functions: also drop pure variable declarators in the same statement if statement has mixed shadowed?
  // We will handle statement-level removal in edits.
  // Writes to a name with Identifier RHS create aliases: alias -> RHS refs already handled by walking rhs (globalRefs added with ownerUkey of write). Good!
  // Also protect string-referenced names conservatively: only exact identifier-like strings
  const exactStringNames = new Set();
  for (const s of stringNames) if (/^[A-Za-z_$][\w$]{2,}$/.test(s)) exactStringNames.add(s);

  const seeds = new Set();
  for (const [uk, meta] of unitMeta) {
    if (!meta.pure) seeds.add(uk);
    else if (meta.ent && shadowedEnts.has(uk)) {
      // do not seed
    } else if (meta.ent) {
      const names = meta.ent.names || [meta.ent.name];
      if (names.some(n => exactStringNames.has(n))) seeds.add(uk);
    }
  }
  const live = new Set(seeds), q = [...seeds];
  while (q.length) {
    const c = q.pop();
    const nx = adj.get(c);
    if (nx) for (const t of nx) if (!live.has(t)) { live.add(t); q.push(t); }
  }

  const results = mods.map((m, mi) => {
    const edits = [];
    const deadIdsByStmt = new Map();
    for (const e of entities) {
      if (e.mi !== mi || live.has(e.ukey) || !e.pure) continue;
      if (!deadIdsByStmt.has(e.stmt)) deadIdsByStmt.set(e.stmt, []);
      deadIdsByStmt.get(e.stmt).push(e);
    }
    for (const e of entities) {
      if (e.mi !== mi || live.has(e.ukey) || !e.pure || e.decl) continue;
      let end = e.stmt.end;
      while (end < m.code.length && (m.code[end] === ' ' || m.code[end] === '\t')) end++;
      if (m.code[end] === ';') end++;
      while (end < m.code.length && (m.code[end] === ' ' || m.code[end] === '\t')) end++;
      if (m.code[end] === '\r') end++;
      if (m.code[end] === '\n') end++;
      let start = e.stmt.start;
      while (start > 0 && (m.code[start - 1] === ' ' || m.code[start - 1] === '\t')) start--;
      edits.push({ start, end, label: e.name });
    }
    for (const [stmt, deadList] of deadIdsByStmt) {
      if (!stmt.declarations || stmt.declarations.length !== 1) continue;
      if (deadList.length !== 1 || deadList[0].decl !== stmt.declarations[0]) continue;
      let end = stmt.end;
      while (end < m.code.length && (m.code[end] === ' ' || m.code[end] === '\t')) end++;
      if (m.code[end] === ';') end++;
      while (end < m.code.length && (m.code[end] === ' ' || m.code[end] === '\t')) end++;
      if (m.code[end] === '\r') end++;
      if (m.code[end] === '\n') end++;
      let start = stmt.start;
      while (start > 0 && (m.code[start - 1] === ' ' || m.code[start - 1] === '\t')) start--;
      edits.push({ start, end, label: deadList[0].name });
    }
    edits.sort((a, b) => b.start - a.start);
    let out = m.code;
    for (const ed of edits) out = out.slice(0, ed.start) + out.slice(ed.end);
    return { file: m.f, code: out, removed: edits.map(e => e.label).reverse(), beforeBytes: Buffer.byteLength(m.code), afterBytes: Buffer.byteLength(out) };
  });
  return { results, removedUnits: entities.filter(e => !live.has(e.ukey)).length, totalEntities: entities.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const list = [
    'src/base/core_v1.js', 'src/base/v3_data.js', 'src/base/v3_core.js', 'src/base/v3_map.js', 'src/base/v3_social.js',
    'src/base/v3_craft.js', 'src/base/v3_ui_boot.js',
    'src/v321_polish.js', 'src/v33_eternal.js', 'src/v33_saga.js', 'src/v34_destiny.js', 'src/v34_systems.js',
    'src/v5_talents.js', 'src/v5_story.js', 'src/v34_ui.js', 'src/v5_world_ui.js', 'src/v5_kernel.js',
    'src/v5_chronicle.js', 'src/v5_guidance.js', 'src/v5_npc2.js', 'src/v5_rebirth.js', 'src/v5_save_manager.js'
  ];
  const res = eliminate(list.map(f => path.resolve(f)));
  let totalMin = 0;
  for (const r of res.results) {
    const min = minifyCode(r.code, r.file);
    totalMin += Buffer.byteLength(min);
    console.log(path.basename(r.file).padEnd(24), 'removed', String(r.removed.length).padStart(3), 'minBytes', String(Buffer.byteLength(min)).padStart(7), r.removed.length ? 'sample: ' + r.removed.slice(0, 12).join(',') : '');
  }
  console.log('TOTAL minified JS after DCE:', totalMin, 'removed entities:', res.removedUnits, '/', res.totalEntities);
}
