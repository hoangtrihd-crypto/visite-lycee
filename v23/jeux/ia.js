// Worker : l'ordinateur réfléchit sans bloquer l'affichage (cờ tướng, cờ vua, caro).
import { chercher as chercherCoTuong } from '../../v10/moteur.js';
import { chercher as chercherCoVua } from './covua_moteur.js';
import { chercher as chercherCaro } from './caro_moteur.js';
self.onmessage = (e) => {
  const { jeu, etat, opts, id } = e.data;
  let r;
  if (jeu === 'covua') r = chercherCoVua(etat, opts);
  else if (jeu === 'caro') r = chercherCaro(etat, opts);
  else r = chercherCoTuong(etat.b, etat.rouge, opts);
  self.postMessage({ id, ...r });
};
