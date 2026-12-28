// Tòa lớn đặc trưng của thành phố, dựng lại theo ảnh Street View 6/2025 (28/12/2026) : Nhà khách Bạch Đằng, Viettel, nhà trắng kiểu Pháp (bộ phận một cửa).
// Mỗi hàm nhận C = congCu(...) và số đo [đầu trái, đầu phải, sâu] ; s = trái sang phải khi nhìn từ phố, z = cao (m), o = nhô ra phố (m). Bề ngang và cao đo bằng giao hai tia nhìn. Đoán : mặt sau.
const CK = '#1e2830', KH = '#2c3438';
function boDo(C) {
  const { luu, tra, xoay, son } = C; let b, D;
  const H = {
    chu: (...q) => C.chuV(...q, { nen: 'khong' }),
    mo() { [b, D] = C.mo(); return [b, D]; },
    // bốn mặt một khối đặt ở khung hiện tại
    quanh(w, sau, f) { const K = luu(); for (let i = 0; i < 4; i++) { tra(K); f(i, xoay(i, w, sau)); } tra(K); },
    // dời khung : sang phải ds, ra phố do
    doi(ds, dv) { const [g, r, n, t] = luu(); C.tra([g.map((v, k) => v + (r[k] * ds + n[k] * dv) * t), r, n, t]); },
    // kính lùi trong lỗ, đố giữa
    kinh(a, e, c, d, o, { k = '#2a3a44', kh = KH, dung = 1, ngang = 0 } = {}) {
      b.tam(a, e, c, d, o, ['kinh_o', k, k]); const m = son(kh), r = .035;
      for (let i = 0; i <= dung + 1; i++) { const x = a + (e - a) * i / (dung + 1); b.hop(Math.max(a, x - r), Math.min(e, x + r), c, d, o, o + .05, m, 'btd'); }
      for (const z of [c, ...Array.from({ length: ngang }, (_, i) => c + (d - c) * (i + 1) / (ngang + 1)), d]) b.hop(a, e, Math.max(c, z - r), Math.min(d, z + r), o, o + .05, m, 'blr');
    },
    // viền chữ nhật nổi
    khungNoi(a, e, c, d, o, m, r = .09, ra = .06) { b.hop(a, e, c, c + r, o, o + ra, m, 'b'); b.hop(a, e, d - r, d, o, o + ra, m, 'b'); b.hop(a, a + r, c + r, d - r, o, o + ra, m, 'btd'); b.hop(e - r, e, c + r, d - r, o, o + ra, m, 'btd'); },
    // ô mắt cáo : viền và nan chéo mỏng
    matCao(a, e, c, d, o, m, bong) { H.khungNoi(a, e, c, d, o, m, .08, .07); b.tam(a + .08, e - .08, c + .08, d - .08, o + .01, bong); const w = e - a - .16, h = d - c - .16, x0 = a + .08, z0 = c + .08, g = .34, r = .05; for (let k = g / 2; k < w + h; k += g) for (const q of [0, 1]) { const s0 = Math.max(0, k - h), z1 = Math.min(h, k), s1 = Math.min(w, k), z2 = Math.max(0, k - w), f = s => q ? x0 + w - s : x0 + s, P = [[f(s0), z0 + z1], [f(s1), z0 + z2]]; if (Math.abs(s1 - s0) < .06) continue; const [A, B] = q ? [P[1], P[0]] : P; b.mat([A[0], A[1] - r, o + .035], [B[0], B[1] - r, o + .035], [B[0], B[1] + r, o + .035], [A[0], A[1] + r, o + .035], m); } },
    // gờ nhiều cấp chạy quanh khối ; cap = [[cao, đua]…]
    go(w, sau, z, cap, m) { for (const [h, ra] of cap) { b.hop(-ra, w + ra, z, z + h, -sau - ra, ra, m, ''); z += h; } return z; },
    // cửa đỉnh tròn khoét trong mảng tường [a, e] × [c, d] : tâm s, đáy z0, bán kính r, đỉnh zt
    tuongVom(a, e, c, d, o, m, L, day = .22) { D.tuong([[a, c], [e, c], [e, d], [a, d]], L.map(([s, z0, r, zt]) => D.vom(s, z0, zt - r, r, 10)), o, m, day); },
    kinhVom(s, z0, r, zt, o, { k = '#2a3a44', kh = KH, ngang = 1 } = {}) { const zs = zt - r, m = son(kh); b.tam(s - r, s + r, z0, zs, o, ['kinh_o', k, k]); D.tamGiac(D.cung(s, zs, r, 10).map(q => [...q, o]), ['son', k]); b.hop(s - r, s + r, zs - .04, zs + .04, o, o + .05, m, 'blr'); for (const x of [-r * .5, 0, r * .5]) b.hop(s + x - .025, s + x + .025, z0, zs, o, o + .05, m, 'btd'); for (let i = 1; i <= ngang; i++) { const z = z0 + (zs - z0) * i / (ngang + 1); b.hop(s - r, s + r, z - .03, z + .03, o, o + .05, m, 'blr'); } for (const g of [.25, .5, .75]) { const a = Math.PI * g; D.thanh([s + Math.cos(a) * r * .42, zs + Math.sin(a) * r * .42], [s + Math.cos(a) * r, zs + Math.sin(a) * r], .05, o, o + .05, m); } D.vanh(s, zs, r * .38, r * .44, o, o + .05, m, 8); },
    // nửa cột tròn áp tường
    cot(s, o, z0, z1, r0, r1, m, n = 7) { const q = (r, i) => { const a = Math.PI * (i / n - .5); return [s + Math.sin(a) * r, o + Math.cos(a) * r]; }; for (let i = 0; i < n; i++) { const [a, e, c, d] = [q(r0, i), q(r0, i + 1), q(r1, i + 1), q(r1, i)]; b.mat([a[0], z0, a[1]], [e[0], z0, e[1]], [c[0], z1, c[1]], [d[0], z1, d[1]], m); } },
    // lan can con tiện vuông mảnh
    lanCan(a, e, z, o, m, h = .9, buoc = .24) { b.hop(a, e, z, z + .12, o - .1, o + .1, m, ''); b.hop(a, e, z + h - .12, z + h, o - .12, o + .12, m, ''); const n = Math.max(2, Math.round((e - a) / buoc)); for (let i = 0; i < n; i++) { const x = a + (e - a) * (i + .5) / n; b.hop(x - .055, x + .055, z + .12, z + h - .12, o - .055, o + .055, m, 'tdb'); } },
    song(a, e, z, o, m, h = .95) { const n = Math.round((e - a) / .16); for (let i = 0; i <= n; i++) { const x = a + (e - a) * i / n; b.tam(x - .013, x + .013, z, z + h, o, m); } b.hop(a, e, z + h - .03, z + h + .03, o - .03, o + .03, m, ''); b.hop(a, e, z + .06, z + .1, o - .015, o + .015, m, ''); },
    bac(a, e, o0, n, cao, rong, m, z0 = 0) { for (let k = 0; k < n; k++) b.hop(a, e, z0, z0 + cao * (n - k), o0, o0 + rong * (k + 1), m, 'b'); },
    // chữ nổi có chân đỡ trên mái
    co(s, o, z, nghieng = .15) { D.tien(s, o, 0, [[.04, 0], [.03, z + 1.3]], son('#d8dadc'), 6); const q = [[s, z + .1, o], [s + 1.1, z - .35, o + nghieng], [s + 1.1, z + .6, o + nghieng], [s, z + 1.15, o]], m = son('#d0221a'); b.mat(...q, m); b.mat(q[1], q[0], q[3], q[2], m); },
  };
  return H;
}

