// Phạm Ngũ Lão và Ngã Sáu (27/12/2026) : những thứ không nằm trong bảng nhà, bảng khối của quy_hoach.
// Đảo giữa Ngã Sáu có khối thanh kim loại loe như bình hoa, băng rôn đỏ qua đường Hồ Chí Minh ; nhà vàng treo tranh cổ động, bảng tin, cột cờ trong sân cơ quan ; biển lớn chân sắt cuối phố.
// Đo trên ảnh Street View 6/2025. Chữ trên tranh rút gọn, hình trên tranh chỉ là mảng màu. Đoán : chiều cao khối thanh kim loại (6,5 m).
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { congCu } from './cong_cu.js';
import { TRUC } from './quy_hoach_so_do.js';
const M = 39.37, T = TRUC.NL, DAO = [-38518, -17939];
const W = (d, o) => { let i = 0; while (i < T.length - 2 && T[i + 1][2] <= d) i++; const [a, b] = [T[i], T[i + 1]], k = (d - a[2]) / (b[2] - a[2]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return [a[0] + (b[0] - a[0]) * k - y * o * M, a[1] + (b[1] - a[1]) * k + x * o * M]; };
const o4 = (a, b, c, d) => [W(a, c), W(b, c), W(b, d), W(a, d)];
const BANG_TIN = [[16950, 17105], [17115, 17265]], BIEN = [25035, 11.5];
export function chuanBi() {
  const vong = Array.from({ length: 12 }, (_, i) => [DAO[0] + Math.cos(i * Math.PI / 6) * 2 * M, DAO[1] + Math.sin(i * Math.PI / 6) * 2 * M]);
  return [[vong, -.5, .55], ...BANG_TIN.map(([a, b]) => [o4(a, b, 13, 13.5), -.5, 2.6])].map(([p, z0, z1]) => langTru({ p, z: [HE + z0 * M, HE + z1 * M] }));
}
export function dung({ sang, vN, them }) {
  const chu = [];
  {   // ---- đảo giữa Ngã Sáu
    const C = congCu({ W: (x, y) => [x, y], sang, vN, them }), [b, D] = C.mo(), INOX = ['son', '#b9c0c4'];
    C.khung(DAO, [DAO[0] + 100, DAO[1]], -.14);
    D.tien(0, 0, 0, [[1.95, 0], [1.95, .18]], ['son', '#2f6fb4'], 28); D.tien(0, 0, .18, [[1.95, 0], [1.95, .2]], ['son', '#f0f0ec'], 28); D.tien(0, 0, .38, [[1.95, 0], [1.95, .22], [1.7, .22], [1.7, .1]], ['son', '#2f6fb4'], 28); D.tien(0, 0, .48, [[1.7, 0], [0, .12]], ['son', '#5b7f46'], 20);
    D.tien(0, 0, .5, [[.75, 0], [.75, .35], [0, .36]], ['son', '#d8d8d2'], 20);
    // thân : các thanh đứng, thắt ở giữa rồi loe ra ở đỉnh
    const R = z => .42 - .2 * Math.sin(Math.min(1, z / 3.4) * Math.PI / 2) + Math.pow(Math.max(0, z - 2.6) / 3.1, 1.8) * 1.15, N = 22, K = 9, H = 5.7;
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) {
      const z0 = H * j / K, z1 = H * (j + 1) / K, a = i / N * 6.2832, d = .016, q = (z, t) => [Math.cos(a + t / Math.max(.2, R(z))) * R(z), .85 + z, Math.sin(a + t / Math.max(.2, R(z))) * R(z)], A = q(z0, -d), B = q(z0, d), E = q(z1, d), F = q(z1, -d);
      b.mat(A, B, E, F, INOX); b.mat(B, A, F, E, INOX);
    }
    for (const z of [1.2, 3.1, 4.9]) D.tien(0, 0, .85 + z, [[R(z) + .05, 0], [R(z) + .05, .07]], ['son', '#aeb4b6'], 20);
    C.dong('pnl_dao'); chu.push(...C.chu);
  }
  const C = congCu({ W, sang, vN, them }), { khung, bienHop, chuV, son } = C; let b, D;
  const hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  [b, D] = C.mo();
  {   // ---- nhà vàng : dải tranh cổ động dọc diềm tầng hai
    const n = 24, l = khung([15260, 28], [17030, 28]), w = l / n, NEN = ['#c8242c', '#e8e0c8', '#2a5aa8', '#e8e0c8', '#c8242c', '#e6b830'], VE = ['#f2d23c', '#c8242c', '#f0f0e8', '#2a7ab0', '#f0f0e8', '#b02028'];
    for (let i = 0; i < n; i++) {
      const x0 = i * w + .12, x1 = (i + 1) * w - .12, k = (i * 5 + 1) % 6, xm = (x0 + x1) / 2; b.hop(x0, x1, 5.7, 7.7, .02, .1, son('#d8d4c4'), ''); b.tam(x0 + .07, x1 - .07, 5.77, 7.63, .115, son(NEN[k]));
      if (i % 3 === 0) { chuV(x0 + .3, x1 - .3, 6.45, 7.45, .13, '50', VE[k], { nen: NEN[k] }); chuV(x0 + .2, x1 - .2, 5.9, 6.3, .13, 'NĂM', VE[k], { nen: NEN[k] }); }
      else { for (let j = 0; j < 3; j++) b.tam(x0 + .25 + j * .6, x0 + .7 + j * .6, 5.95, 6.6 + ((i + j) % 3) * .3, .125, son([VE[k], '#e8c8a0', '#3a5a40'][(i + j) % 3])); b.tam(x0 + .2, x1 - .2, 5.82, 5.94, .127, son(VE[k])); }
    }
    b.hop(0, l, 7.78, 7.95, 0, .2, son('#e8c878'), '');
  }
  // ---- bảng tin : khung đỏ, kính xanh
  for (const [i, [a, c]] of BANG_TIN.entries()) { const l = khung([a, 13], [c, 13]); b.hop(0, l, .7, 2.5, -.12, .1, son('#b8bcc0'), 'dt'); for (let j = 0; j < 4; j++) { b.tam(l * j / 4 + .06, l * (j + 1) / 4 - .06, .8, 1.95, .115, son('#3f7ab4')); for (let k = 0; k < 6; k++) b.tam(l * j / 4 + .14 + (k % 3) * l / 4 * .3, l * j / 4 + .14 + (k % 3) * l / 4 * .3 + l / 4 * .24, k < 3 ? .9 : 1.42, k < 3 ? 1.36 : 1.88, .125, son(['#eceae0', '#d8dcd8', '#f0e8d0'][k % 3])); } bienHop(-.05, l + .05, 2, 2.6, .16, i ? 'TIN THỜI SỰ' : 'TRẠM TIN THỜI SỰ', '#b8242a', '#f6e070'); for (const x of [.1, l - .1]) b.hop(x - .05, x + .05, 0, .7, -.05, .05, son('#8a8e90'), ''); }
  // ---- hai cột cờ
  for (const d of [16165, 16270]) { khung([d, 17], [d + 40, 17]); D.tien(0, 0, 0, [[.5, 0], [.5, .4], [0, .41]], son('#c8c0b0'), 10); D.tien(0, 0, .4, [[.05, 0], [.035, 9]], son('#d0d4d6'), 6); }
  // ---- cờ Tổ quốc trên cột bên trái
  khung([16165, 17], [16205, 17]); hai([[.05, 7.9, 0], [2.1, 7.75, .15], [2.1, 9.15, .15], [.05, 9.3, 0]], son('#d0202a')); { const p = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .13 : .34, a = Math.PI / 2 + i * Math.PI / 5; return [1.08 + Math.cos(a) * r, 8.52 + Math.sin(a) * r]; }); for (const s of [.03, -.03]) for (let i = 0; i < 10; i += 2) { const A = p[(i + 9) % 10], B = p[i], E = p[(i + 1) % 10], o = .08 + s; const q = [[1.08, 8.52, o], [A[0], A[1], o], [B[0], B[1], o], [E[0], E[1], o]]; s > 0 ? b.mat(q[0], q[3], q[2], q[1], son('#f8d820')) : b.mat(q[0], q[1], q[2], q[3], son('#f8d820')); } }
  // ---- băng rôn trên quán điện thoại đầu dãy
  { const l = khung([15262, 10.05], [15585, 10.05]); hai([[0, 4.2, .1], [l, 4.2, .1], [l, 5.9, .1], [0, 5.9, .1]], son('#c8202a')); chuV(.2, l - .2, 5.1, 5.75, .125, 'TOÀN ĐẢNG, TOÀN DÂN HỌC TẬP', '#f8e040', { nen: '#c8202a' }); chuV(.2, l - .2, 4.35, 4.95, .125, 'VÀ LÀM THEO GƯƠNG BÁC HỒ', '#f8e040', { nen: '#c8202a' }); for (const x of [.1, l / 2, l - .1]) b.hop(x - .04, x + .04, 3.6, 5.9, -.1, 0, son('#7a7e80'), ''); }
  // ---- cờ đỏ sao vàng lớn trên mặt CANIFA
  { const l = khung([14500, 8.35], [14770, 8.3]); b.hop(0, l, 4.6, 7.4, 0, .1, son('#c8202a'), ''); const p = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .4 : 1.02, a = Math.PI / 2 + i * Math.PI / 5; return [l * .36 + Math.cos(a) * r, 5.95 + Math.sin(a) * r, .12]; }), c = [l * .36, 5.95, .12]; for (let i = 0; i < 10; i += 2) b.mat(c, p[(i + 1) % 10], p[i], p[(i + 9) % 10], son('#f8d820')); chuV(l * .64, l - .15, 6.5, 7.2, .125, 'TỰ HÀO VIỆT NAM', '#ffffff', { nen: '#c8202a' }); }
  // ---- biển lớn chân sắt cuối phố
  { const l = khung([BIEN[0], -BIEN[1]], [BIEN[0], -BIEN[1] - 9]); for (const x of [.8, 4.5, 8.2]) for (const o of [0, -1.4]) b.hop(x - .08, x + .08, 0, 10.5, o - .08, o + .08, son('#8a8e92'), ''); for (const z of [2.5, 4.6]) for (const o of [0, -1.4]) b.hop(.8, 8.2, z - .04, z + .04, o - .04, o + .04, son('#8a8e92'), ''); b.hop(0, l, 5.6, 10.6, -.08, .1, son('#d8dcde'), ''); b.tam(.1, l - .1, 5.7, 10.5, .115, son('#2a62a8')); chuV(.6, l - .6, 8.1, 9.6, .13, 'HẢI DƯƠNG', '#ffffff', { nen: '#2a62a8' }); chuV(.6, l - .6, 6.5, 7.5, .13, 'THÀNH PHỐ XANH', '#f4e27a', { nen: '#2a62a8' }); }
  C.dong('pnl_phu');
  {   // ---- băng rôn ngang đường Hồ Chí Minh, ngay miệng Ngã Sáu
    const E = congCu({ W: (x, y) => [x, y], sang, vN, them }), [e] = E.mo(), P = [-37980, -17700], Q = [-38120, -17375], l = E.khung(P, Q, 0), DO = ['son', '#c8202a'];
    for (const [k, t] of [[1, 'CHÀO MỪNG QUÝ KHÁCH ĐẾN HẢI DƯƠNG'], [-1, 'CHÀO MỪNG QUÝ KHÁCH ĐẾN HẢI DƯƠNG']]) { const l2 = k > 0 ? l : E.khung(Q, P, 0); e.mat([.2, 5.4, .01], [l2 - .2, 5.4, .01], [l2 - .2, 6.2, .01], [.2, 6.2, .01], DO); E.chuV(.6, l2 - .6, 5.5, 6.1, .03, t, '#f8e040', { nen: '#c8202a' }); }
    for (const p of [P, Q]) { E.khung(p, [p[0] + 40, p[1]]); e.hop(-.06, .06, 0, 6.4, -.06, .06, ['son', '#8a8e90'], ''); }
    E.dong('pnl_bang_ron'); chu.push(...E.chu);
  }
  chu.push(...C.chu); return chu;
}
