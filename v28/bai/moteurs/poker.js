// Poker Texas Hold'em, 2–4 người, chơi bằng điểm (không có tiền thật). Mỗi người vào bàn 1000 điểm, mù nhỏ 10 / mù lớn 20.
// Mỗi người 2 lá tẩy ; 5 lá chung lật dần : flop (3), turn (1), river (1). Mỗi vòng : bỏ bài, theo (hoặc xem), tố thêm, tất tay.
// Lấy 5 lá đẹp nhất trong 7 lá : thùng phá sảnh > tứ quý > cù lũ > thùng > sảnh > sám > hai đôi > một đôi > mậu thầu.
// Một « ván » ở đây là một tay bài ; điểm mang sang tay sau. Ai hết điểm thì được nạp lại 1000.
import { gia, chat, ten, boBai, tron, rng, sao } from './cartes.js';

export const VON = 1000, MU_NHO = 10, MU_LON = 20;
const r14 = c => (gia(c) === 1 ? 14 : gia(c));
export const TEN_BO = ['Mậu thầu', 'Một đôi', 'Hai đôi', 'Sám', 'Sảnh', 'Thùng', 'Cù lũ', 'Tứ quý', 'Thùng phá sảnh'];
// điểm của 5 lá đẹp nhất trong ≤ 7 lá : số càng lớn càng mạnh ; loai = điểm / 15^5
export function danhGia(las) {
  const dem = new Array(15).fill(0), theoChat = [[], [], [], []];
  for (const c of las) { dem[r14(c)]++; theoChat[chat(c)].push(r14(c)); }
  const sanh = co => { for (let h = 14; h >= 5; h--) { let ok = true; for (let k = 0; k < 5; k++) { const v = h - k === 1 ? 14 : h - k; if (!co(v)) { ok = false; break; } } if (ok) return h; } return 0; };
  const D = (cat, ...k) => { let x = cat; for (let i = 0; i < 5; i++) x = x * 15 + (k[i] || 0); return x; };
  for (const t of theoChat) if (t.length >= 5) { const h = sanh(v => t.includes(v)); if (h) return D(8, h); }
  const nhom = [];
  for (let v = 14; v >= 2; v--) if (dem[v]) nhom.push([dem[v], v]);
  nhom.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const le = (bo, n) => nhom.filter(x => !bo.includes(x[1])).map(x => x[1]).slice(0, n);
  if (nhom[0][0] === 4) return D(7, nhom[0][1], ...le([nhom[0][1]], 1));
  if (nhom[0][0] === 3 && nhom[1] && nhom[1][0] >= 2) return D(6, nhom[0][1], nhom[1][1]);
  for (const t of theoChat) if (t.length >= 5) return D(5, ...t.sort((a, b) => b - a).slice(0, 5));
  const h = sanh(v => dem[v] > 0); if (h) return D(4, h);
  if (nhom[0][0] === 3) return D(3, nhom[0][1], ...le([nhom[0][1]], 2));
  if (nhom[0][0] === 2 && nhom[1] && nhom[1][0] === 2) return D(2, nhom[0][1], nhom[1][1], ...le([nhom[0][1], nhom[1][1]], 1));
  if (nhom[0][0] === 2) return D(1, nhom[0][1], ...le([nhom[0][1]], 3));
  return D(0, ...le([], 5));
}
export const loai = d => Math.floor(d / 15 ** 5);

