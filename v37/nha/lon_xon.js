// Sự lộn xộn của phố : bó dây điện, dây mạng chạy dọc mặt nhà (võng, chéo, cuộn thừa, dây rẽ vào nhà) và vết bẩn trên tường.
// ds = [{ K: { a, u, r }, w, N }] như trong thanh_pho.js (đơn vị map, trục y về phía bắc) ; mọi số khác tính bằng mét.
import * as THREE from 'three';
import { caoTang } from './nha.js';
const T = 39.37, kep = (v, a, b) => Math.max(a, Math.min(b, v));
let hat = 1; const R = () => (hat = hat * 16807 % 2147483647) / 2147483647, gieo = n => { hat = 1 + Math.abs(Math.round(n)) % 2147483000; for (let i = 0; i < 3; i++) R(); };

// nhà liền nhau cùng một mặt phố xếp thành dãy, từ trái sang phải
export function xepDay(ds) {
  const O = new Map(), k = (x, y) => Math.floor(x / 80) + ',' + Math.floor(y / 80), sau = new Map(), truoc = new Set(); for (const e of ds) { const [x, y] = e.K.a, q = k(x, y); O.has(q) ? O.get(q).push(e) : O.set(q, [e]); }
  for (const e of ds) { const [x, y] = [0, 1].map(i => e.K.a[i] + e.K.u[i] * e.w * T); let t = null, g = 1.8 * T; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const f of O.get(k(x + i * 80, y + j * 80)) || []) { if (f === e || truoc.has(f)) continue; const d = Math.hypot(f.K.a[0] - x, f.K.a[1] - y); if (d < g && f.K.r[0] * e.K.r[0] + f.K.r[1] * e.K.r[1] > .9) { g = d; t = f; } } if (t) { sau.set(e, t); truoc.add(t); } }
  const D = []; for (const e of ds) if (!truoc.has(e)) { const q = []; for (let f = e; f; f = sau.get(f)) q.push(f); D.push(q); } return D;
}
const raTruoc = e => { const F = e.N.l?.[0], M = e.N.t1?.mai, B = e.N.t1?.bien || e.N.bia?.length; return kep(Math.max(B ? .5 : .3, M ? (M.ra || 1) * .75 : 0, F && (F.k === 'bc' || F.lca) ? (F.ra ?? 1) + .12 : 0), .3, 1.6); };

function ong(o, P, r, m) {   // dây : ống ba cạnh
  const n = P.length, V = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let x = b[0] - a[0], z = b[2] - a[2]; const l = Math.hypot(x, z), q = Math.hypot(x, b[1] - a[1], z) || 1; [x, z] = l < .3 * q ? [1, 0] : [x / l, z / l]; for (let j = 0; j < 3; j++) { const t = j * 2.0944 + .5236, c = Math.cos(t) * r, s = Math.sin(t) * r; V.push(l < .3 * q ? [P[i][0] + c, P[i][1], P[i][2] + s] : [P[i][0] - z * c, P[i][1] + s, P[i][2] + x * c]); } }
  const k = o.P.length / 3; V.forEach((v, i) => { o.P.push(...v); const g = m * [1, 1.25, .7][i % 3]; o.C.push(g, g, g * 1.03); }); for (let i = 0; i + 1 < n; i++) for (let j = 0; j < 3; j++) { const a = k + i * 3 + j, b = k + i * 3 + (j + 1) % 3; o.I.push(a, a + 3, b, b, a + 3, b + 3); }
}

