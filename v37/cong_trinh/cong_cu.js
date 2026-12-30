// Đồ nghề chung để dựng công trình lớn (trụ sở, trường, nhà thờ…) : khung đặt theo phố, mặt nhà theo tầng, mái, hàng rào, biển hộp.
// const C = congCu({ W, sang, vN, them }) ; W(d, o) : toạ độ dọc phố, cách tim (m) → toạ độ map ; mỗi cụm : const [b, D] = C.mo() ; … ; C.dong('tên') ; C.chu = chữ phải vẽ sau.
import { luoiNha, moKhoi } from '../nha/nha.js';
import { bam, cuaSo } from '../nha/cua_so.js';
import { HE } from '../via_he.js';
import { dungCu } from './nha_tho.js';
const M = 39.37;
// bỏ các khối nhà thô có quá một phần tám diện tích nằm trong những đa giác K (toạ độ map)
export function boKhoiTho(J, K) {
  const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; };
  const X = K.flat().map(p => p[0]), Y = K.flat().map(p => p[1]), h = [Math.min(...X) - 900, Math.max(...X) + 900, Math.min(...Y) - 900, Math.max(...Y) + 900];
  const HK = K.map(e => { const x = e.map(p => p[0]), y = e.map(p => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; });   // khung của từng đa giác : chỉ thử đa giác nằm gần khối
  for (const o of Object.values(J.cells)) o.k = o.k.filter(([x, y, w, s, a]) => { if (x < h[0] || x > h[1] || y < h[2] || y > h[3]) return true; const r = (Math.abs(w) + Math.abs(s)) / 2 + 1, KG = K.filter((e, i) => HK[i][0] < x + r && HK[i][1] > x - r && HK[i][2] < y + r && HK[i][3] > y - r); if (!KG.length) return true;
    let n = 0; const c = Math.cos(a), k = Math.sin(a); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = ((i + .5) / 8 - .5) * w, q = ((j + .5) / 8 - .5) * s; if (KG.some(e => trong(x + p * c - q * k, y + p * k + q * c, e))) n++; } return n < 8; });
}
export function congCu({ W, sang, vN, them, gachSan = ['gach_men', '#c8a894'] }) {
  let b, D; const chu = [];
  const mo = () => { b = moKhoi(sang); D = dungCu(b); return [b, D]; }, dong = ten => { chu.push(...b.chu); const m = luoiNha(b.xong(), vN); m.name = ten; them(m); };
  // khung đi từ P tới Q (điểm [d, o]) : trái sang phải khi đứng ngoài nhìn vào ; trả về bề dài (m)
  const khung = (P, Q, z = 0) => { const A = W(...P), B = W(...Q), l = Math.hypot(B[0] - A[0], B[1] - A[1]), x = (B[0] - A[0]) / l, y = (B[1] - A[1]) / l; b.datKhung([A[0], HE + z * M, -A[1]], [x, 0, -y], [y, 0, x], M); return l / M; };
  const luu = () => [b.goc, b.rs, b.ro, b.tl], tra = k => b.datKhung(...k);
  // khung của bốn mặt một khối [0, w] × [-sau, 0] ; i = 0 trước, 1 phải, 2 sau, 3 trái
  const xoay = (i, w, sau) => { const [g, r, n, t] = luu(), am = v => v.map(q => -q), P = (s, o) => g.map((v, k) => v + (r[k] * s + n[k] * o) * t); if (i === 1) b.datKhung(P(w, 0), am(n), r, t); else if (i === 2) b.datKhung(P(w, -sau), am(r), am(n), t); else if (i === 3) b.datKhung(P(0, -sau), n, am(r), t); return i % 2 ? sau : w; };
  const son = m => ['son', m], bong = (z, m, s0, s1, o0, o1) => b.mat([s0, z, o1], [s1, z, o1], [s1, z, o0], [s0, z, o0], m);
  const chuV = (s0, s1, z0, z1, o, t, mau, q = {}) => b.viet([s0, z0, o], [s1, z0, o], [s1, z1, o], [s0, z1, o], { chu: t, m: mau, font: 'dam', ...q });
  const bienHop = (s0, s1, z0, z1, o, t, nen, mau, q = {}) => { b.hop(s0, s1, z0, z1, o - .14, o, son(nen), ''); chuV(s0, s1, z0, z1, o + .015, t, mau, { nen, ...q }); };
  // một mặt nhà : tang = [[cao, kiểu, …]] ; kiểu 'cua' cửa sổ, 'hanh' hành lang có cột, 'dac' tường đặc, 'dai' cửa băng dài
  const mat = (w, tang, { m, nhip = 3.6, vien = m, cot = vien, kinh = '#4c6a70', kCua = 'cua_kinh', khungC = '#e8e8e4', lc = 'dac', mLc = vien, sauH = 2, z0 = 0, cs }) => {
    const sx = kCua === 'cua_kinh' && !b.doi, hat = bam(m, khungC, kinh, nhip, tang.map(t => t[0])), cua1 = (a, e, p, q, o) => sx ? cuaSo(b, a, e, p, q, o, { khung: khungC, kinh, hat, bo: cs }) : b.tam(a, e, p, q, o, [kCua, khungC, kinh]);
    const n = Math.max(1, Math.round(w / nhip)), c = w / n; let z = z0;
    tang.forEach(([h, k], f) => {
      const z1 = z + h; b.tangZ = [z, z1];
      if (k === 'trong') {} else if (k === 'dac') b.tam(0, w, z, z1, 0, m);
      else if (k === 'dai') { const a = .4, e = w - .4; b.tuong(0, w, z, z1, 0, m, [[a, e, z + 1, z1 - .55]], .16); b.tam(a, e, z + 1, z1 - .55, -.15, ['kinh_o', khungC, kinh]); }
      else if (k === 'cua') { const lo = Array.from({ length: n }, (_, i) => [c * i + c * .22, c * (i + 1) - c * .22, z + (f ? .95 : 1), z1 - .7]); b.tuong(0, w, z, z1, 0, m, lo, .16); for (const [a, e, p, q] of lo) { cua1(a, e, p, q, -.15); b.hop(a - .1, e + .1, p - .1, p, 0, .1, vien, 'b'); b.hop(a - .12, e + .12, q, q + .1, 0, .3, vien, 'b'); } }
      else {   // hành lang
        const lo = []; for (let i = 0; i < n; i++) lo.push([c * i + .35, c * i + 1.3, z + .05, z + 2.25, 1], [c * i + 1.65, c * (i + 1) - .35, z + .95, z + 2.25, 0]); b.tuong(0, w, z, z1, -sauH, m, lo.map(q => q.slice(0, 4)), .12); for (const [a, e, p, q, d] of lo) if (d) b.tam(a, e, p, q, -sauH - .1, ['cua_go_kinh', '#6a4a34', kinh]); else cuaSo(b, a, e, p, q, -sauH - .1, { khung: khungC, kinh, hat, bo: cs });
        b.mat([0, z1, -sauH], [0, z1, 0], [0, z, 0], [0, z, -sauH], m); b.mat([w, z, -sauH], [w, z, 0], [w, z1, 0], [w, z1, -sauH], m);
        bong(z + .01, gachSan, 0, w, -sauH, 0); b.mat([0, z1 - .14, -sauH], [w, z1 - .14, -sauH], [w, z1 - .14, .08], [0, z1 - .14, .08], son('#d8d2c2'), null, .7); b.hop(0, w, z1 - .42, z1, -.12, .1, vien, '');
        for (let i = 0; i <= n; i++) { const x = Math.min(w - .18, Math.max(.18, c * i)); b.hop(x - .18, x + .18, z, z1 - .4, -.32, .04, cot, 'dt'); }
        if (f || z0) { if (lc === 'dac') b.hop(0, w, z, z + .85, -.12, 0, mLc, ''); else { if (lc === 'song') { const q = Math.round(w / .16); for (let i = 1; i < q; i++) b.hop(w * i / q - .015, w * i / q + .015, z + .05, z + .92, -.065, -.035, mLc, 'td'); b.hop(0, w, z + .08, z + .12, -.07, -.03, mLc, ''); } else b.tam(0, w, z + .05, z + .92, -.05, [lc, mLc[1]]); b.hop(0, w, z + .9, z + .98, -.1, .02, mLc, ''); } }
      }
      z = z1;
    }); return z;
  };
  const maiBon = (w, sau, z, h, m, ra = .7) => { const a = -ra, e = w + ra, p = ra, q = -sau - ra, k = Math.min((e - a), (p - q)) / 2, R = e - a > p - q ? [[a + k, z + h, (p + q) / 2], [e - k, z + h, (p + q) / 2]] : [[(a + e) / 2, z + h, q + k], [(a + e) / 2, z + h, p - k]], uv = (l, r) => [[0, 0], [l / 1.2, 0], [l / 1.2 - 1, r / 1.2], [1, r / 1.2]], d = Math.hypot(k, h);
    b.hop(a, e, z - .25, z + .02, q, p, son('#dcd4c0'), ''); if (e - a > p - q) { b.mat([a, z, p], [e, z, p], R[1], R[0], m, uv(e - a, d)); b.mat([e, z, q], [a, z, q], R[0], R[1], m, uv(e - a, d)); b.mat([a, z, q], [a, z, p], R[0], R[0], m, uv(p - q, d)); b.mat([e, z, p], [e, z, q], R[1], R[1], m, uv(p - q, d)); } else { b.mat([a, z, p], [e, z, p], R[1], R[1], m, uv(e - a, d)); b.mat([e, z, q], [a, z, q], R[0], R[0], m, uv(e - a, d)); b.mat([a, z, q], [a, z, p], R[1], R[0], m, uv(p - q, d)); b.mat([e, z, p], [e, z, q], R[0], R[1], m, uv(p - q, d)); } };
  const maiHoi = (w, sau, z, h, m, tuongM, ra = .5) => { const o = -sau / 2; b.mat([-ra, z, ra], [w + ra, z, ra], [w + ra, z + h, o], [-ra, z + h, o], m, [[0, 0], [w / 1.2, 0], [w / 1.2, sau / 2.4], [0, sau / 2.4]]); b.mat([w + ra, z, -sau - ra], [-ra, z, -sau - ra], [-ra, z + h, o], [w + ra, z + h, o], m, [[0, 0], [w / 1.2, 0], [w / 1.2, sau / 2.4], [0, sau / 2.4]]); b.mat([w, z, 0], [w, z, -sau], [w, z + h, o], [w, z + h, o], tuongM); b.mat([0, z, -sau], [0, z, 0], [0, z + h, o], [0, z + h, o], tuongM); };
  const maiBang = (w, sau, z, m, h = .9, ra = .3) => { b.hop(-ra, w + ra, z - .3, z, -sau - ra, ra, m, ''); for (const [a, e, p, q] of [[-.05, w + .05, -.2, .05], [-.05, w + .05, -sau - .05, -sau + .2], [-.05, .2, -sau, 0], [w - .2, w + .05, -sau, 0]]) b.hop(a, e, z, z + h, p, q, m, 'd'); bong(z + .02, ['bt_loang', '#a8a498'], 0, w, -sau, 0); };
  // cả khối nhà : mặt [trước, phải, sau, trái], mỗi mặt là danh sách kiểu tầng
  const nha = (P, Q, sau, cao, k4, q) => { const w = khung(P, Q), K = luu(); let z = 0; k4.forEach((k, i) => { tra(K); const l = xoay(i, w, sau); z = mat(l, cao.map((h, f) => [h, k[Math.min(f, k.length - 1)]]), q); }); tra(K); return [w, z]; };
  // tường rào chạy theo đường gãy, chia ô đều : ve(l, i, n)
  const rao = (P, o, ve) => { for (let i = 0; i + 1 < P.length; i++) { const l0 = khung(P[i], P[i + 1]), n = Math.max(1, Math.round(l0 / o)), k = l0 / n, [g, r, ro, t] = luu(); for (let j = 0; j < n; j++) { b.datKhung(g.map((v, q) => v + r[q] * k * j * t), r, ro, t); ve(k, j, n, i); } } };
  const tru = (s, r, h, m, mu = m) => { b.hop(s - r, s + r, 0, h, -r, r, m, 'd'); b.hop(s - r - .06, s + r + .06, h, h + .1, -r - .06, r + .06, mu, ''); };
  const bui = (s, o, z, r, m = '#3f6a34') => D.tien(s, o, z, [[.5 * r, 0], [.92 * r, .3 * r], [r, .75 * r], [.82 * r, 1.3 * r], [.4 * r, 1.65 * r], [0, 1.72 * r]], son(m), 8);
  return { cuaSo: (a, e, p, q, o, v) => cuaSo(b, a, e, p, q, o, v), sang, them, chu, mo, dong, khung, luu, tra, xoay, son, bong, chuV, bienHop, mat, maiBon, maiHoi, maiBang, nha, rao, tru, bui };
}
