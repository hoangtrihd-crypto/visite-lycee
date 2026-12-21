// Les trois jeux de la bàn nhựa (cờ tướng, cờ vua, cờ caro) derrière une même interface,
// utilisée par la table où l'on joue (cotuong_map.js) et par les tables vues en passant (tables.js).
// Camps : 'r' = celui qui joue en premier (Đỏ / Trắng / X), 'b' = l'autre. s.rouge : vrai si c'est à 'r' de jouer.
// Un coup est un entier (il voyage tel quel dans parties/{id}/coups).
import * as THREE from 'three';
import * as MT from '../../v10/moteur.js';
import { creerBanCo, creerPiece as pieceTuong, caseVersXZ, Y_PLATEAU, PIECE, S, PLATEAU, BAN, NOMS } from '../../v10/decor.js';
import * as MV from './covua_moteur.js';
import * as MC from './caro_moteur.js';
import { creerBanCoVua, creerPieceVua, caseVua, CV, L_CV, Y_JEU, creerBanCaro, creerPieceCaro, caseCaro, CC, NC } from './decor_jeux.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------- cờ tướng ----------------
const OUV_ROUGE = [[7, 7, 7, 4], [7, 1, 7, 4], [9, 7, 7, 6], [6, 2, 5, 2], [9, 6, 7, 4], [9, 1, 7, 2]];
const OUV_NOIR = [[0, 1, 2, 2], [0, 7, 2, 6], [3, 2, 4, 2], [3, 6, 4, 6], [2, 7, 2, 4]];
const coTuong = {
  id: 'cotuong', nom: 'Cờ tướng', icone: '♟', type: 'deplacer',
  cotes: { r: 'Đỏ', b: 'Đen' }, classes: { r: 'do', b: 'den' },
  niveaux: {
    de: { tempsMs: 150, profMax: 2, alea: 140, note: 'Máy nghĩ rất nhanh và hay đi sai: hợp với người mới học.' },
    vua: { tempsMs: 900, profMax: 64, alea: 0, note: 'Máy nghĩ khoảng 1 giây mỗi nước.' },
    kho: { tempsMs: 3000, profMax: 64, alea: 0, note: 'Máy nghĩ tới 3 giây mỗi nước, khó thắng hơn.' },
  },
  aide: 'Bấm (chạm) quân của mình: chấm xanh là chỗ đi được, vòng đỏ là chỗ ăn được.',
  depart: () => ({ b: MT.lireFen(MT.DEPART), rouge: true, hashes: [], pris: [] }),
  legaux: s => MT.coupsLegaux(s.b, s.rouge),
  aMoi: (s, sq) => !!s.b[sq] && MT.estRouge(s.b[sq]) === s.rouge,
  legauxDe: (s, sq) => MT.coupsLegauxDe(s.b, sq),
  pseudoDe: (s, sq) => MT.coupsPiece(s.b, sq),
  source: m => (m / 90) | 0, cible: m => m % 90,
  occupe: (s, sq) => !!s.b[sq],
  interdit: ['Không được đi', 'Đi nước này thì tướng bị chiếu (hoặc hai tướng đối mặt)'],
  jouer(s, m) {
    const de = (m / 90) | 0, a = m % 90;
    s.hashes.push(MT.hashPos(s.b, s.rouge));
    const pris = MT.jouer(s.b, m); s.pris.push(pris); s.rouge = !s.rouge;
    return { u: pris, pris, effets: [{ de, a, prise: pris ? a : undefined }] };
  },
  dejouer(s, m, r) { MT.dejouer(s.b, m, r.u); s.hashes.pop(); s.pris.pop(); s.rouge = !s.rouge; },
  echec: s => MT.enEchec(s.b, s.rouge),
  fin(s) {
    const camp = s.rouge ? 'Đen' : 'Đỏ', g = s.rouge ? 'b' : 'r';
    if (!MT.coupsLegaux(s.b, s.rouge).length) return { texte: MT.enEchec(s.b, s.rouge) ? `${camp} thắng — chiếu bí!` : `${camp} thắng — đối phương hết nước đi`, gagnant: g };
    const h = MT.hashPos(s.b, s.rouge);
    if (s.hashes.filter(x => x === h).length >= 2) return { texte: 'Hòa — lặp lại thế cờ 3 lần', gagnant: null };
    let n = 0; for (let i = s.pris.length - 1; i >= 0 && !s.pris[i]; i--) n++;
    if (n >= 120) return { texte: 'Hòa — 60 nước không ăn quân', gagnant: null };
    return null;
  },
  notation: (s, m) => MT.notation(s.b, m),
  nomPiece: (s, sq) => (s.b[sq] ? (MT.estRouge(s.b[sq]) ? 'Đỏ · ' : 'Đen · ') + NOMS[s.b[sq].toUpperCase()][2] : null),
  ouverture(s, n) {
    if (n >= 2) return -1;
    const liste = (s.rouge ? OUV_ROUGE : OUV_NOIR).map(([r0, c0, r1, c1]) => (r0 * 9 + c0) * 90 + r1 * 9 + c1);
    const ok = MT.coupsLegaux(s.b, s.rouge).filter(m => liste.includes(m));
    return ok.length ? ok[(Math.random() * ok.length) | 0] : -1;
  },
  pourIA: (s, opts) => ({ etat: { b: s.b.slice(), rouge: s.rouge }, opts: { ...opts, historique: s.hashes.slice() } }),
  roi: s => s.b.findIndex(x => x === (s.rouge ? 'K' : 'k')),
  // 3D
  plateau: () => creerBanCo(),
  Y: Y_PLATEAU, hPlan: Y_PLATEAU + PIECE.h, rPiece: PIECE.r, rPoint: 0.008, leve: 0.012,
  posCase(sq) { const [x, z] = caseVersXZ(sq % 9, (sq / 9) | 0); return v3(x, Y_PLATEAU, z); },
  caseSous(p) {
    const c = Math.round(p.x / S + 4), r = Math.round(p.z / S + 4.5);
    if (c < 0 || c > 8 || r < 0 || r > 9) return -1;
    const [x, z] = caseVersXZ(c, r);
    return Math.hypot(p.x - x, p.z - z) > S * 0.55 ? -1 : r * 9 + c;
  },
  creerPiece: code => pieceTuong(code.toUpperCase(), MT.estRouge(code)),
  pieces: s => s.b.map((code, sq) => (code ? { sq, code } : null)).filter(Boolean),
  posPrise(parRouge, i) {
    const col = i % 2, rang = (i / 2) | 0;
    const x0 = PLATEAU.l / 2 + 0.03 + col * (PIECE.r * 2 + 0.004), z = 0.2 - rang * (PIECE.r * 2 + 0.006);
    return parRouge ? v3(x0, BAN.h, z) : v3(-x0, BAN.h, -z);
  },
};

