// Cách lái của xe cộ (anh LE, 30/12/2026). Chỉ tính toán, không vẽ : thử bằng node outils/xe/thu_xe.mjs.
//  - bám làn bên phải ; gặp vật cản mới tránh, ưu tiên sang trái ; đường hai chiều chỉ lấn sang nửa kia khi không có xe ngược chiều tới.
//  - nhìn trước 35 m : thấy người là đánh lái sớm, giảm tốc vừa đủ để lách êm, không dừng trước mặt.
//  - ô tô xoay trở kém : nếu phải dừng thì dừng cách 5 m để còn chỗ đánh lái ; người bước tới gần hơn thì lùi ra rồi mới vòng tránh.
// Lệch ngang « ne » dương = sang trái so với làn. Độ dốc « doc » = độ lệch thêm trên mỗi đơn vị đường đi (tan của góc đánh lái).
import { M, kep, gocGan, noiDai, ganGo } from './lan_duong.js';
const NHIN = 35 * M, A_EM = 1.8 * M, A_CUA = .9 * M, A_GAP = 5.5 * M, A_TANG = 1.2 * M, GIAT = 2.2 * M;
export const CACH_OTO = 5 * M, CACH_MAY = 2.2 * M;
export const R_CUA = 3.05 * M;   // anh LE 30/12/2026 : không xe nào cua với bán kính nhỏ hơn 3 m
const KMAX = { oto: 1 / 5, may: 1 / 3.4, dap: 1 / 3.4 }, DOC = { oto: .5, may: .7, dap: .7 };   // cua gắt nhất (1/m), góc đánh lái lớn nhất
const vCong = (x, k) => k < 1e-6 ? x.vmax : Math.min(x.vmax, Math.max((x.oto ? 1.3 : 2.2) * M, Math.sqrt((x.oto ? 1.2 : 2.4) * M / k)));

