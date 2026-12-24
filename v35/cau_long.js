// v35 (anh LE) : cầu lông đơn, chơi với máy hoặc với bạn. Đường bay có sức cản của lông vũ, ai cũng tính ra giống hệt nhau từ (điểm đánh, vận tốc).
// Sân : gốc ở giữa lưới, đơn vị mét, z dương = bên 0 (phía nam), z âm = bên 1. Máy của ai thì tính người đó : bên đỡ quyết định quả cầu có rơi không, chủ sân giữ điểm.
//   trạng thái S : { id, c: 'cau', md, u: [uid, uid | 0 (máy)], d: [điểm], gb (bên giao), ph: 'giao' | 'bay' | 'diem' | 'het', q (số quả đã đánh), cu: { k, b, p, v, kieu }, tl (lúc vào trạng thái), th (bên vừa thắng), ly (lý do), V: [[x, z] | 0, …] }
import * as THREE from 'three';
import { taoVdv, cfgMay, cfgDoi, kep, muot, gocGan } from './vdv.js';
import { DOI } from './keo_co.js';

const G = 9.81, VT = 7.4, H = 1 / 120, LUOI = 1.55, DAI = 6.7, RONG = 2.59, DIEM = 11, TRAN = 15;
export const MUC = { de: { v: 3.5, cham: .32, q: [.5, .95], sai: .5, dap: .25 }, vua: { v: 4.4, cham: .19, q: [.68, 1], sai: .25, dap: .65 }, kho: { v: 5, cham: .12, q: [.85, 1], sai: .08, dap: .95 } };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), dau = b => (b ? -1 : 1), yawBen = b => (b ? -Math.PI / 2 : Math.PI / 2);

// ---------- quả cầu bay ----------
export function duongBay(p, v) {   // → { pt (x, y, z mỗi 1/120 s), T, luoi (vướng lưới), den: [x, z] }
  let [x, y, z] = p, [a, b, c] = v, luoi = false; const pt = [x, y, z], k = G / (VT * VT);
  for (let i = 0; i < 1000 && y > .03; i++) {
    const s = Math.sqrt(a * a + b * b + c * c), z0 = z; a -= k * s * a * H; b -= (G + k * s * b) * H; c -= k * s * c * H; x += a * H; y += b * H; z += c * H;
    if (!luoi && z0 * z <= 0 && z0 !== z && z0 !== 0) { if (y < LUOI && Math.abs(x) < 3.1) { luoi = true; z = Math.sign(z0) * .06; a *= .12; b = Math.min(b, 0) * .3; c *= -.07; } }
    pt.push(x, Math.max(.03, y), z);
  }
  return { pt, T: (pt.length / 3 - 1) * H, luoi, den: [x, z] };
}
export const taiLuc = (d, t, o = V3()) => { const n = d.pt.length / 3 - 1, f = kep(t / H, 0, n), i = Math.min(n - 1, Math.floor(f)), u = f - i, P = d.pt, j = i * 3; return n < 1 ? o.set(P[0], P[1], P[2]) : o.set(P[j] + (P[j + 3] - P[j]) * u, P[j + 1] + (P[j + 4] - P[j + 1]) * u, P[j + 2] + (P[j + 5] - P[j + 2]) * u); };
const GOC = { cao: 46, lop: 58, bo: 3, ngang: 4, dap: -20 };
// tìm vận tốc để quả cầu qua lưới và rơi đúng chỗ « den » [x, z]
export function tinhCu(p, den, kieu) {
  const dx = den[0] - p[0], dz = den[1] - p[2], d = Math.hypot(dx, dz) || 1e-3, ux = dx / d, uz = dz / d, k = G / (VT * VT), dl = Math.abs(p[2] / (uz || 1e-6)), du = kieu === 'bo' ? .16 : kieu === 'dap' ? .06 : .14; let goc = GOC[kieu] ?? 46; if (kieu === 'bo' && p[1] < 1.7) goc = 40;
  const thu = (s, g) => { let X = 0, Y = p[1], a = s * Math.cos(g), b = s * Math.sin(g), yl = null; for (let i = 0; i < 1000 && Y > .03; i++) { const w = Math.sqrt(a * a + b * b), x0 = X; a -= k * w * a * H; b -= (G + k * w * b) * H; X += a * H; Y += b * H; if (yl === null && x0 <= dl && X > dl) yl = Y; } return [X, yl ?? -1]; };
  let hay = null;
  for (let n = 0; n < 26; n++, goc += 3) { const g = goc * Math.PI / 180; let a = 1, b = 130; if (thu(b, g)[0] < d) continue; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (thu(m, g)[0] < d) a = m; else b = m; } hay = [b * Math.cos(g) * ux, b * Math.sin(g), b * Math.cos(g) * uz]; if (thu(b, g)[1] > LUOI + du) break; }
  return (hay || [ux * 8, 8, uz * 8]).map(x => Math.round(x * 1000) / 1000);
}
// quả cầu ở điểm p so với người ở (x, z) bên b : đánh được không, thuận tới đâu (0…1)
export function thuan(b, x, z, p) {
  const s = dau(b), tr = (z - p.z) * s, ng = (p.x - x) * s, r = Math.hypot(tr, ng); if (r > 1.45 || p.y < .1 || p.y > 2.75 || p.z * s < -.05) return 0;
  return kep(1.12 - Math.max(0, r - .75) * .75 - Math.max(0, -.05 - tr) * .7 - Math.max(0, .45 - p.y) * .8 - Math.max(0, p.y - 2.45) * .6, .15, 1);
}
// chỗ đón cầu : sớm nhất (cầu còn cao) mà chân chạy kịp → { t, x, z }
function choDon(d, b, x, z, v, t0, tay = .15) {
  const s = dau(b), q = V3(); let hay = null, dh = -1;
  for (let t = Math.max(t0, .12); t < d.T; t += .03) { taiLuc(d, t, q); if (q.z * s < .1 || q.y > 2.5) continue; const X = q.x - .28 * s, Z = Math.max(.45, q.z * s + .3) * s, di = Math.hypot(X - x, Z - z); if (di > (t - t0) * v + tay) continue;
    const dm = (q.y > 1.9 ? 3 : q.y > 1.1 ? 1.2 + q.y * .3 : q.y) - (t - t0) * .5; if (dm > dh) { dh = dm; hay = { t, x: X, z: Z, y: q.y }; } }
  return hay;
}
export const trongSan = (den, b) => Math.abs(den[0]) <= RONG + .03 && den[1] * dau(b) >= 0 && den[1] * dau(b) <= DAI + .03;

