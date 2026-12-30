// Nhà thờ Hải Dương (Trần Hưng Đạo × Nhà Thờ) : dựng khối thật theo ảnh mặt tiền, ảnh hai sườn và ảnh vệ tinh (26/12/2026). Số đo và chỗ ước lượng : outils/thanh_pho/DOC.md.
// Mọi thứ tính bằng mét trong hệ của nhà thờ : A chạy từ mặt tiền (tây) về cung thánh (đông), N sang bắc (phía Trần Hưng Đạo). Vật liệu lấy chung tập hình của nhà phố nên cả khu chỉ thêm 3 lượt vẽ.
import * as THREE from 'three';
import { moKhoi, luoiNha } from '../nha/nha.js';
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { chieuAnh, cotRieng } from './chieu_anh.js';
import { moLoiXe, cungGo, dungCayGia } from './via_rieng.js';
const M = 39.37, GOC = [-9465, -13031], GOC_A = -5.03 * Math.PI / 180, A = [Math.cos(GOC_A), Math.sin(GOC_A)], N = [-A[1], A[0]];
const map = (a, n) => [GOC[0] + (A[0] * a + N[0] * n) * M, GOC[1] + (A[1] * a + N[1] * n) * M], ve = ([x, y]) => { const u = (x - GOC[0]) / M, v = (y - GOC[1]) / M; return [u * A[0] + v * A[1], u * N[0] + v * N[1]]; };
// ---- số đo
const DAI = 34.4, RONG = 8.15, GIUA = 5, B1 = 4.6, BUOC = 4.08, KHOANG = [0, ...Array.from({ length: 8 }, (_, i) => B1 + i * BUOC)];   // mép các gian, đo bóng trụ trên mái sườn nam
const DG = 3.3, DN = 5.45, CT = 5.75, MG = 7.95, NOC = 10.4;   // chân mái đầu hồi nhỏ, đỉnh đầu hồi, lan can mái thấp, mái giữa, nóc
const PHO_A = [-10318, -11865], pho = x => PHO_A[1] - .41364 * (x - PHO_A[0]);   // mép trong vỉa hè nam Trần Hưng Đạo
const HANG = { t: [-9612, 0], d: [-8080, 0] };   // hàng rào : đầu tây (cổng) và đầu đông
// ---- màu
const VUA = ['s_den', '#ccc8bc'], VUA2 = ['s_mua', '#d0ccc1'], VUA_XAM = ['s_den', '#b5b2a9'], TRU = ['s_den', '#c2bba9'], PHAO = ['v_mocden', '#958e80'], MOC = ['bt_loang', '#57534d'], DAU = ['bt_loang', '#878172'], CHAN = ['d_rua', '#a19d94'],
  NGOI = ['n_tay', '#75594a'], NGOI2 = ['n_vay', '#7d5b49'], TON = ['t_do', '#80564c'], GO = ['cua_go', '#4c2a1c'], CHOP = ['cua_chop', '#87543f'], CHOP2 = ['cua_chop', '#74432f'], KINH = ['cua_go_kinh', '#a5502f', '#2a3238'], TOI = ['son', '#23211f'], TRANG = ['son', '#e6e3da'], DO = ['son', '#e5484c'],
  SAT = ['son', '#1c221f'], SATX = ['son', '#1f5a45'], XAM = ['son', '#8b9196'], XAM2 = ['son', '#a6abae'], DA = ['da', '#6f7d72'];

// ---- dụng cụ dựng hình trên moKhoi (s sang phải, z lên, o ra ngoài)
export function dungCu(b) {
  const PI = Math.PI, uvT = q => [q[0] / 5, q[1] / 3], sm0 = .8;
  const D = {
    b, tang: (z0, z1) => { b.tangZ = [z0, z1]; },
    hop: (...q) => b.hop(...q),
    tamGiac(P, m, uv, sm) { for (let i = 1; i + 1 < P.length; i += 2) { const E = P[i + 2] || P[i + 1]; b.mat(P[0], P[i], P[i + 1], E, m, uv && [uv[0], uv[i], uv[i + 1], uv[i + 2] || uv[i + 1]], sm); } },   // đa giác lồi
    // cung tròn từ phải qua đỉnh sang trái
    cung: (sc, zc, r, n, a0 = 0, a1 = PI) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [sc + Math.cos(a) * r, zc + Math.sin(a) * r]; }),
    vom: (sc, z0, zs, r, n = 10) => [[sc - r, z0], [sc + r, z0], ...D.cung(sc, zs, r, n)],
    tron: (sc, zc, r, n = 16) => D.cung(sc, zc, r, n, 0, 2 * PI).slice(0, n),
    // mảng tường bất kì có lỗ, kèm má trong của lỗ
    tuong(V, lo, o, m, day = .18, mMa = m) {
      const T = THREE.ShapeUtils.triangulateShape(V.map(q => new THREE.Vector2(...q)), lo.map(l => [...l].reverse().map(q => new THREE.Vector2(...q)))), H = [...V, ...lo.flatMap(l => [...l].reverse())];
      for (const t of T) { let [p, q, r] = t.map(i => H[i]); if ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0) [q, r] = [r, q]; b.mat([...p, o], [...q, o], [...r, o], [...r, o], m, [p, q, r, r].map(uvT)); }
      for (const l of lo) l.forEach((p, i) => { const q = l[(i + 1) % l.length]; b.mat([...q, o], [...p, o], [...p, o - day], [...q, o - day], mMa, [q, p, p, q].map(uvT), sm0); });
    },
    phang(V, o, m, uv, sm) { D.tuong2(V, o, m, uv, sm); },
    tuong2(V, o, m, uv, sm = 1) { for (let i = 1; i + 1 < V.length; i++) b.mat([...V[0], o], [...V[i], o], [...V[i + 1], o], [...V[i + 1], o], m, uv ? [0, i, i + 1, i + 1].map(j => uv(V[j])) : [0, i, i + 1, i + 1].map(j => uvT(V[j])), sm); },
    // vành cong nổi : mặt trước, lưng, bụng
    vanh(sc, zc, r0, r1, o0, o1, m, n = 12, a0 = 0, a1 = PI) { r0 = Math.max(r0, .008); const p = D.cung(sc, zc, r0, n, a0, a1), q = D.cung(sc, zc, r1, n, a0, a1); for (let i = 0; i < n; i++) { b.mat([...p[i], o1], [...q[i], o1], [...q[i + 1], o1], [...p[i + 1], o1], m); b.mat([...q[i], o1], [...q[i], o0], [...q[i + 1], o0], [...q[i + 1], o1], m); if (r0 > .01) b.mat([...p[i], o0], [...p[i], o1], [...p[i + 1], o1], [...p[i + 1], o0], m, null, .75); } },
    // thanh chéo trong mặt phẳng tường, rộng w nằm phía trái hướng đi
    thanh(p, q, w, o0, o1, m) { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), n = [-dz / l * w, dx / l * w], P = [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; b.mat(...P.map(v => [...v, o1]), m); P.forEach((v, i) => { const u = P[(i + 1) % 4]; b.mat([...v, o0], [...u, o0], [...u, o1], [...v, o1], m); }); },
    // phào ba cấp, mặt trên mốc đen ; ra = độ đua
    phao(s0, s1, z, o, h = .34, ra = .3, m = PHAO, tuong = .05) { const k = [[0, .35, .35], [.35, .7, .7], [.7, 1, 1]]; for (const [a, e, r] of k) b.hop(s0 - ra * r, s1 + ra * r, z - h + h * a, z - h + h * e, o - tuong, o + ra * r, e === 1 ? MOC : m, 'bt'); b.mat([s0 - ra, z, o + ra], [s1 + ra, z, o + ra], [s1 + ra, z + .03, o - tuong], [s0 - ra, z + .03, o - tuong], MOC); },
    // khối tiện tròn (n cạnh) hoặc vuông (n = 4)
    tien(s, o, z, P, m, n = 8, ph = 0) { ph = n === 4 ? PI / 4 : ph; const q = (r, i) => { const a = ph + i / n * 2 * PI, k = n === 4 ? Math.SQRT2 : 1; return [s + Math.sin(a) * r * k, o + Math.cos(a) * r * k]; };
      for (let j = 0; j + 1 < P.length; j++) { const [r0, z0, mm] = P[j], [r1, z1] = P[j + 1]; for (let i = 0; i < n; i++) { const a = q(r0, i), e = q(r0, i + 1), c = q(r1, i + 1), d = q(r1, i); if (r0 < .004) b.mat([a[0], z + z0, a[1]], [c[0], z + z1, c[1]], [d[0], z + z1, d[1]], [d[0], z + z1, d[1]], mm || m); else b.mat([a[0], z + z0, a[1]], [e[0], z + z0, e[1]], [c[0], z + z1, c[1]], [d[0], z + z1, d[1]], mm || m); } } },
    gia(s, z, o, h, m, t = .16) { const w = h * .3, g = z + h * .62; b.hop(s - t / 2, s + t / 2, z, z + h, o - t / 2, o + t / 2, m, ''); b.hop(s - w, s + w, g - t / 2, g + t / 2, o - t / 2, o + t / 2, m, ''); for (const [x, y] of [[s - w, g], [s + w, g], [s, z + h]]) { b.hop(x - t * .75, x + t * .75, y - t * .75, y + t * .75, o - t * .52, o + t * .52, m, ''); } },
    // trụ tí hon trên đỉnh trụ tường : bệ, chóp bốn đầu hồi, bình hoa, hoa lá (hoặc thánh giá)
    chop(s, o, z, k = 1, gia = 0, m = DAU) {
      D.tien(s, o, z, [[.25 * k, 0], [.25 * k, .22 * k], [.29 * k, .22 * k], [.29 * k, .29 * k], [.21 * k, .3 * k], [.15 * k, .78 * k]], m, 4);
      for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const r = .235 * k, P = [[-1, .3], [1, .3], [0, .72]].map(([t, h]) => { const e = h === .72 ? r * .8 : r; return [s + dx * e + dy * t * .2 * k, z + h * k, o + dy * e - dx * t * .2 * k]; }); b.mat(P[0], P[1], P[2], P[2], m); }
      D.tien(s, o, z, [[.13 * k, .72 * k], [.21 * k, .92 * k], [.22 * k, 1.04 * k], [.15 * k, 1.28 * k], [.12 * k, 1.36 * k], [.21 * k, 1.4 * k], [.21 * k, 1.46 * k], [.07 * k, 1.5 * k]], m, 8, .39);
      if (gia) D.gia(s, z + 1.46 * k, o, .42 * k, DAU, .07 * k); else D.hoa(s, z + 1.46 * k, o, k, m); },
    hoa(s, z, o, k, m) { for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.cos(a), e = Math.sin(a), q = (r, h, w) => [[s + c * r - e * w, z + h, o + e * r + c * w], [s + c * r + e * w, z + h, o + e * r - c * w]], [A0, A1] = q(.03 * k, 0, .05 * k), [B0, B1] = q(.12 * k, .14 * k, .06 * k), [C0] = q(.22 * k, .2 * k, 0); b.mat(A0, A1, B1, B0, m); b.mat(B0, B1, C0, C0, m); } D.tien(s, o, z, [[.06 * k, 0], [.07 * k, .12 * k], [0, .34 * k]], m, 5); },
    // tượng trắng đứng : áo dài, đầu, hào quang
    tuong_nguoi(s, o, z, h, m = TRANG, canh = 0) { D.tien(s, o, z, [[.2 * h, 0], [.19 * h, .1 * h], [.13 * h, .5 * h], [.15 * h, .72 * h], [.05 * h, .82 * h]], m, 8); D.tien(s, o, z, [[.03 * h, .8 * h], [.075 * h, .87 * h], [.07 * h, .95 * h], [0, h]], m, 8);
      if (canh) for (const e of [-1, 1]) b.mat([s + e * .08 * h, z + .5 * h, o - .1 * h], [s + e * .42 * h, z + .55 * h, o - .2 * h], [s + e * .5 * h, z + 1.05 * h, o - .24 * h], [s + e * .1 * h, z + .8 * h, o - .12 * h], m); },
  };
  return D;
}
const khung = (b, a, n, h) => { const g = map(a, n), R = { T: [-N[0], -N[1], -A[0], -A[1]], N: [A[0], A[1], -N[0], -N[1]], B: [-A[0], -A[1], N[0], N[1]], D: [N[0], N[1], A[0], A[1]] }[h]; b.datKhung([g[0], HE, -g[1]], [R[0], 0, -R[1]], [R[2], 0, -R[3]], M); };   // h : mặt nhìn về Tây, Nam, Bắc, Đông

