const FIELDS = ['region', 'id', 'title', 'text', 'safe', 'bold', 'realmMin', 'tags', 'loc', 'weight', 'remainMax', 'season'];

function encodeEvent(event) {
  const encodeChoice = choice => ([
    choice.label,
    choice.sub,
    choice.text,
    JSON.stringify(choice.r),
    choice.echo,
    choice.key || (choice === event.safe ? 'safe' : 'bold')
  ]);
  return [
    event.region, event.id, event.title, event.text,
    ...encodeChoice(event.safe),
    ...encodeChoice(event.bold),
    event.realmMin == null ? '' : event.realmMin,
    (event.tags || []).join(','),
    (event.loc || []).join(','),
    event.weight == null ? '' : event.weight,
    event.remainMax == null ? '' : event.remainMax,
    event.season || ''
  ].join('|');
}

function decodePayload(payload) {
  return payload.split('~').map(row => {
    const parts = row.split('|');
    const [region, id, title, text] = parts;
    const parseChoice = start => {
      const [label, sub, choiceText, rewards, echo, key] = parts.slice(start, start + 6);
      return { label, sub, text: choiceText, r: JSON.parse(rewards), echo, key };
    };
    const event = {
      region, id, title, text,
      safe: parseChoice(4),
      bold: parseChoice(10)
    };
    const [realmMin, tags, loc, weight, remainMax, season] = parts.slice(16);
    if (realmMin) event.realmMin = Number(realmMin);
    if (tags) event.tags = tags.split(',');
    if (loc) event.loc = loc.split(',');
    if (weight) event.weight = Number(weight);
    if (remainMax) event.remainMax = Number(remainMax);
    if (season) event.season = season;
    return event;
  });
}

function walkDecode(str, map, s1Str, s2Str) {
  let out = '';
  for (let i = 0; i < str.length;) {
    const ch = str[i];
    if (s1Str.indexOf(ch) >= 0) { out += map[ch]; i += 1; }
    else if (s2Str.indexOf(ch) >= 0) { out += map[str.slice(i, i + 2)]; i += 2; }
    else { out += ch; i += 1; }
  }
  return out;
}

function compressDictionary(raw) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%^&*()=;/?@'.split('')
    .filter(ch => ch !== '|' && ch !== '~' && !raw.includes(ch));
  const s1 = alphabet.slice(0, Math.max(0, alphabet.length - 8));
  const s2 = alphabet.slice(Math.max(0, alphabet.length - 8));
  const counts = new Map();
  for (const len of [4, 5, 6, 7, 8, 10, 12]) {
    for (let i = 0; i + len <= raw.length; i++) {
      const t = raw.slice(i, i + len);
      if (t.includes('|') || t.includes('~')) continue;
      counts.set(t, (counts.get(t) || 0) + 1);
    }
  }
  const ranked = [...counts.entries()]
    .filter(([, freq]) => freq >= 8)
    .sort((a, b) => (b[1] * (b[0].length - 2)) - (a[1] * (a[0].length - 2)) || (a[0] < b[0] ? -1 : 1));
  const picked = [];
  for (const [token] of ranked) {
    if (picked.length >= 220) break;
    if (picked.some(p => p.includes(token))) continue;
    picked.push(token);
  }
  const codes = [];
  for (let i = 0; i < s1.length && i < picked.length; i++) codes.push(s1[i]);
  let idx = s1.length;
  outer: for (const a of s2) {
    for (const b of alphabet) {
      if (idx >= picked.length) break outer;
      codes.push(a + b);
      idx++;
    }
  }
  const map = {};
  picked.forEach((t, i) => { if (codes[i]) map[codes[i]] = t; });
  const codeOf = new Map(Object.entries(map).map(([code, token]) => [token, code]));
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const encodeRe = new RegExp(picked.map(escapeRe).sort((a, b) => b.length - a.length).join('|'), 'g');
  const encoded = raw.replace(encodeRe, t => codeOf.get(t));
  if (walkDecode(encoded, map, s1.join(''), s2.join('')) !== raw) throw new Error('Dictionary compression round-trip failed');
  return { encoded, map, s1: s1.join(''), s2: s2.join('') };
}

export function compactContentScript(events, files) {
  const payload = events.map(encodeEvent).join('~');
  const decoded = decodePayload(payload);
  const canonical = value => JSON.stringify(value, (key, val) => (
    val && typeof val === 'object' && !Array.isArray(val)
      ? Object.fromEntries(Object.entries(val).sort(([a], [b]) => a.localeCompare(b)))
      : val
  ));
  if (canonical(decoded) !== canonical(events)) {
    throw new Error('Compact content round-trip mismatch');
  }
  const comp = compressDictionary(payload);
  const decoder = `(function(){const M=${JSON.stringify(comp.map)},S1=${JSON.stringify(comp.s1)},S2=${JSON.stringify(comp.s2)},raw=(()=>{const e=${JSON.stringify(comp.encoded)};let o='';for(let i=0;i<e.length;){const c=e[i];if(S1.indexOf(c)>=0){o+=M[c];i++;}else if(S2.indexOf(c)>=0){o+=M[e.slice(i,i+2)];i+=2;}else{o+=c;i++;}}return o;})(),D=d=>d.split('~').map(i=>{const p=i.split('|');const P=s=>{const[label,sub,text,r,echo,key]=p.slice(s,s+6);return{label,sub,text,r:JSON.parse(r),echo,key};};const o={region:p[0],id:p[1],title:p[2],text:p[3],safe:P(4),bold:P(10)};const[realmMin,tags,loc,weight,remainMax,season]=p.slice(16);if(realmMin)o.realmMin=+realmMin;if(tags)o.tags=tags.split(',');if(loc)o.loc=loc.split(',');if(weight)o.weight=+weight;if(remainMax)o.remainMax=+remainMax;if(season)o.season=season;return o;});window.CY_CONTENT=Object.assign(window.CY_CONTENT||{},{events:D(raw)});})();`;
  return decoder;
}