// ---------------- cờ vua ----------------
const NOMS_VUA = { K: 'Vua', Q: 'Hậu', R: 'Xe', B: 'Tượng', N: 'Mã', P: 'Tốt' };
const OUV_TRANG = ['e2e4', 'd2d4', 'c2c4', 'g1f3'], OUV_DEN = { e4: ['e7e5', 'c7c5', 'e7e6', 'c7c6'], d4: ['d7d5', 'g8f6'], c4: ['e7e5', 'g8f6'], f3: ['d7d5', 'g8f6'] };
const sqDe = t => (8 - +t[1]) * 8 + (t.charCodeAt(0) - 97);
const coVua = {
  id: 'covua', nom: 'Cờ vua', icone: '♞', type: 'deplacer',
  cotes: { r: 'Trắng', b: 'Đen' }, classes: { r: 'trang', b: 'den' },
  niveaux: {
    de: { tempsMs: 150, profMax: 2, alea: 160, note: 'Máy nghĩ rất nhanh và hay đi sai: hợp với người mới học.' },
    vua: { tempsMs: 1000, profMax: 64, alea: 0, note: 'Máy nghĩ khoảng 1 giây mỗi nước.' },
    kho: { tempsMs: 3000, profMax: 64, alea: 0, note: 'Máy nghĩ tới 3 giây mỗi nước, khó thắng hơn.' },
  },
  aide: 'Bấm (chạm) quân của mình: chấm xanh là chỗ đi được, vòng đỏ là chỗ ăn được. Nhập thành: bấm vua rồi bấm ô cách 2 ô. Tốt đến cuối bàn tự phong Hậu.',
  depart: () => ({ ...MV.lireFen(MV.DEPART), reps: [], get rouge() { return this.blanc; } }),
  legaux: s => MV.coupsLegaux(s),
  aMoi: (s, sq) => !!s.b[sq] && MV.estBlanc(s.b[sq]) === s.blanc,
  // promotion : on ne garde que la dame (4)
  legauxDe: (s, sq) => MV.coupsLegaux(s).filter(m => (m & 63) === sq && (!(m >> 12) || m >> 12 === 4)),
  pseudoDe: (s, sq) => MV.genere(s).filter(m => (m & 63) === sq),
  source: m => m & 63, cible: m => (m >> 6) & 63,
  occupe: (s, sq) => !!s.b[sq],
  interdit: ['Không được đi', 'Đi nước này thì vua bị chiếu'],
  jouer(s, m) {
    const effets = MV.effets(s, m);
    s.reps.push(MV.cleRep(s));
    const u = MV.jouer(s, m);
    return { u, pris: u.pris, effets };
  },
  dejouer(s, m, r) { MV.dejouer(s, m, r.u); s.reps.pop(); },
  echec: s => MV.enEchec(s),
  fin(s) {
    const camp = s.blanc ? 'Đen' : 'Trắng', g = s.blanc ? 'b' : 'r';
    if (!MV.coupsLegaux(s).length) return MV.enEchec(s) ? { texte: `${camp} thắng — chiếu hết!`, gagnant: g } : { texte: 'Hòa — hết nước đi (pat)', gagnant: null };
    if (MV.materielInsuffisant(s.b)) return { texte: 'Hòa — không đủ quân để chiếu hết', gagnant: null };
    const k = MV.cleRep(s);
    if (s.reps.filter(x => x === k).length >= 2) return { texte: 'Hòa — lặp lại thế cờ 3 lần', gagnant: null };
    if (s.demi >= 100) return { texte: 'Hòa — 50 nước không ăn quân, không đi tốt', gagnant: null };
    return null;
  },
  notation: (s, m) => MV.notation(s, m),
  nomPiece: (s, sq) => (s.b[sq] ? (MV.estBlanc(s.b[sq]) ? 'Trắng · ' : 'Đen · ') + NOMS_VUA[s.b[sq].toUpperCase()] : null),
  ouverture(s, n) {
    if (n >= 2) return -1;
    let liste = [];
    if (n === 0) liste = OUV_TRANG;
    else { const k = Object.keys(OUV_DEN).find(c => s.b[sqDe(c)] && s.b[sqDe(c)].toUpperCase() === (c === 'f3' ? 'N' : 'P')); liste = OUV_DEN[k] || []; }
    const ms = liste.map(t => sqDe(t.slice(0, 2)) | sqDe(t.slice(2)) << 6);
    const ok = MV.coupsLegaux(s).filter(m => ms.includes(m));
    return ok.length ? ok[(Math.random() * ok.length) | 0] : -1;
  },
  pourIA: (s, opts) => ({ etat: { b: s.b.slice(), blanc: s.blanc, roque: s.roque, ep: s.ep, demi: s.demi }, opts: { ...opts, historique: s.reps.slice() } }),
  roi: s => s.b.indexOf(s.blanc ? 'K' : 'k'),
  plateau: () => creerBanCoVua(),
  Y: Y_JEU, hPlan: Y_JEU + 0.02, rPiece: 0.019, rPoint: 0.009, leve: 0.012,
  posCase(sq) { const [x, z] = caseVua(sq); return v3(x, Y_JEU, z); },
  caseSous(p) {
    const c = Math.floor(p.x / CV + 4), r = Math.floor(p.z / CV + 4);
    return c < 0 || c > 7 || r < 0 || r > 7 ? -1 : r * 8 + c;
  },
  creerPiece: code => creerPieceVua(code),
  pieces: s => s.b.map((code, sq) => (code ? { sq, code } : null)).filter(Boolean),
  posPrise(parRouge, i) {
    const col = i % 2, rang = (i / 2) | 0;
    const x0 = L_CV / 2 + 0.025 + col * 0.034, z = 0.2 - rang * 0.036;
    return parRouge ? v3(x0, BAN.h, z) : v3(-x0, BAN.h, -z);
  },
};

