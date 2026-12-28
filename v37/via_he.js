// Lòng đường, vỉa hè lát gạch, gờ bó vỉa bê tông vát và hàng cây dọc phố (tp/via.json do outils/thanh_pho/via.py làm ra).
// Hình lát, mặt nhựa và lá đều vẽ bằng canvas, theo các phố Hải Dương nhìn thấy trên Street View : gạch con sâu đỏ hồng xen xám, đá bó vỉa vát từng viên 1 m có rãnh nước.
import { trongCay } from './cay_ve.js';
import * as THREE from 'three';
export const PHO = 24, HE = PHO + 4;   // mặt đường, mặt vỉa hè (cao hơn 10 cm)
const M = 39.37, GO = 9;
let h = 7; const R = () => (h = h * 16807 % 2147483647) / 2147483647;
const to = (w, c, ve, an, tra) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = c; h = 7; ve(cv.getContext('2d'), w, c); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, an); return t; };
const mo = (g, w, c, n, r, mau) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * c, q = r * (.4 + R()); for (const dx of [-w, 0, w]) for (const dy of [-c, 0, c]) { if (x + dx + q < 0 || x + dx - q > w || y + dy + q < 0 || y + dy - q > c) continue; const G = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); G.addColorStop(0, mau); G.addColorStop(1, mau.replace(/[\d.]+\)$/, '0)')); g.fillStyle = G; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); } } };
// hạt li ti : gom theo màu và 8 mức đậm rồi tô một lượt (đổi fillStyle từng hạt làm tải trang chậm hơn một giây)
const hat = (g, w, c, n, a) => { const Q = Array.from({ length: 16 }, () => []); for (let i = 0; i < n; i++) { const v = R() < .5 ? 0 : 8; Q[v + Math.min(7, Math.floor(R() * 8))].push(R() * w, R() * c, 1 + R() * 2, 1 + R() * 2); }
  Q.forEach((q, k) => { const v = k < 8 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a * ((k & 7) + .5) / 8})`; for (let i = 0; i < q.length; i += 4) g.fillRect(q[i], q[i + 1], q[i + 2], q[i + 3]); }); };
// gạch con sâu : 3 m × 3 m
const gach = (g, w) => {
  g.fillStyle = '#6a625c'; g.fillRect(0, 0, w, w); const nx = 15, ny = 30, a = w / nx, b = w / ny;
  for (let j = 0; j < ny; j++) for (let i = -1; i < nx + 1; i++) { const x = (i + (j & 1) / 2) * a, y = j * b, xam = (j % 10 === 0 || j % 10 === 1), s = .86 + .24 * (Math.sin(((i + nx) % nx) * 91.7 + j * 47.3) * .5 + .5), [r, v, l] = xam ? [150, 146, 138] : [168, 112, 98]; g.fillStyle = `rgb(${r * s | 0},${v * s | 0},${l * s | 0})`; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + a * .3, y + 2); g.lineTo(x + a * .38, y + 5); g.lineTo(x + a * .62, y + 5); g.lineTo(x + a * .7, y + 2); g.lineTo(x + a - 2, y + 2); g.lineTo(x + a - 2, y + b - 1); g.lineTo(x + 2, y + b - 1); g.fill(); }
  mo(g, w, w, 26, 90, 'rgba(60,52,44,.2)'); mo(g, w, w, 14, 60, 'rgba(210,200,185,.16)'); hat(g, w, w, 9000, .16);
};
// gạch riêng từng phố nhỏ quanh trường, theo màu thấy trên Street View (nguồn : outils/thanh_pho/DOC.md) ; mỗi tờ 3 m × 3 m
const conSau = (mau, ron, lech = .16) => (g, w) => { g.fillStyle = ron; g.fillRect(0, 0, w, w); const nx = 15, ny = 30, a = w / nx, b = w / ny;
  for (let j = 0; j < ny; j++) for (let i = -1; i < nx + 1; i++) { const x = (i + (j & 1) / 2) * a, y = j * b, n = Math.sin(((i + nx) % nx) * 91.7 + j * 47.3) * .5 + .5, c = mau[n > .82 ? 1 : 0], s = 1 - lech / 2 + lech * ((n * 7.3) % 1); g.fillStyle = `rgb(${c.map(v => v * s | 0)})`; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + a * .3, y + 2); g.lineTo(x + a * .38, y + 5); g.lineTo(x + a * .62, y + 5); g.lineTo(x + a * .7, y + 2); g.lineTo(x + a - 2, y + 2); g.lineTo(x + a - 2, y + b - 1); g.lineTo(x + 2, y + b - 1); g.fill(); }
  mo(g, w, w, 30, 100, 'rgba(56,48,42,.2)'); mo(g, w, w, 14, 60, 'rgba(206,198,184,.14)'); hat(g, w, w, 11000, .16); };
const vienChuNhat = (mau, ron, nx, ny, lech = .3) => (g, w) => { g.fillStyle = ron; g.fillRect(0, 0, w, w); const a = w / nx, b = w / ny;      // viên nhỏ xếp so le
  for (let j = 0; j < ny; j++) for (let i = -1; i < nx + 1; i++) { const n = Math.sin(((i + nx) % nx) * 37.1 + j * 83.9) * 43758.5, r = n - Math.floor(n), c = mau[Math.floor(r * mau.length)], s = 1 - lech / 2 + lech * ((r * 13.7) % 1); g.fillStyle = `rgb(${c.map(v => v * s | 0)})`; g.fillRect((i + (j & 1) / 2) * a + 1.2, j * b + 1.2, a - 2.4, b - 2.4); }
  mo(g, w, w, 34, 110, 'rgba(44,40,38,.24)'); mo(g, w, w, 14, 70, 'rgba(190,180,168,.13)'); hat(g, w, w, 12000, .16); };
const lucGiac = (mau, ron) => (g, w) => { g.fillStyle = ron; g.fillRect(0, 0, w, w); const nx = 12, a = w / nx, ny = 14, b = w / ny, r = b * .64;
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const n = Math.sin(((i + nx) % nx) * 57.3 + ((j + ny) % ny) * 21.9) * 9871.3, q = n - Math.floor(n), c = mau[Math.floor(q * mau.length)], s = .9 + .2 * ((q * 11.3) % 1), x = (i + .5 + (j & 1) / 2) * a, y = (j + .5) * b; g.fillStyle = `rgb(${c.map(v => v * s | 0)})`; g.beginPath(); for (let k = 0; k < 6; k++) { const t = (k + .5) * Math.PI / 3; g.lineTo(x + Math.cos(t) * r * a / b / 1.12, y + Math.sin(t) * r); } g.fill(); }
  mo(g, w, w, 30, 100, 'rgba(56,48,44,.2)'); hat(g, w, w, 11000, .15); };
const GACH_PHO = {
  nvt: vienChuNhat([[128, 98, 90], [118, 92, 86], [136, 104, 92], [112, 94, 90]], '#4b4441', 15, 30),               // Nguyễn Văn Tố : viên nhỏ nâu đỏ sậm, ngả xám
  cn: conSau([[150, 106, 96], [138, 116, 108]], '#5e5450', .24),                                                    // Canh Nông : đỏ xám
  pht: conSau([[182, 122, 110], [170, 112, 100]], '#77625a', .2),                                                   // Phạm Hồng Thái : con sâu đỏ hồng
  dl_b: lucGiac([[164, 140, 134], [152, 134, 130], [172, 146, 138]], '#6c6460'),                                    // Đô Lương phía bắc : lục giác hồng xám
  tn_d: vienChuNhat([[128, 104, 92], [120, 98, 88], [136, 112, 98], [132, 126, 118], [124, 118, 110]], '#54483f', 15, 30),   // Thanh Niên phía bờ hồ : đỏ nâu xen xám
  xm: (g, w) => { g.fillStyle = '#a19d92'; g.fillRect(0, 0, w, w); mo(g, w, w, 46, 120, 'rgba(70,66,58,.2)'); mo(g, w, w, 30, 90, 'rgba(214,210,200,.2)'); hat(g, w, w, 16000, .14); g.strokeStyle = 'rgba(60,56,50,.45)'; g.lineWidth = 3; for (const t of [0, .5]) { g.beginPath(); g.moveTo(w * t + 1, 0); g.lineTo(w * t + 1, w); g.stroke(); } g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.stroke(); g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { let x = R() * w * .7, y = R() * w * .7; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 8; i++) { x += R() * 34 - 8; y += R() * 34 - 10; g.lineTo(x, y); } g.stroke(); } },   // Chợ Con, hè đông Phạm Sư Mệnh và Chu Văn An : láng xi măng
  dl_n: vienChuNhat([[122, 98, 98], [112, 92, 94], [130, 104, 100]], '#504848', 15, 30),                            // Đô Lương phía nam : viên nhỏ nâu tím
};
// đá xám của Quang Trung, Trần Hưng Đạo : viên 40 cm, 3,2 m × 3,2 m ; dải vàng nổi gờ cho người khiếm thị
const daXam = (g, w) => { g.fillStyle = '#5f6467'; g.fillRect(0, 0, w, w); const n = 8, a = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = .86 + .26 * R(); g.fillStyle = `rgb(${132 * s | 0},${137 * s | 0},${142 * s | 0})`; g.fillRect(i * a + 1.5, j * a + 1.5, a - 3, a - 3); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(i * a + 1.5, j * a + 1.5, a - 3, 2); } mo(g, w, w, 30, 90, 'rgba(48,46,42,.2)'); mo(g, w, w, 14, 60, 'rgba(206,200,188,.14)'); hat(g, w, w, 12000, .13); };
const daiVang = (g, w, c) => { g.fillStyle = '#b08a3c'; g.fillRect(0, 0, w, c); for (let i = 0; i < 4; i++) { const x = i * w / 4; g.fillStyle = ['#c49a45', '#b98f3f', '#c8a052', '#bd9443'][i]; g.fillRect(x + 1.5, 1.5, w / 4 - 3, c - 3); for (let k = 0; k < 4; k++) { const y = c * (k + .5) / 4; g.fillStyle = 'rgba(240,214,150,.6)'; g.fillRect(x + 10, y - 5, w / 4 - 20, 6); g.fillStyle = 'rgba(80,58,20,.45)'; g.fillRect(x + 10, y + 1, w / 4 - 20, 4); } } mo(g, w, c, 10, 60, 'rgba(60,50,36,.28)'); hat(g, w, c, 3000, .16); };
// nhựa đường 12 m × 12 m : hạt đá, vệt dầu, miếng vá, vết nứt
const nhua = (g, w, c, nen = '#74736f') => {
  g.fillStyle = nen; g.fillRect(0, 0, w, w); mo(g, w, w, 40, 190, 'rgba(150,146,136,.13)'); mo(g, w, w, 34, 130, 'rgba(40,40,42,.13)'); hat(g, w, w, 60000, .13);
  for (const [x, y, a, b] of [[90, 140, 150, 90], [640, 560, 90, 210], [330, 820, 210, 70]]) { g.fillStyle = 'rgba(52,52,54,.26)'; g.fillRect(x, y, a, b); g.strokeStyle = 'rgba(30,30,32,.3)'; g.lineWidth = 2; g.strokeRect(x, y, a, b); }
  g.strokeStyle = 'rgba(34,34,36,.4)'; g.lineWidth = 1.6; for (let k = 0; k < 7; k++) { let x = 80 + R() * (w - 260), y = 80 + R() * (w - 260); g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 10; i++) { x += R() * 24 - 5; y += R() * 24 - 6; g.lineTo(x, y); } g.stroke(); }
};
// mặt nhựa phố nhỏ : bạc màu, sáng hơn phố lớn ; Phạm Hồng Thái vá nhiều miếng nhạt màu xi măng
const NHUA_PHO = { bac: (g, w) => nhua(g, w, w, '#a09d95'), qtb: (g, w) => nhua(g, w, w, '#92908b'),      // Vũ Trọng Phụng nam, An Ninh, Tiền Phong : nhựa bạc nắng ; Quang Trung bắc : nhựa mới
  btx: (g, w) => { g.fillStyle = '#aba79d'; g.fillRect(0, 0, w, w); mo(g, w, w, 46, 120, 'rgba(70,66,58,.18)'); mo(g, w, w, 24, 90, 'rgba(214,210,200,.16)'); hat(g, w, w, 40000, .12); g.fillStyle = 'rgba(58,54,48,.5)'; for (const t of [0, 1 / 3, 2 / 3]) g.fillRect(w * t, 0, 4, w); },      // ngõ Hàn Giang : bê tông, khe ngang 4 m
  tn: (g, w) => nhua(g, w, w, '#7d7c78'), cc: (g, w) => nhua(g, w, w, '#9b9993'), psm: (g, w) => nhua(g, w, w, '#878785'), cva: (g, w) => nhua(g, w, w, '#858480'), nvt: (g, w) => nhua(g, w, w, '#868789'), cn: (g, w) => nhua(g, w, w, '#838486'), dl: (g, w) => nhua(g, w, w, '#7b7b7c'), pht: (g, w) => { nhua(g, w, w, '#8c8c8a'); for (const [x, y, a, b] of [[60, 420, 330, 150], [560, 90, 210, 330], [420, 660, 400, 120], [120, 800, 180, 170]]) { g.fillStyle = 'rgba(176,172,162,.34)'; g.fillRect(x, y, a, b); g.strokeStyle = 'rgba(60,58,54,.35)'; g.lineWidth = 2; g.strokeRect(x, y, a, b); } hat(g, w, w, 16000, .12); } };
// đá bó vỉa : dài 4 m ; từ dưới lên : rãnh nước, mặt vát, mặt trên
const goBo = (g, w, c) => {
  g.fillStyle = '#6e6c66'; g.fillRect(0, 0, w, c); const y1 = c * .4, y2 = c * .74; g.fillStyle = '#9b978d'; g.fillRect(0, 0, w, c - y1); g.fillStyle = '#aca89d'; g.fillRect(0, 0, w, c - y2); mo(g, w, c, 26, 46, 'rgba(50,46,40,.26)'); hat(g, w, c, 5000, .2);
  for (let i = 0; i < 4; i++) { const x = i * w / 4; g.fillStyle = 'rgba(35,33,30,.75)'; g.fillRect(x, 0, 2.5, c - y1); } g.fillStyle = 'rgba(30,30,28,.6)'; g.fillRect(0, c - y1 - 1, w, 3); g.fillStyle = '#1d1d1c'; g.fillRect(w * .84, c - y1 - 20, 26, 14);
};
// tán lá : trái đặc ở giữa, thưa ở rìa ; hai kiểu lá trên một tờ (nửa trên lá bàng to, nửa dưới lá nhỏ)
// via.json : that = cây thật đã khảo sát [x, y, mẫu, cao m, tán m, độ dày 0-2] ; mẫu cây trong tp/cay_mau.json + cay.bin + cay_la.webp (outils/thanh_pho/cay)
export async function taiVia() {
  const lay = async (f, k) => { const r = await fetch('tp/' + f); if (!r.ok) throw new Error(f + ' : ' + r.status); return r[k](); }, V = await lay('via.json', 'json');
  if (V.that?.length) try { const [mau, bin, la] = await Promise.all([lay('cay_mau.json', 'json'), lay('cay.bin', 'arrayBuffer'), new THREE.TextureLoader().loadAsync('tp/cay_la.webp')]), [la2, o2] = await Promise.all([new THREE.TextureLoader().loadAsync('tp/cay_la2.webp'), lay('cay_la2.json', 'json')]); V.mauThat = { mau, bin, la, la2, o2 }; } catch (e) { console.warn('cây thật', e); }
  return V;
}
// đảo quảng trường Độc Lập (doc_lap.py) : cỏ, mảng hoa, thiên tuế ; gờ sơn đỏ trắng
const goDoTrang = (g, w, h) => { g.fillStyle = '#d2cfc8'; g.fillRect(0, 0, w, h); g.fillStyle = '#b52a26'; for (const x of [0, .5]) g.fillRect(w * x, h * .3, w * .2, h * .52); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${i & 1 ? '70,64,56' : '240,238,230'},.12)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 2); } };
const la = (nen, ds, n, r) => (g, w, h) => { g.fillStyle = nen; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = ds[i % ds.length]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, r * (.5 + Math.random()), r * (.3 + Math.random() * .5), Math.random() * 3, 0, 7); g.fill(); } };
const HOA = { cam: la('#5a5a26', ['#c8622a', '#d8803a', '#6a7a30', '#b04a26', '#8a8a34'], 5200, 7), vang: la('#7f9a24', ['#a8bc2e', '#c4cc3c', '#88a428', '#6f8c22'], 5200, 6), do: la('#54602a', ['#b8342c', '#d0503a', '#5f7a30', '#8f2a26'], 5200, 6) };
function dungDao(D, { vl, phang, them, maxAniso }) {
  phang(D.vien, HE, vl(new THREE.MeshBasicMaterial({ map: to(512, 512, la('#b9b6ae', ['#c4c1b9', '#aeaba2', '#bdb9af', '#a5a299'], 5000, 4), maxAniso) }), .92), 2.5 * M);
  phang(D.co, HE + 2, vl(new THREE.MeshBasicMaterial({ map: to(512, 512, la('#54752f', ['#5f8436', '#4a6a2a', '#6d9240', '#587c34'], 9000, 3), maxAniso) }), .95), 2.5 * M);
  for (const [k, t] of D.hoa) for (const [i, z] of [6, 9, 12].entries()) phang(t, HE + z, vl(new THREE.MeshBasicMaterial({ map: to(512, 512, i ? (g, w, h) => { g.clearRect(0, 0, w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); HOA[k](q, w, h); g.fillStyle = '#fff'; for (let n = 0; n < 900 - i * 260; n++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-in'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-over'; } : HOA[k], maxAniso), alphaTest: i ? .5 : 0 }), .98 + i * .06), 2 * M);
  // dải phân cách Thanh Niên (vong1.py) : hàng rào cây thấp xanh vàng, cụm cây cắt tròn
  if (D.rao?.length || D.bui?.length) {
    const mLa = vl(new THREE.MeshBasicMaterial({ map: to(256, 256, la('#5c7a2c', ['#7d9a38', '#93ab44', '#6a8a32', '#4c6a26'], 3600, 4), maxAniso), vertexColors: true }), .95), khoi = new Map(), CAO = .45 * M, RO = .16 * M;
    const lay = (x, y) => { const k = Math.floor(x / 6000) + ',' + Math.floor(y / 6000); let G = khoi.get(k); if (!G) khoi.set(k, G = { p: [], u: [], c: [] }); return G; }, dinh = (G, x, z, y, u, v, s) => { G.p.push(x, z, -y); G.u.push(u, v); G.c.push(s, s, s); };
    for (const r of D.rao || []) for (let i = 0; i + 3 < r.length; i += 2) { const [x, y, X, Y] = r.slice(i, i + 4), l = Math.hypot(X - x, Y - y); if (l < 1) continue; const a = -(Y - y) / l * RO, b = (X - x) / l * RO, G = lay(x, y), w = l / M, z0 = HE, z1 = HE + CAO; for (const [q, m, n] of [[[[x - a, y - b, z0, 0, 0], [X - a, Y - b, z0, w, 0], [X - a, Y - b, z1, w, .45], [x - a, y - b, z1, 0, .45]], .62, 1], [[[X + a, Y + b, z0, 0, 0], [x + a, y + b, z0, w, 0], [x + a, y + b, z1, w, .45], [X + a, Y + b, z1, 0, .45]], .72, 1], [[[x - a, y - b, z1, 0, 0], [X - a, Y - b, z1, w, 0], [X + a, Y + b, z1, w, .32], [x + a, y + b, z1, 0, .32]], 1, 1]]) for (const j of [0, 1, 2, 0, 2, 3]) dinh(G, q[j][0], q[j][2], q[j][1], q[j][3], q[j][4], m * (j > 1 ? 1 : .85)); }
    for (const [x, y, r] of D.bui || []) { const G = lay(x, y), n = 12, m = 7, q = (i, j) => { const t = i / n * 6.2832, f = -.6 + j / m * 2.17, k = 1 + .05 * Math.sin(i % n * 2.4 + j * 1.7), c = Math.cos(f) * r * M * k; return [x + Math.cos(t) * c, y + Math.sin(t) * c, HE + (r * .92 + Math.sin(f) * r * k) * M, i / n * 3, j / m * 1.5, .5 + .5 * Math.max(0, (Math.sin(f) + .5) / 1.5)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) dinh(G, v[k][0], v[k][2], v[k][1], v[k][3], v[k][4], v[k][5]); } }
    for (const G of khoi.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mLa); m.name = 'rao_cay'; them(m, 12000, g.boundingSphere); }
  }
  // thiên tuế : thân thấp, lá lông chim cong toả tròn
  const p = [], u = []; for (const [n, d, cao, rut] of [[15, 1.35, .75, 0], [13, 1.05, 1.15, .2], [9, .65, 1.35, .35]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rut, c = Math.cos(a), s = Math.sin(a), Q = [0, .35, .7, 1].map(t => [d * t, .35 + cao * Math.sin(t * 2.3) * .8]); for (let j = 0; j < 3; j++) { const [r0, y0] = Q[j], [r1, y1] = Q[j + 1], w = .17, e = (r, y, z, t) => { p.push((r * c - z * s) * M, y * M, (r * s + z * c) * M); u.push((z / w + 1) / 2, t); }; for (const [r, y, z, t] of [[r0, y0, -w, j / 3], [r0, y0, w, j / 3], [r1, y1, w, (j + 1) / 3], [r0, y0, -w, j / 3], [r1, y1, w, (j + 1) / 3], [r1, y1, -w, (j + 1) / 3]]) e(r, y, z, t); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  const mat = vl(new THREE.MeshBasicMaterial({ map: to(128, 512, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = '#6a7a34'; q.lineWidth = 6; q.beginPath(); q.moveTo(w / 2, 0); q.lineTo(w / 2, h); q.stroke(); for (let y = 0; y < h; y += 9) for (const e of [-1, 1]) { q.strokeStyle = ['#2f5426', '#3f6a2c', '#4c7a34'][(y / 9) % 3]; q.lineWidth = 5; const l = w * .48 * Math.sin(Math.PI * (.12 + .86 * y / h)); q.beginPath(); q.moveTo(w / 2, y); q.lineTo(w / 2 + e * l, y - 16); q.stroke(); } }, maxAniso), alphaTest: .4, side: THREE.DoubleSide }), 1.05), I = new THREE.InstancedMesh(g, mat, D.tue.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), tr = new THREE.Vector3(0, 1, 0);
  D.tue.forEach(([x, y], i) => { const k = .9 + (i % 4) * .1; I.setMatrixAt(i, m4.compose(new THREE.Vector3(x, HE + 4, -y), q4.setFromAxisAngle(tr, i * 1.3), new THREE.Vector3(k, k, k))); }); I.computeBoundingSphere(); I.name = 'thien_tue'; them(I, 9000, I.boundingSphere);
}
// va chạm : vỉa hè (từng tam giác, nhấc lên 10 cm) và thân cây
export function khoiVia(V) {
  const K = [];
  for (const t of [...Object.values(V.he), ...(V.xam || []).map(e => e[1]), ...(V.lat || []).map(e => e[2]), V.dao?.vien || [], V.dao?.co || []]) for (let i = 0; i < t.length; i += 6) { const p = [[t[i], t[i + 1]], [t[i + 2], t[i + 3]], [t[i + 4], t[i + 5]]], X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    K.push([[x0, y0, PHO - 20], [x1, y1, HE], [...p.map(([a, b], j) => { const [c, d] = p[(j + 1) % 3], l = Math.hypot(c - a, d - b) || 1, u = (d - b) / l, v = (a - c) / l; return [u, v, 0, u * a + v * b]; }), [1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, HE], [0, 0, -1, 20 - PHO]]]); }
  for (const [x, y] of [...V.cay, ...(V.that || []).filter(c => c[3] > 2)]) K.push([[x - 6, y - 6, PHO], [x + 6, y + 6, 130], [[1, 0, 0, x + 6], [-1, 0, 0, 6 - x], [0, 1, 0, y + 6], [0, -1, 0, 6 - y], [0, 0, 1, 130], [0, 0, -1, -PHO]]]);
  return K;
}
export const hinhDuong = an => to(1024, 1024, nhua, an);
// dựng : phang(a, z, mat, ti) và luoi(pos, mat, uv, mau, idx) của thanh_pho.js ; them(m, xa) = thêm lưới, xa = tầm nhìn tối đa
export function dungVia(V, { vl, phang, luoi, them, maxAniso, O }) {
  const mHe = vl(new THREE.MeshBasicMaterial({ map: to(1024, 1024, gach, maxAniso) }), .92), mGo = vl(new THREE.MeshBasicMaterial({ map: to(512, 128, goBo, maxAniso) }), .92, -1);
  for (const t of Object.values(V.he)) phang(t, HE, mHe, 3 * M);
  // phố lát đá xám : [góc của phố, tam giác] ; vang : dải dẫn đường, từng đoạn [x0, y0, x1, y1]
  if (V.xam?.length) { const mXam = vl(new THREE.MeshBasicMaterial({ map: to(1024, 1024, daXam, maxAniso) }), .92), mVang = vl(new THREE.MeshBasicMaterial({ map: to(512, 128, daiVang, maxAniso) }), .92, -1);
    for (const [goc, t] of V.xam) { const c = Math.cos(goc), s = Math.sin(goc), n = t.length / 2, p = new Float32Array(n * 3), u = new Float32Array(n * 2), T = 3.2 * M; for (let i = 0; i < n; i++) { const x = t[i * 2], y = t[i * 2 + 1]; p.set([x, HE, -y], i * 3); u.set([(x * c + y * s) / T, (y * c - x * s) / T], i * 2); } luoi(p, mXam, u); }
    const p = [], u = [], r = .2 * M; for (const [x, y, X, Y] of V.vang) { const l = Math.hypot(X - x, Y - y) || 1, a = -(Y - y) / l * r, b = (X - x) / l * r, w = l / (1.6 * M); for (const [e, f, g, h] of [[x - a, y - b, 0, 0], [X - a, Y - b, w, 0], [X + a, Y + b, w, 1], [x - a, y - b, 0, 0], [X + a, Y + b, w, 1], [x + a, y + b, 0, 1]]) { p.push(e, HE + .25, -f); u.push(g, h); } } if (p.length) luoi(new Float32Array(p), mVang, new Float32Array(u)); }
  // phố nhỏ quanh trường : gạch và mặt nhựa riêng, [kiểu, góc của phố, tam giác] ; các mảnh cùng kiểu gộp theo ô
  for (const [ds, BO, cao, ti, lop] of [[V.lat, GACH_PHO, HE, 3 * M, 0], [V.nhua, NHUA_PHO, PHO + .15, 12 * M, -1]]) { const kho = new Map(), vat = {};
    for (const [k, goc, t] of ds || []) { const c = Math.cos(goc), s = Math.sin(goc), key = k + ',' + Math.floor(t[0] / O) + ',' + Math.floor(t[1] / O); let G = kho.get(key); if (!G) kho.set(key, G = { k, p: [], u: [] }); for (let i = 0; i < t.length; i += 2) { const x = t[i], y = t[i + 1]; G.p.push(x, cao, -y); G.u.push((x * c + y * s) / ti, (y * c - x * s) / ti); } }
    for (const G of kho.values()) luoi(new Float32Array(G.p), vat[G.k] ||= vl(new THREE.MeshBasicMaterial({ map: to(1024, 1024, BO[G.k], maxAniso) }), .92, lop), new Float32Array(G.u)); }
  if (V.dao) dungDao(V.dao, { vl, phang, them, maxAniso });
  // gờ : ba dải dọc theo đường, gộp theo ô ; đi từng đoạn, nối góc
  const mDo = V.dao && vl(new THREE.MeshBasicMaterial({ map: to(512, 128, goDoTrang, maxAniso) }), .92, -1);
  const oGo = new Map(), RONG = [[-11, PHO + .5, 0], [0, PHO + .6, .4], [GO, HE + .3, .74], [GO + 7, HE + .3, 1]];
  for (const [p, kt] of [...V.bo.map(p => [p, '']), ...(V.dao?.bo || []).map(p => [p, 'do'])]) { const n = p.length / 2, kin = Math.hypot(p[0] - p[n * 2 - 2], p[1] - p[n * 2 - 1]) < 1, D = []; for (let i = 0; i + 1 < n; i++) { const dx = p[i * 2 + 2] - p[i * 2], dy = p[i * 2 + 3] - p[i * 2 + 1], l = Math.hypot(dx, dy) || 1; D.push([-dy / l, dx / l, l]); }
    const N = i => { const a = D[i - 1] || (kin ? D[n - 2] : D[0]), b = D[i] || (kin ? D[0] : D[n - 2]), k = 1 / Math.max(.5, 1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) * k, (a[1] + b[1]) * k]; }; let u = 0;
    for (let i = 0; i + 1 < n; i++) { const x = p[i * 2], y = p[i * 2 + 1], X = p[i * 2 + 2], Y = p[i * 2 + 3], a = N(i), b = N(i + 1), w = u + D[i][2] / (4 * M), kh = Math.floor((x + X) / 2 / O) + ',' + Math.floor((y + Y) / 2 / O) + kt; let G = oGo.get(kh); if (!G) oGo.set(kh, G = { p: [], u: [], kt });
      for (let k = 0; k < 3; k++) { const [d0, z0, v0] = RONG[k], [d1, z1, v1] = RONG[k + 1], q = [[x + a[0] * d0, y + a[1] * d0, z0, u, v0], [X + b[0] * d0, Y + b[1] * d0, z0, w, v0], [X + b[0] * d1, Y + b[1] * d1, z1, w, v1], [x + a[0] * d1, y + a[1] * d1, z1, u, v1]]; for (const j of [0, 1, 2, 0, 2, 3]) { G.p.push(q[j][0], q[j][2], -q[j][1]); G.u.push(q[j][3], q[j][4]); } }
      u = w; } }
  for (const G of oGo.values()) luoi(new Float32Array(G.p), G.kt ? mDo : mGo, new Float32Array(G.u));
  if (V.mauThat) V.vatCay = trongCay(V, { vl, them, maxAniso, HE, MOBILE: matchMedia('(pointer: coarse)').matches });   // cây : cay_ve.js
}
