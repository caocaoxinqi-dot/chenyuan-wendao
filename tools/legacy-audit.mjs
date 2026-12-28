import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const natives = process.binding('natives');
function loadNative(id) {
  const mod = { exports: {} };
  new Function('exports', 'module', 'require', natives[id])(mod.exports, mod, require);
  return mod.exports;
}
export const acorn = loadNative('internal/deps/acorn/acorn/dist/acorn');
export const walk = loadNative('internal/deps/acorn/acorn-walk/dist/walk');

export function parseScript(src) {
  return acorn.parse(src, { ecmaVersion: 'latest', allowReturnOutsideFunction: true, locations: true });
}

export function identPatternNames(node, out = new Set()) {
  if (!node) return out;
  if (node.type === 'Identifier') out.add(node.name);
  else if (node.type === 'RestElement') identPatternNames(node.argument, out);
  else if (node.type === 'AssignmentPattern') { identPatternNames(node.left, out); }
  else if (node.type === 'ArrayPattern') node.elements.forEach(el => identPatternNames(el, out));
  else if (node.type === 'ObjectPattern') node.properties.forEach(p => identPatternNames(p.value || p.argument, out));
  return out;
}

// Collect non-declaration identifiers referenced in a node (approximate free names).
export function referencedNames(node) {
  const refs = new Set();
  if (!node) return refs;
  walk.full(node, (n, st, type) => {
    if (n.type === 'Identifier') refs.add(n.name);
  });
  return refs;
}

