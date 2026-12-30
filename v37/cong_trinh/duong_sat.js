// Đường sắt Hà Nội – Hải Phòng qua thành phố (30/12/2026) : từ Ngô Quyền qua ga Hải Dương tới chỗ nối với cau_phu_luong.js, chắn tàu Thanh Niên, bụi cây hai bên ray phía bắc phố Cựu Khê.
// Đo : tim ray theo OSM, khớp ảnh vệ tinh ở Thanh Niên ; chắn tàu, chòi gác, bụi cây theo Street View 6/2025 (đã cất, không đi lại). Đoán : chỗ rẽ hai đầu ga, các chỗ cắt đường phía tây ga.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { boKhoiTho, congCu } from './cong_cu.js';
const M = 39.37, W = (x, y) => [x, y];
const TAY = [[-118432, 11570], [-116055, 12398], [-94967, 20308], [-94325, 20540], [-87305, 23208], [-85720, 23866], [-83906, 24539], [-82152, 25169], [-80308, 25855], [-72054, 29012], [-70430, 29609], [-68082, 30465], [-67101, 30755], [-66188, 31026], [-63604, 31682], [-62026, 31957], [-60232, 32259], [-57016, 32616], [-54467, 32776], [-51882, 32818], [-50863, 32772], [-49364, 32627], [-46540, 32324], [-42887, 31620], [-39107, 30827], [-34941, 29938]];
const DONG = [[-14500, 25639], [-12084, 25152], [-10131, 24709], [-9560, 24588], [-4017, 23407], [1445, 22209], [1897, 22130], [14899, 19407], [31500, 15964]];
// chỗ cắt đường : khoảng x hai mép đường
export const CAT = [[-95250, -94050], [-72180, -71930], [-66310, -66060], [-52200, -51560], [-32420, -32080], [-17690, -17570], [1190, 2260]];
const HAI = [[1190, 1300], [1890, 2260]];   // quãng ray nằm trên vỉa hè ở Thanh Niên
const noi = (P, x) => { for (let i = 0; i + 1 < P.length; i++) if (x <= P[i + 1][0]) return P[i][1] + (P[i + 1][1] - P[i][1]) * (x - P[i][0]) / (P[i + 1][0] - P[i][0]); return P.at(-1)[1]; };
// chia 24 m, thêm điểm ở mép chỗ cắt ; mỗi đoạn [p, q, cắt đường ?]
const doan = P => { const X = new Set(P.map(p => p[0])); for (const c of [...CAT, ...HAI]) for (const x of c) if (x > P[0][0] && x < P.at(-1)[0]) X.add(x); const A = [...X].sort((a, b) => a - b), o = [];
  for (let i = 0; i + 1 < A.length; i++) { const k = Math.max(1, Math.round((A[i + 1] - A[i]) / M / 24)); for (let j = 0; j < k; j++) { const x = A[i] + (A[i + 1] - A[i]) * j / k, y = A[i] + (A[i + 1] - A[i]) * (j + 1) / k; o.push([[x, noi(P, x)], [y, noi(P, y)], CAT.some(([a, b]) => x >= a - 1 && y <= b + 1)]); } } return o; };
// đầu các đường ray trong ga (ga.js) nối vào đường chính
const DTAY = [[-29053, 29139], [-29045, 29314], [-29038, 29488]], DDONG = [[-19767, 27197], [-19759, 27371], [-19752, 27546]];
const RE = [...DTAY.map((p, i) => [[-34941, 29938], [-33600, 29683 + i * 30], [-32000, 29488 + i * 100], p]), ...DDONG.map((p, i) => [p, [-17600, 26494 + i * 90], [-16100, 26022 + i * 35], [-14500, 25639]])];
const TUYEN = [doan(TAY), doan(DONG), ...RE.map(doan)];
const dai = ([p, q], r) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = -(q[1] - p[1]) / l * r * M, y = (q[0] - p[0]) / l * r * M; return [[p[0] - x, p[1] - y], [q[0] - x, q[1] - y], [q[0] + x, q[1] + y], [p[0] + x, p[1] + y]]; };
const CHOI = [[2315, 21535], [2690, 21470], [2740, 21770], [2365, 21835]];   // chòi gác
export const boThua = J => { for (const T of TUYEN) { const K = T.filter(d => !d[2]).map(d => dai(d, 3.4)); for (let i = 0; i < K.length; i += 12) boKhoiTho(J, K.slice(i, i + 12)); } boKhoiTho(J, [CHOI]); };
const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
// bụi cây hai bên ray, từ Thanh Niên tới góc Hòa Bình và quãng ngắn phía tây
export const CAY = []; { let i = 0;
  const hang = (x0, x1, o, h0, thua) => { for (let x = x0; x < x1; x += (1.1 + rnd(++i) * .9) * M) { if (rnd(i + 900) < thua) continue; const h = h0 * (.75 + rnd(i + 300) * .6), u = o + (rnd(i + 600) - .5) * .9; CAY.push([Math.round(x), Math.round(noi(DONG, x) + u * M), 'cay_bui', +h.toFixed(1), +(h * (1.1 + rnd(i + 77) * .4)).toFixed(1), 2]); } };
  hang(2750, 14300, -4.4, 1.7, .08); hang(3300, 14300, -6.3, 1.5, .2); hang(2500, 14300, 4.2, 1.2, .25); hang(-3600, 1000, 4.4, 1.2, .3); hang(-3600, 700, -4.4, 1.1, .35);
  CAY.push([1070, 22290, 'sau', 8, 6.5, 2], [2620, 22360, 'bang', 8.5, 8, 2], [2900, 21780, 'cay_cut', 7, 2.6, 2]); }