export function vanCau(id, { uid, md = 'vua' }) { return { id, c: 'cau', md, u: [uid, 0], d: [0, 0], gb: 0, ph: 'giao', q: 0, cu: null, th: -1, ly: '', V: [0, 0] }; }

// ---------- cảnh ----------
function vot() {   // cán ở gốc, đầu vợt theo +Y
  const g = new THREE.Group(), kl = new THREE.MeshLambertMaterial({ color: 0xc9ccd4 }), den = new THREE.MeshLambertMaterial({ color: 0x22252d });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.015, .017, .19, 8), den); c.position.y = .03; const t = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0055, .26, 6), kl); t.position.y = .25;
  const v = new THREE.Mesh(new THREE.TorusGeometry(.105, .0075, 6, 28), new THREE.MeshLambertMaterial({ color: 0xd8372e })); v.scale.y = 1.22; v.position.y = .5;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.strokeStyle = '#ffffff'; x.lineWidth = 2; for (let i = 6; i < 128; i += 9) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
  const l = new THREE.Mesh(new THREE.CircleGeometry(.103, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false })); l.scale.y = 1.22; l.position.y = .5;
  g.add(c, t, v, l); for (const m of [c, t, v]) m.castShadow = true; return g;
}
function cauMoi() {   // núm ở gốc, lông về phía −Y
  const g = new THREE.Group(), n = new THREE.Mesh(new THREE.SphereGeometry(.017, 12, 8), new THREE.MeshLambertMaterial({ color: 0xf2e6cf, emissive: 0x443c30 }));
  const l = new THREE.Mesh(new THREE.CylinderGeometry(.016, .042, .08, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x777777, side: THREE.DoubleSide })); l.position.y = -.05; g.add(n, l); g.scale.setScalar(2.1); return g;
}
const DANG = {   // vị trí bàn tay so với vai [trước, lên, sang phải], hướng vợt [trước, lên, phải]
  cho: { h: [.36, -.3, -.12], d: [.55, .8, -.2] },
  tren: { lay: { h: [-.05, .1, .26], d: [-.75, .1, .1] }, sau: { h: [.42, -.42, -.22], d: [.55, -.8, -.25] } },
  ngang: { lay: { h: [-.05, -.12, .42], d: [-.55, .5, .65] }, sau: { h: [.4, .02, -.2], d: [.55, .45, -.7] } },
  duoi: { lay: { h: [-.05, -.42, .3], d: [-.45, -.75, .45] }, sau: { h: [.42, .12, -.12], d: [.35, .9, -.2] } },
};

