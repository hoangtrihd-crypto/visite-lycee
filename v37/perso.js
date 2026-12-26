// Personnages des joueurs : pièces interchangeables (tête, haut, bas, chaussures) sur un squelette commun.
// Les pièces viennent de 3 modèles Tripo riggés avec le même squelette (convention « tripo »),
// découpés avec l'outil « segment » de Tripo (voir outils/LISEZMOI_personnages.txt).
// Chaque modèle mesure 1 unité de haut, regarde vers +X, pieds en y = 0.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import { clone as skClone } from '../lib/addons/SkeletonUtils.js';
import { vongLap, chuanBiNhay } from './hoat_hinh.js';

// v37 (anh LE) : thêm 7 người mẫu (5 bạn nam, 2 bạn nữ áo dài) + chú ; 20 000 tam giác, texture 1024, rig kiểu « tripo ».
// base : thư mục riêng của mô hình, tính từ file perso.js này (mặc định : base truyền vào chargerBiblio, tức ../v9/perso/)
export const MODELES = {
  garcon:  { nom: 'Nam, sơ mi trắng',        fichier: 'garcon' },
  garcon2: { nom: 'Nam, sơ mi, quần jean',   fichier: 'garcon2' },
  fille:   { nom: 'Nữ, áo dài',              fichier: 'fille' },
  ban1:    { nom: 'Nam, sơ mi dài tay',      fichier: 'ban1', base: './perso/' },
  ban2:    { nom: 'Nam, sơ mi caro',         fichier: 'ban2', base: './perso/' },
  ban3:    { nom: 'Nam, áo trắng có logo',   fichier: 'ban3', base: './perso/' },
  ban4:    { nom: 'Nam, áo sơ vin, quần đen', fichier: 'ban4', base: './perso/' },
  ban5:    { nom: 'Nam, áo trắng, quần jean', fichier: 'ban5', base: './perso/' },
  fille3:  { nom: 'Nữ, áo dài, đeo kính',    fichier: 'fille3', base: './perso/' },
  fille4:  { nom: 'Nữ, áo dài, tóc dài',     fichier: 'fille4', base: './perso/' },
  chu:     { nom: 'Chú, áo phông',           fichier: 'chu', base: './perso/' },
  ban6: { nom: 'Nam, sơ mi xanh, kính', fichier: 'ban6', base: './perso/' },
  fille5: { nom: 'Nữ, áo tứ thân vàng', fichier: 'fille5', base: './perso/' },
  fille6: { nom: 'Nữ, áo len vàng, quần hồng', fichier: 'fille6', base: './perso/' },
  fille7: { nom: 'Nữ, áo len đỏ, quần xanh', fichier: 'fille7', base: './perso/' },
  fille8: { nom: 'Nữ, áo đỏ sẫm, quần tím', fichier: 'fille8', base: './perso/' },
  fille9: { nom: 'Nữ, sơ mi trắng, quần cam', fichier: 'fille9', base: './perso/' },
  ban7: { nom: 'Nam, mũ lưỡi trai, áo gió xám', fichier: 'ban7', base: './perso/' },
  ban8: { nom: 'Nam, áo khoác nâu, quần jean', fichier: 'ban8', base: './perso/' },
  ban9: { nom: 'Nam, áo khoác đen, khăn', fichier: 'ban9', base: './perso/' },
  ban10: { nom: 'Nam, áo gió xanh than be', fichier: 'ban10', base: './perso/' },
  ban11: { nom: 'Nam, áo khoác xanh, quần kaki', fichier: 'ban11', base: './perso/' },
  ban12: { nom: 'Nam, áo bò', fichier: 'ban12', base: './perso/' },
  ban13: { nom: 'Nam, áo khoác be, quần jean', fichier: 'ban13', base: './perso/' },
  ban14: { nom: 'Nam, áo khoác be, áo len', fichier: 'ban14', base: './perso/' },
  ban15: { nom: 'Nam, mũ, áo khoác xanh than', fichier: 'ban15', base: './perso/' },
  ban16: { nom: 'Nam, áo gió đen be', fichier: 'ban16', base: './perso/' },
  ban17: { nom: 'Nam, áo gió xanh, kính', fichier: 'ban17', base: './perso/' },
  ban18: { nom: 'Nam, áo gió đen trắng xanh', fichier: 'ban18', base: './perso/' },
  ban19: { nom: 'Nam, áo gió tím', fichier: 'ban19', base: './perso/' },
};
// v37 : danh sách cho bot (máy) chọn hình : học sinh nam, nữ, người lớn
export const HS_NAM = ['garcon', 'garcon2', 'ban1', 'ban2', 'ban3', 'ban4', 'ban5', 'ban6', 'ban7', 'ban8', 'ban9', 'ban10', 'ban11', 'ban12', 'ban13', 'ban14', 'ban15', 'ban16', 'ban17', 'ban18', 'ban19'], NU = ['fille', 'fille3', 'fille4', 'fille5', 'fille6', 'fille7', 'fille8', 'fille9'], NGUOI_LON = ['chu'];
// v37 (anh LE) : thầy cô là một nhóm riêng, có hoạt động riêng : không có trong trình chọn nhân vật, bot không dùng.
// Chỉ tải khi cần : await taiThayCo(lib), rồi construire(lib, { corps: 'thay1', tete: 'thay1', haut: 'thay1', bas: 'thay1', chaussures: 'thay1' }).
export const THAY_CO = {
  thay1: { nom: 'Thầy, sơ mi xanh ngắn tay, thẻ đeo', fichier: 'thay1', base: './perso/', taille: 1.68 },
  co1:   { nom: 'Cô, váy xanh lá, vòng ngọc trai',   fichier: 'co1',   base: './perso/', taille: 1.56 },
  thay2: { nom: 'Thầy, sơ mi kẻ dài tay',            fichier: 'thay2', base: './perso/', taille: 1.68 },
};
export async function taiThayCo(lib, ids = Object.keys(THAY_CO)) {
  const L = lib.L || new GLTFLoader(); L.setMeshoptDecoder?.(MeshoptDecoder);
  await Promise.all(ids.filter(id => !lib.modeles[id]).map(async id => {
    const m = THAY_CO[id], b = new URL(m.base, import.meta.url).href;
    const [g, lab] = await Promise.all([L.loadAsync(b + m.fichier + '.glb'), fetch(b + m.fichier + '.labels.json').then(r => r.json())]);
    lib.modeles[id] = prepModele(g, lab);
  }));
  return lib;
}
export const PIECES = { tete: 'Đầu', haut: 'Áo', bas: 'Quần', chaussures: 'Giày dép' };
const CAT = { tete: 0, haut: 1, bas: 2, chaussures: 3 };
export const NOMS_PIECES = {
  tete: { garcon: 'Tóc ngắn', garcon2: 'Tóc hơi dài', fille: 'Tóc đuôi ngựa, kính', ban1: 'Tóc ngắn 2', ban2: 'Tóc dài mái', ban3: 'Tóc ngắn 3', ban4: 'Tóc ngắn 4', ban5: 'Tóc ngắn 5', fille3: 'Tóc dài, kính', fille4: 'Tóc dài thẳng', chu: 'Chú, tóc ngắn', ban6: 'Tóc ngắn, kính', fille5: 'Khăn mỏ quạ', fille6: 'Tóc ngắn mái bằng', fille7: 'Tóc ngang vai', fille8: 'Tóc buộc', fille9: 'Tóc buộc 2', ban7: 'Mũ lưỡi trai', ban8: 'Tóc ngắn 6', ban9: 'Tóc ngắn, kính 2', ban10: 'Tóc ngắn 7', ban11: 'Tóc ngắn 8', ban12: 'Tóc ngắn 9', ban13: 'Tóc ngắn 10', ban14: 'Tóc ngắn 11', ban15: 'Mũ lưỡi trai 2', ban16: 'Tóc dài mái 2', ban17: 'Tóc ngắn, kính 3', ban18: 'Tóc ngắn 12', ban19: 'Tóc ngắn 13' },
  haut: { garcon: 'Sơ mi trắng', garcon2: 'Sơ mi ngắn tay', fille: 'Áo dài (thân trên)', ban1: 'Sơ mi trắng dài tay', ban2: 'Sơ mi caro xanh', ban3: 'Áo trắng có logo', ban4: 'Áo trắng sơ vin', ban5: 'Áo trắng ngắn tay', fille3: 'Áo dài trắng', fille4: 'Áo dài trắng 2', chu: 'Áo phông', ban6: 'Sơ mi xanh dài tay', fille5: 'Áo tứ thân vàng', fille6: 'Áo len vàng sọc', fille7: 'Áo len đỏ', fille8: 'Áo đỏ sẫm', fille9: 'Sơ mi trắng (nữ)', ban7: 'Áo gió xám đen', ban8: 'Áo khoác nâu', ban9: 'Áo khoác đen, khăn', ban10: 'Áo gió xanh than be', ban11: 'Áo khoác xanh', ban12: 'Áo khoác bò', ban13: 'Áo khoác be', ban14: 'Áo khoác be, áo len', ban15: 'Áo khoác, polo sọc', ban16: 'Áo gió đen be', ban17: 'Áo gió xanh dương', ban18: 'Áo gió đen trắng xanh', ban19: 'Áo gió tím' },
  bas: { garcon: 'Quần đen', garcon2: 'Quần jean', fille: 'Áo dài (tà + quần)', ban1: 'Quần đen 2', ban2: 'Quần xanh đậm', ban3: 'Quần xanh than', ban4: 'Quần đen có thắt lưng', ban5: 'Quần jean 2', fille3: 'Tà áo + quần trắng', fille4: 'Tà áo + quần trắng 2', chu: 'Quần dài (chú)', ban6: 'Quần âu đen', fille5: 'Váy xanh, thắt lưng hồng', fille6: 'Quần hồng', fille7: 'Quần xanh rêu', fille8: 'Quần tím nhạt', fille9: 'Quần cam hồng', ban7: 'Quần kaki', ban8: 'Quần jean xanh đậm', ban9: 'Quần xám', ban10: 'Quần kaki be', ban11: 'Quần kaki nâu', ban12: 'Quần xanh than 2', ban13: 'Quần jean nhạt', ban14: 'Quần đen 3', ban15: 'Quần xanh than 3', ban16: 'Quần đen 4', ban17: 'Quần xanh than 4', ban18: 'Quần xanh than 5', ban19: 'Quần xanh than 6' },
  chaussures: { garcon: 'Dép quai hậu', garcon2: 'Dép tông', fille: 'Giày trắng', ban1: 'Dép quai hậu 2', ban2: 'Dép quai hậu 3', ban3: 'Dép quai hậu 4', ban4: 'Dép quai hậu 5', ban5: 'Dép quai hậu 6', fille3: 'Giày trắng 2', fille4: 'Giày trắng 3', chu: 'Dép (chú)', ban6: 'Giày da đen', fille5: 'Giày vải đen', fille6: 'Dép quai hậu (nữ)', fille7: 'Giày trắng 4', fille8: 'Giày búp bê', fille9: 'Dép quai hậu (nữ) 2', ban7: 'Dép quai hậu 7', ban8: 'Dép quai hậu 8', ban9: 'Giày thể thao', ban10: 'Dép quai hậu 9', ban11: 'Giày da 2', ban12: 'Giày da 3', ban13: 'Giày da 4', ban14: 'Dép quai hậu 10', ban15: 'Giày da 5', ban16: 'Giày thể thao 2', ban17: 'Giày da 6', ban18: 'Giày thể thao 3', ban19: 'Giày thể thao 4' },
};
export const DEFAUT = {
  corps: 'garcon', taille: 1.65,
  tete: 'garcon', haut: 'garcon', bas: 'garcon', chaussures: 'garcon',
  couleurs: { haut: null, bas: null, chaussures: null },
  visage: null,   // { img: dataURL, s: 1, y: 0 }
};
export function lireConfig() {
  try { const c = JSON.parse(localStorage.getItem('lycee-perso') || 'null'); if (c && MODELES[c.corps]) return { ...DEFAUT, ...c, couleurs: { ...DEFAUT.couleurs, ...(c.couleurs || {}) } }; } catch {}
  return structuredClone(DEFAUT);
}
export function ecrireConfig(c) { try { localStorage.setItem('lycee-perso', JSON.stringify(c)); return true; } catch { return false; } }

