// Cờ caro — règles + ordinateur. Sans dépendance : utilisable dans un Worker.
// Plateau N×N (index = r*N + c), 0 vide, 1 = X (camp 'r', joue en premier), 2 = O.
// Règle de LE : 5 quân liền nhau (ou plus) là thắng, bị chặn hai đầu cũng vẫn thắng.
export const N = 15;
export const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

export const depart = () => ({ b: new Array(N * N).fill(0), x: true, n: 0, dernier: -1 });
export function jouer(s, m) { s.b[m] = s.x ? 1 : 2; s.x = !s.x; s.n++; const u = s.dernier; s.dernier = m; return u; }
export function dejouer(s, m, u) { s.b[m] = 0; s.x = !s.x; s.n--; s.dernier = u; }
export const coupsLegaux = s => { const o = []; for (let i = 0; i < N * N; i++) if (!s.b[i]) o.push(i); return o; };

// la ligne gagnante passant par sq (ou null)
export function ligneGagnante(b, sq) {
  const v = b[sq]; if (!v) return null;
  const r = (sq / N) | 0, c = sq % N;
  for (const [dr, dc] of DIRS) {
    const l = [sq];
    for (const k of [1, -1]) for (let i = 1; ; i++) {
      const rr = r + dr * i * k, cc = c + dc * i * k;
      if (rr < 0 || rr >= N || cc < 0 || cc >= N || b[rr * N + cc] !== v) break;
      l.push(rr * N + cc);
    }
    if (l.length >= 5) return l;
  }
  return null;
}

// ---------- ordinateur : fenêtres de 5 cases ----------
// Chaque fenêtre de 5 cases alignées qui ne contient que des pierres d'un camp vaut SC[k] pour ce camp.
const SC = [0, 1, 14, 220, 4200, 1e7];
const FEN = [];        // fenêtres : tableaux de 5 index
const PAR_CASE = [];   // case → fenêtres qui la contiennent
for (let i = 0; i < N * N; i++) PAR_CASE.push([]);
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of DIRS) {
  const r4 = r + dr * 4, c4 = c + dc * 4;
  if (r4 < 0 || r4 >= N || c4 < 0 || c4 >= N) continue;
  const f = []; for (let k = 0; k < 5; k++) f.push((r + dr * k) * N + c + dc * k);
  const id = FEN.length; FEN.push(f); for (const x of f) PAR_CASE[x].push(id);
}
function valeurFenetre(b, f) {
  let x = 0, o = 0;
  for (let k = 0; k < 5; k++) { const v = b[f[k]]; if (v === 1) x++; else if (v === 2) o++; }
  if (x && o) return 0;
  return x ? SC[x] : -SC[o];   // positif = bon pour X
}
// gain (pour X, négatif pour O) si l'on pose v en sq
function delta(b, sq, v) {
  let avant = 0, apres = 0;
  for (const id of PAR_CASE[sq]) avant += valeurFenetre(b, FEN[id]);
  b[sq] = v;
  for (const id of PAR_CASE[sq]) apres += valeurFenetre(b, FEN[id]);
  b[sq] = 0;
  return apres - avant;
}
function candidats(b, dist = 2) {
  const out = [], vu = new Uint8Array(N * N);
  let vide = true;
  for (let i = 0; i < N * N; i++) if (b[i]) {
    vide = false;
    const r = (i / N) | 0, c = i % N;
    for (let dr = -dist; dr <= dist; dr++) for (let dc = -dist; dc <= dist; dc++) {
      const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
      const j = rr * N + cc; if (!b[j] && !vu[j]) { vu[j] = 1; out.push(j); }
    }
  }
  if (vide) out.push(((N / 2) | 0) * N + ((N / 2) | 0));
  return out;
}
// coups triés : attaque (ce que je gagne) + défense (ce que l'autre gagnerait là)
function trier(b, x, limite) {
  const moi = x ? 1 : 2, lui = x ? 2 : 1, sg = x ? 1 : -1;
  const l = candidats(b).map(sq => {
    const att = sg * delta(b, sq, moi), def = -sg * delta(b, sq, lui);
    return [sq, att + def * 0.9, att, def];
  }).sort((a, c) => c[1] - a[1]);
  // coup gagnant ou parade obligatoire : ne garder que ceux-là
  if (l.length && l[0][2] >= 5e6) return [l[0][0]];
  const parades = l.filter(e => e[3] >= 5e6);
  if (parades.length) return parades.slice(0, 2).map(e => e[0]);
  return l.slice(0, limite).map(e => e[0]);
}
function evaluer(b, x) {
  let s = 0; for (const f of FEN) s += valeurFenetre(b, f);
  // le camp au trait a un temps d'avance : ses menaces comptent un peu plus
  return x ? s : -s;
}

const GAGNE = 1e8;
export function chercher(s0, { tempsMs = 1000, profMax = 10, alea = 0, largeur = 10 } = {}) {
  const b = s0.b.slice(), t0 = Date.now();
  let stop = false, noeuds = 0;
  if (alea > 0) {   // niveau facile : attaque/défense à un coup, avec du hasard
    const moi = s0.x ? 1 : 2, lui = s0.x ? 2 : 1, sg = s0.x ? 1 : -1;
    const l = candidats(b).map(sq => {
      const att = sg * delta(b, sq, moi), def = -sg * delta(b, sq, lui);
      const imperatif = att >= 5e6 ? 2e7 : def >= 5e6 ? 1e7 : 0;
      return [sq, imperatif + (att + def * 0.7) * (0.4 + Math.random() * alea)];
    }).sort((a, c) => c[1] - a[1]);
    return { coup: l[0][0], prof: 1 };
  }
  function negamax(prof, alpha, beta, x, ply) {
    if ((++noeuds & 511) === 0 && Date.now() - t0 > tempsMs) stop = true;
    if (prof <= 0) return evaluer(b, x);
    const ms = trier(b, x, ply === 0 ? largeur + 4 : largeur);
    if (!ms.length) return 0;
    let best = -GAGNE * 2;
    for (const m of ms) {
      b[m] = x ? 1 : 2;
      const v = ligneGagnante(b, m) ? GAGNE - ply : -negamax(prof - 1, -beta, -alpha, !x, ply + 1);
      b[m] = 0;
      if (stop) return 0;
      if (v > best) { best = v; if (ply === 0) racine = m; }
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }
  let racine = -1, meilleur = trier(b, s0.x, 1)[0], prof = 0;
  for (let p = 2; p <= profMax; p += 2) {
    racine = -1;
    const v = negamax(p, -GAGNE * 2, GAGNE * 2, s0.x, 0);
    if (stop) break;
    if (racine >= 0) { meilleur = racine; prof = p; }
    if (Math.abs(v) > GAGNE / 2) break;
    if (Date.now() - t0 > tempsMs * 0.4) break;
  }
  return { coup: meilleur, prof, noeuds, ms: Date.now() - t0 };
}
export const nomCase = sq => String.fromCharCode(65 + (sq % N)) + (N - ((sq / N) | 0));
