// Vỉa hè như phố thật : xe đỗ, hàng quán, rác, nắp cống, vết bẩn. Xem outils/thanh_pho/DOC.md « Vỉa hè như thật ».
// xepHe()  : chọn chỗ đặt mọi thứ (chỉ tính, không vẽ) : chỗ đã soi ảnh lấy ở tp/he_that.json, chỗ khác theo cách bày thấy trên phố thật.
// dungVet(): vết trên mặt đất (tp/ve_dat.webp), chỉ dựng quanh người chơi, một lưới một lần vẽ.
import { thaySap } from './sap_qua.js';
import * as THREE from 'three';
import { HE, PHO } from '../via_he.js';
import { longDuong } from '../lap_he.js';
const T = 39.37;
const HN = (a, b) => { let x = Math.imul((a | 0) + 911, 2246822519) ^ Math.imul((b | 0) + 31, 3266489917); x = Math.imul(x ^ x >>> 14, 1274126177); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
const gieo = (x, y) => { const h = Math.imul(Math.round(x * 3), 73856093) ^ Math.imul(Math.round(y * 3), 19349663); let i = 0; return () => HN(h, ++i); };
const chon = (ds, r) => { let t = r * ds.reduce((s, d) => s + d[1], 0); for (const d of ds) if ((t -= d[1]) < 0) return d[0]; return ds[0][0]; };

// ---- lưới tra nhanh
class Luoi { constructor(o) { this.o = o; this.m = new Map(); } k(x, y) { return Math.floor(x / this.o) * 100003 + Math.floor(y / this.o); }
  them(x, y, v) { const k = this.k(x, y), q = this.m.get(k); q ? q.push(v) : this.m.set(k, [v]); }
  *gan(x, y, r) { const o = this.o; for (let i = Math.floor((x - r) / o); i <= Math.floor((x + r) / o); i++) for (let j = Math.floor((y - r) / o); j <= Math.floor((y + r) / o); j++) { const q = this.m.get(i * 100003 + j); if (q) yield* q; } } }
// gờ vỉa hè : mỗi đoạn ngắn ≤ 4 m, [x, y, X, Y, nx, ny (hướng vào hè), mét từ đầu gờ, số gờ] ; ô 10 m
let GO; export function gioGo(V) {
  if (GO && GO.V === V) return GO; const L = new Luoi(10 * T); L.V = V; const B = 4 * T;
  V.bo.forEach((p, id) => { let u = 0; for (let i = 0; i + 3 < p.length; i += 2) { const [x, y, X, Y] = p.slice(i, i + 4), l = Math.hypot(X - x, Y - y); if (l < 1) continue; const n = Math.ceil(l / B), dx = (X - x) / l, dy = (Y - y) / l; for (let k = 0; k < n; k++) { const a = l * k / n, b = l * (k + 1) / n; L.them(x + dx * (a + b) / 2, y + dy * (a + b) / 2, [x + dx * a, y + dy * a, x + dx * b, y + dy * b, -dy, dx, (u + a) / T, id]); } u += l; } });
  return GO = L;
}
// tia từ (x, y) theo (dx, dy) tới gờ gần nhất, tối đa r mét ; vao = 1 : gờ có hè nằm phía ta đang đứng, -1 : gờ bên kia đường
function tia(L, x, y, dx, dy, r, vao) { let hay = r * T; for (const g of L.gan(x + dx * hay / 2, y + dy * hay / 2, hay / 2 + 4 * T)) { const ex = g[2] - g[0], ey = g[3] - g[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-6) continue; const t = ((g[0] - x) * ey - (g[1] - y) * ex) / d, s = ((g[0] - x) * dy - (g[1] - y) * dx) / d; if (t > 1 && t < hay && s > -.02 && s < 1.02 && (g[4] * dx + g[5] * dy) * vao < -.3) hay = t; } return hay < r * T ? hay / T : null; }

// món : [rộng, sâu] (m)
export const CO = { taphoa: [1.9, .9], bia: [1.25, 1.02], chau: [1.5, 1.05], trada: [1.35, 1.2], quanan: [1.9, 1.45], aoquan: [1.5, .66], suaxe: [1.6, 1.35], ghedo: [1.45, .63], dua: [1.6, 1.2], xeday: [1.7, 1], rac: [1.4, 1.2], xerac: [.95, 1.9], ma_no: [.55, .4], phu_bat: [1.9, .75], xe_may: [.7, 1.9], xe_dap: [.55, 1.75], du: [1.1, 1.1], batxanh: [.8, 1.9], tudien: [.85, .5], chausu: [.85, .85], dambut: [1, 1.9], banxanh: [1.35, 1.35], ghetre: [1.85, 1.45], ghexep: [2.3, .55], oxanhvang: [1.3, 1.3], ovuong: [.6, .6], tukinh: [1.35, .6], hangiay: [1.65, 2.1], bangda: [1.75, 1.5], xop: [1.2, 1.2], kethoa: [1.55, .9], ketsat: [1.35, .63], xemia: [1.4, .6], ghedoi: [1.2, 1], traicay: [1.8, 1.3], giadung: [1.7, 1.1], raudat: [1.45, 1.65], quadat: [1.45, 1.65], xetho: [.9, 1.8], bango: [1.6, 1.3] }; for (const t of ['wave', 'lead', 'xe_ga', 'vision', 'dream', 'sh', 'xedien']) CO[t] = CO.xe_may; for (const t of ['mini', 'thongnhat', 'mtb', 'treem', 'banrau']) CO[t] = CO.xe_dap;
export const O_TO = ['altis', 'mazda3', 'rio', 'cross', 'fadil', 'xetai', 'innova', 'i10', 'ranger', 'vf5', 'santafe', 'taxi'];
const NGHE = [[/PHỞ|BÚN|CƠM|LẨU|ỐC|BIA|BÁNH CUỐN|QUÁN|NHẬU|GÀ/, [['quanan', 5], ['banxanh', 4], ['ghedoi', 3], ['ghedo', 1], ['bia', 2], ['xeday', 1], ['xemia', 1]]], [/CÀ PHÊ|COFFEE|CAFE|TRÀ|NƯỚC/, [['trada', 4], ['ghetre', 4], ['ovuong', 2], ['chau', 3], ['banxanh', 1]]], [/XE|LỐP|PHỤ TÙNG|ẮC QUY/, [['suaxe', 6], ['bia', 1]]], [/THỜI TRANG|FASHION|QUẦN|ÁO|SHOP|MAY|GIÀY/, [['ma_no', 5], ['aoquan', 4]]], [/TẠP|BÁNH|GẠO|SỮA|ĐẶC SẢN|SIÊU THỊ|MART/, [['taphoa', 5], ['tukinh', 4], ['bia', 3], ['xop', 1], ['dua', 1]]], [/HOA TƯƠI|SHOP HOA|HOA CƯỚI/, [['kethoa', 5], ['chau', 2]]], [/KÉT/, [['ketsat', 6]]], [/NỘI THẤT|BÀN GHẾ/, [['ghexep', 5], ['xop', 1]]]];
const NHA_O = [['chau', 15], ['bia', 9], ['taphoa', 7], ['trada', 9], ['quanan', 7], ['ma_no', 8], ['aoquan', 6], ['suaxe', 5], ['ghedo', 5], ['dua', 5], ['xeday', 5], ['phu_bat', 5], ['rac', 3], ['banxanh', 6], ['ghetre', 3], ['tukinh', 5], ['xemia', 3], ['xop', 3]];
const DO_CU = { ban_nhua: 'trada', tra_da: 'trada', ban_inox: 'quanan', xe_kinh: 'xeday', xe_nuoc_mia: 'xemia', thung: 'bia', ket_bia: 'ghedo', chau_canh: 'chau', cay_canh: 'chau', chau: 'chau', gia_ao: 'aoquan', ma_no: 'ma_no', lop: 'suaxe', bom_xe: 'suaxe', tu_kinh: 'tukinh', phu_bat: 'phu_bat', thung_rac: 'rac', rau: 'dua' };
const HANG = { ban: ['quanan', 'trada', 'banxanh', 'ghedo', 'ghetre', 'banxanh'], vai: ['aoquan', 'ma_no'], rau: ['dua', 'xeday'], hoa: ['kethoa', 'chau'], do_choi: ['taphoa', 'bia'], tap_hoa: ['taphoa', 'bia', 'tukinh', 'dua'] };   // t1.hang của nhà
export const THAY = { ...DO_CU };      // món vẽ tay cũ → mô hình có ảnh thật

// nha = [{ K, w, N, …}] nhà theo thông số (đơn vị map) ; TH = tp/he_that.json ; trả { mon, oto, vet, go }
export function xepHe({ V, COT, nha, khoi = [], TH }) {
  const L = gioGo(V), chan = new Luoi(6 * T), mon = [], oto = [], vet = [], NG = new Luoi(14 * T);
  for (const [x, y] of [...V.cay, ...(V.that || [])]) chan.them(x, y, [x, y, .38]);
  for (const c of COT?.cot || []) chan.them(c[1], c[2], [c[1], c[2], .42]);
  for (const e of nha) { const { a, u } = e.K, m = e.w * T / 2; NG.them(a[0] + u[0] * m, a[1] + u[1] * m, e); }
  const trongNha = (x, y) => { for (const e of NG.gan(x, y, 16 * T)) { const { a, u, r } = e.K, s = (x - a[0]) * u[0] + (y - a[1]) * u[1], o = (x - a[0]) * r[0] + (y - a[1]) * r[1]; if (s > 0 && s < e.w * T && o < -2 && o > -9 * T) return true; } return false; };
  // món chiếm mấy vòng tròn dọc theo chiều dài ; trống thì đặt
  const vong = (x, y, dx, dy, w, d) => { const r = Math.min(w, d) / 2, l = Math.max(w, d), n = Math.max(1, Math.ceil(l / (r * 2.2))), [ex, ey] = d >= w ? [dx, dy] : [-dy, dx]; return Array.from({ length: n }, (_, i) => { const t = n === 1 ? 0 : -l / 2 + r + (l - 2 * r) * i / (n - 1); return [x + ex * t * T, y + ey * t * T, r]; }); };
  const trong = C => C.every(([x, y, r]) => { for (const c of chan.gan(x, y, 3 * T)) if (Math.hypot(c[0] - x, c[1] - y) < (c[2] + r) * T * .94) return false; return !trongNha(x, y); });
  const dat = (t, x, y, dx, dy, o = {}) => { const [w, d] = o.co || CO[t] || [.7, .7], C = vong(x, y, dx, dy, w, d); if (!o.ep && !trong(C)) return false; for (const c of C) chan.them(c[0], c[1], c); mon.push({ k: t, p: [x, o.z ?? HE, -y], q: [x + dx * T, o.z ?? HE, -y - dy * T], r: o.r ?? HN(x | 0, y | 0), mau: o.mau, C, giu: o.giu }); return true; };
  const datOto = (x, y, dx, dy, r, t, mau, z = PHO + .3) => { const d = t === 'xetai' ? 5.2 : 4.6, C = vong(x, y, dx, dy, 1.95, d); for (const c of C) chan.them(c[0], c[1], c); t ||= chon([['altis', 4], ['mazda3', 4], ['rio', 3], ['cross', 4], ['fadil', 3], ['innova', 4], ['i10', 4], ['ranger', 2], ['vf5', 3], ['santafe', 3], ['taxi', 2], ['xetai', 1]], HN(x | 0, 7)); mon.push({ k: t, p: [x, z, -y], q: [x + dx * T, z, -y - dy * T], r, mau }); oto.push([x, y, dx, dy, t === 'xetai' ? 5.2 : 4.55, 1.85, t === 'xetai' ? 2 : 1.5]); if (r > .55) vet.push([8, x, y, dx, dy, 1.5, 1.8, PHO + 1, .8, 0]); };
  // vị trí đo tự động từ ảnh (tu = 1) sai vài chục cm : vướng cây, cột, nhà thì dịch dần tới chỗ trống gần nhất, tối đa 1,2 m
  const rot = {}; const datGan = (t, x, y, dx, dy, mau) => { const hai = CO[t] === CO.xe_may || CO[t] === CO.xe_dap, co = hai ? [.46, 1.75] : undefined; for (const l of hai ? [0, .25, .5, .8, 1.2] : [0, .25, .5, .8, 1.2, 1.7, 2.2]) for (let i = 0; i < (l ? 8 : 1); i++) { const a = i * Math.PI / 4; if (dat(t, x + (dx * Math.cos(a) - dy * Math.sin(a)) * l * T, y + (dy * Math.cos(a) + dx * Math.sin(a)) * l * T, dx, dy, { mau, co })) return true; } rot[t] = (rot[t] || 0) + 1; return false; };
  // ---- chỗ đã soi ảnh ; vòng da : [x, y, bán kính m, kiểu] : 0 = mọi thứ lấy theo ảnh, 1 = xe và hàng theo ảnh (thêm hàng ghi sẵn ở mặt tiền), 2 = chỉ xe theo ảnh
  const DA = new Luoi(20 * T); for (const P of Object.values(TH?.pho || {})) {
    for (const [x, y, r, kieu] of P.da || []) DA.them(x, y, [x, y, r * T, kieu || 0]);
    for (const [t, x, y, g, mau, z] of P.mon || []) { const a = g * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a); O_TO.includes(t) ? datOto(x, y, dx, dy, .3, t, mau ?? 0, z === undefined ? undefined : HE + z * T) : P.tu ? datGan(t, x, y, dx, dy, mau ?? 0) : dat(t, x, y, dx, dy, { ep: 1, giu: P.xong, mau: mau ?? 0, z: z === undefined ? HE : HE + z * T }); }
    for (const [o, x, y, g, w, d, duong] of P.vet || []) { const a = g * Math.PI / 180; vet.push([o, x, y, Math.cos(a), Math.sin(a), w, d, duong > 1 ? duong : duong ? PHO + 1 : HE + .5, 1, o < 3 ? 1 : 2]); }
  }
  const daSoi = (x, y) => { let k = 0; for (const [a, b, r, kieu] of DA.gan(x, y, 40 * T)) if (Math.hypot(a - x, b - y) < r) { if (!kieu) return 1; k = 1 + kieu; } return k; };   // 0 chưa soi, 1 soi hết, 2 xe và hàng, 3 chỉ xe
  // ---- mỗi nhà theo thông số
  for (const e of nha) {
    const { a, u, r } = e.K, w = e.w, t1 = e.N.t1 || {}, lui = t1.lui || 0, P = (s, o) => [a[0] + (u[0] * s + r[0] * o) * T, a[1] + (u[1] * s + r[1] * o) * T], m = P(w / 2, .3), R = gieo(m[0], m[1]), he = tia(L, m[0], m[1], r[0], r[1], 9, 1); if (e.N.rao) continue;
    const H = he && he + .3, soi = daSoi(...m), ds = t1.do || e.N.do || []; e.heThat = 1;
    if (H && H > 1.6 && soi !== 1) { // nắp hố ga, vết bẩn trên hè
      if (R() < .1) { const p = P(R() * w, H * .62); vet.push([1, ...p, ...u, .62, .62, HE + .5, 1, 1]); } if (R() < .05) { const p = P(R() * w, H - 1.2); vet.push([1, ...p, ...u, .9, .9, HE + .5, 1, 1], [1, p[0] + u[0] * .82 * T, p[1] + u[1] * .82 * T, ...u, .9, .9, HE + .5, 1, 1]); }
      if (R() < .26) { const p = P(R() * w, H * (.25 + R() * .5)); vet.push([10, ...p, ...u, 1.2 + R() * 1.8, 1 + R() * 1.4, HE + .4, .55 + R() * .5, 0]); } if (R() < .1) vet.push([9, ...P(R() * w, H * .5 + .3), ...u, 1.1 + R(), Math.min(H + .6, 3.6), HE + .4, .9, 0]); if (R() < .06) vet.push([11, ...P(R() * w, .5 + R() * (H - 1)), ...u, .9 + R(), .8 + R() * .8, HE + .35, .9, 0]);
      if (R() < .12) vet.push([13, ...P(R() * w, .3 + R() * (H - .6)), ...u, 1.1, 1.1, HE + .6, 1, 2]); if (R() < .16) vet.push([7, ...P(R() * w, H - 1.3), ...u, .7, .7, HE + .45, .8, 0]);
    }
    if (soi === 1 || ds.includes('khong')) continue;
    // đồ sát tường
    const ho = (t1.bac ?? 1) * .27 + .06, chu = String(t1.bien?.chu || ''); let hang = ds.map(k => DO_CU[k]).filter(Boolean); const cho = H ? H : 2.2, HG = HANG[t1.hang]; if (HG) { const i = Math.floor(R() * HG.length); hang.push(HG[i]); if (w > 4.2) hang.push(HG[(i + 1) % HG.length]); }
    if (!hang.length && !e.N.dat && soi !== 2) { const co = R(); const n = co < .46 ? 0 : co < .82 ? 1 : 2, bo = NGHE.find(h => h[0].test(chu.toUpperCase()))?.[1] || NHA_O; for (let i = 0; i < n; i++) hang.push(chon(bo, R())); }
    if (lui > 1 || e.N.dat && !HG) hang = [];
    let tr = .1, ph = w - .1; hang.forEach((t, i) => { const [cw, cd] = CO[t], lan = t === 'ma_no' ? 2 + Math.floor(R() * 3) : 1; if (ho + cd > cho - .7) return; const ben = i ? R() < .5 : R() < .5; for (let j = 0; j < lan; j++) { if (ph - tr < cw + (w > 3 ? .9 : .1)) return; const s = ben ? tr + cw / 2 : ph - cw / 2; const g = (R() - .5) * (t === 'ma_no' ? .7 : .22), c = Math.cos(g), q = Math.sin(g); dat(t, ...P(s, ho + cd / 2 + R() * .15), r[0] * c + u[0] * q, r[1] * c + u[1] * q, { r: R() }); if (ben) tr += cw + .08; else ph -= cw + .08; } });
    // xe máy : vuông góc với đường, đuôi quay ra ngoài, sát nhau 0,6 đến 0,7 m ; hè hẹp thì dọc theo gờ
    if (soi) continue; if (H && H > 1.75) { const doc = H < 2.95, x = R(), n = doc ? (x < .5 ? 0 : x < .85 ? 1 : 2) : x < .3 ? 0 : x < .52 ? 1 : x < .72 ? 2 : x < .88 ? 3 + Math.floor(R() * 2) : 5 + Math.floor(R() * 3), buoc = doc ? 1.95 : .58 + R() * .14, ng = (R() - .5) * .5, dau = R() < .82 ? -1 : 1, o0 = doc ? H - .5 : H - .32 - .95 - R() * .25, du = Math.max(0, w - n * buoc), s0 = buoc / 2 + R() * du;
      for (let i = 0; i < n; i++) { const s = s0 + i * buoc; if (s > w - .15 && i) break; const g = ng + (R() - .5) * .14, d = R() < .1 ? -dau : dau, t = R() < .1 ? 'xe_dap' : 'xe_may', c = Math.cos(g), q = Math.sin(g); const [dx, dy] = doc ? [u[0] * c * d + r[0] * q, u[1] * c * d + r[1] * q] : [r[0] * c * d + u[0] * q, r[1] * c * d + u[1] * q]; dat(t, ...P(s, o0 + (R() - .5) * .22), dx, dy, { r: R() }); }
      if (R() < .09) { const g = (R() - .5) * .3; dat(R() < .5 ? 'xe_dap' : 'xe_may', ...P(w * R(), ho + .42), u[0] + r[0] * g, u[1] + r[1] * g, { r: R() }); } }      // chiếc dựng dọc theo mặt nhà
    // ô tô đỗ sát gờ, đầu theo chiều xe chạy ; chỉ phố đủ rộng, tránh góc phố
    if (H && R() < .2) { const g = P(w / 2, H), rong = tia(L, g[0] + r[0] * 4, g[1] + r[1] * 4, r[0], r[1], 40, -1); if (rong && rong >= 7.4) { const o = 1.2 + R() * .12, c = P(w / 2, H + o); let ok = 1; for (const s of [-7, -2.6, 2.6, 7]) { const d = tia(L, c[0] + u[0] * s * T, c[1] + u[1] * s * T, -r[0], -r[1], 3, -1); if (d === null || Math.abs(d - o) > .3) { ok = 0; break; } }
      if (ok && !oto.some(q => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]); return d < 5.3 * T || rong < 10.5 && d < 13 * T && Math.abs((q[0] - c[0]) * r[0] + (q[1] - c[1]) * r[1]) > 2.5 * T; })) { const n = R() < .2 ? -1 : 1, l = (R() - .5) * .04; datOto(...c, (r[1] + r[0] * l) * n, (-r[0] + r[1] * l) * n, R()); } } }
  }
  // ---- rác ở gốc cây, chân cột gần phố có nhà
  for (const [x, y] of [...(V.that || []), ...V.cay]) { const R = gieo(x, y); if (R() > .06) continue; let co = false; for (const e of NG.gan(x, y, 14 * T)) { co = true; break; } if (!co || daSoi(x, y) === 1) continue; let g = null; for (const q of L.gan(x, y, 3 * T)) { const d = Math.hypot((q[0] + q[2]) / 2 - x, (q[1] + q[3]) / 2 - y); if (!g || d < g[1]) g = [q, d]; } if (!g) continue; const [q] = g, l = Math.hypot(q[2] - q[0], q[3] - q[1]), dx = (q[2] - q[0]) / l, dy = (q[3] - q[1]) / l; dat(R() < .1 ? 'xerac' : 'rac', x + dx * 1.15 * T, y + dy * 1.15 * T, -q[4], -q[5], { r: R() }); }
  // ---- không món nào nằm dưới lòng đường (anh LE 30/12/2026), trừ ô tô : món có góc lấn xuống đường thì dời tới chỗ trống gần nhất trên hè, tối đa 6 m ; hè hẹp thì xe quay dọc ; hết chỗ thì bỏ
  { const { he, duoi } = longDuong(V), SAP = [3.4, 1.4], lan = (t, x, y, dx, dy) => { const [w, d] = t === 'traicay' || t === 'dua' ? SAP : CO[t] || [.7, .7]; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (duoi(x + (dx * d * i - dy * w * j) * .45 * T, y + (dy * d * i + dx * w * j) * .45 * T)) return true; return false; };
    const tim = m => { const t = m.k, x = m.p[0], y = -m.p[2], dx = (m.q[0] - x) / T, dy = -(m.q[2] - m.p[2]) / T, hai = CO[t] === CO.xe_may || CO[t] === CO.xe_dap, [w, d] = hai ? [.5, 1.75] : CO[t] || [.7, .7];
      for (let l = .15; l < 6; l += l < 2 ? .15 : .3) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, X = x + Math.cos(a) * l * T, Y = y + Math.sin(a) * l * T; if (!he(X, Y)) continue; for (const [e, f] of hai && l > .9 ? [[dx, dy], [-dy, dx]] : [[dx, dy]]) { if (lan(t, X, Y, e, f)) continue; const C = vong(X, Y, e, f, w, d); if (trong(C)) return [X, Y, e, f, C]; } } return null; };
    let doi = 0; for (const m of mon) { if (m.giu || O_TO.includes(m.k)) continue; const x = m.p[0], y = -m.p[2]; if (!lan(m.k, x, y, (m.q[0] - x) / T, -(m.q[2] - m.p[2]) / T)) continue; for (const c of m.C) c[2] = -9; const n = tim(m); if (!n) { m.bo = 1; rot.duong = (rot.duong || 0) + 1; continue; } doi++; m.p = [n[0], HE, -n[1]]; m.q = [n[0] + n[2] * T, HE, -n[1] - n[3] * T]; for (const c of n[4]) chan.them(c[0], c[1], c); }
    rot.doi = doi; }
  return { mon: thaySap(mon.filter(m => !m.bo), T), oto, vet, L, rot };
}