export function taoCauLong(ctx) {   // ctx : { scene, lib(), cfgCua, tenCua, tieng(ten, luc) }
  const san = new THREE.Group(); san.visible = false; ctx.scene.add(san);
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(9, 17), new THREE.ShadowMaterial({ opacity: .36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); nen.rotation.x = -Math.PI / 2; nen.position.y = .012; nen.receiveShadow = true; nen.renderOrder = 1; san.add(nen);
  { const mat = new THREE.MeshBasicMaterial({ color: 0xf4f1e6, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), W = 3.05, w = .05, L = [];   // vạch sân (13,4 × 6,1 m)
    const k = (x, z, a, b) => L.push([x, z, a, b]); for (const s of [-1, 1]) { k(s * W, 0, w, 13.4); k(s * RONG, 0, w, 13.4); k(0, s * 6.7, 6.1 + w, w); k(0, s * 5.94, 6.1, w); k(0, s * 1.98, 6.1, w); k(0, s * 4.34, w, 4.72); }
    const v = [], ix = []; for (const [x, z, a, b] of L) { const o = v.length / 3; v.push(x - a / 2, .016, z - b / 2, x + a / 2, .016, z - b / 2, x + a / 2, .016, z + b / 2, x - a / 2, .016, z + b / 2); ix.push(o, o + 2, o + 1, o, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); san.add(new THREE.Mesh(g, mat)); }
  { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const x = cv.getContext('2d'); x.strokeStyle = '#1d1a18'; x.lineWidth = 7; x.strokeRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(110, 14); t.anisotropy = 4;
    const l = new THREE.Mesh(new THREE.PlaneGeometry(6.1, .76), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false })); l.position.y = 1.15; san.add(l);
    const b = new THREE.Mesh(new THREE.BoxGeometry(6.1, .075, .012), new THREE.MeshLambertMaterial({ color: 0xffffff })); b.position.y = 1.51; b.castShadow = true; san.add(b);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1.55, 10), new THREE.MeshLambertMaterial({ color: 0x3c6fae })); c.position.set(s * 3.08, .775, 0); c.castShadow = true; const d = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .07, 14), new THREE.MeshLambertMaterial({ color: 0x2b2f38 })); d.position.set(s * 3.08, .035, 0); san.add(c, d); } }
  const cau = cauMoi(); cau.traverse(o => { o.castShadow = true; }); san.add(cau);
  const vet = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(42), 3)).setAttribute('color', new THREE.BufferAttribute(new Float32Array(56).fill(1).map((_, i) => (i % 4 === 3 ? .5 * (1 - (i >> 2) / 13) : 1)), 4)), new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); vet.frustumCulled = false; san.add(vet); const cuVet = Array.from({ length: 14 }, () => V3());
  const vong = (r, mau) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .82, r, 36), new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.x = -Math.PI / 2; m.position.y = .02; m.visible = false; san.add(m); return m; };
  const choRoi = vong(.24, 0xffe14a), bongCau = vong(.07, 0x111111);

  let S = null, ng = [null, null], khoa = '', bay = null, toi = -1, chu = false, qXong = -1, baoDanh = null, choNhan = null, hetCu = '', tMay = 0; const lech = V3(), P = V3(), P0 = V3(), VC = V3(0, 1, 0);
  const cong = { tuChay: true, bam: 0, f: 0, r: 0 };   // điều khiển của mình
  const nguoiCua = b => (S.u[b] ? S.u[b] + JSON.stringify(ctx.cfgCua(S.u[b])) : 'may' + b);
  function xepNguoi() {
    const kk = [0, 1].map(nguoiCua); const m = kk.join('|'); if (m === khoa) return; const cu = khoa.split('|'); khoa = m;
    for (const b of [0, 1]) { if (ng[b] && cu[b] === kk[b]) continue; const c = ng[b]; if (c) { c.V.libere(); san.remove(c.vot); }
      const u = S.u[b], V = taoVdv(ctx.lib(), u ? cfgDoi(ctx.cfgCua(u), DOI[b].mau) : cfgMay(b ? 1 : 0, DOI[b].mau), san, { ten: u ? ctx.tenCua(u) : '', mauTen: b ? '#9cc4ff' : '#ffb0aa' }); const v = vot(); san.add(v);
      const o = { V, b, vot: v, g: null, dich: null, vx: 0, vz: 0, ly: null, nghi: 0, may: null }; ng[b] = o; const [x, z] = c ? [c.V.pos.x, c.V.pos.z] : choDung(b); V.dat(x, z, yawBen(b), [.06, .2], [-.04, -.2]); }
  }
  function choDung(b) { const s = dau(b), chan = S.d[S.gb] % 2 === 0, ben = chan ? .75 : -.75; return S.ph === 'giao' || S.ph === 'diem' ? (b === S.gb ? [ben * s, 2.35 * s] : [ben * s, 3.9 * s]) : [0, 3.7 * s]; }
  // ai điều khiển bên b trên máy này
  const cuaMinh = b => b === toi || (chu && !S.u[b]);

  function batDauBay(cu, treMang = 0) {
    const d = duongBay(cu.p, cu.v); if (san.visible && bay) lech.copy(P).sub(P0.set(...cu.p)).clampLength(0, 1.2); else lech.set(0, 0, 0);
    bay = { ...cu, d, t: 0, kd: d.T / (d.T + treMang), xong: false, tre: 0 }; for (const o of ng) if (o) { o.may = null; o.dich = null; }
  }
  // một cú đánh do máy này quyết định
  function danh(b, q, chon) {   // chon : { ngang (−1…1, theo bên phải của người đánh), kieu }
    const s = dau(b), t = bay ? taiLuc(bay.d, bay.t) : P.clone(), p = [t.x, Math.max(.15, t.y), t.z].map(x => Math.round(x * 1000) / 1000), dt = ng[1 - b]; let k = chon.kieu, sai = (1 - q) * 1.5 + .12;
    const nhieu = () => (Math.random() + Math.random() - 1) * sai; let x = chon.ngang != null && Math.abs(chon.ngang) > .25 ? s * Math.sign(chon.ngang) * 2 : (dt.V.pos.x > 0 ? -1 : 1) * (.4 + Math.random() * 1.1), z = { cao: 5.75, lop: 5.8, bo: 1.55, ngang: 4.6, dap: 4.6 }[k];
    if (k === 'dap' && Math.abs(p[2]) > 5.4) z = 5.4; x += nhieu(); z += nhieu() * (k === 'bo' ? .45 : .8); if (k === 'bo') z = Math.max(.7, z);
    const v = tinhCu(p, [x, -s * z], k); if (q < .4 && Math.random() < .4) v[1] *= .8, v[0] *= .85, v[2] *= .85;
    const cu = { k: (S.q | 0) + 1, b, p, v, kieu: k }; S.q = cu.k; S.cu = cu; S.ph = 'bay'; baoDanh = cu; if (!chu) choNhan = cu; batDauBay(cu, !cuaMinh(1 - b) ? ctx.treMang() : 0); ctx.tieng(k === 'dap' ? 'dap' : 'danh', q); return cu;
  }
  function vungVot(o, tc, p, dung) { o.g = { t: 0, tc, p: p.clone(), dung, loai: p.y > 1.62 ? 'tren' : p.y > .85 ? 'ngang' : 'duoi', trai: ((p.x - o.V.pos.x) * dau(o.b)) < -.12 }; }
  function tuChon(b, p, q, f, r) {   // chọn kiểu đánh theo phím và độ cao của cầu
    const xa = Math.abs(p.z); let kieu; if (f > .4) kieu = p.y > 1.9 && xa < 4 && q > .45 ? 'dap' : 'bo'; else if (f < -.4) kieu = p.y > 1.5 ? 'cao' : 'lop'; else kieu = p.y > 1.95 && xa < 5.6 && q > .5 ? 'dap' : p.y > 1.5 ? 'cao' : p.y > 1 && xa > 2 ? 'ngang' : 'lop'; return { kieu, ngang: r };
  }
  // ---------- mình bấm đánh ----------
  function bam(f, r) {
    const o = ng[toi]; if (!S || !o || (o.g && o.g.t < o.g.tc + .22)) return;
    if (S.ph === 'giao' && S.gb === toi && tMay > .7) { giao(toi, f > .4 ? 'bo' : 'lop'); return; }
    if (S.ph !== 'bay' || !bay || bay.b === toi || bay.xong) return;
    let hay = -1, h = 0; const p = V3(), q = V3(); for (let u = .06; u <= .22; u += .02) { taiLuc(bay.d, bay.t + u * bay.kd, p); if (bay.t + u * bay.kd >= bay.d.T) break; const c = thuan(toi, o.V.pos.x + o.vx * u, o.V.pos.z + o.vz * u, p) - u * .5; if (c > h) { h = c; hay = u; q.copy(p); } }
    if (hay < 0) { taiLuc(bay.d, Math.min(bay.d.T, bay.t + .12), p); const s = dau(toi); p.set(o.V.pos.x + kep(p.x - o.V.pos.x, -.6, .6), kep(p.y, .6, 2.2), o.V.pos.z - s * .5); vungVot(o, .12, p, null); ctx.tieng('hut', 1); ctx.nhac?.('Vung hụt!'); return; }
    vungVot(o, hay, q, () => { const c = taiLuc(bay.d, bay.t), k = Math.max(.15, thuan(toi, o.V.pos.x, o.V.pos.z, c)); danh(toi, k, tuChon(toi, c, k, f, r)); ctx.nhac?.(k > .82 ? 'Tuyệt!' : k > .55 ? '' : 'Với quá xa'); });
  }
  function giao(b, kieu) { const o = ng[b], s = dau(b); if (o.g && o.g.t < o.g.tc) return; const p = V3(o.V.pos.x + .22 * s, .92, o.V.pos.z - .5 * s); vungVot(o, .3, p, () => { P.copy(p); bay = null; const x = -(o.V.pos.x > 0 ? 1 : -1) * 1.1, cu = { k: (S.q | 0) + 1, b, p: p.toArray().map(v => Math.round(v * 1000) / 1000), kieu }; cu.v = tinhCu(cu.p, [x + (Math.random() - .5) * .6, -s * (kieu === 'bo' ? 2.35 : 5.7 + Math.random() * .4)], kieu === 'bo' ? 'bo' : 'lop'); S.q = cu.k; S.cu = cu; S.ph = 'bay'; baoDanh = cu; if (!chu) choNhan = cu; batDauBay(cu, !cuaMinh(1 - b) ? ctx.treMang() : 0); ctx.tieng('danh', .6); }); }

  function dieuKhien(o, dt, gio) {   // vị trí, chạy : người ở máy này
    const V = o.V, b = o.b, s = dau(b), M = MUC[S.md] || MUC.vua, may = !S.u[b]; let mx = 0, mz = 0, vmax = may ? M.v : 4.2;
    if (S.ph !== 'bay' || !bay) { const [x, z] = choDung(b); mx = x; mz = z; vmax = 2.4; o.dich = null;
      if (S.ph === 'giao' && S.gb === b) { if (may ? tMay > 1.6 : tMay > 12) giao(b, Math.random() < .3 ? 'bo' : 'lop'); } }
    else if (bay.b !== b && !bay.xong) {
      const m = o.may ||= { t: may ? M.cham * (.8 + Math.random() * .4) : .18, q: M.q[0] + Math.random() * (M.q[1] - M.q[0]) };
      if (bay.t < m.t) { mx = V.pos.x; mz = V.pos.z; }
      else {
        if (!m.don) { m.don = choDon(bay.d, b, V.pos.x, V.pos.z, vmax * .92, bay.t) || { t: 9, x: bay.d.den[0], z: Math.max(.6, Math.abs(bay.d.den[1])) * s }; const ra = !trongSan(bay.d.den, b) || bay.d.luoi, chac = Math.max(Math.abs(bay.d.den[0]) - RONG, Math.abs(bay.d.den[1]) - DAI); m.bo = may && ra && (bay.d.luoi || chac > M.sai * Math.random() + .05); }
        mx = m.don.x; mz = m.don.z;
        if (may && !m.bo && !o.g && m.don.t < 9 && bay.t >= m.don.t - .14) { const p = taiLuc(bay.d, m.don.t); if (thuan(b, V.pos.x, V.pos.z, p) > .15) vungVot(o, Math.max(.04, m.don.t - bay.t), p, () => { const c = taiLuc(bay.d, bay.t), k = Math.min(m.q, thuan(b, V.pos.x, V.pos.z, c) + .1), r = Math.random(); const ch = tuChon(b, c, k, r < .22 ? 1 : r < .5 ? -1 : 0, 0); if (ch.kieu === 'dap' && Math.random() > M.dap) ch.kieu = 'cao'; danh(b, k, { ...ch, ngang: (Math.random() < .75 ? -Math.sign(ng[1 - b].V.pos.x || 1) * s : 0) }); }); m.don.t = 9; }
      }
    } else { mx = 0; mz = 3.7 * s; vmax *= .7; }
    let tx, tz; const f = b === toi ? cong.f : 0, r = b === toi ? cong.r : 0;
    if (b === toi && (Math.hypot(f, r) > .15 || !cong.tuChay) && S.ph === 'bay') { const l = Math.max(1, Math.hypot(f, r)); tx = r * s / l * 4.2; tz = -f * s / l * 4.2; }
    else { const dx = mx - V.pos.x, dz = mz - V.pos.z, l = Math.hypot(dx, dz), v = Math.min(vmax, l * 5); tx = l > .03 ? dx / l * v : 0; tz = l > .03 ? dz / l * v : 0; }
    const k = 1 - Math.exp(-dt * 9); o.vx += (tx - o.vx) * k; o.vz += (tz - o.vz) * k;
    V.pos.x = kep(V.pos.x + o.vx * dt, -3.7, 3.7); V.pos.z = s * kep((V.pos.z + o.vz * dt) * s, .42, 7.5);
  }
  function theoMang(o, dt) {   // người ở máy khác : đi theo vị trí nhận được
    const v = o.nhan || S.V[o.b]; if (!v) return; const V = o.V, x0 = V.pos.x, z0 = V.pos.z, k = 1 - Math.exp(-dt * 7); V.pos.x += (v[0] - x0) * k; V.pos.z += (v[1] - z0) * k; const a = Math.min(1, dt * 10); o.vx += ((V.pos.x - x0) / dt - o.vx) * a; o.vz += ((V.pos.z - z0) / dt - o.vz) * a;
  }

  // ---------- dáng người và vợt ----------
  const tA = V3(), tB = V3(), tC = V3(), tD = V3(), M4 = new THREE.Matrix4();
  function ve(o, dt) {
    const V = o.V, b = o.b, s = dau(b), g = o.g, trenKhong = P.y; let nhay = 0, ha = .1, nga = -.12, nghieng = 0;
    if (g) { g.t += dt; if (!g.xong && g.t >= g.tc) { g.xong = true; g.dung?.(); } if (g.t > g.tc + .55) o.g = null; }
    if (S.ph === 'het' && tMay > .5) { if (!V.clip) V.dongTac(S.th === b ? 'victory_celebration' : 'defeat_02'); } else if (V.clip) V.dongTac(null);
    V.vel.set(o.vx, 0, o.vz); if (!V.clip) V.yaw = yawBen(b);
    let e = 0; if (g) { e = g.t < g.tc ? muot(g.t / g.tc) : 1 - muot((g.t - g.tc) / .5); const p = g.p; if (p.y < .9) { ha += (1.05 - p.y) * .38 * e; nga -= .32 * e; } if (p.y > 2.2) nhay = Math.min(.4, (p.y - 2.2) * .85) * Math.sin(Math.PI * kep((g.t - g.tc + .2) / .4, 0, 1)); if (g.loai === 'tren') nga += (g.t < g.tc ? .3 * Math.sin(Math.PI * g.t / g.tc) : -.12 * e); }
    const xoay = g ? (g.t < g.tc ? -.55 : .35) * Math.sin(Math.PI * kep(g.t < g.tc ? g.t / g.tc * .6 : (g.t - g.tc) / .5, 0, 1)) * (g.trai ? -1 : 1) : 0;
    V.maj(dt, { lech: { L: [.08, .2], R: [-.06, -.2] }, ha, nga, lui: 0, xoay, nhay, nguong: .15, moGoi: .35, yawChan: { L: .2, R: -.2 }, sau: (T, w) => {
      const F = tA.set(Math.cos(T.yaw), 0, -Math.sin(T.yaw)).clone(), R = V3(-F.z, 0, F.x), vai = T.vaiO('R'), the = (h, out) => out.set(0, 0, 0).addScaledVector(F, h[0]).addScaledVector(R, h[2]).addScaledVector(UP, h[1]);
      const tay = the(DANG.cho.h, tB).add(vai).clone(), huong = the(DANG.cho.d, tC).clone();
      if (g) { const D = DANG[g.loai], lat = g.trai ? -1 : 1, dao = a => [a[0], a[1], a[2] * lat - (g.trai && a === D.lay.h ? .25 : 0)];
        const lh = the(dao(D.lay.h), V3()).add(vai), ld = the(dao(D.lay.d), V3()), sh = the(dao(D.sau.h), V3()).add(vai), sd = the(dao(D.sau.d), V3());
        const cd = V3().copy(g.p).sub(vai).normalize(); if (g.loai === 'tren') cd.lerp(UP, .35).normalize(); const ch = V3().copy(g.p).addScaledVector(cd, -.5); const xa = ch.clone().sub(vai); if (xa.length() > .56) ch.copy(vai).addScaledVector(xa.normalize(), .56); cd.copy(g.p).sub(ch).normalize();
        const mix = (h1, d1, h2, d2, u) => { tay.lerpVectors(h1, h2, u); huong.copy(d1).normalize().lerp(tD.copy(d2).normalize(), u); if (huong.lengthSq() < .02) huong.addScaledVector(R, .3); };
        const cho = tay.clone(), chd = huong.clone(), t = g.t, m = g.tc * .5; if (t < m) mix(cho, chd, lh, ld, muot(t / m)); else if (t < g.tc) { const u = (t - m) / (g.tc - m); mix(lh, ld, ch, cd, u * u); } else if (t < g.tc + .17) mix(ch, cd, sh, sd, muot((t - g.tc) / .17)); else mix(sh, sd, cho, chd, muot((t - g.tc - .17) / .38)); }
      T.tay('R', tay, V3().copy(R).multiplyScalar(.6).addScaledVector(UP, -.8).addScaledVector(F, -.3), w);
      const giu = S.ph === 'giao' && S.gb === b && !(g && g.t > g.tc * .9); const trai = T.vaiO('L').addScaledVector(F, giu ? .42 : .26).addScaledVector(R, giu ? .1 : -.16).addScaledVector(UP, giu ? -.28 : g?.loai === 'tren' ? .3 * e - .25 : -.3); T.tay('L', trai, V3().copy(R).multiplyScalar(-.6).addScaledVector(UP, -.8), w);
      if (giu) { cau.userData.tay = T.tayO('L').addScaledVector(F, .09).addScaledVector(UP, .03); }
      T.nhinVe(P, .7, nga);
      // vợt : cán ở bàn tay phải, mặt vợt quay về phía lưới
      const Y = huong.normalize(), Z = V3().copy(F).addScaledVector(Y, -F.dot(Y)); if (Z.lengthSq() < .01) Z.copy(UP).addScaledVector(Y, -UP.dot(Y)); Z.normalize(); const X = V3().crossVectors(Y, Z); o.vot.quaternion.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); o.vot.position.copy(T.tayO('R')).addScaledVector(Y, .06);
    } });
    if (V.clip) { o.vot.position.copy(V.tayO('R')); o.vot.quaternion.setFromAxisAngle(UP, V.yaw); }
  }
  function ketQua(ben, ly) {   // chủ sân : ghi điểm
    S.th = ben; S.ly = ly; S.d[ben]++; S.gb = ben; S.V = [0, 0]; tMay = 0; const [a, c] = S.d, m = Math.max(a, c); S.ph = (m >= DIEM && Math.abs(a - c) >= 2) || m >= TRAN ? 'het' : 'diem';
  }
  return {
    san, cong, get S() { return S; }, get P() { return P; }, get ng() { return ng; }, get bay() { return bay; }, bam, get tMay() { return tMay; },
    // cuối một quả : { b (bên thắng), ly }
    phanXu: () => { const d = bay.d, by = bay.b; return d.luoi ? { b: 1 - by, ly: 'vướng lưới' } : trongSan(d.den, 1 - by) ? { b: by, ly: 'trong sân' } : { b: 1 - by, ly: 'ra ngoài' }; },
    dong() { S = null; khoa = ''; for (const o of ng) if (o) { o.V.libere(); san.remove(o.vot); } ng = [null, null]; bay = null; choNhan = baoDanh = null; san.visible = false; hetCu = ''; },
    // vai : { toi: 0 | 1 | −1, chu } ; tin : tin của đối thủ (chủ : của khách ; khách : không dùng)
    image(dt, s, hien, vai, tin) {
      if (!s) { if (S) this.dong(); return null; }
      if (!S || S.id !== s.id) { this.dong(); bay = null; }
      if (!vai.chu && choNhan) { if (choNhan.k > s.q && (s.ph === 'bay' || (s.ph === 'giao' && s.gb === vai.toi))) s = { ...s, q: choNhan.k, cu: choNhan, ph: 'bay' }; else if (s.cu !== choNhan) choNhan = null; }   // chủ sân chưa kịp nhận cú đánh của mình
      S = s; toi = vai.toi; chu = vai.chu; san.visible = hien; if (!hien && !vai.chu) return null; xepNguoi();
      const kk = S.ph + '|' + S.d + '|' + (S.ph === 'giao' ? S.gb : ''); if (kk !== hetCu) { hetCu = kk; tMay = 0; if (S.ph === 'giao') { bay = null; for (const o of ng) { o.g = null; o.may = null; } } } tMay += dt;
      // tin từ máy khác
      const cu = chu ? tin?.cu : S.cu; if (cu && cu.k > (bay?.k ?? (chu ? S.q : -1)) && cu.b !== toi && !(chu && (cu.k !== S.q + 1 || !(S.ph === 'bay' || (S.ph === 'giao' && S.gb === cu.b))))) {
        if (chu) { S.q = cu.k; S.cu = cu; S.ph = 'bay'; } else { S.q = cu.k; } if (S.ph === 'bay') { batDauBay(cu, 0); const o = ng[cu.b]; vungVot(o, .03, P0.set(...cu.p), null); ctx.tieng(cu.kieu === 'dap' ? 'dap' : 'danh', .8); } }
      if (chu && toi === 0 && S.u[1] && tin?.V) ng[1].nhan = tin.V;
      if (!chu) for (const b of [0, 1]) if (b !== toi) ng[b].nhan = S.V[b] || null;
      for (const o of ng) { if (cuaMinh(o.b)) { if (S.ph !== 'het') dieuKhien(o, dt); else o.vx = o.vz = 0; } else if (S.ph === 'bay' || o.nhan) theoMang(o, dt); else { const [x, z] = choDung(o.b); o.nhan = null; S.V[o.b] ||= [x, z]; theoMang(o, dt); } }
      // quả cầu
      let bao = null;
      if (bay) { bay.t += dt * bay.kd; if (bay.t >= bay.d.T && !bay.xong) { bay.xong = true; ctx.tieng('roi', .5); }
        if (bay.xong) { bay.tre += dt; const nhan = 1 - bay.b; if (chu) { if (S.ph === 'bay' && (cuaMinh(nhan) || tin?.roi === bay.k || bay.d.luoi || bay.tre > 3)) { const r = this.phanXu(); ketQua(r.b, r.ly); } } else if (nhan === toi) bao = bay.k; }
        taiLuc(bay.d, bay.t, P); taiLuc(bay.d, Math.min(bay.d.T, bay.t + .02), P0); if (!bay.xong && P0.distanceToSquared(P) > 1e-8) VC.lerp(P0.sub(P).normalize(), Math.min(1, dt * 25)).normalize(); else if (bay.xong) VC.lerp(tA.set(.95, -.3, .1).normalize(), Math.min(1, dt * 12)).normalize(); lech.multiplyScalar(Math.exp(-dt * 14)); P.add(lech); }
      for (const o of ng) if (o) ve(o, dt);
      if (!bay && cau.userData.tay && S.ph === 'giao') { P.copy(cau.userData.tay); VC.set(0, -1, 0); }
      cau.position.copy(P); cau.quaternion.setFromUnitVectors(UP, VC); bongCau.visible = P.y > .1; bongCau.position.set(P.x, .02, P.z);
      for (let i = 13; i > 0; i--) cuVet[i].copy(cuVet[i - 1]); cuVet[0].copy(P); if (!bay || bay.t < .02) for (const q of cuVet) q.copy(P); const a = vet.geometry.attributes.position; cuVet.forEach((q, i) => a.setXYZ(i, q.x, q.y, q.z)); a.needsUpdate = true;
      const den = bay && !bay.xong && bay.b !== toi && toi >= 0; choRoi.visible = !!den; if (den) { choRoi.position.x = bay.d.den[0]; choRoi.position.z = bay.d.den[1]; choRoi.material.color.set(trongSan(bay.d.den, toi) && !bay.d.luoi ? 0xffe14a : 0xff5a4a); }
      if (chu) { S.V = [0, 1].map(b => (cuaMinh(b) ? [Math.round(ng[b].V.pos.x * 100) / 100, Math.round(ng[b].V.pos.z * 100) / 100] : 0));
        if (S.ph === 'diem' && tMay > 2.4) { S.ph = 'giao'; S.cu = null; } }
      const dep = den && !ng[toi].g ? Math.max(...[.08, .14].map(u => thuan(toi, ng[toi].V.pos.x, ng[toi].V.pos.z, taiLuc(bay.d, bay.t + u * bay.kd)))) : 0;
      return { bao, dep, danh: baoDanh };
    },
    layDanh() { const d = baoDanh; baoDanh = null; return d; },
  };
}
const UP = new THREE.Vector3(0, 1, 0);
