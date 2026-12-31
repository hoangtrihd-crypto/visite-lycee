// Đường trong map trường (vẽ tay, đo trên các mặt PAVEMENT001 của map.json v14) ; tọa độ Hammer.
export const HOP = [[-3430, 1100, -900, 3400], [240, 2900, -5300, 7600]];   // [x0, x1, y0, y1] như VUNG_TRUONG của thanh_pho.js
// Thanh Niên trước cổng thành đường đôi (dải phân cách quanh x = 1546, hở ở y 1290 … 2010) : đổi thành true trong cùng commit với hình đường mới.
import { MOI } from './ban.js';
export const THANH_NIEN_DOI = MOI;   // /v38/ : đường đôi ; /v37/ : một dải như cũ
// p : tim đường ; r : nửa bề rộng ; mep : [đầu, cuối] là mép map ; mot : một chiều theo thứ tự các điểm
const CANH_NONG = [{ p: [[-2880, 1836], [-3430, 1898]], r: 148, mep: [0, 1] }, { p: [[-2880, 1836], [-2880, -128]], r: 192, mep: [0, 1] }];
export const TRUONG = (doi = THANH_NIEN_DOI) => doi ? [
  { p: [[1290, 6700], [1307, 4200], [1329, 1836]], r: 153, mep: [1, 0], mot: true }, { p: [[1329, 1836], [1375, -200], [1443, -2400], [1514, -4400]], r: 137, mep: [0, 1], mot: true },     // nửa tây, đi về nam
  { p: [[1872, -4400], [1810, -2400], [1752, -200], [1722, 1836]], r: 145, mep: [1, 0], mot: true }, { p: [[1722, 1836], [1698, 4200], [1680, 6700]], r: 145, mep: [0, 1], mot: true },     // nửa đông, đi về bắc
  { p: [[1329, 1836], [1722, 1836]], r: 148 }, { p: [[1329, 1836], [1050, 1798], [-1500, 1798], [-1725, 1808], [-2000, 1845], [-2300, 1886], [-2600, 1890], [-2963, 1857]], r: 112 }, { p: [[-2963, 1857], [-3430, 1898]], r: 148, mep: [0, 1] }, { p: [[-2963, 1857], [-2963, -128]], r: 105, mep: [0, 1] },   // tim Canh Nông bẻ cong ở ngã ba (dung.py : TIM) ; qua chỗ hở ; Canh Nông
] : [
  { p: [[1364, 6620], [1364, 1836]], r: 172, mep: [1, 0] }, { p: [[1364, 1836], [1364, -2850], [1364, -4765]], r: 172, mep: [0, 1] },   // Thanh Niên trước cổng ; hẻm phía nam là ngõ cụt : không có xe vào
  { p: [[1364, 1836], [-2200, 1836], [-2880, 1836]], r: 148 }, ...CANH_NONG,   // Canh Nông
];
// Cấm rẽ từ vòng xuyến ra phố (anh LE gạch trên ảnh, 30/12/2026) : [x, y gần chỗ ra, tên phố]
export const CAM_VONG = [[-21517, -5828, 'Đại lộ Trần Hưng Đạo']];   // quảng trường Độc Lập : vào Trần Hưng Đạo chỉ từ Hồ Chí Minh, đi phía nam hàng rào
export const camVong = ten => CAM_VONG.map(([x, y, t]) => [x, y, ten.indexOf(t)]);
