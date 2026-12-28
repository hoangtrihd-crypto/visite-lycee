// Quy hoạch vòng hồ (27/12/2026) : khối nhà lớn, tường rào, cổng, sân của Hồng Quang, Hoàng Hoa Thám, Thanh Niên, Đoàn Kết, Trần Hưng Đạo bờ hồ. Mới là khối đúng chỗ, đúng cỡ ; chi tiết từng nhà làm sau.
// Số đo : quy_hoach_so_do.js (mái trên ảnh vệ tinh đã trừ độ ngả, rào và cổng đọc trên dãy ảnh dài 6/2025). Nhà phố xen giữa : outils/thanh_pho/quy_hoach.mjs.
// Toạ độ [d, o] theo tim từng phố, o = mét, dương = bên trái khi đi theo chiều tim. Đoán : mặt sau, màu tường sau rào.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { congCu } from './cong_cu.js';
import * as NN from './nga_nam.js';
import { SEN } from './sen_so_do.js';
import { baoHiem, raoVom, thieuNhi } from './toa_lon.js';
import { congChung, khuCongNghiep, kimBao, truongThanh } from './toa_lon_2.js';
import { chinhSach, daiCo, maiDo, nhaVom, phucHoi, phuong } from './toa_lon_3.js';
import { TRUC, NHA, RAO, SAN, DON } from './quy_hoach_so_do.js';
const M = 39.37;
const tren = (T, d) => { let i = 0; while (i < T.length - 2 && T[i + 1][2] <= d) i++; const [a, b] = [T[i], T[i + 1]], k = (d - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const W = (p, d, o) => { const T = TRUC[p], [x, y] = tren(T, d), A = tren(T, d - 60), B = tren(T, d + 60), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [x - (B[1] - A[1]) / l * o * M, y + (B[0] - A[0]) / l * o * M]; };
const o4 = (p, s, a, b, c, d) => [W(p, a, s * c), W(p, b, s * c), W(p, b, s * d), W(p, a, s * d)];
// chân một khối : cạnh trước là dây cung hai đầu mặt tiền, các góc vuông (khớp với khung hình)
const chan = ([p, s, a, b, c, d]) => { const [A, B] = s > 0 ? [W(p, a, c), W(p, b, c)] : [W(p, b, -c), W(p, a, -c)], l = Math.hypot(B[0] - A[0], B[1] - A[1]), k = (d - c) * M / l, u = -(B[1] - A[1]) * k, v = (B[0] - A[0]) * k; return [A, B, [B[0] + u, B[1] + v], [A[0] + u, A[1] + v]]; };
const CAO = n => n === 1 ? [4] : [4.2, ...Array(n - 1).fill(3.6)], TC = { vom: 2.1, sat: 2, tuong: 2.2, gach: 1.9, ton: 2.3, thap: .8, luoi: 5 };
// tháp nước, nhà tròn cột đỏ, mái cây xăng
const THAP = ['HT', 3251, -46.2], TRON = ['HT', 2340, -17], XANG = ['TX', -1, 11350, 12000, 22, 32];

const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; };
export const boThua = J => { const K = [...NHA.map(e => [chan(e), 10]), ...NN.KHOI.map(([p]) => [p, 5]), ...DON.flatMap(e => khuc(e[2], e[3]).map(([a, b]) => [o4(e[0], e[1], a, b, e[4], e[5]), 5]))].map(([p, nguong]) => [p, Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1])), nguong]);
  for (const o of Object.values(J.cells)) o.k = o.k.filter(([x, y, w, s, a]) => { const r = Math.hypot(w, s) / 2, G = K.filter(e => x > e[1] - r && x < e[2] + r && y > e[3] - r && y < e[4] + r); if (!G.length) return true; const N = G.map(() => 0); const c = Math.cos(a), k = Math.sin(a); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = ((i + .5) / 8 - .5) * w, q = ((j + .5) / 8 - .5) * s; G.forEach((e, t) => { if (trong(x + p * c - q * k, y + p * k + q * c, e[0])) N[t]++; }); } return N.every((n, t) => n < G[t][5]); }); };
