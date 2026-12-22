// Cờ vua — règles complètes + moteur (alpha-bêta + quiescence). Sans dépendance : utilisable dans un Worker.
// Plateau : tableau de 64 cases, index = r*8 + c, r = 0 (rangée 8, côté Đen, en haut) … 7 (rangée 1, côté Trắng).
// Pièces : 'K' vua, 'Q' hậu, 'R' xe, 'B' tượng, 'N' mã, 'P' tốt ; majuscule = Trắng (camp 'r' du jeu, joue en premier).
// Coup : m = de | a << 6 | promo << 12   (promo : 0 rien, 1 mã, 2 tượng, 3 xe, 4 hậu)

export const DEPART = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const estBlanc = p => !!p && p === p.toUpperCase();
const PROMOS = ['', 'N', 'B', 'R', 'Q'];

export function lireFen(fen) {
  const [pos, trait, roq, ep, demi] = fen.split(' ');
  const b = new Array(64).fill(null);
  pos.split('/').forEach((ligne, r) => { let c = 0; for (const ch of ligne) { if (/\d/.test(ch)) c += +ch; else b[r * 8 + c++] = ch; } });
  let roque = 0; for (const ch of roq || '') roque |= { K: 1, Q: 2, k: 4, q: 8 }[ch] || 0;
  const epSq = ep && ep !== '-' ? (8 - +ep[1]) * 8 + (ep.charCodeAt(0) - 97) : -1;
  return { b, blanc: trait !== 'b', roque, ep: epSq, demi: +demi || 0 };
}

// tables de déplacement précalculées
const DIRS = [[-1, 0], [1, 0], [0, 1], [0, -1], [-1, 1], [-1, -1], [1, 1], [1, -1]];
const RAYS = [], CAVALIER = [], ROI = [];
for (let sq = 0; sq < 64; sq++) {
  const r = sq >> 3, c = sq & 7;
  RAYS.push(DIRS.map(([dr, dc]) => { const l = []; for (let k = 1; k < 8; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) break; l.push(rr * 8 + cc); } return l; }));
  CAVALIER.push([[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].map(([dr, dc]) => [r + dr, c + dc]).filter(([a, d]) => a >= 0 && a < 8 && d >= 0 && d < 8).map(([a, d]) => a * 8 + d));
  ROI.push(DIRS.map(([dr, dc]) => [r + dr, c + dc]).filter(([a, d]) => a >= 0 && a < 8 && d >= 0 && d < 8).map(([a, d]) => a * 8 + d));
}

// la case sq est-elle attaquée par le camp « parBlanc » ?
export function attaque(b, sq, parBlanc) {
  const P = parBlanc ? 'P' : 'p', N = parBlanc ? 'N' : 'n', K = parBlanc ? 'K' : 'k';
  const Q = parBlanc ? 'Q' : 'q', R = parBlanc ? 'R' : 'r', B = parBlanc ? 'B' : 'b';
  for (const x of CAVALIER[sq]) if (b[x] === N) return true;
  for (const x of ROI[sq]) if (b[x] === K) return true;
  const r = sq >> 3, c = sq & 7, rp = parBlanc ? r + 1 : r - 1;   // un pion blanc attaque vers le haut (r−1)
  if (rp >= 0 && rp < 8) { if (c > 0 && b[rp * 8 + c - 1] === P) return true; if (c < 7 && b[rp * 8 + c + 1] === P) return true; }
  const rays = RAYS[sq];
  for (let d = 0; d < 8; d++) {
    const l = rays[d];
    for (let i = 0; i < l.length; i++) {
      const p = b[l[i]]; if (!p) continue;
      if (p === Q || (d < 4 ? p === R : p === B)) return true;
      break;
    }
  }
  return false;
}
const trouverRoi = (b, blanc) => b.indexOf(blanc ? 'K' : 'k');
export const enEchec = (s, blanc = s.blanc) => { const k = trouverRoi(s.b, blanc); return k < 0 || attaque(s.b, k, !blanc); };