// ---------------- ẢNH GPT VẼ LẠI (anh/nha_tho.webp : mặt tiền (0,0), sườn (0,1090), tháp chuông (1790,0)) chiếu lên khối thật
let AN = null;
const GIU = new Set(['#e5484c', '#c9ab62', '#eceae2', '#e9e9e4', '#55565a', '#3d4a52', '#8f9294', '#dfe5e8', '#6e6a62', SAT[1]]), giu = m => m === DAU || GIU.has(m[1]);
const chieuTien = (b, tang) => { const P = {
    1: { g: [[0, 1070], [3.4, 787], [4.62, 697], [4.75, 685]], n: [[0, 1070], [3.4, 787], [3.93, 752], [4.25, 712], [5.75, 608], [6.55, 540]], c: [[0, 1070], [.85, 1003], [2.91, 812], [3.5, 762], [3.93, 750], [4.25, 712], [5.75, 608]] },
    2: { g: [[4.25, 716], [4.75, 685], [5.26, 640], [5.62, 615], [7.22, 478], [7.58, 455], [7.9, 430], [8.2, 408]], n: [[4.25, 712], [4.88, 655], [5.1, 644], [6.5, 537], [7, 498], [7.9, 430], [8.2, 408]], c: [[4.25, 712], [5.15, 655], [6.88, 492], [7.47, 447], [7.9, 430], [8.2, 408]] },
    3: { g: [[8.2, 408], [8.86, 372], [9.05, 362], [11.05, 194], [11.61, 155], [12.6, 110], [13.32, 72], [13.57, 58], [14.2, 5]], n: [[8.2, 408], [8.92, 367], [10.98, 232], [11.18, 215], [11.46, 197], [13.4, 80]], c: [[8.2, 408], [8.75, 365], [10.16, 270], [10.75, 226], [11.18, 215], [11.46, 197], [13.4, 80]] } }[tang], { g, n, c } = P;
  const phai = [[0, 1.22, 726, 832, g], [1.22, 1.47, 832, 849, g], [1.47, 2.13, 849, 905, c], ...{ 1: [[2.13, 2.35, 905, 923, n], [2.35, 3.19, 923, 990, n], [3.19, 3.38, 990, 1013, n], [3.38, 4.08, 1013, 1067, c], [4.08, 4.16, 1067, 1079, n], [4.16, 4.88, 1079, 1134, n], [4.88, 4.95, 1134, 1148, n], [4.95, 5.65, 1148, 1198, c], [5.65, 7.53, 1198, 1368, n], [7.53, 8.6, 1368, 1420, c]],
    2: [[2.13, 2.32, 903, 917, n], [2.32, 3.12, 917, 985, n], [3.12, 3.41, 985, 1015, n], [3.41, 4.05, 1015, 1063, c], [4.05, 4.09, 1063, 1070, n], [4.09, 4.75, 1070, 1127, n], [4.75, 4.98, 1127, 1150, n], [4.98, 5.8, 1150, 1195, c]], 3: [[2.13, 2.23, 903, 906, n], [2.23, 3.47, 906, 990, n], [3.47, 3.57, 990, 1015, n], [3.57, 4.3, 1015, 1062, c], [4.3, 5.9, 1090, 1140, n]] }[tang]];
  AN.bat(b, { hang: cotRieng([...phai.map(([a, e, u, v, p]) => [-e, -a, 1452 - v, 1452 - u, p]).reverse(), ...phai]), o: [-.9, .62], bo: giu }); };
const chieuSuon = (b, s0, s1, cua, k) => { const c = (s0 + s1) / 2, W = [[0, 880], [.62, 762], [2.75, 440], [3.11, 392], [4.02, 287], [5.45, 30]], C = [[0, 880], [2.55, 518], [3.55, 380], [4.12, 287], [5.45, 30]], t = k & 1 ? [1202, 1293, 1400, 1519, 1625, 1712] : [628, 718, 826, 946, 1054, 1142];
  const cot = cua > 0 ? [[s0, c - 1, 40, 152, C], [c - 1, c + 1, 152, 462, C], [c + 1, s1, 462, 575, C]] : cua < 0 ? [[s0, c, 1060, 1140, W], [c, s1, 1140, 1060, W]] : [[s0, c - 1.08, t[0], t[1], W], [c - 1.08, c - .36, t[1], t[2], W], [c - .36, c + .36, t[2], t[3], W], [c + .36, c + 1.08, t[3], t[4], W], [c + 1.08, s1, t[4], t[5], W]];
  AN.bat(b, { hang: cotRieng(cot, 0, 1090), o: [-.5, .08], bo: m => giu(m) || m === MOC || m === PHAO || (cua < 0 && /^cua_|^son/.test(m[0])) }); };
const chieuTru = (b, s, w) => AN.bat(b, { hang: cotRieng([[s - w, s + w, 570, 626, [[0, 880], [.9, 725], [2.62, 490], [4.12, 325], [5.08, 90]]]], 0, 1090), o: [-.5, 1], bo: m => giu(m) || m === MOC || m === PHAO });
const chieuThap = (b, tren) => AN.bat(b, tren ? { hang: cotRieng([[-2.1, -.42, 20, 412, 0], [-.42, .42, 412, 602, 0], [.42, 2.1, 602, 1005, 0]].map(q => [...q.slice(0, 4), [[11.4, 1235], [11.65, 1195], [12.15, 1015], [13.55, 680], [13.97, 590], [14.6, 385], [15, 288]]]), 1790, 0), o: [-.32, .5], bo: m => m === MOC }
  : { hang: cotRieng([0, 1, 2, 3].map(i => [-2.1 + 1.05 * i, -1.05 + 1.05 * i, ...(i & 1 ? [400, 165] : [165, 400]), [[5, 1000], [6.7, 620], [8.3, 1000], [9.85, 620], [11.4, 1000]]]), 1790, 0), o: [-.05, .5], bo: m => m[0] !== 's_mua' });

