// Phỏm (tá lả), 2–4 người. Chia mỗi người 9 lá, người đi đầu 10 lá ; còn lại làm nọc.
// Phỏm : ≥ 3 lá cùng số (bộ) hoặc ≥ 3 lá liền nhau cùng chất (dây ; A đứng đầu : A-2-3, không vòng K-A).
// Đến lượt : bốc một lá ở nọc hoặc « ăn » lá người trước vừa đánh (lá đó phải thành phỏm với bài trên tay), rồi đánh ra một lá.
// Lá đã ăn không được đánh đi, mỗi phỏm chỉ chứa một lá ăn. Đến lượt thứ tư (sau khi bốc / ăn) thì hạ phỏm, gửi lá vào phỏm người đã hạ, rồi đánh lá cuối.
// Điểm = tổng các lá rác còn lại (A = 1, J = 11, Q = 12, K = 13) ; ít điểm nhất là nhất. Không có phỏm nào = móm (bét).
// Ù : sau khi bốc / ăn mà mọi lá (trừ tối đa một lá) nằm trong phỏm → thắng ngay.
import { gia, chat, ten, boBai, tron, rut, rng, sao, toHop } from './cartes.js';

export const diem = c => gia(c);
const sx = a => a.slice().sort((x, y) => gia(x) - gia(y) || chat(x) - chat(y));
export function laPhom(las) {
  if (las.length < 3) return false;
  const a = sx(las);
  if (a.every(c => gia(c) === gia(a[0]))) return true;
  return a.every(c => chat(c) === chat(a[0])) && a.every((c, i) => !i || gia(c) === gia(a[i - 1]) + 1);
}
// mọi phỏm có thể lập từ các lá này
export function cacPhom(tay) {
  const r = [];
  const theoSo = {}; for (const c of tay) (theoSo[gia(c)] ||= []).push(c);
  for (const g of Object.values(theoSo)) { if (g.length >= 3) { for (const t of toHop(g, 3)) r.push(t); if (g.length === 4) r.push(g.slice()); } }
  for (let s = 0; s < 4; s++) {
    const co = new Map(); for (const c of tay) if (chat(c) === s) co.set(gia(c), c);
    for (let d = 1; d <= 11; d++) {
      if (!co.has(d)) continue;
      const day = [co.get(d)];
      for (let v = d + 1; v <= 13 && co.has(v); v++) { day.push(co.get(v)); if (day.length >= 3) r.push(day.slice()); }
    }
  }
  return r;
}
// cách xếp phỏm tốt nhất : các lá batBuoc (đã ăn) phải nằm trong phỏm, mỗi phỏm ≤ 1 lá ăn ; ít điểm rác nhất (rồi nhiều lá trong phỏm nhất)
// trả về { phom: [[…]], rac: […], diem } hoặc null nếu không xếp được các lá batBuoc
export function xepPhom(tay, batBuoc = []) {
  const ps = cacPhom(tay).filter(p => p.filter(c => batBuoc.includes(c)).length <= 1);
  let best = null;
  const dung = new Set(), chon = [];
  const tong = tay.reduce((s, c) => s + diem(c), 0);
  (function f(i, diemPhom) {
    // mọi lá ăn đã có phỏm chưa
    if (batBuoc.every(c => dung.has(c))) {
      const d = tong - diemPhom, n = dung.size;
      if (!best || d < best.diem || (d === best.diem && n > best.n)) best = { phom: chon.map(p => p.slice()), diem: d, n };
    }
    for (let j = i; j < ps.length; j++) {
      const p = ps[j]; if (p.some(c => dung.has(c))) continue;
      chon.push(p); p.forEach(c => dung.add(c));
      f(j + 1, diemPhom + p.reduce((s, c) => s + diem(c), 0));
      chon.pop(); p.forEach(c => dung.delete(c));
    }
  })(0, 0);
  if (!best) return null;
  const trong = new Set(best.phom.flat());
  return { phom: best.phom.map(sx), rac: sx(tay.filter(c => !trong.has(c))), diem: best.diem };
}

