// v12 : les tables en ligne (cờ tướng, cờ vua ou caro : d.jeu), vues en passant dans la map.
// Chaque table vient de parties/{id} : position, coups joués, et qui est assis (assis/{uid}).
// Un joueur qui se lève disparaît de son tabouret ; la table où je suis moi-même assis est montrée par cotuong_map.js.
import * as THREE from 'three';
import { jeu as jeuDe, rejouer } from './jeux/jeux.js';
import { DEFAUT } from './perso.js';
import { creerMeubles, outilsAssis } from './ban_commun.js';

export function initTables(ctx) {
  const { scene, UNITE, H2T } = ctx;
  const vues = new Map();   // id → { ban, oa, pieces, cle, assis: { uid → j } }
  let cache = null, tPres = 0;          // id de la table cachée (celle où je suis assis)

  function creer(id) {
    const ban = new THREE.Group(); ban.scale.setScalar(UNITE); scene.add(ban);
    const mb = creerMeubles(ban);
    const v = { id, ban, mb, oa: outilsAssis(ban, mb), pieces: [], cleCoups: '', assis: {}, data: null, t: Math.random() * 10, jeu: null, plateau: null };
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
  function majPieces(v, coups, idJeu) {
    const A = jeuDe(idJeu);
    if (v.jeu !== A.id) {   // le plateau du jeu de cette table
      if (v.plateau) v.ban.remove(v.plateau);
      v.plateau = A.plateau(); v.ban.add(v.plateau); v.jeu = A.id; v.cleCoups = null;
    }
    const cle = coups.join(',');
    if (cle === v.cleCoups) return;
    v.cleCoups = cle;
    for (const p of v.pieces) v.ban.remove(p);
    v.pieces = [];
    const { s, prises } = rejouer(A, coups, false);
    v.rouge = s.rouge;
    for (const { sq, code } of A.pieces(s)) { const p = A.creerPiece(code); p.position.copy(A.posCase(sq)); v.ban.add(p); v.pieces.push(p); }
    for (const c of ['r', 'b']) prises[c].forEach((x, i) => { const p = A.creerPiece(x); p.position.copy(A.posPrise(c === 'r', i)); v.ban.add(p); v.pieces.push(p); });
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
    majPieces(v, d.coups || [], d.jeu);
    majAssis(v, d);
  }
  function cacher(id) { cache = id; }
  function image(dt) {
    tPres += dt; if (tPres > 1) { tPres = 0; refaire(); }
    for (const v of vues.values()) {
      // table abandonnée (aucun de ses joueurs n'est là, ou laissée vide plus de 5 min) : on ne la montre plus
      const d0 = v.data, humains = Object.keys(d0?.joueurs || {}).filter(u => u !== 'ia');
      const vivante = humains.some(u => ctx.present(u)) && !(d0?.vide && Date.now() - d0.vide > 5 * 60000);
      v.ban.visible = v.id !== cache && vivante;
      if (!v.ban.visible) continue;
      v.t += dt;
      const rouge = v.rouge ?? true;
      for (const j of Object.values(v.assis)) v.oa.poser(j, dt, (j.cote === 'r') !== rouge);
    }
  }
  function refaire() { for (const v of vues.values()) if (v.data) majAssis(v, v.data); }
  return { maj, cacher, image, refaire, vues };
}
