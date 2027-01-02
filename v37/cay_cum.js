// Phượng, bằng lăng, nhãn, xoài, hoa giấy vẽ từng lá, cùng cách với cây bàng và cây sấu. Khung : khungBang() (cay_bang.js) với mu khối tán ; lá, hoa : veLa() dưới đây.
// Dáng chọn theo ảnh phố Hải Dương (kho ảnh khảo sát) và ảnh LE gửi 02/01/2027. Ô lá : outils/thanh_pho/cay/la_loai.py, mỗi ô hai lá (hoặc hai nhành, hai chùm hoa).
// D.la : o tên ô, bo [[lá, phần]] , dai dài nhất (m), b nửa bề ngang / dài, cum [ít, nhiều] lá mỗi đầu cành, phi [lá ngoài, lá giữa] góc với trục cành, ru độ rủ, gap góc gập hai bên sống lá (0 : phẳng), non phần lá non ở ngọn sáng và số lá non
// D.hoa : o, bo, ti phần đầu cành có hoa, tren chỉ từ độ cao này của tán, dai cỡ chùm, ru 1 : chùm ngả theo cành (hoa giấy), 0 : đứng thẳng ; xuong 1 : buông thõng xuống
import * as THREE from 'three';
import { khungBang } from './cay_bang.js';
const Y = new THREE.Vector3(0, 1, 0);
export const C = (vo, r, chung, dang) => ({ la: 'xoai_la', vo, r, cum: 1, moi: 1, n: 1, co: .5, khung: khungBang, ve: veLa, dang: dang.map(d => ({ tangs: 3, tren: 1, lech: .12, ep: .9, cong: .1, nghieng: .12, vuot: [5, 8], ...chung, ...d })) });
function veLa({ iv, ngon, D0: D, o, u8, dinh, I, Q, V }) {
  const F = D.la, H = D.hoa, tong = B => B.reduce((s, b) => s + b[1], 0), chon = (B, T) => { let t = Q() * T; for (const b of B) if ((t -= b[1]) < 0) return b[0]; return B[0][0]; }, T1 = tong(F.bo), T2 = H ? tong(H.bo) : 0;
  const o2 = (O, k) => { const [x, y, w] = u8(O[k >> 1], 1); return [x + (k & 1 ? w / 2 : 0), y, w]; };
  const tam = (p, h, b, l, B, ru, k, k2, ô, sac, gap, hai) => { const [x0, y, w] = ô, lat = Q() < .5 ? -1 : 1, n = h.clone().cross(b).normalize(); if (n.y < 0) n.negate();
    const c = (g, v, kk, q) => (gap ? [-1, 0, 1] : [-1, 1]).map(s => dinh(s ? g.clone().addScaledVector(b, s * B * Math.cos(gap * q)).addScaledVector(n, -B * Math.sin(gap * q)) : g, x0 + w / 4 * (1 + s * lat * .97), y + w * (1 - v), gap ? kk * (s < 0 ? .8 : s ? .92 : 1.16) : kk * (s < 0 ? .92 : 1.05), 1, sac)), m = gap ? 2 : 1;
    const g = u => p.clone().addScaledVector(h, l * u * (1 - .1 * ru * u)).add(V(0, -ru * l * .5 * u * u, 0)), R = hai ? [c(p, .01, k, .8), c(g(.52), .52, (k + k2) / 2, 1), c(g(1), .99, k2, 1.1)] : [c(p, .01, k, 1), c(g(1), .99, k2, 1)];
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < m; j++) I.push(R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i][j], R[i + 1][j + 1], R[i + 1][j]); };
  const buoc = [1, 1, 3, 9][iv], to = [1, F.to1 || 1.3, 2.2, 3.6][iv], sang = D.sang || 1, so1 = Math.max(3, Math.round(F.cum[0] * .6));
  for (let i = 0; i < ngon.length; i += buoc) { const [p, tr, sg, sac] = ngon[i], X = tr.clone().cross(Math.abs(tr.y) < .99 ? Y : V(1, 0, 0)).normalize(), Z = X.clone().cross(tr), so = [F.cum[0] + Math.floor(Q() * (F.cum[1] - F.cum[0] + 1)), so1, so1, 3][iv], a0 = Q() * 6.3, non = sg > .55 && Q() < (F.pNon ?? .3);
    for (let j = 0; j < so; j++) { const u = so > 1 ? j / (so - 1) : .5, a = a0 + j * 2.4 + (Q() - .5) * .5, phi = F.phi[0] + (F.phi[1] - F.phi[0]) * u + (Q() - .5) * .35, l = F.dai * to * (1 - .25 * u) * (.8 + Q() * .2), h = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a)).multiplyScalar(Math.sin(phi)).addScaledVector(tr, Math.cos(phi)).normalize(), b = h.clone().cross(tr); if (b.lengthSq() < 1e-3) b.copy(X); b.normalize();
      const k = (.36 + .82 * sg) * (.68 + .38 * u) * (.9 + Q() * .2) * sang, gan = !iv && sg > .35; tam(p.clone().addScaledVector(tr, .06 * u - .02), h, b, l, l * F.b, F.ru * (.7 + Q() * .6), k * .78, k * 1.06, o2(o[F.o], non && u > .45 ? F.non ?? F.bo[0][0] : chon(F.bo, T1)), sac, gan ? F.gap || 0 : 0, gan); } }
  // hoa : hai tấm đứng chéo nhau, nhìn gần thêm tấm thứ ba ; ở mức xa gộp thành chùm to hơn cho còn thấy màu
  if (H) { const ys = ngon.map(e => e[0].y), y0 = Math.min(...ys), y1 = Math.max(...ys), L = ngon.filter(e => e[0].y > y0 + (y1 - y0) * (H.tren || 0) && e[2] > (H.sang ?? .3)).map(e => [Math.sin(e[3] * 997) * .5 + .5, e]).sort((a, b) => a[0] - b[0]).slice(0, Math.round(ngon.length * H.ti)).map(e => e[1]), bh = [1, 1, 2, 4][iv], th = [1, 1.1, 1.5, 2.1][iv];
    for (let i = 0; i < L.length; i += bh) { const [p, tr, sg, sac] = L[i], h = (H.xuong ? V((Q() - .5) * .3, -1, (Q() - .5) * .3) : H.ru ? tr.clone().add(V((Q() - .5) * .7, -.1 + Q() * .4, (Q() - .5) * .7)) : V((Q() - .5) * .5, 1, (Q() - .5) * .5).addScaledVector(tr, .5)).normalize(), l = H.dai * th * (.75 + Q() * .4), a0 = Q() * 3.14, X = h.clone().cross(Math.abs(h.y) < .9 ? Y : V(1, 0, 0)).normalize(), Z = X.clone().cross(h), k = (.72 + .36 * sg) * (H.k || 1), ô = o2(o[H.o], chon(H.bo, T2));
      for (let j = 0, m = iv ? 2 : 3; j < m; j++) { const a = a0 + j * 3.14159 / m; tam(p.clone().addScaledVector(h, H.len ?? .04), h, X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a)), l, l * (H.b || .25), H.ru ? .5 : 0, k, k * 1.06, ô, .5, 0, H.ru && !iv); } } }
}

