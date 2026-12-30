// Nhà trong lòng các ô phố, không giáp phố lớn (29/12/2026) : chân nhà, chiều cao thật (outils/thanh_pho/loi_pho.py → tp/loi_pho.bin), màu tường, kiểu mái và bồn nước là đoán theo tỉ lệ thấy trên ảnh chụp từ trên cao của LE.
// Mỗi ô 312 m một lưới, chỉ dựng khi người chơi tới gần ; đi bộ thì thấy quanh 450 m, bay lên cao thì xa hơn.
import { congCu } from './cong_trinh/cong_cu.js';
const M = 39.37, O = 12288;
export async function taiLoi() { const r = await fetch('tp/loi_pho.bin'); if (!r.ok) throw new Error('loi_pho ' + r.status); return new Int16Array(await r.arrayBuffer()); }
// chia ô, cùng dạng với J.cells để các tòa lớn tự dọn chỗ của mình (boThua)
export function chiaO(A) { const cells = {}; for (let i = 0; i + 6 < A.length; i += 7) { const x = A[i] * 8, y = A[i + 1] * 8, c = Math.floor(x / O) + ',' + Math.floor(y / O); (cells[c] ||= { k: [] }).k.push([x, y, A[i + 2], A[i + 3], A[i + 4] / 1e4, A[i + 5], A[i + 6]]); } return { o: O, cells }; }
const TUONG = [['s_mua', '#cfcabc'], ['s_mua', '#d8d2c0'], ['s_mua', '#c4c0b6'], ['s_nhe', '#dedcd4'], ['s_mua', '#d8c48c'], ['s_mua', '#d4bc7c'], ['bt_loang', '#b4b0a6'], ['bt_loang', '#a8a49a'], ['s_mua', '#c8d2c8'], ['s_nhe', '#c4d0d8'], ['s_mua', '#d8c0ac'], ['s_mua', '#bcb8ac']];
const DO = ['#b4443c', '#c4524a', '#a83c34', '#c05c50', '#9c4640'], XANH = ['#4c8474', '#3f766c', '#6c9a88', '#5c8c80'], GACH = ['#c0643e', '#b4583a', '#a85a44'], XAM = ['#8c9294', '#a4a8a8', '#7c7874'], LAM = ['#4c7ca4', '#5c8cb0'];
function dungO(k, C) {
  const [b] = C.mo(); const son = C.son;
  for (const [x, y, w0, d0, a, h0, t] of k) {
    const c = Math.cos(a), s = Math.sin(a), h = h0 / M, P = (i, j) => [x + i * w0 / 2 * c - j * d0 / 2 * s, y + i * w0 / 2 * s + j * d0 / 2 * c], ng = t & 1, w = C.khung(P(-1, -1), P(1, -1)), sau = d0 / M, tuong = TUONG[(t >> 1) % 12], loai = (t >> 5) % 20, r = t >> 9, T = Math.max(1, Math.round(h / 3.4)), ht = h / T, K = C.luu();
    if (Math.max(w, sau) > 26 && h < 11 || h < 3.8 && loai < 16) {   // nhà xưởng, nhà kho, nhà cấp bốn : tường thấp, mái tôn hay mái ngói hai dốc
      const mau = w * sau > 260 ? [DO, XAM, XANH, LAM, XAM][r % 5] : [DO, GACH, XANH, XAM, DO][r % 5], m = [mau === GACH ? 'n_do' : 's_ton', mau[r % mau.length]];
      for (let i = 0; i < 4; i++) { C.tra(K); const l = C.xoay(i, w, sau); b.tangZ = [0, h]; b.tam(0, l, 0, h, 0, tuong); if (i % 2 === 0) for (let q = 2; q < l - 2; q += 6) b.tam(q, q + 1.4, h * .35, h * .7, .03, ['kinh_o', '#6a6c66', '#3c484c']); }
      C.tra(K); C.maiHoi(w, sau, h, Math.min(3.2, Math.max(.6, sau * .16)), m, tuong, .35); continue;
    }
    for (let i = 0; i < 4; i++) {   // cửa sổ ở hai mặt ngắn, tường hông để trơn hay lác đác
      C.tra(K); const l = C.xoay(i, w, sau); b.tangZ = [0, ht]; b.tam(0, l, 0, h, 0, tuong); const ngan = (i % 2 === 1) === (w >= sau); if (!ngan && (r + i) % 3) continue;
      for (let f = 0; f < T; f++) { const n = Math.max(1, Math.round(l / 3)), q = l / n; for (let j = 0; j < n; j++) { if (!ngan && (j + f + r) % 3) continue; const g = Math.min(1.5, q * .56), e = q * (j + .5); b.tam(e - g / 2, e + g / 2, ht * f + (f ? .95 : ngan ? .1 : 1), ht * f + Math.min(ht - .45, 2.45), .03, [(r + f) % 3 ? 'kinh_o' : 'cua_go_kinh', ['#e6e6e0', '#6a4a36', '#5a6a64'][(r + i) % 3], '#36464c']); } if (f && ngan) b.hop(0, l, ht * f - .1, ht * f + .08, 0, .12, son('#c8c2b2'), 'lr'); }
    }
    C.tra(K);
    if (loai < 13) {   // chống nóng : khung mái tôn trên sân thượng, phủ hết hay một phần
      const m = ['s_ton', (loai < 7 ? DO : loai < 10 ? XANH : loai < 11 ? LAM : XAM)[r % (loai < 7 ? 5 : loai < 10 ? 4 : loai < 11 ? 2 : 3)]], het = r % 3, dai = w >= sau, v = (dai ? w : sau) * (het ? 1 : .6), z = h + (het === 2 ? .3 : 2.1), [W0, S0] = dai ? [v, sau] : [w, v];
      C.maiBang(w, sau, h, tuong, .75, .05); if (het !== 2) for (const [p, q] of [[.15, -.15], [W0 - .15, -.15], [W0 - .15, -S0 + .15], [.15, -S0 + .15]]) b.hop(p - .05, p + .05, h, z, q - .05, q + .05, son('#7c8284'), 'td');
      if (r & 4) C.maiHoi(W0, S0, z, Math.min(1.3, S0 * .14), m, m, .25); else { const q = [[-.25, z, .25], [W0 + .25, z, .25], [W0 + .25, z + .5, -S0 - .2], [-.25, z + .5, -S0 - .2]]; b.mat(...q, m, [[0, 0], [W0, 0], [W0, S0], [0, S0]]); }
    } else if (loai < 16) C.maiBon(w, sau, h, Math.min(2.6, Math.min(w, sau) * .3), ['n_do', GACH[r % 3]], .4);
    else { C.maiBang(w, sau, h, tuong, .8, .08); const tu = Math.min(2.6, w * .4), ts = Math.min(3.4, sau * .4); if (loai < 19) { b.hop(w - tu, w, h, h + 2.4, -sau, -sau + ts, tuong, 'd'); } }
    if (loai > 8 && r % 3 && h > 5) { const z = h + (loai < 13 ? 2.75 : loai < 16 ? 2.2 : 2.45), p = w * .72, q = -sau * .78; if (loai >= 16) { b.hop(p - .7, p + .7, z, z + .95, q - .45, q + .45, son(r & 1 ? '#c8d0d4' : '#dde2e4'), 'd'); } }
  }
}
export function dungLoi({ J, tho, sang, vN, nhom, camPos, ds = [], che = () => false }) {   // ds : danh sách chung của thanh_pho.js (để đo che khuất) ; che(e) : khối bị nhà che
  const o = [...new Set([...Object.keys(J.cells), ...Object.keys(tho)])].map(c => { const [i, j] = c.split(',').map(Number), t = tho[c]; return { x: (i + .5) * O, y: (j + .5) * O, k: [...(J.cells[c]?.k || []), ...(t?.k || []).map(q => [...q.slice(0, 6), (Number.isFinite(q[6]) ? q[6] : 7) & 0x7fff])], t, m: null }; }).filter(e => e.k.length);
  // mỗi ô chia 3 × 3 lưới con (~104 m) : đứng dưới phố, lưới con khuất sau dãy nhà mặt phố thì thôi vẽ (che_khuat.js)
  const dung1 = e => { const N = 3, con = new Map(); for (const q of e.k) { const i = Math.min(N - 1, Math.max(0, Math.floor((q[0] - e.x + O / 2) / (O / N)))), j = Math.min(N - 1, Math.max(0, Math.floor((q[1] - e.y + O / 2) / (O / N)))); (con.get(i * N + j) || con.set(i * N + j, []).get(i * N + j)).push(q); }
    e.ms = []; for (const k of con.values()) { const C = congCu({ W: (x, y) => [x, y], sang, vN, them: m => { m.matrixAutoUpdate = false; m.userData.khongBong = true; nhom.add(m); const s = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); const c = { m, c: s.center, r: s.radius, rieng: 1 }; e.ms.push(c); ds.push(c); } }); dungO(k, C); C.dong('loi_pho'); } e.m = e.ms[0]?.m || null; };
  const bo = e => { for (const c of e.ms) { nhom.remove(c.m); c.m.geometry.dispose(); const i = ds.indexOf(c); if (i >= 0) ds.splice(i, 1); } e.ms = []; e.m = null; };
  const kc = e => Math.hypot(Math.max(0, Math.abs(e.x - camPos.x) - O / 2), Math.max(0, Math.abs(e.y + camPos.z) - O / 2));
  return { o, khung(cao, dut) {   // mỗi khung hình dựng nhiều nhất một ô ; dut : dựng hết một lần (bản đồ từ trên cao)
    const xa = cao ? 1e9 : 20000 + Math.min(26000, Math.max(0, camPos.y - 600) * 9); let g = null, dg = 1e9;
    for (const e of o) { const d = kc(e), v = d < xa; if (e.m) { for (const c of e.ms) { c.xaOk = v; c.m.visible = v && !che(c); } if (e.t?.tho) e.t.tho.visible = !v; if (d > 1.6 * xa + 12000) { bo(e); if (e.t?.tho) e.t.tho.visible = true; } } else if (v && d < dg) { dg = d; g = e; } }
    if (g) { dung1(g); if (dut) this.khung(cao, dut); }
  } };
}
// bỏ nhà nào đứng chồng lên khối va chạm đã có (tòa lớn dựng riêng) : thử 5 × 5 điểm ở độ cao z
export function locLoi(J, khoi, z) {
  const S = 1536, luoi = new Map(); for (const e of khoi) { const [a, b] = e; if (b[0] - a[0] < 80 || b[1] - a[1] < 80 || a[2] > z || b[2] < z || b[0] - a[0] > 40000) continue; for (let i = Math.floor(a[0] / S); i <= Math.floor(b[0] / S); i++) for (let j = Math.floor(a[1] / S); j <= Math.floor(b[1] / S); j++) { const c = i * 4096 + j; let l = luoi.get(c); if (!l) luoi.set(c, l = []); l.push(e); } }
  const trong = (x, y) => (luoi.get(Math.floor(x / S) * 4096 + Math.floor(y / S)) || []).some(([a, b, P]) => x > a[0] && x < b[0] && y > a[1] && y < b[1] && P.every(([p, q, r, d]) => p * x + q * y + r * z <= d));
  for (const v of Object.values(J.cells)) v.k = v.k.filter(([x, y, w, d, a]) => { const c = Math.cos(a), s = Math.sin(a); let n = 0; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) { const p = i * w / 4.2, q = j * d / 4.2; if (trong(x + p * c - q * s, y + p * s + q * c)) n++; } return n < 3; });
}