// ---------------- MẶT TIỀN (nhìn về tây ; s sang phải = nam)
function matTien(D) {
  const { b } = D, day = .85; khung(b, 0, 0, 'T');
  const T1 = 4.25, T2 = 8.2, T3 = 11.46, X = [1.8, 3.73, 5.3, 7.88], cot = (s, w, z0, z1, ra = .24) => { const h = w / 2, m = TRU;   // trụ áp tường : bệ có ô rỗ, thân, đầu cột lá
    b.hop(s - h - .07, s + h + .07, z0, z0 + .1, 0, ra + .1, PHAO, 'bd'); b.hop(s - h - .03, s + h + .03, z0 + .1, z0 + .8, 0, ra + .06, m, 'bd'); b.tam(s - h + .08, s + h - .08, z0 + .2, z0 + .68, ra + .065, CHAN); b.hop(s - h - .08, s + h + .08, z0 + .8, z0 + .9, 0, ra + .11, PHAO, 'bd');
    b.hop(s - h, s + h, z0 + .9, z1 - 1.02, 0, ra, m, 'bdt'); b.hop(s - h - .05, s + h + .05, z1 - 1.02, z1 - .94, 0, ra + .05, PHAO, 'b');
    const zc = z1 - .94, hc = .42, e = .1; for (const [p, q, r, t] of [[[s - h, ra], [s + h, ra], [s + h + e, ra + e], [s - h - e, ra + e]], [[s + h, ra], [s + h, 0], [s + h + e, 0], [s + h + e, ra + e]], [[s - h, 0], [s - h, ra], [s - h - e, ra + e], [s - h - e, 0]]]) b.mat([p[0], zc, p[1]], [q[0], zc, q[1]], [r[0], zc + hc, r[1]], [t[0], zc + hc, t[1]], DAU);
    for (let i = -1; i <= 1; i++) for (const [zz, r] of [[.05, .06], [.2, .09]]) { const x = s + i * w * .32; b.mat([x - .07, zc + zz, ra + .02], [x + .07, zc + zz, ra + .02], [x + .05, zc + zz + .17, ra + r + .05], [x - .05, zc + zz + .17, ra + r + .05], TRU); }   // lá đầu cột
    b.hop(s - h - e - .03, s + h + e + .03, zc + hc, zc + hc + .09, 0, ra + e + .03, PHAO, 'b'); };
  const doan = (z, ds, h = .36, ra = .3) => { for (const [a, e, o] of ds) D.phao(a, e, z, o, h, ra); };
  const lung = (V, m = VUA_XAM) => { b.mat;   // mặt sau của tường mặt tiền, thấy từ hai bên và trên cao
    for (let i = 1; i + 1 < V.length; i++) b.mat([...V[0], -day], [...V[i + 1], -day], [...V[i], -day], [...V[i], -day], m, [[0, 0], [1, 0], [1, 1], [1, 1]]); };
  // ---- tầng trệt
  D.tang(0, T1); chieuTien(b, 1);
  const cuaPhu = 2.77, kinhS = 4.52, lo1 = [D.vom(0, 0, 3.4, 1.22, 14), D.vom(-cuaPhu, 0, 2.95, .42, 8), D.vom(cuaPhu, 0, 2.95, .42, 8), D.vom(-kinhS, 1.25, 2.95, .36, 8), D.vom(kinhS, 1.25, 2.95, .36, 8)];
  const V1 = [[-RONG, 0], [RONG, 0], [RONG, T1], [1.4, T1], [1.4, 4.75], [-1.4, 4.75], [-1.4, T1], [-RONG, T1]];
  D.tuong(V1, lo1.map(l => l.map(([s, z]) => [s, z || .001])), 0, VUA, .22);
  // cửa chính hai cánh gỗ nâu đỏ, quạt vỏ sò trên cửa
  for (const e of [0, 1]) b.tam(e ? 0 : -1.22, e ? 1.22 : 0, 0, 3.4, -.2, GO, [[e * .5, 0], [e * .5 + .5, 0], [e * .5 + .5, 1], [e * .5, 1]]);
  b.hop(-1.22, 1.22, 3.36, 3.46, -.2, -.05, GO, 'b'); { const q = D.cung(0, 3.46, 1.2, 14); for (let i = 0; i < 14; i++) b.mat([0, 3.46, -.1], [...q[i], i % 2 ? -.2 : -.12], [...q[i + 1], i % 2 ? -.12 : -.2], [...q[i + 1], i % 2 ? -.12 : -.2], ['v_mocden', '#8f8b84']); }
  D.vanh(0, 3.4, 1.22, 1.36, 0, .14, PHAO, 16); D.vanh(0, 3.4, 1.36, 1.5, 0, .28, MOC, 16); for (const e of [-1, 1]) b.hop(e * 1.36 - .14, e * 1.36 + .14, 0, 3.4, 0, .1, TRU, 'bd');
  for (const e of [-1, 1]) {
    b.tam(e * cuaPhu - .42, e * cuaPhu + .42, 0, 2.15, -.2, ['cua_go', '#54291d'], [[0, 0], [.5, 0], [.5, 1], [0, 1]]); b.tam(e * cuaPhu - .42, e * cuaPhu + .42, 2.15, 2.86, -.2, CHOP2, [[0, 0], [.5, 0], [.5, .5], [0, .5]]);
    b.tam(e * kinhS - .36, e * kinhS + .36, 1.25, 2.84, -.17, ['son', '#c9a24a']); b.tam(e * kinhS - .3, e * kinhS + .3, 1.32, 2.78, -.165, ['son', '#7f9a93']);
    for (const [s, r] of [[cuaPhu, .42], [kinhS, .36]]) { b.hop(e * s - r, e * s + r, 2.84, 2.96, -.2, .03, PHAO, 'b'); D.tuong2(D.cung(e * s, 2.95, r, 8), -.12, ['v_mocden', '#aaa69d']); for (let i = 1; i < 6; i++) { const a = i * Math.PI / 6; D.thanh([e * s, 2.96], [e * s + Math.cos(a) * r * .92, 2.96 + Math.sin(a) * r * .92], .035, -.13, -.07, DAU); } D.vanh(e * s, 2.95, r, r + .1, 0, .07, PHAO, 10); }
    for (const q of [1.8]) { b.hop(e * q - .19, e * q + .19, 1.45, 2.05, .24, .3, ['son', '#c9ab62'], 'b'); b.tam(e * q - .15, e * q + .15, 1.5, 2, .305, ['son', '#eceae2']); }
  }
  for (const s of X) for (const e of [-1, 1]) cot(e * s, s === X[0] ? .66 : .7, 0, T1 - .32);
  // băng trên đầu cột rồi phào lớn chạy gãy theo trụ
  const gay = (z, ds, tr, w, h, ra) => { for (const [a, e] of ds) D.phao(a, e, z, 0, h, ra * .75); for (const s of tr) for (const e of [-1, 1]) { b.hop(e * s - w, e * s + w, z - h - .1, z - h + .02, 0, .3, TRU, 'bd'); D.phao(e * s - w, e * s + w, z, .24, h, ra, PHAO, .24); } };
  gay(T1, [[-RONG, -1.5], [1.5, RONG]], X, .4, .34, .3);
  // ---- bảng tin hai bên, cột chữ lịch sử ở góc tây nam
  for (const e of [-1, 1]) { const c = e * 6.6; b.hop(c - 1.02, c + 1.02, 1.05, 2, .5, .62, ['son', '#8f9294'], ''); b.tam(c - .96, c + .96, 1.1, 1.94, .625, ['son', '#dfe5e8']); b.mat([c - 1.2, 2.02, .95], [c + 1.2, 2.02, .95], [c + 1.2, 2.2, .3], [c - 1.2, 2.2, .3], ['ton', '#6e6a62']); for (const k of [-1, 1]) b.hop(c + k * 1.02 - .025, c + k * 1.02 + .025, 0, 2.1, .53, .59, SAT, ''); }
  b.hop(7.55, 8.2, .95, 3.0, .24, .36, ['son', '#e9e9e4'], 'b'); for (let i = 0; i < 13; i++) if (i % 6 !== 3) b.tam(7.62, 8.13 - (i * 7 % 5) * .02, 2.72 - i * .13, 2.77 - i * .13, .365, ['son', '#55565a']); else b.tam(7.72, 8.03, 2.66 - i * .13, 2.86 - i * .13, .365, ['son', '#3d4a52']);
  // ---- tầng hai
  const W2 = 5.68; D.tang(T1, T2); chieuTien(b, 2); const cs1 = 2.72, cs2 = 4.42, lo2 = []; for (const e of [-1, 1]) lo2.push(D.vom(e * cs1, 5.1, 6.6, .4, 8), D.vom(e * cs2, 5.1, 6.6, .33, 8)); lo2.push(D.tron(0, 6.42, .8, 20));
  D.tuong([[-W2, T1], [W2, T1], [W2, T2], [-W2, T2]], lo2, -.02, VUA, .25);
  for (const e of [-1, 1]) for (const [s, r] of [[cs1, .4], [cs2, .33]]) { const c = e * s; b.tam(c - r, c + r, 5.1, 6.5, -.24, KINH, [[0, .18], [.5, .18], [.5, 1], [0, 1]]); b.hop(c - r, c + r, 6.48, 6.62, -.27, -.1, PHAO, 'b'); D.tuong2(D.cung(c, 6.6, r, 8), -.2, ['v_mocden', '#97938b']); D.vanh(c, 6.6, r, r + .13, 0, .1, PHAO, 10); for (const k of [-1, 1]) b.hop(c + k * (r + .065) - .065, c + k * (r + .065) + .065, 5.0, 6.6, 0, .08, TRU, 'bd'); b.hop(c - r - .2, c + r + .2, 4.88, 5.0, 0, .16, PHAO, 'b'); }
  // phù điêu tròn giữa : vành chữ, nền lõm, người cầm cành lá
  D.tuong2(D.tron(0, 6.42, .8, 20), -.24, ['v_loang', '#8d8f8c']); D.vanh(0, 6.42, .8, .88, -.05, .12, PHAO, 24, 0, 2 * Math.PI); D.vanh(0, 6.42, .88, 1.08, -.05, .06, VUA2, 24, 0, 2 * Math.PI); D.vanh(0, 6.42, 1.08, 1.16, -.05, .1, PHAO, 24, 0, 2 * Math.PI);
  { const m = ['son', '#b9bab4']; D.tien(-.05, -.2, 5.78, [[.34, 0], [.38, .25], [.27, .62], [.24, .8], [.08, .9]], m, 8); D.tien(-.05, -.16, 5.78, [[.06, .86], [.14, .96], [.14, 1.08], [0, 1.2]], m, 8); D.vanh(-.05, 6.82, .17, .23, -.22, -.12, m, 12, 0, 2 * Math.PI); D.thanh([.1, 5.9], [.42, 6.75], .06, -.2, -.1, m); for (let i = 0; i < 4; i++) D.thanh([.16 + i * .07, 6.1 + i * .16], [.5 + i * .02, 6.12 + i * .17], .05, -.2, -.1, m); }
  for (const s of X.slice(0, 3)) for (const e of [-1, 1]) cot(e * s, s === X[0] ? .6 : .64, T1 + .02, T2 - .3, .22);
  gay(T2, [[-W2, W2]], X.slice(0, 3), .37, .3, .26);
  chieuTien(b, 1);
  // ---- hai đầu mái thấp : hàng vòm nhọn giả, dây hoa, gờ dốc
  for (const e of [-1, 1]) { const k = (s0, s1) => e > 0 ? [s0, s1] : [-s1, -s0], [a, c] = k(W2, RONG - .12); D.tang(T1, CT); b.tam(a, c, T1, CT, -.02, VUA_XAM); for (let i = 0; i < 9; i++) { const s = a + (c - a) * (i + .5) / 9 - e * .06; D.tuong2(D.vom(s, 4.98, 5.24, .07, 5), .0, ['v_mocden', '#8d897f']); D.thanh([s - .13, 5.3], [s, 5.46], .04, -.02, .06, PHAO); D.thanh([s, 5.46], [s + .13, 5.3], .04, -.02, .06, PHAO); }
    for (let i = 0; i < 3; i++) { const s = a + (c - a) * (i + .5) / 3 - e * .06; D.vanh(s, 4.78, .28, .33, -.02, .04, PHAO, 6, Math.PI * 1.1, Math.PI * 1.9); } b.hop(a, c, 4.88, 4.94, -.02, .05, PHAO, 'b'); D.phao(a, c, CT, 0, .22, .2);
    const [x0, x1] = [e * (W2 - .1), e * (RONG - .35)], P = [[x0, CT], [x1, CT], [x1, CT + .1], [x0, 6.55]]; if (e < 0) P.reverse(); D.tuong2(P, -.1, VUA_XAM); lung(P); D.thanh(...(e > 0 ? [[x1, CT + .1], [x0, 6.55]] : [[x0, 6.55], [x1, CT + .1]]), .1, -.6, 0, MOC);
    b.hop(e * X[3] - .36, e * X[3] + .36, T1, CT, 0, .22, TRU, 'bd'); b.tam(e * X[3] - .2, e * X[3] + .2, 4.85, 5.35, .225, PHAO); D.phao(e * X[3] - .36, e * X[3] + .36, CT, .22, .24, .2, PHAO, .7); D.chop(e * X[3], -.12, CT + .02, 1.02); }
  // ---- tầng ba, vòm giữa có Đức Mẹ
  const W3 = 4.2, zv = 11.3, Rv = 2.02; D.tang(T2, T3); const lo3 = [D.vom(0, 9.05, 11.05, .56, 12)], VV = [[-W3, T2], [W3, T2], [W3, T3], [Rv, T3], ...D.cung(0, zv, Rv, 18, Math.asin((T3 - zv) / Rv), Math.PI - Math.asin((T3 - zv) / Rv)).slice(1, -1), [-Rv, T3], [-W3, T3]];
  b.tangZ = [T2, 13.4]; chieuTien(b, 3); D.tuong(VV, lo3, -.04, VUA2, .3); D.tuong2(lo3[0], -.33, ['v_loang', '#7f8487']);
  D.tuong_nguoi(0, -.2, 9.62, 1.62); D.tien(0, -.2, 9.08, [[.14, 0], [.36, .2], [.4, .42], [.24, .58]], ['son', '#d9d6cc'], 8); D.vanh(0, 11.14, .2, .24, -.3, -.24, ['son', '#c8b98a'], 14, 0, 2 * Math.PI);
  D.vanh(0, 11.05, .56, .72, -.04, .06, PHAO, 14); D.vanh(0, 11.05, .72, .86, -.04, .12, VUA2, 14); for (const e of [-1, 1]) { b.hop(e * .74 - .13, e * .74 + .13, 9.0, 10.9, -.04, .07, TRU, 'bd'); for (const k of [-1, 0, 1]) b.hop(e * .74 + k * .07 - .02, e * .74 + k * .07 + .02, 9.1, 10.78, .07, .1, PHAO, 'bd'); b.hop(e * .74 - .18, e * .74 + .18, 10.86, 11.06, -.04, .14, PHAO, 'b'); }
  b.hop(-1.05, 1.05, 8.86, 9.0, -.04, .16, PHAO, 'b'); for (const [s, r] of [[-.5, .22], [.5, .22], [0, .3]]) D.vanh(s, 8.82, r - .05, r, -.04, .05, PHAO, 8, Math.PI, 2 * Math.PI);
  for (const e of [-1, 1]) { const c = e * 2.85; for (const [x0, x1, z0, z1] of [[-.62, .62, 8.92, 9.0], [-.62, .62, 10.9, 10.98], [-.62, -.54, 9, 10.9], [.54, .62, 9, 10.9]]) b.hop(c + x0, c + x1, z0, z1, -.04, .06, PHAO, 'b'); b.tam(c - .54, c + .54, 9, 10.9, -.03, ['v_loang', '#b1aa9a']); D.tien(c, -.1, 9.2, [[.1, 0], [.3, .3], [.33, .75], [.22, 1.15], [.09, 1.3], [.17, 1.4], [.15, 1.56], [0, 1.66]], ['v_mocden', '#a7a090'], 8); for (let i = 0; i < 6; i++) { const a = .5 + i * 1.05; D.tien(c + Math.cos(a) * .42, -.06, 9.85 + Math.sin(a) * .66, [[0, -.1], [.1, 0], [0, .1]], ['v_mocden', '#9b9484'], 5); } }
  for (const s of X.slice(0, 2)) for (const e of [-1, 1]) cot(e * (s === X[1] ? 3.86 : 1.86), .58, T2 + .02, T3 - .28, .2);
  gay(T3, [[-W3, -Rv - .05], [Rv + .05, W3]], [1.86, 3.86], .33, .28, .24);
  // vành vòm, cuộn sóng hai vai, bó hoa đỉnh, thánh giá đỏ
  D.vanh(0, zv, Rv - .06, Rv + .1, -.5, .16, PHAO, 22, .08, Math.PI - .08); D.vanh(0, zv, Rv + .1, Rv + .27, -.62, .3, MOC, 22, .08, Math.PI - .08);
  for (const e of [-1, 1]) for (const [a, r] of [[.16, .3], [.62, .22], [1.02, .2]]) { const x = e * Math.cos(a) * (Rv + .42), z = zv + Math.sin(a) * (Rv + .42); D.vanh(x, z, .001, r, -.3, .2, DAU, 10, 0, 2 * Math.PI); D.vanh(x, z, r * .45, r * .62, .2, .26, MOC, 10, 0, 2 * Math.PI); }
  D.tien(0, -.1, zv + Rv + .2, [[.5, 0], [.42, .18], [.52, .28], [.3, .5], [.14, .56]], DAU, 8); D.gia(0, zv + Rv + .7, -.1, 2.1, DO, .17);
  for (const e of [-1, 1]) { D.chop(e * 3.86, -.06, T3 + .02, 1.0); b.hop(e * X[2] - .3, e * X[2] + .3, T2, T2 + .5, -.62, .2, TRU, 'd'); D.phao(e * X[2] - .3, e * X[2] + .3, T2 + .5, .2, .14, .1, PHAO, .82); D.chop(e * X[2], -.16, T2 + .52, 1.02); const [a, c] = e > 0 ? [W3, X[2] - .3] : [-X[2] + .3, -W3]; b.hop(a, c, T2, T2 + .5, -.6, -.04, VUA_XAM, 'd'); b.hop(a, c, T2 + .5, T2 + .58, -.66, .06, MOC, ''); }
  AN.tat(b);
  // hông và lưng tường mặt tiền
  D.tang(T2, T3); lung(VV); for (const e of [-1, 1]) { const s = e * W3, P = [[s, T2, -.04], [s, T2, -day], [s, T3, -day], [s, T3, -.04]]; b.mat(...(e > 0 ? P : [P[1], P[0], P[3], P[2]]), VUA_XAM); }
  b.mat([-W3, T3 + .02, -.04], [W3, T3 + .02, -.04], [W3, T3 + .02, -day], [-W3, T3 + .02, -day], MOC); { const q = D.cung(0, zv, Rv + .02, 18); for (let i = 0; i < 18; i++) b.mat([...q[i], -.04], [...q[i], -day], [...q[i + 1], -day], [...q[i + 1], -.04], MOC); }
  for (const e of [-1, 1]) { const s = e * RONG, P = [[s, 0, 0], [s, 0, -.5], [s, CT, -.5], [s, CT, 0]]; D.tang(0, CT); b.mat(...(e > 0 ? P : [P[1], P[0], P[3], P[2]]), VUA_XAM); b.hop(e > 0 ? s : s - .12, e > 0 ? s + .12 : s, 0, T1 - .3, -.52, .22, TRU, 'd'); }
  D.tang(T1, T2); lung([[-W2, T1], [W2, T1], [W2, T2], [-W2, T2]]); for (const e of [-1, 1]) { const s = e * W2, P = [[s, T1, 0], [s, T1, -day], [s, T2, -day], [s, T2, 0]]; b.mat(...(e > 0 ? P : [P[1], P[0], P[3], P[2]]), VUA_XAM); } b.mat([-W2, T2 + .02, 0], [W2, T2 + .02, 0], [W2, T2 + .02, -day], [-W2, T2 + .02, -day], MOC);
}

