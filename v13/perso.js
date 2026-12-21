// Personnages des joueurs : pièces interchangeables (tête, haut, bas, chaussures) sur un squelette commun.
// Les pièces viennent de 3 modèles Tripo riggés avec le même squelette (convention « tripo »),
// découpés avec l'outil « segment » de Tripo (voir outils/LISEZMOI_personnages.txt).
// Chaque modèle mesure 1 unité de haut, regarde vers +X, pieds en y = 0.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import { clone as skClone } from '../lib/addons/SkeletonUtils.js';

export const MODELES = {
  garcon:  { nom: 'Garçon (chemise blanche)', fichier: 'garcon' },
  garcon2: { nom: 'Garçon (chemise, jean)',   fichier: 'garcon2' },
  fille:   { nom: 'Fille (áo dài)',           fichier: 'fille' },
};
export const PIECES = { tete: 'Tête', haut: 'Haut', bas: 'Bas', chaussures: 'Chaussures' };
const CAT = { tete: 0, haut: 1, bas: 2, chaussures: 3 };
export const NOMS_PIECES = {
  tete: { garcon: 'Garçon, cheveux courts', garcon2: 'Garçon, cheveux mi-longs', fille: 'Fille, queue de cheval, lunettes' },
  haut: { garcon: 'Chemise blanche', garcon2: 'Chemisette', fille: 'Áo dài (haut)' },
  bas: { garcon: 'Pantalon noir', garcon2: 'Jean', fille: 'Áo dài (pans + pantalon)' },
  chaussures: { garcon: 'Sandales', garcon2: 'Tongs', fille: 'Chaussures blanches' },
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
export async function chargerBiblio(base, onProg) {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  const lib = { modeles: {} };
  let fait = 0; const total = Object.keys(MODELES).length + 1;
  const prog = () => onProg?.(++fait / total);
  await Promise.all(Object.entries(MODELES).map(async ([id, m]) => {
    const [g, lab] = await Promise.all([L.loadAsync(base + m.fichier + '.glb'), fetch(base + m.fichier + '.labels.json').then(r => r.json())]);
    lib.modeles[id] = prepModele(g, lab); prog();
  }));
  lib.clips = {};
  await Promise.all(['marche', 'repos'].map(async nom => {
    const a = await L.loadAsync(base + nom + '.glb'), os = {};
    a.scene.traverse(o => { if (o.isBone || /Bone|Hip/.test(o.name)) os[o.name] = o; });
    lib.clips[nom] = { clip: a.animations[0], os };
  }));
  prog();
  return lib;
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
  // animations : marche et repos
  const mixer = new THREE.AnimationMixer(racine);
  const act = {};
  for (const [nom, c] of Object.entries(lib.clips)) { const a = mixer.clipAction(adapterClip(c, os, cfg.corps)); a.play(); a.setEffectiveWeight(nom === 'repos' ? 1 : 0); act[nom] = a; }
  let poidsMarche = 0;
  // pieds posés au sol : on mesure la hauteur des orteils au repos, puis on recale le corps à chaque image
  const pieds = ['L_ToeBase', 'R_ToeBase', 'L_Foot', 'R_Foot'].map(n => os[n]).filter(Boolean);
  const _v = new THREE.Vector3();
  const basPieds = () => { racine.updateMatrixWorld(true); let m = Infinity; for (const b of pieds) { _v.setFromMatrixPosition(b.matrixWorld); racine.worldToLocal(_v); m = Math.min(m, _v.y); } return m; };
  racine.position.y = 0; const solRepos = pieds.length ? basPieds() : 0;
  return {
    objet: groupe, meshes,
    maj(dt, vitesse = 0) {   // vitesse en hauteurs de personnage par seconde (≈ 0,8 en marchant)
      const cible = vitesse > 0.05 ? 1 : 0;
      poidsMarche += (cible - poidsMarche) * Math.min(1, dt * 8);
      if (act.marche) { act.marche.setEffectiveWeight(poidsMarche); act.marche.timeScale = Math.max(0.6, Math.min(2.2, vitesse / 0.75)); }
      if (act.repos) act.repos.setEffectiveWeight(1 - poidsMarche);
      mixer.update(dt);
      if (pieds.length) { racine.position.y = 0; racine.position.y = solRepos - basPieds(); }
    },
    libere() { mats.forEach(m => { m.userData.faceTex?.dispose(); m.dispose(); }); mixer.stopAllAction(); },
  };
}

// Les clips Tripo ont été calculés pour le squelette du garçon (chemise blanche). Les autres corps ont le même
// squelette mais des orientations de repos un peu différentes : on transfère le mouvement en repère monde
// (rotation de chaque os par rapport à sa pose de repos), puis on revient en rotations locales.
const cacheClips = new Map();
function adapterClip(c, os, cle) {
  const k = c.clip.name + '|' + cle; if (cacheClips.has(k)) return cacheClips.get(k);
  const src = c.os, clip = c.clip;
  const ordre = [];   // os du corps, parents avant enfants
  const vu = new Set(); const visite = b => { if (!b || vu.has(b.name) || !os[b.name]) return; visite(b.parent?.isBone ? b.parent : null); vu.add(b.name); ordre.push(b.name); };
  Object.values(os).forEach(visite);
  const restLocS = {}, restLocT = {}, restWS = {}, restWT = {};
  const monde = (noms, loc, par, out) => { for (const n of noms) { const p = par(n); out[n] = p && out[p] ? out[p].clone().multiply(loc[n]) : loc[n].clone(); } };
  for (const n of ordre) { restLocT[n] = os[n].quaternion.clone(); restLocS[n] = (src[n] || os[n]).quaternion.clone(); }
  const parT = n => (os[n].parent?.isBone && os[os[n].parent.name]) ? os[n].parent.name : null;
  const parS = n => { const b = src[n]; return b && b.parent && src[b.parent.name] ? b.parent.name : null; };
  monde(ordre, restLocS, parS, restWS); monde(ordre, restLocT, parT, restWT);
  const qTracks = {}; let temps = null, posHip = null;
  for (const t of clip.tracks) { const [b, prop] = t.name.split('.'); if (prop === 'quaternion' && os[b]) { qTracks[b] = t; temps = temps || t.times; } if (prop === 'position' && b === 'Hip') posHip = t; }
  const nb = temps.length, sorties = {}; for (const n of ordre) sorties[n] = new Float32Array(nb * 4);
  const loc = {}, wS = {}, wT = {}, q = new THREE.Quaternion(), d = new THREE.Quaternion();
  for (let f = 0; f < nb; f++) {
    for (const n of ordre) { const tr = qTracks[n]; loc[n] = tr ? q.clone().fromArray(tr.values, f * 4) : restLocS[n].clone(); }
    monde(ordre, loc, parS, wS);
    for (const n of ordre) {
      d.copy(wS[n]).multiply(restWS[n].clone().invert());          // rotation monde depuis le repos
      wT[n] = d.clone().multiply(restWT[n]);
      const p = parT(n); const l = p ? wT[p].clone().invert().multiply(wT[n]) : wT[n].clone();
      l.toArray(sorties[n], f * 4);
    }
  }
  const tracks = ordre.filter(n => qTracks[n] || n === 'BoneRoot').map(n => new THREE.QuaternionKeyframeTrack(n + '.quaternion', temps, sorties[n]));
  if (posHip && os.Hip) {   // balancement vertical seulement (le personnage marche sur place)
    const v = posHip.values, r = os.Hip.position, out = new Float32Array(v.length);
    for (let i = 0; i < v.length; i += 3) { out[i] = r.x; out[i + 1] = r.y + (v[i + 1] - v[1]); out[i + 2] = r.z; }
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
