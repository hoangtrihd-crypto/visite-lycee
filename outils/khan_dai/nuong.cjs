// NODE_PATH=... MESHOPT=<meshoptimizer/index.js> node outils/khan_dai/nuong.cjs http://127.0.0.1:8123   (máy chủ tĩnh ở gốc kho mã)
// Ra : v37/khan_dai/nguoi.bin (JSON + mảng). Texture dùng chung với khán giả ngồi : v37/khan_gia/nguoi.jpg (bản v34 cũ vẫn ở v34/)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const URL0 = process.argv[2] || 'http://127.0.0.1:8123', RA = path.join(__dirname, '../../v37/khan_dai');
const MUC = [1900, 800];   // số tam giác : gần, vừa
(async () => {
  const { MeshoptSimplifier: S } = await import(process.env.MESHOPT || 'meshoptimizer'); await S.ready;
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.stack));
  await p.goto(URL0 + '/outils/khan_dai/nuong.html'); await p.waitForFunction(() => window.sanSang, null, { timeout: 60000 });
  const K = await p.evaluate(() => nuong()); await b.close(); fs.mkdirSync(RA, { recursive: true });
  const tete = { kieu: [] }, buf = []; let off = 0;
  const them = a => { const u = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - u.length % 4) % 4, o = off; buf.push(u, Buffer.alloc(pad)); off += u.length + pad; return o; };
  for (const k of K) {
    // lưới giảm một lần cho cả bộ quần áo (theo dáng đầu), mọi dáng dùng chung chỉ số, uv
    const n = k.bo.length, P0 = new Float32Array(k.dang[0].pos[0]), uv = k.uv, attr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { attr[i * 3] = uv[i * 2]; attr[i * 3 + 1] = uv[i * 2 + 1]; attr[i * 3 + 2] = k.bo[i]; }
    const L = MUC.map(m => {
      const [ix, err] = S.simplifyWithAttributes(new Uint32Array(k.idx), P0, 3, attr, 3, [1, 1, 1], null, m * 3, 1, []);
      const moi = new Map(), out = new Uint16Array(ix.length); ix.forEach((v, i) => { let j = moi.get(v); if (j === undefined) moi.set(v, j = moi.size); out[i] = j; });
      const cu = [...moi.keys()], nv = cu.length, uvo = new Uint16Array(nv * 2), ao = new Uint8Array(nv);
      cu.forEach((v, j) => { const b3 = k.bo[v]; uvo[j * 2] = Math.round(((b3 % 4) * .25 + Math.min(.999, Math.max(.001, uv[v * 2])) * .25) * 65535); uvo[j * 2 + 1] = Math.round(((b3 >> 2) * .25 + Math.min(.999, Math.max(.001, uv[v * 2 + 1])) * .25) * 65535); ao[j] = k.ao[v]; });
      console.log(k.ten, k.idx.length / 3, '→', out.length / 3, 'đỉnh', nv, 'sai số', err.toFixed(4));
      return { cu, nv, out, o: { n: nv, i: out.length, uv: them(uvo), ao: them(ao), idx: them(out) } };
    });
    for (const d of k.dang) {
      console.log('  ', d.d, JSON.stringify(d.tt));
      tete.kieu.push({ ten: k.ten, trang: k.trang, hay: k.hay, dang: d.d, truoc: d.truoc, muc: L.map(({ cu, nv, out, o }) => {
        // w của khung 1 và 2 = trục cổ (x, z), khung 3 = trọng số đầu (để quay đầu)
        const pos = d.pos.map((q, t) => { const a = new Int16Array(nv * 4); cu.forEach((v, j) => { for (let c = 0; c < 3; c++) a[j * 4 + c] = Math.round(q[v * 3 + c] * 12000); a[j * 4 + 3] = Math.round([0, d.co[0], d.co[1], d.wd[v]][t] * 12000); }); return a; });
        const N = new Map(), q0 = pos[0], kk = j => q0[j * 4] + ',' + q0[j * 4 + 1] + ',' + q0[j * 4 + 2];
        for (let t = 0; t < out.length; t += 3) { const [a, b2, c] = [0, 1, 2].map(e => [...q0.slice(out[t + e] * 4, out[t + e] * 4 + 3)]), u = b2.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]);
          const nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (let e = 0; e < 3; e++) { const s = N.get(kk(out[t + e])) || [0, 0, 0]; nn.forEach((x, i) => s[i] += x); N.set(kk(out[t + e]), s); } }
        const nor = new Int8Array(nv * 4); cu.forEach((_, j) => { const s = N.get(kk(j)) || [0, 1, 0], l = Math.hypot(...s) || 1; for (let c = 0; c < 3; c++) nor[j * 4 + c] = Math.round(s[c] / l * 127); });
        return { ...o, pos: pos.map(them), nor: them(nor) };
      }) });
    }
  }
  let j = Buffer.from(JSON.stringify(tete)); j = Buffer.concat([j, Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32)]);
  const l = Buffer.alloc(4); l.writeUInt32LE(j.length); fs.writeFileSync(path.join(RA, 'nguoi.bin'), Buffer.concat([l, j, ...buf]));
  console.log('nguoi.bin', fs.statSync(path.join(RA, 'nguoi.bin')).size, 'kiểu', tete.kieu.length);
})();
