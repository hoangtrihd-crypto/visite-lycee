// Cây bàng vẽ theo cách mọc thật (LE, 02/01/2027 : « xem lá mọc như thế nào so với cành rồi làm từng cụm lá một »).
// Bàng lớn lên theo kiểu : cành vươn gần nằm ngang, ĐẦU CÀNH NGÓC LÊN và mang một hoa thị lá ; cành mới đâm ra ngay dưới hoa thị đó rồi lại ngóc lên. Cả tán là nhiều tầng hoa thị, trong ruột gần như chỉ có cành.
// khungBang() : chọn chỗ các hoa thị trên từng tầng tán, rồi nối chúng về thân bằng cây ngắn nhất có phạt đường dài (chẻ nhánh như thật) ; cỡ cành theo số ngọn nuôi. veCum() : vẽ từng lá của từng hoa thị.
// Hình lá : ô bang_la của tp/cay_la2.webp (outils/thanh_pho/cay/la_bang.py), mỗi ô hai lá : 0 xanh, 1 xanh tươi, 2 non vàng, 3 cam đỏ, 4 xanh có đốm, 5 đỏ.
import * as THREE from 'three';
// dai : phiến lá dài nhất (m). LE : lá bàng thật dài 20 đến 30 cm (mẫu 18–27, cây trong phố phóng to thêm khoảng 1,06 lần) ; lá non giữa hoa thị ngắn hơn
export const BANG = { la: 't_bang', vo: 0, r: .135, cum: 1, moi: 1, n: 1, co: .5 };
const G = { the: .42, rx: 3.5, tangs: 3, tren: .93, duoi: .53, n: 760, cong: .1, nghieng: .0, lech: .14, ep: .84, nh: 7, dai: .27, cum: [6, 9], vuot: [9, 13] };
BANG.dang = [{}, { the: .46, tangs: 3, duoi: .58, nghieng: .16, cong: .16, lech: .26, n: 720 }, { the: .38, tangs: 4, duoi: .5, rx: 3.3, n: 780 }, { the: .5, tangs: 2, duoi: .64, rx: 3.9, nghieng: .1, cong: .22, n: 720 }];
// cây mùa lá đỏ : thưa, thấy rõ cành
const DO = { do: 1, n: 330, nh: 6, cum: [2, 5], rx: 3.7, vuot: [7, 10] };
export const BANG_DO = { ...BANG, dang: [{ ...DO, nghieng: .14, cong: .24 }, { ...DO, the: .36, tangs: 4, duoi: .44 }, { ...DO, the: .46, tangs: 2, duoi: .54, cong: .3, nghieng: .2, lech: .3, n: 260 }] };

// cây trên vỉa hè (LE) : người ta tỉa cho mọc cao khỏi vướng đường và che mặt tiền ; gốc ở mép hè, thân ngả ra lòng đường (+x), chẻ ở chừng 5 m, tán gọn 6 đến 7 m nằm trên 6 m. Cây sân, công viên, bờ hồ giữ dáng xòe rộng (BANG_RONG, BANG_DO_RONG).
export const BANG_RONG = { ...BANG }, BANG_DO_RONG = { ...BANG_DO };
const P = { H: 10, the: .5, duoi: .65, rx: 2.75, n: 560, nh: 5, ep: .9, lech: .1, nghieng: .42, nga: 1, cong: .1, vuot: [7, 10] };
BANG.dang = [P, { ...P, the: .54, tangs: 2, duoi: .69, nghieng: .5, n: 500 }, { ...P, the: .46, tangs: 4, duoi: .6, rx: 2.65, nghieng: .28, cong: .2, n: 600 }, { ...P, the: .52, duoi: .67, rx: 2.9, nghieng: .46, lech: .2 }];
BANG_DO.dang = BANG.dang.slice(0, 3).map(d => ({ ...DO, ...d, n: 250, nh: 6, vuot: [6, 9] }));

// cây to, tán rộng vẫn ngả ra lòng đường : cạnh Hiệu sách Nhân dân (ảnh LE)
export const BANG_TO = { ...BANG, r: .19, dang: [{ ...P, H: 13.2, the: .4, tangs: 4, duoi: .43, rx: 5, n: 2100, nh: 6, vuot: [12, 15], nghieng: .55, lech: .05, ep: .95 }] };
// cây góc ngã tư Quang Trung, Nguyễn Du (ba góc ảnh LE) : thân thấp ngả mạnh ra ngã tư, tán dù rộng, đỉnh vồng, mép rủ
export const BANG_GOC = { ...BANG, r: .19, dang: [{ ...P, H: 9.8, the: .37, tangs: 4, duoi: .44, tren: 1, rx: 4.7, n: 1600, nh: 6, vom: .3, vuot: [13, 16], nghieng: .68, lech: .16, ep: .95 }] };