// ---------- chargement de la bibliothèque de pièces ----------
export async function chargerBiblio(base, onProg, baseClips, baseNhay, fileRepos) {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  const lib = { modeles: {} };
  let fait = 0; const total = Object.keys(MODELES).length + 1;
  const prog = () => onProg?.(++fait / total);
  await Promise.all(Object.entries(MODELES).map(async ([id, m]) => {
    const [g, lab] = await Promise.all([L.loadAsync((m.base ? new URL(m.base, import.meta.url).href : base) + m.fichier + '.glb'), fetch((m.base ? new URL(m.base, import.meta.url).href : base) + m.fichier + '.labels.json').then(r => r.json())]);
    lib.modeles[id] = prepModele(g, lab); prog();
  }));
  // v15 : đi bộ, chạy, đứng yên = vòng lặp liền mạch (hoat_hinh.js) ; nhảy = clip một lần, đã bỏ đường bay
  // v16 : dáng đi nam (di_nam) / nữ (di_nu) tạo bằng Tripo « text to motion » (clip 5 s, nhiều bước : cắt lấy một chu kỳ) ;
  //       nhảy (nhay) = nhảy tại chỗ bằng hai chân. Nhảy khi đang đi / chạy : xem maj() (dáng sải chân của vòng chạy).
  lib.clips = {};
  // v33 (anh LE : dáng đi tạo từ chữ trông như zombie) : quay lại đi, chạy, nhảy có sẵn của Tripo cho mọi nhân vật
  const nguon = { marche: base, repos: base, chay: baseClips || base, nhay: baseNhay || baseClips || base };
  lib.L = L;
  const tai = await Promise.all(Object.entries(nguon).map(async ([nom, b]) => {
    try { return [nom, await L.loadAsync(nom === 'repos' && fileRepos ? fileRepos : b + nom + '.glb')]; } catch (e) { console.warn('hoạt hình ' + nom + ' :', e); return [nom, null]; }
  }));
  const phan = {};
  for (const [nom, a] of tai) {
    if (!a) continue;
    const os = {};
    a.scene.traverse(o => { if (o.isBone || /Bone|Hip/.test(o.name)) os[o.name] = o; });
    let clip = a.animations[0], info = {};
    if (nom === 'nhay') {
      // trục « lên » của mô hình trong hệ của BoneRoot (cha của Hip)
      a.scene.updateMatrixWorld(true);
      const len = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
      if (os.Hip?.parent) os.Hip.parent.getWorldQuaternion(q);
      len.applyQuaternion(q.invert());
      info = chuanBiNhay(clip, len); clip = info.clip;
    } else {
      info = vongLap(clip, { buoc: nom !== 'repos', H: nom === 'repos' ? 30 : 10, thanhPhan: phan.c, khung: nom === 'repos' ? 240 : 0, timChuKy: nom === 'di_nam' || nom === 'di_nu' });
      if (nom === 'marche') phan.c = info.thanhPhan;
      clip = info.clip;
      if (nom === 'di_nam' || nom === 'di_nu') clip = chinhDangDi(clip, lib.clips.marche?.clip, os);
    }
    lib.clips[nom] = { clip, os, info };
  }
  prog();
  return lib;
}