// TN : chỗ luồn đã soi cho từng nhà (tp/cot_sua.json, khóa « x,y » góc trái mặt tiền) = [z đầu trái, z đầu phải, cách tường, cao dây men trái, phải, rồi từng chỗ mắc s, z, o] ; 0 = nhà này không luồn được
export function dungDayNha(ds, { vl, them, HE, it = 0, lay = () => true, TN = {} }) {
  const tn = e => TN[Math.round(e.K.a[0]) + ',' + Math.round(e.K.a[1])];
  const vat = vl(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 1);
  for (const D of xepDay(ds)) {
    if (D.length < 2) continue; gieo(D[0].K.a[0] * 3 + D[0].K.a[1] * 7);
    const M = []; let z = 4.5 + R() * .5; D.forEach((e, i) => { z = kep(z + (R() - .5) * .7, 4.15, 5.7); const ra = e => tn(e) ? tn(e)[2] : raTruoc(e), o = i ? Math.max(ra(e), ra(D[i - 1])) : ra(e), t = tn(e) || i && tn(D[i - 1]); if (t) z = tn(e) ? t[0] : t[1]; M.push({ e, s: .02, o, z }); }); const c = D[D.length - 1]; M.push({ e: c, s: c.w, o: tn(c) ? tn(c)[2] : raTruoc(c), z: tn(c) ? tn(c)[1] : z + .1 });
    const so = it ? 5 : 11, soi = Array.from({ length: so }, () => ({ a: (R() - .5) * .3, b: (R() - .5) * .34, r: R() < .2 ? .019 : .006 + R() * .007, m: .012 + R() * .02 }));
    const V = (e, s, o, zz) => [e.K.a[0] + (e.K.u[0] * s + e.K.r[0] * o) * T, HE + zz * T, -(e.K.a[1] + (e.K.u[1] * s + e.K.r[1] * o) * T)], vong = (p, q, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 4 * d * T * t * (1 - t), p[2] + (q[2] - p[2]) * t]; });
    let o = null, dem = 0; const xong = () => { if (o?.P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.C, 3)); g.setIndex(o.I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, vat); m.name = 'day_nha'; them(m, 3600, g.boundingSphere); } o = { P: [], C: [], I: [] }; dem = 0; }; xong();
    for (let i = 0; i + 1 < M.length; i++) {
      const A = M[i], B = M[i + 1], w = A.e.w; const S = tn(A.e); if (!lay(A.e) || S === 0) continue; if (++dem > 10) xong();
      for (const y of soi) { if (R() < .06) continue; const lech = R() < .16 ? (R() - .5) * (S ? .4 : 1.1) : 0; ong(o, vong(V(A.e, A.s, A.o + y.a * .6, A.z + y.b), V(B.e, B.s, B.o + y.a * .6, B.z + y.b + lech), S ? Math.min(.2, w * (.012 + R() * .035)) + (R() < .15 ? .08 + R() * .12 : 0) : w * (.012 + R() * .035) + (R() < .15 ? .25 + R() * .3 : 0), w > 3 ? 6 : 4), y.r * T, y.m); }
      if (!S && i + 3 < M.length && R() < .5) { const C = M[i + 2 + (R() < .4)]; ong(o, vong(V(A.e, A.s, A.o + .1, A.z + .5 + R() * .8), V(C.e, C.s, C.o + .1, C.z - .1), .3 + R() * .5, 9), .009 * T, .015); }   // dây căng qua hai ba nhà
      if (S) for (let j = 5; j + 2 < S.length; j += 3) { const [s1, z1, o1] = S.slice(j, j + 3), s = kep(s1 + (R() - .5) * .3, .05, w - .05), t = s / w; ong(o, vong(V(A.e, s, A.o + (B.o - A.o) * t, A.z + (B.z - A.z) * t), V(A.e, s1, o1, z1), .02, 4), .006 * T, .02); }   // dây rẽ vào nhà, dừng ở mặt tường
      else for (let j = 0; j < (it ? 1 : 2); j++) { const s = w * (.08 + R() * .84), t = s / w, zb = A.z + (B.z - A.z) * t, ob = A.o + (B.o - A.o) * t; ong(o, vong(V(A.e, s, ob, zb), V(A.e, kep(s + (R() - .5) * 1.4, .06, w - .06), .06, zb - .5 + R() * .9), .12 + R() * .2, 4), .006 * T, .02); }   // dây rẽ vào nhà
      const cao = caoTang(A.e.N).reduce((a, b) => a + b, 0); const men = R() < .5, hS = S && S[men ? 3 : 4]; if (cao > 7 && (S ? hS > A.z + 1 : R() < .55)) { const s = men ? .07 : w - .07, h = S ? hS : Math.min(cao - .6, 6.6 + R() * 5), P = []; for (let j = 0; j <= 6; j++) P.push(V(A.e, s + (j && j < 6 ? (R() - .5) * .05 : 0), .05 + (j ? 0 : .3), A.z + (h - A.z) * j / 6)); ong(o, P, .008 * T, .02); }   // dây men theo mép tường
      if (!it && R() < .22) { const s = .3 + R() * (w - .6), t = s / w, y0 = A.z + (B.z - A.z) * t - .24, ob = A.o + (B.o - A.o) * t + .03, r0 = .15 + R() * .1; for (let q = 0; q < 4; q++) { const r = r0 + (R() - .5) * .05, x = (R() - .5) * .05; ong(o, Array.from({ length: 13 }, (_, j) => V(A.e, s + x + Math.cos(j / 12 * 6.2832) * r, ob + (R() - .5) * .02, y0 + x + Math.sin(j / 12 * 6.2832) * r * 1.15)), .007 * T, .015); } }   // cuộn dây thừa
    }
    xong();
  }
}

