// Lòng đường, chiều đi và làn xe của cả thành phố, tự tính từ dữ liệu phố (anh LE, 30/12/2026) : phố thêm hay sửa thì làn cũng theo, không nhập tay.
//  - tim đường : tp/thanh_pho.json « duong » ([tên, nửa bề rộng, x, y, …]) ; mép lòng đường : gờ vỉa hè, gờ đảo và dải phân cách của tp/via.json (« bo », « dao.bo »).
//  - đi bên phải ; đường đôi (hai tim cùng tên, chạy song song, mỗi tim một bên dải phân cách) : mỗi bên chỉ một chiều ;
//    tim nằm ngay trên dải phân cách : mỗi chiều chỉ được dùng phần đường bên phải dải.
//  - bùng binh (đảo tròn) : dựng một vòng một chiều, ngược chiều kim đồng hồ, mọi đường tới đó đều phải nhập vào vòng.
//  - không quay đầu : phố cụt không có xe vào ; rẽ mà đường xe cắt qua gờ thì ngả ấy bị bỏ.
// Tọa độ Hammer (x đông, y bắc, 39,37 u = 1 m). Không dùng three.js : thử được bằng node (outils/xe/thu_lan.mjs).
export const M = 39.37;
export const kep = (x, a, b) => Math.min(b, Math.max(a, x));
export const gocGan = d => Math.atan2(Math.sin(d), Math.cos(d));
const BUOC = 1.5 * M, khoa = (x, y) => Math.round(x) + ',' + Math.round(y);

export class O {   // lưới ô tra nhanh
  constructor(o) { this.o = o; this.m = new Map(); }
  them(x, y, v) { const k = Math.floor(x / this.o) * 100003 + Math.floor(y / this.o), q = this.m.get(k); q ? q.push(v) : this.m.set(k, [v]); }
  *gan(x, y, r) { const o = this.o; for (let i = Math.floor((x - r) / o); i <= Math.floor((x + r) / o); i++) for (let j = Math.floor((y - r) / o); j <= Math.floor((y + r) / o); j++) { const q = this.m.get(i * 100003 + j); if (q) yield* q; } }
}
// gờ : đoạn ngắn ≤ 4 m, [x, y, X, Y, nx, ny] ; (nx, ny) hướng vào hè (hay vào đảo)
function luoiGo(bo) {
  const L = new O(10 * M);
  for (const p of bo) for (let i = 0; i + 3 < p.length; i += 2) {
    const x = p[i], y = p[i + 1], X = p[i + 2], Y = p[i + 3], l = Math.hypot(X - x, Y - y); if (l < 1) continue;
    const n = Math.ceil(l / (4 * M)), dx = (X - x) / l, dy = (Y - y) / l;
    for (let k = 0; k < n; k++) { const a = l * k / n, b = l * (k + 1) / n; L.them(x + dx * (a + b) / 2, y + dy * (a + b) / 2, [x + dx * a, y + dy * a, x + dx * b, y + dy * b, -dy, dx]); }
  }
  return L;
}
// mọi gờ mà tia (x, y) → (dx, dy) gặp trong tầm r : [[khoảng cách, 1 = từ đường vào hè | -1 = từ hè, đảo ra đường], …] từ gần tới xa
function tia(G, x, y, dx, dy, r) {
  const o = [], c = 12 * M;
  const da = new Set();
  for (let t = 0; t <= r + c; t += c) for (const g of G.gan(x + dx * t, y + dy * t, c)) {
    if (da.has(g)) continue; da.add(g);
    const ex = g[2] - g[0], ey = g[3] - g[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-6) continue;
    const a = ((g[0] - x) * ey - (g[1] - y) * ex) / d, s = ((g[0] - x) * dy - (g[1] - y) * dx) / d;
    if (a > 0 && a < r && s > -.01 && s < 1.01) o.push([a, g[4] * dx + g[5] * dy > 0 ? 1 : -1]);
  }
  return o.sort((a, b) => a[0] - b[0]);
}

// ---------- cắt phố ở mép map trường ----------
function catPho(duong, hop) {
  const catDoan = (p, q, [a, b, c, d]) => {   // Liang–Barsky : khoảng t của đoạn p→q nằm trong hộp
    let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
    for (const [P, Q] of [[-dx, p[0] - a], [dx, b - p[0]], [-dy, p[1] - c], [dy, d - p[1]]]) {
      if (P === 0) { if (Q < 0) return null; continue; }
      const r = Q / P; if (P < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return t1 - t0 > 1e-6 ? [t0, t1] : null;
  };
  const manh = [];
  for (const [ten, r, P] of duong) {
    let cur = null; const ket = () => { if (cur && cur.p.length > 1) manh.push(cur); cur = null; };
    for (let i = 0; i + 3 < P.length; i += 2) {
      let doan = [[[P[i], P[i + 1]], [P[i + 2], P[i + 3]], false, false]];
      for (const h of hop) {
        const moi = [];
        for (const [p, q, c0, c1] of doan) {
          const t = catDoan(p, q, h); if (!t) { moi.push([p, q, c0, c1]); continue; }
          const at = s => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
          if (t[0] > 1e-6) moi.push([p, at(t[0]), c0, true]);
          if (t[1] < 1 - 1e-6) moi.push([at(t[1]), q, true, c1]);
        }
        doan = moi;
      }
      for (const [p, q, c0, c1] of doan) {
        if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1) continue;
        if (cur && !c0 && cur.p.at(-1)[0] === p[0] && cur.p.at(-1)[1] === p[1]) cur.p.push(q);
        else { ket(); cur = { ten, r, p: [p, q], cat: [c0, false] }; }
        if (c1) { cur.cat[1] = true; ket(); }
      }
    }
    ket();
  }
  return manh;
}

// ---------- bùng binh ----------
function timVong(bo, G) {   // đảo tròn, đường kính 7 tới 75 m
  const V = [];
  for (const p of bo) {
    const n = p.length / 2; if (n < 8 || Math.hypot(p[0] - p.at(-2), p[1] - p.at(-1)) > 2) continue;
    let A = 0, P = 0, cx = 0, cy = 0; for (let i = 0; i + 3 < p.length; i += 2) { const k = p[i] * p[i + 3] - p[i + 2] * p[i + 1]; A += k / 2; P += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); cx += (p[i] + p[i + 2]) * k; cy += (p[i + 1] + p[i + 3]) * k; }
    if (A <= 0 || 4 * Math.PI * A / (P * P) < .9) continue; const R = Math.sqrt(A / Math.PI); if (R < 3.5 * M || R > 38 * M) continue;   // A > 0 : gờ hướng vào trong = đảo
    cx /= 6 * A; cy /= 6 * A; const ban = [], ngoai = [], N = 72;
    for (let i = 0; i < N; i++) {
      const g = i / N * 2 * Math.PI, dx = Math.cos(g), dy = Math.sin(g), h = tia(G, cx, cy, dx, dy, 100 * M), k = h.findIndex(e => e[1] < 0); if (k < 0) { ban.push(R); continue; }
      ban.push(h[k][0]); const e = h.slice(k + 1).find(e => e[1] > 0); if (e) ngoai.push(e[0] - h[k][0]);
    }
    ngoai.sort((a, b) => a - b); const rong = kep(ngoai[Math.floor(ngoai.length * .3)] ?? 9 * M, 4 * M, 12 * M);
    const rho = g => { const f = ((g / (2 * Math.PI)) % 1 + 1) % 1 * N, i = Math.floor(f), t = f - i; return ban[i % N] * (1 - t) + ban[(i + 1) % N] * t; };
    V.push({ x: cx, y: cy, R, rong, rho });
  }
  return V;
}
function lamVong(manh, V) {
  const bo = new Set(), them = []; let so = 0;
  for (const v of V) {
    const ngoai = q => { const d = Math.hypot(q[0] - v.x, q[1] - v.y); return d - v.rho(Math.atan2(q[1] - v.y, q[0] - v.x)); };
    // mảnh vòng có sẵn trong dữ liệu (chạy ôm đảo) : bỏ, dựng lại cho kín
    for (const m of manh) { if (bo.has(m) || !m.p.every(q => { const d = ngoai(q); return d > -2 * M && d < v.rong + 1.5 * M; })) continue; let g = 0; for (let i = 1; i < m.p.length; i++) g += gocGan(Math.atan2(m.p[i][1] - v.y, m.p[i][0] - v.x) - Math.atan2(m.p[i - 1][1] - v.y, m.p[i - 1][0] - v.x)); if (Math.abs(g) > .3) bo.add(m); }
    const dau = []; for (const m of manh) if (!bo.has(m)) for (const k of [0, 1]) { const q = k ? m.p.at(-1) : m.p[0], d = ngoai(q); if (d > -2 * M && d < v.rong + 9 * M) dau.push({ m, k, g: Math.atan2(q[1] - v.y, q[0] - v.x) }); }
    dau.sort((a, b) => a.g - b.g); if (dau.length < 2) continue;
    const diem = g => { const r = v.rho(g) + v.rong / 2; return [v.x + Math.cos(g) * r, v.y + Math.sin(g) * r]; }, nut = [];
    for (const e of dau) { const c = nut.at(-1); if (!c || (e.g - c.g) * v.R > 3 * M) nut.push({ g: e.g, q: diem(e.g) }); const q = nut.at(-1).q; e.m.p = e.k ? [...e.m.p, q] : [q, ...e.m.p]; }
    if (nut.length < 2) continue; so++;
    nut.forEach((a, i) => { const g1 = nut[(i + 1) % nut.length].g + (i + 1 === nut.length ? 2 * Math.PI : 0), n = Math.max(2, Math.ceil((g1 - a.g) * v.R / (2 * M))), p = [a.q]; for (let j = 1; j < n; j++) p.push(diem(a.g + (g1 - a.g) * j / n)); p.push(nut[(i + 1) % nut.length].q); them.push({ ten: -1, r: v.rong / 2, p, cat: [false, false], vong: v }); });
    v.so = so;
  }
  return [...manh.filter(m => !bo.has(m)), ...them];
}

