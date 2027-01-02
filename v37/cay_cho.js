// Chỗ đứng của cây phố (LE, 30/12/2026) : không cây nào mọc giữa lòng đường, không cây nào chắn cổng.
// Chạy một lần khi tải, sau khi mọi file cong_trinh đã thêm cây, trước va chạm thân cây và trước hàng quán, xe đỗ.
// Cây mới thêm sau này tự được soát ; muốn giữ một cây đúng chỗ thì thêm { giu: 1 } ở ô thứ 8 của cây.
import { HE, PHO } from './via_he.js';
import * as TC from './truoc_cong.js';   // đường Thanh Niên trước trường, bản /v38/
const M = 39.37;
const GIU = [[-54462, -32748]];   // sân của tòa nhà phủ lên mặt đường cũ : cây đứng đúng chỗ
const BO = [[-74357, -12049], [-62689, -1502]];   // soi tay : trong sân ngay sau cánh cổng, trước lối vào ngõ
// lưới tam giác phẳng [x0, y0, x1, y1, x2, y2, …] : điểm có nằm trong tam giác nào không
export class Mat { constructor(ds, O = 600) { this.O = O; this.o = new Map(); for (const t of ds) for (let i = 0; i + 5 < t.length; i += 6) { const x0 = Math.min(t[i], t[i + 2], t[i + 4]), x1 = Math.max(t[i], t[i + 2], t[i + 4]), y0 = Math.min(t[i + 1], t[i + 3], t[i + 5]), y1 = Math.max(t[i + 1], t[i + 3], t[i + 5]); for (let a = Math.floor(x0 / O); a <= Math.floor(x1 / O); a++) for (let b = Math.floor(y0 / O); b <= Math.floor(y1 / O); b++) { const k = a + ',' + b; let g = this.o.get(k); if (!g) this.o.set(k, g = []); g.push(t, i); } } }
  co(x, y) { const g = this.o.get(Math.floor(x / this.O) + ',' + Math.floor(y / this.O)); if (!g) return false;
    for (let k = 0; k < g.length; k += 2) { const t = g[k], i = g[k + 1], a = t[i], b = t[i + 1], c = t[i + 2], d = t[i + 3], e = t[i + 4], f = t[i + 5], p = (c - a) * (y - b) - (d - b) * (x - a), q = (e - c) * (y - d) - (f - d) * (x - c), r = (a - e) * (y - f) - (b - f) * (x - e); if ((p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0)) return true; } return false; } }
// cổng : hai trụ to đứng cách nhau 2,4 đến 11 m, giữa không có trụ nào khác ; thêm các lối xe dốc lên sân (V.doc)
function timCong(khoi, doc) {
  const T = [], O = 500, G = new Map(), gan = function* (x, y) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) yield* G.get((Math.floor(x / O) + i) + ',' + (Math.floor(y / O) + j)) || []; };
  for (const [a, b] of khoi) { const w = b[0] - a[0], h = b[1] - a[1], z = b[2] - HE; if (w < 17 || h < 17 || w > 60 || h > 60 || z < 1.7 * M || z > 6 * M || a[2] > HE + 30) continue; const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, T.length]; T.push(p); const k = Math.floor(p[0] / O) + ',' + Math.floor(p[1] / O); (G.get(k) || G.set(k, []).get(k)).push(p); }
  const C = []; for (const p of T) for (const q of gan(p[0], p[1])) { if (q[2] <= p[2]) continue; const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < 2.4 * M || d > 11 * M) continue; const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, u = (q[0] - p[0]) / d, v = (q[1] - p[1]) / d; let co = false; for (const r of gan(x, y)) if (r !== p && r !== q && Math.abs((r[0] - x) * u + (r[1] - y) * v) < d / 2 - 10 && Math.abs((r[1] - y) * u - (r[0] - x) * v) < 30) { co = true; break; } if (!co) C.push([x, y, u, v, d / 2]); }
  for (const q of doc || []) { const [a, b] = q, d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 1) C.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / d, (b[1] - a[1]) / d, d / 2 + 10]); }
  return C; }
export function xepCay(V, khoi) {
  const tn = TC.mat(), duong = new Mat([...tn.duong, V.duong || [], ...(V.nhua || []).map(e => e[2])]), he = new Mat([...tn.he, ...Object.values(V.he || {}), ...(V.xam || []).map(e => e[1]), ...(V.lat || []).map(e => e[2]), V.dao?.vien || [], V.dao?.co || [], V.dat || []]);
  const O = 500, cong = new Map(); for (const c of timCong(khoi, V.doc)) { const k = Math.floor(c[0] / O) + ',' + Math.floor(c[1] / O); (cong.get(k) || cong.set(k, []).get(k)).push(c); }
  const chan = (x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [a, b, u, v, r] of cong.get((Math.floor(x / O) + i) + ',' + (Math.floor(y / O) + j)) || []) if (Math.abs((x - a) * u + (y - b) * v) < r - 6 && Math.abs((y - b) * u - (x - a) * v) < 6 * M) return true; return false; };
  const long = (x, y) => duong.co(x, y) && !he.co(x, y), dem = { doi: 0, bo: 0, cong: 0 }, soat = [];
  const loc = (c, that) => { const [x, y] = c; if ((that && c[7]?.giu) || GIU.some(g => Math.abs(g[0] - x) + Math.abs(g[1] - y) < 3)) return c; if (chan(x, y) || BO.some(g => Math.abs(g[0] - x) + Math.abs(g[1] - y) < 30)) { dem.cong++; soat.push(['cổng', x, y]); return null; } if (!long(x, y)) return c;
    // dời tới chỗ hè gần nhất trong vòng 3 m, thụt vào 40 cm sau bó vỉa ; xa hơn thì bỏ
    for (let r = 12; r <= 120; r += 12) for (let i = 0; i < 24; i++) { const s = Math.cos(i * Math.PI / 12), t = Math.sin(i * Math.PI / 12), X = x + s * r, Y = y + t * r; if (!he.co(X, Y) || !he.co(X + s * 16, Y + t * 16) || chan(X, Y)) continue; dem.doi++; soat.push(['dời', x, y]); const o = [...c]; o[0] = Math.round(X + s * 8); o[1] = Math.round(Y + t * 8); if (that) { while (o.length < 8) o.push(o.length < 7 ? 0 : {}); o[7] = { ...o[7], cu: x + ',' + y }; } return o; }
    dem.bo++; soat.push(['bỏ', x, y]); return null; };
  if (V.that) V.that = V.that.map(c => loc(c, true)).filter(Boolean); V.cay = V.cay.map(c => loc(c)).filter(Boolean); V.soatCay = { ...dem, soat }; }
export function khoiCay(V) { return [...V.cay, ...(V.that || []).filter(c => c[3] > 2)].map(([x, y]) => [[x - 6, y - 6, PHO], [x + 6, y + 6, 130], [[1, 0, 0, x + 6], [-1, 0, 0, 6 - x], [0, 1, 0, y + 6], [0, -1, 0, 6 - y], [0, 0, 1, 130], [0, 0, -1, -PHO]]]); }
