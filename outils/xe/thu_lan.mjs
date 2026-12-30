// Kiểm tra mạng làn : số chiều, bùng binh, và mọi ngả rẽ có leo gờ không.  node outils/xe/thu_lan.mjs [ra.json]
import fs from 'fs';
import { vao, J } from './doc.mjs';
import { dungMang, keTiep, longDuong, lanXe, duongRe, M } from '../../v37/lan_duong.js';
let t = Date.now(); const MG = dungMang(vao); console.log('dựng mạng', Date.now() - t, 'ms');
const km = f => (MG.chuoi.filter(f).reduce((a, c) => a + c.len, 0) / M / 1000).toFixed(1) + ' km', ten = c => c.ten === -1 ? 'vòng' : c.ten === -2 ? 'trường' : J.ten[c.ten];
console.log(MG.chuoi.length, 'chuỗi', km(() => 1), '; một chiều', MG.chuoi.filter(c => c.chieu).length, km(c => c.chieu), '; hướng bỏ (cụt)', MG.huong.filter(h => !h.tot).length, '/', MG.huong.length);
console.log('bùng binh', MG.vong.map(v => `${Math.round(v.x)},${Math.round(v.y)} R${(v.R / M).toFixed(0)} rộng ${(v.rong / M).toFixed(1)}`).join(' | '));
const lech = MG.chuoi.filter(c => c.chieu && !c.vong && c.chieu !== c.xuoi); console.log('chiều ngược với chiều vẽ của dữ liệu', lech.length, lech.map(c => `${ten(c)} ${(c.len / M).toFixed(0)}m @${c.X[c.n >> 1] | 0},${c.Y[c.n >> 1] | 0} ${c.doi.map(v => v.toFixed(2))}`).slice(0, 25).join('\n   '));
const ngo = MG.chuoi.filter(c => !c.chieu && c.doi && Math.max(...c.doi) > .15); console.log('còn hai chiều mà có đường song song', ngo.length, ngo.map(c => `${ten(c)} ${(c.len / M).toFixed(0)}m @${c.X[c.n >> 1] | 0},${c.Y[c.n >> 1] | 0} ${c.doi.map(v => v.toFixed(2))}`).slice(0, 30).join('\n   '));
t = Date.now(); for (const h of MG.huong) longDuong(MG, h); console.log('đo lòng đường', Date.now() - t, 'ms');
for (const xe of [{ rong: .75, ke: .4, ten: 'xe máy' }, { rong: 1.75, oto: true, ke: .3, ten: 'ô tô' }]) {
  let n = 0, x = 0, bi = 0; const ds = []; t = Date.now(); const L = new Map(), lan = h => L.get(h) || (L.set(h, lanXe(MG, h, xe)), L.get(h));
  for (const h of MG.huong) { if (!h.tot || h.toi.mep || xe.oto && h.hep) continue; let co = 0, k0 = 0; for (const k of keTiep(h)) { if (xe.oto && k.hep) continue; k0++; n++; const r = duongRe(MG, h, k, xe, lan(h), lan(k)); if (r.hong < 1) co++; else { x++; ds.push([ten(h.c), ten(k.c), h.toi.x | 0, h.toi.y | 0, r.hong, r.P.map(e => e.map(Math.round))]); } } if (!co) { bi++; } }
  console.log(xe.ten, ': ngả rẽ', n, 'chạm gờ', x, '; hướng không còn lối', bi, '; ', Date.now() - t, 'ms'); if (process.argv[2]) fs.writeFileSync(process.argv[2] + (xe.oto ? '_oto' : '_may') + '.json', JSON.stringify(ds));
}
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(MG.huong.filter(h => h.tot).map(h => ({ v: h.c.vong ? 1 : 0, m: h.c.chieu ? 1 : 0, p: [...h.X].map((x, i) => { const o = (h.A[i] + h.B[i]) / 2; return [Math.round(x + Math.sin(h.H[i]) * o), Math.round(h.Y[i] - Math.cos(h.H[i]) * o)]; }) }))));
