// Đường đua xe đạp : lấy thẳng lưới phố của thành phố (tp/thanh_pho.json) và gờ vỉa hè đang có, nên phố sửa thì đường đua theo.
// Mọi thứ tính bằng mét, trục như Hammer (x đông, y bắc). Vị trí trên đường = (s : mét từ vạch xuất phát, l : lệch ngang, dương = bên trái).
import { MOI } from '../ban.js';
export const U = 39.37, BUOC = .5;
export const kep = (x, a, b) => Math.min(b, Math.max(a, x));
export const gocGan = d => Math.atan2(Math.sin(d), Math.cos(d));
export const gieo = h => () => { h = Math.imul(h ^ h >>> 15, h | 1); h ^= h + Math.imul(h ^ h >>> 7, h | 61); return ((h ^ h >>> 14) >>> 0) / 4294967296; };
const tron = h => { let a = h >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// Chuyện : sáng ngủ dậy muộn, đạp xe từ nhà tới cổng trường cho kịp trống 7 giờ (anh LE).
// qua : các ngã rẽ phải đi qua, theo thứ tự ; 40 m đầu nằm sau lưng vạch xuất phát. Đường nào cũng kết thúc ở cổng trường, vào sân thêm một đoạn để phanh.
const CC = [[-76, -146], [-54, -147], [37, -153], ...(MOI ? [] : [[37, 8]])], CONG = [[30, 18.7], [15, 18.7]], TOI = 30.2;   // CC : phố Chợ Con rồi đường Thanh Niên (Canh Nông trước trường bị kiện gạch chặn, ngõ phía nam có tường) ; CONG : cổng chỉ còn mở một cánh phía bắc, lọt rộng 1,6 m ; TOI : x của vạch đích, 2 m trước hai trụ cổng (tru_cong.js)
// /v38/ : Thanh Niên là đường đôi (dải phân cách quanh x = 39 … 43 m, hở ở y 33 … 53 m, ô tô đỗ sát lề phía hồ) nên đi nửa phía hồ, vòng lại ở chỗ hở rồi mới rẽ vào cổng ; [x, y, nửa bề rộng]
const VONG = MOI ? [[47, -147, 2.4], [46.7, -126, 2.1], [46.4, -108, 2.1], [44.7, -54, 2.1], [43.9, -34, 2.1], [43.9, -14, 2.1], [44.2, -5, 2.6], [43.7, 42.5, 3], [34, 42.5, 3], [34.5, 18.7, 3]] : [];
export const DAU = 40;
export const DUONG = [
  { ma: 'th_gan', ten: 'Nhà ở phố Quang Trung', nha: 'phố Quang Trung', kho: 'dễ', qua: [[-315, -269], [-285, -167], [-165, -170], [-162, -144], [-151, -54], [-65, -57], ...CC] },
  { ma: 'th_vua', ten: 'Nhà ở phố Xuân Đài', nha: 'phố Xuân Đài', kho: 'vừa', qua: [[-528, -287], [-470, -265], [-468, -162], [-431, -164], [-394, -51], [-358, -60], [-376, -165], [-285, -167], [-165, -170], [-162, -144], ...CC] },
  { ma: 'th_xa', ten: 'Nhà ở đường Bạch Đằng', nha: 'đường Bạch Đằng', kho: 'khó', qua: [[-303, -483], [-415, -463], [-498, -471], [-528, -287], [-470, -265], [-468, -162], [-446, -36], [-394, -51], [-431, -164], [-376, -165], [-358, -60], [-265, -85], [-228, 64], [-142, 56], [-151, -54], [-65, -57], ...CC] },
];

function doThi(J) {
  const G = new Map(), k = (x, y) => Math.round(x) + ',' + Math.round(y), nut = (x, y) => { const q = k(x, y); let n = G.get(q); if (!n) G.set(q, n = { x: x / U, y: y / U, ke: new Map() }); return n; };
  const noi = (a, b, w) => { if (a === b) return; const d = Math.hypot(a.x - b.x, a.y - b.y); a.ke.set(b, { d, w }); b.ke.set(a, { d, w }); };
  for (const [, r, P] of J.duong) for (let i = 0; i + 3 < P.length; i += 2) noi(nut(P[i], P[i + 1]), nut(P[i + 2], P[i + 3]), r / U);
  // đầu phố nằm sát một phố khác mà không chung nút : nối vào phố ấy
  const N = [...G.values()], cut = N.filter(n => n.ke.size === 1);
  for (const n of cut) { const [cu] = n.ke.keys(); let tot = null, dt = 6; for (const a of N) if (Math.abs(a.x - n.x) < 60 && Math.abs(a.y - n.y) < 60) for (const [b, e] of a.ke) { if (a === n || b === n || a === cu && b === cu) continue; const dx = b.x - a.x, dy = b.y - a.y, t = kep(((n.x - a.x) * dx + (n.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1), d = Math.hypot(a.x + dx * t - n.x, a.y + dy * t - n.y); if (d < dt) { dt = d; tot = [a, b, e.w]; } } if (tot) { noi(n, tot[0], tot[2]); noi(n, tot[1], tot[2]); } }
  return N;
}
function nganNhat(a, b, cam) {
  const D = new Map([[a, 0]]), P = new Map(), xong = new Set(), h = [a];
  while (h.length) { let i = 0; for (let j = 1; j < h.length; j++) if (D.get(h[j]) < D.get(h[i])) i = j; const u = h.splice(i, 1)[0]; if (u === b) break; if (xong.has(u)) continue; xong.add(u);
    if (D.get(u) > 1500) break; for (const [v, e] of u.ke) { const d = D.get(u) + e.d + (cam.has(v) && v !== b ? 80 : 0); if (d < (D.get(v) ?? 1e9)) { D.set(v, d); P.set(v, u); h.push(v); } } }
  if (!P.has(b)) return null; const r = [b]; while (r[0] !== a) r.unshift(P.get(r[0])); return r;
}

// L : lưới gờ vỉa hè (nha/he_that.js) ; trả về đường đã làm mượt.
// Mảng xếp vòng : [vạch xuất phát … cổng trường … đoạn phanh trong sân | 40 m sau lưng vạch xuất phát], nên s âm = sau vạch ; chỗ nối giữa sân và đầu đường không ai tới.
export function dungDuong(D, J, L) {
  const N = doThi(J), gan = ([x, y]) => N.reduce((a, n) => Math.hypot(n.x - x, n.y - y) < Math.hypot(a.x - x, a.y - y) ? n : a), W = D.qua.map(gan), di = [W[0]], daQua = new Set();
  for (let i = 0; i + 1 < W.length; i++) { const p = nganNhat(W[i], W[i + 1], daQua); if (!p) throw new Error('đường đứt ở ' + D.qua[i]); for (const n of p) daQua.add(n); di.push(...p.slice(1)); }
  for (let i = 1; i + 1 < di.length;) if (di[i - 1] === di[i + 1]) { di.splice(i, 2); i = Math.max(1, i - 1); } else i++;   // bỏ đoạn đi rồi quay lại ngay
  // rải điểm đều, làm mượt góc
  let P = []; const n0 = di.length, moc = [...di.map((a, i) => [a.x, a.y, a.ke.get(di[i + 1])?.w || 3]), ...VONG, ...CONG.map(c => [...c, 2.8])];
  for (let i = 0; i + 1 < moc.length; i++) { const a = moc[i], b = moc[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(d / BUOC)); for (let j = 0; j < m; j++) P.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m, a[2]]); }
  const muot = (P, r) => P.map((_, i) => { const o = [0, 0, 0], q = Math.min(r, i, P.length - 1 - i); for (let j = -q; j <= q; j++) for (let k = 0; k < 3; k++) o[k] += P[i + j][k] / (2 * q + 1); return o; });
  P = muot(muot(muot(P, 5), 4), 3);
  { const o = []; let du = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (du < d) { const t = du / d; o.push(a.map((v, k) => v + (b[k] - v) * t)); du += BUOC; } du -= d; } P = o; }
  const nDau = DAU / BUOC; P = [...P.slice(nDau), ...P.slice(0, nDau)]; const cuoi = P.length - nDau; let iCong = cuoi - 1; while (iCong > 0 && P[iCong - 1][0] <= TOI) iCong--;
  const n = P.length, X = new Float32Array(n), Y = new Float32Array(n), H = new Float32Array(n), K = new Float32Array(n), RT = new Float32Array(n), RP = new Float32Array(n), at = (A, i) => A[((i % n) + n) % n];
  for (let i = 0; i < n; i++) { X[i] = P[i][0]; Y[i] = P[i][1]; } for (let i = 0; i < n; i++) H[i] = Math.atan2(at(Y, i + 1) - at(Y, i - 1), at(X, i + 1) - at(X, i - 1)); for (let i = 0; i < n; i++) K[i] = gocGan(at(H, i + 2) - at(H, i - 2)) / (4 * BUOC); H[cuoi - 1] = H[cuoi - 2]; H[cuoi] = H[cuoi + 1]; for (let i = cuoi - 4; i < cuoi + 4; i++) K[i] = 0;
  const moT = new Uint8Array(n), moP = new Uint8Array(n);   // 1 : bên ấy không có gờ vỉa hè (đầu một phố khác)
  // bề rộng thật : tia sang hai bên tới gờ vỉa hè ; chỗ ngã rẽ không có gờ thì lấy theo phố
  const tia = (x, y, dx, dy) => { let hay = 11 * U; x *= U; y *= U; for (const g of L.gan(x + dx * hay / 2, y + dy * hay / 2, hay / 2 + 160)) { const ex = g[2] - g[0], ey = g[3] - g[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-6 || g[4] * dx + g[5] * dy < .3) continue; const t = ((g[0] - x) * ey - (g[1] - y) * ex) / d, s = ((g[0] - x) * dy - (g[1] - y) * dx) / d; if (t > 1 && t < hay && s > -.02 && s < 1.02) hay = t; } return hay < 11 * U ? hay / U : null; };
  for (let i = 0; i < n; i++) { const c = Math.cos(H[i]), s = Math.sin(H[i]), w = P[i][2]; const t = tia(X[i], Y[i], -s, c), p = tia(X[i], Y[i], s, -c); moT[i] = t === null || t > w + 2.2; moP[i] = p === null || p > w + 2.2; RT[i] = kep(t === null || t > w + 2.2 ? w : t, 1.7, 7); RP[i] = kep(p === null || p > w + 2.2 ? w : p, 1.7, 7); }
  const hep = A => { const o = A.slice(); for (let i = 0; i < n; i++) { let m = 1e9; for (let j = -3; j <= 3; j++) m = Math.min(m, at(A, i + j)); o[i] = m; } for (let i = 0; i < n; i++) { let t = 0; for (let j = -3; j <= 3; j++) t += at(o, i + j); A[i] = t / 7; } }; for (let i = 0; i < cuoi; i++) if (X[i] < 30 && X[i] > 26 && i > iCong - 12) RT[i] = RP[i] = .75; hep(RT); hep(RP);
  // chỗ hở ở mép đường (không có gờ vỉa hè) : [x, y, hướng, bên], bên 1 = trái ; ô tô đứng chặn dọc theo đó (xem chanLoi)
  const lapRao = () => { const rao = [], cach = (x, y) => { let d = 1e9; for (let i = 0; i < n; i++) d = Math.min(d, (X[i] - x) ** 2 + (Y[i] - y) ** 2); return Math.sqrt(d); };
    for (const [R, mo, b] of [[RT, moT, 1], [RP, moP, -1]]) { let cu = null; for (let k = -nDau; k < iCong - 8; k++) { const i = (k + n) % n; if (!mo[i]) continue; const l = b * (R[i] + .45), x = X[i] - Math.sin(H[i]) * l, y = Y[i] + Math.cos(H[i]) * l; if (cu && Math.hypot(x - cu[0], y - cu[1]) < .7 || cach(x, y) < (R[i] + .45) * .93) continue; const h = cu && Math.hypot(x - cu[0], y - cu[1]) < 1.9 ? Math.atan2(y - cu[1], x - cu[0]) : H[i]; rao.push([x, y, h, b]); cu = [x, y]; } } return rao; };
  // khúc rẽ : [chỉ số bắt đầu, đỉnh, góc rẽ (dương = trái)]
  const re = []; for (let i = 6; i < iCong + 8; i++) { if (Math.abs(K[i]) < .05) continue; let g = 0, j = i, d = i, tat = 0; for (; j < iCong + 8 && tat < 6; j++) { if (Math.sign(K[j]) !== Math.sign(K[i]) && Math.abs(K[j]) > .03) break; g += K[j] * BUOC; tat = Math.abs(K[j]) < .03 ? tat + 1 : 0; if (Math.abs(K[j]) > Math.abs(K[d])) d = j; } if (Math.abs(g) > .55) re.push([i, d, g]); i = j; }
  const DG = { ma: D.ma, ten: D.ten, n, cuoi, dai: iCong * BUOC, iC: iCong, X, Y, H, K, RT, RP, moT, moP, re, chan: [], lapRao, hep,
    diem(s, l, o = {}) { const f = s / BUOC, i = Math.floor(f), t = f - i, h0 = at(H, i), h = h0 + gocGan(at(H, i + 1) - h0) * t; o.x = at(X, i) + (at(X, i + 1) - at(X, i)) * t - Math.sin(h) * l; o.y = at(Y, i) + (at(Y, i + 1) - at(Y, i)) * t + Math.cos(h) * l; o.h = h; o.i = ((i % n) + n) % n; return o; },
    // chỗ gần nhất trên đường, tìm quanh chỉ số cũ i0 (hoặc cả đường nếu i0 < 0)
    chieu(x, y, i0 = -1, r = 60) { let hay = 0, d = 1e18; const a = i0 < 0 ? 0 : i0 - r, b = i0 < 0 ? n - 1 : i0 + r; for (let j = a; j <= b; j++) { const e = (at(X, j) - x) ** 2 + (at(Y, j) - y) ** 2; if (e < d) { d = e; hay = j; } } const i = ((hay % n) + n) % n, dx = x - X[i], dy = y - Y[i], c = Math.cos(H[i]), s = Math.sin(H[i]); return { i, s: (i >= cuoi ? i - n : i) * BUOC + kep(dx * c + dy * s, -BUOC, BUOC), l: -dx * s + dy * c, d: Math.sqrt(d) }; } };
  DG.san = [];   // vật có sẵn giữa lòng đường (ô tô đỗ, cột) : [{ s, l, r }], xem doSan
  return DG;
}
// Chặn mọi lối không được đi bằng ô tô đứng ngang đầu lối (anh LE 30/12/2026 : không dùng rào).
// cao(x, y) : độ cao mặt đất (đơn vị map) ; vuong(x, y) : chỗ ấy có vật chắn. Mép nào thật ra đã có gờ, xe đỗ hay tường ngay ngoài thì nới lòng đường ra tới đó, khỏi chặn.
export function chanLoi(DG, cao, vuong, hat = 5) {
  const { n, X, Y, H, RT, RP, moT, moP, iC } = DG, R = tron(hat), TB = [[RT, moT, 1], [RP, moP, -1]];
  for (const [A, mo, b] of TB) { const o = A.slice(), kin = new Uint8Array(n);
    for (let k = -DAU / BUOC; k < iC - 24; k++) { const i = (k + n) % n; if (!mo[i]) continue; const nx = -Math.sin(H[i]) * b, ny = Math.cos(H[i]) * b; for (let d = 0; d < 2.8; d += .2) if (cao(X[i] + nx * (A[i] + d), Y[i] + ny * (A[i] + d)) > 27.5) { kin[i] = 1; o[i] = Math.min(7, Math.max(1.5, A[i] + d - .3)); break; } }
    for (let i = 0; i < n; i++) if (kin[i]) { let m = 1e9; for (let j = -3; j <= 3; j++) m = Math.min(m, o[(i + j + n) % n]); A[i] = Math.max(Math.min(A[i], o[i]), m); mo[i] = 0; } }
  const rao = DG.lapRao(), doan = []; let cu = null; for (const q of rao) { if (cu && cu[3] === q[3] && Math.hypot(q[0] - cu[0], q[1] - cu[1]) < 2.2) doan[doan.length - 1].push(q); else doan.push([q]); cu = q; }
  const OTO = ['altis', 'rio', 'innova', 'taxi', 'xetai'], C = DG.chan = [];
  for (const D of doan) { const L = [0]; for (let i = 1; i < D.length; i++) L.push(L[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); const dai = L.at(-1), nho = dai < 1.6, so = nho ? 1 : Math.max(1, Math.ceil((dai - .6) / 5.4));
    for (let k = 0; k < so; k++) { const u = dai * (k + .5) / so, thu = (du, ra, nh) => { const v = Math.min(dai, Math.max(0, u + du)); let j = 0; while (j < L.length - 1 && L[j + 1] < v) j++; const q = D[Math.min(D.length - 1, j)], q2 = D[Math.min(D.length - 1, j + 1)], t = L[j + 1] > L[j] ? (v - L[j]) / (L[j + 1] - L[j]) : 0, a = D[Math.max(0, j - 3)], e = D[Math.min(D.length - 1, j + 4)], h = a === e ? q[2] : Math.atan2(e[1] - a[1], e[0] - a[0]), c = Math.cos(h), s = Math.sin(h), x = q[0] + (q2[0] - q[0]) * t - s * q[3] * ra, y = q[1] + (q2[1] - q[1]) * t + c * q[3] * ra;
          const nua = nh ? .85 : 2.1, rong = nh ? .3 : .9; for (const f of [-1, -.5, 0, .5, 1]) { for (const g of [-1, 1]) { const px = x + c * nua * f - s * rong * g, py = y + s * nua * f + c * rong * g, p = DG.chieu(px, py); if (p.d < 12 && p.s > -DAU + 1 && p.l < RT[p.i] + .2 && p.l > -RP[p.i] - .2) return null; if (vuong(px, py)) return null; } }
          for (const o of C) if (Math.hypot(o.x - x, o.y - y) < (nh || o.nho ? 2.6 : Math.abs(Math.sin(o.h - h)) > .5 ? 3.6 : 4.7)) return null; return { x, y, h: h + (R() < .5 ? Math.PI : 0) + (R() - .5) * .08, nho: nh, k: nh ? 'xe_may' : OTO[Math.floor(R() * (dai > 12 ? 5 : 4))], r: R() }; };
      let xe = null; for (const nh of nho ? [true] : [false, true]) { for (const ra of [.75, 1.1, 1.6, 2.2, 3]) { for (const du of [0, .8, -.8, 1.6, -1.6]) if (xe = thu(du, nh ? ra - .4 : ra, nh)) break; if (xe) break; } if (xe) break; } if (xe) C.push(xe); } }
  return DG;
}
// dò vật có sẵn trên lòng đường bằng phép va chạm của map : vuong(x, y) đúng nếu chỗ ấy bị chắn
export function doSan(DG, vuong) {
  const o = {}; let mo = [];
  for (let s = 0; s < DG.dai - 8; s += 1.25) { const i = Math.round(s / BUOC), moi = []; let a = null, cu = 0;
    for (let l = -DG.RP[i] + .3; l < DG.RT[i] - .2; l += .4) { DG.diem(s, l, o); const c = vuong(o.x, o.y); if (c) { if (a === null) a = l; cu = l; } if (a !== null && (!c || l + .4 >= DG.RT[i] - .2)) { moi.push([a, cu]); a = null; } }
    const con = []; for (const [a, b] of moi) { let v = mo.find(v => a < v.b + .5 && b > v.a - .5 && s - v.s1 < 2); if (v) { v.a = Math.min(v.a, a); v.b = Math.max(v.b, b); v.s1 = s; } else { v = { a, b, s0: s, s1: s }; DG.san.push(v); } con.push(v); } mo = con; }
  DG.san = DG.san.map(v => ({ k: 'san', s: (v.s0 + v.s1) / 2, d: (v.s1 - v.s0) / 2, l: (v.a + v.b) / 2, r: (v.b - v.a) / 2 + .1 })); return DG;
}

const MD = { de: { cach: 36, ho: 2.5, hang: 11, lech: .9, may: .84, xm: 2, nguoi: .7 }, vua: { cach: 25, ho: 2.2, hang: 10, lech: 1.15, may: .95, xm: 3, nguoi: 1 }, kho: { cach: 18, ho: 2, hang: 9, lech: 1.35, may: 1.06, xm: 5, nguoi: 1.3 } };
export const muc = md => MD[md] || MD.vua;

// đồ bày lấn ra lòng đường : [bề ngang, bề dọc, nhẹ (đụng vào thì đổ, còn đồ nặng thì mình ngã)]
export const MON = { trada: [1.35, 1.2, 1], banxanh: [1.35, 1.35, 1], ghedoi: [1.2, 1, 1], quanan: [1.9, 1.45, 0], ma_no: [.6, .5, 1], aoquan: [1.5, .66, 0], xe_may: [.8, 1.9, 0], xe_dap: [.65, 1.75, 0], q_cam: [.55, .6, 1], q_xoai: [.55, .6, 1], q_tao: [.55, .6, 1], dua: [1.6, 1.2, 0], xeday: [1.7, 1, 0], xemia: [1.4, .7, 0], taphoa: [1.9, .9, 0], bia: [1.25, 1.02, 0], giadung: [1.7, 1.1, 0], xop: [1.2, 1.2, 1] };
const QUAY = [['trada', 'banxanh', 'ghedoi', 'quanan', 'banxanh', 'xe_may'], ['ma_no', 'ma_no', 'aoquan', 'ma_no', 'xe_may'], ['dua', 'q_cam', 'q_xoai', 'q_tao', 'xeday', 'xe_dap'], ['xe_may', 'xe_may', 'xe_may', 'xe_dap'], ['taphoa', 'bia', 'giadung', 'xop', 'xe_may', 'ma_no']];
const SAP = ['xeday', 'xemia', 'taphoa', 'quanan', 'giadung', 'aoquan'];

// chướng ngại vật : máy nào cũng dựng ra giống nhau từ cùng một số gieo
export function datVatCan(DG, md, hat) {
  const M = muc(md), R = tron(hat ^ 0x5bd1e995), V = [], n = DG.n, at = (A, s) => A[((Math.round(s / BUOC) % n) + n) % n], cong = (a, b) => { let m = 0; for (let s = a; s <= b; s += 1) m = Math.max(m, Math.abs(at(DG.K, s))); return m; };
  const coSan = (a, b) => DG.san.some(v => v.r > .25 && v.s + v.d > a && v.s - v.d < b); let s = 26, truoc = '', zic = 0, qc = -1;
  while (s < DG.dai - 24) {
    const h = Math.min(at(DG.RT, s), at(DG.RP, s)), r = R();
    if (cong(s - 7, s + 5) > .055 || coSan(s - 6, s + 7)) { s += 4; continue; }
    if (truoc !== 'zic' && (r < .3 || !zic && r < .5) && h > 1.9 && s + 4 * M.hang < DG.dai - 20 && cong(s - 5, s + 4 * M.hang + 4) < .045 && !coSan(s - 6, s + 4 * M.hang + 6)) {   // hàng nón : khe hở lúc trái lúc phải
      let ben = R() < .5 ? 1 : -1; for (let k = 0; k < 5; k++) { const q = s + k * M.hang, rt = at(DG.RT, q), rp = at(DG.RP, q), c = ben * Math.min(M.lech, Math.min(rt, rp) - M.ho / 2 - .15); qc = (qc + 1 + Math.floor(R() * (QUAY.length - 1))) % QUAY.length; V.push({ k: 'non', s: q, c, ho: M.ho, rt, rp, q: qc }); ben = -ben; } s += 4 * M.hang + M.cach * .9; truoc = 'zic'; zic++; continue; }
    const ds = [['xe', 3], ['oga', 2.2], ['hoaqua', 1.4], ['nguoi', 2.6 * M.nguoi], ['sap', h > 2.6 ? 1.6 : .7]].filter(d => d[0] !== truoc); let t = R() * ds.reduce((a, d) => a + d[1], 0), k = ds[0][0]; for (const d of ds) if ((t -= d[1]) < 0) { k = d[0]; break; }
    const ben = R() < .5 ? 1 : -1, hb = ben > 0 ? at(DG.RT, s) : at(DG.RP, s), rong = at(DG.RT, s) + at(DG.RP, s);
    if (k === 'xe') { V.push({ k, s, l: ben * (hb - .75), r: .5, g: (R() - .5) * .9 + (R() < .5 ? 0 : Math.PI), m: Math.floor(R() * 5) }); }
    else if (k === 'oga') { const m = 1 + Math.floor(R() * 3); for (let i = 0; i < m; i++) V.push({ k, s: s + i * 2.6, l: (R() - .5) * 2 * (h - .7), r: .42 + R() * .2, g: R() * 6 }); }
    else if (k === 'hoaqua' && rong > 4.3) V.push({ k, s, l: ben * (hb - .8), r: .85, g: ben > 0 ? 0 : Math.PI });
    else if (k === 'sap' && rong > 4.4) V.push({ k: 'sap', s, l: ben * Math.max(0, hb - 1.05), r: .95, t: SAP[Math.floor(R() * SAP.length)] });
    else V.push({ k: 'nguoi', s, l: 0, r: .38, ben, v: .9 + R() * .6, m: Math.floor(R() * 40), cho: R() * 4 });
    truoc = V[V.length - 1].k; s += M.cach * (.65 + R() * .7);
  }
  // các chấm tròn để va chạm
  for (const v of V) { const p = DG.diem(v.s, v.l || 0); v.x = p.x; v.y = p.y; v.h = p.h; if (v.k === 'non') { v.non = [];   // hai bên khe hở bày kín đồ, từ mép khe ra tới lề
      for (const b of [1, -1]) { let a = b * v.c + v.ho / 2 + .1; const het = (b > 0 ? v.rt : v.rp) - .05, Q = QUAY[v.q]; for (let t = 0; t < 9 && het - a > .55; t++) { let L = Q.filter(k => MON[k][0] <= het - a + .1); if (!L.length) L = ['ma_no']; const k = L[Math.floor(R() * L.length)], [w, d, nhe] = MON[k], l = b * (a + w / 2), q = DG.diem(v.s + (R() - .5) * .3, l); v.non.push({ x: q.x, y: q.y, l, k, w, d, nhe, h: q.h + (k === 'xe_may' || k === 'xe_dap' ? (R() < .5 ? Math.PI : 0) : Math.PI) + (R() - .5) * .3, r: R(), o: w > 1.3 ? [-w / 4, w / 4] : [0], rr: w > 1.3 ? w / 4 : w / 2 - .06, do: 0 }); a += w + .1; } } } }
  return V;
}

// đường lách : lệch ngang mong muốn theo từng điểm, tránh mọi vật đứng yên ; goc : lệch thường ngày
export function lan(DG, V, goc, them = .55) {
  const n = DG.n, A = new Float32Array(n), G = new Uint8Array(n); for (let i = 0; i < n; i++) { const b = goc > 0 ? DG.RT[i] : DG.RP[i]; A[i] = Math.sign(goc) * Math.min(Math.abs(goc), Math.max(.2, b - .7)); }
  const dat = (s, r, l) => { const a = Math.round((s - r) / BUOC), b = Math.round((s + r) / BUOC); for (let i = a; i <= b; i++) { const j = ((i % n) + n) % n; A[j] = l; G[j] = 1; } };
  for (const v of [...DG.san, ...V]) { if (v.k === 'non') { dat(v.s, 1, v.c); continue; } if (v.k === 'nguoi') continue; const i = Math.round(v.s / BUOC) % n, can = v.r + them, l = A[i]; if (Math.abs(l - v.l) >= can) continue; const trai = DG.RT[i] - (v.l + can), phai = v.l - can + DG.RP[i], t = v.l + can, p = v.l - can; dat(v.s, 1.5 + (v.d || 0), trai < .25 ? p : phai < .25 ? t : Math.abs(l - t) < Math.abs(l - p) ? t : p); }
  // nối êm giữa các chỗ phải lách
  let B = A; for (const r of [7, 5, 4]) { const C = new Float32Array(n); for (let i = 0; i < n; i++) { let t = 0; for (let j = -r; j <= r; j++) t += B[((i + j) % n + n) % n]; C[i] = t / (2 * r + 1); } for (let i = 0; i < n; i++) if (G[i]) C[i] = C[i] * .35 + A[i] * .65; B = C; }
  return B;
}
export const lanTai = (A, s) => { const n = A.length, f = s / BUOC, i = Math.floor(f), t = f - i, a = A[((i % n) + n) % n]; return a + (A[(((i + 1) % n) + n) % n] - a) * t; };

// đối thủ máy : quãng đường theo thời gian, tính trước, mọi máy thấy giống nhau
export const TEN_MAY = ['Minh', 'Lan', 'Hùng', 'Hoa', 'Tuấn', 'Mai', 'Dũng'];
export function chayMay(DG, V, md, hat, so) {
  const R = tron(hat ^ 0x1234567), ds = [];
  for (let b = 0; b < so; b++) {
    const goc = [-.7, .5, -1.2, 0, -.3, 1, -1][b % 7], A = lan(DG, V, goc), n = DG.n, vmax = 5.75 * muc(md).may * (1.03 - b * .022 + (R() - .5) * .03), W = new Float32Array(n), s0 = -2.4 - 2.1 * Math.floor((b + 1) / 2);
    const X = new Float32Array(n), Y = new Float32Array(n), o = {}; for (let i = 0; i < n; i++) { DG.diem(i * BUOC, A[i], o); X[i] = o.x; Y[i] = o.y; }
    const g = i => { const a = ((i - 3) % n + n) % n, c = (i + 3) % n, d1 = Math.atan2(Y[i] - Y[a], X[i] - X[a]), d2 = Math.atan2(Y[c] - Y[i], X[c] - X[i]); return Math.abs(gocGan(d2 - d1)) / (3 * BUOC); };
    for (let i = 0; i < n; i++) W[i] = Math.min(vmax, Math.max(1.9, Math.sqrt((2.9 + .5 * muc(md).may) / Math.max(1e-4, g(i))))); for (let i = n - 1; i >= 0; i--) W[i] = Math.min(W[i], Math.sqrt(W[(i + 1) % n] ** 2 + 2 * 1.9 * BUOC));
    const S = [s0], dt = .1; let s = s0, v = 0, nhip = 1; const cuoi = DG.dai, dung = cuoi + 12 - 1.4 * b; let tc = null; for (let k = 1; k < 20000; k++) { if (k % 60 === 0) nhip = .94 + R() * .11; const w = W[((Math.floor(s / BUOC) % n) + n) % n] * nhip, het = Math.sqrt(Math.max(0, 2 * 2 * (dung - s))); v += kep(Math.min(w, het) - v, -2.6 * dt, 1.05 * dt); const cu = s; s += v * dt; S.push(s); if (tc === null && s >= cuoi) tc = (k - 1 + (cuoi - cu) / (s - cu)) * dt; if (tc !== null && v < .05) break; }
    ds.push({ ten: TEN_MAY[b % 7], b, A, S, tc, s(t) { const f = Math.max(0, t) / dt, i = Math.floor(f); return i + 1 >= S.length ? S[S.length - 1] : S[i] + (S[i + 1] - S[i]) * (f - i); } });
  }
  return ds;
}