// ---------------- MỘT SƯỜN : sb = 1 nam, -1 bắc
function suon(D, sb) {
  const { b } = D, X = a => sb > 0 ? a : DAI - a, sx = (a, e) => sb > 0 ? [a, e] : [DAI - e, DAI - a]; khung(b, sb > 0 ? 0 : DAI, -sb * RONG, sb > 0 ? 'N' : 'B');
  KHOANG.slice(0, -1).forEach((a0, i) => { const a1 = KHOANG[i + 1], [s0, s1] = sx(a0, a1), c = (s0 + s1) / 2, w = s1 - s0; D.tang(0, DN);
    const V = [[s0, 0], [s1, 0], [s1, DG], [c, DN], [s0, DG]], cua = i === 0, zo = 4.02, to = VUA2;
    // cung nhọn chìm chạy theo đầu hồi (gờ nổi mảnh)
    const lo = cua ? (sb > 0 ? [D.vom(c, 0, 2.55, 1.0, 12), D.tron(c, zo + .1, .38, 14)] : [D.vom(c, 0, 2.35, .62, 10), D.tron(c - 1.18, 3.3, .3, 12), D.tron(c + 1.18, 3.3, .3, 12)]) : [D.vom(c - .72, .62, 2.75, .36, 8), D.vom(c + .72, .62, 2.75, .36, 8), D.tron(c, zo, .4, 16)];
    chieuSuon(b, s0, s1, cua ? sb : 0, i); D.tuong(V, lo.map(l => l.map(([s, z]) => [s, z || .001])), 0, i % 3 === 1 ? VUA_XAM : to, .2);
    if (cua && sb > 0) { for (const e of [0, 1]) { b.tam(c - 1 + e, c + e, 0, 2.5, -.18, ['cua_go', '#8c3a30'], [[e * .5, 0], [e * .5 + .5, 0], [e * .5 + .5, 1], [e * .5, 1]]); } D.tuong2(D.cung(c, 2.55, 1, 12), -.17, ['cua_chop', '#8c3a30'], ([s, z]) => [(s - c + 1) / 2, .5 + (z - 2.55) * .45]); b.hop(c - 1, c + 1, 2.46, 2.58, -.18, -.08, ['son', '#74302a'], 'b'); D.tuong2(D.tron(c, zo + .1, .38, 14), -.12, to); }
    else if (cua) { for (const q of [.2, .38, .56]) D.vanh(c, zo + .22, q, q + .05, 0, .035, to, 18, 0, 2 * Math.PI); for (const e of [0, 1]) b.tam(c - .62 + e * .62, c + e * .62, 0, 2.35, -.18, ['cua_go', '#6b3a2a'], [[e * .5, 0], [e * .5 + .5, 0], [e * .5 + .5, 1], [e * .5, 1]]); D.tuong2(D.cung(c, 2.35, .62, 10), -.17, CHOP2, ([s, z]) => [(s - c + .62) / 1.24, .5 + (z - 2.35) * .6]); for (const e of [-1, 1]) { D.tuong2(D.tron(c + e * 1.18, 3.3, .3, 12), -.16, ['cua_chop', '#4a4743'], ([s, z]) => [(s - c) * .8, (z - 3) * .5]); D.vanh(c + e * 1.18, 3.3, .3, .39, 0, .06, PHAO, 14, 0, 2 * Math.PI); } }
    else { for (const e of [-1, 1]) { const q = c + e * .72; b.tam(q - .36, q + .36, .62, 2.72, -.16, CHOP, [[0, 0], [.5, 0], [.5, 1], [0, 1]]); D.tuong2(D.cung(q, 2.74, .36, 8), -.155, CHOP, ([s, z]) => [(s - q + .36) / 1.44, (z - 2.74) * .5 + .05]); b.hop(q - .36, q + .36, 2.68, 2.76, -.16, -.1, ['son', '#8a4630'], 'b'); D.vanh(q, 2.75, .36, .45, 0, .045, to, 10); b.hop(q - .46, q + .46, .52, .62, 0, .08, PHAO, 'b'); }
      D.tuong2(D.tron(c, zo, .4, 16), -.1, ['s_mua', '#a9a69b']); if (i < KHOANG.length - 2) { for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7, q = a + Math.PI / 7, r = .33 + (k % 2) * .02; D.thanh([c + Math.cos(a) * r, zo + Math.sin(a) * r], [c + Math.cos(q) * .34, zo + Math.sin(q) * .34], .06 + (k % 3) * .012, -.09, -.02 + (k % 2) * .02, ['son', k % 3 ? '#26302a' : '#323d31']); } } }
    if (!cua || sb > 0) { const z = cua ? zo + .1 : zo, r = cua ? .38 : .4; D.vanh(c, z, r, r + .07, 0, .1, PHAO, 18, 0, 2 * Math.PI); D.vanh(c, z, r + .13, r + .19, 0, .05, to, 18, 0, 2 * Math.PI); }
    if (cua) { const r = sb > 0 ? 1 : .62, zs = sb > 0 ? 2.55 : 2.35; D.vanh(c, zs, r, r + .12, 0, .06, to, 14); }
    // gờ đầu hồi hai lớp và mái ngói nhỏ phía sau
    const g = w / 2 - .22, L = [[c + g, DG - .05], [c, DN - .02], [c - g, DG - .05]]; for (const k of [0, 1]) { D.thanh(L[k], L[k + 1], .13, -.36, .24, MOC); D.thanh([L[k][0], L[k][1] - .17], [L[k + 1][0], L[k + 1][1] - .17], .13, 0, .15, PHAO); const t = x => [L[k][0] + (L[k + 1][0] - L[k][0]) * x, L[k][1] + (L[k + 1][1] - L[k][1]) * x - .46]; D.thanh(t(k ? 0 : .16), t(k ? .84 : 1), .055, 0, .05, to); }
    for (const e of [-1, 1]) { b.hop(c + e * (w / 2 - .42) - .06, c + e * (w / 2 - .42) + .06, 2.6, DG - .1, 0, .1, PHAO, 'b'); const P = [[c + e * w / 2, DG + .02, -.05], [c + e * w / 2, DG + .02, -1.3], [c, DN - .02, -1.3], [c, DN - .02, -.05]]; b.mat(...(e > 0 ? P : [P[1], P[0], P[3], P[2]]), NGOI2); }
    AN.tat(b);
    // hoa lá trên đỉnh đầu hồi
    D.tien(c, .02, DN + .02, [[.17, 0], [.17, .12], [.2, .13], [.12, .34], [.13, .4], [.05, .72]], DAU, 4); D.hoa(c, DN + .7, .02, .95, DAU);
  });
  // trụ tường giật cấp, đầu trụ có chóp bình hoa và thánh giá
  KHOANG.forEach((a, i) => { const s = X(i === KHOANG.length - 1 ? a + .3 : i ? a : .42), w = .29; D.tang(0, 4.9); const cap = (z0, z1, ra0, ra1) => { b.hop(s - w, s + w, z0, z1, 0, ra0, i % 2 ? ['s_reu', '#98968a'] : ['s_den', '#a5a298'], 'bdt'); b.mat([s - w - .05, z1, ra0 + .06], [s + w + .05, z1, ra0 + .06], [s + w + .05, z1 + .22, ra1], [s - w - .05, z1 + .22, ra1], MOC); b.mat([s - w - .05, z1 - .07, ra0 + .06], [s + w + .05, z1 - .07, ra0 + .06], [s + w + .05, z1, ra0 + .06], [s - w - .05, z1, ra0 + .06], MOC); };
    if (!i) return; chieuTru(b, s, w); cap(0, .85, .82, .7); cap(.95, 2.55, .68, .5); b.hop(s - w, s + w, 2.7, 4.0, -.3, .48, VUA_XAM, 'bdt'); D.phao(s - w, s + w, 4.12, .48, .2, .14, PHAO, .8);
    b.hop(s - w + .02, s + w - .02, 4.12, 4.95, -.4, .4, TRU, 'd'); for (const e of [-1, 1]) D.tuong2(D.vom(s + e * .12, 4.3, 4.6, .08, 5), .405, ['v_mocden', '#8d897f']); D.phao(s - w + .02, s + w - .02, 5.08, .4, .16, .12, PHAO, .85); AN.tat(b); D.chop(s, .06, 5.1, 1.18, 1); });
  // lan can hàng vòm trên mái thấp, chạy suốt giữa các trụ
  D.tang(4.5, CT); { const [s0, s1] = sx(.6, DAI - .1), o = -.95; b.tam(s0, s1, 4.4, CT, o, VUA_XAM); b.mat([s1, 4.4, o - .3], [s0, 4.4, o - .3], [s0, CT, o - .3], [s1, CT, o - .3], VUA_XAM); b.hop(s0, s1, CT, CT + .1, o - .38, o + .12, MOC, ''); b.hop(s0, s1, 4.82, 4.9, o, o + .06, PHAO, 'b'); const n = Math.round((s1 - s0) / .34); for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * (i + .5) / n; D.tuong2(D.vom(s, 4.98, 5.38, .085, 4), o + .012, ['v_mocden', '#7c786f']); } }
  // mái tôn đỏ của gian bên, dốc nhẹ ra ngoài
  { const [s0, s1] = sx(.7, DAI - .2), o0 = GIUA - RONG; b.mat([s0, 5.2, -1.2], [s1, 5.2, -1.2], [s1, 5.62, o0], [s0, 5.62, o0], TON); }
  // tường trên có cửa sổ tròn, trụ mảnh, phào dưới mái
  const o = GIUA - RONG; D.tang(5.4, MG); const loC = KHOANG.slice(0, -1).map((a, i) => { const [s0, s1] = sx(a, KHOANG[i + 1]); return (s0 + s1) / 2; }), [e0, e1] = sx(.8, DAI); D.tuong([[e0, 5.4], [e1, 5.4], [e1, MG], [e0, MG]], loC.map(c => D.tron(c, 6.72, .42, 16)), o, VUA2, .22);
  for (const c of loC) { D.tuong2(D.tron(c, 6.72, .42, 16), o - .18, ['son', '#43525a']); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + .39; D.thanh([c - Math.cos(a) * .41, 6.72 - Math.sin(a) * .41], [c + Math.cos(a) * .41, 6.72 + Math.sin(a) * .41], .06, o - .18, o - .08, PHAO); } D.vanh(c, 6.72, .001, .12, o - .1, o - .05, PHAO, 8, 0, 2 * Math.PI); D.vanh(c, 6.72, .42, .54, o, o + .12, PHAO, 18, 0, 2 * Math.PI); D.vanh(c, 6.72, .62, .68, o, o + .05, VUA2, 18, 0, 2 * Math.PI); }
  KHOANG.forEach((a, i) => { if (!i) return; const s = X(Math.min(a, DAI - .25)); b.hop(s - .24, s + .24, 5.4, 7.5, o, o + .2, TRU, 'bd'); b.hop(s - .3, s + .3, 7.4, 7.55, o, o + .27, PHAO, 'b'); });
  D.phao(e0, e1, MG - .02, o, .38, .34); b.hop(e0, e1, 7.22, 7.3, o, o + .07, PHAO, 'b');
  // mái ngói giữa, một dốc
  { const q = .42, k = (NOC - MG) / GIUA; b.mat([e0, MG - q * k + .1, o + q], [e1 + (sb < 0 ? 0 : .15), MG - q * k + .1, o + q], [e1 + (sb < 0 ? 0 : .15), NOC, -RONG], [e0, NOC, -RONG], NGOI); b.hop(e0, e1, MG - q * k + .02, MG - q * k + .1, o + q - .1, o + q + .02, ['m_ngoi', null], ''); }
}