// ---------- phượng : tán dù, từng lớp lá lông chim nằm ngang, hở trời giữa các lớp, cành đen uốn lượn ; lá dài 40 đến 55 cm
const LP = { o: 'phuong_la', bo: [[0, 4], [1, 4], [2, 2], [3, .5]], dai: .54, b: .32, cum: [5, 8], phi: [1.5, .95], ru: .6, gap: .2, non: 1 }, HP = { o: 'phuong_bong', bo: [[0, 1], [1, 1], [2, 1], [3, 1]], ti: .05, tren: .35, dai: .46, len: .1 };
const KP = { la: LP, sang: 1.2, det: .27, ro: .33, doc: .35, vuot: [7, 11] };
export const PHUONG = C(1, .15, { ...KP, H: 9.5, rx: 4.5, n: 560, nh: 3, mu: 18, the: .36, duoi: .56, hoa: HP }, [
  { the: .46, duoi: .64, nh: 4, mu: 18, rx: 4.6, cong: .04, nghieng: .05 },                          // thân thẳng cao, tán dù phẳng (Trần Hưng Đạo đông)
  { the: .34, nghieng: .24, nga: 1, lech: .24, cong: .16 },                                       // thân lượn, lớp lá tách nhau (Ngô Quyền)
  { co: 1, the: .2, duoi: .5, nh: 3, rx: 4.1, H: 10, mu: 15, cong: .2 },                             // chẻ thấp, cành lượn vươn cao (gần ga)
  { the: .3, duoi: .46, nghieng: .36, nga: 1, lech: .36, ep: .7, nh: 2, cong: .1, co: 1 }]);         // ngả hẳn ra đường, cành vươn dài (ảnh LE)
