// v18 : bàn đánh bài 3D — bàn nhựa, 4 ghế đẩu, tối đa 4 người ngồi cầm bài, và các lá bài trên bàn theo ván đang chơi.
// Repère : mètres, y vers le haut, origine = centre de la table au sol. Chỗ ngồi (« ô ») : 0 = +z (người xem / tôi), 1 = +x (bên phải tôi),
// 2 = −z (đối diện), 3 = −x (bên trái). Lượt đi ngược chiều kim đồng hồ nhìn từ trên : ô 0 → 1 → 2 → 3.
import * as THREE from 'three';
import { creerBan, creerGhe, creerTheiere, creerChen, creerLyTraDa, BAN } from '../../v10/decor.js';
import { construire, DEFAUT } from '../perso.js';
import { outilsAssis, SIEGE, SIEGE_NU, H_GHE } from '../ban_commun.js';
import { creerLa, LA_W, LA_H } from './hinh_bai.js';

export const Y_BAN = BAN.h + 0.001;     // mặt bàn
const THEM = 0.1;                         // ghế lùi xa hơn bàn cờ một chút : bốn người ngồi không chạm gối nhau
export const O_CUA = { 2: [0, 2], 3: [0, 1, 3], 4: [0, 1, 2, 3] };
export const oCua = (ghe, toi, n) => O_CUA[n][((ghe - toi) % n + n) % n];
const GOC = o => o * Math.PI / 2;        // ô o : quay quanh y

