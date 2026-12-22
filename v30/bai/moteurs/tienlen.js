// Tiến lên miền Nam (2–4 người, mỗi người 13 lá).
// Thứ tự : 3 < 4 < … < K < A < 2 ; chất : ♠ < ♣ < ♦ < ♥. Bộ : lẻ, đôi, sám (ba), tứ quý, sảnh (≥ 3 lá liền, không có 2), đôi thông (≥ 3 đôi liền, không có 2).
// Chặt : 3 đôi thông chặt một heo (2) ; tứ quý chặt heo, đôi heo, 3 đôi thông ; 4 đôi thông chặt heo, đôi heo, tứ quý, 3 đôi thông. Chặt chồng được.
// Vòng : bỏ lượt là nghỉ đến hết vòng. Ván đầu : ai có 3♠ đi trước, phải đánh có 3♠. Ván sau : người nhất ván trước đi trước.
// Tới trắng (thắng ngay khi chia) : tứ quý 2, sảnh rồng (3 → A), 5 đôi thông, 6 đôi.
// Hết bài : người đi hết trước nhất, rồi nhì, ba ; người còn lại bét. Cóng : chưa đánh được lá nào khi có người về nhất.
import { gia, chat, ten, boBai, tron, rut, rng, sao } from './cartes.js';

export const hang = c => { const v = gia(c); return v === 1 ? 11 : v === 2 ? 12 : v - 3; };   // 0 (3) … 11 (A), 12 (2)
export const suc = c => hang(c) * 4 + chat(c);   // sức mạnh của một lá : 0 = 3♠, 51 = 2♥
const sx = a => a.slice().sort((x, y) => suc(x) - suc(y));
const TEN_HANG = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];

// nhận ra bộ bài : { loai, n, dinh (sức lá cao nhất), cao (hàng cao nhất) } hoặc null
export function boCua(las) {
  if (!las.length) return null;
  const a = sx(las), n = a.length, h = a.map(hang), dinh = suc(a[n - 1]);
  const cungHang = h.every(x => x === h[0]);
  if (n === 1) return { loai: 'le', n, dinh, cao: h[0] };
  if (cungHang) return { loai: ['', '', 'doi', 'sam', 'tuquy'][n], n, dinh, cao: h[0] };
  if (n >= 3 && h[n - 1] < 12 && h.every((x, i) => i === 0 || x === h[i - 1] + 1)) return { loai: 'sanh', n, dinh, cao: h[n - 1] };
  if (n >= 6 && n % 2 === 0 && h[n - 1] < 12) {
    let ok = true;
    for (let i = 0; i < n; i += 2) { if (h[i] !== h[i + 1] || (i && h[i] !== h[i - 2] + 1)) { ok = false; break; } }
    if (ok) return { loai: 'dthong', n, dinh, cao: h[n - 1], doi: n / 2 };
  }
  return null;
}
export function tenBo(b) {
  if (!b) return '';
  const t = TEN_HANG[b.cao];
  return { le: t === '2' ? 'heo' : 'lá ' + t, doi: t === '2' ? 'đôi heo' : 'đôi ' + t, sam: 'sám ' + t, tuquy: 'tứ quý ' + t, sanh: 'sảnh ' + b.n + ' lá đến ' + t, dthong: b.doi + ' đôi thông' }[b.loai];
}
// b đè được a không ? (a : bộ đang trên bàn)
export function de(b, a) {
  if (!a) return true;
  if (!b) return false;
  if (b.loai === a.loai && b.n === a.n) return b.dinh > a.dinh;
  const heo = a.loai === 'le' && a.cao === 12, doiHeo = a.loai === 'doi' && a.cao === 12;
  if (b.loai === 'dthong' && b.doi === 3) return heo;
  if (b.loai === 'tuquy') return heo || doiHeo || (a.loai === 'dthong' && a.doi === 3);
  if (b.loai === 'dthong' && b.doi >= 4) return heo || doiHeo || a.loai === 'tuquy' || (a.loai === 'dthong' && a.doi < b.doi);
  return false;
}
const laChat = (b, a) => a && !(b.loai === a.loai && b.n === a.n);   // b « chặt » a

