// Biển hiệu phố : phông chữ có dấu tiếng Việt, bảng màu, bố cục và lời trên biển, theo các biển nhìn thấy ở Lê Thanh Nghị, Trần Cảnh, Phạm Ngũ Lão, Nguyễn Chí Thanh.
// Tên tiệm đều đặt chung chung, không chép tên hay số điện thoại của cửa hàng thật.
const VIET = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB', LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122';
const TEP = ['anton', 'oswald', 'montserrat', 'slab', 'lobster', 'mem', 'chan'];
export let CHU_XONG = false;   // phông đã tải xong chưa ; chưa thì vẽ tạm bằng phông của máy, tải xong vẽ lại
export const taiChu = typeof FontFace === 'undefined' ? Promise.resolve() : Promise.allSettled(TEP.flatMap(t => [['latin', LA], ['vietnamese', VIET]].map(([s, r]) => { const f = new FontFace('nha_' + t, `url(${new URL(`chu/${t}-${s}.woff2`, import.meta.url)})`, { unicodeRange: r }); document.fonts.add(f); return f.load(); }))).then(() => { CHU_XONG = true; });
const DU = ',Arial,sans-serif';
export const PHONG = { dam: '{}px nha_montserrat,"Arial Black"' + DU, manh: '400 {}px Arial,sans-serif', co_chan: '{}px nha_chan,Georgia,serif', viet_tay: '{}px nha_lobster,"Segoe Script",cursive', tron: '700 {}px "Trebuchet MS",Verdana,sans-serif', cao: '{}px nha_anton,Impact' + DU, hep: '{}px nha_oswald,"Arial Narrow"' + DU, khoi: '{}px nha_slab,Rockwell,serif', mem: '{}px nha_mem,"Segoe Script",cursive' };
// [nền, màu chữ chính, màu dòng trên và dưới, viền chữ, nền dải chân, màu chữ chân, khung viền]
export const BANG = [
  ['#f4f4f0', '#c8161d', '#c8161d', null, '#c8161d', '#ffffff', null], ['#1d3f9c', '#e8262a', '#ffffff', '#ffffff', null, '#ffe04a', null], ['#ffffff', '#1c9a48', '#14783a', null, null, '#4a5a4e', '#1c9a48'], ['#17181b', '#ffffff', '#e8b84a', null, null, '#d8d8d4', '#e8e8f0'],
  ['#f6cf1c', '#c8161d', '#1d3f9c', '#ffffff', '#1d3f9c', '#ffffff', null], ['#c01a20', '#ffffff', '#ffe04a', null, null, '#ffffff', '#ffffff'], ['#1b62b8', '#ffffff', '#ffe04a', null, null, '#ffffff', null], ['#1c1c1e', '#f39a1e', '#e8e8e4', null, null, '#f39a1e', null],
  ['#0f7a3c', '#ffe23a', '#ffffff', null, null, '#ffffff', null], ['#f2ead8', '#5a2a1a', '#8a5a34', null, null, '#5a2a1a', '#8a5a34'], ['#e85a1c', '#ffffff', '#fff0a0', null, null, '#ffffff', null], ['#fbe3ea', '#c8286a', '#7a2a4a', '#ffffff', null, '#7a2a4a', null], ['#1f2430', '#e8262a', '#ffffff', '#ffffff', null, '#ffffff', null], ['#0e6e8c', '#ffffff', '#ffe04a', null, '#ffffff', '#c8161d', null]];
