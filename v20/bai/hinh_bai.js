// Hình các lá bài (v18) : vẽ một lần cả bộ 52 lá + mặt lưng lên một tấm canvas (atlas),
// dùng cho lá bài 3D trên bàn (texture) và lá bài trên tay (ảnh nền CSS).
import * as THREE from 'three';
import { gia, chat, CHAT, TEN_SO } from './moteurs/cartes.js';

export const W = 140, H = 196, COT = 13;        // kích thước một lá trong atlas (px), 13 cột × 5 hàng
export const LUNG = 52;                        // ô thứ 52 = mặt lưng
const DO = '#c8102e', DEN = '#161616';
let atlas = null, url = null, tex = null;

// vị trí các chấm (pip) cho 2..10, theo khung 0..1
const PIP = {
  2: [[.5, .2], [.5, .8]], 3: [[.5, .2], [.5, .5], [.5, .8]],
  4: [[.3, .2], [.7, .2], [.3, .8], [.7, .8]], 5: [[.3, .2], [.7, .2], [.5, .5], [.3, .8], [.7, .8]],
  6: [[.3, .2], [.7, .2], [.3, .5], [.7, .5], [.3, .8], [.7, .8]], 7: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.3, .8], [.7, .8]],
  8: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.5, .65], [.3, .8], [.7, .8]],
  9: [[.3, .18], [.7, .18], [.3, .39], [.7, .39], [.5, .5], [.3, .61], [.7, .61], [.3, .82], [.7, .82]],
  10: [[.3, .18], [.7, .18], [.5, .29], [.3, .39], [.7, .39], [.3, .61], [.7, .61], [.5, .71], [.3, .82], [.7, .82]],
};
function vien(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function veLa(g, x0, y0, id) {
  g.save(); g.translate(x0, y0);
  // nền trắng ngà, viền xám
  vien(g, 2, 2, W - 4, H - 4, 12); g.fillStyle = '#fbfaf5'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#9a968c'; g.stroke();
  if (id === LUNG) {
    vien(g, 9, 9, W - 18, H - 18, 8); g.fillStyle = '#9b1b22'; g.fill();
    g.save(); g.clip();
    g.strokeStyle = 'rgba(255,215,140,.55)'; g.lineWidth = 2;
    for (let k = -H; k < W + H; k += 12) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + H, H); g.stroke(); g.beginPath(); g.moveTo(k, H); g.lineTo(k + H, 0); g.stroke(); }
    g.restore();
    vien(g, 9, 9, W - 18, H - 18, 8); g.lineWidth = 3; g.strokeStyle = '#f2d28a'; g.stroke();
    // ô giữa : chữ « NT »
    g.fillStyle = '#f7e7c0'; g.beginPath(); g.ellipse(W / 2, H / 2, 30, 22, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9b1b22'; g.font = 'bold 26px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NT', W / 2, H / 2 + 1);
    g.restore(); return;
  }
  const v = gia(id), s = chat(id), mau = s >= 2 ? DO : DEN, sy = CHAT[s], so = TEN_SO[v];
  g.fillStyle = mau; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const goc = () => {
    g.font = `bold ${so === '10' ? 30 : 34}px Arial,Helvetica,sans-serif`; g.fillText(so, 22, 38);
    g.font = '28px "Segoe UI Symbol","DejaVu Sans",Arial,sans-serif'; g.fillText(sy, 22, 66);
  };
  goc(); g.save(); g.translate(W, H); g.rotate(Math.PI); goc(); g.restore();
  const kx = 38, ky = 26, kw = W - 76, kh = H - 52;   // khung giữa
  if (v >= 2 && v <= 10) {
    g.font = `${v >= 9 ? 30 : 34}px "Segoe UI Symbol","DejaVu Sans",Arial,sans-serif`; g.textBaseline = 'middle';
    for (const [px, py] of PIP[v]) {
      g.save(); g.translate(kx + px * kw, ky + py * kh); if (py > 0.55) g.rotate(Math.PI); g.fillText(sy, 0, 2); g.restore();
    }
  } else if (v === 1) {
    g.font = `${s === 0 ? 92 : 72}px "Segoe UI Symbol","DejaVu Sans",Arial,sans-serif`; g.textBaseline = 'middle'; g.fillText(sy, W / 2, H / 2 + 4);
  } else {   // J Q K : khung màu, chữ lớn, hai chất
    vien(g, kx - 4, ky, kw + 8, kh, 6); g.fillStyle = s >= 2 ? '#fde9d6' : '#e3ecf7'; g.fill(); g.lineWidth = 2; g.strokeStyle = mau; g.stroke();
    g.fillStyle = s >= 2 ? '#f3c34d' : '#f3c34d';
    // vương miện / mũ đơn giản
    const cx = W / 2, cy = ky + 40;
    g.beginPath();
    if (v === 13) { g.moveTo(cx - 22, cy + 8); g.lineTo(cx - 22, cy - 10); g.lineTo(cx - 11, cy); g.lineTo(cx, cy - 16); g.lineTo(cx + 11, cy); g.lineTo(cx + 22, cy - 10); g.lineTo(cx + 22, cy + 8); }
    else if (v === 12) { g.moveTo(cx - 18, cy + 8); g.quadraticCurveTo(cx - 20, cy - 12, cx, cy - 14); g.quadraticCurveTo(cx + 20, cy - 12, cx + 18, cy + 8); }
    else { g.moveTo(cx - 18, cy + 8); g.lineTo(cx - 12, cy - 8); g.lineTo(cx + 14, cy - 12); g.lineTo(cx + 18, cy + 8); }
    g.closePath(); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#7a5a10'; g.stroke();
    g.fillStyle = mau; g.font = 'bold 54px Georgia,serif'; g.textBaseline = 'middle'; g.fillText(so, cx, ky + kh * 0.62);
    g.font = '24px "Segoe UI Symbol","DejaVu Sans",Arial,sans-serif'; g.fillText(sy, cx, ky + kh - 16);
  }
  g.restore();
}
export function atlasBai() {
  if (atlas) return atlas;
  atlas = document.createElement('canvas'); atlas.width = 2048; atlas.height = 1024;
  const g = atlas.getContext('2d');
  for (let i = 0; i <= 52; i++) veLa(g, (i % COT) * W, Math.floor(i / COT) * H, i);
  return atlas;
}
export function urlAtlas() { if (!url) url = atlasBai().toDataURL('image/png'); return url; }
export function textureBai() {
  if (tex) return tex;
  tex = new THREE.CanvasTexture(atlasBai()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  return tex;
}
// style CSS d'une carte de largeur w (px) : background = atlas
export function styleLa(id, w) {
  const k = w / W, i = id == null ? LUNG : id;
  return `background-image:url(${urlAtlas()});background-size:${2048 * k}px ${1024 * k}px;background-position:-${(i % COT) * W * k}px -${Math.floor(i / COT) * H * k}px;width:${w}px;height:${H * k}px`;
}

// ---------- lá bài 3D : un mesh par carte, mặt trước + mặt lưng ----------
export const LA_W = 0.066, LA_H = LA_W * H / W, LA_E = 0.0006;   // mètres
const geos = new Map();
function geoLa(id) {
  if (geos.has(id)) return geos.get(id);
  // deux faces : dessus = la carte (vers +y), dessous = le dos
  const g = new THREE.BufferGeometry();
  const w = LA_W / 2, h = LA_H / 2, uv = (i, u, v) => [((i % COT) * W + u * W) / 2048, 1 - (Math.floor(i / COT) * H + v * H) / 1024];
  const P = [], U = [];
  const quad = (y, i, dos) => {
    const c = [[-w, -h], [w, -h], [w, h], [-w, h]], t = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const ordre = dos ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];   // dessus : normale +y ; dos : normale −y
    for (const k of ordre) { P.push(c[k][0], y, c[k][1]); U.push(...uv(i, dos ? 1 - t[k][0] : t[k][0], t[k][1])); }
  };
  quad(LA_E / 2, id, false); quad(-LA_E / 2, LUNG, true);
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.computeVertexNormals();
  geos.set(id, g); return g;
}
let matLa = null;
export function creerLa(id) {   // id 0..51, ou null = carte inconnue (dos des deux côtés)
  matLa = matLa || new THREE.MeshStandardMaterial({ map: textureBai(), roughness: 0.55 });
  const m = new THREE.Mesh(geoLa(id == null ? LUNG : id), matLa);
  m.castShadow = true; m.receiveShadow = true; m.userData.la = id;
  return m;
}
