// Bốc phét (bài nói dối), 2–4 người, chia hết 52 lá.
// Người cầm cái úp 1–4 lá xuống và « khai » một số (vd. « ba con 7 »). Những người sau lần lượt úp tiếp 1–4 lá, khai cùng số đó (thật hay giả tùy), hoặc bỏ lượt.
// Ngay sau mỗi lần úp, ai nghi thì hô « Bốc phét ! » và lật mấy lá vừa úp : nếu có lá sai thì người nói dối ôm cả chồng, người bắt được cầm cái ;
// nếu toàn lá đúng thì người bắt ôm chồng, người vừa úp cầm cái. Không ai úp nữa (cả vòng bỏ lượt) thì chồng bài bỏ đi, người úp cuối cầm cái.
// Ai hết bài trước (mà không bị bắt) là thắng ; những người khác xếp theo số lá còn lại.
import { gia, ten, boBai, tron, rut, rng, sao, TEN_SO } from './cartes.js';

const sx = a => a.slice().sort((x, y) => gia(x) - gia(y) || (x & 3) - (y & 3));
export const tenSo = v => TEN_SO[v];
export function moi(n, opts = {}, seed) {
  const r = rng(seed), bo = tron(boBai(), r);
  const tay = Array.from({ length: n }, () => []);
  bo.forEach((c, i) => tay[i % n].push(c));
  const dau = (opts.nhatTruoc ?? r.int(n)) % n;
  return { game: 'bocphet', n, tay: tay.map(sx), chong: [], khai: null, luot: dau, pha: 'danh', nguoiCuoi: -1, cuoi: null, cho: [], lat: null, log: [], fin: null, so: 0 };
}
export function ai(s) { if (s.fin) return []; return s.pha === 'bat' ? s.cho.slice() : [s.luot]; }
export function hanhDong(s, g) {
  if (s.fin) return [];
  if (s.pha === 'bat') return s.cho.includes(g) ? ['bat', 'khong'] : [];
  if (s.luot !== g) return [];
  return s.khai == null ? ['danh'] : ['danh', 'bo'];
}
const sau = (s, g) => (g + 1) % s.n;
export function choi(s0, g, a) {
  const s = sao(s0);
  if (s.fin) throw new Error('Ván đã hết');
  if (a.t === 'het') {   // hết giờ bắt : coi như không ai bắt
    if (s.pha !== 'bat') throw new Error('?');
    dongBat(s); return s;
  }
  if (s.pha === 'bat') {
    if (!s.cho.includes(g)) throw new Error('Không phải lúc này');
    if (a.t === 'khong') { s.cho = s.cho.filter(x => x !== g); if (!s.cho.length) dongBat(s); return s; }
    if (a.t === 'bat') { lat(s, g); return s; }
    throw new Error('Đang chờ người bắt');
  }
  if (g !== s.luot) throw new Error('Chưa đến lượt');
  if (a.t === 'bo') {
    if (s.khai == null) throw new Error('Đang cầm cái, phải đánh');
    s.log.push({ g, txt: 'bỏ lượt' });
    const k = sau(s, g);
    if (k === s.nguoiCuoi) {   // cả vòng bỏ : chồng bài bỏ đi
      s.log.push({ g: k, txt: 'không ai theo, bỏ chồng ' + s.chong.reduce((x, p) => x + p.la.length, 0) + ' lá' });
      s.chong = []; s.khai = null; s.cuoi = null; s.luot = k;
    } else s.luot = k;
    return s;
  }
  if (a.t === 'danh') {
    const la = a.la || [];
    if (la.length < 1 || la.length > 4) throw new Error('Úp từ 1 đến 4 lá');
    let khai = s.khai;
    if (khai == null) { khai = a.khai; if (!(khai >= 1 && khai <= 13)) throw new Error('Chọn số để khai'); }
    s.tay[g] = rut(s.tay[g], la);
    s.khai = khai; s.chong.push({ g, la: la.slice(), khai, n: la.length });
    s.cuoi = { g, la: la.slice(), n: la.length }; s.nguoiCuoi = g; s.so++;
    s.log.push({ g, txt: 'úp ' + la.length + ' lá, khai ' + la.length + ' con ' + tenSo(khai), n: la.length });
    s.pha = 'bat'; s.cho = [...Array(s.n).keys()].filter(i => i !== g);
    s.luot = sau(s, g);
    return s;
  }
  throw new Error('?');
}
function dongBat(s) {
  s.pha = 'danh'; s.cho = [];
  const g = s.cuoi.g;
  if (!s.tay[g].length) { ketThuc(s, g); return; }
}
function lat(s, ai) {
  const { g, la } = s.cuoi, sai = la.filter(c => gia(c) !== s.khai);
  const tatCa = s.chong.flatMap(p => p.la);
  s.lat = { boi: ai, g, la: la.slice(), sai: sai.length > 0, khai: s.khai, so: s.so };
  if (sai.length) {
    s.tay[g] = sx(s.tay[g].concat(tatCa));
    s.log.push({ g: ai, txt: 'bắt bốc phét ! lật ra ' + la.map(ten).join(' ') + ' : nói dối, phải ôm ' + tatCa.length + ' lá', la, nguoi: g });
    s.chong = []; s.khai = null; s.cuoi = null; s.pha = 'danh'; s.cho = []; s.luot = ai;
  } else {
    s.tay[ai] = sx(s.tay[ai].concat(tatCa));
    s.log.push({ g: ai, txt: 'bắt bốc phét ! lật ra ' + la.map(ten).join(' ') + ' : nói thật, người bắt ôm ' + tatCa.length + ' lá', la, nguoi: g });
    s.chong = []; s.khai = null; s.cuoi = null; s.pha = 'danh'; s.cho = [];
    if (!s.tay[g].length) { ketThuc(s, g); return; }
    s.luot = g;
  }
}
function ketThuc(s, g) {
  const hang = [g].concat([...Array(s.n).keys()].filter(i => i !== g).sort((a, b) => s.tay[a].length - s.tay[b].length));
  s.fin = { hang, con: s.tay.map(t => t.length) }; s.luot = -1; s.pha = 'xong'; s.cho = [];
  s.log.push({ g, txt: 'hết bài, thắng !' });
}

