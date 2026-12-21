// Cờ tướng — règles + moteur (alpha-bêta). Sans dépendance : utilisable dans un Worker.
// Plateau : tableau de 90 cases, index = r*9 + c, r = 0 (fond Đen, en haut) … 9 (fond Đỏ, en bas).
// Pièces : 'K' tướng, 'A' sĩ, 'B' tượng, 'R' xe, 'N' mã, 'C' pháo, 'P' tốt ; majuscule = Đỏ, minuscule = Đen.

export const DEPART = 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR';

export function lireFen(fen) {
  const b = new Array(90).fill(null);
  fen.split(' ')[0].split('/').forEach((ligne, r) => {
    let c = 0;
    for (const ch of ligne) { if (/\d/.test(ch)) c += +ch; else { b[r * 9 + c] = ch; c++; } }
  });
  return b;
}
export function ecrireFen(b) {
  const lignes = [];
  for (let r = 0; r < 10; r++) {
    let s = '', v = 0;
    for (let c = 0; c < 9; c++) { const p = b[r * 9 + c]; if (!p) v++; else { if (v) s += v; v = 0; s += p; } }
    if (v) s += v; lignes.push(s);
  }
  return lignes.join('/');
}

export const estRouge = p => p && p === p.toUpperCase();
const camp = p => (p ? (estRouge(p) ? 'r' : 'b') : null);
const dansCung = (r, c, rouge) => r >= 0 && r <= 9 && c >= 3 && c <= 5 && (rouge ? r >= 7 : r <= 2);
const deMonCote = (r, rouge) => (rouge ? r >= 5 : r <= 4);

// coups pseudo-légaux de la pièce en sq (sans vérifier l'échec)
export function coupsPiece(b, sq, out = []) {
  const p = b[sq]; if (!p) return out;
  const rouge = estRouge(p), t = p.toUpperCase();
  const r = (sq / 9) | 0, c = sq % 9;
  const ok = (rr, cc) => rr >= 0 && rr < 10 && cc >= 0 && cc < 9;
  const ajout = (rr, cc) => { const q = b[rr * 9 + cc]; if (!q || estRouge(q) !== rouge) out.push(sq * 90 + rr * 9 + cc); };
  switch (t) {
    case 'K':
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (dansCung(rr, cc, rouge)) ajout(rr, cc); }
      // tướng đối mặt : on peut « manger » le tướng adverse en ligne droite (utilisé pour la détection)
      break;
    case 'A':
      for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const rr = r + dr, cc = c + dc; if (dansCung(rr, cc, rouge)) ajout(rr, cc); }
      break;
    case 'B':
      for (const [dr, dc] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) {
        const rr = r + dr, cc = c + dc;
        if (ok(rr, cc) && deMonCote(rr, rouge) && !b[(r + dr / 2) * 9 + c + dc / 2]) ajout(rr, cc);
      }
      break;
    case 'N':
      for (const [dr, dc, lr, lc] of [[2, 1, 1, 0], [2, -1, 1, 0], [-2, 1, -1, 0], [-2, -1, -1, 0], [1, 2, 0, 1], [-1, 2, 0, 1], [1, -2, 0, -1], [-1, -2, 0, -1]]) {
        const rr = r + dr, cc = c + dc;
        if (ok(rr, cc) && !b[(r + lr) * 9 + c + lc]) ajout(rr, cc);
      }
      break;
    case 'R':
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let rr = r + dr, cc = c + dc;
        while (ok(rr, cc)) { const q = b[rr * 9 + cc]; if (!q) out.push(sq * 90 + rr * 9 + cc); else { if (estRouge(q) !== rouge) out.push(sq * 90 + rr * 9 + cc); break; } rr += dr; cc += dc; }
      }
      break;
    case 'C':
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let rr = r + dr, cc = c + dc, saut = false;
        while (ok(rr, cc)) {
          const q = b[rr * 9 + cc];
          if (!saut) { if (!q) out.push(sq * 90 + rr * 9 + cc); else saut = true; }
          else if (q) { if (estRouge(q) !== rouge) out.push(sq * 90 + rr * 9 + cc); break; }
          rr += dr; cc += dc;
        }
      }
      break;
    case 'P': {
      const av = rouge ? -1 : 1;
      if (ok(r + av, c)) ajout(r + av, c);
      if (!deMonCote(r, rouge)) { if (c > 0) ajout(r, c - 1); if (c < 8) ajout(r, c + 1); }
      break;
    }
  }
  return out;
}