export function khungBang(L, D0, R, V, que, H0 = 8) {
  const D = { ...G, ...D0 }, H = D.H || H0, hc = H * D.the, r0 = L.r, N = [], nut = (p, cha, goc) => N.push({ p, cha, d: cha < 0 ? 0 : N[cha].d + N[cha].p.distanceTo(p), goc }) - 1, c0 = R() * 6.3, nr = D.ngaRa || 0;
  // thân : ngả và lượn
  const khuy = .5 + R() * .22, kg = R() * 6.3, kd = .07 + R() * .1; let cu = -1; const nx = D.nghieng + nr * .9, nz = (R() - .5) * (D.nga ? .2 : D.nghieng); for (let i = 0; i <= 8; i++) { const t = i / 8, s = Math.sin(t * 4.2) * hc * D.cong * .3; cu = nut(V(nx * hc * (D.nga ? t * (1.3 - .3 * t * t) * .95 : t ** 1.25) + Math.cos(c0) * s + Math.cos(kg) * kd * Math.exp(-(((t - khuy) / .17) ** 2)), -.08 + t * (hc + .08), nz * hc * t + Math.sin(c0) * s + Math.sin(kg) * kd * Math.exp(-(((t - khuy) / .17) ** 2))), cu, 1); } const goc = cu, g = N[goc].p;
  // tầm với của tán : không tròn đều
  const c1 = R() * 6.3, bk = t => { const a = Math.cos(t); return D.rx * (a < 0 ? 1 + (1 - D.ep) * a : 1 + D.lech * a) * (1 + .13 * Math.sin(t + c1) * (D.chat ? .4 : 1) + .08 * Math.sin(t * 3 + c0) + .05 * Math.sin(t * 5 + c1 * 2)); };
  // chỗ các hoa thị : mỗi tầng một mặt nấm hơi vồng, mép lượn ; tầng dưới rỗng ruột
  const y0 = H * D.duoi, y1 = H * D.tren, K = [], T = D.tangs; for (let j = 0; j < T; j++) { const u = T > 1 ? j / (T - 1) : 1; K.push({ y: y0 + (y1 - y0) * (u * .74), r: 1 - (D.vom || .17) * u ** 1.8, vong: .3 + .55 * u, ruot: u > .99 ? 0 : .42 - .1 * u, p: R() * 6.3 }); }
  const dt = K.reduce((s, k) => s + k.r ** 2 * (1 - k.ruot ** 2), 0), C = [], o = new Map(), key = (a, b, c) => a * 10007 + b * 101 + c, O = .5, them = p => { const k = key(Math.floor(p.x / O), Math.floor(p.y / O), Math.floor(p.z / O)); (o.get(k) || o.set(k, []).get(k)).push(p); };
  const gan = p => { let m = 1; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const q of o.get(key(Math.floor(p.x / O) + a, Math.floor(p.y / O) + b, Math.floor(p.z / O) + c)) || []) m = Math.min(m, q.distanceTo(p)); return m; };
  K.forEach((k, j) => { const m = Math.round(D.n * k.r ** 2 * (1 - k.ruot ** 2) / dt); for (let i = 0; i < m; i++) { let tot = null, xa = -1; for (let l = 0; l < 7; l++) {
    const t = R() * 6.283, f = Math.sqrt(k.ruot ** 2 + (1 - k.ruot ** 2) * R()), d = bk(t) * k.r * f, p = V(g.x + Math.cos(t) * d, k.y + k.vong * (1 - f * f) * H * .17 + .2 * Math.sin(t * 2 + k.p + f * 3) + .14 * Math.sin(t * 5 + k.p * 2) + (R() - .5) * .34 + (f > .9 ? -.12 * R() : 0), g.z + Math.sin(t) * d), e = gan(p); if (e > xa) { xa = e; tot = p; tot.f = f; tot.t = t; tot.j = j; } } C.push(tot); them(tot); } });
  // cành cái : vươn lên rồi ngả ngang, lượn
  const t0 = R() * 6.3, trucY = y1 - .5; let truc = goc; for (let i = 1; i <= 5; i++) truc = nut(V(g.x + (Math.cos(c0 + 2) * .3 + (D.nga ? .15 : nx * .6)) * i / 5 + (R() - .5) * .12, g.y + (trucY - g.y) * i / 5 * .86, g.z + Math.sin(c0 + 2) * .3 * i / 5 + (R() - .5) * .12), truc);
  for (let j = 0; j < T; j++) for (let i = 0, m = Math.max(3, D.nh - j); i < m; i++) { const t = t0 + j * 1.2 + (i + (R() - .5) * .6) / m * 6.283, l = bk(t) * K[j].r * (.5 + R() * .18), b = V(g.x + Math.cos(t) * l, K[j].y - .28 + K[j].vong * .5, g.z + Math.sin(t) * l); let a = goc; if (j) { let h = 1e9; for (let q = goc; q <= goc + 5; q++) { const e = Math.abs(N[q].p.y - (b.y - l * .42)); if (e < h) { h = e; a = q; } } } else a = goc - (i % 3 === 2 ? 1 : 0);
    const A = N[a].p, d = A.distanceTo(b), q = V(A.x + (b.x - A.x) * .42, A.y + (b.y - A.y) * .78, A.z + (b.z - A.z) * .42), n = Math.max(4, Math.round(d / .42)), s1 = R() * 6.3; let c = a; for (let e = 1; e <= n; e++) { const u = e / n, p = A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(q, 2 * u * (1 - u)).addScaledVector(b, u * u), w = Math.sin(u * 7 + s1) * d * .022; p.add(V(-Math.sin(t) * w + (R() - .5) * .07, (R() - .5) * .08, Math.cos(t) * w + (R() - .5) * .07)); c = nut(p, c); } }
  // cành vượt : vài cành dài ló hẳn ra ngoài khối tán (LE), dài ngắn khác nhau, có chỗ hai cành gần nhau, chỗ trống ; mỗi cành mang một dải hoa thị riêng
  const nv = D.vuot[0] + Math.floor(R() * (D.vuot[1] - D.vuot[0] + 1)), tv = R() * 6.3; for (let i = 0; i < nv; i++) {
    const t = tv + i * 2.4 + (R() - .5) * 1.1, x = Math.cos(t), z = Math.sin(t); if (D.chat && x < .25) continue;
    const ngon = i % 4 === 3, j = ngon ? T - 1 : Math.floor(R() * T), k = K[j], l = (.55 + .85 * R() ** 1.3) * (ngon ? .7 : 1) * (D.H ? .8 : 1), r1 = bk(t) * k.r * (ngon ? .5 : .86), doc = ngon ? .7 + R() * .4 : j === 0 ? -.1 - R() * .45 : (R() - .32) * .5, lech = (R() - .5) * .9;
    const a = V(g.x + x * r1, k.y + (ngon ? k.vong * H * .1 : 0) + (R() - .5) * .3, g.z + z * r1), h = V(Math.cos(t + lech) * Math.cos(doc), Math.sin(doc), Math.sin(t + lech) * Math.cos(doc)), dai = l + bk(t) * k.r * .14, be = V(-h.z, 0, h.x).normalize();
    let tot = goc, m = 1e9; for (let q = goc; q < N.length; q++) { const e = N[q].p.distanceTo(a) + Math.max(0, N[q].p.y - a.y) + .15 * N[q].d; if (e < m) { m = e; tot = q; } }
    const A = N[tot].p, n0 = Math.max(1, Math.round(A.distanceTo(a) / .4)); let c = tot; for (let q = 1; q <= n0; q++) c = nut(A.clone().lerp(a, q / n0).add(V((R() - .5) * .08, -Math.sin(q / n0 * 3.14) * .08, (R() - .5) * .08)), c);
    const n1 = Math.max(3, Math.round(dai / .3)), uon = (R() - .5) * .35; for (let q = 1; q <= n1; q++) {
      const u = q / n1; c = nut(a.clone().addScaledVector(h, dai * u).addScaledVector(be, uon * u * u * dai + (R() - .5) * .07).add(V(0, .14 * u * u + (R() - .5) * .05, 0)), c); const P0 = N[c].p, so = D.do ? 1 : u > .99 ? 2 : 2 + (R() < .5 ? 1 : 0);
      for (let w = 0; w < so; w++) { const p = P0.clone().addScaledVector(be, (w % 2 ? 1 : -1) * (.34 - .2 * u) * (.35 + R() * .75) * (u > .99 && !w ? 0 : 1)).addScaledVector(h, (R() - .3) * .16).add(V(0, .1 + R() * .16, 0)); if (gan(p) < .17) continue; p.f = 1; p.t = t; p.j = j; C.push(p); them(p); } } }
  // nối từng hoa thị : gần thân trước ; giá = quãng nối + một phần đường về gốc ; không nối ngược từ trên xuống
  C.sort((a, b) => a.distanceToSquared(g) - b.distanceToSquared(g)); const kq = [];
  for (const p of C) { let chan = p.clone().add(V(0, -.12, 0)), tot = goc, h = 1e9; for (let i = goc; i < N.length; i++) { const e = N[i]; if (e.ngon) continue; const q = e.p, dx = q.x - chan.x, dy = q.y - chan.y, dz = q.z - chan.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + Math.max(0, dy) * 1.5; if (d < h && d + .3 * e.d < h) { h = d + .3 * e.d; tot = i; } }
    { const v = N[tot].p.clone().sub(p).setY(0), m = Math.min(.2, v.length() * .35); chan = p.clone().addScaledVector(v.normalize(), m).add(V(0, -.06 - R() * .07, 0)); } const A = N[tot].p, d = A.distanceTo(chan), n = Math.max(1, Math.round(d / .34)); let c = tot; for (let i = 1; i <= n; i++) { const u = i / n, q = A.clone().lerp(chan, u); q.y -= Math.sin(u * 3.14) * d * .1; if (i < n) q.add(V((R() - .5) * d * .16, (R() - .5) * d * .08, (R() - .5) * d * .16)); c = nut(q, c); }
    const e = nut(p, c); N[e].ngon = 1; const cao = (p.y - y0) / (y1 - y0), ra = V(Math.cos(p.t), 0, Math.sin(p.t)); kq.push([p, V(0, 1, 0).addScaledVector(ra, .25 + .5 * p.f ** 3).add(V((R() - .5) * .5, 0, (R() - .5) * .5)).normalize(), Math.min(1, .06 + .36 * Math.max(0, cao) + .46 * p.f ** 2.5 + (p.j === T - 1 ? .18 : 0) + (R() - .5) * .26), R()]); }
  // cỡ cành, tách thành ống
  const con = N.map(() => []); N.forEach((n, i) => { n.w = 0; if (n.cha >= 0) con[n.cha].push(i); }); for (let i = N.length - 1; i >= 0; i--) { if (!con[i].length) N[i].w = 1; if (N[i].cha >= 0) N[N[i].cha].w += N[i].w; }
  const W = N[0].w, cb = i => N[i].goc ? r0 * (1 - .22 * i / goc) : Math.max(.0065, r0 * .74 * (N[i].w / W) ** .47), cho = [[0, -1]]; while (cho.length) { const [s, cha] = cho.pop(), P = cha >= 0 ? [N[cha].p] : [], th = N[s].goc ? 1 : 0, a = cb(s); let j = s, truoc = a; for (;;) { P.push(N[j].p); truoc = cb(j); const k = con[j].sort((x, y) => N[y].w - N[x].w); if (!k.length) break; for (const z of k.slice(1)) cho.push([z, j]); const nx1 = k[0]; if (P.length > 6 && !th || (th && !N[nx1].goc) || cb(nx1) < a * .6) { cho.push([nx1, j]); break; } j = nx1; } que.push({ P, a, b: truoc, goc: th && cha < 0 ? 1 : 0 }); }
  { const a = N[Math.round(khuy * 8)].p, e = a.clone().add(V(Math.cos(kg) * (r0 + .05), .07, Math.sin(kg) * (r0 + .05))), q = r0 * .52; que.push({ P: [a.clone(), a.clone().lerp(e, .6), e], a: q * 1.3, b: q * .8 }, { P: [e, e.clone().add(V(Math.cos(kg) * .025, .012, Math.sin(kg) * .025))], a: q * .8, b: .001 }); }   // mấu cành đã cưa ở khuỷu thân
  if (D.chat) for (let i = 0; i < 2; i++) { const t = 3.14 + (R() - .5) * 1.5, a = N[goc - i].p, l = .3 + R() * .3, e = a.clone().add(V(Math.cos(t) * l, l * .8, Math.sin(t) * l)), q = r0 * .4; que.push({ P: [a.clone(), e], a: q * 1.1, b: q }, { P: [e, e.clone().add(V(Math.cos(t) * .015, .015, Math.sin(t) * .015))], a: q * .8, b: .001 }); }
  return kq; }

