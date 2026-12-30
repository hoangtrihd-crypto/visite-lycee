// Cửa sổ kính nhiều mẫu (30/12/2026, LE : « Làm nhiều mẫu cho đa dạng đi em. Nhìn hình mà bắt chước »). Hình vẽ ở thu_vien.js : 4 lớp cs_1 … cs_4, mỗi lớp 2 × 2 ô, mỗi ô một cửa sổ.
// Một tòa nhà dùng một bộ (cùng kiểu khung) ; từng cửa khác nhau ở kính, rèm, cánh đang mở, như trên ảnh chụp thật.
// cs_1 ô thoáng + 2 cánh : 0 kính, 1 kéo rèm, 2 ô thoáng mở tối + rèm một bên, 3 cánh trái đang mở ; cs_2 lùa 2 cánh : 0 kính, 1 rèm một nửa, 2 mành ngang, 3 đang kéo ra ; cs_3 ba cánh có ô thoáng : cùng thứ tự như cs_1 ; cs_4 : 0 song sắt, 1 ô nhỏ, 2 kính mờ phía dưới, 3 tấm lớn cố định + cánh hất
const BO = { thoang: [[0, 0, 0], [0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 0, 1]], lua: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 0]], ba: [[2, 0], [2, 1], [2, 2], [2, 3]], song: [[3, 0], [3, 0], [0, 1], [0, 0]], nho: [[3, 1]], mo: [[3, 2], [3, 2], [0, 3]], lon: [[3, 3], [3, 3], [1, 1]] };
const TEN = ['thoang', 'lua', 'thoang', 'mo', 'lon', 'song', 'thoang', 'nho'], TEN_RONG = ['ba', 'ba', 'lua', 'lon'];
export const bam = (...v) => { let h = 2166136261; for (const c of v.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const pha = (m, n, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(m.slice(i, i + 2), 16) * (1 - t) + parseInt(n.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// a, e, p, q, o như b.tam ; hat = số riêng của tòa nhà (cùng số thì cùng bộ) ; bo = tên bộ, để trống thì máy chọn ; mo = false : không dựng cánh mở
export function cuaSo(b, a, e, p, q, o, { khung = '#e8e8e4', kinh = '#4c6a70', hat = 0, bo, mo = true } = {}) {
  const w = e - a, h = q - p, r = (...k) => bam(a.toFixed(2), p.toFixed(2), hat, b.goc.map(v => Math.round(v)).join(), ...k), ds = w / h > 1.15 ? TEN_RONG : TEN, B = BO[bo] || BO[ds[Math.floor(bam('bo', hat) * ds.length)]], [l, i] = B[Math.floor(r('o') * B.length)], lat = r('lat') < .5, u0 = (i & 1) / 2, v0 = i < 2 ? .5 : 0, d = .004, U = lat ? [u0 + .5 - d, u0 + d] : [u0 + d, u0 + .5 - d], t = r('kinh'), k = t < .3 ? pha(kinh, '#26323a', .45) : t < .5 ? pha(kinh, '#9fc0c4', .3) : kinh;
  b.tam(a, e, p, q, o, ['cs_' + (l + 1), khung, k], [[U[0], v0 + d], [U[1], v0 + d], [U[1], v0 + .5 - d], [U[0], v0 + .5 - d]]);
  if (!mo || l || i !== 3) return;   // cánh thật mở ra ngoài, hai mặt
  const x = lat ? e - w * .03 : a + w * .03, s = lat ? -1 : 1, c = w * .47, g = .5 + r('goc') * .8, X = x + s * Math.cos(g) * c, O = o + .02, Z = O + Math.sin(g) * c, y1 = p + h * .67, y0 = p + h * .03, uv = [[.03, .53], [.235, .53], [.235, .83], [.03, .83]], m = ['cs_1', khung, k];
  const M = [[x, y0, O], [X, y0, Z], [X, y1, Z], [x, y1, O]], N = [M[1], M[0], M[3], M[2]]; b.mat(...(s > 0 ? M : N), m, uv); b.mat(...(s > 0 ? N : M), m, uv);
}