const TEN = ['HOA MAI', 'THÀNH CÔNG', 'TÂM ĐỨC', 'AN PHÁT', 'HƯNG THỊNH', 'MINH TÂM', 'PHÚ QUÝ', 'THANH BÌNH', 'BẢO AN', 'KIM NGÂN', 'HẢI ĐĂNG', 'SAO MAI', 'ĐẠI LỢI', 'VẠN PHÚC', 'HỒNG HÀ', 'BÌNH MINH'];
// nghề : [chữ nhận ra, dòng trên, chữ chính, dòng dưới, hình, chữ dọc trên trụ, phông hay dùng, bảng màu hay dùng]
export const NGHE = [
  [/PHỤ TÙNG/, 'CỬA HÀNG MUA BÁN', ['PHỤ TÙNG Ô TÔ', 'PHỤ TÙNG XE MÁY'], 'XE NÂNG - XE TẢI - XE KHÁCH - XE CON', 'oto', ['PHỤ TÙNG CHÍNH HÃNG', 'DẦU NHỚT ẮC QUY'], 'co_chan cao', [1, 6, 13]],
  [/KÍNH/, 'ĐO THỊ LỰC MIỄN PHÍ', ['KÍNH MẮT', 'KÍNH THUỐC'], 'KÍNH THUỐC - KÍNH RÂM - TRÒNG CẬN', 'kinh', ['ĐO MẮT CẮT KÍNH', 'KÍNH THỜI TRANG'], 'cao dam', [0, 2, 6]],
  [/RĂNG|NHA KHOA/, 'PHÒNG KHÁM CHUYÊN KHOA RĂNG HÀM MẶT', ['NHA KHOA', 'RĂNG SỨ THẨM MỸ'], 'TRỒNG RĂNG - NIỀNG RĂNG - TẨY TRẮNG', 'rang', ['RĂNG SỨ THẨM MỸ', 'NIỀNG RĂNG'], 'hep dam', [2, 5, 0]],
  [/VI TÍNH|MÁY TÍNH/, '', ['MÁY TÍNH', 'LAPTOP CŨ - MỚI'], 'MÁY TÍNH - LAPTOP - MÁY IN - CAMERA', 'may', ['SỬA CHỮA LAPTOP', 'ĐỔ MỰC MÁY IN'], 'cao dam', [6, 1, 0]],
  [/ĐIỆN THOẠI|MOBILE/, 'MUA BÁN - TRAO ĐỔI - TRẢ GÓP', ['ĐIỆN THOẠI', 'MOBILE'], 'DỊCH VỤ PHẦN MỀM - ÉP KÍNH', 'dt', ['BÁN ĐIỆN THOẠI TRẢ GÓP', 'MUA MÁY CŨ GIÁ CAO'], 'dam cao', [7, 12, 3]],
  [/THẨM MỸ|LÀM ĐẸP|SPA|BEAUTY/, '', ['PHUN THÊU THẨM MỸ', 'LÀM ĐẸP'], 'CHĂM SÓC DA - PHUN XĂM - TẮM TRẮNG', 'hoa', ['CHĂM SÓC DA', 'GỘI ĐẦU DƯỠNG SINH'], 'viet_tay mem', [11, 3, 9]],
  [/TÓC|HAIR|NAIL|MÓNG|MI\b/, '', ['TÓC ĐẸP', 'MÓNG XINH'], 'TÓC - MÓNG - MI - GỘI ĐẦU', 'keo', ['UỐN DUỖI NHUỘM', 'NỐI MI LÀM MÓNG'], 'viet_tay mem', [0, 11, 3]],
  [/PHỞ|BÚN|CƠM|BÁNH CUỐN|ỐC|LẨU|NEM/, 'NHÀ HÀNG', ['PHỞ BÒ GIA TRUYỀN', 'CƠM BÌNH DÂN', 'LẨU NƯỚNG', 'BÚN CHẢ'], 'SÁNG - TRƯA - TỐI, NHẬN ĐẶT TIỆC', 'lau', ['PHỞ BÒ PHỞ GÀ', 'BIA HƠI ĐỒ NHẬU'], 'khoi cao', [4, 5, 10]],
  [/CÀ PHÊ|TRÀ/, '', ['CÀ PHÊ', 'TRÀ SỮA'], 'CÀ PHÊ - TRÀ CHANH - SINH TỐ', 'ca_phe', ['CÀ PHÊ RANG XAY'], 'viet_tay khoi', [9, 3, 8]],
  [/BIA/, '', ['BIA HƠI'], 'BIA HƠI - ĐỒ NHẬU BÌNH DÂN', 'bia', ['BIA HƠI'], 'khoi cao', [4, 8, 5]],
  [/THUỐC|DƯỢC/, 'ĐẠT TIÊU CHUẨN GPP', ['NHÀ THUỐC', 'QUẦY THUỐC'], 'BÁN THUỐC THEO ĐƠN - TƯ VẤN MIỄN PHÍ', 'thuoc', ['THUỐC TÂY', 'NHÀ THUỐC GPP'], 'dam hep', [2, 8, 6]],
  [/TẠP HÓA|MINI SHOP|SIÊU THỊ|BÁNH KẸO/, 'ĐẠI LÝ', ['TẠP HÓA', 'SIÊU THỊ MINI'], 'BÁNH KẸO - RƯỢU BIA - NƯỚC NGỌT - THUỐC LÁ', '', ['SỮA BỈM', 'NƯỚC GIẢI KHÁT'], 'cao dam', [4, 6, 5]],
  [/TRẺ EM|BÉ|SỮA/, 'SHOP MẸ VÀ BÉ', ['QUẦN ÁO TRẺ EM', 'THỜI TRANG BÉ'], 'QUẦN ÁO - ĐỒ CHƠI - SỮA - BỈM', '', ['ĐỒ SƠ SINH', 'QUẦN ÁO TRẺ EM'], 'viet_tay dam', [11, 4, 10]],
  [/ÁO DÀI|MAY|VẢI|RÈM|CHĂN/, 'NHÀ MAY', ['ÁO DÀI', 'MAY ĐO VEST', 'RÈM CỬA', 'VẢI LỤA'], 'MAY ĐO - CHO THUÊ - BÁN VẢI', 'ao', ['MAY ĐO LẤY NGAY', 'CHO THUÊ ÁO DÀI'], 'mem viet_tay', [9, 11, 5]],
  [/THỜI TRANG|QUẦN|ÁO|HÀNG HIỆU|XÁCH TAY|TÚI|GIÀY|SHOP/, 'HÀNG MỚI VỀ LIÊN TỤC', ['THỜI TRANG', 'GIÀY DÉP', 'SHOP QUẦN ÁO'], 'VÁY - ÁO - QUẦN - TÚI XÁCH - GIÀY DÉP', '', ['BÁN BUÔN BÁN LẺ', 'SALE 50%'], 'dam hep', [3, 0, 12]],
  [/XE MÁY|XE ĐẠP|XE ĐIỆN|RỬA XE|SỬA XE|TRAO ĐỔI XE/, 'CỬA HÀNG', ['MUA BÁN XE MÁY', 'SỬA CHỮA XE MÁY', 'XE ĐIỆN'], 'SỬA CHỮA - THAY DẦU - RỬA XE - VÁ XĂM', 'xe', ['SỬA XE', 'RỬA XE BƠM XE'], 'cao hep', [1, 0, 12]],
  [/ẮC QUY|ĐIỆN|GIA DỤNG|NƯỚC/, 'CỬA HÀNG', ['ĐIỆN NƯỚC', 'ĐỒ ĐIỆN DÂN DỤNG'], 'DÂY ĐIỆN - BÓNG ĐÈN - VÒI NƯỚC - ỐNG NHỰA', 'den', ['SỬA CHỮA ĐIỆN NƯỚC', 'ĐỒ GIA DỤNG'], 'dam cao', [6, 0, 4]],
  [/VẬT LIỆU|SƠN|GẠCH|NHÔM|SẮT|INOX/, 'ĐẠI LÝ', ['VẬT LIỆU XÂY DỰNG', 'NHÔM KÍNH - INOX', 'SƠN NHÀ ĐẸP'], 'CỬA CUỐN - CỬA NHÔM - LAN CAN - MÁI TÔN', '', ['NHÔM KÍNH CỬA CUỐN', 'CƠ KHÍ INOX'], 'cao dam', [6, 4, 0]],
  [/VĂN PHÒNG|SÁCH|IN ẤN|PHOTO/, '', ['VĂN PHÒNG PHẨM', 'PHOTOCOPY', 'IN ẤN QUẢNG CÁO'], 'PHOTO - IN MÀU - ĐÓNG SÁCH - ÉP PLASTIC', 'sach', ['PHOTO IN MÀU', 'SÁCH VỞ ĐỒ DÙNG'], 'dam hep', [6, 5, 4]],
  [/ĐẶC SẢN|BÁNH|CHÈ|MẬT ONG|QUÀ|RƯỢU|DỪA/, 'ĐẶC SẢN HẢI DƯƠNG', ['BÁNH ĐẬU XANH', 'ĐẶC SẢN BÁNH GAI'], 'BÁN BUÔN - BÁN LẺ - GÓI QUÀ BIẾU', '', ['BÁNH ĐẬU XANH', 'BÁNH GAI BÁNH KHẢO'], 'khoi cao', [4, 5, 9]],
  [/GẠO/, 'NHÀ PHÂN PHỐI', ['GẠO SẠCH'], 'GẠO NGON - GIAO TẬN NHÀ', '', ['GẠO NGON CÁC LOẠI'], 'cao dam', [8, 4, 0]],
  [/VÀNG|BẠC|TRANG SỨC/, '', ['VÀNG BẠC ĐÁ QUÝ'], 'MUA BÁN VÀNG BẠC - TRANG SỨC', '', ['VÀNG BẠC'], 'co_chan khoi', [5, 4]],
  [/KHÁM|TAI - MŨI|SẢN/, 'PHÒNG KHÁM', ['CHUYÊN KHOA SẢN', 'KHÁM NỘI TỔNG HỢP'], 'KHÁM BỆNH - SIÊU ÂM - XÉT NGHIỆM', 'thuoc', ['SIÊU ÂM MÀU'], 'hep dam', [2, 6]],
  [/HOA/, 'ĐIỆN HOA TOÀN QUỐC', ['SHOP HOA TƯƠI'], 'HOA CƯỚI - HOA KHAI TRƯƠNG - LẴNG HOA', 'hoa', ['HOA TƯƠI'], 'viet_tay mem', [2, 11]],
  [/NHÀ NGHỈ|KHÁCH SẠN|KARAOKE/, '', ['NHÀ NGHỈ'], 'PHÒNG ĐẸP - ĐIỀU HÒA - NÓNG LẠNH', '', ['NHÀ NGHỈ'], 'dam cao', [3, 5]],
];
const nho = (h, i) => { let x = Math.imul((h | 0) + 1013, 374761393) ^ Math.imul(i + 77, 668265263); x = Math.imul(x ^ x >>> 13, 1274126177); x = Math.imul(x ^ x >>> 16, 2246822519); return ((x ^ x >>> 15) >>> 0) / 4294967296; }, boc = (a, h, i) => a[Math.floor(nho(h, i) * a.length)];
const sangMau = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255); return .3 * v[0] + .59 * v[1] + .11 * v[2]; };
// biển chỉ ghi chữ và hai màu : thêm dòng trên, dòng dưới, dải địa chỉ, phông, viền chữ hợp nghề. B.tho = để nguyên
export function lamDay(B, hat, so, cr, pho = 'HAI BÀ TRƯNG') {
  if (B.tho || B.mt || B.tren !== undefined || B.hinh || !B.chu) return B; const g = NGHE.find(n => n[0].test(B.chu)); if (!g) return B; const R = i => nho(hat, i), C = { ...B }, nen = B.nen || '#e8e8e4', toi = sangMau(nen) < .5;
  const phong = g[6].split(' '); if (!B.giuPhong) C.font = R(1) < .62 ? phong[0] : phong[1] || phong[0]; if (g[1] && R(2) < .55 && cr > .6) C.tren = g[1]; if (!C.phu && R(3) < .7 && cr > .55) C.phu = g[3];
  if (so && R(4) < .5 && cr > .75) C.chan = 'ĐC : SỐ ' + so + ' ' + pho + ' - HẢI DƯƠNG'; C.mt = toi ? boc(['#ffe04a', '#ffffff', '#ffffff'], hat, 5) : boc([B.m || '#c0282c', '#1d3f9c', '#2a2a2c'], hat, 5); C.mc = toi ? '#ffffff' : C.mt;
  if (C.chan && R(6) < .5) { C.nc = B.m && sangMau(B.m) < .55 ? B.m : '#c8161d'; C.mc = '#ffffff'; } if (toi && sangMau(B.m || '#ffffff') < .5) C.vc = '#ffffff'; else if (R(7) < .3) C.bong = 1; if (R(8) < .28) C.khung = toi ? '#ffffff' : B.m; if (g[4] && R(9) < .4) C.hinh = g[4]; return C;
}
// cả bộ biển cho một cửa hàng đặt ra : {bien, doc, led}
export function bienNgau(hat, so) {
  const g = boc(NGHE, hat, 20), R = i => nho(hat, i + 30), [nen, m, mt, vc, nc, mc, khung] = BANG[boc(g[7], hat, 21)], ten = boc(TEN, hat, 22), ch = boc(g[2], hat, 23), T = R(1), P = g[6].split(' '), bien = { nen, m, mt, mc, font: R(2) < .65 ? P[0] : P[1] || P[0], cao: +(R(3) < .25 ? 1.3 + R(4) * .5 : .7 + R(4) * .45).toFixed(2) };
  if (T < .4) Object.assign(bien, { tren: ch, chu: ten, phu: g[3] }); else if (T < .75) Object.assign(bien, { chu: ch, phu: g[3], ...(g[1] ? { tren: g[1] } : {}) }); else Object.assign(bien, { chu: ch + ' ' + ten });
  if (vc) bien.vc = vc; else if (R(5) < .35) bien.bong = 1; if (khung && R(6) < .7) bien.khung = khung; if (g[4] && R(7) < .5) bien.hinh = g[4]; if (so || R(8) < .5) bien.chan = 'ĐC : ' + (so ? 'SỐ ' + so + ' ' : '') + boc(['HAI BÀ TRƯNG', 'LÊ THANH NGHỊ', 'NGUYỄN CHÍ THANH', 'TRẦN CẢNH'], hat, 24) + ' - HẢI DƯƠNG'; if (nc && bien.chan) bien.nc = nc;
  const o = { bien }; if (R(9) < .4) { const s = sangMau(nen) < .5 ? { nen, m: '#ffffff' } : { nen: '#ffffff', m: '#c8161d' }; o.doc = [{ v: 'trai', chu: g[5][0], tu: 1, ...s }]; if (R(10) < .6) o.doc.push({ v: 'phai', chu: g[5][1] || g[5][0], tu: 1, ...s }); } if (R(11) < .22) o.led = boc([ch + ' ' + ten, 'KHAI TRƯƠNG GIẢM GIÁ', 'MỞ CỬA 7H - 22H', ch], hat, 25); return o;
}