export const viTri = (Q, s, i = 0) => { while (i < Q.length - 2 && Q[i + 1].s <= s) i++; while (i > 0 && Q[i].s > s) i--; const a = Q[i], b = Q[Math.min(Q.length - 1, i + 1)], t = kep((s - a.s) / (b.s - a.s || 1), 0, 1); return { i, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, h: a.h + gocGan(b.h - a.h) * t, tr: a.tr + (b.tr - a.tr) * t, ph: a.ph + (b.ph - a.ph) * t, k: a.k, hai: a.hai && b.hai }; };
// như viTri nhưng đường cong liền (B-spline bậc ba qua các điểm), để tay lái và độ nghiêng không giật ở từng điểm của đường
export function viTriMuot(Q, s, i = 0) {
  while (i < Q.length - 2 && Q[i + 1].s <= s) i++; while (i > 0 && Q[i].s > s) i--; const n = Q.length - 1, a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[Math.min(n, i + 1)], d = Q[Math.min(n, i + 2)], t = kep((s - b.s) / (c.s - b.s || 1), 0, 1);
  const u = 1 - t, A = u * u * u / 6, B = (3 * t * t * t - 6 * t * t + 4) / 6, C = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6, D = t * t * t / 6, a1 = -u * u / 2, b1 = (3 * t * t - 4 * t) / 2, c1 = (-3 * t * t + 2 * t + 1) / 2, d1 = t * t / 2;
  return { i, x: a.x * A + b.x * B + c.x * C + d.x * D, y: a.y * A + b.y * B + c.y * C + d.y * D, h: Math.atan2(a.y * a1 + b.y * b1 + c.y * c1 + d.y * d1, a.x * a1 + b.x * b1 + c.x * c1 + d.x * d1) };
}
// Nghiêng vào khúc cua (công thức anh LE) : tan(góc) = v² / R / g. Người lái nhìn trước : lấy độ cong trung bình của 3 tới 7 m đường (tuỳ tốc độ) quanh chỗ xe sắp tới, rồi thân xe ngả theo như có quán tính,
// nên mỗi khúc cua nghiêng vào một lần và thẳng ra một lần, không lắc theo từng chỉnh tay lái nhỏ.
const W_NGA = 6.5;
export function nghiengXe(x, dt) {
  if (dt <= 0 || x.nghieng === undefined || x.vNga === undefined) { x.nghieng = x.vNga = x.kLach = 0; if (dt <= 0) return 0; }
  const v = Math.max(0, x.v), D = Math.max(1.5 * M, v * .4), s = x.s + v * 2 / W_NGA - .9 * M, a = viTriMuot(x.Q, Math.max(x.Q[0].s, s - D), x.i), b = viTriMuot(x.Q, Math.min(x.Q.at(-1).s, s + D), x.i), kd = kep(x.kapLach || 0, -.4 / M, .4 / M);
  x.kLach += (kd - x.kLach) * (1 - Math.exp(-6 * dt)); const k = kep(gocGan(b.h - a.h) / (2 * D) + x.kLach, -1 / R_CUA, 1 / R_CUA), muc = x.oto ? 0 : kep(-Math.atan(v * v * k / M / 9.8), -.6, .6);
  for (let n = Math.max(1, Math.ceil(dt / .02)), h = dt / n; n > 0; n--) { x.vNga += (W_NGA * W_NGA * (muc - x.nghieng) - 2 * W_NGA * x.vNga) * h; x.nghieng += x.vNga * h; } return x.nghieng;
}
// điểm (px, py) nhìn theo đường của xe : s dọc đường, l lệch trái ; null nếu ngoài tầm
function chieu(x, px, py, sau, truoc) {
  const Q = x.Q; let hay = -1, d = 1e18; for (let i = x.i; i >= 0 && Q[i].s > x.s - sau; i--) { const e = (Q[i].x - px) ** 2 + (Q[i].y - py) ** 2; if (e < d) { d = e; hay = i; } }
  for (let i = x.i + 1; i < Q.length && Q[i].s < x.s + truoc; i++) { const e = (Q[i].x - px) ** 2 + (Q[i].y - py) ** 2; if (e < d) { d = e; hay = i; } }
  if (hay < 0) return null; const q = Q[hay], c = Math.cos(q.h), s = Math.sin(q.h), dx = px - q.x, dy = py - q.y; return { s: q.s + dx * c + dy * s, l: -dx * s + dy * c, q };
}
// Thân xe lăn như xe thật : bánh trước (hay trục trước) đi theo đường, bánh sau chỉ lăn dọc theo thân, không trượt ngang ; mỗi mét thân xe quay không quá 1 / R_CUA.
// x.tru = điểm chạm đất của trục sau, x.than = hướng thân, x.lai = góc bánh trước so với thân ; x.x, x.y, x.h = giữa xe và hướng thân.
export function datViTri(x, moi = false) {
  const p = viTri(x.Q, x.s, x.i), zT = (x.zT ?? x.dai * .32) * M, zS = (x.zS ?? -x.dai * .32) * M, L = zT - zS; x.i = p.i; x.p = p;
  const f = viTriMuot(x.Q, x.s + zT, x.i), nf = x.ne + x.doc * zT, F = [f.x - Math.sin(f.h) * nf, f.y + Math.cos(f.h) * nf];
  if (moi || !x.tru) { const b = viTriMuot(x.Q, Math.max(x.Q[0].s, x.s + zS), x.i), nb = x.ne + x.doc * zS, bx = b.x - Math.sin(b.h) * nb, by = b.y + Math.cos(b.h) * nb; x.than = Math.atan2(F[1] - by, F[0] - bx); x.tru = [F[0] - Math.cos(x.than) * L, F[1] - Math.sin(x.than) * L]; x.lai = 0; x.kThan = 0; }
  else {
    const dx = F[0] - x.tru[0], dy = F[1] - x.tru[1], g = gocGan(Math.atan2(dy, dx) - x.than); let d = Math.hypot(dx, dy) - L; if (x.v >= 0) d = kep(d, 0, x.v * .06 + .1 * M); else d = kep(d, -.06 * M, 0);
    if (Math.abs(d) > .002) { const q = kep(g, -Math.abs(d) / R_CUA, Math.abs(d) / R_CUA), h = x.than + q / 2; x.tru[0] += Math.cos(h) * d; x.tru[1] += Math.sin(h) * d; x.than = gocGan(x.than + q); x.kThan = q / d; x.lai = Math.atan(L * x.kThan); }
  }
  x.h = x.than; x.x = x.tru[0] - Math.cos(x.h) * zS; x.y = x.tru[1] - Math.sin(x.h) * zS; return x;
}
export function khoiHanh(x, s = 0) { x.i = 0; x.s = s; x.toi = null; x.tDung = 0; x.v = 0; x.a = 0; x.ne = x.doc = x.dich = 0; x.ket = x.ma = 0; x.chan = null; x.lui = false; x.F = null; x.vNga = undefined; x.kh = null; x.kapLach = 0; return datViTri(x, true); }

