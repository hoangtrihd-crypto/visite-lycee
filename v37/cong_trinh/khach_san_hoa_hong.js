// Khuôn viên khách sạn Hoa Hồng, số 3 Hồng Quang (29/12/2026), dựng để lưu giữ trước khi bị phá : nhà hàng, cầu nối, dãy quán mái bằng, các nhà mái ngói và mái tôn sau lưng.
// Tòa chính năm tầng ở hong_quang.js. Theo 14 ảnh báo 1/2025 và ảnh từ trên cao của LE ; chân nhà : mái trên ảnh vệ tinh trừ độ ngả (.35 m mỗi mét cao). Đoán : trong nhà, tường khuất, phía sau nhà hàng.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { boDo } from './toa_lon.js';
const M = 39.37;
// [trái, phải khi đứng ngoài nhìn mặt chính, sâu, cao]
const NHA = {
  hang: [[-21530, 1605], [-21430, 670], 17.6, 7.2], quan: [[-22115, 2470], [-22015, 1510], 9, 4.1],
  ton: [[-20790, 2960], [-20600, 2130], 21, 4.6], xanh: [[-20370, 3010], [-20430, 3440], 9.4, 5.2], ngoiA: [[-20380, 1400], [-20410, 1730], 8, 4], ngoiB: [[-20060, 1130], [-20120, 1810], 7.2, 4], vang: [[-20390, 3400], [-20350, 3120], 6, 3.4],
};
const day4 = ([A, B, s]) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = -(B[1] - A[1]) / l * s * M, v = (B[0] - A[0]) / l * s * M; return [A, B, [B[0] + u, B[1] + v], [A[0] + u, A[1] + v]]; };
export const boThua = J => boKhoiTho(J, [[[-22330, 2560], [-22200, 1420], [-20900, 1440], [-21150, 2560]], [[-22650, 3860], [-22520, 3040], [-21500, 3020], [-21700, 3950]], [[-21600, 1700], [-21400, 600], [-20650, 640], [-20800, 1760]], [[-20900, 4200], [-20820, 2000], [-19700, 2050], [-19920, 3480], [-20340, 4200]], [[-20790, 1840], [-20700, 1100], [-19980, 1080], [-20050, 1880]]]);
export const khoi = () => Object.entries(NHA).map(([, e]) => langTru({ p: day4(e), z: [HE - M, HE + e[3] * M] }));
export const CAY = [[-21900, 2700, 'cay_non', 4.4, 3.4], [-22330, 1520, 'sau', 9.5, 11], [-22230, 1750, 'bang', 8.6, 9], [-22330, 1960, 'sau', 7.6, 7], [-22280, 3500, 'da_si', 6.4, 8], [-22220, 3230, 'cay_cut', 4.4, 4.6], [-22100, 3850, 'sau', 7, 7.6], [-21960, 4060, 'xoai', 6.4, 6.6], [-20960, 2250, 'sau', 7.6, 7.4], [-20930, 2080, 'nhan', 6.4, 6], [-20940, 3330, 'cay_non', 5, 3.6], [-20930, 3650, 'nhan', 5.6, 4.6], [-20960, 2760, 'cay_non', 5.6, 3.4], [-20620, 1240, 'xoai', 6, 6.4], [-19860, 1500, 'sau', 8, 8], [-20300, 960, 'nhan', 7, 7], [-20050, 980, 'sau', 8.6, 9], [-20180, 3700, 'sau', 8, 8], [-20060, 3560, 'xoai', 6, 6], [-19850, 3880, 'nhan', 6.4, 6.2]].map(q => [...q, 2]);
export function dung({ sang, vN, them }) {
  const C = congCu({ W: (x, y) => [x, y], sang, vN, them }), H = boDo(C), { khung, luu, tra, son, bong, maiHoi, maiBon, nha, chuV } = C; let b, D;
  const mo = () => { [b, D] = H.mo(); }, BT = ['s_loang', '#a89a7a'], DAM = ['s_loang', '#8a8474'], KEM = ['s_mua', '#e4d49c'], KEMS = son('#d8c68c'), HONG = ['s_mua', '#e0a49c'], NAU = ['cua_kinh', '#3e3a34', '#4a5250'], hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  mo();
  // ---- nhà hàng hai tầng : tầng trên lùi vào dưới mái bê tông dày đua xa, ban công hồng chạy quanh, ô lấy sáng trên mái
  { const [A, B, s, h] = NHA.hang, w = khung(A, B), K = luu(); H.quanh(w, s, (i, l) => { b.tangZ = [0, h]; b.tam(0, l, 0, 3.3, -.6, i ? ['s_mua', '#d8cfb4'] : ['s_mua', '#c9dfe0']); b.tam(0, l, 3.3, h - .5, 0, KEM); const n = i % 2 ? 4 : 6, c = l / n;
      for (let j = 0; j < n; j++) { const m = c * (j + .5), r = i ? .8 : [.7, 1.2, 1.2, 1.2, 1.2, .7][j]; H.kinh(m - r, m + r, 4.6, 6.1, .03, { k: '#3c4442', kh: '#b8b09a', dung: r > 1 ? 3 : 1 }); if (i) b.tam(m - .7, m + .7, 1, 2.4, -.57, NAU); }
      if (!i) { b.tam(1, 5, .1, 2.7, -.57, ['cua_kinh', '#e4e8e4', '#4a6a6a']); b.tam(c * 2.2, c * 3.8, .1, 2.8, -.57, son('#4a3230')); b.tam(c * 4.2, c * 5.6, .8, 2.5, -.57, ['cua_kinh', '#e4e8e4', '#4a6a6a']); for (const x of [c * 2, c * 4]) b.hop(x - .22, x + .22, 0, 3.1, .3, .74, HONG, 'd'); }
      b.hop(-1.1, l + 1.1, 3.05, 3.4, -.6, 1.1, ['s_loang', '#b8a89a'], ''); b.hop(-1.1, l + 1.1, 3.4, 4.05, .95, 1.1, HONG, ''); b.hop(-1.5, l + 1.5, h - .5, h, -.6, 1.5, KEMS, ''); b.hop(-1.5, l + 1.5, h, h + .28, 1.3, 1.5, BT, ''); });
    bong(h + .02, ['bt_loang', '#8c887c'], -1.3, w + 1.3, -s - 1.3, 1.3); b.hop(w * .36, w * .62, h, h + 1, -s * .66, -s * .4, BT, 'd'); b.hop(w * .34, w * .64, h + 1, h + 1.18, -s * .69, -s * .37, DAM, ''); for (const o of [-s * .3, -s * .72]) b.hop(-1.3, w + 1.3, h, h + .14, o - .1, o + .1, DAM, 'd'); b.hop(w * .1, w * .3, h, h + 1.4, -s + .4, -s + 4, BT, 'd'); tra(K);
    b.hop(-1, w + 1, 0, .3, .5, 3.4, ['gach_men', '#a4624e'], 'd'); }
  // ---- cầu nối ba tầng hở giữa tòa chính và nhà hàng
  { const w = khung([-21400, 1840], [-21385, 1600]); for (const z of [3.2, 6.5]) { b.hop(-.6, w + .6, z, z + .3, -3.2, 0, DAM, ''); b.hop(-.6, w + .6, z + .3, z + 1.1, -.12, 0, BT, ''); b.hop(-.6, w + .6, z + .3, z + 1.1, -3.2, -3.08, BT, ''); } b.hop(-.6, w + .6, 9.3, 9.6, -3.4, .2, DAM, ''); for (const x of [.4, w / 2, w - .4]) for (const o of [-.2, -3]) b.hop(x - .16, x + .16, 0, 9.4, o - .16, o + .16, son('#c8b47c'), 'td'); }
  // ---- dãy quán mái bằng trước mặt : tường vàng cũ, mái bê tông mốc, phần thò ra sơn trắng, chữ HEAVEN COFFEE trên nóc
  { const [A, B, s, h] = NHA.quan, [w, z] = nha(A, B, s, [h], [['cua'], ['cua'], ['cua'], ['cua']], { m: KEM, vien: KEMS, nhip: 3.2, khungC: '#d8d4c8', kinh: '#46565a' }); C.maiBang(w, s, z, BT, .45, .4); for (const [x, o] of [[w * .3, -2.4], [w * .7, -5.4]]) b.hop(x, x + .7, z, z + 1.1, o - .7, o, son('#e4e2da'), 'd');
    b.hop(.4, 4.2, 0, 3.4, 0, 4.6, ['s_mua', '#eceeea'], 'd'); b.tam(1, 3.4, 1.1, 2.5, 4.63, son('#23292a')); chuV(1.3, 3.1, 1.5, 2.1, 4.65, 'RÀO', '#f0f0ec', { nen: '#23292a' }); b.hop(4.2, 14.5, 2.9, 3.25, 0, 3.4, son('#dfe2de'), ''); for (const x of [6.6, 9.2, 11.8, 14.2]) b.hop(x - .1, x + .1, 0, 2.9, 3.1, 3.3, son('#e8eae6'), 'td'); H.chu(w * .5, w * .8, z + .6, z + 1.25, .5, 'HEAVEN COFFEE', '#f4f4f0'); }
  C.dong('hh_truoc'); mo();
  // ---- xưởng mái tôn gỉ bốn dốc, có mảng tôn xanh mới ; nhà tôn xanh ngọc hồi ; mái vòm dài ; hai nhà ngói cũ
  { const [A, B, s, h] = NHA.ton, w = khung(A, B); H.quanh(w, s, (i, l) => { b.tangZ = [0, h]; b.tam(0, l, 0, h, 0, i === 3 ? son('#5a5f62') : ['s_mua', '#b8b0a0']); const n = Math.round(l / 4), c = l / n; for (let j = 0; j < n; j++) b.tam(c * j + .8, c * (j + 1) - .8, .9, 3, .03, i === 3 ? son('#c8d0d0') : NAU); }); maiBon(w, s, h, 2.4, ['s_ton', '#957a66'], .7); hai([[w * .3, h + 1.2, -s * .3], [w * .3, h + 1.2, -s * .72], [w * .46, h + 2.42, -s * .66], [w * .46, h + 2.42, -s * .4]], ['s_ton', '#46585e']); hai([[w * .62, h + 1.62, -s * .42], [w * .86, h + .62, -s * .36], [w * .86, h + .62, -s * .52], [w * .62, h + 1.62, -s * .52]], ['s_ton', '#5a7a7c']); }
  { const [A, B, s, h] = NHA.xanh, w = khung(A, B), K = luu(); H.quanh(w, s, (i, l) => { b.tam(0, l, 0, h, 0, ['s_ton', i % 2 ? '#e0e4e2' : '#b8c4c0']); }); C.xoay(1, w, s); C.maiHoi(s, w, h, 1.7, ['s_ton', '#4c8480'], ['s_ton', '#e0e4e2'], .4); tra(K); }
  { const w = khung([-20520, 3460], [-20680, 4150]), s = 4.4, n = 6; for (let j = 0; j <= 5; j++) for (const o of [-.2, -s + .2]) b.hop(w * j / 5 - .05, w * j / 5 + .05, 0, 2.7, o - .05, o + .05, son('#6a7a78'), 'td'); for (let j = 0; j < n; j++) { const f = t => [2.7 + Math.sin(Math.PI * t) * .8, .3 - (s + .6) * t], [z0, o0] = f(j / n), [z1, o1] = f((j + 1) / n); hai([[-.3, z0, o0], [w + .3, z0, o0], [w + .3, z1, o1], [-.3, z1, o1]], ['s_ton', j === 2 || j === 3 ? '#a8ccc4' : '#4c8c84']); }
    b.nho(() => { for (let i = 0; i < 7; i++) { const x = 1.6 + i * 2.4; b.hop(x - .5, x + .5, .62, .68, -2.6, -1.7, son('#3a68b8'), ''); b.hop(x - .4, x + .4, 0, .62, -2.4, -1.9, son('#33589c'), 'td'); for (const e of [-.85, .85]) b.hop(x + e - .18, x + e + .18, 0, .42, -2.3, -1.95, son(i % 2 ? '#c8382c' : '#3a68b8'), 'd'); } }); }
  for (const [k, n] of [['ngoiA', 3], ['ngoiB', 6]]) { const [A, B, s, h] = NHA[k], w = khung(A, B), TX = ['s_loang', '#d8d2c2']; H.quanh(w, s, (i, l) => { b.tangZ = [0, 3]; b.tam(0, l, 0, 3, 0, TX); const c = l / (i % 2 ? 2 : n); for (let j = 0; j < (i % 2 ? 2 : n); j++) b.tam(c * (j + .5) - .5, c * (j + .5) + .5, j % 3 === 1 ? .05 : .9, 2.2, .03, ['cua_go', '#6a5040']); }); maiHoi(w, s, 3, 2.1, ['n_do', k === 'ngoiA' ? '#d4582c' : '#cc6034'], TX, .5); b.hop(-.5, w + .5, 5.05, 5.22, -s / 2 - .14, -s / 2 + .14, son('#c89a78'), ''); if (k === 'ngoiB') b.hop(w * .4, w * .4 + .5, 4.6, 6, -s * .36, -s * .28, son('#9a7a64'), 'd'); }
  { const [A, B, s, h] = NHA.vang, [w, z] = nha(A, B, s, [h], [['cua'], ['cua'], ['dac'], ['dac']], { m: ['s_mua', '#e0c060'], vien: son('#cbb060'), nhip: 2.8 }); C.maiBang(w, s, z, BT, .2, .3); }
  // sân bê tông cũ sau nhà : ô nứt
  C.dong('hh_sau');
  return C.chu;
}
