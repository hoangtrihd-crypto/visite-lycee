// v34 (anh LE) : đêm ca nhạc. Đèn chiếu lên trời từ đỉnh hai cột gạch, và pháo hoa trên mặt hồ.
// Tất cả tính trong shader : cột sáng = 1 lần vẽ, pháo hoa = 2 lần vẽ. Mặt hồ tự phản chiếu (game.js vẽ lại cả cảnh trong nước).
// Kịch bản pháo hoa tính từ đồng hồ chung (gio) : ai xem cũng thấy cùng một quả, và các màn không lặp lại.
import * as THREE from 'three';

const COT = [[-1362, 748, 612], [-355, 320, 392], [-347, 905, 374]];   // đỉnh hai cột gạch (Hammer) : cột tròn cạnh thềm, cột vuông cạnh sân khấu ; v36 (anh LE) : cụm thứ ba trên chữ « HỌC » của bảng Tiên học lễ

// ---------- số ngẫu nhiên có hạt giống ----------
const bam = n => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return (n ^ (n >>> 16)) >>> 0; };
const xucXac = s => { let a = bam(s) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- pháo hoa : các mẫu ----------
// R : bán kính (u), song : giây sáng, roi : sức rơi, can : sức cản, duoi : độ dài vệt (giây), sang : độ sáng, nhay : nhấp nháy
export const MAU = {
  mauDon: { id: 0, R: 1900, song: 2.3, roi: 336, can: 2.6, duoi: 0.2, sang: 1 },          // mẫu đơn : quả cầu tròn
  cuc: { id: 1, R: 2300, song: 2.9, roi: 384, can: 2.1, duoi: 0.75, sang: .8 },            // hoa cúc : tia dài
  lieu: { id: 2, R: 2200, song: 5.2, roi: 672, can: 1.5, duoi: .95, sang: .62, nhay: .5 },  // liễu rủ : vàng, rơi chậm xuống mặt hồ
  dua: { id: 3, R: 2400, song: 3.2, roi: 672, can: 1.7, duoi: .5, sang: 1.1 },             // cây dừa : vài tia to
  vong: { id: 4, R: 2000, song: 2.5, roi: 320, can: 2.4, duoi: 0.22, sang: 1.1 },           // sao Thổ : vòng tròn quanh quả cầu
  haiLop: { id: 5, R: 2150, song: 2.6, roi: 336, can: 2.4, duoi: 0.4, sang: 1 },            // hai lớp hai màu
  tim: { id: 6, R: 1700, song: 2.7, roi: 272, can: 2.6, duoi: 0.16, sang: 1.25 },           // trái tim
  lachTach: { id: 7, R: 2000, song: 3.3, roi: 416, can: 2.0, duoi: 0.3, sang: .8 },        // cuối cùng nổ lách tách trắng
  chuThap: { id: 8, R: 1950, song: 2.8, roi: 368, can: 2.0, duoi: 0.35, sang: .95 },        // mỗi tia tách làm bốn
  phun: { id: 9, R: 3300, song: 2.7, roi: 1760, can: .9, duoi: .28, sang: .85 },           // phun từ mặt nước lên, hình quạt
  sao: { id: 10, R: 1800, song: 2.6, roi: 272, can: 2.6, duoi: 0.16, sang: 1.25 },          // ngôi sao năm cánh
  nhapNhay: { id: 11, R: 2050, song: 4.2, roi: 368, can: 1.8, duoi: 0.12, sang: 1.3, nhay: 1 },   // đốm trắng chớp tắt
  xoan: { id: 12, R: 2100, song: 2.9, roi: 304, can: 2.0, duoi: 0.3, sang: 1 },                      // xoắn ốc
  // dàn thứ hai, góc trời bên phải tháp gạch (anh LE)
  vuongMien: { R: 2500, song: 5.6, roi: 520, can: 1.35, duoi: 1.1, sang: .6, nhay: .85 },   // vương miện : quả cầu vàng thật to, rủ xuống, đuôi lấp lánh
  noTang: { R: 2000, song: 3.4, roi: 300, can: 2.2, duoi: .22, sang: 1.05 },                 // nổ hai tầng : mỗi chùm nổ thêm lần nữa
  nhen: { R: 2500, song: 2.4, roi: 190, can: 2.4, duoi: .3, sang: 1.15 },                    // mạng nhện : tia dài thẳng tắp
  haiNua: { R: 1900, song: 2.7, roi: 300, can: 2.5, duoi: .24, sang: 1.05 },                 // nửa màu này nửa màu kia
  thac: { R: 2000, song: 5, roi: 620, can: 1.5, duoi: .7, sang: .95, nhay: .5 },          // thác lửa
  hoaSen: { R: 1800, song: 3.2, roi: 170, can: 2.7, duoi: .14, sang: 1.2 },                  // hình : hoa sen, con bướm, mặt cười, năm mới
  buom: { R: 1800, song: 3.1, roi: 170, can: 2.7, duoi: .13, sang: 1.2 },
  matCuoi: { R: 1500, song: 3.2, roi: 160, can: 2.8, duoi: .12, sang: 1.25 },
  nam: { R: 2300, song: 5, roi: 90, can: 3, duoi: .07, sang: 1.35 },
  logo: { R: 1680, song: 11, roi: 45, can: 2.6, duoi: .07, sang: .62, nhay: .72 },                      // huy hiệu trường (anh LE), bảy quả nổ chồng lên nhau ; hiện xong thì lấp lánh rồi rơi chậm
};
const TEN = Object.keys(MAU), QUA = TEN.slice(0, 13).filter(t => t !== 'phun'), HINH = /^(hoaSen|buom|matCuoi|nam|logo)$/, SOI = { dua: 9, nhen: 34 };   // HINH : hình phẳng, quay mặt về sân ; SOI : số tia, mỗi tia nhiều đoạn nối nhau
const SAC = [[.0, .9, .55], [.04, 1, .55], [.09, 1, .55], [.13, 1, .6], [.33, .95, .5], [.45, 1, .55], [.53, 1, .6], [.6, 1, .62], [.75, 1, .65], [.83, 1, .62], [.92, 1, .62]], VANG = [.105, 1, .6], TRANG = [.6, .25, .92];
const HO = { x: [5600, 7400], y: [-2600, 4000], z: -23 };

// một màn dài 8 giây : trả về danh sách quả pháo { t (giây trong màn, lúc nổ), ten, x, y, z, R, a, b (màu), hat }
export const DAI_MAN = 8;
const KIEU_MAN = 12;
export function manPhao(i) {
  // thứ tự các kiểu màn : xáo lại sau mỗi vòng ; bên trong mỗi màn, mẫu, màu, chỗ và lúc nổ đều ngẫu nhiên
  const v = Math.floor(i / KIEU_MAN), rv = xucXac(v * 7919 + 17), tt = Array.from({ length: KIEU_MAN }, (_, k) => k); for (let k = KIEU_MAN - 1; k > 0; k--) { const j = Math.floor(rv() * (k + 1)); [tt[k], tt[j]] = [tt[j], tt[k]]; }
  const kieu = tt[((i % KIEU_MAN) + KIEU_MAN) % KIEU_MAN], r = xucXac(i * 104729 + 31), ds = [], chon = a => a[Math.floor(r() * a.length)], giua = (a, b) => a + (b - a) * r();
  const mau = () => chon(SAC), hai = () => { const a = mau(); let b; do b = r() < .25 ? VANG : r() < .2 ? TRANG : mau(); while (b === a); return [a, b]; };
  const them = (t, ten, y, z, o = {}) => { const [a, b] = o.m || hai(); ds.push({ t: 1.7 + t, ten, x: (o.x ?? giua(5600, 7400) - 1100) + 1100, y: ym + (y - ym) * (o.x || y !== ym ? 1.35 : 1), z: ten === 'phun' ? HO.z : z, R: MAU[ten].R * (o.R || giua(.8, 1.2)), a: ten === 'lieu' && r() < .75 ? VANG : a, b, hat: r() }); };
  const Y = () => giua(...HO.y), Z = () => giua(4700, 7600), ym = giua(200, 1300);
  if (kieu === 0) for (let k = 0; k < 6; k++) them(k * 1.05 + r() * .4, chon(QUA), Y(), Z());                                            // từng quả, mỗi quả một kiểu
  else if (kieu === 1) { const m = hai(), t = chon(['mauDon', 'cuc', 'haiLop', 'vong']); for (let k = 0; k < 7; k++) them(k * .42, t, ym + (k - 3) * 800, 4700 + 1900 * Math.sin(k / 6 * Math.PI), { m, x: 5400, R: .8 }); them(5, 'lieu', ym, 7300, { R: 1.3 }); }   // cầu vồng từ trái sang phải
  else if (kieu === 2) { for (let k = 0; k < 4; k++) them(k * 1.5, 'lieu', ym + (k % 2 ? 1 : -1) * giua(500, 2200), giua(5800, 7600), { R: giua(1, 1.35) }); }       // rừng liễu vàng
  else if (kieu === 3) { const m = hai(); for (let l = 0; l < 3; l++) for (const s of [-1, 1]) them(l * 1.7 + (s > 0 ? .12 : 0), l === 2 ? 'dua' : chon(['cuc', 'chuThap', 'xoan']), ym + s * (900 + l * 700), 4900 + l * 950, { m, x: 5200 }); }   // đối xứng hai bên
  else if (kieu === 4) { for (let k = 0; k < 5; k++) them(k * .22 - .9, 'phun', ym + (k - 2) * 900, HO.z, { x: 5000 }); const m = hai(); for (let k = 0; k < 5; k++) them(2.6 + (4 - k) * .22, 'phun', ym + (k - 2) * 900, HO.z, { x: 5000, m }); them(4.6, 'mauDon', ym, 6800, { R: 1.5 }); }   // đài phun trên mặt nước
  else if (kieu === 5) { them(.2, 'tim', ym - 1500, 5900, { x: 5200, m: [SAC[0], SAC[10]], R: 1.15 }); them(1.0, 'tim', ym + 1500, 5900, { x: 5200, m: [SAC[10], SAC[0]], R: 1.15 }); them(3.2, chon(['cuc', 'vong']), ym, 7000, { R: 1.3 }); them(4.8, 'nhapNhay', ym, 5400, { R: 1.4 }); }
  else if (kieu === 6) { const m = [mau(), TRANG]; for (let k = 0; k < 9; k++) them(k * .3 + r() * .12, 'lachTach', Y(), Z(), { m: r() < .5 ? m : undefined, R: giua(.6, .95) }); them(4.6, 'dua', ym, 7200, { R: 1.3 }); }   // lách tách dồn dập
  else if (kieu === 7) { for (let k = 0; k < 3; k++) them(k * 1.6, 'vong', ym + (k - 1) * 2000, 5700 + (k % 2) * 1000, { R: 1.25 }); them(5, 'haiLop', ym, 7100, { R: 1.4 }); }
  else if (kieu === 8) { them(.3, 'sao', ym - 1500, 6000, { x: 5200, m: [VANG, SAC[0]] }); them(.9, 'sao', ym + 1500, 6000, { x: 5200, m: [VANG, SAC[0]] }); them(2.4, 'sao', ym, 7200, { x: 5200, R: 1.3, m: [SAC[0], VANG] }); for (let k = 0; k < 3; k++) them(4.2 + k * .25, 'chuThap', ym + (k - 1) * 1700, 5200); }
  else if (kieu === 9) { for (let k = 0; k < 5; k++) them(k * .9, 'xoan', ym + (k - 2) * 1100, 4800 + 600 * k, { R: giua(.75, 1.05) }); them(5.2, 'cuc', ym, 7200, { R: 1.4, m: [VANG, SAC[0]] }); }
  else if (kieu === 10) { const nam = NAM_MOI(i); if (nam) ds.push({ t: 2.3, ten: 'nam', ...choNo(-4, 30, 7000), R: 2300, a: VANG, b: SAC[0], hat: r(), nam }); else them(1.2, chon(QUA), ym, 6900, { R: 1.6 }); them(5, chon(QUA), Y(), Z(), { R: 1.3 }); }                               // lắng lại : hai quả thật to
  else { for (let k = 0; k < 14; k++) them(k * .38 + r() * .2, chon(QUA), Y(), Z(), { R: giua(.75, 1.25) }); for (let k = 0; k < 3; k++) them(5.6 + k * .1, 'lieu', ym + (k - 1) * 2000, 7200, { R: 1.35 }); }   // cao trào
  // lót thêm cho đầy trời : hai ba quả nhỏ ở xa, và cứ ba màn lại có một hàng đài phun trên mặt nước
  if (kieu !== 11 && !(kieu === 10 && NAM_MOI(i))) for (let k = 0, n = 2 + Math.floor(r() * 2); k < n; k++) them(.6 + k * 2.4 + r() * 1.2, chon(['mauDon', 'cuc', 'haiLop', 'lachTach', 'nhapNhay']), Y(), giua(3000, 4600), { x: giua(6000, 7000), R: giua(.5, .75) });
  if (kieu !== 4 && r() < .35) { const m = hai(), t = giua(0, 4); for (let k = 0; k < 5; k++) them(t + Math.abs(k - 2) * .18, 'phun', ym + (k - 2) * 1000, HO.z, { x: 5000, m, R: .8 }); }
  // logo trường, đúng đầu mỗi phút (anh LE) : trong lúc đó trời phía sân khấu để trống cho dễ nhìn
  const LG = []; for (let p = Math.floor((i - 1) * DAI_MAN / 60); p * 60 < (i + 2) * DAI_MAN; p++) LG.push(p * 60 - i * DAI_MAN + 1.7);
  const vuong = (q, xa) => LG.some(t => q.t > t - (MAU[q.ten].song > 4 ? 3.5 : 2) && q.t < t + 8.5) && !xa;
  const logo = LG.filter(t => t - 1.7 >= 0 && t - 1.7 < DAI_MAN).flatMap(t => MAU_LOGO.map(([a, b], k) => ({ t, ten: 'logo', ...choNo(-3, 31, 7000), R: MAU.logo.R, a, b, hat: (k * .37 + .1) % 1, nam: k + 1, phu: k > 0 })));
  return [...ds.filter(q => !vuong(q)), ...manGoc(i).filter(q => !vuong(q, q.th < -.68)), ...logo].sort((a, b) => a.t - b.t);
}

// ---------- dàn thứ hai : góc trời bên phải tháp gạch (anh LE khoanh trên ảnh, 31/12/2026) ----------
// Chỗ nổ tính theo hướng nhìn từ giữa sân : ph = độ lệch sang phải, cao = góc ngước, xa = khoảng cách
const SAN = [-1330, 640, 80], VONG = [[34.9, 43], [51.2, 38.9], [43.6, 29], [57.1, 26.8], [27, 24], [48.4, 19]];   // sáu vòng anh LE vẽ
const NAM_MOI = i => { const d = new Date((i * DAI_MAN + 7 * 3600) * 1000), m = d.getUTCMonth(); return m === 11 ? d.getUTCFullYear() + 1 : m < 2 ? d.getUTCFullYear() : 0; };   // tháng 12 → tháng 2 : bắn số của năm mới (giờ Việt Nam)
const choNo = (ph, cao, xa) => { const th = -ph * Math.PI / 180, c = cao * Math.PI / 180; return { x: SAN[0] + xa * Math.cos(c) * Math.cos(th), y: SAN[1] + xa * Math.cos(c) * Math.sin(th), z: SAN[2] + xa * Math.sin(c), th, ng: c }; };
const KIEU_GOC = 8;
export function manGoc(i) {
  const v = Math.floor(i / KIEU_GOC), rv = xucXac(v * 6151 + 71), tt = Array.from({ length: KIEU_GOC }, (_, k) => k); for (let k = KIEU_GOC - 1; k > 0; k--) { const j = Math.floor(rv() * (k + 1)); [tt[k], tt[j]] = [tt[j], tt[k]]; }
  const kieu = tt[((i % KIEU_GOC) + KIEU_GOC) % KIEU_GOC], r = xucXac(i * 7717 + 5), ds = [], giua = (a, b) => a + (b - a) * r(), chon = a => a[Math.floor(r() * a.length)], mau = () => chon(SAC), hai = () => { const a = mau(); let b; do b = r() < .25 ? VANG : mau(); while (b === a); return [a, b]; };
  const them = (t, ten, ph, cao, o = {}) => { const [a, b] = o.m || hai(), xa = o.xa || giua(6600, 7900); ds.push({ t: 1.7 + t, ten, ...choNo(ph, cao, xa), R: MAU[ten].R * (o.R || giua(.75, 1.05)), a, b, hat: r(), nam: o.nam }); };
  const HONG = SAC[9], NGOC = SAC[5], DO = SAC[0], nam = NAM_MOI(i), rac = (t, n = 2) => { for (let k = 0; k < n; k++) { const [p, c] = chon(VONG); them(t + k * .7 + r() * .4, chon(['haiNua', 'mauDon', 'cuc', 'noTang', 'nhen']), p + giua(-3, 3), c + giua(-2, 2), { R: giua(.45, .7) }); } };
  if (kieu === 0) { if (nam) them(.5, 'nam', 46, 27, { R: 1, xa: 6800, nam, m: [VANG, DO] }); else them(.5, 'sao', 43, 30, { R: 1.2 }); for (const [k, p] of [[0, 27], [1, 58], [2, 34], [3, 51]]) them(4.3 + k * .3, 'nhen', p, k < 2 ? 22 : 41, { R: .6, m: [k % 2 ? DO : VANG, VANG] }); }   // số của năm mới
  else if (kieu === 1) { them(.3, 'hoaSen', 34, 33, { m: [HONG, VANG], R: 1 }); them(1.5, 'hoaSen', 52, 28, { m: [HONG, VANG], R: 1 }); them(3.6, 'vuongMien', 43, 36, { m: [VANG, TRANG], R: .9 }); rac(5); }          // hoa sen
  else if (kieu === 2) { for (let k = 0; k < 3; k++) them(k * 1.5, 'vuongMien', [30, 55, 42][k], [30, 33, 41][k], { m: [VANG, k === 2 ? TRANG : VANG], R: [.85, .85, 1.1][k] }); rac(5.2, 3); }                      // rừng vương miện
  else if (kieu === 3) { for (let k = 0; k < 5; k++) { const [p, c] = VONG[[4, 0, 2, 1, 3][k]]; them(k * .95, 'noTang', p, c, { R: giua(.75, 1) }); } them(5.6, 'nhen', 43, 33, { R: 1.15 }); }                                // nổ hai tầng
  else if (kieu === 4) { them(.3, 'buom', 33, 30, { R: .9, m: [NGOC, HONG] }); them(1.3, 'buom', 53, 34, { R: .9, m: [HONG, VANG] }); them(2.5, 'buom', 43, 22, { R: .75, m: [VANG, DO] }); rac(4.6, 3); }           // đàn bướm
  else if (kieu === 5) { const m = r() < .5 ? [VANG, TRANG] : [TRANG, NGOC]; them(.2, 'thac', 33, 30, { m, R: 1, xa: 7300 }); them(.7, 'thac', 53, 30, { m, R: 1, xa: 7300 }); for (let k = 0; k < 4; k++) them(2.4 + k * .8, 'haiNua', 30 + k * 9, 41 - (k % 2) * 4, { R: .6 }); }   // thác lửa
  else if (kieu === 6) { for (let k = 0; k < 9; k++) { const [p, c] = VONG[k % 6]; them(k * .5 + r() * .15, chon(['haiNua', 'noTang', 'nhen', 'haiLop', 'vong', 'xoan', 'chuThap']), p + giua(-3, 3), c + giua(-2, 2), { R: giua(.6, .85) }); } them(5.7, 'vuongMien', 43, 36, { m: [VANG, TRANG], R: 1.1 }); }   // dồn dập đủ sáu vòng
  else { them(.4, 'matCuoi', 36, 33, { R: 1, m: [VANG, DO] }); them(1.7, 'tim', 53, 32, { R: .9, m: [DO, HONG] }); them(4, 'nhapNhay', 43, 35, { R: 1.1, m: [TRANG, VANG] }); rac(5); }                                 // mặt cười, trái tim
  return ds;
}
// điểm của các hình phẳng : [ngang, cao, màu 2 (0…1)]
// nét của chữ số, ô rộng 1 cao 2 ; chữ số tròn thì dùng cung elip : [tâm x, tâm y, rx, ry, góc đầu, góc cuối]
const NET = { 0: [[.5, 1, .5, 1, 0, 360]], 1: [[.1, 1.6, .55, 2], [.55, 2, .55, 0]], 2: [[.5, 1.5, .5, .5, 170, -35], [.91, 1.21, 0, 0], [0, 0, 1, 0]], 3: [[.45, 1.52, .5, .48, 150, -90], [.45, .52, .55, .52, 90, -150]], 4: [[.75, 0, .75, 2], [.75, 2, 0, .6], [0, .6, 1, .6]], 5: [[.95, 2, .15, 2], [.15, 2, .1, 1.1], [.45, .62, .55, .62, 125, -150]], 6: [[.5, .6, .5, .6, 0, 360], [.75, 2, .03, .8]], 7: [[0, 2, 1, 2], [1, 2, .35, 0]], 8: [[.5, 1.5, .42, .5, 0, 360], [.5, .5, .5, .5, 0, 360]], 9: [[.5, 1.4, .5, .6, 0, 360], [.97, 1.2, .25, 0]] };
const netDiem = (n, u) => { if (n.length === 4) return [n[0] + (n[2] - n[0]) * u, n[1] + (n[3] - n[1]) * u]; const a = (n[4] + (n[5] - n[4]) * u) * Math.PI / 180; return [n[0] + n[2] * Math.cos(a), n[1] + n[3] * Math.sin(a)]; };
const dai = n => { let s = 0, a = netDiem(n, 0); for (let k = 1; k <= 24; k++) { const b = netDiem(n, k / 24); s += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } return s; };
function chuSo(c, u) { const N = NET[c], D = N.map(dai); let s = u * D.reduce((a, b) => a + b); for (let k = 0; k < N.length; k++) { if (s <= D[k] || k === N.length - 1) return netDiem(N[k], Math.min(1, s / D[k])); s -= D[k]; } }
// ---------- logo trường (ảnh anh LE gửi, 945 x 945 điểm), chữ NGUYỄN TRÃI thay bằng NT ----------
const XANH = [.58, 1, .55], MAU_LOGO = [[XANH, XANH], [TRANG, TRANG], [TRANG, TRANG], [VANG, VANG], [VANG, VANG], [XANH, XANH], [XANH, XANH]];   // khung, sách (2), thuyền, NT và sao, sóng trái, sóng phải
const LOGO = (() => {
  const D = (...p) => p, Q = (a, c, b) => Array.from({ length: 21 }, (_, k) => { const u = k / 20, v = 1 - u; return [0, 1].map(j => v * v * a[j] + 2 * u * v * c[j] + u * u * b[j]); });
  const E = (x, y, rx, ry, s) => Array.from({ length: 25 }, (_, k) => { const a = k / 24 * Math.PI / 2; return [x + s * Math.sin(a) * rx, y - Math.cos(a) * ry]; });
  const song = (x, s) => [E(x, 885, 316, 300, s), E(x, 885, 346, 330, s), E(x, 888, 247, 235, s), E(x, 893, 168, 155, s)];
  return [
    [D([9, 10], [937, 10], [937, 936], [9, 936], [9, 10])],
    [[[53, 508], ...Q([52, 159], [300, 148], [465, 206]), ...Q([465, 206], [700, 125], [880, 163]), [884, 505]], [[85, 508], ...Q([84, 204], [290, 195], [461, 243])]],
    [[...Q([461, 243], [680, 170], [840, 208]), [842, 505]], [[124, 508], ...Q([123, 253], [300, 243], [467, 286]), ...Q([467, 286], [660, 225], [811, 257]), [815, 505]]],
    [[...Q([263, 287], [460, 354], [665, 289]), [618, 343], [312, 345], [263, 287]], [...Q([154, 335], [460, 420], [770, 333]), [713, 403], [213, 402], [154, 335]]],
    [D([352, 545], [352, 435], [442, 545], [442, 435]), D([484, 435], [588, 435]), D([536, 435], [536, 545]), [...Q([467, 28], [474, 66], [512, 72]), [467, 73], [467, 28]], [...Q([464, 118], [459, 80], [421, 73]), [467, 73], [464, 118]]],
    song(60, 1), song(875, -1),
  ].map(L => { const doan = L.flatMap(p => p.slice(1).map((b, k) => [p[k], b, Math.hypot(b[0] - p[k][0], b[1] - p[k][1])])); return { doan, dai: doan.reduce((s, d) => s + d[2], 0) }; });
})();
function diemLogo(k, tia) { const { doan, dai } = LOGO[k]; let s = tia * dai; for (const [a, b, l] of doan) { if (s <= l) { const u = l ? s / l : 0; return [(a[0] + (b[0] - a[0]) * u - 473) / 464, (473 - a[1] - (b[1] - a[1]) * u) / 464, 0]; } s -= l; } return [0, 0, 0]; }
function hinhPhang(ten, tia, t, nam) {
  if (ten === 'logo') return diemLogo(nam - 1, tia);
  const g = tia * Math.PI * 2;
  if (ten === 'hoaSen') { const canh = (u, R, lech) => { const a = u * Math.PI * 2, q = R * (.42 + .58 * Math.abs(Math.cos(a * 4)) ** .7); return [Math.sin(a + lech) * q, Math.cos(a + lech) * q]; }; return tia < .56 ? [...canh(tia / .56, 1, 0), 0] : tia < .88 ? [...canh((tia - .56) / .32, .62, Math.PI / 8), .4] : [Math.cos(g * 8.4) * .16, Math.sin(g * 8.4) * .16, 1]; }   // hai lớp cánh và nhụy vàng
  if (ten === 'buom') { const u = g, q = (Math.exp(Math.sin(u)) - 2 * Math.cos(4 * u) + Math.sin((2 * u - Math.PI) / 24) ** 5) / 3.6; return [Math.cos(u) * q, Math.sin(u) * q - .1, Math.min(1, Math.abs(q))]; }
  if (ten === 'matCuoi') { if (tia < .58) { const a = tia / .58 * Math.PI * 2; return [Math.sin(a), Math.cos(a), 0]; } if (tia < .78) { const u = (tia - .58) / .1, a = u * Math.PI * 2; return [(u < 1 ? -.36 : .36) + Math.cos(a) * .09, .3 + Math.sin(a) * .16, 1]; } const a = ((tia - .78) / .22 - .5) * 2.1; return [Math.sin(a) * .6, -Math.cos(a) * .6 + .06, 1]; }
  const S = String(nam), u = tia * S.length, n = Math.min(S.length - 1, Math.floor(u)), [x, y] = chuSo(S[n], u - n), W = S.length * 1.45 - .45; return [(n * 1.45 + x - W / 2) / W * 2, (y - 1) / W * 2, n % 2 * .9];
}

export function taoDem({ scene, H2T, nhe = false }) {
  const nhom = new THREE.Group(); nhom.name = 'demCaNhac'; nhom.visible = false; scene.add(nhom);
  const U = { uT: { value: 0 }, uNhip: { value: 0 }, uC: { value: 0 }, uH: { value: 720 } };

  // ---------- đèn chiếu trời ----------
  const SO = nhe ? 3 : 4, nT = COT.length * SO, gT = new THREE.InstancedBufferGeometry(), iG = new Float32Array(nT * 4), iD = new Float32Array(nT * 4);
  gT.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, .12, 0, -1, .12, 0, 1, 1, 0, -1, 1, 0], 3)); gT.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5]);
  const chan = COT.map(c => H2T(...c)), datG = () => { for (let i = 0; i < nT; i++) { const c = chan[Math.floor(i / SO)], a = i * 2 * Math.PI / SO; if (i < 2 * SO) iG.set([c.x + Math.cos(a) * 26, c.y + 10, c.z + Math.sin(a) * 26, i], i * 4); else iG.set([c.x, c.y + 10, c.z + (i % SO - (SO - 1) / 2) * 30, i], i * 4); } }; datG();
  gT.setAttribute('iG', new THREE.InstancedBufferAttribute(iG, 4)); gT.setAttribute('iD', new THREE.InstancedBufferAttribute(iD, 4).setUsage(THREE.DynamicDrawUsage)); gT.instanceCount = nT;
  const tia = new THREE.Mesh(gT, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: U,
    vertexShader: `attribute vec4 iG, iD; uniform float uNhip; varying vec3 vP; varying vec3 vC; varying float vX; vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
      void main() { float l = position.y * position.y * 16000.0; vec3 w = iG.xyz + iD.xyz * l, c = cameraPosition - w, s = normalize(cross(iD.xyz, c)); float R = 22.0 + l * .062; w += s * position.x * R; vP = vec3(position.x * R, l, R);
        vC = mix(hue(iD.w), vec3(1.0), .16); vX = smoothstep(20.0, 400.0, length(c)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `uniform float uC; varying vec3 vP; varying vec3 vC; varying float vX; void main() { float x = abs(vP.x / vP.z), a = (exp(-x * x * 4.5) * .62 + exp(-x * x * 26.0) * .3) * smoothstep(1.0, .55, x); a *= (.8 * exp(-vP.y / 1900.0) + .16) * smoothstep(16000.0, 5000.0, vP.y); gl_FragColor = vec4((vC + exp(-x * x * 40.0 - vP.y / 900.0) * .3) * a * uC * vX, 1.0); }` }));
  tia.frustumCulled = false; tia.renderOrder = 2; nhom.add(tia);
  // vỏ đèn và quầng sáng ở chân
  const vo = new THREE.InstancedMesh(new THREE.CylinderGeometry(19, 13, 28, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x16181d, side: THREE.DoubleSide }), nT); vo.frustumCulled = false; nhom.add(vo);
  const gQ = new THREE.BufferGeometry(); gQ.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nT * 3), 3)); gQ.setAttribute('mau', new THREE.BufferAttribute(new Float32Array(nT * 3), 3)); const datQ = () => { for (let i = 0; i < nT; i++) gQ.attributes.position.setXYZ(i, iG[i * 4], iG[i * 4 + 1] + 8, iG[i * 4 + 2]); }; datQ();
  const quang = new THREE.Points(gQ, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'attribute vec3 mau; uniform float uH; varying vec3 vC; void main() { vC = mau; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(130.0 * uH * projectionMatrix[1][1] * .5 / -v.z, 4.0, 220.0); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'uniform float uC; varying vec3 vC; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p); gl_FragColor = vec4((vC * exp(-d * 5.0) * .7 + exp(-d * 40.0)) * uC * smoothstep(1.0, .6, d), 1.0); }' })); quang.frustumCulled = false; quang.renderOrder = 2; nhom.add(quang);
  const _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
  function chieuTroi(T, nhip) {
    for (let i = 0; i < nT; i++) {
      const cot = Math.floor(i / SO), k = i % SO, a = T * (.17 + .05 * k) * (cot ? -1 : 1) + k * 2 * Math.PI / SO, f = Math.floor(T / 14 + cot * .5) % 3, u = Math.min(1, (T / 14 + cot * .5) % 1 * 7), ng = f => f === 0 ? .34 + .16 * Math.sin(T * .43 + k) : f === 1 ? .16 + .1 * Math.sin(T * .8) : .5 + .14 * Math.sin(T * .6 + k * 1.7), n = ng((f + 2) % 3) * (1 - u) + ng(f) * u;   // xoay, chụm lại, xòe ra
      _d.set(Math.cos(a) * Math.sin(n), Math.cos(n), Math.sin(a) * Math.sin(n)); const h = (k / SO + cot * .13 + T * .021 + Math.floor(nhip / 16) * .19) % 1;
      iD.set([_d.x, _d.y, _d.z, h], i * 4); _q.setFromUnitVectors(_y, _d); _m.compose(_p.set(iG[i * 4], iG[i * 4 + 1] - 2, iG[i * 4 + 2]), _q, _s); vo.setMatrixAt(i, _m); _c.setHSL(h, 1, .6); gQ.attributes.mau.setXYZ(i, _c.r, _c.g, _c.b);
    }
    gT.attributes.iD.needsUpdate = vo.instanceMatrix.needsUpdate = gQ.attributes.mau.needsUpdate = true;
  }

  // ---------- pháo hoa ----------
  const O = nhe ? 20 : 26, L = nhe ? 7 : 14, TIA = nhe ? 90 : 170, N = TIA * L, LEN = 14;   // O quả cùng lúc, mỗi quả TIA tia, mỗi tia L đốm nối đuôi ; LEN đốm cho vệt bay lên
  // Mọi tính toán theo mẫu (hướng từng tia, màu, tách tia…) làm ở đây, một lần lúc phóng, rồi cất vào ảnh số. Shader chỉ còn một công thức chung, không rẽ nhánh :
  // bản đầu để hết mười ba mẫu trong shader, máy anh LE (Intel Iris Xe, D3D11) mất WebGL ngay khi bật ; bản này chạy ổn trên cùng máy đó.
  const n = O * N, aS = new Float32Array(n * 4), rr = xucXac(5), CAU = [];
  for (let t = 0; t < TIA; t++) { const y = 1 - 2 * (t + .5) / TIA, g = t * 2.399963 + (rr() - .5) * .25, q = Math.sqrt(1 - y * y), k = .9 + rr() * .12; CAU.push([Math.cos(g) * q * k, y * k, Math.sin(g) * q * k, rr()]); }
  for (let o = 0, i = 0; o < O; o++) for (let t = 0; t < TIA; t++) for (let l = 0; l < L; l++, i++) aS.set([o, t, l / L, CAU[t][3]], i * 4);
  const anh = (w, h) => { const t = new THREE.DataTexture(new Float32Array(w * h * 4), w, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
  const tS = anh(5, O), tD = anh(TIA, O * 2), S = tS.image.data, D = tD.image.data; for (let o = 0; o < O; o++) S[o * 20 + 3] = -99;
  // tS, mỗi quả 5 ô : [chỗ nổ, tuổi (< 0 : đang bay lên)] [phần đuôi mỗi tia, bán kính, giây sáng, hạt] [rơi, cản, đuôi, nhấp nháy] [màu 1, độ sáng] [màu 2, lách tách]
  // tD, mỗi tia 2 ô : [hướng, phần nguyên = chỗ trên tia x 100, phần lẻ = pha màu 2] [hướng tách lúc sau, đổi sang màu 2 lúc sau ; số âm = tốc độ rơi lúc sau]
  const DOC = 'uniform highp sampler2D tS, tD; uniform float uH, uC, uT; vec4 o4(int o, int k) { return texelFetch(tS, ivec2(k, o), 0); }\n', UP = { ...U, tS: { value: tS }, tD: { value: tD }, uNhe: { value: nhe ? 1.25 : 1 } };
  const diem = (ten, kich, data, vs, fs, thuTu) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(data.length / kich * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(data, kich)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: UP, vertexShader: DOC + vs, fragmentShader: fs })); m.name = ten; m.frustumCulled = false; m.renderOrder = thuTu; nhom.add(m); return m; };
  const DOM = 'varying vec3 vC; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p); gl_FragColor = vec4(vC * max(0.0, exp(-d * 3.2) - .04) * 1.25 + dot(vC, vec3(.4)) * exp(-d * 16.0) * step(d, 1.0), 1.0); }';
  const CUOI = 'vec4 v = viewMatrix * vec4(w, 1.0); float px = sz * uNhe * uH * projectionMatrix[1][1] * 1.5 / max(10.0, -v.z); s *= min(1.0, px / 2.2 + .15) * step(v.z, -10.0); gl_PointSize = clamp(px, 2.0, 46.0); vC = c * s * uC; gl_Position = s > .003 ? projectionMatrix * v : vec4(2.0, 2.0, 2.0, 1.0); }';
  const phao = diem('phao', 4, aS, `uniform float uNhe; attribute vec4 aS; varying vec3 vC; float hat(float n) { return fract(sin(n * 91.345) * 47453.5453); }
      void main() {
        int o = int(aS.x + .5), t = int(aS.y + .5); vec4 P = o4(o, 0), K = o4(o, 1), Q = o4(o, 2), A = o4(o, 3), B = o4(o, 4), d = texelFetch(tD, ivec2(t, o * 2), 0), d2 = texelFetch(tD, ivec2(t, o * 2 + 1), 0);
        float a = P.w, h = aS.w, dai = floor(d.w) * .01 + aS.z * K.x, b0 = a - dai * Q.z * (1.0 + a * 1.3), b = max(0.0, b0), u = clamp(a / K.z, 0.0, 1.0), k = Q.y, e = 1.0 - exp(-k * b);
        vec3 w = P.xyz + (d.xyz * e + d2.xyz * (1.0 - exp(-3.0 * max(0.0, b - .75)))) * K.y; w.y -= Q.x * (b / k - e / (k * k));
        float F = max(0.0, -d2.w), tb = max(0.0, b - 2.8); w.y -= F * 215.0 * tb * tb / (tb + 2.2); w.xz += (vec2(h, fract(h * 7.3)) - .5) * F * 36.0 * tb;   // logo : đứng yên một lúc rồi rơi chậm, mỗi đốm một tốc độ
        float s = step(0.0, a) * step(a, K.z) * step(0.0, b0) * step(-24.0, w.y) * pow(1.0 - u, .85) * 1.25 * mix(1.35, .22, dai) * (1.0 + 2.2 * exp(-max(0.0, a) * 7.0));
        vec3 c = mix(mix(A.rgb, B.rgb, clamp(fract(d.w) * 1.02 + d2.w * smoothstep(.3, .55, u + dai * .05), 0.0, 1.0)), vec3(1.0), .75 * exp(-max(0.0, a) * 6.0));
        s *= mix(1.0, step(.55, hat(h * 13.0 + aS.y + floor(uT * 15.0 + h * 7.0))) * 2.0, Q.w * smoothstep(.12, .35, u));
        float r = max(0.0, B.w) * step(.5, u), z = step(.78, hat(aS.y * 3.1 + aS.z * 17.0 + floor(uT * 24.0))); s = mix(s, z * 3.0 * (1.0 - u) * step(a, K.z), r); w += (vec3(hat(aS.y + aS.z), hat(aS.y + 2.0 + aS.z), hat(aS.y + 5.0 + aS.z)) - .5) * 260.0 * r; c = mix(c, vec3(1.0, .95, .85), r * .75);
        s *= A.a; float sz = (K.x < .5 ? 40.0 : 32.0) * mix(1.0, .55, dai); ` + CUOI, DOM, 2);
  // vệt sáng bay từ mặt hồ lên
  const aB = new Float32Array(O * LEN * 4); for (let o = 0, i = 0; o < O; o++) for (let l = 0; l < LEN; l++, i++) aB.set([o, l / LEN, rr(), rr()], i * 4);
  const bay = diem('bay', 4, aB, `uniform float uNhe; attribute vec4 aS; varying vec3 vC; void main() { int o = int(aS.x + .5); vec4 P = o4(o, 0), K = o4(o, 1); float a = P.w, u = 1.0 + (a - aS.y * .34) / 1.6, v0 = 1.0 - clamp(u, 0.0, 1.0), e = 1.0 - v0 * v0;
        vec3 w = vec3(P.x + (K.w - .5) * 500.0 * (1.0 - e), mix(-23.0, P.y, e), P.z + (fract(K.w * 37.0) - .5) * 700.0 * (1.0 - e)) + (vec3(aS.z, aS.w, fract(aS.z * 7.0)) - .5) * 40.0 * aS.y, c = vec3(1.0, .75, .4); float sz = 20.0, s = step(0.0, u) * step(u, 1.0) * step(a, .1) * step(40.0, P.y) * (1.0 - aS.y) * (.55 + .3 * fract(aS.z * 9.0 + uT * 11.0)); ` + CUOI, DOM, 2);
  // chớp sáng lúc nổ và quầng khói sáng nhẹ
  const chop = diem('chop', 1, Float32Array.from({ length: O }, (_, o) => o), `attribute float aS; varying vec3 vC; void main() { int o = int(aS + .5); vec4 P = o4(o, 0), K = o4(o, 1), Q = o4(o, 2), A = o4(o, 3); float a = max(0.0, P.w), mot = step(-.5, o4(o, 4).w), nho = P.y < 40.0 ? .35 : 1.0, s = step(0.0, P.w) * step(P.w, K.z) * (exp(-a * 8.0) * .75 + .2 * exp(-a * .9)) * nho * mot;
        vec4 v = viewMatrix * vec4(P.xyz - vec3(0.0, Q.x * a * .12, 0.0), 1.0); gl_PointSize = clamp(K.y * 2.1 * nho * uH * projectionMatrix[1][1] * .5 / max(10.0, -v.z), 8.0, 640.0); vC = mix(A.rgb, vec3(1.0), .35 * exp(-a * 8.0)) * s * uC; gl_Position = s > .003 && v.z < -10.0 ? projectionMatrix * v : vec4(2.0, 2.0, 2.0, 1.0); }`,
    'varying vec3 vC; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p); gl_FragColor = vec4(vC * max(0.0, exp(-d * 5.0) - .0067), 1.0); }', 1.9);

  // hướng của từng tia, theo mẫu
  const bamS = v => { v = Math.sin(v * 91.345) * 47453.5453; return v - Math.floor(v); }, pi2 = Math.PI * 2;
  const xoay = ([x, y, z], a, b) => { let c = Math.cos(a), s = Math.sin(a); [x, z] = [c * x + s * z, c * z - s * x]; c = Math.cos(b); s = Math.sin(b); return [c * x + s * y, c * y - s * x, z]; };
  const chuan = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, tich = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function huong(i, ten, hs, th = 0, nam = 0, ng = 0) {
    for (let t = 0; t < TIA; t++) {
      const tia = t / TIA, h = CAU[t][3], c0 = CAU[t]; let d = [c0[0], c0[1], c0[2]], cho = 0, m = 0, d2 = [0, 0, 0], sau = 0;
      if (HINH.test(ten)) { const [a, b, c] = hinhPhang(ten, tia, t, nam); const e = -Math.sin(ng) * b; d = [a * Math.sin(th) + e * Math.cos(th), b * Math.cos(ng), a * Math.cos(th) - e * Math.sin(th)]; m = c; if (ten === 'logo') sau = -(.84 + .32 * h); }   // ngả mặt về phía người xem
      else if (ten === 'vuongMien') sau = 1; else if (ten === 'haiNua') m = d[0] * Math.cos(hs * 6.28) + d[1] * .8 + d[2] * Math.sin(hs * 6.28) > 0 ? 1 : 0;
      else if (ten === 'noTang') { const n = 15, c = CAU[Math.floor((t % n + .5) * TIA / n)]; d2 = CAU[Math.floor(Math.floor(t / n) * TIA / Math.ceil(TIA / n)) % TIA].slice(0, 3).map((x, j) => x * .42 + c0[j] * .06); d = [c[0] * .8, c[1] * .8, c[2] * .8]; sau = 1; }
      else if (ten === 'nhen') { const n = SOI.nhen, c = CAU[Math.floor((t % n + .5) * TIA / n)]; d = [c[0], c[1], c[2]]; cho = Math.floor(t / n) / Math.ceil(TIA / n); m = cho; }
      else if (ten === 'thac') { const a = (tia - .5) * 2; d = [a * Math.sin(th) + c0[0] * .06, .22 * h + .08, a * Math.cos(th) + c0[2] * .06]; m = h; cho = bamS(t + 3) * .45; }
      else if (ten === 'cuc') sau = 1; else if (ten === 'mauDon') sau = hs > .5 ? 1 : 0;
      else if (ten === 'dua') { const n = t % 9, g = n * .698 + hs * 6.28; d = chuan([Math.cos(g), .28 + .5 * bamS(n + hs * 9), Math.sin(g)]).map((x, j) => x * (1 - .1 * h) + c0[j] * .035); cho = Math.floor(t / 9) / Math.ceil(TIA / 9); }
      else if (ten === 'vong') { if (tia < .5) { const g = tia * 2 * pi2; d = xoay([Math.cos(g) * 1.08, 0, Math.sin(g) * 1.08], hs * 6.28, .5 + hs * .5); m = 1; } else d = CAU[Math.floor((tia - .5) * 2 * TIA)].slice(0, 3).map(x => x * .55); }
      else if (ten === 'haiLop') { if (t % 2 === 0) { d = d.map(x => x * .52); m = 1; } }
      else if (ten === 'tim') { const g = tia * pi2, y = th + (hs - .5) * .6; let a = Math.sin(g) ** 3, b = (13 * Math.cos(g) - 5 * Math.cos(2 * g) - 2 * Math.cos(3 * g) - Math.cos(4 * g)) / 16; if (t % 4 === 0) { a *= .6; b *= .6; m = 1; } d = [a * Math.sin(y), b, a * Math.cos(y)]; }
      else if (ten === 'phun') { const q = .72 + .3 * bamS(t); d = chuan([(h - .5) * .16, 1, (tia - .5) * 1.5]).map(x => x * q); }
      else if (ten === 'sao') { const g = tia * 5, k = Math.floor(g), f = g - k, a0 = k * 1.25664, p = (a, r) => [Math.sin(a) * r, Math.cos(a) * r], A = f < .5 ? p(a0, 1) : p(a0 + .62832, .4), B = f < .5 ? p(a0 + .62832, .4) : p(a0 + 1.25664, 1), v = f * 2 % 1; let a = A[0] + (B[0] - A[0]) * v, b = A[1] + (B[1] - A[1]) * v; if (t % 5 === 0) { a *= .45; b *= .45; m = 1; } d = [a * Math.sin(th), b, a * Math.cos(th)]; }
      else if (ten === 'xoan') { const g = tia * pi2 * 3 + hs * 6.28, q = .25 + .75 * tia; d = xoay([Math.cos(g) * q, (tia - .5) * .5, Math.sin(g) * q], hs * 9, .4); m = tia; }
      else if (ten === 'chuThap') { const x = chuan(tich(chuan(d), [.31, .9, .2])), y = tich(chuan(d), x), g = t % 4 * Math.PI / 2; d2 = x.map((v, j) => (v * Math.cos(g) + y[j] * Math.sin(g)) * .32); sau = 1; }
      D.set([...d, Math.round(cho * 100) + m * .98], (i * 2 * TIA + t) * 4); D.set([...d2, sau], ((i * 2 + 1) * TIA + t) * 4);
    }
    tD.needsUpdate = true;
  }

  let manNay = null, hang = [], o = 0; const dang = Array(O).fill(null), loe = new THREE.Color(0, 0, 0); let khiNo = null, batPhao = true;
  const cong = h => _c.setHSL(...h);
  function phong(q, T) {
    let i = o; for (let j = 0; j < O; j++) if (!dang[(o + j) % O]) { i = (o + j) % O; break; }   // tìm ô trống trước, khỏi cắt ngang quả đang sáng lâu (logo)
    const M = MAU[q.ten], soi = SOI[q.ten], phun = q.ten === 'phun'; o = (i + 1) % O; dang[i] = { ...q, song: M.song, no: false }; const p = H2T(q.x, q.y, q.z); huong(i, q.ten, q.hat, q.th, q.nam, q.ng);
    cong(q.a); const a = [_c.r, _c.g, _c.b]; cong(q.b); const b = [_c.r, _c.g, _c.b];
    S.set([p.x, p.y, p.z, T - q.T, soi ? 1 / Math.ceil(TIA / soi) : q.ten === 'thac' ? .55 : 1, phun ? q.R * 1.35 / M.can : q.R, M.song, q.hat, M.roi, M.can, soi ? M.duoi * 1.4 : M.duoi, M.nhay || 0, ...a, M.sang, ...b, q.ten === 'lachTach' ? 1 : q.phu ? -1 : 0], i * 20);
  }
  return {
    datCum(c) { chan[2] = H2T(...(c || COT[2])); datG(); datQ(); gT.attributes.iG.needsUpdate = gQ.attributes.position.needsUpdate = true; },   // chuyển cụm đèn thứ ba (bỏ mái che : lên nóc màn hình) ; null = chỗ cũ
    nhom, U, loe, dang, get bat() { return batPhao; }, set bat(v) { batPhao = v; if (!v) hang = []; else manNay = null; }, set khiNo(f) { khiNo = f; },
    // T : đồng hồ chung (giây) ; nhip : số nhịp nhạc ; k : 0…1 độ tối của trời
    image(dt, T, nhip, k, cao) {
      nhom.visible = k > .02; if (!nhom.visible) return; U.uT.value = T % 1000; U.uC.value = k; U.uH.value = cao; U.uNhip.value = nhip; chieuTroi(T % 100000, nhip);
      const i = Math.floor(T / DAI_MAN);
      if (batPhao && i !== manNay) { const moi = j => manPhao(j).map(q => ({ ...q, T: j * DAI_MAN + q.t })); if (manNay == null || i !== manNay + 1) { hang = [...moi(i - 1), ...moi(i)].filter(q => q.T + MAU[q.ten].song * .6 > T); for (let j = 0; j < O; j++) S[j * 20 + 3] = -99; dang.fill(null); } else hang.push(...moi(i)); manNay = i; }
      while (hang.length && hang[0].T - 1.65 <= T) phong(hang.shift(), T);
      loe.setRGB(0, 0, 0);
      for (let j = 0; j < O; j++) { const q = dang[j]; if (!q) continue; const a = T - q.T; S[j * 20 + 3] = a; if (a >= 0 && !q.no) { q.no = true; if (a < .5 && !q.phu) khiNo?.(q); } if (a > q.song) { dang[j] = null; S[j * 20 + 3] = -99; } else if (a >= 0 && !q.phu) { const s = Math.exp(-a * 2.2) * q.R / 2000 * (q.ten === 'phun' ? .4 : 1); cong(q.a); loe.r += (_c.r * .7 + .3) * s; loe.g += (_c.g * .7 + .3) * s; loe.b += (_c.b * .7 + .3) * s; } }
      tS.needsUpdate = true; phao.visible = bay.visible = chop.visible = dang.some(Boolean);
      const m = Math.max(loe.r, loe.g, loe.b); if (m > 1.2) loe.multiplyScalar(1.2 / m);
    },
  };
}
