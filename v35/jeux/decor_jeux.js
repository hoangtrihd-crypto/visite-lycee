// Bàn cờ et quân cờ pour cờ vua et cờ caro, posés sur la même bàn nhựa que le cờ tướng (v10/decor.js).
// Repère : mètres, y vers le haut, centre de la table à l'origine ; le premier joueur (Trắng / X) est vers +z.
import * as THREE from 'three';
import { BAN } from '../../v10/decor.js';

export const E_PLATEAU = 0.016;
export const Y_JEU = BAN.h + E_PLATEAU;   // dessus des plateaux

function texture(cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function veines(g, x, y, w, h, fonce, n, a = 0.1) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < n; i++) {
    const y0 = y + Math.random() * h, amp = 2 + Math.random() * 6, f = 0.004 + Math.random() * 0.01, ph = Math.random() * 6;
    g.strokeStyle = fonce; g.globalAlpha = 0.03 + Math.random() * a; g.lineWidth = 1 + Math.random() * 2;
    g.beginPath(); for (let xx = x; xx <= x + w; xx += 6) { const yy = y0 + Math.sin(xx * f + ph) * amp; xx === x ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
}
function plaque(l, p, matDessus) {
  const grp = new THREE.Group();
  const bois = new THREE.MeshStandardMaterial({ color: 0x6b3f1d, roughness: 0.55 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, E_PLATEAU, p), [bois, bois, matDessus, bois, bois, bois]);
  m.position.y = BAN.h + E_PLATEAU / 2; m.castShadow = m.receiveShadow = true; grp.add(m);
  return grp;
}

// ================= cờ vua =================
export const CV = 0.05;                     // côté d'une case
export const BORD_CV = 0.03;
export const L_CV = 8 * CV + 2 * BORD_CV;
export const caseVua = sq => [((sq & 7) - 3.5) * CV, ((sq >> 3) - 3.5) * CV];

export function creerBanCoVua() {
  const W = 1024, k = W / L_CV, cv = document.createElement('canvas'); cv.width = cv.height = W;
  const g = cv.getContext('2d');
  g.fillStyle = '#5a3418'; g.fillRect(0, 0, W, W); veines(g, 0, 0, W, W, '#2a1406', 90, 0.15);
  const b0 = BORD_CV * k, s = CV * k;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const fonce = (r + c) & 1, x = b0 + c * s, y = b0 + r * s;
    g.fillStyle = fonce ? '#a8703c' : '#f0d9b0'; g.fillRect(x, y, s, s);
    veines(g, x, y, s, s, fonce ? '#5d3412' : '#b88a50', 6, 0.12);
  }
  g.strokeStyle = '#2a1406'; g.lineWidth = 4; g.strokeRect(b0, b0, 8 * s, 8 * s);
  g.fillStyle = '#f3e2c0'; g.font = `${Math.round(b0 * 0.55)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const l = String.fromCharCode(97 + i), n = String(8 - i);
    g.fillText(l, b0 + (i + 0.5) * s, W - b0 / 2);
    g.fillText(n, b0 / 2, b0 + (i + 0.5) * s);
    g.save(); g.translate(b0 + (i + 0.5) * s, b0 / 2); g.rotate(Math.PI); g.fillText(l, 0, 0); g.restore();
    g.save(); g.translate(W - b0 / 2, b0 + (i + 0.5) * s); g.rotate(Math.PI); g.fillText(n, 0, 0); g.restore();
  }
  return plaque(L_CV, L_CV, new THREE.MeshStandardMaterial({ map: texture(cv), roughness: 0.35, metalness: 0 }));
}

// profils de révolution (rayon, hauteur) en mètres
const arc = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const SOCLE = [[0, 0], [0.0165, 0], [0.0168, 0.002], [0.0165, 0.0045], [0.014, 0.0055], [0.0135, 0.0075], [0.0115, 0.009]];
const PROFILS = {
  P: [...SOCLE, [0.0075, 0.012], [0.0055, 0.022], [0.0085, 0.0235], [0.0085, 0.0255], [0.005, 0.0265], ...arc(0, 0.0325, 0.0068, -1.2, Math.PI / 2, 8)],
  R: [...SOCLE, [0.0105, 0.012], [0.0095, 0.034], [0.0125, 0.036], [0.0125, 0.046], [0.0085, 0.046], [0.0085, 0.042], [0, 0.042]],
  B: [...SOCLE, [0.008, 0.013], [0.0055, 0.034], [0.009, 0.0355], [0.009, 0.0375], [0.006, 0.039], ...arc(0, 0.048, 0.0085, -1.1, 1.25, 8), ...arc(0, 0.0605, 0.0028, -1.2, Math.PI / 2, 5)],
  Q: [...SOCLE, [0.009, 0.013], [0.006, 0.044], [0.0105, 0.046], [0.0105, 0.048], [0.007, 0.05], [0.0115, 0.06], [0.009, 0.062], ...arc(0, 0.063, 0.0045, -0.3, Math.PI / 2, 5)],
  K: [...SOCLE, [0.0095, 0.013], [0.0065, 0.048], [0.011, 0.05], [0.011, 0.052], [0.0075, 0.054], [0.011, 0.064], [0.0105, 0.067], [0, 0.068]],
  N: [...SOCLE, [0.0105, 0.012], [0.0105, 0.014], [0, 0.014]],
};
const geoms = {};
function geomPiece(t) {
  if (geoms[t]) return geoms[t];
  const parts = [new THREE.LatheGeometry(PROFILS[t].map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)), 32)];
  if (t === 'R') for (let i = 0; i < 6; i++) {   // créneaux
    const g = new THREE.BoxGeometry(0.0045, 0.006, 0.004); const a = i / 6 * Math.PI * 2;
    g.rotateY(-a); g.translate(Math.cos(a) * 0.0105, 0.049, Math.sin(a) * 0.0105); parts.push(g);
  }
  if (t === 'Q') for (let i = 0; i < 8; i++) { const g = new THREE.SphereGeometry(0.0019, 10, 8); const a = i / 8 * Math.PI * 2; g.translate(Math.cos(a) * 0.0108, 0.0615, Math.sin(a) * 0.0108); parts.push(g); }
  if (t === 'K') { const v = new THREE.BoxGeometry(0.0035, 0.014, 0.0035); v.translate(0, 0.074, 0); const h = new THREE.BoxGeometry(0.01, 0.0035, 0.0035); h.translate(0, 0.075, 0); parts.push(v, h); }
  if (t === 'N') {   // tête de cheval extrudée, museau vers −z (vers l'adversaire de Trắng)
    const sh = new THREE.Shape();
    const pts = [[-0.0105, 0], [0.0105, 0], [0.009, 0.01], [0.0045, 0.015], [0.0105, 0.021], [0.0185, 0.026], [0.0195, 0.031], [0.016, 0.034], [0.009, 0.036], [0.005, 0.041], [0.0015, 0.046], [-0.002, 0.043], [-0.007, 0.038], [-0.011, 0.03], [-0.0125, 0.018], [-0.012, 0.008]];
    pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0018, bevelSegments: 3, curveSegments: 4 });
    g.translate(0, 0, -0.004); g.rotateY(Math.PI / 2); g.translate(0, 0.013, 0); parts.push(g);
  }
  const g = parts.length > 1 ? fusion(parts) : parts[0];
  g.computeVertexNormals();
  geoms[t] = g; return g;
}
function fusion(geos) {   // petite fusion (évite d'importer BufferGeometryUtils)
  const gs = geos.map(g => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of gs) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3); let o = 0;
  for (const g of gs) { pos.set(g.attributes.position.array, o); o += g.attributes.position.count * 3; }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); return r;
}
const matsVua = {};
export function creerPieceVua(code) {
  const blanc = code === code.toUpperCase(), t = code.toUpperCase();
  const cle = blanc ? 'w' : 'b';
  matsVua[cle] = matsVua[cle] || new THREE.MeshPhysicalMaterial(blanc ? { color: 0xf1e4c6, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 } : { color: 0x2c1f17, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const mat = matsVua[cle].clone(); mat.emissive = new THREE.Color(0);
  const m = new THREE.Mesh(geomPiece(t), mat); m.castShadow = true; m.receiveShadow = true;
  const grp = new THREE.Group(); grp.add(m);
  grp.userData.matDessus = mat;
  if (!blanc) grp.rotation.y = Math.PI;   // le mã Đen regarde vers Trắng
  return grp;
}

// ================= cờ caro =================
export const NC = 15, CC = 0.031, BORD_CC = 0.018;
export const L_CC = NC * CC + 2 * BORD_CC;
export const caseCaro = sq => [((sq % NC) - (NC - 1) / 2) * CC, (((sq / NC) | 0) - (NC - 1) / 2) * CC];
export function creerBanCaro() {
  const W = 1024, k = W / L_CC, cv = document.createElement('canvas'); cv.width = cv.height = W;
  const g = cv.getContext('2d');
  g.fillStyle = '#f7f3e6'; g.fillRect(0, 0, W, W);   // giấy kẻ ô
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,100,60,${Math.random() * 0.05})`; g.fillRect(Math.random() * W, Math.random() * W, 2, 2); }
  const b0 = BORD_CC * k, s = CC * k;
  g.strokeStyle = '#6f93c8'; g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= NC; i++) { g.moveTo(b0 + i * s, b0); g.lineTo(b0 + i * s, W - b0); g.moveTo(b0, b0 + i * s); g.lineTo(W - b0, b0 + i * s); }
  g.stroke();
  g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.strokeRect(b0 * 0.45, b0 * 0.45, W - b0 * 0.9, W - b0 * 0.9);   // marge rouge du cahier
  g.fillStyle = '#7a8aa6'; g.font = `${Math.round(b0 * 0.5)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < NC; i++) { g.fillText(String.fromCharCode(65 + i), b0 + (i + 0.5) * s, W - b0 * 0.72 + b0 * 0.25); g.fillText(String(NC - i), b0 * 0.72 - b0 * 0.25, b0 + (i + 0.5) * s); }
  return plaque(L_CC, L_CC, new THREE.MeshStandardMaterial({ map: texture(cv), roughness: 0.85 }));
}
let gX, gO;
const matsCaro = {};
export function creerPieceCaro(code) {   // 'X' (đỏ) ou 'O' (xanh)
  const x = code === 'X';
  if (!gX) {
    const a = new THREE.BoxGeometry(0.025, 0.005, 0.0058); a.rotateY(Math.PI / 4); a.translate(0, 0.0025, 0);
    const b = new THREE.BoxGeometry(0.025, 0.005, 0.0058); b.rotateY(-Math.PI / 4); b.translate(0, 0.0025, 0);
    gX = fusion([a, b]); gX.computeVertexNormals();
    gO = new THREE.TorusGeometry(0.0088, 0.003, 10, 28); gO.rotateX(Math.PI / 2); gO.translate(0, 0.003, 0);
  }
  matsCaro[code] = matsCaro[code] || new THREE.MeshPhysicalMaterial({ color: x ? 0xd0202a : 0x1f5fd0, roughness: 0.35, clearcoat: 0.5 });
  const mat = matsCaro[code].clone(); mat.emissive = new THREE.Color(0);
  const m = new THREE.Mesh(x ? gX : gO, mat); m.castShadow = true;
  const grp = new THREE.Group(); grp.add(m); grp.userData.matDessus = mat;
  return grp;
}
