// Tấn (2–4 người) : bài « đánh – đỡ » kiểu Durak, 52 lá, mỗi người 8 lá.
// Lật một lá làm chủ (chất chủ), lá đó nằm dưới cùng nọc, ai bốc cuối thì được. 2 < 3 < … < K < A.
// Người đánh ra một hoặc nhiều lá cùng số ; người kế tiếp (bị đánh) phải đỡ từng lá bằng lá cùng chất lớn hơn, hoặc bằng chủ (lá chủ thì phải chủ lớn hơn).
// Đỡ hết : những người khác (lần lượt) được đánh thêm lá cùng số với các lá trên bàn, tối đa 8 lá đánh mỗi lượt và không quá số bài người đỡ đang cầm.
// Không đỡ được thì ôm cả bàn (người khác vẫn được đưa thêm trước khi ôm). Đỡ trót lọt : bài trên bàn bỏ đi, người đỡ được đánh tiếp ; ôm : mất lượt đánh.
// Sau mỗi lượt, ai thiếu thì bốc cho đủ 8 lá (người đánh trước, người đỡ sau cùng). Đổi 2 chủ : ai có lá 2 chất chủ được đổi lấy lá chủ đang lật.
// Hết nọc, ai hết bài trước thắng trước ; người cuối cùng còn bài là thua.
import { gia, chat, ten, boBai, tron, rut, rng, sao, CHAT, TEN_CHAT } from './cartes.js';

const SO = 8;
export const diem = c => (gia(c) === 1 ? 14 : gia(c));   // 2 … 14 (A)
export const soTen = c => ten(c).slice(0, -1);

