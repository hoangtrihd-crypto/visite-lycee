// Bản /v38/ : dãy nhà, hè, mép công viên của map trường dịch ngang theo đường Thanh Niên chạy đúng hướng thật (anh LE 30/12/2026 : đường không lượn).
// Bảng do outils/thanh_pho/nan_truong.py làm ra (tp/truoc_cong.json, khoá nan). Mọi toạ độ đặt tay quanh trường vẫn ghi theo chỗ CŨ của map, rồi qua nx khi dựng. Trường (y -836 … 1250) đứng yên.
let B = null, Q = [];
export const dat = b => { B = b; Q = b.m; };
export const trong = (x, y) => !!B && x > 480 && x < 2350 && y >= B.y0 && y <= B.y0 + B.dy * (Q.length - 1);
const khuc = ([A, C], x) => { const n = A.length - 1; if (x >= A[n]) return x; let i = 0; while (x > A[i + 1]) i++; return C[i] + (C[i + 1] - C[i]) * (x - A[i]) / (A[i + 1] - A[i]); };
export function nx(x, y) { if (!trong(x, y)) return x; const k = Math.min((y - B.y0) / B.dy, Q.length - 1.001), i = Math.floor(k), t = k - i; return khuc(Q[i], x) * (1 - t) + khuc(Q[i + 1], x) * t; }
// P : toạ độ three (x, z cao, -y) của một nhóm map, U : uv ; mặt nằm ngang thì ảnh nền không bị giãn theo
export function nanTam(P, U, i) {      // một tam giác, đỉnh bắt đầu ở i ; sửa tại chỗ
  const x = [P[i * 3], P[i * 3 + 3], P[i * 3 + 6]]; if (!B || Math.max(...x) <= 480 || Math.min(...x) >= 2350) return;
  const y = [-P[i * 3 + 2], -P[i * 3 + 5], -P[i * 3 + 8]], h = [P[i * 3 + 1], P[i * 3 + 4], P[i * 3 + 7]], d = x.map((v, j) => nx(v, y[j]) - v); if (d.every(v => Math.abs(v) < .01)) return;
  if (U && Math.max(...h) - Math.min(...h) < 2) { const a = x[1] - x[0], b = y[1] - y[0], c = x[2] - x[0], e = y[2] - y[0], D = a * e - b * c; if (Math.abs(D) > 1) for (let k = 0; k < 2; k++) { const u = [0, 1, 2].map(j => U[(i + j) * 2 + k]), g = ((u[1] - u[0]) * e - (u[2] - u[0]) * b) / D; for (let j = 0; j < 3; j++) U[(i + j) * 2 + k] += g * d[j]; } }
  for (let j = 0; j < 3; j++) P[(i + j) * 3] += d[j];
}
// khối va chạm [mins, maxs, các mặt [nx, ny, nz, d]] → các khối đã dịch, khối dài theo phố thì cắt khúc ; null : không đổi
export function nanKhoi(lo, hi, mat) {
  if (!B || hi[0] <= 480 || lo[0] >= 2350 || hi[1] <= B.y0 || lo[1] >= B.y0 + B.dy * (Q.length - 1)) return null;
  const lech = (x, y) => nx(x, y) - x, n = Math.max(1, Math.ceil((hi[1] - lo[1]) / 330)), y = i => lo[1] + (hi[1] - lo[1]) * i / n;
  let max = 0; for (let i = 0; i <= n; i++) for (const x of [lo[0], hi[0], (lo[0] + hi[0]) / 2]) max = Math.max(max, Math.abs(lech(x, y(i)))); if (max < .3) return null;
  const mot = (y0, y1, them) => { const yg = (y0 + y1) / 2, a = lech(lo[0], yg), b = lech(hi[0], yg), g = lech((lo[0] + hi[0]) / 2, yg); return [[lo[0] + Math.min(a, b, g), y0, lo[2]], [hi[0] + Math.max(a, b, g), y1, hi[2]], [...mat.map(([p, q, r, d]) => [p, q, r, d + p * (p > .9 ? b : p < -.9 ? a : g)]), ...them]]; };
  return n === 1 ? [mot(lo[1], hi[1], [])] : Array.from({ length: n }, (_, i) => mot(y(i), y(i + 1), [[0, 1, 0, y(i + 1)], [0, -1, 0, -y(i)]]));
}
