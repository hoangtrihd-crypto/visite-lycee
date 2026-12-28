// Đại lộ Hồ Chí Minh, đoạn phía tây : Trần Bình Trọng → Ngã Sáu, các nhà dân và nhà văn phòng nhỏ (26/12/2026). node ho_chi_minh_tay.mjs <v37> : ghi nha/ho_chi_minh_tay.json, thêm khối vào tp/khoi_do.json (sau ho_chi_minh.mjs, trước nan_pho.py).
// Công trình lớn (cổng công ty bơm, công an, điện lực, nhà thờ Tin Lành, viện kiểm sát, trường Võ Thị Sáu, tường sân vận động, chùa) dựng riêng : v37/cong_trinh/ho_chi_minh_tay.js.
// Đo : chân tường trên ảnh vệ tinh trải theo tim đường (vet.py), ảnh Street View 9/2022 ; mét dọc tim đường, 0 = mép quảng trường, như ho_chi_minh.mjs. Bề rộng nhà ống S05 – S12, W14 – W20 : sai 0,5 m. Mặt tiền : ảnh ChatGPT 26/12/2026 (E… trong cg_nha.py, hct_nhap.py), mái bạt dựng thêm bằng 3D.
import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, dung } = await dayPho(V);
const M = 39.37, TRUC = JSON.parse(readFileSync(new URL('./vong4_so_do.json', import.meta.url), 'utf8')).pho.ho_chi_minh.truc, [T1, T2] = TRUC.slice(-2), l2 = Math.hypot(T2[0] - T1[0], T2[1] - T1[1]);
TRUC.push([0, 1].map(i => T2[i] + (T2[i] - T1[i]) / l2 * 16 * M));   // kéo thẳng thêm 16 m vào Ngã Sáu cho ba nhà cuối
// tim đường → mặt nhà (m)
const BAC = d => d < 142 ? 12.4 : d < 160 ? 12.9 : d < 200 ? 14 : d < 350 ? 11.6 : d < 364.5 ? 10 : d < 400 ? 9.5 : d < 425 ? 12.5 : 6.2, CACH = (d, ben) => (ben === 'E' ? BAC(d) : 9.3) * M;
const bang = { k: 'bang' }, bd = (m, k = 'cuaso', c = '#4a4a4c', q = {}) => bc('tien', m, k, c, q), cs = (n, m, q = {}) => tuong('cuaso', m, { cuaso: { n, m }, ...q }), sat = (m, k = 'go_kinh', c = '#6a4a38', q = {}) => bc('sat', m, k, c, q);
const VANG = '#e6c98e', HONG = '#dcb4ac', KEM = '#e6dcc0';
const cg = (n, q = {}) => { const { t1, ...N } = mau('cg_E' + n, 1), { t1: t, ...k } = q; if (k.mai && N.mai?.anh) k.mai = { ...k.mai, anh: N.mai.anh }; return { ...N, ...k, t1: { ...t1, ...t } }; };
const che = (m, z) => ({ t1: { mai: { ...m, z } } });   // mái hiên dưới biển, cao z m
// [mã, vách đầu, vách cuối (m), sâu (m), thông số]
const DAY_BAC = [
  ['HCT_W01B', 124, 128.4, 18, cg('W01B', { l: [tran(), tran(), cs(1, '#5a5a56')] })],
  ['HCT_W01', 128.4, 142, 16, cg('W01', che(ton('#2a5fc0', 1.3), 3))],
  ['HCT_W02', 142, 149.5, 12, cg('W02')],
  ['HCT_W04A', 170, 177.6, 10, cg('W04A')], ['HCT_W04B', 177.6, 186, 10, cg('W04B')],
  ['HCT_W09', 360, 364.5, 14, cg('W09')], ['HCT_W10A', 364.5, 378, 13, cg('W10A')], ['HCT_W10B', 378, 390, 13, cg('W10B')],
  ['HCT_W14', 430, 434.4, 12, cg('W14')], ['HCT_W15', 434.4, 438.6, 10, cg('W15')], ['HCT_W16', 438.6, 449, 10, cg('W16', { cong: { f: [[-37961, -17268], [-37640, -17069]], s: [[-38140, -16930], [-37850, -16740]] } })],
  ['HCT_W17', 449, 454, 10, cg('W17', { ...che(bat('#4a7ab0', null, 1.3), 2.4), cong: { f: [[-38177, -17358], [-37961, -17268]], s: [[-38330, -17000], [-38140, -16930]] } })], ['HCT_W18', 454, 458, 12, cg('W18', { cong: { f: [[-38265, -17403], [-38177, -17358]], s: [[-38410, -17010], [-38330, -17000]] } })], ['HCT_W19', 458, 462, 11, cg('W19', { cong: { f: [[-38405, -17452], [-38265, -17403]], s: [[-38540, -17050], [-38410, -17010]] } })],
  ['HCT_W20', 462, 469.7, 9, cg('W20', { ...che(ton('#c8c4b8', 1.4), 2.65), cong: { f: [[-38649, -17509], [-38405, -17452]], s: [[-38740, -17150], [-38540, -17050]] } })]
];
const DAY_NAM = [
  ['HCT_S05', 400, 404, 13, cg('S05')], ['HCT_S06', 404, 408.7, 13, cg('S06', che(bat('#4a6a94', '#d8dce0', 1.6), 2.7))], ['HCT_S07', 408.7, 413.2, 13, cg('S07')], ['HCT_S08', 413.2, 417.5, 13, cg('S08', { mai: { k: 'ngoi', m: '#7a4a3a', ra: .5 } })],
  ['HCT_S09', 417.5, 421.8, 11, cg('S09', { mai: { k: 'ngoi', m: '#7a4a3a', ra: .7 } })], ['HCT_S10', 421.8, 426.4, 13, cg('S10')], ['HCT_S11', 426.4, 431.9, 13, cg('S11')], ['HCT_S12', 431.9, 436.8, 13, cg('S12')],
  ['HCT_S13', 436.8, 443.6, 13, cg('S13', { ...che(bat('#4a5a6a', null, 1.8), 3), cong: { f: [[-37410, -17637], [-37610, -17860]], s: [[-37180, -18040], [-37440, -18020]] } })],
  // góc Tuy Hòa : mặt trắng uốn từ đại lộ sang phố Tuy Hòa
  ['HCT_S14', 443.6, 450.5, 12, cg('S14', { ...che(bat('#b8bcbc', null, 1.6), 2.6), cong: { f: [[-37610, -17860], [-37680, -18035], [-37712, -18085], [-37700, -18135], [-37552, -18215]], s: [[-37440, -18020], [-37490, -18110]] } })]
];
function tran() { return { k: 'tuong' }; }
// đầu Ngã Sáu : đo lại 28/12/2026 bằng giao hướng nhìn từ 7 điểm chụp 6/2025 (ảnh trụ, sai chừng 0,3 m) : dãy bắc cuối phố lùi 4,5 m về phía đông, dãy nam giữ nguyên ; S13, S14, W16 – W20 ghi thẳng toạ độ map (cong)
const lui = (d, ben) => ben === 'W' || d <= 400 ? d : d - Math.min(4.5, 4.5 * (d - 400) / 40);
const met = ben => ([ma, a, b, sau, N]) => [ben, ma, lui(a, ben) * M, lui(b, ben) * M, sau, N];
dung({ ten: 'Đại lộ Hồ Chí Minh', tep: 'ho_chi_minh_tay', dau: 'HCT_', TRUC, CACH, NHA: [...DAY_NAM.map(met('W')), ...DAY_BAC.map(met('E'))], VIA: {} });   // vỉa hè do via.py vẽ
