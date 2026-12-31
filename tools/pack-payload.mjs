import zlib from 'node:zlib';

/* 同步 raw-deflate(RFC1951) 解码器。函数体自包含，会被 toString() 内联进浏览器启动脚本。 */
export function inflateRaw(src) {
  let pos = 0, bitBuf = 0, bitCnt = 0;
  function bits(n) {
    while (bitCnt < n) { bitBuf |= src[pos++] << bitCnt; bitCnt += 8; }
    const v = bitBuf & ((1 << n) - 1);
    bitBuf >>>= n; bitCnt -= n;
    return v;
  }
  const LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const LE = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  const DE = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  const ORDER = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  function build(lens, n, off) {
    const count = new Int32Array(16);
    const symbol = new Int32Array(n);
    const offs = new Int32Array(16);
    for (let i = 0; i < n; i++) count[lens[off + i]]++;
    count[0] = 0;
    let sum = 0;
    for (let l = 1; l <= 15; l++) { offs[l] = sum; sum += count[l]; }
    for (let i = 0; i < n; i++) { const L = lens[off + i]; if (L) symbol[offs[L]++] = i; }
    return { count, symbol };
  }
  function decode(h) {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len <= 15; len++) {
      code |= bits(1);
      const c = h.count[len];
      if (code - c < first) return h.symbol[index + (code - first)];
      index += c; first += c; first <<= 1; code <<= 1;
    }
    throw new Error('inflate: bad code');
  }
  let out = new Uint8Array(Math.max(1024, src.length * 3));
  let olen = 0;
  function ensure(n) {
    if (olen + n <= out.length) return;
    let cap = out.length * 2;
    while (cap < olen + n) cap *= 2;
    const next = new Uint8Array(cap);
    next.set(out.subarray(0, olen));
    out = next;
  }
  let fixedLit = null, fixedDist = null;
  for (;;) {
    const last = bits(1), type = bits(2);
    if (type === 0) {
      const drop = bitCnt & 7;
      bitBuf >>>= drop; bitCnt -= drop;
      pos -= bitCnt >> 3; bitBuf = 0; bitCnt = 0;
      const len = src[pos] | (src[pos + 1] << 8);
      pos += 4;
      ensure(len);
      out.set(src.subarray(pos, pos + len), olen);
      olen += len; pos += len;
    } else if (type === 1 || type === 2) {
      let lit, dist;
      if (type === 1) {
        if (!fixedLit) {
          const ll = new Uint8Array(288);
          for (let i = 0; i < 288; i++) ll[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
          const dl = new Uint8Array(32);
          for (let i = 0; i < 32; i++) dl[i] = 5;
          fixedLit = build(ll, 288, 0); fixedDist = build(dl, 32, 0);
        }
        lit = fixedLit; dist = fixedDist;
      } else {
        const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
        const cl = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) cl[ORDER[i]] = bits(3);
        const clh = build(cl, 19, 0);
        const lens = new Uint8Array(hlit + hdist);
        let i = 0;
        while (i < lens.length) {
          const sym = decode(clh);
          if (sym < 16) lens[i++] = sym;
          else if (sym === 16) { const prev = lens[i - 1], rep = bits(2) + 3; for (let j = 0; j < rep; j++) lens[i++] = prev; }
          else if (sym === 17) { const rep = bits(3) + 3; for (let j = 0; j < rep; j++) lens[i++] = 0; }
          else { const rep = bits(7) + 11; for (let j = 0; j < rep; j++) lens[i++] = 0; }
        }
        lit = build(lens, hlit, 0);
        dist = build(lens, hdist, hlit);
      }
      for (;;) {
        const sym = decode(lit);
        if (sym < 256) { ensure(1); out[olen++] = sym; }
        else if (sym === 256) break;
        else {
          const li = sym - 257;
          const len = LB[li] + bits(LE[li]);
          const ds = decode(dist);
          const d = DB[ds] + bits(DE[ds]);
          ensure(len);
          let from = olen - d;
          for (let j = 0; j < len; j++) out[olen++] = out[from++];
        }
      }
    } else throw new Error('inflate: bad block type');
    if (last) break;
  }
  return out.subarray(0, olen);
}

export function packPayload(text) {
  const packed = zlib.deflateRawSync(Buffer.from(String(text), 'utf8'), { level: 9, memLevel: 9, windowBits: 15 });
  return { packed, base64: packed.toString('base64') };
}

export function payloadBootScript(id = 'cyPayload') {
  return `(function(){const e=document.getElementById(${JSON.stringify(id)}),b=atob(e.textContent),s=new Uint8Array(b.length);` +
    `for(let i=0;i<b.length;i++)s[i]=b.charCodeAt(i);` +
    `const o=(${inflateRaw.toString()})(s);` +
    `const rows=JSON.parse(new TextDecoder().decode(o));` +
    `for(const row of rows){const n=document.createElement('script');` +
    `const m=/data-v3-module="([^"]+)"/.exec(row[0]);if(m)n.dataset.v3Module=m[1];` +
    `const k=/id="([^"]+)"/.exec(row[0]);if(k)n.id=k[1];n.textContent=row[1];document.body.appendChild(n);}` +
    `e.remove();})();`;
}
