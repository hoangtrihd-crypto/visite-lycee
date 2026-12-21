// v15 : vòng lặp hoạt hình liền mạch (đi bộ, chạy, đứng yên) + dữ liệu cho cú nhảy.
//
// Clip của Tripo không khép kín : cuối clip chậm lại rồi nhảy về đầu (thấy « giật »), hông trôi dần
// về phía trước rồi giật lùi. vongLap() làm lại clip thành một vòng tròn thật sự :
//   1. tìm chu kỳ (khung cuối trùng khung đầu, hay khung đầu là khung « sau khung cuối »),
//   2. bỏ phần trôi của hông (root motion : nhân vật đi tại chỗ, game tự di chuyển nhân vật),
//   3. khép vòng : sai lệch cuối → đầu của mỗi xương được chia đều trên cả chu kỳ,
//   4. (dáng đi) đều nhịp : tốc độ chuyển động của bước trái và bước phải được lấy trung bình,
//      rồi thời gian được kéo giãn lại cho đều, nên chỗ nối không còn chậm lại,
//   5. lọc Fourier (H hài) : mọi đường cong thành tổng sin / cos của đúng chu kỳ, nên đầu và cuối
//      nối liền cả vị trí lẫn tốc độ (không gãy),
//   6. dời pha : pha 0 = đùi trái ra trước nhất, để đi bộ và chạy cùng nhịp khi trộn với nhau.
import * as THREE from 'three';

const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _s = new THREE.Quaternion(), _I = new THREE.Quaternion();

function goc(a, i, b, j) {   // góc (rad) giữa hai quaternion trong mảng
  const d = Math.abs(a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2] + a[i + 3] * b[j + 3]);
  return 2 * Math.acos(Math.min(1, d));
}

// Lấy mẫu mọi track trên cùng một lưới thời gian (lưới của track đầu tiên)
function layMau(clip) {
  // lưới thời gian = track có nhiều khung nhất (các track khác có thể đã bị nén bớt khung khi tối ưu tệp)
  const t0 = clip.tracks.reduce((m, t) => t.times.length > m.times.length ? t : m, clip.tracks[0]);
  const times = Array.from(t0.times), N = times.length;
  const q = {}, p = {};
  for (const t of clip.tracks) {
    const [b, prop] = t.name.split('.');
    const n = prop === 'quaternion' ? 4 : 3;
    const out = new Float32Array(N * n);
    if (t.times.length === N && t.times.every((v, i) => Math.abs(v - times[i]) < 1e-5)) out.set(t.values.subarray(0, N * n));
    else { const it = t.createInterpolant(); for (let f = 0; f < N; f++) out.set(it.evaluate(times[f]), f * n); }
    if (prop === 'quaternion') { for (let f = 1; f < N; f++) if (out[f * 4] * out[f * 4 - 4] + out[f * 4 + 1] * out[f * 4 - 3] + out[f * 4 + 2] * out[f * 4 - 2] + out[f * 4 + 3] * out[f * 4 - 1] < 0) for (let c = 0; c < 4; c++) out[f * 4 + c] *= -1; q[b] = out; }
    else if (prop === 'position') p[b] = out;
  }
  return { times, N, q, p, dt: (times[N - 1] - times[0]) / (N - 1) };
}

// Hệ số Fourier (k = 0..H) của một chuỗi tuần hoàn x[0..M-1]
function fourier(x, M, H) {
  const a = new Float64Array(H + 1), b = new Float64Array(H + 1);
  for (let k = 0; k <= H; k++) {
    let sa = 0, sb = 0;
    for (let j = 0; j < M; j++) { const w = 2 * Math.PI * k * j / M; sa += x[j] * Math.cos(w); sb += x[j] * Math.sin(w); }
    a[k] = sa * (k ? 2 : 1) / M; b[k] = sb * 2 / M;
  }
  return { a, b };
}
const danhGia = (F, H, u) => { let s = F.a[0]; for (let k = 1; k <= H; k++) s += F.a[k] * Math.cos(2 * Math.PI * k * u) + F.b[k] * Math.sin(2 * Math.PI * k * u); return s; };   // u = pha (0..1)

/**
 * Làm một clip lặp thành vòng liền mạch.
 * opts.buoc   : true cho dáng đi / chạy (đều nhịp hai bước + dời pha theo đùi trái)
 * opts.H      : số hài Fourier giữ lại (dáng đi 10, đứng yên nhiều hơn)
 * opts.khung  : số khung của clip mới (mặc định = số khung của một chu kỳ)
 * Trả về { clip, chuKy (giây), tocDo (đơn vị mô hình / giây, của phần hông bị bỏ đi) }
 */
