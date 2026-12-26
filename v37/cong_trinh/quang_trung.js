// Phố Quang Trung, các khu cơ quan dựng riêng (26/12/2026) : khu Tỉnh ủy cũ sau tường trắng chữ thọ (từ Đô Lương tới số 47), cổng số 47, Sở Tài chính (hàng rào, cổng, bậc biển), Sở Y tế, nhà văn hóa khu dân cư.
// Chỗ đứng khối nhà : ảnh vệ tinh, trừ độ nghiêng của mái cao ; hình dáng, màu : Street View 6/2025 nhìn từ phố. Nhà dân xen giữa, nhà 47 và nhà chính Sở Tài chính nằm ở outils/thanh_pho/quang_trung.mjs.
// Toạ độ [bên, d, o] : bên 'W' tây, 'E' đông ; d = dọc tim phố (đơn vị map, như quang_trung.mjs) ; o = mét lùi vào sau mặt phố (âm = ra vỉa hè). Đứng ngoài phố nhìn vào : s sang phải, z lên, khung.o ra phía phố.
// Đoán : mặt sau các nhà, sân trong, chiều cao tầng nhà xa phố.
import { luoiNha, moKhoi } from '../nha/nha.js';
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { dungCu } from './nha_tho.js';
import { cungGo, moLoiXe } from './via_rieng.js';
const M = 39.37, TRUC = [[-12400, -10631], [-11234, -6542], [-10417, -3240], [-9487, 755], [-8992, 2510]], LONG = 3.85;
// lấy từ outils/thanh_pho/mat_cat.json (QT) : tim lòng đường lệch sang tây, mặt nhà cách tim lòng đường
const TIM = [[5055, .85], [6300, 0], [7100, -.15], [8271, -.6], [9468, -.9], [11063, -1.15], [11480, -1.2]], MAT = { W: [[5500, 6.75], [6200, 7.1], [7430, 7.1], [7560, 7.8], [13000, 7.6]], E: [[5600, 7.4], [6000, 7.9], [7650, 7.9], [7760, 8.7], [10150, 8.7], [10300, 8.3], [11380, 8.3]] };
const noi = (t, d) => { let i = 0; while (i < t.length - 2 && t[i + 1][0] <= d) i++; const [a, b] = [t[i], t[i + 1]], k = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k; };
const DAI = TRUC.reduce((r, p, i) => { r.push(i ? r[i - 1] + Math.hypot(p[0] - TRUC[i - 1][0], p[1] - TRUC[i - 1][1]) : 0); return r; }, []);
const tren = d => { let i = 0; while (i < TRUC.length - 2 && DAI[i + 1] <= d) i++; const [a, b] = [TRUC[i], TRUC[i + 1]], k = (d - DAI[i]) / (DAI[i + 1] - DAI[i]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const W = p => { if (p.length < 3) return p; const [ben, d, o] = p, [x, y] = tren(d), A = tren(d - 60), B = tren(d + 60), l = Math.hypot(B[0] - A[0], B[1] - A[1]), k = (noi(TIM, d) + (ben === 'W' ? 1 : -1) * (noi(MAT[ben], d) + o)) * M; return [x - (B[1] - A[1]) / l * k, y + (B[0] - A[0]) / l * k]; };
const w = (d, o) => ['W', d, o], e = (d, o) => ['E', d, o];

// ---- tường trắng khu Tỉnh ủy : góc Đô Lương đo trên ảnh (goc_do.json), chạy dọc hai phố
const GOC = [[-12250, -2630], [-10740, -3092], [-10690, -3090], [-10658, -3066], [-10642, -3026]];
const TRANG = [[...GOC, w(7860, .15), w(8565, .15)], [w(9045, .15), w(10115, .15)], [w(10295, .15), w(11140, .15)]], XANH = [[e(10195, .1), e(8775, .1)], [e(8555, .1), e(8475, .1)]];
// ---- khối nhà : [bốn góc theo thứ tự trái trước, phải trước, phải sau, trái sau ; cao]
const NHA = {
  vang: [[w(9510, 2.6), w(9995, .7), w(10230, 34), w(9745, 36)], 9.4], dai: [[w(7850, 11.5), w(8115, 11), w(8265, 43), w(7975, 43)], 10.6], thap: [[w(8100, 2.6), w(8500, 2.6), w(8500, 7.4), w(8100, 7.4)], 3.5],
  do: [[w(8560, 47), w(9520, 47), w(9520, 60), w(8560, 60)], 8], xanh: [[w(10170, 14), w(10500, 14), w(10500, 32), w(10170, 32)], 6], l47: [[w(10620, 17), w(11060, 17), w(11060, 34), w(10620, 34)], 8.4], gara: [[w(10135, 3.4), w(10215, 3.4), w(10215, 13), w(10135, 13)], 2.7], gac: [[w(8572, .1), w(8640, .1), w(8640, 2.4), w(8572, 2.4)], 2.7],
  yte: [[e(6740, 41), e(5960, 41), e(5960, 56), e(6740, 56)], 22.5], vh: [[e(6862, 2.4), e(6548, 2.4), e(6548, 19), e(6862, 19)], 6.4], trucE: [[e(10180, 3), e(10085, 3), e(10085, 5.4), e(10180, 5.4)], 5.6], gacE: [[e(8462, 1.2), e(8300, 1.2), e(8300, 3.4), e(8462, 3.4)], 3] };
const LOI = [['W', 8765, 8955], ['W', 10133, 10280], ['E', 8565, 8765], ['E', 6295, 6500]];
const CAY = [[w(8130, 2), 'sau', 7.5, 7, 2], [w(8345, 2.2), 'sau', 9, 7, 1], [w(8420, 9), 'sau', 9, 8, 2], [w(9170, 4), 'sau', 8.5, 8, 2], [w(9290, 5.5), 'sau', 9, 8, 2], [w(9440, 9), 'sau', 8, 7, 2], [w(8700, 13), 'sau', 9, 9, 2], [w(8620, 24), 'sau', 9, 9, 2], [w(9120, 22), 'sau', 8, 7, 2], [w(7800, 8), 'sau', 8, 7, 1], [w(7780, 20), 'sau', 7, 6, 1], [w(7830, 32), 'sau', 7, 6, 1], [w(8960, 36), 'sau', 6, 6, 1],
  [e(8380, 5), 'sau', 6.5, 5, 1], [e(9850, 4.4), 'cau_vua', 10.5, 6, 1], [e(6215, 5), 'sau', 10, 7, 2], [e(6190, 9), 'sau', 9, 7, 2]];
const DAT = [[[-12250, -2600], [-10740, -3075], w(7860, .5), w(9520, .5), w(9520, 61), w(7900, 61)], [w(9400, .5), w(11130, .5), w(11130, 36), w(9400, 38)], [e(8290, 1), e(10230, 1), e(10230, 33), e(8290, 33)], [e(6030, 1), e(6900, 1), e(6900, 24), e(6030, 24)], [e(5970, 24), e(6750, 24), e(6750, 57), e(5970, 57)]];
const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; };

// ================ dọn khối thô trong khu đất, gọi trong taiThanhPho
export function boThua(J) {
  const K = DAT.map(p => p.map(W)), X = K.flat().map(p => p[0]), Y = K.flat().map(p => p[1]), h = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  for (const o of Object.values(J.cells)) o.k = o.k.filter(([x, y, r, s, a]) => { if (x < h[0] - 900 || x > h[1] + 900 || y < h[2] - 900 || y > h[3] + 900) return true; let n = 0; const c = Math.cos(a), k = Math.sin(a); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = ((i + .5) / 8 - .5) * r, q = ((j + .5) / 8 - .5) * s; if (K.some(g => trong(x + p * c - q * k, y + p * k + q * c, g))) n++; } return n < 8; });
}
// ================ lối xe, cây, khối va chạm
export function chuanBi({ V }) {
  const K = [], lt = (p, z0, z1) => K.push(langTru({ p, z: [HE + z0 * M, HE + z1 * M] }));
  for (const [ben, a, b] of LOI) { const go = (d, k) => { const m = noi(MAT[ben], d); return cungGo(W([ben, d + k * 95, LONG - m - .1]), W([ben, d, LONG - m + .25]), W([ben, d, .2])); }, A = go(a, -1), B = go(b, 1); K.push(...(ben === 'E' ? moLoiXe(V, A, B) : moLoiXe(V, B, A))); }
  for (const [p, mau, cao, tan, day] of CAY) { const [x, y] = W(p); V.that?.push([Math.round(x), Math.round(y), mau, cao, tan, day]); }
  for (const [ten, [p, cao]] of Object.entries(NHA)) if (ten !== 'gara') lt(p.map(W), -1, cao);
  const tuong = (P, z) => { for (let i = 0; i + 1 < P.length; i++) { const A = W(P[i]), B = W(P[i + 1]), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = (B[1] - A[1]) / l * 6, v = (A[0] - B[0]) / l * 6; lt([[A[0] - u, A[1] - v], [B[0] - u, B[1] - v], [B[0] + u, B[1] + v], [A[0] + u, A[1] + v]], -.5, z); } };
  for (const p of TRANG) tuong(p, 2.5); for (const p of XANH) tuong(p, 2);
  tuong([w(8685, .15), w(8760, .15)], 3); tuong([w(8962, .15), w(9045, .15)], 3); tuong([e(6266, .1), e(6090, .1)], 2.2); tuong([e(6880, .1), e(6520, .1)], 1.6);
  return K;
}