// ================ Nhà khách Bạch Đằng : đế hai tầng đá kem, năm tầng trắng tân cổ điển, mái dốc đá đen
export function nhaKhach(C, { de, thap }) {
  const H = boDo(C), { khung, luu, tra, son, bong } = C, [b, D] = H.mo();
  const KEM = ['s_nhe', '#cfb27e'], KV = son('#ecd6aa'), DA = ['da_che', '#4a3a34'], TR = son('#e2e5e8'), TV = son('#fcfcfb'), XAM = son('#f6f7f8'), XK = '#24505a';
  const KS = ['s_nhe', '#e3c994'], doc = [9.35, 13.2, 17.05, 20.9, 24.75], G = 25.7, T8 = 29.4;
  // ---- đế
  { const w = khung(de[0], de[1]), sau = de[2], n = 9, c = w / n, CUA = [1, 2, 6, 7];
    H.quanh(w, sau, (i, l) => {
      const N = i % 2 ? 4 : n, q = l / N, xa = i === 2; b.tangZ = [0, 8.2];
      if (xa) { b.tam(0, l, 0, 8.2, 0, KEM); return; }
      const L1 = [], L2 = [], V = [];
      for (let j = 0; j < N; j++) { const x = q * (j + .5), cua = !i && CUA.includes(j); if (i === 3 && j === 1) continue; L1.push([x - 1, x + 1, cua ? .9 : .75, cua ? 3.55 : 3.6]); if (cua) V.push([x, 4.85, 1, 7.25]); else L2.push([x - 1, x + 1, 5, 7.1]); }
      b.tuong(0, l, 0, 4.35, 0, KEM, L1, .3); for (const [a, e, z0, z1] of L1) H.kinh(a, e, z0, z1, -.28, { k: i || !CUA.includes(Math.floor(a / q)) ? XK : '#1c1a1c', kh: '#1e2224', dung: 1 });
      if (V.length) { for (let j = 0; j < N; j++) { const v = CUA.indexOf(j), a = q * j, e = a + q; if (v < 0) b.tuong(a, e, 4.35, 8.2, 0, KEM, L2.filter(p => p[0] > a && p[1] < e), .3); else H.tuongVom(a, e, 4.35, 8.2, 0, KEM, [V[v]], .3); } } else b.tuong(0, l, 4.35, 8.2, 0, KEM, L2, .3);
      for (const [a, e, z0, z1] of L2) { H.kinh(a, e, z0, z1, -.28, { k: '#27434c', kh: '#1e2224', dung: 1, ngang: 0 }); b.hop(a - .12, e + .12, z1, z1 + .12, 0, .1, KV, 'b'); }
      for (const [x, z0, r, zt] of V) { H.kinhVom(x, z0, r, zt, -.28, { k: '#27434c', kh: '#1e2224' }); D.vanh(x, zt - r, r, r + .1, 0, .07, KV, 10); for (let g = 0; g < 7; g++) { const a = Math.PI * (g + .5) / 7; D.thanh([x + Math.cos(a) * (r + .1), zt - r + Math.sin(a) * (r + .1)], [x + Math.cos(a) * (r + .52), zt - r + Math.sin(a) * (r + .52)], .035, 0, .045, KV); } }
      // trụ áp tường có bệ đá, đầu cột, bông hoa
      for (let j = 0; j <= N; j++) { const x = Math.min(l - .5, Math.max(.5, q * j)); b.hop(x - .5, x + .5, 1.05, 7.35, 0, .32, KS, 'btd'); b.hop(x - .62, x + .62, 0, .95, 0, .5, DA, 'bd'); b.hop(x - .55, x + .55, .95, 1.1, 0, .42, DA, 'bd'); b.hop(x - .56, x + .56, 7.05, 7.17, 0, .38, KV, 'b'); b.hop(x - .6, x + .6, 7.35, 7.55, 0, .44, KV, 'b'); b.hop(x - .52, x + .52, 7.55, 8, 0, .34, KS, 'b'); b.hop(x - .66, x + .66, 8, 8.2, 0, .52, KV, 'b'); D.tamGiac(D.tron(x, 6.15, .17, 10).map(p => [...p, .345]), KV); D.vanh(x, 6.15, .19, .24, .32, .37, KEM, 8, 0, 2 * Math.PI); for (const s of [-.28, .28]) b.hop(x + s - .025, x + s + .025, 1.3, 5.6, .32, .345, KV, 'btd'); }
      b.hop(0, l, 4.15, 4.4, 0, .12, KV, 'b'); if (i) b.hop(0, l, 0, .7, 0, .1, DA, 'b');
    });
    b.tangZ = [8.2, 9.3]; H.go(w, sau, 8.2, [[.18, .2], [.22, .36], [.2, .55], [.34, .85], [.12, .95]], KV); bong(9.28, ['bt_loang', '#c8b48c'], -.9, w + .9, -sau - .9, .9);
    // bồn cây, bậc cấp trước bốn cửa
    for (const [a, e] of [[0, 1], [3, 6], [8, 9]]) { b.hop(c * a + .5, c * e - .5, 0, .42, .3, 1.5, DA, 'bd'); bong(.43, son('#4e6a34'), c * a + .6, c * e - .6, .4, 1.4); for (let j = a; j < e; j++) for (const t of [.3, .7]) C.bui(c * (j + t), .95, .42, .34 + ((j * 7 + t * 10) % 3) * .07, ['#3f6a34', '#54783a', '#47702c'][j % 3]); }
    for (const [a, e] of [[1, 3], [6, 8]]) { H.bac(c * a + .5, c * e - .5, .1, 6, .15, .3, son('#5a4e4a')); for (const x of [c * a, c * (a + 1), c * e]) { b.hop(x - .55, x + .55, 0, .95, .4, 1.9, DA, 'bd'); b.hop(x - .62, x + .62, .95, 1.05, .3, 1.98, DA, ''); }
      // mái kính đua trên hai cửa, giá sắt uốn
      const x0 = c * a - .1, x1 = c * e + .1; b.mat([x0, 4.35, 1.75], [x1, 4.35, 1.75], [x1, 4.62, .1], [x0, 4.62, .1], ['kinh_o', '#1f3a34', '#2c5048']); b.mat([x1, 4.33, 1.75], [x0, 4.33, 1.75], [x0, 4.6, .1], [x1, 4.6, .1], son('#20302c')); b.hop(x0, x1, 4.22, 4.4, 1.7, 1.78, son('#16201e'), ''); { const n = 26; for (let j = 0; j < n; j++) D.tamGiac(D.cung(x0 + (x1 - x0) * (j + .5) / n, 4.23, -.13, 5).map(p => [...p, 1.785]), son('#16201e')); }
      for (const x of [x0 + .12, c * (a + 1), x1 - .12]) { b.hop(x - .03, x + .03, 4.3, 4.36, .1, 1.7, son('#16201e'), ''); b.hop(x - .03, x + .03, 3.3, 4.3, .36, .42, son('#16201e'), ''); for (let g = 0; g < 6; g++) { const f = t => { const u = Math.PI / 2 * t / 6; return [.4 + 1.15 * Math.sin(u), 3.35 + .95 * (1 - Math.cos(u))]; }, [p, r] = f(g), [p1, r1] = f(g + 1); for (const y of [0, .06]) { const A = [[x - .03 + y, r, p], [x - .03 + y, r1, p1], [x - .03 + y, r1 + .09, p1], [x - .03 + y, r + .09, p]]; b.mat(...(y ? [...A].reverse() : A), son('#16201e')); } b.mat([x - .03, r, p], [x + .03, r, p], [x + .03, r1, p1], [x - .03, r1, p1], son('#16201e')); } } }
    // biển gỗ nâu
    { const a = c * 3 - .25, e = c * 6 + .25; b.hop(a, e, 3.75, 5.25, .5, .72, son('#5a2a22'), ''); H.khungNoi(a, e, 3.75, 5.25, .72, son('#f0ece4'), .06, .02); for (let j = 1; j < 62; j++) b.tam(a + (e - a) * j / 62 - .02, a + (e - a) * j / 62 + .02, 3.82, 5.18, .725, son('#4a201a')); H.chu(a + .7, e - .7, 4.2, 5.05, .74, 'NHÀ KHÁCH BẠCH ĐẰNG', '#ffffff'); H.chu(a + 3, e - 7, 3.86, 4.1, .74, '89 Bạch Đằng', '#ffffff'); for (let j = 0; j < 5; j++) { const x = a + 1 + (e - a - 2) * j / 4; b.hop(x - .02, x + .02, 5.25, 5.7, .55, .6, son('#22262a'), ''); b.hop(x - .13, x + .13, 5.66, 5.76, .6, 1, son('#22262a'), ''); } }
    // cổng cong bên phải, cột kem và trán vòm
    { const K = luu(); H.doi(w, -5.5); b.tangZ = [0, 4.4]; for (const x of [.8, 5.2]) for (const o of [0, -2.6]) { b.hop(x - .32, x + .32, .9, 3.5, o - .32, o + .32, KEM, 'td'); b.hop(x - .42, x + .42, 0, .9, o - .42, o + .42, DA, 'd'); b.hop(x - .42, x + .42, 3.5, 3.65, o - .42, o + .42, KV, ''); } b.hop(.1, 5.9, 3.65, 4.3, -3.2, .6, KEM, ''); b.hop(-.05, 6.1, 4.3, 4.5, -3.4, .8, KV, ''); D.tamGiac(D.cung(3, 4.5, 1.5, 12).map(([x, z]) => [x, 4.5 + (z - 4.5) * .6, .55]), KEM); { const p = D.cung(3, 0, 1.6, 12); for (let j = 0; j < 12; j++) b.mat([p[j][0], 4.5 + p[j][1] * .6, .7], [p[j][0], 4.5 + p[j][1] * .6, -2.9], [p[j + 1][0], 4.5 + p[j + 1][1] * .6, -2.9], [p[j + 1][0], 4.5 + p[j + 1][1] * .6, .7], KV); } for (let x = .5; x < 5.7; x += .3) b.hop(x - .07, x + .07, 4.14, 4.28, .6, .7, KV, 'b'); tra(K); }
  }
  C.dong('bd_nha_khach_de');
  return thapNhaKhach(C, thap, { TR, TV, XAM, doc, G, T8 });
}
function thapNhaKhach(C, thap, { TR, TV, XAM, doc, G, T8 }) {
  const H = boDo(C), { khung, luu, tra, son, bong } = C, [b, D] = H.mo(), w = khung(thap[0], thap[1]), sau = thap[2], Z0 = 9.2, KG = '#26323c', NGOI = ['n_da', '#3c414a'];
  const so = (a, e, z0, z1, o = -.2) => H.kinh(a, e, z0, z1, o, { k: KG, kh: '#20262a', dung: 1 });
  H.quanh(w, sau, (i, l) => {
    const n = i % 2 ? 0 : 9, c = l / 9, LOG = [2, 5], VOM = [1, 2, 6, 7];
    for (let f = 0; f < 5; f++) {
      const z0 = f ? doc[f] : Z0, z1 = f < 4 ? doc[f + 1] : T8, a0 = f < 4 ? z0 + (f ? 1.25 : .7) : 26.35, a1 = f < 4 ? z0 + (f ? 3.05 : 2.6) : 28.15; b.tangZ = [z0, z1];
      if (n) { const L = [], V = [];
        for (let j = 0; j < 9; j++) { const x = c * (j + .5), r = [1, 7].includes(j) ? 1.05 : .9; if (f === 4 && !i && VOM.includes(j)) V.push([x, 25.75, .98, 28.5]); else if (!i && f < 4 && LOG.includes(j)) L.push([x - .9, x + .9, z0 + (f ? .95 : .3), a1, 1]); else L.push([x - r, x + r, a0, a1]); }
        const Lt = L.map(q => q.slice(0, 4));
        if (V.length) { let s = 0; for (const j of [...VOM, 9]) { b.tuong(s, c * j, z0, z1, 0, TR, Lt.filter(q => q[0] > s && q[1] < c * j), .22); if (j < 9) H.tuongVom(c * j, c * (j + 1), z0, z1, 0, TR, [V[VOM.indexOf(j)]], .22); s = c * (j + 1); } } else b.tuong(0, l, z0, z1, 0, TR, Lt, .22);
        for (const [a, e, p, q, lg] of L) if (!lg) { so(a, e, p, q); b.hop(a - .1, e + .1, p - .1, p, 0, .1, TV, 'b'); } else {   // hốc ban công có lan can sắt, cục nóng
          b.tam(a, e, p, q, -1.3, son('#b9b6ae')); for (const [x, y] of [[a, 1], [e, 0]]) { const G4 = [[x, p, -1.3], [x, p, -.2], [x, q, -.2], [x, q, -1.3]]; b.mat(...(y ? [...G4] : [...G4].reverse()), son('#c8c6c0'), null, .8); } b.mat([a, q, -.2], [e, q, -.2], [e, q, -1.3], [a, q, -1.3], son('#c8c6c0'), null, .55); b.mat([a, p, -.2], [e, p, -.2], [e, p, -1.3], [a, p, -1.3], son('#a8a49c')); b.tam(a + .1, a + .95, p, p + 1.95, -1.28, ['cua_kinh', '#3a4044', '#2a3034']); b.hop(e - .8, e - .08, p + .1, p + .7, -1.2, -.75, son('#d8d8d4'), ''); H.song(a, e, p, -.06, son('#1c2022'), .85); }
        for (const [x, z, r, zt] of V) { H.kinhVom(x, z, r, zt, -.2, { k: KG, kh: '#20262a' }); D.vanh(x, zt - r, r, r + .16, 0, .1, TV, 10); }
        if (!i && f && f <= 4) for (let j = 0; j < 9; j++) { const x = c * (j + .5), t0 = f < 4 ? z0 - .72 : 24.75 - .72 + .02, u = [1, 2, 6, 7].includes(j); if (u) H.matCao(x - 1.15, x + 1.15, t0, t0 + 1.35, 0, TV, son('#cfd4d8')); else H.khungNoi(x - .85, x + .85, t0 + .1, t0 + 1.3, 0, XAM, .06, .05); }
      } else if (i === 1) {   // mặt đông : hai cặp cửa sổ, vách kính cao giữa ba trụ
        const L = [.14, .24, .76, .86].map(k => [l * k - .5, l * k + .5, a0, a1]); if (f === 4) L.push([l * .5 - 1.1, l * .5 + 1.1, 26.1, 28.3]); else L.push([l * .5 - 1.05, l * .5 + 1.05, z0, z1], [l * .5 - 2.1, l * .5 - 1.6, z0, z1], [l * .5 + 1.6, l * .5 + 2.1, z0, z1]);
        b.tuong(0, l, z0, z1, 0, TR, L, .22); L.forEach(([a, e, p, q], k) => k < 4 || f === 4 ? so(a, e, p, q) : H.kinh(a, e, p, q, -.2, { k: '#22405a', kh: '#1c2c38', dung: k === 4 ? 1 : 0, ngang: 2 })); for (const k of [.19, .81]) if (f) H.khungNoi(l * k - 1.3, l * k + 1.3, z0 - .6, z0 + 1, 0, XAM, .05, .04);
      } else { const L = [.16, .27, .74, .85].map(k => [l * k - .5, l * k + .5, a0, a1]); b.tuong(0, l, z0, z1, 0, TR, L, .22); for (const q of L) so(...q); }
    }
    b.tangZ = [Z0, G];
    // cột tròn nửa thân trên bệ, trụ dẹt có rãnh ở giữa và ở góc
    const cotT = x => { b.hop(x - .72, x + .72, Z0, 11, 0, .78, TR, 'bd'); b.hop(x - .82, x + .82, 11, 11.2, 0, .9, TV, 'b'); H.khungNoi(x - .5, x + .5, 9.6, 10.8, .78, XAM, .06, .04); b.hop(x - .7, x + .7, 11.2, 11.4, 0, .74, TV, 'b'); H.cot(x, .08, 11.4, 23.9, .58, .5, TV); b.hop(x - .6, x + .6, 23.9, 24.05, 0, .68, TV, 'b'); H.cot(x, .08, 24.05, 24.5, .5, .66, TV); b.hop(x - .8, x + .8, 24.5, 24.8, 0, .84, TV, 'b'); b.hop(x - .5, x + .5, G + .5, 28.9, 0, .3, TV, 'b'); };
    const truD = (x, r = .55) => { b.hop(x - r, x + r, Z0, 24.3, 0, .2, TR, 'bd'); for (const s of [-.5, 0, .5]) b.hop(x + s * r - .07, x + s * r + .07, 11.4, 23.7, .2, .26, TV, 'btd'); b.hop(x - r - .1, x + r + .1, Z0, 11, 0, .3, TV, 'bd'); H.khungNoi(x - r * .8, x + r * .8, 9.6, 10.7, .3, XAM, .05, .03); b.hop(x - r - .08, x + r + .08, 24.3, 24.8, 0, .32, TV, 'b'); b.hop(x - r * .8, x + r * .8, G + .5, 28.9, 0, .2, TV, 'b'); };
    if (!i) { for (const j of [1, 2, 3, 6, 7, 8]) cotT(c * j); for (const j of [4, 5]) truD(c * j); truD(.5, .5); truD(l - .5, .5); }
    else if (i === 2) for (const j of [0, 3, 6, 9]) truD(Math.min(l - .5, Math.max(.5, c * j)));
    else { truD(.5, .5); truD(l - .5, .5); if (i === 1) for (const s of [-2.75, 2.75]) truD(l / 2 + s, .5); if (i === 1) for (const s of [-1.32, 1.32]) b.hop(l / 2 + s - .26, l / 2 + s + .26, Z0, 24.6, 0, .16, TV, 'bd'); }
  });
  // gờ giữa và gờ mái, đế mái dốc
  H.go(w, sau, 24.75, [[.2, .12], [.25, .22], [.3, .45], [.2, .55]], TV); H.go(w, sau, 28.75, [[.2, .12], [.2, .3], [.25, .55], [.2, .7]], TV);
  { const n = Math.round(w / .55); for (let j = 0; j < n; j++) { const x = w * (j + .5) / n; b.hop(x - .09, x + .09, 28.98, 29.15, .3, .46, TV, 'bt'); } }
  const h0 = 29.6, h1 = 33, v = 1.7; H.quanh(w, sau, (i, l) => {
    b.mat([.2, h0, -.2], [l - .2, h0, -.2], [l - v, h1, -v], [v, h1, -v], NGOI); b.hop(v - .2, l - v + .2, h1, h1 + .3, -v - .1, -v + .25, TV, ''); if (i === 2) return;
    // cửa mái đỉnh tròn ; giữa mặt tiền là khung phẳng sau chữ, giữa mặt đông là trán tròn lớn
    const cm = (x, r = .62) => { b.hop(x - r - .4, x + r + .4, h0 - .1, h0 + 1.5, -1.6, -.05, TV, 'bd'); so(x - r, x + r, h0 + .45, h0 + 1.5, -.035); D.tamGiac(D.cung(x, h0 + 1.5, r + .4, 10).map(q => [...q, -.05]), TV); D.tamGiac(D.cung(x, h0 + 1.5, r, 8).map(q => [...q, -.03]), son(KG)); const p = D.cung(x, h0 + 1.5, r + .5, 10); for (let j = 0; j < 10; j++) b.mat([...p[j], .1], [...p[j], -2], [...p[j + 1], -2], [...p[j + 1], .1], TV); D.vanh(x, h0 + 1.5, r + .3, r + .5, -.05, .1, TV, 10); };
    if (!i) { for (const k of [.05, .278, .722, .95]) cm(l * k); for (const k of [.165, .39, .61, .835]) { b.hop(l * k - 1, l * k + 1, h0, h0 + 1.9, -1.8, -.15, TV, 'bd'); so(l * k - .8, l * k + .8, h0 + .6, h0 + 1.6, -.13); } b.hop(l * .5 - 3, l * .5 + 3, h0, h0 + 2.4, -2, .02, TV, 'bd'); so(l * .5 - 2.6, l * .5 + 2.6, h0 + .9, h0 + 1.9, .04); }
    else if (i === 1) { cm(l * .19); cm(l * .81); const x = l / 2; b.hop(x - 2.6, x + 2.6, h0, h0 + .9, -2, .1, TV, 'bd'); D.tamGiac(D.cung(x, h0 + .9, 2.6, 14).map(([p, q]) => [p, h0 + .9 + (q - h0 - .9) * .85, .1]), TV); { const p = D.cung(x, 0, 2.75, 14); for (let j = 0; j < 14; j++) b.mat([p[j][0], h0 + .9 + p[j][1] * .85, .3], [p[j][0], h0 + .9 + p[j][1] * .85, -2.4], [p[j + 1][0], h0 + .9 + p[j + 1][1] * .85, -2.4], [p[j + 1][0], h0 + .9 + p[j + 1][1] * .85, .3], TV); } D.vanh(x, h0 + 1.2, .95, 1.2, .1, .25, TV, 12); D.tamGiac(D.cung(x, h0 + 1.2, .95, 10).map(q => [...q, .12]), son(KG)); for (const s of [-3.4, 3.4]) b.hop(x + s - .5, x + s + .5, h0, h0 + 2.2, -1.4, .1, TV, 'bd'); }
    else { cm(l * .2); cm(l * .8);
      // buồng thang tây nhô ra, kẻ rãnh ngang
      const a = l * .36, e = l * .64; b.tangZ = [9.3, 33.6]; b.hop(a, e, 9.3, 33.6, -.2, 1.7, TR, 'bd'); for (let z = 10.3; z < 33.4; z += .95) { b.hop(a - .02, e + .02, z, z + .05, 0, 1.72, XAM, 'btd'); } b.hop(a - .2, e + .2, 33.6, 33.9, -3, 1.95, TV, ''); b.hop(a - .1, e + .1, 0, 9.3, 0, 1.8, ['s_nhe', '#dcc190'], 'bd'); }
  });
  bong(h1 + .05, ['bt_loang', '#b4b2ac'], v, w - v, -sau + v, -v);
  // chữ nổi trên mái
  { const a = w / 2 - 6.6, e = w / 2 + 6.6; for (let j = 0; j <= 8; j++) { const x = a + (e - a) * j / 8; b.hop(x - .03, x + .03, 31.9, 33.2, .02, .08, son('#8a9094'), ''); } b.hop(a, e, 32.55, 32.62, .02, .1, son('#8a9094'), ''); H.chu(a, e, 32.65, 34.05, .15, 'NHÀ KHÁCH BẠCH ĐẰNG', '#3e5a86'); }
  C.dong('bd_nha_khach');
}

