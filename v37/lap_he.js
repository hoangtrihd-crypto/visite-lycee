// Dải đất trống giữa vỉa hè và mặt nhà : lát nốt cho tới chân nhà (anh LE 30/12/2026 : đồ đạc bày ở đó trông như nằm dưới lòng đường).
// lapHe() ghi V.lap = [[kiểu gạch, góc, tam giác]] cùng loại gạch với hè ngay trước nhà ; via_he.js vẽ thấp hơn hè một chút nên chỗ chồng nhau không thấy.
const T = 39.37, O = 10 * T;
// tra điểm trong các tam giác phẳng, theo ô ; mỗi nhóm [tam giác, nhãn] ; trả nhãn hoặc null
const nhom = ds => { const m = new Map(), t = [], n = []; for (const [p, nhan] of ds) for (let i = 0; i + 5 < p.length; i += 6) { const x0 = Math.min(p[i], p[i + 2], p[i + 4]), x1 = Math.max(p[i], p[i + 2], p[i + 4]), y0 = Math.min(p[i + 1], p[i + 3], p[i + 5]), y1 = Math.max(p[i + 1], p[i + 3], p[i + 5]); if ((x1 - x0) * (y1 - y0) > 4e4 * O * O) continue;
    const k = t.length; t.push(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5]); n.push(nhan); for (let a = Math.floor(x0 / O); a <= Math.floor(x1 / O); a++) for (let b = Math.floor(y0 / O); b <= Math.floor(y1 / O); b++) { const q = m.get(a * 100003 + b); q ? q.push(k) : m.set(a * 100003 + b, [k]); } }
  return (x, y) => { const q = m.get(Math.floor(x / O) * 100003 + Math.floor(y / O)); if (q) for (const k of q) { const u = (t[k + 2] - t[k]) * (y - t[k + 1]) - (t[k + 3] - t[k + 1]) * (x - t[k]), v = (t[k + 4] - t[k + 2]) * (y - t[k + 3]) - (t[k + 5] - t[k + 3]) * (x - t[k + 2]), w = (t[k] - t[k + 4]) * (y - t[k + 5]) - (t[k + 1] - t[k + 5]) * (x - t[k + 4]); if (u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0) return n[k / 6]; } return null; }; };
const HE_ = ['he', 0];
// he(x, y) : có hè (cả phần lát thêm) ; duoi(x, y) : nằm dưới lòng đường
export function longDuong(V) {
  const D = nhom([[V.duong, 1], ...(V.nhua || []).map(q => [q[2], 1])]), H = nhom([...Object.values(V.he || {}).map(t => [t, HE_]), ...(V.lat || []).map(q => [q[2], [q[0], q[1]]]), ...(V.xam || []).map(q => [q[1], ['xam', q[0]]]), ...(V.dao ? [[V.dao.vien || [], 1], [V.dao.co || [], 1]] : [])]), G = V.lap?.length ? nhom(V.lap.map(q => [q[2], 1])) : () => null;
  return { loai: H, he: (x, y) => !!H(x, y) || !!G(x, y), duoi: (x, y) => !!D(x, y) && !H(x, y) };
}
const XA = 8.5;       // chỉ lát khi hè cách mặt nhà dưới mức này (m)
export function lapHe(V, nha) {
  const { loai, duoi } = longDuong(V), kho = new Map(); V.lapKhoi = [];
  // từ mặt nhà đi ra : gặp hè thì trả [khoảng cách m, loại gạch] ; gặp lòng đường trước thì thôi
  const ra = (x, y, r) => { for (let o = .02; o < XA; o += .2) { const X = x + r[0] * o * T, Y = y + r[1] * o * T, k = loai(X, Y); if (k && k !== 1) return [o, k]; if (k === 1 || duoi(X, Y)) return null; } return null; };
  for (const e of nha) { const { a, u, r, cong } = e.K, w = e.w, f = cong?.[0].map(([x, y]) => [x, -y]), n = f ? Math.max(2, Math.round(w / 2)) : Math.max(1, Math.round(w / 5)), P = [];
    for (let i = 0; i <= n; i++) { let p; if (f) p = f[Math.round(i * (f.length - 1) / n)]; else { const s = i === 0 ? -.35 : i === n ? w + .35 : w * i / n; p = [a[0] + u[0] * s * T, a[1] + u[1] * s * T]; }
      let R = r; if (f) { const q0 = f[Math.max(0, Math.round(i * (f.length - 1) / n) - 1)], q1 = f[Math.min(f.length - 1, Math.round(i * (f.length - 1) / n) + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1; R = [(q1[1] - q0[1]) / l, (q0[0] - q1[0]) / l]; }
      P.push([p, R, ra(...p, R)]); }
    for (let i = 0; i < n; i++) { let [p, R, d] = P[i], [q, S, g] = P[i + 1]; if (!d && !g) continue; if (Math.max(d?.[0] || 0, g?.[0] || 0) < .1) continue;
      const k = (d || g)[1], b = .25, A = d ? d[0] : g[0], B = g ? g[0] : d[0]; if (Math.abs(A - B) > 3) continue;
      const at = (c, N, o) => [Math.round((c[0] + N[0] * o * T) * 10) / 10, Math.round((c[1] + N[1] * o * T) * 10) / 10], Q = [at(p, R, -.3), at(p, R, A + b), at(q, S, B + b), at(q, S, -.3)];
      if ([.3, .6, .9].some(t => duoi((Q[1][0] * t + Q[0][0] * (1 - t) + Q[2][0] * t + Q[3][0] * (1 - t)) / 2, (Q[1][1] * t + Q[0][1] * (1 - t) + Q[2][1] * t + Q[3][1] * (1 - t)) / 2))) continue;
      if (Q.reduce((t, [x, y], j) => t + x * Q[(j + 1) % 4][1] - Q[(j + 1) % 4][0] * y, 0) < 0) Q.reverse();      // mặt ngửa lên trời
      const key = k.join() + ',' + Math.floor(p[0] / 6000) + ',' + Math.floor(p[1] / 6000); let G = kho.get(key); if (!G) kho.set(key, G = [k[0], k[1], []]); for (const j of [0, 1, 2, 0, 2, 3]) G[2].push(...Q[j]); V.lapKhoi.push(Q); } }
  V.lap = [...kho.values()];
}