// vẽ lá : iv mức chi tiết ; ngon [[chỗ, trục, độ sáng 0-1, số riêng]] ; dinh(p, u, v, sáng, 1, sắc) thêm đỉnh
const Y = new THREE.Vector3(0, 1, 0), BO = [[0, 4.4], [1, 2.8], [2, 2.8], [4, 2.4], [3, .1]], BO_DO = [[5, 4], [3, 2.6], [0, 1.3], [4, 1.3], [1, 1]];
export function veCum({ iv, ngon, D0, o, u8, dinh, I, Q, V }) {
  const D = { ...G, ...D0 }, bo = D.do ? BO_DO : BO, tong = bo.reduce((s, b) => s + b[1], 0), chon = () => { let t = Q() * tong; for (const b of bo) if ((t -= b[1]) < 0) return b[0]; return 0; };
  // một lá : gốc p, hướng h, mặt trên n, dài l ; hai nửa gập theo gân giữa, hình diều ôm vừa lá (4 đỉnh, 2 tam giác), lá to gần mắt thêm khúc cong (5 đỉnh, 4 tam giác)
  const la = (p, h, n, l, k, k2, loai, cong, sac, gon) => { const [x, y, w] = u8(o.bang_la[loai >> 1], 1), x0 = x + (loai & 1 ? w / 2 : 0), b = h.clone().cross(n).normalize(), L = l / .74, lat = Q() < .5 ? -1 : 1, at = (v, s, z, kk) => dinh(p.clone().addScaledVector(h, L * v * (1 - .1 * cong * v)).addScaledVector(b, L * .25 * s).addScaledVector(n, L * z), x0 + w / 4 * (1 + s * lat * .97), y + w * (1 - v), kk, 1, sac);
    const c = -.3 * cong; if (iv || gon) { const e = [at(.01, 0, 0, k * .7), at(.55, -1, .05 + c * .3, k2), at(.99, 0, c, k), at(.55, 1, .05 + c * .3, k)]; I.push(e[0], e[1], e[2], e[0], e[2], e[3]); return; }
    const e = [at(.01, 0, 0, k * .66), at(.55, -1, .075 + c * .32, k2), at(.52, 0, -.005 + c * .2, k * .97), at(.55, 1, .075 + c * .32, k), at(.99, 0, c, k * 1.06)]; I.push(e[0], e[1], e[2], e[0], e[2], e[3], e[2], e[1], e[4], e[2], e[4], e[3]); };
  const buoc = [1, 1, D.do ? 2 : 3, D.do ? 4 : 10][iv], to = [1, D.do ? 1.26 : 1.38, D.do ? 1.8 : 2.35, D.do ? 3.1 : 4][iv];
  for (let i = 0; i < ngon.length; i += buoc) { const [p, tr, sg, sac] = ngon[i], X = tr.clone().cross(Math.abs(tr.y) < .99 ? Y : V(1, 0, 0)).normalize(), Z = X.clone().cross(tr), so = [D.cum[0] + Math.floor(Q() * (D.cum[1] - D.cum[0] + 1)), 3, D.do ? 2 : 3, 2][iv], a0 = Q() * 6.3;
    for (let j = 0; j < so; j++) { const u = so > 1 ? j / (so - 1) : .4, a = a0 + j * 2.4 + (Q() - .5) * .35, non = iv ? .5 * u : u, phi = (D.do ? 1.9 : 1.62) - (D.do ? 1.1 : 1.12) * non + (Q() - .5) * .3, l = D.dai * to * (1 - .17 * non) * (.86 + Q() * .14), c = Math.cos(a), s = Math.sin(a), r = X.clone().multiplyScalar(c).addScaledVector(Z, s), h = r.clone().multiplyScalar(Math.sin(phi)).addScaledVector(tr, Math.cos(phi)).normalize(), n = tr.clone().multiplyScalar(Math.sin(phi)).addScaledVector(r, -Math.cos(phi)).normalize();
      // sáng : hoa thị ngoài, trên thì sáng ; lá non dựng ở giữa ăn nắng, lá già dưới nằm trong bóng
      const f = (.43 + .78 * sg) * (.62 + .44 * u) * (.9 + .1 * n.y) * (.88 + Q() * .24), k = D.do ? .3 + .7 * f : f; let loai = chon(); if (!D.do && u > .55 && sg > .45 && Q() < .7) loai = 2; la(p.clone().addScaledVector(tr, .05 * u), h, n, l, k, k * (.8 + Q() * .12), loai, .5 + Q() * .9 - u * .5, sac, sg < .8 || D.do && sg < .4); } }
}
