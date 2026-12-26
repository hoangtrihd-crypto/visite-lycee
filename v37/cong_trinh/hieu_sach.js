// Hiệu sách Nhân dân, 19 Trần Hưng Đạo, góc Lê Lợi : dựng khối thật theo hai ảnh của anh LE (mặt Trần Hưng Đạo, góc vát, mặt Lê Lợi), 26/12/2026.
// Góc giữa hai mặt = góc của hai con đường (79°), góc nhà vát 2,8 m. Mặt bằng HS_F, HS_S cũng dùng cho khối của số 19 trong outils/thanh_pho/tran_hung_dao.mjs.
// Mặt tường, cửa, biển : ảnh ChatGPT vẽ lại, ghép trong hieu_sach.webp (outils/thanh_pho/hieu_sach_anh.py) ; cửa lùi vào thật, mái, biển, ban công, diềm mái là khối.
// Đoán : phần bị cây che của mặt Lê Lợi (lấy theo mặt Trần Hưng Đạo), mặt sau, bên trong. Biển không ghi số điện thoại.
import * as THREE from 'three';
import { moKhoi, luoiNha } from '../nha/nha.js';
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { dungCu } from './nha_tho.js';
const M = 39.37;
export const HS_F = [[-15764.1, -8802.1], [-15441, -8936.6], [-15343.3, -8885.2], [-15279, -8577]], HS_S = [[-15610, -8432], [-15281, -8575]];
const P0 = HS_F[0], L = HS_F.map(([x, y]) => [(x - P0[0]) / M, -(y - P0[1]) / M]);   // mét, hệ thẳng trục : s = đông, o = nam
const huong = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]; };
// ---- màu
const VANG = ['s_mua', '#f0d58c'], VANG2 = ['son', '#efd68f'], PHAO = ['son', '#ecd088'], BAC = ['d_rua', '#c8694a'], NGOI = ['n_tay', '#a8523c'], VIEN_DO = ['son', '#8c2a26'], TRAN = ['bt_loang', '#d6cba8'], DUA = ['bt_loang', '#c3b487'], REU = ['bt_loang', '#8f8566'],
  GO = ['cua_go', '#54302a'], GOS = ['son', '#4a2723'], SATV = ['son', '#d9b13c'], XANH = '#1c50b4';
const Z = { nen: .2, cua: 2.95, hien: [3.5, 4.12], t2: 4.15, so: [4.85, 6.75], doc: [7.35, 7.72], tran: 8.15, dinh: 8.72 };

export const boNha = DO => { DO.da = DO.da.filter(e => e.ma !== 'THD19'); };
export function khoi() {
  const lt = (p, z0, z1) => langTru({ p, z: [HE + z0 * M, HE + z1 * M] });
  return [lt([...HS_F, HS_S[0]], -2, 8.8), lt([...ngoai(.32), HS_S[0]], -2, Z.nen)];
}
// đường mặt tiền đẩy ra o mét (góc nối vát), toạ độ map
function doi(o) { const D = L.slice(1).map((q, i) => huong(L[i], q)), r = D.map(d => [-d[1], d[0]]); return L.map((p, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(D.length - 1, i)], n = [a[0] + b[0], a[1] + b[1]], k = 2 / (n[0] ** 2 + n[1] ** 2); return [p[0] + n[0] * k * o, p[1] + n[1] * k * o]; }); }
const ngoai = o => doi(o).map(([s, q]) => [P0[0] + s * M, P0[1] - q * M]);

// ---- ảnh : ô trong tờ [x, y, rộng, cao] ; Z : [hàng trong ảnh, cao thật m] từ dưới lên ; lo : ô cửa [s0, s1 (phần bề ngang ảnh), z0, z1, lùi m]
const CO = [2048, 2948], cua = (r, y0, y1, o, ...x) => x.map(([a, e]) => [a / r, e / r, y0, y1, o]);
const TO = {
  thd: { o: [0, 360, 1340, 1219], r: 820, Z: [[817, 0], [795, .2], [543, 2.95], [522, 3.5], [500, 4.15], [429, 4.85], [240, 6.75], [183, 7.32], [150, 7.74], [118, 8.17]], lo: [...cua(901, 4.85, 6.75, .13, [63, 195], [258, 380], [442, 563], [691, 808]), ...cua(901, .2, 2.95, .3, [211, 469], [566, 751])] },
  goc: { o: [1350, 360, 690, 1999], r: 820, Z: [[817, 0], [801, .2], [541, 2.95], [512, 3.5], [473, 4.12], [414, 4.45], [153, 6.85], [78, 7.32], [48, 7.74], [12, 8.17]], lo: [...cua(283, 4.45, 6.85, .16, [68, 211]), ...cua(283, .2, 2.95, .2, [48, 232])] },
  ll: { o: [0, 1590, 1340, 1357], r: 820, Z: [[817, 0], [798, .2], [517, 2.95], [486, 3.5], [452, 4.12], [373, 4.85], [184, 6.75], [122, 7.32], [86, 7.74], [50, 8.17]], lo: [...cua(810, 4.85, 6.75, .13, [96, 222], [339, 466], [579, 705]), ...cua(810, .2, 2.95, .22, [71, 251], [314, 491], [557, 729])] } };