// coups pseudo-légaux
export function genere(s, out = [], capturesSeules = false) {
  const b = s.b, blanc = s.blanc;
  for (let sq = 0; sq < 64; sq++) {
    const p = b[sq]; if (!p || estBlanc(p) !== blanc) continue;
    const t = p.toUpperCase();
    const ajout = a => { const q = b[a]; if (q && estBlanc(q) === blanc) return false; if (!capturesSeules || q) out.push(sq | a << 6); return !q; };
    if (t === 'P') {
      const r = sq >> 3, c = sq & 7, dr = blanc ? -1 : 1, r1 = r + dr, fin = blanc ? 0 : 7;
      const pousser = a => { if (r1 === fin) for (let k = 4; k >= 1; k--) out.push(sq | a << 6 | k << 12); else out.push(sq | a << 6); };
      if (r1 >= 0 && r1 < 8) {
        const a = r1 * 8 + c;
        if (!b[a] && (!capturesSeules || r1 === fin)) {
          pousser(a);
          const debut = blanc ? 6 : 1, a2 = (r + 2 * dr) * 8 + c;
          if (r === debut && !b[a2] && !capturesSeules) out.push(sq | a2 << 6);
        }
        for (const dc of [-1, 1]) {
          const cc = c + dc; if (cc < 0 || cc > 7) continue;
          const a = r1 * 8 + cc, q = b[a];
          if ((q && estBlanc(q) !== blanc) || a === s.ep) pousser(a);
        }
      }
    } else if (t === 'N') { for (const a of CAVALIER[sq]) ajout(a); }
    else if (t === 'K') {
      for (const a of ROI[sq]) ajout(a);
      if (!capturesSeules) {   // roque
        const base = blanc ? 60 : 4, rk = blanc ? 1 : 4, rq = blanc ? 2 : 8;
        if (sq === base && (s.roque & (rk | rq)) && !attaque(b, base, !blanc)) {
          if ((s.roque & rk) && !b[base + 1] && !b[base + 2] && b[base + 3] === (blanc ? 'R' : 'r') && !attaque(b, base + 1, !blanc) && !attaque(b, base + 2, !blanc)) out.push(sq | (base + 2) << 6);
          if ((s.roque & rq) && !b[base - 1] && !b[base - 2] && !b[base - 3] && b[base - 4] === (blanc ? 'R' : 'r') && !attaque(b, base - 1, !blanc) && !attaque(b, base - 2, !blanc)) out.push(sq | (base - 2) << 6);
        }
      }
    } else {
      const d0 = t === 'B' ? 4 : 0, d1 = t === 'R' ? 4 : 8;
      for (let d = d0; d < d1; d++) { const l = RAYS[sq][d]; for (let i = 0; i < l.length; i++) if (!ajout(l[i])) break; }
    }
  }
  return out;
}

// effets d'un coup (pour l'animation) : déplacements, prise, promotion
export function effets(s, m) {
  const de = m & 63, a = (m >> 6) & 63, pr = m >> 12, p = s.b[de], t = p.toUpperCase();
  const e = [{ de, a }];
  if (s.b[a]) e[0].prise = a;
  if (t === 'P' && a === s.ep && !s.b[a]) e[0].prise = estBlanc(p) ? a + 8 : a - 8;
  if (t === 'K' && Math.abs(a - de) === 2) e.push(a > de ? { de: de + 3, a: de + 1 } : { de: de - 4, a: de - 1 });
  if (pr) e[0].promo = estBlanc(p) ? PROMOS[pr] : PROMOS[pr].toLowerCase();
  return e;
}

const DROITS = new Int8Array(64).fill(15);
DROITS[60] &= ~3; DROITS[4] &= ~12; DROITS[63] &= ~1; DROITS[56] &= ~2; DROITS[7] &= ~4; DROITS[0] &= ~8;
export function jouer(s, m) {
  const b = s.b, de = m & 63, a = (m >> 6) & 63, pr = m >> 12, p = b[de], t = p.toUpperCase();
  const u = { pris: b[a], priseSq: a, roque: s.roque, ep: s.ep, demi: s.demi, roc: -1 };
  if (t === 'P' && a === s.ep && !b[a]) { u.priseSq = estBlanc(p) ? a + 8 : a - 8; u.pris = b[u.priseSq]; b[u.priseSq] = null; }
  b[a] = pr ? (estBlanc(p) ? PROMOS[pr] : PROMOS[pr].toLowerCase()) : p; b[de] = null;
  if (t === 'K' && Math.abs(a - de) === 2) { const [rd, ra] = a > de ? [de + 3, de + 1] : [de - 4, de - 1]; b[ra] = b[rd]; b[rd] = null; u.roc = rd; }
  s.roque &= DROITS[de] & DROITS[a];
  s.ep = t === 'P' && Math.abs(a - de) === 16 ? (a + de) >> 1 : -1;
  s.demi = t === 'P' || u.pris ? 0 : s.demi + 1;
  s.blanc = !s.blanc;
  return u;
}
export function dejouer(s, m, u) {
  const b = s.b, de = m & 63, a = (m >> 6) & 63, pr = m >> 12;
  s.blanc = !s.blanc;
  b[de] = pr ? (s.blanc ? 'P' : 'p') : b[a]; b[a] = null;
  if (u.pris) b[u.priseSq] = u.pris;
  if (u.roc >= 0) { const ra = a > de ? de + 1 : de - 1; b[u.roc] = b[ra]; b[ra] = null; }
  s.roque = u.roque; s.ep = u.ep; s.demi = u.demi;
}
export function coupsLegaux(s) {
  const out = [], blanc = s.blanc;
  for (const m of genere(s)) { const u = jouer(s, m); if (!enEchec(s, blanc)) out.push(m); dejouer(s, m, u); }
  return out;
}
export const cleRep = s => s.b.map(p => p || '.').join('') + (s.blanc ? 'w' : 'b') + s.roque + ':' + s.ep;

