// Phạm Ngũ Lão và Ngã Sáu (27/12/2026) : những thứ không nằm trong bảng nhà, bảng khối của quy_hoach.
// Đảo giữa Ngã Sáu có khối thanh kim loại loe như bình hoa, băng rôn đỏ qua đường Hồ Chí Minh ; nhà vàng treo tranh cổ động, bảng tin, cột cờ trong sân cơ quan ; biển lớn chân sắt cuối phố.
// Dãy tây bắc đã bị phá sau năm 2023 : dựng theo ảnh 6/2019 (cổng Công ty Sứ Hải Dương, hai siêu thị điện máy ở đây ; ki ốt nằm trong quy_hoach.json, PN_E79 trở đi).
// Đo trên ảnh Street View 6/2025. Chữ trên tranh rút gọn, hình trên tranh chỉ là mảng màu. Đoán : chiều cao khối thanh kim loại (6,5 m).
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { congCu } from './cong_cu.js';
import { TRUC } from './quy_hoach_so_do.js';
const M = 39.37, T = TRUC.NL, DAO = [-38518, -17939];
const W = (d, o) => { let i = 0; while (i < T.length - 2 && T[i + 1][2] <= d) i++; const [a, b] = [T[i], T[i + 1]], k = (d - a[2]) / (b[2] - a[2]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return [a[0] + (b[0] - a[0]) * k - y * o * M, a[1] + (b[1] - a[1]) * k + x * o * M]; };
const o4 = (a, b, c, d) => [W(a, c), W(b, c), W(b, d), W(a, d)];
const BANG_TIN = [[16950, 17105], [17115, 17265]], BIEN = [25035, 11.5];
// hai siêu thị điện máy : [góc trái, góc phải khi đứng ngoài phố nhìn vào] (toạ độ map), sâu, cao (m) ; chiều sâu phỏng đoán
const XANH = [[-62588, -8802], [-60775, -9500], 24, 10.9], DO = [[-59714, -9985], [-59067, -10234], 22, 9.85], CONG = [21385, 20872, -14.2];
const khoiSieuThi = ([P, Q, s, h]) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = -(Q[1] - P[1]) / l * s * M, v = (Q[0] - P[0]) / l * s * M; return [[P, Q, [Q[0] + u, Q[1] + v], [P[0] + u, P[1] + v]], -1, h]; };
export function chuanBi() {
  const vong = Array.from({ length: 12 }, (_, i) => [DAO[0] + Math.cos(i * Math.PI / 6) * 2 * M, DAO[1] + Math.sin(i * Math.PI / 6) * 2 * M]);
  return [[vong, -.5, .55], ...BANG_TIN.map(([a, b]) => [o4(a, b, 13, 13.5), -.5, 2.6]), khoiSieuThi(XANH), khoiSieuThi(DO), ...[21371, 21256, 21014, 20885].map(d => [o4(d - 11, d + 11, CONG[2] - .3, CONG[2] + .3).reverse(), -.5, 5.5]), ...[20850, 21390].map(d => [o4(d - 55, d + 55, -12.8, -11.6), -.5, .5])].map(([p, z0, z1]) => langTru({ p, z: [HE + z0 * M, HE + z1 * M] }));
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
  {   // ---- dãy đã phá : hai siêu thị điện máy (6/2019)
    const E = congCu({ W: (x, y) => [x, y], sang, vN, them }), { khung, luu, tra, xoay, son, bong, chuV, bienHop, maiBang } = E, TOI = ['kinh_o', '#2a2c2e', '#1d272c'];
    const [e] = E.mo(), den = (a, c, z, n) => { for (let i = 0; i < n; i++) { const x = a + (c - a) * (i + .5) / n; e.hop(x - .02, x + .02, z, z + .9, .1, .14, son('#3a3c3e'), ''); e.hop(x - .1, x + .1, z + .84, z + .94, .1, .5, son('#3a3c3e'), ''); } };
    const vo = (P, Q, sau, h, m) => { const w = khung(P, Q), K = luu(); e.tangZ = [0, h]; for (const i of [1, 2, 3]) { tra(K); e.tam(0, xoay(i, w, sau), 0, h, 0, ['s_mua', m]); } tra(K); bong(h - .4, ['bt_loang', '#8e9294'], 0, w, -sau, 0); return w; };
    // mặt kính tầng trệt giữa các cột ; quay = dải quầy kê sát kính
    const tret = (w, z, X, r, cot, quay) => { e.tam(0, w, .3, z, -.45, TOI); e.hop(0, w, 0, .3, -.45, .5, son('#8c8a84'), 'dt'); bong(z - .02, son('#e8e8e4'), 0, w, -.45, 0); for (let i = 0; i + 1 < X.length; i++) for (let k = 1; k < 3; k++) { const x = X[i] + (X[i + 1] - X[i]) * k / 3; e.hop(x - .03, x + .03, .3, z, -.45, -.4, son('#d0d4d6'), 'td'); } if (quay) for (let i = 0; i + 1 < X.length; i++) if (i % 3 !== 2) { e.tam(X[i] + r, X[i + 1] - r, .32, 1, -.42, son(quay)); e.tam(X[i] + r, X[i + 1] - r, 1, 1.12, -.415, son('#f2f4f6')); } for (const x of X) e.hop(Math.max(0, x - r), Math.min(w, x + r), 0, z, -.4, .06, cot, 'dt'); };
    {   // Điện máy Xanh, Thế giới di động
      const [P, Q, sau, h] = XANH, w = vo(P, Q, sau, h, '#c8ccca'), CAM = son('#ef9a28'), a = 11.25, c = 32.6, d = 43.4; e.tangZ = [0, h];
      tret(w, 3.5, Array.from({ length: 9 }, (_, i) => .28 + (w - .56) * i / 8), .28, CAM, '#2257a8');
      e.hop(0, w, 3.5, h, -.3, 0, CAM, 'dt');
      const o = (s0, s1, z0, z1, m) => e.tam(s0, s1, z0, z1, .03, son(m));
      o(a + .5, c - .3, 5.85, 10.35, '#2f7fc4'); for (let i = 1; i < 13; i++) { const x = a + .5 + (c - a - .8) * i / 13; e.tam(x - .03, x + .03, 5.85, 10.35, .04, son('#79b4e2')); } for (const z of [7.3, 8.85]) e.tam(a + .5, c - .3, z - .03, z + .03, .04, son('#79b4e2'));
      o(c + .3, d - .3, 5.85, 10.35, '#1a1b1e'); o(d + .3, w - .5, 5.85, 10.35, '#1a1b1e');
      for (const [x, z] of [[a + 3.4, 8.1], [c + 5.2, 9]]) { const r = 1.15, q = Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * Math.PI / 10) * r, z + Math.sin(i * Math.PI / 10) * r, .06]); for (let i = 0; i < 20; i += 2) e.mat([x, z, .06], q[i], q[i + 1], q[(i + 2) % 20], son('#f4a32a')); e.hop(x - .16, x + .16, z + .42, z + .74, .06, .09, son('#1a1b1e'), ''); for (const [u, v] of [[-.5, .1], [-.1, .1], [.3, .1], [-.3, -.25], [.1, -.25], [-.5, -.6], [.3, -.6]]) e.tam(x + u, x + u + .3, z + v - .15, z + v + .15, .08, son('#1a1b1e')); }
      chuV(a + 5, c - .9, 6.9, 9.3, .07, 'điện máy XANH', '#f6a42c', { nen: '#2f7fc4' }); chuV(c + .7, d - .7, 6.2, 7.6, .07, 'thegioididong', '#f6a42c', { nen: '#1a1b1e' }); chuV(d + .6, w - .8, 8.5, 9.9, .07, 'Sứ Hải Dương', '#f6a42c', { nen: '#1a1b1e' }); chuV(d + .6, w - .8, 6.3, 7.3, .07, 'BÁN TRẢ GÓP', '#f6a42c', { nen: '#1a1b1e' });
      ['TOSHIBA', 'PANASONIC', 'TCL', 'ELECTROLUX', 'SUNHOUSE', 'PHILIPS', 'ACER', 'DELL', 'ASUS', 'LG', 'SAMSUNG', 'SONY'].forEach((t, i) => { const x = a + .6 + (w - a - 1) * i / 12; chuV(x, x + 2.6, 4.92, 5.52, .03, t, ['#c8302a', '#1f4a9a', '#c8302a', '#2a2a2c', '#c8302a', '#1f4a9a', '#3a8a3a'][i % 7], { nen: '#ef9a28' }); });
      for (const [s0, s1, t, n, m] of [[.4, a, 'BAO TRỌN MỌI PHÍ', '#2450a4', '#ffffff'], [a + .1, 19.6, 'MIỄN PHÍ LẮP ĐẶT', '#ecebe8', '#c8302a'], [19.7, 24, 'QUẠT ĐIỀU HÒA', '#d8387c', '#ffffff'], [24.1, 41.6, 'TRẢ GÓP 0% + QUÀ TẶNG', '#1f9a62', '#f6e060'], [42, w - .3, 'BAO TRỌN GÓI', '#2a5ab4', '#ffffff']]) { e.tam(s0, s1, 3.55, 4.7, .06, son(n)); chuV(s0 + .3, s1 - .3, 3.75, 4.5, .08, t, m, { nen: n }); }
      e.hop(0, a, 4.95, h + .02, 0, .1, son('#c02a2c'), ''); e.tam(.3, a - .3, 5.25, h - .3, .115, son('#7ab0d4')); e.tam(.3, a - .3, 5.25, 6.5, .12, son('#4c7a58')); e.tam(a * .5, a - .3, 5.25, 5.95, .125, son('#b4ccd4')); chuV(.8, a - .8, 9.4, 10.1, .13, 'QUYẾT TÂM XÂY DỰNG THÀNH PHỐ HẢI DƯƠNG', '#c02a2c', { nen: '#7ab0d4' }); chuV(1.2, a - 1.2, 8.5, 9.2, .13, 'TRỞ THÀNH ĐÔ THỊ LOẠI I', '#c02a2c', { nen: '#7ab0d4' });
      den(.5, w - .5, h, 30);
    }
    E.dong('pnl_dm_xanh');
    chu.push(...E.chu);
  }
  {
    const E = congCu({ W: (x, y) => [x, y], sang, vN, them }), { khung, luu, tra, xoay, son, bong, chuV } = E, [e] = E.mo();
    {   // MediaMart
      const [P, Q, sau, h] = DO, w = khung(P, Q), K = luu(), RED = son('#c8202a'); e.tangZ = [0, h]; for (const i of [1, 2, 3]) { tra(K); const l = xoay(i, w, sau); e.tam(0, l, 0, h, 0, i === 2 ? ['s_mua', '#b8bcba'] : ['t_song', '#a8262c']); } tra(K); bong(h - .4, ['bt_loang', '#8e9294'], 0, w, -sau, 0);
      e.tam(0, w, .3, 3.2, -.45, ['kinh_o', '#2a2c2e', '#1d272c']); e.hop(0, w, 0, .3, -.45, .6, son('#8c8a84'), 'dt'); bong(3.2, son('#e8e8e4'), 0, w, -.45, 0); for (const x of [.35, w * .325, w * .66, w - .35]) e.hop(x - .33, x + .33, 0, 3.2, -.4, .05, RED, 'dt');
      for (const x of [w * .39, w * .55]) e.hop(x - .16, x + .16, .3, 2.9, -.4, -.05, son('#e8b83a'), 'dt'); e.tam(w * .39, w * .55, 2.35, 2.95, -.1, son('#c8202a')); chuV(w * .4, w * .54, 2.45, 2.85, -.08, 'KHAI TRƯƠNG', '#ffffff', { nen: '#c8202a' });
      e.hop(0, w, 3.2, h, -.3, 0, RED, 'dt'); e.tam(0, w, 9.1, h, .03, son('#a4a8ac')); chuV(w * .2, w * .86, 9.2, 9.75, .05, 'CÔNG TY CỔ PHẦN SỨ HẢI DƯƠNG', '#eceef0', { nen: '#a4a8ac' });
      chuV(w * .22, w * .84, 7, 8.8, .04, 'MediaMart', '#ffffff', { nen: '#c8202a' }); chuV(w * .3, w * .74, 6.1, 6.8, .04, 'điện máy - máy tính - mobile', '#f4d23a', { nen: '#c8202a' });
      ['TV TỦ LẠNH', 'LÒ VI SÓNG', 'NỒI CƠM', 'ĐIỀU HÒA', 'MÁY GIẶT'].forEach((t, i) => chuV(.5, w * .175, 8.35 - i * .68, 8.8 - i * .68, .04, t, '#ffffff', { nen: '#c8202a' })); ['BÁN', 'TRẢ', 'GÓP'].forEach((t, i) => chuV(w * .89, w - .4, 8 - i * 1, 8.65 - i * 1, .04, t, '#ffffff', { nen: '#c8202a' }));
      for (const x of [w * .19, w * .87]) e.tam(x - .04, x + .04, 5.1, 9, .035, son('#9a161e'));
      e.tam(0, w, 4.3, 4.95, .04, son('#eceef0')); ['Electrolux', 'Kangaroo', 'Skyworth', 'SONY', 'SAMSUNG', 'LG', 'TOSHIBA', 'GREE'].forEach((t, i) => chuV(.4 + (w - .6) * i / 8, .4 + (w - .6) * i / 8 + 1.8, 4.42, 4.82, .055, t, ['#1f2f6a', '#2a8a3a', '#1f5aa8', '#1c1c1e', '#1f3f9a', '#b8242c', '#c8302a', '#1f4a9a'][i], { nen: '#eceef0' }));
      e.tam(.2, w * .43, 3.22, 4.25, .06, son('#f0c030')); chuV(.6, w * .4, 3.35, 4.1, .08, 'ĐỒNG HỒ GIÁ SỐC', '#c8202a', { nen: '#f0c030' }); e.tam(w * .435, w - .2, 3.22, 4.25, .06, son('#1f3f9a')); chuV(w * .46, w - .5, 3.75, 4.18, .08, 'MUA ĐIỀU HÒA, TỦ LẠNH, MÁY GIẶT', '#ffffff', { nen: '#1f3f9a' }); for (let i = 0; i < 5; i++) { const x = w * .45 + i * w * .108; e.tam(x, x + w * .1, 3.28, 3.7, .075, son('#f0c030')); }
      for (let i = 0; i < 12; i++) { const x = (i + .5) * w / 12; e.hop(x - .02, x + .02, h, h + .5, 0, .04, son('#3a3c3e'), ''); e.hop(x - .1, x + .1, h + .44, h + .54, 0, .4, son('#3a3c3e'), ''); }
      // hàng bày trước cửa : tủ kính, thùng các tông
      for (const [x, o, c, m] of [[11.6, 2.4, 1.7, '#e4e8ea'], [13.2, 2.4, 1.7, '#e4e8ea']]) { e.hop(x - .7, x + .7, 0, .35, o - .45, o + .45, son('#2257a8'), 'd'); e.hop(x - .7, x + .7, .35, c, o - .45, o + .45, ['kinh_o', '#c8ccd0', m], 'd'); e.hop(x - .75, x + .75, c, c + .4, o - .5, o + .5, son('#e8c830'), 'd'); }
      for (const [x, o, c] of [[-1.6, 1, 1.5], [-.9, 1.1, 1.4], [-.2, 1.3, 1.5], [.9, 1.8, 1.1], [1.6, 1.8, 1.2]]) e.hop(x - .33, x + .33, 0, c, o - .35, o + .35, son(x > .5 ? '#dfe3e4' : '#b08a5c'), 'd');
    }
    E.dong('pnl_mediamart'); chu.push(...E.chu);
  }
  {   // ---- cổng Công ty Sứ Hải Dương, hai bồn cây trước cổng, biển trên mái quán bún đậu
    const E = congCu({ W, sang, vN, them }), { khung, son, chuV, bui } = E, [e] = E.mo(), KEM = ['s_mua', '#d8c89c'], VIEN = son('#c4b48a'), DO_ = '#b0282a';
    const l = khung([CONG[0], CONG[2]], [CONG[1], CONG[2]]), hai2 = (q, m) => { e.mat(q[0], q[1], q[2], q[3], m); e.mat(q[1], q[0], q[3], q[2], m); }; e.tangZ = [0, 5.5];
    for (const x of [.35, 3.3, 9.4, l - .3]) for (const o of [0, -2.4]) { e.hop(x - .28, x + .28, 0, 5.5, o - .28, o + .28, KEM, 'd'); e.hop(x - .34, x + .34, 0, .5, o - .34, o + .34, son('#a8a294'), 'dt'); e.hop(x - .36, x + .36, 5, 5.5, o - .4, o + .4, KEM, 'd'); }
    e.hop(-.3, l + .1, 5.5, 5.95, -3.4, 1.1, VIEN, 'd'); e.hop(-.3, l + .1, 5.95, 6.08, -3.4, 1.1, son('#8e8a78'), 't'); for (const x of [.35, 3.3, 9.4, l - .3]) e.hop(x - .12, x + .12, 5.2, 5.5, -3.1, .9, KEM, 'd');
    chuV(.5, l - .5, 6.2, 7.15, .6, 'CÔNG TY SỨ HẢI DƯƠNG', DO_); for (let i = 0; i < 24; i++) { const x = .6 + (l - 1.2) * i / 23; e.hop(x - .015, x + .015, 6.05, 6.9, .52, .55, son('#5a5c5c'), 'td'); } e.hop(.5, l - .5, 6.22, 6.26, .52, .55, son('#5a5c5c'), 'td');
    for (const x of [3.3, 9.4]) { e.hop(x - .03, x + .03, 6, 10.4, -.03, .03, son('#c8ccce'), ''); hai2([[x, 8.7, 0], [x + .95, 8.4, .12], [x + .95, 9.9, .12], [x, 10.3, 0]], son('#d0202a')); }
    hai2([[3.4, 4.25, .3], [9.5, 4.25, .3], [9.5, 5, .3], [3.4, 5, .3]], son('#c4202a')); chuV(3.8, 9.1, 4.38, 4.9, .32, 'MỪNG ĐẢNG - MỪNG XUÂN', '#f6d84a', { nen: '#c4202a' }); for (const x of [3.3, 9.4]) e.tam(x - .24, x + .24, 1.9, 4.2, .3, son('#d06a72'));
    // cổng sắt thấp, cánh mở bên phải, chòi bảo vệ
    const sat = (a, c, o, z, m) => { hai2([[a, .1, o], [c, .1, o], [c, z, o], [a, z, o]], ['lc_sat', m]); for (const q of [.1, z]) e.hop(a, c, q - .025, q + .025, o - .025, o + .025, son(m), ''); }; sat(.7, 3, -2.4, 1.5, '#c8ccca'); sat(3.6, 9.1, -2.4, 1.3, '#c8ccca'); sat(8, 9.1, .1, 2, '#e8eaea'); sat(l - 1.4, l - .1, .5, 2, '#e8eaea');
    e.hop(l - 1.9, l + .2, 0, 3.4, -6.4, -2.7, KEM, 'd'); e.hop(l - 2, l + .3, 3.4, 3.55, -6.5, -2.5, VIEN, ''); e.tam(l - 1.4, l - .5, 1.1, 2.5, -2.68, ['kinh_o', '#e4e4de', '#34464e']); e.hop(-.1, .1, 0, 2.6, -6, 0, KEM, 'd');
    for (const d of [20850, 21390]) { khung([d + 55, -12.8], [d - 55, -12.8]); e.hop(0, 2.8, 0, .42, 0, 1.2, ['s_mua', '#a87860'], 'd'); e.hop(.12, 2.68, .42, .46, .12, 1.08, son('#5a4a34'), ''); for (const x of [.6, 1.9, 2.3]) bui(x, .6, .44, .38); }
    { const w = khung([20593, -15.2], [20245, -15.2]); for (const x of [.3, w / 2, w - .3]) e.hop(x - .04, x + .04, 4.6, 7.1, -.3, -.22, son('#6a6e70'), ''); e.hop(0, w, 5, 7.15, -.2, 0, son('#26282c'), ''); e.tam(.05, w * .36, 5.05, 7.1, .02, son('#8a2624')); chuV(.3, w * .33, 5.9, 6.8, .04, 'KỬI QUÁN', '#f0d060', { nen: '#8a2624' }); chuV(.3, w * .33, 5.2, 5.7, .04, 'CÔ BA LÁ', '#f4ecd8', { nen: '#8a2624' }); ['ĐỒ ĂN NGON', 'CHỖ NGỒI ĐẸP', 'PHỤC VỤ TỐT'].forEach((t, i) => chuV(w * .4, w * .76, 6.5 - i * .65, 6.95 - i * .65, .04, t, '#e04838', { nen: '#26282c' })); e.tam(w * .79, w - .15, 5.2, 7, .02, son('#7a9ab4')); }
    E.dong('pnl_cong_su'); chu.push(...E.chu);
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
    const E = congCu({ W: (x, y) => [x, y], sang, vN, them }), [e] = E.mo(), P = [-37809, -18098], Q = [-38119, -17378], l = E.khung(P, Q, 0), DO = ['son', '#c8202a'];
    for (const [k, t] of [[1, 'CHÀO MỪNG QUÝ KHÁCH ĐẾN HẢI DƯƠNG'], [-1, 'CHÀO MỪNG QUÝ KHÁCH ĐẾN HẢI DƯƠNG']]) { const l2 = k > 0 ? l : E.khung(Q, P, 0); const g = l2 / 2, r = 5; e.mat([g - r, 5.4, .01], [g + r, 5.4, .01], [g + r, 6.2, .01], [g - r, 6.2, .01], DO); if (k > 0) for (const z of [5.41, 6.19]) e.hop(0, l2, z - .012, z + .012, -.012, .012, ['son', '#d8d4c8'], ''); E.chuV(g - r + .4, g + r - .4, 5.5, 6.1, .03, t, '#f8e040', { nen: '#c8202a' }); }
    for (const p of [P, Q]) { E.khung(p, [p[0] + 40, p[1]]); e.hop(-.06, .06, 0, 6.4, -.06, .06, ['son', '#8a8e90'], ''); }
    E.dong('pnl_bang_ron'); chu.push(...E.chu);
  }
  chu.push(...C.chu); return chu;
}
