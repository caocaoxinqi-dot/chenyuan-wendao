import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const natives = process.binding('natives');
function loadNative(id) {
  const m = { exports: {} };
  new Function('exports', 'module', 'require', natives[id])(m.exports, m, require);
  return m.exports;
}
export const acorn = loadNative('internal/deps/acorn/acorn/dist/acorn');

export function parse(code) {
  return acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
}

export function collectPattern(pat, out = new Set()) {
  if (!pat) return out;
  if (pat.type === 'Identifier') out.add(pat.name);
  else if (pat.type === 'ObjectPattern') for (const p of pat.properties) collectPattern(p.type === 'RestElement' ? p.argument : p.value, out);
  else if (pat.type === 'ArrayPattern') for (const el of pat.elements) if (el) collectPattern(el, out);
  else if (pat.type === 'AssignmentPattern') collectPattern(pat.left, out);
  else if (pat.type === 'RestElement') collectPattern(pat.argument, out);
  return out;
}

// Collect identifiers referenced in expression/statement position (excluding non-computed keys, member props, declaration ids, labels).
export function refsIn(node, out = new Set()) {
  if (!node || typeof node.type !== 'string') return out;
  const visit = (n, parent, key) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Identifier') {
      if (!parent) { out.add(n.name); return; }
      if ((parent.type === 'MemberExpression' || parent.type === 'OptionalMemberExpression') && parent.property === n && !parent.computed) return;
      if ((parent.type === 'Property' || parent.type === 'PropertyDefinition' || parent.type === 'MethodDefinition') && parent.key === n && !parent.computed) return;
      if (parent.type === 'VariableDeclarator' && parent.id === n) return;
      if ((parent.type === 'FunctionDeclaration' || parent.type === 'FunctionExpression' || parent.type === 'ArrowFunctionExpression' || parent.type === 'ClassDeclaration' || parent.type === 'ClassExpression') && parent.id === n) return;
      if (parent.type === 'LabeledStatement' || parent.type === 'BreakStatement' || parent.type === 'ContinueStatement') return;
      if (parent.type === 'MetaProperty') return;
      out.add(n.name);
      return;
    }
    if (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression') {
      for (const p of n.params) visitPatternDefaults(p, visit);
      visit(n.body, n, 'body');
      return;
    }
    if (n.type === 'VariableDeclaration') {
      for (const d of n.declarations) {
        visitPatternDefaults(d.id, visit);
        if (d.init) visit(d.init, d, 'init');
      }
      return;
    }
    if (n.type === 'MemberExpression' || n.type === 'OptionalMemberExpression') {
      visit(n.object, n, 'object');
      if (n.computed) visit(n.property, n, 'property');
      return;
    }
    for (const k of Object.keys(n)) {
      if (k === 'start' || k === 'end' || k === 'loc' || k === 'range') continue;
      const v = n[k];
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') visit(c, n, k); }
      else if (v && typeof v === 'object' && typeof v.type === 'string') { visit(v, n, k); }
    }
  };
  const visitPatternDefaults = (pat, v) => {
    if (!pat) return;
    if (pat.type === 'AssignmentPattern') { v(pat.right, pat, 'right'); visitPatternDefaults(pat.left, v); }
    else if (pat.type === 'ObjectPattern') for (const p of pat.properties) { if (p.computed) v(p.key, p, 'key'); visitPatternDefaults(p.type === 'RestElement' ? p.argument : p.value, v); }
    else if (pat.type === 'ArrayPattern') for (const el of pat.elements) visitPatternDefaults(el, v);
    else if (pat.type === 'RestElement') visitPatternDefaults(pat.argument, v);
  };
  visit(node, null, null);
  return out;
}

