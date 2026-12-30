// Xe nghiêng có mượt không : mỗi lần đổi chiều nghiêng hơn 1,5 độ là một « nhịp ». Một khúc cua đẹp chỉ có 2 nhịp (nghiêng vào, thẳng ra).
// node outils/xe/thu_nghieng.mjs [giây] [số vùng]
import { vao } from './doc.mjs';
const goc = process.env.GOC || '../../v37/';
const { dungMang, moDuong, M, gocGan } = await import(goc + 'lan_duong.js'), LX = await import(goc + 'xe_lai.js'), { buocLai, khoiHanh } = LX;
const GIAY = +process.argv[2] || 40, NV = +process.argv[3] || 8, dt = 1 / 60, DO = 180 / Math.PI;
let hat = 11; const R = () => { hat = (hat + 0x6D2B79F5) >>> 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const damp = (a, b, l, t) => a + (b - a) * (1 - Math.exp(-l * t));
const MG = dungMang(vao), LOAI = [{ kieu: 'may', rong: .75, dai: 1.95, zT: .65, zS: -.62, v: [6, 8.5] }, { kieu: 'dap', rong: .6, dai: 1.75, zT: .55, zS: -.5, v: [2.6, 3.8] }, { kieu: 'oto', oto: true, rong: 1.75, dai: 4, zT: 1.25, zS: -1.25, v: [6, 7.5] }];
const VUNG = [[-9000, 2500], [-22300, -5000], [2300, -14800], [43700, 6600], [-57500, -48000], [-75000, -11200], [-38900, -18000], [1500, 0]].slice(0, NV);
const G = {}; let id = 0; const vet = [];
const rai = (x, c) => { for (let v = 0; v < 9; v++) { const hs = MG.huong.filter(h => h.tot && !(h.hep && x.oto) && h.len > 25 * M && [0, .5, 1].some(f => { const i = Math.round(f * (h.c.n - 1)); return Math.hypot(h.c.X[i] - c[0], h.c.Y[i] - c[1]) < 200 * M; })); if (!hs.length) return; const h = hs[Math.floor(R() * hs.length)]; moDuong(MG, x, h, R() * h.len * .6); if (x.tac) { x.tac = false; continue; } khoiHanh(x); x.song = true; x.hx = null; x.w = x.nghieng = 0; x.lt = [0, 0]; x.lich = []; return; } };
// « nghiêng rồi thẳng rồi lại nghiêng cùng phía » : hai đỉnh > 4 độ cách nhau dưới 3,5 giây, ở giữa thẳng lại quá 40%
const lac = (x, v, t) => { const a = Math.abs(v), g = x.lac ||= { sg: 0, p: 0, m: 0, t: 0 }; if (a > 1 && Math.sign(v) !== g.sg) { g.sg = Math.sign(v); g.p = a; g.m = a; g.t = t; return 0; } if (g.m >= g.p) { if (a >= g.p) { g.p = g.m = a; g.t = t; } else g.m = a; return 0; }
  if (a < g.m) { g.m = a; return 0; } if (a > 4 && g.p > 4 && g.m < .6 * Math.min(a, g.p) && a > g.m + 2) { const n = t - g.t < 3.5 ? 1 : 0; g.p = g.m = a; g.t = t; return n; } if (a > g.p) { g.p = g.m = a; g.t = t; } if (t - g.t > 3.5) { g.p = g.m = a; g.t = t; } return 0; };
const cho = new Map();
// đổi chiều có biên độ lớn hơn e
const nhip = (st, v, e) => { let n = 0; if (st.d === undefined) { st.d = 0; st.m = v; } if (st.d > 0 && v > st.m || st.d < 0 && v < st.m) st.m = v; if (Math.abs(v - st.m) > e) { const d = Math.sign(v - st.m); if (st.d && d !== st.d) n = 1; else if (!st.d) n = 1; st.d = d; st.m = v; } return n; };
for (const c of VUNG) {
  const XE = []; for (let i = 0; i < 15; i++) { const L = LOAI[i % 3], x = { id: id++, ...L, L, ke: R(), vmax: (L.v[0] + R() * (L.v[1] - L.v[0])) * M, song: false }; rai(x, c); XE.push(x); }
  for (let k = 0; k < GIAY / dt; k++) { buocLai(MG, XE, [], dt, R); for (const x of XE) { if (!x.song) { x.tac = x.het = false; x.nN = x.nK = undefined; rai(x, c); continue; }
    if (LX.nghiengXe) LX.nghiengXe(x, dt); else if (x.kThan !== undefined) { x.w = damp(x.w, x.v * x.kThan, 22, dt); x.nghieng = damp(x.nghieng, Math.atan(-(x.v / M) * x.w / 9.8), 13, dt); }
    else { const w = x.hx === null ? 0 : gocGan(x.h - x.hx) / dt; x.w = damp(x.w, w, 6, dt); x.nghieng = damp(x.nghieng, Math.atan(-(x.v / M) * x.w / 9.8), 4, dt); }
    const g = G[x.kieu] ||= { n: 0, nN: 0, nY: 0, cua: 0, rung: 0, lech: [], max: 0 }, y = x.hx === null ? 0 : gocGan(x.h - x.hx) / dt * DO; x.hx = x.h; g.n++; g.cua += Math.abs(y) * dt / 90;
    g.nN += nhip(x.nN ||= {}, x.nghieng * DO, 1.5); g.nY += nhip(x.nK ||= {}, y, 8); g.max = Math.max(g.max, Math.abs(x.nghieng * DO));
    if (lac(x, x.nghieng * DO, k * dt)) { g.lac = (g.lac || 0) + 1; const q = x.Q[x.i], e = x.kieu + ' ' + Math.round(x.x / 800) * 800 + ',' + Math.round(x.y / 800) * 800 + (Math.abs(x.doc) > .05 ? ' lách' : ''); cho.set(e, (cho.get(e) || 0) + 1); }
    // độ rung : gia tốc góc nghiêng (độ/s2), lấy bình phương trung bình
    const a = (x.nghieng * DO - 2 * x.lt[0] + x.lt[1]) / dt / dt; x.lt = [x.nghieng * DO, x.lt[0]]; if (Math.abs(a) < 5000) g.rung += a * a;
    if (x.kThan !== undefined && x.v > M) { x.lich.push([x.nghieng, Math.atan(-x.v * x.v * x.kThan / M / 9.8)]); if (x.lich.length > 25) x.lich.shift(); if (x.lich.length === 25) { let tb = 0; for (const e of x.lich) tb += e[1] / 25; if (Math.abs(tb) > .05) g.lech.push(Math.abs(x.lich[12][0] - tb) * DO); } }
  } }
}
for (const k in G) { const g = G[k]; g.lech.sort((a, b) => a - b); console.log(k, '; lắc (nghiêng, thẳng, lại nghiêng)', g.lac || 0, '; số góc 90 độ đã cua', g.cua.toFixed(0), '; nhịp nghiêng mỗi góc', (g.nN / g.cua).toFixed(2), '; nhịp quay thân mỗi góc', (g.nY / g.cua).toFixed(2), '; rung', Math.sqrt(g.rung / g.n).toFixed(0), 'độ/s2 ; nghiêng lớn nhất', g.max.toFixed(0), '; lệch so với công thức : giữa', (g.lech[g.lech.length >> 1] || 0).toFixed(1), 'p95', (g.lech[Math.floor(g.lech.length * .95)] || 0).toFixed(1), 'độ'); }
console.log([...cho].sort((a, b) => b[1] - a[1]).slice(0, 12).map(e => e.join(' : ')).join(' | '));