export function vongLap(clip, opts = {}) {
  const { buoc = true } = opts;
  const S = layMau(clip), { dt } = S;
  let { N, q, p } = S;
  const xuong = Object.keys(q);
  // clip dài nhiều bước (Tripo « text to motion ») : tìm chu kỳ (2 bước) rồi cắt lấy một chu kỳ ở giữa clip
  if (opts.timChuKy) {
    const quang0 = b => { let s = 0; for (let f = 1; f < N; f++) s += goc(q[b], f * 4, q[b], (f - 1) * 4); return s; };
    const chinh0 = xuong.map(b => [b, quang0(b)]).sort((x, y) => y[1] - x[1]).slice(0, 12).map(x => x[0]);
    const kc = (f, g) => { let s = 0; for (const b of chinh0) s += goc(q[b], f * 4, q[b], g * 4); return s; };
    const a0 = Math.floor(N * 0.15), Lmin = Math.round(0.7 / dt), Lmax = Math.min(Math.round(2.2 / dt), N - 1 - a0 - 2);
    let L = Lmin, best = Infinity;
    for (let l = Lmin; l <= Lmax; l++) {
      let s = 0, n = 0; for (let f = a0; f + l < N - Math.floor(N * 0.05); f++) { s += kc(f, f + l); n++; }
      const d = s / Math.max(1, n) * (1 + 0.15 * (l - Lmin) / Math.max(1, Lmax - Lmin));   // hơi ưu tiên chu kỳ ngắn (tránh lấy 2 chu kỳ)
      if (d < best) { best = d; L = l; }
    }
    // điểm bắt đầu : quanh giữa clip, chọn khung mà khung + L giống nó nhất
    let a = Math.max(0, Math.round((N - L) / 2)), bestA = Infinity;
    for (let f = Math.max(a0, a - L / 2 | 0); f <= Math.min(N - 1 - L, a + L / 2 | 0); f++) { const d = kc(f, f + L); if (d < bestA) { bestA = d; a = f; } }
    const cat = (v, n) => v.slice(a * n, (a + L + 1) * n);
    for (const b of xuong) q[b] = cat(q[b], 4);
    for (const b of Object.keys(p)) p[b] = cat(p[b], 3);
    N = L + 1; opts.trung = true;
  }
  // 1. chu kỳ : khung cuối trùng khung đầu ? (so với một bước bình thường)
  // (chỉ so trên 12 xương chuyển động nhiều nhất : ngón tay gần như đứng yên, sai số nén của tệp sẽ lấn át)
  const quang = b => { let s = 0; for (let f = 1; f < N; f++) s += goc(q[b], f * 4, q[b], (f - 1) * 4); return s; };
  const chinh = xuong.map(b => [b, quang(b)]).sort((x, y) => y[1] - x[1]).slice(0, 12);
  let dCuoi = 0, dBuoc = 0;
  for (const [b, s] of chinh) { dCuoi += goc(q[b], 0, q[b], (N - 1) * 4); dBuoc += s / (N - 1); }
  const trung = opts.trung || dCuoi < 0.35 * dBuoc;
  const M = trung ? N - 1 : N;            // số mẫu của một chu kỳ
  const T = M * dt;
  // khung « M » (= khung 0 của vòng sau) theo dữ liệu : khung cuối nếu trùng, nếu không thì ngoại suy một bước
  const cuoiQ = b => { const v = q[b]; if (trung) return _r.fromArray(v, (N - 1) * 4).clone(); _q.fromArray(v, (N - 2) * 4).invert(); _s.fromArray(v, (N - 1) * 4); return _s.clone().multiply(_q.multiply(_s)); };
  const cuoiP = b => { const v = p[b], o = (N - 1) * 3; return trung ? [v[o], v[o + 1], v[o + 2]] : [2 * v[o] - v[o - 3], 2 * v[o + 1] - v[o - 2], 2 * v[o + 2] - v[o - 1]]; };
  // 2 + 3. bỏ trôi của vị trí, khép vòng của góc quay
  const Q = {}, P = {}; let tocDo = 0;
  for (const b of xuong) {
    const v = q[b], out = new Float32Array(M * 4);
    const d = _r.fromArray(v, 0).clone().multiply(cuoiQ(b).invert());     // sai lệch đầu ← cuối (trước, trong hệ cha)
    for (let f = 0; f < M; f++) { _s.slerpQuaternions(_I, d, f / M); _q.fromArray(v, f * 4).premultiply(_s).toArray(out, f * 4); }
    for (let f = 1; f < M; f++) if (out[f * 4] * out[f * 4 - 4] + out[f * 4 + 1] * out[f * 4 - 3] + out[f * 4 + 2] * out[f * 4 - 2] + out[f * 4 + 3] * out[f * 4 - 1] < 0) for (let c = 0; c < 4; c++) out[f * 4 + c] *= -1;
    Q[b] = out;
  }
  for (const b of Object.keys(p)) {
    const v = p[b], e = cuoiP(b), out = new Float32Array(M * 3);
    const tr = [e[0] - v[0], e[1] - v[1], e[2] - v[2]];
    if (b === 'Hip') tocDo = Math.hypot(...tr) / T;
    for (let f = 0; f < M; f++) for (let c = 0; c < 3; c++) out[f * 3 + c] = v[f * 3 + c] - tr[c] * f / M;
    P[b] = out;
  }
  // 4. đều nhịp (chỉ cho dáng đi) : kéo giãn thời gian theo « độ dài cung » của chuyển động
  let tau = Array.from({ length: M }, (_, j) => j);
  if (buoc) {
    const s = new Float64Array(M);
    for (const b of xuong) for (let f = 0; f < M; f++) s[f] += goc(Q[b], f * 4, Q[b], ((f + 1) % M) * 4);
    const nua = M / 2, g = new Float64Array(M);
    for (let f = 0; f < M; f++) { const x = f + nua, i = Math.floor(x), w = x - i; g[f] = 0.5 * (s[f] + (1 - w) * s[i % M] + w * s[(i + 1) % M]); }
    const g2 = g.map((_, f) => 0.25 * g[(f + M - 1) % M] + 0.5 * g[f] + 0.25 * g[(f + 1) % M]);
    const Sc = [0], Gc = [0]; for (let f = 0; f < M; f++) { Sc.push(Sc[f] + s[f]); Gc.push(Gc[f] + g2[f]); }
    const k = Sc[M] / Gc[M];
    tau = [];
    for (let j = 0, f = 0; j < M; j++) {
      const a = Gc[j] * k;
      while (f < M - 1 && Sc[f + 1] < a) f++;
      tau.push(f + (s[f] > 1e-9 ? Math.min(1, Math.max(0, (a - Sc[f]) / s[f])) : 0));
    }
  }
  const mauQ = (v, x, out, o) => { const i = Math.floor(x) % M, w = x - Math.floor(x); _q.fromArray(v, i * 4); _r.fromArray(v, ((i + 1) % M) * 4); _q.slerp(_r, w).toArray(out, o); };
  const mauP = (v, x, out, o) => { const i = Math.floor(x) % M, w = x - Math.floor(x), i2 = (i + 1) % M; for (let c = 0; c < 3; c++) out[o + c] = (1 - w) * v[i * 3 + c] + w * v[i2 * 3 + c]; };
  const Q2 = {}, P2 = {};
  for (const b of xuong) { const o = new Float32Array(M * 4); for (let j = 0; j < M; j++) mauQ(Q[b], tau[j], o, j * 4); for (let j = 1; j < M; j++) if (o[j * 4] * o[j * 4 - 4] + o[j * 4 + 1] * o[j * 4 - 3] + o[j * 4 + 2] * o[j * 4 - 2] + o[j * 4 + 3] * o[j * 4 - 1] < 0) for (let c = 0; c < 4; c++) o[j * 4 + c] *= -1; Q2[b] = o; }
  for (const b of Object.keys(P)) { const o = new Float32Array(M * 3); for (let j = 0; j < M; j++) mauP(P[b], tau[j], o, j * 3); P2[b] = o; }
  // 5. Fourier
  const H = Math.min(opts.H || (buoc ? 10 : 30), Math.floor(M / 2) - 1);
  const F = {};
  const tach = (v, n, c) => { const x = new Float64Array(M); for (let j = 0; j < M; j++) x[j] = v[j * n + c]; return x; };
  for (const b of xuong) F[b + '.quaternion'] = [0, 1, 2, 3].map(c => fourier(tach(Q2[b], 4, c), M, H));
  for (const b of Object.keys(P2)) F[b + '.position'] = [0, 1, 2].map(c => fourier(tach(P2[b], 3, c), M, H));
  // 6. pha 0 = đùi trái ra trước nhất (thành phần dao động mạnh nhất của đùi trái)
  let lech = 0;
  if (buoc && F['L_Thigh.quaternion']) {
    const comps = F['L_Thigh.quaternion'];
    const c = opts.thanhPhan ?? comps.reduce((m, f, i, arr) => Math.hypot(f.a[1], f.b[1]) > Math.hypot(arr[m].a[1], arr[m].b[1]) ? i : m, 0);
    opts.thanhPhan = c;
    lech = Math.atan2(comps[c].b[1], comps[c].a[1]) / (2 * Math.PI);   // đỉnh của hài 1
  }
  // clip mới : K + 1 khung, khung cuối = khung đầu
  const K = opts.khung || M, times = new Float32Array(K + 1);
  for (let j = 0; j <= K; j++) times[j] = T * j / K;
  const tracks = [];
  for (const [ten, comps] of Object.entries(F)) {
    const n = comps.length, v = new Float32Array((K + 1) * n);
    for (let j = 0; j <= K; j++) {
      const u = (j % K) / K + lech;
      for (let c = 0; c < n; c++) v[j * n + c] = danhGia(comps[c], H, u);
      if (n === 4) { _q.fromArray(v, j * 4).normalize().toArray(v, j * 4); if (j && v[j * 4] * v[j * 4 - 4] + v[j * 4 + 1] * v[j * 4 - 3] + v[j * 4 + 2] * v[j * 4 - 2] + v[j * 4 + 3] * v[j * 4 - 1] < 0) for (let c = 0; c < 4; c++) v[j * 4 + c] *= -1; }
    }
    tracks.push(n === 4 ? new THREE.QuaternionKeyframeTrack(ten, times, v) : new THREE.VectorKeyframeTrack(ten, times, v));
  }
  return { clip: new THREE.AnimationClip(clip.name, T, tracks), chuKy: T, tocDo, thanhPhan: opts.thanhPhan };
}