export const PHUONG_HOA = C(1, .15, { ...KP, H: 9.5, rx: 4.5, n: 520, nh: 3, mu: 18, the: .36, duoi: .56, hoa: { ...HP, ti: .62, tren: .1, sang: .12, len: .2, dai: .5 } }, [{ the: .42, duoi: .6, nh: 4 }, { nghieng: .22, nga: 1, lech: .2, cong: .14 }, { co: 1, the: .24, duoi: .5, H: 10, rx: 4.3 }]);
export const PHUONG_THUA = C(1, .11, { ...KP, H: 8, rx: 3.6, n: 200, nh: 3, mu: 12, the: .4, duoi: .52, vuot: [9, 13], la: { ...LP, cum: [3, 6], bo: [[1, 4], [0, 2], [3, .6]] }, hoa: { ...HP, ti: .04 } }, [{ cong: .2 }, { nghieng: .24, lech: .25, nh: 2 }]);

// ---------- bằng lăng : lá đơn so le, chùm hoa tím đứng thẳng ngoài tán
const LB = { o: 'bang_lang_la', bo: [[0, 4], [1, 2.4], [2, 3], [3, .35]], dai: .54, b: .28, cum: [4, 7], phi: [1.5, .5], ru: .3, gap: .3, non: 1 }, HB = { o: 'bang_lang_bong', bo: [[0, 1.3], [1, 1.2], [2, 1], [3, 1]], ti: .34, tren: .25, sang: .34, dai: .42, len: .08, b: .27 };
const KB = { la: LB, H: 7, rx: 2.3, n: 430, nh: 4, mu: 12, ro: .46, the: .34, duoi: .4, hinh: 'trung', vuot: [7, 11] };
export const BANG_LANG = C(3, .085, KB, [{}, { the: .4, duoi: .46, nghieng: .24, nga: 1, lech: .22, cong: .16 }, { hinh: undefined, rx: 2.5, the: .36, duoi: .46, mu: 10, ro: .48 }, { rx: 1.8, n: 190, the: .46, duoi: .5, mu: 9, H: 6.2, vuot: [6, 9] }]);
export const BANG_LANG_HOA = C(3, .085, { ...KB, hoa: HB }, [{ hinh: 'non', H: 8.4, rx: 2.7, the: .17, duoi: .2, n: 640, mu: 18, ro: .4, hoa: { ...HB, ti: .46, tren: .2 } },   // nón lớn phủ hoa từ thấp (Trần Hưng Đạo)
  { the: .38, duoi: .44, nghieng: .3, nga: 1, lech: .28, cong: .18, hoa: { ...HB, ti: .22, tren: .5 } },   // thân ngả, hoa trên ngọn
  { hinh: 'cau', rx: 2.1, n: 380, the: .4, duoi: .46, H: 6.8 }, { H: 7.4, hoa: { ...HB, ti: .4 } }]);

