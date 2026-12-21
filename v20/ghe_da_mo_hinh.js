// v20 (anh LE) : mô hình ghế đá công viên (đá mài / terrazzo), 3 bộ màu, chữ sơn trên lưng ghế.
// Đơn vị : mét, Y lên trên, mặt trước ghế (người ngồi nhìn ra) = +Z, chiều dài ghế theo X.
// Dùng chung cho game (ghe_da.js) và trang xem / xuất GLB (ghe_da.html).
import * as THREE from 'three';

export const DAI = 1.5;            // chiều dài ghế
export const CHU_DAU = 'Cựu học sinh Nguyễn Trãi thân tặng trường';

// dau = hai đầu ghế, giua = phần giữa, soc = sọc mảnh, chan = chân ; hat = màu các hạt đá ; chu = màu sơn chữ
export const BO_MAU = [
  { ten: 'Trắng – xanh ngọc', dau: '#e8e5de', giua: '#7fab98', soc: '#b2603a', chan: '#b8bab7', chu: '#7a1414',
    hat: { dau: ['#9c9a94', '#5d5c58', '#c9c5bb', '#d9b9a0'], giua: ['#f2f2ea', '#2f5a4a', '#c3dccf', '#4f7f6d'], soc: ['#7a3b20', '#d48a62'], chan: ['#efefea', '#6d6f6c', '#8f918e'] } },
  { ten: 'Vàng – xanh lá', dau: '#e2c47c', giua: '#4e8c69', soc: '#ecebe4', chan: '#c8c8c2', chu: '#fff6d0',
    hat: { dau: ['#fff6d8', '#a88a44', '#c9a660', '#8d7a55'], giua: ['#e9f2ea', '#24503a', '#86b597', '#18331f'], soc: ['#bdbcb4', '#ffffff'], chan: ['#efefea', '#6d6f6c', '#9a9c98'] } },
  { ten: 'Vàng – hồng', dau: '#e1c78c', giua: '#c47f86', soc: '#efece5', chan: '#c4c2bd', chu: '#5c0a12',
    hat: { dau: ['#fff6dc', '#a68a4c', '#c4a66c', '#8b7b5c'], giua: ['#f8e8e4', '#7c3a40', '#e2aeb1', '#9b5058'], soc: ['#bdbcb4', '#ffffff'], chan: ['#efefea', '#6d6f6c', '#9a9c98'] } },
];