const CHAN = [[[1180, 22555], [860, 22625]], [[1040, 22110], [720, 22180]], [[2290, 22300], [2610, 22235]], [[2275, 21935], [2595, 21870]]];   // bốn giàn chắn kéo sang hai bên
export const khoi = () => { const K = [langTru({ p: CHOI, z: [HE - M, HE + 3.2 * M] })]; for (const [a, b] of CHAN) K.push(langTru({ p: dai([a, b], .3), z: [HE - M, HE + 1.1 * M] })); return K; };
export function dung({ sang, vN, them }) {
  const C = congCu({ W, sang, vN, them }), { khung, son, bong } = C, DA = ['da', '#8f8a80'], TAVET = ['be_tong', '#a8a296'], RAYM = son('#6a5448'), NHUA = ['be_tong', '#b2aca0'], DO = son('#c23a30'), TR = son('#e8e6e0'); let b, D; const mo = () => { [b, D] = C.mo(); };
  const ve = ([p, q, cat], sau) => { const he = cat && (p[0] < -90000 || p[0] > 1000) && HAI.some(([a, b]) => p[0] >= a - 2 && q[0] <= b + 2), l = khung(p, q, cat ? he ? .045 : 0 : 0);
    if (cat) { b.mat([0, -.03, 1.35], [l, -.03, 1.35], [l, -.03, -1.35], [0, -.03, -1.35], NHUA); b.nho(() => { for (let s = 0; s < l; s += 1.2) b.hop(s, s + .07, -.06, -.024, -1.35, 1.35, son('#4c4a48'), 'b'); }); for (const u of [-.5, .5]) { b.hop(0, l, -.1, -.008, u - .035, u + .035, son('#8c8078'), 'b'); b.hop(0, l, -.1, -.02, u + (u < 0 ? .035 : -.1), u + (u < 0 ? .1 : -.035), son('#2e2c2a'), 'b'); } return; }
    b.mat([0, .14, 1.35], [l, .14, 1.35], [l, .14, -1.35], [0, .14, -1.35], DA, [[0, 0], [l / 2, 0], [l / 2, 1.35], [0, 1.35]]);   // nền đá, hai mái dốc
    b.mat([0, -.1, 2.1], [l, -.1, 2.1], [l, .14, 1.35], [0, .14, 1.35], DA, [[0, 0], [l / 2, 0], [l / 2, .4], [0, .4]]); b.mat([l, -.1, -2.1], [0, -.1, -2.1], [0, .14, -1.35], [l, .14, -1.35], DA, [[0, 0], [l / 2, 0], [l / 2, .4], [0, .4]]);
    for (const u of [-.5, .5]) b.hop(0, l, .14, .34, u - .035, u + .035, RAYM, 'b'); b.nho(() => { for (let s = .35; s < l; s += .72) b.hop(s - .12, s + .12, .1, .21, -.95, .95, TAVET, 'b'); }); };
  TUYEN.forEach((T, k) => { for (let i = 0; i < T.length; i += 10) { mo(); T.slice(i, i + 10).forEach(d => ve(d)); C.dong(`đường sắt ${k}_${i}`); } });
  // bãi cỏ giữa vỉa hè bắc phố Cựu Khê và hàng bụi
  const CO = ['co', '#6a7f45'], coY = x => 21100 - (x - 4500) * .2083; for (let x = 2820; x < 11800; x += 1800) { mo(); const l = khung([x, coY(x)], [x + 1800, coY(x + 1800)]); for (let i = 0; i < 4; i++) { const s0 = l * i / 4, s1 = l * (i + 1) / 4, r = k => { const X = x + 450 * k; return -(noi(DONG, X) - 3 * M - coY(X)) / M; }; b.mat([s0, -.045, 0], [s1, -.045, 0], [s1, -.045, r(i + 1)], [s0, -.045, r(i)], CO, [[s0 / 3, 0], [s1 / 3, 0], [s1 / 3, -r(i + 1) / 3], [s0 / 3, -r(i) / 3]]); } C.dong('bãi cỏ Cựu Khê ' + x); }
  // chắn tàu Thanh Niên : giàn sắt đỏ trắng trên bánh xe
  mo(); for (const [p, q] of CHAN) { const l = khung(p, q); for (const [z, r] of [[.25, .04], [.62, .025], [1.02, .04]]) for (let s = 0; s < l - .01; s += l / 8) b.hop(s, s + l / 8, z - r, z + r, -r, r, Math.round(s / l * 8) % 2 ? TR : DO, ''); for (let i = 0; i <= 8; i++) b.hop(l * i / 8 - .025, l * i / 8 + .025, .2, 1.04, -.025, .025, DO, 'd'); for (const s of [.25, l - .25]) { b.hop(s - .05, s + .05, .1, .25, -.45, .45, DO, ''); for (const o of [-.42, .42]) b.hop(s - .1, s + .1, 0, .2, o - .04, o + .04, son('#2c2c2c'), ''); } b.hop(l / 2 - .28, l / 2 + .28, .42, .98, .05, .07, DO, ''); b.hop(l / 2 - .2, l / 2 + .2, .64, .76, .071, .08, TR, ''); }
  // biển chữ thập, đèn báo tàu
  for (const [x, y, h] of [[1130, 22480, 1], [2330, 21990, -1], [2230, 22420, 1], [1080, 21990, -1]]) { khung([x, y], [x + h * -100, y]); for (let i = 0; i < 6; i++) b.hop(-.05, .05, i * .5, i * .5 + .5, -.05, .05, i % 2 ? TR : DO, 'd'); for (const k of [-1, 1]) { const u = .62, v = .3, w = .075; for (const [f, m] of [[1, TR], [-1, TR]]) { const o = f * .07, P = [[-u - w * k, 3.2 - v * k + w], [-u + w * k, 3.2 - v * k - w], [u + w * k, 3.2 + v * k - w], [u - w * k, 3.2 + v * k + w]].map(([s, z]) => [s, z, o]); b.mat(...P, m); b.mat(P[1], P[0], P[3], P[2], m); const R = P.map(([s, z]) => [s * .86, 3.2 + (z - 3.2) * .62, o * 1.15]); b.mat(...R, DO); b.mat(R[1], R[0], R[3], R[2], DO); } } b.hop(-.34, .34, 2.35, 2.62, -.03, .05, son('#26282a'), ''); for (const s of [-.2, .2]) b.hop(s - .08, s + .08, 2.41, 2.57, .05, .09, son('#a03028'), ''); }
  C.dong('chắn tàu Thanh Niên');
  // chòi gác : tường vàng nhạt, mái tôn dốc ra phố, bạt đen, bàn ghế để ngoài nhờ đồ vỉa hè
  mo(); { const w = khung([2365, 21835], [2315, 21535]), sau = 9.6, V = ['v_vang', '#e4d8b0']; b.tangZ = [0, 3]; const lo = [[.8, 1.75, .05, 2.2], [2.5, 4, .95, 2.2], [4.8, 6.4, .95, 2.2]].filter(o => o[1] < w - .3); b.tuong(0, w, 0, 3, 0, V, lo, .14); for (const [a, e, z, y] of lo) b.tam(a, e, z, y, -.12, z < .5 ? ['cua', '#5a7a74'] : ['cua_kinh', '#d8dcd8', '#3c4a4c']); const K = C.luu(); for (const i of [1, 2, 3]) { C.tra(K); const l = C.xoay(i, w, sau); b.tam(0, l, 0, 3, 0, V); if (i !== 2) b.tam(l * .35, l * .6, 1, 2.1, .02, ['cua_kinh', '#d8dcd8', '#3c4a4c']); } C.tra(K);
    b.mat([-.4, 2.85, 1.9], [w + .4, 2.85, 1.9], [w + .4, 3.35, -sau - .3], [-.4, 3.35, -sau - .3], ['t_song', '#7fa6b0'], [[0, 0], [w / 1.2, 0], [w / 1.2, 9], [0, 9]]); b.mat([w + .4, 2.83, 1.9], [-.4, 2.83, 1.9], [-.4, 3.33, -sau - .3], [w + .4, 3.33, -sau - .3], ['t_song', '#8c9a9c'], [[0, 0], [w / 1.2, 0], [w / 1.2, 9], [0, 9]]); for (const s of [0, w / 2, w]) b.hop(s - .04, s + .04, 0, 2.84, 1.76, 1.84, son('#8c9292'), 'd'); C.chuV(.6, w - .6, 2.4, 2.8, .03, 'GÁC CHẮN THANH NIÊN', '#a02a22'); }
  C.dong('chòi gác chắn tàu Thanh Niên');
  return C.chu;
}
