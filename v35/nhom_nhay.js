// v33 : nhóm nhảy và ca sĩ của chương trình ca nhạc (anh LE) : 6 điệu nhảy và 4 động tác hát của Tripo, nối nhau theo nhịp bài hát.
// Mọi thứ tính thẳng từ số nhịp (den.nhip) mà các máy đã dùng chung : ai vào xem lúc nào cũng thấy cùng một động tác.
import { taiDongTac } from './perso.js';

// đoạn dùng của mỗi clip : a, b (giây), nhip = số nhịp nhạc trong đoạn đó ; lap = số lần lặp ; tay = tay cầm mic
const DOAN = {
  dance_01: { a: .5, b: 20.1, nhip: 32 }, dance_02: { a: 0, b: 12.8, nhip: 24 }, dance_03: { a: 0, b: 12.8, nhip: 24 }, dance_04: { a: .6, b: 10.2, nhip: 16 },
  dance_05: { a: 0, b: 2.9, nhip: 6, lap: 4 }, dance_06: { a: 0, b: 10.9, nhip: 16 },
  sing_01: { a: 1.7, b: 12.4, nhip: 16, tay: 'R' }, sing_02: { a: .5, b: 9.8, nhip: 14, tay: 'R' }, sing_03: { a: .7, b: 10, nhip: 12, tay: 'R' }, sing_04: { a: 3, b: 12.6, nhip: 16, tay: 'L' },
};
// bài chậm / vừa / nhanh : thứ tự động tác. Nam và nữ khác nhau ở những đoạn đứng tại chỗ (cùng số nhịp)
const BAI = {
  cham: { nam: ['dance_06', 'dance_04', 'dance_01'], nu: ['dance_04', 'dance_06', 'dance_01'], hat: ['sing_04', 'sing_01'] },
  vua: { nam: ['dance_04', 'dance_01', 'dance_05', 'dance_02'], nu: ['dance_04', 'dance_01', 'dance_02', 'dance_05'], hat: ['sing_01', 'sing_02'] },
  nhanh: { nam: ['dance_02', 'dance_05', 'dance_03', 'dance_01'], nu: ['dance_02', 'dance_03', 'dance_05', 'dance_01'], hat: ['sing_02', 'sing_03'] },
};
export const loaiNhip = bpm => (bpm < 92 ? 'cham' : bpm > 116 ? 'nhanh' : 'vua');
export const NHIP = { cham: 74, vua: 104, nhanh: 128 };
// đoán bài nhanh hay chậm từ tên (trang web không nghe được tiếng của YouTube)
const khongDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
export function doanNhip(ten) {
  const s = ' ' + khongDau(String(ten || '')) + ' ';
  if (/remix|vinahouse|\bedm\b|\bdance\b|disco|\bdj\b|nonstop|\bhouse\b|soi dong|cha cha|\bzumba\b|k-?pop/.test(s)) return NHIP.nhanh;
  if (/ballad|acoustic|lo-?fi|bolero|piano|\bbuon\b|\bchill\b|slow|tru tinh|nhac trinh|trinh cong son|guitar|ru con|khong loi/.test(s)) return NHIP.cham;
  return NHIP.vua;
}

const muot = x => (x = Math.min(1, Math.max(0, x))) * x * (3 - 2 * x);
const NOI = .55;   // giây : thời gian chuyển từ động tác này sang động tác kia

