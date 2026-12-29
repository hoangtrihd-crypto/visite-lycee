// Dán ảnh mặt tiền (ChatGPT vẽ lại) lên tòa lớn dựng riêng : mỗi tòa một tờ webp cạnh file, mỗi mảnh là một ô chữ nhật có độ lùi, độ nhô riêng, thành bên kéo màu viền.
import * as THREE from 'three';
// rong, cao : cỡ tờ ảnh ; o : { tên : [x, y, rộng, cao] } trong tờ
export function toAnh({ sang, them, vl, maxAniso = 4 }, url, rong, cao, o) {
  const P = [], U = [], C = [], I = [];
  const to = (b, V, uv, n, toi) => { const k = P.length / 3, S = sang(n[0], n[1], n[2]).map(v => Math.min(255, v * 250 * toi)); V.forEach((v, i) => { P.push(...b.ra(...v)); U.push(uv[i][0] / rong, 1 - uv[i][1] / cao); C.push(...S); }); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  // khung cho một mặt : hàm nội suy từng đoạn ảnh (0..1 trong ô) → mét, theo ngang và theo cao
  const noi = L => v => { for (let i = 0; i + 1 < L.length; i++) if (v <= L[i + 1][0] || i + 2 === L.length) { const [a, p] = L[i], [e, q] = L[i + 1]; return p + (q - p) * (v - a) / (e - a); } };
  const mat = (b, ten, S, Z) => { const [x, y, w, h] = o[ten], fs = noi(S), fz = noi(Z);
    // mảnh [u0,u1,v0,v1] (0..1, v từ trên xuống) đặt cách tường d mét ; ke : lùi/nhô so với d0 thì vẽ thêm bốn thành
    const m = (u0, u1, v0, v1, d, { d0 = null, toi = 1, tren = toi } = {}) => { const cz = [v0, ...Z.map(q => q[0]).filter(v => v > v0 + 1e-6 && v < v1 - 1e-6).sort((a, e) => a - e), v1], s0 = fs(u0), s1 = fs(u1), X = u => x + u * w, Y = v => y + v * h, g = .5 / w;
      for (let i = 0; i + 1 < cz.length; i++) to(b, [[s0, fz(cz[i + 1]), d], [s1, fz(cz[i + 1]), d], [s1, fz(cz[i]), d], [s0, fz(cz[i]), d]], [[X(u0), Y(cz[i + 1])], [X(u1), Y(cz[i + 1])], [X(u1), Y(cz[i])], [X(u0), Y(cz[i])]], b.ro, toi);
      if (d0 === null || Math.abs(d - d0) < .01) return; const zt = fz(v0), zd = fz(v1), nho = d > d0, [p, q] = nho ? [d0, d] : [d, d0], R = b.rs, am = R.map(v => -v), e = nho ? 1 : -1, um = [X(u0) + 2 * e, X(u1) - 2 * e], ym = [Y(v0) + 2 * e, Y(v1) - 2 * e];
      const ben = (s, tr, n) => { const V = tr ? [[s, zd, p], [s, zd, q], [s, zt, q], [s, zt, p]] : [[s, zd, q], [s, zd, p], [s, zt, p], [s, zt, q]], ux = tr === (s === s0) === (e > 0) || true ? (s === s0 ? um[0] : um[1]) : 0; to(b, V, [[ux, Y(v1)], [ux + g, Y(v1)], [ux + g, Y(v0)], [ux, Y(v0)]], n, toi * .92); };
      ben(s0, nho, nho ? am : R); ben(s1, !nho, nho ? R : am);
      const ng = (z, len, yy, t) => to(b, len ? [[s0, z, q], [s1, z, q], [s1, z, p], [s0, z, p]] : [[s0, z, p], [s1, z, p], [s1, z, q], [s0, z, q]], [[X(u0), yy], [X(u1), yy], [X(u1), yy + .5], [X(u0), yy + .5]], [0, len ? 1 : -1, 0], t);
      ng(zt, nho, ym[0], nho ? 1 : .75 * tren); ng(zd, !nho, ym[1], nho ? .75 : toi); };
    return m; };
  const nam = (b, ten, s0, s1, z, o0, o1, toi = .8) => { const [x, y, w, h] = o[ten]; to(b, [[s0, z, o0], [s1, z, o0], [s1, z, o1], [s0, z, o1]], [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], [0, -1, 0], toi); };
  const dong = ten => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 3, true)); g.setIndex(I); g.computeBoundingSphere();
    const t = new THREE.TextureLoader().load(url, () => document.dispatchEvent(new Event('nha_hinh'))); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, maxAniso); const a = new THREE.Mesh(g, vl(new THREE.MeshBasicMaterial({ map: t, vertexColors: true }), 1)); a.name = ten; them(a); };
  // tường có lỗ : phần đặc quanh các ô, rồi từng ô lùi vào
  const tuong = (m, u0, u1, v0, v1, d, lo, sau, k = {}) => { const Us = [...new Set([u0, u1, ...lo.flatMap(q => [q[0], q[1]])])].sort((a, e) => a - e), Vs = [...new Set([v0, v1, ...lo.flatMap(q => [q[2], q[3]])])].sort((a, e) => a - e);
    for (let j = 0; j + 1 < Vs.length; j++) { let s = null; for (let i = 0; i < Us.length; i++) { const g = i + 1 < Us.length && !lo.some(q => (Us[i] + Us[i + 1]) / 2 > q[0] && (Us[i] + Us[i + 1]) / 2 < q[1] && (Vs[j] + Vs[j + 1]) / 2 > q[2] && (Vs[j] + Vs[j + 1]) / 2 < q[3]); if (g && s === null) s = Us[i]; if (!g && s !== null) { m(s, Us[i], Vs[j], Vs[j + 1], d, k); s = null; } } }
    for (const q of lo) m(...q, d - (q[4] ?? sau), { d0: d, ...k }); };
  return { mat, nam, dong, tuong };
}