// ---------- máy chơi ----------
export function may(s, g, r = Math.random) {
  const tay = s.tay[g];
  if (s.pha === 'bat') {
    const { g: ng, n } = s.cuoi;
    const coTrongTay = tay.filter(c => gia(c) === s.khai).length;
    // đã khai bao nhiêu con số này trong vòng (của người khác) : không thể quá 4 lá
    const daKhai = s.chong.filter(p => p.g !== g).reduce((x, p) => x + p.n, 0);
    if (coTrongTay + n > 4 || coTrongTay + daKhai > 4) return { t: 'bat' };
    if (!s.tay[ng].length) return r() < 0.85 ? { t: 'bat' } : { t: 'khong' };   // nó sắp thắng : phải lật
    const nghi = 0.04 + coTrongTay * 0.09 + (n >= 3 ? 0.12 : 0) + (s.tay[ng].length <= 3 ? 0.2 : 0) + s.chong.length * 0.015;
    // chỉ một máy hỏi trước : người đứng ngay sau người úp nghi nhiều hơn chút
    return r() < nghi ? { t: 'bat' } : { t: 'khong' };
  }
  const theo = {}; for (const c of tay) (theo[gia(c)] ||= []).push(c);
  const rac = () => { const v = Object.keys(theo).sort((a, b) => theo[a].length - theo[b].length)[0]; return theo[v][0]; };
  if (s.khai == null) {
    const v = +Object.keys(theo).sort((a, b) => theo[b].length - theo[a].length)[0];
    let la = theo[v].slice(0, 4);
    if (tay.length > la.length + 2 && la.length < 4 && r() < 0.3) { const x = tay.find(c => gia(c) !== v && theo[gia(c)].length === 1); if (x != null) la = la.concat(x); }
    return { t: 'danh', la, khai: v };
  }
  const that = theo[s.khai] || [];
  if (that.length) {
    let la = that.slice(0, 4);
    if (la.length < 4 && tay.length > la.length + 2 && r() < 0.25) { const x = rac(); if (gia(x) !== s.khai) la = la.concat(x); }
    return { t: 'danh', la };
  }
  // không có : nói dối một lá, hoặc bỏ lượt
  if (r() < (s.chong.length < 3 ? 0.55 : 0.3)) return { t: 'danh', la: [rac()] };
  return { t: 'bo' };
}

export const TEN = 'Bốc phét';
export const AIDE = 'Chia hết bài. Người cầm cái úp 1–4 lá và khai một số (« ba con 7 »). Người sau úp tiếp 1–4 lá cùng khai số đó (thật hay giả tùy bạn) hoặc bỏ lượt. Sau mỗi lần úp, ai nghi thì bấm « Bốc phét ! » để lật : có lá sai thì người nói dối ôm cả chồng ; đúng hết thì người bắt phải ôm. Cả vòng bỏ lượt thì chồng bài bỏ đi. Ai hết bài trước là thắng.';
export default { id: 'bocphet', nom: TEN, min: 2, max: 4, aide: AIDE, moi, choi, may, ai, hanhDong };
