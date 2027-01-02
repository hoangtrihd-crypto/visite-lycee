// Cây sấu (Dracontomelon duperreanum) vẽ từng lá kép, theo cách của cây bàng (cay_bang.js). Xem ảnh phố Hải Dương : thân xám thẳng, chẻ chữ V thành vài cành vươn lên, tán là nhiều khối tròn bồng chồng lên nhau, khối trên sáng, khe giữa các khối tối ;
// lá kép lông chim lẻ dài 30 đến 45 cm, mọc chùm 5 đến 9 lá quanh đầu cành, cong rủ xuống như tán dù nhỏ.
// khungBang() (cay_bang.js) dựng khung với mu : số khối tán ; veSau() vẽ lá. Ô lá : sau_la của tp/cay_la2.webp (outils/thanh_pho/cay/la_sau.py), mỗi ô hai lá : 0 xanh đậm, 1 xanh, 2 non vàng, 3 vàng rụng, 4 xanh, 5 ngả vàng.
import * as THREE from 'three';
import { khungBang } from './cay_bang.js';
// trên vỉa hè : thân cao, lá từ chừng 4,5 m trở lên, tán 6 đến 7 m, thân hơi ngả ra đường. mu số khối, ro cỡ khối (phần của bán kính tán), dai lá dài nhất (m)
const P = { H: 9.6, the: .4, tangs: 3, duoi: .5, tren: .96, rx: 2.9, n: 650, nh: 3, mu: 11, ro: .44, cong: .1, nghieng: .14, lech: .12, ep: .9, vom: .35, vuot: [5, 8], dai: .42, cum: [6, 9] };
const C = (dang, r = .135) => ({ la: 't_sau', vo: 0, r, cum: 1, moi: 1, n: 1, co: .5, khung: khungBang, ve: veSau, dang });
export const SAU = C([{ ...P }, { ...P, the: .46, duoi: .54, rx: 2.6, mu: 9, nghieng: .26, nga: 1, lech: .2 }, { ...P, the: .34, mu: 12, rx: 3.1, cong: .18, n: 700 }, { ...P, the: .44, nh: 2, mu: 8, ro: .5, nghieng: .2, lech: .25, ep: .82 }, { ...P, the: .5, duoi: .56, rx: 2.5, mu: 9, n: 580, cong: .05 }, { ...P, the: .38, mu: 13, ro: .38, rx: 3.1, nghieng: .3, nga: 1 }]);
// cây non, thưa : lá xanh non sáng, thấy rõ cành chẻ (ảnh Đại lộ Hồ Chí Minh)
export const SAU_NON = C([{ ...P, H: 8, the: .48, duoi: .56, rx: 2.5, n: 210, mu: 7, ro: .46, non: 1, cong: .2, vuot: [6, 9] }, { ...P, H: 8, the: .42, duoi: .5, rx: 2.7, n: 240, mu: 8, non: 1, nghieng: .24, vuot: [7, 10] }], .085);
// cây già, tán dù rộng, cành to khuỷu, mép rủ thấp (ảnh bờ hồ)
export const SAU_CO = C([{ ...P, co: 1, H: 12, the: .24, duoi: .3, tren: 1, rx: 5, n: 1750, nh: 5, mu: 21, ro: .33, cong: .05, nghieng: .04, lech: .08, ep: .95, vuot: [12, 16] }, { ...P, co: 1, H: 13, the: .28, duoi: .36, tren: 1, rx: 4.8, n: 1650, nh: 4, mu: 19, ro: .35, cong: .08, nghieng: .12, vuot: [12, 16] }], .27);

