// Tầng 2 tòa nhà phía bắc (anh LE, 26/12 : « Dọn và làm lớp học ») : bỏ khu đang sửa (gạch, bao xi măng, tường vỡ), xây lại bảy phòng.
// Tầng 1 ngay bên dưới có cùng cửa sổ, cửa ra vào, cùng chiều cao : ta chép tường, sàn, trần của tầng 1 (../v29/cua/phong.glb, kèm ánh sáng) lên 144 đơn vị.
// game.js : suaTang2(CUA) trước khi đọc bản đồ (mặt cũ phải giấu, khối cũ phải bỏ, cửa mới) ; cua_lop.js : dungTang2(phong). Đơn vị Hammer, Z lên trên.
import * as THREE from 'three';

const CAO = 144;                                                   // tầng 1 (sàn 64) → tầng 2 (sàn 208)
const GIAU = [[-1272, 1224, 208, 72, 1432, 352], [72, 1216, 208, 312, 1224, 352], [72, 1224, 208, 312, 1432, 352], [224, 1432, 248, 288, 1440, 312]];
const VACH = [[-1088, -1080], [-896, -888], [-700, -692], [-448, -440], [-192, -184], [64, 72]];   // tường ngăn, như tầng 1
const hop = (a, b, c, d, e, f) => [[a, b, c], [d, e, f], [[1, 0, 0, d], [-1, 0, 0, -a], [0, 1, 0, e], [0, -1, 0, -b], [0, 0, 1, f], [0, 0, -1, -c]]];
export const KHOI_T2 = [
  ...VACH.map(([a, b]) => hop(a, 1224, 208, b, 1432, 344)),
  hop(-1280, 1240, 208, -1272, 1360, 344),                         // lỗ thủng tường tây (lối bí mật cũ)
  hop(72, 1216, 208, 243, 1224, 344), hop(291, 1216, 208, 312, 1224, 344), hop(243, 1216, 295, 291, 1224, 344),   // tường nam phòng 7, chừa cửa ra vào
  hop(224, 1432, 248, 288, 1440, 312),                             // cửa sổ vỡ phía bắc
];
// khối va chạm cũ nằm trọn trong khu sửa (tường ngăn vỡ, gạch, xi măng, tường nam phòng 7) : bỏ
export const boKhoiT2 = (b, i) => [[-1272, 1216, 208, 72, 1432, 352], [72, 1216, 208, 312, 1224, 344]].some(h => [0, 1, 2].every(k => b[i * 7 + k] > h[k] - .15 && b[i * 7 + 3 + k] < h[k + 3] + .15));

// đống bao xi măng là vật mẫu, hai đống trong phòng, một đống ngoài hành lang
export const baoXiMang = (p, i) => { for (let j = i; j < i + 9; j += 3) if (p[j] < -1000 || p[j] > 60 || -p[j + 2] < 1120 || -p[j + 2] > 1432 || p[j + 1] < 207 || p[j + 1] > 275) return false; return true; };

export function suaTang2(CUA) {
  CUA.trong.push(...GIAU, [-1097, 1216, 208, -1087, 1432, 352]);   // tường ngăn vỡ thứ nhất ăn vào cả bề dày tường hành lang
  const o = CUA.o, len = (i, them) => ({ ...o[i], p: [o[i].p[0], o[i].p[1], o[i].p[2] + CAO], ...them });
  Object.assign(o[138], len(6, { ten: 'bac2', goc: o[138].goc, khoa: true }));   // cửa sổ hành lang phòng 7 : đúng chỗ như tầng 1
  o.push(len(7, { ten: 'bac2', goc: [174, 168] }), len(91, { ten: 'sau2', goc: [0, 176, 0, 0] }));   // thêm ở cuối : số thứ tự các cửa cũ không đổi
}

export function dungTang2(phong) {
  const luoi = []; phong.traverse(m => { if (m.isMesh) luoi.push(m); });
  for (const m of luoi) {
    const g = m.geometry, ten = ['position', 'normal', 'uv', 'lmuv'], A = ten.map(t => g.attributes[t]), I = g.index.array, giu = [], ra = ten.map(() => []);
    const dinh = i => A.flatMap(a => Array.from({ length: a.itemSize }, (_, k) => a.getComponent(i, k)));   // x y z | n | uv | lmuv (hệ Three)
    const toa = (v, k) => (k === 0 ? v[0] : k === 1 ? -v[2] : v[1]), trong = (t, h) => t.every(v => [0, 1, 2].every(k => toa(v, k) > h[k] - .15 && toa(v, k) < h[k + 3] + .15));
    const cat = (t, k, d, s) => t.flatMap((v, i) => {   // giữ phần s·tọa độ k ≤ s·d
      const w = t[(i + 1) % t.length], a = s * (toa(v, k) - d), b = s * (toa(w, k) - d), r = a <= 1e-6 ? [v] : [];
      if (a * b < -1e-9) { const q = a / (a - b); r.push(v.map((x, j) => x + (w[j] - x) * q)); } return r;
    });
    const them = (t, dx = 0, lat = false) => {
      if (lat) t = t.map(v => v.map((x, j) => (j > 2 && j < 6 ? -x : x))).reverse();
      for (let i = 1; i + 1 < t.length; i++) for (const v of [t[0], t[i], t[i + 1]]) { ra[0].push(v[0] + dx, v[1] + CAO, v[2]); ra[1].push(v[3], v[4], v[5]); ra[2].push(v[6], v[7]); ra[3].push(v[8], v[9]); }
    };
    for (let i = 0; i < I.length; i += 3) {
      const t = [dinh(I[i]), dinh(I[i + 1]), dinh(I[i + 2])];
      if (!GIAU.some(h => trong(t, h))) giu.push(I[i], I[i + 1], I[i + 2]);
      if (trong(t, [-1272, 1224, 64, 312, 1432, 200])) them(t);                                                        // trong phòng
      else if (trong(t, [-1e4, 1216, 64, 1e4, 1224, 208])) { const c = cat(cat(t, 0, 72, -1), 0, 312, 1); if (c.length > 2) them(c); }   // tường hành lang phòng 7
      else if (trong(t, [-1e4, 1432, 64, 1e4, 1440, 208])) { let c = t; for (const [k, d, s] of [[0, 224, -1], [0, 288, 1], [2, 104, -1], [2, 168, 1]]) c = cat(c, k, d, s); if (c.length > 2) them(c); }   // cửa sổ bắc phòng 7
      if (trong(t, [-1272, 1224, 64, -1271, 1432, 200])) { const c = cat(cat(t, 1, 1240, -1), 1, 1360, 1); if (c.length > 2) them(c, -8.2, true); }   // bịt lỗ tường tây, nhìn từ phía ngoài
    }
    g.setIndex(giu);
    if (!ra[0].length) continue;
    const n = new THREE.BufferGeometry(); ten.forEach((t, k) => n.setAttribute(t, new THREE.Float32BufferAttribute(ra[k], A[k].itemSize)));
    const moi = new THREE.Mesh(n, m.material); moi.name = 'tang2_' + m.name; m.parent.add(moi);
  }
}