/**
 * Cú nhảy (clip « jump » của Tripo, chơi một lần) : bỏ đường bay của hông (game tự cho nhân vật bay),
 * chỉ giữ chuyển động co / duỗi người. Trả về clip + các mốc thời gian (giây) :
 *   batDau (lúc chân rời đất), dinh (cao nhất), tiepDat (chân chạm đất), ket (đứng lại xong).
 * Các mốc được đo trên chính clip (độ cao của hông, theo trục « lên » của mô hình).
 */
export function chuanBiNhay(clip, len = new THREE.Vector3(0, 1, 0)) {
  const S = layMau(clip), { N, p, dt, times } = S;
  const hip = p.Hip;
  if (!hip) return { clip, batDau: 0, dinh: clip.duration * 0.4, tiepDat: clip.duration * 0.6, ket: clip.duration };
  const h = new Float64Array(N); for (let f = 0; f < N; f++) h[f] = hip[f * 3] * len.x + hip[f * 3 + 1] * len.y + hip[f * 3 + 2] * len.z;
  const h0 = h[0], hEnd = h[N - 1];
  let fDinh = 0; for (let f = 0; f < N; f++) if (h[f] > h[fDinh]) fDinh = f;
  const nen = Math.min(h0, hEnd), cao = h[fDinh] - nen, nguong = nen + cao * 0.25;
  let fDau = fDinh; while (fDau > 0 && h[fDau - 1] > nguong) fDau--;
  let fCham = fDinh; while (fCham < N - 1 && h[fCham + 1] > nguong) fCham++;
  // hông : bỏ đường bay (nội suy độ cao giữa lúc rời đất và lúc chạm đất), giữ phần ngồi xuống / đứng lên
  const out = new Float32Array(N * 3);
  for (let f = 0; f < N; f++) {
    let bay = 0;
    if (f > fDau && f < fCham) { const a = h[fDau] + (h[fCham] - h[fDau]) * (f - fDau) / (fCham - fDau); bay = h[f] - a; }
    for (let c = 0; c < 3; c++) out[f * 3 + c] = hip[f * 3 + c] - [len.x, len.y, len.z][c] * bay;
  }
  const tracks = clip.tracks.filter(t => t.name !== 'Hip.position');
  tracks.push(new THREE.VectorKeyframeTrack('Hip.position', Float32Array.from(times), out));
  return { clip: new THREE.AnimationClip(clip.name, clip.duration, tracks), batDau: times[fDau], dinh: times[fDinh], tiepDat: times[fCham], ket: times[N - 1], doCao: cao, dt };
}
