// Đường Hồng Quang (28/12/2026) : bốn tòa LE chọn dựng kỹ. Từ nam lên bắc : khách sạn Hoa Hồng cũ (số 3, đông), hội trường Đảng / Trung tâm Văn hóa Nghệ thuật (số 5, đông),
// Bảo tàng Hải Dương (tây), nhà Liên hiệp các hội (số 12, tây, màu vàng năm 2017). Khối còn lại của phố ở quy_hoach_so_do.js, nhà ống ở nha/hong_quang.json.
// Số đo : mái trên ảnh vệ tinh trừ độ ngả, chiều cao tính từ Street View 7/2017 và 6/2025. Toạ độ [d, o] theo tim phố, o = mét, dương = tây.
// Đoán : mặt sau cả bốn tòa, mặt bên hội trường (chỉ thấy một góc), bên trong hành lang.
// Tấm bề mặt của ChatGPT : ảnh cg_hq_… trong nha/anh2.js ; chưa có ảnh nào thì khối vẫn dựng bằng vật liệu thường.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { coAnh } from '../nha/nha.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { TRUC } from './quy_hoach_so_do.js';
import { dungCayGia } from './via_rieng.js';
const M = 39.37, T = TRUC.HQ;
const tim = d => { let i = 0; while (i < T.length - 2 && T[i + 1][2] <= d) i++; const [a, b] = [T[i], T[i + 1]], k = (d - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
export const W = (d, o) => { const [x, y] = tim(d), A = tim(d - 60), B = tim(d + 60), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [x - (B[1] - A[1]) / l * o * M, y + (B[0] - A[0]) / l * o * M]; };
// khối nhà : [đầu trái, đầu phải khi đứng ngoài nhìn vào, sâu, cao]
const NHA = {
  ks: [[6765, -39.5], [4685, -39.5], 16, 18], ksThap: [[5274, -38.1], [4938, -38.1], 6, 19], ksPhu: [[4490, -36], [3530, -36], 17, 7],
  vh: [[10005, -74], [8835, -74], 10, 10.8], vhSau: [[9745, -84], [9035, -84], 33, 10], vhMai: [[9650, -18.6], [8640, -18.6], 3.4, 3],
  bt: [[11235, 44.5], [12760, 44.5], 19, 9], btHien: [[11530, 39], [12240, 39], 5.5, 9], btHai: [[11330, 68], [12595, 68], 14, 8], btBa: [[11320, 86], [12650, 86], 10, 5], btDinh: [[13415, 72], [14710, 72], 20, 6],
  lh: [[13140, 19], [15196, 19], 10.5, 14.2], lhThang: [[15196, 18.6], [15400, 18.6], 11, 15], lhSau: [[14170, 34], [15210, 34], 7, 7.5],
};
const RAO_KS = [[6035, -14.7], [5640, -14.7], [5450, -14.7], [4910, -14.7]], RAO_VH = [[10480, -14.7], [9650, -14.7], [9320, -14.7], [8525, -14.7]], RAO_BT = [[11080, 17.7], [11750, 17.7], [12130, 17.7], [12570, 17.7]], RAO_LH = [[13240, 17.4], [13378, 17.4], [14176, 17.4], [14360, 17.4], [15190, 17.4], [15345, 17.4]];
const HO = [13230, 60];   // hồ tròn của bảo tàng
export const khoiNha = ([A, B, s, h]) => { const [P, Q] = [W(...A), W(...B)], l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = -(Q[1] - P[1]) / l * s * M, v = (Q[0] - P[0]) / l * s * M; return [[P, Q, [Q[0] + u, Q[1] + v], [P[0] + u, P[1] + v]], -1, h]; };
const vuong = (d, o, r) => [W(d - r, o - r / M), W(d + r, o - r / M), W(d + r, o + r / M), W(d - r, o + r / M)].reverse();
export const boThua = J => boKhoiTho(J, Object.values(NHA).map(e => khoiNha(e)[0]));
// cây trong sân và vỉa hè : [d, o, loài, cao, tán, dày] ; cây cổ thụ : CO_THU
const CAY = [[5750, -33, 'cau_vua', 10.5, 5, 2], [5400, -32.5, 'cau_vua', 12, 6, 2], [6020, -32, 'cay_non', 5, 4, 2],
  [10250, -30, 'hoang_nam', 13, 3.5, 2], [10380, -48, 'hoang_nam', 16, 4, 2], [10475, -62, 'sau', 9, 8, 2], [8740, -52, 'cau_vua', 9, 5, 2], [8640, -34, 'phuong', 12, 11, 1], [8560, -62, 'phuong', 13, 12, 2], [8700, -92, 'sau', 12, 10, 2], [9960, -100, 'sau', 11, 9, 2], [9150, -45, 'la_ru', 4, 3, 2], [9640, -45.5, 'la_ru', 4.5, 3, 2],
  [11190, 24, 'sau', 13, 13, 2], [12420, 25, 'sau', 13, 12, 2], [12540, 34, 'bang', 9, 9, 2], [11640, 29, 'la_ru', 5, 5, 2], [11160, 38, 'hoang_nam', 9, 3, 2], [12700, 30, 'sau', 11, 10, 1]];
// bụi cắt tròn : [d, o, bán kính] , cùng kiểu với bụi trên dải phân cách
const BUI = [[5907, -31.9, 0.56], [5859, -31.5, 0.45], [5615, -33.1, 0.62], [5482, -33.5, 0.56], [5980, -15.7, 0.73], [5872, -15.6, 0.67], [5762, -15.7, 0.76], [5324, -15.6, 0.7], [5206, -15.7, 0.78], [5088, -15.6, 0.67], [4970, -15.7, 0.73], [9930, -72.4, 0.84], [9926, -46, 0.98], [9926, -36, 0.9], [9790, -72.4, 0.98], [9178, -46, 0.9], [9178, -36, 0.84], [8890, -72.4, 0.9], [8922, -46, 0.84], [8922, -36, 0.98], [14430, 18.3, 0.62], [14706, 18.3, 0.62], [14982, 18.3, 0.62]];
const CO_THU = () => [[9560, -12.2, 'phuong', 13, 14, [.8, -.6], 2.6, 1.1], [8420, -12.6, 'phuong', 12, 13, [-.7, .5], 2.2, 2.4], [12330, 13.5, 'sau', 14, 13, [.4, .6], 1.9, .4]].map(([d, o, mau, cao, tan, nghieng, than, xoay]) => { const [x, y] = W(d, o); return { x, y, mau, cao, tan, day: 1, nghieng, than, vo: [1, .97, .92], la: [1, 1, .95], xoay }; });
export function chuanBi({ V }) {
  if (V.that) for (const [d, o, m, h, t, k] of CAY) { const [x, y] = W(d, o); V.that.push([Math.round(x), Math.round(y), m, h, t, k]); }
  if (V.dao?.bui) for (const [d, o, r] of BUI) { const [x, y] = W(d, o); V.dao.bui.push([x, y, r]); }
  const day = (P, h = 2.1) => P.slice(1).map((q, i) => khoiNha([P[i], q, .24, h])), K = [...Object.entries(NHA).filter(([k]) => k !== 'vhMai').map(([, e]) => khoiNha(e)),
    ...day([RAO_KS[0], RAO_KS[1]]), ...day([RAO_KS[2], RAO_KS[3]]), ...day([RAO_VH[0], RAO_VH[1]], 2.7), ...day([RAO_VH[2], RAO_VH[3]], 2.7), ...day([RAO_BT[0], RAO_BT[1]]), ...day([RAO_BT[2], RAO_BT[3]]), ...day([RAO_LH[1], RAO_LH[2]], 2.4), ...day([RAO_LH[3], RAO_LH[4]]),
    khoiNha([[11750, 17.4], [11836, 17.4], .9, 4]), khoiNha([[12044, 17.4], [12130, 17.4], .9, 4]), [vuong(11380, 26, 150), -1, 1.1], [vuong(...HO, 160), -1, .6],
    ...CO_THU().map(c => [[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, e]) => [c.x + a * 20, c.y + e * 20]), -1, 6])];
  return K.map(([p, z0, z1]) => langTru({ p, z: [HE + z0 * M, HE + z1 * M] }));
}
export function dung({ V, sang, vN, vl, them, maxAniso }) {
  const C = congCu({ W, sang, vN, them }), { khung, luu, tra, xoay, son, bong, chuV, bienHop, mat, maiBon, maiHoi, maiBang, nha } = C, anhs = []; let b, D;
  const mo = () => { [b, D] = C.mo(); }, dong = t => { anhs.push(...b.anh); C.dong(t); };
  const quay = (P, Q, sau, f) => { const w = khung(P, Q), K = luu(); [0, 1, 2, 3].forEach(i => { tra(K); f(i, xoay(i, w, sau)); }); tra(K); return w; }, hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  const doi = (s, o, z = 0) => { const [g, r, n, t] = luu(); b.datKhung([g[0] + (r[0] * s + n[0] * o) * t, g[1] + z * t, g[2] + (r[2] * s + n[2] * o) * t], r, n, t); }, trong = f => { const K = luu(), z = b.tangZ; f(); tra(K); b.tangZ = z; };
  // dán tấm ảnh nếu đã có ; cat = [u0, v0, u1, v1] phần ảnh dùng tới (gốc dưới trái). Trả về true nếu dán
  const dan = (ten, s0, s1, z0, z1, o, cat = [0, 0, 1, 1], sm = 1) => { const t = 'cg_hq_' + ten; if (!coAnh(t)) return false; const [a, c, e, d] = cat; b.manh([[s0, z0, o], [s1, z0, o], [s1, z1, o], [s0, z1, o]], t, [[a, c], [e, c], [e, d], [a, d]], [sm, sm, sm, sm]); return true; };
  const danLat = (ten, s0, s1, z0, z1, o, r, h, sm = 1) => { if (!coAnh('cg_hq_' + ten)) return; const n = Math.max(1, Math.ceil((s1 - s0) / r - .02)), m = Math.max(1, Math.ceil((z1 - z0) / h - .02)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = s0 + i * r, e = Math.min(s1, a + r), y = z0 + j * h, d = Math.min(z1, y + h), u = (e - a) / r, v = (d - y) / h, x = (i + j) % 2; dan(ten, a, e, y, d, o, x ? [u, 0, 0, v] : [0, 0, u, v], sm); } };
  const song = (l0, l1, z0, z1, m, buoc = .13, day = .012) => { const n = Math.round((l1 - l0) / buoc); for (let i = 1; i < n; i++) { const x = l0 + (l1 - l0) * i / n; b.hop(x - day, x + day, z0, z1, -day, day, m, 'td'); } for (const z of [z0 + .1, z1 - .14]) b.hop(l0, l1, z, z + .04, -.02, .02, m, ''); };
  // mái ngói cong góc kiểu đình : bốn dốc võng, bờ nóc, bờ góc ; cong = độ vểnh góc (m)
  const maiDao = (w, sau, z, h, m, { ra = .7, cong = .35, noc = son('#6f7a88'), thu = 1, diem = son('#e9dcb4'), bo = .16 } = {}) => {
    const a = -ra, e = w + ra, p = ra, q = -sau - ra, k = Math.min(e - a, p - q) / 2 * thu, ngang = e - a >= p - q, y = (p + q) / 2, x = (a + e) / 2, R = ngang ? [[a + k, y], [e - k, y]] : [[x, q + k], [x, p - k]];
    const [L0, L1] = R, G = [[a, p], [e, p], [e, q], [a, q]], NOC = ngang ? [[L0, L1], [L1, L1], [L1, L0], [L0, L0]] : [[L1, L1], [L1, L0], [L0, L0], [L0, L1]], n = 8, v3 = [0, .35, .7, 1];
    const diemM = (i, t, v) => { const A = G[i], B = G[(i + 1) % 4], [Cc, Dd] = NOC[i], f = Math.abs(2 * t - 1) ** 5 * (1 - v) ** 2, X = A[0] + (B[0] - A[0]) * t, Y = A[1] + (B[1] - A[1]) * t, U = Cc[0] + (Dd[0] - Cc[0]) * t, S = Cc[1] + (Dd[1] - Cc[1]) * t; return [X + (U - X) * v, z + h * (.72 * v + .28 * v * v) + cong * f, Y + (S - Y) * v]; };
    b.hop(a + .06, e - .06, z - .2, z + .01, q + .06, p - .06, diem, '');
    for (let i = 0; i < 4; i++) { const l = Math.hypot(G[(i + 1) % 4][0] - G[i][0], G[(i + 1) % 4][1] - G[i][1]) / 1.2; for (let r = 0; r < 3; r++) for (let j = 0; j < n; j++) { const [t0, t1, u, v] = [j / n, (j + 1) / n, v3[r], v3[r + 1]], P = [diemM(i, t0, u), diemM(i, t1, u), diemM(i, t1, v), diemM(i, t0, v)], H = Math.hypot(k, h) / 1.2; b.mat(...P, m, [[t0 * l, u * H], [t1 * l, u * H], [t1 * l, v * H], [t0 * l, v * H]]); }
      for (let j = 0; j < n; j++) { const A = diemM(i, j / n, 0), B = diemM(i, (j + 1) / n, 0), d = i % 2 ? 0 : 0; b.mat([A[0], A[1] - .14, A[2] + d], [B[0], B[1] - .14, B[2] + d], B, A, noc); }
      for (let r = 0; r < 3; r++) { const A = diemM(i, 0, v3[r]), B = diemM(i, 0, v3[r + 1]); thanhXien(A, B, bo * .5, noc); } }
    const Z = z + h; if (ngang) b.hop(L0[0] - .1, L1[0] + .1, Z - .05, Z + bo * 1.9, y - bo * .6, y + bo * .6, noc, 'd'); else b.hop(x - bo * .6, x + bo * .6, Z - .05, Z + bo * 1.9, L0[1] - .1, L1[1] + .1, noc, 'd');
    return { goc: G.map((g, i) => diemM(i, 0, 0)), noc: R, z: Z + bo * 1.9 };
  };
  // thanh vuông nối hai điểm bất kì
  const thanhXien = (A, B, r, m) => { const d = B.map((v, i) => v - A[i]), l = Math.hypot(...d), n = Math.hypot(d[0], d[2]) || 1e-6, u = [-d[2] / n * r, 0, d[0] / n * r], k = [-(d[0] / l) * (d[1] / n) * r, n / l * r, -(d[2] / l) * (d[1] / n) * r], c = (P, i, j) => P.map((v, q) => v + u[q] * i + k[q] * j), G = [[1, -1], [1, 1], [-1, 1], [-1, -1]]; G.forEach(([i, j], q) => { const [x, y] = G[(q + 1) % 4]; b.mat(c(A, x, y), c(A, i, j), c(B, i, j), c(B, x, y), m); }); };
  // đầu đao : ảnh hoa văn hai mặt, chưa có ảnh thì khúc cong ba đoạn
  const dao = ([x, z, o], k, huong, o1 = 1) => { if (coAnh('cg_hq_BT_trang_tri1')) { const G = o1 === 1 ? [[x - k * .7, z - .12, o], [x + k * .7, z - .12, o], [x + k * .7, z - .12 + k * .63, o], [x - k * .7, z - .12 + k * .63, o]] : [[x - k * .75 * huong, z - .1, o], [x + k * .25 * huong, z - .1, o], [x + k * .25 * huong, z + k * .55, o], [x - k * .75 * huong, z + k * .55, o]]; b.manh(G, 'cg_hq_BT_trang_tri' + o1, o1 === 1 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[.42, .46], [1, .46], [1, 1], [.42, 1]]); return; } const m = son('#6f7a88'); [[-.1, 0, .28, .22], [.12, .16, .34, .42], [.02, .4, .2, .62]].forEach(([a, c, e, d]) => b.hop(x + Math.min(a, e) * k * huong - (huong < 0 ? (e - a) * k * 0 : 0), x + Math.min(a, e) * k * huong + Math.abs(e - a) * k, z + c * k, z + d * k, o - .06, o + .06, m, '')); };
  const vomTron = (s, z0, r, h, m, o) => D.tamGiac([[s - r, z0], [s + r, z0], ...D.cung(s, z0 + h - r, r, 10)].map(q => [...q, o]), m);
  const co = (s, o, z, h) => { D.tien(s, o, z, [[.035, 0], [.025, h]], son('#d8dadc'), 6); hai([[s, z + h - 1.15, o], [s + 1.25, z + h - 1.3, o + .2], [s + 1.25, z + h - .5, o + .2], [s, z + h - .3, o]], son('#d0221a')); D.tamGiac(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .08 : .2; return [s + .6 + Math.cos(a) * r, z + h - .82 + Math.sin(a) * r, o + .13]; }), son('#f2d437')); };

  // ================ số 3 : khách sạn Hoa Hồng bỏ không, năm tầng, chín trụ bê tông đứng
  mo();
  { const BT = ['s_loang', '#a89a7a'], DAM = ['s_loang', '#8f8872'], VANG = ['s_mua', '#c08a3c'], KEM = son('#d6cdb4'), KI = ['cua_kinh', '#3e3a34', '#4a5250'], [P, Q, sau] = NHA.ks, H = 17.4; b.tangZ = [0, H];
    const w = khung(P, Q), K = luu(), TR = Array.from({ length: 9 }, (_, k) => 6.6 + 3.7 * k), SAN = [[14.1, 15.8], [11.1, 12.9]];
    const khoang = (a, e, i) => {   // khoang giữa hai trụ : tường ba tầng dưới, hai lô gia, diềm có lỗ
      const x = (a + e) / 2, t = 'KS_khoang' + (i % 4 + 1), co_ = coAnh('cg_hq_' + t), ph = (z0, z1, v0, v1) => { b.tam(a, e, z0, z1, 0, BT); dan(t, a, e, z0, z1, .02, [0, v0, 1, v1]); };
      ph(0, 11.1, 0, .615); ph(12.9, 14.1, .7, .775); ph(15.8, H, .86, 1);
      for (const [z0, z1] of SAN) { b.tam(a, e, z0, z1, -1.5, VANG); b.mat([a, z0, -1.5], [a, z0, 0], [a, z1, 0], [a, z1, -1.5], VANG, null, .8); b.mat([e, z0, 0], [e, z0, -1.5], [e, z1, -1.5], [e, z1, 0], VANG, null, .8); bong(z0, DAM, a, e, -1.5, 0); b.mat([a, z1, -1.5], [e, z1, -1.5], [e, z1, 0], [a, z1, 0], DAM, null, .6); b.hop(x - .13, x + .13, z0, z1, -.32, -.06, KEM, 'td'); b.tam(x - .95, x - .25, z0, z1 - .15, -1.48, ['cua_go', '#6a4a34']); }
      for (const z of [9.9, 12.9, 14.1]) b.hop(a, e, z - .1, z + .06, 0, .16, DAM, 'b');
      if (!co_) { for (const z of [4.8, 8]) for (const q of [-.55, .55]) { b.tam(x + q - .28, x + q + .28, z, z + 1.25, .02, KI); b.hop(x + q - .32, x + q + .32, z - .08, z, 0, .1, DAM, 'b'); } for (const q of [-.35, .35]) b.tam(x + q - .16, x + q + .16, 16.5, 16.95, .02, son('#2c2a26')); }
      if (co_) { for (const z of [4.35, 7.65]) if ((i * 7 + z * 20) % 4 > .5) { b.hop(x + .02, x + .82, z, z + .56, .02, .36, son('#d8d4c8'), 'b'); b.tam(x + .1, x + .55, z + .06, z + .5, .37, son('#6c6c6a')); } }
      else for (let j = 0; j < 2; j++) if ((i * 7 + j * 3) % 5 < 3) { const s = x + (j ? .5 : -.5), z = [6.5, 9.35][(i + j) % 2]; b.hop(s - .42, s + .42, z, z + .56, .1, .42, son('#e4e2da'), 'b'); b.tam(s - .3, s + .12, z + .07, z + .49, .43, ['son', '#77787a']); } };
    TR.forEach((x, i) => { b.hop(x - .8, x + .8, 0, 18, -.1, .95, BT, 'bd'); dan('KS_tru' + (i % 6 + 1), x - .8, x + .8, 0, 18, .97); if (i) khoang(TR[i - 1] + .8, x - .8, i); });
    khoang(4.2, 5.8, 9); khoang(37, 37.9, 10);
    // đầu bắc : hai vách bê tông vươn ra, khung hở trên nóc, tường dưới có cửa sổ
    for (const x of [0, 3.9]) b.hop(x, x + .3, 9.9, 17.9, -5, 1.9, BT, ''); b.hop(0, 4.2, 0, 9.9, -.1, 1.2, BT, 'bd'); b.hop(-.1, 4.3, 16.6, 17, -4.8, 1.2, DAM, ''); b.hop(.3, 3.9, 9.9, 11, .9, 1.1, BT, ''); b.hop(.3, 3.9, 12.9, 14.1, .7, .95, DAM, ''); for (const z of [9.9, 13]) { b.tam(.3, 3.9, z, z + 3, -2.6, VANG); bong(z + .02, DAM, .3, 3.9, -2.6, 1); b.hop(1.9, 2.2, z, z + 3.6, .5, .8, KEM, 'td'); } for (const z of [4.8, 8]) for (const q of [1.1, 3]) b.tam(q - .5, q + .5, z, z + 1.3, 1.22, KI);
    // hai khoang phía nam : mỗi tầng một cửa sổ, sát tháp
    b.tam(46.4, w, 0, H, 0, BT); for (let f = 0; f < 5; f++) for (const x of [48, 51.1]) { const z = 1.4 + f * 3.25; b.tam(x - .7, x + .7, z, z + 1.4, .02, KI); b.hop(x - .85, x + .85, z + 1.4, z + 1.52, 0, .35, DAM, 'b'); } for (const x of [46.5, 49.4, w - .35]) b.hop(x, x + .3, 0, 17.8, 0, .5, BT, 'bd');
    // hông, lưng, mái
    for (const i of [1, 2, 3]) { tra(K); const l = xoay(i, w, sau); mat(l, [3.6, 3.3, 3.3, 3.2, 4].map((h, f) => [h, i === 2 ? 'cua' : f && f < 4 ? 'cua' : 'dac']), { m: BT, vien: DAM, nhip: i === 2 ? 3.7 : 5, khungC: '#5a5246', kinh: '#3c4444' }); } tra(K); b.tangZ = [H, H + 1];
    maiBang(w, sau, H, BT, .5, 0); for (let x = 8; x < 36; x += 9) b.hop(x, x + 2.4, H, H + 1.3, -9, -7, DAM, 'd');
    // tháp thang máy : tường đặc loang
    { tra(K); const [A, B, s, h] = NHA.ksThap; const l = khung(A, B), N = luu(); b.tangZ = [0, h]; for (let i = 0; i < 4; i++) { tra(N); const q = xoay(i, l, s); b.tam(0, q, 0, h, 0, BT); if (!i) dan('KS_thap', 0, q, 0, h, .02); } tra(N); b.hop(-.35, l + .15, h - .55, h, -s - .1, .15, DAM, ''); b.tam(2.2, 3.4, 0, 2.3, .03, ['sat', '#8a6a4a']); tra(K); }
    // nhà phụ xanh ngọc, mái tôn đỏ dưới chân
    const NG = ['s_mua', '#7cc4c0'], NG2 = son('#8fd0cc'); b.tangZ = [0, 3.6];
    b.hop(23.4, 28.8, .7, 3.5, .9, 5.4, son('#dfe4de'), 'bd'); b.hop(23.2, 29, 3.1, 3.75, .9, 5.7, NG2, 'b'); if (!dan('KS_sanh1', 23.4, 28.8, .7, 3.75, 5.72, [0, .17, 1, 1])) { b.tam(24.2, 28, .75, 2.9, 5.42, ['cua_kinh', '#dfe4e2', '#33403e']); } for (let i = 0; i < 4; i++) b.hop(23.4 - i * .1, 28.8 + i * .1, 0, .7 - i * .18, 5.3, 5.75 + i * .32, ['gach_men', '#a86a50'], 'bd');
    b.hop(29.4, 37, 0, 3.3, .9, 5, NG, 'bd'); b.hop(29.2, 37.2, 2.75, 3.4, .9, 5.2, NG2, 'b'); if (!dan('KS_sanh2', 29.4, 37, 0, 3.4, 5.22)) { b.tam(33.4, 36.6, 0, 2.5, 5.04, son('#23201c')); trong(() => { doi(0, 5.1); song(33.4, 36.6, .05, 2.5, son('#8a5a3a'), .16, .018); }); b.tam(29.9, 32, .9, 2.4, 5.04, son('#2c3230')); }
    for (const [x, y] of [[14, 6.6], [18, 6.6], [22.4, 6.6]]) b.hop(x - .06, x + .06, 0, 2.7, y - .06, y + .06, son('#5a5450'), ''); { const G = [[13.4, 2.7, 7.2], [23, 2.7, 7.2], [23, 4.3, .95], [13.4, 4.3, .95]]; b.mat(...G, ['t_song', '#b0382c']); b.mat(G[1], G[0], G[3], G[2], ['t_song', '#8a3a30'], null, .6); }
    // nhà mái bằng thấp phía nam
    { const [A, B, s] = NHA.ksPhu, [l, z] = nha(A, B, s, [3.6, 3.3], [['cua'], ['cua'], ['cua'], ['cua']], { m: ['s_mua', '#d8d2c0'], vien: son('#c4bca8'), nhip: 3.9, khungC: '#6a5a48', kinh: '#46565a' }); maiBang(l, s, z, ['s_mua', '#d8d2c0'], .7, .3); }
    // cổng : bốn trụ gạch đỏ, cổng phụ ; rào thấp song sắt cũ, bụi cây cắt tròn
    { const l = khung(RAO_KS[1], RAO_KS[2]), DO = ['gach', '#a8322a'], TT = son('#8e2a24'); b.tangZ = [0, 2.6]; for (const [x, h, r] of [[-1.7, 2, .3], [0, 2.5, .38], [l, 2.5, .38], [l + 1.7, 2, .3]]) { b.hop(x - r, x + r, 0, h, -r, r, DO, 'd'); b.hop(x - r - .07, x + r + .07, h - .35, h - .2, -r - .07, r + .07, TT, ''); b.hop(x - r - .06, x + r + .06, h, h + .12, -r - .06, r + .06, TT, ''); } b.tam(-.2, .2, 1.75, 1.98, .4, son('#1d4f9c')); for (const [a, e] of [[-1.4, -.38], [l + .38, l + 1.4]]) trong(() => { b.hop(a, e, .15, .8, -.02, .02, son('#5a3028'), ''); song(a, e, .8, 1.5, son('#4a2a24')); }); }
    for (const [A, B] of [[RAO_KS[0], [5707, -14.7]], [[5383, -14.7], RAO_KS[3]]]) C.rao([A, B], 2.9, l => { b.tangZ = [0, 1.6]; b.hop(0, l, 0, .42, -.12, .12, ['s_reu', '#9a9080'], 'd'); song(.1, l - .1, .42, 1.35, son('#4a3a34')); b.hop(-.13, .13, 0, 1.6, -.13, .13, ['s_reu', '#a89c88'], 'd'); });
  }
  dong('hq_khach_san');

  // ================ số 5 : hội trường Đảng, ốp đá hồng nâu, sáu cột tròn trắng
  mo();
  { const DA = ['d_hong', '#b98672'], DA2 = son('#a87462'), TRANG = son('#ecebe4'), KI = ['cua_kinh', '#4a2f26', '#39434a'], [P, Q, sau, H] = NHA.vh; b.tangZ = [0, H];
    const op = (a, e, z0, z1, o) => { b.tam(a, e, z0, z1, o, DA); danLat('VH_da', a, e, z0, z1, o + .015, 6, 6); };
    const w = khung(P, Q), K = luu(), a = (w - 18.6) / 2, e = w - a, zm = 9.2, sau0 = 2.8;
    op(0, a, 0, 10.1, 0); op(e, w, 0, 10.1, 0); op(a, e, zm, 10.1, 0); b.mat([a, zm, -sau0], [e, zm, -sau0], [e, zm, 0], [a, zm, 0], TRANG, null, .75); b.mat([a, 0, -sau0], [a, 0, 0], [a, zm, 0], [a, zm, -sau0], DA, null, .8); b.mat([e, 0, 0], [e, 0, -sau0], [e, zm, -sau0], [e, zm, 0], DA, null, .8);
    b.tam(a, e, .75, zm, -sau0, DA); const n = 7, c = 18.6 / n;
    if (!dan('VH_trong', a, e, .75, zm, -sau0 + .02)) for (let i = 0; i < n; i++) { const x = a + c * (i + .5); b.tam(x - .85, x + .85, .8, 3.9, -sau0 + .02, ['cua_go_kinh', '#4a2f26', '#39434a']); b.tam(x - .8, x + .8, 5.2, 8.2, -sau0 + .02, KI); b.hop(x - .95, x + .95, 8.2, 8.4, -sau0, -sau0 + .2, DA2, 'b'); b.hop(x - .95, x + .95, 5.05, 5.2, -sau0, -sau0 + .3, DA2, 'b'); }
    b.hop(a, e, 4.35, 4.75, -sau0, -sau0 + .5, DA2, 'b');
    for (let i = 1; i < n; i++) D.tien(a + c * i, -.55, .75, [[.5, 0], [.5, .22], [.4, .3], [.39, 3], [.35, zm - 1.15], [.44, zm - 1.05], [.44, zm - .75]], TRANG, 16);
    b.hop(a, e, 0, .75, -sau0, .2, ['da', '#b4aca0'], 'bd'); for (let i = 0; i < 5; i++) b.hop(a + .3, e - .3, 0, .6 - i * .13, .2 + i * .34, .54 + i * .34, ['da', '#bcb4a8'], 'bd');
    // hông và lưng khối trước : hai hàng cửa sổ hẹp có gờ đá
    const cuaHong = (l, z0, so, o = .02) => { const k = l / so; for (let i = 0; i < so; i++) { const x = k * (i + .5); for (const [z, h] of z0) { b.tam(x - .6, x + .6, z, z + h, o, KI); b.hop(x - .75, x + .75, z - .14, z, 0, .16, DA2, 'b'); b.hop(x - .75, x + .75, z + h, z + h + .16, 0, .26, DA2, 'b'); for (const q of [-.75, .63]) b.hop(x + q, x + q + .12, z, z + h, 0, .14, DA2, 'btd'); } } };
    for (const i of [1, 2, 3]) { tra(K); const l = xoay(i, w, sau); op(0, l, 0, 10.1, 0); cuaHong(l, [[1.3, 2.3], [5.4, 2.4]], i === 2 ? 9 : 3); b.hop(0, l, 4.35, 4.6, 0, .1, DA2, 'b'); }
    tra(K); b.hop(-.9, w + .9, 10.1, 10.45, -sau - .6, 1, ['s_mua', '#c09484'], ''); b.hop(-.95, w + .95, 10.45, 10.8, -sau - .65, 1.05, DA2, ''); bong(10.82, ['bt_loang', '#a8a498'], -.9, w + .9, -sau - .6, 1); for (let x = 1; x < w; x += 4.6) { b.hop(x - .04, x + .04, 10.8, 11.25, .5, .58, son('#8a8a88'), ''); b.hop(x - .16, x + .16, 11.2, 11.36, .45, .85, son('#5a5c5e'), ''); }
    // khối khán phòng phía sau : tường đá, trụ áp, mái tôn đỏ hai dốc
    { const [A, B, s, h] = NHA.vhSau, l = khung(A, B), N = luu(); for (let i = 1; i < 4; i++) { tra(N); const q = xoay(i, l, s), m = i === 2 ? 4 : 8; b.tangZ = [0, h]; if (!(i !== 2 && dan('VH_hong', 0, q, 0, h, .02))) cuaHong(q, [[1.3, 2.2], [5.6, 2.4]], m); op(0, q, 0, h, 0); for (let j = 0; j <= m; j++) { const x = Math.min(q - .2, Math.max(.2, q * j / m)); b.hop(x - .2, x + .2, 0, h, 0, .22, DA2, 'bd'); } b.hop(-.3, q + .3, h - .35, h, 0, .45, DA2, 'b'); } tra(N); xoay(1, l, s); maiHoi(s, l, h, 2.6, ['t_song', '#a8483a'], DA, .55); tra(N);
      b.hop(l * .25, l * .75, 0, 5, -s - 3.5, -s, DA, 'd'); }
    // mái che bê tông trắng sau tường tranh
    { const [A, B, s] = NHA.vhMai, l = khung(A, B), X = ['s_nhe', '#e6e8e6']; b.hop(0, l, 2.75, 3.1, -s, 0, X, ''); b.hop(0, l, 0, 2.75, -s, -s + .15, X, ''); for (let x = .4; x < l; x += 4.2) b.hop(x - .12, x + .12, 0, 2.75, -.4, -.16, X, 'td'); }
    // vườn : luống hàng rào xén, chậu bồn
    { khung([10005, -70], [8835, -70]); for (const [x, y] of [[1, 8.5], [21.5, 29]]) for (const o of [10, 44]) b.hop(x, y, 0, .7, o, o + .8, son('#4a7a3a'), 'd'); }
  }
  dong('hq_hoi_truong');
  // ---- tường tranh cổ động, trụ gạch, cổng biển xanh
  mo();
  { const GA = ['gach', '#a85a40'], XM = son('#cfc8b8'), MAU = ['#d8442c', '#e08a2a', '#2a62b4', '#d8c23a', '#3a7ac0', '#c83a2c'];
    const tranh = (A, B, o, dau) => C.rao([A, B], o, (l, j, n) => { b.tangZ = [0, 2.6]; b.hop(0, l, 0, .4, -.14, .14, ['s_reu', '#b8b0a0'], 'd'); b.hop(.3, l - .3, .4, 2.55, -.07, .07, son('#e8e4d8'), 'd'); const i = (j + dau) % 6; if (!dan('VH_tranh' + (i + 1), .36, l - .36, .46, 2.5, .09)) { b.tam(.36, l - .36, .46, 2.5, .09, son(MAU[i])); b.tam(l * .3, l * .7, .7, 1.9, .1, son(MAU[(i + 3) % 6])); } b.hop(-.28, .28, 0, 2.75, -.28, .28, GA, 'd'); b.hop(-.34, .34, 2.75, 2.88, -.34, .34, XM, ''); b.hop(-.2, .2, 2.88, 3, -.2, .2, XM, 'd'); if (j === n - 1) { b.hop(l - .28, l + .28, 0, 2.75, -.28, .28, GA, 'd'); b.hop(l - .34, l + .34, 2.75, 2.88, -.34, .34, XM, ''); } });
    tranh([10480, -14.7], [9707, -14.7], 3.9, 2); tranh([9270, -14.7], [8525, -14.7], 3.9, 0);
    const l = khung([9650, -14.7], [9320, -14.7]); b.tangZ = [0, 3.4];
    for (const x of [0, l]) { b.hop(x - .5, x + .5, 0, 3.1, -.5, .5, GA, 'd'); b.hop(x - .6, x + .6, 3.1, 3.3, -.6, .6, XM, ''); b.hop(x - .4, x + .4, 3.3, 3.5, -.4, .4, XM, 'd'); } b.hop(-1.45, -1.35, 0, 2.2, -.1, .1, GA, 'd'); b.hop(l + 1.3, l + 1.4, 0, 2.2, -.1, .1, GA, 'd');
    // biển cong nhẹ trên khung sắt
    { const n = 8, r = .55, z = x => 4.05 + r * Math.sin(Math.PI * x / l), XA = son('#23409c'); for (let i = 0; i < n; i++) { const x0 = -.6 + (l + 1.2) * i / n, x1 = -.6 + (l + 1.2) * (i + 1) / n, f = x => z(Math.min(l, Math.max(0, x))), G = [[x0, f(x0), .1], [x1, f(x1), .1], [x1, f(x1) + 1.15, .1], [x0, f(x0) + 1.15, .1]]; hai(G, XA); thanhXien([x0, f(x0), .05], [x1, f(x1), .05], .04, son('#9aa0a4')); } for (const x of [.1, l - .1]) b.hop(x - .05, x + .05, 3.4, 4.9, -.05, .05, son('#9aa0a4'), ''); chuV(.2, l - .2, 4.55, 5.05, .13, 'TRUNG TÂM VĂN HÓA NGHỆ THUẬT', '#e84a3a', { nen: '#23409c' }); chuV(l * .22, l * .78, 5.12, 5.38, .13, 'SỞ VĂN HÓA, THỂ THAO VÀ DU LỊCH TỈNH HẢI DƯƠNG', '#ffffff', { nen: '#23409c' }); }
    for (const [x0, x1, d] of [[.5, l / 2, 0], [l / 2, l - .5, 0]]) { song(x0 + .04, x1 - .04, .1, 1.95, son('#23262a'), .14, .014); b.hop(x0 + .04, x1 - .04, .1, .55, -.012, .012, son('#23262a'), ''); }
    // nhà trực trắng mái đua cạnh cổng, bảng thủ tục
    { const q = khung([8650, -15.4], [8530, -15.4]); void q; }
  }
  dong('hq_hoi_truong_rao');

  // ================ bảo tàng : hai tầng vàng kem, mái ngói nâu cong góc, hiên ba vòm
  const NGOI_N = ['n_do', '#7c5c4c'], NGOI_D = ['n_do', '#cc5a3a'], VK = '#e9d9a8';
  mo();
  { const X = ['s_nhe', VK], V = son('#f1e6c4'), GO = ['cua_go', '#6e4226'], TOI = ['son', '#2e211a'], DA = ['da', '#c4bcae'], NN = son('#b9ac94'), [P, Q, sau] = NHA.bt, z0 = 1.2, z1 = 5.2, z2 = 8.9;
    const cuaSo = (x, z, h, r = .7) => { b.tam(x - r, x + r, z, z + h, .02, ['cua_go_kinh', '#5e3a24', '#3c464a']); b.hop(x - r - .12, x + r + .12, z + h, z + h + .14, 0, .22, V, 'b'); b.hop(x - r - .12, x + r + .12, z - .12, z, 0, .16, V, 'b'); };
    const w = quay(P, Q, sau, (i, l) => { b.tangZ = [0, z2]; b.hop(0, l, 0, z0, -.1, .15, DA, 'bd'); b.tam(0, l, z0, z2, 0, X); const n = Math.round(l / 3.6), k = l / n; for (let j = 0; j < n; j++) { const x = k * (j + .5); if (!i && x > 7 && x < 26) continue; cuaSo(x, z0 + 1, 2.1); cuaSo(x, z1 + 1.1, 1.7); } for (let j = 0; j <= n; j++) { const x = Math.min(l - .22, Math.max(.22, k * j)); b.hop(x - .22, x + .22, z0, z2, 0, .14, V, 'bd'); } b.hop(0, l, z1 - .1, z1 + .15, 0, .2, V, 'b'); }), K = luu();
    // diềm ngói quanh tầng một
    for (let i = 0; i < 4; i++) { tra(K); const l = xoay(i, w, sau), g = 1.5; b.mat([-g, z1 - .55, g], [l + g, z1 - .55, g], [l, z1 + .35, 0], [0, z1 + .35, 0], NGOI_N, [[0, 0], [(l + 2 * g) / 1.2, 0], [l / 1.2 + 1.2, 1.4], [1.2, 1.4]]); b.mat([-g, z1 - .7, g], [l + g, z1 - .7, g], [l + g, z1 - .55, g], [-g, z1 - .55, g], NN); b.mat([l + g, z1 - .7, g], [-g, z1 - .7, g], [0, z1 - .3, 0], [l, z1 - .3, 0], V, null, .7); thanhXien([-g, z1 - .5, g], [0, z1 + .4, 0], .09, NN); }
    tra(K); { const R = maiDao(w, sau, z2 + .2, 3.4, NGOI_N, { ra: 1.2, cong: .55, noc: NN, thu: .92 }); for (const [x, y] of R.noc) dao([x, R.z - .1, y], .9, x < w / 2 ? -1 : 1); }
    // khối hiên : ba cửa vòm gỗ, ba vòm lô gia tầng hai, bậc thềm rộng
    const [A, B, s] = NHA.btHien, l = khung(A, B), KH = luu(), n = 3, cg = 4.1, x0 = l / 2 - cg, rO = 1.35; b.tangZ = [0, z2];
    const hien = (zc, h, lo) => { const L = [0, 1, 2].map(i => D.vom(x0 + cg * i, zc, zc + h - rO, rO, 10)); return L; };
    b.hop(-.4, l + .4, 0, z0, -s, 1.6, DA, 'bd'); for (let i = 0; i < 7; i++) b.hop(l / 2 - 6.6, l / 2 + 6.6, 0, z0 - (i + 1) * .16, 1.6 + i * .34, 1.94 + i * .34, DA, 'bd'); for (const e of [-1, 1]) b.hop(l / 2 + e * 7 - .35, l / 2 + e * 7 + .35, 0, z0 + .15, 1.6, 3.6, X, 'bd');
    D.tuong([[0, z0], [l, z0], [l, z1], [0, z1]], hien(z0 + .02, 3.35), 0, X, .35, V); for (let i = 0; i < 3; i++) { const x = x0 + cg * i; b.tam(x - rO, x + rO, z0, z0 + 3.4, -.34, GO); if (coAnh('cg_hq_BT_cua1')) dan('BT_cua1', x - rO, x + rO, z0, z0 + 3.4, -.32, [.215, .02, .785, .885]); D.vanh(x, z0 + 3.37 - rO, rO, rO + .16, 0, .1, V, 12); }
    for (let i = 0; i < 4; i++) { const x = x0 + cg * (i - .5); D.tien(x, .42, z0, [[.34, 0], [.34, .16], [.26, .24], [.24, 1.9], [.21, 3.1], [.32, 3.25], [.34, 3.5]], V, 12); }
    b.hop(-.2, l + .2, z1 - .5, z1 - .12, -.05, .85, V, ''); if (!dan('BT_bien2', l / 2 - 4, l / 2 + 4, z1 - .5, z1 - .1, .87)) chuV(l / 2 - 4.2, l / 2 + 4.2, z1 - .46, z1 - .16, .87, 'BẢO TÀNG TỈNH HẢI DƯƠNG', '#a8281e', { nen: '#f1e6c4' });
    b.tangZ = [z1, z2]; D.tuong([[0, z1], [l, z1], [l, z2], [0, z2]], hien(z1 + .25, 2.75), 0, X, .3, V); b.tam(.3, l - .3, z1, z2, -1.9, TOI); bong(z1 + .02, DA, 0, l, -2, 0); for (let i = 0; i < 3; i++) { const x = x0 + cg * i; b.tam(x - 1.05, x + 1.05, z1, z1 + 2.5, -1.88, ['cua_go_kinh', '#5e3a24', '#2c3436']); b.hop(x - rO, x + rO, z1 + 1.05, z1 + 1.15, -.24, -.12, son('#5a3a26'), ''); for (let q = 1; q < 14; q++) { const y = x - rO + 2 * rO * q / 14; b.hop(y - .025, y + .025, z1 + .25, z1 + 1.05, -.2, -.16, son('#5a3a26'), 'td'); } D.vanh(x, z1 + 3 - rO, rO, rO + .12, 0, .08, V, 12); }
    for (const x of [x0 - cg / 2 - 1.2, x0 + cg * 2.5 + 1.2]) { cuaSo(x, z0 + 1, 2, .55); cuaSo(x, z1 + 1.1, 1.6, .55); }
    for (const e of [1, 3]) { tra(KH); const q = xoay(e, l, s); b.tangZ = [0, z2]; b.tam(0, q, z0, z2, 0, X); cuaSo(q / 2, z0 + 1, 2); cuaSo(q / 2, z1 + 1.1, 1.7); } tra(KH);
    b.hop(-.25, l + .25, z2 - .15, z2 + .2, -s, .3, V, ''); { const R = maiDao(l, s + 5, z2 + .3, 2.7, NGOI_N, { ra: 1, cong: .5, noc: NN, thu: .95 }); for (const [x, y] of R.noc) dao([x, R.z - .1, y], .8, x < l / 2 ? -1 : 1); } co(l / 2 - 4.6, .6, z2 - 1, 3.4); co(l / 2 + 4.6, .6, z2 - 1, 3.4);
    // các nhà sau : nhà hai tầng, dãy kho, nhà đình bên hồ tròn
    tra(K); { const q = { m: X, vien: V, nhip: 3.6, khungC: '#5e3a24', kinh: '#46525a' }; let [r, z] = nha(...NHA.btHai.slice(0, 3), [4.2, 3.8], [['hanh', 'cua'], ['cua'], ['cua'], ['cua']], q); maiDao(r, 14, z + .2, 3, NGOI_N, { ra: 1, cong: .4, noc: NN }); [r, z] = nha(...NHA.btBa.slice(0, 3), [4.6], [['cua'], ['cua'], ['cua'], ['cua']], q); maiHoi(r, 10, z, 2.2, NGOI_N, X, .6); [r, z] = nha(...NHA.btDinh.slice(0, 3), [5], [['hanh'], ['cua'], ['cua'], ['hanh']], { ...q, m: ['s_nhe', '#e4d4a4'] }); maiDao(r, 20, z + .1, 4.6, NGOI_N, { ra: 1.6, cong: .7, noc: NN }); }
    { khung([HO[0], HO[1]], [HO[0] + 100, HO[1]]); D.tien(0, 0, 0, [[4.2, 0], [4.2, .5], [3.8, .5], [3.8, .3], [0, .3]], DA, 24); D.tien(0, 0, .31, [[3.8, 0], [0, .005]], son('#4a7a78'), 24); D.tien(0, 0, .3, [[.9, 0], [.6, .5], [.8, .9], [.3, 1.3], [0, 1.9]], ['da', '#9a948a'], 9); }
    // máy bay MiG-21 số 5267 trên bệ, mũi chếch về cổng
    { khung([11300, 30], [11520, 22.5]); const BAC = son('#aeb4b8'), BAC2 = son('#8f979c'), L = 13.5, tr = x => 2 + (x + 3) * .055, nx = 12, vong = [[-3.4, .52], [-2.6, .62], [0, .64], [4, .64], [8, .56], [10.2, .44]];
      const R = ([x, r]) => Array.from({ length: nx }, (_, i) => { const a = i / nx * 2 * Math.PI; return [x, tr(x) + Math.cos(a) * r, Math.sin(a) * r]; }); for (let j = 0; j + 1 < vong.length; j++) { const p = R(vong[j]), q = R(vong[j + 1]); for (let i = 0; i < nx; i++) { const k = (i + 1) % nx; b.mat(p[k], q[k], q[i], p[i], BAC); } } void L;
      { const p = R(vong[0]); D.tamGiac([...p].reverse(), son('#3a3632')); D.tamGiac(p, son('#3a3632')); const q = R(vong[5]), c = 11.3; for (let i = 0; i < nx; i++) { const k = (i + 1) % nx; b.mat(q[k], [c, tr(c), 0], [c, tr(c), 0], q[i], son('#5f7a62')); } }
      for (const e of [-1, 1]) { const z = tr(1), H4 = [[-1.6, z - .06, e * .6], [4.2, z + .12, e * .6], [-1, z - .06, e * 3.55], [-1.6, z - .06, e * 3.55]]; hai(H4, BAC2); hai([[-3.6, tr(-3), e * .5], [-1.7, tr(-2), e * .5], [-3.4, tr(-3), e * 1.8], [-3.9, tr(-3), e * 1.8]], BAC2); }
      hai([[-3.6, tr(-3) + .5, 0], [.8, tr(0) + .6, 0], [-3.1, tr(-3) + 2.4, 0], [-4, tr(-3) + 2.4, 0]], BAC); for (const y of [-.03, .03]) chuV(-3.4, -1.7, tr(-3) + 1, tr(-3) + 1.7, y, '', '#c8261e');
      { const Z = tr(6.4); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, e = (i + 1) / 6 * Math.PI; b.mat([5, Z + .5, Math.cos(e) * .1], [7.6, Z + .45, Math.cos(e) * .36], [7.6, Z + .45 + Math.sin(a) * .4, Math.cos(a) * .36], [5, Z + .5 + Math.sin(a) * .2, Math.cos(a) * .1], ['kinh_o', '#8f979c', '#5a6a70']); } }
      chuV(7, 9, tr(8) - .28, tr(8) + .28, .62, '5267', '#c8261e'); b.hop(-.6, .6, 0, tr(0) - .5, -.4, .4, ['be_tong', '#b0aa9e'], ''); b.hop(5, 6, 0, tr(5.5) - .5, -.3, .3, ['be_tong', '#b0aa9e'], ''); b.hop(-2, 7.5, 0, .35, -1.4, 1.4, ['be_tong', '#a8a296'], 'd'); }
  }
  dong('hq_bao_tang');
  // ---- cổng tam quan và rào trống đồng
  mo();
  { const X = ['s_nhe', VK], V = son('#f1e6c4'), XD = son('#6d7894'), XAM = son('#5e6878'), l = khung(RAO_BT[1], RAO_BT[2]), K = luu(), g0 = 2.05, g1 = l - 2.05, m = l / 2, TD = son('#a88a3a');
    const cot = (x, h, r) => { if (0) dan('BT_tru', x - r, x + r, 0, h, r + .01); D.tien(x, .42, 0, [[r * 1.55, 0], [r * 1.55, .18], [r * 1.35, .3], [r * 1.45, .42], [r * 1.05, .55], [r, .6], [r * .96, h - .25], [r * 1.25, h - .12], [r * 1.25, h]], XD, 14); D.tien(x, -1.12, 0, [[r * 1.55, 0], [r * 1.35, .3], [r, .6], [r * .96, h - .25], [r * 1.25, h]], XD, 12); };
    const trongDong = (x, z, r, o) => { for (const e of [1, -1]) { const y = o * e; if (coAnh('cg_hq_BT_trang_tri4')) b.manh([[x - r, z - r, y], [x + r, z - r, y], [x + r, z + r, y], [x - r, z + r, y]], 'cg_hq_BT_trang_tri4', [[0, 0], [1, 0], [1, 1], [0, 1]]); else { const P = D.tron(x, z, r, 18).map(q => [...q, y]), P2 = D.tron(x, z, r * .55, 14).map(q => [...q, y + .005 * e]); D.tamGiac(e > 0 ? P : P.reverse(), TD); D.tamGiac(e > 0 ? P2 : P2.reverse(), son('#8a6f2a')); } } };
    for (const i of [0, 2]) { tra(K); xoay(i, l, .7); b.tangZ = [0, 5.7]; D.tuong([[g0, 0], [g1, 0], [g1, 5.75], [g0, 5.75]], [[[m - 1.95, .01], [m + 1.95, .01], [m + 1.95, 2.9], ...D.cung(m, 2.9, 1.95, 12).slice(1, -1).map(([x, z]) => [x, 2.9 + (z - 2.9) * .68]), [m - 1.95, 2.9]]], 0, X, .7, V);
      for (const [a, e] of [[0, g0], [g1, l]]) { const c = (a + e) / 2; D.tuong([[a, 0], [e, 0], [e, 3.45], [a, 3.45]], [D.vom(c, .01, 2.05, .55, 8)], 0, X, .7, V); D.vanh(c, 2.05, .55, .65, 0, .04, V, 8); }
      if (!dan('BT_bien1', m - 2.1, m + 2.1, 4.75, 5.4, .1)) { b.hop(m - 2.1, m + 2.1, 4.72, 5.42, 0, .06, XAM, 'b'); b.hop(m - 1.95, m + 1.95, 4.8, 5.34, 0, .09, son('#dcd8cc'), 'b'); if (!i) chuV(m - 1.85, m + 1.85, 4.86, 5.28, .1, 'BẢO TÀNG HẢI DƯƠNG', '#c0a468', { nen: '#dcd8cc' }); }
      if (i) b.tam(m - 1.95, m + 1.95, 4.8, 5.34, .1, son('#dcd8cc')); }
    tra(K); b.hop(g0, g0 + .01, 0, 5.75, -.7, 0, X, 'fbtd'); b.hop(g1 - .01, g1, 0, 5.75, -.7, 0, X, 'fbtd'); b.hop(0, .01, 0, 3.45, -.7, 0, X, 'fbtd'); b.hop(l - .01, l, 0, 3.45, -.7, 0, X, 'fbtd');
    for (const x of [g0 + .1, g1 - .1]) cot(x, 5.5, .3); for (const x of [.18, l - .18]) cot(x, 3.4, .2);
    // con sơn hoa văn chữ triện hai bên cột giữa
    for (const e of [-1, 1]) for (const o of [.15, -.85]) { const x = e < 0 ? g0 - .75 : g1 + .75; if (coAnh('cg_hq_BT_trang_tri3')) b.manh([[x - .5, 4.5, o], [x + .5, 4.5, o], [x + .5, 5.5, o], [x - .5, 5.5, o]], 'cg_hq_BT_trang_tri3', e > 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[1, 0], [0, 0], [0, 1], [1, 1]]); else for (const [a, c, d, f] of [[-.5, 5.35, .5, 5.5], [-.5, 4.9, -.36, 5.5], [-.5, 4.9, .1, 5.02], [-.04, 4.6, .1, 5.02], [.2, 4.7, .34, 5.5], [.2, 4.55, .5, 4.7]]) b.hop(x + (e < 0 ? a : -d), x + (e < 0 ? d : -a), c, f, o - .04, o + .04, XAM, ''); }
    const maiCong = (a, e, z, h, k, ra) => trong(() => { doi(a, .55); const R = maiDao(e - a, 1.8, z, h, NGOI_D, { ra, cong: .32 * k, noc: XAM, thu: .8, diem: V, bo: .2 * k }); for (const [x, y] of R.noc) dao([x, R.z - .12, y], .85 * k, x < (e - a) / 2 ? -1 : 1, 1); [0, 1].forEach(i => dao(R.goc[i].map((v, q) => q === 2 ? v - .1 : v), .6 * k, i ? 1 : -1, 2)); });
    maiCong(g0 - .15, g1 + .15, 5.95, 1.15, 1, .85); maiCong(-.35, g0 - .35, 3.6, .75, .75, .5); maiCong(g1 + .35, l + .35, 3.6, .75, .75, .5);
    // cánh cổng sắt xanh sẫm gắn mặt trống đồng, cánh giữa mở
    const SX = son('#22382f'); for (const c of [g0 / 2, l - g0 / 2]) trong(() => { doi(0, -.35); b.hop(c - .52, c + .52, .06, .75, -.02, .02, SX, ''); song(c - .52, c + .52, .75, 2.4, SX, .13, .014); trongDong(c, 1.45, .36, .05); });
    for (const e of [-1, 1]) { const x = m + e * 1.93, y = x - e * .35; hai([[x, .06, -.4], [y, .06, -2.2], [y, .8, -2.2], [x, .8, -.4]], SX); for (let i = 0; i <= 13; i++) { const t = i / 13; b.hop(x + (y - x) * t - .014, x + (y - x) * t + .014, .8, 2.7, -.4 - 1.8 * t - .014, -.4 - 1.8 * t + .014, SX, 'td'); } hai([[x, 2.66, -.4], [y, 2.66, -2.2], [y, 2.72, -2.2], [x, 2.72, -.4]], SX); }
    const raoTrong = (A, B) => C.rao([A, B], 3.3, (q, j, n) => { b.tangZ = [0, 2.2]; b.hop(0, q, 0, .55, -.13, .13, ['s_mua', VK], 'd'); b.hop(0, q, .55, .63, -.17, .17, V, ''); song(.2, q - .2, .63, 1.8, son('#2c3234')); trongDong(q / 2, 1.12, .33, .05); for (const x of j === n - 1 ? [0, q] : [0]) { b.hop(x - .2, x + .2, 0, 2, -.2, .2, ['s_mua', VK], 'd'); b.hop(x - .27, x + .27, 2, 2.1, -.27, .27, V, ''); D.tien(x, 0, 2.1, [[.07, 0], [.07, .06], [.17, .14], [.2, .26], [.15, .4], [0, .46]], son('#f6f6f2'), 10); } });
    raoTrong([11080, 17.7], [11742, 17.7]); raoTrong([12138, 17.7], [12570, 17.7]);
    khung([12240, 18.4], [12330, 18.4]); b.hop(0, 2.2, .9, 2.2, 1.0, 1.08, son('#d8dcde'), ''); b.tam(.1, 2.1, 1, 2.1, 1.09, son('#3a78b8')); for (const x of [.2, 2]) b.hop(x - .04, x + .04, 0, .9, 1, 1.08, son('#9aa0a4'), '');
  }
  dong('hq_bao_tang_cong');

  // ================ số 12 : bốn tầng hành lang vàng, lan can hoa văn trắng, cột ăng ten
  mo();
  { const X = ['s_mua', '#dcc084'], CO = ['s_mua', '#d6b878'], KEM = ['s_nhe', '#e8d6a0'], NAU = son('#b87a58'), TRANG = son('#ebe8de'), [P, Q, sau] = NHA.lh, Z = [0, 3.4, 6.75, 10.1, 13.5], hl = 2, s0 = 3.5; b.tangZ = [0, 3.4];
    const w = khung(P, Q), K = luu(), n = 16, c = (w - s0) / n, X0 = i => s0 + c * i;
    for (let f = 0; f < 4; f++) { const [a, e] = [Z[f], Z[f + 1]]; b.tangZ = [a, e];
      b.tam(s0, w, a, e, -hl, KEM); bong(a + .01, ['gach_men', '#b89a80'], s0, w, -hl, 0); b.mat([s0, e - .12, -hl], [w, e - .12, -hl], [w, e - .12, 0], [s0, e - .12, 0], TRANG, null, .65);
      for (let i = 0; i < n; i++) { const x = X0(i), k = (i * 5 + f * 3) % 6 + 1; if (!dan('12_khoang' + k, x, x + c, a, e - .12, -hl + .02, i % 2 ? [1, 0, 0, 1] : [0, 0, 1, 1], .92)) { b.tam(x + .5, x + 1.5, a, a + 2.5, -hl + .02, ['cua_go', '#4e3626']); if (k % 2) b.tam(x + 1.8, x + 2.7, a + .95, a + 2.3, -hl + .02, ['cua_kinh', '#4e3626', '#3c4648']); }
        if (f && !dan('12_lan_can', x + .16, x + c - .16, a + .04, a + .95, -.12)) { b.nho(() => { b.hop(x + .16, x + c - .16, a + .1, a + .18, -.16, -.08, TRANG, ''); for (let q = 0; q < 5; q++) { const y = x + .16 + (c - .32) * (q + .5) / 5, r = (c - .32) / 10; for (const e2 of [-1, 1]) { thanhXien([y - r * e2, a + .18, -.12], [y + r * e2, a + .86, -.12], .025, TRANG); } } }); } if (f) b.hop(x + .16, x + c - .16, a + .92, a + 1.02, -.2, -.03, NAU, ''); }
      // dầm mép sàn, cột
      b.hop(s0 - .05, w, e - .5, e, -.25, .06, X, ''); b.hop(s0 - .05, w, e - .06, e + .06, -.2, .16, KEM, 'b'); for (let i = 0; i <= n; i++) { const x = Math.min(w - .16, Math.max(s0 + .16, X0(i))); b.hop(x - .16, x + .16, a, e - .4, -.34, .02, CO, 'dt'); } }
    for (let i = 0; i <= n; i += 2) { const x = X0(i) + .28; b.nho(() => D.tien(x, .1, .1, [[.055, 0], [.055, 13.6]], son('#c8c4b4'), 6)); }   // ống thoát nước
    // mái bằng đua ra, gờ cao phía nam
    b.tangZ = [13.5, 14.5]; b.hop(s0 - .3, w, 13.5, 13.85, -sau - .3, .75, X, ''); b.hop(s0 + 1, w * .58, 13.85, 14.6, -sau + .4, -.3, X, 'd'); bong(14.62, ['bt_loang', '#a8a498'], s0 + 1, w * .58, -sau + .4, -.3); bong(13.87, ['bt_loang', '#a8a498'], s0 - .3, w, -sau - .3, .75);
    // khối đầu nam nhô ra, tường gạch bông gió
    b.tangZ = [0, 14.6]; b.hop(0, s0, 0, 14.6, -sau, 1.2, KEM, 'd'); danLat('12_tuong', 0, s0, 0, 14.6, 1.22, 6, 6); b.hop(-.2, s0 + .2, 14.4, 14.75, -sau - .2, 1.4, X, ''); for (let q = 0; q < 9; q++) for (let r = 0; r < 4; r++) { const x = .75 + r * .52, z = 3.4 + q * 1.1; b.hop(x, x + .4, z, z + .5, 1.2, 1.26, TRANG, 'b'); b.tam(x + .08, x + .32, z + .09, z + .41, 1.27, son('#4a443a')); }
    // hông, lưng
    for (const i of [2, 3]) { tra(K); const l = xoay(i, w, sau); mat(l, [3.4, 3.35, 3.35, 3.4].map(h => [h, i === 2 ? 'cua' : 'dac']), { m: X, vien: CO, nhip: 3.1, khungC: '#5a4636', kinh: '#46525a' }); } tra(K);
    // biển : tổ chức hữu nghị ở lan can tầng bốn, các biển nhỏ dọc mép sàn
    if (!dan('12_bien1', X0(2) + .1, X0(4) - .1, 9.95, 11.35, .2)) { b.hop(X0(2) + .1, X0(4) - .1, 9.95, 11.35, .05, .18, son('#b8dcec'), ''); chuV(X0(2) + 1.3, X0(4) - .3, 10.65, 11.25, .2, 'LIÊN HIỆP CÁC TỔ CHỨC HỮU NGHỊ', '#1d4fa0', { nen: '#b8dcec' }); chuV(X0(2) + 2, X0(4) - 1, 10.1, 10.55, .2, 'TỈNH HẢI DƯƠNG', '#b8281e', { nen: '#b8dcec' }); D.tamGiac(D.tron(X0(2) + .7, 10.65, .45, 14).map(q => [...q, .2]), son('#1d6ab0')); } else b.hop(X0(2) + .1, X0(4) - .1, 9.95, 11.35, .05, .18, son('#b8dcec'), 'f');
    [[3, 1, '#2a7ab8', 'HỘI KẾ HOẠCH HÓA GIA ĐÌNH'], [5, 1, '#1d4fa0', 'HỘI LUẬT GIA TỈNH'], [7, 1, '#2a7ab8', 'HỘI KHOA HỌC LỊCH SỬ'], [5, 3, '#3a8ac8', 'HỘI NHÀ BÁO'], [7, 3, '#2a7ab8', 'HỘI LÀM VƯỜN'], [9, 2, '#c8281e', 'HỘI KHUYẾN HỌC'], [11, 1, '#c8281e', 'HỘI NGƯỜI CAO TUỔI'], [12, 2, '#1d4fa0', 'HỘI ĐÔNG Y'], [14, 3, '#1d4fa0', 'HỘI KIẾN TRÚC SƯ'], [14, 1, '#d8a020', 'HỘI SINH VẬT CẢNH']].forEach(([i, f, m, t]) => bienHop(X0(i) + .2, X0(i + 1) + .6, Z[f] - .52, Z[f] + .02, .2, t, m, '#ffffff'));
    co(X0(10), .3, 10.2, 2.4);
    // bồn nước và cột ăng ten giàn ba chân
    { const x = X0(3) - .2, y = -4.6, h = 13, SAT = son('#8e9498'); b.hop(x - 1.3, x + 1.3, 14.6, 16, y - 1.1, y + 1.1, ['s_nhe', '#d8d8d2'], 'd'); const ch = [0, 1, 2].map(i => [x + Math.cos(i * 2.094) * .28, y + Math.sin(i * 2.094) * .28]); ch.forEach(([a, e]) => b.hop(a - .035, a + .035, 16, 16 + h, e - .035, e + .035, SAT, 'd')); b.nho(() => { for (let z = 16; z < 16 + h - .5; z += .6) ch.forEach(([a, e], i) => { const [p, q] = ch[(i + 1) % 3]; thanhXien([a, z, e], [p, z + .6, q], .016, SAT); }); }); for (const [z, k] of [[25, 0], [26.6, 1], [26.6, 3], [28, 2], [28, 5], [28, 4]]) { const a = k * 1.047; b.hop(x + Math.cos(a) * .5 - .1, x + Math.cos(a) * .5 + .1, z, z + 1.5, y + Math.sin(a) * .5 - .08, y + Math.sin(a) * .5 + .08, son('#d8dadc'), ''); } D.tien(x, y + .4, 23.2, [[0, 0], [.35, .1], [.4, .35], [0, .4]], son('#dcdcd8'), 10); for (const [p, q] of [[-9, .5], [9, .5], [-7, -5.5], [8, -5.5]]) thanhXien([x, 25, y], [x + p, 14, y + q], .012, SAT); D.tien(X0(0) + .8, -3, 14, [[.03, 0], [.02, 6]], SAT, 5); }
    // buồng thang phía bắc : lam đứng, gạch bông gió, tường trơn
    { tra(K); const [A, B, s, h] = NHA.lhThang, l = khung(A, B), N = luu(); b.tangZ = [0, h]; for (let i = 0; i < 4; i++) { tra(N); const q = xoay(i, l, s); b.tam(0, q, 0, h, 0, X); danLat('12_tuong', 0, q, 0, h, .015, 6, 6, .97); } tra(N); b.hop(-.15, l + .15, h, h + .25, -s - .1, .2, X, '');
      if (dan('12_cau_thang', .15, 2.15, 2.9, h - .3, .05, [.095, .02, .51, .96])) for (const x of [.15, 1.15, 2.15]) b.hop(x - .07, x + .07, 2.9, h + .35, 0, .42, X, 'b'); else { b.tam(.15, 2.15, 2.9, h - .3, .03, son('#5a4e3a')); for (let r = 0; r < 3; r++) for (let q = 0; q < 26; q++) { const x = .24 + r * .665, z = 3 + q * .44; b.nho(() => b.hop(x, x + .5, z, z + .08, .02, .1, TRANG, 'b')); } for (const x of [.15, .82, 1.48, 2.15]) b.hop(x - .07, x + .07, 2.9, h + .35, 0, .42, X, 'b'); }
      b.hop(-.1, 2.5, 2.65, 2.85, 0, 1.6, X, 'b'); b.tam(.4, 2, 0, 2.5, .03, son('#3a3026')); b.tam(3, 4.2, 9, 9.7, .03, son('#2a4fa0')); }
    // dãy nhà sau
    { const [A, B, s] = NHA.lhSau, [l, z] = nha(A, B, s, [3.7, 3.5], [['hanh'], ['cua'], ['cua'], ['cua']], { m: X, vien: CO, nhip: 3.4, khungC: '#5a4636', kinh: '#46525a' }); maiHoi(l, s, z, 1.6, ['n_do', '#a84a38'], X, .5); }
    // rào trước : bảng tuyên truyền giữa trụ gạch đỏ, cổng giữa có mái ngói, rào song phía bắc
    const GD = ['gach', '#a04434'], BONG = son('#7a2a26'), truG = (x, h = 2.35, r = .27) => { b.hop(x - r, x + r, 0, h, -r, r, GD, 'd'); b.hop(x - r - .06, x + r + .06, h, h + .12, -r - .06, r + .06, BONG, ''); };
    { const l = khung(RAO_LH[0], RAO_LH[1]); b.tangZ = [0, 2.4]; truG(-.3, 2.5, .33); truG(l, 2.5, .33); b.nho(() => { for (let i = 0; i < 9; i++) { const x = .3 + i * .36; thanhXien([x, .15, 0], [x + .36, 1.5, 0], .018, TRANG); thanhXien([x + .36, .15, 0], [x, 1.5, 0], .018, TRANG); } }); b.hop(.1, l - .3, 1.5, 1.56, -.03, .03, TRANG, ''); }
    C.rao([RAO_LH[1], RAO_LH[2]], 4, (l, j, n) => { b.tangZ = [0, 2.3]; b.hop(0, l, 0, .5, -.12, .12, GD, 'd'); b.hop(.3, l - .3, .55, 2.15, -.04, .04, son(j === n - 1 ? '#8c8c88' : '#eef2f4'), ''); if (j === n - 1) { if (!dan('12_bien2', .3, l - .3, .55, 2.15, .055)) { chuV(.45, l - .45, 1.45, 1.95, .055, 'LIÊN HIỆP CÁC HỘI KHOA HỌC VÀ KỸ THUẬT', '#4a2a1e', { nen: '#8c8c88' }); chuV(.9, l - .9, .85, 1.3, .055, 'TỈNH HẢI DƯƠNG', '#4a2a1e', { nen: '#8c8c88' }); } } else { b.tam(.4, l - .4, 1.8, 2.05, .05, son(j === 2 ? '#c8281e' : '#5a8ac0')); D.tamGiac(D.tron(l / 2, 1.2, .42, 14).map(q => [...q, .05]), son(['#a8cbe0', '#b8d4e4', '#e8c8c0', '#a0c4dc'][j % 4])); for (let q = 0; q < 3; q++) b.tam(.6, l * .32, .8 + q * .28, .88 + q * .28, .05, son('#9aa8b4')); } truG(0); if (j === n - 1) truG(l); });
    { const l = khung(RAO_LH[2], RAO_LH[3]), KM = ['s_nhe', '#e4c890'], N = luu(); b.tangZ = [0, 3.4]; for (const x of [.05, l - .05]) b.hop(x - .32, x + .32, 0, 3.2, -1.7, -.1, KM, 'd'); b.hop(-.3, l + .3, 2.75, 3.2, -1.7, -.1, KM, ''); doi(-.4, -.1); maiDao(l + .8, 1.6, 3.35, 1, ['n_do', '#a8452f'], { ra: .55, cong: .15, noc: son('#8a4030'), thu: .9 }); tra(N); trong(() => { doi(0, -.9); song(.4, l / 2 - .7, .1, 2, son('#4a5a60'), .14, .014); song(l / 2 + .7, l - .4, .1, 2, son('#4a5a60'), .14, .014); }); }
    C.rao([RAO_LH[3], RAO_LH[4]], 3.4, (l, j, n) => { b.tangZ = [0, 2.1]; b.hop(0, l, 0, .55, -.12, .12, GD, 'd'); song(.26, l - .26, .55, 1.85, son('#b8bcb8'), .14, .013); truG(0, 2.1); if (j === n - 1) truG(l, 2.1); });
    { const l = khung(RAO_LH[4], RAO_LH[5]); b.tangZ = [0, 2.6]; for (const x of [0, l]) truG(x, 2.6, .45); for (const [a, e] of [[.5, l / 2], [l / 2, l - .5]]) { b.hop(a + .03, e - .03, .1, .8, -.015, .015, son('#c4c8c8'), ''); song(a + .03, e - .03, .8, 1.9, son('#c4c8c8'), .13, .014); } }
  }
  dong('hq_so_12');
  if (V && vl) dungCayGia(V, CO_THU(), { vl, them, maxAniso });
  return { chu: C.chu, anh: anhs };
}
