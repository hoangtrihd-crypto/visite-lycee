// Cây phố và cây công viên : mỗi loài vài DÁNG dựng bằng thuật toán (thân cong, chẻ thấp hay cao, tán lệch ra phố, cây tỉa, cây vừa cắt trụi, cây non có cọc chống),
// mỗi cây một độ nghiêng, hướng, tỉ lệ, màu riêng. Tờ lá, vỏ cây : tp/cay_la2.webp (outils/thanh_pho/cay/la_cay.py).
// Cả thành phố chỉ có MỘT lưới gộp (THREE.BatchedMesh, một lần gọi vẽ) : chọn cây gần người chơi, bốn mức chi tiết theo khoảng cách.
// Trong hình mẫu : trục x dương là phía LÒNG ĐƯỜNG (tán dài hơn), x âm là phía mặt nhà (tán bị ép mỏng). Đơn vị : mét ; cây mẫu cao cỡ 8 m rồi co theo số đo.
import * as THREE from 'three';
const M = 39.37, T8 = 8;
const hatR = h => { h = Math.abs(Math.round(h * 7919)) % 2147483600 + 1; const R = () => (h = h * 16807 % 2147483647) / 2147483647; R(); R(); R(); return R; };

// ---- loài : la tên ô lá, co cạnh cành lá (m), n số cành lá, dam độ sáng, vo ô vỏ cây, r bán kính thân
//      dáng : the chỗ chẻ (phần của chiều cao), nh số nhánh chính, nga góc nhánh so với phương đứng (độ), cong độ cong thân, dai nhánh dài so với chiều cao, lech tán lệch ra phố, ep phần tán còn lại phía nhà, buoc số lần chẻ
const D0 = { the: .42, nh: 4, nga: 38, cong: .1, dai: .46, lech: .12, ep: .72, vong: 1, len: .55 };
const LOAI = {
  sau: { la: 'sau', co: 1.25, n: 580, vo: 0, r: .15, dang: [{}, { the: .3, nh: 3, nga: 30, cong: .2, lech: .22 }, { the: .5, nh: 5, nga: 46, dai: .4 }, { the: .36, nh: 2, nga: 27, dai: .55, cong: .14 }, { the: .46, nh: 3, nga: 40, cong: .32, lech: .34, ep: .5 }, { the: .56, nh: 4, nga: 30, dai: .36, len: .8 }] },
  xoai: { la: 'xoai', co: 1.05, n: 567, vo: 2, r: .15, ru: .25, dang: [{ the: .26, nh: 4, nga: 42, dai: .42 }, { the: .34, nh: 3, nga: 50, dai: .4, cong: .16 }, { the: .3, nh: 5, nga: 36, dai: .4, lech: .25 }] },
  nhan: { la: 'nhan', co: 1.1, n: 580, vo: 3, r: .15, dang: [{ the: .3, nh: 4, nga: 44, dai: .42, cong: .16 }, { the: .24, nh: 2, nga: 34, dai: .5 }, { the: .38, nh: 5, nga: 40, dai: .4, lech: .25 }] },
  bang: { la: 'bang', co: 1.3, n: 513, vo: 0, r: .17, tang: 1, dang: [{ the: .34, nh: 5, nga: 74, tangs: 3 }, { the: .42, nh: 4, nga: 70, tangs: 2, cong: .22, lech: .3 }, { the: .3, nh: 6, nga: 78, tangs: 3, dai: .5 }, { the: .38, nh: 3, nga: 52, dai: .5, tangs: 0, cong: .14 }] },
  bang_lang: { la: 'bang_lang', co: 1, n: 540, vo: 3, r: .11, dang: [{ the: .26, nh: 4, nga: 26, dai: .5, len: .75 }, { the: .36, nh: 3, nga: 32, cong: .18, lech: .2 }, { the: .16, nh: 5, nga: 24, dai: .55, len: .7 }, { the: .45, nh: 4, nga: 44, dai: .4 }] },
  hoa_sua: { la: 'hoa_sua', co: 1.15, n: 567, vo: 1, r: .16, tang: 1, dang: [{ the: .4, nh: 5, nga: 62, tangs: 3, dai: .36 }, { the: .34, nh: 4, nga: 56, tangs: 2, dai: .4, cong: .16 }, { the: .5, nh: 4, nga: 46, dai: .36, tangs: 0 }, { the: .3, nh: 3, nga: 36, dai: .48, tangs: 0, cong: .24, lech: .25 }] },
  sao_den: { la: 'sao_den', co: 1, n: 486, vo: 2, r: .12, dang: [{ kieu: 'cot', the: .36, rong: .3 }, { kieu: 'cot', the: .46, rong: .36, cong: .14 }, { kieu: 'cot', the: .28, rong: .26 }, { the: .56, nh: 4, nga: 28, dai: .34, len: .8 }] },
  long_nao: { la: 'long_nao', co: 1, n: 621, vo: 0, r: .17, dang: [{ the: .3, nh: 5, nga: 44, dai: .42 }, { the: .4, nh: 4, nga: 52, dai: .4 }, { the: .25, nh: 3, nga: 36, dai: .5, cong: .16 }, { the: .34, nh: 6, nga: 40, dai: .38, lech: .22 }] },
  xa_cu: { la: 'nhan', co: 1.15, n: 648, vo: 1, r: .24, dang: [{ the: .44, nh: 4, nga: 42, dai: .42 }, { the: .5, nh: 3, nga: 36, dai: .42, cong: .1, lech: .2 }, { the: .36, nh: 5, nga: 50, dai: .46 }] },
  phuong: { la: 'phuong', co: 1.12, it: .3, n: 620, vo: 1, r: .16, hoa: 'phuong_hoa', dang: [{ the: .32, nh: 4, nga: 58, dai: .58, vong: .5, len: .3 }, { the: .24, nh: 3, nga: 50, dai: .62, cong: .3, vong: .5, len: .35, lech: .3 }, { the: .4, nh: 5, nga: 64, dai: .54, vong: .5, len: .28, cong: .2 }, { the: .3, nh: 2, nga: 44, dai: .64, cong: .36, vong: .5, len: .4, lech: .4 }] },
  muong: { la: 'phuong', co: 1, n: 520, vo: 1, r: .11, dang: [{ the: .4, nh: 4, nga: 40, dai: .42 }, { the: .3, nh: 3, nga: 46, dai: .46, cong: .22 }, { the: .5, nh: 5, nga: 50, dai: .38 }] },
  bang_dai_loan: { la: 'la_nho', co: 1.05, n: 405, vo: 1, r: .07, tang: 1, dang: [{ the: .32, nh: 6, nga: 84, tangs: 5, dai: .32 }, { the: .4, nh: 5, nga: 80, tangs: 4, dai: .34 }, { the: .26, nh: 6, nga: 86, tangs: 6, dai: .3, cong: .12 }] },
  da_si: { la: 'da_si', co: 1.15, n: 648, vo: 1, r: .3, re: 1, dang: [{ the: .22, nh: 5, nga: 52, dai: .5 }, { the: .28, nh: 4, nga: 58, dai: .52, cong: .24, lech: .2 }] },
  loc_vung: { la: 'da_si', co: 1, n: 486, vo: 2, r: .15, dang: [{ the: .3, nh: 3, nga: 50, dai: .44, cong: .3 }, { the: .22, nh: 4, nga: 46, dai: .46, cong: .18 }] },
  la_ru: { la: 'xoai', co: 1.05, n: 486, vo: 3, r: .1, ru: .5, dang: [{ kieu: 'cot', the: .3, rong: .34 }, { the: .42, nh: 4, nga: 30, dai: .36, len: .7 }, { kieu: 'cot', the: .4, rong: .4, cong: .15 }] },
  cay_non: { la: 'long_nao', co: .85, n: 121, vo: 3, r: .045, coc: 1, dang: [{ the: .45, nh: 4, nga: 32, dai: .3 }, { the: .55, nh: 3, nga: 28, dai: .28, cong: .1 }, { kieu: 'cot', the: .36, rong: .2 }] },
  cay_cut: { la: 'sau', co: .8, n: 37, vo: 0, r: .15, dang: [{ the: .6, nh: 4, nga: 36, dai: .22, cut: 1, cong: .1 }, { the: .5, nh: 3, nga: 30, dai: .3, cut: 1, cong: .2 }, { the: .7, nh: 5, nga: 44, dai: .16, cut: 1 }] },
  hoang_nam: { la: 'hoang_nam', co: 1.1, n: 284, vo: 1, r: .09, ru: 1, dang: [{ kieu: 'cot', the: .06, rong: .12, chop: 1 }, { kieu: 'cot', the: .1, rong: .15, chop: 1, cong: .06 }, { kieu: 'cot', the: .16, rong: .13, chop: 1 }] },
  cau_vua: { la: 'cau', vo: 5, r: .2, kieu: 'cau', dang: [{ tau: 14, cao: .7 }, { tau: 11, cao: .74 }, { tau: 16, cao: .66 }] },
  cau_bui: { la: 'cau', vo: 5, r: .05, kieu: 'bui_cau', dang: [{ tau: 7, goc: 5 }, { tau: 6, goc: 7 }, { tau: 7, goc: 3 }] },
};
LOAI.muong_hoa = { ...LOAI.muong, hoa: 'muong_hoa' }; LOAI.phuong_hoa = { ...LOAI.phuong, it: 1.4 };
LOAI.bang_lang_hoa = { ...LOAI.bang_lang, hoa: 'bang_lang_hoa', cohoa: .75 };
for (const k of ['sau', 'nhan', 'long_nao', 'bang_lang', 'hoa_sua']) LOAI[k].dang.push({ the: .4, nh: 4, nga: 34, dai: .26, tia: 1, cong: .14 });   // cây vừa tỉa : cành cụt, chùm lá ngắn quanh đầu cành
export const LOAI_CAY = LOAI;

