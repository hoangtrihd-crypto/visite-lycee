// Phố Trần Hưng Đạo, từ quảng trường phía tây đến Phạm Sư Mệnh và khu cơ quan phía đông, hai bên. node tran_hung_dao.mjs <v37> : ghi nha/tran_hung_dao.json, thêm khối và vỉa hè vào tp/khoi_do.json (chạy lại được, sau ghep.py, trước via.py).
// Đo : một lượt xem ảnh 360° của người dùng (9/2022, 11/2023, 2/2024) và hai ảnh Google 6/2025 ở đầu phố Quang Trung. GPS của ảnh người dùng lệch tới 40 m, nên vị trí từng dãy neo theo các ngã ba trên ảnh vệ tinh ; bề ngang từng nhà theo ảnh phố, sai khoảng 0,5 – 1 m.
// Mỗi dãy có vài đoạn cây che hoặc không có ảnh : nhà ở đó là mẫu gần giống (hàm « doan »), đủ số mái đếm được trên vệ tinh. Số nhà chỉ ghi khi đọc được trên biển. Chữ trên biển là chữ chung chung.
import { resolve } from 'node:path'; import { dayPho, matCat } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung } = await dayPho(V);
const TRUC = [[-21823, -6482], [-18486, -8075], [-17500, -8480], [-15267, -9410], [-12383, -10571], [-9573, -11783], [-7153, -12774], [-5226, -13578], [-1893, -13844], [-1100, -13913]], CACH = matCat('THD'), NT = (...L) => L.map(([x, y]) => [-12164.24 + x * 39.37, -10273.76 + y * 39.37]);   // tim đường (nút đã dời trong ghep.py), đi từ tây sang đông
// đoạn không thấy rõ : chia đều cho các mẫu [kiểu, hạt, thông số thêm]
let dem = 0; const doan = (ben, a, b, sau, ds) => { const W = ds.map(e => e[3] || 1), T = W.reduce((x, y) => x + y); let d = a; return ds.map(([k, h, q], i) => { const e = d + (b - a) * W[i] / T, r = [ben, 'THD_' + ben + ++dem, Math.round(d), Math.round(e), sau, mau(k, h, q)]; d = e; return r; }); };
const bang = { k: 'bang' }, san = { k: 'san', lc: 'sat' }, kc = m => ({ op: ['alu', m], cua: cuaK(m) });
// [bên B bắc / N nam, mã hoặc số nhà, vách tây, vách đông (đơn vị map, dọc theo tim đường), sâu (m), thông số]
const NHA = [
  // ---- phía bắc, quảng trường → Bắc Sơn
  ['B', 'THD_DH', 1420, 1680, 12, { ...mau('cg_TDH', 1), goc: { v: 'trai', n: 3, k: 'cuaso', m: '#6b3a24', vong: 1, dai: 6 } }],
  ['B', 'THD_TT', 1680, 1790, 13, mau('cg_TTT', 1)],
  ['B', 'THD_NK', 1790, 1900, 13, mau('cg_TNK', 1)],
  ['B', 'THD_THE', 1900, 2225, 14, mau('cg_TTHE', 1)],
  ['B', 'THD_CG', 2225, 2395, 13, mau('cg_TCG', 1)],
  ['B', 'THD_CH', 2395, 2540, 13, mau('cg_TCH', 1)],
  ['B', 'THD_SX', 2540, 2630, 12, mau('cg_TSX', 1)],
  ['B', 'THD_KC', 2630, 2775, 14, mau('cg_TKC', 1)],
  ['B', '7', 2775, 2945, 14, mau('cg_T7', 1)],
  ['B', 'THD_NG', 2945, 3010, 13, mau('cg_TNG', 1)],
  ['B', 'THD_SO', 3010, 3130, 13, mau('cg_TSO', 1)],
  ['B', 'THD_HN', 3130, 3250, 13, { t: 2, mau: '#d8d2c4', cu: .55, t1: { cua: cuon(), mai: ton('#7a4a3c', 1.4), bien: bien('HÀNG VIỆT NAM', '#b3261e', '#ffe14a', { cao: .7 }) }, l: [bc('sat', '#6f7478', 'go', '#6b3a24')], mai: ton('#8a5a4a', .6) }],
  ['B', 'THD_GB', 3250, 3374, 13, mau('cg_TGB', 1)],
  // ---- phía bắc, Bắc Sơn → Tô Hiệu
  ['B', 'THD_SD', 3723, 4040, 14, { ...mau('cg_TSD', 1), goc: { v: 'trai', n: 3, k: 'kinh', m: '#5a5f62', vong: 1, dai: 8 } }],
  ['B', 'THD_TM', 4040, 4165, 13, mau('cg_TTM', 1)],
  ['B', 'THD_LA', 4165, 4345, 13, mau('cg_TLA', 1)],
  ['B', 'THD_NH', 4345, 4590, 15, { ...mau('cg_TNH', 1), goc: { v: 'phai', n: 4, k: 'cuaso', m: '#8a8f90' } }],
  // ---- phía bắc, Tô Hiệu → Lê Lợi
  ['B', 'THD_NN', 4870, 5160, 15, { t: 6, mau: '#e4dccb', cu: .08, t1: { op: ['da', '#d8ccb4'], cua: cuaK('#c8b48a'), bien: bien('TRUNG TÂM NGOẠI NGỮ', '#efe6cc', '#a8842a', { cao: 1.6, font: 'co_chan', led: 'TIẾNG ANH  -  TIẾNG TRUNG' }) }, l: lap(5, () => bc('kinh', '#8fc0d8', 'kinh', '#5a5f62', { ra: .8 })), mai: bang, goc: { v: 'trai', n: 4, k: 'kinh', m: '#5a5f62', vong: 1, dai: 9 } }],
  ['B', 'THD_ND', 5160, 5355, 13, { t: 2, mau: '#eeeade', cu: .15, t1: { cua: cuon('#8a8478'), bien: bien('BÁO', '#eceae4', '#d0282c', { cao: 1.8 }) }, l: [tuong('cuaso', '#6a4a3a')], mai: bang }],
  ['B', 'THD_VC', 5355, 5530, 13, mau('cg_TVC', 1)],
  ['B', 'THD_VK', 5530, 5680, 13, mau('cg_TVK', 1)],
  ['B', 'THD_PA', 5680, 5775, 13, mau('cg_TPA', 1)],
  ['B', 'THD_TK', 5775, 5865, 13, mau('cg_TTK', 1)],
  ['B', 'THD_GO', 5865, 6060, 12, { t: 1, cao: [4], mau: '#8f8c84', cu: .8, t1: { cua: mo, bien: bien('BÌNH MINH', '#2a78a8', '#f1dfbd') }, l: [], mai: bang }],
  ...doan('B', 6060, 6925, 13, [['cua_hang', 3], ['ong_90', 14, { t: 3 }], ['bit_kinh', 5, { t: 3 }], ['hai_tang_ngoi', 8], ['gach_hoa', 6, { t: 3 }]]),
  // ---- phía bắc, Lê Lợi → Quang Trung
  ...doan('B', 7440, 8130, 13, [['ong_moi', 9, { t: 4 }], ['hai_tang_ngoi', 21, {}, 1.4], ['pho_cho', 12], ['bien_lon', 6, { t: 3 }]]),
  ['B', '23', 8130, 8373, 14, mau('cg_T23', 1)],
  ['B', '25A', 8373, 8511, 13, mau('cg_T25A', 1)],
  ['B', '25B', 8511, 8639, 13, mau('cg_T25B', 1)],
  ['B', '27', 8639, 8770, 14, mau('cg_T27', 1)],
  ['B', 'THD_HY', 8770, 8900, 13, mau('cg_THY', 1)],
  ['B', 'THD_SP', 8900, 9090, 13, mau('cg_TSP', 1)],
  ['B', '33', 9090, 9375, 13, mau('cg_T33', 1)],
  // ---- phía bắc, Quang Trung → Nhà Thờ (góc phố là nhà số 2 Quang Trung)
  ['B', 'THD_KM', 11060, 11330, 13, { t: 4, cao: [3.6, 3, 3.8, 2.8], mau: '#8a8f90', cu: .25, t1: { op: ['alu', '#7a1420'], cua: cuaK('#3a3e42'), bien: bien('KÍNH MẮT', '#7a1420', '#ffd84a', { cao: 1.6, hinh: 'kinh', led: 'ĐO MẮT  -  KÍNH THỜI TRANG' }) }, l: [kinh('#5a5f62', '#2c3236'), kinh('#5a5f62', '#2c3236'), kinh('#8a8f90', '#8fa4ac')], mai: ton('#7a2a22', .4) }],
  // công ty xổ số (5 tầng) và dãy nhà vàng cũ 2 tầng của công ty (ảnh 6/2019, 6/2025 ; anh LE xác nhận)
  ['B', 'THD_XS', 11330, 11550, 13, { t: 5, cao: [4, 3.7, 3.2, 3.2, 3.2], mau: '#e9dfc0', cu: .3, t1: { cua: keo('#8a8f90'), bien: bien('CÔNG TY XỔ SỐ KIẾN THIẾT', '#7a2a22', '#ffe14a', { cao: .5, tho: 1 }), do: ['khong'] }, l: [tuong('khong', '#e9dfc0', { bien: bien('XỔ SỐ KIẾN THIẾT', '#17181a', '#d8402c', { cao: 2.7, tho: 1 }) }), ...lap(3, () => tuong('go_kinh', '#6b3024', { cua: { k: 'go_kinh', n: 6, m: '#6b3024', cs: 1, r: .74 } }))], mai: { k: 'chop_nho' } }],
  ['B', 'THD_BIA', 11550, 11980, 12, { t: 2, cao: [4.2, 3.6], mau: '#e8d9a4', cu: .5, t1: { cua: { k: 'chop', m: '#2f5a40', r: .5 }, bien: bien('VÉ SỐ KIẾN THIẾT MIỀN BẮC', '#f0b81c', '#c8201c', { cao: .9, tho: 1 }), do: ['du', 'ban_nhua', 'du', 'ban_nhua', 'du', 'tra_da'] }, l: [bc('tien', '#e4dcc0', 'chop', '#2f5a40')], mai: { k: 'san', lc: 'be_tong', lm: '#e8d9a4' }, phan: deu(6, i => ({ r: i % 3 === 1 ? .9 : 1, t1: { cua: { k: i % 3 === 1 ? 'go' : 'chop', m: '#2f5a40', r: .62 } }, l: [bc('tien', '#e4dcc0', 'chop', '#2f5a40', { cua: { k: 'chop', n: 2, m: '#2f5a40', cs: i % 3 === 1 ? 0 : 1, r: .62 } })] })) }],
  ['B', 'THD_RS', 11980, 12120, 13, { t: 5, mau: '#f0f0ec', cu: .08, t1: { op: ['da', '#8a6a48'], cua: cuaK('#2a2a2c'), bien: bien('MAISON', '#1c1a18', '#d8b878', { cao: .7, font: 'co_chan' }), bac: 2 }, l: [bc('sat', '#2a2a2c', 'vom_kinh', '#2a2a2c', { op: ['da', '#8a6a48'] }), ...lap(3, () => bc('sat', '#2a2a2c', 'kinh', '#2a2a2c', { h: 'cong' }))], mai: bang }],
  ['B', 'THD_LH', 12120, 12260, 13, mau('cg_TLH', 1)],
  ['B', 'THD_SAM', 12260, 12420, 14, mau('cg_TSAM', 1)],
  ['B', 'THD_DT', 12420, 12590, 13, mau('cg_TDT', 1)],
  ['B', '52', 12590, 12730, 13, mau('cg_T52', 1)],
  ['B', 'THD_DP', 12730, 12950, 14, { ...mau('cg_TDP', 1), goc: { v: 'phai', n: 4, k: 'kinh', m: '#8a9aa4' } }],
  // ---- phía bắc, Nhà Thờ → Hai Bà Trưng (góc phố là nhà số 77 đã có trong dãy Hai Bà Trưng)
  ['B', 'THD_CP2', 13380, 13510, 13, { t: 3, mau: '#c8bfae', cu: .55, t1: { cua: mo, mai: { k: 'cang', m: '#2f6fb8', ra: 2 }, hang: 'ban', bien: bien('CÀ PHÊ', '#4a2f22', '#f1dfbd', { cao: .7, hinh: 'ca_phe' }) }, l: lap(2, () => bc('sat', '#8a8f90', 'go', '#6b3a24', { ra: 1.1, cay: ['bui'] })), mai: { k: 'san', lc: 'sat' }, goc: { v: 'trai', n: 4, k: 'cuaso', m: '#6b3a24', vong: 1, dai: 10, mai: 'bat', mm: '#2f6fb8' } }],
  ['B', 'THD_CP', 13510, 13720, 13, { t: 2, mau: '#1c1c1e', cu: .05, t1: { op: ['alu', '#141416'], cua: cuaK('#1f1f22'), bien: bien('THỜI TRANG NAM', '#141416', '#ffffff', { font: 'manh' }) }, l: [kinh('#141416', '#3a4248')], mai: bang }],
  ...doan('B', 13720, 14075, 13, [['ong_90', 31, { t: 3 }], ['cua_hang', 22]]),
  ['B', 'THD_DEP', 14075, 14170, 13, mau('cg_TDEP', 1)],
  ['B', 'THD_KX', 14170, 14315, 13, mau('cg_TKX', 1)],
  ['B', 'THD_NHO', 14315, 14455, 13, mau('cg_TNHO', 1)],
  ['B', 'THD_HL', 14455, 14560, 13, mau('cg_THL', 1)],
  ['B', 'THD_NT', 14560, 14685, 13, { t: 4, mau: '#cdd8dc', cu: .25, t1: { op: son('#cdd8dc'), cua: cuaK('#8a8f90'), bac: 2 }, l: [bc('tien', '#e4eaec', 'vom', '#a8382c', { ra: 1 }), bc('tien', '#e4eaec', 'kinh', '#eceeee', { ra: 1 }), bc('tien', '#e4eaec', 'vom', '#a8382c', { ra: 1 })], mai: { k: 'san', lc: 'tien' } }],
  ['B', 'THD_HA', 14685, 15020, 14, mau('cg_THA', 1)],
  ['B', 'THD_MT', 15020, 15295, 13, { t: 2, cao: [3.5, 3.8], mau: '#dfe1e2', cu: .2, t1: { cua: mo, bien: bien('MÁY TÍNH', '#eceeee', '#c0282c', { cao: 1.4 }), hang: 1 }, l: [tuong('cuaso', '#2a2c2e')], mai: bang }],
  // ---- phía bắc, Hai Bà Trưng → Phạm Sư Mệnh
  ...doan('B', 16480, 16640, 13, [['ong_90', 42, { t: 3 }]]),   // góc phố là nhà 79 đã có trong dãy Hai Bà Trưng
  ['B', 'THD_BX', 16640, 16800, 13, { t: 3, cao: [3.4, 2.4, 3.3], mau: '#d8b888', cu: .5, t1: { cua: mo, mai: { k: 'cang', m: '#2f66b4', ra: 2.2 }, hang: 'ban' }, l: [tuong('cuaso', '#6b3a24'), bc('sat', '#6f7478', 'go', '#6b3a24')], mai: { k: 'chop_nho' } }],
  ['B', 'THD_IN', 16800, 16930, 13, { t: 3, cao: [3.4, 2.4, 3.3], mau: '#c8ccc4', cu: .4, t1: { cua: mo, bien: bien('PHIM - ẢNH', '#1f8a5a', '#ffffff', { cao: 1.4 }), hang: 1 }, l: [tuong('cuaso', '#6b3a24'), tuong('go_kinh', '#6b3a24')], mai: bang }],
  ['B', 'THD_RHM', 16930, 17060, 13, { t: 2, mau: '#dfe6e0', cu: .4, t1: { cua: cuaK(), bien: bien('RĂNG HÀM MẶT', '#2f9a7a', '#ffffff', { cao: 1.3, hinh: 'rang' }) }, l: [bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24')], mai: ton('#8a9498', .5) }],
  ['B', 'THD_HD', 17060, 17210, 13, mau('cg_THD', 1)],
  ['B', 'THD_KXL', 17210, 17330, 13, mau('cg_TKXL', 1)],
  ['B', 'THD_BC', 17330, 17500, 13, mau('cg_TBC', 1)],
  ['B', 'THD_VT', 17500, 17700, 13, mau('cg_TVT', 1)],
  ...doan('B', 17700, 18990, 13, [['ong_moi', 33, { t: 4 }], ['quan_an', 34], ['ong_90', 35, { t: 4 }], ['bao_cap', 36], ['lam_moi', 37, { t: 4 }], ['cua_hang', 38], ['bit_kinh', 39, { t: 3 }]]),
  ['B', 'THD_XD', 18990, 19110, 13, { t: 5, mau: '#c4c8ca', cu: .3, t1: { cua: mo, bien: bien('QUẢNG CÁO', '#eceeee', '#2a78c0', { cao: 1.6 }), hang: 1 }, l: lap(4, () => tuong('cuaso', '#b07a78')), mai: bang }],
  ['B', 'THD_HK', 19110, 19290, 13, mau('cg_THK', 1)],
  ['B', 'THD_DD', 19290, 19400, 13, mau('cg_TDD', 1)],
  ['B', 'THD_AC1', 19400, 19520, 13, mau('cg_TAC1', 1)],
  ['B', 'THD_SPA', 19520, 19690, 14, mau('cg_TSPA', 1)],
  ['B', 'THD_AC2', 19690, 19860, 13, mau('cg_TAC2', 1)],
  ['B', 'THD_YEN', 19860, 20000, 13, mau('cg_TYEN', 1)],
  ['B', 'THD_AC3', 20000, 20140, 13, mau('cg_TAC3', 1)],
  ['B', 'THD_360', 20140, 20290, 13, { ...mau('cg_T360', 1), goc: { v: 'phai', n: 3, k: 'cuaso', m: '#6b3a24' } }],
  ['B', 'THD_NH2', 20340, 21050, 30, { t: 6, cao: [5, 3.6, 3.6, 3.6, 3.6, 3.6], mau: '#e4e8ea', cu: .06, san: { lui: 15, k: 'khong' }, t1: { op: ['alu', '#0f5f62'], cua: cuaK('#3a4a5a'), bien: bien('NGÂN HÀNG', '#0f5f62', '#ffffff', { cao: 1.4 }), bac: 2 }, l: lap(5, () => kinh('#e4e8ea', '#7fb4bc')), mai: bang, phan: deu(5) }],
  ['B', 'THD_KTX', 21560, 21950, 16, { t: 6, mau: '#f0f0ec', cu: .12, t1: { cua: cuaK('#5a5f62'), bien: bien('NÔNG SẢN SẠCH', '#17864f', '#ffffff') }, l: lap(5, () => bc('sat', '#2a2a2c', 'kinh', '#3a3e42', { ra: .9 })), mai: bang, phan: deu(3) }],
  ['B', 'THD_KTX2', 21950, 22190, 16, { t: 5, mau: '#a8503a', cu: .12, t1: { op: ['gach', '#a8503a'], cua: cuaK('#2a2c2e') }, l: lap(4, () => kinh('#eceae4', '#2f383c', { h: 'phang' })), mai: bang, phan: deu(3) }],
  // ---- phía nam, quảng trường → Sơn Hòa (các nhà quay ra quảng trường, từ Kính mắt Minh Thoại đến Melya : quang_truong.mjs ; 26/12/2026 đẩy dãy này về tây tới 17 m theo góc nhìn từ hai điểm chụp chính thức)
  ['N', 'THD_TF', 66, 224, 13, mau('cg_TTF', 1)],
  ['N', 'THD_EL', 224, 463, 14, mau('cg_TEL', 1)],
  ['N', 'THD_DTE', 463, 595, 13, mau('cg_TDTE', 1)],
  ['N', 'THD_KG', 595, 765, 13, mau('cg_TKG', 1)],
  ['N', 'THD_QU', 765, 923, 13, mau('cg_TQU', 1)],
  ['N', 'THD_RG', 923, 1074, 13, mau('cg_TRG', 1)],
  ['N', 'THD_NDU', 1074, 1237, 13, mau('cg_TNDU', 1)],
  ['N', 'THD_X1', 1237, 1407, 13, mau('ong_90', 31, { t: 3 })],   // ĐOÁN : vệ tinh đếm được thêm một mái ở quãng này
  ['N', 'THD_BNB', 1407, 1621, 13, mau('cg_TBNB', 1)],
  ['N', 'THD_NH3', 1621, 1888, 13, mau('cg_TNH3', 1)],
  ['N', 'THD_EVY', 1888, 2062, 13, mau('cg_TEVY', 1)],
  ['N', 'THD_X2', 2062, 2232, 13, mau('cua_hang', 27, { t: 3 })],   // ĐOÁN : vệ tinh đếm được thêm một mái ở quãng này
  ['N', 'THD_QT', 2232, 2409, 13, mau('cg_TQT', 1)],
  ['N', 'THD_VS', 2409, 2610, 13, mau('cg_TVS', 1)],
  ['N', 'THD_BK', 2610, 2740, 14, { ...mau('cg_TBK', 1), t: 7, cao: [5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5], l: lap(6, () => bc('kinh', '#bcd4cc', 'kinh', '#5a8a78', { vien: son('#c88a6a'), ra: .8 })), mai: bang }],   // ChatGPT vẽ sai các tầng trên : chỉ lấy tầng trệt
  ['N', 'THD_NH4', 2740, 3130, 18, { ...mau('cg_TNH4', 1), san: { lui: 2.5, k: 'khong' } }],
  ['N', 'THD_RCQ', 3130, 3368, 12, mau('cg_TRCQ', 1)],
  ['N', 'THD_KIN', 3368, 3500, 12, mau('cg_TKIN', 1)],
  ['N', 'THD_YF', 3500, 3632, 12, { ...mau('cg_TYF', 1), goc: { v: 'trai', n: 3, k: 'kinh', m: '#8a5a3a' } }],
  // ---- phía nam, Sơn Hòa → Nguyễn Du
  ['N', 'THD_HHT', 3880, 4100, 14, mau('cg_THHT', 1)],
  ['N', '32A', 4100, 4414, 14, mau('cg_T32A', 1)],
  ['N', '34A', 4414, 4555, 13, mau('cg_T34A', 1)],
  ['N', 'THD_IVY', 4555, 4970, 14, mau('cg_TIVY', 1)],
  ['N', 'THD_NEM', 4970, 5656, 14, mau('cg_TNEM', 1)],
  ['N', 'THD_VA', 5656, 5966, 13, mau('cg_TVA', 1)],
  ['N', 'THD_TRG', 5966, 6123, 13, { t: 5, mau: '#3a4044', cu: .06, t1: { op: ['alu', '#eceeee'], cua: cuaK(), bien: bien('THỜI TRANG', '#eceeee', '#1c1c1e', { cao: 1.2 }), hang: 'vai' }, l: lap(4, () => kinh('#3a4044', '#4a5860')), mai: ton('#7a2a22', .5) }],
  ['N', 'THD_TRG2', 6123, 6280, 13, { t: 3, mau: '#e8d8a8', cu: .35, t1: { cua: cuaK(), bien: bien('QUẦN ÁO', '#eceeee', '#1c1c1e', { cao: 1.2 }), hang: 'vai' }, l: lap(2, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24')), mai: { k: 'san', lc: 'inox' } }],
  ...doan('N', 6280, 7910, 13, [['ong_90', 51, { t: 3 }], ['cua_hang', 52], ['phap', 53], ['ong_moi', 54, { t: 4 }], ['pho_cho', 55], ['lam_moi', 56, { t: 4 }], ['gach_hoa', 57, { t: 3 }], ['bien_lon', 58], ['tan_co_dien', 59, { t: 3 }]]),
  ['N', 'THD_NHG', 7910, 8068, 13, mau('cg_TNHG', 1)],
  ['N', 'THD_COM', 8068, 8260, 13, mau('cg_TCOM', 1)],
  ['N', '58', 8260, 8466, 13, mau('cg_T58', 1)],
  ['N', 'THD_YD', 8466, 9035, 14, mau('cg_TYD', 1)],
  ['N', 'THD_VG', 9035, 9290, 13, mau('cg_TVG', 1)],
  ['N', 'THD_XDO', 9290, 9480, 13, { t: 2, mau: '#eceae4', cu: .45, t1: { cua: { k: 'go', m: '#6b3a24' }, bien: bien('NGUYÊN HƯƠNG', '#efeae0', '#b8282c', { font: 'co_chan' }) }, l: [bc('sat', '#6f7478', 'go', '#6b3a24')], mai: { k: 'san', lc: 'sat', ton: '#8a9498' } }],
  ['N', 'THD_GN', 9480, 9795, 13, { t: 5, mau: '#e4e6e4', cu: .15, t1: { op: ['alu', '#d8dcdc'], cua: cuaK(), bien: bien('VÀNG BẠC', '#c8202c', '#ffffff', { cao: 1.1 }) }, l: [kinh('#d8dcdc', '#5a6a70', { lam: { k: 'ngang', r: 1, m: '#f0f0ec' } }), ...lap(3, () => bc('ngang', '#d8dcdc', 'kinh', '#5a5f62', { h: 'cong', ra: 1 }))], mai: { k: 'san', lc: 'ngang' } }],
  ['N', 'THD_G1', 9795, 9820, 13, { ...mau('cg_QG1', 1), cong: { f: NT([-20.9, -22.6], [-18.9, -19.3], [-17.2, -16.3], [-16.9, -14.7], [-17.5, -13.3], [-18.9, -12.4], [-20.75, -11.6]), s: NT([-24.6, -22.9], [-21.8, -14.4]) } }],   // nhà trắng góc Quang Trung, mặt nhà uốn theo góc phố (ảnh 014)
  // ---- phía nam, Nguyễn Du → nhà thờ
  ['N', 'THD_VQ', 10390, 10600, 10, { t: 2, cao: [3.6, 3], mau: '#e4bc5a', cu: .5, t1: { cua: cuon('#c8a878'), bien: bien('VỊT QUAY', '#a8201e', '#ffe14a', { cao: 1 }) }, l: [tuong('cuaso', '#6b3a24')], mai: { k: 'ngoi', huong: 'ngang', m: '#8a3a2a' }, cong: { f: NT([-2.1, -19.3], [-5, -18.1], [-6.9, -17.9], [-8.1, -18.9], [-9.2, -20.8], [-10.3, -22.6]), s: NT([-4, -23.6], [-7.6, -26]) } }],
  ['N', '74', 10600, 10760, 13, { t: 4, mau: '#b8bcc8', cu: .5, t1: { op: son('#e4ece4'), cua: cuaK(), bien: bien('NHÀ THUỐC', '#1f8a4a', '#ffffff', { cao: 1.1, hinh: 'thuoc' }) }, l: lap(3, i => bc(i ? 'sat' : 'tien', i ? '#6a4a3a' : '#d8c4b8', 'go', '#6b3a24', i ? { cao: 2, cay: ['bui', 'bong'] } : {})), mai: { k: 'san', lc: 'tien' } }],
  ['N', 'THD_VPG', 10760, 11230, 24, { t: 8, cao: [4.6, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6], mau: '#dcb44a', cu: .1, san: { lui: 7, k: 'khong' }, t1: { op: ['da', '#5a5a58'], cua: cuaK('#3a4a4a'), bien: bien('TRUNG TÂM ANH NGỮ', '#c0282c', '#ffffff', { cao: 1.6 }), bac: 3 }, l: lap(7, i => kinh('#dcb44a', '#5f8a90', i ? { h: 'phang' } : { h: 'phang', bien: bien('KHU ĐÔ THỊ XANH', '#1f8a4a', '#ffffff', { cao: 2.6 }) })), mai: bang, phan: [{ r: 1 }, { r: 1 }, { r: .8, mau: '#4a9ac8' }] }],
  ['N', 'THD_DOR', 11230, 11490, 13, { t: 2, cao: [4, 3.8], mau: '#1c1c1e', cu: .05, t1: { op: ['alu', '#141416'], cua: cuaK('#1f1f22'), bien: bien('GIÀY DA', '#141416', '#ffffff', { cao: 1.2, font: 'manh' }) }, l: [kinh('#141416', '#3a4248')], mai: bang }],
  ['N', '90', 11490, 11770, 14, { t: 2, cao: [4, 3.8], mau: '#8f8a86', cu: .08, t1: { op: ['da', '#8f8a86'], cua: cuaK('#3a3e42'), bien: bien('THỜI TRANG', '#8f8a86', '#ffffff', { cao: 1.1, font: 'co_chan' }) }, l: [tuong('khong', '#8f8a86', { lam: { k: 'dung', r: 1, m: '#e8e4d4' } })], mai: { k: 'san', lc: 'khong' } }],
  ...[['TQT', 11770, 11910, 'HÀNG QUỐC TẾ', '#dfe2de', '#1f1f24'], ['NGH', 11910, 12060, 'THỜI TRANG NỮ', '#efeee8', '#a8282c'], ['SUN', 12060, 12210, 'ĐỒ TRẺ', '#e8481c', '#ffffff'], ['PN', 12210, 12340, 'QUẦN ÁO NỮ', '#efe8cc', '#c98a1a'], ['GT', 12340, 12435, 'ĐỒNG HỒ', '#1a1a1c', '#ffd84a'], ['V99', 12435, 12560, 'VÀNG 9999', '#c0181c', '#ffd84a']].map(([m, a, b, c, n, k], i) => ['N', 'THD_' + m, a, b, 12, { t: 2, cao: [4.4, 3.4], mau: '#ddd8ca', cu: .6, t1: { op: ['alu', n], cua: cuaK('#5a5f62'), bien: bien(c, n, k, { cao: 1.8 }), ...(i < 3 ? { hang: 'vai' } : {}) }, l: [bc('be_tong_lo', '#dcd8cc', 'chop', '#5a4a3a', { h: 'phang', ra: .9 })], mai: { k: 'ngoi', huong: 'ngang', m: '#8a4a3a' } }]),
  ['N', 'THD_V98', 12560, 12700, 12, mau('hai_tang_ngoi', 61)],
  // ---- phía nam, nhà thờ, khu cơ quan sau hàng rào sắt và hàng cây
  ['N', 'THD_NTH', 12740, 13340, 24, { t: 1, cao: [9], mau: '#b8b6ae', cu: .85, lieu: 's_den', san: { lui: 5, k: 'sat', m: '#2a2a2c', r: 4, v: 'trai', rao: 'sat', mt: '#8a8880' }, t1: { cua: { k: 'vom_go', m: '#6a3a2a', r: .4 }, bac: 3 }, l: [], mai: { k: 'ngoi', huong: 'doc', m: '#8a4a3a' }, phan: deu(5, () => ({ nhon: '#a8a69e' })) }],
  ['N', 'THD_CQ1', 13460, 14960, 26, { t: 1, cao: [4.4], mau: '#e4e2d8', cu: .4, san: { lui: 13, k: 'sat', m: '#2a2a2c', r: 5, v: 'phai', rao: 'sat', mt: '#c8a890', op: 'gach' }, t1: { cua: { k: 'chop', m: '#d8d8d2', r: .6 }, bac: 2 }, l: [], mai: { k: 'ngoi', huong: 'ngang', m: '#6a4438' }, phan: deu(8) }],
  ['N', 'THD_CQ2', 14960, 16060, 26, { t: 2, cao: [4.2, 3.8], mau: '#ece6d4', cu: .35, san: { lui: 14, k: 'sat', m: '#2a2a2c', r: 4, rao: 'sat', mt: '#c8a890', op: 'gach' }, t1: { cua: { k: 'go_kinh', m: '#6b3a24', r: .5 }, bac: 3 }, l: [tuong('go_kinh', '#6b3a24')], mai: { k: 'ngoi', huong: 'ngang', m: '#9a5a3a' }, phan: deu(5) }],
  ['N', 'THD_CQ3', 16060, 17900, 34, { t: 3, cao: [4, 3.6, 3.6], mau: '#eeeeea', cu: .15, san: { lui: 22, k: 'sat', m: '#2a2a2c', r: 5, v: 'phai', rao: 'sat', mt: '#c8a890', op: 'gach' }, t1: { cua: { k: 'kinh', m: '#5a5f62', r: .6 }, bac: 3 }, l: lap(2, () => tuong('kinh', '#5a5f62', { lam: { k: 'dung', r: 1, m: '#eceeee' } })), mai: bang, phan: deu(9) }],
  ['N', 'THD_CQ4', 17900, 19460, 26, { t: 1, cao: [4.4], mau: '#e4dcc8', cu: .4, san: { lui: 14, k: 'sat', m: '#2a2a2c', r: 4, v: 'trai', rao: 'sat', mt: '#c8a890', op: 'gach' }, t1: { cua: { k: 'cuon', m: '#a4a8a6', r: .7 } }, l: [], mai: ton('#8a8f90', .8), phan: deu(8) }],
  ['N', 'THD_CQ5', 19460, 21150, 30, { t: 3, cao: [4.2, 3.7, 3.7], mau: '#eef0f0', cu: .1, san: { lui: 16, k: 'sat', m: '#3a4a5a', r: 5, v: 'phai', rao: 'sat', mt: '#e4dcc8' }, t1: { cua: { k: 'kinh', m: '#5a5f62', r: .6 }, bac: 4 }, l: lap(2, i => bc('ngang', i ? '#c0483a' : '#3f7ac4', 'kinh', '#5a5f62', { ra: 1 })), mai: bang, phan: deu(8) }],
];
const VIA = { B: [[1400, 3400], [3700, 4600], [4850, 7000], [7225, 9400], [11040, 12960], [13360, 15400], [16050, 21190], [21540, 22200]], N: [[0, 3640], [3870, 9830], [10380, 22200]] };   // vỉa hè lát đến chân nhà (chừa phố ngang)

dung({ ten: 'Trần Hưng Đạo', tep: 'tran_hung_dao', dau: 'THD', TRUC, CACH, NHA, VIA });
