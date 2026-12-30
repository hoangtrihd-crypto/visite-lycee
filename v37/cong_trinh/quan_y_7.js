// Bệnh viện Quân y 7, phố Tuệ Tĩnh : chín khối nhà, cổng, tường rào, sân, bãi xe.
// Mặt bằng đo trên ảnh vệ tinh 2026 (đã trừ độ nghiêng của mái), mặt tiền theo ảnh người xem chụp 2017 → 2022 : cổng cũ có băng đỏ và bốt gác tròn (nay đã thay bằng cổng có mái ngói). Đoán : số tầng khu nhà phía sau, mặt sau, mặt hông.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { boDo } from './toa_lon.js';
const M = 39.37, PI = Math.PI, G = [-44714, 3045];   // gốc : chân góc tây nam tòa chính ; s sang đông dọc phố, n vào trong (bắc)
const W = (s, n) => [G[0] + (.9708 * s - .24 * n) * M, G[1] + (.24 * s + .9708 * n) * M];
const o4 = (a, e, p, q) => [W(a, p), W(e, p), W(e, q), W(a, q)];
const BO = ['TU_ZBVE', 'TU_ZBAE', 'TU_ZD2E', 'TU_ZD3E'];
export const boNha = DO => { DO.da = DO.da.filter(e => !BO.includes(e.ma)); };
export const boThua = J => boKhoiTho(J, [o4(-26, 172, -31, 64)]);
const TOA = [[0, 66, 0, 16, 20], [-23.6, 21.9, 44, 58.6, 25], [45.2, 92.2, 44.6, 62.4, 19], [106.4, 140.4, 47.6, 61, 8], [130, 142, -3.7, 20.5, 8.5], [142, 170, -4.8, 15, 8.5], [126.5, 154.8, -25.6, -12.3, 11], [155.6, 165.8, -25.6, -8, 8]];
const RAO = [[14, -29.4], [89.7, -30], [99.5, -27.8], [103.4, -28.2]], RAO2 = [[125.2, -28.6], [126.5, -30.2], [166, -30.4]];
const c = (s, n, l, h, t) => [...W(s, n).map(Math.round), l, h, t, 2];
export const CAY = [
  c(93.4, 27, 'xoai', 8, 7.5), c(94, 19.5, 'sau', 8.5, 8), c(94.6, 11.5, 'xoai', 8, 7.5), c(95.6, 3, 'sau', 8, 7.5), c(96.6, -5, 'xoai', 7.5, 7), c(97.4, -12, 'nhan', 6, 5.5), c(97, -20, 'sau', 9, 8), c(101, -23, 'xoai', 7, 6.5),
  ...[-2, 3, 8, 14, 19, 24].map((n, i) => c(125.2 + (i % 2) * .8, n, 'cau_vua', 9 + i * 7 % 4 * .6, 5)), ...[132, 137, 142, 147, 152, 157].map((s, i) => c(s, 31 + (i % 2) * 1.5, 'cau_vua', 9.5 + i * 5 % 3 * .7, 5)),
  c(28, -14, 'cau_vua', 6.5, 4.2), c(34, -15.5, 'cau_vua', 5.6, 4), c(31, -12.6, 'cay_non', 2.6, 2), c(37, -14, 'cay_bui', 1.6, 1.6), c(26, -15, 'cay_bui', 1.5, 1.6),
  c(-7, 8, 'sau', 10, 8), c(-9, 20, 'xa_cu', 12, 10), c(-14, -6, 'nhan', 6, 6), c(68, -24, 'bang', 8, 8), c(50, -26, 'sau', 8, 7), c(80, -26, 'phuong', 8, 8), c(145, -9, 'long_nao', 9, 7), c(97, 38, 'phuong', 8, 8)];