// ---- dựng một dáng : trả về bốn mức [{ pos, uv, col, idx }]
function dungMau(L, d, hat, O_) {
  const R = hatR(hat), V = (x, y, z) => new THREE.Vector3(x, y, z), H = T8, r0 = L.r, D = { ...D0, ...d }, que = [], ngon = [], len1 = V(0, 1, 0);
  // đường cong : điểm đầu, hướng, dài ; keo > 0 vươn lên trời, < 0 rủ
  const cay = (p, h, l, a, b, k, keo, run) => { const P = [p.clone()]; h = h.clone().normalize(); for (let i = 0; i < k; i++) { h.add(V((R() - .5) * run, (R() - .5) * run * .5 + keo / k, (R() - .5) * run)).normalize(); P.push(P[i].clone().addScaledVector(h, l / k)); } que.push({ P, a, b }); return { P, h, b }; };
  const ngang = (t, nghieng) => V(Math.cos(t) * Math.sin(nghieng), Math.cos(nghieng), Math.sin(t) * Math.sin(nghieng));
  const eoNha = h => { const x = h.x + D.lech * .5; return x < 0 ? D.ep + (1 - D.ep) * (1 + x) : 1 + D.lech * x; };   // nhánh về phía nhà ngắn hơn
  const nhanh = (p, h, l, r, cap) => {   // nhánh rồi chẻ tiếp
    const c = cay(p, h, l, r, r * .5, cap ? 3 : 5, (cap ? .25 : D.len) * .9, .34); if (D.cut && !cap) { for (let i = 0; i < 3; i++) ngon.push([c.P[c.P.length - 1].clone().add(V((R() - .5) * .15, -R() * .5, (R() - .5) * .15)), ngang(R() * 6.3, .5 + R() * .5)]); return; }
    if (D.tia && cap === 1) { const e = c.P[c.P.length - 1]; for (let i = 0; i < 5; i++) ngon.push([e.clone().lerp(c.P[1], R() * .6), ngang(R() * 6.3, .2 + R() * 1.1)]); return; }
    const m = cap >= 2 ? 0 : cap ? 3 : 4; if (cap >= 1) for (let i = 1; i < c.P.length; i++) for (let j = 0; j < (cap > 1 ? 2 : 1); j++) ngon.push([c.P[i], c.h.clone().multiplyScalar(.6).add(ngang(R() * 6.3, .3 + R() * 1.3).multiplyScalar(.9)).normalize()]);
    for (let i = 0; i < m; i++) { const q = cap ? 1 + Math.floor(R() * 2) + (i ? 0 : 0) : 1 + i, u = c.P[Math.min(q + (cap ? 1 : 1), c.P.length - 1)], t = R() * 6.283, e = c.h.clone().addScaledVector(V(Math.cos(t), .1 + R() * .3, Math.sin(t)), D.vong === 1 ? .95 : .7).normalize(); nhanh(u, e, l * (.52 + R() * .2) * eoNha(e), r * .5, cap + 1); } };
  let hoa = [], tau = [];
  if (L.kieu === 'cau') { const h = H * D.cao, c = cay(V(0, -.05, 0), V((R() - .5) * .08, 1, 0), h, r0 * 1.25, r0 * .62, 9, .02, .035), e = c.P[9]; que.push({ P: [e, e.clone().add(V(0, 1, 0))], a: r0 * .72, b: r0 * .4, xanh: 1 }); const g = e.clone().add(V(0, .85, 0)); for (let i = 0; i < D.tau; i++) tau.push([g, i * 2.4 + R() * .4, 1.15 - 1.5 * i / D.tau + (R() - .5) * .2, 2.6 + R() * .7]); }
  else if (L.kieu === 'bui_cau') for (let j = 0; j < D.goc; j++) { const t = j * 2.4 + R(), h = H * (.3 + R() * .32), c = cay(V(Math.cos(t) * .3, -.05, Math.sin(t) * .3), V(Math.cos(t) * .28, 1, Math.sin(t) * .28), h, r0 * 1.2, r0 * .7, 5, .05, .08), e = c.P[5]; for (let i = 0; i < D.tau; i++) tau.push([e, i * 2.4 + R() * .5, 1.25 - 1.15 * i / D.tau, 2.1 + R() * .8]); }
  else {
    const cot = D.kieu === 'cot', hc = H * (cot ? .97 : D.the), c = cay(V(0, -.08, 0), V((R() - .4) * D.cong * 2, 1, (R() - .5) * D.cong * 2), hc, r0, cot ? r0 * .15 : r0 * .72, cot ? 12 : 7, D.cong * .8, D.cong * .9 + .04), n = c.P.length - 1; que[0].goc = 1;
    if (cot) { const m = L.la === 'hoang_nam' ? 60 : 34; for (let i = 0; i < m; i++) { const u = D.the + (1 - D.the) * ((i + R()) / m), f = u * n, k = Math.min(n - 1, Math.floor(f)), p = c.P[k].clone().lerp(c.P[k + 1], f - k), v = (u - D.the) / (1 - D.the), rg = H * D.rong * (D.chop ? 1 - v * .93 : Math.sin(Math.PI * (.16 + .82 * v)) ** .7) * (.75 + R() * .5), t = i * 2.4 + R(), e = ngang(t, L.ru === 1 ? 1.7 : .95 + .4 * (1 - v)); const q = cay(p, e, rg * eoNha(e), r0 * .22 * (1.1 - v), r0 * .06, 3, L.ru === 1 ? -.5 : .35, .3); for (let j = 1; j < 4; j++) { ngon.push([q.P[j], q.h.clone().add(ngang(R() * 6.3, 1).multiplyScalar(.7)).normalize()]); if (R() < .6) ngon.push([q.P[j], ngang(R() * 6.3, .7 + R() * .6)]); } } }
    else {
      const tangs = D.tangs ?? (L.tang ? 2 : 0), e = c.P[n], nga = D.nga * Math.PI / 180;
      if (tangs) { const g = cay(e, c.h, H * (.9 - D.the), r0 * .7, r0 * .14, 7, D.cong * .4, D.cong * .7 + .05); for (let k = 0; k < tangs; k++) { const u = k / tangs * 6.2, i = Math.floor(u), p = g.P[i].clone().lerp(g.P[Math.min(7, i + 1)], u - i), tl = 1 - .62 * k / tangs, m = Math.max(3, D.nh - (k > 1 ? 1 : 0)), t0 = R() * 6; for (let j = 0; j < m; j++) { const h = ngang(t0 + (j + R() * .5) / m * 6.283, nga * (.85 + R() * .25) * (1 - .25 * k / tangs)); nhanh(p, h, H * D.dai * tl * (.72 + R() * .4) * eoNha(h), r0 * .42 * tl, L.la === 'la_nho' ? 1 : 0); } } nhanh(g.P[7], len1, H * .14, r0 * .14, 1); }
      else { const t0 = R() * 6; for (let j = 0; j < D.nh; j++) { const h = ngang(t0 + (j + R() * .55) / D.nh * 6.283, nga * (.7 + R() * .5)); nhanh(e.clone().lerp(c.P[n - 1], R() * .7), h, H * D.dai * (.78 + R() * .4) * eoNha(h), r0 * (.62 - .05 * D.nh + R() * .1), 0); } }
    }
  }
  // gom tán, chia mức
  let y0 = 1e9, y1 = 0; const tr = V(0, 0, 0); for (const [p] of ngon) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); tr.add(p); } tr.divideScalar(ngon.length || 1); let rg = .5; for (const [p] of ngon) rg = Math.max(rg, Math.hypot(p.x - tr.x, p.z - tr.z));
  const tron = ngon.map(e => [R(), e]).sort((a, b) => a[0] - b[0]).map(e => e[1]), muc = [], u8 = (o, dem = 2.5) => { const x = o % 8 * 256 + dem, y = Math.floor(o / 8) * 256 + dem, w = 256 - 2 * dem; return [x / 2048, y / 2048, w / 2048]; };
  for (const [iv, [ty, to]] of [[1, 1], [.42, 1.42], [.16, 2.1], [.05, 3.1]].entries()) {
    const Q = hatR(hat + 5 + iv), P = [], U = [], C = [], I = [], dinh = (p, u, v, k, m = 1) => { P.push(p.x * M, p.y * M, p.z * M); U.push(u, v); const g = Math.max(0, Math.min(1, k)); C.push(Math.pow(g, 2.2) * 255 * (m === 1 ? 1 : .78), Math.pow(g, 2.2) * 255, Math.pow(g, 2.2) * 255 * (m === 1 ? .97 : .6)); return P.length / 3 - 1; };
    // thân cành : ống, vỏ cây lặp gương theo chiều dài
    const [vx, vy, vw] = u8(O_.vo[L.vo], 1);
    que.forEach((e, qi) => { const beMin = [.012, .028, .055, .1][iv]; if (e.a < beMin) return; const m = [e.a > .09 ? 9 : e.a > .04 ? 6 : 4, e.a > .08 ? 6 : 4, 4, 3][iv], buoc = iv < 1 ? 1 : iv < 2 ? 2 : 99, S = e.P.filter((_, i) => i % buoc === 0 || i === e.P.length - 1); if (iv > 1 && !e.goc) S.splice(1, S.length - 2); const n = S.length - 1, K = [];
      for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], d = b.clone().sub(a).normalize(), X = V(d.y, -d.x, 0).normalize(), Y = d.clone().cross(X); let r = e.a + (e.b - e.a) * i / n; const goc = e.goc && i === 0; for (let j = 0; j <= m; j++) { const t = j / m * 6.2832, k = r * (goc ? 1.55 + .3 * Math.sin(t * 3 + hat) : 1) * (1 + .06 * Math.sin(t * 2 + i)), p = S[i].clone().addScaledVector(X, Math.cos(t) * k).addScaledVector(Y, Math.sin(t) * k); K.push(dinh(p, vx + vw * (j / m), vy + vw * (i & 1 ? .02 : .98), (.86 + .22 * Math.cos(t - 1)) * (e.goc ? 1 : .86) * (p.y > y0 + .5 ? .82 : 1), e.xanh ? 2 : 1)); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; I.push(K[a], K[a + 1], K[a + m + 2], K[a], K[a + m + 2], K[a + m + 1]); } });
    if (iv < 2 && L.kieu !== 'bui_cau') { const c0 = dinh(V(0, .05, 0), vx + vw * .5, vy + vw * .5, .5), K = []; for (let i = 0; i < 9; i++) { const t = i * .69813 + .2, r = (.36 + .1 * Math.sin(i * 2.7 + hat)) * (r0 > .1 ? 1.15 : .8); K.push(dinh(V(Math.cos(t) * r, .015, Math.sin(t) * r), vx + vw * (.5 + .45 * Math.cos(t)), vy + vw * (.5 + .45 * Math.sin(t)), .46)); } for (let i = 0; i < 9; i++) I.push(c0, K[(i + 1) % 9], K[i]); }   // đất quanh gốc
    if (L.re && iv < 2) for (let i = 0; i < 14; i++) { const t = Q() * 6.3, g = .5 + Q() * 1.1, x = Math.cos(t) * g, z = Math.sin(t) * g, h = 2 + Q() * 1.6, k = [dinh(V(x - .02, -.05, z), vx, vy, .7), dinh(V(x + .03, -.05, z + .02), vx + .02, vy, .8), dinh(V(x * .8 + .02, h, z * .8), vx + .02, vy + vw, .6), dinh(V(x * .8 - .02, h, z * .8), vx, vy + vw, .6)]; I.push(k[0], k[1], k[2], k[0], k[2], k[3]); }
    if (L.coc && iv < 2) { const [cx, cy, cw] = u8(O_.vo[3], 1); for (let i = 0; i < 3; i++) { const t = i * 2.1 + .4, a = V(Math.cos(t) * .62, 0, Math.sin(t) * .62), b = V(Math.cos(t) * -.05, 2.3, Math.sin(t) * -.05), w = .028; for (const [ex, ez] of [[1, 0], [0, 1]]) { const k = [[a, -1], [a, 1], [b, 1], [b, -1]].map(([p, s], j) => dinh(V(p.x + ex * s * w, p.y, p.z + ez * s * w), cx + (s > 0 ? .02 : 0), cy + (j > 1 ? cw : 0), .95)); I.push(k[0], k[1], k[2], k[0], k[2], k[3]); } } }
    // cành lá : tấm có gốc ở cành, ngọn hướng ra ngoài, gập giữa cho cong ; càng vào trong, càng thấp càng tối
    const tamLa = (p, h, co, o, k, ru, lat) => { const [x, y, w] = u8(o); h = h.clone(); const A = h.clone().cross(V(Q() - .5, Q() - .5, Q() - .5)).normalize(), h2 = h.clone().add(V(0, -ru, 0)).normalize(), g = p.clone().addScaledVector(h, co * .5), n = g.clone().addScaledVector(h2, co * .5), b = co * .5, l = lat ? -1 : 1, q = (c, s, v, kk) => dinh(c.clone().addScaledVector(A, s * b), x + w * (s * l + 1) / 2, y + w * (1 - v), kk);
      if (iv === 0) { const k0 = [q(p, -1, 0, k * .8), q(p, 1, 0, k * .8), q(g, 1, .5, k), q(g, -1, .5, k), q(n, 1, 1, k * 1.1), q(n, -1, 1, k * 1.1)]; I.push(k0[0], k0[1], k0[2], k0[0], k0[2], k0[3], k0[3], k0[2], k0[4], k0[3], k0[4], k0[5]); } else { const k0 = [q(p, -1, 0, k * .84), q(p, 1, 0, k * .84), q(n, 1, 1, k * 1.08), q(n, -1, 1, k * 1.08)]; I.push(k0[0], k0[1], k0[2], k0[0], k0[2], k0[3]); } };
    const N = Math.min(D.cut ? L.n : Math.round(L.n * ty), D.cut ? Math.round(ngon.length * 2) : 1e9), o = O_[L.la], sang = p => { const ho = Math.min(1, Math.hypot(p.x - tr.x, p.z - tr.z) / rg), cao = (p.y - y0) / (y1 - y0 + .01); return .40 + .30 * cao ** 1.2 + .26 * ho * (.6 + .4 * cao); };
    if (tron.length) for (let i = 0; i < N; i++) { const [p, h0] = tron[i % tron.length], h = h0.clone().add(V((Q() - .5) * .9, (Q() - .4) * .7 - (L.ru || 0) * .6, (Q() - .5) * .9)).normalize(), s = L.co * (D.tia ? .85 : 1) * to * (.72 + Q() * .5), g = p.clone().add(V((Q() - .5) * .4, (Q() - .5) * .35, (Q() - .5) * .4)).addScaledVector(h, -s * .3); tamLa(g, h, s, o[Math.floor(Q() * o.length)], sang(p) * (.82 + Q() * .3), (L.ru || 0) * .9 + .12 + Q() * .35, Q() < .5); }
    if (L.hoa && iv < 3) { const oh = O_[L.hoa], T = tron.filter(([p]) => p.y > y0 + (y1 - y0) * (L.hoa === 'muong_hoa' ? .2 : .5) || Math.hypot(p.x - tr.x, p.z - tr.z) > rg * .7), n = Math.round([34, 22, 10][iv] * (L.it || 1)); if (T.length) for (let i = 0; i < n; i++) { const [p, h0] = T[Math.floor(Q() * T.length)], s = (L.cohoa || .8) * (.8 + Q() * .5) * (1 + iv * .3), v = L.hoa === 'muong_hoa', h = v ? V((Q() - .5) * .2, 1, (Q() - .5) * .2).normalize() : h0.clone().add(V(0, .9, 0)).normalize(); tamLa(v ? p.clone().add(V(0, -s, 0)) : p.clone().addScaledVector(h, .25), h, s, oh[Math.floor(Q() * oh.length)], 1.02, 0, Q() < .5); } }
    // tàu cau, dừa : bốn đoạn cong xuống, hai nửa phiến gập chữ V
    if (iv < 3 || tau.length) tau.filter((_, i) => iv < 2 || i % 2 === 0).forEach(([p, t, a, l], ti) => { const [x, y, w] = u8(O_.cau[ti % 2]), ra = V(Math.cos(t), 0, Math.sin(t)), be = V(-Math.sin(t), 0, Math.cos(t)), k = iv < 2 ? 4 : 2, rong = l * .27 * (iv < 2 ? 1 : 1.5), G = [p.clone()]; let g = a; for (let i = 0; i < k; i++) { G.push(G[i].clone().addScaledVector(ra, Math.cos(g) * l / k).add(V(0, Math.sin(g) * l / k, 0))); g -= 1.7 / k; }
      for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const q = (j, m) => dinh(G[j].clone().addScaledVector(be, m * s * rong).add(V(0, -m * rong * .45, 0)), x + w * (.5 + s * m * .5), y + w * (1 - j / k), .78 + .2 * j / k), e = [q(i, 0), q(i, 1), q(i + 1, 1), q(i + 1, 0)]; I.push(e[0], e[1], e[2], e[0], e[2], e[3]); } });
    muc.push({ P, U, C, I });
  }
  // cỡ thật của mẫu : cao = đỉnh lá, tán = bề rộng ở phân vị 95
  const Pm = muc[0].P; let cao = 0; const X = []; for (let i = 0; i < Pm.length; i += 3) { cao = Math.max(cao, Pm[i + 1] / M); X.push(Math.hypot(Pm[i], Pm[i + 2]) / M); } X.sort((a, b) => a - b); return { muc, cao, tan: 2 * X[Math.floor(X.length * .93)] };
}