// ---------------- MẶT ĐÔNG, NÓC, THÁP CHUÔNG
function matDong(D) {
  const { b } = D; khung(b, DAI, 0, 'D'); D.tang(0, 5.6); b.tam(-RONG, RONG, 0, 5.3, 0, ['s_hong', '#b9b3a6']); D.phao(-RONG, -GIUA, 5.5, 0, .3, .2); D.phao(GIUA, RONG, 5.5, 0, .3, .2); D.tang(5.3, NOC); D.tuong2([[-GIUA - .1, 5.3], [GIUA + .1, 5.3], [GIUA + .1, MG], [0, NOC + .15], [-GIUA - .1, MG]], .02, ['s_hong', '#aea89b']);
  for (const [p, q] of [[[GIUA + .4, MG - .2], [0, NOC + .1]], [[0, NOC + .1], [-GIUA - .4, MG - .2]]]) D.thanh(p, q, .16, -.3, .16, MOC); D.gia(0, NOC + .2, -.1, 1.1, DAU, .13);
  for (const s of [-RONG + .3, -GIUA, GIUA, RONG - .3]) b.hop(s - .3, s + .3, 0, 5.1, 0, .22, VUA_XAM, 'bd');
  // gạch nóc có mấu nhọn đều nhau
  khung(b, 0, 0, 'N'); b.hop(.7, DAI, NOC - .06, NOC + .12, -.14, .14, ['bt_loang', '#7b6455'], 'd'); for (let i = 0; i < 62; i++) { const s = 1 + i * .54; b.hop(s - .05, s + .05, NOC + .12, NOC + .3, -.04, .04, ['bt_loang', '#6b5a4e'], 'bd'); }
}
function thap(D) {
  const { b } = D, a0 = 30, a1 = 34.2, n0 = -1.5, n1 = -5.7, z1 = 8.3, z2 = 11.4, z3 = 15, h = 2.1, ca = (a0 + a1) / 2, cn = (n0 + n1) / 2, m = ['s_mua', '#c2b89f'], ph = ['v_mocden', '#a2987f'];
  for (const [H, da, dn] of [['T', -h, 0], ['N', 0, -h], ['B', 0, h], ['D', h, 0]]) { khung(b, ca + da, cn + dn, H);
    chieuThap(b, 0); D.tang(5, z1); b.tam(-h, h, 5, z1, 0, m); D.tang(z1, z2); const L = [-.62, .62].map(s => D.vom(s, 8.75, 10.2, .4, 8)); D.tuong([[-h, z1], [h, z1], [h, z2], [-h, z2]], L, 0, m, .3); for (const s of [-.62, .62]) { for (let i = 0; i < 9; i++) b.mat([s - .4, 8.8 + i * .2, -.12], [s + .4, 8.8 + i * .2, -.12], [s + .4, 8.94 + i * .2, -.24], [s - .4, 8.94 + i * .2, -.24], ph); D.tuong2(D.vom(s, 8.75, 10.2, .4, 8), -.29, TOI); D.vanh(s, 10.2, .4, .52, 0, .08, ph, 10); }
    chieuThap(b, 1); D.tang(z2, z3); D.tuong([[-h, z2], [h, z2], [h, z3], [-h, z3]], [D.vom(0, 12.15, 13.55, .42, 8)], 0, m, .3); for (let i = 0; i < 9; i++) b.mat([-.42, 12.2 + i * .19, -.1], [.42, 12.2 + i * .19, -.1], [.42, 12.33 + i * .19, -.22], [-.42, 12.33 + i * .19, -.22], ph); D.tuong2(D.vom(0, 12.15, 13.55, .42, 8), -.29, TOI);
    D.vanh(0, 13.55, .42, .54, 0, .06, ph, 10); for (const e of [-1, 1]) b.hop(e * .72 - .1, e * .72 + .1, 12.05, 13.9, 0, .1, ph, 'b'); D.vanh(0, 13.4, .92, 1.06, 0, .22, MOC, 10, .5, Math.PI - .5); for (const e of [-1, 1]) b.hop(e * .93 - .15, e * .93 + .15, 13.86, 13.98, 0, .22, MOC, 'b'); b.hop(-1.1, 1.1, 11.92, 12.05, 0, .14, ph, 'b');
    for (const e of [-1, 1]) { const s = e * (h - .33); chieuThap(b, 0); b.hop(s - .33, s + .33, 5, z1 - .3, 0, .13, m, 'bd'); b.hop(s - .3, s + .3, z1, z2 - .3, 0, .12, m, 'bd'); chieuThap(b, 1); b.hop(s - .3, s + .3, z2, z3 - .4, 0, .12, m, 'bd'); }
    AN.tat(b); D.phao(-h, h, z1, .08, .3, .22, ph); D.phao(-h, h, z2, .08, .34, .28, ph); b.hop(-h - .1, h + .1, z2, z2 + .25, 0, .12, m, 'b'); D.phao(-h, h, z3, .1, .42, .36, ph);
    b.hop(-h + .1, h - .1, z3 + .02, z3 + .18, -.24, .02, ph, 'd'); b.hop(-h + .1, h - .1, z3 + .92, z3 + 1.08, -.26, .04, ph, ''); for (let i = 0; i < 9; i++) D.tien(-1.36 + i * .34, -.11, z3 + .18, [[.05, 0], [.1, .22], [.05, .42], [.09, .6], [.06, .74]], ph, 6); }
  khung(b, ca, cn, 'N'); b.mat([-h, z3 + .02, h], [h, z3 + .02, h], [h, z3 + .02, -h], [-h, z3 + .02, -h], MOC); for (const s of [-1, 1]) for (const o of [-1, 1]) { b.hop(s * 1.88 - .24, s * 1.88 + .24, z3, z3 + 1.14, o * 1.88 - .24, o * 1.88 + .24, m, 'd'); D.tien(s * 1.88, o * 1.88, z3 + 1.14, [[.3, 0], [.3, .1], [.2, .14], [.24, .3], [.05, .62]], ph, 4); }
  for (const [s, o] of [[0, 1.88], [1.88, 0], [-1.88, 0], [0, -1.88]]) D.gia(s, z3 + 1.08, o, .4, ph, .08); b.hop(1.2, 1.23, z3, z3 + 3.4, 1.2, 1.23, SAT, '');
}

// ---------------- CỔNG VÀ HÀNG RÀO dọc Trần Hưng Đạo (nhìn từ phố : s sang phải = tây)
const RAO = (() => { const [x0, x1] = [HANG.t[0], HANG.d[0]], P = [x1, pho(x1)], Q = [x0, pho(x0)], l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]; return { P, u, r: [-u[1], u[0]].map(v => v * (u[0] < 0 ? -1 : 1)), dai: l / M, V: (s, o) => [P[0] + (u[0] * s + RAO.r[0] * o) * M, P[1] + (u[1] * s + RAO.r[1] * o) * M] }; })();
const CONG = 9.9;   // bề rộng cổng, ở đầu tây hàng rào
function congRao(D) {
  const { b } = D; b.datKhung([RAO.P[0], HE, -RAO.P[1]], [RAO.u[0], 0, -RAO.u[1]], [RAO.r[0], 0, -RAO.r[1]], M); b.tangZ = null; const L = RAO.dai - CONG, k = Math.round(L / 2.7), da = ['bt_loang', '#5d5b56'];
  b.hop(0, L, 0, .4, -.36, 0, da, 'd'); b.hop(-.05, L, .4, .5, -.42, .06, ['bt_loang', '#4b4a47'], 'd');
  const cotSat = s => { for (const x of [-1, 1]) for (const o of [-1, 1]) b.hop(s + x * .14 - .02, s + x * .14 + .02, .5, 2.15, -.18 + o * .14 - .02, -.18 + o * .14 + .02, SAT, 'd'); for (const z of [.5, 1.02, 1.58, 2.1]) b.hop(s - .17, s + .17, z, z + .05, -.35, -.01, SAT, ''); for (const z of [.6, 1.12, 1.66]) for (const o of [-.03, -.33]) { D.thanh([s - .12, z], [s + .12, z + .42], .025, o - .01, o + .01, SAT); D.thanh([s + .12, z], [s - .12, z + .42], .025, o - .01, o + .01, SAT); }
    b.hop(s - .2, s + .2, 2.15, 2.2, -.38, .02, SAT, ''); for (const x of [-1, 1]) for (const o of [-1, 1]) b.hop(s + x * .1 - .015, s + x * .1 + .015, 2.2, 2.5, -.18 + o * .1 - .015, -.18 + o * .1 + .015, SAT, 'd'); b.hop(s - .085, s + .085, 2.22, 2.48, -.265, -.095, ['son', '#c9cbbd'], 'd'); D.tien(s, -.18, 2.5, [[.17, 0], [.15, .05], [.05, .17], [.03, .22], [.05, .27], [0, .36]], SAT, 4); };
  for (let i = 0; i <= k; i++) cotSat(.2 + (L - .5) * i / k);
  for (const z of [.62, 1.72]) b.hop(0, L, z, z + .045, -.2, -.155, SAT, 'd'); const n = Math.round(L / .135); for (let i = 0; i < n; i++) { const s = (i + .5) * L / n; b.hop(s - .011, s + .011, .5, 1.92, -.189, -.167, SAT, 'bdt'); D.tien(s, -.178, 1.92, [[.028, 0], [0, .11]], SAT, 3); }
  // cổng Tân Gô-tích xám : hai trụ lớn, hai trụ nhỏ, hai cửa phụ đầu nhọn, vòm bảng điện tử, thánh giá đen
  const X = [L + .3, L + 1.95, L + 7.75, L + CONG - .32], tru = (s, w, h) => { b.hop(s - w - .1, s + w + .1, 0, .16, -.28 - w - .1, -.28 + w + .1, XAM, 'd'); b.hop(s - w - .04, s + w + .04, .16, .9, -.28 - w - .04, -.28 + w + .04, XAM, 'd'); b.tam(s - w + .08, s + w - .08, .28, .78, -.28 + w + .045, XAM2); b.hop(s - w - .1, s + w + .1, .9, 1, -.28 - w - .1, -.28 + w + .1, XAM, ''); b.hop(s - w, s + w, 1, h - .55, -.28 - w, -.28 + w, XAM, 'dt'); b.hop(s - w - .07, s + w + .07, 2.3, 2.38, -.28 - w - .07, -.28 + w + .07, XAM2, '');
      b.hop(s - w - .09, s + w + .09, h - .62, h - .5, -.28 - w - .09, -.28 + w + .09, XAM2, ''); b.hop(s - w, s + w, h - .5, h, -.28 - w, -.28 + w, XAM, 'd'); D.tuong2(D.vom(s, h - .42, h - .2, w * .5, 6), -.28 + w + .008, ['son', '#d8dad6']); b.hop(s - w - .1, s + w + .1, h, h + .1, -.28 - w - .1, -.28 + w + .1, XAM2, ''); D.tien(s, -.28, h + .1, [[w * .85, 0], [w * .7, .12], [.05, .95], [.09, 1.0], [.04, 1.06]], ['son', '#9ba1a4'], 4); D.hoa(s, h + 1.12, -.28, .7, XAM); };
  tru(X[0], .25, 3.1); tru(X[1], .34, 3.75); tru(X[2], .34, 3.75); tru(X[3], .25, 3.1);
  for (const [p, q] of [[X[0] + .25, X[1] - .34], [X[2] + .34, X[3] - .25]]) { const c = (p + q) / 2, r = (q - p) / 2 - .04, V = [[p, 2.05], [c - r, 2.05], ...D.cung(c, 2.05, r, 10).reverse().slice(1, -1), [c + r, 2.05], [q, 2.05], [q, 3.0], [c, 3.75], [p, 3.0]]; D.tuong(V, [], -.1, XAM); D.tuong(V.map(([s, z]) => [s, z]), [], -.46, XAM); { const g = D.cung(c, 2.05, r, 10); for (let i = 0; i < 10; i++) b.mat([...g[i], -.1], [...g[i + 1], -.1], [...g[i + 1], -.46], [...g[i], -.46], XAM2); }
    D.thanh([q, 2.98], [c, 3.73], .12, -.56, .02, XAM2); D.thanh([c, 3.73], [p, 2.98], .12, -.56, .02, XAM2); b.hop(p, q, 0, .02, -.46, -.1, XAM, 'd');
    for (let i = 0; i < 9; i++) { const s = p + (q - p) * (i + .5) / 9; b.hop(s - .012, s + .012, .1, 1.95, -.3, -.27, SATX, 'd'); } for (const z of [.12, .7, 1.8]) b.hop(p, q, z, z + .05, -.31, -.26, SATX, ''); D.gia(c, 1.95, -.28, .42, SAT, .05); }
  { const s0 = X[1] + .3, s1 = X[2] - .3, c = (s0 + s1) / 2, R = 4.1, h = (s1 - s0) / 2, a = Math.asin(h / R), zc = 3.15 + .95 - R * 1 + .25, n = 14, g = r => D.cung(c, zc, r, n, Math.PI / 2 - a, Math.PI / 2 + a), I = g(R), O = g(R + .72);
    for (let i = 0; i < n; i++) for (const [o, d] of [[-.08, 1], [-.48, 0]]) { const q = [[...I[i], o], [...O[i], o], [...O[i + 1], o], [...I[i + 1], o]]; b.mat(...(d ? q : q.reverse()), d ? ['son', '#17181c'] : ['son', '#d7d9d6']); }
    for (let i = 0; i < n; i++) { b.mat([...I[i + 1], -.08], [...I[i], -.08], [...I[i], -.48], [...I[i + 1], -.48], XAM2); b.mat([...O[i], -.08], [...O[i + 1], -.08], [...O[i + 1], -.48], [...O[i], -.48], XAM2); } D.vanh(c, zc, R - .03, R + .05, -.5, -.04, XAM2, n, Math.PI / 2 - a, Math.PI / 2 + a); D.vanh(c, zc, R + .7, R + .8, -.5, -.04, XAM2, n, Math.PI / 2 - a, Math.PI / 2 + a);
    const bang = (t0, t1, chu, o, tr, nen, mau, led) => { const f = (t, r) => [c + Math.cos(t) * r, zc + Math.sin(t) * r]; const q = [f(t0, R + .1), f(t1, R + .1), f(t1, R + .64), f(t0, R + .64)].map(v => [...v, o]); b.viet(...(tr ? [q[1], q[0], q[3], q[2]] : q), { chu, nen, m: mau, ...(led ? { led: 1 } : { font: 'dam' }) }); };
    const P = Math.PI / 2; bang(P + a * .92, P + .13, 'Tháng Hoa', -.07, 0, '#0c0c0e', '#ff3a24', 1); bang(P - .13, P - a * .92, 'Dâng Mẹ', -.07, 0, '#0c0c0e', '#ff3a24', 1);
    bang(P + a * .9, P + .02, 'ANH EM ĐI', -.487, 1, '#d7d9d6', '#b98a1e'); bang(P - .02, P - a * .9, 'BÌNH AN', -.487, 1, '#d7d9d6', '#b98a1e');
    b.hop(c - .42, c + .42, zc + R + .02, zc + R + 1, -.52, -.03, ['son', '#23262e'], ''); D.gia(c, zc + R + .98, -.28, 1.15, ['son', '#2a2622'], .13);
    // hai cánh sắt xanh mở vào trong, chân bịt tôn
    for (const [s, e] of [[X[1] + .38, 1], [X[2] - .38, -1]]) { for (let i = 0; i < 17; i++) { const o = -.75 - i * .15; b.hop(s - .015, s + .015, .1, 2.45, o - .015, o + .015, SATX, 'd'); } for (const z of [.1, .85, 1.7, 2.35]) b.hop(s - .025, s + .025, z, z + .06, -3.25, -.6, SATX, ''); b.hop(s - .012, s + .012, .1, .85, -3.2, -.65, ['son', '#1c5743'], ''); b.hop(s - .03, s + .03, .05, 2.5, -.66, -.6, SATX, ''); b.hop(s - .03, s + .03, .05, 2.5, -3.28, -3.22, SATX, ''); } }
}

