// Cờ tướng 3D — décor : vỉa hè, bàn nhựa, ghế đẩu nhựa, bàn cờ, quân cờ, ấm trà.
// Unités : mètres, Y vers le haut. Le côté Đỏ (rouge) est vers +Z.
import * as THREE from 'three';

export const S = 0.046;            // écart entre deux lignes du bàn cờ
export const BAN = { h: 0.46, cote: 0.64 };   // bàn nhựa
export const PLATEAU = { l: 9 * S + 0.04, p: 10 * S + 0.045, e: 0.016 };
export const Y_PLATEAU = BAN.h + PLATEAU.e;   // dessus du bàn cờ
export const PIECE = { r: 0.0205, h: 0.015 };

export const NOMS = {
  K: ['帥', '將', 'Tướng'], A: ['仕', '士', 'Sĩ'], B: ['相', '象', 'Tượng'],
  R: ['俥', '車', 'Xe'], N: ['傌', '馬', 'Mã'], C: ['炮', '砲', 'Pháo'], P: ['兵', '卒', 'Tốt'],
};
export const POLICE = '"ChuCo","KaiTi","STKaiti","Kaiti TC","Noto Serif CJK TC","Noto Sans CJK TC","Microsoft JhengHei",serif';

export async function chargerPolice() {
  try {
    const f = new FontFace('ChuCo', `url(${new URL('chu.woff2', import.meta.url)})`);
    await f.load(); document.fonts.add(f);
  } catch (e) { console.warn('police', e); }
}

// colonne c (0..8), rangée r (0 = fond Đen, 9 = fond Đỏ) → position monde
export function caseVersXZ(c, r) { return [(c - 4) * S, (r - 4.5) * S]; }

// ---------- textures dessinées ----------
function bruit(ctx, w, h, n, a, coul) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = coul ? coul(Math.random()) : `rgba(0,0,0,${Math.random() * a})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}
function texture(cv, rep, aniso = 8) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); }
  return t;
}
function veinesBois(ctx, w, h, base, fonce, n = 70) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const y0 = Math.random() * h, amp = 4 + Math.random() * 14, f = 0.002 + Math.random() * 0.006, ph = Math.random() * 6;
    ctx.strokeStyle = fonce; ctx.globalAlpha = 0.05 + Math.random() * 0.12; ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1) * amp * 0.3; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function textureBanCo() {
  const W = 1024, H = Math.round(W * PLATEAU.p / PLATEAU.l);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  veinesBois(g, W, H, '#e4bf80', '#8a5a26', 110);
  const k = W / PLATEAU.l, s = S * k;               // px par mètre, px par case
  const x0 = W / 2 - 4 * s, y0 = H / 2 - 4.5 * s;
  const X = c => x0 + c * s, Y = r => y0 + r * s;
  g.strokeStyle = '#3b230f'; g.lineCap = 'square';
  // cadre double
  g.lineWidth = 7; g.strokeRect(X(0) - 12, Y(0) - 12, 8 * s + 24, 9 * s + 24);
  g.lineWidth = 3;
  g.beginPath();
  for (let r = 0; r < 10; r++) { g.moveTo(X(0), Y(r)); g.lineTo(X(8), Y(r)); }
  for (let c = 0; c < 9; c++) {
    if (c === 0 || c === 8) { g.moveTo(X(c), Y(0)); g.lineTo(X(c), Y(9)); }
    else { g.moveTo(X(c), Y(0)); g.lineTo(X(c), Y(4)); g.moveTo(X(c), Y(5)); g.lineTo(X(c), Y(9)); }
  }
  // cung (palais)
  g.moveTo(X(3), Y(0)); g.lineTo(X(5), Y(2)); g.moveTo(X(5), Y(0)); g.lineTo(X(3), Y(2));
  g.moveTo(X(3), Y(7)); g.lineTo(X(5), Y(9)); g.moveTo(X(5), Y(7)); g.lineTo(X(3), Y(9));
  g.stroke();
  // repères des pháo et des tốt
  const d = s * 0.1, L = s * 0.22;
  g.lineWidth = 2.5;
  const marque = (c, r) => {
    for (const sx of [-1, 1]) {
      if ((sx < 0 && c === 0) || (sx > 0 && c === 8)) continue;
      for (const sy of [-1, 1]) {
        const cx = X(c) + sx * d, cy = Y(r) + sy * d;
        g.beginPath(); g.moveTo(cx + sx * L, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + sy * L); g.stroke();
      }
    }
  };
  for (const r of [2, 7]) { marque(1, r); marque(7, r); }
  for (const r of [3, 6]) for (const c of [0, 2, 4, 6, 8]) marque(c, r);
  // sông : 楚河 漢界
  g.fillStyle = '#4a2a10'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${Math.round(s * 0.62)}px ${POLICE}`;
  const yr = (Y(4) + Y(5)) / 2;
  const txt = (t, x, rot) => { g.save(); g.translate(x, yr); g.rotate(rot); g.fillText(t, 0, 0); g.restore(); };
  txt('楚', X(1), 0); txt('河', X(2), 0); txt('漢', X(6), Math.PI); txt('界', X(7), Math.PI);
  bruit(g, W, H, 6000, 0.06);
  return texture(cv);
}