export function materielInsuffisant(b) {
  const reste = b.filter(p => p && p.toUpperCase() !== 'K');
  if (!reste.length) return true;
  if (reste.length === 1 && /[NB]/i.test(reste[0])) return true;
  if (reste.every(p => p.toUpperCase() === 'B')) {   // tượng tous sur la même couleur
    const couls = new Set(); b.forEach((p, i) => { if (p && p.toUpperCase() === 'B') couls.add(((i >> 3) + (i & 7)) & 1); });
    return couls.size === 1;
  }
  return false;
}

// ---------- évaluation (matériel + tables de position, du point de vue Trắng puis signe) ----------
const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
const T = {
  P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  KF: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
};
export function evaluer(s) {
  const b = s.b; let sc = 0, lourd = 0;
  for (let i = 0; i < 64; i++) { const p = b[i]; if (p && p.toUpperCase() !== 'K' && p.toUpperCase() !== 'P') lourd += VAL[p.toUpperCase()]; }
  const finale = lourd <= 1600;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const t = p.toUpperCase(), bl = p === t, idx = bl ? i : (7 - (i >> 3)) * 8 + (i & 7);
    const v = VAL[t] + (t === 'K' && finale ? T.KF : T[t])[idx];
    sc += bl ? v : -v;
  }
  return s.blanc ? sc : -sc;
}

