// Chạy thử xe cộ không cần trình duyệt.  node outils/xe/thu_xe.mjs [giây] [số vùng]
//  1. giao thông : 40 xe quanh nhiều chỗ, đếm lần leo gờ, đi ngược chiều, quay đầu, đâm nhau, kẹt.
//  2. người đứng / đi ngang / bước tới giữa đường : xe có dừng không, cách bao xa, lách bên nào.
import { vao, bo, J } from './doc.mjs';
import { dungMang, longDuong, lanXe, moDuong, M, O, gocGan, kep } from '../../v37/lan_duong.js';
import { buocLai, khoiHanh, viTri } from '../../v37/xe_lai.js';
const GIAY = +process.argv[2] || 120, NV = +process.argv[3] || 8, dt = 1 / 30;
let hat = 7; const R = () => { hat = (hat + 0x6D2B79F5) >>> 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const MG = dungMang(vao); MG.G; const LOAI = [{ kieu: 'may', rong: .75, dai: 1.95, v: [6, 8.5] }, { kieu: 'dap', rong: .6, dai: 1.75, v: [2.6, 3.8] }, { kieu: 'oto', oto: true, rong: 1.75, dai: 4, v: [6, 7.5] }];
let id = 0; const tao = L => ({ id: id++, ...L, ke: R(), vmax: (L.v[0] + R() * (L.v[1] - L.v[0])) * M, song: false });
const trenHe = (x, y) => { let d = 5 * M, sd = -1; for (const g of MG.G.gan(x, y, 7 * M)) { const ex = g[2] - g[0], ey = g[3] - g[1], t = kep(((x - g[0]) * ex + (y - g[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1), qx = g[0] + ex * t, qy = g[1] + ey * t, e = Math.hypot(x - qx, y - qy); if (e < d - .5) { d = e; sd = (x - qx) * g[4] + (y - qy) * g[5]; } } return sd > 0 ? d : 0; };
function rai(x, c, r, XE = []) { const hs = MG.huong.filter(h => h.tot && !(h.hep && x.oto) && h.len > 25 * M && [0, .5, 1].some(f => { const i = Math.round(f * (h.c.n - 1)); return Math.hypot(h.c.X[i] - c[0], h.c.Y[i] - c[1]) < r; })); if (!hs.length) return false; const h = hs[Math.floor(R() * hs.length)]; moDuong(MG, x, h, R() * h.len * .6); if (x.tac && x.Q.length < 5) return false; x.tac = false; khoiHanh(x); if (XE.some(y => y !== x && y.song && Math.hypot(y.x - x.x, y.y - x.y) < 10 * M)) return false; x.song = true; return true; }
const VUNG = [[-9000, 2500], [-22300, -5000], [2300, -14800], [43700, 6600], [-57500, -48000], [-75000, -11200], [-7000, -12700], [1500, 0], [-23000, 20000], [10900, -30700]].slice(0, NV);
const ro = {}; let tong = { km: 0, he: 0, nguoc: 0, dam: 0, ma: 0, tac: 0, dung: 0, buoc: 0, quay: 0 }; const cho = new Map();
const t0 = Date.now(); let tLai = 0;
for (const c of VUNG) {
  const XE = []; for (let i = 0; i < 24; i++) { const x = tao(LOAI[R() < .55 ? 0 : R() < .5 ? 1 : 2]); if (rai(x, c, 260 * M, XE)) XE.push(x); }
  const o = { he: 0, nguoc: 0, dam: 0, ma: 0, tac: 0 }; 
  for (let k = 0; k < GIAY / dt; k++) {
    const q = performance.now(); buocLai(MG, XE, [], dt, R); tLai += performance.now() - q;
    for (const x of XE) {
      if (!x.song) { if (x.tac) { o.tac++; const h = x.hC; cho.set('tắc ' + (J.ten[h.c.ten] || h.c.ten) + ' ' + (h.toi.x | 0) + ',' + (h.toi.y | 0), 1); } x.tac = x.het = false; rai(x, c, 260 * M, XE); continue; }
      tong.buoc++; tong.km += Math.abs(x.v) * dt / M / 1000; if (Math.abs(x.v) < .1 * M) tong.dung++; if (x.ma > 2.98) o.ma++;
      if (k % 6) continue; const d = trenHe(x.x, x.y); if (d > .1 * M) { o.he++; const e = (J.ten[x.Q[x.i].hd.c.ten] || 'vòng/trường') + ' ' + Math.round(x.x / 400) * 400 + ',' + Math.round(x.y / 400) * 400; cho.set(e, (cho.get(e) || 0) + 1); }
      const h = x.Q[x.i].hd; if (h.c.chieu && !x.Q[x.i].ga && !x.lui) { let b = 0, m = 1e18; for (let i = 0; i < h.c.n; i++) { const e = (h.c.X[i] - x.x) ** 2 + (h.c.Y[i] - x.y) ** 2; if (e < m) { m = e; b = i; } } if (Math.cos(h.c.H[b] + (h.c.chieu < 0 ? Math.PI : 0) - x.h) < .2) o.nguoc++; }
      for (const y of XE) if (y.id > x.id && y.song && x.ma <= 0 && y.ma <= 0) { const dx = y.x - x.x, dy = y.y - x.y; if (Math.hypot(dx, dy) > 5 * M) continue; const a = Math.abs(dx * Math.cos(x.h) + dy * Math.sin(x.h)), b = Math.abs(-dx * Math.sin(x.h) + dy * Math.cos(x.h)), cs = Math.abs(Math.cos(y.h - x.h)), sn = Math.abs(Math.sin(y.h - x.h)); if (a < (x.dai + y.dai * cs + y.rong * sn) / 2 * M * .9 && b < (x.rong + y.rong * cs + y.dai * sn) / 2 * M * .9) { o.dam++; const e = 'CHẠM ' + (Math.cos(y.h - x.h) > .5 ? 'cùng chiều' : Math.cos(y.h - x.h) < -.5 ? 'ngược chiều' : 'cắt ngang') + ' ' + (x.Q[x.i].ga || y.Q[y.i].ga ? 'ngã rẽ ' : 'đường ') + [x.kieu, y.kieu].sort().join('-') + ' ' + Math.round(x.x / 1000) * 1000 + ',' + Math.round(x.y / 1000) * 1000; cho.set(e, (cho.get(e) || 0) + 1); } }
    }
  }
  console.log(c.join(','), XE.length, 'xe', JSON.stringify(o)); for (const k in o) tong[k] += o[k];
}
console.log('tổng', tong.km.toFixed(1), 'km ; đứng yên', (100 * tong.dung / tong.buoc).toFixed(1) + '%', '; mẫu trên hè', tong.he, '/', Math.round(tong.buoc / 6), '; ngược chiều', tong.nguoc, '; chạm nhau', tong.dam, '; kẹt', tong.ma, '; hết lối', tong.tac, '; tính', (tLai / (NV * GIAY / dt)).toFixed(2), 'ms/khung (24 xe)');
console.log([...cho].sort((a, b) => b[1] - a[1]).slice(0, 45).map(e => e.join(' : ')).join('\n'));

// ---- người trên đường
console.log('\nNGƯỜI TRÊN ĐƯỜNG  (gần = khoảng hở nhỏ nhất thân xe – người ; dừng = giây đứng yên ; bên = lệch trái lớn nhất / phải lớn nhất, m)');
const duongThu = [[1364, 500, 'Thanh Niên trước cổng'], [-6500, 2280, 'Canh Nông'], [-8850, 6000, 'Quang Trung'], [1600, -9000, 'Thanh Niên đường đôi'], [-5700, 0, 'Hai Bà Trưng']];
for (const [X, Y, ten] of duongThu) for (const L of LOAI) for (const kich of ['đứng', 'ngang', 'bước ra', 'đi tới']) {
  let h = null, m = 1e18, jb = 0; for (const e of MG.huong) if (e.tot && !(e.hep && L.oto) && !e.c.vong) for (let i = 0; i < e.c.n; i++) { const d = (e.c.X[i] - X) ** 2 + (e.c.Y[i] - Y) ** 2; if (d < m) { m = d; h = e; jb = i; } }
  const x = tao(L); x.ke = .4; const s0 = (h.d > 0 ? h.c.S[jb] : h.len - h.c.S[jb]); moDuong(MG, x, h, Math.max(0, s0 - 45 * M)); khoiHanh(x); x.song = true; x.v = x.vmax * .9;
  for (let i = 0; i < 3; i++) buocLai(MG, [x], [], .001, R); const dich = x.s + 40 * M, q = viTri(x.Q, dich), nx = Math.cos(q.h), ny = Math.sin(q.h); const p = { x: q.x, y: q.y, vx: 0, vy: 0, toi: true };
  if (kich === 'ngang') { p.x -= Math.sin(q.h) * -2.5 * M; p.y += Math.cos(q.h) * -2.5 * M; p.vx = -Math.sin(q.h) * .8 * M; p.vy = Math.cos(q.h) * .8 * M; } if (kich === 'bước ra') { p.x += 30 * M; } if (kich === 'đi tới') { p.vx = -nx * 1.4 * M; p.vy = -ny * 1.4 * M; }
  let gan = 1e9, dung = 0, tr = 0, ph = 0, T = 0, dungCach = null, amax = 0, wmax = 0, hc = x.h; for (let k = 0; k < 30 / dt && x.song && x.s < dich + 12 * M; k++) {
    if (kich === 'bước ra' && dich - x.s < 9 * M && !p.ra) { p.x = q.x; p.y = q.y; p.ra = 1; } p.x += p.vx * dt; p.y += p.vy * dt; if (kich === 'ngang' && k * dt > 6) p.vx = p.vy = 0;
    buocLai(MG, [x], [p], dt, R); T += dt; const dx = p.x - x.x, dy = p.y - x.y, a = Math.max(0, Math.abs(dx * Math.cos(x.h) + dy * Math.sin(x.h)) - x.dai / 2 * M), b = Math.max(0, Math.abs(-dx * Math.sin(x.h) + dy * Math.cos(x.h)) - x.rong / 2 * M); gan = Math.min(gan, Math.hypot(a, b) / M - .25); if (Math.abs(x.v) < .05 * M) { dung += dt; dungCach ??= a / M; } tr = Math.max(tr, x.ne / M); ph = Math.min(ph, x.ne / M); amax = Math.max(amax, Math.abs(gocGan(x.h - hc)) / dt * Math.abs(x.v) / M); hc = x.h;
  }
  console.log(ten.padEnd(22), L.kieu.padEnd(4), kich.padEnd(8), 'qua', x.s > dich + 6 * M ? T.toFixed(1) + ' s' : 'KHÔNG', '; gần', gan.toFixed(2), '; dừng', dung.toFixed(1), dungCach === null ? '' : `cách ${dungCach.toFixed(1)} m`, '; trái', tr.toFixed(1), 'phải', ph.toFixed(1), '; gia tốc ngang', amax.toFixed(1));
}
console.log('hết', Date.now() - t0, 'ms');
