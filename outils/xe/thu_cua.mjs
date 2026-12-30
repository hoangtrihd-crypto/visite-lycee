// Bán kính cua nhỏ nhất và độ trượt ngang của bánh.  node outils/xe/thu_cua.mjs [giây] [số vùng]
import { vao, J } from './doc.mjs';
import { dungMang, moDuong, M, gocGan } from '../../v37/lan_duong.js';
import { buocLai, khoiHanh } from '../../v37/xe_lai.js';
const GIAY = +process.argv[2] || 40, NV = +process.argv[3] || 10, dt = 1 / 30;
let hat = 11; const R = () => { hat = (hat + 0x6D2B79F5) >>> 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const MG = dungMang(vao), LOAI = [{ kieu: 'may', rong: .75, dai: 1.95, zT: .65, zS: -.62, v: [6, 8.5] }, { kieu: 'dap', rong: .6, dai: 1.75, zT: .55, zS: -.5, v: [2.6, 3.8] }, { kieu: 'oto', oto: true, rong: 1.75, dai: 4, zT: 1.25, zS: -1.25, v: [6, 7.5] }];
const VUNG = [[-9000, 2500], [-22300, -5000], [2300, -14800], [43700, 6600], [-57500, -48000], [-75000, -11200], [-38900, -18000], [1500, 0], [-23000, 20000], [-12400, -10500]].slice(0, NV);
const G = {}, cho = new Map(); let id = 0;
const rai = (x, c) => { for (let v = 0; v < 9; v++) { const hs = MG.huong.filter(h => h.tot && !(h.hep && x.oto) && h.len > 25 * M && [0, .5, 1].some(f => { const i = Math.round(f * (h.c.n - 1)); return Math.hypot(h.c.X[i] - c[0], h.c.Y[i] - c[1]) < 200 * M; })); if (!hs.length) return; const h = hs[Math.floor(R() * hs.length)]; moDuong(MG, x, h, R() * h.len * .6); if (x.tac) { x.tac = false; continue; } khoiHanh(x); x.song = true; x.cu = null; return; } };
for (const c of VUNG) {
  const XE = []; for (let i = 0; i < 18; i++) { const L = LOAI[i % 3], x = { id: id++, ...L, ke: R(), vmax: (L.v[0] + R() * (L.v[1] - L.v[0])) * M, song: false }; rai(x, c); XE.push(x); }
  for (let k = 0; k < GIAY / dt; k++) { buocLai(MG, XE, [], dt, R); for (const x of XE) { if (!x.song) { x.tac = x.het = false; rai(x, c); continue; }
    const g = G[x.kieu] ||= { n: 0, r3: 0, rmin: 99, sau: [], truoc: [], h: [0, 0, 0, 0, 0, 0] }, a = x.tru ? { x: x.tru[0], y: x.tru[1], h: x.than, lai: x.lai } : { x: x.x + Math.cos(x.h) * x.zS * M, y: x.y + Math.sin(x.h) * x.zS * M, h: x.h, lai: 0 }; const b = x.cu; x.cu = { ...a, s: x.s };
    if (!b || x.v < .5 * M) continue; const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy), hm = b.h + gocGan(a.h - b.h) / 2; if (d < .2 || d > 3 * M) continue; g.n++;
    const L = (x.zT - x.zS) * M, dh = gocGan(a.h - b.h), fx = dx + L * (Math.cos(a.h) - Math.cos(b.h)), fy = dy + L * (Math.sin(a.h) - Math.sin(b.h)), hl = hm + (a.lai + (b.lai || 0)) / 2;
    if (Math.abs(dh) / d * M > .03) { g.sau.push(Math.abs(-dx * Math.sin(hm) + dy * Math.cos(hm)) / d); g.truoc.push(Math.abs(-fx * Math.sin(hl) + fy * Math.cos(hl)) / Math.hypot(fx, fy)); }
    (x.lich ||= []).push([d, dh]); let D = 0, H = 0; for (let i = x.lich.length - 1; i >= 0 && D < .6 * M; i--) { D += x.lich[i][0]; H += x.lich[i][1]; } if (x.lich.length > 40) x.lich.shift(); if (D < .55 * M) continue; const r = Math.min(99, D / M / Math.max(1e-4, Math.abs(H)));
    g.h[r < 2 ? 0 : r < 2.95 ? 1 : r < 4 ? 2 : r < 6 ? 3 : r < 12 ? 4 : 5]++; if (r < g.rmin) g.rmin = r; if (r < 2.95) { g.r3++; const e = x.kieu + ' ' + (J.ten[x.Q[x.i].hd.c.ten] || 'vòng') + ' ' + Math.round(x.x / 400) * 400 + ',' + Math.round(x.y / 400) * 400 + (Math.abs(x.doc) > .15 ? ' lách' : ''); cho.set(e, (cho.get(e) || 0) + 1); }
  } }
}
const pt = (a, p) => { a.sort((x, y) => x - y); return (100 * (a[Math.floor(a.length * p)] || 0)).toFixed(1) + '%'; };
for (const k in G) { const g = G[k]; console.log(k, 'mẫu', g.n, '; R nhỏ nhất', g.rmin.toFixed(2), 'm ; dưới 3 m', g.r3, '; phân bố <2 <3 <4 <6 <12 hơn', g.h.join(' '), '; trượt ngang khi cua, bánh sau : giữa', pt(g.sau, .5), 'p95', pt(g.sau, .95), '; bánh trước :', pt(g.truoc, .5), pt(g.truoc, .95)); }
console.log([...cho].sort((a, b) => b[1] - a[1]).slice(0, 14).map(e => e.join(' : ')).join('\n'));
