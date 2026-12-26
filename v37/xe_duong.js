// Lưới đường cho xe chạy trên các phố của thành phố (anh LE : xe chạy trên mọi phố).
// Đọc thẳng tp/thanh_pho.json (mục duong : [tên, nửa bề rộng (u), đường gấp khúc Hammer x,y]) : phố sửa thì đường xe cũng theo.
// Trả về nút (toạ độ Three : x, z = -y) và cạnh thẳng. Phần nằm trong map trường (hop, toạ độ Hammer [x0, x1, y0, y1]) bỏ đi :
// trong map trường xe vẫn chạy theo lưới đường vẽ tay của xe.js.
export function luoiPho(J, hop, { dung = 50, ngan = 150 } = {}) {
  // 1. cắt bỏ phần trong các hộp
  const trongHop = (x, y) => hop.some(([a, b, c, d]) => x > a && x < b && y > c && y < d);
  const catDoan = (p, q, [a, b, c, d]) => {   // Liang–Barsky : khoảng t của đoạn p→q nằm trong hộp, hoặc null
    let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
    for (const [P, Q] of [[-dx, p[0] - a], [dx, b - p[0]], [-dy, p[1] - c], [dy, d - p[1]]]) {
      if (P === 0) { if (Q < 0) return null; continue; }
      const r = Q / P; if (P < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return t1 - t0 > 1e-6 ? [t0, t1] : null;
  };
  const manh = [];   // { r, p: [[x, y], …], cat: [đầu bị cắt, cuối bị cắt] }
  for (const [, r, P] of J.duong) {
    let cur = null;
    const ket = () => { if (cur && cur.p.length > 1) manh.push(cur); cur = null; };
    for (let i = 0; i + 3 < P.length; i += 2) {
      let doan = [[[P[i], P[i + 1]], [P[i + 2], P[i + 3]], false, false]];
      for (const h of hop) {
        const moi = [];
        for (const [p, q, c0, c1] of doan) {
          const t = catDoan(p, q, h);
          if (!t) { moi.push([p, q, c0, c1]); continue; }
          const at = s => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
          if (t[0] > 1e-6) moi.push([p, at(t[0]), c0, true]);
          if (t[1] < 1 - 1e-6) moi.push([at(t[1]), q, true, c1]);
        }
        doan = moi;
      }
      for (const [p, q, c0, c1] of doan) {
        if (cur && !c0 && cur.p[cur.p.length - 1][0] === p[0] && cur.p[cur.p.length - 1][1] === p[1]) cur.p.push(q);
        else { ket(); cur = { r, p: [p, q], cat: [c0, false] }; }
        if (c1) { cur.cat[1] = true; ket(); }
      }
    }
    ket();
  }
  // 2. nút : hai đầu mỗi mảnh + điểm dùng chung giữa nhiều phố (ngã ba, ngã tư)
  const key = p => Math.round(p[0]) + ',' + Math.round(p[1]);
  const dem = new Map();
  for (const m of manh) for (const k of new Set(m.p.map(key))) dem.set(k, (dem.get(k) || 0) + 1);
  const nut = new Map();   // key → { p: [x, y], cat }
  const layNut = (p, cat) => { const k = key(p); let n = nut.get(k); if (!n) nut.set(k, n = { k, p, cat: false, ra: 0 }); if (cat) n.cat = true; return n; };
  const canh = [];
  // đơn giản hoá đoạn giữa hai nút : Douglas–Peucker (lệch ≤ dung) rồi gộp điểm quá gần (< ngan)
  const dp = (pts, a, b, out) => {
    let m = -1, im = -1; const [x0, y0] = pts[a], [x1, y1] = pts[b], L = Math.hypot(x1 - x0, y1 - y0) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((x1 - x0) * (y0 - pts[i][1]) - (x0 - pts[i][0]) * (y1 - y0)) / L; if (d > m) { m = d; im = i; } }
    if (m > dung) { dp(pts, a, im, out); out.push(pts[im]); dp(pts, im, b, out); }
  };
  for (const m of manh) {
    const n = m.p.length; let dau = 0;
    for (let i = 1; i < n; i++) {
      const cuoi = i === n - 1;
      if (!cuoi && (dem.get(key(m.p[i])) || 0) < 2) continue;
      const giua = []; dp(m.p, dau, i, giua);
      const day = [m.p[dau], ...giua, m.p[i]], gon = [day[0]];
      for (let j = 1; j < day.length - 1; j++) { const t = gon[gon.length - 1]; if (Math.hypot(day[j][0] - t[0], day[j][1] - t[1]) >= ngan && Math.hypot(day[j][0] - day[day.length - 1][0], day[j][1] - day[day.length - 1][1]) >= ngan) gon.push(day[j]); }
      gon.push(day[day.length - 1]);
      let A = layNut(gon[0], dau === 0 && m.cat[0]);
      for (let j = 1; j < gon.length; j++) {
        const B = layNut(gon[j], j === gon.length - 1 && cuoi && m.cat[1]);
        if (A !== B && Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1]) > 1) { canh.push([A, B, 2 * m.r]); A.ra++; B.ra++; }
        A = B;
      }
      dau = i;
    }
  }
  // 3. loại nút : 'b' = đầu bị cắt (vào map trường hoặc mép thành phố), 'c' = ngõ cụt (quay đầu)
  const [bx0, by0, bx1, by1] = J.bien;
  for (const n of nut.values()) n.t = n.cat ? 'b' : n.ra === 1 ? (n.p[0] < bx0 + 2000 || n.p[0] > bx1 - 2000 || n.p[1] < by0 + 2000 || n.p[1] > by1 - 2000 ? 'b' : 'c') : '';
  return { nut: [...nut.values()].filter(n => n.ra > 0).map(n => ({ k: 'p' + n.k, x: n.p[0], z: -n.p[1], t: n.t })), canh: canh.map(([a, b, w]) => ['p' + a.k, 'p' + b.k, w]) };
}
