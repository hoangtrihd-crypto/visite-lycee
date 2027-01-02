// Cây sấu (Dracontomelon duperreanum) vẽ từng lá kép, theo cách của cây bàng (cay_bang.js). Xem ảnh phố Hải Dương : thân xám thẳng, chẻ chữ V thành vài cành vươn lên, tán là nhiều khối tròn bồng chồng lên nhau, khối trên sáng, khe giữa các khối tối ;
// lá kép lông chim lẻ dài 30 đến 45 cm, mọc chùm 5 đến 9 lá quanh đầu cành, cong rủ xuống như tán dù nhỏ.
// khungBang() (cay_bang.js) dựng khung với mu : số khối tán ; veSau() vẽ lá. Ô lá : sau_la của tp/cay_la2.webp (outils/thanh_pho/cay/la_sau.py), mỗi ô hai lá : 0 xanh đậm, 1 xanh, 2 non vàng, 3 vàng rụng, 4 xanh, 5 ngả vàng.
import * as THREE from 'three';
import { khungBang } from './cay_bang.js';
// trên vỉa hè : thân cao, lá từ chừng 4,5 m trở lên, tán 6 đến 7 m, thân hơi ngả ra đường. mu số khối, ro cỡ khối (phần của bán kính tán), dai lá dài nhất (m)
const P = { H: 9.6, the: .4, tangs: 3, duoi: .5, tren: .96, rx: 2.9, n: 650, nh: 3, mu: 11, ro: .44, cong: .1, nghieng: .14, lech: .12, ep: .9, vom: .35, vuot: [5, 8], dai: .46, cum: [6, 9] };
const C = (dang, r = .135) => ({ la: 't_sau', vo: 0, r, cum: 1, moi: 1, n: 1, co: .5, khung: khungBang, ve: veSau, dang });
export const SAU = C([{ ...P }, { ...P, the: .46, duoi: .54, rx: 2.6, mu: 9, nghieng: .26, nga: 1, lech: .2 }, { ...P, the: .34, mu: 12, rx: 3.1, cong: .18, n: 700 }, { ...P, the: .44, nh: 2, mu: 8, ro: .5, nghieng: .2, lech: .25, ep: .82 }, { ...P, the: .5, duoi: .56, rx: 2.5, mu: 9, n: 580, cong: .05 }, { ...P, the: .38, mu: 13, ro: .38, rx: 3.1, nghieng: .3, nga: 1 }]);
// cây non, thưa : lá xanh non sáng, thấy rõ cành chẻ (ảnh Đại lộ Hồ Chí Minh)
export const SAU_NON = C([{ ...P, H: 8, the: .48, duoi: .56, rx: 2.5, n: 210, mu: 7, ro: .46, non: 1, cong: .2, vuot: [6, 9] }, { ...P, H: 8, the: .42, duoi: .5, rx: 2.7, n: 240, mu: 8, non: 1, nghieng: .24, vuot: [7, 10] }], .085);
// cây già, tán dù rộng, cành to khuỷu, mép rủ thấp (ảnh bờ hồ)
export const SAU_CO = C([{ ...P, co: 1, H: 12, the: .24, duoi: .3, tren: 1, rx: 5, n: 1750, nh: 5, mu: 21, ro: .33, cong: .05, nghieng: .04, lech: .08, ep: .95, vuot: [12, 16] }, { ...P, co: 1, H: 13, the: .28, duoi: .36, tren: 1, rx: 4.8, n: 1650, nh: 4, mu: 19, ro: .35, cong: .08, nghieng: .12, vuot: [12, 16] }], .27);

const BO = [[0, 4], [1, 4], [4, 3], [2, 1], [5, .5], [3, .05]], BO_NON = [[1, 3], [2, 4], [4, 2], [5, 1]], Y = new THREE.Vector3(0, 1, 0);
function veSau({ iv, ngon, D0: D, o, u8, dinh, I, Q, V }) {
  const bo = D.non ? BO_NON : BO, tong = bo.reduce((s, b) => s + b[1], 0), chon = () => { let t = Q() * tong; for (const b of bo) if ((t -= b[1]) < 0) return b[0]; return 0; };
  // một lá kép : gốc p, hướng h, bề ngang b ; hai khúc cong rủ (6 đỉnh, 4 tam giác) ở lá ngoài khi nhìn gần, còn lại một tấm chéo (4 đỉnh, 2 tam giác)
  const la = (p, h, b, l, ru, k, loai, sac, gon) => { const [x, y, w] = u8(o.sau_la[loai >> 1], 1), x0 = x + (loai & 1 ? w / 2 : 0), lat = Q() < .5 ? -1 : 1, B = l * .25, cot = (g, v, kk) => [-1, 1].map(s => dinh(g.clone().addScaledVector(b, s * B), x0 + w / 4 * (1 + s * lat * .97), y + w * (1 - v), kk * (s < 0 ? .9 : 1.04), 1, sac));
    const g1 = p.clone().addScaledVector(h, l * .55).add(V(0, -ru * l * .12, 0)), g2 = p.clone().addScaledVector(h, l * .93).add(V(0, -ru * l * .5, 0));
    const a = cot(p, .01, k * .72), e = cot(g2, .99, k * 1.06); if (iv || gon) { I.push(a[0], a[1], e[1], a[0], e[1], e[0]); return; } const c = cot(g1, .56, k); I.push(a[0], a[1], c[1], a[0], c[1], c[0], c[0], c[1], e[1], c[0], e[1], e[0]); };
  const buoc = [1, 1, 3, 9][iv], to = [1, 1.3, 2.2, 3.7][iv];
  for (let i = 0; i < ngon.length; i += buoc) { const [p, tr, sg, sac] = ngon[i], X = tr.clone().cross(Math.abs(tr.y) < .99 ? Y : V(1, 0, 0)).normalize(), Z = X.clone().cross(tr), so = [D.cum[0] + Math.floor(Q() * (D.cum[1] - D.cum[0] + 1)), 4, 4, 3][iv], a0 = Q() * 6.3;
    for (let j = 0; j < so; j++) { const u = so > 1 ? j / (so - 1) : .5, a = a0 + j * 2.4 + (Q() - .5) * .4, phi = 1.72 - 1.05 * u + (Q() - .5) * .3, l = D.dai * to * (1 - .22 * u) * (.82 + Q() * .18), h = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a)).multiplyScalar(Math.sin(phi)).addScaledVector(tr, Math.cos(phi)).normalize(), b = h.clone().cross(tr); if (b.lengthSq() < 1e-3) b.copy(X); b.normalize();
      const k = (.36 + .8 * sg) * (.66 + .4 * u) * (.9 + Q() * .22); let loai = chon(); if (u > .7 && sg > .6 && Q() < .3) loai = 2; la(p.clone().addScaledVector(tr, .07 * u - .03), h, b, l, .7 + Q() * .7, k, loai, sac, sg < .55); } }
}
