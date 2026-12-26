// v12 : une table de cờ tướng (meubles + personnages assis), partagée par la table où l'on joue (cotuong_map.js)
// et les tables des autres joueurs, vues en passant (tables.js). Repère : mètres, Đỏ vers +z local.
import * as THREE from 'three';
import { creerBan, creerGhe, creerTheiere, creerChen, creerLyTraDa, BAN } from '../v10/decor.js';
import { construire } from './perso.js';

export const SIEGE = 0.62;          // distance centre de la table → centre d'un tabouret (nam : gối dạng ra hai bên mép bàn)
export const SIEGE_NU = 0.76;       // nữ ngồi khép gối : gối hướng về phía trước, phải lùi ghế để gối không chui vào bàn
export const H_GHE = 0.27;          // hauteur de l'assise

// meubles posés dans le groupe « ban » (table, deux tabourets, ghế ấm trà, ly trà đá) ; le plateau du jeu est ajouté à part (jeux/jeux.js)
export function creerMeubles(ban) {
  const meubles = new THREE.Group(); ban.add(meubles);
  meubles.add(creerBan());
  const gheDo = creerGhe(0xc8161d); gheDo.position.set(0, 0, SIEGE); meubles.add(gheDo);
  const gheDen = creerGhe(0xc8161d); gheDen.position.set(0, 0, -SIEGE); gheDen.rotation.y = 0.08; meubles.add(gheDen);
  // ghế để ấm trà, à côté de la table (côté gauche du joueur Đỏ), et un ly trà đá pour chacun au coin droit de la table
  const gheTra = creerGhe(0x1f63c4); gheTra.position.set(-0.66, 0, 0.05); gheTra.rotation.y = 0.25; meubles.add(gheTra);
  const am = creerTheiere(); am.position.set(-0.66, H_GHE, 0.02); am.rotation.y = -0.8; meubles.add(am);
  for (const [dx, dz] of [[0.07, 0.09], [-0.06, 0.1]]) { const c = creerChen(); c.position.set(-0.66 + dx, H_GHE, 0.02 + dz); meubles.add(c); }
  const LY = { r: new THREE.Vector3(0.27, BAN.h, 0.27), b: new THREE.Vector3(-0.27, BAN.h, -0.27) };
  const lys = { r: creerLyTraDa(), b: creerLyTraDa() };
  for (const k of ['r', 'b']) { lys[k].position.copy(LY[k]); ban.add(lys[k]); }
  // ombre douce sous la table (le sol de la map a sa lumière précalculée, sans ombres en temps réel quand on se promène)
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.0), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    o.rotation.x = -Math.PI / 2; o.position.y = 0.006; o.renderOrder = 1; meubles.add(o);
  }
  meubles.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { meubles, gheDo, gheDen, lys, LY };
}

