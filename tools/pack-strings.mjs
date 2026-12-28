import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const natives = process.binding('natives');
function loadNative(id) {
  const mod = { exports: {} };
  new Function('exports', 'module', 'require', natives[id])(mod.exports, mod, require);
  return mod.exports;
}
const acorn = loadNative('internal/deps/acorn/acorn/dist/acorn');

const MARKERS = [1, 2, 3, 4, 5, 6];
const CHARS = [];
for (let code = 33; code <= 126; code++) {
  if (code === 34 || code === 92) continue;
  CHARS.push(String.fromCharCode(code));
}
const CODE_CHARS = CHARS.slice(0, 90);
const CODE_PREFIX = [1, 2, 3, 4].map(code => String.fromCharCode(code));
const THREE_PREFIX = String.fromCharCode(6);
const ESCAPE_MARK = String.fromCharCode(5);

function quote(str) {
  let out = '"';
  for (const ch of String(str)) {
    const code = ch.charCodeAt(0);
    if (code >= 1 && code <= 7) out += ch;
    else if (ch === '\\') out += '\\\\';
    else if (ch === '"') out += '\\"';
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (ch === '\t') out += '\\t';
    else if (code < 32 || code === 127) out += '\\x' + code.toString(16).padStart(2, '0');
    else if (code === 0x2028 || code === 0x2029) out += '\\u' + code.toString(16);
    else out += ch;
  }
  return out + '"';
}

function codeAt(index) {
  if (index < 360) return CODE_PREFIX[Math.floor(index / 90)] + CODE_CHARS[index % 90];
  const rest = index - 360;
  return THREE_PREFIX + CODE_CHARS[Math.floor(rest / 90) % 90] + CODE_CHARS[rest % 90];
}

function walk(node, parent, fn) {
  if (!node || typeof node !== 'object') return;
  fn(node, parent);
  for (const key of Object.keys(node)) {
    if (key === 'start' || key === 'end' || key === 'loc') continue;
    const value = node[key];
    if (Array.isArray(value)) value.forEach(child => walk(child, node, fn));
    else if (value && typeof value.type === 'string') walk(value, node, fn);
  }
}

function collectTexts(codes) {
  const texts = [];
  for (const code of codes) {
    let ast;
    try { ast = acorn.parse(code, { ecmaVersion: 'latest' }); } catch (_) { continue; }
    walk(ast, null, (node) => {
      if (node.type === 'Literal' && typeof node.value === 'string' && !node.regex && node.value.length >= 12) texts.push(node.value);
      else if (node.type === 'TemplateElement' && node.value && typeof node.value.cooked === 'string' && node.value.cooked.length >= 12) texts.push(node.value.cooked);
    });
  }
  return texts;
}

export function buildStringDictionary(codes, limit = 400) {
  const texts = collectTexts(codes);
  const picked = [];
  const LENS = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16];
  const counts = new Map();
  const addText = (text, delta) => {
    for (const len of LENS) {
      for (let i = 0; i + len <= text.length; i++) {
        const token = text.slice(i, i + len);
        if (/[\x00-\x06]/.test(token)) continue;
        const next = (counts.get(token) || 0) + delta;
        if (next) counts.set(token, next); else counts.delete(token);
      }
    }
  };
  for (const text of texts) addText(text, 1);
  while (picked.length < limit) {
    let best = null;
    for (const [token, freq] of counts) {
      if (freq < 3) continue;
      const codeLen = token.length <= 5 ? 2 : 3;
      const score = freq * (token.length - codeLen) - (token.length + (codeLen === 2 ? 7 : 10));
      if (score <= 0) continue;
      if (!best || score > best.score || (score === best.score && token < best.token)) best = { token, score };
    }
    if (!best) break;
    picked.push(best.token);
    const needle = best.token;
    for (let idx = 0; idx < texts.length; idx++) {
      const text = texts[idx];
      if (text.indexOf(needle) < 0) continue;
      addText(text, -1);
      let at = text.indexOf(needle);
      let out = '';
      let last = 0;
      while (at >= 0) {
        out += text.slice(last, at) + '\x00';
        last = at + needle.length;
        at = text.indexOf(needle, last);
      }
      out += text.slice(last);
      texts[idx] = out;
      addText(out, 1);
    }
  }
  const map = new Map();
  const encode = new Map();
  picked.forEach((token, index) => {
    const code = codeAt(index);
    map.set(code, token);
    encode.set(token, code);
  });
  const escapeRe = token => token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = picked.length
    ? new RegExp(picked.slice().sort((a, b) => b.length - a.length).map(escapeRe).join('|'), 'g')
    : null;
  return { map, encode, pattern };
}