// ================ Viettel : thân trắng, bốn góc kính xanh ngọc, tầng lửng ốp xám, biển đỏ, sảnh bậc cao
export function viettel(C, [P, Q, sau]) {
  const H = boDo(C), { khung, luu, tra, son, bong } = C, [b, D] = H.mo(), w = khung(P, Q), h = 29.6;
  const X = ['s_nhe', '#eff1f2'], XV = son('#dfe3e5'), XAM = ['s_nhe', '#8b9093'], XD = son('#777c80'), DO = '#cf2130', NGOC = ['#3a8a8a', '#4a9c98', '#327c80', '#5aaea6'], KN = '#20565c', KO = '#1c3a3e';
  const f0 = 8.4, F = [9.7, 13.3, 16.9, 20.5, 24.1], g = 2;
  // vách kính góc : từng ô lệch màu, đố xám
  const vach = (a, e, c, d, o, t) => { const n = Math.max(1, Math.round((e - a) / 1.05)), m = Math.round((d - c) / 1.2), dx = (e - a) / n, dz = (d - c) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.tam(a + dx * i, a + dx * (i + 1), c + dz * j, c + dz * (j + 1), o, ['kinh_o', NGOC[(i * 3 + j * 5 + t) % 4], NGOC[(i * 7 + j * 3 + t + (j >> 2)) % 4]]); for (let i = 0; i <= n; i++) b.hop(a + dx * i - .025, a + dx * i + .025, c, d, o, o + .05, son('#2c4448'), 'btd'); for (let j = 0; j <= m; j++) b.hop(a, e, c + dz * j - .025, c + dz * j + .025, o, o + .05, son('#2c4448'), 'blr'); };
  const cs = (a, e, c, d, o) => H.kinh(a, e, c, d, o, { k: KN, kh: KO, dung: Math.max(0, Math.round((e - a) / .95) - 1), ngang: e - a > 1 ? 0 : 1 });
  H.quanh(w, sau, (i, l) => {
    const m = l / 2;
    if (!i) {
      // tầng lửng xám cửa kính
      const L = [[1, 1.95], [2.6, 3.6], [4.7, 5.8], [6.4, 7.6], [8.2, 9.3], [10.6, 13.6]]; b.tangZ = [5.7, f0]; b.tuong(0, l, 5.7, f0, 0, XAM, L.map(([a, e]) => [a, e, 6.1, 7.9]), .15); for (const [a, e] of L) cs(a, e, 6.1, 7.9, -.13);
      b.tangZ = [0, 5.7]; b.tuong(0, l, 0, 5.7, 0, XAM, [[.9, 5.1, 0, 2.6], [5.6, 9.7, 0, 5.7], [10.3, l - .7, 0, 2.6]], .5);
      for (const [a, e] of [[.9, 5.1], [10.3, l - .7]]) { b.tam(a, e, 0, 2.6, -4, son('#3c4042')); b.mat([a, .02, 0], [e, .02, 0], [e, .02, -4], [a, .02, -4], ['bt_loang', '#8a8c8a']); b.mat([a, 0, -4], [a, 0, -.5], [a, 2.6, -.5], [a, 2.6, -4], son('#5c6062'), null, .6); b.mat([e, 0, -.5], [e, 0, -4], [e, 2.6, -4], [e, 2.6, -.5], son('#5c6062'), null, .6); b.mat([a, 2.6, -4], [e, 2.6, -4], [e, 2.6, 0], [a, 2.6, 0], son('#5c6062'), null, .5); }
      // hai tấm biển đỏ
      for (const [a, e, t] of [[.1, 5.45, 'CHI NHÁNH CÔNG TRÌNH VIETTEL'], [9.85, l - .1, 'CHI NHÁNH BƯU CHÍNH VIETTEL']]) { const q = (a + e) / 2 - .2; b.hop(a, e, 2.65, 5.65, 0, .3, son('#e8e8e8'), 'b'); b.tam(a + .06, e - .06, 2.71, 5.59, .305, son(DO)); H.chu(q - 1.9, q - .1, 4.3, 5.2, .32, '5G', '#ffffff'); H.chu(q - 1.7, q - .5, 5.18, 5.48, .32, 'viettel', '#ffffff'); H.chu(q + .1, q + 1.9, 4.86, 5.3, .32, 'CUỘC SỐNG', '#ffffff'); H.chu(q + .1, q + 1, 4.36, 4.8, .32, 'MỚI', '#ffffff'); b.tam(a + .06, e - .06, 3.86, 4.16, .31, son('#a8141f')); H.chu(a + .3, e - .3, 3.89, 4.13, .32, t, '#ffffff'); if (a < 1) { b.tam(a + .3, a + 1.8, 3.3, 3.65, .31, son('#f4f4f4')); H.chu(a + .35, a + 1.75, 3.35, 3.6, .32, 'GỌI NHÀ', '#c01c28'); H.chu(a + 2, a + 4, 3.25, 3.7, .32, 'CÓ TÂM', '#ffffff'); H.chu(a + 2.9, a + 4.9, 2.78, 3.22, .32, 'CÓ TẦM', '#ffffff'); } else { ['Chuyển phát trong nước', 'Chuyển phát quốc tế', 'Dịch vụ vận tải'].forEach((s, j) => { b.tam(a + .35, a + .5, 3.5 - j * .3, 3.65 - j * .3, .315, son('#f8d8d8')); H.chu(a + .6, a + 2.6, 3.45 - j * .3, 3.7 - j * .3, .32, s, '#ffffff'); }); b.tam(e - 1.9, e - .4, 2.85, 3.65, .312, son('#e4a890')); } }
      // sảnh : bậc 15 × 30, cửa kính lùi sâu, dầm đỏ
      { const a = 5.6, e = 9.7, z = 1.65; b.tam(a, e, z, 5.7, -3.6, son('#4a1c20')); for (const [x, y] of [[a, 1], [e, 0]]) { const G4 = [[x, 0, -3.6], [x, 0, 0], [x, 5.7, 0], [x, 5.7, -3.6]]; b.mat(...(y ? [...G4].reverse() : G4), son('#8c1c26'), null, .8); } b.mat([a, 5.7, -3.6], [e, 5.7, -3.6], [e, 5.7, 0], [a, 5.7, 0], son('#8a8c8e'), null, .7); H.kinh(a + .5, e - .5, z, 4.1, -3.5, { k: '#2a2e32', kh: '#c0c4c6', dung: 3 }); b.tam(a, e, 4.2, 4.6, -3.45, son('#5a3a30')); H.bac(a + .05, e - .05, -1.2, 11, .15, .3, ['da_che', '#7a4a40']); bong(z + .005, ['da_che', '#7a4a40'], a, e, -3.6, -1.2); b.hop(a, e, 4.75, 5.65, -.1, .35, son(DO), ''); H.chu(a + .5, e - .5, 4.85, 5.55, .37, 'viettel', '#ffffff');
        for (const s of [a - .2, e + .2]) { b.hop(s - .25, s + .25, 0, 2, 0, 2.3, ['da_che', '#5a5c5e'], 'b'); b.hop(s - .3, s + .3, 2, 2.08, -.02, 2.36, son('#a0a2a4'), ''); } }
      // mái kính treo thanh giằng
      b.hop(3.9, 11, 5.86, 5.94, 0, 2.2, son('#a8b0b4'), 'b'); b.mat([3.9, 5.97, 2.2], [11, 5.97, 2.2], [11, 5.97, 0], [3.9, 5.97, 0], ['kinh_o', '#7a9498', '#8aa4a8']); for (let j = 0; j <= 5; j++) { const x = 4 + j * 1.38; b.hop(x - .05, x + .05, 5.68, 5.86, 0, 2.3, son('#c4c8ca'), 'b'); } for (const x of [4.1, 7.4, 10.9]) for (const y of [0, .03]) { const A = [[x, 7.6 + y, .02], [x + .03, 7.6 + y, .02], [x + .03, 5.95 + y, 2], [x, 5.95 + y, 2]]; b.mat(...(y ? [...A].reverse() : A), son('#c4c8ca')); }
    } else {
      const xa = i === 2, L = []; b.tangZ = [0, f0]; if (i === 1) L.push([1.2, 3.6, 6, 7.9], [4.6, 7, 6, 7.9]); b.tuong(0, l, 0, f0, 0, i === 1 ? X : XAM, L, .15); for (const q of L) cs(q[0], q[1], q[2], q[3], -.13); if (xa) { b.tangZ = [f0, h]; const K = []; F.forEach(z => { for (let j = 0; j < 4; j++) K.push([1.4 + j * 3.4, 3 + j * 3.4, z + .3, z + 2]); }); b.tuong(0, l, f0, h, 0, X, K, .15); for (const q of K) cs(...q, -.13); }
    }
    if (i === 2) return;
    // thân : góc kính, tấm trắng nhô nhẹ, cửa băng dài ngắn theo tầng
    const a0 = i === 1 ? 0 : i === 3 ? l - 3 : 0, gx = i ? 3 : g; b.tangZ = [f0, h];
    if (!i) { for (const [a, e, t] of [[0, g, 0], [l - g, l, 2]]) { b.tam(a, e, f0, 10, 0, XAM); vach(a, e, 10, h - .4, .02, t); b.hop(a, e, h - .4, h, 0, .08, XV, ''); } } else { const a = i === 1 ? 0 : l - gx; b.tam(a, a + gx, f0, 10, 0, XAM); vach(a, a + gx, 10, h - .4, .02, i); b.hop(a, a + gx, h - .4, h, 0, .08, XV, ''); }
    const s0 = !i ? g : i === 1 ? gx : 0, s1 = !i ? l - g : i === 1 ? l : l - gx, L = [], u = m;
    if (!i) { for (const [d, e] of [[-4.6, -3.95], [-3.4, -2.75], [-.55, .55], [2.75, 3.4], [3.95, 4.6]]) L.push([u + d, u + e, F[0] + .55, F[0] + 2.2]); [[1, 1.7], [2, 2.4], [3, 2.4], [4, 1.5]].forEach(([f, r]) => { L.push([u - r, u + r, F[f] + .5, F[f] + 1.9]); if (f < 4) for (const d of [-4.6, 3.95]) L.push([u + d, u + d + .65, F[f] + .4, F[f] + 2]); }); }
    else if (i === 1) { for (const [f, e] of [[1, 6], [2, 7.2], [3, 8.6]]) L.push([gx + .02, e, F[f] + .5, F[f] + 1.9]); L.push([gx + .02, 5.6, F[0] + .4, F[0] + 1.9]); F.forEach((z, f) => { for (const x of f === 4 ? [] : f ? [9.6, 12.6] : [7.4, 9.8, 12.6, 15.4]) if (x + .7 < l) L.push([x, x + .7, z + .4, z + 2]); }); }
    else F.forEach((z, f) => L.push([f === 4 ? 6 : 1.2, l - gx - .02, z + .5, z + 2]));
    const dv = i ? 0 : .28; b.tuong(s0, s1, f0 - (i ? 0 : .3), h + (i ? 0 : .25), dv, X, L, .16); for (const q of L) cs(...q, dv - .14); if (dv) { b.mat([s0, f0 - .3, -.02], [s0, f0 - .3, dv], [s0, h + .25, dv], [s0, h + .25, -.02], X); b.mat([s1, f0 - .3, dv], [s1, f0 - .3, -.02], [s1, h + .25, -.02], [s1, h + .25, dv], X); b.mat([s0, f0 - .3, 0], [s1, f0 - .3, 0], [s1, f0 - .3, dv], [s0, f0 - .3, dv], XV, null, .6); b.hop(s0, s1, h, h + .25, -.4, dv, XV, 'd'); }
    for (const z of F) b.tam(s0, s1, z - .02, z + .02, dv + .006, son('#c8cdd0'));   // mạch tấm ốp
    // chữ đỏ trên mái, khung đỡ
    { const a = i === 1 ? .6 : i === 3 ? l - 6.4 : m - 3, e = a + 5.8; for (let j = 0; j <= 4; j++) { const x = a + (e - a) * j / 4; b.hop(x - .03, x + .03, h, h + 1.3, -.5, -.44, son('#8a9094'), ''); } H.chu(a, e, h + .35, h + 2, -.4, 'viettel', '#c01c30'); H.chu(e, a, h + .35, h + 2, -.46, 'viettel', '#c01c30'); }
  });
  bong(h - .05, ['bt_loang', '#a8a8a4'], 0, w, -sau, 0); b.hop(4, 10, h, h + 2.4, -14, -8, X, 'd'); b.hop(3.8, 10.2, h + 2.4, h + 2.6, -14.2, -7.8, XV, '');
  // cột ăng ten và cầu thang sắt sau nhà
  { const S = son('#b8bcbe'), x = w + .1; for (const [p, q] of [[1.6, -sau + .4], [1.6, -sau + 3.4], [.1, -sau + 3.4]]) b.hop(x + p - .06, x + p + .06, 0, h + 1, q - .06, q + .06, S, ''); for (let k = 0; k < 9; k++) { const z = 1.5 + k * 3.3; b.hop(x, x + 1.66, z, z + .08, -sau + .4, -sau + 3.4, S, ''); const o0 = -sau + (k & 1 ? .6 : 3.2), o1 = -sau + (k & 1 ? 3.2 : .6); if (k < 8) for (const p of [.5, 1.2]) { const A = [[x + p, z, o0], [x + p, z + .16, o0], [x + p, z + 3.46, o1], [x + p, z + 3.3, o1]]; b.mat(...A, S); b.mat(...[...A].reverse(), S); } } D.tien(2.4, -5, h, [[.1, 0], [.07, 5]], S, 6); for (let k = 0; k < 3; k++) { const a = k * 2.1; b.hop(2.4 + Math.cos(a) * .4 - .12, 2.4 + Math.cos(a) * .4 + .12, h + 3, h + 4.6, -5 + Math.sin(a) * .4 - .06, -5 + Math.sin(a) * .4 + .06, son('#e8eaea'), ''); } D.tien(w - 2, -3, h, [[.04, 0], [.02, 4]], S, 5); }
  // cờ, chậu cây thế, dù đỏ, bốt vàng
  for (const s of [6, 7.65, 9.3]) H.co(s, 4.2, 6);
  for (const s of [5.1, 10.2]) { D.tien(s, 2.9, 0, [[.5, 0], [.5, .5], [.62, .55], [.62, .7], [0, .71]], son('#7a4a34'), 10); D.tien(s, 2.9, .7, [[.1, 0], [.07, 2.5]], son('#5a4634'), 6); for (const [q, z, r] of [[.35, 1.1, .5], [-.4, 1.6, .5], [.25, 2.1, .42], [0, 2.7, .36]]) D.tien(s + q, 2.9 + q * .5, .7 + z - .2, [[.5 * r, 0], [r * 1.25, .16], [r, .42], [0, .55]], son(['#2f5a2e', '#3d6c34', '#35622f'][Math.round(z * 3) % 3]), 9); }
  for (const s of [-1.2, w + .4]) { D.tien(s, 4.6, 0, [[.04, 0], [.03, 2.5]], son('#d8d8d4'), 6); D.tien(s, 4.6, 2.05, [[1.5, 0], [1.42, .1], [0, .62]], son('#c81e2c'), 8); D.tien(s, 4.6, 2.03, [[0, .5], [1.48, 0]], son('#8a1620'), 8); }
  { const a = w + 1.3, e = a + 3.2, V = ['s_nhe', '#f0a818']; b.tangZ = [0, 3]; b.hop(a, e, 0, 2.9, 2, 5.2, V, 'd'); b.hop(a - .25, e + .25, 2.9, 3.2, 1.75, 5.45, son('#f4b42c'), ''); H.kinh(a + .6, a + 1.6, 1, 2, 5.21, { k: '#3a4448', kh: '#e8e4d8' }); b.tam(e - 1.2, e - .4, .1, 2.1, 5.21, ['cua_kinh', '#d8d4c8', '#4a5458']); }
  C.dong('bd_viettel');
}