const texPieces = {};
function texturePiece(type, rouge) {
  const cle = type + (rouge ? 'r' : 'n');
  if (texPieces[cle]) return texPieces[cle];
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(N * 0.42, N * 0.38, 10, N / 2, N / 2, N / 2);
  gr.addColorStop(0, '#f6e2b6'); gr.addColorStop(1, '#d9b277');
  g.fillStyle = gr; g.fillRect(0, 0, N, N);
  // veines fines
  for (let i = 0; i < 18; i++) {
    g.strokeStyle = `rgba(120,70,20,${0.05 + Math.random() * 0.08})`; g.lineWidth = 1 + Math.random() * 2;
    g.beginPath(); const y = Math.random() * N; g.moveTo(0, y); g.bezierCurveTo(N * 0.3, y + 10, N * 0.6, y - 10, N, y + Math.random() * 8); g.stroke();
  }
  const coul = rouge ? '#b3131a' : '#1d1a17';
  g.strokeStyle = coul; g.lineWidth = 7;
  g.beginPath(); g.arc(N / 2, N / 2, N * 0.40, 0, 7); g.stroke();
  g.fillStyle = coul; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${Math.round(N * 0.56)}px ${POLICE}`;
  g.fillText(NOMS[type][rouge ? 0 : 1], N / 2, N / 2 + N * 0.02);
  const t = texture(cv); texPieces[cle] = t; return t;
}

// ---------- matériaux ----------
const plastique = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0 });

// ---------- ghế đẩu nhựa (tabouret bas vietnamien) ----------
export function creerGhe(couleur = 0xc8161d) {
  const grp = new THREE.Group();
  const mat = plastique(couleur);
  const H = 0.27, e = 0.018;               // hauteur, épaisseur de l'assise
  const TW = 0.262, BW = 0.31, t = 0.009;   // largeur haut / bas d'un côté, épaisseur de paroi
  const hp = H - e;                          // hauteur des parois
  const theta = Math.atan(((BW - TW) / 2) / hp);
  // une paroi avec l'arche découpée
  const aw = 0.16, ah = 0.17;
  const sh = new THREE.Shape();
  sh.moveTo(-BW / 2 + 0.006, 0); sh.lineTo(-aw / 2, 0); sh.lineTo(-aw / 2, ah - aw / 2);
  sh.absarc(0, ah - aw / 2, aw / 2, Math.PI, 0, true);
  sh.lineTo(aw / 2, 0); sh.lineTo(BW / 2 - 0.006, 0);
  sh.lineTo(TW / 2 - 0.006, hp / Math.cos(theta)); sh.lineTo(-TW / 2 + 0.006, hp / Math.cos(theta)); sh.closePath();
  // petites fentes décoratives au-dessus de l'arche
  for (let i = -2; i <= 2; i++) {
    const h = new THREE.Path(); const x = i * 0.028, y = ah + 0.035;
    h.moveTo(x - 0.007, y); h.lineTo(x + 0.007, y); h.lineTo(x + 0.007, y + 0.03); h.lineTo(x - 0.007, y + 0.03); h.closePath();
    sh.holes.push(h);
  }
  const gParoi = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 20 });
  for (let i = 0; i < 4; i++) {
    const pivot = new THREE.Group(); pivot.rotation.y = i * Math.PI / 2; grp.add(pivot);
    const m = new THREE.Mesh(gParoi, mat);
    m.position.set(0, 0, BW / 2 - t); m.rotation.x = -theta;
    m.castShadow = m.receiveShadow = true; pivot.add(m);
  }
  // montants d'angle arrondis
  const gAngle = new THREE.CylinderGeometry(0.011, 0.013, hp / Math.cos(theta) * 1.0, 10);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const m = new THREE.Mesh(gAngle, mat);
    const xb = sx * (BW / 2 - 0.012), zb = sz * (BW / 2 - 0.012), xt = sx * (TW / 2 - 0.012), zt = sz * (TW / 2 - 0.012);
    m.position.set((xb + xt) / 2, hp / 2, (zb + zt) / 2);
    const dir = new THREE.Vector3(xt - xb, hp, zt - zb).normalize();
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    m.castShadow = true; grp.add(m);
  }
  // assise : carré arrondi, poignée ovale + fentes
  const C = 0.29, rc = 0.045;
  const as = new THREE.Shape();
  as.moveTo(-C / 2 + rc, -C / 2); as.lineTo(C / 2 - rc, -C / 2); as.quadraticCurveTo(C / 2, -C / 2, C / 2, -C / 2 + rc);
  as.lineTo(C / 2, C / 2 - rc); as.quadraticCurveTo(C / 2, C / 2, C / 2 - rc, C / 2);
  as.lineTo(-C / 2 + rc, C / 2); as.quadraticCurveTo(-C / 2, C / 2, -C / 2, C / 2 - rc);
  as.lineTo(-C / 2, -C / 2 + rc); as.quadraticCurveTo(-C / 2, -C / 2, -C / 2 + rc, -C / 2);
  const poignee = new THREE.Path(); poignee.absellipse(0, 0, 0.045, 0.014, 0, Math.PI * 2, false); as.holes.push(poignee);
  for (const a of [0, 1, 2, 3]) for (let i = -1; i <= 1; i++) {
    const h = new THREE.Path(); const ang = a * Math.PI / 2;
    const u = i * 0.032, v = 0.085, w = 0.009, l = 0.032;
    const pts = [[u - w, v - l], [u + w, v - l], [u + w, v + l], [u - w, v + l]].map(([x, y]) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)]);
    h.moveTo(...pts[0]); h.lineTo(...pts[1]); h.lineTo(...pts[2]); h.lineTo(...pts[3]); h.closePath(); as.holes.push(h);
  }
  const gAs = new THREE.ExtrudeGeometry(as, { depth: e - 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 3, curveSegments: 16 });
  gAs.rotateX(-Math.PI / 2);
  const assise = new THREE.Mesh(gAs, mat); assise.position.y = hp + 0.003;
  assise.castShadow = assise.receiveShadow = true; grp.add(assise);
  // jupe sous l'assise
  const jupe = new THREE.Mesh(new THREE.BoxGeometry(TW + 0.012, 0.022, TW + 0.012), mat);
  jupe.position.y = hp - 0.008; jupe.castShadow = true; grp.add(jupe);
  grp.userData.hauteur = H;
  return grp;
}

// ---------- bàn nhựa vuông thấp ----------
export function creerBan(couleur = 0x1f63c4) {
  const grp = new THREE.Group();
  const mat = plastique(couleur);
  const C = BAN.cote, H = BAN.h, e = 0.022, rc = 0.06;
  const sh = new THREE.Shape();
  sh.moveTo(-C / 2 + rc, -C / 2); sh.lineTo(C / 2 - rc, -C / 2); sh.quadraticCurveTo(C / 2, -C / 2, C / 2, -C / 2 + rc);
  sh.lineTo(C / 2, C / 2 - rc); sh.quadraticCurveTo(C / 2, C / 2, C / 2 - rc, C / 2);
  sh.lineTo(-C / 2 + rc, C / 2); sh.quadraticCurveTo(-C / 2, C / 2, -C / 2, C / 2 - rc);
  sh.lineTo(-C / 2, -C / 2 + rc); sh.quadraticCurveTo(-C / 2, -C / 2, -C / 2 + rc, -C / 2);
  const gTop = new THREE.ExtrudeGeometry(sh, { depth: e - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 3, curveSegments: 16 });
  gTop.rotateX(-Math.PI / 2);
  const top = new THREE.Mesh(gTop, mat); top.position.y = H - e + 0.004; top.castShadow = top.receiveShadow = true; grp.add(top);
  // jupe (rebord) sous le plateau
  const j = 0.05, ins = 0.035;
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; grp.add(p);
    const m = new THREE.Mesh(new THREE.BoxGeometry(C - 2 * ins - 0.04, j, 0.008), mat);
    m.position.set(0, H - e - j / 2 + 0.004, C / 2 - ins); m.castShadow = true; p.add(m);
    // nervures
    for (let k = -3; k <= 3; k++) {
      const n = new THREE.Mesh(new THREE.BoxGeometry(0.006, j * 0.9, 0.02), mat);
      n.position.set(k * 0.07, H - e - j / 2, C / 2 - ins - 0.012); p.add(n);
    }
  }
  // pieds en U légèrement écartés
  const hL = H - e;
  const pied = new THREE.Shape();
  pied.moveTo(-0.028, 0); pied.lineTo(0.028, 0); pied.lineTo(0.028, 0.006); pied.lineTo(-0.02, 0.006); pied.lineTo(-0.02, 0.05);
  pied.lineTo(-0.028, 0.05); pied.closePath();
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const g = new THREE.Group();
    g.position.set(sx * (C / 2 - ins - 0.01), hL, sz * (C / 2 - ins - 0.01));
    g.rotation.y = Math.atan2(sx, sz) + Math.PI;  // ouverture vers l'intérieur
    const leg = new THREE.Mesh(new THREE.ExtrudeGeometry(pied, { depth: hL, bevelEnabled: false }), mat);
    leg.rotation.x = Math.PI / 2; leg.position.set(0, 0, 0);
    // évasement
    const ev = new THREE.Group(); ev.rotation.x = -0.07; ev.add(leg); g.add(ev);
    leg.castShadow = true;
    // patin
    const patin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.01, 12), mat);
    patin.position.set(0, -hL + 0.005, 0.003); ev.add(patin);
    grp.add(g);
  }
  return grp;
}

// ---------- bàn cờ ----------
export function creerBanCo() {
  const grp = new THREE.Group();
  const bois = new THREE.MeshStandardMaterial({ color: 0xb98a4f, roughness: 0.6 });
  const dessus = new THREE.MeshStandardMaterial({ map: textureBanCo(), roughness: 0.55 });
  const g = new THREE.BoxGeometry(PLATEAU.l, PLATEAU.e, PLATEAU.p);
  const m = new THREE.Mesh(g, [bois, bois, dessus, bois, bois, bois]);
  m.position.y = BAN.h + PLATEAU.e / 2; m.castShadow = m.receiveShadow = true;
  grp.add(m);
  return grp;
}

// ---------- quân cờ ----------
let gCorps, gDessus, matCorps;
export function creerPiece(type, rouge) {
  if (!gCorps) {
    const r = PIECE.r, h = PIECE.h, b = 0.0028;
    const pts = [];
    pts.push(new THREE.Vector2(0, 0));
    for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, b + Math.sin(a) * b)); }
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); }
    pts.push(new THREE.Vector2(0, h));
    gCorps = new THREE.LatheGeometry(pts, 40);
    gDessus = new THREE.CircleGeometry(r - b * 0.9, 40); gDessus.rotateX(-Math.PI / 2); gDessus.translate(0, h + 0.0003, 0);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; veinesBois(cv.getContext('2d'), 256, 64, '#dcb478', '#8a5a26', 30);
    matCorps = new THREE.MeshStandardMaterial({ map: texture(cv), roughness: 0.5 });
  }
  const grp = new THREE.Group();
  const c = new THREE.Mesh(gCorps, matCorps); c.castShadow = true; c.receiveShadow = true; grp.add(c);
  const mt = new THREE.MeshStandardMaterial({ map: texturePiece(type, rouge), roughness: 0.42 });
  const d = new THREE.Mesh(gDessus, mt); d.receiveShadow = true; grp.add(d);
  grp.userData.matDessus = mt;
  if (!rouge) grp.rotation.y = Math.PI;    // les chữ Đen regardent le joueur Đen
  return grp;
}

// ---------- ấm trà, chén, ly trà đá ----------
export function creerTheiere() {
  const grp = new THREE.Group();
  const ceram = new THREE.MeshPhysicalMaterial({ color: 0xf2efe6, roughness: 0.2, clearcoat: 0.8 });
  const bleu = new THREE.MeshPhysicalMaterial({ color: 0x2b4f9e, roughness: 0.25, clearcoat: 0.8 });
  const prof = [[0, 0], [0.04, 0], [0.052, 0.012], [0.06, 0.04], [0.056, 0.07], [0.04, 0.088], [0.03, 0.092], [0.03, 0.096], [0, 0.096]].map(([x, y]) => new THREE.Vector2(x, y));
  const corps = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), ceram); corps.castShadow = true; grp.add(corps);
  const bande = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.012, 32, 1, true), bleu); bande.position.y = 0.045; grp.add(bande);
  const couv = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), ceram); couv.scale.y = 0.35; couv.position.y = 0.094; grp.add(couv);
  const bouton = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), bleu); bouton.position.y = 0.107; grp.add(bouton);
  const bec = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.05, 0.035, 0), new THREE.Vector3(0.08, 0.05, 0), new THREE.Vector3(0.09, 0.085, 0)), 12, 0.007, 10), ceram);
  grp.add(bec);
  const anse = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 8, 20, Math.PI * 1.1), ceram);
  anse.position.set(-0.06, 0.055, 0); anse.rotation.z = Math.PI / 2 + 0.25; grp.add(anse);
  return grp;
}
export function creerChen() {
  const ceram = new THREE.MeshPhysicalMaterial({ color: 0xf4f1e8, roughness: 0.2, clearcoat: 0.8, side: THREE.DoubleSide });
  const prof = [[0, 0], [0.012, 0], [0.013, 0.004], [0.02, 0.028], [0.021, 0.03]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), ceram); m.castShadow = true;
  const the = new THREE.Mesh(new THREE.CircleGeometry(0.0185, 20), new THREE.MeshStandardMaterial({ color: 0x7a5a16, roughness: 0.1 }));
  the.rotation.x = -Math.PI / 2; the.position.y = 0.022; m.add(the);
  return m;
}
export function creerLyTraDa() {
  const grp = new THREE.Group();
  const verre = new THREE.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.11, 24, 1, true), verre); v.position.y = 0.055; grp.add(v);
  const fond = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 24), verre); fond.position.y = 0.004; grp.add(fond);
  const the = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.0275, 0.08, 24), new THREE.MeshPhysicalMaterial({ color: 0xa8641a, roughness: 0.1, transparent: true, opacity: 0.8 }));
  the.position.y = 0.046; the.renderOrder = -1; grp.add(the);
  const glace = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.016, 0.018), glace);
    b.position.set((Math.random() - 0.5) * 0.03, 0.08 + i * 0.006, (Math.random() - 0.5) * 0.03); b.rotation.set(Math.random(), Math.random(), Math.random()); grp.add(b);
  }
  return grp;
}

// ---------- vỉa hè ----------
function textureVisHe() {
  const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d');
  const n = 4, t = N / n;  // 4 x 4 carreaux de 40 cm (1,6 m par répétition)
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = Math.random() * 18 - 9;
    g.fillStyle = `rgb(${158 + v},${92 + v * 0.7},${72 + v * 0.6})`; g.fillRect(i * t, j * t, t, t);
    // motif de terrazzo / gạch lát : 4 cercles
    g.strokeStyle = 'rgba(80,40,30,0.25)'; g.lineWidth = 6;
    g.beginPath(); g.arc(i * t + t / 2, j * t + t / 2, t * 0.32, 0, 7); g.stroke();
    g.beginPath(); g.arc(i * t + t / 2, j * t + t / 2, t * 0.12, 0, 7); g.stroke();
  }
  bruit(g, N, N, 40000, 0.18);
  bruit(g, N, N, 6000, 0, () => `rgba(255,230,210,${Math.random() * 0.15})`);
  g.strokeStyle = '#5e4a40'; g.lineWidth = 5;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, N); g.stroke(); g.beginPath(); g.moveTo(0, i * t); g.lineTo(N, i * t); g.stroke(); }
  // taches d'usure
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(40,25,20,${Math.random() * 0.08})`; g.beginPath(); g.arc(Math.random() * N, Math.random() * N, 20 + Math.random() * 80, 0, 7); g.fill(); }
  return texture(cv, 1);
}
function textureMur() {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#e8c55a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,90,30' : '255,240,200'},${Math.random() * 0.08})`; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, 30 + Math.random() * 120, 20 + Math.random() * 60, 0, 0, 7); g.fill(); }
  // coulures sous les fenêtres et en bas
  const gr = g.createLinearGradient(0, H * 0.85, 0, H); gr.addColorStop(0, 'rgba(60,50,30,0)'); gr.addColorStop(1, 'rgba(60,50,30,0.35)');
  g.fillStyle = gr; g.fillRect(0, H * 0.85, W, H * 0.15);
  bruit(g, W, H, 20000, 0.08);
  return texture(cv);
}
function textureRideau() {
  const W = 256, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  for (let y = 0; y < H; y += 8) { const gr = g.createLinearGradient(0, y, 0, y + 8); gr.addColorStop(0, '#b8bcc0'); gr.addColorStop(0.5, '#8e9399'); gr.addColorStop(1, '#6b7076'); g.fillStyle = gr; g.fillRect(0, y, W, 8); }
  bruit(g, W, H, 3000, 0.15);
  return texture(cv);
}
function textureEnseigne() {
  const W = 1024, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#c4141c'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ffd84a'; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = '#ffe14a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 110px "Segoe UI",Roboto,Arial,sans-serif'; g.fillText('TRÀ ĐÁ – CỜ TƯỚNG', W / 2, H * 0.46);
  g.font = '42px "Segoe UI",Roboto,Arial,sans-serif'; g.fillStyle = '#fff'; g.fillText('Mời bạn ngồi chơi một ván', W / 2, H * 0.82);
  return texture(cv);
}

