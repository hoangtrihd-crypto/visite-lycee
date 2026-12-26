// Phố Trần Hưng Đạo, từ quảng trường phía tây đến Phạm Sư Mệnh và khu cơ quan phía đông, hai bên. node tran_hung_dao.mjs <v37> : ghi nha/tran_hung_dao.json, thêm khối và vỉa hè vào tp/khoi_do.json (chạy lại được, sau ghep.py, trước via.py).
// Đo : một lượt xem ảnh 360° của người dùng (9/2022, 11/2023, 2/2024) và hai ảnh Google 6/2025 ở đầu phố Quang Trung. GPS của ảnh người dùng lệch tới 40 m, nên vị trí từng dãy neo theo các ngã ba trên ảnh vệ tinh ; bề ngang từng nhà theo ảnh phố, sai khoảng 0,5 – 1 m.
// 26/12/2026 đếm lại từng nhà theo ảnh Google 6/2025 (10 m một điểm) : bỏ hết nhà mẫu, mỗi nhà trong bảng là một nhà có thật. Phía tây Tô Hiệu không có ảnh chính thức, dùng ảnh người dùng 9/2022 – 2/2024. Số nhà chỉ ghi khi đọc được trên biển. Chữ trên biển là chữ chung chung.
import { resolve } from 'node:path'; import { dayPho, matCat } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung } = await dayPho(V);
const TRUC = [[-21823, -6482], [-18486, -8075], [-17500, -8480], [-15267, -9410], [-12383, -10571], [-9573, -11783], [-7153, -12774], [-5226, -13578], [-1893, -13844], [-1100, -13913]], CACH = matCat('THD'), NT = (...L) => L.map(([x, y]) => [-12164.24 + x * 39.37, -10273.76 + y * 39.37]);   // tim đường (nút đã dời trong ghep.py), đi từ tây sang đông
const bang = { k: 'bang' }, san = { k: 'san', lc: 'sat' };
const lct = (k, ds, q = {}) => { const c = mau(k, 1); return { ...c, l: c.l.map((t, i) => ds[i] ? { ...t, ...ds[i] } : t), ...q }; };   // nhà có ảnh mặt tiền, lan can dựng khối : ds[i] = ban công của tầng i + 2 (null = tầng phẳng)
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
  ['B', 'THD_NN', 4870, 5160, 15, { ...lct('cg_TNN', lap(5, () => bc('kinh', '#a8c8cc', 'kinh', '#5a5f62', { ra: .5, r: [.1, .9] }))), goc: { v: 'trai', n: 4, k: 'kinh', m: '#5a5f62', vong: 1, dai: 9 } }],
  ['B', 'THD_ND', 5160, 5400, 13, mau('cg_TND', 1)],
  ['B', 'THD_VC', 5400, 5645, 13, mau('cg_TVC', 1)],
  ['B', 'THD_VK', 5645, 5870, 13, mau('cg_TVK', 1)],
  ['B', 'THD_PA', 5870, 6005, 13, mau('cg_TPA', 1)],
  ['B', 'THD_TK', 6005, 6115, 13, mau('cg_TTK', 1)],
  ['B', 'THD_GO', 6115, 6270, 12, mau('cg_TGO', 1)],
  ['B', '13G', 6270, 6490, 12, { t: 2, cao: [3.6, 3.4], mau: '#c9cac6', cu: .35, t1: { op: ['alu', '#b3161c'], cua: cuaK('#8a1a1c'), bien: bien('KÍNH MẮT', '#c0181c', '#ffd21e', { cao: 1.5, hinh: 'kinh', led: 'ĐO MẮT  -  THAY MẮT KÍNH' }) }, l: [tuong('khong', '#c9cac6', { bien: bien('KÍNH THỜI TRANG', '#eceeec', '#4a4e52', { cao: 2 }) })], mai: ton('#6f6a64', .8) }],
  ['B', '19', 6490, 6900, 14, { t: 2, cao: [4.2, 4], mau: '#e6b94a', cu: .35, t1: { op: ['da', '#d9bfae'], cua: mo, bien: bien('NHÀ SÁCH', '#1f4fa0', '#ffe14a', { cao: 1.4 }), hang: 1 }, l: [tuong('chop', '#6b3a24')], mai: { k: 'san', lc: 'sat', lm: '#e6b94a' }, phan: deu(4, () => ({ t1: { op: ['da', '#d9bfae'], cua: mo }, l: [tuong('chop', '#6b3a24', { cua: { k: 'chop', n: 2, m: '#6b3a24', cs: 1, r: .5 } })] })), cong: { f: [[-15764.1, -8802.1], [-15441, -8936.6], [-15343.3, -8885.2], [-15279, -8577]], s: [[-15610, -8432], [-15281, -8575]] } }],   // hình thật : v37/cong_trinh/hieu_sach.js
  // ---- phía bắc, Lê Lợi → Quang Trung
  ['B', 'THD_VTB', 7440, 7785, 13, { t: 2, cao: [4, 2.8], mau: '#8c8579', cu: .7, t1: { op: ['da', '#9a9088'], cua: cuon('#d8cf9c'), bien: bien('NGÂN HÀNG', '#a9d8f0', '#1f4f8a', { cao: 1.4 }) }, l: [tuong('cuaso', '#4a4e50')], mai: ton('#8a3a2a', .5), goc: { v: 'trai', n: 2, k: 'cuaso', m: '#4a4e50', vong: 1, dai: 6 } }],
  ['B', 'THD_LEI', 7785, 7930, 13, { t: 3, cao: [3.6, 3.4, 1.8], mau: '#9a9c9c', cu: .12, t1: { op: ['alu', '#17181a'], cua: cuaK('#17181a'), bien: bien('THỜI TRANG', '#8f9294', '#ffffff', { cao: 1.1, font: 'manh' }) }, l: [kinh('#17181a', '#5a686e'), tuong('khong', '#a4a6a6')], mai: bang }],
  ['B', '21', 7930, 8130, 13, { t: 2, cao: [3.6, 3.4], mau: '#a8b0a4', cu: .35, t1: { op: ['alu', '#eceeee'], cua: cuaK('#eceeee'), bac: 1 }, l: [tuong('khong', '#a8b0a4', { bien: bien('QUẦN ÁO', '#f2f2f0', '#1c1c1e', { cao: 2.6, font: 'manh' }) })], mai: ton('#8a9498', .6) }],
  ['B', '23', 8130, 8373, 14, mau('cg_T23', 1)],
  ['B', '25A', 8373, 8511, 13, mau('cg_T25A', 1)],
  ['B', '25B', 8511, 8639, 13, mau('cg_T25B', 1)],
  ['B', '27', 8639, 8770, 14, mau('cg_T27', 1)],
  ['B', 'THD_HY', 8770, 8900, 13, mau('cg_THY', 1)],
  ['B', 'THD_SP', 8900, 9090, 13, mau('cg_TSP', 1)],
  ['B', '33', 9090, 9375, 13, mau('cg_T33', 1)],
  // ---- phía bắc, Quang Trung → Nhà Thờ (góc phố là nhà số 2 Quang Trung)
  ['B', 'THD_KM', 11060, 11330, 13, mau('cg_TKM', 1)],
  // công ty xổ số (5 tầng) và dãy nhà vàng cũ 2 tầng của công ty (ảnh 6/2019, 6/2025 ; anh LE xác nhận)
  ['B', 'THD_XS', 11330, 11550, 13, mau('cg_TXS', 1)],
  ['B', 'THD_BIA', 11550, 11980, 12, lct('cg_TBIA', [bc('tien', '#e4dcc0', 'chop', '#2f5a40', { ra: .8 })], { t1: { ...mau('cg_TBIA', 1).t1, do: ['du', 'ban_nhua', 'du', 'ban_nhua', 'du', 'tra_da'] } })],
  ['B', 'THD_RS', 11980, 12120, 13, lct('cg_TRS', [bc('sat', '#2a2a2c', 'kinh', '#2a2a2c', { ra: .5 }), ...lap(3, () => bc('sat', '#2a2a2c', 'kinh', '#2a2a2c', { h: 'cong', ra: .7, r: [.15, .85] }))])],
  ['B', 'THD_LH', 12120, 12260, 13, mau('cg_TLH', 1)],
  ['B', 'THD_SAM', 12260, 12420, 14, mau('cg_TSAM', 1)],
  ['B', 'THD_DT', 12420, 12590, 13, mau('cg_TDT', 1)],
  ['B', '52', 12590, 12730, 13, mau('cg_T52', 1)],
  ['B', 'THD_DP', 12730, 12950, 14, { ...mau('cg_TDP', 1), goc: { v: 'phai', n: 4, k: 'kinh', m: '#8a9aa4' } }],
  // ---- phía bắc, Nhà Thờ → Hai Bà Trưng (góc phố là nhà số 77 đã có trong dãy Hai Bà Trưng)
  ['B', 'THD_CP2', 13380, 13600, 13, { ...lct('cg_TCP2', lap(2, () => bc('sat', '#b8b4a8', 'go', '#6b3a24', { ra: .9 }))), cong: { f: [[-9385.7, -11417.2], [-9384.9, -11447.3], [-9363.8, -11468.7], [-9203, -11534.6]], s: [[-9211, -10978.3], [-9009.1, -11061]] }, goc: { v: 'trai', n: 4, k: 'cuaso', m: '#6b3a24', vong: 1, dai: 10, mai: 'bat', mm: '#2f6fb8' } }],
  ['B', 'THD_CP', 13600, 13930, 13, { ...mau('cg_TCP', 1), cong: { f: [[-9203, -11534.6], [-8897.6, -11659.7]], s: [[-9009.1, -11061], [-8703.7, -11186]] }, t: 4, cao: [4.2, 4, 3.2, 3.2], l: [...mau('cg_TCP', 1).l, ...lap(2, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { cua: { k: 'go_kinh', n: 6, m: '#6b3a24' } }))], mai: { k: 'san', lc: 'inox' } }],
  ['B', '63', 13930, 14170, 13, { t: 5, cao: [4, 3.8, 3.4, 3.4, 3.2], mau: '#f0f0ec', cu: .08, t1: { op: ['alu', '#141416'], cua: cuaK('#17181a'), bien: bien('THỜI TRANG', '#17181a', '#ffffff', { cao: .8, font: 'manh' }), bac: 1 }, l: [kinh('#b06a34', '#5f7880'), bc('kinh', '#a8c4c8', 'kinh', '#5a5f62', { ra: .9 }), ...lap(2, () => tuong('kinh', '#5a5f62', { lam: { k: 'dung', r: .7, m: '#8a5a34' } }))], mai: bang }],
  ['B', '65', 14170, 14280, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3], mau: '#dcb890', cu: .35, t1: { op: ['alu', '#b8202a'], cua: cuaK('#8a1a1c'), bien: bien('THỜI TRANG', '#f2f2f0', '#c0282c', { cao: 1.3 }), hang: 'vai' }, l: lap(3, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24')), mai: { k: 'san', lc: 'inox' } }],
  ['B', 'THD_DEP', 14280, 14370, 13, mau('cg_TDEP', 1)],
  ['B', 'THD_KX', 14370, 14475, 13, mau('cg_TKX', 1)],
  ['B', 'THD_NHO', 14475, 14600, 13, mau('cg_TNHO', 1)],
  ['B', 'THD_HL', 14600, 14715, 13, mau('cg_THL', 1)],
  ['B', 'THD_NT', 14715, 14810, 13, lct('cg_TNT', lap(3, () => bc('tien', '#e4eaec', 'kinh', '#eceeee', { ra: .8 })), { mai: { k: 'san', lc: 'tien', lm: '#e4eaec' } })],
  ['B', 'THD_HA', 14810, 15100, 14, mau('cg_THA', 1)],
  ['B', 'THD_MT', 15100, 15295, 13, mau('cg_TMT', 1)],
  // ---- phía bắc, Hai Bà Trưng → Phạm Sư Mệnh
  ['B', 'THD_NK2', 16475, 16635, 13, { t: 2, cao: [3.6, 3.6], mau: '#e0b84a', cu: .5, t1: { op: ['gach', '#5a8a6a'], cua: keo('#8a8f90'), bien: bien('ĐIỆN THOẠI', '#f0f0ec', '#1f5fae', { cao: 1.2 }), hang: 1 }, l: [bc('tien', '#f0ece0', 'go', '#6b3a24', { ra: 1, cay: ['bong', 'bui', 'bong'] })], mai: { k: 'san', lc: 'tien' } }],   // góc phố là nhà 79 đã có trong dãy Hai Bà Trưng ; căn hẹp giữa hai nhà này (bề ngang 3 m) không còn chỗ
  ['B', 'THD_BX', 16635, 16770, 13, lct('cg_TBX', [null, bc('sat', '#6f7478', 'go', '#6b3a24', { ra: .8 })])],
  ['B', 'THD_IN', 16770, 16900, 13, mau('cg_TIN', 1)],
  ['B', 'THD_RHM', 16900, 17000, 13, { t: 2, mau: '#dfe6e0', cu: .4, t1: { cua: cuaK(), bien: bien('RĂNG HÀM MẶT', '#2f9a7a', '#ffffff', { cao: 1.3, hinh: 'rang' }) }, l: [bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24')], mai: ton('#8a9498', .5) }],
  ['B', 'THD_HD', 17000, 17160, 13, mau('cg_THD', 1)],
  ['B', 'THD_KXL', 17160, 17340, 13, mau('cg_TKXL', 1)],
  ['B', 'THD_BC', 17340, 17530, 13, mau('cg_TBC', 1)],
  ['B', 'THD_VT', 17530, 17740, 13, mau('cg_TVT', 1)],
  ['B', '91', 17740, 17970, 13, { t: 4, cao: [3.6, 3.2, 3.2, 2.8], mau: '#e8b48a', cu: .4, t1: { cua: mo, mai: ton('#9aa0a2', 1.6), hang: 1 }, l: [bc('sat', '#3a3e42', 'chop', '#c8ccca'), bc('sat', '#3a3e42', 'chop', '#c8ccca'), tuong('chop', '#c8ccca')], mai: { k: 'san', lc: 'sat' } }],
  ['B', '93', 17970, 18130, 13, { t: 5, mau: '#e4e6e4', cu: .25, t1: { op: ['da', '#8a8478'], cua: cuon('#a4a8a6'), bien: bien('BÚN - PHỞ', '#1f8a4a', '#ffffff', { cao: 1.1 }) }, l: lap(4, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { cay: ['bui'] })), mai: { k: 'san', lc: 'inox' } }],
  ['B', '95', 18130, 18320, 13, { t: 5, mau: '#54585c', cu: .15, t1: { op: ['alu', '#e4e6e6'], cua: cuaK('#3a3e42'), bien: bien('SALON TÓC', '#f2f2f0', '#1c1c1e', { cao: 1.2, font: 'co_chan' }) }, l: [kinh('#54585c', '#4a5a62'), kinh('#54585c', '#4a5a62'), kinh('#54585c', '#4a5a62'), tuong('khong', '#54585c', { bien: bien('CĂN HỘ CAO CẤP', '#f4f4f2', '#a8842a', { cao: 2.6, font: 'co_chan' }) })], mai: bang }],
  ['B', '97A', 18320, 18540, 9, { t: 2, cao: [3.4, 3], mau: '#8fa4b4', cu: .65, san: { lui: 3, k: 'khong' }, t1: { op: son('#c8c4b8'), cua: { k: 'go', n: 4, m: '#6b3a24' }, mai: { k: 'cang', m: '#c8ccca', ra: 2.4 }, bien: bien('ẢNH - SÁCH CŨ', '#7a4a2a', '#f1dfbd', { cao: .7 }) }, l: [tuong('cuaso', '#5a4a3a')], mai: ton('#6f7a80', .5) }],
  ['B', '97', 18540, 18760, 13, { t: 5, cao: [3.8, 3.4, 3.4, 3.4, 2.8], mau: '#ecdca4', cu: .3, t1: { cua: mo, mai: bat('#2f66b4', '#f0f0ec', 1.8), bien: bien('HOA TƯƠI', '#c0282c', '#ffffff', { cao: 1 }), do: ['khong'] }, l: lap(4, i => bc('inox', '#e4e0cc', 'go_kinh', '#8a5a3a', i % 2 ? { cay: ['bui', 'bong'] } : { cay: ['bui'] })), mai: { k: 'san', lc: 'tien', lm: '#a8382c' } }],
  ['B', '99', 18760, 18890, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3], mau: '#e08a34', cu: .25, t1: { op: ['alu', '#e8b02a'], cua: cuaK('#3a3e42'), bien: bien('THÚ CƯNG', '#f0b81c', '#c8201c', { cao: 1.5, led: 'KHÁM  -  TẮM  -  CẮT TỈA' }) }, l: [bc('sat', '#6b3a24', 'go', '#6b3a24'), bc('sat', '#6b3a24', 'go', '#6b3a24'), tuong('go', '#6b3a24')], mai: bang }],
  ['B', 'THD_XD', 18890, 19110, 13, mau('cg_TXD', 1)],
  ['B', 'THD_HK', 19110, 19290, 13, mau('cg_THK', 1)],
  ['B', 'THD_DD', 19290, 19400, 13, mau('cg_TDD', 1)],
  ['B', 'THD_AC1', 19400, 19520, 13, mau('cg_TAC1', 1)],
  ['B', 'THD_SPA', 19520, 19690, 14, mau('cg_TSPA', 1)],
  ['B', 'THD_AC2', 19690, 19860, 13, mau('cg_TAC2', 1)],
  ['B', 'THD_YEN', 19860, 20000, 13, mau('cg_TYEN', 1)],
  ['B', 'THD_AC3', 20000, 20140, 13, mau('cg_TAC3', 1)],
  ['B', 'THD_360', 20140, 20290, 13, { ...mau('cg_T360', 1), goc: { v: 'phai', n: 3, k: 'cuaso', m: '#6b3a24' } }],
  ['B', 'THD_NH2', 20340, 21050, 30, { ...mau('cg_TNH2', 1), san: { lui: 15, k: 'khong' } }],
  ['B', 'THD_KTX', 21560, 21950, 16, lct('cg_TKTX', lap(5, () => bc('sat', '#2a2a2c', 'kinh', '#3a3e42', { ra: .9, r: [0, .64] })))],
  ['B', 'THD_KTX2', 21950, 22190, 16, mau('cg_TKTX2', 1)],
  // ---- phía nam, quảng trường → Sơn Hòa (các nhà quay ra quảng trường, từ Kính mắt Minh Thoại đến Melya : quang_truong.mjs ; 26/12/2026 đẩy dãy này về tây tới 17 m theo góc nhìn từ hai điểm chụp chính thức)
  ['N', 'THD_TF', 66, 224, 13, mau('cg_TTF', 1)],
  ['N', 'THD_EL', 224, 463, 14, mau('cg_TEL', 1)],
  ['N', 'THD_DTE', 463, 595, 13, mau('cg_TDTE', 1)],
  ['N', 'THD_KG', 595, 765, 13, mau('cg_TKG', 1)],
  ['N', 'THD_QU', 765, 923, 13, mau('cg_TQU', 1)],
  ['N', 'THD_RG', 923, 1074, 13, mau('cg_TRG', 1)],
  ['N', 'THD_NDU', 1074, 1237, 13, mau('cg_TNDU', 1)],
  ['N', 'THD_BNB', 1237, 1410, 13, mau('cg_TBNB', 1)],
  ['N', 'THD_TRA', 1410, 1590, 13, { t: 2, cao: [3.4, 3.2], mau: '#c8242a', cu: .2, t1: { op: ['alu', '#c8242a'], cua: mo, bien: bien('TRÀ SỮA', '#c8242a', '#ffffff', { cao: .9, led: 'TRÀ  -  KEM  -  ĐỒ UỐNG' }), hang: 'ban' }, l: [tuong('khong', '#c8242a', { bien: bien('TRÀ SỮA', '#d8282c', '#ffffff', { cao: 2.4 }) })], mai: ton('#8a4a3a', .4) }],   // cửa hàng đỏ giữa bánh ngọt và hiệu ảnh (ảnh 9/2022)
  ['N', 'THD_NH3', 1590, 1930, 13, mau('cg_TNH3', 1)],
  ['N', 'THD_EVY', 1930, 2110, 13, mau('cg_TEVY', 1)],
  ['N', 'THD_QT', 2110, 2340, 13, mau('cg_TQT', 1)],
  ['N', 'THD_VS', 2340, 2610, 13, mau('cg_TVS', 1)],
  ['N', 'THD_BK', 2610, 2740, 14, { ...mau('cg_TBK', 1), t: 7, cao: [5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5], l: lap(6, () => bc('kinh', '#bcd4cc', 'kinh', '#5a8a78', { vien: son('#c88a6a'), ra: .8 })), mai: bang }],   // ChatGPT vẽ sai các tầng trên : chỉ lấy tầng trệt
  ['N', 'THD_NH4', 2740, 3130, 18, { ...mau('cg_TNH4', 1), san: { lui: 2.5, k: 'khong' } }],
  ['N', 'THD_RCQ', 3130, 3368, 12, mau('cg_TRCQ', 1)],
  ['N', 'THD_KIN', 3368, 3500, 12, mau('cg_TKIN', 1)],
  ['N', 'THD_YF', 3500, 3632, 12, { ...mau('cg_TYF', 1), goc: { v: 'trai', n: 3, k: 'kinh', m: '#8a5a3a' } }],
  // ---- phía nam, Sơn Hòa → Nguyễn Du
  ['N', 'THD_HHT', 3880, 4100, 14, mau('cg_THHT', 1)],
  ['N', '32A', 4100, 4414, 14, mau('cg_T32A', 1)],
  ['N', '34A', 4414, 4590, 13, mau('cg_T34A', 1)],
  ['N', 'THD_IVY', 4590, 5130, 14, mau('cg_TIVY', 1)],
  ['N', 'THD_NEM', 5130, 5815, 14, mau('cg_TNEM', 1)],
  ['N', 'THD_VA', 5815, 6110, 13, mau('cg_TVA', 1)],
  ['N', 'THD_TRG', 6110, 6235, 13, mau('cg_TTRG', 1)],
  ['N', 'THD_TRG2', 6235, 6380, 13, lct('cg_TTRG2', [null, bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { ra: .8 })], { mai: { k: 'san', lc: 'inox' } })],
  ['N', 'THD_VA9', 6380, 6500, 13, { t: 3, cao: [3.8, 3.4, 3], mau: '#b8a890', cu: .45, t1: { op: ['alu', '#c0181c'], cua: cuaK('#8a6a2a'), bien: bien('VÀNG 9999', '#c0181c', '#ffd84a', { cao: 1.3 }) }, l: [kinh('#6a4a34', '#6a4a34'), tuong('cuaso', '#5a4a3a')], mai: { k: 'san', lc: 'be_tong_hoa' } }],
  ['N', 'THD_LCD', 6500, 6635, 13, { t: 4, cao: [3.8, 3.3, 3.3, 3], mau: '#d8ccb0', cu: .6, t1: { op: ['alu', '#1f8a4a'], cua: cuaK('#3a4e42'), bien: bien('NHÀ THUỐC', '#1f8a4a', '#ffffff', { cao: 1.4, hinh: 'thuoc' }) }, l: [bc('tien', '#e4dcc8', 'go', '#6b3a24'), bc('tien', '#e4dcc8', 'vom', '#6b3a24'), bc('tien', '#e4dcc8', 'vom', '#6b3a24')], mai: ton('#4a8a86', .5) }],
  ['N', '44', 6635, 6970, 14, { t: 2, cao: [4, 4], mau: '#d4d6d6', cu: .1, t1: { op: ['alu', '#c8caca'], cua: cuaK('#3a3e42'), bien: bien('THỜI TRANG NAM', '#d4d6d6', '#1c1c1e', { cao: 1, font: 'manh' }), bac: 1 }, l: [kinh('#d4d6d6', '#56666e')], mai: { k: 'khung' } }],
  ['N', '46', 6970, 7130, 13, { t: 3, cao: [3.8, 3.4, 3.4], mau: '#a9c8d4', cu: .3, t1: { op: ['alu', '#7a1420'], cua: mo, bien: bien('BÁNH ĐẬU XANH', '#7a1420', '#ffd84a', { cao: 1.5 }), hang: 1 }, l: [kinh('#8a8f90', '#4a5a62'), bc('sat', '#3a7a70', 'kinh', '#e4e8ea')], mai: { k: 'tum', lc: 'inox', ton: '#2f66b4' } }],
  ['N', 'THD_HNG', 7130, 7240, 13, { t: 5, mau: '#5a5e62', cu: .15, t1: { op: ['da', '#4a4e52'], cua: cuaK('#2a2c2e'), bien: bien('THỜI TRANG NỮ', '#3a3e42', '#ffffff', { cao: .9, font: 'manh' }) }, l: lap(4, () => bc('sat', '#2a2a2c', 'kinh', '#3a3e42', { cay: ['bui', 'bui'] })), mai: { k: 'san', lc: 'sat' } }],
  ['N', '48', 7240, 7500, 13, { t: 6, cao: [4, 3.4, 3.4, 3.4, 3.4, 3.2], mau: '#f0eee8', cu: .1, t1: { op: ['da', '#d8b04a'], cua: cuaK('#8a6a2a'), bien: bien('VÀNG BẠC', '#c0181c', '#ffd84a', { cao: 1.5, led: 'VÀNG 9999  -  TRANG SỨC' }) }, l: lap(5, () => tuong('go_kinh', '#6b3a24')), mai: bang, phan: deu(2, () => ({ t1: { op: ['da', '#d8b04a'], cua: cuaK('#8a6a2a') }, l: lap(5, () => tuong('go_kinh', '#6b3a24', { cua: { k: 'go_kinh', n: 3, m: '#6b3a24', cs: 1, r: .62 } })) })) }],
  ['N', '50', 7500, 7695, 13, { t: 2, cao: [3.8, 3.4], mau: '#e8b83a', cu: .3, t1: { cua: mo, bien: bien('BÁNH ĐẬU XANH', '#e8781c', '#ffe14a', { cao: 1.4 }), hang: 1 }, l: [tuong('khong', '#e8b83a', { bien: bien('ĐẶC SẢN HẢI DƯƠNG', '#f0c81c', '#c8201c', { cao: 1.8 }) })], mai: ton('#8a3a2a', .5) }],
  ['N', 'THD_HAN', 7695, 7790, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3.2], mau: '#a8482f', cu: .3, t1: { op: ['gach', '#a8482f'], cua: cuon(), bien: bien('THỜI TRANG', '#f2f2f0', '#1c1c1e', { cao: 1.2 }) }, l: lap(3, i => tuong(i === 2 ? 'vom' : 'kinh', '#eceeee', { lam: { k: 'dung', r: .8, m: '#eceeee' } })), mai: { k: 'chop_nho' } }],
  ['N', 'THD_52S', 7790, 7900, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3], mau: '#eeeeea', cu: .25, t1: { cua: cuon('#a4a8a6'), bien: bien('QUẦN ÁO TRẺ EM', '#f2f2f0', '#c0282c', { cao: 1.2 }) }, l: lap(3, () => kinh('#8a8f90', '#5a6a70', { ra: .6 })), mai: ton('#7a2a22', .5) }],
  ['N', 'THD_NHG', 7900, 8100, 13, mau('cg_TNHG', 1)],
  ['N', 'THD_COM', 8100, 8290, 13, mau('cg_TCOM', 1)],
  ['N', '58', 8290, 8466, 13, mau('cg_T58', 1)],
  ['N', 'THD_YD', 8466, 9035, 14, mau('cg_TYD', 1)],
  ['N', 'THD_VG', 9035, 9290, 13, mau('cg_TVG', 1)],
  ['N', 'THD_XDO', 9290, 9480, 13, lct('cg_TXDO', [bc('sat', '#8f9498', 'go', '#6b3a24', { ra: .8 })], { mai: { ...mau('cg_TXDO', 1).mai, k: 'san', lc: 'sat', ton: '#4a6a58' } })],
  ['N', 'THD_GN', 9480, 9795, 13, lct('cg_TGN', [], { mai: { ...mau('cg_TGN', 1).mai } })],
  ['N', 'THD_G1', 9795, 9820, 13, { ...mau('cg_QG1', 1), cong: { f: NT([-20.9, -22.6], [-18.9, -19.3], [-17.2, -16.3], [-16.9, -14.7], [-17.5, -13.3], [-18.9, -12.4], [-20.75, -11.6]), s: NT([-24.6, -22.9], [-21.8, -14.4]) } }],   // nhà trắng góc Quang Trung, mặt nhà uốn theo góc phố (ảnh 014)
  // ---- phía nam, Nguyễn Du → nhà thờ
  ['N', 'THD_VQ', 10390, 10600, 10, { ...mau('cg_TVQ', 1), mai: { k: 'ngoi', huong: 'ngang', m: '#8a3a2a', ra: .5 }, cong: { f: NT([-2.1, -19.3], [-5, -18.1], [-6.9, -17.9], [-8.1, -18.9], [-9.2, -20.8], [-10.3, -22.6]), s: NT([-4, -23.6], [-7.6, -26]) } }],
  ['N', '74', 10600, 10760, 13, lct('cg_T74', [], { mai: { k: 'san', lc: 'tien', lm: '#d8d0c8' } })],
  ['N', 'THD_VPG', 10760, 11230, 24, { ...mau('cg_TVPG', 1), san: { lui: 7, k: 'khong' } }],
  ['N', 'THD_DOR', 11230, 11570, 13, mau('cg_TDOR', 1)],
  ['N', '90', 11570, 12010, 14, mau('cg_T90', 1)],
  ...[['TQT', 12010, 12267, 'HÀNG QUỐC TẾ', '#dfe2de', '#1f1f24'], ['NGH', 12267, 12539, 'THỜI TRANG NỮ', '#efeee8', '#a8282c'], ['SUN', 12539, 12819, 'ĐỒ TRẺ', '#e8481c', '#ffffff'], ['PN', 12819, 13052, 'QUẦN ÁO NỮ', '#efe8cc', '#c98a1a'], ['GT', 13052, 13231, 'ĐỒNG HỒ', '#1a1a1c', '#ffd84a'], ['V99', 13231, 13457, 'VÀNG 9999', '#c0181c', '#ffd84a']].map(([m, a, b, c, n, k], i) => ['N', 'THD_' + m, a, b, 12, { t: 2, cao: [4.4, 3.4], mau: '#ddd8ca', cu: .6, t1: { op: ['alu', n], cua: cuaK('#5a5f62'), bien: bien(c, n, k, { cao: 1.8 }), ...(i < 3 ? { hang: 'vai' } : {}) }, l: [bc('be_tong_lo', '#dcd8cc', 'chop', '#5a4a3a', { h: 'phang', ra: .9 })], mai: { k: 'ngoi', huong: 'ngang', m: '#8a4a3a' } }]),
  // DOR → V99 : bề rộng nới cho khớp ảnh vệ tinh (mép đông VPG → trụ cổng nhà thờ = 56 m) ; nhà thờ và ủy ban cũ dựng riêng trong v37/cong_trinh
  // ---- phía nam, nhà thờ, khu cơ quan sau hàng rào sắt và hàng cây
  ['N', 'THD_CQ5', 19460, 21150, 30, { t: 3, cao: [4.2, 3.7, 3.7], mau: '#eef0f0', cu: .1, san: { lui: 16, k: 'sat', m: '#3a4a5a', r: 5, v: 'phai', rao: 'sat', mt: '#e4dcc8' }, t1: { cua: { k: 'kinh', m: '#5a5f62', r: .6 }, bac: 4 }, l: lap(2, i => bc('ngang', i ? '#c0483a' : '#3f7ac4', 'kinh', '#5a5f62', { ra: 1 })), mai: bang, phan: deu(8) }],
];
const VIA = { B: [[1400, 3400], [3700, 4600], [4850, 7000], [7225, 9400], [11040, 12960], [13360, 15400], [16050, 21190], [21540, 22200]], N: [[0, 3640], [3870, 9830], [10380, 22200]] };   // vỉa hè lát đến chân nhà (chừa phố ngang)

dung({ ten: 'Trần Hưng Đạo', tep: 'tran_hung_dao', dau: 'THD', TRUC, CACH, NHA, VIA });