// v16 : dáng đi tạo từ chữ (Tripo) : đầu hơi ngửa lên và hông lắc mạnh theo chiều ngang.
// Lưng trên, cổ, đầu lấy theo dáng đi cũ (cùng pha : pha 0 = đùi trái ra trước), hông giữ nhịp lên xuống, lắc ngang giảm còn 30 %.
function chinhDangDi(clip, mau, os) {
  const tracks = clip.tracks.map(t => t.clone());
  if (mau) for (const ten of ['Spine01.quaternion', 'Spine02.quaternion', 'NeckTwist01.quaternion', 'NeckTwist02.quaternion', 'Head.quaternion']) {
    const i = tracks.findIndex(t => t.name === ten), src = mau.tracks.find(t => t.name === ten);
    if (i < 0 || !src) continue;
    const it = src.createInterpolant(), d = tracks[i], k = mau.duration / clip.duration, v = new Float32Array(d.values.length);
    for (let f = 0; f < d.times.length; f++) v.set(it.evaluate(Math.min(mau.duration, d.times[f] * k)), f * 4);
    tracks[i] = new THREE.QuaternionKeyframeTrack(ten, d.times, v);
  }
  const h = tracks.find(t => t.name === 'Hip.position');
  if (h && os.Hip?.parent) {
    os.Hip.parent.updateWorldMatrix(true, false);
    const q = new THREE.Quaternion(); os.Hip.parent.getWorldQuaternion(q);
    const len = new THREE.Vector3(0, 1, 0).applyQuaternion(q.invert()), v = h.values, n = v.length / 3;
    const m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) m[c] += v[i * 3 + c] / n;
    const o = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      o.set(v[i * 3] - m[0], v[i * 3 + 1] - m[1], v[i * 3 + 2] - m[2]);
      const dung = o.dot(len); o.addScaledVector(len, -dung).multiplyScalar(0.3).addScaledVector(len, dung);
      v[i * 3] = m[0] + o.x; v[i * 3 + 1] = m[1] + o.y; v[i * 3 + 2] = m[2] + o.z;
    }
  }
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