// ================ nhà trắng kiểu Pháp, bộ phận một cửa của thành phố : tầng trệt cửa vòm cao, tầng hai hành lang vòm, mái ngói đen cửa tròn, khối giữa trán tam giác
export function nhaPhap(C, [P, Q, sau]) {
  const H = boDo(C), { khung, luu, tra, son, bong } = C, [b, D] = H.mo(), w = khung(P, Q);
  const X = ['s_nhe', '#e6e4de'], V = son('#fbfaf7'), BE = son('#d2d0c8'), KX = '#1f4a48', KH2 = '#244040', NGOI = ['t_song', '#33363c'], T1 = 7.6, T2 = 12.4, m = w / 2, r0 = 3.7, c = (w - 2 * r0) / 8;
  const tru = (x, r = .42) => { b.hop(x - r - .1, x + r + .1, 0, 1.1, 0, .42, V, 'bd'); b.hop(x - r, x + r, 1.1, 6.6, 0, .28, V, 'btd'); for (const s of [-.5, 0, .5]) b.hop(x + s * r - .045, x + s * r + .045, 1.5, 5.6, .28, .32, BE, 'btd'); b.hop(x - r - .06, x + r + .06, 6, 6.12, 0, .34, V, 'b'); b.hop(x - r - .1, x + r + .1, 6.6, 6.95, 0, .4, V, 'b'); D.tamGiac(D.tron(x, 6.35, .13, 8).map(q => [...q, .3]), BE); b.hop(x - r, x + r, T1 + .35, 11.5, 0, .24, V, 'btd'); b.hop(x - r - .1, x + r + .1, 11.5, 11.8, 0, .34, V, 'b'); };
  H.quanh(w, sau, (i, l) => {
    const N = i ? Math.round(l / 3.6) : 8, q = i ? l / N : c, xa = (j) => i ? q * j : j < 4 ? c * j : w - c * (8 - j);
    const O = Array.from({ length: N }, (_, j) => [xa(j), xa(j) + q]);
    for (const [j, [a, e]] of O.entries()) {
      const x = (a + e) / 2, dau = i || j === 0 || j === 7; b.tangZ = [0, T1]; H.tuongVom(a, e, 0, T1, 0, X, [[x, .75, 1.05, 6.35]], .3); H.kinhVom(x, .75, 1.05, 6.35, -.28, { k: KX, kh: KH2, ngang: 3 }); D.vanh(x, 5.3, 1.05, 1.24, 0, .1, V, 10); for (const s of [-1.145, 1.145]) b.hop(x + s - .095, x + s + .095, .75, 5.3, 0, .1, V, 'btd'); b.hop(x - .16, x + .16, 6.3, 6.75, 0, .2, V, 'b'); b.hop(x - 1.2, x + 1.2, .55, .75, 0, .16, V, 'b');
      b.tangZ = [T1, T2];
      if (dau) { H.tuongVom(a, e, T1, T2, 0, X, [[x, 8.7, .85, 11.4]], .3); H.kinhVom(x, 8.7, .85, 11.4, -.28, { k: KX, kh: KH2, ngang: 1 }); D.vanh(x, 10.55, .85, 1.02, 0, .1, V, 10); b.hop(x - 1, x + 1, 8.52, 8.7, 0, .16, V, 'b'); }
      else {   // hành lang vòm, tường trong màu kem, cửa gỗ, lan can con tiện nhô
        H.tuongVom(a, e, T1, T2, 0, X, [[x, T1 + .35, 1, 11.4]], .35); D.vanh(x, 10.4, 1, 1.17, 0, .1, V, 10); b.tam(a, e, T1, T2, -2, son('#d8cfb8'), null, .75); b.mat([a, T1 + .35, -.3], [e, T1 + .35, -.3], [e, T1 + .35, -2], [a, T1 + .35, -2], son('#a89c88')); b.mat([a, 11.9, -2], [e, 11.9, -2], [e, 11.9, -.35], [a, 11.9, -.35], son('#e4e0d8'), null, .6); H.kinhVom(x, T1 + .4, .6, 10.6, -1.97, { k: '#2c2a28', kh: '#4a3426', ngang: 2 });
      }
    }
    for (let j = 0; j <= N; j++) if (i || j !== 4) tru(Math.min(l - .45, Math.max(.45, xa(j)))); else { tru(xa(3) + c); tru(xa(4)); }
    b.hop(0, l, 0, .55, 0, .2, BE, 'bd');
    if (!i) for (const [a, e, u] of [[c - .3, 4 * c, 0], [w - 4 * c, w - c + .3, 1]]) {   // sàn ban công, lan can trên bệ
      b.hop(a, e, T1 - .15, T1 + .1, 0, .8, V, 'b'); b.hop(a, e, T1 + .1, T1 + .3, 0, 1, V, 'b'); for (let j = 0; j < 3; j++) { const x = u ? w - 4 * c + c * j : c * (j + 1); H.lanCan(x + .3, x + c - .3, T1 + .3, .82, V); } for (let j = 0; j <= 3; j++) { const x = u ? w - 4 * c + c * j : c * (j + 1); if ((u ? j : 3 - j) === 0) continue; b.hop(x - .3, x + .3, T1 + .3, T1 + 1.32, .55, 1.02, V, 'd'); D.tien(x, .8, T1 + 1.32, [[.1, 0], [.22, .14], [.24, .3], [.1, .44], [0, .56]], V, 8); }
      for (let x = a + .3; x < e; x += .5) b.hop(x - .07, x + .07, T1 - .35, T1 - .15, 0, .5, V, 'b'); }
    else b.hop(0, l, T1, T1 + .3, 0, .3, V, 'b');
  });
  H.go(w, sau, T1 - .3, [[.15, .2], [.15, .32]], V); H.go(w, sau, T2 - .3, [[.2, .15], [.2, .3], [.2, .55], [.18, .72]], V); const h0 = T2 + .46, h1 = h0 + 2.5, v = 1.3;
  H.quanh(w, sau, (i, l) => { b.mat([-.1, h0, .1], [l + .1, h0, .1], [l - v, h1, -v], [v, h1, -v], NGOI, [[0, 0], [l / 1.1, 0], [(l - v) / 1.1, 2.4], [v / 1.1, 2.4]]); b.hop(v - .15, l - v + .15, h1, h1 + .16, -v - .1, -v + .2, son('#4a4c52'), '');
    const L = i ? Array.from({ length: Math.round(l / 3.6) }, (_, j) => l * (j + .5) / Math.round(l / 3.6)) : [0, 1, 2, 3, 4, 5, 6, 7].map(j => j < 4 ? c * (j + .5) : w - c * (7.5 - j));
    for (const x of L) { const r = .58, z = h0 + .1, zt = z + .95; b.hop(x - r - .3, x + r + .3, z, zt, -1.5, .06, V, 'bd'); D.tamGiac(D.cung(x, zt, r + .3, 10).map(q => [...q, .06]), V); { const p = D.cung(x, zt, r + .38, 10); for (let j = 0; j < 10; j++) b.mat([...p[j], .2], [...p[j], -1.7], [...p[j + 1], -1.7], [...p[j + 1], .2], V); } D.vanh(x, zt, r + .12, r + .38, .06, .2, V, 10); H.kinhVom(x, z + .15, r, zt + r, .08, { k: KX, kh: KH2, ngang: 0 }); b.hop(x - .12, x + .12, zt + r, zt + r + .5, .1, .28, V, 'b'); b.hop(x - r - .45, x + r + .45, z - .05, z + .14, 0, .24, V, 'b'); for (const s of [-r - .32, r + .32]) b.hop(x + s - .14, x + s + .14, z + .14, z + .5, .06, .2, V, 'b'); } });
  bong(h1 + .02, ['bt_loang', '#6a6c70'], v, w - v, -sau + v, -v);
  // ---- khối giữa : vòm lớn, chữ, trán tam giác
  { const R = r0 + .1, o = 1.5, zd = 13.3; b.tangZ = [0, zd]; { const K = luu(); H.doi(0, o); H.tuongVom(m - R, m + R, 0, zd, 0, X, [[m, .9, 2.5, 10.2]], 1.1); D.vanh(m, 7.7, 2.5, 2.72, 0, .14, V, 18); D.vanh(m, 7.7, 2.82, 2.95, 0, .08, V, 18); H.kinhVom(m, .9, 2.5, 10.2, -1.08, { k: KX, kh: KH2, ngang: 3 }); b.hop(m - 1.1, m + 1.1, .9, 3.9, -1.05, -.95, son('#3a2a22'), 'b'); H.kinh(m - 1, m + 1, .95, 3.4, -.94, { k: '#26343a', kh: '#6a4a34', dung: 1 }); tra(K); }
    b.mat([m - R, 0, -.1], [m - R, 0, o], [m - R, zd, o], [m - R, zd, -.1], X); b.mat([m + R, 0, o], [m + R, 0, -.1], [m + R, zd, -.1], [m + R, zd, o], X);
    for (const s of [-R + .4, R - .4]) { b.hop(m + s - .5, m + s + .5, 0, 1.1, o, o + .4, V, 'bd'); b.hop(m + s - .4, m + s + .4, 1.1, 10.2, o, o + .25, V, 'btd'); b.hop(m + s - .52, m + s + .52, 10.2, 10.55, o, o + .38, V, 'b'); for (const q of [-.18, .18]) b.hop(m + s + q - .05, m + s + q + .05, 1.6, 9.6, o + .25, o + .29, BE, 'btd'); }
    b.hop(m - 3.1, m + 3.1, 10.75, 12.5, o, o + .08, V, 'b'); H.chu(m - 1.9, m + 1.9, 11.85, 12.3, o + .1, 'UBND THÀNH PHỐ HẢI DƯƠNG', '#8c2a30'); H.chu(m - 3, m + 3, 11, 11.65, o + .1, 'BỘ PHẬN TIẾP NHẬN VÀ TRẢ KẾT QUẢ', '#8c2a30');
    let z = 12.75; for (const [h, ra] of [[.2, .15], [.2, .32], [.22, .6], [.14, .75]]) { b.hop(m - R - ra, m + R + ra, z, z + h, -2, o + ra, V, 'b'); z += h; }
    const a = m - R - .55, e = m + R + .55, zt = z + 2.4; b.mat([a, z, o + .3], [e, z, o + .3], [m, zt, o + .3], [m, zt, o + .3], X); for (const s of [0, 1]) { D.thanh(...(s ? [[m, zt + .05], [e + .25, z + .02]] : [[a - .25, z + .02], [m, zt + .05]]), .3, o - .1, o + .72, V); const A = [[a - .25, z + .3, o + .72], [m, zt + .36, o + .72], [m, zt + .36, -7], [a - .25, z + .3, -7]], B = [[e + .25, z + .3, -7], [m, zt + .36, -7], [m, zt + .36, o + .72], [e + .25, z + .3, o + .72]]; b.mat(...(s ? [B[3], B[0], B[1], B[2]] : [A[3], A[0], A[1], A[2]]), NGOI); }
    D.tamGiac(D.tron(m, z + 1, .52, 18).map(q => [...q, o + .36]), son('#c4242a')); D.vanh(m, z + 1, .46, .56, o + .3, o + .42, son('#e0b848'), 16, 0, 2 * Math.PI); { const S = []; for (let k = 0; k < 10; k++) { const u = Math.PI / 2 + k * Math.PI / 5, q = k & 1 ? .09 : .22; S.push([m + Math.cos(u) * q, z + 1.08 + Math.sin(u) * q]); } for (let k = 0; k < 10; k++) b.mat([m, z + 1.08, o + .37], [...S[k], o + .37], [...S[(k + 1) % 10], o + .37], [...S[(k + 1) % 10], o + .37], son('#f4d23c')); }
    H.bac(m - 3.2, m + 3.2, o, 6, .15, .3, ['da_che', '#7a3a32']);
  }
  // chậu trắng cắt tròn, biển hướng dẫn xanh, bụi viền
  for (const [k, x] of [2.2, 5.6, 9, w - 9, w - 5.6, w - 2.2].entries()) { D.tien(x, 2.6, 0, [[.34, 0], [.22, .2], [.22, .34], [.62, .62], [.7, .68], [0, .7]], V, 12); D.tien(x, 2.6, .66, [[.5, 0], [.62, .2], [.5, .5], [0, .66]], son(['#3a6a30', '#7a2a3c', '#3f7034'][k % 3]), 10); }
  for (const x of [10.6, w - 10.6]) { b.hop(x - .75, x + .75, .35, 2.25, 2.55, 2.62, son('#2a78b8'), ''); for (let j = 0; j < 6; j++) b.tam(x - .6, x + (j % 2 ? .3 : .55), 1.9 - j * .25, 1.97 - j * .25, 2.63, son('#dceaf4')); for (const s of [-.7, .7]) b.hop(x + s - .03, x + s + .03, 0, .4, 2.55, 2.6, son('#c8ccce'), ''); }
  C.dong('bd_phap');
}