export function creerBanBai() {
  const grp = new THREE.Group();
  grp.add(creerBan(0x1f63c4));
  // ombre douce sous la table
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    o.rotation.x = -Math.PI / 2; o.position.y = 0.006; o.renderOrder = 1; grp.add(o);
  }
  // 4 chỗ : mỗi chỗ một nhóm xoay, trong đó ghế ở +z
  const cho = [];
  for (let o = 0; o < 4; o++) {
    const g = new THREE.Group(); g.rotation.y = GOC(o); grp.add(g);
    const ghe = creerGhe(o % 2 ? 0x1f63c4 : 0xc8161d); ghe.position.set(0, 0, SIEGE + THEM); g.add(ghe);
    const gia = new THREE.Object3D(); gia.position.set(0, 0, -SIEGE - 5); g.add(gia);   // ghế « đen » giả cho outilsAssis
    const ly = creerLyTraDa(); ly.position.set(0.25, 0, 0.62); ly.visible = false; g.add(ly);   // ly trà đá dưới đất cạnh ghế
    cho.push({ o, g, ghe, oa: outilsAssis(g, { gheDo: ghe, gheDen: gia }), j: null, cfgJ: '' });
  }
  // ấm trà trên một ghế nhỏ ở góc
  const gheTra = creerGhe(0x2a8a4a); gheTra.scale.setScalar(0.8); gheTra.position.set(-0.62, 0, 0.66); gheTra.rotation.y = 0.6; grp.add(gheTra);
  const am = creerTheiere(); am.position.set(-0.62, H_GHE * 0.8, 0.64); am.rotation.y = -0.4; grp.add(am);
  for (const [dx, dz] of [[0.07, 0.06], [-0.05, 0.08]]) { const c = creerChen(); c.position.set(-0.62 + dx, H_GHE * 0.8, 0.64 + dz); grp.add(c); }
  grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const cartes = new THREE.Group(); grp.add(cartes);
  const les = new Map();   // clé → { m (mesh), vers (pos), rot, face, t }
  const anims = [];

  // ---------- người ngồi ----------
  // ghe : [{ cfg, nom, may }] theo ghế ; toi : ghế của người xem (−1 = khách qua đường)
  let n = 0, toi = 0;
  function majNguoi(lib, ghe, toiG) {
    n = ghe.length; toi = toiG < 0 ? 0 : toiG;
    const dung = new Set();
    ghe.forEach((x, i) => {
      if (!x) return;
      const o = oCua(i, toi, n), c = cho[o]; dung.add(o);
      const cfg = { ...structuredClone(DEFAUT), ...(x.cfg || {}) };
      const cj = JSON.stringify(cfg);
      if (c.j && c.cfgJ === cj) { c.j.ghe = i; return; }
      if (c.j) { c.g.remove(c.j.objet); c.j.perso.libere(); c.j = null; }
      if (!lib) return;
      c.j = c.oa.creerAssis(lib, cfg, 'r'); c.cfgJ = cj; c.j.ghe = i;
      const nu = cfg.corps === 'fille';
      c.j.objet.position.z += THEM; c.ghe.position.z = (nu ? SIEGE_NU : SIEGE) + THEM;
      c.oa.poser(c.j, 0);
      c.j.quat = { L: null, R: null };
    });
    for (const c of cho) if (!dung.has(c.o) && c.j) { c.g.remove(c.j.objet); c.j.perso.libere(); c.j = null; c.cfgJ = ''; }
    for (const c of cho) { c.ghe.position.z = c.j ? c.ghe.position.z : SIEGE + THEM; }
  }
  const nguoiO = o => cho[o].j;

  // ---------- cầm bài : hai tay đưa ra trước ngực, quạt bài úp ----------
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  const quat = [];   // quạt bài của từng chỗ
  for (let o = 0; o < 4; o++) { const q = new THREE.Group(); grp.add(q); quat.push(q); }
  function majQuat(o, so) {
    const q = quat[o];
    so = Math.min(so, 13);
    if (q.userData.so === so) return;
    q.userData.so = so;
    while (q.children.length) q.remove(q.children[0]);
    for (let k = 0; k < so; k++) {
      const m = creerLa(null); const a = (k - (so - 1) / 2) * 0.13;
      const p = new THREE.Group(); p.rotation.z = -a; p.add(m);
      m.rotation.x = Math.PI / 2; m.position.set(0, LA_H * 0.42, k * 0.0012);
      q.add(p);
    }
  }
  function ik(j, cote, cible, w) {
    const os = j.os, ep = os[cote + '_Upperarm'], av = os[cote + '_Forearm'], mn = os[cote + '_Hand'];
    if (!ep || !av || !mn) return;
    const k = j.taille / 1.65, ban = j.objet.parent;
    ban.worldToLocal(ep.getWorldPosition(_a));
    const v = cible.clone().sub(_a), L1 = 0.3 * k, L2 = 0.28 * k, d = Math.min(v.length(), (L1 + L2) * 0.98);
    const cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), A = Math.acos(THREE.MathUtils.clamp(cosA, -1, 1));
    const dir = v.clone().normalize(), bas = new THREE.Vector3(cote === 'L' ? 0.5 : -0.5, -1, 0.3);
    const perp = bas.sub(dir.clone().multiplyScalar(bas.dot(dir))).normalize();
    const coude = _a.clone().addScaledVector(dir, Math.cos(A) * L1).addScaledVector(perp, Math.sin(A) * L1);
    j.oaRef.orienter(ep, av, coude.clone().sub(_a), w);
    ban.worldToLocal(av.getWorldPosition(_b));
    j.oaRef.orienter(av, mn, cible.clone().sub(_b), w);
  }
  function poserTous(dt, soLa, luot) {
    for (const c of cho) {
      const j = c.j;
      quat[c.o].visible = false;
      if (!j) continue;
      j.oaRef = c.oa;
      const so = soLa ? soLa[j.ghe] || 0 : 0;
      c.oa.poser(j, dt, false);
      if (so > 0) {
        // hai tay trước ngực (repère du chỗ : le personnage regarde −z)
        const k = j.taille / 1.65, h = H_GHE + 0.42 * k, z = SIEGE + THEM - 0.2 * k;
        const tho = Math.sin(j.t * 1.3) * 0.004;
        ik(j, 'R', new THREE.Vector3(-0.05, h + tho, z), 1);
        ik(j, 'L', new THREE.Vector3(0.05, h + tho, z), 1);
        // quạt bài giữa hai bàn tay, nghiêng về phía người cầm
        const q = quat[c.o]; majQuat(c.o, so); q.visible = j.ghe !== luot.an;
        const mR = j.os.R_Hand, mL = j.os.L_Hand;
        if (mR && mL) {
          grp.worldToLocal(mR.getWorldPosition(_a)); grp.worldToLocal(mL.getWorldPosition(_b));
          q.position.copy(_a).add(_b).multiplyScalar(0.5); q.position.y += 0.02;
          q.rotation.set(0, GOC(c.o), 0); q.rotateX(-0.35);
        }
      }
    }
  }

  // ---------- lá bài trên bàn ----------
  // pl : [{ k (clé), id (lá, null = úp không biết), x, z, r (xoay quanh y), up (úp mặt), de (ô bay ra) }]
  function majLa(pl) {
    const vus = new Set();
    for (const p of pl) {
      vus.add(p.k);
      let e = les.get(p.k);
      const y = Y_BAN + 0.0008 + (p.y || 0);
      if (!e || e.id !== p.id) {
        if (e) cartes.remove(e.m);
        const m = creerLa(p.id); cartes.add(m);
        e = { m, id: p.id }; les.set(p.k, e);
        // bay từ tay người đánh ra bàn
        if (p.de != null) {
          const a = GOC(p.de), r = SIEGE + THEM - 0.25;
          m.position.set(Math.sin(a) * r, Y_BAN + 0.25, Math.cos(a) * r);
          anims.push({ e, t: 0 });
        } else m.position.set(p.x, y, p.z);
      }
      e.vers = new THREE.Vector3(p.x, y, p.z); e.r = p.r || 0; e.up = !!p.up;
      if (!anims.some(a => a.e === e)) { e.m.position.copy(e.vers); }
      e.m.rotation.set(e.up ? Math.PI : 0, e.r, 0, 'YXZ');
    }
    for (const [k, e] of les) if (!vus.has(k)) { cartes.remove(e.m); les.delete(k); }
  }
  function majAnims(dt) {
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i]; a.t = Math.min(1, a.t + dt / 0.45);
      const k = a.t, e = 1 - Math.pow(1 - k, 3);
      a.de = a.de || a.e.m.position.clone();
      a.e.m.position.lerpVectors(a.de, a.e.vers, e); a.e.m.position.y += Math.sin(Math.PI * k) * 0.06;
      if (k >= 1) anims.splice(i, 1);
    }
  }
  // ---------- jetons (poker) ----------
  const geoJeton = new THREE.CylinderGeometry(0.014, 0.014, 0.004, 20);
  const matsJ = [0xd62828, 0x1d4ed8, 0x0f7a3a, 0x111111].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }));
  const jetons = new THREE.Group(); grp.add(jetons);
  function majJetons(tas) {   // tas : [{ x, z, v (điểm) }]
    while (jetons.children.length) jetons.remove(jetons.children[0]);
    for (const t of tas) {
      let v = Math.max(0, t.v | 0), k = 0, col = 0;
      const pas = [[500, 3], [100, 0], [25, 1], [5, 2]];
      for (const [val, mat] of pas) {
        let c = Math.min(Math.floor(v / val), 12); v -= c * val;
        for (let i = 0; i < c; i++) { const m = new THREE.Mesh(geoJeton, matsJ[mat]); m.position.set(t.x + col * 0.031, Y_BAN + 0.002 + i * 0.0042, t.z); jetons.add(m); k++; }
        if (c) col++;
      }
    }
  }
  function liberer() {
    for (const c of cho) if (c.j) { c.g.remove(c.j.objet); c.j.perso.libere(); c.j = null; c.cfgJ = ''; }
  }
  return { grp, cho, nguoiO, majNguoi, majLa, majAnims, poserTous, majJetons, liberer, get n() { return n; }, get toi() { return toi; } };
}