// ---------- recherche ----------
const MAT = 100000;
export function chercher(s0, { tempsMs = 1000, profMax = 64, alea = 0, historique = [] } = {}) {
  const s = { ...s0, b: s0.b.slice() };
  const t0 = Date.now();
  let noeuds = 0, stop = false;
  const killers = [], hist = new Int32Array(4096 * 5);
  const vus = new Map(); for (const k of historique) vus.set(k, (vus.get(k) || 0) + 1);
  const valQ = p => (p ? VAL[p.toUpperCase()] || 2000 : 0);
  function ordonner(ms, ply, meilleur) {
    const sc = ms.map(m => {
      if (m === meilleur) return 1e9;
      const q = s.b[(m >> 6) & 63], pr = m >> 12;
      if (q || pr) return 1e6 + valQ(q) * 10 + (pr === 4 ? 9000 : 0) - valQ(s.b[m & 63]) / 10;
      if (killers[ply] && (killers[ply][0] === m || killers[ply][1] === m)) return 5e5;
      return hist[m];
    });
    return ms.map((_, i) => i).sort((x, y) => sc[y] - sc[x]).map(i => ms[i]);
  }
  function quiescence(alpha, beta, ply) {
    if ((++noeuds & 2047) === 0 && Date.now() - t0 > tempsMs) stop = true;
    const ev = evaluer(s);
    if (ev >= beta) return ev;
    if (ev > alpha) alpha = ev;
    if (ply > 14) return ev;
    const blanc = s.blanc;
    for (const m of ordonner(genere(s, [], true), ply, -1)) {
      const u = jouer(s, m);
      if (enEchec(s, blanc)) { dejouer(s, m, u); continue; }
      const v = -quiescence(-beta, -alpha, ply + 1);
      dejouer(s, m, u);
      if (stop) return 0;
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  let racine = -1;
  function negamax(prof, alpha, beta, ply, meilleurPrec) {
    if ((++noeuds & 2047) === 0 && Date.now() - t0 > tempsMs) stop = true;
    let cle = null;
    if (ply > 0) {
      if (s.demi >= 100) return 0;
      cle = cleRep(s); if (vus.get(cle)) return 0;
    }
    const blanc = s.blanc, echec = enEchec(s, blanc);
    if (prof <= 0 && !echec) return quiescence(alpha, beta, ply);
    let best = -MAT - 1, bestM = -1, legaux = 0;
    if (cle) vus.set(cle, 1);
    for (const m of ordonner(genere(s), ply, meilleurPrec)) {
      const u = jouer(s, m);
      if (enEchec(s, blanc)) { dejouer(s, m, u); continue; }
      legaux++;
      const v = -negamax(prof - 1 + (echec && ply < 12 ? 1 : 0), -beta, -alpha, ply + 1, -1);
      dejouer(s, m, u);
      if (stop) { if (cle) vus.delete(cle); return 0; }
      if (v > best) { best = v; bestM = m; }
      if (v > alpha) alpha = v;
      if (alpha >= beta) {
        if (!u.pris) { killers[ply] = killers[ply] || [0, 0]; if (killers[ply][0] !== m) { killers[ply][1] = killers[ply][0]; killers[ply][0] = m; } hist[m] += prof * prof; }
        break;
      }
    }
    if (cle) vus.delete(cle);
    if (!legaux) return echec ? -MAT + ply : 0;
    if (ply === 0) racine = bestM;
    return best;
  }
  const legaux = coupsLegaux(s);
  if (!legaux.length) return { coup: -1, score: 0 };
  if (legaux.length === 1) return { coup: legaux[0], score: 0, prof: 0 };
  let meilleur = -1, score = 0, profAtteinte = 0;
  for (let p = 1; p <= profMax; p++) {
    racine = -1;
    const v = negamax(p, -MAT - 1, MAT + 1, 0, meilleur);
    if (stop) break;
    if (racine >= 0) { meilleur = racine; score = v; profAtteinte = p; }
    if (Math.abs(v) > MAT - 100) break;
    if (Date.now() - t0 > tempsMs * 0.5) break;
  }
  if (meilleur < 0) meilleur = legaux[0];
  if (alea > 0) {   // niveau facile : un coup parmi les bons, au hasard
    stop = false; tempsMs = 1e9;
    const notes = legaux.map(m => { const u = jouer(s, m); const v = -quiescence(-MAT - 1, MAT + 1, 8); dejouer(s, m, u); return [m, v + Math.random() * alea]; }).sort((a, c) => c[1] - a[1]);
    meilleur = notes[0][0];
  }
  return { coup: meilleur, score, prof: profAtteinte, noeuds, ms: Date.now() - t0 };
}

// ---------- notation (lettres vietnamiennes : V vua, H hậu, X xe, T tượng, M mã ; tốt sans lettre) ----------
const LETTRE = { K: 'V', Q: 'H', R: 'X', B: 'T', N: 'M', P: '' };
export const nomCase = sq => String.fromCharCode(97 + (sq & 7)) + (8 - (sq >> 3));
export function notation(s, m) {
  const de = m & 63, a = (m >> 6) & 63, pr = m >> 12, p = s.b[de], t = p.toUpperCase();
  let txt;
  if (t === 'K' && Math.abs(a - de) === 2) txt = a > de ? 'O-O' : 'O-O-O';
  else {
    const prend = !!s.b[a] || (t === 'P' && a === s.ep);
    txt = LETTRE[t];
    if (t === 'P') { if (prend) txt = nomCase(de)[0]; }
    else {   // lever l'ambiguïté si une autre pièce du même type peut aller en a
      const autres = coupsLegaux(s).filter(x => (x & 63) !== de && ((x >> 6) & 63) === a && s.b[x & 63] === p).map(x => x & 63);
      if (autres.length) {
        if (!autres.some(x => (x & 7) === (de & 7))) txt += nomCase(de)[0];
        else if (!autres.some(x => (x >> 3) === (de >> 3))) txt += nomCase(de)[1];
        else txt += nomCase(de);
      }
    }
    txt += (prend ? 'x' : '') + nomCase(a) + (pr ? '=' + LETTRE[PROMOS[pr]] : '');
  }
  const u = jouer(s, m), ech = enEchec(s), mat = ech && !coupsLegaux(s).length; dejouer(s, m, u);
  return txt + (mat ? '#' : ech ? '+' : '');
}
export function perft(s, d) {
  if (d === 0) return 1;
  let n = 0;
  for (const m of coupsLegaux(s)) { const u = jouer(s, m); n += perft(s, d - 1); dejouer(s, m, u); }
  return n;
}