function prepModele(g, lab) {
  let sk; g.scene.traverse(o => { if (o.isSkinnedMesh) sk = o; });
  g.scene.updateMatrixWorld(true); sk.skeleton.update();
  const geo = sk.geometry, n = geo.attributes.position.count;
  const raw = atob(lab.labels), L = new Uint8Array(n); for (let i = 0; i < n; i++) L[i] = raw.charCodeAt(i);
  // raccord à la taille : tout ce qui est au-dessus des hanches va avec le haut (la tunique de l'áo dài y compris),
  // pour que chaque haut rejoigne chaque bas à la même hauteur
  { const v = new THREE.Vector3(); for (let i = 0; i < n; i++) if (L[i] === 2) { sk.getVertexPosition(i, v); if (v.y > 0.48) L[i] = 1; } }
  // une géométrie par pièce (mêmes sommets, triangles filtrés)
  const idx = geo.index.array, parts = [[], [], [], []];
  for (let t = 0; t < idx.length; t += 3) {
    const a = L[idx[t]], b = L[idx[t + 1]], c = L[idx[t + 2]];
    const k = (a === b || a === c) ? a : (b === c ? b : a);
    parts[k].push(idx[t], idx[t + 1], idx[t + 2]);
  }
  const map = sk.material.map; if (map) map.colorSpace = THREE.SRGBColorSpace;
  const out = { scene: g.scene, sk, map, bindMatrix: sk.bindMatrix.clone(), noms: sk.skeleton.bones.map(b => b.name), inv: sk.skeleton.boneInverses, geos: [], lum: [], tete: null };
  // positions de repos (espace de liaison) pour situer le visage et mesurer les pièces
  const p = new THREE.Vector3();
  const img = imageData(map?.image);
  for (let k = 0; k < 4; k++) {
    const g2 = new THREE.BufferGeometry();
    for (const [nm, at] of Object.entries(geo.attributes)) g2.setAttribute(nm, at);
    g2.setIndex(parts[k]); g2.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 1);
    out.geos.push(g2);
    out.lum.push(lumMoy(g2, img));
  }
  // boîte de la tête, dans l'espace des sommets bruts (les positions sont quantifiées : le shader du visage
  // travaille dans cet espace, on mesure donc aussi le facteur d'échelle vers les unités du modèle)
  const brut = new THREE.Box3(), reel = new THREE.Box3(), tete = new THREE.Box3();
  const used = new Set(parts[0]), P = geo.attributes.position;
  for (let i = 0; i < n; i += 7) { p.fromBufferAttribute(P, i).applyMatrix4(sk.bindMatrix); brut.expandByPoint(p); sk.getVertexPosition(i, p); p.applyMatrix4(sk.matrixWorld); reel.expandByPoint(p); }
  for (const i of used) { p.fromBufferAttribute(P, i).applyMatrix4(sk.bindMatrix); tete.expandByPoint(p); }
  const k = (brut.max.y - brut.min.y) / Math.max(1e-6, reel.max.y - reel.min.y);
  out.tete = { haut: tete.max.y, cz: (tete.min.z + tete.max.z) / 2, avant: tete.max.x, k };
  return out;
}

function imageData(im) {
  if (!im) return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 256, 256);
  return g.getImageData(0, 0, 256, 256).data;
}
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
// luminance moyenne d'une pièce (hors peau), pour garder les plis quand on change la couleur
function lumMoy(geo, img) {
  if (!img) return 0.5;
  const uv = geo.attributes.uv, ix = geo.index.array; let s = 0, n = 0;
  for (let t = 0; t < ix.length; t += 7) {
    const i = ix[t], x = Math.min(255, Math.max(0, Math.floor(uv.getX(i) * 256))), y = Math.min(255, Math.max(0, Math.floor(uv.getY(i) * 256)));
    const o = (y * 256 + x) * 4, r = lin(img[o]), g = lin(img[o + 1]), b = lin(img[o + 2]);
    if (r - g > 0.06 && g - b > 0.02) continue;   // peau
    s += 0.2126 * r + 0.7152 * g + 0.0722 * b; n++;
  }
  return n ? Math.max(0.02, s / n) : 0.5;
}