function creerArbre() {
  const grp = new THREE.Group();
  const ecorce = new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 0.95 });
  const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 3.2, 12), ecorce); tronc.position.y = 1.6; tronc.castShadow = true; grp.add(tronc);
  const feuil = new THREE.MeshStandardMaterial({ color: 0x3f7a2e, roughness: 0.85, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const r = 0.6 + Math.random() * 0.6;
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), feuil);
    b.position.set((Math.random() - 0.5) * 2.6, 3.2 + Math.random() * 1.4, (Math.random() - 0.5) * 2.6);
    b.castShadow = true; grp.add(b);
  }
  // bồn quanh gốc
  const bon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.1), new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.9 }));
  bon.position.y = 0.06; bon.receiveShadow = bon.castShadow = true; grp.add(bon);
  const terre = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.125, 0.9), new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 }));
  terre.position.y = 0.06; grp.add(terre);
  return grp;
}

export function construireDecor(scene) {
  const out = {};
  // ciel
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 vp; void main(){ float h = clamp(vp.y,0.,1.); vec3 c = mix(vec3(0.86,0.9,0.93), vec3(0.42,0.63,0.86), pow(h,0.6)); gl_FragColor = vec4(c,1.); }',
  }));
  scene.add(ciel);
  // sol
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: textureVisHe(), roughness: 0.9 }));
  sol.material.map.repeat.set(25, 25); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  // bordure de trottoir + chaussée (vers +X)
  const bord = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 40), new THREE.MeshStandardMaterial({ color: 0xbdb8ae, roughness: 0.9 }));
  bord.position.set(3.2, 0.075, 0); bord.receiveShadow = bord.castShadow = true; scene.add(bord);
  const route = new THREE.Mesh(new THREE.PlaneGeometry(16, 40), new THREE.MeshStandardMaterial({ color: 0x3d3f42, roughness: 0.95 }));
  route.rotation.x = -Math.PI / 2; route.position.set(11.3, 0.003, 0); route.receiveShadow = true; scene.add(route);
  // maison : mur jaune + rideau métallique + enseigne (vers -X)
  const murMat = new THREE.MeshStandardMaterial({ map: textureMur(), roughness: 0.95 });
  const mur = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7, 12), murMat); mur.position.set(-2.4, 3.5, 0); mur.receiveShadow = true; scene.add(mur);
  const rid = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.8), new THREE.MeshStandardMaterial({ map: textureRideau(), roughness: 0.6, metalness: 0.4 }));
  rid.material.map.repeat.set(1, 1); rid.rotation.y = Math.PI / 2; rid.position.set(-2.27, 1.4, -0.4); scene.add(rid);
  const ens = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 3.4), [0, 0, 0, 0, 0, 0].map((_, i) => i === 0 ? new THREE.MeshStandardMaterial({ map: textureEnseigne(), roughness: 0.6 }) : new THREE.MeshStandardMaterial({ color: 0x8a1016 })));
  ens.position.set(-2.24, 3.25, -0.4); ens.castShadow = true; scene.add(ens);
  // auvent
  const auvent = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 4), new THREE.MeshStandardMaterial({ color: 0x2f7d4a, roughness: 0.7, side: THREE.DoubleSide }));
  auvent.position.set(-1.65, 2.75, -0.4); auvent.rotation.z = -0.22; auvent.castShadow = true; scene.add(auvent);
  // arbre
  const arbre = creerArbre(); arbre.position.set(2.3, 0, -1.6); scene.add(arbre);

  // table + tabourets
  const ban = creerBan(); scene.add(ban);
  const gheDo = creerGhe(0xc8161d); gheDo.position.set(0, 0, 0.56); scene.add(gheDo);
  const gheDen = creerGhe(0xc8161d); gheDen.position.set(0, 0, -0.56); gheDen.rotation.y = 0.12; scene.add(gheDen);
  // tabouret à thé avec ấm + chén
  const gheTra = creerGhe(0x1f63c4); gheTra.position.set(0.62, 0, 0.05); gheTra.rotation.y = 0.3; scene.add(gheTra);
  const th = creerTheiere(); th.position.set(0.62, 0.27, 0.03); th.rotation.y = 2.2; scene.add(th);
  for (const [dx, dz] of [[0.08, 0.08], [-0.07, 0.09]]) { const c = creerChen(); c.position.set(0.62 + dx, 0.27, 0.03 + dz); scene.add(c); }
  // ly trà đá par terre à côté du joueur Đỏ, et un autre tabouret libre plus loin
  const ly = creerLyTraDa(); ly.position.set(-0.3, 0, 0.62); scene.add(ly);
  const ly2 = creerLyTraDa(); ly2.position.set(0.25, 0, -0.68); scene.add(ly2);
  const g3 = creerGhe(0x1f63c4); g3.position.set(-1.3, 0, 1.1); g3.rotation.y = 0.5; scene.add(g3);
  const g4 = creerGhe(0xc8161d); g4.position.set(-1.0, 0, 1.45); g4.rotation.y = -0.3; scene.add(g4);
  const g5a = creerGhe(0xc8161d); g5a.position.set(-1.6, 0, -1.4); scene.add(g5a);
  const g5b = creerGhe(0xc8161d); g5b.position.set(-1.6, 0.268, -1.4); g5b.rotation.y = 0.08; scene.add(g5b);  // empilés

  scene.add(creerBanCo());

  // lumières
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x8a6a50, 1.1));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  sun.position.set(3, 6, 2.2); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01;
  const cam = sun.shadow.camera; cam.left = -2.5; cam.right = 2.5; cam.top = 2.5; cam.bottom = -2.5; cam.near = 1; cam.far = 15;
  scene.add(sun);
  out.sun = sun;
  return out;
}
