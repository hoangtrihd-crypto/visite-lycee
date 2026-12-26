// Bàn ghế, bục giảng, bảng cho mọi phòng học của tòa 3 tầng phía bắc (anh LE, 26/12), trừ phòng cũ ở tầng 3 (ban_hoc.js, đã có sẵn)
// Bảy phòng tầng 2 thay cho khu đang sửa (tang2.js) đứng cuối danh sách : số bàn, số bảng của các phòng khác không đổi.
// Chỉ có dữ liệu : game.js lấy khối va chạm, ban_hoc.js dựng hình, ghe_da.js cho viết lên bảng.
// Mọi phòng cùng hướng : bảng ở tường đông, cửa sổ phía bắc bên trái học sinh, cửa ra vào phía nam gần bảng. Đơn vị Hammer, Z lên trên.
const XP = [[-1272, -1088], [-1080, -896], [-888, -700], [-692, -448], [-440, -192], [-184, 64], [72, 312], [456, 700], [708, 888]];   // tường tây, tường đông
const YB = [1403, 1351.5, 1251];                                  // hai bàn liền nhau phía bắc, lối đi, một bàn phía nam (như phòng cũ)
export const BUC = [[57, 1360, 1432], [41, 1248, 1360]], CAO_BUC = 8;   // bục giảng hình chữ L : sâu từ tường đông, y0, y1
export const SANG_LOP = [0, 88, 85, 80];                          // lightmap trong các phòng này gần như đều : nắng trực tiếp, rồi ánh sáng tán xạ (sRGB)

export const LOP = [];
for (const [tang, san, ds] of [[1, 64, [0, 1, 2, 3, 4, 5, 6, 7, 8]], [2, 208, [7, 8]], [3, 352, [0, 1, 2, 3, 4, 5, 7, 8]], [2, 208, [0, 1, 2, 3, 4, 5, 6]]]) for (const k of ds) {
  const x0 = XP[k][0], x1 = tang === 3 && k === 8 ? 960 : XP[k][1], i = LOP.length;
  const [dau, buoc] = x1 - x0 < 200 ? [83, 36] : [100, 38], hang = Math.floor((x1 - x0 - dau - 25) / buoc) + 1;   // phòng ngắn : 3 hàng, phòng dài : 4 hàng
  const nut = 'b' + (13 + i), ban = [];                           // luật Firebase chỉ nhận b0…b99 : mỗi phòng một nút, khóa của nét kết thúc bằng chữ của bàn
  for (let h = 0; h < hang; h++) for (const y of YB) { const c = String.fromCharCode(97 + ban.length); ban.push({ id: nut + c, nut, duoi: c, x: x1 - dau - buoc * h, y, san }); }
  const gv = { x: x1 - 39.5, y: 1396, san: san + CAO_BUC }, bx0 = ban.at(-1).x - 24, bx1 = ban[0].x + 9, zb = san + CAO_BUC;
  LOP.push({ ten: `tầng ${tang}, phòng ${k + 1}`, tang, x0, x1, san, ban, gv, bang: { id: 'ghe' + (30 + i), x: x1, y: 1304.5, z: san + 68, w: 111, h: 54 },
    khoi: [...BUC.map(([a, b, c]) => [x1 - a, b, san, x1, c, zb]), [bx0, 1325, san, bx1, 1430, san + 30], [bx0, 1225, san, bx1, 1277.5, san + 30],
      [gv.x - 13, 1371, zb, gv.x + 13, 1421, zb + 30], [gv.x + 13, 1387, zb, x1 - 8, 1405, zb + 30]] });
}
// khối va chạm dạng của game.js : [min, max, các mặt phẳng]
export const KHOI_LOP = LOP.flatMap(l => l.khoi.map(([a, b, c, d, e, f]) => [[a, b, c], [d, e, f], [[1, 0, 0, d], [-1, 0, 0, -a], [0, 1, 0, e], [0, -1, 0, -b], [0, 0, 1, f], [0, 0, -1, -c]]]));
