// Quanh hội trường Đảng (số 5 Hồng Quang) theo ảnh từ trên cao LE gửi 29/12/2026 : sân nhựa xám, bồn cỏ viền gạch, hàng hoàng nam và liễu ven hồ, nhà xe mái tôn, nhà trắng chữ L mái đỏ nâu, cây lớn ; nước hồ sẫm.
// Đoán : mặt khuất nhà chữ L, nhà xe ; loài cây lớn góc hồ.
import * as THREE from 'three';
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import * as CL from '../nha/cay_leo.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { boDo } from './toa_lon.js';
const M = 39.37, hop4 = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const XE1 = hop4(-20500, -19700, 7660, 8060), XE2 = hop4(-20400, -19400, 7250, 7640), L1 = hop4(-20340, -19000, 5560, 5930), L2 = hop4(-20340, -20010, 4900, 5560);
export const boThua = J => boKhoiTho(J, [XE1, XE2, L1, L2, hop4(-22800, -20800, 5500, 7900)]);
export const khoi = () => [[XE1, 3], [L1, 7.5], [L2, 7.5]].map(([p, z]) => langTru({ p, z: [HE - M, HE + z * M] }));
export const CAY = [
  ...Array.from({ length: 12 }, (_, i) => [-21640 + i * 92, 7880 + (i * 37 % 5) * 9, 'hoang_nam', 6.6 + (i * 5 % 7) * .5, 2.6]),
  ...[[-21560, 7985], [-21330, 7992], [-21840, 7980], [-22120, 7985]].map(([x, y], i) => [x, y, 'la_ru', 4.4 + i % 2 * .6, 4]),
  [-22760, 7760, 'xa_cu', 13, 13], [-22420, 7800, 'da_si', 11.5, 13], [-22060, 7790, 'sau', 11, 11], [-22680, 7380, 'phuong', 12, 12], [-22300, 7480, 'xa_cu', 13.5, 13], [-21960, 7420, 'sau', 10.5, 10], [-22880, 7080, 'muong', 10, 9], [-21700, 7650, 'muong', 9, 9],
  [-22740, 5700, 'xa_cu', 14, 14], [-22420, 5480, 'xa_cu', 13, 13], [-22000, 5400, 'sau', 12, 12], [-21600, 5420, 'long_nao', 11, 12], [-22760, 5180, 'sau', 12, 12], [-22300, 5080, 'da_si', 11, 12], [-21200, 5380, 'sau', 9, 8],
  [-20860, 7420, 'hoang_nam', 6, 2.6], [-19500, 8150, 'nhan', 8, 8], [-19250, 7900, 'sau', 9, 9], [-19300, 7560, 'cau_vua', 9, 5], [-18900, 7700, 'xoai', 9, 9]].map(q => [...q, 2]);

