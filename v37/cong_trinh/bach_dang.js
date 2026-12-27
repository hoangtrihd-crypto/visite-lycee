// Đường Bạch Đằng (27/12/2026) : nhà lớn dựng riêng và đồ đạc bờ hồ ; nhà ống ở nha/bach_dang.json, khối trụ sở còn lại ở quy_hoach_so_do.js (phố BD).
// Từ Thanh Niên về tây : nhà trắng kiểu Pháp sau đảo tam giác, văn phòng kính của tỉnh sau vườn, Nhà khách Bạch Đằng (đế hai tầng, tháp chín tầng), Viettel, nhà năm tầng hai chóp, ACB, tường tranh, tháp nan gỗ có đĩa rồng.
// Mái trên ảnh vệ tinh trừ độ ngả ; mặt nhà : Street View 6/2025. Toạ độ [d, o] theo tim phố, o = mét, âm = dãy nhà (bắc), dương = bờ hồ.
// Đoán : hai tòa sau vườn (chỉ thấy từ xa qua cổng), mặt sau, hình trong tranh chỉ là mảng màu.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { congCu } from './cong_cu.js';
import { TRUC } from './quy_hoach_so_do.js';
const M = 39.37, T = TRUC.BD;
const tim = d => { let i = 0; while (i < T.length - 2 && T[i + 1][2] <= d) i++; const [a, b] = [T[i], T[i + 1]], k = (d - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const W = (d, o) => { const [x, y] = tim(d), A = tim(d - 60), B = tim(d + 60), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [x - (B[1] - A[1]) / l * o * M, y + (B[0] - A[0]) / l * o * M]; };
// [đầu trái, đầu phải khi đứng ngoài phố nhìn vào, sâu, cao]
const NHA = { phap: [[3331, -26], [2009, -31], 11.5, 16.5], tinh: [[11100, -60], [8950, -60], 16, 19], tinh2: [[11400, -61], [11110, -61], 15, 20], de: [[13260, -14.5], [11770, -14.5], 17.5, 9], thap: [[13260, -17], [12060, -17], 14, 32], viettel: [[19570, -16.6], [18975, -16.6], 18, 33], cu: [[20250, -18.5], [19720, -18.5], 21, 17.5], acb: [[20840, -17.7], [20270, -17.7], 21, 21.5], ton: [[7290, -20], [6850, -20], 12, 5] };
const KIOT = [[7700, 7600, -13.2], [9245, 9130, -13], [11415, 11310, -13]], TRANH = [[[23930, -10.3], [23601, -10.1]], [[23601, -10.1], [23505, -10.4]], [[23405, -10.7], [23154, -11.2]]];
const PANO = [7070, 7140, 7935, 8175, 8390, 8610, 9060, 9760, 9940, 10225, 10480, 10690, 10960, 11230];
const BIEN3 = [1230, 19], GHE = [4500, 6440, 9860, 14290, 16900, 17380, 18080, 21820, 30720, 32750, 36350, 38170, 39190, 40480, 42210], DEN = [2700, 4480, 4640, 5010, 5610, 6760, 7520, 8940, 9440, 11190, 12000, 13010, 14030, 15070, 16330, 17640, 18460, 19700, 21380, 22310, 23350, 23710, 25160, 30040, 31640, 32540, 34670, 37000, 39510, 40920, 42380, 43180];
const khoiNha = ([A, B, s, h]) => { const [P, Q] = [W(...A), W(...B)], l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = -(Q[1] - P[1]) / l * s * M, v = (Q[0] - P[0]) / l * s * M; return [[P, Q, [Q[0] + u, Q[1] + v], [P[0] + u, P[1] + v]], -1, h]; };
const vuong = (d, o, r) => [W(d - r, o - r / M), W(d + r, o - r / M), W(d + r, o + r / M), W(d - r, o + r / M)].reverse();
export function chuanBi() {
  const K = [...Object.values(NHA).map(khoiNha), ...KIOT.map(([a, b, o]) => khoiNha([[a, o], [b, o], 2, 3])), ...TRANH.map(([a, b]) => khoiNha([a, b, .25, 2.4])), [vuong(...BIEN3, 26), -1, 14], [vuong(5200, 11.5, 8), -1, 6], ...GHE.map(d => [vuong(d, 11.6, 14), -.5, .5])];
  return K.map(([p, z0, z1]) => langTru({ p, z: [HE + z0 * M, HE + z1 * M] }));
}
export function dung({ sang, vN, them }) {
  const C = congCu({ W, sang, vN, them }), { khung, luu, tra, xoay, son, bong, chuV, bienHop, mat, maiBon, maiBang, nha } = C; let b, D; const mo = () => { [b, D] = C.mo(); };
  const quay = (P, Q, sau, f) => { const w = khung(P, Q), K = luu(); [0, 1, 2, 3].forEach(i => { tra(K); f(i, xoay(i, w, sau)); }); tra(K); return w; };
  const hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  // ô cửa đỉnh tròn : khuôn, kính, phào ; hình phẳng đặt trước tường
  const vom = (s, z0, r, h, kinh, vien, o = .05) => { const cung = (R, y) => { const P = [[s - R, z0, y], [s + R, z0, y], ...D.cung(s, z0 + h - r, R, 8).map(q => [...q, y])]; return P; }; D.tamGiac(cung(r + .16, o - .02), vien); D.tamGiac(cung(r, o), kinh); b.hop(s - .03, s + .03, z0, z0 + h - .05, o, o + .04, vien, 'b'); b.hop(s - r, s + r, z0 + h - r - .04, z0 + h - r + .04, o, o + .04, vien, 'b'); };
  const co = (s, o, z) => { D.tien(s, o, 0, [[.04, 0], [.03, z + 1.3]], son('#d8dadc'), 6); hai([[s, z + .1, o], [s + 1.5, z - .05, o + .15], [s + 1.5, z + .95, o + .15], [s, z + 1.1, o]], son('#d0221a')); };

  // ================ nhà trắng kiểu Pháp : cửa vòm cao, trụ áp tường, tầng mái dốc cửa tròn
  mo();
  { const X = ['s_nhe', '#f1f0ea'], V = son('#f8f7f2'), KI = ['kinh_o', '#e4e4de', '#34464e'], [P, Q, sau] = NHA.phap, zs = [0, 5.4, 9.4, 12.6]; b.tangZ = [0, 12.6];
    const w = quay(P, Q, sau, (i, l) => {
      b.tam(0, l, 0, 12.6, 0, X); const n = Math.round(l / 3.7), c = l / n;
      for (let j = 0; j <= n; j++) { const x = Math.min(l - .28, Math.max(.28, c * j)); b.hop(x - .28, x + .28, .9, 12.2, 0, .16, V, 'b'); b.hop(x - .38, x + .38, 0, .9, 0, .26, V, 'dt'); b.hop(x - .4, x + .4, 11.8, 12.2, 0, .28, V, ''); }
      for (let j = 0; j < n; j++) { if (!i && j === n >> 1) continue; const x = c * (j + .5); vom(x, .9, .85, 3.8, KI, V); b.tam(x - .7, x + .7, 6, 8.4, .05, KI); b.hop(x - .85, x + .85, 8.4, 8.6, 0, .24, V, ''); vom(x, 9.8, .62, 1.9, KI, V); b.hop(x - .95, x + .95, 5.4, 5.55, 0, .55, V, ''); for (let q = -4; q <= 4; q++) b.hop(x + q * .2 - .05, x + q * .2 + .05, 5.55, 6.15, .4, .5, V, 'td'); b.hop(x - .95, x + .95, 6.15, 6.25, .36, .54, V, ''); }
      for (const z of [5.1, 9.2]) b.hop(0, l, z, z + .22, 0, .22, V, ''); b.hop(-.45, l + .45, 12.2, 12.6, 0, .55, V, '');
    }), K = luu(), x = w * .5;
    // khối cửa giữa nhô ra, trán tam giác
    b.hop(x - 3.1, x + 3.1, 0, 12.6, 0, 1.1, X, 'dt'); for (const s of [-2.7, -1.6, 1.6, 2.7]) D.tien(x + s, 1.45, .3, [[.3, 0], [.24, .3], [.21, 8.4], [.3, 8.7]], V, 10); b.hop(x - 3.2, x + 3.2, 0, .3, 1.1, 2, son('#c8c4b8'), ''); b.hop(x - 3.2, x + 3.2, 9, 9.6, 1.1, 1.85, V, '');
    vom(x, .3, 1.15, 5.2, ['kinh_o', '#6a4a30', '#2a3438'], V, 1.15); vom(x, 6, .9, 2.8, KI, V, 1.15); vom(x, 9.8, .9, 2.2, KI, V, 1.15); b.mat([x - 3.4, 12.6, 1.4], [x + 3.4, 12.6, 1.4], [x, 14.9, 1.4], [x, 14.9, 1.4], X); for (const s of [-1, 1]) { const A = [x + s * 3.5, 12.55, 1.5], B = [x, 15.05, 1.5], C1 = [x, 15.05, -3], E = [x + s * 3.5, 12.55, -3]; b.mat(...(s < 0 ? [A, B, C1, E] : [E, C1, B, A]), ['n_do', '#a84a38']); } b.hop(x - 3.6, x + 3.6, 12.4, 12.65, 1.1, 1.6, V, '');
    // tầng mái : tường dốc xám, cửa tròn
    { const a = .5, h = 15.2, i = 1.4; for (let q = 0; q < 4; q++) { tra(K); const l = xoay(q, w, sau); b.mat([a, 12.6, -a], [l - a, 12.6, -a], [l - i, h, -i], [i, h, -i], ['n_da', '#6c7074']); const n = Math.round(l / 3.7), c = l / n; for (let j = 0; j < n; j++) { const s = c * (j + .5); if (!q && Math.abs(s - x) < 3.6) continue; b.hop(s - .6, s + .6, 12.7, 14.4, -1.4, -.45, V, ''); D.tamGiac(D.cung(s, 13.6, .42, 8).concat(D.cung(s, 13.6, -.42, 8)).map(e => [...e, -.42]), KI); } } tra(K); b.goc = b.goc.map((v, e) => v + (b.rs[e] * 1.4 - b.ro[e] * 1.4) * M); maiBon(w - 2.8, sau - 2.8, h, 1.6, ['n_do', '#a84a38'], .15); tra(K); }
  }
  C.dong('bd_phap');

  // ================ văn phòng của tỉnh : dải kính trắng năm tầng, khối thang đặc
  mo();
  { const [P, Q, sau] = NHA.tinh, X = ['s_nhe', '#eef0ee'], V = son('#f6f6f2'), [w, z] = nha(P, Q, sau, [4, 3.6, 3.6, 3.6, 3.6], [['dai'], ['cua'], ['cua'], ['cua']], { m: X, vien: V, kinh: '#3a5a6c', khungC: '#dfe6e8' }); for (let i = 0; i <= 12; i++) b.hop(w * i / 12 - .15, w * i / 12 + .15, 0, z, 0, .3, V, 'b'); maiBon(w, sau, z, 2.2, ['t_song', '#8a9094'], .6); b.hop(w / 2 - 5, w / 2 + 5, 3.8, 4.3, 0, 4, V, ''); for (const s of [-4.6, 4.6]) b.hop(w / 2 + s - .25, w / 2 + s + .25, 0, 3.8, 3.4, 3.9, V, 'dt'); }
  { const [P, Q, sau, h] = NHA.tinh2, X = ['s_nhe', '#dccca8']; const w = quay(P, Q, sau, (i, l) => { b.tangZ = [0, h]; b.tam(0, l, 0, h, 0, X); if (!i) for (let k = 0; k < 5; k++) b.tam(l * .38, l * .62, 1.2 + k * 3.7, 3.6 + k * 3.7, .03, ['kinh_o', '#e4e0d4', '#3a5260']); }); maiBang(w, sau, h, X); }
  // nhà một tầng cửa cuốn, diềm bê tông rêu
  { const [P, Q, sau, h] = NHA.ton, X = ['s_mua', '#dcbc70'], [w] = nha(P, Q, sau, [h - 1.4], [['dac'], ['dac'], ['dac'], ['dac']], { m: X }); for (let i = 0; i < 3; i++) b.tam(.5 + i * (w - .4) / 3, (i + 1) * (w - .4) / 3, .1, 2.9, .03, ['cuon', '#b0b4b4']); b.hop(-.3, w + .3, 3.35, 3.6, 0, .7, son('#a8a498'), ''); quay(P, Q, sau, (i, l) => { b.tangZ = [h - 1.4, h]; b.hop(-.05, l + .05, h - 1.4, h, -.1, .12, ['bt_loang', '#8c8468'], ''); }); b.tangZ = null; maiBon(w - .4, sau - .4, h - .5, 2, ['n_do', '#a84a38'], 0); }
  // chòi kính đen ở ba cổng
  for (const [a, e, o] of KIOT) { const w = khung([a, o], [e, o]), K = luu(); b.hop(0, w, 0, .25, -2, 0, son('#a8a69e'), ''); b.hop(.08, w - .08, .25, 2.7, -1.92, -.08, ['kinh_o', '#3a4044', '#1c2a34'], ''); b.hop(-.15, w + .15, 2.7, 3.05, -2.15, .2, son('#8c908e'), ''); for (const s of [.08, w - .08]) b.hop(s - .08, s + .08, .25, 2.7, -.16, 0, son('#8c908e'), ''); tra(K); }
  C.dong('bd_tinh');

  // ================ Nhà khách Bạch Đằng
  mo();
  { const [P, Q, sau] = NHA.de, X = ['s_nhe', '#e0c898'], V = son('#ead8b4'), KI = ['kinh_o', '#2e2a26', '#25333a'], DA = ['da_che', '#6a5a50'], w = quay(P, Q, sau, (i, l) => {
      b.tangZ = [0, 9]; b.tam(0, l, 0, 9, 0, X); const n = Math.max(3, Math.round(l / 3.8)), c = l / n; b.hop(0, l, 0, .75, 0, .1, DA, '');
      for (let j = 0; j <= n; j++) { const x = Math.min(l - .35, Math.max(.35, c * j)); b.hop(x - .35, x + .35, .75, 8.2, 0, .22, X, 'b'); b.hop(x - .42, x + .42, 0, .95, 0, .32, DA, 'dt'); b.hop(x - .46, x + .46, 7.8, 8.2, 0, .34, V, ''); }
      for (let j = 0; j < n; j++) { const x = c * (j + .5); b.tam(x - 1.05, x + 1.05, .15, 3.4, .04, KI); for (const s of [-1.05, 0, 1.05]) b.hop(x + s - .04, x + s + .04, .15, 3.4, .04, .1, son('#3a322c'), 'b'); b.hop(x - 1.2, x + 1.2, 3.5, 3.62, 0, .8, son('#4a4540'), ''); vom(x, 4.9, .92, 2.7, KI, V); }
      b.hop(0, l, 4.2, 4.45, 0, .3, V, ''); b.hop(-.6, l + .6, 8.2, 8.55, 0, .7, V, ''); b.hop(-.45, l + .45, 8.55, 9, 0, .5, X, '');
    }); bong(9, ['bt_loang', '#b0aca0'], 0, w, -sau, 0); bienHop(w / 2 - 6, w / 2 + 6, 3.7, 4.85, .5, 'NHÀ KHÁCH BẠCH ĐẰNG', '#5a3a2c', '#f4ead4'); }
  { const [P, Q, sau] = NHA.thap, X = ['s_nhe', '#eef0ee'], V = son('#fafaf6'), [w, z] = nha(P, Q, sau, [8.8, ...Array(7).fill(3.3)], [['dac', 'cua'], ['dac', 'cua'], ['dac', 'cua'], ['dac', 'cua']], { m: X, vien: V, nhip: 3.4, khungC: '#f0f0ec', kinh: '#38505c' }); quay(P, Q, sau, (i, l) => { const n = Math.round(l / 6.8); for (let j = 0; j <= n; j++) { const x = Math.min(l - .3, Math.max(.3, l * j / n)); b.hop(x - .3, x + .3, 8.8, z, 0, .3, V, 'b'); } b.hop(-.7, l + .7, z - .4, z, 0, .8, V, ''); }); maiBon(w, sau, z, 3.2, ['n_da', '#7e8a92'], .7); }
  C.dong('bd_nha_khach');

  // ================ Viettel : thân trắng, hai góc kính xanh, đế xám biển đỏ
  mo();
  { const [P, Q, sau, h] = NHA.viettel, X = ['s_nhe', '#eceeee'], XAM = ['s_nhe', '#8a8e92'], KI = ['kinh_o', '#c4ccd0', '#2c6a74'], w = quay(P, Q, sau, (i, l) => {
      b.tangZ = [0, h]; b.tam(0, l, 0, 8.6, 0, XAM); b.tam(0, l, 8.6, h, 0, X); const g = 2.4;
      for (const [a, e] of [[0, g], [l - g, l]]) { b.tam(a, e, 8.9, h - 1, .04, KI); for (let z = 8.9; z < h - 1; z += 1.8) b.hop(a, e, z - .04, z + .04, .04, .09, son('#a8b4b8'), ''); for (const s of [.8, 1.6]) b.hop(a + s - .03, a + s + .03, 8.9, h - 1, .04, .09, son('#a8b4b8'), 'b'); }
      for (let f = 0; f < 6; f++) { const z = 10 + f * 3.7, m = l / 2, r = [1.5, 1.5, 3.2, 3.2, 2.2, 3.2][f]; if (i & 1) { for (let s = g + 1; s < l - g - 1; s += 2.6) b.tam(s, s + 1.1, z, z + 1.6, .03, KI); continue; } b.tam(m - r, m + r, z, z + 1.6, .03, KI); for (const s of [-4.6, 4.1]) b.tam(m + s, m + s + .55, z, z + 1.6, .03, KI); }
      for (let s = 1; s < l - 1.5; s += 2.3) b.tam(s, s + 1.5, 5.9, 8, .03, KI); b.hop(-.1, l + .1, 8.45, 8.7, 0, .15, son('#d8dcdc'), ''); b.hop(-.1, l + .1, h - .9, h, 0, .15, X, '');
    }), m = w / 2; bong(h, ['bt_loang', '#a8a8a4'], 0, w, -sau, 0);
    for (const [a, e] of [[.3, m - 2.7], [m + 2.7, w - .3]]) { b.hop(a, e, 2.9, 5.7, 0, .2, son('#c8202c'), ''); chuV(a + .5, a + 2.6, 4.2, 5.4, .22, '5G', '#ffffff', { nen: '#c8202c' }); chuV(a + .4, e - .4, 3.1, 3.9, .22, 'CUỘC SỐNG MỚI', '#ffffff', { nen: '#c8202c' }); b.tam(a + .2, e - .2, .1, 2.7, .03, ['kinh_o', '#3a3e42', '#20282c']); }
    b.hop(m - 2.6, m + 2.6, 5, 5.8, -.2, 1.5, son('#b81c28'), ''); chuV(m - 1.9, m + 1.9, 5.05, 5.75, 1.52, 'viettel', '#ffffff', { nen: '#b81c28' }); b.tam(m - 2.5, m + 2.5, .9, 4.9, .03, ['kinh_o', '#5a2a2a', '#2a2426']); for (let k = 0; k < 6; k++) b.hop(m - 2.5, m + 2.5, 0, .9 - k * .15, k * .3, k * .3 + .3, son('#b0aca4'), 't'); for (let k = 0; k < 6; k++) b.mat([m - 2.5, 0, k * .3 + .3], [m + 2.5, 0, k * .3 + .3], [m + 2.5, .9 - k * .15, k * .3 + .3], [m - 2.5, .9 - k * .15, k * .3 + .3], son('#a09c94'));
    for (const s of [-1.6, 0, 1.6]) co(m + s, 2.2, 6.2); for (const s of [-3.4, 3.4]) { b.hop(m + s - .5, m + s + .5, 0, .6, 1.2, 2.2, son('#d8d4c8'), ''); D.tien(m + s, 1.7, .6, [[.08, 0], [.07, 1], [.7, 1.1], [.6, 1.5], [.1, 1.6], [.08, 2], [.5, 2.1], [.4, 2.5], [0, 2.7]], son('#3a5a34'), 8); } }
  C.dong('bd_viettel');

  // ================ nhà năm tầng cũ : hai chóp, hai dải cửa vòm, hiên cột
  mo();
  { const [P, Q, sau, h] = NHA.cu, X = ['s_mua', '#cdb891'], V = son('#dccaa6'), CU = ['cua_kinh', '#5a3c2c', '#3a4040'], NGOI = ['n_do', '#a85a40'], w = quay(P, Q, sau, (i, l) => {
      b.tangZ = [0, h]; b.tam(0, l, 0, h, 0, X); for (let f = 0; f < 5; f++) { const z = .3 + f * 3.4; b.hop(0, l, z + 3.05, z + 3.2, 0, .14, V, ''); const xs = i ? Array.from({ length: Math.round(l / 3) }, (_, j) => l * (j + .5) / Math.round(l / 3)) : [1.4, 3.35, l - 3.35, l - 1.4]; for (const [q, x] of xs.entries()) { const r = i ? .6 : q % 3 ? .45 : .65; b.tam(x - r, x + r, z + .9, z + 2.5, .03, CU); b.hop(x - r - .12, x + r + .12, z + 2.5, z + 2.66, 0, .16, son('#b05a44'), ''); b.hop(x - r - .1, x + r + .1, z + .78, z + .9, 0, .14, V, ''); } } b.hop(-.5, l + .5, h - .35, h, 0, .55, V, '');
    }), m = w / 2;
    for (const s of [-1.35, 1.35]) { const x = m + s; vom(x, 4.3, .95, 11.6, ['cua_kinh', '#5a3c2c', '#3c3630'], V); for (const z of [7, 10.4]) b.hop(x - .95, x + .95, z, z + .5, .05, .12, son('#7a5a40'), ''); b.mat([x - 1.5, h, .25], [x + 1.5, h, .25], [x, h + 1.6, .25], [x, h + 1.6, .25], X); b.mat([x - 1.7, h - .1, .4], [x, h + 1.8, .4], [x, h + 1.8, -3], [x - 1.7, h - .1, -3], NGOI); b.mat([x + 1.7, h - .1, -3], [x, h + 1.8, -3], [x, h + 1.8, .4], [x + 1.7, h - .1, .4], NGOI); b.hop(x - 1.5, x + 1.5, h - .3, h + .1, .1, .32, V, ''); }
    maiBon(w, sau, h, 1.5, NGOI, .5);
    b.hop(m - 3.3, m + 3.3, 3.5, 3.9, 0, 3.5, V, ''); for (const s of [-3, -1.6, 1.6, 3]) D.tien(m + s, 3.2, .75, [[.24, 0], [.19, .2], [.17, 2.6], [.26, 2.8]], V, 10); for (const [a, c, o, q] of [[m - 3.4, m + 3.4, 3.6, 3.9]]) { b.mat([a, q, o], [c, q, o], [c - .8, q + .8, 1.4], [a + .8, q + .8, 1.4], NGOI); } b.hop(m - 3.3, m + 3.3, 0, .75, 0, 3.4, son('#b4a890'), ''); b.tam(m - 1.6, m + 1.6, .75, 3.3, .04, ['cua_go_kinh', '#5a3a28', '#3a3430']); }
  // ================ ACB : vách kính xanh, diềm xanh dương
  { const [P, Q, sau, h] = NHA.acb, X = ['s_nhe', '#dfe4e6'], KI = i => ['kinh_o', '#7aa8b4', ['#2c7484', '#327e90', '#286878'][i % 3]], XD = son('#1c4aa0'), w = quay(P, Q, sau, (i, l) => {
      b.tangZ = [0, h]; b.tam(0, l, 0, h - 2.3, 0, X); b.hop(-.1, l + .1, h - 2.3, h, 0, .25, XD, ''); if (i & 1) return;
      const a = i ? .6 : .15, n = Math.round((l - 2 * a) / 1.45), c = (l - 2 * a) / n; for (let j = 0; j < n; j++) for (let f = 0; f < 7; f++) b.tam(a + c * j, a + c * (j + 1), 5.2 + f * 1.94, 5.2 + (f + 1) * 1.94, .1, KI(j * 2 + f)); for (let j = 0; j <= n; j++) b.hop(a + c * j - .03, a + c * j + .03, 5.2, 18.8, .1, .17, son('#5a8894'), 'b'); for (let f = 0; f <= 7; f++) b.hop(a, l - a, 5.17 + f * 1.94, 5.23 + f * 1.94, .1, .17, son('#5a8894'), ''); b.hop(-.05, l + .05, 4, 5.2, 0, .3, son('#eceef0'), '');
      if (!i) { b.tam(.4, l - .4, .1, 3.8, .04, ['kinh_o', '#8a9296', '#28343a']); for (let j = 0; j <= 4; j++) { const s = Math.min(l - .3, Math.max(.3, l * j / 4)); b.hop(s - .3, s + .3, 0, 4, 0, .3, son('#c8ccd0'), 'dt'); } }
    }); bong(h - .4, ['bt_loang', '#a8a8a4'], 0, w, -sau, 0); b.hop(2.2, w - 2.2, h - 2.3, h + .5, .2, .5, XD, ''); chuV(w / 2 - 2.4, w / 2 + 2.4, h - 1.9, h + .2, .52, 'ACB', '#ffffff', { nen: '#1c4aa0' }); chuV(.8, 5, 4.25, 4.95, .32, 'NGÂN HÀNG Á CHÂU', '#1c4aa0', { nen: '#eceef0' });
    b.hop(w - 3.6, w - 2.2, 0, 2.5, 1.4, 2.6, son('#6a9a3a'), 'dt'); b.hop(w - 3.7, w - 2.1, 2.5, 3.1, 1.3, 2.8, XD, ''); }
  C.dong('bd_acb');

  // ================ tường tranh dài hơn mười lăm mét hai bên cổng xanh
  mo();
  TRANH.forEach(([P, Q], t) => { const w = khung(P, Q); b.hop(0, w, 0, 2.3, -.25, 0, ['s_mua', '#d8dcd4'], 'dt'); b.hop(-.05, w + .05, 2.3, 2.42, -.32, .07, son('#c8c4b8'), ''); b.tam(0, w, .1, 2.28, .012, son('#6fb4dc')); const o = i => .02 + i * .008;
    for (let i = 0; i * 1.7 < w; i++) { const x = i * 1.7, e = Math.min(w, x + 3), y = .7 + ((i * 7 + t) % 4) * .14; b.mat([x, .1, o(i % 3)], [e, .1, o(i % 3)], [e, y * .8, o(i % 3)], [x, y, o(i % 3)], son(['#4f9a4a', '#6fae4c', '#3f8456'][i % 3])); }
    for (let i = 0; 1 + i * 2.6 < w - 1; i++) { const x = 1 + i * 2.6, k = (i + t) % 3; if (k === 0) { b.tam(x - .05, x + .05, .5, 1.3, .05, son('#7a5236')); D.tamGiac(D.cung(x, 1.35, .48, 8).concat(D.cung(x, 1.35, -.48, 8)).map(q => [...q, .055]), son('#3f7f3c')); } else if (k === 1) { b.tam(x - .45, x + .45, .55, 1.15, .05, son('#eed9a4')); b.mat([x - .6, 1.15, .055], [x + .6, 1.15, .055], [x, 1.6, .055], [x, 1.6, .055], son('#c24a34')); b.tam(x - .1, x + .12, .55, .95, .058, son('#7a4a34')); } else { for (const [s, z] of [[-.4, 1.75], [0, 1.85], [.4, 1.72]]) D.tamGiac(D.cung(x + s, z, .26, 6).concat(D.cung(x + s, z, -.18, 6)).map(q => [...q, .05]), son('#f2f6f8')); } } });
  { const w = khung([23505, -10.45], [23405, -10.7]); for (const s of [0, w]) { b.hop(s - .2, s + .2, 0, 2.7, -.25, .15, ['s_mua', '#d8dcd4'], ''); b.hop(s - .27, s + .27, 2.7, 2.82, -.32, .22, son('#c8c4b8'), ''); } hai([[.2, .1, -.05], [w - .2, .1, -.05], [w - .2, 2.3, -.05], [.2, 2.3, -.05]], son('#2f62a8')); b.hop(w / 2 - .03, w / 2 + .03, .1, 2.3, -.04, .02, son('#1f4a80'), ''); }
  // ---- pa nô cổ động sau rào trụ sở
  PANO.forEach((d, i) => { const w = khung([d + 34, -13.35], [d - 34, -13.35]), c = ['#c4242a', '#e8dcc0', '#2f62a8', '#c4242a', '#d8a83a'][i % 5], v = ['#f2d23c', '#c4242a', '#f0f0e8', '#f0e8d0', '#a8201c'][i % 5]; for (const s of [.15, w - .15]) b.hop(s - .03, s + .03, 0, 2.6, -.06, 0, son('#a8a8a4'), ''); b.hop(0, w, .75, 2.65, -.05, .05, son('#d8d6cc'), ''); hai([[.06, .81, .056], [w - .06, .81, .056], [w - .06, 2.59, .056], [.06, 2.59, .056]], son(c)); chuV(.15, w - .15, .9, 1.3, .066, ['MỪNG ĐẢNG', 'ĐỔI MỚI', 'HÒA BÌNH', 'ĐOÀN KẾT', 'MỪNG XUÂN'][i % 5], v, { nen: c }); for (let q = 0; q < 3; q++) b.tam(.3 + q * .4, .6 + q * .4, 1.42, 1.9 + ((i + q) % 3) * .2, .064, son([v, '#e0b890', '#3f6a4a'][(q + i) % 3])); });
  // ---- đĩa rồng trên tháp nan gỗ
  { const w = khung([44240, -13.75], [44015, -13.75]), x = w / 2, z = 23.5, dia = (r, o, m) => D.tamGiac([...D.cung(x, z, r, 12), ...D.cung(x, z, -r, 12)].map(q => [...q, o]), son(m)); for (let s = .3; s < w; s += .42) b.hop(s - .07, s + .07, 5.2, 28, 0, .16, son('#3f2e24'), 'b'); dia(1.55, .2, '#c8a050'); dia(1.4, .22, '#a82420'); for (let i = 0; i < 26; i++) { const t = i / 25 * 5.2, r = 1.1 - i * .028, u = x + Math.cos(t) * r, v = z + Math.sin(t) * r, k = .13 - i * .002; b.tam(u - k, u + k, v - k, v + k, .24 + i * .001, son(i % 2 ? '#e8c060' : '#d8a840')); } }
  C.dong('bd_tranh');

  // ================ bờ hồ : ghế gỗ, đèn vườn trụ trắng, tượng trắng, tim đỏ, biển quảng cáo, cờ
  mo();
  const TRANG = son('#eeeeea'), dat = (d, o) => khung([d + 40, o], [d, o]);
  for (const d of GHE) { dat(d, 11.6); for (const s of [-.6, .6]) { b.hop(s - .04, s + .04, 0, .42, -.4, 0, son('#2a2c2c'), ''); b.hop(s - .04, s + .04, .42, .85, -.02, .04, son('#2a2c2c'), ''); } for (let k = 0; k < 4; k++) b.hop(-.75, .75, .42, .46, -.42 + k * .11, -.33 + k * .11, son('#8a4a2c'), ''); for (let k = 0; k < 3; k++) b.hop(-.75, .75, .52 + k * .13, .61 + k * .13, 0, .035, son('#8a4a2c'), ''); }
  DEN.forEach((d, i) => { dat(d, i < 2 ? 15 : 10.6); D.tien(0, 0, 0, [[.13, 0], [.13, 2.7], [.16, 2.72], [.16, 3], [0, 3.02]], son('#c4c8c8'), 10); });
  const nguoi = (d, o) => { dat(d, o); b.hop(-.4, .4, 0, .6, -.4, .4, TRANG, ''); D.tien(0, 0, .6, [[.3, 0], [.34, .35], [.24, .95], [.27, 1.25], [.12, 1.5], [.1, 1.56], [.15, 1.7], [.12, 1.88], [0, 1.95]], TRANG, 12); };
  nguoi(20640, 12.6); nguoi(35240, 12.4);
  const vanh = (d, o, r, day, z, cao, mau) => { dat(d, o); const n = 18; for (let i = 0; i < n; i++) { const q = (j, R) => { const a = j / n * 6.2832; return [Math.cos(a) * R * .85, z + r * cao + Math.sin(a) * R * cao]; }, [a, e, f, g] = [q(i, r), q(i + 1, r), q(i + 1, r - day), q(i, r - day)], h = .22; b.mat([...a, h], [...g, h], [...f, h], [...e, h], mau); b.mat([...a, -h], [...e, -h], [...f, -h], [...g, -h], mau); b.mat([...e, h], [...e, -h], [...a, -h], [...a, h], mau); b.mat([...g, h], [...g, -h], [...f, -h], [...f, h], mau); } b.hop(-.6, .6, 0, z + .1, -.35, .35, mau, ''); };
  vanh(2000, 17, .8, .3, .3, 1.35, TRANG); vanh(2060, 17, .8, .3, .3, 1.35, TRANG); vanh(12300, 12, .75, .42, .4, 1.3, TRANG); vanh(41150, 13.2, .62, .26, .25, .95, TRANG);
  { dat(35790, 13.4); const n = 28, q = (i, k) => { const t = i / n * 6.2832; return [Math.pow(Math.sin(t), 3) * 1.5 * k, 1.75 + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * 1.45 * k]; }, m = son('#c0282c'); for (let i = 0; i < n; i++) { const [a, e, f, g] = [q(i, 1), q(i + 1, 1), q(i + 1, .8), q(i, .8)]; b.mat([...a, .12], [...e, .12], [...f, .12], [...g, .12], m, null); b.mat([...g, .12], [...f, .12], [...e, .12], [...a, .12], m); b.mat([...a, -.12], [...e, -.12], [...f, -.12], [...g, -.12], m); b.mat([...a, .12], [...a, -.12], [...e, -.12], [...e, .12], m); b.mat([...e, .12], [...e, -.12], [...a, -.12], [...a, .12], m); } b.hop(-.6, .6, 0, .45, -.2, .2, son('#c8c4b8'), ''); }
  { dat(...BIEN3); D.tien(0, 0, 0, [[.75, 0], [.6, 9]], son('#c4ccd4'), 16); const K = luu(), r = 3.4, [g, rs, ro, t] = K; for (let i = 0; i < 3; i++) { const a = .5 + i * 2.0944, c = Math.cos(a), s = Math.sin(a), n = rs.map((v, k) => v * c + ro[k] * s), u = rs.map((v, k) => v * s - ro[k] * c); b.datKhung(g.map((v, k) => v + n[k] * r * t), u, n, t); b.hop(-5.8, 5.8, 9, 13.6, -.3, 0, son('#d8dcdc'), ''); b.tam(-5.6, 5.6, 9.2, 13.4, .015, son(['#2a5a9a', '#b8302c', '#e4e0d4'][i])); chuV(-4.6, 4.6, 10.6, 12.4, .03, ['THÀNH PHỐ HẢI DƯƠNG', 'BÁNH ĐẬU XANH', 'CHÀO MỪNG QUÝ KHÁCH'][i], ['#ffffff', '#f4d860', '#a8241c'][i], { nen: ['#2a5a9a', '#b8302c', '#e4e0d4'][i] }); } tra(K); }
  { dat(5200, 11.5); D.tien(0, 0, 0, [[.16, 0], [.16, 3.4]], son('#1c1e20'), 10); b.hop(-1.5, 1.5, 3.4, 5.4, -.18, .18, son('#1c1e20'), ''); hai([[-1.4, 3.5, .2], [1.4, 3.5, .2], [1.4, 5.3, .2], [-1.4, 5.3, .2]], son('#b82a30')); chuV(-1.2, 1.2, 4, 4.8, .22, 'HẢI DƯƠNG', '#f6e6b0', { nen: '#b82a30' }); }
  for (const d of [24690, 26890, 27465, 28640, 29430, 30700, 31340, 31960]) { dat(d, 13.2); D.tien(0, 0, 0, [[.025, 0], [.02, 3.4]], son('#c8c8c0'), 5); hai([[0, 2.2, 0], [.55, 1.9, .06], [.5, 3.1, .06], [0, 3.35, 0]], son('#cc241c')); }
  C.dong('bd_bo_ho');
  return C.chu;
}