export function dungHieuSach({ sang, vN, them, vl, maxAniso = 4 }) {
  const b = moKhoi(sang), D = dungCu(b), nen = () => b.datKhung([P0[0], HE, -P0[1]], [1, 0, 0], [0, 0, 1], M);
  const mat = i => { const p = L[i], [x, y, l] = huong(p, L[i + 1]); b.datKhung([P0[0] + p[0] * M, HE, -P0[1] + p[1] * M], [x, 0, y], [-y, 0, x], M); return l; };
  // ---- dải chạy vòng ba mặt : từ (o0, z0) tới (o1, z1)
  const dai = (o0, z0, o1, z1, m, sm) => { const A = doi(o0), B = doi(o1); for (let i = 0; i + 1 < A.length; i++) { const l = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]), h = Math.hypot(z1 - z0, o1 - o0), [lx, ly] = m[0][0] === 'n' ? [1.2, 1.2] : [0, 0]; b.mat([A[i][0], z0, A[i][1]], [A[i + 1][0], z0, A[i + 1][1]], [B[i + 1][0], z1, B[i + 1][1]], [B[i][0], z1, B[i][1]], m, lx ? [[0, 0], [l / lx, 0], [l / lx, h / ly], [0, h / ly]] : null, sm); } };
  const go = (z0, z1, o, m, tren = 1, duoi = 1) => { dai(o, z0, o, z1, m); if (tren) dai(o, z1, 0, z1, m); if (duoi) dai(0, z0, o, z0, m, .7); };   // gờ
  nen(); b.tangZ = [0, 8];
  go(0, Z.nen, .32, BAC, 1, 0);
  go(4.12, 4.3, .06, PHAO, 1, 0);
  // ---- mặt tường bằng ảnh : lưới ô theo mép cửa và các mức cao, ô cửa lùi vào, má cửa là khối
  const A = { P: [], U: [], C: [], I: [] }, bong = z => z > 4.2 ? 1 - .3 * Math.max(0, (z - 6.9) / 1.3) : 1 - .35 * Math.max(0, Math.min(1, (z - 2.2) / 1.3));   // bóng dưới diềm mái và dưới mái ngói
  const o4 = (s0, s1, z0, z1, o, uv, toi = 1) => { const k = A.P.length / 3, S = sang(...b.ro); for (const [s, z, i] of [[s0, z0, 0], [s1, z0, 1], [s1, z1, 2], [s0, z1, 3]]) { A.P.push(...b.ra(s, z, o)); A.U.push(uv[i][0] / CO[0], 1 - uv[i][1] / CO[1]); const t = toi && bong(z); A.C.push(...S.map(v => Math.min(255, v * 250 * (toi ? t : 1)))); } A.I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const matAnh = (ten, l) => {
    const { o: [X, Y, W, H], r, Z: K, lo } = TO[ten], u = s => X + 2 + (W - 4) * s / l, v = z => { let i = 1; while (i < K.length - 1 && z > K[i][1]) i++; const [a, za] = K[i - 1], [c, zc] = K[i]; return Y + H * (a + (c - a) * (z - za) / (zc - za)) / r; };
    const L2 = lo.map(([a, e, z0, z1, d]) => [a * l, e * l, z0, z1, d]), xep = a => [...new Set(a)].sort((p, q) => p - q), S = xep([0, l, ...L2.flatMap(q => [q[0], q[1]])]), T = xep([...K.map(q => q[1]), 2.2, 6.9]);
    for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j + 1 < T.length; j++) { const s = (S[i] + S[i + 1]) / 2, z = (T[j] + T[j + 1]) / 2, c = L2.find(q => s > q[0] && s < q[1] && z > q[2] && z < q[3]); o4(S[i], S[i + 1], T[j], T[j + 1], c ? -c[4] : 0, [[u(S[i]), v(T[j])], [u(S[i + 1]), v(T[j])], [u(S[i + 1]), v(T[j + 1])], [u(S[i]), v(T[j + 1])]]); }
    for (const [a, e, z0, z1, d] of L2) { const m = z0 > 1 ? GOS : GO; b.mat([a, z0, 0], [a, z0, -d], [a, z1, -d], [a, z1, 0], m); b.mat([e, z0, -d], [e, z0, 0], [e, z1, 0], [e, z1, -d], m); b.mat([a, z1, -d], [e, z1, -d], [e, z1, 0], [a, z1, 0], m, null, .6); b.mat([a, z0, 0], [e, z0, 0], [e, z0, -d], [a, z0, -d], z0 > 1 ? PHAO : BAC); if (z0 > 4.6) b.hop(a - .1, e + .1, z0 - .11, z0, 0, .12, PHAO); }
  };
  { const V = (x, y) => [(x - P0[0]) / M, .012, -(y - P0[1]) / M]; b.mat(V(-15470, -8925), V(-15352, -8974), V(-15312, -8780), V(-15420, -8800), ['gach_men', '#77797d']); }   // hè trước góc vát
  // mái ngói chạy vòng, diềm đỏ, trần dưới
  dai(.95, Z.hien[0] + .06, 0, Z.hien[1], NGOI); dai(.95, Z.hien[0] - .1, .95, Z.hien[0] + .06, VIEN_DO); dai(0, Z.hien[0] - .08, .95, Z.hien[0] - .1, TRAN, .65);
  { const A = doi(.95), B = doi(0); for (const [i, k] of [[0, 1], [3, -1]]) { const a = [A[i][0], Z.hien[0] - .1, A[i][1]], c = [B[i][0], Z.hien[0] - .1, B[i][1]], e = [B[i][0], Z.hien[1], B[i][1]]; k > 0 ? b.mat(c, a, e, e, VANG2) : b.mat(a, c, e, e, VANG2); } }
  // mái đua bê tông : trần nghiêng nhẹ, ba nấc, mặt trên có rêu
  dai(0, Z.tran, 1.05, Z.tran + .06, TRAN, .78); dai(1.05, Z.tran + .06, 1.05, Z.tran + .2, DUA); dai(1.05, Z.tran + .2, 1.17, Z.tran + .27, DUA, .9); dai(1.17, Z.tran + .27, 1.17, Z.tran + .43, DUA); dai(1.17, Z.tran + .43, 1.24, Z.tran + .47, DUA, .9); dai(1.24, Z.tran + .47, 1.24, Z.dinh, REU); dai(1.24, Z.dinh, -.2, Z.dinh, REU);
  // lan can sắt vàng quanh sân thượng
  { const Q = doi(.95); for (let i = 0; i < 3; i++) { const [x, y, l] = huong(Q[i], Q[i + 1]); b.datKhung([P0[0] + Q[i][0] * M, HE, -P0[1] + Q[i][1] * M], [x, 0, y], [-y, 0, x], M); for (const [z, r] of [[.12, .025], [.38, .02], [.62, .035]]) b.hop(0, l, Z.dinh + z, Z.dinh + z + r, -.02, .02, SATV, ''); const n = Math.max(1, Math.round(l / 1.9)); for (let k = 0; k < n; k++) b.hop(l * k / n - .025, l * k / n + .025, Z.dinh, Z.dinh + .65, -.025, .025, SATV, 'd'); } }

  const conSon = s => { b.hop(s - .05, s + .05, 7.3, Z.tran, 0, .08, GOS); b.hop(s - .05, s + .05, Z.tran - .12, Z.tran - .01, .08, .85, GOS); for (const e of [-1, 1]) { const x = s + e * .05, V = [[x, 7.42, .08], [x, Z.tran - .1, .72], [x, Z.tran - .1, .6], [x, 7.58, .08]]; e > 0 ? b.mat(V[0], V[1], V[2], V[3], GOS) : b.mat(V[3], V[2], V[1], V[0], GOS); } b.mat([s - .05, 7.42, .08], [s + .05, 7.42, .08], [s + .05, Z.tran - .1, .72], [s - .05, Z.tran - .1, .72], GOS); };
  // ================ mặt Trần Hưng Đạo
  { const l = mat(0); matAnh('thd', l); for (const s of [.18, 2.27, 4.05, 6.2, l - .15]) conSon(s);
    // biển lớn : hộp xanh lồi ra trước mái ngói ; biển nhỏ trên cửa
    const bx = [.05, l + .55], z0 = 3.28, z1 = 4.92, o = 1.06; b.hop(bx[0], bx[1], z0, z1, o - .16, o, ['son', XANH], ''); o4(bx[0], bx[1], z0, z1, o + .012, [[4, 354], [2044, 354], [2044, 4], [4, 4]], 0);
    for (const s of [.7, 3.4, 5.7, 8.2]) { b.hop(s - .02, s + .02, z1, z1 + .1, o - .1, o + .5, ['son', '#3a3a38'], ''); b.hop(s - .12, s + .12, z1 + .06, z1 + .2, o + .42, o + .56, ['son', '#2c2c2a'], ''); } }   // đèn hắt
  // ================ góc vát
  { const l = mat(1), c = l / 2; matAnh('goc', l);
    b.hop(c - 1.05, c + 1.05, 4.28, 4.42, 0, .62, PHAO, 'b'); b.hop(c - 1.05, c + 1.05, 5.05, 5.15, .44, .64, PHAO, 'b'); for (const e of [-1, 1]) { b.hop(c + e * 1.05 - (e > 0 ? .1 : 0), c + e * 1.05 + (e > 0 ? 0 : .1), 5.05, 5.15, 0, .5, PHAO, 'b'); b.hop(c + e * .98 - .08, c + e * .98 + .08, 4.42, 5.05, .46, .62, PHAO, ''); for (const o of [.14, .32]) D.tien(c + e * .98, o, 4.42, [[.05, 0], [.035, .1], [.075, .28], [.035, .5], [.05, .63]], PHAO, 6); }
    for (let i = 0; i < 9; i++) D.tien(c - .8 + i * .2, .54, 4.42, [[.055, 0], [.035, .1], [.08, .28], [.035, .5], [.055, .63]], PHAO, 6);
    conSon(c - .85); conSon(c + .85); }
  // ================ mặt Lê Lợi
  { const l = mat(2); matAnh('ll', l); for (const s of [.15, 2.78, 5.17, l - .12]) conSon(s); }
  // ================ mặt sau, mặt giáp nhà 13G, sân thượng, tum mái ngói
  nen(); const T = p => [(p[0] - P0[0]) / M, -(p[1] - P0[1]) / M], W = T(HS_S[0]), S3 = L[3], day = (p, q, z0, z1, m) => b.mat([p[0], z0, p[1]], [q[0], z0, q[1]], [q[0], z1, q[1]], [p[0], z1, p[1]], m);
  day(S3, W, 0, Z.dinh, ['s_den', '#cfb877']); day(W, L[0], 0, Z.dinh, ['s_den', '#cdb98a']);
  { const Q = [...L, W], san = ['bt_loang', '#9a937f']; for (let i = 1; i + 1 < Q.length; i++) b.mat([Q[0][0], Z.dinh - .03, Q[0][1]], [Q[i][0], Z.dinh - .03, Q[i][1]], [Q[i + 1][0], Z.dinh - .03, Q[i + 1][1]], [Q[i + 1][0], Z.dinh - .03, Q[i + 1][1]], san); }
  { mat(0); const s0 = 1.6, s1 = 8.2, o0 = -7.6, o1 = -2.8, z = Z.dinh, h = .7, c = (s0 + s1) / 2, zc = z + h + 1.7; b.tuong(s0, s1, z, z + h, o1, VANG, []); b.mat([s1, z, o0], [s0, z, o0], [s0, z + h, o0], [s1, z + h, o0], VANG); b.mat([s0, z, o0], [s0, z, o1], [s0, z + h, o1], [s0, z + h, o0], VANG); b.mat([s1, z, o1], [s1, z, o0], [s1, z + h, o0], [s1, z + h, o1], VANG);
    const a = s0 - .35, e = s1 + .35, p = o0 - .35, q = o1 + .35, y = z + h - .1, r = [[a + 2.4, zc, (p + q) / 2], [e - 2.4, zc, (p + q) / 2]], uv = (w, d) => [[0, 0], [w / 1.2, 0], [w / 1.2 - 2, d / 1.2], [2, d / 1.2]];   // mái bốn dốc, đầu hồi nhìn ra góc phố
    b.mat([a, y, q], [e, y, q], r[1], r[0], NGOI, uv(e - a, 3.2)); b.mat([e, y, p], [a, y, p], r[0], r[1], NGOI, uv(e - a, 3.2)); b.mat([a, y, p], [a, y, q], r[0], r[0], NGOI, uv(q - p, 3)); b.mat([e, y, q], [e, y, p], r[1], r[1], NGOI, uv(q - p, 3)); b.hop(r[0][0], r[1][0], zc - .04, zc + .08, r[0][2] - .1, r[0][2] + .1, ['son', '#7c3a2c'], ''); }
  const m = luoiNha(b.xong(), vN); m.name = 'hieu_sach'; them(m);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(A.P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(A.U), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(A.C), 3, true)); g.setIndex(A.I); g.computeBoundingSphere();
  const t = new THREE.TextureLoader().load(new URL('./hieu_sach.webp', import.meta.url).href, () => document.dispatchEvent(new Event('nha_hinh'))); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, maxAniso);
  const a = new THREE.Mesh(g, vl(new THREE.MeshBasicMaterial({ map: t, vertexColors: true }), 1)); a.name = 'hieu_sach_anh'; them(a); return b.chu;
}