export function moi(n, opts = {}, seed) {
  const r = rng(seed), bo = tron(boBai(), r);
  const diem = (opts.diem && opts.diem.length === n ? opts.diem.slice() : Array(n).fill(VON));
  const log = [];
  diem.forEach((d, i) => { if (d <= 0) { diem[i] = VON; log.push({ g: i, txt: 'nạp lại ' + VON + ' điểm' }); } });
  const nut = (opts.nut ?? r.int(n)) % n;
  const s = { game: 'poker', n, diem, tay: [], ban: [], noc: bo, nut, cuoc: Array(n).fill(0), tong: Array(n).fill(0), bo: Array(n).fill(false), allin: Array(n).fill(false),
    daNoi: Array(n).fill(false), vong: 'preflop', luot: -1, cuocMax: 0, toThem: MU_LON, log, fin: null, mo: {} };
  for (let i = 0; i < n; i++) s.tay.push([s.noc.pop(), s.noc.pop()]);
  // hai người : người cầm nút là mù nhỏ
  const sb = n === 2 ? nut : (nut + 1) % n, bb = (sb + 1) % n;
  datCuoc(s, sb, Math.min(MU_NHO, s.diem[sb])); datCuoc(s, bb, Math.min(MU_LON, s.diem[bb]));
  s.log.push({ g: sb, txt: 'mù nhỏ ' + MU_NHO }, { g: bb, txt: 'mù lớn ' + MU_LON });
  s.cuocMax = MU_LON; s.toThem = MU_LON;
  s.luot = sauCo(s, bb);
  if (s.luot < 0) chiaTiep(s);
  return s;
}
function datCuoc(s, g, x) {
  x = Math.min(x, s.diem[g]);
  s.diem[g] -= x; s.cuoc[g] += x; s.tong[g] += x;
  if (s.diem[g] === 0) s.allin[g] = true;
}
const conBai = s => [...Array(s.n).keys()].filter(i => !s.bo[i]);
const conNoi = s => conBai(s).filter(i => !s.allin[i]);
// người kế tiếp còn được nói (chưa bỏ, chưa tất tay)
function sauCo(s, g) { for (let k = 1; k <= s.n; k++) { const j = (g + k) % s.n; if (!s.bo[j] && !s.allin[j]) return j; } return -1; }
export const ai = s => (s.fin || s.luot < 0 ? [] : [s.luot]);
export function hanhDong(s, g) {
  if (s.fin || s.luot !== g) return [];
  const r = ['bo', 'theo'];
  if (s.diem[g] > s.cuocMax - s.cuoc[g]) r.push('to');
  r.push('allin');
  return r;
}
export const canTheo = (s, g) => Math.min(s.diem[g], s.cuocMax - s.cuoc[g]);
export const toToiThieu = (s, g) => Math.min(s.cuoc[g] + s.diem[g], s.cuocMax + s.toThem);   // mức cược tối thiểu khi tố (tổng của vòng)
export const noi = s => s.tong.reduce((a, b) => a + b, 0);
export function choi(s0, g, a) {
  const s = sao(s0);
  if (s.fin) throw new Error('Ván đã hết');
  if (g !== s.luot) throw new Error('Chưa đến lượt');
  if (a.t === 'bo') { s.bo[g] = true; s.log.push({ g, txt: 'bỏ bài' }); }
  else if (a.t === 'theo') {
    const c = canTheo(s, g); datCuoc(s, g, c);
    s.log.push({ g, txt: c ? (s.allin[g] ? 'theo ' + c + ' (tất tay)' : 'theo ' + c) : 'xem' });
  } else if (a.t === 'to' || a.t === 'allin') {
    let muc = a.t === 'allin' ? s.cuoc[g] + s.diem[g] : Math.round(a.muc);
    muc = Math.min(muc, s.cuoc[g] + s.diem[g]);
    if (muc <= s.cuocMax) { if (a.t === 'to') throw new Error('Phải tố cao hơn ' + s.cuocMax); }
    if (a.t === 'to' && muc < toToiThieu(s, g)) throw new Error('Tố ít nhất lên ' + toToiThieu(s, g));
    const them = muc - s.cuocMax;
    datCuoc(s, g, muc - s.cuoc[g]);
    if (them > 0) {
      if (them >= s.toThem) { s.toThem = them; s.daNoi = s.daNoi.map(() => false); }   // tố đủ : mọi người phải nói lại
      else for (let i = 0; i < s.n; i++) if (s.cuoc[i] < muc) s.daNoi[i] = false;
      s.cuocMax = muc;
    }
    s.log.push({ g, txt: s.allin[g] ? 'tất tay ' + s.cuoc[g] : 'tố lên ' + muc });
  } else throw new Error('?');
  s.daNoi[g] = true;
  // còn một người : người đó ăn hết
  if (conBai(s).length === 1) { ketThuc(s); return s; }
  // vòng cược xong chưa
  const chua = conNoi(s).filter(i => !s.daNoi[i] || s.cuoc[i] < s.cuocMax);
  if (!chua.length) { chiaTiep(s); return s; }
  s.luot = sauCo(s, g);
  return s;
}
function chiaTiep(s) {
  for (;;) {
    s.cuoc = Array(s.n).fill(0); s.cuocMax = 0; s.toThem = MU_LON; s.daNoi = Array(s.n).fill(false);
    if (s.vong === 'river') { ketThuc(s); return; }
    if (s.vong === 'preflop') { s.ban.push(s.noc.pop(), s.noc.pop(), s.noc.pop()); s.vong = 'flop'; }
    else if (s.vong === 'flop') { s.ban.push(s.noc.pop()); s.vong = 'turn'; }
    else { s.ban.push(s.noc.pop()); s.vong = 'river'; }
    s.log.push({ g: -1, txt: { flop: 'lật 3 lá', turn: 'lật lá thứ tư', river: 'lật lá cuối' }[s.vong], la: s.ban.slice(-(s.vong === 'flop' ? 3 : 1)) });
    // ít hơn hai người còn nói được : lật tiếp đến hết
    if (conNoi(s).length >= 2) { s.luot = sauCo(s, s.nut); return; }
  }
}
function ketThuc(s) {
  const con = conBai(s), loi = Array(s.n).fill(0);
  const dg = {};
  if (con.length > 1) for (const i of con) { dg[i] = danhGia(s.tay[i].concat(s.ban)); s.mo[i] = TEN_BO[loai(dg[i])]; }
  // chia nồi (kể cả nồi phụ khi có người tất tay)
  const muc = [...new Set(con.map(i => s.tong[i]))].sort((a, b) => a - b);
  let truoc = 0;
  for (const m of muc) {
    let phan = 0; for (let i = 0; i < s.n; i++) phan += Math.max(0, Math.min(s.tong[i], m) - truoc);
    const duoc = con.filter(i => s.tong[i] >= m);
    if (!phan || !duoc.length) { truoc = m; continue; }
    let best = -1, thang = [];
    for (const i of duoc) { const d = con.length > 1 ? dg[i] : 0; if (d > best) { best = d; thang = [i]; } else if (d === best) thang.push(i); }
    const moi = Math.floor(phan / thang.length);
    thang.forEach((i, k) => { loi[i] += moi + (k === 0 ? phan - moi * thang.length : 0); });
    truoc = m;
  }
  // phần cược dư (người bỏ bài cược nhiều hơn mọi người còn lại) : trả cho người thắng nồi chính
  const tongNoi = s.tong.reduce((a, b) => a + b, 0), daChia = loi.reduce((a, b) => a + b, 0);
  if (tongNoi > daChia) { const k = loi.indexOf(Math.max(...loi)); loi[k] += tongNoi - daChia; }
  for (let i = 0; i < s.n; i++) s.diem[i] += loi[i];
  const thang = [...Array(s.n).keys()].filter(i => loi[i] > 0);
  for (const i of thang) s.log.push({ g: i, txt: 'ăn ' + loi[i] + ' điểm' + (s.mo[i] ? ' (' + s.mo[i] + ')' : '') });
  s.fin = { thang, loi, hang: [...Array(s.n).keys()].sort((a, b) => (loi[b] - s.tong[b]) - (loi[a] - s.tong[a])), lai: loi.map((x, i) => x - s.tong[i]), mo: s.mo };
  s.luot = -1; s.vong = 'xong';
}