// ---------------- ĐỒ ĐẠC TRÊN VỈA HÈ trước nhà thờ (ảnh 2022, 2023, 2/2024) : s tính từ đầu đông hàng rào, o từ hàng rào ra phố
const LC = RAO.dai - CONG, DV = { gia: [LC - 5.6, 2.1], vien: [LC - 8.4, 2.3], cam: [LC - 3, 2.35], bien: [LC - 2.1, 2.35], tu: [LC - 1.25, 2], o: [LC - .55, .95], tay: [LC + CONG + 2.6, 2.2], cotTay: [LC + CONG + 1.5, .55] };
const CAY_GIA = () => { const [x, y] = RAO.V(...DV.gia), [X, Y] = RAO.V(...DV.tay); return [   // cây sấu già thân gần một mét, nghiêng ra phố ; cây nhỏ hơn nghiêng ở góc tây cổng
  { x, y, mau: 'sau', cao: 14, tan: 13.5, day: 1, nghieng: [1.5, 1.3], than: 1.3, R: .5, dai: 4.6, vo: [.62, .58, .55], la: [.92, .95, .9], xoay: 1.1 }, { x: X, y: Y, mau: 'sau', cao: 10.5, tan: 7.6, day: 1, nghieng: [-1.1, .7], than: 1.15, vo: [.7, .66, .62], la: [1, 1, .95], xoay: 2.6 }]; };
function doVia(D) {
  const { b } = D; b.datKhung([RAO.P[0], HE, -RAO.P[1]], [RAO.u[0], 0, -RAO.u[1]], [RAO.r[0], 0, -RAO.r[1]], M); b.tangZ = null; const X = ['son', '#8d9596'], X2 = ['son', '#747c7e'], VOI = ['s_loang', '#dcdad2'], DAT = ['bt_loang', '#6e5844'];
  // cột có tủ viễn thông xám cao trên đầu, tủ nhỏ phía dưới ; chân quét vôi trắng
  { const [s, o] = DV.vien; D.tien(s, o, 0, [[.185, 0], [.18, 1.15]], VOI, 12); b.hop(s - .2, s + .2, 4.3, 6.9, o + .16, o + .46, X, ''); b.hop(s - .16, s + .16, 4.4, 6.8, o + .46, o + .475, X2, ''); b.hop(s - .25, s + .25, 2.55, 3.75, o + .14, o + .42, X, ''); b.hop(s - .2, s + .2, 2.65, 3.65, o + .42, o + .435, X2, ''); for (const z of [2.7, 3.6, 4.5, 6.7]) b.hop(s - .19, s + .19, z, z + .05, o - .19, o + .2, SAT, ''); D.tien(s + .1, o + .2, 0, [[.03, 0], [.03, 2.6]], X2, 6); }
  { const [s, o] = DV.cam; D.tien(s, o, 0, [[.185, 0], [.18, .9]], VOI, 12); b.hop(s + .1, s + .38, 2.6, 3.3, o - .16, o + .16, ['son', '#6d6a61'], ''); b.hop(s + .05, s + 2.2, 4.62, 4.67, o - .025, o + .025, X, ''); D.tien(s + 2.15, o, 4.2, [[.02, 0], [.09, .06], [.1, .2], [.06, .3], [.03, .42]], ['son', '#e3e5e3'], 10); }   // hộp điện cũ, cần camera
  { const [s, o] = DV.bien; for (let i = 0; i < 9; i++) D.tien(s, o, i * .3, [[.045, 0], [.045, .3]], ['son', i & 1 ? '#e8e6df' : '#c4302a'], 8); b.mat([s - .06, 1.25, o - .36], [s - .06, 1.25, o + .36], [s - .06, 1.86, o], [s - .06, 1.86, o], ['son', '#e07a28']); b.mat([s + .06, 1.25, o + .36], [s + .06, 1.25, o - .36], [s + .06, 1.86, o], [s + .06, 1.86, o], ['son', '#e07a28']); }
  { const [s, o] = DV.o; b.hop(s - .5, s + .25, .1, .82, o - .3, o + .25, ['son', '#b5322a'], ''); b.hop(s - .54, s + .29, .82, .88, o - .34, o + .29, ['son', '#d9d5ca'], ''); for (const e of [-.4, .15]) b.hop(s + e - .03, s + e + .03, 0, .1, o - .25, o + .2, SAT, ''); }   // quầy hàng đỏ dưới ô xanh vàng
  // hố đất quanh gốc cây, viền gạch bông mặt nạ
  const ho = (s0, s1, o0, o1) => { b.mat([s0, .02, o1], [s1, .02, o1], [s1, .02, o0], [s0, .02, o0], DAT); const G = ['bt_loang', '#a39c8f']; b.hop(s0, s1, 0, .05, o0 - .08, o0, G, ''); for (const s of [s0, s1]) b.hop(s - .04, s + .04, 0, .05, o0, o1, G, ''); }; ho(LC - 9.4, LC - 3.9, 1.35, 2.92); for (const s of [20.3, 12.8, 5.2]) ho(s - .75, s + .75, 1.45, 2.92); ho(DV.tay[0] - .9, DV.tay[0] + .9, 1.35, 2.92);
  // biển đồng trên trụ cổng phía đông ; hai huy hiệu xanh tròn trên cánh cổng
  { const s = LC + 1.95; b.viet([s - .26, 1.35, .075], [s + .26, 1.35, .075], [s + .26, 1.75, .075], [s - .26, 1.75, .075], { chu: 'NHÀ THỜ HẢI DƯƠNG', nen: '#a98a45', m: '#3a2a12', font: 'co_chan' }); }
  for (const [s, e] of [[LC + 2.33, 1], [LC + 7.37, -1]]) for (const [r, m, d] of [[.36, '#d9dcd8', .03], [.31, '#2456a0', .036], [.07, '#e8e6df', .042]]) for (const k of [-1, 1]) { const q = i => [s + k * d, 1.32 + Math.sin(i * Math.PI / 8) * r, -1.95 + Math.cos(i * Math.PI / 8) * r * (r < .1 ? 2.6 : 1)]; for (let i = 1; i < 15; i++) b.mat(...(k > 0 ? [q(0), q(i + 1), q(i), q(i)] : [q(0), q(i), q(i + 1), q(i + 1)]), ['son', m]); }
}