// cây sân trường, công viên : thân thấp, tán tròn đặc gần chạm tầm đầu người, lá non sáng phủ ngoài (ảnh LE gửi 02/01/2027)
export const SAU_SAN = C([{ ...P, H: 7.4, the: .22, duoi: .28, tren: 1, rx: 3.3, n: 1050, nh: 4, mu: 22, ro: .47, nghieng: .05, lech: .06, ep: .97, cong: .05, sang: 1, vuot: [4, 6], dai: .44 }, { ...P, H: 7.4, the: .25, duoi: .31, tren: 1, rx: 3.2, n: 980, nh: 4, mu: 19, ro: .5, nghieng: .09, lech: .1, ep: .92, sang: 1, vuot: [4, 7], dai: .44 }], .14);
// cây trước Ắc quy Hiền Nam, 43 Lê Thanh Nghị : chừng 7,5 m, thân ngả, một cành to rẽ thấp ra lòng đường, tán rộng rủ thấp, nhiều đọt non sáng
export const SAU_NGA = C([{ ...P, H: 7.6, the: .28, duoi: .36, tren: 1, rx: 3.7, n: 800, nh: 2, mu: 18, ro: .38, nghieng: .22, nga: 1, lech: .24, ep: .88, cong: .08, sang: 1, vuot: [10, 14], dai: .38 }], .13);
// cây trước Xuân Bắc cà phê : thân cong ngả ra đường, tán cao lệch hẳn về lòng đường, nhiều chồi nhô trên ngọn
export const SAU_LECH = C([{ ...P, H: 10, the: .36, duoi: .44, tren: 1, rx: 3.1, n: 880, nh: 3, mu: 17, ro: .4, nghieng: .3, nga: 1, lech: .32, ep: .72, cong: .14, vuot: [10, 14], dai: .4 }], .15);
// cây cổ thụ hai bên đường : thân to ngả, chẻ thấp, cành vươn dài đan nhau thành vòm trên lòng đường
export const SAU_VOM = C([{ ...P, co: 1, H: 13.5, the: .26, duoi: .46, tren: 1, rx: 5, n: 1300, nh: 3, mu: 17, ro: .34, cong: .1, nghieng: .2, nga: 1, lech: .28, ep: .8, vuot: [12, 16] }, { ...P, co: 1, H: 14, the: .32, duoi: .5, tren: 1, rx: 4.8, n: 1250, nh: 4, mu: 16, ro: .35, cong: .14, nghieng: .3, nga: 1, lech: .3, ep: .75, vuot: [12, 16] }], .23);
// ba dáng lấy từ ảnh khảo sát phố (02/01/2027)
// tán tròn như cây kẹo trên thân mảnh (Cựu Khê, Hồng Quang, Bạch Đằng)
export const SAU_TRON = C([{ ...P, H: 6.9, the: .46, duoi: .48, tren: 1, rx: 2.1, n: 420, nh: 4, mu: 11, ro: .46, hinh: 'cau', cong: .04, nghieng: .04, vuot: [4, 7], dai: .36 }, { ...P, H: 6.4, the: .44, duoi: .5, tren: 1, rx: 2.4, n: 380, mu: 10, hinh: undefined, det: .6, cong: .1, nghieng: .1, vuot: [5, 8], dai: .36 }, { ...P, H: 7.4, the: .42, duoi: .45, rx: 2.1, n: 430, mu: 12, ro: .44, hinh: 'trung', nghieng: .14, nga: 1, lech: .16, vuot: [5, 8], dai: .36, sang: 1 }], .09);
// tán tròn dày, chẻ thấp nhiều thân, mép tán rủ gần đầu người (ven hồ, vỉa hè Canh Nông, Thanh Niên)
export const SAU_DAY = C([{ ...P, H: 7.6, the: .22, duoi: .32, tren: 1, rx: 3.2, n: 820, nh: 5, mu: 18, ro: .42, hinh: 'cau', cong: .1, vuot: [5, 8], dai: .38 }, { ...P, H: 8, the: .28, duoi: .36, tren: 1, rx: 3, n: 760, nh: 4, mu: 16, ro: .42, hinh: 'trung', cong: .08, vuot: [5, 9], dai: .38 }, { ...P, H: 7.2, the: .2, duoi: .34, tren: 1, rx: 3.5, n: 780, nh: 5, mu: 17, ro: .38, co: 1, cong: .12, vuot: [6, 9], dai: .38, sang: 1 }], .14);
// cây lớn tán trứng cao, nhánh chĩa lên, lá từng cụm rời (Trần Hưng Đạo phía đông)
export const SAU_TRUNG = C([{ ...P, H: 11.4, the: .34, duoi: .42, tren: 1, rx: 3.1, n: 780, nh: 4, mu: 17, ro: .36, hinh: 'trung', cong: .06, vuot: [9, 13], dai: .42 }, { ...P, H: 11, the: .3, duoi: .46, tren: 1, rx: 3.4, n: 740, nh: 3, mu: 15, ro: .36, cong: .1, co: 1, nghieng: .16, vuot: [10, 14], dai: .42 }, { ...P, H: 12, the: .4, duoi: .44, tren: 1, rx: 2.8, n: 740, mu: 16, ro: .38, hinh: 'trung', nghieng: .22, nga: 1, lech: .2, vuot: [9, 12], dai: .42 }], .17);
// cây giống mới trồng : một đọt, vài lá to
export const SAU_GIONG = C([{ ...P, H: 2, the: .22, duoi: .3, tren: 1, rx: .5, n: 11, nh: 2, mu: 4, ro: .6, cong: 0, sang: 1, vuot: [0, 0], dai: .58, cum: [6, 8] }], .018);

