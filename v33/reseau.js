// v12 : couche réseau. Deux moteurs avec la même interface :
//  - Firebase (Realtime Database + connexion anonyme), pour jouer entre plusieurs machines ;
//  - « local » (?reseau=local) : plusieurs onglets du même navigateur se parlent par BroadcastChannel,
//    pour tester sans Internet.
// Interface : { uid, set(chemin, v), update(chemin, obj), remove(chemin), push(chemin, v) → clé,
//   ecouter(chemin, { ajout, change, retrait, valeur }) → fonction pour arrêter, supprimerAuDepart(chemin), heure() }
import { firebaseConfig } from './config_firebase.js';

export async function connecter(mode = 'firebase') {
  return mode === 'local' ? connecterLocal() : connecterFirebase();
}

async function connecterFirebase() {
  const F = await import('../v17/firebase.js');
  const app = F.initializeApp(firebaseConfig);
  // v17 : une identité par navigateur (gardée après fermeture) : on retrouve ses tin nhắn ; deux onglets = la même personne (voir truong.js)
  const auth = F.initializeAuth(app, { persistence: F.browserLocalPersistence });
  const user = await new Promise((ok, ko) => {
    const stop = F.onAuthStateChanged(auth, u => { if (u) { stop(); ok(u); } });
    F.signInAnonymously(auth).catch(e => { stop(); ko(e); });
  });
  const db = F.getDatabase(app);
  const R = c => F.ref(db, c);
  let decalage = 0;
  F.onValue(R('.info/serverTimeOffset'), s => { decalage = s.val() || 0; });
  return {
    uid: user.uid, mode: 'firebase',
    set: (c, v) => F.set(R(c), v),
    update: (c, o) => F.update(R(c), o),
    remove: c => F.remove(R(c)),
    push: (c, v) => { const r = F.push(R(c)); F.set(r, v); return r.key; },
    ecouter(c, h) {
      const stops = [];
      const q = h.dernier ? F.query(R(c), F.limitToLast(h.dernier))
        : h.depuis ? F.query(R(c), F.orderByChild(h.depuis.cle), F.startAt(h.depuis.val)) : R(c);
      const err = e => { if (h.erreur) h.erreur(e); else console.warn('réseau', c, e?.message || e); };   // v17 : lecture refusée (luật) sans planter
      if (h.ajout) stops.push(F.onChildAdded(q, s => h.ajout(s.key, s.val()), err));
      if (h.change) stops.push(F.onChildChanged(q, s => h.change(s.key, s.val()), err));
      if (h.retrait) stops.push(F.onChildRemoved(q, s => h.retrait(s.key), err));
      if (h.valeur) stops.push(F.onValue(R(c), s => h.valeur(s.val()), err));
      return () => stops.forEach(f => f());
    },
    supprimerAuDepart: c => F.onDisconnect(R(c)).remove(),
    annulerAuDepart: c => F.onDisconnect(R(c)).cancel(),   // v18 : bàn bài chuyển cho người khác giữ
    lire: c => F.get(R(c)).then(s => s.val()),   // v17 : lire une fois
    heure: () => Date.now() + decalage,
  };
}

// ---------- moteur local (onglets d'un même navigateur) ----------
function connecterLocal() {
  const canal = new BroadcastChannel('lycee-reseau-v12');
  const uid = sessionStorage.getItem('reseau-uid') || ('loc' + Math.random().toString(36).slice(2, 10));
  sessionStorage.setItem('reseau-uid', uid);
  let arbre = {};
  const auDepart = new Set();
  const morceaux = c => c.split('/').filter(Boolean);
  const lire = c => morceaux(c).reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), arbre);
  function ecrire(c, v) {
    const m = morceaux(c); if (!m.length) { arbre = v ?? {}; return; }
    let o = arbre;
    for (const k of m.slice(0, -1)) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
    if (v === null || v === undefined) delete o[m[m.length - 1]]; else o[m[m.length - 1]] = structuredClone(v);
  }
  const fusion = (a, b) => { for (const [k, x] of Object.entries(b)) a[k] = x && typeof x === 'object' && a[k] && typeof a[k] === 'object' ? fusion(a[k], x) : x; return a; };
  const ecoutes = new Set();
  function notifier() {
    for (const e of ecoutes) {
      const v = lire(e.c);
      let enfants = v && typeof v === 'object' ? v : {};
      if (e.h.dernier) enfants = Object.fromEntries(Object.entries(enfants).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-e.h.dernier));
      const vus = new Map(Object.entries(enfants).map(([k, x]) => [k, JSON.stringify(x)]));
      for (const [k, j] of vus) {
        if (!e.avant.has(k)) e.h.ajout?.(k, structuredClone(enfants[k]));
        else if (e.avant.get(k) !== j) e.h.change?.(k, structuredClone(enfants[k]));
      }
      for (const k of e.avant.keys()) if (!vus.has(k)) e.h.retrait?.(k);
      const tout = JSON.stringify(v ?? null);
      if (e.h.valeur && tout !== e.tout) e.h.valeur(v === undefined ? null : structuredClone(v));
      e.avant = vus; e.tout = tout;
    }
  }
  function appliquer(op, c, v) {
    if (op === 'update') for (const [k, x] of Object.entries(v)) ecrire(c + '/' + k, x);
    else ecrire(c, op === 'remove' ? null : v);
  }
  // test : ?lag=130&gigue=400 retarde ce qu'on envoie aux autres onglets (comme un réseau lent), dans l'ordre
  const qs = new URLSearchParams(location.search), LAG = +(qs.get('lag') || 0), GIGUE = +(qs.get('gigue') || 0);
  let tFile = 0;
  const poster = m => {
    if (!LAG && !GIGUE) { canal.postMessage(m); return; }
    const t = Math.max(tFile, performance.now() + LAG + Math.random() * GIGUE); tFile = t;
    setTimeout(() => canal.postMessage(m), t - performance.now());
  };
  function faire(op, c, v) { appliquer(op, c, v); poster({ op, c, v }); queueMicrotask(notifier); return Promise.resolve(); }
  canal.onmessage = e => {
    const d = e.data;
    if (d.op === 'bonjour') { canal.postMessage({ op: 'etat', v: arbre }); return; }
    if (d.op === 'etat') { arbre = fusion(structuredClone(d.v || {}), arbre); notifier(); return; }   // ce que les autres savent, sans écraser le mien
    appliquer(d.op, d.c, d.v); notifier();
  };
  canal.postMessage({ op: 'bonjour' });
  addEventListener('pagehide', () => { for (const c of auDepart) faire('remove', c); });
  let n = 0;
  return Promise.resolve({
    uid, mode: 'local',
    set: (c, v) => faire('set', c, v),
    update: (c, o) => faire('update', c, o),
    remove: c => faire('remove', c),
    push: (c, v) => { const k = Date.now().toString(36) + (n++).toString(36) + uid.slice(-3); faire('set', c + '/' + k, v); return k; },
    ecouter(c, h) {
      const e = { c, h, avant: new Map(), tout: undefined };
      ecoutes.add(e); queueMicrotask(notifier);
      return () => ecoutes.delete(e);
    },
    supprimerAuDepart: c => { auDepart.add(c); return Promise.resolve(); },
    annulerAuDepart: c => { auDepart.delete(c); return Promise.resolve(); },
    lire: c => Promise.resolve(structuredClone(lire(c) ?? null)),
    heure: () => Date.now(),
  });
}