export function taoNhomNhay(lib) {
  const clip = {}, dangTai = {};
  const tai = ten => { if (!clip[ten] && !dangTai[ten]) dangTai[ten] = taiDongTac(lib, ten).then(c => { delete dangTai[ten]; if (c) clip[ten] = c; }); return clip[ten]; };
  // chỗ của hông ở giây t (đơn vị của mô hình), cộng dồn khi clip lặp
  function rac(ten, t, k) {
    const C = clip[ten]; if (!C?.rac) return 0; const v = Math.floor(t / C.duree), f = (t - v * C.duree) / C.duree * (C.n - 1), i = Math.min(C.n - 2, Math.floor(f)), u = f - i;
    return C.rac[i * 2 + k] * (1 - u) + C.rac[i * 2 + 2 + k] * u + (v ? v * C.rac[C.n * 2 - 2 + k] : 0);
  }
  const kh = {};   // kế hoạch cho mỗi tốc độ
  function keHoach(vai, bpm) {
    const loai = loaiNhip(bpm), key = vai + loai + bpm; if (kh[key]) return kh[key];
    let d = 0; const doan = BAI[loai][vai].map(ten => {
      const D = DOAN[ten], lap = D.lap || 1, goc = D.nhip / (D.b - D.a) * 60, r = m => bpm * m / goc;   // r : tốc độ phát, để động tác rơi đúng nhịp
      const ms = [.5, 1, 2], m = loai === 'nhanh' ? ms.filter(m => r(m) <= 1.55).pop() ?? .5 : loai === 'cham' ? ms.find(m => r(m) >= .58) ?? 2 : ms.reduce((x, m) => (Math.abs(Math.log(r(m))) < Math.abs(Math.log(r(x))) ? m : x));
      const x = { ten, a: D.a, dai: (D.b - D.a) * lap, B: D.nhip * lap / m, d, tay: D.tay, noi: NOI * bpm / 60 }; d += x.B; return x;
    });
    const n = Object.keys(kh); if (n.length > 60) for (const k of n) delete kh[k];
    return kh[key] = { doan, tong: d, key: vai + loai, tay: doan[0].tay };
  }
  // động tác ở nhịp nh : { ds: [{ten, t, w}], x, z (chỗ của người, đơn vị mô hình), L (phần tay trái cầm mic) }
  function tuThe(vai, bpm, nh) {
    const K = keHoach(vai, bpm), n = K.doan.length, b = ((nh % K.tong) + K.tong) % K.tong; let i = K.doan.findIndex(s => b < s.d + s.B); if (i < 0) i = n - 1;
    const s = K.doan[i], tr = K.doan[(i + n - 1) % n], e = b - s.d, w = muot(e / s.noi); tai(K.doan[(i + 1) % n].ten);
    const ds = [], ra = { ds, x: 0, z: 0, L: 0 };
    const them = (s, e, tr, w) => {
      if (w <= 0 || !tai(s.ten)) return; const C = clip[s.ten], t = s.a + e / s.B * s.dai, con = Math.max(0, 1 - e / s.B);
      ds.push({ ten: s.ten, t: t % C.duree, w }); if (s.tay === 'L') ra.L += w;
      // bắt đầu ở chỗ động tác trước dừng lại, rồi về dần chỗ của mình trong suốt đoạn : chân không bị kéo đi
      ra.x += w * (rac(s.ten, t, 0) - rac(s.ten, s.a, 0) + con * (rac(tr.ten, tr.a + tr.dai, 0) - rac(tr.ten, tr.a, 0)));
      ra.z += w * (rac(s.ten, t, 1) - rac(s.ten, s.a, 1) + con * (rac(tr.ten, tr.a + tr.dai, 1) - rac(tr.ten, tr.a, 1)));
    };
    them(s, e, tr, w); if (w < 1) them(tr, tr.B + e, K.doan[(i + n - 2) % n], 1 - w);
    return ra;
  }
  // đổi tốc độ (thanh nhịp, bài mới) : chuyển êm từ kế hoạch cũ sang kế hoạch mới
  let nhip = null, bpmA = 0, bpmB = 0, u = 1;
  return {
    tai, tuTheTho: tuThe,
    nap() { for (const v of ['nam', 'nu', 'hat']) for (const l in BAI) BAI[l][v].forEach(tai); },
    image(dt, nh, bpm) {
      bpm = Math.round(bpm); if (!bpmB) bpmA = bpmB = bpm;
      if (u >= 1 && bpm !== bpmB) { bpmA = bpmB; bpmB = bpm; u = 0; } u = Math.min(1, u + dt / .6);
      if (nhip == null || Math.abs(nh - nhip) > 3) nhip = nh; else { nhip += dt * bpm / 60; nhip += (nh - nhip) * Math.min(1, dt * 1.5); }   // gõ nhịp, nối với người mở : theo dần
    },
    tuThe(vai, lech = 0) {
      const B = tuThe(vai, bpmB, nhip + lech); if (u >= 1) return B; const A = tuThe(vai, bpmA, nhip + lech), w = muot(u), m = {};
      for (const [T, k] of [[A, 1 - w], [B, w]]) for (const d of T.ds) { const x = m[d.ten]; if (!x) m[d.ten] = { ...d, w: d.w * k }; else { if (d.w * k > x.w) x.t = d.t; x.w += d.w * k; } }
      return { ds: Object.values(m), x: A.x * (1 - w) + B.x * w, z: A.z * (1 - w) + B.z * w, L: A.L * (1 - w) + B.L * w };
    },
  };
}