function duBao(x) {   // vị trí trong 3,5 giây tới, đi theo đường của mình
  const F = []; let i = x.i; const v = Math.max(Math.abs(x.v), 2 * M); for (let k = 0; k <= 10; k++) { const p = viTri(x.Q, x.s + v * .35 * k, i); i = p.i; F.push([p.x - Math.sin(p.h) * x.ne, p.y + Math.cos(p.h) * x.ne]); } return F;
}
// Quỹ đạo lách : đa thức bậc năm theo quãng đường, nối từ (độ lệch, độ dốc, độ cong) đang có tới độ lệch mới với độ dốc và độ cong bằng 0
// → đạo hàm bậc hai liên tục (anh LE 31/12/2026). Đường đã định thì giữ tới cùng, chỉ tính lại khi phải đi chỗ khác hẳn.
// quãng đường (m) để dời ngang T mét khi đang có độ dốc m, đánh lái không gắt quá k (1/m) và không quá độ dốc mx
function quangLach(T, m, k, mx) { return Math.max(Math.sqrt(5.78 * T / k), 1.875 * T / mx) + Math.max(0, -m) * 3; }
function datLach(x, T, S) { const d = T - x.ne, v0 = x.doc * S, a0 = x.kapLach * S * S; x.kh = { s0: x.s, S, T, c: [x.ne, v0, a0 / 2, 10 * d - 6 * v0 - 1.5 * a0, -15 * d + 8 * v0 + 1.5 * a0, 6 * d - 3 * v0 - .5 * a0] }; }
function theoLach(x) { const { s0, S, T, c } = x.kh, u = (x.s - s0) / S; if (u >= 1) { x.ne = T; x.doc = x.kapLach = 0; x.kh = null; return; }
  x.ne = c[0] + u * (c[1] + u * (c[2] + u * (c[3] + u * (c[4] + u * c[5])))); x.doc = (c[1] + u * (2 * c[2] + u * (3 * c[3] + u * (4 * c[4] + u * 5 * c[5])))) / S; x.kapLach = (2 * c[2] + u * (6 * c[3] + u * (12 * c[4] + u * 20 * c[5]))) / S / S; }
// đang ở nút giao (từ 12 m trước chỗ rẽ tới khi ra khỏi, và trong bùng binh) : không lách, chỉ giảm tốc đi theo quỹ đạo đã định (anh LE)
const oNut = x => { for (let i = x.i; i >= 0 && x.Q[i].s > x.s - x.dai * M; i--) if (x.Q[i].ga || x.Q[i].hd.c.vong) return true; for (let i = x.i; i < x.Q.length && x.Q[i].s < x.s + 12 * M; i++) if (x.Q[i].ga || x.Q[i].hd.c.vong) return true; return false; };
// đi lệch u suốt từ s0 tới s1 có chạm gờ (vỉa hè, đảo, dải phân cách) không
function thoang(MG, x, u, s0, s1) {
  const w = x.rong / 2 * M + .2 * M; let i = x.i; for (let s = s0; s <= s1; s += 1.8 * M) { const p = viTri(x.Q, Math.min(s, x.Q.at(-1).s), i); i = p.i; if (p.q === null) break; const c = ganGo(MG.G, p.x - Math.sin(p.h) * u, p.y + Math.cos(p.h) * u, 1.6 * M); if (c && (c[5] < w || c[4] > 0)) return false; } return true;
}
const trongRe = x => { for (let i = x.i; i < x.Q.length && x.Q[i].s < x.s + 14 * M; i++) if (x.Q[i].ga && Math.abs(x.Q[i].k) * M > .03) return 1; return 0; };
const hang = x => (x.p?.i !== undefined && x.Q[x.i]?.hd.c.vong ? 4 : 0) + (trongRe(x) ? 0 : 2);   // quyền đi trước : đang trong bùng binh, rồi xe đi thẳng, rồi xe bên phải

