// Khu Trần Phú (30/12/2026) : chợ Phú Yên (nhà bốn mặt năm tầng quanh sân chợ), tổ hợp T&T đang xây (khối đế bê tông trần, tháp chữ L bọc lưới xanh, hàng rào bạt quảng cáo), tường rào công sở trên Hoàng Văn Thụ.
// Toạ độ map. Mặt phố, tầng, cao : ảnh phố 6/2023 và 6/2025 ; mặt bằng : vệ tinh đã trừ độ ngả của mái. Đoán : mặt trong sân chợ, mặt chợ trên Nguyễn Thái Học (chỉ thấy chéo), cánh tháp phía tây bắc, ruột khối đế.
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
const TT = [[-40674, -29029], [-42730, -30343], [-42944, -30859], [-41590, -33200], [-38800, -31600], [-40455, -29149]];
const RT = [[-40499, -28543], [-40405, -28572], [-41485, -29221], [-42804, -30082], [-43308, -30849], [-42629, -31911], [-42317, -32412], [-41869, -33061], [-41500, -33800], [-38330, -31830], [-38236, -31614], [-38545, -31396], [-39142, -30421], [-39830, -29461], [-40174, -29039], [-40499, -28543]];
const HVT = [[-27835, -13613], [-27540, -13982], [-27348, -14232], [-27220, -14402]], HVC = [[-26164, -15753], [-25673, -16368]];
const canhThap = [[TT[2], TT[3], 3, 4, 3, 18], [TT[0], TT[1], 3, 3, 3, 16]].map(([p, q, t, a, e, s]) => { const v = trong(p, q, t); return [cong(tren(p, q, e), v), cong(tren(q, p, a), v), s]; });
const o4 = ([p, q, s]) => { const v = trong(p, q, s); return [p, q, cong(q, v), cong(p, v)]; };
export const boThua = J => boKhoiTho(J, [[C1, C0, [-34250, -24800], [-33450, -23300], CG, C2], RT.slice(1)]);
export const CAY = [[-34500, -23950, 'sau', 8, 7, 2], [-34050, -22950, 'bang', 7, 6, 2], [-27450, -13800, 'xoai', 6, 5, 2], [-27250, -14150, 'nhan', 6, 5, 2]];
export function khoi() {
  const v = P => THREE.ShapeUtils.area(P.map(q => new THREE.Vector2(...q))) > 0 ? P : [...P].reverse(), k = (P, z, z0 = -1) => langTru({ p: v(P), z: [HE + z0 * M, HE + z * M] }), t = (p, q, z, d = .15) => { const u = trong(p, q, d); return k([cong(p, u.map(x => -x)), cong(q, u.map(x => -x)), cong(q, u), cong(p, u)], z); };
  const L = RT.slice(1, -1).map((p, i) => t(p, RT[i + 2], 4));
  return [...CANH.map(q => k(o4(q), 23.5)), k(TT, 19), ...canhThap.map(q => k(o4(q), 68)), ...L, t(HVT[0], HVT[1], 2.6), t(HVT[2], HVT[3], 2.6), t(...HVC, 2.8), t(CG, tren(CG, C3, 4.6), 4.5)];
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

  // ================ TỔ HỢP T&T đang xây
  mo(); { const A = chieuAnh(C, new URL('./anh/to_tt.webp', import.meta.url).href, 2048, 1024), BT = ['bt_moi', '#c2bcae'], BD = ['bt_moi', '#8e887c'], n = TT.length;
    const day = (r, P = TT) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], u = trong(a, p, 1 / M), v = trong(p, c, 1 / M), k = -r * M / (1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]; });   // nới đa giác ra r mét
    const san = (z, d, r, m = BT) => { const P = day(r); P.forEach((p, i) => { const l = khung(p, P[(i + 1) % n]); b.mat([0, z - d, 0], [l, z - d, 0], [l, z, 0], [0, z, 0], m); });
      const l = khung(P[2], P[3]), [g, r_, o_] = luu(), L = p => { const x = p[0] - P[2][0], y = -(p[1] - P[2][1]); return [(x * r_[0] + y * r_[2]) / M, (x * o_[0] + y * o_[2]) / M]; }, Q = P.map(L); for (const T of [[0, 1, 2, 3], [0, 3, 4, 5]]) { b.mat(...T.map(i => [Q[i][0], z, Q[i][1]]), m); b.mat(...[...T].reverse().map(i => [Q[i][0], z - d, Q[i][1]]), BD); } };
    san(5, .5, 1.5); san(8.9, .5, 1.3); san(12.8, .6, 2.4); san(19.2, .6, 1.2);
    // cột vuông sát mép, dầm, tường gạch dở, tầng trên cùng cột mảnh hai nấc
    TT.forEach((p, i) => { const q = TT[(i + 1) % n], w = khung(p, q), m = Math.max(1, Math.round(w / 8)), c = w / m; for (let j = 0; j < m; j++) { const s = Math.max(.4, c * j); for (const [z0, z1] of [[0, 4.5], [5, 8.4], [8.9, 12.2]]) b.hop(s - .4, s + .4, z0, z1, -1, -.2, BT, 'td'); if (w > 20) for (const o of [-9, -17]) for (const [z0, z1] of [[0, 4.5], [5, 8.4], [8.9, 12.2], [12.8, 18.6]]) if (j) b.hop(s - .4, s + .4, z0, z1, o - .4, o + .4, BD, 'td'); if (w > 20 && R() < .4) b.hop(s + .6, s + c - 1, 5, 6.2 + R() * 1.6, -4, -3.8, ['g_lo', '#a89080'], 'd'); }
      b.hop(0, w, 12.8, 13.8, -.2, 0, ['g_lo', '#b0a498'], ''); const v = Math.max(1, Math.round(w / 3.2)); for (let j = 0; j <= v; j++) { const s = Math.min(w - .15, Math.max(.15, w * j / v)); b.hop(s - .15, s + .15, 13.8, 18.6, -.3, .1, BT, 'td'); } b.hop(0, w, 15.6, 15.95, -.3, .1, BT, '');
      for (const z of [5, 8.9]) { for (let s = 1; s < w; s += 2.6) b.hop(s, s + .05, z, z + 1, 1, 1.05, son('#8a7a5c'), 'td'); b.hop(0, w, z + .95, z + 1, 1, 1.05, son('#8a7a5c'), ''); } });
    // tháp : sàn từng tầng, lưới xanh phủ giàn giáo, khe hở lộ sàn, thang vận
    const L9 = [1072, 1584, 344, 680], L10 = [1588, 2044, 344, 680], Z0 = 19.2, HT = 3.5, NT = 14, ZT = Z0 + HT * NT;
    const luoi = (a, e, z0, z1, o, t) => { const k = Math.max(1, Math.round((e - a) / 14)); for (let i = 0; i < k; i++) for (let z = z0; z < z1 - .1; z += 14) { const y = Math.min(z1, z + 14), p = a + (e - a) * i / k, q = a + (e - a) * (i + 1) / k; A.manh(b, [[p, z, o], [q, z, o], [q, y, o], [p, y, o]], [t[0] + 2, t[1] - 2, t[3] - 2 - (t[3] - t[2] - 4) * (y - z) / 14, t[3] - 2]); } };
    canhThap.forEach(([P, Q, sau], k) => { const w = khung(P, Q), KE = k ? [[w * .5, w * .5 + 3]] : [[w * .27, w * .27 + 3], [w * .5, w * .5 + 3.6]];
      for (let f = 0; f <= NT; f++) b.hop(.6, w - .6, Z0 + f * HT - .3, Z0 + f * HT, -sau + .6, -.8, BT, ''); b.hop(1, w - 1, Z0, ZT, -sau + 2, -3.4, ['bt_xam', '#6c6860'], 'd');
      const M_ = [0, ...KE.flat(), w]; for (let j = 0; j < M_.length; j += 2) { const [a, e] = [M_[j], M_[j + 1]], z1 = ZT + [1.6, .4, 2][j / 2]; luoi(a, e, Z0 + .1, z1, .5, L9); b.mat([a, Z0, -1.5], [a, Z0, .5], [a, z1, .5], [a, z1, -1.5], son('#24407c')); b.mat([e, Z0, .5], [e, Z0, -1.5], [e, z1, -1.5], [e, z1, .5], son('#24407c')); for (let s = a; s < e; s += 1.6) b.hop(s, s + .05, z1 - .3, z1 + .8, .42, .47, son('#5c78b8'), 'td'); }
      for (const [a, e] of KE) for (let f = 0; f < NT; f++) { b.tam(a, e, Z0 + f * HT, Z0 + (f + 1) * HT - .3, -3.3, son('#3a3632')); }
      if (!k) { const [a] = KE[1], I = son('#5a5c60'), s = a + 1.8; for (const x of [s - .4, s + .4]) for (const o of [1.6, 2.4]) b.hop(x - .06, x + .06, 0, ZT + 6, o - .06, o + .06, I, 'td'); for (let z = 1; z < ZT + 6; z += 1.5) { b.hop(s - .4, s + .4, z, z + .06, 2.36, 2.42, I, ''); b.mat([s - .4, z, 2.44], [s - .34, z, 2.44], [s + .4, z + 1.5, 2.44], [s + .34, z + 1.5, 2.44], I); } for (let f = 0; f < 5; f++) for (const x of [a + .1, a + 2.2]) b.hop(x, x + 1.3, [.2, 5.1, 9, 13, 16][f], [1.6, 6.4, 10.3, 14.3, 17.3][f], -.4, -.3, son('#d8602c'), ''); b.hop(s + .5, s + 2, 24, 26.4, 1.4, 2.8, son('#c8a030'), ''); }
      const K = luu(); for (const i of [1, 2, 3]) { tra(K); const l = C.xoay(i, w, sau); luoi(0, l, Z0 + .1, ZT + 1, .5, i === 2 ? L9 : L10); } tra(K); bong(ZT + .05, BT, 0, w, -sau, 0);
    });
    // hàng rào : tôn xanh lá phía phố, bạt quảng cáo phía hồ và vòng xuyến, hai cổng
    const O = [[0, 300], [304, 704], [708, 1008], [1012, 1412], [1416, 1716], [1720, 2044], [0, 400, 1]].map(([a, e, h]) => [a + 2, e - 2, h ? 346 : 2, h ? 682 : 338]), CONG = [406, 862, 346, 682], DEL = [870, 1066, 346, 682];
    const bat = (p, q, L, h) => { const l = khung(p, q); let s = 0; const T = L.reduce((t, i) => t + (i[1] - i[0]), 0); b.hop(0, l, 0, h, -.35, -.02, ['s_ton', '#8a9298'], ''); L.forEach((t, i) => { const e = s + l * (t[1] - t[0]) / T, z1 = t === CONG ? h - .4 : h; A.manh(b, [[s, .45, .02], [e, .45, .02], [e, z1, .02], [s, z1, .02]], t); if (t !== CONG) { const x = (s + e) / 2; b.hop(x - .03, x + .03, h - .1, h + .5, 0, .06, son('#3a3c40'), ''); b.hop(x - .03, x + .03, h + .44, h + .5, 0, 1, son('#3a3c40'), ''); b.hop(x - .25, x + .25, h + .3, h + .5, .9, 1.15, son('#2c2e32'), ''); } s = e; });
      for (let x = 0, i = 0; x < l; x += .5, i++) b.tam(x, Math.min(l, x + .5), 0, .45, .02, son(i % 2 ? '#2c2a28' : '#d8b030')); };
    const nua = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    bat(RT[5], RT[6], [DEL, CONG], 6); bat(RT[6], RT[7], [O[0], O[1], O[2]], 6); bat(RT[7], RT[8], [O[4], O[3], O[6]], 6);
    bat(RT[8], nua(RT[8], RT[9], .34), [O[5], O[6], O[2], O[1]], 6); bat(nua(RT[8], RT[9], .34), nua(RT[8], RT[9], .52), [O[3], DEL, CONG], 6); bat(nua(RT[8], RT[9], .52), RT[9], [O[0], O[1], O[2], O[3], O[4]], 6); bat(RT[9], RT[10], [O[4]], 5.6);
    for (const i of [1, 2, 3, 4, 10, 11, 12, 13]) { const l = khung(RT[i], RT[i + 1]), h = i < 5 ? 3.4 : 4; for (let s = 0, j = 0; s < l; s += 2.2, j++) b.hop(s, Math.min(l, s + 2.2), .1, h - R() * .12, -.06, 0, ['t_la', ['#4c8a68', '#417c5c', '#5a9474'][j % 3]], ''); for (let s = .3; s < l; s += 3) b.hop(s, s + .08, 0, h + .1, -.2, -.1, son('#5a5e60'), 'd'); }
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