export function moi(n, opts = {}, seed) {
  const r = rng(seed), bo = tron(boBai(), r);
  const dau = (opts.nhatTruoc ?? r.int(n)) % n;
  const tay = [];
  for (let i = 0; i < n; i++) tay.push(sx(bo.splice(0, 9)));
  tay[dau].push(bo.shift()); tay[dau] = sx(tay[dau]);
  const s = { game: 'phom', n, tay, noc: bo, rac: tay.map(() => []), an: tay.map(() => []), phom: tay.map(() => null), thuTuHa: [], soDanh: Array(n).fill(0),
    bian: Array(n).fill(0), chot: [], dau, luot: dau, pha: 'danh', laCho: null, log: [], fin: null };
  return s;
}
export const ai = s => (s.fin ? [] : [s.luot]);
export function hanhDong(s, g) {
  if (s.fin || s.luot !== g) return [];
  if (s.pha === 'boc') { const r = ['boc']; if (anDuoc(s, g)) r.push('an'); return r; }
  if (s.pha === 'ha') return ['ha'];
  const r = ['danh']; if (uDuoc(s, g)) r.push('u'); return r;
}
export function anDuoc(s, g) {
  if (s.pha !== 'boc' || !s.laCho || s.laCho.g === g) return false;
  return !!xepPhomAn(s.tay[g].concat(s.laCho.c), s.an[g].concat(s.laCho.c));
}
// xếp được các lá ăn vào phỏm không (chỉ cần một cách)
function xepPhomAn(tay, an) {
  if (!an.length) return true;
  const ps = cacPhom(tay).filter(p => p.filter(c => an.includes(c)).length === 1);
  const dung = new Set();
  return (function f(k) {
    if (k === an.length) return true;
    for (const p of ps) if (p.includes(an[k]) && !p.some(c => dung.has(c))) { p.forEach(c => dung.add(c)); if (f(k + 1)) return true; p.forEach(c => dung.delete(c)); }
    return false;
  })(0);
}
export function uDuoc(s, g) {
  if (s.pha !== 'danh' || s.phom[g]) return false;
  const x = xepPhom(s.tay[g], s.an[g]);
  return !!x && x.rac.length <= 1;
}
export function kiemTraDanh(s, g, c) {
  if (s.pha !== 'danh') return 'Chưa đến lúc đánh';
  if (!s.tay[g].includes(c)) return 'Không có lá này';
  if (s.an[g].includes(c)) return 'Không được đánh lá đã ăn';
  if (!s.phom[g] && !xepPhomAn(rut(s.tay[g], [c]), s.an[g])) return 'Đánh lá này thì phỏm có lá đã ăn bị vỡ';
  return null;
}
function tiep(s, g) {
  // mọi người đã đánh đủ 4 lá : hết ván
  if (s.soDanh.every(x => x >= 4)) { ketThuc(s); return; }
  s.luot = (g + 1) % s.n; s.pha = 'boc';
}
export function choi(s0, g, a) {
  const s = sao(s0);
  if (s.fin) throw new Error('Ván đã hết');
  if (g !== s.luot) throw new Error('Chưa đến lượt');
  if (a.t === 'boc') {
    if (s.pha !== 'boc') throw new Error('Chưa đến lúc bốc');
    if (!s.noc.length) throw new Error('Hết nọc');
    const c = s.noc.shift(); s.tay[g] = sx(s.tay[g].concat(c));
    s.log.push({ g, txt: 'bốc' }); s.vuaBoc = { g, c };
    s.pha = s.soDanh[g] === 3 ? 'ha' : 'danh';
    return s;
  }
  if (a.t === 'an') {
    if (!anDuoc(s, g)) throw new Error('Lá này không ăn được');
    const { c, g: tu } = s.laCho;
    s.rac[tu] = s.rac[tu].filter(x => x !== c);
    s.tay[g] = sx(s.tay[g].concat(c)); s.an[g].push(c);
    s.bian[tu]++; const chot = s.soDanh[tu] === 4;
    if (chot) s.chot.push(tu);
    s.log.push({ g, txt: (chot ? 'ăn chốt ' : 'ăn ') + ten(c), la: [c] }); s.laCho = null; s.vuaBoc = { g, c };
    s.pha = s.soDanh[g] === 3 ? 'ha' : 'danh';
    return s;
  }
  if (a.t === 'u') {
    if (!uDuoc(s, g)) throw new Error('Chưa ù được');
    const x = xepPhom(s.tay[g], s.an[g]);
    s.phom[g] = x.phom; s.log.push({ g, txt: 'Ù !' });
    ketThuc(s, g); return s;
  }
  if (a.t === 'ha') {
    if (s.pha !== 'ha') throw new Error('Chưa đến lúc hạ');
    let x = xepPhom(s.tay[g], s.an[g]);
    if (x && x.rac.length === 0) { s.phom[g] = x.phom; s.log.push({ g, txt: 'Ù !' }); ketThuc(s, g); return s; }
    // nếu người chơi tự chọn cách hạ (a.phom) thì kiểm tra
    if (a.phom) {
      const dung = a.phom.flat();
      if (!a.phom.every(laPhom) || new Set(dung).size !== dung.length || !dung.every(c => s.tay[g].includes(c)) || !s.an[g].every(c => dung.includes(c)) || a.phom.some(p => p.filter(c => s.an[g].includes(c)).length > 1)) throw new Error('Cách hạ không hợp lệ');
      x = { phom: a.phom.map(sx), rac: sx(s.tay[g].filter(c => !dung.includes(c))) };
    }
    s.phom[g] = x.phom; s.thuTuHa.push(g);
    s.tay[g] = x.rac;
    s.log.push({ g, txt: x.phom.length ? 'hạ ' + x.phom.length + ' phỏm' : 'móm (không có phỏm)', la: x.phom.flat() });
    // gửi bài vào phỏm của những người đã hạ (giữ lại ít nhất một lá để đánh)
    if (x.phom.length) guiTuDong(s, g);
    s.pha = 'danh';
    if (!s.tay[g].length) { s.log.push({ g, txt: 'Ù !' }); ketThuc(s, g); }
    return s;
  }
  if (a.t === 'danh') {
    const loi = kiemTraDanh(s, g, a.c); if (loi) throw new Error(loi);
    if (!s.phom[g] && s.soDanh[g] === 3) throw new Error('Phải hạ trước');
    s.tay[g] = rut(s.tay[g], [a.c]); s.rac[g].push(a.c); s.laCho = { g, c: a.c }; s.soDanh[g]++; s.vuaBoc = null;
    s.log.push({ g, txt: 'đánh ' + ten(a.c), la: [a.c] });
    tiep(s, g); return s;
  }
  throw new Error('?');
}
function guiTuDong(s, g) {
  let gui = true;
  while (gui && s.tay[g].length > 1) {
    gui = false;
    const theo = s.tay[g].slice().sort((a, b) => diem(b) - diem(a));
    for (const c of theo) {
      for (const j of s.thuTuHa) {
        const ps = s.phom[j]; if (!ps) continue;
        const k = ps.findIndex(p => laPhom(p.concat(c)));
        if (k >= 0) {
          ps[k] = sx(ps[k].concat(c)); s.tay[g] = rut(s.tay[g], [c]);
          s.log.push({ g, txt: 'gửi ' + ten(c) + (j === g ? '' : ' cho người khác'), la: [c], gui: j }); gui = true; break;
        }
      }
      if (gui) break;
    }
  }
}
function ketThuc(s, u = -1) {
  const n = s.n, d = s.tay.map(t => t.reduce((x, c) => x + diem(c), 0));
  let hang;
  if (u >= 0) hang = [u].concat([...Array(n).keys()].filter(i => i !== u).sort((a, b) => d[a] - d[b]));
  else {
    const mom = i => !s.phom[i] || !s.phom[i].length;
    const ha = s.thuTuHa;
    hang = [...Array(n).keys()].sort((a, b) => (mom(a) - mom(b)) || (d[a] - d[b]) || (ha.indexOf(a) - ha.indexOf(b)));
  }
  s.fin = { hang, diem: d, u, mom: [...Array(n).keys()].filter(i => u < 0 && (!s.phom[i] || !s.phom[i].length)), bian: s.bian.slice(), chot: s.chot.slice() };
  s.luot = -1; s.pha = 'xong';
}

