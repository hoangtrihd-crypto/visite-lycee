// Trang thử : cây liễu (bờ hồ), cây bàng (sân trường), cây bằng lăng (vỉa hè) trên bản đồ v11.
// Les arbres sont en mètres (GLB, Y en haut) ; la map est en unités Hammer (1 m ≈ 39,37 u).
// Phím 9 : ẩn / hiện cây ; phím 0 : bật / tắt gió. Bảng góc phải : số cây, tam giác, FPS.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import * as SkeletonUtils from '../lib/addons/SkeletonUtils.js';

const M = 39.37;
const attendre = () => new Promise(r => { const f = () => window.__game ? r(window.__game) : setTimeout(f, 200); f(); });
const G = await attendre();

// ---- bảng thông tin ----
const bang = document.createElement('div');
bang.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:7;background:rgba(20,16,14,.85);color:#fff8ec;font:13px/1.45 "Be Vietnam Pro",system-ui,sans-serif;padding:8px 12px;border-radius:8px;border-left:4px solid #9b59d0;min-width:230px';
bang.innerHTML = '<b>Thử cây trên bản đồ</b><div id="cay-tt">Đang tải cây…</div><div id="cay-fps"></div>' +
  '<div style="display:flex;gap:6px;margin-top:6px"><button id="cay-an" style="font-size:13px;padding:4px 10px;min-height:30px">Ẩn cây (9)</button>' +
  '<button id="cay-gio" style="font-size:13px;padding:4px 10px;min-height:30px;background:#3a2f2a">Tắt gió (0)</button></div>';
document.body.appendChild(bang);
const $ = id => document.getElementById(id);

const t0 = performance.now();
const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
const places = await fetch('cay.json').then(r => r.json());
const fichiers = [...new Set(places.flatMap(p => p.loai === 'bằng lăng' ? [p.f, p.f + '_xa'] : [p.f]))];
let octets = 0;
const modeles = Object.fromEntries(await Promise.all(fichiers.map(async f => {
  const buf = await fetch('cay/' + f.replace(/_gio_xa$/, '_xa_gio') + '.glb').then(r => r.arrayBuffer()); octets += buf.byteLength;
  return [f.replace('_xa_gio', '_gio_xa'), await L.parseAsync(buf, '')];
})));

const groupe = new THREE.Group(); groupe.name = 'cay_thu';
const arbres = []; let tris = 0; const parLoai = {};
// bằng lăng : bản gần (< 35 m) và bản xa (ít lá hơn, thân giản lược)
const XA = 35 * M;
function instance(f, p) {
  const gl = modeles[f];
  const o = SkeletonUtils.clone(gl.scene);
  o.scale.setScalar(M * p.s); o.rotation.y = p.yaw * Math.PI / 180;
  o.position.set(p.p[0], p.p[1] - 2, p.p[2]);           // un peu enfoncé : pas de pied qui flotte
  let t = 0;
  o.traverse(m => { if (m.isMesh) { t += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; m.frustumCulled = false; } });
  groupe.add(o);
  const mixer = new THREE.AnimationMixer(o);
  const nhe = gl.animations.find(a => /nhe|vent/.test(a.name)), manh = gl.animations.find(a => /manh/.test(a.name));
  const an = nhe && mixer.clipAction(nhe), am = manh && mixer.clipAction(manh);
  if (an) { an.play(); an.time = Math.random() * nhe.duration; }
  if (am) { am.play(); am.time = Math.random() * manh.duration; am.setEffectiveWeight(0); }
  return { o, mixer, an, am, t };
}
for (const p of places) {
  const pres = instance(p.f, p), loin = modeles[p.f + '_xa'] ? instance(p.f + '_xa', p) : null;
  tris += loin ? loin.t : pres.t;
  pres.o.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(pres.o), sph = bb.getBoundingSphere(new THREE.Sphere());
  sph.radius *= 1.15;                                    // marge pour le balancement au vent
  arbres.push({ pres, loin, cur: pres, liu: p.loai === 'liễu', pos: pres.o.position, sph });
  parLoai[p.loai] = (parLoai[p.loai] || 0) + 1;
}
G.world.parent.add(groupe);
const tTai = ((performance.now() - t0) / 1000).toFixed(1);
$('cay-tt').innerHTML = `${places.length} cây (${Object.entries(parLoai).map(([k, v]) => v + ' ' + k).join(', ')})<br>` +
  `${Math.round(tris / 1000)} nghìn tam giác (bản xa) · ${(octets / 1048576).toFixed(1)} MB · tải ${tTai} s`;

