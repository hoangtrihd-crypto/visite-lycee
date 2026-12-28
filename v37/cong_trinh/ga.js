// Ga Hải Dương, quảng trường ga và trường nghề xanh trắng ở góc đông nam (28/12/2026).
// Số đo : ảnh vệ tinh 0,1585 m/điểm ảnh ; toạ độ P(x, y) là điểm ảnh của tấm đó (tâm 524, 524), khung ga G(s, o) : s dọc mặt tiền từ góc tây, o ra quảng trường (m). Chiều cao tính từ Street View 6/2025.
// Đoán : mặt sau ga, mái ke và số cột, hai đường ray vẽ thẳng, mặt đông và mặt nam của trường.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { boKhoiTho, congCu } from './cong_cu.js';
const M = 39.37, KEM = '#f0dfae', CAM = '#f0a832';
const P = (x, y) => { const a = x - 524, b = y - 524; return [-24674.1 + a * 6.2345 - b * .2646, 25768.4 - a * .2646 - b * 6.2345]; };
const CO = Math.cos(.171), SI = Math.sin(.171), px = (s, o) => [418 + (s * CO - o * SI) / .1585, 396 + (s * SI + o * CO) / .1585], G = (s, o) => P(...px(s, o));
const da = (...q) => q.map(e => P(...e)).reverse(), oG = (s0, s1, o0, o1) => [G(s0, o0), G(s0, o1), G(s1, o1), G(s1, o0)].reverse();
// mái ke dọc đường sắt : [đầu, cuối (điểm ảnh, tim mái), rộng m]
const KE = [[[20, 98], [1048, 285], 8.4], [[318, 238], [615, 290], 6], [[354, 150], [344, 250], 8], [[812, 235], [800, 335], 7.6], [[478, 268], [470, 318], 7]], RAY = [[[-200, 14], [1300, 262]], [[-200, -14], [1300, 234]], [[-200, -42], [1300, 206]]];
const TRUONG = { a: [[683, 722], [708, 993], 8.5], c: [[585, 990], [700, 972], 10] };
const RAO_TRUONG = [[498, 775], [672, 712]];
const COT_RAO = [[372, 330], [372, 442], [392, 450], [560, 474], [652, 490]], BON = [[-1.6, 5.4], [3, 5.6], [8, 5.7], [13.2, 5.8], [18.4, 5.8], [23.4, 5.9], [28.6, 4.2], [31.2, 4.6]];
export const boThua = J => boKhoiTho(J, [oG(-5, 39, -13, 3), oG(38, 52, -8, 2), da([-200, -60], [1300, 188], [1300, 285], [-200, 40]), da([20, 60], [1048, 250], [1048, 330], [600, 330], [430, 312], [20, 235]), da([455, 745], [620, 690], [810, 705], [815, 1050], [500, 1060]), da([222, 236], [318, 246], [312, 300], [222, 288])]);
export function chuanBi({ V }) {
  if (V.that) { for (const [i, [s, o]] of BON.entries()) { const [x, y] = G(s, o); V.that.push([Math.round(x), Math.round(y), 'la_ru', [2.9, 2.5, 2.6, 2.4, 2.7, 2.5, 2.4, 2.6][i], [3, 2.5, 2.6, 2.4, 2.6, 2.5, 2.4, 2.8][i], 1]); }
    for (const [x, y, m, h, t] of [[425, 268, 'sau', 7, 7], [655, 255, 'sau', 11, 11], [700, 300, 'sau', 12, 12], [640, 310, 'bang', 9, 8], [760, 330, 'sau', 10, 10], [548, 792, 'cay_non', 5, 3.5]]) { const [a, b] = P(x, y); V.that.push([Math.round(a), Math.round(b), m, h, t, 2]); } }
  const hop = (q, h, z = -1) => langTru({ p: q, z: [HE + z * M, HE + h * M] }), K = [hop(oG(0, 24, -12.8, 0), 9), hop(oG(24, 37, -11, 0), 9), hop(oG(-3.4, -2.7, -5.4, -2.6), 9), hop(oG(38, 48, -7, -1.5), 4), hop(da([228, 240], [314, 250], [308, 296], [226, 284]), 4)];
  for (let i = 0; i < 6; i++) K.push(hop(oG(-4.6 - (5 - i) * .36, 26.4 + (5 - i) * .3, -4.5, 2.7 + (5 - i) * .36), .18 * (i + 1)));
  K.push(hop(oG(-4.6, 0, -13, -4.5), 1.08));
  for (const [A, B, r] of [TRUONG.a, TRUONG.c]) { const p = P(...A), q = P(...B), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / l * r * M, v = (q[0] - p[0]) / l * r * M; K.push(hop([p, q, [q[0] + u, q[1] + v], [p[0] + u, p[1] + v]], 14)); }
  return K;
}
export function dung({ sang, vN, them }) {
  const C = congCu({ W: P, sang, vN, them }), { khung, luu, tra, xoay, son, bong, chuV, bienHop, mat, maiHoi, rao } = C; let b, D;
  const mo = () => { [b, D] = C.mo(); }, kg = (s0, s1, o) => khung(px(s0, o), px(s1, o)), hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  const T = ['s_nhe', KEM], V = son(CAM), TR = son('#e9e4d6'), KI = ['cua_kinh', '#4a3a34', '#2e3638'], GO = ['cua_go_kinh', '#3a2a28', '#262c30'], NEN = ['da', '#cdb592'], DEN = son('#33343a');
  const o = (a, e, c, d, k = KI, g = 0) => { b.tam(a, e, c, d, g - .13, k); }, tuong = (l, z0, z1, m, lo, k = KI) => { b.tuong(0, l, z0, z1, 0, m, lo.map(q => q.slice(0, 4)), .14); for (const q of lo) o(q[0], q[1], q[2], q[3], q[4] || k); };

  // ================ ga : nền cao 1,08 m, bậc ba phía
  mo(); kg(0, 24, 0); const K = luu(); b.tangZ = [0, 1.1];
  for (let i = 0; i < 6; i++) { const q = 5 - i, s0 = -4.6 - q * .36, s1 = 26.4 + q * .3, o1 = 2.7 + q * .36, z = .18 * (i + 1); b.hop(s0, s1, z - .18, z, -4.5, o1, NEN, 'bd'); for (const [a, e] of [[5.8, 7.6], [10.4, 12.2]]) { b.tam(a, e, z - .18, z, o1 + .006, DEN); if (q) bong(z + .004, DEN, a, e, o1 - .36, o1); } b.mat([s0 - .006, z - .18, -1.6], [s0 - .006, z - .18, -.4], [s0 - .006, z, -.4], [s0 - .006, z, -1.6], DEN); }
  bong(1.085, ['gach_men', '#d8cdb8'], -4.6, 26.4, -13, 2.7); b.hop(-4.6, 0, 0, 1.08, -13, -4.5, T, 'd'); b.hop(-4.75, -4.5, 0, 2, -13, -4.5, T, 'd'); b.hop(-4.78, -4.47, 0, .45, -13, -4.5, V, 'd');
  // sảnh : mặt trước, hông tây, lưng
  const z2 = 5, H1 = 8.6, H2 = 10.3, lau = '#c9c2ae';
  tuong(24, 1.08, z2 + .3, T, [[.8, 1.4, 2.3, 4.6], [2, 5, 2.3, 4.6], [5.9, 7.7, 1.1, 4.6, GO], [8.1, 9, 1.9, 4.6], [10.6, 12.2, 1.1, 4.6, GO], [12.7, 13.4, 2, 4.6], [13.7, 14.4, 2, 4.6], [15.1, 17.3, 1.9, 4.6], [19.3, 20.8, 2.1, 3.7], [21.5, 22.8, 1.1, 4.4, GO]]);
  for (const x of [2.75, 3.5, 4.25, 6.8, 11.4, 16.2]) b.hop(x - .04, x + .04, 1.9, 4.6, -.13, -.05, son('#3f302c'), 'td'); b.tam(.02, .78, 1.08, 2.1, .012, son(lau)); b.tam(2, 5, 1.08, 2.2, .012, son(lau)); b.tam(17.4, 21.4, 1.08, 2.1, .012, son(lau));
  bienHop(10.5, 12.3, 3.7, 4.35, .12, 'PHÒNG ĐỢI TÀU', '#1f8a4c', '#ffffff');
  b.tangZ = [z2, H1]; b.tam(0, 17.6, z2 + .3, H1, 0, T); b.hop(-.05, 17.6, H1 - .12, H1 + .03, -.3, .07, son('#e4d29c'), '');
  b.tangZ = [z2, H2]; b.tuong(17.6, 24, z2 + .3, H2, 0, T, [[18.8, 20.6, 6.6, 8.3]], .14); o(18.8, 20.6, 6.6, 8.3); 
  b.hop(18.5, 21, 8.35, 8.5, 0, .55, V, ''); b.tam(21.5, 22.9, 5.4, 9.3, .02, ['kinh_o', '#3f5a50', '#2c4a42']); b.hop(17.55, 24.05, H2 - .1, H2 + .06, -.3, .08, son('#c98a6a'), '');
  b.mat([17.6, H1, -11], [17.6, H1, 0], [17.6, H2, 0], [17.6, H2, -11], T);
  { tra(K); const l = xoay(3, 24, 12.8); b.tangZ = [0, H1]; tuong(l, 1.08, H1, T, [[l - 1.9, l - .6, 2.5, 4.4], [l - 7.6, l - 6.2, 2.5, 4.4], [l - 4.2, l - 2.4, 2.5, 4.4], [1, 3, 2.5, 4.4], [l - 3.4, l - 2.9, 7, 7.8], [l - 2.4, l - 1.9, 7, 7.8]]); b.tam(0, l, 1.08, 2.2, .012, son(lau)); tra(K); }
  { const l = xoay(2, 24, 12.8); mat(l, [[1.08, 'dac'], [3.9, 'cua'], [3.62, 'dac']], { m: T, vien: TR }); tra(K); }
  bong(H1 - .25, ['bt_loang', '#a8a498'], 0, 17.6, -12.8, 0);
  // mái tôn xanh dương hai lớp
  { const X = ['t_song', '#2f56b8'], X2 = ['t_song', '#4a72d0']; for (const [a, e, c, d, z, h, m] of [[2.6, 17.2, -11.8, -1.4, H1 - .1, 1.05, X2], [3.6, 16.6, -8.6, -4.6, H1 + .85, .75, X]]) { const y = (c + d) / 2; b.mat([a, z, d], [e, z, d], [e, z + h, y], [a, z + h, y], m, [[0, 0], [(e - a) / 1.2, 0], [(e - a) / 1.2, 4], [0, 4]]); b.mat([e, z, c], [a, z, c], [a, z + h, y], [e, z + h, y], m, [[0, 0], [(e - a) / 1.2, 0], [(e - a) / 1.2, 4], [0, 4]]); for (const x of [a, e]) hai([[x, z, c], [x, z, d], [x, z + h, y], [x, z + h, y]], son('#243f86')); b.hop(a, e, z - .1, z + .02, d - .04, d + .04, son('#243f86'), ''); } }
  // chữ nổi trên nóc
  chuV(5.4, 15.6, H1 + .08, H1 + 1.4, .02, 'GA HẢI DƯƠNG', '#1c7a42', { nen: 'khong' }); chuV(5.42, 15.62, H1 + .08, H1 + 1.4, -.1, 'GA HẢI DƯƠNG', '#0f4f2a', { nen: 'khong' }); for (let x = 5.8; x < 15.6; x += 1.2) b.hop(x - .03, x + .03, H1, H1 + .5, -.18, -.12, son('#4a5450'), 'd');
  chuV(7.6, 13.6, 7.35, 8.15, .04, 'Haiduong Station', '#1c7a42', { font: 'viet_tay', nen: 'khong' });
  // mái hiên phẳng viền cam, cột chữ V dẹt trên to dưới nhỏ
  const hien = (a, e, c, d) => { b.hop(a, e, z2, z2 + .32, c, d, V, 'td'); bong(z2 + .32, ['bt_loang', '#c8bc98'], a, e, c, d); b.mat([a, z2, c], [e, z2, c], [e, z2, d], [a, z2, d], son('#f1ede2'), null, .82); };
  hien(-4.9, 24.9, 0, 2.9); hien(-4.9, 0, -13, 0);
  const cotV = (x, y, doc) => { const r0 = .17, r1 = .44, t = .17, z0 = 1.08, A = doc ? [[y - r0, y + r0], [y - r1, y + r1], x] : [[x - r0, x + r0], [x - r1, x + r1], y], [[a, e], [c, d], g] = A, q = (u, z, w) => doc ? [g + w, z, u] : [u, z, g + w]; for (const [f, l] of [[t, 1], [-t, -1]]) { const m = [q(a, z0, f), q(e, z0, f), q(d, z2, f), q(c, z2, f)]; ((l > 0) !== !!doc) ? b.mat(...m, V) : b.mat(m[1], m[0], m[3], m[2], V); } hai([q(a, z0, -t), q(a, z0, t), q(c, z2, t), q(c, z2, -t)], V); hai([q(e, z0, t), q(e, z0, -t), q(d, z2, -t), q(d, z2, t)], V); };
  for (const x of [1.3, 5.7, 10, 14.5, 18.9, 22.7, 24.4]) cotV(x, 2.4); cotV(-2, 2.4); cotV(-4.4, 1.6, 1); cotV(-4.4, -.8, 1); for (const y of [-7.6, -11.8]) cotV(-4.4, y, 1);
  // tháp đồng hồ : vách tây vát, vách đông kề tường, đà ngang, bốn mặt đồng hồ, mũ xòe
  { const z0 = 1.08, z = 13.2, Y = [[-5.8, -2.3], [-4.95, -3]], A = [-3.5, -3.35], B = [-2.6, -2.7], f = (i, u, v) => [(v ? B : A)[i], i ? z : z0, Y[i][u]]; hai([f(0, 0, 0), f(0, 1, 0), f(1, 1, 0), f(1, 0, 0)], T); hai([f(0, 1, 1), f(0, 0, 1), f(1, 0, 1), f(1, 1, 1)], T); hai([f(0, 1, 0), f(0, 1, 1), f(1, 1, 1), f(1, 1, 0)], T); hai([f(0, 0, 1), f(0, 0, 0), f(1, 0, 0), f(1, 0, 1)], T);
    const k = (z9, i) => { const t = (z9 - z0) / (z - z0); return Y[0][i] + (Y[1][i] - Y[0][i]) * t; }; b.hop(-3.54, -2.56, z0, 2.9, k(1.1, 0) - .06, k(1.1, 1) + .06, son('#e2dcc8'), ''); b.hop(-3.53, -2.57, 2.9, z2, k(2.9, 0) - .02, k(2.9, 1) + .02, V, '');
    b.hop(-.75, -.05, 7.2, z, -4.7, -3.2, T, ''); b.hop(-2.8, -.05, 10.4, 10.9, -4.7, -3.2, T, ''); b.hop(-2.8, -.05, H1, H1 + .3, -4.9, -2.9, TR, ''); b.hop(-2.45, -1, 10.95, 12.7, -4.65, -3.25, son('#4a5a62'), '');
    for (const s of [1, -1]) { const y = s > 0 ? -3.23 : -4.67, F = (r, m, e) => { const q = D.tron(-1.72, 11.82, r, 20).map(c => [...c, y + s * e]); D.tamGiac(s > 0 ? q : q.reverse(), m); }; F(.62, son('#f2f2ec'), .01); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const x = -1.72 + Math.sin(a) * .52, w = 11.82 + Math.cos(a) * .52; hai([[x - .025, w - .05, y + s * .02], [x + .025, w - .05, y + s * .02], [x + .025, w + .05, y + s * .02], [x - .025, w + .05, y + s * .02]], DEN); } for (const [a, l, r] of [[1.35, .32, .03], [2.62, .46, .02]]) { const x = Math.sin(a) * s, w = Math.cos(a); hai([[-1.72 - w * r, 11.82 + x * s * r, y + s * .03], [-1.72 + w * r, 11.82 - x * s * r, y + s * .03], [-1.72 + x * l + w * r, 11.82 + w * l - x * s * r, y + s * .03], [-1.72 + x * l - w * r, 11.82 + w * l + x * s * r, y + s * .03]], DEN); } }
    const a = -3.55, e = .15, c = -4.95, d = -2.95, g = .75, y0 = z, y1 = z + .32; const L = [[a, y0, c], [e, y0, c], [e, y0, d], [a, y0, d]], U = [[a - g, y1, c - g], [e + g, y1, c - g], [e + g, y1, d + g], [a - g, y1, d + g]], N = [[-1.7, y1 + .3, -3.95]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; hai([L[i], L[j], U[j], U[i]], son('#efe4c4')); hai([U[i], U[j], N[0], N[0]], ['bt_loang', '#d8ccaa']); } }
  // tấm xanh dựng nghiêng cạnh tháp
  hai([[-.25, 5.4, -2.6], [-.25, 5.4, -1.9], [-.25, 7.3, -1.5], [-.25, 7.3, -2.1]], son('#2a4a9c'));
  C.dong('ga_sanh');

  // ================ dãy hai tầng phía đông, buồng trên mái, nhà một tầng cổng cam
  mo(); { const w = kg(24, 37, 0), K = luu(); b.tangZ = [0, 5.3]; tuong(w, 0, 5.3, T, [[.5, 1.4, 2.4, 4], [3, 4, 2.6, 3.8], [5, 5.8, 2.6, 3.8], [6.8, 8.6, 1.9, 3.8], [10, 11.6, 1.9, 3.8]]); b.tam(0, w, 0, 1.6, .012, son(lau)); b.tangZ = [5.3, H2]; tuong(w, 5.3, H2, T, [[.6, 2.5, 6.6, 8.5], [3.8, 4.7, 6.7, 8.4], [6.2, 8, 6.7, 8.4], [9.5, 10.3, 6.8, 8.4], [11.4, 12.4, 6.8, 8.4]]); b.hop(.3, w - .3, 8.6, 8.72, 0, .5, son('#e8d49a'), ''); b.hop(-.05, w + .05, H2 - .1, H2 + .06, -.3, .08, son('#c98a6a'), '');
    bienHop(2.2, 5.4, 4, 5.5, .2, 'THANH TRA ĐƯỜNG SẮT HẢI DƯƠNG', '#1f8a4c', '#f2ead0'); for (const x of [1.7, 3.2]) b.hop(x, x + .9, 8.8, 9.4, 0, .4, son('#e4e4de'), ''); for (const i of [1, 2]) { tra(K); const l = xoay(i, w, 11); mat(l, [[5.3, 'cua'], [H2 - 5.3, 'cua']], { m: T, vien: TR, kinh: '#2e3638' }); } tra(K);
    bong(H2 - .2, ['bt_loang', '#a8a498'], -6.4, w, -11, 0); for (const [a, c, d] of [[-4.6, -5.2, -.6], [-4.6, -10.6, -7.2]]) { b.mat([a, H2 - .1, d], [w - .4, H2 - .1, d], [w - .4, H2 + .5, c], [a, H2 + .5, c], ['t_song', '#b05a44'], [[0, 0], [14, 0], [14, 4], [0, 4]]); b.mat([w - .4, H2 - .2, c], [a, H2 - .2, c], [a, H2 + .5, c], [w - .4, H2 + .5, c], son('#8a4634')); }
    b.hop(-5.6, -2, H2 - .2, H2 + 2.1, -10.4, -7.4, T, 'd'); b.hop(-6.2, -1.4, H2 + 2.1, H2 + 2.3, -11, -6.8, son('#e4d29c'), ''); b.tam(-4.9, -4.2, H2 + .7, H2 + 1.6, -7.38, KI); b.tam(-3.5, -2.7, H2 + .7, H2 + 1.6, -7.38, KI);
    const N = kg(38, 48, -1.5), Q = luu(); b.tangZ = [0, 3.4]; tuong(N, 0, 3.4, T, [[.6, 3.2, .05, 2.7, ['cua', '#7a4a34']], [4.4, 5.6, 1.1, 2.5], [6.6, 7.6, .05, 2.4, GO], [8.3, 9.4, 1.1, 2.5]]); for (const i of [1, 2, 3]) { tra(Q); const l = xoay(i, N, 5.5); b.tam(0, l, 0, 3.4, 0, T); } tra(Q); b.hop(-.6, N + .3, 3.4, 3.72, -5.8, 1.5, V, ''); for (const x of [-.3, 3.6, N]) b.hop(x - .13, x + .13, 0, 3.4, 1, 1.26, V, 'dt'); }
  C.dong('ga_day_dong');

  // ================ phía tây : giàn cột cam, tường kem, dãy bán vé cũ mái tôn xanh
  mo();
  { const l = khung([318, 300], [396, 314]); b.tangZ = [0, 3.4]; b.hop(-.2, l + .2, 3.2, 3.5, -2.6, .5, V, ''); for (let i = 0; i <= 4; i++) { const x = l * i / 4; b.hop(x - .14, x + .14, 0, 3.2, 0, .28, V, 'dt'); } for (let i = 0; i < 4; i++) { const a = l * i / 4 + .16, e = l * (i + 1) / 4 - .16; b.hop(a, e, 0, .7, -.05, .1, T, 'd'); b.nho(() => { for (let x = a + .12; x < e; x += .16) b.hop(x - .012, x + .012, .7, 2.6, 0, .024, son('#3a3632'), 'td'); }); b.hop(a, e, 2.55, 2.62, -.02, .05, son('#3a3632'), ''); } }
  { const l = khung([222, 288], [310, 298]), K = luu(); b.tangZ = [0, 3.6]; tuong(l, 0, 3.6, T, [[.8, 2.2, 1.1, 2.6], [3, 4.4, .05, 2.6, GO], [5.3, 7, 1.1, 2.6], [8, 9.4, .05, 2.6, GO], [10.4, 12.4, 1.1, 2.6]]); for (const i of [1, 2, 3]) { tra(K); const q = xoay(i, l, 6.4); mat(q, [[3.6, i === 2 ? 'cua' : 'dac']], { m: T, vien: TR }); } tra(K); for (let i = 0; i <= 4; i++) { const x = .15 + (l - .3) * i / 4; b.hop(x - .16, x + .16, 0, 3.3, 2, 2.32, V, 'dt'); } b.hop(-.3, l + .3, 3.3, 3.6, 0, 2.5, V, ''); const X = ['t_song', '#4a62b0']; b.mat([-.4, 3.6, 2.4], [l + .4, 3.6, 2.4], [l + .4, 5, -3.2], [-.4, 5, -3.2], X, [[0, 0], [12, 0], [12, 4], [0, 4]]); b.mat([l + .4, 3.6, -6.8], [-.4, 3.6, -6.8], [-.4, 5, -3.2], [l + .4, 5, -3.2], X, [[0, 0], [12, 0], [12, 3], [0, 3]]); for (const x of [0, l]) hai([[x, 3.6, -6.4], [x, 3.6, 2.2], [x, 5, -3.2], [x, 5, -3.2]], T); bienHop(l / 2 - 3.4, l / 2 + 3.4, 3.68, 4.5, 2.55, 'NHÀ KHÁCH GA', '#2a4aa0', '#ffffff'); }
  // ranh sân ga hai đầu : tường kem mũ cam
  rao([[20, 262], [222, 284]], 5, l => { b.tangZ = [0, 2.3]; b.hop(0, l, 0, 2.1, -.1, .1, T, 'd'); b.hop(-.02, l + .02, 2.1, 2.28, -.16, .16, V, ''); });
  rao([[735, 415], [735, 330], [1048, 352]], 5, l => { b.tangZ = [0, 2.3]; b.hop(0, l, 0, 2.1, -.1, .1, ['s_mua', '#d8c89c'], 'd'); b.hop(-.02, l + .02, 2.1, 2.24, -.15, .15, T, ''); });
  C.dong('ga_tay');

  // ================ bồn cây tròn, trụ bê tông đỏ trắng nối thanh chắn
  mo(); { kg(0, 24, 0); const TRG = son('#f0f0ea'), DO = son('#b8322c'), XD = son('#3a62a8');
    BON.forEach(([s, y], i) => { const r = 1.25 + (i % 3) * .12; b.tangZ = [0, .5]; D.tien(s, y, 0, [[r + .12, 0], [r, .4], [r - .14, .42]], TRG, 16); D.tien(s, y, .12, [[r + .1, 0], [r + .075, .1]], XD, 16); D.tamGiac(Array.from({ length: 14 }, (_, k) => [s + Math.sin(k * .4488) * (r - .12), .4, y + Math.cos(k * .4488) * (r - .12)]), son('#4f5a34')); });
    rao(COT_RAO, 3.4, (l, j, n) => { b.tangZ = [0, 1]; const T3 = (x) => { for (let q = 0; q < 5; q++) { const r = .2 - q * .012; b.hop(x - r, x + r, q * .17, (q + 1) * .17, -r, r, q % 2 ? DO : TRG, 'd'); } }; T3(0); if (j === n - 1) T3(l); if (j % 5 !== 2) b.nho(() => { for (const z of [.35, .66]) for (let k = 0; k < 4; k++) b.hop(.18 + (l - .36) * k / 4, .18 + (l - .36) * (k + 1) / 4, z, z + .05, -.025, .025, k % 2 ? DO : TRG, ''); }); }); }
  C.dong('ga_bon_cay');

  // ================ sân ga : nền, mái ke, đường ray
  mo();
  KE.forEach(([A, B, r], i) => { const w = khung(A, B), h = i < 2 ? 5 : 5.4, X = ['t_song', ['#41606c', '#4a6872', '#3f5c68', '#46646e', '#5a7480'][i]]; b.tangZ = [0, h]; if (i < 2) { b.hop(0, w, 0, .55, -r / 2, r / 2, ['be_tong', '#b4aea2'], 'd'); for (const s of [-1, 1]) b.hop(0, w, .55, .56, s * (r / 2 - .5) - .06, s * (r / 2 - .5) + .06, son('#d8c23a'), ''); }
    for (let x = 0; x < w; x += 12) { const e = Math.min(w, x + 12), u = (e - x) / 1.2; b.mat([x, h, r / 2], [e, h, r / 2], [e, h + 1.1, 0], [x, h + 1.1, 0], X, [[0, 0], [u, 0], [u, r / 2.4], [0, r / 2.4]]); b.mat([e, h, -r / 2], [x, h, -r / 2], [x, h + 1.1, 0], [e, h + 1.1, 0], X, [[0, 0], [u, 0], [u, r / 2.4], [0, r / 2.4]]); b.mat([e, h - .02, r / 2], [x, h - .02, r / 2], [x, h + 1.08, 0], [e, h + 1.08, 0], son('#6a7c84'), null, .7); b.mat([x, h - .02, -r / 2], [e, h - .02, -r / 2], [e, h + 1.08, 0], [x, h + 1.08, 0], son('#6a7c84'), null, .7); }
    for (const s of [-1, 1]) b.hop(0, w, h - .16, h + .02, s * r / 2 - .04, s * r / 2 + .04, son('#33505c'), ''); for (const x of [0, w]) hai([[x, h, -r / 2], [x, h, r / 2], [x, h + 1.1, 0], [x, h + 1.1, 0]], son('#3f5c68')); const n = Math.max(1, Math.round(w / 7)); for (let j = 0; j <= n; j++) { const x = .3 + (w - .6) * j / n; for (const s of [-1, 1]) b.hop(x - .09, x + .09, 0, h, s * r * .32 - .09, s * r * .32 + .09, son('#7a8a90'), 'td'); b.nho(() => b.hop(x - .05, x + .05, h - .12, h, -r / 2, r / 2, son('#5a6c74'), '')); } });
  RAY.forEach(([A, B]) => { const w = khung(A, B); for (let x = 0; x < w; x += 30) { const e = Math.min(w, x + 30); b.tangZ = [0, .4]; b.hop(x, e, 0, .22, -1.9, 1.9, ['be_tong', '#8f887c'], 'd'); for (const s of [-.5, .5]) b.hop(x, e, .3, .44, s - .035, s + .035, son('#6e5444'), 'd'); } b.nho(() => { for (let x = .4; x < w; x += .75) b.hop(x - .12, x + .12, .2, .31, -.95, .95, ['be_tong', '#a49e92'], 'd'); }); });
  C.dong('ga_duong_sat');

  // ================ trường nghề : dãy năm tầng sơn trắng khung xanh lá, khối giữa xám, dãy ba tầng ra Hồng Quang
  const X = ['s_nhe', '#f2f3ef'], LA = son('#3f8a3c'), XAM = ['s_nhe', '#a9a7a4'], KX = ['cua_kinh', '#e8ecec', '#355a74'];
  mo(); { const [A, B, r] = TRUONG.a, w = khung(A, B), K = luu(), Z = [0, 3.7, 7.1, 10.5, 13.9, 16.6], g0 = 2.6, m0 = w * .47, m1 = m0 + 10.5;
    // hông, lưng
    for (const i of [1, 2, 3]) { tra(K); const l = xoay(i, w, r); b.tangZ = [0, 16.6]; if (i === 2) mat(l, [3.7, 3.4, 3.4, 3.4, 2.7].map((h, f) => [h, f ? 'cua' : 'dac']), { m: X, vien: X, kinh: '#355a74', nhip: 4 }); else { b.tam(0, l, 0, 16.6, 0, X); b.hop(l * .42, l * .42 + .5, 1, 16, 0, .12, son('#c89a62'), ''); if (i === 1) for (const z of Z.slice(1, 5)) b.tam(l * .6, l * .6 + 1.4, z + 1, z + 2.5, .02, KX); } } tra(K);
    // buồng thang đầu bắc : cửa nhỏ từng tầng, vượt mái
    b.tangZ = [0, 16.6]; b.hop(0, g0, 0, 16.6, -1.6, .25, X, 'db'); b.hop(-.02, .25, 0, 16.6, 0, .32, XAM, ''); for (let f = 0; f < 5; f++) b.tam(1, 1.9, Z[f] + 1.3, Z[f] + 2.6, .27, KI); b.hop(.3, g0 - .3, 16.6, 18.9, -3.4, 0, X, 'd'); b.hop(.15, g0 - .15, 18.9, 19.08, -3.6, .15, LA, ''); b.tam(1.05, 1.75, 17.2, 18.3, .02, KI);
    // hành lang có lan can hoa bê tông, khung cột dầm xanh lá
    const khuc = (a, e, n) => { const c = (e - a) / n; for (let f = 0; f < 5; f++) { const z = Z[f], y = Z[f + 1], lui = f === 4 ? 1.4 : 1.6; b.tangZ = [z, y]; const lo = []; for (let i = 0; i < n; i++) { const s = a + c * i; lo.push([s + .5, s + 1.4, z + .05, z + 2.4], [s + 1.8, s + c - .5, z + 1, z + 2.4]); } b.tuong(a, e, z, y, -lui, X, lo, .12); for (const [p, q, u, v] of lo) b.tam(p, q, u, v, -lui - .11, v - u > 2 ? ['cua_go_kinh', '#e4e8e8', '#3a6a8c'] : KX); b.mat([a, z + .01, 0], [e, z + .01, 0], [e, z + .01, -lui], [a, z + .01, -lui], ['gach_men', '#c8c0b0']); b.mat([a, y - .15, -lui], [e, y - .15, -lui], [e, y - .15, .05], [a, y - .15, .05], son('#e4e4de'), null, .72);
        b.hop(a, e, y - .4, y, -.12, .08, f === 0 || f === 3 ? X : f < 3 ? LA : X, ''); if (f && f < 4) { if (f === 1) { b.hop(a, e, z, z + .95, -.1, .02, X, 'd'); for (let s = a + .4; s < e - .4; s += .75) b.tam(s, s + .42, z + .28, z + .7, .03, son('#c4c8c2')); } else { b.nho(() => { for (let s = a + .1; s < e; s += .14) b.hop(s - .01, s + .01, z, z + .95, -.05, -.03, son('#8a8e90'), 'td'); }); b.hop(a, e, z + .92, z + .98, -.07, -.01, son('#8a8e90'), ''); } } if (f === 4) { b.nho(() => { for (let s = a + .1; s < e; s += .3) b.hop(s - .01, s + .01, z, z + .9, -.05, -.03, son('#8a8e90'), 'td'); }); b.hop(a, e, z + .88, z + .94, -.07, -.01, son('#8a8e90'), ''); } }
      for (let i = 0; i <= n; i++) { const s = Math.min(e - .15, Math.max(a + .15, a + c * i)); b.hop(s - .16, s + .16, 0, 3.4, -.3, .05, XAM, 'dt'); b.hop(s - .13, s + .13, 3.7, 13.9, -.28, .14, LA, 'd'); } };
    khuc(g0, m0, 4); khuc(m1, w, 4);
    // khối giữa xám : khung cao hơn, thang ngoài trời
    b.tangZ = [0, 18.6]; for (const [a, e] of [[m0, m0 + 1.5], [m1 - 1.5, m1]]) b.hop(a, e, 0, 18.6, -1.8, 1.2, XAM, 'd'); b.hop(m0 - .3, m1 + .3, 17.2, 18.9, -1.8, 1.5, XAM, ''); b.hop(m0, m1, 16.6, 18.8, -r, -1.8, X, 'd'); b.tam(m0 + 1.5, m1 - 1.5, 0, 17.2, -2.6, ['kinh_o', '#c8ccc8', '#5a7078']); for (let i = 1; i < 3; i++) { const s = m0 + 1.5 + (m1 - m0 - 3) * i / 3; b.hop(s - .22, s + .22, 0, 17.2, -.4, .5, XAM, 'd'); } for (let f = 1; f < 5; f++) { b.hop(m0 + 1.5, m1 - 1.5, Z[f] - .3, Z[f], -2.6, .2, X, ''); b.hop(m0 + 1.5, m1 - 1.5, Z[f], Z[f] + .9, .05, .17, X, 'd'); b.hop(m0 + 1.5, m1 - 1.5, Z[f] + .9, Z[f] + 1, .02, .2, LA, ''); }
    b.hop(m0 + 2, m0 + 5, 18.8, 21.4, -6.5, -3.5, X, 'd');
    for (const x of [m0 + 3, m0 + 6.4]) { const Y = -5; b.hop(x - .13, x + .13, 18.8, 27.5, Y - .13, Y + .13, son('#8e9498'), 'd'); for (let k = 0; k < 6; k++) { const a = k * 1.047, z = 23 + (k % 3) * 1.7; b.hop(x + Math.cos(a) * .5 - .12, x + Math.cos(a) * .5 + .12, z, z + 1.6, Y + Math.sin(a) * .5 - .08, Y + Math.sin(a) * .5 + .08, son('#dfe2e2'), ''); } }
    b.hop(-.3, w + .3, 16.6, 16.85, -r - .3, .7, X, ''); bong(16.87, ['t_song', '#7a8a94'], .4, w - .4, -r, .2); }
  C.dong('truong_nghe_a');
  // dãy ba tầng dọc Hồng Quang và dãy nối phía nam : cửa kéo tầng trệt, dải sàn xanh lá, nẹp đứng xanh
  const ba = (w, r) => { const K = luu(), Z = [0, 3.8, 7.3, 10.6]; for (const i of [0, 1, 2, 3]) { tra(K); const l = xoay(i, w, r), n = Math.max(2, Math.round(l / 4.2)), c = l / n; for (let f = 0; f < 3; f++) { b.tangZ = [Z[f], Z[f + 1]]; const lo = []; for (let j = 0; j < n; j++) { if (i % 2 && f) { lo.push([c * j + c * .5 - .8, c * j + c * .5 + .8, Z[f] + 1, Z[f] + 2.6]); } else if (!(i % 2)) lo.push(f ? [c * j + .75, c * (j + 1) - .75, Z[f] + .95, Z[f] + 2.7] : [c * j + .5, c * (j + 1) - .5, .05, 2.9]); } b.tuong(0, l, Z[f], Z[f + 1], 0, X, lo, .16); for (const [a, e, z, y] of lo) b.tam(a, e, z, y, -.15, f ? ['cua_kinh', '#d8e0e0', '#2e4a50'] : ['cua', i ? '#8a9490' : '#b8bab4']); if (f) for (const [a, e, z, y] of lo) for (const s of [a - .28, e + .1]) b.hop(s, s + .18, z - .7, y + .55, 0, .22, LA, ''); }
      for (const z of Z.slice(1, 3)) { b.hop(-.6, l + .6, z - .1, z + .28, 0, .75, X, ''); b.hop(-.62, l + .62, z - .42, z - .1, 0, .78, LA, ''); } } tra(K); b.hop(-.9, w + .9, 10.6, 10.95, -r - .9, 1, X, ''); maiHoi(w, r, 10.95, 1.5, ['t_song', '#6f818c'], X, .2); };
  mo(); { const w = khung([478, 806], [505, 1052]); ba(w, 10.5); } { const w = khung(...TRUONG.c.slice(0, 2)); ba(w, TRUONG.c[2]); }
  // rào mới phía quảng trường, sân bê tông
  rao([RAO_TRUONG[0], [566, 750]], 3.2, (l, j, n) => songRao(l, j === n - 1)); rao([[610, 734], RAO_TRUONG[1]], 3.2, (l, j, n) => songRao(l, j === n - 1));
  function songRao(l, cuoi) { b.tangZ = [0, 2]; b.hop(0, l, 0, .5, -.1, .1, X, 'd'); b.nho(() => { for (let x = .3; x < l - .1; x += .14) b.hop(x - .012, x + .012, .5, 1.9, -.012, .012, son('#4a5450'), 'td'); }); b.hop(.1, l - .1, 1.75, 1.8, -.02, .02, son('#4a5450'), ''); for (const x of cuoi ? [0, l] : [0]) { b.hop(x - .18, x + .18, 0, 2.1, -.18, .18, X, 'd'); b.hop(x - .24, x + .24, 2.1, 2.2, -.24, .24, LA, ''); } }
  { const l = khung([566, 750], [610, 734]); for (const x of [0, l]) { b.hop(x - .35, x + .35, 0, 3, -.35, .35, X, 'd'); b.hop(x - .42, x + .42, 3, 3.15, -.42, .42, LA, ''); } for (const [a, e] of [[.4, l / 2], [l / 2, l - .4]]) { b.hop(a, e, .15, .25, -.03, .03, son('#4a5450'), ''); b.hop(a, e, 1.8, 1.9, -.03, .03, son('#4a5450'), ''); for (let x = a; x <= e; x += .16) b.hop(x - .014, x + .014, .15, 1.9, -.014, .014, son('#4a5450'), 'td'); } }
  C.dong('truong_nghe_b');
  // nền sân (ngay trên cỏ) : ga, trường
  mo(); { khung([424, 524], [624, 524]); const g = P(424, 524), h = P(624, 524), l = Math.hypot(h[0] - g[0], h[1] - g[1]), u = [(h[0] - g[0]) / l, (h[1] - g[1]) / l], q = e => { const p = P(...e), a = p[0] - g[0], c = p[1] - g[1]; return [(a * u[0] + c * u[1]) / M, .012, (a * u[1] - c * u[0]) / M]; }, nen = (A, m) => { const [a, c, d, e] = A.map(q), uv = [a, c, d, e].map(p => [p[0] / 4, p[2] / 4]); b.mat(e, d, c, a, m, [uv[3], uv[2], uv[1], uv[0]]); };
    for (const q of [[[212, 292], [316, 304], [300, 342], [231, 392]], [[316, 304], [392, 318], [384, 340], [300, 342]], [[484, 752], [680, 628], [696, 692], [502, 772]]]) nen(q, ['bt_loang', '#aaa49a']);
    nen([[318, 300], [400, 316], [735, 400], [735, 330]], ['bt_loang', '#aaa49a']); nen([[380, 300], [735, 330], [735, 480], [380, 452]], ['bt_loang', '#a29c92']); nen([[20, 235], [735, 335], [1048, 340], [20, 120]], ['bt_loang', '#a8a298']); nen([[486, 777], [690, 700], [720, 1060], [510, 1060]], ['bt_loang', '#c8c0ac']); }
  C.dong('ga_nen');
  return { chu: C.chu };
}