// ---------- nhãn : lá kép dày, tán đặc hình vòm, thân chẻ thấp
const LN = { o: 'nhan_la', bo: [[0, 4], [1, 2.6], [2, 3], [3, .2]], dai: .36, b: .3, cum: [7, 10], phi: [1.75, .6], ru: .6, gap: 0, non: 3, pNon: .12 };
export const NHAN = C(0, .125, { la: LN, sang: 1.18, H: 7, rx: 3, n: 760, nh: 4, mu: 16, ro: .42, the: .3, duoi: .36, hinh: 'cau' }, [{}, { hinh: undefined, co: 1, the: .2, duoi: .32, rx: 3.5, H: 6.4, nh: 5, mu: 17, n: 820 },   // chẻ thấp nhiều thân, tán bè (Thanh Niên)
  { hinh: 'trung', rx: 2.3, H: 7.6, the: .32, duoi: .36, mu: 13, n: 620, ro: .46 }, { hinh: undefined, the: .44, duoi: .52, rx: 3.3, H: 8, n: 620, mu: 14, cong: .22, nghieng: .2 }, { rx: 2.5, the: .36, duoi: .44, nghieng: .22, nga: 1, lech: .24, n: 600 }]);

// ---------- xoài : lá dài hình mác mọc chùm ở đầu cành, rủ xuống ; tán đặc, tối bên trong, đọt non đồng đỏ hoặc xanh non
const LX = { o: 'xoai_la', bo: [[0, 5], [1, 3.4], [2, .5]], dai: .33, b: .15, cum: [13, 18], phi: [2.2, .8], ru: 1, gap: 0, non: 2, pNon: .16, to1: 1.5 };
export const XOAI = C(2, .15, { la: LX, H: 8, rx: 3.2, n: 860, nh: 4, mu: 18, ro: .4, the: .34, duoi: .4, hinh: 'cau', sang: 1.1 }, [{},   // quả cầu đặc trên thân cao (Nguyễn Lương Bằng)
  { hinh: 'trung', H: 9, rx: 2.9, the: .26, duoi: .27, mu: 20, n: 800 },   // trứng cao, lá rủ thấp
  { hinh: 'trung', H: 8.6, rx: 2.7, the: .32, duoi: .36, nghieng: .3, nga: 1, lech: .26, ep: .8, mu: 14, ro: .46, cong: .16 }, { hinh: undefined, H: 8, rx: 3.3, the: .36, duoi: .44, mu: 13, n: 600, cong: .14 }, { hinh: undefined, co: 1, H: 9.5, rx: 4, the: .24, duoi: .36, mu: 19, n: 900, nh: 4 }]);
export const XOAI_DOT = C(2, .15, { la: { ...LX, non: 3, pNon: .55 }, H: 8, rx: 3.1, n: 700, nh: 4, mu: 17, ro: .4, the: .34, duoi: .4, hinh: 'cau' }, [{}, { hinh: 'trung', H: 8.6, rx: 2.8, the: .28, duoi: .32 }]);

// ---------- hoa giấy : bụi cành dài vươn cong, lá bắc mỏng phủ kín ngọn
const LG = { o: 'giay_la_nhanh', bo: [[0, 1], [1, 1]], dai: .38, b: .25, cum: [4, 6], phi: [1.4, .4], ru: .5, gap: .2, non: 1 }, HG = (...k) => ({ o: 'giay_bong', bo: k, ti: .8, tren: .1, sang: .25, dai: .5, ru: 1, len: -.05, b: .26, k: 1.05 });
const KG = { la: LG, H: 3.4, rx: 1.5, n: 230, nh: 5, mu: 9, ro: .48, the: .28, duoi: .34, co: 1, cong: .24, vuot: [10, 15], doc: 1.1, lech: .2 };
const G4 = h => [{ hoa: h }, { hoa: h, H: 2.6, rx: 1.4, the: .12, duoi: .16, nh: 6, n: 210 }, { hoa: h, H: 4.4, rx: 1.7, the: .42, duoi: .5, n: 250, nghieng: .24, nga: 1 }, { hoa: h, H: 3.2, rx: 1, hinh: 'cau', the: .42, duoi: .5, n: 130, mu: 7, vuot: [3, 5] }];
export const GIAY_HONG = C(0, .055, KG, G4(HG([0, 1], [1, 1]))), GIAY_CAM = C(0, .055, KG, G4(HG([2, 1]))), GIAY_TRANG = C(0, .055, KG, G4(HG([3, 1]))), GIAY_DO = C(0, .055, KG, G4(HG([4, 1]))), GIAY_PHAN = C(0, .055, KG, G4(HG([5, 1])));
