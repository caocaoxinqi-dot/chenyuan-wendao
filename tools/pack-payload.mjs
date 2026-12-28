export function lzCompress(bytes) {
  const n = bytes.length;
  const out = [];
  const head = new Int32Array(65536).fill(-1);
  const prev = new Int32Array(n).fill(-1);
  let pos = 0;
  let litStart = 0;
  const hashAt = i => ((bytes[i] << 10) ^ (bytes[i + 1] << 5) ^ bytes[i + 2]) & 65535;
  const insert = i => {
    if (i + 2 >= n) return;
    const h = hashAt(i);
    prev[i] = head[h];
    head[h] = i;
  };
  const emitLiteral = (from, to) => {
    while (from < to) {
      const len = Math.min(128, to - from);
      out.push(len - 1);
      for (let i = 0; i < len; i++) out.push(bytes[from + i]);
      from += len;
    }
  };
  while (pos < n) {
    let bestLen = 0;
    let bestDist = 0;
    if (pos + 2 < n) {
      let cand = head[hashAt(pos)];
      let steps = 0;
      const maxLen = Math.min(130, n - pos);
      while (cand >= 0 && pos - cand <= 65535 && steps++ < 48) {
        let len = 0;
        while (len < maxLen && bytes[cand + len] === bytes[pos + len]) len++;
        if (len > bestLen) {
          bestLen = len;
          bestDist = pos - cand;
          if (len === maxLen) break;
        }
        cand = prev[cand];
      }
    }
    if (bestLen >= 3) {
      emitLiteral(litStart, pos);
      out.push(128 | ((bestLen - 3) & 127), bestDist & 255, bestDist >> 8);
      for (let i = 0; i < bestLen; i++) insert(pos + i);
      pos += bestLen;
      litStart = pos;
    } else {
      insert(pos);
      pos++;
    }
  }
  emitLiteral(litStart, n);
  return Uint8Array.from(out);
}

export function lzDecompress(bytes) {
  const out = [];
  for (let i = 0; i < bytes.length;) {
    const token = bytes[i++];
    if (token < 128) {
      let len = token + 1;
      while (len--) out.push(bytes[i++]);
    } else {
      const len = (token & 127) + 3;
      const dist = bytes[i++] | (bytes[i++] << 8);
      for (let j = 0; j < len; j++) out.push(out[out.length - dist]);
    }
  }
  return Uint8Array.from(out);
}

export function packPayload(text) {
  const packed = lzCompress(Buffer.from(String(text), 'utf8'));
  return { packed, base64: Buffer.from(packed).toString('base64') };
}

export function payloadBootScript(id = 'cyPayload') {
  return `(function(){const e=document.getElementById(${JSON.stringify(id)}),b=atob(e.textContent),s=new Uint8Array(b.length);` +
    `for(let i=0;i<b.length;i++)s[i]=b.charCodeAt(i);const o=[];for(let i=0;i<s.length;){const t=s[i++];` +
    `if(t<128){for(let n=t+1;n--;)o.push(s[i++]);}else{const n=(t&127)+3,d=s[i++]|(s[i++]<<8);` +
    `for(let j=0;j<n;j++)o.push(o[o.length-d]);}}` +
    `const rows=JSON.parse(new TextDecoder().decode(new Uint8Array(o)));` +
    `for(const row of rows){const n=document.createElement('script');` +
    `const m=/data-v3-module="([^"]+)"/.exec(row[0]);if(m)n.dataset.v3Module=m[1];` +
    `const k=/id="([^"]+)"/.exec(row[0]);if(k)n.id=k[1];n.textContent=row[1];document.body.appendChild(n);}` +
    `e.remove();})();`;
}
