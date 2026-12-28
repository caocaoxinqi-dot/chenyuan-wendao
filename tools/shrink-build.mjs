export function pruneUnusedCss(css, corpus){
  const rules = css.match(/[^{}]+\{[^{}]*\}/g) || [];
  const unused = rules.filter(rule => {
    const classes = [...rule.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].map(m => m[1]);
    return classes.length > 0 && classes.every(cls => !corpus.includes(cls));
  });
  let out = css;
  for(const rule of unused) out = out.replace(rule, '');
  const usedVars = new Set([...out.matchAll(/var\((--[\w-]+)\)/g)].map(m => m[1]));
  return out.replace(/(--[\w-]+)\s*:\s*([^;}]+);?/g, (m, name) => usedVars.has(name) ? m : '');
}

export function compactHtml(raw){
  return raw.replace(/>\s+</g, '><').replace(/\n{2,}/g, '\n');
}
