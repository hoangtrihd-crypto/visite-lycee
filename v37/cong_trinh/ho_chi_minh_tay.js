// Đại lộ Hồ Chí Minh đoạn phía tây, các công trình lớn dựng riêng (27/12/2026) : cổng công ty chế tạo bơm, công an tỉnh, điện lực, nhà thờ Tin Lành, viện kiểm sát, trường Võ Thị Sáu, tường sân vận động, chùa Đông Thuần.
// Chỗ đứng của khối nhà : chân tường trên ảnh vệ tinh ; hình dáng, màu : ảnh Street View 9/2022. Nhà dân xen giữa nằm ở outils/thanh_pho/ho_chi_minh_tay.mjs.
// Toạ độ [d, o] : d = mét dọc tim đường từ mép quảng trường, o = mét cách tim đường, dương = bên nam. Đứng ngoài phố nhìn vào : s sang phải, z lên, khung.o ra phía phố.
// Đoán : mặt sau và hông khuất, sân trong, số tầng nhà công an (cây che), chiều cao tháp chuông.
import * as THREE from 'three';
import { luoiNha, moKhoi } from '../nha/nha.js';
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { dungCu } from './nha_tho.js';
import { cungGo, dungCayGia, moLoiXe } from './via_rieng.js';
const M = 39.37, TRUC = [[-23985, -6815], [-24559, -7279], [-25191, -7764], [-26134, -8495], [-28300, -10190], [-29500, -11130], [-30050, -11560], [-30900, -12230], [-32250, -13305], [-34300, -14884], [-36000, -16230], [-37200, -17070], [-37750, -17420], [-38300, -17675]];
const DAI = TRUC.reduce((r, p, i) => { r.push(i ? r[i - 1] + Math.hypot(p[0] - TRUC[i - 1][0], p[1] - TRUC[i - 1][1]) / M : 0); return r; }, []);
const doan = d => { let i = 0; while (i < TRUC.length - 2 && DAI[i + 1] <= d) i++; const [a, b] = [TRUC[i], TRUC[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], t: (d - DAI[i]) * M }; };
const W = (d, o) => { const { a, u, t } = doan(d), p = doan(d - 2), q = doan(d + 2), P = e => [e.a[0] + e.u[0] * e.t, e.a[1] + e.u[1] * e.t], A = P(p), B = P(q), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [a[0] + u[0] * t - (B[1] - A[1]) / l * o * M, a[1] + u[1] * t + (B[0] - A[0]) / l * o * M]; };
const o4 = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

// ---- khu đất : khối nhà thô nằm trong đó bị bỏ
const DAT_RIENG = [o4(149, 170, -12, -30), o4(186, 253, -9, -52), o4(250, 324, -9, -60), o4(323, 359, -8, -62), o4(384, 431, -9, -36), o4(113.5, 189, 9, 60), o4(356, 398, 10, 42), o4(199, 357, 9, 46)];
// ---- sân lát trong từng khu : [đa giác lồi, vật liệu]
const NHUA = ['bt_loang', '#8f8f8d'], GACH_SAN = ['gach_men', '#c8a894'], BTONG = ['bt_loang', '#b8b2a6'], GACH_DO = ['gach_men', '#a85a4a'];
const SAN = [[o4(149.5, 168, -12.4, -46), BTONG], [o4(187, 252, -9.4, -39), NHUA], [o4(252, 323, -10.2, -29), NHUA], [o4(304, 323, -29, -60), NHUA], [o4(338, 359, -9, -43), GACH_SAN], [o4(390, 408, -9.2, -22), GACH_SAN], [o4(418, 430, -9.2, -20), GACH_SAN], [o4(114.5, 187, 9.8, 50), GACH_SAN], [o4(358, 385, 10, 40), GACH_SAN], [o4(385, 397, 10, 15), GACH_DO]];
// ---- lối xe cắt qua vỉa hè : [bên (-1 bắc, 1 nam), d0, d1, o cổng]
const LOI = [[-1, 150.2, 157.6, 12.2], [-1, 193.4, 201.6, 12], [-1, 258.4, 264.6, 10], [-1, 305.5, 320.5, 10.2], [-1, 414.8, 418.8, 9.6]];
// ---- cây trong sân và cây lớn trước cửa : [d, o, mẫu, cao, tán, dày]
const TUNG = 'hoang_nam';
const CAY = [...[212, 215.5, 219, 222, 225.5, 229, 232, 235.5, 239, 242].map((d, i) => [d, -11.6 - (i % 3) * .7, TUNG, 12 + (i * 5 % 4) * .8, 5, 1]), [247, -13, 'cau_vua', 9, 4, 2], [249.5, -16, 'sau', 9, 8, 2], [207, -11.5, 'sau', 10, 9, 2],
  [268, -14, 'sau', 5, 3.4, 2], [288, -15, 'sau', 5.5, 3.6, 2], [294, -16, 'sau', 4.6, 3, 2], [302, -17, 'sau', 5, 3.4, 2], [322, -20, 'sau', 10, 6, 1],
  [341, -12.5, 'sau', 10, 8, 2], [346, -14, 'sau', 9, 7, 2], [355.5, -12, 'la_ru', 13, 7, 1], [357.5, -15, 'sau', 9, 6, 2],
  [120, 13, 'sau', 10, 9, 2], [128, 14, 'sau', 8, 7, 1], [148, 13.5, 'sau', 10, 9, 2], [156, 14, 'phuong', 9, 9, 1], [163, 16, 'sau', 8, 7, 2], [170, 14, 'sau', 8, 5, 2],
  [360, 15, 'sau', 9, 9, 2], [366, 13.5, 'sau', 8, 7, 2], [380, 16, 'hoang_nam', 11, 3, 1], [382.5, 18, 'hoang_nam', 12, 3, 1], [386, 13, 'cau_vua', 9, 4, 2]];
const CAY_GIA = () => [[190.5, -10.6, 17, 19, 1.1, [.6, -.4]], [362.4, 8.3, 13, 14, .55, [-1.2, .8]]].map(([d, o, cao, tan, R, nghieng], i) => { const [x, y] = W(d, o); return { x, y, mau: 'sau', cao, tan, day: 2, nghieng, than: 1.6, vo: [.8, .78, .74], la: [.72, .84, .7], xoay: i * 1.7 + .4, R, dai: cao * .42 }; });

// ================ dọn chỗ và khối va chạm, gọi trong taiThanhPho
export const boThua = J => { const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; }, K = DAT_RIENG.map(p => p.map(q => W(...q))), X = K.flat().map(p => p[0]), Y = K.flat().map(p => p[1]), h = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  for (const o of Object.values(J.cells)) o.k = o.k.filter(([x, y, w, s, a]) => { if (x < h[0] - 900 || x > h[1] + 900 || y < h[2] - 900 || y > h[3] + 900) return true; let n = 0; const c = Math.cos(a), k = Math.sin(a); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = ((i + .5) / 8 - .5) * w, q = ((j + .5) / 8 - .5) * s; if (K.some(e => trong(x + p * c - q * k, y + p * k + q * c, e))) n++; } return n < 8; }); };
export function chuanBi({ V }) {
  const K = [], lt = (p, z0, z1) => K.push(langTru({ p: p.map(q => W(...q)), z: [HE + z0 * M, HE + z1 * M] })), h = (a, b, c, d, z1, z0 = -1) => lt(o4(a, b, c, d), z0, z1);
  if (V.that) V.that = V.that.filter(c => !(c[2] !== 'x' && [[190.5, -10.6], [362.4, 8.3]].some(q => { const [x, y] = W(...q); return Math.hypot(c[0] - x, c[1] - y) < 5 * M; })));
  for (const [d, o, mau, cao, tan, day] of CAY) { const [x, y] = W(d, o); V.that?.push([Math.round(x), Math.round(y), mau, cao, tan, day]); }
  for (const c of CAY_GIA()) K.push(langTru({ p: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c.x + a * 26, c.y + b * 26]), z: [HE - 20, HE + 4 * M] }));
  for (const [k, a, b, o] of LOI) { const go = (d, e) => cungGo(W(d + e * 2.6, k * 3.75), W(d, k * 4.1), W(d, k * o)); const A = go(a, -1), B = go(b, 1); K.push(...(k < 0 ? moLoiXe(V, A, B) : moLoiXe(V, B, A))); }
  for (const [p] of SAN) lt(p, -.6, .02);
  // nhà
  h(149.5, 158, -13.5, -20.5, 9.6, 4.6); h(149.6, 150.3, -13.2, -20, 5); h(157.6, 158.3, -13.2, -20, 5); h(158.6, 164.4, -14.6, -20, 12); h(158.4, 168.6, -11.4, -16, 3.6);
  h(203, 208.6, -14, -19, 3.4); h(188.6, 192.8, -12.6, -19, 3.4); h(187, 217, -39, -50, 14.6); h(214.6, 248, -29.4, -40.5, 14.6);
  h(254, 304, -29, -55, 13.4); h(261, 292, -30.4, -51, 47); h(271, 283, -21, -29, 6.4, 4.8); h(272, 282, -26, -29, 1.4);
  h(327.8, 338, -11.6, -25, 17.4); h(324, 336, -26, -60, 14); h(322, 327.6, -15, -20, 4.4);
  h(343.4, 356.6, -21, -42, 9); h(347.6, 352.4, -17.6, -21, 14); h(390, 408.4, -21.6, -34, 20.6); h(408.9, 417.6, -12.6, -25.6, 8.6); h(419, 430, -19.6, -31, 11);
  h(115.4, 126, 21, 44, 13.6); h(120, 170, 50, 58, 11); h(173.6, 186.4, 20.5, 60, 17); h(385.4, 394.6, 16, 40, 12.6);
  // hàng rào, tường
  for (const [P, z] of TUONG()) for (let i = 0; i + 1 < P.length; i++) { const [A, B] = [W(...P[i]), W(...P[i + 1])], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = (B[1] - A[1]) / l * 6, v = (A[0] - B[0]) / l * 6; K.push(langTru({ p: [[A[0] - u, A[1] - v], [B[0] - u, B[1] - v], [B[0] + u, B[1] + v], [A[0] + u, A[1] + v]], z: [HE - 20, HE + z * M] })); }
  return K;
}
// tường và rào (đường tim, cao) dùng cho va chạm và cho hình : liệt kê từ trái sang phải khi đứng ngoài phố
const CAN = { congan: [[250.6, -9.4], [212, -9.4], [207, -11.6], [203, -14]], bo_dl: [[303.8, -10.4], [265, -10.4]], bo_dl2: [[258, -10.4], [251, -10.2]], yen: [[327.6, -11.8], [321.2, -10.6]], tin: [[348, -9.1], [338.2, -9.1]], tin2: [[359.8, -9.1], [351.4, -9.1]], vks: [[408.4, -9.2], [402, -9.2]], vks2: [[397, -9.2], [390.4, -9.2]], phap: [[414.4, -9.3], [408.8, -9.2]], cq: [[429.8, -9.2], [419.2, -9.4], [419, -13]],
  truong: [[126, 9.8], [126, 9.8]], t1: [[114.6, 13], [115.4, 10.4], [117, 9.8], [130.2, 9.8]], t2: [[143.8, 9.8], [181, 9.8], [185, 11], [187, 14], [187.4, 20.4]], hvt: [[187.4, 20.4], [187.4, 60]],
  sv: [[199, 38], [199.6, 31], [201, 26.4], [203, 23.4], [206, 20.4], [210, 17.8], [215, 15.6], [219, 14.2]], sv1: [[224.4, 12.4], [259.6, 11.4]], sv2: [[265, 11.4], [284, 11.4]], sv3: [[289.4, 11.4], [334.8, 11.4]], sv4: [[340.2, 11.8], [345, 12.8], [349.6, 14.8], [353, 17.6], [355.8, 21.4], [357, 26]],
  chua: [[357.4, 12.6], [360, 10.2], [370.4, 10]], chua2: [[376.2, 10], [382.4, 10]], ha: [[386.6, 10], [397.4, 10]] };