// cây trong sân các tòa lớn : [phố, d, o, loài, cao, tán, dày]
const CAY = [['TB', 26440, 35.5, 'cau_vua', 12, 5.5, 2], ['TB', 26465, 38, 'cau_vua', 12.8, 5.5, 2], ['TB', 26425, 38.8, 'cau_vua', 11.6, 5.2, 2], ['TB', 26540, 52, 'cau_vua', 9.5, 5, 2], ['TB', 26590, 61, 'cau_vua', 10, 5, 2], ['TB', 26640, 70, 'cau_vua', 9.6, 5, 2], ['TB', 24500, 29.5, 'cau_vua', 7.5, 3.8, 1], ['TB', 24560, 31.5, 'cau_vua', 8.6, 3.8, 1], ['TB', 25150, 31.5, 'cau_vua', 7.6, 3.6, 1], ['TB', 25210, 30, 'cau_vua', 8.2, 3.8, 1], ['TB', 24600, 26, 'nhan', 5, 6, 2], ['TB', 25060, 26, 'nhan', 4.8, 5.5, 2], ['TB', 25330, 27, 'nhan', 5.4, 6, 2], ['TB', 24200, 24, 'phuong', 7, 7, 1], ['TB', 27330, 19, 'bang_lang_hoa', 5.5, 6, 2]];
export function chuanBi({ V } = {}) {
  if (V?.that) for (const [p, d, o, m, h, t, k] of CAY) { const [x, y] = W(p, d, o); V.that.push([Math.round(x), Math.round(y), m, h, t, k]); }
  if (V?.that) V.that.push(...NN.CAY);
  const K = [], lt = (p, z0, z1) => K.push(langTru({ p, z: [HE + z0 * M, HE + z1 * M] }));
  for (const [p, h] of NN.KHOI) lt(p, -1, h);
  for (const e of NHA) lt(chan(e), -1, CAO(e[6]).reduce((a, b) => a + b));
  for (const e of SAN) for (const [a, b] of khuc(e[2], e[3])) lt(o4(e[0], e[1], a, b, e[4], e[5]), -.6, .02);
  for (const [p, s, a, b, o, k] of RAO) for (const [d, e] of khuc(a, b)) { if (k === 'cong' || k === 'tamquan') { const t = k === 'cong' ? 14 : 40; lt(o4(p, s, a - t, a + t, o - .35, o + .35), -.5, 2.6); lt(o4(p, s, b - t, b + t, o - .35, o + .35), -.5, 2.6); break; } lt(o4(p, s, d, e, o - .12, o + .12), -.5, TC[k]); }
  { const [p, d, o] = THAP; lt(o4(p, 1, d - 90, d + 90, o - 2.3, o + 2.3), -.5, 22); }
  return K;
}
function khuc(a, b) { const n = Math.max(1, Math.ceil((b - a) / 500)); return Array.from({ length: n }, (_, i) => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n]); }   // chia nhỏ để theo đường cong