const BO_SANG = [[1, 4], [2, 3.4], [4, 3], [0, 1.6], [5, .3]], BO = [[0, 4], [1, 4], [4, 3], [2, 1], [5, .5], [3, .05]], BO_NON = [[1, 3], [2, 4], [4, 2], [5, 1]], Y = new THREE.Vector3(0, 1, 0);
function veSau({ iv, ngon, D0: D, o, u8, dinh, I, Q, V }) {
  const bo = D.non ? BO_NON : D.sang ? BO_SANG : BO, tong = bo.reduce((s, b) => s + b[1], 0), chon = () => { let t = Q() * tong; for (const b of bo) if ((t -= b[1]) < 0) return b[0]; return 0; };
  // một lá kép : gốc p, hướng h, bề ngang b ; lá khuất, lá xa chỉ là một tấm chéo (4 đỉnh, 2 tam giác)
  const la = (p, h, b, l, ru, k, loai, sac, gon) => { const [x, y, w] = u8(o.sau_la[loai >> 1], 1), x0 = x + (loai & 1 ? w / 2 : 0), lat = Q() < .5 ? -1 : 1, B = l * (iv || gon ? .27 : .4), cot = (g, v, kk) => [-1, 1].map(s => dinh(g.clone().addScaledVector(b, s * B), x0 + w / 4 * (1 + s * lat * .97), y + w * (1 - v), kk * (s < 0 ? .9 : 1.04), 1, sac));
    const g1 = p.clone().addScaledVector(h, l * .55).add(V(0, -ru * l * .07, 0)), g2 = p.clone().addScaledVector(h, l * .9).add(V(0, -ru * l * .42, 0));
    if (!iv && !gon) {   // lá ngoài nhìn gần : gập chữ V theo cuống lá, lá chét hai bên rủ xuống, càng ra ngọn càng rủ : nét riêng của lá sấu (LE) ; sống lá sáng, mép tối (9 đỉnh, 8 tam giác)
      const n = h.clone().cross(b).normalize(); if (n.y < 0) n.negate(); const hang = (g, v, kk, gap) => [-1, 0, 1].map(s => dinh(s ? g.clone().addScaledVector(b, s * B * Math.cos(gap)).addScaledVector(n, -B * Math.sin(gap)) : g, x0 + w / 4 * (1 + s * lat * .97), y + w * (1 - v), kk * (s < 0 ? .76 : s ? .9 : 1.22), 1, sac)), gp = .85 + Q() * .4;
      const A = [hang(p, .01, k * .72, gp * .8), hang(g1, .56, k, gp), hang(g2, .99, k * 1.06, gp * 1.1)]; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) I.push(A[i][j], A[i][j + 1], A[i + 1][j + 1], A[i][j], A[i + 1][j + 1], A[i + 1][j]); return; }
    const a = cot(p, .01, k * .72), e = cot(g2, .99, k * 1.06); if (iv || gon) { I.push(a[0], a[1], e[1], a[0], e[1], e[0]); return; } const c = cot(g1, .56, k); I.push(a[0], a[1], c[1], a[0], c[1], c[0], c[0], c[1], e[1], c[0], e[1], e[0]); };
  const buoc = [1, 1, 3, 9][iv], to = [1, 1.3, 2.2, 3.7][iv];
  for (let i = 0; i < ngon.length; i += buoc) { const [p, tr, sg, sac] = ngon[i], X = tr.clone().cross(Math.abs(tr.y) < .99 ? Y : V(1, 0, 0)).normalize(), Z = X.clone().cross(tr), so = [D.cum[0] + Math.floor(Q() * (D.cum[1] - D.cum[0] + 1)), 4, 4, 3][iv], a0 = Q() * 6.3;
    for (let j = 0; j < so; j++) { const u = so > 1 ? j / (so - 1) : .5, a = a0 + j * 2.4 + (Q() - .5) * .4, phi = 1.6 - .85 * u + (Q() - .5) * .3, l = D.dai * to * (1 - .22 * u) * (.82 + Q() * .18), h = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a)).multiplyScalar(Math.sin(phi)).addScaledVector(tr, Math.cos(phi)).normalize(), b = h.clone().cross(tr); if (b.lengthSq() < 1e-3) b.copy(X); b.normalize();
      const k = (D.sang ? .42 + .98 * sg : .34 + .84 * sg) * (.66 + .4 * u) * (.9 + Q() * .22); let loai = chon(); if (u > .7 && sg > .6 && Q() < (D.sang ? .5 : .3)) loai = 2; la(p.clone().addScaledVector(tr, .07 * u - .03), h, b, l, .7 + Q() * .7, k, loai, sac, sg < .55); } }
}