// ---- vẽ một biển vào ô [x, y, w, h] của tờ vẽ chung. HINH = các hình vẽ 100 × 100
export function veBien(g, t, x, y, w, h, HINH) {
  const X = x, W = w, dat = (c, cx, cy, rong, cao, m, f, vien) => { let s = Math.max(5, cao); g.font = PHONG[f || 'dam'].replace('{}', s); const r = g.measureText(c).width, k = Math.min(1, rong / r), kx = Math.max(.68, k); s *= k / kx; g.font = PHONG[f || 'dam'].replace('{}', s); g.save(); g.translate(cx, cy); g.scale(kx, 1); g.lineJoin = 'round'; if (t.bong && vien) { g.fillStyle = sangMau(t.nen) < .5 ? 'rgba(0,0,0,.55)' : 'rgba(60,40,40,.35)'; g.fillText(c, s * .05, s * .055); } if (t.vc && vien) { g.strokeStyle = t.vc; g.lineWidth = s * .13; g.strokeText(c, 0, 0); } g.fillStyle = m; g.fillText(c, 0, 0); g.restore(); };
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.textAlign = 'center'; g.textBaseline = 'middle'; const nen = t.nen || '#eeeeee'; if (nen !== 'khong') { g.fillStyle = nen; g.fillRect(x - 1, y - 1, w + 2, h + 2); }   // 'khong' : chữ rời, không nền
  if (t.nen2) { const G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, nen); G.addColorStop(1, t.nen2); g.fillStyle = G; g.fillRect(x, y, w, h); }
  if (t.led) { dat(t.chu, x + w / 2, y + h * .54, w * .94, h * .7, t.m || '#ff3a24', 'dam'); g.fillStyle = 'rgba(0,0,0,.55)'; const d = Math.max(2, h / 16); for (let i = 0; i < w; i += d) g.fillRect(x + i, y, d * .32, h); for (let j = 0; j < h; j += d) g.fillRect(x, y + j, w, d * .32); g.restore(); return; }
  if (t.khung) { const d = Math.max(2, h * .035); g.strokeStyle = t.khung; g.lineWidth = d; g.strokeRect(x + d * .8, y + d * .8, w - d * 1.6, h - d * 1.6); }
  let y0 = y + h * .04, y1 = y + h * .96; if (t.chan) { const c = h * .15; if (t.nc) { g.fillStyle = t.nc; g.fillRect(x, y + h - c - h * .02, w, c + h * .02); } dat(t.chan, x + w / 2, y + h - c * .5 - h * .015, w * .9, c * .68, t.mc || t.m, 'hep'); y1 = y + h - c - h * .03; }
  if (t.hinh && HINH[t.hinh]) { const H = y1 - y0, c = Math.min(H * .9, w * .32); g.save(); g.translate(x + w * .025, y0 + (H - c) / 2); g.scale(c / 100, c / 100); g.lineCap = g.lineJoin = 'round'; HINH[t.hinh](g); g.restore(); x += c + w * .03; w -= c + w * .04; }
  if (t.tu) { const c = t.chu.split(/\s+/), b = h * .94 / Math.max(c.length, 4); c.forEach((q, j) => dat(q, X + W / 2, y + h * .03 + b * (j + .5) + (h * .94 - b * c.length) / 2, W * .86, Math.min(b * .8, W * .62), t.m, 'hep')); }
  else if (t.doc) { const c = [...t.chu].filter(c => c !== '-'), b = h * .94 / Math.max(c.length, 5), s = Math.min(b * .92, W * .8); c.forEach((q, j) => { if (q !== ' ') dat(q, X + W / 2, y + h * .03 + b * (j + .55) + (h * .94 - b * c.length) / 2, W * .9, s, t.m, t.font); }); }
  else if (t.chu) { const H = y1 - y0, a = t.tren ? .22 : 0, e = t.phu ? .23 : 0, m = 1 - a - e, cx = x + w / 2; if (t.tren) dat(t.tren, cx, y0 + H * .13, w * .84, H * .17, t.mt || t.m, 'hep'); dat(t.chu, cx, y0 + H * (a + m * .53), w * (t.sat ? 1 : .92), Math.min(H * m * (t.sat ? 1.25 : .76), W * (t.to || .3)), t.m || '#c0282c', t.font, 1); if (t.phu) dat(t.phu, cx, y0 + H * (1 - e * .52), w * .9, H * .16, t.mt || t.m, 'hep'); }
  g.restore();
}
