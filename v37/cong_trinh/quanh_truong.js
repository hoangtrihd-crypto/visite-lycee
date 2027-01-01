// Quanh trường (Canh Nông, Chu Văn An, ngõ cạnh trường, hè tây Thanh Niên) : dọn gạch chắn đường, thay cây tối cũ, thêm cột điện, đồ bày trên vỉa hè.
// Dữ liệu : quanh_truong_dl.js do outils/thanh_pho/truong/quanh_truong.py làm ra. Xem DOC.md « Quanh trường ».
import D from './quanh_truong_dl.js';
import { nx } from '../nan_truong.js';
import { doHe } from '../chu_van_an.js';
import { MOI } from '../ban.js';   // chỉ ở bản /v38/ ; /v37/ giữ quanh trường như cũ
// chồng gạch nằm ngoài đường : bỏ hẳn, kể cả khi chưa tải thành phố ; gạch trong sân trường giữ nguyên
export const boGach = (tex, pos, i) => { if (!MOI || tex !== 'OPT_DONGGACH') return false; const x = (pos[i] + pos[i + 3] + pos[i + 6]) / 3, y = -(pos[i + 2] + pos[i + 5] + pos[i + 8]) / 3; return y > 1560 || x < -2060 || x > 1090; };
const khop = (h, b, i) => h.every((v, k) => Math.abs(b[i * 7 + k] - v) < 1.2);
const [GACH, KHAC] = [D.gach.slice(0, D.soGach), D.gach.slice(D.soGach)];
export const boKhoiGach = (b, i) => MOI && GACH.some(h => khop(h, b, i));
export const boCham = (b, i) => MOI && KHAC.some(h => khop(h, b, i));     // thân cây cũ
export const boCay = c => MOI && D.cayBo.some(([x, y]) => Math.abs(c[0] - x) < 2 && Math.abs(-c[2] - y) < 2);   // chỉ khi có cây của thành phố thay vào
// V : via.json, COT : cot.json đã sửa theo cot_sua.json, TH : he_that.json
export function them(V, COT, TH) {
  if (!MOI) return;
  // số liệu ghi theo chỗ cũ của map → chỗ đã dịch theo đường
  if (!D.nan) { D.nan = 1; doHe(D); D.cay.forEach(c => { c[0] = nx(c[0], c[1]); }); for (const L of [D.cot, D.mon, D.vet]) L.forEach(c => { c[1] = nx(c[1], c[2]); }); }
  V.that?.push(...D.cay);
  if (COT) { const n = COT.cot.length; let t = -1, g = 300; COT.cot.forEach((c, i) => { const d = Math.hypot(c[1] + 3086, c[2] - 1668); if (!c.bo && /^cot_/.test(c[0]) && d < g) { g = d; t = i; } });   // nối vào cột cuối của Canh Nông phía tây
    COT.cot.push(...D.cot); for (const [a, b, k] of D.day) if (a !== 't') COT.day.push([a + n, b + n, k]); else if (t >= 0) COT.day.push([t, b + n, k]); }
  if (TH?.pho) TH.pho.quanh_truong = { mon: D.mon, vet: D.vet, xong: 1 }   /* đã soát chỗ bằng len_he.py */;
}