export function moi(n, opts = {}, seed) {
  const r = rng(seed), bo = tron(boBai(), r);
  const tay = [];
  for (let i = 0; i < n; i++) tay.push(bo.splice(0, SO));
  const laChu = bo.shift();   // lá lật : nằm dưới cùng nọc (noc[0]), bốc sau cùng
  const noc = [laChu, ...bo];
  const s = { game: 'tan', n, tay, noc, laChu, chu: chat(laChu), cong: 0, do: 1, ban: [], pha: 'danh', hang: [], luot: 0, xong: [], gioiHan: SO, log: [], fin: null };
  for (const t of tay) sapXep(s, t);
  // người có lá chủ nhỏ nhất đánh trước (ván sau : người thắng ván trước)
  let g = opts.nhatTruoc;
  if (g == null) {
    let best = 99; g = r.int(n);
    for (let i = 0; i < n; i++) for (const c of tay[i]) if (chat(c) === s.chu && diem(c) < best) { best = diem(c); g = i; }
  }
  batDauLuot(s, g % n);
  s.log.push({ g: -1, txt: 'chủ : ' + TEN_CHAT[s.chu] + ' ' + CHAT[s.chu] + ' (lá lật ' + ten(laChu) + ')' });
  return s;
}
export function sapXep(s, t) { t.sort((a, b) => ((chat(a) === s.chu) - (chat(b) === s.chu)) || (chat(a) - chat(b)) || (diem(a) - diem(b))); return t; }
const dangChoi = (s, i) => !s.xong.includes(i);
function nguoiSau(s, g) { for (let k = 1; k <= s.n; k++) { const j = (g + k) % s.n; if (dangChoi(s, j)) return j; } return -1; }
// a đỡ (chặn) được lá d không
export function chanDuoc(s, d, a) {
  if (chat(a) === chat(d)) return diem(a) > diem(d);
  return chat(a) === s.chu && chat(d) !== s.chu;
}
const chuaDo = s => s.ban.filter(p => p.c == null).length;
const soTrenBan = s => new Set(s.ban.flatMap(p => [p.d, p.c].filter(x => x != null).map(diem)));
// những người được đánh thêm, theo thứ tự : người đánh trước, rồi lần lượt quanh bàn
function cacNguoiDanh(s) {
  const r = [];
  if (dangChoi(s, s.cong) && s.cong !== s.do) r.push(s.cong);
  for (let k = 1; k < s.n; k++) { const j = (s.do + k) % s.n; if (j !== s.cong && j !== s.do && dangChoi(s, j)) r.push(j); }
  return r.filter(j => s.tay[j].length);
}
function batDauLuot(s, g) {
  s.cong = g; s.do = nguoiSau(s, g); s.ban = []; s.pha = 'danh'; s.luot = g; s.hang = [];
  s.gioiHan = Math.min(SO, s.tay[s.do].length);
}
export const ai = s => (s.fin ? [] : [s.luot]);
export function hanhDong(s, g) {
  if (s.fin || s.luot !== g) return [];
  const r = { danh: ['danh'], do: ['chan', 'om'], them: ['danh', 'thoi'], om: ['danh', 'thoi'] }[s.pha].slice();
  if (coTheDoi2(s, g)) r.push('doi2');
  return r;
}
export function coTheDoi2(s, g) {
  return s.noc.length >= 2 && gia(s.laChu) !== 2 && s.tay[g].includes((2 - 1) * 4 + s.chu) && s.noc[0] === s.laChu;
}
export function kiemTraDanh(s, g, las) {
  if (!las.length) return 'Chọn lá để đánh';
  if (s.pha === 'danh') {
    if (!las.every(c => diem(c) === diem(las[0]))) return 'Đánh nhiều lá thì phải cùng số';
  } else {
    const co = soTrenBan(s);
    if (!las.every(c => co.has(diem(c)))) return 'Chỉ được đánh thêm lá cùng số với các lá trên bàn';
  }
  if (s.ban.length + las.length > s.gioiHan) return 'Lượt này chỉ được đánh tối đa ' + s.gioiHan + ' lá';
  const conPhaiDo = chuaDo(s) + las.length, coTay = s.tay[s.do].length - (s.pha === 'om' ? 0 : 0);
  if (s.pha !== 'om' && conPhaiDo > coTay) return 'Người đỡ chỉ còn ' + coTay + ' lá';
  return null;
}
export function choi(s0, g, a) {
  const s = sao(s0);
  if (s.fin) throw new Error('Ván đã hết');
  if (g !== s.luot) throw new Error('Chưa đến lượt');
  if (a.t === 'doi2') {
    if (!coTheDoi2(s, g)) throw new Error('Không đổi được');
    const hai = 4 + s.chu;
    s.tay[g] = rut(s.tay[g], [hai]); s.tay[g].push(s.laChu); sapXep(s, s.tay[g]);
    s.noc[0] = hai; s.log.push({ g, txt: 'đổi 2 chủ, lấy ' + ten(s.laChu) }); s.laChu = hai;
    return s;
  }
  if (a.t === 'danh') {
    if (!['danh', 'them', 'om'].includes(s.pha)) throw new Error('Đang phải đỡ');
    const loi = kiemTraDanh(s, g, a.la); if (loi) throw new Error(loi);
    s.tay[g] = rut(s.tay[g], a.la);
    for (const c of a.la) s.ban.push({ d: c, c: null, g });
    s.log.push({ g, txt: (s.pha === 'danh' ? 'đánh ' : 'đánh thêm ') + a.la.map(ten).join(' '), la: a.la });
    if (s.pha === 'om') { tiepHoi(s, g); return s; }
    s.pha = 'do'; s.luot = s.do;
    return s;
  }
  if (a.t === 'chan') {
    if (s.pha !== 'do' || g !== s.do) throw new Error('Không phải lúc đỡ');
    const p = s.ban.find(x => x.d === a.d && x.c == null);
    if (!p) throw new Error('Lá này đã được đỡ');
    if (!s.tay[g].includes(a.c)) throw new Error('Không có lá này');
    if (!chanDuoc(s, a.d, a.c)) throw new Error(ten(a.c) + ' không đỡ được ' + ten(a.d));
    s.tay[g] = rut(s.tay[g], [a.c]); p.c = a.c;
    s.log.push({ g, txt: 'đỡ ' + ten(a.d) + ' bằng ' + ten(a.c), la: [a.c] });
    if (!chuaDo(s)) {
      if (s.ban.length >= s.gioiHan || !s.tay[g].length) { ketLuot(s, false); return s; }
      s.pha = 'them'; s.hang = cacNguoiDanh(s); tiepHoi(s, null);
    }
    return s;
  }
  if (a.t === 'om') {
    if (s.pha !== 'do' || g !== s.do) throw new Error('Không phải lúc ôm');
    s.log.push({ g, txt: 'ôm bài' });
    s.pha = 'om'; s.hang = cacNguoiDanh(s); tiepHoi(s, null);
    return s;
  }
  if (a.t === 'thoi') {
    if (s.pha !== 'them' && s.pha !== 'om') throw new Error('?');
    tiepHoi(s, g);
    return s;
  }
  throw new Error('?');
}
// hỏi người tiếp theo trong hàng có đánh thêm không
function tiepHoi(s, vua) {
  if (vua != null) { const i = s.hang.indexOf(vua); if (i >= 0) s.hang.splice(i, 1); }
  // không còn chỗ để đánh thêm
  const het = s.ban.length >= s.gioiHan || (s.pha === 'them' && !s.tay[s.do].length);
  s.hang = s.hang.filter(j => s.tay[j].length && coTheThem(s, j));
  if (het || !s.hang.length) { ketLuot(s, s.pha === 'om'); return; }
  s.luot = s.hang[0];
}
function coTheThem(s, j) { const co = soTrenBan(s); return s.tay[j].some(c => co.has(diem(c))); }
function ketLuot(s, om) {
  const cacLa = s.ban.flatMap(p => [p.d, p.c].filter(x => x != null));
  if (om) { s.tay[s.do].push(...cacLa); sapXep(s, s.tay[s.do]); }
  else s.log.push({ g: s.do, txt: 'đỡ được hết' });
  // bốc cho đủ 8 : người đánh trước, những người đánh thêm, người đỡ cuối cùng
  const thuTu = [s.cong]; for (let k = 1; k < s.n; k++) { const j = (s.do + k) % s.n; if (j !== s.cong && j !== s.do) thuTu.push(j); } thuTu.push(s.do);
  for (const j of thuTu) {
    if (!dangChoi(s, j)) continue;
    while (s.tay[j].length < SO && s.noc.length) s.tay[j].push(s.noc.pop());
    sapXep(s, s.tay[j]);
  }
  const doCu = s.do;
  for (const j of thuTu) if (dangChoi(s, j) && !s.tay[j].length && !s.noc.length) { s.xong.push(j); s.log.push({ g: j, txt: 'hết bài' }); }
  s.ban = [];
  const con = [...Array(s.n).keys()].filter(i => dangChoi(s, i));
  if (con.length <= 1) {
    const hang = s.xong.slice(); if (con.length) hang.push(con[0]);
    s.fin = { hang, thua: con.length ? con[0] : -1, ly: con.length ? '' : 'Hòa' };
    s.luot = -1; s.pha = 'xong'; return;
  }
  // chống ván kéo dài mãi (bài cứ vòng qua vòng lại) : quá 80 lượt thì người cầm nhiều bài nhất thua
  s.so = (s.so || 0) + 1;
  if (s.so > 80) {
    const xep = con.slice().sort((a, b) => s.tay[a].length - s.tay[b].length);
    s.fin = { hang: s.xong.concat(xep), thua: xep[xep.length - 1], ly: 'Quá 80 lượt' }; s.luot = -1; s.pha = 'xong'; return;
  }
  let g = om ? nguoiSau(s, doCu) : doCu;
  if (!dangChoi(s, g)) g = nguoiSau(s, g);
  batDauLuot(s, g);
}