const dau = (k, s, n, ds, dn, r) => { const [x, y] = W(s, n), [u, v] = W(s + ds, n + dn), z = HE + 1.6; return { k, p: [x, z, -y], q: [u, z, -v], r }; }, OTO = ['i10', 'altis', 'innova', 'mazda3', 'rio', 'santafe', 'cross', 'vf5', 'fadil', 'ranger'];
export const XE = [   // ô tô hai bên dải cây, xe máy trong nhà xe
  ...Array.from({ length: 14 }, (_, i) => i).filter(i => ![3, 9].includes(i)).map((i, j) => dau(OTO[j * 3 % 10], 87.7, -10.7 + i * 2.6, j % 3 ? 1 : -1, 0, (j * .37 + .11) % 1)),
  ...[0, 1, 3, 4, 6, 7, 9].map((i, j) => dau(OTO[(j * 7 + 2) % 10], 101.6, 26 - i * 3.4, j % 2 ? -1 : 1, 0, (j * .53 + .2) % 1)), ...[2, 3, 6, 10, 11].map((i, j) => dau(OTO[(j * 3 + 5) % 10], 45.3 + i * 2.6, -10.6, 0, j % 2 ? 1 : -1, (j * .29 + .4) % 1)),
  ...Array.from({ length: 44 }, (_, i) => dau('xe_may', 16 + (i % 22) * 1.02, i < 22 ? -25.6 : -21, 0, i < 22 ? 1 : -1, (i * .618 + .07) % 1)).filter((_, i) => i % 9 !== 4)];
