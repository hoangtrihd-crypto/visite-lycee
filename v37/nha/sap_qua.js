// Sạp hoa quả ghép từ từng thúng, két : mỗi chỗ một kiểu, một bộ quả khác nhau (gieo theo tọa độ)
// món traicay (và một phần dua) trong danh sách của xepHe → nhiều món q_* ; mỗi món có thể kê cao (kc) và nghiêng (ng, rad) về phía khách
const HOP = { q_cam: [.42, .24, .56], q_xoai: [.43, .23, .56], q_thanhlong: [.45, .18, .56], q_tao: [.39, .23, .55], q_nho: [.4, .2, .55], q_chuoi: [.42, .22, .6] };   // rộng, cao thành, dài (m)
const KET = { h: .27, t: 'q_ket' };
const gieo = (a, b) => { let s = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663)) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
// chia bộ quả không trùng nhau khi còn đủ loại
const boQua = R => { let t = []; return () => { if (!t.length) { t = Object.keys(HOP); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1));[t[i], t[j]] = [t[j], t[i]]; } } return t.pop(); }; };
export function sapQua(m, T) {
  const [X, Y, Z] = m.p, l = Math.hypot(m.q[0] - X, m.q[2] - Z) || 1, fx = (m.q[0] - X) / l, fz = (m.q[2] - Z) / l, sx = -fz, sz = fx, R = gieo(X, Z), ra = [], qua = boQua(R); R(); R();
  // f : về phía khách, s : ngang, h : cao (m) ; ngang = 1 : cạnh dài nằm ngang sạp
  const dat = (k, f, s, h = 0, ng = 0, ngang = 0, lech = 0) => { const p = [X + (fx * f + sx * s) * T, Y + h * T, Z + (fz * f + sz * s) * T], d = R() < .5 && !ng ? -1 : 1, [a, b] = ngang ? [sx, sz] : [fx, fz], c = Math.cos(lech), e = Math.sin(lech); ra.push({ k, p, q: [p[0] + (a * c - b * e) * d * T, p[1], p[2] + (b * c + a * e) * d * T], r: R(), nx: ngang ? 0 : ng, nz: ngang ? -ng * d : 0, kb: h > .05 ? 1 : 0 }); };
  const hang = (n, f, h, ng, ngang, ke) => { let t = []; for (let i = 0; i < n; i++) t.push(qua()); const w = t.map(k => HOP[k][ngang ? 2 : 0] + .025), L = w.reduce((a, b) => a + b, 0); let s = -L / 2; t.forEach((k, i) => { const x = s + w[i] / 2; if (ke) for (let j = 0; j < ke; j++) dat(KET.t, f, x, j * KET.h, 0, ngang, (R() - .5) * .08); dat(k, f + (R() - .5) * .03, x, h, ng, ngang, (R() - .5) * .07); s += w[i]; }); return L; };
  const x = R(), nho = m.k === 'dua';
  if (x < .36) { // bậc thang : hàng trước thấp, hàng sau kê hai két
    const n = nho ? 3 : 3 + Math.floor(R() * 2), L = hang(n, .3, KET.h + .05, .22, 0, 1); hang(n, -.27, KET.h * 2 + .07, .22, 0, 2); if (!nho && R() < .6) dat('q_nhan', .32, (R() < .5 ? -1 : 1) * (L / 2 + .36)); }
  else if (x < .62) { // một dãy két nằm ngang kê cao, thúng và dưa bày dưới đất phía trước
    const n = nho ? 2 : 2 + Math.floor(R() * 2), L = hang(n, -.22, KET.h + .05, .25, 1, 1); dat('q_nhan', .34, -L / 4 + (R() - .5) * .1, 0, 0, 0, R() * 6); if (R() < .7) dat('q_buoi', .36, L / 4 + .06, 0, 0, R() < .5 ? 1 : 0, (R() - .5) * .5); else hang(1, .32, .0, 0, 1, 0); }
  else if (x < .82) { // thúng, mẹt ngồi vỉa hè
    dat('q_buoi', -.05, -.52, 0, 0, R() < .5 ? 1 : 0, (R() - .5) * .6); dat('q_nhan', .16, .2, 0, 0, 0, R() * 6); dat(qua(), -.38, .24, 0, 0, 1, (R() - .5) * .3); if (!nho || R() < .5) { dat(KET.t, -.1, .74, 0, 0, 0, .1); dat(qua(), -.1, .74, KET.h + .02, 0, 0, .12); } }
  else { // két thấp xếp sát đất hai hàng, két rỗng chồng cạnh
    const n = nho ? 2 : 3, L = hang(n, .16, 0, 0, 1, 0); hang(n, -.3, KET.h + .04, .16, 1, 1); if (R() < .7) for (let j = 0, k = 2 + Math.floor(R() * 2); j < k; j++) dat(KET.t, -.25, (L / 2 + .27), j * KET.h, 0, 0, (R() - .5) * .2); }
  if (R() < (nho ? .35 : .45)) dat('du', -.1, (R() < .5 ? -1 : 1) * (nho ? 1.15 : 1.35));   // ô và ghế người bán ở cạnh sạp
  return ra;
}
// quả dứa bày bàn (dua) giữ 1/3, còn lại thành sạp nhỏ
export const thaySap = (mon, T) => mon.flatMap(m => m.k === 'traicay' || m.k === 'dua' && gieo(m.p[0] + 7, m.p[2])() > .33 ? sapQua(m, T) : [m]);