function encodeText(text, dictionary) {
  let raw = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    raw += MARKERS.includes(code) ? ESCAPE_MARK + ch : ch;
  }
  if (!dictionary.pattern) return raw;
  return raw.replace(dictionary.pattern, token => dictionary.encode.get(token) || token);
}

export function decoderScript(dictionary) {
  const tokens = [];
  for (const [, token] of dictionary.map) {
    if (token.includes('\x07')) throw new Error('Dictionary token contains separator');
    tokens.push(token);
  }
  return `(function(){const A=${quote(tokens.join('\x07'))}.split('\x07'),C=[];for(let c=33;c<126&&C.length<90;c++)if(c!==34&&c!==92)C.push(String.fromCharCode(c));const M={};for(let i=0;i<A.length;i++){let k;if(i<360)k=String.fromCharCode(1+((i/90)|0))+C[i%90];else{const r=i-360;k=String.fromCharCode(6)+C[((r/90)%90|0)]+C[r%90];}M[k]=A[i];}const m=function(s){let o='',i=0;while(i<s.length){const c=s.charCodeAt(i);if((c>=1&&c<=4)||c===6){const n=c===6?3:2,k=s.slice(i,i+n);if(M[k]!==undefined){o+=M[k];i+=n;continue;}}if(c===5&&i+1<s.length){o+=s[i+1];i+=2;continue;}o+=s[i++];}return o;};window._CS=m;})();`;
}

export function packStrings(code, dictionary) {
  let ast;
  try { ast = acorn.parse(code, { ecmaVersion: 'latest' }); } catch (_) { return code; }
  const replacements = [];
  const templateTagged = new WeakMap();
  walk(ast, null, (node, parent) => {
    if (node.type === 'TaggedTemplateExpression' && node.quasi) templateTagged.set(node.quasi, true);
  });
  walk(ast, null, (node, parent) => {
    if (node.type === 'Literal' && typeof node.value === 'string' && !node.regex) {
      if (parent && parent.type === 'ExpressionStatement' && parent.directive === node.value) return;
      const encoded = encodeText(node.value, dictionary);
      const wrapped = '_CS(' + quote(encoded) + ')';
      let replacement = wrapped;
      if (parent && (parent.type === 'Property' || parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') && parent.key === node && !parent.computed) {
        replacement = '[' + wrapped + ']';
      } else if (parent && (parent.type === 'ImportDeclaration' || parent.type === 'ExportNamedDeclaration' || parent.type === 'ExportAllDeclaration') && parent.source === node) {
        return;
      }
      const original = code.slice(node.start, node.end);
      if (Buffer.byteLength(replacement) + 4 < Buffer.byteLength(original)) replacements.push({ start: node.start, end: node.end, replacement });
    } else if (node.type === 'TemplateElement' && node.value && typeof node.value.cooked === 'string') {
      if (parent && templateTagged.get(parent)) return;
      const encoded = encodeText(node.value.cooked, dictionary);
      const replacement = '${_CS(' + quote(encoded) + ')}';
      const original = code.slice(node.start, node.end);
      if (Buffer.byteLength(replacement) + 4 < Buffer.byteLength(original)) replacements.push({ start: node.start, end: node.end, replacement });
    }
  });
  replacements.sort((a, b) => b.start - a.start);
  let out = code;
  let lastStart = Infinity;
  for (const row of replacements) {
    if (row.end > lastStart) continue;
    const before = row.start > 0 ? out[row.start - 1] : '';
    const replacement = /[\w$]/.test(before) ? ' ' + row.replacement : row.replacement;
    out = out.slice(0, row.start) + replacement + out.slice(row.end);
    lastStart = row.start;
  }
  new vm.Script(out, { filename: 'packed.js' });
  return out;
}
