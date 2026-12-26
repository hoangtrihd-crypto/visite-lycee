// Phố Quang Trung, đoạn Trần Hưng Đạo → Nguyễn Văn Tố, hai bên. node quang_trung.mjs <v37> : ghi nha/quang_trung.json, thêm khối và vỉa hè vào tp/khoi_do.json (chạy lại được). Phần dựng chung cho mọi phố : day_pho.mjs.
// Thứ tự : ghep.py → do_anh.py → do_pho.py → chi_tiet.py → quang_trung.mjs → via.py → le_thanh_nghi.mjs
// Đo : một lượt Street View (16 điểm chụp 6/2025), góc nhìn từng vách chung → vị trí dọc phố ; nơi một vách thấy từ hai điểm thì hai số đo lệch nhau dưới 0,5 m, trừ vài vách (tới 1,5 m).
// 26/12/2026 : đi lại 32 điểm chụp hai bên, ghép dãy ảnh dài, so với vệ tinh : tách QT_2C, 35B và 35C, dời vách 5, 7, 9, 11, 15A.
// Số nhà đọc trên biển. Kiểu nhà gần giống (số tầng, màu, ban công, mái che) ; chữ trên biển là chữ chung chung. Từ d ≈ 11900 trở lên bắc là dãy nhà v6 đã có sẵn, không vẽ lại.
import { resolve } from 'node:path'; import { dayPho, matCat } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung } = await dayPho(V);
const TRUC = [[-12400, -10631], [-11234, -6542], [-10417, -3240], [-9487, 755], [-8992, 2510]], CACH = matCat('QT'), NT = (...L) => L.map(([x, y]) => [-12164.24 + x * 39.37, -10273.76 + y * 39.37]);   // tim đường (nút đã dời trong ghep.py), khoảng cách tim đường → mặt tiền
// [bên, mã hoặc số nhà, vách nam, vách bắc (đơn vị map, dọc theo tim đường), sâu (m), thông số]
// ngã tư Trần Hưng Đạo : mặt nhà uốn theo vòng cung của vỉa hè, đo trên ảnh 017 và 023 nắn xuống mặt đất (NT : mét tính từ 20.93895, 106.33345)
const NHA = [
  // ---- phía tây, Trần Hưng Đạo → Phạm Hồng Thái
  ['W', 'QT_G1', 439, 755, 14, { t: 4, cao: [3.7, 2.9, 3, 2.8], mau: '#e4dccb', cu: .35, t1: { op: son('#e4dccb'), cua: { ...mo, r: .4 }, bien: bien('TẠP HÓA', '#b8323a', '#ffffff', { cao: .7 }) }, l: lap(3, () => kinh('#d8d2c4', '#23282c', { ra: .1 })), mai: { k: 'bang' }, cong: { f: NT([-19.12, 9.52], [-17.2, 9.8], [-14.8, 10.6], [-12.9, 11.8], [-10.9, 13.7]), s: NT([-17.43, 19.30], [-17.5, 19.5]) } }],
  ['W', '3', 755, 936, 13, { ...mau('cg_Q3', 1), cong: { f: NT([-10.9, 13.7], [-9.4, 15.25], [-7.9, 16.7]), s: NT([-17.5, 19.5], [-16.5, 22.3]) } }],
  ['W', '5', 936, 1096, 13, { ...mau('cg_Q5', 1), cong: { f: NT([-7.9, 16.7], [-6.9, 18.6], [-6.47, 20.05]), s: NT([-16.5, 22.3], [-17, 23.6]) } }],
  ['W', '7', 1096, 1326, 13, mau('cg_Q7', 1)],
  ['W', '9', 1326, 1420, 13, mau('cg_Q9', 1)],
  ['W', '11', 1420, 1518, 14, mau('cg_Q11', 1)],
  ['W', '11B', 1518, 1654, 13, mau('cg_Q11B', 1)],
  ['W', '13', 1654, 1900, 14, { t: 2, mau: '#e8e0d0', cu: .5, t1: { cua: mo, bien: bien('HÀNG NHẬT BẢN', '#c0282c', '#ffffff', { nen2: '#1f8f88' }), hang: 1 }, l: [tuong('cuaso', '#6a6e70', { bien: bien('ẢNH MÀU', '#1f8a4c', '#ffffff', { cao: 1.8 }) })], mai: ton('#8a5a4a', .7), phan: [{ r: .78 }, { r: .22, mau: '#cfc7b6', t1: { cua: { k: 'sat', m: '#6f7a78', r: .8 } }, l: [tuong('khong', '#888888')] }] }],
  ['W', '15A', 1900, 2039, 13, mau('cg_Q15A', 1)],
  ['W', '15B', 2039, 2182, 13, mau('cg_Q15B', 1)],
  ['W', '17', 2182, 2349, 14, mau('cg_Q17', 1)],
  ['W', '19', 2349, 2515, 13, mau('cg_Q19', 1)],
  ['W', '21', 2515, 2698, 14, mau('cg_Q21', 1)],
  ['W', '23', 2698, 2837, 11, mau('cg_Q23', 1)],
  ['W', '25', 2837, 3009, 15, mau('cg_Q25', 1)],
  ['W', '27', 3009, 3238, 14, { ...mau('cg_Q27', 1), san: { lui: 1.5, k: 'khong' } }],
  ['W', '29', 3238, 3551, 14, { t: 3, mau: '#c9c9c4', cu: .3, t1: { op: ['gach_men', '#d8d8d2'], cua: keo('#4f7a64'), bien: bien('TRÀ SỮA', '#17864f', '#ffffff', { led: 'TRÀ SỮA  -  KEM  -  SINH TỐ', cao: 1.1 }) }, l: lap(2, () => tuong('cuaso', '#6a6e70', { cuaso: { n: 2, k: 'kinh', m: '#6a6e70', van: 1 } })), mai: { k: 'bang' } }],
  ['W', '31', 3551, 3721, 12, { t: 3, mau: '#b9bab6', cu: .5, t1: { cua: mo, bien: bien('ĂN VẶT', '#ea7a1c', '#ffffff'), mai: { k: 'cang', m: '#3f7ac4', ra: 2 }, hang: 'ban' }, l: lap(2, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { ra: .8 })), mai: { k: 'bang' } }],
  ['W', '33', 3721, 3984, 13, mau('cg_Q33', 1, { goc: { v: 'phai', n: 4, k: 'cuaso', m: '#6b3a24', vong: 1, dai: 8, vongm: 1 } })],
  // ---- phía tây, Phạm Hồng Thái → Đô Lương
  ['W', 'QT_G2', 4400, 4541, 12, { t: 4, cao: [3.6, 3.1, 3.1, 2.6], mau: '#ecd6d0', cu: .45, lieu: 'gach_men', t1: { op: ['ton_song', '#dfe0da'], cua: mo, bien: bien('THỜI TRANG', '#f4f4f0', '#2f6b50', { cao: .6 }), mai: bat('#2a68c0', '#eef0ec'), hang: 'vai' }, l: [...lap(2, () => tuong('kinh', '#6a5a52')), kinh('#6a5a52', '#2f3c44')], mai: ton('#6a7478', .5), goc: { v: 'trai', n: 4, k: 'kinh', m: '#c8ccce', mai: 'bat', mm: '#2a68c0' } }],
  ['W', '35B', 4541, 4710, 13, { t: 2, cao: [3.5, 3.3], mau: '#8f9290', cu: .7, t1: { op: son('#e8e4da'), cua: mo, bien: bien('CHÈ CUNG ĐÌNH', '#f4f4f0', '#c0282c', { cao: .55 }), mai: { ...bat('#2a68c0', '#eef0ec', 1.9), z: 2.75 }, hang: 'ban' }, l: [bc('sat', '#e4e6e4', 'chop', '#5a4a40', { luoi: 1, ra: .7 })], mai: ton('#5f6668', .9) }],
  ['W', '35C', 4710, 4881, 13, { t: 2, cao: [3.5, 3.3], mau: '#dcc070', cu: .75, t1: { cua: mo, mai: bat('#2a68c0', '#2f8a4c', 1.9), hang: 'ban' }, l: [bc('sat', '#b8bcbe', 'chop', '#e8dcb4', { luoi: 1, phoi: 1 })], mai: { k: 'ngoi', huong: 'ngang', m: '#8a4a3a' } }],
  ['W', '35D', 4881, 5007, 13, { t: 3, mau: '#2a2b2e', cu: .05, t1: { op: ['alu', '#1f1f22'], cua: cuaK('#1f1f22'), bien: bien('BOUTIQUE', '#1a1a1c', '#ffffff', { font: 'manh' }) }, l: [kinh('#1f1f22', '#2f3c44'), kinh('#1f1f22', '#2f3c44')], mai: { k: 'bang' } }],
  ['W', '35E', 5007, 5192, 14, mau('cg_Q35E', 1)],
  ['W', '35F', 5192, 5307, 13, mau('cg_Q35F', 1)],
  ['W', '35G', 5307, 5458, 13, mau('cg_Q35G', 1)],
  ['W', '35H', 5458, 5615, 13, mau('cg_Q35H', 1)],
  ['W', '35I', 5615, 5802, 14, mau('cg_Q35I', 1)],
  ['W', '35K', 5802, 6035, 15, { t: 5, mau: '#e6d6b8', cu: .1, t1: { op: ['da', '#cfc0a0'], cua: cuaK('#3a3e42'), bien: bien('GIÀY DÉP', '#1f1f24', '#f1dfbd', { font: 'co_chan' }), tru: son('#efe2c6') }, l: lap(4, i => bc('sat_hoa', '#1f1f22', 'vom', '#4a2a20', { h: i & 1 ? 'thang' : 'cong_giua', vien: son('#f0e4cc'), vd: .35, cot: ['cot_tron', '#f0e4cc'] })), mai: { k: 'san_mai', lc: 'tien', lm: '#f0e4cc', hoa: 'c_vom' } }],
  ['W', '35L', 6035, 6141, 13, { t: 3, mau: '#d9dcd2', cu: .5, t1: { cua: mo, bien: bien('PHOTOCOPY', '#f2d21c', '#1c3f8e') }, l: lap(2, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { ra: .7 })), mai: ton('#8a9498', .5) }],
  ['W', '37', 6141, 6350, 14, mau('cg_Q37', 1)],
  ['W', '39', 6350, 6571, 14, mau('cg_Q39', 1)],
  ['W', 'QT_BT', 6571, 6963, 14, mau('cg_Qbiet_thu', 1)],
  ['W', '41', 6963, 7177, 13, mau('cg_Q41', 1)],
  ['W', '43', 7177, 7419, 12, { ...mau('cg_Q43', 1), goc: { v: 'phai', n: 4, k: 'kinh', m: '#8a8f90', vong: 1, dai: 6 } }],
  // ---- phía tây, sau Đô Lương : khu Tỉnh ủy sau tường rào trắng (v37/cong_trinh/quang_trung.js), nhà 47, rồi dãy nhà đến Nguyễn Văn Tố
  ['W', '47', 10520, 11035, 15, mau('cg_Q47', 1, { san: { lui: 4.5, k: 'khong' } })],
  ['W', '49', 11147, 11371, 11, { t: 1, cao: [3.8], mau: '#eceae6', cu: .35, lieu: 'gach_men', t1: { op: ['gach_men', '#eceae6'], cua: mo, bac: 2, mai: ton('#8a9498'), bien: bien('BÚN PHỞ', '#ea7a1c', '#ffffff'), hang: 'ban' }, l: [], mai: { k: 'ton', m: '#8a4a3a' } }],
  ['W', '51', 11371, 11504, 13, { t: 3, mau: '#f0cfd4', cu: .3, t1: { op: ['alu', '#ec8ab0'], cua: mo, bien: bien('ĐỒ TRẺ EM', '#ec6a9c', '#ffffff'), hang: 'vai' }, l: lap(2, () => bc('inox', '#d8dcde', 'go_kinh', '#7a4526')), mai: { k: 'bang' } }],
  ['W', '53', 11504, 11626, 13, { t: 3, mau: '#e8dcc0', cu: .4, khung: { k: 'vuong', m: '#e8a02a' }, t1: { cua: keo('#8a7f74'), bien: bien('VĂN PHÒNG PHẨM', '#e8a02a', '#ffffff') }, l: lap(2, () => bc('sat', '#e8a02a', 'go_kinh', '#7a4526', { ra: .7 })), mai: { k: 'bang' } }],
  ['W', '53B', 11626, 11755, 13, { t: 2, mau: '#dfe4e2', cu: .4, t1: { cua: mo, mai: { k: 'cang', m: '#2f66b4', ra: 2 }, bien: bien('QUẦN ÁO', '#1f1f24', '#f4f2ea'), hang: 'vai' }, l: [bc('inox', '#d8dcde', 'go_kinh', '#7a4526')], mai: ton('#8a9498', .5) }],
  ['W', '55', 11755, 11896, 10, mau('cg_Q55', 1)],
  // ---- phía đông, Trần Hưng Đạo → Phạm Hồng Thái
  ['E', '2', 442, 997, 13, { ...mau('cg_Q2', 1), cong: { f: NT([8, 10.4], [8.15, 8], [8.55, 5.5], [9.2, 3.3], [10.2, 1.1], [11.4, -.9], [12.8, -2.9], [12.75, -2.86], [13.95, -4.56]), s: NT([21, 6.7], [19.99, 3.67]) } }],
  ['E', 'QT_2B', 997, 1125, 14, { ...mau('cg_Q2B', 1), cong: { f: NT([8.55, 14.1], [8.4, 13.3], [8, 10.4]), s: NT([21.64, 10.35], [21, 6.7]) } }],
  ['E', 'QT_2C', 1125, 1212, 14, { t: 4, cao: [3.6, 3.4, 3.4, 3], mau: '#e8e4d8', cu: .3, t1: { cua: cuon('#c8c0a0'), bien: bien('BÁN NHÀ', '#c0282c', '#ffffff', { cao: .9 }) }, l: lap(3, () => kinh('#e4e6e4', '#4a5a62', { ra: .5 })), mai: ton('#8a4a3a', .5), cong: { f: NT([9, 16.57], [8.55, 14.1]), s: NT([22.05, 12.75], [21.64, 10.35]) } }],
  ['E', '4', 1212, 1336, 13, { t: 3, mau: '#dcd2ba', cu: .7, t1: { cua: { k: 'go', m: '#6b3a24' }, bien: bien('BÁNH MỲ - XÔI', '#2a5cb0', '#ffffff', { cao: .5 }), mai: bat('#2a68c0', '#eef0ec') }, l: lap(2, () => bc('sat_hoa', '#3f7a58', 'go', '#6b3a24')), mai: ton('#8a5a4a', .5), cong: { f: NT([9.6, 21.8], [9.3, 19], [9, 16.57]), s: NT([22.1, 18.2], [22.05, 12.75]) } }],
  ['E', '6', 1336, 1457, 13, mau('cg_Q6', 1)],
  ['E', '8', 1457, 1763, 14, mau('cg_Q8', 1)],
  ['E', '10', 1763, 2027, 14, mau('cg_Q10', 1)],
  ['E', '12A', 2027, 2138, 13, mau('cg_Q12A', 1)],
  ['E', '12', 2138, 2221, 13, { t: 4, mau: '#eceae2', cu: .3, t1: { cua: cuon(), mai: bat('#3f7ac4', '#eef0ec') }, l: lap(3, () => bc('inox', '#d8dcde', 'kinh', '#5f86b8', { ra: .8 })), mai: { k: 'bang' } }],
  ['E', '12B', 2221, 2340, 13, { t: 2, mau: '#efe9d8', cu: .3, t1: { cua: cuaK('#c9a24a'), bien: bien('SPA', '#c9a24a', '#ffffff', { font: 'viet_tay', cao: 1.1 }) }, l: [bc('sat_hoa', '#2a2a2c', 'kinh', '#8a8f90')], mai: { k: 'bang' } }],
  ['E', '14', 2340, 2536, 14, { t: 3, mau: '#b9bab6', cu: .45, t1: { tru: ['gach', '#a34037'], cua: mo, bien: bien('VĂN PHÒNG PHẨM', '#2a68c0', '#fff27a', { hinh: 'sach' }), hang: 1 }, l: lap(2, () => bc('tien', '#d8d8d2', 'go_kinh', '#6b3a24')), mai: { k: 'bang' } }],
  ['E', '16', 2536, 2672, 13, { t: 4, mau: '#e6e2d4', cu: .4, t1: { cua: keo('#6f7a78'), mai: ton('#3f7ac4') }, l: lap(3, () => bc('sat', '#6f7478', 'go_kinh', '#7a4526', { ra: .8, cay: ['chau'] })), mai: ton('#8a9498', .5) }],
  ['E', '18', 2672, 3042, 15, mau('cg_Q18', 1)],
  ['E', '20', 3042, 3194, 13, { t: 3, mau: '#ece6da', cu: .35, t1: { op: son('#f4f4f0'), cua: { k: 'vom_kinh', m: '#f4f4f0' }, bien: bien('SALON TÓC', '#f4f4f0', '#8a2a6a', { hinh: 'keo' }) }, l: lap(2, () => bc('tien_lun', '#8a5a40', 'go_kinh', '#6b3a24', { h: 'cong' })), mai: { k: 'chop_nho', m: '#d8cba8' } }],
  ['E', '22', 3194, 3446, 15, { t: 4, mau: '#eceae2', cu: .05, t1: { op: ['alu', '#c0282c'], cua: cuaK('#c8ccce'), bien: bien('NGÂN HÀNG', '#c0282c', '#ffe14a', { cao: 1.3 }) }, l: lap(3, () => kinh('#c8ccce', '#3f5a6a')), mai: { k: 'bang' } }],
  ['E', '24', 3446, 3687, 13, mau('cg_Q24', 1)],
  ['E', '26', 3687, 3837, 13, mau('cg_Q26', 1)],
  ['E', '28A', 3837, 4002, 13, mau('cg_Q28A', 1)],
  ['E', '28', 4002, 4146, 11, { t: 2, mau: '#e4e0d2', cu: .45, t1: { cua: keo('#7a8a8e'), mai: bat('#3f7a58'), hang: 'rau' }, l: [kinh('#d8dcdc', '#5f7478')], mai: ton('#8a9498', .6), goc: { v: 'trai', n: 4, k: 'kinh', m: '#8a8f90', mai: 'bat', mm: '#3f7a58' } }],
  // ---- phía đông, Phạm Hồng Thái → ngõ cạnh số 54
  ['E', '30', 4422, 4655, 12, { t: 2, cao: [3.6, 2.8], mau: '#e8dcb0', cu: .6, t1: { cua: mo, mai: ton('#8a9498', 1.6), bien: bien('DỪA XIÊM', '#f2d21c', '#17864f'), hang: 'rau' }, l: [tuong('cuaso', '#8a8f90')], mai: ton('#7a8a8e', .8), goc: { v: 'phai', n: 3, k: 'cuaso', m: '#8a8f90', mai: 'ton', mm: '#8a9498' } }],
  ['E', '32', 4655, 4883, 13, mau('cg_Q32', 1)],
  ['E', '32B', 4883, 5040, 14, mau('cg_Q32B', 1)],
  ['E', '34', 5040, 5175, 13, mau('cg_Q34', 1)],
  ['E', '36', 5175, 5328, 13, mau('cg_Q36', 1)],
  ['E', '38', 5328, 5470, 13, { t: 3, mau: '#ecdcc0', cu: .3, t1: { cua: cuaK('#8e2f28'), bien: bien('YẾN SÀO', '#a8201e', '#ffe14a', { cao: 1.1, font: 'co_chan' }) }, l: lap(2, () => bc('sat_hoa', '#2a2a2c', 'go_kinh', '#7a4526')), mai: { k: 'bang' } }],
  ['E', '38A', 5470, 5579, 13, { t: 2, mau: '#dfe4dc', cu: .5, t1: { cua: { k: 'go', m: '#3f7a58' }, bien: bien('KHÓA CỬA', '#1c5fae', '#ffffff', { cao: .7 }) }, l: [bc('sat', '#3f7a58', 'go', '#3f7a58', { ra: .7 })], mai: ton('#8a9498', .5) }],
  ['E', '40', 5579, 5721, 14, { t: 4, mau: '#f0f0ec', cu: .05, t1: { op: ['da', '#8a8c8e'], cua: cuaK(), bien: bien('PHÒNG KHÁM', '#f4f4f0', '#1c5fae') }, l: lap(3, () => kinh('#f0f0ec', '#55707a')), mai: { k: 'bang' } }],
  ['E', '42', 5721, 6018, 14, { t: 4, mau: '#ecd0c0', cu: .3, t1: { op: ['alu', '#c0282c'], cua: mo, bien: bien('VẬT TƯ Y TẾ', '#c0282c', '#ffffff', { cao: 1.1 }) }, l: lap(3, () => bc('tien', '#f4e6dc', 'go_kinh', '#7a4526', { ra: 1.1, cay: ['bui', 'bong_giay'], cuaso: { n: 1, k: 'go_kinh', m: '#7a4526' } })), mai: { k: 'san_mai', lc: 'tien', lm: '#f4e6dc' } }],
  ['E', '44', 6991, 7099, 13, mau('cg_Q44', 1)],
  ['E', '46', 7099, 7202, 13, mau('cg_Q46', 1)],
  ['E', '48', 7202, 7354, 13, mau('cg_Q48', 1)],
  ['E', '50', 7354, 7534, 13, { t: 3, mau: '#e2dcc8', cu: .65, t1: { cua: mo, mai: bat('#2a68c0', null, 1.8), bien: bien('CÀ PHÊ - BI-A', '#2a68c0', '#ffffff'), hang: 'ban' }, l: lap(2, () => bc('tien', '#e8e2d0', 'go', '#6b3a24')), mai: { k: 'fibro', m: '#8d8a82' } }],
  ['E', 'QT_50B', 7534, 7701, 13, mau('ong_90', 11, { t: 2 })], ['E', '52', 7701, 7881, 13, { t: 2, mau: '#dfe0d6', cu: .7, t1: { cua: mo, mai: bat('#2a68c0', null, 1.8), bien: bien('CÀ PHÊ', '#4a2f22', '#f1dfbd'), hang: 'ban' }, l: [bc('be_tong_lo', '#dfe0d6', 'chop', '#5f6f66', { phoi: 1 })], mai: ton('#8a9498', .6) }],
  ['E', 'QT_52B', 7881, 8067, 13, mau('bit_kinh', 7, { t: 3 })],
  ['E', '54', 8067, 8181, 13, { t: 3, mau: '#ece4cc', cu: .35, t1: { op: son('#b9bab6'), cua: cuon() }, l: lap(2, () => bc('sat', '#1f1f22', 'go_kinh', '#6b3a24')), mai: { k: 'bang' }, goc: { v: 'trai', n: 4, k: 'cuaso', m: '#8e2f28' } }],
  // ---- phía đông, Sở Tài chính (hàng rào, cổng, biển : v37/cong_trinh/quang_trung.js), rồi dãy nhà đến khu nhà v6
  ['E', '58', 8320, 9905, 29, { ...mau('cg_Q58', 1), san: { lui: 13, k: 'khong' } }],
  ['E', '58B', 10248, 10396, 10, { t: 2, cao: [3.6, 3], mau: '#e8e2d4', cu: .4, khung: { k: 'vuong', m: '#ea7a1c' }, t1: { cua: cuon(), bien: bien('SÁCH CŨ', '#ea7a1c', '#ffffff') }, l: [tuong('cuaso', '#8a8f90')], mai: ton('#8a9498', .5) }],
  ['E', '60', 10531, 10930, 16, mau('cg_Q60', 1)],
  ['E', '62', 10930, 11081, 12, { t: 2, cao: [3.6, 2.8], mau: '#dfe4d6', cu: .45, t1: { op: ['alu', '#17864f'], cua: mo, bien: bien('SÁCH GIÁO KHOA', '#17864f', '#ffffff'), hang: 1 }, l: [tuong('cuaso', '#8a8f90')], mai: ton('#7a8a8e', .8), goc: { v: 'trai', n: 2, k: 'cuaso', m: '#8a8f90' } }],
  ['E', '64', 11159, 11274, 12, { t: 2, mau: '#a8bfa4', cu: .95, lieu: 's_den', t1: { cua: { k: 'go', m: '#5a4a3a' } }, l: [bc('be_tong_lo', '#a8b8a0', 'chop', '#5a6a58', { phoi: 1 })], mai: { k: 'ngoi', huong: 'ngang', m: '#6a4a3e' } }],
  ['E', '64B', 11274, 11386, 13, { t: 3, mau: '#eceae2', cu: .3, t1: { cua: cuaK(), bien: bien('NHÀ THUỐC', '#17864f', '#ffffff', { hinh: 'thuoc' }) }, l: lap(2, () => bc('inox', '#d8dcde', 'go_kinh', '#6b3a24')), mai: { k: 'bang' } }],
  ['E', '64C', 11386, 11556, 13, mau('cg_Q64C', 1)],
  ['E', 'QT_64E', 11556, 11682, 6, mau('cg_Q64E', 1)],
  ['E', '64D', 11682, 11865, 5.5, mau('cg_Q64D', 1)]];
const VIA = { W: [[330, 4040], [4330, 7500], [7815, 11900]], E: [[330, 4150], [4360, 11690]] };   // vỉa hè lát đến chân nhà (chừa phố ngang)

dung({ ten: 'Quang Trung', tep: 'quang_trung', dau: 'QT', TRUC, CACH, NHA, VIA });
