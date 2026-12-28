import vm from 'node:vm';
import { createRequire } from 'node:module';
import { renameLocals } from './rename-locals.mjs';
const require = createRequire(import.meta.url);
const natives = process.binding('natives');
function loadNative(id){ const m={exports:{}}; new Function('exports','module','require',natives[id])(m.exports,m,require); return m.exports; }
const acorn = loadNative('internal/deps/acorn/acorn/dist/acorn');

export function minifyCode(code, filename='mod.js', opts){
  opts = opts || {};
  let src = code;
  if(opts.renameLocals !== false){
    try { src = renameLocals(src); } catch(err){
      // Conservative fallback: never break build if rename fails on a weird construct
      if(process.env.CY_STRICT_MINIFY === '1') throw err;
      src = code;
    }
  }
  const toks=[];
  acorn.parse(src, { ecmaVersion:'latest', onToken:toks });
  let out='';
  let prev=null;
  for(const t of toks){
    if(t.type.label==='eof') break;
    const raw=src.slice(t.start, t.end);
    if(prev){
      const ca=prev.raw[prev.raw.length-1];
      const cb=raw[0];
      let sep='';
      if(/[\w$]/.test(ca) && /[\w$]/.test(cb)) sep=' ';
      else if(prev.type && prev.type.keyword && /[\w$([{*+\-!~]/.test(cb)) sep=' ';
      else if(ca==='+' && cb==='+') sep=' ';
      else if(ca==='-' && cb==='-') sep=' ';
      else if(ca==='/' && (cb==='/' || cb==='*')) sep=' ';
      else if(ca==='?' && cb==='.' && /[0-9]/.test(raw[1]||'')) sep=' ';
      else if(ca==='<' && cb==='<') sep=' ';
      else if(ca==='>' && cb==='>') sep=' ';
      else if(ca==='&' && cb==='&') sep=' ';
      else if(ca==='|' && cb==='|') sep=' ';
      else if(ca==='?' && cb==='?') sep=' ';
      else if(/[0-9]/.test(ca) && cb==='.') sep=' ';
      out+=sep+raw;
    } else {
      out+=raw;
    }
    prev={raw, type:t.type};
  }
  new vm.Script(out, {filename});
  return out;
}
