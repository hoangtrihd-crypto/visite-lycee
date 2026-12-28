// Phố Quang Trung, đoạn Trần Hưng Đạo → Nguyễn Văn Tố, hai bên. node quang_trung.mjs <v37> : ghi nha/quang_trung.json, thêm khối và vỉa hè vào tp/khoi_do.json (chạy lại được). Phần dựng chung cho mọi phố : day_pho.mjs.
// Thứ tự : ghep.py → do_anh.py → do_pho.py → chi_tiet.py → quang_trung.mjs → via.py → le_thanh_nghi.mjs
// Đo : một lượt Street View (16 điểm chụp 6/2025), góc nhìn từng vách chung → vị trí dọc phố ; nơi một vách thấy từ hai điểm thì hai số đo lệch nhau dưới 0,5 m, trừ vài vách (tới 1,5 m).
// 26/12/2026 : đi lại 32 điểm chụp hai bên, ghép dãy ảnh dài, so với vệ tinh : tách QT_2C, 35B và 35C, dời vách 5, 7, 9, 11, 15A.
// Số nhà đọc trên biển. Kiểu nhà gần giống (số tầng, màu, ban công, mái che) ; chữ trên biển là chữ chung chung. Từ d ≈ 11900 trở lên bắc là dãy nhà v6 đã có sẵn, không vẽ lại.
import { resolve } from 'node:path'; import { dayPho, matCat } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung } = await dayPho(V);
const TRUC = [[-12400, -10631], [-11234, -6542], [-10417, -3240], [-9487, 755], [-8992, 2510]], CACH = matCat('QT'), cg = (n, q = {}) => { const { t1, ...N } = mau('cg_Q' + n, 1), { t1: t, ...k } = q; if (k.mai && N.mai?.anh) k.mai = { ...k.mai, anh: N.mai.anh }; return { ...N, ...k, t1: { ...t1, ...t } }; }, NT = (...L) => L.map(([x, y]) => [-12164.24 + x * 39.37, -10273.76 + y * 39.37]);   // tim đường (nút đã dời trong ghep.py), khoảng cách tim đường → mặt tiền
// [bên, mã hoặc số nhà, vách nam, vách bắc (đơn vị map, dọc theo tim đường), sâu (m), thông số]
// ngã tư Trần Hưng Đạo : mặt nhà uốn theo vòng cung của vỉa hè, đo trên ảnh 017 và 023 nắn xuống mặt đất (NT : mét tính từ 20.93895, 106.33345)
const NHA = [
  // ---- phía tây, Trần Hưng Đạo → Phạm Hồng Thái
  ['W', 'QT_G1', 439, 755, 14, cg('G1B', { cong: { f: NT([-19.12, 9.52], [-17.2, 9.8], [-14.8, 10.6], [-12.9, 11.8], [-10.9, 13.7]), s: NT([-17.43, 19.30], [-17.5, 19.5]) } })],
  ['W', '3', 755, 936, 13, { ...mau('cg_Q3', 1), cong: { f: NT([-10.9, 13.7], [-9.4, 15.25], [-7.9, 16.7]), s: NT([-17.5, 19.5], [-16.5, 22.3]) } }],
  ['W', '5', 936, 1096, 13, { ...mau('cg_Q5', 1), cong: { f: NT([-7.9, 16.7], [-6.9, 18.6], [-6.47, 20.05]), s: NT([-16.5, 22.3], [-17, 23.6]) } }],
  ['W', '7', 1096, 1326, 13, mau('cg_Q7', 1)],
  ['W', '9', 1326, 1420, 13, mau('cg_Q9', 1)],
  ['W', '11', 1420, 1518, 14, mau('cg_Q11', 1)],
  ['W', '11B', 1518, 1654, 13, mau('cg_Q11B', 1)],
  ['W', '13', 1654, 1900, 14, cg('13', {  })],
  ['W', '15A', 1900, 2039, 13, mau('cg_Q15A', 1)],
  ['W', '15B', 2039, 2182, 13, mau('cg_Q15B', 1)],
  ['W', '17', 2182, 2349, 14, mau('cg_Q17', 1)],
  ['W', '19', 2349, 2515, 13, mau('cg_Q19', 1)],
  ['W', '21', 2515, 2698, 14, mau('cg_Q21', 1)],
  ['W', '23', 2698, 2837, 11, mau('cg_Q23', 1)],
  ['W', '25', 2837, 3009, 15, mau('cg_Q25', 1)],
  ['W', '27', 3009, 3238, 14, { ...mau('cg_Q27', 1), san: { lui: 1.5, k: 'khong' } }],
  ['W', '29', 3238, 3551, 14, cg('29')],
  ['W', '31', 3551, 3721, 12, cg('31')],
  ['W', '33', 3721, 3984, 13, mau('cg_Q33', 1, { goc: { v: 'phai', n: 4, k: 'cuaso', m: '#6b3a24', vong: 1, dai: 8, vongm: 1 } })],
  // ---- phía tây, Phạm Hồng Thái → Đô Lương
  ['W', 'QT_G2', 4400, 4541, 12, cg('G2', { goc: { v: 'trai', n: 4, k: 'kinh', m: '#c8ccce', mai: 'bat', mm: '#2a68c0' }, t1: { mai: { ...bat('#2a68c0', '#eef0ec', 1.7), z: 3.2 } } })],
  ['W', '35B', 4541, 4710, 13, cg('35B', { t1: { mai: { ...bat('#2a68c0', '#eef0ec', 1.7), z: 3.3 } } })],
  ['W', '35C', 4710, 4881, 13, cg('35C', { t1: { mai: { ...bat('#2a68c0', '#2f8a4c', 1.7), z: 3.6 } } })],
  ['W', '35D', 4881, 5007, 13, cg('35D')],
  ['W', '35E', 5007, 5192, 14, mau('cg_Q35E', 1)],
  ['W', '35F', 5192, 5307, 13, mau('cg_Q35F', 1)],
  ['W', '35G', 5307, 5458, 13, mau('cg_Q35G', 1)],
  ['W', '35H', 5458, 5615, 13, mau('cg_Q35H', 1)],
  ['W', '35I', 5615, 5802, 14, mau('cg_Q35I', 1)],
  ['W', '35K', 5802, 6035, 15, cg('35K')],
  ['W', '35L', 6035, 6141, 13, cg('35L', { mai: ton('#8a9498', .5) })],
  ['W', '37', 6141, 6350, 14, mau('cg_Q37', 1)],
  ['W', '39', 6350, 6571, 14, mau('cg_Q39', 1)],
  ['W', 'QT_BT', 6571, 6963, 14, mau('cg_Qbiet_thu', 1)],
  ['W', '41', 6963, 7177, 13, mau('cg_Q41', 1)],
  ['W', '43', 7177, 7419, 12, { ...mau('cg_Q43', 1), goc: { v: 'phai', n: 4, k: 'kinh', m: '#8a8f90', vong: 1, dai: 6 } }],
  // ---- phía tây, sau Đô Lương : khu Tỉnh ủy sau tường rào trắng (v37/cong_trinh/quang_trung.js), nhà 47, rồi dãy nhà đến Nguyễn Văn Tố
  ['W', '47', 10520, 11035, 15, mau('cg_Q47', 1, { san: { lui: 4.5, k: 'khong' } })],
  ['W', '49', 11147, 11371, 11, cg('49', { mai: ton('#8d8a82', .5) })],
  ['W', '51', 11371, 11504, 13, cg('51')],
  ['W', '53', 11504, 11626, 13, cg('53')],
  ['W', '53B', 11626, 11755, 13, cg('53B', {  })],
  ['W', '55', 11755, 11896, 10, mau('cg_Q55', 1)],
  // ---- phía đông, Trần Hưng Đạo → Phạm Hồng Thái
  ['E', '2', 442, 997, 13, { ...mau('cg_Q2', 1), cong: { f: NT([8, 10.4], [8.15, 8], [8.55, 5.5], [9.2, 3.3], [10.2, 1.1], [11.4, -.9], [12.8, -2.9], [12.75, -2.86], [13.95, -4.56]), s: NT([21, 6.7], [19.99, 3.67]) } }],
  ['E', 'QT_2B', 997, 1125, 14, { ...mau('cg_Q2B', 1), cong: { f: NT([8.55, 14.1], [8.4, 13.3], [8, 10.4]), s: NT([21.64, 10.35], [21, 6.7]) } }],
  ['E', 'QT_2C', 1125, 1212, 14, cg('2C', { cong: { f: NT([9, 16.57], [8.55, 14.1]), s: NT([22.05, 12.75], [21.64, 10.35]) } })],
  ['E', '4', 1212, 1336, 13, cg('4', { cong: { f: NT([9.6, 21.8], [9.3, 19], [9, 16.57]), s: NT([22.1, 18.2], [22.05, 12.75]) }, t1: { mai: { ...bat('#2a68c0', '#eef0ec', 1.7), z: 3.1 } } })],
  ['E', '6', 1336, 1457, 13, mau('cg_Q6', 1)],
  ['E', '8', 1457, 1763, 14, mau('cg_Q8', 1)],
  ['E', '10', 1763, 2027, 14, mau('cg_Q10', 1)],
  ['E', '12A', 2027, 2138, 13, mau('cg_Q12A', 1)],
  ['E', '12', 2138, 2221, 13, cg('12', { t1: { mai: { ...ton('#8a9498'), z: 3.4 } } })],
  ['E', '12B', 2221, 2340, 13, cg('12B', { t1: { mai: { ...ton('#8a9498'), z: 3.4 } } })],
  ['E', '14', 2340, 2536, 14, cg('14')],
  ['E', '16', 2536, 2672, 13, cg('16', { mai: { k: 'ngoi', huong: 'ngang', m: '#6a4a3e' } })],
  ['E', '18', 2672, 3042, 15, mau('cg_Q18', 1)],
  ['E', '20', 3042, 3194, 13, cg('20')],
  ['E', '22', 3194, 3446, 15, cg('22')],
  ['E', '24', 3446, 3687, 13, mau('cg_Q24', 1)],
  ['E', '26', 3687, 3837, 13, mau('cg_Q26', 1)],
  ['E', '28A', 3837, 4002, 13, mau('cg_Q28A', 1)],
  ['E', '28', 4002, 4146, 9.5, cg('28', { goc: { v: 'trai', n: 4, k: 'kinh', m: '#8a8f90', mai: 'bat', mm: '#3f7a58' } })],
  // ---- phía đông, Phạm Hồng Thái → ngõ cạnh số 54
  ['E', '30', 4422, 4655, 12, cg('30', { goc: { v: 'phai', n: 3, k: 'cuaso', m: '#8a8f90', mai: 'ton', mm: '#8a9498', cua: 'cuon', cm: '#c8b43a' }, t1: { mai: { ...bat('#2a68c0', '#eef0ec', 1.7), z: 3.4 } } })],
  ['E', '32', 4655, 4883, 13, mau('cg_Q32', 1)],
  ['E', '32B', 4883, 5040, 14, mau('cg_Q32B', 1)],
  ['E', '34', 5040, 5175, 13, mau('cg_Q34', 1)],
  ['E', '36', 5175, 5328, 13, mau('cg_Q36', 1)],
  ['E', '38', 5328, 5470, 13, cg('38')],
  ['E', '38A', 5470, 5579, 13, cg('38A', {  })],
  ['E', '40', 5579, 5721, 14, cg('40')],
  ['E', '42', 5721, 6018, 14, cg('42', { t1: { mai: { ...ton('#c8ccce'), z: 4.35 } } })],
  ['E', '44', 6991, 7099, 13, mau('cg_Q44', 1)],
  ['E', '46', 7099, 7202, 13, mau('cg_Q46', 1)],
  ['E', '48', 7202, 7354, 13, mau('cg_Q48', 1)],
  ['E', '50', 7354, 7534, 13, cg('50', { t1: { mai: { ...bat('#2a68c0', null, 1.6), z: 2.45 } } })],
  ['E', 'QT_50B', 7534, 7701, 13, cg('50B', { t1: { mai: { ...bat('#2a68c0', null, 1.6), z: 2.45 } } })], ['E', '52', 7701, 7881, 13, { t: 2, mau: '#dfe0d6', cu: .7, t1: { cua: mo, mai: bat('#2a68c0', null, 1.8), bien: bien('CÀ PHÊ', '#4a2f22', '#f1dfbd'), hang: 'ban' }, l: [bc('be_tong_lo', '#dfe0d6', 'chop', '#5f6f66', { phoi: 1 })], mai: ton('#8a9498', .6) }],
  ['E', 'QT_52B', 7881, 8067, 13, cg('52B', { t1: { mai: { ...bat('#2a68c0', null, 1.6), z: 2.5 } } })],
  ['E', '54', 8067, 8181, 13, cg('54', { goc: { v: 'trai', n: 4, k: 'cuaso', m: '#8e2f28' } })],
  // ---- phía đông, Sở Tài chính (hàng rào, cổng, biển : v37/cong_trinh/quang_trung.js), rồi dãy nhà đến khu nhà v6
  ['E', '58', 8320, 9905, 29, { ...mau('cg_Q58', 1), san: { lui: 13, k: 'khong' } }],
  ['E', '58B', 10248, 10396, 10, cg('58B', {  })],
  ['E', '60', 10531, 10930, 16, mau('cg_Q60', 1)],
  ['E', '62', 10930, 11081, 12, cg('62', { goc: { v: 'trai', n: 2, k: 'cuaso', m: '#8a8f90' }, mai: ton('#7a8a8e', .8) })],
  ['E', '64', 11159, 11274, 12, cg('64')],
  ['E', '64B', 11274, 11386, 13, cg('64B')],
  ['E', '64C', 11386, 11556, 13, mau('cg_Q64C', 1)],
  ['E', 'QT_64E', 11556, 11682, 6, mau('cg_Q64E', 1)],
  ['E', '64D', 11682, 11865, 5.5, mau('cg_Q64D', 1)]];
const VIA = { W: [[330, 4040], [4330, 7500], [7815, 11900]], E: [[330, 4150], [4360, 11690]] };   // vỉa hè lát đến chân nhà (chừa phố ngang)

dung({ ten: 'Quang Trung', tep: 'quang_trung', dau: 'QT', TRUC, CACH, NHA, VIA });