export function dung({ sang, vN, them }) {
  const C = congCu({ W: (x, y) => [x, y], sang, vN, them }), H = boDo(C), { son, bong, khung } = C, G0 = [-21500, 6500]; let b, D;
  const mo = () => { [b, D] = H.mo(); }, goc = () => khung(G0, [G0[0] + M, G0[1]]), L = ([x, y]) => [(x - G0[0]) / M, -(y - G0[1]) / M];
  const nen = (P, z, m, k = 1.6) => { const Q = P.map(L); let S = 0; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; S += p[0] * q[1] - q[0] * p[1]; }); for (const t of THREE.ShapeUtils.triangulateShape(Q.map(q => new THREE.Vector2(...q)), [])) { let [p, q, r] = t.map(i => Q[i]); if ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0) [q, r] = [r, q]; b.mat(...[p, q, r, r].map(v => [v[0], z, v[1]]), m, [p, q, r, r].map(v => [v[0] / k, v[1] / k])); } };
  const vien = (P, h, w, m) => { P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = khung(p, q); b.hop(-w / 2, l + w / 2, 0, h, -w / 2, w / 2, m, 'd'); }); goc(); };
  mo(); goc();
  // nước ba ao ven Hồng Quang : sẫm, chỉ thấy ở chỗ đất khoét
  for (const [x0, x1, y0, y1] of [[-23700, -19100, 7300, 10700], [-26800, -23200, -2100, 1700], [-28800, -24300, 3300, 7800]]) nen(hop4(x0, x1, y0, y1), -(HE + 22) / M, son('#3a4a47'));
  nen([[-22850, 5620], [-20720, 5620], [-20640, 7960], [-21400, 7960], [-21400, 7600], [-22850, 7600]], .075, ['nhua', '#94928f']);
  const GD = ['gach', '#b0603f'], CO = ['co', '#6c8a42'];
  for (const P of [[[-22700, 5740], [-21350, 5740], [-21350, 6130], [-21720, 6130], [-21720, 6260], [-22180, 6260], [-22180, 6130], [-22700, 6130]], [[-22700, 7020], [-22060, 7020], [-22060, 7120], [-21560, 7120], [-21560, 7560], [-22700, 7560]]]) { nen(P, .2, CO); vien(P, .28, .24, GD); }
  // luống hoa, bụi cắt trong bồn cỏ
  { const v = [[-21560, 5950], [-21900, 6080], [-22380, 5960], [-22560, 7180], [-21760, 7260], [-22180, 7260]]; for (const p of v) { const [x, y] = L(p); D.tien(x, y, .2, [[1.1, 0], [1.1, .1], [0, .12]], son('#6a4a34'), 12); for (let k = 0; k < 9; k++) CL.buiLa(b, x + Math.cos(k * 2.4) * (.2 + k * .09), .28, y + Math.sin(k * 2.4) * (.2 + k * .09), .5, ['giay_do', 'long_nao', 'giay_la', 'la_dai'][k % 4], 7); } }
  C.dong('ht_san');

  // thảm đỏ trên bậc, bồn gạch hai bên thềm
  mo(); { const P = [-20743, 7283], Q = [-20611, 6122], w = khung(P, Q), a = (w - 18.6) / 2, e = w - a; for (const x of [a + 3.4, e - 3.4]) { const T = son('#b8242a'); b.hop(x - .7, x + .7, .75, .77, -2.6, .22, T, ''); for (let i = 0; i < 5; i++) b.hop(x - .72, x + .72, 0, .62 - i * .13, .2 + i * .34, .56 + i * .34, T, 'bd'); } for (const [x0, x1] of [[a - 4.2, a - .3], [e + .3, e + 4.2]]) { b.hop(x0, x1, 0, .7, .3, 2.3, GD, 'd'); bong(.71, CO, x0 + .15, x1 - .15, .45, 2.15); for (let k = 0; k < 4; k++) CL.buiLa(b, x0 + .5 + k * .95, .68, 1.3, .9 + k % 2 * .35, ['long_nao', 'giay_do', 'la_dai', 'giay_la'][k], 10); }
    for (const x of [6, w - 6]) { D.thanh([x, 10.8], [x, 14], .05, .4, .45, son('#d0d4d4')); const q = [[x + .05, 12.6, .42], [x + 1.6, 12.4, .7], [x + 1.6, 13.5, .7], [x + .05, 13.8, .42]]; b.mat(...q, son('#d8241c')); b.mat(q[1], q[0], q[3], q[2], son('#d8241c')); } }
  // nhà xe mái tôn vàng xám, vách đỏ ; mái tôn xanh nối hông hội trường
  { const P = [XE1[0][0], XE1[2][1]], w = khung([XE1[1][0], XE1[2][1]], P), s = 400 / M; H.quanh(w, s, (i, l) => { b.tangZ = [0, 3]; b.tam(0, l, 0, 1.4, 0, ['s_ton', '#8a4438']); b.tam(0, l, 1.4, 2.9, 0, ['s_ton', '#2f6a62']); }); b.mat([-.4, 2.8, .6], [w + .4, 2.8, .6], [w + .4, 4, -s / 2], [-.4, 4, -s / 2], ['s_ton', '#c8bca0']); b.mat([w + .4, 2.8, -s - .4], [-.4, 2.8, -s - .4], [-.4, 4, -s / 2], [w + .4, 4, -s / 2], ['s_ton', '#c8bca0']); }
  { const w = khung([XE2[1][0], XE2[2][1]], [XE2[0][0], XE2[2][1]]), s = 390 / M; for (let x = .2; x <= w; x += (w - .4) / 5) for (const o of [-.2, -s + .2]) b.hop(x - .06, x + .06, 0, 3.4, o - .06, o + .06, son('#6a7474'), 'td'); b.mat([-.3, 3.4, .4], [w + .3, 3.4, .4], [w + .3, 4.5, -s], [-.3, 4.5, -s], ['s_ton', '#2f7a68']); b.mat([w + .3, 3.36, .4], [-.3, 3.36, .4], [-.3, 4.46, -s], [w + .3, 4.46, -s], son('#4a6a62'), null, .7); }
  // nhà trắng chữ L hai tầng, mái ngói đỏ nâu
  { const N = ['n_do', '#7e4238'], X = { m: ['s_nhe', '#eeece4'], vien: son('#f6f4ee') }; { const P = [-19000, 5930], Q = [-20340, 5930], w = khung(P, Q); C.nha(P, Q, 9.2, [3.7, 3.6], [['cua', 'cua'], ['cua'], ['cua'], ['cua']], X); C.maiBon(w, 9.2, 7.45, 2.3, N, .6); } { const P = [-20340, 5560], Q = [-20340, 4900], w = khung(P, Q); C.nha(P, Q, 8.4, [3.7, 3.6], [['cua', 'cua'], ['cua'], ['cua'], ['cua']], X); C.maiBon(w, 8.4, 7.45, 2.1, N, .6); } }
  C.dong('ht_nha');
  return C.chu;
}