function trouverTuong(b, rouge) {
  const k = rouge ? 'K' : 'k';
  const rs = rouge ? [7, 8, 9] : [0, 1, 2];
  for (const r of rs) for (let c = 3; c <= 5; c++) if (b[r * 9 + c] === k) return r * 9 + c;
  return -1;
}

// la case sq (le tướng de couleur `rouge`) est-elle attaquée par l'adversaire ?
export function attaque(b, sq, rouge) {
  const r = (sq / 9) | 0, c = sq % 9;
  const adv = x => x && estRouge(x) !== rouge;
  const T = x => x.toUpperCase();
  // lignes : xe, pháo, tướng face à face
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let rr = r + dr, cc = c + dc, n = 0;
    while (rr >= 0 && rr < 10 && cc >= 0 && cc < 9) {
      const q = b[rr * 9 + cc];
      if (q) {
        if (n === 0) { if (adv(q) && (T(q) === 'R' || (T(q) === 'K' && dc === 0))) return true; }
        else { if (adv(q) && T(q) === 'C') return true; break; }
        n++;
      }
      rr += dr; cc += dc;
    }
  }
  // mã (chân mã vu du côté du tướng)
  for (const [dr, dc, lr, lc] of [[2, 1, 1, 1], [2, -1, 1, -1], [-2, 1, -1, 1], [-2, -1, -1, -1], [1, 2, 1, 1], [-1, 2, -1, 1], [1, -2, 1, -1], [-1, -2, -1, -1]]) {
    const rr = r + dr, cc = c + dc;
    if (rr < 0 || rr > 9 || cc < 0 || cc > 8) continue;
    const q = b[rr * 9 + cc];
    if (q && adv(q) && T(q) === 'N' && !b[(r + lr) * 9 + c + lc]) return true;
  }
  // tốt
  const av = rouge ? -1 : 1;  // direction vers l'adversaire
  const pa = rouge ? 'p' : 'P';
  if (r + av >= 0 && r + av <= 9 && b[(r + av) * 9 + c] === pa) return true;
  if (c > 0 && b[r * 9 + c - 1] === pa) return true;
  if (c < 8 && b[r * 9 + c + 1] === pa) return true;
  return false;
}

export function enEchec(b, rouge) { const k = trouverTuong(b, rouge); return k < 0 || attaque(b, k, rouge); }

export function jouer(b, m) { const de = (m / 90) | 0, a = m % 90; const pris = b[a]; b[a] = b[de]; b[de] = null; return pris; }
export function dejouer(b, m, pris) { const de = (m / 90) | 0, a = m % 90; b[de] = b[a]; b[a] = pris; }

export function coupsLegaux(b, rouge) {
  const ps = [];
  for (let i = 0; i < 90; i++) if (b[i] && estRouge(b[i]) === rouge) coupsPiece(b, i, ps);
  return ps.filter(m => { const x = jouer(b, m); const e = enEchec(b, rouge); dejouer(b, m, x); return !e; });
}
export function coupsLegauxDe(b, sq) {
  const p = b[sq]; if (!p) return [];
  const rouge = estRouge(p);
  return coupsPiece(b, sq).filter(m => { const x = jouer(b, m); const e = enEchec(b, rouge); dejouer(b, m, x); return !e; });
}