// ---- gió : nhẹ liên tục, thỉnh thoảng một cơn mạnh 5-8 s (lan dần từ hồ vào) ----
let gio = true, raf = 0, prochain = performance.now() / 1000 + 12, fin = 0, debut = 0;
const clock = new THREE.Clock(); const cam = new THREE.Vector3();
let n = 0, tAcc = 0, fps = 0;
// tri visuel maison : hors du champ de vision ou à plus de 250 m -> pas dessiné, pas animé
const frus = new THREE.Frustum(), mat = new THREE.Matrix4(), LOIN = 250 * M;
addEventListener('frame', () => {
  G.camera.getWorldPosition(cam);
  G.camera.updateMatrixWorld(); mat.multiplyMatrices(G.camera.projectionMatrix, G.camera.matrixWorldInverse); frus.setFromProjectionMatrix(mat);
  for (const a of arbres) {
    const d = a.sph.center.distanceTo(cam), vu = d - a.sph.radius < LOIN && frus.intersectsSphere(a.sph);
    a.cur = a.loin && d > XA ? a.loin : a.pres;
    a.pres.o.visible = vu && a.cur === a.pres; if (a.loin) a.loin.o.visible = vu && a.cur === a.loin;
  }
});
addEventListener('frame', () => {
  const dt = Math.min(clock.getDelta(), 0.1), t = performance.now() / 1000;
  n++; tAcc += dt; if (tAcc > 1) { fps = n / tAcc; n = 0; tAcc = 0;
    $('cay-fps').textContent = `${fps.toFixed(0)} FPS · ${G.renderer.info.render.calls} lệnh vẽ · ${Math.round(G.renderer.info.render.triangles / 1000)} nghìn tam giác/khung`; }
  if (!gio || !groupe.visible) return;
  if (!raf && t > prochain) { raf = 1; debut = t; fin = t + 5 + Math.random() * 3; }
  if (raf && t > fin) { raf = 0; prochain = t + 12 + Math.random() * 13; }
  for (const a0 of arbres) {
    const a = a0.cur; if (!a.o.visible) continue; a.pos = a0.pos;
    // cơn gió đến từ phía hồ (+X) : les arbres à l'est réagissent d'abord
    const cible = raf && t > debut + (2500 - a.pos.x) / 1500 ? 1 : 0;
    if (a.am) { const w = a.am.getEffectiveWeight(); const k = THREE.MathUtils.damp(w, cible, 1.2, dt); a.am.setEffectiveWeight(k); a.an.setEffectiveWeight(1 - k); }
    // loin (> 120 m) : on anime 4 fois moins souvent
    const d = a.pos.distanceTo(cam);
    if (d < 120 * M) a.mixer.update(dt);
    else { a.acc = (a.acc || 0) + dt; if (a.acc > 0.25) { a.mixer.update(a.acc); a.acc = 0; } }
  }
});
const basculer = () => { groupe.visible = !groupe.visible; $('cay-an').textContent = groupe.visible ? 'Ẩn cây (9)' : 'Hiện cây (9)'; };
const gioOnOff = () => { gio = !gio; $('cay-gio').textContent = gio ? 'Tắt gió (0)' : 'Bật gió (0)'; };
$('cay-an').addEventListener('click', basculer); $('cay-gio').addEventListener('click', gioOnOff);
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Digit9') basculer(); if (e.code === 'Digit0') gioOnOff(); });
// reflet du lac : seulement les liễu à moins de 80 m (les autres arbres sont loin de l'eau)
let caches = [];
addEventListener('reflet-avant', () => { caches = [];
  for (const a of arbres) { const o = a.cur.o; if (o.visible && (!a.liu || a.sph.center.distanceTo(cam) > 80 * M)) { o.visible = false; caches.push(o); } } });
addEventListener('reflet-apres', () => { for (const o of caches) o.visible = true; caches = []; });
window.__cay = { groupe, arbres, places };
