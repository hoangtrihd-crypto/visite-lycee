// Thư viện của module dựng nhà : các kiểu bộ phận (tên tiếng Việt cho trang chọn) và hình vẽ của từng kiểu.
// Mỗi hình 256 × 256, đỏ = trộn màu chính → màu phụ, lục = sáng tối, lam = vết bẩn, alpha = chỗ trống. Vẽ bằng canvas ; các hình trong HINH_WAD được thay bằng tờ wad.webp (vữa, bê tông, cửa cuốn chụp thật Poly Haven CC0 + cửa của map CS 1.6, xem outils/thanh_pho/hinh_wad.py). Màu do thông số quyết định.
export const KIEU = {
  anh: { khong: 'Không dùng ảnh, vẽ', k_87: 'Kính, phim xanh (87)', k_94: 'Kính, cửa xếp vàng (94)', k_81: 'Kính trong (81)', k_85: 'Sắt vòm trắng (85)', k_100: 'Inox cũ (100)', k_104: 'Sắt xếp vàng nhạt (104)', k_110: 'Sắt xếp xám (110)', k_nau: 'Sắt xếp nâu', k_vang: 'Sắt xếp vàng', k_be: 'Sắt xếp be', k_xam: 'Sắt xếp xám', k_ri: 'Sắt xếp rỉ, rộng', k_xanhxam: 'Sắt xếp xanh xám', k_58: 'Sắt xếp nâu xám', k_18: 'Sắt xếp đỏ nâu', k_xanh: 'Sắt xếp xanh ngọc', k_la: 'Sắt xếp xanh lá', k_cu: 'Sắt xếp cũ', k_sat: 'Sắt xếp xanh lam', k_inox: 'Cửa inox', k_trang: 'Sắt trắng ô vuông', k_hoa: 'Gỗ kính, hoa sắt', k_do: 'Gỗ đỏ, kính', k_go2: 'Gỗ đỏ hai cánh', k_go1: 'Gỗ một cánh', k_goxanh: 'Gỗ, kính xanh', k_go3: 'Gỗ nâu, kính', k_go4: 'Gỗ sáng, mở hé', k_xamgo: 'Gỗ sơn xám', k_goden: 'Gỗ nâu tím', k_chopxanh: 'Chớp xanh lá', k_chopxam: 'Chớp xám 6 cánh', k_chopla: 'Chớp xanh đậm', k_so1: 'Cửa sổ gỗ', k_so2: 'Cửa sổ gỗ nâu', k_so3: 'Cửa sổ gỗ vòm', k_so4: 'Cửa sổ gỗ 6 ô', k_nhom: 'Kính khung xám', k_rem: 'Kính, rèm trắng', k_trangkinh: 'Cửa trắng, kính mờ', k_toi: 'Kính tối', k_cuonkinh: 'Kính, cuốn nửa chừng', k_cuon2: 'Tủ kính, cuốn nửa chừng', k_shop: 'Cửa hàng, kệ hai bên', k_aoquan: 'Cửa hàng quần áo', k_ke: 'Cửa hàng, kệ hàng', k_dogiadung: 'Cửa hàng gia dụng' },
  mat: { mat_63: 'Nhà 63', mat_81: 'Nhà 81', mat_83: 'Nhà 83', mat_85: 'Nhà 85', mat_100: 'Nhà 100', mat_104: 'Nhà 104', mat_108: 'Nhà 108', mat_110: 'Nhà 110' },
  lieu: { son: 'Sơn', gach_men: 'Gạch men', gach_hoa: 'Gạch hoa', gach: 'Gạch thẻ', da: 'Đá hoa cương', da_che: 'Đá chẻ', alu: 'Tấm alu', be_tong: 'Bê tông thô', ngoi: 'Ngói', go: 'Gỗ' },
  tang: { bc: 'Có ban công', kinh: 'Bịt kính', tuong: 'Tường phẳng' },
  hinh: { thang: 'Chữ nhật', vat: 'Vát góc', cong: 'Vòng cung', cong_giua: 'Lượn ở giữa', song: 'Hai múi', lech: 'Lệch một bên', phang: 'Kính phẳng' },
  lan_can: { tien: 'Con tiện cao', tien_lun: 'Con tiện bụng tròn', sat: 'Sắt song đứng', sat_hoa: 'Sắt uốn hoa', inox: 'Inox thanh ngang', ngang: 'Thanh ngang sơn', ngang_cong: 'Thanh ngang cong', kinh: 'Kính', cheo: 'Bê tông chữ X', be_tong: 'Bê tông kín', be_tong_hoa: 'Bê tông kín có gờ', be_tong_lo: 'Bê tông có lỗ', ban_lon: 'Bê tông khoét, song sắt', lc_xoan: 'Sắt hoa xoắn', lc_hoi: 'Sắt chữ hồi', lc_vong: 'Sắt vòng tròn đôi', lc_song: 'Sắt lượn sóng', lc_nhon: 'Sắt chữ V', lc_vong_la: 'Sắt vòng lớn', khong: 'Không có' },
  tay_vin: { be_tong: 'Bê tông', inox: 'Inox', go: 'Gỗ' },
  hoa_van: { thoi: 'Hình thoi', khung: 'Khung chỉ', tron: 'Vòng tròn', hoa: 'Bông hoa', o_vuong: 'Ô vuông', phao: 'Phào quanh cửa' },
  cua1: { keo: 'Cửa sắt xếp', cuon: 'Cửa cuốn', kinh: 'Cửa kính', sat: 'Cửa sắt pa nô', sat_hoa: 'Cửa sắt hoa', go: 'Cửa gỗ', go_kinh: 'Cửa gỗ kính', chop: 'Cửa chớp', go6: 'Cửa gỗ kính 6 cánh, ô kính trên', go_hoa: 'Cửa gỗ, ô hoa chữ hồi', nua_chop: 'Nửa kính nửa chớp', lach: 'Cửa gỗ, chớp hai bên', mo: 'Mở toang (cửa hàng)', vom: 'Cửa vòm', vom_kinh: 'Vòm lớn, kính ô nhỏ', vom_go: 'Vòm gỗ, kính nan quạt', vom3: 'Ba vòm', cong_chua: 'Cổng chùa', tuong: 'Không có cửa' },
  cua2: { go: 'Cửa gỗ', kinh: 'Cửa kính', go_kinh: 'Gỗ kính', chop: 'Cửa chớp', go6: 'Gỗ kính 6 cánh', go_hoa: 'Cửa gỗ, ô hoa chữ hồi', nua_chop: 'Nửa kính nửa chớp', vom: 'Cửa vòm', vom_kinh: 'Vòm lớn, kính ô nhỏ', vom_go: 'Vòm gỗ, kính nan quạt', cuaso: 'Cửa sổ', khong: 'Không có cửa' },
  thoang: { kinh: 'Ô kính', o_nho: 'Ô thoáng nhỏ', vat: 'Ô kính vát góc', vom: 'Ô vòm', hoa_sat: 'Hoa sắt', nan: 'Nan chớp', tam_giac: 'Tam giác' },
  mai_che: { bat: 'Bạt', ton: 'Tôn', nhua: 'Tôn nhựa', ngoi: 'Ngói', chop: 'Chóp ngói', chop_be_tong: 'Chóp bê tông', mu_tam_giac: 'Mũ tam giác', phang: 'Tấm bê tông ngang' },
  phong: { dam: 'Chữ đậm', manh: 'Chữ mảnh', co_chan: 'Chữ có chân', viet_tay: 'Chữ viết tay', tron: 'Chữ tròn' },
  rem: { soc: 'Bạt sọc', bat: 'Bạt trơn', vai: 'Rèm vải', tre: 'Mành tre', luoi: 'Lưới đen' },
  cay: { bui: 'Bụi lá', chau: 'Chậu cây', leo: 'Cây leo rủ', bong_giay: 'Hoa giấy', mai: 'Cây cảnh nhỏ', co: 'Chậu treo', cau_chau: 'Cau chậu', cau: 'Cau trước nhà', cay_pho: 'Cây vỉa hè' },
  cot: { cot_tron: 'Cột tròn', son: 'Cột vuông', gach_hoa: 'Cột ốp gạch hoa' },
  mai: { bang: 'Mái bằng', ton: 'Mái tôn', fibro: 'Mái fibrô', ngoi: 'Mái ngói dốc', chop: 'Chóp tam giác', chop_nho: 'Chóp nhỏ', tum: 'Có tum', san: 'Sân thượng', san_mai: 'Sân thượng có lan can', gian: 'Giàn cây', chua: 'Mái chùa' },
  ben: { trai: 'Trái', giua: 'Giữa', phai: 'Phải' },
};
const S = 256, c255 = v => Math.max(0, Math.min(255, Math.round(v)));
let g, hat = 1; const rnd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
const mau = (s, tr = 0, a = 1) => `rgba(${c255(tr * 255)},${c255(s * 204)},0,${a})`;
const R = (x, y, w, h, s, tr) => { g.fillStyle = mau(s, tr); g.fillRect(x, y, w, h); };
const N = (s, tr, w) => { g.strokeStyle = mau(s, tr); g.lineWidth = w; };
const D = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const cung = (x, y, r, a, b) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const tron = (x, y, rx, ry, s, tr) => { g.fillStyle = mau(s, tr); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const xoa = f => { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); };
const nhieu = (n, k, w = 5, h = 5) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,${rnd() < .5 ? 0 : 204},0,${k * rnd()})`; g.fillRect(rnd() * S - 4, rnd() * S - 4, w * (.4 + rnd()), h * (.4 + rnd())); } };
const la = (n, tr = 0) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 108, x = 128 + Math.cos(a) * r, y = 132 + Math.sin(a) * r * .92; g.save(); g.translate(x, y); g.rotate(rnd() * 6.3); tron(0, 0, 13 + rnd() * 9, 6 + rnd() * 4, .5 + .5 * rnd() + (128 - y) / 700, rnd() < tr ? 1 : 0); g.restore(); } };
const song = (y0, y1, n, w, s) => { for (let i = 0; i < n; i++) { const x = (i + .5) * S / n; R(x - w / 2, y0, w, y1 - y0, s); R(x + w / 6, y0, w / 3, y1 - y0, s * .75); } };
// bốn cánh, mỗi cánh rộng 64 : cửa hẹp hơn thì lấy ít cánh hơn
const canh = f => { for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 64, 0); f(i); R(0, 0, 1.5, S, .45); R(62.5, 0, 1.5, S, .55); g.restore(); } };
const kinh = (x, y, w, h) => { R(x, y, w, h, .8, 1); g.fillStyle = mau(1.15, 1, .5); g.beginPath(); g.moveTo(x, y + h * .5); g.lineTo(x + w, y + h * .1); g.lineTo(x + w, y + h * .32); g.lineTo(x, y + h * .75); g.fill(); };
const tienCon = (n, day) => { for (let i = 0; i < n; i++) { const x = (i + .5) * S / n, b = S / n; for (const [d, s] of [[1, .72], [.62, 1.02], [.25, 1.12]]) { g.fillStyle = mau(s); g.beginPath(); const P = [[.24, 0], [.24, .07], [.12, .1], [.13, .2], [day * .7, .34], [day, .5], [day * .75, .66], [.13, .82], [.12, .9], [.24, .93], [.24, 1]]; P.forEach(([r, y], j) => g[j ? 'lineTo' : 'moveTo'](x - (.5 - .5 * d) * b * .1 - r * b * d, y * S)); [...P].reverse().forEach(([r, y]) => g.lineTo(x + r * b * d - (1 - d) * b * .12, y * S)); g.fill(); } } };
const khungSat = X => { R(0, 0, S, 13, 1.05); R(0, 13, S, 4, .6); R(0, 236, S, 12, .95); R(0, 248, S, 4, .6); for (const x of X) { R(x, 0, 10, S, 1); R(x + 7, 0, 3, S, .65); } };
const xoan = (x, y, k, l) => { N(1, 0, 9); g.beginPath(); for (let a = 0; a < 9.4; a += .15) g.lineTo(x + k * Math.cos(a) * (6 + a * 4), y + l * Math.sin(a) * (6 + a * 3.6)); g.stroke(); };
// [tên, bề rộng thật (m) của một hình, chiều cao thật] ; 0 = kéo vừa khít ô cửa
export const HINH = {
  tron: [2.4, 2.4, () => { R(0, 0, S, S, 1); nhieu(60, .035, 60, 40); }],
  gach_men: [1.6, 1.2, () => { R(0, 0, S, S, 1); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = mau(.94 + rnd() * .1); g.fillRect(i * 64 + 1.5 + (j & 1) * 0, j * 64 + 1.5, 61, 61); } N(.72, 0, 2.5); for (let i = 0; i < 5; i++) { D([i * 64, 0], [i * 64, S]); D([0, i * 64], [S, i * 64]); } }],
  gach_hoa: [.4, .8, () => { R(0, 0, S, S, 1); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const x = i * 128 + 64, y = j * 64 + 32; N(.8, 1, 9); cung(x, y, 24, 0, 7); tron(x, y, 10, 8, 1, 1); for (const [a, b] of [[-64, -32], [64, -32], [-64, 32], [64, 32]]) tron(x + a, y + b, 18, 14, .85, 1); } }],
  gach: [1, .66, () => { R(0, 0, S, S, .72); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { g.fillStyle = mau(.85 + rnd() * .25); g.fillRect(i * 64 + (j & 1) * 32 + 2, j * 32 + 2, 60, 28); } }],
  da: [1.2, 1.2, () => { R(0, 0, S, S, .95); nhieu(1500, .3, 7, 5); for (let i = 0; i < 7; i++) { N(1.2, .25, 2); g.beginPath(); let y = rnd() * S; g.moveTo(0, y); for (let x = 32; x <= S; x += 32) g.lineTo(x, y += (rnd() - .5) * 50); g.stroke(); } R(0, 0, S, 2, .6); R(0, 0, 2, S, .6); }],
  da_che: [1, 1, () => { R(0, 0, S, S, .6); for (let j = 0; j < 8; j++) { let x = -rnd() * 40; while (x < S) { const w = 40 + rnd() * 60; g.fillStyle = mau(.75 + rnd() * .4); g.fillRect(x + 2, j * 32 + 2, w - 3, 28); g.fillStyle = mau(1.2, 0, .4); g.fillRect(x + 2, j * 32 + 2, w - 3, 5); x += w; } } nhieu(500, .18, 6, 3); }],
  alu: [1.25, 2.5, () => { g.fillStyle = (() => { const k = g.createLinearGradient(0, 0, S, S); k.addColorStop(0, mau(1.08)); k.addColorStop(1, mau(.92)); return k; })(); g.fillRect(0, 0, S, S); R(0, 0, 3, S, .45); R(0, 0, S, 2, .6); }],
  be_tong: [6, 6, () => { R(0, 0, S, S, .95); nhieu(120, .045, 60, 40); for (let i = 0; i < 40; i++) { const x = rnd() * S, k = g.createLinearGradient(0, 0, 0, 90 + rnd() * 160); k.addColorStop(0, 'rgba(0,60,0,0)'); k.addColorStop(.25, 'rgba(0,60,0,.14)'); k.addColorStop(1, 'rgba(0,50,0,0)'); g.fillStyle = k; g.fillRect(x, 0, 2 + rnd() * 16, S); } }],
  go: [.6, 1.2, () => { R(0, 0, S, S, .95); for (let i = 0; i < 90; i++) { N(.7 + rnd() * .5, 0, 1 + rnd() * 2); const x = rnd() * S; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 14, 90, x - rnd() * 14, 170, x, S); g.stroke(); } }],
  ngoi: [1.2, 1.2, () => { R(0, 0, S, S, .8); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const s = .8 + rnd() * .3; R(i * 32 + 1, j * 32, 30, 32, s); R(i * 32 + 6, j * 32, 8, 32, s * 1.15); R(i * 32, j * 32 + 26, 32, 6, .45); R(i * 32, j * 32, 3, 32, .55); } }],
  ton: [1, 2, () => { for (let i = 0; i < 8; i++) { R(i * 32, 0, 32, S, .95); R(i * 32, 0, 6, S, 1.15); R(i * 32 + 6, 0, 5, S, .62); } nhieu(40, .1, 20, 60); }],
  fibro: [1, 1.4, () => { for (let i = 0; i < 8; i++) { R(i * 32, 0, 32, S, .9); R(i * 32 + 4, 0, 10, S, 1.05); R(i * 32 + 22, 0, 8, S, .55); } nhieu(600, .3, 12, 10); R(0, 0, S, 6, .4); }],
  cuon: [3.4, 3, () => { for (let j = 0; j < 16; j++) { R(0, j * 16, S, 16, 1); R(0, j * 16, S, 3, 1.14); R(0, j * 16 + 12, S, 4, .66); } }],
  soc: [.8, 2, () => { for (let i = 0; i < 4; i++) { R(i * 64, 0, 34, S, 1); R(i * 64 + 34, 0, 30, S, 1, 1); R(i * 64 + 44, 0, 4, S, 1); } nhieu(25, .08, 60, 50); }],
  bat: [2, 2, () => { R(0, 0, S, S, 1); nhieu(70, .09, 70, 26); }],
  vai: [.9, 2.4, () => { for (let x = 0; x < S; x++) R(x, 0, 1.5, S, .82 + .24 * Math.sin(x / S * 6.283 * 4 + Math.sin(x / S * 6.283) * 1.4)); }],
  tre: [1.4, 1, () => { for (let j = 0; j < 32; j++) { R(0, j * 8, S, 8, .8 + rnd() * .3); R(0, j * 8 + 6, S, 2, .5); } for (const x of [40, 128, 216]) R(x, 0, 3, S, .55); }],
  luoi: [1, 1, () => { N(.9, 0, 7); for (let i = 0; i <= 8; i++) { D([i * 32, 0], [i * 32, S]); D([0, i * 32], [S, i * 32]); } }],
  luoi_che: [1, 1, () => { R(0, 0, S, S, .9); nhieu(700, .25, 12, 3); }],
  // lan can : trong suốt ở chỗ trống
  tien: [.72, 0, () => tienCon(4, .3)], tien_lun: [.96, 0, () => tienCon(4, .44)],
  sat: [1, 0, () => { song(0, S, 9, 8, 1); R(0, 0, S, 12, 1); R(0, 226, S, 10, .9); }],
  sat_hoa: [1, 0, () => { R(0, 0, S, 12, 1.05); R(0, 226, S, 11, .9); song(0, 236, 4, 9, 1); N(1, 0, 8); for (let i = 0; i < 4; i++) { const x = i * 64; cung(x, 70, 21, 0, 7); cung(x, 176, 27, 0, 7); cung(x, 118, 10, 0, 7); } for (let i = 0; i < 4; i++) { cung(256, 70, 21, 0, 7); cung(256, 176, 27, 0, 7); } }],
  inox: [1.5, 0, () => { for (const y of [0, 66, 124, 182]) { R(0, y, S, y ? 13 : 20, 1.05); R(0, y + (y ? 9 : 14), S, 5, .6); } R(0, 0, 14, S, .95); R(9, 0, 5, S, .6); }],
  ngang: [1.6, 0, () => { for (const y of [0, 62, 124, 186]) { R(0, y, S, 26, 1); R(0, y + 20, S, 6, .7); } R(0, 0, 20, S, .95); }],
  ngang_cong: [1.6, 0, () => { N(1, 0, 14); for (const y of [30, 90, 150, 210]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(128, y - 44, 256, y); g.stroke(); } R(0, 0, 14, S, 1); }],
  kinh: [1.2, 0, () => { R(0, 0, S, S, 1.02); R(0, 0, S, 14, .75, 1); R(0, 0, 8, S, .7, 1); g.fillStyle = mau(1.2, 0, .6); g.beginPath(); g.moveTo(40, S); g.lineTo(150, 14); g.lineTo(190, 14); g.lineTo(80, S); g.fill(); }],
  cheo: [1.1, 0, () => { R(0, 0, S, 26, 1); R(0, 232, S, 24, .9); N(1, 0, 22); for (const i of [0, 1]) { D([i * 128, 14], [i * 128 + 128, 242]); D([i * 128 + 128, 14], [i * 128, 242]); } R(0, 0, 12, S, .95); }],
  be_tong_hoa: [1.4, 0, () => { R(0, 0, S, S, 1); N(.68, 0, 7); g.strokeRect(28, 48, 200, 158); N(1.12, 0, 4); g.strokeRect(34, 54, 200, 158); R(0, 0, S, 14, 1.1); R(0, 14, S, 6, .6); }],
  be_tong_lo: [1.4, 0, () => { R(0, 0, S, S, 1); xoa(() => { for (const x of [24, 144]) g.fillRect(x, 92, 88, 70); }); R(24, 92, 88, 7, .6); R(144, 92, 88, 7, .6); }],
  ban_lon: [2.2, 0, () => { R(0, 0, S, S, 1); N(.7, 0, 5); g.strokeRect(8, 40, 26, 150); g.strokeRect(222, 40, 26, 150); xoa(() => { g.beginPath(); g.moveTo(48, 0); g.lineTo(208, 0); g.quadraticCurveTo(200, 150, 128, 152); g.quadraticCurveTo(56, 150, 48, 0); g.fill(); }); for (const y of [2, 50, 96]) R(40, y, 176, 12, .85, 1); }],
  lam: [1, .5, () => { for (const y of [0, 128]) { R(0, y, S, 44, 1); R(0, y + 34, S, 10, .6); } R(0, 0, 18, S, .95); R(238, 0, 18, S, .85); }],
  // cửa : màu chính = khung, màu phụ = kính hoặc bóng tối bên trong
  keo: [0, 0, () => { R(0, 0, S, S, .42, 1); N(1, 0, 3); for (let i = -8; i < 24; i++) { D([i * 12, 0], [i * 12 + 144, S]); D([i * 12 + 144, 0], [i * 12, S]); } for (let i = 0; i <= 16; i++) { R(i * 16 - 2, 0, 4, S, 1.05); R(i * 16 + 1, 0, 2, S, .6); } R(124, 0, 8, S, 1.1); R(0, 0, S, 7, .9); tron(128, 140, 11, 9, 1.1); }],
  cua_kinh: [0, 0, () => canh(() => { R(0, 0, 64, S, 1); kinh(4, 6, 56, 242); R(52, 110, 4, 60, 1.3); })],
  cua_go: [0, 0, () => canh(() => { R(0, 0, 64, S, 1); for (const [y, h] of [[14, 84], [108, 46], [166, 76]]) { R(9, y, 46, h, .7); R(12, y + 4, 42, h - 5, 1.08); R(18, y + 11, 30, h - 20, .92); } })],
  cua_go_kinh: [0, 0, () => canh(() => { R(0, 0, 64, S, 1); kinh(11, 14, 42, 146); N(1, 0, 4); for (const y of [62, 110]) D([11, y], [53, y]); R(9, 174, 46, 66, .7); R(12, 178, 42, 60, 1.08); })],
  cua_sat: [0, 0, () => canh(() => { R(0, 0, 64, S, .45, 1); R(0, 0, 64, 9, 1); R(0, 0, 6, S, 1); R(58, 0, 6, S, 1); for (let i = 1; i < 7; i++) { R(6 + i * 7.4, 0, 3.4, 172, 1); } R(6, 24, 52, 5, 1); R(6, 86, 52, 6, 1); R(6, 168, 52, 88, .95); R(12, 180, 40, 64, 1.1); R(12, 240, 40, 4, .6); })],
  cua_sat_hoa: [0, 0, () => canh(() => { R(0, 0, 64, S, .42, 1); R(0, 0, 64, 8, 1); R(0, 0, 5, S, 1); R(59, 0, 5, S, 1); R(0, 200, 64, 7, 1); R(0, 248, 64, 8, 1); N(1, 0, 4); g.beginPath(); g.moveTo(14, 200); g.lineTo(14, 46); g.arc(32, 46, 18, Math.PI, 0); g.lineTo(50, 200); g.stroke(); D([32, 30], [32, 200]); cung(32, 100, 12, 0, 7); cung(32, 146, 9, 0, 7); for (const x of [16, 32, 48]) D([x, 206], [x, 250]); })],
  cua_chop: [0, 0, () => canh(() => { R(0, 0, 64, S, 1); for (const [y, n] of [[10, 13], [134, 13]]) for (let j = 0; j < n; j++) { R(8, y + j * 8.6, 48, 6, 1.08); R(8, y + j * 8.6 + 5.6, 48, 3, .45); } })],
  cua_vom: [0, 0, () => { for (const i of [0, 1]) { g.save(); g.translate(i * 128, 0); R(0, 0, 128, S, 1); kinh(12, 80, 48, 90); kinh(68, 80, 48, 90); N(1, 0, 4); for (const y of [108, 138]) D([12, y], [116, y]); kinh(12, 16, 104, 56); D([64, 8], [64, 74]); D([64, 74], [20, 24]); D([64, 74], [108, 24]); for (const x of [12, 68]) { R(x, 182, 48, 62, .7); R(x + 4, 186, 42, 56, 1.08); } xoa(() => { g.beginPath(); g.rect(0, 0, 128, 66); g.moveTo(1, 66); g.ellipse(64, 66, 63, 64, 0, Math.PI, Math.PI * 2); g.lineTo(1, 66); g.fill('evenodd'); }); g.restore(); } }],
  o_kinh: [0, 0, () => { R(0, 0, S, S, 1); kinh(10, 18, 236, 220); }],
  kinh_o: [1.5, 1.3, () => { R(0, 0, S, S, 1); for (const x of [0, 128]) { kinh(x + 6, 8, 116, 170); kinh(x + 6, 188, 116, 62); } }],
  hoa_sat: [0, 0, () => { R(0, 0, S, S, .4, 1); N(1, 0, 7); g.strokeRect(4, 4, 248, 248); for (const r of [50, 100, 150, 200, 250]) cung(128, 254, r, Math.PI, 0); for (let a = 1; a < 6; a++) D([128, 254], [128 + Math.cos(a * .523) * 260, 254 - Math.sin(a * .523) * 260]); }],
  nan: [0, 0, () => { for (let j = 0; j < 8; j++) { R(0, j * 32, S, 32, 1); R(0, j * 32 + 20, S, 12, .4); } }],
  dieu_hoa: [0, 0, () => { R(0, 0, S, S, 1.05); tron(92, 128, 82, 98, .3); N(.9, 0, 5); for (const r of [24, 48, 72]) { g.beginPath(); g.ellipse(92, 128, r, r * 1.2, 0, 0, 7); g.stroke(); } D([92, 20], [92, 236]); D([8, 128], [176, 128]); for (let i = 0; i < 9; i++) R(196, 36 + i * 22, 48, 7, .7); N(.7, 0, 6); g.strokeRect(2, 2, 252, 252); }],
  ke_hang: [2.4, 2.2, () => { R(0, 0, S, S, .5); for (let j = 0; j < 4; j++) { let x = 3; const y = j * 64 + 58; while (x < 246) { const w = 14 + rnd() * 26, h = 22 + rnd() * 28, t = rnd(), k = .7 + rnd() * .45; if (t < .3) tron(x + w / 2, y - h / 2, w / 2, h / 2, k, rnd()); else { R(x, y - h, w - 3, h, k, rnd()); R(x + 2, y - h * .6, w - 7, h * .25, 1.15, 0); } x += w; } R(0, y, S, 6, .95); } }],
  // cửa cả bộ, hình thật ở wad.webp ; vẽ tạm trong lúc chờ tải
  cua_go6: [0, 0, () => HINH.cua_go_kinh[2]()], cua_go_hoa: [0, 0, () => HINH.cua_go_kinh[2]()], cua_nua_chop: [0, 0, () => HINH.cua_chop[2]()], cua_lach: [0, 0, () => HINH.cua_go[2]()], cua_vom_kinh: [0, 0, () => HINH.cua_go_kinh[2]()], cua_vom_go: [0, 0, () => HINH.cua_go[2]()],
  // lan can sắt theo họa tiết của garde_corps.wad
  lc_xoan: [1, 0, () => { khungSat([0]); for (const [x, y, k, l] of [[74, 82, 1, 1], [182, 82, -1, 1], [74, 176, 1, -1], [182, 176, -1, -1]]) xoan(x, y, k, l); N(1, 0, 8); D([128, 12], [128, 240]); tron(128, 128, 15, 15, 1.05); }],
  lc_hoi: [.85, 0, () => { khungSat([]); N(1, 0, 13); D([0, 128], [40, 128], [40, 46], [214, 46], [214, 206], [84, 206], [84, 92], [168, 92], [168, 160], [124, 160]); D([214, 128], [256, 128]); }],
  lc_vong: [.8, 0, () => { khungSat([0, 128]); N(1, 0, 9); for (const x of [64, 192]) for (const y of [76, 178]) cung(x, y, 44, 0, 7); }],
  lc_song: [1.6, 0, () => { khungSat([0, 128]); for (const d of [84, 164]) for (const [w, s, o] of [[13, 1, 0], [4, 1.15, -3]]) { N(s, 0, w); g.beginPath(); for (let x = -4; x <= 260; x += 4) g.lineTo(x, d + o + 26 * Math.sin(x / S * 6.283)); g.stroke(); } }],
  lc_nhon: [1.1, 0, () => { khungSat([0, 128]); N(1, 0, 8); for (const x of [0, 128]) { D([x, 40], [x + 64, 186], [x + 128, 40]); cung(x + 64, 40, 28, 0, Math.PI); } }],
  lc_vong_la: [1, 0, () => { khungSat([0, 34]); N(1, 0, 10); cung(145, 112, 70, 0, 7); N(1, 0, 7); cung(145, 112, 54, 0, 7); for (const [x, a] of [[74, -1.4], [216, 1.75]]) cung(x, 206, 27, a, a + 3.1); }],
  // hoa văn dán lên mặt ban công
  tt_thoi: [0, 0, () => { N(1, 0, 9); for (const x of [58, 128, 198]) D([x - 54, 128], [x, 70], [x + 54, 128], [x, 186], [x - 54, 128]); }],
  tt_khung: [0, 0, () => { N(1, 0, 8); D([26, 60], [40, 36], [216, 36], [230, 60], [244, 66], [244, 190], [230, 196], [216, 220], [40, 220], [26, 196], [12, 190], [12, 66], [26, 60]); }],
  tt_tron: [0, 0, () => { N(1, 0, 14); for (const x of [44, 212]) { g.beginPath(); g.ellipse(x, 128, 24, 86, 0, 0, 7); g.stroke(); } g.beginPath(); g.ellipse(128, 128, 34, 108, 0, 0, 7); g.stroke(); }],
  tt_hoa: [0, 0, () => { for (const x of [34, 128, 222]) { for (let i = 0; i < 6; i++) tron(x + Math.cos(i * 1.047) * 15, 128 + Math.sin(i * 1.047) * 50, 9, 34, 1); tron(x, 128, 6, 22, .7); } }],
  tt_o_vuong: [0, 0, () => { for (const [x, y] of [[214, 60], [190, 128], [226, 176]]) R(x, y, 18, 50, .3); }],
  tt_phao: [0, 0, () => { N(1.1, 0, 20); g.beginPath(); g.moveTo(14, 256); g.lineTo(14, 96); g.ellipse(128, 96, 114, 84, 0, Math.PI, 0); g.lineTo(242, 256); g.stroke(); R(108, 0, 40, 40, 1.1); }],
  vom: [0, 0, () => { R(0, 0, S, S, 1); xoa(() => { g.beginPath(); g.ellipse(128, 256, 116, 214, 0, 0, 7); g.fill(); }); N(.8, 0, 6); g.beginPath(); g.ellipse(128, 256, 119, 218, 0, 0, 7); g.stroke(); }],
  // cây
  la: [0, 0, () => la(330)], la_hoa: [0, 0, () => la(330, .45)],
  cau: [0, 0, () => { for (let i = 0; i < 15; i++) { const a = Math.PI * (.02 + .96 * i / 14), L = 105 + rnd() * 20; for (let t = .12; t < 1; t += .05) { const x = 128 + Math.cos(a) * L * t, y = 200 - Math.sin(a) * L * 1.7 * t + 95 * t * t; for (const k of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(-a + k * 1.1 + t); tron(12, 0, 17 * (1.1 - t * .5), 3, .6 + rnd() * .5); g.restore(); } } } R(122, 190, 12, 66, .6); }],
};
// các ô phải điền, để trang chọn thông số tự vẽ ra : [khóa, tên, kiểu, …] ; kiểu : so (nhỏ nhất, lớn nhất, bước, mặc định), mau, chon / ds (tên trong KIEU), lm (vật liệu + màu), bat, chu
const M = (k = 'm', t = 'Màu') => [k, t, 'mau'], CHU = [['chu', 'Chữ', 'chu'], ['phu', 'Dòng phụ', 'chu'], M('nen', 'Màu nền'), M('m', 'Màu chữ'), ['font', 'Phông chữ', 'chon', 'phong']];
export const O_NHA = [['mau', 'Màu tường', 'mau'], ['hong', 'Màu tường bên hông', 'mau'], ['trong', 'Màu tường trong ban công', 'mau']];
export const O_TREM = [['anh', 'Ảnh cả mặt tiền tầng trệt', 'chon', 'mat'], ['cao', 'Chiều cao (m)', 'so', 2.8, 6, .05, 4.4], ['bac', 'Số bậc vào nhà (mỗi bậc 16 cm)', 'so', 0, 6, 1, 1], ['lui', 'Lùi vào, có sân trước (m)', 'so', 0, 5, .1, 0], ['op', 'Tường hai bên cửa', 'lm'], ['tru', 'Trụ hai bên', 'lm'],
  ['cua', 'Cửa chính', 'nhom', [['k', 'Loại cửa', 'chon', 'cua1'], M(), ['anh', 'Ảnh thật (để trống : tự chọn)', 'chon', 'anh'], ['mo', 'Đang mở bao nhiêu', 'so', 0, 1, .05, 0], ['r', 'Bề rộng so với nhà', 'so', .2, 1, .05, 1], ['v', 'Vị trí', 'chon', 'ben']], { k: 'cuon', m: '#a09a90' }],
  ['cuaphu', 'Cửa phụ', 'nhom', [['k', 'Loại', 'chon', 'cua2'], M(), ['v', 'Bên', 'chon', 'ben'], ['cs', 'Là cửa sổ', 'bat']], { k: 'go', m: '#6b3a24', v: 'phai' }],
  ['thoang', 'Ô lấy sáng trên cửa', 'nhom', [['k', 'Kiểu', 'chon', 'thoang'], ['o', 'Số ô', 'so', 1, 8, 1, 1], M()], { o: 2, m: '#5a3a2c' }],
  ['mai', 'Mái che', 'nhom', [['k', 'Loại', 'chon', 'mai_che'], M(), M('m2', 'Màu thứ hai'), ['soc', 'Bạt sọc', 'bat'], ['ra', 'Đua ra (m)', 'so', .3, 3, .1, 1.2], ['chu', 'Chữ trên bạt', 'chu'], M('cm', 'Màu chữ')], { k: 'bat', m: '#2a68c0', m2: '#f0f2ee', ra: 1.3 }],
  ['bien', 'Biển hiệu', 'nhom', [...CHU, ['cao', 'Cao (m)', 'so', .3, 1.6, .05, .7]], { chu: 'TẠP HÓA', nen: '#f2d21c', m: '#c0282c', font: 'dam' }],
  ['cong', 'Cổng và tường rào (khi nhà lùi vào)', 'nhom_cong'], ['dh', 'Điều hòa', 'ds', 'ben'], ['cay', 'Cây trước nhà', 'ds', 'cay'], ['hang', 'Bày hàng ra vỉa hè', 'bat']];
export const O_TANG = [['k', 'Kiểu tầng', 'chon', 'tang'], ['h', 'Hình ban công', 'chon', 'hinh'], ['ra', 'Đua ra (m)', 'so', 0, 2, .05, 1], ['vien', 'Viền sàn', 'lm'], ['vd', 'Viền sàn dày (m)', 'so', .05, 1, .05, .28], ['lc', 'Lan can', 'chon', 'lan_can'], ['lm', 'Màu lan can', 'mau'], ['tay', 'Thanh trên lan can', 'tay'],
  ['tt', 'Trang trí trước mặt', 'chon', 'hoa_van'], ['tru', 'Trụ hai đầu lan can', 'bat'], ['trum', 'Màu trụ', 'mau'], ['cot', 'Cột đỡ hai bên', 'lm'], ['vom', 'Vòm giữa hai cột', 'bat'], ['am', 'Trần ban công hạ thấp trang trí', 'bat'],
  ['bon', 'Bồn hoa', 'nhom', [['v', 'Bên', 'chon', 'ben'], M(), ['l', 'Vật liệu', 'chon', 'lieu']], { v: 'phai', m: '#c4553a', l: 'gach' }], ['lam', 'Lam chắn nắng', 'nhom', [['v', 'Bên', 'chon', 'ben'], M()], { v: 'trai', m: '#eceeee' }],
  ['tuong', 'Tường mặt tiền', 'lm'], ['cua', 'Cửa', 'nhom', [['k', 'Loại cửa', 'chon', 'cua2'], ['anh', 'Ảnh thật (để trống : tự chọn)', 'chon', 'anh'], ['n', 'Số cánh', 'so', 1, 4, 1, 2], M(), ['v', 'Vị trí', 'chon', 'ben'], ['cs', 'Là cửa sổ', 'bat']], { k: 'go', n: 2, m: '#6b3a24' }], ['thoang', 'Ô lấy sáng trên cửa', 'bat'],
  M('m', 'Màu khung kính (tầng bịt kính)'), M('kinhm', 'Màu kính'), ['rem', 'Rèm, bạt che', 'nhom', [['k', 'Loại', 'chon', 'rem'], M(), M('m2', 'Màu thứ hai'), ['cao', 'Thả xuống', 'so', .1, 1, .05, .5]], { k: 'soc', m: '#3f6fb8', m2: '#dfe6f0' }],
  ['bien', 'Biển hiệu', 'nhom', [...CHU, ['cao', 'Cao (m)', 'so', .3, 3, .1, .85]], { chu: 'LÀM ĐẸP', nen: '#ecc850', m: '#d03038', font: 'dam' }], ['dh', 'Điều hòa', 'ds', 'ben'], ['cay', 'Cây', 'ds', 'cay'], ['den', 'Đèn cạnh cửa', 'bat'], ['luoi', 'Lưới sắt bảo vệ', 'bat']];
export const O_MAI = [['k', 'Loại mái', 'chon', 'mai'], M(), ['ra', 'Đua ra trước (m)', 'so', 0, 2, .1, 0], M('vien', 'Màu viền mái'), ['lc', 'Lan can sân thượng', 'chon', 'lan_can'], M('lm', 'Màu lan can'), ['ton', 'Mái tôn che sân thượng', 'mau'], ['cay', 'Cây', 'ds', 'cay']];
export const LOP = Object.keys(HINH), SO_LOP = Object.fromEntries(LOP.map((k, i) => [k, i]));
export function veHinh() {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; g = cv.getContext('2d', { willReadFrequently: true }); const ra = new Uint8Array(S * S * 4 * LOP.length); hat = 1;
  LOP.forEach((k, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, S, S); g.lineCap = 'butt'; HINH[k][2](); const d = g.getImageData(0, 0, S, S).data; for (let j = 0; j < d.length; j += 4) if (d[j + 3] < 8) d[j + 1] = 170; for (let y = 0; y < S; y++) ra.set(d.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), (i * S + y) * S * 4); });
  return { data: ra, S, n: LOP.length };
}
// các ô của wad.webp, đúng thứ tự của hinh_wad.py ; vết bẩn của vữa rắc thêm nhẹ lên các lớp ở BAN
export const HINH_WAD = ['tron', 'be_tong', 'cuon', 'cua_go', 'cua_go_kinh', 'cua_chop', 'cua_go6', 'cua_vom_kinh', 'cua_vom_go', 'cua_go_hoa', 'cua_nua_chop', 'cua_lach'];
const BAN = { tien: 1, tien_lun: 1, cheo: 1, be_tong_hoa: 1, be_tong_lo: 1, ban_lon: 1, ngoi: 1.4, fibro: 1.6, ton: .8, gach: .8, gach_men: .5, bat: .5, soc: .5 };
export function thayWad(ra, anh) {
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S; const c = cv.getContext('2d', { willReadFrequently: true });
  HINH_WAD.forEach((k, i) => { c.clearRect(0, 0, S, S); c.drawImage(anh, i * S, 0, S, S, 0, 0, S, S); const d = c.getImageData(0, 0, S, S).data; for (let j = 0; j < d.length; j += 4) if (d[j + 3] < 8) { d[j] = d[j + 2] = 0; d[j + 1] = 170; } for (let y = 0; y < S; y++) ra.set(d.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), (SO_LOP[k] * S + y) * S * 4); });
  const v = SO_LOP.tron * S * S * 4; for (const k in BAN) { const o = SO_LOP[k] * S * S * 4; for (let j = 2; j < S * S * 4; j += 4) ra[o + j] = Math.min(255, ra[v + j] * BAN[k]); }
}
export const PHONG = { dam: '900 {}px "Arial Black",Arial,sans-serif', manh: '400 {}px Arial,sans-serif', co_chan: '700 {}px Georgia,"Times New Roman",serif', viet_tay: 'italic 700 {}px "Segoe Script","Brush Script MT",Georgia,serif', tron: '700 {}px "Trebuchet MS",Verdana,sans-serif' };
