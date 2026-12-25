// Đoạn Lê Thanh Nghị (phía đông) có 4 nhà vẽ lại bằng ChatGPT. node le_thanh_nghi.mjs <v37> : ghi nha/le_thanh_nghi.json, thêm khối vào tp/khoi_do.json (chạy lại được ; chạy sau do_pho.py, chi_tiet.py, via.py)
// Vị trí : góc nhìn từ 3 điểm chụp Street View 6/2025 (20.9344748,106.3206713 ; 20.9342874,106.3206816 ; 20.9335445,106.3207372), sai số khoảng 1–2 m theo chiều dọc phố và chiều sâu.
// cg_A, cg_95, cg_F, cg_D đúng chỗ, đúng thứ tự ; các nhà xen giữa chỉ là mẫu gần giống (số tầng, bề ngang nhìn trên ảnh), chưa đo kỹ.
import { readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const V = resolve(process.argv[2]), { mauNha } = await import(pathToFileURL(V + '/nha/mau.js')), doc = f => JSON.parse(readFileSync(V + f, 'utf8')), M = 39.37;
const TRUC = [[-64744, -26562], [-64697, -28261], [-64684, -28552], [-64669, -28909], [-64640, -31438], [-64627, -32639]];
// [mã, vách bắc y, vách nam y, mặt tiền x, sâu (m), thông số]
const tua = (k, h, q = {}) => { const { w, ...N } = mauNha(k, h); return { ...N, ...q }; }, cg = k => tua(k, 1);
const NHA = [
  ['LTN1', -26888, -27070, -64345, 11, tua('ong_moi', 4)], ['LTN2', -27070, -27251, -64342, 11, tua('bien_lon', 5, { t: 2, mau: '#e0cf86', mai: { k: 'ton', m: '#9a4038' } })],
  ['LTN_A', -27252, -27559, -64340, 12, cg('cg_A')], ['LTN4', -27560, -27765, -64336, 12, tua('quay_ton', 6, { t: 3, mau: '#e4d8bc', mai: { k: 'san', ton: '#9a4038' } })], ['LTN5', -27766, -27970, -64333, 12, tua('cua_hang', 2, { t: 3, mau: '#d8d8d4' })],
  ['LTN95', -27971, -28317, -64330, 14, { so: '95', ...cg('cg_95') }],
  ['LTN7', -31253, -31410, -64112, 9, tua('mot_tang', 3)], ['LTN113', -31411, -31569, -64112, 11, { so: '113', ...tua('quay_ton', 3, { t: 3, mau: '#e6e4dc' }) }],
  ['LTN_F', -31570, -31719, -64112, 12, cg('cg_F')], ['LTN_D', -31720, -31861, -64111, 12, cg('cg_D')], ['LTN11', -31862, -32001, -64110, 12, tua('bit_kinh', 2, { t: 3, mau: '#e6e6e0' })]];
const BO = ['EZVV7C', 'RKY2KK', 'EX2HPR', 'J5MBDC', 'WCY6LJ', 'CXE55W', 'FBPXWZ'];
const D = doc('/tp/khoi_do.json'); D.da = D.da.filter(e => !/^LTN/.test(e.ma || ''));
for (const [ma, y0, y1, x, sau, N] of NHA) {   // mặt tiền song song với tim đường
  let i = 0; while (i < TRUC.length - 2 && TRUC[i + 1][1] > (y0 + y1) / 2) i++; const [a, b] = [TRUC[i], TRUC[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], g = [x, (y0 + y1) / 2], q = (s, d) => [g[0] + u[0] * s + n[0] * d, g[1] + u[1] * s + n[1] * d].map(v => +v.toFixed(1)), r = (y0 - y1) / 2, P = [q(-r, 0), q(r, 0), q(r, sau * M), q(-r, sau * M)];
  D.da.push({ p: P, h: 400, g: 0, m: 'xam', w: N.mau, ma, ...(N.so ? { so: N.so, mt: [...P[0], ...P[1]] } : {}), ph: 1 }); }
D.bo = [...new Set([...D.bo, ...BO])].sort(); writeFileSync(V + '/tp/khoi_do.json', JSON.stringify(D));
writeFileSync(V + '/nha/le_thanh_nghi.json', '{"ten":"Lê Thanh Nghị","truc":' + JSON.stringify(TRUC) + ',"nha":[\n' + NHA.map(e => JSON.stringify({ ma: e[0], ...e[5] }).replace(/(ĐC ?: ?)[^"]*?( - )/gi, '$1Lê Thanh Nghị$2')).join(',\n') + '\n]}\n');
// cây che biển nhà 95 : dời sang ranh giới bên trái như trên ảnh
// khoảng trống giữa vỉa hè và nhà F, D : lát gạch luôn cho đến chân nhà
const W = doc('/tp/via.json'), cay = W.cay.find(c => c[0] === -64405 && c[1] === -28185), LAT = [-64290, -32001, -64104, -32001, -64104, -31253, -64290, -32001, -64104, -31253, -64290, -31253], he = W.he['-6,-3']; if (cay) [cay[0], cay[1]] = [-64413, -27955];
if (!he.join().includes(LAT.join())) he.push(...LAT); writeFileSync(V + '/tp/via.json', JSON.stringify(W));
console.log(NHA.length, 'nhà');