// ---------- texture đá mài : nền + hạt đá nhỏ nhiều màu ----------
function graine(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function texDaMai(nen, hat, seed, mat = 1) {
  const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'), r = graine(seed);
  g.fillStyle = nen; g.fillRect(0, 0, N, N);
  // nhiễu nhẹ của nền
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${0.04 + r() * 0.05})`; g.fillRect(r() * N, r() * N, 3 + r() * 8, 3 + r() * 8); }
  const nb = Math.round(5200 * mat);
  for (let i = 0; i < nb; i++) {
    const x = r() * N, y = r() * N, s = 0.8 + Math.pow(r(), 3) * 5.5, k = 3 + Math.floor(r() * 3), a0 = r() * 6.28;
    g.fillStyle = hat[Math.floor(r() * hat.length)];
    g.beginPath();
    for (let j = 0; j < k; j++) { const a = a0 + j * 6.28 / k + r() * .6, rr = s * (0.6 + r() * 0.6); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; j ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.repeat.set(2.2, 2.2);                     // 1 lần lặp ≈ 45 cm
  return t;
}

const cacheVL = new Map();
export function vatLieu(bo) {
  if (cacheVL.has(bo)) return cacheVL.get(bo);
  const B = BO_MAU[bo], m = {};
  let s = 11 + bo * 97;
  for (const k of ['dau', 'giua', 'soc', 'chan'])
    m[k] = new THREE.MeshStandardMaterial({ map: texDaMai(B[k], B.hat[k], s += 31, k === 'soc' ? 0.6 : 1), roughness: k === 'chan' ? 0.85 : 0.55, metalness: 0, name: `ghe_${bo}_${k}` });
  cacheVL.set(bo, m);
  return m;
}

// ---------- hình học ----------
// profil (z, y) đùn theo trục X từ x0 đến x1. Shape.x = -z pour qu'après rotation Y de +90° on ait monde Z = z.
function dun(pts, x0, x1, bevel = 0) {
  const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0 - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2, curveSegments: 10 });
  geo.rotateY(Math.PI / 2); geo.translate(x0 + bevel, 0, 0);
  return geo;
}
function cung(cz, cy, r, a0, a1, n = 10) {
  const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cz + r * Math.cos(a), cy + r * Math.sin(a)]); } return o;
}
// mặt ghế : mặt trên phẳng, mép trước cuộn xuống (gờ dày ~10 cm như ghế đá mài)
const MAT_NGOI = [[-0.19, 0.37], [-0.19, 0.43], ...cung(0.14, 0.38, 0.05, Math.PI / 2, -Math.PI / 2, 12).slice(0), [0.11, 0.33], [0.11, 0.37]];
// lưng ghế (chưa nghiêng) : mặt trước z = 0, mép trên cuộn ra sau
const LUNG_Y0 = 0.53, LUNG_Y1 = 0.84, NGHIENG = 9 * Math.PI / 180, LUNG_Z = -0.165;
const LUNG = [[0, LUNG_Y0], [0, LUNG_Y1], ...cung(-0.04, LUNG_Y1, 0.04, 0, Math.PI, 12).slice(1), [-0.08, LUNG_Y1 - 0.035], [-0.05, LUNG_Y1 - 0.035], [-0.05, LUNG_Y0]];
// chân trước : bè ra phía trước ở chân, như ghế trong ảnh
const CHAN_TRUOC = [[-0.03, 0.0], [0.135, 0.0], [0.105, 0.03], [0.075, 0.1], [0.085, 0.37], [-0.01, 0.37], [0.0, 0.1]];
// cột sau : từ đất lên đỡ lưng ghế, nghiêng theo lưng
const COT_SAU = [[-0.31, 0.0], [-0.13, 0.0], [-0.165, 0.06], [-0.2, 0.37], [-0.225, 0.76], [-0.305, 0.76], [-0.275, 0.37], [-0.255, 0.06]];

// các đoạn theo chiều dài : đầu / sọc / đầu (khe mảnh) / giữa / …
function doan() {
  const h = DAI / 2, a = h - 0.285, b = a - 0.026, c = b - 0.014;
  return [['dau', -h, -a], ['soc', -a, -b], ['dau', -b, -c], ['giua', -c, c], ['dau', c, b], ['soc', b, a], ['dau', a, h]];
}

// texture chữ (nền trong suốt), vẽ trên canvas ; trả về { tex, ve(chu) }
export function bangChu(bo) {
  const W = 1024, H = 340, cv = document.createElement('canvas'); cv.width = W; cv.height = H;   // tỉ lệ = tấm chữ 0,84 × 0,28 m
  const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const F = '"Arial Black", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  // chia n dòng cho đều (dòng dài nhất ngắn nhất)
  function chia(mots, n) {
    let best = null;
    const rec = (i, k, acc) => {
      if (k === 1) { const ls = [...acc, mots.slice(i).join(' ')], w = Math.max(...ls.map(l => g.measureText(l).width)); if (!best || w < best.w) best = { ls, w }; return; }
      for (let j = i + 1; j <= mots.length - k + 1; j++) rec(j, k - 1, [...acc, mots.slice(i, j).join(' ')]);
    };
    rec(0, n, []); return best;
  }
  function ve(chu) {
    const mots = String(chu || '').trim().toUpperCase().split(/\s+/).filter(Boolean);
    g.clearRect(0, 0, W, H);
    if (!mots.length) { tex.needsUpdate = true; return; }
    let pick = null;
    for (let n = 1; n <= Math.min(4, mots.length); n++) {
      for (let size = 120; size >= 24; size -= 3) {
        g.font = `900 ${size}px ${F}`;
        if (n * size * 1.18 > H - 14) continue;
        const b = chia(mots, n);
        if (b.w <= W - 44) { if (!pick || size > pick.size * 1.04) pick = { size, ls: b.ls }; break; }
      }
    }
    if (!pick) { g.font = `900 24px ${F}`; pick = { size: 24, ls: chia(mots, Math.min(4, mots.length)).ls }; }
    const { size, ls } = pick;
    g.font = `900 ${size}px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const y0 = H / 2 - (ls.length - 1) * size * 1.18 / 2;
    g.fillStyle = BO_MAU[bo].chu; g.globalAlpha = 0.96;
    ls.forEach((l, i) => g.fillText(l, W / 2, y0 + i * size * 1.18, W - 40));
    g.globalAlpha = 1;
    tex.needsUpdate = true;
  }
  return { tex, ve, cv };
}

// ghế hoàn chỉnh. Trả về THREE.Group (đơn vị mét) + { ve(chu) } pour changer le texte.
export function taoGhe(bo = 0, chu = CHU_DAU) {
  const m = vatLieu(bo), G = new THREE.Group(); G.name = 'ghe_da_' + (bo + 1);
  const them = (geo, mat, nom) => { const o = new THREE.Mesh(geo, mat); o.name = nom; o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  // mặt ngồi
  for (const [k, x0, x1] of doan()) them(dun(MAT_NGOI, x0, x1, k === 'dau' && Math.abs(x0) > 0.7 || Math.abs(x1) > 0.7 ? 0.008 : 0), m[k], 'mat_ngoi_' + k);
  // lưng ghế (nhóm nghiêng ra sau quanh mép dưới)
  const L = new THREE.Group(); L.name = 'lung_ghe'; L.position.set(0, LUNG_Y0, LUNG_Z); L.rotation.x = -NGHIENG; G.add(L);
  const lung = LUNG.map(([z, y]) => [z, y - LUNG_Y0]);
  for (const [k, x0, x1] of doan()) { const o = them(dun(lung, x0, x1, Math.abs(x0) > 0.7 || Math.abs(x1) > 0.7 ? 0.008 : 0), m[k], 'lung_' + k); G.remove(o); L.add(o); }
  // chữ : tấm phẳng sát mặt trước phần giữa
  const bc = bangChu(bo); bc.ve(chu);
  const c = doan()[3], w = c[2] - c[1] - 0.02, h = LUNG_Y1 - LUNG_Y0 - 0.03;
  const chuMat = new THREE.MeshStandardMaterial({ map: bc.tex, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false, name: 'chu_son' });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), chuMat); pl.name = 'chu';
  pl.position.set(0, h / 2 + 0.012, 0.0015); L.add(pl);
  // chân : hai bên
  for (const sx of [-1, 1]) {
    const x = sx * (DAI / 2 - 0.2);
    them(dun(CHAN_TRUOC, x - 0.045, x + 0.045, 0.006), m.chan, 'chan_truoc');
    them(dun(COT_SAU, x - 0.045, x + 0.045, 0.006), m.chan, 'cot_sau');
  }
  G.userData.ghe = { bo, ve: bc.ve, canvas: bc.cv };
  return G;
}