// ---------- máy chơi ----------
// độ « có ích » của một lá trong tay : trong phỏm, hoặc có cạ (đôi cùng số, lá cùng chất cách 1–2)
function ich(tay, c, an) {
  if (an.includes(c)) return 1000;
  let v = 0;
  for (const x of tay) {
    if (x === c) continue;
    if (gia(x) === gia(c)) v += 3;
    else if (chat(x) === chat(c) && Math.abs(gia(x) - gia(c)) <= 2) v += Math.abs(gia(x) - gia(c)) === 1 ? 3 : 2;
  }
  return v;
}
export function may(s, g, r = Math.random) {
  if (s.pha === 'boc') return anDuoc(s, g) ? { t: 'an' } : { t: 'boc' };
  if (s.pha === 'ha') return { t: 'ha' };
  if (uDuoc(s, g)) return { t: 'u' };
  const tay = s.tay[g];
  let ung = tay.filter(c => !kiemTraDanh(s, g, c));
  if (!ung.length) ung = tay.filter(c => !s.an[g].includes(c));
  // giữ các lá đang nằm trong phỏm ; trong rác : bỏ lá ít ích, điểm cao
  const x = s.phom[g] ? null : xepPhom(tay, s.an[g]);
  const trongPhom = new Set(x ? x.phom.flat() : []);
  const ngoai = ung.filter(c => !trongPhom.has(c));
  const ds = (ngoai.length ? ngoai : ung).map(c => ({ c, v: ich(tay, c, s.an[g]) * 4 - diem(c) + r() }));
  ds.sort((a, b) => a.v - b.v);
  return { t: 'danh', c: ds[0].c };
}

export const TEN = 'Phỏm (tá lả)';
export const AIDE = 'Mỗi người 9 lá, người đi đầu 10 lá. Phỏm = 3 lá trở lên cùng số, hoặc 3 lá trở lên liền nhau cùng chất (A-2-3 được, K-A không). Đến lượt : bốc ở nọc hoặc ăn lá người trước vừa đánh nếu lá đó thành phỏm với bài mình, rồi đánh một lá. Lượt thứ tư thì hạ phỏm, gửi lá vào phỏm người đã hạ, đánh lá cuối. Ít điểm rác nhất là nhất (A = 1 … K = 13) ; không có phỏm = móm. Mọi lá thành phỏm = Ù, thắng ngay.';
export default { id: 'phom', nom: TEN, min: 2, max: 4, aide: AIDE, moi, choi, may, ai, hanhDong, xepPhom, anDuoc, uDuoc, kiemTraDanh, laPhom };