// ---- vết bẩn : tấm trong suốt áp trên tường ; bốn ô : nước chảy từ trên, bẩn chân tường, mốc loang, vệt rỉ dưới mép sàn
let ANH_BAN; function anhBan() {
  if (ANH_BAN) return ANH_BAN; const S = 512, cv = document.createElement('canvas'); cv.width = S * 2; cv.height = S * 2; const g = cv.getContext('2d'); gieo(991);
  const o = (i, f) => { g.save(); g.beginPath(); g.rect(i % 2 * S, (i >> 1) * S, S, S); g.clip(); g.translate(i % 2 * S, (i >> 1) * S); f(); g.restore(); }, soc = (n, a, y1, r1) => { for (let i = 0; i < n; i++) { const x = R() * S, r = 1 + R() * R() * r1, h = S * (.12 + R() * R() * y1), q = g.createLinearGradient(0, 0, 0, h), k = a * (.3 + R() * .7); q.addColorStop(0, `rgba(255,255,255,${k})`); q.addColorStop(.35, `rgba(255,255,255,${k * .55})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; for (let e = -S; e <= S; e += S) { g.beginPath(); g.moveTo(x + e - r, 0); g.lineTo(x + e + r, 0); g.quadraticCurveTo(x + e + r * .8, h * .6, x + e + r * .2, h); g.lineTo(x + e - r * .2, h); g.quadraticCurveTo(x + e - r * .7, h * .5, x + e - r, 0); g.fill(); } } },
    dam = (n, a, f, r1) => { for (let i = 0; i < n; i++) { const x = R() * S, y = f() * S, r = 4 + R() * R() * r1, k = a * R(); for (let e = -S; e <= S; e += S) { const q = g.createRadialGradient(x + e, y, 0, x + e, y, r); q.addColorStop(0, `rgba(255,255,255,${k})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x + e - r, y - r, r * 2, r * 2); } } };
  o(0, () => { soc(150, .34, .85, 9); dam(90, .22, () => R() * R() * .3, 60); }); o(1, () => { const q = g.createLinearGradient(0, S, 0, 0); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(.25, 'rgba(255,255,255,.2)'); q.addColorStop(.8, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); dam(260, .3, () => 1 - R() * R() * .75, 50); });
  o(2, () => dam(240, .16, () => .1 + R() * .8, 80)); o(3, () => { soc(190, .55, 1.1, 7); dam(60, .3, R, 40); });
  ANH_BAN = new THREE.CanvasTexture(cv); ANH_BAN.anisotropy = 4; return ANH_BAN;
}
export function dungVetBan(ds, { vl, them, HE }) {
  const vat = vl(new THREE.MeshBasicMaterial({ map: anhBan(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }), 1), NAU = [.045, .036, .024], DEN = [.02, .021, .019], RI = [.11, .05, .02];
  for (let i = 0; i < ds.length; i += 24) {
    const P = [], U = [], C = [], I = []; for (const e of ds.slice(i, i + 24)) {
      const { K, w, N } = e; if (K.cong) continue; gieo(K.a[0] * 5 + K.a[1] * 11); const cu = N.cu ?? .4, a0 = .3 + cu * .75, H = caoTang(N), zn = (N.t1?.bac ?? 1) * .16, L = N.l || [], lui = N.t1?.lui || 0; if (lui > .5) continue;
      const tam = (s0, s1, z0, z1, o, k, a, m, daiO) => { const n = P.length / 3, l = R(), u = (s1 - s0) / daiO, x0 = k % 2 * .5, y1 = 1 - (k >> 1) * .5; let c = 0; while (c < u - 1e-3) { const t0 = c, t1 = Math.min(u, Math.floor(c + l + 1e-6) + 1 - l), f0 = (t0 + l) % 1, f1 = f0 + t1 - t0, q = P.length / 3; for (const [t, f, z, v] of [[t0, f0, z0, 0], [t1, f1, z0, 0], [t1, f1, z1, 1], [t0, f0, z1, 1]]) { const s = s0 + t * daiO; P.push(K.a[0] + (K.u[0] * s + K.r[0] * o) * T, HE + z * T, -(K.a[1] + (K.u[1] * s + K.r[1] * o) * T)); U.push(x0 + kep(f, .004, .996) * .5, y1 - .5 + (.004 + v * .992) * .5); C.push(...m, Math.min(1, a)); } I.push(q, q + 1, q + 2, q, q + 2, q + 3); c = t1; } };
      let z = zn; H.forEach((h, j) => { const F = j ? L[j - 1] || L[L.length - 1] || {} : null, kinh = F && (F.k === 'kinh' || /kinh/.test(F.cua?.k || '') && F.k !== 'bc'), dinh = j === H.length - 1;
        if (j) { tam(0, w, z + h - Math.min(h, dinh ? 2.4 : 1.7), z + h, .04, 0, a0 * (kinh ? .35 : dinh ? .95 : .7), DEN, 3.2); if (!kinh) tam(0, w, z, z + h, .04, 2, a0 * .7, NAU, 4);
          const d = F.lca ? F.lca.d || 0 : F.k === 'bc' ? F.vd ?? .28 : 0, ra = F.ra ?? 1, [p, q] = F.lca?.s || F.r || [0, 1]; if (d && !F.lca?.rang && (F.lca || !F.h || F.h === 'thang')) tam(p * w + .03, q * w - .03, F.lca ? z - d : z + .05 - d, F.lca ? z : z + .05, ra + .015, 3, a0 * 1.1, R() < .3 ? RI : DEN, 2.6); }
        z += h; });
      tam(0, w, 0, 1.1, .045, 1, a0 * .8, NAU, 3.4);
    }
    if (!I.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, vat); m.name = 'vet_ban'; m.renderOrder = 2; them(m, 5200, g.boundingSphere);
  }
}