export function htmlBlocks(html) {
  const out = [];
  const re = /<(script|style)([^>]*)>([\s\S]*?)<\/\1>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[2];
    out.push({
      tag: m[1], attrs,
      mod: (attrs.match(/data-v3-module="([^"]+)"/) || [])[1] || '',
      fullStart: m.index,
      bodyStart: m.index + m[1].length + attrs.length + 2,
      bodyEnd: m.index + m[0].lastIndexOf('</' + m[1] + '>'),
      fullEnd: m.index + m[0].length,
      body: m[3]
    });
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const blocks = htmlBlocks(html).filter(b => b.tag === 'script' && !b.attrs.includes('src='));
  const parsed = blocks.map(b => {
    try { return { b, ast: parseScript(b.body) }; } catch (e) { return { b, error: e.message }; }
  });
  const err = parsed.filter(p => p.error);
  if (err.length) console.log('PARSE ERRORS', err.map(e => e.b.mod + ':' + e.error));
  const ok = parsed.filter(p => p.ast);
  // Gather external bare identifier references per block
  const allExternalIds = new Set();
  const allPropNames = new Set();
  for (const { ast } of ok) {
    walk.full(ast, n => {
      if (n.type === 'Identifier') allExternalIds.add(n.name);
      if (n.type === 'MemberExpression' && !n.computed && n.property.type === 'Identifier') allPropNames.add(n.property.name);
      if (n.type === 'Property' && !n.computed && n.key.type === 'Identifier') allPropNames.add(n.key.name);
    });
  }

  // Analyze top-level (or single-IIFE-body) declarations per block
  let potentialBytes = 0;
  for (const { b, ast } of ok) {
    const isIife = ast.body.length === 1 && ast.body[0].type === 'ExpressionStatement' &&
      (ast.body[0].expression.type === 'CallExpression' || (ast.body[0].expression.type === 'UnaryExpression' && ast.body[0].expression.argument.type === 'CallExpression'));
    let containerBody = ast.body;
    if (isIife) {
      const expr = ast.body[0].expression.type === 'CallExpression' ? ast.body[0].expression : ast.body[0].expression.argument;
      const fn = expr.callee;
      if (fn && fn.body) containerBody = fn.body.body;
    }
    const decls = new Map();
    const sideEffectStmts = [];
    for (const st of containerBody) {
      if (st.type === 'FunctionDeclaration' && st.id) {
        if (!decls.has(st.id.name)) decls.set(st.id.name, []);
        decls.get(st.id.name).push({ node: st, name: st.id.name, kind: 'fn' });
      } else if (st.type === 'VariableDeclaration') {
        for (const d of st.declarations) {
          const names = [...identPatternNames(d.id)];
          for (const nm of names) {
            if (!decls.has(nm)) decls.set(nm, []);
            decls.get(nm).push({ node: st, declNode: d, name: nm, kind: 'var' });
          }
        }
      } else if (st.type === 'ExpressionStatement') {
        const e = st.expression;
        if (e.type === 'AssignmentExpression' && e.operator === '=' && e.left.type === 'Identifier') {
          const nm = e.left.name;
          if (!decls.has(nm)) decls.set(nm, []);
          decls.get(nm).push({ node: st, name: nm, kind: 'assign' });
        } else {
          sideEffectStmts.push(st);
        }
      } else {
        sideEffectStmts.push(st);
      }
    }
    // Cross-block external roots (excluding this block's own identifiers)
    const externalToThis = new Set();
    for (const { b: b2, ast } of ok) {
      if (b2 === b) continue;
      walk.full(ast, n => {
        if (n.type === 'Identifier') externalToThis.add(n.name);
        if (n.type === 'MemberExpression' && !n.computed && n.property.type === 'Identifier') externalToThis.add(n.property.name);
      });
    }
    // Roots = side effect statements + declarations referenced externally + all assignments at top-level (conservative)
    const roots = new Set();
    for (const nm of decls.keys()) if (externalToThis.has(nm)) roots.add(nm);
    const sideRefs = new Set();
    for (const st of sideEffectStmts) for (const r of referencedNames(st)) sideRefs.add(r);
    // Also top-level assignments that are calls / IIFEs / object literal listeners
    for (const [nm, list] of decls) {
      for (const item of list) {
        if (item.kind === 'assign' && sideRefs.has(nm)) roots.add(nm);
      }
    }
    // Reachability fixpoint over all declarations
    const alive = new Set(roots);
    for (const r of sideRefs) alive.add(r);
    let changed = true;
    while (changed) {
      changed = false;
      for (const [nm, list] of decls) {
        if (!alive.has(nm)) continue;
        for (const item of list) {
          for (const r of referencedNames(item.node)) {
            if (!alive.has(r)) { alive.add(r); changed = true; }
          }
        }
      }
    }
    // Sequential overwrite: earlier fn/assign dead if later same-name fn/assign exists and intermediate code doesn't reference it
    const deadNodes = new Set();
    for (const [nm, list] of decls) {
      if (!alive.has(nm)) {
        // Check if any side effect statement references it
        if (sideRefs.has(nm)) continue;
      }
      if (list.length > 1 && (list[0].kind === 'fn' || list.every(x => x.kind === 'assign'))) {
        for (let i = 0; i < list.length - 1; i++) {
          const cur = list[i], next = list[i + 1];
          if (cur.node === next.node) continue;
          const between = containerBody.slice(containerBody.indexOf(cur.node) + 1, containerBody.indexOf(next.node));
          let usedBetween = false;
          for (const bnode of between) if (referencedNames(bnode).has(nm)) usedBetween = true;
          if (!usedBetween && next.kind === 'assign' && cur.kind === 'fn' || (!usedBetween && cur.kind === 'assign' && next.kind === 'assign')) {
            deadNodes.add(cur.node);
          }
        }
      }
    }
    let deadBytes = 0;
    const deadList = [];
    for (const [nm, list] of decls) {
      const item = list[0];
      if (!alive.has(nm) && !sideRefs.has(nm)) {
        // avoid double count multi-var declarations
        if (!deadNodes.has(item.node)) { deadNodes.add(item.node); deadList.push(nm); }
      } else if (deadNodes.has(item.node)) {
        deadList.push(nm + '(overwritten)');
      }
    }
    for (const n of deadNodes) deadBytes += n.end - n.start;
    potentialBytes += deadBytes;
    if (deadBytes > 3000) {
      console.log(b.mod || b.attrs.trim() || 'inline-core', 'blockKB', Math.round(Buffer.byteLength(b.body) / 1024), 'deadKB', Math.round(Buffer.byteLength(b.body.slice(0).length ? deadList.length ? (deadBytes) : 0 : 0) / 1024), 'chars', deadBytes, 'deadCount', deadList.length, deadList.slice(0, 18).join(','));
    }
  }
  console.log('TOTAL POTENTIAL DEAD CHARS', potentialBytes, 'KB', Math.round(potentialBytes / 1024));
}