// ---------- matériau : texture d'origine, couleur au choix, visage photo ----------
function materiau(map, opts) {
  const m = new THREE.MeshLambertMaterial({ map });
  m.userData.u = {
    uTint: { value: new THREE.Color(1, 1, 1) }, uTintOn: { value: 0 }, uAvg: { value: 0.5 }, uInfl: { value: opts.gonfle || 0 },
    uFaceOn: { value: 0 }, uFaceMap: { value: null }, uFace: { value: new THREE.Vector4(0, 0.9, 0.1, 0.13) }, uFaceX: { value: 0 },
  };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uInfl; varying vec3 vBP; varying vec3 vBN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += objectNormal * uInfl;\nvBP = (bindMatrix * vec4(position, 1.0)).xyz; vBN = normalize(mat3(bindMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uTint; uniform float uTintOn, uAvg, uFaceOn, uFaceX; uniform vec4 uFace; uniform sampler2D uFaceMap; varying vec3 vBP; varying vec3 vBN;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      if (uTintOn > 0.5) {
        vec3 c = diffuseColor.rgb;
        float l = dot(c, vec3(.2126, .7152, .0722));
        float peau = smoothstep(0.04, 0.12, c.r - c.g) * smoothstep(0.01, 0.05, c.g - c.b);
        vec3 t = uTint * clamp(l / uAvg, 0.0, 1.8);
        diffuseColor.rgb = mix(t, c, peau);
      }
      if (uFaceOn > 0.5) {
        vec2 fu = vec2(0.5 - (vBP.z - uFace.x) / uFace.z, 0.5 + (vBP.y - uFace.y) / uFace.w);
        if (fu.x > 0.0 && fu.x < 1.0 && fu.y > 0.0 && fu.y < 1.0 && vBP.x > uFaceX) {
          vec4 f = texture2D(uFaceMap, fu);
          float cheveux = (1.0 - smoothstep(0.015, 0.06, dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)))) * smoothstep(0.68, 0.8, fu.y);   // la frange du modèle reste devant
          diffuseColor.rgb = mix(diffuseColor.rgb, f.rgb, f.a * smoothstep(0.15, 0.55, vBN.x) * (1.0 - cheveux));
        }
      }`);
  };
  m.customProgramCacheKey = () => 'perso1';
  return m;
}

// Matrice de repos d'un os pour une pièce venue d'un autre modèle : au repos, la pièce est seulement
// déplacée de l'écart entre les articulations des deux modèles (sans rotation), puis suit l'os du corps choisi.
const _a = new THREE.Matrix4(), _b = new THREE.Matrix4(), _pa = new THREE.Vector3(), _pb = new THREE.Vector3();
function inverseAjustee(src, i, corps) {
  if (src === corps) return src.inv[i].clone();
  const j = corps.noms.indexOf(src.noms[i]); if (j < 0) return src.inv[i].clone();
  _pa.setFromMatrixPosition(_a.copy(corps.inv[j]).invert());
  _pb.setFromMatrixPosition(_b.copy(src.inv[i]).invert());
  return corps.inv[j].clone().multiply(new THREE.Matrix4().makeTranslation(_pa.sub(_pb)));
}

// ---------- construction d'un personnage ----------
// cfg : voir DEFAUT. Renvoie { objet, maj(dt, vitesse), libere() }.
export function construire(lib, cfg, opts = {}) {
  const corps = lib.modeles[cfg.corps] || lib.modeles.garcon;
  const racine = skClone(corps.scene);
  const os = {}; racine.traverse(o => { if (o.isBone) os[o.name] = o; if (o.isSkinnedMesh) o.visible = false; });
  const groupe = new THREE.Group(); groupe.add(racine);
  const meshes = [], mats = [];
  for (const [piece, k] of Object.entries(CAT)) {
    const src = lib.modeles[cfg[piece]] || corps;
    const mat = materiau(src.map, { gonfle: piece === 'haut' && cfg.haut !== cfg.bas ? 0.004 : 0 });
    const col = piece !== 'tete' && cfg.couleurs?.[piece];
    if (col) { mat.userData.u.uTint.value.set(col); mat.userData.u.uTintOn.value = 1; mat.userData.u.uAvg.value = src.lum[k]; }
    if (piece === 'tete' && cfg.visage?.img) visage(mat, src, cfg.visage);
    // pièce d'un autre modèle : elle suit les os du corps choisi (même noms), avec ses propres matrices de repos
    const skel = new THREE.Skeleton(src.noms.map(nm => os[nm]), src.noms.map((nm, i) => inverseAjustee(src, i, corps)));
    const mesh = new THREE.SkinnedMesh(src.geos[k], mat);
    mesh.bind(skel, src.bindMatrix); mesh.frustumCulled = false; mesh.name = piece;
    racine.add(mesh); meshes.push(mesh); mats.push(mat);
  }
  groupe.scale.setScalar((cfg.taille || 1.65) * (opts.unite || 1));
  // ---------- v15 : hoạt hình — đứng yên / đi bộ / chạy (cùng một nhịp) / nhảy ----------
  const mixer = new THREE.AnimationMixer(racine);
  const repos = { q: {}, hip: os.Hip?.position.clone() }; for (const [n, b] of Object.entries(os)) repos.q[n] = b.quaternion.clone();
  const act = {}, info = {};
  // v16 : dáng đi theo nhân vật : nữ (áo dài) đi kiểu nữ, nam đi kiểu nam (không có thì dùng dáng đi cũ)
  const diRieng = lib.clips[/^(fille|co\d)/.test(cfg.corps) ? 'di_nu' : 'di_nam'];
  const clips = { ...lib.clips }; delete clips.di_nam; delete clips.di_nu;
  if (diRieng) clips.marche = diRieng;
  for (const [nom, c] of Object.entries(clips)) {
    const a = mixer.clipAction(adapterClip(c, os, cfg.corps));
    if (nom !== 'repos') a.timeScale = 0;   // thời gian của các clip này do maj() đặt trực tiếp
    a.play(); a.setEffectiveWeight(nom === 'repos' ? 1 : 0); act[nom] = a; info[nom] = c.info || {};
  }
  const TD_DI = Math.max(0.3, info.marche?.tocDo || 0.66), TD_CHAY = Math.max(0.8, info.chay?.tocDo || 2.2);
  const CK_DI = act.marche?.getClip().duration || 1, CK_CHAY = act.chay?.getClip().duration || 1;
  // v33 : động tác (vẫy tay, nhảy múa, ngồi…) : clip Tripo tải khi cần, chơi đè lên tất cả ; đi / nhảy thì dừng
  const DT = { ten: null, a: null, w: 0, lap: true, het: 0, cu: [] };
  const CH = {};   // động tác của nhóm nhảy (chuoi)
  const N = info.nhay || {};
  const st = { pha: 0, wDi: 0, wChay: 0, wNhay: 0, bay: false, tBay: 0, tNhay: 0, vz: 0, vz0: 0, datLai: -1, sol: 0, solBay: 0 };
  // pieds posés au sol : on mesure la hauteur des orteils au repos, puis on recale le corps à chaque image
  const pieds = ['L_ToeBase', 'R_ToeBase', 'L_Foot', 'R_Foot'].map(n => os[n]).filter(Boolean);
  const _v = new THREE.Vector3();
  const basPieds = () => { racine.updateMatrixWorld(true); let m = Infinity; for (const b of pieds) { _v.setFromMatrixPosition(b.matrixWorld); racine.worldToLocal(_v); m = Math.min(m, _v.y); } return m; };
  racine.position.y = 0; const solRepos = pieds.length ? basPieds() : 0;
  const lam = (x, dich, toc, dt) => x + (dich - x) * Math.min(1, dt * toc);
  return {
    objet: groupe, meshes,
    // vitesse : hauteurs de personnage par seconde. etat (facultatif) :
    //   chay : true = chạy (Shift) ; bay : true = đang ở trên không ; vz : vận tốc đứng (hauteurs / s, + = lên) ; g : trọng lực (hauteurs / s²)
    maj(dt, vitesse = 0, etat = {}) {
      const g = etat.g || 12.3;
      // --- trên không : nhảy (vz > 0 lúc rời đất) hoặc rơi (> 0,15 s không chạm đất)
      if (etat.bay) {
        if (!st.bay) {
          st.bay = true; st.tBay = 0; st.vz = etat.vz ?? 3.9; st.vz0 = Math.max(0.5, st.vz); st.nhay = st.vz > 0.5; st.solBay = st.sol;
          // đang đi / chạy : nhảy sải chân (chân sau đạp, chân trước vươn tới), không thì nhảy hai chân tại chỗ
          st.sai = st.wDi > 0.3 && vitesse > 0.3;
          if (st.sai) { st.phaDau = st.pha; st.phaSai = (Math.floor(st.pha * 2) + 1) / 2; }   // tư thế sải chân gần nhất phía trước (pha 0 / 0,5)
        }
        st.tBay += dt;
        st.vz = etat.vz != null ? etat.vz : st.vz - g * dt;
      } else if (st.bay) {
        st.bay = false;
        if (st.wNhay > 0.01) st.datLai = 0;   // vừa chạm đất : chơi nốt phần tiếp đất
      }
      const trenKhong = st.bay && (st.nhay || st.tBay > 0.15);
      // pha bay (0 lúc rời đất, 0,5 ở đỉnh, 1 lúc rơi về độ cao cũ)
      const phBay = st.nhay ? Math.min(1, Math.max(0, 0.5 - st.vz / (2 * st.vz0))) : Math.min(1, 0.5 + st.tBay * 1.2);
      const sai = trenKhong && st.sai;
      if (act.nhay && N.tiepDat != null) {
        if (trenKhong && !sai) {
          // pha bay theo vận tốc đứng : 0 lúc rời đất (vz = v0), 0,5 ở đỉnh, 1 lúc rơi về độ cao cũ
          const ph = st.nhay ? Math.min(1, Math.max(0, 0.5 - st.vz / (2 * st.vz0))) : Math.min(1, 0.5 + st.tBay * 1.2);
          st.tNhay = N.batDau + ph * (N.tiepDat - N.batDau);
          st.wNhay = lam(st.wNhay, 1, 14, dt);
        } else if (sai) {
          st.wNhay = lam(st.wNhay, 0, 14, dt);
        } else if (st.datLai >= 0) {
          st.datLai += dt;
          const conLai = N.ket - N.tiepDat, dangDi = vitesse > 0.3;
          st.tNhay = Math.min(N.ket - 0.001, N.tiepDat + st.datLai * (dangDi ? 2 : 1.3));
          // tiếp đất : giữ dáng nhún một chút rồi nhả dần về đi / đứng
          const xong = dangDi ? 0.22 : Math.min(0.6, conLai / 1.3);
          st.wNhay = Math.max(0, 1 - st.datLai / xong);
          if (st.wNhay <= 0) st.datLai = -1;
        } else st.wNhay = lam(st.wNhay, 0, 10, dt);
        act.nhay.time = st.tNhay; act.nhay.setEffectiveWeight(st.wNhay);
      }
      // --- đi bộ / chạy : một pha chung, nên trộn hai dáng không lệch bước
      const diChuyen = sai || (vitesse > 0.05 && !trenKhong);
      st.wDi = lam(st.wDi, diChuyen ? 1 : 0, 8, dt);
      const muonChay = etat.chay != null ? (etat.chay && vitesse > 0.3) : vitesse > 2.6;
      st.wChay = lam(st.wChay, (muonChay || sai) && act.chay ? 1 : 0, sai ? 12 : 6, dt);   // trên không : sải chân của dáng chạy (rộng hơn)
      const nhipDi = Math.max(0.6, Math.min(2.5, vitesse / TD_DI)) / CK_DI;
      const nhipChay = Math.max(0.7, Math.min(1.8, vitesse / TD_CHAY)) / CK_CHAY;
      if (sai) {
        // nhảy sải chân : 35 % đầu cú bay đưa chân về tư thế sải (chân trước vươn, chân sau duỗi), giữ ở đó,
        // 25 % cuối hạ dần chân trước xuống để chạm đất trước ; tiếp đất xong vòng chạy / đi tiếp tục từ chính chỗ đó
        const a = Math.min(1, phBay / 0.35), e = a * a * (3 - 2 * a);
        st.pha = (st.phaDau + (st.phaSai - st.phaDau) * e + Math.max(0, phBay - 0.75) / 0.25 * 0.07) % 1;
      } else if (!trenKhong) st.pha = (st.pha + dt * (nhipDi + (nhipChay - nhipDi) * st.wChay)) % 1;
      // --- v33 : động tác : đi, chạy, nhảy thì thôi ; động tác một lần thì hết clip tự trở về
      if (DT.a && (vitesse > 0.3 || st.bay) && DT.ten) this.dongTac(null);
      if (DT.a && DT.ten && !DT.lap && DT.a.time >= DT.het) DT.ten = null;
      DT.w = lam(DT.w, DT.ten && DT.a ? 1 : 0, DT.ten ? 6 : 5, dt);
      if (DT.a) DT.a.setEffectiveWeight(DT.w);
      for (const c of DT.cu) c.setEffectiveWeight(Math.max(0, c.getEffectiveWeight() - dt * 5));
      DT.cu = DT.cu.filter(c => { if (c.getEffectiveWeight() > 0) return true; c.stop(); return false; });
      if (!DT.ten && DT.w < 0.002 && DT.a) { DT.a.stop(); DT.a = null; DT.w = 0; }
      const wE = 1 - DT.w;
      const wN = st.wNhay;
      if (act.marche) { act.marche.time = st.pha * CK_DI; act.marche.setEffectiveWeight(st.wDi * (1 - st.wChay) * (1 - wN) * wE); }
      if (act.chay) { act.chay.time = st.pha * CK_CHAY; act.chay.setEffectiveWeight(st.wDi * st.wChay * (1 - wN) * wE); }
      if (act.repos) act.repos.setEffectiveWeight((1 - st.wDi) * (1 - wN) * wE);
      if (act.nhay) act.nhay.setEffectiveWeight(wN * wE);
      mixer.update(dt);
      // --- v33 : di chuyển gốc của động tác (đơn vị của cảnh three, đã xoay theo hướng nhân vật) : game dời nhân vật theo
      let dep = null;
      if (DT.a && DT.c?.rac) {
        const C = DT.c, R = (tt, k) => { const f = Math.min(C.n - 1, Math.max(0, tt / C.duree * (C.n - 1))), i = Math.min(C.n - 2, Math.floor(f)), u = f - i; return C.rac[i * 2 + k] * (1 - u) + C.rac[(i + 1) * 2 + k] * u; };
        const tt = DT.a.time, tp = DT.tPrev;
        if (tp != null) {
          const d = [0, 1].map(k => tt >= tp ? R(tt, k) - R(tp, k) : R(C.duree, k) - R(tp, k) + R(tt, k) - R(0, k));
          dep = new THREE.Vector3(d[0], 0, d[1]).multiply(groupe.scale).multiplyScalar(DT.w).applyQuaternion(groupe.quaternion);
        }
        DT.tPrev = tt;
      }
      // --- chân chạm đất. Chạy : cho phép hai chân rời đất một chút ; trên không : giữ độ cao lúc rời đất
      if (pieds.length) {
        racine.position.y = 0;
        let c = solRepos - basPieds();
        if (DT.w > 0.001) c *= 1 - DT.w;   // động tác : độ cao lấy đúng theo clip của Tripo (nhảy dây, lộn nhào… rời đất thật)
        if (c < 0) c *= 1 - 0.7 * st.wChay * st.wDi;
        const dich = trenKhong ? st.solBay : c;
        st.y = st.y == null ? dich : (trenKhong ? lam(st.y, dich, 10, dt) : st.datLai >= 0 ? lam(st.y, dich, 25, dt) : dich);
        st.sol = c; racine.position.y = st.y - (DT.a ? DT.w * haXuong(DT.a.getClip().name.slice(3), cfg.corps) : 0);
      }
      return dep;
    },
    // v33 (anh LE : nhóm nhảy của đêm ca nhạc) : đặt thẳng tư thế từ nhiều động tác trộn nhau, ds = [{ ten, t (giây), w (0…1) }].
    // Người gọi tính chỗ đứng (nhom_nhay.js) ; trả về true khi mọi clip đã sẵn sàng
    chuoi(ds, dt) {
      let W = 0, ha = 0, du = true; for (const k in CH) CH[k].dung = false;
      for (const d of ds) {
        let a = CH[d.ten];
        if (!a) { const c = lib.dongTacXong?.[d.ten]; if (!c) { taiDongTac(lib, d.ten); du = false; continue; }
          a = CH[d.ten] = mixer.clipAction(adapterClip(c, os, cfg.corps, repos)); a.timeScale = 0; a.play(); }
        a.time = d.t; a.dung = true; a.setEffectiveWeight(d.w); W += d.w; ha += d.w * haXuong(d.ten, cfg.corps);
      }
      for (const k in CH) if (!CH[k].dung) CH[k].setEffectiveWeight(0);
      for (const k in act) act[k].setEffectiveWeight(k === 'repos' ? Math.max(0, 1 - W) : 0);
      mixer.update(dt); racine.position.y = 0; racine.position.y = (W < .999 ? (solRepos - basPieds()) * (1 - W) : 0) - ha;
      return du;
    },
    // v33 : bắt đầu (hoặc thôi : ten = null) một động tác. Clip tải từ lib (taiDongTac), lần đầu hơi chậm.
    dongTac(ten) {
      if (ten === DT.ten) return;
      if (DT.a) { DT.a.setEffectiveWeight(DT.w); DT.cu.push(DT.a); DT.a = null; }
      DT.ten = ten || null; DT.w = 0;
      if (!ten) return;
      taiDongTac(lib, ten).then(c => {
        if (!c || DT.ten !== ten) return;
        const a = mixer.clipAction(adapterClip(c, os, cfg.corps, repos));
        DT.c = c; DT.tPrev = null; DT.lap = dongTacLap(ten); DT.het = Math.max(0, a.getClip().duration - 0.25);
        a.reset(); a.setLoop(DT.lap ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = true;
        a.setEffectiveWeight(0); a.play(); DT.a = a;
      });
    },
    get dongTacHienTai() { return DT.ten; },
    libere() { mats.forEach(m => { m.userData.faceTex?.dispose(); m.dispose(); }); mixer.stopAllAction(); },
  };
}

// Les clips Tripo ont été calculés pour le squelette du garçon (chemise blanche). Les autres corps ont le même
// squelette mais des orientations de repos un peu différentes : on transfère le mouvement en repère monde
// (rotation de chaque os par rapport à sa pose de repos), puis on revient en rotations locales.
const cacheClips = new Map();
function adapterClip(c, os, cle, repos) {   // v33 : repos = tư thế nghỉ của xương lúc tạo nhân vật (động tác tải sau, khi xương đang chuyển động)
  const k = c.clip.name + '|' + cle; if (cacheClips.has(k)) return cacheClips.get(k);
  const src = c.os, clip = c.clip;
  const ordre = [];   // os du corps, parents avant enfants
  const vu = new Set(); const visite = b => { if (!b || vu.has(b.name) || !os[b.name]) return; visite(b.parent?.isBone ? b.parent : null); vu.add(b.name); ordre.push(b.name); };
  Object.values(os).forEach(visite);
  const restLocS = {}, restLocT = {}, restWS = {}, restWT = {};
  const monde = (noms, loc, par, out) => { for (const n of noms) { const p = par(n); out[n] = p && out[p] ? out[p].clone().multiply(loc[n]) : loc[n].clone(); } };
  for (const n of ordre) { restLocT[n] = (repos?.q[n] || os[n].quaternion).clone(); restLocS[n] = (src[n] || os[n]).quaternion.clone(); }
  const parT = n => (os[n].parent?.isBone && os[os[n].parent.name]) ? os[n].parent.name : null;
  const parS = n => { const b = src[n]; return b && b.parent && src[b.parent.name] ? b.parent.name : null; };
  monde(ordre, restLocS, parS, restWS); monde(ordre, restLocT, parT, restWT);
  const qTracks = {}; let temps = null, posHip = null;
  for (const t of clip.tracks) { const [b, prop] = t.name.split('.'); if (prop === 'quaternion' && os[b]) { qTracks[b] = t; temps = temps || t.times; } if (prop === 'position' && b === 'Hip') posHip = t; }
  const nb = temps.length, sorties = {}; for (const n of ordre) sorties[n] = new Float32Array(nb * 4);
  const loc = {}, wS = {}, wT = {}, q = new THREE.Quaternion(), d = new THREE.Quaternion();
  // v33 (anh LE : đứng yên mà « bay bay ») : vị trí hông nằm trong hệ của xương cha (BoneRoot), mà xương cha quay theo từng khung
  // và hướng nghỉ của nó khác nhau giữa các cơ thể : đổi độ dời hông sang hệ thế giới (theo cơ thể mẫu) rồi về hệ cha của cơ thể này
  const hipF = posHip && os.Hip && posHip.times.length === nb ? new Float32Array(nb * 3) : null;
  const pHS = parS('Hip'), pHT = os.Hip ? parT('Hip') : null, _h = new THREE.Vector3();
  for (let f = 0; f < nb; f++) {
    for (const n of ordre) { const tr = qTracks[n]; loc[n] = tr ? q.clone().fromArray(tr.values, f * 4) : restLocS[n].clone(); }
    monde(ordre, loc, parS, wS);
    for (const n of ordre) {
      d.copy(wS[n]).multiply(restWS[n].clone().invert());          // rotation monde depuis le repos
      wT[n] = d.clone().multiply(restWT[n]);
      const p = parT(n); const l = p ? wT[p].clone().invert().multiply(wT[n]) : wT[n].clone();
      l.toArray(sorties[n], f * 4);
    }
    if (hipF) {
      const v = posHip.values;
      _h.set(v[f * 3] - v[0], v[f * 3 + 1] - v[1], v[f * 3 + 2] - v[2]);
      if (pHS && wS[pHS]) _h.applyQuaternion(wS[pHS]);
      if (pHT && wT[pHT]) _h.applyQuaternion(wT[pHT].clone().invert());
      _h.toArray(hipF, f * 3);
    }
  }
  // v33 : mọi xương đều có track (xương không có trong clip = tư thế nghỉ), nếu không xương đó giữ nguyên tư thế của động tác trước
  const tracks = ordre.map(n => new THREE.QuaternionKeyframeTrack(n + '.quaternion', temps, sorties[n]));
  if (posHip && os.Hip) {   // v15 : la dérive (root motion) a déjà été retirée : on garde tout le balancement du bassin, autour du repos
    const v = posHip.values, r = repos?.hip || os.Hip.position, out = new Float32Array(v.length);
    if (hipF) for (let i = 0; i < v.length; i += 3) { out[i] = r.x + hipF[i]; out[i + 1] = r.y + hipF[i + 1]; out[i + 2] = r.z + hipF[i + 2]; }
    else for (let i = 0; i < v.length; i += 3) { out[i] = r.x + (v[i] - v[0]); out[i + 1] = r.y + (v[i + 1] - v[1]); out[i + 2] = r.z + (v[i + 2] - v[2]); }
    tracks.push(new THREE.VectorKeyframeTrack('Hip.position', posHip.times, out));
  }
  const res = new THREE.AnimationClip(clip.name, clip.duration, tracks);
  cacheClips.set(k, res); return res;
}

// visage : photo (déjà recadrée dans un ovale) projetée de face sur la tête
function visage(mat, src, v) {
  const im = new Image(); im.src = v.img;
  const tex = new THREE.Texture(im); tex.colorSpace = THREE.SRGBColorSpace;
  im.onload = () => { tex.needsUpdate = true; };
  if (im.complete) tex.needsUpdate = true;
  // proportions d'un visage sur un corps de 1 de haut : ovale de la photo ≈ 0,125 de haut, centre ≈ 0,085 sous le sommet du crâne
  const t = src.tete, k = t.k;
  const s = v.s || 1, h = 0.12 * s * k, w = h * 0.78;
  const cy = t.haut - (0.088 - (v.y || 0) * 0.015) * k;
  const u = mat.userData.u;
  u.uFaceMap.value = tex; u.uFaceOn.value = 1; u.uFace.value.set(t.cz, cy, w, h); u.uFaceX.value = t.avant - 0.06 * k;
  mat.userData.faceTex = tex;
}

// lấy mẫu lại mọi track trên cùng một lưới 30 khung / s (adapterClip cần một lưới chung)
function luoi30(clip) {
  const nb = Math.max(2, Math.round(clip.duration * 30) + 1), temps = new Float32Array(nb);
  for (let i = 0; i < nb; i++) temps[i] = clip.duration * i / (nb - 1);
  clip.tracks = clip.tracks.map(t => {
    const n = t.getValueSize(), it = t.createInterpolant(), v = new Float32Array(nb * n);
    for (let i = 0; i < nb; i++) v.set(it.evaluate(temps[i]), i * n);
    return new t.constructor(t.name, temps, v);
  });
  return clip;
}
// ---------- v33 : động tác Tripo (101 động tác có sẵn, một file cho mỗi động tác, chỉ có khung xương) ----------
export const DONG_TAC_GOC = new URL('../v33/dong_tac/', import.meta.url).href;
const LAP = /^(dance|swim|sit|wait|standing_relax|play_|jump_rope|sing|sob|cry|scared|frightened|afraid|fold_arms|press-up|cross_body_crunch|warm_up|make_a_call|dig|shovel|surf|climb|clap|cheer|depressed|look_around|swagger|dribble|box_0|idle)/;
// Ba điệu nhảy của Tripo có gốc cao hơn mặt đất (đo đế giày thấp nhất trong cả clip, theo chiều cao người) : hạ xuống cho chạm đất
const HA = { dance_02: { garcon: .015, garcon2: .018, fille: .016 }, dance_03: { garcon: .037, garcon2: .043, fille: .040 }, dance_05: { garcon: .086, garcon2: .064, fille: .081 } };
const haXuong = (ten, corps) => HA[ten]?.[corps] ?? HA[ten]?.garcon ?? 0;
export const dongTacLap = ten => LAP.test(ten);
export function taiDongTac(lib, ten) {
  lib.dongTac = lib.dongTac || {};
  if (!lib.dongTac[ten]) lib.dongTac[ten] = (lib.L || new GLTFLoader()).loadAsync(DONG_TAC_GOC + ten + '.glb').then(a => {
    const os = {};
    a.scene.traverse(o => { if (o.name && o !== a.scene) os[o.name] = o; });   // file chỉ có khung xương (không có skin) : mọi nút là xương
    const clip = a.animations[0]; if (!clip) return null;
    clip.name = 'dt_' + ten;
    luoi30(clip);   // file đã nén (mỗi track một số khung khác nhau) : lấy mẫu lại trên cùng một lưới
    // v33 (anh LE : nhân vật « bay bay », chân lướt) : động tác Tripo có di chuyển gốc (hông đi tới, đi lùi…).
    // Phần ngang của chuyển động hông được lấy ra khỏi clip (rac : x, z theo hệ của mô hình, so với khung đầu) :
    // game dời chính nhân vật theo đó, nên chân đứng yên trên mặt đất như trên Tripo, hết động tác không bị kéo về chỗ cũ.
    const t = clip.tracks.find(t => t.name === 'Hip.position');
    if (t && os.BoneRoot) {
      // hông nằm trong hệ của BoneRoot, mà BoneRoot cũng quay theo từng khung (hướng cả người) : đổi sang hệ mô hình theo từng khung
      const tB = clip.tracks.find(t => t.name === 'BoneRoot.quaternion');
      const qB = new THREE.Quaternion(), qBi = new THREE.Quaternion(), v = t.values, n = v.length / 3;
      const lay = i => { if (tB) qB.fromArray(tB.values, i * 4); else qB.copy(os.BoneRoot.quaternion); qBi.copy(qB).invert(); return qB; };
      const w = new THREE.Vector3(), w0 = new THREE.Vector3(v[0], v[1], v[2]).applyQuaternion(lay(0)), rac = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        w.fromArray(v, i * 3).applyQuaternion(lay(i));
        rac[i * 2] = w.x - w0.x; rac[i * 2 + 1] = w.z - w0.z;
        w.x = w0.x; w.z = w0.z; w.applyQuaternion(qBi).toArray(v, i * 3);
      }
      return { clip, os, rac, n, duree: clip.duration };
    }
    return { clip, os };
  }).then(c => { if (c) (lib.dongTacXong = lib.dongTacXong || {})[ten] = c; return c; }).catch(e => { console.warn('động tác ' + ten + ' :', e); delete lib.dongTac[ten]; return null; });
  return lib.dongTac[ten];
}