// ---------------- cờ caro ----------------
const caro = {
  id: 'caro', nom: 'Cờ caro', icone: '⭕', type: 'poser',
  cotes: { r: 'X', b: 'O' }, classes: { r: 'cx', b: 'co' },
  niveaux: {
    de: { alea: 1, note: 'Máy đánh nhanh, chỉ nhìn một nước: hợp với người mới chơi.' },
    vua: { tempsMs: 900, profMax: 6, largeur: 9, note: 'Máy nghĩ khoảng 1 giây, nhìn trước vài nước.' },
    kho: { tempsMs: 3000, profMax: 10, largeur: 12, note: 'Máy nghĩ tới 3 giây, nhìn xa hơn: khó thắng.' },
  },
  aide: 'Bấm (chạm) vào ô trống để đánh. Ai có 5 quân liền nhau (ngang, dọc hoặc chéo) trước là thắng, bị chặn hai đầu vẫn thắng.',
  depart: () => ({ ...MC.depart(), get rouge() { return this.x; } }),
  legaux: s => (s.fini ? [] : MC.coupsLegaux(s)),
  aMoi: () => false, legauxDe: () => [], pseudoDe: () => [],
  source: m => m, cible: m => m,
  occupe: (s, sq) => !!s.b[sq],
  jouer(s, m) {
    const code = s.x ? 'X' : 'O';
    const u = MC.jouer(s, m);
    s.fini = !!MC.ligneGagnante(s.b, m);
    return { u, pris: null, effets: [{ pose: m, code }] };
  },
  dejouer(s, m, r) { MC.dejouer(s, m, r.u); s.fini = false; },
  echec: () => false,
  fin(s) {
    if (s.dernier >= 0 && MC.ligneGagnante(s.b, s.dernier)) { const g = s.b[s.dernier] === 1 ? 'r' : 'b'; return { texte: `${g === 'r' ? 'X' : 'O'} thắng — 5 quân liền nhau!`, gagnant: g, ligne: MC.ligneGagnante(s.b, s.dernier) }; }
    if (s.n >= NC * NC) return { texte: 'Hòa — kín bàn', gagnant: null };
    return null;
  },
  notation: (s, m) => (s.x ? 'X ' : 'O ') + MC.nomCase(m),
  nomPiece: (s, sq) => (s.b[sq] ? (s.b[sq] === 1 ? 'X · ' : 'O · ') + MC.nomCase(sq) : null),
  ouverture: () => -1,
  pourIA: (s, opts) => ({ etat: { b: s.b.slice(), x: s.x, n: s.n, dernier: s.dernier }, opts }),
  roi: () => -1,
  plateau: () => creerBanCaro(),
  Y: Y_JEU, hPlan: Y_JEU + 0.004, rPiece: 0.0125, rPoint: 0.0045, leve: 0.006,
  posCase(sq) { const [x, z] = caseCaro(sq); return v3(x, Y_JEU, z); },
  caseSous(p) {
    const c = Math.floor(p.x / CC + NC / 2), r = Math.floor(p.z / CC + NC / 2);
    return c < 0 || c >= NC || r < 0 || r >= NC ? -1 : r * NC + c;
  },
  creerPiece: code => creerPieceCaro(code),
  pieces: s => s.b.map((v, sq) => (v ? { sq, code: v === 1 ? 'X' : 'O' } : null)).filter(Boolean),
  posPrise: () => v3(0, BAN.h, 0),
  // la pièce posée arrive de la réserve du joueur, au bord de la table
  reserve: rouge => v3(0.24, BAN.h + 0.01, rouge ? 0.26 : -0.26),
};

export const JEUX = { cotuong: coTuong, covua: coVua, caro };
export const jeu = id => JEUX[id] || coTuong;

// rejouer une liste de coups (en s'arrêtant au premier coup impossible) ; prises : pièces prises par chaque camp
export function rejouer(A, coups, avecNotation = true) {
  const s = A.depart(), prises = { r: [], b: [] }, hist = [];
  for (const m of coups || []) {
    if (!A.legaux(s).includes(m)) break;
    const rouge = s.rouge, notation = avecNotation ? A.notation(s, m) : '';
    const r = A.jouer(s, m);
    if (r.pris) prises[rouge ? 'r' : 'b'].push(r.pris);
    hist.push({ m, r, notation, rouge });
  }
  return { s, prises, hist };
}