// ---------------- NHÀ PHỤ : Sacristia, nhà hành lang vòm, nhà xứ, tường sân, hòn non bộ
const SAC = { a0: 29.6, a1: 34.4, n0: -RONG, n1: -15.6 }, HL = { a0: 25.1, a1: 33, n0: -15.6, n1: -44.4 }, XU = { a0: -59.3, a1: -46.8, n0: -9.2, n1: -31.6 };
function maiDoc(D, s0, s1, o0, o1, z, cao, m, hoi = VUA_XAM) { const { b } = D, g = (o0 + o1) / 2; b.mat([s0, z, o1], [s1, z, o1], [s1, z + cao, g], [s0, z + cao, g], m); b.mat([s1, z, o0], [s0, z, o0], [s0, z + cao, g], [s1, z + cao, g], m); b.mat([s1, z, o1], [s1, z, o0], [s1, z + cao, g], [s1, z + cao, g], hoi); b.mat([s0, z, o0], [s0, z, o1], [s0, z + cao, g], [s0, z + cao, g], hoi); }
function nhaPhu(D) {
  const { b } = D;
  { const w = SAC.n0 - SAC.n1, d = SAC.a1 - SAC.a0, m = ['s_den', '#b9bab6'], h = 4.7; khung(b, SAC.a0, SAC.n0, 'T'); D.tang(0, h);   // Sacristia : tường xám bốn trụ
    D.tuong([[0, 0], [w, 0], [w, h], [0, h]], [D.vom(3.7, .001, 2.2, .55, 8), [[5.6, 1], [6.6, 1], [6.6, 2], [5.6, 2]]], 0, m, .2); b.tam(3.15, 4.25, 0, 2.75, -.18, ['cua_go', '#7e3f2c']); b.tam(5.6, 6.6, 1, 2, -.15, ['cua_chop', '#7e3f2c']); D.vanh(3.7, 2.2, .55, .72, 0, .08, PHAO, 10); for (let i = 1; i < 8; i++) { const a = i * Math.PI / 8; D.thanh([3.7, 2.35], [3.7 + Math.cos(a) * .9, 2.35 + Math.sin(a) * .5], .04, 0, .05, PHAO); }
    for (const s of [.3, 2.35, 5.0, w - .3]) { b.hop(s - .22, s + .22, 0, h, 0, .16, VUA_XAM, 'bd'); b.hop(s - .26, s + .26, h, h + 1, -.3, .2, VUA_XAM, 'd'); D.tien(s, -.05, h + 1, [[.3, 0], [.22, .1], [.05, .42]], DAU, 4); }
    D.phao(0, w, 3.45, .02, .24, .2); D.phao(0, w, h, .02, .26, .24); b.tam(0, w, h, h + .75, -.05, m); b.hop(0, w, h + .75, h + .85, -.3, .05, MOC, ''); for (let i = 0; i < 22; i++) D.tuong2(D.vom(w * (i + .5) / 22, h + .15, h + .5, .08, 4), -.04, ['v_mocden', '#85837d']);
    b.viet([2.75, 3.62, .025], [4.65, 3.62, .025], [4.65, 3.92, .025], [2.75, 3.92, .025], { chu: 'SACRISTIA', nen: '#b4b5b1', m: '#4a4b4a', font: 'co_chan' });
    b.tam(0, w, 0, h, -d, m, null, .8); b.mat([w, 0, 0], [w, 0, -d], [w, h, -d], [w, h, 0], m); maiDoc(D, 0, w, -d, -.4, h + .3, 1.3, NGOI2); }
  { const w = HL.n0 - HL.n1, d = HL.a1 - HL.a0, m = ['s_nhe', '#a9b0b6'], m2 = ['son', '#c3c8cb'], h = 4.1, hien = 2.3, n = 11, k = w / n; khung(b, HL.a0, HL.n0, 'T'); D.tang(0, h);   // nhà hành lang vòm, sơn xanh xám
    const lo = Array.from({ length: n }, (_, i) => D.vom(k * (i + .5), .35, 2.35, k * .36, 10)); D.tuong([[0, .3], [w, .3], [w, h], [0, h]], lo, 0, m, .3); b.hop(0, w, 0, .3, -hien, .05, ['da', '#8f8d86'], 'bd');
    for (let i = 0; i < n; i++) { const c = k * (i + .5), r = k * .36; D.vanh(c, 2.35, r, r + .12, 0, .06, m2, 12); if (i !== 2 && i !== 5) { b.hop(c - r, c + r, 1.0, 1.1, -.2, -.05, m2, ''); for (let j = 0; j < 6; j++) D.tien(c - r + (j + .5) * r / 3, -.12, .32, [[.04, 0], [.08, .2], [.04, .4], [.05, .68]], m2, 5); } b.tam(c - .5, c + .5, .3, 2.5, -hien + .02, i % 2 ? ['cua_go', '#6a3526'] : KINH, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
    b.tam(0, w, .3, h, -hien, ['s_nhe', '#b7c2c9']); b.mat([0, h - .1, -hien], [w, h - .1, -hien], [w, h - .1, 0], [0, h - .1, 0], m2, null, .8); for (let i = 0; i <= n; i++) b.hop(k * i - .16 + (i ? 0 : .16) - (i === n ? .16 : 0), k * i + .16 + (i ? 0 : .16) - (i === n ? .16 : 0), 0, h, 0, .1, m2, 'bd');
    D.phao(0, w, h + .05, 0, .26, .3, m2); b.hop(0, w, h + .05, h + .17, -.25, .02, m2, 'd'); b.hop(0, w, h + .78, h + .9, -.28, .05, m2, ''); for (let i = 0; i < 88; i++) if (i % 8) D.tien(w * i / 88, -.12, h + .17, [[.05, 0], [.09, .18], [.045, .38], [.06, .61]], m2, 5); else b.hop(w * i / 88 - .14 + (i ? 0 : .14), w * i / 88 + .14 + (i ? 0 : .14), h + .05, h + .95, -.27, .05, m2, 'd');
    for (const i of [1, 3, 5, 7, 9]) D.tuong_nguoi(k * i, -.1, h + .95, .95, ['son', '#f2f2ee'], 1);
    b.mat([0, h + .06, 0], [w, h + .06, 0], [w, h + .06, -d], [0, h + .06, -d], ['be_tong', '#9c9a94']); maiDoc(D, 0, w, -d - .2, -1.7, h + .3, 2, ['n_cam', '#b9634a'], m); b.tam(0, w, 0, h + .3, -d, m, null, .8); b.mat([0, 0, -d], [0, 0, 0], [0, h, 0], [0, h, -d], m); b.mat([w, 0, 0], [w, 0, -d], [w, h, -d], [w, h, 0], m); }
  { const w = XU.n0 - XU.n1, d = XU.a1 - XU.a0, m = ['s_nhe', '#f0eee8'], m2 = ['son', '#f3f1ec'], dam = ['n_go', '#2f3a40'], T = 3.7, H = 7.2, C = 9.7; khung(b, XU.a1, XU.n1, 'D');   // nhà xứ trắng hai tầng, mái Mansart đen
    const c = Array.from({ length: 7 }, (_, i) => w * (i + .5) / 7), lo = []; c.forEach((s, i) => { if (i % 6 === 0) return lo.push(D.vom(s, 4.6, 5.7, .55, 8)); lo.push(D.vom(s, i === 3 ? .5 : .6, 2.1, .72, 10), D.vom(s, 4.2, 5.7, .72, 10)); }); D.tang(0, H); D.tuong([[0, 0], [w, 0], [w, H], [0, H]], lo, 0, m, .5);
    c.forEach((s, i) => { if (i % 6 === 0) { D.tuong2(D.vom(s, 4.6, 5.7, .55, 8), -.45, ['son', '#dfe2e2']); D.tuong_nguoi(s, -.05, 4.6, 1.5, ['son', i ? '#a8483e' : '#4a6c93']); b.tam(s - .75, s + .75, .8, 3, .02, ['d_hong', '#dcb596']); b.hop(s - .9, s + .9, 4.35, 4.6, 0, .4, m2, 'b'); return; } for (const z of [.55, 4.2]) { b.tam(s - .72, s + .72, z, z + 2.3, -.48, ['cua_go', '#4a2a22']); if (i !== 3) { b.hop(s - .72, s + .72, z + .62, z + .7, -.12, -.02, ['son', '#c9b27a'], ''); for (let j = 0; j < 8; j++) b.hop(s - .68 + j * .194 - .03, s - .68 + j * .194 + .03, z, z + .62, -.1, -.04, ['son', '#d8c690'], 'd'); } } });
    for (let i = 0; i <= 7; i++) b.hop(w * i / 7 - .2, w * i / 7 + .2, 0, H, 0, .15, m2, 'bd'); b.hop(0, w, 0, .5, 0, .2, ['da', '#6d716f'], 'bd'); D.phao(0, w, T + .1, 0, .3, .3, m2); D.phao(0, w, H, 0, .45, .5, m2);
    const V = [[w, 0, 0], [w, 0, -d], [0, 0, -d], [0, 0, 0]]; D.tang(0, H); for (let i = 0; i < 3; i++) b.mat([V[i][0], 0, V[i][2]], [V[i + 1][0], 0, V[i + 1][2]], [V[i + 1][0], H, V[i + 1][2]], [V[i][0], H, V[i][2]], m);
    const q = [[0, 0], [w, 0], [w, -d], [0, -d]], q2 = [[.9, -.9], [w - .9, -.9], [w - .9, -d + .9], [.9, -d + .9]]; q.forEach((p, i) => { const e = q[(i + 1) % 4], f = q2[(i + 1) % 4], g = q2[i]; b.mat([p[0], H, p[1]], [e[0], H, e[1]], [f[0], C, f[1]], [g[0], C, g[1]], dam); }); b.mat(...q2.map(([s, o]) => [s, C, o]), ['be_tong', '#8d8b86']); b.hop(.8, w - .8, C - .05, C + .1, -d + .8, -.8, ['son', '#e9e7e0'], 'dt');
    c.forEach((s, i) => { if (i === 3) return; b.hop(s - .72, s + .72, H, H + 1.55, -1.1, .05, m2, 'bd'); D.tuong2(D.vom(s, H + .15, H + 1.2, .42, 8), .06, ['son', '#6b2f2a']); D.vanh(s, H + 1.45, .6, .84, -.9, .14, m2, 10, .15, Math.PI - .15); D.tuong2(D.cung(s, H + 1.45, .7, 10), .04, m2); });
    b.hop(c[3] - 1.5, c[3] + 1.5, H, H + .7, -1, .15, m2, 'bd'); b.hop(c[3] - .75, c[3] + .75, H + .7, H + 2.4, -1, .1, m2, 'bd'); D.tuong2(D.vom(c[3], H + .85, H + 1.75, .42, 8), .11, ['son', '#9fb4c4']); D.vanh(c[3], H + 2.35, .5, .78, -.9, .16, m2, 12); D.tuong2(D.cung(c[3], H + 2.35, .6, 10), .1, m2); D.tuong_nguoi(c[3], .14, H + .86, 1.2); D.gia(c[3], H + 3.1, -.4, 1.5, m2, .14);
    { const s = c[3]; b.hop(s - 2.6, s + 2.6, 0, .17, 0, 3.4, ['da', '#777a78'], 'bd'); b.hop(s - 2.4, s + 2.4, .17, .34, 0, 3.05, ['da', '#777a78'], 'bd'); b.hop(s - 2.2, s + 2.2, .34, .5, 0, 2.7, ['da', '#777a78'], 'bd'); for (const e of [-1, 1]) for (const x of [1.25, 1.85]) for (const o of [2.35]) D.tien(s + e * x, o, .5, [[.24, 0], [.24, .3], [.16, .34], [.14, 2.6], [.22, 2.75], [.22, 2.9]], m2, 10); b.hop(s - 2.2, s + 2.2, 3.4, 3.85, 0, 2.65, m2, ''); b.hop(s - .95, s + .95, 3.85, 4.75, 2.3, 2.6, m2, 'd'); b.viet([s - .75, 3.95, 2.61], [s + .75, 3.95, 2.61], [s + .75, 4.6, 2.61], [s - .75, 4.6, 2.61], { chu: 'JHS', nen: '#f1efe9', m: '#c79a2c', font: 'co_chan' }); for (const e of [-1, 1]) { for (let j = 0; j < 5; j++) D.tien(s + e * (1.12 + j * .22), 2.5, 3.85, [[.06, 0], [.1, .2], [.05, .4], [.06, .6]], m2, 5); b.hop(s + Math.min(e * .95, e * 2.2), s + Math.max(e * .95, e * 2.2), 4.45, 4.55, 2.38, 2.62, m2, ''); } } }
  // tường gạch cuối sân phía nam
  { const L = 74; khung(b, 25.2, -44.6, 'B'); D.tang(0, 2.3); b.hop(0, L, 0, 2.2, -.2, 0, ['s_chan', '#c9c3b4'], 'd'); b.hop(0, L, 2.2, 2.32, -.28, .08, MOC, ''); for (let i = 0; i <= 22; i++) b.hop(i * 3.35 - .15, i * 3.35 + .15, 0, 2.5, -.25, .06, ['s_chan', '#c1bbac'], 'd'); }
  // hòn non bộ xanh rêu có cây bê tông nhiều tầng, bệ đá ba bậc
  { khung(b, 8, -34, 'B'); let h = 5; const R = () => (h = h * 16807 % 2147483647) / 2147483647, da = (s, o, r, z) => { const n = 9, P = [[1, 0], [.92, .18], [.8, .4], [.62, .62], [.4, .82], [.16, 1]].map(([k, t]) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = r * k * (.78 + R() * .45); return [s + Math.sin(a) * q, z * t * (.94 + R() * .12) + (t ? .3 : 0), o + Math.cos(a) * q]; })); for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n; b.mat(P[j][i], P[j][e], P[j + 1][e], P[j + 1][i], [j % 2 ? 'v_reuxanh' : 'bt_loang', ['#6f8374', '#7b8b80', '#5f7467'][(i + j) % 3]]); } for (let i = 0; i < n; i++) b.mat(P[5][i], P[5][(i + 1) % n], [s, z + .35, o], [s, z + .35, o], ['bt_loang', '#7f9084']); };
    for (let i = 0; i < 3; i++) b.hop(-5 + i * .35, 5 - i * .35, i * .16, .16 + i * .16, -3 + i * .2, 3 - i * .35, ['da', '#8a8c88'], 'd'); da(-2.6, -.3, 1.5, 4.1); da(-1.1, .5, .9, 2.4); da(2.7, -.4, 1.7, 4.6); da(1.4, .8, .8, 1.9); const g = ['bt_loang', '#5b5148']; D.tien(.2, -.6, .4, [[.4, 0], [.24, .8], [.2, 3], [.13, 5], [.05, 6.6]], g, 7); for (const [s, o, z, r] of [[.9, -.4, 2.3, .8], [-.5, -.7, 3.4, .75], [.8, -.9, 4.3, .65], [.1, -.3, 5.2, .5]]) { D.tien(s, o, z, [[.1, -.35], [r, 0], [r * .9, .16], [0, .28]], g, 9); D.thanh([.2, z - .7], [s, z - .1], .14, -.68, -.52, g); } }
  // nhà mái ngói phía tây sân (một phần dãy sau Trần Hưng Đạo)
  { const p = ve([-11190, -12590]), g = map(p[0], p[1]); khung(b, p[0], p[1], 'D'); D.tang(0, 7); const w = 24, d = 7; b.tam(-w / 2, w / 2, 0, 6.6, d / 2, ['s_mua', '#d9cfae']); for (const [s, e] of [[-w / 2, 0], [w / 2, 1]]) { const P = [[s, 0, d / 2], [s, 0, -d / 2], [s, 6.6, -d / 2], [s, 6.6, d / 2]]; b.mat(...(e ? P : [P[1], P[0], P[3], P[2]]), ['s_mua', '#d9cfae']); } b.tam(-w / 2, w / 2, 0, 6.6, -d / 2, ['s_mua', '#cfc6a8'], null, .7); maiDoc(D, -w / 2 - .3, w / 2 + .3, -d / 2 - .4, d / 2 + .4, 6.55, 2, ['n_tay', '#8f4a38'], ['s_mua', '#d9cfae']); for (let i = 0; i < 6; i++) for (const z of [1, 4.2]) b.tam(-w / 2 + 2 + i * 4 - .55, -w / 2 + 2 + i * 4 + .55, z, z + 1.5, d / 2 + .02, ['cua_chop', '#4f6b5a']); }
}