// nguoi : [{ x, y, vx, vy, toi (người chơi máy này) }] ; ngau : hàm ngẫu nhiên
export function buocLai(MG, XE, nguoi, dt, ngau = Math.random) {
  for (const x of XE) if (x.song) {
    let quay = 0; while (!x.het && x.Q.at(-1).s - x.s < 75 * M && quay++ < 8) noiDai(MG, x, ngau);
    if (x.i > 60) { x.Q.splice(0, x.i - 30); x.i = 30; }
    x.F = duBao(x); x.hg = hang(x);
  }
  for (const x of XE) if (x.song) mot(MG, x, XE, nguoi, dt);
}
function mot(MG, x, XE, nguoi, dt) {
  const Q = x.Q, w = x.rong / 2 * M, nua = x.dai / 2 * M, loai = x.oto ? 'oto' : x.kieu === 'dap' ? 'dap' : 'may', v0 = Math.max(x.v, 0), vm = v0 / M;
  let vt = x.vmax; for (let i = x.i; i < Q.length; i++) { const du = Math.max(0, Q[i].s - x.s); if (du > 45 * M) break; const vk = vCong(x, Math.abs(Q[i].k)); if (vk < vt) vt = Math.min(vt, Math.sqrt(vk * vk + 2 * A_CUA * du)); }
  // ---- vật cản trên đường của mình : { s, a, b (khoảng lệch bị chiếm), nua, nguoi, toi, v }
  const V = [], nguoc = [];
  for (const p of nguoi) {
    if (Math.abs(p.x - x.x) > NHIN || Math.abs(p.y - x.y) > NHIN) continue; const c = chieu(x, p.x, p.y, nua + 2 * M, NHIN); if (!c || c.s < x.s - nua - .8 * M || c.s > x.s + NHIN) continue;
    const t = Math.min(2.6, Math.max(0, c.s - x.s - nua) / Math.max(v0, 1.5 * M)), vl = -(p.vx || 0) * Math.sin(c.q.h) + (p.vy || 0) * Math.cos(c.q.h), l1 = c.l + vl * t, l0 = c.l + vl * t * .5, le = w + .3 * M + (x.oto ? .75 : .55) * M;
    const di = Math.abs(vl) > .25 * M ? vl * 1.2 : 0;   // người đang đi ngang : chừa thêm phía trước mặt họ, xe vòng ra sau lưng
    V.push({ s: c.s, a: Math.min(l0, l1) - le + Math.min(0, di), b: Math.max(l0, l1) + le + Math.max(0, di), l: c.l, nua: .3 * M, nguoi: true, toi: p.toi, v: 0, vl });
  }
  const nut = oNut(x) && !(x.tDung > 3);   // đứng chờ quá 3 giây vì có người đứng chắn thì mới đi vòng qua
  let giu = false, gap = Infinity, vTruoc = 0, vuong = false, traiMax = 1e9, phaiMin = -1e9;
  for (const y of XE) {
    if (y === x || !y.song || Math.abs(y.x - x.x) > 50 * M || Math.abs(y.y - x.y) > 50 * M) continue;
    const c = chieu(x, y.x, y.y, 3 * M, 50 * M); if (!c) continue; const cs = Math.cos(gocGan(y.h - c.q.h)), wy = y.rong / 2 * M, ny = y.dai / 2 * M, D = c.s - x.s;
    if (cs < -.5) { if (Math.abs(c.l) < 9 * M && D > -nua) { nguoc.push({ s: c.s, l: c.l, w: wy, v: y.v }); if (D < 25 * M && c.l - wy - w - .3 * M < x.ne) V.push({ s: c.s, a: c.l - wy - w - .35 * M, b: 1e9, l: c.l, nua: ny, v: 0, doiDien: true }); } continue; }
    if (cs > .5) {
      if (D > 35 * M || Math.abs(c.l) > 6 * M || x.ma > 0 || D < -nua - ny - 1.2 * M) continue; const le = wy + w + .45 * M;
      if (nut) {   // ở nút giao : xe sau nhường xe trước, kể cả khi hai quỹ đạo mới sắp nhập vào nhau ; đang đi cạnh nhau thì giữ nguyên độ lệch, chưa về làn
        const h = wy + w + .3 * M; if (D < nua + ny + .8 * M && D > -nua - ny - .8 * M && (c.l - x.ne) * -x.ne > 0) giu = true; if (D <= 0 && !(D > -.3 * M && y.id < x.id)) continue;
        let gan = Math.abs(c.l - x.ne) < h; for (let k = 1; k <= 10 && !gan; k++) for (let j = Math.max(0, k - 2); j <= Math.min(10, k + 2); j++) if (Math.hypot(x.F[k][0] - y.F[j][0], x.F[k][1] - y.F[j][1]) < h + .3 * M) { gan = true; break; }
        if (gan) V.push({ s: c.s, a: -1e9, b: 1e9, l: c.l, nua: ny, v: y.v, xe: y, theo: true }); continue;
      }
      if (D < nua + ny + .6 * M) { const h = wy + w + .3 * M; if (c.l > x.ne) traiMax = Math.min(traiMax, c.l - h); else phaiMin = Math.max(phaiMin, c.l + h); if (D <= 0 || Math.abs(c.l - x.ne) > h - .1 * M) continue; }   // đang đi cạnh nhau : không tạt vào nhau
      V.push({ s: c.s, a: c.l - le, b: c.l + le, l: c.l, nua: ny, v: y.v, xe: y, theo: nut || y.v > x.vmax - .8 * M || D > 28 * M }); continue;
    }
    // cắt ngang : xe kém quyền dừng trước chỗ giao nhau
    if (x.ma > 0 || y.ma > 0) continue; const nhuong = y.hg !== x.hg ? y.hg > x.hg : -Math.sin(gocGan(y.h - x.h)) !== 0 && (Math.sin(gocGan(y.h - x.h)) > .3 ? true : Math.sin(gocGan(y.h - x.h)) < -.3 ? false : y.id < x.id); if (!nhuong && !(y.v < .3 * M && D > 0 && Math.abs(c.l - x.ne) < ny + w)) continue;
    const xa = (x.oto || y.oto ? 3 : 2) * M; for (let k = 0; k <= 10; k++) { let dung = false; for (let j = Math.max(0, k - 3); j <= Math.min(10, k + 3); j++) if (Math.hypot(x.F[k][0] - y.F[j][0], x.F[k][1] - y.F[j][1]) < xa) dung = true; if (dung) { const g = Math.max(v0, 2 * M) * .35 * k - nua - 1 * M; if (g > -nua && g < gap) { gap = Math.max(0, g); vTruoc = 0; vuong = true; } break; } }
  }
  // ---- chọn độ lệch : 0 = về làn ; vật gần nhất và các vật ngay sau nó (8 m) phải tránh cùng một lần
  V.sort((a, b) => a.s - b.s); let dich = 0, tac = null, dau = null; const can = V.filter(o => o.s + o.nua > x.s - nua - .3 * M), cum = [];
  if (!nut) for (const o of can) { if (o.theo) continue; if (!cum.length) { if (o.a < 0 && o.b > 0 || o.a < x.ne && o.b > x.ne) cum.push(o); } else if (o.s - cum[0].s < 8 * M + v0 * .8) cum.push(o); }
  if (cum.length) {
    dau = cum[0]; const D = dau.s - x.s, p = viTri(Q, kep(dau.s, x.s, Q.at(-1).s), x.i), hop = cum.filter(o => !o.xe || o.v < v0 + .5 * M || o.s < x.s + 8 * M);
    const xaVuot = dau.xe ? Math.max(D + 20 * M, D * x.vmax / Math.max(.5 * M, x.vmax - dau.v) + 10 * M) : D + 8 * M;
    const coNguoc = nguoc.some(o => o.s - x.s < xaVuot + (o.v / Math.max(v0, 2.5 * M)) * xaVuot * .8 + 4 * M);
    const maxT = Math.max(0, p.tr - .1 * M) + (p.hai && !coNguoc && !(dau.xe && trongRe(x)) ? p.tr + p.ph + 2 * w - .3 * M : 0), maxP = Math.max(0, p.ph - .25 * M);
    const ung = [0, x.ne, ...hop.flatMap(o => [o.b + 1, o.a - 1])]; let gia = Infinity, chon = null;
    for (const u of ung) { if (u > maxT || u < -maxP || hop.some(o => u > o.a && u < o.b)) continue; const g = Math.abs(u) + .5 * Math.abs(u - x.ne) + (u < -.05 * M ? .7 * M : 0) + (dau.xe && u < -.05 * M ? 3 * M : 0) + (dau.vl && Math.abs(dau.vl) > .25 * M && (u - dau.l) * dau.vl > 0 ? 2.5 * M : 0) - (x.chan === (u >= x.ne ? 1 : -1) ? .4 * M : 0); if (g < gia && (Math.abs(u) < .3 * M || thoang(MG, x, u, Math.max(x.s, dau.s - 8 * M), dau.s + nua + 4 * M))) { gia = g; chon = u; } }
    if (chon !== null) { dich = chon; x.chan = Math.abs(chon - x.ne) < .1 * M ? x.chan : chon > x.ne ? 1 : -1; } else { tac = dau; dich = x.ne; }
  } else x.chan = null;
  if (nut && giu) dich = x.kh && Math.abs(x.kh.T) > Math.abs(x.ne) ? x.kh.T : x.ne;
  if (x.ma <= 0) { if (phaiMin <= traiMax) dich = kep(dich, phaiMin, traiMax); }
  // ---- tốc độ
  const chamNg = o => o.a < x.ne && o.b > x.ne;   // hiện còn vướng (chưa lách đủ)
  let dungLai = false, phanhGap = 0;
  for (const o of can) {
    const D = o.s - x.s - nua - o.nua, ngang = Math.max(o.a - x.ne, x.ne - o.b);
    if (o.xe) { if (chamNg(o)) { const T = Math.abs(dich - x.ne) / M, S = 2 * Math.sqrt(T / KMAX[loai]) * M; const an = D - 1.2 * M; if (tac || !(dich > o.b || dich < o.a) || D < S) { const vv = Math.sqrt(Math.max(0, o.v) ** 2 + 2 * A_EM * Math.max(0, an)); if (an <= 0) vt = Math.min(vt, Math.max(0, o.v - (nut ? 1.5 : .5) * M)); else vt = Math.min(vt, vv); } gap = Math.min(gap, D); if (D < 3 * M) vTruoc = o.v; } continue; }
    if (o.doiDien) { if (chamNg(o) && D < 14 * M) vt = Math.min(vt, 2.5 * M); continue; }
    if (ngang > -.05 * M) { if (ngang < 1 * M && D < 9 * M && D > -2 * nua) vt = Math.min(vt, (x.oto ? 4 : 4.8) * M); continue; }
    if (D < -nua * 1.6) continue;   // đã đi ngang qua người
    const tranh = !tac && (dich >= o.b || dich <= o.a), ben = dich >= o.b ? 1 : -1, T = Math.max(.05, (ben > 0 ? o.b - x.ne : x.ne - o.a) / M), S = quangLach(T, x.doc * ben, KMAX[loai], DOC[loai]), Dm = D / M + (x.oto ? .9 : .5), dung = x.oto ? CACH_OTO : CACH_MAY;
    if (tranh && T < .4 && Math.abs(x.doc) < .4) vt = Math.min(vt, 1.5 * M);   // gần lách đủ : bò qua, còn cách người hơn 0,3 m
    else if (tranh && Dm > S) vt = Math.min(vt, Math.max(1.4, .72 * Dm / Math.sqrt(Math.max(.15, T))) * M);
    else { const an = D - dung - v0 * .35, canGa = v0 * v0 / 2 / Math.max(.4 * M, D - dung); if (canGa > A_EM * 1.6) phanhGap = Math.max(phanhGap, canGa * 1.1); vt = Math.min(vt, an <= 0 ? 0 : Math.sqrt(2 * A_EM * 1.4 * an)); if (an < .4 * M) dungLai = true; if (D < gap) { gap = Math.max(.1 * M, D); vTruoc = 0; } }
    if (o.toi) x.toi = Math.min(x.toi ?? 1e9, D);
  }
  if (vuong) { const an = gap - .5 * M; vt = Math.min(vt, an <= 0 ? 0 : Math.sqrt(2 * A_EM * an)); }
  if (vt < .3 * M) vt = 0;
  // ô tô (hay xe máy) đứng sát người quá, không đủ chỗ đánh lái : lùi ra một chút rồi vòng tránh
  if (dungLai && Math.abs(x.v) < .1 * M) x.tDung = (x.tDung || 0) + dt; else if (!x.lui) x.tDung = 0;
  const n0 = can.find(o => o.nguoi && o.a + .4 * M < x.ne && o.b - .4 * M > x.ne), Dn = n0 ? n0.s - x.s - nua - n0.nua : 1e9, sau = XE.some(y => y !== x && y.song && (() => { const dx = y.x - x.x, dy = y.y - x.y, d = -(dx * Math.cos(x.h) + dy * Math.sin(x.h)), l = Math.abs(-dx * Math.sin(x.h) + dy * Math.cos(x.h)); return d > 0 && d < nua + y.dai / 2 * M + 1.2 * M && l < w + y.rong / 2 * M + .2 * M; })());
  const canLai = n0 && !tac ? quangLach(Math.max(.05, dich >= n0.b ? (n0.b - x.ne) / M : (x.ne - n0.a) / M), 0, KMAX[loai], DOC[loai]) * M : 0, dung = Math.min(15 * M, Math.max(x.oto ? CACH_OTO : CACH_MAY, canLai)); x.lui = !!n0 && !sau && x.s > Q[0].s + 1.5 * M && (x.lui ? Dn < dung + .3 * M : x.tDung > .4 && Dn < dung - .3 * M); if (x.lui) vt = -.9 * M;
  // ---- ga, phanh êm
  const gapNho = gap < 2.5 * M || dungLai; let aMuon = kep((vt - x.v) * 1.6, vt < x.v - 2.5 * M || gapNho ? -A_GAP : -A_EM * 1.3, A_TANG); if (phanhGap) aMuon = -Math.min(7.5 * M, Math.max(-aMuon, phanhGap)); const giat = (phanhGap ? 25 : gapNho || vt < x.v - 2.5 * M ? 6 : 1) * GIAT * dt; x.a += kep(aMuon - x.a, -giat, giat); if (x.a < 0 && vt > x.v) x.a = Math.min(0, x.a + giat * 2);
  const vc = x.v; x.v += x.a * dt; if (vt >= 0 && x.v < 0 && vc >= 0 || vt === 0 && Math.abs(x.v) < .05 * M) { x.v = 0; x.a = Math.max(0, x.a); } if (vt >= 0 && vc < 0) x.v = Math.min(0, vc + A_TANG * dt); x.v = Math.max(x.v, -.9 * M);
  // ---- kẹt giữa các xe với nhau : một lúc thì bỏ qua nhau cho thông
  if (Math.abs(x.v) < .1 * M && !n0) { x.ket += dt; if (x.ket > 5) { x.ma = 3; x.ket = 0; } } else x.ket = 0; x.ma = Math.max(0, x.ma - dt);
  // ---- đánh lái : độ dốc đổi dần theo quãng đường đi, không trượt ngang khi đứng yên
  const ds = x.v * dt; x.s += ds; if (ds > 0) {
    const cu = x.kh ? x.kh.T : x.ne; if (Math.abs(dich - cu) > (x.kh || dich ? .2 : .02) * M) { const T = Math.abs(dich - x.ne) / M, gap1 = !!(cum.length || dich), k = Math.max(.05, Math.min(KMAX[loai], (gap1 ? 2.4 : 1) / Math.max(.5, vm * vm), 1 / 3.2 - Math.abs(x.p.k) * M)); datLach(x, dich, Math.max(gap1 ? 2.5 : 8, quangLach(T, x.doc * Math.sign(dich - x.ne), k, DOC[loai] * (gap1 ? 1 : .4))) * M); }
    if (x.kh) theoLach(x);
  }
  else if (ds < 0) { x.kh = null; x.kapLach = 0; x.doc += kep(-x.doc, .8 / M * ds, -.8 / M * ds); x.ne += x.doc * ds; }   // lùi : trả thẳng lái
  x.dich = dich; if (x.het && x.s >= Q.at(-1).s - .5 * M) { x.song = false; return; } datViTri(x);
}