// rào thấp đặt trên mặt đường (cot.json : rao_mui_ten, rao_tru ; hướng ghi trong dữ liệu là hướng vuông góc với rào) → gờ khép kín, xe phải đi vòng
export function goRao(cot) {
  const R = cot.filter(c => /^rao_/.test(c[0]) && !c.bo).map(([k, x, y, a, b]) => { const l = (k === 'rao_tru' ? 1.46 : 1) * M, r = .25 * M, P = (s, t) => [x - b * s * l + a * t * r, y + a * s * l + b * t * r]; return { x, y, P: [P(-1, 1), P(1, 1), P(1, -1), P(-1, -1)] }; });
  const o = []; while (R.length) { const c = [R.pop()]; for (const e of c) for (let i = R.length - 1; i >= 0; i--) if (Math.hypot(R[i].x - e.x, R[i].y - e.y) < 3.4 * M) c.push(...R.splice(i, 1)); o.push(baoLoi(c.flatMap(e => e.P))); }   // rào liền nhau (hàng, tam giác dẫn hướng) thành một đảo
  return o;
}
function baoLoi(P) { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const nua = Q => { const h = []; for (const p of Q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, h = [...nua(P), ...nua([...P].reverse())]; return [...h, h[0]].flat(); }

// ---------- mạng ----------
// D = { duong, bo, hop, truong : [{ p: [[x, y], …], r, hep, mep: [đầu là mép, cuối là mép] }] } → { chuoi, huong, G, vong }
export function dungMang({ duong = [], bo = [], hop = [], truong = [], rao = [], cam = [], ve = [], dao = [] }) {
  rao = [...rao, ...dao.map(([x, y, r]) => Array.from({ length: 13 }, (_, i) => [x + Math.cos(i * Math.PI / 6) * r, y + Math.sin(i * Math.PI / 6) * r]).flat())];
  const Gh = luoiGo(bo); bo = [...bo, ...rao]; const G = luoiGo(bo), vong = timVong(bo, G); let manh = lamVong(catPho(duong, hop), vong);
  for (const t of truong) manh.push({ ten: -2, r: t.r, p: t.p.map(q => [...q]), cat: [!!t.mep?.[0], !!t.mep?.[1]], truong: true, hep: t.hep, mot: t.mot });
  // nối đường của map trường với đầu phố bị cắt ở mép map (đường đôi : cả hai chiều)
  { const dau = manh.filter(m => !m.truong).flatMap(m => [0, 1].filter(k => m.cat[k]).map(k => ({ m, k, q: k ? m.p.at(-1) : m.p[0] })));
    for (const t of manh.filter(m => m.truong)) for (const k of [0, 1]) { if (!t.cat[k]) continue; const q = k ? t.p.at(-1) : t.p[0], z = k ? t.p.at(-2) : t.p[1], l = Math.hypot(q[0] - z[0], q[1] - z[1]), u = [(q[0] - z[0]) / l, (q[1] - z[1]) / l];
      if (t.mot) { const l = dau.filter(e => !e.noi).map(e => { const dx = e.q[0] - q[0], dy = e.q[1] - q[1], d = Math.hypot(dx, dy), doc = dx * u[0] + dy * u[1]; return { e, ng: Math.abs(dx * u[1] - dy * u[0]), ok: d < 1500 && doc / d > .85 }; }).filter(o => o.ok).sort((a, b) => a.ng - b.ng)[0]; if (l) { l.e.noi = true; t.noi = 1; l.e.m.cat[l.e.k] = false; t.cat[k] = false; const p = [[...q], l.e.q]; manh.push({ ten: l.e.m.ten, r: Math.min(t.r, l.e.m.r), p: k ? p : p.reverse(), cat: [false, false], truong: true, mot: true }); } continue; }   // một chiều : chỉ nối với đầu phố thẳng hàng nhất
      for (const e of dau) { const dx = e.q[0] - q[0], dy = e.q[1] - q[1], d = Math.hypot(dx, dy); if (e.noi || d > 1200 || (d > 150 && (dx * u[0] + dy * u[1]) / d < .85)) continue; e.noi = true; t.noi = 1; e.m.cat[e.k] = false; t.cat[k] = false; manh.push({ ten: e.m.ten, r: Math.min(t.r, e.m.r), p: [e.q, [...q]], cat: [false, false], truong: true, hep: t.hep }); } } }
  // đầu phố nằm sát một phố khác mà không chung nút : nối vào phố ấy
  const dem = () => { const D = new Map(); for (const m of manh) m.p.forEach((q, i) => { const k = khoa(...q); D.set(k, (D.get(k) || 0) + (i && i < m.p.length - 1 ? 2 : 1)); }); return D; };
  let D = dem();
  { const L = new O(60 * M); for (const m of manh) for (let i = 1; i < m.p.length; i++) { const a = m.p[i - 1], b = m.p[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (60 * M)); for (let j = 0; j <= n; j++) L.them(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, { m, a, b }); }
    for (const m of manh) for (const k of [0, 1]) { const q = k ? m.p.at(-1) : m.p[0]; if (m.cat[k] || D.get(khoa(...q)) !== 1) continue; let tot = null, dt = 6 * M;
      for (const s of L.gan(q[0], q[1], 60 * M)) { if (s.m === m || !s.m.p.includes(s.a) || s.m.p[s.m.p.indexOf(s.a) + 1] !== s.b) continue; const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], t = kep(((q[0] - s.a[0]) * dx + (q[1] - s.a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), x = s.a[0] + dx * t, y = s.a[1] + dy * t, d = Math.hypot(x - q[0], y - q[1]); if (d < dt) { dt = d; tot = { s, t, l: Math.hypot(dx, dy), x, y }; } }
      if (!tot) continue; const { s, t, l } = tot; let z = t * l < 2 * M ? s.a : (1 - t) * l < 2 * M ? s.b : null; if (!z) { z = [tot.x, tot.y]; s.m.p.splice(s.m.p.indexOf(s.a) + 1, 0, z); }
      if (khoa(...z) !== khoa(...q)) k ? m.p.push([...z]) : m.p.unshift([...z]); } }
  // mẩu dưới 5 m giữa hai ngã rẽ : gộp hai đầu làm một nút
  { D = dem(); manh = manh.flatMap(m => { if (m.vong) return [m]; const o = []; let i0 = 0; for (let i = 1; i < m.p.length; i++) { const cuoi = i === m.p.length - 1; if (!cuoi && D.get(khoa(...m.p[i])) === 2) continue; o.push({ ...m, p: m.p.slice(i0, i + 1).map(q => [...q]), cat: [i0 === 0 && m.cat[0], cuoi && m.cat[1]] }); i0 = i; } return o; });
    const doi = new Map(), goc = k => { while (doi.has(k)) k = doi.get(k)[2]; return k; };
    manh = manh.filter(m => { let l = 0; for (let i = 1; i < m.p.length; i++) l += Math.hypot(m.p[i][0] - m.p[i - 1][0], m.p[i][1] - m.p[i - 1][1]); const a = goc(khoa(...m.p[0])), b = goc(khoa(...m.p.at(-1))); if (l > 5 * M || m.vong || m.cat[0] || m.cat[1] || a === b || D.get(khoa(...m.p[0])) < 2 || D.get(khoa(...m.p.at(-1))) < 2) return true; const [x, y] = a.split(',').map(Number); doi.set(b, [x, y, a]); return false; });
    if (doi.size) for (const m of manh) for (const q of m.p) { let k = khoa(...q), r = null; while (doi.has(k)) { r = doi.get(k); k = r[2]; } if (r) { q[0] = r[0]; q[1] = r[1]; } } }
  D = dem();
  // chuỗi : gộp mọi mảnh giữa hai ngã rẽ thành một đường liền
  const mep = new Set(manh.flatMap(m => [0, 1].filter(k => m.cat[k]).map(k => khoa(...(k ? m.p.at(-1) : m.p[0])))));
  const nut = new Map(), layNut = q => { const k = khoa(...q); let n = nut.get(k); if (!n) nut.set(k, n = { k, x: q[0], y: q[1], ra: [], vao: [], mep: mep.has(k) }); return n; };
  const doan = []; for (const m of manh) { let i0 = 0; for (let i = 1; i < m.p.length; i++) if (i === m.p.length - 1 || D.get(khoa(...m.p[i])) !== 2) { const p = m.p.slice(i0, i + 1); if (p.length > 2 || Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) > 1) doan.push({ m, p }); i0 = i; } }
  const O2 = new Map(); for (const d of doan) for (const q of [d.p[0], d.p.at(-1)]) { const k = khoa(...q); O2.set(k, [...(O2.get(k) || []), d]); }
  const chuoi = [], da = new Set(), hai = (k, d) => { const e = O2.get(k); return D.get(k) === 2 && !mep.has(k) && e.length === 2 && e[0] !== e[1] && !e[0].m.vong && !e[1].m.vong ? (e[0] === d ? e[1] : e[0]) : null; };
  for (const d0 of doan) {
    if (da.has(d0)) continue; da.add(d0); const ds = [{ d: d0, x: 1 }];
    for (const s of [1, -1]) for (;;) { const e = s > 0 ? ds.at(-1) : ds[0], q = (e.x > 0) === (s > 0) ? e.d.p.at(-1) : e.d.p[0], k = khoa(...q), t = hai(k, e.d); if (!t || da.has(t)) break; da.add(t); const x = (khoa(...t.p[0]) === k) === (s > 0) ? 1 : -1; s > 0 ? ds.push({ d: t, x }) : ds.unshift({ d: t, x }); }
    const P = [], xuoi = []; for (const { d, x } of ds) { const p = x > 0 ? d.p : [...d.p].reverse(); p.forEach((q, i) => { if (i || !P.length) P.push([q[0], q[1], d.m, x]); else P.at(-1)[4] = 1; }); xuoi.push([x, d]); }
    chuoi.push(lamChuoi(P, ds, layNut, chuoi.length));
  }
  { const v = new Set(chuoi.filter(c => c.vong).flatMap(c => [c.a, c.b])); for (let i = chuoi.length - 1; i >= 0; i--) { const c = chuoi[i]; if (!c.vong && c.len < 15 * M && v.has(c.a) && v.has(c.b)) chuoi.splice(i, 1); } }   // mẩu nối tắt hai chỗ của cùng một bùng binh : bỏ, xe đi theo vòng
  motChieu(chuoi, bo);
  // hướng đi : mỗi chuỗi một hoặc hai chiều
  const huong = []; for (const c of chuoi) for (const d of [1, -1]) { if (c.chieu && c.chieu !== d) continue; const h = { i: huong.length, c, d, tu: d > 0 ? c.a : c.b, toi: d > 0 ? c.b : c.a, len: c.len, hep: c.hep, tot: true, lan: new Map() }; c.h[d] = h; h.tu.ra.push(h); h.toi.vao.push(h); huong.push(h); }
  // cấm rẽ từ vòng xuyến ra một phố : cam = [[x, y, tên phố (số trong ten)], …], điểm nằm gần chỗ ra
  for (const [x, y, ten] of cam) for (const h of huong) if (!h.c.vong && h.c.ten === ten && Math.hypot(h.tu.x - x, h.tu.y - y) < 12 * M) h.camVong = true;
  // rẽ phải giữa hai đường cạnh nhau của bùng binh : đi thẳng sang, bám hè, không vào vòng (h.tat = các hướng ấy)
  for (const h of huong) { if (h.c.vong || !h.toi.ra.some(k => k.c.vong)) continue; let n = h.toi, l = 0; h.tat = [];
    for (let v = 0; v < 6 && !h.tat.length; v++) { const a = n.ra.find(k => k.c.vong); if (!a) break; l += a.len; if (l > 75 * M) break; n = a.toi; for (const k of n.ra) if (!k.c.vong && k.c !== h.c && !(k.c.ten === h.c.ten && Math.abs(gocRe(h, k)) > 2.3)) h.tat.push(k); } }
  // hai lối ra sát nhau trong vòng (cung nối dưới 16 m) : ra sớm từ cung trước, khỏi chạy quá rồi ngoặt gấp
  for (const a of huong) if (a.c.vong) { const b = a.toi.ra.find(k => k.c.vong); if (b && b.len < 16 * M) a.som = b.toi.ra.filter(k => !k.c.vong && !k.camVong); }
  // vào vòng mà phải ngoặt gấp ngay một cung ngắn : nhập thẳng vào cung kế tiếp
  for (const h of huong) if (!h.c.vong) { const a = h.toi.ra.find(k => k.c.vong); if (a && a.len < 16 * M && Math.abs(gocRe(h, a)) > .9) { const b = a.toi.ra.find(k => k.c.vong); if (b) h.vaoSau = [a, b]; } }
  // đường rẽ vẽ tay (re_ve_tay.js) : h.ve = hướng ra → { t1, t2, P }
  for (const [a, b, P] of ve) { const gan = (n, e) => Math.hypot(n.x - e[1], n.y - e[2]) < 5 * M, H = huong.filter(h => h.c.ten === a[0] && gan(h.toi, a)), K = huong.filter(k => k.c.ten === b[0] && gan(k.tu, b)); for (const h of H) for (const k of K) if (k.c !== h.c) k.veRa = true, (h.ve ||= new Map()).set(k, { t1: a[3] * M, t2: b[3] * M, P }); }
  // bỏ mọi hướng dẫn vào chỗ không ra được (phố cụt) : khỏi phải quay đầu
  for (let doi = true; doi;) { doi = false; for (const h of huong) if (h.tot && !h.toi.mep && !keTiep(h).length) { h.tot = false; doi = true; } }
  const MG = { chuoi, huong, nut, G, vong: vong.filter(v => v.so), oDo: null, rao, Gh }; datDo(MG, []); return MG;
}
function lamChuoi(P, ds, layNut, i) {
  // rải điểm đều rồi làm mượt tim đường (hai đầu giữ nguyên)
  const L = [0]; for (let j = 1; j < P.length; j++) L.push(L[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
  const len0 = L.at(-1), n = Math.max(3, Math.round(len0 / BUOC) + 1); let X = [], Y = [], R = [], k = 1;
  for (let j = 0; j < n; j++) { const s = len0 * j / (n - 1); while (k < P.length - 1 && L[k] < s) k++; const t = (s - L[k - 1]) / (L[k] - L[k - 1] || 1); X.push(P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t); Y.push(P[k - 1][1] + (P[k][1] - P[k - 1][1]) * t); R.push(P[k][2].r); }
  const muot = (A, r) => A.map((_, j) => { const q = Math.min(r, j, n - 1 - j); let t = 0; for (let e = -q; e <= q; e++) t += A[j + e]; return t / (2 * q + 1); });
  const vg = ds[0].d.m.vong; if (!vg) { X = muot(muot(X, 3), 2); Y = muot(muot(Y, 3), 2); } R = muot(R, 4);
  const S = [0], H = []; for (let j = 1; j < n; j++) S.push(S[j - 1] + Math.hypot(X[j] - X[j - 1], Y[j] - Y[j - 1]));
  for (let j = 0; j < n; j++) { const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1); H.push(Math.atan2(Y[b] - Y[a], X[b] - X[a])); }
  let xuoi = 0; for (const { d, x } of ds) xuoi += x * d.p.length; const ten = new Map(); for (const { d } of ds) ten.set(d.m.ten, (ten.get(d.m.ten) || 0) + d.p.length);
  return { i, n, X, Y, R, S, H, len: S.at(-1), a: layNut(P[0]), b: layNut(P.at(-1)), xuoi: Math.sign(xuoi), ten: [...ten].sort((a, b) => b[1] - a[1])[0][0], vong: vg || null, truong: ds.every(e => e.d.m.truong), lt: ds.some(e => e.d.m.truong) ? P.filter(q => q[2].truong).map(q => q.slice(0, 2)) : null, chieu: vg ? 1 : ds.find(e => e.d.m.mot)?.x || 0, hep: ds.some(e => e.d.m.hep || !e.d.m.vong && 2 * e.d.m.r < 200), h: {}, mt: new Float32Array(n).fill(1e9) };
}
// đường đôi : hai chuỗi cùng tên chạy song song, cách nhau 3 tới 34 m ; đi bên phải nên chiều kia phải nằm bên TRÁI mình
function motChieu(chuoi, bo) {
  const L = new O(12 * M); for (const c of chuoi) if (!c.vong) for (let j = 0; j < c.n; j++) L.them(c.X[j], c.Y[j], [c, j]);
  for (const c of chuoi) {
    if (c.vong || c.ten < 0) continue; let T = 0, P = 0, m = 0; const ganVong = c.len < 90 * M && (c.a.vongNut || c.b.vongNut);
    for (let j = 0; j < c.n; j += 2) {
      const ux = Math.cos(c.H[j]), uy = Math.sin(c.H[j]); let hay = 0, dh = 34 * M; m++;
      for (const [o, k] of L.gan(c.X[j], c.Y[j], 34 * M)) { if (o === c || o.ten !== c.ten) continue; const dx = o.X[k] - c.X[j], dy = o.Y[k] - c.Y[j], doc = dx * ux + dy * uy, ng = -dx * uy + dy * ux; if (Math.abs(doc) > 1.6 * M || Math.abs(ng) < 1.6 * M || Math.abs(ng) > dh) continue; const cs = Math.cos(o.H[k] - c.H[j]); if (Math.abs(cs) < .75) continue; if (cs * o.xuoi * c.xuoi > 0) continue; dh = Math.abs(ng); hay = Math.sign(ng); c.mt[j] = c.mt[Math.min(c.n - 1, j + 1)] = dh; }
      if (hay > 0) T++; else if (hay < 0) P++;
    }
    c.doi = [T / m, P / m]; if (Math.max(T, P) / m > .25) c.chieu = T > P ? 1 : -1;
  }
  // khúc ngắn nối tiếp đường một chiều (chỗ đường đôi nhập vào vòng, chỗ tách nhập) : lấy chiều vẽ của dữ liệu nếu hai đầu đều hợp
  for (let v = 0; v < 3; v++) for (const c of chuoi) {
    if (c.chieu || c.ten < 0 || c.len > 140 * M) continue; const d = c.xuoi, a = d > 0 ? c.a : c.b, b = d > 0 ? c.b : c.a;
    const o = chuoi.filter(e => e !== c && e.ten === c.ten && e.chieu); if (!o.length) continue;
    const vao = o.some(e => (e.chieu > 0 ? e.b : e.a) === a), ra = o.some(e => (e.chieu > 0 ? e.a : e.b) === b); if ((vao || ra) && Math.max(...c.doi) > .15) c.chieu = d;
  }
  // nhánh rẽ phải tách riêng, chạy sát một đảo dẫn hướng nhỏ : một chiều, theo chiều vẽ của dữ liệu
  const D = new O(20 * M); for (const p of bo) { const n = p.length / 2; if (n < 4 || Math.hypot(p[0] - p.at(-2), p[1] - p.at(-1)) > 2) continue; let A = 0; for (let i = 0; i + 3 < p.length; i += 2) A += (p[i] * p[i + 3] - p[i + 2] * p[i + 1]) / 2; if (A < 30 * M * M || A > 1500 * M * M) continue; const P = p; for (let i = 0; i + 3 < p.length; i += 2) { const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), k = Math.ceil(l / (3 * M)); for (let j = 0; j < k; j++) D.them(p[i] + (p[i + 2] - p[i]) * j / k, p[i + 1] + (p[i + 3] - p[i + 1]) * j / k, [p[i] + (p[i + 2] - p[i]) * j / k, p[i + 1] + (p[i + 3] - p[i + 1]) * j / k, P]); } }
  for (const c of chuoi) {
    if (c.chieu || c.ten < 0 || c.len > 140 * M || c.len < 8 * M) continue; let k = 0; for (let j = 0; j < c.n; j++) { for (const [x, y] of D.gan(c.X[j], c.Y[j], 8 * M)) if (Math.hypot(x - c.X[j], y - c.Y[j]) < 7 * M) { k++; break; } }
    if (k / c.n > .4 && [c.a, c.b].some(n => chuoi.some(e => e !== c && e.chieu && (e.a === n || e.b === n)))) c.chieu = c.xuoi, c.nhanh = 1;
  }
}
const hDau = h => h.d > 0 ? h.c.H[Math.min(2, h.c.n - 1)] : h.c.H[Math.max(0, h.c.n - 3)] + Math.PI, hCuoi = h => h.d > 0 ? h.c.H[Math.max(0, h.c.n - 3)] : h.c.H[Math.min(2, h.c.n - 1)] + Math.PI;
// hướng của phố nhìn từ đầu tới chỗ cách 20 m : có phố mà vài mét đầu trong dữ liệu bẻ ngoặt (Đoàn Kết), nhìn gần tưởng là quay đầu
const hXa = h => { let i = h.d > 0 ? 0 : h.c.n - 1; const x = h.c.X[i], y = h.c.Y[i]; while (i + h.d >= 0 && i + h.d < h.c.n && Math.hypot(h.c.X[i] - x, h.c.Y[i] - y) < 20 * M) i += h.d; return Math.atan2(h.c.Y[i] - y, h.c.X[i] - x); };
export const gocRe = (h, k) => gocGan(hDau(k) - hCuoi(h));   // dương = rẽ trái
// các hướng được đi tiếp : không quay đầu, không vòng ngược sang chiều kia của đường đôi qua một khúc nối ngắn
export function keTiep(h, truoc = null) {
  const o = h.toi.ra.filter(k => k.tot && k.c !== h.c && !(k.toi === h.toi && k.len < 12 * M) && !(k.camVong && h.c.vong) && (h.c.vong || k.c.vong || Math.abs(gocRe(h, k)) < 2.55 || k.len > 60 * M && Math.abs(gocGan(hXa(k) - hCuoi(h))) < 1.9) && !(truoc && !h.c.vong && h.len < 38 * M && Math.abs(gocGan(hDau(k) - hCuoi(truoc))) > 2.4));
  if (h.tat) for (const k of h.tat) if (k.tot) o.push(k); if (h.som) for (const k of h.som) if (k.tot) o.push(k);
  if (h.ve) for (const k of h.ve.keys()) if (k.tot && !o.includes(k)) o.push(k);
  // hai nửa đường đôi nối nhau ở cuối dải phân cách : vòng sang nửa kia cũng là quay đầu, chỉ đi khi không còn lối nào khác
  if (h.c.chieu && o.length > 1) { const u = k => k.c.ten === h.c.ten && k.c.chieu && Math.abs(gocGan(hXa(k) - hXa({ c: h.c, d: -h.d }) - Math.PI)) > 2.5; if (o.some(u) && !o.every(u)) for (let i = o.length - 1; i >= 0; i--) if (u(o[i])) o.splice(i, 1); }
  if (h.vaoSau) { const i = o.indexOf(h.vaoSau[0]); if (i >= 0) o[i] = h.vaoSau[1]; }
  if (truoc?.som && h.c.vong) { const e = o.filter(k => !truoc.som.includes(k)); if (e.length) return e; } return o;
}

// ---------- phần lòng đường dành cho một hướng : [a, b] = khoảng lệch phải so với tim, tại từng điểm ----------
export function longDuong(MG, h) {
  if (h.A) return h; const { c, d } = h, n = c.n, X = new Float32Array(n), Y = new Float32Array(n), H = new Float32Array(n), S = new Float32Array(n); let A = new Float32Array(n), B = new Float32Array(n);
  const da = new Uint8Array(n), db = new Uint8Array(n);
  for (let j = 0; j < n; j++) { const i = d > 0 ? j : n - 1 - j; X[j] = c.X[i]; Y[j] = c.Y[i]; H[j] = d > 0 ? c.H[i] : c.H[i] + Math.PI; S[j] = d > 0 ? c.S[i] : c.len - c.S[i]; }
  for (let j = 0; j < n; j++) {
    const i = d > 0 ? j : n - 1 - j, r = c.R[i], rx = Math.sin(H[j]), ry = -Math.cos(H[j]), mt = c.mt[i];
    if (c.vong) { const f = (dx, dy) => { const t = tia(MG.G, X[j], Y[j], dx, dy, r)[0]; return t && t[1] > 0 ? t[0] : r; }; A[j] = -f(-rx, -ry); B[j] = f(rx, ry); da[j] = db[j] = 1; continue; }
    A[j] = NaN; B[j] = NaN; if (c.lt && c.lt.some((q, k) => k && doanGan(c.lt[k - 1], q, X[j], Y[j]) < 2 * M)) { A[j] = c.chieu ? -Math.min(r, mt / 2) : 0; B[j] = r; da[j] = db[j] = 1; continue; }
    const t = tia(MG.G, X[j], Y[j], rx, ry, 16 * M); let a = 0, k = 0, trenDao = false; if (t.length && t[0][1] < 0) { a = t[0][0]; k = 1; trenDao = true; } else if (t.length > 2 && t[0][0] < (c.chieu ? 1.4 : 3.2) * M && t[1][1] < 0 && t[1][0] < 7 * M && t[2][0] - t[1][0] > 2 * M) { a = t[1][0]; k = 2; trenDao = true; } const b = t.slice(k).find(e => e[1] > 0)?.[0];
    if (b && b - a > (trenDao ? 1.2 : .1) * M) { B[j] = b; db[j] = 1; }
    if (trenDao) { A[j] = a; da[j] = 1; } else if (!c.chieu) { A[j] = 0; da[j] = 1; }
    else { const l = tia(MG.G, X[j], Y[j], -rx, -ry, 16 * M).find(e => e[1] > 0)?.[0], o = Math.min(l ?? 1e9, mt / 2); if (o < 1e8) { A[j] = -o; da[j] = 1; } }
  }
  // miệng ngã ba : gờ mở toang, tia đi quá xa → lấy theo hai bên cạnh
  const nan = (Z, co, macDinh) => { const v = []; for (let j = 0; j < n; j++) if (co[j]) v.push(Math.abs(Z[j])); v.sort((a, b) => a - b); const tv = v.length ? v[v.length >> 1] : null; for (let j = 0; j < n; j++) if (co[j] && tv !== null && Math.abs(Z[j]) > Math.max(tv, c.R[0] * .6) + 2 * M) co[j] = 0; let t = -1; for (let j = 0; j < n; j++) if (co[j]) { if (t < 0) for (let i = 0; i < j; i++) Z[i] = Z[j]; else for (let i = t + 1; i < j; i++) Z[i] = Z[t] + (Z[j] - Z[t]) * (i - t) / (j - t); t = j; } if (t < 0) for (let i = 0; i < n; i++) Z[i] = macDinh(i); else for (let i = t + 1; i < n; i++) Z[i] = Z[t]; };
  nan(B, db, i => c.R[d > 0 ? i : n - 1 - i]); nan(A, da, i => c.chieu ? -c.R[d > 0 ? i : n - 1 - i] : 0);
  const loc = (Z, f, r) => Z.map((_, j) => { let m = Z[j]; for (let e = Math.max(0, j - r); e <= Math.min(n - 1, j + r); e++) m = f(m, Z[e]); return m; }), muot = (Z, r) => Z.map((_, j) => { let t = 0, q = 0; for (let e = Math.max(0, j - r); e <= Math.min(n - 1, j + r); e++) { t += Z[e]; q++; } return t / q; });
  B = muot(loc(B, Math.min, 2), 2); A = muot(loc(A, Math.max, 2), 2);
  Object.assign(h, { X, Y, H, S, A, B, n }); return h;
}
const doanGan = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = kep(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); };

// ---------- làn : độ lệch phải của một xe trên hướng h ----------
// xe = { rong (m), oto, ke (0 sát lề … 1 vào trong) }. Xe máy, xe đạp đi làn ngoài cùng sát lề ; ô tô đi giữa làn phải, đường từ ba làn trở lên thì một nửa số ô tô đi làn kế bên.
export function lanXe(MG, h, xe) {
  longDuong(MG, h); const w = xe.rong / 2 * M, n = h.n, o = new Float32Array(n), mg = .35 * M, do_ = vatDo(MG, h);
  for (let j = 0; j < n; j++) {
    const a = h.A[j], b = Math.min(h.B[j], do_ ? do_[j] : 1e9), W = b - a, phai = b - w - mg, trai = a + w + (h.c.chieu || a > 0 ? mg : .1 * M); let l;
    if (xe.oto) { const L = Math.max(1, Math.floor(W / (3 * M))), k = L > 2 && xe.ke < .5 ? 1 : 0; l = b - W / L * (k + .5); }
    else l = phai - xe.ke * Math.min(.4 * W, 1.9 * M);
    o[j] = phai < trai ? (h.c.chieu || a > 0 ? (a + b) / 2 : phai) : kep(l, trai, phai);
  }
  const r = 5; return o.map((_, j) => { let t = 0, q = 0; for (let e = Math.max(0, j - r); e <= Math.min(n - 1, j + r); e++) { t += o[e]; q++; } return t / q; });
}
// ô tô đỗ sát gờ : phần đường bên phải hẹp lại quanh chỗ đỗ, xe tự dạt sang trái rồi trở về
export function datDo(MG, ds) { MG.oDo = new O(20 * M); MG.lanDo = (MG.lanDo || 0) + 1; for (const v of ds || []) MG.oDo.them(v[0], v[1], v);
  for (const p of MG.rao) for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy), n = Math.ceil(l / M); for (let j = 0; j <= n; j++) MG.oDo.them(p[i] + dx * j / n, p[i + 1] + dy * j / n, [p[i] + dx * j / n, p[i + 1] + dy * j / n, dx / l, dy / l, .5, .3, 'rao']); } }