// ================ hình
export function dung({ sang, vN, them }) {
  let b, D; const chu = [];
  const mo = () => { b = moKhoi(sang); D = dungCu(b); }, dong = ten => { chu.push(...b.chu); const m = luoiNha(b.xong(), vN); m.name = ten; them(m); };
  // khung đi từ P tới Q, trái sang phải khi đứng ngoài nhìn vào ; trả về bề dài (m)
  const khung = (P, Q, z = 0) => { const A = W(P), B = W(Q), l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; b.datKhung([A[0], HE + z * M, -A[1]], [x, 0, -y], [y, 0, x], M); return l / M; };
  const son = m => ['son', m], TR = son('#eceae4'), TRm = ['s_mua', '#eeece6'];
  const chuV = (s0, s1, z0, z1, o, t, mau, q = {}) => b.viet([s0, z0, o], [s1, z0, o], [s1, z1, o], [s0, z1, o], { chu: t, m: mau, font: 'dam', ...q });
  // từng mặt của khối bốn góc : ve(i, bề dài), i = 0 trước, 1 phải, 2 sau, 3 trái
  const quanh = (N, ve) => N[0].forEach((p, i) => { const l = khung(p, N[0][(i + 1) % 4]); ve(i, l); });
  // mái ngói bốn dốc hoặc phẳng trên khối bốn góc bất kì
  const mai = (N, z, h, m, ra = .7, dem = '#eceae2') => {
    const l = khung(N[0][0], N[0][1]), [g, r, n] = [b.goc, b.rs, b.ro], Q = N[0].map(p => { const [x, y] = W(p), dx = (x - g[0]) / M, dy = (-y - g[2]) / M; return [dx * r[0] + dy * r[2], dx * n[0] + dy * n[2]]; }), c = Q.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]);
    const R = Q.map((q, i) => { const a = Q[(i + 3) % 4], e = Q[(i + 1) % 4], k = p => { const t = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / t * ra, (q[1] - p[1]) / t * ra]; }, u = k(a), v = k(e); return [q[0] + u[0] + v[0], q[1] + u[1] + v[1]]; }), P = (q, y) => [q[0], y, q[1]], dai = (a, e) => Math.hypot(a[0] - e[0], a[1] - e[1]);
    R.forEach((q, i) => { const e = R[(i + 1) % 4]; b.mat(P(q, z - .3), P(e, z - .3), P(e, z), P(q, z), son(dem)); });
    b.mat(P(R[3], z - .3), P(R[2], z - .3), P(R[1], z - .3), P(R[0], z - .3), son(dem), null, .75);
    if (!h) { b.mat(P(R[0], z), P(R[1], z), P(R[2], z), P(R[3], z), m); return l; }
    const doc = dai(R[1], R[2]) > dai(R[0], R[1]), B = doc ? R : [R[1], R[2], R[3], R[0]], g2 = (a, e) => [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], t = Math.min(.45, dai(B[0], B[1]) / 2 / dai(B[1], B[2])), A = g2(B[0], B[1]), C = g2(B[3], B[2]), n1 = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t], n2 = [C[0] + (A[0] - C[0]) * t, C[1] + (A[1] - C[1]) * t], d = Math.hypot(dai(B[0], B[1]) / 2, h), L = dai(B[1], B[2]);
    b.mat(P(B[0], z), P(B[1], z), P(n1, z + h), P(n1, z + h), m, [[0, 0], [2 * d, 0], [d, d], [d, d]].map(q => q.map(v => v / 1.4))); b.mat(P(B[2], z), P(B[3], z), P(n2, z + h), P(n2, z + h), m, [[0, 0], [2 * d, 0], [d, d], [d, d]].map(q => q.map(v => v / 1.4)));
    b.mat(P(B[1], z), P(B[2], z), P(n2, z + h), P(n1, z + h), m, [[0, 0], [L, 0], [L - d, d], [d, d]].map(q => q.map(v => v / 1.4))); b.mat(P(B[3], z), P(B[0], z), P(n1, z + h), P(n2, z + h), m, [[0, 0], [L, 0], [L - d, d], [d, d]].map(q => q.map(v => v / 1.4))); return l;
  };
  // cửa sổ có phào trên dưới
  const soCua = (l, z0, z1, m, lo, { phao = '#f4f2ea', kinh = ['cua_kinh', '#5a5f62', '#4a5a62'], ban = 1 } = {}) => { b.tuong(0, l, z0, z1, 0, m, lo, .2); for (const [a, c, p, q] of lo) { b.tam(a, c, p, q, -.18, kinh); if (ban) { b.hop(a - .12, c + .12, q + .06, q + .2, 0, .12, son(phao), 'b'); b.hop(a - .1, c + .1, p - .12, p, 0, .1, son(phao), 'b'); } } };
  const deu = (l, nhip, rong, p, q) => { const n = Math.max(1, Math.round(l / nhip)), c = l / n; return Array.from({ length: n }, (_, i) => [c * (i + .5) - rong / 2, c * (i + .5) + rong / 2, p, q]); };

  // chữ thọ tròn đắp nổi
  const tho = (sc, zc, r, o) => {
    const vong = (R, d, n = 20) => { for (let i = 0; i < n; i++) { const p = i / n * 6.2832, q = (i + 1) / n * 6.2832, P = (a, k) => [sc + Math.cos(a) * k, zc + Math.sin(a) * k, o]; b.mat(P(p, R - d), P(p, R), P(q, R), P(q, R - d), TR, null, .8); } };
    vong(r, .035); vong(r * .8, .03); const v = (x0, x1, z) => b.tam(sc + x0 * r, sc + x1 * r, zc + z * r - .014, zc + z * r + .014, o, TR, null, .78), t = (x, z0, z1) => b.tam(sc + x * r - .014, sc + x * r + .014, zc + z0 * r, zc + z1 * r, o, TR, null, .78);
    v(-.62, .62, 0); v(-.5, .5, .24); v(-.5, .5, -.24); v(-.36, .36, .48); v(-.36, .36, -.48); t(0, -.7, .7); t(-.5, .24, .5); t(.5, .24, .5); t(-.5, -.5, -.24); t(.5, -.5, -.24);
  };
  const khungNoi = (s0, s1, z0, z1, o) => { const d = .035; for (const [a, c, p, q] of [[s0, s1, z0, z0 + d], [s0, s1, z1 - d, z1], [s0, s0 + d, z0, z1], [s1 - d, s1, z0, z1]]) b.tam(a, c, p, q, o, TR, null, .8); };
  const chongSat = (s0, s1, z, m = '#8d9192') => { const n = Math.max(1, Math.round((s1 - s0) / .17)); b.hop(s0, s1, z + .1, z + .13, -.015, .015, son(m), 'lr'); b.hop(s0, s1, z + .4, z + .43, -.015, .015, son(m), 'lr'); for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; b.hop(s - .012, s + .012, z, z + .58, -.012, .012, son(m), 'd'); D.tien(s, 0, z + .57, [[.03, 0], [0, .12]], son(m), 4); } };
  const truTuong = (s, h = 2.25) => { b.hop(s - .2, s + .2, 0, h, -.2, .2, TRm, 'd'); b.hop(s - .27, s + .27, h, h + .1, -.27, .27, TR, ''); D.tien(s, 0, h + .1, [[.2, 0], [.14, .1], [.05, .22], [0, .24]], TR, 4); khungNoi(s - .13, s + .13, .5, h - .2, .205); };
  const sen = (s, z, k = 1) => D.tien(s, 0, z, [[.2, 0], [.24, .08], [.15, .16], [.2, .26], [.29, .42], [.27, .58], [.14, .76], [0, .86]].map(q => q.map(v => v * k)), TR, 10);   // búp sen trên cột cổng
  // cả dãy tường : chia ô khoảng 4 m, mỗi ô hai chữ thọ
  const tuongTho = P => { for (let i = 0; i + 1 < P.length; i++) { const l = khung(P[i], P[i + 1]), n = Math.max(1, Math.round(l / 4)), c = l / n; b.tangZ = [0, 1.7]; b.hop(0, l, 0, .32, -.14, .14, TRm, 'd'); b.hop(0, l, .32, 1.62, -.1, .1, TRm, 'dt'); b.hop(0, l, 1.62, 1.74, -.17, .17, TR, '');
    for (let j = 0; j < n; j++) { const a = c * j; if (l > 1.5 || i === P.length - 2) truTuong(a + .02); if (c < 2.4) continue; const m = a + c / 2 + .05, r = .36; khungNoi(a + .34, a + .86, .5, 1.45, .105); khungNoi(a + c - .78, a + c - .26, .5, 1.45, .105); khungNoi(a + .98, a + c - .9, .5, 1.45, .105); tho(m - .46, .975, r, .105); tho(m + .46, .975, r, .105); }
    chongSat(.2, l - .2, 1.74); if (i === P.length - 2) truTuong(l - .02); } };
  const cotCong = (s, h, ten) => { b.hop(s - .3, s + .3, 0, .5, -.3, .3, TRm, 'd'); b.hop(s - .25, s + .25, .5, h, -.25, .25, TRm, 'd'); b.hop(s - .34, s + .34, h - .62, h - .5, -.34, .34, TR, ''); b.hop(s - .38, s + .38, h, h + .14, -.38, .38, TR, ''); khungNoi(s - .16, s + .16, .8, h - .85, .255); sen(s, h + .14); if (ten) { b.hop(s - .16, s + .16, 1.5, 1.95, .25, .28, son('#e8e4d6'), 'b'); chuV(s - .14, s + .14, 1.55, 1.9, .285, ten, '#8a2a1c', { nen: '#e8e4d6' }); } };
  const hoaSat = (s0, s1, z0, z1, o, m = '#8f9596') => { b.tam(s0, s1, z0, z1, o, ['sat_hoa', m]); b.mat([s1, z0, o - .02], [s0, z0, o - .02], [s0, z1, o - .02], [s1, z1, o - .02], ['sat_hoa', m]); };

  // ================ TÂY 1 : tường trắng, chòi gác, cổng chính
  mo(); for (const p of TRANG) tuongTho(p);
  quanh(NHA.gac, (i, l) => { b.tangZ = [0, 2.7]; const lo = i === 2 ? [] : [[l * .22, l * .78, 1.05, 2.1]]; b.tuong(0, l, 0, 2.7, 0, TRm, lo, .1); for (const [a, c, p, q] of lo) b.tam(a, c, p, q, -.08, ['kinh_o', '#4a4e50', '#39464c']); });
  mai(NHA.gac, 2.8, .7, ['n_cam', '#b0583c'], .3);
  for (const [P, Q] of [[w(8685, .15), w(8760, .15)], [w(8962, .15), w(9045, .15)]]) { const l = khung(P, Q); cotCong(.02, 3.4, 'QUANG TRUNG'); cotCong(l - .02, 3.4); b.hop(.27, l - .27, 2.35, 2.72, -.12, .12, TRm, ''); khungNoi(.4, l - .4, 2.42, 2.65, .125); hoaSat(.27, l - .27, .08, 2.1, 0); }
  { const l = khung(w(8640, .15), w(8685, .15)); hoaSat(.1, l - .2, .1, 2, 0); b.hop(l - .2, l + .3, .35, 1, .3, .33, son('#1c3f9a'), 'b'); chuV(l - .16, l + .26, .4, .95, .335, 'CỔNG CƠ QUAN', '#ffffff', { nen: '#1c3f9a' }); }
  { khung(w(8740, -.5), w(8960, -.5)); b.hop(0, .32, 0, 1.05, -.16, .16, son('#e8a21c'), 'd'); const G = [b.goc, b.rs, b.ro, b.tl]; for (let i = 0; i < 12; i++) { const s = .2 + i * .42, z = 1 + i * .13; b.mat([s, z - .04, .02], [s + .42, z + .09, .02], [s + .42, z + .17, .02], [s, z + .04, .02], son(i & 1 ? '#c8242a' : '#f0efe9')); b.mat([s + .42, z + .09, -.02], [s, z - .04, -.02], [s, z + .04, -.02], [s + .42, z + .17, -.02], son(i & 1 ? '#c8242a' : '#f0efe9')); } b.datKhung(...G); }
  // cổng 47 : hai cột búp sen, hai cánh sắt hoa mở vào
  { const l = khung(w(10122, .15), w(10288, .15)); cotCong(.02, 3.3); cotCong(l - .02, 3.3, '47'); for (const s of [.32, l - .32]) for (const e of [-1, 1]) { const q = [[s + e * .02, .1, -2.1], [s + e * .02, .1, 0], [s + e * .02, 2.3, 0], [s + e * .02, 2, -2.1]]; b.mat(...(e > 0 ? [q[1], q[0], q[3], q[2]] : q), ['sat_hoa', '#5a5f60']); } }
  dong('qt_tuong_trang');

  // ================ TÂY 2 : nhà vàng hai tầng, nhà dài ba tầng, nhà thấp, nhà ủy ban màu cam phía trong
  mo();
  { const V = ['s_nhe', '#f1e2a6'], P = '#f4f2ea', KD = ['kinh_o', '#4a4f52', '#39444a'];
    quanh(NHA.vang, (i, l) => {
      const f = i === 0, lo1 = f ? [[1.2, 3.1, .1, 3.5]] : deu(l, 4.4, 1.5, 1.2, 3), lo2 = f ? [[1.1, 3, 5.4, 8], [5, 7.4, 6, 8.2], [l - 2.6, l - 1.4, 5.8, 8]] : deu(l, 4.4, 1.5, 5.9, 8);
      b.tangZ = [0, 4.9]; soCua(l, 0, 4.9, V, lo1, { kinh: f ? ['son', '#6d6a58'] : KD, ban: !f }); b.tangZ = [4.9, 9.4]; soCua(l, 4.9, 9.4, V, lo2, { kinh: KD });
      b.hop(-.12, l + .12, 4.72, 5.08, 0, .16, son(P), 'b'); b.hop(-.1, l + .1, 5.08, 5.2, 0, .22, son(P), 'b'); for (const z of [1.3, 2.4, 3.5, 6.6, 8]) b.tam(0, l, z, z + .03, .006, son('#d8c88c'));
      if (f) { for (let k = 0; k < 9; k++) D.tien(1.2 + k * .22, .02, 5.4, [[.05, 0], [.09, .16], [.05, .34], [.07, .62]], TR, 8); b.hop(1.05, 3.05, 6, 6.12, -.08, .12, TR, ''); D.tien(l - .35, .5, 0, [[.2, 0], [.2, .2], [.16, .22], [.16, 9.2]], son('#f4ecc4'), 12); b.tam(l - 3.2, l, 3, 4.7, .01, son('#e2d294')); } });
    mai(NHA.vang, 9.7, 3.4, ['n_cam', '#d8703c'], 1.1);
    const K = ['s_mua', '#ece2c6']; quanh(NHA.dai, (i, l) => { for (let t = 0; t < 3; t++) { const z = t * 3.5; b.tangZ = [z, z + 3.5]; soCua(l, z, z + 3.5, K, i % 2 ? deu(l, 3.6, 1.6, z + .95, z + 2.7) : [[l / 2 - .7, l / 2 + .7, z + 1, z + 2.6]], { phao: '#dcd2b4', kinh: ['cua_kinh', '#6a5a48', '#4f5f64'] }); b.hop(0, l, z + 3.3, z + 3.5, 0, .14, son('#e4dabc'), 'b'); } }); mai(NHA.dai, 10.7, 2.2, ['n_do', '#a8503c'], .5);
    const T = ['s_mua', '#e9dfc0']; quanh(NHA.thap, (i, l) => { b.tangZ = [0, 3.5]; soCua(l, 0, 3.2, T, i ? [] : [[1, 1.9, .1, 2.2], [3.4, 4.6, 1, 2.2]], { ban: 0, kinh: ['cua_go_kinh', '#5a4030'] }); }); mai(NHA.thap, 3.55, 0, ['bt_loang', '#a8a498'], .55, '#e8e0c6');
    { const l = khung(w(7830, 1), w(8105, 1)), TON = ['t_song', '#39423f']; b.mat([0, 2.75, 0], [l, 2.75, 0], [l, 3.05, -5.4], [0, 3.05, -5.4], TON); b.mat([l, 2.72, 0], [0, 2.72, 0], [0, 3.02, -5.4], [l, 3.02, -5.4], TON, null, .6); b.hop(0, l, 2.66, 2.78, -.03, .03, son('#2f3634'), ''); for (let i = 0; i < 4; i++) for (const o of [-.4, -5]) D.tien(.3 + i * (l - .6) / 3, o, 0, [[.05, 0], [.05, 2.8]], son('#4a5250'), 6); }   // nhà để xe mái tôn
    // nhà ủy ban hai tầng cam gạch, cột trắng, nhìn qua cổng
    const C = ['s_nhe', '#dd8a5c']; quanh(NHA.do, (i, l) => { for (let t = 0; t < 2; t++) { const z = t * 4; b.tangZ = [z, z + 4]; soCua(l, z, z + 4, C, deu(l, 3.4, 1.7, z + 1, z + 3), { kinh: ['cua_kinh', '#f0eee6', '#4a5a62'] }); b.hop(0, l, z + 3.7, z + 4, 0, .25, TR, 'b'); } if (!i) for (let k = 0; k <= 7; k++) b.hop(l * k / 7 - .2, l * k / 7 + .2, 0, 8, 0, .3, TR, 'b'); }); mai(NHA.do, 8.1, 2.8, ['n_cam', '#d2683c'], .9);
    // nhà tôn vòm xanh, nhà chính của số 47 phía sau, mái đỏ để xe
    { const N = NHA.xanh, l = khung(N[0][0], N[0][1]), s = 18, X = ['t_la', '#2f5a48'], n = 10, H = 5, R = 1.9, z = i => H + R * Math.sin(i / n * Math.PI), sx = i => l * i / n; b.tam(0, l, 0, H, 0, X); for (let i = 0; i < n; i++) { b.mat([sx(i), H, 0], [sx(i + 1), H, 0], [sx(i + 1), z(i + 1), 0], [sx(i), z(i), 0], X); b.mat([sx(i), z(i), 0], [sx(i + 1), z(i + 1), 0], [sx(i + 1), z(i + 1), -s], [sx(i), z(i), -s], ['t_song', '#5f6d68']); } khung(N[0][1], N[0][2]); b.tam(0, s, 0, H, 0, ['t_do', '#a89a8c']); khung(N[0][3], N[0][0]); b.tam(0, s, 0, H, 0, X); khung(N[0][2], N[0][3]); b.tam(0, l, 0, H + 1, 0, X); }
    quanh(NHA.l47, (i, l) => { for (let t = 0; t < 2; t++) { b.tangZ = [t * 4.2, t * 4.2 + 4.2]; soCua(l, t * 4.2, t * 4.2 + 4.2, ['s_mua', '#e9d8a8'], deu(l, 3.6, 1.4, t * 4.2 + 1, t * 4.2 + 3)); } }); mai(NHA.l47, 8.6, 3, ['n_cam', '#cf6238'], .8);
    { const l = khung(w(10132, 1.6), w(10250, 1.6)), D0 = ['t_song', '#a8403a']; b.mat([0, 2.5, 0], [l, 2.5, 0], [l, 2.7, -9.5], [0, 2.7, -9.5], D0); b.mat([l, 2.47, 0], [0, 2.47, 0], [0, 2.67, -9.5], [l, 2.67, -9.5], D0, null, .6); for (const o of [-.3, -4.7, -9.2]) for (const s of [.2, l - .2]) D.tien(s, o, 0, [[.04, 0], [.04, 2.55]], son('#7a3a34'), 6); }
    { khung(w(8850, 33), w(8900, 33)); D.tien(0, 0, 0, [[.6, 0], [.6, .5], [.06, .52], [.05, 11]], son('#d8dadb'), 8); for (const e of [0, 1]) { const q = [[.05, 9.2, 0], [2.4, 8.9, .1], [2.4, 10.5, .1], [.05, 10.8, 0]]; b.mat(...(e ? [q[1], q[0], q[3], q[2]] : q), son('#d01c1c')); } } }
  dong('qt_tinh_uy');

  // ================ ĐÔNG : hàng rào sắt xanh Sở Tài chính, cổng, bậc biển
  mo();
  { const X = '#2c6a52', bo = '#e4e2da', raoXanh = (P, Q) => { const l = khung(P, Q), n = Math.max(1, Math.round(l / 2.6)), c = l / n; b.hop(0, l, 0, .28, -.12, .12, ['bt_moi', '#c8c4b8'], 'd'); for (let i = 0; i <= n; i++) { b.hop(c * i - .05, c * i + .05, .28, 2.15, -.05, .05, son(X), 'd'); D.tien(c * i, 0, 2.15, [[.07, 0], [.07, .06], [0, .16]], son(X), 6); } for (let i = 0; i < n; i++) { b.tam(c * i, c * (i + 1), .28, 1.95, 0, ['sat_hoa', X]); b.mat([c * (i + 1), .28, -.02], [c * i, .28, -.02], [c * i, 1.95, -.02], [c * (i + 1), 1.95, -.02], ['sat_hoa', X]); b.hop(c * i, c * (i + 1), 1.9, 1.95, -.02, .02, son(X), 'lr'); } };
    raoXanh(e(10195, .1), e(9200, .1)); raoXanh(e(9070, .1), e(8790, .1)); raoXanh(e(8545, .1), e(8480, .1));
    const cotT = s => { b.hop(s - .3, s + .3, 0, 2.5, -.3, .3, TRm, 'd'); for (let k = 0; k < 4; k++) b.hop(s - .2, s + .2, .45 + k * .48, .75 + k * .48, .3, .34, TR, 'b'); b.hop(s - .4, s + .4, 2.5, 2.62, -.4, .4, TR, ''); D.tien(s, 0, 2.62, [[.32, 0], [.1, .2], [0, .24]], TR, 4); };
    { const l = khung(e(8778, .1), e(8553, .1)); cotT(.02); cotT(l - .02); const q = [[.36, .1, -2.6], [.36, .1, 0], [.36, 2.1, 0], [.36, 1.9, -2.6]]; b.mat(q[1], q[0], q[3], q[2], ['sat', X]); b.mat(...q, ['sat', X]); b.hop(l - .9, l - .6, 0, 1.05, -.3, 0, son('#e8a21c'), 'd'); D.tien(l - .75, -.15, .9, [[.05, 0], [.04, 4.6]], son('#e8e6e0'), 6); }
    { const l = khung(e(8478, .1), e(8292, .1)); cotT(.02); b.tam(.35, l, .1, 1.95, 0, ['sat', X]); b.mat([l, .1, -.02], [.35, .1, -.02], [.35, 1.95, -.02], [l, 1.95, -.02], ['sat', X]); b.hop(l - .06, l + .06, 0, 2.1, -.06, .06, son(X), 'd'); }
    { const l = khung(e(10250, .1), e(10195, .1)); cotT(l - .1); }
    // bậc và tường biển
    { const l = khung(e(9200, -.2), e(9070, -.2)); for (let i = 0; i < 3; i++) b.hop(0, l, 0, .16 * (3 - i), -1.4, -i * .3 + .3, ['d_granit', '#a4a5a3'], 'd'); b.hop(.3, l - .3, .48, 2.15, -.9, -.6, ['d_granit', '#c9c8c4'], ''); chuV(.45, l - .45, .95, 1.5, -.59, 'SỞ TÀI CHÍNH', '#c8242a', { nen: '#c9c8c4' }); chuV(.7, l - .7, 1.65, 1.85, -.59, 'UỶ BAN NHÂN DÂN TỈNH HẢI DƯƠNG', '#c8242a', { nen: '#c9c8c4' }); for (const s of [.1, l - .1]) for (const [o, z, r] of [[-.35, .32, .34], [-.8, .32, .28]]) { D.tien(s, o, z - .3, [[.16, 0], [.24, .4], [.26, .42]], TR, 8); D.tien(s, o, z + .12, [[.1, 0], [r, .25], [r * .95, .65], [r * .5, 1], [0, 1.1]], son('#47752f'), 8); } }
    { khung(e(9125, 7), e(9080, 7)); D.tien(0, 0, 0, [[.5, 0], [.5, .4], [.05, .42], [.04, 8.5]], son('#d8dadb'), 8); for (const k of [0, 1]) { const q = [[.04, 6.4, 0], [.9, 6.1, .15], [.8, 7.5, .15], [.04, 8.2, 0]]; b.mat(...(k ? [q[1], q[0], q[3], q[2]] : q), son('#d01c1c')); } }
    { const l = khung(e(10190, 1.2), e(8800, 1.2)); for (let i = 0; i < 17; i++) { const s = 1.2 + i * (l - 2) / 17; if (s > 24.4 && s < 29) continue; D.tien(s, -.3 - (i % 2) * .4, 0, [[.35, 0], [.62, .2], [.66, .5], [.5, .82], [0, .98]].map(q => q.map(v => v * (.8 + (i * 7 % 5) * .08))), son(i % 3 ? '#4a7434' : '#3f6a30'), 9); } }   // bụi cắt tròn sau rào
    quanh(NHA.gacE, (i, l) => { b.tangZ = [0, 3]; soCua(l, 0, 3, TRm, i === 1 ? [] : i ? [[.6, 1.5, 1, 2.1]] : [], { ban: 0 }); }); mai(NHA.gacE, 3.1, 0, son('#e8e6e0'), .15);
    quanh(NHA.trucE, (i, l) => { b.tangZ = [0, 2.8]; soCua(l, 0, 2.8, TRm, i ? [] : [[l * .3, l * .7, .1, 2.2]], { ban: 0 }); b.tangZ = [2.8, 5.6]; soCua(l, 2.8, 5.6, TRm, i ? [] : [[l * .2, l * .8, 3.7, 4.9]], { ban: 0 }); b.hop(-.1, l + .1, 2.6, 2.85, 0, .5, TR, 'b'); }); mai(NHA.trucE, 5.7, 0, son('#e8e6e0'), .3); }
  dong('qt_so_tai_chinh');

  // ================ ĐÔNG 2 : Sở Y tế (tường, cổng, băng rôn, nhà sáu tầng phía trong), nhà văn hóa
  mo();
  { const VG = ['s_mua', '#ead9a8'], CT = ['s_mua', '#d9ccaa'], cot = (s, h) => { b.hop(s - .3, s + .3, 0, h, -.3, .3, CT, 'd'); b.hop(s - .36, s + .36, h, h + .1, -.36, .36, son('#e4dcc4'), ''); };
    { const l = khung(e(6500, .1), e(6295, .1)); cot(-.1, 2.2); cot(l + .2, 2.5); b.hop(0, l + 1.8, 2.95, 3.6, -.02, .02, son('#c81e1e'), ''); chuV(.3, l + 1.5, 3, 3.55, .03, 'CHÚC MỪNG NĂM MỚI', '#f8dc4c', { nen: '#c81e1e', font: 'viet_tay' }); const q = [[.2, .1, -2.4], [.2, .1, 0], [.2, 2, 0], [.2, 1.8, -2.4]]; b.mat(q[1], q[0], q[3], q[2], ['sat', '#8a8478']); b.mat(...q, ['sat', '#8a8478']); }
    { const l = khung(e(6285, .1), e(6235, .1)); b.tam(.25, l - .1, .1, 1.9, 0, ['sat', '#8a8478']); b.mat([l - .1, .1, -.02], [.25, .1, -.02], [.25, 1.9, -.02], [l - .1, 1.9, -.02], ['sat', '#8a8478']); cot(l, 1.9); }
    { const l = khung(e(6228, .1), e(6135, .1)); b.hop(0, l, 0, .5, -.25, .35, ['d_granit', '#8a8680'], 'd'); b.hop(.1, l - .1, .5, 1.75, -.15, .1, ['d_granit', '#4a2622'], ''); chuV(.3, l - .3, .85, 1.45, .115, 'SỞ Y TẾ', '#d8b45c', { nen: '#4a2622' }); }
    { const l = khung(e(6135, .1), e(6024, .1)); b.tangZ = [0, 2.6]; b.hop(0, l, 0, 2.6, -.1, .1, ['s_reu', '#dcd8cc'], 'd'); }
    const YT = ['s_nhe', '#eceef0'], KX = ['kinh_o', '#e6e8ea', '#4a5a66']; quanh(NHA.yte, (i, l) => { for (let t = 0; t < 6; t++) { const z = t * 3.75; b.tangZ = [z, z + 3.75]; soCua(l, z, z + 3.75, YT, deu(l, 3.3, 2, z + .9, z + 3), { ban: 0, kinh: KX }); b.hop(0, l, z + 3.55, z + 3.75, 0, .3, TR, 'b'); if (!i) b.tam(l * .42, l * .5, z + .2, z + 3.4, .02, son('#7a3f34')); } if (!i) for (let k = 0; k <= 6; k++) b.hop(l * k / 6 - .25, l * k / 6 + .25, 0, 22.5, 0, .32, YT, 'b'); }); mai(NHA.yte, 23, 2.6, ['t_song', '#5f8a7c'], .5);
    // nhà văn hóa : đầu hồi ra phố, dãy cột tầng 1 bên sân Sở Y tế
    quanh(NHA.vh, (i, l) => { const f = i === 0, h = i === 1, DO = son('#a8503c'); b.tangZ = [0, 3.3]; if (h) { b.tuong(0, l, 0, 3.3, 0, VG, deu(l, 3.2, 2.3, .02, 2.7), .35); b.tam(0, l, 0, 2.7, -.34, son('#b8a878')); } else soCua(l, 0, 3.3, VG, f ? [[1, 2, .3, 2.3], [l - 2.8, l - 1.8, .3, 2.3]] : [], { ban: 0, kinh: ['cua_go_kinh', '#a83a2c'] }); b.tangZ = [3.3, 6.4]; soCua(l, 3.3, 6.4, VG, h ? deu(l, 3.2, 1.1, 4.1, 5.6) : [], { ban: 0, kinh: ['cua_go_kinh', '#a83a2c'] });
      b.hop(-.05, l + .05, 3.2, 3.36, 0, .08, DO, 'b'); b.hop(-.05, l + .05, 6.3, 6.46, 0, .1, DO, 'b'); if (f) for (const s of [.25, 2.7, l - 1.3, l - .25]) b.hop(s - .05, s + .05, 0, 6.3, 0, .1, son('#6a625a'), 'b'); });
    { const l = khung(NHA.vh[0][0], NHA.vh[0][1]), s = 16.6, H = 1.9, z = 6.46, TN = ['t_song', '#7f8a86']; for (const o of [0, -s]) { const A = [0, z, o], B = [l, z, o], C = [l / 2, z + H, o]; b.mat(...(o ? [B, A, C, C] : [A, B, C, C]), ['s_den', '#e4dcc4']); } b.tam(l / 2 - .3, l / 2 + .3, z + .5, z + 1.05, .02, ['cua_chop', '#4a4a48']); b.mat([-.2, z - .05, .25], [l / 2, z + H + .05, .25], [l / 2, z + H + .05, -s - .2], [-.2, z - .05, -s - .2], TN); b.mat([l / 2, z + H + .05, .25], [l + .2, z - .05, .25], [l + .2, z - .05, -s - .2], [l / 2, z + H + .05, -s - .2], TN);
      const r = khung(e(6880, .1), e(6520, .1)); b.hop(0, r, 0, .55, -.12, .12, ['g_do', '#a8563c'], 'd'); b.hop(0, r, .55, .63, -.16, .16, son('#c8beb0'), ''); b.tam(0, r, .63, 1.6, 0, ['sat', '#3a3d3e']); b.mat([r, .63, -.02], [0, .63, -.02], [0, 1.6, -.02], [r, 1.6, -.02], ['sat', '#3a3d3e']); for (const s of [.1, r * .33, r * .66, r - .1]) b.hop(s - .16, s + .16, 0, 1.75, -.16, .16, ['g_do', '#a8563c'], 'd');
      b.hop(r * .62, r * .62 + 2, 1.35, 2.4, .2, .24, son('#c81e1e'), ''); chuV(r * .62 + .1, r * .62 + 1.9, 1.45, 1.95, .245, 'KHU DÂN CƯ VĂN HOÁ', '#f8dc4c', { nen: '#c81e1e' }); chuV(r * .62 + .1, r * .62 + 1.9, 2.05, 2.3, .245, 'NHÀ VĂN HOÁ KHU DÂN CƯ', '#ffffff', { nen: '#c81e1e' }); } }
  dong('qt_so_y_te');
  // sân lát
  mo(); { const g = W(w(8800, 0)); b.datKhung([g[0], HE, -g[1]], [1, 0, 0], [0, 0, 1], M); const san = (P, m) => { const Q = P.map(q => { const [x, y] = W(q); return [(x - g[0]) / M, .008, -(y - g[1]) / M]; }), t = (Q[1][0] - Q[0][0]) * (Q[2][2] - Q[0][2]) - (Q[1][2] - Q[0][2]) * (Q[2][0] - Q[0][0]); b.mat(...(t < 0 ? Q : [...Q].reverse()), m); }, o4 = (f, a, c, p, q) => [f(a, p), f(c, p), f(c, q), f(a, q)], N1 = ['bt_loang', '#8f8f8b'], N2 = ['bt_loang', '#b8b2a4'];
    san(o4(w, 8765, 8955, .1, 14), N1); san(o4(w, 8560, 9480, 14, 20), N1); san(o4(w, 8560, 9480, 41, 47), N1); san(o4(w, 7860, 8560, .3, 11), N2); san(o4(w, 10120, 10290, .1, 14), ['gach_men', '#a8503c']); san(o4(w, 10290, 11130, .3, 4.5), N2);
    san(o4(e, 8300, 10190, 3, 14), N1); san(o4(e, 8565, 8765, .1, 3), N1); san(o4(e, 6030, 6540, .3, 41), N2); }
  dong('qt_san');
  return chu;
}
