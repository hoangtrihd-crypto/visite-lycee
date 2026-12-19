// Worker : réfléchit pour l'ordinateur sans bloquer l'affichage.
import { chercher } from './moteur.js';
self.onmessage = (e) => {
  const { b, rouge, opts, id } = e.data;
  const r = chercher(b, rouge, opts);
  self.postMessage({ id, ...r });
};