// ---- vết trên mặt đất. Ô trong tờ hình : 0 nắp thu nước, 1 nắp vuông, 2 nắp gang tròn, 3 lá rải, 4 lá thưa, 5 lá dồn dải, 6 hoa phượng, 7 8 dầu, 9 nước, 10 đen, 11 vá, 12 13 rác vụn, 14 cỏ, 15 đất cát sát gờ
// vết : [ô, x, y, dx, dy (hướng ngang của hình), rộng, sâu (m), cao độ, đậm, lớp 0–2]
const TOI = 3400, XA = 70 * T, O = 24 * T;
export function dungVet({ V, vet, L, HE: _h, vl, maxAniso }) {
  const N = TOI * 4, g = new THREE.BufferGeometry(), A = { position: new THREE.BufferAttribute(new Float32Array(N * 3), 3), uv: new THREE.BufferAttribute(new Float32Array(N * 2), 2), color: new THREE.BufferAttribute(new Float32Array(N * 4), 4) }, ix = new Uint16Array(TOI * 6); for (let i = 0; i < TOI; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  for (const k in A) { A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, 0);
  const map = new THREE.TextureLoader().load('tp/ve_dat.webp'); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = Math.min(8, maxAniso);
  const mat = vl(new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), .95); mat.userData.phang = true;
  const m = new THREE.Mesh(g, mat); m.name = 'vet_dat'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false;
  const san = new Luoi(O); for (const v of vet) san.them(v[1], v[2], v);
  const cay = new Luoi(8 * T); for (const c of [...(V.that || []), ...V.cay]) cay.them(c[0], c[1], c);
  // vết dọc gờ của một ô 10 m
  const kho = new Map(); function oGo(k, ds) { let q = kho.get(k); if (q) return q; q = []; for (const [x, y, X, Y, nx, ny, u, id] of ds) {
      const l = Math.hypot(X - x, Y - y), dx = (X - x) / l, dy = (Y - y) / l, lm = l / T, cx = (x + X) / 2, cy = (y + Y) / 2, R = gieo(cx, cy), P = (s, o) => [cx + dx * s * T + nx * o * T, cy + dy * s * T + ny * o * T], R1 = i => HN(id * 977 + 5, i);
      // đất cát dồn trong rãnh nước, lúc dày lúc mỏng
      q.push([15, ...P(0, -.2), dx, dy, lm + .02, .52, PHO + .75, .25 + .75 * HN(id, Math.floor(u / 6)), 0]);
      // nắp thu nước cách nhau 20 đến 30 m, nằm trong rãnh
      { const i = Math.floor((u + lm / 2) / 25), c = i * 25 + 4 + R1(i) * 17; if (c >= u && c < u + lm) { const s = c - u - lm / 2; q.push([0, ...P(s, -.27), dx, dy, 1.02, .98, PHO + 1, 1, 1], [10, ...P(s, -.4), dx, dy, 2, 1.1, PHO + .9, .8, 0]); if (R() < .6) q.push([5, ...P(s + .5, -.16), dx, dy, 1.3, .9, PHO + 1.2, .9, 2]); } }
      { const i = Math.floor((u + lm / 2) / 45), c = i * 45 + 8 + R1(i + 5000) * 30; if (c >= u && c < u + lm && R1(i + 9000) < .6) q.push([2, ...P(c - u - lm / 2, -2.3), dx, dy, .85, .85, PHO + 1, 1, 1]); }
      let gan = 0, phuong = 0; for (const c of cay.gan(cx, cy, 6 * T)) if (Math.hypot(c[0] - cx, c[1] - cy) < 5.5 * T) { gan++; if (c[2] === 'phuong') phuong = 1; }
      if (gan) { if (R() < .62) q.push([5, ...P((R() - .5) * lm, -.13), dx, dy, 1.5 + R() * .8, .8, PHO + 1, 1, 2]); if (R() < .5) q.push([3, ...P((R() - .5) * lm, .9 + R() * .8), dx, dy, 1.5, 1.5, HE + .6, 1, 2]); if (R() < .6) q.push([4, ...P((R() - .5) * lm, 1 + R() * 1.4), dy, -dx, 1.8, 1.8, HE + .6, 1, 2]); if (R() < .6) q.push([4, ...P((R() - .5) * lm, -1.2 - R() * 2), dx, dy, 1.9, 1.9, PHO + 1, 1, 2]); if (phuong && R() < .8) q.push([6, ...P((R() - .5) * lm, R() * 2.4 - 1), dx, dy, 2, 2, HE + .6, 1, 2]); }
      else if (R() < .2) q.push([4, ...P(0, -.2), dx, dy, 1.4, 1, PHO + 1, 1, 2]);
      if (R() < .13) q.push([R() < .5 ? 12 : 13, ...P((R() - .5) * lm, -.18), dx, dy, 1.1, .75, PHO + 1.1, 1, 2]); if (R() < .1) q.push([14, ...P((R() - .5) * lm, .42), dy, -dx, .5, 1.1, HE + .5, 1, 2]);
      if (R() < .08) q.push([R() < .5 ? 7 : 8, ...P(0, -1.5 - R() * 1.5), dx, dy, 1.1 + R(), 1.1 + R(), PHO + .9, .8, 0]); if (R() < .014) q.push([11, ...P(0, -1.4 - R()), dx, dy, 1 + R(), .9 + R() * .5, PHO + .8, .5, 0]); if (R() < .05) q.push([9, ...P(0, -.7), dx, dy, 1.4, 2.2, PHO + .9, .8, 0]);
    } for (const v of q) if (v[0] < 3 || v[0] === 15) v.thang = 1; kho.set(k, q); return q; }
  let cu = null; const LOP = [[], [], []];
  function dung(p) { const x = p.x, y = -p.z; for (const l of LOP) l.length = 0; const lay = v => { if (Math.hypot(v[1] - x, v[2] - y) < XA) LOP[v[9]].push(v); };
    for (let i = Math.floor((x - XA) / L.o); i <= Math.floor((x + XA) / L.o); i++) for (let j = Math.floor((y - XA) / L.o); j <= Math.floor((y + XA) / L.o); j++) { const k = i * 100003 + j, ds = L.m.get(k); if (ds) oGo(k, ds).forEach(lay); } for (const v of san.gan(x, y, XA)) lay(v);
    let n = 0; const P = A.position.array, U = A.uv.array, C = A.color.array; for (const l of LOP) for (const [o, a, b, dx, dy, w, d, z, dam] of l) { if (n >= TOI) break; const s = w * T / 2, t = d * T / 2, lat = o > 2 && o !== 15 && o !== 9 && HN(a | 0, b | 0) < .5, u0 = o % 4 / 4 + .001, u1 = (o % 4 + 1) / 4 - .001, v1 = 1 - (o >> 2) / 4 - .001, v0 = 1 - ((o >> 2) + 1) / 4 + .001;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([e, f], i) => { const q = n * 4 + i; P[q * 3] = a + dx * s * e - dy * t * f; P[q * 3 + 1] = z; P[q * 3 + 2] = -(b + dy * s * e + dx * t * f); U[q * 2] = (e < 0) !== lat ? u0 : u1; U[q * 2 + 1] = f < 0 ? v0 : v1; C[q * 4] = C[q * 4 + 1] = C[q * 4 + 2] = 1; C[q * 4 + 3] = dam; }); n++; }
    g.setDrawRange(0, n * 6); for (const k in A) { A[k].clearUpdateRanges(); A[k].addUpdateRange(0, n * 4 * A[k].itemSize); A[k].needsUpdate = true; } m.visible = n > 0; m.userData.so = n; if (kho.size > 4000) kho.clear(); }
  m.capNhat = p => { if (cu && Math.hypot(cu.x - p.x, cu.z - p.z) < 9 * T) return; cu = p.clone(); dung(p); };
  return m;
}