export function khoi() {
  const K = TOA.map(([a, e, p, q, h]) => langTru({ p: o4(a, e, p, q), z: [HE - M, HE + h * M] })), day = (V, h, r = .2) => { for (let i = 0; i + 1 < V.length; i++) { const [[a, p], [e, q]] = [V[i], V[i + 1]], l = Math.hypot(e - a, q - p), x = -(q - p) / l * r, y = (e - a) / l * r; K.push(langTru({ p: [W(a - x, p - y), W(e - x, q - y), W(e + x, q + y), W(a + x, p + y)], z: [HE - M, HE + h * M] })); } };
  day(RAO, 2); day(RAO2, 2); for (const s of [104.4, 124.3]) K.push(langTru({ p: o4(s - .8, s + .8, -29.1, -27.5), z: [HE - M, HE + 7 * M] })); K.push(langTru({ p: o4(114.6, 117.2, -29.6, -27), z: [HE - M, HE + 3.4 * M] }));
  return K;
}
export function dung({ sang, vN, them }) {
  const C = congCu({ W, sang, vN, them }), { son, chuV, khung, luu, tra, bong, tru, bui } = C; let [b, D] = C.mo(); const H = boDo(C);
  const VG = ['s_nhe', '#ecd6a6'], VT = son('#f3e6c6'), NAU = ['s_nhe', '#7e2d20'], NAU2 = son('#6d261b'), NGOI = ['n_do', '#8e4a3c'], DO = ['n_do', '#b8503a'], KX = ['kinh_o', '#e2e6da', '#86b0a4'], XAM = son('#55595e'), TR = son('#e9e6dc'), BT = ['s_nhe', '#b9b3a4'], q0 = { m: VG, vien: VT, cot: VT };
  const san = (a, e, p, q, m, z = .03) => { khung([0, 0], [1, 0]); b.mat([a, z, -p], [e, z, -p], [e, z, -q], [a, z, -q], m); };
  // ---- sân
  san(-24, 99, -29, 44, BT, .02); san(-24, 99, 44, 63, BT, .02); san(99, 129, -28, 47, ['s_nhe', '#86857f'], .02); san(129, 171, 15, 47, BT, .02); san(90.5, 98.5, -14, 30, ['gach_men', '#a8604c'], .1);
  khung([90.5, -14], [98.5, -14]); b.hop(0, 8, 0, .12, 0, .15, TR, 'b'); khung([98.5, -14], [98.5, 30]); b.hop(0, 44, 0, .12, 0, .15, TR, 'b'); khung([90.5, 30], [90.5, -14]); b.hop(0, 44, 0, .12, 0, .15, TR, 'b');
  for (let n = -12; n < 30; n += 2.6) san(85.4, 90.2, n, n + .1, son('#dcdcd6'), .05); for (let s = 44; s < 86; s += 2.6) san(s, s + .1, -13, -8.2, son('#dcdcd6'), .05);
  san(110.6, 110.75, -24, 42, son('#e4e4de'), .05); san(117, 117.15, -24, 42, son('#e4e4de'), .05);
  // ô tường lõm giữa các trụ (ảnh 7/2021) : không có ban công, mỗi ô hai cửa sổ kính xanh nhạt, ba tầng trên có thanh sắt ngang che cục nóng, tầng dưới để trống
  const LOM = .85, TX = ['s_nhe', '#cbbda6'], KN = { khung: '#f2f2ee', kinh: '#8fb5a5', hat: 7, bo: 'thoang' }, ONG = son('#ecebe4'), cucNong = (x, z, o) => { b.hop(x - .42, x + .42, z + .06, z + .66, o, o + .32, TR, 'b'); b.tam(x - .32, x + .16, z + .12, z + .6, o + .33, son('#8f9492')); };
  const oLom = (w, n, T) => { const K = luu(), g = w / n; let z = T[0]; for (let j = 1; j < T.length; j++) { const h = T[j], lo = []; for (let i = 0; i < n; i++) lo.push([g * i + .75, g * i + 2.15, z + 1, z + h - .5], [g * (i + 1) - 2.15, g * (i + 1) - .75, z + 1, z + h - .5]);
      b.tangZ = [z, z + h]; b.tuong(0, w, z, z + h, -LOM, TX, lo, .12); for (const v of lo) C.cuaSo(...v, -LOM - .1, KN); b.hop(0, w, z + h - .28, z + h, -LOM, .05, VT, 'b');
      for (let i = 0; i < n; i++) { const p = g * i + .4, q = g * (i + 1) - .4; b.hop(p + 2.05, p + 2.13, z, z + h - .3, -LOM, -LOM + .08, ONG, 'btd'); cucNong(p + 2.7, z, -LOM + .12); cucNong(q - 1.1, z, -LOM + .12);
        if (j > 1) { for (let k = 0; k < 7; k++) b.hop(p, q, z + .08 + k * .15, z + .115 + k * .15, -.06, -.02, XAM, 'blr'); for (let k = 1; k < 4; k++) { const x = p + (q - p) * k / 4; b.hop(x - .025, x + .025, z, z + 1.05, -.1, -.06, XAM, 'btd'); } } } z += h; } tra(K); };
  // ---- tòa chính năm tầng, khối giữa ốp kính có chữ thập đỏ
  { const T = [4.2, 3.75, 3.75, 3.7, 3.7], Z = 19.1;
    for (const [a, e, n] of [[0, 23.6, 4], [40.4, 66, 4]]) { const w = khung([a, 0], [e, 0]); oLom(w, n, T); for (let i = 0; i <= n; i++) { const x = Math.min(w - .3, Math.max(.3, w * i / n)); b.hop(x - .4, x + .4, 4.2, Z + .1, -LOM, .35, VT, ''); } b.hop(0, w, Z, Z + 1, -.3, .4, VT, ''); b.hop(-.1, w + .1, Z + 1, Z + 1.15, -.4, .55, VT, ''); }
    let w = khung([66, 0], [66, 16]); C.mat(w, T.map(h => [h, 'cua']), { ...q0, nhip: 3.9 }); b.hop(0, w, Z, Z + 1, -.3, .1, VT, ''); w = khung([66, 16], [0, 16]); C.mat(w, T.map(h => [h, 'cua']), { ...q0, nhip: 4.1 }); b.hop(0, w, Z, Z + 1, -.3, .1, VT, ''); w = khung([0, 16], [0, 0]); C.mat(w, T.map(h => [h, 'cua']), { ...q0, nhip: 3.9 }); b.hop(0, w, Z, Z + 1, -.3, .1, VT, '');
    san(0, 66, 0, 16, ['bt_loang', '#a86a58'], Z + .1);
    // khối giữa
    w = khung([23.6, 1.2], [40.4, 1.2]); b.hop(0, w, 0, 21.6, -10, 1.2, VG, 'bd'); b.hop(-.15, w + .15, 21.6, 22, -10, 1.45, VT, ''); b.hop(0, w, 20.9, 21.05, 1.2, 1.4, VT, 'b');
    for (const [a, e] of [[2.6, 4.6], [6.2, 10.6], [12.2, 14.2]]) { b.tam(a, e, 4.6, 19.6, 1.23, KX); for (const z of [8, 11.8, 15.5]) b.hop(a, e, z - .15, z + .15, 1.2, 1.32, VT, 'b'); } for (const x of [.3, 2.2, 5.4, 11.4, 14.6, 16.5]) b.hop(x - .22, x + .22, 4.2, 20.6, 1.2, 1.6, VT, 'b');
    b.hop(7.7, 9.1, 17.2, 17.65, 1.3, 1.42, son('#d0241c'), 'b'); b.hop(8.18, 8.62, 16.7, 18.15, 1.3, 1.42, son('#d0241c'), 'b');
    khung([23.6, 0], [40.4, 0]); b.hop(1.2, 15.6, 22, 22.2, -.4, .1, XAM, ''); chuV(1.2, 15.6, 22.15, 23.7, 0, 'BỆNH VIỆN QUÂN Y 7', '#d3202a', { nen: '#f0dcb4' }); b.mat([15.6, 22.15, -.05], [1.2, 22.15, -.05], [1.2, 23.7, -.05], [15.6, 23.7, -.05], son('#f0dcb4'));
    // tầng trệt ốp đỏ nâu nhô ra ba mét, sân thượng nhỏ phía trên
    for (const [a, e, n] of [[0, 22, 4], [42, 66, 4]]) { w = khung([a, -3], [e, -3]); const K = luu(), g = w / n, lo = Array.from({ length: n * 2 }, (_, i) => { const x = g * (i >> 1) + (i & 1 ? g - 2.6 : .8); return [x, x + 1.8, 1.15, 3.1]; }); b.tangZ = [0, 4.2]; b.tuong(0, w, 0, 4.2, 0, TX, lo, .16); for (const v of lo) C.cuaSo(...v, -.15, KN); for (let i = 0; i < n; i++) { cucNong(g * (i + .5) - .75, .75, .1); cucNong(g * (i + .5) + .75, .75, .1); for (const [k, r] of [[.17, .3], [.25, .24], [.36, .27], [.64, .3], [.75, .25], [.84, .29]]) for (const t of [-.5, .15, .8]) { const c = Math.cos(t) * r * 1.5, q = Math.sin(t) * r * 1.5, x = g * (i + k); b.mat([x - c, .62, .42 - q], [x + c, .62, .42 + q], [x + c, .8 + r * 1.35, .42 + q], [x - c, .8 + r * 1.35, .42 - q], ['la', ['#4f7a3a', '#5d8a44', '#456c34'][(i + r * 100 | 0) % 3]]); } } b.hop(0, w, 3.35, 4.45, 0, .18, NAU, ''); b.hop(0, w, 0, .75, 0, .1, NAU, ''); for (let i = 0; i <= n; i++) b.hop(Math.max(0, g * i - .45), Math.min(w, g * i + .45), 0, 3.4, 0, .16, NAU, 'b'); b.mat([0, 4.2, 0], [w, 4.2, 0], [w, 4.2, -3], [0, 4.2, -3], BT); b.mat([0, 0, -3], [0, 0, 0], [0, 4.4, 0], [0, 4.4, -3], NAU); b.mat([w, 0, 0], [w, 0, -3], [w, 4.4, -3], [w, 4.4, 0], NAU); tra(K); }
    // sảnh đón
    w = khung([22, -8.5], [42, -8.5]); b.hop(0, w, 4, 5, -8.5, 0, NAU, ''); b.hop(-.1, w + .1, 5, 5.12, -8.5, .1, NAU2, ''); for (const x of [.6, 6.6, 13.4, 19.4]) b.hop(x - .5, x + .5, 0, 4, -1, 0, NAU, 'd'); chuV(4, 16, 4.15, 4.85, .03, 'KHOA KHÁM BỆNH', '#f3d9a0', { nen: '#7e2d20' });
    khung([22, 0], [42, 0]); b.tangZ = [0, 4]; b.tuong(0, w, 0, 4, .02, VG, [[4, 16, .1, 3.2]], .2); b.tam(4, 16, .16, 3.2, .06, ['cua_kinh', '#e6e8e6', '#5f7c7a']); b.hop(0, w, 0, .16, 0, 8.4, ['gach_men', '#b9a696'], '');
    // bồn cây trước sảnh
    khung([24, -17], [39, -17]); b.hop(0, 15, 0, .45, -5, 0, NAU, 'd'); b.mat([.2, .46, -.2], [14.8, .46, -.2], [14.8, .46, -4.8], [.2, .46, -4.8], son('#4f7a38')); for (const x of [2, 5, 10.5, 13]) bui(x, -1.2, .4, .45); }
  C.dong('quan_y_7_chinh'); [b, D] = C.mo();
  // ---- nhà bảy tầng và nhà năm tầng phía sau
  { let [w] = C.nha([-23.6, 44], [21.9, 44], 14.6, [3.9, 3.5, 3.5, 3.5, 3.5, 3.5, 3.4], [['cua', 'cua'], ['cua'], ['cua', 'hanh'], ['cua']], { ...q0, nhip: 3.8 }); khung([-23.6, 44], [21.9, 44]); C.maiBang(w, 14.6, 24.8, VG, .9, .3); b.hop(8, 14, 24.8, 28, -10, -4, VG, 'd'); C.maiBon(6, 6, 28, 1.6, NGOI, .5); }
  { let [w] = C.nha([45.2, 44.6], [92.2, 44.6], 17.8, [4, 3.6, 3.6, 3.6, 3.6], [['cua', 'hanh'], ['cua'], ['cua', 'cua'], ['cua']], { ...q0, nhip: 3.9, lc: 'song', mLc: XAM, sauH: 1.6 }); khung([45.2, 44.6], [92.2, 44.6]); C.maiBang(w, 17.8, 18.4, VG, .9, .3); b.hop(18, 29, 0, .16, 0, 5, ['gach_men', '#b9a696'], ''); b.hop(18, 29, 3.7, 4, 0, 5, VT, ''); for (const x of [18.5, 28.5]) tru(x, .25, 3.7, VT); }
  C.dong('quan_y_7_sau'); [b, D] = C.mo();
  // ---- nhà hai tầng cuối sân, giữa có ô kính xanh, mái ngói đỏ
  { const [w] = C.nha([106.4, 47.6], [140.4, 47.6], 13.4, [4, 3.7], [['hanh', 'hanh'], ['cua'], ['cua'], ['cua']], { ...q0, nhip: 3.8, sauH: 1.8 }), K = khung([106.4, 47.6], [140.4, 47.6]); C.maiBon(w, 13.4, 7.8, 3, DO, .7); b.hop(13, 21, 0, 9.6, -6, .5, VG, 'd'); b.hop(12.8, 21.2, 9.6, 9.95, -6.2, .7, VT, ''); b.tam(14, 20, 3.9, 9.2, .53, ['kinh_o', '#e4e4d4', '#2f8a72']); C.maiBon(8, 6.5, 9.95, 1.5, DO, .3);
    b.hop(12.4, 21.6, 0, .32, .5, 5, ['gach_men', '#b9a696'], ''); b.hop(11.9, 22.1, 0, .16, .5, 5.3, ['gach_men', '#b9a696'], ''); b.hop(12.4, 21.6, 3.3, 3.75, .5, 5, VT, ''); for (const x of [12.8, 21.2]) tru(x, .24, 3.3, VT); b.tam(14.2, 19.8, .35, 2.9, .55, ['cua_go_kinh', '#6a4a34', '#3c4a4c']); }
  // ---- hội trường mái nâu, sảnh nhìn ra sân phía tây
  { const m = ['s_nhe', '#ecc877'], q = { ...q0, m, nhip: 4 }, [w] = C.nha([130, 20.5], [130, -3.7], 12, [4.2, 3.9], [['cua'], ['cua'], ['trong'], ['cua']], q); khung([130, 20.5], [130, -3.7]); C.maiBon(w, 14, 8.2, 3.6, NGOI, .8);
    C.nha([142, -4.8], [170, -4.8], 19.8, [4.2, 3.9], [['cua'], ['cua'], ['cua'], ['trong']], q); khung([140, -4.8], [170, -4.8]); C.maiBon(30, 19.8, 8.2, 4, NGOI, .8);
    khung([130, 20.5], [130, -3.7]); const a = 6.6, e = 17.6; b.hop(a, e, 0, .32, 0, 4.6, ['gach_men', '#b9a696'], ''); b.hop(a - .4, e + .4, 0, .16, 0, 4.9, ['gach_men', '#b9a696'], ''); b.hop(a, e, 7.2, 8.3, 0, 4.4, VT, ''); for (const x of [a + .4, a + 3.8, e - 3.8, e - .4]) b.hop(x - .25, x + .25, .32, 7.2, 3.8, 4.3, VT, 'd'); b.tam(a + 2.4, e - 2.4, .34, 3.1, .03, ['cua_go_kinh', '#6a4a34', '#3c4a4c']); b.hop(a + .3, e - .3, 7.35, 8.1, 4.4, 4.45, son('#e9d9a4'), 'b'); chuV(a + .6, e - .6, 7.45, 8, 4.47, 'HỘI TRƯỜNG', '#8a2a1c', { nen: '#e9d9a4' });
    { const T = 8.3, y = 10.6, x = (a + e) / 2; b.mat([a - .5, T, 5], [e + .5, T, 5], [x, y, 0], [x, y, 0], NGOI); b.mat([e + .5, T, 5], [e + .5, T, -3], [x, y, -3], [x, y, 0], NGOI); b.mat([a - .5, T, -3], [a - .5, T, 5], [x, y, 0], [x, y, -3], NGOI); } }
  // ---- nhà ba tầng cạnh cổng, ban công tay vịn trắng, góc nhà nhô sáu cạnh
  { const m = ['s_nhe', '#e8c878'], [w] = C.nha([126.5, -25.6], [154.8, -25.6], 13.3, [3.7, 3.5, 3.5], [['cua', 'hanh', 'hanh'], ['cua'], ['cua'], ['cua', 'cua']], { ...q0, m, nhip: 3.6, lc: 'song', mLc: TR, sauH: 1.7 }); khung([126.5, -25.6], [154.8, -25.6]); C.maiBon(w, 13.3, 10.8, 3.2, NGOI, .8);
    const V = [[-1.6, -4.4], [-1.6, -.6], [-.2, 1.7], [3.8, 1.7], [4.8, 0]]; for (const z of [3.5, 7, 10.5]) for (let i = 0; i + 1 < V.length; i++) { const [p, q] = [V[i], V[i + 1]]; khung([126.5 + p[0], -25.6 - p[1]], [126.5 + q[0], -25.6 - q[1]]); const l = Math.hypot(q[0] - p[0], q[1] - p[1]); b.hop(0, l, z, z + .3, -.25, 0, VT, ''); if (z < 10) { b.hop(0, l, z + 1.1, z + 1.2, -.14, -.02, TR, ''); const k = Math.round(l / .2); for (let j = 0; j < k; j++) b.hop(l * (j + .5) / k - .04, l * (j + .5) / k + .04, z + .3, z + 1.1, -.12, -.04, TR, 'td'); } b.hop(0, .28, 0, 10.5, -.28, 0, VT, 'd'); }
    khung([126.5, -25.6], [154.8, -25.6]); for (const z of [3.5, 7, 10.5]) for (const y of [z, z + .3]) { b.mat([-1.6, y, .6 - 1.2], [-.2, y, 1.7], [3.8, y, 1.7], [4.8, y, 0], VT); b.mat([4.8, y - .001, 0], [3.8, y - .001, 1.7], [-.2, y - .001, 1.7], [-1.6, y - .001, -.6], VT); b.mat([-1.6, y, -4.4], [-1.6, y, -.6], [0, y, 0], [0, y, -4.4], VT); b.mat([0, y - .001, -4.4], [0, y - .001, 0], [-1.6, y - .001, -.6], [-1.6, y - .001, -4.4], VT); }
    for (const [p, q] of [[V[0], V[1]], [V[1], V[2]], [V[2], V[3]], [V[3], V[4]]]) b.mat([p[0], 10.8, p[1]], [q[0], 10.8, q[1]], [1.6, 13, -2], [1.6, 13, -2], NGOI);
    const [u] = C.nha([155.6, -25.6], [165.8, -25.6], 17.6, [4, 3.6], [['cua', 'hanh'], ['cua'], ['cua'], ['cua']], { ...q0, m }); khung([155.6, -25.6], [165.8, -25.6]); C.maiBon(u, 17.6, 7.7, 2.4, NGOI, .6); }
  // ---- nhà xe máy mái tôn
  khung([15, -28.4], [39, -28.4]); for (let i = 0; i <= 6; i++) for (const o of [-1, -9.6]) b.hop(i * 4 - .06, i * 4 + .06, 0, 2.6, o - .06, o + .06, XAM, 'td'); b.mat([-.4, 2.5, 0], [24.4, 2.5, 0], [24.4, 3.3, -10.4], [-.4, 3.3, -10.4], ['s_ton', '#9aa0a2']); b.mat([24.4, 2.48, 0], [-.4, 2.48, 0], [-.4, 3.28, -10.4], [24.4, 3.28, -10.4], ['s_ton', '#7d8284']);
  C.dong('quan_y_7_nha'); [b, D] = C.mo();
  // ---- tường rào song sắt
  for (const V of [RAO, RAO2]) C.rao(V, 4, l => { b.hop(0, l, 0, .75, -.12, .12, VG, 'd'); b.hop(0, l, .75, .85, -.16, .16, VT, ''); b.hop(0, l, 1.75, 1.8, -.025, .025, XAM, ''); const n = Math.round(l / .16); for (let i = 1; i < n; i++) b.hop(l * i / n - .012, l * i / n + .012, .85, 2, -.012, .012, XAM, 'td'); b.hop(-.24, .24, 0, 2.25, -.24, .24, VG, 'd'); b.hop(-.32, .32, 2.25, 2.4, -.32, .32, VT, ''); });
  // ---- cổng cũ : hai trụ ốp đá nâu, băng đỏ cong, huy hiệu, bốt gác tròn, thanh chắn
  khung([104.4, -28.3], [124.3, -28.3]); const L = 19.9, DA = ['s_nhe', '#8a5436'], BANG = son('#c8333c'), y = x => 5.15 + .75 * Math.sin(PI * x / L); for (const x of [0, L]) { b.hop(x - .75, x + .75, 0, 7.3, -.75, .75, DA, ''); b.hop(x - .8, x + .8, 0, .5, -.8, .8, son('#5c3520'), ''); }
  for (let i = 0; i < 16; i++) { const p = .7 + (L - 1.4) * i / 16, q = .7 + (L - 1.4) * (i + 1) / 16; for (const [o, k] of [[.16, 0], [-.16, 1]]) { const v = [[p, y(p), o], [q, y(q), o], [q, y(q) + 1.75, o], [p, y(p) + 1.75, o]]; b.mat(...(k ? [v[1], v[0], v[3], v[2]] : v), BANG); } b.mat([p, y(p) + 1.75, .16], [q, y(q) + 1.75, .16], [q, y(q) + 1.75, -.16], [p, y(p) + 1.75, -.16], BANG); b.mat([p, y(p), -.16], [q, y(q), -.16], [q, y(q), .16], [p, y(p), .16], BANG); }
  chuV(3, L - 3, 6, 6.95, .2, 'BỆNH VIỆN QUÂN Y 7', '#f2d27a', { nen: '#c8333c' }); chuV(5.6, L - 5.6, 7.05, 7.4, .2, 'CỤC HẬU CẦN QUÂN KHU 3', '#f2d27a', { nen: '#c8333c' });
  { const v = (R, n, k = 1) => Array.from({ length: n }, (_, i) => { const r = i % 2 && k < 1 ? R * k : R, t = PI / 2 + i * 2 * PI / n; return [L / 2 + r * Math.cos(t), 8.35 + r * Math.sin(t)]; }); D.tuong(v(.75, 24), [], .1, son('#d8b24a'), .2); D.tuong(v(.64, 24), [], .13, son('#c8202a'), .03); D.tuong(v(.45, 10, .4), [], .16, son('#f4cf4a'), .03); }
  { const s = 11.5; b.hop(s - 1.7, s + 1.7, 0, .15, -1.7, 1.7, TR, ''); D.tien(s, 0, .15, [[1.2, 0], [1.2, .85], [1.28, .85], [1.28, .95], [1.15, .95]], VT, 16); D.tien(s, 0, 1.1, [[1.12, 0], [1.12, 2.1]], ['kinh_o', '#8a7040', '#5a5848'], 12); for (let i = 0; i < 8; i++) { const t = i * PI / 4; b.hop(s + 1.15 * Math.cos(t) - .05, s + 1.15 * Math.cos(t) + .05, 1.1, 3.2, 1.15 * Math.sin(t) - .05, 1.15 * Math.sin(t) + .05, son('#8a7040'), 'td'); } D.tien(s, 0, 3.2, [[1.2, 0], [2.1, .05], [2.1, .45], [2, .5], [1.3, .55], [1.3, .85], [0, 1]], VT, 20); for (const t of [.8, 2.4, 3.9, 5.5]) b.hop(s + 1.75 * Math.cos(t) - .1, s + 1.75 * Math.cos(t) + .1, .15, 3.25, 1.75 * Math.sin(t) - .1, 1.75 * Math.sin(t) + .1, VT, 'td'); }
  for (const [a, e] of [[1.2, 9.4], [13.6, 19]]) { const n = Math.round((e - a) / .6); for (let i = 0; i < n; i++) b.hop(a + (e - a) * i / n, a + (e - a) * (i + 1) / n, .95, 1.07, -.06, .06, son(i % 2 ? '#d6d6d2' : '#c0302a'), 'td'); const x = a < 5 ? a : e; b.hop(x - .15, x + .15, 0, 1.15, -.15, .15, son('#d8a020'), 'd'); }
  khung([99.4, -28.7], [103.3, -29.1]); b.hop(0, 3.8, 0, 2.3, -.4, 0, DA, 'd'); chuV(.3, 3.5, 1.35, 1.95, .02, 'BỆNH VIỆN QUÂN Y 7', '#e8c87a', { nen: '#8a5436' }); chuV(.6, 3.2, .8, 1.15, .02, 'TUỆ TĨNH, HẢI DƯƠNG', '#e8c87a', { nen: '#8a5436' });
  C.dong('quan_y_7_cong'); return C.chu;
}
