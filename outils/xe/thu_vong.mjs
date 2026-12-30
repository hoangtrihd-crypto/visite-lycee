// Tìm chỗ đường xe tự cắt chính nó (xe quay một vòng giữa ngã tư).  node outils/xe/thu_vong.mjs [x y mét]
import { vao, J } from './doc.mjs';
import { dungMang, moDuong, noiDai, M, gocGan } from '../../v37/lan_duong.js';
import { khoiHanh } from '../../v37/xe_lai.js';
let hat = 7; const R = () => (hat = hat * 16807 % 2147483647) / 2147483647;
const [X0, Y0, R0] = process.argv.slice(2).map(Number);   // tuỳ chọn : x y bán kính (m), chỉ xét quanh một chỗ
const MG = dungMang(vao), cho = new Map(); let quay = 0, km = 0, n = 0, gap = 0;
for (let v = 0; v < (R0 ? 60 : 3); v++) for (const h of MG.huong) { if (!h.tot || h.len < 9 * M || R0 && Math.hypot(h.toi.x - X0, h.toi.y - Y0) > R0 * M) continue; const oto = v % 3 === 2; if (oto && h.hep) continue; const x = { id: 1, kieu: oto ? 'oto' : 'may', oto, rong: oto ? 1.75 : .75, dai: oto ? 4 : 1.95, ke: R(), vmax: 7 * M }; moDuong(MG, x, h, Math.max(0, h.len - 40 * M)); if (x.tac || !x.Q.length) continue; khoiHanh(x); for (let i = 0; i < 4 && !x.het; i++) noiDai(MG, x, R);
  const Q = x.Q; km += Q.at(-1).s / M / 1000; let het = -1;
  for (let i = 0, j = 0; i < Q.length; i++) { while (j + 1 < Q.length && Q[j].s < Q[i].s + 38 * M) j++; if (!Q[i].hd.c.vong && !Q[j].hd.c.vong && Q[i].hd.c.ten === Q[j].hd.c.ten && Math.abs(gocGan(Q[j].h - Q[i].h)) > 2.7) { quay++; const e = 'QUAY ĐẦU ' + J.ten[Q[i].hd.c.ten] + ' ' + Math.round(Q[i].x / 400) * 400 + ',' + Math.round(Q[i].y / 400) * 400; cho.set(e, (cho.get(e) || 0) + 1); break; } }
  for (let i = 0; i + 1 < Q.length; i++) { for (let j = i + 3; j + 1 < Q.length && Q[j].s - Q[i].s < 60 * M; j++) { if (i < het) break; const a = Q[i], b = Q[i + 1], c = Q[j], d = Q[j + 1], D = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x); if (Math.abs(D) < 1e-6) continue; const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / D, u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / D; if (t >= 0 && t < 1 && u >= 0 && u < 1) { n++; het = j; const e = J.ten[Q[Math.max(0, i - 6)].hd.c.ten] + ' → ' + J.ten[Q[Math.min(Q.length - 1, j + 8)].hd.c.ten] + ' ' + Math.round(a.x / 400) * 400 + ',' + Math.round(a.y / 400) * 400 + ' dài ' + Math.round((c.s - a.s) / M) + ' m'; cho.set(e, (cho.get(e) || 0) + 1); } }
    if (i > 3 && i + 4 < Q.length && Math.abs(gocGan(Q[i + 1].h - Q[i].h)) > 1.2) gap++; }
}
console.log('đường', km.toFixed(0), 'km ; vòng tự cắt', n, '; gãy gập', gap, '; quay đầu', quay); console.log([...cho].sort((a, b) => b[1] - a[1]).slice(0, 30).map(e => e.join(' : ')).join('\n'));
