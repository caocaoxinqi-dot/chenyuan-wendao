import fs from 'node:fs';
import path from 'node:path';

export function cleanStyles(root, styleEntries){
  const tpl = fs.readFileSync(path.join(root, 'src/template.html'), 'utf8');
  let jsCorpus = tpl;
  (function collectSrc(dir){
    for(const e of fs.readdirSync(dir, {withFileTypes:true})){
      const p = path.join(dir, e.name);
      if(e.isDirectory()) collectSrc(p);
      else if(e.name.endsWith('.js')) jsCorpus += '\n' + fs.readFileSync(p, 'utf8');
    }
  })(path.join(root, 'src'));

  // Dynamic class prefixes: e.g. 'v5plus-' + x or className=`foo-${x}`
  const dynPrefixes = new Set();
  for(const m of jsCorpus.matchAll(/['`]([a-zA-Z][\w-]{1,40})-['`]\s*\+/g)) dynPrefixes.add(m[1] + '-');
  for(const m of jsCorpus.matchAll(/['`]([a-zA-Z][\w-]{1,40})-\$\{/g)) dynPrefixes.add(m[1] + '-');

  // Collect injected CSS in JS for keyframes usage check
  const extraCssParts = [];
  for(const m of jsCorpus.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) extraCssParts.push(m[1]);
  const extraCssText = extraCssParts.join('\n');

  function classKnown(c){
    if(jsCorpus.includes(c)) return true;
    for(const p of dynPrefixes) if(p.length > 2 && c.startsWith(p)) return true;
    return false;
  }

  function minCssFragment(s){
    return s.replace(/\s+/g, ' ').replace(/\s*([{}:;>~,])\s*/g, '$1').replace(/;}/g, '}').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();
  }

  function splitSelectorList(src){
    const parts = [];
    let start = 0, paren = 0, bracket = 0, quote = null;
    for(let i = 0; i < src.length; i++){
      const ch = src[i];
      if(quote){
        if(ch === quote && src[i - 1] !== '\\') quote = null;
        continue;
      }
      if(ch === '"' || ch === "'"){ quote = ch; continue; }
      if(ch === '(') paren++;
      else if(ch === ')') paren = Math.max(0, paren - 1);
      else if(ch === '[') bracket++;
      else if(ch === ']') bracket = Math.max(0, bracket - 1);
      else if(ch === ',' && paren === 0 && bracket === 0){
        parts.push(src.slice(start, i).trim());
        start = i + 1;
      }
    }
    parts.push(src.slice(start).trim());
    return parts.filter(Boolean);
  }

  function filterCssBlock(src){
    let out = '';
    let i = 0;
    const n = src.length;
    while(i < n){
      while(i < n && /\s/.test(src[i])) i++;
      if(i >= n) break;
      let j = i, depthParen = 0, quote = null;
      while(j < n){
        const ch = src[j];
        if(quote){ if(ch === quote && src[j-1] !== '\\') quote = null; j++; continue; }
        if(ch === '"' || ch === "'"){ quote = ch; j++; continue; }
        if(ch === '(') depthParen++;
        else if(ch === ')') depthParen--;
        else if(depthParen === 0 && (ch === '{' || ch === ';')) break;
        j++;
      }
      if(j >= n) break;
      const prelude = src.slice(i, j).trim();
      if(src[j] === ';'){ out += minCssFragment(prelude) + ';'; i = j + 1; continue; }
      let depth = 1, k = j + 1;
      while(k < n && depth > 0){
        if(src[k] === '{') depth++;
        else if(src[k] === '}') depth--;
        k++;
      }
      const body = src.slice(j + 1, k - 1);
      i = k;
      if(!prelude) continue;
      if(prelude.startsWith('@')){
        if(/^@(media|supports|container|layer)\b/.test(prelude)){
          const inner = filterCssBlock(body);
          if(inner.trim()) out += prelude + '{' + inner + '}';
        } else if(/^@keyframes\b/.test(prelude)){
          out += prelude + '{' + body.replace(/\s+/g,' ').replace(/\s*([{}:;,])\s*/g,'$1').replace(/;}/g,'}') + '}';
        } else {
          out += prelude + '{' + minCssFragment(body) + '}';
        }
        continue;
      }
      const sels = splitSelectorList(prelude);
      const keepSels = sels.filter(sel => {
        const classes = [...sel.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].map(m => m[1]);
        if(classes.length === 0) return true;
        return classes.some(c => classKnown(c));
      });
      if(keepSels.length) out += keepSels.join(',') + '{' + minCssFragment(body) + '}';
    }
    return out;
  }

  const rawCss = styleEntries.map(entry => {
    const file = typeof entry === 'string' ? entry : entry.file;
    if(!file) return '';
    return fs.readFileSync(path.join(root, 'src/styles', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  }).join('\n');

  let filtered = filterCssBlock(rawCss);

  // Drop keyframes never referenced by remaining CSS animations or JS strings
  const kfNames = [...rawCss.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]);
  for(const k of kfNames){
    const without = filtered.replace(new RegExp('@keyframes\\s+' + k + '\\b\\{[\\s\\S]*?\\}\\s*\\}', 'g'), '');
    const reUse = new RegExp('animation(?:-name)?\\s*:[^;}]*\\b' + k + '\\b');
    if(!reUse.test(without) && !jsCorpus.includes(k) && !extraCssText.includes(k)){
      filtered = without;
    }
  }
  return filtered;
}
