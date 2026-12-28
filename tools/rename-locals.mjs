import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const natives = process.binding('natives');
function loadNative(id){ const m={exports:{}}; new Function('exports','module','require',natives[id])(m.exports,m,require); return m.exports; }
export const acorn = loadNative('internal/deps/acorn/acorn/dist/acorn');
export const walk = loadNative('internal/deps/acorn/acorn-walk/dist/walk');

const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ$_';
const KEYWORDS = new Set('break case catch class const continue debugger default delete do else export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let await enum implements interface package private protected public static arguments eval'.split(' '));

function shortName(n){
  let s = '';
  n = n + 1;
  while(n > 0){ n--; s = CHARS[n % CHARS.length] + s; n = Math.floor(n / CHARS.length); }
  return s;
}

export function renameLocals(code){
  if(/(\beval|\bwith)\s*\(/.test(code)) return code;
  const ast = acorn.parse(code, { ecmaVersion: 'latest', allowReturnOutsideFunction: true });

  function makeScope(kind, parent, node){
    const s = { kind, parent, node, decls: new Map(), children: [] };
    if(parent) parent.children.push(s);
    return s;
  }
  const rootScope = makeScope('program', null, ast);
  const allScopes = [rootScope];
  const fnScopeForNode = new Map(); // fnNode -> its single fnScope
  const scopeForBlockNode = new Map(); // block/for/catch/switch/classbody node -> its scope
  const parentOf = new Map();
  (function linkAll(n, p){
    if(!n || typeof n.type !== 'string') return;
    if(p) parentOf.set(n, p);
    for(const k of Object.keys(n)){
      if(k === 'type' || k === 'start' || k === 'end') continue;
      const v = n[k];
      if(Array.isArray(v)) v.forEach(c => linkAll(c, n));
      else if(v && typeof v.type === 'string') linkAll(v, n);
    }
  })(ast, null);

  function linkParent(c, p){ if(c && typeof c.type === 'string') parentOf.set(c, p); }

  function newSub(sc, kind, node){
    const s = makeScope(kind, sc, node);
    allScopes.push(s);
    return s;
  }

  function collectPattern(pat, cb){
    if(!pat) return;
    switch(pat.type){
      case 'Identifier': cb(pat); break;
      case 'RestElement': collectPattern(pat.argument, cb); break;
      case 'AssignmentPattern': collectPattern(pat.left, cb); break;
      case 'ArrayPattern': for(const el of pat.elements) if(el) collectPattern(el, cb); break;
      case 'ObjectPattern':
        for(const p of pat.properties){
          if(p.type === 'RestElement') collectPattern(p.argument, cb);
          else collectPattern(p.value, cb);
        }
        break;
    }
  }

  const declaredNodeIds = new Set();
  const idKey = n => n.start + ':' + n.end;
  function declare(sc, name, idNode, noRename){
    const dk = idKey(idNode);
    if(declaredNodeIds.has(dk)) return bindingOfDecl.get(dk);
    declaredNodeIds.add(dk);
    if(sc.kind === 'program') noRename = true;
    let b = sc.decls.get(name);
    if(!b){
      b = { name, scope: sc, noRename: !!noRename, refs: [], newName: name };
      sc.decls.set(name, b);
    } else if(noRename){
      b.noRename = true;
    }
    bindingOfDecl.set(dk, b);
    b.refs.push({ node: idNode, scope: sc, decl: true });
    return b;
  }

  // Pre-pass: build exact scope tree & record bindings & declaration Identifier node set
  const declNodeSet = new Set();
  const bindingOfDecl = new Map();
  function declareMark(sc, idNode, noRename){ declNodeSet.add(idNode); declare(sc, idNode.name, idNode, noRename); }

  function walkPatternSub(pat, sc){
    if(!pat) return;
    switch(pat.type){
      case 'Identifier': return;
      case 'RestElement': walkPatternSub(pat.argument, sc); return;
      case 'AssignmentPattern': walkChildren(pat.right, sc); walkPatternSub(pat.left, sc); return;
      case 'ArrayPattern': for(const el of pat.elements) walkPatternSub(el, sc); return;
      case 'ObjectPattern':
        for(const p of pat.properties){
          if(p.type === 'RestElement') walkPatternSub(p.argument, sc);
          else { if(p.computed) walkChildren(p.key, sc); walkPatternSub(p.value, sc); }
        }
        return;
    }
  }

  function hoistVarInSubtree(node, fnSc){
    if(!node || typeof node.type !== 'string') return;
    if(node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') return;
    if(node.type === 'VariableDeclaration' && node.kind === 'var'){
      for(const d of node.declarations){
        collectPattern(d.id, id => {
          declNodeSet.add(id);
          declare(fnSc, id.name, id, false);
        });
      }
    }
    for(const k of Object.keys(node)){
      if(k === 'type' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if(Array.isArray(v)) v.forEach(c => hoistVarInSubtree(c, fnSc));
      else if(v && typeof v.type === 'string') hoistVarInSubtree(v, fnSc);
    }
  }

  const isStrictCode = ast.body.some(st => st.type === 'ExpressionStatement' && st.expression && st.expression.type === 'Literal' && st.expression.value === 'use strict');
  function declareLexicalInBlock(st, bSc){
    if(st.type === 'VariableDeclaration' && st.kind !== 'var'){
      for(const d of st.declarations) collectPattern(d.id, id => { declNodeSet.add(id); declare(bSc, id.name, id, false); });
    } else if(st.type === 'ClassDeclaration' && st.id){
      declNodeSet.add(st.id);
      declare(bSc, st.id.name, st.id, true);
    } else if(st.type === 'FunctionDeclaration' && st.id){
      declNodeSet.add(st.id);
      declare(bSc, st.id.name, st.id, bSc.kind === 'block');
    }
  }

  function walkChildren(node, sc){
    if(!node || typeof node.type !== 'string') return;

    if(node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression'){
      if(node.type === 'FunctionDeclaration' && node.id){
        const blockLevel = sc.kind === 'block';
        declNodeSet.add(node.id);
        declare(sc, node.id.name, node.id, blockLevel);
      } else if(node.id){
        const fnScEarly = newSub(sc, 'function', node);
        fnScopeForNode.set(node, fnScEarly);
        declNodeSet.add(node.id);
        declare(fnScEarly, node.id.name, node.id, true);
        for(const p of node.params) collectPattern(p, id => { declNodeSet.add(id); declare(fnScEarly, id.name, id, false); });
        for(const p of node.params) walkPatternSub(p, fnScEarly);
        walkFunctionBody(node, fnScEarly);
        return;
      }
      const fnSc = newSub(sc, 'function', node);
      fnScopeForNode.set(node, fnSc);
      for(const p of node.params) collectPattern(p, id => { declNodeSet.add(id); declare(fnSc, id.name, id, false); });
      for(const p of node.params) walkPatternSub(p, fnSc);
      walkFunctionBody(node, fnSc);
      return;
    }

    if(node.type === 'BlockStatement'){
      const bSc = newSub(sc, 'block', node);
      scopeForBlockNode.set(node, bSc);
      const fnSc = nearestVarScope(bSc);
      hoistVarInSubtree(node, fnSc);
      for(const st of node.body) declareLexicalInBlock(st, bSc);
      for(const st of node.body) walkChildren(st, bSc);
      return;
    }

    if(node.type === 'ForStatement' || node.type === 'ForInStatement' || node.type === 'ForOfStatement'){
      const fSc = newSub(sc, 'block', node);
      scopeForBlockNode.set(node, fSc);
      hoistVarInSubtree(node, nearestVarScope(fSc));
      const head = node.type === 'ForStatement' ? node.init : node.left;
      if(head && head.type === 'VariableDeclaration' && head.kind !== 'var'){
        for(const d of head.declarations) collectPattern(d.id, id => { declNodeSet.add(id); declare(fSc, id.name, id, false); });
      }
      if(node.type === 'ForStatement' && node.init){
        if(node.init.type === 'VariableDeclaration'){
          for(const d of node.init.declarations){ walkPatternSub(d.id, fSc); if(d.init) walkChildren(d.init, fSc); }
        } else walkChildren(node.init, fSc);
      }
      if(node.type !== 'ForStatement' && node.left){
        if(node.left.type === 'VariableDeclaration') for(const d of node.left.declarations) walkPatternSub(d.id, fSc);
        else walkChildren(node.left, fSc);
      }
      if(node.right) walkChildren(node.right, fSc);
      if(node.test) walkChildren(node.test, fSc);
      if(node.update) walkChildren(node.update, fSc);
      if(node.body) walkChildren(node.body, fSc);
      return;
    }

    if(node.type === 'CatchClause'){
      const cSc = newSub(sc, 'catch', node);
      scopeForBlockNode.set(node, cSc);
      hoistVarInSubtree(node.body, nearestVarScope(cSc));
      if(node.param){
        collectPattern(node.param, id => { declNodeSet.add(id); declare(cSc, id.name, id, true); });
        walkPatternSub(node.param, cSc);
      }
      if(node.body && node.body.type === 'BlockStatement'){
        const bSc = newSub(cSc, 'block', node.body);
        scopeForBlockNode.set(node.body, bSc);
        for(const st of node.body.body) declareLexicalInBlock(st, bSc);
        for(const st of node.body.body) walkChildren(st, bSc);
      }
      return;
    }

    if(node.type === 'SwitchStatement'){
      const sSc = newSub(sc, 'block', node);
      scopeForBlockNode.set(node, sSc);
      hoistVarInSubtree(node, nearestVarScope(sSc));
      walkChildren(node.discriminant, sc);
      for(const c of node.cases) for(const st of c.consequent) declareLexicalInBlock(st, sSc);
      for(const c of node.cases){
        if(c.test) walkChildren(c.test, sSc);
        for(const st of c.consequent) walkChildren(st, sSc);
      }
      return;
    }

    if(node.type === 'ClassDeclaration' || node.type === 'ClassExpression'){
      if(node.id) { declNodeSet.add(node.id); declare(sc, node.id.name, node.id, true); }
      if(node.superClass) walkChildren(node.superClass, sc);
      walkChildren(node.body, sc);
      return;
    }

    if(node.type === 'ClassBody'){
      // Walk methods (methods are FunctionExpressions via walk.base) and property definitions
      const baseFn = walk.base[node.type];
      baseFn(node, { sc }, (child) => visitChild(child, { sc }));
      return;
    }

    if(node.type === 'VariableDeclaration'){
      for(const d of node.declarations){
        if(node.kind === 'var'){
          collectPattern(d.id, id => { declNodeSet.add(id); declare(nearestVarScope(sc), id.name, id, false); });
        } else {
          collectPattern(d.id, id => { declNodeSet.add(id); declare(sc, id.name, id, false); });
        }
        walkPatternSub(d.id, sc);
        if(d.init) walkChildren(d.init, sc);
      }
      return;
    }

    if(node.type === 'ImportDeclaration'){
      for(const s of node.specifiers) { declNodeSet.add(s.local); declare(sc, s.local.name, s.local, true); }
      return;
    }

    const baseFn = walk.base[node.type];
    if(!baseFn) throw new Error('No base visitor for ' + node.type);
    baseFn(node, { sc }, (child) => visitChild(child, { sc }));
  }

  function walkFunctionBody(node, fnSc){
    if(node.body.type === 'BlockStatement'){
      hoistVarInSubtree(node.body, fnSc);
      for(const st of node.body.body) declareLexicalInBlock(st, fnSc);
      for(const st of node.body.body) walkChildren(st, fnSc);
    } else {
      walkChildren(node.body, fnSc);
    }
  }

  function visitChild(n, st){
    if(!n || !st) return;
    if(n.type === 'Property'){
      if(n.computed) walkChildren(n.key, st.sc);
      if(n.value) walkChildren(n.value, st.sc);
      return;
    }
    if(n.type === 'MethodDefinition' || n.type === 'PropertyDefinition'){
      if(n.computed) walkChildren(n.key, st.sc);
      if(n.value) walkChildren(n.value, st.sc);
      return;
    }
    walkChildren(n, st.sc);
  }

  hoistVarInSubtree(ast, rootScope);
  for(const st of ast.body) declareLexicalInBlock(st, rootScope);
  for(const st of ast.body) walkChildren(st, rootScope);

  function nearestVarScope(sc){
    let s = sc;
    while(s && s.kind !== 'function' && s.kind !== 'program') s = s.parent;
    return s || rootScope;
  }

  // Reference pass
  function isRefIdent(node){
    if(declNodeSet.has(node) || declaredNodeIds.has(node.start + ':' + node.end)) return false;
    const parent = parentOf.get(node);
    if(!parent) return true;
    switch(parent.type){
      case 'MemberExpression':
      case 'OptionalMemberExpression':
        return !(parent.property === node && !parent.computed);
      case 'Property':
        if(parent.shorthand && !parent.computed && parent.key && parent.key.start === node.start && parent.key.end === node.end) return true;
        return !(parent.key === node && !parent.computed);
      case 'PropertyDefinition':
      case 'MethodDefinition':
        return !(parent.key === node && !parent.computed);
      case 'LabeledStatement':
      case 'BreakStatement':
      case 'ContinueStatement': return false;
      case 'MetaProperty': return false;
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        return parent.id !== node;
      case 'ClassDeclaration':
      case 'ClassExpression':
        return parent.id !== node;
      case 'PropertyDefinition': return true;
      default: return true;
    }
  }

  function lookup(sc, name){
    let s = sc;
    while(s){ const b = s.decls.get(name); if(b) return b; s = s.parent; }
    return null;
  }

  const allRefs = []; // {node, scope}
  const labelNodes = []; // {name, scope}
  function refWalk(node, sc){
    if(!node || typeof node.type !== 'string') return;

    // Route into exact scopes matching buildScope
    if(node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression'){
      const fnSc = fnScopeForNode.get(node);
      for(const p of node.params) refWalkPattern(p, fnSc);
      if(node.body.type === 'BlockStatement'){
        for(const st of node.body.body) refWalk(st, fnSc);
      } else refWalk(node.body, fnSc);
      return;
    }
    if(node.type === 'BlockStatement'){
      const bSc = scopeForBlockNode.get(node) || sc;
      for(const st of node.body) refWalk(st, bSc);
      return;
    }
    if(node.type === 'ForStatement' || node.type === 'ForInStatement' || node.type === 'ForOfStatement'){
      const fSc = scopeForBlockNode.get(node) || sc;
      const head = node.type === 'ForStatement' ? node.init : node.left;
      if(head && head.type === 'VariableDeclaration'){
        for(const d of head.declarations){ refWalkPattern(d.id, fSc); if(d.init) refWalk(d.init, fSc); }
      } else if(head) refWalk(head, fSc);
      if(node.test) refWalk(node.test, fSc);
      if(node.update) refWalk(node.update, fSc);
      if(node.right) refWalk(node.right, fSc);
      if(node.body) refWalk(node.body, fSc);
      return;
    }
    if(node.type === 'CatchClause'){
      const cSc = scopeForBlockNode.get(node) || sc;
      if(node.param) refWalkPattern(node.param, cSc);
      if(node.body){
        const bSc = scopeForBlockNode.get(node.body) || cSc;
        for(const st of node.body.body) refWalk(st, bSc);
      }
      return;
    }
    if(node.type === 'SwitchStatement'){
      const sSc = scopeForBlockNode.get(node) || sc;
      refWalk(node.discriminant, sc);
      for(const c of node.cases){
        if(c.test) refWalk(c.test, sSc);
        for(const st of c.consequent) refWalk(st, sSc);
      }
      return;
    }
    if(node.type === 'ClassDeclaration' || node.type === 'ClassExpression'){
      if(node.superClass) refWalk(node.superClass, sc);
      if(node.body){
        // class body has own scope? buildScope didn't create class scope, so methods reference outer sc (class name was declared in sc for both decl & expr? ClassExpression id is only inside class, handle conservative: skip renaming ClassExpression with name by noRename — we already set noRename true)
        for(const el of node.body.body) refWalk(el, sc);
      }
      return;
    }
    if(node.type === 'VariableDeclaration'){
      for(const d of node.declarations){ refWalkPattern(d.id, sc); if(d.init) refWalk(d.init, sc); }
      return;
    }
    if(node.type === 'LabeledStatement' || node.type === 'BreakStatement' || node.type === 'ContinueStatement'){
      if(node.label) labelNodes.push({ name: node.label.name, scope: sc });
      if(node.type === 'LabeledStatement' && node.body) refWalk(node.body, sc);
      return;
    }
    if(node.type === 'Property'){
      if(node.shorthand && !node.computed && node.value && node.value.type === 'Identifier'){
        // handle shorthand value once explicitly (bypass isRefIdent duplicate check via direct lookup)
        const b = lookup(sc, node.value.name);
        const rec = { node: node.value, scope: sc, binding: b, name: node.value.name, shorthand: true };
        allRefs.push(rec);
        if(b) b.refs.push(rec); else sc._hasFree = sc._hasFree || new Set(), sc._hasFree.add(node.value.name);
      } else {
        if(node.computed) refWalk(node.key, sc);
        refWalk(node.value, sc);
      }
      return;
    }
    if(node.type === 'MethodDefinition' || node.type === 'PropertyDefinition'){
      if(node.computed) refWalk(node.key, sc);
      if(node.value) refWalk(node.value, sc);
      return;
    }
    if(node.type === 'Identifier'){
      if(!isRefIdent(node)) return;
      const b = lookup(sc, node.name);
      const rec = { node, scope: sc, binding: b, name: node.name };
      allRefs.push(rec);
      if(b) b.refs.push(rec);
      else sc._hasFree = sc._hasFree || new Set(), sc._hasFree.add(node.name);
      return;
    }

    const baseFn = walk.base[node.type];
    if(!baseFn) throw new Error('No base visitor ref for ' + node.type);
    baseFn(node, { sc }, (child, st) => refWalk(child, st.sc));
  }

  function refWalkPattern(pat, sc){
    if(!pat) return;
    switch(pat.type){
      case 'Identifier': return; // decl id handled from binding
      case 'RestElement': refWalkPattern(pat.argument, sc); return;
      case 'AssignmentPattern': refWalk(pat.right, sc); refWalkPattern(pat.left, sc); return;
      case 'ArrayPattern': for(const el of pat.elements) if(el) refWalkPattern(el, sc); return;
      case 'ObjectPattern':
        for(const p of pat.properties){
          if(p.type === 'RestElement') refWalkPattern(p.argument, sc);
          else { if(p.computed) refWalk(p.key, sc); refWalkPattern(p.value, sc); }
        }
        return;
    }
  }

  refWalk(ast, rootScope);

  // Collect free names & labels & nested declared names per scope subtree (exact tree traversal, no interval math!)
  function collectScopeFacts(sc){
    const free = new Set(['arguments', 'eval']);
    const allDeclNames = new Set(sc.decls.keys());
    for(const fn of (sc._hasFree || [])) free.add(fn);
    for(const ch of sc.children){
      const cf = collectScopeFacts(ch);
      for(const x of cf.free) free.add(x);
      for(const x of cf.declNames) allDeclNames.add(x);
    }
    // labels within subtree
    for(const ln of labelNodes) {
      // label visible within its loop scope (sc or descendants up to fn boundary)
      let cur = ln.scope;
      while(cur){
        if(cur === sc){ free.add(ln.name); break; }
        if(cur === sc.parent) break;
        if(cur.kind === 'function') break;
        cur = cur.parent;
      }
    }
    sc._facts = { free, declNames: allDeclNames };
    return sc._facts;
  }
  collectScopeFacts(rootScope);

  const TRUE_GLOBALS = new Set(['arguments', 'eval']);
  for(const r of allRefs){
    if(r.binding) continue;
    // Check allRefs duplicates (shorthand pushed once, normal Identifier once) - fine for Set
    // Make sure it wasn't a declNodeSet entry that got skipped: only non-binding refs are pushed to allRefs except shorthand
    if(declNodeSet.has(r.node)) continue;
    TRUE_GLOBALS.add(r.name);
  }
  // All bindings list
  const allBindings = [];
  for(const sc of allScopes) for(const b of sc.decls.values()) allBindings.push(b);

  // Determine unsafe bindings (non-strict block functions, FunctionExpression names, block scopes that are part of functions already noRename)
  // Compute binding's static forbidden names: KEYWORDS + subtree freeNames (labels included in free) + subtree noRename names + for function scope, also param names? (already in subtree noRename only if noRename; add ALL declNames? no, declNames of OTHER bindings in same/child scopes are handled dynamically below by reference paths!)
  // Wait: child scope `let a` (renamed to `b`) + outer binding `x` renamed to `a` referenced inside child: reference path check handles that (at child refScope, dyn includes child newNames). Correct!
  // What about noRename child binding `a` shadowing outer `x` renamed to `a` at a ref site inside child where `x` is referenced? dyn check at refScope (child scope) includes currentName of child binding `a` = 'a' -> prevents! Exact!
  // What about `var` hoisting collision: outer function has `var longA` (binding b1) and an inner BLOCK has `let x` (b2). If we rename b1 to `c`, and another block has `let c` -> b2 declared in block scope. b1's refScopes that are inside that block will see block's decls via parent chain from refScope up to b1.scope! So dyn check catches it!
  // What about `let x` in block renamed to `c` where outer function also has `var c` (renamed)? dyn check from refScope of block binding `x` goes up to block's scope ONLY (stops at b.scope = block). But a reference to `var c` OUTSIDE that block in function scope would be unaffected; inside the block `x` shadows `c` which is valid JS! Unless... `var c` is used before `let c` in the same block -> TDZ ReferenceError!
  // Avoid TDZ hazard: never give a let/const/lexical binding a newName that equals ANY visible outer binding's name (newName or original)! That's stricter and 100% TDZ-free.

  function currentName(ob){ return ob.noRename ? ob.name : ob.newName; }

  // For each binding b, build dyn forbidden from all visible outer scopes (chain from b.scope.parent up to root): all their current names (both renamed and original for noRename)
  // And from inner scopes? Inner scope renamed to `b.newName` only shadows b inside that inner scope (safe unless b referenced there -> caught by refScope dyn check).
  // Build b.forbiddenStatic = KEYWORDS + subtree freeNames + all labels in subtree
  for(const b of allBindings){
    b.forbidden = new Set(KEYWORDS);
    for(const x of TRUE_GLOBALS) b.forbidden.add(x);
    for(const ln of labelNodes) if(ln.scope && b.scope.node && ln.scope.node && ln.scope.node.start >= b.scope.node.start && ln.scope.node.end <= b.scope.node.end) b.forbidden.add(ln.name);
    // Also add free names of param defaults? params scope IS b.scope for param bindings -> facts includes params subtree free. Good.
  }

  const orderedBindings = [...allBindings].sort((a, b) => depth(a.scope) - depth(b.scope) || b.refs.length - a.refs.length);
  function depth(s){ let d = 0; while(s && s.parent){ d++; s = s.parent; } return d; }

  // Initialize all bindings to original name first, then iteratively rename
  for(const b of allBindings){ b.newName = b.name; b.scope.nameCounter = 0; }

  function candidateAllowed(b, cand){
    if(KEYWORDS.has(cand) || b.forbidden.has(cand)) return false;
    if((b.scope.kind === 'block' || b.scope.kind === 'catch') && hasHoistedVarNamed(cand, b.scope)) return false;
    // 1. Same-scope uniqueness
    for(const ob of b.scope.decls.values()){
      if(ob !== b && currentName(ob) === cand) return false;
    }
    // 2. Reference sites: innermost scope of ref through ancestors up to (but excluding) b.scope must not declare cand;
    //    Also decl id of b itself must not collide with any ancestor noRename/outer binding? Shadowing outer at declaration is ALWAYS legal in JS except lexical redeclaration in the same var scope!
    for(const rec of b.refs){
      let rs = rec.scope;
      while(rs && rs !== b.scope){
        for(const ob of rs.decls.values()){
          if(ob !== b && currentName(ob) === cand) return false;
        }
        rs = rs.parent;
      }
    }
    // 3. Lexical (let/const/class/catch) binding TDZ / redeclaration guard: if b is declared in a block scope (not fn params/function var scope),
    //    ensure no var declaration hoisted to an enclosing function scope of that block has original/current name === cand AND that var is declared inside b.scope!
    return true;
  }

  // Additional var-hoist collision check: precompute for each scope the set of var names hoisted from inside that scope into an outer fn scope
  const hoistedVarIdsByScope = new Map();
  for(const sc of allScopes){
    const set = new Set();
    for(const b of sc.decls.values()){
      // Check each decl ref of b to see if it is a var declarator id
      for(const rec of b.refs){
        if(!rec.decl) continue;
        const n = rec.node;
        // parent is VariableDeclarator -> grandparent VariableDeclaration kind
        const p = parentOf.get(n);
        const gp = p && parentOf.get(p);
        if(gp && gp.type === 'VariableDeclaration' && gp.kind === 'var') set.add(b);
      }
    }
    hoistedVarIdsByScope.set(sc, set);
  }
  function hasHoistedVarNamed(cand, blockScope){
    // look at all fn scopes that are ancestors of blockScope (strict)
    for(const fnAnc of allScopes){
      if((fnAnc.kind !== 'function' && fnAnc.kind !== 'program') || fnAnc === blockScope) continue;
      // blockScope inside fnAnc?
      let s = blockScope.parent, inside = false;
      while(s){ if(s === fnAnc){ inside = true; break; } s = s.parent; }
      if(!inside) continue;
      // any var binding in fnAnc whose declaration site is inside blockScope (between blockScope node.start/end) and whose name === cand?
      for(const vb of fnAnc.decls.values()){
        for(const rec of vb.refs){
          if(!rec.decl) continue;
          const pos = rec.node.start;
          if(pos >= blockScope.node.start && pos <= blockScope.node.end && currentName(vb) === cand) return true;
        }
      }
    }
    return false;
  }

  function reassign(b){
    let counter = 0;
    let cand;
    for(;;){
      cand = shortName(counter++);
      if(candidateAllowed(b, cand)) break;
    }
    b.newName = cand;
  }

  // First pass: assign sequential short names (counter per scope won't collide if we just start counter 0 and let candidateAllowed filter)
  for(const b of orderedBindings){
    if(b.noRename) continue;
    reassign(b);
  }
  // Fixed-point refinement (because later assignments could theoretically conflict with earlier ref paths -> candidateAllowed re-validates against current world)
  for(let iter = 0; iter < 25; iter++){
    let changed = false;
    for(const b of orderedBindings){
      if(b.noRename) continue;
      if(!candidateAllowed(b, b.newName)){
        reassign(b);
        changed = true;
      }
    }
    if(!changed) break;
  }

  // Verify 0 violations
  let violations = 0;
  for(const b of orderedBindings){
    if(b.noRename) continue;
    if(!candidateAllowed(b, b.newName)) violations++;
  }
  if(violations > 0) throw new Error('Unresolved rename violations: ' + violations);

  const edits = new Map();
  for(const b of allBindings){
    if(b.noRename || b.newName === b.name) continue;
    const bRefSeen = new Set();
    for(const r of b.refs){
      const n = (r && r.node) ? r.node : r;
      const spanKey = n.start + ':' + n.end;
      if(bRefSeen.has(spanKey)) continue;
      bRefSeen.add(spanKey);
      const key = n.start + ':' + n.end;
      const p = parentOf.get(n);
      const isShorthand = (r && r.shorthand) || (p && p.type === 'Property' && p.shorthand && p.value && p.value.start === n.start && p.value.end === n.end);
      const text = isShorthand ? (b.name + ':' + b.newName) : b.newName;
      if(edits.has(key) && edits.get(key).text !== text) throw new Error('Edit collision at ' + key);
      edits.set(key, { start: n.start, end: n.end, text });
    }
  }

  const list = [...edits.values()].sort((a, b) => b.start - a.start);
  let lastStart = Infinity;
  for(const e of list){
    if(e.end > lastStart) throw new Error('Overlapping rename edit at ' + e.start + '..' + e.end);
    lastStart = e.start;
  }
  let out = code;
  for(const e of list) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  acorn.parse(out, { ecmaVersion: 'latest', allowReturnOutsideFunction: true });
  return out;
}