// ---------- évaluation ----------
const VAL = { K: 6000, R: 600, N: 270, C: 285, A: 120, B: 120, P: 30 };
// tables de position du point de vue Đỏ (r = 0 en haut = camp adverse)
const PST = {
  P: [
    0, 3, 6, 9, 12, 9, 6, 3, 0,
    18, 36, 56, 80, 120, 80, 56, 36, 18,
    14, 26, 42, 60, 80, 60, 42, 26, 14,
    10, 20, 30, 34, 40, 34, 30, 20, 10,
    6, 12, 18, 18, 20, 18, 18, 12, 6,
    2, 0, 8, 0, 8, 0, 8, 0, 2,
    0, 0, -2, 0, 4, 0, -2, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0],
  N: [
    4, 8, 16, 12, 4, 12, 16, 8, 4,
    4, 10, 28, 16, 8, 16, 28, 10, 4,
    12, 14, 16, 20, 18, 20, 16, 14, 12,
    8, 24, 18, 24, 20, 24, 18, 24, 8,
    6, 16, 14, 18, 16, 18, 14, 16, 6,
    4, 12, 16, 14, 12, 14, 16, 12, 4,
    2, 6, 8, 6, 10, 6, 8, 6, 2,
    4, 2, 8, 8, 4, 8, 8, 2, 4,
    0, 2, 4, 4, -2, 4, 4, 2, 0,
    0, -4, 0, 0, 0, 0, 0, -4, 0],
  R: [
    14, 14, 12, 18, 16, 18, 12, 14, 14,
    16, 20, 18, 24, 26, 24, 18, 20, 16,
    12, 12, 12, 18, 18, 18, 12, 12, 12,
    12, 18, 16, 22, 22, 22, 16, 18, 12,
    12, 14, 12, 18, 18, 18, 12, 14, 12,
    12, 16, 14, 20, 20, 20, 14, 16, 12,
    6, 10, 8, 14, 14, 14, 8, 10, 6,
    4, 8, 6, 14, 12, 14, 6, 8, 4,
    8, 4, 8, 16, 8, 16, 8, 4, 8,
    -2, 10, 6, 14, 12, 14, 6, 10, -2],
  C: [
    6, 4, 0, -10, -12, -10, 0, 4, 6,
    2, 2, 0, -4, -14, -4, 0, 2, 2,
    2, 2, 0, -10, -8, -10, 0, 2, 2,
    0, 0, -2, 4, 10, 4, -2, 0, 0,
    0, 0, 0, 2, 8, 2, 0, 0, 0,
    -2, 0, 4, 2, 6, 2, 4, 0, -2,
    0, 0, 0, 2, 4, 2, 0, 0, 0,
    4, 0, 8, 6, 10, 6, 8, 0, 4,
    0, 2, 4, 6, 6, 6, 4, 2, 0,
    0, 0, 2, 6, 6, 6, 2, 0, 0],
};
function valeurPos(p, sq) {
  const rouge = estRouge(p), t = p.toUpperCase();
  let v = VAL[t];
  const tab = PST[t];
  if (tab) { const i = rouge ? sq : (9 - ((sq / 9) | 0)) * 9 + (sq % 9); v += tab[i]; }
  return v;
}
export function evaluer(b, rouge) {
  let s = 0;
  for (let i = 0; i < 90; i++) { const p = b[i]; if (p) s += estRouge(p) ? valeurPos(p, i) : -valeurPos(p, i); }
  return rouge ? s : -s;
}

// ---------- hachage (répétitions) ----------
const PIECES = 'KABRNCPkabrncp';
let graine = 12345;
const alea32 = () => { graine = (graine * 1103515245 + 12345) & 0x7fffffff; return graine ^ ((graine << 7) & 0x7fffffff); };
const Z1 = new Int32Array(14 * 90).map(alea32), Z2 = new Int32Array(14 * 90).map(alea32);
const ZC1 = alea32(), ZC2 = alea32();
const zi = (p, sq) => PIECES.indexOf(p) * 90 + sq;
export function hashPos(b, rouge) {
  let h1 = rouge ? ZC1 : 0, h2 = rouge ? ZC2 : 0;
  for (let i = 0; i < 90; i++) if (b[i]) { h1 ^= Z1[zi(b[i], i)]; h2 ^= Z2[zi(b[i], i)]; }
  return (h1 >>> 0) * 1048576 + (h2 & 0xfffff);
}