// personnages assis et leur pose, dans le repère de la table « ban »
export function outilsAssis(ban, ghes) {
  const { gheDo, gheDen } = ghes;
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
  // tourne l'os pour que son enfant pointe dans la direction voulue (repère de la table)
  function orienter(os, enfant, dir, w = 1) {
    ban.worldToLocal(os.getWorldPosition(_a)); ban.worldToLocal(enfant.getWorldPosition(_b));
    _b.sub(_a).normalize(); _c.copy(dir).normalize();
    _q.setFromUnitVectors(_b, _c);
    ban.getWorldQuaternion(_q3); _q.premultiply(_q3).multiply(_q3.clone().invert());   // rotation exprimée en monde
    os.getWorldQuaternion(_q2); os.parent.getWorldQuaternion(_q3);
    const loc = _q3.invert().multiply(_q.multiply(_q2));
    os.quaternion.slerp(loc, w); os.updateMatrixWorld(true);
  }
  function tourner(os, axeLocalBan, angle) {
    _c.copy(axeLocalBan).transformDirection(ban.matrixWorld);
    _q.setFromAxisAngle(_c, angle); os.getWorldQuaternion(_q2); os.parent.getWorldQuaternion(_q3);
    os.quaternion.copy(_q3.invert().multiply(_q.multiply(_q2))); os.updateMatrixWorld(true);
  }
  function creerAssis(lib, cfg, cote) {
    const perso = construire(lib, cfg, { unite: 1 });
    const objet = perso.objet;
    const s = cote === 'r' ? 1 : -1;
    const nu = /^(fille|co\d)/.test(cfg.corps), dist = nu ? SIEGE_NU : SIEGE;
    (s > 0 ? gheDo : gheDen).position.z = s * dist;
    objet.position.set(0, 0, s * (dist + 0.06));
    objet.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;   // le modèle regarde +X : vers la table
    ban.add(objet);
    const os = {}; objet.traverse(o => { if (o.isBone) os[o.name] = o; });
    objet.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { perso, objet, cote, s, os, taille: cfg.taille || 1.65, bras: null, t: Math.random() * 10, nu };   // nu : nhân vật nữ
  }
  // pose assise sur le tabouret bas : cuisses vers l'avant un peu relevées, mollets vers le bas, coudes sur les genoux
  function poser(j, dt, attendre = false) {
    j.t += dt;
    j.perso.maj(dt, 0);
    const os = j.os, s = j.s, k = j.taille / 1.65;
    const racine = j.objet.children[0];
    j.objet.updateMatrixWorld(true);
    const av = new THREE.Vector3(0, 0, -s);      // vers la table (repère de la table)
    const gauche = new THREE.Vector3(-s, 0, 0);   // côté gauche du personnage (il regarde vers −s·z)
    const D = (f, h, l) => av.clone().multiplyScalar(f).addScaledVector(gauche, l).add(new THREE.Vector3(0, h, 0));
    // deux postures : nam = gối dạng rộng, cúi người, cẳng tay tì đùi ; nữ = khép gối, chân nghiêng một bên, lưng thẳng, tay đặt trên đùi
    const nu = j.nu;
    if (os.Waist) tourner(os.Waist, gauche, nu ? 0.14 : 0.32);
    if (os.Spine01) tourner(os.Spine01, gauche, nu ? 0.08 : 0.2);
    if (os.Head) tourner(os.Head, gauche, (nu ? 0.38 : 0.3) + Math.sin(j.t * 0.7) * 0.05);
    for (const [c, sg] of [['L', 1], ['R', -1]]) {
      const cuisse = os[c + '_Thigh'], mollet = os[c + '_Calf'], pied = os[c + '_Foot'], orteil = os[c + '_ToeBase'];
      if (!cuisse || !mollet || !pied) continue;
      if (nu) {
        orienter(cuisse, mollet, D(1, 0.04, 0.04 * sg + 0.2));      // gối sát nhau, nghiêng sang trái, không cao quá mép dưới bàn
        orienter(mollet, pied, D(0.05, -1, 0.28));                    // hai cẳng chân song song, nghiêng một bên
        if (orteil) orienter(pied, orteil, D(1, -0.25, 0.3));
      } else {
        orienter(cuisse, mollet, D(1, 0.1, 0.8 * sg));
        orienter(mollet, pied, D(0.12, -1, 0.3 * sg));
        if (orteil) orienter(pied, orteil, D(1, -0.15, 0.55 * sg));
      }
    }
    for (const [c, sg] of [['L', 1], ['R', -1]]) {
      const epaule = os[c + '_Upperarm'], avant = os[c + '_Forearm'], main = os[c + '_Hand'];
      if (!epaule || !avant || !main) continue;
      if (nu) { orienter(epaule, avant, D(0.25, -1, 0.04 * sg)); orienter(avant, main, D(1, -0.3, -0.5 * sg)); }
      else { orienter(epaule, avant, D(0.3, -1, 0.3 * sg)); orienter(avant, main, D(0.6, -0.4, -0.6 * sg)); }
    }
    // chống cằm : coude droit sur le genou, main sous le menton, quand ce n'est pas son tour
    const attend = !nu && attendre && !j.bras;
    j.menton = (j.menton || 0) + ((attend ? 1 : 0) - (j.menton || 0)) * Math.min(1, dt * 2.5);
    if (j.menton > 0.01 && os.R_Upperarm && os.R_Forearm && os.R_Hand) {
      orienter(os.R_Upperarm, os.R_Forearm, D(0.45, -1, -0.35), j.menton);
      orienter(os.R_Forearm, os.R_Hand, D(0.9, 0.85, 0.35), j.menton);
    }
    // abaisser le corps : les hanches sur l'assise
    racine.position.y = 0; j.objet.updateMatrixWorld(true);
    const hanche = os.L_Thigh || os.Pelvis;
    ban.worldToLocal(hanche.getWorldPosition(_a));
    racine.position.y += (H_GHE + 0.065 * k - _a.y) / (j.objet.scale.y);
    j.objet.updateMatrixWorld(true);
    // geste : la main droite va prendre / poser la pièce
    if (j.bras && j.bras.w > 0.001) {
      const ep = os.R_Upperarm, avt = os.R_Forearm, mn = os.R_Hand;
      if (ep && avt && mn) {
        const cible = j.bras.cible;
        ban.worldToLocal(ep.getWorldPosition(_a));
        const v = cible.clone().sub(_a), L1 = 0.3 * k, L2 = 0.28 * k, d = Math.min(v.length(), (L1 + L2) * 0.98);
        // coude : plan du bras, vers le bas et l'extérieur
        const cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), A = Math.acos(THREE.MathUtils.clamp(cosA, -1, 1));
        const dir = v.clone().normalize(), bas = new THREE.Vector3(0, -1, 0).addScaledVector(gauche, -0.6);
        const perp = bas.sub(dir.clone().multiplyScalar(bas.dot(dir))).normalize();
        const coude = _a.clone().addScaledVector(dir, Math.cos(A) * L1).addScaledVector(perp, Math.sin(A) * L1);
        orienter(ep, avt, coude.clone().sub(_a), j.bras.w);
        ban.worldToLocal(avt.getWorldPosition(_b));
        orienter(avt, mn, cible.clone().sub(_b), j.bras.w);
      }
    }
  }
  return { orienter, tourner, creerAssis, poser };
}