function vatDo(MG, h) {
  if (h.lanDo === MG.lanDo) return h.do_; h.lanDo = MG.lanDo; h.do_ = null; const n = h.n;
  for (let j = 0; j < n; j += 3) for (const v of MG.oDo.gan(h.X[j], h.Y[j], 12 * M)) {
    const dx = v[0] - h.X[j], dy = v[1] - h.Y[j], c = Math.cos(h.H[j]), s = Math.sin(h.H[j]), doc = dx * c + dy * s, ng = dx * s - dy * c; if (Math.abs(doc) > 2.4 * M) continue;
    const g = Math.abs(v[2] * c + v[3] * s); if (v[6] === 'rao' && (g > .5 || Math.max(h.A[j], h.A[Math.max(0, j - 7)], h.A[Math.min(n - 1, j + 7)]) > ng - M)) continue;   // rào dọc theo đường đã tính ở longDuong ; ở đây chỉ rào chắn ngang
    const nua = (g * v[5] + Math.sqrt(Math.max(0, 1 - g * g)) * v[4]) / 2 * M, m = ng - nua - .25 * M; if (ng < h.A[j] + .4 * M || m > h.B[j] || ng - nua > h.B[j]) continue;
    h.do_ ||= new Float32Array(n).fill(1e9); const r = Math.ceil((v[4] / 2 + 6) * M / BUOC); for (let e = Math.max(0, j - r); e <= Math.min(n - 1, j + r); e++) h.do_[e] = Math.min(h.do_[e], Math.max(m, h.A[j] + .8 * M));
  }
  return h.do_;
}