// ---- loài khi chưa đọc được trên ảnh (cây tự rải ngoài vùng khảo sát) : theo kiểu cũ 0, 1, 2 của via.json
const TU_RAI = [['sau', 'bang_dai_loan', 'hoa_sua', 'bang_lang', 'sao_den', 'xoai'], ['long_nao', 'sau', 'nhan', 'bang', 'xa_cu', 'bang_lang_hoa'], ['cay_non', 'bang_lang', 'xoai', 'nhan', 'cay_non']];
// V.that : [x, y, loài, cao m, tán m, độ dày 0-2, _, { h hướng ra đường (độ, map), n [nghiêng đông, bắc] m trên m, d dáng, g hệ số thân }] ; phần cuối có thể thiếu (cây các file cong_trinh thêm vào)
export function trongCay(V, { vl, them, maxAniso, HE, MOBILE }) {
  const { la2, o2: O_ } = V.mauThat; la2.flipY = false; la2.colorSpace = THREE.SRGBColorSpace; la2.anisotropy = Math.min(4, maxAniso); la2.needsUpdate = true; const cu0 = V.mauThat.la; cu0.flipY = false; cu0.colorSpace = THREE.SRGBColorSpace; cu0.anisotropy = la2.anisotropy; cu0.needsUpdate = true;   // tờ lá cũ : cây già nhà thờ, sân uỷ ban
  const vat = vl(new THREE.MeshBasicMaterial({ map: la2, vertexColors: true, alphaTest: .32, side: THREE.DoubleSide }), 1.12), kho = new Map(), ds = [], luoi = [];
  const lay = (k, d) => { const L = LOAI[k], i = d % L.dang.length, key = k + i; let m = kho.get(key); if (!m) { m = dungMau(L, L.dang[i], key.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), O_); m.id = m.muc.map(g => luoi.push(g) - 1); kho.set(key, m); } return m; };
  const m4 = new THREE.Matrix4(), DOI = { cay_non: 'cay_non' };
  const trong = (x, y, loai, cao, tan, day, e, r) => {
    const L = LOAI[loai]; if (!L) return; const m = lay(loai, e.d ?? Math.floor(r * 97)), sy = cao / m.cao, sx = Math.min(sy * 1.7, Math.max(sy * .5, tan / m.tan)) * (.95 + .1 * (r * 13 % 1)), sz = sx * (.86 + .3 * (r * 31 % 1)) * (r * 7 % 1 < .5 ? -1 : 1), g = (e.h !== undefined ? e.h + (r - .5) * 46 : r * 360) * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), n = e.n || [(r * 17 % 1 - .5) * .09, (r * 23 % 1 - .5) * .09];
    // trục x mẫu → (c, s) trên bản đồ (z = -y) ; nghiêng : đẩy ngang theo chiều cao
    m4.set(c * sx, n[0] * sy, s * sz, x, 0, sy, 0, HE - 2, -s * sx, -n[1] * sy, c * sz, -y, 0, 0, 0, 1);
    const f = .9 + (r * 41 % 1) * .2, v = (r * 53 % 1 - .5) * .14; ds.push({ x, y, h: cao * M, m: m4.clone(), id: m.id, c: [f * (1 + v), f, f * (1 - v * .9)], thua: day < 1 ? 1 : 0 });
  };
  const ng = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k) * 43758.5453; return v - Math.floor(v); };
  for (const [x, y, k, cao, tan, day, , e] of V.that || []) trong(x, y, k, cao, tan, day, e || {}, ng(x, y, 1));
  for (const [x, y, k, r] of V.cay) { const q = ng(x, y, r), B = TU_RAI[k] || TU_RAI[0], l = B[Math.floor(ng(x, y, 3) ** 1.3 * B.length)], cao = [5.8, 6.8, 4.4][k] * (.75 + ng(x, y, 5) * .75) * (l === 'xa_cu' ? 1.4 : l === 'cay_non' ? .85 : 1); trong(x, y, l, cao, cao * (.55 + ng(x, y, 7) * .35), 2, {}, q); }
  // lưới gộp
  let nv = 0, ni = 0; for (const g of luoi) { nv += g.P.length / 3; ni += g.I.length; }
  const MAX = Math.min(ds.length, MOBILE ? 2200 : 4200), B = new THREE.BatchedMesh(MAX, nv, ni, vat); B.name = 'cay_pho'; B.sortObjects = true; B.frustumCulled = false;
  const GID = luoi.map(({ P, U, C, I }) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 3, true)); g.setIndex(I); return B.addGeometry(g); }); luoi.length = 0;
  const mau = new THREE.Color(); for (let i = 0; i < MAX; i++) { B.addInstance(GID[0]); B.setColorAt(i, mau.setRGB(1, 1, 1)); B.setVisibleAt(i, false); }
  // ô lưới để tìm cây gần
  const O = 3000, o = new Map(); for (const e of ds) { const k = Math.floor(e.x / O) + ',' + Math.floor(e.y / O); (o.get(k) || o.set(k, []).get(k)).push(e); }
  const NGUONG = MOBILE ? [1100, 2900, 6200] : [1900, 4600, 8600], cu = new THREE.Vector3(1e9, 0, 0); let dung = 0;
  B.chon = p => {   // p : chỗ mắt nhìn ; làm lại khi đã đi quá 4 m
    if (cu.distanceToSquared(p) < 160 * 160) return; cu.copy(p); const x = p.x, y = -p.z, z = Math.max(0, p.y - 700), XA = Math.min(36000, 11000 + z * 3), L = [];
    for (let i = Math.floor((x - XA) / O); i <= Math.floor((x + XA) / O); i++) for (let j = Math.floor((y - XA) / O); j <= Math.floor((y + XA) / O); j++) for (const e of o.get(i + ',' + j) || []) { const d = Math.hypot(e.x - x, e.y - y, z); if (d < XA) { e.k = d * (e.h > 420 ? .8 : 1); L.push(e); } }
    if (L.length > MAX) L.sort((a, b) => a.k - b.k).length = MAX;
    L.forEach((e, i) => { const k = e.k < NGUONG[0] ? 0 : e.k < NGUONG[1] ? 1 : e.k < NGUONG[2] ? 2 : 3; B.setMatrixAt(i, e.m); B.setGeometryIdAt(i, GID[e.id[Math.min(3, k)]]); B.setColorAt(i, mau.setRGB(...e.c)); B.setVisibleAt(i, true); }); for (let i = L.length; i < dung; i++) B.setVisibleAt(i, false); dung = L.length;
  };
  const goc = B.onBeforeRender, q = new THREE.Vector3(); B.onBeforeRender = function (r, sc, cam, ...a) { if (cam.isPerspectiveCamera) this.chon(q.setFromMatrixPosition(cam.matrixWorld)); goc.call(this, r, sc, cam, ...a); };
  B.userData.so = { cay: ds.length, dang: kho.size, dinh: nv, tamgiac: ni / 3 };
  them(B, 1e12, new THREE.Sphere(new THREE.Vector3(), 1e12)); return vat;
}
