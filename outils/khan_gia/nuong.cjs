// node outils/khan_gia/nuong.cjs <url gốc của kho mã, ví dụ http://127.0.0.1:8123>   (cần : playwright, npm i meshoptimizer ở NODE_PATH)
// Ra : v37/khan_gia/nguoi.bin (JSON + mảng), v37/khan_gia/nguoi.jpg (atlas 2048, 4 × 4 ô : 11 người mẫu). Bản cũ (3 người) vẫn ở v30/, v33/
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const URL0 = process.argv[2] || 'http://127.0.0.1:8123', RA = path.join(__dirname, '../../v37/khan_gia');
const MUC = [1700, 1000];   // số tam giác : hàng đầu, vài hàng sau
(async () => {
  const { MeshoptSimplifier: S } = await import(process.env.MESHOPT || 'meshoptimizer'); await S.ready;
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.stack));
  await p.goto(URL0 + '/outils/khan_gia/nuong.html'); await p.waitForFunction(() => window.sanSang, null, { timeout: 120000 });
  const K = await p.evaluate(() => nuong()), A = await p.evaluate(() => anh());
  const atlas = await p.evaluate(async A => { const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d');
    for (let i = 0; i < A.length; i++) { const im = new Image(); im.src = A[i]; await im.decode(); g.drawImage(im, (i % 4) * 512, (i >> 2) * 512); } return c.toDataURL('image/jpeg', .86); }, A);
  await b.close(); fs.mkdirSync(RA, { recursive: true });
  fs.writeFileSync(path.join(RA, 'nguoi.jpg'), Buffer.from(atlas.split(',')[1], 'base64'));
  const tete = { kieu: [] }, buf = []; let off = 0;
  const them = a => { const u = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - u.length % 4) % 4, o = off; buf.push(u, Buffer.alloc(pad)); off += u.length + pad; return o; };
  for (const k of K) {
    const n = k.bo.length, P0 = new Float32Array(k.pos[0]), uv = new Float32Array(k.uv), attr = new Float32Array(n * 3);
    // atlas : ô của bộ quần áo
    for (let i = 0; i < n; i++) { attr[i * 3] = uv[i * 2]; attr[i * 3 + 1] = uv[i * 2 + 1]; attr[i * 3 + 2] = k.bo[i]; }
    const e = { ten: k.ten, trang: k.trang, muc: [] };
    for (const m of MUC) {
      const [ix, err]   /* không ép « Permissive » : mất đường nối texture, áo thành vằn */ = S.simplifyWithAttributes(new Uint32Array(k.idx), P0, 3, attr, 3, [1, 1, 1], null, m * 3, 1, []);
      const moi = new Map(), out = new Uint16Array(ix.length); ix.forEach((v, i) => { let j = moi.get(v); if (j === undefined) moi.set(v, j = moi.size); out[i] = j; });
      const cu = [...moi.keys()], nv = cu.length, pos = k.pos.map(q => { const a = new Int16Array(nv * 4); cu.forEach((v, j) => { for (let c = 0; c < 3; c++) a[j * 4 + c] = Math.round(q[v * 3 + c] * 12000); }); return a; });
      // pháp tuyến mượt theo vị trí (đỉnh trùng chỗ cộng chung)
      const N = new Map(), kk = j => pos[0].slice(j * 4, j * 4 + 3).join(), P = v => k.pos[0].slice(cu[v] * 3, cu[v] * 3 + 3);
      for (let t = 0; t < out.length; t += 3) { const [a, b2, c] = [P(out[t]), P(out[t + 1]), P(out[t + 2])], u = b2.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]);
        const nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (let q = 0; q < 3; q++) { const s = N.get(kk(out[t + q])) || [0, 0, 0]; nn.forEach((x, i) => s[i] += x); N.set(kk(out[t + q]), s); } }
      const nor = new Int8Array(nv * 4), uvo = new Uint16Array(nv * 2), ao = new Uint8Array(nv);
      cu.forEach((v, j) => { const s = N.get(kk(j)) || [0, 1, 0], l = Math.hypot(...s) || 1; for (let c = 0; c < 3; c++) nor[j * 4 + c] = Math.round(s[c] / l * 127);
        const b3 = k.bo[v]; uvo[j * 2] = Math.round(((b3 % 4) * .25 + Math.min(.999, Math.max(.001, uv[v * 2])) * .25) * 65535); uvo[j * 2 + 1] = Math.round(((b3 >> 2) * .25 + Math.min(.999, Math.max(.001, uv[v * 2 + 1])) * .25) * 65535); ao[j] = k.ao[v]; });
      e.muc.push({ n: nv, i: out.length, pos: pos.map(them), nor: them(nor), uv: them(uvo), ao: them(ao), idx: them(out) });
      console.log(k.ten, 'tam giác', k.idx.length / 3, '→', out.length / 3, 'đỉnh', nv, 'sai số', err.toFixed(4));
    }
    tete.kieu.push(e);
  }
  let j = Buffer.from(JSON.stringify(tete)); j = Buffer.concat([j, Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32)]);
  const l = Buffer.alloc(4); l.writeUInt32LE(j.length); fs.writeFileSync(path.join(RA, 'nguoi.bin'), Buffer.concat([l, j, ...buf]));
  console.log('nguoi.bin', fs.statSync(path.join(RA, 'nguoi.bin')).size, 'nguoi.jpg', fs.statSync(path.join(RA, 'nguoi.jpg')).size);
})();
