(function(){
'use strict';

const ECC_PER_BLOCK_L = [7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28];
const NUM_BLOCKS_L = [1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8];
const ALIGN_POS = [
  [], [6,18], [6,22], [6,26], [6,30], [6,34], [6,22,38], [6,24,42], [6,26,46], [6,28,50],
  [6,30,54], [6,32,58], [6,34,62], [6,26,46,66], [6,26,48,70], [6,26,50,74], [6,30,54,78], [6,30,56,82], [6,30,58,86], [6,34,62,90]
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGf(){
  let x = 1;
  for(let i = 0; i < 255; i++){
    GF_EXP[i] = x;
    GF_EXP[i + 255] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if(x & 0x100) x ^= 0x11D;
  }
})();
function gfMul(a, b){
  if(a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}
function rsDivisor(degree){
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for(let i = 0; i < degree; i++){
    for(let j = 0; j < result.length; j++){
      result[j] = gfMul(result[j], root);
      if(j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 2);
  }
  return result;
}
function rsRemainder(data, divisor){
  const result = new Array(divisor.length).fill(0);
  for(const b of data){
    const factor = b ^ result.shift();
    result.push(0);
    for(let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], factor);
  }
  return result;
}
function polyEval(coeffs, x){
  let y = 0;
  for(let i = 0; i < coeffs.length; i++) y = gfMul(y, x) ^ coeffs[i];
  return y;
}

function getNumRawDataModules(ver){
  let result = (16 * ver + 128) * ver + 64;
  if(ver >= 2){
    const numAlign = Math.floor(ver / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if(ver >= 7) result -= 36;
  }
  return result;
}
function getNumDataCodewords(ver){
  return Math.floor(getNumRawDataModules(ver) / 8) - ECC_PER_BLOCK_L[ver - 1] * NUM_BLOCKS_L[ver - 1];
}
function getBit(x, i){ return ((x >>> i) & 1) !== 0; }

class BitBuffer {
  constructor(){ this.bits = []; }
  push(val, len){
    for(let i = len - 1; i >= 0; i--) this.bits.push((val >>> i) & 1);
  }
}

function makeMatrix(size){
  const modules = [], isFunction = [];
  for(let y = 0; y < size; y++){
    modules.push(new Array(size).fill(false));
    isFunction.push(new Array(size).fill(false));
  }
  return {size, modules, isFunction};
}
function setFunc(m, x, y, dark){
  if(x < 0 || y < 0 || x >= m.size || y >= m.size) return;
  m.modules[y][x] = !!dark;
  m.isFunction[y][x] = true;
}
function drawFinder(m, cx, cy){
  for(let dy = -4; dy <= 4; dy++){
    for(let dx = -4; dx <= 4; dx++){
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      setFunc(m, cx + dx, cy + dy, dist !== 2 && dist !== 4);
    }
  }
}
function drawAlign(m, cx, cy){
  for(let dy = -2; dy <= 2; dy++){
    for(let dx = -2; dx <= 2; dx++){
      setFunc(m, cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
}
function drawFormatBits(m, mask){
  const data = (1 << 3) | mask;
  let rem = data;
  for(let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  for(let i = 0; i <= 5; i++) setFunc(m, 8, i, getBit(bits, i));
  setFunc(m, 8, 7, getBit(bits, 6));
  setFunc(m, 8, 8, getBit(bits, 7));
  setFunc(m, 7, 8, getBit(bits, 8));
  for(let i = 9; i < 15; i++) setFunc(m, 14 - i, 8, getBit(bits, i));
  for(let i = 0; i < 8; i++) setFunc(m, m.size - 1 - i, 8, getBit(bits, i));
  for(let i = 8; i < 15; i++) setFunc(m, 8, m.size - 15 + i, getBit(bits, i));
  setFunc(m, 8, m.size - 8, true);
}
function drawVersion(m, ver){
  if(ver < 7) return;
  let rem = ver;
  for(let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
  const bits = (ver << 12) | rem;
  for(let i = 0; i < 18; i++){
    const color = getBit(bits, i);
    const a = m.size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    setFunc(m, a, b, color);
    setFunc(m, b, a, color);
  }
}
function maskBit(mask, x, y){
  switch(mask){
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return (x * y) % 2 + (x * y) % 3 === 0;
    case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
    case 7: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
  }
  return false;
}
function penaltyScore(m){
  const size = m.size;
  let score = 0;
  const col = (x, y) => m.modules[y][x];
  for(let y = 0; y < size; y++){
    let runColor = false, runLen = 0, hist = [0,0,0,0,0,0,0];
    const finderPenaltyAddHistory = (curLen, h) => {
      if(h[0] === 0) curLen += size;
      h.pop(); h.unshift(curLen);
    };
    const hasFinderLikePattern = h => {
      const n = h[1];
      return n > 0 && h[2] === n && h[3] === n * 3 && h[4] === n && h[5] === n && h[0] >= n * 4 && h[6] >= n * 4;
    };
    for(let x = 0; x < size; x++){
      if(col(x, y) === runColor){
        runLen++;
        if(runLen === 5) score += 3; else if(runLen > 5) score++;
      }else{
        finderPenaltyAddHistory(runLen, hist);
        if(!runColor){
          if(hasFinderLikePattern(hist)) score += 40;
        }
        runColor = col(x, y);
        runLen = 1;
      }
    }
    for(let k = 0; k < 2; k++){
      finderPenaltyAddHistory(runLen, hist);
      runLen = 0;
      finderPenaltyAddHistory(runLen, hist);
      runColor = k === 1;
      if(k === 1) runLen = size;
    }
  }
  for(let x = 0; x < size; x++){
    let runColor = false, runLen = 0, hist = [0,0,0,0,0,0,0];
    for(let y = 0; y < size; y++){
      if(col(x, y) === runColor){
        runLen++;
        if(runLen === 5) score += 3; else if(runLen > 5) score++;
      }else{
        if(hist[0] === 0) hist[0] = runLen + size; else { hist.pop(); hist.unshift(runLen); }
        const h = hist;
        const n = h[1];
        if(!runColor && n > 0 && h[2] === n && h[3] === n * 3 && h[4] === n && h[5] === n && h[0] >= n * 4 && h[6] >= n * 4) score += 40;
        runColor = col(x, y);
        runLen = 1;
      }
    }
  }
  for(let y = 0; y < size - 1; y++){
    for(let x = 0; x < size - 1; x++){
      const c = col(x, y);
      if(c === col(x + 1, y) && c === col(x, y + 1) && c === col(x + 1, y + 1)) score += 3;
    }
  }
  let dark = 0;
  for(let y = 0; y < size; y++) for(let x = 0; x < size; x++) if(col(x, y)) dark++;
  const total = size * size;
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  score += Math.max(0, k) * 10;
  return score;
}

function buildCodewords(bytes, ver){
  const bb = new BitBuffer();
  bb.push(4, 4);
  bb.push(bytes.length, ver < 10 ? 8 : 16);
  for(const b of bytes) bb.push(b, 8);
  const cap = getNumDataCodewords(ver) * 8;
  bb.push(0, Math.min(4, cap - bb.bits.length));
  while(bb.bits.length % 8 !== 0) bb.push(0, 1);
  for(let padByte = 0xEC; bb.bits.length < cap; padByte ^= 0xEC ^ 0x11) bb.push(padByte, 8);
  const dataBytes = new Array(cap / 8).fill(0);
  for(let i = 0; i < bb.bits.length; i++) dataBytes[i >>> 3] |= bb.bits[i] << (7 - (i & 7));

  const numBlocks = NUM_BLOCKS_L[ver - 1];
  const blockEccLen = ECC_PER_BLOCK_L[ver - 1];
  const rawCodewords = Math.floor(getNumRawDataModules(ver) / 8);
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const shortBlockDataLen = Math.floor(rawCodewords / numBlocks) - blockEccLen;
  const divisor = rsDivisor(blockEccLen);
  const blocks = [];
  let k = 0;
  for(let i = 0; i < numBlocks; i++){
    const datLen = shortBlockDataLen + (i < numShortBlocks ? 0 : 1);
    const dat = dataBytes.slice(k, k + datLen);
    k += datLen;
    const ecc = rsRemainder(dat, divisor);
    blocks.push({dat, ecc});
  }
  const out = [];
  const maxDat = shortBlockDataLen + (numShortBlocks < numBlocks ? 1 : 0);
  for(let i = 0; i < maxDat; i++){
    for(let j = 0; j < blocks.length; j++) if(i < blocks[j].dat.length) out.push(blocks[j].dat[i]);
  }
  for(let i = 0; i < blockEccLen; i++){
    for(const blk of blocks) out.push(blk.ecc[i]);
  }
  return {out, dataBytes, blocks, numBlocks, blockEccLen, shortBlockDataLen, numShortBlocks, rawCodewords};
}

function makeQr(text){
  const bytes = Array.from(new TextEncoder().encode(String(text)));
  let ver = 1;
  while(ver <= 20){
    const capBytes = getNumDataCodewords(ver) - (ver < 10 ? 2 : 3);
    if(bytes.length <= capBytes) break;
    ver++;
  }
  if(ver > 20) throw new Error('QR payload too long');
  const cw = buildCodewords(bytes, ver);
  const size = ver * 4 + 17;
  const m = makeMatrix(size);
  for(let i = 0; i < size; i++){ setFunc(m, 6, i, i % 2 === 0); setFunc(m, i, 6, i % 2 === 0); }
  drawFinder(m, 3, 3);
  drawFinder(m, size - 4, 3);
  drawFinder(m, 3, size - 4);
  const pos = ALIGN_POS[ver - 1];
  for(let i = 0; i < pos.length; i++){
    for(let j = 0; j < pos.length; j++){
      if((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) continue;
      drawAlign(m, pos[i], pos[j]);
    }
  }
  drawFormatBits(m, 0);
  drawVersion(m, ver);

  const totalBits = cw.rawCodewords * 8;
  let bitIdx = 0;
  for(let right = size - 1; right >= 1; right -= 2){
    if(right === 6) right = 5;
    for(let vert = 0; vert < size; vert++){
      for(let j = 0; j < 2; j++){
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if(!m.isFunction[y][x] && bitIdx < totalBits){
          m.modules[y][x] = getBit(cw.out[bitIdx >>> 3], 7 - (bitIdx & 7));
          bitIdx++;
        }
      }
    }
  }
  let bestMask = 0, bestPenalty = Infinity;
  for(let mask = 0; mask < 8; mask++){
    for(let y = 0; y < size; y++) for(let x = 0; x < size; x++) if(!m.isFunction[y][x] && maskBit(mask, x, y)) m.modules[y][x] = !m.modules[y][x];
    drawFormatBits(m, mask);
    const pen = penaltyScore(m);
    if(pen < bestPenalty){ bestPenalty = pen; bestMask = mask; }
    for(let y = 0; y < size; y++) for(let x = 0; x < size; x++) if(!m.isFunction[y][x] && maskBit(mask, x, y)) m.modules[y][x] = !m.modules[y][x];
  }
  for(let y = 0; y < size; y++) for(let x = 0; x < size; x++) if(!m.isFunction[y][x] && maskBit(bestMask, x, y)) m.modules[y][x] = !m.modules[y][x];
  drawFormatBits(m, bestMask);
  return {size, modules:m.modules, isFunction:m.isFunction, version:ver, mask:bestMask, penalty:bestPenalty};
}

function decodeMatrixToText(qr){
  const size = qr.size, ver = qr.version, mask = qr.mask;
  const readBit = (x, y) => (qr.isFunction[y][x] ? false : (qr.modules[y][x] !== maskBit(mask, x, y)));
  const bits = [];
  for(let right = size - 1; right >= 1; right -= 2){
    if(right === 6) right = 5;
    for(let vert = 0; vert < size; vert++){
      for(let j = 0; j < 2; j++){
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if(!qr.isFunction[y][x]) bits.push(readBit(x, y) ? 1 : 0);
      }
    }
  }
  const rawLen = Math.floor(getNumRawDataModules(ver) / 8);
  const rawBytes = [];
  for(let i = 0; i < rawLen; i++){
    let b = 0;
    for(let k = 0; k < 8; k++) b = (b << 1) | (bits[i * 8 + k] || 0);
    rawBytes.push(b);
  }
  const numBlocks = NUM_BLOCKS_L[ver - 1];
  const blockEccLen = ECC_PER_BLOCK_L[ver - 1];
  const numShortBlocks = numBlocks - (rawLen % numBlocks);
  const shortDataLen = Math.floor(rawLen / numBlocks) - blockEccLen;
  const maxDat = shortDataLen + (numShortBlocks < numBlocks ? 1 : 0);
  const blks = Array.from({length:numBlocks}, (_, j) => ({dat:[], ecc:[], len: shortDataLen + (j < numShortBlocks ? 0 : 1)}));
  let p = 0;
  for(let i = 0; i < maxDat; i++){
    for(let j = 0; j < numBlocks; j++) if(i < blks[j].len) blks[j].dat.push(rawBytes[p++]);
  }
  for(let i = 0; i < blockEccLen; i++){
    for(let j = 0; j < numBlocks; j++) blks[j].ecc.push(rawBytes[p++]);
  }
  const allData = [];
  for(const b of blks){
    const cw = b.dat.concat(b.ecc);
    for(let i = 0; i < blockEccLen; i++){
      if(polyEval(cw, GF_EXP[i]) !== 0) return {ok:false, error:'RS syndrome non-zero at block'};
    }
    allData.push(...b.dat);
  }
  let off = 0;
  const readBits = n => {
    let v = 0;
    for(let i = 0; i < n; i++) v = (v << 1) | ((allData[off >>> 3] >>> (7 - (off & 7))) & 1), off++;
    return v;
  };
  const mode = readBits(4);
  if(mode !== 4) return {ok:false, error:'unexpected mode ' + mode};
  const len = readBits(ver < 10 ? 8 : 16);
  const outBytes = [];
  for(let i = 0; i < len; i++) outBytes.push(readBits(8));
  return {ok:true, text:new TextDecoder().decode(new Uint8Array(outBytes))};
}

function selfTest(){
  const samples = [
    '尘缘问道 · 自由探索 QR 自测 12345',
    'CY5Q|ab12cd|1/3|deadbeef|' + 'AbCdEf012_-'.repeat(18),
    'CY5Q|zz99xx|2/3|cafebabe|' + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'.repeat(3)
  ];
  const results = [];
  for(const s of samples){
    const qr = makeQr(s);
    const back = decodeMatrixToText(qr);
    results.push({version:qr.version, mask:qr.mask, size:qr.size, ok:back.ok && back.text === s});
    if(!back.ok || back.text !== s) return {ok:false, results};
  }
  return {ok:true, results};
}

function crc32(str){
  const bytes = new TextEncoder().encode(String(str));
  let crc = 0xFFFFFFFF;
  for(const b of bytes){
    crc ^= b;
    for(let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xEDB88320 & (-(crc & 1)));
  }
  return ((crc ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, '0');
}
function fnv1a(str, seed){
  let h = seed >>> 0;
  for(let i = 0; i < str.length; i++){
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function stableStringify(v){
  if(v === null || typeof v !== 'object') return JSON.stringify(v);
  if(v._v34Importing !== undefined) { v = Object.assign({}, v); delete v._v34Importing; }
  if(Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  const keys = Object.keys(v).filter(k => v[k] !== undefined).sort();
  return '{' + keys.map(k => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
}
function canonicalHash(input){
  const src = input || (typeof state !== 'undefined' ? state : {});
  let raw = JSON.parse(JSON.stringify(src));
  const stripVolatile = o => {
    if(!o || typeof o !== 'object') return;
    delete o.lastSaved;
    delete o.lastRefreshEnergy;
    delete o._v34Importing;
    if(Array.isArray(o)) o.forEach(stripVolatile);
    else Object.values(o).forEach(stripVolatile);
  };
  stripVolatile(raw);
  let norm = raw;
  try {
    if(typeof createDefaultState === 'function' && typeof safeMerge === 'function'){
      norm = safeMerge(createDefaultState(), raw);
      if(typeof V3 !== 'undefined' && V3.v31 && typeof V3.v31.mergeV31Fields === 'function') V3.v31.mergeV31Fields(norm);
      if(typeof mergeV32Fields === 'function') mergeV32Fields(norm);
    }
  } catch(_){}
  stripVolatile(norm);
  const s = stableStringify(norm);
  const h1 = fnv1a(s, 0x811C9DC5).toString(16).padStart(8, '0');
  const h2 = fnv1a(s, 0x9E3779B9).toString(16).padStart(8, '0');
  return h1 + h2;
}

function bytesToB64Url(bytes){
  let bin = '';
  for(let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64UrlToBytes(str){
  const b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pipeBytes(bytes, StreamCtor){
  const cs = new StreamCtor();
  const writer = cs.writable.getWriter();
  writer.write(bytes);
  writer.close();
  const buf = await new Response(cs.readable).arrayBuffer();
  return new Uint8Array(buf);
}
async function compressState(str){
  const utf8 = new TextEncoder().encode(str);
  if(typeof CompressionStream === 'function'){
    try {
      const z = await pipeBytes(utf8, CompressionStream.bind(null, 'deflate-raw'));
      return 'Z' + bytesToB64Url(z);
    } catch(_){}
  }
  return 'R' + bytesToB64Url(utf8);
}
async function decompressPayload(payload){
  const mode = payload[0];
  const bytes = b64UrlToBytes(payload.slice(1));
  let out = bytes;
  if(mode === 'Z' && typeof DecompressionStream === 'function'){
    out = await pipeBytes(bytes, DecompressionStream.bind(null, 'deflate-raw'));
  }
  return new TextDecoder().decode(out);
}

const CHUNK_LEN = 180;
async function encodeChunks(){
  const plain = JSON.stringify(state);
  const hash = canonicalHash(state);
  const payload = 'Q1.' + (await compressState(plain));
  const total = Math.max(1, Math.ceil(payload.length / CHUNK_LEN));
  const sid = Math.floor(Math.random() * 2176782336).toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const cleanSid = sid.replace(/[^A-Za-z0-9]/g, '').slice(0, 8).padEnd(8, 'a');
  const chunks = [];
  for(let i = 0; i < total; i++){
    const part = payload.slice(i * CHUNK_LEN, (i + 1) * CHUNK_LEN);
    chunks.push('CY5Q|' + cleanSid + '|' + (i + 1) + '/' + total + '|' + crc32(part) + '|' + part);
  }
  return {chunks, sid:cleanSid, hash};
}

const sets = new Map();
let restoring = false;
function notifyProgress(info){
  const el = document.getElementById('v5qrProgress');
  if(el && info) el.textContent = info;
  const bar = document.getElementById('v5qrProgressBar');
  if(bar && info){
    const m = String(info).match(/(\d+)\s*\/\s*(\d+)/);
    if(m) bar.style.width = Math.round(Number(m[1]) / Math.max(1, Number(m[2])) * 100) + '%';
  }
}
async function ingestText(text){
  const raw = String(text || '');
  const re = /CY5Q\|([A-Za-z0-9]{1,16})\|(\d+)\/(\d+)\|([0-9a-f]{8})\|([A-Za-z0-9_.-]+)/g;
  let m, added = 0, lastSet = null;
  while((m = re.exec(raw))){
    const sid = m[1], idx = Number(m[2]), total = Number(m[3]), crc = m[4], chunk = m[5];
    if(idx < 1 || idx > total || total < 1 || total > 2000) continue;
    if(crc32(chunk) !== crc) continue;
    let set = sets.get(sid);
    if(!set){ set = {sid, total, chunks:new Map()}; sets.set(sid, set); }
    set.chunks.set(idx, chunk);
    added++;
    lastSet = set;
  }
  if(lastSet){
    notifyProgress('已收集 ' + lastSet.chunks.size + ' / ' + lastSet.total + ' 块' + (lastSet.chunks.size < lastSet.total ? '（继续对准屏幕即可）' : ''));
    if(lastSet.chunks.size === lastSet.total && !restoring){
      restoring = true;
      try {
        let full = '';
        for(let i = 1; i <= lastSet.total; i++) full += lastSet.chunks.get(i);
        if(full.slice(0, 3) !== 'Q1.'){
          notifyProgress('分块头校验失败，请重新扫描');
          restoring = false;
          return {ok:false, got:lastSet.chunks.size, total:lastSet.total, text:'分块头损坏'};
        }
        const jsonStr = await decompressPayload(full.slice(3));
        const data = JSON.parse(jsonStr);
        stopCamera();
        stopRotate();
        const srcHash = canonicalHash(data);
        if(window.V321 && typeof window.V321.writeCurrentBackup === 'function') window.V321.writeCurrentBackup();
        try { localStorage.setItem('cy_v5_last_backup', JSON.stringify(state)); } catch(_){}
        window.performImport(data);
        const afterHash = canonicalHash(state);
        window.__v5qrLastImportHash = afterHash;
        window.__v5qrExpectedHash = srcHash;
        sets.delete(lastSet.sid);
        const ok = afterHash === srcHash;
        notifyProgress(ok ? ('扫码搬家成功！整档哈希一致（' + afterHash.slice(0, 8) + '）') : '存档已导入（哈希校验存在差异，可在设置中恢复备份）');
        try { toast(ok ? '扫码搬家成功：整档已恢复' : '存档已恢复'); } catch(_){}
        closeModalSoonIfOnOnboarding();
        return {ok:true, complete:true, hashMatch:ok, hash:afterHash, expectedHash:srcHash, got:lastSet.total, total:lastSet.total};
      } catch(err){
        notifyProgress('恢复失败：' + String(err && err.message || err));
        return {ok:false, got:lastSet.chunks.size, total:lastSet.total, text:String(err && err.message || err)};
      } finally {
        restoring = false;
      }
    }
  }
  return {ok:true, added, got:lastSet ? lastSet.chunks.size : 0, total:lastSet ? lastSet.total : 0, complete:false};
}
function closeModalSoonIfOnOnboarding(){
  try {
    if(document.querySelector('#modalRoot .modal-sheet.onboarding')) closeModal();
  } catch(_){}
}

function drawQrToCanvas(canvas, qr){
  const quiet = 4;
  const scale = Math.max(3, Math.floor(300 / (qr.size + quiet * 2)));
  const px = (qr.size + quiet * 2) * scale;
  canvas.width = px; canvas.height = px;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, px, px);
  ctx.fillStyle = '#141414';
  for(let y = 0; y < qr.size; y++){
    for(let x = 0; x < qr.size; x++){
      if(qr.modules[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
    }
  }
}

let session = {chunks:[], idx:0, timer:null, paused:false};
let camState = {stream:null, timer:null, detector:null};
function stopRotate(){
  if(session.timer){ clearInterval(session.timer); session.timer = null; }
}
function stopCamera(){
  stopRotate();
  if(camState.timer){ clearInterval(camState.timer); camState.timer = null; }
  if(camState.stream){ try { camState.stream.getTracks().forEach(t => t.stop()); } catch(_){} camState.stream = null; }
}
function renderQrFrame(){
  const canvas = document.getElementById('v5qrCanvas');
  if(!canvas || !session.chunks.length) return;
  const text = session.chunks[session.idx];
  try {
    const qr = makeQr(text);
    drawQrToCanvas(canvas, qr);
    const label = document.getElementById('v5qrCounter');
    if(label) label.textContent = '第 ' + (session.idx + 1) + ' / ' + session.chunks.length + ' 张' + (session.paused ? '（已暂停）' : ' · 自动轮播');
  } catch(err){
    const label = document.getElementById('v5qrCounter');
    if(label) label.textContent = '二维码绘制失败：' + String(err.message || err);
  }
}
async function openQrSendModal(){
  stopCamera();
  if(typeof closeModal === 'function') { try { closeModal(); } catch(_){} }
  openModal('<div class="modal-head"><h2>扫码转移本世 · 零联网</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">' +
    '<div class="callout" style="font-size:12px;line-height:1.7">旧手机保持此页面常亮，新手机打开「扫码搬家 / 扫码接收存档」对准连续扫描即可。全程只在本机屏幕与摄像头之间传递，不联网、不上传。</div>' +
    '<div style="text-align:center;background:#fff;border:1px solid #e5dccb;border-radius:14px;padding:14px;margin-top:10px">' +
      '<canvas id="v5qrCanvas" style="max-width:100%;height:auto;display:block;margin:0 auto"></canvas>' +
      '<div id="v5qrCounter" style="margin-top:8px;font-size:13px;font-weight:700;color:#8c3327">正在压缩存档…</div>' +
      '<div class="row" style="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap">' +
        '<button class="btn sm soft" data-v5qract="prev">上一张</button>' +
        '<button class="btn sm primary" data-v5qract="togglePause" id="v5qrPauseBtn">暂停 / 继续</button>' +
        '<button class="btn sm soft" data-v5qract="next">下一张</button>' +
      '</div>' +
    '</div>' +
    '<div class="v5plus-card" style="margin-top:10px;background:#fffdf9;border:1px solid #e5dccb;border-radius:12px;padding:10px">' +
      '<div style="font-size:12px;font-weight:700;margin-bottom:6px">手动备用：全部分块码（可复制发到另一台手机）</div>' +
      '<textarea id="v5qrAllChunks" readonly style="width:100%;height:110px;font-size:11px;box-sizing:border-box;border:1px solid #ddd3c3;border-radius:8px;padding:6px"></textarea>' +
      '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm primary" data-v5qract="copyAll">复制全部分块码</button><button class="btn sm soft" data-v5qract="downloadTxt">下载分块码 .txt</button></div>' +
    '</div></div>', false);
  try {
    const enc = await encodeChunks();
    session.chunks = enc.chunks;
    session.idx = 0; session.paused = false;
    const ta = document.getElementById('v5qrAllChunks');
    if(ta) ta.value = enc.chunks.join('\n');
    renderQrFrame();
    session.timer = setInterval(() => {
      if(session.paused || !session.chunks.length) return;
      if(!document.getElementById('v5qrCanvas')){ stopRotate(); return; }
      session.idx = (session.idx + 1) % session.chunks.length;
      renderQrFrame();
    }, 750);
  } catch(err){
    const c = document.getElementById('v5qrCounter');
    if(c) c.textContent = '生成失败：' + String(err.message || err);
  }
}

async function detectBarcodeSupport(){
  if(typeof window.BarcodeDetector !== 'function') return false;
  try {
    if(typeof window.BarcodeDetector.getSupportedFormats === 'function'){
      const fmts = await window.BarcodeDetector.getSupportedFormats();
      return Array.isArray(fmts) && fmts.indexOf('qr_code') >= 0;
    }
    return true;
  } catch(_){ return false; }
}
async function openQrRecvModal(){
  stopCamera();
  try { closeModal(); } catch(_){}
  openModal('<div class="modal-head"><h2>扫码接收存档 · 离线恢复</h2><button class="icon-btn" data-close="1">✕</button></div><div class="modal-body">' +
    '<div id="v5qrCapBox" class="callout" style="font-size:12px;line-height:1.7">正在检测设备扫码能力…</div>' +
    '<div id="v5qrCamBox" style="margin-top:10px;display:none">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn primary" id="v5qrStartCam" data-v5qract="startCam">打开摄像头扫码</button>' +
        '<button class="btn soft" id="v5qrPickImgBtn" data-v5qract="pickImage">相册图片识别</button>' +
        '<input type="file" id="v5qrImgInput" accept="image/*" style="display:none">' +
      '</div>' +
      '<video id="v5qrVideo" playsinline muted autoplay style="width:100%;max-height:240px;background:#1d1a16;border-radius:12px;margin-top:10px;display:none"></video>' +
    '</div>' +
    '<div style="margin-top:12px;background:#fffdf9;border:1px solid #e5dccb;border-radius:12px;padding:10px">' +
      '<div style="font-size:12px;font-weight:700;margin-bottom:6px" id="v5qrPasteTitle">手动粘贴分块码（任何手机都能用）</div>' +
      '<textarea id="v5qrPasteBox" placeholder="把旧手机「复制全部分块码」得到的文字粘贴到这里，可乱序、可一次粘贴全部，支持分段多次粘贴，凑齐后自动恢复…" style="width:100%;height:120px;font-size:11px;box-sizing:border-box;border:1px solid #ddd3c3;border-radius:8px;padding:6px"></textarea>' +
      '<button class="btn primary block" style="margin-top:8px;width:100%" data-v5qract="parsePaste">解析粘贴的分块码</button>' +
    '</div>' +
    '<div style="margin-top:10px;padding:9px 11px;background:#efe9dc;border-radius:10px;font-size:12px;font-weight:700;color:#5d4b2b">' +
      '<div id="v5qrProgress">尚未收到分块（支持多次粘贴累积合并）</div>' +
      '<div style="height:5px;background:#ddd3c3;border-radius:4px;margin-top:6px;overflow:hidden"><i id="v5qrProgressBar" style="display:block;height:100%;width:0;background:#a83a2c;transition:width .2s"></i></div>' +
    '</div>' +
  '</div>', false);

  const supported = await detectBarcodeSupport();
  if(!document.getElementById('v5qrCapBox')) return;
  const capBox = document.getElementById('v5qrCapBox');
  const camBox = document.getElementById('v5qrCamBox');
  const pasteTitle = document.getElementById('v5qrPasteTitle');
  if(supported){
    capBox.innerHTML = '<b>本机支持离线扫码识别（BarcodeDetector）</b><br>点击下方「打开摄像头扫码」对准旧手机屏幕，或从相册选取二维码截图。不支持摄像头的环境下也可直接用下方粘贴框。';
    camBox.style.display = 'block';
    if(pasteTitle) pasteTitle.textContent = '备用方式：手动粘贴分块码';
    const video = document.getElementById('v5qrVideo');
    try {
      camState.detector = new window.BarcodeDetector({formats:['qr_code']});
    } catch(_){ camState.detector = new window.BarcodeDetector(); }
    const input = document.getElementById('v5qrImgInput');
    if(input) input.addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0];
      if(!f || !camState.detector) return;
      try {
        let bmp;
        if(typeof createImageBitmap === 'function') bmp = await createImageBitmap(f);
        else {
          bmp = await new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = rej; img.src = URL.createObjectURL(f); });
        }
        const codes = await camState.detector.detect(bmp);
        let any = false;
        for(const c of codes){ if(c.rawValue){ any = true; await ingestText(c.rawValue); } }
        if(!any) notifyProgress('未在这张图片里识别到二维码，换一张更清晰或更完整的截图试试');
      } catch(err){ notifyProgress('相册识别失败：' + String(err.message || err)); }
    });
    const startBtn = document.getElementById('v5qrStartCam');
    if(startBtn) startBtn.addEventListener('click', async () => {
      try {
        if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ notifyProgress('浏览器未开放摄像头接口，请用相册或粘贴方式'); return; }
        const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
        camState.stream = stream;
        if(video){ video.srcObject = stream; video.style.display = 'block'; await video.play().catch(()=>{}); }
        startBtn.textContent = '摄像头扫描中（再次点击停止）';
        startBtn.onclick = () => { stopCamera(); if(video) video.style.display = 'none'; startBtn.textContent = '打开摄像头扫码'; };
        camState.timer = setInterval(async () => {
          if(!camState.detector || !video || video.readyState < 2) return;
          try {
            const codes = await camState.detector.detect(video);
            for(const c of codes){ if(c.rawValue) await ingestText(c.rawValue); }
          } catch(_){}
        }, 320);
      } catch(err){ notifyProgress('无法打开摄像头（' + String(err.name || err.message || err) + '），请改用相册图片识别或下方手动粘贴。'); }
    });
  } else {
    capBox.innerHTML = '<b style="color:#9b2c20">当前浏览器不支持摄像头扫码识别（BarcodeDetector 不可用）</b><br>请点击旧手机的「复制全部分块码」，粘贴到下方文本框即可离线恢复，全程无需联网、无需摄像头权限。';
    camBox.style.display = 'none';
    if(pasteTitle) pasteTitle.textContent = '手动粘贴分块码（当前唯一可用方式）';
  }
  const box = document.getElementById('v5qrPasteBox');
  if(box) box.addEventListener('input', () => {
    const v = box.value;
    if(v.indexOf('CY5Q|') >= 0) ingestText(v).then(res => { if(res && res.complete) box.value = ''; });
  });
}

function handleQrAction(act){
  if(act === 'prev'){ session.paused = true; session.idx = (session.idx - 1 + session.chunks.length) % Math.max(1, session.chunks.length); renderQrFrame(); }
  else if(act === 'next'){ session.paused = true; session.idx = (session.idx + 1) % Math.max(1, session.chunks.length); renderQrFrame(); }
  else if(act === 'togglePause'){ session.paused = !session.paused; renderQrFrame(); }
  else if(act === 'copyAll'){
    const ta = document.getElementById('v5qrAllChunks');
    const txt = (ta && ta.value) || session.chunks.join('\n');
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(() => { try { toast('分块码已全部复制，可粘贴发送到新手机'); } catch(_){} }).catch(() => fallbackCopy(ta, txt));
    } else fallbackCopy(ta, txt);
  } else if(act === 'downloadTxt'){
    const txt = session.chunks.join('\n');
    try {
      const blob = new Blob([txt], {type:'text/plain;charset=utf-8'});
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u; a.download = '尘缘问道_扫码分块码_' + (state.name || '存档') + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    } catch(_){}
  } else if(act === 'parsePaste'){
    const box = document.getElementById('v5qrPasteBox');
    ingestText(box ? box.value : '');
  } else if(act === 'pickImage'){
    const inp = document.getElementById('v5qrImgInput');
    if(inp) inp.click();
  }
}
function fallbackCopy(ta, txt){
  try {
    if(ta){ ta.focus(); ta.select(); document.execCommand('copy'); }
  } catch(_){}
  try { toast('已尝试复制（若无权限请长按文本框手动复制）'); } catch(_){}
}

function registerEvents(){
  if(window.V5Kernel && window.V5Kernel.registerClick){
    window.V5Kernel.registerClick(ev => {
      const t = ev.target;
      if(!t || !t.closest) return;
      const qrBtn = t.closest('[data-v5qr]');
      if(qrBtn){
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        if(qrBtn.dataset.v5qr === 'send') openQrSendModal();
        else if(qrBtn.dataset.v5qr === 'recv') openQrRecvModal();
        return;
      }
      const actBtn = t.closest('[data-v5qract]');
      if(actBtn){
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        handleQrAction(actBtn.dataset.v5qract);
      }
    });
  }
  document.addEventListener('click', ev => {
    const t = ev.target;
    if(t && t.closest && (t.closest('[data-close]') || t.closest('.modal-backdrop'))){
      setTimeout(stopCamera, 30);
    }
  }, true);
  window.addEventListener('keydown', ev => {
    if(ev.key === 'Escape') setTimeout(stopCamera, 30);
  }, true);
  const prevClose = window.closeModal;
  if(typeof prevClose === 'function' && !prevClose.__v5QrWrapped){
    const wrapped = function(){
      stopCamera();
      return prevClose.apply(this, arguments);
    };
    wrapped.__v5QrWrapped = true;
    window.closeModal = wrapped;
    try { closeModal = wrapped; } catch(_){}
  }
}

window.V5Qr = {
  version:'5.3.0',
  makeQr,
  decodeMatrixToText,
  selfTest,
  crc32,
  canonicalHash,
  stableStringify,
  encodeChunks,
  decompressPayload,
  ingestText,
  openSend:openQrSendModal,
  openRecv:openQrRecvModal,
  stopCamera,
  detectBarcodeSupport
};
registerEvents();
})();
