// Khối nhà quy hoạch cả dãy : Hồng Quang, Hoàng Hoa Thám, Đoàn Kết, Thanh Niên bắc, Trần Hưng Đạo bờ hồ, Phạm Ngũ Lão, Ngã Sáu, đầu Mạc Thị Bưởi và Ngân Sơn (27/12/2026). node quy_hoach.mjs <v37> : ghi nha/<phố>.json, thêm khối vào tp/khoi_do.json (sau le_loi.mjs, trước nan_pho.py).
// Số đo : quy_hoach.json (vách, tầng, màu, biển, đọc trên dãy ảnh dài Street View 6/2025). Ở đây chỉ đổi chữ viết tắt thành thông số nhà.
// anh : mã mặt tiền ChatGPT trong cg_nha.py (thay cua, l, mai, cao) | cua : C cuốn, X sắt xếp, K kính, G gỗ kính, M mở, S cổng sắt | l (từng tầng trên, từ tầng 2) : t ban công tiện, s sắt, i inox, b bê tông, k kính, c cửa sổ, r tường trơn | mai : b bằng, t tôn, g mũ tam giác, n ngói | lui : sân trước (m) | cao : cao từng tầng đo trên ảnh (chieu_cao.py) ; tầng không thấy : tang.mjs tính theo loại nhà
import { readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, mau, dung } = await dayPho(V), M = 39.37;
const J = JSON.parse(readFileSync(new URL('./quy_hoach.json', import.meta.url), 'utf8'));
const pha = (m, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(m.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const noi = (T, d) => { if (d <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (d <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return T.at(-1)[1]; };
const GO = ['#6b3a24', '#5a3a2c', '#7a4a30', '#5a5a5c', '#8a8a88'], KINH = ['#4f6a76', '#5a7a86', '#44606c'];
const THAT = JSON.parse(readFileSync(new URL('./do_dac_that.json', import.meta.url)));
function nha(r, i) {
  const w = (r.b - r.a) / M, go = GO[i % 5], v = pha(r.mau, r.mau > '#b' ? .86 : 1.25), n = w > 7 ? 4 : w > 4.6 ? 3 : 2, nc = w > 9 ? Math.round(w * .85) : n, sang = r.mau > '#c';   // nc : số cánh cửa kính, nhà rộng thì kính gần kín mặt tiền
  const cua = { C: cuon(['#a4a8a6', '#b4aea0', '#8f9896'][i % 3]), X: keo(['#8a8c88', '#6a5c54', '#9a9a94'][i % 3]), K: { k: 'kinh', m: '#3a3e42', n: nc }, G: { k: 'go_kinh', m: go, n: nc }, M: mo, S: { k: 'sat', m: ['#6f7a78', '#4a4e50'][i % 2] } }[r.cua];
  const t1 = { cua }; if (r.bien) t1.bien = bien(r.bien[2] === '-' ? '' : r.bien[2], r.bien[0], r.bien[1], { cao: r.t === 1 ? 1.1 : .8 + (i % 3) * .2 });
  if (r.cua === 'M') t1.hang = ['tap_hoa', 'ban', 'do_choi'][i % 3]; if (r.mai === 't' && r.t === 1 || r.cua === 'M' && i % 2) t1.mai = i % 3 ? bat(['#4a6a8a', '#3f7a5c', '#a8443a'][i % 3], null, 1.4) : ton('#7a868a', 1.3); if (w > 9 && r.t > 2) t1.bac = 2;
  const cs = c => ({ k: 'cuaso', n, m: c }), T = { t: () => bc('tien', sang ? '#ece8de' : v, i % 2 ? 'go_kinh' : 'cuaso', go, { cua: { k: i % 2 ? 'go_kinh' : 'cuaso', n, m: go }, vien: son(v) }), s: () => bc('sat', '#3a3e40', 'cuaso', go, { cua: cs(go), vien: son(v) }), i: () => bc('inox', '#d8dcde', 'go_kinh', go, { cua: { k: 'go_kinh', n, m: go }, vien: son(v) }), b: () => bc('be_tong', r.mau, 'cuaso', go, { cua: cs(go), vien: son(v) }), k: () => kinh(pha(r.mau, .92), KINH[i % 3], { ra: .25, vien: son(v) }), c: () => tuong('cuaso', go, { cuaso: { n, m: go }, vien: son(v) }), r: () => ({ k: 'tuong' }) };
  const mai = { b: { k: 'bang', vien: v }, t: { k: 'ton', m: ['#6a7a80', '#5a7a94', '#8a5a50'][i % 3], ra: .6 }, g: { k: 'mu_tam_giac', m: r.mau, vien: v }, n: { k: 'ngoi', m: '#a04a36', ra: .5 } }[r.mai];
  const G = r.anh && mau('cg_' + r.anh, 1);   // anh : mặt tiền ChatGPT (cg_nha.py) ; giữ góc phố, sân, bề rộng của khối
  const N = G || { t: r.t, cao: r.cao || [], mau: r.mau, cu: [.2, .35, .3, .45, .25][i % 5], t1, l: [...r.l].slice(0, r.t - 1).map(c => T[c]()), mai };
  if (r.goc) N.goc = r.goc;   // hông nhìn ra phố bên (matBen trong nha.js)
  if (r.them) for (const [k, v] of Object.entries(r.them)) N[k] = k === 'l' ? N.l.map((e, i) => ({ ...e, ...v[i] })) : typeof v === 'object' ? { ...N[k], ...v } : v;   // chi tiết riêng của một nhà, chồng lên kiểu chung
  if (r.cong) N.cong = r.cong;   // nhà góc phố uốn cong, toạ độ map : f mặt tiền trái → phải nhìn từ ngoài phố, s hai góc sau
  if (r.lui) N.san = { lui: r.lui, k: 'sat', m: '#3a4244', r: Math.min(2.6, w * .45), v: i % 2 ? 'phai' : 'trai', rao: 'sat', mt: v };
  if (THAT[r.ma]) { const { hang, ...x } = THAT[r.ma]; Object.assign(N, x); if (hang === '') delete N.t1.hang; }   // đồ đạc, cục nóng thấy trên ảnh khảo sát (do_dac_that.json)
  return N;
}
for (const p of J.pho) {
  const NHA = Object.entries(p.nha).flatMap(([ben, R]) => R.map((r, i) => [ben, r.ma, r.a, r.b, r.sau || Math.min(16, Math.max(9, (r.b - r.a) / M * 2.4)) + r.lui, nha(r, i)]));
  dung({ ten: p.ten, tep: p.tep, dau: p.dau, TRUC: p.truc, CACH: (d, b) => noi(p.mat[b], d) * M, NHA, VIA: {} });
}
// Khối thô lấn lòng đường (kiểm tra góc phố 28/12/2026) : thay bằng khối cắt bớt cạnh +rộng (mét)
{ const f = V + '/tp/khoi_do.json', D = JSON.parse(readFileSync(f, 'utf8')), T = JSON.parse(readFileSync(V + '/tp/thanh_pho.json', 'utf8')), LUI = { TGKA5N: 1.6, MMEKVN: 2.4 };
  const tim = o => Array.isArray(o) ? (typeof o.at(-1) === 'string' && LUI[o.at(-1)] ? [o] : o.flatMap(tim)) : o && typeof o === 'object' ? Object.values(o).flatMap(tim) : [];
  for (const [x, y, L, W, a, h, ...r] of tim(T)) { const ma = r.at(-1), c = Math.cos(a), s = Math.sin(a), w = W / 2 - LUI[ma] * M; D.da = D.da.filter(e => e.ma !== 'LUI_' + ma); D.da.push({ p: [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, w], [-L / 2, w]].map(([i, j]) => [i * c - j * s + x, i * s + j * c + y].map(v => Math.round(v * 10) / 10)), h, g: 0, m: 'be', ma: 'LUI_' + ma }); if (!D.bo.includes(ma)) D.bo.push(ma); }
  // khối thô nhỏ (mái che trên ảnh vệ tinh) đứng giữa hè hoặc lòng đường
  for (const m of ['H5E7ZP', '4P3NKF', 'A7G26T', 'CG65BG', 'HPWD9J', 'GJDF48', 'X7SQ6V', 'WU7Q59', '9UTS2T', 'C4CYFK', 'US2C6L']) if (!D.bo.includes(m)) D.bo.push(m);
  D.bo.sort(); writeFileSync(f, JSON.stringify(D)); }
