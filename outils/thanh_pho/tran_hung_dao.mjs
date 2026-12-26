// Phố Trần Hưng Đạo, từ quảng trường phía tây đến Phạm Sư Mệnh và khu cơ quan phía đông, hai bên. node tran_hung_dao.mjs <v37> : ghi nha/tran_hung_dao.json, thêm khối và vỉa hè vào tp/khoi_do.json (chạy lại được, sau ghep.py, trước via.py).
// Đo : một lượt xem ảnh 360° của người dùng (9/2022, 11/2023, 2/2024) và hai ảnh Google 6/2025 ở đầu phố Quang Trung. GPS của ảnh người dùng lệch tới 40 m, nên vị trí từng dãy neo theo các ngã ba trên ảnh vệ tinh ; bề ngang từng nhà theo ảnh phố, sai khoảng 0,5 – 1 m.
// 26/12/2026 quy hoạch lại cả phố : 57 ảnh Google 6/2025 chụp thẳng hai bên, ghép thành dãy dài có thước (cong_cu/thd3.py), vách đọc trên dãy ảnh rồi so với ảnh vệ tinh (sai 1 - 2 m) ; mọi khoảng [từ, đến] bên dưới là số đo này.
// 26/12/2026 đếm lại từng nhà theo ảnh Google 6/2025 (10 m một điểm) : bỏ hết nhà mẫu, mỗi nhà trong bảng là một nhà có thật. Phía tây Tô Hiệu không có ảnh chính thức, dùng ảnh người dùng 9/2022 – 2/2024. Số nhà chỉ ghi khi đọc được trên biển. Chữ trên biển là chữ chung chung.
import { readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { dayPho, matCat } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung } = await dayPho(V);
const TRUC = [[-21823, -6482], [-18486, -8075], [-17500, -8480], [-15267, -9410], [-12383, -10571], [-9573, -11783], [-7153, -12774], [-5226, -13578], [-1893, -13844], [-1100, -13913]], CACH = matCat('THD'), NT = (...L) => L.map(([x, y]) => [-12164.24 + x * 39.37, -10273.76 + y * 39.37]);   // tim đường (nút đã dời trong ghep.py), đi từ tây sang đông
// hướng các phố ngang, đi ra khỏi Trần Hưng Đạo : hông nhà góc chạy theo phố ngang, nên góc hai mặt nhà = góc hai con đường
const BS = [14, 392], TH = [288, 2127], LL = [617, 2955], NTH = [33, 436], HBT = [39.4, 402], SH = [-13, -407];
const bang = { k: 'bang' }, san = { k: 'san', lc: 'sat' };
const lct = (k, ds, q = {}) => { const c = mau(k, 1); return { ...c, l: c.l.map((t, i) => ds[i] ? { ...t, ...ds[i] } : t), ...q }; };   // nhà có ảnh mặt tiền, lan can dựng khối : ds[i] = ban công của tầng i + 2 (null = tầng phẳng)
// [bên B bắc / N nam, mã hoặc số nhà, vách tây, vách đông (đơn vị map, dọc theo tim đường), sâu (m), thông số]
const NHA = [
  // ---- phía bắc, quảng trường → Bắc Sơn
  ['B', 'THD_DH', 1055, 1278, 12, { ...mau('cg_TDH', 1), goc: { v: 'trai', n: 3, k: 'cuaso', m: '#6b3a24', vong: 1, dai: 6 } }],
  ['B', 'THD_TT', 1278, 1480, 12, { t: 3, cao: [4.4, 3.6, 3.4], mau: '#e4e2dc', cu: .3, t1: { op: ['alu', '#8a1a22'], cua: cuaK('#3a3e42'), bien: bien('ĐỒNG HỒ TREO TƯỜNG', '#a01c26', '#f4e4b0', { cao: 1.6, led: 'ĐỒNG HỒ  -  QUÀ TẶNG' }) }, l: lap(2, () => kinh('#e4e2dc', '#9cc0b4', { ra: .3 })), mai: { k: 'san', lc: 'inox' } }],
  ['B', 'THD_NK', 1480, 1648, 13, mau('cg_TNK', 1)],
  ['B', 'THD_THE', 1648, 1938, 14, mau('cg_TTHE', 1)],
  ['B', 'THD_CG', 1938, 2060, 13, mau('cg_TCG', 1)],
  ['B', 'THD_CH', 2060, 2200, 13, mau('cg_TCH', 1)],
  ['B', 'THD_SX', 2200, 2300, 12, mau('cg_TSX', 1)],
  ['B', 'THD_SX2', 2300, 2395, 12, { t: 3, cao: [3.8, 3.4, 3.4], mau: '#e6e4de', cu: .45, t1: { cua: keo('#8a8f90'), mai: ton('#d8dcdc', 1.4), hang: 1 }, l: lap(2, () => kinh('#e6e4de', '#5f737a', { ra: .3 })), mai: { k: 'san', lc: 'sat' } }],
  ['B', 'THD_KC', 2395, 2605, 14, mau('cg_TKC', 1)],
  ['B', '7', 2605, 2795, 14, mau('cg_T7', 1)],
  ['B', 'THD_NG', 2795, 2905, 13, mau('cg_TNG', 1)],
  ['B', 'THD_SO', 2905, 3125, 13, mau('cg_TSO', 1)],
  ['B', 'THD_GB', 3125, 3275, 7, mau('cg_TGB', 1, { xeo: { dau: 'dong', h: BS, r: 1.4 } })],
  // ---- phía bắc, Bắc Sơn → Tô Hiệu
  ['B', 'THD_SD', 3715, 4082, 9, { ...mau('cg_TSD', 1), goc: { v: 'trai', n: 3, k: 'kinh', m: '#5a5f62', vong: 1, dai: 8 }, xeo: { dau: 'tay', h: BS, r: 2 } }],
  ['B', 'THD_TM', 4082, 4242, 13, mau('cg_TTM', 1)],
  ['B', 'THD_LA', 4242, 4425, 13, mau('cg_TLA', 1)],
  ['B', 'THD_NH', 4425, 4695, 15, { ...mau('cg_TNH', 1), goc: { v: 'phai', n: 4, k: 'cuaso', m: '#8a8f90' }, xeo: { dau: 'dong', h: TH, r: 1 } }],
  // ---- phía bắc, Tô Hiệu → Lê Lợi
  ['B', 'THD_NN', 5060, 5255, 15, { ...lct('cg_TNN', lap(5, () => bc('kinh', '#a8c8cc', 'kinh', '#5a5f62', { ra: .5, r: [.1, .9] }))), goc: { v: 'trai', n: 4, k: 'kinh', m: '#5a5f62', vong: 1, dai: 9 }, xeo: { dau: 'tay', h: TH, r: 2.4 } }],
  ['B', 'THD_ND', 5255, 5560, 13, mau('cg_TND', 1)],
  ['B', 'THD_VC', 5560, 5764, 13, mau('cg_TVC', 1)],
  ['B', 'THD_VK', 5764, 5955, 13, mau('cg_TVK', 1)],
  ['B', 'THD_PA', 5955, 6045, 13, mau('cg_TPA', 1)],
  ['B', 'THD_TK', 6045, 6125, 13, mau('cg_TTK', 1)],
  ['B', 'THD_GO', 6125, 6285, 12, mau('cg_TGO', 1)],
  ['B', '13G', 6285, 6490, 12, { t: 2, cao: [3.6, 3.4], mau: '#c9cac6', cu: .35, t1: { op: ['alu', '#b3161c'], cua: cuaK('#8a1a1c'), bien: bien('KÍNH MẮT', '#c0181c', '#ffd21e', { cao: 1.5, hinh: 'kinh', led: 'ĐO MẮT  -  THAY MẮT KÍNH' }) }, l: [tuong('khong', '#c9cac6', { bien: bien('KÍNH THỜI TRANG', '#eceeec', '#4a4e52', { cao: 2 }) })], mai: ton('#6f6a64', .8) }],
  ['B', '19', 6490, 6900, 14, { t: 2, cao: [4.2, 4], mau: '#e6b94a', cu: .35, t1: { op: ['da', '#d9bfae'], cua: mo, bien: bien('NHÀ SÁCH', '#1f4fa0', '#ffe14a', { cao: 1.4 }), hang: 1 }, l: [tuong('chop', '#6b3a24')], mai: { k: 'san', lc: 'sat', lm: '#e6b94a' }, phan: deu(4, () => ({ t1: { op: ['da', '#d9bfae'], cua: mo }, l: [tuong('chop', '#6b3a24', { cua: { k: 'chop', n: 2, m: '#6b3a24', cs: 1, r: .5 } })] })), cong: { f: [[-15764.1, -8802.1], [-15441, -8936.6], [-15343.3, -8885.2], [-15279, -8577]], s: [[-15610, -8432], [-15281, -8575]] } }],   // hình thật : v37/cong_trinh/hieu_sach.js
  // ---- phía bắc, Lê Lợi → Quang Trung
  ['B', 'THD_VTB', 7390, 7792, 13, { t: 2, cao: [4, 2.8], mau: '#ccd0cc', cu: .25, t1: { op: ['da', '#b9c4c8'], cua: cuon('#d8cf9c'), bien: bien('NGÂN HÀNG', '#a9d8f0', '#1f4f8a', { cao: 1.4 }) }, l: [tuong('cuaso', '#4a4e50')], mai: ton('#8a3a2a', .5), goc: { v: 'trai', n: 2, k: 'cuaso', m: '#4a4e50', vong: 1, dai: 6 }, xeo: { dau: 'tay', h: LL, r: 1 } }],
  ['B', 'THD_LEI', 7792, 7985, 13, { t: 3, cao: [3.6, 3.4, 1.8], mau: '#9a9c9c', cu: .12, t1: { op: ['alu', '#17181a'], cua: cuaK('#17181a'), bien: bien('THỜI TRANG', '#8f9294', '#ffffff', { cao: 1.1, font: 'manh' }) }, l: [kinh('#17181a', '#5a686e'), tuong('khong', '#a4a6a6')], mai: bang }],
  ['B', '21', 7985, 8150, 13, { t: 2, cao: [3.6, 3.4], mau: '#a8b0a4', cu: .35, t1: { op: ['alu', '#eceeee'], cua: cuaK('#eceeee'), bac: 1 }, l: [tuong('khong', '#a8b0a4', { bien: bien('QUẦN ÁO', '#f2f2f0', '#1c1c1e', { cao: 2.6, font: 'manh' }) })], mai: ton('#8a9498', .6) }],
  ['B', '23', 8150, 8375, 14, mau('cg_T23', 1)],
  ['B', '25A', 8375, 8495, 13, mau('cg_T25A', 1)],
  ['B', '25B', 8495, 8650, 13, mau('cg_T25B', 1)],
  ['B', '27', 8650, 8852, 14, mau('cg_T27', 1)],
  ['B', 'THD_HY', 8852, 8990, 13, mau('cg_THY', 1)],
  ['B', 'THD_SP', 8990, 9200, 13, mau('cg_TSP', 1)],
  ['B', '33', 9200, 9385, 13, mau('cg_T33', 1)],
  ['B', 'THD_TER', 9385, 9545, 12, { t: 2, cao: [4, 3.4], mau: '#dcd8cc', cu: .4, t1: { op: son('#e4e0d4'), cua: cuon('#b08a68'), bien: bien('TÚI XÁCH', '#1c1c1e', '#e8d8a0', { cao: 1, font: 'viet_tay' }) }, l: [kinh('#dcd8cc', '#2f3a40', { ra: .1 })], mai: bang, theo: { f: [[9385, 371], [9545, 424]], s: [[9385, 800], [9463, 806]] } }],
  // ---- phía bắc, Quang Trung → Nhà Thờ (góc phố là nhà số 2 Quang Trung)
  ['B', 'THD_NHH', 10955, 11110, 12, { t: 2, cao: [3.8, 3.4], mau: '#d8c08a', cu: .8, t1: { cua: keo('#6b4a34'), bien: bien('MỲ - GÀ TẦN', '#e8c81c', '#1c1c1e', { cao: 1.5 }), mai: ton('#8a7a6a', .8) }, l: [bc('tien', '#d8cca8', 'go', '#5a3a28', { ra: 1, cay: ['bong_giay', 'leo', 'bui'] })], mai: { k: 'ngoi', huong: 'ngang', m: '#a0583c' }, theo: { f: [[10950, 412], [11110, 370]], s: [[11030, 760], [11115, 800]] } }],
  ['B', 'THD_BTR', 11110, 11195, 10, { t: 2, cao: [3.8, 3.4], mau: '#d0c8b4', cu: .8, t1: { cua: mo, bien: bien('BÁNH TRÁNG', '#c8281c', '#ffe14a', { cao: 1 }), hang: 1 }, l: [bc('tien', '#d8cca8', 'go', '#5a3a28', { ra: 1, cay: ['leo', 'bong_giay'] })], mai: { k: 'ngoi', huong: 'ngang', m: '#a0583c' } }],
  ['B', 'THD_KM', 11195, 11442, 13, mau('cg_TKM', 1)],
  // công ty xổ số (5 tầng) và dãy nhà vàng cũ 2 tầng của công ty (ảnh 6/2019, 6/2025 ; anh LE xác nhận)
  ['B', 'THD_XS', 11442, 11700, 13, mau('cg_TXS', 1)],
  ['B', 'THD_BIA', 11700, 12135, 12, lct('cg_TBIA', [bc('tien', '#e4dcc0', 'chop', '#2f5a40', { ra: .8 })], { t1: { ...mau('cg_TBIA', 1).t1, do: ['du', 'ban_nhua', 'du', 'ban_nhua', 'du', 'tra_da'] } })],
  ['B', 'THD_RS', 12135, 12265, 13, lct('cg_TRS', [bc('sat', '#2a2a2c', 'kinh', '#2a2a2c', { ra: .5 }), ...lap(3, () => bc('sat', '#2a2a2c', 'kinh', '#2a2a2c', { h: 'cong', ra: .7, r: [.15, .85] }))])],
  ['B', 'THD_LH', 12265, 12405, 13, mau('cg_TLH', 1)],
  ['B', 'THD_SAM', 12405, 12590, 14, mau('cg_TSAM', 1)],
  ['B', 'THD_DT', 12590, 12745, 13, mau('cg_TDT', 1)],
  ['B', '52', 12745, 12895, 13, mau('cg_T52', 1)],
  ['B', 'THD_DP', 12895, 13050, 14, { ...mau('cg_TDP', 1), goc: { v: 'phai', n: 4, k: 'kinh', m: '#8a9aa4' }, xeo: { dau: 'dong', h: NTH, r: 1 } }],
  // ---- phía bắc, Nhà Thờ → Hai Bà Trưng (góc phố là nhà số 77 đã có trong dãy Hai Bà Trưng)
  ['B', 'THD_CP2', 13385, 13610, 13, { ...lct('cg_TCP2', lap(2, () => bc('sat', '#b8b4a8', 'go', '#6b3a24', { ra: .9 }))), goc: { v: 'trai', n: 4, k: 'cuaso', m: '#6b3a24', vong: 1, dai: 10, mai: 'bat', mm: '#2f6fb8' }, xeo: { dau: 'tay', h: NTH, r: 1 } }],
  ['B', 'THD_CP', 13610, 13958, 13, { ...mau('cg_TCP', 1), t: 4, cao: [4.2, 4, 3.2, 3.2], l: [...mau('cg_TCP', 1).l, ...lap(2, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { cua: { k: 'go_kinh', n: 6, m: '#6b3a24' } }))], mai: { k: 'san', lc: 'inox' } }],
  ['B', '63', 13958, 14192, 13, { t: 5, cao: [4, 3.8, 3.4, 3.4, 3.2], mau: '#f0f0ec', cu: .08, t1: { op: ['alu', '#141416'], cua: cuaK('#17181a'), bien: bien('THỜI TRANG', '#17181a', '#ffffff', { cao: .8, font: 'manh' }), bac: 1 }, l: [kinh('#b06a34', '#5f7880'), bc('kinh', '#a8c4c8', 'kinh', '#5a5f62', { ra: .9 }), ...lap(2, () => tuong('kinh', '#5a5f62', { lam: { k: 'dung', r: .7, m: '#8a5a34' } }))], mai: bang }],
  ['B', '65', 14192, 14320, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3], mau: '#dcb890', cu: .35, t1: { op: ['alu', '#b8202a'], cua: cuaK('#8a1a1c'), bien: bien('THỜI TRANG', '#f2f2f0', '#c0282c', { cao: 1.3 }), hang: 'vai' }, l: lap(3, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24')), mai: { k: 'san', lc: 'inox' } }],
  ['B', 'THD_DEP', 14320, 14385, 13, mau('cg_TDEP', 1)],
  ['B', 'THD_KX', 14385, 14492, 13, mau('cg_TKX', 1)],
  ['B', 'THD_NHO', 14492, 14630, 13, mau('cg_TNHO', 1)],
  ['B', 'THD_HL', 14630, 14730, 13, mau('cg_THL', 1)],
  ['B', 'THD_NT', 14730, 14835, 13, lct('cg_TNT', lap(3, () => bc('tien', '#e4eaec', 'kinh', '#eceeee', { ra: .8 })), { mai: { k: 'san', lc: 'tien', lm: '#e4eaec' } })],
  ['B', 'THD_HA', 14835, 15155, 14, mau('cg_THA', 1)],
  ['B', 'THD_MT', 15155, 15380, 11, mau('cg_TMT', 1, { xeo: { dau: 'dong', h: HBT, r: 0 } })],
  // ---- phía bắc, Hai Bà Trưng → Phạm Sư Mệnh
  ['B', 'THD_79', 15975, 16210, 12, { t: 2, cao: [3.9, 3.4], mau: '#e8e4d8', cu: .4, t1: { op: ['alu', '#d8d49a'], cua: mo, bien: bien('RƯỢU VANG - QUÀ TẶNG', '#e4e0a0', '#1f5fae', { cao: 1.3 }), hang: 1 }, l: [bc('sat', '#1f1f22', 'go', '#3a2a22', { ra: .9, cay: ['bui', 'chau'] })], mai: { k: 'san', lc: 'sat', ton: '#7a9a84' }, theo: { f: [[16016, 370], [16210, 370]], s: [[15986, 476], [16202, 540]] } }],
  ['B', '79B', 16210, 16310, 7, { t: 2, cao: [3.9, 3.4], mau: '#e4d8a4', cu: .5, t1: { op: ['alu', '#e4e0a0'], cua: keo('#5a8a7a'), bien: bien('BÁNH GAI', '#dce05c', '#c0282c', { cao: 1.1 }) }, l: [tuong('khong', '#ddd2a0')], mai: ton('#8a9498', .5) }],
  ['B', 'THD_HAY', 16310, 16399, 12, { t: 2, cao: [4.4, 3.4], mau: '#c4c6c4', cu: .55, t1: { cua: mo, mai: bat('#3a5a8a', '#f0f0ec', 1.4), bien: bien('ĂN VẶT', '#2a3a5a', '#f0f0ec', { cao: .8 }), hang: 1 }, l: [bc('tien', '#dcdcd8', 'go', '#5a5f62', { ra: .8 })], mai: { k: 'san', lc: 'be_tong_hoa' } }],
  ['B', 'THD_NK2', 16399, 16660, 13, { t: 2, cao: [3.6, 3.6], mau: '#e0b84a', cu: .5, t1: { op: ['gach', '#5a8a6a'], cua: keo('#8a8f90'), bien: bien('ĐIỆN THOẠI', '#f0f0ec', '#1f5fae', { cao: 1.2 }), hang: 1 }, l: [bc('tien', '#f0ece0', 'go', '#6b3a24', { ra: 1, cay: ['bong', 'bui', 'bong'] })], mai: { k: 'san', lc: 'tien' } }],   // góc phố là nhà 79 đã có trong dãy Hai Bà Trưng ; căn hẹp giữa hai nhà này (bề ngang 3 m) không còn chỗ
  ['B', 'THD_BX', 16660, 16805, 13, lct('cg_TBX', [null, bc('sat', '#6f7478', 'go', '#6b3a24', { ra: .8 })])],
  ['B', 'THD_IN', 16805, 16945, 13, mau('cg_TIN', 1)],
  ['B', 'THD_RHM', 16945, 17020, 13, { t: 2, mau: '#dfe6e0', cu: .4, t1: { cua: cuaK(), bien: bien('RĂNG HÀM MẶT', '#2f9a7a', '#ffffff', { cao: 1.3, hinh: 'rang' }) }, l: [bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24')], mai: ton('#8a9498', .5) }],
  ['B', 'THD_HD', 17020, 17220, 13, mau('cg_THD', 1)],
  ['B', 'THD_KXL', 17220, 17350, 13, mau('cg_TKXL', 1)],
  ['B', 'THD_BC', 17350, 17530, 13, mau('cg_TBC', 1)],
  ['B', 'THD_VT', 17530, 17702, 13, mau('cg_TVT', 1)],
  ['B', '91', 17702, 18030, 13, { t: 4, cao: [3.6, 3.2, 3.2, 2.8], mau: '#e8b48a', cu: .4, t1: { cua: mo, mai: ton('#9aa0a2', 1.6), hang: 1 }, l: [bc('sat', '#3a3e42', 'chop', '#c8ccca'), bc('sat', '#3a3e42', 'chop', '#c8ccca'), tuong('chop', '#c8ccca')], mai: { k: 'san', lc: 'sat' }, theo: { f: [[17702, 370], [18030, 370]], s: [[17702, 880], [17900, 880]] } }],
  ['B', '93', 18030, 18212, 13, { t: 5, mau: '#e4e6e4', cu: .25, t1: { op: ['da', '#8a8478'], cua: cuon('#a4a8a6'), bien: bien('BÚN - PHỞ', '#1f8a4a', '#ffffff', { cao: 1.1 }) }, l: lap(4, () => bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { cay: ['bui'] })), mai: { k: 'san', lc: 'inox' }, theo: { f: [[18030, 370], [18055, 370], [18212, 370]], s: [[17900, 880], [18250, 880]] } }],
  ['B', '95', 18212, 18425, 13, { t: 5, mau: '#54585c', cu: .15, t1: { op: ['alu', '#e4e6e6'], cua: cuaK('#3a3e42'), bien: bien('SALON TÓC', '#f2f2f0', '#1c1c1e', { cao: 1.2, font: 'co_chan' }) }, l: [kinh('#54585c', '#4a5a62'), kinh('#54585c', '#4a5a62'), kinh('#54585c', '#4a5a62'), tuong('khong', '#54585c', { bien: bien('CĂN HỘ CAO CẤP', '#f4f4f2', '#a8842a', { cao: 2.6, font: 'co_chan' }) })], mai: bang, theo: { f: [[18212, 370], [18425, 370]], s: [[18250, 880], [18425, 880]] } }],
  ['B', '97A', 18425, 18575, 9, { t: 2, cao: [3.4, 3], mau: '#8fa4b4', cu: .65, san: { lui: 3, k: 'khong' }, t1: { op: son('#c8c4b8'), cua: { k: 'go', n: 4, m: '#6b3a24' }, mai: { k: 'cang', m: '#c8ccca', ra: 2.4 }, bien: bien('ẢNH - SÁCH CŨ', '#7a4a2a', '#f1dfbd', { cao: .7 }) }, l: [tuong('cuaso', '#5a4a3a')], mai: ton('#6f7a80', .5) }],
  ['B', '97', 18575, 18800, 13, { t: 5, cao: [3.8, 3.4, 3.4, 3.4, 2.8], mau: '#ecdca4', cu: .3, t1: { cua: mo, mai: bat('#2f66b4', '#f0f0ec', 1.8), bien: bien('HOA TƯƠI', '#c0282c', '#ffffff', { cao: 1 }), do: ['khong'] }, l: lap(4, i => bc('inox', '#e4e0cc', 'go_kinh', '#8a5a3a', i % 2 ? { cay: ['bui', 'bong'] } : { cay: ['bui'] })), mai: { k: 'san', lc: 'tien', lm: '#a8382c' } }],
  ['B', '99', 18800, 18925, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3], mau: '#e08a34', cu: .25, t1: { op: ['alu', '#e8b02a'], cua: cuaK('#3a3e42'), bien: bien('THÚ CƯNG', '#f0b81c', '#c8201c', { cao: 1.5, led: 'KHÁM  -  TẮM  -  CẮT TỈA' }) }, l: [bc('sat', '#6b3a24', 'go', '#6b3a24'), bc('sat', '#6b3a24', 'go', '#6b3a24'), tuong('go', '#6b3a24')], mai: bang }],
  ['B', 'THD_XD', 18925, 19165, 13, mau('cg_TXD', 1)],
  ['B', 'THD_HK', 19165, 19290, 13, mau('cg_THK', 1)],
  ['B', 'THD_DD', 19290, 19402, 13, mau('cg_TDD', 1)],
  ['B', 'THD_AC1', 19402, 19505, 13, mau('cg_TAC1', 1)],
  ['B', 'THD_SPA', 19505, 19650, 14, mau('cg_TSPA', 1)],
  ['B', 'THD_AC2', 19650, 19795, 13, mau('cg_TAC2', 1)],
  ['B', 'THD_YEN', 19795, 19935, 13, mau('cg_TYEN', 1)],
  ['B', 'THD_AC3', 19935, 20075, 13, mau('cg_TAC3', 1)],
  ['B', 'THD_360', 20075, 20215, 13, { ...mau('cg_T360', 1), goc: { v: 'phai', n: 3, k: 'cuaso', m: '#6b3a24' } }],
  ['B', 'THD_NH2', 20300, 20870, 30, { ...mau('cg_TNH2', 1), san: { lui: 15, k: 'khong' } }],
  ['B', 'THD_KTX', 21590, 21975, 16, { ...lct('cg_TKTX', lap(5, () => bc('sat', '#2a2a2c', 'kinh', '#3a3e42', { ra: .9, r: [0, .64] }))), theo: { f: [[21590, 560], [21975, 560]], s: [[21590, 1110], [21975, 1110]] } }],
  ['B', 'THD_KTX2', 21975, 22190, 16, { ...mau('cg_TKTX2', 1), theo: { f: [[21975, 560], [22190, 560]], s: [[21975, 1110], [22190, 1110]] } }],
  // ---- phía nam, quảng trường → Sơn Hòa (các nhà quay ra quảng trường, từ Kính mắt Minh Thoại đến Melya : quang_truong.mjs ; 26/12/2026 đẩy dãy này về tây tới 17 m theo góc nhìn từ hai điểm chụp chính thức)
  ['N', 'THD_TF', 520, 662, 13, mau('cg_TTF', 1)],
  ['N', 'THD_EL', 662, 992, 14, mau('cg_TEL', 1)],
  ['N', 'THD_DTE', 992, 1085, 13, mau('cg_TDTE', 1, { cao: [4.2, 2.2, 2.6, 2.6] })],
  ['N', 'THD_KG', 1085, 1170, 13, mau('cg_TKG', 1)],
  ['N', 'THD_QU', 1170, 1330, 13, mau('cg_TQU', 1)],
  ['N', 'THD_RG', 1330, 1405, 13, mau('cg_TRG', 1, { cao: [4.2, 2.7, 2.7] })],
  ['N', 'THD_NDU', 1405, 1480, 13, mau('cg_TNDU', 1, { cao: [4, 2.2, 2.6, 2.7] })],
  ['N', 'THD_BNB', 1480, 1570, 13, mau('cg_TBNB', 1, { cao: [4, 2.4, 2.6, 2.6, 2.6] })],
  ['N', 'THD_BTM', 1570, 2070, 12, { t: 2, cao: [4.6, 3.2], mau: '#c8202a', cu: .1, t1: { op: ['alu', '#e8c8cc'], cua: cuaK('#b8923a'), bien: bien('VÀNG BẠC TRANG SỨC', '#c0181f', '#f0cc6a', { cao: 1.5 }), bac: 1 }, l: [tuong('khong', '#d8c9a0', { lam: { k: 'o', r: 1, m: '#c8b888' } })], mai: bang }],
  ['N', 'THD_QT', 2070, 2190, 13, mau('cg_TQT', 1)],
  ['N', 'THD_VS', 2190, 2295, 13, mau('cg_TVS', 1)],
  ['N', 'THD_BK', 2295, 2525, 14, { ...mau('cg_TBK', 1), t1: { op: ['alu', '#1f9a4a'], cua: cuaK('#3a4e42'), bien: bien('HIỆU BÁNH NIỀM VUI', '#1f9a4a', '#ffffff', { cao: 1.5, led: 'BÁNH SINH NHẬT  -  BÁNH MÌ' }), bac: 1 }, t: 7, cao: [5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5], l: lap(6, () => bc('kinh', '#bcd4cc', 'kinh', '#5a8a78', { vien: son('#c88a6a'), ra: .8 })), mai: bang }],   // ChatGPT vẽ khác hẳn nhà thật : dựng bằng thông số
  ['N', 'THD_NH4', 2525, 2980, 18, { ...mau('cg_TNH4', 1), san: { lui: 2.5, k: 'khong' } }],
  ['N', 'THD_RCQ', 2980, 3195, 12, mau('cg_TRCQ', 1)],
  ['N', 'THD_KVY', 3195, 3515, 12, { t: 1, cao: [5.2], mau: '#b8b4aa', cu: .3, t1: { op: ['alu', '#2a2a2c'], cua: cuaK('#3a3e42'), bien: bien('KÍNH THUỐC', '#b4b8ba', '#c8202a', { cao: 2.4, hinh: 'kinh', led: 'ĐO MẮT  -  CẬN  -  VIỄN  -  LOẠN' }) }, l: [], mai: ton('#4a6a5a', .5) }],
  ['N', 'THD_KIN', 3515, 3700, 12, mau('cg_TKIN', 1, { cao: [5.4], xeo: { dau: 'dong', h: SH, r: 2 } })],
  // ---- phía nam, Sơn Hòa → Nguyễn Du
  ['N', 'THD_HHT', 4065, 4330, 12, mau('cg_THHT', 1, { xeo: { dau: 'tay', h: SH, r: 1 } })],
  ['N', '32A', 4330, 4720, 14, mau('cg_T32A', 1)],
  ['N', '34A', 4720, 4868, 13, mau('cg_T34A', 1)],
  ['N', 'THD_IVY', 4868, 5292, 14, mau('cg_TIVY', 1)],
  ['N', 'THD_NEM', 5292, 5845, 14, mau('cg_TNEM', 1)],
  ['N', 'THD_VA', 5845, 6100, 13, mau('cg_TVA', 1)],
  ['N', 'THD_TRG', 6100, 6240, 13, mau('cg_TTRG', 1)],
  ['N', 'THD_TRG2', 6240, 6372, 13, lct('cg_TTRG2', [null, bc('inox', '#cfd2d2', 'go_kinh', '#6b3a24', { ra: .8 })], { mai: { k: 'san', lc: 'inox' } })],
  ['N', 'THD_VA9', 6372, 6490, 13, { t: 3, cao: [3.8, 3.4, 3], mau: '#b8a890', cu: .45, t1: { op: ['alu', '#c0181c'], cua: cuaK('#8a6a2a'), bien: bien('VÀNG 9999', '#c0181c', '#ffd84a', { cao: 1.3 }) }, l: [kinh('#6a4a34', '#6a4a34'), tuong('cuaso', '#5a4a3a')], mai: { k: 'san', lc: 'be_tong_hoa' } }],
  ['N', 'THD_LCD', 6490, 6618, 13, { t: 4, cao: [3.8, 3.3, 3.3, 3], mau: '#d8ccb0', cu: .6, t1: { op: ['alu', '#1f8a4a'], cua: cuaK('#3a4e42'), bien: bien('NHÀ THUỐC', '#1f8a4a', '#ffffff', { cao: 1.4, hinh: 'thuoc' }) }, l: [bc('tien', '#e4dcc8', 'go', '#6b3a24'), bc('tien', '#e4dcc8', 'vom', '#6b3a24'), bc('tien', '#e4dcc8', 'vom', '#6b3a24')], mai: ton('#4a8a86', .5) }],
  ['N', '44', 6618, 6918, 14, { t: 2, cao: [4, 4], mau: '#d4d6d6', cu: .1, t1: { op: ['alu', '#c8caca'], cua: cuaK('#3a3e42'), bien: bien('THỜI TRANG NAM', '#d4d6d6', '#1c1c1e', { cao: 1, font: 'manh' }), bac: 1 }, l: [kinh('#d4d6d6', '#56666e')], mai: { k: 'khung' } }],
  ['N', '46', 6918, 7120, 13, { t: 3, cao: [3.8, 3.4, 3.4], mau: '#a9c8d4', cu: .3, t1: { op: ['alu', '#7a1420'], cua: mo, bien: bien('BÁNH ĐẬU XANH', '#7a1420', '#ffd84a', { cao: 1.5 }), hang: 1 }, l: [kinh('#8a8f90', '#4a5a62'), bc('sat', '#3a7a70', 'kinh', '#e4e8ea')], mai: { k: 'tum', lc: 'inox', ton: '#2f66b4' } }],
  ['N', 'THD_HNG', 7120, 7222, 13, { t: 5, mau: '#5a5e62', cu: .15, t1: { op: ['da', '#4a4e52'], cua: cuaK('#2a2c2e'), bien: bien('THỜI TRANG NỮ', '#3a3e42', '#ffffff', { cao: .9, font: 'manh' }) }, l: lap(4, () => bc('sat', '#2a2a2c', 'kinh', '#3a3e42', { cay: ['bui', 'bui'] })), mai: { k: 'san', lc: 'sat' } }],
  ['N', '48', 7222, 7482, 13, { t: 6, cao: [4, 3.4, 3.4, 3.4, 3.4, 3.2], mau: '#f0eee8', cu: .1, t1: { op: ['da', '#d8b04a'], cua: cuaK('#8a6a2a'), bien: bien('VÀNG BẠC', '#c0181c', '#ffd84a', { cao: 1.5, led: 'VÀNG 9999  -  TRANG SỨC' }) }, l: lap(5, () => tuong('go_kinh', '#6b3a24')), mai: bang, phan: deu(2, () => ({ t1: { op: ['da', '#d8b04a'], cua: cuaK('#8a6a2a') }, l: lap(5, () => tuong('go_kinh', '#6b3a24', { cua: { k: 'go_kinh', n: 3, m: '#6b3a24', cs: 1, r: .62 } })) })) }],
  ['N', '50', 7482, 7690, 13, { t: 2, cao: [3.8, 3.4], mau: '#e8b83a', cu: .3, t1: { cua: mo, bien: bien('BÁNH ĐẬU XANH', '#e8781c', '#ffe14a', { cao: 1.4 }), hang: 1 }, l: [tuong('khong', '#e8b83a', { bien: bien('ĐẶC SẢN HẢI DƯƠNG', '#f0c81c', '#c8201c', { cao: 1.8 }) })], mai: ton('#8a3a2a', .5) }],
  ['N', 'THD_HAN', 7690, 7765, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3.2], mau: '#a8482f', cu: .3, t1: { op: ['gach', '#a8482f'], cua: cuon(), bien: bien('THỜI TRANG', '#f2f2f0', '#1c1c1e', { cao: 1.2 }) }, l: lap(3, i => tuong(i === 2 ? 'vom' : 'kinh', '#eceeee', { lam: { k: 'dung', r: .8, m: '#eceeee' } })), mai: { k: 'chop_nho' } }],
  ['N', 'THD_52S', 7765, 7855, 13, { t: 4, cao: [3.6, 3.2, 3.2, 3], mau: '#eeeeea', cu: .25, t1: { cua: cuon('#a4a8a6'), bien: bien('QUẦN ÁO TRẺ EM', '#f2f2f0', '#c0282c', { cao: 1.2 }) }, l: lap(3, () => kinh('#8a8f90', '#5a6a70', { ra: .6 })), mai: ton('#7a2a22', .5) }],
  ['N', 'THD_NHG', 7855, 8050, 13, mau('cg_TNHG', 1)],
  ['N', 'THD_COM', 8050, 8245, 13, mau('cg_TCOM', 1)],
  ['N', '58', 8245, 8455, 13, mau('cg_T58', 1)],
  ['N', 'THD_YD', 8455, 9020, 14, mau('cg_TYD', 1)],
  ['N', 'THD_VG', 9020, 9180, 13, mau('cg_TVG', 1)],
  ['N', 'THD_XDO', 9180, 9375, 13, lct('cg_TXDO', [bc('sat', '#8f9498', 'go', '#6b3a24', { ra: .8 })], { mai: { ...mau('cg_TXDO', 1).mai, k: 'san', lc: 'sat', ton: '#4a6a58' } })],
  ['N', 'THD_GN', 9375, 9796, 13, lct('cg_TGN', [], { mai: { ...mau('cg_TGN', 1).mai } })],
  ['N', 'THD_G1', 9795, 9820, 13, { ...mau('cg_QG1', 1), cong: { f: NT([-20.9, -22.6], [-18.9, -19.3], [-17.2, -16.3], [-16.9, -14.7], [-17.5, -13.3], [-18.9, -12.4], [-20.75, -11.6]), s: NT([-24.6, -22.9], [-21.8, -14.4]) } }],   // nhà trắng góc Quang Trung, mặt nhà uốn theo góc phố (ảnh 014)
  // ---- phía nam, Nguyễn Du → nhà thờ
  ['N', 'THD_VQ2', 10355, 10560, 12, { t: 2, cao: [3.8, 3.2], mau: '#7a7264', cu: .9, t1: { cua: keo('#4a4e50'), mai: ton('#6f6a64', 1.2), hang: 1 }, l: [bc('sat', '#3a3a3c', 'go', '#4a3024', { ra: .8, cay: ['leo'] })], mai: { k: 'ngoi', huong: 'ngang', m: '#8a3a2a' }, theo: { f: [[10560, 370], [10476, 373], [10404, 395], [10377, 450], [10366, 536], [10355, 618]], s: [[10560, 690], [10505, 699]] } }],
  ['N', 'THD_VQ', 10560, 10795, 8, { ...mau('cg_TVQ', 1), mai: { k: 'ngoi', huong: 'ngang', m: '#8a3a2a', ra: .5 } }],
  ['N', '74', 10795, 10958, 13, lct('cg_T74', [], { mai: { k: 'san', lc: 'tien', lm: '#d8d0c8' } })],
  ['N', 'THD_VPG', 10958, 11700, 24, { ...mau('cg_TVPG', 1), san: { lui: 7, k: 'khong' } }],
  ['N', 'THD_DOR', 11820, 12160, 13, mau('cg_TDOR', 1)],
  ['N', '90', 12160, 12532, 14, mau('cg_T90', 1)],
  ...[['TQT', 12532, 12735, 'HÀNG QUỐC TẾ', '#dfe2de', '#1f1f24'], ['NGH', 12735, 12850, 'THỜI TRANG NỮ', '#efeee8', '#a8282c'], ['SUN', 12850, 13040, 'ĐỒ TRẺ', '#e8481c', '#ffffff'], ['PN', 13040, 13130, 'QUẦN ÁO NỮ', '#efe8cc', '#c98a1a'], ['GT', 13130, 13285, 'ĐỒNG HỒ', '#1a1a1c', '#ffd84a'], ['V99', 13285, 13410, 'VÀNG 9999', '#c0181c', '#ffd84a']].map(([m, a, b, c, n, k], i) => ['N', 'THD_' + m, a, b, 12, { t: 2, cao: [4.4, 3.4], mau: '#ddd8ca', cu: .6, t1: { op: ['alu', n], cua: cuaK('#5a5f62'), bien: bien(c, n, k, { cao: 1.8 }), ...(i < 3 ? { hang: 'vai' } : {}) }, l: [bc('be_tong_lo', '#dcd8cc', 'chop', '#5a4a3a', { h: 'phang', ra: .9 })], mai: { k: 'ngoi', huong: 'ngang', m: '#8a4a3a' } }]),
  // DOR → V99 : bề rộng nới cho khớp ảnh vệ tinh (mép đông VPG → trụ cổng nhà thờ = 56 m) ; nhà thờ và ủy ban cũ dựng riêng trong v37/cong_trinh
  // ---- phía nam, nhà thờ, khu cơ quan sau hàng rào sắt và hàng cây
  ['N', 'THD_CQ5', 19460, 21150, 30, { t: 3, cao: [4.2, 3.7, 3.7], mau: '#eef0f0', cu: .1, san: { lui: 16, k: 'sat', m: '#3a4a5a', r: 5, v: 'phai', rao: 'sat', mt: '#e4dcc8' }, t1: { cua: { k: 'kinh', m: '#5a5f62', r: .6 }, bac: 4 }, l: lap(2, i => bc('ngang', i ? '#c0483a' : '#3f7ac4', 'kinh', '#5a5f62', { ra: 1 })), mai: bang, phan: deu(8) }],
];
const VIA = { B: [[1040, 3400], [3660, 4790], [5010, 7000], [7225, 9560], [10950, 13080], [13360, 15600], [15990, 21190], [21540, 22330]], N: [[0, 3730], [3980, 9830], [10380, 22200]] };   // vỉa hè lát đến chân nhà (chừa phố ngang)