// tới trắng ?
export function toiTrang(tay) {
  const h = tay.map(hang), dem = Array(13).fill(0); for (const x of h) dem[x]++;
  if (dem[12] === 4) return 'tứ quý 2';
  if (dem.slice(0, 12).every(x => x >= 1)) return 'sảnh rồng';
  const doi = dem.reduce((s, x) => s + (x >= 2 ? (x === 4 ? 2 : 1) : 0), 0);
  if (doi >= 6) return '6 đôi';
  let dai = 0, max = 0; for (let i = 0; i < 12; i++) { dai = dem[i] >= 2 ? dai + 1 : 0; max = Math.max(max, dai); }
  if (max >= 5) return '5 đôi thông';
  return null;
}

export function moi(n, opts = {}, seed) {
  const r = rng(seed), bo = tron(boBai(), r);
  const s = { game: 'tienlen', n, tay: [], ban: null, banLa: [], nguoiBan: -1, bo: Array(n).fill(false), xong: [], luot: 0, dau: opts.nhatTruoc == null, laDau: -1, daDanh: Array(n).fill(false), log: [], fin: null, so: 0 };
  for (let i = 0; i < n; i++) s.tay.push(sx(bo.slice(i * 13, i * 13 + 13)));
  // tới trắng
  for (let i = 0; i < n; i++) {
    const t = toiTrang(s.tay[i]);
    if (t) { s.log.push({ g: i, txt: 'tới trắng : ' + t }); ketThuc(s, [i], 'Tới trắng (' + t + ')'); return s; }
  }
  if (s.dau) {   // ván đầu : ai có 3♠ (ít người thì : lá nhỏ nhất được chia) đi trước, phải đánh có lá đó
    s.luot = s.tay.reduce((b, t, i) => (suc(t[0]) < suc(s.tay[b][0]) ? i : b), 0);
    s.laDau = s.tay[s.luot][0];
  } else s.luot = opts.nhatTruoc % n;
  return s;
}
const conLai = s => [...Array(s.n).keys()].filter(i => !s.xong.includes(i));
function ketThuc(s, nhat, ly) {
  const hangs = nhat.concat(s.xong.filter(x => !nhat.includes(x)));
  for (const i of conLai(s)) if (!hangs.includes(i)) hangs.push(i);
  // phạt (để hiện) : cóng, thối heo, thối tứ quý của người còn bài
  const phat = [];
  for (const i of [...Array(s.n).keys()]) {
    if (hangs[0] === i) continue;
    const t = s.tay[i]; if (!t.length) continue;
    if (!s.daDanh[i]) phat.push({ g: i, txt: 'cóng' });
    const heo = t.filter(c => hang(c) === 12).length; if (heo) phat.push({ g: i, txt: 'thối ' + heo + ' heo' });
    const dem = {}; for (const c of t) dem[hang(c)] = (dem[hang(c)] || 0) + 1;
    for (const k in dem) if (dem[k] === 4 && +k !== 12) phat.push({ g: i, txt: 'thối tứ quý' });
  }
  const DIEM = { 2: [1, -1], 3: [2, 0, -2], 4: [3, 1, -1, -3] }[s.n];
  s.fin = { hang: hangs, diem: hangs.map((_, k) => DIEM[k]), ly: ly || '', phat };
  s.luot = -1;
}
// ai được đi lúc này
export const ai = s => (s.fin ? [] : [s.luot]);
export function hanhDong(s, g) {
  if (s.fin || s.luot !== g) return [];
  return s.ban ? ['danh', 'bo'] : ['danh'];
}
function nguoiSau(s, g, boQua = true) {
  for (let k = 1; k <= s.n; k++) { const j = (g + k) % s.n; if (s.xong.includes(j)) continue; if (boQua && s.bo[j]) continue; return j; }
  return -1;
}
// kiểm tra một lần đánh (để giao diện báo lỗi trước khi gửi)
export function kiemTra(s, g, las) {
  const b = boCua(las);
  if (!b) return 'Các lá này không thành bộ';
  if (s.dau && !s.so && !las.includes(s.laDau)) return 'Ván đầu: phải đánh có lá ' + ten(s.laDau);
  if (s.ban && !de(b, s.ban)) return s.ban.loai === b.loai ? 'Phải đánh lớn hơn ' + tenBo(s.ban) : 'Phải đánh cùng kiểu (' + tenBo(s.ban) + ') và lớn hơn';
  return null;
}
export function choi(s0, g, a) {
  const s = sao(s0);
  if (s.fin) throw new Error('Ván đã hết');
  if (g !== s.luot) throw new Error('Chưa đến lượt');
  if (a.t === 'bo') {
    if (!s.ban) throw new Error('Đang cầm cái, phải đánh');
    s.bo[g] = true; s.log.push({ g, txt: 'bỏ lượt' });
    const k = nguoiSau(s, g);
    // còn mỗi người vừa đánh (hoặc người vừa đánh đã về) : vòng mới
    if (k === -1 || k === s.nguoiBan) vongMoi(s);
    else s.luot = k;
    return s;
  }
  if (a.t !== 'danh') throw new Error('?');
  const loi = kiemTra(s, g, a.la); if (loi) throw new Error(loi);
  const b = boCua(a.la);
  const chatDuoc = laChat(b, s.ban);
  s.tay[g] = rut(s.tay[g], a.la);
  s.log.push({ g, txt: (chatDuoc ? 'chặt bằng ' : '') + tenBo(b), la: sx(a.la) });
  s.ban = b; s.banLa = sx(a.la); s.nguoiBan = g; s.daDanh[g] = true; s.so++;
  if (!s.tay[g].length) {
    s.xong.push(g); s.log.push({ g, txt: ['về nhất', 'về nhì', 'về ba'][s.xong.length - 1] || 'hết bài' });
    if (s.xong.length === 1 && s.n > 2) {   // cóng : ai chưa đánh lá nào thì thua luôn
      const cong = conLai(s).filter(i => !s.daDanh[i]);
      if (cong.length) { for (const i of cong) s.log.push({ g: i, txt: 'bị cóng' }); }
    }
    if (conLai(s).length <= 1) { ketThuc(s, [s.xong[0]]); return s; }
  }
  const k = nguoiSau(s, g);
  if (k === -1 || k === g) vongMoi(s); else s.luot = k;
  return s;
}
function vongMoi(s) {
  // người đánh cuối cùng đi tiếp ; nếu người đó đã về thì người kế tiếp « hưởng sái »
  let g = s.nguoiBan;
  if (s.xong.includes(g)) g = nguoiSau(s, g, false);
  s.ban = null; s.banLa = []; s.bo = Array(s.n).fill(false); s.luot = g;
  s.log.push({ g, txt: 'vòng mới' });
}