// ---------------- SÂN : gạch vân quạt 40 cm (vẽ bằng canvas)
const SAN = [[[-9640, pho(-9640) - 4], [-8080, pho(-8080) - 4], [-8080, -13500], [-8560, -14880], [-9640, -14800]], [[-9640, pho(-9640) - 4], [-9640, -14800], [-11990, -14600], [-11960, -13140], [-11030, -13040], [-10900, -12420]]];
function gachSan(maxAniso) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); let h = 11; const R = () => (h = h * 16807 % 2147483647) / 2147483647; g.fillStyle = '#77756f'; g.fillRect(0, 0, S, S); const n = 4, w = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 168 + R() * 22 | 0; g.save(); g.beginPath(); g.rect(i * w + 2, j * w + 2, w - 4, w - 4); g.clip(); g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.fillRect(i * w, j * w, w, w); g.strokeStyle = 'rgba(70,68,62,.34)'; g.lineWidth = 2; const [x, y] = [[0, 0], [1, 0], [1, 1], [0, 1]][(i + j * 3) % 4]; for (let r = 1; r < 8; r++) { g.beginPath(); g.arc((i + x) * w, (j + y) * w, r * w / 5.6, 0, 7); g.stroke(); } for (let k = 0; k < 12; k++) { const a = k * .2618 * 2; g.beginPath(); g.moveTo((i + x) * w, (j + y) * w); g.lineTo((i + x) * w + Math.cos(a) * w * 1.5, (j + y) * w + Math.sin(a) * w * 1.5); g.globalAlpha = .4; g.stroke(); g.globalAlpha = 1; } g.restore(); }
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${R() * .1})`; g.fillRect(R() * S, R() * S, 2, 2); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, maxAniso); return t;
}

// ================= NỐI VÀO THÀNH PHỐ =================
// bỏ nhà tạm đứng chỗ nhà thờ, khối thô trong sân, cây khảo sát cũ mọc giữa sân ; dãy phố ngay trước cổng dời cho sát trụ cổng
const BO_MA = new Set(['THD_NTH', 'THD_CQ1', 'THD_CQ2']), BO_KHOI = ['3XDTV6', 'R7QQFB', 'KQ9VDF', 'U568QY', 'F89DRN', 'ZUZDSD', 'DBMN2A', 'QPR64W', 'REBECN'];
let KHOI_DOC = [];
export function sua(DO, V, COT) {
  // lối xe trải nhựa vào cổng, gờ uốn hai bên
  KHOI_DOC = moLoiXe(V, cungGo(RAO.V(LC - 1, 3.2), RAO.V(LC + 1.4, 3.2), RAO.V(LC + 1.4, -.12)), cungGo(RAO.V(LC + 11, 3.18), RAO.V(LC + 8.5, 3.18), RAO.V(LC + 8.5, -.12)));
  // cây trên vỉa hè : bỏ hai cây đứng giữa cổng, ba cây trẻ trước nhà thờ dời theo ảnh ; hai cây già dựng riêng ở CAY_GIA
  { const S = c => ((c[0] - RAO.P[0]) * RAO.u[0] + (c[1] - RAO.P[1]) * RAO.u[1]) / M, H = c => ((c[0] - RAO.P[0]) * RAO.r[0] + (c[1] - RAO.P[1]) * RAO.r[1]) / M; V.that = (V.that || []).filter(c => !(S(c) > 28 && S(c) < 47.5 && H(c) > 0 && H(c) < 4)); V.cay = V.cay.filter(c => !(S(c) > 28 && S(c) < 47.5 && H(c) > 0 && H(c) < 4));
    const ds = V.that.filter(c => S(c) > 0 && S(c) < 28 && H(c) > 0 && H(c) < 4).sort((a, c) => S(c) - S(a)); [[20.3, 8.2, 5.4], [12.8, 7.6, 5.6], [5.2, 9.4, 7]].forEach(([s, cao, tan], i) => { if (ds[i]) { [ds[i][0], ds[i][1]] = RAO.V(s, 2.25); ds[i][3] = cao; ds[i][6] = tan; } }); }
  if (COT) { const C = COT.cot, r = RAO.r.map(v => +v.toFixed(3)), dat = (k, v, q, h = r) => C.push([k, ...RAO.V(...v).map(Math.round), ...h, ...(q ? [q] : [])]) - 1, gan = (k, x, y) => C.findIndex(c => c[0] === k && Math.hypot(c[1] - x, c[2] - y) < 60);   // chỉ dời tại chỗ hoặc thêm cuối bảng : dây điện gọi cột theo số thứ tự
    const a = gan('cot_den', -9553, -12072), z = gan('bon_hoa', -9423, -12125), d = COT.day.findIndex(e => e[0] === a && C[e[1]][0] === 'cot_vuong'); if (a >= 0) [C[a][1], C[a][2]] = RAO.V(...DV.cotTay).map(Math.round); if (z >= 0) [C[z][1], C[z][2]] = RAO.V(LC + CONG + 5, 2.4).map(Math.round);
    const p = dat('cot_tron', DV.cam, { hop: 0 }), q = dat('cot_tron', DV.vien, { hop: 0 }); if (d >= 0) { const b = COT.day[d][1]; COT.day[d][1] = p; COT.day.push([p, q, 'cap'], [q, b, 'cap']); }
    dat('bien_cam_do', DV.bien); dat('tu_nho', DV.tu); dat('o_cho', DV.o, { mau: 4 }); }
  DO.da = DO.da.filter(e => !BO_MA.has(e.ma)); DO.bo.push(...BO_KHOI);
  const trong = ([x, y]) => { const [a, n] = ve([x, y]); return a > -3 && a < DAI + 1 && Math.abs(n) < RONG + 8 && y < pho(x) - 20; }; V.that = (V.that || []).filter(c => !trong(c)); V.cay = V.cay.filter(c => !trong(c));
  V.that.push([-10850, -13400, 'sau', 8.5, 8, 2], [-11180, -13900, 'sau', 7.5, 6, 2], [-10720, -13930, 'bang_lang', 6.5, 5, 1], [-10430, -14250, 'sau', 7, 6, 2], [-8860, -13800, 'bang_dai_loan', 6, 3, 1], [-8880, -14180, 'bang_dai_loan', 6.5, 3.2, 1], [-10480, -12560, 'sau', 7, 6, 2]);
  for (const c of V.that) if (c[1] < pho(c[0]) + 260 && c[1] > pho(c[0]) && c[0] > -9100 && c[0] < -8150) { c[4] = c[6] || 6.2; c[5] = 1; }   // hàng cây trẻ, tán thưa trước nhà thờ (ảnh 2/2024) : phải nhìn thấy nhà thờ qua tán
}
export function khoi() {
  const K = [], lt = (a0, a1, n0, n1, z0, z1) => K.push(langTru({ p: [map(a0, n0), map(a1, n0), map(a1, n1), map(a0, n1)], z: [HE + z0 * M, HE + z1 * M] })), rao = (s0, s1, o0, o1, z1, z0 = -1) => K.push(langTru({ p: [RAO.V(s0, o0), RAO.V(s1, o0), RAO.V(s1, o1), RAO.V(s0, o1)], z: [HE + z0 * M, HE + z1 * M] }));
  K.push(...KHOI_DOC); for (const [v, r] of [[DV.gia, .55], [DV.tay, .25]]) rao(v[0] - r, v[0] + r, v[1] - r, v[1] + r, 2.6); { const [s, o] = DV.o; rao(s - .5, s + .25, o - .3, o + .25, .88); }
  for (const p of SAN) K.push(langTru({ p, z: [-50, HE] }));
  lt(0, DAI, -RONG, RONG, -1, 5.6); lt(.8, DAI, -GIUA, GIUA, 5, 8); lt(.8, DAI, -GIUA * .6, GIUA * .6, 8, 9); lt(.8, DAI, -GIUA * .25, GIUA * .25, 9, NOC); lt(0, .85, -5.7, 5.7, 5, 8.2); lt(0, .85, -4.2, 4.2, 8, 11.5); lt(0, .85, -2, 2, 11, 13); lt(30, 34.2, -5.7, -1.5, 5, 16);
  for (const a of KHOANG.slice(1)) for (const e of [-1, 1]) lt(a - .3, a + .3, e * RONG, e * (RONG + .7), -1, 5);
  for (const s of [1.8, 3.73, 5.3, 7.88]) for (const e of [-1, 1]) lt(-.32, 0, e * s - .4, e * s + .4, -1, 4);
  const L = RAO.dai - CONG; rao(0, L, -.36, 0, 2.1); for (const [s, w] of [[.3, .33], [1.95, .42], [7.75, .42], [CONG - .32, .33]]) rao(L + s - w, L + s + w, -.28 - w, -.28 + w, 4.5); rao(L + .5, L + 1.6, -.46, -.1, 4); rao(L + 8.1, L + CONG - .5, -.46, -.1, 4); rao(L + 2.3, L + 7.4, -.5, -.05, 5.2, 3.6); for (const s of [2.33, 7.37]) rao(L + s - .04, L + s + .04, -3.3, -.6, 2.5);
  lt(SAC.a0, SAC.a1, SAC.n1, SAC.n0, -1, 6); lt(HL.a0 + 2.3, HL.a1, HL.n1, HL.n0, -1, 6); lt(HL.a0 - .05, HL.a0 + 2.3, HL.n1, HL.n0, -1, .3); { const k = (HL.n0 - HL.n1) / 11; for (let i = 0; i <= 11; i++) lt(HL.a0, HL.a0 + .3, HL.n0 - k * i - k * .14, HL.n0 - k * i + k * .14, 0, 4.1); for (let i = 0; i < 11; i++) if (i !== 2 && i !== 5) lt(HL.a0, HL.a0 + .2, HL.n0 - k * i - k, HL.n0 - k * i, 0, 1.1); lt(HL.a0, HL.a0 + 2.3, HL.n1, HL.n0, 3.9, 5); }
  lt(XU.a0, XU.a1, XU.n1, XU.n0, -1, 9.7); { const c = (XU.n0 + XU.n1) / 2; lt(XU.a1, XU.a1 + 2.7, c - 2.2, c + 2.2, -1, .5); lt(XU.a1, XU.a1 + 2.65, c - 2.2, c + 2.2, 3.4, 4.6); for (const e of [-1, 1]) lt(XU.a1 + 2.1, XU.a1 + 2.6, c + e * 1.55 - .5, c + e * 1.55 + .5, 0, 3.4); }
  lt(-49, 25.2, -44.8, -44.6, -1, 2.4); lt(3, 13, -37, -31, -1, .48); for (const [s, r] of [[2.6, 1.3], [-2.7, 1.4], [-.2, .4]]) lt(8 + s - r, 8 + s + r, -34 - r, -34 + r, 0, 4);
  { const p = ve([-11190, -12590]); lt(p[0] - 3.5, p[0] + 3.5, p[1] - 12, p[1] + 12, -1, 8); } { const [a, n] = ve(RAO.P); lt(a - .1, a + .1, RONG, n, -1, 2.2); }
  return K;
}
export function dung({ V, sang, vN, vl, them, maxAniso }) {
  AN = chieuAnh({ sang, them }, new URL('./anh/nha_tho.webp', import.meta.url).href, 2814, 1977); const B = moKhoi(sang), D = dungCu(B); matTien(D); suon(D, 1); suon(D, -1); matDong(D); thap(D); const m1 = luoiNha(B.xong(), vN); m1.name = 'nha_tho'; them(m1); AN.dong('nha_tho_anh');
  const B2 = moKhoi(sang), D2 = dungCu(B2); congRao(D2); doVia(D2); nhaPhu(D2); dungCayGia(V, CAY_GIA(), { vl, them, maxAniso });
  { const [a, n] = ve(RAO.P); khung(B2, a, n, 'D'); D2.tang(0, 2.3); B2.hop(-(n - RONG), 0, 0, 2.1, -.15, .15, ['s_reu', '#b5b0a2'], 'd'); }   // bức tường ngắn nối góc đông bắc nhà thờ với hàng rào
  const m2 = luoiNha(B2.xong(), vN); m2.name = 'nha_tho_san'; them(m2);
  const P = [], U = []; for (const p of SAN) for (let i = 1; i + 1 < p.length; i++) { let q = [p[0], p[i], p[i + 1]]; if ((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0) q = [q[0], q[2], q[1]]; for (const [x, y] of q) { P.push(x, HE + .3, -y); const [a, n] = ve([x, y]); U.push(a / 1.6, n / 1.6); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.computeBoundingSphere(); const m3 = new THREE.Mesh(g, vl(new THREE.MeshBasicMaterial({ map: gachSan(maxAniso) }), 1)); m3.name = 'san_nha_tho'; them(m3);
  return { chu: [...B.chu, ...B2.chu], tam: (m1.geometry.index.count + m2.geometry.index.count) / 3 };
}
export const THU = { map, ve, RAO, SAN };
// chỗ đã vẽ hố đất quanh gốc cây ở dungCu : goc_cay.js không vẽ chồng
export const HO_CAY = [[LC - 7, 2.1, 160], [20.3, 2.2, 50], [12.8, 2.2, 50], [5.2, 2.2, 50], [DV.tay[0], 2.2, 50]].map(([s, o, r]) => [...RAO.V(s, o), r]);
