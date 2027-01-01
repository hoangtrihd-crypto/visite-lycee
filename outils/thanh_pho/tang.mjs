// Chiều cao tầng của nhà chưa đo : đoán theo loại nhà (nhà cũ thấp, cửa hàng mới và nhà to cao), mỗi nhà một khác nhưng chạy lại vẫn ra đúng số cũ.
// Nhà đã có « cao » hoặc « t1.cao » (đo trên ảnh) giữ nguyên số đo của tầng 1.  node tang.mjs <v37> : áp dụng cho phố Hai Bà Trưng (hai phố kia gọi từ day_pho.mjs)
import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const hat = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }, tron = v => Math.round(v * 20) / 20;
export function caoTheoLoai(ds, ma) {   // ds : các nhà theo thứ tự dọc phố ; ma(N) : mã nhà
  let truoc = 0; for (const N of ds) {
    const t = N.t || 1, T1 = N.t1 || {}, co = N.cao || []; if (co.length < t) {
      const R = hat(ma(N)), so = (a, b) => a + (b - a) * R(), moi = /^(alu|da|kinh)$/.test(T1.op?.[0]) || (N.l || []).some(F => F.k === 'kinh'), cu = !moi && ((N.cu ?? .3) >= .45 || /ngoi|fibro/.test(N.mai?.k)), to = moi && (t >= 6 || (N.rong || 0) >= 9);
      let h = T1.cao || (to ? so(4.6, 5.5) : moi ? (t >= 4 ? so(4.2, 5) : so(3.8, 4.6)) : t === 1 ? so(3, 3.5) : cu ? so(3.1, 3.8) : so(3.5, 4.2));
      if (!T1.cao) { if (Math.abs(h - truoc) < .15) h += h < truoc ? -.2 : .2; h = Math.max(h, 2.35 + Math.min(1.5, T1.bien?.cao || 0)); }   // hai nhà cạnh nhau không bằng chằn chặn ; đủ chỗ cho cửa và biển
      const tren = cu ? so(2.95, 3.35) : moi ? so(3.2, 3.7) : so(3.15, 3.6), dinh = so(0, .35);
      N.cao = Array.from({ length: t }, (_, i) => co[i] || tron(i ? tren - (i === t - 1 && t > 2 ? dinh : 0) : h));
    }
    truoc = N.cao[0];
  }
}
// Hai nhà cạnh nhau không được có sàn hay mái bằng nhau (nhìn thẳng tắp, không tự nhiên) : lệch ít nhất 12 cm, trong phạm vi sai số 20 %. uoc : số đo bằng mắt, thêm sai khác ± 4 % cho mỗi tầng.
// Biển và mái che đặt theo cao độ (bia, bam, t1.mai) dời theo sàn.  Chạy lại trên kết quả của chính nó thì không đổi gì.
export function soLe(ds, ma, uoc) {
  let F0 = null, sua = 0; for (const N of ds) {
    const c0 = N.cao, c = [...c0], R = hat('le' + ma(N)), cong = q => q.reduce((o, v) => [...o, o.at(-1) + v], [0]);
    const thap = 2.35 + Math.min(1.5, N.t1?.bien?.cao || 0), bien_ = i => i ? [Math.max(2.3, c0[i] * .85), c0[i] * 1.15] : [Math.max(Math.min(c0[0], thap), c0[0] * .85), c0[0] * 1.15];
    if (uoc) c.forEach((v, i) => { const [a, b] = bien_(i); c[i] = tron(Math.min(b, Math.max(a, v * (.96 + .08 * R())))); });
    if (F0) for (let i = 0; i < Math.min(c.length, F0.length - 1); i++) {
      const lech = () => cong(c)[i + 1] - F0[i + 1]; if (Math.abs(lech()) >= .12) continue;
      const k = tron(.15 + .15 * R()), [a, b] = bien_(i), x = lech(), z = c[i], ch = (x || R() - .5) < 0 ? -1 : 1;
      for (const h of [ch, -ch]) { c[i] = tron(z - x + h * k); if (c[i] >= a && c[i] <= b) break; c[i] = z; }
    }
    const A = cong(c0), B = cong(c), doi = z => { if (z <= 0) return z; for (let i = 1; i < A.length; i++) if (z <= A[i]) return +(B[i - 1] + (z - A[i - 1]) * (B[i] - B[i - 1]) / (A[i] - A[i - 1])).toFixed(3); return +(z + B.at(-1) - A.at(-1)).toFixed(3); };
    if (c.some((v, i) => v !== c0[i])) {
      sua++; N.cao = c; for (const e of N.bia || []) e.z = e.z.map(doi); for (const e of N.bam || []) e.z = doi(e.z); if (N.t1?.mai?.z) N.t1.mai.z = doi(N.t1.mai.z); if (N.noi) N.noi = N.noi.map(e => [e[0], e[1], doi(e[2]), doi(e[3]), ...e.slice(4)]);   // chỗ lồi lõm đi theo sàn
    }
    F0 = B;
  }
  return sua;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = process.argv[2] + '/nha/hai_ba_trung.json', s = readFileSync(f, 'utf8'), J = JSON.parse(s), n = J.nha.filter(N => !N.cao).length; const ma = N => 'HBT' + (N.ma || N.so); caoTheoLoai(J.nha, ma); const le = soLe(J.nha, ma);
  writeFileSync(f, s.slice(0, s.indexOf('"nha":[') + 8) + J.nha.map(N => JSON.stringify(N)).join(',\n') + '\n]}\n'); console.log('Hai Bà Trưng :', n, 'nhà có chiều cao mới,', le, 'nhà chỉnh cho khác nhà bên cạnh');
}