// ---------- máy chơi ----------
const gt = (s, c) => diem(c) + (chat(c) === s.chu ? 20 : 0);   // giá trị giữ lại
function laDoTot(s, tay, d, dung = new Set()) {
  let best = null;
  for (const c of tay) if (!dung.has(c) && chanDuoc(s, d, c) && (best == null || gt(s, c) < gt(s, best))) best = c;
  return best;
}
export function may(s, g, r = Math.random) {
  const tay = s.tay[g];
  if (coTheDoi2(s, g)) return { t: 'doi2' };
  if (s.pha === 'danh') {
    // hết nọc : mọi lá đều đã biết, đánh lá người đỡ không đỡ được
    if (!s.noc.length) { const k = tay.filter(c => !s.tay[s.do].some(x => chanDuoc(s, c, x))).sort((a, b) => gt(s, a) - gt(s, b))[0]; if (k != null) return { t: 'danh', la: [k] }; }
    const c = tay.slice().sort((a, b) => gt(s, a) - gt(s, b))[0];
    const cung = tay.filter(x => diem(x) === diem(c) && chat(x) !== s.chu);
    let la = cung.length > 1 && diem(c) < 11 ? cung : [c];
    la = la.slice(0, Math.min(s.gioiHan, s.tay[s.do].length));
    return { t: 'danh', la };
  }
  if (s.pha === 'do') {
    const dung = new Set(), cap = [];
    let tong = 0;
    for (const p of s.ban.filter(x => x.c == null)) {
      const c = laDoTot(s, tay, p.d, dung);
      if (c == null) return { t: 'om' };
      dung.add(c); tong += gt(s, c); cap.push({ d: p.d, c });
    }
    // phải dùng chủ to khi nọc còn nhiều : ôm cho rồi nếu bàn còn ít lá
    if (s.noc.length > 6 && tong > 30 && s.ban.length <= 2 && r() < 0.6) return { t: 'om' };
    return { t: 'chan', ...cap[0] };
  }
  // đánh thêm (hoặc đưa thêm khi người kia ôm)
  const co = soTrenBan(s);
  let ung = tay.filter(c => co.has(diem(c)) && (chat(c) !== s.chu || !s.noc.length) && (diem(c) < 11 || !s.noc.length || s.pha === 'om'));
  const cho = s.gioiHan - s.ban.length, toiDa = s.pha === 'om' ? cho : Math.min(cho, s.tay[s.do].length - chuaDo(s));
  ung = ung.slice(0, Math.max(0, toiDa));
  if (!ung.length) return { t: 'thoi' };
  return { t: 'danh', la: s.pha === 'om' ? ung : ung.slice(0, 1) };
}

export const TEN = 'Tấn';
export const AIDE = 'Mỗi người 8 lá, lật một lá làm chủ. Người đánh ra lá (hoặc nhiều lá cùng số), người kế tiếp phải đỡ bằng lá cùng chất lớn hơn hoặc bằng chủ. Đỡ hết thì người khác được đánh thêm lá cùng số với các lá trên bàn (tối đa 8 lá). Không đỡ được thì ôm cả bàn. Hết lượt, mọi người bốc cho đủ 8 lá. Hết nọc, ai hết bài trước thắng ; người cuối cùng còn bài thua. Ai có lá 2 chủ được đổi lấy lá chủ đang lật.';
export default { id: 'tan', nom: TEN, min: 2, max: 4, aide: AIDE, moi, choi, may, ai, hanhDong, kiemTraDanh, chanDuoc, coTheDoi2 };