// ---------- recherche ----------
const MAT = 100000;
export function chercher(b, rouge, { tempsMs = 1000, profMax = 64, alea = 0, historique = [] } = {}) {
  const t0 = Date.now();
  let noeuds = 0, stop = false;
  const killers = [];
  const hist = new Int32Array(8100);
  const vus = new Map();  // positions déjà jouées (répétition = nul)
  for (const f of historique) vus.set(f, (vus.get(f) || 0) + 1);
  const valPris = q => (q ? VAL[q.toUpperCase()] : 0);

  function ordonner(ms, ply, meilleur) {
    const sc = ms.map(m => {
      if (m === meilleur) return 1e9;
      const q = b[m % 90];
      if (q) return 1e6 + valPris(q) * 10 - VAL[b[(m / 90) | 0].toUpperCase()] / 10;
      if (killers[ply] && (killers[ply][0] === m || killers[ply][1] === m)) return 5e5;
      return hist[m];
    });
    const idx = ms.map((_, i) => i).sort((x, y) => sc[y] - sc[x]);
    return idx.map(i => ms[i]);
  }
  function genere(cote) { const ps = []; for (let i = 0; i < 90; i++) if (b[i] && estRouge(b[i]) === cote) coupsPiece(b, i, ps); return ps; }

  function quiescence(alpha, beta, cote, ply) {
    if ((++noeuds & 2047) === 0 && Date.now() - t0 > tempsMs) stop = true;
    const ev = evaluer(b, cote);
    if (ev >= beta) return ev;
    if (ev > alpha) alpha = ev;
    if (ply > 12) return ev;
    const ms = ordonner(genere(cote).filter(m => b[m % 90]), ply, -1);
    for (const m of ms) {
      const x = jouer(b, m);
      if (enEchec(b, cote)) { dejouer(b, m, x); continue; }
      const v = x.toUpperCase() === 'K' ? MAT : -quiescence(-beta, -alpha, !cote, ply + 1);
      dejouer(b, m, x);
      if (stop) return 0;
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  function negamax(prof, alpha, beta, cote, ply, meilleurPrec) {
    if ((++noeuds & 2047) === 0 && Date.now() - t0 > tempsMs) stop = true;
    const f = ply > 0 ? hashPos(b, cote) : null;
    if (f !== null && vus.get(f)) return 0;
    const echec = enEchec(b, cote);
    if (prof <= 0 && !echec) return quiescence(alpha, beta, cote, ply);
    const ms = ordonner(genere(cote), ply, meilleurPrec);
    let best = -MAT - 1, bestM = -1, legaux = 0;
    if (f !== null) vus.set(f, 1);
    for (const m of ms) {
      const x = jouer(b, m);
      if (enEchec(b, cote)) { dejouer(b, m, x); continue; }
      legaux++;
      const v = -negamax(prof - 1 + (echec ? 1 : 0) * (ply < 10 ? 1 : 0), -beta, -alpha, !cote, ply + 1, -1);
      dejouer(b, m, x);
      if (stop) { if (f !== null) vus.delete(f); return 0; }
      if (v > best) { best = v; bestM = m; }
      if (v > alpha) alpha = v;
      if (alpha >= beta) {
        if (!x) { killers[ply] = killers[ply] || [0, 0]; if (killers[ply][0] !== m) { killers[ply][1] = killers[ply][0]; killers[ply][0] = m; } hist[m] += prof * prof; }
        break;
      }
    }
    if (f !== null) vus.delete(f);
    if (!legaux) return -MAT + ply;    // chiếu bí ou hết nước : perdu
    if (ply === 0) racine = bestM;
    return best;
  }

  let racine = -1, meilleur = -1, score = 0, profAtteinte = 0;
  const legaux = coupsLegaux(b, rouge);
  if (!legaux.length) return { coup: -1, score: -MAT };
  if (legaux.length === 1) return { coup: legaux[0], score: 0, prof: 0 };
  for (let p = 1; p <= profMax; p++) {
    racine = -1;
    const s = negamax(p, -MAT - 1, MAT + 1, rouge, 0, meilleur);
    if (stop) break;
    if (racine >= 0) { meilleur = racine; score = s; profAtteinte = p; }
    if (Math.abs(s) > MAT - 100) break;
    if (Date.now() - t0 > tempsMs * 0.5) break;
  }
  if (meilleur < 0) meilleur = legaux[0];
  // un peu de hasard pour le niveau facile : choisir parmi les coups proches
  if (alea > 0) {
    const notes = legaux.map(m => {
      const x = jouer(b, m); const v = -quiescenceSimple(!rouge); dejouer(b, m, x);
      return [m, v + Math.random() * alea];
    }).sort((a, c) => c[1] - a[1]);
    meilleur = notes[0][0];
  }
  function quiescenceSimple(cote) { stop = false; noeuds = 0; const t = Date.now(); const ancien = tempsMs; tempsMs = 1e9; const v = quiescence(-MAT - 1, MAT + 1, cote, 6); tempsMs = ancien; return v; }
  return { coup: meilleur, score, prof: profAtteinte, noeuds, ms: Date.now() - t0 };
}

// ---------- notation vietnamienne (ví dụ : « Pháo 2 bình 5 ») ----------
const NOM_VN = { K: 'Tướng', A: 'Sĩ', B: 'Tượng', R: 'Xe', N: 'Mã', C: 'Pháo', P: 'Tốt' };
export function notation(b, m) {
  const de = (m / 90) | 0, a = m % 90; const p = b[de]; const rouge = estRouge(p);
  const col = c => (rouge ? 9 - c : c + 1);  // cột tính từ phải sang trái của mỗi bên
  const r0 = (de / 9) | 0, c0 = de % 9, r1 = (a / 9) | 0, c1 = a % 9;
  const t = p.toUpperCase();
  let s = NOM_VN[t] + ' ' + col(c0);
  if (r0 === r1) return s + ' bình ' + col(c1);
  const avance = rouge ? r1 < r0 : r1 > r0;
  const dir = avance ? ' tiến ' : ' thoái ';
  if (t === 'N' || t === 'B' || t === 'A') return s + dir + col(c1);
  return s + dir + Math.abs(r1 - r0);
}