// ---------- đường xe chạy : một dải điểm liền, nối dài dần ----------
// Q = { x, y, h, k, tr, ph, ga, hd } : điểm cách nhau ~1 m ; tr, ph = còn trống bao nhiêu bên trái, bên phải (u, tính từ tâm xe tới mép phần đường của mình) ; ga = 1 trong ngã rẽ ; hd = hướng
const taiLan = (h, o, s) => { const n = h.n; let i = kep(Math.floor(s / h.len * (n - 1)), 0, n - 2); while (i < n - 2 && h.S[i + 1] < s) i++; while (i > 0 && h.S[i] > s) i--; const t = kep((s - h.S[i]) / (h.S[i + 1] - h.S[i] || 1), 0, 1), g = h.H[i] + gocGan(h.H[i + 1] - h.H[i]) * t, l = o[i] + (o[i + 1] - o[i]) * t; return { x: h.X[i] + (h.X[i + 1] - h.X[i]) * t + Math.sin(g) * l, y: h.Y[i] + (h.Y[i + 1] - h.Y[i]) * t - Math.cos(g) * l, g, l, a: h.A[i] + (h.A[i + 1] - h.A[i]) * t, b: h.B[i] + (h.B[i + 1] - h.B[i]) * t }; };
const rongNut = (n, ...tru) => { let r = 0; for (const h of [...n.ra, ...n.vao]) if (!tru.includes(h.c)) r = Math.max(r, h.c.R[h.c.n >> 1]); return r; };
export function ganGo(G, x, y, r) { let hay = null, d = r; for (const g of G.gan(x, y, r + 2 * M)) { const ex = g[2] - g[0], ey = g[3] - g[1], t = kep(((x - g[0]) * ex + (y - g[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1), qx = g[0] + ex * t, qy = g[1] + ey * t, e = Math.hypot(x - qx, y - qy); if (e < d) { d = e; hay = [qx, qy, g[4], g[5], (x - qx) * g[4] + (y - qy) * g[5], e]; } } return hay; }
// rẽ phải bám hè : giữ đều khoảng cách tới gờ bên phải từ đường này sang đường kia
function duongPhai(MG, h, k, xe, oh, ok, sMin) { const a = motPhai(MG, h, k, xe, oh, ok, sMin, 30); if (a.hong < 1) return a; const b = motPhai(MG, h, k, xe, oh, ok, sMin, 12); return b.hong < a.hong ? b : a; }
function motPhai(MG, h, k, xe, oh, ok, sMin, nhin) {
  const w = xe.rong / 2 * M, t0 = h.tat?.includes(k) ? 24 * M : rongNut(h.toi, h.c, k.c) + 7 * M, t1 = Math.min(t0, .45 * (h.len - sMin)), t2 = Math.min(t0, .45 * k.len), p = taiLan(h, oh, h.len - t1), q = taiLan(k, ok, t2), d = Math.hypot(q.x - p.x, q.y - p.y), n = Math.max(8, Math.round(d / M)), e = d * .4, P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, f = t * t * t; P.push([a * p.x + b * (p.x + Math.cos(p.g) * e) + c * (q.x - Math.cos(q.g) * e) + f * q.x, a * p.y + b * (p.y + Math.sin(p.g) * e) + c * (q.y - Math.sin(q.g) * e) + f * q.y]); }
  const g0 = Math.max(w + .5 * M, p.b - p.l), g1 = Math.max(w + .5 * M, q.b - q.l); let R = P;
  const chia = P => { const L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let k = 1; return P.map((c, i) => { if (!i || i === n) return c; const s = L[n] * i / n; while (k < n && L[k] < s) k++; const t = (s - L[k - 1]) / (L[k] - L[k - 1] || 1); return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * t]; }); };
  for (let v = 0; v < 36; v++) {
    R = chia(R); R = R.map((c, i) => { if (!i || i === n) return c; const a = R[Math.max(0, i - 1)], b = R[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, rx = (b[1] - a[1]) / l, ry = -(b[0] - a[0]) / l, t = tia(MG.Gh, c[0], c[1], rx, ry, nhin * M)[0]; if (!t || t[1] < 0) return c; const m = kep(t[0] - (g0 + (g1 - g0) * i / n), -2 * M, 3 * M) * .6 * Math.min(1, i / 5, (n - i) / 5); return [c[0] + rx * m, c[1] + ry * m]; });
    for (let j = 0; j < 6; j++) R = R.map((c, i) => i && i < n ? [(R[i - 1][0] + 2 * c[0] + R[i + 1][0]) / 4, (R[i - 1][1] + 2 * c[1] + R[i + 1][1]) / 4] : c);
  }
  const mg = w + .5 * M; for (let v = 0; v < 24; v++) {   // góc gờ nhô ra : đẩy ra xa cho đủ hở
    const them = v < 18 ? 1.3 * M  : 0; let sua = 0; R = R.map((c, i) => { if (!i || i === n) return c; const g = ganGo(MG.G, c[0], c[1], 5 * M); if (!g || g[4] <= 0 && g[5] >= mg + them) return c; let ux = -g[2], uy = -g[3]; if (g[4] <= 0 && g[5] > 4) { ux = (c[0] - g[0]) / g[5]; uy = (c[1] - g[1]) / g[5]; } sua++; return [g[0] + ux * (mg + them), g[1] + uy * (mg + them)]; });
    if (!sua) break; if (v < 23) for (let j = 0; j < (v < 18 ? 8 : 2); j++) R = R.map((c, i) => i && i < n ? [(R[i - 1][0] + 2 * c[0] + R[i + 1][0]) / 4, (R[i - 1][1] + 2 * c[1] + R[i + 1][1]) / 4] : c);
  }
  R = chia(R); let hong = 0; for (let i = 1; i <= n; i++) { const c = ganGo(MG.G, R[i][0], R[i][1], 2.5 * M); if (c && (c[4] > 0 || c[5] < w * .9)) hong++; if (catGo(MG.G, R[i - 1], R[i])) hong += 9; if (i < n && Math.abs(gocGan(Math.atan2(R[i + 1][1] - R[i][1], R[i + 1][0] - R[i][0]) - Math.atan2(R[i][1] - R[i - 1][1], R[i][0] - R[i - 1][0]))) > .32) hong++; }
  return { P: raiDeu(R), t1, t2, p, q, hong };
}
// đường rẽ vẽ tay : đi qua các điểm đã cho, xe máy lệch nhau chút ít
function duongVe(MG, h, k, xe, oh, ok, sMin, v) {
  const t1 = Math.min(v.t1, .9 * (h.len - sMin)), t2 = Math.min(v.t2, .8 * k.len), p = taiLan(h, oh, h.len - t1), q = taiLan(k, ok, t2), w = xe.rong / 2 * M, mg = w + .5 * M, lech = xe.oto ? 0 : (.5 - xe.ke) * 1.1 * M, D = [[p.x, p.y], ...v.P, [q.x, q.y]], m = D.length;
  const T = D.map((c, i) => { if (!i) return [Math.cos(p.g), Math.sin(p.g)]; if (i === m - 1) return [Math.cos(q.g), Math.sin(q.g)]; const a = D[i - 1], b = D[i + 1], la = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, lb = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, x = (c[0] - a[0]) / la * lb + (b[0] - c[0]) / lb * la, y = (c[1] - a[1]) / la * lb + (b[1] - c[1]) / lb * la, l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
  for (let i = 1; i < m - 1; i++) D[i] = [D[i][0] + T[i][1] * lech, D[i][1] - T[i][0] * lech];
  let P = []; for (let i = 1; i < m; i++) { const a = D[i - 1], b = D[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(d / (.6 * M))), e = d / 3; for (let j = i > 1 ? 1 : 0; j <= n; j++) { const t = j / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, F = t * t * t; P.push([0, 1].map(z => A * a[z] + B * (a[z] + T[i - 1][z] * e) + C * (b[z] - T[i][z] * e) + F * b[z])); } }
  const n = P.length - 1, muot = v => { for (; v > 0; v--) P = P.map((c, i) => i && i < n ? [(P[i - 1][0] + 2 * c[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * c[1] + P[i + 1][1]) / 4] : c); };
  muot(16); for (let v = 0; v < 12; v++) { let sua = 0; for (let i = 1; i < n; i++) { const c = ganGo(MG.G, P[i][0], P[i][1], 5 * M); if (!c || c[4] <= 0 && c[5] >= mg) continue; let ux = -c[2], uy = -c[3]; if (c[4] <= 0 && c[5] > 4) { ux = (P[i][0] - c[0]) / c[5]; uy = (P[i][1] - c[1]) / c[5]; } P[i] = [c[0] + ux * mg, c[1] + uy * mg]; sua++; } if (!sua) break; if (v < 11) muot(4); }
  let hong = 0; for (let i = 1; i <= n; i++) { const c = ganGo(MG.G, P[i][0], P[i][1], 2.5 * M); if (c && (c[4] > 0 || c[5] < w * .8)) hong++; if (catGo(MG.G, P[i - 1], P[i])) hong += 9; }
  return { P: raiDeu(P), t1, t2, p, q, hong };
}
// đường cong từ hướng h (cách cuối t1) sang hướng k (cách đầu t2) ; null nếu phải leo qua gờ
export function duongRe(MG, h, k, xe, oh, ok, sMin = 0) {
  const vt = h.ve?.get(k); if (vt) { const r = duongVe(MG, h, k, xe, oh, ok, sMin, vt); if (r.hong < 1) return r; }
  const tat = h.tat?.includes(k), gr = gocRe(h, k); if (tat || !h.c.vong && !k.c.vong && !h.c.truong && !k.c.truong && gr < -.5 && gr > -2.3) { const r = duongPhai(MG, h, k, xe, oh, ok, sMin); if (tat || r.hong < 1) return r; }
  const g = Math.abs(gocRe(h, k)), rn = rongNut(h.toi, h.c, k.c), vg = h.c.vong || k.c.vong;
  let t0 = h.c.vong && k.c.vong ? 3 * M : g < .3 ? Math.max(7 * M, rn) : vg ? 9 * M : rn + (gocRe(h, k) > 0 ? 2.5 : 3.5) * M;
  const xa = 22 * M, t1 = Math.min(!h.c.vong && k.c.vong && (h.vaoSau || g > .9) ? xa : t0, .45 * (h.len - sMin)), t2 = Math.min(h.som?.includes(k) || h.c.vong && !k.c.vong && g > .9 ? xa : t0, .45 * k.len), p = taiLan(h, oh, h.len - t1), q = taiLan(k, ok, t2);
  const d = Math.hypot(q.x - p.x, q.y - p.y), e = d * (.35 + .1 * Math.min(1, g)), n = Math.max(6, Math.round(d * 1.15 / (.6 * M))); let P = [];
  const x1 = p.x + Math.cos(p.g) * e, y1 = p.y + Math.sin(p.g) * e, x2 = q.x - Math.cos(q.g) * e, y2 = q.y - Math.sin(q.g) * e;
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, f = t * t * t; P.push([a * p.x + b * x1 + c * x2 + f * q.x, a * p.y + b * y1 + c * y2 + f * q.y]); }
  // giữ xa gờ, rồi làm mượt
  const w = xe.rong / 2 * M, mg = w + .5 * M; let hong = 0;
  if (!(h.c.truong && k.c.truong)) {
    const day = f => { let dung = 0; for (let i = 1; i < n; i++) { const c = ganGo(MG.G, P[i][0], P[i][1], 5 * M); if (!c || c[4] < -mg && c[5] >= mg || c[4] <= 0 && c[5] >= mg) continue; let ux = -c[2], uy = -c[3]; if (c[4] <= 0 && c[5] > 4) { ux = (P[i][0] - c[0]) / c[5]; uy = (P[i][1] - c[1]) / c[5]; } P[i][0] += (c[0] + ux * mg - P[i][0]) * f; P[i][1] += (c[1] + uy * mg - P[i][1]) * f; dung++; } return dung; };   // đẩy ra xa gờ : đứng ngoài hè thì theo hướng từ góc gờ ra, lỡ nằm trên hè thì theo pháp tuyến
    for (let v = 0; v < 24 && day(1); v++) for (let j = 0; j < 2; j++) P = P.map((c, i) => i && i < n ? [(P[i - 1][0] + 2 * c[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * c[1] + P[i + 1][1]) / 4] : c);
    day(.8);
    for (let i = 1; i <= n; i++) { const c = ganGo(MG.G, P[i][0], P[i][1], 2.5 * M); if (c && c[4] > -w * .8 && (c[4] > 0 || c[5] < w * .8)) hong++; if (catGo(MG.G, P[i - 1], P[i])) hong += 9; }
  }
  return { P: raiDeu(P), t1, t2, p, q, hong };
}
function raiDeu(P) { const o = [P[0]]; let du = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = M - du; while (s < l) { o.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); s += M; } du = l - (s - M); } if (o.length > 1 && du < .5 * M) o.pop(); o.push(P.at(-1)); return o; }
function catGo(G, p, q) { const dx = q[0] - p[0], dy = q[1] - p[1]; for (const g of G.gan((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 4 * M)) { const ex = g[2] - g[0], ey = g[3] - g[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-6) continue; const a = ((g[0] - p[0]) * ey - (g[1] - p[1]) * ex) / d, s = ((g[0] - p[0]) * dy - (g[1] - p[1]) * dx) / d; if (a >= 0 && a <= 1 && s >= 0 && s <= 1) return true; } return false; }
const lanCua = (MG, h, xe) => { const c = xe.lan; if (c.lanDo !== MG.lanDo) { c.lanDo = MG.lanDo; c.m = new Map(); } let o = c.m.get(h); if (!o) { if (c.m.size > 24) c.m.clear(); c.m.set(h, o = lanXe(MG, h, xe)); } return o; };
export function moDuong(MG, xe, h, s) { xe.lan = { m: new Map() }; xe.Q = []; xe.hC = h; xe.sC = s; xe.hT = null; xe.hD = null; xe.het = false; noiDai(MG, xe); }
// chọn ngả rẽ : ưu tiên đi thẳng ; trong bùng binh gặp lối ra thì thường ra, nhưng không ra lại đúng đường vừa vào
export function chonRe(MG, xe, h, ngau = Math.random) {
  let ds = keTiep(h, xe.hT).filter(k => !(k.hep && xe.oto)); if (!ds.length) return null; const oh = lanCua(MG, h, xe);
  if (h.c.vong) { const vao = xe.vao; const kq = ds.filter(k => !(vao && !k.c.vong && (k.c === vao.c || k.c.ten === vao.c.ten && Math.abs(gocGan(hDau(k) - hCuoi(vao))) > 2.3))); if (kq.length) ds = kq; if (vao?.tatOk?.[xe.kieu]) { const kq = ds.filter(k => !vao.tat.includes(k)); if (kq.length) ds = kq; } }
  // không quay đầu qua nhiều khúc nối ngắn liền nhau (khe dải phân cách) : so hướng với mọi đoạn dài hơn 15 m vừa đi trong 45 m
  const D = [...(xe.hD || []).map(e => ({ h: e.h, d: e.d + h.len })), { h, d: 0 }].filter(e => e.d < 45 * M), nguoc = (k, d) => !k.c.vong && D.some(e => e.h.len > 15 * M && !e.h.c.vong && e.d + d < 45 * M && Math.abs(gocGan(hDau(k) - hCuoi(e.h))) > 2.4 && Math.abs(gocGan(hXa(k) - hCuoi(e.h))) > 1.9);
  if (!h.c.vong && !D.some(e => e.h.c.vong)) { const kq = ds.filter(k => !nguoc(k, 0) && (k.c.vong || k.len >= 38 * M || keTiep(k, h).some(e => !(e.hep && xe.oto) && !nguoc(e, k.len)))); if (kq.length) ds = kq; }
  const nang = k => h.tat?.includes(k) ? 1 : h.tat ? 2.5 : h.c.vong ? (k.c.vong ? 1 : (xe.quaRa || 0) > 3 ? 9 : 1.1) : Math.abs(gocRe(h, k)) < .5 ? 3 : 1;
  ds = ds.map(k => [k, nang(k) * (-Math.log(1 - ngau() * .999999)) ** -1]).sort((a, b) => b[1] - a[1]).map(e => e[0]); let tam = null;   // rút thăm có trọng số, rồi thử lần lượt
  for (const k of ds) { const sau = k.toi.mep || keTiep(k, h).some(e => !(e.hep && xe.oto)); if (!sau) continue; const r = duongRe(MG, h, k, xe, oh, lanCua(MG, k, xe), xe.sC); if (r.hong < 1 && !(gatNhat(r.P, xe.oto ? 1 / 3.5 : 1 / 2.4) && (r.hong = 1))) { if (h.tat?.includes(k)) (h.tatOk ||= {})[xe.kieu] = 1; return { k, r }; } if (r.hong < 9 && (!tam || r.hong < tam.r.hong)) tam = { k, r }; }
  return tam;
}
// chỗ cua gắt hơn kM (1/m), đo trên 2 m : mảng đánh dấu cả 7 m hai bên ; null nếu không có
export function gatNhat(X, kM) { const n = X.length; let o = null; for (let i = 2; i < n - 2; i++) { const a = X[i - 2], b = X[i], c = X[i + 2], l = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2 / M; if (l < .05) continue; const g = Math.abs(gocGan(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]))) / l; if (g > kM) { o ||= new Uint8Array(n); o.fill(1, Math.max(0, i - 7), Math.min(n, i + 8)); } } return o; }
// chia lại đường từ điểm i0 thành các điểm cách đều gần 1 m (bỏ chỗ điểm dồn cục, đi lùi) ; có cách đều thì đường cong B-spline mới có đạo hàm bậc hai liên tục theo quãng đường
function chiaDeu(Q, i0) {
  const A = [Q[i0]]; let bo = 0; for (let i = i0 + 1; i < Q.length; i++) { const a = A.at(-1), q = Q[i], z = A.length > 1 ? A.at(-2) : Q[i0 - 1], cuoi = i === Q.length - 1;
    if (z && bo < 25 && !cuoi && (q.x - a.x) * (a.x - z.x) + (q.y - a.y) * (a.y - z.y) < 0) { bo++; continue; } if (Math.hypot(q.x - a.x, q.y - a.y) > .3 * M) { A.push(q); bo = 0; } else if (cuoi && A.length > 1) A[A.length - 1] = q; } if (A.length < 3) return;
  const S = [0]; for (let i = 1; i < A.length; i++) S.push(S[i - 1] + Math.hypot(A[i].x - A[i - 1].x, A[i].y - A[i - 1].y)); const n = Math.max(2, Math.round(S.at(-1) / M)), o = [];
  for (let k = 0, i = 0; k <= n; k++) { const s = S.at(-1) * k / n; while (i < A.length - 2 && S[i + 1] < s) i++; const a = A[i], b = A[i + 1], u = (s - S[i]) / (S[i + 1] - S[i]), g = u < .5 ? a : b; o.push({ ...g, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tr: Math.min(a.tr, b.tr), ph: Math.min(a.ph, b.ph) }); }
  o[0].s = Q[i0].s; Q.length = i0; Q.push(...o);
}
export function noiDai(MG, xe, ngau) {
  if (xe.het) return false; const h = xe.hC, oh = lanCua(MG, h, xe), mep = h.toi.mep, t = mep ? null : chonRe(MG, xe, h, ngau); if (!t && !mep) { xe.het = true; xe.tac = true; }
  const xe0 = xe.sC, them = [], s1 = t ? h.len - t.r.t1 : h.len, n = Math.max(1, Math.round((s1 - xe.sC) / M)), w = xe.rong / 2 * M;
  for (let i = 0; i < n + (t ? 0 : 1); i++) { const s = xe.sC + (s1 - xe.sC) * i / n, q = taiLan(h, oh, s); them.push({ x: q.x, y: q.y, tr: q.l - q.a - w, ph: q.b - q.l - w, hai: !h.c.chieu && q.a < 1, ga: 0, hd: h }); }
  if (t) { const { P, p, q } = t.r; P.slice(0, -1).forEach((e, i) => { const f = i / (P.length - 1); let tr = (p.l - p.a) * (1 - f) + (q.l - q.a) * f - w, ph = (p.b - p.l) * (1 - f) + (q.b - q.l) * f - w; const c = ganGo(MG.G, e[0], e[1], 5 * M); if (c) { const i0 = Math.max(0, i - 1), dx = P[i + 1][0] - P[i0][0], dy = P[i + 1][1] - P[i0][1], ben = dx * (c[1] - e[1]) - dy * (c[0] - e[0]); if (ben < 0) ph = Math.min(ph, c[5] - w); else tr = Math.min(tr, c[5] - w); } them.push({ x: e[0], y: e[1], tr, ph, hai: false, ga: 1, hd: f < .5 ? h : t.k }); });
    if (!h.c.vong && t.k.c.vong) { xe.vao = h; xe.quaRa = 0; } else if (h.c.vong && t.k.c.vong) xe.quaRa = (xe.quaRa || 0) + 1; else if (!t.k.c.vong) xe.vao = null; xe.hD = [...(xe.hD || []).map(e => ({ h: e.h, d: e.d + h.len })), { h, d: 0 }].filter(e => e.d < 45 * M); xe.hT = h; xe.hC = t.k; xe.sC = t.r.t2; } else xe.het = true;
  const Q = xe.Q, dau = !Q.length; let d0 = Math.max(0, Q.length - 3);
  // hai ngã rẽ sát nhau, ngược chiều nhau (Cựu Khê → Thanh Niên → Đoàn Kết) : không đủ chỗ rẽ hai lần, xe từng quay một vòng giữa ngã tư ; đi một đường cong liền từ phố này sang phố kia
  if (t && !h.c.vong && !t.k.c.vong && h.len < 15 * M && Q.length && Q.at(-1).ga) {
    let a = Q.length - 1; while (a > 0 && Q[a - 1].ga) a--; const A = Q[a], a0 = Q[a - 1], P = t.r.P, B = P.at(-1), b0 = P.at(-2);
    if (a0 && a > (xe.i || 0) + 4) { const ha = Math.atan2(A.y - a0.y, A.x - a0.x), hb = Math.atan2(B[1] - b0[1], B[0] - b0[0]), l = Math.hypot(B[0] - A.x, B[1] - A.y);
      if (Math.abs(gocGan(hb - ha)) < 2 && l > 6 * M) { const n = Math.round(l / M), hq = Q[a].hd, C = []; for (let i = 0; i < n; i++) { const u = i / n, h0 = (1 + 2 * u) * (1 - u) ** 2, h1 = u * (1 - u) ** 2 * l, h2 = u * u * (3 - 2 * u), h3 = u * u * (u - 1) * l; C.push({ x: h0 * A.x + h1 * Math.cos(ha) + h2 * B[0] + h3 * Math.cos(hb), y: h0 * A.y + h1 * Math.sin(ha) + h2 * B[1] + h3 * Math.sin(hb), tr: .3 * M, ph: .3 * M, hai: false, ga: 1, hd: u < .5 ? hq : t.k }); } Q.length = a; d0 = Math.max(0, a - 3); them.length = 0; them.push(...C); } }
  }
  Q.push(...them);
  // làm mượt chỗ nối, tính hướng, độ cong, quãng đường
  for (let v = 0; v < 2; v++) for (let i = Math.max(1, d0); i + 1 < Q.length; i++) { Q[i].x = (Q[i - 1].x + 2 * Q[i].x + Q[i + 1].x) / 4; Q[i].y = (Q[i - 1].y + 2 * Q[i].y + Q[i + 1].y) / 4; }
  if (Q.length > 3) {   // vào, ra, chạy trong bùng binh : cua rộng tay, không gãy khúc ; ngã rẽ nào cũng nới cho tới khi bán kính đủ lớn
    const i0 = dau ? 1 : Math.max(1, (xe.i || 0) + 8, d0 - (h.c.vong || t?.k.c.vong ? 30 : 14)); chiaDeu(Q, i0 - 1); const i1 = Q.length - 1; let X = Q.slice(i0 - 1).map(q => [q.x, q.y]); const m = X.length - 1, vong = h.c.vong || t?.k.c.vong;
    const muot = (v, co) => { for (; v > 0; v--) X = X.map((c, i) => i && i < m && (!co || co[i]) ? [(X[i - 1][0] + 2 * c[0] + X[i + 1][0]) / 4, (X[i - 1][1] + 2 * c[1] + X[i + 1][1]) / 4] : c); };
    // làm mượt không co đường vào trong (Taubin) : giữ bán kính vòng, không gãy ở chỗ nối hai đoạn ; trước đây mỗi chỗ nối trong bùng binh gắt gấp ba, xe nghiêng nhấp nhô
    const em = (v, mu) => { let A = new Float64Array(m + 1), B = new Float64Array(m + 1), A2 = new Float64Array(m + 1), B2 = new Float64Array(m + 1); X.forEach((c, i) => { A[i] = A2[i] = c[0]; B[i] = B2[i] = c[1]; });
      for (; v > 0; v--) for (const l of [.5, mu]) { for (let i = 1; i < m; i++) { A2[i] = A[i] + l * ((A[i - 1] + A[i + 1]) / 2 - A[i]); B2[i] = B[i] + l * ((B[i - 1] + B[i + 1]) / 2 - B[i]); } [A, A2, B, B2] = [A2, A, B2, B]; } X = X.map((c, i) => [A[i], B[i]]); };
    const day = () => { let sua = 0; for (let i = 1; i < m; i++) { const c = ganGo(MG.G, X[i][0], X[i][1], 5 * M); if (!c || c[5] >= w + .45 * M && c[4] <= 0) continue; const e = w + .5 * M; X[i] = [c[0] - c[2] * e, c[1] - c[3] * e]; sua++; } return sua; };
    if (vong) { em(400, -.504); for (let v = 0; v < 6 && day(); v++) muot(1); }
    const kM = 1 / (xe.oto ? 5.2 : 3.8); for (let v = 0; v < 14; v++) { const k = gatNhat(X, kM); if (!k) break; muot(10, k); if (v < 12) for (let e = 0; e < 3 && day(); e++) muot(1, k); }
    const gap = () => { for (let i = 1; i < m; i++) { const a = X[i - 1], b = X[i], c = X[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .6 * M || l > 1.5 * M || (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) < .5 * l * l) return true; } return false; };   // đường bị gấp khúc, dồn điểm
    // chia lại cho đều lần cuối (nới khúc cua làm các điểm dồn vào nhau)
    { const S = [0]; for (let i = 1; i <= m; i++) S.push(S[i - 1] + Math.hypot(X[i][0] - X[i - 1][0], X[i][1] - X[i - 1][1])); const Y = [X[0]]; for (let k = 1, i = 0; k < m; k++) { const s = S[m] * k / m; while (i < m - 1 && S[i + 1] < s) i++; const u = (s - S[i]) / (S[i + 1] - S[i] || 1); Y.push([X[i][0] + (X[i + 1][0] - X[i][0]) * u, X[i][1] + (X[i + 1][1] - X[i][1]) * u]); } Y.push(X[m]); X = Y; }
    if (vong) em(200, -.504); else em(40, -.506); for (let v = 0; v < 4; v++) { const cu = X; X = X.slice(); if (!day()) break; em(vong ? 60 : 25, -.506); if (gap() || !gatNhat(cu, kM) && gatNhat(X, kM * 1.1)) { X = cu; break; } }   // chạm mép hè thì đẩy ra rồi làm trơn lại ; bước cuối luôn là làm trơn
      // xoá gợn nhỏ còn lại, nếu không xe lắc tay lái trong khúc cua
    for (let i = i0; i < i1; i++) { Q[i].x = X[i - i0 + 1][0]; Q[i].y = X[i - i0 + 1][1]; }
  }
  for (let i = Math.max(0, d0 - 32); i < Q.length; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)]; Q[i].h = Math.atan2(b.y - a.y, b.x - a.x); Q[i].s = i ? Q[i - 1].s + Math.hypot(Q[i].x - Q[i - 1].x, Q[i].y - Q[i - 1].y) : Q[0].s ?? 0; }
  for (let i = Math.max(0, d0 - 34); i < Q.length; i++) { const a = Q[Math.max(0, i - 2)], b = Q[Math.min(Q.length - 1, i + 2)]; Q[i].k = b.s - a.s > 1 ? gocGan(b.h - a.h) / (b.s - a.s) : 0; }
  return true;
}
