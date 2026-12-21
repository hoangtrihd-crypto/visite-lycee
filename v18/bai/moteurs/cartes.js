// Bộ bài tây 52 lá, dùng chung cho mọi game bài (v18).
// Một lá = số 0..51 : v = (id >> 2) + 1 (1 = A, 2..10, 11 = J, 12 = Q, 13 = K), s = id & 3 (0 ♠ bích, 1 ♣ nhép, 2 ♦ rô, 3 ♥ cơ).
// Mỗi game tự quy định thứ tự lớn bé (tiến lên : 3 bé nhất, 2 lớn nhất ; tấn, poker : A lớn nhất ; phỏm : A = 1 điểm).
export const CHAT = ['♠', '♣', '♦', '♥'];
export const TEN_CHAT = ['bích', 'nhép', 'rô', 'cơ'];
export const TEN_SO = [null, 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const gia = c => (c >> 2) + 1;           // giá trị 1..13
export const chat = c => c & 3;                 // chất 0..3
export const la = (v, s) => (v - 1) * 4 + s;    // lá từ giá trị + chất
export const ten = c => TEN_SO[gia(c)] + CHAT[chat(c)];
export const do_ = c => chat(c) >= 2;           // lá đỏ (rô, cơ)

// số ngẫu nhiên có hạt giống (để chủ bàn và máy khác có thể chơi lại đúng ván), mulberry32
export function rng(seed = (Math.random() * 2 ** 32) >>> 0) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = n => Math.floor(f() * n);
  return f;
}
export function boBai() { return Array.from({ length: 52 }, (_, i) => i); }
export function tron(a, r = Math.random) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// bỏ một số lá khỏi tay (trả về tay mới), báo lỗi nếu tay không có lá đó
export function rut(tay, las) {
  const t = tay.slice();
  for (const c of las) { const i = t.indexOf(c); if (i < 0) throw new Error('Không có lá ' + ten(c)); t.splice(i, 1); }
  return t;
}
export const sao = o => JSON.parse(JSON.stringify(o));
// các tổ hợp k phần tử của mảng a
export function toHop(a, k) {
  const r = [], cur = [];
  (function f(i) {
    if (cur.length === k) { r.push(cur.slice()); return; }
    for (let j = i; j <= a.length - (k - cur.length); j++) { cur.push(a[j]); f(j + 1); cur.pop(); }
  })(0);
  return r;
}
