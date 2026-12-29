// « Mô hình con » của link ca nhạc riêng : đọc gói truong.gz (dong_goi.py), chỉ có những gì nhìn thấy được từ sân.
const G = new URL('../happy-new-year/du_lieu/', document.baseURI).href;
export async function napNho(fetchBin, tien) {
  const gz = typeof DecompressionStream !== 'undefined';
  const sang = fetchBin(G + 'sang.jpg', g => tien('sang', g));
  const z = await fetchBin(G + (gz ? 'truong.gz' : 'truong.bin'), g => tien('map', g));
  const buf = gz ? await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : z;
  const hl = new Uint32Array(buf, 0, 1)[0], T = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), O = 4 + hl;
  const LOAI = { float32: Float32Array, int32: Int32Array, uint16: Uint16Array, int8: Int8Array };
  T.m = {};
  for (const [k, { o, n, t }] of Object.entries(T.phan)) {   // byte cùng hạng đứng cạnh nhau : xếp lại
    const A = LOAI[t], b = A.BYTES_PER_ELEMENT, v = new Uint8Array(buf, O + o, n * b), r = new Uint8Array(n * b);
    for (let j = 0; j < b; j++) for (let i = 0, p = j * n; i < n; i++) r[i * b + j] = v[p + i];
    T.m[k] = new A(r.buffer);
  }
  const anh = f => fetchBin(G + f, g => tien(f, g)).then(b => createImageBitmap(new Blob([b])));
  const [bang, kinh, s] = await Promise.all([Promise.all(T.bang.map(async b => ({ ...b, im: await anh(b.f) }))),
    Promise.all([...new Map(T.khoi.filter(k => k.s).map(k => [k.s.tex, k.s.anh]))].map(async ([t, f]) => [t, await anh(f)])), sang]);
  T.bang = bang; T.kinh = Object.fromEntries(kinh); T.sang = s;
  const cham = new Uint8Array(T.m.chamI.byteLength + T.m.chamP.byteLength); cham.set(new Uint8Array(T.m.chamI.buffer)); cham.set(new Uint8Array(T.m.chamP.buffer), T.m.chamI.byteLength); T.chamBuf = cham.buffer;
  T.meta = { textures: {}, groups: [], lodc: T.tam, north: T.north, entities: T.entities, lightmap: T.lightmap, collision: { offset: 0, count: T.cham.count, planeOffset: T.m.chamI.byteLength, planes: T.cham.planes } };
  return T;
}
// mỗi cỡ ảnh một « tableau de textures », như dungTab() của game.js
export function dungBang(T, THREE, TABLEAUX, renderer, maxAniso) {
  const oc = new OffscreenCanvas(4, 4), cx = oc.getContext('2d', { willReadFrequently: true });
  for (const b of T.bang) { const k = b.w + 'x' + b.h; let t = TABLEAUX.get(k); if (!t) TABLEAUX.set(k, t = { w: b.w, h: b.h, noms: [], lop: [] }); for (let i = 0; i < b.n; i++) { t.noms.push(b.f + i); t.lop.push([b.im, (i % b.cot) * b.w, Math.floor(i / b.cot) * b.h]); } }
  for (const t of TABLEAUX.values()) {
    const { w, h } = t, data = new Uint8Array(w * h * 4 * t.noms.length); oc.width = w; oc.height = h;
    t.lop.forEach(([im, x, y], i) => { cx.clearRect(0, 0, w, h); cx.drawImage(im, x, y, w, h, 0, 0, w, h); data.set(cx.getImageData(0, 0, w, h).data, i * w * h * 4); });
    const tx = new THREE.DataArrayTexture(data, w, h, t.noms.length); tx.format = THREE.RGBAFormat; tx.type = THREE.UnsignedByteType; tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.anisotropy = Math.min(8, maxAniso); tx.needsUpdate = true;
    tx.onUpdate = () => { tx.image.data = null; }; t.tex = tx; renderer.initTexture(tx); delete t.lop;
  }
  for (const b of T.bang) b.im.close?.();
}
// các khối của trường : giống dungTruong() của game.js, nhưng hình đã xếp sẵn
export function dungKhoi(T, { THREE, TABLEAUX, lmMaterial, matLod, ajouterChunk, CHUNKS, texSeule, bitmaps, nuoc }) {
  const { P, U, L, N, C, E, I } = T.m, MATS = new Map(); let v0 = 0, i0 = 0;
  let w0 = 0; T.nuoc.forEach(n => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(T.m.nuoc.slice(w0 * 3, (w0 += n) * 3), 3)); g.computeBoundingSphere(); nuoc(g); });
  for (const k of T.khoi) {
    const n = k.v, lay = (A, w) => { const r = new A.constructor(n * w); for (let j = 0; j < w; j++) for (let i = 0, p = v0 * w + j * n; i < n; i++) r[i * w + j] = A[p + i]; return r; };
    const geo = new THREE.BufferGeometry(), nn = lay(N, 3), n4 = new Int8Array(n * 4); for (let i = 0; i < n; i++) { n4[i * 4] = nn[i * 3]; n4[i * 4 + 1] = nn[i * 3 + 1]; n4[i * 4 + 2] = nn[i * 3 + 2]; }
    geo.setAttribute('position', new THREE.BufferAttribute(lay(P, 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(lay(U, 2), 2)); geo.setAttribute('lmuv', new THREE.BufferAttribute(lay(L, 2), 2));
    geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(n4, 4), 3, 0, true));
    const ix = n > 65535 ? new Uint32Array(k.i) : new Uint16Array(k.i); for (let i = 0, s = 0; i < k.i; i++) ix[i] = s += I[i0 + i]; geo.setIndex(new THREE.BufferAttribute(ix, 1));
    let mat;
    if (k.s) {
      bitmaps[k.s.tex] ||= T.kinh[k.s.tex]; mat = lmMaterial(texSeule(k.s.tex), k.s.vert); Object.assign(mat, { alphaTest: k.s.alphaTest, side: k.s.side, transparent: k.s.transparent, blending: k.s.blending, opacity: k.s.opacity, depthWrite: k.s.depthWrite });
    } else {
      const [, tb, al, mo] = k.k.split('|'), a = al === '1', m = mo === '1', mk = `${tb}|${al}|${mo}${k.lod ? '|' + k.lod : ''}`;
      geo.setAttribute('couche', new THREE.BufferAttribute(Float32Array.from(C.subarray(v0, v0 + n)), 1));
      if (k.lod) { const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(T.tam[E[v0 + i]], i * 3); geo.setAttribute('centre', new THREE.BufferAttribute(c, 3)); }
      mat = MATS.get(mk);
      if (!mat) {
        mat = lmMaterial(null, m, TABLEAUX.get(tb).tex); if (a) { mat.alphaTest = 0.5; mat.side = THREE.DoubleSide; } if (m) mat.side = THREE.DoubleSide;
        mat.customProgramCacheKey = () => 'tab' + (m ? 'M' : '') + (a ? 'A' : '') + (k.lod || ''); if (k.lod) matLod(mat, k.lod); MATS.set(mk, mat);
      }
    }
    ajouterChunk(geo, mat, k.kind, k.k, k.k); const c = CHUNKS.at(-1); c.dmax = 1e9; if (k.lod) c.lod = k.lod;
    v0 += n; i0 += k.i;
  }
}