// ---------- vị trí lá bài theo từng game (repère de la table, mètres) ----------
// trả về { la: [...], jetons: [...] } ; toi : ghế của người xem
const XOAY = o => GOC(o);
// điểm (x, z) trong ô o : u = ngang (bên phải người ngồi), v = về phía người ngồi
function diem(o, u, v) { const a = XOAY(o); return [u * Math.cos(a) + v * Math.sin(a), -u * Math.sin(a) + v * Math.cos(a)]; }
function hang(pl, cles, ids, o, v, opts = {}) {   // một hàng lá trước mặt ô o
  const buoc = opts.buoc || LA_W * 0.55, n = ids.length;
  ids.forEach((id, i) => {
    const u = (i - (n - 1) / 2) * buoc + (opts.u || 0);
    const [x, z] = diem(o, u, v);
    pl.push({ k: cles[i], id, x, z, r: XOAY(o) + (opts.r || 0), up: !!opts.up, y: i * 0.0003, de: opts.de });
  });
}
export function viTri(s, toi, moi) {   // moi : các clé đã có (để biết lá nào mới bay ra)
  const pl = [], tas = [], n = s.n, O = g => oCua(g, toi < 0 ? 0 : toi, n);
  const nguoiDanh = [...(s.log || [])].reverse().find(l => l.g >= 0 && l.la)?.g;
  const de = nguoiDanh != null ? O(nguoiDanh) : null;
  if (s.game === 'tienlen') {
    hang(pl, s.banLa.map(c => 'b' + c), s.banLa, 0, 0, { buoc: LA_W * 0.62, de, r: 0 });
  } else if (s.game === 'tan') {
    // nọc : lá chủ ngửa nằm ngang, nọc úp đè lên
    if (s.noc.length) {
      pl.push({ k: 'chu', id: s.noc[0], x: -0.2, z: -0.02, r: Math.PI / 2 });
      const k = Math.min(s.noc.length - 1, 12);
      for (let i = 0; i < k; i++) pl.push({ k: 'n' + i, id: null, x: -0.2 + 0.012, z: -0.02, r: 0.1, up: true, y: 0.001 + i * 0.0007 });
    }
    s.ban.forEach((p, i) => {
      const col = i % 4, row = Math.floor(i / 4), x = -0.08 + col * 0.075, z = -0.05 + row * 0.11;
      pl.push({ k: 'd' + p.d, id: p.d, x, z, r: 0, de: O(p.g) });
      if (p.c != null) pl.push({ k: 'c' + p.c, id: p.c, x: x + 0.012, z: z + 0.025, r: 0.25, y: 0.001, de: O(s.do) });
    });
  } else if (s.game === 'phom') {
    for (let g = 0; g < n; g++) {
      const o = O(g);
      hang(pl, s.rac[g].map(c => 'r' + c), s.rac[g], o, 0.13, { buoc: LA_W * 0.6, u: -0.06 });
      if (s.phom[g]) s.phom[g].forEach((p, k) => hang(pl, p.map(c => 'p' + c), p, o, 0.2, { buoc: LA_W * 0.32, u: -0.16 + k * 0.12, de: o }));
    }
    const k = Math.min(s.noc.length, 15);
    for (let i = 0; i < k; i++) pl.push({ k: 'n' + i, id: null, x: 0.0, z: 0.0, r: 0.3, up: true, y: i * 0.0007 });
  } else if (s.game === 'bocphet') {
    const tong = s.chong.reduce((a, p) => a + p.la.length, 0);
    let i = 0;
    for (const p of s.chong) for (const c of p.la) {
      const a = Math.sin(i * 12.9898) * 0.6, d = 0.03 * Math.abs(Math.sin(i * 78.233));
      pl.push({ k: 'c' + c, id: null, x: Math.cos(a * 5) * d, z: Math.sin(a * 5) * d, r: a, up: true, y: i * 0.0007, de: O(p.g) }); i++;
    }
    if (s.lat && !s.chong.length && s.lat.so === s.so) hang(pl, s.lat.la.map(c => 'l' + c), s.lat.la, 0, 0.0, { buoc: LA_W * 1.05 });
    void tong;
  } else if (s.game === 'poker') {
    hang(pl, s.ban.map(c => 'b' + c), s.ban, 0, -0.02, { buoc: LA_W * 1.08 });
    for (let g = 0; g < n; g++) {
      const o = O(g), mo = s.fin && !s.bo[g];
      if (!s.bo[g]) hang(pl, ['t' + g + 'a', 't' + g + 'b'], mo ? s.tay[g] : [null, null], o, 0.22, { buoc: LA_W * 0.5, up: !mo, u: 0.08 });
      const [x, z] = diem(o, -0.11, 0.22); tas.push({ x, z, v: s.diem[g] });
      if (s.cuoc[g]) { const [x2, z2] = diem(o, 0, 0.13); tas.push({ x: x2, z: z2, v: s.cuoc[g] }); }
    }
    const noi = s.tong.reduce((a, b) => a + b, 0) - s.cuoc.reduce((a, b) => a + b, 0);
    if (noi > 0) tas.push({ x: 0.13, z: -0.1, v: noi });
  }
  void moi;
  return { la: pl, jetons: tas };
}
