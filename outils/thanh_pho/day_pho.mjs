// Dựng một phố hai bên từ bảng nhà : ghi v37/nha/<tep>.json, thêm khối và vỉa hè vào v37/tp/khoi_do.json (chạy lại được, thứ tự các phố tuỳ ý).
// const { mau, bc, …, dung } = await dayPho(V) ; dung({ ten, tep, dau, TRUC, CACH, NHA, VIA })
// TRUC : tim đường ; CACH : tim đường → mặt tiền (đơn vị map), một số hoặc hàm (d, bên), xem matCat ; dau : chữ đầu của mã nhà ; NHA : [bên, mã hoặc số nhà, vách đầu, vách cuối, sâu (m), thông số] ; VIA : { bên: [[từ, đến], …] }
// Bên : W hoặc B = bên trái khi đi theo chiều TRUC, E hoặc N = bên phải.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { caoTheoLoai, soLe } from './tang.mjs';
const GOC_NHA = existsSync(new URL('./goc_nha.json', import.meta.url)) ? JSON.parse(readFileSync(new URL('./goc_nha.json', import.meta.url), 'utf8')) : {};   // nhà góc phố đẩy khỏi đường ngang (goc_nha.py)
const M = 39.37, phia = { W: 1, B: 1, E: -1, N: -1 }, tron = q => q.map(v => +v.toFixed(1));
const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; };
const khung = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))], cham = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];   // khung bao : loại sớm, kết quả không đổi
// mặt cắt ngang đo trên ảnh (mat_cat.json) → hàm CACH của một phố
export function matCat(pho) {
  const C = JSON.parse(readFileSync(new URL('./mat_cat.json', import.meta.url), 'utf8'))[pho], noi = (t, d) => { let i = 0; while (i < t.length - 1 && t[i + 1][0] <= d) i++; const [a, b] = [t[i], t[i + 1]]; return !b || d <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); };
  return (d, ben) => (phia[ben] * noi(C.tim, d) + noi(phia[ben] > 0 ? C.trai : C.phai, d)) * M;
}
export async function dayPho(V) {
  const { mauNha } = await import(pathToFileURL(V + '/nha/mau.js')), doc = f => JSON.parse(readFileSync(V + f, 'utf8'));
  const mau = (k, h, q = {}) => { const { w, ...N } = mauNha(k, h); return { ...N, ...q }; };
  const bc = (lc, lm, k, m, q = {}) => ({ k: 'bc', h: 'thang', ra: .9, lc, lm, cua: { k, n: 2, m }, ...q }), tuong = (k, m, q = {}) => ({ k: 'tuong', cua: { k, n: 2, m, cs: 1 }, ...q }), kinh = (m, kinhm, q = {}) => ({ k: 'kinh', h: 'phang', ra: .35, m, kinhm, ...q });
  const keo = (m, q = {}) => ({ k: 'keo', m, ...q }), cuon = (m = '#a4a8a6', q = {}) => ({ k: 'cuon', m, ...q }), cuaK = (m = '#4a4e52') => ({ k: 'kinh', m }), mo = { k: 'mo', m: '#5a4a42' }, bien = (chu, nen, m, q = {}) => ({ chu, nen, m, font: 'dam', cao: .9, ...q }), bat = (m, m2, ra = 1.4) => ({ k: 'bat', m, ra, ...(m2 ? { soc: 1, m2 } : {}) }), ton = (m, ra = 1.4) => ({ k: 'ton', m, ra });
  const son = m => ['son', m], lap = (n, f) => Array.from({ length: n }, (_, i) => f(i)), deu = (n, q = () => ({})) => lap(n, i => ({ r: 1, ...q(i) }));
  function dung({ ten, tep, dau, TRUC, CACH, NHA, VIA }) {
    const L = []; let tong = 0; for (let i = 0; i + 1 < TRUC.length; i++) { const [a, b] = [TRUC[i], TRUC[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L.push({ a, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], d: tong, l }); tong += l; }
    const doan = d => L.find(e => d <= e.d + e.l) || L.at(-1), tim = d => { const e = doan(d); return e.a.map((v, i) => v + e.u[i] * (d - e.d)); };
    const huong = (d, k = 60) => { const a = tim(Math.max(0, d - k)), b = tim(Math.min(tong, d + k)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const diem = (d, xa, ben) => { const p = tim(d), u = huong(d), k = phia[ben] * xa; return [p[0] - u[1] * k, p[1] + u[0] * k]; };
    const cach = (d, ben) => typeof CACH === 'function' ? CACH(d, ben) : CACH, D = doc('/tp/khoi_do.json'), J = doc('/tp/thanh_pho.json'); D.da = D.da.filter(e => !(e.ma || '').startsWith(dau));
    const H = D.heDay ||= D.heQT ? { QT: D.heQT } : {}; delete D.heQT;   // heDay : đoạn của từng phố trong D.he
    if (H[dau]) { const [i, n] = H[dau]; D.he.splice(i, n); delete H[dau]; for (const e of Object.values(H)) if (e[0] > i) e[0] -= n; }
    // N.cong = { f, s } : nhà góc phố uốn cong, toạ độ map ; f = mặt tiền từ trái sang phải khi đứng ngoài phố nhìn vào, s = [góc sau trái, góc sau phải]
    const da = NHA.map(([ben, ten, d0, d1, sau, N]) => {
      const goc = GOC_NHA[/^\d/.test(ten) ? dau + ten : ten]; if (goc && !N.cong && !N.xeo && !N.theo) { N.cong = goc; if (N.goc && Math.hypot(...[0, 1].map(k => goc.f.at(-1)[k] - goc.f[0][k])) < 12 * M && ten !== 'QT_G2') N.goc = { ...N.goc, vong: 0, vongm: 0 }; else delete N.goc; }   // QT_G2 : f đã chạy cả hai phố
      // N.theo = { f, s } : như cong, nhưng điểm ghi theo [dọc tim đường, cách tim đường] ; N.xeo = { dau: 'tay' | 'dong', h, r } : nhà góc, hông ở đầu d0 (tay) hoặc d1 (dong) chạy theo hướng h của phố ngang, góc bo r mét
      if (N.theo) { N.cong = { f: N.theo.f.map(([d, o]) => diem(d, o, ben)), s: N.theo.s.map(([d, o]) => diem(d, o, ben)) }; if (phia[ben] < 0 && N.theo.f[0][0] < N.theo.f.at(-1)[0]) { N.cong.f.reverse(); N.cong.s.reverse(); } delete N.theo; }
      if (N.xeo) {
        const { dau, h, r = 0 } = N.xeo, u = huong((d0 + d1) / 2), n = [-u[1] * phia[ben], u[0] * phia[ben]], hl = Math.hypot(...h), g = h.map(v => v / hl), k = sau * M / (g[0] * n[0] + g[1] * n[1]), A = diem(d0, cach(d0 + 1, ben), ben), B = diem(d1, cach(d1 - 1, ben), ben);
        const [C, X] = dau === 'tay' ? [A, B] : [B, A], xl = Math.hypot(X[0] - C[0], X[1] - C[1]), x = [(X[0] - C[0]) / xl, (X[1] - C[1]) / xl], q = Math.min(r * M, .35 * xl), di = (a, b) => [C[0] + x[0] * a + g[0] * b, C[1] + x[1] * a + g[1] * b];
        const f = q ? [X, di(q, 0), di(q * .3, q * .3), di(0, q)] : [X, C], s = [[X[0] + n[0] * sau * M, X[1] + n[1] * sau * M], [C[0] + g[0] * k, C[1] + g[1] * k]];
        if ((dau === 'tay') === (phia[ben] > 0)) { f.reverse(); s.reverse(); } N.cong = { f, s }; delete N.xeo;
      }
      if (N.cong) { const { f, s } = N.cong, so = /^\d/.test(ten) ? ten : null; delete N.cong; N.ma = so ? dau + so : ten; N.rong = +(f.reduce((t, p, i) => i ? t + Math.hypot(p[0] - f[i - 1][0], p[1] - f[i - 1][1]) : 0, 0) / M).toFixed(2); return { p: [...f, s[1], s[0]].map(tron), f: f.map(tron), s: s.map(tron), h: 400, g: 0, m: 'xam', w: N.mau, ma: N.ma, ...(so ? { so } : {}), ph: 1, N }; }
      const A = diem(d0, cach(d0 + 1, ben), ben), B = diem(d1, cach(d1 - 1, ben), ben), l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], v = [-u[1] * phia[ben] * sau * M, u[0] * phia[ben] * sau * M], P = [A, B, [B[0] + v[0], B[1] + v[1]], [A[0] + v[0], A[1] + v[1]]].map(tron); if (phia[ben] < 0) P.reverse();
      const so = /^\d/.test(ten) ? ten : null; N.ma = so ? dau + so : ten; N.rong = +(l / M).toFixed(2); return { p: P, h: 400, g: 0, m: 'xam', w: N.mau, ma: N.ma, ...(so ? { so, mt: [...tron(A), ...tron(B)] } : {}), ph: 1, N };
    });
    for (const k of [1, -1]) { const Q = NHA.map((e, i) => [e, da[i].N]).filter(([e]) => phia[e[0]] === k).sort((x, y) => x[0][2] - y[0][2]).map(q => q[1]), ma = N => dau + N.ma; caoTheoLoai(Q, ma); soLe(Q, ma, !/quy_hoach/.test(process.argv[1])); }   // quy_hoach : đã đo trên ảnh từng nhà
    const he = []; for (const ben of Object.keys(VIA)) for (const [a, b] of VIA[ben]) for (let d = a; d < b; d += 300) { const e = Math.min(b, d + 300), q = [diem(d, 60, ben), diem(e, 60, ben), diem(e, cach(e, ben) + 14, ben), diem(d, cach(d, ben) + 14, ben)]; if (phia[ben] < 0) q.reverse(); he.push(...tron([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]])); }
    H[dau] = [D.he.length, he.length]; D.he.push(...he);
    const KD = D.da.map(f => khung(f.p)), KE = da.map(e => khung(e.p));
    for (const [ie, e] of da.entries()) for (const [jf, f] of D.da.entries()) { if (e.f || !cham(KE[ie], KD[jf])) continue; let n = 0; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const s = (i + .5) / 10, t = (j + .5) / 10, [a, b, c, d] = e.p, q = k => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t; if (trong(q(0), q(1), f.p)) n++; } if (n > 2) console.log('chồng nhau', e.ma, f.ma || f.so, n + ' %'); }
    // khối thô bị thay : nằm trong nhà mới hoặc trên vỉa hè
    const VH = []; for (let i = 0; i < he.length; i += 12) VH.push([[he[i], he[i + 1]], [he[i + 2], he[i + 3]], [he[i + 4], he[i + 5]], [he[i + 10], he[i + 11]]]); const bo = new Set(D.bo), cu = bo.size, KV = VH.map(khung);
    const hop = k => [Math.min(...TRUC.map(p => p[k] - 1500), ...da.flatMap(e => e.p.map(p => p[k] - 300))), Math.max(...TRUC.map(p => p[k] + 1500), ...da.flatMap(e => e.p.map(p => p[k] + 300)))], [x0, x1] = hop(0), [y0, y1] = hop(1);
    for (const o of Object.values(J.cells)) for (const [x, y, w, s, a, , , ma] of o.k) {
      if (x < x0 || x > x1 || y < y0 || y > y1) continue; let n = 0, m = 0; const c = Math.cos(a), k = Math.sin(a), R = (Math.abs(w) + Math.abs(s)) / 2, K = [x - R, y - R, x + R, y + R], DA = da.filter((_, i) => cham(KE[i], K)), VA = VH.filter((_, i) => cham(KV[i], K)); if (!DA.length && !VA.length) continue;
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const p = (i + .5) / 12 - .5, q = (j + .5) / 12 - .5, X = x + p * w * c - q * s * k, Y = y + p * w * k + q * s * c; if (DA.some(e => trong(X, Y, e.p))) n++; else if (VA.some(e => trong(X, Y, e))) m++; }
      if (n > 14 || m > 2) bo.add(ma); }
    D.bo = [...bo].sort(); D.da.push(...da.map(({ N, ...e }) => e)); writeFileSync(V + '/tp/khoi_do.json', JSON.stringify(D));
    writeFileSync(V + `/nha/${tep}.json`, `{"ten":"${ten}","truc":` + JSON.stringify(TRUC) + ',"nha":[\n' + da.map(({ N: { ma, ...N }, so }) => JSON.stringify({ ma, ...(so ? { so } : {}), ...N }).replace(/(ĐC ?: ?)[^"]*?( - )/gi, `$1${ten}$2`)).join(',\n') + '\n]}\n');
    console.log(NHA.length, 'nhà,', da.filter(e => e.so).length, 'có số ; thay thêm', bo.size - cu, 'khối thô ; dài', Math.round(tong / M), 'm');
  }
  return { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung };
}
