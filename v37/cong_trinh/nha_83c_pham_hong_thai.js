// Nhà ba vòm cạnh số 85 Phạm Hồng Thái (đầu phố Nhà Thờ), nhà phố cổ màu vàng kem : khối thật đo trên ảnh Street View tháng 7/2017 đã nắn thẳng và ảnh LE gửi.
// Hai tầng, mỗi tầng ba vòm, tầng hai là hiên thụt vào sau hàng cột. Đoán : hai tường hông, mặt sau, mái phía sau, trong nhà, chữ Hán bên trái trên đỉnh.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { congCu } from './cong_cu.js';
import { chieuAnh } from './chieu_anh.js';
import { hoaVan } from './nha_co_hoa.js';
import { TO } from './nha_co_to.js';
const M = 39.37, P0 = [-9330.1, -6401.6], Q0 = [-9019, -6408.9], SAU = [[-9012, -5934.5], [-9315, -5927.4]], A0 = .1, A1 = 7.8, PI = Math.PI;   // s = mét tính từ x -9330, nhà chiếm s 0,1 đến 7,8
export const boNha = (DO, V) => { DO.da = DO.da.filter(e => e.ma !== 'PHT_83C'); const g = c => !(c[0] > -9360 && c[0] < -8990 && c[1] > -6600 && c[1] < -6400); for (const k of ['cay', 'that']) if (V[k]) V[k] = V[k].filter(g); };   // không có cây ngay trước cửa
export const khoi = () => [langTru({ p: [[-9022, -6408.8], ...SAU, [-9326, -6401.7]], z: [-50, HE + 9 * M] })];
export const XE = [];
export function dung({ sang, vN, them }) {
  const C = congCu({ W: (x, y) => [x, y], sang, vN, them }), { son } = C, A = TO.pht && chieuAnh(C, new URL('./anh/' + TO.pht.tep, import.meta.url).href, TO.pht.w, TO.pht.h, { trong: 1 });
  const [b, D] = C.mo(); C.khung(P0, Q0);
  const KEM = ['s_nhe', '#f0dcA4'.toLowerCase()], KEM2 = son('#e2cb9b'), TRONG = son('#a98a50'), TR = son('#e3e6ea'), VANG = son('#d9b45c'), SOI = ['d_rua', '#6e3f38'], SOIX = ['d_rua', '#b4bbc4'], TOI = son('#2b2825'), HONG = ['s_hong', '#c9bb98'], CUON = ['cuon', '#a6a8a9'], GO = '#4a3327', RIENG = [TR, VANG, SOI, SOIX, TOI];
  const bat = (k, o) => { const t = TO.pht?.[k]; if (t) A.bat(b, { hang: t.hang, o, bo: m => RIENG.includes(m) }); }, tat = () => A?.tat(b);
  const { vom, gio, tien, la, dauCot, ranh, oSoi, chum } = hoaVan(b, D, { tr: TR, tien: KEM2 });
  // ---- hộp nhà : hông, lưng, mái ngói thấp khuất sau tường chắn
  const sau = 12.05; b.tangZ = [0, 9];
  b.mat([A0, 0, -sau], [A0, 0, 0], [A0, 9, 0], [A0, 9, -sau], HONG); b.mat([A1, 0, 0], [A1, 0, -sau], [A1, 9, -sau], [A1, 9, 0], HONG); b.mat([A1, 0, -sau], [A0, 0, -sau], [A0, 9, -sau], [A1, 9, -sau], HONG);
  { const NG = ['n_tay', '#9a6248'], zm = 10.5, om = -6.4, u = [[0, 0], [6, 0], [6, 4.5], [0, 4.5]]; b.mat([A0, 9.02, -1], [A1, 9.02, -1], [A1, zm, om], [A0, zm, om], NG, u); b.mat([A1, 8.95, -sau - .3], [A0, 8.95, -sau - .3], [A0, zm, om], [A1, zm, om], NG, u); b.mat([A0, 9, -sau], [A0, 9, -1], [A0, zm, om], [A0, zm, om], HONG); b.mat([A1, 9, -1], [A1, 9, -sau], [A1, zm, om], [A1, zm, om], HONG); b.mat([A0, 9.03, 0], [A1, 9.03, 0], [A1, 9.03, -1.1], [A0, 9.03, -1.1], ['bt_loang', '#a8a294']); }
  // ================= tầng trệt
  const V = [[1.635, .765], [3.9, .88], [6.175, .775]], CT = [2.71, 5.09], ZA = 2.5, HA = .5; b.tangZ = [0, 4.3];
  bat('tret', [-.6, .6]);
  D.tuong([[A0, 0], [A1, 0], [A1, 4.3], [A0, 4.3]], [...[0, 2].flatMap(i => [vom(V[i][0], .95, ZA, V[i][1], HA), [[V[i][0] - .7, .14], [V[i][0] + .7, .14], [V[i][0] + .7, .7], [V[i][0] - .7, .7]]]), vom(3.9, .02, ZA, .88, HA)], 0, KEM, .3);
  b.hop(A0 - .02, 2.98, 0, .08, 0, .1, KEM2, 'bd'); b.hop(4.82, A1 + .02, 0, .08, 0, .1, KEM2, 'bd');
  for (const i of [0, 2]) { const [s, a] = V[i]; b.tam(s - a, s + a, .9, 3.05, -.28, CUON); b.tam(s - .75, s + .75, .05, .8, -.28, TOI); for (let j = 0; j < 6; j++) tien(s - .7 + 1.4 * (j + .5) / 6, -.1, .16, .52); b.hop(s - a - .2, s + a + .12, .86, .97, -.05, .15, TR, ''); b.hop(s - a - .16, s + a + .1, .8, .86, 0, .09, KEM2, 'bt'); }
  { const m = CUON; b.tam(3.02, 4.78, 2, 3.05, -.28, m); b.hop(3.02, 4.78, 1.94, 2, -.3, -.24, son('#8d9092'), 'b'); }
  tat();
  // trong nhà, sau cửa cuốn mở nửa : nền gạch, vách, tủ kính, bàn
  { const d = -3.6; b.mat([3.02, .03, 0], [4.78, .03, 0], [4.78, .03, d], [3.02, .03, d], ['gach_men', '#8c857a']); b.tam(3.02, 4.78, 0, 2.9, d, son('#4d4639')); b.mat([3.02, 0, d], [3.02, 0, -.3], [3.02, 2.9, -.3], [3.02, 2.9, d], son('#5a5142')); b.mat([4.78, 0, -.3], [4.78, 0, d], [4.78, 2.9, d], [4.78, 2.9, -.3], son('#5a5142')); b.mat([3.02, 2.6, d], [4.78, 2.6, d], [4.78, 2.6, -.3], [3.02, 2.6, -.3], son('#3a352d')); b.hop(3.1, 3.6, .03, 1.7, -2.4, -1.2, ['ke_hang', '#5b4a38', '#8d8676'], 'bd'); b.hop(4.15, 4.76, .03, .85, -2.2, -1, ['go', '#6b4a30'], 'd'); b.hop(3.2, 4.6, 0, .1, .02, .36, ['gach_men', '#9b9488'], 'bd'); }
  bat('tret', [-.6, .6]);
  for (const [s, a] of V) { gio(s, ZA, a, HA, 0, .15, 0, .09, TR); gio(s, ZA, a, HA, .15, .23, 0, .15, TR); b.hop(s - .12, s + .12, 2.98, 3.42, 0, .2, TR, 'bd'); D.vanh(s, 3.36, 0, .07, .19, .25, KEM2, 8, 0, 2 * PI); D.vanh(s, 3.06, 0, .05, .19, .23, KEM2, 8, 0, 2 * PI); b.hop(s - .17, s + .17, 3.42, 3.5, 0, .27, TR, 'b');
    for (const e of [-1, 1]) { const x = s + e * (a + .055); b.hop(x - .065, x + .065, .97, 2.36, 0, .09, TR, 'btd'); b.hop(x - .09, x + .09, .97, 1.08, 0, .12, TR, 'bd'); b.hop(x - .085, x + .085, 2.36, 2.42, 0, .13, TR, 'b'); b.hop(x - .11, x + .11, 2.42, 2.5, 0, .17, TR, 'b'); la(x - e * .01, 2.5, .08, .16, .28, VANG, 2); } }
  for (const s of CT) { b.hop(s - .32, s + .32, 0, .88, 0, .17, KEM2, 'bd'); oSoi(s - .1, s + .1, .17, .64, .17, SOI); b.hop(s - .37, s + .37, .88, .98, 0, .24, TR, 'b'); b.hop(s - .27, s + .27, .98, 1.3, 0, .17, TR, 'b'); for (const q of [-.14, 0, .14]) b.hop(s + q - .045, s + q + .045, 1.02, 1.12, .17, .185, SOI, 'b'); la(s, 1.13, .17, .42, .16, VANG, 4); ranh(s, .4, 1.3, 3.62, .12, 5); b.hop(s - .24, s + .24, 3.62, 3.7, 0, .19, TR, 'b'); dauCot(s, 3.7, 4.02, .32, .13, VANG); }
  // viền hạt quanh má vòm, gờ mắt đèn giữa
  for (const [a, e] of [[.72, 2.42], [3.02, 4.78], [5.4, 7.12]]) { const g = (s0, s1, z0, z1) => b.hop(s0, s1, z0, z1, 0, .025, TR, 'b'); g(a, e, 3.78, 3.81); g(a, a + .03, 3.2, 3.78); g(e - .03, e, 3.2, 3.78); }
  D.vanh(3.9, 3.65, 0, .1, .02, .1, son('#4a4d4e'), 10, 0, 2 * PI); D.vanh(3.9, 3.65, 0, .06, .1, .12, son('#d6d8d4'), 8, 0, 2 * PI);
  // dải ô sỏi xám trắng với con sơn vàng
  for (let i = 0; i < 13; i++) { const s = .3 + i * .575; if (CT.some(c => Math.abs(c - s - .18) < .16)) continue; oSoi(s, s + .36, 4.06, 4.17, .0, SOIX, .025); } for (let i = 0; i < 12; i++) { const s = .3 + i * .575 + .465; b.hop(s - .05, s + .05, 4.0, 4.22, 0, .1, VANG, 'b'); }
  tat(); bat('tang2', [-.35, .6]);
  b.hop(A0 - .04, A1 + .04, 4.24, 4.31, 0, .14, KEM2, 'b'); b.hop(A0 - .08, A1 + .08, 4.31, 4.43, 0, .26, KEM2, 'b'); b.hop(A0 - .12, A1 + .12, 4.43, 4.52, -.1, .34, KEM2, 'b'); tat(); b.hop(.36, .62, 2, 2.47, 0, .03, ['go', '#5b3820'], 'b');
  // ================= tầng hai : hiên thụt sau hàng cột
  const W = [[1.63, .725], [3.885, .835], [6.175, .775]], ZB = 7.4, HB = .42; b.tangZ = [4.5, 9.1]; bat('tang2', [-.35, .6]);
  D.tuong([[A0, 4.5], [A1, 4.5], [A1, 9.1], [A0, 9.1]], W.flatMap(([s, a]) => [vom(s, 5.58, ZB, a, HB), [[s - .67, 4.78], [s + .67, 4.78], [s + .67, 5.26], [s - .67, 5.26]]]), 0, KEM, .32);
  W.forEach(([s, a], i) => { const n = i === 1 ? 6 : 5; for (let j = 0; j < n; j++) tien(s - .67 + 1.34 * (j + .5) / n, -.13, 4.79, .46);
    gio(s, ZB, a, HB, 0, .14, 0, .1, TR); gio(s, ZB, a, HB, .14, .24, 0, .17, TR); b.hop(s - .12, s + .12, 7.86, 8.34, 0, .22, TR, 'bd'); for (const q of [-.06, 0, .06]) b.hop(s + q - .018, s + q + .018, 7.9, 8.26, .22, .24, TR, 'b'); b.hop(s - .19, s + .19, 8.34, 8.42, 0, .28, TR, 'b');
    for (const e of [-1, 1]) { const x = s + e * (a + .07); D.tien(x, .06, 5.62, [[.1, 0], [.1, .08], [.075, .1], [.09, .15], [.068, .2], [.06, 1.62]], TR, 8); dauCot(x, 7.2, 7.46, .15, .13, TR); const [p, q] = e < 0 ? [s - a - .1, s - .3] : [s + .3, s + a + .1]; oSoi(p, q, 8.17, 8.37, 0, SOI); } });
  for (const s of [2.7, 5.06]) { b.hop(s - .33, s + .33, 4.62, 5.5, 0, .1, KEM2, 'bd'); b.hop(s - .31, s + .31, 5.6, 5.74, 0, .2, TR, 'b'); b.hop(s - .23, s + .23, 5.74, 5.98, 0, .15, TR, 'b'); la(s, 5.8, .15, .34, .16, TR, 3); ranh(s, .34, 5.98, 8.18, .13, 4); dauCot(s, 8.18, 8.55, .27, .13, TR); b.hop(s - .21, s + .21, 8.55, 8.7, 0, .16, TR, 'b'); }
  b.hop(A0 + .3, A1 - .35, 5.46, 5.52, 0, .08, KEM2, 'bt'); b.hop(A0 + .28, A1 - .33, 5.52, 5.61, -.32, .15, TR, 'b'); b.hop(A0, A1, 4.52, 4.66, 0, .06, KEM2, 'bd');
  b.hop(A0 - .02, A1 + .02, 8.52, 8.58, 0, .07, TR, 'b');
  b.hop(A0 - .04, A1 + .04, 8.78, 8.86, 0, .14, KEM2, 'b'); b.hop(A0 - .08, A1 + .08, 8.86, 8.97, 0, .26, KEM2, 'b'); b.hop(A0 - .12, A1 + .12, 8.97, 9.08, -.2, .36, KEM2, 'b'); tat();
  // trong hiên : nền gạch, tường trong ba cửa vòm lá chớp, trần, hai đầu hồi, dây phơi
  { const d = -1.95; b.mat([A0 + .1, 4.53, -.1], [A1 - .1, 4.53, -.1], [A1 - .1, 4.53, d], [A0 + .1, 4.53, d], ['gach_hoa', '#a8806a']); b.mat([A0 + .1, 8.5, d], [A1 - .1, 8.5, d], [A1 - .1, 8.5, -.1], [A0 + .1, 8.5, -.1], son('#b89c64')); b.mat([A0 + .1, 4.5, d], [A0 + .1, 4.5, -.1], [A0 + .1, 8.5, -.1], [A0 + .1, 8.5, d], TRONG); b.mat([A1 - .1, 4.5, -.1], [A1 - .1, 4.5, d], [A1 - .1, 8.5, d], [A1 - .1, 8.5, -.1], TRONG); b.mat([A0, 4.5, -.32], [A1, 4.5, -.32], [A1, 4.5, -.33], [A0, 4.5, -.33], KEM);
    const cua = [[1.55, .52, 7.05], [3.97, .6, 7.15], [6.35, .52, 7.05]]; bat('trong', [-2.4, -1.6]);
    D.tuong([[A0 + .1, 4.5], [A1 - .1, 4.5], [A1 - .1, 8.5], [A0 + .1, 8.5]], cua.map(([s, a, z]) => vom(s, 4.54, z, a, .42)), d, KEM, .14);
    for (const [s, a, z] of cua) { b.tam(s - a, s + a, 4.54, z + .43, d - .13, son(GO)); for (const e of [0, 1]) b.tam(s - a + e * a + .03, s + e * a - .03, 4.62, z - .05, d - .1, ['cua_chop', GO, '#36241b']); b.hop(s - a, s + a, z - .05, z + .02, d - .13, d - .08, son('#3b2920'), 'b'); gio(s, z, a, .42, 0, .1, d, d + .04, TR); for (const e of [-1, 1]) { const x = s + e * (a + .05); b.hop(x - .05, x + .05, 4.54, z, d, d + .04, TR, 'bd'); } }
    tat(); b.hop(3.1, 4.7, 6.1, 6.115, -.75, -.735, TOI, ''); const MA = ['#e9e9ee', '#3c4a78', '#c9d3e2', '#2a2d3d', '#d8b8c0', '#5c6b8f', '#f0eee6', '#8c3a44']; MA.forEach((m, i) => { const s = 3.16 + i * .19, z = 6.1 - .42 - .12 * (i % 3); b.tam(s, s + .16, z, 6.1, -.74, son(m)); b.mat([s + .16, z, -.745], [s, z, -.745], [s, 6.1, -.745], [s + .16, 6.1, -.745], son(m)); }); }
  // ================= đỉnh nhà : lan can con tiện, khối giữa chữ Hán, chùm lá vàng
  { const Z = 9.08; for (const [a, e] of [[A0 + .02, 2.98], [4.92, A1 - .02]]) { b.hop(a, e, Z, Z + .14, -.22, 0, KEM2, 'd'); b.hop(a, e, Z + .56, Z + .68, -.24, .04, TR, ''); const X = a < 1 ? [a + .14, a + 1.5, e - .1] : [a + .1, e - 1.5, e - .14]; for (const x of X) b.hop(x - .13, x + .13, Z + .1, Z + .6, -.2, .01, KEM2, 'td'); for (let i = 0; i < 2; i++) { const p = X[i] + .13, q = X[i + 1] - .13; for (let j = 0; j < 6; j++) tien(p + (q - p) * (j + .5) / 6, -.1, Z + .14, .42); } const x = a < 1 ? a + .14 : e - .14; b.hop(x - .15, x + .15, Z + .68, Z + .82, -.24, .04, KEM2, ''); D.tien(x, -.1, Z + .82, [[.14, 0], [.05, .1], [.11, .2], [.09, .3], [0, .38]], KEM2, 8); }
    const c = 3.95, T = [[c - .95, Z], [c + .95, Z], [c + .95, Z + 1.05], [c + .6, Z + 1.2], [c, Z + 1.3], [c - .6, Z + 1.2], [c - .95, Z + 1.05]], tr = son('#efeeea');
    D.tuong(T, [], .03, tr, .1); T.forEach((p, i) => { const q = T[(i + 1) % T.length]; b.mat([...p, .03], [...p, -.24], [...q, -.24], [...q, .03], TR); }); D.tuong2([...T].reverse(), -.241, KEM2);
    b.hop(c - 1, c + 1, Z, Z + .1, 0, .1, TR, 'bd'); for (const e of [-1, 1]) { b.hop(c + e * .89 - .07, c + e * .89 + .07, Z + .1, Z + 1.05, .03, .08, KEM2, 'bd'); la(c + e * .89, Z + .35, .08, .1, .5, KEM2, 2); D.vanh(c + e * 1.1, Z + .3, .1, .2, -.16, .06, TR, 12, 0, 2 * PI); D.vanh(c + e * 1.1, Z + .3, 0, .06, -.14, .08, VANG, 8, 0, 2 * PI); D.vanh(c + e * 1.03, Z + .72, .06, .13, -.16, .06, TR, 10, 0, 2 * PI); }
    D.vanh(c, Z + .62, .25, .31, .03, .1, VANG, 18, 0, 2 * PI); D.tuong2(D.tron(c, Z + .62, .25, 16), .05, son('#e6cf8a'));
    if (A) { const q = TO.pht, o = (s0, s1, z0, z1, d, k) => A.manh(b, [[s0, z0, d], [s1, z0, d], [s1, z1, d], [s0, z1, d]], k); q.chu.forEach((k, i) => { const s = c + (i ? .58 : -.58); o(s - .22, s + .22, Z + .36, Z + .92, .034, k); }); o(c - .235, c + .235, Z + .385, Z + .855, .055, [484, 550, 124, 190]); o(c - 1.3, c + 1.3, Z + .98, Z + 1.92, .11, q.dinh); }
    for (const e of [-1, 1]) D.vanh(c + e * .16, Z + 1.24, .05, .11, -.14, .1, VANG, 10, 0, 2 * PI); chum(c, Z + 1.32, .44, VANG); }
  // ================= hai cột đèn năm bóng trên hè
  for (const s of [.95, 7.05]) { const o = 1.35, X = son('#1d4238'); D.tien(s, o, 0, [[.17, 0], [.17, .12], [.12, .2], [.13, .5], [.08, .62], [.07, 1.2], [.09, 1.26], [.05, 1.34], [.04, 2.9], [.08, 2.96], [.03, 3.1], [.03, 3.35]], X, 8); D.tien(s, o, 3.35, [[.05, 0], [.17, .08], [.19, .2], [.14, .33], [0, .4]], son('#f4f3ec'), 10); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5, x = s + Math.sin(a) * .44, y = o + Math.cos(a) * .44; b.mat([s, 2.92, o], [x, 2.8, y], [x, 2.86, y], [s, 3.0, o], X); b.mat([x, 2.8, y], [s, 2.92, o], [s, 3.0, o], [x, 2.86, y], X); D.tien(x, y, 2.78, [[.03, 0], [.07, .1], [.05, .14], [.15, .2], [.17, .32], [.12, .43], [0, .5]], son('#f4f3ec'), 10); } }
  XE.length = 0; XE.push({ k: 'xe_may', p: b.ra(3.55, 0, 1.1), q: b.ra(3.55 + 1, 0, 1.2), r: .55 });
  C.dong('nha_83c_pht'); A?.dong('nha_83c_pht_anh'); return C.chu;
}