const TUONG = () => [[CAN.congan, 2.2], [CAN.bo_dl, 1.6], [CAN.bo_dl2, 1.6], [CAN.yen, 1.8], [CAN.tin, 2.1], [CAN.tin2, 2.1], [CAN.vks, 2.2], [CAN.vks2, 2.2], [CAN.phap, 2], [CAN.cq, 2.1], [CAN.t1, 2.1], [CAN.t2, 2.1], [CAN.hvt, 2.1], [CAN.sv, 3.2], [CAN.sv1, 3.2], [CAN.sv2, 3.2], [CAN.sv3, 3.2], [CAN.sv4, 3.2], [CAN.chua, 2.5], [CAN.chua2, 2.5], [CAN.ha, 2.5], [[[348, -9.1], [351.4, -9.1]], 2], [[[402, -9.2], [397, -9.2]], 2], [[[130.2, 9.8], [131.8, 9.8]], 2.4], [[[134, 9.8], [140.4, 9.8]], 2], [[[259.6, 11.4], [265, 11.4]], 3], [[[284, 11.4], [289.4, 11.4]], 3], [[[334.8, 11.5], [340.2, 11.8]], 3], [[[370.4, 10], [376.2, 10]], 3]];

// ================ hình
export function dung({ V, sang, vN, vl, them, maxAniso = 4 }) {
  let b, D; const chu = [];
  const mo = () => { b = moKhoi(sang); D = dungCu(b); }, dong = ten => { chu.push(...b.chu); const m = luoiNha(b.xong(), vN); m.name = ten; them(m); };
  // khung đi từ P tới Q (điểm [d, o]) : trái sang phải khi đứng ngoài nhìn vào ; trả về bề dài (m)
  const khung = (P, Q, z = 0) => { const A = W(...P), B = W(...Q), l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; b.datKhung([A[0], HE + z * M, -A[1]], [x, 0, -y], [y, 0, x], M); return l / M; };
  const luu = () => [b.goc, b.rs, b.ro, b.tl], tra = k => b.datKhung(...k);
  // khung của bốn mặt một khối [0, w] × [-sau, 0] ; i = 0 trước, 1 phải, 2 sau, 3 trái
  const xoay = (i, w, sau) => { const [g, r, n, t] = luu(), am = v => v.map(q => -q), P = (s, o) => g.map((v, k) => v + (r[k] * s + n[k] * o) * t); if (i === 1) b.datKhung(P(w, 0), am(n), r, t); else if (i === 2) b.datKhung(P(w, -sau), am(r), am(n), t); else if (i === 3) b.datKhung(P(0, -sau), n, am(r), t); return i % 2 ? sau : w; };
  const son = m => ['son', m], bong = (z, m, s0, s1, o0, o1) => b.mat([s0, z, o1], [s1, z, o1], [s1, z, o0], [s0, z, o0], m);
  const chuV = (s0, s1, z0, z1, o, t, mau, q = {}) => b.viet([s0, z0, o], [s1, z0, o], [s1, z1, o], [s0, z1, o], { chu: t, m: mau, font: 'dam', ...q });
  const bienHop = (s0, s1, z0, z1, o, t, nen, mau, q = {}) => { b.hop(s0, s1, z0, z1, o - .14, o, son(nen), ''); chuV(s0, s1, z0, z1, o + .015, t, mau, { nen, ...q }); };
  // một mặt nhà : tang = [[cao, kiểu, …]] ; kiểu 'cua' cửa sổ, 'hanh' hành lang có cột, 'dac' tường đặc, 'dai' cửa băng dài
  const mat = (w, tang, { m, nhip = 3.6, vien = m, cot = vien, kinh = '#4c6a70', kCua = 'cua_kinh', khungC = '#e8e8e4', lc = 'dac', mLc = vien, sauH = 2, z0 = 0 }) => {
    const n = Math.max(1, Math.round(w / nhip)), c = w / n; let z = z0;
    tang.forEach(([h, k], f) => {
      const z1 = z + h; b.tangZ = [z, z1];
      if (k === 'dac') b.tam(0, w, z, z1, 0, m);
      else if (k === 'dai') { const a = .4, e = w - .4; b.tuong(0, w, z, z1, 0, m, [[a, e, z + 1, z1 - .55]], .16); b.tam(a, e, z + 1, z1 - .55, -.15, ['kinh_o', khungC, kinh]); }
      else if (k === 'cua') { const lo = Array.from({ length: n }, (_, i) => [c * i + c * .22, c * (i + 1) - c * .22, z + (f ? .95 : 1), z1 - .7]); b.tuong(0, w, z, z1, 0, m, lo, .16); for (const [a, e, p, q] of lo) { b.tam(a, e, p, q, -.15, [kCua, khungC, kinh]); b.hop(a - .1, e + .1, p - .1, p, 0, .1, vien, 'b'); b.hop(a - .12, e + .12, q, q + .1, 0, .3, vien, 'b'); } }
      else {   // hành lang
        const lo = []; for (let i = 0; i < n; i++) lo.push([c * i + .35, c * i + 1.3, z + .05, z + 2.25, 1], [c * i + 1.65, c * (i + 1) - .35, z + .95, z + 2.25, 0]); b.tuong(0, w, z, z1, -sauH, m, lo.map(q => q.slice(0, 4)), .12); for (const [a, e, p, q, d] of lo) b.tam(a, e, p, q, -sauH - .1, [d ? 'cua_go_kinh' : 'cua_kinh', d ? '#6a4a34' : khungC, kinh]);
        b.mat([0, z1, -sauH], [0, z1, 0], [0, z, 0], [0, z, -sauH], m); b.mat([w, z, -sauH], [w, z, 0], [w, z1, 0], [w, z1, -sauH], m);
        bong(z + .01, GACH_SAN, 0, w, -sauH, 0); b.mat([0, z1 - .14, -sauH], [w, z1 - .14, -sauH], [w, z1 - .14, .08], [0, z1 - .14, .08], son('#d8d2c2'), null, .7); b.hop(0, w, z1 - .42, z1, -.12, .1, vien, '');
        for (let i = 0; i <= n; i++) { const x = Math.min(w - .18, Math.max(.18, c * i)); b.hop(x - .18, x + .18, z, z1 - .4, -.32, .04, cot, 'dt'); }
        if (f || z0) { if (lc === 'dac') b.hop(0, w, z, z + .85, -.12, 0, mLc, ''); else { b.tam(0, w, z + .05, z + .92, -.05, [lc, mLc[1]]); b.hop(0, w, z + .9, z + .98, -.1, .02, mLc, ''); } }
      }
      z = z1;
    }); return z;
  };
  const maiBon = (w, sau, z, h, m, ra = .7) => { const a = -ra, e = w + ra, p = ra, q = -sau - ra, k = Math.min((e - a), (p - q)) / 2, R = e - a > p - q ? [[a + k, z + h, (p + q) / 2], [e - k, z + h, (p + q) / 2]] : [[(a + e) / 2, z + h, q + k], [(a + e) / 2, z + h, p - k]], uv = (l, r) => [[0, 0], [l / 1.2, 0], [l / 1.2 - 1, r / 1.2], [1, r / 1.2]], d = Math.hypot(k, h);
    b.hop(a, e, z - .25, z + .02, q, p, son('#dcd4c0'), ''); if (e - a > p - q) { b.mat([a, z, p], [e, z, p], R[1], R[0], m, uv(e - a, d)); b.mat([e, z, q], [a, z, q], R[0], R[1], m, uv(e - a, d)); b.mat([a, z, q], [a, z, p], R[0], R[0], m, uv(p - q, d)); b.mat([e, z, p], [e, z, q], R[1], R[1], m, uv(p - q, d)); } else { b.mat([a, z, p], [e, z, p], R[1], R[1], m, uv(e - a, d)); b.mat([e, z, q], [a, z, q], R[0], R[0], m, uv(e - a, d)); b.mat([a, z, q], [a, z, p], R[1], R[0], m, uv(p - q, d)); b.mat([e, z, p], [e, z, q], R[0], R[1], m, uv(p - q, d)); } };
  const maiHoi = (w, sau, z, h, m, tuongM, ra = .5) => { const o = -sau / 2; b.mat([-ra, z, ra], [w + ra, z, ra], [w + ra, z + h, o], [-ra, z + h, o], m, [[0, 0], [w / 1.2, 0], [w / 1.2, sau / 2.4], [0, sau / 2.4]]); b.mat([w + ra, z, -sau - ra], [-ra, z, -sau - ra], [-ra, z + h, o], [w + ra, z + h, o], m, [[0, 0], [w / 1.2, 0], [w / 1.2, sau / 2.4], [0, sau / 2.4]]); b.mat([w, z, 0], [w, z, -sau], [w, z + h, o], [w, z + h, o], tuongM); b.mat([0, z, -sau], [0, z, 0], [0, z + h, o], [0, z + h, o], tuongM); };
  const maiBang = (w, sau, z, m, h = .9, ra = .3) => { b.hop(-ra, w + ra, z - .3, z, -sau - ra, ra, m, ''); for (const [a, e, p, q] of [[-.05, w + .05, -.2, .05], [-.05, w + .05, -sau - .05, -sau + .2], [-.05, .2, -sau, 0], [w - .2, w + .05, -sau, 0]]) b.hop(a, e, z, z + h, p, q, m, 'd'); bong(z + .02, ['bt_loang', '#a8a498'], 0, w, -sau, 0); };
  // cả khối nhà : mặt [trước, phải, sau, trái], mỗi mặt là danh sách kiểu tầng
  const nha = (P, Q, sau, cao, k4, q) => { const w = khung(P, Q), K = luu(); let z = 0; k4.forEach((k, i) => { tra(K); const l = xoay(i, w, sau); z = mat(l, cao.map((h, f) => [h, k[Math.min(f, k.length - 1)]]), q); }); tra(K); return [w, z]; };
  // tường rào chạy theo đường gãy, chia ô đều : ve(l, i, n)
  const rao = (P, o, ve) => { for (let i = 0; i + 1 < P.length; i++) { const l0 = khung(P[i], P[i + 1]), n = Math.max(1, Math.round(l0 / o)), k = l0 / n, [g, r, ro, t] = luu(); for (let j = 0; j < n; j++) { b.datKhung(g.map((v, q) => v + r[q] * k * j * t), r, ro, t); ve(k, j, n, i); } } };
  const tru = (s, r, h, m, mu = m) => { b.hop(s - r, s + r, 0, h, -r, r, m, 'd'); b.hop(s - r - .06, s + r + .06, h, h + .1, -r - .06, r + .06, mu, ''); };
  const bui = (s, o, z, r, m = '#3f6a34') => D.tien(s, o, z, [[.5 * r, 0], [.92 * r, .3 * r], [r, .75 * r], [.82 * r, 1.3 * r], [.4 * r, 1.65 * r], [0, 1.72 * r]], son(m), 8);
  const la = (s0, s1, o, z, m = '#3f7038') => { const n = Math.round((s1 - s0) / .13); for (let i = 0; i < n; i++) { const s = s0 + (i + .5) * (s1 - s0) / n, e = ((i * 7) % 5 - 2) * .06, h = .42 + (i * 3 % 4) * .06, q = o + ((i * 5) % 3 - 1) * .13; b.mat([s - .05, z, q], [s + .05, z, q], [s + e * 2.2, z + h, q + .12], [s + e * 2.2, z + h, q + .12], son(m), null, .8 + (i % 3) * .12); } };

  // ================ BẮC 1 : cổng Công ty chế tạo bơm
  mo();
  { const VG = ['s_mua', '#ecd592'], TR = son('#ecebe6'), w = khung([158.6, -13.4], [149.4, -13.4]); b.tangZ = [4, 10];   // nhà cầu bắc ngang cổng
    b.hop(0, w, 4.7, 5, -7, .1, TR, ''); b.hop(0, w, 8.9, 9.3, -7, .25, TR, ''); b.tam(.2, w - .2, 6.1, 8.9, 0, ['kinh_o', '#dfe3e4', '#3f525c']); b.tam(0, w, 5, 6.1, .02, TR); for (const [i, l] of [[1, 7], [3, 7]]) { const K = luu(); xoay(i, w, 7); b.tam(0, l, 5, 9, 0, VG); tra(K); } { const K = luu(); xoay(2, w, 7); b.tam(0, w, 5, 9, 0, VG); tra(K); }
    for (let i = 0; i < 3; i++) { const a = w * i / 3, e = w * (i + 1) / 3, c = (a + e) / 2; b.mat([a, 9.3, .1], [e, 9.3, .1], [c, 10.4, .1], [c, 10.4, .1], TR); b.mat([a, 9.3, .35], [c, 10.45, .35], [c, 10.45, -7], [a, 9.3, -7], NG()); b.mat([c, 10.45, .35], [e, 9.3, .35], [e, 9.3, -7], [c, 10.45, -7], NG()); }
    bienHop(.1, w - .1, 5, 5.95, .34, 'CÔNG TY CỔ PHẦN CHẾ TẠO BƠM HẢI DƯƠNG', '#2f6fc4', '#ffffff'); bienHop(1.6, w - 1.6, 7, 7.5, .16, 'TOÀN DÂN ĐOÀN KẾT XÂY DỰNG ĐỜI SỐNG VĂN HOÁ', '#c8201c', '#f8e060');
    for (const s of [.35, w - .35]) for (const o of [-.4, -6.4]) D.tien(s, o, 0, [[.3, 0], [.28, .3], [.28, 4.7]], son('#e4e4de'), 12); b.hop(1, w - 1, .05, 1.25, -3.1, -3, ['cheo', '#b8bcbe'], '');
    const t = khung([164.4, -14.6], [158.6, -14.6]);   // tháp có mái đỏ
    b.tangZ = [0, 12]; for (const i of [0, 1, 2, 3]) { const K = luu(), l = xoay(i, t, 5.6); b.tam(0, l, 0, 11.2, 0, VG); b.tam(l * .22, l * .78, 3.6, 10.4, .03, TR); if (!i) chuV(l * .28, l * .72, 6.6, 9.8, .05, 'ISO 9001', '#8a7a5a', { tren: 'CHẤT LƯỢNG', nen: '#ecebe6' }); tra(K); }
    b.hop(-1, t + 1, 11.2, 11.7, -6.6, 1, TR, ''); maiBon(t - 1.6, 4, 11.8, 2.6, NG(), .9); 
    const g = khung([168.6, -11.6], [158.6, -11.6]); b.tangZ = [0, 3.2]; for (const i of [0, 1, 2, 3]) { const K = luu(), l = xoay(i, g, 4.2), lo = i % 2 ? [] : [[1, 2.6, 1, 2.3], [4.2, 5.8, 1, 2.3], [7, 8.2, .05, 2.3]]; b.tuong(0, l, 0, 3, 0, VG, lo, .14); for (const [a, e, p, q] of lo) b.tam(a, e, p, q, -.12, ['cua_kinh', '#ecebe6', '#5a6a70']); tra(K); } maiBon(g, 4.2, 3, 1.1, NG(), .9); }
  function NG() { return ['n_tay', '#b05a44']; }
  // ================ công an tỉnh : chòi gác, cổng, rào nâu đỏ, nhà chữ L mái đỏ
  { const KM = ['s_mua', '#ead9b0'], ND = son('#9a4a3c'), DU = son('#e2cfa4'), kieu = { m: KM, vien: DU, nhip: 3.9, lc: 'l_tienvt', mLc: DU, khungC: '#e4e4dc' };
    for (const [P, Q] of [[[208.6, -14], [203, -14]], [[192.8, -12.8], [188.6, -12.8]]]) { const [w, z] = nha(P, Q, 5, [3.1], [['cua'], ['dac'], ['dac'], ['dac']], { m: ['s_mua', '#ece9dd'], vien: son('#dcdad0'), nhip: 2.6, khungC: '#5a4a40' }); maiBang(w, 5, z, son('#dcdad0'), .3); }
    const w = khung([203, -13.6], [192.8, -13.6]); for (const s of [.35, w - .35]) b.hop(s - .4, s + .4, 0, 4.3, -.4, .4, ND, 'd'); b.hop(-.4, w + .4, 4.3, 5.3, -.7, .5, ND, ''); b.hop(-.6, w + .6, 5.3, 5.5, -.9, .7, son('#7a382e'), ''); chuV(1, w - 1, 4.45, 5.2, .52, 'CÔNG AN TỈNH HẢI DƯƠNG', '#f4d860', { nen: '#8c4236' });
    b.hop(.9, 1.2, 0, 1.1, 1.2, 1.5, son('#e07a28'), 'd'); b.hop(1.05, w - 1.4, .95, 1.05, 1.3, 1.38, son('#e8e4dc'), ''); D.tien(w * .62, 2.2, 0, [[.25, 0], [.25, .1], [.03, .12], [.03, 2.2]], son('#dcdcd8'), 8); D.tien(w * .62, 2.2, 2.1, [[1.35, 0], [0, .5]], son('#2f9a74'), 8);
    { const l = khung([207, -11.8], [203.4, -13.4]); b.hop(0, l, 0, 2, -.1, .1, son('#b8241c'), 'd'); chuV(.3, l - .3, .7, 1.6, .12, 'VÌ NƯỚC QUÊN THÂN, VÌ DÂN PHỤC VỤ', '#f4d860', { nen: '#b8241c' }); }
    const oRao = l => { tru(0, .17, 2.05, ND); b.hop(.17, l - .17, 0, .62, -.1, .1, ND, 'd'); b.hop(.17, l - .17, .62, .72, -.14, .14, son('#8a4034'), ''); b.tam(.17, l - .17, .72, 1.85, 0, ['l_songden', null]); b.mat([l - .17, .72, -.02], [.17, .72, -.02], [.17, 1.85, -.02], [l - .17, 1.85, -.02], ['l_songden', null]); };
    rao([[238, -9.4], [212, -9.4], [207.4, -11.4]], 2.9, oRao); rao([[251, -9.4], [245.6, -9.4]], 2.7, oRao);
    { const l = khung([245.6, -9.4], [238, -9.4]), KP = ['s_mua', '#e6ddc4']; for (const s of [.9, l - .9]) { b.hop(s - .45, s + .45, 0, 2.7, -.45, .45, KP, 'd'); for (let i = 1; i < 6; i++) b.hop(s - .48, s + .48, i * .45 - .03, i * .45, -.48, .48, son('#b8ae94'), ''); b.hop(s - .6, s + .6, 2.7, 2.95, -.6, .6, KP, ''); } for (const y of [0, -.03]) y ? b.mat([l - 1.35, .1, y], [1.35, .1, y], [1.35, 2.1, y], [l - 1.35, 2.1, y], ['sat', '#4a4f50']) : b.tam(1.35, l - 1.35, .1, 2.1, y, ['sat', '#4a4f50']); tru(0, .17, 2.05, ND); tru(l, .17, 2.05, ND); }
    khung([250, -10.6], [212, -10.6]); for (let s = 1.2; s < 37; s += 1.5) if (s < 4.6 || s > 12) bui(s, -.4, 0, .32 + (Math.round(s) % 3) * .05, '#4f7a3a');
    const cao = [3.8, 3.6, 3.6, 3.4], [w1, z1] = nha([217, -39], [187, -39], 11, cao, [['cua', 'hanh'], ['cua'], ['cua'], ['cua']], kieu); maiBon(w1, 11, z1, 3, NG());
    const [w2, z2] = nha([248, -29.4], [215.4, -29.4], 11, cao, [['cua', 'cua'], ['cua'], ['cua'], ['cua']], kieu); maiBon(w2, 11, z2, 3, NG());
    { const K = luu(), a = w2 * .3, e = w2 * .74, [g, r, n, t] = K; b.datKhung(g.map((v, k) => v + (r[k] * a + n[k] * 2.2) * t), r, n, t); mat(e - a, cao.map(h => [h, 'hanh']), { ...kieu, nhip: 3.6 }); maiBang(e - a, 2.2, z2 + .3, DU, .5);   // dãy ban công có cột nhô ra giữa nhà
      b.hop(1, e - a - 1, 3.5, 4, 0, 3, son('#e8e8e4'), ''); for (let i = 0; i < 5; i++) D.tien(1.3 + i * (e - a - 2.6) / 4, 2.7, 0, [[.26, 0], [.26, .25], [.18, .3], [.17, 3.2], [.26, 3.3], [.26, 3.5]], son('#f0f0ec'), 10); tra(K); } }
  dong('hcm_tay_1');

  // ================ BẮC 2 : điện lực
  mo();
  { const NAU = ['da_che', '#b98672'], NAUS = son('#a87460'), TR = ['alu', '#f0f1f0'], KX = ['kinh_o', '#1f86b8', '#1f9ad0'], KT = ['kinh_o', '#4a5a5e', '#2f6f80'], w = khung([304, -29], [254, -29]), sau = 26, K = luu();
    for (const i of [0, 1, 2, 3]) { tra(K); const l = xoay(i, w, sau), n = Math.round(l / 5), c = l / n, lo = []; for (let j = 0; j < n; j++) lo.push([c * j + .8, c * (j + 1) - .8, 1.5, 4.6], [c * j + .8, c * (j + 1) - .8, 5.7, 7.9], [c * j + .8, c * (j + 1) - .8, 8.5, 10.7]); b.tuong(0, l, 0, 13, 0, NAU, lo, .45); for (const [a, e, p, q] of lo) b.tam(a, e, p, q, -.42, KT); for (const z of [5, 11.2, 12.8]) b.hop(-.05, l + .05, z, z + .22, 0, .14, NAUS, 'b'); }
    tra(K); maiBang(w, sau, 13, NAU, .6, .05); chuV(w / 2 - 14, w / 2 + 14, 11.5, 12.7, .06, 'CÔNG TY TNHH MTV ĐIỆN LỰC HẢI DƯƠNG', '#f0c040', { nen: '#8a5a4a' });
    { const c = w / 2; b.hop(c - 6, c + 6, 5, 6.5, 0, 8, TR, ''); b.hop(c - 6.1, c + 6.1, 5.4, 5.55, 0, 8.1, son('#8a98a0'), ''); for (const s of [-5, 5]) for (const o of [2.4, 7]) D.tien(c + s, o, 0, [[.38, 0], [.32, .1], [.32, 5]], son('#e8e8e4'), 14); for (let i = 0; i < 8; i++) b.hop(c - 5, c + 5, 0, .18 * (8 - i), 0, 1.4 + i * .34, ['da', '#a89a90'], 'bd'); for (const e of [-1, 1]) { b.hop(c + e * 5.6 - .5, c + e * 5.6 + .5, 0, 1.5, 0, 4.4, NAU, 'bd'); bui(c + e * 5.6, 3.4, 1.5, .5); } }
    // tháp kính : ba mảng kính xanh giữa bốn dải trắng, mái đua dày
    const t = khung([292, -30.4], [261, -30.4]), H = 45.4, KK = luu(), dai = [1.5, 8.2, 1.9, 7.8, 1.9, 8.2]; b.tangZ = [13, H]; let s = 0; const X = dai.map(v => { const a = s; s += v * t / 31; return [a, s]; }); X.push([s, t]);
    X.forEach(([a, e], i) => { if (i % 2) { const o = i === 3 ? -.9 : -.25, z1 = i === 3 ? H - 3.4 : H - .6; b.tuong(a, e, 13, H, 0, TR, [[a + .01, e - .01, 13.2, z1]], -o); b.tam(a, e, 13.2, z1, o, KX); for (let z = 16.6; z < z1; z += 3.4) b.hop(a, e, z - .06, z + .06, o, o + .06, son('#1a6a98'), 'b'); if (i === 3) { chuV(a + 1.6, e - 1.6, H - 2.7, H - 1, .02, 'EVNNPC', '#1f4a9c', { phu: 'PC HẢI DƯƠNG', nen: '#f0f1f0' }); } } else b.tam(a, e, 13, H, 0, TR); });
    for (const i of [1, 3]) { tra(KK); const l = xoay(i, t, 20.6), lo = [[l * .3, l * .3 + 1.6, 13.4, H - 1]]; for (let f = 0; f < 9; f++) lo.push([l * .5, l * .5 + 4.6, 14.6 + f * 3.4, 16.4 + f * 3.4]); b.tuong(0, l, 13, H, 0, TR, lo, .2); for (const [a, e, p, q] of lo) b.tam(a, e, p, q, -.18, ['kinh_o', '#2a7a90', '#2f8aa4']); }
    tra(KK); xoay(2, t, 20.6); b.tam(0, t, 13, H, 0, TR); tra(KK); b.hop(-1.1, t + 1.1, H, H + .9, -21.8, 1.1, TR, ''); b.hop(t * .3, t * .7, H + .9, H + 3, -16, -5, TR, 'd');
    // trước cổng : trụ trắng có tấm xanh, bụi cầu, tường đá biển công ty, cổng xếp, băng đỏ
    const TX = '#1f2f84', tam = (s, z0 = .45, z1 = 2.2, r = .5) => { b.hop(s - r - .25, s + r + .25, 0, 2.3, -.18, .18, son('#e8e4da'), 'd'); chuV(s - r, s + r, z0, z1, .2, 'AN TOÀN ĐIỆN', '#ffffff', { nen: TX, phu: 'VÌ NIỀM TIN CỦA BẠN' }); };
    const oDL = (l, j) => { tam(.6); b.hop(1.3, l, 0, .4, -.12, .12, ['da', '#a8a094'], 'd'); bui(l * .5, -.5, .05, .52); bui(l * .5 + 1.4, -.5, .05, .52); if (j % 3 === 1) { b.hop(l * .5 + .2, l * .5 + 1.4, .5, .85, .1, .14, son('#e86a28'), ''); } };
    rao([[300, -10.4], [265.4, -10.4]], 4.9, oDL); rao([[257.6, -10.4], [251, -10.2]], 3.4, (l, j) => { tam(.6); b.hop(1.3, l, 0, .5, -.12, .12, son('#dcd8cc'), 'd'); bui(l * .7, -.5, .05, .45); });
    { const l = khung([304, -10.4], [300, -10.4]); b.hop(0, l, 0, 2.1, -.2, .2, ['da', '#b0a48c'], 'd'); bienHop(.25, l - .1, .5, 1.95, .3, 'CÔNG TY TNHH MTV ĐIỆN LỰC HẢI DƯƠNG', '#2a5aa0', '#ffffff', { tren: 'EVNNPC' }); }
    { const l = khung([265, -10.4], [258, -10.4]); for (const s of [0, l]) { b.hop(s - .4, s + .4, 0, 2.7, -.25, .25, son(TX), 'd'); chuV(s - .36, s + .36, .4, 2.5, .27, 'NHIỆT LIỆT', '#ffffff', { phu: 'CHÀO MỪNG' }); } for (const e of [0, 1]) b.tam(l * e / 2 + .45 * (1 - e), l * (e + 1) / 2 - .45 * e, .06, 1.35, -3.2, ['cheo', '#c8ccce']); b.hop(.2, .3, 2.7, 4.1, -.05, .05, son('#8a8e90'), 'd'); b.hop(l - .3, l - .2, 2.7, 4.1, -.05, .05, son('#8a8e90'), 'd'); bienHop(-.6, l + .6, 4.1, 5.7, .1, 'NƯỚC CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM MUÔN NĂM !', '#d0241c', '#f8e060'); }
    // lối vào sân tây : trụ, chòi bảo vệ mái đỏ, bảng xanh dài
    { const l = khung([327.6, -11.8], [321.4, -10.6]); tam(.7); tam(l - 1); b.hop(1.4, l - 1.8, 0, .4, -.12, .12, ['da', '#a8a094'], 'd'); for (const s of [2.2, 3.3, 4.2]) bui(s, -.4, .05, .45); for (const s of [.2, l - .2]) b.hop(s - .05, s + .05, 0, 2.6, -.3, -.2, son('#8a8e90'), 'd'); bienHop(0, l, 2.55, 3.5, -.1, 'VÌ NIỀM TIN CỦA BẠN', TX, '#ffffff', { phu: 'TIẾT KIỆM ĐIỆN THÀNH THÓI QUEN' });
      for (const p of [[320.6, -10.6], [305, -10.6]]) { khung(p, [p[0] - 1, p[1]]); b.hop(-.45, .45, 0, 2.6, -.25, .25, NAU, 'd'); chuV(-.4, .4, .4, 2.4, .27, 'NHIỆT LIỆT', '#ffffff', { nen: TX, phu: 'CHÀO MỪNG' }); }
      const [gw, gz] = nha([327.6, -15], [322, -15], 5, [3.2], [['cua'], ['cua'], ['dac'], ['dac']], { m: ['s_mua', '#e8dcb8'], vien: son('#dcd0ac'), nhip: 2.6 }); maiBon(gw, 5, gz, 1.3, NG(), .7); }
    // phòng giao dịch : tường xanh hoa văn vòng tròn trắng
    { const g = khung([338, -11.6], [327.8, -11.6]), XA = son('#23348c'), G = luu(), lop = [[5.2, 9.2], [11.2, 12.6], [14.6, 17]]; b.tangZ = [0, 17]; b.tam(0, g, 0, 17, 0, XA); for (const i of [1, 2, 3]) { tra(G); const l = xoay(i, g, 13.4); b.tam(0, l, 0, 17, 0, ['s_mua', '#e4e4e0']); } tra(G); bong(17, BTONG, 0, g, -13.4, 0);
      const n = Math.round(g / .72), k = g / n; for (const [z0, z1] of lop) { const m = Math.max(1, Math.round((z1 - z0) / .72)), q = (z1 - z0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = k * (i + .5), y = z0 + q * (j + .5); for (let a = 0; a < 8; a++) { const p = (r, t) => [x + Math.cos(t * .7854) * r, y + Math.sin(t * .7854) * r, .02]; b.mat(p(.2, a), p(.3, a), p(.3, a + 1), p(.2, a + 1), son('#e8ecf4')); } b.tam(x - .035, x + .035, y - .19, y + .19, .02, son('#e8ecf4')); b.tam(x - .19, x + .19, y - .035, y + .035, .021, son('#e8ecf4')); } }
      for (const z of [9.3, 12.7]) { b.tam(.4, g - .4, z, z + 1.8, .03, ['kinh_o', '#3a4a50', '#3f7888']); b.tam(g * .36, g * .64, z, z + 1.8, .05, son('#eceff0')); } bienHop(0, g, 3.5, 5.1, .4, 'PHÒNG GIAO DỊCH KHÁCH HÀNG', '#1f2f84', '#ffffff', { tren: 'EVNNPC' }); for (const [a, e] of [[.5, g * .46], [g * .54, g - .5]]) b.tam(a, e, .5, 3.2, .03, ['cuon', '#c4c0b4']); for (let i = 0; i < 3; i++) b.hop(.2, g - .2, 0, .17 * (3 - i), 0, .5 + i * .32, son('#8a3428'), 'bd'); }
    // nhà phụ trắng bốn tầng sau phòng giao dịch, cửa băng nhìn ra sân
    { const [n1, z] = nha([324, -26], [324, -60], 12, [3.4, 3.4, 3.4, 3.4], [['dac', 'dai'], ['dac', 'dai'], ['dac', 'dai'], ['dac', 'dai']], { m: ['s_mua', '#ecebe4'], vien: son('#e4e3dc'), kinh: '#4a6a78' }); maiBang(n1, 12, z, son('#e4e3dc'), .8); } }
  dong('hcm_tay_2');

  // ================ BẮC 3 : nhà thờ Tin Lành, viện kiểm sát, nhà kem sau tường trắng
  mo();
  { const TM = ['s_mua', '#e4b894'], TS = son('#d8a884'), KT = ['s_mua', '#ece2c6'], TRG = son('#f0ece0');
    const oTin = l => { tru(0, .2, 2.05, TM, TS); b.hop(.2, l - .2, 0, 1.55, -.1, .1, TM, 'd'); b.hop(.2, l - .2, 1.55, 1.65, -.14, .14, TS, ''); b.tam(.2, l - .2, 1.65, 2.15, 0, ['l_songden', null]); };
    rao([[359.8, -9.1], [351.4, -9.1]], 4.2, oTin); rao([[348, -9.1], [338.2, -9.1]], 4.6, oTin);
    { const l = khung([351.4, -9.1], [348, -9.1]); for (const s of [.1, l - .1]) tru(s, .3, 2.6, TM, TS); b.tam(.4, l / 2 - .02, .06, 2.1, -.05, ['sat', '#70777a']); b.tam(l / 2 + .02, l - .4, .06, 2.1, -.05, ['sat', '#70777a']); D.vanh(l / 2, 1.2, 2.15, 2.65, -.06, .06, son('#2f6cb4'), 14, .5, Math.PI - .5); chuV(.7, l - .7, 3.3, 3.75, .075, 'HỘI THÁNH TIN LÀNH', '#ffffff', { nen: '#2f6cb4' }); }
    // thân nhà thờ : đầu hồi nhìn ra phố, tháp nhọn giữa mặt tiền
    const w = khung([356.6, -21], [343.4, -21]), sau = 21, K = luu(), c = w / 2; b.tangZ = [0, 8]; D.tuong([[0, 0], [w, 0], [w, 6.2], [c, 10.6], [0, 6.2]], [D.vom(2.2, 1.6, 3.6, .7), D.vom(w - 2.2, 1.6, 3.6, .7)], 0, KT, .25);
    for (const s of [2.2, w - 2.2]) { b.tam(s - .75, s + .75, 1.6, 4.4, -.24, ['cua_kinh', '#8a5a3a', '#5a7a94']); D.vanh(s, 3.6, .7, .88, 0, .1, TRG, 10); }
    for (const i of [1, 3]) { tra(K); const l = xoay(i, w, sau), lo = Array.from({ length: 6 }, (_, j) => D.vom(l * (j + .5) / 6, 1.4, 3.6, .6)); D.tuong([[0, 0], [l, 0], [l, 6.2], [0, 6.2]], lo, 0, KT, .25); for (let j = 0; j < 6; j++) { const s = l * (j + .5) / 6; b.tam(s - .65, s + .65, 1.4, 4.3, -.24, ['cua_kinh', '#8a5a3a', '#5a7a94']); b.hop(l * j / 6 - .15, l * j / 6 + .15, 0, 5.6, 0, .35, TRG, 'bd'); } }
    tra(K); xoay(2, w, sau); D.tuong2([[0, 0], [w, 0], [w, 6.2], [c, 10.6], [0, 6.2]], 0, KT); tra(K);
    for (const e of [0, 1]) { const a = e ? w + .5 : -.5, P = [[a, 6, .5], [c, 10.75, .5], [c, 10.75, -sau - .5], [a, 6, -sau - .5]], uv = [[0, 0], [0, 6], [17, 6], [17, 0]]; e ? b.mat(P[0], P[3], P[2], P[1], NG(), [uv[0], uv[3], uv[2], uv[1]]) : b.mat(P[1], P[2], P[3], P[0], NG(), [uv[1], uv[2], uv[3], uv[0]]); }
    { const [g, r, n, t] = K, tw = 4.8; b.datKhung(g.map((v, k) => v + (r[k] * (c - tw / 2) + n[k] * 3.4) * t), r, n, t); const T = luu(); b.tangZ = [0, 13]; for (const i of [0, 1, 2, 3]) { tra(T); const l = xoay(i, tw, tw), g2 = l / 2, lo = i ? [D.vom(g2, 9.4, 11, .6)] : [D.vom(g2, .9, 2.8, .95), D.vom(g2, 5.6, 7.2, .7), D.vom(g2, 9.4, 11, .6)]; D.tuong([[0, 0], [l, 0], [l, 13], [0, 13]], lo, 0, KT, .3); if (!i) { b.tam(g2 - 1, g2 + 1, .9, 3.8, -.28, ['cua_go', '#6a3f28']); b.tam(g2 - .75, g2 + .75, 5.6, 8, -.28, ['cua_kinh', '#8a5a3a', '#5a7a94']); D.vanh(g2, 2.8, .95, 1.15, 0, .12, TRG, 12); } b.tam(g2 - .65, g2 + .65, 9.4, 11.7, -.28, son('#3a332c')); for (const s of [0, l]) b.hop(s - .2, s + .2, 0, 13, -.2, .2, TRG, 'd'); for (const z of [4.6, 8.8, 12.8]) b.hop(-.2, l + .2, z, z + .22, 0, .18, TRG, 'b'); }
      tra(T); const q = tw / 2; for (const i of [0, 1, 2, 3]) { tra(T); xoay(i, tw, tw); b.mat([-.25, 13, .25], [tw + .25, 13, .25], [q, 19.6, -q], [q, 19.6, -q], KT); b.mat([q - .9, 13, .28], [q + .9, 13, .28], [q, 15, .1], [q, 15, .1], TRG); } tra(T); D.gia(q, 19.3, -q, 1.7, TRG, .13); for (let i = 0; i < 5; i++) b.hop(q - 2.6, q + 2.6, 0, .18 * (5 - i), 0, .7 + i * .34, ['da', '#b8b0a4'], 'bd'); }
    // viện kiểm sát : năm tầng kem, bốn dải nâu đỏ, sảnh biển nâu
    { const NĐ = son('#9a4634'), KE = ['s_mua', '#efdfb8'], VI = son('#e8d4a4'), cao = [4.2, 3.6, 3.5, 3.5, 3.4], [v, z] = nha([408.4, -21.6], [390, -21.6], 12.4, cao, [['cua'], ['cua'], ['cua'], ['cua']], { m: KE, vien: VI, nhip: 3.05, kinh: '#3f8a78' }); maiBang(v, 12.4, z, VI, 1, .4); for (const s of [.28, .43, .58, .73]) b.hop(v * s - .32, v * s + .32, 4.6, z - .2, 0, .3, NĐ, 'b'); D.tuong2([[v * .25, z + .9], [v * .75, z + .9], [v * .75, z + 1.7], [v * .62, z + 1.8], ...D.cung(v / 2, z + 1.8, 1.8, 8), [v * .38, z + 1.8], [v * .25, z + 1.7]], .06, KE);
      b.hop(1.4, v - 1.4, 3.6, 5, 0, 5, NĐ, ''); b.hop(1.2, v - 1.2, 5, 5.9, 4.7, 5, VI, ''); chuV(2, v - 2, 3.8, 4.8, 5.03, 'VIỆN KIỂM SÁT NHÂN DÂN TỈNH HẢI DƯƠNG', '#f0d898', { nen: '#8c3e30' }); for (const s of [2, v * .36, v * .64, v - 2]) b.hop(s - .28, s + .28, 0, 3.6, 4.2, 4.8, NĐ, 'dt'); for (let i = 0; i < 4; i++) b.hop(v * .3, v * .7, 0, .17 * (4 - i), 0, 5.2 + i * .33, ['da', '#a89c90'], 'bd');
      const oV = l => { b.hop(-.28, .28, 0, 2.3, -.28, .28, ['s_mua', '#e8cf94'], 'd'); b.hop(-.36, .36, 2.3, 2.5, -.36, .36, VI, ''); b.hop(.28, l - .28, 0, .55, -.1, .1, ['s_mua', '#e8cf94'], 'd'); b.tam(.28, l - .28, .55, 2, 0, ['sat_hoa', '#33302e']); b.mat([l - .28, .55, -.02], [.28, .55, -.02], [.28, 2, -.02], [l - .28, 2, -.02], ['sat_hoa', '#33302e']); };
      rao([[408.4, -9.2], [402, -9.2]], 3.2, oV); rao([[397, -9.2], [390.4, -9.2]], 3.2, oV); const l = khung([402, -9.2], [397, -9.2]); for (const s of [0, l]) { b.hop(s - .4, s + .4, 0, 2.9, -.4, .4, ['s_mua', '#e8cf94'], 'd'); b.hop(s - .5, s + .5, 2.9, 3.15, -.5, .5, VI, ''); } b.tam(.4, l - .4, .06, 1.9, -.5, ['cheo', '#8a4a3a']); }
    // nhà vàng đất kiểu Pháp : cửa chớp nâu, phào, đầu hồi tam giác
    { const VP = ['s_mua', '#e0a238'], PV = son('#cf8c2c'), [v, z] = nha([417.6, -12.6], [408.9, -12.6], 13, [4.2, 4.2], [['cua'], ['cua'], ['dac'], ['cua']], { m: VP, vien: PV, nhip: 2.17, kCua: 'cua_go_kinh', khungC: '#5e2c1c', kinh: '#4a5a5c' }); b.hop(-.15, v + .15, 4.1, 4.35, 0, .22, PV, 'b'); b.hop(-.3, v + .3, z - .2, z + .15, -13.2, .35, PV, '');
      for (let i = 0; i < 4; i++) { const s = v * (i + .5) / 4; for (const y of [3.65, 7.85]) b.mat([s - .85, y, .26], [s + .85, y, .26], [s, y + .42, .22], [s, y + .42, .22], PV); D.tron(s, 4.75, .2, 8); b.hop(s - .16, s + .16, 4.62, 4.94, 0, .08, PV, 'b'); } b.tam(v * .5 - .75, v * .5 + .75, .1, 2.9, .03, ['cua_go', '#5e2c1c']); for (const s of [.18, v - .18]) b.hop(s - .18, s + .18, 0, z, 0, .1, PV, 'bd');
      D.tuong2([[-.2, z + .15], [v + .2, z + .15], [v / 2, z + 1.9]], .1, VP); maiHoi(v, 13, z + .15, .1, ['n_tay', '#8a5a48'], VP, .2); { const c = v / 2; for (const e of [0, 1]) { const a = e ? v + .3 : -.3; e ? b.mat([a, z + .1, .4], [a, z + .1, -13], [c, z + 2, -13], [c, z + 2, .4], NG()) : b.mat([a, z + .1, -13], [a, z + .1, .4], [c, z + 2, .4], [c, z + 2, -13], NG()); } } }
    // nhà kem ba tầng có hành lang, tường trắng gắn hoa đen, cờ đỏ
    { const TW = ['s_mua', '#e8e6de'], BE = son('#dcd0a8'), [v, z] = nha([430, -19.6], [419, -19.6], 11, [3.6, 3.5, 3.5], [['hanh'], ['cua'], ['cua'], ['cua']], { m: ['s_mua', '#ece2c0'], vien: son('#f0ece0'), nhip: 3.6, khungC: '#6a4a34' }); maiBang(v, 11, z, BE, 1.1, .5); b.hop(v * .34, v * .66, 5.6, 6.7, .02, .12, son('#c0201c'), 'b'); chuV(v * .35, v * .65, 5.7, 6.6, .14, 'ĐẢNG CỘNG SẢN VIỆT NAM QUANG VINH MUÔN NĂM', '#f4d840', { nen: '#c0201c' });
      const oC = (l, j) => { b.hop(0, l, 0, .75, -.12, .14, BE, 'd'); b.hop(0, l, .75, 1.75, -.1, .1, TW, 'd'); b.hop(0, l, 1.75, 1.83, -.13, .13, BE, ''); b.tam(0, l, 1.83, 2.35, 0, ['sat', '#f0f0ec']); for (const s of [.4, l - .4]) b.hop(s - .06, s + .06, 1, 1.14, .1, .14, son('#26262a'), ''); b.hop(.02, .07, 1.8, 3.9, -.2, -.15, son('#c8c8c4'), 'd'); b.mat([.07, 2.7, -.16], [.55, 2.3, -.1], [.62, 3.3, -.06], [.07, 3.85, -.16], son('#d42a1c')); b.mat([.55, 2.3, -.11], [.07, 2.7, -.17], [.07, 3.85, -.17], [.62, 3.3, -.07], son('#c02418')); };
      rao([[429.8, -9.2], [419.4, -9.4]], 2, oC); rao([[414.4, -9.3], [408.8, -9.2]], 1.9, oC); for (const p of [[419.2, -9.4], [414.6, -9.3]]) { khung(p, [p[0] - 1, p[1]]); tru(0, .28, 2.5, BE); } } }
  dong('hcm_tay_3');

  // ================ NAM 1 : trường tiểu học Võ Thị Sáu
  mo();
  { const VG = ['s_mua', '#e8c188'], VS = son('#dfb478'), KEM = son('#efe0bc'), CV = { m: VG, vien: KEM, cot: VS, nhip: 3.7, mLc: KEM, khungC: '#e8e4d4' };
    const thap = l => { b.hop(0, l, 0, .75, -.12, .12, VG, 'd'); b.hop(0, l, .75, .82, -.15, .15, VS, ''); }, o1 = l => { thap(l); b.mat([-.05, .8, .14], [.95, .8, .14], [.75, 2.1, .14], [.1, 2.1, .14], VG); b.mat([.95, .8, -.14], [-.05, .8, -.14], [.1, 2.1, -.14], [.75, 2.1, -.14], VG); b.mat([.95, .8, .14], [.95, .8, -.14], [.75, 2.1, -.14], [.75, 2.1, .14], VG); b.mat([-.05, .8, -.14], [-.05, .8, .14], [.1, 2.1, .14], [.1, 2.1, -.14], VG); b.hop(.06, .79, 2.1, 2.14, -.16, .16, VS, ''); };
    rao([[114.6, 13], [115.4, 10.4], [117, 9.8]], 2.6, o1); rao([[117, 9.8], [130.2, 9.8]], 3.3, o1); rao([[143.8, 9.8], [159, 9.8]], 3.4, o1);
    const o2 = l => { o1(l); b.tam(.8, l, .8, 1.95, 0, ['sat', '#f0f0ec']); b.mat([l, .8, -.02], [.8, .8, -.02], [.8, 1.95, -.02], [l, 1.95, -.02], ['sat', '#f0f0ec']); }; rao([[159, 9.8], [181, 9.8], [185, 11], [187, 14], [187.4, 20.4]], 3, o2);
    { const l = khung([187.4, 20.4], [187.4, 60]); void l; }
    // cổng : mái vát kem, hai cửa ngách, cổng xếp trắng xanh, cờ màu
    { const l = khung([130.2, 9.8], [143.8, 9.8]), a = 3.6, e = l - 3.6; for (const s of [.35, l - .35]) { b.hop(s - .3, s + .3, 0, 3, -.3, .3, VG, 'd'); } for (const s of [a, e]) b.hop(s - .45, s + .45, 0, 4.2, -.4, .4, VG, 'd');
      b.hop(-1, a - .4, 3, 3.5, -.7, .7, VG, ''); b.hop(e + .4, l + 1, 3, 3.5, -.7, .7, VG, ''); b.hop(a - 1.5, e + 1.5, 4.2, 4.95, -.9, .9, VG, ''); for (const [s, k] of [[a - 1.5, -1], [e + 1.5, 1]]) { const P = [[s, 4.2, .9], [s + k * .9, 5.3, .9], [s, 4.95, .9]], R = P.map(([x, z]) => [x, z, -.9]); k > 0 ? (b.mat(P[0], P[1], P[2], P[2], VG), b.mat(P[0], R[0], R[1], P[1], VG), b.mat(P[2], P[1], R[1], R[2], VG), b.mat(R[1], R[0], R[2], R[2], VG)) : (b.mat(P[1], P[0], P[2], P[2], VG), b.mat(R[0], P[0], P[1], R[1], VG), b.mat(P[1], P[2], R[2], R[1], VG), b.mat(R[0], R[1], R[2], R[2], VG)); }
      bienHop(a + .5, e - .5, 3.1, 4.2, .3, 'TRƯỜNG TIỂU HỌC VÕ THỊ SÁU', '#1f5a6a', '#f4d868', { tren: 'UBND THÀNH PHỐ HẢI DƯƠNG' }); bienHop(a + .5, e - .5, 2.45, 3.05, .3, 'CHỦ TỊCH HỒ CHÍ MINH VĨ ĐẠI SỐNG MÃI TRONG SỰ NGHIỆP CỦA CHÚNG TA !', '#c8201c', '#f8e060');
      for (const y of [0, -.03]) { y ? b.mat([e - .45, .1, y], [a + .45, .1, y], [a + .45, 1.9, y], [e - .45, 1.9, y], ['sat', '#a8b8c4']) : b.tam(a + .45, e - .45, .1, 1.9, y, ['sat', '#a8b8c4']); } b.hop(a + .45, e - .45, .1, .6, -.05, .02, son('#8ea4b8'), ''); b.tam(e + .5, l - .7, .1, 2, 0, ['sat', '#a8b8c4']);
      ['#5a3a9a', '#3f9ad8', '#f0b428', '#d8301c', '#7a4a9a'].forEach((m, i) => { const s = a + 1 + i * (e - a - 2) / 4; b.hop(s - .02, s + .02, 4.95, 6.9, -.02, .02, son('#c8ccd0'), 'd'); b.mat([s, 6, .02], [s + .3, 5.7, .06], [s + .34, 6.6, .08], [s, 6.85, .02], son(m)); b.mat([s + .3, 5.7, .05], [s, 6, .01], [s, 6.85, .01], [s + .34, 6.6, .07], son(m)); }); }
    let [w, z] = nha([126, 44], [126, 21], 10.6, [3.6, 3.4, 3.4, 3.2], [['hanh'], ['dac'], ['cua'], ['dac']], CV); void w;   // dãy đông : hành lang nhìn vào sân
    maiHoi(23, 10.6, z, 1.8, NG(), VG);
    [w, z] = nha([120, 50], [170, 50], 8, [3.5, 3.4, 3.4], [['hanh'], ['dac'], ['cua'], ['dac']], CV); maiHoi(w, 8, z, 1.5, NG(), VG);
    [w, z] = nha([173.6, 20.5], [186.4, 20.5], 39.5, [3.7, 3.5, 3.5, 3.5, 2.4], [['dac'], ['cua', 'dai', 'dai', 'dai', 'dac'], ['dac'], ['cua']], { ...CV, kinh: '#6a746c' });   // dãy tây năm tầng, đầu hồi đặc nhìn ra đại lộ
    { const c = w / 2, d = 39.5; for (const e of [0, 1]) { const a = e ? w + .3 : -.3; e ? b.mat([a, z, .3], [a, z, -d - .3], [c, z + 1.2, -d - .3], [c, z + 1.2, .3], NG()) : b.mat([a, z, -d - .3], [a, z, .3], [c, z + 1.2, .3], [c, z + 1.2, -d - .3], NG()); } b.mat([0, z, .02], [w, z, .02], [c, z + 1.15, .02], [c, z + 1.15, .02], VG); }
    { khung([139, 38], [159, 38]); b.hop(0, 14, 2.8, 2.95, -3, 0, son('#d8dce0'), ''); for (let i = 0; i < 6; i++) for (const o of [-2.8, -.2]) b.hop(.2 + i * 2.7, .3 + i * 2.7, 0, 2.8, o - .05, o + .05, son('#a8acb0'), 'dt'); khung([180, 11.4], [184, 12.4]); b.hop(0, 2.6, 0, 2.3, -.9, .1, son('#3f94c0'), 'd'); b.tam(.2, 2.4, .8, 2, .11, ['cua_kinh', '#e8eef0', '#4a7a94']); } }
  dong('hcm_tay_4');

  // ================ NAM 2 : tường sân vận động
  mo();
  { const TK = ['s_mua', '#ece8dc'], KS = son('#f0ede4'), XA = ['s_loang', '#b4c4d4'], BE = ['s_mua', '#e4c8a8'], DO = ['gach_men', '#8a5a4a'];
    const X0 = ['s_mua', '#b2c2d2'], oS = (l, j) => { b.tangZ = [0, 3]; const a = .32, e = l - .32; b.tuong(0, l, 0, 2.9, 0, TK, [[a, e, .75, 2.4]], .1); b.tam(a, e, .75, 2.4, -.1, X0); b.hop(0, l, 2.9, 3.15, -.24, .12, KS, ''); for (const s of [.11, l - .11]) b.hop(s - .1, s + .1, 0, 2.9, 0, .07, KS, 'bd'); if (j % 2) b.hop(l / 2 - .16, l / 2 + .16, 2.45, 2.65, 0, .1, KS, 'b'); b.mat([l, 0, -.22], [0, 0, -.22], [0, 2.9, -.22], [l, 2.9, -.22], TK);
      b.hop(0, l, 0, .32, .85, .97, DO, 'bd'); bong(.27, son('#5a4a3a'), 0, l, 0, .85); la(0, l, .35, .27); la(.1, l, .65, .27, '#4f8040'); };
    for (const k of ['sv', 'sv1', 'sv2', 'sv3', 'sv4']) rao(CAN[k], 3.1, oS); { const c = CAN.sv; rao([[199.4, 60], c[0]], 3.1, oS); }
    const cong = (P, Q, mo2, bien2) => { const l = khung(P, Q); for (const s of [.45, l - .45]) b.hop(s - .45, s + .45, 0, 3.4, -.4, .4, BE, 'd'); b.hop(0, l, 3, 3.45, -.45, .45, BE, ''); b.tuong(.9, l - .9, 0, 3, -.1, ['s_mua', '#c8d2da'], [[1.35, l - 1.35, .04, 2.5]], .15); const a = 1.35, e = l - 1.35, c = (a + e) / 2, XG = son('#8e9db4'); if (!mo2) { for (const [p, q, k] of [[a, c, 1], [c, e, -1]]) { b.tam(p, q, .05, 2.5, -.2, XG); for (let i = 0; i < 9; i++) { const z = .3 + i * .23, r = .28 + .24 * Math.abs(i - 4) / 4, s = k > 0 ? p : q - r; b.hop(s, s + r, z, z + .08, -.2, -.15, son('#e4e8ec'), 'b'); } } b.hop(c - .02, c + .02, .05, 2.5, -.2, -.17, son('#5a6474'), 'b'); } else for (const [s, k] of [[a, 1], [e, -1]]) { const V1 = [s, .05, -.2], V2 = [s + k * .5, .05, -1.6], u = v => [v[0], 2.5, v[2]]; b.mat(V1, V2, u(V2), u(V1), XG); b.mat(V2, V1, u(V1), u(V2), XG); }
      if (bien2) { bienHop(l * .24, l * .76, 3.5, 4.4, .3, 'SÂN BÓNG ĐÁ CỎ NHÂN TẠO', '#2f8a8a', '#f4a0a8', { tren: 'TRUNG TÂM THỂ DỤC THỂ THAO' }); bienHop(.5, l - .3, 2.75, 3.4, .52, 'GIẢI BÓNG ĐÁ NGÀNH NGÂN HÀNG', '#2fa05a', '#f8f4a0'); } };
    cong([219, 14.2], [224.4, 12.4], 1, 1); cong([259.6, 11.4], [265, 11.4]); cong([284, 11.4], [289.4, 11.4]); cong([334.8, 11.4], [340.2, 11.8], 0, 1);
    { const l = khung([265.4, 11.4], [283.8, 11.4]); bienHop(0, l, 3.2, 4.1, .2, 'CHỦ TỊCH HỒ CHÍ MINH VĨ ĐẠI SỐNG MÃI TRONG SỰ NGHIỆP CỦA CHÚNG TA !', '#c4201c', '#f8e060'); }
    // cột đèn pha sau tường, mái tôn gỉ
    for (const d of [257, 281, 292, 316, 331]) { khung([d, 13.4], [d + 1, 13.4]); D.tien(0, 0, 0, [[.13, 0], [.08, 8]], son('#8e9498'), 8); b.hop(-.7, .7, 8, 8.1, -.05, .05, son('#6a7074'), ''); for (const s of [-.5, .5]) b.hop(s - .2, s + .2, 8.1, 8.4, -.05, .15, son('#3a4044'), ''); }
    // vạch đỗ xe trên vỉa hè gạch đỏ : ô chéo, một vạch dài sát tường
    const vach = (d0, d1, o0, o1, k, x) => { const VT = son('#d8d6d0'), v = (d, o) => { const [a, e] = W(d, o); return [(a - b.goc[0]) / M, .014, -(e + b.goc[2]) / M]; }; b.datKhung([W(d0, o0)[0], HE, -W(d0, o0)[1]], [1, 0, 0], [0, 0, 1], M); const nen = (...P) => { const Q = P.map(q => v(...q)), t = (Q[1][0] - Q[0][0]) * (Q[2][2] - Q[0][2]) - (Q[1][2] - Q[0][2]) * (Q[2][0] - Q[0][0]); b.mat(...(t < 0 ? Q : [Q[3], Q[2], Q[1], Q[0]]), VT); }; for (let d = d0; d < d1 - 3; d += 6) nen([d, o1], [Math.min(d + 6, d1), o1], [Math.min(d + 6, d1), o1 + .1], [d, o1 + .1]); for (let d = d0; d <= d1; d += k) nen([d, o1], [d + .1, o1], [d + x + .1, o0], [d + x, o0]); };
    vach(226, 333, 5.4, 9.6, 2.7, 1.1); vach(116, 128, 5, 8.2, 1, 1); vach(150, 180, 5, 8.2, 1, 1); }
  dong('hcm_tay_5');

  // ================ NAM 3 : chùa Đông Thuần, Trường Hạ
  mo();
  { const VD = ['s_reu', '#d8ac62'], DD = son('#8e3a28'), CU = ['bt_loang', '#a89c84'], RE = ['n_reu', '#8a7a66'], GO = ['cua_go', '#5a4634'];
    // ô tường vàng, khung và chữ thọ đắp nổi đỏ, mũ ngói
    const oT = l => { b.tangZ = [0, 2.4]; b.hop(0, l, 0, .3, -.18, .2, CU, 'd'); b.hop(0, l, .3, 2.15, -.12, .12, VD, 'd'); b.hop(-.02, .3, .3, 2.2, -.16, .17, VD, 'd'); b.mat([0, 2.15, .32], [l, 2.15, .32], [l, 2.45, 0], [0, 2.45, 0], RE); b.mat([l, 2.15, -.32], [0, 2.15, -.32], [0, 2.45, 0], [l, 2.45, 0], RE); b.hop(0, l, 2.08, 2.16, -.3, .3, DD, 'tb');
      const c = l / 2 + .12, n = (a, e, z0, z1) => b.hop(a, e, z0, z1, .12, .17, DD, 'b'); for (const [e, k] of [[.5, 1], [l - .22, -1]]) for (const [z, q] of [[1.95, -1], [.5, 1]]) { n(Math.min(e, e + k * .75), Math.max(e, e + k * .75), z - .035, z + .035); n(e - .035, e + .035, Math.min(z, z + q * .42), Math.max(z, z + q * .42)); n(Math.min(e + k * .22, e + k * .5), Math.max(e + k * .22, e + k * .5), z + q * .17 - .03, z + q * .17 + .03); n(e + k * .2 - .03, e + k * .2 + .03, Math.min(z + q * .17, z + q * .3), Math.max(z + q * .17, z + q * .3)); }
      for (const [r, z] of [[.2, 1.78], [.34, 1.58], [.26, 1.4], [.4, 1.2], [.2, 1.02]]) n(c - r, c + r, z - .035, z + .035); n(c - .035, c + .035, 1, 1.9); for (const e of [-1, 1]) { n(c + e * .3 - .035, c + e * .3 + .035, .62, 1.2); n(c + e * .13 - .03, c + e * .13 + .03, .7, 1.02); } };
    rao(CAN.chua, 3.4, oT); rao(CAN.chua2, 3.1, oT); rao(CAN.ha, 3.6, oT);
    // cổng tam quan : hai trụ đá, mái ngói cong rêu, hai cánh gỗ, hai ô chữ thọ thủng
    { const l = khung([370.4, 10], [376.2, 10]), c = l / 2; for (const e of [-1, 1]) { const s = c + e * 1.5; b.hop(s - .42, s + .42, 0, .45, -.55, .55, CU, 'd'); b.hop(s - .3, s + .3, .45, 3.5, -.42, .42, CU, 'd'); b.hop(s - .38, s + .38, 3.3, 3.5, -.5, .5, CU, ''); const a = e < 0 ? 0 : c + 1.8, g = e < 0 ? c - 1.8 : l; b.hop(a, g, 0, 2.5, -.2, .2, VD, 'd'); b.hop(a - .1, g + .1, 2.5, 2.7, -.35, .35, CU, ''); D.tron((a + g) / 2, 1.35, .42, 8); b.tam((a + g) / 2 - .4, (a + g) / 2 + .4, .9, 1.8, .22, ['lam_hoa', '#7a6a54']); D.tien((a + g) / 2, 0, 2.7, [[.2, 0], [.25, .15], [.12, .35], [.18, .5], [0, .75]], CU, 6); }
      b.tuong(c - 1.2, c + 1.2, 0, 3.5, -.1, VD, [[c - .95, c + .95, .06, 2.5]], .2); b.tam(c - .95, c, .06, 2.5, -.28, GO); b.tam(c, c + .95, .06, 2.5, -.28, GO); bienHop(c - .95, c + .95, 2.7, 3.35, .06, 'CHÙA ĐÔNG THUẦN', '#a8201c', '#f0c848');
      // mái cong hai lớp ; góc vểnh
      const Z = 3.6, r = 2.35, q = 1.35, vong = t => .5 * Math.abs(t) ** 3; for (let i = 0; i < 8; i++) { const t0 = i / 4 - 1, t1 = (i + 1) / 4 - 1, P = (t, k) => [c + t * r * (1 - k * .2), Z + (1 - k) * vong(t) + k * 1.05, q * (1 - k)]; const [A, B, C, E2] = [P(t0, 0), P(t1, 0), P(t1, 1), P(t0, 1)], lat = p => [2 * c - p[0], p[1], -p[2]]; b.mat(A, B, C, E2, RE); b.mat(lat(A), lat(B), lat(C), lat(E2), RE); const h = p => [p[0], p[1] - .16, p[2]]; b.mat(h(A), h(B), B, A, CU); b.mat(h(lat(A)), h(lat(B)), lat(B), lat(A), CU); b.mat([A[0], A[1] - .16, 0], [B[0], B[1] - .16, 0], h(B), h(A), CU, null, .6); }
      for (const e of [-1, 1]) { const x = c + e * r, y = c + e * r * .8, A = [x, Z + .5, q], B = [x, Z + .5, -q], C = [y, Z + 1.05, 0]; e > 0 ? b.mat(A, B, C, C, RE) : b.mat(B, A, C, C, RE); b.hop(y - .12, y + .12, Z + 1, Z + 1.75, -.1, .1, CU, 'd'); D.tien(y, 0, Z + 1.7, [[.2, 0], [.06, .25], [0, .5]], CU, 6); } b.hop(c - r * .8, c + r * .8, Z + .98, Z + 1.28, -.12, .12, CU, ''); D.tien(c, 0, Z + 1.28, [[.12, 0], [.24, .18], [.12, .36], [0, .62]], CU, 8); }
    { const l = khung([382.4, 10], [386.6, 10]); for (const s of [.2, l - .2]) b.hop(s - .2, s + .2, 0, 3, -.2, .2, ['s_mua', '#e0b84c'], 'd'); bienHop(0, l, 3, 3.9, .1, 'TRƯỜNG HẠ CƠ SỞ I', '#e8bc3c', '#a8241c', { tren: 'PHẬT GIÁO TỈNH HẢI DƯƠNG' }); }
    // Trường Hạ : nhà vàng ba tầng, ban công lan can con tiện chạy vòng
    { const m = ['s_reu', '#dfa958'], v = son('#d89a4a'), [w, z] = nha([385.4, 16], [394.6, 16], 24, [3.9, 3.7, 3.6], [['hanh'], ['cua'], ['cua'], ['hanh']], { m, vien: v, nhip: 3.1, lc: 'l_tienvt', mLc: ['son', '#c89a60'], khungC: '#5a3a28' }); maiBon(w, 24, z, 2, NG(), 1); } }
  dong('hcm_tay_6');

  // ================ sân lát, cây cổ thụ
  mo(); b.datKhung([W(260, 0)[0], HE, -W(260, 0)[1]], [1, 0, 0], [0, 0, 1], M);
  for (const [p, m] of SAN) { const Q = p.map(q => { const [x, y] = W(...q); return [(x - b.goc[0]) / M, .006, -(y + b.goc[2]) / M]; }), t = (Q[1][0] - Q[0][0]) * (Q[2][2] - Q[0][2]) - (Q[1][2] - Q[0][2]) * (Q[2][0] - Q[0][0]); b.mat(...(t < 0 ? Q : [...Q].reverse()), m); }
  dong('hcm_tay_san'); dungCayGia(V, CAY_GIA(), { vl, them, maxAniso });
  return chu;
}
