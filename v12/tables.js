// v12 : les tables de cờ tướng en ligne, vues en passant dans la map.
// Chaque table vient de parties/{id} : position, coups joués, et qui est assis (assis/{uid}).
// Un joueur qui se lève disparaît de son tabouret ; la table où je suis moi-même assis est montrée par cotuong_map.js.
import * as THREE from 'three';
import { creerPiece, caseVersXZ, Y_PLATEAU, PIECE, PLATEAU, BAN } from '../v10/decor.js';
import * as M from '../v10/moteur.js';
import { DEFAUT } from './perso.js';
import { creerMeubles, outilsAssis } from './ban_commun.js';

export function initTables(ctx) {
  const { scene, UNITE, H2T } = ctx;
  const vues = new Map();   // id → { ban, oa, pieces, cle, assis: { uid → j } }
  let cache = null, tPres = 0;          // id de la table cachée (celle où je suis assis)

  function posCase(sq) { const [x, z] = caseVersXZ(sq % 9, (sq / 9) | 0); return new THREE.Vector3(x, Y_PLATEAU, z); }
  function posPrise(parRouge, i) {
    const col = i % 2, rang = (i / 2) | 0;
    const x0 = PLATEAU.l / 2 + 0.03 + col * (PIECE.r * 2 + 0.004), z = 0.2 - rang * (PIECE.r * 2 + 0.006);
    return parRouge ? new THREE.Vector3(x0, BAN.h, z) : new THREE.Vector3(-x0, BAN.h, -z);
  }
  function creer(id) {
    const ban = new THREE.Group(); ban.scale.setScalar(UNITE); scene.add(ban);
    const mb = creerMeubles(ban);
    const v = { id, ban, mb, oa: outilsAssis(ban, mb), pieces: [], cleCoups: '', assis: {}, data: null, t: Math.random() * 10 };
    vues.set(id, v);
    return v;
  }
  function detruire(id) {
    const v = vues.get(id); if (!v) return;
    for (const j of Object.values(v.assis)) j.perso.libere();
    scene.remove(v.ban);
    v.ban.traverse(o => { if (o.isMesh) { o.geometry?.dispose?.(); } });
    vues.delete(id);
  }
  function majPieces(v, coups) {
    const cle = coups.join(',');
    if (cle === v.cleCoups) return;
    v.cleCoups = cle;
    for (const p of v.pieces) v.ban.remove(p);
    v.pieces = [];
    const b = M.lireFen(M.DEPART); let rouge = true;
    const prisR = [], prisN = [];
    for (const m of coups) { if (!M.coupsLegaux(b, rouge).includes(m)) break; const pris = M.jouer(b, m); if (pris) (rouge ? prisR : prisN).push(pris); rouge = !rouge; }
    for (let i = 0; i < 90; i++) if (b[i]) { const p = creerPiece(b[i].toUpperCase(), M.estRouge(b[i])); p.position.copy(posCase(i)); v.ban.add(p); v.pieces.push(p); }
    prisR.forEach((x, i) => { const p = creerPiece(x.toUpperCase(), M.estRouge(x)); p.position.copy(posPrise(true, i)); v.ban.add(p); v.pieces.push(p); });
    prisN.forEach((x, i) => { const p = creerPiece(x.toUpperCase(), M.estRouge(x)); p.position.copy(posPrise(false, i)); v.ban.add(p); v.pieces.push(p); });
  }
  function majAssis(v, d) {
    const lib = ctx.lib(); if (!lib) return;
    for (const [uid, cote] of Object.entries(d.joueurs || {})) {
      const veut = !!d.assis?.[uid] && (uid === 'ia' || ctx.present(uid));   // 'ia' : la machine d'une table à un seul joueur   // fermé l'onglet sans se lever : on ne le montre plus
      const j = v.assis[uid];
      if (veut && !j) {
        const cfg = { ...structuredClone(DEFAUT), ...(d.cfgs?.[uid] || {}) };
        const n = v.oa.creerAssis(lib, cfg, cote);
        n.uid = uid; v.assis[uid] = n; v.oa.poser(n, 0);
      } else if (!veut && j) { v.ban.remove(j.objet); j.perso.libere(); delete v.assis[uid]; }
    }
  }
  // d : les données de parties/{id} (ou null pour retirer la table)
  function maj(id, d) {
    if (!d) { detruire(id); return; }
    const v = vues.get(id) || creer(id);
    v.data = d;
    const c = d.centre || [0, 0, 0];
    v.ban.position.copy(H2T(c[0], c[1], c[2])); v.ban.rotation.set(0, d.rot || 0, 0); v.ban.updateMatrixWorld(true);
    majPieces(v, d.coups || []);
    majAssis(v, d);
  }
  function cacher(id) { cache = id; }
  function image(dt) {
    tPres += dt; if (tPres > 1) { tPres = 0; refaire(); }
    for (const v of vues.values()) {
      v.ban.visible = v.id !== cache;
      if (!v.ban.visible) continue;
      v.t += dt;
      const d = v.data, rouge = (d.coups?.length || 0) % 2 === 0;
      for (const j of Object.values(v.assis)) v.oa.poser(j, dt, (j.cote === 'r') !== rouge);
    }
  }
  function refaire() { for (const v of vues.values()) if (v.data) majAssis(v, v.data); }
  return { maj, cacher, image, refaire, vues };
}
