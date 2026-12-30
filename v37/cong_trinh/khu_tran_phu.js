// Khu Trần Phú (30/12/2026) : chợ Phú Yên (nhà bốn mặt năm tầng quanh sân chợ), trung tâm thương mại T&T 15 tầng (kính vàng, hộp trắng, tháp chữ L ; trạng thái 11/2026 theo ảnh LE gửi), tường rào công sở trên Hoàng Văn Thụ.
// Toạ độ map. Mặt phố, tầng, cao : ảnh phố 6/2023 và 6/2025 ; mặt bằng : vệ tinh đã trừ độ ngả của mái. Đoán : mặt trong sân chợ, mặt chợ trên Nguyễn Thái Học (chỉ thấy chéo), cánh tháp phía tây bắc, mặt trong tháp.
import { chieuAnh } from './chieu_anh.js';
import * as THREE from 'three';
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { boDo } from './toa_lon.js';
const M = 39.37, W = (x, y) => [x, y];
const kc = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) / M, tren = (p, q, m) => { const l = kc(p, q); return [p[0] + (q[0] - p[0]) * m / l, p[1] + (q[1] - p[1]) * m / l]; };
const trong = (p, q, m) => { const l = kc(p, q) * M; return [-(q[1] - p[1]) / l * m * M, (q[0] - p[0]) / l * m * M]; };   // dời vào trong nhà m mét (P → Q : trái sang phải nhìn từ ngoài)
const cong = (p, v) => [p[0] + v[0], p[1] + v[1]];
// ---- chợ Phú Yên
const C1 = [-36620, -23738], C0 = [-35014, -24884], C2 = [-34985, -21407], C3 = [-33396, -22536], CG = [-33096, -22754];
const CANH = [[C2, C1, 17], [C1, C0, 15], [C3, C2, 15]];
const NHA_LONG = [[-34890, -23850], [-34290, -22950], 17];
// ---- T&T
const TT = [[-40674, -29029], [-42730, -30343], [-42900, -30800], [-41250, -33030], [-38930, -31520], [-40455, -29149]];   // góc nam, góc đông : giao tia nhìn từ 4 ảnh phố 6/2025
const RT = [[-40499, -28543], [-40405, -28572], [-41485, -29221], [-42804, -30082], [-43308, -30849], [-42629, -31911], [-42317, -32412], [-41869, -33061], [-41500, -33800], [-38330, -31830], [-38236, -31614], [-38545, -31396], [-39142, -30421], [-39830, -29461], [-40174, -29039], [-40499, -28543]];
const HVT = [[-27835, -13613], [-27540, -13982], [-27348, -14232], [-27220, -14402]], HVC = [[-26164, -15753], [-25673, -16368]];
const canhThap = [[TT[2], TT[3], .6, 3.5, 2, 21], [TT[0], TT[1], .6, 2, 2, 17]].map(([p, q, t, a, e, r]) => { const v = trong(p, q, t); return [cong(tren(p, q, e), v), cong(tren(q, p, a), v), r]; });
const o4 = ([p, q, s]) => { const v = trong(p, q, s); return [p, q, cong(q, v), cong(p, v)]; };
export const boThua = J => boKhoiTho(J, [[C1, C0, [-34250, -24800], [-33450, -23300], CG, C2], RT.slice(1)]);
export const CAY = [[-34500, -23950, 'sau', 8, 7, 2], [-34050, -22950, 'bang', 7, 6, 2], [-27450, -13800, 'xoai', 6, 5, 2], [-27250, -14150, 'nhan', 6, 5, 2]];
export function khoi() {
  const v = P => THREE.ShapeUtils.area(P.map(q => new THREE.Vector2(...q))) > 0 ? P : [...P].reverse(), k = (P, z, z0 = -1) => langTru({ p: v(P), z: [HE + z0 * M, HE + z * M] }), t = (p, q, z, d = .15) => { const u = trong(p, q, d); return k([cong(p, u.map(x => -x)), cong(q, u.map(x => -x)), cong(q, u), cong(p, u)], z); };
  const L = RT.slice(1, -1).map((p, i) => t(p, RT[i + 2], 4));
  return [...CANH.map(q => k(o4(q), 23.5)), k(TT, 30), ...canhThap.map(q => k(o4(q), 68)), ...L, t(HVT[0], HVT[1], 2.6), t(HVT[2], HVT[3], 2.6), t(...HVC, 2.8), t(CG, tren(CG, C3, 4.6), 4.5)];
}
export function dung({ sang, vN, them }) {
  const C = congCu({ W, sang, vN, them }), H = boDo(C), { khung, luu, tra, son, bong } = C; let b, D;
  const mo = () => { [b, D] = H.mo(); };
  let hat = 11; const R = () => (hat = hat * 16807 % 2147483647) / 2147483647;
  const LUC = son('#8cc63f'), NAU = ['gach_men', '#5e3c42'], TR = ['s_nhe', '#eef0ea'], DO = son('#c41e24'), DEN = ['d_granit', '#2c2c30'], XK = '#4478b4';

  // ================ CHỢ PHÚ YÊN
  mo(); {
    const CS = [7.7, 12.35, 17], cuon = (a, e, z1, o, i) => b.tam(a, e, .5, z1, o, ['cuon', ['#b4a890', '#a89c88', '#beb4a0'][i % 3]]);
    // tầng trệt : cột đá đen, cửa cuốn hoặc gian hàng kính, dải đỏ, mái bạt xanh gấp nếp
    const tret = (a, e, day, hang) => { const n = Math.max(1, Math.round((e - a) / 4.9)), c = (e - a) / n; b.tam(a, e, 0, 4.6, -.7, ['s_nhe', '#4a4644']);
      for (let i = 0; i <= n; i++) { const x = Math.min(e - .3, Math.max(a + .3, a + c * i)); b.hop(x - .3, x + .3, 0, 4.5, -.7, .04, DEN, 'dt'); }
      for (let i = 0; i < n; i++) { const p = a + c * i + .3, q = a + c * (i + 1) - .3; if (!hang(i)) cuon(p, q, 4.5, -.3, i); else { H.kinh(p, q, .5, 3.6, -.45, { k: '#5c6a70', kh: '#c8ccce', dung: 2 }); b.hop(p, q, 3.6, 4.4, -.45, -.2, son(['#e8e4d8', '#d8a030', '#2c6ab0', '#c8343c'][i % 4]), ''); for (let s = p + .3; s < q - .5; s += .55) { const h = .45 + R() * .9; b.hop(s, s + .45, .45, .45 + h, .05, .5, son(['#d8483c', '#e8b83c', '#4a8ac0', '#6aa84c', '#e8e4dc', '#b8743c'][Math.floor(R() * 6)]), 'd'); } } }
      b.hop(a, e, 4.5, 5.6, -.1, .5, DO, '');
      if (!day) return; for (let s = a, i = 0; s < e - .01; s += .5, i++) { const s1 = Math.min(e, s + .5), g = son(i % 2 ? '#2f9a34' : '#3cb040'); b.mat([s, 6.35, 2], [s1, 6.35, 2], [s1, 6.95, .1], [s, 6.95, .1], g); b.mat([s1, 6.33, 2], [s, 6.33, 2], [s, 6.93, .1], [s1, 6.93, .1], son('#256e2a')); const o = i % 2 ? 2.12 : 1.95, p = i % 2 ? 1.95 : 2.12; b.mat([s, 5.5, o], [s1, 5.5, p], [s1, 6.36, 2], [s, 6.36, 2], g); b.mat([s1, 5.5, p], [s, 5.5, o], [s, 6.36, 2], [s1, 6.36, 2], son('#2a7a30')); }
      b.hop(a, e, 7, 7.07, 1.4, 1.46, son('#e8eaec'), ''); for (let s = a + .4; s < e; s += 1.2) { b.mat([s, 7.2, .05], [s + .05, 7.2, .05], [s + .05, 7.04, 1.45], [s, 7.04, 1.45], son('#e8eaec')); b.hop(s, s + .05, 6.5, 7.05, 1.4, 1.45, son('#e8eaec'), 'td'); } };
    const kieu = {
      // vách kính xanh, viền gạch nâu
      K(a, e, dau, cuoi) { const p = a + (dau ? .05 : 1.3), q = e - (cuoi ? .05 : 1.3); b.tam(a, e, 6.4, 23.3, 0, NAU); H.kinh(p, q, 6.7, 22.9, .08, { k: XK, kh: '#34506e', dung: Math.round((q - p) / 1.35) - 1, ngang: 10 }); for (let i = 0; i < 3; i++) { const x = p + (q - p) * (.18 + .27 * i), z = [15.4, 9.6, 18.4][i]; b.hop(x, x + 1.15, z, z + 1.1, .1, .4, ['kinh_o', '#26394e', '#5c8cc0'], 'b'); } },
      // ba hàng cửa sổ viền xanh lá, dải gạch nâu, sân thượng có mái
      C(a, e) { const n = Math.max(1, Math.round((e - a) / 3.7)), c = (e - a) / n, O = []; for (const z of CS) for (let i = 0; i < n; i++) O.push([a + c * i + .45, a + c * (i + 1) - .45, z, z + 2.25]); b.tuong(a, e, 5.6, 21, 0, TR, O, .2); for (const q of O) { H.kinh(...q, -.17, { k: '#3f689a', kh: '#222a34', dung: 3 }); b.tam(q[0], q[1], q[3] - .55, q[3], -.1, ['kinh_o', '#30527c', '#30527c']); }
        for (const z of CS) { b.hop(a, e, z - .3, z - .05, 0, .28, LUC, 'b'); b.hop(a, e, z + 2.3, z + 2.6, 0, .34, LUC, 'b'); b.hop(a, e, z + 2.85, z + 4.1 - (z > 16 ? .5 : 0), 0, .06, NAU, 'b'); for (let i = 0; i <= n; i += 2) { const x = Math.min(e - .17, Math.max(a + .17, a + c * i)); b.hop(x - .17, x + .17, z - .1, z + 2.35, 0, .28, LUC, 'btd'); } }
        b.hop(a, e, 20.7, 21.2, -2.4, .7, LUC, ''); H.song(a, e, 21.2, .5, son('#9aa0a4'), .95); b.tam(a, e, 21.2, 23.3, -2.2, NAU); for (let i = 0; i <= n; i += 2) { const x = Math.min(e - .15, Math.max(a + .15, a + c * i)); b.hop(x - .15, x + .15, 21.2, 23.3, -.2, .1, LUC, 'td'); } },
      // lồng thang : tường xanh lá, ô kính cao, mái xanh lam trên cổng
      T(a, e, ten) { const m = (a + e) / 2; b.hop(a, e, 4.6, 23.3, 0, .9, LUC, 'b'); H.khungNoi(a, e, 4.8, 23.2, .9, son('#a4d45c'), .35, .15); H.kinh(m - 2.4, m + 2.4, 8.9, 15.8, .93, { k: XK, kh: '#2c3e54', dung: 3, ngang: 3 }); H.kinh(m - 2.4, m + 2.4, 5.1, 8, .93, { k: '#4a6c84', kh: '#2c3e54', dung: 3, ngang: 1 }); b.hop(a - .4, e + .4, 4.5, 4.95, 0, 2.6, son('#2450a8'), ''); b.hop(a, e, 3.8, 4.5, .3, 1, DO, ''); b.hop(m - 2.6, m + 2.6, 0, 3.8, -.4, -.2, ['sat', '#8a8e92'], 'btd'); H.chu(m - 1.5, m + 1.5, 3.9, 4.35, 1.03, ten, '#f0e8e0'); },
    };
    const DAY = [
      [['K', 0, 8], ['C', 8, 30], ['T', 30, 36.5, 'CỔNG SỐ 3'], ['C', 36.5, 64], ['K', 64, 72]],
      [['K', 0, 11.5], ['C', 11.5, 32.5], ['T', 32.5, 40, 'CỔNG SỐ 1'], ['K', 40, 50.1]],
      [['K', 0, 10.5], ['T', 10.5, 16.5, 'CỔNG SỐ 2'], ['C', 16.5, 41.6], ['K', 41.6, 49.5]]];
    CANH.forEach(([P, Q, sau], k) => { const w = khung(P, Q), S = DAY[k], tl = w / S.at(-1)[2];
      H.quanh(w, sau, (i, l) => {
        if (!i) { S.forEach(([t, a, e, ten], j) => { a *= tl; e *= tl; kieu[t](a, e, t === 'K' ? j === 0 && k !== 2 : ten, t === 'K' && j === S.length - 1 && k !== 1); if (t !== 'T') tret(a, e, 1, k === 1 ? x => t === 'K' && j === 0 || x === 2 : x => k === 2 ? j > 1 && x % 3 !== 1 : x % 4 !== 3); else b.tam(a, e, 0, 4.6, -.6, ['s_nhe', '#4a4644']); }); H.bac(0, l, .1, 3, .15, .35, ['d_granit', '#8a8884']); return; }
        if (i === 2) { const O = []; for (const z of [2.2, ...CS]) for (let s = 2; s < l - 3; s += 3.7) O.push([s, s + 1.9, z, z + 1.8]); b.tuong(0, l, 0, 23.3, 0, ['s_mua', '#e4e4d4'], O, .14); for (const q of O) b.tam(...q, -.12, ['kinh_o', '#8a9498', '#3c4c58']); for (const z of [6.2, 11, 15.6, 20.4]) b.hop(0, l, z, z + .25, 0, .7, TR, ''); }
        else if (k === 1 && i === 1 || k === 2 && i === 3) { b.tam(0, l, 0, 23.3, 0, k === 1 && i === 1 || k === 2 && i === 3 ? TR : NAU); if (k === 1 && i === 1 || k === 2 && i === 3) for (const z of CS) for (const s of [3, 9]) H.kinh(s, s + 1.8, z, z + 1.8, .03, { k: '#3f689a', kh: '#222a34' }); } });
      b.hop(-.6, w + .6, 23.2, 23.7, -sau - .5, .75, LUC, ''); C.maiHoi(w, sau, 23.72, 2.2, ['t_song', '#e6e9ea'], TR, .4);
      if (k === 1) { b.hop(.3, 11.2, 7, 9.9, .1, .3, son('#f2f4f2'), ''); H.chu(3, 10.8, 7.9, 9.2, .33, 'NHÀ THUỐC', '#1f8a48'); H.chu(3, 10.8, 7.2, 7.6, .33, 'BÁN BUÔN - BÁN LẺ THUỐC THÀNH PHẨM', '#b83040'); b.hop(.3, 11.2, 10.4, 12.3, .1, .3, son('#eef0f2'), ''); H.chu(2.4, 10.8, 11.5, 12, .33, 'TRUNG TÂM TIÊM CHỦNG', '#c0343c'); H.chu(2.4, 10.8, 10.8, 11.3, .33, 'VÀ TƯ VẤN DINH DƯỠNG', '#c0343c'); D.tien?.(1.1, .33, 11.3, [[.5, 0], [.5, .1], [0, .1]], son('#c0343c'), 12); b.hop(4.6, 8.4, 3.7, 4.3, -.1, .1, son('#1a1210'), ''); H.chu(4.7, 8.3, 3.8, 4.2, .12, 'KIOT 21 CHỢ PHÚ YÊN', '#f0603c'); }
    });
    // cổng chợ trên Ngân Sơn
    { const l = khung(CG, C3); b.hop(0, l, 4.6, 7.1, -.8, .7, DO, ''); H.chu(1, l - 1, 5.4, 6.6, .73, 'CHỢ PHÚ YÊN', '#fff4e8'); H.chu(1, l - 1, 6.7, 6.95, .73, 'HTX CHỢ HẢI AN - PHÚ YÊN', '#f8e0d0'); H.chu(1, l - 1, 4.85, 5.15, .73, 'PHƯỜNG TRẦN PHÚ - TP HẢI DƯƠNG', '#f8e0d0'); b.hop(0, 4.6, 0, 4.6, -3, 0, ['s_mua', '#8a7a68'], 'd'); cuon(.2, 4.4, 4.4, .03, 1); const I = son('#a8b0b4'); for (const x of [4.7, l - .1]) b.hop(x - .08, x + .08, 0, 4.6, -.2, .1, I, 'td'); for (const [x, g] of [[4.8, -1], [l - .2, -1]]) for (let i = 0; i < 12; i++) b.hop(x - .015, x + .015, .2, 3, g * i * .16 - .02, g * i * .16 + .02, I, 'td'); }
    // nhà lồng giữa sân, mái bốn dốc
    { const [P, Q, sau] = NHA_LONG, w = khung(P, Q); for (let s = 0; s <= w + .1; s += w / 6) for (const o of [0, -sau / 2, -sau]) b.hop(s - .16, s + .16, 0, 5.4, o - .16, o + .16, TR, 'td'); C.maiBon(w, sau, 5.6, 2.8, ['t_song', '#eceeee'], 1.2);
      for (let o = -1.5; o > -sau + 1; o -= 3) for (let s = 1; s < w - 2; s += 2.3) { const h = .75; b.hop(s, s + 1.9, 0, h, o - 1.1, o, ['go', '#8a6a48'], 'd'); for (let i = 0; i < 3; i++) b.hop(s + .1 + i * .6, s + .6 + i * .6, h, h + .15 + R() * .3, o - 1, o - .1, son(['#c8482c', '#6a9a3c', '#e0a838', '#d8d0c0', '#a83c5c', '#4c7a34'][Math.floor(R() * 6)]), 'd'); } bong(.03, ['bt_loang', '#a8a49a'], -8, w + 3, -sau - 2, 13); }
    // hai dãy quầy mái tôn phía đông
    { const P = [-34160, -24560], Q = [-33560, -23270], w = khung(P, Q); for (let s = 0, i = 0; s < w - 3; s += 3.6, i++) for (const o of [-9, -2.6]) { const m = ['t_song', ['#dfe3e4', '#cfd6d8', '#8fb0a0'][i % 3]]; b.mat([s, 3.1, o + 5.4], [s, 3.1, o], [s + 1.3, 3.6, o], [s + 1.3, 3.6, o + 5.4], m.map((q, j) => q)); b.mat([s + 1.3, 3.6, o + 5.4], [s + 1.3, 3.6, o], [s + 2.6, 3.1, o], [s + 2.6, 3.1, o + 5.4], m); b.mat([s, 3.09, o], [s, 3.09, o + 5.4], [s + 2.6, 3.09, o + 5.4], [s + 2.6, 3.09, o], son('#6a7074')); for (const y of [o + .1, o + 5.3]) for (const x of [s + .1, s + 2.5]) b.hop(x - .04, x + .04, 0, 3.1, y - .04, y + .04, son('#7a8084'), 'td'); for (let y = o + .3; y < o + 4.6; y += 1.2) { b.hop(s + .3, s + 2.3, 0, .7, y, y + .9, son('#9a8a70'), 'd'); b.hop(s + .4, s + 2.2, .7, .9 + R() * .3, y + .1, y + .8, son(['#c84c30', '#5c9440', '#e4b040', '#e0dccc', '#8c4c78'][Math.floor(R() * 5)]), 'd'); } } }
  } C.dong('tp_cho_phu_yen');

  // ================ TRUNG TÂM THƯƠNG MẠI T&T, tháng 11/2026 : đế kính vàng, tầng lùi, hộp trắng kín, tháp chữ L 15 tầng
  mo(); { const A = chieuAnh(C, new URL('./anh/to_tt.webp', import.meta.url).href, 2048, 1024), n = TT.length, TV = son('#f4f4f2'), KEM = son('#e9e4d8'), BD = ['bt_moi', '#8e887c'], XAM = ['bt_moi', '#a8a69e'];
    const V = { kinh: [3, 1021, 2, 338], lam: [1030, 1186, 2, 338], cong: [1194, 1650, 2, 338], delta: [1658, 2042, 2, 168], vina: [1658, 2042, 176, 338], logia: [0, 1024, 346, 452], dau: [2, 1022, 460, 566], xanh: [0, 1024, 574, 680], lui: [2, 1022, 688, 794], ton: [2, 1022, 802, 908] };
    // dải ảnh [a, e] × [c, d], mỗi mẩu rộng m mét
    const dai = (a, e, c, d, o, t, m) => { const k = Math.max(1, Math.ceil((e - a) / m - .01)); for (let i = 0; i < k; i++) { const p = a + i * m, q = Math.min(e, p + m), u = V[t]; A.manh(b, [[p, c, o], [q, c, o], [q, d, o], [p, d, o]], [u[0], u[0] + (u[1] - u[0]) * (q - p) / m, u[2], u[3]]); } };
    const day = r => TT.map((p, i) => { const a = TT[(i + n - 1) % n], c = TT[(i + 1) % n], u = trong(a, p, 1 / M), v = trong(p, c, 1 / M), k = -r * M / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]; });
    const dia = (z0, z1, r, m, duoi = 1) => { const P = day(r); P.forEach((p, i) => { const l = khung(p, P[(i + 1) % n]); b.mat([0, z0, 0], [l, z0, 0], [l, z1, 0], [0, z1, 0], m); }); khung(P[2], P[3]); const [g, r_, o_] = luu(), Q = P.map(p => { const x = p[0] - P[2][0], y = P[2][1] - p[1]; return [(x * r_[0] + y * r_[2]) / M, (x * o_[0] + y * o_[2]) / M]; }); for (const T of [[0, 1, 2, 3], [0, 3, 4, 5]]) { b.mat(...T.map(i => [Q[i][0], z1, Q[i][1]]), z1 > 29 ? ['bt_loang', '#bdb9ae'] : m); if (duoi) b.mat(...[...T].reverse().map(i => [Q[i][0], z0, Q[i][1]]), BD); } };
    dia(13.8, 14.6, .5, TV); dia(17, 17.7, 2.6, TV); dia(17.7, 28.8, 1.9, KEM, 0); dia(28.8, 30, 2.7, TV);
    const KHE = [.47, .47 + 4 / kc(TT[2], TT[3])];   // khe thang vận trên mặt phía hồ
    TT.forEach((p, i) => { const q = TT[(i + 1) % n], w = khung(p, q), hien = w > 20;
      // kính vàng và các bó lam đứng
      const L = i === 3 ? [.03, .17, .36] : hien ? [.12, .3, .62, .8] : []; dai(0, w, 0, 13.8, .02, 'kinh', 28); for (const f of L) { dai(w * f, w * f + 1.7, 0, 13.8, .2, 'lam', 1.7); b.hop(w * f, w * f + 1.7, 0, 13.8, 0, .19, son('#b89a58'), 'f'); }
      for (const z of [6.9]) b.hop(0, w, z - .06, z + .06, .02, .12, son('#8a6e34'), ''); b.hop(0, w, 0, .9, 0, .25, ['d_granit', '#4a4640'], '');
      // tầng lùi : cột bê tông, kính sâu bên trong
      dai(2, w - 2, 14.6, 17, -3, 'lui', 16); const m = Math.max(1, Math.round(w / 8)); for (let j = 0; j <= m; j++) { const s = Math.min(w - .5, Math.max(.5, w * j / m)); b.hop(s - .4, s + .4, 14.6, 17, -1, -.2, XAM, 'td'); }
      // lan can mái
      for (let s = -2; s < w + 2; s += 1.6) b.hop(s, s + .05, 30, 31.1, 2.3, 2.35, son('#d0d2d0'), 'td'); for (const z of [30.5, 31.1]) b.hop(-2, w + 2, z, z + .05, 2.3, 2.35, son('#d0d2d0'), '');
      if (i === 3) {   // mặt vòng xuyến : khối kính bên phải nhô ra, khung thép mái sảnh
        const a = w * .665, e = w + .9; b.hop(a, e, 0, 13.4, 0, 1.2, son('#a88840'), 'f'); dai(a, e, 0, 13.4, 1.22, 'kinh', 28); b.hop(a - .2, e + .2, 13.4, 14.7, 0, 1.9, TV, ''); for (const f of [.74, .9]) b.hop(w * f, w * f + 1, 0, 13.4, 1.2, 1.36, son('#c8a040'), '');
        const T = son('#8a8e90'), c = w * .32, d = w * .665, z = 8.2; for (const o of [1.6, 7]) for (const y of [z, z + 1.5]) b.hop(c, d, y, y + .12, o, o + .12, T, ''); for (let s = c; s <= d + .01; s += (d - c) / 14) { for (const y of [z, z + 1.5]) b.hop(s, s + .1, y, y + .1, 1.6, 7, T, ''); b.hop(s, s + .1, z, z + 1.5, 7, 7.1, T, 'td'); } for (const s of [c, c + .9, d - .9, d]) b.hop(s, s + .14, 0, z, 6.9, 7.04, T, 'td'); for (let y = 1; y < z; y += 1.3) for (const s of [c, d - .9]) b.hop(s, s + .95, y, y + .08, 6.92, 7, T, ''); for (const [s, t] of [[c + 5, c + 9], [d - 5, d - 9]]) b.mat([s, 3, 1.3], [s + .16, 3, 1.3], [t + .16, z, 6.9], [t, z, 6.9], son('#b89c5c')), b.mat([s + .16, 3, 1.3], [s, 3, 1.3], [t, z, 6.9], [t + .16, z, 6.9], son('#b89c5c')); }
      if (i === 2) { const a = w * KHE[0], e = w * KHE[1]; b.hop(a, e, 13.4, 30.1, 1.7, 2.75, son('#34322e'), ''); for (const z of [14.2, 17.4, 21.4, 25.6, 29.4]) b.hop(a, e, z - .3, z, 2.7, 3, XAM, ''); }
    });
    // ---- tháp : mỗi tầng một dải trắng nhô, giữa là lô gia hoặc tường ốp
    const Z0 = 30, HT = 3.45, NT = 11, ZT = Z0 + HT * NT, HO = 6.6, RO = 5.4;
    const tang = (a, e, o, kieu, m, ra = .45, trai = 0, phai = 0) => { for (let f = 0; f < NT; f++) { const z = Z0 + f * HT, t = typeof kieu === 'function' ? kieu(f) : kieu; dai(a, e, z + .85, z + HT, o - (t === 'logia' ? .3 : 0), t, m); b.hop(a - trai, e + phai, z - .1, z + .87, o - .32, o + ra, TV, ''); } b.hop(a - trai, e + phai, ZT - .1, ZT + 1.1, o - .32, o + ra + .1, TV, ''); };
    canhThap.forEach(([P, Q, sau], k) => { const w = khung(P, Q), K = luu(), nam = k ? 0 : HO;   // nam : góc khuyết phía nam, có ba khung dầm bao
      const v = w - nam; b.hop(.5, v - .4, ZT, ZT + .3, -sau + .4, -.4, ['bt_loang', '#b8b4a8'], ''); if (nam) b.hop(v - .4, w - .4, ZT, ZT + .3, -sau + .4, -RO - .4, ['bt_loang', '#b8b4a8'], '');
      const a = k ? w : w * .47;   // mặt dài phía hồ
      tang(0, 5, 0, 'dau', 17, .45, .45); if (k) tang(5, w, 0, 'logia', 32, .45, 0, .45); else { tang(5, a, 0, f => f ? 'logia' : 'xanh', 32); tang(a + 4, v, 0, f => f ? 'logia' : 'xanh', 32); b.tam(a, a + 4, Z0, ZT + 1, -1.6, son('#3c3a36')); for (let f = 0; f <= NT; f++) b.hop(a, a + 4, Z0 + f * HT - .3, Z0 + f * HT, -1.6, .1, XAM, ''); b.hop(a - .1, a, Z0, ZT + 1, -1.6, .4, TV, ''); b.hop(a + 4, a + 4.1, Z0, ZT + 1, -1.6, .4, TV, ''); }
      for (let s = 9; s < v - 1; s += 4) if (k || s < a || s > a + 4.3) b.hop(s - .12, s + .12, Z0 + .8, ZT, -.3, .3, TV, 'td');
      // các mặt còn lại
      C.xoay(1, w, sau); if (nam) { tang(RO, sau, 0, 'dau', 17, .45, 0, .45); H.doi(0, -HO); tang(0, RO, 0, 'dau', 12, .45); tra(K); khung(P, Q); H.doi(0, -RO); tang(v, w, 0, f => 'dau', 12, .45, 0, 0); tra(K); } else tang(0, sau, 0, 'dau', 17, .45, 0, .45); tra(K);
      const l2 = C.xoay(2, w, sau); tang(0, l2, 0, 'logia', 32, 1); for (let f = 1; f < NT; f++) b.hop(0, l2, Z0 + f * HT + 1.75, Z0 + f * HT + 1.8, .92, .96, son('#c8cac8'), ''); tra(K); C.xoay(3, w, sau); tang(0, sau, 0, 'dau', 17); tra(K);
      if (nam) { for (const f of [4, 7, 11]) { const z = Z0 + f * HT - (f === 11 ? .1 : .1), h = f === 11 ? 1.2 : .97; b.hop(v - .4, w + .45, z, z + h, -1.1, .45, TV, ''); b.hop(w - .9, w + .45, z, z + h, -RO - .4, -1.1, TV, ''); }
        // thang vận còn treo ở khe, chạy từ sân lên mái
        const I = son('#4c4e52'), s = a + 2; for (const x of [s - .6, s + .6]) for (const o of [4.6, 5.8]) b.hop(x - .06, x + .06, 0, ZT + 7, o - .06, o + .06, I, 'td'); for (let z = 1; z < ZT + 6; z += 1.6) { b.hop(s - .6, s + .6, z, z + .06, 5.76, 5.82, I, ''); b.mat([s - .6, z, 5.85], [s - .52, z, 5.85], [s + .6, z + 1.6, 5.85], [s + .52, z + 1.6, 5.85], I); b.mat([s - .52, z, 5.85], [s - .6, z, 5.85], [s + .52, z + 1.6, 5.85], [s + .6, z + 1.6, 5.85], I); } for (let z = 18; z < ZT; z += 7) b.hop(s - .05, s + .05, z, z + .1, .4, 4.6, I, ''); b.hop(s - 2.6, s - .7, ZT - 3, ZT - .4, 4.4, 6, son('#a08a68'), ''); }
      // tum thang máy trên mái
      const g = k ? w * .45 : w * .2; b.hop(g, g + 9, ZT + .3, ZT + 4, -sau + 4, -4, KEM, 'd'); b.hop(g - .3, g + 9.3, ZT + 4, ZT + 4.4, -sau + 3.7, -3.7, TV, '');
    });
    // sân thượng khối đế : hồ bơi, dải nhà kỹ thuật (ảnh vệ tinh)
    { khung(TT[3], TT[4]); b.hop(37, 40.5, 30, 30.5, -36, -10, ['gach_men', '#d8d4c8'], ''); bong(30.52, son('#2f7f86'), 37.4, 40.1, -35.6, -10.4); b.hop(30, 35.6, 30, 33, -34, -14, KEM, 'd'); b.hop(29.7, 35.9, 33, 33.3, -34.3, -13.7, TV, ''); }
    // ---- rào : tôn xám trắng phía hồ và vòng xuyến, tôn xanh hai mặt còn lại
    const rao = (p, q, h = 2.7) => { const l = khung(p, q); dai(0, l, .1, h, .03, 'ton', 20); b.mat([l, .1, -.04], [0, .1, -.04], [0, h, -.04], [l, h, -.04], ['s_ton', '#98a2a8']); b.hop(0, l, h, h + .06, -.06, .06, son('#8c969c'), ''); for (let s = 0; s < l; s += 3) b.hop(s, s + .08, 0, h, -.4, -.05, son('#6a7276'), 'td'); };
    const nua = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], [GA, GB, GC, GD] = [.42, .485, .6, .665].map(k => nua(RT[8], RT[9], k));
    rao(RT[5], RT[6]); rao(RT[6], RT[7]); rao(RT[7], RT[8]); rao(RT[8], GA); rao(GD, RT[9]); rao(RT[9], RT[10]);
    for (const [p, q, t, h] of [[GA, GB, 'delta', 4.6], [GB, GC, 'cong', 5.2], [GC, GD, 'vina', 3.9]]) { const l = khung(p, q), u = V[t]; b.hop(0, l, 0, h, -.3, -.02, ['s_ton', '#c4c8ca'], ''); A.manh(b, [[0, .05, 0], [l, .05, 0], [l, h, 0], [0, h, 0]], u); }
    for (const i of [1, 2, 3, 4, 10, 11, 12, 13]) { const l = khung(RT[i], RT[i + 1]), h = i < 5 ? 3.4 : 4; for (let s = 0, j = 0; s < l; s += 2.2, j++) b.hop(s, Math.min(l, s + 2.2), .1, h - R() * .12, -.06, 0, ['t_la', ['#4c8a68', '#417c5c', '#5a9474'][j % 3]], ''); for (let s = .3; s < l; s += 3) b.hop(s, s + .08, 0, h + .1, -.2, -.1, son('#5a5e60'), 'd'); }
    // cây cảnh bán ngoài rào : chậu trắng, thân uốn, tán xếp tầng
    { const l = khung(RT[8], GA); for (let s = 1.6, j = 0; s < l - 1; s += 2.7, j++) { const o = 1.5 + R() * .8, h = 1.7 + R() * 1.7, X = ['#2f5a34', '#3c6e34', '#5c8c30', '#28503a'][j % 4], c = son(['#e4e2dc', '#b8a08c', '#d8d4cc'][j % 3]); b.hop(s - .6, s + .6, 0, .16, o - .4, o + .4, son('#8a8880'), ''); D.tien(s, o, .16, [[.42, 0], [.62, .5], [.66, .56], [0, .56]], c, 10); let x = s, y = o, z = .7; for (let q = 0; q < 4; q++) { const x1 = x + (R() - .5) * .5, z1 = z + (h - .7) / 4; b.mat([x - .07, z, y], [x + .07, z, y], [x1 + .06, z1, y], [x1 - .06, z1, y], son('#5a4838')); b.mat([x + .07, z, y], [x - .07, z, y], [x1 - .06, z1, y], [x1 + .06, z1, y], son('#5a4838')); x = x1; z = z1; const r = .75 - q * .12, d = (q % 2 ? 1 : -1) * (q < 3 ? .4 : 0); D.tien(x + d, y, z - .12, [[r * .6, 0], [r, .1], [r * .8, .28], [r * .3, .42], [0, .45]], son(X), 7); } } }
    // dải chắn nhựa trắng xanh và chậu cây tròn quanh đảo giao thông
    { const p = [-41130, -34455], q = [-38650, -33155], l = khung(p, q); for (let s = 0, j = 0; s < l - 1.1; s += 1.2, j++) { b.hop(s, s + 1.14, 0, .8, 0, .3, son('#eef0f2'), ''); b.tam(s + .05, s + 1.09, .32, .68, .315, son('#2450a0')); b.tam(s + .3, s + .84, .45, .55, .325, son('#f4f6f8')); if (j % 2 === 0) { D.tien(s + .5, -1, 0, [[.35, 0], [.7, .55], [.72, .62], [0, .62]], son('#e8e8e4'), 10); D.tien(s + .5, -1, .6, [[.62, 0], [.66, .16], [.4, .42], [0, .5]], son(['#5c8434', '#7a3a54', '#4c7430'][j / 2 % 3]), 9); } } }
    A.dong('tp_to_tt');
  } C.dong('tp_tt');

  // ================ Hoàng Văn Thụ : tường kem, cổng công sở trụ đỏ, tường cũ có tủ tôn đỏ
  mo(); { const KEM = ['s_mua', '#e8dcb4'], CU = ['v_ket', '#c8a878'], DN = ['gach_men', '#9a3830'];
    { const l = khung(HVT[0], HVT[1]); b.hop(0, l, 0, 2.6, -.2, 0, KEM, ''); b.hop(0, l, 2.6, 2.75, -.28, .08, son('#d8ccA4'), ''); }
    { const l = khung(HVT[2], HVT[3]); b.hop(0, l, 0, 1.5, -.2, 0, KEM, ''); for (let s = .2; s < l; s += .15) b.hop(s, s + .025, 1.5, 2.7, -.12, -.09, son('#3a3e42'), 'td'); b.hop(0, l, 2.55, 2.6, -.13, -.08, son('#3a3e42'), ''); }
    { const l = khung(HVT[1], HVT[2]); for (const [a, e] of [[0, 1.1], [2.6, 3.2], [l - 1.1, l]]) { b.hop(a, e, 0, 3.7, -1, .1, DN, 'd'); b.hop(a - .1, e + .1, 3.7, 3.85, -1.1, .2, son('#e8dcc8'), ''); } b.hop(2.6, l, 3.9, 4.8, -.7, 0, DN, ''); b.hop(3.2, l - .6, 4.05, 4.65, 0, .04, son('#201412'), ''); H.chu(3.4, l - .8, 4.1, 4.6, .06, 'TRỤ SỞ CƠ QUAN', '#f06040'); const I = son('#c0c6ca'); for (const [a, e] of [[1.2, 2.5], [3.3, l - 1.2]]) { for (let s = a; s <= e; s += .14) b.hop(s, s + .03, .1, 2.1, -.5, -.47, I, 'td'); for (const z of [.15, 1.1, 2.05]) b.hop(a, e, z, z + .05, -.52, -.46, I, ''); } for (let i = 0; i < 5; i++) { const s = 2.8 + i * (l - 3.2) / 4; b.hop(s, s + .03, 4.8, 6, -.4, -.37, son('#d8d8d8'), 'td'); b.mat([s + .03, 5.4, -.38], [s + .75, 5.3, -.2], [s + .75, 5.85, -.2], [s + .03, 5.95, -.38], son('#d0202a')); b.mat([s + .75, 5.3, -.21], [s + .03, 5.4, -.39], [s + .03, 5.95, -.39], [s + .75, 5.85, -.21], son('#d0202a')); } }
    { const l = khung(...HVC); b.hop(0, l, 0, 2.7, -.22, 0, CU, ''); for (let s = 0; s <= l; s += 3.3) b.hop(s - .16, s + .16, 0, 2.9, -.3, .08, CU, 'd'); b.hop(0, l, 2.7, 2.85, -.3, .08, ['bt_loang', '#7a6a58'], ''); b.hop(l - 4.4, l - .6, .5, 2.3, .02, .3, son('#c8ccc8'), ''); b.mat([l - 4.6, 2.35, .7], [l - .4, 2.35, .7], [l - .4, 2.7, .05], [l - 4.6, 2.7, .05], ['t_song', '#a8303a']); }
  } C.dong('tp_hvt');
  return C.chu;
}