// hai góc Hai Bà Trưng đã có trong khoi_do.json : 77 lùi về đúng hàng, 79A sâu 6 m, HĐ55 bỏ (THD_79 thay)
{ const f = V + '/tp/khoi_do.json', D = JSON.parse(readFileSync(f, 'utf8')), P = d => { for (let i = 0; ; i++) { const [a, b] = [TRUC[i], TRUC[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || !TRUC[i + 2]) { const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u[0] * d - u[1] * 370, a[1] + u[1] * d + u[0] * 370].map(v => +v.toFixed(1)); } d -= l; } };
  D.da = D.da.filter(e => e.ma !== 'HĐ55'); for (const e of D.da) { if (e.ma === '77 THĐ') { e.p[1] = P(15380); e.p[2] = P(15622); e.mt = [...e.p[3], ...e.p[2]]; } if (e.so === '79A' && !e.ma) { for (const [i, j] of [[2, 1], [3, 0]]) { const a = e.p[j], b = e.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); e.p[i] = [0, 1].map(k => +(a[k] + (b[k] - a[k]) * 6 * 39.37 / l).toFixed(1)); } } }
  D.da = D.da.filter(e => !(e.cua && !e.ma && !e.so && Math.abs(e.p[0][0] + 7469) < 2 && Math.abs(e.p[0][1] + 11927.3) < 2)); writeFileSync(f, JSON.stringify(D)); }

dung({ ten: 'Trần Hưng Đạo', tep: 'tran_hung_dao', dau: 'THD', TRUC, CACH, NHA, VIA });