export function analyzeFreeBindings(code) {
  const ast = parse(code);
  const assigned = new Set();
  const read = new Set();
  const scopes = [new Set()];
  const fnScopes = [scopes[0]];

  function hoistVar(n, into) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression') return;
    if (n.type === 'VariableDeclaration' && n.kind === 'var') for (const d of n.declarations) collectPattern(d.id, into);
    for (const k of Object.keys(n)) {
      if (k === 'start' || k === 'end') continue;
      const v = n[k];
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') hoistVar(c, into); }
      else if (v && typeof v === 'object' && typeof v.type === 'string') { hoistVar(v, into); }
    }
  }
  function hoistStmtList(stmts, targetFnScope, blockScopeSet) {
    for (const st of stmts) {
      if (st.type === 'FunctionDeclaration' && st.id) blockScopeSet.add(st.id.name);
      else if (st.type === 'ClassDeclaration' && st.id) blockScopeSet.add(st.id.name);
      else if (st.type === 'VariableDeclaration') {
        if (st.kind === 'var') for (const d of st.declarations) collectPattern(d.id, targetFnScope);
        else for (const d of st.declarations) collectPattern(d.id, blockScopeSet);
      }
    }
    for (const st of stmts) hoistVar(st, targetFnScope);
  }
  function isLocal(name) {
    for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(name)) return true;
    return false;
  }
  function withScope(set, fn) { scopes.push(set); try { fn(); } finally { scopes.pop(); } }
  function withFnScope(set, fn) { fnScopes.push(set); scopes.push(set); try { fn(); } finally { scopes.pop(); fnScopes.pop(); } }

  function walk(n, parent) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Program') {
      hoistStmtList(n.body, scopes[0], scopes[0]);
      for (const st of n.body) walk(st, n);
      return;
    }
    if (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression') {
      const fnScope = new Set();
      if (n.id && n.type !== 'FunctionDeclaration') fnScope.add(n.id.name);
      for (const p of n.params) collectPattern(p, fnScope);
      hoistVar(n.body, fnScope);
      if (n.body.type === 'BlockStatement') for (const st of n.body.body) if (st.type === 'FunctionDeclaration' && st.id) fnScope.add(st.id.name);
      withFnScope(fnScope, () => {
        for (const p of n.params) walkDefaults(p);
        if (n.body.type === 'BlockStatement') {
          const bScope = new Set();
          for (const st of n.body.body) {
            if (st.type === 'ClassDeclaration' && st.id) bScope.add(st.id.name);
            else if (st.type === 'VariableDeclaration' && st.kind !== 'var') for (const d of st.declarations) collectPattern(d.id, bScope);
          }
          withScope(bScope, () => { for (const st of n.body.body) walk(st, n.body); });
        } else walk(n.body, n);
      });
      return;
    }
    if (n.type === 'BlockStatement' || n.type === 'StaticBlock') {
      const bScope = new Set();
      hoistStmtList(n.body, fnScopes[fnScopes.length - 1], bScope);
      withScope(bScope, () => { for (const st of n.body) walk(st, n); });
      return;
    }
    if (n.type === 'ForStatement' || n.type === 'ForInStatement' || n.type === 'ForOfStatement') {
      const lScope = new Set();
      if (n.init && n.init.type === 'VariableDeclaration' && n.init.kind !== 'var') for (const d of n.init.declarations) collectPattern(d.id, lScope);
      if (n.left && n.left.type === 'VariableDeclaration' && n.left.kind !== 'var') for (const d of n.left.declarations) collectPattern(d.id, lScope);
      hoistVar(n.body, fnScopes[fnScopes.length - 1]);
      withScope(lScope, () => {
        for (const k of ['init', 'left', 'right', 'test', 'update', 'body']) if (n[k]) walk(n[k], n);
      });
      return;
    }
    if (n.type === 'CatchClause') {
      const cScope = new Set(); collectPattern(n.param, cScope);
      withScope(cScope, () => walk(n.body, n));
      return;
    }
    if (n.type === 'SwitchStatement') {
      const sScope = new Set();
      for (const c of n.cases) {
        const temp = new Set();
        hoistStmtList(c.consequent, fnScopes[fnScopes.length - 1], temp);
        for (const nm of temp) sScope.add(nm);
      }
      withScope(sScope, () => {
        walk(n.discriminant, n);
        for (const c of n.cases) { walk(c.test, c); for (const st of c.consequent) walk(st, c); }
      });
      return;
    }
    if (n.type === 'VariableDeclaration') {
      for (const d of n.declarations) { walkDefaults(d.id); if (d.init) walk(d.init, d); }
      return;
    }
    if (n.type === 'Identifier') {
      if (isLocal(n.name)) return;
      if (parent && parent.type === 'AssignmentExpression' && parent.left === n) { assigned.add(n.name); read.add(n.name); return; }
      if (parent && (parent.type === 'MemberExpression' || parent.type === 'OptionalMemberExpression') && parent.property === n && !parent.computed) return;
      if (parent && (parent.type === 'Property' || parent.type === 'PropertyDefinition' || parent.type === 'MethodDefinition') && parent.key === n && !parent.computed) return;
      if (parent && (parent.type === 'LabeledStatement' || parent.type === 'BreakStatement' || parent.type === 'ContinueStatement')) return;
      if (parent && parent.type === 'MetaProperty') return;
      read.add(n.name);
      return;
    }
    if (n.type === 'MemberExpression' || n.type === 'OptionalMemberExpression') {
      walk(n.object, n); if (n.computed) walk(n.property, n); return;
    }
    if (n.type === 'Property' || n.type === 'PropertyDefinition' || n.type === 'MethodDefinition') {
      if (n.computed) walk(n.key, n); if (n.value) walk(n.value, n); return;
    }
    for (const k of Object.keys(n)) {
      if (k === 'start' || k === 'end' || k === 'loc') continue;
      const v = n[k];
      if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') walk(c, n); }
      else if (v && typeof v === 'object' && typeof v.type === 'string') { walk(v, n); }
    }
  }
  function walkDefaults(pat) {
    if (!pat) return;
    if (pat.type === 'AssignmentPattern') { walk(pat.right, pat); walkDefaults(pat.left); }
    else if (pat.type === 'ObjectPattern') for (const p of pat.properties) { if (p.computed) walk(p.key, p); walkDefaults(p.type === 'RestElement' ? p.argument : p.value); }
    else if (pat.type === 'ArrayPattern') for (const el of pat.elements) walkDefaults(el);
    else if (pat.type === 'RestElement') walkDefaults(pat.argument);
  }
  walk(ast, null);
  return { assigned: [...assigned], read: [...read] };
}