// ---------- máy chơi ----------
// khả năng thắng (Monte Carlo) của 2 lá tẩy với các lá chung, đấu nhiều đối thủ
export function khaNang(tay, ban, soDoi, lan = 250, r = Math.random) {
  const biet = new Set(tay.concat(ban)), bo = boBai().filter(c => !biet.has(c));
  let thang = 0;
  for (let k = 0; k < lan; k++) {
    // rút ngẫu nhiên không lặp
    const a = bo.slice(), lay = () => a.splice(Math.floor(r() * a.length), 1)[0];
    const b = ban.slice(); while (b.length < 5) b.push(lay());
    const toi = danhGia(tay.concat(b));
    let tot = 1, hoa = 0;
    for (let o = 0; o < soDoi; o++) { const d = danhGia([lay(), lay()].concat(b)); if (d > toi) { tot = 0; break; } if (d === toi) hoa++; }
    if (tot) thang += 1 / (1 + hoa);
  }
  return thang / lan;
}
export function may(s, g, r = Math.random) {
  const soDoi = conBai(s).length - 1;
  const e = khaNang(s.tay[g], s.ban, soDoi, s.ban.length ? 300 : 180, r);
  const c = canTheo(s, g), pot = noi(s), coThe = s.diem[g];
  const nguong = c ? c / (pot + c) : 0;
  const manh = e > 0.5 + 0.2 / soDoi + (s.vong === 'preflop' ? 0.05 : 0);
  if (manh && coThe > c && r() < 0.75) {
    const muc = Math.max(toToiThieu(s, g), s.cuocMax + Math.round((pot * (0.5 + r() * 0.5)) / 10) * 10);
    if (muc >= s.cuoc[g] + coThe) return { t: 'allin' };
    return { t: 'to', muc };
  }
  if (!c) return r() < 0.06 && coThe > MU_LON * 2 ? { t: 'to', muc: toToiThieu(s, g) } : { t: 'theo' };   // thỉnh thoảng « tố bịp »
  if (e >= nguong + 0.03 || (c <= MU_LON && e > 0.2)) return { t: 'theo' };
  return { t: 'bo' };
}

export const TEN = 'Poker (Texas Hold\'em)';
export const AIDE = 'Chơi bằng điểm, không có tiền thật : mỗi người 1000 điểm, mù nhỏ 10 / mù lớn 20. Mỗi người 2 lá tẩy, 5 lá chung lật dần (3, 1, 1). Mỗi vòng : bỏ bài, theo / xem, tố thêm hoặc tất tay. Lấy 5 lá đẹp nhất trong 7 lá : thùng phá sảnh > tứ quý > cù lũ > thùng > sảnh > sám > hai đôi > một đôi > mậu thầu.';
export default { id: 'poker', nom: TEN, min: 2, max: 4, aide: AIDE, moi, choi, may, ai, hanhDong, danhGia, canTheo, toToiThieu, noi, TEN_BO, loai };