// ---------- tìm các bộ trong tay ----------
export function cacBo(tay) {
  const a = sx(tay), theoHang = Array.from({ length: 13 }, () => []);
  for (const c of a) theoHang[hang(c)].push(c);
  const r = [];
  for (const c of a) r.push([c]);
  for (const g of theoHang) {
    for (let k = 2; k <= g.length; k++) {
      // giữ vài cách chọn : lá nhỏ nhất và lá lớn nhất của nhóm
      if (k === 2) { for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) r.push([g[i], g[j]]); }
      else if (k === 3) { if (g.length === 3) r.push(g.slice()); else for (let x = 0; x < 4; x++) r.push(g.filter((_, i) => i !== x)); }
      else r.push(g.slice());
    }
  }
  // sảnh : mọi đoạn liền, chọn lá nhỏ nhất ở mỗi hàng trừ lá cuối (thử cả các lá cuối khác nhau)
  for (let d = 0; d < 12; d++) {
    if (!theoHang[d].length) continue;
    const seq = [];
    for (let h = d; h < 12 && theoHang[h].length; h++) {
      seq.push(h);
      if (seq.length >= 3) for (const top of theoHang[h]) r.push(seq.slice(0, -1).map(x => theoHang[x][0]).concat(top));
    }
  }
  // đôi thông
  for (let d = 0; d < 12; d++) {
    const seq = [];
    for (let h = d; h < 12 && theoHang[h].length >= 2; h++) {
      seq.push(h);
      if (seq.length >= 3) { const g = theoHang[h]; r.push(seq.slice(0, -1).flatMap(x => theoHang[x].slice(0, 2)).concat([g[g.length - 2], g[g.length - 1]])); }
    }
  }
  return r;
}

