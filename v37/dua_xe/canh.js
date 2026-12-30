// Hình của cuộc đua : xe đạp (bánh lăn, bẻ lái, giò đạp), người đạp xe (chân tay tính bằng hình học), nón, rào, xe cộ, người qua đường.
import * as THREE from 'three';
import { GLTFLoader } from '../../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../../lib/addons/meshopt_decoder.module.js';
import { mergeGeometries } from '../../lib/addons/BufferGeometryUtils.js';
import { construire } from '../perso.js';
import { xuong, xoayOs, TRAI } from '../tu_the.js';
import { haiDot, nhanTen, cfgMay, cfgDoi } from '../vdv.js';
import { U, kep } from './duong.js';

export const DUONG_Z = 24, HE_Z = 32;   // cao độ mặt đường, vỉa hè (đơn vị map)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const goc = new URL('./', import.meta.url).href, KHO = new Map();
export const tai = f => { let p = KHO.get(f); if (!p) { p = loader.loadAsync(new URL(f, goc).href).then(g => { g.scene.traverse(m => { if (m.isMesh) m.material.metalness = 0; }); return g.scene; }); p.catch(() => KHO.delete(f)); KHO.set(f, p); } return p; };

// ---------- xe đạp ----------
const HUB_T = .3077, HUB_S = .3145, GIO_R = .172, PEDAL_X = .118, TRUC = V(0, 1, -.215).normalize(), QUAY_180 = Q().setFromAxisAngle(V(0, 0, 1), Math.PI);
function son(m, mau) {   // đổi màu sơn : chỉ phần xanh lam của ảnh
  const n = m.clone(), u = { value: new THREE.Color(mau) }; n.onBeforeCompile = s => { s.uniforms.uSon = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSon;').replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 c = diffuseColor.rgb; float k = smoothstep(1.35, 2.1, c.b / max(c.r, .004)) * smoothstep(.02, .07, c.b), l = dot(c, vec3(.25, .45, .3)); diffuseColor.rgb = mix(c, uSon * clamp(l * 3.1, .12, 1.7), k); }'); }; n.customProgramCacheKey = () => 'son_dua'; return n;
}
const bongTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 3, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.55, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const bongMat = new THREE.MeshBasicMaterial({ map: bongTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), bongGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export const bong = (w, d) => { const m = new THREE.Mesh(bongGeo, bongMat); m.scale.set(w, 1, d); m.position.y = .02; m.renderOrder = 1; return m; };

export function taoXeDap(mau, scene) {
  const G = new THREE.Group(), N = new THREE.Group(), o = scene.clone(true), n = k => o.getObjectByName(k), vl = []; G.scale.setScalar(U); G.add(N, bong(.75, 1.9)); N.add(o);
  o.traverse(m => { if (m.isMesh) { m.material = son(m.material, mau); m.castShadow = true; vl.push(m.material); } });
  const lai = n('lai'), gio = n('gio'), bt = n('banh_truoc'), bs = n('banh_sau'), gio2 = gio.clone(true); gio.parent.add(gio2); const lai0 = lai.quaternion.clone(), qx = Q(), X = V(1, 0, 0); let lan = 0, dap = 0;
  return { G, N, o, lai, get dap() { return dap; }, set dap(v) { dap = v; },
    dat(p, h, nghieng, be, dDuong, dDap) {   // p : vị trí Three ; h : hướng Hammer ; nghieng, be : dương = sang trái
      G.position.copy(p); G.rotation.y = h + Math.PI / 2; N.rotation.z = -nghieng; lan += dDuong; dap += dDap; lai.quaternion.setFromAxisAngle(TRUC, be).multiply(lai0);
      bt.rotation.x = lan / HUB_T; bs.rotation.x = lan / HUB_S; gio.quaternion.setFromAxisAngle(X, dap); gio2.quaternion.copy(gio.quaternion).multiply(QUAY_180); G.updateMatrixWorld(true);
    },
    pedal(c, out) { const s = c === 'L' ? 1 : -1; return out.set(s * PEDAL_X, .322 - s * Math.cos(dap) * GIO_R, -.078 - s * Math.sin(dap) * GIO_R); },
    libere() { G.removeFromParent(); for (const m of vl) m.dispose(); } };
}

// ---------- người đạp xe ----------
const YEN = [.905, -.235];   // hông trên yên (cao, trước)
export function taoNguoiDap(lib, cfg, xe, { ten = '', mauTen = '#fff' } = {}) {
  const p = construire(lib, cfg), O = p.objet, os = xuong(O), h = cfg.taille || 1.65; xe.N.add(O); O.rotation.set(0, 0, 0); O.position.set(0, 0, 0); xe.G.updateMatrixWorld(true); p.maj(.001, 0); O.updateMatrixWorld(true); p.maj(.001, 0);
  O.rotation.y = -Math.PI / 2; O.updateMatrixWorld(true);
  const qN = Q(), nghi = Object.values(os).map(b => [b, b.quaternion.clone()]), qChan = {}; xe.N.getWorldQuaternion(qN).invert(); for (const c of ['L', 'R']) qChan[c] = qN.clone().multiply(os[c + '_Foot'].getWorldQuaternion(Q()));
  const nhan = ten ? nhanTen(ten, mauTen) : null; if (nhan) { xe.G.add(nhan); nhan.position.y = 2.02; nhan.scale.multiplyScalar(.8); }
  const a = V(), b = V(), c = V(), q = Q(), q2 = Q(), W = p => xe.N.localToWorld(p), huong = v => v.applyQuaternion(xe.N.getWorldQuaternion(q)), dai = h / 1.65;
  return { p, O, os, nhan,
    // cui : 0 đạp thường, 1 đạp nước rút (rạp người) ; lac : lắc người theo nhịp
    maj(cui = 0) {
      for (const [k, r] of nghi) k.quaternion.copy(r); const lac = Math.sin(xe.dap) * (.02 + .05 * cui); O.updateMatrixWorld(true);
      xoayOs(O, os.Hip, TRAI, .16 + .14 * cui); xoayOs(O, os.Waist, TRAI, .1 + .12 * cui); xoayOs(O, os.Spine01, TRAI, .08 + .1 * cui); xoayOs(O, os.Head, TRAI, -.24 - .28 * cui);
      xe.N.worldToLocal(os.Hip.getWorldPosition(a)); O.position.x += lac * .3 - a.x; O.position.y += YEN[0] + .035 * cui - a.y; O.position.z += YEN[1] + .05 * cui - a.z; O.updateMatrixWorld(true);
      for (const k of ['L', 'R']) {
        const s = k === 'L' ? 1 : -1; xe.pedal(k, b); const len = .11 * dai, goc = .28 * Math.sin(xe.dap + (s > 0 ? 0 : Math.PI) + .6); b.x -= s * .022; b.y += .105 * dai; b.z -= len;
        haiDot(os[k + '_Thigh'], os[k + '_Calf'], os[k + '_Foot'], W(b), huong(c.set(s * .1, .25, 1)));
        const B = os[k + '_Foot']; xe.N.getWorldQuaternion(q).multiply(q2.setFromAxisAngle(a.set(1, 0, 0), goc)).multiply(qChan[k]); B.parent.getWorldQuaternion(q2); B.quaternion.copy(q2.invert().multiply(q)); B.updateMatrixWorld(true);
        // tay nắm ghi đông (tọa độ trong cụm lái)
        b.set(s * .285, .085, -.115); xe.lai.localToWorld(b); haiDot(os[k + '_Upperarm'], os[k + '_Forearm'], os[k + '_Hand'], b, huong(c.set(s * .55, -.8, -.25)));
      }
    },
    libere() { O.removeFromParent(); if (nhan) { nhan.removeFromParent(); nhan.material.map.dispose(); nhan.material.dispose(); } p.libere(); } };
}
export const MAU_XE = ['#e23b2e', '#1f74d1', '#f0b51e', '#2fa35a', '#8a4bc4', '#e8762c', '#2bb3b8', '#e65a94'];
export { cfgMay, cfgDoi };

// ---------- đồ tĩnh ----------
const mau = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const hop = (w, h, d, x, y, z, c) => mau(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
function hinhNon() { const o = [hop(.36, .035, .36, 0, .0175, 0, '#2b2b2b')], R = y => .135 - (y - .03) / .67 * .108, bac = [[.03, .2, '#e8501c'], [.2, .33, '#f3f1ea'], [.33, .46, '#e8501c'], [.46, .56, '#f3f1ea'], [.56, .7, '#e8501c']]; for (const [a, b, c] of bac) o.push(mau(new THREE.CylinderGeometry(R(b), R(a), b - a, 14, 1, b < .69).translate(0, (a + b) / 2, 0), c)); return mergeGeometries(o); }
function hinhRao() { const o = []; for (const y of [.55, .85]) for (let i = 0; i < 6; i++) { const s = new THREE.Shape(), x = -.75 + i * .25; s.moveTo(x, 0); s.lineTo(x + .25, 0); s.lineTo(Math.min(.75, x + .33), .18); s.lineTo(Math.min(.75, x + .08), .18); s.closePath(); if (!i) { s.curves.length = 0; s.moveTo(-.75, 0); s.lineTo(-.5, 0); s.lineTo(-.42, .18); s.lineTo(-.75, .18); s.closePath(); } o.push(mau(new THREE.ExtrudeGeometry(s, { depth: .025, bevelEnabled: false }).translate(0, y, -.0125), i % 2 ? '#f2f0ea' : '#d3281f')); } for (const x of [-.6, .6]) for (const s of [-1, 1]) o.push(mau(new THREE.BoxGeometry(.04, 1.1, .03).rotateX(s * .3).translate(x, .53, s * .16), '#c9ccd0')); return mergeGeometries(o); }
const vlMau = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const hoaTiet = (w, h, ve) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const oGa = () => hoaTiet(256, 256, (g, W) => { const R = (a, k) => k * (1 + .13 * Math.sin(a * 3 + 1) + .09 * Math.sin(a * 5 + 2) + .05 * Math.sin(a * 9)); const v = (k, m) => { g.fillStyle = m; g.beginPath(); for (let i = 0; i < 80; i++) { const a = i / 80 * 6.283, r = R(a, k); g.lineTo(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r); } g.closePath(); g.fill(); };
  g.filter = 'blur(5px)'; v(98, 'rgba(70,62,52,.55)'); g.filter = 'blur(2px)'; v(84, '#6e6355'); v(76, '#3b342c'); g.filter = 'blur(6px)'; g.translate(6, 8); v(56, '#1f1b17'); g.filter = 'none'; g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 260; i++) { const a = Math.random() * 6.283, r = 40 + Math.random() * 74, s = 1 + Math.random() * 4; g.fillStyle = `rgba(${[150, 110, 60][i % 3]},${[140, 100, 54][i % 3]},${[125, 88, 46][i % 3]},.8)`; g.beginPath(); g.ellipse(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r, s, s * .7, a, 0, 7); g.fill(); } });
const vongMui = (g, trai, W, H, m) => { g.save(); if (!trai) { g.translate(W, 0); g.scale(-1, 1); } g.strokeStyle = g.fillStyle = m; g.lineWidth = W * .17; g.lineJoin = 'round'; g.beginPath(); g.moveTo(W * .7, H * .97); g.lineTo(W * .7, H * .52); g.quadraticCurveTo(W * .7, H * .3, W * .48, H * .3); g.lineTo(W * .4, H * .3); g.stroke(); g.beginPath(); g.moveTo(W * .06, H * .3); g.lineTo(W * .43, H * .04); g.lineTo(W * .43, H * .56); g.closePath(); g.fill(); g.restore(); };
const muiDuong = trai => hoaTiet(256, 384, (g, W, H) => vongMui(g, trai, W, H, 'rgba(255,214,40,.95)'));   // sơn trên mặt đường
const muiTen = trai => hoaTiet(1024, 384, (g, W, H) => { g.fillStyle = '#c4201a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#fff'; g.lineWidth = 16; g.strokeRect(12, 12, W - 24, H - 24); g.lineWidth = 62; g.lineJoin = 'miter'; for (let i = 0; i < 4; i++) { const x = 180 + i * 220, s = trai ? -1 : 1; g.beginPath(); g.moveTo(x - s * 55, 66); g.lineTo(x + s * 55, H / 2); g.lineTo(x - s * 55, H - 66); g.stroke(); } });
function hinhMui() {   // mũi tên đặc chỉ sang trái (-x), rộng 2,6 m, viền đen phía sau
  const ve = k => { const s = new THREE.Shape(), q = [[-1.3 - k, 0], [-.25, 1 + k * 1.3], [-.25 + k * .8, .42 + k], [1.3 + k, .42 + k], [1.3 + k, -.42 - k], [-.25 + k * .8, -.42 - k], [-.25, -1 - k * 1.3]]; q.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; };
  return mergeGeometries([mau(new THREE.ExtrudeGeometry(ve(0), { depth: .16, bevelEnabled: false }), '#ffd21f'), mau(new THREE.ExtrudeGeometry(ve(.13), { depth: .1, bevelEnabled: false }).translate(0, 0, -.02), '#17181c')]);
}
let TEX = null;

// xe cộ đi ngược và cùng chiều (mô hình đã có của xe.js)
const XM = ['../../v27/xe/xe_may_do_chay.glb', '../../v27/xe/xe_may_den_chay.glb', '../xe/xe2612_01_chay.glb', '../xe/xe2612_08_chay.glb', '../xe/xeb_02_chay.glb'], XD = ['../xe/xec_05_chay.glb', '../xe/xec_10_chay.glb'];
const DO_DUNG = ['wave', 'lead', 'vision', 'dream', 'sh'];

export async function dungCanh({ scene, lib, DG, VC, soXeMay, soXeDap, nguoiNhe }) {
  const G = new THREE.Group(); G.name = 'dua_xe'; const bo = []; const giu = m => { bo.push(m); return m; };
  TEX ||= { ga: oGa(), trai: muiTen(true), phai: muiTen(false), dTrai: muiDuong(true), dPhai: muiDuong(false) };
  const T3 = (x, y, z = DUONG_Z) => V(x * U, z, -y * U), M4 = new THREE.Matrix4(), E = new THREE.Euler(), q = Q(), mot = V(U, U, U);
  const rai = (geo, mat, ds, bongDo = true) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, ds.length)); m.count = ds.length; ds.forEach(([p, r, s], i) => m.setMatrixAt(i, M4.compose(p, q.setFromEuler(E.set(0, r, 0)), s || mot))); m.computeBoundingSphere(); m.castShadow = bongDo; G.add(m); giu(geo); return m; };
  // nón : chia theo hàng để máy bỏ vẽ hàng ở xa ; đổ nón thì đổi ma trận
  const gNon = giu(hinhNon()), hang = VC.filter(v => v.k === 'non'); for (const v of hang) { v.luoi = rai(gNon, vlMau, v.non.map(c => [T3(c.x, c.y), v.h, mot])); v.non.forEach((c, i) => { c.i = i; c.v = v; }); }
  const gRao = giu(hinhRao()), dsRao = DG.rao.map(([x, y, h]) => [T3(x, y), h, mot]);
  for (const v of VC) if (v.k === 'rao') for (const [a, b, r] of [[-.75, 0, Math.PI / 2], [.75, 0, Math.PI / 2], [0, .62, 0], [0, -.62, 0]]) { const c = Math.cos(v.h), s = Math.sin(v.h); dsRao.push([T3(v.x + c * a - s * b, v.y + s * a + c * b), v.h + r]); }
  { const o = new Map(); for (const e of dsRao) { const k = Math.floor(e[0].x / 2400) + ',' + Math.floor(e[0].z / 2400); (o.get(k) || o.set(k, []).get(k)).push(e); } for (const ds of o.values()) rai(gRao, vlMau, ds, false); }   // chia ô 60 m để bỏ vẽ ô ở xa
  // ổ gà, hố đào
  const mGa = giu(new THREE.MeshLambertMaterial({ map: TEX.ga, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })), ga = rai(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mGa, VC.filter(v => v.k === 'oga' || v.k === 'rao').map(v => { const r = v.k === 'rao' ? 1.35 : v.r * 2.7; return [T3(v.x, v.y, DUONG_Z + .6), v.g || 0, V(r * U, 1, r * U * (v.k === 'rao' ? .8 : 1))]; }), false); ga.renderOrder = 1;
  // mỗi khúc rẽ : hai mũi tên sơn trên mặt đường, một biển lớn ở phía ngoài, một mũi tên to treo giữa ngã rẽ
  const MUI = [];
  { const gB = giu(new THREE.PlaneGeometry(3.4, 1.275)), gC = giu(mergeGeometries([hop(.09, 2.6, .09, -1.2, 1.3, -.06, '#8d9298'), hop(.09, 2.6, .09, 1.2, 1.3, -.06, '#8d9298'), hop(3.46, 1.33, .03, 0, 1.95, -.02, '#9a9ea3')])), mB = [giu(new THREE.MeshBasicMaterial({ map: TEX.trai })), giu(new THREE.MeshBasicMaterial({ map: TEX.phai }))], gM = giu(hinhMui()), vM = giu(new THREE.MeshBasicMaterial({ vertexColors: true })), gD = giu(new THREE.PlaneGeometry(2, 3).rotateX(-Math.PI / 2)), mD = [TEX.dTrai, TEX.dPhai].map(map => giu(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 }))), kD = [[], []];
    for (const [i0, d, goc] of DG.re) { const trai = goc > 0, cuoiCung = d > DG.iC - 30, a = Math.max(0, i0 - 8), h = DG.H[a];
      for (const m of [17, 8]) { const q = i0 - m * 2; if (q > 4 && Math.abs(DG.K[q]) < .04 && Math.abs(DG.K[q + 4]) < .05) kD[trai ? 0 : 1].push([T3(DG.X[q], DG.Y[q], DUONG_Z + .7), DG.H[q] - Math.PI / 2, mot]); }
      if (!cuoiCung) { const ra = (trai ? DG.RP[d] : DG.RT[d]) + 1.5, s = trai ? 1 : -1, g = new THREE.Group(); const b = new THREE.Mesh(gB, mB[trai ? 0 : 1]); b.position.y = 1.95; g.add(b, new THREE.Mesh(gC, vlMau)); g.position.copy(T3(DG.X[d] + Math.sin(DG.H[d]) * ra * s, DG.Y[d] - Math.cos(DG.H[d]) * ra * s, HE_Z)); g.scale.setScalar(U); g.rotation.y = h - Math.PI / 2; G.add(g); }
      const m = new THREE.Mesh(gM, vM); m.position.copy(T3(DG.X[d], DG.Y[d], DUONG_Z + 3.3 * U)); m.scale.setScalar(U * 1.05); m.rotation.y = h - Math.PI / 2 + (trai ? 0 : Math.PI); G.add(m); if (!trai) { m.rotation.y = h - Math.PI / 2; m.scale.x *= -1; m.material = vM2(); } MUI.push({ m, s: d * .5, y: m.position.y }); }
    function vM2() { return G.userData.vm2 ||= giu(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); }
    kD.forEach((ds, i) => { if (ds.length) rai(gD, mD[i], ds, false).renderOrder = 2; }); }
  // đích : tấm biển nổi trước cổng trường, nhìn thấy từ xa
  { const n = nhanTen('🏫 Cổng trường', '#ffd84a'), p = DG.diem(DG.dai, 0); n.position.copy(T3(p.x, p.y, DUONG_Z + 5.2 * U)); n.scale.multiplyScalar(U * 2.4); G.add(n); giu(n.material.map); giu(n.material); }
  // xe máy dựng lấn ra lòng đường, bà bán hoa quả
  await Promise.all(VC.map(async v => {
    if (v.k !== 'xe' && v.k !== 'hoaqua') return; const nguon = await (v.k === 'xe' ? tai(`../nha/xe/${DO_DUNG[v.m]}.glb`) : tai('hoa_qua.glb')).catch(() => null); if (!nguon) return; const o = nguon.clone(true), g = new THREE.Group();
    if (v.k === 'xe') { o.getObjectByName('xa')?.removeFromParent(); g.add(o); }
    else { o.scale.setScalar(1.85); o.position.y = .4189 * 1.85; g.add(o); }
    g.add(bong(1.5, 2.1)); g.position.copy(T3(v.x, v.y)); g.scale.setScalar(U); g.rotation.y = v.h + v.g; v.g3 = g; G.add(g); }));
  // xe chạy
  const XE = [], them = async (f, ng, i, tong) => { const nguon = await tai(f).catch(() => null); if (!nguon) return; const o = nguon.clone(true), g = new THREE.Group(), banh = []; o.traverse(m => { if (/^banh_/.test(m.name) && !/^banh_/.test(m.parent?.name || '')) banh.push([m, m.position.y]); }); g.add(o, bong(.8, 2)); g.scale.setScalar(U); G.add(g); XE.push({ g, o, banh, ng, pha: (i + .5) / tong, v: ng ? 4.1 : 2.3, r: .5, s: 0, l: 0 }); };
  await Promise.all([...Array.from({ length: soXeMay }, (_, i) => them(XM[i % XM.length], true, i, soXeMay)), ...Array.from({ length: soXeDap }, (_, i) => them(XD[i % XD.length], false, i, soXeDap))]); XE.sort((a, b) => a.ng - b.ng || a.pha - b.pha);
  // người qua đường
  const NG = VC.filter(v => v.k === 'nguoi').map(v => ({ v, p: null, l: v.ben * 9, tt: 'cho', t: v.cho, di: -v.ben, x: 0, y: 0 }));
  const capNguoi = (n, gan) => { if (gan && !n.p) { const p = construire(lib, cfgMay(n.v.m + 3, ['#d8d3c6', '#7fa3c7', '#c9736b', '#6f8f6a', '#e0b45c', '#8f7fb0'][n.v.m % 6]), { unite: U }); G.add(p.objet); n.b = bong(.8 * U, .8 * U); G.add(n.b); p.objet.updateMatrixWorld(true); n.p = p; } if (n.p) { n.p.objet.visible = n.b.visible = gan; } };
  scene.add(G);
  return { G, XE, NG, capNguoi, T3,
    muiTen(s, t) { for (const q of MUI) { const a = q.s - s; q.m.visible = a > -1 && a < 75; if (q.m.visible) q.m.position.y = q.y + Math.sin(t * 4) * .12 * U; } },
    doNon(c, huong) { if (c.do) return; c.do = .001; c.hg = huong; c.x0 = c.x; c.y0 = c.y; },
    khungNon(dt) { for (const v of hang) { let co = false; for (const c of v.non) if (c.do && c.do < 1) { c.do = Math.min(1, c.do + dt * 1.9); const u = c.do, x = c.x0 + Math.cos(c.hg) * u * 1.3, y = c.y0 + Math.sin(c.hg) * u * 1.3, k = V(Math.sin(c.hg), 0, Math.cos(c.hg)); c.x = x; c.y = y; const cao = .12 * Math.min(1, u * 3) + Math.sin(Math.PI * u) * .3; q.setFromAxisAngle(k, 1.42 * Math.min(1, u * 1.6)); v.luoi.setMatrixAt(c.i, M4.compose(T3(x, y, DUONG_Z + cao * U), q, mot)); co = true; } if (co) v.luoi.instanceMatrix.needsUpdate = true; } },
    dungLai() { for (const v of hang) { v.non.forEach((c, i) => { if (!c.do) return; c.do = 0; c.x = c.x0; c.y = c.y0; v.luoi.setMatrixAt(i, M4.compose(T3(c.x, c.y), q.setFromEuler(E.set(0, v.h, 0)), mot)); }); v.luoi.instanceMatrix.needsUpdate = true; } },
    datXe(x, p, h, nghieng, d) { x.g.position.copy(T3(p.x, p.y)); x.g.rotation.y = h + Math.PI / 2; x.o.rotation.z = -nghieng; for (const [m, r] of x.banh) m.rotation.x += d / r; },
    libere() { G.removeFromParent(); for (const n of NG) n.p?.libere(); G.traverse(m => { if (m.isInstancedMesh) m.dispose(); }); for (const m of bo) m.dispose?.(); } };
}
