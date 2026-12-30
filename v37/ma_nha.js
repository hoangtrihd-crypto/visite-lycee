// Mã nhà (PN_W70, BD_E016…) cạnh cửa mỗi nhà : cả thành phố một lưới, một tấm ảnh chữ. Bật tắt trong Cài đặt đồ họa (« Hiện mã nhà »), nhớ lựa chọn.
import * as THREE from 'three';
const KHOA = 'v37_ma_nha', O = 128, C = 40, COT = 32, MET = 39.37;
export function dungMaNha({ nha, nhom, vl, HE, maxAniso }) {
  const o = document.getElementById('hn-ma'); let m = null, bat = true;
  try { bat = localStorage.getItem(KHOA) !== '0'; } catch { }
  const dung = () => {
    const ds = nha.filter(e => e.ma && (e.K || e.mt)), cv = document.createElement('canvas'); cv.width = O * COT; cv.height = C * Math.max(1, Math.ceil(ds.length / COT));
    const b = cv.getContext('2d'), p = new Float32Array(ds.length * 12), u = new Float32Array(ds.length * 8), ix = []; b.textAlign = 'center'; b.textBaseline = 'middle'; b.font = '700 25px sans-serif';
    ds.forEach((e, i) => {
      const X = i % COT * O, Y = Math.floor(i / COT) * C; b.fillStyle = '#ffd84a'; b.fillRect(X, Y, O, C); b.fillStyle = '#1b1b1b'; b.fillText(e.ma, X + O / 2, Y + C / 2 + 2, O - 10);
      const tx = e.p.reduce((s, q) => s + q[0], 0) / e.p.length, ty = e.p.reduce((s, q) => s + q[1], 0) / e.p.length; let ax, ay, ux, uy;
      if (e.mt) { const [x0, y0, x1, y1] = e.mt, l = Math.hypot(x1 - x0, y1 - y0) || 1; ax = (x0 + x1) / 2; ay = (y0 + y1) / 2; ux = (x1 - x0) / l; uy = (y1 - y0) / l; }
      else { const { a, u: d } = e.K; ux = d[0]; uy = d[1]; ax = a[0] + ux * e.w * MET / 2; ay = a[1] + uy * e.w * MET / 2; }
      if (-uy * (tx - ax) + ux * (ty - ay) < 0) { ux = -ux; uy = -uy; }   // nhà ở bên trái hướng u : đứng ngoài phố thấy u đi từ trái sang phải
      const nx = uy, ny = -ux, ra = 24, z = HE + 92;
      [[-15, 0], [15, 0], [15, 9.4], [-15, 9.4]].forEach(([s, h], k) => { p.set([ax + nx * ra + ux * s, z + h, -(ay + ny * ra + uy * s)], i * 12 + k * 3); u.set([(X + [0, O, O, 0][k]) / cv.width, 1 - (Y + [C, C, 0, 0][k]) / cv.height], i * 8 + k * 2); });
      ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const g = new THREE.BufferGeometry(), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(ix);
    m = new THREE.Mesh(g, vl(new THREE.MeshBasicMaterial({ map: t }), 1)); m.name = 'ma_nha'; m.matrixAutoUpdate = false; m.frustumCulled = false; nhom.add(m);
  };
  const dat = v => { bat = v; if (v && !m) dung(); if (m) m.visible = v; };
  dat(bat);
  if (o) { o.checked = bat; o.addEventListener('change', () => { dat(o.checked); try { localStorage.setItem(KHOA, bat ? '1' : '0'); } catch { } o.blur(); }); }
}
// Số nhà (biển xanh trước cửa) : gỡ hẳn khỏi nhóm khi tắt, vì vòng vẽ của thanh_pho.js tự đặt lại visible. Chưa chọn bao giờ thì theo lựa chọn của mã nhà.
export function congTacSo(nhom, ds) {
  const K = 'v37_so_nha', o = document.getElementById('hn-so'); let bat = true;
  try { bat = (localStorage.getItem(K) ?? localStorage.getItem(KHOA)) !== '0'; } catch { }
  const dat = v => { bat = v; for (const m of ds) if (v) nhom.add(m); else nhom.remove(m); };
  dat(bat);
  if (o) { o.checked = bat; o.addEventListener('change', () => { dat(o.checked); try { localStorage.setItem(K, bat ? '1' : '0'); } catch { } o.blur(); }); }
}