// ---------- máy chơi ----------
// giá trị giữ lại của một lá (lá to, heo, bộ mạnh thì tiếc)
function tiec(b) { return b.loai === 'tuquy' || (b.loai === 'dthong') ? 40 + b.cao : b.cao >= 11 ? 20 + b.cao : b.cao; }
export function may(s, g, r = Math.random) {
  const tay = s.tay[g];
  let bos = cacBo(tay).map(la => ({ la, b: boCua(la) })).filter(x => x.b && !kiemTra(s, g, x.la));
  if (!bos.length) return { t: 'bo' };
  const ganHet = conLai(s).some(i => i !== g && s.tay[i].length <= 3);
  // đánh hết được luôn ?
  const het = bos.find(x => x.la.length === tay.length); if (het) return { t: 'danh', la: het.la };
  if (!s.ban) {
    // cầm cái : đánh bộ có lá nhỏ nhất, ưu tiên bộ dài (sảnh, đôi) để xả nhiều lá rác
    const nho = sx(tay)[0];
    const coNho = bos.filter(x => x.la.includes(nho) && x.b.loai !== 'tuquy' && x.b.loai !== 'dthong');
    const tot = (coNho.length ? coNho : bos).map(x => ({ ...x, d: x.la.length * 3 - tiec(x.b) * 0.5 - (x.b.cao >= 11 ? 15 : 0) }));
    tot.sort((p, q) => q.d - p.d);
    return { t: 'danh', la: tot[0].la };
  }
  // theo : bộ nhỏ nhất đè được ; không phá heo / bộ mạnh nếu chưa cần
  bos.sort((p, q) => (laChat(p.b, s.ban) - laChat(q.b, s.ban)) || (p.b.dinh - q.b.dinh));
  const x = bos[0];
  const quy = x.b.cao >= 11 || x.b.loai === 'tuquy' || x.b.loai === 'dthong';
  if (quy && !ganHet && tay.length > 5 && r() < 0.65) return { t: 'bo' };
  return { t: 'danh', la: x.la };
}

export const TEN = 'Tiến lên miền Nam';
export const AIDE = 'Mỗi người 13 lá. 3 bé nhất, 2 (heo) lớn nhất ; chất ♠ < ♣ < ♦ < ♥. Đánh lẻ, đôi, sám, sảnh (≥3 lá liền, không có 2), đôi thông, tứ quý ; người sau đánh cùng kiểu và lớn hơn, hoặc bỏ lượt (bỏ là nghỉ đến hết vòng). 3 đôi thông chặt heo ; tứ quý chặt heo, đôi heo, 3 đôi thông ; 4 đôi thông chặt cả tứ quý. Ai hết bài trước về nhất. Ván đầu ai có 3♠ đi trước.';
export default { id: 'tienlen', nom: TEN, min: 2, max: 4, aide: AIDE, moi, choi, may, ai, hanhDong, kiemTra, boCua, tenBo };