export function dung({ sang, vN, them }) {
  const chuTat = [...NN.dung({ sang, vN, them })];
  for (const p in TRUC) {
    const C = congCu({ W: (d, o) => W(p, d, o), sang, vN, them }), { khung, luu, tra, xoay, son, bienHop, chuV, nha, maiBon, maiHoi, maiBang, rao, tru } = C;
    let b, D; const mo = () => { [b, D] = C.mo(); }, hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); }, dau = (s, a, c, o) => s > 0 ? [[a, o], [c, o]] : [[c, -o], [a, -o]];
    const NGOI = ['n_do', '#a84a38'], TON = { t: ['t_song', '#7a868a'], x: ['t_song', '#3f6a94'], r: ['n_do', '#9a5040'] };
    const ds = NHA.filter(e => e[0] === p && e[7] !== 'rieng'), nhom = Math.ceil(ds.length / 6);
    for (let g = 0; g < nhom; g++) {
      mo();
      ds.slice(g * 6, g * 6 + 6).forEach(([, s, a, c, o0, o1, n, kieu, mau, mai, chu], i) => {
        const T = [n > 2 ? 's_nhe' : 's_mua', mau], V = son(['#e8e4d8', '#dcd4c0', '#e4dccc'][i % 3]), k = { ho: 'cua', kinh: 'dai', vom: 'cua' }[kieu] || kieu, cao = CAO(n), sau = o1 - o0, [P, Q] = dau(s, a, c, o0), kc = i % 2 ? '#e8e8e4' : '#5a4638';
        const [w, z] = nha(P, Q, sau, cao, [[k], ['cua'], ['cua'], ['cua']], { m: T, vien: kieu === 'ho' ? son('#989690') : V, nhip: kieu === 'ho' ? 5 : 3.7, khungC: kieu === 'ho' ? '#3a3a38' : kc, kinh: kieu === 'ho' ? '#24282a' : kieu === 'kinh' ? '#4a7088' : '#4c6068', lc: 'dac', mLc: T }), K = luu(), h = Math.min(4.2, Math.min(w, sau) * .22);
        if (mai === 'n') maiBon(w, sau, z, h, NGOI, .7); else if (mai === 't' || mai === 'x') { if (sau > w) { xoay(1, w, sau); maiHoi(sau, w, z, Math.min(3, w * .16), TON[mai], T); tra(K); } else maiHoi(w, sau, z, Math.min(3, sau * .16), TON[mai], T); } else if (mai === 'r') { const r = Math.round(w / 9); for (let j = 0; j < r; j++) { const [q, x, y, t] = K; b.datKhung(q.map((v, e) => v + x[e] * w * j / r * t), x, y, t); xoay(1, w / r, sau); maiHoi(sau, w / r, z, 2.4, TON.r, T, .05); } tra(K); } else if (mai === 'k') { maiBang(w, sau, z, T, .3, 0); for (let x = 1; x < w; x += 5) for (const y of [-.4, -sau + .4]) b.hop(x - .15, x + .15, z, z + 1.4, y - .15, y + .15, son('#a8a6a0'), ''); } else maiBang(w, sau, z, T, .8, .25);
        if (kieu === 'vom') { const x = w / 2; b.hop(x - 4.4, x + 4.4, 0, z, 0, .9, T, 'dt'); b.mat([x - 4.7, z, .95], [x + 4.7, z, .95], [x, z + 2.6, .95], [x, z + 2.6, .95], T); b.mat([x + 4.7, z, .95], [x + 4.7, z, -4], [x, z + 2.6, -4], [x, z + 2.6, .95], NGOI); b.mat([x - 4.7, z, -4], [x - 4.7, z, .95], [x, z + 2.6, .95], [x, z + 2.6, -4], NGOI); b.hop(x - 4.7, x + 4.7, z - .25, z, 0, 1.05, V, ''); for (const y of [-2.7, 0, 2.7]) { b.tam(x + y - .6, x + y + .6, .1, 3.2, .92, ['cua_go_kinh', '#5a4030', '#4a5a5c']); b.tam(x + y - .55, x + y + .55, 5, 7, .92, ['cua_kinh', '#5a4030', '#4a5a5c']); } }
        if (chu) { const q = Math.min(w * .7, chu.length * .85), y = n > 1 ? z - .55 : 3; bienHop(w / 2 - q / 2, w / 2 + q / 2, y, y + 1.05, .3, chu, chu === 'KSFINANCE' ? '#232f5c' : ['#1f4f98', '#b8282c'][i % 2], '#ffffff'); }
        tra(K);
      });
      C.dong(`qh_${p}_${g}`);
    }
    if (p === 'TB') { baoHiem(C); khuCongNghiep(C); truongThanh(C); kimBao(C); } if (p === 'BD') { congChung(C); maiDo(C); chinhSach(C); } if (p === 'TX') { phucHoi(C); phuong(C); nhaVom(C, [5000, -55], [4300, -55], 10, { mau: '#ecd6a4', bien: 'NƯỚC CHXHCN VIỆT NAM MUÔN NĂM', ten: 'tx_vom_1' }); nhaVom(C, [6700, -44], [5970, -44], 10, { mau: '#efe4c6', bien: 'TRUNG TÂM BẢO VỆ SỨC KHỎE', thap: 1, ten: 'tx_vom_2' }); daiCo(C, [[10050, 8480, 20, 26.5], [6820, 5290, 18.5, 24]]); } if (p === 'HT') thieuNhi(C);   // dựng riêng ở toa_lon.js
    // ---- rào và cổng
    mo();
    const song = (l, z0, z1, m) => { for (const z of [z0 + .12, z1 - .12]) b.hop(.1, l, z - .018, z + .018, -.018, .018, son(m), ''); hai([[.1, z0, 0], [l, z0, 0], [l, z1, 0], [.1, z1, 0]], ['lc_sat', m]); };
    for (const [q, s, a, c, o, k, mau, chu] of RAO) {
      if (q !== p || chu === 'rieng') continue; const T = ['s_mua', mau], V = son('#e4dcc8'), duong = khuc(a, c).flatMap(([x, y], i) => i ? [y] : [x, y]), P = (s > 0 ? duong : [...duong].reverse()).map(d => [d, s * o]);
      const cho = { vom: [3.3, raoVom(b, D, son)], sat: [2.8, l => { b.tangZ = [0, 1.2]; b.hop(0, l, 0, .7, -.11, .11, T, 'd'); b.hop(0, l, .7, .78, -.15, .15, V, ''); song(l, .78, 1.9, '#2f3634'); tru(0, .17, 2, T, V); }], tuong: [3.2, l => { b.tangZ = [0, 2]; b.hop(0, l, 0, 2, -.08, .08, T, 'd'); b.hop(0, l, 2, 2.1, -.14, .14, V, ''); tru(0, .16, 2.15, T, V); }], gach: [3, l => { b.hop(0, l, 0, 1.8, -.1, .1, ['gach_trat', mau], ''); tru(0, .18, 1.95, ['gach_trat', mau]); }], ton: [3, l => { hai([[0, 0, 0], [l, 0, 0], [l, 2.3, 0], [0, 2.3, 0]], ['t_song', mau]); b.hop(-.04, .04, 0, 2.35, -.08, 0, son('#7a7a78'), ''); }], thap: [2.4, l => { b.hop(0, l, .62, .74, -.09, .09, T, ''); b.hop(0, l, .3, .38, -.05, .05, T, ''); b.hop(-.1, .1, 0, .85, -.1, .1, T, 'd'); }], luoi: [4, l => { b.hop(-.05, .05, 0, 5, -.05, .05, son('#8a9490'), ''); hai([[0, 0, 0], [l, 0, 0], [l, 1, 0], [0, 1, 0]], ['lc_sat', mau]); for (const z of [2.3, 3.6, 4.95]) b.hop(0, l, z - .02, z + .02, -.02, .02, son('#8a9490'), ''); }] }[k];
      if (cho) { rao(P, ...cho); if (chu) { const l = khung(P[0], P.at(-1)); chuV(.5, l - .5, .7, 1.6, .1, chu, '#f4e8b0', { nen: mau }); } continue; }
      const l = khung(P[0], P.at(-1)); b.tangZ = [0, 2.6];
      if (k === 'cong') { for (const x of [0, l]) { b.hop(x - .32, x + .32, 0, 2.6, -.32, .32, T, 'd'); b.hop(x - .4, x + .4, 2.6, 2.75, -.4, .4, V, ''); b.hop(x - .3, x + .3, 2.75, 2.9, -.3, .3, T, ''); } const m = Math.min(l / 2, 3.2); for (const [x, y] of [[.35, m], [l - .35, l - m]]) hai([[x, .1, 0], [y, .1, -.6], [y, 1.9, -.6], [x, 1.9, 0]], ['sat_hoa', '#2a3634']); if (chu) { b.hop(-.4, l + .4, 4.2, 5.15, -.15, .15, son(mau), ''); for (const x of [0, l]) b.hop(x - .14, x + .14, 2.9, 4.2, -.14, .14, son('#d8d4c8'), ''); chuV(.2, l - .2, 4.3, 5.05, .17, chu, '#b8201c', { nen: mau }); } }
      else {   // cổng kiểu đình : lối giữa cao, hai lối bên thấp, mái ngói chồng
        const mai3 = (a, e, z, h) => { const K = luu(), [g, r, n, t] = K; b.datKhung(g.map((v, i) => v + (r[i] * a + n[i] * 1.1) * t), r, n, t); maiBon(e - a, 2.2, z, h, NGOI, .55); tra(K); }, g0 = l * .19, g1 = l * .67; b.tangZ = [0, 6];
        for (const [x0, x1, h] of [[0, g0, 3.6], [g0, g1, 5.4], [g1, l, 3.6]]) { for (const x of [x0 + .35, x1 - .35]) { b.hop(x - .35, x + .35, 0, h, -.6, .6, T, 'd'); } b.hop(x0, x1, h - .8, h, -.6, .6, T, ''); mai3(x0 - .2, x1 + .2, h, 1.1); }
        b.hop(g0 + .8, g1 - .8, 6.3, 6.9, -.5, .5, T, ''); mai3(g0 + .6, g1 - .6, 6.9, .9); chuV(g0 + .3, g1 - .3, 4.7, 5.3, .63, chu, '#a8201c', { nen: mau });
      }
    }
    if (p === 'HT') {
      { const l = khung([TRON[1], TRON[2]], [TRON[1] - 100, TRON[2]]), DO_ = son('#b03028'); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; D.tien(Math.cos(a) * 4, Math.sin(a) * 4, .3, [[.16, 0], [.14, 3.1]], DO_, 8); } D.tien(0, 0, 0, [[4.8, 0], [4.8, .3], [0, .31]], ['bt_loang', '#b4b0a6'], 20); D.tien(0, 0, 3.3, [[5.2, 0], [5.2, .25], [2.2, 1.7], [2.2, 2.1], [0, 3.2]], NGOI, 20); }
      { khung([THAP[1], THAP[2]], [THAP[1] - 100, THAP[2]]); D.tien(0, 0, 0, [[2.4, 0], [1.9, 14], [2.1, 15], [5.8, 17.5], [6, 18], [6, 21.4], [5.6, 21.8], [0, 23]], ['bt_loang', '#b8b4a8'], 24); }
    }
    if (p === XANG[0]) { const [, s, a, c, o0, o1] = XANG, [P, Q] = dau(s, a, c, o0), l = khung(P, Q), h = o1 - o0; b.hop(0, l, 4.8, 5.8, -h, 0, son('#2458a8'), ''); b.hop(-.02, l + .02, 5.05, 5.3, -h - .02, .02, son('#e87828'), ''); chuV(l / 2 - 3, l / 2 + 3, 5.32, 5.76, .03, 'PETROLIMEX', '#ffffff', { nen: '#2458a8' }); for (const x of [l * .22, l * .78]) for (const o of [-h * .3, -h * .75]) { b.hop(x - .25, x + .25, 0, 4.8, o - .25, o + .25, son('#e8e8e8'), ''); b.hop(x - 1.6, x - .8, .15, 1.8, o - .3, o + .3, son('#e8e8ec'), ''); b.hop(x + .8, x + 1.6, .15, 1.8, o - .3, o + .3, son('#e8e8ec'), ''); b.hop(x - 2.2, x + 2.2, 0, .15, o - .6, o + .6, ['bt_loang', '#b4b0a8'], ''); } }
    // ---- sân lát
    const G = W(p, TRUC[p][Math.floor(TRUC[p].length / 2)][2], 0); b.datKhung([G[0], HE, -G[1]], [1, 0, 0], [0, 0, 1], M); const VL = { b: ['bt_loang', '#b4b0a6'], g: ['gach_men', '#b8a08c'], n: ['bt_loang', '#7c7c7a'] };
    for (const [q, s, a, c, o0, o1, v] of SAN) if (q === p) for (const [x, y] of khuc(a, c)) { const Q = o4(p, s, x, y, o0, o1).map(e => [(e[0] - G[0]) / M, .006, -(e[1] - G[1]) / M]); b.mat(...(s > 0 ? Q : [...Q].reverse()), VL[v]); }
    C.dong(`qh_rao_${p}`); chuTat.push(...C.chu);
  }
  // ---- sen trên ba ao cạnh Hồng Quang : lá hình sáu cạnh hơi nghiêng, cao thấp khác nhau, vài bông hồng
  const NUOC = -24, LA = ['#5f8f4a', '#6f9c54', '#4f8042', '#7fa862'].map(m => ['son', m]), HOA = ['son', '#e79ab4'];
  SEN.forEach((X, a) => {
    const C = congCu({ W: (d, o) => [d, o], sang, vN, them }), [b, D] = C.mo(), gx = X[0], gy = X[1]; b.datKhung([gx, NUOC, -gy], [1, 0, 0], [0, 0, 1], M); let h = 7 + a; const R = () => (h = h * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) R();
    for (let i = 0; i < X.length; i += 2) {
      const x = (X[i] - gx) / M, y = -(X[i + 1] - gy) / M, r = .42 + R() * .4, z = .08 + R() * R() * .8, t = R() * 6.28, k = (R() - .5) * .5 * Math.min(1, z * 2), g = R() * 6.28, q = j => { const c = Math.cos(t + j * 1.0472) * r, s = Math.sin(t + j * 1.0472) * r; return [x + c, z + (c * Math.cos(g) + s * Math.sin(g)) * k, y + s]; }, m = LA[i / 2 % 4];
      b.mat(q(3), q(2), q(1), q(0), m); b.mat(q(0), q(5), q(4), q(3), m);
      if (i % 46 === 0) D.tien(x + .3, y, z + .1, [[.03, 0], [.14, .1], [.12, .24], [0, .3]], HOA, 6);
    }
    C.dong(`qh_sen_${a}`);
  });
  return chuTat;
}
